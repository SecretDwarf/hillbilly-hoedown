import {armRanchSlalom,openRanchSlalom} from '../dist/art-prototype/homestead/plain-results.mjs';
import {gates,makeRace,stepRace} from '../dist/slalom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {loadMastery,newMastery,reduceMastery,saveMastery} from '../dist/art-prototype/ranch-mastery/mastery.mjs';
import {slalomSampleKey,workshopAccess} from '../dist/art-prototype/course-workshop/access.mjs';
import {openWorkshop,sample} from '../dist/art-prototype/course-workshop/model.mjs';

function grantMastery(storage,profileId){
  const base = {version:1,accepted:true,status:'completed',mode:'solo',source:'official',
    rules:'standard',imported:false,custom:false};
  const action = (kind, extra) => ({kind,actor:'human',profileId,success:true,...extra});
  const hen = {...base,roundId:'hen-1',activity:'coop',actions:[action('hen-catch')]};
  const hay = {...base,roundId:'hay-1',activity:'hay',roleSwapped:true,actions:[
    action('toss',{wagon:1,turn:1}),action('stack',{wagon:2,turn:1})
  ]};
  assert.ok(saveMastery(storage, reduceMastery(reduceMastery(newMastery(profileId), hen), hay)));
}

test('R08.03: Builder mastery is not an official Slalom sample finish', () => {
  const profileId = 'home', data = new Map();
  const storage = {getItem: key => data.get(key) ?? null, setItem: (key,value) => data.set(key,value)};
  const access = () => workshopAccess(loadMastery(storage, profileId), storage);
  const editor = openWorkshop({access, storage});
  const official = {version:1,profileId,activity:'slalom',roundId:'sample-1',source:'official',
    mode:'solo',status:'completed',gatesPassed:sample.gates.length,finished:true};
  const put = receipt => storage.setItem(slalomSampleKey(profileId), JSON.stringify(receipt));
  put(official);
  assert.throws(() => editor.save('Sample alone'), /Master both/);
  data.delete(slalomSampleKey(profileId));
  grantMastery(storage,profileId);
  assert.deepEqual(access(), {mastered:true,sampleCompleted:false});
  assert.throws(() => editor.save('Mastery alone'), /official slalom/);
  for(const change of [{profileId:'guest'},{activity:'coop'},{status:'cancelled'},{mode:'watch'},
    {source:'custom'},{source:'practice'},{gatesPassed:sample.gates.length-1},{finished:false},{roundId:''}]){
    put({...official,...change});
    assert.equal(access().sampleCompleted, false);
    assert.throws(() => editor.save('Invalid finish'), /official slalom/);
  }
  storage.setItem(slalomSampleKey(profileId), '{');
  assert.equal(access().sampleCompleted, false);
  put(official);
  assert.deepEqual(access(), {mastered:true,sampleCompleted:true});
  assert.equal(editor.save('Ready').name, 'Ready');
  data.delete(slalomSampleKey(profileId));
  assert.throws(() => editor.load(), /official slalom/);
});

test('E07.02: a mastered editor stays locked through watch, custom and abort until a real sample finish',()=>{
  const data = new Map();
  const storage = {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value),
    removeItem:key=>data.delete(key)};
  const profileId = 'home';
  grantMastery(storage,profileId);
  const access = () => workshopAccess(loadMastery(storage,profileId),storage);
  const editor = openWorkshop({access,storage});
  const locked = () => {
    assert.deepEqual(access(),{mastered:true,sampleCompleted:false});
    assert.throws(()=>editor.save('Blocked'),/official slalom/);
  };
  const launch = id => {
    assert.ok(armRanchSlalom(id,storage));
    return openRanchSlalom(id,storage,storage);
  };
  const race = makeRace();
  while(!race.finished)stepRace(race,1/60,Math.sign((gates[race.next]?.x??300)-race.x),true);
  assert.equal(launch('watch')(race,false),'ineligible');
  locked();
  const key = slalomSampleKey(profileId);
  assert.equal(storage.getItem(key),null);
  const aborted = makeRace();
  stepRace(aborted,1/60,-1,false);
  assert.equal(launch('abort')(aborted,true),'ineligible');
  locked();
  assert.equal(storage.getItem(key),null);
  assert.equal(launch('official')(race,true),'recorded');
  const receipt = JSON.parse(storage.getItem(key));
  storage.setItem(key,JSON.stringify({...receipt,source:'custom'}));
  locked();
  storage.setItem(key,JSON.stringify(receipt));
  assert.equal(editor.save('Qualified').name,'Qualified');
});
