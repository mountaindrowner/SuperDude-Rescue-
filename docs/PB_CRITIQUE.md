# Portion Control vs PokéBonk: the critique

Mark (2026-12-14): "a deep introspection of the pokebonk code and asset collection and game
creation ... use it to then learn and critique our own creation and propose improvements to our
game to function as similar to Pokebonk as possible."

How it was done. First, six study passes read PokéBonk's shipped code: `docs/PB_MASTER_TEMPLATE.md`,
with detail in `docs/pokebonk_study/`. Then five critique passes put both games side by side:
- one more study of how their assets were made, collected and shipped, and how the game grew;
- four critiques of ours: the look, performance and combat feel, progression and bosses, and
  UI and sound.

Both games ran in the same browser at the same sizes with matched screenshots. Ours was measured
live: crowd counts, frame cost, garbage, level pace and boss fight lengths, from 8 bot runs.

The full critiques are in `docs/pokebonk_critique/`. This page is the verdict and the plan.

The rule still holds: we learn their methods and numbers, and we build our own versions. None of
their code, art, sounds or fonts comes into the repo, and their screenshots stay out of it.

---

## 1. The verdict in one paragraph

Our big MOMENTS already stand next to PokéBonk's. The chest roll scored no gap at all. The drop-in
intro, the boss WARNING card, the walk-in lab, the HD heroes, the jungle canopy, the danger-zone
telegraphs and the painted mech are all at that level.

Our EVERYDAY game falls behind in five places:
1. **The picture is not unified:** five different pixel sizes, no finishing pass, flat sky.
2. **Each snack costs too much CPU,** so the crowd tops out at 300.
3. **Hits feel light,** and most damage numbers never show.
4. **The balance runs away:** every bonus multiplies, boss fights last minutes, and HOTPLATE
   never dies.
5. **The menus and HUD lack a system:** 167 colours, no input safety, silent screens.

Almost all of this is METHOD, not content. We have enough snacks, weapons, stages and moments. What
PokéBonk does better is apply a few strict rules everywhere. That is good news: rules are cheap
compared with content.

---

## 2. Scorecard by area

Gap: 0 = on par, 3 = the biggest difference. Averages of each critique's detailed scorecard.

| Area | Gap | The one-line reason |
|---|---|---|
| The look | 2.2 | Every texel a different size, no outline / grade / bloom, cliffs are a stretched picture, flat sky |
| Crowds and performance | 2.1 | Garbage and closures in the snack loop, no update-by-distance, hard cap 300, no crowd governor |
| Combat feel | 1.8 | 67-77% of damage numbers dropped, weak flash and knockback, 18 of 23 weapons fire at nothing |
| Progression and balance | 2.2 | Everything multiplies, flat card hand, no reroll / skip / banish, level pace snaps in the arena |
| Run structure and bosses | 2.0 | Boss HP follows level not damage (fights up to 24 min), miniboss never dies, no events |
| UI and menus | 2.0 | 167 colours, no tokens, no input lock, menu overflows a laptop screen, settings-style cards |
| Sound | 2.0 | Menus and results silent, doubled sounds, hard music cuts, instant ducks, 2 loot tiers for 5 rarities |
| Asset pipeline | 1.5 | Strong code-made assets and provenance; missing one density, a style normaliser, slots, a manifest |

---

## 3. What is already good (keep it)

- **Moments:** the chest (charge, lid, roll in midair, reveal, fly home), the drop-in intro, the
  boss arrival, the evolution moment, the king's defeat scene.
- **Danny's Lab:** a walk-in lab that builds up with every upgrade. PokéBonk has nothing like it.
- **The HD heroes,** the jungle's layered canopy, the temple's block stairs, the painted mechs.
- **Danger zones:** circle / lane / cone, RED get out and GOLD hop, grow-in fills. They read as
  clearly as theirs.
- **Culling** (`PC3.Cull`), flat props (`PC3.Imp`), auto resolution, and a 139-test suite.
  PokéBonk ships 96 versions in 41 days with bug reports past 30,000; we ship tested.
- **Code-made assets** (models, mechs, sounds, font): clean sources and cheap to grow.

---

## 4. The critique, area by area

### 4.1 The look (full report: `pokebonk_critique/look.md`)

1. **Five pixel sizes in one frame.** We measured the texels per world unit for each painter:

   | Painter | Texels per unit |
   |---|---|
   | Hero sprite | 72 |
   | Ground (art) | 32, baked at 64 |
   | Walls | 16 x 18 |
   | Model grain | 16 |
   | Painted snacks | 22 |
   | Flat tree and prop pictures | 18 to 232 (each is 256 px tall, whatever its size) |
   | PokéBonk, everything | about 13.5 |

   This is the main reason their world reads as one "HD" picture and ours reads as four art
   styles stuck together.

   **Correction to the master template:** the template said "16 everywhere". Our camera sits about
   3 times closer than theirs (106 vs 34 screen pixels per unit), so the right number for us is
   **32 per unit**, our existing world pixel `PC3.U`. That puts our texels at about 3.3 screen
   pixels against their 2.5. The hero stays HD as a deliberate exception (decision H2), with a
   possible 1-pixel dark edge so it matches the outline pass.

2. **No finishing pass at all:** no outline, grade, bloom or vignette. Theirs does more for
   coherence than any single texture.

3. **Cliffs are the clearest gap** (see the cliff pair in the report). Ours is a top-down ground
   picture stretched down a slope, a grey band with random dark squares. Theirs is stone rows
   along the wall, a grass lip with a dark tip, and a dark foot.

4. **Sky and horizon:** ours is one flat colour, with fog from 24 to 56 units, so the horizon is a
   white-blue wall. Theirs is a banded pixel sky, cel clouds and two painted panorama rings, with
   fog from 82 to 290 units.

5. **Trees never sway.** Theirs sway in whole-pixel steps, and the whole screen feels alive.

6. **Every map-kit stage opens on the same fountain plaza.**

7. **Scale:** our hero speed already matches theirs, measured in hero heights per second. Five of
   our stages are 144 units across (28 s to cross) against their 360 (57 s). The jungle, at 288,
   already matches.

8. **Bug:** phones play at FOV 1.2, not the signed-off 1.45. The intro saves the lab's FOV and
   restores it after the drop-in (`lab3d.js:391`, `run3d.js:2663 / 2750`).

### 4.2 Crowds and performance (full report: `pokebonk_critique/perf_combat.md`)

Measured live crowd on Normal: 35 / 68 / 209 / 280 snacks at 1:00 / 3:00 / 5:00 / 6:35. It
reaches 331 at stage 3 and 405 in the final swarm. Our JavaScript costs 2.7 to 3.6 ms a frame at
300 snacks, or 8.7 to 10 ms with the CPU slowed 4x as a phone stand-in.

- **The crowd is not too big. Each snack costs too much.**
- **Separation (snacks pushing apart) is the top cost:** 3.8 ms and 342 KB a frame in a packed
  crowd. It runs a new callback per neighbour over a search box padded far wider than needed.
- **400 to 780 KB of garbage every frame,** so the collector takes 5 to 6% of the time. PokéBonk
  makes almost none, because every enemy is a row in typed arrays.
- **Every snack updates fully every frame.** Theirs update far enemies every 2nd or 3rd frame.
- **Each snack is 3 to 8 instance writes** (body, legs, shins, arms, weapon, flame), so one
  species costs 3 to 7 draw calls. Theirs costs 1.
- **No crowd governor.** Only the resolution adapts. Theirs also lowers the live cap when the frame
  rate drops, and turns extra spawns into more health and XP on existing enemies, so difficulty
  holds without more bodies.

### 4.3 Combat feel (same report)

- **Damage numbers:** 67 to 77% are dropped in a fight. There are 36 page elements and the first
  free one wins, and each number makes the page redo its layout (about 1 ms a frame). Theirs are
  batched per enemy (one number with a hit count), drawn as instanced glyphs, and capped at 400.
- **The hit reads weak:**
  - a white flash for 0.09 s;
  - about a quarter unit of knockback that stacks with no cooldown;
  - no squash.

  Theirs: a warm red tint that fades, a squash pop, knockback of about 0.9 units with a 0.6 s
  cooldown, and a pixel dissolve with a glowing edge on death.
- **18 of 23 weapons fire into empty air** when nothing is in range. Theirs never waste a
  cooldown.
- **Shake is random jitter.** Theirs uses "trauma" on smooth waves, with a cap for small shakes.
- **No damage over time and no combos.** Theirs has burn, poison and chill stacks, plus named
  reactions.

### 4.4 Progression and balance (full report: `pokebonk_critique/progression_runs.md`)

Measured median level from 8 bot runs:

| Time | 0:30 | 1:00 | 2:00 | 3:30 | 5:00 | 7:00 |
|---|---|---|---|---|---|---|
| Level | 3 | 5 | 8 | 17 | 24 | 46 |

- **The pace snaps in two.** About 15 s a level for 5 minutes, then a level every 2 to 4 s in
  the King's arena. Every gem on the map is pulled in, and snacks keep spawning in the arena.
- **"Far too easy" is now in numbers:** every bonus multiplies with every other, there is no
  cooldown floor, and armour subtracts a flat amount. Our damage per second grows about 90 times by
  5:00, while snacks grow about 5.4 times tougher.
- **The hand is a flat shuffle,** so your own signature weapon is in only 21% of hands. Rarity is
  flat from level 1 and adds an unrelated bonus stat, instead of making the card itself bigger.
- **No reroll, skip or banish in 3D,** no "helps none of your weapons" warning, and no tap lock.
- **Empty hands:** once the build is maxed, 29 to 73% of hands are only gold or a heal.

### 4.5 Run structure and bosses (same report)

- **Boss health follows your level, not your damage.** Tier 1 Kings take 77 to 190 s; later Kings
  took 884 and 1,460 s. Theirs take 40 to 60 s of your measured damage, with a damage-rate cap and
  "Exhausted!".
- **HOTPLATE never died in 8 runs.** He arrives at 2:06 with 21,528 health against a build doing
  70 to 130 damage a second.
- **Boss AI:** five moves in a fixed loop plus fury at 50%. Theirs alternates generic and signature
  moves with no repeats, leaps onto you if you kite, speeds up if you never get hit, sizes its hits
  to your health, and gives Kings 3 phases.
- **What a new player sees is one 7:00 stage.** Zones exist only on Tiers 2 and 3. There are no
  random events, no kill streak and no opt-in dares.

### 4.6 UI and menus (full report: `pokebonk_critique/ui_sound.md`)

- **The first screen does not fit a laptop.** At 1280 x 720 the main menu scrolls 92 px and the
  GOLD / RANK readout is off screen.
- **Input safety:**
  - no lock when a modal opens, so pressing 1 in the same frame picked a card;
  - holding Enter on the main menu ran through hero and stage select into a run;
  - REFUND ALL, START OVER and MAIN MENU work on one tap with no confirm.
- **No token sheet:** 167 distinct colours, 46 shadows and 20 font sizes. Courier New is used for
  all body text. Theirs uses about 7 hues, each with a dark partner.
- **Level-up cards look like settings rows,** with no rarity band and no entry motion.
- **The HUD is a strip of small system-font labels.** On a phone the toasts run under the minimap,
  the boss bar runs under SLIDE, and the pause and CAM keys are under 44 px.
- **Menus swap instantly,** with no motion grammar and no reduced-motion setting.
- **Bugs:** the saved stage forgets JUNGLE ISLAND on reload (`front3d.js:41` does not list it), and
  PLAY AGAIN reloads the whole page.

### 4.7 Sound (same report)

- **Silent screens:** the menu (music starts only at GO), pause, the map and results.
- **Doubled sounds:** page-changing keys play a click and an open together, and the level-up does
  the same.
- **Music:** Jungle Island uses the city song, song changes are hard cuts, and ducks drop
  instantly.
- **Meaning:** the gem pickup climbs in quarter tones rather than a musical scale, and the chest
  reveal has 2 sounds for 4 to 5 rarities.
- **Spam control** exists only for weapons, pops and hits. There is no "repeats get quieter" and
  only a limiter, no glue compressor.

### 4.8 How they made their assets, and our pipeline (full report: `pokebonk_critique/assets.md`)

- **Their 3D models are scripted Blender exports, not AI 3D:** 271 models, one exporter, mostly
  128 px textures, none rigged. A style pass at load time puts one toon light ramp and one outline
  on every model, so they all match.
- **Their art came in two eras.** Their legal page names AI image and audio tools plus Blender.
  Early map art was AI-painted. From season 3 on, ground textures use 10 to 35 colours with
  procedural patterns, which looks like their own texture generator.
- **One map recipe:** 31 of 34 maps fill the same 18 prop slots (6 trees, 5 big, 7 small), with
  three 128 px ground textures and two panorama strips. A new map is a form to fill in.
- **Delivery:** a 35 KB boot, then each mode and map loads on demand. Each asset folder has its
  own cache version, loads retry with backoff, a stand-in shows while sprites load, and sprite
  memory is capped.
- **Ours:**
  - Stronger: code-made assets, clean sources, test coverage.
  - Weaker: no single density, no style normaliser, no prop-slot schema, no manifest, no retries
    or stand-ins, and every stage's code loads at boot.

---

## 5. Bugs found on the way (fix in the first ship)

1. Phone FOV is 1.2 instead of 1.45 after the drop-in (the lab's FOV is saved and restored).
2. The saved stage forgets JUNGLE ISLAND on reload (`front3d.js:41`).
3. PLAY AGAIN reloads the whole page.
4. A level-up can be picked by a key pressed in the same frame the cards open.
5. Holding Enter on the main menu starts a run.
6. One-tap REFUND ALL / START OVER / MAIN MENU.
7. The main menu overflows 1280 x 720 and 1920 x 1080.
8. HOTPLATE cannot be beaten in time, and arena spawns snap the level pace.

---

## 6. The plan

The master template's T phases stay. This puts a short fix phase first and folds each critique's
ranked proposals into the phases. Every item says what Mark will see.

**F. Fix what is broken (one ship, small).**
- The 8 bugs above.
- Boss and miniboss health from your damage (40 / 50 / 60 s, capped at 4x base), a damage-rate
  cap and "Exhausted!".
- No snack spawns in the King's arena, and only nearby gems pulled in.
- A tap lock on every card screen.
- One sound per action, and sounds on pause, map and results.

What Mark sees: fair fights that end, no lost runs from a stray tap, a menu that fits, and a
phone camera at the right width.

**T1. The look.**
1. The finishing pass (depth outline, grade, bloom, vignette) plus filtering fixes, on one stage
   first.
2. One density of 32 per unit, enforced by a suite test, plus a shared style pass for every model.
3. Pixel-sharp ground with lawn patches and tufts.
4. Cliffs as stone rows with a grass lip, on the jungle first.
5. A sky dome and a painted horizon ring.
6. Trees that sway in whole-pixel steps, with a dithered see-through.
7. One stepped light model.
8. Each stage gets its own start area and landmark vignettes.

**T2. Crowds.**
1. Remove the callbacks and garbage from the snack loop, and spread separation over frames.
2. Update far snacks less often.
3. Wanted vs live crowd with weight, plus a crowd governor.
4. Fewer parts on far snacks, then one draw per species, keeping the snacks 3D.
5. Cheaper glow.

The measurement script is re-run after each step.

**T3. Combat feel.**
1. Batched damage numbers in our pixel digits (white, gold "!", pink "!!").
2. The hit pack: a warm tint, a squash pop, knockback with a cooldown, trauma shake.
3. Fire only in range, plus a shot pool.
4. Flavour statuses and 4 to 6 kid-safe combos.

**T4. Level-ups and balance.**
1. The stat rule: add within a source, multiply across, plus a cooldown floor and armour as a
   percentage. This is the real answer to "far too easy".
2. Curated hands, with rarity that scales the card itself.
3. Reroll / skip / banish and the warning line.
4. A smooth XP curve and the early chunk factor, measured with the bot.

**T5. The run and bosses.**
1. Boss rules: no repeats, generic plus signature, anti-kite leap, impatience, hits sized to your
   health, 3 phases for Kings.
2. Then, with Mark's answer on run shape: zones inside a stage, a time of day per zone, a zone
   script, 4 random events, a kill streak, charge shrines that matter, and opt-in dares.

**T6. UI and sound.**
1. Level-up cards as rarity "cartridges" with 5 matching reveal sounds.
2. A token sheet, and a readable body font in place of Courier New.
3. The menu motion grammar.
4. A HUD rebuild into corner blocks.
5. A music director (menu, stage and boss tracks, crossfades, smooth ducks) and the mix rules.

**T7. Asset plumbing.**
1. An asset URL helper with per-folder versions and retries.
2. A manifest with sources, generated by the build.
3. Lazy stage packs.
4. A fixed prop-slot schema per stage.
5. Per-stage palettes.

Then the existing PB2 to PB7: Ultimate, build depth and fusion, living maps, allies, modes,
online.

---

## 7. Decisions for Mark

Each has a recommendation. "Go with your recommendations" is a fine answer.

| # | Question | Recommendation | Touches |
|---|---|---|---|
| 1 | Snacks: stay 3D or become pixel sprites? | **Stay 3D.** They batch well; cut parts at a distance. | |
| 2 | One pixel density of 32 per unit (revisits grain 16)? | **Yes**; the hero stays HD as the exception | A2 |
| 3 | A painted sky and horizon ring (revisits "only fog beyond the edge")? | **Yes**; it builds nothing out there | W4, P4 |
| 4 | Camera: fix the phone to 1.45 and try a PokéBonk-framed preset? | **Yes to both**, and Mark picks after playing | C2, C3 |
| 5 | Bigger maps for the five 144-unit stages? | **Later**, after the look work; the jungle already matches | |
| 6 | Run shape: zones inside a stage, or keep 7:00 stages? | **Try 3 zones of ~2:20 plus the King** on one stage first | B1, B7, B8 |
| 7 | Reroll / skip / banish back in the 3D level-up? | **Yes**, 2 / 2 / 1 per run, more from the Lab | 14.5, F4 |
| 8 | A smooth XP curve in place of the walls? | **Yes**, tuned with the bot to keep "half as fast" | B2 |
| 9 | Random events (fog, storm, golden snack, sugar rush)? | **Yes**, kid-safe, daytime-friendly | 14.6 |
| 10 | UI: keep the pixel console and apply their rules? | **Yes**, and replace Courier New with a readable body font | |
| 11 | A fusion machine later, beside chest evolutions? | **Later** (PB3) | B4 |
