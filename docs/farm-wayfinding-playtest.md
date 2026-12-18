# Farm lobby wayfinding

This branch builds on the local Bake Shed route. It is not deployed.

Run `py -m http.server 8000 --directory dist` and open `http://localhost:8000/farm/`. Choose **Explore the walkable farm**.

- Open **Map**. The overhead farm stays visible, with the schematic ranch map underneath. Pick a landmark and tap **Walk**. The guide follows that destination on foot; choosing a pin never teleports you.
- The Bake Shed and Hen House are the only stations marked playable. Look for their wooden pictogram posts. Other pins guide you to actual landmarks but do not launch rounds.
- Test **Return to bake shed** after entering Pie Cookin’. The startup renderer must retain the restored state instead of resetting the visit.
- Small maps display icon buttons with spoken names and a selected destination label. The schematic offsets crowded pins a little instead of making them overlap.

Node 24: `node --test tests/farm-route.test.mjs tests/farm-wayfinding.test.mjs`. A live WebGL walkthrough and device layout test are still separate checks.
