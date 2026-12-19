import test from 'node:test';
import assert from 'node:assert/strict';
import {createHayRound,HAY_TICK_SECONDS} from '../dist/art-prototype/bots/hay-relay.mjs';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {acceptHayMastery} from '../dist/art-prototype/ranch-mastery/hay-completion.mjs';
import {loadMastery,masteryProgress} from '../dist/art-prototype/ranch-mastery/mastery.mjs';

test('R06.03: only a completed official relay can pair a human toss and stack after the swap',()=>{
 const map=new Map(),writes=[],receipts=[];
 const storage={getItem:k=>map.get(k)??null,setItem(k,v){writes.push(k);map.set(k,v);}};
 let n=0,lastTerminal,toss,stack;
 const s=createShowcaseSession({
  id:()=>String(++n),onSoloComplete:proof=>receipts.push(proof),
  makeRound:(_activity,{onTerminal,...options})=>{
   toss=null;stack=null;
   const driver=createHayRound({...options,onTerminal:(event,actor)=>{
    lastTerminal=event;onTerminal(event,actor);
   }});
   return {...driver,tick(input){
    const frame=driver.tick(input);
    toss??=driver.lastTossToken();
    stack??=driver.lastStackToken();
    return frame;
   }};
  }
 });
 function play(source,cancel=false){
  assert.ok(s.enter('solo')&&s.ready('hay',{source})&&s.start());
  for(let i=0;i<2701&&s.view().phase==='playing';i++){
   const frame=s.view().round;
   if(frame.owner==='human'&&(frame.phase!=='flight'||frame.canCatch))s.action();
   s.tick(HAY_TICK_SECONDS);
   if(cancel&&stack)break;
  }
  assert.ok(toss&&stack);
  if(cancel){
   assert.equal(s.view().phase,'playing');
   s.menu();
   assert.equal(lastTerminal.status,'cancelled');
   return {activity:'hay',mode:'solo',source,event:lastTerminal,hayTossToken:toss,hayStackToken:stack};
  }
  assert.equal(s.view().phase,'result');
  assert.equal(s.view().terminal.stacked,12);
  const result=receipts.at(-1);
  s.menu();
  return result;
 }

 const cancelled=play('official',true);
 assert.equal(receipts.length,0);
 const practice=play('practice');
 const first=play('official');
 const second=play('official');
 assert.equal(first.event.partyId,second.event.partyId);
 assert.notEqual(first.event.roundId,second.event.roundId);

 const rejected=[
  cancelled,practice,
  {...second,hayTossToken:first.hayTossToken},
  {...second,hayStackToken:cancelled.hayStackToken},
  {...second,hayStackToken:{...second.hayStackToken,partyId:'other-party'}},
  {...second,hayStackToken:{...second.hayStackToken,seat:2}},
  {...second,hayStackToken:{...second.hayStackToken,wagon:1}},
  {...second,hayStackToken:{...second.hayStackToken,kind:'catch'}},
  {...second,event:{...second.event,status:'timeout'}},
  {...second,event:{...second.event,stacked:11}}
 ];
 for(const receipt of rejected)assert.equal(acceptHayMastery(receipt,storage),'ineligible');
 assert.equal(masteryProgress(loadMastery(storage,'home').state).hay,false);
 assert.deepEqual(writes,[]);
 assert.equal(acceptHayMastery(second,storage),'earned');
 const {state}=loadMastery(storage,'home');
 assert.equal(masteryProgress(state).hay,true);
 assert.equal(masteryProgress(state).ranchBuilder,false);
 assert.deepEqual(state.proofs[0].actions.map(({kind,wagon,seat,roundId})=>[kind,wagon,seat,roundId]),[
  ['toss',1,1,second.event.roundId],['stack',2,1,second.event.roundId]
 ]);
 assert.equal(acceptHayMastery(second,storage),'already-earned');
 assert.deepEqual(writes,['hillbilly:ranch-mastery:v1:home']);
});
