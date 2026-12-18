# Granny’s gate and mailbox condition assets

This is an art/playtest branch. In the walkable farm, open **Asset preview: Granny’s gate and mailbox** beneath the scene, then use **Go to Granny’s gate**. Toggle between **Intact**, **Broken**, and **Repaired**. The gate keeps a consistent location, and the existing mailbox asset supplies its own broken pieces and repaired details.

The switch only previews art; it does not change round scores, save conditions, or create a live repair minigame. The default ranch starts intact. The condition parameter can later be driven by actual Ranch events rather than a debug select.

Serve `dist` via `py -m http.server 8000 --directory dist` and open `http://localhost:8000/art-prototype/lobby/`. Automated checks: `node --test tests/granny-gate.test.mjs` (Node 24).
