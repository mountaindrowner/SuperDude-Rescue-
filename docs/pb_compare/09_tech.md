# Tech (engine, rendering, performance, code, assets, loading, robustness, testing): PokéBonk vs Portion Control
Scope: everything under the game: the renderer, the post chain, materials, batching, the frame loop, data layout, particles, texture memory, code layout, the asset pipeline, loading, languages, robustness, tooling and release. I read PB `main.js` (renderer 1239-1874, loop 47990-48180, governors 33495 / 36081-36156 / 49067-49121), `sprites.js` (batch, LRU, stand-in), `enemies.js` (store, grid, LOD, particles, props, glyphs), `models_2.js`, `gfx.js`, `assets.js`, `i18n.js`, `integrity.js`, `errors.js`, `math.js`, `rng.js`, `clock.js`, `dom.js` (audio), `menus.js` (settings, update bar), and the build's `index.html`. Ours: `engine3d.js`, `main3d.js`, `gfx3d.js`, `fx3d.js`, `models3d.js`, `city3d.js`, `run3d.js`, `hud3d.js`, `front3d.js`, `sfx3d.js`, `src/systems/audio.js`, `play3d.html`, `tools/`, plus `docs/pokebonk_critique/perf_combat.md` and `assets.md` for measured numbers.
Confidence: high for anything with a file:line. Their draw-call and garbage figures come from the code study, not a live measurement. **Correction to `assets.md` §4:** the Low/Medium/High "decoration density 1 / 0.8 / 0.5 (x0.7 saver)" is the **particle** spawn density (`_o.density` = the VFX state `Vr.density`, read in `Kr.spawn`, enemies.js:4218). It is not prop density.

## Sub-areas
1. Renderer setup and resolution: engine flags, pixel ratio, pixel budget, dynamic resolution, presets, FPS cap, battery saver.
2. The post-processing chain: outline, grade, bloom, vignette, tint, aberration, HDR safety.
3. Materials, shading and texture sampling: the toon normaliser, the hull outline, shader injection, sprite shader effects, filtering, see-through, sway, billboards, lights.
4. Sky and fog: the dome and the fog range.
5. Instancing and batching: crowd batches, props, shadows, culling, buffer uploads, draw-count settings, stand-ins.
6. The frame loop and time: dt clamps, hit-stop scale, frozen states, frame exception guard, profiler laps, hidden tab.
7. Data-oriented storage, pools, grids and amortisation: the enemy store, handles, the grid, separation, LOD bands, the governor, garbage.
8. Particles and text: pools, thinning, the atlas, density, damage-number glyphs.
9. Texture memory and GPU resources: the LRU, preload caps, ground memory, dispose, context restore.
10. Code architecture: language, modules, data tables, comments, RNG, helpers.
11. The asset pipeline and texel density: per-family methods, slots, palettes, panoramas, atlases, provenance.
12. Loading, caching and boot: boot size, lazy packs, cache tokens, retries, boot recovery, progress, update checks.
13. Localisation (i18n) and number formatting.
14. GPU and WebGL robustness: context loss, black-frame watchdog, buffer probe, shader errors, software GPU, camera sanitiser.
15. Runtime and lifecycle robustness: storage, error ring, run snapshot, unload guards, the audio watchdog, voice caps, integrity, number guards.
16. Diagnostics, testing and tooling.
17. Build and release.

## TEC-1 Renderer setup and resolution
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-1.01 | three.js WebGLRenderer, custom shaders everywhere | | main.js:1321 | Babylon.js 7.54.3 Engine, vendored | engine3d.js:177; vendor/babylon.js | DIFFERENT (R3) | 0 | keep |
| TEC-1.02 | Antialias OFF; the depth outline pass cleans the edges | | main.js:1322 | Antialias ON (MSAA) at the scaled size | engine3d.js:178 | PARTIAL | 1 | AA off once outline lands, T1 |
| TEC-1.03 | powerPreference 'default' on mobile, 'high-performance' on desktop; renderer creation retries through high-perf → default → low-power, cloning the canvas, up to 5 s waits | | main.js:1293, 48076-48083 | 'high-performance' everywhere; one try, a throw kills the page | engine3d.js:177-179 | PARTIAL | 1 | init retry + mobile default, F |
| TEC-1.04 | stencil off, depth on, preserveDrawingBuffer only under a flag | | main.js:1321-1326 | stencil false, preserveDrawingBuffer false | engine3d.js:178 | MATCH | 0 | keep |
| TEC-1.05 | Pixel ratio cap: min(dpr, 1.5 desktop HD / 1.25 mobile HD / 1 Low or saver) | | main.js:1745 | Render height cap 1080 / 720 / 540 times dpr; phone ~0.5 Mpx, same as theirs | engine3d.js:183-193 | MATCH | 0 | keep |
| TEC-1.06 | Pixel budget: ratio ≤ sqrt(budget / w·h), 3.7 M desktop HD, 1.6 M mobile HD, 2.2 M Low, floor 0.5 | | main.js:1746 | The height cap acts as the budget (1080 p = 2.07 M at 16:9) | engine3d.js:189-191 | MATCH | 0 | keep |
| TEC-1.07 | Dynamic resolution: 2 s windows, steps of 0.1 from 1.0 down to 0.6, down under 45 fps (85% of an FPS cap), up at 55+ | ★ | main.js:1683-1686, 1873, 49105-49121 | autoRes: 1 s windows, steps 1 / 0.85 / 0.7 / 0.55; down after 3 windows under 40, up after 20 over 58; RETRO fixed | engine3d.js:160-171; main3d.js:109 | MATCH | 0 | keep |
| TEC-1.08 | Lowers the resolution only when GPU-bound: JS under 70% of the frame (CPU-bound drops would not help) | | main.js:49111-49121 | Lowers on any low fps, even when the snack loop is the cost | engine3d.js:168 | PARTIAL | 1 | pass JS ms into autoRes, T2 |
| TEC-1.09 | Climb-back hysteresis: wait 8 good windows, doubles to 60 if a drop follows a raise within 25 s | | main.js:49121 | Fixed 20 good 1 s windows | engine3d.js:168-170 | MATCH | 0 | keep |
| TEC-1.10 | Quality presets change many systems: bloom only on High, HD off on Low, particle density 1 / 0.8 / 0.5, live crowd cap 800 / 650 / 500 | | main.js:48661-48666, 33736, 33495-33505 | HD / MEDIUM / RETRO change render height, the 2x ground bake and sphere facets only | engine3d.js:147-159; city3d.js:293; models3d.js:88-91 | PARTIAL | 2 | presets drive crowd + fx, T2 |
| TEC-1.11 | Battery saver: 30 fps, pixel ratio 1, particle density x0.7 | | main.js:49092-49100, 33736; menus.js:35891 | None | none | MISSING | 1 | saver toggle, T6 |
| TEC-1.12 | FPS limit setting 0 / 30 / 60 / 90 / 120 / 144, paced inside the RAF (`nextDraw`) | | menus.js:35702-35710; main.js:48006-48009 | None: runRenderLoop at the display rate | main3d.js:105 | MISSING | 1 | FPS limit, T6 |
| TEC-1.13 | Menu frame cap and render-on-demand (`needsDraw`; no render while paused on the map) | | main.js:48019, 49096 | Menus and the lab render every frame at full rate | main3d.js:110-122 | MISSING | 1 | cap menu fps, T6 |
| TEC-1.14 | Pixel-scale mode: render at 1/N with image-rendering pixelated | | main.js:1745-1748 | RETRO 540, pixelated | engine3d.js:190-192 | MATCH | 0 | keep |
| TEC-1.15 | Resize robustness: visualViewport resize plus re-fits at 120 / 500 / 1500 ms; a size key skips redundant work | | main.js:1675-1680, 1747-1748 | window resize plus orientationchange +200 ms; no visualViewport | engine3d.js:203-206 | PARTIAL | 1 | add visualViewport + late refits, F |
| TEC-1.16 | Camera FOV 70° vertical, near 0.1, far 600 | | main.js:1362 | FOV 1.15 rad (66°) landscape, 1.45 horizontal portrait; near 0.3, far 60-64 | engine3d.js:200, 220, 295 | PARTIAL | 1 | far plane with the sky ring, T1 |

## TEC-2 The post-processing chain
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-2.01 | EffectComposer: render → depth outline → one merged pass (tint, grade, bloom, vignette); a "lite" pass without bloom | ★ | main.js:1659-1680, 1692-1694 | No post-processing; `scene.render()` straight to screen | main3d.js:122 | MISSING | 3 | finishing pass, T1 |
| TEC-2.02 | Depth outline: edge where a neighbour's view depth jumps by > 1 + 0.12 x depth; plum #1A1028 at 0.85; fades out with the fog; none past 300 u | ★ | main.js:1239-1262 | None (mech3d paints a 1-texel bevel into its textures only) | mech3d.js:163 | MISSING | 3 | depth-outline PostProcess, T1 |
| TEC-2.03 | Toon grade: shadows cool (0.93, 0.97, 1.06), lights warm (1.04, 1.01, 0.95) by luma; 22% S-curve | | main.js:1278-1290 | None; daylight colours baked per model | models3d.js:13-16 | MISSING | 2 | grade in the finishing pass, T1 |
| TEC-2.04 | Bloom: intensity 0.8, threshold 0.92, smoothing 0.2, mipmap blur, radius 0.7; High only; x0.45 with reduce flashes | | main.js:1661-1666, 1686-1693 | None; additive glow sprites stand in | fx3d.js:43-47 | MISSING | 2 | bloom on HD only, T1 |
| TEC-2.05 | Vignette offset 0.4, darkness 0.4, set per map | | main.js:1667-1675, 1728 | None | none | MISSING | 1 | vignette, T1 |
| TEC-2.06 | AtmosTint: one RGB multiplier over the frame per map / weather (capped 1.04 when calm) | | main.js:1267-1276, 1724-1729 | A stage sky colour only | run3d.js STAGE_DEF sky; engine3d.js:209-213 | PARTIAL | 1 | per-stage tint, T1 |
| TEC-2.07 | Chromatic aberration "kick" on big hits: capped at 0.012, decays at e^-8t | | main.js:1734-1736, 1755 | None (an FOV punch in the intro only) | run3d.js:2726 | MISSING | 1 | kick on boss hits, T3 |
| TEC-2.08 | HDR half-float buffers with a byte fallback; NaN / Inf scrubbed and clamped to 48 before the bloom (reports 6003-6054) | | main.js:1255-1257, 1339-1342 | No render targets in the chain | none | MISSING | 1 | copy the NaN clamp rule into T1 |
| TEC-2.09 | No tone mapping, sRGB output | | main.js:1327, 1362 | Babylon defaults: no tone mapping | engine3d.js:208-216 | MATCH | 0 | keep |

## TEC-3 Materials, shading and texture sampling
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-3.01 | A load-time style normaliser: every GLB material becomes a toon material with a 3-step ramp (120 / 190 / 255) | ★ | models_2.js:26, 73-97 | One StandardMaterial 'lowpoly' (smooth Lambert, emissive 0.12), each builder styled by hand | models3d.js:250-259 | MISSING | 2 | stepped light ramp, T1 |
| TEC-3.02 | Inverted-hull outline: back faces pushed out 0.045 u along the normals, #1D1530, on every non-glowing mesh | ★ | models_2.js:31-36, 93-96 | None on models | none | MISSING | 2 | hull or depth outline, T1 |
| TEC-3.03 | Glowing parts keep emissive x1.4 and get no outline | | models_2.js:85-92 | An unlit 'glow' material; mech GLOW emissive maps | models3d.js:255-256; mech3d.js:308-314 | MATCH | 0 | keep |
| TEC-3.04 | Static meshes merged by material; moving parts kept by a node-name contract (Lid, Lever, Orb, Flame, Eyes...) | | models_2.js:38-71 | Soup merges every primitive into one mesh per part; moving parts are parts by construction | models3d.js:44-110 | MATCH | 0 | keep |
| TEC-3.05 | Custom shading injected into stock materials (`onBeforeCompile`) with a program cache key | | enemies.js:5657-5675; models_2.js:34-36 | No shader injection; stock StandardMaterial only | models3d.js:250-259 | PARTIAL | 1 | MaterialPlugin for ramp / fade, T1 |
| TEC-3.06 | Sprite shader does per-instance hit flash, squash, dissolve, status tint, elite outline and bottom shading on the GPU | | sprites.js:2787-2793, 3514-3674 | A per-instance colour multiplier only; the flash is colour x2.2 | models3d.js:146-147, 157-175; run3d.js:598 | PARTIAL | 2 | flash/tint/pop via instance data, T3 |
| TEC-3.07 | Sampling per family: sheets nearest, no mips; ground nearest-mag, mipmapped, anisotropy 4, repeat; GLB maps nearest-mag, mip-min | | sprites.js:3813; enemies.js:5530-5533; models_2.js:80 | Grain and ground NEAREST_LINEAR_MIPLINEAR (ground aniso 4); hero NEAREST; Imp pictures NEAREST with no mips (far shimmer) | models3d.js:244-247, 1560; city3d.js:290-302; gfx3d.js:40 | MATCH | 0 | mips on Imp RTTs, T1 |
| TEC-3.08 | Cut-outs by alpha test 0.5, no blending | | enemies.js:5470 | ALPHATEST 0.5 on Imp pictures and skins | models3d.js:1508, 1574 | MATCH | 0 | keep |
| TEC-3.09 | GPU screen-door fade (Bayer 4x4) for props between the camera and the player, in props and GLBs | | enemies.js:5458-5474, 5662-5675 | Buildings fade by vertex alpha (material recompiles); tall trees swap to a 32%-alpha set on the CPU | city3d.js:308; models3d.js:1583-1589, 1605-1625 | PARTIAL | 1 | dithered fade shader, T1 |
| TEC-3.10 | Wind sway in the vertex shader, snapped to whole atlas pixels; gust 0.35-1.0 over 3.5 s | | enemies.js:5393-5452 | None: flat pictures stand still | models3d.js:1605-1625 | MISSING | 2 | pixel-step sway, T1 |
| TEC-3.11 | Billboards turned in the vertex shader (cylindrical) | | enemies.js:5444-5455; sprites.js:2792 | The CPU re-turns every flat copy when the yaw moves 0.004 rad (builds a string signature each frame) | models3d.js:1605-1625 | PARTIAL | 1 | billboard in shader, T2 |
| TEC-3.12 | A shared uniform block (time, fog colour / near / far, light, wind) feeds every custom shader | | main.js:1298-1317, 1695-1698 | Babylon scene fog and 2 lights drive every StandardMaterial | engine3d.js:211-213; gfx3d.js:26-37 | MATCH | 0 | keep |
| TEC-3.13 | Hemi + sun scaled by the map's time of day | | main.js:1362, 1695-1707 | Hemi 1.0 + key 0.85, fixed per day / night | gfx3d.js:26-37 | PARTIAL | 1 | time of day, T5 |

## TEC-4 Sky and fog
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-4.01 | A pixel sky dome: shader sphere r 500, quantised (uPx 4): banded gradient, cel clouds, sun disc, per-map extras (peaks, storm, canopy, birds) | ★ | main.js:1363-1659 | A clear colour #9fdcff | engine3d.js:175, 209-210 | MISSING | 3 | sky dome, T1 |
| TEC-4.02 | A sky shader compile error swaps it to a 2-colour gradient | | main.js:1335, 1710-1715 | No sky shader yet | none | N/A (nothing to fall back from) | 0 | with T1 dome |
| TEC-4.03 | Linear fog per map; setSky scales near x1.5, far x1.35 (base 40 / 160) | | main.js:1362, 1695 | Fog 24 to 56, pushed back 1.6 per unit of camera distance past 8.6 | engine3d.js:211-213, 295 | PARTIAL | 2 | push fog out with the dome, T1 |

## TEC-5 Instancing and batching
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-5.01 | One instanced draw per creature sheet: 19 floats per body (pos, size, uv, fx, tint, look); capacity doubles | ★ | sprites.js:3745-3825, 3897-3950 | Snacks are 3D rigs: each part (body, leg, shin, arm, forearm, weapon, flame) is its own thin-instance set of 20 floats | models3d.js:141-212, 1638 | DIFFERENT (A1, A8) | 2 | far LOD, then baked VAT, T2 |
| TEC-5.02 | One instance write per enemy | | sprites.js:3897 | ~8 writes per snack; 2,300-2,600 `Inst.add` a frame at 300 snacks | perf_combat.md §4 | PARTIAL | 2 | fewer parts far away, T2 |
| TEC-5.03 | About one draw per species plus one shadow batch | | sprites.js:3982-4044 | 63-103 draw calls measured | perf_combat.md table | PARTIAL | 2 | T2 |
| TEC-5.04 | Prop billboards: one InstancedMesh per map atlas (18 slots), per-instance pos / size / uv / sway, plus one shadow batch | | enemies.js:5402-5480 | One static thin-instance set per flat key (tree variants included) | models3d.js:1523, 1544-1593 | PARTIAL | 1 | one atlas per stage, T7 |
| TEC-5.05 | Blob shadows: one instanced quad batch, cap 4,096, radial alpha in the shader | | sprites.js:3952-3980 | One thin-instanced disc (14 sides), cap 1,200 | gfx3d.js:43-59 | MATCH | 0 | keep |
| TEC-5.06 | Frustum test per sprite at push time (sphere vs frustum) | | sprites.js:4040-4044 | PC3.Cull: 6-plane sphere test grown by 12% of distance at add(); static sets re-filtered only when the camera moves | models3d.js:114-136, 168-172, 186-205 | MATCH | 0 | keep (P2) |
| TEC-5.07 | One cull test per crowd member | | sprites.js:3897 | One test per part (~8 a snack), each with a quaternion compose | models3d.js:157-175 | PARTIAL | 1 | cull once per snack, T2 |
| TEC-5.08 | Partial uploads: `addUpdateRange(0, count x stride)` per attribute | | sprites.js:3936-3940; enemies.js:4536 | `thinInstanceBufferUpdated` on ~60 sets; 0.1-0.46 ms, 2.4-2.75 ms at 4x throttle | models3d.js:203-211; perf_combat.md | PARTIAL | 1 | update only used range, T2 |
| TEC-5.09 | "Enemies drawn" setting: all / nearest 300 / nearest 120 / shadows only; bosses always | | menus.js:35891 | None | none | MISSING | 1 | draw cap with quality, T2 |
| TEC-5.10 | "Hide my attacks" and own-FX opacity settings for FPS and clarity | | menus.js:35891; main.js:33736 | None | none | MISSING | 1 | T6 |
| TEC-5.11 | A stand-in while a sheet loads: a 16x16 ASCII-grid ball painted into a canvas, bobbing | | sprites.js:3897-3900, 4062-4078 | Snacks need no load; the hero sheet has no stand-in | gfx3d.js:40 | PARTIAL | 1 | code-drawn hero stand-in, T7 |
| TEC-5.12 | The foot measured from the pixels at load; per-frame lunge offsets for attack and hurt | | sprites.js:3829-3875 | Hero feet fixed by the packer; Imp foot computed from the camera tilt | models3d.js:1580; tools/art/pl3d | MATCH | 0 | keep |

## TEC-6 The frame loop and time
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-6.01 | RAF dt clamped to 0.1 s; sim dt clamped to 1/20 s | | main.js:48010-48011, 36081 | dt = min(0.05, ...) | main3d.js:106 | MATCH | 0 | keep |
| TEC-6.02 | Hit-stop as a x0.08 time scale (sparks and numbers keep drifting); max, not sum | ★ | main.js:34058, 36080-36081 | A full freeze (`live = false`) while hitStop > 0; the intro uses x0.3 | run3d.js:3259, 3264 | PARTIAL | 1 | slow-mo hit-stop, T3 |
| TEC-6.03 | Death slow motion (x0.25-0.35) and game-clock `later` timers | | main.js:34927-34968 | `run.later` game-clock beats, slowT x0.3, evolveMoment slow-mo | run3d.js:3252-3259 | MATCH | 0 | keep |
| TEC-6.04 | Frozen states (evolving, cinematic, capturing) stop the sim but the VFX still get real dt | | main.js:36083-36084, 36125 | Hit-stop freezes the glow and everything else too | run3d.js:3264 | PARTIAL | 1 | step fx in hit-stop, T3 |
| TEC-6.05 | Frame exception guard: try/catch per frame, a log every 60th; 60 straight failures end the run and save, 180 go to the menu | | main.js:48014-48031 | No try/catch in the render loop; Babylon re-queues the next frame only after `_processFrame` returns, so one throw freezes the game | main3d.js:105-123; vendor/babylon.js `_renderLoop` | MISSING | 3 | guard the loop, F |
| TEC-6.06 | Per-phase profiler laps (pre / rest / world / vfx / hud / post), EMA 0.05, sim vs draw split | | main.js:36142-36145, 48018-48020 | None in the game; tools/perf3d.js wraps phases offline | tools/perf3d.js | PARTIAL | 1 | dev laps behind ?dev=1, T2 |
| TEC-6.07 | A hidden-tab Worker tick (50 ms) keeps co-op / versus simulating | | main.js:48107-48124; clock.js | Pause on hide | main3d.js:99-102 | N/A (no online play) | 0 | keep |
| TEC-6.08 | On hide: snapshot, autosave, texture trim; also on the page 'freeze' event | | main.js:48125-48127 | Pause only | main3d.js:99-102 | PARTIAL | 1 | see TEC-15.03, T6 |
| TEC-6.09 | Input endFrame clears per-frame input and releases stuck keys when OS repeat stops | | main.js:1230-1235 | blur clears keys; touch-stick watchdog re-attaches or drops the stick | engine3d.js:27, 77-121 | MATCH | 0 | keep |

## TEC-7 Data-oriented storage, pools, grids and amortisation
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-7.01 | Enemy store: 84 typed arrays x 4,090 slots, a flags bitfield, a free list | ★ | enemies.js:13760, 13804-13880 | An array of objects (~25 fields, more added later), swap-remove | run3d.js:559-589 | PARTIAL | 2 | typed store, T2 |
| TEC-7.02 | Stable handles: slot x 4096 + gen & 4095, so a stale reference never hits a reused slot | | enemies.js:13850; moves.js:6985 | Object references plus a `dead` flag | run3d.js:590-592 | PARTIAL | 1 | with the store, T2 |
| TEC-7.03 | Counting-sort grid: counts → prefix starts → items, flat pos + radius arrays, 3 u cells | ★ | enemies.js:13203-13233 | A new `{}` with a new array per cell every frame; 96 px (3 u) cells | run3d.js:671-682 | PARTIAL | 2 | typed counting sort, T2 |
| TEC-7.04 | Closure-free separation: exact box of r·2+1, inline sums, scanned count kept | | enemies.js:13234-13266 | `near()` pads +64 px and calls a fresh closure per snack: 3.76 ms and 342 KB a frame when packed | run3d.js:683-691; perf_combat.md §2 | PARTIAL | 3 | inline + exact radius, T2 |
| TEC-7.05 | Half the crowd separates per frame (odd / even), dense ones less often | | enemies.js:13899 | Every snack, every frame | run3d.js:3990-3998 | MISSING | 2 | T2 |
| TEC-7.06 | Distance bands: under 14 u every frame, 14-24 u every 2nd, over 24 u every 3rd; staggered; banked dt forced at 0.08 s | ★ | enemies.js:13796, 13919-13945 | Every snack gets the full update every frame | run3d.js:3935-3998 | MISSING | 3 | update bands, T2 |
| TEC-7.07 | A stripped "horde" step for fodder bodies | | enemies.js:13946-13948 | None (`rollStep` is close) | run3d.js rollStep | MISSING | 2 | fodder tier, T2 |
| TEC-7.08 | Queries fill a reused result array (no callback) | | enemies.js:13268-13283 | `near(x, y, r, fn)` callbacks everywhere | run3d.js:683 | PARTIAL | 2 | `gather()` into scratch, T2 |
| TEC-7.09 | Crowd governor: live cap 500 / 650 / 800 by quality, floor 500; every 2 s under 45 fps with the crowd at 85% → cap x0.85; 3 good windows → +50 | ★ | main.js:33495-33505, 36146-36156 | A hard cap of 300 (360 in the final swarm); nothing adapts the crowd | run3d.js:2435 | MISSING | 2 | wanted vs live + governor, T2 |
| TEC-7.10 | Up to 1,400 bodies solo (800 co-op) | | main.js:33493, 33736 | 300, and packs leak to 331 | run3d.js:2435, 578-581 | PARTIAL | 2 | T2 |
| TEC-7.11 | Pickups in a typed store; same-cell merge (3.5 u cells) when over budget | | main.js:9254-9316, 9455-9457 | Objects; merge into the oldest gem at 420 (VS rule) | run3d.js:1529-1539 | PARTIAL | 1 | T2 |
| TEC-7.12 | About zero garbage in the hot loop | | enemies.js:13804; sprites.js:3825 | 406-777 KB a frame, GC 5-6% | perf_combat.md §3 | PARTIAL | 3 | R1 garbage pass, T2 |
| TEC-7.13 | Shot pool: 3,000 typed slots, 35% per weapon, 160 hits a frame from a rotating start | | perf_combat.md row 12 (study) | An object per shot with a `hits:{}` dictionary | run3d.js:770-776 | PARTIAL | 1 | shot pool, T3 |
| TEC-7.14 | Scratch objects reused in render code (frustum, sphere, matrices) | | main.js:1317; sprites.js:4040 | Scratch in `Inst.add`, but fresh literals per draw (`[sxz, sy, sxz]`, tints) | models3d.js:154; run3d.js:3618, 3627 | PARTIAL | 1 | module scratch, T2 |
| TEC-7.15 | NaN repair per enemy: a non-finite position respawns near the player, velocities zeroed | | enemies.js:13952 | None (no `isFinite` anywhere in src3d) | none | MISSING | 1 | guard, F |

## TEC-8 Particles and text
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-8.01 | Particle pools as struct-of-arrays Float32: additive 12,000, normal 5,000, ground 1,500, ground-normal 800, plus beams and rings | ★ | enemies.js:4174-4182, 4580 | Glow: 1,400 Babylon `Sprite` objects plus a list of objects; one thin-instanced beam set | fx3d.js:43-50, 63-80, 100-104 | PARTIAL | 2 | typed glow ring, T3 |
| TEC-8.02 | Self-thinning: past 80% of the cap (or density < 1) spawns are dropped at random; 'keep' is exempt | | enemies.js:4218 | `live` past 300 drops the oldest with `Array.shift` | fx3d.js:102 | PARTIAL | 1 | T3 |
| TEC-8.03 | Spawn rejects a non-finite position, life ≤ 0, and 'still' frames | | enemies.js:4215-4217 | None | fx3d.js:85-104 | MISSING | 1 | guard, F |
| TEC-8.04 | A code-painted VFX atlas, 512 x 2816 (8 x 44 cells of 64 px) | | enemies.js:3624-3640 | A code-painted glow sheet of 4 cells (dot, ring, star, pillar) | fx3d.js:11-40 | PARTIAL | 1 | more shapes, T3 |
| TEC-8.05 | Particle density 1 / 0.8 / 0.5 by quality, x0.7 saver, x the fxAmount slider | | main.js:33736 | None | none | MISSING | 1 | T6 |
| TEC-8.06 | GPU particles: instanced quads, rotation and size in the vertex shader | | enemies.js:4183-4200 | SpriteManager rebuilds vertices on the CPU each frame (up to 589 sprites) | fx3d.js:44; perf_combat.md | PARTIAL | 1 | thin-instanced quads, T3 |
| TEC-8.07 | Damage numbers: an instanced glyph atlas (21 glyphs at 64 px, outlined), 3,000 slots, 400 shown, depth test off | ★ | enemies.js:4450-4470 | 36 DOM divs, first free wins; 67-77% dropped; layout thrash 0.65-0.78 ms | hud3d.js:33; perf_combat.md §5 | PARTIAL | 3 | pixel-digit batch, T3 |
| TEC-8.08 | Reduce flashes: flash size x0.45, life x0.6 | | enemies.js:4625-4636; main.js:1686-1690 | None | none | MISSING | 1 | T6 |

## TEC-9 Texture memory and GPU resources
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-9.01 | An LRU of creature sheets: 150 MB phone / 440 MB desktop; trims sheets unused for 15 s to 85%, checked every 4 s; the run's species pinned; pause time does not age them | | sprites.js:3982-4040 | No budget; fixed pools (25 ground textures, 3 hero sheets, the Imp RTTs) | city3d.js:296-311; models3d.js:1551 | PARTIAL | 1 | budget only if packs stream, T7 |
| TEC-9.02 | Preload stops at 120 / 320 MB, counting 8 MB for any sheet not yet decoded | | sprites.js:4014-4025 | Nothing large streams | none | N/A (no streamed sheets) | 0 | keep |
| TEC-9.03 | Trim on hide (60 / 200 MB) and on context loss | | main.js:48126, 48995 | None | none | MISSING | 1 | T7 |
| TEC-9.04 | Ground from 128 px tiling textures plus a shader | | assets.md §2.3 | 25 baked chunk textures of 1024² on HD (512² otherwise): ~133 MB GPU with mips on HD, ~33 MB on MEDIUM | city3d.js:9, 293-316 | PARTIAL | 2 | 1x bake on phones / tiling shader, T1 |
| TEC-9.05 | Dispose frees texture, material and geometry, and cancels a pending load | | sprites.js:3946-3949 | Chunk roofs / walls disposed on streaming; Imp source + camera disposed after the bake | city3d.js:351-367; models3d.js:1563-1568 | MATCH | 0 | keep |
| TEC-9.06 | Context restore rebuilds the composer and marks every texture and material dirty | | main.js:1783-1803, 1358-1362 | Babylon restores its own resources; DynamicTexture pictures (ground, Imp, mech faces) are not repainted | engine3d.js:179 | PARTIAL | 1 | repaint on restore, F |
| TEC-9.07 | Indexed-colour sheets (~30 KB a species) | | assets.md §2.4 | RGBA hero sheets, 0.8-1.1 MB at 79-134 colours | assets/art3d/*.png | PARTIAL | 1 | quantize in pack3d.py, T7 |

## TEC-10 Code architecture
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-10.01 | TypeScript in folders: game/, render/, world/ (one file per map), meta/, ui/, core/ | | sprites.js:2806, 2833; index.html comments | ES5 plain scripts, `window.PC` / `PC3`; 25 src3d files | play3d.html:532-575 | DIFFERENT (R3) | 0 | keep |
| TEC-10.02 | ES modules + Vite: 101 JS chunks; each mode and each language its own chunk | | build assets/ (101 .js) | 37 scripts written in by `document.write` at boot | play3d.html:532-575 | DIFFERENT (R3) | 1 | ES5 lazy stage packs, T7 |
| TEC-10.03 | Data in JSON catalogs (species, moves, learnsets, sprite frame tables) plus code tables | | assets.js:96-104 | Content in data.js; every knob in tuning.js with its VS reference; stage recipes in stages3d.js | src/snack/tuning.js; stages3d.js | MATCH | 0 | keep |
| TEC-10.04 | Per-map special cases inline (`map === 'canela' ? ...`) and per-map sky code spliced into one shader | | main.js:1601-1604 | Map-kit recipes with hooks (slowAt, hurtAt, hExtra, borderPaint) | mapkit3d.js; jungle3d.js | MATCH | 0 | keep (ours cleaner) |
| TEC-10.05 | Comments are prose: why a number, what it was, which report it fixes | | main.js:1243-1257; index.html | Version-tagged comments quoting Mark | engine3d.js:160-162; models3d.js:28-35 | MATCH | 0 | keep |
| TEC-10.06 | Classes with defined fields; mangled private methods (`$xxxx`) | | main.js:1293-1320 | Prototype functions on PC3 objects | run3d.js:3258 | DIFFERENT (R3) | 0 | keep |
| TEC-10.07 | A seeded RNG class with a scoped Math.random override; FNV-1a hashing | | rng.js:5-61; integrity.js `_` | Math.random in runs (88 calls in run3d); sin-hash for maps; a seeded LCG for the sound bank | run3d.js:203; sfx3d.js:733 | PARTIAL | 1 | seeded runs (dailies, replays), PB6 |
| TEC-10.08 | Shared math helpers: clamp, lerp, smoothstep, damp (1 - e^-rt), time formats | | math.js:1-25 | Inline Math.min / max in each file | run3d.js passim | PARTIAL | 0 | keep |

## TEC-11 The asset pipeline and texel density
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-11.01 | One texel density, about 13.5 texels per unit, for every family | ★ | assets.md §5; PB_CRITIQUE §4.1 | Hero 72, ground 32 (64 baked), walls 16 x 18, models 16, painted snacks 22, Imp 18-232 (every picture 256 px) | models3d.js:35, 1550; city3d.js:293-294 | PARTIAL | 3 | one density of 32 + suite test, T1 |
| TEC-11.02 | Props from scripted Blender kits: one exporter, median 872 triangles, 128 px textures | | assets.md §2.2 | Code-built Soup primitives; mechs as shapes on shapes | models3d.js:28-110; mech3d.js | DIFFERENT (A1) | 0 | keep |
| TEC-11.03 | Env pack per map: a prop atlas with 18 fixed slots, 3 tiling textures, 2 panorama strips | | assets.md §2.3; enemies.js:5385-5391 | Stage recipes with free prop lists | stages3d.js; jungle3d.js | PARTIAL | 2 | prop-slot schema, T7 |
| TEC-11.04 | A procedural tiling-texture generator, 10-35 colours per texture, a palette per map | | assets.md §2.3 | Code-painted ground, grain tile and mech painter; no fixed palette | models3d.js:221-249; world.js painters | PARTIAL | 1 | per-stage palette, T7 |
| TEC-11.05 | AI-generated props, icons, banners and music | | assets.md §2.1 | PixelLab heroes from Mark's concepts; code models; synthesized sounds | PIXELLAB.md; sfx3d.js | DIFFERENT (H2, R5) | 0 | keep |
| TEC-11.06 | Community sheets repacked to indexed PNG plus one frame table (1,025 entries, durations in 1/60 s ticks) | | assets.md §2.4; sprites.js:3905-3910 | Hero sheets packed by our own scripts plus manifest3d | tools/art/pl3d; assets/art3d/manifest3d.js | MATCH | 0 | keep |
| TEC-11.07 | Two panorama strips per map on cylinders (r 480 / 455), repeated 3-5 times, square pixels | | assets.md §2.3 | None | none | MISSING | 2 | horizon rings, T1 |
| TEC-11.08 | Map cards are in-engine screenshots (640 x 320) | | assets.md §2.5 | None | none | MISSING | 0 | dev capture hook, T7 |
| TEC-11.09 | Few big atlases (VFX, glyphs, prop atlas per map), so few textures and few draws | | enemies.js:3624, 4450, 5402 | A texture per Imp key, per mech face, per ground chunk | models3d.js:1551; mech3d.js:308; city3d.js:316 | PARTIAL | 1 | atlas Imp pictures, T7 |
| TEC-11.10 | Provenance: a licence table on the legal page plus a per-species artist list | | assets.md §2.1 | CREDITS.txt prose; no machine list of sources | CREDITS.txt | PARTIAL | 1 | manifest with sources, T7 |

## TEC-12 Loading, caching and boot
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-12.01 | A tiny boot: 15 KB page, 14 KB entry, ~20 KB of helpers; the core arrives as lazy chunks | | index.html; assets.md §1 | ~8.4 MB of script before the menu: Babylon 6.79 MB, glTF loader 0.22 MB, our ~1.6 MB | play3d.html:532-575 | DIFFERENT (P1) | 1 | T7 |
| TEC-12.02 | Load only what a mode needs (Versus, Boss Rush, languages are their own chunks) | | assets.md §1 | The glTF loader (224 KB, `?hero3d=1` only) and skin3d.js (222 KB, setting OFF) load on every boot; every stage builder too | play3d.html:535-537; main3d.js:17 | PARTIAL | 1 | load on demand, T7 |
| TEC-12.03 | Lazy per-map packs (atlas, textures, GLBs, panoramas) when the map starts | | assets.md §1 | Stages are code; ground painted at run time | district3d.js; city3d.js | PARTIAL | 0 | T7 |
| TEC-12.04 | Per-family cache tokens (~95 folders) through one URL helper | | assets.js:1-104 | Every URL busted by `?v=PC_BUILD` | gfx3d.js:8; models3d.js:1503; play3d.html:574 | PARTIAL | 1 | `PC3.asset()` helper, T7 |
| TEC-12.05 | Content-hashed chunk names | | build assets/*-mx9dj4qd.js | A `?v=` query per build | play3d.html:574 | MATCH | 0 | keep |
| TEC-12.06 | Retries everywhere: backoff from 1.5 s doubling to a 30 s cap; `<img>` errors retried 5 times with `&r=n`; JSON 12 tries, GLB 11; a "retry all now" hook | | gfx.js:1-104; models_2.js:101-120 | No retries; file music falls back to the synth | src/systems/audio.js:289 | PARTIAL | 1 | retry registry, T7 |
| TEC-12.07 | Boot recovery inline script: catches module / preload / style errors, refetches with cache reload, one auto reload per build, a localised Retry card, a 45 s stall timeout | | index.html:5-96 | None: a failed script leaves "BOOTING..." forever | play3d.html:508 | MISSING | 2 | inline recovery card, T7 |
| TEC-12.08 | Loader progress bar, "slow connection, still trying" line, Retry on data failure | | main.js:48050-48073 | A static boot card | play3d.html:508 | MISSING | 1 | progress per script, T7 |
| TEC-12.09 | New-version check: polls version.json, shows an update bar only at the menu, after a random 0-10 min delay; disposes the renderer before reloading | | menus.js:10455-10520 | version.json at boot, one auto reload per build (sessionStorage guard) | play3d.html:513-529 | PARTIAL | 0 | add a menu poll, T6 |
| TEC-12.10 | Fonts split into unicode-range subsets | | css_fonts.css | Our pixel font is drawn into canvases | ui3d.js | N/A (one language, own font) | 0 | keep |
| TEC-12.11 | At run start only the player's species blocks; the rest preload; an overlay counts what is missing | | main.js:33763 | Nothing to fetch at run start; the drop-in covers the stage build | run3d.js:2662-2751 | MATCH | 0 | keep |
| TEC-12.12 | CSP meta, noscript text, theme set before first paint | | index.html:96-120, 186 | noscript only | play3d.html:507 | PARTIAL | 0 | keep |

## TEC-13 Localisation and number formatting
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-13.01 | 11 languages, picked from saved / URL / browser (zh-TW detected) | | i18n.js:1-85 | English only | front3d.js | MISSING | 1 | only if itch audience asks, PB7 |
| TEC-13.02 | Source-text keys (Spanish) with {var} templates and a reverse lookup for composed strings | | i18n.js:86-115 | Strings inline in code | hud3d.js; front3d.js | MISSING | 0 | PB7 |
| TEC-13.03 | ~2 MB per language, loaded on demand; data names a separate small set | | assets.md §3 | n/a | none | N/A (one language) | 0 | keep |
| TEC-13.04 | Number formats: k / M / B / T / Q, CJK units, ∞-safe, clamped at 1e12 | | math.js:26-94; main.js:33506 | Plain integers | hud3d.js | MISSING | 0 | k/M for big hits, T6 |

## TEC-14 GPU and WebGL robustness
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-14.01 | Context lost: pause, snapshot the run, an overlay with "Reload" or "Continue without picture", trim textures | | main.js:1356-1362, 48987-49020 | Babylon restores silently; no pause or message | engine3d.js:179 | PARTIAL | 1 | pause + card, F |
| TEC-14.02 | Black-frame watchdog: readPixels at 9 points every 90 frames (30 when black); 4 stages: no bloom + byte buffers → direct render → lose / restore context → give up | | main.js:1830-1871 | None | none | MISSING | 1 | with the T1 post chain |
| TEC-14.03 | Framebuffer probe at frames 3 and 45; half → byte fallback; direct render remembered 7 days (`pb-safegl`, `?safegl`) | | main.js:1345-1349, 1806-1828 | No composer yet | none | N/A (nothing to probe) | 0 | with T1 |
| TEC-14.04 | Shader errors logged with the shader name and uniform / sampler counts | | main.js:1327-1340 | Babylon console logs only | none | PARTIAL | 0 | keep |
| TEC-14.05 | Software GPU detected (SwiftShader, llvmpipe...): drops to Low once, shows a card on turning on hardware acceleration | | main.js:1350, 1874; menus.js:10529-10545 | None: SwiftShader runs at HD | none | MISSING | 1 | detect + RETRO, T6 |
| TEC-14.06 | GPU string with limits and half-float support kept for reports | | main.js:1343-1345, 1858 | None | none | MISSING | 0 | in an error ring, T7 |
| TEC-14.07 | Camera sanitiser: NaN pose → last good pose; FOV clamped 5-150; aspect fixed; uTime reset | | main.js:1764-1767 | None | engine3d.js:281-313 | MISSING | 1 | guard, F |

## TEC-15 Runtime and lifecycle robustness
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-15.01 | Every storage access in try/catch | | errors.js:2-9; i18n.js l(); main.js:48651-48658 | The same rule; records migrate old shapes on load | engine3d.js:247-261; front3d.js:26-40; main3d.js:47, 60 | MATCH | 0 | keep |
| TEC-15.02 | Error ring: last 8, last 3 kept 30 min, de-duplicated, extension noise filtered; window error + unhandledrejection | | errors.js:1-44 | None (no window error handler) | play3d.html | MISSING | 1 | ring + dev panel, T7 |
| TEC-15.03 | Run snapshot on pagehide / freeze / hide; "we recovered your last run" on return | | main.js:48125-48143 | A run is lost on reload; records saved at the end only | front3d.js:24-67 | MISSING | 1 | snapshot + resume, T6 |
| TEC-15.04 | beforeunload guard during a run | | main.js:48151-48154 | None | none | MISSING | 1 | F |
| TEC-15.05 | Android back trap: pushState + popstate pauses the run | | main.js:48131-48135, 48669-48676 | None | none | MISSING | 1 | F |
| TEC-15.06 | Audio watchdog: a stalled clock (no progress in 2 s) rebuilds the graph; wake on any input; rebuild on devicechange; iOS audioSession type | | dom.js:150-230 | Resume on unlock; suspend when hidden | src/systems/audio.js:249, 318 | PARTIAL | 1 | stall check, T6 |
| TEC-15.07 | Voice caps: 26 on touch, 56 on desktop | | dom.js:142, 150-165 | A per-key gap (0.12 s default) plus a limiter | sfx3d.js:740, 863-864 | PARTIAL | 1 | global voice cap, T6 |
| TEC-15.08 | Music: Ogg → MP3 → a procedural sequencer after retries | | assets.md §2.6 | 3D score is a synth (0 bytes); file music falls to the synth on error | sound3d.js; src/systems/audio.js:289 | MATCH | 0 | keep |
| TEC-15.09 | An integrity bitmask (patched Math / Date / performance, getters, webdriver, synthetic input, wrappers) for ranked runs | | integrity.js:1-130 | None | none | N/A (no leaderboards or ranked play in a kids' offline game) | 0 | keep |
| TEC-15.10 | Overflow and NaN guards on stats, atmosphere and audio (clamp 1e12, isFinite) | | main.js:33506, 1724-1728; dom.js:166 | No isFinite checks anywhere in src3d | none | MISSING | 1 | guards, F |

## TEC-16 Diagnostics, testing and tooling
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-16.01 | A player FPS counter setting ("fps · enemies") | | main.js:42811; buildplan.js:12202 | Dev-only overlay | main3d.js:125-135 | PARTIAL | 0 | settings toggle, T6 |
| TEC-16.02 | Pause probe: perf before vs after a pause, the 5 most-changed phases, bodies, shots, particles, res, cap | | main.js:49067-49090 | None in game; tools/perf3d.js offline | tools/perf3d.js | PARTIAL | 0 | keep |
| TEC-16.03 | An in-game bug reporter with "attach technical data" (browser, version, run, FPS, errors) | | menus.js:10382 | Mark reports in chat | none | MISSING | 0 | PB7 |
| TEC-16.04 | Test hooks such as `window.__dynFps` | | main.js:49116 | `?dev=1` devWarp, botStick and compare switches | main3d.js:125-131; engine3d.js:131 | MATCH | 0 | keep |
| TEC-16.05 | Quality comes from player reports (30,000+), 3-5 hotfixes a day | | assets.md §4 | A 139-test Playwright suite, bots and Mark's playtests | tests/snack3d_acceptance.js | DIFFERENT (R1) | 0 | keep |
| TEC-16.06 | Perf measured live by laps | | main.js:36142 | perf3d.js: CDP CPU + allocation profiles, 4x throttle, draw calls | tools/perf3d.js; perf_combat.md | MATCH | 0 | keep |

## TEC-17 Build and release
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| TEC-17.01 | Vite build: hashes, modulepreload, generated SEO / hreflang meta | | index.html:180-195 | No bundler; build_itch.sh zips the page, src, vendor and assets | tools/build_itch.sh | DIFFERENT (R3) | 0 | keep |
| TEC-17.02 | A build id in a meta tag and in assets.js (build mx9dj4qd, v0.11.5) | | assets.js:1-2; index.html:4 | PC_BUILD in three places in lockstep; the build script refuses a mismatch | play3d.html:512; tools/build_itch.sh:12-24 | MATCH | 0 | keep |
| TEC-17.03 | Cadence: 96 releases in 41 days, seasons about every 2 weeks | | assets.md §4 | ~95 versions (v0.82.0-v0.99.64) from 30 Nov to 12 Dec | git log | MATCH | 0 | keep |
| TEC-17.04 | A player-facing changelog (96 entries) | | maint.js:573 | HANDOVER.md (dev-facing only) | HANDOVER.md | PARTIAL | 0 | "what's new" card, T6 |
| TEC-17.05 | A desktop wrapper app (its own UA allowed by integrity) | | desktopapp.js; integrity.js | itch HTML5 zip + the claude.ai page | tools/build_itch.sh | N/A (web only for now) | 0 | keep |

## Ours only
| ID | What we have | Evidence | Keep / note |
|---|---|---|---|
| TEC-O.01 | Code-made models: snacks, props, bosses are recipes, zero download, diffable | models3d.js:28-110 | Keep; add the T1 normaliser on top |
| TEC-O.02 | Impostor bake at load: a model rendered once into an RTT from the play camera's tilt, exact foot drop, tight framing | models3d.js:1544-1593 | Keep; give the RTT mips and one density |
| TEC-O.03 | The layered pixel painter (base, grain, banded light, AO between shapes, bevel on true polygon edges, glow map) | mech3d.js:16, 163, 308-314 | Keep; it is their procedural textures taken further |
| TEC-O.04 | A pre-rendered sound bank (64 layered sounds, OfflineAudioContext, one pass) | sfx3d.js:1-13, 753 | Keep; cheaper on phones than live synthesis |
| TEC-O.05 | Static thin-instance sets re-culled only when the camera moves (cullStatic) | models3d.js:117-136, 186-205 | Keep (P2: "INSANELY smoother") |
| TEC-O.06 | THE suite: 139 Playwright tests (every weapon, evolution, stage, boss, the touch stick, page errors) | tests/snack3d_acceptance.js | Keep; add a perf-budget test (R1 in perf_combat) |
| TEC-O.07 | Measuring bots and audits: bot3d, perf3d (CDP + throttle), snack_bot, story_bot, collision_audit, map_atlas | tools/ | Keep |
| TEC-O.08 | Self-healing stale page: version.json fetched no-store, one reload per build | play3d.html:513-529 | Keep |
| TEC-O.09 | Lockstep version check in the build script | tools/build_itch.sh:12-24 | Keep |
| TEC-O.10 | One knob file with the VS reference next to each value | src/snack/tuning.js | Keep |
| TEC-O.11 | A/B compare switches (`?grain=0`, `?flat=0`, `?cull=0`, `?autores=0`, `?paint=0`, `?night=1`) | engine3d.js:166; models3d.js:35, 1523 | Keep (R4) |
| TEC-O.12 | Touch-stick watchdog: re-attach a cancelled stick, drop it when no finger is down, re-anchor after a window | engine3d.js:77-128 | Keep |
| TEC-O.13 | Ground chunk pool: 25 fixed slots repainted as you move, one bake step a frame | city3d.js:296-330 | Keep; halve the HD bake on phones |
| TEC-O.14 | DECISIONS.md and HANDOVER.md: every signed-off choice recorded | docs/DECISIONS.md | Keep |

## Summary
- **Markers: 154** across 17 sub-areas, plus 14 ours-only.
  - MATCH 31
  - PARTIAL 62
  - MISSING 43
  - DIFFERENT 10
  - N/A 8
- **★ core essentials (15):**
  - TEC-1.07 dynamic resolution: MATCH
  - TEC-2.01 finishing pass: MISSING
  - TEC-2.02 depth outline: MISSING
  - TEC-3.01 toon ramp normaliser: MISSING
  - TEC-3.02 hull outline: MISSING
  - TEC-4.01 pixel sky dome: MISSING
  - TEC-5.01 one draw per crowd sheet: DIFFERENT (A1)
  - TEC-6.02 hit-stop as time scale: PARTIAL
  - TEC-7.01 typed enemy store: PARTIAL
  - TEC-7.03 counting-sort grid: PARTIAL
  - TEC-7.06 distance update bands: MISSING
  - TEC-7.09 crowd governor: MISSING
  - TEC-8.01 typed particle pools: PARTIAL
  - TEC-8.07 glyph damage numbers: PARTIAL
  - TEC-11.01 one texel density: PARTIAL
- **Top 10 gaps, ordered by impact on feel:**
  1. TEC-2.01 / 2.02: no finishing pass and no outline, so the picture never unifies.
  2. TEC-11.01: five texel densities in one frame (16 to 232 per unit).
  3. TEC-7.06 / 7.04 / 7.12: every snack updated fully every frame, closure separation and 0.4-0.8 MB of garbage a frame cause the frame drops Mark rejects (P1).
  4. TEC-8.07: 67-77% of damage numbers are dropped, and the DOM layout thrash costs ~0.7 ms.
  5. TEC-4.01 / 11.07 / 1.16: a flat clear colour, no horizon art, far plane at 60.
  6. TEC-3.01 / 3.02 / 3.10: smooth Lambert, no hull, no sway; props look pasted, not alive.
  7. TEC-6.05: one thrown error freezes the game forever (no frame guard).
  8. TEC-7.09 / 1.10: no crowd governor; presets do not touch the crowd or the effects.
  9. TEC-6.02 / 6.04: hit-stop is a full freeze, so sparks and numbers stop.
  10. TEC-9.04: the HD ground bake holds ~133 MB of GPU memory, a risk on phones.
- **Our 5 biggest strengths here:**
  1. PC3.Cull with re-filtered static sets: as good as theirs.
  2. Dynamic resolution already shipped and tuned.
  3. Code-made assets, the impostor bake and the layered pixel painter: zero downloads and fully diffable.
  4. A 139-test suite plus bots and perf / collision tooling. PokéBonk shows none of this and leans on player reports.
  5. Release safety: lockstep versions, a self-healing stale-page reload, and storage always in try/catch.
