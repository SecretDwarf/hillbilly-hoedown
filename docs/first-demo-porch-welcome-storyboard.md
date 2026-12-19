# F04.01 · Welcome to Granny’s porch

**Fresh My Ranch · One continuous shot · Four seconds · Skippable from frame one**

> **Granny** — “Welcome home, sugar! Let’s catch a hen.”

**0–4 s.** Open on Granny in the cream farmhouse doorway, with the farmer at the foot of her steps. Keep the whole dirt path in view. As the caption appears above the scene, ease back slightly to the normal play view. Let the eye follow the path from the porch on the left, past the road point in the middle, to the three chests at the red barn on the right. Hold both roofs in frame. Leave the existing **Play Hen Roundup** link beside Granny’s first job as the way out. The barn is a landmark, never a required stop.

**Handoff.** At four seconds or on Skip, clear the greeting and give control at the same porch approach, `[4, 0.55]`, facing the starting direction (angle zero). **E: Talk** is ready. The player can talk, walk right to the chests or choose the job. Keep the Solo instruction visible so the player knows to catch a hen personally and finish the round. No automatic walk, dialog or departure.

**Still camera.** Start and stay in the final play frame. Use the same caption, timing, Skip and handoff. Keep the words outside the canvas so the path, stick and Talk button remain clear without motion or sound.

## Layout check · 9ee496b

Checked the existing fresh [homestead](../dist/art-prototype/homestead/index.html) in Chromium at 1080 × 800 and 740 × 360. Both play frames showed Granny, both roofs, the continuous dirt strip and all three chests together. Granny was already in range and the first job linked to `../showcase/?trip=hen`. The proposed camera move and caption are storyboard directions only.

- [Starter anchors](../dist/art-prototype/homestead/starter-anchors.mjs) place Granny at `[4, -1.55, 0.35]` and the barn at `[-4, -4.6, 0]`. The road return at `[0, 0.55, 0]` is a point on the strip. There is no separate rendered exit road or walk trigger.
- The [path](../dist/art-prototype/homestead/walkway.mjs) spans x = −6.4 to 6.4 and y = −0.65 to 1.35. Walking from x = 4 to −4 at y = 0.55 stays on it. The [fresh play camera](../dist/art-prototype/homestead/home.mjs) looks from `[0, 16, 14]` toward `[0, -1, 0]`. If the opening crop clips either roof, use that full frame throughout.
