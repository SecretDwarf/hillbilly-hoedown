# TIME-01 · Round HUD hookup

Import `roundHud` and `stepReady` from [round-timing.mjs](../dist/art-prototype/hud/round-timing.mjs). Call `roundHud(view, { paused, readyMs, humanSeat })` on each new snapshot. A null model clears the HUD after cancellation or an unknown phase.

- Hen uses the driver view directly. Before a driver exists, supply the planned Ready view with phase `ready`, activity `coop`, team and owner (`human` or `bot`).
- Hay expects activity `hay`, outer round phase, remaining seconds, scores, stacked count and the existing relay fields. Pass the active team's zero-based humanSeat (null for Watch). Relay seats are one-based. The relay's own ready means toss, so keep the outer phase running. During swap show the next roles, then read the swapped seats from the next snapshot. Supply the planned relay roles at Ready.
- Render Ready as a large centered heading with roles and objective. Keep the compact corner clock for Active. Show Paused over the frozen view. Center Handoff with the incoming roles. Hide null fields. On Result use the supplied outcome, including ties, without ranking teams from scores. The HUD never records a result.
- Optional preparation starts at 3000 ms. Store the return of `stepReady(left, deltaMs, { running: true, hidden: document.hidden, paused })` only during preparation. At zero the caller decides when to begin. Discard the previous frame timestamp on hide, pause and resume. Use zero delta on the first frame back. Suspend simulation ticks while hidden or paused and retain the last snapshot. Never feed elapsed background time to either step. Active time always comes from snapshot.remaining.

Run `node --test tests/round-timing.test.mjs` from the repository root.
