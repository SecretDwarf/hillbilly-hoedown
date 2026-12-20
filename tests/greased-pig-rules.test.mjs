import test from 'node:test';
import assert from 'node:assert/strict';
import {beginGrip,shiftGrip} from '../dist/pig-rules.js';
import {confirmsGreasedPigCatch} from '../dist/art-prototype/greased-pig/score.mjs';
import {canMoveInMudPen,chooseGreasedPigFleeStep} from '../dist/art-prototype/greased-pig/movement.mjs';

test('the pure scoring rule accepts the last live grip step, not a near miss or repeat',()=>{
  const roll=()=>.25, grip=beginGrip(0,roll);
  const confirms=(gripResult,alreadyConfirmed=false)=>confirmsGreasedPigCatch({gripResult,alreadyConfirmed});
  assert.equal(confirms('grab'),false);
  assert.equal(confirms(shiftGrip(grip,'left',grip.showAt-1,roll).result),false);
  const first=shiftGrip(grip,'left',grip.showAt,roll);
  assert.equal(first.result,'step');
  assert.equal(confirms(first.result),false);
  assert.equal(confirms(shiftGrip(grip,'left',grip.slipAt,roll).result),false);
  assert.equal(confirms(shiftGrip(grip,'right',grip.showAt,roll).result),false);
  const last=shiftGrip(grip,'left',grip.slipAt-1,roll);
  assert.equal(last.result,'saved');
  assert.equal(confirms(last.result),true);
  assert.equal(confirms(last.result,true),false);
});

test('pig takes the remaining gap around a blocked lane, not through a seat or fence',()=>{
  const from=[0,0],goal=[2,0],blocked=[[.34,0],[.12,.29]];
  assert.deepEqual(chooseGreasedPigFleeStep(from,goal,[]).position,[.13,0]);
  const open=chooseGreasedPigFleeStep(from,goal,blocked);
  assert.ok(open.position[1]<0);
  assert.ok(canMoveInMudPen(from,open.position));
  for(const [x,y] of blocked)assert.ok(Math.hypot(open.position[0]-x,open.position[1]-y)>=.27);
  assert.equal(open.arrived,false);
  const edge=[3.8,0],nearFence=chooseGreasedPigFleeStep(edge,[4.1,0],[]).position;
  assert.ok(canMoveInMudPen(edge,nearFence));
  assert.ok(nearFence[0]<=3.81);
  const all=Array.from({length:6},(_,i)=>[.31*Math.cos(i*Math.PI/3),.31*Math.sin(i*Math.PI/3)]);
  assert.deepEqual(chooseGreasedPigFleeStep(from,goal,all),{position:from,arrived:false});
});
