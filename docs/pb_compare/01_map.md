# The map and everything in it: PokéBonk vs Portion Control
Scope: map data, terrain, ground, cliffs, water, props, landmarks, interactable placement, sky/fog/light, time of day and weather, zones, movement and camera against the world, minimap, and the post pass as it touches the world. Read: their `enemies.js` World class (L10035-13000), env packs and prop renderer (L4812-5530), `rules.js` biome table (L14-1990), `buildplan.js` interactables (L7835-8190, tides L3410), `main.js` (sky L1469-1560, post L1239-1322, fog L1701, stage build L33875, weather L34298, motes L36407, camera L36601, minimap L43166, big map L39999-40380), `dexmoves.js` player movement (L3740-3900); ours `mapkit3d.js`, `stages3d.js`, `mainstreet3d.js`, `jungle3d.js`, `district3d.js`, `city3d.js`, `water3d.js`, `models3d.js`, `map3d.js`, `engine3d.js`, `gfx3d.js`, `run3d.js`, `tuning.js`, plus the earlier study/critique and DECISIONS.
Confidence: every row read in code; unit conversions use our 32 px = 1 u. Corrections to the earlier notes: (a) our "next stage" in a tier already re-installs the SAME stage with a new seed, which is PokéBonk's zone method (MAP-13.01); (b) we do have a contour rock painter, but it only fires in sections named park/plaza, so kit stages never reach it (MAP-5.01); (c) PokéBonk's minimap paints no terrain at all, ours is richer (MAP-16.05); (d) their bushes are walk-through too (collider 0), so our v0.99.63 call matches them.

## Sub-areas
1. Roster and per-map data: which maps exist and what one map entry carries.
2. Scale, play area and the edge: sizes, crossing time, bounds, the rim or field.
3. Terrain generation: heights, terraces, roads, massifs, spawn, reachability, seeds, decks.
4. Ground surface painting: texel density, sampling, lawn tones, tufts, paths, dither, living ground.
5. Cliffs and level changes: slope test, wall-aligned courses, grass lip, foot AO.
6. Water, lava and ground hazards: water shading, foam, ponds, wading, lava, ice, tides.
7. Prop and tree placement: counts, woods and glades, placement rules, scale and sink.
8. Prop and tree rendering: billboards, wind sway, see-through, shadows, outlines, colliders.
9. Landmarks and vignettes: types, farthest-point placement, composition, reserved discs.
10. Interactable placement and visuals: spreading, counts, monument, flat spots, pads, beacons.
11. Sky, horizon, fog and light: dome, sun, clouds, panoramas, fog range, toon light.
12. Time of day, weather, ambient life and map events.
13. Zones as map variants: re-seed per zone, the final arena.
14. Movement against the world: step limit, ramps, ledges, hop, stuck rescue, enemies on terrain.
15. Camera against the world: terrain lift, blockers, how much ground you see.
16. Minimap and big map.
17. Renderer and post pass on the world.

## MAP.1 Roster and per-map data
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-1.01 | One biome record per map: size, sky top/bottom, fog colour/near/far, light, sun, hemi ground, 4 ground tones, path, 3 cliff tones, water, props, density, relief, weather, motes, zones, music, tex |  | rules.js:14-141 | STAGE_DEF holds roster, boss, name (sky only on The Underground); the look is spread over recipe painters, MAPCOL, EDGE | src3d/run3d.js:66-88, src3d/stages3d.js:61-85 | PARTIAL | 2 | one per-stage look record in STAGE_DEF; T7 |
| MAP-1.02 | About 20 maps in 3 regions (Kanto 6, Johto 6, Hoenn 2) plus specials (graveyard, wilds, safari, new island) |  | rules.js:1950-1985 | 6 stages: Main Street, Jungle Island, Park, Suburbs, Labs, Underground (paused, F11) | src3d/run3d.js:66-86 | PARTIAL | 1 | content count is not the gap; keep |
| MAP-1.03 | Shape generators (island, cave, ancient, valley, lake, summit, pasture, grotto, jungle, crater) share one toolbox |  | enemies.js:11359-11405 | The MAP KIT turns a recipe into a module; hooks hExtra, slowAt, hurtAt, shore, borderPaint, meshes, hMax, water | src3d/mapkit3d.js:73-370 | MATCH | 0 | keep |
| MAP-1.04 | Rock palette per map: base a/b, light, dark, ink, moss A/B and amount, pale strata band, brick width range, ground kind |  | enemies.js:10043-10120 | One global ROCK/STONE set; way styles in STY | src3d/city3d.js:85-88, src3d/mapkit3d.js:59-70 | PARTIAL | 2 | rock palette per recipe; T1 |
| MAP-1.05 | Texture tones per map (3 lawn greens, side, lip, 2 path, leaf, bark, rock, accent, deco list) |  | rules.js:128-139 | 4 close GRASS shades shared; each recipe paints its own base colours | src3d/city3d.js:87, src3d/stages3d.js:34-38 | PARTIAL | 1 | per-stage palette; T7 |
| MAP-1.06 | Env pack: 6 tree + 5 big + 7 small slots, each {sprite, scale, sway, collider, shadow, model?} |  | enemies.js:4812-4900 | Model builders + KEYS list + PROP_R + SOLID_PROP + TREE_VARIANTS; no fixed slot schema | src3d/city3d.js:480,499-506, src3d/mapkit3d.js:166 | PARTIAL | 2 | prop-slot schema per stage; T7 |
| MAP-1.07 | Tiny per-map assets (four 128 px tiles, a 2048 x 128 atlas, 2 panoramas) loaded per map with 3 retries (1.5 s, 3 s) |  | enemies.js:5496-5530, 12512-12523 | Everything is code-made; every stage's code loads at boot, no retry path needed | src3d/stages3d.js:258,545,739,916 | PARTIAL | 1 | lazy stage packs; T7 |

## MAP.2 Scale, play area and the edge
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-2.01 | Maps 340-400 u (forest 360, island 500, safari 600, wilds 840); play square = world/2 - 12 each way (forest 336 u) |  | rules.js:18,505, enemies.js:10295 | 144 u on 5 stages (4608 px); jungle 288 u | src3d/mainstreet3d.js:21, src3d/mapkit3d.js:13, src3d/jungle3d.js:32 | PARTIAL | 2 | bigger town maps are Mark's call (critique D5); T5 |
| MAP-2.02 | About 53-57 s to cross on foot: 6.3 u/s, ~1.8 u hero, ~200 hero heights wide | ★ | dexmoves.js:2182 | 5.05 u/s walk, 7.07 sprint, hero 1.63 u: Main Street 28.5 s (88 hero heights), jungle 57 s | src3d/run3d.js:27,3279, src/config.js:114 | PARTIAL | 2 | jungle already right; scale others with D5; T5 |
| MAP-2.03 | Speed in hero heights a second about 3.5 |  | dexmoves.js:2182 | 3.1 walk, 4.3 sprint | src/snack/tuning.js:296 | MATCH | 0 | keep |
| MAP-2.04 | Hard clamp at walkLim (play - 2); outside, the ground rises 18-26 u into a fogged mountain rim |  | enemies.js:11895,11501 | Holographic QUARANTINE FIELD (solid border chunks, scrolling kid text, touch toast); fog-coloured ground beyond | src3d/mapkit3d.js:335-337,456-470, src3d/mainstreet3d.js:784-866 | DIFFERENT (W4) | 1 | keep |
| MAP-2.05 | Island edge is the open sea: opaque past the shallows, a sea skirt under the horizon |  | enemies.js:12596-12620,12744 | Jungle: painted sea on border chunks, surf pushes you back with a toast | src3d/jungle3d.js:344-349,370, src3d/run3d.js:3353-3361 | MATCH | 0 | keep |
| MAP-2.06 | Arena maps are circles (arenaR); the camera boom shortens to stay inside |  | main.js:36620-36628 | King's arena is a ring inside the map (430 px = 13.4 u) with a red hologram wall | src/snack/tuning.js:357, src3d/run3d.js:3036-3051 | PARTIAL | 1 | keep |
| MAP-2.07 | Heightfield cell 1.12 u (forest 321 x 321, one mesh; wilds/safari 8 x 8 chunk meshes) |  | enemies.js:10246,12454 | Terrain grid 16 px = 0.5 u; 16-u chunk meshes 32 x 32, a flat chunk is 2 triangles | src3d/district3d.js:126, src3d/city3d.js:323-341 | MATCH | 0 | keep (finer) |

## MAP.3 Terrain generation
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-3.01 | Heights from fbm noise (freq 0.011, 4 octaves) times relief levels (forest 5) |  | enemies.js:11463 | Every height is a THING: hills, decks, slabs, basins; no noise | src3d/mapkit3d.js:96-112 | DIFFERENT (W9, E1) | 1 | keep |
| MAP-3.02 | Terraces 4.6 u (2-3 hero heights); a noise sets each step's softness (0.035-0.435), so sheer cliffs and grassy slopes share a map | ★ | enemies.js:11470-11476 | One level 1.5 u; natural ground only slopes; jungle falls 1.5/3/4.5 u, temple hard tiers, volcano 7 u | src3d/district3d.js:126, src3d/jungle3d.js:111-118 | DIFFERENT (W9, E2) | 2 | steeper built walls on the jungle (critique 4B); T1 |
| MAP-3.03 | Roads: 4-5 random walks from the centre (15 u steps, +-0.55 rad); within 8-3 u the terrace blends to raw height, so cliffs become ramps |  | enemies.js:11412-11420,11478 | A named spine and a hierarchy of ways laid by the recipe (S2, S3); roads are paint on flat ground | src3d/mapkit3d.js:118-135, src3d/stages3d.js:97-110 | DIFFERENT (W1) | 1 | keep |
| MAP-3.04 | 2 massifs (44-50 u discs at 0.4-0.68 of play) raised to the top terrace with a 2.3-turn spiral road; landmarks on top |  | enemies.js:11433-11455 | Hand-made big heights with a way up: the fudge volcano, the reactor deck, the temple's grand stair | src3d/jungle3d.js:111-118,277-279 | PARTIAL | 1 | keep |
| MAP-3.05 | Spawn: centre flattened to terrace 1 within 9-18 u, 18 u free of trees |  | enemies.js:11498,10374 | START kept 150 px (4.7 u) clear; all 4 kit stages start at the same default {256,330} fountain plaza | src3d/mapkit3d.js:78,152 | PARTIAL | 2 | own start dressing per stage; T1 |
| MAP-3.06 | Reachability: flood fill (step <= 0.9 per cell); any plateau of 70+ cells gets a ramp carved (slope <= 0.42, >= 6 u), up to 40 passes |  | enemies.js:11679-11760,11801-11828 | E3 by hand (every raised surface shows its way up) plus the suite's map rules; no automatic fill | tests/snack3d_acceptance.js:519-550 | PARTIAL | 1 | reachability check in tools/collision_audit.js; T1 |
| MAP-3.07 | Final field: +0.12 small noise then one 3 x 3 binomial blur |  | enemies.js:11499-11510 | Smoothstep falloffs per thing, bilinear 0.5 u grid | src3d/mapkit3d.js:96-112, src3d/district3d.js:142-149 | MATCH | 0 | keep |
| MAP-3.08 | Seeded: terrain, props (seed ^ 11259375), landmarks (seed ^ 1715004); same seed, same map |  | enemies.js:10343,11520 | D.seed 0-999 per install drives the recipe RNG | src3d/district3d.js:139, src3d/mapkit3d.js:323 | MATCH | 0 | keep |
| MAP-3.09 | Decks over ground: heightAt(x,z,y) lets you walk under a deck more than 3 u up when you are 2.2 u below it |  | enemies.js:11846-11860 | FLOAT decks and rope bridges: walk under, stand on only from above | src3d/run3d.js:3176-3180,3204 | MATCH | 0 | keep |
| MAP-3.10 | Big maps (wilds, safari) split into danger tiers and gated areas by distance (tierAt, areaAt) |  | enemies.js:11098-11104 | Districts have identities, not danger levels; difficulty follows the clock | none | MISSING | 1 | danger rising toward the arena on a big map; PB4 |

## MAP.4 Ground surface painting
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-4.01 | One texel density, 13.5 per unit, for ground, cliffs and sprites (sprite 0.074 u per px) | ★ | enemies.js:10035 | Ground art 32/u (HD baked 64), texturize in 2 x 2 blocks (16/u), walls 16 x 18, grain 16, flat pictures 18-232, hero 72 | src3d/city3d.js:293,721, src3d/models3d.js:1550 | PARTIAL | 3 | PC3.TPU = 32 everywhere; T1 |
| MAP-4.02 | Sampling: mag nearest, min trilinear, aniso 4, repeat; atlas nearest, no mips |  | enemies.js:5507,5510 | Ground and walls NEAREST_LINEAR_MIPLINEAR, aniso 4; Imp pictures and water nearest, no mips | src3d/city3d.js:290,302,318, src3d/models3d.js:1560, src3d/water3d.js:24 | PARTIAL | 1 | mips on Imp and water; T1 |
| MAP-4.03 | Every border is a hard cut on the pixel grid with 4 x 4 Bayer dither; never a cross-fade | ★ | enemies.js:10041,12270 | Canvas arcs, ellipses, round-cap strokes, alpha blobs, 2x bake: soft vector edges, no dither | src3d/mapkit3d.js:40-46,373-381, src3d/stages3d.js:15-25 | MISSING | 3 | pixel-stepped fills and Bayer borders; T1 |
| MAP-4.04 | Procedural lawn: the tile's average colour in 3 flat tones over 2-octave noise patches (cuts 0.38 / 0.6, dithered) | ★ | enemies.js:10163-10170 | Base fill + 18 alpha blobs (22-70 px) + 4 close shades in 16 px squares | src3d/stages3d.js:34-38, src3d/city3d.js:87,147-150 | PARTIAL | 2 | 3 tones in noise patches; T1 |
| MAP-4.05 | Tufts: one 5 x 3 "v v" per 7 x 6 px cell (~2.4 per u²), lit or dark by patch; 4-petal flowers per 11 x 11 cell (9-15%, 4 colours) |  | enemies.js:10171-10190 | 220 specks of 2 x 4 px a chunk (~0.9 per u²), rare 1 px flowers, a flower ring on hill crowns | src3d/stages3d.js:37, src3d/city3d.js:118, src3d/mainstreet3d.js:717 | PARTIAL | 2 | stamped tufts and petals; T1 |
| MAP-4.06 | Sand: ripple rows 8 px apart that wave, pebbles; snow: lumps with lavender undersides, twinkling glints |  | enemies.js:10194-10237 | Beach sand is a flat fill with specks | src3d/jungle3d.js:376-380 | PARTIAL | 1 | sand ripples on the beach; T1 |
| MAP-4.07 | No visible repeat: dithered pick between two offset copies of the tile |  | enemies.js:12249-12260 | No tile at all: every chunk painted from world-pixel hashes | src3d/city3d.js:79-83,89 | MATCH | 0 | keep |
| MAP-4.08 | Path: hard switch where the path mask > 0.56 (+-dither), path tile at sprite density |  | enemies.js:12259 | 9 way styles (paved, dirt, gravel, sand, road, service, brick, metal, frost) with edge bands, ticks, grit, worn middle, lane dashes | src3d/mapkit3d.js:59-70,373-404 | PARTIAL | 1 | pixel-stepped way edges; T1 |
| MAP-4.09 | Living ground: wind bands combing the lawn (never on rock or shore) |  | enemies.js:12327 | none | none | MISSING | 2 | with tree sway; T1 |
| MAP-4.10 | Under a canopy: floor in shade, sun flecks that sway with the leaves, in stepped bands |  | enemies.js:12419 | Jungle floor shaded under every crown with 7 dapple patches, static | src3d/jungle3d.js:389-400 | PARTIAL | 1 | move the flecks; PB4 |
| MAP-4.11 | Ground zones by height and mask (meadow, highland, alpine, snow; tuff, ash, crust on the island) with wandering dithered borders |  | enemies.js:12134-12160 | Ground by district painter; an ash ring round the volcano | src3d/jungle3d.js:403 | PARTIAL | 1 | keep |
| MAP-4.12 | Ground lit per pixel by the zone's sun with the toon bands |  | enemies.js:10238-10245 | Per-vertex Lambert from a fixed SE sun baked in vertex colour (0.42-1.12, +0.045 per unit height) | src3d/city3d.js:642-660 | PARTIAL | 2 | 2 bands + dither; T1 |

## MAP.5 Cliffs and level changes
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-5.01 | Slope test per pixel: rock where 1 - n.y > 0.32 (+-hash); one mesh, one shader |  | enemies.js:12127,12271 | texturize paints rock where slope > 0.18 and h > 0.15, but only in sections named park/plaza; kit stages show the top-down picture on slopes | src3d/city3d.js:96-114 | PARTIAL | 3 | slope-tested cliff paint in the bake on every stage; T1 |
| MAP-5.02 | Wall UV along the wall: u = world X or Z (dithered swap), v = world Y, snapped to the grid; never stretched |  | enemies.js:12274 | Top-down projection, stretched by sqrt(1 + slope²) | src3d/city3d.js:642-670 | MISSING | 3 | contour courses, then skirt meshes; T1 |
| MAP-5.03 | Stone courses: 0.95 u rows warped by noise, random brick width per row, 3-tone cel shade, 2 px bevels, 1 px ink seams, chipped corners, dripping moss | ★ | enemies.js:10127-10160 | Rock colour band by floor(h x 3); the temple's stone-block meshes with real steps are the one exception | src3d/city3d.js:111-113, src3d/jungle3d.js:277-279 | PARTIAL | 3 | course painter; jungle first; T1 |
| MAP-5.04 | Grass lip: lawn hangs 0.22-0.77 u over each wall top per 2 px column, dark 1.5 px tip, only on walls taller than 1.2 u | ★ | enemies.js:12282-12290 | none | none | MISSING | 3 | T1 |
| MAP-5.05 | Foot AO (down to 0.68 within 1.8 u of the base) and a 10% contact shadow on the ground below |  | enemies.js:12279-12281 | none | none | MISSING | 2 | T1 |
| MAP-5.06 | Per-vertex local max/min height over 2.5 u (separable dilate/erode) feeds lip and AO |  | enemies.js:11938-11960 | none; the bake samples M.h only | src3d/city3d.js:654-659 | MISSING | 2 | T1 (enables 5.04, 5.05) |

## MAP.6 Water, lava and ground hazards
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-6.01 | Water shaded from a half-float height map: depth sets deep vs shallow colour; ponds scaled so they read deep |  | enemies.js:12623-12700 | Two animated layers (deep drift + wave streaks); a river flows downstream, ponds and sea drift; dug-out bed | src3d/water3d.js:1-20,74-80 | PARTIAL | 1 | depth-tinted shallows; T1 |
| MAP-6.02 | Shore foam: a thin line from depth over ground slope, pulsing 0.3 +- 0.12 |  | enemies.js:12701-12712 | Painted sand rim; a static painted surf line on the island | src3d/mapkit3d.js:427-432, src3d/jungle3d.js:378 | PARTIAL | 1 | animated foam ring; T1 |
| MAP-6.03 | Ripples snapped to 8 px a unit; sparkle threshold per map |  | enemies.js:12695 | Glints in the wave layer, 64 px nearest tiles | src3d/water3d.js:40-60 | MATCH | 0 | keep |
| MAP-6.04 | Ponds: 6 x sqrt(areaMul), r 6-11 u, only on a flat terrace, 30+ u apart, dug 0.3 u with a 3.2 u shelf, then a landmark |  | enemies.js:11769-11800 | Ponds fixed by recipe (park pond ~9 x 7 u, duck pond 3.75 u), bed dug 0.8 u | src3d/stages3d.js:86,94, src3d/water3d.js:17-19 | PARTIAL | 1 | keep (recipe) |
| MAP-6.05 | Lily pads: up to 6 a pond, a third with a flower |  | enemies.js:11635-11677 | none | none | MISSING | 1 | PB4 |
| MAP-6.06 | Wading x0.85, swimming x0.7, you float 0.5 u under the surface |  | dexmoves.js:3747-3757 | Wading x0.62 ponds, 0.7 river, 0.72 shallows; sink up to 0.8 u; splash ring and slosh | src3d/mapkit3d.js:357-361, src3d/jungle3d.js:350-356, src3d/run3d.js:3363-3371 | MATCH | 0 | keep |
| MAP-6.07 | Lava: unlit flat pixel bands (dark red, orange, gold) that flow, a drifting crust, glowing banks |  | enemies.js:12389 | Hot fudge rivers and crater lake, painted strokes, static | src3d/jungle3d.js:92,149-153,455 | PARTIAL | 2 | flow the fudge like water3d; PB4 |
| MAP-6.08 | Lava burns 8% max HP and bounces you up at 13 u/s |  | dexmoves.js:3895 | hurtAt 6 (river) / 9 (crater), toast "HOT FUDGE! HOP OVER IT!" | src3d/jungle3d.js:359-363, src3d/run3d.js:3376-3382 | MATCH | 0 | keep |
| MAP-6.09 | Frozen lake: opaque ice, cracks, glints, skating physics |  | enemies.js:12712-12730, dexmoves.js:3748-3753 | none | none | N/A (no ice stage) | 0 | keep |
| MAP-6.10 | Tides on the coast: every 70 s the water rises 0.95 u, rings at the new shoreline |  | buildplan.js:3415-3440 | none | none | MISSING | 1 | PB4 |

## MAP.7 Prop and tree placement
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-7.01 | Counts by area: trees 380 x density x (world/280)², big 260x, small 2200x (forest ~630 / 430 / 3600) |  | enemies.js:10374 | By host: ~80 trees Main Street, ~140 park, ~50 suburbs, ~1270 jungle (+320 ferns); few small props | docs/MAP_DESIGN.md:205-395 | PARTIAL | 2 | a small-prop scatter tier; T1 |
| MAP-7.02 | Ground deco: 7000 x areaMul grass tuft quads (~11,500 on the forest), cut past 75 u |  | enemies.js:12820-12860 | Painted only; ferns in the jungle | src3d/jungle3d.js:255-258 | MISSING | 2 | T1 |
| MAP-7.03 | Woods and glades: trees only where noise (freq 0.025) > -0.1; small props in drifts (0.05 > -0.15) | ★ | enemies.js:10372-10374 | Jungle glades from a smooth noise (620 px, < 0.38 open), density 0.45-0.8 per district; towns use host clusters of 3-6 (P6) | src3d/jungle3d.js:231-239, src3d/mapkit3d.js:212-220 | PARTIAL | 1 | noise glades in the park woods too; T1 |
| MAP-7.04 | Rules: flat (n.y > 0.94), dry, not reserved, off roads (mask > 0.3), big props flat +-1.5 u, spawn clear 18/14/6 u |  | enemies.js:10345-10352 | clearOf: flat within r + 24 px (+-0.04 u), lanes clear, ponds, specials 120-150 px, arena 470 px, prop spacing | src3d/mapkit3d.js:183-204 | MATCH | 0 | keep |
| MAP-7.05 | Random flip, scale 0.85-1.2, sunk 0.08 u |  | enemies.js:10353-10356 | Scale 0.85-1.3, hashed yaw, tint and width per copy, Imp foot dug 0.06, rooted things sunk on slopes | src3d/mapkit3d.js:172-181,214, src3d/city3d.js:464, src3d/models3d.js:1574 | MATCH | 0 | keep |

## MAP.8 Prop and tree rendering
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-8.01 | All billboard props of a map are ONE instanced draw, never culled |  | enemies.js:5404,5476 | One thin-instance set per species, culled with a 12% margin | src3d/models3d.js:118-135,1544-1594 | DIFFERENT (P2) | 0 | keep |
| MAP-8.02 | Cylindrical billboard (turns about Y) on a 1 x 6-segment plane so it can bend |  | enemies.js:5440-5455 | Imp quad turns about Y; one segment | src3d/models3d.js:1532,1600 | PARTIAL | 1 | 6 segments for sway; T1 |
| MAP-8.03 | Hand-painted atlas sprites (a tree ~43 x 61 px at 0.085 u per px) |  | enemies.js:4814-4850 | Low-poly models snapshotted from the CLOSE tilt at 256 px long side: faceted cards | src3d/models3d.js:1544-1560 | PARTIAL | 2 | size pictures by TPU, supersample; T1 |
| MAP-8.04 | Wind sway in whole atlas pixels: bend² above a stiff trunk (0.22), gust 0.35-1, wave along one wind direction, arc dip; trees 0.06-0.1, grass 0.15-0.18; x2.2 in rain or sand | ★ | enemies.js:5393-5403,5447-5452 | none (no sway code in src3d) | none | MISSING | 3 | T1 |
| MAP-8.05 | Grass tufts bend away from the hero within 1.4 u |  | enemies.js:12845-12850 | none | none | MISSING | 1 | PB4 |
| MAP-8.06 | See-through: props near the camera-hero segment fade by a 4 x 4 Bayer screen door (band 0.35w + 0.8 to 0.6w + 2.5); same on GLB props |  | enemies.js:5458-5470 | Tall trees: copies in a 32%-alpha set (band 0.42w + 0.3); buildings fade fully (A5) | src3d/models3d.js:1583-1589,1605-1615, src3d/city3d.js:796 | PARTIAL | 2 | Bayer discard, no sorting; T1 |
| MAP-8.07 | Grounding: sprite base darkened to 0.78 over its bottom 22% |  | enemies.js:5473 | none | none | MISSING | 1 | T1 |
| MAP-8.08 | Prop blob shadows: one instanced batch, ellipse x0.7, plum at 32% |  | enemies.js:5477-5490 | Blob discs for movers only (cap 1200); static things get a painted shadow | src3d/gfx3d.js:43-60 | PARTIAL | 1 | keep |
| MAP-8.09 | Baked shadow mask: 2 texels a unit, an ellipse per prop offset from the sun, cut on the pixel grid, ONE cool tone so overlaps never stack |  | enemies.js:11906-11925,12377 | Alpha circles (0.16) under trees and rects under houses painted into the bake; overlaps stack | src3d/mapkit3d.js:476-484 | PARTIAL | 2 | max-blend mask, one tone; T1 |
| MAP-8.10 | GLB props: 276-2100 tris, 128 px textures, toon gradient + inverted-hull outline (0.045 u, plum) |  | enemies.js:12805-12815 | Code-built low poly with 16/u grain, Lambert, no outline | src3d/models3d.js:37,247-253 | PARTIAL | 2 | outline from the post pass; T1 |
| MAP-8.11 | Colliders: circle r = collider x scale x 0.9, height 1.5 (boulder, stump, log) / 6 / 8; bushes and grass 0 |  | enemies.js:10357-10362,13009,4870-4890 | Solids fitted to mesh footprints, 4 px inside the trunk; bushes and bananas walk-through | src3d/city3d.js:469-497 | MATCH | 0 | keep |
| MAP-8.12 | Collision grid of 8 u cells; resolve, lineClear, walkClear helpers |  | enemies.js:12899-12985 | Per-chunk (16 u) solids, rect push-out, only things taller than you | src3d/run3d.js:3194-3220 | MATCH | 0 | keep |
| MAP-8.13 | Tree heights 2.7-5.8 u; landmark oak 11.6 u |  | enemies.js:11598-11604 | Jungle giants 8+ u, jungle trees 5 u, 4 giant variants | docs/MAP_DESIGN.md:380-385, src3d/models3d.js:936 | MATCH | 0 | keep |

## MAP.9 Landmarks and vignettes
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-9.01 | 4-6 landmark vignettes a map, placed by best-of-40 farthest-point sampling (35 u from centre, flat within r) | ★ | enemies.js:11518-11560 | One landmark per district at a fixed recipe spot (S5), the same every run | docs/MAP_DESIGN.md:77-79, src3d/stages3d.js:92-135 | DIFFERENT (W2, S6) | 1 | keep fixed; add 2-3 roaming vignettes per recipe; T1 |
| MAP-9.02 | A vignette is hero prop + ring + scatter: oak + 7 trees at 6.5-8.5 u + 26 ferns; 12 shrooms at 4.3 u; arch + 2 boulders; meadow of 75 flowers |  | enemies.js:11563-11633 | ring() helper; fountain + bench ring + 8 lamps + 8-tree frame; ruins pillar ring; idol + pillars + braziers | src3d/mapkit3d.js:263-269, src3d/stages3d.js:116-125 | PARTIAL | 1 | a vignettes list in recipes; T1 |
| MAP-9.03 | Types and radii: grove 9, fairy 6.5, arch 6, hollow 6, meadow 9, boulders 7.5, pond 10 |  | enemies.js:10248-10256 | Themed per stage: fountain, crane, skate bowl, giant cupcake, lollipop, giant slide, standing stones, idol, wreck, cenote | src3d/stages3d.js:61-135, src3d/jungle3d.js:64-80 | MATCH | 0 | keep (ours themed) |
| MAP-9.04 | Reserved discs: landmarks reserve their radius, interactables r + 0.6 |  | enemies.js:10280-10291, buildplan.js:7910 | S.reserves rects, nearSpecial radii, the arena 470 px | src3d/mapkit3d.js:174-180,302 | MATCH | 0 | keep |
| MAP-9.05 | The first landmarks sit on the massif tops |  | enemies.js:11542-11543 | Hill shrine on the park's big hill; the King's arena on the temple top | src3d/stages3d.js:78,92 | MATCH | 0 | keep |

## MAP.10 Interactable placement and visuals (effects: RUN domain)
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-10.01 | Each interactable is the best of 30 spots by distance to landmarks and every placed thing; same kind counts x0.5, same group x0.65 (spread wider) | ★ | buildplan.js:7976-7990 | Shrines at fixed recipe spots; chests 280 px (8.75 u) apart in clearings; pots by host; 80 / 40 dealt at random from checked spots | src3d/stages3d.js:75-80, src3d/mapkit3d.js:287-296,493-499 | PARTIAL | 2 | farthest-point dealing; T5 |
| MAP-10.02 | Counts per zone a(x) = x(0.5 + 0.5 areaMul): forest ~19 chests, 19 gold rocks, 4 free, 3 cursed, 7 altars, 3 challenge, 3 slots, 7 berries, 3 cages + ~14 one-off kinds |  | buildplan.js:7992,8018-8041 | 40 chests + 80 pots (x2.2 jungle), 10 shrines (6 charge, 4 challenge), 1 portal | src3d/run3d.js:2865-2866, src3d/stages3d.js:75-80 | PARTIAL | 1 | more kinds; T5 |
| MAP-10.03 | Chest density on the forest about 1 per 5,900 u² of play |  | buildplan.js:8039 | About 1 per 520 u² (40 on 144 u): 11x denser | src3d/run3d.js:2866 | PARTIAL | 1 | measure with the bot; T5 |
| MAP-10.04 | Boss monument at 0.55-0.97 of the play radius, farthest-point |  | buildplan.js:7996 | One of 4 fixed edge PORTAL spots a run; a fixed ARENA | src3d/district3d.js:117-119, src3d/stages3d.js:81-82 | PARTIAL | 1 | waking it is RUN; T5 |
| MAP-10.05 | levelSpot: flat on 8 rays at 4.4 u (+-0.9), nudged out up to 14 u |  | buildplan.js:8079-8100 | clearOf flat within r + 24 px; suite checks specials on flat open ground | src3d/mapkit3d.js:202, tests/snack3d_acceptance.js:550 | MATCH | 0 | keep |
| MAP-10.06 | dropSpot: rings out to 70 u through 4 strictness tiers (height 1.8 / 3.5 / 8 / any, slope, portal gap) |  | buildplan.js:8136-8190 | A boss chest drops at the kill spot | src3d/run3d.js:1567 | PARTIAL | 1 | validSpot search for drops; F |
| MAP-10.07 | Bounce mushrooms: a(3) a map, 45+ u apart, beside a 3.5-7 u ledge 5-8 u away, launch onto its top |  | buildplan.js:8101-8135 | Jump pads by host (beside tall blocks, under treetop decks), launch 15.5 u/s | src3d/mapkit3d.js:304, src3d/jungle3d.js:171, src3d/run3d.js:3395-3403 | MATCH | 0 | keep |
| MAP-10.08 | Model height and touch radius per kind: chest 1.6 (x0.8), altar 3.8, shrine 6.3 (r 5), boss 6.2 (r 4), portal 6 (r 3.4) |  | buildplan.js:7860-7882,7903 | Chest, shrine, portal models; portal r 60 px (1.9 u), 2 s to enter | src/snack/tuning.js:353-355 | MATCH | 0 | keep |
| MAP-10.09 | Beacons: light pillars over chests, free chests (near fade 6-18 u), altars by tier colour, the portal |  | buildplan.js:7912-7920,7935-7940 | No beams over chests; shrines and the portal keep upright pillars | src3d/fx3d.js:52-86 | DIFFERENT (F10) | 0 | keep |
| MAP-10.10 | Breakable gold rocks a(14) for coins |  | buildplan.js:8040 | 80 pots where things are kept (P9) | src3d/mapkit3d.js:493-499 | MATCH | 0 | keep |
| MAP-10.11 | Leftover reminder: "N left, see the minimap" toast |  | main.js:34647 | none | none | MISSING | 1 | T6 |

## MAP.11 Sky, horizon, fog and light
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-11.01 | Sky dome at the far plane, pixelated in 4 x 4 screen blocks, 7 flat bands with dithered seams | ★ | main.js:1469,1495 | One flat clear colour #9fdcff (Underground #8a82b8) | src3d/engine3d.js:175,208-210, src3d/run3d.js:85 | MISSING | 3 | sky dome; T1 |
| MAP-11.02 | Pixel sun with a ring and 2 stepped glow bands; warm horizon glow in late zones |  | main.js:1500,1521 | none | none | MISSING | 1 | T1 |
| MAP-11.03 | Cel cumulus on a cloud plane: 4 tones (sunlit rim, white, lilac shade, dark base), drifting, cover per zone |  | main.js:1533-1550 | none | none | MISSING | 2 | T1 |
| MAP-11.04 | Two painted panorama rings (r 480 / 455, 96 segments) locked to the camera, 3 / 4 repeats, square texels, hazed to fog at the foot | ★ | enemies.js:12512-12600 | Nothing beyond the field: fog-coloured ground (W4 "only fog") | src3d/mapkit3d.js:456-470 | MISSING | 3 | a painted ring per stage, revisits W4 (Mark's call); T1 |
| MAP-11.05 | Fog near/far x1.5 / x1.35 of the biome (forest 82-290 u), own colour, camera far 600 |  | main.js:1701 | 24-56 u (pushed back with camera distance), fog = sky colour, maxZ 64 | src3d/engine3d.js:211-213,295 | PARTIAL | 2 | ~40-110 u with a horizon colour; T1 |
| MAP-11.06 | Fog capped at 80% so the far rim stays a silhouette |  | enemies.js:12441 | none | none | MISSING | 1 | T1 |
| MAP-11.07 | Toon light: 2 hard bands (N.L > 0.02, > 0.58), Bayer edge, shade keeps 30% of sun, sky term in thirds | ★ | enemies.js:10238-10245 | Lambert hemi 1.0 + sun 0.85 on models; ground unlit with baked vertex shade; the painted mech already shows the banded look | src3d/gfx3d.js:26-35, src3d/city3d.js:642-660 | PARTIAL | 2 | one stepped light model; T1 |
| MAP-11.08 | Light per zone: sun colour, intensity 1.6 x light, hemi ground colour, sun direction and height |  | main.js:1701, rules.js:47-83 | Fixed daytime hemi and sun | src3d/gfx3d.js:26-35 | PARTIAL | 1 | light in STAGE_DEF; T5 |
| MAP-11.09 | Shadow colour per biome (violet or plum, x0.72 light) |  | enemies.js:12027 | Grey Lambert shade | src3d/gfx3d.js:26-35 | MISSING | 1 | T1 |

## MAP.12 Time of day, weather, ambient life and map events
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-12.01 | Time of day per zone: day, golden afternoon, dusk with stars and fireflies; each sets sky, fog, light, sun, tint, clouds, glow, stars, motes | ★ | rules.js:47-83, main.js:1531 | One daylight look on every stage (A3) | src3d/engine3d.js:175 | MISSING | 3 | golden afternoon and late light inside A3 daylight; T5 |
| MAP-12.02 | Ambient motes per zone (pollen, leaves, fireflies, embers, ash, spray, crystals, drips, snow), 5-14 a second, 3-22 u round the hero |  | main.js:36407-36440,29196 | none | none | MISSING | 2 | T5 |
| MAP-12.03 | Weather from the biome list (clear, rain, fog, sand, hail, sun, ash): fog x0.5-0.85, sky bottom, light x0.8 / 1.15, wind x2.2 |  | main.js:33901,34309-34318 | none | none | DIFFERENT (deferred, DECISIONS 1 and 14.6) | 2 | PB4 |
| MAP-12.04 | Birds in V flocks crossing the sky |  | main.js:1554 | none | none | MISSING | 1 | PB4 |
| MAP-12.05 | Cloud shadows drifting over the ground: one cool tone, dithered rim |  | enemies.js:12372 | none | none | MISSING | 2 | T1 |
| MAP-12.06 | Map events as world features: volcano eruption (lava bombs, marks), blizzard (push, low sight, shelter), sea spout, coast tide |  | main.js:9567,12409-12418,12634, buildplan.js:3415 | none (weather events deferred) | none | DIFFERENT (deferred, DECISIONS 1) | 2 | fudge volcano eruption first; PB4 |

## MAP.13 Zones as map variants
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-13.01 | Each zone rebuilds the same map from the same rules with a new seed (seed + stage x 7919) and a new look | ★ | main.js:33875-33884 | The next stage of a tier re-installs the SAME stage with a new seed: detail re-dealt, layout fixed (W2), same look | src3d/run3d.js:2638, src3d/district3d.js:139 | PARTIAL | 1 | add the per-zone look; T5 |
| MAP-13.02 | Zone 4: a hand-built sanctuary arena with its own sky, fog (34-120 u) and music |  | rules.js:99-120, main.js:33878 | The King's arena is a fenced ring inside the same map with a red hologram wall | src3d/run3d.js:3036-3051 | PARTIAL | 1 | keep |

## MAP.14 Movement against the world
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-14.01 | Step limit: blocked when the ground ahead is more than 0.6 u (+ up to 1.2 with speed) above your feet; X and Z tested apart so you slide |  | dexmoves.js:3829-3848 | A rise steeper than 0.035 u per px and more than 0.3 u blocks you; slide along it | src3d/run3d.js:3318-3335 | MATCH | 0 | keep |
| MAP-14.02 | Ramps: slope <= 0.42, at least 6 u |  | enemies.js:11745-11750 | Ramps about 0.38 slope, entered only from the foot (W3, E4) | src3d/run3d.js:3186-3190,3208-3216 | MATCH | 0 | keep |
| MAP-14.03 | Low colliders (h 1.5) are cleared by a jump |  | enemies.js:10360,13009 | Rising in a hop ignores anything below its peak (M5) | src3d/run3d.js:3307-3313 | MATCH | 0 | keep |
| MAP-14.04 | Off a ledge you fall; air control limited |  | dexmoves.js:3812-3820 | Off a ledge: fall; double jump | src3d/run3d.js:3335-3337,3383-3395 | MATCH | 0 | keep |
| MAP-14.05 | Stuck rescue: 3 s with no progress, then 8 rays, then a teleport to a free spot 3-18 u away |  | dexmoves.js:3875-3885, enemies.js:12950 | none | none | MISSING | 1 | safety net; F |
| MAP-14.06 | Enemies glide on the surface (y eased 12/s), ignore cliffs, clamped to the play square |  | enemies.js:14114-14120 | Snacks follow the ground; rooftops are a refuge they cannot reach (W8) | src3d/district3d.js:153 | DIFFERENT (W8) | 0 | keep |

## MAP.15 Camera against the world
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-15.01 | Terrain lift: 4 samples along the boom stay >= ground + 0.8; the lift rises fast (22/s) and settles slowly (5/s) |  | main.js:36637-36650 | The final position is clamped to ground + 1.2, instantly | src3d/engine3d.js:308-310 | PARTIAL | 1 | eased 4-sample lift; T1 |
| MAP-15.02 | camBlock cylinders: tall landmarks lift the camera over them |  | main.js:36645 | Buildings and tall trees in the way fade instead (A5) | src3d/city3d.js:796 | DIFFERENT (A5) | 0 | keep |
| MAP-15.03 | Boom 9 at pitch 0.45, FOV 70 (+ up to 10 with speed): ~21 u of ground top to bottom |  | main.js:36651-36660 | CLOSE 5.05 at 0.45, FOV 1.15 landscape / 1.45 portrait: ~6.8 u | src3d/engine3d.js:199-200,235 | DIFFERENT (C2, C3) | 1 | offer a PB-framed preset; T1 |

## MAP.16 Minimap and big map
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-16.01 | Round minimap of 60 u radius (200 px = 60 u), turns with the camera (north-up setting) |  | main.js:43175-43180 | Square, north-up, a 43.75 u window (1400 px), camera wedge | src3d/map3d.js:160-186 | PARTIAL | 1 | rotate option and wider reach; T6 |
| MAP-16.02 | Enemies on the minimap: dots, elites and specials as icons, a pixel buffer when crowded |  | main.js:43290-43330 | none | none | MISSING | 2 | T6 |
| MAP-16.03 | Interactable icons with rarity rings (altar tier colour), boss portrait with HP ring |  | main.js:43215-43226 | Chest, pot, shrine (green, gold, purple, used grey), portal, arena ring, boss, you | src3d/map3d.js:110-160 | MATCH | 0 | keep |
| MAP-16.04 | Off-edge arrows to leads (portal after a clear, objectives, events) on the rim |  | main.js:43228-43240 | none | none | MISSING | 2 | T6 |
| MAP-16.05 | Minimap ground: a translucent panel and the world's square outline, no terrain picture |  | main.js:43176,43196 | A painted district map: tints, ways, ponds, tree dots, hills, the field outline | src3d/mapkit3d.js:504-536 | MATCH | 0 | keep (ours richer) |
| MAP-16.06 | Big map: 144 x 144 relief (ground ramp by height, cliff tint where slope > 0.45, hillshade 0.55-1.35, water) |  | main.js:39999-40035 | The same painted map at 1152-1792 px; hills as pale ovals | src3d/map3d.js:38-45 | PARTIAL | 1 | add hillshade; T6 |
| MAP-16.07 | Big map tools: zoom x1.5 steps, 1:1, pan, up to 3 pins, legend, "north is up", pad cursor |  | main.js:40338-40380,46065 | N and S marks, legend, close; no zoom or pins | src3d/map3d.js:190-212 | PARTIAL | 1 | T6 |
| MAP-16.08 | Redraw throttle; a "blind" event hides the minimap |  | main.js:43168-43178 | Redrawn 10 times a second | src3d/map3d.js:182 | MATCH | 0 | keep |

## MAP.17 Renderer and post pass on the world
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| MAP-17.01 | Depth-edge ink outline: plum #1A1028 at 85% where a neighbour is farther by more than 1 + 0.12 x depth, fading in fog | ★ | main.js:1239 | none (no post process) | none | MISSING | 3 | T1 |
| MAP-17.02 | Toon grade (cool shadows, warm lights, 22% S-curve) and a tint per zone |  | main.js:1267,1278 | none | none | MISSING | 2 | T1 |
| MAP-17.03 | Bloom (threshold 0.92, intensity 0.8) and vignette (0.4-0.6 by zone) |  | main.js:1663 | none | none | MISSING | 2 | T1 |
| MAP-17.04 | AA off, DPR cap 1-1.5, <= 2.2 MP; every 2 s -0.1 resolution under 45 fps, floor 0.6 |  | main.js:1322 | AA on, 1080 cap, auto-res 1 / 0.85 / 0.7 / 0.55 under 40 fps, back at 58+ | src3d/engine3d.js:164-191 | PARTIAL | 1 | AA off once the outline lands; T1 |
| MAP-17.05 | Draws: terrain 1, every prop 1, prop shadows 1, sky 1, panoramas 2 |  | enemies.js:5476,5490,12610 | 25 live ground chunks + one draw per prop species + the far-tree ring; flat chunks 2 triangles | src3d/city3d.js:296-341,615-634 | DIFFERENT (P2, P3) | 0 | keep |

## Ours only
| ID | What we have | Evidence | Keep / note |
|---|---|---|---|
| MAP-O.01 | A written map law: 3 x 3 districts with one identity each, a named spine, a hierarchy of ways, host rules for every prop, a clutter budget, open space >= 55% measured | docs/MAP_DESIGN.md:61-154 | Keep; PokéBonk's scatter has no hosts. Add vignettes inside these rules |
| MAP-O.02 | The suite checks the map: nothing straddles a level, loot never inside props, hosted lamps, one fountain, flat specials, open ground | tests/snack3d_acceptance.js:519-560 | Keep; extend with reachability (MAP-3.06) |
| MAP-O.03 | A learnable layout: same districts, spine and landmarks every run, detail re-dealt | src3d/mapkit3d.js:322-332, DECISIONS W2 | Keep; the zone look (MAP-12.01) adds variety without breaking it |
| MAP-O.04 | Ramps carry you only from their foot; from the side they are walls or roofs | src3d/run3d.js:3186-3190,3208-3216 | Keep (W3, E4) |
| MAP-O.05 | Buildings with street walls, rooftops you stand on, jump pads to reach them; snacks cannot follow | src3d/run3d.js:3172-3192,3395-3403 | Keep (W8) |
| MAP-O.06 | Holographic quarantine field with scrolling kid-safe text and a touch toast | src3d/mainstreet3d.js:784-866 | Keep (W4) |
| MAP-O.07 | Collision fitted to each model's real footprint, audited by a tool | src3d/city3d.js:428-497, tools/collision_audit.js | Keep (W6); tighter than PokéBonk's circles |
| MAP-O.08 | Streaming ground: chunks baked in small steps, one a frame; flat chunks are 2 triangles | src3d/city3d.js:358-420,672-716 | Keep (P5) |
| MAP-O.09 | Far-tree ring drawn from the layout past the live chunks, so nothing pops in | src3d/city3d.js:615-634 | Keep |
| MAP-O.10 | View culling with a distance margin on every thin-instance set | src3d/models3d.js:118-135 | Keep (P2) |
| MAP-O.11 | Tree variants per species (giant 4, jungle tree 4, palm 3, banana 2, cacao 2), tint and width per copy | src3d/models3d.js:863-936, src3d/city3d.js:459-468 | Keep |
| MAP-O.12 | Rooted things sunk by the ground's drop round their footprint, so nothing floats on a slope | src3d/mapkit3d.js:172-181 | Keep |
| MAP-O.13 | Built stone architecture inside the heightfield: the temple's block tiers and a real stair (hMax) | src3d/jungle3d.js:118,277-279 | Keep; the model for cliffs (MAP-5.03) |
| MAP-O.14 | Water you sink into: dug beds, two flowing layers, wading slow, splash and slosh | src3d/water3d.js:1-150 | Keep |
| MAP-O.15 | The drop-in: the hero lands on the map as a meteor with shockwave rings across the ground | src3d/run3d.js:2645-2660 | Keep (F2) |
| MAP-O.16 | Kid-clear ground hazard voice: surf pushes you back, hot fudge says "HOP OVER IT" | src3d/run3d.js:3353-3382 | Keep |

## Summary
- Markers: 125 (MAP-1 to MAP-17) plus 16 ours-only.
- Status counts: MATCH 30, PARTIAL 51, DIFFERENT 13, MISSING 30, N/A 1.
- ★ core essentials (17):
  - MAP-2.02 a minute to cross the map: PARTIAL (jungle matches, the other five do not)
  - MAP-3.02 4.6 u terraces, sheer and soft: DIFFERENT (W9, E2)
  - MAP-4.01 one texel density: PARTIAL
  - MAP-4.03 hard pixel edges with Bayer dither: MISSING
  - MAP-4.04 procedural 3-tone lawn: PARTIAL
  - MAP-5.03 stone courses on walls: PARTIAL (temple only)
  - MAP-5.04 grass lip with a dark tip: MISSING
  - MAP-7.03 woods and glades from noise: PARTIAL (jungle only)
  - MAP-8.04 wind sway in whole pixels: MISSING
  - MAP-9.01 farthest-point landmark vignettes: DIFFERENT (W2, S6)
  - MAP-10.01 farthest-point spreading of interactables: PARTIAL
  - MAP-11.01 banded pixel sky dome: MISSING
  - MAP-11.04 painted panorama rings: MISSING
  - MAP-11.07 toon two-band light: PARTIAL
  - MAP-12.01 time of day per zone: MISSING
  - MAP-13.01 zones re-seeded from the same rules: PARTIAL
  - MAP-17.01 depth ink outline: MISSING
- Top 10 gaps, by impact on feel:
  1. MAP-17.01 no ink outline: nothing separates trees, props and cliffs into one picture.
  2. MAP-5.02 / 5.03 / 5.04 cliffs are a stretched top-down picture: no courses, no grass lip, no foot AO.
  3. MAP-11.01 / 11.04 flat sky and no horizon: every view ends in a white-blue wall.
  4. MAP-4.03 soft vector ground edges, no dither: reads as an illustration under a pixel hero.
  5. MAP-4.01 five texel densities in one frame.
  6. MAP-8.04 trees never move: no wind, no gusts, the screen is still.
  7. MAP-12.01 one look for every zone: no golden afternoon, no dusk, no motes.
  8. MAP-11.07 two light models (Lambert models, baked ground) instead of one stepped light.
  9. MAP-4.04 / 4.05 thin lawns: sparse specks, not 3-tone patches with tufts and flowers.
  10. MAP-2.02 five stages cross in 28 s, half PokéBonk's minute.
- Our 5 biggest strengths in this domain:
  1. The map law and its tests (MAP-O.01, O.02): every prop has a host, the suite checks it; PokéBonk has no such rules.
  2. Built architecture that makes heights readable: rooftops, ramps from the foot, the temple's stone stair (O.04, O.05, O.13).
  3. Water and hazards you feel: sinking, flowing layers, wading, surf and hot fudge with kid-clear toasts (O.14, O.16).
  4. Exact collision and grounding: fitted footprints, rooted sinking, the audit tool (O.07, O.12).
  5. Smooth streaming: chunk bakes a step a frame, flat chunks, culling, and the far-tree ring (O.08 to O.10).
