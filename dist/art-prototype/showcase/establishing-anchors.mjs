import {RANCH_STATION_ROUTE} from '../lobby/ranch-station-route.mjs';
import {anchors as creek} from '../creek-venue/venue.mjs';

// First named prop in each Gxx-MAP brief. A symbolic target is an authoring
// reference only. Never substitute a different venue's world coordinates.
const landmarks = new Map([
  ['G01', 'Coop'],
  ['G02', 'Mud pen'],
  ['G03', 'Garden rows'],
  ['G04', 'Pasture'],
  ['G05', 'Barn alley'],
  ['G06', 'Soft straw paddock'],
  ['G07', 'Open paddock'],
  ['G08', 'Yard'],
  ['G09', 'Fence lane'],
  ['G10', 'Garden mound grid'],
  ['G11', 'Goat stall'],
  ['G12', 'Fishing pier'],
  ['G13', 'Grain bin'],
  ['G14', 'Stylized food-prep bench'],
  ['G15', 'Dairy table'],
  ['G16', 'Churn'],
  ['G17', 'Shared prep table'],
  ['G18', 'Bake Shed'],
  ['G19', 'Two stoves'],
  ['G20', 'Small barn face'],
  ['G21', 'Seed rack'],
  ['G22', 'Off-property Hay Yard'],
  ['G23', 'Labeled aisles'],
  ['G24', 'Separate Creek Dock'],
  ['G25', 'Granny’s gate'],
  ['G26', 'Crossroads job board'],
  ['G27', 'Pull lane'],
  ['G28', 'Small enclosed track'],
  ['G29', 'Standard course'],
  ['G30', 'Two lanes'],
  ['G31', 'Road loop'],
  ['G32', 'One improvised hole'],
  ['G33', 'Short field'],
  ['G34', 'Two short lanes'],
  ['G35', 'Two painted boards'],
  ['G36', 'Small hiding yard'],
  ['G37', 'Midway booth'],
  ['G38', 'Porch circle'],
  ['G39', 'Porch stage'],
  ['G40', 'Fair stage'],
  ['G41', 'Sorting bins'],
  ['G42', 'Stopped windmill'],
  ['G43', 'Climb/obstacle lane'],
  ['G44', 'Garden grid'],
  ['hen-roundup', 'Hen House']
]);

const station = id => RANCH_STATION_ROUTE.find(stop => stop.id === id).landmark;
const positions = new Map([
  ['hen-roundup', station('coop')],
  ['G22', station('hay')],
  ['G24', creek.loading]
]);

export function establishingAnchor(id) {
  if (!landmarks.has(id)) return null;
  return {id, landmark:landmarks.get(id), position:positions.get(id) ?? null};
}

// Only the two activities rendered by the ranch share this coordinate space.
const activities = new Map([['coop','hen-roundup'], ['hay','G22']]);
export function establishingShot(activity, progress, readyAspect = 0) {
  const anchor = establishingAnchor(activities.get(activity));
  if (!anchor) return null;
  const [x,y,z] = anchor.position;
  const distance = 27 - 19*progress;
  const zoom = 1.8 + .6*progress;
  const sin = Math.sin(.43), cos = Math.cos(.43);
  const height = distance*1.28;
  // Leave the middle of the canvas clear for the Solo ready card.
  const offset = .76*Math.max(1,readyAspect)*Math.hypot(distance,height-.55)/zoom;
  const shift = readyAspect ? offset : 0;
  const target = [x*progress-cos*shift,y*progress+sin*shift,z+.55];
  return {target, eye:[target[0]+sin*distance,target[1]+cos*distance,height], zoom};
}
