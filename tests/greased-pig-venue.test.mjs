import test from 'node:test';
import assert from 'node:assert/strict';
import {canWalkGreasedPig,venue} from '../dist/art-prototype/greased-pig/venue.mjs';

test('collision walkthrough reaches the actual mud pen entry via the authored open gate',()=>{
  const {approach,pen,landmark,trailhead,entry}=venue;
  assert.equal(venue.id,'G02');
  assert.equal(landmark.name,'Mud Pen Gate');
  assert.equal(landmark.position[1],pen.maxY);
  let last=trailhead;
  let gateCrossings=0;
  for(let i=1;i<=100;i++){
    const next=trailhead.map((axis,k)=>axis+(entry[k]-axis)*i/100);
    assert.ok(canWalkGreasedPig(last,next));
    if(last[1]>landmark.position[1]&&next[1]<=landmark.position[1])gateCrossings++;
    last=next;
  }
  assert.deepEqual(last,entry);
  assert.equal(gateCrossings,1);
  assert.ok(trailhead[1]<approach.maxY && entry[1]<pen.maxY);
});

test('gate posts correspond to real mesh bounds and cannot be crossed on the way into play',()=>{
  const gate=venue.landmark;
  const vertices=gate.mesh().data;
  assert.ok(vertices.length>0);
  for(let i=0;i<vertices.length;i+=6){
    const x=vertices[i],y=vertices[i+1]+gate.position[1];
    assert.ok(venue.solids.slice(2).some(b=>x>=b.minX&&x<=b.maxX&&y>=b.minY&&y<=b.maxY));
  }
  assert.ok(canWalkGreasedPig([.79,5]));
  assert.ok(canWalkGreasedPig([.79,2.6]));
  assert.equal(canWalkGreasedPig([.79,5],[.79,2.6]),false);
  assert.equal(canWalkGreasedPig([0,6],[3.5,2.7]),false);
  assert.equal(canWalkGreasedPig([0,8]),false);
  assert.equal(canWalkGreasedPig([4,0]),false);
  assert.equal(canWalkGreasedPig([0,-3.4]),false);
  assert.equal(canWalkGreasedPig([NaN,0]),false);
});
