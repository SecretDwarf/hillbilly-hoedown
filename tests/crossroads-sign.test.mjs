import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CROSSROADS_SIGN,CROSSROADS_ARROWS,CROSSROADS_COLLIDERS,crossroadsSignMesh,STOP_INFO} from '../dist/art-prototype/lobby/wayfinding.mjs';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {LOBBY_POINTS,lobbyBlocked} from '../dist/art-prototype/lobby/lobby.js';

test('direction boards point down the east-west road toward the bake shed and hen house',()=>{
 assert.deepEqual(CROSSROADS_ARROWS.map(a=>a.id).sort(),['bake','coop']);
 for(const arrow of CROSSROADS_ARROWS){
  assert.equal(STOP_INFO[arrow.id].playable,true);
  const stop=LOBBY_POINTS.find(p=>p.id===arrow.id);
  assert.equal(arrow.x,Math.sign(stop.position[0]-CROSSROADS_SIGN[0]));
 }
 const {data}=crossroadsSignMesh();
 assert.ok(data.length>0&&data.length%18===0&&data.every(Number.isFinite));
 const sample=Array.from(data.slice(0,6),(v,i)=>i<3?Math.fround(v+CROSSROADS_SIGN[i]):v);
 assert.ok(createLobbyScene().meshes.find(o=>o.id==='objects').data.some((_,i,a)=>i%6===0&&sample.every((v,j)=>Math.abs(a[i+j]-v)<1e-5)));
});
test('physical posts sit off the paths and do not block the spawn or routes through the intersection',()=>{
 for(const p of CROSSROADS_COLLIDERS)assert.equal(lobbyBlocked(p.x,p.y),true);
 for(let i=-4;i<=4;i++){
  const d=i*.5;
  assert.equal(lobbyBlocked(d,0),false);
  assert.equal(lobbyBlocked(0,d),false);
 }
});
