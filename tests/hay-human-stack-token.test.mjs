import test from 'node:test';
import assert from 'node:assert/strict';
import {createHayRound,HAY_TICK_SECONDS} from '../dist/art-prototype/bots/hay-relay.mjs';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';

test('R06.02: a catch leaves the stack token empty until a human places that bale',()=>{
 let catches=0,botStacks=0;
 const seated=[];
 const driver=createHayRound({partyId:'party',roundId:'relay',humanSeat:1,seed:17,onTerminal:()=>{}});
 for(let i=0;i<2701&&driver.view().status==='running';i++){
  const before=driver.view();
  const after=driver.tick({action:before.owner==='human'&&(before.phase!=='flight'||before.canCatch)});
  const token=driver.lastStackToken();
  if(before.owner==='human'&&before.phase==='flight'&&after.phase==='carrying'){
   catches++;
   assert.equal(after.stacked,before.stacked);
   assert.equal(token,null);
  }
  if(after.stacked>before.stacked){
   if(before.owner==='bot'){
    botStacks++;
    assert.equal(token,null);
   }else{
    assert.deepEqual(token,{kind:'stack',actor:'human',success:true,partyId:'party',roundId:'relay',
     wagon:2,seat:1,slot:seated.length+1});
    assert.equal(Object.isFrozen(token),true);
    seated.push(token);
   }
  }else assert.equal(token,null);
 }
 assert.equal(catches,6);
 assert.equal(botStacks,6);
 assert.equal(seated.length,6);
 assert.equal(driver.view().stacked,12);
 assert.equal(driver.view().status,'completed');
});

test('R06.02: a timeout while carrying a bale has no human stack evidence in the receipt',()=>{
 let id=0;
 const receipts=[];
 const session=createShowcaseSession({id:()=>String(++id),onSoloComplete:proof=>receipts.push(proof)});
 assert.ok(session.enter('solo')&&session.ready('hay',{source:'official'})&&session.start());
 for(let i=0;i<2701&&session.view().phase==='playing';i++){
  const r=session.view().round;
  if(r.owner==='human'&&r.phase!=='carrying'&&(r.phase!=='flight'||r.canCatch))session.action();
  session.tick(HAY_TICK_SECONDS);
  if(session.view().round.phase==='carrying'&&session.view().round.owner==='human')break;
 }
 assert.equal(session.view().round.phase,'carrying');
 assert.equal(session.view().round.stacked,6);
 for(let i=0;i<2701&&session.view().phase==='playing';i++)session.tick(HAY_TICK_SECONDS);
 const [partial]=receipts;
 assert.equal(partial.event.status,'timeout');
 assert.equal(partial.confirmedCounts.hayStacked,0);
 assert.equal(partial.hayStackToken,null);
 assert.ok(partial.hayTossToken);
 assert.ok(session.start());
 for(let i=0;i<2701&&session.view().phase==='playing';i++){
  const r=session.view().round;
  if(r.owner==='human'&&(r.phase!=='flight'||r.canCatch))session.action();
  session.tick(HAY_TICK_SECONDS);
 }
 const complete=receipts[1];
 assert.equal(complete.event.status,'completed');
 assert.equal(complete.confirmedCounts.hayStacked,6);
 assert.deepEqual(complete.hayStackToken,{kind:'stack',actor:'human',success:true,
  partyId:complete.event.partyId,roundId:complete.event.roundId,wagon:2,seat:1,slot:1});
});
