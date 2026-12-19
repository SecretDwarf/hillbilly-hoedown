import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {HEN_TICK_SECONDS} from '../dist/art-prototype/bots/hen-roundup.mjs';
import {closestHen} from '../dist/art-prototype/lobby/roundup.js';
import {PRACTICE_CARD_STOPS} from '../dist/art-prototype/lobby/ranch-practice.mjs';
import {openCreekPilot,creekGuide} from '../dist/art-prototype/creek-venue/ferry-pilot.mjs';
import {barnStart,barnTick,boards,paintBoards} from '../dist/field-games/yard-games.js';
import {CATCH_OPEN,CATCH_CLOSE,hayRelayStart,hayRelayTick,hayRelayAction} from '../dist/field-games/hay-relay.js';
import {pullStart,pullPower,pullTick,traction,courseEnd} from '../dist/field-games/tractor.js';
import {feedStart,loads,bays,braceFeed,deliveryAction} from '../dist/field-games/delivery.js';
import {pieStart,pantry,nextIngredient,windowSpot,beginAim,releaseAim,pieAction,pieTick} from '../dist/field-games/pie-relay.js';
import {makeRace,stepRace,gates} from '../dist/slalom.js';

const place=(state,point)=>{[state.x,state.y]=point;};
const dt=1/60;
function advanceUntil(ready,advanceSteps,limit,message){
 for(let i=0;i<limit&&!ready();i++)advanceSteps();
 assert.ok(ready(),message);
}

const recoveries={
 coop:['Hen Roundup: the same human seat catches after an out-of-range attempt',()=>{
  let issued=0;
  const session=createShowcaseSession({id:()=>String(++issued)});
  assert.ok(session.enter('solo')&&session.ready('coop',{source:'official'})&&session.start());
  const before=session.view();
  session.action();session.tick(HEN_TICK_SECONDS);
  const miss=session.view();
  assert.equal(miss.actionFeedback.state,'miss');
  advanceUntil(()=>{
   const {round}=session.view();
   return Boolean(closestHen(round,round.actor.position));
  },()=>session.tick(HEN_TICK_SECONDS,[0,1]),60,'the player reached a hen');
  session.action();session.tick(HEN_TICK_SECONDS);
  const caught=session.view();
  assert.equal(caught.phase,'playing');
  assert.equal(caught.humanSeat,before.humanSeat);
  assert.equal(caught.round.owner,'human');
  assert.equal(caught.round.caught,1);
  assert.ok(caught.round.remaining<miss.round.remaining);
  assert.equal(issued,2,'only one party and one round were created');
 }],
 barn:['Barn Painting: correct the very same board without resetting the timer',()=>{
  const round=barnStart('timed',()=>0);
  round.x=boards[0][0];round.y=1;
  paintBoards(round);assert.equal(round.painted[0],true);
  round.x=boards[1][0];
  round.color=(round.stencil[1]+1)%3;
  paintBoards(round);assert.equal(round.flaws[1],true);assert.equal(round.painted[1],false);
  const missedAt=round.elapsed;
  barnTick(round,0,0,.25);
  round.color=round.stencil[1];
  paintBoards(round);assert.deepEqual(round.painted.slice(0,3),[true,true,false]);
  assert.equal(round.elapsed,missedAt+.25);
  assert.equal(round.coat,4,'the first board remained painted and paint use was retained');
 }],
 hay:['Buck the Hay: recover, throw and stack the same dropped bale',()=>{
  const round=hayRelayStart();
  hayRelayAction(round);hayRelayTick(round,CATCH_OPEN);hayRelayAction(round);hayRelayAction(round);
  assert.deepEqual(round.loaded,[0]);
  hayRelayAction(round);
  const [first]=round.held;
  hayRelayTick(round,CATCH_CLOSE+dt);
  assert.equal(round.phase,'dropped');
  assert.equal(round.held.length,0);
  hayRelayAction(round);assert.equal(round.phase,'ready');
  hayRelayAction(round);assert.deepEqual(round.held,[first]);
  hayRelayTick(round,CATCH_OPEN);hayRelayAction(round);hayRelayAction(round);
  assert.deepEqual(round.loaded,[0,1]);
  assert.equal(round.drops,1);
 }],
 pull:['Tractor Pull: ease off and finish the same pull after wheelspin',()=>{
  const round=pullStart('standard');
  pullPower(round,true);
  advanceUntil(()=>round.spin>=.12,()=>pullTick(round,dt),600,'the tires started slipping');
  const slipped={time:round.elapsed,distance:round.y};
  pullPower(round,false);
  advanceUntil(()=>round.spin===0,()=>pullTick(round,dt),90,'easing off restored grip');
  assert.ok(round.y>=slipped.distance&&round.elapsed>slipped.time&&!round.done);
  let held=false;
  advanceUntil(()=>round.done,()=>{
   const {low,high}=traction(round);
   if(round.throttle>high-4)held=false;
   if(round.throttle<low+4)held=true;
   pullPower(round,held);pullTick(round,dt);
  },1500,'the original pull finished');
  assert.equal(round.y,courseEnd);
  assert.match(round.note,/Full pull/);
 }],
 feed:['Feed Store Run: move the same sack from the wrong bay to its assigned bay',()=>{
  const round=feedStart(()=>.3),[first,second]=round.order;
  const collect=id=>{place(round,loads[id]);if(id===round.heavy)braceFeed(round);deliveryAction(round);};
  collect(first);place(round,bays[round.dest[first]]);deliveryAction(round);
  assert.deepEqual(round.delivered,[first]);
  collect(second);
  place(round,bays.find((_,i)=>i!==round.dest[second]));deliveryAction(round);
  assert.equal(round.carrying,second);
  assert.deepEqual(round.delivered,[first]);
  place(round,bays[round.dest[second]]);deliveryAction(round);
  assert.equal(round.carrying,null);
  assert.deepEqual(round.delivered,[first,second]);
 }],
 bake:['Pie Cookin: pick up the same dropped ingredient and serve the original order',()=>{
  const round=pieStart('rush',()=>0);
  const recipe=round.recipe,ingredient=nextIngredient(round);
  place(round,pantry[ingredient]);pieAction(round);
  assert.equal(beginAim(round),true);
  releaseAim(round);assert.equal(round.flight.caught,false);
  pieTick(round,0,0,.5);
  const dropped=round.dropped;
  assert.equal(dropped.kind,ingredient);
  assert.equal(round.recipe,recipe);
  place(round,[dropped.x,dropped.y]);pieAction(round);
  assert.equal(round.dropped,null);assert.equal(round.holding,ingredient);
  place(round,windowSpot);pieAction(round);pieTick(round,0,0,.5);
  assert.equal(round.step,1);
  for(const item of recipe.pattern.slice(1)){
   place(round,pantry[item]);pieAction(round);
   place(round,windowSpot);pieAction(round);pieTick(round,0,0,.5);
  }
  pieTick(round,0,0,1.5);pieAction(round);
  assert.equal(round.served,1);
  assert.equal(round.quality,100);
 }],
 pond:['Watermelon Ferry: net the spilled melon, stay on the same crossing and unload',()=>{
  const pilot=openCreekPilot({mode:'solo',activity:'pond',roundId:'recover-melon'});
  pilot.load();pilot.load();pilot.launch();
  advanceUntil(()=>pilot.view().canRecover,()=>pilot.tick(1,dt),500,'a real spill enabled the rescue net');
  const spilled=pilot.view();
  assert.equal(spilled.cargo,1);
  pilot.recover();
  assert.deepEqual([pilot.view().cargo,pilot.view().recovered,pilot.view().elapsed,pilot.view().delivered],[2,1,spilled.elapsed,0]);
  advanceUntil(()=>pilot.view().phase!=='crossing',()=>pilot.tick(creekGuide(pilot.view()),dt),600,'the original crossing ended');
  assert.equal(pilot.view().phase,'docked');
  assert.deepEqual(pilot.unload(),{mode:'solo',activity:'pond',roundId:'recover-melon',status:'completed',terminal:'far-bank-unload',delivered:2});
 }],
 slalom:['Shopping Cart Slalom: clear the next gate in the same run after missing the first',()=>{
  const race=makeRace();
  advanceUntil(()=>race.next===1,()=>stepRace(race,dt,1,false),900,'the first gate was passed');
  assert.equal(race.misses,1);
  const missedAt=race.elapsed;
  advanceUntil(()=>race.next===2,()=>{
   const delta=gates[1].x-race.x;
   stepRace(race,dt,Math.abs(delta)<3?0:Math.sign(delta),true);
  },900,'the second gate was passed');
  assert.equal(race.misses,1,'the miss remains, but the second gate was cleared');
  assert.equal(race.next-race.misses,1);
  assert.ok(race.elapsed>missedAt&&!race.finished);
 }],
};

test('each runnable ranch-linked game has a recovery fixture',()=>{
 assert.deepEqual(Object.keys(recoveries).sort(),['coop','slalom',...PRACTICE_CARD_STOPS.map(stop=>stop.id)].sort());
});
for(const [label,run] of Object.values(recoveries))test(label,run);
