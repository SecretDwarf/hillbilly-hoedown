import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {WATCH_LEAD_IN_SECONDS} from '../dist/art-prototype/showcase/showcase-shot.mjs';
import {beginWatchRound} from '../dist/art-prototype/showcase/watch-intro.mjs';
import {ROUNDUP_SPAWN} from '../dist/art-prototype/lobby/roundup.js';

const make=()=>{let id=0;return createShowcaseSession({id:()=>String(++id)});};
for(const activity of ['coop','hay']){
 test('skipping the '+activity+' intro hands off to the exact normal Watch spawn',()=>{
  const natural=make(),skipped=make();
  for(const session of [natural,skipped])assert.ok(session.enter('watch'));
  assert.ok(beginWatchRound(natural,activity,WATCH_LEAD_IN_SECONDS));
  assert.ok(beginWatchRound(skipped,activity,0));
  const kickoff=skipped.view();
  assert.equal(kickoff.phase,'playing');
  assert.equal(kickoff.activity,activity);
  assert.equal(kickoff.humanSeat,null);
  if(activity==='coop')assert.deepEqual(kickoff.round.actor.position,ROUNDUP_SPAWN);
  assert.deepEqual(kickoff,natural.view());
  assert.equal(beginWatchRound(skipped,activity,0),false);
  assert.deepEqual(skipped.view(),kickoff);
 });
}
test('Skip is unavailable on the idle flyover, menu and Solo ready screen',()=>{
 const session=make();
 assert.equal(beginWatchRound(session,'coop',0),false);
 assert.ok(session.enter('watch'));
 assert.equal(beginWatchRound(session,'coop',-3),false);
 assert.equal(session.view().round,null);
 session.menu();
 assert.ok(session.enter('solo'));
 assert.ok(session.ready('hay'));
 const ready=session.view();
 assert.equal(beginWatchRound(session,'hay',0),false);
 assert.deepEqual(session.view(),ready);
});
