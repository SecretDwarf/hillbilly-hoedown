# Official build queue: showcase and one-player ranch loop

**Current integration target:** `SecretDwarf/hillbilly-hoedown`, branch `dot/joinable-ranch-map`. Use shared baseline `3ca60a8` for the temporary branches below; the baseline already contains the working Ranch Day demo and the showcase plan. Do not branch from `main` or the older work PR. This queue supersedes the order of older LAN tickets for the first deliverable; it does not cancel them.

## The complete one-player flow

```
Main menu
  Watch the ranch  → 3D flyover → Watch live bot round → Flyover / Ranch lobby
  Play solo        → 3D ranch lobby → Walk to a station → Ready screen
                   → Play one human seat (bots fill the rest) → Result
                   → Back to the ranch at the same station → Next station
```

**Main menu:** Watch the ranch, Play solo, How to play, Settings. It is a proper entry screen, not a link dump. The lobby shows ready-to-play versus watch-only stations and has a clear **Main menu** action. At the station, enter via E / USE and show role, controls, and objective before Start. Pause offers Resume and Leave round. Result offers Replay and Back to ranch. A cancelled round returns to the same spot without scoring; a finished round records once. The next station or Main menu remains selectable without a hard reload. Preserve team/settings and the return location; a tab reload must never fabricate a result or resurrect an already finalized round.

**One player** means one human seat, with bots in every other required role. That can be a bot opponent or a teammate depending on the game. No mid-action seat takeover. One-player is an opt-in mode after each game's Watch gate passes, and two-plus human seats are a separate private-LAN gate. Existing local-party, Ranch Day and network entry points stay available.

## Assignments, in merge order

| ID | Owner | Result to send back | Completion gate |
| --- | --- | --- | --- |
| HHD-01 | **List of Minigames chat** | A seeded Hen Roundup bot driver on `handoff/hen-bots`, with fixtures and tests. Own new bot/gameplay modules and their tests only. | One normal bot round and one missed-catch/recovery run finish under the existing rules. Bot-only and one-human policies differ in input ownership, not simulation or scoring. |
| HHD-02 | **Simplify Prototype Graphics chat** | A Hen House camera pack on `handoff/hen-camera`: crossroads approach, readable gameplay shot, result shot, reduced-motion option. Own new camera/presentation modules and their tests only. | Footage or screenshots from actual WebGL rendering show hen, farmer, objective, and result at desktop and landscape-phone widths. It can consume a fixture before gameplay integration, but cannot treat a fixture as completed gameplay. |
| HHD-03 | **Harvey / integration** | Menu, lobby, ready/play/result routing, and a private review build on the integration branch. Own the ranch entry HTML, launcher, session phase, scoring receipts, and shared-server files. | One real menu → lobby → Hen House → bot round → lobby flow, and one menu → lobby → one-human round → result → lobby flow. Prove cancellation, no duplicate result, replay, and return to the same station. |
| HHD-04 | **Harvey / review** | Combined screenshot/commit and verification summary. | Compare diffs and author scopes, run each change separately, combine in an isolated integration checkout, then run full tests and both browser flows. Promote only passing commits; keep the previous revision as rollback. |
| HHD-05 | Same roles, one game at a time | Repeat for Buck the Hay, then Watermelon Ferry. | Watch first, one human next, two LAN humans only after stability. Expand to the full [44-concept list](flyover-showcase-plan.md#roster-and-minimum-on-screen-proof) by district, not all at once. |

HHD-01 and HHD-02 can run in parallel. HHD-03 can build against a clearly marked fixture; promote it only once the real round is connected. No two temporary chats should edit the lobby HTML, launcher, routing, server, scoreboard, or each other’s source.

## Handoff agreement

- Keep the existing activity ID `coop`. Harvey supplies `partyId` and `roundId`. On finish, report exactly one terminal event: `{partyId, roundId, status:'completed', scores: roundup.scores, result: roundup.result}`; on early exit report `{partyId, roundId, status:'cancelled'}` with no scores/result. Forward the engine result, including tie/winners. Harvey validates it against the active round, records it at most once, pauses or cleans up the round, and restores the lobby.
- Bot input is ordinary movement and action input; only the controller owner changes. The presentation reads an immutable round view (phase, time, actor/hen positions, and final result). It must not drive scores, fake a catch, or advance the session. Gameplay must not depend on camera frames.
- Each chat returns **ticket ID, branch, base SHA, final SHA, changed paths, integration notes, exact checks, and what was not verified**. One focused branch each; do not push to the integration branch or `main`, merge, publish, or make ZIPs. If a shared-file hook seems necessary, send a small proposed hook to Harvey instead of touching the shared file.
- Harvey checks current branch heads, reviews file overlap and correctness, applies HHD-01 then HHD-02 on a candidate integration branch, and runs the combined browser paths plus the repo suite. Only after pass does Harvey fast-forward the playtest branch. A failure stays off the playtest branch and gets one actionable blocker report. No main merge, public deployment, or new spending is part of this queue.
- Verification belongs to the integration owner. Check desktop and simulated phone landscape, browser return after cancel/reload, Watch and Solo sharing the same rule engine, and no score changes in Watch or on cancel. Actual multi-device checks are reserved for the private LAN gate; browser emulation is not a substitute for a physical network check.

## Copy to “List of Minigames”

> Take **HHD-01, Hen Roundup bot input only** in `SecretDwarf/hillbilly-hoedown`. Branch `handoff/hen-bots` from `3ca60a8`. Reuse the existing `coop` engine. Prove one seeded bot-only round, one missed-catch recovery, and one-human-seat input ownership using the same rules. Own only new gameplay/bot modules and their tests; no lobby, menu, rendering, server, or existing score code edits. Preserve the agreed partyId/roundId terminal callback from the queue. Send Harvey your branch, base and final SHA, changed files, adapter entry point, tests, and anything unverified. Do not merge, deploy, or make a ZIP.

## Copy to “Simplify Prototype Graphics”

> Take **HHD-02, 3D Hen House flyover presentation only** in `SecretDwarf/hillbilly-hoedown`. Branch `handoff/hen-camera` from `3ca60a8`. Reuse the existing WebGL ranch, coop, hen/farmer models and signs. Build a crossroads approach, close readable shot of a live round, and result shot with a reduced-motion option. Use an external fixture until Harvey wires in the real round view. Own only new camera/presentation modules and their tests; do not edit lobby/menu HTML, timing, movement rules, score logic, or the server. Send Harvey your branch, base and final SHA, changed files, hookup notes, screenshots or viewport checks, and anything unverified. Do not merge, deploy, or make a ZIP.
