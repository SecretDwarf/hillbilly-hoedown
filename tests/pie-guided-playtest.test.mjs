import test from 'node:test';
import assert from 'node:assert/strict';
import {pieStart,pantry,windowSpot,pieAction,pieTick,pieOvenCue} from '../dist/field-games/pie-relay.js';
test('First Pie walks through pickup, toss, oven and serving without timing out',()=>{
 const s=pieStart('guided',()=>{throw Error('guided recipe must be fixed');});
 pieTick(s,0,0,300);
 for(const ingredient of [0,1,3]){
  [s.x,s.y]=pantry[ingredient];pieAction(s);assert.equal(s.holding,ingredient);
  [s.x,s.y]=windowSpot;pieAction(s);assert.ok(s.flight);
  pieTick(s,0,0,.5);
 }
 assert.equal(pieOvenCue(s),'baking');pieAction(s);assert.equal(s.served,0);assert.equal(pieOvenCue(s),'baking');
 pieTick(s,0,0,6);assert.equal(pieOvenCue(s),'ready');
 pieAction(s);assert.equal(s.done,true);assert.equal(s.served,1);assert.match(s.note,/First peach pie served/);
});
test('competitive presets are still selected by Random and retain their deadlines',()=>{
 for(const n of [0,.4,.95]){
  const s=pieStart('random',()=>n);assert.notEqual(s.preset,'guided');
  pieTick(s,0,0,95);assert.equal(s.done,true);
 }
});
