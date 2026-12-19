import test from 'node:test';
import assert from 'node:assert/strict';
import { claimHomeSquare, homeProgress, pendingHomeSquares } from '../dist/art-prototype/homestead/progress.mjs';

test('opening My Ranch with no save owns only the starter square and does not grant land',()=>{
 const reads=[], writes=[];
 const untouched = {
  getItem(key){reads.push(key);return null;},
  setItem(key,value){writes.push([key,value]);},
 };
 const initial=homeProgress(untouched);
 assert.deepEqual(reads,['hillbilly:home-trip:v1','hillbilly:home-owned-tiles:v1']);
 assert.deepEqual(initial.claims,[]);
 assert.equal(1+initial.claims.length,1);
 assert.equal(pendingHomeSquares(initial),0);
 assert.equal(claimHomeSquare('west',untouched),'ineligible');
 assert.equal(claimHomeSquare('east',untouched),'ineligible');
 assert.deepEqual(writes,[]);
 assert.deepEqual(homeProgress(untouched).claims,[]);
});
