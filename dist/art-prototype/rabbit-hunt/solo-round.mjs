import {rabbitHuntBotIntent} from './bot-intent.mjs';
import {createRabbitHuntStandardRound} from './round-model.mjs';
import {rabbitHuntOppositeRole} from './score.mjs';

// The Solo host owns the farmhand tick. Keyboard and touch submit through
// input(), which can address only the assigned human seat.
export function createRabbitHuntSolo({humanRole='rabbit'}={}){
  const farmhand=rabbitHuntOppositeRole(humanRole);
  if(!farmhand)throw new TypeError('Rabbit Hunt Solo needs an authored human seat');
  const seats=Object.freeze({human:humanRole,farmhand});
  const round=createRabbitHuntStandardRound();
  const snapshot=()=>Object.freeze({...round.snapshot(),seats});

  function input(role,action){
    return role===seats.human&&round.input(seats.human,action);
  }

  function stepFarmhand(){
    const decision=rabbitHuntBotIntent(round.snapshot(),seats.farmhand);
    return decision!==null&&round.input(seats.farmhand,decision);
  }

  return Object.freeze({snapshot,input,stepFarmhand});
}
