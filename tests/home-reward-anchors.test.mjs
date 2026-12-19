import test from 'node:test';
import assert from 'node:assert/strict';
import {HOME_REWARD_ANCHORS} from '../dist/art-prototype/homestead/reward-anchors.mjs';
import {STARTER_PATH,homeTileEdges,homeWalkBounds} from '../dist/art-prototype/homestead/walkway.mjs';
import {rewardProps} from '../dist/art-prototype/homestead-effects/reward-props.mjs';

test('R10.01: the full reward meshes fit distinct reserved spots off the dirt path and walking lane',()=>{
 const {left,right}=homeTileEdges([]);
 const walk=homeWalkBounds([]);
 const collision=(a,b)=>Math.abs(a.x-b.x)*2<=a.w+b.w&&Math.abs(a.y-b.y)*2<=a.h+b.h;
 const entries=Object.entries(HOME_REWARD_ANCHORS);
 for(const [kind,zone] of entries){
  assert.ok(zone.x-zone.w/2>left&&zone.x+zone.w/2<right);
  assert.ok(zone.y+zone.h/2<Math.min(STARTER_PATH.y,walk.minY),kind+' stays beyond both north edges');
  for(const [other,candidate] of entries)if(kind!==other)assert.equal(collision(zone,candidate),false);
  const max={egg:6,hay:12,melon:1}[kind];
  const parts=rewardProps(kind,max);
  assert.ok(parts.length>0);
  for(const {mesh,position,scale} of parts){
   for(let i=0;i<mesh.data.length;i+=6){
    const x=zone.origin[0]+position[0]+mesh.data[i]*scale;
    const y=zone.origin[1]+position[1]+mesh.data[i+1]*scale;
    assert.ok(Math.abs(x-zone.x)<=zone.w/2&&Math.abs(y-zone.y)<=zone.h/2,kind+' vertex inside its reserved envelope');
   }
  }
 }
});
