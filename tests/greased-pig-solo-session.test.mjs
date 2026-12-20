import test from 'node:test';
import assert from 'node:assert/strict';
import {createGreasedPigSoloSession} from '../dist/art-prototype/greased-pig/solo-session.mjs';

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
