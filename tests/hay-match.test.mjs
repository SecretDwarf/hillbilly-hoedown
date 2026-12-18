import test from 'node:test';
import assert from 'node:assert/strict';
import {CATCH_OPEN,BALES_PER_WAGON} from '../dist/field-games/hay-relay.js';
import {HAY_TURN_SECONDS,startHayMatch,beginHayTurn,tickHayMatch,actHayMatch,cancelHayMatch} from '../dist/field-games/hay-match.js';
const stack=(m,delay=0)=>{
 actHayMatch(m);tickHayMatch(m,CATCH_OPEN+.01+delay);actHayMatch(m);actHayMatch(m);
};
const full=(m,delay=0)=>{
 for(let i=0;i<BALES_PER_WAGON;i++)stack(m,delay);
 actHayMatch(m);
 for(let i=0;i<BALES_PER_WAGON;i++)stack(m,delay);
};
test('identical fresh turns count both wagons and faster full load wins',()=>{
 const m=startHayMatch();beginHayTurn(m);full(m,.2);
 assert.equal(m.phase,'break');assert.equal(m.result,null);
 const first=m.turns[0];tickHayMatch(m,90);beginHayTurn(m);
 assert.equal(m.relay.elapsed,0);assert.equal(m.relay.wagon,1);full(m);
 assert.deepEqual(m.result,{scores:{red:12,blue:12},winnerIds:['blue'],tie:false});
 assert.equal(first.stacked,12);
 const result=m.result;tickHayMatch(m,99);actHayMatch(m);beginHayTurn(m);cancelHayMatch(m);
 assert.equal(m.turns.length,2);assert.equal(m.result,result);
});
test('timeout counts stacked bales from the first wagon and does not count a held bale',()=>{
 const m=startHayMatch();beginHayTurn(m);
 for(let i=0;i<BALES_PER_WAGON;i++)stack(m);
 actHayMatch(m);stack(m);actHayMatch(m);tickHayMatch(m,CATCH_OPEN+.01);actHayMatch(m);
 assert.equal(m.relay.phase,'carrying');tickHayMatch(m,999);actHayMatch(m);
 assert.deepEqual(m.turns[0],{team:'red',stacked:7,full:false,elapsedMs:HAY_TURN_SECONDS*1000});
 beginHayTurn(m);stack(m);tickHayMatch(m,999);
 assert.deepEqual(m.result,{scores:{red:7,blue:1},winnerIds:['red'],tie:false});
});
test('an equal partial load ties and cancellation after the first turn never scores',()=>{
 const m=startHayMatch();beginHayTurn(m);stack(m);tickHayMatch(m,99);beginHayTurn(m);stack(m);tickHayMatch(m,99);
 assert.equal(m.result.tie,true);assert.deepEqual(m.result.winnerIds,['red','blue']);
 const aborted=startHayMatch();beginHayTurn(aborted);stack(aborted);tickHayMatch(aborted,99);
 cancelHayMatch(aborted);beginHayTurn(aborted);actHayMatch(aborted);
 assert.equal(aborted.phase,'cancelled');assert.equal(aborted.result,null);assert.deepEqual(aborted.turns,[]);
});