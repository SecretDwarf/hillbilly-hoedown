import test from 'node:test';
import assert from 'node:assert/strict';
import {tryCarry,tryDrop,tryTransfer,ownerOf,itemHeldBy} from '../dist/field-games/carry.js';
import {feedStart,hayStart,deliveryAction,dropFeed,feedPosition,feedOrder,loads,swath,bays} from '../dist/field-games/delivery.js';
import {hayRelayAction,hayRelayStart,hayRelayTick,CATCH_OPEN,CATCH_CLOSE} from '../dist/field-games/hay-relay.js';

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

test('T03.02: an illegal drop leaves the owner unchanged and a legal drop is recoverable',()=>{
 const initial=tryCarry([],1,'sack').held;
 const valid=([x,y])=>x>=0&&x<=3&&y>=0&&y<=3;
 assert.deepEqual(tryDrop(initial,2,'sack',[1,1],valid),{status:'not-owner',held:initial});
 for(const point of [[4,1],[NaN,0],null]){
  assert.deepEqual(tryDrop(initial,1,'sack',point,valid),{status:'blocked',held:initial});
 }
 const point=[1,2],dropped=tryDrop(initial,1,'sack',point,valid);
 point[0]=99;
 assert.deepEqual(dropped.ground,{objectId:'sack',position:[1,2]});
 assert.equal(ownerOf(dropped.held,'sack'),null);
 assert.equal(ownerOf(tryCarry(dropped.held,2,'sack').held,'sack'),2);
});

test('T03.02: a dropped Feed Store sack stays at the legal spot until picked up again',()=>{
 const s=feedStart(()=>.3),id=s.order[0],other=s.order[1];
 [s.x,s.y]=loads[id];deliveryAction(s);
 assert.equal(s.carrying,id);
 assert.equal(dropFeed(s,[99,0]),'blocked');
 assert.equal(dropFeed(s,loads[other].slice(0,2)),'blocked');
 assert.equal(s.carrying,id);
 [s.x,s.y]=[0,0];
 assert.equal(dropFeed(s),'dropped');
 assert.deepEqual(feedPosition(s,id),[0,0]);
 assert.equal(s.carrying,null);
 assert.deepEqual(s.delivered,[]);
 assert.equal(feedOrder(s)[0].status,'Dropped');
 [s.x,s.y]=loads[id];deliveryAction(s);
 assert.equal(s.carrying,null,'old rack location cannot pick up the dropped sack');
 [s.x,s.y]=feedPosition(s,id);deliveryAction(s);
 assert.equal(s.carrying,id);
 assert.equal(ownerOf(s.held,id),'player');
 [s.x,s.y]=bays[s.dest[id]];deliveryAction(s);
 assert.deepEqual(s.delivered,[id]);
 assert.equal(s.carrying,null);
});

test('T03.03: transfer replaces one owner only when there is acceptance and room',()=>{
 const first=tryCarry([],1,'bale').held;
 const full=tryCarry(first,2,'toolbox').held;
 assert.deepEqual(tryTransfer(first,1,2,'bale',false),{status:'not-accepted',held:first});
 assert.deepEqual(tryTransfer(first,3,2,'bale',true),{status:'not-owner',held:first});
 assert.deepEqual(tryTransfer(full,1,2,'bale',true),{status:'hands-full',held:full});
 const result=tryTransfer(first,1,2,'bale',true);
 assert.equal(result.status,'transferred');
 assert.deepEqual(result.held,[{actorId:2,objectId:'bale'}]);
 assert.equal(itemHeldBy(result.held,1),null);
 assert.equal(ownerOf(result.held,'bale'),2);
 assert.deepEqual(tryTransfer(result.held,1,2,'bale',true),{status:'not-owner',held:result.held});
 assert.equal(ownerOf(first,'bale'),1,'old snapshot is not mutated');
});

test('T03.03: the live relay moves the same bale from thrower to catcher without duplication',()=>{
 const s=hayRelayStart(),bale='hay:1:0';
 hayRelayAction(s);
 assert.equal(ownerOf(s.held,bale),s.thrower);
 hayRelayAction(s);
 assert.equal(ownerOf(s.held,bale),s.thrower,'early catch cannot release the source');
 hayRelayTick(s,CATCH_CLOSE+.01);
 assert.equal(s.phase,'dropped');
 assert.equal(ownerOf(s.held,bale),null,'dropped bale has no owner');
 assert.deepEqual(s.loaded,[]);
 hayRelayAction(s);
 hayRelayAction(s);
 hayRelayTick(s,CATCH_OPEN+.01);
 hayRelayAction(s);
 assert.equal(s.phase,'carrying');
 assert.deepEqual(s.held,[{actorId:s.catcher,objectId:bale}]);
 assert.equal(itemHeldBy(s.held,s.thrower),null);
 hayRelayAction(s);
 assert.deepEqual(s.loaded,[0]);
 assert.equal(ownerOf(s.held,bale),null);
});
