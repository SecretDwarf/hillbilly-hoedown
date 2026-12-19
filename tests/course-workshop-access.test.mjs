import test from 'node:test';
import assert from 'node:assert/strict';
import {loadMastery,newMastery,reduceMastery,saveMastery} from '../dist/art-prototype/ranch-mastery/mastery.mjs';
import {slalomSampleKey,workshopAccess} from '../dist/art-prototype/course-workshop/access.mjs';
import {openWorkshop,sample} from '../dist/art-prototype/course-workshop/model.mjs';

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
  const base = {version:1,accepted:true,status:'completed',mode:'solo',source:'official',
    rules:'standard',imported:false,custom:false};
  const action = (kind, extra) => ({kind,actor:'human',profileId,success:true,...extra});
  const hen = {...base,roundId:'hen-1',activity:'coop',actions:[action('hen-catch')]};
  const hay = {...base,roundId:'hay-1',activity:'hay',roleSwapped:true,actions:[
    action('toss',{wagon:1,turn:1}),action('stack',{wagon:2,turn:1})
  ]};
  assert.ok(saveMastery(storage, reduceMastery(reduceMastery(newMastery(profileId), hen), hay)));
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
