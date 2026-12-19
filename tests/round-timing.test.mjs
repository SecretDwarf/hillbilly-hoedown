import test from 'node:test';
import assert from 'node:assert/strict';
import { roundHud, stepReady } from '../dist/art-prototype/hud/round-timing.mjs';
import { hayRelayStart, hayRelayAction, hayRelayTick, CATCH_OPEN, BALES_PER_WAGON } from '../dist/field-games/hay-relay.js';

import { createShowcaseSession } from '../dist/art-prototype/showcase/session.mjs';

const active = Object.freeze({ activity: 'coop', phase: 'playing', remaining: 60.1,
  owner: 'human', team: 'red', caught: 0, scores: Object.freeze({ red: 0 }) });

test('only visible caller steps consume Ready, never start Active', () => {
  const run = { running: true, hidden: false };
  const ready = { ...active, phase: 'ready' };
  assert.equal(stepReady(3000, 500), 3000);
  assert.equal(stepReady(3000, 500, run), 2500);
  for (const flag of [{ hidden: true }, { paused: true }])
    assert.equal(stepReady(2500, 60000, { ...run, ...flag }), 2500);
  const left = stepReady(2500, 500, run);
  assert.equal(roundHud(ready, { readyMs: left }).heading, 'Ready · 2');
  assert.equal(roundHud(ready).clock, null);
  assert.equal(roundHud(ready, { readyMs: stepReady(left, 3000, run) }).phase, 'Ready');
  assert.equal(stepReady(null, 1, run), null);
  assert.equal(stepReady(500, Infinity, run), 500);
});

test('active and paused read only the supplied clock and scores', () => {
  const view = roundHud(active);
  assert.equal(view.clock, '1:01');
  assert.match(view.roles, /You · red/);
  assert.equal(view.progress, '0 hens caught');
  assert.deepEqual(view.scores, { red: 0 });
  assert.deepEqual(roundHud(active, { paused: true }), { ...view, phase: 'Paused', heading: 'Paused' });
  assert.deepEqual(roundHud(active, { readyMs: 0 }), view);
  assert.equal(roundHud({ ...active, remaining: 0.01 }).clock, '0:01');
});

test('zero never implies finish and invalid clocks stay unknown', () => {
  for (const remaining of [0, -1, NaN, Infinity, null, '7']) {
    const view = roundHud({ ...active, remaining });
    assert.equal(view.clock, Number.isFinite(remaining) ? '0:00' : '--:--');
    assert.equal(view.phase, 'Active');
  }
  assert.equal(roundHud(null), null);
  assert.equal(roundHud({ phase: 'cancelled' }), null);
});

test('Hen turn handoff hides the outgoing clock', () => {
  const view = roundHud({ ...active, phase: 'handoff', team: 'blue', owner: 'bot' });
  assert.equal(view.phase, 'Handoff');
  assert.match(view.roles, /Farmhand · blue/);
  assert.equal(view.clock, null);
});

test('real Hay relay previews then confirms wagon two without moving the human', () => {
  const relay = hayRelayStart();
  const s = { activity: 'hay', phase: 'running', relay, remaining: 40 };
  const read = () => roundHud(s, { humanSeat: 0 });
  assert.match(read().roles, /You toss · Farmhand 2 catch/);
  assert.doesNotMatch(roundHud(s, { humanSeat: null }).roles, /You/);
  for (let i = 0; i < BALES_PER_WAGON; i++) {
    hayRelayAction(relay);
    hayRelayTick(relay, CATCH_OPEN + .01);
    hayRelayAction(relay);
    hayRelayAction(relay);
  }
  assert.equal(read().phase, 'Handoff');
  assert.match(read().roles, /Next wagon · Farmhand 2 toss · You catch and stack/);
  hayRelayAction(relay);
  assert.equal(read().phase, 'Active');
  assert.equal(read().roles, 'Farmhand 2 toss · You catch and stack');
});

test('terminal outcome wins over pause and remains detached', () => {
  const result = { scores: { red: 6, blue: 6 }, tie: true, winnerIds: ['red', 'blue'] };
  const view = roundHud({ ...active, phase: 'finished', result }, { paused: true });
  assert.equal(view.phase, 'Result');
  assert.equal(view.clock, null);
  assert.deepEqual(view.scores, result.scores);
  assert.deepEqual(view.result, result);
  view.result.winnerIds.pop();
  assert.equal(result.winnerIds.length, 2);
});

test('the showcase clock displays new engine snapshots without estimating between them', () => {
  for (const activity of ['coop', 'hay']) {
    const session = createShowcaseSession();
    session.enter('solo');
    session.ready(activity);
    session.start();
    const read = round => roundHud({ ...round, activity, phase: activity === 'hay' ? 'running' : round.phase,
      relay: round }, { showHandoffClock: true }).clock;
    const original = session.view().round;
    const first = read(original);
    assert.match(first, /^\d+:\d{2}$/);
    for (let i = 0; i < 40; i++) session.tick(.05);
    const later = session.view().round;
    assert.ok(later.remaining < original.remaining);
    assert.notEqual(read(later), first);
    assert.equal(read(original), first);
    assert.equal(read({ ...later, remaining: 0 }), '0:00');
    assert.equal(read({ ...later, remaining: undefined }), '--:--');
  }
});

test('showcase handoffs can read the same clock without a separate formatter or countdown', () => {
  const options = { showHandoffClock: true };
  const hen = { ...active, phase: 'handoff', remaining: 3.1 };
  const hay = { ...active, activity: 'hay', remaining: 3.1, relay: { phase: 'swap' } };
  for (const snapshot of [hen, hay]) {
    assert.equal(roundHud(snapshot).clock, null);
    assert.equal(roundHud(snapshot, options).clock, '0:04');
    assert.equal(roundHud({ ...snapshot, remaining: 0 }, options).clock, '0:00');
  }
});
