import test from 'node:test';
import assert from 'node:assert/strict';
import {bindInputInterruptions} from '../dist/art-prototype/travel/input-interruptions.mjs';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {HEN_TICK_SECONDS} from '../dist/art-prototype/bots/hen-roundup.mjs';

for(const type of ['portrait','landscape','pointercancel']){
 test(type+' clears all pending input before a Showcase engine step',()=>{
  const view=new EventTarget(),orientation=new EventTarget();
  view.matchMedia=query=>{
   assert.equal(query,'(orientation: portrait)');
   return orientation;
  };
  let actual;
  const session=createShowcaseSession({makeRound:(_activity,{humanSeat})=>({
   view:()=>({owner:humanSeat===0?'human':'bot'}),
   tick:input=>{actual=input;}
  })});
  session.enter('solo');session.ready('coop');session.start();
  let move=[1,0];
  bindInputInterruptions(view,()=>{move=[0,0];session.clearInput();});
  session.action();
  if(type==='pointercancel')view.dispatchEvent(new Event(type));
  else orientation.dispatchEvent(Object.assign(new Event('change'),{matches:type==='portrait'}));
  session.tick(HEN_TICK_SECONDS,move);
  assert.deepEqual(actual,{move:[0,0],action:false});
  session.action();session.tick(HEN_TICK_SECONDS,[-1,0]);
  assert.deepEqual(actual,{move:[-1,0],action:true});
 });
}
