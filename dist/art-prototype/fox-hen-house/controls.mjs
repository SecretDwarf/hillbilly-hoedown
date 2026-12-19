import {foxBotIntent} from './bot-intent.mjs';
import {applyFoxInput} from './round-input.mjs';
import {canWalkFoxRound, freshSeatPose, venue} from './venue.mjs';

const directions = new Map([
  ['ArrowUp',[0,-1]],['KeyW',[0,-1]],['ArrowDown',[0,1]],['KeyS',[0,1]],
  ['ArrowLeft',[-1,0]],['KeyA',[-1,0]],['ArrowRight',[1,0]],['KeyD',[1,0]]
]);
const stepLimit = .22;

// The host advances the round clock. Both controllers use these same bounded
// steps and ordinary commands; neither can supply arbitrary actor poses.
export function createFoxControls(round) {
  const duration = round.snapshot().remainingMs;
  const poses = Object.fromEntries(['fox','defender'].map(role => [role,freshSeatPose(role).position]));

  function actor(role) {
    return Object.hasOwn(poses,role) ? {role,position:[...poses[role]]} : null;
  }

  function move(role, delta) {
    const from = actor(role)?.position;
    if (!from || !Array.isArray(delta) || delta.length !== 2 || !delta.every(Number.isFinite))
      return false;
    const {state,result} = round.snapshot();
    const distance = Math.hypot(...delta);
    if (result || distance === 0 || !Number.isFinite(distance)) return false;
    const ratio = Math.min(1,stepLimit/distance);
    const to = from.map((axis,i) => axis+delta[i]*ratio);
    if (!canWalkFoxRound(from,to,state)) return false;
    poses[role] = to;
    return true;
  }

  function submit(role, action, elapsedMs) {
    const active = actor(role);
    if (!active || !action) return false;
    const before = round.snapshot().state;
    round.input(active,action,elapsedMs,{fox:actor('fox')});
    const after = round.snapshot().state;
    if (after.foxReaction !== before.foxReaction && after.foxReaction)
      poses.fox = [...after.foxReaction.position];
    return before !== after;
  }

  function canAccept(role, elapsedMs) {
    return !!actor(role) && Number.isFinite(elapsedMs) &&
      elapsedMs >= Math.max(0,duration-round.snapshot().remainingMs-1e-9) &&
      !round.advance(elapsedMs);
  }

  function directional(role, vector, elapsedMs) {
    return canAccept(role,elapsedMs) && move(role,vector);
  }

  function interact(role, elapsedMs) {
    if (!canAccept(role,elapsedMs)) return false;
    const active = actor(role), {state} = round.snapshot();
    const destination = role === 'fox' ? venue.foxDen : venue.safePen;
    const release = {kind:'release',targetId:destination.id};
    const next = applyFoxInput(state,active,release)!==state ? release : foxBotIntent(state,active);
    return submit(role,next,elapsedMs);
  }

  function keydown(role, {code,repeat=false} = {}, elapsedMs) {
    const direction = directions.get(code);
    if (direction) return directional(role,direction,elapsedMs);
    return code==='KeyE' && !repeat && interact(role,elapsedMs);
  }

  return Object.freeze({actor,move,submit,directional,interact,keydown});
}
