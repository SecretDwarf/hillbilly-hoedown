import test from 'node:test';
import assert from 'node:assert/strict';
import {catchWindow,createCatchCue} from '../dist/art-prototype/showcase/catch-cue.mjs';
import {createHayRound,HAY_TICK_SECONDS} from '../dist/art-prototype/bots/hay-relay.mjs';

test('the catch cue follows real Hay timing and fires once across renders and pause',()=>{
 const game=createHayRound({partyId:'p',roundId:'r',humanSeat:2,seed:17,onTerminal:()=>{}});
 let pings=0;
 const cue=createCatchCue(()=>pings++);
 const view=()=>({phase:'playing',mode:'solo',activity:'hay',round:game.view()});
 for(let i=0;i<120&&game.view().phase!=='flight';i++)game.tick();
 assert.equal(game.view().phase,'flight');
 assert.ok(game.view().flight<HAY_TICK_SECONDS*2);
 assert.equal(cue(view()),false);
 for(let i=0;i<120&&!game.view().canCatch;i++)game.tick();
 assert.equal(cue(view()),true);
 assert.equal(cue(view()),true);
 assert.equal(cue({...view(),paused:true}),false);
 assert.equal(cue(view()),true);
 assert.equal(pings,1);
 game.tick({action:true});
 assert.equal(game.view().phase,'carrying');
 assert.equal(cue(view()),false);
});

test('muted Hen eligibility is identical and farmhands never trigger the player cue',()=>{
 let pings=0;
 const cue=createCatchCue(()=>pings++);
 const snapshot={phase:'playing',mode:'solo',activity:'coop',round:{
  phase:'playing',owner:'human',actor:{position:[0,0]},hens:[{x:1.1,y:0,caught:false}]
 }};
 assert.equal(cue(snapshot,{sound:false}),true);
 assert.equal(pings,0);
 assert.equal(catchWindow({...snapshot,mode:'watch'}),false);
 assert.equal(catchWindow({...snapshot,round:{...snapshot.round,owner:'bot'}}),false);
 snapshot.round.hens[0].x=1.101;
 assert.equal(cue(snapshot),false);
 snapshot.round.hens[0].x=1.0;
 assert.equal(cue(snapshot),true);
 assert.equal(pings,1);
});
