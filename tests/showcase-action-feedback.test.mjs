import test from 'node:test';
import assert from 'node:assert/strict';
import {createHayRound,HAY_TICK_SECONDS} from '../dist/art-prototype/bots/hay-relay.mjs';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';

test('T02.02: Hay feedback captures actual early catch rejection and subsequent success',()=>{
 const driver=createHayRound({partyId:'p',roundId:'r',humanSeat:2,onTerminal:()=>{}});
 for(let i=0;i<120&&driver.view().phase==='ready';i++)driver.tick();
 assert.equal(driver.view().phase,'flight');
 assert.equal(driver.lastActionOutcome(),null,'farmhand toss is not human feedback');
 driver.tick({action:true});
 assert.deepEqual(driver.lastActionOutcome(),{state:'miss',message:'Not yet. Watch the catch marker.'});
 assert.equal(driver.view().phase,'flight');
 assert.equal(driver.view().stacked,0);
 for(let i=0;i<120&&!driver.view().canCatch;i++)driver.tick();
 assert.ok(driver.view().canCatch);
 assert.equal(driver.lastActionOutcome(),null,'opening the window does not produce success');
 driver.tick({action:true});
 assert.equal(driver.view().phase,'carrying');
 assert.equal(driver.lastActionOutcome().state,'success');
 assert.match(driver.lastActionOutcome().message,/^Caught!/);
});

test('T02.02: the Showcase exposes the same engine feedback regardless of input presentation',()=>{
 let id=0;
 const session=createShowcaseSession({id:()=>String(++id)});
 assert.ok(session.enter('solo')&&session.ready('hay')&&session.start());
 session.action();
 assert.equal(session.view().actionFeedback,null);
 session.tick(HAY_TICK_SECONDS);
 assert.deepEqual(session.view().actionFeedback,{state:'success',message:'Bale incoming. Wait for CATCH NOW.'});
 assert.equal(session.view().round.phase,'flight');
 session.pause();
 assert.equal(session.view().actionFeedback,null);
 session.menu();
 assert.ok(session.enter('watch')&&session.ready('hay')&&session.start());
 for(let i=0;i<90;i++)session.tick(HAY_TICK_SECONDS);
 assert.equal(session.view().actionFeedback,null);
});
