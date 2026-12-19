import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {RANCH_DAY,ranchDayPath,ranchDayReady,doRanchChore,ranchDayScenery,ranchDayCheckpoint,ranchDayBell} from '../dist/art-prototype/lobby/ranch-day.mjs';
import {createLobby,lobbyBlocked,stepLobby} from '../dist/art-prototype/lobby/lobby.js';

test('the chore card leads through four reachable places using ordinary ranch movement',()=>{
 let state=createLobby();
 for(let step=0;step<RANCH_DAY.length;step++){
  const target=RANCH_DAY[step];
  assert.equal(lobbyBlocked(...target.position),false,target.label+' checkpoint must be walkable');
  assert.equal(doRanchChore(step,state.position),step,'cannot finish from across the farm');
  const path=ranchDayPath(state.position,step);
  assert.ok(path.length,target.label+' has a guide path');
  const dt=.02;
  for(let i=0;i<1800&&path.length&&!ranchDayReady(step,state.position);i++){
   if(Math.hypot(path[0][0]-state.position[0],path[0][1]-state.position[1])<.045)path.shift();
   if(!path.length)break;
   const aim=path[0].map((v,i)=>v-state.position[i]),n=Math.max(3*dt,Math.hypot(...aim));
   state=stepLobby(state,{dt,move:aim.map(v=>v/n)});
   assert.equal(lobbyBlocked(...state.position),false,'guide cannot cross scenery');
  }
  assert.equal(doRanchChore(step,state.position),step+1,target.label+' guide must reach interaction range');
 }
 assert.equal(doRanchChore(RANCH_DAY.length,state.position),RANCH_DAY.length);
});
test('only completed chores change the existing props and the end is not skippable',()=>{
 assert.deepEqual(ranchDayScenery(0),{gate:'damaged',garden:'ripe',hen:'full',supper:'waiting'});
 assert.deepEqual(ranchDayScenery(1),{gate:'repaired',garden:'ripe',hen:'full',supper:'waiting'});
 assert.equal(ranchDayScenery(2).garden,'harvested');
 assert.equal(ranchDayScenery(3).hen,'collected');
 assert.deepEqual(ranchDayScenery(4),{gate:'repaired',garden:'harvested',hen:'collected',supper:'served'});
 assert.equal(ranchDayCheckpoint(3),3);
 for(const value of [-1,5,.5,NaN])assert.equal(ranchDayCheckpoint(value),0);
 assert.equal(doRanchChore(0,RANCH_DAY.at(-1).position),0);
});
test('only a valid supper chore rings the bell; the result remains readable without sound',()=>{
 const end=RANCH_DAY.length,last=end-1,position=RANCH_DAY[last].position;
 const first=ranchDayBell(last);
 assert.match(first.label,/not rung/);
 assert.equal(first.sound,null);
 assert.deepEqual(ranchDayBell(last,doRanchChore(last,createLobby().position)),first);
 assert.deepEqual(ranchDayBell(0,doRanchChore(0,position)),{label:null,sound:null});
 const done=doRanchChore(last,position);
 assert.deepEqual(ranchDayBell(last,done),{label:'Supper bell rung. Supper is served!',sound:'finish'});
 assert.deepEqual(ranchDayBell(done,doRanchChore(done,position)),{label:'Supper bell rung. Supper is served!',sound:null});
 assert.equal(ranchDayBell(ranchDayCheckpoint(done)).sound,null);
});

test('the Windows landing page advertises the playable ranch day separately from LAN and local party',async()=>{
 const hub=await readFile(new URL('../tools/windows-playtest/start.html',import.meta.url),'utf8');
 assert.match(hub,/lobby\/\?demo=ranch/);
 assert.match(hub,/lobby\/\?party=local/);
 assert.match(hub,/same Wi-Fi/);
});
