# First demo: file ownership and candidate handoffs

Harvey owns the shared launcher, ranch routing, home state and receipt acceptance, and
existing shared scoring engines. See `tools/demo-sprint/ownership.mjs` for exact prefixes.
Workers receive exact paths for any existing game files. A temporary lease of a shared
file does not change its integration owner. Overlaps are resolved before dispatch.

For new isolated game code use `dist/art-prototype/games/Gnn/{map,rules,art,camera,entry}/`,
with tests under `tests/demo-games/Gnn/{map,rules,art,camera,entry}/` when a game requires a
folder. Existing games can keep their working paths; do not move them just to fit this convention.

A handoff records the full starting commit SHA, its own `dot/` candidate branch, allowed
paths and one precise stop condition. Before accepting any candidate, feed changed paths
to `validateHandoff` and active leases to `ownershipConflicts`. A path spill or dual owner
goes back to integration review. Passing this scope check is not a gameplay pass.

For art and map changes, cite the existing candidate IDs, the decision for the venue, and the fit evidence. If new art is proposed, record the confirmed gap using the [venue art reuse plan](first-demo-venue-art-reuse.md) before requesting it.

## Creek Dock receipt seam

The guided Solo pilot owns cargo transfer and derives a result only from explicit
far-bank unloading. At the dock cargo can still be aboard with zero delivered. The
home adapter, not the scene, owns trip identity, deduplication, storage and visible
home props. Ordinary venue practice, Retry, Watch and Cancel do not create an official
home write. Keep land grants separate. Keep the full Watch and official directory gates
open until tested independently; a guided Solo receipt is not full G24 release proof.
