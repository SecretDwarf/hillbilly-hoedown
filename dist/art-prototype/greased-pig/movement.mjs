import {canWalkGreasedPig,freshGreasedPigSeat,venue} from './venue.mjs';

const lane=Object.freeze([[1.8,-1.45],[2.7,.42],[1.65,1.65],[-1.7,1.55],[-2.75,-.25],[-1.6,-1.88],venue.objective]
  .map(Object.freeze));
const roles=['human','farmhand'];
export const GREASED_PIG_STEP_MS=80;

const inPen=([x,y])=>x>=venue.pen.minX+venue.radius&&x<=venue.pen.maxX-venue.radius&&
  y>=venue.pen.minY+venue.radius&&y<=venue.pen.maxY-venue.radius;

export function canMoveInMudPen(from,to){
  return canWalkGreasedPig(from,to)&&inPen(from)&&inPen(to);
}

function stepRole(from,direction){
  if(!Array.isArray(direction)||direction.length!==2||!direction.every(Number.isFinite))return from;
  const magnitude=Math.hypot(...direction);
  if(!magnitude||!Number.isFinite(magnitude))return from;
  const delta=direction.map(v=>v*.22/Math.max(1,magnitude));
  // Preserve steering along an exposed edge; never skip a failed sweep.
  for(const [x,y] of [delta,[delta[0],0],[0,delta[1]]]){
    if(!x&&!y)continue;
    const next=[from[0]+x,from[1]+y];
    if(canMoveInMudPen(from,next))return next;
  }
  return from;
}

// A fixed movement-only rehearsal. The host calls one step per simulation
// tick. The pig follows the dry approach to each mud-lane waypoint; this
// module has no concepts of grabbing, grip, escape credit or score.
export function createGreasedPigMovement(){
  const positions=Object.fromEntries(roles.map(role=>[role,freshGreasedPigSeat(role).position]));
  let pig=[...venue.objective],target=0;
  function snapshot(){
    return {pig:[...pig],positions:Object.fromEntries(roles.map(role=>[role,[...positions[role]]]))};
  }
  function step(directions={},{carrier=null}={}){
    for(const role of roles)positions[role]=stepRole(positions[role],directions?.[role]);
    if(roles.includes(carrier)){
      pig=[...positions[carrier]];
      return snapshot();
    }
    const goal=lane[target],delta=goal.map((axis,i)=>axis-pig[i]),distance=Math.hypot(...delta);
    const next=distance<=.13?[...goal]:pig.map((axis,i)=>axis+.13*delta[i]/distance);
    if(canMoveInMudPen(pig,next)){
      pig=next;
      if(distance<=.13)target=(target+1)%lane.length;
    }
    return snapshot();
  }
  return Object.freeze({step,snapshot});
}
