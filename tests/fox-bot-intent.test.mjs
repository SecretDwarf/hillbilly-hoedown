import test from 'node:test';
import assert from 'node:assert/strict';
import {foxBotIntent} from '../dist/art-prototype/fox-hen-house/bot-intent.mjs';
import {applyFoxInput,createFoxInputState} from '../dist/art-prototype/fox-hen-house/round-input.mjs';
import {canWalkFoxRound,venue} from '../dist/art-prototype/fox-hen-house/venue.mjs';

const fox={role:'fox',position:[2.4,-1.4]};
const defender={role:'defender',position:fox.position};

test('first Fox decision opens a real path to the hen and leaves the snatch to ordinary grab',()=>{
  const start=createFoxInputState();
  const turn=[2.4,3.4];
  assert.ok(canWalkFoxRound(venue.seats.fox.position,turn,start));
  assert.ok(canWalkFoxRound(turn,fox.position,start));
  const hen=start.hens[0];
  assert.equal(canWalkFoxRound(fox.position,hen.position,start),false);
  const action=foxBotIntent(start,fox);
  assert.deepEqual(action,{kind:'breach',targetId:'fox-gap'});
  assert.equal(start.openGap,null);
  const open=applyFoxInput(start,fox,action);
  assert.ok(canWalkFoxRound(fox.position,hen.position,open));
  const grab=foxBotIntent(open,fox);
  assert.deepEqual(grab,{kind:'grab',targetId:hen.id});
  const held=applyFoxInput(open,fox,grab);
  assert.equal(held.hens[0].carrier,'fox');
  assert.equal(open.hens[0].carrier,null);
  assert.equal(foxBotIntent(held,defender),null);
});

test('defender recovers a loose hen through the open gap with no automatic award',()=>{
  const start=createFoxInputState();
  assert.ok(canWalkFoxRound(venue.seats.defender.position,defender.position,start));
  assert.equal(foxBotIntent(start,defender),null);
  const open=applyFoxInput(start,fox,{kind:'breach',targetId:'fox-gap'});
  const action=foxBotIntent(open,defender);
  assert.deepEqual(action,{kind:'gather',targetId:'hen-1'});
  const held=applyFoxInput(open,defender,action);
  assert.deepEqual(held.hens[0],{id:'hen-1',position:null,carrier:'defender'});
  assert.equal(foxBotIntent(held,fox),null);
  assert.ok(canWalkFoxRound(defender.position,venue.safePen.slots[0],held));
});

test('no remote action at spawn or for an unrecognized role',()=>{
  const state=createFoxInputState();
  for(const [role,seat] of Object.entries(venue.seats)){
    assert.equal(foxBotIntent(state,{role,...seat}),null);
  }
  assert.equal(foxBotIntent(state,{...fox,role:'spectator'}),null);
});
