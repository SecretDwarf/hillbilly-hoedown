import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {createHenRound} from '../dist/art-prototype/bots/hen-roundup.mjs';
import {createHayRound} from '../dist/art-prototype/bots/hay-relay.mjs';
import {acceptHomeTrip} from '../dist/art-prototype/homestead/progress.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';

for(const [activity,makeRound,leave] of [['coop',createHenRound,'menu'],['hay',createHayRound,'back']]){
 test('cancelling an official '+activity+' round after player progress cannot award land',()=>{
  const prior=new Map([
   ['hillbilly:home-trip:v1',JSON.stringify({version:1,henRound:'existing',claimed:'west'})],
   [OWNED_TILES_KEY,JSON.stringify({version:1,claims:[]})]
  ]);
  const before=[...prior],reads=[],writes=[],awards=[],terminalEvents=[],actions=[];
  const storage={
   getItem(key){reads.push(key);return prior.get(key)??null;},
   setItem(key,value){writes.push(key);prior.set(key,value);}
  };
  let id=0;
  const s=createShowcaseSession({
   id:()=>String(++id),
   onSoloComplete:proof=>awards.push(acceptHomeTrip(proof,storage)),
   makeRound:(_activity,{onTerminal,...options})=>{
    const round=makeRound({...options,onTerminal:(event,actor)=>{
     terminalEvents.push(event);onTerminal(event,actor);
    }});
    return {...round,tick(input){
     const frame=round.tick(input),action=round.lastConfirmedAction();
     if(action&&round.lastActionOwner()==='human')actions.push(action);
     return frame;
    }};
   }
  });
  assert.ok(s.enter('solo')&&s.ready(activity,{source:'official'})&&s.start());
  if(activity==='coop'){
   for(let i=0;i<60&&!s.view().round.caught;i++){s.action();s.tick(1/60,[0,1]);}
   assert.ok(actions.includes('hen-catch'));
  }else{
   for(let i=0;i<2701&&s.view().phase==='playing'&&!actions.includes('hay-stack-second');i++){
    const frame=s.view().round;
    if(frame.owner==='human'&&(frame.phase!=='flight'||frame.canCatch))s.action();
    s.tick(1/60);
   }
   assert.ok(actions.includes('hay-toss-first'));
   assert.ok(actions.includes('hay-stack-second'));
   assert.ok(s.view().round.stacked>0&&s.view().round.stacked<12);
  }
  assert.equal(s.view().phase,'playing');
  s[leave]();
  assert.equal(s.view().phase,leave==='menu'?'menu':'ranch');
  assert.equal(s.view().recorded,0);
  assert.equal(terminalEvents.length,1);
  assert.equal(terminalEvents[0].status,'cancelled');
  assert.deepEqual(awards,[]);

  // The save boundary must also ignore a forwarded cancellation carrying prior actions.
  assert.equal(acceptHomeTrip({
   mode:'solo',source:'official',activity,event:terminalEvents[0],
   humanCatches:activity==='coop'?1:0,
   humanHay:{tossed:activity==='hay',stacked:activity==='hay'}
  },storage),'ineligible');
  assert.deepEqual(reads,[]);
  assert.deepEqual(writes,[]);
  assert.deepEqual([...prior],before);
 });
}
