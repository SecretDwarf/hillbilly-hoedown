# Hillbilly Hoedown functional playtest queue — Dec 18
Work in 20–40 minute slices on dot/work-2026-12-18. Keep main, secrets, other checkouts, and deployments untouched.

- [x] Create the isolated Windows checkout from main and fast-forward to the consolidated playtest.
- [x] Baseline: 111 tests passed on Windows, including localhost launcher/room smoke.
- [x] Tractor Pull: one hold/release control, numerical grip range, and separate Advanced gears. 114 Windows checks pass, including finish, recovery, and manual gears.
- [x] Tractor Pull browser pass: reached 13.2 m with Space, verified on-screen Power in 844 x 390 landscape and Advanced help. Physical phone still untested.
- [x] Buck the Hay: guided two-wagon relay, alternating stack slots, dropped-bale recovery, and role swap. Completed both wagons and returned to the ranch in the Windows browser. Moving wagon stays separate.
- [x] Feed Store Run: persistent order and missing-sack receipt, recoverable wrong pickup/bay feedback. Verified order and timeout receipt in the Windows browser; partial and full deliveries pass automated tests.
- [x] Barn Painting: ranch practice defaults to a guided, untimed red/teal/gold pattern. Painted a panel and verified early return in-browser; all 18 panels and correction tested in code. Timed and Craftsmanship stay available.
- [x] Watermelon Ferry: the ranch launches Solo Practice by default, leaves race presets selectable, and distinguishes aboard from delivered. Browser verified 4/5 delivered and a return to the pond.
- [x] Pie Cookin': the bake shed starts with one guided peach pie, no overall deadline, and a stable Serve cue. Verified early exit, full bake and ranch return on the Windows browser. Timed presets remain selectable.
- [x] End-to-end: verified cancellation, both Hen Roundup turns, Granny recap, host share, separate-tab spectator vote, and score held back until the break. Windows ZIP and launcher verified; physical phone / real Wi-Fi remain pending.

- [x] Landscape usability sweep: verified Pie, Hay and Feed Store at 667 x 375 and 844 x 390 in the Windows browser. Full-screen practice offers Ranch; Feed Store shows the full order via Order & controls and pauses its clock there. Physical phone/Wi-Fi follow-up remains separate.

- [x] Unify all six ranch practice checkmarks. A served pie counts, an early exit does not, and the card survives a same-tab reload without altering the party score. Browser-verified on Windows.

Done means readable goals, usable keyboard/touch controls as supported, an honest result, and return without losing party progress. Run the Windows Node suite and diff/syntax checks before committing. Record skipped issues in BLOCKERS.md after three targeted attempts; never discard unrelated changes.

## Next integration: scored Buck the Hay

- [x] Build and test an isolated two-team relay scoring engine. Both teams get the same two wagons and 45-second turns. Only stacked bales count; faster time breaks a tie only when both teams fill both wagons. Cancelled matches award nothing. The 45-second limit needs playtest tuning.
- [x] Expose a separate Two-team scored relay in the Buck the Hay game browser. Verified Red-to-Blue handoff, a 1-2 finish, replay cancellation, and the 667 x 375 on-screen controls in the Windows browser. Guided practice and Moving wagon remain separate.
- [x] Added a same-device scored Hay round after Hen Roundup. Verified early return without scoring, completed Hay return, both results at Granny's supper, and one saved result after reload. Goose Cam can share both scores after the vote closes. Verified host share, spectator vote and the separate TV reveal in Windows browser tabs. API regression also checks duplicate and conflicting receipts.
- [x] Added a ranch guide to scored Buck the Hay. On Windows, selecting it set the wagon destination without moving the player; USE at the wagon opened scored mode. The separate practice shortcut still opened Guided relay.

- [x] Save the final Hay receipt as soon as both turns finish. Verified same-tab reload on the final score page, then Ranch return with one recorded result. Incomplete attempts remain unscored.

- [x] Fixed the silent standalone preview: a first movement key or thumbstick gesture now starts a movement game, rather than doing nothing. Windows browser verified standalone Feed Store keyboard, Barn Painting thumbstick, Greased Pig keyboard, and explicit Start for stationary Guided Hay. Ranch launch timing stays unchanged.

## Shared ranch integration
- [x] Same player seats launch Hen Roundup and Buck the Hay from the host ranch. Verified browser flow across both stations, role swap after wagon one, all 12 bales stacked, and both scores at Granny's supper.
- [ ] Verify updated ranch flow on two physical devices. Then connect Watermelon Ferry, Feed Store Run, Barn Painting, Tractor Pull and Pie Cookin' one at a time.