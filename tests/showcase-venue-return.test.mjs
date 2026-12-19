import test from 'node:test';
import assert from 'node:assert/strict';
import {homeReturnHref,planVenueTrip} from '../dist/art-prototype/travel/home-venue-routes.mjs';
import {resolveHomeReturn} from '../dist/art-prototype/homestead/starter-anchors.mjs';
import {RANCH_STATION_ROUTE,resolveShowcaseReturn} from '../dist/art-prototype/lobby/ranch-station-route.mjs';

test('fixed home returns use the selected approach, not supplied coordinates',()=>{
 const connected=['hen-house','hay-yard'];
 const road=planVenueTrip('hen-house','road',connected).returnTarget;
 const notice=planVenueTrip('hay-yard','noticeboard',connected).returnTarget;
 assert.equal(homeReturnHref(road),'../homestead/?arrival=road');
 assert.equal(homeReturnHref(notice),'../homestead/?arrival=noticeboard');
 assert.notDeepEqual(resolveHomeReturn(road),resolveHomeReturn(notice));
 assert.strictEqual(resolveHomeReturn({...road,position:[99,99,0]}),resolveHomeReturn(road));
 for(const target of [null,{scene:'hay-yard',anchor:'road'},{scene:'home',anchor:'entrance'},{scene:'home',anchor:'__proto__'}]){
  assert.equal(resolveHomeReturn(target),null);
  assert.equal(homeReturnHref(target),null);
 }
});

test('station returns resolve only the paired station and its authored return point',()=>{
 for(const [activity,scene,other] of [['coop','hen-house','hay-yard'],['hay','hay-yard','hen-house']]){
  const expected=RANCH_STATION_ROUTE.find(s=>s.id===activity).returnAnchor;
  assert.strictEqual(resolveShowcaseReturn(activity,{scene,anchor:'return'}),expected);
  assert.equal(resolveShowcaseReturn(activity,{scene:other,anchor:'return'}),null);
  assert.equal(resolveShowcaseReturn(activity,{scene:'home',anchor:'road'}),null);
  assert.equal(resolveShowcaseReturn(activity,{scene,anchor:'entrance'}),null);
 }
 assert.equal(resolveShowcaseReturn('pond',{scene:'creek-dock',anchor:'return'}),null);
});
