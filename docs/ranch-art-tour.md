# Walkable ranch art tour

Open **Ranch art tour** above the farm scene. Start at Granny’s gate, use Previous/Next to step through sixteen stops, or choose one from Jump to. At a prop with multiple looks, Scene condition changes the art using the existing preview control. Use Return to start to return to the position, facing and map destination where the tour began. Current conditions stay selected.

The stops are Granny’s gate, Paper Route, butter station, supper spot, bake shed, garden beds, cornhole yard, pond landing, hen house, feed store, barn painting, hay wagon, Tractor Pull lane, chili cook-off, midway booth, and awards stage. The tour is disabled during pause and Hen Roundup, and a new Roundup or lobby reset clears it. The normal map, walking, Pie Cookin’, and individual preview panels are still available. This is a manual art tour, not a scored round or the future ranch finale flyover.

Serve `dist` locally with `py -m http.server 8000 --directory dist` and open `http://localhost:8000/art-prototype/lobby/`. Automated checks: `node --test tests/*.test.mjs` (Node 24).
