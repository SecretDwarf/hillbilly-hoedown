# Hay wagon art

A hay wagon now sits beside the barn without blocking the western path. It reuses the existing wagon and bale models. The volume builds up from an empty deck to two bales, then three on the deck with two cross-laid on top so the load reads as a stack even from a distance.

Serve `dist` locally (`py -m http.server 8000 --directory dist`), open `http://localhost:8000/art-prototype/lobby/`, and choose **Asset preview: Hay wagon → Go to the hay wagon**. Switch the **Wagon load** select to compare the three states without resetting the other asset previews. This does not add the Buck the Hay relay, physics or saved scores.

Run `node --test tests/*.test.mjs` with Node 24.
