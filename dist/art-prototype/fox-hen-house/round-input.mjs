import {canWalkFoxRound,venue} from './venue.mjs';

export const createFoxInputState=()=>Object.freeze({openGap:null});

// Role and pose come from the round, not from the action envelope. Both
// future bot and human adapters submit the same ordinary breach request.
export function applyFoxInput(state,actor,action){
 if(action?.kind!=='breach'||actor?.role!=='fox'||state?.openGap!==null)return state;
 const gap=venue.fence.find(panel=>panel.tagged&&panel.id===action.targetId);
 const from=actor.position;
 if(!gap||!canWalkFoxRound(from,from,state))return state;
 const {minX,maxX,minY,maxY}=gap.bounds;
 if(Math.hypot(from[0]-(minX+maxX)/2,from[1]-(minY+maxY)/2)>.8)return state;
 return Object.freeze({...state,openGap:gap.id});
}
