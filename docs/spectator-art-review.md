# Goose Cam spectator art review

Based on the existing art preview from `prototype/spectator-art-pack`, brought forward onto the ranch and Buck the Hay branch. This page is an art review, not a live room or a second voting/scoreboard implementation.

## Preview

From repository root:

    py -m http.server 8000 --directory dist

Open `http://localhost:8000/art-prototype/spectator/`. Use Compare, TV view, or Phone view. Phone view has portrait and landscape sample surfaces. The actual party ballot is intentionally not duplicated here.

## Feed states

| Phase | Visible feeds |
|---|---|
| Private vote | Goose Cam only |
| Hidden round | Goose Cam only |
| Round break | Completed scores, Goose Cam, completed highlights title card |
| Finale | Supper Bell, completed scores, completed highlights title card |
| Unknown phase | Goose Cam only |

Scores and highlight cards have no values or footage in this art review. Do not send hidden choices, raw player state, or private vote data to the actual spectator client. The real shared scoreboard and voting implementation must remain the sole sources when connected. The preview allowlist is not a server-side authorization boundary. No free-text chat is provided.

## Laptop visual checklist (not yet run)

- 1920×1080 and 1280×720, TV view: headline, status, subtitle, and icons readable at distance; no clipping.
- 390×844, Phone view / Portrait: ballot placeholder and status fit; controls at least 44 CSS px.
- 844×390 and 667×375, Phone view / Landscape: public feed label readable and orientation controls usable.
- Switch across all four phases, trying every feed. During private vote or hidden round, only Goose Cam should be available.
- Verify the actual party voting layout separately once it exists on the integration branch; this page has no ballot choices.

## Automated checks

Run `node --test tests/*.test.mjs` from repository root. The art checks validate the allowlist, fail-closed behavior, retained pictograms, and absence of score numbers, form controls, or free-text fields. These are not rendered-browser checks.
