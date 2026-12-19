import test from 'node:test';
import assert from 'node:assert/strict';
import {homeProgress,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';

const progressKey='hillbilly:home-trip:v1';
function fixture(progress,owned=null) {
 const data=new Map([[progressKey,JSON.stringify(progress)]]);
 if(owned)data.set(OWNED_TILES_KEY,JSON.stringify(owned));
 let blocked=false;const writes=[];
 return {data,writes,block(){blocked=true;},unblock(){blocked=false;},storage:{
  getItem:key=>data.get(key)??null,
  setItem(key,value){writes.push(key);if(blocked)throw Error('quota');data.set(key,value);}
 }};
}
const v1={version:1,henRound:'old-hen',claimed:'west'};
const v2={version:2,henRound:'old-hen',hayRound:'old-hay',hayBales:12,claims:['east','east']};
const v3={...v2,version:3,creekRound:'old-creek',creekMelons:2};
for(const [old,claims] of [[v1,['west']],[v2,['east','east']],[v3,['east','east']]]){
 test('version '+old.version+' retains exact legacy claims and imports them once',()=>{
  const {storage,writes}=fixture(old);
  const raw=storage.getItem(progressKey);
  let state=homeProgress(storage);
  assert.deepEqual(state.claims,claims);
  assert.equal(pendingHomeSquares(state),0);
  assert.equal(storage.getItem(progressKey),raw);
  assert.deepEqual(JSON.parse(storage.getItem(OWNED_TILES_KEY)),{version:1,claims,legacyImported:true});
  assert.deepEqual(homeProgress(storage),state);
  assert.deepEqual(writes,[OWNED_TILES_KEY]);
 });
}
test('normalizes split saves without dropping same-side tiles, even after a write failure',()=>{
 const f=fixture(v1,{version:1,claims:['west']});
 f.block();
 assert.deepEqual(homeProgress(f.storage).claims,['west','west']);
 assert.deepEqual(JSON.parse(f.storage.getItem(OWNED_TILES_KEY)).claims,['west']);
 assert.equal(f.storage.getItem(progressKey),JSON.stringify(v1));
 f.unblock();
 assert.deepEqual(homeProgress(f.storage).claims,['west','west']);
 assert.deepEqual(JSON.parse(f.storage.getItem(OWNED_TILES_KEY)),{version:1,claims:['west','west'],legacyImported:true});
 assert.deepEqual(homeProgress(f.storage).claims,['west','west']);
});
test('does not replace malformed ownership or grant land to a fresh save',()=>{
 const f=fixture({...v1,claimed:null});
 assert.deepEqual(homeProgress(f.storage).claims,[]);
 assert.deepEqual(f.writes,[]);
 const damaged=fixture(v1);
 damaged.data.set(OWNED_TILES_KEY,'{');
 assert.deepEqual(homeProgress(damaged.storage).claims,['west']);
 assert.equal(damaged.data.get(OWNED_TILES_KEY),'{');
 assert.deepEqual(damaged.writes,[]);
});
