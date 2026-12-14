# Performance, crowds and combat feel: Portion Control vs PokéBonk

Critique for T2 (Crowds) and T3 (Combat feel) in `docs/PB_MASTER_TEMPLATE.md`. PokéBonk's
numbers come from `docs/pokebonk_study/enemies.md` and `combat.md` (their code, studied, not
copied). Ours were **measured** on v0.99.64 with the scratch harness `measure_perf.js` (same
folder; raw output in `perf_results_*.json`).

## How ours was measured

- Headless Chromium with SwiftShader, `play3d.html?dev=1&autores=0`, Danny on Main Street, Normal
  tier, hero made unkillable, level-up / chest / shrine windows switched off (as the suite does).
- The render loop is stopped. The harness drives `R.update(1/60)` itself, refreshes
  `PC3.Cull` each step, and kites the hero in a slow circle with `PC3.botStick`. It warps the run
  clock (`R.t`) to 1:00 / 3:00 / 5:00 / 6:35 (just short of the 7:00 stage end), settles 8 s, then
  measures 4 s.
- Each phase is timed with `performance.now()` wrappers. A second pass with no counting wrappers
  gives the clean ms. Draw calls come from `SceneInstrumentation.drawCallsCounter`. CPU and
  allocation profiles come from CDP (`Profiler` plus `HeapProfiler.startSampling`, including
  objects already freed by GC). The phone-like figures use `Emulation.setCPUThrottlingRate(4)`.
- Scenarios: (a) starting kit (Resizer only); (b) the ceiling (no weapons, SUPER tier, stage 3);
  (c) two maxed, evolved 5-weapon builds with +2 projectiles. "shots" = Resizer, Jawbreaker,
  Sprinkles, Cutter, Blaster. "area" = Salt, Whisk, Zap, Microwave, Grease.
- The ms figures are from this container's fast desktop CPU. Use them as ratios between phases.
  The 4x-throttled numbers give a rough phone scale. FPS under SwiftShader means nothing, so I
  never quote it.

### Measured crowd and frame cost

| Scenario | Clock | Live snacks | On screen | JS update ms/frame | of which: enemies / draw / Inst.endFrame / hud | Draw calls |
|---|---|---|---|---|---|---|
| Start kit | 1:00 | 35 | 2 | 0.73 | 0.09 / 0.31 / 0.17 / 0.20 | 63 |
| Start kit | 3:00 | 68 | 43 | 1.51 | 0.24 / 0.74 / 0.42 / 0.37 | 103 |
| Start kit | 5:00 | 209 | 96 | 1.78 | 0.76 / 0.81 / 0.37 / 0.07 | 85 |
| Start kit | 6:35 | 280 | 271 | 2.70 | 1.15 / 1.33 / 0.47 / 0.07 | 101 |
| Ceiling (SUPER, stage 3) | 5:00 | 301 | 56 | 3.58 | 1.66 / 1.37 / 0.41 / 0.34 | 88 |
| Ceiling | 6:35 | 303 | 190 | 3.14 | 1.52 / 1.40 / 0.44 / 0.04 | 103 |
| Final swarm (first run, past 7:00) | 7:10 | 405 | n/a | 3.47 | 1.88 / 1.34 / 0.28 / 0.04 | 70 |
| Combat "shots" | 6:35 | 286 | 271 | 3.33 | 0.89 / 1.49 / 0.38 / **0.65** | 96 |
| Combat "area" | 6:35 | 244 | 183 | 3.35 | 0.88 / 1.45 / 0.34 / **0.78** | 99 |
| **4x CPU throttle**, ceiling | 6:35 | 331 | 55 | **8.67** | 5.31 / 2.58 / 0.46 / n/a | n/a |
| **4x CPU throttle**, start kit | 6:35 | 136 | 120 | **10.02** | 2.09 / 6.18 / 2.75 / n/a | n/a |

Per frame in the combat runs at 6:35, both builds maxed and evolved:

- **Shots alive:** 5 to 15 ("shots" build), 0 ("area" build).
- **Shots fired:** 0.73 per frame.
- **Hits:** 2.3 per frame ("shots"), 3.3 ("area").
- **Glow bursts:** 7.4 to 8.5 per frame.
- **Glow sprites drawn:** up to 589.
- **Damage numbers:** 67% (shots) and 77% (area) of requests found no free slot and were dropped.

**Allocation:** 406 to 777 KB of JS objects per frame, which is 24 to 47 MB/s at 60 fps. The
garbage collector takes 4.8 to 6% of profiled JS time.

## Scorecard

Gap: 0 = at parity, 3 = a different league.

| # | Aspect | PokéBonk | Ours (measured / read) | Gap |
|---|---|---|---|---|
| 1 | Live crowd ceiling | 500 / 650 / 800 by quality, plus weight (virtual ~850 at 10 min) | hard cap 300, final swarm 400 (`run3d.js:2435`, `tuning.js:324`); measured 280 Normal at 6:35, 301-331 SUPER s3, 405 final swarm; no weight | 2 |
| 2 | Crowd over a run | virtual 54 / 317 / 850 at 1 / 5 / 10 min | 35 / 68 / 209 / 280 at 1:00 / 3:00 / 5:00 / 6:35 (B3 gentle start) | 1 |
| 3 | Director | credit income, species "cards" weighted by cost, carry/merge past cap | per-minute rows min/max/int/per (`tuning.js:76-93`), role odds by section, events, swarms; packs, rings and splitters overshoot the cap (331 vs 300) | 1 |
| 4 | Enemy storage | ~80 typed arrays, 4,090 slots, free list | array of objects with ~25 fields, plus fields added later (beh, rank, mk, flyH...), swap-remove (`run3d.js:559-589`) | 2 |
| 5 | Spatial grid | counting-sort typed arrays, 3 u cells | a new `{}` with a new array per cell every frame (`run3d.js:672-682`, 8-15 KB/frame); 96 px = 3 u cells, but every query pads +64 px and calls a closure per hit (`run3d.js:683-691`) | 2 |
| 6 | Update detail by distance | <14 u every frame, 14-24 every 2nd, >24 every 3rd, banked dt, extrapolated draw | every snack, full path, every frame (flow, collision, separation, contact) | 3 |
| 7 | Separation | half the crowd per frame, dense ones every 4th, clamped | every snack every frame through a closure; **3.76 ms/frame and 342 KB/frame** in a packed 300 crowd (the #1 cost in that profile, 32.7%) | 3 |
| 8 | Fodder tier | stripped "horde" path, 0.3x HP | none (rollers are close: a straight path, `rollStep`) | 2 |
| 9 | Draws per crowd | one per species + 1 shadow (~3-12) | 3 to 7 sets per species (body, leg, shin, plus grown arm, forearm, weapon, flame when ranked); 13 species alive at the ceiling gives 25-76 model-set draws out of ~100 total; **~8 instance writes per snack** | 2 |
| 10 | Garbage per frame | ~0 in the loop | 406-777 KB/frame; GC 5-6% | 3 |
| 11 | Self-tuning | FPS governor on the live cap + dynamic res 0.6-1.0 | auto resolution only (1 / 0.85 / 0.7 / 0.55, `engine3d.js:164-171`); nothing adjusts the crowd | 1 |
| 12 | Shot pool and budgets | 3,000 typed slots, 35% per weapon, 160 hits/frame from a rotating start, ring of last 8 victims | one object per shot with a `hits:{}` dictionary and option merge (`run3d.js:770-776`); no caps; measured 5-27 alive, 2-3 hits/frame, so it is not a CPU problem today | 1 (perf) / 2 (volume) |
| 13 | Fire only in range | every archetype waits 0.15-0.25 s | 5 of 23 wait (zap, beam, drone, sentry, strike); the rest fire at the facing (`aimAt`, `run3d.js:1022`) | 2 |
| 14 | Damage numbers | batched per enemy, instanced glyph atlas, 400 cap, crit / mega-crit styles, silent ticks | 36 DOM divs, first come first served (`hud3d.js:33, 115-124`); 67-77% dropped in combat; layout thrash costs 0.65-0.78 ms/frame in `hud.frame`, plus 0.6-0.9 ms of `Hud.project` | 3 |
| 15 | Hit flash + squash | warm red tint fading ~0.17 s + squash 0.6 decaying, white only at death | white x2.2 for 0.09 s, then off (`run3d.js:598`, `3589`); squash on hit only for the Resizer (`shrinkT`) | 2 |
| 16 | Knockback | ~0.9 u per hit, class factors, 0.6 s cooldown, clamp | 70 px/s impulse (~0.25 u of travel), stacks with no cooldown or clamp (`run3d.js:600`, `3988-3989`) | 2 |
| 17 | Death | 0.35 s hurt pose + pixel dissolve with glowing edge | corpse flattens over 0.22 s + 6 crumbs + spark + glow (14 crumbs, hit-stop and shake for elites) | 1 |
| 18 | Hit-stop / shake | time x0.08 only for big beats; trauma^2 shake with sine waves, small-shake cap, distance falloff | full freeze for elite (0.08) / mini (0.12) / punish (0.13); shake is a timer turned into white-noise jitter (`run3d.js:3447-3451`), max-not-sum (good), no falloff, no small cap | 1 |
| 19 | Statuses / reactions | 11 statuses, chill stacks, 7 named reactions | slow, ice tint, zap flicker, microwave heat, shrink; no damage over time, no reactions | 2 |
| 20 | Particle caps | per-frame burst caps, self-thinning pools | glow: 1,400 Babylon `Sprite` objects, `live` capped at 300 by `Array.shift` (`fx3d.js:103`); up to 589 sprites/frame; each player shot spends 6-8 glow sprites a frame on its trail | 1 |

## The critique, with evidence

### 1. The crowd is not too big. Each snack costs too much.

At 280-300 snacks our JS update takes 2.7-3.6 ms per frame on a fast CPU. Under 4x throttling it
takes **8.7-10 ms** before Babylon starts its own render work (active mesh evaluation 0.5-1.5 ms,
plus about 100 draw calls). That is most of a phone's 16.7 ms budget, and it is spent on only 300
bodies. PokéBonk pays less per enemy because three things are amortised:

- distance bands update a far enemy every 2nd or 3rd frame;
- separation runs on half the crowd per frame;
- enemies do not allocate.

We do none of the three. Each snack costs us about 4 µs to update and 5 µs to draw (1.15 ms / 280
and 1.33 ms / 271 at 6:35). A doubled crowd would double both.

### 2. Separation is the worst single hot spot

`updateEnemies` (`run3d.js:3990-3998`) asks `near(e.x, e.y, er*2, fn)` for every snack, every
frame. Three things make it expensive:

- **The box is much too big.** `near` pads the query by 64 px (`run3d.js:684-685`), so a 26 px
  question scans a box about 180 px wide. That is 4 to 9 cells of 96 px. In a packed blob each
  cell holds dozens of snacks, so the cost approaches n².
- **A new closure every call.** Each snack makes a fresh closure. The closure captures `sx` and
  `sy`, so every `+=` boxes a new number. The CPU profile pins **342 KB/frame** of allocation and
  **3.76 ms/frame** on this one anonymous function when 300 snacks pack around the hero.
- **The push is not clamped.** It is applied at full strength every frame, so a dense pile
  jitters instead of settling.

The method to borrow: an exact radius instead of the pad, no closure, a clamp, and only half the
crowd per frame (packed snacks every 4th frame).

### 3. Garbage: 400-780 KB a frame

These come from the allocation sampler, as bytes per frame:

| Source | Bytes per frame | Where | Why |
|---|---|---|---|
| Separation closure | 10-342 K | `run3d.js:3992` | see section 2 |
| `_snackDraw` | 109-125 K | `models3d.js:1638` | a fresh `[sxz, sy, sxz]` per body (`:1660`); about 60 float arguments per snack through non-inlined `add` / `_lower` calls |
| `Run.draw` | 72-107 K | `run3d.js:3576` | literals each frame, such as the armour tint `[0.85, 0.85, 0.9]` (`:3627`), the flame scale `[fw, fh, fw]` (`:3618`), crit colours |
| `updateEnemies` | 58-95 K | `run3d.js:3935` | one closure per snack per frame |
| `PC.resolveCircle` | 28-98 K | `ground.js:114` | returns a new `{x, y}` for every snack every frame |
| `rawSolids` | 12-14 K | `district3d.js:51` | builds the string key `cx + ',' + cy` per lookup |
| `buildFlow` + `buildHash` | 25-32 K | `run3d.js:672`, `708` | rebuilds containers |
| hud projection | | `hud3d.js:61-69` | `Vector3.Project` + `toGlobal` allocate |
| zap strokes, glow | | `boltSeg`, `Glow.step` | small per-frame objects |

At 24-47 MB/s the young generation fills every few seconds. On phones each scavenge is a
1-3 ms hitch, and it lands in the busiest frames. That matches Mark's "frame drop isn't
acceptable" (P1).

### 4. Drawing: 3D snacks are fine, but every one is 3 to 10 instances

Decisions A1 and A8 say snacks stay real 3D, and they should. The cost is in the rig:

- `_snackDraw` writes body, 2 legs and 2 shins for every snack. A ranked snack adds 2 arms, 2
  forearms and the kitchen weapon; a spicy one adds the flame (`run3d.js:3618`). We measured
  2,300-2,600 `Inst.add` calls per frame for ~300 snacks.
- Each call does its own 6-plane cull test, quaternion and matrix compose (`models3d.js:157-175`).
- Each part is its own thin-instance mesh, so the crowd costs 3 to 7 draw calls per species where
  PokéBonk pays 1. At the ceiling, 13 species were alive.
- With 4x throttling, **draw is the biggest phase** (6.2 ms for 120 snacks on screen).

The legs are 6-10 screen pixels tall on a snack 15 units away. Nobody can see them swing, and we
pay full price for them.

### 5. Damage numbers are the worst feel and perf gap together

Every hit asks for a DOM `div` from a pool of 36 (`hud3d.js:33`). The first free div wins
(`:117`), so when the pool is full a crit is dropped as readily as a 3 (67-77% dropped in
combat).

Each frame, `frame()` writes `transform`, `display` and `opacity` for one number, then calls
`project()`, which reads `canvas.clientWidth` (`hud3d.js:67`). That forces a style/layout flush
inside the loop, 36 times a frame. This read-write interleave is why `hud.frame` plus
`Hud.project` cost 0.9-1.6 ms per frame in combat, about as much as updating 300 snacks.

There is no batching and no "hit x3" count. Normal, big and crit numbers differ only by colour
and size (`run3d.js:602`). PokéBonk batches per enemy and flushes about every 0.1 s, keeps 400 on
screen, draws them as instanced glyphs, and gives crit and mega-crit their own colour, suffix and
sound.

### 6. The hit itself reads weak

These are the steps in `hit()` (`run3d.js:590-607`):

- **Flash:** a 0.09 s on/off white flash at x2.2. That is about five frames, then nothing.
- **Knockback:** 70 px/s times the snack's `kb`, decaying at 9/s. That moves a snack about 8 px
  (a quarter of a unit), and the impulses stack with no cooldown. A slow weapon barely moves a
  snack; a pellet spray shoves it far.
- **Squash:** none, except on the Resizer's target (`shrinkT`).
- **Burst:** a glow dot, plus a star 35% of the time.

PokéBonk's hit has four parts: a tint that fades (warm, not white), a squash pop that springs
back, about 0.9 units of knock with a 0.6 s cooldown and class factors, and a capped burst of
shaped particles. Our snack rig already takes a squash value (`snackDraw(..., squash)`; corpses
use it). It only needs a small "hit pop" value per snack.

### 7. Shake and hit-stop are used well, but the shake is crude

Hit-stop is saved for big beats (elite 0.08, miniboss 0.12, boss punish 0.13), as in PokéBonk.
Two differences remain:

- **It is a full freeze.** Nothing animates during it. A x0.08 time scale lets sparks and numbers
  keep drifting.
- **The shake is white noise.** A random offset each frame, scaled by time left
  (`run3d.js:3447-3451`). `Math.max` stops stacking, which is good. But nothing falls off with
  distance and nothing caps small shakes. The Zap adds 0.05 on every cast, the Espresso up to 0.2
  and the strike 0.12, so a busy build jitters the camera all the time. A trauma-squared model
  with smooth sine waves feels firmer and stays quiet for small events.

### 8. Shots: we have plenty of CPU. Volume and readability are what we lack.

With five maxed, evolved shot weapons and +2 projectiles, we fired 0.73 shots a frame and had only
5-27 alive. PokéBonk is built for thousands. So the shot system is **not** a performance problem,
but three things matter:

- **Allocation per shot.** Each shot is an object with a `hits:{}` dictionary
  (`run3d.js:771-775`) and a closure per frame in `updateShots` (`:849`).
- **Homing scans a huge box.** Every homing shot calls `nearestTo(..., 320)` every frame (`:828`),
  which scans an 8 x 8 cell box. This bites as soon as volume goes up.
- **The trails cost more than the shots.** Each shot is a 3D model plus a core glow plus 4-6
  trail glows **every frame** (`run3d.js:3658-3674`), so 30 shots already cost 200 sprites.

PokéBonk's halo + core + one trail particle a frame is cheaper, and fading your own shots past
120 keeps a dense screen readable. Also, 18 of our 23 weapons fire at the facing direction when
nothing is in range (`aimAt` fallback). PokéBonk waits, so a cooldown is never wasted and every
volley visibly lands.

### 9. The director is good. It has no ceiling logic.

Our per-minute rows, section leanings, events and swarms are a fine VS-style schedule. What is
missing is PokéBonk's split between **wanted** bodies and **live** bodies. On HARD/SUPER and in
later stages the schedule asks for 2.7x the crowd, and the hard 300 cap clips it. So difficulty
simply stops rising there. With weight, the extra would become HP and XP on the bodies we can
afford.

The cap also leaks:

- packs (`run3d.js:578-581`), splitters, ring events and swarm events add past it, so we measured
  331 with a cap of 300 and 405 with a cap of 400;
- nothing lowers the crowd when the frame rate drops; only the resolution steps down.

## Hot spots, ranked by measured cost

Clean CPU profile, ms per frame on the desktop CPU at about 300 snacks. Multiply by about 4 for a
mid phone.

| Rank | Hot spot | ms/frame | Allocation | Where |
|---|---|---|---|---|
| 1 | Separation closure | **3.76** packed / 0.3-0.5 spread | 342 KB packed | `run3d.js:3990-3998` |
| 2 | Snack rig draw (`_snackDraw` + `_lower` + `Inst.add` + `Run.draw` body) | 2.2-2.6 together | 180-230 KB | `models3d.js:1638-1761`, `157-175`; `run3d.js:3584-3632` |
| 3 | `updateEnemies` body (flow lookup, collision call, contact, the 0.3 s `lineClear`) | 0.9-1.3 | 58-95 KB | |
| 4 | Damage numbers (`Hud.frame` + `Hud.project` / `Vector3.Project`) | 0.9-1.25 in combat | | layout thrash, `hud3d.js:61-69`, `101-113` |
| 5 | `PC.resolveCircle` + `rawSolids` | 0.4-1.0 | 40-110 KB | `ground.js:83-115`, `district3d.js:50-75` |
| 6 | Garbage collector | 0.37-0.69 average | | spiky in practice |
| 7 | `near()` itself | 0.25-0.42 | | the +64 px pad, the dead check per item |
| 8 | Buffer uploads (`Inst.endFrame`, `bufferSubData` across ~60 live sets) | 0.1-0.46 | | 2.4-2.75 ms at 4x throttle |
| 9 | `buildFlow` + `buildHash` | ~0.23 | 25-32 KB | |
| 10 | Glow (`Glow.step` / `add`, Babylon's sprite rebuild inside render) | 0.1-0.15 JS | | plus the renderer's CPU vertex rebuild for up to 589 sprites |

## Proposals, ranked

The risk column is about the 139-test suite (`node tests/snack3d_acceptance.js`). Every knob goes
in `src/snack/tuning.js` with its PokéBonk reference beside it, and every item ships with a test.

### R1. Remove closures and garbage from the hot loop. Impact: very high. Cost: S/M. Risk: low.

**Files:** `run3d.js`, `models3d.js`, `src/systems/ground.js`, `district3d.js`.

- **Separation:** walk the grid cells inline, with plain local sums (no callback). Use the
  grid's largest live radius (or the snack's own reach) instead of the fixed 64 px pad. Clamp the
  push. Recompute it for half the crowd per frame (odd/even id), and every 4th frame for a snack
  that saw more than ~40 neighbours last time. Reuse the cached push in between.
- **Grid:** rebuild `buildHash` as a counting sort into reused Int32Arrays (count, prefix sum,
  scatter), around the hero's window. Keep `near(x, y, r, fn)` for the ~40 rare callers. Add a
  closure-free `gather(x, y, r, out)` that fills a reused scratch array, and use it in the hot
  callers (separation, shots, `nearestTo`).
- **Collision:** give `PC.resolveCircle` an optional `out` object, so the 2D game keeps its
  signature. Give `rawSolids` a numeric key (`cx * 100003 + cy`).
- **Drawing:** have `_snackDraw` and `Run.draw` reuse module-level scratch arrays for scales and
  tints. Do one cull test per snack (at the body, with the rig's reach) and pass `cull=false` to
  its parts.

**Expected:** allocation from 400-780 KB/frame to well under 50 KB; packed separation from
3.8 ms to about 0.5 ms; the rig draw about 20% cheaper.

**Test:** a 'perf' test that packs 300 dummy snacks on the hero and checks that separation scans
stay under a fixed neighbour budget per snack. That checks behaviour, so it does not flake on
machine speed.

### R2. Update detail by distance. Impact: high. Cost: M. Risk: low-medium.

**Files:** `run3d.js` (`updateEnemies`, `draw`), `tuning.js`.

- **Bands:** within ~14 u of the hero, update every frame; 14-24 u every 2nd frame; beyond that
  every 3rd, staggered by id. Bank the skipped dt and force an update when it passes 0.08 s.
- **Skipped frames:** move the snack by its last velocity, with no collision, separation, flow or
  line-of-sight work.
- **Off screen:** a snack the camera does not see (`PC3.Cull.sees`) takes the outer band.
- **Exempt:** bosses, minis, the mech, rollers, and any snack mid-attack (shooters aiming,
  slingers, fizz fuses).

**Expected:** `updateEnemies` down 40-60% at full crowd. The suite steps snacks right next to the
hero, so they stay in band 0. Add one test: a far snack still closes in and relocates by the VS
rule.

### R3. Wanted vs live crowd, with weight, and a crowd governor. Impact: high (feel and safety). Cost: M. Risk: low.

**Files:** `run3d.js` (`director`, `addEnemy`, `kill`), `tuning.js` (`LIVE3D`), `engine3d.js`.

- **Wanted:** the WAVES schedule times the tier, stage and curse factors, as today.
- **Live:** a cap by quality (for example HD 400 / MEDIUM 320 / RETRO 240).
- **Weight:** when wanted is more than live, each new snack carries `weight = wanted / live` as
  HP x weight and XP / gem value x weight. Keep weight out of size, so the look does not change.
- **One cap for everything:** route packs, splitters, rings, swarms and the final swarm through
  the same cap. Fold the excess into a "carry" that later spawns one heavier snack.
- **Governor:** next to `autoRes`, every 2 s: below 45 fps with the crowd at 85% of the cap, cut
  the live cap to x0.85; after 3 good windows, raise it by +25. Weight keeps difficulty the same.

**Effect:** HARD/SUPER and later stages keep ramping instead of hitting a wall at 300, and a weak
phone never falls under its frame floor. B3's gentle start is unchanged.

**Tests:**
- the crowd never exceeds the live cap (packs and rings included);
- with the cap forced low, the snacks carry weight above 1;
- the governor steps the cap down when fed low fps.

### R4. Damage numbers: batched and pixel-drawn. Impact: high (feel and perf). Cost: M. Risk: medium.

**Files:** `hud3d.js`, `run3d.js` (`hit`), `ui3d.js` (font), `tuning.js`.

1. **Quick fix first (S).** In `frame()`, project every number in one pass (read the canvas size
   once per frame), then write all the styles in a second pass. That removes the layout thrash.
   Let big and crit numbers evict the oldest small one instead of being dropped.
2. **Then batch.** Sum damage per snack over 0.1 s and show one number with a small "x3" when it
   hit several times. A crit flushes at once, which keeps the suite's "42!" test true.
3. **Then the full version.** Draw numbers in our own 5 x 7 pixel font as one thin-instanced quad
   layer: a canvas glyph atlas painted from `UI` font data, no depth test, sized by camera
   distance. Cap it at ~200.

**Styles:** white normal, gold "!" crit, pink "!!" for an over-100% "super crit" (when T4 adds
it). Make 30-60% of aura and trail ticks (Salt, Grease, Whisk) silent.

**Test risk:** three tests read `PC3.hud.nums[i].el.textContent` (`snack3d_acceptance.js:872`,
`900`, `930`). Keep a `nums` facade or update those tests in the same commit.

### R5. The hit-feel pack. Impact: high (feel). Cost: S/M. Risk: low.

**Files:** `run3d.js` (`hit`, `draw`, `update`), `tuning.js` (`HITFEEL3D`).

- **A squash pop on every hit.** Each snack gets a `pop` that is set to 0.6 and decays at
  exp(-10t). Drive the existing `squash` input of `snackDraw` with it as a short "boing" (wider
  and lower), not the corpse flatten.
- **A fading tint.** Replace the binary white with a warm flash that fades over 0.15 s. Keep
  white for the kill moment.
- **Knockback with rules:**
  - travel of about 0.7-0.9 u per hit (an impulse of about 200 px/s decaying at 7/s);
  - class factors: normal 1, ranked 0.8, elite 0.6, mini 0.2, boss 0.05;
  - a 0.6 s cooldown per snack and a speed clamp;
  - per-weapon knock values (aura low, slash and blast high).
- **Trauma shake.** Replace the timer with trauma^2 times smooth sine offsets, decaying 2/s.
  Small shakes (under 0.15) are capped at 0.22, and world events fall off with distance from the
  hero.
- **Hit-stop as slow motion.** Keep the beats as they are, but make them a x0.08 time scale rather
  than a freeze, so sparks and numbers keep moving.

**Tests:** a hit sets the pop; a second hit inside 0.6 s adds no knock; a small shake stays
under its cap.

### R6. Fire only in range, plus the shot pool. Impact: medium-high (feel). Cost: M. Risk: low-medium.

**Files:** `run3d.js` (`shoot`, `updateShots`, `ARSENAL`, `updateWeapons`), `tuning.js`.

- **Fire only in range.** Resizer, Blaster, Jawbreaker, Cutter, Frost, Sprinkles, Skillet, Vortex
  and Fridge wait 0.15-0.25 s when nothing is in range, instead of firing at the facing.
- **The shot pool:**
  - shots in reused slots, with a ring of the last 8 snack ids instead of `hits:{}`;
  - a cap of about 1,000, with any one weapon held to 35% of it;
  - a budget of about 120 hits per frame from a rotating start;
  - homing retargets every 0.1 s (staggered), not every frame;
  - player shots fade above 120 alive.
- **The shot look.** A halo plus a core plus one trail glow dropped per frame (it fades by
  itself), instead of 4-6 trail sprites redrawn every frame. Keep the 3D shot models (A7 "chunky
  shots").

**Tests:** a weapon with no snack in range does not fire; one weapon cannot take more than its
share of the pool. The "every weapon deals damage" tests already spawn snacks in range.

### R7. Snack draw detail by distance, then one draw per species. Impact: medium-high (phones). Cost: M then L. Risk: medium.

**Files:** `models3d.js`, `run3d.js`, maybe `mech3d.js`.

- **Step 1 (M).** Beyond ~16 u, or when more than 150 snacks are on screen, draw body + legs and
  skip shins, arms, forearms and the held weapon (the swing is invisible at that size). That
  cuts instance writes from about 8 to about 3 per snack.
- **Step 2 (L).** Bake each species' walk (legs, knees, arms, the ranked swing) into a vertex
  animation texture. Babylon's baked vertex animation works with thin instances and per-instance
  settings. Each species becomes **one mesh, one draw, one matrix + 4 floats per snack**, and it
  stays real 3D, which fits A1 and A8. Near snacks and bosses keep the live rig for the face and
  boss poses.

**Tests:** the suite's grin / knee / ranked-weapon checks must still pass at close range. Add a
test that a far snack draws through the cheap path.

### R8. Cheaper glow. Impact: medium. Cost: S/M. Risk: low.

**Files:** `fx3d.js`.

- Move the timed `live` list to a ring buffer of typed arrays (no `Array.shift`, no object per
  burst).
- Replace the 1,400 `BABYLON.Sprite` objects with one thin-instanced camera-facing quad set
  (additive, like `beamSet`), so the renderer does not rebuild sprite vertices on the CPU each
  frame.
- Cap hit bursts at ~24 per frame and death bursts at ~16, as PokéBonk does.

**Test risk:** the "muzzle flash" test reads `G.live.length`; keep a length accessor.

### R9. A fodder tier and flavour statuses. Impact: medium (design). Cost: L. Risk: low.

**Files:** `run3d.js`, `tuning.js`, `stages3d.js` (and Mark's sign-off).

- **Fodder tier:** a "crumb swarm" of weak, fast, straight-line snacks (no separation, no
  collision) for swarm events. That is where crowd size becomes cheap.
- **Statuses, T3 and later:** burn as damage over time for Grease and spicy shots; chill stacks
  to a freeze for Frost; wet from Ketchup. Use an owed-damage accumulator flushed every 0.1 s
  (feeds R4), and kid-friendly combo names such as "Brain freeze!" and "Sizzle!".

**Recommended order:** R1 then R2 (a measurable win for frame rate, which matters most to Mark
under P1), then R3, then R4 quick fix and R5 (feel), then R6, R4 full, R8, R7, R9. R1 to R3 are
T2; R4 to R6 and R8 are T3. Re-run `measure_perf.js` after each and compare the table above,
especially the 4x-throttled rows. The goal is under 4 ms of JS at 300 snacks throttled, and under
50 KB of allocation per frame.

## Caveats

- **Software rendering.** SwiftShader makes FPS, and to some degree render-CPU time, meaningless.
  Every claim here rests on JS ms, counts and bytes.
- **Instrumentation overhead.** The timing wrappers add a little (they show up as `obj.<computed>`
  in the profiles). The counting wrappers were removed for the clean pass.
- **On-screen counts depend on the kite path.** The 6:35 rows had 271 of 280 snacks on screen;
  the throttled ceiling row had only 55.
- **PokéBonk not measured live.** Their figures are from the code study, not a live measurement
  in this pass.
