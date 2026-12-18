import test from 'node:test';
import assert from 'node:assert/strict';
import {homeVenueRoutes, planVenueTrip} from '../dist/art-prototype/travel/home-venue-routes.mjs';

// Fixture only. No dependency on the staged home or showcase maps.
const connected = Object.freeze(['hen-house', 'hay-yard']);

test('game availability alone never opens travel', () => {
  assert.deepEqual(homeVenueRoutes().map(({id,label,ready}) => [id,label,ready]), [
    ['home','Home',true],
    ['hen-house','Hen House',false],
    ['hay-yard','Hay Yard',false],
    ['creek-dock','Creek Dock',false]
  ]);
  assert.deepEqual(homeVenueRoutes(['hen-house']).map(v=>v.ready), [true,true,false,false]);
  assert.equal(planVenueTrip('hay-yard','road',['hen-house']), null);
});

test('each connected venue returns to the departure approach without carrying home state', () => {
  for (const [scene,activity] of [['hen-house','coop'],['hay-yard','hay']]) {
    for (const anchor of ['road','noticeboard']) {
      const adapters = [...connected];
      const trip = planVenueTrip(scene,anchor,adapters);
      adapters.length = 0;
      assert.deepEqual(trip, {
        activity, entryTarget:{scene,anchor:'entrance'}, returnTarget:{scene:'home',anchor}
      });
      assert.throws(() => { trip.returnTarget.anchor = 'other'; }, TypeError);
    }
  }
});

test('parked, unknown and non-venue destinations cannot launch or override targets', () => {
  const requested = [...connected,'creek-dock','../other','home'];
  assert.deepEqual(homeVenueRoutes(requested).map(v=>v.ready), [true,true,true,false]);
  for (const id of ['home','creek-dock','../other','https://example.org','coop']) {
    assert.equal(planVenueTrip(id,'road',requested), null);
  }
  for (const source of [undefined,'../road','//other','directory']) {
    assert.equal(planVenueTrip('hen-house',source,connected), null);
  }
});
