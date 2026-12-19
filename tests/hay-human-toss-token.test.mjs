import test from 'node:test';
import assert from 'node:assert/strict';
import {createHayRound,HAY_TICK_SECONDS} from '../dist/art-prototype/bots/hay-relay.mjs';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';

test('R06.01: the actual thrower and successful launch determine the human toss token',()=>{
 for(const humanSeat of [1,2,null]){
  const tokens=[],farmhandTosses=[];
  const driver=createHayRound({partyId:'party',roundId:'relay-'+humanSeat,humanSeat,seed:17,onTerminal:()=>{}});
  for(let i=0;i<2701&&driver.view().status==='running';i++){
   const before=driver.view();
   const after=driver.tick({action:before.owner==='human'&&(before.phase!=='flight'||before.canCatch)});
   const token=driver.lastTossToken();
   const launched=before.phase==='ready'&&after.phase==='flight';
   if(!launched){assert.equal(token,null);continue;}
   if(before.owner==='bot'){
    farmhandTosses.push(before.wagon);
    assert.equal(token,null);
   }else{
    assert.deepEqual(token,{kind:'toss',actor:'human',success:true,partyId:'party',
     roundId:'relay-'+humanSeat,wagon:before.wagon,seat:before.thrower});
    assert.equal(Object.isFrozen(token),true);
    tokens.push(token);
   }
  }
  assert.equal(driver.view().status,'completed');
  assert.ok(farmhandTosses.length>0);
  assert.deepEqual(tokens.map(t=>t.wagon),humanSeat===null?[]:Array(6).fill(humanSeat));
 }
});

test('R06.01: a Solo receipt carries the first human toss and drops it on replay',()=>{
 let next=0;
 const proofs=[];
 const s=createShowcaseSession({id:()=>String(++next),onSoloComplete:proof=>proofs.push(proof)});
 assert.ok(s.enter('solo')&&s.ready('hay',{source:'official'})&&s.start());
 s.action();s.tick(HAY_TICK_SECONDS);
 for(let i=0;i<2701&&s.view().phase==='playing';i++)s.tick(HAY_TICK_SECONDS);
 assert.equal(proofs.length,1);
 const one=proofs[0];
 assert.equal(one.confirmedCounts.hayTossed,1);
 assert.deepEqual(one.hayTossToken,{kind:'toss',actor:'human',success:true,
  partyId:one.event.partyId,roundId:one.event.roundId,wagon:1,seat:1});
 assert.ok(s.start());
 for(let i=0;i<2701&&s.view().phase==='playing';i++)s.tick(HAY_TICK_SECONDS);
 assert.equal(proofs.length,2);
 assert.equal(proofs[1].hayTossToken,null);
 assert.equal(proofs[1].confirmedCounts.hayTossed,0);
});
