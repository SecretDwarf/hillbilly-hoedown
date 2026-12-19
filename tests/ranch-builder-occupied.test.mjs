import test from 'node:test';
import assert from 'node:assert/strict';
import {createHomeBuilder} from '../dist/art-prototype/ranch-builder/layout.mjs';

function fixture(options={}){
 const rows=new Map(),writes=[];
 const storage={getItem:key=>rows.get(key)??null,setItem:(key,value)=>{writes.push(key);rows.set(key,value);}};
 const profileId='home',key='storybook.ranch.v1.'+profileId;
 const enter=()=>createHomeBuilder({profileId,storage,canEdit:()=>true,...options});
 return {key,rows,writes,enter};
}

test('new placement cannot overwrite a saved hen house, even on a free spot',()=>{
 const {key,rows,writes,enter}=fixture();
 const builder=enter();
 assert.equal(builder.placeNew(0,3),null);
 assert.equal(builder.save(),null);
 const bytes=rows.get(key);
 const fresh=enter();
 assert.equal(fresh.reload(),null);
 const original=fresh.layout;
 assert.equal(fresh.previewCoop(2,3).reason,'Blocked by your existing hen house','the center is clear but the footprint intersects');
 assert.equal(fresh.placeNew(2,3),'Blocked by your existing hen house');
 assert.equal(fresh.placeNew(0,3),'Blocked by your existing hen house');
 assert.equal(fresh.placeNew(4,3),'A hen house is already placed');
 assert.equal(fresh.layout,original);
 assert.equal(fresh.undo(),'Nothing to undo');
 assert.equal(rows.get(key),bytes);
 assert.deepEqual(writes,[key]);
 // Moving the same structure is a different operation and must not collide with itself.
 assert.equal(fresh.place(1,3),null);
 assert.deepEqual(fresh.layout.coop,{x:1,y:3,degrees:0});
 assert.equal(rows.get(key),bytes);
});

test('additional authored personal footprints are checked by preview, placement and reload',()=>{
 const build=Object.freeze({x:11,y:4,w:2,h:2,label:'personal shed'});
 const {key,rows,writes,enter}=fixture({claims:['east'],personalBuilds:[build]});
 const builder=enter();
 const bytes='{"version":1,"coop":{"x":16,"y":4,"degrees":0}}';
 rows.set(key,bytes);
 assert.equal(builder.reload(),null);
 const original=builder.layout;
 assert.equal(builder.previewCoop(13,4).reason,'Blocked by personal shed');
 assert.equal(builder.place(13,4),'Blocked by personal shed');
 assert.equal(builder.layout,original);
 assert.equal(rows.get(key),bytes);
 assert.deepEqual(writes,[]);
 rows.set(key,'{"version":1,"coop":{"x":13,"y":4,"degrees":0}}');
 assert.equal(builder.reload(),'Blocked by personal shed');
 assert.equal(builder.layout,original);
 assert.deepEqual(build,{x:11,y:4,w:2,h:2,label:'personal shed'});
});
