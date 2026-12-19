import test from 'node:test';
import assert from 'node:assert/strict';
import {supperLandShot} from '../dist/art-prototype/homestead/supper-land-shot.mjs';
import {homeProgress,homeClaimChoices} from '../dist/art-prototype/homestead/progress.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';

test('pending claim plus a real plot preview still frames only the starter square',()=>{
 const saved=new Map([
  ['hillbilly:home-trip:v1','{"version":1,"henRound":"proof","claimed":null}'],
  [OWNED_TILES_KEY,'{"version":1,"claims":[]}']
 ]);
 const before=[...saved];
 const storage={getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)};
 const progress=homeProgress(storage);
 assert.equal(homeClaimChoices(progress).length,2);
 for(const aspect of [.85,1.9]){
  const {left,right,ownedCount,center}=supperLandShot(progress.claims,aspect);
  assert.deepEqual({left,right,ownedCount,center},{left:-6.5,right:6.5,ownedCount:1,center:0});
 }
 assert.deepEqual([...saved],before);
});

test('earned-only framing follows the real owned edges and excludes the next square',()=>{
 for(const aspect of [.85,1.9]){
  const {left,right,ownedCount,center,zoom}=supperLandShot(['west','west','east'],aspect);
  assert.deepEqual({left,right,ownedCount,center},{left:-32.5,right:19.5,ownedCount:4,center:-6.5});
  assert.ok(zoom<supperLandShot([],aspect).zoom);
 }
 assert.equal(supperLandShot(['fake',{side:'east'},'west'],1.8).ownedCount,2);
});
