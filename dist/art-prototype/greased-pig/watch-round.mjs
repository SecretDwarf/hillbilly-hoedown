import {createGreasedPigRound} from './round-model.mjs';
import {greasedPigBotIntent} from './bot-intent.mjs';

function gameplayRandom(seed){
  let state=seed>>>0;
  return ()=>{
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  };
}

// Two bot seats drive the standard simulator using legal inputs only.
// Expose no player input in Watch. The seed never supplies a result.
export function createGreasedPigWatch({seed=0,durationMs}={}){
  if(!Number.isSafeInteger(seed))throw new TypeError('Watch seed must be an integer');
  const round=createGreasedPigRound({durationMs,random:gameplayRandom(seed)});
  const roles=(seed&1)?['farmhand','human']:['human','farmhand'];

  function step(){
    const before=round.snapshot();
    if(before.result)return before;
    const directions={};
    for(const role of roles){
      const intent=greasedPigBotIntent(before,role);
      if(intent?.kind==='move')directions[role]=intent.direction;
    }
    const moved=round.move(directions);
    if(moved.result)return moved;
    for(const role of roles){
      const intent=greasedPigBotIntent(round.snapshot(),role);
      if(intent?.kind==='grab'||intent?.kind==='shift')round.input(role,intent);
    }
    return round.snapshot();
  }

  return Object.freeze({step,snapshot:round.snapshot});
}
