import test from 'node:test';
import assert from 'node:assert/strict';
import {HEN_TICK_SECONDS} from '../dist/art-prototype/bots/hen-roundup.mjs';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';

function start(mode){
 let next=0;
 const s=createShowcaseSession({id:()=>String(++next)});
 assert.equal(s.view().phase,'menu');assert.equal(s.start(),false);
 assert.equal(s.enter(mode),true);
 assert.equal(s.view().phase,mode==='watch'?'flyover':'ranch');
 assert.equal(s.ready(),true);assert.equal(s.start(),true);
 return s;
}
function finish(s){
 for(let i=0;i<650&&s.view().phase==='playing';i++)s.tick(.1);
 assert.equal(s.view().phase,'result');
}
test('live watch produces real engine results without adding a solo score',()=>{
 const s=start('watch');finish(s);
 assert.deepEqual(s.view().terminal.scores,{red:6,blue:6});
 assert.equal(s.view().recorded,0);
 s.back();assert.equal(s.view().phase,'flyover');
});
test('single human keeps their turn, can pause or cancel, and replay gets a fresh ID',()=>{
 const s=start('solo');assert.equal(s.view().round.owner,'human');
 const time=s.view().round.remaining;
 s.pause();s.tick(.1);assert.equal(s.view().round.remaining,time);
 s.pause();s.tick(.1);assert.ok(s.view().round.remaining<time);
 s.back();assert.equal(s.view().phase,'ranch');assert.equal(s.view().recorded,0);
 s.ready();s.start();finish(s);
 const one=s.view().terminal.roundId;assert.equal(s.view().recorded,1);
 s.start();finish(s);
 assert.notEqual(s.view().terminal.roundId,one);assert.equal(s.view().recorded,2);
 s.back();assert.equal(s.view().phase,'ranch');
 s.menu();assert.equal(s.view().phase,'menu');
});

test('Hay uses the same menu phases, counts actual results and leaves Hen independent',()=>{
 let seq=0;const s=createShowcaseSession({id:()=>String(++seq)});
 s.enter('watch');assert.equal(s.ready('pond'),false);s.ready('hay');s.start();finish(s);
 assert.equal(s.view().activity,'hay');assert.equal(s.view().terminal.stacked,12);assert.equal(s.view().recorded,0);
 s.menu();s.enter('solo');s.ready('hay');s.start();finish(s);
 assert.equal(s.view().terminal.status,'timeout');assert.equal(s.view().terminal.stacked,0);assert.equal(s.view().recorded,1);
 s.back();s.ready('coop');s.start();assert.equal(s.view().round.team,'red');s.back();
 assert.equal(s.view().recorded,1);assert.equal(s.view().phase,'ranch');
});

test('Hen and Hay pause freezes the engine and preserves partial steps across resume',()=>{
 const step=HEN_TICK_SECONDS;
 for(const activity of ['coop','hay']){
  const boot=()=>{
   let serial=0;
   const s=createShowcaseSession({id:()=>String(++serial)});
   s.enter('solo');s.ready(activity);s.start();
   return s;
  };
  const uninterrupted=boot(), interrupted=boot();
  for(const s of [uninterrupted,interrupted]){
   s.tick(step);
   s.tick(step*.75);
  }
  const before=interrupted.view().round;
  assert.equal(interrupted.pause(),true);
  for(let i=0;i<100;i++)interrupted.tick(.12,[1,0]);
  assert.deepEqual(interrupted.view().round,before,activity+' advanced while paused');
  assert.equal(interrupted.pause(),false);
  assert.deepEqual(interrupted.view().round,before,activity+' jumped on resume');
  for(const s of [uninterrupted,interrupted])s.tick(step*.35);
  assert.ok(interrupted.view().round.remaining<before.remaining,activity+' lost its partial step');
  assert.deepEqual(interrupted.view().round,uninterrupted.view().round,activity+' diverged after resuming');
 }
});

test('clearing hidden-tab input drops queued Hay action but accepts a fresh action',()=>{
 const s=createShowcaseSession();
 s.enter('solo');s.ready('hay');s.start();
 const phase=s.view().round.phase;
 s.action();
 s.clearInput();
 s.tick(HEN_TICK_SECONDS);
 assert.equal(s.view().round.phase,phase);
 assert.equal(s.view().actionFeedback,null);
 s.action();s.tick(HEN_TICK_SECONDS);
 assert.equal(s.view().round.phase,'flight');
});
