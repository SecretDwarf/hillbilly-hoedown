// Authored geometry: these starter features are never read from the save.
function anchor(id, label, x, y, z, w, h) {
  return Object.freeze({
    id,
    position: Object.freeze([x, y, z]),
    protectedZone: Object.freeze({x, y, w, h, label}),
  });
}
export const STARTER_HOME = Object.freeze({
  porch: anchor('granny', 'Granny’s porch', 4, -1.55, .35, 3.4, 1.3),
  barn: anchor('barn', 'starter barn', -4, -4.6, 0, 4.4, 3.6),
});
export const STARTER_PROTECTED_ZONES = Object.freeze(
  Object.values(STARTER_HOME).map(feature => feature.protectedZone),
);
