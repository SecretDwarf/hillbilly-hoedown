import test from 'node:test';
import assert from 'node:assert/strict';
import {homeClaimChoices,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';

test('H10.01: only the current outer edges touch unclaimed land in the authored row',()=>{
 const histories=[[],['east'],['west'],['west','east'],['west','east','east']];
 for(const claims of histories){
  const west=claims.filter(s=>s==='west').length,east=claims.length-west;
  const state=Object.freeze({henRound:'h',hayRound:claims.length?'y':null,claims:Object.freeze([...claims])});
  const owned=new Set(Array.from({length:east+west+1},(_,i)=>i-west));
  const options=homeClaimChoices(state);
  if(pendingHomeSquares(state)>0){
   assert.deepEqual(options,[{side:'west',column:-west-1,row:0},{side:'east',column:east+1,row:0}]);
   for(const plot of options){
    assert.ok(!owned.has(plot.column));
    assert.ok(owned.has(plot.column-1)||owned.has(plot.column+1));
   }
  }else{
   assert.deepEqual(options,[]);
  }
 }
});

test('H10.01: no reward means no shown choice, and one pending can choose either side',()=>{
 const none={henRound:null,hayRound:null,claims:[]};
 assert.deepEqual(homeClaimChoices(none),[]);
 assert.deepEqual(homeClaimChoices({...none,henRound:'h',claims:['west']}),[]);
 assert.deepEqual(homeClaimChoices({henRound:'h',hayRound:'y',claims:['west']}),[
  {side:'west',column:-2,row:0},{side:'east',column:1,row:0}
 ]);
});
