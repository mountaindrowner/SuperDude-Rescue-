# PokéBonk study: enemies, crowds, performance, sprite look

Area: how PokéBonk spawns and draws hundreds of enemies without lag, and why its 2D
sprites read as "HD" in a 3D world. All findings are in my own words; identifiers and
file:line are pointers into the prettified bundles in `pbsrc/`. Confidence is high unless
marked (inferred).

Where things live:
- `sprites.js` 2683-4078: the sprite batch renderer (per-sheet instanced quad, shader, loader,
  blob shadows, direction picker, texture-memory LRU). Constant `Di = .074`.
- `enemies.js` 13761-14343: the enemy store (`Nl`, struct-of-arrays, 4090 slots), spatial grid
  (`Ls`), per-frame update, LOD, separation, render, horde mode.
- `boss.js` 22122-22772: the spawn director (`Ts`): credits, cap, cards, timeline events.
- `rules.js` 8732-8990: the difficulty curves (income, HP, damage, tier tables, final swarm).
- `main.js` 1237-1760 (renderer, post FX, dynamic resolution), 33493 (caps), 36138-36157 (FPS-
  adaptive live cap), 48005 (frame loop), 49108 (dynamic-res controller).
- `moves.js` ~95770: the hit function (flash, squash, knockback).
- `machine.js` is NOT engine code. It is the **move-fusion "machine"**: ~213 hand-made
  "signature" fusions of two attacks (key `fu-N`, `moves: [a, b]`, `cast()` with bespoke VFX),
  plus "reaction", "type" and "glitch" fusion kinds. It is their equivalent of weapon
  evolutions. `gfx.js` is image-load retry/backoff bookkeeping; `math.js` is clamp / lerp /
  smoothstep / frame-rate-independent damp / number formatting.

---

## 1. How it works

### 1.1 The enemy store (data-oriented)
Every enemy is an index into ~80 parallel typed arrays sized 4090 (`x, y, z, vx, vz, vy, kx, kz,
hp, maxHp, speed, dmg, radius, scale, hgt, flags, flash, squash, anim, atk, atkAnim, dying,
fx, fz, burn, poison, ... sepX, sepZ, lodDt, gnd, wt`). Spawning pops a slot off a free list (or
bumps `n`); killing pushes it back. No objects per enemy, no allocation in the loop, no GC churn.
Behaviour is a bitmask in `flags` (Elite 1, Alpha 2, Boss 4, Ranged 8, Flying 16, Healer 32,
Shielder 64, Capture 128, Charger 256, Swarm 512, Stampede 1024, Shiny 2048, Totem 4096,
Summoner 8192, Treasure 16384, Horde 8388608, ...). A `gen` counter per slot lets other systems
hold stale-safe handles.

### 1.2 Spatial grid (rebuilt every frame)
`Ls` is a counting-sort uniform grid (cell = 3 world units over an 860-unit square): count per
cell, prefix-sum into `starts`, scatter indices into one packed `items` array, and copy x/z/radius
into packed arrays next to them for cache-friendly scans. Because a row of cells is contiguous,
a box query walks one start..end range per row instead of per cell. Used for separation,
`nearest()` targeting and `within()` area hits. Dying enemies get radius NaN so they drop out of
separation for free.

### 1.3 Per-frame update with distance LOD
For each live enemy (`enemies.js` ~13905):
- **Update LOD**: distance to its target < 14 -> every frame; 14-24 -> every 2nd frame; > 24 ->
  every 3rd frame, staggered by index (`(i + frame) % r`). Skipped frames bank their dt in
  `lodDt`, and a forced update happens once banked dt passes 0.08 s. Bosses/minibosses are exempt.
  The renderer extrapolates skipped enemies by `velocity * lodDt` so motion stays smooth.
- **Separation is amortised**: half the crowd recomputes it per frame (odd/even index), and any
  enemy whose last scan touched >= 120 neighbours ("dense") only every 4th frame. The push is the
  sum of unit vectors weighted by overlap fraction, clamped to length 4, then added to velocity
  x6. The cached result is reused on frames it is not recomputed.
- **Steering**: velocity eases toward `dir * speed` at rate 10/s (less on ice). Knockback lives in
  separate `kx/kz` that decay at exp(-7t). Position = old + (v + k + sep*6) * dt.
- **Terrain**: heightfield lookup; if the ground ahead is > 0.45 above them they auto-hop
  (vy = sqrt(60 * (dh + 0.9)), gravity 30) and squash on landing. Solid boxes resolve per axis
  (try x, else z, else revert). Water slows to 0.6 (x1.2 for water types). Flyers hover 1.1 above
  ground with a sine bob. A hard square clamp keeps everyone on the map.
- **Player contact**: overlap pushes the enemy out by a mass ratio r^2/(r^2+0.6) and accumulates
  the remainder into `player.crowdX/Z`, so a thick swarm physically shoves the player.
- **"Horde" enemies** (flag 8388608) take a stripped path, `hordeStep`: straight seek, no
  separation, no solid-box tests, no status logic, shadows only within 16 units. They have
  0.3x HP, 0.85x size, 1.15x speed, 0.5x damage, 0.4x XP. This is the cheap fodder tier.

### 1.4 Spawn director (`boss.js` Ts)
A **credit economy**, not a fixed spawn timer:
- Income per second = `.7 + .014 T + .5 (T/60)^1.75` (T = stage seconds, plus a per-stage head
  start of 0/75/150 s), x (1 + 0.35 (stage-1)), x difficulty/amount settings. Credits are capped at
  2x income + 10 x weight so they cannot bank a flood.
- Spending: a weighted random "card" (species). Cost = `(1 + baseStatTotal/220) x weight`, so
  stronger species cost more. A new card is drawn roughly every minute (0.8-1.2 min); the newest
  card gets weight 1.4 and older ones decay x0.85, so the mix shifts toward the newest arrival.
  Every third card is a biome "resident"; after 4 min, 40% come from a "late" (evolved) pool.
- **Two caps**. `vCap` (virtual) = `(10 + .65 T + 4.5 (T/60)^2) x (1 + .6 (stage-1)) x tier`
  (about 54 at 1 min, 317 at 5 min, 850 at 10 min in stage 1). `liveCap` = actual entities
  allowed (Low 500 / Medium 650 / High 800, plus an FPS governor, below). When vCap > liveCap,
  `weight = vCap / liveCap` and every spawn carries that weight: HP x weight, XP x weight, counts
  as `weight` toward the mass budget. **One sprite stands in for several enemies.**
- Excess swarm/stampede spawns past the cap are folded into a "carry"; when carry reaches
  max(2, weight) it spawns one heavier enemy, and past cap + 50 it is merged into the last horde
  enemy (its HP, max HP and XP scale up). Difficulty and XP flow survive; entity count does not grow.
- Spawn point: random angle, radius 24-36 from the player (20-32 for waves), 16 attempts,
  rejected if out of bounds / in water / not spawnable; never closer than 14 at map edges.
- Elite chance per spawn: `.012 + .004 x minutes + .03 (stage-1)` + tier bonus; none in the first
  90 s of stage 1.
- **Scripted timeline** per stage (10-minute stages): `special` (role species) at 100/330 s,
  `alpha` (giant 22x HP, 2x size) at 150/330/480, `swarm` or `stampede` at ~200-235, swarm 390,
  stampede 520, `elitewave` (4 + 2 x stage elites) at 270-330 and 450, `totem` 255-290 and 420,
  `summoner` 360, random `event` 130-460. Higher tiers pull events earlier by 15/30 s.
  - Swarm: 40 (early) or 46 + 12 x stage enemies in a full ring at radius 26 +- 2.
  - Stampede: 30 or 34 + 8 x stage in rows of 17 (2.2 apart), from 34 units behind a random
    direction, running straight at 1.9x speed; they die when they leave the map.
  - Flock ("river"): 20 bursts of 3 flyers every 0.25 s crossing the player's path.
  - Rock rain: 14 telegraphed circles, half spawn an enemy on impact.
- **Overtime** after 600 s: the "final swarm" (income x6, ~2 bursts of 6 elites per second,
  spawn ring tightens to 16-24, HP x 6^minutes, damage x 2.5^minutes, speed +8%/min to 1.6x)
  plus an HP drain. It is the "leave now" pressure.
- I found **no far-enemy despawn/recycle**. Maps are bounded squares, enemies chase at 3-6 u/s,
  and the arena keeps everyone within reach (inferred: not needed because of bounded maps).

### 1.5 Stats per enemy (at spawn)
HP `(12 + bst x .055) x hpMult x earlyBoost`, where hpMult = `(1 + .3 m + small m^2 term) x
[1, 5.5, 13, 20][stage]` and earlyBoost slides from 2.4 to 1.35 over the first 8 minutes. Elite x4.5
HP and 1.35 size; alpha x22 / 2.0; totem x30; summoner x14; boss x70 / 2.6. Speed
`min(6.2, 3 + spe/55)` x a slow ramp (max 1.3). Damage `(5 + atk/16 + spa/24) x (1 + .13 m) x
[1, 2, 3.1, 3.4][stage]`. Collision radius comes from the sprite: `bodyWidth x 0.42` clamped
0.45-4; height = measured body height.

### 1.6 Behaviour types (derived from stats, not hand-tagged)
- Ranged (spa > atk x 1.15 and spa >= 60): backs off under 8, strafes 8-13, fires every 3-4.8 s
  within 18 if line of sight is clear (0.4 s attack pose).
- Charger (spe >= 95 and atk >= spa): wind-up (slows to 15%, squash 0.4, dust), then dashes at 2.4x
  along the locked direction, then recovers at 0.6x; cycle 2.5-4.5 s.
- Flying: hover + bob. Healer / Shielder: support pulse every 4.5 s. Capture targets and
  "treasure" flee / zig-zag. A handful of species get bespoke roles (burrow, glide, roll, spite).
- CC fairness: after 2-3 s of continuous freeze/sleep/stun an enemy breaks free and gets 2-5 s
  CC immunity.
- Knockback per hit: impulse `knock (1.5 default) x 4 x resist` (normal 1, elite 0.6, alpha/totem
  0.2, boss 0.05), at most once per 0.6 s per enemy, knock speed capped at 2 x max(3, speed).

### 1.7 Drawing (`sprites.js` ga / ya / va)
- **One InstancedMesh per sprite sheet (= per species)**. A 1x1 plane, origin at bottom centre,
  frustumCulled off; each instance has six attributes: `iPos` (vec3), `iSize` (vec2 world size),
  `iUV` (vec4 frame rect in the sheet), `iFx` (hit-flash-to-white, dissolve, outline code,
  squash), `iTint` (rgb multiplier + strength), `iLook` (cosmetic style). Buffers start at 64 and
  double; each frame only the used range is uploaded (`addUpdateRange(0, count * n)`).
  **Draw calls = number of species on screen + 1 shadow call.** The director's card system keeps
  that to roughly 3-12 species, so a crowd of 800 costs about a dozen draws.
- **CPU culling**: before pushing, a sphere test (radius 3 + 4 x scale) against the camera
  frustum. Optional "enemy view" setting draws only the nearest 120 within 18 u, nearest 300
  within 30 u (found with a 64-bucket distance histogram), or shadows only.
- **Billboard in the vertex shader**: right = camera right; up = mix(world up, camera up, 0.35)
  ("lean"), so sprites stay mostly upright but tilt 35% toward a high camera instead of looking
  paper-thin. The vertex is nudged toward the camera in view space by `0.25 + 0.05 x height` so
  feet do not clip into slopes. Squash: width x (1 + 0.35 s), height x (1 - 0.3 s).
- **Opaque + alpha test, no blending**: fragment discards alpha < 0.5, depth write on. So no
  sorting is ever needed and hundreds overlap correctly through the depth buffer.
- **Blob shadows**: a second single InstancedMesh (cap 4096) of flat quads, vec4 per instance
  (x, y, z, size), ellipse 0.6 deep, radial smoothstep alpha 0.38 in dark navy, depth write off,
  drawn just before sprites. Size = radius x 2.4.
- **Hit flash**: on hit `flash = 1` (decays 6/s) and `squash = 0.6` (decays exp(-10t)). The flash
  is a tint toward warm red (1.5, .45, .4) at 75% strength, not white. White flash is used only
  at death.
- **Death**: `dying = 0.35 s`; the sprite switches to the hurt pose and the shader **pixel-
  dissolves** it: per-texel hash < progress -> discard; a thin band just above the threshold
  draws in hot white-yellow at 2.2x (HDR), which the bloom turns into glowing embers.
- **Outlines in-shader**: elites/alphas/shinies get a 1-texel outline drawn in the transparent
  padding around the frame: a transparent texel with an opaque 4-neighbour draws the outline
  colour (gold elite, red alpha/boss, cyan capture, rainbow shiny), pulsing. Fragment sampling is
  clamped to the frame rect so neighbours never bleed.
- **Status tints** are per-instance rgb + weight (frozen blue, burn orange flicker, poison purple,
  paralysis random flicker, wet, curse...). Bottom of every sprite is darkened 0.82 -> 1.05 by
  height for grounding. Scene fog is applied in the sprite shader.
- **Loading**: sheets stream in lazily (max 4 concurrent, retry with backoff, 12 s / 45 s
  timeouts). Until ready, an enemy is drawn as a bobbing 16x16 Poké Ball stand-in. Texture memory
  is LRU-trimmed every 4 s to 440 MB desktop / 150 MB touch (sheets idle for 15 s and not alive).

### 1.8 Animation
- Sheets come with per-animation metadata (`data/sprites.json`): `{y, fw, fh, n, rows, d[]}` per
  anim: walk, idle, attack, hurt, faint, charge. `rows = 8` directions; `d` = per-frame
  durations in 1/60 s ticks (e.g. walk `[8, 10, 8, 10]`, attack `[2, 4, 1, 1, 1, 2, 2, 2, 2, 4]`).
  Frame sizes differ per anim (walk 32x40, attack 80x80 for the same creature).
- Looping anims: phase (seconds) -> ticks -> walk the duration list to the frame. Walk phase
  advances at `dt x (0.6 + speed/4)` so faster creatures step faster, and starts at a random
  0-5 s so the crowd is never in lock-step.
- One-shots (attack 0.4 s, hurt) use normalised 0..1 progress mapped across the total ticks.
- Idle when frozen/asleep, attack while `atkAnim > 0`, hurt while dying.
- **Direction**: facing (smoothed velocity, or toward the player for ranged) projected onto the
  camera's flattened right/forward axes, atan2, rounded to 45-degree sectors -> row 0-7. So the row
  is always relative to the camera, and rotating the camera turns everyone correctly.
- **Foot anchoring**: when a sheet loads, they scan the alpha of the walk frame to find the
  lowest opaque row (foot), top and width; for attack and hurt they store the foot row of every
  frame so lunging frames of different sizes stay planted. The same scan sizes the hitbox.

### 1.9 Frame loop and performance architecture
- Variable timestep: rAF dt clamped to 0.1 s, the sim step clamped to 1/20 s (below 20 fps the
  game slows rather than tunnels). Hit-stop scales sim dt to 0.08. Optional FPS cap.
- A tiny inline Worker posting every 50 ms keeps co-op/versus simulating while the tab is hidden.
  No compute runs in workers.
- **FPS governor on the crowd** (`main.js` 36146): every 2 s, if fps < 45 (or 75% of the cap) while
  the crowd is at >= 85% of liveCap, liveCap drops to 85% (floor 500); after 3 good windows at
  >= 55 fps it climbs back by 50. Weighting (1.4) keeps difficulty constant while bodies shrink.
- **Dynamic resolution** (`main.js` 49108): same 2 s window; drops render scale by 0.1 (floor 0.6)
  when fps < 45 and JS is not the bottleneck; raises it after a back-off.
- Pixel budget: device pixel ratio capped at 1.5 desktop / 1.25 touch / 1 on Low, and further
  capped so total pixels stay under 3.7 M (desktop hi-res), 1.6 M (touch), 2.2 M (low).
- Quality presets: Low/Med/High = live cap 500/650/800, particle density 0.5/0.8/1 (x0.7 battery
  saver), bloom on High only, battery saver = 30 fps.
- Particles are their own SoA pools rendered as one instanced quad mesh per pool, and they
  self-thin (skip spawns) above 80% of capacity.
- Hard ceilings: 4090 enemy slots, virtual max 1400 enemies, liveCap <= 800.

## 2. Key numbers

| What | Value |
|---|---|
| World units per sprite texel | 0.074 (13.5 texels per unit) |
| Ground texture quantisation | 13.5 px per unit (same grid as sprites) |
| Camera | FOV 70, distance 9 (4.5-26), pitch 0.45 rad |
| Screen px per art pixel at default cam (1080p) | about 6 (inferred from FOV/distance) |
| Typical frame size | walk 24-40 px, attack 64-80 px; sheets 8-bit palette PNG |
| Billboard lean toward camera up | 35% |
| Alpha test threshold | 0.5, opaque pass, depth write on |
| Live cap Low/Med/High | 500 / 650 / 800 (floor 500, step 50) |
| Virtual cap at 1/5/10 min (stage 1) | ~54 / 317 / 850 |
| Spawn ring | 24-36 u (waves 20-32, final swarm 16-24) |
| Credit income at 0/1/5/10 min | 0.7 / 2.0 / 13.3 / 37 per s |
| Update LOD bands | <14 every frame, 14-24 /2, >24 /3, forced at 0.08 s |
| Separation | grid cell 3, half crowd per frame, dense (>=120) every 4th, clamp 4, gain 6 |
| Hit flash / squash | flash 1 decays 6/s; squash 0.6 decays exp(-10t) |
| Knockback | 1.5 x 4 impulse, decay exp(-7t), 0.6 s per-enemy cooldown |
| Death | 0.35 s hurt pose + pixel dissolve with glowing edge |
| FPS governor | check every 2 s; <45 fps -> cap x0.85; >=55 x3 -> +50 |
| Dynamic res | 0.6-1.0 in 0.1 steps |
| Outline post pass | colour #1A1028 at 85%, depth jump > 1 + 0.12 x depth |

## 3. What makes it look and feel good

1. **"HD" is crispness, not resolution.** The art is small (a walking body ~24 px tall). There is
   no xBR / smoothing / upscaling anywhere (searched). They get the look from: nearest filtering
   with no mipmaps, every texel a fixed 0.074 world units so each art pixel lands as a clean
   ~6-pixel block, a hi-DPI render target (up to 1.5x), antialiasing off, and sRGB-correct colour.
2. **A depth-based outline post pass** (`PixelOutline`, main.js 1237): any pixel whose neighbour is
   meaningfully farther gets a dark plum line. Because sprites are alpha-tested and write depth,
   every creature gets a crisp dark silhouette against the ground and each other, fading into fog.
   This is the single biggest "clean" factor.
3. **Shared pixel grid**: the ground shader snaps its texture lookups to the same 13.5 px/unit
   grid (with Bayer-dithered borders, no cross-fades), so sprites and world look like one pixel art
   piece.
4. **Toon grade + bloom**: a gentle split-tone (cool shadows, warm highlights) and S-curve, then
   bloom with threshold 0.92. Effects push values above 1 (death embers 2.2x, outlines 1.6x pulse)
   so only those glow.
5. **Juice per enemy for free**: squash on hit/land/jump, red flash, knockback, auto-hop up ledges,
   bottom-darkening, blob shadow, camera-relative 8-direction facing, desynced walk phases, walk
   speed tied to move speed. The PMD sheets have 6 anims x 8 directions; the imperfect frames do
   not matter because the crowd motion, squash and flashes carry it.
6. **Readable crowds**: few species at once (the card system), elites with pulsing gold outlines,
   alphas red, events announced with banners and alarms.

## 4. How we could do the same in Babylon.js with our own art

Our setup: ES5, `PC3.Inst` thin instances, `PC3.Cull`, snacks are low-poly 3D models, heroes are
8-direction pixel sprites. Suggested path, in priority order:

1. **A sprite-crowd batch (`PC3.SpriteBatch`)**: one quad mesh per snack sheet, thin instances
   with custom per-instance buffers via `mesh.thinInstanceSetBuffer('iPos', f32, 3, false)` (and
   iSize 2, iUV 4, iFx 4, iTint 4), then `thinInstanceBufferUpdated(kind)` and
   `thinInstanceCount = n` each frame. Write a `BABYLON.ShaderMaterial` whose vertex shader does the
   billboard from the `view` matrix rows with a ~0.35 lean, the view-space nudge, and squash.
   Fragment: `discard` below alpha 0.5, `needAlphaBlending()` false, so it renders in the opaque
   queue with depth write and needs no sorting. Texture: `Texture.NEAREST_SAMPLINGMODE`, noMipmap
   true. Keep our own culling: run `PC3.Cull`'s sphere test before pushing an instance and set
   `alwaysSelectAsActiveMesh` on the batch mesh so Babylon does not cull the whole batch by its
   tiny base bounds.
2. **Sheet metadata like `{y, fw, fh, n, rows: 8, d: [ticks]}`** per anim (walk, idle, attack,
   hurt, plus optional death) for our own snack art; frame pick by cumulative ticks; walk phase
   rate `0.6 + speed/4`; random start phase; direction row from facing projected onto the camera's
   flattened axes. We already pick 8 directions for heroes; reuse that code for snacks.
   Do the alpha scan at load to find foot row, width and height, and size collision radius as
   width x 0.42.
3. **Blob shadows as one more thin-instance set** (we already have blob shadows; make sure it is a
   single draw).
4. **Depth outline post process**: `scene.enableDepthRenderer(camera, false)` and a small
   `BABYLON.PostProcess` sampling the depth texture at +-1 texel; darken where a neighbour is much
   farther. Fade it with fog distance. Works for our 3D props and buildings too.
5. **Pixel-dissolve death + red hit flash + squash** in the same shader, driven by `iFx`
   (flash, dissolve, outline code, squash). Elite outline in-shader from neighbour alpha needs
   1-2 px of transparent padding around each frame in our sheets.
6. **Struct-of-arrays snack store + counting-sort grid** (cell ~3 units at our scale) rebuilt per
   frame; LOD update bands by distance with banked dt; separation on half the crowd per frame;
   cheap "horde" path for fodder. All ES5-friendly (Float32Array, Int32Array, plain loops).
7. **Credit director with virtual vs live caps and weight**: lets Snack Attack tuning keep VS-style
   pressure (`src/snack/tuning.js` numbers) while capping bodies; add the FPS governor
   (2 s windows, x0.85 down, +step up) and the dynamic resolution step via
   `engine.setHardwareScalingLevel()` (bounded, e.g. 1/1.5 to 1/0.6).
8. **Match the ground's texel density to the sprites'** (we use 16 texels per unit on props since
   v0.99.32; pick one number for sprites, props and ground).

Decision for Mark: whether snacks become 8-direction pixel sheets (cheapest path to PokéBonk-
scale crowds: one draw per snack type) or stay low-poly. Low-poly thin instances already batch
well; the main wins that apply either way are items 4-7.
