import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {INTERACTION_ACTIONS,INTERACTION_STATES,interactionCue,interactionArtSnapshot,drawInteractionGlyph,projectInteractionAnchor} from '../dist/art-prototype/interface/interaction-indicators.mjs';
import {interactionArtScene} from '../dist/art-prototype/interface/interaction-demo.mjs';
import {createInterfaceDemo} from '../dist/art-prototype/interface/interface.js';

test('all action and eligibility combinations show explicit status without falsely offering controls',()=>{
 for(const action of Object.keys(INTERACTION_ACTIONS))for(const status of Object.keys(INTERACTION_STATES))for(const input of ['keyboard','touch']){
  const cue=interactionCue(interactionArtSnapshot(action,status,input));
  assert.equal(cue.action,action);assert.equal(cue.status,status);
  assert.equal(cue.input,status==='available'?(input==='keyboard'?'E':'USE'):null);
  assert.equal(cue.progress,status==='working'?.55:null);
  assert.ok(cue.label&&cue.target&&cue.reason);
 }
 for(const snapshot of [null,{}, {action:'bogus',status:'available'},{action:'use',status:'bogus'},{action:'use',status:'available',paused:true},{action:'use',status:'available',hidden:true}])assert.equal(interactionCue(snapshot),null);
 assert.equal(interactionCue({action:'use',status:'working',progress:NaN}).progress,null);
 assert.equal(interactionCue({action:'use',status:'working',progress:1.1}).progress,null);
 assert.equal(interactionCue({action:'use',status:'available',input:'invented'}).input,null);
});
test('each action has a distinct deterministic, normalized canvas pictogram',()=>{
 function glyph(id){
  const calls=[];
  const ctx=new Proxy({},{
   get:(_,key)=>(...args)=>calls.push([key,...args]),
   set:(_,key,value)=>{calls.push([key,value]);return true;},
  });
  drawInteractionGlyph(ctx,id,0,0,24);
  assert.equal(calls[0][0],'save');assert.equal(calls.at(-1)[0],'restore');
  assert.ok(calls.some(([op])=>op==='stroke'));
  for(const [op,...args] of calls)if(['moveTo','lineTo'].includes(op))assert.ok(args.every(v=>Number.isFinite(v)&&v>=0&&v<=24));
  return JSON.stringify(calls);
 }
 const keys=Object.keys(INTERACTION_ACTIONS);
 assert.equal(new Set(keys.map(glyph)).size,keys.length);
 for(const key of keys)assert.equal(glyph(key),glyph(key));
 assert.throws(()=>drawInteractionGlyph({},'wrong',0,0,24),RangeError);
});
test('world-anchor projection matches the existing perspective and rejects invalid, behind or offscreen points',()=>{
 const camera={eye:[0,5,0],target:[0,0,0],zoom:2,width:800,height:400};
 assert.deepEqual(projectInteractionAnchor([0,0,0],camera),{x:400,y:200});
 assert.deepEqual(projectInteractionAnchor([-1,0,0],camera),{x:480,y:200});
 assert.equal(projectInteractionAnchor([0,6,0],camera),null);
 assert.equal(projectInteractionAnchor([-100,0,0],camera),null);
 assert.equal(projectInteractionAnchor([0,0,0],{...camera,width:0}),null);
 assert.equal(projectInteractionAnchor([0,0,0],{...camera,target:camera.eye}),null);
});
test('every sample scene assembles original meshes and projects a safe central anchor at desktop and phone sizes',()=>{
 const camera={eye:[1.6,4.1,3.2],target:[0,0,.55],zoom:2.85};
 const sizes=[[1020,620],[828,203],[651,195],[366,390]];
 for(const action of Object.keys(INTERACTION_ACTIONS))for(const status of Object.keys(INTERACTION_STATES)){
  const scene=interactionArtScene(action,status,'red');
  assert.equal(scene.props.length,3);
  for(const p of scene.props)assert.ok(p.data.length>0&&p.data.length%18===0&&p.data.every(Number.isFinite));
  for(const [width,height] of sizes){
   const p=projectInteractionAnchor(scene.anchor,{...camera,width,height});
   assert.ok(p&&p.x>=65&&p.x<=width-65&&p.y>=35&&p.y<=height-60);
  }
 }
});
test('the existing interface review has one marker and feedback card, no independent action handler or state change',()=>{
 const html=readFileSync(new URL('../dist/art-prototype/interface/index.html',import.meta.url),'utf8');
 assert.equal((html.match(/id="interaction-marker"/g)||[]).length,1);assert.equal((html.match(/id="interaction-status"/g)||[]).length,1);
 assert.match(html,/projectInteractionAnchor\(interactionReview.anchor/);
 assert.match(html,/interaction-key'\)\.hidden=!cue\.input/);
 assert.match(html,/for\(const id of \['interaction-action','interaction-state','interaction-input'\]\)\$\(id\)\.onchange=updateInteractionArt/);
 const state=createInterfaceDemo(),copy=structuredClone(state);
 for(const action of Object.keys(INTERACTION_ACTIONS))interactionCue(interactionArtSnapshot(action,'available','touch'));
 assert.deepEqual(state,copy);
});
