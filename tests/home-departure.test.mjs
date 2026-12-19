import test from 'node:test';
import assert from 'node:assert/strict';
import {readHomeDeparture,recordHomeDeparture} from '../dist/art-prototype/travel/home-departure.mjs';

function tab(){
 const m=new Map();
 return {writes:0,getItem:key=>m.get(key)??null,setItem(key,val){this.writes++;m.set(key,val);}};
}
test('one same-tab marker per departure preserves the initial pose',()=>{
 const storage=tab(),pose={x:-1.25,y:1.1,angle:0};
 assert.equal(recordHomeDeparture('test-hen-123','hen-house',pose,storage),true);
 pose.x=6;
 assert.equal(recordHomeDeparture('test-hen-123','hen-house',pose,storage),false);
 assert.equal(recordHomeDeparture('test-hen-123','hay-yard',pose,storage),false);
 assert.equal(storage.writes,1);
 assert.deepEqual(readHomeDeparture('test-hen-123','hen-house',storage).pose,{x:-1.25,y:1.1,angle:0});
 assert.equal(readHomeDeparture('test-hen-123','hay-yard',storage),null);
 assert.equal(readHomeDeparture('test-hen-123','hen-house',tab()),null);
 assert.equal(recordHomeDeparture('test-hay-456','hay-yard',pose,storage),true);
 assert.equal(storage.writes,2);
 assert.equal(readHomeDeparture('test-hen-123','hen-house',storage),null);
 assert.equal(readHomeDeparture('test-hay-456','hay-yard',storage).pose.x,6);
});
test('invalid or blocked captures do not create usable markers',()=>{
 const storage=tab(),pose={x:0,y:1,angle:0};
 for(const venue of [null,'hay','home','creek-dock'])assert.equal(recordHomeDeparture('test-123',venue,pose,storage),false);
 assert.equal(recordHomeDeparture('test-123','hay-yard',{...pose,x:Infinity},storage),false);
 assert.equal(storage.writes,0);
 const blocked={getItem(){throw Error('denied');}};
 assert.equal(recordHomeDeparture('test-123','hay-yard',pose,blocked),false);
 assert.equal(readHomeDeparture('test-123','hay-yard',blocked),null);
});
