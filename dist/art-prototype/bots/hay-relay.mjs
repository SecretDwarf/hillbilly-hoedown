import {
  BALES_PER_WAGON, CATCH_OPEN, hayRelayStart, hayRelayTick, hayRelayAction, relayView
} from '../../field-games/hay-relay.js';
import {HAY_TURN_SECONDS} from '../../field-games/hay-match.js';

export const HAY_TICK_SECONDS = 1 / 60;

// One timed relay. Seats follow the engine's player numbers (1 and 2).
// Supply one action edge per press, and withhold ticks while paused.
export function createHayRound({partyId, roundId, humanSeat = null, seed = 0, recovery = false, onTerminal}) {
  if (!partyId || !roundId || typeof onTerminal !== 'function') throw Error('Missing round identity or callback');
  if (![null,1,2].includes(humanSeat) || !Number.isInteger(seed)) throw Error('Invalid seat or seed');

  const actorContext = Object.freeze({activity:'hay',humanSeat});
  const relay = hayRelayStart();
  const stacked = () => (relay.wagon - 1) * BALES_PER_WAGON + relay.loaded.length;
  // The thrower retrieves drops. The current catcher starts the next wagon.
  const seat = () => ['ready','dropped'].includes(relay.phase) ? relay.thrower : relay.catcher;
  let status = 'running', ticks = 0, missPending = recovery, actionOwner = null, confirmedAction = null, tossToken = null, stackToken = null, actionOutcome = null;
  let random = seed >>> 0;
  function delay() {
    random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
    const base = relay.phase === 'flight' ? CATCH_OPEN : relay.phase === 'swap' ? 1 : .35;
    return base + .1 + .25 * (random / 2 ** 32);
  }
  let pressAt = delay();

  function view() {
    const activeSeat = status === 'running' ? seat() : null;
    return Object.freeze({
      ...relay, ...relayView(relay), status, stacked:stacked(),
      loaded:Object.freeze([...relay.loaded]), stackSides:Object.freeze([...relay.stackSides]),
      remaining:HAY_TURN_SECONDS - relay.elapsed, activeSeat,
      owner:activeSeat === null ? null : activeSeat === humanSeat ? 'human' : 'bot'
    });
  }

  function stop(reason) {
    if (status === 'running') {
      status = reason;
      const event = {partyId, roundId, status};
      if (status !== 'cancelled') event.stacked = stacked();
      onTerminal(Object.freeze(event),actorContext);
    }
    return view();
  }

  function tick({action = false} = {}) {
    actionOwner = null;
    confirmedAction = null;
    actionOutcome = null;
    tossToken = null;
    stackToken = null;
    if (status !== 'running') return view();
    const before = relay.phase;
    const actingSeat = seat();
    const bot = actingSeat !== humanSeat;
    // A missed catch is an omitted input. Only the engine can drop a bale.
    const skip = bot && before === 'flight' && missPending;
    const acted = bot ? !skip && relay.elapsed >= pressAt : action;
    actionOwner = acted ? (bot ? 'bot' : 'human') : null;
    if (acted) {
      const wagon = relay.wagon, count = stacked();
      hayRelayAction(relay);
      // Capture the engine's action response before the timer can replace its note.
      if(!bot)actionOutcome=Object.freeze({state:relay.phase===before?'miss':'success',message:relay.note});
      if(before==='ready' && relay.phase==='flight'){
        if(wagon===1)confirmedAction='hay-toss-first';
        if(!bot)tossToken=Object.freeze({kind:'toss',actor:'human',success:true,partyId,roundId,wagon,seat:actingSeat});
      }
      if(before==='carrying' && stacked()>count){
        if(wagon===2)confirmedAction='hay-stack-second';
        if(!bot)stackToken=Object.freeze({kind:'stack',actor:'human',success:true,
          partyId,roundId,wagon,seat:actingSeat,slot:relay.loaded.length});
      }
    }
    if (relay.done) return stop('completed');

    const time = Math.min(++ticks * HAY_TICK_SECONDS, HAY_TURN_SECONDS);
    hayRelayTick(relay, time - relay.elapsed);
    if (time >= HAY_TURN_SECONDS) return stop('timeout');
    if (before !== relay.phase) {
      if (skip && relay.phase === 'dropped') missPending = false;
      pressAt = relay.elapsed + delay();
    }
    return view();
  }

  return {tick, view, cancel:() => stop('cancelled'), lastActionOwner:() => actionOwner, lastConfirmedAction:() => confirmedAction, lastTossToken:() => tossToken, lastStackToken:() => stackToken, lastActionOutcome:() => actionOutcome};
}
