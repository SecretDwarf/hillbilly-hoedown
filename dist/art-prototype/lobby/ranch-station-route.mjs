import {LOBBY_POINTS} from './lobby.js';
import {CROSSROADS_SIGN} from './wayfinding.mjs';
import {HEN_PLAQUE_POSITION} from '../coop/coop.js';
import {WAGON_POSITION} from '../hay/wagon-loading.js';

// WebGL world coordinates [x,y,z], with z up. From the previous returnAnchor,
// walk through via in order, then arrival. Resume at the same interaction spot.
function stop(id, landmark, via = []) {
  const position = id === 'crossroads' ? [0,0] : LOBBY_POINTS.find(p => p.id === id).position;
  const arrival = Object.freeze([...position,0]);
  return Object.freeze({
    id, landmark: Object.freeze([...landmark]),
    via: Object.freeze(via.map(Object.freeze)),
    arrival, returnAnchor: arrival
  });
}

export const RANCH_STATION_ROUTE = Object.freeze([
  stop('crossroads', CROSSROADS_SIGN),
  stop('coop', HEN_PLAQUE_POSITION),
  // Skirt the egg tray and the west wall of the coop.
  stop('hay', WAGON_POSITION, [[3.7,-2,0],[1.5,-2,0],[1.5,-6,0]]),
  // Dock mesh origin in pondLandingProps. Stay on y=0
  // until clear of both posts.
  stop('pond', [-8,4,0], [[0,0,0],[-4,0,0]])
]);

// The receiving scene owns these poses. Do not accept another venue's target or supplied coordinates.
const showcaseArrivals = new Map([['coop','hen-house'],['hay','hay-yard']]);
function resolveShowcasePose(activity, target, anchor, field) {
  const scene = showcaseArrivals.get(activity);
  if (!scene || target?.scene !== scene || target.anchor !== anchor) return null;
  return RANCH_STATION_ROUTE.find(stop => stop.id === activity)?.[field] ?? null;
}
export function resolveShowcaseArrival(activity, target) {
  return resolveShowcasePose(activity,target,'entrance','arrival');
}
export function resolveShowcaseReturn(activity, target) {
  return resolveShowcasePose(activity,target,'return','returnAnchor');
}
