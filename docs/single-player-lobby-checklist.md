# Single-player lobby: expanded development checklist

**Later Sandbox direction:** [Storybook Ranch progression](storybook-ranch-sandbox.md) starts from Granny's porch and barn; it is not required for the first solo-lobby gate.

**Goal:** On one device, open the menu, pick an outfit, enter a lived-in 3D ranch, find a station, play with farmhands, see an honest result, and return to the same spot to choose another activity. A first-time viewer should know what can be played without reading repository notes. The Watch flyover shows real rounds, not canned clips. No public hosting or new multiplayer work is needed to meet this goal.

**Verification baseline:** `04614b9` combines five starter handoffs. Hen Roundup Watch and Solo were exercised in the Windows browser and all 156 automated checks passed. The current 3D camera stops at Hen Roundup; wagon and pond are landmarks, not finished 3D rounds. Existing LAN and solo-practice entries are separate. Physical phone play is still unverified and does not block developing the single-device demo.

## Keep these working

- [x] Real front menu with Watch and Play solo.
- [x] Walkable 3D lobby, Hen House ready screen, one human seat, a farmhand opponent, actual results, replay, and return to the same spot.
- [x] A 3D flyover into a real seeded Hen Roundup; Watch does not award a solo score.
- [x] Field and Pond player looks reuse existing assets; hen poses react without changing game rules.
- [x] Pause / leave, route foundations, and distinct room/TV roles without replacing the original prototype paths.

## Active tickets: one increment per existing chat

| Ticket | Owner | Next bounded deliverable | Done when |
| --- | --- | --- | --- |
| **HAY-02** | Hen Roundup Bots chat | Adapt the existing Buck the Hay relay for bot-only and one-human runs. Keep the existing handoff, role swap, recoverable drop, and actual stacked-bale count. Return a small simulation adapter, not a 2D scene. | A seeded Watch relay finishes both wagons; one human changes roles at wagon two. Tests cover a miss/drop recovery, timeout, cancellation and exactly one terminal event. |
| **MAP-02** | 3D Maps & Ranch chat | A player-facing ranch directory for Crossroads, Hen House, Hay Wagon, Pond and Granny’s Supper, with existing coordinates, signs, route hints, and clear availability labels. | A Walk focus selects the right landmark and has a collision-safe route. One tested field identifies **Play**, **Watch**, or **Scenery** without guessing from whether props exist. Wire-up is left to Harvey. |
| **GOOSE-01** | Farm Animals chat, Goose first | One reusable Goose presence kit: wander safely near Granny, turn toward the player and offer one friendly honk/peek cue. Use the existing model and make the cue readable without sound. | Goose stays off station entrances, has a static/reduced-motion option, and has no score or timer effect. No thefts, progression, chat, or new asset generation in this slice. |
| **CLOTH-02** | Players & Clothing chat | A small try-on model for the existing Field/Pond outfits, with labels, thumbnail or 3D preview, safe saved selection, and one restrained workwear variant only if existing meshes already fit. | Selection is visible front/back and survives reopen; outfit does not change team colors, movement, hitbox, or scoring. Harvey wires the small UI into the menu. |
| **TIME-01** | Teams & Rosters chat | A pure timing/HUD model that reads the game engine’s clock, actor/role and score; design a distinct Ready countdown, active clock, pause state and result. | Tests prove no negative time, no wall-clock skips after tab-hide/pause, no second active timer, and an unambiguous role swap. Do not alter any live game, host server or rules. |

**Branch policy:** Reuse the five chats. Start from `04614b9` in separately named handoff branches. One slice per chat, then report. No overlap with shared lobby/launcher/renderer files, and no publishing or ZIPs. Harvey reviews and tests the combined tree before promoting the private playtest branch. Goose stays here until he needs a real gameplay role or recurring gag system; no new task for a cameo alone.

## Harvey’s next integration passes

1. **Make navigation obvious.** Put the current activity and controls in one persistent corner; add a short station directory with one selected destination, Play / Watch / Scenery badges, and a return-to-menu control. Keep settings and outfit selection out of the way during rounds.
2. **Make time and roles readable.** Show Ready before control begins; label who is playing, how to act, what counts, and how much time remains. The engine owns the game clock. Derive the HUD from it. Use text/shape alongside color. A pause or background tab never secretly advances the single-player round.
3. **Add a proper second stop.** Use the actual 3D hay wagon, baling props and farmer poses. Show a tossed bale, catch/stack, a recoverable mistake, and display the real tally. Promote Watch first; enable Solo only after either human role completes and returns correctly. Do not mark the pond playable until Watermelon Ferry runs through the same loop.
4. **Put Goose and clothes in the world.** Goose appears near Granny without blocking travel. Try on the field or pond look from the menu and see it on the same actor in the lobby and game. Reserve any Goose game mechanic for a later separately testable slice.
5. **Add a finale and verify the complete pass.** Return to the 3D ranch at the completed station, with its visible result if applicable; offer replay or browse the next activity. A short supper view can show confirmed outcomes only. Run both Watch and Solo through Hen and Hay; check cancel, repeat, settings, focus, mobile landscape framing and the solo timer. Report the exact automated and browser checks; do not require Jacob to run every case.

## What “showable” means

A real WebGL scene with a readable goal, key prop, actor and destination; one actual interaction with visible consequences; an honest result; controls fit the landscape canvas without covering the play area. Use a still-camera option and text cues for silent play. Label an in-progress or scenery-only activity honestly. Only the guided tour's active round needs simulation for the first showcase. Park extra modes, arbitrary outfit collections, public multiplayer, and advanced Goose behavior until the core loop works.

**Demo exit gate:** a new viewer can go Main menu → choose outfit → Ranch → Hen House trial → result → Ranch → Hay Wagon trial → result → Ranch, with Watch available for both games. Goose is visible, the timer/roles are understandable, and the directory never sends users to a dead-end. Watermelon Ferry and other districts follow this gate, not the other way around.
