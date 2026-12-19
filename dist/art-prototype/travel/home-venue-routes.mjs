// Targets are scene-local anchors, never URLs. The receiving scene resolves
// its own walkable pose relative to the gate or home approach. No world
// coordinates, furniture, or reward state cross the scene boundary.
const venues = [
  ['home', 'Home', null],
  ['hen-house', 'Hen House', 'coop'],
  ['hay-yard', 'Hay Yard', 'hay'],
  ['creek-dock', 'Creek Dock', 'pond']
];

const approvedVenueIds = new Set(venues.map(([id]) => id));

// Exact scene IDs only. An approved ID is not necessarily a launchable venue.
export function isApprovedVenueId(id) {
  return typeof id === 'string' && approvedVenueIds.has(id);
}

// Pass the IDs of connected travel adapters, not the list of showcase games.
// Home is the origin. Creek has no venue yet, even if requested by mistake.
export function homeVenueRoutes(connected = []) {
  const enabled = new Set(connected);
  return venues.map(([id, label, activity]) => ({
    id, label, activity,
    ready: id === 'home' || (id !== 'creek-dock' && enabled.has(id))
  }));
}

const homeApproaches = new Set(['road','noticeboard']);
export function isHomeReturnTarget(target) {
  return target?.scene === 'home' && homeApproaches.has(target.anchor);
}

export function homeReturnHref(target) {
  return isHomeReturnTarget(target) ? '../homestead/?arrival='+target.anchor : null;
}

// Capture at departure. Both completion and cancellation use the same
// returnTarget. Directory callers supply the physical approach they left.
export function planVenueTrip(id, approach, connected = []) {
  if (!isApprovedVenueId(id) || !homeApproaches.has(approach)) return null;
  const venue = homeVenueRoutes(connected).find(row => row.id === id);
  if (!venue?.ready || id === 'home') return null;
  return Object.freeze({
    activity: venue.activity,
    entryTarget: Object.freeze({scene:id, anchor:'entrance'}),
    returnTarget: Object.freeze({scene:'home', anchor:approach})
  });
}
