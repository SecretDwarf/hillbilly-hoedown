import test from 'node:test';
import assert from 'node:assert/strict';
import {createFoxRound} from '../dist/art-prototype/fox-hen-house/round-model.mjs';
import {canWalkFoxRound, venue} from '../dist/art-prototype/fox-hen-house/venue.mjs';

const pen=[2.4,2.5], gap=[2.4,-2.17];
function run(round){
  let elapsed=0;
  const positions=Object.fromEntries(Object.entries(venue.seats).map(([role,seat])=>[role,seat.position]));
  function walk(role, ...points){
    for(const point of points){
      const from=positions[role];
      const steps=Math.max(1,Math.ceil(Math.hypot(...point.map((v,i)=>v-from[i]))/.15));
      let prior=from;
      for(let step=1;step<=steps;step++){
        const next=point.map((v,i)=>from[i]+(v-from[i])*step/steps);
        assert.ok(canWalkFoxRound(prior,next,round.snapshot().state), JSON.stringify({role,prior,next}));
        prior=next;
      }
      positions[role]=point;
    }
  }
  function act(role,kind,targetId,ms=++elapsed){
    return round.input({role,position:positions[role]}, {kind,targetId}, ms);
  }
  walk('fox',[-2.5,3.4],[2.4,3.4],[2.4,-1.13]);
  assert.equal(act('fox','breach','fox-gap'),null);
  walk('fox',gap);
  assert.equal(act('fox','grab','hen-1'),null);
  walk('fox',[0,-2.55]);
  assert.equal(act('fox','release','fox-den'),null);
  function gather(id,position){
    walk('defender',gap,position);
    assert.equal(act('defender','gather',id),null);
    walk('defender',gap,pen);
  }
  return {gather, act};
}

test('ordinary deposits finalize once when the last authored hen reaches a destination',()=>{
  const round=createFoxRound({durationMs:5000});
  const {gather,act}=run(round);
  gather('hen-2',[.8,-2.48]);
  assert.equal(act('defender','release','safe-pen'),null);
  gather('hen-3',[-2,-2.48]);
  const result=act('defender','release','safe-pen');
  assert.deepEqual(result,{status:'completed',scores:{saved:2,stolen:1}});
  assert.ok(Object.isFrozen(result.scores));
  const terminal=round.snapshot();
  assert.ok(terminal.remainingMs>0);
  assert.strictEqual(terminal.result,result);
  assert.strictEqual(round.advance(5000),result);
  assert.strictEqual(act('defender','release','safe-pen',6000),result);
  assert.deepEqual(round.snapshot(),terminal);
});

test('official deadline reports only confirmed hens and ignores input at the exact boundary',()=>{
  const round=createFoxRound({durationMs:5000});
  const {gather,act}=run(round);
  gather('hen-2',[.8,-2.48]);
  assert.equal(round.advance(4999),null);
  assert.equal(round.advance(1),null);
  assert.equal(round.snapshot().remainingMs,1);
  assert.equal(act('defender','release','safe-pen',4998),null);
  const result=act('defender','release','safe-pen',5000);
  assert.deepEqual(result,{status:'timeout',scores:{saved:0,stolen:1}});
  assert.equal(round.snapshot().remainingMs,0);
  assert.equal(round.snapshot().state.hens[1].carrier,'defender');
  assert.strictEqual(round.advance(5001),result);
  assert.strictEqual(act('defender','release','safe-pen',5001),result);
});

test('a clock-only timeout works on a fresh round without inventing a score',()=>{
  const round=createFoxRound({durationMs:5000});
  assert.equal(round.advance(Infinity),null);
  assert.deepEqual(round.advance(5001),{status:'timeout',scores:{saved:0,stolen:0}});
  assert.equal(round.snapshot().remainingMs,0);
  assert.throws(()=>createFoxRound({durationMs:0}),RangeError);
});
