import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {createHayRound} from '../dist/art-prototype/bots/hay-relay.mjs';
import {acceptHomeTrip,homeProgress,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';
import {recordHomeDeparture,homeTripRoundSource,cancelledHomeReturnHref,takeCompletedHomeDeparture,takeHomeReturnDeparture} from '../dist/art-prototype/travel/home-departure.mjs';

function memory(){
 const data=new Map(),writes=[];
 return {data,writes,getItem:key=>data.get(key)??null,setItem(key,value){writes.push(key);data.set(key,value);},removeItem:key=>data.delete(key)};
}
test('H12.02: leaving an official Hay trip restores home without recording completion',()=>{
 const tab=memory(),local=memory(),terminals=[],proofs=[];
 const departure='h1202-cancel-hay',venue='hay-yard',pose={x:4.5,y:.6,angle:.75};
 const target={scene:'home',anchor:'noticeboard'};
 // Preserve a separate, earlier reward while testing a later cancellation.
 assert.equal(acceptHomeTrip({source:'official',mode:'solo',activity:'coop',humanCatches:1,
  event:{status:'completed',roundId:'earlier-hen',result:{complete:true}}},local),'earned');
 const initial=[...local.data];
 local.writes.length=0;
 assert.ok(recordHomeDeparture(departure,venue,pose,tab));
 const source=homeTripRoundSource(departure,venue,tab);
 assert.equal(source,'official');
 let id=0;
 const s=createShowcaseSession({
  id:()=>String(++id),
  makeRound:(activity,{onTerminal,...opts})=>{
   assert.equal(activity,'hay');
   return createHayRound({...opts,onTerminal:(event,actor)=>{
    terminals.push(event);onTerminal(event,actor);
   }});
  },
  onSoloComplete:proof=>{proofs.push(proof);acceptHomeTrip(proof,local);}
 });
 assert.ok(s.enter('solo')&&s.ready('hay',{source})&&s.start());
 for(let i=0;i<2701&&s.view().phase==='playing'&&s.view().round.stacked<7;i++){
  const f=s.view().round;
  if(f.owner==='human'&&(f.phase!=='flight'||f.canCatch))s.action();
  s.tick(1/60);
 }
 assert.equal(s.view().phase,'playing');
 assert.equal(s.view().round.stacked,7);
 assert.equal(s.pause(),true);
 s.menu();
 assert.equal(s.view().phase,'menu');
 assert.equal(s.view().terminal,null);
 assert.equal(s.view().recorded,0);
 assert.deepEqual(terminals.map(event=>event.status),['cancelled']);
 assert.deepEqual(proofs,[]);

 const href=cancelledHomeReturnHref(target,departure,venue,tab);
 assert.match(href,/returnTrip=h1202-cancel-hay/);
 assert.equal(homeTripRoundSource(departure,venue,tab),'practice');
 assert.equal(takeCompletedHomeDeparture(departure,venue,tab),null);
 assert.deepEqual(takeHomeReturnDeparture(departure,venue,tab),pose);
 assert.equal(takeHomeReturnDeparture(departure,venue,tab),null);
 s.tick(.1);
 const after=homeProgress(local);
 assert.equal(after.henRound,'earlier-hen');
 assert.equal(after.hayRound,null);
 assert.equal(after.hayBales,0);
 assert.equal(pendingHomeSquares(after),1);
 assert.deepEqual([...local.data],initial);
 assert.deepEqual(local.writes,[]);
});
