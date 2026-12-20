import test from 'node:test';
import assert from 'node:assert/strict';
import {createRabbitHuntStandardRound} from '../dist/art-prototype/rabbit-hunt/round-model.mjs';

const dispatch=(round,action)=>round.input('rabbit',action);
const interact={type:'interact'};
function reachBurrow(round){
  function walk(dx,dy,count){
    for(let i=0;i<count;i++)assert.equal(dispatch(round,{type:'move',dx,dy}),true);
  }
  walk(1,0,3);
  walk(0,-1,7);
  assert.equal(dispatch(round,interact),true);
  walk(0,-1,18);
  walk(-1,0,26);
  assert.equal(round.snapshot().held[0].objectId,'row-carrot');
  assert.equal(round.snapshot().result,null);
}

test('a bank just before deadline freezes one completed result with the confirmed total',()=>{
  const round=createRabbitHuntStandardRound({durationMs:100});
  reachBurrow(round);
  round.advance(99);
  assert.equal(dispatch(round,interact),true);
  const final=round.snapshot();
  assert.deepEqual(final.result,{status:'completed',reason:'carrot-stashed',
    scores:{rabbit:1,farmer:0},winner:'rabbit',elapsedMs:99});
  assert.ok(Object.isFrozen(final.result)&&Object.isFrozen(final.result.scores));
  assert.equal(dispatch(round,interact),false);
  assert.equal(round.advance(10).result,final.result);
  assert.deepEqual(round.snapshot(),final);
});

test('official timeout at the boundary excludes the carried carrot and rejects a late drop',()=>{
  const round=createRabbitHuntStandardRound({durationMs:100});
  reachBurrow(round);
  assert.equal(round.advance(99).result,null);
  const timedOut=round.advance(1);
  assert.deepEqual(timedOut.result,{status:'timeout',reason:'time-limit',
    scores:{rabbit:0,farmer:0},winner:null,elapsedMs:100});
  assert.equal(timedOut.remainingMs,0);
  assert.equal(dispatch(round,interact),false);
  assert.equal(round.input('farmer',{type:'tag'}),false);
  assert.equal(round.advance(999).result,timedOut.result);
  assert.deepEqual(round.snapshot(),timedOut);
  assert.equal(createRabbitHuntStandardRound({durationMs:100}).snapshot().result,null);
});

test('the simulation clock rejects invalid time and clamps a large advance to the deadline',()=>{
  assert.throws(()=>createRabbitHuntStandardRound({durationMs:0}),RangeError);
  const round=createRabbitHuntStandardRound({durationMs:120});
  for(const d of [-1,NaN,Infinity,.25])assert.throws(()=>round.advance(d),RangeError);
  assert.equal(round.snapshot().now,0);
  assert.equal(round.advance(Number.MAX_SAFE_INTEGER).result.elapsedMs,120);
});
