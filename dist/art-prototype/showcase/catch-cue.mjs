import {closestHen} from '../lobby/roundup.js';

// Read the same engine eligibility used for the Catch action. No independent clock.
export function catchWindow({phase,mode,activity,round,paused}={}){
 if(phase!=='playing'||mode!=='solo'||paused||round?.owner!=='human')return false;
 if(activity==='hay')return round.phase==='flight'&&round.canCatch===true;
 return activity==='coop'&&Boolean(closestHen(round,round.actor.position));
}

export function createCatchCue(onOpen){
 let wasOpen=false;
 return (snapshot,{sound=true}={})=>{
  if(snapshot.phase==='playing'&&snapshot.paused)return false;
  const open=catchWindow(snapshot);
  if(open&&!wasOpen&&sound)onOpen();
  wasOpen=open;
  return open;
 };
}
