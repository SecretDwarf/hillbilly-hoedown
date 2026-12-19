import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {WATCH_LEAD_IN_SECONDS} from '../dist/art-prototype/showcase/showcase-shot.mjs';
import {beginWatchRound} from '../dist/art-prototype/showcase/watch-intro.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';

function trackedSession(){
 let nextId=0;
 const progress=new Map([
  [OWNED_TILES_KEY,JSON.stringify({version:1,claims:['west']})],
  ['hillbilly:home-trip:v1',JSON.stringify({version:1,henRound:'prior-official',claimed:'west'})]
 ]);
 const initial=[...progress];
 const markers=[];
 const session=createShowcaseSession({
  id:()=>String(++nextId),
  onSoloComplete:receipt=>{
   markers.push(receipt);
   progress.set('hillbilly:home-trip:v1',JSON.stringify(receipt));
  }
 });
 return {session,assertUntouched(){
  assert.deepEqual(markers,[]);
  assert.deepEqual([...progress],initial);
 }};
}

for(const games of [['coop','hay'],['hay','coop']]){
 test('Skip preserves timers, scores and home markers through '+games.join(' then '),()=>{
  const natural=trackedSession(),fast=trackedSession();
  const seats=[natural.session,fast.session];
  for(const s of seats)assert.ok(s.enter('watch'));
  for(const activity of games){
   assert.equal(beginWatchRound(fast.session,activity,-3),false,'idle flyover cannot be skipped into a round');
   assert.ok(beginWatchRound(natural.session,activity,WATCH_LEAD_IN_SECONDS));
   assert.ok(beginWatchRound(fast.session,activity,0));
   const start=fast.session.view();
   assert.deepEqual(start,natural.session.view());
   assert.equal(start.recorded,0);
   assert.ok(start.round.remaining>0);
   for(let frame=0;frame<700&&fast.session.view().phase==='playing';frame++){
    const before=fast.session.view();
    assert.equal(beginWatchRound(fast.session,activity,0),false,'repeat Skip must not restart the active round');
    assert.deepEqual(fast.session.view(),before);
    for(const s of seats)s.tick(.1);
    assert.deepEqual(fast.session.view(),natural.session.view());
   }
   const result=fast.session.view();
   assert.equal(result.phase,'result');
   assert.equal(result.terminal.status,'completed');
   assert.equal(result.recorded,0);
   assert.equal(beginWatchRound(fast.session,activity,0),false,'Skip after finish cannot emit a result');
   assert.deepEqual(fast.session.view(),result);
   for(const s of seats)s.back();
   assert.deepEqual(fast.session.view(),natural.session.view());
   assert.equal(beginWatchRound(fast.session,activity,-3),false);
   assert.equal(fast.session.view().round,null);
  }
  for(const r of [natural,fast])r.assertUntouched();
 });
}
