import {createRabbitHuntInput} from './round-input.mjs';
import {countRabbitHuntStashedCarrots} from './score.mjs';

export const RABBIT_HUNT_STANDARD_DURATION_MS=30_000;
export const RABBIT_HUNT_STANDARD_TARGET=1;

// The host advances simulation time before dispatching that step's inputs.
// The input adapter stays reusable for practice; only this wrapper can settle.
export function createRabbitHuntStandardRound({durationMs=RABBIT_HUNT_STANDARD_DURATION_MS}={}){
  if(!Number.isSafeInteger(durationMs)||durationMs<=0)
    throw new RangeError('Rabbit Hunt needs a positive whole-millisecond duration');
  const sim=createRabbitHuntInput();
  let now=0,result=null;
  function settle(status,total){
    if(result)return;
    result=Object.freeze({
      status,reason:status==='completed'?'carrot-stashed':'time-limit',
      scores:Object.freeze({rabbit:total,farmer:0}),
      winner:total>=RABBIT_HUNT_STANDARD_TARGET?'rabbit':null,elapsedMs:now
    });
  }
  function snapshot(){
    return Object.freeze({...sim.snapshot(),now,remainingMs:durationMs-now,result});
  }
  function advance(elapsedMs){
    if(!Number.isSafeInteger(elapsedMs)||elapsedMs<0)
      throw new RangeError('Elapsed simulation time must be a non-negative whole millisecond count');
    if(!result){
      now+=Math.min(elapsedMs,durationMs-now);
      if(now===durationMs)settle('timeout',countRabbitHuntStashedCarrots(sim.snapshot()));
    }
    return snapshot();
  }
  function input(role,action){
    if(result||!sim.input(role,action))return false;
    const total=countRabbitHuntStashedCarrots(sim.snapshot());
    if(total>=RABBIT_HUNT_STANDARD_TARGET)settle('completed',total);
    return true;
  }
  return Object.freeze({snapshot,advance,input});
}
