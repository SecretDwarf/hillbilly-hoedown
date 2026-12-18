# Shared farmer action art

This pass adds reusable upper-body action clips to the existing farmer preview, not new gameplay or a second model. The original mustache, full beard, ponytail and braids meshes, four team colors, both hats, idle, walk and wave behavior remain available.

## Preview

From repository root:

    py -m http.server 8000 --directory dist

Open `http://localhost:8000/art-prototype/`. Pick Ready, Reach, Carry, Push or Celebrate; use the existing front/side/back/gameplay camera and character controls. Pause or scrub the Frame slider to inspect intersections. Ready and Carry hold their last frame; Reach, Push and Celebrate return to rest. When reduced motion is enabled, selecting a clip does not start it automatically; scrub or press Play.

## Reuse

`dist/art-prototype/farmer-actions.mjs` exports the clip definitions, `sampleFarmerAction(name, elapsedSeconds)`, and `poseFarmerMesh(model, pose, targetBuffer)`. The latter operates on the existing model's optional arm ranges and joint pivots, leaving the original vertex buffer and colors unchanged. The movement renderer can update a same-size mesh buffer via the opt-in `updateMesh` helper; it does not allocate a new buffer each animation frame. The preview uses the original shader for idle/walk/wave and the pose stream separately for action clips, not both at once.

These are visual clips only: no root motion, leg crouch, tool attachment, object snapping, hit detection, network actions, or gameplay timers. They are not yet wired to any minigame.

## Verification

`node --test tests/*.test.mjs` validates original geometry, action states, pose sampling, unchanged colors and non-arm geometry, and the existing preview wiring. A real browser visual review is still needed: inspect all five clips at front, side and gameplay camera distances on desktop and phone landscape, particularly sleeve/forearm joins and hand intersections with the torso and hat. No rendered screenshot or WebGL frame-rate claim is made from these tests.
