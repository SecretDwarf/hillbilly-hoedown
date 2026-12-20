import {gatePostsMesh} from '../fence/fence.js';

const box=(minX,minY,maxX,maxY)=>Object.freeze({minX,minY,maxX,maxY});
const point=(x,y)=>Object.freeze([x,y]);
const garden=box(-5,-4,5,4);
const approach=box(1.0,garden.maxY,3.8,7.5);
const radius=.19;
const gateX=2.4,gateY=garden.maxY,gateWidth=1.9;
const posts=[gateX-gateWidth/2,gateX+gateWidth/2].map(x=>box(x-.11,gateY-.13,x+.11,gateY+.13));
const beds=Object.freeze([
  box(-4.4,-2.8,-3.3,2.3),box(-2.45,-2.8,-1.3,2.3),
  box(.05,-2.8,1.2,2.3),box(3.4,-2.6,4.4,1.6)
]);
const solids=Object.freeze([
  // Crossing between the garden and the trail is possible only at its mouth.
  box(garden.minX,approach.minY,approach.minX,approach.maxY),
  box(approach.maxX,approach.minY,garden.maxX,approach.maxY),
  ...posts,...beds
]);
// Both roles face the take-carrot point in the open center row. The
// Solo human takes the rabbit role; the same map poses serve bot controllers.
const objective=point(2.4,.65);
const burrow=point(-4.14,-3.28);
const pose=(x,y)=>Object.freeze({
  position:point(x,y),
  // Scene convention: angle zero faces +Y, positive angles turn toward -X.
  angle:Math.atan2(x-objective[0],objective[1]-y)
});
const seats=Object.freeze({rabbit:pose(1.72,2.65),farmer:pose(3.06,2.9)});

const entry=point(gateX,3.25);
const trailBend=point(gateX,5.15);
const trailhead=point(2.95,7);
const exit=point(gateX,3.6);
const station=Object.freeze({
  id:'rabbit-hunt',position:trailhead,
  angle:Math.atan2(trailhead[0]-trailBend[0],trailBend[1]-trailhead[1])
});
const walkOut=Object.freeze([exit,trailBend,station.position]);

export const venue=Object.freeze({
  id:'G03',garden,approach,radius,beds,objective,burrow,seats,
  trailhead,entry,exit,station,walkOut,
  walkIn:Object.freeze([trailhead,trailBend,entry]),
  landmark:Object.freeze({
    name:'Carrot Patch Gate',
    position:Object.freeze([gateX,gateY,0]),
    mesh:()=>gatePostsMesh({width:gateWidth})
  })
});

function isInside(p){
  return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&
    p[0]>=garden.minX+radius&&p[0]<=garden.maxX-radius&&
    p[1]>=garden.minY+radius&&p[1]<=approach.maxY-radius;
}

// Clip the swept path against each solid expanded by the farmer's
// clearance, including diagonals whose endpoints are both walkable.
function hits(from,to,solid){
  let enter=0,leave=1;
  for(const [axis,min,max] of [[0,solid.minX,solid.maxX],[1,solid.minY,solid.maxY]]){
    const origin=from[axis],delta=to[axis]-origin,low=min-radius,high=max+radius;
    if(delta===0){
      if(origin<low||origin>high)return false;
      continue;
    }
    const a=(low-origin)/delta,b=(high-origin)/delta;
    enter=Math.max(enter,Math.min(a,b));
    leave=Math.min(leave,Math.max(a,b));
    if(enter>leave)return false;
  }
  return true;
}

export function canWalkRabbitHunt(from,to=from){
  return isInside(from)&&isInside(to)&&!solids.some(solid=>hits(from,to,solid));
}

// Starting and restarting use the exact same authored pose, copied away
// from the map so player movement cannot change the next round's spawn.
export function freshRabbitHuntSeat(role){
  if(!Object.hasOwn(seats,role))return null;
  const {position,angle}=seats[role];
  return {position:[...position],angle};
}

// The exit is reached in the yard; the return traverses the open gate
// and ends at the same trailhead used to enter this venue.
export function resolveRabbitHuntReturn(stationId,from){
  if(stationId!==station.id||!canWalkRabbitHunt(from,exit)||
     Math.hypot(from[0]-exit[0],from[1]-exit[1])>.32||
     !walkOut.slice(1).every((p,i)=>canWalkRabbitHunt(walkOut[i],p)))return null;
  return {id:station.id,position:[...station.position],angle:station.angle};
}
