# F06.02 · Continue the original Hen save through Buck the Hay

**Browser pass against gameplay build `c93a925c47fdb519c789110407e8d1bd01f8f7d6`.** Used the original unclaimed [F06.01 Hen save](first-demo-fresh-ranch-hen-pass.md), with no injected Hay result or clock edits.

1. Claimed the barn-side square at column −1 from the saved Hen reward.
2. Opened Granny’s real Buck the Hay trip. In Solo, the player tossed all six bales for wagon one. The farmhand started the role swap; the player caught and stacked all six in wagon two. The actual results panel showed **12 of 12 bales stacked** and an additional land claim.
3. Returned to the captured position and claimed the porch-side square at column +1. The two distinct claims, one porch egg, twelve bales and both accepted human proofs survived reload without a duplicate write. The ledger read **3 land squares · 1 egg at the porch · 12 hay bales by the barn**.

## Reproduce

From the repository root, use a local dist server and a Chromium with WebGL. The test uses Playwright when enabled and is skipped otherwise.

```sh
PORT=8176 node tools/windows-playtest/server.mjs
# In a second terminal:
FRESH_RANCH_HAY_ORIGIN=http://127.0.0.1:8176 \
  CHROMIUM_PATH=/path/to/chromium \
  FRESH_RANCH_HAY_OUTPUT=/tmp/hay-save.json \
  node --test tests/fresh-ranch-hay-loop.test.mjs
```

The recorded run used desktop Chromium at 960 × 640. It does not demonstrate phone hardware, LAN play, or a completed Creek trip.

## Save for the Creek continuation

This is the storage state captured after the verified Hay return, two choices and reload. A test may restore it at its own loopback origin. Do not infer a Creek delivery from this save.

```json
{
  "cookies": [],
  "origins": [
    {
      "origin": "http://127.0.0.1:8176",
      "localStorage": [
        {
          "name": "hillbilly:home-trip:v1",
          "value": "{\"version\":3,\"henRound\":\"356eb1ad-6cb4-4f46-8b53-cb866f4aeaef\",\"hayRound\":\"16e35292-20ac-4977-8441-6196ab187628\",\"hayBales\":12,\"creekRound\":null,\"creekMelons\":0,\"claims\":[],\"henEggs\":1}"
        },
        {
          "name": "hillbilly:ranch-mastery:v1:home",
          "value": "{\"version\":1,\"profileId\":\"home\",\"proofs\":[{\"version\":1,\"roundId\":\"356eb1ad-6cb4-4f46-8b53-cb866f4aeaef\",\"accepted\":true,\"status\":\"completed\",\"mode\":\"solo\",\"source\":\"official\",\"activity\":\"coop\",\"rules\":\"standard\",\"imported\":false,\"custom\":false,\"actions\":[{\"kind\":\"hen-catch\",\"actor\":\"human\",\"profileId\":\"home\",\"success\":true}]},{\"version\":1,\"roundId\":\"16e35292-20ac-4977-8441-6196ab187628\",\"accepted\":true,\"status\":\"completed\",\"mode\":\"solo\",\"source\":\"official\",\"activity\":\"hay\",\"rules\":\"standard\",\"imported\":false,\"custom\":false,\"roleSwapped\":true,\"actions\":[{\"kind\":\"toss\",\"actor\":\"human\",\"success\":true,\"partyId\":\"c6eb7400-f9b2-4b9c-a35e-2d8f0e9e5eed\",\"roundId\":\"16e35292-20ac-4977-8441-6196ab187628\",\"wagon\":1,\"seat\":1,\"turn\":1,\"profileId\":\"home\"},{\"kind\":\"stack\",\"actor\":\"human\",\"success\":true,\"partyId\":\"c6eb7400-f9b2-4b9c-a35e-2d8f0e9e5eed\",\"roundId\":\"16e35292-20ac-4977-8441-6196ab187628\",\"wagon\":2,\"seat\":1,\"slot\":1,\"turn\":1,\"profileId\":\"home\"}]}]}"
        },
        {
          "name": "hillbilly:home-owned-tiles:v1",
          "value": "{\"version\":1,\"claims\":[\"west\",\"east\"]}"
        }
      ]
    }
  ]
}
```
