import {FOX_HEN_IDS} from './round-input.mjs';
import {venue} from './venue.mjs';

const atSlot=(point,slot)=>Array.isArray(point)&&point.length===2&&slot&&
 point[0]===slot[0]&&point[1]===slot[1];

function resultOf(hen){
 if(hen.carrier!==null)return null;
 if(hen.secured===true&&hen.stolen!==true&&Number.isInteger(hen.penSlot)&&
    atSlot(hen.position,venue.safePen.slots[hen.penSlot]))return 'saved';
 if(hen.stolen===true&&hen.secured!==true&&Number.isInteger(hen.denSlot)&&
    atSlot(hen.position,venue.foxDen.slots[hen.denSlot]))return 'stolen';
 return null;
}

// Count the final position of each authored hen, not the number of input
// events. Duplicate identical records count once; contradictory records count
// neither way so a malformed snapshot cannot award both sides.
export function foxScore(state){
 const outcomes=new Map();
 for(const hen of Array.isArray(state?.hens)?state.hens:[]){
  if(!FOX_HEN_IDS.includes(hen?.id))continue;
  const result=resultOf(hen);
  if(!outcomes.has(hen.id))outcomes.set(hen.id,result);
  else if(outcomes.get(hen.id)!==result)outcomes.set(hen.id,null);
 }
 let saved=0,stolen=0;
 for(const result of outcomes.values()){
  if(result==='saved')saved++;
  if(result==='stolen')stolen++;
 }
 return {saved,stolen};
}
