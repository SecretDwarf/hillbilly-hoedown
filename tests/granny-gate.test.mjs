import {test} from 'node:test';
import assert from 'node:assert/strict';
import {grannyGateProps,GRANNY_GATE,GATE_STATES,GATE_COLLIDERS} from '../dist/art-prototype/lobby/granny-gate.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {lobbyBlocked} from '../dist/art-prototype/lobby/lobby.js';
const height=d=>{let max=-Infinity;for(let i=2;i<d.length;i+=6)max=Math.max(max,d[i]);return max;};
test('gate states share fixed posts and reuse the authored mailbox',()=>{
 const scenes=GATE_STATES.map(grannyGateProps);
 assert.equal(scenes.length,3);
 for(const props of scenes)for(const p of props)assert.ok(p.data.length>0&&p.data.length%18===0&&p.data.every(Number.isFinite));
 assert.deepEqual(scenes[0][0],scenes[1][0]);assert.deepEqual(scenes[1][0],scenes[2][0]);
 assert.ok(height(scenes[1].find(p=>p.id==='gate-leaf').data)<height(scenes[0].find(p=>p.id==='gate-leaf').data));
 assert.ok(scenes[2].some(p=>p.id==='gate-scab'));
 for(const props of scenes)assert.deepEqual(props.find(p=>p.id==='mailbox').position,GRANNY_GATE.mailbox);
 assert.notDeepEqual(scenes[0].at(-1).data,scenes[1].at(-1).data);
 assert.notDeepEqual(scenes[0].at(-1).data,scenes[2].at(-1).data);
 assert.throws(()=>grannyGateProps('unknown'),RangeError);
});
test('all condition variants assemble into the farm; route is usable',()=>{
 for(const p of GATE_COLLIDERS)assert.equal(lobbyBlocked(p.x,p.y),true);
 assert.equal(lobbyBlocked(-10,.05),false);
 assert.equal(lobbyBlocked(...GRANNY_GATE.gate),false);
 const scenes=GATE_STATES.map(gateCondition=>createLobbyScene({gateCondition}).meshes.find(m=>m.id==='objects'));
 assert.ok(scenes.every(m=>m.data.length>0));
 assert.notEqual(scenes[0].data.length,scenes[1].data.length);
 assert.notEqual(scenes[0].data.length,scenes[2].data.length);
});
