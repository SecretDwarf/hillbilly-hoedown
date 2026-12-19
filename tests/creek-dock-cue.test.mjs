import test from 'node:test';
import assert from 'node:assert/strict';
import {dockCue} from '../dist/art-prototype/creek-venue/dock-cue.mjs';
import {openCreekPilot,creekGuide} from '../dist/art-prototype/creek-venue/ferry-pilot.mjs';

test('creek gives a single docking sound and a persistent text cue only at the far dock',()=>{
 const pilot=openCreekPilot();
 const silence={text:null,sound:null};
 assert.deepEqual(dockCue('loading',pilot.view().phase),silence);
 pilot.load();
 pilot.load();
 pilot.launch();
 assert.deepEqual(dockCue('loading',pilot.view().phase),silence);
 let dock;
 for(let i=0;i<600&&pilot.view().phase==='crossing';i++){
  const previous=pilot.view();
  pilot.tick(creekGuide(previous),1/60);
  const current=pilot.view();
  dock=dockCue(previous.phase,current.phase);
  if(current.phase==='crossing')assert.deepEqual(dock,silence);
  assert.equal(current.delivered,0);
 }
 assert.equal(pilot.view().phase,'docked');
 assert.match(dock.text,/^Docked at the far bank\. Unload/);
 assert.equal(dock.sound,'land');
 pilot.tick(0,1/60);
 assert.deepEqual(dockCue('docked',pilot.view().phase),{text:dock.text,sound:null});
 pilot.unload();
 assert.equal(pilot.view().delivered,2);
 assert.deepEqual(dockCue('docked',pilot.view().phase),silence);
 assert.deepEqual(dockCue('crossing','cancelled'),silence);
 assert.deepEqual(dockCue('crossing','result'),silence);
});
