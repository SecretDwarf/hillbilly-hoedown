# F06.03 · Continue the Hen and Hay save through Creek Dock

Browser pass against gameplay build `c12af89a2a8befbeb2505a37bf0f739dc71aa289`.
Started with the exact [F06.02 save](first-demo-fresh-ranch-hay-pass.md): three owned squares, one porch egg, and twelve hay bales.

1. Used **Start a saved Creek trip** from My Ranch, asked the farmhand for two passes and loaded both melons through the normal controls. Cast off and used the built-in **Follow channel** steering assist.
2. The raft docked at the far basket with both melons aboard and zero delivered. My Ranch's save was still byte-for-byte unchanged. Only **Unload** confirmed the two deliveries and produced the saved receipt.
3. Returned through **Return to My Ranch** and reloaded. The summary showed **3 land squares · 1 egg at the porch · 12 hay bales by the barn · 2 melons delivered at Creek Dock**. The saved count reconstructs two melon props. The two prior proofs and owned plots were unchanged, and the Creek trip earned no extra land claim.

The test exercises the existing saved, guided Creek pilot, not the separate full canonical Watermelon Ferry release gate. Desktop Chromium at 960 × 640 only; no physical phone or LAN claims.

## Reproduce

Start the private playtest server locally with `PORT=8198 node tools/windows-playtest/server.mjs`.
With `puppeteer-core` available to Node and a Chromium with WebGL, run:

```sh
FRESH_RANCH_CREEK_ORIGIN=http://127.0.0.1:8198 \
  CHROMIUM_PATH=/path/to/chromium \
  node --test tests/fresh-ranch-creek-loop.test.mjs
```

## Save for the mastery continuation

Allowlisted browser storage captured after the Creek return and reload, with no cookies. The fixture's origin can be replaced by the loopback origin used by a subsequent test.

```json
{
  "cookies": [],
  "origins": [
    {
      "origin": "http://127.0.0.1:8198",
      "localStorage": [
        {
          "name": "hillbilly:home-trip:v1",
          "value": "{\"version\":3,\"henRound\":\"356eb1ad-6cb4-4f46-8b53-cb866f4aeaef\",\"hayRound\":\"16e35292-20ac-4977-8441-6196ab187628\",\"hayBales\":12,\"creekRound\":\"564bae7b-429e-4db6-9d47-6d699dc29440\",\"creekMelons\":2,\"claims\":[],\"henEggs\":1}"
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
