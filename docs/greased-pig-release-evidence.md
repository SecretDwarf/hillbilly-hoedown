# G02 — Greased Pig release evidence

- **Ticket:** G02-QA.05. **Canonical game:** G02, Greased Pig.
- **Exact build tested:** `cfb41c359c7f50c0908c363f2a934f0fa6ffb0f1` (clean playtest checkout before this evidence-only change).
- **Test environment:** Linux x86_64; Node v24.24.0; headless Chromium 158.0.8127.0 via Puppeteer Core 26.3.0. Desktop keyboard at 1080×760; touch phone emulation at 570×320 in landscape.
- **Scope:** Local prototype with real game logic and real page input. No native phone, Windows browser, or same-Wi-Fi result is claimed. The normal directory remains **Preview** in this build; promotion is a separate ticket, G02-LINK.05.

## Browser observations

| Route and device | Verified behavior |
| --- | --- |
| Showcase to Preview, emulated landscape | The canonical card opens the actual 3D scenery, without offering a scored round. |
| WebGL Preview and opt-in Watch/Solo, desktop and emulated landscape | The Mud Pen Gate is visible at kickoff in both layouts. Watch uses two bot seats; Solo uses one human and one bot. |
| Solo, desktop keyboard and emulated landscape touch | Native input drove the chase and grab. An early grip genuinely slipped with no catch awarded; the same round recovered to a confirmed 1–0 human win. |
| My Ranch practice, desktop | A real finish and Replay produced a new round with a full clock. Active cancellation and Return restored the captured station without saving a practice result. |
| My Ranch recorded trial, desktop | A genuinely eligible catch wrote one result and returned to the captured station. Two refreshes retained one result and identical save bytes. A bot-only Watch, cancellation, duplicate terminal renders, and a fully completed replay did not add a save. |

The input harness fixes seeds and steps the page clock for repeatability. It does not inject final scores or substitute a mock result. The focused command passed all 18 checks: nine Chromium cases and nine supporting checks without a browser.

## Reproduce

From a clean checkout of the build SHA above, use Chromium 158.0.8127.0 at `/tmp/chromium` and Puppeteer Core 26.3.0 installed under `/tmp/hh-shot-browser`. Run the game server in a separate terminal:

```sh
PORT=8211 node tools/windows-playtest/server.mjs
```

Run the focused checks against that server (nine Chromium cases plus nine supporting checks):

```sh
env -u HTTP_PROXY -u HTTPS_PROXY -u ALL_PROXY -u NODE_USE_ENV_PROXY \
  NODE_PATH=/tmp/hh-shot-browser/node_modules \
  CHROMIUM_PATH=/tmp/chromium \
  GREASED_PIG_DESKTOP_ORIGIN=http://127.0.0.1:8211 \
  GREASED_PIG_NARROW_RECOVERY_ORIGIN=http://127.0.0.1:8211 \
  GREASED_PIG_LIFECYCLE_ORIGIN=http://127.0.0.1:8211 \
  GREASED_PIG_RECORDED_ORIGIN=http://127.0.0.1:8211 \
  GREASED_PIG_ISOLATION_ORIGIN=http://127.0.0.1:8211 \
  GREASED_PIG_OPENING_ORIGIN=http://127.0.0.1:8211 \
  GREASED_PIG_PLAYTEST_ORIGIN=http://127.0.0.1:8211 \
  RANCH_DIRECTORY_BROWSER_ORIGIN=http://127.0.0.1:8211 \
  node --test --test-concurrency=1 \
  tests/greased-pig-desktop-recovery.test.mjs \
  tests/greased-pig-opening.test.mjs \
  tests/greased-pig-playtest.test.mjs \
  tests/ranch-directory.test.mjs
```

Run the default suite separately: 542 passed, 17 opt-in cases skipped by default, no failures.

```sh
node --test tests/*.test.mjs tools/demo-roster/board.test.mjs tools/goose-cam-lan/room.test.mjs dist/art-prototype/course-workshop/model.test.mjs
```
