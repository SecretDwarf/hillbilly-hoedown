import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tvLayout,tileSize} from '../dist/art-prototype/spectator/tv-layout.mjs';
import {publicFeed} from '../dist/art-prototype/spectator/feed-policy.mjs';
import {TV_SHOTS,shotCamera} from '../dist/art-prototype/spectator/tv-shots.mjs';
import {lobbyBlocked} from '../dist/art-prototype/lobby/lobby.js';
import {simplifiedFarmer} from '../dist/art-prototype/farmer.js';
const players=p=>p.tiles.filter(t=>t.kind==='player');
const feed=p=>p.tiles.filter(t=>t.kind==='broadcast');
test('one and three local players with other devices receive the requested broadcast layouts',()=>{
 const a=tvLayout(1,{otherDevices:true}),b=tvLayout(3,{otherDevices:true});
 assert.equal(a.broadcastDestination,'embedded');assert.equal(b.broadcastDestination,'embedded');
 assert.deepEqual(a.tiles.map(tileSize),['half','half']);assert.deepEqual(b.tiles.map(tileSize),['quarter','quarter','quarter','quarter']);
 assert.equal(feed(b)[0].col,3);assert.equal(feed(b)[0].row,2);
 assert.deepEqual(players(b).map(p=>p.seat),[1,2,3]);
});
test('local-only layouts never reserve the public feed and all local panes have equal area',()=>{
 for(let n=1;n<=4;n++){
  const a=tvLayout(n);assert.equal(a.broadcastDestination,'none');assert.equal(feed(a).length,0);assert.equal(players(a).length,n);
  assert.equal(new Set(players(a).map(t=>t.cols*t.rows)).size,1);
 }
 assert.equal(tvLayout(3).tiles[2].col,2);
});
test('two and four local players retain equal panes and use another screen for broadcast',()=>{
 for(const n of [2,4]){
  const a=tvLayout(n,{otherDevices:true});assert.equal(a.broadcastDestination,'separate');assert.equal(feed(a).length,0);
  assert.deepEqual(a.tiles,tvLayout(n).tiles);
 }
 assert.equal(tvLayout(0).broadcastDestination,'only');assert.equal(feed(tvLayout(0)).length,1);
 assert.equal(tileSize(feed(tvLayout(0))[0]),'full');
});
test('all plans fit the TV grid without overlap, with at most one feed',()=>{
 for(let n=0;n<=4;n++)for(const otherDevices of [false,true]){
  const p=tvLayout(n,{otherDevices}),cells=new Set();
  assert.ok(Object.isFrozen(p)&&Object.isFrozen(p.tiles));assert.ok(feed(p).length<=1);
  for(const t of p.tiles){assert.ok(Object.isFrozen(t));
   for(let x=t.col;x<t.col+t.cols;x++)for(let y=t.row;y<t.row+t.rows;y++){
    assert.ok(x>=1&&x<=4&&y>=1&&y<=2);const key=x+','+y;assert.ok(!cells.has(key));cells.add(key);
   }
  }
  if(n!==3||otherDevices)assert.equal(cells.size,8);
 }
 for(const n of [-1,5,1.5,null,'3'])assert.throws(()=>tvLayout(n));
 assert.throws(()=>tvLayout(3,{otherDevices:'yes'}));
});
test('the public feed remains fail closed in all embedded layouts',()=>{
 for(const n of [0,1,3]){
  const plan=tvLayout(n,{otherDevices:true});assert.equal(feed(plan).length,1);
  for(const phase of ['vote','playing','invalid'])for(const desired of ['board','reel','trophy','goose']){
   assert.equal(publicFeed(phase,desired).view,'goose');
  }
 }
});
test('static sample cameras use four valid ranch lookouts and existing team farmer models',()=>{
 assert.deepEqual(TV_SHOTS.map(s=>s.team),['red','blue','green','gold']);
 for(const s of TV_SHOTS){
  assert.equal(lobbyBlocked(...s.position),false);
  assert.ok(simplifiedFarmer(s.team,'cap',s.style).data.length>0);
  for(const aspect of [8/9,16/9]){
   const c=shotCamera(s,aspect);assert.deepEqual(c.target,[...s.position,.55]);assert.ok(c.eye.every(Number.isFinite)&&c.zoom>0);
  }
 }
});
test('single spectator review retains one screen and one phone without extra ballot or score UI',()=>{
 const html=readFileSync(new URL('../dist/art-prototype/spectator/index.html',import.meta.url),'utf8');
 assert.equal((html.match(/id="screen"/g)||[]).length,1);assert.equal((html.match(/id="phone"/g)||[]).length,1);
 assert.equal((html.match(/class="player-pane"/g)||[]).length,4);
 assert.equal((html.match(/id="camera-source"/g)||[]).length,1);
 assert.match(html,/publicFeed\(phase,view\)/);assert.match(html,/tvLayout\(localPlayers,\{otherDevices\}\)/);
 assert.match(html,/aspect-ratio:16\/9/);assert.match(html,/data-preview-mode="phone"/);
 assert.doesNotMatch(html,/<(?:input|textarea|form)\b|contenteditable|id="scores"/i);
});
