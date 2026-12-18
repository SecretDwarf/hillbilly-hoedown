# Ambient scenery — integrated ranch art pass

Extends the current walkable 16-stop ranch. No new activity, collision, scoring, or map geometry changes. Ambient motion is optional, uses the existing meshes, and is drawn through the existing renderer.

## Preview

From the repository root:

    py -m http.server 8000 --directory dist

Open http://localhost:8000/art-prototype/lobby/.

- Use the art tour's pond landing stop to see the slow windmill rotor, softly swaying reeds and drifting water highlights.
- Use the garden stop and compare ripe, sprouts, harvested and trampled rows. Cut stubble and flattened plants stay stationary.
- Find the four branded team pennants near the north-central path; only the cloth shears, keeping the pole and stamped brand attached.
- Pause (II) to turn Animated scenery off or on; resume to compare. The animation clock freezes during pause. The operating system's reduced-motion preference disables these animations.
- Try clear, cloudy and rain weather settings. Sway strength follows the selected weather; the rotor's slow speed stays constant. Weather effects themselves are unchanged.

## Implementation

The ambient-enabled scene separates only existing rotor, reed, crop, pennant and pond-glint geometry into 11 small draw groups in the ripe garden state. The rest of the ranch uses its original static batches. Total triangle count, lighting casters and lamp positions are preserved. Shading is prepared in existing world space; the ambient groups are then localized to their roots. Five negative shader mode IDs avoid existing positive character modes. Geometry is uploaded on existing scene/lighting rebuilds, not rebuilt on every animation frame. The animated scenery control sits inside the existing pause dialog rather than adding phone HUD controls.

This is lightweight procedural movement, not simulated cloth or water; shadows and normals use the original prepared lighting. These are visual-only motions; no wind physics, multiplayer events, navigation or prop condition changes.

## Test results

87 automated Node checks passed, including six checks of mode isolation, mesh counts, original rotor/flag geometry, stable crop states, water boundaries, localization and the live preview hooks. Inline lobby module syntax checked; vertex and fragment shaders compiled and linked in Mesa OpenGL ES using a surfaceless EGL context. Local HTTP delivery checked. The actual browser WebGL scene and phone landscape appearance remain unverified: the installed Chromium launcher has no browser executable. EGL shader compilation is not a browser render or performance test.
