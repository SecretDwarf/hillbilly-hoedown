import test from 'node:test';
import assert from 'node:assert/strict';
import {openHomeBuilderEditor,DEFAULT_LAYOUT} from '../dist/art-prototype/ranch-builder/layout.mjs';
import {newMastery,reduceMastery,saveMastery} from '../dist/art-prototype/ranch-mastery/mastery.mjs';

const profileId='home',masteryKey='hillbilly:ranch-mastery:v1:home',layoutKey='storybook.ranch.v1.home';
const action=(kind,extra={})=>({actor:'human',profileId,success:true,kind,...extra});
const proof={version:1,accepted:true,status:'completed',mode:'solo',source:'official',rules:'standard',imported:false,custom:false};
const hen={...proof,activity:'coop',roundId:'hen-1',actions:[action('hen-catch')]};
const hay={...proof,activity:'hay',roundId:'hay-1',roleSwapped:true,actions:[
 action('toss',{wagon:1,turn:1}),action('stack',{wagon:2,turn:1})
]};

function fixture(raw){
 const data=new Map(raw===undefined?[]:[[masteryKey,raw]]),writes=[],reads=[];
 const storage={getItem:key=>{reads.push(key);return data.get(key)??null;},
  setItem:(key,value)=>{writes.push(key);data.set(key,value);}};
 return {data,writes,reads,storage,enter:()=>openHomeBuilderEditor({profileId,storage})};
}

test('editor entry refuses fresh, partial, corrupt, cross-profile or flag-only mastery',()=>{
 const one=reduceMastery(newMastery(profileId),hen);
 const cases=[undefined,JSON.stringify(one),'{',JSON.stringify({...newMastery('other')}),
  JSON.stringify({...newMastery(profileId),ranchBuilder:true})];
 for(const raw of cases){
  const {data,reads,writes,enter}=fixture(raw);
  assert.equal(enter(),null);
  assert.equal(data.has(layoutKey),false);
  assert.deepEqual(reads,[masteryKey]);
  assert.deepEqual(writes,[]);
 }
 assert.equal(openHomeBuilderEditor({profileId,storage:{getItem(){throw Error('Unavailable storage');}}}),null);
});

test('verified mastery can enter without creating a save and is rechecked on write',()=>{
 const {storage,enter,data,writes}=fixture();
 assert.equal(saveMastery(storage,reduceMastery(reduceMastery(newMastery(profileId),hen),hay)),true);
 writes.length=0;
 const editor=enter();
 assert.ok(editor);
 assert.equal(editor.reload(),null);
 assert.equal(data.has(layoutKey),false);
 assert.deepEqual(writes,[]);
 data.delete(masteryKey);
 assert.equal(editor.save(),'Builder locked');
 assert.equal(enter(),null);
 assert.equal(data.has(layoutKey),false);
 assert.deepEqual(writes,[]);
});

test('a deliberate copy writes only the personal slot with the exact Default bytes',()=>{
 const {storage,enter,data,writes}=fixture();
 const defaultBytes=JSON.stringify(DEFAULT_LAYOUT);
 data.set('storybook.ranch.v1.other','{"version":1,"coop":null}');
 data.set('hillbilly:home-owned-tiles:v1','{"version":1,"claims":["west"]}');
 assert.equal(saveMastery(storage,reduceMastery(reduceMastery(newMastery(profileId),hen),hay)),true);
 const before=new Map(data);
 writes.length=0;
 const editor=enter();
 assert.equal(editor.reload(),null);
 assert.equal(editor.hasPersonalCopy,false);
 assert.equal(editor.createPersonalCopy(),null);
 assert.notEqual(editor.layout,DEFAULT_LAYOUT);
 assert.equal(editor.hasPersonalCopy,true);
 assert.equal(data.get(layoutKey),defaultBytes);
 assert.equal(JSON.stringify(DEFAULT_LAYOUT),defaultBytes);
 assert.deepEqual(writes,[layoutKey]);
 for(const [key,raw] of before)assert.equal(data.get(key),raw);
 const reloaded=enter();assert.equal(reloaded.reload(),null);
 assert.equal(reloaded.hasPersonalCopy,true);
 assert.match(reloaded.createPersonalCopy(),/already exists/);
 assert.equal(reloaded.place(3.5,3),null);
 assert.equal(reloaded.save(),null);
 const edited=data.get(layoutKey);assert.notEqual(edited,defaultBytes);
 assert.match(editor.createPersonalCopy(),/already exists/);
 assert.equal(data.get(layoutKey),edited);
 assert.equal(JSON.stringify(DEFAULT_LAYOUT),defaultBytes);
});

test('copy creation refuses revoked mastery, an existing unreadable slot, and silent write failure',()=>{
 const {storage,enter,data}=fixture();
 const earned=reduceMastery(reduceMastery(newMastery(profileId),hen),hay);
 assert.equal(saveMastery(storage,earned),true);
 const editor=enter();
 data.delete(masteryKey);
 assert.equal(editor.createPersonalCopy(),'Builder locked');
 assert.equal(data.has(layoutKey),false);
 assert.equal(saveMastery(storage,earned),true);
 data.set(layoutKey,'damaged personal layout');
 assert.match(editor.createPersonalCopy(),/already exists/);
 assert.equal(data.get(layoutKey),'damaged personal layout');
 data.delete(layoutKey);
 storage.setItem=()=>{};
 assert.match(editor.createPersonalCopy(),/could not be saved/);
 assert.equal(editor.hasPersonalCopy,false);
});
