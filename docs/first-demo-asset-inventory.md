# First-demo asset reuse inventory

Use this lookup before requesting a new art pack. These are source assets present on
the playtest branch, not claims that 44 games or any venue integration have shipped.
The referenced exports were checked for this handoff. Visual compatibility and the
reuse-or-gap decision for each venue belong to **T08.02**, not this inventory.

## Candidate lookup

| ID | Family | Source | Entry point | Existing coverage |
| --- | --- | --- | --- | --- |
| `AS-FARMER` | Player | [source](../dist/art-prototype/player-look/farmer-look.mjs) | `farmerLook` | Red/blue field or pond outfits; pass a team. |
| `AS-OUTFIT` | Player | [source](../dist/art-prototype/outfits/outfits.js) | `outfitMesh` | Composable outfit and accessory geometry; does not award items. |
| `AS-GRANNY` | Character | [source](../dist/art-prototype/granny/granny-scene.js) | `grannySceneMesh` | Porch Granny and chair; optional scene props already configurable. |
| `AS-HEN` | Animal | [source](../dist/art-prototype/chicken/chicken.js) | `chickenMesh` | Hen and rooster variants, walking, pecking and flapping. |
| `AS-GOOSE` | Animal | [source](../dist/art-prototype/goose/goose.js) | `gooseMesh` | Goose walk, run, honk, flap and lay poses; behavior is separate. |
| `AS-PIG` | Animal | [source](../dist/art-prototype/pig/pig.js) | `pigMesh` | Trot, sprint, slide and caught poses. |
| `AS-SHEEP` | Animal | [source](../dist/art-prototype/sheep/sheep.js) | `sheepMesh` | Walking, running, grazing and hopping sheep. |
| `AS-COW` | Animal | [source](../dist/art-prototype/cow/cow.js) | `cowMesh` | Grazing, charge and tipping poses. |
| `AS-GOAT` | Animal | [source](../dist/art-prototype/goat/goat.js) | `goatMesh` | Run, ram and hop poses. |
| `AS-DOG` | Animal | [source](../dist/art-prototype/dog/dog.js) | `dogMesh` | Collie, working poses, sit and bark. |
| `AS-DUCK` | Animal | [source](../dist/art-prototype/duck/duck.js) | `duckMesh` | Waddle, swim, quack and flap poses. |
| `AS-RABBIT` | Animal | [source](../dist/art-prototype/rabbit/rabbit.js) | `rabbitMesh` | Hop, dash, alert and nibble. |
| `AS-COYOTE` | Animal | [source](../dist/art-prototype/coyote/coyote.js) | `coyoteMesh` | Prowl, run and howl. |
| `AS-FOX` | Animal | [source](../dist/art-prototype/fox/fox.js) | `foxMesh` | Sneak, run and pounce. |
| `AS-GOPHER` | Animal | [source](../dist/art-prototype/gopher/gopher.js) | `gopherMesh` | Peek, pop and dig; module also exports a burrow. |
| `AS-FISH` | Animal | [source](../dist/art-prototype/fish/fish.js) | `fishMesh` | Swim, dart, leap and flop; golden variant. |
| `AS-TILE` | Terrain | [source](../dist/art-prototype/terrain/terrain.js) | `terrainTileMesh` | Grass, paths, fields, yards and ponds; connectors use authored port masks. |
| `AS-PLANTS` | Vegetation | [source](../dist/art-prototype/vegetation/vegetation.js) | `vegetationMesh` | Oak, pine, apple, bush, corn, wheat, sunflower, reeds; seasonal palettes. |
| `AS-ROCKS` | Landscape | [source](../dist/art-prototype/landscape/landscape.js) | `landscapeMesh` | Boulders, stones, stumps, logs, wall and outcrop. |
| `AS-BEDS` | Vegetation | [source](../dist/art-prototype/garden-beds/beds.js) | `gardenBedMesh` | Corn or wheat with sprout, ripe, harvested and trampled variants. |
| `AS-BARN` | Structure | [source](../dist/art-prototype/barn/barn.js) | `barnMesh` | Barn shell, roof, doors and loft; separate parts available. |
| `AS-COOP` | Structure | [source](../dist/art-prototype/coop/coop.js) | `coopMesh` | Coop shell, roof and hatch; venue interaction is separate. |
| `AS-HOUSE` | Structure | [source](../dist/art-prototype/farmhouse/farmhouse.js) | `farmhouseMesh` | Farmhouse shell, roof and door. |
| `AS-FENCE` | Prop | [source](../dist/art-prototype/fence/fence.js) | `gateMesh` | Gate width and finish; repeatable fence panels in same module. |
| `AS-BALE` | Prop | [source](../dist/art-prototype/hay/hay.js) | `rectangularBaleMesh` | Twined rectangular bales by finish; round bales and stacks also in module. |
| `AS-WAGON` | Prop | [source](../dist/art-prototype/hay/wagon-loading.js) | `hayWagonProps` | Authored wagon placements; loading, stacked, empty and relay-preview variants. |
| `AS-BARREL` | Prop | [source](../dist/art-prototype/barrel/barrel.js) | `barrelMesh` | Wooden barrel and alternate lid/state geometry. |
| `AS-CRATE` | Prop | [source](../dist/art-prototype/crate/crate.js) | `crateMesh` | Lidded crate; stack variant exported separately. |
| `AS-PRODUCE` | Cargo | [source](../dist/art-prototype/produce/produce.js) | `produceMesh` | Egg, carrot, potato, corn, pumpkin, apple, watermelon and milk with prep states. |
| `AS-BARROW` | Vehicle | [source](../dist/art-prototype/wheelbarrow/wheelbarrow.js) | `wheelbarrowMesh` | Parked, pushing and dumping geometry. |
| `AS-VEHICLE` | Vehicle | [source](../dist/art-prototype/vehicles/vehicles.js) | `vehicleMesh` | Tractor, pickup, trailer, bicycle, mower, handcart, plow and wagon. |
| `AS-TOOLS` | Prop | [source](../dist/art-prototype/tools/tools.js) | `toolMesh` | Reusable field tools; consult TOOL_CATALOG for supported IDs. |
| `AS-STATION` | Prop | [source](../dist/art-prototype/stations/stations.js) | `stationMesh` | Oven, sink, table, shelf and other kitchen stations with sockets. |
| `AS-KITCHEN` | Prop | [source](../dist/art-prototype/kitchen/kitchen.js) | `kitchenMesh` | Separate cookware and prep pieces; interaction/recipes not included. |
| `AS-REPAIR` | Prop | [source](../dist/art-prototype/repair/repair.js) | `repairMesh` | Mailbox and repair state geometry; scoring not included. |
| `AS-TROPHY` | Prop | [source](../dist/art-prototype/trophy/trophy.js) | `trophyMesh` | Award finishes; optional team identity is passed by the caller. |
| `AS-CREEK` | Venue prop set | [source](../dist/art-prototype/creek-venue/venue.mjs) | `venueMeshes` | Dock, crate, raft and scenery placements; no changes to raft physics. |
| `AS-FAIR` | Prop | [source](../dist/art-prototype/fair/fair.js) | `fairMesh` | Fair booth/counter pieces; inspect the catalog for supported variants. |

For authored placement references see [district routes](first-demo-ranch-districts.md),
[Hay Wagon assets](hay-wagon-assets.md), [Pond Landing assets](pond-landing-assets.md),
[Garden Beds](garden-bed-assets.md), [Feed Store](feed-store-assets.md),
[Paper Route](paper-route-assets.md), [Granny's gate](granny-gate-assets.md), and
[the supper spot](supper-spot-assets.md).

## Reference candidates in each handoff

Copy this line into an art or map handoff:

> Existing candidates: `AS-ID` (entry point and variant), `AS-ID` (entry point and variant). Still to verify: scale, camera silhouette, interaction/collision, and whether the requested state already exists.

Example, for a Creek Dock review: `AS-CREEK` (`venueMeshes`, inspect
`cargoDecor:false`), `AS-PRODUCE` (`produceMesh`, whole watermelon), and
`AS-PLANTS` (`vegetationMesh`, reeds). This identifies candidates only: it
does not approve replacements, a new pack, or changes to gameplay/rewards.
