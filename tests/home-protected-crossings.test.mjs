import test from 'node:test';
import assert from 'node:assert/strict';
import {createHomeBuilder} from '../dist/art-prototype/ranch-builder/layout.mjs';
import {homeCrossingZones,homeWalkBounds} from '../dist/art-prototype/homestead/walkway.mjs';

test('H11.02: connected ranch edges reserve crossings on both sides and beyond the first tile',()=>{
 const claims=['west','east','east'];
 const bounds=homeWalkBounds(claims);
 assert.deepEqual(bounds,{minX:-19,maxX:32,minY:.05,maxY:3});
 const zones=homeCrossingZones(claims);
 assert.deepEqual(zones.map(z=>z.x),[-6.5,6.5,19.5]);
 for(const z of zones){
  assert.ok(z.x-z.w/2>bounds.minX&&z.x+z.w/2<bounds.maxX);
  assert.ok(Math.abs(z.y-z.h/2-bounds.minY)<1e-9);
  assert.ok(Math.abs(z.y+z.h/2-bounds.maxY)<1e-9);
 }
 assert.deepEqual(homeCrossingZones([]),[]);
});

test('H11.02: placement, rotation and reload cannot block an owned crossing',()=>{
 const saved=new Map();
 const storage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)};
 const key='storybook.ranch.v1.h1102';
 const builder=createHomeBuilder({profileId:'h1102',storage,canEdit:()=>true,claims:['west','east','east']});
 assert.equal(builder.place(6.5,1.5),'Blocked by protected ranch crossing');
 assert.equal(builder.place(-6.5,1.5),'Blocked by protected ranch crossing');
 assert.equal(builder.place(19.5,1.5),'Blocked by protected ranch crossing');
 assert.equal(builder.layout.coop,null);
 assert.equal(builder.place(19.5,-1),null);
 assert.equal(builder.rotate(),'Blocked by protected ranch crossing');
 assert.equal(builder.layout.coop.degrees,0);
 assert.equal(builder.save(),null);
 const safe=saved.get(key);
 assert.equal(builder.reload(),null);
 assert.deepEqual(builder.layout.coop,{x:19.5,y:-1,degrees:0});

 // A previously stored overlay in the corridor cannot replace the safe draft.
 saved.set(key,JSON.stringify({version:1,coop:{x:6.5,y:1.5,degrees:0}}));
 assert.equal(builder.reload(),'Blocked by protected ranch crossing');
 assert.deepEqual(builder.layout.coop,{x:19.5,y:-1,degrees:0});
 assert.equal(builder.save(),null);
 assert.equal(saved.get(key),safe);
});
