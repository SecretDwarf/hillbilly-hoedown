import test from 'node:test';
import assert from 'node:assert/strict';
import {planVenueTrip} from '../dist/art-prototype/travel/home-venue-routes.mjs';
import {RANCH_STATION_ROUTE,resolveShowcaseArrival} from '../dist/art-prototype/lobby/ranch-station-route.mjs';
import {lobbyBlocked} from '../dist/art-prototype/lobby/lobby.js';

test('each approved Showcase trip lands only at its own authored, walkable start',()=>{
 const connected=['hen-house','hay-yard'];
 const hen=planVenueTrip('hen-house','road',connected);
 const hay=planVenueTrip('hay-yard','noticeboard',connected);
 const henStart=resolveShowcaseArrival(hen.activity,hen.entryTarget);
 const hayStart=resolveShowcaseArrival(hay.activity,hay.entryTarget);
 assert.strictEqual(henStart,RANCH_STATION_ROUTE.find(s=>s.id==='coop').arrival);
 assert.strictEqual(hayStart,RANCH_STATION_ROUTE.find(s=>s.id==='hay').arrival);
 assert.notDeepEqual(henStart,hayStart);
 assert.equal(lobbyBlocked(...henStart.slice(0,2)),false);
 assert.equal(lobbyBlocked(...hayStart.slice(0,2)),false);
 assert.equal(resolveShowcaseArrival(hen.activity,hay.entryTarget),null);
 assert.equal(resolveShowcaseArrival(hay.activity,hen.entryTarget),null);
 assert.equal(resolveShowcaseArrival('unknown',{}),null);
 assert.equal(resolveShowcaseArrival('pond',{scene:'creek-dock',anchor:'entrance'}),null);
 assert.equal(resolveShowcaseArrival('coop',{scene:'hen-house',anchor:'exit'}),null);
 assert.equal(resolveShowcaseArrival('coop',null),null);
 assert.strictEqual(resolveShowcaseArrival('coop',{...hen.entryTarget,position:[99,99,0]}),henStart);
});
