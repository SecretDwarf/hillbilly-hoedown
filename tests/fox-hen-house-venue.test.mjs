import test from 'node:test';
import assert from 'node:assert/strict';
import {venue,canWalk,freshSeatPose,resolveFoxStationReturn} from '../dist/art-prototype/fox-hen-house/venue.mjs';
import {coopMesh} from '../dist/art-prototype/coop/coop.js';

test('G01 Coop footprint covers the actual roof, ramp and side annex',()=>{
  const {landmark,entry}=venue;
  assert.equal(venue.id,'G01');
  assert.equal(landmark.name,'Coop');
  assert.equal(landmark.mesh,coopMesh);
  const {data}=landmark.mesh();
  const {minX,minY,maxX,maxY}=landmark.footprint;
  let front=-Infinity;
  for(let i=0;i<data.length;i+=6){
    const x=data[i]+landmark.position[0], y=data[i+1]+landmark.position[1];
    assert.ok(x>=minX-1e-6 && x<=maxX+1e-6 && y>=minY-1e-6 && y<=maxY+1e-6);
    front=Math.max(front,y);
  }
  assert.equal(entry[0],0);
  assert.ok(entry[1]-front>venue.radius && entry[1]-front<.5);
});

test('walk the corridor into the yard and stop at the ramp',()=>{
  const {approach,entry,corridor,yard}=venue;
  assert.ok(approach[1]>corridor.minY && entry[1]<yard.maxY);
  let current=approach;
  for(let i=1;i<=110;i++){
    const next=approach.map((v,j)=>v+(entry[j]-v)*i/110);
    assert.ok(canWalk(current,next), String(next));
    current=next;
  }
  assert.ok(Math.hypot(...current.map((v,i)=>v-entry[i]))<1e-9);
  assert.ok(canWalk(entry,approach));
  assert.ok(canWalk([.8,7],[.8,3]));
});

test('reject outer edges, both corridor shoulders and a diagonal shortcut',()=>{
  for(const p of [[-4,2],[4,2],[0,-3],[0,8],[-1.2,6],[1.2,6],[0,9],[NaN,2],[0],null]){
    assert.equal(canWalk(p),false);
  }
  assert.ok(canWalk([3,3]));
  assert.equal(canWalk([0,6],[3,3]),false);
});

test('block the coop, ramp and annex even when both endpoints are clear',()=>{
  for(const p of [[0,0],[0,1.6],[1.55,0],[0,1.8]]) assert.equal(canWalk(p),false);
  for(const [a,b] of [[[-3,0],[3,0]],[venue.entry,[0,-2]]]){
    assert.ok(canWalk(a) && canWalk(b));
    assert.equal(canWalk(a,b),false);
    assert.equal(canWalk(b,a),false);
  }
});

test('Fox and defender starts are separated, clear, and face the authored entry',()=>{
 const poses=['fox','defender'].map(role=>freshSeatPose(role));
 for(const {position,angle} of poses){
  assert.equal(canWalk(position),true);
  const delta=venue.entry.map((coordinate,i)=>coordinate-position[i]);
  const length=Math.hypot(...delta);
  const ahead=[-Math.sin(angle),Math.cos(angle)];
  assert.ok(ahead.every((axis,i)=>Math.abs(axis-delta[i]/length)<1e-12));
  const firstStep=position.map((axis,i)=>axis+ahead[i]*.15);
  assert.equal(canWalk(position,firstStep),true);
 }
 const distance=Math.hypot(...poses[0].position.map((v,i)=>v-poses[1].position[i]));
 assert.ok(distance>2*venue.radius);
});

test('restarting either role restores its own pose without sharing a mutable position',()=>{
 for(const role of ['fox','defender']){
  const initial=freshSeatPose(role);
  const actor=freshSeatPose(role);
  actor.position[0]=999;
  actor.angle=0;
  const restarted=freshSeatPose(role);
  assert.deepEqual(restarted,initial);
  assert.notStrictEqual(restarted.position,actor.position);
  assert.equal(canWalk(restarted.position),true);
 }
 assert.equal(freshSeatPose('constructor'),null);
 assert.equal(freshSeatPose('unknown'),null);
});

test('route probes walk both roles through the exit to the original Fox station',()=>{
 const {approach,entry,exit,station}=venue;
 const walk=(a,b)=>{
  let point=a;
  for(let i=1;i<=160;i++){
   const next=a.map((v,j)=>v+(b[j]-v)*i/160);
   assert.ok(canWalk(point,next),`blocked at ${next}`);
   point=next;
  }
 };
 walk(approach,entry);
 for(const role of ['fox','defender']){
  const {position}=freshSeatPose(role);
  walk(position,exit);
  walk(exit,station.position);
  const returned=resolveFoxStationReturn(station.id,exit);
  assert.deepEqual(returned,{id:station.id,position:approach,angle:Math.PI});
  assert.notStrictEqual(returned.position,station.position);
  assert.ok(canWalk(returned.position));
  assert.ok(canWalk(returned.position,[returned.position[0],returned.position[1]-.15]));
 }
});
test('a crossed station or out-of-range point cannot trigger the Fox return',()=>{
 const {entry,exit,station}=venue;
 assert.equal(resolveFoxStationReturn('coop',exit),null);
 assert.equal(resolveFoxStationReturn('hay',exit),null);
 assert.equal(resolveFoxStationReturn(station.id,entry),null);
 assert.equal(resolveFoxStationReturn(station.id,[4.3,3.5]),null);
 assert.equal(resolveFoxStationReturn(station.id,null),null);
});
