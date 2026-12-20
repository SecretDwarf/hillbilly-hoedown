import {greasedPigInGrabReach} from './round-input.mjs';
import {canMoveInMudPen} from './movement.mjs';

// A bot chooses only the same movement, Grab and Shift inputs available
// to a player. The fixed-step round still decides what can happen and when.
export function greasedPigBotIntent(snapshot,role){
  if(snapshot?.result||!['human','farmhand'].includes(role))return null;
  const {positions,pig,carrier,grip,now}=snapshot??{};
  const from=positions?.[role];
  if(!from||!pig||!canMoveInMudPen(from,pig))return null;
  if(carrier===role){
    const side=grip?.pattern[grip.index];
    return now>=grip?.showAt&&now<grip?.slipAt&&['left','right'].includes(side)?
      {kind:'shift',side}:null;
  }
  if(carrier===null&&greasedPigInGrabReach(role,from,pig))return {kind:'grab'};
  const delta=pig.map((axis,i)=>axis-from[i]),distance=Math.hypot(...delta);
  return distance?{kind:'move',direction:delta.map(n=>n/distance)}:null;
}
