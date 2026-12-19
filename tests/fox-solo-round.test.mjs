import test from 'node:test';
import assert from 'node:assert/strict';
import {createFoxSolo} from '../dist/art-prototype/fox-hen-house/solo-round.mjs';
import {foxScore} from '../dist/art-prototype/fox-hen-house/score.mjs';
import {venue} from '../dist/art-prototype/fox-hen-house/venue.mjs';

test('one human can act as Fox; trying to act as the farmhand cannot move either role',()=>{
  const solo=createFoxSolo({humanRole:'fox'});
  const human=solo.humanControls;
  let time=0;
  const press=(code,n)=>{for(let i=0;i<n;i++)assert.equal(human.keydown('fox',{code},time+=100),true);};
  const start=solo.snapshot();
  assert.deepEqual(start.seats,[{role:'fox',owner:'human'},{role:'defender',owner:'bot'}]);
  assert.equal(human.keydown('defender',{code:'KeyW'},100),false);
  assert.equal(human.directional('defender',[0,-1],100),false);
  assert.equal(human.interact('defender',100),false);
  assert.deepEqual(solo.snapshot(),start);
  press('ArrowRight',22); press('KeyW',20); press('KeyE',1);
  press('ArrowUp',7);
  // Pickup from within ordinary reach; then walk to the den.
  press('KeyE',1); press('KeyA',11); press('KeyE',1);
  const after=solo.snapshot();
  assert.deepEqual(foxScore(after.round.state),{saved:0,stolen:1});
  assert.equal(after.humanActions,3);
  solo.step(time);
  const next=solo.snapshot();
  assert.deepEqual(next.positions.fox,after.positions.fox);
  assert.notDeepEqual(next.positions.defender,after.positions.defender);
  assert.equal(next.humanActions,3);
  assert.deepEqual(solo.step(time),next);
});

test('farmhand Fox can score from normal movement and input without human credit',()=>{
  const solo=createFoxSolo();
  const before=solo.snapshot();
  assert.deepEqual(before.seats,[{role:'fox',owner:'bot'},{role:'defender',owner:'human'}]);
  let after=before;
  for(let ms=100;ms<30000 && !after.round.result;ms+=100) after=solo.step(ms);
  assert.ok(after.round.result.scores.stolen>0);
  assert.equal(after.humanActions,0);
  assert.deepEqual(after.positions.defender,venue.seats.defender.position);
  assert.throws(()=>createFoxSolo({humanRole:'guest'}),RangeError);
});
