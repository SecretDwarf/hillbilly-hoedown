import test from 'node:test';
import assert from 'node:assert/strict';
import {createHenRound} from '../dist/art-prototype/bots/hen-roundup.mjs';
import {createHayRound} from '../dist/art-prototype/bots/hay-relay.mjs';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {acceptHomeTrip} from '../dist/art-prototype/homestead/progress.mjs';

test('Hen completion evidence counts real human catches, not bot catches or misses',()=>{
 let id=0;
 const proofs=[];
 const observed=[];
 const s=createShowcaseSession({
  id:()=>String(++id),onSoloComplete:proof=>proofs.push(proof),
  makeRound:(_activity,options)=>{
   const round=createHenRound(options);
   return {...round,tick(input){
    const frame=round.tick(input);
    if(frame.attempt)observed.push([round.lastActionOwner(), frame.attempt]);
    if(!frame.attempt)assert.equal(round.lastActionOwner(),null);
    return frame;
   }};
  }
 });
 assert.ok(s.enter('solo') && s.ready('coop',{source:'official'}) && s.start());
 for(let i=0;i<4200&&s.view().phase==='playing';i++){
  s.action(); // Even repeated presses during the bot turn cannot claim its catches.
  s.tick(1/60);
 }
 assert.equal(s.view().phase,'result');
 assert.ok(observed.some(([owner,attempt])=>owner==='human'&&attempt==='miss'));
 assert.ok(observed.some(([owner,attempt])=>owner==='bot'&&attempt==='catch'));
 assert.equal(proofs.length,1);
 assert.equal(proofs[0].humanCatches,0);
 const local={getItem:()=>null,setItem:()=>assert.fail('bot catches must not write ranch progress')};
 assert.equal(acceptHomeTrip(proofs[0],local),'ineligible');

 observed.length=0;
 assert.ok(s.start());
 for(let i=0;i<60&&!s.view().round.caught;i++){s.action();s.tick(1/60,[0,1]);}
 for(let i=0;i<4200&&s.view().phase==='playing';i++)s.tick(1/60);
 assert.equal(proofs.length,2);
 assert.equal(proofs[1].humanCatches,1);
 assert.equal(observed.filter(([owner,attempt])=>owner==='human'&&attempt==='catch').length,1);
 assert.ok(observed.some(([owner,attempt])=>owner==='bot'&&attempt==='catch'));
});

test('Hay distinguishes a farmhand stack from a player toss in the same round',()=>{
 let id=0;
 const proofs=[];
 let farmhandStack=false;
 const s=createShowcaseSession({
  id:()=>String(++id),onSoloComplete:proof=>proofs.push(proof),
  makeRound:(_activity,options)=>{
   const round=createHayRound(options);
   return {...round,tick(input){
    const before=round.view();
    const frame=round.tick(input);
    if(frame.stacked>before.stacked){
     assert.equal(round.lastActionOwner(),'bot');
     farmhandStack=true;
    }

    return frame;
   }};
  }
 });
 assert.ok(s.enter('solo') && s.ready('hay') && s.start());
 s.action();s.tick(1/60);
 for(let i=0;i<2701&&s.view().phase==='playing';i++)s.tick(1/60);
 assert.equal(s.view().phase,'result');
 assert.equal(farmhandStack,true);
 assert.equal(proofs.length,1);
 assert.equal(proofs[0].event.status,'timeout');
 assert.equal(proofs[0].event.stacked,1);
 assert.deepEqual(proofs[0].humanHay,{tossed:true,stacked:false});
});
