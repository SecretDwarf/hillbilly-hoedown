import {roundLength} from '../../pig-rules.js';
import {GREASED_PIG_STEP_MS} from './movement.mjs';
import {createGreasedPigInput} from './round-input.mjs';

// Standard demo objective: complete one full grip before the timer runs
// out. Keep the continuous input simulator reusable for practice; this
// wrapper is the single authority for the scored round and its deadline.
export function createGreasedPigRound({durationMs=roundLength,random=Math.random}={}){
  if(!Number.isSafeInteger(durationMs)||durationMs<=0)
    throw new RangeError('Greased Pig needs a positive whole-millisecond duration');
  const sim=createGreasedPigInput({random});
  let now=0,result=null;
  function settle(status){
    const scores={human:0,farmhand:0};
    for(const entry of sim.snapshot().catchLedger)scores[entry.role]++;
    const winner=scores.human===scores.farmhand?null:scores.human>scores.farmhand?'human':'farmhand';
    result??=Object.freeze({status,reason:status==='completed'?'catch-confirmed':'time-limit',
      scores:Object.freeze(scores),winner,elapsedMs:now});
  }

  function snapshot(){
    return {...sim.snapshot(),now,remainingMs:durationMs-now,result};
  }
  function move(directions){
    if(!result){
      now=Math.min(durationMs,now+GREASED_PIG_STEP_MS);
      // Deadline precedes all new movement and inputs at that boundary.
      if(now===durationMs)settle('timeout');
      else sim.move(directions);
    }
    return snapshot();
  }
  function input(role,action){
    if(result||!sim.input(role,action))return false;
    if(sim.snapshot().catchLedger.length)settle('completed');
    return true;
  }
  return Object.freeze({snapshot,move,input});
}
