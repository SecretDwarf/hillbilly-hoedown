# F04.03 · Supper flyover: what changed on this ranch?

**Storyboard only.** Ring the supper bell from My Ranch. Start on Granny’s porch at dusk; end at Granny’s supper table. The opening and ending are neutral framing beats, not trophies. Under the route below, every reward stop is independently optional. With nothing to show, cut straight from porch to table without a reward caption.

## Shot order

| Beat | What to show and when to omit it |
| --- | --- |
| Porch / 1 second | Establish Granny and the starter path without implying anything was earned. Hold the player’s existing return position and facing for the handoff. |
| Claimed land / up to 2 seconds | Look from the path across the nearest confirmed expansion. Frame only claimed tiles; with several, use one wide shot. Omit on starter-only saves or when no expansion was confirmed. A pending credit, outlined preview, default layout, or course draft is not a claim. |
| Egg basket / up to 1.5 seconds | Cut back to the porch basket if it actually contains saved eggs, using the displayed count. Omit if empty or blocked by placed furniture. Never move objects to make the shot work. |
| Barn bales / up to 1.5 seconds | Show only the visible saved bales at their barn anchor. On partial progress, use the partial count and avoid a full-wagon view or completion caption. Omit if zero or the display is blocked. |
| Garden or repair / up to 1.5 seconds | Favor a crop or repaired object that an accepted, saved event actually changed. Skip each subject independently if it lacks an eligible saved trace or visible object. A preview or missing repair must not look finished. This slot stays off until its evidence is wired. |
| Delivered melon / up to 1.5 seconds | On the approach to the table, show only the saved far-bank delivery count, and only where the trace is visible. No pickup, raft cargo, practice run, or cancelled trip qualifies. Omit if absent or obscured. The tabletop composition is proposed; the current My Ranch melon display has its own anchor. |
| Granny’s table / 2 seconds | Return to a neutral full view with Granny. “Supper’s ready.” No fabricated food, ribbon, trophy, or result. |

Build and order the shot list from the already-loaded My Ranch save before playback. If a stop is absent, join the nearest remaining compositions directly; do not hold an empty placeholder frame. Favor a cut before crossing an unclaimed plot. Captions must fit the landscape status area without covering the subject. Still mode uses the same eligible stops and captions with cuts only. Natural finish or Skip restores the exact saved control position and facing in My Ranch, not Showcase. Viewing and skipping do not run save migration, award progress, or move props.

## Verified inputs and omission checks

- [Owned plots](../dist/art-prototype/homestead/owned-tiles.mjs) distinguish claimed tiles from credit and preview. A fresh save shows porch → table only.
- [Accepted home progress](../dist/art-prototype/homestead/progress.mjs) distinguishes eggs, partial or completed hay, and actual far-bank melon delivery. Egg-only adds just the basket; partial-hay-only adds just the saved bales; melon-only adds just the delivered melon. Practice, Watch, and cancelled rounds add no reward stop.
- [Authored reward anchors](../dist/art-prototype/homestead/reward-anchors.mjs) permit a display to be absent when blocked. A blocked stop drops out without affecting other earned beats. F05 owns building and verifying the rendered cuts; this ticket does not ship a cinematic.
