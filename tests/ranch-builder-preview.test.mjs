import test from 'node:test';
import assert from 'node:assert/strict';
import {createHomeBuilder,DEFAULT_LAYOUT,coopFootprint} from '../dist/art-prototype/ranch-builder/layout.mjs';
import {homeTileEdges} from '../dist/art-prototype/homestead/walkway.mjs';

test('preview snaps the center and fully encloses the physical footprint in authored cells',()=>{
 const claims=['west','east'];
 const builder=createHomeBuilder({profileId:'home',claims,canEdit:()=>true});
 const {step,x,w}=builder.previewGrid,{left,right}=homeTileEdges(claims);
 assert.deepEqual([x-w/2,x+w/2],[left,right]);
 assert.equal(step,.5);
 for(const [x,y] of [[1.24,-2.76],[-3.74,2.26],[0,0],[left,0]]){
  const p=builder.previewCoop(x,y);
  assert.equal(p.x,Math.round(x/step)*step+0);
  assert.equal(p.y,Math.round(y/step)*step+0);
  const {w,h}=coopFootprint(p),f=p.footprint,c=p.cells;
  assert.ok(Math.abs(f.right-f.left-w)<1e-10&&Math.abs(f.bottom-f.top-h)<1e-10);
  assert.ok(c.left<=f.left&&c.top<=f.top&&c.right>=f.right&&c.bottom>=f.bottom);
  for(const edge of ['left','right','top','bottom']){
   assert.equal(c[edge]%step+0,0);
   assert.ok(Math.abs(c[edge]-f[edge])<step,'envelope contains only cells the footprint touches');
  }
 }
 assert.equal(builder.previewCoop(Infinity,0),null);
 assert.deepEqual(builder.layout,DEFAULT_LAYOUT);
});

test('preview and placement share snapping, and the saved orientation drives footprint size',()=>{
 const builder=createHomeBuilder({profileId:'home',canEdit:()=>true});
 const x=2.76,y=2.24;
 const preview=builder.previewCoop(x,y);
 assert.equal(builder.place(x,y),null);
 assert.deepEqual(builder.layout.coop,{x:preview.x,y:preview.y,degrees:preview.degrees});
 assert.equal(builder.rotate(),null);
 const rotated=builder.previewCoop(x,y);
 assert.equal(rotated.degrees,90);
 assert.ok(rotated.footprint.right-rotated.footprint.left<preview.footprint.right-preview.footprint.left);
 assert.ok(rotated.footprint.bottom-rotated.footprint.top>preview.footprint.bottom-preview.footprint.top);
 assert.deepEqual(builder.layout.coop,{x:preview.x,y:preview.y,degrees:90});
});
