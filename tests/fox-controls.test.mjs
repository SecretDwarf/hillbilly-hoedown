import test from 'node:test';
import assert from 'node:assert/strict';
import {createFoxControls} from '../dist/art-prototype/fox-hen-house/controls.mjs';
import {createFoxRound} from '../dist/art-prototype/fox-hen-house/round-model.mjs';
import {foxScore} from '../dist/art-prototype/fox-hen-house/score.mjs';
import {foxBotIntent} from '../dist/art-prototype/fox-hen-house/bot-intent.mjs';

test('keyboard moves from spawn, opens the tagged gap, grabs a hen and banks it',()=>{
  const round=createFoxRound({durationMs:30000}), input=createFoxControls(round);
  let now=0;
  const press=(code,repeat=false)=>input.keydown('fox',{code,repeat},now+=100);
  const walk=(code,n)=>{for(let i=0;i<n;i++)assert.equal(press(code),true,code);};
  assert.equal(press('KeyE'),false);
  walk('ArrowRight',22);
  walk('KeyW',20);
  assert.equal(press('KeyE',true),false);
  assert.equal(press('KeyE'),true);
  assert.equal(round.snapshot().state.openGap,'fox-gap');
  walk('ArrowUp',5);
  assert.equal(press('KeyE'),true);
  assert.equal(round.snapshot().state.hens[0].carrier,'fox');
  assert.deepEqual(foxScore(round.snapshot().state),{saved:0,stolen:0});
  walk('KeyW',2);
  walk('KeyA',11);
  assert.equal(press('KeyE'),true);
  assert.deepEqual(foxScore(round.snapshot().state),{saved:0,stolen:1});
  assert.equal(press('KeyE'),true); // Another loose hen is now in range.
  assert.equal(round.snapshot().state.hens[1].carrier,'fox');
  assert.deepEqual(foxScore(round.snapshot().state),{saved:0,stolen:1});
});

test('the bot can submit through the same adapter; blocked movement and timeout still apply',()=>{
  const round=createFoxRound({durationMs:2000}), input=createFoxControls(round);
  assert.equal(input.move('fox',[20,0]),true);
  assert.ok(Math.abs(input.actor('fox').position[0]-(-2.28)) < 1e-10);
  const start=input.actor('defender').position;
  for(let i=0;i<30 && input.move('defender',[-1,0]);i++);
  assert.ok(input.actor('defender').position[0] < start[0]);
  assert.equal(input.move('unknown',[1,0]),false);
  for(let i=0;i<21;i++)assert.equal(input.move('fox',[1,0]),true);
  for(let i=0;i<20;i++)assert.equal(input.move('fox',[0,-1]),true);
  const action=foxBotIntent(round.snapshot().state,input.actor('fox'));
  assert.deepEqual(action,{kind:'breach',targetId:'fox-gap'});
  assert.equal(input.submit('fox',action,1500),true);
  assert.equal(input.keydown('fox',{code:'ArrowUp'},2000),false);
  assert.equal(round.snapshot().result.status,'timeout');
  assert.equal(input.move('fox',[0,-1]),false);
});
