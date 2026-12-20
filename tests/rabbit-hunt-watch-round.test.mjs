import test from 'node:test';
import assert from 'node:assert/strict';
import {createRabbitHuntWatch,RABBIT_HUNT_WATCH_STEP_MS} from '../dist/art-prototype/rabbit-hunt/watch-round.mjs';
import {createRabbitHuntStandardRound} from '../dist/art-prototype/rabbit-hunt/round-model.mjs';
import {venue} from '../dist/art-prototype/rabbit-hunt/venue.mjs';

function run(seed,scenario){
  const watch=createRabbitHuntWatch({seed,scenario}),replay=createRabbitHuntStandardRound();
  const trace=[],frames=[];
  assert.equal(watch.input,undefined,'Watch exposes no human input');
  for(let i=0;i<120;i++){
    const watched=watch.step(),actions=watch.lastActions();
    replay.advance(RABBIT_HUNT_WATCH_STEP_MS);
    for(const {role,action} of actions)assert.equal(replay.input(role,action),true);
    assert.deepEqual(watched,replay.snapshot(),'same authoritative simulator follows the trace');
    trace.push(actions);
    frames.push(watched);
    if(watched.result){
      assert.equal(watch.step().result,watched.result);
      return {watched,trace,frames};
    }
  }
  assert.fail('The seeded bots did not finish within 120 ticks');
}

test('seeded Watch banks a real carrot with two bots and replays exactly through the standard round',()=>{
  for(const seed of [0,1,2]){
    const {watched,trace,frames}=run(seed),accepted=trace.flat();
    assert.equal(watched.result.status,'completed');
    assert.deepEqual(watched.result.scores,{rabbit:1,farmer:0});
    assert.deepEqual(watched.banked,[{objectId:'row-carrot',position:venue.burrow}]);
    assert.ok(accepted.some(event=>event.role==='farmer'&&event.action.type==='move'));
    assert.ok(accepted.some(event=>event.role==='rabbit'&&event.action.type==='take'));
    assert.equal(accepted.at(-1).action.type,'drop');
    assert.deepEqual(run(seed),{watched,trace,frames});
  }
  assert.notDeepEqual(run(0).trace,run(2).trace,'seed changes the farmer pace rather than the result');
});

test('a short deadline settles before bots can act and cannot manufacture a score',()=>{
  const watch=createRabbitHuntWatch({seed:0,durationMs:1});
  const finish=watch.step();
  assert.equal(finish.result.status,'timeout');
  assert.deepEqual(finish.result.scores,{rabbit:0,farmer:0});
  assert.deepEqual(watch.lastActions(),[]);
  assert.equal(watch.step().result,finish.result);
  assert.throws(()=>createRabbitHuntWatch({seed:NaN}),TypeError);
});

test('seeded Watch recovery loses and retrieves the same carrot before any point is awarded',()=>{
  for(const seed of [0,1,2]){
    const runResult=run(seed,'recovery');
    const {watched,trace,frames}=runResult;
    const tags=trace.flat().filter(event=>event.role==='farmer'&&event.action.type==='tag');
    assert.equal(tags.length,1);
    const miss=trace.findIndex(actions=>actions.includes(tags[0]));
    assert.ok(miss>0);
    assert.deepEqual(frames[miss-1].held,[{actorId:'rabbit',objectId:'row-carrot'}]);
    assert.deepEqual(frames[miss].held,[]);
    assert.deepEqual(frames[miss].loose.map(item=>item.id),['row-carrot']);
    const recovery=trace.findIndex((actions,index)=>index>miss&&actions.some(({role,action})=>
      role==='rabbit'&&action.type==='take'&&action.carrotId==='row-carrot'));
    assert.ok(recovery>miss);
    assert.deepEqual(frames[recovery].loose,[]);
    assert.deepEqual(frames[recovery].held,[{actorId:'rabbit',objectId:'row-carrot'}]);
    assert.ok(frames.slice(0,-1).every(frame=>frame.banked.length===0&&frame.result===null));
    assert.deepEqual(watched.banked,[{objectId:'row-carrot',position:venue.burrow}]);
    assert.deepEqual(watched.result.scores,{rabbit:1,farmer:0});
    assert.equal(trace.at(-1).at(-1).action.type,'drop');
    assert.deepEqual(run(seed,'recovery'),runResult);
  }
});
