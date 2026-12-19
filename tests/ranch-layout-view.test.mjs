import test from 'node:test';
import assert from 'node:assert/strict';
import {createHomeBuilder,DEFAULT_LAYOUT} from '../dist/art-prototype/ranch-builder/layout.mjs';
import {readRanchLayoutView} from '../dist/art-prototype/ranch-builder/layout-view.mjs';

const key='storybook.ranch.v1.home';
function fixture(){
 const data=new Map(),writes=[];
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>{writes.push(k);data.set(k,v)}};
 const open=(canEdit)=>createHomeBuilder({profileId:'home',storage,claims:[],canEdit:()=>canEdit});
 return {data,writes,open};
}
test('Default and My Ranch render separate layouts without touching saved personal bytes',()=>{
 const {data,writes,open}=fixture();
 const editor=open(true),reader=open(false);
 assert.equal(editor.createPersonalCopy(),null);
 assert.equal(editor.saveNewCoop(0,3),null);
 assert.equal(editor.saveRotatedCoop(),null);
 const saved=data.get(key),original=JSON.stringify(DEFAULT_LAYOUT);
 writes.length=0;
 assert.deepEqual(readRanchLayoutView(reader,'personal').layout.coop,{x:0,y:3,degrees:90});
 assert.equal(readRanchLayoutView(reader,'default').layout,DEFAULT_LAYOUT);
 assert.equal(JSON.stringify(DEFAULT_LAYOUT),original);
 assert.deepEqual(readRanchLayoutView(reader,'personal').layout.coop,{x:0,y:3,degrees:90});
 assert.equal(data.get(key),saved);
 assert.deepEqual(writes,[]);
});
test('missing or damaged personal copy falls back to the untouched Default layout',()=>{
 const {data,writes,open}=fixture();
 const reader=open(false);
 assert.deepEqual(readRanchLayoutView(reader,'personal'),{mode:'default',hasPersonalCopy:false,layout:DEFAULT_LAYOUT});
 data.set(key,'{');
 assert.deepEqual(readRanchLayoutView(reader,'personal'),{mode:'default',hasPersonalCopy:false,layout:DEFAULT_LAYOUT});
 assert.equal(data.get(key),'{');
 assert.deepEqual(writes,[]);
});
