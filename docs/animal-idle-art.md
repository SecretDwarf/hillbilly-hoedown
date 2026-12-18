# Ranch animal idle motion — integrated art pass

This extends the current walkable ranch and its Animated scenery control. The existing livestock meshes and placements remain the source of truth. No movement paths, AI, collisions, game events, scoring or minigame logic were added.

## Preview
From the repository root, run:

    py -m http.server 8000 --directory dist

Open http://localhost:8000/art-prototype/lobby/.

- Walk past the animal pen near the barn: the cow and sheep graze at different rates, and the pig has a subtle bob and tail motion.
- Visit the hen house: its three decorative hens peck on staggered cycles. The six interactive roundup hens use their existing separate path and gameplay logic.
- At the pond, observe the mallard and white duck bob and paddle in place. They do not travel or change the water boundary.
- Near Granny's homestead, the seated collie wags its tail.
- The existing Pause (II) menu has an Animated scenery and animals toggle. Turn it off to compare the exact original stationary poses. The operating system reduced-motion preference also disables these motions. The map view uses static animal poses.

## Rendering and reuse
The layout opts into a separate nine-animal draw layer with exactly the original geometry, placements, and rest poses. The seven shared pose profiles in ambient/animal-idle.mjs call the existing model builders at eight key phases and cache their local XYZ arrays. The three hens share one clip and use distinct offsets. When first within a nine-world-unit radius, the renderer warms at most one pose per 12 Hz tick globally; an animal remains still until its clip is ready. This avoids synchronous full-clip generation when approaching an area. Nearby animals interpolate cached positions into existing lit dynamic buffers at no more than 12 updates per second. No frame-by-frame model creation occurs once the cache is ready. Off-range, map and reduced-motion animals use exact rest geometry. The existing pause clock stops updates.

Lighting is taken from the rest pose; no dynamic normals or new shader mode is added. Movement is intentionally cosmetic and stays at the original origins. Ducks do not roam, and ears are not individually rigged.

## Verification
Six focused automated tests cover original placements and poses, equal triangle counts and lighting, bounded cache warm-up, shared poses, finite changing geometry and unchanged colors, exact rest restoration, staggered phases, update radius, reduced motion and the live review hooks. The lobby script syntax and local HTTP responses were checked. Browser WebGL visuals, phone landscape readability and performance remain unverified.
