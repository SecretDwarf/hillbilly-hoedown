import test from 'node:test';
import assert from 'node:assert/strict';
import {createBuilder,DEFAULT_LAYOUT} from '../dist/art-prototype/ranch-builder/layout.mjs';
import {loadMastery,masteryProgress,newMastery,reduceMastery,saveMastery} from '../dist/art-prototype/ranch-mastery/mastery.mjs';

const profile='same-ranch';
const layoutKey='storybook.ranch.v1.'+profile;
const masteryKey='hillbilly:ranch-mastery:v1:'+profile;
const ownedKey='hillbilly:home-owned-tiles:v1';
const action=(kind,extra={})=>({actor:'human',profileId:profile,success:true,kind,...extra});
const proof={version:1,accepted:true,status:'completed',mode:'solo',source:'official',rules:'standard',imported:false,custom:false};
const hen={...proof,activity:'coop',roundId:'hen-1',actions:[action('hen-catch')]};
const hay={...proof,activity:'hay',roundId:'hay-1',roleSwapped:true,
 actions:[action('toss',{wagon:1,turn:1}),action('stack',{wagon:2,turn:1})]};

function fixture(){
 const land=JSON.stringify({version:1,claims:['west'],legacyImported:true});
 const data=new Map([[ownedKey,land]]),writes=[];
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>{writes.push(k);data.set(k,v);}};
 const open=(profileId=profile)=>createBuilder({
  profileId,storage,bounds:{x:0,y:0,w:13,h:13},zones:[],
  canEdit:()=>masteryProgress(loadMastery(storage,profileId).state).ranchBuilder
 });
 return {land,data,writes,storage,open};
}

test('layout and validated mastery round-trip independently in the same profile and storage',()=>{
 const {land,storage,writes,open}=fixture();
 const builder=open();
 assert.match(builder.save(),/locked/i);
 assert.deepEqual(writes,[]);
 const earned=reduceMastery(reduceMastery(newMastery(profile),hen),hay);
 assert.equal(saveMastery(storage,earned),true);
 assert.deepEqual(writes.splice(0),[masteryKey]);
 const masteryBytes=storage.getItem(masteryKey);
 assert.equal(builder.place(2,1),null);
 assert.equal(builder.rotate(),null);
 assert.equal(builder.save(),null);
 assert.deepEqual(writes.splice(0),[layoutKey]);
 assert.equal(storage.getItem(masteryKey),masteryBytes);
 const layoutBytes=storage.getItem(layoutKey);

 // An accepted proof is revalidated when the mastery model writes again.
 const loaded=loadMastery(storage,profile);
 assert.equal(loaded.status,'loaded');
 assert.deepEqual(loaded.state,earned);
 assert.equal(saveMastery(storage,loaded.state),true);
 assert.deepEqual(writes.splice(0),[masteryKey]);
 assert.equal(storage.getItem(layoutKey),layoutBytes);
 const reloaded=open();
 assert.equal(reloaded.reload(),null);
 assert.deepEqual(reloaded.layout,{version:1,coop:{x:2,y:1,degrees:90}});
 assert.equal(reloaded.reset(true),null);
 assert.equal(reloaded.save(),null);
 assert.deepEqual(writes,[layoutKey]);
 const fresh=open();
 assert.equal(fresh.reload(),null);
 assert.deepEqual(fresh.layout,DEFAULT_LAYOUT);
 assert.equal(storage.getItem(masteryKey),masteryBytes);
 assert.equal(storage.getItem(ownedKey),land);
 assert.equal(masteryProgress(loadMastery(storage,profile).state).ranchBuilder,true);
});

test('a damaged layout does not erase mastery and a damaged mastery record does not overwrite layout',()=>{
 const {data,storage,writes,open}=fixture();
 assert.equal(saveMastery(storage,reduceMastery(reduceMastery(newMastery(profile),hen),hay)),true);
 const builder=open();
 assert.equal(builder.place(2,0),null);
 assert.equal(builder.save(),null);
 const layoutBytes=storage.getItem(layoutKey);
 const masteryBytes=storage.getItem(masteryKey);
 data.set(layoutKey,'{');
 writes.length=0;
 assert.match(open().reload(),/Invalid layout/);
 assert.equal(storage.getItem(masteryKey),masteryBytes);
 data.set(layoutKey,layoutBytes);
 data.set(masteryKey,'{');
 const after=open();
 assert.equal(after.reload(),null);
 assert.deepEqual(after.layout.coop,{x:2,y:0,degrees:0});
 assert.equal(loadMastery(storage,profile).status,'invalid');
 assert.match(after.save(),/locked/i);
 assert.equal(storage.getItem(layoutKey),layoutBytes);
 assert.deepEqual(writes,[]);
});
