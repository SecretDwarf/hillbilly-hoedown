import test from 'node:test';
import assert from 'node:assert/strict';
import {createHomeBuilder,DEFAULT_LAYOUT} from '../dist/art-prototype/ranch-builder/layout.mjs';

function fixture(){
 const map=new Map(),writes=[];
 const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>{writes.push(k);map.set(k,v);}};
 const key='storybook.ranch.v1.home';
 const open=()=>createHomeBuilder({profileId:'home',storage,canEdit:()=>true});
 return {map,writes,storage,key,open};
}

test('one legal placement saves once, reopens at its snapped position, and resists stale duplicates',()=>{
 const {map,writes,key,open}=fixture();
 const builder=open();
 assert.match(builder.saveNewCoop(0,3),/personal copy first/);
 assert.equal(builder.createPersonalCopy(),null);
 const stale=open();assert.equal(stale.reload(),null);
 writes.length=0;
 assert.match(builder.saveNewCoop(0,2),/starter path/);
 assert.deepEqual(writes,[]);
 assert.equal(builder.saveNewCoop(.23,2.77),null);
 const result={version:1,coop:{x:0,y:3,degrees:0}};
 assert.deepEqual(builder.layout,result);
 assert.match(builder.saveNewCoop(0,3),/existing hen house/);
 assert.match(stale.saveNewCoop(4,3),/already placed/);
 assert.deepEqual(writes,[key]);
 assert.equal(map.get(key),JSON.stringify(result));
 const restored=open();assert.equal(restored.reload(),null);
 assert.deepEqual(restored.layout,result);
 assert.deepEqual(DEFAULT_LAYOUT,{version:1,coop:null});
});

test('failed placement write cannot create a phantom house in the current draft',()=>{
 const {storage,map,key,open}=fixture();
 const builder=open();
 assert.equal(builder.createPersonalCopy(),null);
 const bytes=map.get(key),old=builder.layout;
 storage.setItem=()=>{};
 assert.match(builder.saveNewCoop(0,3),/could not be saved/);
 assert.equal(builder.layout,old);
 assert.equal(map.get(key),bytes);
});

test('move saves only the same house at its new position and keeps its orientation',()=>{
 const {map,writes,key,open}=fixture();
 map.set(key,JSON.stringify({version:1,coop:{x:0,y:3,degrees:90}}));
 const builder=open(),stale=open();
 assert.equal(builder.reload(),null);
 assert.equal(stale.reload(),null);
 const original=builder.layout;
 assert.match(builder.previewCoop(1,3).reason,/existing hen house/);
 assert.equal(builder.previewCoop(1,3,{moving:true}).reason,null,'moving may overlap its own previous footprint');
 assert.match(builder.saveMovedCoop(0,3),/different spot/);
 assert.match(builder.saveMovedCoop(0,1),/starter path/);
 assert.equal(builder.layout,original);
 assert.deepEqual(writes,[]);
 assert.equal(builder.saveMovedCoop(1.24,3.26),null);
 const moved={version:1,coop:{x:1,y:3.5,degrees:90}};
 assert.deepEqual(builder.layout,moved);
 assert.match(stale.saveMovedCoop(2,4),/changed; reopen/);
 const restored=open();assert.equal(restored.reload(),null);
 assert.deepEqual(restored.layout,moved);
 assert.equal(map.size,1);
 assert.deepEqual(writes,[key]);
});

test('move needs an existing house and does not change the draft on a failed write',()=>{
 const {storage,map,key,open}=fixture();
 const builder=open();
 assert.match(builder.saveMovedCoop(1,3),/Place the hen house first/);
 const raw=JSON.stringify({version:1,coop:{x:0,y:3,degrees:0}});
 map.set(key,raw);
 assert.equal(builder.reload(),null);
 const original=builder.layout;
 storage.setItem=()=>{};
 assert.match(builder.saveMovedCoop(1,3),/could not be saved/);
 assert.equal(builder.layout,original);
 assert.equal(map.get(key),raw);
});

test('rotating in place checks the new width and depth without displacing the house',()=>{
 const {map,writes,key,open}=fixture();
 const builder=open();
 const edge=JSON.stringify({version:1,coop:{x:0,y:5,degrees:0}});
 map.set(key,edge);
 assert.equal(builder.reload(),null);
 assert.equal(builder.saveRotatedCoop(),'Outside build area');
 assert.equal(map.get(key),edge);
 const entrance=JSON.stringify({version:1,coop:{x:4,y:3,degrees:0}});
 map.set(key,entrance);
 assert.equal(builder.reload(),null);
 assert.equal(builder.saveRotatedCoop(),'Blocked by porch entrance');
 assert.equal(map.get(key),entrance);
 assert.deepEqual(writes,[]);
 const clear=JSON.stringify({version:1,coop:{x:0,y:3,degrees:0}});
 map.set(key,clear);
 assert.equal(builder.reload(),null);
 const stale=open();assert.equal(stale.reload(),null);
 for(const degrees of [90,180,270,0]){
  assert.equal(builder.saveRotatedCoop(),null);
  assert.deepEqual(builder.layout.coop,{x:0,y:3,degrees});
  const reopen=open();assert.equal(reopen.reload(),null);
  assert.deepEqual(reopen.layout,builder.layout);
  if(degrees===90)assert.match(stale.saveRotatedCoop(),/changed; reopen/);
 }
 assert.equal(map.size,1);
 assert.deepEqual(writes,[key,key,key,key]);
});

test('a failed rotation write preserves the position and angle in memory and on disk',()=>{
 const {storage,map,key,open}=fixture();
 const builder=open();
 assert.equal(builder.saveRotatedCoop(),'Place the hen house first');
 const bytes=JSON.stringify({version:1,coop:{x:0,y:3,degrees:0}});
 map.set(key,bytes);
 assert.equal(builder.reload(),null);
 const old=builder.layout;
 storage.setItem=()=>{};
 assert.match(builder.saveRotatedCoop(),/could not be saved/);
 assert.equal(builder.layout,old);
 assert.equal(map.get(key),bytes);
});
