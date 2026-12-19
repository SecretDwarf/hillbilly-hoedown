import test from 'node:test';
import assert from 'node:assert/strict';
import {gates, makeRace, stepRace} from '../../slalom.js';
import {sample, openWorkshop, validate} from './model.mjs';

function fixture() {
  const flags = {mastered: true, sampleCompleted: true};
  const data = new Map();
  const storage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value)
  };
  const open = forbidden => openWorkshop({access: () => flags, storage, forbidden});
  return {open, flags, data, storage};
}

test('reference matches the unmodified engine', () => {
  const race = makeRace();
  assert.deepEqual(sample.start, {x: race.x, y: race.y});
  assert.deepEqual(sample.gates.map(({number, ...geometry}) => geometry), gates);
  for (let i = 0; i < 600 && !race.finished; i++) stepRace(race, 1/60, 0, false);
  assert.ok(race.finished);
  assert.equal(race.y, sample.finish.y);
  assert.equal(race.next, sample.gates.length);
  assert.throws(() => { sample.gates[0].x = 0; }, TypeError);
});

test('edit, renumber, replace one slot, restore and reload independent copies', () => {
  const {open, data} = fixture();
  const editor = open();
  assert.equal(editor.load(), null);
  editor.save('First');
  editor.move(2, 350, 390);
  const changed = editor.reorder(2, 1);
  assert.deepEqual(changed.gates[0], {number: 1, x: 350, y: 495, width: 120});
  assert.equal(changed.gates[1].y, 390);
  changed.gates.length = 0;
  const saved = editor.save('Creek Run');
  assert.equal(saved.gates.length, 5);
  assert.equal(data.size, 1);
  assert.deepEqual(editor.restore(), sample);
  assert.deepEqual(open().load(), saved);
  assert.equal(sample.gates[0].x, 238);
});

test('preview only until both flags are true, checked on each action', () => {
  const {open, flags, data} = fixture();
  const editor = open();
  flags.mastered = 'true';
  assert.deepEqual(editor.read(), sample);
  assert.throws(() => editor.move(1, 240, 490), /Master/);
  flags.mastered = true;
  flags.sampleCompleted = false;
  assert.throws(() => editor.reorder(1, 2), /official/);
  assert.throws(() => editor.save('Locked'), /official/);
  assert.throws(() => editor.load(), /official/);
  assert.equal(data.size, 0);
});

test('reject invalid geometry, ordering, limits and extra data', () => {
  for (const breakCourse of [
    c => delete c.start, c => c.finish.y++, c => c.gates.length = 0,
    c => c.gates.length = 13, c => c.gates[0].number++, c => c.gates.reverse(),
    c => c.gates[1].y = 492, c => c.gates[0].width = 500,
    c => c.gates[0].x = 100, c => c.gates[0].y = NaN,
    c => c.script = 'run', c => c.gates[1].url = 'https://example.org',
    c => c.name = '<script>', c => c.name = 'x'.repeat(33)
  ]) {
    const course = structuredClone(sample);
    breakCourse(course);
    assert.throws(() => validate(course));
  }
  const editor = fixture().open();
  assert.throws(() => editor.reorder(1, 6), /number/);
  assert.throws(() => editor.move(2, 320, 510), /order/);
  assert.deepEqual(editor.read(), sample);
});

test('terrain checks include gate edges, connecting segments and reload', () => {
  const {open} = fixture();
  open().save('Valley');
  for (const [x,y] of [[302,497], [319,446], [50,40]]) {
    const editor = open([{x,y,width:2,height:2}]);
    assert.throws(() => editor.load(), /terrain/);
    assert.throws(() => editor.save('Blocked'), /terrain/);
    assert.deepEqual(editor.read(), sample);
  }
  assert.equal(open([{x:50,y:450,width:2,height:2}]).load().name, 'Valley');
});

test('blocked writes and corrupt local data leave draft intact', () => {
  const {open, storage} = fixture();
  const editor = open();
  storage.setItem = () => { throw new Error('Quota'); };
  assert.throws(() => editor.save('Broken'), /Quota/);
  for (const raw of ['{', 'x'.repeat(2049), JSON.stringify({...sample, command:'go'})]) {
    storage.getItem = () => raw;
    assert.throws(() => editor.load());
  }
  assert.deepEqual(editor.read(), sample);
});

test('E08.01: moving a custom gate cannot change official geometry or another draft', () => {
  const {open} = fixture();
  const editor = open(), untouched = open();
  const official = structuredClone(sample);
  const engine = structuredClone(gates);
  const initial = editor.read();
  assert.notEqual(initial.gates, sample.gates);
  for (const [i, gate] of initial.gates.entries()) assert.notEqual(gate, sample.gates[i]);
  editor.move(2, 350, 390);
  const moved = editor.read();
  assert.deepEqual(moved.gates[1], {...official.gates[1], x: 350, y: 390});
  assert.deepEqual(moved.gates.filter((_, i) => i !== 1), official.gates.filter((_, i) => i !== 1));
  moved.gates[1].x = 300;
  assert.equal(editor.read().gates[1].x, 350);
  assert.deepEqual(untouched.read(), official);
  assert.deepEqual(sample, official);
  assert.deepEqual(gates, engine);
});

test('E08.03: saved course accepts plain geometry and rejects unexpected executable fields', () => {
  const {open, data} = fixture();
  const editor = open();
  const draft = editor.move(2, 350, 390);
  const saved = editor.save('Data only');
  const [key] = data.keys();
  assert.deepEqual(open().load(), saved);
  const insert = [
    course => { course.onStart = 'placeholder'; },
    course => { course.start.handler = 'placeholder'; },
    course => { course.gates[0].onPass = 'placeholder'; },
    course => { course.finish.onFinish = 'placeholder'; },
  ];
  for (const add of insert) {
    const invalid = structuredClone(saved);
    add(invalid);
    const raw = JSON.stringify(invalid);
    data.set(key, raw);
    assert.throws(() => editor.load(), /only|original/);
    assert.deepEqual(editor.read(), saved);
    assert.equal(data.get(key), raw);
  }
  assert.notDeepEqual(draft, sample);
});

test('E09.03: illegal gate geometry does not change the draft or write over a valid save', () => {
  const {open, data} = fixture();
  const editor = open([{x:300,y:390,width:2,height:2}]);
  const valid = editor.save('Safe route');
  const [key, original] = [...data.entries()][0];
  for (const [number,x,y,reason] of [
    [2,80,390,/fit on the road/],
    [2,350,390,/Protected terrain/],
    [1,238,568,/protected start or finish/],
    [5,493,45,/protected start or finish/],
  ]) {
    assert.throws(()=>editor.move(number,x,y), reason);
    assert.deepEqual(editor.read(),valid);
    assert.equal(data.get(key),original);
  }
  assert.deepEqual(open().load(),valid);
});

test('E09.04: each gate must be reachable from earlier gates, not just fit inside the road', () => {
  const narrow = structuredClone(sample);
  narrow.gates = [
    {number:1,x:110,y:495,width:108},
    {number:2,x:300,y:475,width:108},
    {number:3,x:490,y:455,width:108},
  ];
  // Each pair appears possible if earlier constraints are forgotten.
  assert.throws(()=>validate(narrow), /driving clearance to reach gate 3/);
  narrow.gates[2].y=449;
  assert.equal(validate(narrow),true);
  assert.equal(validate(sample),true);
});

test('an unreachable move or stored course cannot replace the last valid route', () => {
  const {open,data} = fixture();
  const editor=open();
  editor.move(1,110,495);
  const accepted=editor.save('Reachable');
  const [key,raw]=[...data.entries()][0];
  assert.throws(()=>editor.move(2,490,475),/driving clearance to reach gate 2/);
  assert.deepEqual(editor.read(),accepted);
  assert.equal(data.get(key),raw);
  const impossible=structuredClone(accepted);
  Object.assign(impossible.gates[1],{x:490,y:475});
  data.set(key,JSON.stringify(impossible));
  assert.throws(()=>editor.load(),/driving clearance to reach gate 2/);
  assert.deepEqual(editor.read(),accepted);
});
