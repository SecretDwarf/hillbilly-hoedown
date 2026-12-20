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

const pigStep=.13, bodyClearance=.27;

function clearsSeat(from,to,seat){
  const [dx,dy]=to.map((axis,i)=>axis-from[i]);
  const [sx,sy]=seat.map((axis,i)=>axis-from[i]);
  const square=dx*dx+dy*dy;
  const u=Math.max(0,Math.min(1,square?(sx*dx+sy*dy)/square:0));
  const nearest=Math.hypot(sx-u*dx,sy-u*dy);
  // On release the two bodies may share a position; allow steps that move
  // away from an existing overlap but never let a step enter a new one.
  return nearest>=bodyClearance ||
    (Math.hypot(sx,sy)<bodyClearance && sx*dx+sy*dy<=0 && square>0);
}

export function chooseGreasedPigFleeStep(from,goal,seats){
  const [dx,dy]=goal.map((axis,i)=>axis-from[i]);
  const distance=Math.hypot(dx,dy), angle=Math.atan2(dy,dx);
  if(distance===0)return {position:[...from],arrived:true};
  for(const offset of [0,Math.PI/3,-Math.PI/3,2*Math.PI/3,-2*Math.PI/3,Math.PI]){
    const direct=offset===0,d=direct?Math.min(pigStep,distance):pigStep;
    const to=direct&&distance<=pigStep?[...goal]:
      [from[0]+d*Math.cos(angle+offset),from[1]+d*Math.sin(angle+offset)];
    if(canMoveInMudPen(from,to)&&seats.every(seat=>clearsSeat(from,to,seat)))
      return {position:to,arrived:direct&&distance<=pigStep};
  }
  return {position:[...from],arrived:false};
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
    const next=chooseGreasedPigFleeStep(pig,lane[target],Object.values(positions));
    pig=next.position;
    if(next.arrived)target=(target+1)%lane.length;
    return snapshot();
  }
  return Object.freeze({step,snapshot});
}
