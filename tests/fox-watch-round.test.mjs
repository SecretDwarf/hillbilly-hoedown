import test from 'node:test';
import assert from 'node:assert/strict';
import {createFoxWatch} from '../dist/art-prototype/fox-hen-house/watch-round.mjs';
import {foxScore} from '../dist/art-prototype/fox-hen-house/score.mjs';
import {canWalkFoxRound, venue} from '../dist/art-prototype/fox-hen-house/venue.mjs';

function observe(watch){
  const frames=[watch.snapshot()];
  for(let i=0; i<310 && !frames.at(-1).round.result && !frames.at(-1).issue; i++){
    const before=frames.at(-1);
    const next=watch.step();
    for(const role of ['fox','defender']){
      assert.ok(canWalkFoxRound(before.positions[role],next.positions[role],before.round.state));
      assert.ok(Math.hypot(...next.positions[role].map((v,i)=>v-before.positions[role][i])) <= .220001);
    }
    frames.push(next);
  }
  assert.equal(frames.at(-1).issue,null);
  return frames;
}

test('each seeded bot lineup starts at authored seats and finishes from legal destinations',()=>{
  for(const [seed,scores] of [[0,{saved:2,stolen:1}],[1,{saved:1,stolen:2}]]){
    const watch=createFoxWatch({seed});
    const frames=observe(watch), first=frames[0], last=frames.at(-1);
    assert.deepEqual(first.positions,{fox:venue.seats.fox.position,defender:venue.seats.defender.position});
    assert.equal(first.round.result,null);
    assert.equal(last.acceptedActions,7);
    assert.deepEqual(last.round.result,{status:'completed',scores});
    assert.deepEqual(foxScore(last.round.state),scores);
    assert.ok(frames.some(f=>f.round.state.hens.some(h=>h.carrier==='fox')));
    assert.ok(frames.some(f=>f.round.state.hens.some(h=>h.carrier==='defender')));
    assert.deepEqual(watch.step(),last);
    assert.deepEqual(observe(createFoxWatch({seed})),frames);
  }
});

test('shortening a Watch round produces the ordinary timeout without a scripted tally',()=>{
  const frames=observe(createFoxWatch({seed:1,durationMs:500}));
  const last=frames.at(-1);
  assert.equal(last.elapsedMs,500);
  assert.equal(last.acceptedActions,0);
  assert.deepEqual(last.round.result,{status:'timeout',scores:{saved:0,stolen:0}});
});
