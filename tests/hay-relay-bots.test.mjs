import test from 'node:test';
import assert from 'node:assert/strict';
import {createHayRound, HAY_TICK_SECONDS} from '../dist/art-prototype/bots/hay-relay.mjs';
import {CATCH_OPEN, CATCH_CLOSE} from '../dist/field-games/hay-relay.js';
import {HAY_TURN_SECONDS} from '../dist/field-games/hay-match.js';

const ids = {partyId:'party', roundId:'hay'};
function fixture(options = {}) {
  const events = [];
  const driver = createHayRound({...ids, seed:17, ...options, onTerminal:e => events.push(e)});
  return {...driver, events};
}

function run(driver, press = () => false) {
  const trace = [];
  let v = driver.view();
  for (let i=0; i<=HAY_TURN_SECONDS/HAY_TICK_SECONDS && v.status==='running'; i++) {
    const next = driver.tick({action:press(v)});
    if (v.phase !== next.phase) {
      trace.push([next.phase, next.elapsed, next.stacked]);
      if (next.phase === 'carrying') assert.ok(v.flight >= CATCH_OPEN && v.flight <= CATCH_CLOSE);
    }
    v = next;
  }
  assert.notEqual(v.status,'running');
  assert.deepEqual(driver.cancel(),v);
  assert.deepEqual(driver.tick({action:true}),v);
  assert.equal(driver.events.length,1);
  return trace;
}

test('Watch uses seeded inputs, ignores external presses and stacks both wagons', () => {
  const d = fixture();
  const trace = run(d);
  assert.deepEqual(trace, run(fixture(), () => true));
  assert.notDeepEqual(trace, run(fixture({seed:42})));
  assert.equal(trace.filter(([phase]) => phase==='carrying').length,12);
  assert.equal(d.view().drops,0);
  assert.deepEqual(d.events,[{...ids,status:'completed',stacked:12}]);
});

test('one omitted catch drops and recovers the same bale without extra credit', () => {
  const d = fixture({recovery:true});
  const trace = run(d);
  assert.deepEqual(trace.slice(0,5).map(([phase,,count]) => [phase,count]),
    [['flight',0],['dropped',0],['ready',0],['flight',0],['carrying',0]]);
  assert.equal(d.view().drops,1);
  assert.equal(d.view().stacked,12);
});

for (const humanSeat of [1,2]) test('Solo seat '+humanSeat+' keeps control across the swap', () => {
  const d = fixture({humanSeat,recovery:true});
  const roles = new Set();
  run(d, v => {
    assert.equal(v.owner, v.activeSeat===humanSeat ? 'human' : 'bot');
    if (v.owner==='bot') return false;
    if (v.phase==='ready') assert.equal(v.thrower,humanSeat);
    if (v.phase==='flight') assert.equal(v.catcher,humanSeat);
    roles.add([v.wagon,v.phase].join('/'));
    return v.phase!=='flight' || v.canCatch;
  });
  assert.ok(roles.has(humanSeat+'/ready'));
  assert.ok(roles.has((3-humanSeat)+'/flight'));
  assert.equal(d.view().drops,1);
  assert.deepEqual(d.events,[{...ids,status:'completed',stacked:12}]);
});

test('early catch fails and idle human times out with only actual stacks', () => {
  const d = fixture({humanSeat:1});
  run(d, v => v.wagon===1 || (v.phase==='flight' && v.flight<.1));
  assert.equal(d.view().elapsed,HAY_TURN_SECONDS);
  assert.ok(d.view().drops>0);
  assert.deepEqual(d.events,[{...ids,status:'timeout',stacked:6}]);
});

test('cancel after a stack is final and carries no score', () => {
  const d = fixture();
  for (let i=0; i<300 && !d.view().stacked; i++) d.tick();
  assert.equal(d.view().stacked,1);
  assert.throws(() => d.view().loaded.push(9),TypeError);
  d.cancel();
  d.tick();
  d.cancel();
  assert.deepEqual(d.events,[{...ids,status:'cancelled'}]);
});
