# Pond landing art

The farm pond now has a short plank dock, a tethered cedar raft with two cushioned cargo spots, a striped watermelon, an oar, and a landing net and basket on the bank. The dock, fishing gear, and watermelon reuse existing prop meshes. The ducks and the shoreline movement boundary are unchanged.

Serve the prototype with `py -m http.server 8000 --directory dist`, open `http://localhost:8000/art-prototype/lobby/`, then select **Asset preview: Pond landing → Go to the pond**. This is art for the ranch. Watermelon Ferry gameplay, scoring and raft boarding are not connected.

Run `node --test tests/*.test.mjs` with Node 24.
