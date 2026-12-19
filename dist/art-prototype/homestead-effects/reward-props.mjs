import {henStationMesh} from '../coop/coop.js';
import {produceMesh} from '../produce/produce.js';
import {rectangularBaleMesh} from '../hay/hay.js';

// Farmhouse-local, right porch bay, on the deck behind the rail.
// Reserve this spot in the home layout or supply a different display origin.
export const PORCH_ANCHOR = Object.freeze([1.85, 2.62, .35]);

// Rebuild on display changes only. Count is supplied by the caller for one
// accepted outcome. Positions are relative to the porch, barn or table anchor.
// Apply scale to XYZ only, before lighting. Repeated props share mesh data.
export function rewardProps(kind, count = 0) {
  const capacity = {egg:6, hay:12, melon:2};
  if (!Object.hasOwn(capacity, kind) || !Number.isSafeInteger(count) ||
      count < 0 || count > capacity[kind]) {
    throw new RangeError('Invalid home display kind or count');
  }
  const parts = [];
  if (kind === 'egg') {
    // Reuse the empty straw basket and the exact sockets from henStationMesh.
    parts.push({id:'basket', mesh:henStationMesh('collected'), position:[0,0,0], scale:1});
  }
  if (!count) return parts;
  const mesh = kind === 'hay' ? rectangularBaleMesh() :
    produceMesh({type:kind === 'egg' ? 'egg' : 'watermelon', state:'whole'});
  for (let i=0; i<count; i++) {
    let position, scale;
    if (kind === 'egg') {
      position = [[-.18,0,.18][Math.floor(i/2)], i%2 ? .077 : -.077, .536];
      scale = .57;
    } else if (kind === 'hay') {
      // Three across, two deep, then a second tier for the second wagon.
      position = [(i%3-1)*.54, (Math.floor(i/3)%2-.5)*.34, Math.floor(i/6)*.24];
      scale = .5;
    } else {
      position = [0,count===2?(i-.5)*.40:0,0];
      scale = .65;
    }
    parts.push({id:kind, mesh, position, scale});
  }
  return parts;
}
