import test from 'node:test';
import assert from 'node:assert/strict';
import {canMoveInMudPen,createGreasedPigMovement} from '../dist/art-prototype/greased-pig/movement.mjs';
import {canWalkGreasedPig,venue} from '../dist/art-prototype/greased-pig/venue.mjs';

const delta=(from,to)=>to.map((axis,i)=>axis-from[i]);
test('both seats can follow the moving pig without leaving the authored enclosure',()=>{
  const practice=createGreasedPigMovement(),start=practice.snapshot();
  let before=start,closest=Infinity;
  const seen=new Set();
  for(let i=0;i<360;i++){
    const dirs=Object.fromEntries(Object.entries(before.positions).map(([role,p])=>[role,delta(p,before.pig)]));
    const next=practice.step(dirs);
    for(const role of ['human','farmhand']){
      assert.ok(canMoveInMudPen(before.positions[role],next.positions[role]));
      assert.ok(Math.hypot(...delta(before.positions[role],next.positions[role]))<=.220001);
    }
    assert.ok(canMoveInMudPen(before.pig,next.pig));
    seen.add(next.pig.join());
    closest=Math.min(closest,Math.hypot(...delta(next.positions.human,next.pig)));
    before=next;
  }
  assert.ok(seen.size>80);
  assert.ok(closest<.55);
  assert.notDeepEqual(before.positions,start.positions);
  assert.deepEqual(createGreasedPigMovement().snapshot(),start);
});

test('the open gate still works outside play, but a chase cannot run out through it',()=>{
  assert.ok(canWalkGreasedPig(venue.entry,venue.exit));
  assert.equal(canMoveInMudPen(venue.entry,venue.exit),false);
  assert.equal(canMoveInMudPen(venue.entry,[NaN,0]),false);
  const practice=createGreasedPigMovement();
  let frame=practice.snapshot();
  for(let i=0;i<150;i++)frame=practice.step({human:[-1e30,1e30],farmhand:[1e30,-1e30]});
  for(const role of ['human','farmhand']){
    assert.ok(canMoveInMudPen(frame.positions[role],frame.positions[role]));
    assert.ok(Math.hypot(...delta(venue.opening[role].position,frame.positions[role]))>1);
    assert.deepEqual(practice.step({[role]:[Infinity,0]}).positions[role],frame.positions[role]);
  }
  frame.positions.human[0]=99;
  assert.notEqual(practice.snapshot().positions.human[0],99);
});
