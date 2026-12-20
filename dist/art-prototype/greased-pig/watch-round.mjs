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
export function createGreasedPigWatch({seed=0,durationMs,scenario='standard'}={}){
  if(!Number.isSafeInteger(seed))throw new TypeError('Watch seed must be an integer');
  if(!['standard','recovery'].includes(scenario))throw new RangeError('Unknown Greased Pig Watch scenario');
  let firstSlip=null, chasedAgain=false;
  const round=createGreasedPigRound({durationMs,random:gameplayRandom(seed)});
  const roles=(seed&1)?['farmhand','human']:['human','farmhand'];

  function step(){
    const before=round.snapshot();
    if(before.result)return before;
    const directions={};
    for(const role of roles){
      const intent=greasedPigBotIntent(before,role);
      if(intent?.kind==='move'){
        if(role===firstSlip?.role)chasedAgain=true;
        directions[role]=intent.direction;
      }
    }
    const moved=round.move(directions);
    if(moved.result)return moved;
    firstSlip??=moved.lastSlip;
    for(const role of roles){
      const live=round.snapshot(), intent=greasedPigBotIntent(live,role);
      // The exhibition bot misses the second prompt of its first hold.
      // The standard clock, not this script, releases the pig and applies
      // the regrab grace. After that, resume the unmodified bot policy.
      if(scenario==='recovery'&&!firstSlip&&intent?.kind==='shift'&&live.grip.index===1)continue;
      // In the recovery showcase, let the pig gain ground before its
      // former holder regrabs it. The subsequent chase still uses move().
      if(scenario==='recovery'&&role===firstSlip?.role&&!chasedAgain&&intent?.kind==='grab')continue;
      if(intent?.kind==='grab'||intent?.kind==='shift')round.input(role,intent);
    }
    return round.snapshot();
  }

  return Object.freeze({step,snapshot:round.snapshot});
}
