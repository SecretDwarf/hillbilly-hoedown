import {test} from 'node:test';import assert from 'node:assert/strict';
import {gardenBedMesh,BED_CROPS,BED_STATES} from '../dist/art-prototype/garden-beds/beds.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
const height=d=>{let h=0;for(let i=2;i<d.length;i+=6)h=Math.max(h,d[i]);return h;};
test('all crop and condition variants are deterministic, finite, and fit the original plot',()=>{
 for(const crop of BED_CROPS)for(const state of BED_STATES){
  const opts={crop,state,seed:42};const a=gardenBedMesh(opts).data;
  assert.ok(a.length>0&&a.length%18===0&&a.every(Number.isFinite));assert.deepEqual(a,gardenBedMesh(opts).data);
  for(let i=0;i<a.length;i+=6){assert.ok(Math.abs(a[i])<1.8&&Math.abs(a[i+1])<1.8);assert.ok(a[i+2]>-.015);}
 }
});
test('growth and harvest have visibly distinct heights and trampled geometry',()=>{
 for(const crop of BED_CROPS){
  const [sprout,ripe,cut,flat]=BED_STATES.map(state=>gardenBedMesh({crop,state}).data);
  assert.ok(height(ripe)>height(sprout));
  assert.ok(height(ripe)>height(cut));
  assert.notDeepEqual(flat,ripe);assert.ok(flat.length<ripe.length);
 }
 assert.throws(()=>gardenBedMesh({state:'unspecified'}),RangeError);assert.throws(()=>gardenBedMesh({rows:500}),RangeError);
});
test('walkable farm assembles both default beds into its scene',()=>{
 const scene=createLobbyScene();const m=scene.meshes.find(m=>m.id==='objects');
 assert.ok(m.data.length&&m.prepared);
});
