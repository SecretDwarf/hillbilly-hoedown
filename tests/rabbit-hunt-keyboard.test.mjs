import test from 'node:test';
import assert from 'node:assert/strict';
import {bindRabbitHuntKeyboard} from '../dist/art-prototype/rabbit-hunt/keyboard.mjs';
import {createRabbitHuntInput} from '../dist/art-prototype/rabbit-hunt/round-input.mjs';
import {venue} from '../dist/art-prototype/rabbit-hunt/venue.mjs';

function controls(sim){
  const target=new EventTarget(),keys=bindRabbitHuntKeyboard(target,sim);
  function send(type,code,options={}){
    const event=Object.assign(new Event(type,{cancelable:true}),{code,...options});
    target.dispatchEvent(event);
    return event.defaultPrevented;
  }
  return {...keys,send};
}

test('keyboard-only route and direct bot-style intent reach the same burrow result',()=>{
  const human=createRabbitHuntInput(),bot=createRabbitHuntInput(),keys=controls(human);
  const interact=(code='KeyE')=>{
    assert.equal(keys.send('keydown',code),true);
    bot.input('rabbit',{type:'interact'});
    keys.send('keyup',code);
    assert.deepEqual(human.snapshot(),bot.snapshot());
  };
  const walk=(code,dx,dy,count)=>{
    keys.send('keydown',code);
    for(let i=0;i<count;i++){
      assert.equal(keys.tick(),true);
      assert.equal(bot.input('rabbit',{type:'move',dx,dy}),true);
      assert.deepEqual(human.snapshot(),bot.snapshot());
    }
    keys.send('keyup',code);
    assert.equal(keys.tick(),false);
  };
  interact();
  assert.deepEqual(human.snapshot().held,[]);
  walk('ArrowRight',1,0,3);
  walk('KeyW',0,-1,7);
  interact('Space');
  assert.equal(human.snapshot().held[0].objectId,'row-carrot');
  walk('ArrowUp',0,-1,18);
  walk('KeyA',-1,0,26);
  const ready=human.snapshot();
  keys.send('keydown','KeyE',{repeat:true});
  assert.equal(human.snapshot(),ready);
  interact();
  assert.deepEqual(human.snapshot().banked,[{objectId:'row-carrot',position:venue.burrow}]);
  assert.deepEqual(human.snapshot().held,[]);
  keys.dispose();
});

test('release, blur, modifiers and disposal do not leave keyboard input running',()=>{
  const sim=createRabbitHuntInput(),keys=controls(sim);
  assert.equal(keys.send('keydown','KeyD',{ctrlKey:true}),false);
  assert.equal(keys.tick(),false);
  keys.send('keydown','KeyD');assert.equal(keys.tick(),true);
  keys.send('keyup','KeyD');assert.equal(keys.tick(),false);
  keys.send('keydown','ArrowLeft');keys.send('blur');
  assert.equal(keys.tick(),false);
  keys.send('keydown','KeyD',{repeat:true});assert.equal(keys.tick(),false);
  keys.send('keydown','KeyD');keys.dispose();
  assert.equal(keys.send('keydown','Space'),false);
  assert.equal(keys.tick(),false);
});
