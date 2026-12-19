import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {HEN_TICK_SECONDS} from '../dist/art-prototype/bots/hen-roundup.mjs';
import {PRACTICE_CARD_STOPS} from '../dist/art-prototype/lobby/ranch-practice.mjs';
import {openCreekPilot,creekGuide} from '../dist/art-prototype/creek-venue/ferry-pilot.mjs';
import {barnStart,boards,paintBoards} from '../dist/field-games/yard-games.js';
import {workScore} from '../dist/field-games/craft.js';
import {hayRelayStart,hayRelayAction,relayView} from '../dist/field-games/hay-relay.js';
import {pullStart,pullPower,pullTick,courseEnd} from '../dist/field-games/tractor.js';
import {feedStart,loads,bays,braceFeed,deliveryAction} from '../dist/field-games/delivery.js';
import {pieStart,pantry,nextIngredient,windowSpot,pieAction} from '../dist/field-games/pie-relay.js';
import {newFerryRound,ferryRoundTick,landings} from '../dist/field-games/ferry.js';
import {armRanchSlalom,openRanchSlalom,plainRanchResults} from '../dist/art-prototype/homestead/plain-results.mjs';
import {makeRace,stepRace,gates} from '../dist/slalom.js';

const place=(state,point)=>{[state.x,state.y]=point;};
const tab=()=>{const data=new Map();return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)};};

// Runnable ranch-linked games only. Catalog previews and independent
// prototype pages are not official playable stops in this demo.
const fixtures={
 coop:['Hen Roundup: a catch out of range is worth zero hens',()=>{
  const session=createShowcaseSession();
  assert.ok(session.enter('solo')&&session.ready('coop',{source:'official'})&&session.start());
  session.action();
  session.tick(HEN_TICK_SECONDS);
  assert.equal(session.view().actionFeedback.state,'miss');
  assert.equal(session.view().round.caught,0);
 }],
 barn:['Barn Painting: the wrong color earns no panel or craftsmanship points',()=>{
  for(const mode of ['timed','craft']){
   const round=barnStart(mode,()=>0);
   round.x=boards[0][0];round.y=1;round.color=(round.stencil[0]+1)%3;
   paintBoards(round);
   assert.equal(round.flaws[0],true);
   assert.equal(round.painted.filter(Boolean).length,0);
   assert.equal(workScore(round.painted,round.flaws),0);
  }
 }],
 hay:['Buck the Hay: an early catch is worth zero stacked bales',()=>{
  const round=hayRelayStart();
  hayRelayAction(round);
  assert.equal(round.phase,'flight');
  assert.equal(relayView(round).canCatch,false);
  hayRelayAction(round);
  assert.match(round.note,/Not yet/);
  assert.equal(round.phase,'flight');
  assert.equal(round.loaded.length,0);
 }],
 pull:['Tractor Pull: holding through wheelspin does not earn a Full Pull',()=>{
  const round=pullStart('standard');
  pullPower(round,true);
  for(let i=0;i<1200&&!round.done;i++)pullTick(round,1/60);
  assert.ok(round.done,'the attempt reached its result');
  assert.equal(round.spin,1);
  assert.ok(round.y<courseEnd,'only the actual distance was credited');
  assert.match(round.note,/tires dug in/);
 }],
 feed:['Feed Store Run: a correct sack at the wrong bay does not fill the order',()=>{
  const round=feedStart(()=>.3),id=round.order[0];
  place(round,loads[id]);if(id===round.heavy)braceFeed(round);deliveryAction(round);
  assert.equal(round.carrying,id,'the miss is a wrong bay, not an empty hand');
  const wrong=bays.find((_,i)=>i!==round.dest[id]);
  place(round,wrong);deliveryAction(round);
  assert.match(round.note,/still safe/);
  assert.equal(round.delivered.length,0);
 }],
 bake:['Pie Cookin’: tossing a wrong ingredient in Order Rush earns no pie or quality',()=>{
  const round=pieStart('rush',()=>0),wrong=(nextIngredient(round)+1)%pantry.length;
  place(round,pantry[wrong]);pieAction(round);assert.equal(round.holding,wrong);
  place(round,windowSpot);pieAction(round);
  assert.match(round.note,/Recipe needs/);
  assert.deepEqual([round.flight,round.step,round.served,round.quality],[null,0,0,0]);
 }],
 pond:['Watermelon Ferry: a spilled melon is excluded from the delivery score',()=>{
  const race=newFerryRound('lanes');
  for(let i=0;i<1200&&!race.done;i++)ferryRoundTick(race,1,1/120);
  assert.equal(race.done,true);
  assert.equal(race.y,landings.finish,'the race reached the landing, not just a spill');
  assert.ok(race.cargo<5);
  assert.match(race.note,new RegExp(race.cargo+' melons delivered$'));
  const creek=openCreekPilot();
  creek.load();creek.load();creek.launch();
  creek.unload();
  assert.equal(creek.view().phase,'crossing');
  assert.equal(creek.view().delivered,0,'a midstream unload earns no delivery');
  for(let i=0;i<600&&creek.view().phase==='crossing';i++)creek.tick(creekGuide(creek.view()),1/60);
  assert.equal(creek.view().phase,'docked');
  assert.equal(creek.view().delivered,0,'docking alone has no score');
 }],
 slalom:['Shopping Cart Slalom: gates missed on the course are excluded from the saved count',()=>{
  const race=makeRace();
  for(let i=0;i<1800&&!race.finished;i++){
   // Cross the first gate inside its flags, then brake toward the left verge.
   const target=race.next===0?gates[0].x:59;
   stepRace(race,1/60,Math.sign(target-race.x),race.next>0);
  }
  assert.ok(race.finished);
  assert.equal(race.next,gates.length);
  assert.equal(race.misses,4,'four gate planes passed outside the flags');
  const session=tab(),storage=tab(),id='wrong-input-slalom';
  assert.ok(armRanchSlalom(id,session));
  assert.equal(openRanchSlalom(id,session,storage)(race,true),'recorded');
  assert.deepEqual(plainRanchResults(storage),['Shopping Cart Slalom: 1 of 5 gates cleared.']);
 }],
};

test('every runnable ranch-linked minigame has a wrong-input scoring fixture',()=>{
 assert.deepEqual(Object.keys(fixtures).sort(),['coop','slalom',...PRACTICE_CARD_STOPS.map(stop=>stop.id)].sort());
});
for(const [label,run] of Object.values(fixtures))test(label,run);
