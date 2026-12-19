import {foxBotIntent} from './bot-intent.mjs';
import {createFoxRound} from './round-model.mjs';
import {canWalkFoxRound, freshSeatPose, venue} from './venue.mjs';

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
  const poses = Object.fromEntries(roles.map(role => [role, freshSeatPose(role).position]));
  const plan = standardScript(seed);
  let elapsed = 0, phase = 0, waypoint = 0, issue = null;
  let acceptedActions = 0;

  function snapshot() {
    return {round: round.snapshot(), elapsedMs: elapsed, acceptedActions, issue,
      positions: Object.fromEntries(roles.map(role => [role, [...poses[role]]]))};
  }

  function step() {
    if (round.snapshot().result || issue) return snapshot();
    elapsed = Math.min(durationMs, elapsed + 100);
    if (round.advance(elapsed)) return snapshot();
    const task = plan[phase];
    if (!task) return snapshot();
    const from = poses[task.role], next = task.route[waypoint];
    if (next) {
      const [dx,dy] = next.map((axis,i) => axis - from[i]);
      const distance = Math.hypot(dx,dy);
      const candidate = distance <= .22 ? [...next]
        : [from[0] + .22 * dx / distance, from[1] + .22 * dy / distance];
      if (!canWalkFoxRound(from, candidate, round.snapshot().state)) {
        issue = 'blocked-route';
        return snapshot();
      }
      poses[task.role] = candidate;
      if (distance <= .22) waypoint++;
      return snapshot();
    }

    const actor = {role: task.role, position: poses[task.role]};
    const before = round.snapshot().state;
    const action = task.intent === 'release' ? {kind: 'release', targetId: task.targetId}
      : foxBotIntent(before, actor);
    if (action?.kind !== task.intent || action.targetId !== task.targetId) {
      issue = 'no-legal-intent';
      return snapshot();
    }
    round.input(actor, action, elapsed);
    if (round.snapshot().state === before) issue = 'input-rejected';
    else {
      acceptedActions++;
      phase++;
      waypoint = 0;
    }
    return snapshot();
  }

  return Object.freeze({step, snapshot});
}
