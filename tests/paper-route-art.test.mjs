import {test} from 'node:test';
import assert from 'node:assert/strict';
import {paperRouteProps,PAPER_ROUTE_STATES,PAPER_LOOKOUT,PAPER_COLLIDERS} from '../dist/art-prototype/vehicles/vehicles.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {lobbyBlocked,LOBBY_BOUNDS} from '../dist/art-prototype/lobby/lobby.js';
import {GRANNY_GATE} from '../dist/art-prototype/lobby/granny-gate.js';

test('one folded paper bundle moves from the stationary bicycle to the roadside tray',()=>{
 const [bundled,delivered]=PAPER_ROUTE_STATES.map(paperRouteProps);
 for(const m of [...bundled,...delivered]){
  assert.ok(m.data.length>0&&m.data.length%18===0&&m.data.every(Number.isFinite));
  for(let i=0;i<m.data.length;i+=6){
   const [x,y]=[m.data[i],m.data[i+1]],c=Math.cos(m.angle),s=Math.sin(m.angle);
   assert.ok(Math.abs(m.position[0]+x*c-y*s)<LOBBY_BOUNDS);
   assert.ok(Math.abs(m.position[1]+x*s+y*c)<LOBBY_BOUNDS);
  }
 }
 assert.deepEqual(bundled.map(m=>m.position),delivered.map(m=>m.position));
 const moved=bundled[0].data.length-delivered[0].data.length;
 assert.ok(moved>0);
 assert.equal(delivered[1].data.length-bundled[1].data.length,moved);
 assert.throws(()=>paperRouteProps('racing'),RangeError);
});
test('drop is separate from mailbox damage and leaves Granny’s gate approach open',()=>{
 for(const {x,y} of PAPER_COLLIDERS)assert.ok(lobbyBlocked(x,y));
 for(const p of [PAPER_LOOKOUT,GRANNY_GATE.gate,[-10,.05],[-10,-.7]])assert.equal(lobbyBlocked(...p),false);
 const scene=paperCondition=>createLobbyScene({gateCondition:'damaged',paperCondition}).meshes.find(m=>m.id==='objects').data;
 assert.notDeepEqual(scene('bundled'),scene('delivered'));
});
