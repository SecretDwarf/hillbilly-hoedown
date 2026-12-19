import test from 'node:test';
import assert from 'node:assert/strict';
import {canWalkGreasedPig,freshGreasedPigSeat,resolveGreasedPigReturn,venue} from '../dist/art-prototype/greased-pig/venue.mjs';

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


test('human and farmhand spawn inside the pen with clear sight and facing toward the pig',()=>{
  const {objective,radius}=venue;
  const seats=['human','farmhand'].map(freshGreasedPigSeat);
  assert.ok(canWalkGreasedPig(objective));
  for(const {position,angle} of seats){
    assert.ok(canWalkGreasedPig(position,objective));
    const delta=objective.map((axis,i)=>axis-position[i]);
    const distance=Math.hypot(...delta);
    assert.ok(distance>2);
    const front=[-Math.sin(angle),Math.cos(angle)];
    assert.ok(front[0]*delta[0]+front[1]*delta[1]>distance*.999);
  }
  assert.ok(Math.hypot(...seats[0].position.map((axis,i)=>axis-seats[1].position[i]))>2*radius);
});

test('both seats restart at identical immutable authored anchors with no shared mutable poses',()=>{
  for(const role of ['human','farmhand']){
    const first=freshGreasedPigSeat(role);
    first.position[0]=99;
    first.angle=0;
    assert.deepEqual(freshGreasedPigSeat(role),venue.opening[role]);
    assert.ok(canWalkGreasedPig(freshGreasedPigSeat(role).position));
  }
  assert.equal(freshGreasedPigSeat('watcher'),null);
});


test('both Greased Pig seats walk through the exit and return to their original Mud Pen station',()=>{
  const {entry,exit,station}=venue;
  for(const role of ['human','farmhand']){
    let from=freshGreasedPigSeat(role).position;
    for(const target of [entry,exit,station.position]){
      const start=from;
      const n=Math.ceil(Math.hypot(...target.map((v,i)=>v-start[i]))/.10);
      for(let i=1;i<=n;i++){
        const next=target.map((v,k)=>start[k]+(v-start[k])*i/n);
        assert.ok(canWalkGreasedPig(from,next));
        from=next;
      }
      if(target===exit)assert.deepEqual(resolveGreasedPigReturn(station.id,from),station);
    }
  }
});

test('a wrong station, a distant player or a blocked shoulder cannot trigger a return',()=>{
  assert.equal(resolveGreasedPigReturn('fox-hen-house',venue.exit),null);
  assert.equal(resolveGreasedPigReturn(venue.station.id,venue.entry),null);
  assert.equal(resolveGreasedPigReturn(venue.station.id,[1.21,venue.exit[1]]),null);
  assert.equal(resolveGreasedPigReturn(venue.station.id,null),null);
  const pose=resolveGreasedPigReturn(venue.station.id,[.25,venue.exit[1]]);
  pose.position[0]=100;
  assert.deepEqual(venue.station.position,[0,6.75]);
});
