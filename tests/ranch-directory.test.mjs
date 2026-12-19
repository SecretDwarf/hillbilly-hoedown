import test from 'node:test';
import assert from 'node:assert/strict';
import {ranchDirectory, ranchGuide, ranchVenuePreview, ranchVenueLaunch} from '../dist/art-prototype/lobby/ranch-directory.mjs';
import {RANCH_STATION_ROUTE} from '../dist/art-prototype/lobby/ranch-station-route.mjs';
import {SUPPER_LOOKOUT, SUPPER_BELL} from '../dist/art-prototype/stations/stations.js';
import {createLobby, stepLobby, lobbyBlocked} from '../dist/art-prototype/lobby/lobby.js';

const rows = ranchDirectory();
test('directory uses the scene landmarks and only Hen is enabled by default', () => {
  assert.deepEqual(rows.map(r=>r.label), ['Crossroads','Hen House','Hay Wagon','Pond',"Granny's Supper"]);
  assert.deepEqual(rows.map(r=>r.badge), ['Scenery','Play','Preview','Preview','Scenery']);
  assert.deepEqual(rows.filter(r=>r.watch).map(r=>r.id), ['coop']);
  for (const [i,s] of RANCH_STATION_ROUTE.entries()) {
    assert.equal(rows[i].arrival,s.arrival);
    assert.equal(rows[i].landmark,s.landmark);
  }
  assert.deepEqual(rows[4].arrival,[...SUPPER_LOOKOUT,0]);
  assert.equal(rows[4].landmark,SUPPER_BELL);
  assert.ok(rows.every(row=>row.hint && !lobbyBlocked(...row.arrival)));
});

test('explicit readiness replaces defaults and Play takes priority over Watch', () => {
  const ready = {hay:{watch:true}, pond:{play:true,watch:true}, supper:{play:'false'}};
  assert.deepEqual(ranchDirectory(ready).map(r=>r.badge), ['Scenery','Preview','Watch','Play','Scenery']);
  assert.equal(ranchDirectory()[1].badge,'Play');
  const previews = ranchDirectory({coop:{play:'true'}, hay:{watch:1}}).filter(r=>r.badge==='Preview');
  assert.deepEqual(previews.map(r=>r.id),['coop','hay','pond']);
  assert.ok(previews.every(r=>!r.play && !r.watch));
});

test('unknown destination and blocked origin cannot start a walk', () => {
  assert.equal(ranchGuide([0,0],'missing'),null);
  assert.equal(ranchGuide([-8,4],'coop'),null);
  assert.deepEqual(ranchGuide([0,0],'crossroads'),[]);
  assert.ok(ranchGuide(rows[3].arrival,'crossroads').length <= 2);
});

test('showcase stepping reaches every destination from each stop', () => {
  for (const from of rows) for (const to of rows) for (const dt of [1/60,1/30]) {
    let farm = {...createLobby(),position:from.arrival.slice(0,2)};
    const guide = ranchGuide(farm.position,to.id);
    assert.ok(guide);
    for (let frame=0; guide.length && frame<1200; frame++) {
      const delta = guide[0].map((p,i)=>p-farm.position[i]);
      const distance = Math.hypot(...delta);
      if (distance < .045) guide.shift();
      else farm = stepLobby(farm,{dt,move:delta.map(v=>v/Math.max(3*dt,distance))});
      assert.ok(!lobbyBlocked(...farm.position));
    }
    assert.equal(guide.length,0,from.id+' to '+to.id);
    assert.ok(Math.hypot(...farm.position.map((v,i)=>v-to.arrival[i])) < .045);
  }
});

test('canonical Fox metadata resolves its own venue, not a walkable ranch station',()=>{
  const fox=ranchVenuePreview('G01');
  assert.deepEqual(fox,{
    id:'G01',stationId:'fox-hen-house',landmark:'Coop',
    badge:'Practice',play:true,watch:true,note:'Separate Coop venue · Local practice'
  });
  assert.equal(ranchVenuePreview('coop'),null);
  assert.equal(ranchVenuePreview('hen-roundup'),null);
  assert.equal(ranchVenuePreview('G02'),null);
  assert.equal(ranchGuide([0,0],fox.stationId),null);
  assert.equal(ranchGuide([0,0],fox.id),null);
  const ready=ranchDirectory({G01:{play:true,watch:true}});
  assert.equal(ready.some(r=>r.id===fox.id||r.id===fox.stationId),false);
  assert.equal(ready.find(r=>r.id==='coop').play,false);
});


test('only the canonical Fox card has local Watch and Solo routes to the same venue',()=>{
  const watch = new URL(ranchVenueLaunch('G01','watch'),'http://localhost/art-prototype/showcase/');
  const solo = new URL(ranchVenueLaunch('G01','solo'),'http://localhost/art-prototype/showcase/');
  assert.equal(watch.pathname,'/art-prototype/fox-hen-house/');
  assert.equal(solo.pathname,watch.pathname);
  assert.equal(watch.searchParams.get('mode'),'watch');
  assert.equal(solo.searchParams.get('mode'),'solo');
  for(const id of ['coop','G02','G22','G24'])assert.equal(ranchVenueLaunch(id,'solo'),null);
  assert.equal(ranchVenueLaunch('G01','official'),null);
});
