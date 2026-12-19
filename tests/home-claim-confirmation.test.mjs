import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptHomeTrip,claimHomeSquare,homeClaimChoices,homeProgress,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';
import {homeTileEdges,homeWalkBounds} from '../dist/art-prototype/homestead/walkway.mjs';

const hen={mode:'solo',source:'official',activity:'coop',humanCatches:1,event:{status:'completed',roundId:'confirm-hen',result:{complete:true}}};
const hay={mode:'solo',source:'official',activity:'hay',humanHay:{tossed:true,stacked:true},event:{status:'completed',roundId:'confirm-hay',stacked:12}};
function setup(){
 const data=new Map(),writes=[];
 let deny=false;
 const storage={getItem:k=>data.get(k)??null,setItem(k,v){
  if(deny)throw Error('Read-only save');
  writes.push(k);data.set(k,v);
 }};
 assert.equal(acceptHomeTrip(hen,storage),'earned');
 assert.equal(acceptHomeTrip(hay,storage),'earned');
 writes.length=0;
 return {storage,writes,deny:()=>{deny=true;}};
}
function view(storage){
 const state=homeProgress(storage);
 return {
  pending:pendingHomeSquares(state),edges:homeTileEdges(state.claims),
  walk:homeWalkBounds(state.claims),choices:homeClaimChoices(state)
 };
}

test('H10.03: one confirmed square advances only its boundary and spends exactly one pending claim',()=>{
 const {storage,writes}=setup();
 const before=view(storage);
 assert.equal(before.pending,2);
 assert.deepEqual(before.edges,{left:-6.5,right:6.5});
 const east=before.choices.find(choice=>choice.side==='east');
 assert.equal(claimHomeSquare(east,storage),'claimed');
 assert.deepEqual(writes,[OWNED_TILES_KEY]);
 const after=view(storage);
 assert.equal(after.pending,1);
 assert.deepEqual(after.edges,{left:-6.5,right:19.5});
 assert.equal(after.walk.maxX,before.walk.maxX+13);
 assert.equal(after.walk.minX,before.walk.minX);
 assert.deepEqual(after.choices.map(plot=>plot.column),[-1,2]);
 assert.deepEqual(JSON.parse(storage.getItem(OWNED_TILES_KEY)).claims,['east']);
});

test('H10.03: a failed confirmation moves neither boundary nor pending count',()=>{
 const {storage,writes,deny}=setup();
 const before=view(storage);
 deny();
 assert.equal(claimHomeSquare(before.choices[0],storage),'unavailable');
 assert.deepEqual(view(storage),before);
 assert.deepEqual(writes,[]);
});
