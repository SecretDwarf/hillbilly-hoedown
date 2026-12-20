import {applyRabbitHuntInput,createRabbitHuntRound} from './round.mjs';

// Human and bot callers submit the same intent. Only the reducer decides
// whether movement, pickup or banking succeeds.
export function createRabbitHuntInput(){
  let state=createRabbitHuntRound();
  function input(role,action){
    let next=state;
    if(action?.type==='interact'&&role==='rabbit'){
      if(state.held.some(item=>item.actorId===role)){
        next=applyRabbitHuntInput(state,role,{type:'drop'});
      }else{
        // Recover a reachable loose carrot before trying unused row produce.
        for(const carrot of [...state.loose,...state.row]){
          next=applyRabbitHuntInput(state,role,{type:'take',carrotId:carrot.id});
          if(next!==state)break;
        }
      }
    }else{
      next=applyRabbitHuntInput(state,role,action);
    }
    const applied=next!==state;
    state=next;
    return applied;
  }
  return Object.freeze({input,snapshot:()=>state});
}
