# Shared interaction indicators

The shared interface art prototype now has an **Interaction graphics** review mode. It uses the existing crate, barrel, damaged/repaired mailbox, corn bed and farmers as static examples.

## Preview

From repository root:

    py -m http.server 8000 --directory dist

Open `http://localhost:8000/art-prototype/interface/`, choose **Interaction graphics**, and switch Action, State and Input. Six original 24-unit pictograms distinguish Pick up, Set down, Use, Repair, Harvest and Help teammate. Labels also distinguish the actions independently of color. The world marker projects above the target and the compact lower card describes its state.

- Available: shows the sample E or USE hint.
- Unavailable: shows the reason, with no action hint.
- In progress: shows a 55% sample progress bar (not a timer).
- Waiting: shows a waiting label, with no action hint.
- Complete: shows the completed label, with no action hint.

All combinations are art examples, not a claim that every action supports every state. In the review, drop uses a stationary crate, and repair/harvest swap existing condition artwork; no interaction is executed.

## Reuse

`interactionCue(snapshot)` in `interaction-indicators.mjs` accepts explicit action, status, target, reason, optional progress and input. It returns a read-only presentation description, not permission to execute an action. Hidden, paused or unknown states yield no cue. Only available returns the supplied control hint; only valid working progress returns a progress value.

`drawInteractionGlyph` produces normalized high-contrast canvas pictograms. `projectInteractionAnchor` uses the same perspective calculation as the existing WebGL scene, returning a CSS-pixel position for an on-screen point. It does not check depth occlusion or choose a nearby object. A future live interaction controller should supply actual eligibility, occlusion, input bindings, target and progress, rather than use these sample fixtures. It must not use the UI indication to authorize the action.

These presentation changes do not modify the playable gear check, ranch interaction rules, inventory, co-op logic or scoring. No new button executes a gameplay action.

## Verification

Run `node --test tests/*.test.mjs`. The tests cover all thirty action/state combinations, input hint gating, distinct pictograms, projection, existing mesh assembly, and known sample framing points at desktop and phone sizes. Browser testing remains required for actual glyph readability, visual occlusion, marker and status card layout, and touch control reachability. No rendered-WebGL screenshot has been produced.
