# Spectator presentation · Art Pack 12

> Historical snapshot. See [Shared television layout](tv-layout-art.md) for the current art and [Windows playtest](windows-playtest.md) for the live local room.
Open `/art-prototype/spectator/` when serving `dist`. The preview reuses the existing scoreboard cattle brands. `icons.svg` contains ten reusable symbols for Goose Cam, scoreboard, highlights, ballot, timer, privacy, ready, reconnect, supper bell, and watch. The TV feed states and phone examples use icons and labels rather than color alone.

| Phase | TV may show |
| --- | --- |
| Private ballot | Goose Cam only |
| Break | Scoreboard, Goose Cam, or a highlight title card |
| Finale | Supper-bell title card, confirmed scores, or highlights |

Palette and buttons are prototype art; sample standings are not game data. The spectator-first vote mechanics have a separate standalone demo. This preview does not run a network room, play footage, or implement device-orientation enforcement. The real TV endpoint should receive only the public model, not receive secrets and merely hide them with CSS. Same-Wi-Fi and invite-only internet tests remain pending before adding networked minigame footage.
