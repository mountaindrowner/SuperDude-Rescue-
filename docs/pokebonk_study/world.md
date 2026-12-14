# PokeBonk study: the world (terrain, cliffs, props, sky, camera, renderer)

Sources read: `pbsrc/enemies.js` (the World/terrain class `Es` ~L10260-13000, env packs `J` ~L4812, prop renderer `li` ~L5393, panorama `buildPanorama` ~L12512), `pbsrc/main.js` (renderer `Jm` ~L1295-1770, post effects `Gm/Km/qm` ~L1237, camera `updateCamera` ~L36601), `pbsrc/sprites.js` (character billboards ~L2683, L2779), `pbsrc/rules.js` (biome table), the raw `assets/env/*`, `assets/models/*.glb`, `data/sprites.json`. The bundle keeps the developer's comments, so most "why" below comes from them. Confidence: **[read]** = seen in code, **[inferred]** = my reading of it.

---

## 1. How it works

### 1.1 One rule above all: everything is drawn at the same pixel density
The whole world shares one constant: **13.5 texels per world unit** (`Qo = 13.5`, enemies.js L10035). Character sprites are drawn at **0.074 units per sprite pixel** (`Di = .074`, sprites.js L2683), which is exactly 1/13.5. The ground shader computes `pp = floor(worldXZ * 13.5)` and samples/decides everything on that world-locked pixel grid; the cliff walls do the same on `(along-wall, y)`. Tree/prop sprites are close to it (trees 0.085 u/px, small props 0.05 u/px). So a grass blade, a cliff brick, a tree leaf and Pikachu's ear are the same size on screen. **This is the single biggest reason the world reads as one coherent "HD pixel art" picture.** [read]

### 1.2 The textures are small, not HD
Mark's "super high definition" impression is real, but it is not texture resolution. Every env texture is **128 x 128** (`ground.png`, `cliff.png`, `path.png`, `tiles/*.png`); prop atlases are 2048 x 128 strips of tiny sprites (a tree is ~43 x 61 px); panoramas are 2048 x 384 / 2048 x 320. GLB props carry 128 x 128 textures. [read]

What makes them look crisp and smooth (loader `ui()`, enemies.js L5497):
- **magFilter = Nearest, minFilter = LinearMipmapLinear (trilinear), anisotropy 4, RepeatWrapping, sRGB.** Up close each texel is a hard square; far away the mips blend so there is no shimmer or moire. [read]
- The prop atlas is **Nearest/Nearest, no mipmaps** (sprites stay sharp, alpha-tested at 0.5). [read]
- No MSAA (`antialias: false`), but a depth-edge ink outline post pass (see 1.8) cleans silhouettes. [read]
- Camera close + FOV 70: at the default 9-unit boom the screen shows roughly 12-13 world units vertically at the player, i.e. ~170 world texels, so on a phone each texel is ~5 screen pixels: big, clean squares. [inferred from numbers]
- No visible tiling: the ground is broken up with **three flat-tone "lawn patches"** from two octaves of value noise thresholded at 0.36 / 0.62 (with Bayer dither on the threshold), plus a **dithered pick between two offset copies of the tile**. The comments are explicit: "no cross-fades (they ghost the blades)". Every border is a hard per-pixel cut with a 4x4 Bayer dither, never a blend. [read]

### 1.3 Terrain = one heightfield mesh, stepped into terraces in JS
- Grid: square map of `world` units (biome `size`: forest 360, most 340-400, Canela 500, Safari 600, Wilds 840). Cell = **1.12 units** (`ms`), so forest is a 321 x 321 grid (~103k verts) as a single PlaneGeometry; the two huge maps (Wilds/Safari) are cut into **8 x 8 chunk meshes** (`buildChunks`) so three.js can frustum-cull them. Playable square = `world/2 - 12` each way. [read]
- Height function for the default "relief" maps (`generate()`, L11359): fbm noise (freq 0.011, 4 octaves) in 0..1, times `levels` (forest 5), then **quantised into terraces**: `floor(f)` plus a smoothstep of the fraction whose width varies with a low-frequency noise (0.035 .. 0.435). Narrow width = a sheer cliff, wide = a soft grassy slope; so the same map has both. Each step is **4.6 units high** (`hs`). [read]
- **Roads**: 4-5 random walks from the centre (15-unit segments, heading jitter +-0.55 rad). Near a road (smoothstep 8..3 units) the terrace height is blended toward the *un-quantised* height, which turns cliffs into ramps along the roads. [read]
- **Massifs** (forest: 2): a spiral polyline that raises a 44-50 unit disc to the top terrace, with the spiral acting as a climbing road. Landmarks are put on their tops. [read]
- Centre flattened to terrace 1 within 9-18 units (the spawn). Outside the play square the ground **rises 18-26 units** (smoothstep play-4 .. play+10): a mountain rim that frames the map. Small noise (0.12) on top, then one 3x3 binomial blur. [read]
- **Reachability pass** (`connectPlateaus`, L11679): flood fill from the centre over cells whose height step is <= 0.9; any unreached plateau of 70+ cells gets a ramp carved to the nearest reached cell (length >= height/0.42, min 6 units), up to 40 times. Every plateau is walkable. [read]
- Ponds: placed only on a flat terrace (checked on a ring), dug in, then made a landmark. [read]
- Story maps (island, cave, valley, jungle, crater...) have their own generators with the same toolbox (polyline distance fields, terraces of 4.6, decks/bridges via `deckFn`). [read]

### 1.4 Ground, path and cliff in ONE shader (Mark's two-layer idea, corrected)
Mark is half right. There are no two stacked meshes. It is **one mesh with one fragment shader** that, per world pixel, chooses between a "top" material and a "wall" material by slope, and then paints **a strip of the top material hanging over the wall's upper edge**. That overhang is exactly what he saw as "grass overlaid on the revealed cliff". [read]

Per-vertex attributes baked in JS: `aPath` (road/zone mask), `aVar` (noise), and **`aCliff` = (local max height, local min height)** over a 2.5-unit window (`cliffMaps()`: separable dilate/erode of the heightfield). These tell the fragment shader how far it is below the cliff top and above the cliff foot. [read]

Fragment steps (default/TILED/TOON branches share the shape, L12107-12440):
1. **Top surface** by map type: plain tile at sprite density; or zone tiles (meadow/high/alpine/snow...) chosen by height, mask and noise with dithered, wandering edges; or (forest, desert, coast, glacier: `TOON_GROUND`) a fully **procedural lawn**: the tile is sampled only for its *average colour* (mip bias 12), then tiny "v v" grass tufts (one 5 x 3 mark per 7 x 6 pixel cell, jittered) and 4-petal flowers (per 11 x 11 cell, ~9%) are drawn on the pixel grid. So in Bosque Verde the ground is not the ground.png picture at all. [read]
2. **Path**: hard switch to the path tile where `aPath > 0.56` (+-dither). Shore band by height above water with hashed edge. [read]
3. **Wall test**: `isRock = slope > 0.32 (+- hash)`, slope = 1 - normal.y. [read]
4. **Wall texture is wall-aligned, not stretched**: u = world X or Z (whichever axis the wall faces away from, dithered where they swap), v = world Y, both floored to the 13.5 grid. TILED maps sample `tiles/cliff.png` this way; TOON maps draw procedural **stone courses**: rows 0.95 units high whose y is warped by noise so strata wander round the hill, bricks of random width per row, 3-tone cel shading inside each brick (lit top, dark underside, Bayer-dithered), 2-px bright top/left bevel, dark right/bottom, 1-px ink seams with chipped corners, and moss pads on ledges that drip a few pixels. The default branch (older maps) uses biplanar (X/Z) projection of `cliff.png` at 4 units per tile plus a dark "lip" line at the grass/rock seam. [read]
5. **AO at the foot** of every wall (darken to 0.68 within 1.8 units above `aCliff.min`), and a soft 10% contact shadow on the flat ground just below cliffs. [read]
6. **Grass overhang**: on rock pixels within L of the cliff top (`aCliff.max - y < L`), where L = 0.22 + 0.3*hash(column) + 0.25*noise, per 2-pixel column, draw the top colour, with the last 1.5 px darkened as a "tip". Only on walls taller than 1.2. Comment: no long vines, "seen from the side they were stray lines". [read]
7. **Toon light** on the normal: two hard bands (N.L > 0.02, > 0.58) with Bayer-dithered boundaries; the shade side keeps 30% sun so it is never black; plus a sky term quantised in thirds. [read]
8. Per-map animated FX in the same shader: **wind bands** combing the lawn (a slow travelling sine, brightened in long stripes, never on rock/shore), **cloud shadows** drifting (two noise octaves, one flat cool tone, dithered rim), desert sand streaks, lava, cave lamp light in 5 stepped bands, dappled canopy light. [read]
9. **Baked prop shadows**: a single-channel texture at 2 texels/unit (`shadeTex`) with an ellipse under every tree/prop (offset away from the sun). The shader cuts it on the pixel grid with a dithered rim and applies **one flat tone** (0.66, 0.72, 0.9), so overlapping shadows never stack and they follow slopes. [read]
10. Linear fog by view depth, clamped to 80% on the forest/desert so the far rim stays a silhouette. [read]

### 1.5 Props and trees: one instanced billboard draw + some GLBs
- **Env packs** (`J[mapId]`): lists `trees`, `big`, `small`, `landmarks`, each entry `{name (atlas sprite), scale (world units per atlas px), sway, collider radius, shadow size, model?}`. A helper builds generic packs (`tree0..5`, `big0..4`, `small0..6`) and another swaps chosen entries for **GLB models** (e.g. desert hoodoo, cave crystals, lanterns). [read]
- **Placement** (`placeEnv`): seeded RNG, counts scaled by area: trees `380 * propDensity * (world/280)^2`, big 260x, small 2200x (forest ~630 trees, ~430 big, ~3600 small). Rejection rules: not near spawn (18/14/6 units), must be flat (normal.y > 0.94), not in water, not in a reserved zone, not on a road (`pathMask > 0.3`), big ones need flat ground 1.5 units around; trees only where a low-frequency noise > -0.1 (so **woods and glades**), small props on another noise (drifts). Random flip, scale 0.85-1.2, sunk 0.08 into the ground. [read]
- **Landmarks** (`planLandmarks`/`placeLandmarks`): the first two sit on the massif tops (grove, fairy ring); then up to 4 more from [arch, hollow log, flower meadow, boulders, fairy] are placed by **best-of-40 farthest-point sampling** (maximise distance to other landmarks/massifs, must be flat within a radius). Each landmark is a small **composed vignette**: a hero sprite (giant oak 11.6 units tall, mossy arch, hollow log, glow-shrooms) + a ring of supporting props (7 trees in a 6.5-8.5 ring round the oak; 12 mushrooms in a 4.3 ring) + a scatter of flowers/ferns. Radii 6-10 units, reserved so the random scatter avoids them. [read]
- **Rendering** (`li`): **every billboard prop of the map is one InstancedMesh** (a 1 x 6-segment plane, so it can bend), never frustum-culled (one draw call; cheaper than culling). Per instance: pos + sway, size (w, h, texel size, stiff-trunk fraction), atlas UV rect. Vertex shader: **cylindrical billboard** (rotates about Y only to face the camera). Fragment: alpha test 0.5, base darkened to 0.78 over the bottom 22% (grounding), fog. [read]
- **Wind** (`windSway`, L5393): bend = ((h - stiff)/(1 - stiff))^2 with stiff = 0.22 for trees, 0.1 for solid props, 0 for grass; a gust envelope 0.35..1 from a slow sine (~22 s period, phase by position); a wave travelling along a fixed wind direction (0.86, 0.51) at ~7 units/s made of sin + cos(1.7x); amplitude = per-kind `sway` (trees 0.06-0.1, flowers 0.12, grass 0.15-0.18) x height x 1.2 x global `uWind` (1, rain/sandstorm 2.2). **The sway is rounded to whole atlas pixels**, so trees move in pixel steps like hand animation, and the top **dips** by 0.5*sway^2/height so it swings on an arc instead of stretching. [read]
- **See-through**: props whose centre is near the camera-to-player segment fade with a **4x4 Bayer screen-door discard** (no transparency sorting). The same fade is injected into GLB materials via `onBeforeCompile`. [read]
- **GLB props**: low poly (276-2100 triangles), 128 px nearest-filtered textures, merged per material, instanced per model, drawn with a **toon material (gradient map)** plus an **inverted-hull outline** (back faces pushed out 0.045 along the normal, colour #1D1530). [read]
- Interactive props (chests, shrines) use a second instanced billboard batch with per-instance flash/dim/highlight (`pi`). [read]
- **Characters** (sprites.js): 8-direction PMD sheets, walk frames 40-48 px (median 48), so a body is about 1.5-2.5 units tall; per-instance squash/stretch (wide +35%, short -30%); billboard leans 35% toward the camera's up vector (between cylindrical and spherical) so they do not look thin from above; pushed 0.25 + 5% of height toward the camera in view space so feet never clip into slopes; bottom shading for grounding. [read]

### 1.6 Sky and backdrop
- **Sky dome**: an inverted sphere (radius 500) that follows the camera, `xyww` so it sits at the far plane. The fragment is **pixelated in screen space**: each 4 x 4 block of screen pixels takes the colour of its centre direction (using dFdx/dFdy). Gradient in 7 flat bands with dithered seams ("SNES style"), a pixel sun with stepped glow rings, **cel-shaded cumulus** on a projected cloud plane (4 tones: sunlit rim, white body, lilac shade away from the sun, darker base) drifting slowly, plus per-map extras (birds in V flocks, rainbow, stars, eclipse, mirage, rain curtains). [read]
- **Panoramas** (`pano_far`, `pano_near`): two **open-ended cylinders** (radius 480 and 455, 96 segments, inside faces), re-centred on the camera every frame, no depth test/write, drawn right after the sky. So they behave like a skybox ring: no translational parallax, they turn with the camera. The 2048 px image repeats 3 (far) or 4 (near) times round the circle; the cylinder height is computed so texels stay square; the bottom sits 34-44 units below the camera. Shader: alpha test, multiply by a per-zone tint, then mix toward the fog colour by 0.46 (far) / 0.5 (near) and more toward the foot, so the painted range melts into the terrain's fog. far = blue mountains, near = green forest hills with cliffs and a waterfall. [read]
- The terrain's own rim (rising 18-26 units outside the play area) sits in front of the panorama, fogged to max 80%. [read]

### 1.7 Lighting, fog, grading, post
- Lights exist (hemisphere 1.6, sun 2.2) but the terrain and sprites do their own toon lighting; **no shadow maps**. [read]
- Per-map `zones` in the biome table are **time-of-day phases** of a run (e.g. forest: day -> "golden afternoon" -> "dusk"): each sets sky top/bottom, fog colour + near/far, light, sun colour and direction, a screen tint, cloud tint/cover, a horizon glow and ambient motes. Weather changes fog distance/colour and wind strength. [read; "phases of a run" inferred from names]
- Fog: biome near/far are scaled x1.5 / x1.35 (forest 55/215 -> **82/290 units**). Every custom shader does its own linear fog from view depth. [read]
- **Post chain** (pmndrs `postprocessing`): RenderPass -> **PixelOutline** (depth-discontinuity ink: a pixel gets colour #1A1028 at 85% if any 4-neighbour is farther by more than 1 + 0.12*depth; fades out in the fog; also sanitises NaN/Inf) -> one merged EffectPass with **AtmosTint** (zone tint multiply), **ToonGrade** (cool shadows (0.93, 0.97, 1.06), warm highlights (1.04, 1.01, 0.95), 22% S-curve), **Bloom** (threshold 0.92, smoothing 0.2, intensity 0.8, mipmap blur, radius 0.7), **Vignette** (offset 0.4, darkness 0.4-0.6 by zone). Tone mapping off. Half-float buffers. [read]

### 1.8 Camera
Third-person perspective orbit, player-controllable (mouse/drag yaw; pitch clamp -0.25..1.25 rad; wheel/pinch distance). [read]
- **FOV 70** (setting), **+0.8 per unit of speed above 8, up to +10**, eased. Near 0.1, far 600. [read]
- **Distance 9** (range 4.5-26), **pitch 0.45 rad (~26 deg)**. The look-at point is ~1.8 above the feet; the camera ends up ~8 units back and ~6 up. [read]
- Follow: exponential smoothing toward the player at rate 18/s on XZ, 10/s on Y. [read]
- Terrain avoidance: sample 4 points along the boom; if any is below ground + 0.8 (or inside a "camBlock" cylinder), lift the camera; the lift rises fast (rate 22) and settles slowly (rate 5). In arenas the boom is shortened to stay inside the wall. [read]
- Shake: trauma, squared, x 0.3, three sines. [read]

### 1.9 Renderer and performance
- `antialias: false`, no stencil, `powerPreference` high-performance on desktop. [read]
- **Pixel ratio**: min(devicePixelRatio, 1 normally / 1.5 "hires" desktop / 1.25 hires mobile), then capped so the canvas has at most **2.2 M pixels** (3.7 M hires desktop, 1.6 M hires mobile), floor 0.5. **Dynamic resolution**: every 2 s, if fps < 45 drop the ratio by 0.1 (min 0.6); if >= 55 for long enough, raise it (back-off doubling). Optional "pixel scale" mode renders at 1/N and upscales with CSS `image-rendering: pixelated`. [read]
- Draw calls: terrain 1 (or 64 chunks), all billboard props 1, prop blob shadows 1, sky 1, panoramas 2, each GLB model part 1-2, all character sprites one batch per sheet. Instanced props are not culled at all; the large maps' terrain is culled per chunk. [read]
- Everything procedural lives in shaders so the asset weight per map is tiny (four 128 px tiles + a 2048 x 128 atlas + two panoramas). [read]

### 1.10 Map data shape
- **Biome entry** (rules.js): `id, name, desc, size, types, residents, specials, sky[top,bottom], fog, fogNear, fogFar, light, sun, hemiGround, ground[4 colours], path, cliff[3], water (level or null, -1 lava), waterColor, props, propDensity, relief{levels, massifs}` or `shape` (island/cave/ancient/valley/lake/summit/pasture/grotto/jungle/crater), `weather[]`, `bosses`, `legendaries`, `morning{motes}`, `zones[]` (look per phase). [read]
- **Env pack** `J[id]`: the prop lists above; per-shape **6 tile slots** (e.g. jungle: grass, whiterock, sand, flowers, cliff, pebble) for the TILED ground. [read]
- **Toon rock palettes** `os[id]`: a, b, light, dark, ink, mossA, mossB, moss amount, band (pale strata), block width range, ground kind (grass/sand/snow/beach). [read]
- Landmark radii table: grove 9, fairy 6.5, arch 6, hollow 6, meadow 9, boulders 7.5, pond 10. [read]

---

## 2. Key numbers

| Thing | Value |
|---|---|
| Texel density (ground, cliffs, characters) | 13.5 texels / unit (0.074 unit / px) |
| Tree sprite scale / small prop scale | 0.085 / 0.05 units per atlas px |
| Env texture size | 128 x 128 (atlas 2048 x 128, pano 2048 x 384 / 320) |
| Filtering | mag Nearest, min trilinear, aniso 4; atlas Nearest, no mips |
| Map size | 340-400 units (forest 360; big maps 600 / 840) |
| Play area | world/2 - 12 each way (forest ~336 x 336) |
| Heightfield cell | 1.12 units (forest 321 x 321 grid) |
| Terrace step | 4.6 units; forest 5 levels, 2 massifs |
| Rim wall outside play | +18..26 units |
| Ramp max slope | ~0.42 (height / length), min 6 units |
| Wall test | slope (1 - n.y) > 0.32 |
| Cliff texture rows | 0.95-unit courses (toon); tile 128 px at 13.5 px/unit (tiled) |
| Grass overhang | 0.22-0.77 units, per 2-px column, dark 1.5-px tip |
| Shadow mask | 2 texels / unit, one flat tone |
| Player speed | 6.3 units/s x moveSpeed (crossing forest ~53 s, diagonal ~75 s) |
| Character | radius 0.55; body ~1.5-2.5 units; 8 directions |
| Tree heights | ~2.7-5.8 units; landmark oak 11.6 |
| Prop counts (forest) | ~630 trees, ~430 big, ~3600 small; 1 draw call |
| Camera | FOV 70 (+10 at speed), dist 9 (4.5-26), pitch 0.45 rad, follow rate 18 / 10 |
| Fog (forest) | 82 .. 290 units; camera far 600 |
| Sky / panorama radius | 500 / 480 and 455; pano repeat 3 and 4 |
| Bloom | threshold 0.92, intensity 0.8, radius 0.7 |
| Outline | colour #1A1028, strength 0.85, depth gap > 1 + 0.12*depth |
| Pixel budget | <= 2.2 MP (3.7 hires), DPR cap 1 / 1.5, dyn-res floor 0.6 |

---

## 3. What makes it look and feel good

1. **One texel density for everything.** Ground, cliffs, sprites and props all share ~13.5 px per unit, so nothing looks "higher res" than its neighbour. Mixed density is the usual giveaway in 2D-in-3D games.
2. **Hard edges everywhere, dither instead of blends.** Biome borders, paths, shores, shadows, light bands, cloud shadows and sky bands are all hard cuts on the world pixel grid with 4x4 Bayer dither. It looks painted, not filtered.
3. **Nearest up close, mips far away.** Crisp squares where you look, calm distance with no sparkle.
4. **Big readable shapes.** Terraces 4.6 units tall (2-3 character heights) with wall textures in horizontal courses, AO at the foot, a grass lip with a dark tip at the top, and the depth outline inking every cliff rim. The level changes read instantly from the camera height.
5. **Ground that never repeats.** Three flat lawn tones in big noise patches + procedural tufts/flowers on a per-cell hash + dithered tile offset switching. No large-scale pattern shows.
6. **Living ground.** Wind bands sweep across the lawn, cloud shadows drift, trees sway in pixel steps with gusts that travel across the map in one direction. Cheap (all in existing shaders) but the whole screen moves.
7. **Trees are composed, not just scattered.** Woods vs glades from low-frequency noise, flat-ground rules, roads kept clear, and 4-6 landmark vignettes spread by farthest-point sampling, each a hero object + ring + scatter, sitting on massif tops or open flats.
8. **Scale and pace.** A ~1.8-unit hero at 6.3 u/s on a ~340-unit map, with 4.6-unit terraces and 5-unit trees, a 9-unit boom and FOV 70 that widens with speed. You see ~25-40 units around you: enough to read threats, small enough that the map feels big (about a minute to cross).
9. **Layered horizon.** Painted far range + near hills on camera-locked cylinders, hazed into the fog colour at their foot, behind the terrain's own fogged rim, under a pixelated banded sky with cel clouds.
10. **Unifying post.** Depth ink outline + gentle toon grade (cool shadows, warm lights) + soft bloom + vignette + per-phase tint tie sprites, GLBs and terrain into one palette.
11. **Never-black shading.** Toon light keeps 30% sun on the shade side, shadows are a single cool tone, so colours stay saturated and kid-friendly.

---

## 4. How we could do the same in Babylon.js (our own art)

Ordered by payoff for Portion Control. All of it fits ES5 + plain scripts.

1. **Pick one texel density and enforce it.** We already paint models at 16 texels/unit (v0.99.32). Make the ground painter, wall painter, `PC3.Imp` flat props and hero sprites match it (hero sprite px -> 1/16 unit). Put the constant in one place (e.g. `PC3.TPU = 16`) and have every painter read it.
2. **Sampling.** For every painted/tiled texture: `tex.updateSamplingMode(BABYLON.Texture.NEAREST_LINEAR_MIPLINEAR)` (mag nearest, min trilinear), `tex.anisotropicFilteringLevel = 4`, wrap REPEAT, generate mipmaps. For sprite atlases: `NEAREST_NEAREST`, no mips, alpha test 0.5. Keep `antialias` off and add the outline pass instead.
3. **Terrain shader (ShaderMaterial, one per map).** Keep our heightfield/terraces, but bake per-vertex `aCliff = (local max, local min)` with a separable max/min filter over ~2.5 units, plus a road mask. In the fragment shader: `pp = floor(worldPos.xz * TPU)`; top = our painted ground tile sampled at `pp/TPU/tileUnits` with 2-3 flat lawn tones from value noise + Bayer dither; walls where `1 - n.y > 0.32`, UV = (world X or Z by dominant normal axis, world Y), floored to the grid, so our wall art reads in horizontal courses; foot AO from `y - aCliff.y`; the **grass overhang strip** from `aCliff.x - y < L(column)` with a dark tip. Two-band toon light with a dithered edge. This gives Mark exactly the "under layer + grass lip" look he described, from one mesh.
4. **Baked ground shadow mask.** One `RawTexture` (R8, 2 texels/unit) with an ellipse per tree/prop, sampled in the terrain shader as one flat cool tone with a dithered rim. Replaces stacking blob shadows on flat ground (keep blobs only for movers).
5. **Props as one thin-instance billboard set per atlas.** A 1 x 6-segment plane, `mesh.thinInstanceRegisterAttribute('iPos',4)`, `'iSize',4`, `'iUV',4`, and a ShaderMaterial that builds a Y-axis billboard from the view matrix's right vector (no world matrices needed). Add the wind function (bend^2 above a stiff-trunk fraction, gust envelope, a travelling wave along one wind direction, **rounded to whole texels**, plus the arc dip). This can sit beside our `PC3.Imp` pictures: Imp for the camera-tilt render of 3D models, atlas billboards for hand-painted trees/flowers. Our `PC3.Cull` can still filter the buffer; PokeBonk simply does not cull (one draw is cheap).
6. **Screen-door fade for occluders.** Replace alpha fades on buildings/trees between camera and hero with a Bayer discard driven by distance to the camera-hero segment (works in any ShaderMaterial or via a `MaterialPluginBase` on StandardMaterial). No sorting problems, works with thin instances.
7. **Placement rules.** Seeded scatter with density masks (low-freq noise for woods/glades), flatness test, road mask, reserved discs; then landmark **vignettes** placed by best-of-N farthest-point sampling (hero prop + ring + scatter). This slots into our MAP_DESIGN host rules and `stages3d.js` recipes as a `vignettes` list.
8. **Reachability guarantee.** After terracing, flood-fill walkable cells (step <= ~0.9 per cell) from START and carve a ramp (slope <= 0.42) into any island of 70+ cells. A cheap extra check for `tools/collision_audit.js`.
9. **Horizon ring.** Two cylinders (`MeshBuilder.CreateCylinder`, `cap: NO_CAP`, `sideOrientation: BACKSIDE`), `infiniteDistance = true` (Babylon's built-in "follow the camera"), depth write off, drawn before the world, texture `uScale` = 3 / 4 repeats; our own painted far/near strips; shader mixes to fog colour at the foot. Pair with a sky dome shader: 4-px screen-block pixelation, 7 banded gradient with dithered seams, cel clouds.
10. **Post.** `DefaultRenderingPipeline` for bloom (threshold ~0.9, weight ~0.8) and vignette (imageProcessing); a small `PostProcess` using `scene.enableDepthRenderer()` for the depth-gap ink outline (gap > 1 + 0.12*depth, fade in fog) plus the toon grade (cool shadows/warm highlights + slight S-curve). Per-stage `tint` multiply driven by a zone/phase table.
11. **Camera.** We keep our fixed angle, but borrow: exponential follow (rate ~18 XZ / 10 Y), boom terrain lift (4 samples, rise fast / settle slow), FOV that widens with speed (+0.8 deg per unit over walk speed, cap +10), trauma-squared shake.
12. **Resolution.** `engine.setHardwareScalingLevel(1 / r)` with r = min(DPR, 1.5) and a pixel budget (~2.2 MP), and a simple dynamic-res loop (step 0.1 down to 0.6 when fps < 45 for 2 s, back up at 55+).
13. **Phase looks per stage.** Add a `zones` array to `PC3.STAGE_DEF` (sky top/bottom, fog colour/near/far, light, sun dir, tint, cloud cover) and step through it with the stage clock; weather can scale fog and a global `uWind`.

Caveats: PokeBonk uses three.js `onBeforeCompile` and pmndrs `postprocessing`; in Babylon the equivalents are ShaderMaterial / MaterialPluginBase and PostProcess / DefaultRenderingPipeline. Use these notes for techniques and numbers only. Their art (Pokemon sprites, atlases, panoramas) is not ours and must not be reused.
