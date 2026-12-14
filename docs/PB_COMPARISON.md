# PokéBonk vs Portion Control: the part-by-part comparison

Mark (2026-12-14): "Preserving and expanding on what you've done so far, part for part, piece for
piece, line of code by line of code, I want to compare all things from PB to our game.
Specifically major concepts, like the map and all therein within that topic. Enumerate those
areas of design and direction and the core essentials and markers of PB and compare our game to
that list."

**What this is.** PokéBonk's design is split into **9 domains** and **154 sub-areas**, and **1335
individual markers**. A marker is one concrete rule, number, behaviour or technique.

Every marker was read in PokéBonk's shipped code and matched to our own code:
- both sides are cited by file and line;
- each marker has a status, a gap score from 0 to 3, and the next step with its phase;
- **179 markers are ★ core essentials:** the things that make PokéBonk feel like PokéBonk;
- **135 things only we have** are listed too, because they are strengths to keep.

The nine domain files are in `docs/pb_compare/`. This page is the index, the scoreboard, the core
list and the biggest gaps.

It builds on, and corrects where the code said otherwise:
- `docs/PB_MASTER_TEMPLATE.md` (how they do it);
- `docs/PB_CRITIQUE.md` (the critique and the plan);
- `docs/pokebonk_study/` and `docs/pokebonk_critique/` (the detailed notes).

As before, we learn their methods and numbers, and we build our own. None of their code, art,
sounds or fonts is in the repo.

**Status key**

| Status | Meaning |
|---|---|
| MATCH | Same method, numbers near enough |
| PARTIAL | We have a version, but it is weaker or different in an important way |
| DIFFERENT | Different on purpose, by a decision Mark signed off |
| MISSING | We have nothing for it |
| N/A | Does not fit a kids' snack game (online, gambling, Pokémon-only) |

Gap runs from 0 (none) to 3 (the biggest difference).

---

## 1. The scoreboard

| Domain | Prefix | Markers | ★ | MATCH | PARTIAL | DIFFERENT | MISSING | N/A | Ours only | ★ at MATCH |
|---|---|---|---|---|---|---|---|---|---|---|
| [The map and world](pb_compare/01_map.md) | MAP | 125 | 17 | 30 | 51 | 13 | 30 | 1 | 16 | 0 of 17 |
| [The player, controls, camera](pb_compare/02_player.md) | PLY | 169 | 23 | 40 | 41 | 9 | 73 | 6 | 13 | 7 of 23 |
| [Enemies and spawning](pb_compare/03_enemies.md) | ENM | 146 | 24 | 31 | 65 | 9 | 27 | 14 | 15 | 0 of 24 |
| [Combat and weapons](pb_compare/04_combat.md) | CMB | 157 | 18 | 33 | 83 | 4 | 35 | 2 | 13 | 0 of 18 |
| [Progression and economy](pb_compare/05_progression.md) | PRG | 128 | 19 | 15 | 61 | 6 | 44 | 2 | 13 | 0 of 19 |
| [Run structure and bosses](pb_compare/06_run.md) | RUN | 155 | 23 | 36 | 47 | 9 | 62 | 1 | 17 | 3 of 23 |
| [Meta, modes, save, settings](pb_compare/07_meta.md) | META | 137 | 13 | 16 | 37 | 5 | 58 | 21 | 12 | 0 of 13 |
| [UI, HUD, sound, music](pb_compare/08_ui_sound.md) | UIX | 164 | 27 | 29 | 84 | 6 | 43 | 2 | 22 | 7 of 27 |
| [Tech, performance, pipeline](pb_compare/09_tech.md) | TEC | 154 | 15 | 31 | 62 | 10 | 43 | 8 | 14 | 1 of 15 |
| **All nine** | | **1335** | **179** | **261** | **531** | **71** | **415** | **57** | **135** | |

Overall: 20% MATCH, 40% PARTIAL, 31% MISSING, 5% DIFFERENT by decision, 4% N/A.

**How to read it.**
- Our MATCH rate is highest where we built deliberately against a reference: the player's
  movement, the run's big beats, and the tech basics.
- It is lowest in progression and meta, where the 3D game has not yet been given PokéBonk's
  systems.
- Most PARTIAL rows are the cheapest wins: the system exists, but a number, a rule or a finish
  is off.

---

## 2. The markers of PokéBonk: its identity, and where we stand

These 17 points are a distillation of the 179 ★ rows. If a game has these, it feels like
PokéBonk. Each lists the ★ rows behind it.

| # | The marker | Where we stand | Rows |
|---|---|---|---|
| 1 | **A map you cross in about a minute**, of terraces 2-3 hero heights high, with cliffs that read as cliffs (stone rows, a grass lip) | Jungle has the scale; the other five are 28 s across; cliffs are stretched ground | MAP-2.02, 3.02, 5.03, 5.04 |
| 2 | **One picture:** one pixel size, hard dithered edges, a dark outline around everything, two-band toon light | Five pixel sizes, soft edges, no outline, smooth light | MAP-4.01, 4.03, 11.07, 17.01, TEC-2.01, 2.02, 3.01, 3.02, 11.01 |
| 3 | **A living world:** grass in three tones, trees swaying in whole-pixel steps, woods and glades, landmark scenes spread far apart, a banded pixel sky with painted horizon rings | Glades and landmarks yes; no sway, flat sky, no horizon | MAP-4.04, 7.03, 8.04, 9.01, 11.01, 11.04, TEC-4.01 |
| 4 | **Three zones of one map**, rebuilt with a new seed, each with its own time of day and older enemies | We already re-seed per stage; no time of day, no enemy maturity | MAP-12.01, 13.01, RUN-1.01, 1.05, ENM-1.02 |
| 5 | **A 10-minute zone with a script:** a new species each minute, giants, swarm rings, stampedes, events, then a final swarm | Final swarm matches; the script is thin, the waves small, no events | ENM-1.03, 1.04, 4.03, 6.03, 6.04, RUN-2.01, 2.03, 3.01, 3.06, 12.01 |
| 6 | **Hundreds of enemies without lag:** typed storage, updating far ones less, weight instead of bodies, a crowd governor | Hard cap 300, full update for every snack, garbage every frame | ENM-5.01, 5.05, 5.07, 5.14, 8.01, 8.05, 8.08, 9.01, TEC-5.01, 7.01, 7.03, 7.06, 7.09 |
| 7 | **Hundreds of attacks from ~22 behaviours:** type sets colour, shape and status; fire only in range; halo-plus-core shots | 23 hand-made weapons, no archetype layer, 10 fire at nothing | CMB-1.01, 3.02, 5.01, 14.01 |
| 8 | **Hits that read in a crowd:** warm fading tint, squash, knockback with a cooldown, batched numbers, gold "!" crits, one red look for enemy shots | Short white blink, tiny push, most numbers dropped, gold enemy shots | ENM-11.01-11.04, 13.03, CMB-6.04, 7.02, 8.01, 8.05, 8.09, 8.10, 14.08, TEC-8.07 |
| 9 | **Statuses and named combos** on every attack | Slow / ice / zap / heat, no damage over time, no combos | CMB-9.01, 9.10 |
| 10 | **A curated level-up:** tickets, a forced weapon card, rarity that scales the card, reroll / skip / banish, "none of your weapons use this" | Flat shuffle, flat rarity, no reroll / skip / banish in 3D | PRG-3.02, 3.06, 3.10, 4.03, 4.05, 4.06, 5.01, 6.01, 6.04, CMB-4.02, META-2.03 |
| 11 | **Power that stays in check:** add within a source, multiply across; a smooth XP curve; tougher, richer early enemies | Everything multiplies (damage x90 by 5:00 vs snacks x5.4); curve with walls | PRG-1.01, 1.06, 14.01, CMB-13.03, 13.05, ENM-2.02, 2.03 |
| 12 | **Bosses that are fair and always end:** health from your damage, a rate cap, generic plus signature moves, enrage, anti-kite, hits sized to your health, King phases | Health from level (fights up to 24 min), fixed move loop, enrage matches | RUN-4.01, 5.01, 5.11, 5.12, 6.01, 6.03, 6.04, 8.01, 8.03, 9.01, 10.01 |
| 13 | **Risk you choose:** tiers, seals, the roar, greed and cursed altars, charge altars by rarity | Tiers exist; no dares, altars or seals | RUN-4.04, 11.01, 14.01, 14.08, PRG-16.01 |
| 14 | **A hero that grows:** an ultimate, evolution mid-run with its own scene, mastery across runs, an exact jump / slide / dive kit | Movement matches; no ultimate, no evolution, no mastery | PLY-1.03-1.04, 3.01, 3.03, 4.01, 5.01, 5.06, 6.01, 8.01-8.06, 9.01, 9.03, 16.01 |
| 15 | **A juicy, steady camera:** follow lag, speed FOV, trauma shake, squash on the hero, camera-relative 8 directions | Directions and the stick match; flat follow, jitter shake | PLY-6.09, 10.01, 10.07, 11.04, 11.05, 11.09, 13.01, 13.06, 14.01 |
| 16 | **A UI with a system:** a strict colour kit, physical keys, a motion grammar, a live menu scene, corner HUD, rarity cards, an input lock | Live scene, keys and logo match; no tokens, no motion, no lock | UIX-2.01-2.04, 3.01, 3.05, 4.01, 5.01, 6.01, 6.02, 6.09, 8.01, 8.13, 8.14, 10.04, 10.06, 10.13, 10.16, 11.01 |
| 17 | **Sound with meaning and order:** per-sound cooldowns, quieter repeats, pentatonic pickups, 5 loot tiers, a click on every key, a music director, menu music | Clicks match; repeats get louder, silent menu, hard cuts | UIX-13.01, 13.02, 14.01, 14.04, 15.01, 15.02, 16.04, 16.05, 16.07 |
| 18 | **A meta that pulls you back:** the Lab, run tools, achievements, dailies, medals, a coach, mastery | Lab and shop are strong and unique; no achievements, dailies, medals or coach in 3D | META-1.01, 1.04, 2.01, 2.03, 3.01, 4.01, 6.01, 6.02, 7.02, 8.03, 9.02, 9.07, 14.01, RUN-15.01, PRG-9.01, 11.01, 11.04, 13.01, 15.01 |

---

## 3. Where we are ahead (keep these)

135 things exist in our game and not in PokéBonk; the domain files list each one. The
highlights:
- **Moments:**
  - the chest roll (charge, lid, roll in midair, reveal, fly home);
  - the drop-in intro;
  - the boss WARNING arrival;
  - the evolution moment;
  - the King's defeat scene.
- **Danny's Lab:** a walk-in lab that builds itself up with every upgrade.
- **HD heroes from Mark's own concepts,** and bosses with live faces that act out every move.
- **Hand-designed maps from a design language** (MAP_DESIGN): districts, host rules, floating
  decks, rope bridges, animated water you wade through, the step pyramid. Our minimap is richer
  than theirs, which draws no terrain.
- **Painted mechs** (shapes on shapes with layered pixel paint), and snacks with faces, knees and
  elbows.
- **A 139-test suite,** a collision audit, bots and measuring tools.
- **A 101-recipe sound bank rendered at load,** which is lighter on phones than synthesising every
  sound live.

---

## 4. The biggest gaps: every ★ core essential with gap 3

| ID | Marker (what PokéBonk does) | Ours | Next |
|---|---|---|---|
| MAP-4.01 | One texel density, 13.5 per unit, for ground, cliffs and sprites (sprite 0.074 u per px) | PARTIAL | PC3.TPU = 32 everywhere; T1 |
| MAP-4.03 | Every border is a hard cut on the pixel grid with 4 x 4 Bayer dither; never a cross-fade | MISSING | pixel-stepped fills and Bayer borders; T1 |
| MAP-5.03 | Stone courses: 0.95 u rows warped by noise, random brick width per row, 3-tone cel shade, 2 px bevels, 1 px ink seams, chipped corners, dripping moss | PARTIAL | course painter; jungle first; T1 |
| MAP-5.04 | Grass lip: lawn hangs 0.22-0.77 u over each wall top per 2 px column, dark 1.5 px tip, only on walls taller than 1.2 u | MISSING | T1 |
| MAP-8.04 | Wind sway in whole atlas pixels: bend² above a stiff trunk (0.22), gust 0.35-1, wave along one wind direction, arc dip; trees 0.06-0.1, grass 0.15-0.18; x2.2 in rain or sand | MISSING | T1 |
| MAP-11.01 | Sky dome at the far plane, pixelated in 4 x 4 screen blocks, 7 flat bands with dithered seams | MISSING | sky dome; T1 |
| MAP-11.04 | Two painted panorama rings (r 480 / 455, 96 segments) locked to the camera, 3 / 4 repeats, square texels, hazed to fog at the foot | MISSING | a painted ring per stage, revisits W4 (Mark's call); T1 |
| MAP-12.01 | Time of day per zone: day, golden afternoon, dusk with stars and fireflies; each sets sky, fog, light, sun, tint, clouds, glow, stars, motes | MISSING | golden afternoon and late light inside A3 daylight; T5 |
| MAP-17.01 | Depth-edge ink outline: plum #1A1028 at 85% where a neighbour is farther by more than 1 + 0.12 x depth, fading in fog | MISSING | T1 |
| PLY-8.01 | An ULTIMATE on its own key (R): one per character, named per evolution form | MISSING | Super Move per hero, PB2 |
| PLY-8.02 | Passive charge: full in 95 s | MISSING | PB2 |
| PLY-8.06 | Firing: hit-stop 0.32 s, portrait cut-in, screen tint, music duck to 0.35, 24 sparkles converge, ring 4.5, shake 0.25, rumble | MISSING | PB2 |
| ENM-8.01 | Struct of arrays: ~80 typed arrays x 4090 slots, a free list, a gen counter per slot; zero garbage | MISSING | Typed snack store, T2 |
| ENM-8.05 | Distance LOD: < 14 u every frame, 14-24 every 2nd, > 24 every 3rd, staggered by index | MISSING | Update bands, T2 |
| ENM-8.08 | Separation for half the crowd per frame (odd / even); dense ones (>= 120 scanned) every 4th; cached push reused | MISSING | Amortise, T2 |
| CMB-7.02 | Cap 400; when full, small numbers drop and big ones push out the oldest | PARTIAL | evict small for big, then cap 200+, T3 |
| PRG-3.02 | Ticket pool: owned move below cap 2 tickets, owned passive 2, signature kit move 3 each | PARTIAL | HAND3D tickets; T4 |
| PRG-3.06 | Forced move card: after the shuffle the first move card (new or upgrade) goes to the front | MISSING | force a weapon card; T4 |
| PRG-5.01 | Per run: reroll 2, skip 2, banish 1, + Lab levels (up to +6 each) + hero mastery perks (+1 each) | MISSING | RUNTOOLS3D 2/2/1; PB3 |
| PRG-9.01 | Streak: +1 a kill, breaks after 3 s, timer frozen in menus, horde kills do not count, best streak kept | MISSING | STREAK3D; T5 |
| RUN-6.01 | HP FROM YOUR DAMAGE: raised to measured DPS x 40 / 50 / 60 s (zones 1-3), 60 s legendary, x(1 + 0.15 tier) x difficulty x(1 + 0.3 x roars), capped 4x base | MISSING | F (P1) |
| RUN-9.01 | DOMINANT: aura, 20-28 m away, purple banner, sized to 18 / 22 / 26 s of your DPS with a 10-14 s rate cap | PARTIAL | MINI_SEC 22, F |
| META-2.03 | Run tools: Reroll / Skip / Banish +1 per level, 6 levels each (reroll 100 to 550) | MISSING | Build them, unhide the rows; T4 |
| META-6.01 | Achievements: 196 in 11 groups (collection 42, adventure 29, combat 29, boss 26, feat 21, team 16, difficulty 10, rift 8, secret 7, endless 4, fusion 4), 80-6,000 dust each plus titles | MISSING | Port the 41 to 3D with a console list; PB6 |
| META-14.01 | In-run coach: ~17 lessons fired by events (first run, move, auto attacks, XP, pick an upgrade, reroll, HP, money, items, zone clock, Ultimate, evolution, last minute, guardian, seals, zone 2, sanctuary); each pauses and sets a goal | MISSING | Danny's coach, 8-10 lessons; T6 |
| UIX-8.13 | Kill-streak combo: 46 px stroked number, 5 tier colours (white, yellow, orange, red, rainbow), draining bar | MISSING | kill streak, T4 |
| UIX-11.01 | Modal input lock: clicks swallowed 400 ms, keys 600 ms, touch 600 ms (incl. a press begun before); 150 ms when a modal replaces a modal | MISSING | 450 ms lock, badges light when live, F |
| UIX-16.07 | Menu music from boot: preloaded, starts on first input, seasonal, pickable and saved | MISSING | LAB theme from first tap, F |
| TEC-2.01 | EffectComposer: render → depth outline → one merged pass (tint, grade, bloom, vignette); a "lite" pass without bloom | MISSING | finishing pass, T1 |
| TEC-2.02 | Depth outline: edge where a neighbour's view depth jumps by > 1 + 0.12 x depth; plum #1A1028 at 0.85; fades out with the fog; none past 300 u | MISSING | depth-outline PostProcess, T1 |
| TEC-4.01 | A pixel sky dome: shader sphere r 500, quantised (uPx 4): banded gradient, cel clouds, sun disc, per-map extras (peaks, storm, canopy, birds) | MISSING | sky dome, T1 |
| TEC-7.06 | Distance bands: under 14 u every frame, 14-24 u every 2nd, over 24 u every 3rd; staggered; banked dt forced at 0.08 s | MISSING | update bands, T2 |
| TEC-8.07 | Damage numbers: an instanced glyph atlas (21 glyphs at 64 px, outlined), 3,000 slots, 400 shown, depth test off | PARTIAL | pixel-digit batch, T3 |
| TEC-11.01 | One texel density, about 13.5 texels per unit, for every family | PARTIAL | one density of 32 + suite test, T1 |

34 rows. Every other ★ row is in section 9, and every row of every domain is in its file.

---

## 5. Bugs and loose ends found by the comparison (phase F)

New since the critique's list of 8:
1. **A thrown error freezes the game for good.** The render loop has no guard, so one bad frame
   stops everything. PokéBonk ends the run and saves after repeated failures. (TEC-6.05)
2. **Boss moves ignore the tier's damage multiplier.** Only HOTPLATE and the Crusher hit harder on
   Hard and Super. (RUN)
3. **A second scripted miniboss overwrites the first** while the first is still alive (`miniE`).
   (RUN)
4. **A faster win never shows:** the record keeps the longest time. (META)
5. **MAIN MENU from the pause does not count the run.** (META)
6. **Every coin re-saves the whole profile.** (META-10)
7. **Leftover save keys:** `pc3d.best`, `pc3d.won` and `pc3d.cleared` are still written. (META)
8. **THE UNDERGROUND is still in the stage picker** though F11 put it on pause. (META)
9. **CLASSIC TRACKS plays the city songs on every stage.** (UIX)
10. **The lab's BUILD key stays gold with no gold to spend.** (UIX)
11. **No invulnerability after a card closes,** so you can be hit the instant play resumes. (PLY)
12. **`itch/PAGE.md` still describes the 2D game.** (META)
13. **The glTF loader and `skin3d.js` load on every boot** though both are only used behind a flag
    or setting. (TEC)
14. **No `isFinite` guards** anywhere in `src3d`. (TEC-15)

Still open from the critique:
- the phone FOV (1.2, not 1.45);
- JUNGLE ISLAND not remembered on reload;
- PLAY AGAIN reloading the page;
- no tap lock on cards;
- held Enter starting a run;
- one-tap REFUND ALL / START OVER / MAIN MENU;
- the menu overflowing a laptop screen;
- HOTPLATE never dying;
- the arena level burst.

---

## 6. Corrections to the earlier documents

The comparison read the code more closely than the study did. These replace the earlier claims:

**PokéBonk's code**
- **Player code** lives in `dexmoves.js` (lines 2204-4045), not `main.js`.
- **The cheap "horde" fodder** spawns only in a team mode, not in the normal stage director. Their
  spawn throttle never binds.
- **Hit squash** is 0.6 on direct hits and 0.4 on secondary ones.
- **Damage numbers** show the summed damage only, with no hit count.
- **Enemy shots** are stopped by cover.
- **Effect budgets** (bursts, telegraphs, statuses) cap what starts in each window.
- **A legendary's ultimate** fires 2 s into phase 3 and then every 14 s (not a 9-16 s timer).
- **"About 7 colours"** is their core palette. Their stylesheet holds 995 colour values; the order
  comes from routing every component through a few variables.
- **Their density setting** thins particles, not decorations.

**Our game**
- **Zones:** our next stage in a tier already rebuilds the same map with a new seed, which is how
  PokéBonk does zones. What is missing is the per-zone look.
- **Cliff painter:** we already have a cliff-rock painter, but it only runs on sections named park
  or plaza, so the map-kit stages never use it.
- **Wasted shots:** 10 of our 23 weapons fire into empty air (an earlier count said 18).
- **Sound bank:** it has 101 recipes (not 64), and music dips are triggered by 10 sounds.

---

## 7. New questions for Mark from the comparison

These add to the 11 in `PB_CRITIQUE.md` section 7.

12. **One gold wallet, or two currencies?** Today every coin goes straight to the shop wallet, so a
    chest bought mid-run spends shop money. PokéBonk keeps run gold separate and pays a meta
    currency at the end.
    - Recommendation: **keep one wallet** (F4), but give chests a steep in-run price curve, plus
      a small win and boss bonus.
13. **A hero ULTIMATE** (PB2)?
    - Recommendation: **yes**, a "Super Move" per hero on its own button.
14. **Hero growth mid-run** ("suit upgrades" at set levels, with a short scene) and **hero
    mastery** across runs?
    - Recommendation: **yes, later** (PB3 / PB6).
15. **Achievements, daily jobs and medals in 3D?**
    - Recommendation: **yes.** Port the 41 achievements, add 3 daily jobs seeded by the date (no
      server), and medal times on each stage card.
16. **An in-run coach** (Danny teaches 8-10 lessons on a first run)?
    - Recommendation: **yes** (T6).

---

## 8. What this changes in the plan

Nothing moves out of order; the plan gains detail. Each phase now has a numbered list of rows to
close, and the next steps in the domain files carry the phase tags.

- **F** gains the frame-loop guard, the boss tier damage bug, the miniboss overwrite and the
  record and save bugs.
- **T1** is MAP-4/5/8/11/17 and TEC-2/3/4/11.
- **T2** is ENM-5/8/9 and TEC-5/7.
- **T3** is CMB-3/5/6/7/8/9/14, ENM-11/13 and PLY-6/10/11.
- **T4** is PRG-1/3/4/5/6/14 and CMB-4/13.
- **T5** is RUN-1-6/8-15 and MAP-12/13.
- **T6** is UIX and META-14.
- **PB2** is the ultimate.
- **PB3** is hero growth, kits and fusion.
- **PB6** is META-4/6/8/9.

---

## 9. Every ★ core essential, by domain


### The map and world (MAP)

| ID | Marker | Status | Gap | Next |
|---|---|---|---|---|
| MAP-2.02 | About 53-57 s to cross on foot: 6.3 u/s, ~1.8 u hero, ~200 hero heights wide | PARTIAL | 2 | jungle already right; scale others with D5; T5 |
| MAP-3.02 | Terraces 4.6 u (2-3 hero heights); a noise sets each step's softness (0.035-0.435), so sheer cliffs and grassy slopes share a map | DIFFERENT (W9, E2) | 2 | steeper built walls on the jungle (critique 4B); T1 |
| MAP-4.01 | One texel density, 13.5 per unit, for ground, cliffs and sprites (sprite 0.074 u per px) | PARTIAL | 3 | PC3.TPU = 32 everywhere; T1 |
| MAP-4.03 | Every border is a hard cut on the pixel grid with 4 x 4 Bayer dither; never a cross-fade | MISSING | 3 | pixel-stepped fills and Bayer borders; T1 |
| MAP-4.04 | Procedural lawn: the tile's average colour in 3 flat tones over 2-octave noise patches (cuts 0.38 / 0.6, dithered) | PARTIAL | 2 | 3 tones in noise patches; T1 |
| MAP-5.03 | Stone courses: 0.95 u rows warped by noise, random brick width per row, 3-tone cel shade, 2 px bevels, 1 px ink seams, chipped corners, dripping moss | PARTIAL | 3 | course painter; jungle first; T1 |
| MAP-5.04 | Grass lip: lawn hangs 0.22-0.77 u over each wall top per 2 px column, dark 1.5 px tip, only on walls taller than 1.2 u | MISSING | 3 | T1 |
| MAP-7.03 | Woods and glades: trees only where noise (freq 0.025) > -0.1; small props in drifts (0.05 > -0.15) | PARTIAL | 1 | noise glades in the park woods too; T1 |
| MAP-8.04 | Wind sway in whole atlas pixels: bend² above a stiff trunk (0.22), gust 0.35-1, wave along one wind direction, arc dip; trees 0.06-0.1, grass 0.15-0.18; x2.2 in rain or sand | MISSING | 3 | T1 |
| MAP-9.01 | 4-6 landmark vignettes a map, placed by best-of-40 farthest-point sampling (35 u from centre, flat within r) | DIFFERENT (W2, S6) | 1 | keep fixed; add 2-3 roaming vignettes per recipe; T1 |
| MAP-10.01 | Each interactable is the best of 30 spots by distance to landmarks and every placed thing; same kind counts x0.5, same group x0.65 (spread wider) | PARTIAL | 2 | farthest-point dealing; T5 |
| MAP-11.01 | Sky dome at the far plane, pixelated in 4 x 4 screen blocks, 7 flat bands with dithered seams | MISSING | 3 | sky dome; T1 |
| MAP-11.04 | Two painted panorama rings (r 480 / 455, 96 segments) locked to the camera, 3 / 4 repeats, square texels, hazed to fog at the foot | MISSING | 3 | a painted ring per stage, revisits W4 (Mark's call); T1 |
| MAP-11.07 | Toon light: 2 hard bands (N.L > 0.02, > 0.58), Bayer edge, shade keeps 30% of sun, sky term in thirds | PARTIAL | 2 | one stepped light model; T1 |
| MAP-12.01 | Time of day per zone: day, golden afternoon, dusk with stars and fireflies; each sets sky, fog, light, sun, tint, clouds, glow, stars, motes | MISSING | 3 | golden afternoon and late light inside A3 daylight; T5 |
| MAP-13.01 | Each zone rebuilds the same map from the same rules with a new seed (seed + stage x 7919) and a new look | PARTIAL | 1 | add the per-zone look; T5 |
| MAP-17.01 | Depth-edge ink outline: plum #1A1028 at 85% where a neighbour is farther by more than 1 + 0.12 x depth, fading in fog | MISSING | 3 | T1 |

### The player, controls, camera (PLY)

| ID | Marker | Status | Gap | Next |
|---|---|---|---|---|
| PLY-1.03 | Signature KIT: 4 own moves per character, offered at player level 0 / 2 / 4 / 7 with 3x weight | PARTIAL | 2 | 4-weapon kits per hero, PB3 |
| PLY-1.04 | Signature PASSIVE per character: stat mods plus a behaviour (fire hoof prints, a yawn every 6 s) | MATCH | 0 | keep |
| PLY-3.01 | Walk speed 6.3 u/s x moveSpeed: about 3.5 hero heights a second | MATCH | 0 | keep (M3) |
| PLY-3.03 | Near-instant ground response: velocity blends at about 44/s toward the target | MATCH | 0 | keep |
| PLY-4.01 | Jump: v 11 x sqrt(jumpHeight), gravity 30: peak 2.0 u (1.1 hero heights), airtime 0.73 s | MATCH | 0 | keep |
| PLY-5.01 | SLIDE: 0.55 s, starts at 1.9x speed in the INPUT direction, decays exp(-2.2t): about 3.8 u | PARTIAL | 1 | burst-then-decay, use stick dir, T3 |
| PLY-5.06 | DIVE-SLAM: the slide key in the air (over 1.2 u up) dives at 34 u/s | MISSING | 2 | ground pound on slide-in-air, T3 |
| PLY-6.01 | Hit i-frames 0.45 s | MATCH | 0 | keep |
| PLY-6.09 | Hurt feedback pack: flash, hurt pose 0.3 s, squash 0.5, red number, chroma kick, shake 0.12, rumble, screen flash, sound | PARTIAL | 2 | hurt pose, screen flash, squash, T3 |
| PLY-8.01 | An ULTIMATE on its own key (R): one per character, named per evolution form | MISSING | 3 | Super Move per hero, PB2 |
| PLY-8.02 | Passive charge: full in 95 s | MISSING | 3 | PB2 |
| PLY-8.06 | Firing: hit-stop 0.32 s, portrait cut-in, screen tint, music duck to 0.35, 24 sparkles converge, ring 4.5, shake 0.25, rumble | MISSING | 3 | PB2 |
| PLY-9.01 | The character EVOLVES mid-run at set levels (per roster; branch choice for some) | MISSING | 2 | "suit upgrades" at levels, PB3 |
| PLY-9.03 | Evolution cinematic 3.6 s: camera 3.6 u at pitch 0.22 orbiting, old / new forms flicker faster, beam, rings, music duck, 2.6 s i-frames | MISSING | 2 | a growth moment (reuse evolveMoment), PB3 |
| PLY-10.01 | 8-direction sheets; the row is picked relative to the CAMERA so turning the camera turns the hero | MATCH | 0 | keep |
| PLY-10.07 | Squash / stretch: jump -0.5, land 0.6, hurt 0.5, slide 0.4, decays 10/s | MISSING | 2 | sprite squash, T3 |
| PLY-11.04 | Speed FOV: +0.8 deg per u/s above 8, up to +10, eased at 6/s | MISSING | 2 | sprint / slide FOV, T3 |
| PLY-11.05 | Exponential follow: XZ rate 18, Y rate 10 | PARTIAL | 1 | rate-18 follow, T3 |
| PLY-11.09 | Trauma shake: trauma squared x 0.3 on smooth sine waves at 26 Hz, decays 2/s, capped 0.7, distance falloff 40 u | PARTIAL | 2 | trauma shake, T3 |
| PLY-13.01 | Floating stick where the left thumb lands (left 42% of the screen) | MATCH | 0 | keep (C4) |
| PLY-13.06 | Buttons: JUMP, SLIDE, LOCK, ULT ring, FORM, ACT, incense, bag, potion, PAUSE, AIM, fullscreen | PARTIAL | 1 | ULT button with PB2, fullscreen, T6 |
| PLY-14.01 | Auto-aim: nearest in range WITH line of sight; healers / shielders first | PARTIAL | 1 | sight check + priority snacks, T3 |
| PLY-16.01 | Per-character FRIENDSHIP XP a run: 8 / min + 2 sqrt(kills) + 15 a boss (cap 12) + win 60 x (1 + tier) | MISSING | 2 | hero mastery, PB3 |

### Enemies and spawning (ENM)

| ID | Marker | Status | Gap | Next |
|---|---|---|---|---|
| ENM-1.02 | Zone maturity: zone 1 babies only, zone 2 up to middle forms, zone 3 adults plus strong one-stage species (BST 420+) | PARTIAL | 2 | Grown-up roster per zone, T5 |
| ENM-1.03 | Species arrive as "cards": 3 at the start, then one about every 0.8-1.2 min from 1:00 to 9:36 | PARTIAL | 1 | Card draw per minute, T2 |
| ENM-1.04 | Newest card weight 1.4, every older card x0.85, so the mix leans to the newest arrival | PARTIAL | 1 | Decay weights, T2 |
| ENM-2.02 | Zone HP curve (1 + 0.3m + r x max(0, m-1.5)^2) x [1, 5.5, 13, 20]: about x15 over 10 min | PARTIAL | 2 | Steeper curve, T4 |
| ENM-2.03 | Early "chunk": HP x2.4 at 0:00 sliding to x1.35 at 8:00, XP +35% of the extra | DIFFERENT | 1 | keep B3; try chunk factor, T4 |
| ENM-3.02 | Ranged: backs off under 8 u, strafes sideways 8-13 u, faces you under 18 u | PARTIAL | 1 | Add the strafe, T3 |
| ENM-3.03 | Charger: wind-up (locks direction, slows to 15%, squash 0.4, dust), dash 2.4x, recover 0.6x, every 2.5-4.5 s | PARTIAL | 2 | Wind-up tell + locked dash, T3 |
| ENM-4.02 | Elite look: a pulsing 1-texel GOLD outline in the shader | PARTIAL | 1 | Pulsing outline, T1 |
| ENM-4.03 | Alpha: a giant (x22 HP, x2 size, x1.8 dmg, x25 XP), evolved form, banner + alarm, at 2:30 / 5:30 / 8:00 | PARTIAL | 1 | A giant of the current roster, T5 |
| ENM-5.01 | Credit income per s = 0.7 + 0.014T + 0.5(T/60)^1.75 (0.7 / 2.0 / 13.3 / 37 at 0 / 1 / 5 / 10 min) | DIFFERENT | 1 | keep (V3, B1: the VS 15:00 schedule); credits optional, T2 |
| ENM-5.05 | Wanted cap vCap = (10 + 0.65T + 4.5(T/60)^2) x (1 + 0.6(zone-1)) x tier (54 / 317 / 850 at 1 / 5 / 10 min) | PARTIAL | 1 | keep B3 shape, T2 |
| ENM-5.07 | Weight = vCap / liveCap: each spawn carries it as HP x w and XP x w; one body stands in for several | MISSING | 2 | Wanted vs live with weight, T2 |
| ENM-5.14 | FPS governor: every 2 s, under 45 fps with crowd >= 85% of cap, cap x0.85 (floor 500); 3 good windows at 55+ -> +50 | MISSING | 2 | Crowd governor, T2 |
| ENM-6.03 | SWARM ring: 40 (early) or 46 + 12 x zone at once, a full circle at 26 +- 2 u, HP x0.6, banner + alarm | PARTIAL | 1 | Bigger, weaker rings with a banner, T5 |
| ENM-6.04 | STAMPEDE: 30 or 34 + 8 x zone in rows of 17, 2.2 u apart, from 34 u behind, x1.9 speed, x0.8 HP, x1.3 dmg, banner + shake 0.3 | PARTIAL | 1 | Wider herd with a banner, T5 |
| ENM-8.01 | Struct of arrays: ~80 typed arrays x 4090 slots, a free list, a gen counter per slot; zero garbage | MISSING | 3 | Typed snack store, T2 |
| ENM-8.05 | Distance LOD: < 14 u every frame, 14-24 every 2nd, > 24 every 3rd, staggered by index | MISSING | 3 | Update bands, T2 |
| ENM-8.08 | Separation for half the crowd per frame (odd / even); dense ones (>= 120 scanned) every 4th; cached push reused | MISSING | 3 | Amortise, T2 |
| ENM-9.01 | One instanced quad per species sheet: draws = species on screen + 1 shadow | PARTIAL | 2 | Far parts off, then baked walk, T2 |
| ENM-11.01 | Hit tint: warm red (1.5, 0.45, 0.4) at 75%, fading 6/s (~0.17 s); white only while dying | PARTIAL | 2 | Warm fading tint, T3 |
| ENM-11.02 | Hit squash 0.6, decays exp(-10t): wider and shorter | MISSING | 2 | Hit pop, T3 |
| ENM-11.03 | Knock impulse 1.5 x 4 = 6 u/s (x2.5 for knock moves) x class factor, 0.6 s cooldown: ~0.9 u of travel | PARTIAL | 2 | Bigger knock + cooldown, T3 |
| ENM-11.04 | Death: 0.35 s in the hurt pose, then a per-texel dissolve with a hot white-yellow edge at 2.2x (embers in the bloom) | PARTIAL | 1 | Glowing break-up, T3 |
| ENM-13.03 | Every hostile shot has ONE look: dark core, red halo, pale-pink centre | PARTIAL | 2 | One red hostile look, T3 |

### Combat and weapons (CMB)

| ID | Marker | Status | Gap | Next |
|---|---|---|---|---|
| CMB-1.01 | About 22 behaviour archetypes + 4 specials; each is one data record (dmg, cd, count, area, speed, dur, pierce, label, desc, upgradable `stats` list); hundreds of moves reuse them | PARTIAL | 2 | PC3.ARCH layer under the 23, PB3 |
| CMB-3.02 | FIRE ONLY IN RANGE: with no target the move waits 0.15-0.25 s and checks again; no cooldown spent on air | PARTIAL | 2 | wait 0.2 s in all 10, T3 |
| CMB-4.02 | Each level: +8% damage plus 2 random upgrades from the archetype's list (3 at rarity factor 1.6+) | PARTIAL | 2 | rolled steps inside the authored frame, T4 |
| CMB-5.01 | One pool of 3,000 shots in typed arrays with a free list | PARTIAL | 2 | typed pool, T3 |
| CMB-6.04 | Melee, beam and dash call groupHit per snack, then one flushGroup: one hit with a `times` count | MISSING | 2 | batch per cast, T3 |
| CMB-7.02 | Cap 400; when full, small numbers drop and big ones push out the oldest | PARTIAL | 3 | evict small for big, then cap 200+, T3 |
| CMB-8.01 | Hit flash = 1, decaying 6/s (about 0.17 s), a warm red tint at 75%; white kept for deaths | PARTIAL | 2 | warm fading tint, T3 |
| CMB-8.05 | Knockback: impulse = knock x stat x class x 4 along the hit, clamped to max(3, speed) x 2 x sqrt(stat) | PARTIAL | 2 | about 0.8 u + clamp, T3 |
| CMB-8.09 | Hit-stop only for big beats, as time x0.08 (boss kill 0.5 s, ultimate 0.32, totems 0.25, set pieces 0.06-0.12) | PARTIAL | 1 | freeze to x0.08 scale, T3 |
| CMB-8.10 | Trauma shake: add = s x 0.55 x (1 - d/40) x setting; cap 0.7, or 0.22 for adds under 0.15; offset trauma^2 x 0.3 on three sines; decay 2/s | PARTIAL | 2 | trauma model, T3 |
| CMB-9.01 | 13 statuses (burn, poison, paralysis, freeze, sleep, confusion, wet, curse, heal-block, charm, root, knock, stun); every move carries one (its own, or the type's at 12%) | PARTIAL | 2 | 4-5 flavour statuses, T3 |
| CMB-9.10 | Seven named reactions with popups (0.25 s per kind): wet+electric x1.5 arcs to 12 wet within 9; burn+water x1.4; burn+grass x1.3 spreads; frozen+heavy "Shatter" x2.6 splash; poison+fire x1.4+; para+psychic x1.6; charm+dragon x2 | PARTIAL | 2 | 4-6 kid-safe combos ("Brain freeze!", "Sizzle!"), T3 |
| CMB-11.04 | Conditional damage inside the hit: Binding Band x1.2 vs crowd-controlled; Metronome +2%/s unhit to +40%; Lagging Tail slow moves hit harder; Zoom Lens far +4%; Razor Claw close crits; healthy-target and status-target bonuses | MISSING | 2 | 4-5 kid-clear conditionals, PB3 |
| CMB-12.01 | FUSION: two moves both at level 8 fuse at a map structure (Bill's Machine) into one slot | DIFFERENT | 1 | keep (B4); lab fusion later, PB3 |
| CMB-13.03 | THE COMBINE RULE: all flat adds first; per layer, penalties multiply on their own and bonuses sum into x(1 + sum); layers multiply | PARTIAL | 2 | the rule, T4 |
| CMB-13.05 | SAFETY VALVE: visual radius min(3.4, 1.25 x area^0.9); area past the cap becomes damage x(excess/3.4)^0.7; cooldown under 0.3 s becomes damage x0.3/max(0.12, cd) | MISSING | 1 | valve on area + cd, T4 |
| CMB-14.01 | A player shot = an additive halo 1.9x at 55% + a core (a soft blob 0.8x, or the type shape at 1x spinning 3 rad/s, 14 with Spin) | PARTIAL | 1 | coloured 1.9x halo, T3 |
| CMB-14.08 | HOSTILE LOOK: every enemy shot the same: dark core, red halo 1.5x at 45%, pale pink centre | PARTIAL | 2 | one red hostile look, T3 |

### Progression and economy (PRG)

| ID | Marker | Status | Gap | Next |
|---|---|---|---|---|
| PRG-1.01 | XP to next = round(8 + 5.5L + L^1.8): 15, 22, 32, 54 @5, 126 @10, 338 @20; smooth, no walls | PARTIAL | 2 | XP3D smooth curve, K by bot; T4 |
| PRG-1.06 | Early chunk factor: plain spawns HP x(1.35 + 1.05 x max(0, 1 - t/480)), XP x(1 + 0.35 x bonus): x2.4 HP, x1.49 XP at 0:00 | MISSING | 2 | CHUNK knob, bot-tuned; T4 |
| PRG-2.01 | 4 gem looks by value (<4, 4-11, 12-39, 40+): colour + size .62/.78/.98/1.25, glow, twinkle; 12+ bursts and rings on pickup and pulses the XP bar | PARTIAL | 1 | 4 looks + big-gem pop; T6 |
| PRG-3.02 | Ticket pool: owned move below cap 2 tickets, owned passive 2, signature kit move 3 each | PARTIAL | 3 | HAND3D tickets; T4 |
| PRG-3.06 | Forced move card: after the shuffle the first move card (new or upgrade) goes to the front | MISSING | 3 | force a weapon card; T4 |
| PRG-3.10 | Empty hand: no window; heal 20% + 15 gold + a tiny permanent "training" bonus (7 stats, value / min(3, 1 + n/25)); one banner | PARTIAL | 2 | quiet auto-reward; T4 |
| PRG-4.03 | Ramp: power = level + luck/8 + 12 x (zone - 1); Rare fades in 3-10, Epic 8-18, Legendary 14-26 (none Rare+ at L2) | MISSING | 2 | RAMP knob; T4 |
| PRG-4.05 | Rarity multiplies THIS card's numbers x1 / 1.2 / 1.45 / 1.75 / 2.1 | PARTIAL | 2 | scale the card; T4 |
| PRG-4.06 | Move level: flat +8% damage plus 2 random stats from its archetype (3 at Epic+): dmg +22%, cd -8% (cap -25%), area +15%, speed +15%, dur +20%, crit +5%, +1 shot (+2 Epic+), +1 pierce | PARTIAL | 2 | keep steps, x rarity, Epic+ extra step; T4 |
| PRG-5.01 | Per run: reroll 2, skip 2, banish 1, + Lab levels (up to +6 each) + hero mastery perks (+1 each) | MISSING | 3 | RUNTOOLS3D 2/2/1; PB3 |
| PRG-6.01 | Exact numbers on every line ("+22% damage", "-8% cooldown"), already rarity-scaled | PARTIAL | 1 | numbers in plain words (F9); T4 |
| PRG-6.04 | "Affects: your moves" / "None of your moves use it" for class damage, projectiles, shot speed, area, duration (cards and item tips) | MISSING | 2 | "Helps: X" / "None of your weapons use this"; T4 |
| PRG-9.01 | Streak: +1 a kill, breaks after 3 s, timer frozen in menus, horde kills do not count, best streak kept | MISSING | 3 | STREAK3D; T5 |
| PRG-11.01 | Paid chest price 18 x (1.22^n + steps/30) x 1.12^(n-12): 18, 43, 69, 96, 124, 154, 185, 219, 256, 297, 341 (11th), 2,206 (16th); first 10 cost 1,461 | PARTIAL | 2 | steep CHEST_PRICE curve; PB4 |
| PRG-11.04 | Free chests: 3 placed a zone, the FIRST elite of each zone, challenge wins, alpha kills, events; free ones do not raise the price | PARTIAL | 1 | first golden snack = sure chest; T5 |
| PRG-13.01 | Rewards pay a share of xpNext: 35% (golden fish, beast gift, an event), 30% (blackout, bird), 50% (cage), 8% (bowling), 6% (presents) | MISSING | 2 | XP_SHARE rewards; T5 |
| PRG-14.01 | Enemy HP by clock: zone 1 x1 -> x4.3 (5:00) -> x14.8 (10:00); zone bases 1 / 5.5 / 13; smooth | PARTIAL | 2 | smooth growth; T4 |
| PRG-15.01 | Stardust = kills on a falling scale + time/12 s (cap 30 min) + overtime + 60 a zone + 60 a boss + 10 an alpha + 300 a win, x(1 + 0.5 tier); ~800-1,000 a win | DIFFERENT | 1 | add a small win/boss bonus (F4); PB4 |
| PRG-16.01 | Greed altar (1 a zone): +20% difficulty, +25% XP, +25% gold for the run | MISSING | 2 | GREEDY GNOME; T5 |

### Run structure and bosses (RUN)

| ID | Marker | Status | Gap | Next |
|---|---|---|---|---|
| RUN-1.01 | A classic run = 3 zones of ONE map, each rebuilt with seed + stage x 7919, then the final boss | PARTIAL | 2 | 3 zones per stage (Decision 6), T5 |
| RUN-1.05 | Each zone has its own time of day: morning, golden afternoon, twilight with stars | MISSING | 2 | morning / noon / golden list per stage (A3 holds), T5 |
| RUN-2.01 | A 10:00 countdown per zone | DIFFERENT (B1) | 1 | show time LEFT, T6 |
| RUN-2.03 | FINAL SWARM at 0:00: banner, spawn credits x6, elite packs of 6 (2/s chance), HP x6^min, damage x2.5^min, speed +8%/min to x1.6, spawns 16-24 m | MATCH | 0 | keep; retune in T5 |
| RUN-3.01 | A per-zone timeline built at zone start and fired by zone time; Endless uses repeating beats with intervals | PARTIAL | 1 | one ZONE_SCRIPT3D list, T5 |
| RUN-3.06 | Hordes: SWARM ring of 46 + 12 x zone at 26 m (HP x0.6) at 235 / 200 and 390 s; STAMPEDE line of 34 + 8 x zone (HP x0.8, damage x1.3) at 520 s | PARTIAL | 1 | add the stampede line, T5 |
| RUN-4.01 | The guardian sleeps at a MONUMENT 55-97% of the way to the edge, on the minimap from the start; you wake it with interact | PARTIAL | 1 | monument from the start, T5 |
| RUN-4.04 | CHALLENGE SEALS: up to 3 of 3 seeded offers before the fight: Fury (enraged at 2.6 s), Swift (+25% rate, tells x0.85), Anti-heal (x0.25), Horde (6 elites every 8 s), Clock (1.5x planned time or lose the seal loot), Double Team (2 elite copies at 50%); each kept = +1 free chest, +0.1 Overtime | MISSING | 2 | kid DARES at the portal, T5 / PB1 |
| RUN-5.01 | A shared GENERIC move alternates with the species' SIGNATURE (`sigNext`) | PARTIAL | 2 | shared pool + signatures, PB1 |
| RUN-5.11 | ENRAGE at 50% (55 / 60% Hard / Nightmare): "Fury!" banner, speed x1.2, timers x1.35, shoves you if within 10 m, 1.4 s pause, escorts at 0.6 s | MATCH | 0 | keep; tier threshold T5 |
| RUN-5.12 | ANTI-KITE: more than 18 m away for 2.5 s and it LEAPS onto you (the timer decays 2x when close) | MISSING | 2 | gold leap after 2.5 s past ~560 px, PB1 |
| RUN-6.01 | HP FROM YOUR DAMAGE: raised to measured DPS x 40 / 50 / 60 s (zones 1-3), 60 s legendary, x(1 + 0.15 tier) x difficulty x(1 + 0.3 x roars), capped 4x base | MISSING | 3 | F (P1) |
| RUN-6.03 | DAMAGE-RATE CAP: at most max HP / 25-35 s per second for guardians (10-14 s Dominant, 6-8 s Summoner), 3 s burst bank | MISSING | 2 | F |
| RUN-6.04 | BOSS HIT FLOOR: a strike takes at least 8% max HP (x1.2 / x1.4 Hard / NM, x1.15-1.25 sanctuary), at most 34% (60% for big ones); evasion counts half | MISSING | 2 | HIT_MIN 0.1 / HIT_MAX 0.34, PB1 |
| RUN-8.01 | 3 NAMED PHASES at 66% and 33% with a "Phase 2: name" banner and an arena subtitle | MISSING | 2 | King phases, PB1 |
| RUN-8.03 | BARRIER: HP cannot fall below a line that slides from the phase top to its bottom over 18 s ("Barrier!") | MISSING | 2 | PHASE_MIN 15, PB1 |
| RUN-9.01 | DOMINANT: aura, 20-28 m away, purple banner, sized to 18 / 22 / 26 s of your DPS with a 10-14 s rate cap | PARTIAL | 3 | MINI_SEC 22, F |
| RUN-10.01 | Every heavy attack is a ground shape first (circle, lane, cross, ring), then it lands | MATCH | 0 | keep (F18) |
| RUN-11.01 | CHARGE ALTARS by rarity: 8 / 14 / 22 / 35 s, circle 6 to 4.5 m, progress drains 6-3/s when you leave, 3 pick 1 (gold 4 pick 2), epic / gold call 4 / 6 waves; ~30% rare, ~15% epic, gold chance min(30%, 20% x sqrt luck); ring colour = rarity | PARTIAL | 2 | SHRINE3D tiers, T5 |
| RUN-12.01 | Four global events, each once a run, weighted (golden one 0.8), blocked by a boss or another event; banner + sky blend in 3 s; 25-45 s | MISSING | 2 | T5 (Decision 9) |
| RUN-14.01 | ONE tier table (Normal / Hard / Nightmare) that every system reads | PARTIAL | 2 | T5 |
| RUN-14.08 | KEY-IN DIFFICULTY inside the run, all opt-in and paid in loot: roar, seals, greed, cursed altar, cursed chests, rift cards | MISSING | 2 | DARES, T5 |
| RUN-15.01 | MEDALS per map and tier: Bronze any clear, Silver 21:00, Gold 15:00, Champion 10:30 (+3:00 on 4-zone maps), x(1 + 0.05 tier); rewards 80 / 150 / 250 / 400 dust x(1 + 0.5 tier) | MISSING | 2 | medals on our clock, T5 / PB6 |

### Meta, modes, save, settings (META)

| ID | Marker | Status | Gap | Next |
|---|---|---|---|---|
| META-1.01 | Two currencies: in-run money buys balls and shop items; Stardust, the meta currency, is paid once at the end | PARTIAL | 2 | Decide one wallet vs a run-end Lab payout; PB6 |
| META-1.04 | Results itemise the payout: run dust, shiny dust, medal dust, new-best flags, friendship gain, task progress, who joined | PARTIAL | 2 | Itemised results + NEW BEST + next buy; T6 |
| META-2.01 | The Lab: 27 permanent upgrades; price = round-to-5(base x growth^level x 0.85), growth 1.13-1.6 per row | PARTIAL | 1 | Keep VS fee; deepen rows; PB6 |
| META-2.03 | Run tools: Reroll / Skip / Banish +1 per level, 6 levels each (reroll 100 to 550) | MISSING | 3 | Build them, unhide the rows; T4 |
| META-3.01 | The League: ~386 members; each is unlocked by a challenge (win with X, defeat N), then shows up in runs to be caught | DIFFERENT | 2 | In-run RESCUES unlock the hidden three (ask Mark); PB6 |
| META-4.01 | Friendship per member: XP a run = 8/min + 2 x sqrt(kills) + 15 per boss (cap 12) + win 60 x (1 + tier) | MISSING | 2 | Hero mastery levels; PB6 |
| META-6.01 | Achievements: 196 in 11 groups (collection 42, adventure 29, combat 29, boss 26, feat 21, team 16, difficulty 10, rift 8, secret 7, endless 4, fusion 4), 80-6,000 dust each plus titles | MISSING | 3 | Port the 41 to 3D with a console list; PB6 |
| META-6.02 | Daily tasks: 3 a day from a date-seeded pool (pop 500, play 2, open 6 balls, break 8 rocks, survive 8 min...), 60 / 100 / 160 dust, 1 reroll | MISSING | 2 | 3 daily "snack jobs" seeded by the date, no server; PB6 |
| META-7.02 | Map chain: winning a map opens the next (forest, desert, coast, glacier...) | PARTIAL | 2 | Ask Mark: open the next stage with a Tier 1 win; PB6 |
| META-8.03 | Time medals on a win: Bronze any, Silver at most 1,260 s, Gold 900 s, Champion 630 s (+180 on big maps, +5% a tier); medal dust 80 / 150 / 250 / 400 x (1 + 0.5 tier) | MISSING | 2 | Medal times per stage, shown on the stage card; PB6 |
| META-9.02 | Survival / Endless: no zones, an endless horde, a boss every 5 min, its own board by time | PARTIAL | 2 | Survival with kings every 5 min; PB6 |
| META-9.07 | Daily Mutation: a date-seeded twist (Metronome, Dynamax wilds, Candy Fever, Glass...), same map, seed and tier for all; no unlock, no bag; 60-300 dust by progress | MISSING | 2 | "Snack of the Day" twist seeded by the date, no server; PB6 |
| META-14.01 | In-run coach: ~17 lessons fired by events (first run, move, auto attacks, XP, pick an upgrade, reroll, HP, money, items, zone clock, Ultimate, evolution, last minute, guardian, seals, zone 2, sanctuary); each pauses and sets a goal | MISSING | 3 | Danny's coach, 8-10 lessons; T6 |

### UI, HUD, sound, music (UIX)

| ID | Marker | Status | Gap | Next |
|---|---|---|---|---|
| UIX-2.01 | Core palette: red, orange, yellow, blue, green, purple, each (bar orange) with a darker `-d` partner for edges | PARTIAL | 2 | lift FACES into `:root`, T6 |
| UIX-2.02 | Components recoloured by one local var (`--c/--cd/--tc/--rc/--bc`); shades via `color-mix` (187 in css_main, 749 overall) | PARTIAL | 2 | `--c/--cd` on every key, card, plate, T6 |
| UIX-2.04 | Rarity ramp `--r0..--r4` grey / green / blue / purple / gold, shared by cards, item slots, tooltips and loot sounds | PARTIAL | 1 | one shared `--r0..--r4`, T6 |
| UIX-3.01 | Two self-hosted rounded families: M PLUS Rounded 1c (titles, buttons, HUD) + Nunito (body); woff2, swap, unicode subsets | PARTIAL | 2 | readable body face + pixel cut for keys, T6 |
| UIX-3.05 | Logo: 4 px stroke behind fill, 7 px solid drop, -3° tilt, 3.4 s float, glint sweep, twinkles | MATCH | 0 | keep |
| UIX-4.01 | Physical key: hard `0 4px 0` edge (dark partner mixed with black) + soft shadow | MATCH | 0 | keep |
| UIX-5.01 | Screen swap: old fades + scale .985 in 160 ms; new rises 10 px from 1.01 over 300 ms, 64 ms overlap; old loses input at once | MISSING | 2 | power-down / power-on swap, T6 |
| UIX-6.01 | Live 3D scene behind the menu: last biome, ~22 wild creatures wandering, partner big at centre | MATCH | 0 | keep (F15) |
| UIX-6.02 | Camera presets per screen (main r12 h4.6 side 4.6; select r15; maps r30), eased by 1-exp(-2.6 dt) | PARTIAL | 1 | hero-pad and big-screen presets, T6 |
| UIX-6.09 | Entry choreography: tiles rise from +16 px, scale .94, 0.5 s overshoot, 50 ms apart; profile pill slides down 0.4 s | MISSING | 2 | panel power-on + key stagger, T6 |
| UIX-8.01 | Corner blocks: TL medal, T plate, TR minimap, BL moves, BR items, each anchored to its corner | PARTIAL | 2 | corner blocks, T6 |
| UIX-8.13 | Kill-streak combo: 46 px stroked number, 5 tier colours (white, yellow, orange, red, rainbow), draining bar | MISSING | 3 | kill streak, T4 |
| UIX-8.14 | Damage numbers pop 1.7x, settle in first 12% of 0.85 s, rise 3.2 u/s with exp slowdown, fade last 30%, ±0.4 spread; size grows with distance | MATCH | 0 | keep |
| UIX-10.04 | Card anatomy: 236x300, 110 px band in rarity colour + stripes + 135° light gradient, 64 px icon, rarity pill + NEW / UPGRADE pill, 21 px title, bullet lines | PARTIAL | 2 | rarity-band cartridges, T6 |
| UIX-10.06 | Card entry: rise 40 px from scale .95 (0.35 s), 60 ms apart, white flash overlay | MISSING | 2 | drop-in stagger + flash frame, T6 |
| UIX-10.13 | Slot machine: lever, ticks every 70 ms, reels stop one by one, confetti by value, jackpot fanfare, summary; fast-slot setting | MATCH | 0 | keep (F8) |
| UIX-10.16 | Boss intro: 12 vh letterbox in 0.4 s, skewed name plate flies in from the right (overshoot), 10 px colour edge, out at 2.6 s; cry + sting + shake | MATCH | 0 | keep |
| UIX-11.01 | Modal input lock: clicks swallowed 400 ms, keys 600 ms, touch 600 ms (incl. a press begun before); 150 ms when a modal replaces a modal | MISSING | 3 | 450 ms lock, badges light when live, F |
| UIX-13.01 | Per-sound cooldown `ok(name, s)`: hit 35 ms, xp 35, pop 30, coin 50, hurt 100, boom 60, hover 40, slot tick 50, top loot 250 | PARTIAL | 2 | one cooldown table, T6 |
| UIX-13.02 | Density: same move sound within 45 ms dropped, else gain x 1/√n (leaky counter, drains 3/s) | MISSING | 2 | leaky counter per name, T6 |
| UIX-14.01 | XP chain climbs a pentatonic scale (0, 2, 4, 7, 9 per octave) up to 15 steps from 784 Hz | PARTIAL | 2 | pentatonic step table, T6 |
| UIX-14.04 | Loot in 5 tiers matching rarity: tick, 2-note, 3-note + sparkle, 6-note arp + held chord, sub boom + long chord + cascade | PARTIAL | 2 | 5 rendered tiers shared by cards + chest, T6 |
| UIX-15.01 | `click()` on every button (~500 call sites), 900 Hz square 40 ms | MATCH | 0 | keep |
| UIX-15.02 | `deny()` on every refusal (~190 sites), incl. disabled hotkeys | PARTIAL | 1 | deny alone, F |
| UIX-16.04 | Music director polls every 0.5 s: boss alive → `boss`, else the run track | PARTIAL | 1 | one 0.5 s director, T6 |
| UIX-16.05 | Crossfade: old out over 0.6 s, new in over 0.8 s to 0.75 | PARTIAL | 2 | two-gain crossfade, T6 |
| UIX-16.07 | Menu music from boot: preloaded, starts on first input, seasonal, pickable and saved | MISSING | 3 | LAB theme from first tap, F |

### Tech, performance, pipeline (TEC)

| ID | Marker | Status | Gap | Next |
|---|---|---|---|---|
| TEC-1.07 | Dynamic resolution: 2 s windows, steps of 0.1 from 1.0 down to 0.6, down under 45 fps (85% of an FPS cap), up at 55+ | MATCH | 0 | keep |
| TEC-2.01 | EffectComposer: render → depth outline → one merged pass (tint, grade, bloom, vignette); a "lite" pass without bloom | MISSING | 3 | finishing pass, T1 |
| TEC-2.02 | Depth outline: edge where a neighbour's view depth jumps by > 1 + 0.12 x depth; plum #1A1028 at 0.85; fades out with the fog; none past 300 u | MISSING | 3 | depth-outline PostProcess, T1 |
| TEC-3.01 | A load-time style normaliser: every GLB material becomes a toon material with a 3-step ramp (120 / 190 / 255) | MISSING | 2 | stepped light ramp, T1 |
| TEC-3.02 | Inverted-hull outline: back faces pushed out 0.045 u along the normals, #1D1530, on every non-glowing mesh | MISSING | 2 | hull or depth outline, T1 |
| TEC-4.01 | A pixel sky dome: shader sphere r 500, quantised (uPx 4): banded gradient, cel clouds, sun disc, per-map extras (peaks, storm, canopy, birds) | MISSING | 3 | sky dome, T1 |
| TEC-5.01 | One instanced draw per creature sheet: 19 floats per body (pos, size, uv, fx, tint, look); capacity doubles | DIFFERENT (A1, A8) | 2 | far LOD, then baked VAT, T2 |
| TEC-6.02 | Hit-stop as a x0.08 time scale (sparks and numbers keep drifting); max, not sum | PARTIAL | 1 | slow-mo hit-stop, T3 |
| TEC-7.01 | Enemy store: 84 typed arrays x 4,090 slots, a flags bitfield, a free list | PARTIAL | 2 | typed store, T2 |
| TEC-7.03 | Counting-sort grid: counts → prefix starts → items, flat pos + radius arrays, 3 u cells | PARTIAL | 2 | typed counting sort, T2 |
| TEC-7.06 | Distance bands: under 14 u every frame, 14-24 u every 2nd, over 24 u every 3rd; staggered; banked dt forced at 0.08 s | MISSING | 3 | update bands, T2 |
| TEC-7.09 | Crowd governor: live cap 500 / 650 / 800 by quality, floor 500; every 2 s under 45 fps with the crowd at 85% → cap x0.85; 3 good windows → +50 | MISSING | 2 | wanted vs live + governor, T2 |
| TEC-8.01 | Particle pools as struct-of-arrays Float32: additive 12,000, normal 5,000, ground 1,500, ground-normal 800, plus beams and rings | PARTIAL | 2 | typed glow ring, T3 |
| TEC-8.07 | Damage numbers: an instanced glyph atlas (21 glyphs at 64 px, outlined), 3,000 slots, 400 shown, depth test off | PARTIAL | 3 | pixel-digit batch, T3 |
| TEC-11.01 | One texel density, about 13.5 texels per unit, for every family | PARTIAL | 3 | one density of 32 + suite test, T1 |

---

## 10. The domains and their sub-areas (the full taxonomy)


### The map and world (MAP): `pb_compare/01_map.md`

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

### The player, controls, camera (PLY): `pb_compare/02_player.md`

1. Roster and identity: how many heroes, how chosen, kits, signature passives.
2. Base stats: what each hero starts with and how stats combine.
3. Ground movement: speed, acceleration, sprint, terrain and status effects on movement.
4. Jump and air: height, airtime, extra jumps, glide, air control, landing.
5. Slide, dive and special movement: slide, dive-slam, climb, surf, skate, stuck rescue.
6. Taking damage: i-frames, evasion, armour, caps, knockback, hurt feedback.
7. Healing, shields, revives: regen, healing stat, wound, overheal, shield, rescue chain.
8. The ultimate: charge, firing, presentation, settings.
9. In-run growth: evolution, stat bumps, form changes.
10. Hero sprite presentation: sheets, directions, animation states, lean, shadow, skins.
11. The camera: distance, pitch, FOV, follow, lift, zoom, shake, cinematics, presets.
12. Keyboard, mouse and gamepad: bindings, rebinding, pointer lock, pads, rumble.
13. Touch controls and HUD layout: stick, buttons, gestures, scale, layout editor.
14. Aim and convenience: auto / manual aim, lock-on, auto-run, auto-ult, held level-ups, input lock.
15. Death and its presentation.
16. Character meta: mastery (friendship), unlocks, cosmetics.

### Enemies and spawning (ENM): `pb_compare/03_enemies.md`

1. Roster and pools: which species can appear, per zone, and how the mix changes over a zone.
2. Stats and scaling: HP, damage, speed, size, radius, and how they grow with time, zone and tier.
3. Roles and behaviours: melee, ranged, charger, flyer, support, the four special roles, treasure, fodder; how roles are assigned.
4. Elites, alphas and ranks: chances, multipliers, visuals, caps.
5. The spawn director: credits, cards, caps, weight, the spawn ring, edge rules, the FPS governor.
6. Scripted spawn events: swarm rings, stampedes, flocks, rock rain, elite waves, the final swarm.
7. Movement and AI: steering, separation, pathing, terrain, water, knockback, crowd shove, CC fairness.
8. Update architecture: storage, the grid, distance LOD, amortisation, budgets.
9. Drawing: the batch, attributes, culling, shadows, outlines, tints.
10. Animation: sheets, facing, frame timing, walk phase, foot anchoring vs our rig.
11. Hit and death presentation on enemies.
12. Drops from enemies.
13. Enemy attacks and projectiles.

### Combat and weapons (CMB): `pb_compare/04_combat.md`

1. Weapon architecture: how an attack is defined, skinned and computed.
2. Per-archetype behaviour: their 22 archetypes plus 3 specials, each mapped to our nearest weapon with numbers.
3. Targeting: auto-aim ranges, fire only in range, priorities, manual aim.
4. Weapon levels and upgrades: cap, rolled stats, rarity, slots.
5. The projectile system: storage, pool caps, flags, terrain, pierce / bounce, victim memory, enemy shots.
6. Hit resolution: grid queries, height check, budgets, batching, silent ticks, VFX budgets.
7. Damage numbers.
8. Hit feel: flash, squash, particles, knockback, hit-stop, shake, sound.
9. Statuses and reactions.
10. Passives (vitamins) and their per-level values.
11. Held items and conditional effects.
12. Fusions vs our evolutions.
13. The stat list, base values, combine rules, caps, the damage pipeline, DPS sizing.
14. The shot look.
15. Readability settings.

### Progression and economy (PRG): `pb_compare/05_progression.md`

1. XP and levels: the curve, per-enemy XP, the early chunk factor, XP gain, multi-level queue, hold levels.
2. Gems and pickups: looks, expiry, scatter, merging, overflow, reach, homing, chain pitch, magnets, power-up drops.
3. The level-up offer: card count, ticket pool, forced move card, favourites and plan, filler, empty hands, seeding.
4. Rarity: tiers, weights, the ramp, luck shaping, the multiplier, rolled upgrades, one shared rarity system.
5. Reroll / skip / banish: counts, sources, skip pay, banish scope, UI.
6. Card information: numbers, before/after, "affects / none of your moves", fusion hints, tags, build row.
7. Slots and caps: move and passive slots, max levels, build length, the stacking rule.
8. Luck: units, sources, every place it is read.
9. The kill streak: window, milestones, rewards, sound, streak items.
10. Gold and coins: per kill, scaling by zone, breakables, gold stat, wallet model, selling.
11. Chests: paid price curve, contents, free / first-elite / cursed chests, item weighting, pity, counts.
12. Shops and NPC services in a run (placement belongs to the RUN domain).
13. Rewards that scale with your level: shares of xpNext, Rare Candy, gold that scales with chest price.
14. The power curve against enemy scaling: measured levels, DPS growth, enemy HP growth.
15. End-of-run currency: stardust and score vs our live wallet.
16. Curses and opt-in risk for reward inside a run.

### Run structure and bosses (RUN): `pb_compare/06_run.md`

1. RUN-1 Run flow and zones: start, drop-in, zones, transitions, portal, sanctuary, victory, overtime.
2. RUN-2 The clock: countdown, head starts, final swarm, collapse, coach hints.
3. RUN-3 The zone script (director timeline): every beat and its time.
4. RUN-4 The boss start: monument, seals, roar, escorts, arrival.
5. RUN-5 Generic boss AI: moves, signatures, enrage, anti-kite, impatience, exhaustion.
6. RUN-6 Boss sizing and boss hits: HP from DPS, rate cap, hit floor, wound.
7. RUN-7 Per-boss mechanics, mapped onto our six bosses.
8. RUN-8 Final bosses: phases, barrier, ultimates, arena, cover.
9. RUN-9 Minibosses: Dominant, Summoner, Alpha vs BIG FRANK / CRUSHER / HOTPLATE.
10. RUN-10 Telegraph language vs `run.zone`.
11. RUN-11 Interactable effects (placement is the MAP domain).
12. RUN-12 Random events and map events.
13. RUN-13 Rifts and side dungeons.
14. RUN-14 Difficulty tiers and key-in difficulty.
15. RUN-15 Medals, time attack, splits.
16. RUN-16 Rewards at the end of a zone and of the run.
17. RUN-17 Other modes.

### Meta, modes, save, settings (META): `pb_compare/07_meta.md`

1. META-1 Meta loop and currencies: what a run pays, how, and how long until the next buy.
2. META-2 The Lab vs our SHOP and Danny's Lab: every permanent upgrade, levels and price curve.
3. META-3 Roster, unlocks and collection: the League (challenge + capture) vs our three heroes and the hidden three.
4. META-4 Character mastery (friendship) and the idle daycare.
5. META-5 Item unlocks, the archive, move filters, favourites, build presets.
6. META-6 Quests, achievements, daily / weekly tasks, login reward, season pass, events, shops.
7. META-7 Pre-run setup: partner, map, tier, bag, remembered picks, play again.
8. META-8 Records: bests, medals, run history, splits, lifetime counters.
9. META-9 Modes: classic, survival, boss rush, tower, raid, expedition, mutation, training, online modes.
10. META-10 The save: shape, versioning, migration, validation, mid-run save, cloud, write rate.
11. META-11 Settings: graphics and performance.
12. META-12 Settings: audio, camera, controls, HUD, language.
13. META-13 Accessibility and comfort.
14. META-14 Onboarding: coach, hints, menu tours, the Guide, first run, news.
15. META-15 Social and online layer.
16. META-16 Monetisation and kid safety.

### UI, HUD, sound, music (UIX): `pb_compare/08_ui_sound.md`

1. UI architecture: DOM over canvas, layers, pointer rules, theming, scaling hooks.
2. Design tokens and visual language: palette, partners, neutrals, rarity ramp, radii, shadows, stripes, skew, gradients, counts.
3. Typography: families, weights, numbers, logo, in-world text.
4. Buttons, keys and focus: edge, hover, press, disabled, armed, variants, focus cursor, header grammar.
5. Motion grammar: screen swaps, overshoot, stagger, idle loops, reduced motion, flashes.
6. Main menu: live scene, camera presets, cheer, vignette, layout, tiles, entry, profile pill.
7. Other screens: hero select, stage select, shop / lab, settings, pause, results, loading, credits.
8. In-run HUD block by block: medal, XP, timer, pips, minimap, slots, items, HP, toasts, banners, boss bar, streak, damage numbers.
9. HUD scaling, safe areas, phone layout, HUD editor.
10. Level-up, chest / reward, boss intro, evolution screens.
11. Input safety: modal lock, held keys, repeats, key hints, gamepad, pause triggers.
12. Sound engine and mix: synthesis vs bank, atoms, buses, compressor, limiter, shelves, volumes.
13. Spam control: cooldowns, 1/√n, jitter, voice caps, overflow.
14. Meaning in sound: pentatonic climb, streak semitones, loot tiers, evolve arpeggio, effectiveness pitch, stings, cries.
15. UI sound coverage: click / deny everywhere, one sound per action, silent screens.
16. Music: tracks, loop points, director, boss track, crossfades, ducking, menu music, per-stage, results.
17. Audio robustness: wake on input, tab hide, watchdog, device change, iOS session.

### Tech, performance, pipeline (TEC): `pb_compare/09_tech.md`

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
