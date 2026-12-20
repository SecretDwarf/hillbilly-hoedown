import test from 'node:test';
import assert from 'node:assert/strict';
import {createRabbitHuntSolo} from '../dist/art-prototype/rabbit-hunt/solo-round.mjs';
import {bindRabbitHuntKeyboard} from '../dist/art-prototype/rabbit-hunt/keyboard.mjs';

test('Solo gives the keyboard one rabbit seat and keeps the pursuing farmhand separate',()=>{
  const solo=createRabbitHuntSolo();
  const start=solo.snapshot();
  assert.deepEqual(start.seats,{human:'rabbit',farmhand:'farmer'});
  assert.ok(Object.isFrozen(start.seats));
  assert.equal(solo.input('farmer',{type:'move',dx:-1,dy:0}),false);
  assert.equal(solo.input('farmhand',{type:'move',dx:-1,dy:0}),false);
  assert.deepEqual(solo.snapshot(),start);

  const target=new EventTarget(),keys=bindRabbitHuntKeyboard(target,solo);
  const press=(type,code)=>target.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{code}));
  function walk(code,steps){
    press('keydown',code);
    for(let i=0;i<steps;i++)assert.equal(keys.tick(),true);
    press('keyup',code);
  }
  walk('ArrowRight',3);
  walk('KeyW',7);
  press('keydown','KeyE');
  const carrying=solo.snapshot();
  assert.deepEqual(carrying.held,[{actorId:'rabbit',objectId:'row-carrot'}]);
  assert.equal(carrying.actors.farmer,start.actors.farmer);

  assert.equal(solo.stepFarmhand(),true);
  const pursuing=solo.snapshot();
  assert.equal(pursuing.actors.rabbit,carrying.actors.rabbit);
  assert.notDeepEqual(pursuing.actors.farmer,carrying.actors.farmer);
  assert.equal(solo.input('farmer',{type:'tag'}),false);
  assert.deepEqual(solo.snapshot(),pursuing);

  walk('ArrowUp',18);
  walk('KeyA',26);
  press('keydown','KeyE');
  const completed=solo.snapshot();
  assert.deepEqual(completed.result.scores,{rabbit:1,farmer:0});
  assert.equal(completed.result.winner,completed.seats.human);
  assert.equal(solo.stepFarmhand(),false);
  keys.dispose();
});

test('a farmhand-only deposit earns the farmhand point, not the idle human farmer’s point',()=>{
  const solo=createRabbitHuntSolo({humanRole:'farmer'});
  const start=solo.snapshot();
  assert.deepEqual(start.seats,{human:'farmer',farmhand:'rabbit'});
  assert.equal(solo.input('rabbit',{type:'move',dx:0,dy:-1}),false);
  const separate=createRabbitHuntSolo({humanRole:'farmer'});
  assert.equal(separate.input('farmer',{type:'move',dx:-1,dy:0}),true);
  assert.notDeepEqual(separate.snapshot().actors.farmer,start.actors.farmer);
  assert.equal(solo.snapshot().actors.farmer,start.actors.farmer);
  let finished=start;
  for(let i=0;i<120&&!finished.result;i++){
    assert.equal(solo.stepFarmhand(),true);
    finished=solo.snapshot();
    assert.equal(finished.actors.farmer,start.actors.farmer);
  }
  assert.equal(finished.result.status,'completed');
  assert.equal(finished.result.winner,finished.seats.farmhand);
  assert.equal(finished.result.scores[finished.seats.farmhand],1);
  assert.equal(finished.result.scores[finished.seats.human],0);
  assert.equal(solo.input('farmer',{type:'move',dx:-1,dy:0}),false);
  assert.throws(()=>createRabbitHuntSolo({humanRole:'spectator'}),TypeError);
});
