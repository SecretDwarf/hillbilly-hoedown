import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {acceptHomeTrip,homeProgress,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';
import {recordHomeDeparture,homeTripRoundSource} from '../dist/art-prototype/travel/home-departure.mjs';

for(const [activity,venue] of [['coop','hen-house'],['hay','hay-yard']]){
 test('H09.01: a first eligible '+activity+' trip creates exactly one pending claim',()=>{
  const map=new Map(),writes=[],outcomes=[],proofs=[];
  const storage={getItem:key=>map.get(key)??null,setItem(key,raw){writes.push(key);map.set(key,raw);}};
  const tab=new Map();
  const sessionStorage={getItem:key=>tab.get(key)??null,setItem:(key,value)=>tab.set(key,value)};
  const departure='h0901-trip-'+activity;
  assert.equal(recordHomeDeparture(departure,venue,{x:4,y:.55,angle:0},sessionStorage),true);
  const source=homeTripRoundSource(departure,venue,sessionStorage);
  assert.equal(source,'official');

  let id=0;
  const session=createShowcaseSession({id:()=>String(++id),onSoloComplete:proof=>{
   proofs.push(proof);
   outcomes.push(acceptHomeTrip(proof,storage));
  }});
  assert.equal(pendingHomeSquares(homeProgress(storage)),0);
  assert.ok(session.enter('solo')&&session.ready(activity,{source})&&session.start());
  if(activity==='coop'){
   for(let i=0;i<60&&!session.view().round.caught;i++){
    session.action();session.tick(1/60,[0,1]);
   }
   assert.ok(session.view().round.caught>=1);
  }
  assert.equal(pendingHomeSquares(homeProgress(storage)),0);
  assert.deepEqual(writes,[]);
  for(let i=0;i<4200&&session.view().phase==='playing';i++){
   const round=session.view().round;
   if(activity==='hay'&&round.owner==='human'&&(round.phase!=='flight'||round.canCatch))session.action();
   session.tick(1/60);
  }
  const {phase,terminal}=session.view();
  assert.equal(phase,'result');
  assert.equal(terminal.status,'completed');
  if(activity==='hay'){
   assert.equal(terminal.stacked,12);
   assert.equal(proofs[0].confirmedCounts.hayStacked,6);
  }else assert.equal(proofs[0].confirmedCounts.henCaught,1);
  assert.deepEqual(outcomes,['earned']);
  const progress=homeProgress(storage);
  assert.equal(progress[activity==='coop'?'henRound':'hayRound'],terminal.roundId);
  assert.equal(pendingHomeSquares(progress),1);
  assert.deepEqual(progress.claims,[]);
  assert.equal(storage.getItem(OWNED_TILES_KEY),null);
  assert.deepEqual(writes,['hillbilly:home-trip:v1']);
 });
}
