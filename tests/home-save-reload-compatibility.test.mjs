import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptHomeTrip,claimHomeSquare,homeProgress,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';

const progressKey='hillbilly:home-trip:v1';
const layoutKey='storybook.ranch.v1.home';
const layout=JSON.stringify({version:1,coop:{x:0,y:-3,degrees:90}});
const version2={version:2,henRound:'old-hen',hayRound:null,hayBales:0,claims:['west']};
const variants=[
 {version:1,henRound:'old-hen',claimed:'west'},
 version2,
 {...version2,version:3,creekRound:'old-creek',creekMelons:2}
];
function open(snapshot){
 const data=new Map(JSON.parse(snapshot)),writes=[];
 return {writes,getItem:key=>data.get(key)??null,
  setItem(key,value){writes.push(key);data.set(key,value);},
  dump:()=>JSON.stringify([...data])};
}

for(const old of variants)test('H12.03: legacy v'+old.version+' and a new claim both survive reopening',()=>{
 let storage=open(JSON.stringify([[progressKey,JSON.stringify(old)],[layoutKey,layout]]));
 const prior=homeProgress(storage);
 assert.equal(prior.henRound,'old-hen');
 assert.deepEqual(prior.claims,['west']);
 assert.equal(storage.getItem(progressKey),JSON.stringify(old));
 assert.deepEqual(storage.writes,[OWNED_TILES_KEY]);
 assert.equal(acceptHomeTrip({
  mode:'solo',source:'official',activity:'hay',humanHay:{tossed:true,stacked:true},
  event:{status:'completed',roundId:'new-hay',stacked:12}
 },storage),'earned');
 assert.equal(pendingHomeSquares(homeProgress(storage)),1);
 assert.equal(claimHomeSquare({column:1,row:0},storage),'claimed');
 assert.deepEqual(storage.writes,[OWNED_TILES_KEY,progressKey,OWNED_TILES_KEY]);
 const snapshot=storage.dump();

 for(let reload=0;reload<2;reload++){
  storage=open(snapshot);
  const reloaded=homeProgress(storage);
  assert.equal(reloaded.henRound,prior.henRound);
  assert.equal(reloaded.creekRound,prior.creekRound);
  assert.equal(reloaded.creekMelons,prior.creekMelons);
  assert.equal(reloaded.hayRound,'new-hay');
  assert.equal(reloaded.hayBales,12);
  assert.deepEqual(reloaded.claims,['west','east']);
  assert.equal(pendingHomeSquares(reloaded),0);
  assert.equal(storage.getItem(layoutKey),layout);
  assert.deepEqual(storage.writes,[]);
  assert.equal(storage.dump(),snapshot);
 }
});
