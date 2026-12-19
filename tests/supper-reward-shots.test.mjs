import test from 'node:test';
import assert from 'node:assert/strict';
import {supperRewardBeats,supperRewardShot} from '../dist/art-prototype/homestead/supper-reward-shots.mjs';
import {HOME_REWARD_ANCHORS as anchors} from '../dist/art-prototype/homestead/reward-anchors.mjs';
import {projectActionPoint} from '../dist/art-prototype/showcase/action-framing.mjs';

const placement={egg:{anchor:anchors.egg},hay:{anchor:anchors.hay}};
const empty={henRound:null,hayRound:null,hayBales:0};
test('unset, fabricated egg counts, and blocked displays create no supper reward stops',()=>{
 assert.deepEqual(supperRewardBeats(empty,placement),[]);
 assert.deepEqual(supperRewardBeats({...empty,henEggs:5},placement),[]);
 const saved={...empty,henRound:'official-hen',hayBales:3};
 const blocked={...placement,egg:{anchor:null,suggestion:placement.egg}};
 assert.deepEqual(supperRewardBeats(saved,blocked).map(b=>b.id),['hay']);
});
test('the camera uses saved egg and visible partial hay counts at authored anchors',()=>{
 const saved={...empty,henRound:'official-hen',henEggs:2,hayBales:7};
 const beats=supperRewardBeats(Object.freeze(saved),placement);
 assert.deepEqual(beats.map(b=>[b.id,b.count]),[['egg',2],['hay',7]]);
 assert.match(beats[1].caption,/Partial hay load: 7 of 12/);
 assert.equal(supperRewardBeats({...saved,hayBales:12},placement)[1].count,11);
 assert.equal(supperRewardBeats({...saved,hayBales:12,hayRound:'official-hay'},placement)[1].count,12);
 for(const beat of beats)for(const aspect of [1.25,1.85]){
  const [x,y,z]=beat.anchor.origin;
  const camera={...supperRewardShot(beat,aspect),aspect};
  for(const [dx,dy] of [[-beat.anchor.w/2,-beat.anchor.h/2],[beat.anchor.w/2,beat.anchor.h/2]]){
   const [u,v]=projectActionPoint([x+dx,y+dy,z],camera);
   assert.ok(Math.abs(u)<.75&&Math.abs(v)<.75);
  }
 }
});
