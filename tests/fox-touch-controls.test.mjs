import test from 'node:test';
import assert from 'node:assert/strict';
import {createFoxControls} from '../dist/art-prototype/fox-hen-house/controls.mjs';
import {createFoxRound} from '../dist/art-prototype/fox-hen-house/round-model.mjs';
import {bindFoxTouch} from '../dist/art-prototype/fox-hen-house/touch-controls.mjs';
import {foxScore} from '../dist/art-prototype/fox-hen-house/score.mjs';

class Button extends EventTarget{
  #captured=new Set();
  setPointerCapture(id){this.#captured.add(id);}
  hasPointerCapture(id){return this.#captured.has(id);}
  lose(id){this.#captured.delete(id);fire(this,'lostpointercapture',id);}
}

function fire(target,type,pointerId=1){
  target.dispatchEvent(Object.assign(new Event(type),{pointerId,button:0,pointerType:'touch',detail:1}));
}

function fixture(){
  const round=createFoxRound({durationMs:30000}), controls=createFoxControls(round);
  const view=new EventTarget(), doc=Object.assign(new EventTarget(),{hidden:false});
  const portrait=Object.assign(new EventTarget(),{matches:false});
  view.matchMedia=()=>portrait;
  const buttons=Object.fromEntries(['left','right','up','down'].map(name=>[name,new Button()]));
  const action=new Button();
  let now=0;
  const touch=bindFoxTouch({view,doc,buttons,action,controls,role:'fox',activeMs:()=>now+=100});
  return {round,controls,view,doc,portrait,buttons,action,touch};
}

test('landscape direction presses and action complete the same real den deposit as keyboard',()=>{
  const {round,buttons,action,touch}=fixture();
  function walk(name,n){
    fire(buttons[name],'pointerdown');
    for(let i=0;i<n;i++)assert.equal(touch.step(),true);
    fire(buttons[name],'pointerup');
    assert.equal(touch.step(),false);
  }
  walk('right',22);
  walk('up',20);
  fire(action,'pointerdown',2);
  assert.equal(round.snapshot().state.openGap,'fox-gap');
  walk('up',5);
  fire(action,'pointerdown',2);
  assert.equal(round.snapshot().state.hens[0].carrier,'fox');
  assert.deepEqual(foxScore(round.snapshot().state),{saved:0,stolen:0});
  walk('up',2);
  walk('left',11);
  fire(action,'pointerdown',2);
  assert.deepEqual(foxScore(round.snapshot().state),{saved:0,stolen:1});
  touch.detach();
});

test('blur, rotation, visibility and capture loss discard stale holds until a new press',()=>{
  const {controls,view,doc,portrait,buttons,touch}=fixture();
  const right=buttons.right;
  const press=()=>fire(right,'pointerdown');
  const current=()=>controls.actor('fox').position;
  for(const interrupt of [
    ()=>fire(view,'blur'),
    ()=>{portrait.matches=true;fire(portrait,'change');assert.equal(touch.step(),false);
      portrait.matches=false;fire(portrait,'change');},
    ()=>{doc.hidden=true;fire(doc,'visibilitychange');doc.hidden=false;fire(doc,'visibilitychange');},
    ()=>right.lose(1),
    ()=>fire(view,'pointercancel'),
  ]){
    press();
    assert.equal(touch.step(),true);
    const before=current();
    interrupt();
    assert.equal(touch.step(),false);
    assert.deepEqual(current(),before);
  }
  press();
  assert.equal(touch.step(),true);
  touch.detach();
  press();
  assert.equal(touch.step(),false);
});
