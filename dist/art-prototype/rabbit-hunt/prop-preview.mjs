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
