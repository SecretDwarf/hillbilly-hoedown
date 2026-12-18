import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AWARDS_BENCHES,AWARDS_LOOKOUT,AWARDS_STAGE,awardsBackdropMesh} from '../dist/art-prototype/trophy/trophy.js';
import {lobbyBlocked,nearbyLobbyPoint,createLobby} from '../dist/art-prototype/lobby/lobby.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {TOUR_STOPS} from '../dist/art-prototype/lobby/asset-tour.mjs';
test('the optional bunting adds scenery while leaving the trophy mesh unchanged',()=>{
 const a=awardsBackdropMesh('open').data,b=awardsBackdropMesh('fair').data;
 for(const data of [a,b])assert.ok(data.length>0&&data.length%18===0&&data.every(Number.isFinite));
 assert.deepEqual(b.slice(0,a.length),a);
 assert.ok(b.length>a.length);
 const meshes=state=>Object.fromEntries(createLobbyScene({awardsCondition:state}).meshes.map(m=>[m.id,m.data]));
 const [before,after]=['open','fair'].map(meshes);
 assert.notDeepEqual(before.objects,after.objects);
 assert.deepEqual(before.cup,after.cup);
 assert.throws(()=>awardsBackdropMesh('winner'),RangeError);
});
test('the trophy is viewable from a central walkable aisle between nonwalkable benches',()=>{
 assert.equal(lobbyBlocked(...AWARDS_STAGE),true);
 for(const b of AWARDS_BENCHES)assert.equal(lobbyBlocked(...b),true);
 for(const y of [9.34,9.82,10.37,11.2])assert.equal(lobbyBlocked(8,y),false);
 assert.equal(nearbyLobbyPoint({...createLobby(),position:AWARDS_LOOKOUT})?.id,'awards');
 assert.equal(TOUR_STOPS.at(-1).id,'awards');
});
