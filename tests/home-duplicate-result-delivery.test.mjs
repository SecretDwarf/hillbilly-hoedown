import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {createHayRound} from '../dist/art-prototype/bots/hay-relay.mjs';
import {acceptHomeTrip,claimHomeSquare,homeProgress,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';
import {recordHomeDeparture,homeTripRoundSource,completedHomeReturnHref,takeHomeReturnDeparture} from '../dist/art-prototype/travel/home-departure.mjs';

function memory(entries=[]){
 const data=new Map(entries),writes=[];
 return {data,writes,getItem:key=>data.get(key)??null,setItem(key,value){writes.push(key);data.set(key,value);},removeItem:key=>data.delete(key)};
}
test('H12.01: duplicate terminal delivery and a late retry apply one official receipt',()=>{
 const tab=memory(),storage=memory(),outcomes=[],receipts=[];
 const pose={x:2,y:.85,angle:-.4},departure='h1201-hay-trip',venue='hay-yard';
 const target={scene:'home',anchor:'noticeboard'};
 assert.ok(recordHomeDeparture(departure,venue,pose,tab));
 let id=0,deliveries=0,returnHref;
 const session=createShowcaseSession({
  id:()=>String(++id),
  makeRound:(activity,{onTerminal,...options})=>{
   assert.equal(activity,'hay');
   return createHayRound({...options,onTerminal:(event,actor)=>{
    onTerminal(event,actor);deliveries++;
    onTerminal(event,actor);deliveries++;
   }});
  },
  onSoloComplete:proof=>{
   receipts.push(proof);
   outcomes.push(acceptHomeTrip(proof,storage));
   returnHref=completedHomeReturnHref(target,departure,venue,tab);
  }
 });
 const source=homeTripRoundSource(departure,venue,tab);
 assert.equal(source,'official');
 assert.ok(session.enter('solo')&&session.ready('hay',{source})&&session.start());
 for(let i=0;i<2701&&session.view().phase==='playing';i++){
  const f=session.view().round;
  if(f.owner==='human'&&(f.phase!=='flight'||f.canCatch))session.action();
  session.tick(1/60);
 }
 assert.equal(deliveries,2);
 assert.equal(session.view().terminal.stacked,12);
 assert.equal(session.view().recorded,1);
 assert.deepEqual(outcomes,['earned']);
 assert.equal(receipts.length,1);
 assert.match(returnHref,/returnTrip=h1201-hay-trip/);
 assert.deepEqual(takeHomeReturnDeparture(departure,venue,tab),pose);
 assert.equal(takeHomeReturnDeparture(departure,venue,tab),null);
 assert.equal(pendingHomeSquares(homeProgress(storage)),1);
 assert.deepEqual(storage.writes,['hillbilly:home-trip:v1']);

 const reopened=memory(storage.data);
 assert.equal(claimHomeSquare('east',reopened),'claimed');
 const before=[...reopened.data];
 // A late delivery reaches the persistence boundary after the first claim was spent.
 assert.equal(acceptHomeTrip(JSON.parse(JSON.stringify(receipts[0])),reopened),'already-earned');
 assert.deepEqual([...reopened.data],before);
 const saved=homeProgress(reopened);
 assert.equal(saved.hayRound,session.view().terminal.roundId);
 assert.deepEqual(saved.claims,['east']);
 assert.equal(pendingHomeSquares(saved),0);
 assert.deepEqual(reopened.writes,[OWNED_TILES_KEY]);
});
