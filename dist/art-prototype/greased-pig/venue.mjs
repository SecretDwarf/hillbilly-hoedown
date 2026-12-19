import {gatePostsMesh} from '../fence/fence.js';

const box=(minX,minY,maxX,maxY)=>Object.freeze({minX,minY,maxX,maxY});
const pen=box(-4,-3.4,4,3.25);
const approach=box(-1.2,pen.maxY,1.2,7.1);
const radius=.19;
const gateWidth=2;
const postX=gateWidth/2;
const gate=Object.freeze({
  name:'Mud Pen Gate',position:Object.freeze([0,pen.maxY,0]),
  mesh:()=>gatePostsMesh({width:gateWidth}),
});
const solids=Object.freeze([
  // The approach joins only through the gate, not the surrounding yard.
  box(pen.minX,pen.maxY,approach.minX,approach.maxY),
  box(approach.maxX,pen.maxY,pen.maxX,approach.maxY),
  ...[-postX,postX].map(x=>box(x-.11,pen.maxY-.13,x+.11,pen.maxY+.13)),
]);
// Face the pig at the authored opening point, in the +Y-forward scene
// convention. The approach stays free and neither role starts in grab range.
const objective=Object.freeze([0,-.85]);
const pose=(x,y)=>Object.freeze({
  position:Object.freeze([x,y]),
  angle:Math.atan2(x-objective[0],objective[1]-y)
});
const opening=Object.freeze({human:pose(1.65,1.95),farmhand:pose(-1.65,1.95)});
const station=Object.freeze({
  id:'greased-pig',position:Object.freeze([0,6.75]),angle:0
});
const exit=Object.freeze([0,5.55]);
export const venue=Object.freeze({
  id:'G02',pen,approach,landmark:gate,radius,objective,opening,
  trailhead:station.position,station,exit,
  entry:Object.freeze([0,2.75]),
  solids
});

function pointInside(p){
  return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&
    p[0]>=pen.minX+radius&&p[0]<=pen.maxX-radius&&
    p[1]>=pen.minY+radius&&p[1]<=approach.maxY-radius;
}

// Sweep the circular seat's clearance against both posts and shoulders.
function crossesSolids(from,to,b){
  let low=0,high=1;
  for(const [i,lo,hi] of [[0,b.minX-radius,b.maxX+radius],[1,b.minY-radius,b.maxY+radius]]){
    const delta=to[i]-from[i];
    if(delta===0){
      if(from[i]<lo||from[i]>hi)return false;
      continue;
    }
    const a=(lo-from[i])/delta,c=(hi-from[i])/delta;
    low=Math.max(low,Math.min(a,c));
    high=Math.min(high,Math.max(a,c));
    if(low>high)return false;
  }
  return true;
}

export function canWalkGreasedPig(from,to=from){
  return pointInside(from)&&pointInside(to)&&!solids.some(b=>crossesSolids(from,to,b));
}


// Restart uses the authored poses rather than the position at the end of
// the previous round. Callers may move without changing the saved anchors.
export function freshGreasedPigSeat(role) {
  if(!Object.hasOwn(opening,role))return null;
  const {position,angle}=opening[role];
  return {position:[...position],angle};
}


// Re-enter the original station only at the exit trigger. The swept check
// makes the destination safe and prevents activating through the shoulders.
export function resolveGreasedPigReturn(stationId, from) {
  if(stationId!==station.id||!canWalkGreasedPig(from,exit)||
     Math.hypot(from[0]-exit[0],from[1]-exit[1])>.32||
     !canWalkGreasedPig(exit,station.position))return null;
  return {id:station.id,position:[...station.position],angle:station.angle};
}
