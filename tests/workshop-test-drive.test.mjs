import test from 'node:test';
import assert from 'node:assert/strict';
import {stageWorkshopDrive,takeWorkshopDrive} from '../dist/art-prototype/course-workshop/test-drive.mjs';
import {sample,openWorkshop} from '../dist/art-prototype/course-workshop/model.mjs';
import {makeRace,stepRace,clearedSlalom,raceGateCount} from '../dist/slalom.js';

const flags={mastered:true,sampleCompleted:true};
function session(){
 const data=new Map();
 return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)};
}
test('Workshop test drive uses the shifted gate as the only hitbox, not the official gate',()=>{
 const browser=session();
 const editor=openWorkshop({access:()=>flags});
 const draft=editor.move(1,440,495);
 assert.equal(stageWorkshopDrive(draft,flags,browser),true);
 draft.gates[0].x=300;
 const layout=takeWorkshopDrive(flags,browser);
 assert.equal(layout.gates[0].x,440);
 assert.equal(takeWorkshopDrive(flags,browser),null);
 const at=(x,course)=>{const race=makeRace(course);Object.assign(race,{x,y:496,speed:84});stepRace(race,1/30,0,false);return race;};
 const shifted=at(440,layout),officialSpot=at(238,layout);
 assert.equal(shifted.next,1);assert.equal(shifted.misses,0);
 assert.equal(officialSpot.next,1);assert.equal(officialSpot.misses,1);
 assert.equal(at(238).misses,0);assert.equal(at(440).misses,1);
 const short=structuredClone(sample);short.gates.length=2;
 assert.equal(raceGateCount(makeRace(short)),2);
});
test('custom drives cannot award an official finish and a locked or invalid handoff cannot be used',()=>{
 const browser=session(), draft=structuredClone(sample);
 assert.equal(stageWorkshopDrive(draft,{...flags,sampleCompleted:false},browser),false);
 draft.gates[0].width=1;
 assert.equal(stageWorkshopDrive(draft,flags,browser),false);
 assert.equal(stageWorkshopDrive(sample,flags,browser),true);
 assert.equal(takeWorkshopDrive({...flags,mastered:false},browser),null);
 assert.equal(takeWorkshopDrive(flags,browser),null);
 for(const course of [sample,null]){
  const race=makeRace(course);
  Object.assign(race,{next:sample.gates.length,y:40.5,speed:84});
  stepRace(race,1/30,0,false);
  assert.equal(race.finished,true);
  assert.equal(clearedSlalom(race),course===null);
 }
});
