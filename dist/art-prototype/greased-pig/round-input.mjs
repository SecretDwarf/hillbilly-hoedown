import {beginGrip,canGrab,grabReach} from '../../pig-rules.js';
import {canMoveInMudPen,createGreasedPigMovement,GREASED_PIG_STEP_MS} from './movement.mjs';

export const PIG_GRAB_RADIUS=.75;
const roles=['human','farmhand'];

// Use the established Pig rule to resolve reach. Convert world units to
// the legacy rule's distance scale; never accept a distance from input.
function grabAllowed(role,distance,now){
  return canGrab({human:role==='human',distance:distance*(grabReach/PIG_GRAB_RADIUS),
    hasOwner:false,sameOwner:false,now,safeUntil:0,botsAfter:0});
}

// This slice only begins a grip: the next ticket owns the cue, slip and
// confirmed catch transitions. A successful press is not a catch.
export function createGreasedPigInput({random=Math.random}={}){
  const movement=createGreasedPigMovement();
  let now=0, grip=null, carrier=null;
  const ledger=Object.freeze([]);
  function snapshot(){
    return {...movement.snapshot(),now,carrier,catchLedger:ledger,
      grip:grip?Object.freeze({...grip,pattern:Object.freeze([...grip.pattern])}):null};
  }
  function move(directions){
    now+=GREASED_PIG_STEP_MS;
    movement.step(directions,{carrier});
    return snapshot();
  }
  function input(role,action){
    if(!roles.includes(role)||action?.kind!=='grab'||carrier!==null)return false;
    const {positions,pig}=movement.snapshot();
    const from=positions[role];
    if(!canMoveInMudPen(from,pig)||
       !grabAllowed(role,Math.hypot(...from.map((axis,i)=>axis-pig[i])),now))return false;
    carrier=role;
    grip=beginGrip(now,random);
    return true;
  }
  return Object.freeze({snapshot,move,input});
}
