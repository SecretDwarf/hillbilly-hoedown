# Hen house entrance art

A six-pocket, straw-lined egg tray sits on a low shelf beside the original coop ramp, with a carved three-egg plaque above the hatch. The tray and ramp are separate. The station is outside the running area and does not change Hen Roundup’s spawn, timer or scoring.

Use **Ranch art tour → Hen house** and switch **Scene condition** between the full tray and eggs collected. The existing **USE** action at the entrance still opens the local Hen Roundup; previewing eggs does not start a round.

Serve `dist` with `py -m http.server 8000 --directory dist` and open `http://localhost:8000/art-prototype/lobby/`. Run `node --test tests/*.test.mjs` with Node 24.
