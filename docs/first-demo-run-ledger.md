# First full demo: 65-hour run ledger

Window: 2026-12-18 16:52 to 2026-12-21 09:52 Mountain.
Queue: [1,904 one-pass tickets](hillbilly-hoedown-full-demo-one-pass.txt).
Target: 30 accepted per hour, not an automatic pass rate. No edits to main or public deployment.

Statuses: claimed (owner and lease expiry), staged (partial ticket evidence or unintegrated candidate), accepted (integrated and verified), blocked (why and what unlocks it). A test or existing implementation can be adopted only with evidence for that exact pass line. Child and parent IDs are not both counted.

At each wake read this ledger and the current integration HEAD. Claim nonoverlapping unblocked work only. Use a short lease and exact paths. Read back GitHub blob SHA before updating; if another writer wins, re-read and only apply nonconflicting changes. No force push. Record evidence and preserve every prior entry. Stop new work at deadline; the final report reads the verified ledger, not estimates.

| Ticket | Status | Owner / lease until UTC | Candidate or integrated SHA | Evidence or blocker |
| --- | --- | --- | --- | --- |
| P01.01 | accepted | Harvey | 46af8f86 | `git merge-base --is-ancestor 84dcad4 HEAD` succeeded on clean cloud clone. |
| P01.02 | accepted | Harvey | 46af8f86 | Empty `git status --porcelain`; `git rev-parse HEAD` recorded 46af8f86befbed4b986c39f0cbc125fa954c3fdf. |
| P02.01 | accepted | Harvey | 46af8f86 | Node check found 44 ordered canonical IDs and 44 unique names in the parent book. Alias and directory checks are separate. |
| G24-LINK.03 | staged | Harvey | 23eae15 | Guided receipt is browser-verified and integrated. Full official gate needs G24-LINK.02, G24-RULE.03 and R12. |
| R09.03 | accepted | Harvey | e3d3556ad8d48febca490c416c730649f7890d03 | The actual unloaded count reaches the ranch. Onboard cargo cannot create a prop; see the manual pass below. |
| P02.02 | accepted | Harvey | 23eae15 | Alias fixture maps Rabbit Hunt and Carrot Heist to one G03. |
| P02.03 | accepted | Harvey | 23eae15 | Roster validation rejects duplicate, extra and substituted pilot rows. |
| P05.01 | accepted | Harvey | 23eae15 | Tested rejects incomplete Gnn-QA.05 release evidence. |
| P05.02 | accepted | Harvey | 23eae15 | Board initializes and preserves exactly 44 canonical rows. |
| P05.03 | accepted | Harvey | 23eae15 | Blocked rows expose checked prerequisite ticket and reason. |
| P03.01 | accepted | Harvey | 23eae15 | Ownership check covers launcher, ranch routing, home state and scoring. |
| P03.02 | accepted | Harvey | 23eae15 | Canonical per-game paths isolate map, rules, art, camera and entry lanes. |
| P03.03 | accepted | Harvey | 23eae15 | Overlapping active paths route to integration; separate paths do not conflict. |
| P04.01 | accepted | Harvey | 23eae15 | Handoff validator requires existing full base SHA and separate candidate branch. |
| P04.02 | accepted | Harvey | 23eae15 | Handoff validator requires explicit stop condition and rejects path spill. |
| P07.01 | accepted | Harvey | 23eae15 | Real ferry test and 850×475 browser: two aboard, zero delivered until explicit unload. |
| P07.02 | accepted | Harvey | 23eae15 | Tests prove actual steer/rock response and one recovery from shared cargo state. |
| P07.03 | accepted | Harvey | 23eae15 | Receipt boundary documented and verified independently; home and venue remain separate. |

### 2026-12-19 00:00 UTC wake

13 newly accepted; 16 total accepted, 2 staged. Verification: `node --test tests/*.test.mjs tools/demo-roster/board.test.mjs tools/goose-cam-lan/room.test.mjs dist/art-prototype/course-workshop/model.test.mjs` passed 223/223 on the combined code. Real browser at 850×475: Home → guided ferry → two actual melons unloaded → Home trace persists on reload, no land; second browser tab verified exit/Back cannot save. Physical phones not checked. All changed remote blobs match tested local tree. Next: preview gating (P06), adopt and prove existing egg/hay prerequisites (R09.01–.02), and begin expanding G24's full game and first reusable venue family.

### Manual pass — P06.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| P06.01 | accepted | Harvey | 0e538bf | Actual Showcase at 1200×800 and 850×475: Pond shows Preview, can be walked to, and does not open a round. Hen and Hay still show Play. All 223 automated tests passed; no physical phone check. |

17 total accepted, two staged. Scheduled sprint stays off. P06.02 (reward-write guard for previews) remains separate.

### Manual pass — P06.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| P06.02 | accepted | Harvey | 01ba8ec | Existing guard verified: browser (850×475) followed My Ranch → Creek map → practice, delivered two actual melons, returned and reloaded with no saved ranch reward. New regression asserts zero writes and an existing save unchanged. Combined suite: 224/224. |

18 total accepted, two staged. Scheduled work remains off.

### Manual Watermelon Ferry slice

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G24-INPUT.01 | staged | Harvey | b89e1b9 | Guided Solo now has one recoverable farmhand pass. The 850×475 browser verified flight, unscored recovery, normal loading, and genuine far-bank save. All 225 checks passed. Full ticket sign-off still needs recorded G24-MAP.02 and T01; Watch and LAN are separate. |

The local two-physical-device Verify item remains open by Jacob’s instruction. Scheduled work remains off.

### Manual pass — P08.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| P08.01 | accepted | Harvey | 8794fff | Windows: `node --test tests/demo-districts.test.mjs` 1/1, all 44 canonical route IDs and titles retained exactly once across nine districts. No runtime routes changed. |

19 accepted, three staged. Scheduled work remains off.

### Manual pass — P08.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| P08.02 | accepted | Harvey | 8a0646e | Windows district/asset tests 3/3. Nine named art packages match nine districts. The art-only handoff CLI accepted its own scenery and rejected Ferry rules, other packages and executable files. No runtime or assets changed. |

20 accepted, three staged. Scheduled work remains off.

### Manual pass — P09.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| P09.01 | accepted | Harvey | 0b8627e | Windows unit tests 3/3 and live Git range checks passed. Verified descendant and exact allowed files; rejected a missing allowed path and reversed ancestry. No candidate applied; P09.02 remains separate. |

21 accepted, three staged. Scheduled work remains off.

### Manual pass — P09.02

| Ticket | Status | Owner | Candidate or integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| P09.02 | accepted | Harvey | 8a0646e | Windows local candidate dot/p0902-asset-candidate fast-forwarded from 9353fa2 to 8a0646e. Before/after verifier found only the two approved asset package files. Working checkout and main refs stayed unchanged; candidate not pushed or deployed. |

22 accepted, three staged. Scheduled work remains off.

### Manual pass — P09.03

| Ticket | Status | Owner | Candidate or integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| P09.03 | accepted | Harvey | 8a0646e | Exact P09.02 candidate in detached Windows checkout: combined suite 228/228, including launcher, local HTTP seats and return, spectator privacy and reconnect, and asset boundaries. No physical Wi-Fi tested or new candidate applied. |

23 accepted, three staged. Scheduled work remains off.

### Manual pass — P10.01

| Ticket | Status | Owner | Tested SHA | Evidence |
| --- | --- | --- | --- | --- |
| P10.01 | accepted | Harvey | 8a0646e | Exact [Windows PowerShell replay](first-demo-windows-smoke-replay.md) recorded at 5d704f0. Fresh detached replay on Node v26.13.0 returned 228/228. |

24 accepted, three staged. Scheduled work remains off.

### Manual pass — P10.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| P10.02 | accepted | Harvey | 3ee1c06 | Windows status-record tests 2/2. Changed docs/first-demo-windows-smoke-status.json and tests/demo-smoke-status.test.mjs. Verified automatic and localhost passes do not imply browser or physical Wi-Fi coverage. |

25 accepted, three staged. Scheduled work remains off.

### Manual pass — H01.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H01.01 | accepted | Harvey | fdd948e | Fresh My Ranch and reload showed exactly one square in Windows Chrome at 1200×800 and 850×475 on runtime 0a31ef6; no claims available, no save write. Starter-square regression passed on both local working tree and playtest candidate. No gameplay changed. |

26 accepted, three staged. Scheduled work remains off.

### Manual pass — H01.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H01.02 | accepted | Harvey | a6abe9f | Windows Chrome 1200×800 and 850×475 kept both coordinates stable and opened the correct porch and barn panels after reload. Three focused tests passed, including pre/post-reload overlap rejection with supplied protected zones. Full editor wiring stays separate. |

27 accepted, three staged. Scheduled work remains off.

### Manual pass — H01.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H01.03 | accepted | Harvey | 07df4af | Windows Chrome 1200×800 and 850×475: actual keyboard walk Porch → Barn → held against west yard edge → Porch; both E interactions worked. SHA f9d22bb for gameplay, committed smoke script above. No runtime or physical Wi-Fi changes. |

28 accepted, three staged. Scheduled work remains off.

### Manual pass — H02.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H02.01 | accepted | Harvey | b44fb2a | Windows Chrome 1200×800 and 850×475 verified one visible first-job line on fresh arrival and no hint on a completed Hen save. Three focused tests passed. Job link remains H02.02. |

29 accepted, three staged. Scheduled work remains off.

### Manual pass — H02.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H02.02 | accepted | Harvey | 833b1cd | Windows Chrome 1200×800 and 850×475: launched the first job with Enter, got Hen Roundup Ready, and started a round with live Catch controls. No early reward; seven home route/trip checks passed. |

30 accepted, three staged. Scheduled work remains off.

### Manual pass — H03.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H03.01 | accepted | Harvey | 3394641 | Separate Materials Chest appears near the barn. Browser focus did not open any dialog; Enter (desktop Chrome) and emulated tap (landscape Chrome) opened Materials only. Three focused tests passed. |

31 accepted, three staged. Scheduled work remains off.

### Manual pass — H03.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H03.02 | accepted | Harvey | a3c76b9 | Windows Chrome keyboard and emulated touch: separate barn Wardrobe opens without saving, explicit Pond choice is read back in Showcase, and Materials leaves it alone. Eight focused tests passed. Home actor rendering and Settings remain separate. |

32 accepted, three staged. Scheduled work remains off.

### Manual pass — H03.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H03.03 | accepted | Harvey | bcc435a | Windows Chrome keyboard and landscape emulated touch opened exactly the shared header Settings & access panel from the separate barn control. Escape closed it; eight focused tests passed. |

33 accepted, three staged. Scheduled work remains off.

### Manual pass — H04.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H04.01 | accepted | Harvey | ee7fbba | Windows Chrome 1200×800 and 850×475: Tab from the non-play Showcase menu reached Settings & access, Enter opened the same ranch dialog, Escape restored focus, and no round or save was initiated. Four focused tests passed. |

34 accepted, three staged. Scheduled work remains off.

### Manual pass - H04.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H04.02 | accepted | Harvey | 837df9d4f90b0b53957324a3012e102f03009488 | Windows Chrome 1200x800 and 850x475: still camera choice survives menu reopening and reload, is shared with ranch Settings, and off persists too. Six focused tests passed. |

35 accepted, three staged. Scheduled work remains off.

### Manual pass - H05.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H05.01 | accepted | Harvey | 260085b64b2469a57917caa6f5370ebda90391e4 | Windows Chrome 1200x800 and 850x475: all 44 canonical rows render as non-launchable Preview entries. Clicking Watermelon Ferry and pressing Enter stayed in the ranch. Existing pilot stops remained separate. 13 focused tests passed. |

36 accepted, three staged. Scheduled work remains off.

### Manual pass - H05.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H05.02 | accepted | Harvey | 4120acc3f0d9c7211e7ef8f8a63e06a43447ce10 | Windows Chrome 1200x800 opened live Watch Hen Roundup; 850x475 opened live Watch Buck the Hay. No human controls appeared. Pond stayed Preview without Watch, and no canonical Preview row was promoted. 10 focused tests passed. |

37 accepted, three staged. Scheduled work remains off.

### Manual pass - H05.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H05.03 | accepted | Harvey | e38f5be7894a119638aec520aee9aca1cada8486 | Windows Chrome: desktop keyboard Play opened Hen Roundup and caught a hen; landscape emulated touch Play opened Buck the Hay and accepted a toss. Both followed Ready and Start round. Pond stayed Preview, Watch controls remained present, and 10 focused tests passed. |

38 accepted, three staged. Scheduled work remains off.

### Manual pass - H06.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H06.01 | accepted | Harvey | e8da6fcf99fa6a8c6656f450dc78f704afcb5919 | Eleven focused Windows Node tests passed. The trip planner recognizes the four authored IDs, refuses unknown IDs even if supplied as connected, and leaves parked Creek closed to official travel. Arrival and return anchors are unchanged. |

39 accepted, three staged. Scheduled work remains off.

### Manual pass - H06.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H06.02 | accepted | Harvey | fe9dd740880cfbfd44e7a95a7222370e29d2aadf | Twelve focused Node tests passed, including crossed targets and walkable distinct starts. Actual Windows Chrome from My Ranch landed at Hen House (1200x800) and Hay Wagon (850x475), confirmed after leaving Ready for the ranch. No return anchor changes. |

40 accepted, three staged. Scheduled work remains off.

### Manual pass - H06.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H06.03 | accepted | Harvey | 50d800d067a76468e720f8ef7f185567d600cfe5 | Fifteen focused Windows Node tests passed. Landscape Chrome verified Hay Station Back to the Hay Wagon and the result return to the My Ranch noticeboard. The fixed road approach loaded and a station ID supplied as a home anchor was rejected. Live clock accelerated for return verification; departure capture not included. |

41 accepted, three staged. Scheduled work remains off.

### Manual pass - H07.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H07.01 | accepted | Harvey | 7a8427d333844bd072e92af0ba065384dedfa6c6 | Thirteen focused Node tests passed. Windows Chrome at 1200x800 and 850x475 walked away from the starting spot, then activated each My Ranch trip link twice in the same turn. Hen and Hay each stored the moved pose exactly once in the same tab, with a matching departure ID. No restore or Creek changes. |

42 accepted, three staged. Scheduled work remains off.

### Manual pass - H07.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H07.02 | accepted | Harvey | cc92ea81447fa4e234682875f1da58396214ed43 | Sixteen focused Node tests passed. Windows Chrome at 850x475 verified the timed Hay result return restored exact x/y/heading, then consumed the marker. A new trip taken without movement captured exactly the same pose. The browser clock was accelerated; cancellation remains separate. |

43 accepted, three staged. Scheduled work remains off.

### Manual pass - H07.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H07.03 | accepted | Harvey | 10c0a4ca77edf61e97a9771b092c626b97976502 | Eighteen focused Node tests passed. Windows Chrome desktop cancelled Hen Roundup after a catch; phone-landscape cancelled Hay from Ready. Both restored exact x/y/heading, consumed the marker once, and left the reward store unchanged. |

44 accepted, three staged. Scheduled work remains off.

### Manual pass - H08.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H08.01 | accepted | Harvey | dbfd08f67a9064ae3ae396b46e20e218502693aa | 252 Node tests passed. Windows Chrome 850x475: keyboard-claimed a fixture-earned square, then saved/reset builder layout and reloaded. The ownership record and displayed two squares survived unchanged. Prior claims remain readable; normalization deferred. Existing pointer overlap between west/east claim buttons surfaced and was not changed in this storage ticket. |

45 accepted, three staged. Scheduled work remains off.

### Manual pass - H08.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H08.02 | accepted | Harvey | 39da62c46181634616fe8b867517dd65b7a01789 | 257 Node tests passed, including V1-V3, split same-side claims, failed writes, and idempotence. Windows Chrome on a V1 fixture: exactly one import over three loads, two squares remained, and original save bytes stayed intact. No changes to layout controls. |

46 accepted, three staged. Scheduled work remains off.

### Manual pass - H08.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H08.03 | accepted | Harvey | 5184bb67d62d0631457736af654fb81ddb769a86 | 259 Windows Node tests passed. New shared-backend regression verified each model only writes its own key, both reload, layout reset preserves accepted mastery and land, and corruption of either key does not overwrite the other. Existing save code already met the contract; no new UI wiring. |

47 accepted, three staged. Scheduled work remains off.

### Manual pass - R01.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R01.01 | accepted | Harvey | cd236ecc2a71693422f133c81806c5edbed378f2 | Twelve focused Windows Node tests passed. The Showcase start/replay path never reused a round ID even when the source repeated, and cancellation did not release an issued ID. The H09.01 pilot still passed; H09.01 itself remains blocked by the remaining round-result requirements. |

48 accepted, three staged. Scheduled work remains off.

### Manual pass - R01.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R01.02 | accepted | Harvey | d5eab1967b4b9037c0699cb8ad96ee91e2ad779c | 24 focused Windows Node tests passed. Hen and Hay callbacks carry their activity and configured human seat, including null for Watch. Crossed activities, wrong seats, and wrong party/round IDs fail the live matcher. Existing callback score payloads are unchanged. H09.01 remains blocked by R02 and R04. |

49 accepted, three staged. Scheduled work remains off.

### Manual pass - R02.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R02.01 | accepted | Harvey | 13025b23e059b8cd8937dcb1c6244b9a45422e20 | 26 focused Windows Node tests passed. The Showcase terminal boundary admits only completed, timeout, or cancelled. Real Hay simulations reached distinct completion and timeout results; cancellation returned to the ranch without a reward callback. H09.01 remains blocked by outstanding R02 and R04 tickets. |

50 accepted, three staged. Scheduled work remains off.

### Manual pass - R02.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R02.02 | accepted | Harvey | e652122fcb4fd79a987207d0a4f902ff3212e96c | Full Windows Node suite passed. Real Hay completion and timeout callbacks were each delivered twice with the same IDs but conflicting scores. The first result and record count stayed unchanged, and the solo completion hook ran once. H09.01 remains open. |

51 accepted, three staged. Scheduled work remains off.

### Manual pass - R02.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R02.03 | accepted | Harvey | 5f7655dda4ed1eaabdabca99d33097b3fc716514 | 269 Windows Node tests passed. A delayed result from a real completed Hay round, with the same party/activity/seat, left its replay playing with scores and proof count unchanged. The replay's own result completed normally. No gameplay code changed. H09.01 still needs R03 and R04. |

52 accepted, three staged. Scheduled work remains off.

### Manual pass - R03.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R03.01 | accepted | Harvey | 74b79c6452dea2625a6cc7217101473d5ce7de36 | 271 Windows Node tests passed. Showcase reads actual simulator action ownership before attaching human evidence. Bot hen catches did not count toward an idle player's proof; a real catch did. A farmhand bale stack was not credited to the person who tossed it. Source classification and confirmed counts remain separate. |

53 accepted, three staged. Scheduled work remains off.

### Manual pass - R03.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R03.02 | accepted | Harvey | b727fecab209e5810bcce9be59521f4324dde811 | 273 Windows Node tests passed. A matching pending My Ranch departure labels its first round official. Direct links, completed or cancelled departures, custom play and replay do not award official land. Existing save data and Creek handling are unchanged. |

54 accepted, three staged. Scheduled work remains off.

### Manual pass - R03.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R03.03 | accepted | Harvey | d3d6de69f8477d80e37fdd2ca1ad02fc786881c4 | 275 Windows Node tests passed. A decorative catch after a miss could not increase the completion count or write a reward. Real simulator outcomes recorded six human tosses and six human stacks, including the final stack, despite altered presentation fields. |

55 accepted, three staged. Scheduled work remains off.

### Manual pass - R04.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R04.01 | accepted | Harvey | 6468145a98075f48fe54ceb87513d6c05b7a47a2 | 277 Windows Node tests passed. Completed bot-only Hen and Hay rounds produced real scoreboard results without emitting Solo reward callbacks or changing saved ranch progress or ownership. The persistence guard also rejected Watch results before any reads or writes. No gameplay change. |

56 accepted, three staged. Scheduled work remains off.

### Manual pass - R04.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R04.02 | accepted | Harvey | 101e863d7737bd84b9e5688160aa4489a1c3dc91 | 279 Windows Node tests passed. The harness supplied farmhand control to a reserved Solo seat with real Hen and Hay drivers. Full results had zero human counts, were ineligible for rewards, and made no save writes. No live auto-takeover feature was added. |

57 accepted, three staged. Scheduled work remains off.

### Manual pass - R04.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R04.03 | accepted | Harvey | 19316b8753d77ace8f69d864e37683517bf88bf7 | 281 Windows Node tests passed. Cancelling after a real human hen catch or a human second-wagon stack emitted no reward callback. Forwarding either cancellation to the save boundary did not even read or migrate the prior save. H09.01 prerequisites are now complete. |

58 accepted, three staged. Scheduled work remains off.

### Manual pass - H09.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H09.01 | accepted | Harvey | 752fd1b3b9d6a5acb5ba6c9af7aa79c9e1fadee6 | 282 Windows Node tests passed, including real official Hen and Hay simulations from matching departures. Windows Chrome loopback playthrough from My Ranch through Hen House and back showed one unclaimed square and one starter square after a real catch and normal completion. No land was placed automatically. No gameplay code changed. |

59 accepted, three staged. Scheduled work remains off.

### Manual pass - H09.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H09.02 | accepted | Harvey | 16862c61506fd6cc1f68f332e4f8eefe2a248948 | 284 Windows Node tests passed. Fresh and expanded ranch saves retained one pending claim without an ownership write over two reloads. Windows Chrome showed one starter square after both reloads; explicit Claim button activation then added the porch-side square. DOM activation verified the handler, not pointer or keyboard targeting. No gameplay change. |

60 accepted, three staged. Scheduled work remains off.

### Manual pass - H09.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H09.03 | accepted | Harvey | c4283e035c02545a8db00399a972a25b4e9418e7 | 285 Windows Node tests passed. A qualifying simulator receipt created one pending claim; duplicate receipts and ineligible requests added no writes. Windows Chrome kept one pending after a duplicate receipt and placed only one square despite three DOM button activations. No gameplay code changed. |

61 accepted, three staged. Scheduled work remains off.

### Manual pass - H11.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H11.01 | accepted | Harvey | cd62320dc73fa2c9488a7120256d7f1974d867ef | 287 Windows Node tests passed. A skipped, occupied, off-row or malformed plot does not spend the pending claim or write ownership. Adjacent tiles work at the starter and extended edges. The existing east/west buttons and side-based save format stay compatible. H10.01 still needs H11.02. |

62 accepted, three staged. Scheduled work remains off.

### Manual pass - H11.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H11.02 | accepted | Harvey | c060c2c36937a2a932275d2fb1bc8b30eebc8984 | 289 Windows Node tests passed. Authored movement and builder validation share the ranch crossing geometry. Placement, rotation and reload reject obstructing overlays. In Windows Chrome, the builder model rejected a coop on the east seam and the player walked across that seam. Builder UI remains out of scope. H10.01 is now ready. |

63 accepted, three staged. Scheduled work remains off.

### Manual pass - H10.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H10.01 | accepted | Harvey | 93eff9559f9aff13f622548b8beff126ab1af93d | 291 Windows Node tests passed. My Ranch shows no choices without pending credit. With credit, it uses actual outer-edge coordinates. Windows Chrome verified starter choices at -1/+1 and choices at -1/+2 after one east expansion, without placing a second tile. Hover/focus preview remains separate. |

64 accepted, three staged. Scheduled work remains off.

### Manual pass - H10.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H10.02 | accepted | Harvey | 309abab0e2ec78b410d25a6cb47acf1f9422cfce | 293 Windows Node tests passed. Landscape Windows Chrome pointer hit each claim button separately; hover and focus selected and cleared the correct preview. Both browser stores and the land ledger remained byte-for-byte unchanged. Claim controls no longer overlapped in this check. No claim confirmation change. |

65 accepted, three staged. Scheduled work remains off.

### Manual pass - H10.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H10.03 | accepted | Harvey | b28a2bc80017fc9f71a9caa1657537854bbee307 | 295 Windows Node tests passed. A successful confirmation writes one ownership record and updates boundary and pending count together; a denied save changes neither. Landscape Chrome pointer confirmation dropped pending from two to one, moved the next east option to the new edge, and allowed walking onto the newly owned square. Existing gameplay needed no change. |

66 accepted, three staged. Scheduled work remains off.

### Manual pass - H12.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H12.01 | accepted | Harvey | ca3b0b22fb64fe8c4e455634b380327257c532d4 | 296 Windows Node tests passed. A real official Hay result delivered twice produced one recorded result, one reward write, and one return-pose restoration. After claiming the square against reopened storage, a late copy of the receipt made no additional write and left zero pending claims. No gameplay changes. |

67 accepted, three staged. Scheduled work remains off.

### Manual pass - H12.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H12.02 | accepted | Harvey | 417e912a34710c252f09f281e1505db12f789877 | 297 Windows Node tests passed. Cancelling an official Hay trip after seven stacks restored the departure pose once and retained the earlier Hen reward without recording Hay completion. Windows Chrome also paused and left an official Hen trip after a real catch; the departure pose was restored and the ranch save was unchanged. No gameplay code change. |

68 accepted, three staged. Scheduled work remains off.

### Manual pass - H12.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H12.03 | accepted | Harvey | 2cfcb0b9770c7e4296e4168afd61453c4e344e7c | 300 Windows Node tests passed. Legacy v1, v2 and v3 saves retained older rewards and ownership after a new Hay reward and land confirmation. Reopening twice caused no extra writes and preserved the separate layout. Windows Chrome reloaded the legacy west claim and new east claim with both rewards intact. No gameplay code change. |

69 accepted, three staged. Scheduled work remains off.

### Manual pass - H12.04

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| H12.04 | accepted | Harvey | 641dcecc3aacde629d5b4b5b44d9f510956e7f53 | 303 Windows Node tests passed. Denied or silently discarded storage writes did not report a saved reward, consume pending land, or change previous saves. Windows Chrome displayed a failure rather than a success when a claim write was blocked; when both storage APIs were unavailable, the ranch and Settings still loaded. No gameplay code change. |

70 accepted, three staged. Scheduled work remains off.

### Manual pass - R05.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R05.01 | accepted | Harvey | caae93772a8ae9a41090b1e215a7d8e7983d9ff7 | 304 Windows Node tests passed. Identical player movement displaced a hen in catch range in two real simulator runs. Movement alone emitted zero personal catches; adding a successful catch emitted exactly one. Farmhand scores did not become player evidence. No gameplay code change. |

71 accepted, three staged. Scheduled work remains off.

### Manual pass - R05.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R05.02 | accepted | Harvey | 921b106bab045e276dc73f62433c67d9b1b29bf4 | 306 Windows Node tests passed. Official valid Hen completion now saves a single proof via the existing mastery store. Windows Chrome caught a hen and left an official trip without saving mastery, then completed a fresh official trip and saved exactly one proof. Practice and incomplete results are rejected. No editor unlock changes. |

72 accepted, three staged. Scheduled work remains off.

### Manual pass - R06.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R06.01 | accepted | Harvey | 1fde69d9cdcfffd459ea50f819feedd14561869d | 308 Windows Node tests passed. Both human-seat configurations produced frozen toss evidence only on a real human launch; farmhand tosses and bot-only runs produced none. Solo receipts carry the first token for the active round and a replay starts without it. No stack token or mastery unlock was added. |

73 accepted, three staged. Scheduled work remains off.

### Manual pass - R06.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R06.02 | accepted | Harvey | 931075d7f570c2f19c9075d5b8855c0801b56927 | 310 Windows Node tests passed. Catching and carrying a bale did not generate stack evidence, including on a timed-out receipt. Seating a bale generated a human token with the actual round, wagon, seat and slot. Farmhand stacks generated no human token. Pairing toss and stack for mastery remains separate. |

74 accepted, three staged. Scheduled work remains off.

### Manual pass - R06.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R06.03 | accepted | Harvey | f67ef55972dd5b7d55629f0f4761f8ac5568b20e | 311 Windows Node tests passed. One completed official relay must contain a human toss and seated stack from the same party, round and seat, on opposite wagons. Different rounds, cancelled or timed-out rounds, and a catch without placement were rejected. Windows Chrome completed 12 of 12 bales via the real controls and saved one matching Hay proof. Editor gating was not changed. |

75 accepted, three staged. Scheduled work remains off.

### Manual pass - R07.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R07.01 | accepted | Harvey | 5e82352ca79515a7221ebf8abbf7fa75a1374662 | 313 Windows Node tests passed. The approach assist produces only steering, yields to manual movement, and does not run on a bot's turn. Landscape Windows Chrome used Approach a hen to reach catch range with zero catches; activating Catch then advanced the tally to one. |

76 accepted, three staged. Scheduled work remains off.

### Manual pass - R07.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R07.02 | accepted | Harvey | 28f4def9d5e36eb7b559be2b8befc08fefa7e19f | All 314 Windows Node tests passed. Two real official Solo simulations lost to the farmhand. A human catch earned Hen mastery; a loss without a human catch did not. Production gameplay and placement were unchanged. |

77 accepted, three staged. Scheduled work remains off.

### Manual pass - R08.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R08.01 | accepted | Harvey | af13e3550f685aa7e973233b8120be7d206ffe0d | All 315 Windows Node tests passed. Reloaded mastery evidence suggested only the first missing proof, either proof could be completed first, and neither was suggested once both were saved. Windows Chrome completed official Hen Roundup, returned to My Ranch, verified only Hay was suggested and opened the official Hay trip. Editor access was unchanged. |

78 accepted, three staged. Scheduled work remains off.

### Manual pass - R08.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R08.02 | accepted | Harvey | 926d387326452151b98c1d742051f07988352a31 | All 316 Windows Node tests passed. Locked and single-proof profiles cannot open the Builder panel. Windows Chrome started official Hen Roundup and caught a hen while Builder was locked. With both validated test proofs the read-only Builder panel opened, with no layout write and no change to Course Workshop. Editing controls are separate. |

79 accepted, three staged. Scheduled work remains off.

### Manual pass - R08.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R08.03 | accepted | Harvey | 6204a09afdfbc0622c06b3d1e8527bdba5ef1dc8 | All 317 Windows Node tests passed. Windows Chrome showed Builder open with both mastery proofs, but Workshop remained locked with no sample and with a custom finish; a valid official sample fixture unlocked it. The real Slalom receipt writer remains E07.01; no editor controls or rollout changed. |

80 accepted, three staged. Scheduled work remains off.

### Manual pass - R10.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R10.01 | accepted | Harvey | 982ae842480efa552ea0fe87866cb6fe081ab7a9 | All 318 Windows Node tests passed. Every vertex of the maximum-size egg, hay and melon displays fit distinct reserved spots outside the painted path and movement lane. Windows Chrome at 850x475 loaded all rewards from a test fixture and walked from the porch to the barn chests. R10.02 collision suggestions and R09.01 reward attribution remain separate. |

81 accepted, three staged. Scheduled work remains off.

### Manual pass - R10.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R10.02 | accepted | Harvey | 703b8fddf4598710b25f5090ab8c87af75f949cd | All 319 Windows Node tests passed. Chrome loaded a saved coop on the hay anchor, kept all twelve bales earned, suggested a clear alternate spot, and preserved the exact layout and reward records. |

82 accepted, three staged. Scheduled work remains off.

### Manual pass - R09.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R09.01 | accepted | Harvey | 5fc43986b774abc1df12c6a56e358203d151f7b0 | All 320 Windows Node tests passed. Zero human catches yielded no egg regardless of team scores. Windows Chrome confirmed two real catches produced exactly two eggs after returning and reloading, with no award before finish and one land claim. |

83 accepted, three staged. Scheduled work remains off.

### Manual pass - R09.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R09.02 | accepted | Harvey | 02f4896767231ef03be3c2b84efcaf1b7f94a50b | All 321 Windows Node tests passed. A real relay timing out at seven stacked bales with an eighth still held showed seven reward props and no land claim. Windows Chrome timed out at 7 of 12 and displayed seven bales after return and reload. No gameplay changes were needed. |

84 accepted, three staged. Scheduled work remains off.

### Manual pass - R09.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R09.03 | accepted | Harvey | e3d3556ad8d48febca490c416c730649f7890d03 | All 321 Windows Node tests passed. Docked cargo created no save or prop; the accepted unload generated two distinct props and fit the reserved anchor. Chrome verified boarding, the guided crossing, zero saved while docked, then two delivered melons after unload, return and reload. |

85 accepted, two staged. Scheduled work remains off.

### Manual pass - R11.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R11.01 | accepted | Harvey | 2bbfac73b41cac73a791d66f0b390e1e48f7ea7e | All 322 Windows Node tests passed. Duplicate receipts and fresh qualifying replays of the same game generated no further land. A receipt already used for Hen could not also grant Hay land; a unique qualified Hay run still could. Chrome replayed official Hen after claiming a plot and confirmed unchanged saved land and no pending claim. |

86 accepted, two staged. Scheduled work remains off.

### Manual pass - R11.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R11.02 | accepted | Harvey | de019bcaccb575fd169aee9c235c065ff37c1dd3 | All 323 Windows Node tests passed. Chrome at 850x475 distinguished partial 11 bales, legacy unverified 12 bales, and a verified two-wagon completion. Only the last showed a completed load and land claim. Inconsistent terminal counts are rejected and legacy tally bytes are preserved. |

87 accepted, two staged. Scheduled work remains off.

### Manual pass - R12.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R12.01 | accepted | Harvey | 48299c3712697dda17f2f241c03f2441c61ef98f | All 324 Windows Node tests passed. A same-tab Ranch Slalom trial records the actual cleared gate count once; practice, idle finish and incomplete runs do not. Chrome finished an active trial and showed 1 of 5 gates cleared in My Ranch without a prop, land claim, or Course Workshop qualification. |

88 accepted, two staged. Scheduled work remains off.

### Manual pass - R12.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| R12.02 | accepted | Harvey | 5e2f6e4b5384076311aafdcd92a48e3f1280386b | All 325 Windows Node tests passed. An actual Chrome Slalom finish stayed as one ledger entry after two uncached reloads, with unchanged save bytes and no reward prop or land claim. Regression also restored the saved result in a fresh game session without needing other ranch data. |

89 accepted, two staged. Scheduled work remains off.

### Manual pass - T01.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T01.01 | accepted | Harvey | ac6c110729a06321e311a6d0723233a544017a3e | All 327 Windows Node tests passed. Pure range/readiness checks require a usable target inside authored boundaries. Chrome at 850x475 showed only Granny highlighted at the porch, neither target in the gap, and only the barn in range. E opened the Barn chests; distant signs retain keyboard navigation. |

90 accepted, two staged. Scheduled work remains off.

### Manual pass - T01.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T01.02 | accepted | Harvey | 77d2c0de58589bdea22b208019cd54f4ea74f3c2 | All 328 Windows Node tests passed. In landscape Chrome, E between the buildings said to move closer, and E in an open panel said to close it first. Neither invalid press changed panels; approaching the barn restored readiness and E opened its chests. |

91 accepted, two staged. Scheduled work remains off.

### Manual pass - T01.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T01.03 | accepted | Harvey | f3f996f5c1834a94a0c1a4914a2c44d7d73f6ca2 | All 329 Windows Node tests passed. Feedback reads the simulator-resolved human catch or miss, not a mere press or a bot action. Landscape Chrome showed a missed E press at zero hens, no success during assisted movement, and a success cue only after the count reached one. |

92 accepted, two staged. Scheduled work remains off.

### Manual pass - T02.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T02.01 | accepted | Harvey | bddf07da99e6147495238767e28aa6d8aabf293e | All 331 Windows Node tests passed. One shared action registry supplies keyboard hints and touch button labels for the starter Ranch, Hen Roundup and Hay relay. Desktop and landscape touch-emulated Chrome confirmed matching Talk, Catch, Catch now and Toss; unit coverage checks Hay phase names including recovery, stack and swap. |

93 accepted, two staged. Scheduled work remains off.

### Manual pass - T02.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T02.02 | accepted | Harvey | 65e920e0a1173593a37ce1e7dc6f10bd2248c326 | All 333 Windows Node tests passed. Hen and Hay cues read resolved human engine outcomes through the shared action path. Chrome keyboard E and emulated touch taps produced identical Hen miss and catch messages and tallies; a Hay tap showed the engine Toss response. Tests verified early Hay rejection, later Catch success, and no player cues from farmhand actions. |

94 accepted, two staged. Scheduled work remains off.

### Manual pass - T03.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T03.01 | accepted | Harvey | 23fe3a9b9dd93957920c52e2a38e827cf3e9128a | All 335 Windows Node tests passed. Shared pickup rules reject a second carrier or a second item for the same carrier, and preserve ownership on rejected attempts. Feed Store, rolling Hay and the relay use the rule. Chrome verified one caught bale in hand and a single tally increment on Stack. Drop and Transfer remain separate tickets. |

95 accepted, two staged. Scheduled work remains off.

### Manual pass - T03.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T03.02 | accepted | Harvey | 3cfb20571b8ca693f3a412bf31875de80b63b01c | All 337 Windows Node tests passed. An illegal drop keeps the object held; a legal drop leaves the same object on clear, traversable ground. Chrome picked up a Feed Store sack, set it down away from the rack, and picked it up again without counting a delivery. Transfer remains separate. |

96 accepted, two staged. Scheduled work remains off.

### Manual pass - T03.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T03.03 | accepted | Harvey | 9db92877151317250860df72e7370360c7297941 | All 339 Windows Node tests passed. Handoff moves a single bale from thrower to catcher only on accepted catch, leaving ownership unchanged on an early catch or full hands. A timed-out bale becomes unowned and recoverable. Chrome rejected an early catch, accepted the valid handoff, and counted Stack once. |

97 accepted, two staged. Scheduled work remains off.

### Manual pass - T04.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T04.01 | accepted | Harvey | a760628f5febce5ec503a059a50b86bd5a0143a7 | All 341 Windows tests passed. In isolated Chrome, Hen and Hay HUD clocks held at 0:25 and 0:45 without engine steps, then moved to 0:23 and 0:43 only after engine steps. Missing time stays unknown; exact zero stays 0:00. |

98 accepted, two staged. Scheduled work remains off.

### Manual pass - T04.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T04.02 | accepted | Harvey | 21c38112b34ef35e83ece6b8f1998cea4587676b | 342 Windows tests passed. Hen and Hay engine snapshots and clocks stayed unchanged during pause, retained fractional ticks across resume, and matched uninterrupted engine state. Isolated Chrome verified matching pause-panel and resumed HUD times after a simulated 45-second frame gap in both games. |

99 accepted, two staged. Scheduled work remains off.

### Manual pass - T05.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T05.01 | accepted | Harvey | 0670ee6bc5b173a5a1c2292b74a0f448492b028b | 343 Windows tests passed. Isolated Chrome at phone-landscape size verified that a repeated held key and a continuing captured touch drag did not move the My Ranch seat after simulated tab hide/return, and a fresh press still moved. Showcase regression verified no queued Hay action carried over. |

100 accepted, two staged. Scheduled work remains off.

### Manual pass - T05.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T05.02 | accepted | Harvey | 5ef8375b155641caf5c8a8064aae8f7f0b07ad26 | 345 Windows tests passed. Showcase direction tests covered missing capture and late release from another button. Phone-landscape Chrome verified My Ranch stops dragging on actual touch capture loss, does not resume from stale contact, preserves held keyboard input, and accepts a fresh touch. |

101 accepted, two staged. Scheduled work remains off.

### Manual pass - T05.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T05.03 | accepted | Harvey | 857abb81b31414c95e58c3b6b54a5933a60ad49e | 348 Windows tests passed. Showcase regressions verified neutral movement and no buffered action at the next engine step after either orientation transition or gesture cancellation. Isolated Chrome verified My Ranch movement stops after portrait/landscape rotation and native touch cancellation, while fresh input still works. |

102 accepted, two staged. Scheduled work remains off.

### Manual pass - T06.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T06.01 | accepted | Harvey | e943259e2bcbc691a4248ad6c65e92eb6841feed | 349 Windows tests passed. The mesh regression verified three distinct high-contrast stencil silhouettes. In grayscale Chrome, the shape key and current panel and roller names stayed readable, and matching all three shapes painted three guided panels. |

103 accepted, two staged. Scheduled work remains off.

### Manual pass - T06.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T06.02 | accepted | Harvey | a0d868a4ea1bcf2685b77ba1311dab4e7eb12a2a | 351 Windows tests passed. Visual prompts use the same timing window as scoring. Muted Chrome with Web Audio unavailable completed all 16 beats using only the visible play-now instrument prompts and confirmed visible per-instrument feedback. |

104 accepted, two staged. Scheduled work remains off.

### Manual pass - T07.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T07.01 | accepted | Harvey | af531fa9a668a5d7e30b8699a6ac9c0324571f47 | 354 Windows tests passed. Chrome native inset overrides at 844x390 and 667x320 verified at least 44x44 px, hit-testable controls clear of left and right cutouts plus bottom safe areas in My Ranch, the Hen Showcase, Shared Ranch, and a live loopback Shared Hen Roundup round. No physical handset test. |

105 accepted, two staged. Scheduled work remains off.

### Manual pass - T07.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T07.02 | accepted | Harvey | 4cc02f6dcd1f121fb82a73502b6f010de00d60a0 | 356 Windows tests passed. Chrome at 844x390 and 667x320 with native simulated cutouts verified readable objectives and timers without control overlap in live solo and shared Hen Roundup and Buck the Hay. Also verified hit-testable controls remain within the safe insets. |

106 accepted, two staged. Scheduled work remains off.

### Manual pass - T07.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T07.03 | accepted | Harvey | a2a7629eed1fe6e5ade1fbdc82946f86c5429d93 | 358 Windows tests passed. The opposite-corner final hen and fixed three-dimensional Hay action envelope fit the narrow camera bounds. Isolated Chrome at 320x760 and 360x780 verified actual WebGL positions for the nearest live hen, player, airborne bale and wagon bed; one real hen was caught. |

107 accepted, two staged. Scheduled work remains off.

### Manual pass - T08.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T08.01 | accepted | Harvey | 5fe1339a0e83601464a32f180005efa439a33c82 | 360 Windows tests passed. Verified all 38 candidate exports and 8 placement-guide links in docs/first-demo-asset-inventory.md. Known handoff candidates include AS-FARMER, AS-HEN, AS-PLANTS, AS-WAGON and the Creek example AS-CREEK, AS-PRODUCE, AS-PLANTS. No venue decisions or runtime changes. |

108 accepted, two staged. Scheduled work remains off.

### Manual pass - T08.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T08.02 | accepted | Harvey | 474e7e7675fb18525e918d70933210b74130b390 | 362 Windows tests passed. Venue plan verifies exactly one decision per 44 canonical games and six shared locations, links only known candidates, and documents conditional gaps for the G27 pull sled, G33 rope midpoint ribbon, and G39 instrument silhouettes. No new art approved or runtime changes. |

109 accepted, two staged. Scheduled work remains off.

### Manual pass - T09.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T09.01 | accepted | Harvey | 252022664d0fa243296fb4cc220eb5a272202db1 | 363 Windows tests passed. Isolated Chrome verified the barn wardrobe changed the actual WebGL actor mesh in My Ranch, Pond survived reload, and identical Field and Pond keyboard input produced identical position, heading, displacement and displayed progress. No game-seat changes. |

110 accepted, two staged. Scheduled work remains off.

### Manual pass - T09.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T09.02 | accepted | Harvey | 2ffda2e27447ddac6ffe65fa53f28eab17dc564b | 365 Windows tests passed. In isolated Chrome, both barn wardrobe choices carried into the actual solo Hen and Hay player meshes. Both outfits stopped at the same Hen pen boundary under identical input, and the Hay farmhand mesh stayed unchanged. No collision, scoring or balance code changed. |

111 accepted, two staged. Scheduled work remains off.

### Manual pass - T10.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T10.01 | accepted | Harvey | 7c649629c3d33444f14b853a3547e6f9a5ffada7 | 366 Windows tests passed. Full rotated Goose mesh stayed at least 0.15 world units off the starter path. Isolated Chrome confirmed Goose draws beside Granny, full-speed traversal past Goose in both directions, and the original Talk action remains reachable. No collision or scoring changes. |

112 accepted, two staged. Scheduled work remains off.

### Manual pass - T10.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T10.02 | accepted | Harvey | 72a420ffb86cf7b224c35f71607a38cf349b3fe7 | 367 Windows tests passed. Regression verifies repeated Goose render builds never access local or session storage. In isolated Chrome, fresh and seeded My Ranch saves saw zero storage writes while idle, walking near Goose and opening Granny. Earned progress and owned land stayed byte-for-byte unchanged after reload. Test-only change. |

113 accepted, two staged. Scheduled work remains off.

### Manual pass - T11.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T11.01 | accepted | Harvey | c64fe0b23595237367d98776860845504751ec1c | 369 Windows tests passed. Cue follows engine eligibility, stays silent for Watch or invalid targets, and triggers at most once per opening across renders and pause. At 667x320 in muted Chrome, Catch now appeared only inside the real Hay window, did not overlap the action button, and a visible-only catch and stack brought the tally to seven. Hen eligibility covered by automated tests. |

114 accepted, two staged. Scheduled work remains off.

### Manual pass - T11.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T11.02 | accepted | Harvey | f44cbec0c9217181f98a0ac68ea0c58bfbbdfa33 | 370 Windows tests passed. Chrome desktop and 667x320 phone landscape both showed Docked at the far bank only after arrival, with one audio trigger when enabled and none when disabled. Delivered stayed at 0 until unloading, then reached 2. |

115 accepted, two staged. Scheduled work remains off.

### Manual pass - T11.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T11.03 | accepted | Harvey | 95b2acec233d0c094d5edd41506860778c260d0a | 372 Windows tests passed. Muted 667x320 Chrome showed Now catching only after the Buck the Hay handoff, without overlapping the action control. The player caught and stacked bale seven. Unit tests verify one optional sound per swap and no repeat on pause. |

116 accepted, two staged. Scheduled work remains off.

### Manual pass - T11.04

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T11.04 | accepted | Harvey | f3ecf84fd99f3400d2666ecdea64b6875047bd6d | 373 Windows tests passed. Phone-landscape and desktop Chrome showed the supper bell as not rung before the actual chore and rung after it. The toggle suppressed audio; when enabled one audio source started. The caption survived reload without replaying the sound. |

117 accepted, two staged. Scheduled work remains off.

### Manual pass - T12.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T12.01 | accepted | Harvey | 7b1b9794f923caddc3e7e524a2472778c17f7da1 | 382 Windows tests passed, including wrong-input checks for all eight ranch-linked games. Missed hens, early bale catches, wrong paint, wrong feed bays, wrong ingredients, tractor wheelspin, lost or undelivered cargo, and missed slalom gates did not earn the corresponding points, completion, or delivery credit. Preview-only games are not claimed. |

118 accepted, two staged. Scheduled work remains off.

### Manual pass - T12.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| T12.02 | accepted | Harvey | 46b428bf1a95672569e88332ad39e11ac794c34c | 391 Windows tests passed, including eight ranch-linked recovery cases. The same seat, board, bale, tractor pull, sack, dropped ingredient, ferry trip, or cart run resumed without restarting, and earlier progress was retained where applicable. No gameplay changes. |

119 accepted, two staged. Scheduled work remains off.

### Manual pass - E01.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E01.01 | accepted | Harvey | 8a6a66501c92cd6acdf0c15f9424b3ec7aa44945 | 393 Windows tests passed. Phone-landscape Chrome direct Builder link with an unlock URL flag stayed locked for fresh and flag-only profiles; fixtures with both valid mastery proofs opened the read-only panel. No layout writes occurred. Unit checks also cover partial/invalid/foreign mastery and rechecking mastery before writes. |

120 accepted, two staged. Scheduled work remains off.

### Manual pass - E01.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E01.02 | accepted | Harvey | dabbe3fcac22ecdf554809548f43f185ea64dbce | 395 Windows tests passed. In phone-landscape Chrome the locked Builder offered no copy action. A mastered profile clicked Create personal copy, wrote the exact Default bytes to its personal slot once, kept Default byte-identical, and reloaded without rewriting. Tests protect existing personal copies and other saved data. |

121 accepted, two staged. Scheduled work remains off.

### Manual pass - E02.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E02.01 | accepted | Harvey | 43ad1726904183704e9369d45bd51587946ea7af | 397 Windows tests passed. At 667x320 in Chrome an off-grid pointer click snapped the center and aligned the complete outlined footprint to half-unit cells; the keyboard slider moved one cell. The drawing matches the physical hen-house dimensions and wrote no layout data. Valid/invalid preview cues are deferred to E02.02. |

122 accepted, two staged. Scheduled work remains off.

### Manual pass - E02.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E02.02 | accepted | Harvey | 3859d0e703d52bc9645d4a7dbbce19636e7b80e4 | 398 Windows tests passed. At 667x320, Chrome hover changed the preview caption and hatched blocked footprints at Granny's porch and the build boundary, then showed allowed ground. No layout writes occurred; saved bytes were unchanged, and reloading reset the preview position. The model uses the same validation as placement. |

123 accepted, two staged. Scheduled work remains off.

### Manual pass - E04.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E04.01 | accepted | Harvey | 45deb5a42c96cb3cead4fe8d9ed8b75c7d6216ee | 399 Windows tests passed. Model and phone-landscape Chrome rejected porch, barn and partial overlap of the authored starter path, while adjacent clear ground remained available. Fixture coordinates and the saved layout were unchanged. E03.01 still requires E04.02 and E04.03. |

124 accepted, two staged. Scheduled work remains off.

### Manual pass - E04.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E04.02 | accepted | Harvey | 63fd0bb5d6dbd65cbba2e90007263f7b5ad0174c | 401 Windows tests passed. Phone-landscape Chrome blocked both entrances, allowed nearby ground, and still launched Hen House from My Ranch. The unit fixture rejected an edge-only overlap with authored pond water in placement and reload. Creek Dock is a separate map; no pond geometry was added to My Ranch. |

125 accepted, two staged. Scheduled work remains off.

### Manual pass - E04.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E04.03 | accepted | Harvey | 93eb08358d31d7a542c6abcd7c73e1511303c858 | 403 Windows tests passed. Phone-landscape Chrome blocked an edge-only overlap and a second hen house on otherwise clear ground; the existing house and saved bytes stayed unchanged. Unit tests also reject overlaps with another personal footprint on placement and reload. Includes the adjusted rotation fixture used in E04.02 verification. |

126 accepted, two staged. Scheduled work remains off.

### Manual pass - E03.01

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E03.01 | accepted | Harvey | 2c5749695c7b7831dc906d5e44cd0ed577fb8f40 | 405 Windows tests passed. At 667x320 Chrome the blocked spot could not place; selecting legal owned ground did not save; pressing Place hen house wrote once and drew exactly one authored hen-house mesh in My Ranch. Repeat input and reload kept one house without writing again. Moving and rotation were left for later tickets. |

127 accepted, two staged. Scheduled work remains off.

### Manual pass - E03.02

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E03.02 | accepted | Harvey | 591ad188d62a7259a718029ec32c006b8f989dc0 | 407 Windows tests passed. In 667x320 Chrome a protected destination and preview wrote nothing; Move hen house reused the same WebGL mesh at the new position, with no draw at its original position and no duplicate. One move wrote once, and reload preserved the new position without another write. Model checks preserve orientation and reject stale moves. |

128 accepted, two staged. Scheduled work remains off.

### Manual pass - E03.03

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E03.03 | accepted | Harvey | f9f26257c0e3e25dd7d3946ebcab1f7a2519da77 | 409 tests passed on Linux. In 667x320 Chromium a quarter-turn swapped footprint width and depth without moving the original hen house; build-edge and porch-entrance turns were rejected without writes. The accepted turn survived reload. Windows laptop offline; local TASKS.md checkbox and receipt pending reconnect. |

129 accepted, two staged. Scheduled work remains off.

### Parallel sprint integration — Ranch Builder and Slalom

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E05.01 | accepted | Harvey | b19fd811d59f5e97aaa337d40ec007683716ca76 | Ranch Builder Undo restored rotation, position, then the empty personal copy in Chromium at 667x320 on its isolated candidate. |
| E05.02 | accepted | Harvey | b19fd811d59f5e97aaa337d40ec007683716ca76 | Rejected move left Undo pointed at the last saved edit in Chromium at 667x320 on its isolated candidate. |
| E05.03 | accepted | Harvey | b19fd811d59f5e97aaa337d40ec007683716ca76 | Cancel closed preview and left exact saved bytes unchanged through reload for occupied and empty personal layouts in Chromium on its isolated candidate. |
| E06.01 | accepted | Harvey | b19fd811d59f5e97aaa337d40ec007683716ca76 | Chromium on exact combined tree at 667x320 and 1280x800 placed a real hen house through Builder and reloaded with identical saved placement. Showcase round-trip also preserved the save; E06.02 is not signed off as an explicit layout switch. |
| E07.01 | accepted | Harvey | b19fd811d59f5e97aaa337d40ec007683716ca76 | Chromium at 850x475 on its isolated candidate verified abort, idle, and gates without finish did not award; real penalty-free finish recorded one receipt that survived reload. |
| E07.02 | accepted | Harvey | b19fd811d59f5e97aaa337d40ec007683716ca76 | Focused tests reject watch, custom and aborted runs. Browser verified a real receipt still requires independent Ranch Mastery to unlock the workshop; editor controls are later work. |

135 accepted, two staged. Combined tree passed all 414 repository tests and the desktop/phone-landscape My Ranch reload smoke. Local TASKS.md and handoff receipts pending Windows reconnect. A new bounded 30-minute sprint is scheduled (December 19–22 Mountain).

### Scheduled pass — December 19, 11:30 a.m. Mountain

E03.03 and E05.01–E05.03 and E06.01 now have verified Windows checklist receipts. E07 receipts still pending local reconciliation.

| Ticket | Status | Owner / lease until UTC | Base | Allowed paths |
| --- | --- | --- | --- | --- |
| E06.02 | claimed | Harvey / 2026-12-19 19:15 | da834ee146d7419b0c73f7c50342fcb3f38b184c | `dist/art-prototype/homestead/home.mjs`, `dist/art-prototype/homestead/index.html`, `dist/art-prototype/ranch-builder/layout-view.mjs`, `tests/ranch-layout-view.test.mjs` |
| E08.01 | claimed | Official Slalom Finish chat / 2026-12-19 19:15 | da834ee146d7419b0c73f7c50342fcb3f38b184c | `dist/art-prototype/course-workshop/model.mjs`, `dist/art-prototype/course-workshop/model.test.mjs` |

### E06.02 — verified layout switching

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E06.02 | accepted | Harvey | eaf0c39aea2b7beff77d52277ab2a4538b220779 | 416 repository tests passed. Chromium at 667x320 and 1280x800 placed a hen house, switched to read-only Default and back, and showed the same saved layout bytes and coordinates. Model tests verify the authored Default stays untouched. |

136 accepted. E08.01 candidate `fe7121c6739f084c00d9a902f56b5c6c937d2d84` is ready for subsequent integration (test-only); not accepted on this commit. E06.02 Windows checklist receipt pending until local readback.

### E08.01 — official gate geometry isolated

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E08.01 | accepted | Harvey | afbbfc09ba4de68aa62b6c5135c750bb0cc01ada | 7 focused Workshop model tests and all 417 repository tests passed on the exact tree. Moving one draft gate preserved the official sample, live-engine gate coordinates, and an independent draft. A mutation of the returned snapshot also left the draft unchanged. Model-only regression; no gameplay or UI change. |

137 accepted. Local Windows receipts through E07.02 were verified; E08.01 receipt remains pending local readback. E08.02 is next in the Workshop.

### E08.02 — ordered Workshop route preview

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E08.02 | accepted | Harvey | 7a3f467a7b063a3c328bec0c83f3ca3d07cfa497 | Two focused route tests and 419 full repository tests passed. Chromium at 667x320 and 1280x800 showed Start, numbered gates, and Finish in order for both the official route and a saved custom route. A locked Workshop showed no preview. No editing controls or course validation changes. |

138 accepted. E08.01 Windows receipt confirmed; E08.02 Windows receipt is pending local readback.

### E08.03 — data-only Workshop saves

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E08.03 | accepted | Harvey | ca828d8a688fb731d25923097615f18cceaca5b1 | All eight focused Workshop tests and 420 repository tests passed on Windows. A saved valid course reopened unchanged; unexpected handler fields at course, start, gate, and finish were rejected without overwriting the saved bytes or editing the active draft. Test-only change; existing validator already enforced the contract. |

139 accepted. E08.02 Windows receipt confirmed; E08.03 receipt pending local readback.

### E09.01 — move one draft gate

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E09.01 | accepted | Harvey | 422e9ec999346b346f21dac5dc9eead137b5610e | 422 repository tests passed. Chromium at 667x320 and 1280x800 used the new Move gate control: only Gate 2 coordinates changed, route order and other checkpoints were the same, and no course was written. Official route remains unchanged. Reorder and saving remain separate. |

140 accepted. Local receipts confirmed through E08.03; E09.01 pending local readback.

### E09.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E09.02 | accepted | Harvey | b22ed1ed0d8fad29697582c57d64194fa432b7a6 | 424 repository tests passed. Desktop and phone-landscape Chromium moved Gate 2 into position 1, verified it now comes first and the checkpoints retain downhill driving order, and confirmed no saved course was written. |

141 accepted. Local receipt for E09.02 pending readback.

### E09.03 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E09.03 | accepted | Harvey | f485ff217bb24ab00af38ff6a939940944cdf2e8 | 425 repository tests passed. Chromium desktop and phone landscape rejected road overflow and protected end-line overlap without changing preview or saved bytes. A supplied protected-area fixture also rejected an overlapping move and preserved the saved course. No new terrain was invented. |

142 accepted. Local receipt for E09.03 pending readback.

### E09.04 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E09.04 | accepted | Harvey | 3ac442d81c8e5b197a175f13f9d3306f9cccc791 | 427 repository tests passed. The Workshop checks the sequence using the cart's braking/steering limits. In Chromium at desktop and phone-landscape, an unreachable move was refused while the prior valid route and stored bytes stayed the same. A model test rejects an unreachable stored route. Custom test-drive is a separate ticket. |

143 accepted. Local receipt for E09.04 pending readback.

### E10.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E10.01 | accepted | Harvey | d096b9fbc2ecc02c29ab6a4c150c30cabec0e12d | All 429 repository tests passed. Engine tests hit the shifted gate and miss at the former official location, while the official trial retained its original opening. Desktop and phone-landscape Chromium launched a two-gate draft from the Workshop through the actual cart screen, read the two-gate HUD, and verified no course or official receipt changed. Reload closed the expired handoff. |

144 accepted. Local receipt for E10.01 pending readback.

### Scheduled pass — December 19, noon Mountain

Ranch and cart work progressed through E10.01; two independent checks proceed in parallel.

| Ticket | Status | Owner / lease until UTC | Base | Allowed paths |
| --- | --- | --- | --- | --- |
| F01.01 | claimed | 3D Maps & Ranch chat / 2026-12-19 19:45 | ab22770728c154e94810e8853454aff70faf0383 | `dist/art-prototype/showcase/establishing-anchors.mjs`, `dist/art-prototype/showcase/showcase.mjs`, `tests/showcase-establishing-anchors.test.mjs` |
| F04.01 | claimed | Starter Homestead chat / 2026-12-19 19:45 | ab22770728c154e94810e8853454aff70faf0383 | `docs/first-demo-porch-welcome-storyboard.md` |

### E10.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E10.02 | accepted | Harvey | c1eefdf2b082680ee008af2ddc0980fb7a60da91 | All 430 repository tests passed. Driving the full simulation through the old gate finished with zero custom gates cleared; driving the shifted opening cleared it and completed the route. Desktop and phone-landscape Chromium drove the real cart to the finish with 1 of 2 gates and showed Route incomplete. Neither changed official progress. |

145 accepted. Local receipt for E10.02 pending readback.

### E11.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E11.01 | accepted | Harvey | 8df6d211a58d1cb203c22c1d24003bbc5bbeac28 | 431 repository tests passed. Desktop and phone-landscape Chromium explicitly saved a named course with the moved/reordered draft geometry in the personal slot. The model test confirms no pre-save write, one named save, rejection of a blank name without a second write, and unchanged official geometry. |

146 accepted. Local receipt for E11.01 pending readback.

### E11.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E11.02 | accepted | Harvey | 2ce7274a5399615214472b94a59a614a70320295 | 432 repository tests passed. A full cart run cleared all five gates of the reopened custom course with the official course and engine gate hashes unchanged. Desktop and phone-landscape Chromium saved a route, reloaded its name and coordinates, then drove to a real result with saved bytes unchanged. Regression only; no runtime edits. |

147 accepted. Local receipt for E11.02 pending readback.

### E12.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E12.01 | accepted | Harvey | 4eaf2aebc73f12be462851133c2e4edbb94834aa | 433 repository tests passed. Desktop and phone-landscape Chromium showed Practice result, the actual tally, and the no-official-progress notice after a real cart finish; replay hid the old notice. Formatter tests verify both complete and incomplete labels. Official result formatting is unchanged. |

148 accepted. Local receipt for E12.01 pending readback.

### E12.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| E12.02 | accepted | Harvey | 958a333f1891b57985d618d45cead4856e9a2c0b | 434 repository tests passed. The official ledger rejected a clean five-gate Workshop race with no writes even when given to the normal result callback, and the callback still accepted the genuine official result. Desktop and phone-landscape Chromium finished a practice run, returned to My Ranch, and verified official counters, owned plots, mastery, receipt, and course bytes stayed unchanged. |

149 accepted. Local receipt for E12.02 pending readback.

### F02.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| F02.01 | accepted | Harvey | 5253b16e2af9910db3a867d04e440cea4620dfd0 | 437 automated tests passed. The selector reads a game snapshot and returns only camera parameters. Still and moving views share the same Watch kickoff time. Hen Roundup and Buck the Hay snapshots stayed identical to unobserved control runs while changing framing for 120 ticks each. |

150 accepted. Local receipt for F02.01 pending readback.

### F02.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| F02.02 | accepted | Harvey | d3c83b45d51dd6c99e5c3da31228a31c4dc813f5 | 440 automated tests passed. Real Hen Roundup completion, Hay completion, and Hay timeout each produced exactly one driver result and one progress callback, despite camera projection changes during and after the finish and repeated simulated frames. No runtime changes. |

151 accepted. Local receipt for F02.02 pending readback.

### F04.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| F04.01 | accepted | Harvey | 867d7a2f964dd08f01cbc6c3be576870c3c8b81d | 440 automated tests passed on the exact integration. Candidate Chromium at 1080×800 and 740×360 verified that Granny, the starter path, barn, and chests fit a single existing layout. Storyboard only: four seconds, identical still-cut and Skip handoff, existing Hen Roundup entry. No runtime cutscene changes. |

152 accepted. Local receipt for F04.01 pending readback.

### 12:30 Mountain sprint handoff and claim

| Ticket | Status | Owner / expiry UTC | Coding base | Scope |
| --- | --- | --- | --- | --- |
| F01.01 | blocked | no active owner | 6e58837d34eded4be2f9a52998fcdcbae894e954 | Hen Roundup and Buck the Hay candidate only. Missing rendered venue kickoffs prevent full acceptance. |
| F04.02 | claimed | Starter Homestead chat / 2026-12-19 20:15 | f5b105e8c2f2276c13604e6c624c8da00f1320f5 | `docs/first-demo-venue-transition-storyboard.md` only |

### F03.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| F03.01 | accepted | Harvey | 3cb18b27eea7bfd93e41a7242ce437b13d233c00 | 441 automated tests passed. For Hen and Hay, every reduced-motion flyover sample stayed at the final pose and normal motion still changed pose. Chromium at 1080×800 and 740×360 confirmed the device setting overrides and preserves the manual preference, updates the control live, and Watch reaches play. |

153 accepted. Local receipt for F03.01 pending readback.

### F04.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| F04.02 | accepted | Harvey | 51674acc38c08a4490765fd8b3d2aa239b9d4e7a | 441 automated tests passed on exact integration. Candidate Chromium verified four pre-round round trips at 1080×800 and 740×360: both destinations showed the correct ready screen and return restored the captured porch approach. Storyboard specifies two-second arrival and return shots with still and Skip equivalents; no runtime changes or physical phone test. |

154 accepted. Local receipt for F04.02 pending readback.

### F03.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| F03.02 | accepted | Harvey | 7d3c4bf4af7d23955651da94b36c459990d16f9b | 444 automated tests passed. Hen and Hay skipped intros entered the same authored state as normal kickoff, and duplicate or out-of-phase calls had no effect. Chromium verified keyboard Skip at 1080×800 and touch Skip at 740×360; both reached the bot round, and Solo Ready kept Skip hidden. No new ceremony cutscenes. |

155 accepted. Local receipt for F03.02 pending readback.

### F03.03 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| F03.03 | accepted | Harvey | b8c0d3e3f1c76d3d58cffa2e294b5241ef72b2f7 | 446 automated tests passed. Both orders of Hen and Hay played against unskipped controls, matching every timer and score snapshot and leaving ranch markers untouched. Desktop Chromium ran both live Watch transitions with and without Skip; kickoff clocks, final results and saved state matched. Test-only change. |

156 accepted. Local receipt for F03.03 pending readback.

### F04.03 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| F04.03 | accepted | Harvey | bf02316769f918536558b4d84fc33da2b5fce8bb | 446 automated tests passed, including 17 focused checks for claims, reward anchors, partial hay, verified far-bank melons, and no Watch writes. The storyboard specifies an independent omit rule for every reward stop, a porch-to-table route for fresh saves, and unchanged Skip/return pose. No runtime cutscene added. |

157 accepted. Local receipt for F04.03 pending readback.

### F05.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| F05.01 | accepted | Harvey | 3682179ecf6837319b0e8a9f4fcb17e1998e55e3 | 448 automated tests passed. The still My Ranch land review uses only normalized owned tiles and suppresses pending preview geometry. Chromium at 1080×800 and 740×360 verified starter-only and claimed-west cases with a focused unclaimed east plot, safe Escape, and unchanged save bytes. This is the land shot, not the full supper cinematic. |

158 accepted. Local receipt for F05.01 pending readback.

### F05.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| F05.02 | accepted | Harvey | 539282780ffcb24d161d8b05168053f921bb196f | 450 automated tests passed. Chromium at 1080×800 and 740×360 exercised empty, egg-only, partial-hay-only and mixed saves. Only rendered earned stops were available; partial hay kept its true count, closed review restored the home frame, and save bytes were unchanged. |

159 accepted. Local receipt for F05.02 pending readback.

### 13:00 Mountain sprint claims

| Ticket | Status | Owner / expiry UTC | Coding base | Scope |
| --- | --- | --- | --- | --- |
| F06.01 | claimed | Starter Homestead chat / 2026-12-19 20:45 | 963562b53f21458d0775af79a3124b8d21a72568 | `tests/fresh-ranch-hen-loop.test.mjs`, `docs/first-demo-fresh-ranch-hen-pass.md` only |
| G01-MAP.01 | claimed | 3D Maps & Ranch chat / 2026-12-19 20:45 | 963562b53f21458d0775af79a3124b8d21a72568 | `dist/art-prototype/fox-hen-house/venue.mjs`, `tests/fox-hen-house-venue.test.mjs` only |

### G01-MAP.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-MAP.01 | accepted | Harvey | 582755822f492ca82225d4672261259158f63fe7 | 454 automated tests passed, including a 110-step collision walkthrough to the Coop ramp and rejections for the outer boundary, corridor shoulders, diagonal shortcuts, and the real coop mesh footprint. Collision-only basis for canonical G01; no Watch or Solo entry, visual acceptance, or F01.01 checkoff. |

160 accepted. Local receipt for G01-MAP.01 pending readback.

### F06.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| F06.01 | accepted | Harvey | 645ba2ef30de10438d2ece1cb99af4bb16c8bd6b | 454 integration checks passed; one opt-in browser test skipped in the default suite. The candidate’s opt-in Chromium run passed twice using normal inputs and a real official terminal result: one human catch, one porch egg, one unclaimed square and the captured return, retained after reload. Only docs/tests and an unrelated Fox model differ from that browser base. |

161 accepted. Local receipt for F06.01 pending readback.

### G01-MAP.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-MAP.02 | accepted | Harvey | 177cbc2395e4c40363cfadede4e16ad060427397 | 456 default tests passed; one existing opt-in browser test skipped. Fox and defender starts face the existing Coop ramp, stand outside collisions, and take a first step with clearance. Restart restores a fresh copy of the correct role pose. No browser start, game wiring, or F01.01 checkoff. |

162 accepted. Local receipt for G01-MAP.02 pending readback.

### G01-MAP.03 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-MAP.03 | accepted | Harvey | 2114810c09806e39c2f14176b688512a9b24ca98 | 458 default tests passed; one existing opt-in Chromium test skipped. Collision probes walked both starts through the exit to the original Fox station and rejected other stations and out-of-range exits. Model only; no directory route or playable kickoff added. |

163 accepted. Local receipt for G01-MAP.03 pending readback.

### G01-LINK.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-LINK.01 | accepted | Harvey | 7eb42439421613a8aa613d82c78de614cdd4a57a | 459 default tests passed; one existing opt-in browser test skipped. The distinct G01 Fox Preview resolves its own station metadata and has no Watch, Solo, or in-ranch navigation. Desktop and phone-landscape Chromium showed one non-launchable Fox card and separate, still-playable Hen Roundup. No F01.01 checkoff. |

164 accepted. Local receipt for G01-LINK.01 pending readback.

### G01-INPUT.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-INPUT.01 | accepted | Harvey | 8c2bc3508579eb24bbdb9e30a802087e0f750b6d | 461 default tests passed; one opt-in browser test skipped. The fox can walk from its authored spawn to the marked fence and make exactly that gap traversable. Wrong role, wrong panel, out of range, collisions and duplicate presses cannot open another panel. Simulation input only, no browser kickoff. |

165 accepted. Local receipt for G01-INPUT.01 pending readback.

### G01-INPUT.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-INPUT.02 | accepted | Harvey | 78c39b95d142d28efaf3a7307ab460f0a70f2d3f | 463 default tests passed; one opt-in browser test skipped. A lawful reachable pickup attaches one stable hen ID, cannot re-grab it or take a second hen, and awards no score. Closed fence, invalid role, range, and unknown ID deny pickup. Simulation only. |

166 accepted. Local receipt for G01-INPUT.02 pending readback.

### G01-INPUT.03 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-INPUT.03 | accepted | Harvey | 0d2b64903c039ffa6bfc71b64e39ec92a14851ec | 466 default tests passed; one existing opt-in browser test skipped. Valid defender reach triggers a collision-tested retreat or startle in place, preserving the held hen and awarding no score. Fences, incorrect roles, wrong targets and excessive distance block the action. Simulation only. |

167 accepted. Local receipt for G01-INPUT.03 pending readback.

### G01-INPUT.04 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-INPUT.04 | accepted | Harvey | 09074eae6efe6521e551cfa2cc7db26920b567e2 | 468 default tests passed; one opt-in browser test skipped. Ordinary defender gather and in-pen release move the same carried hen into a clear authored slot. Outside inputs, wrong role or target, repeat release and grabs of secured hens have no effect. No score or UI wiring added. |

168 accepted. Local receipt for G01-INPUT.04 pending readback.

### G01-RULE.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-RULE.01 | accepted | Harvey | 932b5833e0d689d212019cf2bf1e3654b0e45ee9 | 470 default tests passed; one opt-in browser test skipped. The pure standard scoring predicate counted a real deposit at each authored destination once and ignored carrying, releases just outside, unknown IDs and contradictory or duplicated terminal evidence. No terminal clock or launch wiring. |

169 accepted. Local receipt for G01-RULE.01 pending readback.

### 13:30 Mountain sprint claims

| Ticket | Status | Owner / lease expiry UTC | Starting SHA | Owned paths |
| --- | --- | --- | --- | --- |
| F06.02 | claimed | Starter Homestead chat / 2026-12-19 21:15 | 96b4b19d9b1a8a8c6ec38173c87f5d3fab02a6dd | `tests/fresh-ranch-hay-loop.test.mjs`, `docs/first-demo-fresh-ranch-hay-pass.md` only |
| G01-WATCH.01 | claimed | 3D Maps & Ranch chat / 2026-12-19 21:15 | 96b4b19d9b1a8a8c6ec38173c87f5d3fab02a6dd | `dist/art-prototype/fox-hen-house/bot-intent.mjs`, `tests/fox-bot-intent.test.mjs` only |

### G01-RULE.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-RULE.02 | accepted | Harvey | 8b6b766a69e5e53514cf973ffe68af382e8d4831 | 473 default tests passed; one existing opt-in browser test skipped. The actual round simulator used ordinary Fox and defender inputs to save two and steal one; it finalized only at the last legal deposit. The exact deadline rejected a held hen and retained the one confirmed steal. Repeated clock and input events returned the same frozen result; a clock-only timeout also passed. No UI or kickoff changes. |

170 accepted. Local receipt for G01-RULE.02 pending readback.

### G01-WATCH.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-WATCH.01 | accepted | Harvey | b85b2bb8c376c9bb37b4eeb47d6ab9ec913a21c3 | Candidate d5362d58cb4360012a994a4a40ca415e2d8aa425 from 3D Maps & Ranch, limited to the two reserved paths. Reapplied to the latest result-driver base and verified 476 default tests passed with one existing opt-in browser skip. The Fox can decide to breach and then grab; the defender can decide to gather a loose hen. Both actions commit through the same ordinary input reducer and reject blocked or out-of-range attempts. No seeded complete Watch round or browser launch. |

171 accepted. Local receipt for G01-WATCH.01 pending readback.

### F06.02 — Starter Homestead handoff released

The 13:30 Mountain child turn ended at its reported usage limit and supplied no output or verified candidate. The Starter Homestead claim is released; F06.02 remains open and ready for a later direct pass. Do not retry that delegated turn before its reported Dec 22 reset. No checkoff.

### G01-WATCH.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-WATCH.02 | accepted | Harvey | 2d6baeb320e26f49fb959d3fcfd35a2b773613bd | 478 default tests passed; one existing opt-in browser test skipped. Two deterministic Watch rehearsals moved both farmhands from authored seats along collision-checked steps and used only normal inputs in createFoxRound, the common engine used for direct role inputs. Confirmed terminal scores were two saved/one stolen and one saved/two stolen. Exact replay and an unscored short timeout passed. Solo seat setup and the browser kickoff are not wired. |

172 accepted. Local receipt for G01-WATCH.02 pending readback.

### G01-INPUT.05 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-INPUT.05 | accepted | Harvey | 57dc15f716c007d4466c84275089913fdf40208b | 480 default tests passed; one existing opt-in browser test skipped. W/A and arrow input walked the human Fox from the authored spawn through the tagged gap; E opened the gap, picked up a hen and banked it in the den. It scored zero while carried and one once deposited. Both seeded Watch runs still used the same bounded movement and ordinary submit adapter. No touch or browser entry changes. |

173 accepted. Local receipt for G01-INPUT.05 pending readback.

### G01-INPUT.06 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-INPUT.06 | accepted | Harvey | 24d37fb95d1c565d305aba954b514ac5a2b3d999 | 482 default tests passed; one existing opt-in browser test skipped. Chromium 740x360 with emulated native touch used the real binding to navigate the fence, carry one hen and score one den deposit. Portrait/landscape rotation and injected blur cleared captures. Node tests also verified native handler paths for cancelled/lost captures and visibility. The browser was an isolated fixture, not the ranch launch or a physical phone. |

174 accepted. Local receipt for G01-INPUT.06 pending readback.

### G01-SOLO.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-SOLO.01 | accepted | Harvey | dc1631d04d3913f27c2aa3491405db4a288ad862 | 484 default tests passed; one existing opt-in browser test skipped. Solo uses the same createFoxRound simulator and controls as Watch. Human keyboard actions can earn a verified deposit only in the selected seat; attempts to send inputs to the farmhand seat changed neither actor. The farmhand follows collision-checked paths, scored a legitimate steal and left human action count at zero. Ready lifecycle and launch UI are later tickets. |

175 accepted. Local receipt for G01-SOLO.01 pending readback.

### G01-SOLO.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-SOLO.02 | accepted | Harvey | 7ebb761d7b4fe4329cc5aa2f914bdf88708069ae | 486 default tests passed; one existing opt-in browser test skipped. The session rejects input before an explicit Start and accepts Start once with a single identifier, G01, and the selected human seat. Ready time never takes from the shared engine clock; hidden updates do not advance it, and the exact final partial tick produces the terminal timeout once. Model entry point only; ranch buttons and pause/replay are separate tickets. |

176 accepted. Local receipt for G01-SOLO.02 pending readback.

### G01-LINK.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G01-LINK.02 | accepted | Harvey | d1fc6a8d4fd167a43b10b6faeff21cb187ae16ee | 487 default tests passed; one existing opt-in browser test skipped. Desktop 1080 by 800 and emulated phone-landscape 740 by 360 Chromium clicked both real ranch roster links into the same canonical G01 3D yard, distinct from Hen Roundup. Watch accepted no human controls and ended with two saved and one stolen. Solo exposed one human Defender, one farmhand Fox and a running authoritative clock after Ready. The existing Hen Roundup launch remained present. Local practice only; full human completion and physical hardware not verified. Fox Coop visually present at opening; F01.01 all-game acceptance remains open. |

177 accepted. Local receipt for G01-LINK.02 pending readback.

### G02-MAP.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G02-MAP.01 | accepted | Harvey | d22eb5938c61a30b6f6a1231eaf17100a4d0476c | 489 default tests passed; one existing opt-in browser test skipped. An authored 100-step collision-only route reached the Greased Pig pen through the existing gate mesh, staying inside the venue. Both actual gate posts, corridor shoulder, outside bounds and diagonal shortcut were rejected. Map model only, not a G02 playable kickoff or F01.01 verification. |

178 accepted. Local receipt for G02-MAP.01 pending readback.

### G02-MAP.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G02-MAP.02 | accepted | Harvey | ed65ae25cd78f61cefa77058264c075c73aa1d08 | 491 default tests passed; one existing opt-in browser test skipped. Authored distinct human and farmhand starting poses are inside the mud pen, outside collision, face the pig objective with clear swept paths, and restore fresh copies on restart. Map model only; no playable kickoff. |

179 accepted. Local receipt for G02-MAP.02 pending readback.

### G02-MAP.03 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G02-MAP.03 | accepted | Harvey | be0072035f36edec30b98f0146a056701a0cd24a | 493 default tests passed; one existing opt-in browser test skipped. Both authored player and farmhand poses walked through the Mud Pen entry, gate and exit to the same original Greased Pig station. Wrong station, distance, blocked shoulder and aliasing mutable return poses are rejected. Map only, not a playable browser return or F01.01 check. |

180 accepted. Local receipt for G02-MAP.03 pending readback.

### G02-ART.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G02-ART.01 | accepted | Harvey | a4068f053b9faf42730355e0d566828dc56396e7 | 495 default tests passed; one existing opt-in browser test skipped. The actual WebGL Preview rendered the existing pig, original open Mud Pen Gate, perimeter fence, terrain tiles and four shallow puddles. The preview label and lack of launch controls were checked at desktop 1080 by 800 and emulated landscape 740 by 360; screenshots showed all primary props. No gameplay, scoring, roster launch or F01.01 acceptance. |

181 accepted. Local receipt for G02-ART.01 pending readback.

### G02-ART.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G02-ART.02 | accepted | Harvey | f43f38a9bb630af4aa2b563dbc1f6919bd3ceb99 | 496 default tests passed; one existing opt-in browser test skipped. Controlled Ready and Busy fixtures use the existing pig range/grip rules and show different text, symbols and pig poses without a catch result or score. Actual Preview radio choices worked by keyboard in desktop Chromium 1080 by 800 and by emulated touch in landscape 740 by 360; both cues remained readable in grayscale without hiding the pig. Not a playable kickoff. |

182 accepted. Local receipt for G02-ART.02 pending readback.

### G02-INPUT.01 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G02-INPUT.01 | accepted | Harvey | 73a121fa3e62beac2ea77342d6def1e5a1ee80e0 | 498 default tests passed; one existing opt-in browser test skipped. The player and farmhand followed a continuously moving pig for 360 bounded simulation steps. Swept movement rejected the open travel exit during play, diagonal overstep, and non-finite inputs while retaining legal motion and preserving restart state. Simulation only; no grab, scoring or browser entry. |

183 accepted. Local receipt for G02-INPUT.01 pending readback.

### G02-INPUT.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| G02-INPUT.02 | accepted | Harvey | 8a3109097bd874c4ad95c562b720c7e1a313f47f | 500 default tests passed; one existing opt-in browser test skipped. Both seats pursued the moving pig with normal movement and opened a live grip only after reaching their role-specific distance. Remote attempts, unknown roles and repeat grabs had no effect; the carried pig followed its holder and the catch ledger stayed empty. No cue completion, scoring, or browser kickoff. |

184 accepted. Local receipt for G02-INPUT.02 pending readback.

### F06.02 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| F06.02 | accepted | Harvey | 46619ae3b47d222e01e8ad278efc6077f8df550c | 500 default tests passed with both opt-in Chromium checks skipped by default. An explicit desktop Chromium 960 by 640 run of F06.02 restored the original unclaimed F06.01 save, used normal inputs to claim west, tossed and stacked across the real role swap for 12 of 12 bales, returned to the captured home position and claimed east. Three land squares, one porch egg, twelve bales and both distinct human proofs persisted byte-for-byte after reload. Reusable documented save for Creek; no runtime changes or physical-device claims. |

185 accepted. Local receipt for F06.02 pending readback.

### F06.03 — verified playtest integration

| Ticket | Status | Owner | Integrated SHA | Evidence |
| --- | --- | --- | --- | --- |
| F06.03 | accepted | Harvey | 2b327c89dae1393ebce9190c68c2f6b9669936c1 | Desktop Chromium 960 × 640 restored the original Hen + Hay save; used the saved Creek trip, farmhand passes and built-in Follow channel. Two melons aboard at the far bank wrote nothing; explicit far-basket Unload saved two. Returned/reloaded with the same three plots, one egg, twelve bales and both proofs plus two melon props, no new land claim. 500 default tests passed, three opt-in checks skipped by default; the new Creek browser check passed explicitly. Guided pilot only, not physical Wi-Fi or full G24 release. |

186 accepted. Local receipt for F06.03 pending readback.

### Scheduled Greased Pig grip pass

| G02-INPUT.03 | claimed | Harvey / 2026-12-19 23:00 UTC | 266704eafa136908ef2970a7352ce75ace819d2e | `dist/art-prototype/greased-pig/round-input.mjs` and `tests/greased-pig-grab.test.mjs` only. |

### G02-INPUT.03 verified playtest integration

| G02-INPUT.03 | accepted | Harvey | bfae9ea34a04011bc031790ed2dab0d668f46531 | Five focused checks and 503 default tests passed; three opt-in browser cases skipped. From a real chase and grab, human and farmhand each confirmed exactly one catch using the live two-step cue. Early, expired, wrong and other-seat input adds nothing; later cues during the same possession do not score again. Simulator only; keyboard and touch binding are separate. |

187 accepted. Local receipt for G02-INPUT.03 pending readback; laptop was offline.

| G02-INPUT.04 | claimed | Harvey / 2026-12-19 23:30 UTC | d6872928ac47b5a1f2a48d1f99f121000b568230 | `dist/art-prototype/greased-pig/keyboard.mjs` and `tests/greased-pig-keyboard.test.mjs` only. |

### G02-INPUT.04 verified playtest integration

| G02-INPUT.04 | accepted | Harvey | 582104992dc02340ce95aedf172d2d93ecd6b730 | Keyboard events chased the moving pig with Arrows/WASD, used Space/4 for Grab and 1/3 through the real escape cue, and produced one catch via the same simulator callable by the farmhand. Tested out-of-range grab, repeat suppression, other-seat isolation, blur, and disposal. Seven focused checks and 505 default tests passed; three opt-in browser cases skipped. Keyboard scenario only; no browser kickoff or touch claim. |

188 accepted. Local receipt for G02-INPUT.04 pending readback; laptop was offline.

| G02-INPUT.05 | claimed | Harvey / 2026-12-20 00:00 UTC | e094b38057f2489c128d9bfb6d27fdc3eca1a537 | `dist/art-prototype/greased-pig/touch-controls.mjs` and `tests/greased-pig-touch.test.mjs` only. |

### G02-INPUT.05 verified playtest integration

| G02-INPUT.05 | accepted | Harvey | 1b5b8c649a0f7f0f4723ca2e6e39b843e06e4a95 | Chromium touch emulation at 740 by 360 used native pointer events to chase the moving pig, tap Grab and both grip shifts, and confirm exactly one catch through the same simulator and seeded fixture as keyboard. A captured direction stopped on blur and rotation and did not resume on return to landscape; a fresh touch worked. Unit coverage also verified cancellation, capture loss and hidden-page clearing. 506 default checks passed with four opt-in browser tests skipped by default; the new touch browser check passed explicitly. Test fixture only, not a playable kickoff or physical device pass. |

189 accepted. Local receipt for G02-INPUT.05 pending readback; laptop was offline.

| G02-FAIL.01 | claimed | Harvey / 2026-12-20 00:30 UTC | 9c71d24e9dfaca5ba392aed5cd3f126ab7f039c0 | `dist/art-prototype/greased-pig/round-input.mjs` and `tests/greased-pig-grab.test.mjs` only. |

### G02-FAIL.01 verified playtest integration

| G02-FAIL.01 | accepted | Harvey | 8bdac26494922c3ab518d32bed6e3dcb88b18125 | Pressing from out of range cannot open possession. A real early hold left incomplete through the shared grip deadline now releases the pig once, resumes bounded mud-pen movement, and preserves zero catch credit. Stale shifts and an immediate repeat grab cannot recover it during release grace. Eight focused checks and 506 default tests passed; four opt-in browser checks skipped. Simulator failure path only; full successful retry is G02-FAIL.02. |

190 accepted. Local receipt for G02-FAIL.01 pending readback; laptop was offline.

Local readback (Dec 19, 5:31 p.m. Mountain): G02-INPUT.02–.05, G02-FAIL.01, F06.02, and F06.03 checked with handoff receipts in Windows TASKS.md. F01.01 remains unchecked; local source checkout unchanged.

| G02-FAIL.02 | claimed | Harvey / 2026-12-20 01:00 UTC | a96d02a9abb28ce8321ba0498ef2f17227b9e12b | `tests/greased-pig-keyboard.test.mjs` only. |

### G02-FAIL.02 verified playtest integration

| G02-FAIL.02 | accepted | Harvey | e709ff2fc4aebb9a9124f3b3319c6cdb6fd8a0db | One continuous keyboard scenario let an actual first grip slip, proved premature and out-of-range retries award nothing, then chased and re-grabbed the same moving pig without restarting. Only the completed live cue awarded one catch, and repeat input did not duplicate it. Nine focused checks and 507 default tests passed; four opt-in browser checks skipped. Regression test only; no new game rules or browser kickoff. |

191 accepted. Local receipt for G02-FAIL.02 pending readback.

Local readback confirmed G02-FAIL.02 in Windows TASKS.md; local source checkout unchanged.

| G02-RULE.01 | claimed | Harvey / 2026-12-20 01:15 UTC | a8dc8575c4a6aeb7973610433446630a6784b887 | `dist/art-prototype/greased-pig/{movement,round-input,score}.mjs` and `tests/greased-pig-rules.test.mjs` only. |

### G02-RULE.01 verified playtest integration

| G02-RULE.01 | accepted | Harvey | 97d51d3b80bac6315ae1cc2b0bca37b81e9aa023 | The shared simulator now calls a pure catch predicate. A live completed cue returns one new catch; a premature, partial, wrong, expired, or already-counted cue returns none. A loose pig chooses a clear route around blocking seats, respects the fence, and waits if all routes are blocked. Thirteen focused checks and 509 default checks passed; four opt-in browser checks skipped. Simulator evidence only; terminal score and playable kickoff are separate. |

192 accepted. Local receipt for G02-RULE.01 pending readback.

Local readback confirmed G02-RULE.01 in Windows TASKS.md; local source checkout unchanged.

| G02-RULE.02 | claimed | Harvey / 2026-12-20 01:15 UTC | 28fde4e8cfb65b86b246c117fa0851e389ba4610 | `dist/art-prototype/greased-pig/round-model.mjs` and `tests/greased-pig-round.test.mjs` only. |

### G02-RULE.02 verified playtest integration

| G02-RULE.02 | accepted | Harvey | 40d3487d9f6db14b6b642de8fb9a04aaa8a372dc | A real confirmed hold ended the standard demo round at one catch for the winning human or farmhand. The official 30-second timeout and a last-input boundary produced zero for an unfinished hold. The result and totals stayed unchanged after repeated inputs and ticks. Three focused checks and 512 default tests passed; four opt-in browser checks skipped. Simulator result only; display and launch are separate. |

193 accepted. Local receipt for G02-RULE.02 pending readback.

Local readback confirmed G02-RULE.02 in Windows TASKS.md; local source checkout unchanged.

| G02-RULE.03 | claimed | Harvey / 2026-12-20 01:15 UTC | 2c98ea007b2b345e3d7d2b1834462e2542c482bd | `dist/art-prototype/greased-pig/{index.html,preview.css,preview.mjs,result-view.mjs}` and `tests/greased-pig-result-view.test.mjs` only. |

### G02-RULE.03 verified playtest integration

| G02-RULE.03 | accepted | Harvey | 8290ff582a83df1762b73a5b1652301a733a3140 | Reusable result UI takes only the simulator's terminal object and displays confirmed totals and the finish or timeout reason. Verified a real catch and the official timeout in Chromium at desktop and emulated phone-landscape sizes; the live pre-result state stays hidden. 514 default tests passed; five opt-in browser tests skipped by default, and the new results browser check passed explicitly. Component harness only; Preview and official roster launch are unchanged. |

194 accepted. Local receipt for G02-RULE.03 pending readback.

Local readback confirmed G02-RULE.03 in Windows TASKS.md; local source checkout unchanged.

| G02-WATCH.01 | claimed | Harvey / 2026-12-20 01:15 UTC | 4356b5dd22fa4173ebb23b5cb49f1406743c50ae | `dist/art-prototype/greased-pig/{bot-intent,round-input}.mjs` and `tests/greased-pig-bot-intent.test.mjs` only. |

### G02-WATCH.01 verified playtest integration

| G02-WATCH.01 | accepted | Harvey | dcfcf3407cfb41effb5977fea5de30799ae6784e | Each bot seat's first decision used ordinary bounded movement and got closer to the moving pig. Continued pursuit reached a legal Grab, waited for a visible cue, and sent a normal Shift without claiming a premature catch. Sixteen focused checks and 517 default tests passed; five opt-in browser checks skipped. No Watch entry or complete bot round claimed. |

195 accepted. Local receipt for G02-WATCH.01 pending readback.

Local readback confirmed G02-WATCH.01 in Windows TASKS.md; local source checkout unchanged.

| G02-WATCH.02 | claimed | Harvey / 2026-12-20 01:15 UTC | ad1048bd0748b2b1a89e17504e616f4a43ae4c25 | `dist/art-prototype/greased-pig/watch-round.mjs` and `tests/greased-pig-watch.test.mjs` only. |

### G02-WATCH.02 verified playtest integration

| G02-WATCH.02 | accepted | Harvey | f8d20d24314fbb7bb028f9f0dc95685b92c04731 | Two bots chased, grabbed and finished a live grip through the standard round simulator. Two seed fixtures recorded genuine one-catch terminal scores; the same seed reproduced the trace. A short timer gave zero and a settled round stopped changing. Eight focused and 519 default tests passed; five opt-in browser checks skipped. No browser launch claimed. |

196 accepted. Local receipt for G02-WATCH.02 pending readback.

Local readback confirmed G02-WATCH.02 in Windows TASKS.md; local source checkout unchanged.

| G02-WATCH.03 | claimed | Harvey / 2026-12-20 01:20 UTC | 97bc4c5b81c443ed85ebbd22293a4a6ee2bdee39 | `dist/art-prototype/greased-pig/watch-round.mjs` and `tests/greased-pig-watch.test.mjs` only. |

### G02-WATCH.03 verified playtest integration

| G02-WATCH.03 | accepted | Harvey | b14d031a57ab8ffbd349b51d11ee885eb884b9c8 | The seeded exhibition left the first hold one cue short. The simulator released the pig at its real deadline without credit. The same bot chased, re-grabbed and completed a fresh grip through ordinary controls; the engine issued exactly one catch without resetting the clock or injecting a score. Nine focused and 520 default tests passed; five opt-in browser checks skipped. No Watch launch yet. |

197 accepted. Local receipt for G02-WATCH.03 pending readback.

Local readback confirmed G02-WATCH.03 in Windows TASKS.md; local source checkout unchanged.

| G02-SOLO.01 | claimed | Harvey / 2026-12-20 01:30 UTC | cdb33d0d2c6d161a9ea2d9d0e033549f83fbb6bd | `dist/art-prototype/greased-pig/solo-round.mjs` and `tests/greased-pig-solo.test.mjs` only. |

### G02-SOLO.01 verified playtest integration

| G02-SOLO.01 | accepted | Harvey | dbad0806b25306761fa22ed90ef1c3df42315738 | Solo assigns exactly one human-controlled seat and one farmhand in the same simulator used by Watch. Attempts to submit the farmhand's movement or Grab through the human adapter could not take its seat. Ordinary human inputs won one genuine catch; an idle human earned zero when the farmhand won. Nine focused and 523 default tests passed; five opt-in browser cases skipped. Ready lifecycle and roster launch not yet wired. |

198 accepted. Local receipt for G02-SOLO.01 pending readback.

Local readback confirmed G02-SOLO.01 in Windows TASKS.md; local source checkout unchanged.

| G02-SOLO.02 | claimed | Harvey / 2026-12-20 01:30 UTC | aa87b25c5ea102ec7c8c685fd3b43bbfc6c6b74d | `dist/art-prototype/greased-pig/solo-session.mjs` and `tests/greased-pig-solo-session.test.mjs` only. |

### G02-SOLO.02 verified playtest integration

| G02-SOLO.02 | accepted | Harvey | bd8dc8e6982f87e06cd6c94c318adcd28c516d71 | Ready runs only preparation, and one explicit Start mints one round with a single human and one farmhand. The session reads the simulator's clock; hidden ticks and duplicate Start do not spend time or create another round. Verified the exact partial-tick timeout and rejected invalid round identity. Nine focused and 526 default tests passed; five opt-in browser checks skipped. Lifecycle model only; no roster launch. |

199 accepted. Local receipt for G02-SOLO.02 pending readback.

Local readback confirmed G02-SOLO.02 in Windows TASKS.md; local source checkout unchanged.

| G02-SOLO.03 | claimed | Harvey / 2026-12-20 01:35 UTC | aed490836ed93bbb38f37d2c1f54451ad2cb8dc0 | `dist/art-prototype/greased-pig/{solo-session,keyboard,touch-controls}.mjs` and `tests/greased-pig-solo-session.test.mjs` only. |

### G02-SOLO.03 verified playtest integration

| G02-SOLO.03 | accepted | Harvey | ee6d6b1815f52335f6bc8b1a07a1f4946f89565b | Pause cleared held keyboard and touch directions and rejected round inputs while the authoritative clock and poses stayed unchanged. Resume flushed presses made during pause; a fresh press moved the same human seat and the round ID stayed the same. Eight focused and 527 default checks passed; five opt-in browser checks skipped. Session and adapter verification only; no roster launch. |

200 accepted. Local receipt for G02-SOLO.03 pending readback.

Local readback confirmed G02-SOLO.03 in Windows TASKS.md; local source checkout unchanged.

| G02-SOLO.04 | claimed | Harvey / 2026-12-20 01:40 UTC | 3a84d2d4ee330cec07cfd3edb8568c91a8a3de4a | `dist/art-prototype/greased-pig/solo-session.mjs` and `tests/greased-pig-solo-session.test.mjs` only. |

### G02-SOLO.04 verified playtest integration

| G02-SOLO.04 | accepted | Harvey | 78b4b584a6b533f2bf736c82a4c79d3b391cff22 | Canceled an actual in-progress grip after the first correct shift. The simulator was retired before notification; the single cancellation receipt held only party ID, round ID and cancelled status, with no score or progression fields. Reentrant and delayed shifts/ticks could not turn it into a finish; cancel could not overwrite a settled score. Twelve focused and 529 default checks passed; five opt-in browser checks skipped. No roster launch or ranch-write integration claimed. |

201 accepted. Local receipt for G02-SOLO.04 pending readback.

Local readback confirmed G02-SOLO.04 in Windows TASKS.md; local source checkout unchanged.

| G02-SOLO.05 | claimed | Harvey / 2026-12-20 01:45 UTC | 5052badac919148edb3e37fbc02691454ac19ea1 | `dist/art-prototype/greased-pig/solo-session.mjs` and `tests/greased-pig-solo-session.test.mjs` only. |

### G02-SOLO.05 verified playtest integration

| G02-SOLO.05 | accepted | Harvey | e0028ffcdb2491900ee373b9aec81f5e774eaab5 | After a genuine catch, Replay opened a fresh simulator with full clock, original seat poses, loose pig and empty catch ledger. It kept the party, minted a new round ID, and cleared controls. A prior round-bound tick or shift could not change the new round; duplicate Replay and reused IDs left the current round intact. Fourteen focused and 531 default tests passed; five opt-in browser checks skipped. Session only; no roster launch. |

202 accepted. Local receipt for G02-SOLO.05 pending readback.

Local readback confirmed G02-SOLO.05 in Windows TASKS.md; local source checkout unchanged.

| G02-SOLO.06 | claimed | Harvey / 2026-12-20 01:50 UTC | 3d64e335f6ef8ed2ebf76378e04f2489215c4283 | `dist/art-prototype/greased-pig/return-view.mjs`, `dist/art-prototype/travel/home-departure.mjs`, and `tests/greased-pig-home-return.test.mjs` only. |

### G02-SOLO.06 verified playtest integration

| G02-SOLO.06 | accepted | Harvey | 95f440e91ee99cd0dd19026e9896c80cffb4782f | A genuinely completed grip and a cancelled Solo round each exposed Return to ranch only after terminal state. Clicking from the component harness navigated to the real Homestead with captured arrival in Chromium, consuming the saved pose once. Exact x, y and heading, and no official reward eligibility, were checked separately. 533 default tests passed; six opt-in browser checks skipped by default, and the new navigation check passed explicitly. Roster launch is separate. |

203 accepted. Local receipt for G02-SOLO.06 pending readback.

Local readback confirmed G02-SOLO.06 in Windows TASKS.md; local source checkout unchanged.

| G02-SHOT.01 | claimed | Harvey / 2026-12-20 01:55 UTC | 8c367f83c8d41cdc25c04618137c9f7177011fe7 | `dist/art-prototype/greased-pig/{opening-camera,preview}.mjs`, `dist/art-prototype/greased-pig/{index.html,preview.css}`, and `tests/greased-pig-opening.test.mjs` only. |

### G02-SHOT.01 verified playtest integration

| G02-SHOT.01 | accepted | Harvey | 508c7f733cd054cd0d7df7926cb3ed9bb64a4efe | The opening camera fits every real Mud Pen Gate mesh vertex, the entry and the pig. Chromium screenshots of the actual WebGL Preview at 1080 by 760 and 570 by 320 showed the gate opening and a readable entry marker without covering the gate. 534 default tests passed; seven opt-in browser cases skipped by default, and the opening visual check passed explicitly. Preview only; not F01.01 playable-kickoff acceptance. |

204 accepted. Local receipt for G02-SHOT.01 pending readback.

Local readback confirmed G02-SHOT.01 in Windows TASKS.md; local source checkout unchanged.

| G02-SHOT.02 | claimed | Harvey / 2026-12-20 01:55 UTC | fbe3fafc2c015a9d894aabffc1328c11e0fd2a45 | `dist/art-prototype/greased-pig/{action-view.mjs,preview.css}` and `tests/greased-pig-action-view.test.mjs` only. |

### G02-SHOT.02 verified playtest integration

| G02-SHOT.02 | accepted | Harvey | b2f2eec7c812f095ac70838446748a0b685897b3 | The WebGL action component renders the live pen, pig and seats, with a separate visible control rail. At 570 × 320 in Chromium, a genuine chase, touch Grab, partial grip, slip, and successful retry kept the pig label and all controls inside the viewport. The round scored one only after the successful hold. The new browser run passed; 534 default tests passed with eight opt-in skips. Component harness only, not a roster launch. |

205 accepted. Local receipt for G02-SHOT.02 pending readback.

Local readback confirmed G02-SHOT.02 in Windows TASKS.md; local source checkout unchanged.

| G02-ART.03 | claimed | Harvey / 2026-12-20 01:55 UTC | 7e4e49644394aa5124af02bb3556220518342462 | `dist/art-prototype/greased-pig/{action-view,outcome-art}.mjs`, `dist/art-prototype/greased-pig/preview.css`, and `tests/greased-pig-outcome-art.test.mjs` only. |

### G02-ART.03 verified playtest integration

| G02-ART.03 | accepted | Harvey | 22608e16ad19d5cd3e36264b1d1da02ed949a2d3 | Genuine completed and timed-out simulator rounds selected distinct pig poses and visible markers (held and solid-bordered Catch confirmed vs loose and dashed No catch). Rendering twice left both simulator snapshots and scores unchanged. Chromium phone-landscape opt-in check passed; 535 default tests passed with nine opt-in skips. Result camera treatment and roster launch remain separate. |

206 accepted. Local receipt for G02-ART.03 pending readback.

Local readback confirmed G02-SHOT.01, G02-SHOT.02 and G02-ART.03 in Windows TASKS.md.

| G02-SHOT.03 | claimed | Harvey / 2026-12-20 02:00 UTC | 430851cc708cf8ef8fe2d370b3b43f3167493411 | `dist/art-prototype/greased-pig/{action-view,result-camera}.mjs` and `tests/greased-pig-outcome-art.test.mjs` only. |

### G02-SHOT.03 verified playtest integration

| G02-SHOT.03 | accepted | Harvey | 66140f038958f739f5047ada0ef70b045011e93d | Chromium at 1080×760 and 570×320 showed the actual held pig and winning farmer after a catch, and the loose pig after timeout. Both screenshots were inspected at phone-landscape size. Rendering twice did not change the round or score. Three focused checks and 536 default checks passed (nine browser checks opt-in). Component only, not a roster launch. |

207 accepted. Windows TASKS.md receipt pending readback.

Windows readback confirmed G02-SHOT.03 with matching SHA and receipt.

| G02-SHOT.04 | claimed | Harvey / 2026-12-20 01:57 UTC | 6dde5aec012a4bd660d329d67f9e04535d58f5f6 | `dist/art-prototype/greased-pig/{action-view.mjs,preview.css}` and `tests/greased-pig-outcome-art.test.mjs` only. |

### G02-SHOT.04 verified playtest integration

| G02-SHOT.04 | accepted | Harvey | 36e31e293a8eaa219ba9f078c46bfaa87e711e19 | In Chromium at 1080×760 and 570×320, both the system reduced-motion setting and the saved still-camera preference showed the same held-pig catch or loose-pig timeout with no dissolve. Skip cancelled the normal dissolve and showed identical camera framing and result text. Full round snapshots and next-round spawn fixtures stayed unchanged. All three focused checks and 536 default checks passed (nine opt-in skips). Component verification; roster launch remains separate. |

208 accepted. Windows TASKS.md receipt pending readback.

Windows readback confirmed G02-SHOT.04 and its handoff receipt.

| G02-LINK.01 | claimed | Harvey / 2026-12-20 02:10 UTC | 641436d6db571899f7ecdb054e630e01bb294563 | `dist/art-prototype/{lobby/ranch-directory.mjs,showcase/showcase.mjs}` and `tests/ranch-directory.test.mjs` only. |

### G02-LINK.01 verified playtest integration

| G02-LINK.01 | accepted | Harvey | 567891e9905aae908010095f154f23a5b06f84ab | The Showcase roster resolves canonical G02 to the Mud Pen Gate, separately from walkable home stations. Narrow-landscape Chromium opened the roster via Play solo, confirmed the Preview badge and no Watch or Solo link on G02, and clicked View venue through to the actual WebGL scenery without a round or score. Fox practice links stayed unchanged. Eight focused checks including the browser check passed; 537 default checks passed with ten opt-in skips. |

209 accepted. Windows TASKS.md receipt pending readback.

Windows readback confirmed G02-LINK.01 and its handoff receipt.

| G02-LINK.02 | claimed | Harvey / 2026-12-20 02:15 UTC | 507032fa2f7fb12f9c563f12bd88354c7e58af1c | `dist/art-prototype/greased-pig/{playtest.html,playtest.mjs,action-view.mjs,result-view.mjs,preview.css}` and `tests/greased-pig-playtest.test.mjs` only. |

### G02-LINK.02 verified playtest integration

| G02-LINK.02 | accepted | Harvey | ef97ba2319a8a678806dc68ea9c4dfcdb2c231ef | The separate /art-prototype/greased-pig/playtest.html entry uses G02 in both modes. Desktop Chromium clicked Watch, found no human seat or active control rail, and saw the seeded farmhand catch and real one-point result. Phone-landscape Chromium tapped Solo, completed Ready and Start, confirmed one human seat and the round clock, verified pause/resume, then left without a score. Two focused checks including the browser check passed; 538 default checks passed with eleven opt-in skips. The shared directory remains Preview; official readiness and ranch rewards are separate. |

210 accepted. Windows TASKS.md receipt pending readback.

Windows readback confirmed G02-LINK.02 and its handoff receipt.

| F01.01 (G02 only) | claimed | Harvey / 2026-12-20 02:17 UTC | c9f587508801dd87c0d3552c9be0f31d03267365 | `dist/art-prototype/greased-pig/{action-view.mjs,playtest.mjs,preview.css}` and `tests/greased-pig-opening.test.mjs` only; no umbrella acceptance. |

### F01.01 partial playable kickoff evidence (G02)

| F01.01 / G02 | partial | Harvey | 0931e03b58eb4f4a8fa71f6a7fa180e7e2ac79b4 | Greased Pig’s local Watch and Solo launch both frame the actual Mud Pen Gate at kickoff, with its label projected into the canvas. Tested the real WebGL launch at 1080×760 and 570×320, and inspected both narrow screenshots. After two seconds of simulator time the label hides. Three focused checks and 538 default checks passed (12 opt-in skips). The bottom Solo control clips at 570×320 and is a separate G02-QA.02 layout issue. F01.01 remains open for other canonical games; do not count this partial as a completed ticket. |

210 accepted; unchanged. F01.01 stays open.

| G02-QA.01 | claimed | Harvey / 2026-12-20 02:20 UTC | 360a00d1a9cbd32b01e431f78f574729663e846b | `tests/greased-pig-desktop-recovery.test.mjs` only. G02-LINK.03 needs an actual official-mode ranch departure; current playtest route is practice-only. |

### G02-QA.01 verified playtest integration

| G02-QA.01 | accepted | Harvey | 3a3209a550ef1ccf46d5f9b1e9156b148d1332f9 | Desktop Chromium 1080×760 opened the real G02 Solo local playtest and used native keyboard input. The early grip slipped with no result or catch; the player chased again, grabbed, followed both grip prompts, and saw the confirmed 1–0 finish. The test steps the page clock and fixes randomness only; it never injects scores or inputs into the game model. Browser check and 538 default checks passed with thirteen opt-in skips. Desktop emulation was not a physical phone or a Windows-browser test. |

211 accepted. Windows TASKS.md receipt pending readback.

Windows readback confirmed G02-QA.01 and the separate F01.01 partial note.

| G02-QA.02 | claimed | Harvey / 2026-12-20 02:23 UTC | 606f8c5e1b39c2290dec579fa4318fca63ea11cd | `dist/art-prototype/greased-pig/preview.css` and `tests/greased-pig-desktop-recovery.test.mjs` only. |

### G02-QA.02 verified playtest integration

| G02-QA.02 | accepted | Harvey | 4a3df25a5f7aa035cbe5291aed85a414e8f8a58d | At 570×320 in Chromium phone emulation, native touch started the real Solo round, held directional pads, tapped Grab and Shift, and read Pig slipped free with no result. The same round recovered to a confirmed one-point catch. The compact pad kept every control visible and hit-testable at kickoff and at the miss. Desktop keyboard recovery also passed. 538 default checks passed (fourteen opt-in skips); no physical-phone claim. |

212 accepted. Windows TASKS.md receipt pending readback.

Windows readback confirmed G02-QA.02 and its handoff receipt.

| G02-QA.03 | claimed | Harvey / 2026-12-20 02:30 UTC | 5fa40661166140010681b10c41feddee8db7d376 | `dist/art-prototype/{homestead/home.mjs,greased-pig/playtest.html,greased-pig/playtest.mjs}` and `tests/greased-pig-desktop-recovery.test.mjs` only. Add a practice-only departure, no official reward grant. |

### G02-QA.03 verified playtest integration

| G02-QA.03 | accepted | Harvey | 5bc721908edfb7ca5f3199ec343877fae9314172 | Desktop Chromium launched local practice from the actual My Ranch page, captured its departure, completed a real 1–0 Solo result, then used Replay to mint a new round with the full 30-second clock and no result. After movement in the fresh round, Leave and Return to ranch restored the captured station, consumed the departure once, and preserved ranch saves across reload. Three explicit Chromium checks and 538 default checks passed (fifteen opt-in skips). The normal roster and official rewards are unchanged. |

213 accepted. Windows TASKS.md receipt pending readback.

Windows readback confirmed G02-QA.03 and its handoff receipt.

| G02-LINK.03 | claimed | Harvey / 2026-12-20 02:40 UTC | 533ea3294f112517e916a0a064256122a300df8a | `dist/art-prototype/{greased-pig/{home-result.mjs,playtest.mjs,playtest.html},homestead/{home.mjs,plain-results.mjs}}` and `tests/{greased-pig-home-result.test.mjs,greased-pig-desktop-recovery.test.mjs}` only. Keep the normal roster Preview; opt-in verified ranch trial only. |

### G02-LINK.03 verified playtest integration

| G02-LINK.03 | accepted | Harvey | 67d74dce82d0e1b3b31585efd78c286323ab63a1 | Desktop Chromium launched the opt-in recorded G02 trial from My Ranch, completed a real human catch after recovery, wrote one ledger record for the matching round, and showed it on return to the captured ranch position. Extra render ticks did not write again. Focused checks reject a missing departure, wrong activity, party or round, and terminal score without confirmed catch evidence. The practice return check also passed; 540 default checks passed with sixteen opt-in skips. The normal roster remains Preview and no land is awarded. |

214 accepted. Windows TASKS.md receipt pending readback.

Windows readback confirmed G02-LINK.03 with matching SHA and handoff receipt.

| G03-MAP.01 | claimed | Harvey / 2026-12-20 02:49 UTC | 2f1082f0e707e9e29d0cb9f0fab2ef77a7d1dda6 | `dist/art-prototype/rabbit-hunt/venue.mjs` and `tests/rabbit-hunt-venue.test.mjs` only; collision walkthrough toward F01.01. |

### G03-MAP.01 verified playtest integration

| G03-MAP.01 | accepted | Harvey | 70032fad78528b6eb342a1cb7353e525c9a1968d | The canonical G03 venue has a bounded garden, trailhead, narrow gate approach, four raised beds, and a Carrot Patch Gate mesh. A 111-step collision walkthrough reached the authored entry. Tests rejected the yard boundary, a gate post, a diagonal shoulder shortcut and a sweep across a bed while accepting the open row lane. Two focused checks and 542 default checks passed with sixteen opt-in skips. Map collision only: no browser scene or playable kickoff claimed. |

215 accepted. Windows TASKS.md receipt pending readback.

Windows readback confirmed G03-MAP.01 with its matching feature and handoff.

| G02-LINK.04 | claimed | Harvey / 2026-12-20 02:54 UTC | b54a911dd6f6f420435ffc5c028ba8a2a669d2fc | `tests/greased-pig-desktop-recovery.test.mjs` only; verify no ranch writes from Watch, cancellation, duplicated terminal renders or a complete replay. |

### G02-LINK.04 verified playtest integration

| G02-LINK.04 | accepted | Harvey | 807bea503a150057be5e5c9721db5e5ce68dd717 | Desktop Chromium took separate real departures from the opt-in recorded ranch trial. A bot-only Watch finish and a cancelled Solo round each left ranch save bytes unchanged and recorded zero ranch writes. An eligible human catch wrote one ledger entry; extra terminal ticks and a fully completed replay with a new round ID did not write again. Five explicit Chromium checks and 542 default checks passed (seventeen opt-in skips). Test-only commit; no release or roster change. |

216 accepted. Windows TASKS.md receipt pending readback.

Windows readback confirmed G02-LINK.04 in the project tracker.

| G02-QA.04 | claimed | Harvey / 2026-12-20 03:25 UTC | ec3095c89c787117da1951c036a63d03934101c5 | `tests/greased-pig-desktop-recovery.test.mjs` only. Verify actual return and two reloads with one persisted result. |

### G02-QA.04 verified playtest integration

| G02-QA.04 | accepted | Harvey | caa6e27ad4fef9fe125b689593edb1f57e480360 | Desktop Chromium verified a real bot Watch finish without saving, then a genuine eligible Solo catch and return to the captured My Ranch station. Two refreshes showed exactly one Greased Pig entry and retained the same save bytes. The departure was consumed once and neither refresh wrote to the ranch save. Two targeted Chromium cases and 542 default checks passed (seventeen opt-in skips). |

217 accepted. Windows laptop offline: TASKS.md checkbox and handoff receipt pending reconciliation.

| G02-QA.05 | claimed | Harvey / scheduled 2026-12-20 03:30 UTC (expires 04:00 UTC) | a4d63780f69d34a411d64a5ba18069a2c0713d1c | `docs/greased-pig-release-evidence.md` only; run exact-build desktop and landscape browser checks. |

### G02-QA.05 verified playtest integration

| G02-QA.05 | accepted | Harvey | c4dce1aa53383c444a3c23c84c62d5603c352bbe | Evidence in `docs/greased-pig-release-evidence.md` records exact tested build `cfb41c359c7f50c0908c363f2a934f0fa6ffb0f1`, commands, desktop Chromium keyboard, and emulated 570×320 landscape touch. Nine real Chromium cases and nine supporting checks passed with no skips; 542 default tests passed with seventeen opt-in skips. Documentation only: the canonical roster remains Preview until G02-LINK.05; no physical-phone or LAN verification. |

218 accepted. Windows laptop offline: G02-QA.04 and G02-QA.05 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G02-LINK.05 | claimed | Harvey / scheduled 2026-12-20 04:00 UTC (expires 04:30 UTC) | ef1a92e71a09649919b65a7a0911c5d70541130c | `dist/art-prototype/lobby/ranch-directory.mjs`, `dist/art-prototype/greased-pig/playtest.mjs`, and `tests/ranch-directory.test.mjs` only. Expose verified local Watch and Solo while retaining scenery Preview. |

G02-LINK.05 claim scope also includes `tests/greased-pig-playtest.test.mjs` to update its pre-promotion assertion without weakening the no-evidence fallback check.

### G02-LINK.05 verified playtest integration

| G02-LINK.05 | accepted | Harvey | f1ac7192318670b54bcbbc4afa95453d8ffed2aa | The canonical Greased Pig Showcase card now offers local Watch and Play solo on the strength of G02-QA.05's exact-build receipt, and retains View venue. Missing or mismatched evidence leaves the card Preview-only. Desktop and emulated landscape Chromium followed the real card links to bot-only Watch and one-player practice; the standalone chooser and recorded My Ranch return also passed. No official mode, land reward, physical device or LAN claim. Focused: 12 passed (3 Chromium, 4 other opt-ins not run); default: 543 passed, 17 opt-in skips. |

219 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, and G02-LINK.05 TASKS.md checkboxes and handoff receipts pending, in that order.

| G03-MAP.02 | claimed | Harvey / scheduled 2026-12-20 04:30 UTC (expires 05:00 UTC) | e37fd4e5ea598a4fd431a76c4b78217ed92f523e | `dist/art-prototype/rabbit-hunt/venue.mjs` and `tests/rabbit-hunt-venue.test.mjs` only; authored roles and safe restart poses. |

### G03-MAP.02 verified playtest integration

| G03-MAP.02 | accepted | Harvey | 2432084091bf11be9765a8c0328b40da47076b68 | The rabbit and farmer each have a separate collision-free start facing the authored take-carrot point, with a clear lane toward it. Restart returns each role to a fresh copy of its original pose even after the prior actor moves. Four focused venue checks and 545 default Node tests passed; seventeen opt-in checks were skipped. Map anchors only: no browser scene, gameplay, or F01.01 kickoff claim. |

220 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, and G03-MAP.02 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-MAP.03 | claimed | Harvey / scheduled 2026-12-20 05:00 UTC (expires 05:30 UTC) | de7d9004025ca9abf340940c6d94f2f12caaa209 | `dist/art-prototype/rabbit-hunt/venue.mjs` and `tests/rabbit-hunt-venue.test.mjs` only; safe return route and station validation. |

### G03-MAP.03 verified playtest integration

| G03-MAP.03 | accepted | Harvey | 8dbcf1b4045549c15880381cb4f86384a6917507 | Both authored roles can traverse the safe exit via the open Carrot Patch Gate and return to the original trailhead facing the path in. Swept and stepped probes covered every segment. Wrong-station, distant, and obstructed activation cannot return a pose; successful returns yield a fresh pose copy. Six focused Node checks and 547 default checks passed; seventeen opt-ins skipped. Map model only, not a browser or completed game round. |

221 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, and G03-MAP.03 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-ART.01 | claimed | Harvey / scheduled 2026-12-20 05:30 UTC (expires 06:00 UTC) | 866502f2c6d879874e1638d6921542e8b40649f4 | `dist/art-prototype/rabbit-hunt/{idle-set.mjs,index.html,preview.mjs,preview.css}` and `tests/rabbit-hunt-idle-set.test.mjs` only; standalone 3D scenery preview. |

### G03-ART.01 verified playtest integration

| G03-ART.01 | accepted | Harvey | 9c169a96430cbea514fb289d617823804d4cbda8 | The standalone G03 Preview renders the authored gate, four collision-aligned garden rows, whole carrot, rabbit, burrow, and stash crate with existing meshes. Three numbered landmarks and their legend fit without scrolling at 570×320; screenshots inspected at that landscape size and 1080×760. Actual WebGL and Preview-only labels verified. Four focused checks passed including real Chromium; 550 default Node checks passed with eighteen opt-in skips. No input, scoring, playable kickoff, or directory link added. |

222 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, and G03-ART.01 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-ART.02 | claimed | Harvey / scheduled 2026-12-20 06:00 UTC (expires 06:30 UTC) | 55f98d1f312f6943928fd594a7212fe39b3f7196 | `dist/art-prototype/rabbit-hunt/{prop-preview.mjs,index.html,preview.mjs,preview.css}` and `tests/rabbit-hunt-idle-set.test.mjs` only; visual fixture, no result or score. |

### G03-ART.02 verified playtest integration

| G03-ART.02 | accepted | Harvey | e89e832802a1c8d935d4567ca1870fb8b56d87ee | The controlled Preview toggles Ready (plus symbol, carrot in the row) and Busy (arrow symbol, same carrot at the rabbit, explicitly not banked). Its 3D marker follows the carrot and returns to its start. No score, result, or storage write. Five focused checks passed, including real Chromium toggles at desktop and 570×320 emulated landscape; the cue fits without scrolling. All 551 default tests passed with eighteen opt-in skips. No playable controls or F01.01 kickoff claim. |

223 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, and G03-ART.02 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-INPUT.01 | claimed | Harvey / scheduled 2026-12-20 06:30 UTC (expires 07:00 UTC) | ef8ff26ab998ccdc598d632da2dcd57df9942c1d | `dist/art-prototype/rabbit-hunt/round.mjs` and `tests/rabbit-hunt-round.test.mjs` only; ordinary take action through shared ownership. |

### G03-INPUT.01 verified playtest integration

| G03-INPUT.01 | accepted | Harvey | cc86a791f5c88532cb87376d4440f68c1f5a906d | The standard G03 input reducer moves exactly one eligible carrot ID from the row into the rabbit's hand using the shared ownership rule. Repeated take, full hands, wrong role, missing item, long reach, and reach through a bed leave the state unchanged. Fourteen focused map/input/ownership tests and 553 default checks passed; eighteen browser opt-ins skipped. This is a simulator action with fixture positions; no movement adapter, browser play mode, or score added. |

224 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, and G03-INPUT.01 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-INPUT.02 | claimed | Harvey / scheduled 2026-12-20 07:00 UTC (expires 07:30 UTC) | 383e920bba5b218392aa4ffef749d30e385a1ce8 | `dist/art-prototype/rabbit-hunt/round.mjs` and `tests/rabbit-hunt-round.test.mjs` only; simulator movement and derived attachment. |

### G03-INPUT.02 verified playtest integration

| G03-INPUT.02 | accepted | Harvey | e25591b97653f058a7824fb59a6f90e378bb7dcd | Changed `dist/art-prototype/rabbit-hunt/round.mjs` and `tests/rabbit-hunt-round.test.mjs`. From the authored spawn, bounded simulator moves reach the carrot; the same held ID follows position and facing through the rows without another ownership record. Bed collision and invalid input preserve the snapshot. Ten focused tests and 555 default checks passed; eighteen opt-in skips, clean staged diff. No drop, score, browser controls, or physical-device test. |

225 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, and G03-INPUT.02 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-INPUT.03 | claimed | Harvey / scheduled 2026-12-20 07:30 UTC (expires 08:00 UTC) | 83165c1521417e56631f8eb3053d0de802793a1c | `dist/art-prototype/rabbit-hunt/{venue,round,idle-set}.mjs` and `tests/rabbit-hunt-round.test.mjs` only; bank the held carrot at the same burrow shown in the preview. |

### G03-INPUT.03 verified playtest integration

| G03-INPUT.03 | accepted | Harvey | f14ec6d7f3831be4d06adb0c1681ab12ce0cb488 | Changed `dist/art-prototype/rabbit-hunt/{venue,round,idle-set}.mjs` and `tests/rabbit-hunt-round.test.mjs`. An ordinary drop within reach of the authored burrow releases the same carrot into the round's bank once; distant, wrong-role, wrong-carrot and repeated drops change nothing. From-spawn take, route, near-miss and recovery proved by simulator tests. Fifteen focused and 556 default tests passed; eighteen default opt-ins skipped. No score/result, browser controls, or physical-device claim. |

226 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, and G03-INPUT.03 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-INPUT.04 | claimed | Harvey / scheduled 2026-12-20 08:00 UTC (expires 08:30 UTC) | a716aa94cce47678a8b06d17ab91d3c4b6e71634 | `dist/art-prototype/rabbit-hunt/{round-input,keyboard}.mjs` and `tests/rabbit-hunt-keyboard.test.mjs` only; keyboard to shared controller adapter. |

### G03-INPUT.04 verified playtest integration

| G03-INPUT.04 | accepted | Harvey | d620ef65a72daecff12d3dff3348338a6f4b948f | Added `dist/art-prototype/rabbit-hunt/{round-input,keyboard}.mjs` and `tests/rabbit-hunt-keyboard.test.mjs`. Arrows/WASD and E/Space reach the actual burrow and bank once via the same adapter callable by bots. EventTarget keyboard route matched direct intent state step-by-step; keyup, blur, auto-repeat and disposal checks passed. Thirteen focused and 558 default tests passed; eighteen default opt-ins skipped. No browser entry, touch or real bot scheduling yet. |

227 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, and G03-INPUT.04 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-INPUT.05 | claimed | Harvey / scheduled 2026-12-20 08:30 UTC (expires 09:00 UTC) | 8de2c7a4e8eae663f2fea9f47d39616b51ba3277 | `dist/art-prototype/rabbit-hunt/touch-controls.mjs` and `tests/rabbit-hunt-touch.test.mjs` only; shared input with landscape interruption checks. |

### G03-INPUT.05 verified playtest integration

| G03-INPUT.05 | accepted | Harvey | 28a10284170cfff58574fd757b9ba841412f91b7 | Added `dist/art-prototype/rabbit-hunt/touch-controls.mjs` and `tests/rabbit-hunt-touch.test.mjs`. Chromium at 740×360 used touch direction holds and taps to take and bank the same carrot via the keyboard adapter's shared actions. Blur and rotation to portrait and back neutralized a held direction; a fresh press resumed. Focused event tests also cover visibility, cancellation, capture loss, and portrait taps. Both focused tests passed; 559 default tests passed with nineteen opt-in skips. Test harness only, not public Solo or a physical-device test. |

228 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, and G03-INPUT.05 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-FAIL.01 | claimed | Harvey / scheduled 2026-12-20 09:00 UTC (expires 09:30 UTC) | 866a450fd276ee5a76181ff32916d58f9f76646d | `dist/art-prototype/rabbit-hunt/round.mjs` and `tests/rabbit-hunt-round.test.mjs` only; standard tag and recoverable loose carrot in simulator. |

### G03-FAIL.01 verified playtest integration

| G03-FAIL.01 | accepted | Harvey | f9ad4a82de54c489aa38b6f9082ff7058b207bc7 | Changed `dist/art-prototype/rabbit-hunt/round.mjs` and `tests/rabbit-hunt-round.test.mjs`. A farmer who approaches through ordinary movement can tag only within clear reach. Tag releases exactly the held carrot at the rabbit's last valid foot position without banking; repeated, distant, obstructed, or wrong-role tags do nothing. The same ID is recoverable by explicit take with no duplicate or credit. Nine focused checks and 561 default tests passed; nineteen opt-in skips. Normal interact-to-recover is still G03-FAIL.02. |

229 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, and G03-FAIL.01 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-FAIL.02 | claimed | Harvey / scheduled 2026-12-20 09:30 UTC (expires 10:00 UTC) | 7e26abe7e46aede4b345dd858e5171dc52d99b38 | `dist/art-prototype/rabbit-hunt/round-input.mjs` and `tests/rabbit-hunt-keyboard.test.mjs` only; normal interact picks up a reachable loose carrot. |

### G03-FAIL.02 verified playtest integration

| G03-FAIL.02 | accepted | Harvey | 8b3cff5da43cc951b410bd4fa1f80f99b07c60ab | Changed `dist/art-prototype/rabbit-hunt/round-input.mjs` and `tests/rabbit-hunt-keyboard.test.mjs`. After an ordinary farmer tag, E fails from out of reach, retrieves the same loose ID on approach without a restart or credit, then banks it exactly once at the burrow. The same interact adapter serves touch; the new recovery fixture was exercised with keyboard events, not on a physical phone. Eleven focused checks and 562 default tests passed; nineteen opt-in skips. |

230 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, and G03-FAIL.02 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-RULE.01 | claimed | Harvey / scheduled 2026-12-20 10:00 UTC (expires 10:30 UTC) | 823cea578fd4719dbabba84a4d347adb2b9f23af | `dist/art-prototype/rabbit-hunt/score.mjs` and `tests/rabbit-hunt-score.test.mjs` only; confirmed banking count and opposite-seat rule. |

### G03-RULE.01 verified playtest integration

| G03-RULE.01 | accepted | Harvey | 11e0f7cbe9a9ca0a77c5c38ce007fd0842ea176b | Added `dist/art-prototype/rabbit-hunt/score.mjs` and `tests/rabbit-hunt-score.test.mjs`. The pure score reads unique confirmed carrot IDs stashed at the burrow. A real pickup, farmer tag, recovery and drop just outside reach earn zero, and the accepted drop earns one. Duplicate and off-target receipts do not add credit. The bot-role helper selects the opposite seat; actual bot scheduling and terminal results remain separate. Twelve focused and 564 default tests passed; nineteen opt-in skips. |

231 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, and G03-RULE.01 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-RULE.02 | claimed | Harvey / scheduled 2026-12-20 10:30 UTC (expires 11:00 UTC) | 023f86167e1bb821d6a658c81e7454da662c4a51 | `dist/art-prototype/rabbit-hunt/round-model.mjs` and `tests/rabbit-hunt-round-model.test.mjs` only; official completion and timeout snapshot. |

### G03-RULE.02 verified playtest integration

| G03-RULE.02 | accepted | Harvey | 4cc82843ecf27ff907074fdfa73f175a782a64b6 | Added `dist/art-prototype/rabbit-hunt/round-model.mjs` and `tests/rabbit-hunt-round-model.test.mjs`. One confirmed burrow stash completes the standard simulator round; the host clock's deadline instead produces timeout and excludes any carried carrot. Both results and totals are frozen; later action and clock events leave the first result unchanged. Tests compared a legal bank one millisecond before deadline with a rejected drop at the deadline. Twelve focused and 567 default tests passed; nineteen opt-in skips. No result UI, host integration, or deployment. |

232 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, and G03-RULE.02 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-RULE.03 | claimed | Harvey / scheduled 2026-12-20 11:00 UTC (expires 11:30 UTC) | 961974e0f9fcdf2b6872e60783deca98171917be | `dist/art-prototype/rabbit-hunt/result-view.mjs` and `tests/rabbit-hunt-result-view.test.mjs` only; terminal-result rendering and browser receipt. |

### G03-RULE.03 verified playtest integration

| G03-RULE.03 | accepted | Harvey | 4d4c0c35c4787a25777ad6a160dc2088b16ec66c | Added `dist/art-prototype/rabbit-hunt/result-view.mjs` and `tests/rabbit-hunt-result-view.test.mjs`. Accessible result component consumes only the terminal status, reason and tally. Real simulator fixtures in Chromium show one stashed carrot on completion and zero on timeout while holding one; during play or restart the card is hidden. Both focused view tests passed at desktop and emulated 570×320 landscape, along with three model checks and 568 default tests (twenty opt-in skips). Renderer verified in a harness; Preview and public routes remain unchanged. |

233 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, and G03-RULE.03 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-WATCH.01 | claimed | Harvey / scheduled 2026-12-20 11:30 UTC (expires 12:00 UTC) | 7b124e3fb94adc70da7d1d9bca47f076ec6cf717 | `dist/art-prototype/rabbit-hunt/{bot-intent,round}.mjs` and `tests/rabbit-hunt-bot-intent.test.mjs` only; pure decisions through shared collision, input and tag range. |

### G03-WATCH.01 verified playtest integration

| G03-WATCH.01 | accepted | Harvey | 0f130fde9f0bc6529b39a31b767d82b9e2732cf2 | Changed `dist/art-prototype/rabbit-hunt/{bot-intent,round}.mjs` and `tests/rabbit-hunt-bot-intent.test.mjs`. The rabbit bot's first ordinary move advances toward the authored carrot; after pickup it routes around a blocking bed. A farmer using ordinary pursuit and tag actions can drop the same carrot without scoring, and the rabbit proposes the correct loose take. Eleven focused and 570 default tests passed; twenty opt-in skips. No seeded round scheduler, Watch entry, or deployment. |

234 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, and G03-WATCH.01 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-WATCH.02 | claimed | Harvey / scheduled 2026-12-20 12:00 UTC (expires 12:30 UTC) | a67e5863d83b80694a01e2bb2295595162937ef9 | `dist/art-prototype/rabbit-hunt/watch-round.mjs` and `tests/rabbit-hunt-watch-round.test.mjs` only; deterministic two-bot driver of the standard simulator. |

### G03-WATCH.02 verified playtest integration

| G03-WATCH.02 | accepted | Harvey | 2cb463758b3837f216bce5739405b4c7540abeac | Added `dist/art-prototype/rabbit-hunt/watch-round.mjs` and `tests/rabbit-hunt-watch-round.test.mjs`. Two bots use the standard simulator clock and ordinary legal actions; the seed varies only farmer reaction cadence. Three seeds banked one genuine carrot and matched independent replay of all accepted actions and results; a short deadline finalized zero before input. Seven focused and 572 default tests passed; twenty opt-in skips. No recovery scenario, browser entry, or deployment. |

235 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, and G03-WATCH.02 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-WATCH.03 | claimed | Harvey / scheduled 2026-12-20 12:30 UTC (expires 13:00 UTC) | e41f171ff8031b2c30e89ce19072437f525e2f0d | `dist/art-prototype/rabbit-hunt/watch-round.mjs` and `tests/rabbit-hunt-watch-round.test.mjs` only; seeded Watch miss and recovery. |

### G03-WATCH.03 verified playtest integration

| G03-WATCH.03 | accepted | Harvey | 97e9f598607fe6f3d6665b5fdae4e5ffdb08b3ca | Changed `dist/art-prototype/rabbit-hunt/watch-round.mjs` and `tests/rabbit-hunt-watch-round.test.mjs`. The optional seeded recovery scenario uses normal bot inputs: the farmer legally tags the hesitant rabbit, the same dropped carrot is recovered, and only a real burrow deposit scores. Three seeds replayed exactly through a second standard simulator. 573 default tests passed; 20 opt-in skips. Not wired into browser Watch; no deployment. |

236 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, and G03-WATCH.03 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-ART.03 | claimed | Harvey / scheduled 2026-12-20 13:00 UTC (expires 13:30 UTC) | de483890c18f8db94d8e4d322a2d4f5ad89a6091 | `dist/art-prototype/rabbit-hunt/{prop-preview.mjs,preview.mjs,index.html}` and `tests/rabbit-hunt-idle-set.test.mjs` only; bind resolved props to simulator outcomes. |

### G03-ART.03 verified playtest integration

| G03-ART.03 | accepted | Harvey | 2213677a679761f4d2b5f8aa43b705675eeb2366 | Changed `dist/art-prototype/rabbit-hunt/{index.html,preview.mjs,prop-preview.mjs}` and `tests/rabbit-hunt-idle-set.test.mjs`. Read-only resolved scene draws a genuinely banked carrot at the burrow and a genuinely dropped carrot at its timeout position. Distinct symbols and labels verified at 1080×760 desktop and 570×320 emulated landscape in Chromium WebGL; no round mutation or writes. Six focused tests and 574 default tests passed; 20 opt-in skips in the default run. Venue still Preview; no deployment. |

237 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, and G03-ART.03 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-SOLO.01 | claimed | Harvey / scheduled 2026-12-20 13:30 UTC (expires 14:00 UTC) | f607bbb5785964e7d05d53a46a169a5a9eec2c42 | `dist/art-prototype/rabbit-hunt/solo-round.mjs` and `tests/rabbit-hunt-solo-round.test.mjs` only; reserve one human-controlled seat. |

### G03-SOLO.01 verified playtest integration

| G03-SOLO.01 | accepted | Harvey | 107d4b217b5aecf70137ca14c1d57487ac54516e | Added `dist/art-prototype/rabbit-hunt/solo-round.mjs` and `tests/rabbit-hunt-solo-round.test.mjs`. The normal keyboard adapter controls the assigned rabbit seat and cannot submit for the farmer; the farmhand acts on its own authored seat via the same standard simulator. A keyboard run banked one carrot, and a rabbit farmhand banked independently with the idle human farmer still at zero. Nine focused and 576 default tests passed; 20 opt-in skips in the default run. Ready and round clock remain G03-SOLO.02; no browser launch or deployment. |

238 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, and G03-SOLO.01 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-SOLO.02 | claimed | Harvey / scheduled 2026-12-20 14:00 UTC (expires 14:30 UTC) | f1b157920b4e0c3cb1e28d932c12e28671792cb1 | `dist/art-prototype/rabbit-hunt/{solo-round,solo-session}.mjs` and `tests/rabbit-hunt-solo-session.test.mjs` only; Ready and authoritative clock. |

### G03-SOLO.02 verified playtest integration

| G03-SOLO.02 | accepted | Harvey | 5fbafbd64a63574ac378851d68f0a2a71cad8c60 | Changed `dist/art-prototype/rabbit-hunt/{solo-round,solo-session}.mjs` and `tests/rabbit-hunt-solo-session.test.mjs`. Ready is preparation only; explicit Start mints one identity with the correct human and farmhand seats. Fragmented ticks match whole ticks, hidden/stale work is ignored, and the simulator settles the exact deadline before a simultaneous farmhand decision. Twelve focused and 580 default tests passed; 20 opt-in skips. Pause/Resume, browser launch and deployment not included. |

239 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, and G03-SOLO.02 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-SOLO.03 | claimed | Harvey / scheduled 2026-12-20 14:30 UTC (expires 15:00 UTC) | f33234a389390d7a0dfe467d97c4e5f1d940f16f | `dist/art-prototype/rabbit-hunt/solo-session.mjs` and `tests/rabbit-hunt-solo-session.test.mjs` only; Pause and Resume. |

### G03-SOLO.03 verified playtest integration

| G03-SOLO.03 | accepted | Harvey | 1ded4d4266d53a45eb0326dc9f80c8e156fdbdaf | Changed `dist/art-prototype/rabbit-hunt/solo-session.mjs` and `tests/rabbit-hunt-solo-session.test.mjs`. Tested the real keyboard and touch adapters against the session: Pause and Resume clear held directions, paused inputs are rejected, and a 45-second paused tick leaves the same round, seats and clock untouched. Fractional time resumes from where it stopped. Eleven focused and 581 default tests passed; 20 opt-in skips. Browser UI, Cancel and deployment not included. |

240 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, and G03-SOLO.03 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-SOLO.04 | claimed | Harvey / scheduled 2026-12-20 15:00 UTC (expires 15:30 UTC) | 4d7cd9511632c52f95b9cc78a316f8f4112dcbb3 | `dist/art-prototype/rabbit-hunt/solo-session.mjs` and `tests/rabbit-hunt-solo-session.test.mjs` only; terminal cancellation. |

### G03-SOLO.04 verified playtest integration

| G03-SOLO.04 | accepted | Harvey | 543de635e8efc1fad92aafb644fe82f37497ec19 | Changed `dist/art-prototype/rabbit-hunt/solo-session.mjs` and `tests/rabbit-hunt-solo-session.test.mjs`. Active and paused rounds retire before notifying the host, even with the real carrot ready to deposit. The sole cancellation receipt contains only party ID, round ID and cancelled status, no scores or progression; reentrant and delayed drops or timer ticks cannot create a finish. Cancel also cannot replace a settled result. Thirteen focused and 584 default tests passed; 20 opt-in skips. No new ranch persistence path, browser launch or deployment. |

241 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, and G03-SOLO.04 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-SOLO.05 | claimed | Harvey / scheduled 2026-12-20 15:30 UTC (expires 16:00 UTC) | 7bd875dbf5b54c19c4ca30c4e455aa698203f439 | `dist/art-prototype/rabbit-hunt/solo-session.mjs` and `tests/rabbit-hunt-solo-session.test.mjs` only; replay from confirmed result. |

### G03-SOLO.05 verified playtest integration

| G03-SOLO.05 | accepted | Harvey | 44053b7dce9c6d8dc5c4e3ed6c4d7c178c8c9502 | Changed `dist/art-prototype/rabbit-hunt/solo-session.mjs` and `tests/rabbit-hunt-solo-session.test.mjs`. Replay after a real carrot deposit or timeout opens fresh authored objects and an exact fresh clock; it rejects any previously issued round ID, delayed input and ticks from the old round, and attempts to replay a paused or cancelled round. The previous result remains unchanged. Sixteen focused and 586 default tests passed; 20 opt-in skips in the default run. No browser launch or deployment. |

242 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, G03-SOLO.04, and G03-SOLO.05 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-SOLO.06 | claimed | Harvey / scheduled 2026-12-20 16:00 UTC (expires 16:30 UTC) | 59212aa77f0c1ab996e9f23aabaed0e5baf9a78e | `dist/art-prototype/rabbit-hunt/return-view.mjs`, `dist/art-prototype/travel/home-departure.mjs` and `tests/rabbit-hunt-home-return.test.mjs` only; saved return route on both terminal outcomes. |

### G03-SOLO.06 verified playtest integration

| G03-SOLO.06 | accepted | Harvey | 3defa99658fe7dc8595377a54b4551580cca29d8 | Changed `dist/art-prototype/rabbit-hunt/return-view.mjs`, `dist/art-prototype/travel/home-departure.mjs` and `tests/rabbit-hunt-home-return.test.mjs`. Completion and Cancel show a Return to ranch link in the component harness. Chromium desktop click and emulated phone-landscape tap both opened the real Homestead with captured arrival; focused tests confirmed exact x/y/heading is consumed once, never an official reward route. 588 default tests passed (21 opt-in skips); the new browser case passed explicitly. Showcase entry and deployment remain separate. |

243 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, G03-SOLO.04, G03-SOLO.05, and G03-SOLO.06 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-SHOT.01 | claimed | Harvey / scheduled 2026-12-20 16:30 UTC (expires 17:00 UTC) | 36dfe5bf9974527f6a367644457630c02ad1f648 | `dist/art-prototype/rabbit-hunt/{idle-set.mjs,preview.mjs,preview.css,index.html}` and `tests/rabbit-hunt-idle-set.test.mjs` only; establishing gate framing. |

### G03-SHOT.01 verified playtest integration

| G03-SHOT.01 | accepted | Harvey | 95e6c30402334d71be389dd2fc1387e8ca4f8f87 | Changed `dist/art-prototype/rabbit-hunt/{idle-set.mjs,index.html,preview.css,preview.mjs}` and `tests/rabbit-hunt-idle-set.test.mjs`. The establishing view fits actual gate vertices and both opening seats and puts a readable Start badge on Carrot Patch Gate. Chromium rendered the Preview at desktop 1080×760 and emulated landscape 570×320; projection also passed at 455×165. Seven focused tests including WebGL; 589 default passed with 21 opt-in skips. Still Preview, not an F01.01 playable kickoff or a deployment. |

244 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, G03-SOLO.04, G03-SOLO.05, G03-SOLO.06, and G03-SHOT.01 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-SHOT.02 | claimed | Harvey / scheduled 2026-12-20 17:00 UTC (expires 17:30 UTC) | 7b8df4239c0f97277ffea4594057e6809326d156 | `dist/art-prototype/rabbit-hunt/action-view.mjs`, `dist/art-prototype/rabbit-hunt/action.css`, `tests/rabbit-hunt-action.test.mjs` only; live action framing. |

### G03-SHOT.02 verified playtest integration

| G03-SHOT.02 | accepted | Harvey | 1863b000b49c2df8a05ac20916ce5a86c79e416b | Changed `dist/art-prototype/rabbit-hunt/action-view.mjs`, `dist/art-prototype/rabbit-hunt/action.css`, `tests/rabbit-hunt-action.test.mjs`. Read-only WebGL action view frames both actors and the live carrot. A 570×320 Chromium run tapped the real Interact control, kept the moving target and five touch controls visible, and showed the farmer’s legal tag dropping the original carrot before stash with no score. A focused simulation check followed the same carrot through recovery and banking. Two focused checks passed; 590 default passed, 22 opt-in skips. Component only; no roster promotion, deployment, or F01.01 credit. |

245 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, G03-SOLO.04, G03-SOLO.05, G03-SOLO.06, G03-SHOT.01, and G03-SHOT.02 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-SHOT.03 | claimed | Harvey / scheduled 2026-12-20 17:30 UTC (expires 18:00 UTC) | 7bbcb9c0c3536f1a6c5f5b2cd4ee02a6dde7a2b9 | `dist/art-prototype/rabbit-hunt/action-view.mjs`, `tests/rabbit-hunt-action.test.mjs` only; terminal result camera. |

### G03-SHOT.03 verified playtest integration

| G03-SHOT.03 | accepted | Harvey | be3ad854ef172bd5169b78205589cd99e12ee1db | Changed `dist/art-prototype/rabbit-hunt/action-view.mjs`, `tests/rabbit-hunt-action.test.mjs`. The action view frames the actual terminal carrot at the burrow on a completed deposit or where it was left on timeout; no score, timer, or actor state changes. Desktop 1080×760 and emulated landscape 570×320 Chromium rendered both real outcomes with their matching cue and disabled controls. Four focused checks passed; 591 default passed, 23 opt-in skips. Component only; no roster promotion, deployment, or F01.01 credit. |

246 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, G03-SOLO.04, G03-SOLO.05, G03-SOLO.06, G03-SHOT.01, G03-SHOT.02, and G03-SHOT.03 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-SHOT.04 | claimed | Harvey / scheduled 2026-12-20 18:00 UTC (expires 18:30 UTC) | 2fc06a8a928939e9f8d80e5a34571dea11de9a32 | `dist/art-prototype/rabbit-hunt/action-view.mjs`, `dist/art-prototype/rabbit-hunt/action.css`, `tests/rabbit-hunt-action.test.mjs` only; motion preference and Skip. |

### G03-SHOT.04 verified playtest integration

| G03-SHOT.04 | accepted | Harvey | d5df9a0c4f2b5aed59af07cc0ab27ed62de5b15c | Changed `dist/art-prototype/rabbit-hunt/action-view.mjs`, `dist/art-prototype/rabbit-hunt/action.css`, `tests/rabbit-hunt-action.test.mjs`. The result shows immediately; only the optional canvas dissolve animates. Saved Still Camera and system reduced motion each bypass it. Chromium at 570×320 compared terminal snapshot, cue, and replay spawn across normal Skip, saved Still Camera, and system reduced motion. Keyboard Skip returned focus to the cue without submitting any game input. Five focused checks passed; 591 default passed, 24 opt-in skips. Component only; no roster promotion, deployment, or F01.01 credit. |

247 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, G03-SOLO.04, G03-SOLO.05, G03-SOLO.06, G03-SHOT.01, G03-SHOT.02, G03-SHOT.03, and G03-SHOT.04 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-LINK.01 | claimed | Harvey / scheduled 2026-12-20 18:30 UTC (expires 19:00 UTC) | dcf842406c87c837d5e7080a14e6a0c60942ff9c | `dist/art-prototype/lobby/ranch-directory.mjs`, `tests/ranch-directory.test.mjs` only; canonical scenery Preview. |

### G03-LINK.01 verified playtest integration

| G03-LINK.01 | accepted | Harvey | 21575439ea6d3ad7a2a203c6aea6ea092d335219 | Changed `dist/art-prototype/lobby/ranch-directory.mjs`, `tests/ranch-directory.test.mjs`. The canonical G03 row resolves Carrot Patch Gate and one scenery link, with no Solo, Watch, official round, alias, or added walkable lobby stop. Chromium inspected the real Showcase row with the software-rendered ranch animation stopped, followed its resolved link, and rendered the non-playable WebGL preview at desktop 1080×760 and emulated landscape 570×320. Nine focused model checks and one targeted browser check passed; 592 default passed, 25 opt-in skips. The unchanged full Greased Pig browser flow timed out in this run with live showcase rendering; no Greased Pig delivery claim. No deployment or F01.01 credit. |

248 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, G03-SOLO.04, G03-SOLO.05, G03-SOLO.06, G03-SHOT.01, G03-SHOT.02, G03-SHOT.03, G03-SHOT.04, and G03-LINK.01 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-LINK.02 | claimed | Harvey / scheduled 2026-12-20 19:00 UTC (expires 19:30 UTC) | ea2651a83034b6e06b0abac52b3ff2f652dac868 | `dist/art-prototype/rabbit-hunt/playtest.html`, `dist/art-prototype/rabbit-hunt/playtest.css`, `dist/art-prototype/rabbit-hunt/playtest.mjs`, `tests/rabbit-hunt-playtest.test.mjs` only; private entry points, directory readiness unchanged. |

### G03-LINK.02 verified playtest integration

| G03-LINK.02 | accepted | Harvey | e8b6572482fcd0771dfe60bf35fefd261acb832b | Changed `dist/art-prototype/rabbit-hunt/playtest.html`, `dist/art-prototype/rabbit-hunt/playtest.css`, `dist/art-prototype/rabbit-hunt/playtest.mjs`, `tests/rabbit-hunt-playtest.test.mjs`. The standalone Rabbit Hunt playtest buttons route to G03 in Watch or Solo. Desktop Chromium Watch had two bots, no controls, a real one-carrot result, and no writes. Emulated 570×320 Solo claimed one human Rabbit and one farmer bot, had no round clock on Ready, started one round, preserved its ID over pause/resume, and showed a no-score return on cancellation. Two focused checks passed; 593 default passed, 26 opt-in skips. Showcase remains scenery-only until release evidence, no ranch reward or official receipt yet. No deployment or F01.01 credit. |

249 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, G03-SOLO.04, G03-SOLO.05, G03-SOLO.06, G03-SHOT.01, G03-SHOT.02, G03-SHOT.03, G03-SHOT.04, G03-LINK.01, and G03-LINK.02 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-LINK.03 | claimed | Harvey / scheduled 2026-12-20 19:30 UTC (expires 20:00 UTC) | a93a674e5c3638d4598223a848279b4b88a27a31 | `dist/art-prototype/rabbit-hunt/home-result.mjs`, `dist/art-prototype/rabbit-hunt/playtest.mjs`, `dist/art-prototype/rabbit-hunt/playtest.html`, `dist/art-prototype/homestead/home.mjs`, `dist/art-prototype/homestead/plain-results.mjs`, `tests/rabbit-hunt-home-result.test.mjs` only; recorded Home trial receipt, no land or Showcase release. |

### G03-LINK.03 verified playtest integration

| G03-LINK.03 | accepted | Harvey | 6a88475b0abf8d64e7357937c9f80d5a8521f28b | Changed `dist/art-prototype/rabbit-hunt/home-result.mjs`, `dist/art-prototype/rabbit-hunt/playtest.mjs`, `dist/art-prototype/rabbit-hunt/playtest.html`, `dist/art-prototype/homestead/home.mjs`, `dist/art-prototype/homestead/plain-results.mjs`, `tests/rabbit-hunt-home-result.test.mjs`. An opt-in My Ranch QA departure arms only the first local human-Rabbit Solo round; a real bank into the burrow with matching trip, party, activity and round IDs records one plain result and no land or mastery. The real simulator deposit produced one write in the integration check, and mismatched, replaced, or unsubstantiated outcomes produced none. Desktop Chromium verified Home to armed round; previous Watch and Solo browser checks also passed. Seven focused checks; 595 default passed, 27 opt-in skips. Browser refresh persistence and broader cancel/replay comparison remain separate tickets. Showcase remains Preview, no deployment or F01.01 credit. |

250 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, G03-SOLO.04, G03-SOLO.05, G03-SOLO.06, G03-SHOT.01, G03-SHOT.02, G03-SHOT.03, G03-SHOT.04, G03-LINK.01, G03-LINK.02, and G03-LINK.03 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-LINK.04 | claimed | Harvey / scheduled 2026-12-20 20:00 UTC (expires 20:30 UTC) | 7e800ebdbeec0cd20628b5c106c7cb4580320c82 | `tests/rabbit-hunt-home-result.test.mjs` only; save comparison for Watch, Cancel and replay. |

### G03-LINK.04 verified playtest integration

| G03-LINK.04 | accepted | Harvey | 6acd1ac9c214f50051a212fea7054261fbe34a49 | Changed `tests/rabbit-hunt-home-result.test.mjs` only. Compared exact saved data before and after scored Watch, a cancelled carry, one genuine human deposit with the game clock and farmer active, duplicate acceptance, fresh replay, and a second real deposit in replay. Only the original eligible human result added one entry; unrelated saves stayed identical. Desktop Chromium additionally compared real browser storage after a scored Watch with a valid Home trip in its URL and after cancelling the subsequently armed Solo. Four focused checks passed; 596 default passed, 27 opt-in skips. Tests only; Showcase remains Preview, no deployment or F01.01 credit. |

251 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, G03-SOLO.04, G03-SOLO.05, G03-SOLO.06, G03-SHOT.01, G03-SHOT.02, G03-SHOT.03, G03-SHOT.04, G03-LINK.01, G03-LINK.02, G03-LINK.03, and G03-LINK.04 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-QA.01 | claimed | Harvey / scheduled 2026-12-20 20:30 UTC (expires 21:00 UTC) | 370be3bd7745f422573c4e5971f9c8c11bb69eff | `tests/rabbit-hunt-playtest.test.mjs` only; real desktop keyboard success and farmer recovery. |

### G03-QA.01 verified playtest integration

| G03-QA.01 | accepted | Harvey | 0087d40068928968a06fd548196a74236c16d4d5 | Changed `tests/rabbit-hunt-playtest.test.mjs` only. Desktop Chromium (1080×760) opened the served Solo entry and used actual keyboard controls and the real farmer bot. An exposed carry was tagged and dropped with no score; a separate round carried to cover and banked, displaying the genuine burrow finish and exactly one carrot, unchanged after extra frames. Only animation frame time was controlled. Tested runtime build `a0335bc69eacc9d71bffd933b35c9847b5452c6c` and exact candidate tree `7b322504b2da6abf3f6c9e61cecab7ce3aeae452`. One focused browser case and 596 default tests passed; 28 opt-in cases skipped in the default run. No physical Wi-Fi, official kickoff, Showcase promotion, or deployment claim. |

252 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, G03-SOLO.04, G03-SOLO.05, G03-SOLO.06, G03-SHOT.01, G03-SHOT.02, G03-SHOT.03, G03-SHOT.04, G03-LINK.01, G03-LINK.02, G03-LINK.03, G03-LINK.04, and G03-QA.01 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-QA.02 | claimed | Harvey / scheduled 2026-12-20 21:00 UTC (expires 21:30 UTC) | 2bccc49d7a99e1574c57c5e597ea216a9ed844d5 | `tests/rabbit-hunt-playtest.test.mjs` only; narrow landscape touch recovery. |

### G03-QA.02 verified playtest integration

| G03-QA.02 | accepted | Harvey | 68295438037e8c56422d74c7187aa7dd862cfb33 | Changed `tests/rabbit-hunt-playtest.test.mjs` only. Emulated 570×320 landscape Chromium with reduced motion: entered Solo using touch, verified all five touch targets were visible and hittable, picked up the carrot, saw the farmer cause a real drop and the clear recovery cue, collected the loose carrot twice in the same round, and earned one point only on burrow deposit. Native browser touch drove the production controller; only RAF time was controlled. All four playtest tests passed (including desktop keyboard and Watch); 596 default tests passed and 29 opt-in skipped. Tested runtime build `e99c2d312d540499e7702f2041547135aad8908f`, test tree `9b48df618c1c2e1cb2e0b2ad362ff6433a8a1e38`. No physical-device, Wi-Fi, official kickoff, Showcase promotion, or deployment claim. |

253 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, G03-SOLO.04, G03-SOLO.05, G03-SOLO.06, G03-SHOT.01, G03-SHOT.02, G03-SHOT.03, G03-SHOT.04, G03-LINK.01, G03-LINK.02, G03-LINK.03, G03-LINK.04, G03-QA.01, and G03-QA.02 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-QA.03 | claimed | Harvey / scheduled 2026-12-20 21:30 UTC (expires 22:00 UTC) | 7481c82f4be44737bd54f83d673df74b1bcbda92 | `tests/rabbit-hunt-playtest.test.mjs` only; real browser ranch return and replay. |

### G03-QA.03 verified playtest integration

| G03-QA.03 | accepted | Harvey | 6bd9e4dadb4ce4a0c2cbe49323798c080c47c913 | Changed `tests/rabbit-hunt-playtest.test.mjs` only. Desktop Chromium started the actual recorded Home trip, cancelled while carrying a carrot, used the real Return to ranch link, landed at the captured noticeboard station and consumed the departure marker with unchanged persistent save. In a separate genuine keyboard finish, Replay opened a different round with fresh carrot, full clock, no result or return link, and no stale input. Emulated landscape and Watch tests also passed. Five playtest tests and 596 default tests passed; 30 opt-in cases skipped in default run. Runtime build `87023bb0e678f121d33c681332a48d854282962f`, test tree `e3c6573149332fc198cb8302833b2a96e02ae63e`. No deployment, physical Wi-Fi or promotion. |

254 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, G03-SOLO.04, G03-SOLO.05, G03-SOLO.06, G03-SHOT.01, G03-SHOT.02, G03-SHOT.03, G03-SHOT.04, G03-LINK.01, G03-LINK.02, G03-LINK.03, G03-LINK.04, G03-QA.01, G03-QA.02, and G03-QA.03 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-QA.04 | claimed | Harvey / scheduled 2026-12-20 22:00 UTC (expires 22:30 UTC) | 59c437c4bf0c0c9e7b8e7b88c334466d6bbb6689 | `tests/rabbit-hunt-home-result.test.mjs` only; game save and refresh browser QA. |

### G03-QA.04 verified playtest integration

| G03-QA.04 | accepted | Harvey | 2bc97223d118c805e3454dbbc41b302fe7c104cb | Changed `tests/rabbit-hunt-home-result.test.mjs` only. Desktop Chromium showed a scored Watch leaving the ranch save unchanged, and a separate legitimate Home Solo trip recorded nothing on pickup, recorded one result on actual keyboard burrow deposit, and returned to the captured noticeboard. My Ranch displayed one result and identical saved bytes after each of two reloads. The departure was consumed and no other persistent key changed. Five focused tests passed (two served-browser cases); 596 default passed, 31 opt-in skipped. Runtime build `43f34807384ce3ec1080594057093fc09d282b52`, exact test tree `6920808a0d59e98eb7e814fd8b859075abcc6379`. No device Wi-Fi, Showcase promotion or deployment claim. |

255 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, G03-SOLO.04, G03-SOLO.05, G03-SOLO.06, G03-SHOT.01, G03-SHOT.02, G03-SHOT.03, G03-SHOT.04, G03-LINK.01, G03-LINK.02, G03-LINK.03, G03-LINK.04, G03-QA.01, G03-QA.02, G03-QA.03, and G03-QA.04 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.

| G03-QA.05 | claimed | Harvey / scheduled 2026-12-20 22:30 UTC (expires 23:00 UTC) | ac151b1097fa4c8555bd5852884828373b4b20b5 | `docs/rabbit-hunt-release-evidence.md` only; canonical release evidence. |

### G03-QA.05 verified playtest integration

| G03-QA.05 | accepted | Harvey | 866ce708ad8b2e3faa5225bc19d5f645561d3319 | Canonical evidence in `docs/rabbit-hunt-release-evidence.md` records exact build `2118e5332583d2e75ae31fd7f838b6fb48978ea4`, commands and observed results. Six served Chromium cases plus seven supporting checks passed; desktop keyboard and emulated 570×320 touch both ran the real game. Default suite: 596 passed, 31 opt-in skips. Documentation only; Showcase remains Preview until G03-LINK.05. No physical device, Wi-Fi, official kickoff or deployment claim. |

256 accepted. Windows laptop offline: G02-QA.04, G02-QA.05, G02-LINK.05, G03-MAP.02, G03-MAP.03, G03-ART.01, G03-ART.02, G03-INPUT.01, G03-INPUT.02, G03-INPUT.03, G03-INPUT.04, G03-INPUT.05, G03-FAIL.01, G03-FAIL.02, G03-RULE.01, G03-RULE.02, G03-RULE.03, G03-WATCH.01, G03-WATCH.02, G03-WATCH.03, G03-ART.03, G03-SOLO.01, G03-SOLO.02, G03-SOLO.03, G03-SOLO.04, G03-SOLO.05, G03-SOLO.06, G03-SHOT.01, G03-SHOT.02, G03-SHOT.03, G03-SHOT.04, G03-LINK.01, G03-LINK.02, G03-LINK.03, G03-LINK.04, G03-QA.01, G03-QA.02, G03-QA.03, G03-QA.04, and G03-QA.05 TASKS.md checkboxes and handoff receipts pending reconciliation, in that order.
