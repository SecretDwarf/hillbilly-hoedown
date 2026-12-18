import {test} from 'node:test';
import assert from 'node:assert/strict';
import {HEN_STATION_COLLIDER,henStationMesh,henHousePlaqueMesh} from '../dist/art-prototype/coop/coop.js';
import {ROUNDUP_BOUNDS,ROUNDUP_SPAWN} from '../dist/art-prototype/lobby/roundup.js';
import {nearbyLobbyPoint,lobbyBlocked,createLobby,LOBBY_POINTS} from '../dist/art-prototype/lobby/lobby.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {TOUR_STOPS} from '../dist/art-prototype/lobby/asset-tour.mjs';

test('collecting preview removes only six reused eggs, leaving the tray and sign',()=>{
 const full=henStationMesh('full').data, empty=henStationMesh('collected').data;
 for (const data of [full,empty,henHousePlaqueMesh().data])assert.ok(data.length>0&&data.length%18===0&&data.every(Number.isFinite));
 assert.ok(full.length>empty.length);
 assert.deepEqual(full,henStationMesh().data);
 assert.throws(()=>henStationMesh('broken'),RangeError);
 const size=henCondition=>createLobbyScene({henCondition}).meshes.find(m=>m.id==='objects').data.length;
 assert.equal(size('full')-size('collected'),full.length-empty.length);
});
test('station is outside the roundup arena and walking to the original coop still opens the same activity',()=>{
 const {x,y,h}=HEN_STATION_COLLIDER;
 assert.ok(lobbyBlocked(x,y));
 assert.ok(y+h/2+.19<ROUNDUP_BOUNDS.top);
 const entry=LOBBY_POINTS.find(p=>p.id==='coop').position;
 for(const p of [entry,ROUNDUP_SPAWN,[3.7,-2.27]])assert.equal(lobbyBlocked(...p),false);
 assert.equal(nearbyLobbyPoint({...createLobby(),position:entry})?.id,'coop');
 assert.equal(TOUR_STOPS.find(s=>s.id==='hen').button,'visit');
});
