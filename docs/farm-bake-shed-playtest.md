# First connected farm stop: Bake Shed

This is a local practice route, not a hosted build, tournament, or networking test.

1. From the repository root, run `py -m http.server 8000 --directory dist` on Windows (or `python3 -m http.server 8000 --directory dist`).
2. Open `http://localhost:8000/farm/` and choose **Explore the walkable farm**.
3. Use the Find menu to locate **Bake shed**, walk to its pie stand, and press **E / USE**. For quick testing, **Go to bake shed** moves you straight there.
4. The existing **Pie Cookin’** practice opens. Use **Start round** to play. **Return to bake shed** works before or after finishing.
5. Verify you land back at the bake shed. Your team, weather, mud, and Granny gift-pie state should carry across in the same tab. Pie practice does not advance tournament rounds.
6. Verify that the **Gift pie** and **Hen house** still open their original interactions.

Run the route checks on Node 24 with `node --test tests/farm-route.test.mjs`.

Next routes should reuse this walk-up/return pattern. Goose Cam Wi-Fi and internet trials remain separate.
