import test from 'node:test';
import assert from 'node:assert/strict';
import {createGreasedPigWatch} from '../dist/art-prototype/greased-pig/watch-round.mjs';
import {canMoveInMudPen,GREASED_PIG_STEP_MS} from '../dist/art-prototype/greased-pig/movement.mjs';

function run(seed){
  const watch=createGreasedPigWatch({seed}), initial=watch.snapshot();
  assert.equal(watch.input,undefined);
  const first=watch.step();
  for(const role of ['human','farmhand']){
    assert.notDeepEqual(first.positions[role],initial.positions[role]);
    assert.ok(canMoveInMudPen(initial.positions[role],first.positions[role]));
  }
  assert.equal(first.result,null);
  const trace=[first];
  while(!trace.at(-1).result&&trace.length<400)trace.push(watch.step());
  const done=trace.at(-1);
  assert.equal(done.result?.status,'completed');
  assert.ok(trace.some(frame=>frame.carrier!==null&&frame.catchLedger.length===0));
  assert.ok(trace.some(frame=>frame.grip?.index===1&&frame.catchLedger.length===0));
  for(let i=1;i<trace.length;i++){
    assert.equal(trace[i].now-trace[i-1].now,GREASED_PIG_STEP_MS);
    for(const role of ['human','farmhand'])
      assert.ok(canMoveInMudPen(trace[i-1].positions[role],trace[i].positions[role]));
  }
  assert.equal(done.catchLedger.length,1);
  const [confirmed]=done.catchLedger;
  assert.equal(done.result.winner,confirmed.role);
  assert.equal(done.result.scores[confirmed.role],1);
  assert.equal(Object.values(done.result.scores).reduce((a,b)=>a+b,0),1);
  assert.equal(done.result.elapsedMs,confirmed.at);
  assert.strictEqual(watch.step().result,done.result);
  assert.deepEqual(watch.step(),done);
  return trace;
}

test('two seeded bots play a complete real round, reproducibly and without a score injection path',()=>{
  const first=run(19);
  assert.deepEqual(run(19),first);
  const second=run(1729);
  assert.notDeepEqual(second,first);
});

test('a short authoritative deadline produces a clean zero-score Watch timeout',()=>{
  const watch=createGreasedPigWatch({seed:7,durationMs:160});
  assert.equal(watch.step().result,null);
  const expired=watch.step();
  assert.deepEqual(expired.result,{status:'timeout',reason:'time-limit',
    scores:{human:0,farmhand:0},winner:null,elapsedMs:160});
  assert.deepEqual(expired.catchLedger,[]);
  assert.strictEqual(watch.step().result,expired.result);
});
