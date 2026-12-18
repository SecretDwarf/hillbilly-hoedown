import {test} from 'node:test';
import assert from 'node:assert/strict';
import {relayCueMesh,RELAY_CUE_LABELS} from '../dist/art-prototype/hay/relay-cues.js';
import {hayWagonProps,WAGON_STATES,WAGON_PREVIEW_STATES} from '../dist/art-prototype/hay/wagon-loading.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {readFileSync} from 'node:fs';

test('four visual cues are distinct, deterministic and use finite triangle geometry',()=>{
 const kinds=['incoming','catch','slot','swap'];
 const meshes=kinds.map(k=>{
  assert.ok(RELAY_CUE_LABELS[k]);
  const mesh=relayCueMesh(k);
  assert.ok(mesh.data.length>0&&mesh.data.length%18===0&&mesh.data.every(Number.isFinite));
  assert.deepEqual(mesh.data,relayCueMesh(k).data);
  return String(mesh.data);
 });
 assert.equal(new Set(meshes).size,4);
 assert.throws(()=>relayCueMesh('bad'),RangeError);
});
test('relay condition extends only the visual preview, preserving existing wagon states',()=>{
 assert.deepEqual(WAGON_STATES,['empty','loading','stacked']);
 assert.deepEqual(WAGON_PREVIEW_STATES,[...WAGON_STATES,'relay-cues']);
 const props=hayWagonProps('relay-cues');
 assert.deepEqual(props.slice(0,3),hayWagonProps('loading'));
 assert.deepEqual(props.slice(3).map(p=>p.id),['incoming-bale','relay-incoming','relay-catch','relay-slot','relay-swap']);
 const scene=createLobbyScene({wagonCondition:'relay-cues'});
 assert.ok(scene.meshes.find(m=>m.id==='objects').data.length>0);
 const html=readFileSync(new URL('../dist/art-prototype/lobby/index.html',import.meta.url),'utf8');
 assert.match(html,/value="relay-cues">Buck the Hay cues/);
});
