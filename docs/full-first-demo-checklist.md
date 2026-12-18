# Hillbilly Hoedown · full first demo build checklist

Baseline `afbc356`: My Ranch → Hen House or Hay Yard → accepted solo result → home trace and land claim. The Hay Yard browser test filled both wagons and saved twelve displayed bales and one claim. 207 checks passed.

**Demo goal:** A new player can start at Granny’s, travel to three games, bring real results home, earn and claim land, prove mastery, build one thing, test-drive one custom course, and watch their own supper flyover. In addition to this shared systems checklist, the [per-game board for all 44 games](first-demo-44-game-production-board.md) is a first-demo release requirement. No incomplete game is marked playable.

## A. The loop we already have

- [x] Open My Ranch at Granny’s porch and barn, on one starter square.
- [x] Open the barn chests, wardrobe, and settings; keep menu access too.
- [x] Travel from home to the off-property Hen House and play a real solo round.
- [x] Catch a hen yourself, finish the round, and bring one egg home.
- [x] Claim an adjacent square instead of the game placing it automatically.
- [x] Travel to the Hay Yard, toss on wagon one, and catch and stack on wagon two.
- [x] Bring the actual stacked-bale count home and earn a separate square for both wagons. Partial rounds can leave a trace, not the full land reward.
- [x] Preserve existing saves and block duplicate claims. The current build passed 207 automated checks.

## B. Finish the venue loop

- [ ] Connect the Creek Dock preview to a real Ready → Play → Result flow.
- [ ] Reuse the Ferry simulator for steering, current, docking and delivery. No fake score or second rules engine.
- [ ] Build the near bank, far bank, dock slots and rescue net into a readable 3D course.
- [ ] Load two melons for the first test. Let the player steer while a farmhand handles the pass role when needed.
- [ ] Make a dropped melon recoverable without restarting the whole run.
- [ ] Count only melons unloaded into the far-bank basket. Show partial delivery honestly.
- [ ] Return from Creek Dock to the same home approach after finish or cancel.
- [ ] Add a delivered melon to the supper table and a one-time Creek land grant. A melon left aboard earns neither.
- [ ] Add a venue directory at home showing Play, Watch, or Preview for each stop.
- [ ] Give the noticeboard and road signs the same destination names and clear back routes.
- [ ] Test each game’s ready screen, controls, clock, role changes, scoreboard, restart and exit.
- [ ] Route the showcase flyover through Hen House, Hay Yard and Creek Dock; activate one bot round at a time.

## C. Make home progress feel earned

- [ ] Keep separate save records for owned land, placed buildings, earned display props, blueprints, and mastery.
- [ ] Make the next eligible neighboring square visibly previewable before claiming it.
- [ ] Mark locked land and protected paths so players know where they can walk or build.
- [ ] Allow the first reward display without making the player place furniture.
- [ ] Keep porch eggs, barn bales and supper melons in reserved spots; don’t overwrite personal decorations.
- [ ] Validate real human skill: one personal hen catch and a hay toss plus catch/stack across the role swap.
- [ ] Show exactly which mastery proof is missing; assisted play is fine, bot-only totals aren’t.
- [ ] Unlock Ranch Builder and Course Workshop after mastery. Earned land itself doesn’t need to wait for mastery.
- [ ] Keep practice open even if a player hasn’t built a matching structure.
- [ ] Test repeat rounds, cancel, Watch, blocked saves and older saves. Don’t award a second land square for the same achievement.

## D. Tools, controls and art

- [ ] Use one interaction prompt for nearby tools, signs, chests and action objects.
- [ ] Show the same action word for keyboard and touch: Catch, Toss, Stack, Pass, Paddle, Place, Rotate, Undo.
- [ ] Add a readable carry state for bales and melons; show where a prop can be placed.
- [ ] Add a land-stake preview and hammer/build cursor, with a reason when placement is blocked.
- [ ] Release held input on blur or rotation; keep the solo clock from running in a hidden tab.
- [ ] Check that key actor, target and timer all fit a landscape phone viewport.
- [ ] Make Goose’s porch greeting readable without sound and keep him out of walking routes.
- [ ] Keep Field/Pond outfits visible on the same actor at home and in games, with no effect on scores.
- [ ] Do an asset pass: sharpen coop signs, hay bales/wagon, raft/paddles/net, barn chests, and empty/partial/full reward props.
- [ ] Give each off-property venue one wide establishing shot and one close gameplay angle.

## E. Build and drive one custom thing

- [ ] Add the mastery-gated Builder entry to the barn and the menu.
- [ ] Copy the immutable default into an editable My Ranch layout.
- [ ] Preview one earned structure on land the player owns.
- [ ] Place, move, and rotate it; reject water, overlapping props, protected paths and unowned squares.
- [ ] Undo the last edit and cancel a placement without losing materials or the previously saved layout.
- [ ] Save and reload the structure exactly. Switch to Default and back; confirm the default never changes.
- [ ] Put personal layouts, shared building, and official scores in separate save paths. Shared editing stays out of this demo.
- [ ] Open Course Workshop after mastery and an official Slalom practice finish.
- [ ] Clone one Shopping Cart Slalom course; keep its official layout read-only.
- [ ] Move or reorder numbered gates and validate bounds, collisions, start, finish and route order.
- [ ] Test-drive the valid custom course with the normal cart controls. Clearly explain what blocks an invalid one.
- [ ] Save and reopen the custom course. Never let custom play pay official mastery, land or scores.

## F. Cutscenes and the final demo check

- [ ] Add a skippable porch arrival that shows Granny, barn and exit road after a fresh start.
- [ ] Use short travel transitions. Skip must land the player at the same entrance.
- [ ] Give each round a clear finish, real tally and one obvious way home.
- [ ] At the supper bell, read the actual saved land boundaries, placements and earned props.
- [ ] Fly past only changes that really happened; never show a full harvest or repair that didn’t happen.
- [ ] Offer still-camera cuts and captions, then return to My Ranch.
- [ ] Run the clean-save story: porch → Hen → home → first claim → Hay → home → second claim → Creek → melon at supper.
- [ ] Continue the same save: prove mastery → place and save one structure → test-drive one custom course → supper flyover.
- [ ] Reload and verify the claims, display props, outfit, building and saved course. Reopen untouched Default.
- [ ] Verify missing-asset behavior, keyboard, landscape touch layout, cancel/retry and no accidental score duplication.
- [ ] Run regression tests for old Ranch Day and the existing LAN room; neither needs to be redesigned for this demo.
- [ ] Record one short walkthrough and one line of current limits. Tag the private demo build. No routine ZIPs, public hosting, or ranked play.

**Next build:** connect the existing Ferry runtime to the Creek Dock preview with a real delivery loop before adding home rewards.
