import test from 'node:test';
import assert from 'node:assert/strict';
import {cancelledHomeReturnHref,completedHomeReturnHref,readHomeDeparture,recordHomeDeparture,takeCompletedHomeDeparture,takeHomeReturnDeparture} from '../dist/art-prototype/travel/home-departure.mjs';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';

const target={scene:'home',anchor:'noticeboard'};
const fallback='../homestead/?arrival=noticeboard';
const pose={x:1.25,y:1.4,angle:.1};
const ID='test-departure-123';
const tab=()=>{const map=new Map();return {getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};};

test('abandoning a live solo round restores the matching pose without scoring',()=>{
 const storage=tab();
 assert.equal(recordHomeDeparture(ID,'hen-house',pose,storage),true);
 let count=0,id=0;
 const session=createShowcaseSession({id:()=>String(++id),onSoloComplete:()=>count++});
 session.enter('solo');session.ready('coop');session.start();session.tick(.1);
 assert.equal(session.view().phase,'playing');
 session.menu();
 assert.equal(session.view().phase,'menu');
 assert.equal(session.view().recorded,0);
 assert.equal(count,0);
 assert.equal(cancelledHomeReturnHref(target,ID,'hay-yard',storage),fallback);
 assert.equal(takeHomeReturnDeparture(ID,'hen-house',storage),null);
 assert.equal(cancelledHomeReturnHref(target,ID,'hen-house',storage),fallback+'&returnTrip='+ID+'&venue=hen-house');
 assert.equal(readHomeDeparture(ID,'hen-house',storage).cancelled,true);
 assert.equal(takeCompletedHomeDeparture(ID,'hen-house',storage),null);
 assert.deepEqual(takeHomeReturnDeparture(ID,'hen-house',storage),pose);
 assert.equal(takeHomeReturnDeparture(ID,'hen-house',storage),null);
});

test('cancelling after an earlier result does not overwrite the existing return',()=>{
 const storage=tab();
 recordHomeDeparture(ID,'hay-yard',pose,storage);
 const href=completedHomeReturnHref(target,ID,'hay-yard',storage);
 assert.equal(cancelledHomeReturnHref(target,ID,'hay-yard',storage),href);
 assert.equal(readHomeDeparture(ID,'hay-yard',storage).cancelled,false);
 assert.deepEqual(takeHomeReturnDeparture(ID,'hay-yard',storage),pose);
});
