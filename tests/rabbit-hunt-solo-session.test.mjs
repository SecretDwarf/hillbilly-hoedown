import test from 'node:test';
import assert from 'node:assert/strict';
import {bindRabbitHuntKeyboard} from '../dist/art-prototype/rabbit-hunt/keyboard.mjs';
import {bindRabbitHuntTouch} from '../dist/art-prototype/rabbit-hunt/touch-controls.mjs';
import {createRabbitHuntSoloSession} from '../dist/art-prototype/rabbit-hunt/solo-session.mjs';

test('Ready is preparation only; explicit Start mints exactly one round and binds the authored human seat',()=>{
  let mints=0;
  const solo=createRabbitHuntSoloSession({partyId:'party',readyMs:250,humanRole:'farmer',
    mintRoundId:()=>{mints++;return 'round';}});
  const move={type:'move',dx:-1,dy:0};
  assert.equal(solo.start(),false);
  assert.equal(solo.input('farmer',move),false);
  assert.equal(solo.ready(),true);
  assert.equal(solo.ready(),false);
  assert.equal(solo.tick(250,{hidden:true}).readyMs,250);
  assert.equal(solo.tick(249).readyMs,1);
  assert.equal(solo.start(),false);
  assert.equal(solo.tick(10000).readyMs,0);
  assert.equal(solo.view().live,null);
  assert.equal(solo.view().remainingMs,null);
  assert.equal(mints,0);
  assert.equal(solo.start(),true);
  const playing=solo.view();
  assert.equal(playing.phase,'playing');
  assert.deepEqual(playing.identity,{partyId:'party',roundId:'round',activity:'G03',humanRole:'farmer'});
  assert.deepEqual(playing.live.seats,{human:'farmer',farmhand:'rabbit'});
  assert.equal(playing.live.now,0);
  assert.equal(playing.remainingMs,30000);
  assert.equal(solo.start(),false);
  assert.equal(mints,1);
  assert.equal(solo.input('rabbit',move),false);
  assert.equal(solo.input('farmer',move,'old'),false);
  assert.deepEqual(solo.tick(99,{roundId:'old'}),playing);
  assert.equal(solo.input('farmer',move),true);
  assert.notDeepEqual(solo.view().live.actors.farmer,playing.live.actors.farmer);
  assert.equal(solo.view().remainingMs,30000);
});

function begin(durationMs,mintRoundId=()=> 'round'){
  const solo=createRabbitHuntSoloSession({partyId:'party',humanRole:'farmer',durationMs,readyMs:0,mintRoundId});
  solo.ready();
  return solo;
}

test('fragmented visible ticks follow the same simulator clock and bot cadence, right up to a non-aligned deadline',()=>{
  const fragments=begin(253),continuous=begin(253);
  fragments.start();continuous.start();
  const spawn=fragments.view().live.actors.rabbit;
  assert.equal(fragments.tick(99.25).remainingMs,154);
  assert.deepEqual(fragments.view().live.actors.rabbit,spawn);
  assert.equal(fragments.tick(5e5,{hidden:true}).remainingMs,154);
  const first=fragments.tick(.75);
  assert.equal(first.remainingMs,153);
  assert.notDeepEqual(first.live.actors.rabbit,spawn);
  assert.deepEqual(first,continuous.tick(100));
  assert.deepEqual(fragments.tick(152.5),continuous.tick(152));
  const done=fragments.tick(.5);
  assert.deepEqual(done,continuous.tick(1));
  assert.equal(done.phase,'result');
  assert.equal(done.remainingMs,0);
  assert.equal(done.live.result.elapsedMs,253);
  assert.equal(done.live.result.status,'timeout');
  assert.equal(fragments.tick(9000).live.result,done.live.result);
});

test('the deadline precedes an exactly simultaneous farmhand decision',()=>{
  const solo=begin(100);
  solo.start();
  const spawn=solo.view().live.actors.rabbit;
  const done=solo.tick(1000);
  assert.equal(done.phase,'result');
  assert.equal(done.live.result.elapsedMs,100);
  assert.deepEqual(done.live.actors.rabbit,spawn);
  assert.deepEqual(done.live.result.scores,{rabbit:0,farmer:0});
});

test('a blank or party-equal round ID leaves Ready open instead of starting the clock',()=>{
  for(const id of [' ','party']){
    const solo=begin(100,()=>id);
    assert.equal(solo.start(),false);
    assert.equal(solo.view().phase,'ready');
    assert.equal(solo.view().identity,null);
    assert.equal(solo.tick(500).remainingMs,null);
  }
});

test('Pause and Resume release held keyboard and touch, freeze both seats, and preserve the same round and fractional clock',t=>{
  let releases=0,mints=0;
  const solo=createRabbitHuntSoloSession({partyId:'party',readyMs:0,durationMs:250,
    mintRoundId:()=>{mints++;return 'round';},
    releaseControls:()=>{releases++;keys.clear();touch.clear();}
  });
  const target=new EventTarget(),doc=new EventTarget(),view=new EventTarget(),portrait=new EventTarget();
  view.matchMedia=()=>portrait;
  const buttons=Object.fromEntries(['left','right','up','down','interact'].map(name=>{
    const el=new EventTarget(),holds=new Set();
    el.setPointerCapture=id=>holds.add(id);
    el.hasPointerCapture=id=>holds.has(id);
    return [name,el];
  }));
  const keys=bindRabbitHuntKeyboard(target,solo);
  const touch=bindRabbitHuntTouch({view,doc,buttons,sim:solo});
  t.after(()=>{keys.dispose();touch.detach();});
  const key=()=>target.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{code:'KeyD'}));
  const finger=id=>buttons.up.dispatchEvent(Object.assign(new Event('pointerdown'),{button:0,pointerId:id}));

  assert.equal(solo.pause(),false,'no pause before the round');
  assert.equal(solo.resume(),false);
  solo.ready();solo.start();
  key();finger(17);
  assert.equal(keys.tick(),true);
  assert.deepEqual(touch.direction(),[0,-1]);
  const moving=solo.tick(99.5);

  assert.equal(solo.pause(),true);
  assert.equal(releases,1);
  assert.deepEqual(touch.direction(),[0,0]);
  assert.equal(solo.pause(),false);
  const paused=solo.view();
  assert.equal(paused.phase,'paused');
  assert.deepEqual(paused.live,moving.live);
  assert.strictEqual(paused.identity,moving.identity);
  key();finger(18);
  assert.equal(keys.tick(),false,'key input is rejected under pause');
  assert.equal(touch.tick(),false,'touch input is rejected under pause');
  assert.deepEqual(solo.tick(45000),paused);
  assert.equal(solo.start(),false);

  assert.equal(solo.resume(),true);
  assert.equal(solo.resume(),false);
  assert.equal(releases,2);
  assert.equal(mints,1);
  assert.deepEqual(touch.direction(),[0,0]);
  assert.equal(keys.tick(),false,'new keypress required after resume');
  assert.equal(touch.tick(),false,'new touch press required after resume');
  const resumed=solo.view();
  assert.deepEqual(resumed,moving);
  assert.strictEqual(resumed.identity,moving.identity);
  assert.equal(solo.tick(.5).remainingMs,150,'pre-pause fractional time is retained');
  key();
  assert.equal(keys.tick(),true);
  const finished=solo.tick(500);
  assert.equal(finished.live.result.elapsedMs,250);
  assert.equal(solo.pause(),false,'a terminal result cannot be paused');
  assert.equal(releases,2);
});

function carryToBurrow(solo){
  const move=(dx,dy,count)=>{
    for(let i=0;i<count;i++)assert.equal(solo.input('rabbit',{type:'move',dx,dy}),true);
  };
  move(1,0,3);move(0,-1,7);
  assert.equal(solo.input('rabbit',{type:'interact'}),true);
  move(0,-1,18);move(-1,0,26);
  assert.deepEqual(solo.view().live.held,[{actorId:'rabbit',objectId:'row-carrot'}]);
  assert.deepEqual(solo.view().live.banked,[]);
}

for(const paused of [false,true]){
  test(`Cancel retires the ${paused?'paused':'active'} round before a score or another callback can occur`,()=>{
    const receipts=[];
    let releases=0;
    const drop={type:'interact'};
    const solo=createRabbitHuntSoloSession({partyId:'party',mintRoundId:()=> 'round',readyMs:0,
      releaseControls:()=>{releases++;},
      onCancel:receipt=>{
        receipts.push(receipt);
        assert.equal(solo.view().phase,'cancelled');
        assert.equal(solo.input('rabbit',drop,receipt.roundId),false);
        assert.equal(solo.tick(60000,{roundId:receipt.roundId}).live,null);
        assert.equal(solo.cancel(),false);
      }
    });
    assert.equal(solo.cancel(),false);
    solo.ready();
    assert.equal(solo.cancel(),false,'Ready has no live round to cancel');
    solo.start();
    carryToBurrow(solo);
    if(paused)assert.equal(solo.pause(),true);
    assert.equal(solo.cancel(),true);
    assert.equal(solo.input('rabbit',drop),false);
    assert.equal(solo.input('rabbit',drop,'round'),false);
    assert.equal(solo.tick(60000,{roundId:'round'}).remainingMs,null);
    assert.equal(solo.view().live,null);
    assert.equal(solo.resume(),false);
    assert.equal(solo.start(),false);
    assert.equal(solo.cancel(),false);
    assert.equal(releases,paused?2:1);
    assert.deepEqual(receipts,[{partyId:'party',roundId:'round',status:'cancelled'}]);
    assert.ok(Object.isFrozen(receipts[0]));
  });
}

test('a completed deposit cannot be replaced by a cancellation receipt',()=>{
  const receipts=[];
  const solo=createRabbitHuntSoloSession({partyId:'party',mintRoundId:()=> 'round',readyMs:0,
    onCancel:receipt=>receipts.push(receipt)});
  solo.ready();solo.start();
  carryToBurrow(solo);
  assert.equal(solo.input('rabbit',{type:'interact'}),true);
  const completed=solo.view().live.result;
  assert.equal(completed.status,'completed');
  assert.equal(completed.scores.rabbit,1);
  assert.equal(solo.cancel(),false);
  assert.strictEqual(solo.view().live.result,completed);
  assert.deepEqual(receipts,[]);
});

test('Replay after a real deposit creates clean objects and a new clock, without reusing any prior round ID',()=>{
  const ids=['first','first','second','first','third'];
  let mints=0,releases=0;
  const solo=createRabbitHuntSoloSession({partyId:'party',readyMs:0,durationMs:253,
    mintRoundId:()=>ids[mints++],releaseControls:()=>{releases++;}});
  assert.equal(solo.replay(),false);
  solo.ready();solo.start();
  const spawn=solo.view().live;
  assert.equal(solo.replay(),false);
  assert.equal(mints,1);

  // Leave a fractional tick in the first round, then bank with real input.
  solo.tick(.75);
  carryToBurrow(solo);
  assert.equal(solo.input('rabbit',{type:'interact'}),true);
  const completed=solo.view(),firstResult=completed.live.result;
  assert.equal(firstResult.status,'completed');
  assert.equal(firstResult.scores.rabbit,1);
  assert.equal(completed.live.banked.length,1);
  assert.equal(solo.replay(),false,'a duplicate ID must leave the confirmed result untouched');
  assert.strictEqual(solo.view().live.result,firstResult);
  assert.equal(releases,0);
  assert.equal(solo.replay(),true);
  const second=solo.view();
  assert.equal(second.identity.partyId,completed.identity.partyId);
  assert.equal(second.identity.roundId,'second');
  assert.deepEqual(second.live,spawn);
  assert.notStrictEqual(second.live.actors,spawn.actors);
  assert.equal(second.live.result,null);
  assert.equal(releases,1);
  assert.equal(solo.input('rabbit',{type:'interact'},'first'),false);
  assert.deepEqual(solo.tick(60000,{roundId:'first'}),second);
  assert.equal(solo.tick(.25).remainingMs,253,'the replay does not inherit the fractional clock');
  const timeout=solo.tick(253).live.result;
  assert.equal(timeout.status,'timeout');
  assert.deepEqual(timeout.scores,{rabbit:0,farmer:0});
  assert.equal(solo.replay(),false,'an older round ID cannot be reused either');
  assert.strictEqual(solo.view().live.result,timeout);
  assert.equal(solo.replay(),true);
  assert.equal(solo.view().identity.roundId,'third');
  assert.deepEqual(solo.view().live,spawn);
  assert.equal(firstResult.scores.rabbit,1);
  assert.equal(releases,2);
});

test('Replay cannot reopen a cancelled or paused round',()=>{
  const solo=begin(253);
  solo.start();
  solo.pause();
  assert.equal(solo.replay(),false);
  solo.cancel();
  assert.equal(solo.replay(),false);
  assert.equal(solo.view().phase,'cancelled');
  assert.equal(solo.view().live,null);
});
