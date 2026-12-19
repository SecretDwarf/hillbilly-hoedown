# F06.01 · Fresh My Ranch to Hen Roundup and back

**Pass at `963562b53f21458d0775af79a3124b8d21a72568`.** One official Solo catch earned one porch egg and one pending land claim. The player still owns only the starter square.

## Browser evidence

1. A fresh Chromium context opened [My Ranch](../dist/art-prototype/homestead/index.html) with one starter square and no home-trip or owned-tiles save. Granny’s **Play Hen Roundup** link opened the Hen trip with a departure ID.
2. Playwright clicked **Start round** and **Approach a hen**, then pressed **E** at the visible catch cue. The human seat’s HUD reached 1/6. The game ran both turns to the results panel in real time. **Red 1 · Blue 6**. The farmhand’s six catches contributed no eggs.
3. The results panel offered the first neighboring square. Returning through the result link restored the captured home approach. The ledger read “1 starter square · 1 egg at the porch · 1 unclaimed square · Choose the next boundary.” Reloading preserved the same record. West and east remained available. Neither was selected.

The home save and accepted mastery proof share round ID `356eb1ad-6cb4-4f46-8b53-cb866f4aeaef`. The proof identifies standard, official, completed Solo play and one successful human hen catch. The game computes the pending count from one qualifying round and zero claimed tiles. The test used normal browser controls throughout, with no injected score, storage edits or clock changes.

## Reproduce

Run the static server from the repository root in one terminal and the [browser test](../tests/fresh-ranch-hen-loop.test.mjs) in another. The run used Node 24.22.3, Playwright 1.62.1 and system Chromium 156 at 960 × 640. The browser test skips when the origin is unset. The output path is optional and should be new for each run.

```sh
python -m http.server 8174 --bind 127.0.0.1 --directory dist
```

```sh
CHROMIUM_PATH=/usr/bin/chromium FRESH_RANCH_ORIGIN=http://127.0.0.1:8174 \
  FRESH_RANCH_OUTPUT=/tmp/new-hen-state.json node --test tests/fresh-ranch-hen-loop.test.mjs
node --test tests/{hen-catch-evidence,hen-official-mastery,home-trip,completed-home-return,home-pending-claim-reload}.test.mjs
```

A second independent fresh run passed the automated proof checks with round ID `23113dc7-a7df-445b-af8b-a0dadc8acfe7` and the same tally. Reopening the original fixture below in a separate Chromium context reproduced the ledger and left both stored values unchanged.

The five supporting suites passed all 14 tests. Coverage stops before land selection or another activity. Physical touch hardware and other browsers were outside this run.

## Unclaimed save for continuation

This is the original Playwright storage state after reload. Use the JSON as the next context’s `storageState` at the same origin. The fresh-start test itself always begins empty.

```json
{
  "cookies": [],
  "origins": [
    {
      "origin": "http://127.0.0.1:8174",
      "localStorage": [
        {
          "name": "hillbilly:home-trip:v1",
          "value": "{\"version\":3,\"henRound\":\"356eb1ad-6cb4-4f46-8b53-cb866f4aeaef\",\"hayRound\":null,\"hayBales\":0,\"creekRound\":null,\"creekMelons\":0,\"claims\":[],\"henEggs\":1}"
        },
        {
          "name": "hillbilly:ranch-mastery:v1:home",
          "value": "{\"version\":1,\"profileId\":\"home\",\"proofs\":[{\"version\":1,\"roundId\":\"356eb1ad-6cb4-4f46-8b53-cb866f4aeaef\",\"accepted\":true,\"status\":\"completed\",\"mode\":\"solo\",\"source\":\"official\",\"activity\":\"coop\",\"rules\":\"standard\",\"imported\":false,\"custom\":false,\"actions\":[{\"kind\":\"hen-catch\",\"actor\":\"human\",\"profileId\":\"home\",\"success\":true}]}]}"
        }
      ]
    }
  ]
}
```
