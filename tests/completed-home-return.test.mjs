
import test from 'node:test';
import assert from 'node:assert/strict';
import {recordHomeDeparture,completedHomeReturnHref,takeCompletedHomeDeparture} from '../dist/art-prototype/travel/home-departure.mjs';

const fallback='../homestead/?arrival=noticeboard';
const target={scene:'home',anchor:'noticeboard'};
const pose={x:-1.23,y:1.11,angle:.71};
const tab=()=>{const map=new Map();return {getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};};
for(const venue of ['hen-house','hay-yard'])test('completed '+venue+' return consumes the exact matching pose once',()=>{
 const storage=tab(),id='test-departure-123';
 assert.equal(recordHomeDeparture(id,venue,pose,storage),true);
 assert.equal(takeCompletedHomeDeparture(id,venue,storage),null);
 const other=venue==='hen-house'?'hay-yard':'hen-house';
 assert.equal(completedHomeReturnHref(target,id,other,storage),fallback);
 assert.equal(takeCompletedHomeDeparture(id,venue,storage),null);
 assert.equal(completedHomeReturnHref(target,id,venue,storage),fallback+'&returnTrip='+id+'&venue='+venue);
 assert.equal(takeCompletedHomeDeparture(id,other,storage),null);
 assert.deepEqual(takeCompletedHomeDeparture(id,venue,storage),pose);
 assert.equal(takeCompletedHomeDeparture(id,venue,storage),null);
 assert.equal(completedHomeReturnHref(target,id,venue,storage),fallback);
});
test('missing, blocked and invalid return data preserve the fixed fallback',()=>{
 const blocked={getItem(){throw Error('denied');}};
 assert.equal(completedHomeReturnHref(target,'test-departure-123','hen-house',blocked),fallback);
 assert.equal(takeCompletedHomeDeparture('test-departure-123','hen-house',blocked),null);
 assert.equal(completedHomeReturnHref({scene:'hay-yard',anchor:'noticeboard'},'test-departure-123','hay-yard',tab()),null);
});
