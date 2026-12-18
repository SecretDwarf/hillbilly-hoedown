import test from 'node:test';
import assert from 'node:assert/strict';
import {pullStart,pullPower,pullTick,traction,throttle,clutch,shift,courseEnd} from '../dist/field-games/tractor.js';
test('Full Pull can finish using only the throttle band and one hold/release control',()=>{
 const s=pullStart();let held=true;
 for(let i=0;i<1500&&!s.done;i++){
  const {low,high}=traction(s);
  if(s.throttle>high-4)held=false;
  if(s.throttle<low+4)held=true;
  pullPower(s,held);pullTick(s,1/60);
 }
 assert.equal(s.mode,'standard');assert.equal(s.y,courseEnd);assert.equal(s.gear,1);
 assert.equal(s.done,true);
});
test('easing off a brief wheelspin restores grip before the round fails',()=>{
 const s=pullStart();pullPower(s,true);
 for(let i=0;i<400&&s.spin<.12;i++)pullTick(s,1/60);
 assert.ok(s.spin>0&&!s.done);
 pullPower(s,false);for(let i=0;i<55;i++)pullTick(s,1/60);
 assert.equal(s.spin,0);assert.ok(!s.done);
});
test('advanced retains manual throttle, clutch and gears',()=>{
 const s=pullStart('advanced');
 throttle(s,40);pullPower(s,true);pullTick(s,.1);
 assert.equal(s.throttle,40);assert.ok(s.y>-5.6);assert.equal(s.held,false);
 shift(s);assert.equal(s.gear,1);
 clutch(s);shift(s);assert.equal(s.gear,2);
});
