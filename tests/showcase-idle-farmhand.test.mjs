import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {createHenRound} from '../dist/art-prototype/bots/hen-roundup.mjs';
import {createHayRound} from '../dist/art-prototype/bots/hay-relay.mjs';
import {acceptHomeTrip,homeProgress,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';

for(const [activity,createRound] of [['coop',createHenRound],['hay',createHayRound]]){
 test('farmhand filling an idle '+activity+' seat cannot qualify it for land',()=>{
  const saved=new Map(),outcomes=[],proofs=[],confirmedBotActions=[];
  const storage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)};
  let next=0;
  const s=createShowcaseSession({
   id:()=>String(++next),
   onSoloComplete:proof=>{proofs.push(proof);outcomes.push(acceptHomeTrip(proof,storage));},
   makeRound:(name,{humanSeat,onTerminal,...options})=>{
    assert.equal(name,activity);
    assert.equal(humanSeat,activity==='coop'?0:1);
    // Simulate a farmhand taking over the reserved seat. Preserve the round's
    // assigned seat in the terminal envelope; actual action ownership is still bot.
    const round=createRound({...options,humanSeat:null,onTerminal:event=>onTerminal(event,{activity,humanSeat})});
    return {...round,tick(input){
     const frame=round.tick(input);
     const confirmed=round.lastConfirmedAction();
     if(confirmed){
      assert.equal(round.lastActionOwner(),'bot');
      confirmedBotActions.push(confirmed);
     }
     return frame;
    }};
   }
  });
  assert.ok(s.enter('solo')&&s.ready(activity,{source:'official'})&&s.start());
  for(let i=0;i<650&&s.view().phase==='playing';i++)s.tick(.1);
  assert.equal(s.view().phase,'result');
  assert.equal(s.view().terminal.status,'completed');
  if(activity==='coop'){
   assert.deepEqual(s.view().terminal.scores,{red:6,blue:6});
   assert.ok(confirmedBotActions.includes('hen-catch'));
  }else{
   assert.equal(s.view().terminal.stacked,12);
   assert.ok(confirmedBotActions.includes('hay-toss-first'));
   assert.ok(confirmedBotActions.includes('hay-stack-second'));
  }
  assert.equal(proofs.length,1);
  assert.equal(proofs[0].mode,'solo');
  assert.equal(proofs[0].source,'official');
  assert.deepEqual(proofs[0].confirmedCounts,{henCaught:0,hayTossed:0,hayStacked:0});
  assert.deepEqual(outcomes,['ineligible']);
  assert.equal(pendingHomeSquares(homeProgress(storage)),0);
  assert.equal(saved.size,0);
 });
}
