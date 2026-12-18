# Hillbilly Hoedown: Ranch Flyover Showcase

**First deliverable: a 3D ranch you can fly through and watch bots play.** The complete showcase proves each agreed gameplay concept with one visually readable, playable round. The three-game pilot is a checkpoint, not a replacement for the full roster. Mansion-sized feature lists, elaborate modes, and public multiplayer are not required to prove a game's core.

## Build sequence

1. **One tour, actual ranch.** Start at the crossroads, use the existing ranch landmarks and finale shot anchors, then land at finished stations. Start with an automatic route plus Pause, Next, Previous, and Replay; add free flight over the whole ranch and a snap-to-station control. A wide shot establishes place; a closer angle shows hands/props, the objective, and the result. Use a reduced-motion cut option and landscape-friendly framing. Keep **A Day at Granny's Ranch** as a separate hands-on path, not a dependency or a replacement.
2. **One runtime for bots and players.** Register each game by station, scene, controls, seat roles, rules, and finish/result events. Give bots normal movement/action inputs through those rules. Seed the round for repeatability; use a separate recovery scenario so a bot can miss or make a mistake without stalling the tour. No video, fake score, bot-only physics, or scripted victory in place of a game. Build the existing 3D scenes out; the current overhead room is a functional networking test, not the presentation standard.
3. **Prove three different shapes.** Start with **Hen Roundup** (movement and pursuit in an existing 3D pen), **Buck the Hay** (timed handoff, visible prop, role swap), then **Watermelon Ferry** (passing/loading and steering across the existing pond). Reuse assets and rules; the Ferry’s cooperative loop is new work. First pass: crossroads → hen house → hay wagon → pond → supper. For performance the viewer runs the featured round, not forty fully active simulations; visiting a station starts its match or resumes its replayable live beat.
4. **Fill the ranch in districts.** Finish a station and its bot round before starting the next. Barnyard, workstations/kitchen, creek/gardens, roads/fair, then repair/obstacle corners. Each round should read in roughly 20–45 seconds where possible. A short objective card and real scoreboard are enough; use the realm’s actual changes (stacked bales, loaded basket, painted panels, repaired gate) in the dusk return. Re-audit concept naming before counting variants as separate games. Unfinished stations must be visibly marked as in development and never represented by filler gameplay.
5. **Ship from the branch.** Keep one GitHub-backed playtest and one clickable showcase entry. Every promoted station gets a seeded run, camera/framing check, and one recovery test. Record actually playable and actually watchable statuses independently. Verify Windows/phone framing ourselves where practical; no repeated manual checklist for the owner. Reserve ZIPs for milestones/offline distribution.

## Per-game promotion checklist

| Stage | What unlocks | Pass criteria |
| --- | --- | --- |
| 0. Concept | Map pin or internal notes only | One-sentence goal, controls, finish condition, and what the camera must show. |
| 1. Watch | Bot vs. bots, or bot-run solo/co-op, on the tour | Real 3D venue, a readable action and consequence, a failure/recovery case, an honest result, return to the tour. The deterministic run finishes under CI without human input. Check that handheld landscape framing does not hide the action. |
| 2. Join one seat | A single tester takes one role; bots fill any rest | Join by choice at a ready screen or between rounds, never by surprise mid-action. Same controls, rules and scoring as the bots. Complete and exit with the right result; cancellation gives no score. Keep Watch available. |
| 3. Open more seats | Private same-Wi-Fi first, two humans first where supported | Start the same round on both devices, agree on one timer/result, handle rotate/reconnect, preserve the remaining bot/human roles, complete when a bot fills in or return cleanly. Only raise the supported count after the previous count passes. Existing LAN work helps, but is not evidence of polished 3D play. |
| 4. Public later | Only after separate approval and testing | Secure invite/room separation, reliable service and identity, team balancing, public queue behavior. Not part of the flyover. |

**Shared work needed once:** consistent 3D camera controls and transition; bot controller and synthetic input adapter; round start/finish/retry contract; per-game roll-up with Watch/Join/More seats badges; old save and room paths intact. Keep the starter build's best behavior; replace low-quality scenes instead of stacking new interface around them.

## Roster and minimum on-screen proof

This is the historical 44-concept baseline, not a claim that 44 are built. Hen Roundup is the already-working pilot scaffold and is not counted twice as Fox’n da Hen House. Any decision to combine or split roster concepts gets recorded explicitly. Build standard mechanics first; chaos, expanded modes, ranking, and cosmetic unlocks follow.

| District | Game | Single showable beat |
| --- | --- | --- |
| Barnyard | Fox’n da Hen House | Fox approaches the coop, defender intercepts, escaped or saved hen count settles. |
| Barnyard | Greased Pig | Pig slips a missed grab, bot repositions and makes a valid catch. |
| Garden edge | Rabbit Hunt / Carrot Heist | Rabbit steals a carrot and tries to reach cover; recovered vs. stolen carrots count. |
| Barnyard | Sheep Herdin’ | Pressure steers a flock around a gate and into the right pen. |
| Barnyard | Goat Getaway | Goat threads an obstacle, misses one route, and reaches the exit. |
| Barnyard | Cow Tippin’ | Cartoon timing challenge with a clearly readable wind-up, balance, and safe comic result. |
| Barnyard | Chargin’ Cow | Visible warning, dodge, and survival finish. |
| Barnyard | Farmer’s Dog | Give one picture command and watch the dog complete one usable ranch task. |
| Barnyard | Farmers vs. Coyotes | Guard one lane and show protected livestock at the end. |
| Garden edge | Gopher Catchin’ | Distinguish real pop-ups from feints; a correct catch scores. |
| Fair | Chew the Can | A goat timing round whose success and miss are visually distinct; not the same as Kick the Can. |
| Creek | Redneck Fishing | Read a bite, react, land or lose the fish, then count the catch. |
| Kitchen | Little Red Hen | Complete a short grain-to-food chain with a visible input and finished product. |
| Kitchen | Butcher the Cow | Stylized, non-graphic food-prep station with one sorting/portioning objective. |
| Kitchen | Drink the Most Milk | Cartoon timing round that shows spills and a fair measured finish. |
| Kitchen | Make Butter | Churn to the right consistency; cream becomes a finished pat. |
| Kitchen | Make Bread | Complete one matched order from a short prep/bake/finish sequence. |
| Kitchen | Pie Cookin’ | Fill, crimp, and pull one pie at the right moment; show the judged result. |
| Kitchen | Chili Cook-Off | Use a tasting cue, fix spice or thickness, and compare against Granny's order. |
| Workyard | Barn Painting | Match one color-and-symbol paint card; visibly repaint an error. |
| Gardens | Plantin’ | Plant, water, harvest, and fill one requested basket. |
| Workyard | Buck the Hay | Toss, catch, stack, recover a drop, then show a role swap. |
| Main road | Feed Store Run | Fill one labeled order, scan it, and show any missing item on the receipt. |
| Creek | Watermelon Ferry | Pass/load and steer; only the melon reaching the far basket counts. |
| Main road | Mailbox Makeover | Read a symptom, fix the right part, test the flag, then show the repaired prop. |
| Whole ranch | Farmer | Run a short chore medley and close the score at the supper bell; reuse already-proven jobs. |
| Track | Tractor Pull | Ease off when tires slip, regain grip, and show finished distance. |
| Track | Demolition Derby | Cartoon vehicle bumping with a clear damage state, recovery, and finish. |
| Track | Shopping Cart Slalom | Pass the gates in order, miss one, recover, and cross the finish. |
| Track | Mud Bog | Choose a line through mud, show a traction tradeoff and a clean finish. |
| Main road | Paper Route | Deliver to the correct mailbox or tray and show the missed-delivery tally. |
| Fair | Hillbilly Golf | Aim and roll a ball around one obstacle into a target. |
| Fair | Tug of War | Two sides time pulls; the rope visibly crosses the marker. |
| Fair | Sack Race | Rhythm controls hop distance; stumble, recover, and finish. |
| Fair | Cornhole with Real Corn | Aim, toss, and show the difference between board and hole points. |
| Fair | Kick the Can | A brief hide/find/tag cycle with a visible kick or successful defense. |
| Porch | Truth or Dare: Farm Edition | Fixed harmless prompts or a small physical challenge, with a skip; no free-form chat. |
| Porch | Porch Band | A short timed phrase with visible/audio beat cues and an accurate result. |
| Fair | Firework Fiasco | Fictional light-show cues and timing; show the pattern actually earned. |
| Workyard | Junkyard Jamboree | Move or arrange one set of junk props to solve a readable objective. |
| Workshop | Windmill Repair | Choose the right in-game part and see the stalled windmill turn again. |
| Workshop | Water Tower Dash | Navigate one climbing/obstacle segment and hit a clear finish. |
| Gardens | Sprinkler Scramble | Read a water pattern, reach a valve, and visibly change the route. |

**Next ticket:** wire the camera to a real 3D Hen Roundup seeded bot round, then prove the same round can hand one seat to a human without changing its rules. Validate at the hen house before repeating the pattern elsewhere.
