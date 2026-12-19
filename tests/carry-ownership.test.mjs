import test from 'node:test';
import assert from 'node:assert/strict';
import {tryCarry,ownerOf,itemHeldBy} from '../dist/field-games/carry.js';
import {feedStart,hayStart,deliveryAction,loads,swath,bays} from '../dist/field-games/delivery.js';
import {hayRelayAction,hayRelayStart,CATCH_OPEN} from '../dist/field-games/hay-relay.js';

test('T03.01: a second player cannot carry an object already held by the first',()=>{
 const empty=Object.freeze([]);
 for(const object of ['corn-sack','hay-bale','melon','newspaper','toolbox',0]){
  const {status,held}=tryCarry(empty,0,object);
  assert.equal(status,'picked-up');
  assert.equal(ownerOf(held,object),0);
  assert.equal(itemHeldBy(held,0),object);
  assert.equal(itemHeldBy(held,1),null);
  assert.equal(tryCarry(held,0,object).status,'already-held');
  assert.deepEqual(tryCarry(held,1,object),{status:'occupied',held});
  assert.strictEqual(tryCarry(held,1,object).held,held);
  assert.equal(tryCarry(held,0,'another item').status,'hands-full');
  assert.equal(tryCarry(held,null,object).status,'invalid');
  assert.equal(held.length,1);
  assert.equal(empty.length,0);
 }
});

test('T03.01: Feed Store and both Hay pickups use the same ownership record',()=>{
 const feed=feedStart(()=>.3),i=feed.order[0];
 [feed.x,feed.y]=loads[i];
 deliveryAction(feed);
 assert.equal(feed.carrying,i);
 assert.equal(ownerOf(feed.held,i),'player');
 assert.equal(tryCarry(feed.held,'farmhand',i).status,'occupied');
 [feed.x,feed.y]=bays[feed.dest[i]];
 deliveryAction(feed);
 assert.equal(feed.carrying,null);
 assert.equal(ownerOf(feed.held,i),null);
 assert.deepEqual(feed.delivered,[i]);

 const hay=hayStart();
 hay.y=swath[0][1];
 deliveryAction(hay);
 assert.equal(ownerOf(hay.held,0),'player');
 assert.equal(hay.carrying,0);
 assert.equal(tryCarry(hay.held,'farmhand',0).status,'occupied');
 deliveryAction(hay);
 assert.equal(hay.carrying,null);
 assert.deepEqual(hay.loaded,[0]);

 const relay=hayRelayStart();
 hayRelayAction(relay);
 relay.flight=CATCH_OPEN;
 hayRelayAction(relay);
 assert.equal(relay.phase,'carrying');
 assert.equal(ownerOf(relay.held,'hay:1:0'),relay.catcher);
 assert.equal(tryCarry(relay.held,relay.thrower,'hay:1:0').status,'occupied');
 hayRelayAction(relay);
 assert.equal(relay.held.length,0);
 assert.deepEqual(relay.loaded,[0]);
});
