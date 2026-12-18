# Ranch reaction effects — prototype art pass

Extend the current particle review without altering the ranch walkable map, gameplay, scoring, or networking.

## Preview
From the repository root:

    py -m http.server 8000 --directory dist

Open http://localhost:8000/art-prototype/particles/. The initial sample is the intact fence. Trigger the break and Reset to compare. Select Fence repaired or Crop harvested for other before/after mesh pairs. Try the remaining one-shot reactions and the Raw particles group (including all previous effects). The raw effects can loop; reactions cannot. Try the 40-particle default and reduced motion, or raise the budget to compare.

| Reaction | Visual cue |
|---|---|
| Footstep on dirt | Low dust puff |
| Hoe strikes soil | Brown soil chunks + dust |
| Hay bale settles | Thin gold straw + dust |
| Water landing | Blue dimensional droplets |
| Fence breaks | Angular brown splinters + dust |
| Crop harvested | Broad green/yellow leaves + soil |
| Fence repaired | Four-point gold sparkles + dust |

The fence and garden comparison uses the original authored meshes. Only the review swaps sample meshes; real game callers must own all state changes. Raw particle visual effects remain available.

## Reuse

Import createParticleSystem and particleMesh from particles.js and emitRanchReaction from ranch-reactions.mjs. Example:

    const fx = createParticleSystem({maxParticles:40,reducedMotion:false});
    emitRanchReaction(fx,'woodBreak',{origin:[x,y,z],floor:groundZ,seed:eventSeed});
    // Once per render frame:
    fx.step(dtSeconds);
    const mesh = particleMesh(fx.snapshot(),{yaw,pitch});

Trigger from confirmed game events only; the adapter does not infer gameplay actions, modify props, award points or deduplicate network events. The caller supplies appropriate world-space contact position and floor and a deterministic event seed. Use a single bounded particle system per view. The recipe is intentionally short; lower budget evicts old particles rather than growing an unbounded queue.

## Verification

Six focused automated tests cover prior raw effects, new shapes, deterministic geometry, lifetimes, the 40-particle cap, reduced motion, invalid input, original prop states and the review controls. Desktop/phone WebGL appearance and performance remain unverified; CSS breakpoint and Node checks do not replace device testing.
