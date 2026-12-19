# First-demo venue art decisions

Use the [asset inventory](first-demo-asset-inventory.md) and the [district route list](first-demo-ranch-districts.md) before opening an art task. This is a plan, not evidence that a game, route, art pack, or release gate has shipped. Existing prototypes are assets and behavior references, not acceptance evidence.

- **Reuse:** use the named source families or existing game-specific props.
- **Adapt:** assemble, resize, recolor, or relabel existing pieces first; the last column names what to verify.
- **Gap candidate:** record exactly what current art does not establish and the smallest new piece that could close the gap. Inspect the named existing alternatives in the actual standard round and capture an action-view screenshot before commissioning anything. These rows do not approve new art.
- For a handoff, include the venue ID, candidate asset IDs, variants, exact repo paths, and fit evidence. Keep placement/collision and gameplay rules separate. For a confirmed gap include the screenshot and why the existing candidates failed.

## Connected tour and shared locations

| Venue ID | Venue | Existing candidates | Decision | First-demo implementation | Gap / fit gate |
| --- | --- | --- | --- | --- | --- |
| `home` | My Ranch starter square | `AS-HOUSE`, `AS-GRANNY`, `AS-BARN`, `AS-FENCE`, `AS-TILE` | Reuse | Keep porch and barn as fixed landmarks; use owned-square terrain variants before adding a new starter kit. | No new art requested. |
| `hen-house` | Hen House / Hen Roundup | `AS-COOP`, `AS-HEN`, `AS-FENCE`, `AS-FARMER` | Reuse | Keep the existing coop and pen as the arrival and action landmarks; use the hen mesh variants as-is. | No new art requested. This pilot is not G01. |
| `hay-yard` | Hay Yard / Buck the Hay pilot | `AS-WAGON`, `AS-BALE`, `AS-BARN`, `AS-FARMER` | Reuse | Keep wagon and bales; use empty and loaded variants to show the relay tally. | No new art requested. |
| `creek-dock` | Creek Dock / Watermelon Ferry pilot | `AS-CREEK`, `AS-PRODUCE`, `AS-PLANTS`, `AS-ROCKS` | Reuse | Use the existing raft, docks and whole melon, and render cargo from round state rather than dock scenery. | Only the dry-run route and receipt gates remain separate; no new art requested. |
| `course-workshop` | Course Workshop / Shopping Cart Slalom test-drive | `AS-VEHICLE`, `AS-FENCE`, `AS-TILE` | Adapt | Use the handcart silhouette and marker kit for a first test-drive; keep the official course read-only. | The wheelbase and gate clearance need a fit check; no new art requested before that check. |
| `supper-spot` | Granny's supper and flyover | `AS-GRANNY`, `AS-STATION`, `AS-TROPHY`, `AS-PRODUCE`, `AS-BALE` | Reuse | Use Granny, the supper table, and existing reward props at the established anchors. | No new art requested; flyover state must come from actual saved rewards. |

## Canonical minigame venues

Districts remain reusable scene families; a distinct decision row does not request a new scene pack. Source for canonical IDs, names, and district membership: the district route list.

| Game ID | Venue | District | Existing candidates | Decision | First-demo implementation | Gap / fit gate |
| --- | --- | --- | --- | --- | --- | --- |
| `G01` | Fox’n da Hen House | Barnyard & Pasture | `AS-COOP`, `AS-HEN`, `AS-FOX`, `AS-FENCE` | Adapt | Use coop and fence panels to shape both chase approaches, with the existing fox and hens. | Check that escape gaps read as open before adding props. |
| `G02` | Greased Pig | Barnyard & Pasture | `AS-PIG`, `AS-FENCE`, `AS-TILE` | Reuse | Dress the mud pen with the existing pig poses and gate. | No new art requested. |
| `G03` | Rabbit Hunt / Carrot Heist | Garden & Grow Beds | `AS-RABBIT`, `AS-BEDS`, `AS-PRODUCE` | Reuse | Use crop rows and whole carrot as the bankable object; start from the existing rabbit. | No new art requested. |
| `G04` | Sheep Herdin’ | Barnyard & Pasture | `AS-SHEEP`, `AS-FENCE`, `AS-DOG`, `AS-TILE` | Adapt | Reuse gates and pasture; add distinct role or pen markings to existing parts. | Match markings to the existing pens; no new asset required to distinguish teams. |
| `G05` | Goat Getaway | Barnyard & Pasture | `AS-GOAT`, `AS-BARN`, `AS-FENCE` | Adapt | Use the barn alley and existing low gates; build ramps from simple terrain placement. | Verify the ramp lip and recovery lane before proposing custom scenery. |
| `G06` | Cow Tippin’ | Barnyard & Pasture | `AS-COW`, `AS-BALE`, `AS-TILE` | Adapt | Use the cow tipping pose and a soft straw-pad treatment from existing hay colors. | No new art requested; only the cartoon balance pad treatment needs assembly. |
| `G07` | Chargin’ Cow | Barnyard & Pasture | `AS-COW`, `AS-FENCE`, `AS-TILE` | Reuse | Reuse the pasture perimeter and charging cow silhouette. | No new art requested; warning presentation is separate from the mesh. |
| `G08` | Farmer’s Dog | Barnyard & Pasture | `AS-DOG`, `AS-FENCE`, `AS-FARMER` | Reuse | Use the existing dog and performer silhouettes with two farm gates. | No new art requested. |
| `G09` | Farmers vs. Coyotes | Barnyard & Pasture | `AS-COYOTE`, `AS-FARMER`, `AS-COOP`, `AS-FENCE` | Reuse | Stage the chase with existing silhouettes and turn points in the pen fence. | No new art requested. |
| `G10` | Gopher Catchin’ | Garden & Grow Beds | `AS-GOPHER`, `AS-BEDS`, `AS-TILE` | Reuse | Populate the same garden rows with the gopher module's own burrow mesh. | No new art requested. |
| `G11` | Chew the Can | Barnyard & Pasture | `AS-GOAT`, `AS-CRATE`, `AS-FENCE` | Adapt | Start with the goat and use a small existing tin-can prop from the standalone can game if its scale fits. | Verify pickup and bite readability before ordering unique art. |
| `G12` | Redneck Fishing | Creekbank | `AS-FISH`, `AS-CREEK`, `AS-PLANTS` | Reuse | Use the fish school variants with the existing creek shoreline and docks. | No new art requested. |
| `G13` | Little Red Hen | Mill, Dairy & Bake Shed | `AS-HEN`, `AS-STATION`, `AS-KITCHEN`, `AS-PRODUCE` | Reuse | Use the hen, pantry, mixing props and prep-state ingredients. | No new art requested. |
| `G14` | Butcher the Cow | Mill, Dairy & Bake Shed | `AS-COW`, `AS-STATION`, `AS-TOOLS` | Adapt | Reuse the cow and prep counter for the stylized demonstration station. | The existing interaction and editorial presentation need review; no new art requested. |
| `G15` | Drink the Most Milk | Mill, Dairy & Bake Shed | `AS-PRODUCE`, `AS-STATION`, `AS-KITCHEN` | Reuse | Use the sealed/open milk jug and existing drinking station furniture. | No new art requested. |
| `G16` | Make Butter | Mill, Dairy & Bake Shed | `AS-PRODUCE`, `AS-STATION`, `AS-KITCHEN` | Adapt | Keep the milk jug and existing butter-station assembly; reuse the station finish palette. | Check hand clearance around the churn; no new art requested. |
| `G17` | Make Bread | Mill, Dairy & Bake Shed | `AS-STATION`, `AS-KITCHEN`, `AS-PRODUCE` | Reuse | Reuse the bread oven, worktop and ingredient states instead of producing a new kitchen. | No new art requested. |
| `G18` | Pie Cookin’ | Mill, Dairy & Bake Shed | `AS-STATION`, `AS-KITCHEN`, `AS-PRODUCE` | Reuse | Keep the standing oven, prep tools and existing pie relay art. | No new art requested. |
| `G19` | Chili Cook-Off | Mill, Dairy & Bake Shed | `AS-STATION`, `AS-KITCHEN`, `AS-PRODUCE` | Reuse | Reuse the range and pot, changing only the scene arrangement for two stations. | No new art requested. |
| `G20` | Barn Painting | Barn, Hay Yard & Repair Lane | `AS-BARN`, `AS-TOOLS` | Reuse | Reuse the paintable barn boards and T06.01 stencil shapes. | No new art requested. |
| `G21` | Plantin’ | Garden & Grow Beds | `AS-BEDS`, `AS-PLANTS`, `AS-PRODUCE`, `AS-TOOLS` | Reuse | Use sprout, ripe and harvested beds and swap the existing hand prop. | No new art requested. |
| `G22` | Buck the Hay | Barn, Hay Yard & Repair Lane | `AS-WAGON`, `AS-BALE`, `AS-BARN` | Reuse | Use empty and stacked wagon variants and one carried bale mesh. | No new art requested. |
| `G23` | Feed Store Run | Crossroads & Country Road | `AS-VEHICLE`, `AS-CRATE`, `AS-TOOLS` | Adapt | Reuse the handcart and existing Feed Store sacks and racks. | Check item labels in compact view before making custom packages. |
| `G24` | Watermelon Ferry | Creekbank | `AS-CREEK`, `AS-PRODUCE`, `AS-CRATE` | Reuse | Use existing raft, two docks and real melon cargo, not decorative boxes as score. | No new art requested. |
| `G25` | Mailbox Makeover | Crossroads & Country Road | `AS-REPAIR`, `AS-TOOLS`, `AS-FENCE` | Reuse | Use the existing mailbox state meshes, tools and gate frontage. | No new art requested. |
| `G26` | Farmer | Crossroads & Country Road | `AS-FARMER`, `AS-HOUSE`, `AS-TOOLS`, `AS-TILE` | Reuse | Assemble the chore medley from existing landmarks and props. | No new art requested. |
| `G27` | Tractor Pull | Track & Mud Field | `AS-VEHICLE`, `AS-TILE`, `AS-FENCE` | Gap candidate | Use the existing tractor on packed dirt; evaluate the old terrain layout first. | The vehicle catalog has no weighted pull sled entry. If the current course prop cannot visibly show skid or load state, request one sled attachment with marked load positions. |
| `G28` | Demolition Derby | Track & Mud Field | `AS-VEHICLE`, `AS-ROCKS`, `AS-FENCE` | Adapt | Keep the current derby body/track pieces; use pickups only for background dressing. | Check silhouette continuity with the existing derby geometry before adding a body. |
| `G29` | Shopping Cart Slalom | Track & Mud Field | `AS-VEHICLE`, `AS-TILE`, `AS-FENCE` | Adapt | Keep the playable cart and gates; use rural fencing and terrain to dress the reusable course shell. | No new art requested; preserve gates and steering clearances. |
| `G30` | Mud Bog | Track & Mud Field | `AS-VEHICLE`, `AS-TILE`, `AS-ROCKS` | Reuse | Use current vehicle bodies, ruts and rocks as the obstacle silhouettes. | No new art requested. |
| `G31` | Paper Route | Crossroads & Country Road | `AS-VEHICLE`, `AS-REPAIR`, `AS-TILE` | Reuse | Keep the existing bicycle and mailbox states on the delivery approaches. | No new art requested. |
| `G32` | Hillbilly Golf | Fairground & Field Games | `AS-TILE`, `AS-FENCE`, `AS-ROCKS`, `AS-TOOLS` | Reuse | Use the current miniature golf club, cup and course props; reuse existing landscaping around them. | No new art requested. |
| `G33` | Tug of War | Fairground & Field Games | `AS-FARMER`, `AS-TILE`, `AS-FENCE` | Gap candidate | Keep the existing tug rope if it can show the center stripe when tension changes. | Player and generic tool families do not establish a readable moving midpoint. Only if the current rope lacks one, add a center ribbon attachment, not a new field pack. |
| `G34` | Sack Race | Fairground & Field Games | `AS-TILE`, `AS-FENCE`, `AS-FARMER` | Reuse | Use the current sack and hurdle geometry with reused lane edging. | No new art requested. |
| `G35` | Cornhole with Real Corn | Fairground & Field Games | `AS-FAIR`, `AS-PRODUCE`, `AS-TILE` | Reuse | Use the current board geometry, corn props and fair scenery for the shared field. | No new art requested. |
| `G36` | Kick the Can | Fairground & Field Games | `AS-FARMER`, `AS-CRATE`, `AS-TILE` | Reuse | Use existing can and field scenery; crates provide visual hiding landmarks. | No new art requested. |
| `G37` | Tin Can Shootout | Fairground & Field Games | `AS-FAIR`, `AS-CRATE`, `AS-FENCE` | Reuse | Reuse the game’s existing tin targets and the fair counter for presentation. | No new art requested. |
| `G38` | Truth or Dare: Farm Edition | Porch & Fair Stage | `AS-GRANNY`, `AS-HOUSE`, `AS-FAIR` | Reuse | Use the same porch space and the existing floor markers and seats. | No new art requested. |
| `G39` | Porch Band | Porch & Fair Stage | `AS-FAIR`, `AS-STATION`, `AS-HOUSE` | Gap candidate | Keep the verified Porch Band visual cue UI; reuse stage and seating for the 3D stage. | The inventory has venue/furniture meshes but no verified stage-held washboard, jug and spoons set. If the actual action view cannot distinguish them, add only instrument silhouettes. |
| `G40` | Firework Fiasco | Porch & Fair Stage | `AS-FAIR`, `AS-HOUSE`, `AS-TILE` | Adapt | Reuse stage, field lighting and existing firework presentation instead of building a second venue. | Verify visible safe-lane and launch markers before commissioning stage props. |
| `G41` | Junkyard Jamboree | Barn, Hay Yard & Repair Lane | `AS-TOOLS`, `AS-CRATE`, `AS-VEHICLE`, `AS-BARN` | Reuse | Use existing workshop and vehicle parts on one barn work pad. | No new art requested. |
| `G42` | Windmill Repair | Barn, Hay Yard & Repair Lane | `AS-TOOLS`, `AS-BARN`, `AS-TILE` | Adapt | Use the dedicated windmill generator already in the art prototype; reuse tools and service lane. | Check readable replacement parts at the repaired-state angle first. |
| `G43` | Water Tower Dash | Barn, Hay Yard & Repair Lane | `AS-TOOLS`, `AS-TILE`, `AS-FENCE` | Reuse | Keep the existing tower mesh and ladder; reuse the approach paths and rail treatments. | No new art requested. |
| `G44` | Sprinkler Scramble | Garden & Grow Beds | `AS-BEDS`, `AS-TILE`, `AS-TOOLS` | Reuse | Use the existing sprinkler gameplay prop with reusable beds and path edges. | No new art requested. |
