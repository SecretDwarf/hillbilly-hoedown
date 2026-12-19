import test from 'node:test';
import assert from 'node:assert/strict';
import {createHayRound} from '../dist/art-prototype/bots/hay-relay.mjs';
import {createShowcaseSession,showcaseTerminalStatus} from '../dist/art-prototype/showcase/session.mjs';

test('R02.01 admits exactly the three terminal codes, without accepting lookalikes',()=>{
 for(const status of ['completed','timeout','cancelled'])assert.equal(showcaseTerminalStatus({status}),status);
 for(const status of ['running','complete','timed-out','canceled','TIMEOUT','',null,undefined,0,true,['completed']]){
  assert.equal(showcaseTerminalStatus({status}),null);
 }
 assert.equal(showcaseTerminalStatus(null),null);
});

test('live rounds distinguish a completed result, a timed-out result, and cancellation',()=>{
 let id=0;
 const proofs=[];
 const s=createShowcaseSession({id:()=>String(++id),onSoloComplete:proof=>proofs.push(proof)});
 s.enter('solo');s.ready('hay');s.start();
 for(let i=0;i<2701&&s.view().phase==='playing';i++){
  const round=s.view().round;
  if(round.owner==='human'&&(round.phase!=='flight'||round.canCatch))s.action();
  s.tick(1/60);
 }
 assert.equal(s.view().phase,'result');
 assert.equal(showcaseTerminalStatus(s.view().terminal),'completed');
 assert.equal(s.view().terminal.stacked,12);
 s.start();
 for(let i=0;i<2701&&s.view().phase==='playing';i++)s.tick(1/60);
 assert.equal(s.view().phase,'result');
 assert.equal(showcaseTerminalStatus(s.view().terminal),'timeout');
 assert.equal(s.view().terminal.stacked,0);
 s.start();s.back();
 assert.equal(s.view().phase,'ranch');
 assert.equal(s.view().terminal,null);
 assert.deepEqual(proofs.map(proof=>showcaseTerminalStatus(proof.event)),['completed','timeout']);
 assert.equal(s.view().recorded,2);

 let terminal;
 const driver=createHayRound({partyId:'p',roundId:'r',onTerminal:event=>{terminal=event;}});
 driver.cancel();
 assert.equal(showcaseTerminalStatus(terminal),'cancelled');
 assert.equal(Object.hasOwn(terminal,'stacked'),false);
});
