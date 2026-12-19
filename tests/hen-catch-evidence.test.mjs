import test from 'node:test';
import assert from 'node:assert/strict';
import {createHenRound,HEN_TICK_SECONDS} from '../dist/art-prototype/bots/hen-roundup.mjs';
import {closestHen} from '../dist/art-prototype/lobby/roundup.js';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';

test('R05.01: moving hens into catch range emits evidence only on a successful human catch',()=>{
 function play(catchHen){
  let id=0;
  const proofs=[],personal=[];
  const session=createShowcaseSession({
   id:()=>String(++id),
   onSoloComplete:proof=>proofs.push(proof),
   makeRound:(activity,opts)=>{
    assert.equal(activity,'coop');
    const driver=createHenRound(opts);
    return {...driver,tick(input){
     const frame=driver.tick(input);
     if(driver.lastActionOwner()==='human'&&driver.lastConfirmedAction())personal.push(driver.lastConfirmedAction());
     return frame;
    }};
   }
  });
  assert.ok(session.enter('solo')&&session.ready('coop',{source:'official'})&&session.start());
  const initial=session.view().round;
  let nearest;
  for(let i=0;i<60&&!nearest;i++){
   session.tick(HEN_TICK_SECONDS,[0,1]);
   const round=session.view().round;
   nearest=closestHen(round,round.actor.position);
  }
  assert.ok(nearest,'player approached a catchable hen');
  const approached=session.view().round;
  const original=initial.hens.find(h=>h.id===nearest.id);
  assert.notDeepEqual(approached.actor.position,initial.actor.position);
  assert.notDeepEqual([nearest.x,nearest.y],[original.x,original.y]);
  assert.equal(approached.caught,0);
  assert.deepEqual(personal,[]);

  if(catchHen)session.action();
  session.tick(HEN_TICK_SECONDS);
  assert.equal(session.view().round.caught,catchHen?1:0);
  assert.deepEqual(personal,catchHen?['hen-catch']:[]);
  for(let i=0;i<700&&session.view().phase==='playing';i++)session.tick(.1);
  assert.equal(session.view().phase,'result');
  assert.equal(proofs.length,1);
  assert.equal(proofs[0].event.status,'completed');
  assert.ok(proofs[0].event.scores.blue>0,'farmhand also scored');
  assert.equal(proofs[0].confirmedCounts.henCaught,catchHen?1:0);
  assert.equal(proofs[0].humanCatches,catchHen?1:0);
  return {position:approached.actor.position,hens:approached.hens};
 }
 assert.deepEqual(play(false),play(true),'both runs used the same movement and herding before the catch');
});
