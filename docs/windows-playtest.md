# Windows playtest integration
Use the repo's Windows launcher, or run `node tools/windows-playtest/server.mjs --lan`
on trusted Wi-Fi. See [Windows playtest steps](../READ%20ME%20-%20Windows.txt).

## What was carried forward
- The cumulative `prototype/shared-tv-layout` line already includes main,
  the ranch and its 16-stop tour, farm wayfinding, the bake shed route, Buck
  the Hay cues, shared graphics, team fair kit, particles, ambient scenery,
  animal idles and split-screen layout previews. Do not reapply its ancestor
  branches.
- The older spectator art and the Goose Cam LAN branch are the only distinct
  prototype line. The newer TV layout supersedes the original static preview;
  its original docs are retained for provenance. The original room protocol and
  tests remain in use, with an optional local-host result bridge.
- The ranch party accepts the real two-team Hen Roundup result once. The same
  result drives the art cue and supplies Granny's recap. Practice and an early
  exit never score. The laptop host can explicitly share a finished result
  to the room. A phone vote chooses the view at the break; the TV endpoint
  omits the results while the ballot is private or the Scores feed is not selected.
- The starter page links the existing game browser and graphics workshop.
  Those previews and their activities are not all rounds in the ranch party.

## Connected practice routes
Use the ranch map or the shortcut panel to reach Barn Painting, Buck the Hay,
Tractor Pull, Feed Store Run and Watermelon Ferry. E / USE opens the existing
minigame in practice; the return link restores team, weather, mud, Granny
gift, party state, and the activity’s exact ranch station. The practice card
marks a round that reached its own end, including time-outs, not a victory.
The card is stored in the current browser tab. These five routes do not award
tournament points or change the Hen Roundup result. The original Pie Cookin’
practice route is retained.

## Buck the Hay modes
Guided relay uses two stationary wagons in pass-and-play or solo practice. Toss, catch on the cue, and stack in the marked slot. A miss is recoverable, and the thrower and catcher swap after wagon 1. Moving wagon keeps the original challenge. The standalone game browser also offers Two-team scored relay. Red and Blue take turns on the same screen, with 45 seconds each. After Hen Roundup, the local party card can also launch a scored Buck the Hay match. Return to the wagon after both turns to add its separate result to Granny's recap. Early return records nothing, and the host can share both completed rounds on the TV. Neither score appears until the vote is closed and Scores is selected. No Hay mode synchronizes players over Wi-Fi.

## Verification
`node --test tests/*.test.mjs tools/goose-cam-lan/room.test.mjs`
checks local round completion/cancellation, the launcher, view selection,
host-only receipt, duplicates, score validation and private-phase omission.
Use the [physical phone playtest checklist](phone-playtest-checklist.md) to test Windows and phone together on Wi-Fi. Gameplay is not a shared
network simulation; live player camera views, remote internet rooms, and
the full ranch flyover remain out of scope. Do not expose this local server
outside a trusted network.
