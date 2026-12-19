import {createFoxRound} from './round-model.mjs';
import {createFoxControls} from './controls.mjs';
import {foxBotIntent} from './bot-intent.mjs';
import {canWalkFoxRound, venue} from './venue.mjs';

const roles = ['fox','defender'];
const routes = [[-2.5,3.4],[2.4,3.4],[2.4,-1.13],[2.4,-2.17]];
const approach = routes[2];

// Find the first waypoint on a collision-checked path. These are the same
// small yard corridors used by Watch; a closed gap is not traversable.
function nextPoint(from, to, state) {
  const queue = [{position:from,first:null}], seen = new Set();
  const nodes = [to,...routes];
  for(const {position,first} of queue){
    for(const [index,node] of nodes.entries()){
      if(seen.has(index) || !canWalkFoxRound(position,node,state)) continue;
      if(index===0) return first??node;
      seen.add(index);
      queue.push({position:node,first:first??node});
    }
  }
  return null;
}

function stepFarmhand(role, round, controls, elapsedMs){
  const actor = controls.actor(role), {state} = round.snapshot();
  const target = role==='fox' ? venue.foxDen : venue.safePen;
  const held = state.hens.some(hen=>hen.carrier===role);
  if(held && controls.submit(role,{kind:'release',targetId:target.id},elapsedMs)) return;
  const action = foxBotIntent(state,actor);
  if(action && controls.submit(role,action,elapsedMs)) return;

  const goals = held ? [target.slots[1]]
    : state.openGap===null ? [approach]
    : state.hens.filter(h=>h.carrier===null && !h.secured && !h.stolen)
      .map(h=>h.position);
  for(const goal of goals){
    const next = nextPoint(actor.position,goal,state);
    if(next && controls.move(role,next.map((axis,i)=>axis-actor.position[i]))) break;
  }
}

// Ready is a host concern. This factory realizes the approved seating
// when a host starts the round; the caller cannot submit a role override.
export function createFoxSolo({humanRole='defender',durationMs=30000}={}) {
  if(!roles.includes(humanRole)) throw new RangeError('Unknown Fox Solo role');
  const farmhandRole=roles.find(role=>role!==humanRole);
  const seats=Object.freeze(roles.map(role=>Object.freeze({
    role,owner:role===humanRole?'human':'bot'
  })));
  const round=createFoxRound({durationMs}), controls=createFoxControls(round);
  let humanActions=0, activeAt=0, lastBotStep=0;
  const accept = ms => Number.isFinite(ms) && ms>=activeAt;
  const input = (ms, apply, action=false) => {
    if(!accept(ms)) return false;
    activeAt=ms;
    const before=round.snapshot().state;
    const success=apply();
    if(action && success && before!==round.snapshot().state) humanActions++;
    return success;
  };

  // The touch binder passes a role argument. It must agree with the owned
  // seat; no raw bot or simulator mutation is reachable from these controls.
  const humanControls=Object.freeze({
    keydown:(role,event,ms)=>role===humanRole &&
      input(ms,()=>controls.keydown(humanRole,event,ms),event?.code==='KeyE'),
    directional:(role,vector,ms)=>role===humanRole &&
      input(ms,()=>controls.directional(humanRole,vector,ms)),
    interact:(role,ms)=>role===humanRole &&
      input(ms,()=>controls.interact(humanRole,ms),true)
  });

  function snapshot(){
    return {round:round.snapshot(),seats,humanActions,
      positions:Object.fromEntries(roles.map(role=>[role,controls.actor(role).position]))};
  }

  function step(elapsedMs){
    if(accept(elapsedMs) && elapsedMs>lastBotStep){
      activeAt=lastBotStep=elapsedMs;
      if(!round.advance(elapsedMs)) stepFarmhand(farmhandRole,round,controls,elapsedMs);
    }
    return snapshot();
  }

  return Object.freeze({humanControls,step,snapshot});
}
