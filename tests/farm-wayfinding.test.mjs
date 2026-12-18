import {test} from 'node:test';import assert from 'node:assert/strict';
import {availableStops,pinPosition,farmSignMesh,STOP_INFO} from '../dist/art-prototype/lobby/wayfinding.mjs';
import {LOBBY_POINTS,createLobby,lobbyBlocked,nearbyLobbyPoint} from '../dist/art-prototype/lobby/lobby.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {readFileSync} from 'node:fs';
test('map promotes the seven connected stops and separates mobile tap targets',()=>{
 const pins=availableStops(LOBBY_POINTS);
 assert.deepEqual(pins.filter(p=>p.playable).map(p=>p.id).sort(),['bake','barn','coop','feed','hay','pond','pull']);
 for(const p of pins)assert.ok(pinPosition(p.position).every(n=>n>=7&&n<=93));
 const centers=pins.map(p=>pinPosition(p.position.map((v,i)=>v+(p.mapOffset?.[i]||0))));
 for(let i=0;i<centers.length;i++)for(let j=i+1;j<centers.length;j++)
  assert.ok(Math.hypot((centers[i][0]-centers[j][0])*2.85,(centers[i][1]-centers[j][1])*3)>=44,'narrow map destinations need separate tap centers');
});
test('physical signs use finite mesh vertices and do not block the activity entrance',()=>{
 for(const id of ['bake','coop']){
  const s=farmSignMesh(id).data;assert.ok(s.length>0&&s.length%18===0&&s.every(Number.isFinite));
  assert.equal(lobbyBlocked(...STOP_INFO[id].post),true);
  const spot=LOBBY_POINTS.find(p=>p.id===id).position;
  assert.equal(lobbyBlocked(...spot),false);assert.equal(nearbyLobbyPoint({...createLobby(),position:spot}).id,id);
 }
 assert.ok(createLobbyScene().meshes.find(m=>m.id==='objects').data.length>0);
});
test('initial draw does not erase a restored bake-shed visit',()=>{
 const html=readFileSync(new URL('../dist/art-prototype/lobby/index.html',import.meta.url),'utf8');
 assert.match(html,/if\(isPieReturn\(location.search\)\)/);
 assert.doesNotMatch(html,/reset\(\);requestAnimationFrame\(draw\)/);
 assert.match(html,/lightRebuild\(\);renderScores\(\);requestAnimationFrame\(draw\)/);
});
