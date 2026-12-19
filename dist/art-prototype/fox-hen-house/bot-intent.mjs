import {applyFoxInput} from './round-input.mjs';
import {venue} from './venue.mjs';

// One decision at the supplied pose. The immutable input reducer returns
// the original state for illegal attempts, so range and line of sight stay
// owned by the same rules as human input. Only the caller commits an action.
export function foxBotIntent(state,actor){
  if(!state || (actor?.role!=='fox' && actor?.role!=='defender'))return null;
  const fox=actor.role==='fox';
  const kind=fox?'grab':'gather';
  for(const hen of state.hens){
    const action={kind,targetId:hen.id};
    if(applyFoxInput(state,actor,action)!==state)return action;
  }
  if(fox && state.openGap===null){
    const gap=venue.fence.find(panel=>panel.tagged);
    if(gap){
      const action={kind:'breach',targetId:gap.id};
      if(applyFoxInput(state,actor,action)!==state)return action;
    }
  }
  return null;
}
