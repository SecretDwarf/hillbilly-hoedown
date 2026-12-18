# Shared television layout — spectator art pass

Extends the existing Goose Cam review instead of creating a new scoreboard, ballot, chat, or public feed. Static player camera samples use the same current walkable ranch geometry, team farmers and established lookouts. These are not live player streams or interactive split-screen.

## Preview
From the repository root:

    py -m http.server 8000 --directory dist

Open http://localhost:8000/art-prototype/spectator/. TV view is the default; Compare and Phone view remain available. Choose Players on this TV and toggle Other devices to compare layouts. Change phase to check the existing safe public feed selection.

| Local players | Local-only | Other devices present |
|---|---|---|
| 0 | Broadcast-only display | Broadcast-only display |
| 1 | Full screen | Player and broadcast side by side |
| 2 | Equal halves | Equal halves; dedicated broadcast display |
| 3 | Three equal quadrants, third centered | Three player quadrants + broadcast bottom right |
| 4 | Four equal quadrants | Four equal quadrants; dedicated broadcast display |

The two- and four-player cases are prototype presentation decisions: equal local pane areas take priority, so use Broadcast only on a second TV if a public display is wanted. The three-player local-only arrangement leaves the bottom margins neutral rather than showing a gratuitous feed. Player camera rendering uses one shared WebGL context and caches static raster previews for the matching pane aspect. The four sample camera positions are existing navigable ranch lookouts. Player labels use seat numbers as well as team-colored strips.

The public television surface is the original single screen. During voting and hidden rounds, only Goose Cam is selectable, including when the broadcast fills a quadrant. No private player state passes into publicFeed. The player art panes are intentionally static public ranch scenes, not actual private views. Actual future live local player surfaces must remain on their owning TV, never be captured and redistributed as public feed data. The existing policy is a preview allowlist, not a server-side privacy boundary.

## Verification
100 automated Node tests passed, including seven new tests for all display combinations, equal player areas, non-overlapping tile bounds, fail-closed feed policy, valid camera sample lookouts, and preservation of the single feed and phone preview. Inline module syntax checked, local HTTP delivery confirmed. The browser renderer, TV-distance legibility and phone-sized layout have not been visually tested; the Chromium launcher has no actual executable in this environment. The samples and UI are graphical planning only.
