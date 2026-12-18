import {test} from 'node:test';
import assert from 'node:assert/strict';
import {butterStationProps,BUTTER_STATES,BUTTER_LOOKOUT,BUTTER_COLLIDERS} from '../dist/art-prototype/stations/stations.js';
import {createLobbyScene} from '../dist/art-prototype/lobby/layout.js';
import {lobbyBlocked,nearbyLobbyPoint,createLobby} from '../dist/art-prototype/lobby/lobby.js';
import {TOUR_STOPS} from '../dist/art-prototype/lobby/asset-tour.mjs';
test('butter display reuses the fixed churn and table while swapping the food',()=>{
 const [cream,butter]=BUTTER_STATES.map(butterStationProps);
 assert.deepEqual(cream.map(p=>p.id),['butter-table','butter-churn']);
 assert.deepEqual(cream.map(p=>p.position),butter.map(p=>p.position));
 for(const p of [...cream,...butter])assert.ok(p.data.length>0&&p.data.length%18===0&&p.data.every(Number.isFinite));
 assert.notDeepEqual(cream[0].data,butter[0].data);
 assert.notDeepEqual(cream[1].data,butter[1].data);
 assert.throws(()=>butterStationProps('done'),RangeError);
 const geometry=butterCondition=>createLobbyScene({butterCondition}).meshes.find(m=>m.id==='objects').data;
 assert.notDeepEqual(geometry('cream'),geometry('butter'));
});
test('butter station leaves the two paths past Granny’s side of the ranch clear',()=>{
 for(const p of BUTTER_COLLIDERS)assert.ok(lobbyBlocked(p.x,p.y));
 for(const at of [BUTTER_LOOKOUT,[-4.58,-2.4],[-6,-1.83],[-3.24,-.78],[-1.8,-2.8]])assert.equal(lobbyBlocked(...at),false);
 assert.equal(nearbyLobbyPoint({...createLobby(),position:[-4.58,-2.4]})?.id,'well');
 assert.equal(TOUR_STOPS.find(s=>s.id==='butter').condition,'butter-condition');
});
