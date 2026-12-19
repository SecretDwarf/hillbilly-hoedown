import test from 'node:test';
import assert from 'node:assert/strict';
import {createHomeBuilder} from '../dist/art-prototype/ranch-builder/layout.mjs';
import {resolveHomeReturn,STARTER_HOME} from '../dist/art-prototype/homestead/starter-anchors.mjs';
import {starterInteraction} from '../dist/art-prototype/homestead/interaction-readiness.mjs';

test('approaches remain clear beyond the edge of the starter path',()=>{
 const builder=createHomeBuilder({profileId:'home',canEdit:()=>true});
 for (const [x,id,label] of [[4,'granny','porch entrance'],[-4,'barn','barn entrance']]){
  assert.equal(starterInteraction({x,y:1.5}),id);
  assert.equal(builder.previewCoop(x,2.5).reason,'Blocked by '+label);
  assert.equal(builder.place(x,2.5),'Blocked by '+label);
  assert.equal(builder.previewCoop(x,3).reason,null,'nearby clear ground remains buildable');
 }
 assert.deepEqual(resolveHomeReturn({scene:'home',anchor:'road'}),[0,.55,0]);
 assert.deepEqual(resolveHomeReturn({scene:'home',anchor:'noticeboard'}),[4,.55,0]);
 assert.deepEqual(STARTER_HOME.barn.position,[-4,-4.6,0]);
 assert.equal(builder.layout.coop,null);
});

test('owned land with authored water rejects a footprint that clips its bank, even on reload',()=>{
 const key='storybook.ranch.v1.home';
 let bytes=null,writes=0;
 const storage={getItem:k=>k===key?bytes:null,setItem:(k,v)=>{assert.equal(k,key);bytes=v;writes++;}};
 const pond=Object.freeze({x:12,y:4,w:2,h:2,label:'pond water'});
 const builder=createHomeBuilder({profileId:'home',claims:['east'],waterZones:[pond],storage,canEdit:()=>true});
 assert.equal(builder.place(15,4),null);
 assert.equal(builder.save(),null);
 const safe=builder.layout,saved=bytes;
 assert.equal(builder.previewCoop(10,4).reason,'Blocked by pond water','the center is dry but one edge clips water');
 assert.equal(builder.place(10,4),'Blocked by pond water');
 assert.equal(builder.layout,safe);
 assert.equal(bytes,saved);
 assert.equal(writes,1);
 bytes=JSON.stringify({version:1,coop:{x:10,y:4,degrees:0}});
 assert.equal(builder.reload(),'Blocked by pond water');
 assert.equal(builder.layout,safe);
 assert.deepEqual(pond,{x:12,y:4,w:2,h:2,label:'pond water'});
});
