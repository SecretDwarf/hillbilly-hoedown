import test from 'node:test';
import assert from 'node:assert/strict';
import {cosmeticSeatLook,readLook,saveLook} from '../dist/art-prototype/player-look/wardrobe.mjs';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {ROUNDUP_BOUNDS} from '../dist/art-prototype/lobby/roundup.js';

test('the selected look belongs only to the human seat in both games',()=>{
 let id=0;
 for(const [activity,seat,other] of [['coop',0,1],['hay',1,2]]){
  const solo=createShowcaseSession({id:()=>String(++id)});
  solo.enter('solo');solo.ready(activity);solo.start();
  assert.equal(solo.view().humanSeat,seat);
  assert.equal(cosmeticSeatLook('pond',solo.view().humanSeat,seat),'pond');
  assert.equal(cosmeticSeatLook('pond',solo.view().humanSeat,other),'field');
  const watch=createShowcaseSession({id:()=>String(++id)});
  watch.enter('watch');watch.ready(activity);watch.start();
  assert.equal(watch.view().humanSeat,null);
  assert.equal(cosmeticSeatLook('pond',watch.view().humanSeat,seat),'field');
 }
 assert.equal(cosmeticSeatLook('invalid',1,1),'field');
});

test('the same Hen round reaches the same pen boundary and results in either outfit',()=>{
 const data=new Map();
 const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const outcomes=[];
 for(const outfit of ['field','pond']){
  saveLook(outfit,storage);
  let serial=0;
  const s=createShowcaseSession({id:()=>String(++serial),seed:17});
  s.enter('solo');s.ready('coop');s.start();
  assert.equal(cosmeticSeatLook(readLook(storage),s.view().humanSeat,s.view().round.turn),outfit);
  for(let i=0;i<40;i++)s.tick(.08,[-1,0]);
  const edge=s.view().round.actor.position;
  assert.equal(edge[0],ROUNDUP_BOUNDS.left);
  outcomes.push({edge,caught:s.view().round.caught,scores:s.view().round.scores});
 }
 assert.deepEqual(outcomes[0],outcomes[1]);
});
