# F04.02 · From the porch to the pen or wagon

## Proposed shot · Two seconds, skippable from the first frame

**Arrival.** Cut from the chosen My Ranch link to the destination. For the first second, frame the landmark just above the farmer’s hat. Put the caption in the status strip below the scene so the player can read it with sound off. Over the second second, ease back just enough to show the farmer standing at the entrance. Hold the farmer still. Only then reveal the existing ready panel.

| Departure choice | Picture and proposed caption | Handoff |
| --- | --- | --- |
| Travel to Hen House | Frame the coop plaque and pen fence. **Arrived at Hen House** | Hen Roundup ready at `[3.7, -2.7, 0]` |
| Travel to Hay Yard | Frame the wagon wheel and bales. **Arrived at Hay Wagon** | Buck the Hay ready at `[2.1, -6.08, 0]` |

**Return.** When the player chooses **My Ranch**, cut to the actual restored home view. Hold the porch on the left, red barn on the right and farmer on the saved approach. Caption the same two seconds **Back at My Ranch**. Release control there without replaying Granny’s welcome. Show only results the game has accepted.

**Still camera and Skip.** For still camera, cut straight to each final composition and hold for the same caption duration. Skip in either mode removes only the remaining shot. Arrival always ends at the same ready panel with the clock idle until **Start round**. **Back to ranch** resumes Showcase at the paired station. **My Ranch** restores the captured home position and facing, with the noticeboard approach as fallback for these trips. Keep the existing cancellation or completed return intact. Never repeat a departure, submit another result or spend the Skip input on Start.

## Evidence from the existing game · f5b105e8

In fresh Chromium sessions at 1080 × 800 and touch-emulated 740 × 360, followed both [home travel links](../dist/art-prototype/homestead/home.mjs) into [Showcase](../dist/art-prototype/showcase/showcase.mjs). Each trip included a departure ID. `?trip=hen` opened **Hen Roundup** with **Ready · Hen House**. `?trip=hay` opened **Buck the Hay** with **Ready · Hay Wagon**. The [station definitions](../dist/art-prototype/lobby/ranch-station-route.mjs) supply the entrance coordinates above.

All four pre-round **My Ranch** exits returned with `data-arrival="captured"`, Granny in range and **E: Talk** available. Today the ready panel covers much of the landscape view immediately. The unobstructed framing, camera move, captions and Skip timing above are proposals. These browser checks did not exercise a completed round, missing departure data or physical phone hardware.
