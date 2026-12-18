# TEAM-01 · Who controls each ranch role?

Design and acceptance cases for Harvey. Gate each station separately. Prove Watch first, then Solo, then two people on private Wi-Fi. Hen Roundup (`coop`) is the first example.

## Assign controllers at Ready

Use the station's existing required actors and team layout. A seat identifies a participant. A role describes what their actor does, so a scripted role swap can change the action available without changing the seat owner.

| Entry | Human seats | Remaining required actors |
| --- | --- | --- |
| Watch the ranch | None | Bots run the entire demonstration |
| Play solo → station → E / USE | One local player in the role shown at Ready | Bot teammate or opponent as the station requires |
| Private room → laptop host starts | Both connected player seats assigned by the room | Bots only for additional supported roles. A two-actor game needs none |

At Start, check that each required actor has exactly one controller and each human owns exactly one actor. If a required bot driver is missing, keep that mode unavailable. Never count a bot toward the room's two-player minimum. Freeze assignments for the round. Route ordinary movement and action through the same game rules. Late arrivals wait until the next roster selection.

## Ownership boundary

- **Local session.** Harvey supplies `partyId` and a fresh `roundId` for each start, including Replay. Watch and Solo need no room join. Watch writes no party score. For Solo, forward one terminal callback with both IDs and either `status: 'completed'` plus the engine's unchanged `scores` and `result` (including ties), or `status: 'cancelled'` alone. Harvey validates the active IDs, records at most once and restores the station, team and settings.
- **Private session.** Reuse [the room server](../tools/goose-cam-lan/server.mjs) and [shared round](../tools/goose-cam-lan/shared-hen.mjs). Join via `POST /api/join`. Resolve the private token via `GET /api/seat`. Display labels are presentation only. Use the existing `/api/shared-hen` flow for seat assignment, laptop host start, input and shared state. Render the room's timer and result on every device. Do not launch a second local simulation or submit an extra score from each screen.
- **Connection loss.** Let stale movement expire. Reserve the seat while the round runs. Revalidate the same token and refresh the current room view before accepting fresh input. Discard queued actions. A different token cannot reclaim that actor. For this milestone, prefer a clean host reset if play cannot continue. Release seats between rounds only. Never substitute another controller during action.
- **Audience.** Spectators and TV consume the permitted view. Spectator camera votes stay separate from game input. Neither counts toward readiness, controls an actor or receives a private player ballot. Keep tokens out of public views.

## Acceptance cases for integration

| Case | Exercise | Pass condition |
| --- | --- | --- |
| W1 | Watch the ranch → flyover → watch a full bot round | All roles move under bot control. No human seat or party score appears. |
| S1 | Play solo → Hen House → E / USE → check role, controls and objective → Start | Only the shown actor responds to local input. Bots cover every other required actor. Finish gives one engine result. |
| S2 | Pause → Leave round, then start again, finish, Replay and Back to ranch | Leave cancels without scoring. Replay has a fresh ID. A repeated finish or reload cannot duplicate a result or revive the old round. Return is at Hen House with settings and team intact. |
| P1 | On private Wi-Fi connect one player, a spectator and TV. Attempt host start, then add a second player and retry | First start is blocked. Second starts one shared round. Each player moves only their own actor. Both see the same timer and outcome. |
| P2 | Rotate player B's phone, drop its connection while moving, then reconnect with the original token | Movement expires during loss. A retains control. B resumes the same actor at current state with no repeated action. If already finished, show the existing outcome. |
| P3 | While B is absent try a new join and spectator input. If B cannot return, reset from the laptop and release seats | No takeover or spectator movement. Reset returns cleanly without a fabricated finish. A new roster can start afterward. |

Review against [shared round tests](../tests/shared-hen.test.mjs) and [room tests](../tools/goose-cam-lan/room.test.mjs). Run P1–P3 on physical devices before promoting private play.

## Later team sizes

Treat approved duos, trios and squads as teams of two, three and four seats. Keep team membership separate from the number of humans connected. Two private players can be opponents where the station requires it. For each larger format, define eligible station roles and bot vacancies first, then prove each additional human count in order. No public queue, matchmaking, accounts or new scoring rules.
