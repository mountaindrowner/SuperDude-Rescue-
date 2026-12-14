# PokéBonk: how the assets were collected, made, organised and shipped, and how the game grew

Source: the pokebonk-offline repack of upstream 0.11.5 (build `mx9dj4qd`), its research docs, the
prettified bundle (`scratchpad/pbsrc`), and direct measurement of the files (PIL, a GLB JSON reader,
ffprobe). All descriptions are in my own words. Nothing of theirs was copied outside the scratchpad
(the contact sheets I made to look at their art are in `scratchpad/pbcrit/tools/out/`, scratch only).
Confidence marks: **[measured]** = counted from the files, **[stated]** = their own legal / credits
text or the repackers' docs say so, **[inferred]** = my reading of the evidence.

---

## 1. Inventory

**Total** [measured]: 8,297 files, 272.6 MiB payload (the `assets/` folder is about 290 MB on disk).
About half of that is art the player never downloads in one session: every species sheet, every
cosmetic, every map.

| Family | Files | Size | Format and resolution |
|---|---|---|---|
| GLB models (`models/`) | 271 | 39.5 MB | Every one exported by "Khronos glTF Blender I/O v5.0.21". 0 skins, 0 animations. Triangles: median 872, max 39,944, total 549k. 989 textures embedded as PNG; 879 of them are exactly 128 x 128 |
| Environment packs (`env/<map>/`) | 282 in 35 folders (34 maps + common) | 30 MB | Per map: one prop atlas (a 2048-wide strip, 64 to 512 tall) + its JSON; three 128 x 128 tiling textures (ground, cliff, path); two panorama strips (far 2048 x 384, near 2048 x 320; some maps only far); later maps add a `tiles/` folder of six named 128 px textures. `env/common`: 8 shared interactables + a 2 x 2 hazard decal sheet |
| Creature sheets (`pmd`, `pmd-shiny`, `pmd-forms*`) | 1,416 | 43 MB | Indexed-colour PNG, one tall sheet per species (e.g. 704 x 2176): 6 animations stacked, 8 direction rows each. Frames 24 to 72 px |
| Portraits | 386 + 386 shiny + 67 forms + 2,689 mood (8 moods) | ~13 MB | 40 x 40 PNG |
| Box icons (`icons/`) | 386 | 0.18 MB | 68 x 56 |
| Item sprites (`items/`) | 199 | 0.06 MB | 30 x 30, mostly indexed colour, ~10 colours |
| UI (`ui/`, 16 subfolders) | 825 | 48 MB | Banners: 51 full 1200 x 600 JPG + 51 thumbnails 320 x 160 + 22 glow PNGs. Frames: 230 PNG at 160 or 200. Treasure backdrops 1280 x 720. Desktop page 2560 x 1440 WebP. Icons 169 at 64 / 48. Avatars 128. Relics 32 x 32 (16 colours). Map cards 14 WebP at 640 x 320 |
| Daycare | 32 | 1.6 MB | 256 x 256 RGBA |
| Music | 12 tracks (12 Ogg + 9 MP3 twins) | 37.7 MB | Vorbis 48 kHz stereo ~105 kbps; 1:14 to 2:55 long |
| Creature cries | 386 | 4.7 MB | Ogg mono, ~1 s |
| Fonts | 378 woff2 + 378 woff | ~11 MB | Two rounded open-licence families, split into unicode-range subsets (the browser fetches only the ranges a page uses) |
| Code | 101 JS chunks + 30 CSS | 28.7 + 2 MB | Biggest: moves 1.85 MB, main 1.4 MB, menus 0.96 MB, three.js 0.7 MB |
| Data | 9 JSON + 10 data-i18n | 2.9 MB | species, moves, learnsets, sprites (frame tables), items, types |
| UI translations | 10 JSON | ~2 MB each | Keys are the Spanish source strings |

**Boot vs streamed** [measured]: `index.html` references a 14 KB entry plus five tiny helpers
(~20 KB: i18n, error log, image retry, preload helper, compat). Everything else is a lazy chunk.
The game core (main + three + menus + moves) arrives as dynamic imports; each mode (Versus, Boss
Rush, Daycare, Expedition, Build Plan, Relay, Training...) is its own chunk. Per run it streams: that
map's env pack (about 1 to 2 MB), the map's handful of GLBs, the species sheets that run needs, and
one music track. A language pack loads only if the player is not on Spanish.

---

## 2. How each family was made

### 2.1 What they say themselves [stated]
The legal page's licence table (paraphrased): the scenery, trees, rocks, 3D models, visual effects,
UI icons and music were "created for this project with image- and audio-generation tools and with
Blender". The creature animations and portraits come from the community **PMD SpriteCollab**
(CC BY-NC 4.0, with Spike Chunsoft named for the original art); the creature data, item icons, box
icons and cries come from **PokeAPI** and its sprite repositories. Sound effects are "synthesised in
real time with Web Audio". The in-game Credits screen repeats this and links a per-species artist list.

### 2.2 GLB models: scripted Blender kits, not AI 3D [measured + inferred]
- **One exporter for all 271**: Blender's glTF add-on, same version. No Tripo / Meshy / Hunyuan
  fingerprints (those leave their own generator strings, huge single meshes and 1-2K baked textures).
- **Low poly, small textures**: median 872 triangles; 128 x 128 tiling material textures; the only
  big ones are the five "epic" cosmetic frames (25k to 40k triangles, one 768 px painted texture plus
  a 512 px normal map).
- **Systematic names** point to a Python (bpy) build script per kit [inferred, medium-high]: materials
  are `<set>_<material>_<index>` (`dcb_clay_29`, `hoenn_stone_0`), nodes are `L10_GhPots`,
  `Plot3`, and every map has the same kit of models by prefix: `<map>_altar`, `_gate`, `_pillar`,
  `_portal` plus one to three unique landmarks (lighthouse, silo, antenna). 52 daycare pieces use
  `a/b/c` suffixes for variants.
- **Not rigged, yet animated**: motion comes from a **node-name contract**. The loader keeps any
  node named like Lid, Lever, Lamp, Bell, Orb, Crystal, Door, Glow, Flame, Eyes, Grin, Spin*, Bob*,
  Orbit*, Rune*, Charge* as a separate moving part and **merges every other mesh that shares a
  material into one "Static" mesh** (fewer draws). Code then spins, bobs and lights those named parts.
- **The look is applied at load, not authored**: every material is swapped for a toon material with a
  3-step ramp, textures get nearest magnification, and every non-glowing mesh gets an inverted-hull
  outline (back faces pushed out 0.045 units, a dark plum). So a model made by anyone in any style
  comes out matching the rest.
- **Material textures** (I looked at ~30): two families. Some are clearly procedural (stone courses
  with mossy lower rows, shingles, riveted plates, gold diamond tiles: flat tones, hard 4 x 4 dither,
  small palettes); others (basalt columns, vine-covered stone) look AI-painted and downscaled.

### 2.3 Environment packs: two generations of method [measured + inferred]
- **The prop atlas has a fixed schema**: 31 of the 34 map atlases hold exactly 18 named slots (the
  exceptions are the first map, a combined "wilds" atlas and Safari), `tree0-5`,
  `big0-4`, `small0-6`. A biome is then one line of code: a factory gives every slot a world
  scale (units per sprite pixel), sway amount, collider radius and shadow radius, and a map can swap
  any slot for a GLB. Adding a map is "fill the 18 slots, paint 3 textures, paint 2 panoramas".
- **Props are AI-generated pixel-style images** [inferred, high]: a 77 x 89 forest oak has 4,562
  distinct colours (hand pixel art at that size has 16 to 40), yet only 2 alpha levels: generated,
  background removed, alpha thresholded, downscaled. The four oldest dark maps (graveyard, ruins,
  sanctum, volcano) ship atlases at ~4x the pixel size (trees ~200 x 290, 100k to 270k colours) and
  compensate with a smaller world scale: the first maps were made before the density rule settled.
- **Ground textures, two eras** [measured]: early maps' ground / cliff / path have 3,000 to 15,000
  colours (AI-painted). Every map from season 3 on (cave, iris, canela, encina, arborada, furia,
  plateado, mumu, remolino, arrecipolis) has **10 to 35 colours** per texture, and their `tiles/`
  show Voronoi cobbles, noise blobs and an ordered-dither hatch: **a procedural texture generator with
  a fixed small palette per map** [inferred, high]. The Halloween tower is 8 to 10 colours with a
  71-colour atlas: the most hand-made set. The trend is clear: AI images first, then their own
  generator for anything that tiles, because it is consistent and cheap to vary.
- **Reuse**: the "wilds" map's ground / cliff / path are byte-identical to the forest's.
- **Panoramas**: two horizontally tiling strips per map, AI-painted [inferred]. The style rule is
  visible: the far layer is cool, desaturated and low contrast (aerial perspective), the near layer
  warm and saturated with a transparent sky. In code each is a cylinder (radius 480 / 455) with the
  strip repeated 3 to 5 times around, its height set from the image's aspect so pixels stay square,
  plus a per-map vertical offset and fog fade.

### 2.4 Creatures (community) [measured + stated]
SpriteCollab ships each animation as its own sheet with an XML of frame sizes and durations. The
developer **repacked** each species into one indexed-colour PNG (the 6 animations they use stacked:
walk, idle, attack, hurt, faint, charge) and **one JSON table** (`sprites.json`, 1,025 entries: frame
width / height, count, rows, per-frame duration in 1/60 s ticks). Indexed colour keeps a whole
species sheet around 30 KB. Mood portraits use SpriteCollab's emotion set and fall back to the plain
portrait on error.

### 2.5 UI families [measured + inferred]
- **Icons** (64 px): one coherent family (bold dark outline, chunky glossy highlights, thousands of
  colours): an image generator held to one prompt style [inferred, medium-high]. Relics (32 px, 16
  colours) look hand-pixelled or quantized.
- **Banners / events / treasure backdrops**: painterly AI illustrations, shipped as JPG with a 320 px
  thumbnail twin for the picker grid, and a separate glow PNG for the animated ones.
- **Map cards** are **in-engine screenshots** (640 x 320 WebP): free, and always match the real map.
- **Avatars**: AI anime-style 128 px portraits.

### 2.6 Music [measured + stated]
12 tracks: menu, five in-game, boss, and one menu theme per season / event. Each is Ogg with an MP3
twin (chosen by codec support; on an Ogg decode failure the player switches to MP3). A small table
holds one number per track: **the loop start in seconds** (e.g. 70.18 s into a 144.6 s file); the
loop end is the file end, set sample-exact. Fade in 0.8 s, out 0.6 s. If a track fails a few times
(backoff 8 s per try, cap 45 s) the game falls back to a **procedural chiptune sequencer** (kick,
snare, hat, square-wave lead on a chord progression per mood) instead of silence. "Original music
made for the game" with audio-generation tools [stated].

---

## 3. Pipeline and loading

- **Per-family cache versions** [measured]: `assets.js` holds the build id plus a table of ~95
  version tokens, one per family folder (`env/forest`, `pmd`, `ui/frames`, each language file...).
  Every asset URL is built by one helper from its path; the family token goes in `?v=`. Shipping a
  new map only invalidates that map's folder; players keep every cached sprite sheet. Code chunks get
  Vite content hashes in the name instead.
- **No manifest upstream**: the `asset-manifest.json` / `resource-audit.json` in this build are the
  *repackers'* (sha256 of all 8,297 files). Upstream has only the version table and catalog JSON; the
  repackers had to reverse-engineer which URLs exist from catalogs and URL factories, and kept
  missing families (icons built by string concatenation, frames named in a callback). Lesson: a
  game that builds asset paths by string concatenation cannot list its own assets.
- **Retry everywhere** [measured]: one shared module keeps a registry of pending retries with
  exponential backoff (1.5 s doubling, cap 30 s), a document-wide listener that retries any broken
  `<img>` up to 5 times (cache-busting `&r=n`), retry wrappers for JSON (12 tries) and GLBs (11), and
  a "retry everything now" hook. Panoramas try 3 times then log and skip. A failed GLB resolves to
  `null` and the map just goes without it.
- **Stand-ins**: while a creature sheet is loading (or if it fails) the sprite batch draws a 16 x 16
  pixel ball painted into a canvas from an ASCII grid, so the crowd never pops in empty.
- **Texture memory budget** [measured]: creature sheets live in an LRU with a cap of ~150 MB on
  phones and ~440 MB on desktop; sheets unused for 15 s are trimmed back to 85% of the cap; preloads
  stop at ~120 / 320 MB, counting 8 MB for any sheet not yet decoded; the current run's species are
  pinned.
- **Loading screens**: run start loads only the player's own species before play; the rest of the
  run's species preload in the background. If the required ones are not ready, a loading overlay
  counts them. Each map class calls `loadPack()` and `buildPanorama()` itself and adds its own
  ambient species to the preload.
- **Boot recovery** [measured]: an inline script (written to work even when the entry chunk fails)
  watches module, preload and stylesheet errors, and shows a localised "Retry" card that re-fetches
  the chunks with cache reload and reloads the page. A comment cites a bug report (31909) where the
  button showed in the wrong language.
- **Texture settings per family**: atlases nearest, no mipmaps, alpha test 0.5; ground tiles nearest
  magnify, mipmapped minify, anisotropy 4, repeat; panoramas repeat in U only.
- **i18n split**: source language is Spanish; UI strings are looked up by their Spanish text; each
  other language is a ~2 MB JSON (with a JS module wrapper) fetched on demand; species and move names
  are a separate small data i18n set.
- **Fonts**: two families via unicode-range subsets, so Japanese / Korean / Cyrillic glyphs cost
  nothing for a Spanish player.

---

## 4. How the game was built and grown

- **Code organisation** [inferred from surviving comments]: TypeScript with folders `game/`,
  `render/`, `world/` (one file per map: `world/remolinomap.ts`, `world/mumumap.ts`...), `meta/`,
  `ui/`, built with Vite. Comments survive only inside shader strings, and those are explanatory
  English prose: why a number is what it is, what it used to be and when ("8 texels a metre ... 4
  until 2026-12-02: from the rim the pool was a few flat blobs"), and which **bug report numbers**
  it fixes ("reports 6003, 6024, 6030, 6053, 6054": NaN pixels blowing out the bloom; later reports
  are in the 30,000s). Data lives in JSON catalogs (species, moves, sprites) and in code tables
  (biome kits, loop points, map pano parameters); many per-map special cases are inline branches
  (`map === 'canela' ? ... : map === 'cave' ? ...`), i.e. pragmatic rather than pure data.
- **Pace** [measured from the in-game changelog, 96 entries]: 0.8.47 (25 Oct 2026) to 0.11.5
  (4 Dec): **96 releases in 41 days**, often 3 to 5 a day. Seasons every ~2 weeks (S3 ~4 Nov,
  S4 19 Nov, S5 3 Dec), each adding a region's species, 2 to 4 maps, a mode and a cosmetic line.
  Between seasons: "fixes from your reports" releases, FPS releases ("many more FPS with the horde on
  top"), and a "community ideas" programme (0.10.34 on). One entry reads "we reviewed more than 1,000
  reports".
- **What each upstream review shows** (repackers' docs): 0.9.8 adds 9 env catalogs, tiles per terrain
  shape, relic and gear icon sets; 0.9.19 three more treasure wheels with animated frames; 0.9.22 a
  5-set cosmetic collection (JPG banner + glow PNG + frame PNG + GLB each) and the Ogg/MP3 switch;
  0.10.30 splits the code into modules and adds forms, badges, regional map cards, Boss Rush props,
  Safari; 0.10.51 Versus (75 modules) and mood portraits; 0.11.5 Season 5 (4 maps, daycare, battle
  pass, 51 banner thumbnails). Asset growth is almost all **cosmetics and maps**; the core look
  families (atlas schema, 128 px textures, toon + outline loader) stayed fixed.
- **Testing / telemetry / anti-cheat**: an error ring buffer (last 8 errors, last 3 persisted for 30
  minutes, extension noise filtered) feeds an in-game bug reporter with an "attach technical data"
  box (version, browser, screen, quality, current run). An integrity module flags tampering
  (overridden Math / Date / performance functions, getters on hot objects, webdriver, synthetic
  input) as a bitmask for ranked runs. Several releases mention "a fairer anti-cheat".
- **Settings and quality**: High / Medium / Low (bloom only on High, hi-res off on Low, decoration
  density 1 / 0.8 / 0.5), battery saver (30 fps, lower resolution, density x0.7), dynamic resolution,
  pixel scale, plus many per-effect knobs: shake, effect opacity, own-attack opacity or hide, enemies
  drawn (all / nearest 300 / nearest 120 / shadows only), discreet pickups, pickup effects, ally
  effects, glow, particle amount, reduce flashes. Each has a one-line plain-language explanation.

---

## 5. Our pipeline vs theirs

What we have (measured): `assets/` 30 MB, of which 24 MB is the 2D game's MP3 music (the 3D game's
score is a synth in `sound3d.js`); `assets/art3d` 3.3 MB (3 HD hero sheets ~0.8 to 1.1 MB each, 6 x 32
cells of ~114 to 144 px, 79 to 134 colours, plus 3 portraits at 128 px); one Tripo GLB (836 KB,
`?hero3d=1` only); `assets/art` 303 PNGs for the 2D game. Everything else is made in code: snacks,
props, bosses (`models3d.js`, 129 KB), mechs (`mech3d.js`), the pixel font and console UI
(`ui3d.js`), 64 sounds (`sfx3d.js`), ground and walls painted into DynamicTextures (`city3d.js`).

### Where we are stronger
1. **Almost no art files to manage.** A model, a texture or a sound is a recipe in code: diffable,
   reviewable, tunable by a number, zero download. They ship 40 MB of GLBs and 30 MB of env PNGs.
2. **Our layered painter (`mech3d.js` paintFace) is more principled than their per-material
   textures**: fixed TPU, real AO between parts, bevel along true polygon edges, baked key light. It
   is their procedural-texture method taken further.
3. **Clean provenance.** Our heroes come from Mark's own concepts via PixelLab, with the packing
   scripts in `tools/art/pl3d` (`pack3d.py`, `hero_hd.py`, `portrait3d.py`) and a `CREDITS.txt`. No
   third-party art licences to track.
4. **A sound bank pre-rendered once** is kinder to phones than their live synthesis, and our 3D score
   costs 0 bytes.
5. **One test suite that touches every asset** (`snack3d_acceptance.js`) where they had to rely on
   players' reports and an outside repacker found their missing files.

### Where we are weaker
1. **Texel density is all over the place** (the master template's secret #1, and we break it most).
   Models and mechs: 16 texels per unit. Ground chunks: 32 per unit (64 on HD). Wall atlas: 128 (4x).
   Heroes: a ~117 px body on a 1.45-unit hero, about 80 per unit, **five times** the props next to
   them. `PC3.Imp` flat props render at a fixed 256 px whatever their size, so a bush gets ~128 per
   unit and a giant tree ~20. They hold ~13.5 everywhere (and their own early 4x atlases are the
   exception they corrected).
2. **No look-at-load normaliser.** Their loader forces every model into one toon ramp plus outline;
   ours style each builder by hand, so a new prop can drift.
3. **No asset schema per stage.** Their every map fills the same 18 slots plus 3 textures plus 2
   panoramas. Our stage recipes (`stages3d.js`, `jungle3d.js`) each invent their own prop lists, and
   the props are built in code at different detail levels.
4. **All code at boot.** `play3d.html` loads ~33 scripts in order (about 1 MB of our code + 6.5 MB
   Babylon) before the menu; every stage's builders load whether used or not. Theirs boots 35 KB.
5. **One cache key for everything** (`?v=PC_BUILD`): every ship re-downloads every hero sheet and
   image. Theirs invalidates one family.
6. **No retry / stand-in layer.** An image that fails on itch's CDN stays broken; there is no
   pending-retry registry, no stand-in for a hero sheet, no boot-failure card.
7. **No asset manifest and no credits data.** `CREDITS.txt` is prose; there is no machine list of
   which file came from which tool, prompt, seed or source concept, so regenerating one hero "the same
   way" depends on the session that made it. Some files say "GENERATED by the scratch skin3d.py" and
   the packers write to an absolute repo path.
8. **No panorama / horizon art**: our maps end in fog; theirs get two cheap painted rings.
9. **Hero sheets are large for what they are**: ~1 MB RGBA each at 79 to 134 colours, where an
   indexed PNG would be roughly a third.

---

## 6. Ranked proposals

Each item: impact (what Mark would see or what it saves), cost (S = an afternoon, M = a day or two,
L = a phase), files.

1. **One texel density, enforced in code: `PC3.TPU` (impact very high, cost M).**
   Pick one number (16, what models already use, or 20 if heroes must keep more detail) and derive
   everything from it: model grain (`models3d.js` TEX.den), mech TPU (`mech3d.js`), ground chunk
   resolution (`city3d.js` TS / WS: 32 and 128 today), `PC3.Imp` RES from the object's height times
   TPU instead of a fixed 256, and the hero billboard (downscale the HD sheets in `pack3d.py` /
   `hero_hd.py` to TPU times hero height, or keep the HD sheets and write the exception down as a
   deliberate rule). Add a suite test that measures texels per unit for each family and fails
   past +-25%.

2. **A load-time style normaliser for everything 3D (impact high, cost S-M).**
   One function every builder output passes through: the same light ramp (2 to 3 hard bands), the
   same outline (an inverted hull like theirs, or the depth-outline post pass from T1), nearest
   magnify / mipmapped minify / anisotropy 4. Then "style" is one place, not 40 builders.
   Files: `models3d.js` (Soup.mesh / Inst), `mech3d.js`, `gfx3d.js`.

3. **A fixed prop-slot schema per stage (impact high, cost M).**
   Every stage recipe declares the same slots (for example 6 trees, 5 big props, 7 small props, 4
   landmarks: altar, gate, portal, pillar), each with world scale, sway, collider and shadow; the map
   kit places by slot, not by name. A new stage is then a fill-in-the-form job, and the suite can check
   every slot is filled. Files: `stages3d.js`, `mapkit3d.js`, `jungle3d.js`, `city3d.js` buildProps.

4. **Per-family cache versions + one asset URL helper (impact medium, cost S).**
   `PC3.asset(path)` builds every URL from a small table (`art3d`, `art`, `models`, `music`...), each
   with its own version token bumped only when that folder changes (the build script can hash the
   folder). Also the single place to add retries. Files: new `src3d/assets3d.js`, `front3d.js`,
   `hud3d.js`, `gfx3d.js`, `tools/build_itch.sh`.

5. **An asset manifest with provenance, generated by the build (impact medium, cost S).**
   `assets/manifest.json`: every shipped file with bytes, sha256, family, and a `source` (PixelLab
   character id / endpoint / seed / concept file, or "code: models3d.js#frank"). `build_itch.sh`
   writes it and fails if a file is referenced in code but missing, or present but unreferenced. Use
   it to generate `CREDITS.txt` sections and to republish only changed files to the claude.ai page.
   Files: `tools/build_itch.sh`, a new `tools/asset_manifest.js`, `CREDITS.txt`.

6. **Retry, stand-in and boot-recovery layer (impact medium on itch, cost S).**
   A retry registry with backoff for images / GLB / audio, a code-drawn stand-in hero (a tiny pixel
   Danny silhouette) while a sheet loads, and an inline "Retry" card if a script fails to load (all
   storage access in try/catch, per our rules). Files: `play3d.html`, new `assets3d.js`, `gfx3d.js`.

7. **Lazy stage packs (impact medium, cost M).**
   Load `jungle3d.js` and each kit stage's recipe only when that stage starts (inject the script tag
   on demand, ES5-safe), and keep the menu path to engine + UI + lab. Measure boot time on the
   402 x 874 harness before and after. Files: `play3d.html`, `district3d.js`, `stages3d.js`.

8. **Two painted horizon rings per stage (impact medium, cost M).**
   A far strip (cool, desaturated) and a near strip (warm, transparent sky), tiling horizontally,
   drawn as camera-centred cylinders with square-pixel height and fog fade. We can paint them in code
   from the stage's own skyline (rooftops for Main Street, volcano and canopy for the jungle) or
   generate them with PixelLab at strip size. Files: new `src3d/sky3d.js`, `STAGE_DEF` in `run3d.js`.

9. **Palette per stage for procedural textures (impact medium, cost S).**
   Their consistent later maps use 10 to 35 colours per texture. Give each stage recipe a palette of
   ~12 colours with a dither step, and make the ground, wall and model painters snap to it. Files:
   `stages3d.js`, `city3d.js`, `models3d.js`, `mech3d.js`.

10. **Indexed-colour hero sheets and a texture budget (impact low-medium, cost S).**
    Quantize the hero atlases to <=256 colours in `pack3d.py` (they already have 79 to 134) and keep a
    simple memory budget for DynamicTextures (ground chunks, Imp pictures) with LRU trimming on
    phones. Files: `tools/art/pl3d/pack3d.py`, `city3d.js`.

11. **Map cards from the engine (impact low, cost S).**
    Like their 640 x 320 map cards: a dev hook that screenshots each stage from a set camera and
    writes `assets/art3d/stage_<id>.png` for the stage picker, so cards always match the map.
    Files: `main3d.js` (behind `PC.DEV_MODE`), `front3d.js`.

12. **Loop points for music, if mp3s return to 3D (impact low, cost S).**
    One number per track (loop start in seconds), loop end = file end, sample-exact, 0.8 s / 0.6 s
    fades, with the synth score as the fallback when a file fails (as theirs falls back to a
    sequencer). Files: `sound3d.js`, `src/systems/audio.js`.

**Start with 1 and 2** (they are T1 in the build plan and everything else sits on them), then 4 to 6
together as one small "asset plumbing" ship, then 3 with the next stage rebuild.
