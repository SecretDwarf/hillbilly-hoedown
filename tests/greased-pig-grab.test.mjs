import test from 'node:test';
import assert from 'node:assert/strict';
import {createGreasedPigInput,PIG_GRAB_RADIUS} from '../dist/art-prototype/greased-pig/round-input.mjs';

const grab={kind:'grab'};
const toward=(point,goal)=>goal.map((axis,i)=>axis-point[i]);
function chase(sim,role,radius){
  for(let i=0;i<240;i++){
    const {positions,pig}=sim.snapshot(),direction=toward(positions[role],pig);
    const distance=Math.hypot(...direction);
    if(distance<=radius)return true;
    sim.move({[role]:direction.map(axis=>axis/distance)});
  }
  return false;
}
test('a real moving chase can reach the pig and start a grip without any catch credit',()=>{
  const sim=createGreasedPigInput({random:()=>.25});
  const fresh=sim.snapshot();
  assert.equal(sim.input('human',grab),false);
  assert.deepEqual(sim.snapshot(),fresh);
  assert.ok(chase(sim,'human',PIG_GRAB_RADIUS));
  assert.equal(sim.input('human',grab),true);
  const active=sim.snapshot();
  assert.equal(active.carrier,'human');
  assert.deepEqual(active.catchLedger,[]);
  assert.ok(active.grip.showAt>active.now && active.grip.slipAt>active.grip.showAt);
  assert.deepEqual(active.grip.pattern,['left','left']);
  assert.equal(sim.input('human',grab),false);
  assert.equal(sim.input('farmhand',grab),false);
  assert.deepEqual(sim.snapshot(),active);
  const moving=sim.move({human:[1,0]});
  assert.deepEqual(moving.pig,moving.positions.human);
  assert.deepEqual(moving.catchLedger,[]);
});
test('an ordinary farmhand grab also opens a grip only after closing its shorter reach',()=>{
  const sim=createGreasedPigInput({random:()=>.75});
  assert.equal(sim.input('farmhand',{kind:'grab',distance:0}),false);
  assert.equal(sim.input('other',grab),false);
  assert.ok(chase(sim,'farmhand',.34));
  assert.equal(sim.input('farmhand',grab),true);
  const held=sim.snapshot();
  assert.equal(held.carrier,'farmhand');
  assert.deepEqual(held.grip.pattern,['right','right']);
  assert.deepEqual(held.catchLedger,[]);
});
