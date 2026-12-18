import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EFFECT_TYPES,EFFECTS,createParticleSystem,particleMesh} from '../dist/art-prototype/particles/particles.js';
import {RANCH_REACTIONS,emitRanchReaction} from '../dist/art-prototype/particles/ranch-reactions.mjs';
import {reactionDemo,effectDemo} from '../dist/art-prototype/particles/demo.js';
import {repairMesh} from '../dist/art-prototype/repair/repair.js';
import {gardenBedMesh} from '../dist/art-prototype/garden-beds/beds.js';

test('raw effects retain original types and add separate leaf and splinter silhouettes',()=>{
 for(const type of ['dust','soil','straw','splash','steam','sparkle','confetti','impact','heart','wood','leaf']){
  assert.ok(EFFECT_TYPES.includes(type));assert.ok(effectDemo(type).data.length);
 }
 assert.equal(EFFECTS.wood.shape,'splinter');assert.equal(EFFECTS.leaf.shape,'leaf');
 const p={type:'wood',position:[0,0,1],size:.1,rotation:0,color:[.5,.5,.5],shape:'splinter'};
 const a=particleMesh([p]),b=particleMesh([{...p,type:'leaf',shape:'leaf'}]),c=particleMesh([{...p,type:'straw',shape:'strip'}]);
 assert.equal(a.triangles,2);assert.equal(b.triangles,4);assert.notDeepEqual(a.data,c.data);
});
test('all seven reactions produce finite deterministic meshes and expire',()=>{
 for(const id of Object.keys(RANCH_REACTIONS)){
  const opts={origin:[1,2,.5],floor:.1,seed:23};
  const a=createParticleSystem(),b=createParticleSystem();
  assert.ok(emitRanchReaction(a,id,opts)>0);emitRanchReaction(b,id,opts);
  a.step(.2);b.step(.2);assert.deepEqual(a.snapshot(),b.snapshot());
  const m=particleMesh(a.snapshot());assert.ok(m.triangles>0&&m.data.every(Number.isFinite));
  assert.ok(a.snapshot().every(x=>x.position[2]>=opts.floor));
  a.step(3);assert.equal(a.count,0);
 }
});
test('reaction recipes respect existing low-budget and reduced-motion behavior',()=>{
 for(const id of Object.keys(RANCH_REACTIONS)){
  const normal=createParticleSystem({maxParticles:40}),reduced=createParticleSystem({maxParticles:40,reducedMotion:true});
  const opts={origin:[0,0,.5],seed:17,strength:1};
  assert.ok(emitRanchReaction(reduced,id,opts)<emitRanchReaction(normal,id,opts));
  for(let i=0;i<30;i++)emitRanchReaction(normal,id,{...opts,strength:2,seed:i});
  assert.ok(normal.count<=40);assert.ok(particleMesh(normal.snapshot()).triangles<=480);
 }
});
test('invalid requests cannot partially emit',()=>{
 const system=createParticleSystem();
 for(const opts of [{origin:[0,0,-1]},{origin:[0,0,.5],strength:NaN},{origin:[0,0,.5],direction:[1,Infinity]}]){
  assert.throws(()=>emitRanchReaction(system,'dig',opts),RangeError);assert.equal(system.count,0);
 }
 assert.throws(()=>emitRanchReaction(system,'constructor',{origin:[0,0,1]}),RangeError);
});
test('fence break, repair and harvest sample exact existing authored mesh states',()=>{
 for(const [id,before,after] of [['woodBreak','intact','damaged'],['repairComplete','damaged','repaired']]){
  for(const [flag,state] of [[false,before],[true,after]])assert.deepEqual(reactionDemo(id,flag).data,repairMesh({type:'fence',state,team:'neutral',debris:state==='damaged'}).data);
 }
 for(const [flag,state] of [[false,'ripe'],[true,'harvested']])assert.deepEqual(reactionDemo('harvest',flag).data,gardenBedMesh({crop:'corn',state,rows:2,columns:2}).data);
});
test('the single review page has reaction and raw modes, explicit reset and phone controls',()=>{
 const html=readFileSync(new URL('../dist/art-prototype/particles/index.html',import.meta.url),'utf8');
 assert.equal((html.match(/<canvas /g)||[]).length,1);
 for(const s of ["RANCH_REACTIONS","emitRanchReaction","prefers-reduced-motion","syncLoop","after=false","orientation:landscape","40 · low","id=\"reset\""])assert.ok(html.includes(s),s);
});
