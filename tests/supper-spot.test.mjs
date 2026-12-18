import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SUPPER_STATES,SUPPER_LOOKOUT,SUPPER_COLLIDERS,supperBellMesh,supperSpreadMesh} from '../dist/art-prototype/stations/stations.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {lobbyBlocked} from '../dist/art-prototype/lobby/lobby.js';

test('supper settings share the same place settings and add food only when served',()=>{
 const [waiting,served]=SUPPER_STATES.map(supperSpreadMesh).map(m=>m.data);
 assert.deepEqual(served.slice(0,waiting.length),waiting);
 assert.ok(served.length>waiting.length);
 for(const data of [waiting,served,supperBellMesh().data])assert.ok(data.length>0&&data.length%18===0&&data.every(Number.isFinite));
 assert.throws(()=>supperSpreadMesh('winner'),RangeError);
});
test('supper assets are part of the scene without blocking the crossroads or lookout',()=>{
 const scene=supperCondition=>createLobbyScene({supperCondition,gardenCondition:'harvested',wagonCondition:'stacked'});
 const a=scene('waiting'),b=scene('served');
 assert.ok(b.meshes.find(m=>m.id==='objects').data.length>a.meshes.find(m=>m.id==='objects').data.length);
 assert.ok(a.lamps.some(({position:[x,y]})=>x===-4.4&&y===-6.24));
 for(const {x,y} of SUPPER_COLLIDERS)assert.ok(lobbyBlocked(x,y));
 assert.ok(!lobbyBlocked(...SUPPER_LOOKOUT));
 for(const [x,y] of [[-1,-5],[-1,-4],[-.5,-6],[-4.3,-4.1]])assert.ok(!lobbyBlocked(x,y));
});
