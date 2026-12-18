import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pondLandingProps,POND_PREVIEW_POSITION} from '../dist/art-prototype/fishing/fishing.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {lobbyBlocked,nearbyLobbyPoint,createLobby} from '../dist/art-prototype/lobby/lobby.js';
import {STOP_INFO} from '../dist/art-prototype/lobby/wayfinding.mjs';
import {readFileSync} from 'node:fs';

test('pond props have valid, repeatable mesh geometry and appear in the farm scene',()=>{
 const props=pondLandingProps();
 assert.deepEqual(props.map(p=>p.id),['dock','melon-raft','mooring','rescue-gear']);
 assert.deepEqual(props,pondLandingProps());
 const world=createLobbyScene().meshes.find(m=>m.id==='objects').data;
 for(const {data,position} of props){
  assert.ok(data.length>0&&data.length%18===0&&data.every(Number.isFinite));
  const sample=[...data.slice(0,6)].map((v,i)=>i<3?Math.fround(v+position[i]):v);
  assert.ok(world.some((_,i)=>i%6===0&&sample.every((v,j)=>Math.abs(world[i+j]-v)<1e-5)));
 }
});
test('preview is at the existing pond stop without making the raft walkable or playable',()=>{
 assert.equal(lobbyBlocked(...POND_PREVIEW_POSITION),false);
 assert.equal(nearbyLobbyPoint({...createLobby(),position:POND_PREVIEW_POSITION})?.id,'pond');
 const {position}=pondLandingProps().find(p=>p.id==='melon-raft');
 assert.equal(lobbyBlocked(...position),true);
 assert.equal(STOP_INFO.pond.playable,false);
 const html=readFileSync(new URL('../dist/art-prototype/lobby/index.html',import.meta.url),'utf8');
 assert.match(html,/id="find-pond">Go to the pond/);
 assert.match(html,/position:\[\.\.\.POND_PREVIEW_POSITION\]/);
});
