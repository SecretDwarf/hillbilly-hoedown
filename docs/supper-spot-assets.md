# Ranch supper spot

The space between Granny’s place and the crossroad now has an oak table, benches, a striped runner, four plates, a brass supper bell and a dusk lantern. The **Serve supper** art setting adds cherry pie and apples. The bell is visual only: it does not start a scored medley, animate, or trigger the ranch flyover.

Serve `dist` (`py -m http.server 8000 --directory dist`), open `http://localhost:8000/art-prototype/lobby/` and use **Asset preview: Supper spot → Go to the supper spot**. Use the **Table setting** select to compare before and after the food arrives. Existing crop, wagon, and repair previews remain independent.

Run `node --test tests/*.test.mjs` with Node 24.
