import test from 'node:test';
import assert from 'node:assert/strict';
import {greasedPigBotIntent} from '../dist/art-prototype/greased-pig/bot-intent.mjs';
import {createGreasedPigRound} from '../dist/art-prototype/greased-pig/round-model.mjs';
import {canMoveInMudPen} from '../dist/art-prototype/greased-pig/movement.mjs';

const gap=({pig,positions},role)=>Math.hypot(...pig.map((v,i)=>v-positions[role][i]));

for(const role of ['human','farmhand']){
  test(role+' bot starts toward the live pig with legal ordinary movement',()=>{
    const round=createGreasedPigRound({random:()=>.25}), before=round.snapshot();
    const decision=greasedPigBotIntent(before,role);
    assert.equal(decision.kind,'move');
    assert.ok(Math.abs(Math.hypot(...decision.direction)-1)<1e-9);
    const after=round.move({[role]:decision.direction});
    assert.ok(canMoveInMudPen(before.positions[role],after.positions[role]));
    assert.ok(gap(after,role)<gap(before,role));
    assert.equal(after.carrier,null);
    assert.deepEqual(after.catchLedger,[]);
    assert.equal(after.result,null);
  });
}

test('real pursuit reaches an ordinary Grab and only a visible slip cue suggests Shift',()=>{
  const round=createGreasedPigRound({random:()=>.75}),role='farmhand';
  let intent;
  for(let i=0;i<240;i++){
    intent=greasedPigBotIntent(round.snapshot(),role);
    if(intent?.kind!=='move')break;
    round.move({[role]:intent.direction});
  }
  assert.deepEqual(intent,{kind:'grab'});
  assert.equal(round.input(role,intent),true);
  assert.equal(greasedPigBotIntent(round.snapshot(),role),null);
  const on=round.snapshot().grip.showAt;
  while(round.snapshot().now<on)round.move();
  const cue=greasedPigBotIntent(round.snapshot(),role);
  assert.deepEqual(cue,{kind:'shift',side:'right'});
  assert.equal(round.input(role,cue),true);
  assert.equal(round.snapshot().result,null);
  assert.deepEqual(round.snapshot().catchLedger,[]);
  assert.equal(greasedPigBotIntent(round.snapshot(),'unassigned'),null);
});
