import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {recordHomeDeparture,homeTripRoundSource,completedHomeReturnHref,cancelledHomeReturnHref} from '../dist/art-prototype/travel/home-departure.mjs';
import {acceptHomeTrip,pendingHomeSquares,homeProgress} from '../dist/art-prototype/homestead/progress.mjs';

function memory(){
 const map=new Map();
 return {map,getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};
}
const id='departure-123', venue='hen-house', pose={x:0,y:1,angle:0};
const target={scene:'home',anchor:'noticeboard'};

test('only a matching pending My Ranch departure labels the trip official',()=>{
 const tab=memory();
 assert.equal(homeTripRoundSource(id,venue,tab),'practice');
 assert.ok(recordHomeDeparture(id,venue,pose,tab));
 assert.equal(homeTripRoundSource(id,venue,tab),'official');
 assert.equal(homeTripRoundSource(id,'hay-yard',tab),'practice');
 assert.equal(homeTripRoundSource('unmatched-123',venue,tab),'practice');
 completedHomeReturnHref(target,id,venue,tab);
 assert.equal(homeTripRoundSource(id,venue,tab),'practice');
 assert.ok(recordHomeDeparture('departure-456',venue,pose,tab));
 cancelledHomeReturnHref(target,'departure-456',venue,tab);
 assert.equal(homeTripRoundSource('departure-456',venue,tab),'practice');
});

test('real practice, custom and replay finishes cannot award official land',()=>{
 let serial=0;
 const local=memory(),proofs=[];
 const s=createShowcaseSession({id:()=>String(++serial),onSoloComplete:proof=>proofs.push(proof)});
 assert.ok(s.enter('solo'));
 function finish(){
  for(let i=0;i<60&&!s.view().round.caught;i++){s.action();s.tick(1/60,[0,1]);}
  assert.ok(s.view().round.caught);
  for(let i=0;i<650&&s.view().phase==='playing';i++)s.tick(.1);
  assert.equal(s.view().phase,'result');
  return proofs.at(-1);
 }
 for(const source of [undefined,'custom','unrecognized','official']){
  assert.ok(s.ready('coop',{source})&&s.start());
  const proof=finish();
  const expected=source==='official'||source==='custom'?source:'practice';
  assert.equal(proof.source,expected);
  assert.equal(acceptHomeTrip(proof,local),expected==='official'?'earned':'ineligible');
  s.back();
 }
 const official=proofs.at(-1);
 const fresh=memory();
 assert.equal(acceptHomeTrip({...official,source:undefined},fresh),'ineligible');
 assert.equal(fresh.map.size,0);
 assert.equal(pendingHomeSquares(homeProgress(local)),1);

 const tab=memory();
 assert.ok(recordHomeDeparture(id,venue,pose,tab));
 assert.ok(s.ready('coop',{source:homeTripRoundSource(id,venue,tab)})&&s.start());
 assert.equal(finish().source,'official');
 assert.ok(s.start());
 assert.equal(finish().source,'practice');
 assert.equal(acceptHomeTrip(proofs.at(-1),fresh),'ineligible');
 assert.equal(fresh.map.size,0);
});
