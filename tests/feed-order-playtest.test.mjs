import test from 'node:test';
import assert from 'node:assert/strict';
import {loads,bays,feedStart,feedOrder,deliveryAction,braceFeed,returnFeed,deliveryTick} from '../dist/field-games/delivery.js';
const position=(s,p)=>{[s.x,s.y]=p;};
function collect(s,id){position(s,loads[id]);if(id===s.heavy)braceFeed(s);deliveryAction(s);}
function deliver(s,id){collect(s,id);position(s,bays[s.dest[id]]);deliveryAction(s);}
test('an order names all four sacks and destinations; wrong pickups and bays are recoverable',()=>{
 const s=feedStart(()=>.3),[first,second]=s.order;
 const rows=feedOrder(s);
 assert.equal(rows.length,4);assert.equal(rows[0].status,'Next');assert.ok(rows.every(r=>r.name&&r.bay));
 position(s,loads[second]);deliveryAction(s);assert.equal(s.carrying,null);assert.match(s.note,/Pick up .* first/);
 collect(s,first);
 position(s,bays[1-s.dest[first]]);deliveryAction(s);
 assert.equal(s.carrying,first);assert.equal(s.delivered.length,0);assert.match(s.note,/still safe/);
 returnFeed(s);assert.equal(feedOrder(s)[0].status,'Next');deliver(s,first);
 assert.deepEqual(feedOrder(s).slice(0,2).map(r=>r.status),['Delivered','Next']);
});
test('timeout retains delivered sacks and names remaining items; full completion has no missing items',()=>{
 const partial=feedStart(()=>.2);
 deliver(partial,partial.order[0]);deliveryTick(partial,0,0,35);
 assert.deepEqual(feedOrder(partial).map(r=>r.status),['Delivered','Missing','Missing','Missing']);
 const full=feedStart(()=>.8);
 for(const id of full.order)deliver(full,id);
 assert.equal(full.done,true);assert.equal(full.delivered.length,4);
 assert.ok(feedOrder(full).every(r=>r.status==='Delivered'));
});
