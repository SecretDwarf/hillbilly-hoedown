import test from 'node:test';
import assert from 'node:assert/strict';
import {openCreekPilot,creekGuide} from '../dist/art-prototype/creek-venue/ferry-pilot.mjs';

function onWater(){
 const p=openCreekPilot();p.launch();assert.equal(p.view().phase,'loading');
 p.load();p.load();p.load();assert.equal(p.view().cargo,2);
 p.launch();assert.equal(p.view().phase,'crossing');return p;
}
test('actual ferry physics reach far bank; only explicit unloading counts',()=>{
 const p=onWater();
 for(let i=0;i<600&&p.view().phase==='crossing';i++){
  p.tick(creekGuide(p.view()),1/60);
  assert.equal(p.view().delivered,0);
 }
 assert.equal(p.view().phase,'docked');
 assert.equal(p.view().cargo,2);
 p.unload();p.unload();
 assert.deepEqual([p.view().phase,p.view().cargo,p.view().delivered],['result',0,2]);
});
test('a real spill enables at most one rescue and cancellation awards nothing',()=>{
 const p=onWater();
 for(let i=0;i<500&&!p.view().canRecover&&p.view().phase==='crossing';i++)p.tick(1,1/60);
 assert.ok(p.view().lost>0);
 assert.equal(p.view().canRecover,true);
 p.recover();p.recover();
 assert.equal(p.view().recovered,1);
 assert.equal(p.view().canRecover,false);
 p.cancel();p.unload();assert.equal(p.view().delivered,0);
});

test('one farmhand pass moves a single pending melon without loading or scoring it',()=>{
 const p=openCreekPilot();
 assert.equal(p.requestPass(),true);
 assert.equal(p.requestPass(),false);
 assert.equal(p.view().bankPass.progress,0);
 p.tick(0,.05);
 assert.ok(p.view().bankPass.progress>0 && p.view().bankPass.progress<1);
 assert.equal(p.load(),false);
 p.launch();
 assert.equal(p.view().phase,'loading');
 for(let i=0;i<20;i++)p.tick(0,.05);
 assert.deepEqual(p.view().bankPass,{progress:1,slot:0});
 assert.equal(p.view().delivered,0);
 assert.equal(p.view().cargo,0);
 assert.equal(p.load(),true);
 assert.equal(p.view().bankPass,null);
 assert.equal(p.view().cargo,1);
 assert.equal(p.requestPass(),true);
 p.cancel();
 assert.equal(p.view().bankPass,null);
 assert.equal(p.requestPass(),false);
 assert.equal(p.unload(),undefined);
});
