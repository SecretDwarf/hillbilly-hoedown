# Garden tools and harvest props

The corn and wheat beds share a low-poly watering can, hoe and slatted produce crate. The crate starts with seed packets in Sprouts, is empty in Ripe, holds corn and wheat in Harvested, and has spilled ears beside it in Trampled. The hoe and can stay at fixed locations. Larger props have walk-around footprints, and the approach between the beds stays clear.

Serve `dist` locally (`py -m http.server 8000 --directory dist`), open `http://localhost:8000/art-prototype/lobby/`, and expand **Asset preview: Garden tools and harvest**. Select **Go to the garden**, then switch **Garden condition**. The Granny’s gate preview stays independent. These are art previews, not a planting minigame or saved ranch progress.

Run `node --test tests/*.test.mjs` with Node 24.
