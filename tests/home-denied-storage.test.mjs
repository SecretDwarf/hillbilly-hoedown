import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptHomeTrip,claimHomeSquare,homeProgress,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';
import {recordHomeDeparture,homeTripRoundSource,cancelledHomeReturnHref} from '../dist/art-prototype/travel/home-departure.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';

const hen={source:'official',mode:'solo',activity:'coop',humanCatches:1,event:{status:'completed',roundId:'blocked-hen',result:{complete:true}}};
const hay={source:'official',mode:'solo',activity:'hay',humanHay:{tossed:true,stacked:true},event:{status:'completed',roundId:'blocked-hay',stacked:12}};
const denied=()=>{throw Error('Storage access denied');};

test('H12.04: blocked reads and writes fall back to starter land without reporting a save',()=>{
 const blocked={getItem:denied,setItem:denied,removeItem:denied};
 const before=homeProgress(blocked);
 assert.equal(before.henRound,null);
 assert.deepEqual(before.claims,[]);
 assert.equal(pendingHomeSquares(before),0);
 assert.equal(acceptHomeTrip(hen,blocked),'unavailable');
 assert.equal(claimHomeSquare('west',blocked),'ineligible');
 assert.deepEqual(homeProgress(blocked),before);
 assert.equal(recordHomeDeparture('blocked-visitor','hen-house',{x:4,y:.55,angle:0},blocked),false);
 assert.equal(homeTripRoundSource('blocked-visitor','hen-house',blocked),'practice');
 assert.equal(cancelledHomeReturnHref({scene:'home',anchor:'noticeboard'},'blocked-visitor','hen-house',blocked),'../homestead/?arrival=noticeboard');
});

for(const [name,setItem] of [['denied',denied],['silently dropped',()=>{}]]){
 test('H12.04: '+name+' writes do not confirm rewards or consume pending land',()=>{
  const map=new Map();
  const writable={getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value)};
  assert.equal(acceptHomeTrip(hen,writable),'earned');
  const before=[...map];
  const blocked={getItem:writable.getItem,setItem};
  assert.equal(acceptHomeTrip(hay,blocked),'unavailable');
  assert.equal(claimHomeSquare({column:-1,row:0},blocked),'unavailable');
  const state=homeProgress(blocked);
  assert.equal(state.henRound,'blocked-hen');
  assert.equal(state.hayRound,null);
  assert.equal(pendingHomeSquares(state),1);
  assert.deepEqual(state.claims,[]);
  assert.equal(map.has(OWNED_TILES_KEY),false);
  assert.deepEqual([...map],before);
 });
}
