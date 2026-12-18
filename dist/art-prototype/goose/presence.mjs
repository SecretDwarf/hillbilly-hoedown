// Cosmetic only. Pass meshArgs to gooseMesh and cache the 16 possible poses.
// Forward is +Y. dt is unpaused display time in seconds, player is [x,y].
const west = -8.55, east = -7.85, y = -1.4;
const halfTurn = Math.PI / 2;

export function createGoosePresence() {
  let x = west, direction = 1, angle = -halfTurn, stride = 0;
  let watching = false, greeting = 0;

  return function sample(dt, player, {reducedMotion = false} = {}) {
    if (reducedMotion) {
      return {origin:[-8.2,y,0], angle:-0.65, meshArgs:['white','honk',halfTurn], caption:'Honk!'};
    }

    const step = Math.max(0, Math.min(dt, 0.1));
    const dx = player[0] - x, dy = player[1] - y;
    const distance = Math.hypot(dx, dy);
    // A wider exit radius keeps the greeting from repeating at the edge.
    const near = distance <= (watching ? 4.2 : 3.8);
    if (near && !watching) greeting = 0;
    watching = near;
    const target = near ? (distance < 0.01 ? angle : Math.atan2(-dx,dy)) : -direction * halfTurn;
    const delta = Math.atan2(Math.sin(target-angle), Math.cos(target-angle));
    const limit = 4 * step;
    angle += Math.max(-limit, Math.min(limit, delta));

    let action = 'idle', phase = 0, caption = '';
    if (near) {
      if (Math.abs(delta) < 0.25 || greeting > 0) {
        greeting += step;
        if (greeting < 1) {
          action = 'honk';
          phase = Math.round(greeting * 6) * Math.PI / 6;
          caption = 'Honk!';
        }
      }
    } else if (Math.abs(delta) <= limit) {
      x = Math.max(west, Math.min(east, x + direction * step * 0.35));
      if (x === east || x === west) direction = x === east ? -1 : 1;
      stride = (stride + step * 1.5) % 1;
      action = 'walk';
      phase = Math.floor(stride * 8) * Math.PI / 4;
    }
    return {origin:[x,y,0], angle, meshArgs:['white',action,phase], caption};
  };
}
