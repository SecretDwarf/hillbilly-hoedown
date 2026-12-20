import {tryCarry,tryDrop} from '../../field-games/carry.js';
import {venue,freshRabbitHuntSeat,canWalkRabbitHunt} from './venue.mjs';

export const RABBIT_HUNT_TAKE_RANGE=.55;
export const RABBIT_HUNT_MOVE_STEP=.24;
const CARRY_OFFSET=.16;
const FARMER_TAG_RANGE=.60;
export const RABBIT_HUNT_BANK_RANGE=.40;
const actors=()=>Object.freeze(Object.fromEntries(Object.keys(venue.seats).map(role=>{
  const {position,angle}=freshRabbitHuntSeat(role);
  return [role,Object.freeze({position:Object.freeze(position),angle})];
})));

export function createRabbitHuntRound(){
  return Object.freeze({
    actors:actors(),
    row:Object.freeze([Object.freeze({id:'row-carrot',position:venue.objective})]),
    held:Object.freeze([]),
    loose:Object.freeze([]),
    banked:Object.freeze([])
  });
}

// Render the carried object from its owner's current pose. The held record
// remains the only authoritative location for a carrot that is not in the row.
export function rabbitHuntCarriedPose(state){
  const item=state.held.find(({actorId})=>actorId==='rabbit');
  if(!item)return null;
  const {position:[x,y],angle}=state.actors.rabbit;
  return Object.freeze({
    objectId:item.objectId,
    position:Object.freeze([x-Math.sin(angle)*CARRY_OFFSET,y+Math.cos(angle)*CARRY_OFFSET]),
    angle
  });
}

function moveActor(state,role,{dx,dy}){
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.abs(dx)>1||Math.abs(dy)>1||(!dx&&!dy))return state;
  const scale=RABBIT_HUNT_MOVE_STEP/Math.max(1,Math.hypot(dx,dy));
  const from=state.actors[role].position;
  const [x,y]=from;
  const position=[x+dx*scale,y+dy*scale];
  if(!canWalkRabbitHunt(from,position))return state;
  const actor=Object.freeze({position:Object.freeze(position),angle:Math.atan2(-dx,dy)});
  return Object.freeze({...state,actors:Object.freeze({...state.actors,[role]:actor})});
}

function bankCarrot(state,{carrotId}){
  const item=state.held.find(({actorId})=>actorId==='rabbit');
  if(!item||(carrotId!==undefined&&carrotId!==item.objectId))return state;
  const from=state.actors.rabbit.position;
  const release=tryDrop(state.held,'rabbit',item.objectId,venue.burrow,target=>
    Math.hypot(from[0]-target[0],from[1]-target[1])<=RABBIT_HUNT_BANK_RANGE&&
    canWalkRabbitHunt(from,target)
  );
  if(release.status!=='dropped')return state;
  return Object.freeze({...state,held:release.held,
    banked:Object.freeze([...state.banked,release.ground])});
}

export function rabbitHuntCanTag(from,to){
  return canWalkRabbitHunt(from,to)&&Math.hypot(from[0]-to[0],from[1]-to[1])<=FARMER_TAG_RANGE;
}

function farmerTag(state){
  const from=state.actors.farmer.position,to=state.actors.rabbit.position;
  const carried=state.held.find(({actorId})=>actorId==='rabbit');
  if(!carried||!rabbitHuntCanTag(from,to))return state;
  // Land at the rabbit's last valid foot position, not at a client-supplied
  // point or the animated carry offset. This is a loose item, never credit.
  const released=tryDrop(state.held,'rabbit',carried.objectId,to,point=>canWalkRabbitHunt(point));
  if(released.status!=='dropped')return state;
  const loose=Object.freeze({id:released.ground.objectId,position:released.ground.position});
  return Object.freeze({...state,held:released.held,loose:Object.freeze([...state.loose,loose])});
}

// This is the common action seam for human and bot controllers. Controllers
// supply intent only; reach is measured from the current simulator seat.
export function applyRabbitHuntInput(state,role,input){
  if(role!=='rabbit'&&role!=='farmer')return state;
  if(input?.type==='move')return moveActor(state,role,input);
  if(role==='farmer')return input?.type==='tag'?farmerTag(state):state;
  if(input?.type==='drop')return bankCarrot(state,input);
  if(input?.type!=='take')return state;
  const from=state.actors.rabbit.position;
  const source=state.loose.some(carrot=>carrot.id===input.carrotId)?'loose':'row';
  const target=state[source].find(carrot=>carrot.id===input.carrotId);
  if(!target||!canWalkRabbitHunt(from,target.position)||
    Math.hypot(from[0]-target.position[0],from[1]-target.position[1])>RABBIT_HUNT_TAKE_RANGE)return state;
  const ownership=tryCarry(state.held,role,target.id);
  if(ownership.status!=='picked-up')return state;
  return Object.freeze({...state,held:ownership.held,[source]:Object.freeze(state[source].filter(carrot=>carrot!==target))});
}
