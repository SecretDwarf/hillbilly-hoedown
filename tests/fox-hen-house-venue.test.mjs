import test from 'node:test';
import assert from 'node:assert/strict';
import {venue,canWalk} from '../dist/art-prototype/fox-hen-house/venue.mjs';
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
