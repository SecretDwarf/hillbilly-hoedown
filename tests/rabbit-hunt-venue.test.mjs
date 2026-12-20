import test from 'node:test';
import assert from 'node:assert/strict';
import {venue,canWalkRabbitHunt as canWalk,freshRabbitHuntSeat} from '../dist/art-prototype/rabbit-hunt/venue.mjs';

test('G03 collision walkthrough reaches the Carrot Patch Gate from the trailhead',()=>{
  assert.equal(venue.id,'G03');
  assert.equal(venue.landmark.name,'Carrot Patch Gate');
  const mesh=venue.landmark.mesh().data;
  assert.ok(mesh instanceof Float32Array&&mesh.length>0&&mesh.every(Number.isFinite));
  assert.deepEqual(venue.walkIn[0],venue.trailhead);
  assert.deepEqual(venue.walkIn.at(-1),venue.entry);
  let previous=venue.trailhead,steps=0;
  for(const target of venue.walkIn.slice(1)){
    const start=previous,n=Math.ceil(Math.hypot(target[0]-start[0],target[1]-start[1])/.035);
    for(let i=1;i<=n;i++){
      const next=start.map((axis,j)=>axis+(target[j]-axis)*i/n);
      assert.ok(canWalk(previous,next),'blocked approach at '+next);
      previous=next;
      steps++;
    }
  }
  assert.deepEqual(previous,venue.entry);
  assert.ok(steps>=100);
  assert.ok(venue.trailhead[1]>venue.landmark.position[1]&&venue.entry[1]<venue.landmark.position[1]);
});

test('fences, posts, garden beds and shortcut sweeps leave only legal approach and row lanes',()=>{
  assert.ok(canWalk([2.4,5.15],[2.4,3.25]));
  assert.ok(canWalk([-2.86,2.7],[-2.86,-3.3]),'between beds');
  for(const p of [[5,0],[0,-4],[2.4,7.5],[.3,6],[4.9,5],[NaN,2],null])
    assert.equal(canWalk(p),false);
  assert.ok(canWalk([1.45,4.6])&&canWalk([1.45,3.5]));
  assert.equal(canWalk([1.45,4.6],[1.45,3.5]),false,'gate post sweep');
  assert.ok(canWalk([2.4,5])&&canWalk([-.25,3.25]));
  assert.equal(canWalk([2.4,5],[-.25,3.25]),false,'diagonal clips shoulder');
  assert.ok(canWalk([-.45,1.8])&&canWalk([1.65,1.8]));
  assert.equal(canWalk([-.45,1.8],[1.65,1.8]),false,'straight segment crosses a raised bed');
});

test('the rabbit and farmer starts are distinct, collision-free and face the take-carrot point',()=>{
  assert.deepEqual(Object.keys(venue.seats),['rabbit','farmer']);
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  assert.ok(distance(venue.seats.rabbit.position,venue.seats.farmer.position)>2*venue.radius);
  assert.ok(canWalk(venue.objective));
  for(const [role,{position,angle}] of Object.entries(venue.seats)){
    assert.ok(canWalk(position),role+' stands in open ground');
    assert.ok(canWalk(position,venue.objective),role+' has a clear lane to the carrot');
    assert.ok(distance(position,venue.objective)>2*venue.radius);
    const d=distance(position,venue.objective);
    const ray=[position[0]-Math.sin(angle)*d,position[1]+Math.cos(angle)*d];
    assert.ok(distance(ray,venue.objective)<1e-10,role+' looks at the carrot');
  }
});

test('each restart restores its own pose without reusing mutable actor state',()=>{
  for(const role of ['rabbit','farmer']){
    const authored=venue.seats[role], actor=freshRabbitHuntSeat(role);
    assert.deepEqual(actor,authored);
    assert.notEqual(actor.position,authored.position);
    actor.position[0]=99;
    actor.angle=0;
    const restart=freshRabbitHuntSeat(role);
    assert.deepEqual(restart,authored);
    assert.ok(canWalk(restart.position,venue.objective));
  }
  for(const id of ['spectator','toString',undefined])assert.equal(freshRabbitHuntSeat(id),null);
});
