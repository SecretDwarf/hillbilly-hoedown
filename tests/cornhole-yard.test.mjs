import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cornholeYardMeshes,CORNHOLE_COLLIDERS,CORNHOLE_LOOKOUT,CORNHOLE_YARD,SPORTS_CATALOG,sportsMesh} from '../dist/art-prototype/sports/sports.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {lobbyBlocked} from '../dist/art-prototype/lobby/lobby.js';
import {TOUR_STOPS} from '../dist/art-prototype/lobby/asset-tour.mjs';
test('yard uses the existing through-hole boards and relocates the same bags',()=>{
 const ready=cornholeYardMeshes('ready'),scattered=cornholeYardMeshes('scattered');
 for(const data of [ready.objects,ready.ground,scattered.objects])assert.ok(data.length>0&&data.length%18===0&&data.every(Number.isFinite));
 assert.deepEqual(ready.ground,scattered.ground);
 assert.equal(ready.objects.length,scattered.objects.length);
 assert.notDeepEqual(ready.objects,scattered.objects);
 for(const state of SPORTS_CATALOG.board.states)assert.equal(sportsMesh({type:'board',state}).goal.kind,'throughHole');
 assert.throws(()=>cornholeYardMeshes('won'),RangeError);
 const mesh=c=>createLobbyScene({cornholeCondition:c}).meshes.find(m=>m.id==='objects').data;
 assert.notDeepEqual(mesh('ready'),mesh('scattered'));
});
test('paired board and tray footprints leave the pitch and lookout accessible',()=>{
 for(const b of CORNHOLE_COLLIDERS)assert.ok(lobbyBlocked(b.x,b.y));
 for(const at of [CORNHOLE_YARD,CORNHOLE_LOOKOUT,[-1.6,2],[-1.6,4],[-4.43,3.1]])assert.equal(lobbyBlocked(at[0],at[1]),false);
 assert.equal(TOUR_STOPS.find(s=>s.id==='cornhole').button,'find-cornhole');
});
