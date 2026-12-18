import test from 'node:test';
import assert from 'node:assert/strict';
import {BAKE_SHED,FARM_RETURN_HREF,isPieLaunch,isPieReturn,saveFarmVisit,markPieFinished,restoreFarmVisit,tabStorage} from '../dist/art-prototype/lobby/farm-route.mjs';
import {createLobby,nearbyLobbyPoint,lobbyBlocked,LOBBY_POINTS} from '../dist/art-prototype/lobby/lobby.js';
const mockStorage=()=>{const data=new Map();return {setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k)}};

test('bake shed is an accessible walk-up station, separate from Granny’s gift pie and the hen house',()=>{
 assert.equal(lobbyBlocked(...BAKE_SHED.position),false);
 assert.equal(nearbyLobbyPoint({...createLobby(),position:BAKE_SHED.position}).id,'bake');
 for(const id of ['pie','coop']){
  const q=LOBBY_POINTS.find(x=>x.id===id);assert.equal(nearbyLobbyPoint({...createLobby(),position:q.position}).id,id);
 }
 const target=new URL(BAKE_SHED.gameHref,'https://example.org/game/art-prototype/lobby/');
 assert.equal(target.pathname,'/game/field-games/');assert.equal(target.hash,'#pie');assert.ok(isPieLaunch(target.search));
 const back=new URL(FARM_RETURN_HREF,target);assert.equal(back.pathname,'/game/art-prototype/lobby/');assert.ok(isPieReturn(back.search));
});

test('completed practice restores the same farm visit once without granting a tournament round',()=>{
 const storage=mockStorage();
 const state={...createLobby({team:'green'}),weather:'rain',dirty:true,hasPie:true,completed:1};
 saveFarmVisit(storage,state);markPieFinished(storage,true);
 const visit=restoreFarmVisit(storage,createLobby());
 for(const field of ['team','weather','dirty','hasPie','gifted','completed'])assert.equal(visit[field],state[field]);
 assert.deepEqual(visit.position,BAKE_SHED.position);assert.equal(visit.finished,true);
 assert.equal(restoreFarmVisit(storage,createLobby()).finished,false);
});

test('early return and blocked session storage keep the route usable',()=>{
 const storage=mockStorage();saveFarmVisit(storage,createLobby());markPieFinished(storage,false);
 assert.equal(restoreFarmVisit(storage,createLobby()).finished,false);
 const blocked={get sessionStorage(){throw Error('disabled')}};
 const fallback=restoreFarmVisit(tabStorage(blocked),createLobby());
 assert.equal(fallback.team,'red');assert.deepEqual(fallback.position,BAKE_SHED.position);
 assert.equal(isPieLaunch('?farm=unknown'),false);
});
