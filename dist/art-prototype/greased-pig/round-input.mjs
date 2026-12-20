import {beginGrip,canGrab,grabReach,shiftGrip} from '../../pig-rules.js';
import {canMoveInMudPen,createGreasedPigMovement,GREASED_PIG_STEP_MS} from './movement.mjs';

import {confirmsGreasedPigCatch} from './score.mjs';

export const PIG_GRAB_RADIUS=.75;
const roles=['human','farmhand'];

// Use the established Pig rule to resolve reach. Convert world units to
// the legacy rule's distance scale; never accept a distance from input.
function grabAllowed(role,distance,now,safeUntil,botsAfter){
  return canGrab({human:role==='human',distance:distance*(grabReach/PIG_GRAB_RADIUS),
    hasOwner:false,sameOwner:false,now,safeUntil,botsAfter});
}

// Intent can ask about geometric reach; only input can open the grip
// after checking the current possession and release cooldowns.
export function greasedPigInGrabReach(role,from,pig){
  return roles.includes(role)&&canMoveInMudPen(from,pig)&&
    grabAllowed(role,Math.hypot(...from.map((axis,i)=>axis-pig[i])),0,0,0);
}

// One catch is confirmed per uninterrupted possession. The legacy rule
// continues to issue escape cues; clearing them does not add more catches.
export function createGreasedPigInput({random=Math.random}={}){
  const movement=createGreasedPigMovement();
  let now=0, grip=null, carrier=null;
  let ledger=Object.freeze([]), confirmed=false;
  let lastSlip=null, safeUntil=0, botsAfter=0;
  function snapshot(){
    return {...movement.snapshot(),now,carrier,catchLedger:ledger,lastSlip,
      grip:grip?Object.freeze({...grip,pattern:Object.freeze([...grip.pattern])}):null};
  }
  function move(directions){
    now+=GREASED_PIG_STEP_MS;
    if(grip&&now>=grip.slipAt){
      lastSlip=Object.freeze({kind:'slipped',role:carrier,at:now});
      carrier=null;
      grip=null;
      // Same release grace as the original Pig game. Physical escape uses
      // the bounded mud-pen movement instead of jumping across the fence.
      safeUntil=now+300;
      botsAfter=now+1050;
    }
    movement.step(directions,{carrier});
    return snapshot();
  }
  function input(role,action){
    if(!roles.includes(role))return false;
    if(action?.kind==='shift'){
      if(role!==carrier||!['left','right'].includes(action.side))return false;
      const next=shiftGrip(grip,action.side,now,random);
      if(next.result!=='step'&&next.result!=='saved')return false;
      grip=next.grip;
      if(confirmsGreasedPigCatch({gripResult:next.result,alreadyConfirmed:confirmed})){
        confirmed=true;
        ledger=Object.freeze([...ledger,Object.freeze({kind:'catch',role,at:now})]);
      }
      return true;
    }
    if(action?.kind!=='grab'||carrier!==null)return false;
    const {positions,pig}=movement.snapshot();
    const from=positions[role];
    if(now<safeUntil||(role==='farmhand'&&now<botsAfter)||!greasedPigInGrabReach(role,from,pig))return false;
    carrier=role;
    confirmed=false;
    lastSlip=null;
    grip=beginGrip(now,random);
    return true;
  }
  return Object.freeze({snapshot,move,input});
}
