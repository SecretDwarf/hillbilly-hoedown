import {venue} from './venue.mjs';

const ready=Object.freeze({
  state:'ready',symbol:'+',label:'Ready: carrot in the row',
  rabbit:venue.seats.rabbit,
  carrot:Object.freeze([...venue.objective,.04])
});
const carriedRabbit=Object.freeze({position:Object.freeze([2.4,-1.5]),angle:Math.PI});
const ahead=.22;
const carried=Object.freeze({
  state:'carried',symbol:'→',label:'Busy: carrying, not banked',
  rabbit:carriedRabbit,
  carrot:Object.freeze([carriedRabbit.position[0]-Math.sin(carriedRabbit.angle)*ahead,
    carriedRabbit.position[1]+Math.cos(carriedRabbit.angle)*ahead,.24])
});

// These two poses are examples, not actions, game state, scores, or saves.
export function rabbitHuntPropPreview(value){
  return value==='ready'?ready:value==='carried'?carried:null;
}

// Read-only projection shared by the resolved examples and a future round
// view. The terminal snapshot remains the only authority for the outcome.
export function rabbitHuntResolvedProps(snapshot){
  const result=snapshot?.result;
  if(!result||!['completed','timeout'].includes(result.status))return null;
  const rabbit=snapshot.actors.rabbit;
  const banked=result.status==='completed'&&snapshot.banked[0];
  const loose=snapshot.loose[0];
  const row=snapshot.row[0];
  const held=snapshot.held.some(item=>item.actorId==='rabbit');
  const carrot=banked?[...banked.position,.12]:loose||row?[...(loose??row).position,.04]:
    held?[rabbit.position[0]-Math.sin(rabbit.angle)*ahead,
      rabbit.position[1]+Math.cos(rabbit.angle)*ahead,.24]:null;
  return Object.freeze({
    state:banked?'banked':'missed',
    symbol:banked?'✓':'×',
    label:banked?'Carrot stashed at burrow':
      loose?'Time’s up: carrot dropped':'Time’s up: carrot not stashed',
    rabbit,
    carrot:carrot&&Object.freeze(carrot)
  });
}
