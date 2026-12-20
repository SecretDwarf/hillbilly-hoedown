# G03: Rabbit Hunt / Carrot Heist release evidence

- **Ticket:** G03-QA.05. **Canonical game:** G03.
- **Exact build tested:** `2118e5332583d2e75ae31fd7f838b6fb48978ea4`, clean private playtest checkout before this evidence-only file.
- **Environment:** Linux x86_64, Node v24.24.0, headless Chromium 158.0.8127.0, Puppeteer Core 26.3.0. Desktop keyboard at 1080×760; Chromium touch emulation at 570×320 in landscape.
- **Scope:** Tests used the served 3D game and real inputs, not a mocked result. Several browser checks advance only the page clock to make input repeatable. No physical phone, Windows browser, shared Wi-Fi or multiplayer claim. Showcase stays **Preview** in this build; G03-LINK.05 owns enabling Watch and Solo there.

| Ticket | Browser/device | Observed pass |
| --- | --- | --- |
| G03-QA.01 | Desktop Chromium, keyboard | Picked up and carried the carrot. A farmer interception forced a drop with no score; a separate run reached cover and banked one carrot, showing the genuine finish. |
| G03-QA.02 | Chromium, emulated landscape touch | All five touch targets were hittable. Two tags produced the loose-carrot cue. The player retrieved the same carrot twice and scored only on the final burrow deposit. |
| G03-QA.03 | Desktop Chromium, keyboard | Replay after a real finish opened a fresh round with full clock and no stale result or carry. Cancelling a separate live carry used the native Return link, restored the captured noticeboard station and left the save unchanged. |
| G03-QA.04 | Desktop Chromium, keyboard and real Watch | A scored bot Watch left the ranch save untouched. An eligible human deposit wrote exactly one result, returned to the captured noticeboard, and kept the same saved bytes and one visible result through two refreshes. |

The standalone Watch/Solo entry also verified two bot seats versus one human and one bot, Ready and Start, pause/resume, and cancellation. The seeded simulation checks reproduced a true bot deposit, an unscored timeout, and bot recovery without score injection.

## Reproduce

Check out the exact build above. Set `CHROMIUM_PATH` to the executable and `NODE_PATH` to the directory containing the Puppeteer Core package. In one terminal run:

```sh
PORT=8215 node tools/windows-playtest/server.mjs
```

In another terminal, with access to the local server (exclude loopback from any HTTP proxy), run:

```sh
RABBIT_HUNT_PLAYTEST_ORIGIN=http://127.0.0.1:8215 \
RABBIT_HUNT_HOME_TRIAL_ORIGIN=http://127.0.0.1:8215 \
node --test --test-concurrency=1 \
  tests/rabbit-hunt-playtest.test.mjs \
  tests/rabbit-hunt-home-result.test.mjs \
  tests/rabbit-hunt-watch-round.test.mjs
```

Focused result: 13 passed (six served Chromium cases and seven supporting checks), no skips or failures. Default suite: 596 passed, 31 opt-in cases skipped, no failures.

```sh
node --test tests/*.test.mjs tools/demo-roster/board.test.mjs \
  tools/goose-cam-lan/room.test.mjs dist/art-prototype/course-workshop/model.test.mjs
```
