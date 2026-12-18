import {test} from 'node:test';
import assert from 'node:assert/strict';
import {feedStoreProps,FEED_STORE_STATES,FEED_STORE_LOOKOUT,FEED_STORE_COLLIDERS} from '../dist/art-prototype/fair/fair.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {lobbyBlocked,nearbyLobbyPoint,createLobby,interactLobby,LOBBY_POINTS} from '../dist/art-prototype/lobby/lobby.js';
import {availableStops} from '../dist/art-prototype/lobby/wayfinding.mjs';

test('same order geometry moves from counter to cart without duplicating bags',()=>{
 const [stocked,collected]=FEED_STORE_STATES.map(feedStoreProps);
 for(const m of [...stocked,...collected])assert.ok(m.data.length>0&&m.data.length%18===0&&m.data.every(Number.isFinite));
 const transfer=stocked[0].data.length-collected[0].data.length;
 assert.ok(transfer>0);
 assert.equal(collected[1].data.length-stocked[1].data.length,transfer);
 assert.deepEqual(stocked.map(p=>p.position),collected.map(p=>p.position));
 assert.throws(()=>feedStoreProps('sold'),RangeError);
 const counts=FEED_STORE_STATES.map(feedStoreCondition=>createLobbyScene({feedStoreCondition}).meshes.find(m=>m.id==='objects').data);
 assert.notDeepEqual(...counts);
});
test('feed store is a separate map landmark with a walkable approach',()=>{
 assert.equal(availableStops(LOBBY_POINTS).find(p=>p.id==='feed').playable,false);
 const state={...createLobby(),position:FEED_STORE_LOOKOUT};
 assert.equal(nearbyLobbyPoint(state)?.id,'feed');
 assert.match(interactLobby(state).message,/landmark for now/);
 for(const {x,y} of FEED_STORE_COLLIDERS)assert.ok(lobbyBlocked(x,y));
 for(const p of [[8.1,3.0],FEED_STORE_LOOKOUT,[8.1,4.1],[7.5,4]])assert.equal(lobbyBlocked(...p),false);
});
