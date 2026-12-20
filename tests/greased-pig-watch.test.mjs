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

test('the seeded recovery trace includes a genuine slip, corrective chase, and a scored regrab',()=>{
  function traceRecovery(){
    const watch=createGreasedPigWatch({seed:19,scenario:'recovery'}), frames=[watch.snapshot()];
    while(!frames.at(-1).result&&frames.length<400)frames.push(watch.step());
    return frames;
  }
  const frames=traceRecovery();
  assert.deepEqual(traceRecovery(),frames);
  const slipped=frames.findIndex(frame=>frame.lastSlip?.kind==='slipped');
  assert.ok(slipped>0);
  const after=frames[slipped],before=frames[slipped-1],role=after.lastSlip.role;
  assert.equal(before.carrier,role);
  assert.equal(before.grip.index,1);
  assert.ok(after.now>=before.grip.slipAt);
  assert.equal(after.carrier,null);
  assert.equal(after.grip,null);
  const regrab=frames.findIndex((frame,i)=>i>slipped&&frame.carrier!==null);
  assert.ok(regrab>slipped+1);
  for(const frame of frames.slice(0,regrab+1))assert.equal(frame.catchLedger.length,0);
  const recovered=frames[regrab];
  assert.ok(recovered.grip.showAt>after.now);
  assert.equal(recovered.carrier,role);
  assert.notDeepEqual(recovered.positions[role],after.positions[role]);
  for(let i=slipped+1;i<=regrab;i++)
    assert.ok(canMoveInMudPen(frames[i-1].positions[role],frames[i].positions[role]));
  const terminal=frames.at(-1);
  assert.equal(terminal.result?.status,'completed');
  assert.equal(terminal.result.winner,role);
  assert.equal(terminal.result.scores[role],1);
  assert.deepEqual(terminal.catchLedger,[{kind:'catch',role,at:terminal.now}]);
});
