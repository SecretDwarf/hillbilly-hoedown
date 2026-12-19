import test from 'node:test';
import assert from 'node:assert/strict';
import {actionFramePoints,actionFrameZoom,projectActionPoint} from '../dist/art-prototype/showcase/action-framing.mjs';
import {nearestUncaughtHen} from '../dist/art-prototype/showcase/hen-approach.mjs';

const target=[.9,3.6,.5],henCamera={target,eye:[target[0]+Math.sin(.43)*9.5,target[1]+Math.cos(.43)*9.5,9.5*1.03],zoom:2.4,aspect:.40};
const henRound={actor:{position:[.9,3.6]},hens:[{x:1,y:3.56,caught:true},{x:7.1,y:-1.8,caught:false}]};
const hayCamera={target:[2.3,-7.7,.7],eye:[2.3-6.2*.82,-7.7+6.2,6.2*.92],zoom:2.4,aspect:.40};

test('narrow Showcase keeps actor and actual uncaught hen inside the action frame',()=>{
 assert.equal(nearestUncaughtHen(henRound),henRound.hens[1]);
 // A real pen corner can be opposite the final uncaught hen.
 const camera=henCamera;
 const zoom=actionFrameZoom('coop',henRound,camera);
 assert.ok(zoom<camera.zoom);
 for(const p of actionFramePoints('coop',henRound)){
  const [x,y]=projectActionPoint(p,{...camera,zoom});
  assert.ok(Math.abs(x)<=.721&&Math.abs(y)<=.541);
 }
 assert.equal(actionFramePoints('coop',{...henRound,hens:[henRound.hens[0]]}).length,8);
});

test('narrow Hay framing fits both roles, bale flight and wagon without changing on a swap',()=>{
 const camera={...hayCamera,zoom:4};
 const zoom=actionFrameZoom('hay',{phase:'flight'},camera);
 assert.equal(actionFrameZoom('hay',{phase:'swap'},camera),zoom);
 assert.ok(zoom<camera.zoom);
 for(const p of actionFramePoints('hay')){
  const [x,y]=projectActionPoint(p,{...camera,zoom});
  assert.ok(Math.abs(x)<=.721&&Math.abs(y)<=.541);
 }
 assert.equal(actionFrameZoom('hay',null,{...camera,aspect:1.8}),camera.zoom);
});
