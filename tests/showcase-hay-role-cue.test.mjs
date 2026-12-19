import test from 'node:test';
import assert from 'node:assert/strict';
import {createHayRoleCue} from '../dist/art-prototype/showcase/hay-role-cue.mjs';
import {hayRelayStart,hayRelayAction,hayRelayTick,CATCH_OPEN} from '../dist/field-games/hay-relay.js';

function firstWagon(round){
 for(let i=0;i<6;i++){
  hayRelayAction(round);
  hayRelayTick(round,CATCH_OPEN);
  hayRelayAction(round);
  hayRelayAction(round);
 }
 assert.equal(round.phase,'swap');
}

test('the accepted swap reveals the actual player role even when muted',()=>{
 const round=hayRelayStart();
 let sounds=0;
 const cue=createHayRoleCue(()=>sounds++);
 const snapshot={phase:'playing',mode:'solo',activity:'hay',humanSeat:1,round};
 assert.equal(cue(snapshot),'');
 firstWagon(round);
 assert.equal(cue(snapshot),'');
 hayRelayAction(round);
 assert.equal(cue(snapshot,{sound:false}),'Now catching');
 assert.equal(cue(snapshot),'Now catching');
 assert.equal(cue({...snapshot,humanSeat:2}),'Now tossing');
 assert.equal(sounds,0);
});

test('the handoff plays one sound, never on pause, replay start, or in Watch',()=>{
 let sounds=0;
 const cue=createHayRoleCue(()=>sounds++);
 const snapshot={phase:'playing',mode:'solo',activity:'hay',humanSeat:1,round:hayRelayStart()};
 for(let replay=0;replay<2;replay++){
  snapshot.round=hayRelayStart();
  assert.equal(cue(snapshot),'');
  firstWagon(snapshot.round);
  assert.equal(cue(snapshot),'');
  hayRelayAction(snapshot.round);
  assert.equal(cue(snapshot),'Now catching');
  assert.equal(cue({...snapshot,paused:true}),'');
  assert.equal(cue(snapshot),'Now catching');
  assert.equal(sounds,replay+1);
  assert.equal(cue({...snapshot,phase:'result'}),'');
 }
 assert.equal(cue({...snapshot,mode:'watch'}),'');
 assert.equal(sounds,2);
});
