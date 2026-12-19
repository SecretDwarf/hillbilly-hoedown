import test from 'node:test';
import assert from 'node:assert/strict';
import {createFoxSoloSession} from '../dist/art-prototype/fox-hen-house/solo-session.mjs';
import {venue} from '../dist/art-prototype/fox-hen-house/venue.mjs';

test('Ready reserves the selected role but starts no clock or engine before explicit Start',()=>{
  let minted=0;
  const session=createFoxSoloSession({partyId:'party',mintRoundId:()=>`round-${++minted}`});
  assert.equal(session.start(),false);
  assert.equal(session.ready('guest'),false);
  assert.equal(session.ready('fox'),true);
  assert.equal(session.ready('defender'),false);
  assert.equal(session.start(),false);
  assert.equal(session.keyboard({code:'KeyW'}),false);
  assert.equal(session.tick(3000,{hidden:true}).readyMs,3000);
  assert.equal(session.tick(2999).readyMs,1);
  assert.equal(session.tick(1).readyMs,0);
  assert.equal(session.tick(9000).live,null);
  assert.equal(minted,0);

  assert.equal(session.start(),true);
  assert.equal(session.start(),false);
  assert.equal(minted,1);
  const opening=session.view();
  assert.deepEqual(opening.identity,{partyId:'party',roundId:'round-1',activity:'G01',humanRole:'fox'});
  assert.deepEqual(opening.live.seats,[{role:'fox',owner:'human'},{role:'defender',owner:'bot'}]);
  assert.deepEqual(opening.live.positions.fox,venue.seats.fox.position);
  assert.equal(opening.remainingMs,30000);
  assert.equal(opening.readyMs,null);
  assert.equal(session.keyboard({code:'KeyD'}),true);
  assert.notDeepEqual(session.view().live.positions.fox,opening.live.positions.fox);
});

test('one clock drives time, result and input cutoff, including an exact partial final tick',()=>{
  const solo=createFoxSoloSession({partyId:'party',mintRoundId:()=> 'round-2',durationMs:250,readyMs:0});
  assert.equal(solo.ready(),true);
  assert.equal(solo.start(),true);
  assert.equal(solo.tick(99).remainingMs,250);
  assert.equal(solo.tick(1).remainingMs,150);
  assert.equal(solo.tick(100,{hidden:true}).remainingMs,150);
  assert.equal(solo.tick(100).remainingMs,50);
  const terminal=solo.tick(50);
  assert.equal(terminal.phase,'result');
  assert.equal(terminal.remainingMs,0);
  assert.deepEqual(terminal.live.round.result,{status:'timeout',scores:{saved:0,stolen:0}});
  assert.strictEqual(terminal.identity,solo.view().identity);
  assert.equal(solo.interact(),false);
  assert.equal(solo.start(),false);
  assert.deepEqual(solo.tick(1000),terminal);
});
