import test from 'node:test';
import assert from 'node:assert/strict';
import {createBuilder, DEFAULT_LAYOUT} from '../dist/art-prototype/ranch-builder/layout.mjs';

function fixture() {
  const data = new Map();
  const storage = {getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v)};
  const zones = [
    {label:'porch', x:-8,y:-8.3,w:6.25,h:6.1},
    {label:'barn', x:8,y:-9,w:6.35,h:6.9},
    {label:'path', x:0,y:-4,w:16,h:1},
    {label:'entrance', x:9,y:-5,w:2,h:1.2},
    {label:'pond', x:0,y:5,w:3,h:3},
    {label:'chest', x:-6,y:3,w:1,h:1}
  ];
  const open = (profileId='A', canEdit=()=>true) => createBuilder({
    profileId, storage, canEdit, bounds:{x:0,y:0,w:27.1,h:27.1}, zones
  });
  return {data, open, zones, storage};
}

test('snap, rotate, move and undo leave the default intact', () => {
  const b = fixture().open();
  assert.notEqual(b.layout, DEFAULT_LAYOUT);
  assert.equal(b.place(1.4, .1), null);
  for (const angle of [90,180,270,0,90]) {
    assert.equal(b.rotate(), null);
    assert.equal(b.layout.coop.degrees, angle);
  }
  assert.equal(b.place(4,1), null);
  assert.equal(b.layout.coop.degrees, 90);
  assert.equal(b.undo(), null);
  assert.deepEqual(b.layout.coop,{x:1.5,y:0,degrees:90});
  assert.throws(()=>{ b.layout.coop.x = 2; });
  assert.throws(()=>{ DEFAULT_LAYOUT.coop = {}; });
  assert.equal(DEFAULT_LAYOUT.coop, null);
});

test('whole footprint checked on move and rotation without adding rejected history', () => {
  const {open,zones} = fixture();
  const b = open();
  assert.equal(b.place(0,-2.5), null);
  assert.match(b.rotate(), /path/);
  for (const {x,y,label} of zones) {
    assert.equal(b.place(label === 'entrance' ? 10 : x, label === 'entrance' ? -4.5 : y), 'Blocked by ' + label);
  }
  assert.equal(open().place(0,2.6), null);
  assert.match(b.place(0,2.9), /pond/);
  assert.match(b.place(12.5,0), /Outside/);
  assert.match(b.place(NaN,0), /Invalid/);
  assert.equal(b.layout.coop.degrees,0);
  assert.equal(b.undo(),null);
  assert.deepEqual(b.layout,DEFAULT_LAYOUT);
});

test('lock checked on every edit and write', () => {
  const {data,open} = fixture();
  let unlocked = true;
  const b = open('A',()=>unlocked);
  b.place(1,0);
  unlocked = false;
  const before = b.layout;
  for (const result of [b.place(3,0),b.rotate(),b.undo(),b.reset(true),b.save()])
    assert.match(result,/locked/);
  assert.equal(b.layout,before);
  assert.equal(data.size,0);
});

test('independent profile saves, exact reload and confirmed personal reset', () => {
  const {open,data} = fixture();
  const a = open(), b = open('B');
  a.place(0,0);
  a.rotate();
  b.place(5,2);
  for (const model of [a,b]) assert.equal(model.save(),null);
  assert.match(a.place(0,-4),/path/);
  a.save();
  const copy = open();
  assert.equal(copy.reload(),null);
  assert.deepEqual(copy.layout,a.layout);
  assert.match(copy.reset(false),/Confirm/);
  assert.equal(copy.reset(true),null);
  assert.equal(copy.save(),null);
  a.reload();
  assert.deepEqual(a.layout,DEFAULT_LAYOUT);
  assert.match(a.undo(),/Nothing/);
  const second = open('B');
  assert.equal(second.reload(),null);
  assert.deepEqual(second.layout,b.layout);
  assert.equal(data.size,2);
});

test('reject damaged saves, strip unrelated data and report storage failures', () => {
  const {open,storage,data} = fixture();
  const b = open();
  b.place(3,0);
  b.save();
  const [key,raw] = [...data][0];
  const before = b.layout;
  for (const bad of ['{','{}',raw.replace('"x":3','"x":3.2'),raw.replace('"y":0','"y":-4')]) {
    data.set(key,bad);
    assert.ok(b.reload());
    assert.equal(b.layout,before);
  }
  data.set(key,JSON.stringify({...before, proof:true, coop:{...before.coop, proof:true}}));
  assert.equal(b.reload(),null);
  b.save();
  assert.equal(data.get(key),raw);
  storage.setItem = storage.getItem = () => { throw Error(); };
  assert.match(b.save(),/could not be saved/);
  assert.match(b.reload(),/could not be read/);
});
