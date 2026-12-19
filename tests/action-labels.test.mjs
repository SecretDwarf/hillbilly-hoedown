import test from 'node:test';
import assert from 'node:assert/strict';
import {actionPrompt,hayActionId} from '../dist/action-labels.js';
import {hayRelayStart,relayView,CATCH_OPEN} from '../dist/field-games/hay-relay.js';

test('T02.01: one registry supplies identical keyboard and touch verbs',()=>{
 const expected={talk:'Talk',barn:'Open barn',enter:'Enter station',catch:'Catch',catchNow:'Catch now',
  toss:'Toss',stack:'Stack',recover:'Recover bale',swap:'Swap roles & start next wagon',relayComplete:'Relay complete'};
 for(const [id,label] of Object.entries(expected)){
  assert.deepEqual(actionPrompt(id),{id,label,key:'E',keyboard:'E: '+label});
 }
 for(const invalid of [null,'unknown','toString','__proto__'])assert.equal(actionPrompt(invalid),null);
});

test('T02.01: Hay uses the registry for each phase and for the actual catch window',()=>{
 const start=hayRelayStart();
 for(const [phase,id] of Object.entries({ready:'toss',flight:'catch',carrying:'stack',dropped:'recover',swap:'swap',done:'relayComplete'})){
  assert.equal(hayActionId(phase),id);
  assert.equal(relayView({...start,phase}).action,actionPrompt(id).label);
 }
 const flight=relayView({...start,phase:'flight',flight:CATCH_OPEN});
 assert.equal(flight.canCatch,true);
 assert.equal(actionPrompt(hayActionId('flight',flight.canCatch)).keyboard,'E: Catch now');
 assert.equal(hayActionId('toString'),null);
});
