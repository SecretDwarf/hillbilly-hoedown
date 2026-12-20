import {canWalkRabbitHunt,venue} from './venue.mjs';
import {RABBIT_HUNT_MOVE_STEP,RABBIT_HUNT_TAKE_RANGE,RABBIT_HUNT_BANK_RANGE,rabbitHuntCanTag} from './round.mjs';

const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// Lane mouths on the north and south paths. Every leg is checked against
// the real venue collision; these points do not make blocked shortcuts legal.
const lanes=[-4.65,-2.88,-.62,2.4,4.66].flatMap(x=>[[x,-3.4],[x,2.72]]);

function nextWaypoint(from,target){
  if(canWalkRabbitHunt(from,target))return target;
  const points=[from,target,...lanes],best=points.map(()=>Infinity),first=[],closed=new Set();
  best[0]=0;
  while(closed.size<points.length){
    let i=-1;
    for(let k=0;k<points.length;k++){
      if(!closed.has(k)&&best[k]<(i<0?Infinity:best[i]))i=k;
    }
    if(i<0)return null;
    if(i===1)return first[1];
    closed.add(i);
    for(let j=1;j<points.length;j++){
      if(closed.has(j)||!canWalkRabbitHunt(points[i],points[j]))continue;
      const total=best[i]+distance(points[i],points[j]);
      if(total<best[j]){
        best[j]=total;
        first[j]=i===0?points[j]:first[i];
      }
    }
  }
  return null;
}

function toward(from,target){
  const step=nextWaypoint(from,target);
  if(!step)return null;
  const length=distance(from,step);
  if(!length)return null;
  const scale=Math.max(length,RABBIT_HUNT_MOVE_STEP);
  return {type:'move',dx:(step[0]-from[0])/scale,dy:(step[1]-from[1])/scale};
}

// Produce one ordinary input only; the simulator may still reject it.
export function rabbitHuntBotIntent(snapshot,role){
  if(snapshot?.result||!['rabbit','farmer'].includes(role))return null;
  const from=snapshot?.actors?.[role]?.position;
  if(!from)return null;
  const carrying=snapshot.held.some(item=>item.actorId==='rabbit');
  if(role==='farmer'){
    if(!carrying)return null;
    const rabbit=snapshot.actors.rabbit.position;
    return rabbitHuntCanTag(from,rabbit)?{type:'tag'}:toward(from,rabbit);
  }
  if(carrying){
    return distance(from,venue.burrow)<=RABBIT_HUNT_BANK_RANGE&&canWalkRabbitHunt(from,venue.burrow)?
      {type:'drop'}:toward(from,venue.burrow);
  }
  const carrot=snapshot.loose[0]??snapshot.row[0];
  if(!carrot)return null;
  return distance(from,carrot.position)<=RABBIT_HUNT_TAKE_RANGE&&canWalkRabbitHunt(from,carrot.position)?
    {type:'take',carrotId:carrot.id}:toward(from,carrot.position);
}
