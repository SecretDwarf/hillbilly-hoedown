import {canWalkFoxRound,venue} from './venue.mjs';

const defaultHens=Object.freeze([
 Object.freeze({id:'hen-1',position:Object.freeze([2.4,-2.3]),carrier:null}),
 Object.freeze({id:'hen-2',position:Object.freeze([.8,-2.48]),carrier:null}),
 Object.freeze({id:'hen-3',position:Object.freeze([-2,-2.36]),carrier:null})
]);
export const createFoxInputState=()=>Object.freeze({openGap:null,hens:defaultHens,foxReaction:null});

function breach(state,actor,action){
 if(state.openGap!==null)return state;
 const gap=venue.fence.find(panel=>panel.tagged&&panel.id===action.targetId);
 const from=actor.position;
 if(!gap||!canWalkFoxRound(from,from,state))return state;
 const {minX,maxX,minY,maxY}=gap.bounds;
 if(Math.hypot(from[0]-(minX+maxX)/2,from[1]-(minY+maxY)/2)>.8)return state;
 return Object.freeze({...state,openGap:gap.id});
}

function grab(state,actor,action){
 // One carrier slot. The hen remains the same entity; it cannot be both
 // carried and on the ground, and a pickup never awards a result.
 if(state.hens.some(hen=>hen.carrier==='fox'))return state;
 const hen=state.hens.find(candidate=>candidate.id===action.targetId);
 const from=actor.position;
 if(!hen||hen.carrier!==null||!canWalkFoxRound(from,hen.position,state)||
    Math.hypot(from[0]-hen.position[0],from[1]-hen.position[1])>.95)return state;
 const held=Object.freeze({...hen,carrier:'fox',position:null});
 const hens=Object.freeze(state.hens.map(candidate=>candidate===hen?held:candidate));
 return Object.freeze({...state,hens});
}

function shoo(state,defender,fox,action){
 if(defender?.role!=='defender'||fox?.role!=='fox'||action.targetId!=='fox')return state;
 const from=defender.position,target=fox.position;
 if(!target||!canWalkFoxRound(from,target,state))return state;
 const offset=target.map((value,i)=>value-from[i]);
 const distance=Math.hypot(...offset);
 if(distance>.95)return state;
 const retreat=distance>0?target.map((value,i)=>value+.38*offset[i]/distance):null;
 const stepped=retreat!==null&&canWalkFoxRound(target,retreat,state);
 // When boxed in, the Fox startles in place rather than clipping a fence.
 // Dropping, saving and awarding a hen are separate simulation events.
 const foxReaction=Object.freeze({
  kind:stepped?'retreat':'startled',
  position:Object.freeze(stepped?retreat:[...target])
 });
 return Object.freeze({...state,foxReaction});
}

// Roles and poses come from the round, not from an action envelope. Human
// and farmhand adapters can submit the same ordinary input.
export function applyFoxInput(state,actor,action,{fox}={}){
 if(!state)return state;
 if(action?.kind==='shoo')return shoo(state,actor,fox,action);
 if(actor?.role!=='fox')return state;
 if(action?.kind==='breach')return breach(state,actor,action);
 if(action?.kind==='grab')return grab(state,actor,action);
 return state;
}
