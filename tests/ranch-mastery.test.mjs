import test from 'node:test';
import assert from 'node:assert/strict';
import {newMastery, reduceMastery, masteryProgress, nextMasteryGoal, canOpenRanchBuilder, loadMastery, saveMastery}
  from '../dist/art-prototype/ranch-mastery/mastery.mjs';

const fresh = newMastery('p1');
const round = {version: 1, accepted: true, status: 'completed', mode: 'solo',
  source: 'official', rules: 'standard', imported: false, custom: false, assisted: true};
const action = kind => ({actor: 'human', profileId: 'p1', success: true, kind});
const hen = {...round, activity: 'coop', roundId: 'a', actions: [action('hen-catch')]};
const toss = {...action('toss'), wagon: 1, turn: 1};
const caught = {...action('catch'), wagon: 2, turn: 1};
const hay = {...round, activity: 'hay', roundId: 'b', roleSwapped: true, actions: [toss, caught]};
function storage() {
  const map = new Map();
  return {getItem: k => map.get(k) ?? null, setItem: (k,v) => map.set(k,v)};
}

test('assisted proofs in either order survive reload and unlock both editors once', () => {
  for (const [first, second] of [[hen, hay], [hay, hen]]) {
    const store = storage();
    assert.deepEqual(loadMastery(store, 'p1'), {state: fresh, status: 'new'});
    assert.equal(masteryProgress(fresh).next.length, 2);
    const one = reduceMastery(fresh, first);
    assert.equal(masteryProgress(one).next.length, 1);
    assert.equal(masteryProgress(one).ranchBuilder, false);
    assert.equal(masteryProgress(one).courseWorkshop, false);
    assert.equal(saveMastery(store, one), true);
    const loaded = loadMastery(store, 'p1').state;
    assert.equal(reduceMastery(loaded, first), loaded);
    assert.equal(reduceMastery(loaded, {...second, roundId: first.roundId}), loaded);
    assert.equal(reduceMastery(loaded, {...first, roundId: 'replay'}), loaded);
    const both = reduceMastery(loaded, second);
    assert.equal(saveMastery(store, both), true);
    assert.deepEqual(loadMastery(store, 'p1'), {status: 'loaded', state: both});
    assert.deepEqual(masteryProgress(loadMastery(store, 'p1').state),
      {hen: true, hay: true, ranchBuilder: true, courseWorkshop: true, next: []});
    assert.equal(loadMastery(store, 'p2').status, 'new');
    assert.equal(fresh.proofs.length, 0);
  }
});

test('reject unsupported, incomplete, nonofficial and unattributed rounds', () => {
  for (const p of [hen, hay]) {
    for (const change of [{version: 2}, {activity: 'Hen Roundup'}, {mode: 'watch'},
      {accepted: false}, {status: 'cancelled'}, {status: 'running'}, {roundId: ' '},
      {source: 'import'}, {imported: true}, {custom: true}, {rules: 'custom'},
      {actions: [], scores: {red: 50}, stacked: 12}]) {
      assert.equal(reduceMastery(fresh, {...p, ...change}), fresh);
    }
    for (const key of Object.keys(p).filter(k => k !== 'assisted')) {
      assert.equal(reduceMastery(fresh, {...p, [key]: undefined}), fresh, key);
    }
    for (const a of p.actions) {
      for (const change of [{actor: 'bot'}, {actor: undefined}, {success: false},
        {profileId: 'p2'}, {kind: 'idle'}]) {
        const actions = p.actions.map(x => x === a ? {...a, ...change} : x);
        assert.equal(reduceMastery(fresh, {...p, actions}), fresh);
      }
    }
  }
});

test('Hay needs both roles across wagons of a single relay', () => {
  for (const actions of [[toss], [caught], [toss, {...caught, wagon: 1}],
    [toss, {...caught, turn: 2}], [toss, {...caught, kind: 'toss'}]]) {
    assert.equal(reduceMastery(fresh, {...hay, actions}), fresh);
  }
  assert.equal(reduceMastery(fresh, {...hay, roleSwapped: false}), fresh);
  const proof = {...hay, assisted: false, actions: [{...toss, kind: 'stack'}, {...caught, kind: 'toss'}]};
  const state = reduceMastery(fresh, proof);
  proof.actions[0].actor = 'bot';
  assert.equal(state.proofs[0].actions[0].actor, 'human');
  assert.equal(masteryProgress(state).hay, true);
});

test('invalid saves and blocked storage never report a successful restore or save', () => {
  for (const data of ['{', {scores: {red: 50}, ranchBuilder: true}, {...fresh, version: 2},
    {...fresh, proofs: [hen, hen]}, {...fresh, proofs: [hen, {...hay, actions: []}]},
    {...fresh, profileId: 'p2', proofs: [hen]}]) {
    const store = {getItem: () => typeof data === 'string' ? data : JSON.stringify(data)};
    assert.deepEqual(loadMastery(store, 'p1'), {state: fresh, status: 'invalid'});
  }
  const blocked = () => { throw new Error('blocked'); };
  const store = {getItem: blocked, setItem: blocked};
  assert.equal(loadMastery(store, 'p1').status, 'unavailable');
  assert.equal(saveMastery(store, fresh), false);
  assert.equal(saveMastery({getItem: () => null, setItem() {}}, fresh), false);
});

test('R08.02: Builder opens only with both valid saved proofs', () => {
  const store = storage();
  const canOpen = () => canOpenRanchBuilder(loadMastery(store, 'p1'));
  assert.equal(canOpen(), false);
  for (const proof of [hen, hay]) {
    assert.ok(saveMastery(store, reduceMastery(fresh, proof)));
    assert.equal(canOpen(), false);
  }
  assert.ok(saveMastery(store, reduceMastery(reduceMastery(fresh, hen), hay)));
  assert.equal(canOpen(), true);
  store.setItem('hillbilly:ranch-mastery:v1:p1', JSON.stringify({...fresh, ranchBuilder: true}));
  assert.equal(canOpen(), false);
  store.setItem('hillbilly:ranch-mastery:v1:p1', '{');
  assert.equal(canOpen(), false);
});

test('R08.01: persisted proof removes that goal from the next suggestion', () => {
  const store = storage();
  const current = () => nextMasteryGoal(loadMastery(store, 'p1'));
  assert.equal(current().activity, 'coop');
  assert.match(current().text, /Hen Roundup/);
  for(const [proof, expected, game] of [[hen, 'hay', /Buck the Hay/], [hay, 'coop', /Hen Roundup/]]){
    assert.ok(saveMastery(store, reduceMastery(fresh, proof)));
    assert.equal(current().activity, expected);
    assert.match(current().text, game);
    assert.doesNotMatch(current().text, proof===hen ? /Hen Roundup/ : /Buck the Hay/);
  }
  assert.ok(saveMastery(store, reduceMastery(reduceMastery(fresh, hen), hay)));
  assert.deepEqual(current(), {activity: null, text: 'Both ranch mastery goals are complete.'});
  store.setItem('hillbilly:ranch-mastery:v1:p1','not JSON');
  assert.deepEqual(current(), {activity: null, text: 'This browser could not read your saved mastery progress.'});
});
