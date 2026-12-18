import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BAKE_STAND_COLLIDER,BAKE_STAND_LAMP,bakeStandMesh} from '../dist/art-prototype/stations/stations.js';
import {BAKE_SHED} from '../dist/art-prototype/lobby/farm-route.mjs';
import {createLobby,nearbyLobbyPoint,lobbyBlocked,LOBBY_POINTS} from '../dist/art-prototype/lobby/lobby.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {TOUR_STOPS} from '../dist/art-prototype/lobby/asset-tour.mjs';
test('bake shed lantern is separate from lit geometry and both are finite',()=>{
 const bake=bakeStandMesh();
 for(const mesh of [bake.data,bake.emissive])assert.ok(mesh.length>0&&mesh.length%18===0&&mesh.every(Number.isFinite));
 const scene=createLobbyScene();
 assert.ok(scene.lamps.includes(BAKE_STAND_LAMP));
 assert.ok(scene.meshes.find(m=>m.id==='emissive').data.length>bake.emissive.length);
 assert.deepEqual(bake,bakeStandMesh());
});
test('scenery keeps the original Pie Cookin’ visit and well approach working',()=>{
 const p=BAKE_SHED.position,w=LOBBY_POINTS.find(p=>p.id==='well');
 assert.ok(lobbyBlocked(BAKE_STAND_COLLIDER.x,BAKE_STAND_COLLIDER.y));
 for(const at of [p,[-6,-1.28],[-5.18,-2.32],[-4.58,-2.4]])assert.equal(lobbyBlocked(...at),false);
 const point=nearbyLobbyPoint({...createLobby(),position:p});
 assert.equal(point.id,BAKE_SHED.id);
 assert.equal(nearbyLobbyPoint({...createLobby(),position:[w.position[0],-2.41]}).id,'well');
 assert.equal(TOUR_STOPS.find(s=>s.id==='bake').button,'visitBake');
});
