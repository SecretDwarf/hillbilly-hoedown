# Hillbilly Hoedown · first full demo master plan

**World rule:** Your ranch is a personal, expandable home. A minigame may take place there, at a neighbor’s farm, or in a separate fairground, creek, or track map. Playing it can change what is visible at home without placing the arena on your property. Show players the authored fully built ranch in Showcase; show them *their* actual land in My Ranch and the supper flyover.

**Release scope:** The first full demo requires [all 44 distinct games](first-demo-44-game-production-board.md), with real 3D Watch and Solo proofs. The home-to-Hen/Hay/Creek route below is the first integration checkpoint, not the full demo. The map queue is not a claim the venues already work. The approved starting build is the current private playtest: Hen Roundup and Buck the Hay have 3D Watch/Solo views. Granny’s starter home, earned squares, saved building and custom courses are not yet shipped.

## 1. The full demo someone should be able to play

1. **Arrive home.** Begin on one authored land square with Granny’s porch, a barn, protected paths, named chests, wardrobe, settings and a noticeboard. Granny gives a simple job. An optional intro camera shows the porch, barn door and exit road; skip drops the player at the same start.
2. **Travel to a game.** Use the road or noticeboard to visit an off-property map. First route: **Hen House → Hay Yard → Creek Dock**, with home accessible between games. Each venue has an unmistakable start, objective, controls, timer/roles when relevant, finish, and return. Watch previews the actual bot round. Solo uses the same rules with one human seat; no other human is required.
3. **See the result at home.** Examples: deliver an egg to the porch basket, stack bales in a barn display bay, add a delivered melon to the supper table. These are smaller visual traces of what happened, not copied arenas and not replacements for player-placed items. A fully loaded wagon is not shown after a partial round. Cancel never awards a change.
4. **Earn a land square.** Suggested prototype cadence: the first accepted objective in a distinct eligible game earns a square claim; no square for Watch, idle play, cancel or replaying the same receipt. Let players choose an adjacent eligible square; don't silently add one. Show the boundary and preserve exits. Land growth begins while learning games; it is separate from the mastery gate for editing. Exact reward cadence is a tuning decision, not locked design.
5. **Mastery opens the tools.** Keep the authored default available. After actual human base-game skill proofs, unlock Build Mode and Course Workshop. On earned land, preview, place, rotate, undo, and save one structure. Separately, clone and test-drive one custom Shopping Cart Slalom course on a workshop practice map. Custom courses do not award official mastery or land in this prototype.
6. **Ring supper.** Fly from the original porch past the actual newly claimed land and visible results to Granny’s table. Show only changes in this save. Keep a reduced-motion cut option, readable captions and a skip. Return to My Ranch, not Showcase. Restore Default, My Ranch, and the custom course independently after reload.

The first integration checkpoint uses three actual off-property game venues plus one workshop test course. Call any smaller build a preview; the first full demo is not complete until all 44 game rows pass. A second human building or playing over LAN, public matchmaking, economy, and other course families are later gates.

## 2. Delegation board, ordered by dependency

Each ticket has one owner, one branch and one visible acceptance check. Harvey owns shared launcher, menu, renderer hooks, routing, result integration and merging. Ticket branches must not silently edit the same files. Record exact test, base commit, final commit, files and limits. No ZIP, paid services, new deployment, or direct main merge.

| ID | Hand off to | Specific thing to deliver | Acceptance before integration |
| --- | --- | --- | --- |
| DEMO-HOME | Starter Homestead / world artist | One porch/barn land-square scene, marked boundary and road exit; Barn locker for settings, wardrobe and readable chest interaction anchors. | Walk from spawn to each anchor and to the exit. No concealed interactive point or placement blockers on the path. |
| DEMO-LAND | Ranch Builder / layout systems | Tile grid, an adjacent-square preview/claim and a locked boundary; one building footprint and protected exits. Save owns a set of tiles, a furniture layout and undo records separately. | One fresh profile sees one square; one verified claim adds exactly one adjacent square; reload and undo place/move retain the correct tile and exits. Invalid/duplicate requests do nothing. |
| DEMO-RESULT | Ranch Mastery / progression | Versioned result receipt applied to a proposed grant, mastery proof and optional visual trace as different outputs. | Watch, Cancel, idle and custom runs produce no official reward. Duplicate receipt cannot award twice. Full outcome traces are never inferred from partial scores; mastery uses human evidence. |
| DEMO-TRAVEL | 3D Maps / wayfinding | Scene directory, sign/road/noticeboard, arrival pose, exit pose and post-round home return snapshot. Map state is independent of the home tile set. | Enter Hen, Hay and Creek from either the sign or directory, then return to the same home approach without moving or resetting furniture. Closed activities cannot launch. |
| DEMO-HEN | Minigame map builder + separate asset owner | Clone existing Hen pen as off-property venue. Set fence/gate, spawn, clear lane, marked catch pen, scoreboard safe area and exit. Reuse hen sprites/meshes and farmer animation. | Show one authentic chase and catch, a miss/recovery, actual results, start/exit and return. Browser and landscape framing prove the hen is readable. |
| DEMO-HAY | Minigame map builder + animation owner | Hay Yard staging, two wagon positions, toss/catch/stack markers, a recoverable drop location, role swap and a side-on camera. Adapt current real relay. | Play both positions with one human and bot fill; see a physical bale travel and stack exactly once. First wagon alone cannot masquerade as a full relay. |
| DEMO-CREEK | Minigame map builder + vehicle/tool owner | Separate Creek Dock: near loading bank, stable cushioned raft slots, gentle current, recovery net, far-bank basket and exit. | Deliver at least one melon to the far basket using the real pass/load/steer loop; a melon on the raft doesn't count. A dropped melon can be recovered; no reset of My Ranch. |
| DEMO-TOOLS | Interaction specialist | One data-driven action vocabulary: Inspect/Use, Carry/Place, contextual tool prompts, selected item highlight, cancel, sensible disabled reasons, keyboard and touch. First build tools: plot stake preview/claim, hammer placement/rotate, and undo. Game-specific tools: catch cue (Hen), toss/catch/stack (Hay), pass/paddle (Creek). | Prompts match the object and input, wrong actions cannot affect another station, held input releases on blur/rotation, and cancel cannot place/spend anything. Keep broad tool inventory out until these prove useful. |
| DEMO-EFFECTS | Props/animals artist | Small earned visuals: porch egg basket, barn hay pile with actual bale count, melon on the table, Goose idle/greeting. Reuse existing model variants; separate placement previews/locked signs from earned props. | Empty/partial/full states are visually distinct and show the same score as the receipt. No overlap with user edits, walking route, or Goose stuck in an entrance. |
| DEMO-CAMERA | Visuals/cutscenes | Four reusable shots: porch arrival, short travel transition, close actionable gameplay/reveal, personalized sunset supper flyover. Story events feed the camera; camera never authors results. | Pause/skip/still-cuts work; return/spawn never changes after skipping; shot list filters out nonexistent land/rewards and captions fit landscape. |
| DEMO-COURSE | Course Workshop | Separate slalom practice venue: clone an official layout, start, numbered gates, finish, visual bounds, test-drive and save/reload own course. Use one vehicle and existing controls. | One valid variant can be edited and driven end to end. Reject blocked/overlapping/reversed layouts and preserve the official copy and official score. |
| DEMO-QA | Harvey | Final integration tree, desktop and narrow landscape previews, deterministic Watch runs and a fresh My Ranch acceptance recording/checklist. | From new profile, finish the walkthrough above without a dead end: one plot claim, two traces, one placed object, one saved custom course, actual flyover, cancel/no-reward, reload/default intact. Report remaining physical device and LAN gaps. |

### Contracts that keep the handoffs independent

- **Home state:** `ownedTiles`, `layout`, `decorativeTraces`, `blueprints` and `mastery` are distinct. Traces render into reserved display anchors or as reviewable suggestions; they never move owned furniture. Use protected seams/paths between tiles. Layout actions validate against owned tiles first. Retain the authored default unchanged.
- **Venue definition:** room/map ID, station art and colliders, start/exit anchors, objective, roles, allowed inputs, score and terminal event, bot fallback for showcase, and a wide/close camera framing note. Maps submit one real normal completion, timeout as applicable, or cancel. Core effects and rewards are applied outside the venue on accepted receipts.
- **Reward/camera:** fresh qualifying receipt → one eligible grant and one repeatable display update, if applicable; skip duplicate IDs and never replay old results as new events. Flyover uses actual land, props, and world changes. Editor currency is not introduced in this slice.
- **Showable:** real 3D geometry for objective/actor/prop, readable controls and state without color alone, real win/fail/recovery, route back, one meaningful screenshot and tests. Use existing assets before asking for brand-new art. One map can have several games; each game still gets its own spawn, rule preset and camera proving its distinctive action.

## 3. Per-minigame map queue

This is the briefing queue for future map chats. Entries grouped in a row share **scenery**, not rules. Assign a narrow new venue/game brief at a time instead of one giant “make all maps” task. First demo IDs above take precedence. Hen Roundup is an existing pilot; it is **not** a substitute for Fox’n da Hen House.

| Venue / map pack | Individual games to commission | Reusable assets / interaction focus |
| --- | --- | --- |
| **Henhouse Yard (first demo: Hen Roundup)** | Fox’n da Hen House; Greased Pig; Sheep Herdin’; Goat Getaway; Cow Tippin’; Chargin’ Cow; Farmer’s Dog; Farmers vs. Coyotes | Pens, gates, direction arrows and animal routes. Define per game which gates/animals matter. |
| **Garden Plot & Burrows** | Rabbit Hunt / Carrot Heist; Gopher Catchin’; Plantin’; Sprinkler Scramble | Carrot rows, burrow marks, harvest basket, valves and runoff. Visible picked/ready/watered states. |
| **Creek Dock (first demo: Watermelon Ferry)** | Watermelon Ferry; Redneck Fishing | Dock, padded raft, catch net, basket, bank, wake, fishing reaction markers. |
| **Hay Yard (first demo: Buck the Hay)** | Buck the Hay; Barn Painting | Wagon and bale layers; separate paint boards, step/ladder and coverage feedback. |
| **Farm Kitchen and Dairy** | Little Red Hen; Butcher the Cow; Drink the Most Milk; Make Butter; Make Bread; Pie Cookin’; Chili Cook-Off | Shared counters, oven, churn, serving surfaces and role markers. Readable process steps; food prep stylized and non-graphic. |
| **Feed Store & Mail Road** | Feed Store Run; Mailbox Makeover; Paper Route | Store aisles/register, order card, gates, mailbox variants, delivery bike and trays. |
| **Workshop & Water Tower** | Windmill Repair; Water Tower Dash | In-game part sockets, visible rotor/state changes, safe route anchors, climb/platform markers. |
| **Track & Cart Lot (first workshop: Shopping Cart Slalom)** | Shopping Cart Slalom; Tractor Pull; Demolition Derby; Mud Bog; Sack Race | Swappable venue layouts: numbered gates, recovery lanes, wheel ruts, pull distance and finish banners. |
| **County Fair / Yard** | Hillbilly Golf; Tug of War; Cornhole with Real Corn; Kick the Can; Tin Can Shootout; Chew the Can; Junkyard Jamboree | Boards, cans/beanbags, target pegs, rope line, prop sorting trays and score sightlines. |
| **Porch & Fair Stage** | Truth or Dare: Farm Edition; Porch Band; Firework Fiasco | Fixed prompt deck with skip, beat marker, crowd sightlines and purely fictional light-show timing; no free-form chat needed. |
| **Ranch-wide** | Farmer | Medley uses already proven routes and jobs, then supper bell; do not build another kitchen or garden. |

The roster above references [the original 44-concept list and gameplay proofs](flyover-showcase-plan.md#roster-and-minimum-on-screen-proof). Add an explicit exception when a concept needs a distinct map; don't count a scenery reskin as another working activity.

### What to delegate next

1. Adjust **DEMO-HOME / DEMO-LAND**: one starter tile; no assumption the homestead includes game arenas. Keep existing starter scene/placement tasks if they already fit.
2. Start **DEMO-TRAVEL** and **DEMO-CREEK** as independent map work; keep Hen/Hay gameplay engines. In parallel define **DEMO-RESULT** and the first porch/barn visual traces.
3. Add **DEMO-TOOLS**, then **DEMO-CAMERA** and **DEMO-EFFECTS** around actual data from one finished round. Start with the Hen travel → result → home trace seam.
4. Add the validated course test-drive and run the whole fresh-save checklist. Stop expanding the roster until the current demo loop works without hand-waving.
