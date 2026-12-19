import {coopMesh} from '../coop/coop.js';

// G01 local ground plane [x,y]. The unrotated coop at the origin faces +Y.
// Keep the ramp and nesting annex inside the solid footprint. Walk up to
// the foot of the ramp, without treating the hatch as a walkable interior.
const box = (minX,minY,maxX,maxY) => Object.freeze({minX,minY,maxX,maxY});
const yard = box(-4,-3,4,4);
const corridor = box(-1.25,yard.maxY,1.25,8);
const footprint = box(-1.18,-.94,1.60,1.63);
const radius = .19; // Same clearance as the walkable ranch.
const entry=Object.freeze([0,footprint.maxY+.4]);
const seat=(x,y)=>Object.freeze({
  position:Object.freeze([x,y]),
  // Match lobby's +Y-forward angle convention. Both roles face the ramp.
  angle:Math.atan2(x-entry[0],entry[1]-y)
});
const seats=Object.freeze({fox:seat(-2.5,3.4),defender:seat(2.4,2.7)});
const approach=Object.freeze([0,7.5]);
const exit=Object.freeze([0,3.5]);
const station=Object.freeze({id:'fox-hen-house',position:approach,angle:Math.PI});
const fenceY=-1.7,thickness=.08;
const fencePanel=(id,minX,maxX,tagged=false)=>Object.freeze({
  id,tagged,bounds:box(minX,fenceY-thickness,maxX,fenceY+thickness)
});
const fence=Object.freeze([
  fencePanel('rear-fence',yard.minX,1.85),
  fencePanel('fox-gap',1.85,2.95,true),
  fencePanel('right-fence',2.95,yard.maxX)
]);
const safePen=Object.freeze({
  id:'safe-pen',bounds:box(1.95,1.9,3.65,2.95),
  slots:Object.freeze([2.15,2.8,3.4].map(x=>Object.freeze([x,2.35])))
});
const foxDen=Object.freeze({
  id:'fox-den',bounds:box(-.95,-2.8,.95,-2.15),
  slots:Object.freeze([-.65,0,.65].map(x=>Object.freeze([x,-2.55])))
});
export const venue = Object.freeze({
  id:'G01', yard, corridor, radius,
  landmark:Object.freeze({
    name:'Coop', position:Object.freeze([0,0,0]), mesh:coopMesh, footprint
  }),
  approach, entry, seats, exit, station, fence, safePen, foxDen
});

// The two shoulders close off everything beside the corridor. Sweeping
// against expanded boxes also catches diagonals that cut across a corner.
const solids = [
  footprint,
  box(yard.minX,yard.maxY,corridor.minX,corridor.maxY),
  box(corridor.maxX,yard.maxY,yard.maxX,corridor.maxY)
];

function inside(point) {
  if (!Array.isArray(point) || point.length !== 2) return false;
  const [x,y] = point;
  return Number.isFinite(x) && Number.isFinite(y) &&
    x >= yard.minX+radius && x <= yard.maxX-radius &&
    y >= yard.minY+radius && y <= corridor.maxY-radius;
}

function intersects(from,to,solid) {
  let enter=0, leave=1;
  for (const [axis,min,max] of [[0,solid.minX,solid.maxX],[1,solid.minY,solid.maxY]]) {
    const start=from[axis], delta=to[axis]-start;
    if (delta===0) {
      if (start<min-radius || start>max+radius) return false;
      continue;
    }
    const a=(min-radius-start)/delta, b=(max+radius-start)/delta;
    enter=Math.max(enter,Math.min(a,b));
    leave=Math.min(leave,Math.max(a,b));
    if (enter>leave) return false;
  }
  return true;
}

// Omit the destination to check a single standing position.
export function canWalk(from,to=from) {
  return inside(from) && inside(to) && !solids.some(solid=>intersects(from,to,solid));
}

// Either controller can occupy either role. A restart copies the original pose
// instead of inheriting a moved actor's position or letting callers move the map.
export function freshSeatPose(role){
  if(!Object.hasOwn(seats,role))return null;
  const {position,angle}=seats[role];
  return {position:[...position],angle};
}

// This resolves only the venue's own authored station. The directory and
// browser travel wiring belong to LINK, not to this collision route.
export function resolveFoxStationReturn(stationId,from){
  if(stationId!==station.id||!canWalk(from,exit)||
    Math.hypot(from[0]-exit[0],from[1]-exit[1])>.32)return null;
  return {id:station.id,position:[...station.position],angle:station.angle};
}

// Leave the map traversal used by the preview intact. Gameplay uses this
// layer so only the single explicitly opened panel stops blocking movement.
export function canWalkFoxRound(from,to=from,state){
  return canWalk(from,to)&&!fence.some(panel=>
    !(panel.tagged&&state?.openGap===panel.id)&&intersects(from,to,panel.bounds));
}
