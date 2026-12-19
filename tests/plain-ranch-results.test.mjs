import test from 'node:test';
import assert from 'node:assert/strict';
import {armRanchSlalom,openRanchSlalom,plainRanchResults} from '../dist/art-prototype/homestead/plain-results.mjs';
import {gates,makeRace,stepRace} from '../dist/slalom.js';

const store=()=>{
 const data=new Map();
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
};
test('R12.01: an accepted active Slalom finish adds the real gate count to the ranch ledger without a prop',()=>{
 const session=store(),storage=store(),race=makeRace();
 assert.equal(openRanchSlalom('unarmed',session,storage),null);
 assert.ok(armRanchSlalom('first',session));
 assert.equal(openRanchSlalom('wrong',session,storage),null);
 const accept=openRanchSlalom('first',session,storage);
 assert.equal(openRanchSlalom('first',session,storage),null);
 assert.equal(accept(race,true),'ineligible');
 assert.deepEqual(plainRanchResults(storage),[]);
 for(let i=0;i<700&&!race.finished;i++)stepRace(race,1/60,i===0?.5:0,false);
 assert.ok(race.finished);
 assert.equal(accept(race,true),'recorded');
 assert.deepEqual(plainRanchResults(storage),['Shopping Cart Slalom: '+(gates.length-race.misses)+' of 5 gates cleared.']);
 assert.equal(accept({...race,misses:0},true),'ineligible');
 assert.ok(armRanchSlalom('idle',session));
 assert.equal(openRanchSlalom('idle',session,storage)(race,false),'ineligible');
 assert.equal(storage.getItem('hillbilly:home-trip:v1'),null);
 assert.equal(storage.getItem('hillbilly:home-owned-tiles:v1'),null);
 assert.equal(storage.getItem('hillbilly:official-slalom:v1:home'),null);
});

test('R12.02: a completed Slalom entry survives reopening without any saved reward props',()=>{
 const session=store(),saved=store(),race=makeRace(),key='hillbilly:home-plain-results:v1';
 assert.ok(armRanchSlalom('reopen',session));
 const accept=openRanchSlalom('reopen',session,saved);
 for(let i=0;i<700&&!race.finished;i++)stepRace(race,1/60,i===0?.5:0,false);
 assert.ok(race.finished);
 assert.equal(accept(race,true),'recorded');
 const snapshot=saved.getItem(key);
 const freshSession=store();
 const reopened={getItem:k=>k===key?snapshot:null,setItem:()=>assert.fail('reading must not rewrite the save')};
 assert.equal(openRanchSlalom('reopen',freshSession,reopened),null);
 const line='Shopping Cart Slalom: '+(gates.length-race.misses)+' of '+gates.length+' gates cleared.';
 for(let i=0;i<2;i++)assert.deepEqual(plainRanchResults(reopened),[line]);
 assert.equal(reopened.getItem('hillbilly:home-trip:v1'),null);
 assert.equal(reopened.getItem('hillbilly:home-owned-tiles:v1'),null);
 assert.equal(reopened.getItem('storybook.ranch.v1.home'),null);
 assert.deepEqual(plainRanchResults({getItem:()=>'{'}),[]);
});

test('E07.01: only a clean Home trial across the finish records the first official sample',()=>{
 const session=store(),storage=store(),key='hillbilly:official-slalom:v1:home';
 const writes=[];
 const saved={...storage,setItem:(k,v)=>{if(k===key)writes.push(v);storage.setItem(k,v);}};
 const launch=id=>{
  assert.ok(armRanchSlalom(id,session));
  return openRanchSlalom(id,session,saved);
 };
 const race=makeRace(),accept=launch('first-clean');
 while(race.next<gates.length){
  const steer=Math.sign(gates[race.next].x-race.x);
  stepRace(race,1/60,steer,true);
 }
 assert.equal(race.misses,0);
 assert.equal(accept(race,true),'ineligible');
 assert.equal(storage.getItem(key),null);
 while(!race.finished)stepRace(race,1/60,0,false);
 assert.equal(launch('idle')(race,false),'ineligible');
 assert.equal(storage.getItem(key),null);
 const other=store();
 assert.ok(armRanchSlalom('copy',session));
 openRanchSlalom('copy',session,other)({...race},true);
 assert.equal(other.getItem(key),null);
 assert.equal(accept(race,true),'recorded');
 assert.deepEqual(JSON.parse(storage.getItem(key)),{version:1,profileId:'home',activity:'slalom',
  roundId:'first-clean',source:'official',mode:'solo',status:'completed',gatesPassed:5,finished:true});
 assert.equal(accept(race,true),'ineligible');
 assert.equal(launch('later')(race,true),'already-recorded');
 assert.equal(writes.length,1);
 assert.deepEqual(plainRanchResults(storage),['Shopping Cart Slalom: 5 of 5 gates cleared.']);
});
