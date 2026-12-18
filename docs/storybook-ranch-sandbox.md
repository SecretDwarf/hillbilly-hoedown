# Storybook Ranch · Sandbox progression proposal

The [mastery-gated prototype checklist](storybook-ranch-prototype-checklist.md) defines when players may save personal layouts or custom courses. Finish the authored base-game mastery first; the design below describes the unlocked experience.

Keep the polished, fully built ranch for the **Showcase**. **My Ranch** is a different starting experience and a personal save: a first-time player walks into Granny’s porch, one barn, a few paths and open land. The barn has the wardrobe, a locker for settings, and chests for **Blueprints**, **Materials** and **Decorations**. Keep accessibility, sound and input settings one menu action away even if the barn also has their physical counterpart.

## A day on the ranch

1. Granny gives one small job from the porch. Play or watch a station preview, do the playable job in the ranch loop, and show a concrete outcome.
2. A completed job can unlock its matching blueprint. Hen Roundup could unlock a hen house; Buck the Hay could unlock a wagon and hay yard. A result receipt can award an unlock once; it does not spend resources or auto-place a building. Early exit and spectator play do not award a gameplay unlock.
3. In **Build Mode**, choose an unlocked structure or prop from the blueprint chest, preview where it fits, rotate it, confirm, and undo. Give each item a footprint and keep clear walkways, exits, and station approach points. An upgraded looking barn is a visual choice, not a competitive stat boost. Keep practice available even if the player hasn’t built the corresponding station.
4. At the supper bell, replay the **actual** changes. Fly over the buildings placed that day, the crops harvested and what was repaired or left broken. The fully built Showcase is the reference and inspiration, not the layout everyone is forced to end with.

## Personal vs. shared

- **Personal ranch:** Each player can set a default layout of their own, edit it without a timer, and change the active layout from the barn. Start with one local active slot and undo; add named layouts and portable save files after the core placement rules are proven. Personal clothes and settings are independent of layout. Resetting or switching layouts never deletes earned blueprints.
- **Shared build day:** Use a host-owned ranch save with invited helpers. Start with proposals that the host confirms; helpers can contribute jobs/materials without being able to erase the ranch. Show who contributed and allow owner undo. Keep a snapshot before edits. Do not change a guest’s personal layout; if useful later, let them explicitly copy a blueprint or approved layout to their own save. No public editing or cross-device sync in the first pass.

## Build order

- [ ] **Sandbox-01:** Separate Showcase and My Ranch. Render a starter scene with porch, barn, protected path, and accessible chest actions. No earn/spend mechanics yet.
- [ ] **Sandbox-02:** Save and reload one local layout. Place and rotate one existing nonblocking asset, validate the footprint, undo the last edit, and prove a second player/save does not inherit that layout.
- [ ] **Sandbox-03:** Connect one existing game completion to one blueprint. Deduplicate by accepted result ID; show honest completion, early exit and replay behavior without farming duplicate unlocks. Unlocks and layout are separate data.
- [ ] **Sandbox-04:** Add an end-of-day flyover driven by actual saved placements and changes. Include a quiet cut-based option and a captioned summary.
- [ ] **Sandbox-05:** Invite a second builder on private Wi-Fi after local save/reload and undo pass. Confirm edits, test disconnect/rejoin and rollback, then consider more seats.

**Keep the current milestone first:** complete the single-player lobby and rounds before teaching the player a full building editor. For the first Sandbox release, a real starter homestead plus one placeable, movable building is better than a dozen fake unlocks.
