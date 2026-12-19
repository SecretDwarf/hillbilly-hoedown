import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {henApproach} from '../dist/art-prototype/showcase/hen-approach.mjs';
import {closestHen} from '../dist/art-prototype/lobby/roundup.js';

test('R07.01: approaching a hen steers into range without triggering Catch',()=>{
 let id=0,enable=true;
 const receipts=[];
 const s=createShowcaseSession({id:()=>String(++id),onSoloComplete:proof=>receipts.push(proof)});
 assert.ok(s.enter('solo')&&s.ready('coop',{source:'official'})&&s.start());
 const origin=s.view().round.actor.position;
 for(let i=0;i<120&&!closestHen(s.view().round,s.view().round.actor.position);i++){
  const steer=henApproach(enable,s.view(),[0,0]);
  enable=steer.active;
  assert.deepEqual(Object.keys(steer).sort(),['active','move']);
  s.tick(1/60,steer.move);
 }
 assert.notDeepEqual(s.view().round.actor.position,origin);
 assert.ok(closestHen(s.view().round,s.view().round.actor.position));
 for(let i=0;i<30;i++)s.tick(1/60,henApproach(true,s.view(),[0,0]).move);
 assert.equal(s.view().round.caught,0);
 assert.equal(s.view().round.attempt,null);
 assert.deepEqual(receipts,[]);
 s.action();
 s.tick(1/60,henApproach(true,s.view(),[0,0]).move);
 assert.equal(s.view().round.caught,1);
 for(let i=0;i<670&&s.view().phase==='playing';i++)s.tick(.1);
 assert.equal(receipts.length,1);
 assert.equal(receipts[0].confirmedCounts.henCaught,1);
});

test('R07.01: manual movement overrides the assist and a bot turn cannot use it',()=>{
 const human={activity:'coop',paused:false,round:{owner:'human',actor:{position:[0,0]},hens:[{x:2,y:0,caught:false}]}};
 assert.deepEqual(henApproach(true,human,[0,1]),{active:false,move:[0,1]});
 assert.deepEqual(henApproach(true,{...human,paused:true},[0,0]),{active:false,move:[0,0]});
 assert.deepEqual(henApproach(true,{...human,round:{...human.round,owner:'bot'}},[0,0]),{active:false,move:[0,0]});
});
