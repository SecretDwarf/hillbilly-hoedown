# Hillbilly Hoedown development queue

**Release gate:** The [44-game production board](first-demo-44-game-production-board.md) defines every required first-demo minigame. Hen/Hay/Creek is a checkpoint.

**Demo milestone:** [Functional single-player lobby checklist](single-player-lobby-checklist.md) tracks the next five tickets and the watchable/playable acceptance gates.

**Current priority:** [Ranch Flyover Showcase](flyover-showcase-plan.md). The [official build queue](official-showcase-build-queue.md) defines the one-player menu flow and cross-chat handoffs. Worldbuilding and showable 3D bot rounds come first. The LAN sequence below stays available for private player rollout rather than gating the showcase. The [four-chore Ranch Day demo](ranch-day-demo.md) is the first completed worldbuilding slice.

Audit: December 18, 2026. This is the forward queue for the shared playtest. [TASKS.md](../TASKS.md) remains the record of the earlier solo and same-device work.

## Verified baseline

| Area | What exists | What is still missing |
| --- | --- | --- |
| GitHub | Public repository; 42 remote branch heads. At the audit, all 41 other heads were already ancestors of `dot/joinable-ranch-map` at `2d827aa`. It was 241 commits ahead of `main`, three ahead of open draft PR #1's head. | PR #1 does not cover current LAN/map work. No bulk merge or branch deletion is needed. Replace or update the review path deliberately, not by merging the old PR to deploy. |
| Public preview | The GitHub Pages URL returned HTTP 200. The workflow on `main` publishes `dist/` as static files. | Pages cannot run the Node room process. A working public preview does not imply online multiplayer. |
| Windows LAN | A clean GitHub clone ran the map and Windows launcher smoke checks. The Node server serves assets and APIs together, using port 8090 with the shared launcher. Host game actions are laptop-side; invite, player, and TV roles already exist. | At audit time, neither 8080 nor 8090 responded on this laptop. There is no verified always-on game server. Same-Wi-Fi phone play on the current map build still needs a real-device pass. |
| Map and games | Granny’s Ranch is one shared overhead map. The host sees the 3D ranch and can start two-seat Hen Roundup and cooperative Buck the Hay. Players keep their room and map positions between rounds. | The map is not shared 3D. There is one room per process; restart clears it. The shared engine is specific to Hen/Hay and stores the latest result per activity. Solo Watermelon Ferry, Feed Store, Barn Painting, Tractor Pull, and Pie are not networked just because their ranch assets and practice modes exist. |

## No-ZIP playtest workflow

**One-time setup** in a new folder on the Windows host (Node.js 22 or 24 per launcher):

```powershell
git clone --branch dot/joinable-ranch-map --single-branch https://github.com/SecretDwarf/hillbilly-hoedown.git
Set-Location hillbilly-hoedown
& '.\Start Shared Hen Roundup.cmd'
```

**Updates:** End the current playtest first. From that checkout, check `git status --short` and leave local edits alone if present. On a clean checkout run `git pull --ff-only`, then rerun the same launcher. Players use the newly printed **Phone join** link on trusted Wi-Fi and do not install anything. Share the commit SHA and test notes for ordinary updates; reserve archives for milestones or offline distribution. Do not open the prototype to the internet.

## Build in order

- [ ] **0. Establish one playtest lane.** Review new work against the shared branch, not the older ZIP or Pages. Add a GitHub Actions check for Node 22 and 24, a launcher preflight (branch/SHA, port in use, loopback health), and clear host/phone links. **Done:** a fresh clone and a fast-forward update both launch successfully, CI passes, and the start page shows the same commit as the test report. Do not auto-pull or restart during a room.
- [ ] **1. Prove the existing loop on real devices.** Host on Windows, join on two physical devices, walk to the Hen House, run Hen and Hay, turn one phone upright and back, reload one player, then return to the ranch and show the verified results. **Done:** both player views agree on positions and outcomes, the same seat survives refresh, leaving/rotation stops held input, and no one re-enters the code between games. Record device/browser and exact failures; do not label emulation a Wi-Fi pass.
- [ ] **2. Extract the shared activity contract.** Keep the existing game rules and extend the current server rather than adding a parallel server. Register activities with map/station ID, required seats and controls. Use server-owned round IDs and a single completed/cancelled receipt per round. Keep in-game movement, map movement and scoring separate. **Done:** the current Hen/Hay no-ZIP loop still passes; duplicate result is counted once, cancellation counts nothing, and launching the same activity twice does not silently erase the first receipt.
- [ ] **3A. Make the pond the second joinable map.** Reuse the existing pond/dock art and map rules. Host changes the room map for both players from the ranch, then returns them to the ranch with the same session. Do not start a second room or separate invite. **Done:** both seats see each other on the pond map, reconnect to the correct place, and return together without a new code.
- [ ] **3B. Make Watermelon Ferry the third shared game.** Reuse the solo Ferry engine where it fits: one player passes, the other catches/steers, safe cradle slots, count only delivered melons. Complete one short run before adding races, scoring variants, or polish. **Done:** two phones complete one delivery and return with the same server result; cancellation gives no result, and solo practice is unchanged.
- [ ] **4. Network more games selectively.** Feed Store Run first (shared order and checkout), Barn Painting second (shared board and reviewed results). Keep Pie and Tractor in practice until each has a tested multiplayer design. **Done for each:** playable objective, readable landscape touch controls, reconnect/early exit, correct result, and no loss of ranch state. Keep the map station or art clearly marked when the actual activity is practice-only.
- [ ] **5. Decide on outside-Wi-Fi play after the LAN gate.** If needed, design a separate invite-only deployment of a persistent Node process behind HTTPS with room isolation, proper server authorization for the host, connection limits and expiry, reconnect/restart policy, and a lifecycle test. First test with two networks and verify separate rooms cannot affect each other. This is not a Pages change. No public port forwarding, paid hosting, public matchmaking, or ranked features in the initial pass.

**First next ticket:** a launcher/CI slice (step 0), followed by the physical two-phone check (step 1). New maps build on the same room only after that path is repeatable.
