import {createGreasedPigRound} from './round-model.mjs';
import {greasedPigBotIntent} from './bot-intent.mjs';

const seats=Object.freeze({human:'player',farmhand:'bot'});

// The transport adapters can move or act as the one human seat only.
// Behind that boundary, both seats share the same standard round as Watch.
export function createGreasedPigSolo(options){
  const round=createGreasedPigRound(options);
  function snapshot(){return {...round.snapshot(),seats};}

  function move(directions){
    const state=round.snapshot();
    if(state.result)return snapshot();
    const decision=greasedPigBotIntent(state,'farmhand');
    const moved=round.move({
      human:directions?.human,
      farmhand:decision?.kind==='move'?decision.direction:undefined
    });
    if(!moved.result){
      const intent=greasedPigBotIntent(moved,'farmhand');
      if(intent?.kind==='grab'||intent?.kind==='shift')round.input('farmhand',intent);
    }
    return snapshot();
  }

  function input(role,action){
    return role==='human'&&round.input('human',action);
  }

  return Object.freeze({snapshot,move,input});
}
