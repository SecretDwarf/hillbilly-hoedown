import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AMBIENT_MODES,ambientMotion,localizeAmbientMesh} from '../dist/art-prototype/ambient/ambient.mjs';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {gardenBedMesh} from '../dist/art-prototype/garden-beds/beds.js';
import {terrainTileMesh,terrainWalkable} from '../dist/art-prototype/terrain/terrain.js';
import {windmillRotorMesh} from '../dist/art-prototype/windmill/windmill.js';
import {teamItemMesh} from '../dist/art-prototype/branding/items.js';
import {teamIdentity} from '../dist/art-prototype/scoreboard/scoreboard.js';
const triangles=d=>d.length/18;
const equivalent=(a,b)=>{assert.equal(a.length,b.length);for(let i=0;i<a.length;i++)assert.ok(Math.abs(a[i]-b[i])<2e-6,'vertex component '+i);};
test('five ambient modes are deterministic and independent of character animation',()=>{
 assert.equal(new Set(Object.values(AMBIENT_MODES)).size,5);
 for(const type of Object.keys(AMBIENT_MODES)){
  const a=ambientMotion(type,3,{weather:'rain'});assert.ok(a[0]<0);assert.deepEqual(a,ambientMotion(type,3,{weather:'rain'}));assert.equal(a[2],3);
  assert.deepEqual(ambientMotion(type,3,{weather:'rain',reducedMotion:true}),[0,0,0]);
  assert.ok(ambientMotion(type,3,{weather:'fog'})[1]<a[1]);
 }
 assert.throws(()=>ambientMotion('constructor',1));assert.throws(()=>ambientMotion('rotor',NaN));
});
test('ranch ambient opt-in redistributes original geometry without adding triangles or changing lamps and casters',()=>{
 const fixed=createLobbyScene(),moving=createLobbyScene({ambient:true});
 assert.equal(fixed.ambientParts.length,0);
 assert.equal(moving.ambientParts.length,11);
 const count=s=>[...s.meshes,...s.ambientParts].reduce((n,m)=>n+triangles(m.data),0);
 assert.equal(count(fixed),count(moving));
 assert.deepEqual(fixed.lamps,moving.lamps);assert.deepEqual(fixed.casters,moving.casters);
 const rotor=moving.ambientParts.find(p=>p.type==='rotor');
 equivalent(localizeAmbientMesh(rotor.data,rotor.origin),windmillRotorMesh().data);
 for(const [i,flag] of moving.ambientParts.filter(p=>p.type==='pennant').entries()){
  equivalent(localizeAmbientMesh(flag.data,flag.origin),teamItemMesh({type:'flag',identity:teamIdentity(['red','blue','green','gold'][i])}).data);
 }
});
test('crop layers partition all original triangles and never animate harvested stubble or flattened plants',()=>{
 for(const crop of ['corn','wheat'])for(const state of ['sprouts','ripe','harvested','trampled']){
  const b=gardenBedMesh({crop,state,rows:2,columns:2});
  assert.equal(b.staticData.length+b.plantData.length,b.data.length);
  if(state==='harvested')assert.equal(b.plantData.length,0);
  else if(state==='ripe')assert.ok(b.plantData.length>0);
  if(state==='trampled')assert.ok(b.staticData.length>0);
 }
 const s=createLobbyScene({ambient:true,gardenCondition:'harvested'});
 assert.equal(s.ambientParts.filter(p=>p.type==='crops').length,0);
});
test('pond highlight vertices remain inside water at maximum shader drift',()=>{
 const p=terrainTileMesh({type:'pond',seed:-8*9+4*3,detail:true});
 assert.ok(p.rippleData.length>0);
 assert.equal(p.staticData.length+p.rippleData.length,p.data.length);
 for(let i=0;i<p.rippleData.length;i+=6)for(const dx of [-.026,.026])for(const dy of [-.012,.012]){
  assert.equal(terrainWalkable('pond',p.rippleData[i]+dx,p.rippleData[i+1]+dy),false);
 }
});
test('localization preserves source positions and colors; invalid mesh is rejected',()=>{
 const d=new Float32Array([1,2,3,.1,.2,.3,2,3,4,.2,.3,.4,3,4,5,.3,.4,.5]),copy=new Float32Array(d);
 const l=localizeAmbientMesh(d,[1,2,3]);assert.deepEqual(d,copy);
 assert.deepEqual(Array.from(l.slice(0,3)),[0,0,0]);assert.deepEqual(l.slice(3,6),d.slice(3,6));
 assert.throws(()=>localizeAmbientMesh(d,[1,2,NaN]));
});
test('live preview uses opt-in ambient buffers, paused clock and reduced-motion control without changing movement shader modes',()=>{
 const html=readFileSync(new URL('../dist/art-prototype/lobby/index.html',import.meta.url),'utf8');
 const shader=readFileSync(new URL('../dist/movement/scene.js',import.meta.url),'utf8');
 assert.ok(html.includes('world=createLobbyScene({ambient:true'));
 assert.ok(html.includes('if(!state.paused){clock+=dt'));
 assert.ok(html.includes('ambientMotion(q.type,clock'));
 assert.ok(html.includes('prefers-reduced-motion: reduce'));
 assert.ok(html.includes('id="ambient-motion"'));
 assert.ok(shader.includes('if(motion.x<-.5)'));
 assert.ok(shader.includes('else if(motion.x>0.5&&motion.x<1.5)'));
 assert.ok(shader.includes('vec2(0.0,3.30)'));
});
