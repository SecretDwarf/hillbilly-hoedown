import test from 'node:test';
import assert from 'node:assert/strict';
import {PRACTICE_CARD_STOPS,practiceCard,practiceStop,startPracticeVisit,finishPracticeVisit,restorePracticeVisit,restoreBakeShedPractice} from '../dist/art-prototype/lobby/ranch-practice.mjs';
import {saveFarmVisit,markPieFinished} from '../dist/art-prototype/lobby/farm-route.mjs';
import {createLobby} from '../dist/art-prototype/lobby/lobby.js';
const mock=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
test('the card has six stops but keeps the original bake-shed route separate',()=>{
 assert.equal(PRACTICE_CARD_STOPS.length,6);
 assert.equal(PRACTICE_CARD_STOPS[0].id,'bake');
 assert.equal(practiceStop('bake'),null);
});
test('a pie checkmark coexists with other stops, does not duplicate, and leaves party progress alone',()=>{
 const storage=mock(),state={...createLobby({team:'green'}),completed:1};
 const hay=practiceStop('hay');
 startPracticeVisit(storage,hay,state);finishPracticeVisit(storage,hay,'hay',{done:true});
 restorePracticeVisit(storage,state);assert.deepEqual(practiceCard(storage),['hay']);
 saveFarmVisit(storage,state);markPieFinished(storage,false);
 assert.equal(restoreBakeShedPractice(storage,state).finished,false);
 assert.deepEqual(practiceCard(storage),['hay']);
 for(let i=0;i<2;i++){saveFarmVisit(storage,state);markPieFinished(storage,true);const back=restoreBakeShedPractice(storage,state);assert.equal(back.completed,1);assert.equal(back.team,'green');}
 assert.deepEqual(practiceCard(storage),['bake','hay']);
});
