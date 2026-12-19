import {stepLobby} from '../lobby/lobby.js';
import {HEN_ACTIVITY, roundupTerminal} from '../lobby/local-party.mjs';
import {
  ROUNDUP_SPAWN, activeTeam, beginRoundup, catchHen, closestHen,
  createRoundup, roundBounds, stepRoundup
} from '../lobby/roundup.js';

export const HEN_TICK_SECONDS = 1 / 60;

function freezeView(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freezeView);
    Object.freeze(value);
  }
  return value;
}

// Pick a seeded opening target, then pursue the nearest remaining hen.
// Both teams get the same opening on the identical pen layout.
function botInput(round, position, seed, early) {
  const live = round.hens.filter(h => !h.caught);
  const distance = h => Math.hypot(h.x - position[0], h.y - position[1]);
  const target = round.caught === 0 ? live[(seed >>> 0) % live.length]
    : live.reduce((a,b) => distance(a) <= distance(b) ? a : b);
  const dx = target.x - position[0], dy = target.y - position[1];
  const length = distance(target) || 1;
  return {
    move: [dx / length, dy / length],
    action: Boolean(closestHen(round, position)) || (early && live.some(h => distance(h) < 1.5))
  };
}

// Call tick once per fixed simulation step. Pause by withholding ticks.
// humanSeat is a zero-based turn index or null. Action is a single press.
export function createHenRound({
  partyId, roundId, seed = 0, humanSeat = null, teams = [], recovery = false, onTerminal
}) {
  if (!partyId || !roundId || typeof onTerminal !== 'function') throw Error('Missing round identity or callback');
  if (![null,0,1].includes(humanSeat) || !Number.isInteger(seed)) throw Error('Invalid seat or seed');
  const active = {activity:HEN_ACTIVITY, partyId, roundId};
  const actorContext = Object.freeze({activity:HEN_ACTIVITY,humanSeat});
  const spawn = () => ({position:[...ROUNDUP_SPAWN], angle:0});
  let round = beginRoundup(createRoundup(...teams)), actor = spawn();
  let early = recovery, terminal = null, attempt = null, actionOwner = null, confirmedAction = null;
  const human = () => round.turn === humanSeat;

  function view() {
    return freezeView({
      activity:active.activity, phase:terminal?.status === 'cancelled' ? 'cancelled' : round.phase,
      turn:round.turn, team:activeTeam(round).id, owner:terminal ? null : human() ? 'human' : 'bot',
      elapsed:round.elapsed, remaining:round.remaining, actor, hens:round.hens,
      caught:round.caught, attempt, scores:round.scores, result:round.result
    });
  }

  function stop() {
    if (!terminal) {
      terminal = freezeView(roundupTerminal(active, round));
      onTerminal(terminal,actorContext);
    }
    return view();
  }

  function tick(input = {}) {
    actionOwner = null;
    confirmedAction = null;
    if (terminal) return view();
    if (round.phase === 'handoff') {
      round = beginRoundup(round);
      actor = spawn();
    }
    const bot = !human();
    const {move, action} = bot ? botInput(round, actor.position, seed, early) : input;
    actor = stepLobby(actor, {move, dt:HEN_TICK_SECONDS});
    actor.position = roundBounds(actor.position);
    attempt = null;
    if (action) {
      if (bot) early = false;
      const next = catchHen(round, actor.position);
      attempt = next === round ? 'miss' : 'catch';
      if(next!==round)confirmedAction='hen-catch';
      round = next;
    }
    round = stepRoundup(round, HEN_TICK_SECONDS, actor.position);
    actionOwner = action ? (bot ? 'bot' : 'human') : null;
    return round.phase === 'finished' ? stop() : view();
  }

  return {view, tick, cancel:stop, lastActionOwner:() => actionOwner, lastConfirmedAction:() => confirmedAction};
}
