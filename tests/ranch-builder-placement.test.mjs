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
