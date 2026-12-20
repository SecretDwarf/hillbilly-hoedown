import test from 'node:test';
import assert from 'node:assert/strict';
import {createRabbitHuntWatch,RABBIT_HUNT_WATCH_STEP_MS} from '../dist/art-prototype/rabbit-hunt/watch-round.mjs';
import {createRabbitHuntStandardRound} from '../dist/art-prototype/rabbit-hunt/round-model.mjs';
import {venue} from '../dist/art-prototype/rabbit-hunt/venue.mjs';

function run(seed){
  const watch=createRabbitHuntWatch({seed}),replay=createRabbitHuntStandardRound();
  const trace=[];
  assert.equal(watch.input,undefined,'Watch exposes no human input');
  for(let i=0;i<120;i++){
    const watched=watch.step(),actions=watch.lastActions();
    replay.advance(RABBIT_HUNT_WATCH_STEP_MS);
    for(const {role,action} of actions)assert.equal(replay.input(role,action),true);
    assert.deepEqual(watched,replay.snapshot(),'same authoritative simulator follows the trace');
    trace.push(actions);
    if(watched.result){
      assert.equal(watch.step().result,watched.result);
      return {watched,trace};
    }
  }
  assert.fail('The seeded bots did not finish within 120 ticks');
}

test('seeded Watch banks a real carrot with two bots and replays exactly through the standard round',()=>{
  for(const seed of [0,1,2]){
    const {watched,trace}=run(seed),accepted=trace.flat();
    assert.equal(watched.result.status,'completed');
    assert.deepEqual(watched.result.scores,{rabbit:1,farmer:0});
    assert.deepEqual(watched.banked,[{objectId:'row-carrot',position:venue.burrow}]);
    assert.ok(accepted.some(event=>event.role==='farmer'&&event.action.type==='move'));
    assert.ok(accepted.some(event=>event.role==='rabbit'&&event.action.type==='take'));
    assert.equal(accepted.at(-1).action.type,'drop');
    assert.deepEqual(run(seed),{watched,trace});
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
