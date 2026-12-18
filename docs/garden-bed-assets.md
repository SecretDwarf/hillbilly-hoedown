# Garden bed assets

Open `/art-prototype/garden-beds/` with the repository's `dist` directory served over HTTP. Switch between corn or wheat and **sprouts**, **ripe**, **harvested**, or **trampled**. Rotate the view to compare their silhouettes.

The walkable lobby uses both ripe assets in its existing crop plots. The model reuses the shared low-poly corn/wheat, adds furrows and crop markers, and gives aftermath states clear geometry: short cut stalks and a harvest tray versus a flattened diagonal. Planned flyover/world-state changes can later call the same mesh constructor with an actual play outcome. No gameplay persistence, finale scene, or damage mechanic is enabled here.

Node 24: `node --test tests/garden-beds.test.mjs tests/farm-wayfinding.test.mjs tests/farm-route.test.mjs`.
