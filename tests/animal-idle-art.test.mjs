import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RANCH_ANIMALS,ANIMAL_IDLE_FRAMES,ANIMAL_IDLE_HZ,ANIMAL_IDLE_RADIUS,animalIdleRest,createAnimalIdleCache,animalIdleTick,sampleAnimalIdle} from '../dist/art-prototype/ambient/animal-idle.mjs';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {cowMesh} from '../dist/art-prototype/cow/cow.js';
import {chickenMesh} from '../dist/art-prototype/chicken/chicken.js';
import {dogMesh} from '../dist/art-prototype/dog/dog.js';

test('nine original placements and authored stationary poses are preserved',()=>{
 assert.equal(Object.keys(RANCH_ANIMALS).length,9);
 assert.deepEqual(RANCH_ANIMALS.cow.origin,[9,-3.5,0]);
 assert.deepEqual(RANCH_ANIMALS['white-duck'].origin,[-8.65,3.6,-.045]);
 assert.deepEqual(animalIdleRest('cow').data,cowMesh('holstein','graze',0).data);
 assert.deepEqual(animalIdleRest('hen').data,chickenMesh('white','peck',0).data);
 assert.deepEqual(animalIdleRest('dog').data,dogMesh('collie','sit',0).data);
 assert.throws(()=>animalIdleRest('constructor'));
});
test('animal opt-in preserves triangle count and original environmental layers and lighting',()=>{
 const fixed=createLobbyScene({ambient:true}),moving=createLobbyScene({ambient:true,animalMotion:true});
 assert.equal(fixed.animalParts.length,0);assert.equal(moving.animalParts.length,9);
 const count=s=>[...s.meshes,...s.ambientParts,...s.animalParts].reduce((n,m)=>n+m.data.length/18,0);
 assert.equal(count(fixed),count(moving));assert.deepEqual(moving.lamps,fixed.lamps);assert.deepEqual(moving.casters,fixed.casters);
 assert.equal(fixed.ambientParts.length,moving.ambientParts.length);
 for(const a of moving.animalParts){
  const {origin,angle,profile}=a.instance,src=animalIdleRest(profile).data,c=Math.cos(angle),s=Math.sin(angle);
  for(let i=0;i<src.length;i+=6){const xyz=[src[i]*c-src[i+1]*s+origin[0],src[i]*s+src[i+1]*c+origin[1],src[i+2]+origin[2]];for(let j=0;j<3;j++)assert.ok(Math.abs(xyz[j]-a.data[i+j])<2e-6);}
 }
});
test('lazy clip preparation is bounded, shared, and reuses exact authored positions',()=>{
 const cache=createAnimalIdleCache();assert.equal(cache.count,0);
 for(let i=0;i<ANIMAL_IDLE_FRAMES;i++)assert.equal(cache.prepare('cow'),i===ANIMAL_IDLE_FRAMES-1);
 assert.ok(cache.ready('cow'));assert.equal(cache.count,1);
 const clip=cache.get('cow');assert.equal(clip.length,ANIMAL_IDLE_FRAMES);
 assert.equal(cache.get('cow'),clip);
 const pose=cowMesh('holstein','graze',Math.PI/2).data;
 for(let i=0,j=0;i<pose.length;i+=6,j+=3)assert.deepEqual(clip[2].slice(j,j+3),pose.slice(i,i+3));
 assert.equal(cache.prepare('cow'),true);assert.equal(clip.length,ANIMAL_IDLE_FRAMES);
});
test('all animal samples vary over time, preserve RGB and restore the exact rest mesh',()=>{
 const s=createLobbyScene({animalMotion:true}),cache=createAnimalIdleCache();
 for(const p of s.animalParts){
  const a=new Float32Array(p.data),b=new Float32Array(p.data);
  sampleAnimalIdle(p.instance,1,a,cache,p.data);sampleAnimalIdle(p.instance,12,b,cache,p.data);
  assert.ok(a.every(Number.isFinite));assert.notDeepEqual(a,b);
  for(let j=0;j<a.length;j+=6){
   assert.deepEqual(a.slice(j+3,j+6),p.data.slice(j+3,j+6));
   assert.ok(Math.hypot(a[j]-p.data[j],a[j+1]-p.data[j+1],a[j+2]-p.data[j+2])<1.2);
  }
  sampleAnimalIdle(p.instance,-1,a,cache,p.data);assert.deepEqual(a,p.data);
 }
 assert.equal(cache.count,7);
 assert.equal(new Set(Object.values(RANCH_ANIMALS).filter(p=>p.profile==='hen').map(p=>p.offset)).size,3);
});
test('nearby updates are capped to twelve ticks per second and map or reduced motion stays static',()=>{
 const p=RANCH_ANIMALS.cow,near=p.origin.slice(0,2);
 assert.equal(animalIdleTick(p,0,near),0);assert.equal(animalIdleTick(p,1,near),ANIMAL_IDLE_HZ);
 assert.equal(animalIdleTick(p,.01,near),0);
 assert.equal(animalIdleTick(p,3,[near[0]+ANIMAL_IDLE_RADIUS+.01,near[1]]),-1);
 assert.equal(animalIdleTick(p,3,near,{map:true}),-1);assert.equal(animalIdleTick(p,3,near,{enabled:false}),-1);
 assert.throws(()=>animalIdleTick(p,-1,near));
});
test('live ranch uses bounded dynamic idle buffers without altering interactive roundup hen draw',()=>{
 const html=readFileSync(new URL('../dist/art-prototype/lobby/index.html',import.meta.url),'utf8');
 for(const s of ['ambient:true,animalMotion:true','animalIdleTick(q.instance,clock,state.position','!state.paused&&tick!==animalPrepTick','scene.updateMesh(q.mesh,q.data)','gl.deleteBuffer(q.mesh.buffer)','if(playing)for(const h of roundup.hens)','Animated scenery and animals'])assert.ok(html.includes(s),s);
});
