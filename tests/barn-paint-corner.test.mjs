import {test} from 'node:test';
import assert from 'node:assert/strict';
import {barnPaintCornerMesh,BARN_PAINT_STATES,BARN_PAINT_COLLIDERS,BARN_PAINT_LOOKOUT} from '../dist/art-prototype/barn/barn.js';
import {lobbyBlocked,LOBBY_POINTS} from '../dist/art-prototype/lobby/lobby.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';

test('all three finish variants are distinct meshes with the same platform and silhouette',()=>{
 const bounds=data=>[0,1,2].map(axis=>[Math.min(...data.filter((_,i)=>i%6===axis)),Math.max(...data.filter((_,i)=>i%6===axis))]);
 const [bare,primed,finished]=BARN_PAINT_STATES.map(state=>barnPaintCornerMesh(state).data);
 for(const mesh of [bare,primed,finished])assert.ok(mesh.length>0&&mesh.length%18===0&&mesh.every(Number.isFinite));
 assert.notDeepEqual(bare,primed);
 assert.notDeepEqual(finished,primed);
 for(const mesh of [primed,finished])assert.deepEqual(bounds(mesh),bounds(bare));
 assert.throws(()=>barnPaintCornerMesh('chaos'),RangeError);
});
test('painting corner keeps the main barn approach and tour spot open',()=>{
 for(const {x,y} of BARN_PAINT_COLLIDERS)assert.ok(lobbyBlocked(x,y));
 for(const p of [BARN_PAINT_LOOKOUT,LOBBY_POINTS.find(p=>p.id==='barn').position,[8,-5.25],[7.25,-4.5]])assert.equal(lobbyBlocked(...p),false);
 const scene=paintCondition=>createLobbyScene({paintCondition}).meshes.find(m=>m.id==='objects').data.length;
 assert.notEqual(scene('bare'),scene('finished'));
});
