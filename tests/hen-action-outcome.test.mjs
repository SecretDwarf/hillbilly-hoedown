import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {HEN_TICK_SECONDS} from '../dist/art-prototype/bots/hen-roundup.mjs';
import {closestHen} from '../dist/art-prototype/lobby/roundup.js';

test('T01.03: feedback comes from a resolved human miss or catch and resets for a replay',()=>{
 let id=0;
 const session=createShowcaseSession({id:()=>String(++id)});
 assert.ok(session.enter('solo')&&session.ready('coop',{source:'official'})&&session.start());
 assert.equal(session.view().henOutcome,null);
 session.action();
 assert.equal(session.view().henOutcome,null,'a queued press is not an outcome');
 session.tick(HEN_TICK_SECONDS);
 assert.equal(session.view().henOutcome,'miss');
 assert.equal(session.view().round.caught,0);
 for(let i=0;i<60&&!closestHen(session.view().round,session.view().round.actor.position);i++){
  session.tick(HEN_TICK_SECONDS,[0,1]);
 }
 assert.ok(closestHen(session.view().round,session.view().round.actor.position));
 assert.equal(session.view().henOutcome,'miss','being in range does not announce success');
 session.action();
 session.tick(HEN_TICK_SECONDS);
 assert.equal(session.view().henOutcome,'success');
 assert.equal(session.view().round.caught,1);
 for(let i=0;i<650&&session.view().phase==='playing';i++){
  session.tick(.1);
  if(session.view().round.owner==='bot')assert.equal(session.view().henOutcome,null);
 }
 assert.equal(session.view().phase,'result');
 assert.equal(session.view().henOutcome,null);
 assert.ok(session.start());
 assert.equal(session.view().henOutcome,null);
 session.menu();
 assert.ok(session.enter('watch')&&session.ready('coop')&&session.start());
 for(let i=0;i<80;i++){
  session.tick(HEN_TICK_SECONDS);
  assert.equal(session.view().henOutcome,null,'bot attempts do not generate player feedback');
 }
});
