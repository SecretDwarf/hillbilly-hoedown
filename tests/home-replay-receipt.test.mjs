import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {acceptHomeTrip,claimHomeSquare,homeProgress,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';

test('R11.01: neither the same receipt nor another qualifying run of that game grants a second plot',()=>{
 const data=new Map();
 let writes=0,id=0;
 const local={getItem:key=>data.get(key)??null,setItem(key,value){writes++;data.set(key,value);}};
 const receipts=[];
 const game=createShowcaseSession({id:()=>String(++id),onSoloComplete:receipt=>receipts.push(receipt)});
 assert.ok(game.enter('solo'));
 function finish(activity){
  assert.ok(game.ready(activity,{source:'official'})&&game.start());
  if(activity==='coop'){
   for(let i=0;i<60&&!game.view().round.caught;i++){game.action();game.tick(1/60,[0,1]);}
   assert.equal(game.view().round.caught,1);
   for(let i=0;i<650&&game.view().phase==='playing';i++)game.tick(.1);
  }else{
   for(let i=0;i<2701&&game.view().phase==='playing';i++){
    const r=game.view().round;
    if(r.owner==='human'&&(r.phase!=='flight'||r.canCatch))game.action();
    game.tick(1/60);
   }
   assert.equal(game.view().terminal.stacked,12);
  }
  assert.equal(game.view().phase,'result');
  const receipt=receipts.at(-1);
  assert.equal(receipt.event.status,'completed');
  game.back();
  return receipt;
 }
 const original=finish('coop');
 assert.equal(acceptHomeTrip(original,local),'earned');
 assert.equal(pendingHomeSquares(homeProgress(local)),1);
 assert.equal(claimHomeSquare('west',local),'claimed');
 const saved=[...data],writeCount=writes;
 const duplicate=finish('coop'),hay=finish('hay');
 assert.notEqual(duplicate.event.roundId,original.event.roundId);
 assert.equal(acceptHomeTrip(original,local),'already-earned');
 assert.equal(acceptHomeTrip(duplicate,local),'already-earned');
 assert.equal(acceptHomeTrip({...hay,event:{...hay.event,roundId:original.event.roundId}},local),'already-earned');
 assert.equal(claimHomeSquare('east',local),'ineligible');
 assert.deepEqual(homeProgress(local).claims,['west']);
 assert.equal(pendingHomeSquares(homeProgress(local)),0);
 assert.deepEqual([...data],saved);
 assert.equal(writes,writeCount);
 assert.equal(acceptHomeTrip(hay,local),'earned');
 assert.equal(pendingHomeSquares(homeProgress(local)),1);
 assert.equal(claimHomeSquare('east',local),'claimed');
 const secondHay=finish('hay');
 assert.equal(acceptHomeTrip(secondHay,local),'already-earned');
 assert.deepEqual(homeProgress(local).claims,['west','east']);
 assert.equal(pendingHomeSquares(homeProgress(local)),0);
});
