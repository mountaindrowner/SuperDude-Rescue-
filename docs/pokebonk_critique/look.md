# The look: Portion Control vs PokéBonk, side by side

Critic: the LOOK (ground, cliffs, texel density, trees, sky, fog, light, post, hero, snacks,
camera, scale, coherence). Build measured: Portion Control as served on :8765 (v0.99.64 era),
PokéBonk offline 0.11.5 on :8098 (Viridian Forest, zone 1). Both in headless Chromium with
SwiftShader WebGL at 1280 x 720; ours also at 402 x 874. All numbers for ours are measured
live (`look/measure.js`, `look/imp.js` in this folder) or read from the code with file:line.
Their numbers come from `docs/pokebonk_study/world.md` plus my own screenshots.

Screenshots: `pbcrit/shots/look_*`. The best matched pairs are
`look_pair_start.png` (run start), `look_pair_cliff.png` + `look_pair_cliff_zoom.png` (a level
change), `look_pair_hero_zoom.png` (hero texels, 4x point zoom). Singles: ours
`look_ours_{street_start,street_fountain,street_hill,street_pbcam,street_crowd,jungle_start,jungle_temple,jungle_cliffs,park_start,suburbs_start,labs_start}_1280.png`,
`look_ours_{street_start,street_crowd,jungle_start}_402.png`; theirs
`look_pb_{start,cliff,cliff2,cliffwall,lawn,lawn2}_1280.png`, and `look_pair_lawn.png` (ours
suburbs lawn vs their forest lawn). Software rendering ran their clock at ~1/10 speed, so for
their crowds and trees I used the earlier `pb/run1_sheet.png` and `pb/run2_sheet.png`.

---

## 1. Scorecard

Gap: 0 = on par, 1 = small, 2 = clear, 3 = the biggest visible difference.

| Aspect | PokéBonk | Ours (measured) | Gap |
|---|---|---|---|
| One texel density | 13.5 texels/unit for ground, cliffs, sprites; trees 11.8 | hero 72, ground art 32 (baked 64), walls 16 x 18, model grain 16, painted snacks 22, flat tree pictures **18 to 232** | **3** |
| Screen pixels per texel at 720p | ~2.5 everywhere (sprite px = ground px = cliff px) | hero 1.5, ground 3.3, models/walls 6.6, trees 1.4 to 6 | **3** |
| Edges | hard pixel cuts, 4x4 dither, no blends | canvas anti-aliased curves and lines on the ground (soft, "vector" look), hard grain on models | 2 |
| Ground surface | 3 flat lawn tones in big noise patches + tufts and flowers on a pixel grid; never repeats | big flat fills (plaza beige, lawn green) with sparse 2 x 4 px tufts / confetti; reads empty | 2 |
| Level changes / cliffs | 4.6 u terraces, wall-aligned stone courses, grass lip with dark tip, foot AO, ink outline | the top-down ground picture stretched over a slope + vertex Lambert shade; grey slope with random dark rects; no lip, no AO, no ink (the temple's block steps are the exception) | **3** |
| Trees and props | hand-painted billboards, one draw, wind sway in whole-pixel steps, woods/glades + landmark vignettes | low-poly models snapshotted into upright pictures (`PC3.Imp`), faceted look, no sway, see-through copies at 32% alpha; the jungle canopy layering is good | 2 |
| Sky and horizon | banded pixel sky dome, cel clouds, two painted panorama rings, terrain rim | one flat clear colour (`#9fdcff`) + fog to the same colour; quarantine field; horizon is a white-blue wall | **3** |
| Fog | linear 82 to 290 u (far 600) | linear 24 to 56 u (far 64) | 2 |
| Lighting | toon: 2 hard bands, dithered, shade keeps 30%; one flat shadow tone | Babylon Lambert (hemi 1.0 + sun 0.85) on models; ground unlit with baked vertex shade; blob shadows | 2 |
| Post / finishing | depth ink outline, toon grade, bloom > 0.92, vignette, per-zone tint | **none** (0 post processes, image processing default, no tone map, no vignette) | **3** |
| Hero sprite | 40 to 48 px frames, black pixel outline, 35% lean billboard, foot darkening, blob shadow | HD 114 x 122 px cells, soft painterly shading, no outline, screen-facing sprite, no shadow (H8) | 1 |
| Snacks in the world | outlined sprites, red flash, pixel dissolve, elite outline | low-poly models with faces + grain; charming and readable alone; in a crowd they merge (no outline) | 1 |
| Camera framing | dist 9, pitch ~0.45, FOV 70; hero ~11% of screen height | CLOSE dist 5.05, pitch 0.45, FOV 1.15 rad (66 deg); hero **24%** of screen height at 720p; phone 10% | 2 |
| Map scale vs speed | 360 u map, 6.3 u/s, ~57 s to cross, ~200 hero heights | Main Street / park / suburbs / labs / under 144 u (28 s walk, 20 s sprint, 88 hero heights); jungle 288 u (57 s, 177) | 2 (jungle 0) |
| Coherence | one picture: one density, one ink, one grade | four art languages in one frame (HD painterly hero, vector ground, chunky grained low-poly, faceted tree pictures); every stage opens on the same fountain plaza | 2 |
| Renderer | AA off, DPR cap ~1 to 1.5, dyn-res 0.6 to 1 | HD 1080 cap, AA requested, auto-res 1 to 0.55 | 0 |

The headline: **the gap is not resolution, it is consistency and finishing.** PokéBonk's
textures are smaller than ours (128 px tiles vs our 1024 px chunk bakes and a 1368 x 1952 hero
sheet). It looks more "HD" because every texel on screen is the same size, every edge is a
hard pixel step, and one post pass inks and grades the whole frame.

---

## 2. The measurements

### 2.1 Camera, hero, scale (ours live, 1280 x 720, CLOSE default)

- Camera: `PC3.camState` dist 5.05, pitch 0.45, h 0.85, look-at 2.0 u ahead and 0.2 above
  (`src3d/engine3d.js:235`, `:307-312`). FOV 1.15 rad vertical in landscape, 1.45 rad
  horizontal in portrait (`engine3d.js:199-200`). minZ 0.3, maxZ 64.
- Hero: body 1.63 u (HERO_H 1.45 x 1.02 x 1.1, `run3d.js:27`, `gfx3d.js:142`); the sprite quad
  is 1.70 x 1.59 u for a 114 x 122 px cell = **72 texels/unit**. On screen: **172 px tall of
  720 (24%)**, 106 screen px per world unit at the hero.
- PokéBonk at 1280 x 720 (`look_pb_zoom_hero_1280.png`): one sprite pixel = ~2.5 screen px,
  at 0.074 u/px that is ~34 screen px per unit; Charmander stands ~80 px (11%). Their default
  view shows ~21 u of ground top to bottom at the hero; ours shows ~6.8 u. **Our view is about
  3x closer in screen scale.** Pitch is the same (0.45).
- Phone 402 x 874: hero 91 px (10.4% of the height), 56 px/unit. **Measured FOV 1.2, not the
  signed-off 1.45**: `run3d.js:2663` saves `_fov0` while the lab's phone FOV (1.2,
  `lab3d.js:391`) is still applied and `endIntro` (`run3d.js:2750`) restores it. A resize or
  rotation calls `fit()` and jumps it back to 1.45. Mark may have been judging the phone view
  at 1.2 all along. Worth one line to him: which one does he want?
- Speed: 190 px/s x MOVE_MULT 0.85 = 161.5 px/s = **5.05 u/s walking, 7.07 u/s sprinting**
  (`src/config.js:114`, `tuning.js:296`, `run3d.js:3297`). In hero heights per second: 3.1 walk,
  4.3 sprint; PokéBonk 3.5. **Speed is fine.**
- Maps: Main Street and every map-kit stage are 4608 world px = **144 u** across
  (`mainstreet3d.js:21`, `mapkit3d.js:13`); the jungle is 9216 px = **288 u**
  (`jungle3d.js:32`). Crossing on foot: 28.5 s (20 s sprinting) vs PokéBonk's ~57 s. Main
  Street is 88 hero heights wide, PokéBonk's forest ~200. The jungle (177, 57 s) is already
  right; the other five are 40% of PokéBonk's linear size (16% of its area).
- Fog 24 to 56 u, colour = sky (`engine3d.js:211-213`, `:295`). Fog ends 34 hero heights out;
  PokéBonk's ends 160 hero heights out and has painted hills behind it.

### 2.2 Texel density, painter by painter

| Painter | Code | Art texels / unit | GPU texels / unit | Screen px per art texel (720p, CLOSE) |
|---|---|---|---|---|
| Ground chunks (Main Street v2, map kit) | painters draw in world px (`city3d.js:721`), HD bakes x2 (`city3d.js:293`) | 32 | 64 (HD), 32 (MEDIUM) | 3.3 |
| Building walls | `wallCanvas` 64 x 32 px per bay of 4 x 1.75 u, x4 supersample, half-pixel mullions (`city3d.js:10,168-226`) | 16 x 18.3 (non-square) | 64 x 73 | 6.6 (detail lines 1.6) |
| Rooftops | the ground bake | 32 | 64 | 3.3 |
| Model grain | `TEX.den 16`, 64 px tile (`models3d.js:37`) | 16 | 16 | 6.6 |
| Painted snacks / mech | `mech3d.js:26` TPU 16; snacks at 22 (HANDOVER v0.99.64) | 16 to 22 | same | 4.8 to 6.6 |
| Flat props (`PC3.Imp`) | RES 256 on the long side (`models3d.js:1550`) | **18 (giant1) to 232 (bush)**: tree 78, pine 85, palm 26 to 41, jtree 30 to 35, giant 18 to 21, fern 91, crystal 106 | same | 1.4 to 6 |
| Hero sprites | 114 x 122 px cell over 1.70 u | 72 | 72 | 1.5 |
| Water | 64 px tiles, NEAREST, no mips (`water3d.js:24`) | varies | | |

Two things stand out. First, a **13x spread** inside one family (the flat props), because each
picture is 256 px tall whatever the model's size. A bush is drawn 11 times finer than the giant
tree beside it, and both are snapshots of models whose grain is 16/u, so the bush picture
magnifies grain blocks and the giant picture throws grain away. Second, the hero is 4.5x finer
than the models around it.

**A correction to the master template.** `PB_MASTER_TEMPLATE.md` 2.1 proposes settling
everything on 16 texels/unit because the model grain is already 16. Measured on screen, that
is wrong for our camera: at CLOSE, 16/u is 6.6 screen px per texel at 720p (10 px at 1080p),
2.6x chunkier than PokéBonk's ~2.5 px. What PokéBonk fixes is the **on-screen** texel, and our
camera is 3x closer. The density that reproduces their screen look at our CLOSE camera is ~40/u;
at NORMAL (7.75) ~28/u. **32/u is the number**: it equals our world-pixel unit `PC3.U = 32`,
so the ground painters already draw at it, and it halves the hero mismatch (72 vs 32 = 2.25x
instead of 4.5x).

### 2.3 Sampling, AA, post

- Ground chunks and the wall atlas: `NEAREST_LINEAR_MIPLINEAR`, aniso 4 (`city3d.js:290,302,318`).
  This already matches PokéBonk's recipe. Good.
- Grain: same mode but aniso 1 (`models3d.js:247`): grain smears on oblique faces; set 4.
- Flat-prop pictures: RTT sampled NEAREST (`models3d.js:1560`); the RTT is rendered without
  AA, so silhouettes are jagged at a different step size per picture.
- Painted snack / mech atlases: 1024 and 2048 px, NEAREST with **no mipmaps** (measured):
  they sparkle at distance.
- Hero: SpriteManager NEAREST, no mips (fine: he is always close).
- Engine: `antialias: true` requested (`engine3d.js:178`), hardware scaling to 1080 tall.
- Post: `camera._postProcesses` empty, no pipeline, image processing at defaults, no tone
  mapping, no vignette (measured). Nothing ties the frame together.

---

## 3. Critique per aspect

### 3.1 Ground (gap 2)
`look_pair_start.png`: PokéBonk's lawn is three greens in big soft patches, cut with dither,
with a "v" tuft every few texels and small flowers; your eye reads grass everywhere, at the
same pixel size as the hero. Ours: the plaza is one beige with thin anti-aliased grout lines,
the lawns one green with a few 2 x 4 px tufts and confetti (`look_ours_street_hill_1280.png`,
`look_ours_suburbs_start_1280.png`). Seen in `look_pair_hero_zoom.png`, our path edges and slab
lines are soft gradients, not pixel steps, because the map kit paints with canvas
`arc`/`ellipse` and half-pixel strokes and bakes at 2x (`mapkit3d.js:47-51`,
`city3d.js:198,220`). The result reads as a vector illustration under a pixel-art hero. The
paint helpers themselves (`speckle`, `slabs`, `tufts`, `mapkit3d.js:26-55`) are already
pixel-crisp; it is the curves, blobs and the 2x bake that soften it.

Good in ours: the colours are bright and friendly, districts read clearly from the ground
colour alone, and the jungle's dirt with stamped footprints (`look_ours_jungle_start_1280.png`)
is the closest thing we have to their ground texture.

### 3.2 Cliffs and level changes (gap 3)
`look_pair_cliff.png` / `look_pair_cliff_zoom.png` is the clearest single comparison in this
report. Theirs: rows of stone with a lit top, a dark underside, 1-px plum seams, moss pads,
and a ragged grass lip with a dark tip hanging over the top edge; the outline pass inks the rim.
Ours (the jungle's waterfall cliffs): a grey band with random dark squares and a smooth
top-to-bottom gradient, a ruler-straight top edge, no lip, no foot shadow. The reason is
structural: every height in the map kit is the ground heightfield (`mapkit3d.js:96-113`:
hills, frustum decks, pads), and the ground is painted from straight above
(`city3d.js:642-670`), so a slope shows the top-down picture stretched by sqrt(1 + slope^2) and
shaded by a per-vertex Lambert term. Main Street's hill (`look_ours_street_hill_1280.png`) has
the same smooth Gouraud dome; with no texture change at the slope it reads as a green blob.

Good in ours: the temple's grand stair and tier blocks (`look_ours_jungle_temple_1280.png`) are
real meshes with stone faces: chunky, readable, PokéBonk-like. That is the proof the direction
works.

### 3.3 Trees and props (gap 2)
PokéBonk's trees are painted sprites at the world density that **sway in whole-pixel steps**
under a gust that rolls across the map; the whole screen gently moves. Ours never move (no
sway code anywhere in `src3d/`). Our tree pictures are snapshots of faceted low-poly models
(`models3d.js:1544-1594`): close up the facets and the grain read as "3D model printed on a
card" (`look_ours_street_pbcam_1280.png`, the two foreground trees), not as painted trees.
Densities vary 13x (2.2). The see-through copies use 32% alpha blending
(`models3d.js:1586`), which sorts badly against other transparent things; PokéBonk uses a
dithered screen-door instead.

Good in ours: the jungle (`look_ours_jungle_start_1280.png`) is the best-looking scene we
have: layered giants with vines, palms, bananas and ferns, far trees drawn to the fog, real
depth. Its pictures sit at 18 to 35 texels/unit, i.e. already near the target.

### 3.4 Sky, horizon, fog (gap 3)
Every one of our outdoor shots ends in the same pale blue-white band: flat clear colour plus
fog to that colour from 24 to 56 u. Buildings 30 u away are washed to pastel ghosts
(`look_ours_street_start_1280.png`), and on a hill the world simply stops
(`look_ours_street_hill_1280.png`). PokéBonk has a banded pixel sky with cel clouds, two
painted panorama rings that turn with the camera, and a terrain rim, all hazed into the fog
at their foot, so the world always continues. Decision W4 / P4 ("beyond it: nothing, only fog")
was about not BUILDING anything out there; a camera-locked painted ring is one draw call and
no geometry, so it fits the spirit of that decision, but it is Mark's call (flagged in 5).

### 3.5 Lighting (gap 2)
Models use StandardMaterial Lambert with hemi 1.0 + sun 0.85 and emissive 0.12
(`gfx3d.js:26-33`, `models3d.js:251-253`), so every snack and prop has smooth gradients across
its facets while the ground and buildings are unlit with baked shading. Two light models in
one frame. PokéBonk's terrain, sprites and models all use stepped toon light (two bands,
dithered edge, shade never below 30%). Our painted mech (`mech3d.js`, hard light bands, real
AO, bevels) already does exactly this in paint; it is the best-lit thing in the game
(`look_ours_street_crowd_1280.png`, HOTPLATE).

### 3.6 Post (gap 3)
We have no finishing pass. PokéBonk's plum depth outline is what makes sprites, cliffs,
trees and models read as one illustration; the toon grade (cool shadows, warm lights) and the
vignette do the rest. In our crowd shot (`look_ours_street_crowd_1280.png`) popcorn, fries,
hot dogs and gummies melt into each other and into the pavement because nothing separates
silhouettes. This is the cheapest big win on the list.

### 3.7 The hero (gap 1)
Our heroes are the best-drawn thing on either screen: 114 x 122 px HD art from Mark's
concepts, soft painterly shading (`look_pair_hero_zoom.png`). The issue is only fit: his
texels are 4.5x finer than the world's, he has no dark outline while PokéBonk's sprites all
have one, and he floats a little (no shadow by H8, no foot darkening). H2/H3/H8 stay; the
proposals below unify around him instead of changing him.

### 3.8 Snacks in the world (gap 1)
The 3D snacks with cheeky faces, bent knees and ranks are original and readable one by one
(Decision 1 in the template stays open). In a crowd they need the outline and the red hit
flash; the painted snacks (22/u) and the grained ones (16/u) should share the density.

### 3.9 Camera and framing (gap 2)
Same pitch as PokéBonk, but CLOSE puts the hero at 24% of the screen height and shows ~6.8 u
of ground; the bottom 40% of the frame is the pavement behind him (`look_ours_*_1280.png`), and
the horizon band is always in view. PokéBonk frames ~3x more ground around a smaller hero, so
crowds, cliffs and landmarks fill the view. Mark chose CLOSE (C2) for a reason (the hero reads
large on a phone); on the phone the hero is already 10% of the height, the same share as
PokéBonk's desktop view. So the gap is mostly on desktop.

### 3.10 Map scale (gap 2, jungle 0)
Mark loved "the size of the map relative to the character and travel speed". Speed in hero
heights per second matches (3.1 vs 3.5). The jungle matches the size (57 s to cross). The
other five stages cross in 28 s walking, 20 s sprinting: about 40% of PokéBonk's width.

### 3.11 Coherence (gap 2)
Four looks share every frame: an HD painterly hero, a soft vector ground, chunky grained
low-poly snacks and props, and faceted tree cards, under two lighting models and no common
ink. And all five map-kit stages open on the same fountain, benches and lamps
(`look_ours_park_start_1280.png`, `look_ours_suburbs_start_1280.png`,
`look_ours_labs_start_1280.png` vs `look_ours_street_start_1280.png`): the first second of every
stage looks alike.

---

## 4. Proposals, ranked

Ranked by what Mark would notice per unit of work. Cost: S (a day or less), M (2 to 4 days),
L (a week+). All ES5, all fit PC3.Inst / PC3.Cull / PC3.Imp and the map kit.

### 1. The finishing pass (impact very high, cost S to M)
New `src3d/post3d.js`, hooked in `main3d.js` after the scene exists:
- A depth-gap ink outline as a `BABYLON.PostProcess` reading `scene.enableDepthRenderer()`:
  ink `#1d1530`-ish plum at ~85% where a 4-neighbour is farther by more than
  `1 + 0.12 * depth`, fading out with the fog. Thin instances, chunks and Imp quads all write
  depth, so they get it free. Sprites (hero, glows) do not render into the depth map: give the
  hero a 1-px dark outline in the sprite sheet instead (a packer step in `tools/art/pl3d/`, an
  additive change to approved art, show Mark first).
- `DefaultRenderingPipeline`: bloom threshold ~0.9 (only glows, beams, the portal), vignette
  0.3 to 0.5, and a grade: cool shadows / warm highlights + a mild S-curve
  (`imageProcessing.colorCurves`), per stage via `STAGE_DEF`.
- Then `antialias: false` (the ink replaces MSAA), saving phone bandwidth.
- Cost honesty: the depth renderer is a second geometry pass (draw calls roughly double). Gate
  it on the quality setting: HD and MEDIUM on, RETRO off, plus `?post=0`, and let auto-res
  step down first. Measure on Mark's phone before shipping.
- Mark would see: every snack, tree, lamp and building suddenly has a clean dark edge, the
  crowd separates, the colours sit together. Biggest change per line of code.

### 2. One density: `PC3.TPU = 32` (impact high, cost M)
One constant in `engine3d.js`, read by every painter:
- Ground: bake HD at ts = 1 (32/u, exactly the art) instead of 2; half the memory and bake time.
  Keep the 2x path only for MEDIUM/RETRO if wanted.
- Model grain: `TEX.den` 32 with the same 64 px tile (`models3d.js:37`); mech/painted snacks
  `TPU` 32 (`mech3d.js:26`).
- Walls: redraw `wallCanvas` at 32/u square (BAY 4 u = 128 px, FH 1.75 u = 56 px), whole
  pixels only, WS 1.
- Flat props: size each picture from its model, `th = ceil(h * TPU)`, `tw = ceil(w * TPU)`,
  capped at 512 (`models3d.js:1550`); a giant becomes ~416 px tall, a bush ~32. Render the
  snapshot with 2x2 supersampling then nearest-downsample, so silhouettes are clean.
- Leave the hero at 72 (H2/H3): the gap drops from 4.5x to 2.25x, and the outline does the rest.
- Flags A2 ("16 texels a unit", v0.99.32) for Mark: it doubles to 32. Show `?tpu=16` vs 32 side
  by side; the 2.2 numbers are the argument.
- Mark would see: trees, snacks, walls and the ground at one grain size; nothing looks
  sharper or blurrier than its neighbour.

### 3. Hard-edged pixel ground with living lawns (impact high, cost S to M)
In the map kit paint helpers (`mapkit3d.js:26-56`) and Main Street v2's painter:
- Replace `arc`/`ellipse` fills and half-pixel strokes with pixel-stepped shapes (scanline
  fills with integer spans) and a 4 x 4 Bayer dither on every border (path/grass, sand/water,
  shadow); `imageSmoothingEnabled = false` is already set on the texture side.
- Lawns: 3 flat tones from two octaves of low-frequency value noise thresholded with Bayer
  dither (the hash is already there, `PC.hash01`), plus a stamped tuft (a 5 x 3 "v") on a
  jittered grid and a sparse 4-petal flower, per stage palette. Plazas get the same: 2 to 3
  stone tones in patches + worn spots.
- A baked ground shadow under every tree/prop (one flat cool tone, dithered rim) painted in the
  bake from `s.props`; drop the per-prop blob shadows for static things (fewer instances).
- All CPU, all inside the existing chunk bake steps (`city3d.js:681-716`): no shader, no new
  draw calls.
- Mark would see: grass that looks like grass at the hero's pixel size, no more vector edges.

### 4. Cliffs that read as cliffs (impact high, cost M first step, L full)
Step A (M): **contour-course painting in the bake.** For each ground pixel, compute the slope
from `M.h` (the bake already samples it for shading, `city3d.js:654-659`). Where the slope is
steep (|grad h| > ~0.6), paint a cliff instead of the top-down picture: stone courses whose
row index is `floor(h / 0.5 u)` (so rows follow the contours round the hill and do not stretch),
bricks of hashed width per row, a lit top line, a dark underside, 1-px seams in the outline
colour, moss specks on the jungle; at the top contour a ragged grass lip (per 2-pixel column a
hashed drop of 0.2 to 0.8 u in plan, a dark tip pixel); at the foot a dark AO band on the flat
ground. Quantise the vertex shade into 2 bands + dither on those cells. Stage recipes pick the
rock palette (`stages3d.js`, `jungle3d.js`).
Step B (L, later): steepen the jungle's terraces and the labs' decks into near-vertical walls
with a per-chunk "skirt" mesh (like `_afterBake`'s walls, `city3d.js:732-775`) textured along
the wall (u = along, v = height, at TPU) with the same course painter. Gameplay heights do not
change (W3: ramps still carry you only from their foot).
- Mark would see exactly the thing he described in PokéBonk: the grass laid over the revealed
  cliff, on the jungle's waterfall terraces, the volcano and the park hills.

### 5. A sky and a horizon (impact high, cost S to M; revisits W4/P4)
- Sky dome: an inverted sphere with `infiniteDistance`, a small ShaderMaterial (or a 1 x 256
  painted gradient texture, nearest): 6 to 7 flat bands with dithered seams, a few cel clouds
  drifting. Per stage colours in `STAGE_DEF` (`run3d.js:66-88`).
- Horizon ring: one open cylinder (`CreateCylinder`, NO_CAP, BACKSIDE, `infiniteDistance`,
  depth write off) with our own painted strip per stage: the town skyline and water towers for
  Main Street, the sea and far islands for the jungle, rides and a Ferris wheel for the park,
  rooftops for suburbs, cooling towers for the labs; alpha-tested, hazed to the fog colour at
  its foot.
- Then push the fog to ~40 to 110 u and give it a horizon colour a step lighter than the sky's
  lowest band instead of the sky itself.
- Flag: W4 says "beyond it: nothing, only fog ... so we don't waste resources". The ring is
  one draw call and no geometry; ask Mark.
- Mark would see: the world continues past the quarantine field; no white wall.

### 6. Trees that breathe (impact medium-high, cost M)
- Give the `PC3.Imp` quad 6 vertical segments and a `MaterialPluginBase` on its material
  (vertex): bend = ((v - stiff) / (1 - stiff))^2 x amp x gust(worldX, worldZ, t), with one wind
  direction for the map, a ~20 s gust envelope, the offset **rounded to whole picture texels**,
  and the top dipped on an arc. Per-instance phase from the instance position (thin instances
  keep their world matrix, so the shader has it). Trees 0.06 to 0.1, ferns and bananas more,
  reactors/tanks/crystals 0 (they are FLAT props too).
- Replace the 32%-alpha see-through copy (`models3d.js:1583-1589`) with a Bayer screen-door
  discard in the same plugin, driven by a uniform "fade" per copy; no sorting issues, keeps A8.
- Optional later: hand-paint a few tree pictures at TPU to stand in for the faceted snapshots
  (Main Street's round trees are the weakest; the jungle's are fine).
- Mark would see: the park and the jungle moving in the wind, PokéBonk's "alive" feel.

### 7. One light model (impact medium, cost M)
A `MaterialPluginBase` on the shared lit material (`models3d.js:251`) that quantises N.L into
two bands with a Bayer-dithered edge and floors the shade at ~30% of sun, a cool shade tint,
plus the same two-band quantisation of the ground's baked vertex shade. The mech's painted
light bands already look like this; this makes the grained snacks and props match it.

### 8. Framing and the phone FOV (impact medium, cost S; touches C2/C3)
- Fix or decide the phone FOV: `endIntro` restores the lab's 1.2 (`run3d.js:2663,2750`,
  `lab3d.js:391`), so phones play at 1.2 until a resize. Either make it 1.45 always (C3) or adopt
  1.2 on purpose. One line either way, plus a suite test.
- Offer Mark a PokéBonk-framed preset to compare with CLOSE, desktop only: dist ~7.5, pitch
  ~0.55, look-ahead 1.5. Keep CLOSE the default unless he picks it (C2).
- Borrow the speed FOV (+ up to ~0.1 rad while sprinting, eased) and smooth follow rates.

### 9. Map scale (impact medium, cost L; Mark's call)
The jungle already proves the "double size" recipe (`X0/X1`, `LOOT_K`, `TREE_MAX`, `D.R`,
the minimap follow the map's reach). Doubling Main Street and the four kit stages to 288 u
gives PokéBonk's ~1 minute crossing; 1.5x (216 u, 43 s) is a cheaper middle. Each district then
needs more content (landmark vignettes, below), so this is real work. Ask before building.

### 10. Landmark vignettes and stage-own starts (impact medium, cost S to M)
- A `vignettes` list per recipe in `stages3d.js`: a hero object + a ring of supports + a scatter
  (a giant cupcake ringed by lollipop trees, a crashed food truck with spilled fries, a goo
  fountain ringed by tanks), placed by best-of-40 farthest-point sampling inside MAP_DESIGN's
  host rules.
- Give each stage its own START dressing instead of the shared fountain / benches / lamps
  plaza (`look_ours_park_start_1280.png`, `look_ours_suburbs_start_1280.png`,
  `look_ours_labs_start_1280.png`).

### 11. Small sampling fixes (impact low-medium, cost S)
- Grain aniso 4 (`models3d.js:247`).
- Painted snack / mech atlases: `NEAREST_LINEAR_MIPLINEAR` with mips (they sparkle at range).
- Water tiles: mips on (they are viewed at grazing angles).
- Imp pictures: keep mag NEAREST, add trilinear minification (they are the farthest things we
  draw).

### 12. Snack readability in crowds (impact medium, cost S after 1)
With the outline in place: a warm red hit flash (not white) and a pulsing 1-px rim on ARMED /
SPICY ranks via the instance colour, so elites pop out of a crowd. (Combat-feel critics own the
dissolve and numbers; this is just the read.)

---

## 5. Decisions to raise with Mark

1. **A2 grain 16 -> one density of 32/u** (proposal 2). The measurement (2.2) shows 16 is 2.6x
   chunkier on screen than PokéBonk at our camera; 32 matches their look and our world pixel.
2. **W4 / P4 "only fog beyond the edge"**: a painted horizon ring and sky dome (proposal 5)
   build nothing out there and cost one or two draw calls.
3. **C2 / C3 camera**: the phone has been running at FOV 1.2, not 1.45; pick one. And try a
   PokéBonk-framed preset on desktop.
4. **Map size** for the five 144 u stages (proposal 9).
5. **The hero outline**: a 1-px dark edge added to the approved hero sheets so the hero matches
   the ink pass (H2/H3 art unchanged otherwise).

## 6. Suggested order inside T1

1. Post pass (1) + sampling fixes (11): a day or two, changes every screen, one stage to
   judge.
2. TPU 32 (2) + pixel ground (3): the foundation.
3. Cliff courses in the bake (4A) on the jungle first, where Mark asked for verticality.
4. Sky + ring (5), tree sway + dithered see-through (6), toon light (7).
5. Then framing, scale and vignettes with Mark's answers.
