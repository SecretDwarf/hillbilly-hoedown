import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RANCH_PRACTICE,practiceLaunch,practiceCard,startPracticeVisit,finishPracticeVisit,restorePracticeVisit} from '../dist/art-prototype/lobby/ranch-practice.mjs';
import {createLobby,lobbyBlocked,nearbyLobbyPoint} from '../dist/art-prototype/lobby/lobby.js';

const storage=()=>{const db=new Map();return {getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};};
for(const stop of RANCH_PRACTICE){
 test(stop.title+' has a walkable launch and a single safe return',()=>{
  assert.equal(lobbyBlocked(...stop.position),false);
  const state={...createLobby({team:'green'}),position:stop.position,completed:1,weather:'fog',dirty:true,angle:.9};
  assert.equal(nearbyLobbyPoint(state).id,stop.id);
  const url=new URL(stop.href,'https://example.org/game/art-prototype/lobby/');
  assert.equal(practiceLaunch(url.search),stop);assert.equal(url.hash,'#'+stop.game);
  const s=storage();
  startPracticeVisit(s,stop,state);
  finishPracticeVisit(s,stop,'some-other-game',{done:true});
  assert.equal(restorePracticeVisit(s,createLobby()).finished,false);assert.deepEqual(practiceCard(s),[]);
  startPracticeVisit(s,stop,state);
  finishPracticeVisit(s,stop,stop.game,{done:true});
  const back=restorePracticeVisit(s,createLobby());
  assert.deepEqual(back.state.position,stop.position);assert.equal(back.state.angle,state.angle);
  for(const f of ['team','weather','dirty','completed'])assert.equal(back.state[f],state[f]);
  assert.equal(back.finished,true);assert.deepEqual(practiceCard(s),[stop.id]);
  assert.equal(restorePracticeVisit(s,createLobby()),null);
 });
}
