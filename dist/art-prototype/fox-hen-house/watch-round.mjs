import {foxBotIntent} from './bot-intent.mjs';
import {createFoxRound} from './round-model.mjs';
import {createFoxControls} from './controls.mjs';
import {venue} from './venue.mjs';

export const FOX_WATCH_TICK_MS = 100;
const roles = ['fox', 'defender'];
const gapFront = [2.4, -1.13], gapBack = [2.4, -2.17];
const pickup2 = [.8, -2.48], pickup3 = [-2, -2.48];
const den = [0, -2.55], pen = [2.4, 2.5];

function standardScript(seed) {
  const last = (seed & 1) === 0 ? 'defender' : 'fox';
  const deliver = (role, pickup, targetId, enter = []) => [
    {role, route: [...enter, pickup], intent: role === 'fox' ? 'grab' : 'gather', targetId},
    {role, route: role === 'fox' ? [den] : [gapBack, pen],
      intent: 'release', targetId: role === 'fox' ? venue.foxDen.id : venue.safePen.id}
  ];
  return [
    {role: 'fox', route: [[-2.5, 3.4], [2.4, 3.4], gapFront],
      intent: 'breach', targetId: 'fox-gap'},
    ...deliver('fox', gapBack, 'hen-1'),
    ...deliver('defender', pickup2, 'hen-2', [gapBack]),
    ...deliver(last, pickup3, 'hen-3', last === 'fox' ? [] : [gapBack])
  ];
}

// Fixed simulation steps make the little exhibition replayable. Waypoints
// choreograph the standard round, not its score or the success of an input.
export function createFoxWatch({seed = 0, durationMs = 30000} = {}) {
  if (!Number.isSafeInteger(seed)) throw new TypeError('Watch seed must be an integer');
  const round = createFoxRound({durationMs});
  const controls = createFoxControls(round);
  const plan = standardScript(seed);
  let elapsed = 0, phase = 0, waypoint = 0, issue = null;
  let acceptedActions = 0;

  function snapshot() {
    return {round: round.snapshot(), elapsedMs: elapsed, acceptedActions, issue,
      positions: Object.fromEntries(roles.map(role => [role, controls.actor(role).position]))};
  }

  function step() {
    if (round.snapshot().result || issue) return snapshot();
    elapsed = Math.min(durationMs, elapsed + FOX_WATCH_TICK_MS);
    if (round.advance(elapsed)) return snapshot();
    const task = plan[phase];
    if (!task) return snapshot();
    const actor = controls.actor(task.role), next = task.route[waypoint];
    if (next) {
      const delta = next.map((axis,i) => axis - actor.position[i]);
      if (Math.hypot(...delta) > 1e-9 && !controls.move(task.role,delta)) {
        issue = 'blocked-route';
        return snapshot();
      }
      if (controls.actor(task.role).position.every((axis,i) => Math.abs(axis-next[i]) < 1e-9))
        waypoint++;
      return snapshot();
    }

    const before = round.snapshot().state;
    const action = task.intent === 'release' ? {kind: 'release', targetId: task.targetId}
      : foxBotIntent(before, actor);
    if (action?.kind !== task.intent || action.targetId !== task.targetId) {
      issue = 'no-legal-intent';
      return snapshot();
    }
    if (!controls.submit(task.role,action,elapsed)) issue = 'input-rejected';
    else {
      acceptedActions++;
      phase++;
      waypoint = 0;
    }
    return snapshot();
  }

  return Object.freeze({step, snapshot});
}
