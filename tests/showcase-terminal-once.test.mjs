import test from 'node:test';
import assert from 'node:assert/strict';
import {createHayRound} from '../dist/art-prototype/bots/hay-relay.mjs';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';

for(const expected of ['completed','timeout']){
 test('duplicate '+expected+' Hay callback cannot replace Results or award progress twice',()=>{
  let id=0;
  let deliveries=0;
  let first;
  const proofs=[];
  const s=createShowcaseSession({
   id:()=>String(++id),
   onSoloComplete:proof=>proofs.push(proof),
   makeRound:(activity,{onTerminal,...options})=>{
    assert.equal(activity,'hay');
    return createHayRound({...options,onTerminal:(event,actor)=>{
     deliveries++;
     first=event;
     onTerminal(event,actor);
     const accepted=s.view();
     assert.equal(accepted.phase,'result');
     assert.equal(accepted.recorded,1);
     assert.strictEqual(accepted.terminal,first);

     // Re-deliver the same identity and status with a conflicting score.
     deliveries++;
     onTerminal({...event,stacked:event.stacked+1},actor);
     assert.deepEqual(s.view(),accepted);
     assert.strictEqual(s.view().terminal,first);
    }});
   }
  });
  assert.ok(s.enter('solo'));
  assert.ok(s.ready('hay'));
  assert.ok(s.start());
  for(let i=0;i<2701&&s.view().phase==='playing';i++){
   const round=s.view().round;
   if(expected==='completed'&&round.owner==='human'&&(round.phase!=='flight'||round.canCatch))s.action();
   s.tick(1/60);
  }
  assert.equal(deliveries,2);
  assert.equal(s.view().terminal.status,expected);
  assert.equal(s.view().terminal.stacked,expected==='completed'?12:0);
  s.tick(1);
  assert.equal(proofs.length,1);
  assert.strictEqual(proofs[0].event,first);
  assert.equal(s.view().recorded,1);
 });
}
