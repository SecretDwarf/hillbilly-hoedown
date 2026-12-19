import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptHomeTrip,claimHomeSquare,homeProgress,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';
import {appendOwnedTileClaim,OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';

function memory(){
 const data=new Map(),writes=[];
 return {data,writes,getItem:key=>data.get(key)??null,setItem(key,value){writes.push(key);data.set(key,value);}};
}
const hen={mode:'solo',source:'official',activity:'coop',humanCatches:1,event:{status:'completed',roundId:'hen-first',result:{complete:true}}};
const hay={mode:'solo',source:'official',activity:'hay',humanHay:{tossed:true,stacked:true},event:{status:'completed',roundId:'hay-first',stacked:12}};

test('H11.01: skip, occupied and off-row tiles cannot consume a pending claim',()=>{
 const storage=memory();
 assert.equal(acceptHomeTrip(hen,storage),'earned');
 const before=[...storage.data];
 storage.writes.length=0;
 for(const choice of [{column:2,row:0},{column:-2,row:0},{column:0,row:0},{column:1,row:1},{column:1.5,row:0}]){
  assert.equal(claimHomeSquare(choice,storage),'ineligible');
  assert.equal(appendOwnedTileClaim(choice,storage),false);
 }
 assert.equal(pendingHomeSquares(homeProgress(storage)),1);
 assert.deepEqual([...storage.data],before);
 assert.deepEqual(storage.writes,[]);
 assert.equal(claimHomeSquare({column:-1,row:0},storage),'claimed');
 assert.deepEqual(homeProgress(storage).claims,['west']);
});

test('H11.01: a prior claim extends the edge by one without allowing a gap',()=>{
 const storage=memory();
 assert.equal(acceptHomeTrip(hen,storage),'earned');
 assert.equal(claimHomeSquare('east',storage),'claimed');
 assert.equal(acceptHomeTrip(hay,storage),'earned');
 const prior=storage.getItem(OWNED_TILES_KEY);
 storage.writes.length=0;
 assert.equal(claimHomeSquare({column:1,row:0},storage),'ineligible');
 assert.equal(claimHomeSquare({column:3,row:0},storage),'ineligible');
 assert.equal(storage.getItem(OWNED_TILES_KEY),prior);
 assert.deepEqual(storage.writes,[]);
 assert.equal(pendingHomeSquares(homeProgress(storage)),1);
 assert.equal(claimHomeSquare({column:2,row:0},storage),'claimed');
 assert.deepEqual(homeProgress(storage).claims,['east','east']);
 assert.equal(pendingHomeSquares(homeProgress(storage)),0);
});
