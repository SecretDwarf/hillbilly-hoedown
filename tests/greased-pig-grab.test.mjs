import test from 'node:test';
import assert from 'node:assert/strict';
import {canMoveInMudPen,GREASED_PIG_STEP_MS} from '../dist/art-prototype/greased-pig/movement.mjs';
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

const shift=side=>({kind:'shift',side});
function waitUntil(sim,key){
  const at=sim.snapshot().grip[key];
  for(let i=0;i<240;i++){
    if(sim.snapshot().now>=at)return;
    sim.move({});
  }
  assert.fail('Expected the simulator clock to reach '+key);
}

for(const [role,other,radius] of [['human','farmhand',PIG_GRAB_RADIUS],['farmhand','human',.34]]){
  test(role+' confirms exactly one catch by resolving the live escape cue',()=>{
    const rolls=[.25,.75];
    const sim=createGreasedPigInput({random:()=>rolls.shift()??.25});
    assert.ok(chase(sim,role,radius));
    assert.equal(sim.input(role,grab),true);
    const initial=sim.snapshot();
    assert.equal(sim.input(role,{...shift('left'),now:initial.grip.showAt}),false);
    waitUntil(sim,'showAt');
    assert.equal(sim.input(other,shift('left')),false);
    assert.equal(sim.input(role,shift('right')),false);
    assert.equal(sim.input(role,shift('left')),true);
    assert.equal(sim.snapshot().grip.index,1);
    assert.deepEqual(sim.snapshot().catchLedger,[]);
    assert.equal(sim.input(role,shift('right')),true);
    const {catchLedger,now}=sim.snapshot();
    assert.deepEqual(catchLedger,[{kind:'catch',role,at:now}]);
    assert.ok(Object.isFrozen(catchLedger)&&Object.isFrozen(catchLedger[0]));
    assert.equal(sim.input(role,shift('right')),false);
    waitUntil(sim,'showAt');
    assert.equal(sim.input(role,shift('left')),true);
    assert.equal(sim.input(role,shift('left')),true);
    assert.strictEqual(sim.snapshot().catchLedger,catchLedger);
    assert.deepEqual(initial.catchLedger,[]);
  });
}
test('an early grab with an unfinished hold slips once and never confirms a catch',()=>{
  const sim=createGreasedPigInput({random:()=>.25});
  assert.equal(sim.input('human',grab),false); // Too far away, not a possession.
  assert.ok(chase(sim,'human',PIG_GRAB_RADIUS));
  assert.equal(sim.input('human',grab),true);
  const first=sim.snapshot();
  assert.equal(sim.input('human',shift('left')),false); // Before wiggle.
  waitUntil(sim,'showAt');
  assert.equal(sim.input('human',shift('left')),true);
  while(sim.snapshot().now+GREASED_PIG_STEP_MS<first.grip.slipAt)sim.move({});
  const prior=sim.snapshot();
  assert.equal(prior.carrier,'human');
  assert.equal(prior.lastSlip,null);
  assert.deepEqual(prior.catchLedger,[]);
  const escaped=sim.move({});
  assert.equal(escaped.carrier,null);
  assert.equal(escaped.grip,null);
  assert.ok(escaped.now>=first.grip.slipAt);
  assert.deepEqual(escaped.lastSlip,{kind:'slipped',role:'human',at:escaped.now});
  assert.ok(Object.isFrozen(escaped.lastSlip));
  assert.equal(sim.input('human',shift('left')),false);
  assert.equal(sim.input('human',grab),false); // Release grace, even within reach.
  let last=prior;
  for(let i=0;i<12;i++){
    const after=i===0?escaped:sim.move({});
    assert.equal(after.carrier,null);
    assert.ok(canMoveInMudPen(last.pig,after.pig));
    assert.strictEqual(after.lastSlip,escaped.lastSlip);
    last=after;
  }
  assert.notDeepEqual(last.pig,escaped.pig);
  assert.deepEqual(last.catchLedger,[]);
});
