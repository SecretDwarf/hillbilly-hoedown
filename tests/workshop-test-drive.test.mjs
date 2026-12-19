import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {stageWorkshopDrive,takeWorkshopDrive,workshopPracticeLabel} from '../dist/art-prototype/course-workshop/test-drive.mjs';
import {sample,openWorkshop} from '../dist/art-prototype/course-workshop/model.mjs';
import {gates,makeRace,stepRace,clearedSlalom,raceGateCount,workshopRaceResult} from '../dist/slalom.js';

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

test('E10.02: the old opening cannot complete a custom route even after the finish line',()=>{
 const course=structuredClone(sample);
 course.gates=[{...course.gates[0],x:440}];
 const drive=target=>{
  const race=makeRace(course);
  assert.equal(workshopRaceResult(race),null);
  const dt=1/60;
  for(let i=0;i<900&&!race.finished;i++){
   // Use the same steering and checkpoint progression as the live cart.
   const steer=Math.max(-1,Math.min(1,(target-race.x)/(175*dt)));
   stepRace(race,dt,steer,false);
  }
  assert.equal(race.finished,true);
  assert.equal(race.y,course.finish.y);
  assert.equal(clearedSlalom(race),false);
  return workshopRaceResult(race);
 };
 assert.deepEqual(drive(sample.gates[0].x),{cleared:0,total:1,complete:false});
 assert.deepEqual(drive(course.gates[0].x),{cleared:1,total:1,complete:true});
});

test('E11.02: a reopened local course drives the saved layout without changing the official fingerprint',()=>{
 const storage=session(),handoff=session();
 const open=()=>openWorkshop({access:()=>flags,storage});
 const officialFingerprint=()=>createHash('sha256').update(JSON.stringify({sample,gates})).digest('hex');
 const official=officialFingerprint();
 const editor=open();
 editor.move(1,410,495);
 const saved=editor.save('Orchard Turn');
 const reopened=open().load();
 assert.deepEqual(reopened,saved);
 assert.equal(stageWorkshopDrive(reopened,flags,handoff),true);
 const selected=takeWorkshopDrive(flags,handoff);
 const race=makeRace(selected);
 const dt=1/60;
 for(let i=0;i<900&&!race.finished;i++){
  const nextGate=selected.gates[race.next];
  const target=nextGate?.x??selected.finish.x;
  const steer=Math.max(-1,Math.min(1,(target-race.x)/(175*dt)));
  stepRace(race,dt,steer,false);
 }
 assert.deepEqual(workshopRaceResult(race),{total:5,cleared:5,complete:true});
 assert.equal(clearedSlalom(race),false);
 assert.deepEqual(open().load(),saved);
 assert.equal(officialFingerprint(),official);
});

test('E12.01: both outcomes are visibly labeled practice and retain the real tally',()=>{
 const time='8.2 s final';
 assert.equal(workshopPracticeLabel({complete:true,cleared:2,total:2},time),
  'Practice result: Route complete · 2 / 2 gates cleared · 8.2 s final');
 assert.equal(workshopPracticeLabel({complete:false,cleared:1,total:2},time),
  'Practice result: Route incomplete · 1 / 2 gates cleared · 8.2 s final');
});
