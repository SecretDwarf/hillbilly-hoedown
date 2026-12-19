import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {acceptHomeTrip,claimHomeSquare,homeProgress,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';

test('H09.03: re-delivery cannot grow the pending count or place a second tile',()=>{
 const map=new Map(),writes=[],proofs=[];
 const local={getItem:key=>map.get(key)??null,setItem(key,value){writes.push(key);map.set(key,value);}};
 let n=0;
 const session=createShowcaseSession({id:()=>String(++n),onSoloComplete:proof=>proofs.push(proof)});
 assert.ok(session.enter('solo')&&session.ready('coop',{source:'official'})&&session.start());
 for(let i=0;i<60&&!session.view().round.caught;i++){session.action();session.tick(1/60,[0,1]);}
 for(let i=0;i<650&&session.view().phase==='playing';i++)session.tick(.1);
 assert.equal(session.view().phase,'result');
 assert.equal(proofs.length,1);
 const receipt=proofs[0];
 assert.ok(receipt.confirmedCounts.henCaught>0);

 assert.equal(claimHomeSquare('west',local),'ineligible');
 assert.equal(acceptHomeTrip({...receipt,source:'practice'},local),'ineligible');
 assert.equal(acceptHomeTrip({...receipt,source:'custom'},local),'ineligible');
 assert.equal(acceptHomeTrip({...receipt,humanCatches:0},local),'ineligible');
 assert.equal(acceptHomeTrip({...receipt,event:{...receipt.event,status:'cancelled'}},local),'ineligible');
 assert.deepEqual(writes,[]);
 assert.equal(pendingHomeSquares(homeProgress(local)),0);

 assert.equal(acceptHomeTrip(receipt,local),'earned');
 assert.equal(acceptHomeTrip(receipt,local),'already-earned');
 assert.equal(claimHomeSquare('north',local),'ineligible');
 assert.equal(pendingHomeSquares(homeProgress(local)),1);
 assert.deepEqual(writes,['hillbilly:home-trip:v1']);
 assert.equal(claimHomeSquare('west',local),'claimed');
 const accepted=[...map];
 assert.deepEqual(writes,['hillbilly:home-trip:v1',OWNED_TILES_KEY]);

 assert.equal(claimHomeSquare('west',local),'ineligible');
 assert.equal(claimHomeSquare('east',local),'ineligible');
 assert.equal(acceptHomeTrip(receipt,local),'already-earned');
 const state=homeProgress(local);
 assert.equal(pendingHomeSquares(state),0);
 assert.deepEqual(state.claims,['west']);
 assert.deepEqual([...map],accepted);
 assert.deepEqual(writes,['hillbilly:home-trip:v1',OWNED_TILES_KEY]);
});
