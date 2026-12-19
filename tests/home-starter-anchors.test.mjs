import test from 'node:test';
import assert from 'node:assert/strict';
import { STARTER_HOME, STARTER_PROTECTED_ZONES } from '../dist/art-prototype/homestead/starter-anchors.mjs';
import {STARTER_PATH,STARTER_PATH_ZONE} from '../dist/art-prototype/homestead/walkway.mjs';
import { createBuilder,createHomeBuilder } from '../dist/art-prototype/ranch-builder/layout.mjs';

test('starter porch and barn are immutable and load at the same coordinates again', async () => {
  const reloaded = await import('../dist/art-prototype/homestead/starter-anchors.mjs?reload');
  assert.deepEqual(reloaded.STARTER_HOME, STARTER_HOME);
  assert.deepEqual(STARTER_HOME.porch.position, [4,-1.55,.35]);
  assert.deepEqual(STARTER_HOME.barn.position, [-4,-4.6,0]);
  assert.throws(()=>{STARTER_HOME.porch.position[0]=0;},TypeError);
});

test('the protected footprint data rejects placing a coop on either starter feature', () => {
  const builder = createBuilder({
    profileId:'starter-anchors-test', storage:{getItem:()=>null}, canEdit:()=>true,
    bounds:{x:0,y:-.5,w:13,h:13}, zones:STARTER_PROTECTED_ZONES,
  });
  assert.match(builder.place(4,-1.5),/^Blocked by Granny/);
  assert.match(builder.place(-4,-4.5),/^Blocked by starter barn/);
  assert.equal(builder.layout.coop,null);
  assert.equal(builder.reload(),null);
  assert.match(builder.place(4,-1.5),/^Blocked by Granny/);
  assert.match(builder.place(-4,-4.5),/^Blocked by starter barn/);
});

test('Home Builder protects the authored path and both fixed fixtures without changing a saved layout',()=>{
 const key='storybook.ranch.v1.home',writes=[],raw='{"version":1,"coop":{"x":3,"y":3,"degrees":0}}';
 const storage={getItem:k=>k===key?raw:null,setItem:(...args)=>writes.push(args)};
 const builder=createHomeBuilder({profileId:'home',storage,canEdit:()=>true,claims:['east']});
 assert.equal(builder.reload(),null);
 const placed=builder.layout;
 const fixedBefore=JSON.stringify({STARTER_HOME,STARTER_PATH});
 assert.deepEqual(STARTER_PATH_ZONE,{x:0,y:.35,w:12.8,h:2,label:'protected starter path'});
 for(const [x,y,reason] of [[4,-1.5,/^Blocked by Granny/],[-4,-4.5,/^Blocked by starter barn/],
  [0,.5,/^Blocked by protected starter path/],[0,2,/^Blocked by protected starter path/]]){
  assert.match(builder.previewCoop(x,y).reason,reason);
  assert.match(builder.place(x,y),reason);
  assert.equal(builder.layout,placed);
 }
 const empty=createHomeBuilder({profileId:'home',canEdit:()=>true});
 assert.equal(empty.previewCoop(0,2.5).reason,null,'the nearest non-overlapping row remains available');
 assert.match(builder.undo(),/Nothing/);
 assert.deepEqual(writes,[]);
 assert.equal(storage.getItem(key),raw);
 assert.equal(JSON.stringify({STARTER_HOME,STARTER_PATH}),fixedBefore);
});
