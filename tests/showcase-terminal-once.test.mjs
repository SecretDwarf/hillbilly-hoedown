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

test('a delayed result from the previous Hay round cannot finalize its live replay',()=>{
 let id=0;
 const delivered=[];
 const proofs=[];
 const s=createShowcaseSession({
  id:()=>String(++id),
  onSoloComplete:proof=>proofs.push(proof),
  makeRound:(activity,{onTerminal,...options})=>{
   assert.equal(activity,'hay');
   return createHayRound({...options,onTerminal:(event,actor)=>{
    delivered.push({event,actor,deliver:onTerminal});
    onTerminal(event,actor);
   }});
  }
 });
 function finish(){
  for(let i=0;i<2701&&s.view().phase==='playing';i++){
   const round=s.view().round;
   if(round.owner==='human'&&(round.phase!=='flight'||round.canCatch))s.action();
   s.tick(1/60);
  }
  assert.equal(s.view().phase,'result');
  assert.equal(s.view().terminal.status,'completed');
 }

 assert.ok(s.enter('solo'));
 assert.ok(s.ready('hay'));
 assert.ok(s.start());
 finish();
 assert.equal(delivered.length,1);
 assert.equal(proofs.length,1);
 const prior=delivered[0];

 assert.ok(s.start());
 s.tick(1/60);
 const replay=s.view();
 assert.equal(replay.phase,'playing');
 assert.equal(replay.terminal,null);
 assert.equal(replay.recorded,1);
 prior.deliver(prior.event,prior.actor);
 assert.deepEqual(s.view(),replay);
 assert.equal(proofs.length,1);

 finish();
 assert.equal(delivered.length,2);
 const current=delivered[1];
 assert.equal(current.event.partyId,prior.event.partyId);
 assert.deepEqual(current.actor,prior.actor);
 assert.notEqual(current.event.roundId,prior.event.roundId);
 assert.strictEqual(s.view().terminal,current.event);
 assert.equal(s.view().recorded,2);
 assert.deepEqual(proofs.map(proof=>proof.event),[prior.event,current.event]);
});
