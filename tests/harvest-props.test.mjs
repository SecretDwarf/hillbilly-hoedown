import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BED_STATES} from '../dist/art-prototype/garden-beds/beds.js';
import {harvestProps,GARDEN_LOOKOUT,HARVEST_COLLIDERS} from '../dist/art-prototype/garden-beds/harvest-props.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {lobbyBlocked} from '../dist/art-prototype/lobby/lobby.js';

test('only the crate changes between the four harvest states',()=>{
 const versions=BED_STATES.map(harvestProps),[base]=versions;
 for(const [crate,can,hoe] of versions){
  for(const p of [crate,can,hoe]){
   assert.ok(p.data.length&&p.data.length%18===0&&p.data.every(Number.isFinite));
   assert.equal(p.position.length,2);
   assert.ok(Math.min(...p.data.filter((_,i)=>i%6===2))>=0);
  }
  assert.deepEqual(crate.position,base[0].position);
  assert.deepEqual(can,base[1]);
  assert.deepEqual(hoe,base[2]);
 }
 assert.equal(new Set(versions.map(([c])=>c.data.length)).size,4);
 assert.throws(()=>harvestProps('broken'),RangeError);
});
test('garden condition composes with gate condition without obstructing the approach',()=>{
 const objects=o=>createLobbyScene(o).meshes.find(m=>m.id==='objects').data.length;
 assert.equal(new Set(BED_STATES.map(gardenCondition=>objects({gardenCondition,gateCondition:'repaired'}))).size,4);
 assert.notEqual(objects({gardenCondition:'harvested',gateCondition:'repaired'}),objects({gardenCondition:'harvested',gateCondition:'damaged'}));
 assert.equal(lobbyBlocked(...GARDEN_LOOKOUT),false);
 for(const y of [6.5,7,7.5,8,8.5,9])assert.equal(lobbyBlocked(GARDEN_LOOKOUT[0],y),false);
 for(const {x,y} of HARVEST_COLLIDERS)assert.equal(lobbyBlocked(x,y),true);
});
