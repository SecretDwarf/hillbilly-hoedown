import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {createHenRound} from '../dist/art-prototype/bots/hen-roundup.mjs';
import {createHayRound} from '../dist/art-prototype/bots/hay-relay.mjs';
import {acceptHomeTrip} from '../dist/art-prototype/homestead/progress.mjs';

test('a decorative catch cannot become a confirmed player count',()=>{
 let id=0;
 let decorated=0;
 const proofs=[];
 const s=createShowcaseSession({
  id:()=>String(++id),onSoloComplete:proof=>proofs.push(proof),
  makeRound:(_activity,options)=>{
   const round=createHenRound(options);
   return {...round,tick(input){
    const frame=round.tick(input);
    if(frame.attempt==='miss' && round.lastActionOwner()==='human'){
     decorated++;
     return {...frame,attempt:'catch'};
    }
    return frame;
   }};
  }
 });
 assert.ok(s.enter('solo')&&s.ready('coop',{source:'official'})&&s.start());
 for(let i=0;i<4200&&s.view().phase==='playing';i++){s.action();s.tick(1/60);}
 assert.ok(decorated>0);
 assert.equal(s.view().phase,'result');
 assert.equal(proofs.length,1);
 assert.deepEqual(proofs[0].confirmedCounts,{henCaught:0,hayTossed:0,hayStacked:0});
 assert.equal(proofs[0].humanCatches,0);
 const local={getItem:()=>null,setItem:()=>assert.fail('decorative catches cannot write storage')};
 assert.equal(acceptHomeTrip(proofs[0],local),'ineligible');
});

test('confirmed player bale counts survive visual phase changes, including the final stack',()=>{
 let id=0,masked=0;
 const proofs=[];
 const s=createShowcaseSession({
  id:()=>String(++id),onSoloComplete:proof=>proofs.push(proof),
  makeRound:(_activity,options)=>{
   const round=createHayRound(options);
   return {...round,tick(input){
    const frame=round.tick(input);
    if(round.lastActionOwner()==='human'&&round.lastConfirmedAction()){
     masked++;
     return {...frame,phase:'visual-only',stacked:-1};
    }
    return frame;
   }};
  }
 });
 assert.ok(s.enter('solo')&&s.ready('hay',{source:'official'})&&s.start());
 for(let i=0;i<2701&&s.view().phase==='playing';i++){
  const frame=s.view().round;
  if(frame.owner==='human'&&(frame.phase!=='flight'||frame.canCatch))s.action();
  s.tick(1/60);
 }
 assert.equal(s.view().phase,'result');
 assert.equal(s.view().terminal.stacked,12);
 assert.equal(masked,12);
 assert.deepEqual(proofs[0].confirmedCounts,{henCaught:0,hayTossed:6,hayStacked:6});
 assert.deepEqual(proofs[0].humanHay,{tossed:true,stacked:true});
});
