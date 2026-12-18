import test from 'node:test';
import assert from 'node:assert/strict';
import {createHenRound} from '../dist/art-prototype/bots/hen-roundup.mjs';
import {newParty, startPartyRound, acceptPartyTerminal} from '../dist/art-prototype/lobby/local-party.mjs';

const party = startPartyRound(newParty('party'), 'round');
const watch = {...party.active, seed:17};
function fixture(options = {}) {
  const events = [];
  const driver = createHenRound({...watch, ...options, onTerminal:e => events.push(e)});
  return {...driver, events};
}

function finish(driver, input) {
  const trace = [];
  for (let i = 0; i < 3100; i++) {
    const v = driver.tick(input);
    trace.push([v.turn, v.actor.position, v.attempt, v.caught]);
    if (v.phase === 'finished') {
      driver.tick();
      driver.cancel();
      assert.equal(driver.events.length, 1);
      const [event] = driver.events;
      assert.deepEqual(event, {partyId:'party', roundId:'round', status:'completed', scores:v.scores, result:v.result});
      assert.equal(event.scores, v.scores);
      assert.equal(event.result, v.result);
      assert.equal(acceptPartyTerminal(party,event).completed.result, v.result);
      return trace;
    }
  }
  assert.fail('round exceeded two turns');
}

test('seeded Watch ignores player input and forwards both winners', () => {
  const driver = fixture();
  const trace = finish(driver);
  assert.deepEqual(trace, finish(fixture(), {move:[-1,1], action:true}));
  assert.notDeepEqual(trace[0][1], fixture({seed:18}).tick().actor.position);
  assert.deepEqual(driver.view().scores, {red:6, blue:6});
  assert.equal(driver.view().result.tie, true);
  assert.equal(driver.view().result.winners.length, 2);
});


test('early press misses without scoring, pursuit resumes and finishes', () => {
  const driver = fixture({recovery:true});
  const attempts = finish(driver).filter(row => row[2]);
  assert.deepEqual(attempts.map(row => row[2]), ['miss', ...Array(12).fill('catch')]);
  assert.equal(attempts[0][3], 0);
  assert.equal(attempts[1][3], 1);
  assert.deepEqual(driver.view().scores, {red:6, blue:6});
});

test('Solo takes only its assigned turn and uses the same movement and catch rules', () => {
  const driver = fixture({humanSeat:0});
  const start = driver.view();
  assert.deepEqual(driver.tick().actor, start.actor);
  const moved = driver.tick({move:[0,1], action:true});
  assert.equal(moved.attempt, 'miss');
  assert.ok(Math.abs(moved.actor.position[1] - start.actor.position[1] - .05) < 1e-9);
  for (let i=0; i<30 && !driver.view().caught; i++) driver.tick({move:[0,1], action:true});
  assert.equal(driver.view().caught, 1);
  finish(driver);
  assert.deepEqual(driver.view().scores, {red:1, blue:6});
  assert.equal(driver.view().result.winners[0].id, 'blue');
  const second = fixture({humanSeat:1});
  finish(second);
  assert.deepEqual(second.view().scores, {red:6, blue:0});
});

test('views are read-only and cancel after handoff suppresses partial scores', () => {
  const driver = fixture();
  const start = driver.view();
  assert.throws(() => { start.hens[0].caught = true; }, TypeError);
  assert.throws(() => { start.actor.position[0] = 10; }, TypeError);
  for (let i=0; i<1501 && driver.view().turn===0; i++) driver.tick();
  assert.equal(driver.view().turn, 1);
  driver.cancel();
  driver.cancel();
  assert.equal(driver.tick().phase, 'cancelled');
  assert.deepEqual(driver.events, [{partyId:'party', roundId:'round', status:'cancelled'}]);
});
