import test from 'node:test';
import assert from 'node:assert/strict';
import {createBuilder} from '../dist/art-prototype/ranch-builder/layout.mjs';
import {acceptHomeTrip,claimHomeSquare,homeProgress} from '../dist/art-prototype/homestead/progress.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';

const progressKey='hillbilly:home-trip:v1';
const fixture=()=>{
 const entries=new Map(),writes=[];
 const storage={getItem:k=>entries.get(k)??null,setItem:(k,v)=>{writes.push(k);entries.set(k,v);}};
 return {storage,writes};
};
const hen={mode:'solo',source:'official',activity:'coop',humanCatches:1,event:{status:'completed',roundId:'hen-1',result:{complete:true}}};
const hay={mode:'solo',source:'official',activity:'hay',humanHay:{tossed:true,stacked:true},event:{status:'completed',roundId:'hay-1',stacked:12}};

test('an earned land claim writes only ownership; layout save and reset cannot change it',()=>{
 const {storage,writes}=fixture();
 assert.equal(acceptHomeTrip(hen,storage),'earned');
 const before=storage.getItem(progressKey);
 writes.length=0;
 assert.equal(claimHomeSquare('west',storage),'claimed');
 assert.deepEqual(writes,[OWNED_TILES_KEY]);
 assert.equal(storage.getItem(progressKey),before);
 const ownership=storage.getItem(OWNED_TILES_KEY);
 assert.deepEqual(JSON.parse(ownership),{version:1,claims:['west']});
 const builder=createBuilder({profileId:'home',storage,canEdit:()=>true,bounds:{x:0,y:0,w:13,h:13},zones:[]});
 writes.length=0;
 assert.equal(builder.place(2,1),null);
 assert.equal(builder.save(),null);
 assert.equal(builder.reset(true),null);
 assert.equal(builder.save(),null);
 assert.deepEqual(writes,['storybook.ranch.v1.home','storybook.ranch.v1.home']);
 assert.equal(storage.getItem(OWNED_TILES_KEY),ownership);
 assert.deepEqual(homeProgress(storage).claims,['west']);
 assert.equal(acceptHomeTrip(hay,storage),'earned');
 assert.equal(storage.getItem(OWNED_TILES_KEY),ownership);
 assert.deepEqual(JSON.parse(storage.getItem(progressKey)).claims,[]);
 assert.equal(claimHomeSquare('east',storage),'claimed');
 assert.deepEqual(homeProgress(storage).claims,['west','east']);
});
test('a subsequent land claim extends imported ownership without counting the old tile twice',()=>{
 const {storage}=fixture();
 storage.setItem(progressKey,JSON.stringify({version:1,henRound:'old-hen',claimed:'west'}));
 assert.deepEqual(homeProgress(storage).claims,['west']);
 assert.deepEqual(JSON.parse(storage.getItem(OWNED_TILES_KEY)),{version:1,claims:['west'],legacyImported:true});
 assert.equal(acceptHomeTrip(hay,storage),'earned');
 assert.equal(claimHomeSquare('east',storage),'claimed');
 assert.deepEqual(JSON.parse(storage.getItem(OWNED_TILES_KEY)),{version:1,claims:['west','east'],legacyImported:true});
 assert.deepEqual(homeProgress(storage).claims,['west','east']);
});
