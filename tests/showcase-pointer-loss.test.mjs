import test from 'node:test';
import assert from 'node:assert/strict';
import {createCapturedDirections} from '../dist/art-prototype/showcase/captured-directions.mjs';

function button(){
 const captured=new Set();
 return {setPointerCapture:id=>captured.add(id),hasPointerCapture:id=>captured.has(id),
  releasePointerCapture:id=>captured.delete(id)};
}

test('steering ceases even before the browser delivers lostpointercapture',()=>{
 const held=createCapturedDirections(),left=button(),up=button();
 held.hold(1,left,'left');held.hold(2,up,'up');
 assert.deepEqual([...held.values()],['left','up']);
 left.releasePointerCapture(1);
 assert.deepEqual([...held.values()],['up']);
 held.release(2,up);
 assert.deepEqual([...held.values()],[]);
 held.hold(2,up,'up');
 assert.deepEqual([...held.values()],['up']);
});

test('late pointer loss on the old button does not clear a newly captured direction',()=>{
 const held=createCapturedDirections(),left=button(),right=button();
 held.hold(3,left,'left');
 left.releasePointerCapture(3);
 held.hold(3,right,'right');
 held.release(3,left);
 assert.deepEqual([...held.values()],['right']);
 held.clear();
 assert.deepEqual([...held.values()],[]);
});
