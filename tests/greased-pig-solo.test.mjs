import test from 'node:test';
import assert from 'node:assert/strict';
import {createGreasedPigSolo} from '../dist/art-prototype/greased-pig/solo-round.mjs';
import {greasedPigBotIntent} from '../dist/art-prototype/greased-pig/bot-intent.mjs';

test('solo reserves the player seat and does not let player input steer or grab as the bot',()=>{
  const one=createGreasedPigSolo({random:()=>.25}),two=createGreasedPigSolo({random:()=>.25});
  const start=one.snapshot();
  assert.deepEqual(start.seats,{human:'player',farmhand:'bot'});
  assert.ok(Object.isFrozen(start.seats));
  assert.equal(one.input('farmhand',{kind:'grab'}),false);
  assert.equal(one.input('spectator',{kind:'grab'}),false);
  const first=one.move({human:[0,-1],farmhand:[-100,0]});
  assert.deepEqual(first,two.move({human:[0,-1]}));
  assert.ok(first.positions.human[1]<start.positions.human[1]);
  assert.notDeepEqual(first.positions.farmhand,start.positions.farmhand);
});

test('the idle human earns no credit when a farmhand wins through the shared controls',()=>{
  const solo=createGreasedPigSolo({random:()=>.75}), initial=solo.snapshot();
  for(let i=0;i<400&&!solo.snapshot().result;i++)solo.move();
  const {result,positions,catchLedger}=solo.snapshot();
  assert.deepEqual(positions.human,initial.positions.human);
  assert.equal(result?.status,'completed');
  assert.equal(result.winner,'farmhand');
  assert.deepEqual(result.scores,{human:0,farmhand:1});
  assert.deepEqual(catchLedger.map(entry=>entry.role),['farmhand']);
});

test('ordinary human movement, grab and shift can win the single player seat',()=>{
  const solo=createGreasedPigSolo({random:()=>.25});
  for(let i=0;i<400&&!solo.snapshot().result;i++){
    const intent=greasedPigBotIntent(solo.snapshot(),'human');
    if(intent?.kind==='grab'||intent?.kind==='shift')solo.input('human',intent);
    solo.move(intent?.kind==='move'?{human:intent.direction}:undefined);
  }
  const {result,catchLedger}=solo.snapshot();
  assert.equal(result?.status,'completed');
  assert.deepEqual(result.scores,{human:1,farmhand:0});
  assert.equal(result.winner,'human');
  assert.deepEqual(catchLedger.map(entry=>entry.role),['human']);
});
