# All 44 minigames · first full demo production board

**Release gate:** All 44 named games below are required in the first full demo. The Hen/Hay/Creek trip is an integration checkpoint, not a smaller demo scope. Existing Hen Roundup is a playable proof of the shared architecture; it does not substitute for Fox’n da Hen House or count as a 45th required minigame. Existing 2D or LAN prototypes are references, not automatic release passes.

## One game is complete only when six items are checked

- **M** — real 3D map: named spawn, boundaries/collisions, readable landmarks, return point.
- **I** — actual interaction: usable controls, clear goal, legitimate failure or recovery and end state.
- **A** — assets: actor, props, and graded states. Reuse shared environments and figures rather than build 44 separate art packs.
- **W** — Watch: bots use the same rules, with an establishing view, action view and real result. No canned scores.
- **S** — Solo: one human can enter from the ranch and complete a round; bots fill remaining roles when needed. Menu, cancel, replay, and same-station return work.
- **Q** — verified: deterministic mechanic tests, desktop/landscape browser playthrough, and result applies at most once. A home effect can use an existing reserved display anchor. A game need not get its own bespoke land reward or public multiplayer mode for this release.

The common menu, home travel and saves, land claims, builder, one custom course, and actual supper flyover remain part of the [full demo checklist](full-first-demo-checklist.md). Custom course/editor work isn't 44 additional maps. Build and verify by venue families with one playable standard mode each; alternate modes, ranked play, and larger-network groups remain later.

The names and IDs are fixed for coordination below. Each row notes what its map, interaction, assets and visual proof need; unverified boxes deliberately remain blank. The production owner can split row tasks by existing chat: map/collision, gameplay/tools, visual assets, cutscene, then Harvey joins and tests them.

## 1. Barnyard and animal games

### 01. Fox’n da Hen House
- **Map/assets:** Coop, fox approach, escape gaps.
- **Interaction:** Fox attempts a snatch; defender herds hens to safety. Recover one loose hen.
- **Camera/result:** Show the chase from fence height and tally saved versus stolen. Hen Roundup does not count for this.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 02. Greased Pig
- **Map/assets:** Mud pen, puddles, gate.
- **Interaction:** Chase, grab and hold; pig escapes early grabs. Recover and try again.
- **Camera/result:** Keep the pig and grip cue in frame; show the confirmed catch.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 03. Rabbit Hunt / Carrot Heist
- **Map/assets:** Garden rows, rabbit burrow, stash.
- **Interaction:** Steal and carry a carrot to cover; the farmer can recover it before stash.
- **Camera/result:** Track the carried carrot; count only carrots banked.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 04. Sheep Herdin’
- **Map/assets:** Pasture, two gates, two marked pens.
- **Interaction:** Steer the flock with positioning; back off and recover stragglers.
- **Camera/result:** Use an overhead flock shot; count animals in the correct pen.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 05. Goat Getaway
- **Map/assets:** Barn alley, ramps, low fence.
- **Interaction:** Run and jump as a goat through one route with a recoverable missed gate.
- **Camera/result:** Frame the landing and show a clean finish versus a missed marker.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 06. Cow Tippin’
- **Map/assets:** Soft straw paddock, cartoon balance mat.
- **Interaction:** Time a push in a clearly fictional balance challenge; a mistimed push resets the attempt.
- **Camera/result:** Show wind-up and meter together; use a soft comic finish.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 07. Chargin’ Cow
- **Map/assets:** Open paddock, safe zones, dust cue.
- **Interaction:** Read the warning, dodge, recover from a near miss, survive one round.
- **Camera/result:** Keep the approaching cow and escape lanes on screen; tally safe dodges.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 08. Farmer’s Dog
- **Map/assets:** Yard, picture sign, dropped bale or basket.
- **Interaction:** Issue one picture command; dog finds and returns an item around an obstacle.
- **Camera/result:** Show owner, dog and pickup together; confirm the real delivery.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 09. Farmers vs. Coyotes
- **Map/assets:** Fence lane, gap, protected hen pen.
- **Interaction:** Close a gap or shoo a coyote; recover a hen that escapes through it.
- **Camera/result:** Show changing fence state and count protected hens.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 10. Gopher Catchin’
- **Map/assets:** Garden mound grid, signs, pop-ups.
- **Interaction:** React to a genuine pop-up; a decoy or late catch should not count.
- **Camera/result:** One angle covers the entire grid; show good catches and misses.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 11. Chew the Can
- **Map/assets:** Goat stall, can props, cue board.
- **Interaction:** Use a timing window to land a cartoon chew; misses cost time.
- **Camera/result:** Close-up on the goat and cue; count correct bites only.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 12. Redneck Fishing
- **Map/assets:** Fishing pier, water marker, landing basket.
- **Interaction:** Read a bite, reel/deftly land the fish or lose it on bad timing.
- **Camera/result:** Show the line and basket; only landed fish count.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

## 2. Kitchen, jobs, and the creek

### 13. Little Red Hen
- **Map/assets:** Grain bin, mill, work surface.
- **Interaction:** Complete a short grain → flour → finished-food chain. Wrong input is recoverable.
- **Camera/result:** Frame station handoffs and show the finished product, not steps clicked.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 14. Butcher the Cow
- **Map/assets:** Stylized food-prep bench, labeled cuts and baskets.
- **Interaction:** Sort/portion cartoon food props against an order card; correct wrong bins.
- **Camera/result:** Non-graphic presentation; finished receipt shows matching portions.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 15. Drink the Most Milk
- **Map/assets:** Dairy table, cups and splash animation.
- **Interaction:** Time a cartoon drinking input; rushed input spills instead of scoring.
- **Camera/result:** Show fill and spill clearly; count only successful sips.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 16. Make Butter
- **Map/assets:** Churn, bowl, butter mold.
- **Interaction:** Keep a steady churn rhythm until it sets; overdoing it slows progress.
- **Camera/result:** Show cream changing to a pressed pat and grade consistency.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 17. Make Bread
- **Map/assets:** Shared prep table, oven, serving counter.
- **Interaction:** Finish one Bakery Showdown order using knead/proof/bake then slicing or toast.
- **Camera/result:** Show one real oven/finish beat and score correct order plus loaf quality.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 18. Pie Cookin’
- **Map/assets:** Bake Shed, filling bowls, crimp board, oven.
- **Interaction:** Start with fill, crimp and bake in a short Cookin’ round; save full prep and extra modes for later.
- **Camera/result:** Show final crust and actual judgment; late or uneven bake is recoverable before serve.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 19. Chili Cook-Off
- **Map/assets:** Two stoves, spices, tasting spoons.
- **Interaction:** Use a shared order, adjust thickness/spice after a tasting cue, then serve.
- **Camera/result:** Show Granny’s request and compare both real recipe results.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 20. Barn Painting
- **Map/assets:** Small barn face, porch step, roller and brush.
- **Interaction:** Match a paint card; repaint a wrong panel with a time cost.
- **Camera/result:** Reveal incorrect/bare panels; speed breaks only perfect ties.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 21. Plantin’
- **Map/assets:** Seed rack, grow beds, watering can and basket.
- **Interaction:** Plant, water, harvest and fill a specified basket; wrong crops don’t fill the order.
- **Camera/result:** Show ripe crop and basket count separately; leave extras visible.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 22. Buck the Hay
- **Map/assets:** Off-property Hay Yard, two wagons, snap slots.
- **Interaction:** Toss, catch, stack, recover a drop, and swap roles. Existing solo 3D round is the baseline.
- **Camera/result:** Show bale flight and actual stacked count; preserve the tested home trace.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 23. Feed Store Run
- **Map/assets:** Labeled aisles, four-slot cart, register.
- **Interaction:** Pick one correct order, put back a mistake and quick-scan at checkout.
- **Camera/result:** Use a readable order/receipt and score correct items, with complete orders first.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 24. Watermelon Ferry
- **Map/assets:** Separate Creek Dock, raft, cushioned slots, net, far basket.
- **Interaction:** Pass/load, steer through current, recover a dropped melon, and unload on the far bank.
- **Camera/result:** Follow the raft then cut to the basket. Only unloaded melons count; next in development.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 25. Mailbox Makeover
- **Map/assets:** Granny’s gate, parts tray, mailbox and flag.
- **Interaction:** Diagnose a flag fault, fit the part and operate it to test. Wrong part stays fixable.
- **Camera/result:** Show before/after and score actual functional checks.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 26. Farmer
- **Map/assets:** Crossroads job board, existing chore stations and supper.
- **Interaction:** Give three independent short chores; finish any order before the supper bell.
- **Camera/result:** Show the real table/outcomes at bell time. Reuse proven work, not a second ranch.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

## 3. Roads, track, and county fair

### 27. Tractor Pull
- **Map/assets:** Pull lane, tractor, sled and distance posts.
- **Interaction:** Hold to build power, ease off when tires spin. Same tractor for all.
- **Camera/result:** Side shot keeps sled and markers visible. Score distance, not speed.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 28. Demolition Derby
- **Map/assets:** Small enclosed track, cartoon carts and damage markers.
- **Interaction:** Drive, bump, recover from a spin, and outlast one opposing bot.
- **Camera/result:** Show lane and damage clearly; no cinematic finish before the sim settles.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 29. Shopping Cart Slalom
- **Map/assets:** Standard course, numbered gates, start and finish.
- **Interaction:** Steer through gates in order; recover a missed gate. Standard run is also the eventual workshop sample.
- **Camera/result:** Track gates ahead of the cart. Show the official result separately from custom runs.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 30. Mud Bog
- **Map/assets:** Two lanes, shallow ruts and deep patches.
- **Interaction:** Choose a line and recover traction; a bad route slows but needn’t end the run.
- **Camera/result:** Show mud depth and stuck/recovered states; count the finish.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 31. Paper Route
- **Map/assets:** Road loop, blue bike, bundles and separate trays.
- **Interaction:** Deliver to correct marked boxes; recover a missed or wrong drop.
- **Camera/result:** Follow the bike to a tray and show a real delivery checklist.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 32. Hillbilly Golf
- **Map/assets:** One improvised hole, slope, obstacle and cup.
- **Interaction:** Aim and use a power input; recover from an obstacle hit.
- **Camera/result:** Follow the ball to the cup and score actual strokes.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 33. Tug of War
- **Map/assets:** Short field, rope, center line and team markers.
- **Interaction:** Time pulls against a farmhand; mistiming gives visible ground.
- **Camera/result:** Center the rope crossing and score the resolved tug.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 34. Sack Race
- **Map/assets:** Two short lanes, sacks and finish tape.
- **Interaction:** Time hops, stumble on bad rhythm, recover and cross the line.
- **Camera/result:** Keep both runners visible and finish only when the player crosses.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 35. Cornhole with Real Corn
- **Map/assets:** Two painted boards, bags and throw line.
- **Interaction:** Set aim/power; distinguish board, hole and miss with real landing.
- **Camera/result:** Show the bag arc and board from the same angle; count actual bag locations.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 36. Kick the Can
- **Map/assets:** Small hiding yard, can, return base.
- **Interaction:** One short hide/find cycle. Kicking the can is a different objective from goat chewing it.
- **Camera/result:** Show the kick or defensive tag and a clear round winner.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 37. Tin Can Shootout
- **Map/assets:** Midway booth, six-can stack and beanbags.
- **Interaction:** Aim and throw soft projectiles; only knocked-over cans count.
- **Camera/result:** Show the stack fall and reveal settled targets.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 38. Truth or Dare: Farm Edition
- **Map/assets:** Porch circle, prompt cards and pass button.
- **Interaction:** Choose a fixed harmless prompt or a small timed farm challenge. Allow a skip.
- **Camera/result:** Show the prompt and outcome without free text, voice chat or public scoring.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 39. Porch Band
- **Map/assets:** Porch stage, instrument props and beat lane.
- **Interaction:** Play a short rhythm phrase; late/missed notes don’t count.
- **Camera/result:** Make beats legible with sound off; show timing accuracy.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 40. Firework Fiasco
- **Map/assets:** Fair stage, fictional cue buttons and animated night sky.
- **Interaction:** Hit color-and-timing cues in a purely fictional light-show pattern.
- **Camera/result:** Camera opens to the pattern actually earned, plus text feedback.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 41. Junkyard Jamboree
- **Map/assets:** Sorting bins, loose safe props and order board.
- **Interaction:** Move or arrange a short set of objects, fix a wrong bin.
- **Camera/result:** Show the checked arrangement and score fulfilled requests.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

## 4. Workshop and obstacle course

### 42. Windmill Repair
- **Map/assets:** Stopped windmill, three labeled part sockets and test lever.
- **Interaction:** Diagnose one fault, use the matching in-game part, and test the restored movement.
- **Camera/result:** Keep the socket and result visible; rotor only spins after the correct fix.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 43. Water Tower Dash
- **Map/assets:** Climb/obstacle lane, landing ledges, finish marker.
- **Interaction:** Navigate one ascending segment, recover after a miss, and tag the finish.
- **Camera/result:** Wider follow camera preserves height cues and landing visibility.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

### 44. Sprinkler Scramble
- **Map/assets:** Garden grid, safe tiles, spray arcs and valve.
- **Interaction:** Read the spray rhythm, reach a valve, and open a safe route through.
- **Camera/result:** Show the change to the route, then a valid exit and clear time/result.
- **Checks:** [ ] M · [ ] I · [ ] A · [ ] W · [ ] S · [ ] Q

**Current order:** finish Watermelon Ferry at Creek Dock, tighten the shared flight/return/solo path around Hen and Hay, then build in venue-family batches. Nothing changes the all-44 release gate.
