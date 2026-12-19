import test from 'node:test';
import assert from 'node:assert/strict';
import {openHomeBuilderEditor} from '../dist/art-prototype/ranch-builder/layout.mjs';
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
