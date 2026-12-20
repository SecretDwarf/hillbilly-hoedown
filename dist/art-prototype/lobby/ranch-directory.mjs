import {RANCH_STATION_ROUTE} from './ranch-station-route.mjs';
import {SUPPER_LOOKOUT, SUPPER_BELL} from '../stations/stations.js';
import {lobbyBlocked} from './lobby.js';
import {CROSSROADS_ARROWS} from './wayfinding.mjs';
import {venue as foxVenue} from '../fox-hen-house/venue.mjs';
import {venue as pigVenue} from '../greased-pig/venue.mjs';
import {venue as rabbitVenue} from '../rabbit-hunt/venue.mjs';

const supper = {
  id:'supper', landmark:SUPPER_BELL, arrival:Object.freeze([...SUPPER_LOOKOUT,0])
};
const hens = CROSSROADS_ARROWS.find(arrow => arrow.id === 'coop');
const descriptions = {
  crossroads:['Crossroads', 'Meet by the wooden direction signs.'],
  coop:['Hen House', `Follow the ${hens.word} arrow to the egg tray.`],
  hay:['Hay Wagon', 'Pass the west side of the hen house to reach the wagon.'],
  pond:['Pond', 'Stay on the bank beside the dock.'],
  supper:["Granny's Supper", 'Approach the table from the crossroads and stop beside the benches.']
};

// Only stops meant to host a round can be Preview. Crossroads and supper are scenery.
const roundStops = new Set(['coop','hay','pond']);

// Explicit readiness replaces the defaults. An absent or unconfirmed mode stays off.
export function ranchDirectory(readiness = {coop:{play:true, watch:true}}) {
  return [...RANCH_STATION_ROUTE, supper].map(({id, landmark, arrival}) => {
    const [label, hint] = descriptions[id];
    const modes = readiness?.[id];
    const play = modes?.play === true;
    const watch = modes?.watch === true;
    return {id, label, hint, landmark, arrival, play, watch,
      badge:play ? 'Play' : watch ? 'Watch' : roundStops.has(id) ? 'Preview' : 'Scenery'};
  });
}

// Canonical off-ranch venues are indexed separately from walkable ranch
// stops: G01 coordinates belong to its own venue, not to the Hen Roundup pilot.
// Only add an entry after the corresponding verification ticket is accepted.
export const CANONICAL_VENUE_ACCEPTANCE=Object.freeze({
  G02:'cfb41c359c7f50c0908c363f2a934f0fa6ffb0f1' // G02-QA.05, docs/greased-pig-release-evidence.md
});
const venuePreviews=new Map([
  [foxVenue.id,Object.freeze({
    id:foxVenue.id,stationId:foxVenue.station.id,landmark:foxVenue.landmark.name,
    badge:'Practice',play:true,watch:true,
    note:'Separate Coop venue · Local practice'
  })],
  [pigVenue.id,Object.freeze({
    id:pigVenue.id,stationId:pigVenue.station.id,landmark:pigVenue.landmark.name,
    badge:'Preview',play:false,watch:false,
    note:pigVenue.landmark.name+' · Scenery only',
    previewHref:'../greased-pig/'
  })],
  [rabbitVenue.id,Object.freeze({
    id:rabbitVenue.id,stationId:rabbitVenue.station.id,landmark:rabbitVenue.landmark.name,
    badge:'Preview',play:false,watch:false,
    note:rabbitVenue.landmark.name+' · Scenery only',
    previewHref:'../rabbit-hunt/'
  })]
]);
export function ranchVenuePreview(id, acceptance=CANONICAL_VENUE_ACCEPTANCE) {
  const venue=venuePreviews.get(id)??null;
  if(id!==pigVenue.id||!acceptance?.[id]||acceptance[id]!==CANONICAL_VENUE_ACCEPTANCE[id])return venue;
  return {...venue,badge:'Practice',play:true,watch:true,
    note:venue.landmark+' · Local practice'};
}

export function ranchVenueLaunch(id, mode, acceptance=CANONICAL_VENUE_ACCEPTANCE) {
  const venue=ranchVenuePreview(id,acceptance);
  if(!(mode==='watch'?venue?.watch:mode==='solo'&&venue?.play))return null;
  if(id===foxVenue.id)return '../fox-hen-house/?mode='+mode;
  if(id===pigVenue.id)return '../greased-pig/playtest.html?mode='+mode;
  return null;
}


// Follow the shared walk in either direction. Supper branches off at spawn.
const trail = [supper.arrival, ...RANCH_STATION_ROUTE.flatMap(s => [...s.via, s.arrival])];
function clear([x,y], [u,v]) {
  const steps = Math.max(1, Math.ceil(Math.hypot(u-x,v-y)/.025));
  for (let i=0; i<=steps; i++) {
    if (lobbyBlocked(x+(u-x)*i/steps, y+(v-y)*i/steps)) return false;
  }
  return true;
}

// Returns a fresh queue of [x,y] points for the showcase walk loop.
// null means no safe connection from here. [] means already there.
export function ranchGuide(position, id) {
  const station = id === 'supper' ? supper : RANCH_STATION_ROUTE.find(s => s.id === id);
  if (!station || !Array.isArray(position) || !Number.isFinite(position[0]) || !Number.isFinite(position[1])) return null;
  const end = trail.indexOf(station.arrival);
  let best = null, shortest = Infinity;
  for (const direction of [-1,1]) {
    let remaining = 0;
    const path = [];
    for (let i=end; trail[i]; i+=direction) {
      const [x,y] = trail[i];
      if (path.length) remaining += Math.hypot(x-path[0][0], y-path[0][1]);
      path.unshift([x,y]);
      const distance = Math.hypot(x-position[0], y-position[1]);
      if (remaining+distance < shortest && clear(position, trail[i])) {
        best = path.slice(distance < .045 ? 1 : 0);
        shortest = remaining+distance;
        if (i === end) return best;
      }
    }
  }
  if (!best) return null;
  // Skip detours where the trail passes the crossroads twice.
  const queue = [];
  while (best.length) {
    const next = best.findLastIndex(point => clear(position, point));
    if (next < 0) return null;
    position = best[next];
    queue.push(position);
    best = best.slice(next+1);
  }
  return queue;
}
