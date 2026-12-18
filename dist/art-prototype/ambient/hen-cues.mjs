import {ANIMAL_IDLE_FRAMES, ANIMAL_IDLE_HZ} from './animal-idle.mjs';

const colors = ['white', 'brown', 'speckled'];

// Read-only roundup snapshot and active farmer [x,y]. Cache chickenMesh(...meshArgs)
// by color/action/phase in the renderer. A null mesh means skip this draw.
export function henCue({phase, elapsed}, hen, farmer, {reducedMotion = false} = {}) {
  if (hen.caught) return {cue: 'caught', meshArgs: null};

  // Mirror the existing flee distance solely for the wing display.
  const startled = phase === 'playing' && farmer != null &&
    Math.hypot(hen.x - farmer[0], hen.y - farmer[1]) < 1.5;
  const cue = startled ? 'startled' : 'idle';
  const color = colors[hen.id % colors.length];
  if (reducedMotion || phase !== 'playing') {
    return {cue, meshArgs: [color, startled ? 'flap' : 'idle', startled ? Math.PI / 2 : 0]};
  }

  const tick = Math.floor(elapsed * ANIMAL_IDLE_HZ);
  const cycles = startled ? 2 : 0.72;
  const frame = Math.floor(tick * cycles * ANIMAL_IDLE_FRAMES / ANIMAL_IDLE_HZ + hen.id * 3)
    % ANIMAL_IDLE_FRAMES;
  return {cue, meshArgs: [color, startled ? 'flap' : 'peck', frame * 2 * Math.PI / ANIMAL_IDLE_FRAMES]};
}
