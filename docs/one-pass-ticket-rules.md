# Hillbilly Hoedown · one-pass ticket rules

Use this with the 510-step build book. The book's checkboxes are **outcomes**, not always safe assignments for a single AI pass. The [one-pass development book](hillbilly-hoedown-full-demo-one-pass.txt) now breaks down all 510 outcomes for the 44-game demo. Assign only the next unblocked child ticket; the full list is planning coverage, not a completion claim.

## A ticket is ready to assign when it contains

- One observable behavior or one verifiable asset. State the starting state and what changes.
- One owner, a base SHA, exact files it may change, and the interface it consumes/emits.
- One pass/fail sentence: Given a specific setup, when one action happens, then a stated result is observable.
- Named non-goals: which existing behavior must stay unchanged, and what remains a placeholder.
- One focused check (and if it changes a visible game, one entry-point browser check). Finish by sharing paths, test result and SHA, not by starting a new feature.
- No waiting for another task's unseen branch; use an explicitly allowed fixture across a reviewed seam instead.

A normal pass is one or two source files plus its own test. Break a task apart any time it changes **the rules and the renderer**, **a schema and its migration**, **the scene and the tool**, or **authoring and publishing**. If the same acceptance rule connects two broad surfaces, give the seam its own small integration ticket.

## First split example: Creek Dock

| ID | One-pass task | Acceptance |
| --- | --- | --- |
| C01 | Author stable near-bank, far-bank, raft, recovery net and exit anchors. | Dock connects to both banks and label coordinates land in frame. |
| C02 | Move the 3D raft from the existing two-dimensional engine position. | A fixed near/start and far/finish fixture draws the raft at the corresponding banks; no scoring touched. |
| C03 | Add two load actions, and gate Cast Off on both slots. | Load a third time: no extra cargo; the empty or one-melon raft cannot launch. |
| C04 | Connect ordinary steer input and an optional guide to the one existing simulator. | Given live steer, raft position changes through the actual current/collision rules. Guide never unloads or awards a point. |
| C05 | Present one recovery from one real spill. | Net starts disabled with no loss; after a spill one press restores one melon, repeat does nothing. |
| C06 | Implement far-bank unload and terminal result. | Before Unload: two aboard, zero delivered. After Unload: zero aboard, two delivered; no second score. |
| C07 | Add starting/staging props, two raft melons and actual far-basket contents. | Three fixture snapshots show the right prop location and quantity, with no painted-in extra melon. |
| C08 | Add an actual playable farmhand handoff at the bank. | Bot visibly moves and passes a melon; player can recover one misplaced pass. This is not covered by the first guided solo practice. |
| C09 | Bind terminal Creek delivery to the Home reward interface. | A true far-basket count updates the home melon trace once. Watch, cancel or cargo still aboard give no reward. |
| C10 | Navigate out and back using approved anchors. | When returning after play or cancel, home approach equals the saved departure point. No furniture moves. |
| C11 | Give Creek an establishing shot, a close delivery shot and still cuts. | Frame the raft and basket at landscape size; skip changes no simulation state. |
| C12 | Run the cross-surface test. | Launch from home → deliver → return → see trace → refresh → see the same trace, not two. |

## Repeatable splits for the broadest goals

- **Map:** Nav bounds/entrance first → keepout/collision test → temporary scene props → replace one prop family → handoff camera anchors. Never tie map completion to also implementing the minigame logic.
- **Controls:** Define one action and its hold/tap window → bind keyboard → bind touch → verify release on blur/rotation → add readable failure feedback. Example: one pass makes Brace stop a real melon slide; another shows the Brace prompt.
- **Bots:** Prove one standard objective using legal inputs → add one deliberate miss plus recovery → attribute actions to human vs farmhand → test single-human replacement. Do not combine the engine and presentation.
- **Scoring:** Define exactly what counts → explicit terminal event → suppress duplicate/replay result → add result UI → hook the home trace → hook the land grant as a different output.
- **Asset work:** One prop family per request, with named states and one preview. E.g. empty/partial/full hay display, with a 7-bale fixture showing seven—not a brand-new barn, hay physics, and scoreboard together.
- **Builder:** Snap/rotate one footprint → validate owned land → block one protected path → commit one move → undo last valid move → save/reload one slot → link the visible tool. Test old-save migration separately.
- **Course Workshop:** Clone the official gate data → move one gate → validate its geometry → validate path reachability → pass the exact layout to a practice drive → save/reload one custom slot. Do not tie local editing to public sharing or online matchmaking.
- **Cutscenes:** One camera beat per task: set anchor → event selects shot → skip/still equivalent → camera is read-only. First prove one claimed square appears in the actual supper replay, then add bales, eggs and crops individually.
- **Integration:** Track who owns an interface, then reserve a pass just to connect two approved parts and test them together. Only then queue the next link.
- **QA:** Give each verifier one persona and action path: fresh save, saved layout reload, denied illegal edit, cancel, or reduced motion. A screenshot verifies art or UI, not a game result.

## Copyable starter ticket

Ticket and parent checkbox:
Starting build (SHA) and entry route:
Files this pass owns:
Build only:
Do not change:
Given / When / Then:
Focused test and one observable result:
Return only changed paths, commit/patch, exact test run, and remaining blockers.
