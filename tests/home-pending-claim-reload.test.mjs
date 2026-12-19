import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptHomeTrip,claimHomeSquare,homeProgress,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';

function profile(serialized='[]'){
 const entries=new Map(JSON.parse(serialized)),writes=[];
 return {
  writes,getItem:key=>entries.get(key)??null,
  setItem(key,value){writes.push(key);entries.set(key,value);},
  save:()=>JSON.stringify([...entries])
 };
}
const hen={mode:'solo',source:'official',activity:'coop',humanCatches:1,event:{status:'completed',roundId:'hen-job',result:{complete:true}}};
const hay={mode:'solo',source:'official',activity:'hay',humanHay:{tossed:true,stacked:true},event:{status:'completed',roundId:'hay-job',stacked:12}};
for(const existing of [false,true]){
 test('H09.02: reloading keeps the claim pending on a '+(existing?'previously expanded':'starter')+' ranch',()=>{
  const storage=profile();
  if(existing){
   assert.equal(acceptHomeTrip(hen,storage),'earned');
   assert.equal(claimHomeSquare('west',storage),'claimed');
  }
  const ownedBefore=storage.getItem(OWNED_TILES_KEY);
  const previouslyPlaced=existing?['west']:[];
  assert.equal(pendingHomeSquares(homeProgress(storage)),0);
  assert.equal(acceptHomeTrip(existing?hay:hen,storage),'earned');
  assert.equal(storage.getItem(OWNED_TILES_KEY),ownedBefore);
  const saved=storage.save();
  let reloaded;
  for(let i=0;i<2;i++){
   reloaded=profile(saved);
   const state=homeProgress(reloaded);
   assert.equal(pendingHomeSquares(state),1);
   assert.deepEqual(state.claims,previouslyPlaced);
   assert.deepEqual(reloaded.writes,[]);
   assert.equal(reloaded.save(),saved);
  }
  assert.equal(claimHomeSquare('east',reloaded),'claimed');
  assert.deepEqual(reloaded.writes,[OWNED_TILES_KEY]);
  const confirmed=homeProgress(profile(reloaded.save()));
  assert.equal(pendingHomeSquares(confirmed),0);
  assert.deepEqual(confirmed.claims,[...previouslyPlaced,'east']);
 });
}
