import test from 'node:test';
import assert from 'node:assert/strict';
import {roundLength} from '../dist/pig-rules.js';
import {createGreasedPigRound} from '../dist/art-prototype/greased-pig/round-model.mjs';

const grab={kind:'grab'}, left={kind:'shift',side:'left'};
function reach(game,role){
  const reach=role==='human'?.75:.34;
  for(let i=0;i<240;i++){
    const {positions,pig}=game.snapshot(), [dx,dy]=pig.map((p,j)=>p-positions[role][j]);
    const d=Math.hypot(dx,dy);
    if(d<=reach)return;
    game.move({[role]:[dx/d,dy/d]});
  }
  assert.fail('Could not reach the moving pig');
}
function beginHold(game,role){
  reach(game,role);
  assert.equal(game.input(role,grab),true);
  assert.equal(game.snapshot().result,null);
  const at=game.snapshot().grip.showAt;
  while(game.snapshot().now<at)game.move();
  assert.equal(game.input(role,left),true);
  assert.equal(game.snapshot().result,null);
}

for(const role of ['human','farmhand']){
  test(role+' finishes once on a genuine confirmed grip and locks the result',()=>{
    const game=createGreasedPigRound({random:()=>.25});
    assert.equal(game.input(role,{kind:'complete',scores:{human:9,farmhand:9}}),false);
    beginHold(game,role);
    assert.equal(game.input(role,left),true);
    const done=game.snapshot();
    assert.deepEqual(done.result,{status:'completed',reason:'catch-confirmed',
      scores:{human:Number(role==='human'),farmhand:Number(role==='farmhand')},winner:role,elapsedMs:done.now});
    assert.ok(Object.isFrozen(done.result)&&Object.isFrozen(done.result.scores));
    assert.equal(game.input(role,left),false);
    for(let i=0;i<400;i++)game.move({[role]:[1,0]});
    assert.deepEqual(game.snapshot(),done);
    assert.strictEqual(game.snapshot().result,done.result);
  });
}
test('official timeout freezes zero for an incomplete hold and rejects the last cue at deadline',()=>{
  const game=createGreasedPigRound({random:()=>.25});
  assert.equal(game.snapshot().remainingMs,roundLength);
  for(let i=0;game.snapshot().remainingMs>2000&&i<400;i++)game.move();
  while(game.snapshot().remainingMs>80)game.move();
  const expired=game.move();
  assert.deepEqual(expired.result,{status:'timeout',reason:'time-limit',
    scores:{human:0,farmhand:0},winner:null,elapsedMs:roundLength});
  assert.equal(expired.remainingMs,0);
  assert.strictEqual(game.move().result,expired.result);

  const probe=createGreasedPigRound({random:()=>.25});
  beginHold(probe,'human');
  const boundary=probe.snapshot().now+80;
  const live=createGreasedPigRound({random:()=>.25,durationMs:boundary});
  beginHold(live,'human');
  const atLimit=live.move();
  assert.equal(atLimit.result.status,'timeout');
  assert.deepEqual(atLimit.result.scores,{human:0,farmhand:0});
  assert.equal(live.input('human',left),false);
  assert.equal(live.snapshot().catchLedger.length,0);
  assert.strictEqual(live.move().result,atLimit.result);
});
