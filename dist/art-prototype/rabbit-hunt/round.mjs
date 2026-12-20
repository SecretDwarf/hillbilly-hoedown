import {tryCarry} from '../../field-games/carry.js';
import {venue,freshRabbitHuntSeat,canWalkRabbitHunt} from './venue.mjs';

export const RABBIT_HUNT_TAKE_RANGE=.55;
const actors=()=>Object.freeze(Object.fromEntries(Object.keys(venue.seats).map(role=>{
  const {position,angle}=freshRabbitHuntSeat(role);
  return [role,Object.freeze({position:Object.freeze(position),angle})];
})));

export function createRabbitHuntRound(){
  return Object.freeze({
    actors:actors(),
    row:Object.freeze([Object.freeze({id:'row-carrot',position:venue.objective})]),
    held:Object.freeze([])
  });
}

// This is the common action seam for human and bot controllers. Controllers
// supply intent only; reach is measured from the current simulator seat.
export function applyRabbitHuntInput(state,role,input){
  if(role!=='rabbit'||input?.type!=='take')return state;
  const from=state.actors.rabbit.position;
  const target=state.row.find(carrot=>carrot.id===input.carrotId);
  if(!target||!canWalkRabbitHunt(from,target.position)||
    Math.hypot(from[0]-target.position[0],from[1]-target.position[1])>RABBIT_HUNT_TAKE_RANGE)return state;
  const ownership=tryCarry(state.held,role,target.id);
  if(ownership.status!=='picked-up')return state;
  return Object.freeze({...state,held:ownership.held,row:Object.freeze(state.row.filter(carrot=>carrot!==target))});
}
