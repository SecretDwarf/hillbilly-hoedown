import test from 'node:test';
import assert from 'node:assert/strict';
import {interactionAvailability,interactionReadiness,starterInteraction} from '../dist/art-prototype/homestead/interaction-readiness.mjs';

test('T01.01: readiness requires both a usable target and a position inside its boundaries',()=>{
 const bounds=Object.freeze({minX:1,maxX:3,minY:0,maxY:2});
 const position=Object.freeze({x:1,y:2});
 assert.deepEqual(interactionReadiness(position,bounds),{inRange:true,ready:true});
 assert.deepEqual(interactionReadiness(position,bounds,false),{inRange:true,ready:false});
 for(const pos of [{x:.99,y:2},{x:3.01,y:2},{x:1,y:-.01},{x:1,y:2.01},{x:NaN,y:0},null]){
  assert.deepEqual(interactionReadiness(pos,bounds),{inRange:false,ready:false});
 }
 assert.deepEqual(interactionReadiness(position,null),{inRange:false,ready:false});
});
test('T01.01: the porch and barn are separate targets with an unhighlighted approach gap',()=>{
 assert.equal(starterInteraction({x:4,y:.55}),'granny');
 assert.equal(starterInteraction({x:-4,y:.55}),'barn');
 assert.equal(starterInteraction({x:2.2,y:1.55}),'granny');
 assert.equal(starterInteraction({x:-5.8,y:.05}),'barn');
 for(const p of [{x:0,y:.55},{x:4,y:1.56},{x:-6,y:.55},{x:4,y:-.1}]){
  assert.equal(starterInteraction(p),null);
 }
});

test('T01.02: unavailable interactions explain range and busy states separately',()=>{
 assert.deepEqual(interactionAvailability(),{state:'blocked',target:null,reason:'Move closer to Granny or the barn to interact.'});
 assert.deepEqual(interactionAvailability({target:'barn'}),{state:'ready',target:'barn',reason:''});
 assert.deepEqual(interactionAvailability({target:'granny',busy:'panel'}),
  {state:'busy',target:'granny',reason:'Close the current panel before interacting again.'});
 assert.deepEqual(interactionAvailability({busy:'travel'}),
  {state:'busy',target:null,reason:'A ranch trip is already starting.'});
});
