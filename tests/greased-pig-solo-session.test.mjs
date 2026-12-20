import test from 'node:test';
import assert from 'node:assert/strict';
import {createGreasedPigSoloSession} from '../dist/art-prototype/greased-pig/solo-session.mjs';

import {bindGreasedPigKeyboard} from '../dist/art-prototype/greased-pig/keyboard.mjs';
import {bindGreasedPigTouch} from '../dist/art-prototype/greased-pig/touch-controls.mjs';

test('Ready never runs the round, and one explicit Start mints one ID with the same seats',()=>{
  let minted=0;
  const session=createGreasedPigSoloSession({partyId:'party-1',mintRoundId:()=>`round-${++minted}`,readyMs:250});
  assert.equal(session.start(),false);
  assert.equal(session.input('human',{kind:'grab'}),false);
  assert.equal(session.ready(),true);
  assert.equal(session.ready(),false);
  assert.equal(session.start(),false);
  assert.equal(session.tick(900,{hidden:true}).readyMs,250);
  assert.equal(session.tick(200).readyMs,50);
  const ready=session.tick(90000);
  assert.deepEqual(ready,{phase:'ready',identity:null,remainingMs:null,live:null,readyMs:0});
  assert.equal(minted,0);
  assert.equal(session.start(),true);
  const initial=session.view();
  assert.equal(initial.remainingMs,30000);
  assert.equal(initial.live.now,0);
  assert.deepEqual(initial.identity,{partyId:'party-1',roundId:'round-1',activity:'G02',humanRole:'human'});
  assert.deepEqual(initial.live.seats,{human:'player',farmhand:'bot'});
  assert.equal(session.start(),false);
  assert.equal(session.ready(),false);
  assert.equal(session.input('farmhand',{kind:'grab'}),false);
  assert.equal(minted,1);
  assert.strictEqual(session.view().identity,initial.identity);
});

test('the phase clock reads the simulator, including a partial deadline and hidden ticks',()=>{
  const session=createGreasedPigSoloSession({partyId:'party-2',mintRoundId:()=> 'round-2',readyMs:0,durationMs:241});
  session.ready();assert.ok(session.start());
  const first=session.view();
  assert.equal(session.tick(79).remainingMs,241);
  assert.equal(session.tick(10000,{hidden:true}).remainingMs,241);
  assert.equal(session.tick(1,{direction:[0,-1]}).remainingMs,161);
  assert.notDeepEqual(session.view().live.positions.human,first.live.positions.human);
  const last=session.tick(160);
  assert.equal(last.remainingMs,last.live.remainingMs);
  assert.equal(last.remainingMs,1);
  const done=session.tick(1);
  assert.equal(done.phase,'result');
  assert.equal(done.remainingMs,0);
  assert.equal(done.live.now,241);
  assert.deepEqual(done.live.result,{status:'timeout',reason:'time-limit',
    scores:{human:0,farmhand:0},winner:null,elapsedMs:241});
  assert.equal(session.input('human',{kind:'grab'}),false);
  assert.equal(session.start(),false);
  assert.deepEqual(session.tick(120000),done);
});

test('invalid round identity does not open a simulator',()=>{
  const session=createGreasedPigSoloSession({partyId:'same',mintRoundId:()=> 'same',readyMs:0});
  session.ready();
  assert.equal(session.start(),false);
  assert.equal(session.view().live,null);
});

test('private pause clears both held adapters and freezes one round until a fresh press',()=>{
  const view=new EventTarget(),doc=new EventTarget(),portrait=new EventTarget();
  view.matchMedia=()=>portrait;
  const buttons=Object.fromEntries(['left','right','up','down','grab','shiftLeft','shiftRight'].map(k=>{
    const target=new EventTarget();
    target.setPointerCapture=id=>{target.captured=id;};
    target.hasPointerCapture=id=>target.captured===id;
    return [k,target];
  }));
  let minted=0,clears=0;
  const session=createGreasedPigSoloSession({partyId:'private',readyMs:0,
    mintRoundId:()=>`local-${++minted}`,
    releaseControls:()=>{clears++;keyboard.clear();touch.clear();}
  });
  const keyboard=bindGreasedPigKeyboard(view,session);
  const touch=bindGreasedPigTouch({view,doc,buttons,sim:session});
  const key=(type,repeat=false)=>view.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{code:'ArrowLeft',repeat}));
  const press=(id)=>buttons.right.dispatchEvent(Object.assign(new Event('pointerdown'),{pointerId:id,button:0}));
  assert.equal(session.pause(),false);
  assert.equal(session.resume(),false);
  session.ready();session.start();
  key('keydown');press(1);
  assert.deepEqual(keyboard.direction(),[-1,0]);
  assert.deepEqual(touch.direction(),[1,0]);
  session.tick(80,{direction:keyboard.direction()});
  const before=session.view();
  assert.ok(session.pause());
  assert.deepEqual(keyboard.direction(),[0,0]);
  assert.deepEqual(touch.direction(),[0,0]);
  assert.equal(session.pause(),false);
  assert.equal(session.start(),false);
  assert.equal(session.input('human',{kind:'grab'}),false);
  assert.deepEqual(session.tick(60000,{direction:[1,0]}),{...before,phase:'paused'});

  // Even inputs pressed with the pause screen open cannot leak into play.
  key('keydown');press(2);
  assert.ok(session.resume());
  key('keydown',true); // Old physical key still held.
  assert.deepEqual(keyboard.direction(),[0,0]);
  assert.deepEqual(touch.direction(),[0,0]);
  const neutral=session.tick(80,{direction:touch.direction()});
  assert.strictEqual(neutral.identity,before.identity);
  assert.deepEqual(neutral.live.positions.human,before.live.positions.human);
  assert.equal(neutral.remainingMs,before.remainingMs-80);
  assert.equal(minted,1);
  assert.equal(clears,2);
  key('keyup');key('keydown');
  const moved=session.tick(80,{direction:keyboard.direction()});
  assert.notDeepEqual(moved.live.positions.human,neutral.live.positions.human);
  keyboard.dispose();touch.detach();
});

test('Cancel during a real hold retires the round and emits only one scoreless receipt',()=>{
  const receipts=[];
  let released=0, staleTick, staleShift;
  const session=createGreasedPigSoloSession({partyId:'private',mintRoundId:()=> 'cancel-1',
    random:()=>.25,readyMs:0,releaseControls:()=>{released++;},
    onCancel:receipt=>{
      receipts.push(receipt);
      assert.equal(staleShift(),false);
      assert.equal(staleTick().phase,'cancelled');
      assert.equal(session.cancel(),false);
    }
  });
  assert.equal(session.cancel(),false);
  session.ready();session.start();
  for(let i=0;i<240;i++){
    const {positions:{human},pig}=session.view().live;
    const delta=pig.map((p,j)=>p-human[j]),distance=Math.hypot(...delta);
    if(distance<=.75)break;
    session.tick(80,{direction:delta.map(n=>n/distance)});
  }
  assert.equal(session.input('human',{kind:'grab'}),true);
  const cue=session.view().live.grip.showAt;
  while(session.view().live.now<cue)session.tick(80);
  assert.equal(session.input('human',{kind:'shift',side:'left'}),true);
  const active=session.view();
  assert.equal(active.live.carrier,'human');
  assert.equal(active.live.grip.index,1);
  assert.deepEqual(active.live.catchLedger,[]);
  staleShift=()=>session.input('human',{kind:'shift',side:'left'});
  staleTick=()=>session.tick(60000,{direction:[1,0]});
  assert.equal(session.cancel(),true);
  const cancelled=session.view();
  assert.deepEqual(cancelled,{phase:'cancelled',readyMs:null,identity:active.identity,remainingMs:null,live:null});
  assert.deepEqual(receipts,[{partyId:'private',roundId:'cancel-1',status:'cancelled'}]);
  assert.ok(Object.isFrozen(receipts[0]));
  assert.equal(released,1);
  assert.equal(staleShift(),false);
  assert.deepEqual(staleTick(),cancelled);
  assert.equal(session.resume(),false);
  assert.equal(session.start(),false);
  assert.equal(session.cancel(),false);
  assert.equal(receipts.length,1);
});

test('Cancel after a completed timeout cannot replace that score with a cancellation',()=>{
  const receipts=[];
  const session=createGreasedPigSoloSession({partyId:'private',mintRoundId:()=> 'finished',
    readyMs:0,durationMs:80,onCancel:receipt=>receipts.push(receipt)});
  session.ready();session.start();
  const done=session.tick(80);
  assert.equal(done.live.result.status,'timeout');
  assert.equal(session.cancel(),false);
  assert.strictEqual(session.view().live.result,done.live.result);
  assert.deepEqual(receipts,[]);
});

test('Replay after a confirmed catch is fresh and rejects old round-bound actions',()=>{
  let minted=0,clears=0;
  const game=createGreasedPigSoloSession({partyId:'private',readyMs:0,
    mintRoundId:()=>`run-${++minted}`,random:()=>.25,releaseControls:()=>{clears++;}
  });
  assert.equal(game.replay(),false);
  game.ready();game.start();
  const opening=game.view();
  assert.equal(game.replay(),false);
  for(let i=0;i<240;i++){
    const {positions:{human},pig}=game.view().live;
    const delta=pig.map((p,j)=>p-human[j]),distance=Math.hypot(...delta);
    if(distance<=.75)break;
    game.tick(80,{direction:delta.map(n=>n/distance)});
  }
  assert.ok(game.input('human',{kind:'grab'}));
  while(game.view().live.now<game.view().live.grip.showAt)game.tick(80);
  assert.ok(game.input('human',{kind:'shift',side:'left'}));
  assert.ok(game.input('human',{kind:'shift',side:'left'}));
  const done=game.view(),old=done.identity;
  assert.deepEqual(done.live.result.scores,{human:1,farmhand:0});
  assert.ok(game.replay());
  const replay=game.view();
  assert.equal(replay.identity.roundId,'run-2');
  assert.equal(replay.identity.partyId,opening.identity.partyId);
  assert.deepEqual(replay.live,opening.live);
  assert.equal(game.replay(),false);
  assert.equal(game.input('human',{kind:'shift',side:'left'},old.roundId),false);
  assert.deepEqual(game.tick(60000,{roundId:old.roundId,direction:[1,0]}),replay);
  assert.equal(done.live.result.scores.human,1);
  assert.equal(minted,2);
  assert.equal(clears,1);
});

test('Replay rejects any previously used round ID and preserves the result',()=>{
  const ids=['a','b','a'],game=createGreasedPigSoloSession({partyId:'private',readyMs:0,
    durationMs:80,mintRoundId:()=>ids.shift()});
  game.ready();game.start();
  game.tick(80);
  assert.ok(game.replay());
  const second=game.tick(80);
  assert.equal(second.identity.roundId,'b');
  assert.equal(game.replay(),false);
  assert.strictEqual(game.view().live.result,second.live.result);
  assert.strictEqual(game.view().identity,second.identity);
});
