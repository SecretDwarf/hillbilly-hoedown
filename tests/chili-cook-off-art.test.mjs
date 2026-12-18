import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chiliCookOffProps,CHILI_STATES,CHILI_LOOKOUT,CHILI_COLLIDERS} from '../dist/art-prototype/stations/stations.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {lobbyBlocked} from '../dist/art-prototype/lobby/lobby.js';
import {TOUR_STOPS} from '../dist/art-prototype/lobby/asset-tour.mjs';

test('tasting adds filled bowls and opens both pots without moving the equipment',()=>{
 const [covered,tasting]=CHILI_STATES.map(chiliCookOffProps);
 assert.deepEqual(covered.map(m=>m.id),['chili-range-blue','chili-range-red','chili-tasting-table']);
 assert.deepEqual(covered.map(m=>m.position),tasting.map(m=>m.position));
 for(const p of [...covered,...tasting])assert.ok(p.data.length>0&&p.data.length%18===0&&p.data.every(Number.isFinite));
 for(let i=0;i<3;i++)assert.notDeepEqual(covered[i].data,tasting[i].data);
 assert.ok(tasting[2].data.length>covered[2].data.length);
 assert.throws(()=>chiliCookOffProps('scored'),RangeError);
 const objects=chiliCondition=>createLobbyScene({chiliCondition}).meshes.find(m=>m.id==='objects').data;
 assert.notDeepEqual(objects('covered'),objects('tasting'));
});
test('cook-off equipment keeps the viewing spot and fairground paths clear',()=>{
 for(const p of CHILI_COLLIDERS)assert.ok(lobbyBlocked(p.x,p.y));
 for(const p of [CHILI_LOOKOUT,[8.1,3.3],[6.55,4.7],[10.03,5.58],[8,9.82]])assert.equal(lobbyBlocked(...p),false);
 assert.equal(TOUR_STOPS.find(s=>s.id==='chili').condition,'chili-condition');
});
