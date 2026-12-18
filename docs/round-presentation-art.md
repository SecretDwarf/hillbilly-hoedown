# Shared round presentation art

The existing interface prototype now has a **Round graphics** review mode alongside the controls demo and team gear inspection. It shares the visual language of the ranch, existing scoreboard and engraved trophy. The review mode does not start rounds, run a second clock, commit points, or add reward rules.

## Preview

From repository root:

    py -m http.server 8000 --directory dist

Open `http://localhost:8000/art-prototype/interface/`. Choose **Round graphics** and switch the **Sample state** select:

- Ready, 3, 2, 1 / Set, Go
- Playing (no cue), final-seconds warning
- Time's up, round complete
- Team victory, tie

Select any of four teams for the sample victory. The existing engraved trophy is shown with that sample team’s mark and a short confetti effect. Ties show no awarded trophy. Reduced-motion settings disable animated confetti. The sample team selection cannot alter the existing controls demo on direct return to Play.

## Future reuse

`roundPresentation(snapshot)` in `round-presentation.mjs` derives a cue solely from a caller's state: explicit ready/countdown/go, playing with remaining time between zero and ten seconds, ended (with an explicit time-expiry reason), or results with an already finalized public scoreboard result. No cue is returned for normal play, unknown phases, or a paused game. The visual warning does not display a second number or clock. A winner is rendered only when one valid public winner identity is supplied; no winner is picked from scores or ties here.

The ten-second threshold is a presentation prototype choice, not the universal lifecycle configuration. The actual minigame lifecycle can decide when to show or dismiss a cue, and whether to use it for public or player-only screens. Render the warning in an available HUD-safe area, leaving the existing scoreboard timer visible. The graphics do not control gameplay.

## Validation

`node --test tests/*.test.mjs` verifies pure cue mapping, fail-closed winner display, tie handling, no duplicate clock, existing demo state preservation, and preview wiring. Test the real browser later at 1920×1080, 844×390, 667×375 and portrait phone size. In particular, inspect the trophy framing, readable text, control reachability and motion-reduction setting. CSS animation and WebGL presentation are not rendered-tested here.
