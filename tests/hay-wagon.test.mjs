import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hayWagonProps,WAGON_STATES,WAGON_POSITION,WAGON_LOOKOUT} from '../dist/art-prototype/hay/wagon-loading.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {lobbyBlocked} from '../dist/art-prototype/lobby/lobby.js';
import {readFileSync} from 'node:fs';

test('wagon art reuses one chassis and adds an alternating bale stack within deck bounds',()=>{
 const states=WAGON_STATES.map(hayWagonProps);
 assert.deepEqual(states.map(x=>x.length),[1,3,6]);
 for(const list of states){
  assert.deepEqual(list[0],states[0][0]);
  for(const p of list)assert.ok(p.data.length>0&&p.data.length%18===0&&p.data.every(Number.isFinite));
  for(const p of list.slice(1)){
   const c=Math.cos(p.angle),s=Math.sin(p.angle);
   for(let i=0;i<p.data.length;i+=6){
    const [u,v]=[p.data[i],p.data[i+1]];
    assert.ok(Math.abs(u*c-v*s+p.position[0]-WAGON_POSITION[0])<.67);
    assert.ok(Math.abs(u*s+v*c+p.position[1]-WAGON_POSITION[1])<1.15);
   }
  }
 }
 assert.ok(states[2].slice(-2).every(p=>p.angle===Math.PI/2&&p.position[2]===.95));
 assert.throws(()=>hayWagonProps('tipped'),RangeError);
});
test('the wagon has a footprint but the western barn path and preview lookout stay clear',()=>{
 assert.ok(lobbyBlocked(...WAGON_POSITION));
 assert.equal(lobbyBlocked(...WAGON_LOOKOUT),false);
 for (const y of [-9.5,-8,-7,-6]) assert.equal(lobbyBlocked(1.8,y),false);
 const scene=o=>createLobbyScene(o).meshes.find(m=>m.id==='objects').data.length;
 assert.equal(new Set(WAGON_STATES.map(wagonCondition=>scene({wagonCondition,gardenCondition:'harvested',gateCondition:'repaired'}))).size,3);
 const html=readFileSync(new URL('../dist/art-prototype/lobby/index.html',import.meta.url),'utf8');
 assert.match(html,/id="find-wagon">Go to the hay wagon/);
 assert.match(html,/wagonCondition:\$\('wagon-condition'\).value/);
});
