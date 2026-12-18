import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tractorPullLaneMeshes,PULL_LANE,PULL_LOOKOUT,PULL_COLLIDERS,PULL_MARKERS} from '../dist/art-prototype/vehicles/vehicles.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {LOBBY_BOUNDS,lobbyBlocked} from '../dist/art-prototype/lobby/lobby.js';
import {TOUR_STOPS} from '../dist/art-prototype/lobby/asset-tour.mjs';
test('pull lane meshes fit the ranch and the lane and rig are in separate draw layers',()=>{
 const meshes=tractorPullLaneMeshes(),scene=createLobbyScene();
 for(const [id,data] of Object.entries(meshes)){
  assert.ok(data.length&&data.length%18===0&&data.every(Number.isFinite));
  for(let i=0;i<data.length;i+=6){
   assert.ok(Math.abs(data[i]+PULL_LANE[0])<LOBBY_BOUNDS);
   assert.ok(Math.abs(data[i+1]+PULL_LANE[1])<LOBBY_BOUNDS);
  }
  const v=Array.from(data.slice(0,6),(n,i)=>i<3?Math.fround(n+PULL_LANE[i]):n);
  assert.ok(scene.meshes.find(m=>m.id===id).data.some((_,i,a)=>i%6===0&&v.every((n,j)=>Math.abs(n-a[i+j])<1e-5)));
 }
 assert.ok(PULL_MARKERS.every((m,i,a)=>i===0||m>a[i-1]));
});
test('the parked rig does not block the tour stop, center track ahead, or the north path',()=>{
 for(const {x,y} of PULL_COLLIDERS)assert.equal(lobbyBlocked(x,y),true);
 assert.equal(lobbyBlocked(...PULL_LOOKOUT),false);
 for(const y of [-9,-8.5,-8,-7.5,-7])assert.equal(lobbyBlocked(PULL_LANE[0],y),false);
 for(const y of [-12,-10,-8,-6])assert.equal(lobbyBlocked(0,y),false);
 assert.equal(TOUR_STOPS.find(s=>s.id==='pull').button,'find-pull');
});
