import {venue} from './venue.mjs';

// Read the simulator ledger, never item meshes, control events, or the
// number of pickups. A receipt names one carrot stashed at the burrow.
export function countRabbitHuntStashedCarrots(snapshot){
  const ids=new Set();
  for(const receipt of snapshot.banked){
    const position=receipt?.position;
    if(typeof receipt?.objectId==='string'&&receipt.objectId.trim()&&
      Array.isArray(position)&&position.length===2&&
      position.every((axis,i)=>axis===venue.burrow[i])){
      ids.add(receipt.objectId);
    }
  }
  return ids.size;
}

// Always fill the other authored seat, not a second rabbit seat.
export function rabbitHuntOppositeRole(role){
  if(role==='rabbit')return 'farmer';
  if(role==='farmer')return 'rabbit';
  return null;
}
