# Portion Control 3D: the map design language

Mark (2026-12-04): "form a structural, architectural, and design language ...
rules to help us create logical, consistent maps. Consider yourself an expert
game map designer, especially games like Megabonk ... like a city planner."

This file is LAW for every 3D map, the same way COMPENDIUM.md is for the game.
Section 1 is what we know about how Megabonk builds its maps and why. Section 2
is our language: the rules. Section 3 is MAIN STREET rebuilt by those rules.
Section 4 is the checklist a map must pass before it ships.

---

## 1. How Megabonk builds its maps, and why

What is documented (fan wikis, guides, reviews; the developer, vedinad, has
not published a map-generation write-up we could find, and the data wikis are
blocked from our build environment):

- **Pseudo-procedural.** Every run makes a new layout, but "following a set
  distribution": each map is a fixed RECIPE (biome, landmarks, counts) and the
  generator only randomises WHERE things go, with rules such as "two trees can
  never be generated in the same place".
- **Terraced terrain, not streets.** Mark's map screenshot: big grid-aligned
  plateaus, lighter = higher, sheer cliffs, ramps between levels. Forest is
  "slopes and cliffs with tower-like ruins"; cliffs "often block straight
  paths". The Desert is gentle dunes made for sliding.
- **Fixed counts, spread out.** About 40 chests, 45 pots, 15 charge shrines a
  map, scattered so you have to TRAVEL to collect them.
- **Landmarks.** Ruins and towers stick up above the plateaus.
- **Edges are part of the world.** Tree lines and ridges close the map, not
  walls.
- **Minimal low-poly.** Simple, bright shapes, so 300+ enemies stay readable
  and smooth.
- **Not perfect.** Players report chests spawning inside geometry. We will do
  better (rule P9).

Why it is built that way (the design reasons behind the look):

1. **Readability from a 3D chase camera.** Flat plateaus with hard edges read
   instantly; you always know what you can stand on. Busy, lumpy ground hides
   enemies and pickups.
2. **Kiting space.** A horde game is played by circling. Most of the ground is
   OPEN; obstacles sit at the edges of spaces, not in the middle of them.
3. **Movement as a skill.** Levels, ramps and slopes reward jumping, sliding
   and routing. High ground is a refuge the horde has to funnel up to.
4. **Exploration pays.** Loot is spread over every area and level, so the map
   pulls you around instead of letting you stand still.
5. **Orientation.** Tall landmarks tell you where you are when the camera
   swings.
6. **Cheap and fast.** A small kit of simple pieces, recombined by rules, gives
   endless layouts at no art cost.

What we take: the RECIPE idea (fixed districts and landmarks, randomised
detail), open space first, elevation with a purpose, landmarks, loot that pulls
you around, edges that belong to the world. What we leave: Megabonk's sheer
unexplained cliffs (Mark: "no reason why it's raised") and its clipping.

---

## 2. The rules

### Structure (macro to micro)

- **S1. A map is a 3 x 3 grid of DISTRICTS** (each 3 x 3 blocks of 512 px, so
  1536 px or 48 units across). Every district has ONE identity and one job
  (shop, play, work, rest). Neighbours must be believable neighbours.
- **S2. One SPINE.** Every map has a main route you can name (MAIN STREET is a
  real avenue). It runs through the centre and links the landmarks.
- **S3. A hierarchy of ways.** Avenue (wide, with a planted median), street
  (two lanes and sidewalks), lane or path (on foot). Streets live only in city
  districts. A street never just stops: it ends at a plaza entrance, a park
  gate, a site gate, or the boundary.
- **S4. Blocks have a street wall.** Buildings sit on the edge of their block
  and FACE the street. Heights fall off from the centre (tallest downtown,
  lowest at the edges).
- **S5. One LANDMARK per district**, tall or unmistakable and visible from far
  away (the plaza fountain, the tower crane, the skate bowl, the hill tree).
- **S6. A fixed recipe, a new deal.** The district layout, the spine and the
  landmarks are the same every run (players learn the map). Block contents,
  tree clusters, pads, rubble and loot are re-dealt every run. Never stamp one
  tile: every block type has variants, mirrored and rotated.

### Open space (the horde rule)

- **O1. At least 55% of walkable ground is open** and clear.
- **O2. Every district has at least one big open space**, 12 x 12 units or more:
  a square, a lawn, a cleared pad, a car park, the skate deck.
- **O3. Clear lanes.** No prop within 40 px of the centre of a street or path.
  Props line the EDGES of spaces.
- **O4. Clutter budget.** Each block has a prop budget; it is a cap, not a
  target. Fewer, meaningful props beat many random ones.

### Elevation (every height has a reason)

- **E1. Height must be explained by a THING**: a building or roof, a hill (a
  natural, sloped mound), a skate ramp or bowl, a concrete slab or loading
  deck, a girder frame. No height comes from noise.
- **E2. Natural ground uses SLOPES**, never cliffs. Built ground uses a low
  edge (a kerb, a slab lip) or a ramp. A sheer drop needs a structure to
  justify it.
- **E3. Every raised surface shows its way up** (a slope, a ramp, steps, a jump
  pad) on the side you approach from.
- **E4. A ramp is entered from its FOOT only.** From the side it is a wall
  where it is about body height, and a roof you walk under where it is above
  head height. You never get lifted onto it sideways.
- **E5. One level height** (1.5 units per level; a slab lip is under 0.3, a step
  you just walk onto).

### Placement (place like a city planner)

Every prop has a HOST: a reason to be exactly there.

- **P1. Street lamps** only along streets and the avenue, evenly spaced, on
  both sidewalks, staggered. The plaza gets decorative lamps round its edge;
  park paths get park lamps; the construction yard gets floodlights at pad
  corners. Never a street lamp on a lawn.
- **P2. Fire hydrants** only on sidewalks, at most one per corner.
- **P3. Benches face something** (a path, the fountain, a view): bus stops on
  the avenue, a ring round the fountain, along park paths.
- **P4. Bins** go next to benches and entrances.
- **P5. Fountains are LANDMARKS.** One in the plaza. Never scattered.
- **P6. Trees by setting.** Avenue: rows in the median at a steady rhythm.
  Plaza: a formal frame. Park: natural clusters of 3 to 6 at the edges of
  lawns, never in the middle of the main lawn. City: street trees on the
  avenue only.
- **P7. Rooftop gear only on real roofs** (never on scaffolds or slabs).
- **P8. Nothing straddles a level change.** A prop sits wholly on one level,
  at least 24 px from any edge or slope, never on a ramp.
- **P9. Loot after props.** Pots and chests are placed knowing every prop, never
  inside one. Pots gather where things are kept (market stalls, alleys, site
  crates, park picnic spots); chests sit in open, visible spots.
- **P10. Shrines and portals in open space** (a square, a clearing, a pad),
  never in a road junction.

### Blending (districts meet like a real city)

- **B1. Borders are designed EDGES, not chunk lines.** City to plaza: the street
  turns into a paved pedestrian street with bollards and shopfronts facing the
  square. City or plaza to park: a hedge with gates where paths enter. Anything
  to construction: a site fence with a gate on the road. Park to skate park: a
  concrete apron and a low ledge.
- **B2. Natural edges wobble** (grass, dirt, the park line follow noise);
  built edges are straight (fences, kerbs, walls).
- **B3. Density ramps.** Building height and count fall off toward the park and
  the site.

### The boundary

- **X1. The edge is a HOLOGRAPHIC QUARANTINE BARRIER**: a glowing see-through
  wall with a kid-friendly message scrolling along it (QUARANTINE ZONE: PLEASE
  STAY INSIDE). Behind it there is nothing: the ground fades into the fog
  (v0.99.38, Mark: "just nothing, like faded, fogged"), which costs nothing to
  draw. No skyscraper walls.

---

## 3. MAIN STREET, rebuilt by the rules (v0.99.37)

Mark's calls: construction down to 2 districts of 9; 3 city districts blending
with the market plaza; the plaza toward the centre; half the park a skate park;
no fountain spam; fewer trees, less clutter; no nonsense ramps; elevation with
a reason; a holographic boundary.

```
        WEST                 CENTRE               EAST
NORTH   OLD TOWN (city)      DOWNTOWN (city)      THE CONSTRUCTION SITE
        low, cosy blocks     tallest blocks,      girder frames, open
        pocket squares       MAIN STREET avenue   concrete pads, rubble,
                                                  THE TOWER CRANE
MIDDLE  MARKET QUARTER       MARKET SQUARE        THE CLEARED LOT
        (city) shops facing  the TOWN FOUNTAIN    the biggest open pads
        the square           market stalls        (the king's arena)
SOUTH   GREEN BELT PARK      PARK LAWN + HILL     SKATE PARK
        woods, pond, paths   the hill tree        bowl, funboxes, ledges
```

- **The spine.** MAIN STREET runs north to south down the centre: an avenue
  through Downtown into the Market Square, then a park promenade down to the
  south gate. MARKET STREET runs west to east: through the Market Quarter,
  across the square, and in through the site gate.
- **City districts.** The old street grid, now with a street wall: buildings
  face the streets, Downtown tallest, Old Town lowest with pocket squares and
  car parks for open space. Lamps line every street; hydrants at corners;
  benches at bus stops on the avenue.
- **Market Square.** Flat paving, the TOWN FOUNTAIN on Main Street's axis,
  a ring of benches facing it, market stalls round the edge (where the pots
  are), decorative lamps and a formal frame of trees. Every street that
  reaches it becomes a paved pedestrian street.
- **Construction (2 districts).** Inside a site fence: big clear concrete
  pads (most of it), lying girders to hop, standing girder frames, a rubble
  patch, cones and barriers, floodlights, and the tower crane. The Cleared Lot
  is the king's arena.
- **The park.** West: woods with natural tree clusters, a pond and winding
  paths. Centre: a big lawn and a grassy HILL (a real slope, the one natural
  height on the map). East: the SKATE PARK (a bowl, funboxes, a spine, ledges
  and rails on a concrete deck), so half the park is skating.
- **The edge.** The holographic quarantine barrier all round, with the city
  continuing behind it.
- **Gone.** Random fountains, 2 x 2 tree stamps, lamps on lawns, the 27
  scaffold ramps, noise terraces, rooftop gear on scaffolds, skyscraper walls.

---

**Built (v0.99.37):** `src3d/mainstreet3d.js`. Measured over three random
layouts (before -> after): fountains 67 -> 1; trees 320 -> about 80; lamps
221 (79% with no street) -> about 140, every one on a street, path or the
square; hydrants 79 -> 12 to 17; props over a cliff edge, dozens -> 0; pots
or chests inside a prop, 10 to 20 a run -> 0; open walkable ground about 94%.

### v0.99.84 (phase 6): two heights with a reason

- **THE DIG** (`MS.DIG`, construction site): two 1.5 levels down, timber shoring with steel posts, a haul ramp in from
  the west, a second down from the east, 3 chests on the floor. Its edges sit on the ground mesh's 16 px grid.
- **TERRACE HILL** (`MS.HILL`, park lawn): two 1.5 terraces behind cut-stone walls, real steps east and west, flower beds.
- The walls are BUILT (`MS.extras`, one mesh), never painted down a slope; `PC3.makeCliffs` paints only bare earth.
- **BIG FRANK's RING**: the arena pad is painted as a wrestling mat, eight corner posts; ropes go up in the King fight.

## 3b. Every other stage, by the same rules (v0.99.43 on)

Mark (2026-12-04), on rebuilding the other four stages to this language: "Do
it". They are RECIPES (`src3d/stages3d.js`) built with the MAP KIT
(`src3d/mapkit3d.js`): the same pieces Main Street v2 uses (ways with hosts,
clearOf, clusters, lamps and benches along paths, loot after props, the
quarantine field), so a new stage is a recipe, not a new engine.

**ADVENTURE PARK (v0.99.43)**

```
        WEST                 CENTRE                 EAST
NORTH   THE WILD WOODS       ROLLING HILLS          THE ORCHARD
        trails, THE OLD      three grassy hills     fruit-tree rows, the
        RUINS (a pillar ring)                       fruit yard (stands)
MIDDLE  THE BIG POND         FOUNTAIN CIRCLE        THE PLAYGROUND
        the lake + its loop  the hub, THE FOUNTAIN  sand pits, THE GIANT SLIDE
SOUTH   PICNIC MEADOW        THE GREAT LAWN         THE ROCK GARDEN
        the duck pond,       open lawn (the         the mound with its
        picnic blankets      king's arena)          STANDING STONES
```

- **Spine.** THE GRAND PROMENADE (paved, north to south) and THE LAKE WALK
  (paved, west to east) cross at the fountain circle. Every dirt or gravel
  path ends at a feature (the ruins, a hill shrine, the fruit yard, a loop).
- **Heights.** Three hills, two woodland knolls, a meadow rise and the rock
  garden mound: all natural slopes (E2). No cliffs, no terraces.
- **Edges.** The orchard has a picket fence with two gates (B1); the rock
  garden's gravel has a wobbly natural edge (B2); the quarantine field all
  round (X1).
- **Hosts.** Lamps only along paths and round the fountain circle; benches
  face a path, the pond, a sand pit or the fountain; pots at picnic benches,
  fruit stands, crates, under orchard trees (fruit baskets), at the ruins and
  between boulders; chests in open clearings.
- **Measured** (three layouts): 1 fountain, 0 rule breaks, about 97% open
  ground, about 140 trees (half of them the orchard rows and woods), 60
  lamps (all on a path), 50 pot and 44 chest spots.

**ADVENTURE PARK, phase 6 (v0.99.85)**: an attraction per district, seen from far off, built in `src3d/builds3d.js`
(`PC3.Builds.PARK` holds every spot): THE BIG DIPPER (a 13-point loop round ROLLING HILLS, never under 2 units,
its legs never on a path) and LOOKOUT HILL (two rock ledges, wooden stairs); THE BIG WHEEL (the playground's third
pit became its plaza); THE TREETOP COURSE (5 decks, 4 rope bridges, 2 pads, over the woods' trail); a windmill and
apple / orange / lemon rows; a balloon; rowboats and lilies; the ROCK GARDEN's two stone terraces; bunting round
the fountain circle; the VEGGIE PATCH (the arena). A bridge over a chunk border is laid in two pieces (mapkit obj).

**SWEET SUBURBS (v0.99.44)**

```
        WEST                 CENTRE                 EAST
NORTH   MAPLE LANES          THE BAKERY DISTRICT    CANDY LANE
        house-lined lanes,   SUGAR STREET's shops,  giant sweets on the verge,
        a pocket park        the bakery square,     THE CANDY PLAZA and its
                             THE GIANT CUPCAKE      giant lollipop
MIDDLE  THE BACKYARDS        THE TOWN GREEN         THE CUL-DE-SACS
        fenced yards, pools  the ring road round    dead ends with turning
                             the green, THE FOUNTAIN circles, houses round them
SOUTH   SPRINKLE PARK        THE SCHOOL FIELD       THE FROSTING FLOOD
        FROSTING HILL, play  the school, the field  frosting drifts, FROSTING
        corner, a pond       (the king's arena)     MOUNTAIN + its giant cane
```

- **Spine.** SUGAR STREET (north to south) and MAPLE AVENUE (west to east)
  end on the ring road round the town green. Every road ends somewhere real:
  the ring, a turning circle, the school's forecourt, the park gate, the candy
  plaza, or a frosting drift that buried it (FROSTING ROW).
- **Street wall (S4).** Houses line every road, facing it, with a front path
  to the sidewalk; bakeries line Sugar Street. Two places are kept open on
  purpose (O2): the Maple pocket park and the bakery square.
- **Heights.** Frosting Hill (the park) and the frosting drifts of the flood:
  natural slopes with a reason (the dessert flood).
- **Edges.** Backyards have picket fences; Sprinkle Park a hedge with gates.
- **Hosts.** Street lamps on sidewalks, never at a crossing; hydrants at
  junction corners; benches at bus stops, round the fountain, by the field;
  pots on porches, in backyards, at the bake-sale stalls; chests on lawns.
- **Measured** (three layouts): 1 fountain, 0 rule breaks, about 90% open
  ground, about 50 trees, about 160 houses, 94 lamps, 160 pot and 44 chest
  spots.

**SWEET SUBURBS, phase 6 (v0.99.86)**: landmarks in `src3d/builds3d.js` (`PC3.Builds.SUB` holds every spot): THE GIANT
CUPCAKE bakery, THE DONUT TOWER over the pocket park (walk under it), THE GIANT LOLLIPOP (turns), THE ICE CREAM TRUCK
(laps the green's ring road, brakes for you, bowls over snacks), backyard TRAMPOLINES (jump pads: half the fenced yards,
the others have the pool), basketball hoops + chalk on the turning circles, THE SCHOOL's clock tower, flag and bus, THE BIG
LAYER CAKE (FROSTING HILL as two cake tiers, wafer stairs on the east), THE MIXING BOWL still pouring on FROSTING
MOUNTAIN, three buried roofs, the BIRTHDAY PARTY (the arena: a round soft blue tablecloth, 8 giant candles, presents).
Houses have gables, porches, flower boxes and (most of Candy Lane and the flood) dripping icing; shops have awnings and
three kinds of sign; a row of rooftops on the horizon.

**SUPER DUDE LABS (v0.99.45)**

```
        WEST                 CENTRE                 EAST
NORTH   THE GOO WORKS        THE REACTOR            THE TEST RANGE
        goo channels with    the core on its deck,  test pads + targets,
        crossings, THE BIG   ramped on every side,  THE TEST TOWER (a jump
        GOO VAT ringed by    tesla coils round it   pad to its roof)
        tanks
MIDDLE  THE TANK FARM        CENTRAL CONTROL        THE WAREHOUSES
        tanks on slab pads   the quad, THE FOUNTAIN, four blocks, loading
                             the HQ blocks          docks, containers
SOUTH   THE GROW LABS        THE LOADING YARD       THE COOLING TOWERS
        greenhouses, planter open asphalt (the      three giant towers
        beds, THE MUTANT TREE king's arena)         on a walkway
```

- **Spine.** Service roads frame the districts (a # on their borders); the
  spines run from the quad to the reactor deck's foot, the loading yard, the
  tank farm and the warehouses (and on to two portals).
- **Heights.** The reactor deck (built ground with a slope on every side, so
  its way up shows from every approach: E3) and the slab pads (a step: E5).
  Nothing else is raised.
- **Hosts.** Lamps beside the service roads and round the quad; floodlights
  at the test pads and the yard; pots by machines, docks, containers, the
  greenhouses and the HQ doors; jump pads beside tall blocks.
- **Measured:** 1 fountain, 0 rule breaks, about 92% open ground, 97 lamps,
  85 pot and 37 chest spots.

**SUPER DUDE LABS, phase 6 (v0.99.87)**: landmarks in `src3d/builds3d.js` (`PC3.Builds.LAB` holds every spot): THE
NOURISH-RAY on the reactor deck (its cannon turns), a hologram burger over the quad that shrinks to a sensible portion, THE
MONORAIL over the # roads (pylons never in a road), the goo pump, THE SHRINK-RAY TEST (a donut zapped small and back), soda
globes on the tank farm's pads, two CONVEYOR BELTS that carry you and the snacks, THE BIO DOME over THE MUTANT TREE, glass
grow labs, three steaming COOLING TOWERS, the PINBALL TABLE (the arena) with 8 bumpers. Barrels, pallets, forklifts and
generators stand where they are used; cable runs + stencils on the floor; a research city on the horizon.

**THE UNDERGROUND, phase 6 (v0.99.88): THE KINGDOM OF LEFTOVERS.** One idea (DECISIONS F48): everything the city throws
away lands down here, and the leftovers built a kingdom of it. Same ground plan as below, new names and landmarks
(`PC3.Builds.UNDER` in builds3d.js): LEFTOVER TOWN (milk carton, can, pizza box, teapot and boot houses round the well),
THE ROCK CANDY MINE (sugar crystal + a winding wheel), THE BIG DRAINS (four slime falls out of the ceiling), THE LOST SUBWAY
(THE LEFTOVER EXPRESS crosses every 15 s), MUSHROOM GROVE (THE MUSHROOM INN), THE PIPE WORKS (the boiler + its red wheel), THE
DRIP GROTTO (somebody left the tap on), THE JUNK MOUNTAIN (lost things + a claw crane), THE KING'S PLATE (the arena: a giant
dinner plate ringed with cutlery). A cave dome and a cave wall horizon (skyline 'cave'), nine light shafts, 44 stone teeth
overhead. Steam vents and bouncy mushrooms are its jump pads. Nothing may be placed on a jump pad (mapkit clearOf / rectClear).

**THE UNDERGROUND (v0.99.46)**

```
        WEST                 CENTRE                 EAST
NORTH   CRYSTAL CAVES        SLIME CANALS           THE OLD SUBWAY
        crystal clusters,    two canals with        two rail lines, parked
        THE GIANT CRYSTAL    crossings, towpaths,   trains, THE OLD STATION's
                             THE GREAT OUTFLOW      platform + gantries
MIDDLE  MUSHROOM GROVE       THE JUNCTION           THE PIPE WORKS
        toadstool clusters,  the brick chamber,     sewer pipes, valve tanks,
        THE GIANT TOADSTOOL  THE OLD WELL fountain  THE BIG VALVE
SOUTH   THE DRIP GROTTO      THE GREAT CAVERN       THE LOST DEPOT
        stalagmites round    open rock (the king's  crates, a siding,
        THE DRIP POOL        arena)                 THE JUNK HEAP
```

- **Spine.** Brick walkways north to south and west to east cross in the
  junction chamber, and cross the canals where the canals have gaps.
- **Heights.** The toadstool's mossy mound, the junk heap, two cave knolls,
  the station platform (a step). Lanterns are the Underground's lamps.
- **Measured:** 1 fountain, 0 rule breaks, about 95% open ground, 60
  lanterns, 78 pot and 42 chest spots.

**All five stages now follow this file** (v0.99.46). The old noise
terraces, sheer cliffs and solid border walls are gone from the code.

**JUNGLE ISLAND (v0.99.60, stage 2, `src3d/jungle3d.js`)**

Twice Main Street's size each way (Mark: "each section double the size"):
the map runs from -4608 to 4608 (recipe X0 / X1), so each district is 3072
px a side and the land is about 3 times Main Street's. A chocolate island:
Aztec ruins, cacao trees and a hot-fudge volcano.

```
        WEST                  CENTRE                 EAST
NORTH   THE FUDGE VOLCANO     WATERFALL CLIFFS       THE LOST TEMPLE
        the cone, its crater  three terraces, the    four tiers + a grand
        lake, 3 fudge rivers, river's falls          stair; THE ARENA on top,
        a shrine ledge                               the ball court
MIDDLE  TREETOP VILLAGE       IDOL PLAZA             SECRET COVE
        5 decks on stilts,    THE IDOL HEAD, a ring  the bay, its headland,
        rope bridges, pads    of pillars, braziers   two sea arches
SOUTH   BASE CAMP (start)     SHIPWRECK BEACH        CENOTE RUINS
        tents round the fire, THE WRECK, dunes       the sinkhole pool,
        the radio, a helipad                         a ring of pillars
```

- **The edge is the sea** (B4 for an island): the coast is a wobbly
  superellipse with the cove cut in (`coastR`); past the shallows the SURF
  pushes you back to the beach (`shore`, with a toast); no quarantine field.
- **Spine.** A stone causeway from base camp through the idol plaza to the
  temple stair, with a branch to the volcano; jungle paths reach every
  district; the river runs north to south from the falls, and the ways cross
  it on bridges (computed where they meet).
- **Ground rules** (new recipe hooks): `slowAt` (wading: the river 0.7, the
  shallows 0.72; never on a bridge), `hurtAt` (the crater lake + the fudge
  rivers burn: hop them), `hExtra` (the beach slopes into the sea).
- **Heights.** The volcano (a hill with a crater), the falls' three terraces,
  the temple's four tiers, the headland, two dunes. Every height is a thing.
- **New: FLOATING decks** (`float: true` solids): the treetop decks and their
  rope bridges are walked UNDER (collision ignores them) and stood ON only
  when you come from above (a jump pad under three of them, a jump, the next
  plank).
- **New: ROOTED things** (`root: true`, jungle trees, boulders, the wreck,
  the arches) may stand on a slope: the kit sinks them by the ground's drop
  round their footprint (`sink`), so no edge floats. The rule test checks the
  sink instead of flat ground.
- **The rainforest (v0.99.61, Mark: "more foresty than jungle ... a more lush
  canopy and higher trees").** A jungle is not a park with clumps: every bit
  of land that is not a path (75 px clear), a landmark's clearing, the river or
  a GLADE is filled on a jittered 112 px grid, in layers: EMERGENT GIANTS (8+
  high, buttress roots, flat umbrella crowns, vines; kept 170 px off the
  paths), JUNGLE TREES (5 high), CACAO trees, BANANA plants, and FERNS on the
  floor (walk-through). GLADES come from a smooth noise (about a third of the
  land) and are the fighting rooms; density is set per district (the treetop
  village thickest, the volcano's ash thinnest). The floor is dappled with shade
  under every crown. The town rule of 170 trees per Main Street is lifted here
  on purpose (`TREE_MAX`).
- **The view (v0.99.61):** tree pictures are drawn past the built chunks out
  to the fog (no bare horizon, no pop-in), and a tall tree between the camera
  and the hero turns see-through.
- **Measured:** 0 rule breaks, about 96% open land (trunks only), ~1270
  trees (183 giants, 512 jungle trees, 184 cacao, 279 bananas, 117 palms),
  ~320 ferns, 26 torches, about 133 pot and 68 chest spots (`LOOT_K` 2.2),
  10 shrines, 4 portals.

### SNOW CONE PEAK (stage 7, v1.1.0, `src3d/peak3d.js`)

```
  THE FROZEN FALLS      THE GIANT SNOW CONE        THE SLED RUN
  ice wall, plunge      a snow hill in two walled  an ice loop with a sled
  pool, river head      steps, stairs N and S      round the ski jump
  THE SNOWY PINES       FROSTY SQUARE (start)      THE ICE RINK
  woods, the gondola,   cocoa mug, chalets,        hockey lines, goals, the
  the river + bridge    light strings              smoother, scoop snowman
  IGLOO VILLAGE         THE SUNDAE BOWL (arena)    THE BIG FREEZER
  igloos round a        whipped cream rim, dark    what fell out of it: cubes,
  frozen lake           sauce floor, wafer posts   ice pops, peas
```

- **Spine.** North from the square to the snow hill's stairs, south to the bowl, west over the river bridge, east onto the rink. Spurs to every district.
- **Ice is a surface, not a wall** (`iceAt`): the river, pool, rink, lake and the sled loop. Any path or bridge across it is dry. No object stands on it.
- **Heights.** The snow hill (two walls, stairs), the ski jump's mound, the freezer's lid (a marshmallow pad beside it lifts you up).
- **Ground.** Pale blue snow, never pure white; paths a shade darker; the arena dark on purpose.
- **Terraces** can now have their stairs north and south (`st.ns`).

**All seven stages now follow this file.**

## 4. The ship checklist (the suite's 'map' tests check 1 to 5)

1. Nothing straddles a level change; nothing sits on a slope or ramp (P8).
2. No pot or chest inside a prop or building (P9).
3. No street lamp, hydrant or bin outside a street, square or site (P1, P2).
4. Fountains: exactly the landmark ones (P5).
5. Shrines, portals, the arena and the start sit on open, flat ground (P10).
6. Open-space share at or above 55% (O1).
7. A top-down overview and a few street-level shots, looked at by eye.
