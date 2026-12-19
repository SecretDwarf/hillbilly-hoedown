import test from 'node:test';
import assert from 'node:assert/strict';
import {homePorchGoose} from '../dist/art-prototype/homestead/porch-goose.mjs';
import {STARTER_PATH,homeWalkBounds} from '../dist/art-prototype/homestead/walkway.mjs';
import {STARTER_HOME} from '../dist/art-prototype/homestead/starter-anchors.mjs';
import {starterInteraction} from '../dist/art-prototype/homestead/interaction-readiness.mjs';

test('the complete rotated Goose mesh sits beside Granny and clears the path and walking strip',()=>{
 const {origin,angle,mesh}=homePorchGoose(),[gx,gy]=STARTER_HOME.porch.position;
 assert.ok(Math.hypot(origin[0]-gx,origin[1]-gy)<1.35);
 assert.ok(mesh.triangles>100);
 const pathTop=Math.min(STARTER_PATH.y,homeWalkBounds([]).minY);
 const c=Math.cos(angle),s=Math.sin(angle);
 for(let i=0;i<mesh.data.length;i+=6){
  const y=origin[1]+mesh.data[i]*s+mesh.data[i+1]*c;
  assert.ok(y<=pathTop-.15,'a Goose vertex strayed into the path clearance');
 }
 assert.equal(starterInteraction({x:gx,y:.55}),'granny');
 assert.equal(starterInteraction({x:origin[0],y:.55}),'granny');
});

test('idle Goose creates render data without opening any progress storage',()=>{
 const originals=new Map(['localStorage','sessionStorage'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
 const reads=[];
 for(const key of originals.keys())Object.defineProperty(globalThis,key,{configurable:true,get(){
  reads.push(key);
  throw new Error('A porch prop cannot access '+key);
 }});
 try{
  const first=homePorchGoose();
  for(let i=0;i<10;i++){
   const fresh=homePorchGoose();
   assert.deepEqual(Object.keys(fresh).sort(),['angle','mesh','origin']);
   assert.deepEqual(fresh.origin,first.origin);
   assert.equal(fresh.angle,first.angle);
   assert.ok(fresh.mesh.data.length>0);
  }
  assert.deepEqual(reads,[]);
 }finally{
  for(const [key,descriptor] of originals){
   if(descriptor)Object.defineProperty(globalThis,key,descriptor);
   else delete globalThis[key];
  }
 }
});
