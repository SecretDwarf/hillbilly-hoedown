# Storybook Ranch · Prototype build checklist

The [first full demo master plan](first-full-demo-master-plan.md) is the source of truth for **earned land squares, separate minigame venues, and visual traces at home**. Keep the mastery/editor rules below; do not put full arenas on My Ranch by default. The first home square remains the protected starter, and Build Mode operates on owned land.

**Product rule:** Every player starts with the authored default ranch. Learn and demonstrate the base game first; then unlock personal ranch design and custom courses. The default stays available and unchanged even after the player saves a custom layout. Showcase remains the fully built demonstration ranch, not anyone’s personal save.

**Starting point:** `cbbb332` is the tested playtest with Hen Roundup and Buck the Hay in Watch and Solo. Ranch progression, editing, and custom courses are **not yet built**. The following mastery thresholds are prototype proposals to tune after a first-time playthrough.

## 1. First visit: the authored default

- [ ] Add a distinct **My Ranch** entry. First visit opens Granny’s porch, the barn, and the protected path between them. The barn has places for wardrobe, settings, Blueprints, Materials, and Decorations. Empty chests show what they are for, without fake inventory.
- [ ] Use the existing models, WebGL renderer, walk controls and landscape touch design. Show Granny’s introductory job and a visible **Learn the base games** route; do not make people build a hen house before they can learn Hen Roundup.
- [ ] Keep Settings and accessibility reachable from the menu as well as the barn. Show **Ranch Builder** and **Course Workshop** as locked with concrete next steps, not dead buttons.
- [ ] Acceptance: from a fresh profile, reach every starter interaction on foot, enter base-game practice, and return without moving the default buildings. Existing Showcase and private-room flows remain intact.

## 2. Mastery and unlocks

- [ ] Use a versioned local profile, backed by accepted base-round receipts, not a login timer, money, a raw score, or an AI judgment. Watch, cancel and idle/bot-only contributions do not prove mastery.
- [ ] Initial thresholds: personally catch at least one hen in a completed standard Hen Roundup; demonstrate a successful human toss and a human catch/stack across the role swap in standard Buck the Hay. Do not make beating the bot, reaching a speed target, or turning off assist a requirement. Probe what the existing round records already capture; if human actions are not attributed, do not infer them from total bales or award real unlocks until instrumentation exists.
- [ ] Completing both unlocks **Ranch Builder** and **Course Workshop**. Inside the workshop, play through the official sample of the course type before editing that type. A tutorial/editor preview may be visible while locked, but cannot save a new ranch layout or course.
- [ ] Show a simple progress card and explain the next missing proof in plain language. Replays and reloads never duplicate blueprints. Stable activity/round IDs, not display names, drive unlocks; grants survive layout restore/reset.
- [ ] Acceptance: new → one proof → both proofs → unlock, including out-of-order/duplicate receipts, unsupported receipts, cancelled round, Watch mode, assisted play and reload. Cover save-blocked behavior without claiming persistence succeeded.

## 3. Ranch Builder: one real object first

- [ ] Open Build Mode only after mastery, with an obvious **Exit build mode** action. Show a ghost of one earned existing structure, then allow place, move, rotate in 90° steps, undo, and save.
- [ ] Grid-snap in the allowed area. Reject overlap, pond, out-of-bounds, protected porch/barn/chests, the starter path and required station approaches. Show position feedback without relying only on red/green.
- [ ] Store versioned personal layouts separately from progression and outfits. The authored default is immutable; copy it to a personal layout and allow switching Default ↔ My Ranch. Reset only the selected layout after confirmation, never delete mastery/unlocks.
- [ ] Acceptance: two profile fixtures can arrange different layouts; placement reloads exactly; invalid edits don’t persist; undo restores state; return to Default never slips in edits from My Ranch.

## 4. Course Workshop: one course family first

- [ ] Start with a **Shopping Cart Slalom** practice course, using the existing slalom as the reference. A course is bounded data (name, start, ordered checkpoint gates and finish), never scripts, custom commands or arbitrary assets.
- [ ] Teach a small editing loop: clone the official layout → move/rotate gates → validate → test-drive with the ordinary game rules → save as a named local course → replay it from the lobby. Use the same renderer and collision vocabulary where available.
- [ ] Reject crossing forbidden terrain or protected footprints, overlapping or out-of-bounds geometry, missing start/finish, invalid checkpoint order and excessive complexity. Provide numbered gates, a reason when invalid, undo and a restore-to-official option. Reachability/collision validation is required before promoting the editor beyond a local prototype.
- [ ] Keep creator trials separate from official/mastery rounds. Custom shortcuts, crop placement or cosmetic items cannot confer official results. No internet publishing, imports from strangers, public ranked play or multiplayer editing in the prototype.
- [ ] Acceptance: create one legal variant and drive it in order; a broken layout is rejected with a useful message, official course copy stays intact, and a reload opens the saved custom course. If a first implementation only validates data, label it a model, not a test-drive feature.

## 5. Supper and collaboration: after the solo pass

- [ ] At supper, preview only actual placed/changed items from the active save, with a still-camera option and short summary. Do not fabricate an upgrade or overwrite a player's style with the showcase ranch.
- [ ] Later: guests help with work, or submit a build proposal the host confirms. Keep personal and shared saves separate; make edits attributable, reversible and safe under disconnect/rejoin.
- [ ] Prototype gate: I can reach the base games from the starter homestead, prove both required skills, place and save one object, drive and save one custom course, then switch back to the unchanged default. Until that passes, show individual features as partial.

## Temporary development lanes

| Ticket | First task | Explicit boundary |
| --- | --- | --- |
| HOME-01 | Standalone starter homestead scene with functional local barn/porch interaction mocks and clear locked studio signs | No layout engine, mastery awarding, editing of the shared lobby or network |
| MASTER-01 | Pure mastery and unlock reducer with a versioned local save format and human-evidence fixtures | No changes to existing score or round receipts; specify evidence needed instead of faking it |
| BUILD-01 | Pure protected-grid placement, rotate, undo and isolated save tests for one piece | No shared renderer, roster, or hosted storage |
| COURSE-01 | Pure course schema and seeded slalom copy/edit/validate/save tests | No shared slalom engine modifications, online sharing, or claim of test-drive before integration |

Harvey owns menu wiring, proof instrumentation, real editor/track rendering, and candidate-branch verification. Each lane works from `cbbb332`, uses separate new files/branches, stops after the ticket, and returns the commit, paths, tests and limitations. Combined tests, then promotion to the private playtest branch only. No ZIP, `main` merge, paid services or public deployment.
