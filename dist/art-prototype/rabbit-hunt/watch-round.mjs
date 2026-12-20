import {rabbitHuntBotIntent} from './bot-intent.mjs';
import {createRabbitHuntStandardRound} from './round-model.mjs';

export const RABBIT_HUNT_WATCH_STEP_MS=100;

// The seed sets how often the farmer reacts. It changes only the bot's
// decision cadence, never the spawn, simulator rules, score or outcome.
export function createRabbitHuntWatch({seed=0,durationMs}={}){
  if(!Number.isSafeInteger(seed))throw new TypeError('Watch seed must be an integer');
  const round=createRabbitHuntStandardRound({durationMs});
  const farmerCadence=3+((seed%3)+3)%3;
  let stepIndex=0,lastActions=Object.freeze([]);
  function step(){
    if(round.snapshot().result)return round.snapshot();
    stepIndex++;
    const clock=round.advance(RABBIT_HUNT_WATCH_STEP_MS);
    const actions=[];
    if(!clock.result){
      const roles=stepIndex%farmerCadence===0?['rabbit','farmer']:['rabbit'];
      for(const role of roles){
        const action=rabbitHuntBotIntent(round.snapshot(),role);
        if(action&&round.input(role,action))
          actions.push(Object.freeze({role,action:Object.freeze(action)}));
      }
    }
    lastActions=Object.freeze(actions);
    return round.snapshot();
  }
  return Object.freeze({step,snapshot:round.snapshot,lastActions:()=>lastActions});
}
