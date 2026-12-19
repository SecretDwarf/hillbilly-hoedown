import test from 'node:test';
import assert from 'node:assert/strict';
import {bindGreasedPigKeyboard} from '../dist/art-prototype/greased-pig/keyboard.mjs';
import {createGreasedPigInput,PIG_GRAB_RADIUS} from '../dist/art-prototype/greased-pig/round-input.mjs';

function keyboard(sim){
  const target=new EventTarget(), controls=bindGreasedPigKeyboard(target,sim);
  function send(type,code,repeat=false){
    const event=new Event(type,{cancelable:true});
    Object.assign(event,{code,repeat});
    target.dispatchEvent(event);
    return event.defaultPrevented;
  }
  return {...controls,send,blur:()=>target.dispatchEvent(new Event('blur'))};
}

test('keyboard chase, grab and escape cue finish through the shared simulator',()=>{
  const sequence=[.25,.75];
  const sim=createGreasedPigInput({random:()=>sequence.shift()??.25}),keys=keyboard(sim);
  assert.equal(keys.send('keydown','Space'),true);
  assert.equal(sim.snapshot().carrier,null);
  for(let i=0;i<240;i++){
    const {positions:{human},pig}=sim.snapshot(), [x,y]=pig.map((p,j)=>p-human[j]);
    if(Math.hypot(x,y)<=PIG_GRAB_RADIUS)break;
    const codes=[Math.abs(x)>.14&&(x<0?'KeyA':'ArrowRight'),Math.abs(y)>.14&&(y<0?'ArrowUp':'KeyS')].filter(Boolean);
    for(const code of codes)keys.send('keydown',code);
    keys.tick();
    for(const code of codes)keys.send('keyup',code);
  }
  keys.send('keydown','Digit4');
  assert.equal(sim.snapshot().carrier,'human');
  assert.deepEqual(sim.snapshot().catchLedger,[]);
  keys.send('keydown','Digit1'); // Too soon.
  while(sim.snapshot().now<sim.snapshot().grip.showAt)keys.tick();
  keys.send('keydown','Digit1',true); // Auto-repeat cannot answer a cue.
  assert.equal(sim.snapshot().grip.index,0);
  keys.send('keydown','Digit1');
  assert.equal(sim.snapshot().grip.index,1);
  assert.deepEqual(sim.snapshot().catchLedger,[]);
  keys.send('keydown','Digit3');
  assert.deepEqual(sim.snapshot().catchLedger,[{kind:'catch',role:'human',at:sim.snapshot().now}]);
  keys.dispose();
});

test('the same simulator accepts direct farmhand input; keyboard release and blur stop human movement',()=>{
  const sim=createGreasedPigInput({random:()=>.25}),keys=keyboard(sim);
  const initial=sim.snapshot().positions.human;
  keys.send('keydown','ArrowDown');keys.tick();
  const moved=sim.snapshot().positions.human;
  assert.notDeepEqual(moved,initial);
  keys.blur(); keys.tick();
  assert.deepEqual(sim.snapshot().positions.human,moved);
  for(let i=0;i<240;i++){
    const {positions:{farmhand},pig}=sim.snapshot(),delta=pig.map((p,j)=>p-farmhand[j]),distance=Math.hypot(...delta);
    if(distance<=.34)break;
    keys.tick(delta.map(axis=>axis/distance));
  }
  assert.equal(sim.input('farmhand',{kind:'grab'}),true);
  while(sim.snapshot().now<sim.snapshot().grip.showAt)keys.tick();
  keys.send('keydown','Digit1');
  assert.equal(sim.snapshot().grip.index,0);
  for(let i=0;i<2;i++)assert.equal(sim.input('farmhand',{kind:'shift',side:'left'}),true);
  assert.deepEqual(sim.snapshot().catchLedger,[{kind:'catch',role:'farmhand',at:sim.snapshot().now}]);
  keys.dispose();
  assert.equal(keys.send('keydown','Space'),false);
});
