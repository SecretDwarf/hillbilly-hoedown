import test from 'node:test';
import assert from 'node:assert/strict';
import {hayRelayStart,hayRelayAction,hayRelayTick,relayView,CATCH_OPEN,CATCH_CLOSE,BALES_PER_WAGON} from '../dist/field-games/hay-relay.js';
import {hayStart,deliveryTick} from '../dist/field-games/delivery.js';
const load=s=>{hayRelayAction(s);hayRelayTick(s,CATCH_OPEN+.02);hayRelayAction(s);hayRelayAction(s);};
test('the guided relay fills one alternating wagon, swaps roles, and ends after two wagons',()=>{
 const s=hayRelayStart();
 for(let i=0;i<BALES_PER_WAGON;i++)load(s);
 assert.equal(s.phase,'swap');
 assert.deepEqual(s.stackSides,[-1,1,1,-1,-1,1]);
 hayRelayAction(s);assert.equal(s.wagon,2);assert.equal(s.thrower,2);assert.equal(s.catcher,1);
 for(let i=0;i<BALES_PER_WAGON;i++)load(s);
 assert.equal(s.done,true);assert.equal(s.phase,'done');assert.equal(s.loaded.length,6);
 hayRelayAction(s);assert.equal(s.loaded.length,6);
});
test('the guide ignores an early press and a missed bale can be recovered without phantom points',()=>{
 const s=hayRelayStart();
 hayRelayAction(s);hayRelayAction(s);
 assert.equal(relayView(s).canCatch,false);
 assert.equal(s.phase,'flight');
 hayRelayTick(s,CATCH_CLOSE+.1);
 assert.equal(s.phase,'dropped');assert.equal(s.drops,1);assert.equal(s.loaded.length,0);
 hayRelayAction(s);assert.equal(s.phase,'ready');
 load(s);assert.equal(s.loaded.length,1);
});
test('the original moving wagon still rolls and ends separately',()=>{
 const s=hayStart();const start=s.y;deliveryTick(s,1,0,1);assert.ok(s.y>start);assert.equal(s.lane,1);
 for(let i=0;i<30&&!s.done;i++)deliveryTick(s,0,0,1);
 assert.equal(s.done,true);assert.equal(s.loaded.length,0);
});
