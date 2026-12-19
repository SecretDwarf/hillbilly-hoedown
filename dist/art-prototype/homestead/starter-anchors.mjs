import {isHomeReturnTarget} from '../travel/home-venue-routes.mjs';
import {homeWalkBounds} from './walkway.mjs';

// Authored geometry: these starter features are never read from the save.
function anchor(id, label, x, y, z, w, h) {
  return Object.freeze({
    id,
    position: Object.freeze([x, y, z]),
    protectedZone: Object.freeze({x, y, w, h, label}),
  });
}
export const STARTER_HOME = Object.freeze({
  porch: anchor('granny', 'Granny’s porch', 4, -1.55, .35, 3.4, 1.3),
  barn: anchor('barn', 'starter barn', -4, -4.6, 0, 4.4, 3.6),
});
export const STARTER_PROTECTED_ZONES = Object.freeze(
  Object.values(STARTER_HOME).map(feature => feature.protectedZone),
);

export const STARTER_INTERACTION_RANGE=Object.freeze({reach:1.8,minY:homeWalkBounds([]).minY,maxY:1.55});
// Keep a clear approach from the walking lane to each entrance. The extra
// clearance keeps a build from stopping just at the interaction boundary.
const approachFar=STARTER_INTERACTION_RANGE.maxY+.35;
export const STARTER_ENTRANCE_ZONES=Object.freeze(
 Object.entries(STARTER_HOME).map(([kind,{position:[x]}])=>{
  const near=STARTER_INTERACTION_RANGE.minY;
  return Object.freeze({x,y:(near+approachFar)/2,w:STARTER_INTERACTION_RANGE.reach*2,h:approachFar-near,label:kind+' entrance'});
 })
);

// Fixed points in the starter walking strip. They never accept external coordinates.
const homeReturns = Object.freeze({road:Object.freeze([0,.55,0]),noticeboard:Object.freeze([4,.55,0])});
export function resolveHomeReturn(target) {
  return isHomeReturnTarget(target) ? homeReturns[target.anchor] : null;
}
