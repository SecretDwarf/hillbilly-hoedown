import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {acceptHenMastery} from '../dist/art-prototype/ranch-mastery/hen-completion.mjs';
import {loadMastery,masteryProgress} from '../dist/art-prototype/ranch-mastery/mastery.mjs';

test('R05.02: a catch earns Hen mastery only on official completion, not early exit or practice',()=>{
 const saved=new Map(),writes=[],proofs=[],outcomes=[];
 const storage={getItem:k=>saved.get(k)??null,setItem(k,v){writes.push(k);saved.set(k,v);}};
 let id=0;
 const session=createShowcaseSession({
  id:()=>String(++id),onSoloComplete:receipt=>{proofs.push(receipt);outcomes.push(acceptHenMastery(receipt,storage));}
 });
 const state=()=>loadMastery(storage,'home').state;
 function start(source){
  assert.ok(session.ready('coop',{source})&&session.start());
  for(let i=0;i<60&&!session.view().round.caught;i++){
   session.action();session.tick(1/60,[0,1]);
  }
  assert.equal(session.view().round.caught,1);
 }
 function finish(){
  for(let i=0;i<700&&session.view().phase==='playing';i++)session.tick(.1);
  assert.equal(session.view().phase,'result');
 }
 assert.ok(session.enter('solo'));
 start('official');
 assert.equal(masteryProgress(state()).hen,false);
 session.menu();
 assert.equal(session.view().recorded,0);
 assert.deepEqual(writes,[]);
 assert.deepEqual(proofs,[]);
 assert.equal(masteryProgress(state()).hen,false);

 assert.ok(session.enter('solo'));
 start('practice');finish();
 assert.equal(proofs.at(-1).confirmedCounts.henCaught,1);
 assert.deepEqual(outcomes,['ineligible']);
 assert.deepEqual(writes,[]);
 session.back();

 start('official');
 assert.equal(masteryProgress(state()).hen,false);
 finish();
 assert.deepEqual(outcomes,['ineligible','earned']);
 assert.equal(masteryProgress(state()).hen,true);
 assert.equal(masteryProgress(state()).ranchBuilder,false);
 const proof=state().proofs[0];
 assert.equal(proof.roundId,session.view().terminal.roundId);
 assert.deepEqual(proof.actions,[{kind:'hen-catch',actor:'human',profileId:'home',success:true}]);
 assert.deepEqual(writes,['hillbilly:ranch-mastery:v1:home']);
 assert.equal(acceptHenMastery(proofs.at(-1),storage),'already-earned');
 assert.equal(writes.length,1);
});

test('R05.02: catch-only or unfinished evidence cannot reach the mastery store',()=>{
 const storage={getItem:()=>assert.fail('must reject before reading storage'),setItem:()=>assert.fail('must not persist')};
 const base={mode:'solo',source:'official',activity:'coop',confirmedCounts:{henCaught:1},
  event:{roundId:'hen-1',status:'completed',result:{complete:true}}};
 for(const proof of [
  {...base,event:undefined},
  {...base,event:{...base.event,status:'cancelled'}},
  {...base,event:{...base.event,result:{complete:false}}},
  {...base,confirmedCounts:{henCaught:0}},
  {...base,source:'custom'}
 ])assert.equal(acceptHenMastery(proof,storage),'ineligible');
});
