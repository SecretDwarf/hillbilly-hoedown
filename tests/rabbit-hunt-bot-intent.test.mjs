import test from 'node:test';
import assert from 'node:assert/strict';
import {createRabbitHuntInput} from '../dist/art-prototype/rabbit-hunt/round-input.mjs';
import {rabbitHuntBotIntent} from '../dist/art-prototype/rabbit-hunt/bot-intent.mjs';
import {canWalkRabbitHunt,venue} from '../dist/art-prototype/rabbit-hunt/venue.mjs';

const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

test('the first rabbit decision is an accepted ordinary input toward the authored carrot',()=>{
  const sim=createRabbitHuntInput();
  const start=sim.snapshot(),intent=rabbitHuntBotIntent(start,'rabbit');
  assert.equal(intent.type,'move');
  assert.equal(sim.snapshot(),start,'planning did not change the snapshot');
  assert.equal(sim.input('rabbit',intent),true);
  assert.ok(distance(sim.snapshot().actors.rabbit.position,venue.objective)<
    distance(start.actors.rabbit.position,venue.objective));
  assert.deepEqual(sim.snapshot().banked,[]);
  assert.equal(rabbitHuntBotIntent(sim.snapshot(),'farmer'),null);
  assert.equal(rabbitHuntBotIntent(start,'spectator'),null);
  assert.equal(rabbitHuntBotIntent({...start,result:{status:'timeout'}},'rabbit'),null);
});

test('after a real pickup, carrying past a bed and farmer pursuit both use legal intents',()=>{
  const sim=createRabbitHuntInput();
  for(let i=0;i<30&&!sim.snapshot().held.length;i++){
    const action=rabbitHuntBotIntent(sim.snapshot(),'rabbit');
    assert.ok(['move','take'].includes(action?.type));
    assert.equal(sim.input('rabbit',action),true);
  }
  assert.equal(sim.snapshot().held[0].objectId,'row-carrot');
  const start=sim.snapshot().actors.rabbit.position;
  assert.equal(canWalkRabbitHunt(start,venue.burrow),false,'the direct stash line crosses a bed');
  assert.equal(sim.input('rabbit',rabbitHuntBotIntent(sim.snapshot(),'rabbit')),true);
  const moved=sim.snapshot().actors.rabbit.position;
  assert.ok(moved[1]<start[1]&&canWalkRabbitHunt(start,moved),'carrier advances via the south path');
  let tagged=false;
  for(let i=0;i<30&&!tagged;i++){
    const action=rabbitHuntBotIntent(sim.snapshot(),'farmer');
    assert.ok(['move','tag'].includes(action?.type));
    assert.equal(sim.input('farmer',action),true);
    tagged=action.type==='tag';
  }
  assert.equal(tagged,true);
  assert.equal(sim.snapshot().loose[0].id,'row-carrot');
  assert.deepEqual(sim.snapshot().banked,[]);
  assert.deepEqual(rabbitHuntBotIntent(sim.snapshot(),'rabbit'),{type:'take',carrotId:'row-carrot'});
});
