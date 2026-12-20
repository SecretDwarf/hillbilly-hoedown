import {rabbitHuntBotIntent} from './bot-intent.mjs';
import {createRabbitHuntStandardRound} from './round-model.mjs';

export const RABBIT_HUNT_WATCH_STEP_MS=100;

// The seed sets how often the farmer reacts. It changes only the bot's
// decision cadence, never the spawn, simulator rules, score or outcome.
export function createRabbitHuntWatch({seed=0,durationMs,scenario='standard'}={}){
  if(!Number.isSafeInteger(seed))throw new TypeError('Watch seed must be an integer');
  if(!['standard','recovery'].includes(scenario))throw new TypeError('Unknown Watch scenario');
  const round=createRabbitHuntStandardRound({durationMs});
  const farmerCadence=3+((seed%3)+3)%3;
  const rabbitHesitationCadence=farmerCadence-1;
  let stepIndex=0,lastActions=Object.freeze([]);
  let tagged=false;
  function step(){
    if(round.snapshot().result)return round.snapshot();
    stepIndex++;
    const clock=round.advance(RABBIT_HUNT_WATCH_STEP_MS);
    const actions=[];
    if(!clock.result){
      // The recovery rabbit hesitates while carrying, giving the pursuer
      // a chance at one legal tag. The farmer rests after that tag.
      const recovery=scenario==='recovery';
      const farmerActs=recovery?!tagged:stepIndex%farmerCadence===0;
      const hesitating=recovery&&!tagged&&clock.held.some(item=>item.actorId==='rabbit');
      const roles=[];
      if(!hesitating||stepIndex%rabbitHesitationCadence===0)roles.push('rabbit');
      if(farmerActs)roles.push('farmer');
      for(const role of roles){
        const action=rabbitHuntBotIntent(round.snapshot(),role);
        if(action&&round.input(role,action)){
          actions.push(Object.freeze({role,action:Object.freeze(action)}));
          if(action.type==='tag')tagged=true;
        }
      }
    }
    lastActions=Object.freeze(actions);
    return round.snapshot();
  }
  return Object.freeze({step,snapshot:round.snapshot,lastActions:()=>lastActions});
}
