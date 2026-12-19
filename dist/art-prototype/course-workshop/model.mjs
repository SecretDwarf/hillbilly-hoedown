import {slalomDriving} from '../../slalom.js';
// Local data only. Coordinates follow dist/slalom.js, with travel toward smaller y.
const slot = 'hillbilly-hoedown.course-workshop.slalom.v1';
export const sample = Object.freeze({
  name: 'Shopping Cart Slalom',
  start: Object.freeze({x: 300, y: 573}),
  gates: Object.freeze([
    [238, 495, 128], [402, 399, 120], [193, 305, 116],
    [363, 213, 112], [493, 119, 108]
  ].map(([x, y, width], i) => Object.freeze({number: i + 1, x, y, width}))),
  finish: Object.freeze({x: 300, y: 40})
});

function requireValid(ok, reason) {
  if (!ok) throw new Error(reason);
}

function fields(value, keys) {
  return value && Object.getPrototypeOf(value) === Object.prototype &&
    Reflect.ownKeys(value).length === keys.length &&
    keys.every(key => Object.hasOwn(value, key));
}

// Clip a segment against a closed rectangle. Touching a protected edge counts.
function intersects(a, b, box) {
  let low = 0, high = 1;
  for (const [axis, size] of [['x', 'width'], ['y', 'height']]) {
    const delta = b[axis] - a[axis];
    const near = box[axis] - a[axis], far = near + box[size];
    if (!delta) {
      if (near > 0 || far < 0) return false;
    } else {
      low = Math.max(low, Math.min(near / delta, far / delta));
      high = Math.min(high, Math.max(near / delta, far / delta));
    }
  }
  return low <= high;
}

// Carry the cart-center interval forward through every gate at its best
// steering-to-downhill-speed ratio. The first leg allows for starting at rest.
function checkDrivingClearance(start,gates) {
  const {roadLeft,roadRight,cartMargin,brakeSpeed,brakeSteerSpeed,speedResponse}=slalomDriving;
  const minimumX=roadLeft+cartMargin,maximumX=roadRight-cartMargin;
  const ratio=brakeSteerSpeed/brakeSpeed;
  let left=start.x,right=start.x,previousY=start.y;
  for(const [i,gate] of gates.entries()){
    const travel=ratio*(previousY-gate.y+(i===0?brakeSpeed/speedResponse:0));
    left=Math.max(minimumX,gate.x-gate.width/2,left-travel);
    right=Math.min(maximumX,gate.x+gate.width/2,right+travel);
    requireValid(left<=right,'Not enough driving clearance to reach gate '+gate.number+'.');
    previousY=gate.y;
  }
}

// Throws a displayable reason. Terrain uses minimum x/y plus positive extents.
export function validate(course, forbidden = []) {
  requireValid(fields(course, ['name','start','gates','finish']),
    'Provide only a name, start, gates and finish.');
  const {name, start, gates, finish} = course;
  requireValid(typeof name === 'string' && name.length <= 32 && name.trim() === name &&
    /^[\p{L}\p{N} '!-]+$/u.test(name) && name.length, 'Choose a plain name of 1–32 characters.');
  for (const key of ['start', 'finish']) {
    const point = course[key];
    requireValid(fields(point, ['x','y']) && point.x === sample[key].x &&
      point.y === sample[key].y, 'Keep the original ' + key + ' position.');
  }
  requireValid(Array.isArray(gates) && gates.length >= 1 && gates.length <= 12 &&
    Reflect.ownKeys(gates).length === gates.length + 1, 'Use 1–12 numbered gates.');
  let previous = start;
  for (const [i, gate] of gates.entries()) {
    const label = 'Gate ' + (i + 1);
    requireValid(fields(gate, ['number','x','y','width']) && gate.number === i + 1,
      label + ' must be numbered in sequence and contain only gate data.');
    const {x, y, width} = gate;
    requireValid(Number.isInteger(width) && width >= 108 && width <= 128,
      label + ' needs a width of 108–128.');
    requireValid(Number.isInteger(x) && Number.isInteger(y) && x - width/2 >= 44 &&
      x + width/2 <= 556 && y > finish.y && y < start.y, label + ' must fit on the road.');
    requireValid(previous.y >= y, label + ' is out of travel order.');
    // Gate stripes have a two-unit half-depth. Keep clear of the three-unit end lines.
    requireValid(start.y - y > 5 && y - finish.y > 5,
      label + ' overlaps the protected start or finish line.');
    requireValid(previous.y - y > 4, label + ' overlaps another checkpoint.');
    previous = gate;
  }

  requireValid(Array.isArray(forbidden), 'Supply a list of protected rectangles.');
  const route = [start, ...gates, finish];
  for (const box of forbidden) {
    requireValid(fields(box, ['x','y','width','height']) && Object.values(box).every(Number.isFinite)
      && box.width > 0 && box.height > 0, 'Invalid protected rectangle.');
    for (const [i, point] of route.entries()) {
      const half = point.width ? point.width / 2 : 256;
      const depth = point === finish ? 3 : 2;
      const overlaps = point.x + half >= box.x && point.x - half <= box.x + box.width &&
        point.y + depth >= box.y && point.y - depth <= box.y + box.height;
      requireValid(!overlaps && (!i || !intersects(route[i-1], point, box)),
        'Protected terrain at or approaching ' + (point.number ? 'gate ' + i : i ? 'finish' : 'start') + '.');
    }
  }
  checkDrivingClearance(start,gates);
  return true;
}

// Supply current profile flags from the host. No progression is written here.
export function openWorkshop({access, storage, forbidden = []} = {}) {
  let draft = structuredClone(sample);
  const read = () => structuredClone(draft);
  function checkAccess() {
    const flags = access?.();
    requireValid(flags?.mastered === true, 'Master both base games first.');
    requireValid(flags.sampleCompleted === true, 'Complete the official slalom first.');
  }
  function edit(change) {
    checkAccess();
    const next = read();
    change(next);
    validate(next, forbidden);
    draft = next;
    return read();
  }
  function index(number) {
    requireValid(Number.isInteger(number) && number >= 1 && number <= draft.gates.length,
      'Select an existing gate number.');
    return number - 1;
  }
  return {
    read,
    restore: () => edit(next => Object.assign(next, structuredClone(sample))),
    move: (number, x, y) => edit(next => Object.assign(next.gates[index(number)], {x, y})),
    reorder: (from, to) => edit(({gates}) => {
      // Move the opening to another row, preserving downhill traversal.
      const rows = gates.map(g => g.y);
      const [gate] = gates.splice(index(from), 1);
      gates.splice(index(to), 0, gate);
      gates.forEach((g, i) => Object.assign(g, {number: i + 1, y: rows[i]}));
    }),
    save(name) {
      checkAccess();
      const next = read();
      next.name = name;
      validate(next, forbidden);
      storage.setItem(slot, JSON.stringify(next));
      draft = next;
      return read();
    },
    load() {
      checkAccess();
      const raw = storage.getItem(slot);
      if (raw === null) return null;
      requireValid(typeof raw === 'string' && raw.length <= 2048, 'Invalid local course size.');
      let next;
      try { next = JSON.parse(raw); }
      catch { throw new Error('Unreadable local course.'); }
      validate(next, forbidden);
      draft = next;
      return read();
    }
  };
}
