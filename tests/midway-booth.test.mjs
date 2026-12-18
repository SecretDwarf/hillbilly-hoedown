import {test} from 'node:test';
import assert from 'node:assert/strict';
import {midwayBoothMeshes,MIDWAY_POSITION,MIDWAY_LOOKOUT,MIDWAY_STATES,MIDWAY_COLLIDER,fairMesh} from '../dist/art-prototype/fair/fair.js';
import {LOBBY_BOUNDS,lobbyBlocked} from '../dist/art-prototype/lobby/lobby.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {TOUR_STOPS} from '../dist/art-prototype/lobby/asset-tour.mjs';

test('three variants keep one shared shell and chalk line, with replaceable equipment',()=>{
 const [rings,stacked,scattered]=MIDWAY_STATES.map(midwayBoothMeshes),size=fairMesh({type:'booth',state:'open',team:'red'}).data.length;
 for(const m of [rings,stacked,scattered]){
  for(const data of Object.values(m))assert.ok(data.length>0&&data.length%18===0&&data.every(Number.isFinite));
  assert.deepEqual(m.objects.slice(0,size),rings.objects.slice(0,size));
  assert.deepEqual(m.ground,rings.ground);
  for(let i=0;i<m.objects.length;i+=6)assert.ok(Math.abs(m.objects[i]+MIDWAY_POSITION[0])<LOBBY_BOUNDS);
 }
 assert.notDeepEqual(stacked.objects,scattered.objects);
 assert.notDeepEqual(rings.objects,stacked.objects);
 assert.throws(()=>midwayBoothMeshes('win'),RangeError);
 const mesh=midwayCondition=>createLobbyScene({midwayCondition}).meshes.find(m=>m.id==='objects').data;
 assert.notDeepEqual(mesh('rings'),mesh('stacked'));
});
test('the booth footprint is solid but the visitor lane and existing awards approach are free',()=>{
 assert.equal(lobbyBlocked(MIDWAY_COLLIDER.x,MIDWAY_COLLIDER.y),true);
 for(const v of [MIDWAY_LOOKOUT,[11.83,9.85],[13.35,7.67],[8,9.82]])assert.equal(lobbyBlocked(...v),false);
 assert.equal(TOUR_STOPS.find(s=>s.id==='midway').condition,'midway-condition');
});
