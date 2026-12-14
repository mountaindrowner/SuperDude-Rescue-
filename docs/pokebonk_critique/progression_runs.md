# Portion Control vs PokéBonk: progression, balance, run structure, bosses

PokéBonk numbers: `docs/pokebonk_study/progression.md`, `runs_bosses.md`,
`combat.md`. Ours: the code at c210f7d plus a measuring bot. Mechanics only,
nothing of theirs copied.

## How ours was measured

A scratch bot (`scratchpad/pbcrit/bot3d.js`, not in the repo) boots
`play3d.html?dev=1`, stops the render loop and steps `R.update(1/30)` directly
(as the suite does). It steers with `PC3.botStick` plus obstacle probes, goes
for gems, dropped chests and affordable paid chests, kites bosses at ~230 px,
hops gold zones and picks cards by priority (one run picks at random). The
hero is immortal so we can see how long things take; it enters the boss portal
at 5:00 and skips charge shrines. 8 runs: Danny x5, Kevin, Carlos, Carlos on
Tier 3. Bot levels are a lower bound for a good player; damage taken is an
upper bound. Pace agrees with DECISIONS B2 (6 / 15 / 27 / 44 at 1 / 3 / 5 / 7).

| level at | 0:30 | 1:00 | 2:00 | 3:30 | 5:00 | 7:00 |
|---|---|---|---|---|---|---|
| Danny A / B | 2 / 3 | 5 / 5 | 8 / 8 | 17 / 13 | 18 / 20 | 37 (6:00) / 44 |
| Danny, random picks | 3 | 4 | 7 | 14 | 25 | 53 |
| Kevin / Carlos | 2 / 3 | 4 / 5 | 11 / 10 | 19 / 19 | 29 / 24 | 69 / 46 |
| **median** | **3** | **5** | **8** | **17** | **24** | **46** |
| PokéBonk observed | Lv2 at 0:20 | | Lv15 at 2:33 | | | |

After 5:00 every number is inside the KING arena (see 2.1).

---

## 1. Scorecard (gap 0 = same method, 3 = missing or working against it)

| # | Aspect | PokéBonk | Ours | Gap |
|---|---|---|---|---|
| 1 | XP curve | 8 + 5.5L + L^1.8, no walls | VS linear +10/+13/+16, walls at 20 and 40 (x0.4) | 2 |
| 2 | Level rhythm | steady, gaps grow slowly | ~15 s a level for 5 min, then 2-4 s in the arena | 3 |
| 3 | Early chunk factor | HP x2.4 to x1.35, XP +35% of it | none | 2 |
| 4 | Hand curation | tickets, signature x3, forced move card | flat shuffle, take 3 | 3 |
| 5 | Rarity | ramps in by level, multiplies THIS card x1-2.1 | flat odds from L1, adds an unrelated BONUS stat | 2 |
| 6 | Reroll / skip / banish | 2 / 2 / 1 + Lab | none in 3D | 3 |
| 7 | Card info | before/after, "none of your moves use it", fusion progress | one line; "(evolves X)" on new passives | 2 |
| 8 | Build length | 3 + 3 slots, rolled upgrades | 5 + 5, fixed steps, all maxed by ~L55 | 2 |
| 9 | Empty hands | auto heal + gold + tiny bonus | a window of gold/heal; 29-73% of all hands | 2 |
| 10 | Stat stacking | add inside a source, multiply across; floors, caps | everything multiplies; no cooldown floor; flat armor | 3 |
| 11 | Enemy scaling | smooth x1 to x15 a zone, zone bases 1 / 5.5 / 13 | steps x1 to x2.4 + ranks, ~x5.4 by 7:00 | 2 |
| 12 | Kill streak | 3 s window, milestone gold / magnet / heal | none | 3 |
| 13 | Gems | merge per local cell | past 420, XP goes to the OLDEST gem anywhere | 1 |
| 14 | Chest economy | steep price, free first elite chest a zone, XP-share rewards | 12 + 8 each, ~14 golden snacks a stage | 1 |
| 15 | Run structure | 3 re-seeded zones of one map, then the boss | Tier 1 = one 7:00 stage; zones only on Tier 2-3 | 2 |
| 16 | Boss start | sleeping guardian you wake | portal at 57%, you choose | 1 |
| 17 | Zone script | a beat every 60-90 s, retry, tier offset | 2 minis, 2 swarms, timed golden snacks | 1 |
| 18 | Random events | 4 global + 1 per map | none (weather deferred) | 3 |
| 19 | Landmarks | 5 charge shrines by rarity (8-35 s), altars | 6 charge (3 s, 20% gold) + 4 challenge, ~40 paid chests | 1 |
| 20 | Key-in difficulty | tier, roar, seals, greed / cursed altars | tier (= stage count), TOUGH CROWD in the shop | 2 |
| 21 | Miniboss size | 18-26 s of your damage | 21.5k HP at 2:06; never died in 8 runs | 3 |
| 22 | Boss HP / length | your DPS x 40-60 s, caps, Exhausted | HP x level: 77-190 s on Tier 1, 286-1,460 s on Tier 3 | 3 |
| 23 | Boss AI | generic + signature, no repeats, anti-kite, impatience, escorts | 5 moves in a fixed loop, fury at 50% | 1 |
| 24 | Boss hits | 8-14% max HP floor, 34% cap, wound | flat 18-34 minus armor | 2 |
| 25 | King phases | 3 named phases, barrier, arena change | one phase + fury | 2 |

Already strong: the danger zones (`run3d.js:1988-2061`, RED / GOLD, grow-in
fills) read as clearly as theirs; five own moves per boss; a portal you choose;
chests, shrines, pots, a final swarm and real evolution moments. The gaps are
mostly numbers and rules, which are cheap.

---

## 2. Critique

### 2.1 The level pace snaps in two

`tuning.js:37-43` is VS's curve; `ARCADE3D` (`:291`) scales XP x0.4 and the
walls x0.4. One fry gives 1.2 XP. In fry-kills: L10 needs 79, L15 121, **L20
363** (a 2x wall), L21 173. Because the gap barely grows, the rhythm follows
the crowd: a level every ~15 s before the boss, then a firehose in the arena
(Kevin L29 to L90 in 3 minutes). Two causes in `run3d.js`:

- `warpStep` sets every gem on the map flying (`:3026`) one line before the
  KING spawns (`:3027`): Danny went L18 to L29 in 5 s, 11 card windows in a row.
- The arena keeps spawning: `MINI_SLOW 0.4` lowers only the minimum (`:2434`);
  interval spawns still fill to `row.max` (`:2457`). The bot saw 260-300 live
  snacks in the arena, so the KING fight is a swarm with a boss in it.

B2's "half as fast" holds on average; the shape is what feels off.

### 2.2 The flat hand starves your own weapon

`cards()` (`run3d.js:317-366`) lists every owned weapon, every new weapon while
a slot is free and every passive, shuffles, takes 3. At the start: 1 owned, 17
new, 10 passives, so **3 in 28 (11%)** for your signature weapon. Measured over
160 hands before 5:00: signature upgrade in **21%** of hands, any owned upgrade
in 61%, passives 51% of all cards. Danny's RESIZER RAY stayed at level 1-2 for
two minutes in four of five runs. PokéBonk: owned moves 2 tickets, signature 3,
a move card forced to the front, damage passives weighted up.

### 2.3 Rarity is flat and unrelated to the card

`LOOT3D.RARITY` (`tuning.js:375-381`): 62 / 24 / 10 / 3.4 / 0.6 from level 1.
The bot saw 2-6 Rare+ cards in the first 10 hands of every run, and Carlos got
two Legendaries before 5:00. Above common a card gets a random BONUS from
`BOOSTS` (`run3d.js:3082-3099`), so a FREEZE RAY card can say "BONUS: Run 8%
faster". In PokéBonk the colour says how much bigger THIS card is, and the top
tiers only fade in with level, so late hands are the exciting ones.

### 2.4 No agency tools, no warning, no tap lock

`front3d.js:240-244` hides DO-OVER / NO THANKS / NEVER AGAIN (DECISIONS 14.5).
`hud3d.js:433-448` has no before/after, no "none of your weapons use this" and
no input lock, so a child mashing the screen can pick a card by accident.

### 2.5 The build fills, then the cards go empty

5 x 7 weapon levels + 5 passives x 4-5 is ~57 picks, done by ~L55. Then every
level opens BAG OF GOLD / HOT MEAL (`run3d.js:361-364`): 29% of all hands for
Danny, 49% Kevin, **73% Carlos on Tier 3 (151 of 207)**. PokéBonk keeps fewer
slots but rolled, rarity-scaled upgrades, and an empty level-up just heals 20%,
pays a little and adds a tiny permanent bonus.

### 2.6 Everything multiplies: "far too easy" in numbers

Damage compounds from the shop (`data.js:61`), items (`items3d.js:19-23`), card
and shrine boosts, hero growth, BATTERY and `EVO_MASTERY 1.5` per evolution.
`cool()` (`run3d.js:1021`) has no cooldown floor. Armor subtracts flat with a
floor of 1 (`run3d.js:427`): crowd hits are 4-7, so 6 armor makes most of the
crowd 1-damage taps (the playtest's "armour cancelling small hits").
Measured: all-target damage per second went ~13 (0:30) to ~1,200 (5:00) to
~7,500 (7:00), 90x then 580x, while snack toughness grew ~5.4x (WAVES `hp` 1 to
2.4, `tuning.js:76-92`, times the ARMED / SPICY mix). PokéBonk: a focused build
reaches ~x15 by 10:00 against enemy HP x15-20. We outgrow the crowd 20-100 fold.

### 2.7 Gems and economy

Past 420 gems, `dropGem` adds XP to the oldest gem on the map (`run3d.js:
1529-1531`), often far behind; it feeds the warp burst. Chests cost 12, +8 each
(`tuning.js:365-366`; 6-10 opened a stage) and ~14 golden snacks give free
ones. PokéBonk's steep price curve brakes snowballing, the first elite of a zone
pays a free chest, and rewards pay a share of your current level so they always
matter. We have no streak, no XP-share rewards, no skip gold.

### 2.8 The run a new player sees is one stage

Tier 1 is one 7:00 stage; 2-3 stages only on Tier 2-3 at HP x1.7 / x2.6
(`tuning.js:344-348`, B7). `nextStage` already re-installs the same map with a
new deal (`run3d.js:2638`), which IS PokéBonk's re-seeded zone, but only after
two wins and at x2.6 toughness. PokéBonk keeps length and difficulty apart:
every run is 3 zones; Normal / Hard / Nightmare is a table. Our later stages
only get shorter (420 / 380 / 340) and +50% HP / +40% crowd: no light change, no
snack pool growing up per zone, no clock head start.

### 2.9 Minibosses cannot be beaten in time

`spawnMini` / `spawnMech` use `BOSS_HP_PER_LEVEL x max(12, level)`
(`run3d.js:2494-2495`, `:2535-2536`, `tuning.js:132-133`). The floor of 12
sends HOTPLATE in at 2:06 (level 7-11) with **21,528 HP** against a build doing
70-130 damage a second to everything. In all 8 runs he was still walking at
5:00 (damage landing on him: 1-77 a second). While he lives the crowd minimum
drops to 40% (`:2434`), so mid-stage goes quiet for three minutes. On Tier 3 a
BIG FRANK miniboss at L89 had 833,040 HP. PokéBonk: 18-26 s of your damage;
Megabonk (BUILD_PLAN 2c): 30 s.

### 2.10 Boss HP follows level, not damage; the rules are thin

KING HP = 3000 x 0.8 x max(12, L) x 1.6 x tier x stage (`run3d.js:1763`),
fixed at the warp before the vacuumed gems count. Measured Tier 1 fights:
**77, 120, 172, 189, 190 s**. Damage reaching the boss: 110-160 a second for
the first 90 s (the crowd eats the rest), then 600-900 as arena levels pour in.
Tier 3: the 2nd and 3rd KINGs took 884 and 1,460 s (1.3 M and 2.4 M HP). An
immortal bot is not a player, but the formula runs away.
Also: `bossMove` loops the five moves in fixed order (`:2154-2157`), so one
fight teaches the whole loop; no leap when you kite, no speed-up when you go
untouched, escorts only as a loop slot; `punish` is flat 18-34 minus armor
(`:2045-2061`), only 13% of a LEFTOVERS-5 hero; KINGs have no phases.

### 2.11 Landmarks, events, key-ins

Main Street: 6 charge + 4 challenge shrines (`mainstreet3d.js:47-52`), 20%
golden (`district3d.js:103`), a flat 3 s charge (`run3d.js:3123`). PokéBonk's
shrine rarity sets a charge of 8-35 s with a shrinking ring and waves, so a gold
shrine is an event. No greed altar, cursed chest, roar or seals; no random
events (weather deferred, DECISIONS 1 and 14.6); no fleeing treasure snack in
3D. The only in-run difficulty key-in is waiting for the final swarm.

---

## 3. Proposals, ranked

Every knob goes in `src/snack/tuning.js` with the PokéBonk value after "pb:".
Each ships with tests in `tests/snack3d_acceptance.js` and a check with a
committed `tools/snack3d_bot.js` (BUILD_PLAN Phase 7 already asks for it).

### P1. Boss and miniboss HP from your damage; a quiet arena (impact very high, cost S-M)

Fixes the unbeatable HOTPLATE, the 3-minute KING and the Tier 3 runaway at once.
- A damage meter (all player damage over `METER_SEC`, wrapped in `hit`,
  `run3d.js:590`).
- HP = clamp(meter DPS x `FIGHT_SEC` x `FOCUS`, `HP_MIN_X` x base, `HP_MAX_X` x
  base); base = today's formula at its floor level 12.
- A damage-rate cap with a burst bank; "TOO TIRED!" (x2 damage taken) after 2x
  the planned time.
- KING arena: normal spawns stop; the boss calls escorts on a timer ("BACKUP!").
  Spawn him ~1.5 s after the warp so vacuumed gems and their level-ups count.
- Minibosses: same rule, shorter fight; the 40% crowd then lasts ~25 s, not 3 min.

Knobs `BOSS3D`: `METER_SEC: 20`; `FIGHT_SEC: [45, 50, 55]` per zone or stage
(pb 40 / 50 / 60); `KING_SEC: 60` (pb 60); `MINI_SEC: 22` (pb 18-26; Megabonk
30); `FOCUS: 1` in the quiet arena, `0.5` for minibosses with the crowd up
(measure); `HP_MIN_X: 0.1`, `HP_MAX_X: 4` (pb 4); `RATE_CAP_SEC: 25` (pb 25-35);
`BURST_SEC: 3` (pb 3); `EXHAUST: [2, 2]` (pb); `ESCORT_SEC: 22` (pb 22);
`ARENA_CROWD: 0`.
Tests: a fixed-DPS dummy kills the KING in 45-70 s and HOTPLATE in 15-35 s on
all six stages; HP never above 4x base; only escorts spawn in the arena; x2
damage after 2x planned time. Decisions: none broken (E2, F18, F24 hold).

### P2. A curated hand; rarity that scales the card (impact high, cost M)

- Tickets: owned weapon 2, the hero's signature 3, owned passive 2; at most 3
  random new weapons per hand roll (pb: one learnset + one shared); new passives
  by family chance; one weapon card forced to the front.
- Rarity per card, ramped by power = level + luck points / 8 + 12 x (zone - 1).
  The multiplier applies to THIS card: a weapon level adds +8% x mult damage on
  top of its step, a passive level is mult x its step, Epic+ weapon cards add one
  extra step. Drop the unrelated BONUS line (keep `BOOSTS` for shrines).

Knobs: `RARITY3D` = { `W: [70, 24, 5, 0.9, 0.12]`, `RAMP: [[3, 10], [8, 18],
[14, 26]]`, `MULT: [1, 1.2, 1.45, 1.75, 2.1]` } (all pb); `HAND3D` = { `OWNED:
2, SIG: 3, NEW_W: 3, FORCE_W: true, P_NEW: { dmg: 0.65, util: 0.45, econ:
0.35, def: 0.25 } }` (pb); `LVL_DMG: 0.08` (pb). Words stay plain: a Rare
battery says "Hits 15% harder each level".
Tests (2,000 simulated hands): no Rare+ at L2; Legendary under 0.3% at L26 with
no luck; a weapon card in 95%+ of hands that can have one; signature upgrade in
40%+ of early hands; Rare = Common x 1.45; every line 46 characters or fewer.
Decisions: changes how B6's card rarity works, not whether; H9 kept.

### P3. Rein in power: the stat rule, floors, armor (impact high, cost M)

- Groups: META (shop + hero growth), PASSIVES, ITEMS, BOOSTS, EVO. Add inside a
  group, multiply groups, penalties multiply alone. Rebuild stats from the groups
  instead of the `*=` helpers (`items3d.js:19-23`, `BOOSTS`).
- Cooldown floor and a minimum cooldown; extra size past a cap becomes damage.
- Armor as a share: taken x 1 / (1 + armor x `ARMOR_K`).

Knobs `STATS3D`: `CD_FLOOR: 0.3` (pb attack speed floor 0.3), `CD_MIN: 0.12`
(pb), `AREA_CAP: 2.2` (pb: radius cap, excess x(excess)^0.7 as damage),
`ARMOR_K: 0.06` (8 armor = 32% less; pb armor / (armor + 45)), `CRIT_SPILL:
true` (pb mega-crit).
Tests: five +10% items give x1.5, not x1.61; FAN 5 + 4 mugs never go under
0.12 s; a 6-damage fry does 4+ through 8 armor. Bot target: all-target DPS at
5:00 near ~400 (now ~1,200); DPS growth over toughness growth 1-3, not 20-100.
Decisions: none; it answers "far too easy" (BUILD_PLAN 6). Play it with Mark.

### P4. Reroll / skip / banish, warning line, tap lock, quiet empty hands (impact medium-high, cost S-M)

Three console keys under the cards: NEW CARDS, NO THANKS (pays gold), NEVER
AGAIN. Unhide the shop rows (`front3d.js:244`; `data.js:92-97` already exist).
Cards show "Helps: RESIZER RAY" or "None of your weapons use this" (size, shot
speed, duration, extra shots) and evolution progress ("Level 6 of 8, then add
LENS"). Taps ignored for 0.45 s. Nothing to offer: no window; heal 20%, +15
gold, a permanent "+1% harder", one toast.
Knobs `RUNTOOLS3D`: `REROLL: 2, SKIP: 2, BANISH: 1` (pb), `SKIP_GOLD: [10,
0.2]` (pb max(10 x zone, 20% chest price)), `TAP_LOCK: 0.45` (pb 0.4-0.6),
`EMPTY: { heal: 0.2, gold: 15, dmg: 0.01 }` (pb).
Tests: reroll redraws and counts down; skip pays; a banished key never returns;
no window when nothing is offerable; a click in the first 0.45 s does nothing.
Decisions: closes 14.5; changes F4. Ask Mark.

### P5. A smooth XP curve, no walls, the early chunk factor (impact high, cost S + bot)

- 3D curve: xpNext(L) = round(K x (8 + 5.5 L + L^1.8)), `SPIKE_MULT: 0`. First
  estimate K = 0.45 with today's gems: about L2 at 0:20, L15 at 2:45, L30-33 at
  7:00 once P1 removes the arena burst. The bot sets the final K.
- Early chunk: plain snack HP x (1.35 + 1.05 x max(0, 1 - t / sec)), XP x (1 +
  0.35 x that bonus). Our opening is spawn-limited (16 live at 0:30), so this
  raises early XP and makes first kills weigh something.
- Gems merge into the nearest gem in reach, not the oldest.

Knobs `XP3D`: `A: 8, B: 5.5, P: 1.8` (pb), `K: 0.45` (bot), `WALLS: false`
(pb none), `CHUNK: { hp0: 2.4, hp1: 1.35, sec: 336, xpShare: 0.35 }` (pb 2.4 /
1.35 / 480 of 600 s / 0.35), `MERGE_R: 112` px (pb 3.5 m cell).
Bot targets: a level every 8-12 s for two minutes, every 15-25 s by the boss,
never 5+ levels inside 10 s except from a chest. Tests: no step over 10%
between neighbouring levels; bot levels at 1:00 / 3:00 / 5:00 inside bands.
Decisions: re-check B2 with Mark (same total, new shape).

### P6. Three zones, then the King (impact high, cost L)

Built from parts we have (`nextStage`, portal, drop-in, ranks).
- Every run = 3 zones of one stage, each a fresh deal of loot, shrines and props.
- Each zone ends at a **sleeping guardian you wake** (a minimap monument): a
  miniboss sized by P1 (HOTPLATE, the CRUSHER, the stage boss). Its portal opens
  where it falls. Zone 3's guardian is the KING in his arena.
- Per zone: morning, noon, golden afternoon (stays daytime: A3 holds); the snack
  pool grows up (plain, ARMED, SPICY: `RANKS3D` by zone); a clock head start.
- Zone clock out: SNACK RUSH (today's final swarm) pushes you on.

Knobs `ZONES3D`: `N: 3` (pb 3); `SEC: [140, 140, 140]` keeps B1's 7:00, or
`[210, 210, 210]` for longer runs (pb 600 each); `HEAD: [0, 0.12, 0.25]` (pb
75 / 150 of 600 s); `HP_BASE: [1, 2, 3.5]` (pb 1 / 5.5 / 13, softened);
`LIGHT: ['morning', 'noon', 'golden']`.
Tests: 3 zones then the KING on all six stages; each zone re-deals loot; the
guardian wakes only on touch; ranks follow the zone.
Decisions: revisits **B7** and **B8**, touches **B1** (zone length) and Master
Template Decision 3. Mark's call.

### P7. Boss rules: shuffle, fair play, sized hits, King phases (impact medium-high, cost M)

- Alternate a shared move with a signature move; never the same twice running.
- Anti-kite: far away for 2.5 s, the boss leaps at you (gold circle).
  Impatience: 12 s without hurting you, its gaps shrink up to 40% over 20 s.
- `punish` = max(today's number, `HIT_MIN` x max HP), never over `HIT_MAX`, plus
  a 4 s wound that halves healing.
- KINGs: phases at 66% and 33% ("PHASE 2: EXTRA MUSTARD!"), a 2 s safe change
  that blasts snacks away, a barrier so each phase lasts `PHASE_MIN` s, fury moves
  in phase 2, one big signature in phase 3.

Knobs `BOSSAI3D`: `KITE_PX: 460, KITE_SEC: 2.5` (pb 18 m, 2.5 s); `IMPATIENT:
[12, 0.4, 20]` (pb); `HIT_MIN: 0.1, HIT_MAX: 0.34` (pb 0.08-0.14, 0.34);
`WOUND_SEC: 4` (pb 4 / 5 / 6); `PHASES: [0.66, 0.33]`, `PHASE_MIN: 15` (pb 18);
`RATE: [1, 1.12, 1.3]` (pb).
Tests: no repeat in 200 picks; the leap fires after 2.5 s away; a hit on a
300-HP hero is 30+; each KING phase lasts 15 s+. Decisions: fits E1, E2, F17, F18.

### P8. One difficulty table, and dares you choose (impact medium, cost S-M)

- `TIERS3D` becomes NORMAL / HARD / SUPER with HP 1 / 1.4 / 1.9, damage 1 /
  1.42 / 1.96, speed 1 / 1.08 / 1.16, amount 1 / 1.3 / 1.6, wind-up 1 / 0.92 /
  0.85, fury at 50 / 55 / 60%, XP +15% a tier (all pb), gold 1 / 1.4 / 1.8 (ours).
- **DARES** at the monument (up to 3 of 3, +1 free chest each): "BOSS STARTS
  ANGRY", "BOSS ATTACKS FASTER", "NO HEALING IN THE FIGHT", "EXTRA GOLDEN
  SNACKS", "BEAT IT IN 1 MINUTE". A **DARE BELL**: each ring, boss +30% HP and
  +1 free chest, 3 rings max. A **GREEDY GNOME** altar: "Snacks 20% tougher. 25%
  more XP and gold."

Knobs: `TIERS3D` rows; `DARES3D` (pb seals: Swift x0.85 wind-up and +25% rate,
anti-heal x0.25, Clock 1.5x planned); `BELL: { hp: 0.3, max: 3 }` (pb roar);
`GNOME: { hard: 0.2, xp: 0.25, gold: 0.25 }` (pb).
Tests: each dare changes only its rule; one chest per ring. Decisions: B7.

### P9. Zone script, random events, shrines that matter, a streak (impact medium, cost M)

- One beat list per zone (new role, golden snack, ring, swarm, miniboss, event)
  with retry 15-20 s later and a tier offset; merges `EVENTS`, `STAGE3D.SCRIPT`
  and the role times in `nextDef` (`run3d.js:518-525`).
- Four kid-safe events, once a run, 25-45 s, banner + sky tint in daylight:
  FOGGY LUNCH (short sight, misty snacks worth double XP), THUNDER SNACKS (gold
  circles strike snacks and you), GOLDEN TOAST (a fleeing snack that drops coins
  when hit), SPRINKLE SHOWER (falling sprinkles are tiny XP gems).
- Charge shrines by rarity: ring colour on the minimap, charge 4 / 7 / 11 / 17 s
  (pb 8 / 14 / 22 / 35 at their pace), a shrinking circle, waves on the top two,
  gold picks 2 of 4.
- Kill streak: 3 s window; 10, 25, 50, 100, 150, 200, 300 pay gold, a gem magnet
  from 25, a 15% heal from 50; a rising blip per kill.

Knobs: `ZONE_SCRIPT3D`, `EVENTS3D`, `SHRINE3D`, `STREAK3D: { window: 3, gold:
[3, 0.04] }` (pb). Tests: each event fires once and cleans up; beats retry; the
streak resets after 3 s and pays each mark once. Decisions: weather was deferred
(1, 14.6): ask before THUNDER SNACKS.

### P10. Economy touches (impact low-medium, cost S)

Chest price 12 x (1.3^n + 0.4 n) instead of +8 (pb: steep); the first golden
snack of each zone a sure chest; challenge and event rewards pay a share of the
current level (`XP_SHARE: [0.35, 0.3, 0.08]`, pb). LAB machines for run tools and
a 4th card (pb: +1 per level; 4th card ~25x a first charge).
Tests: prices match the formula; an XP-share reward never levels you twice.
Decisions: B6 prices; F15 / F16 new machines.

---

## 4. Order and questions

1. **P1** (small, fixes the worst measured problems, no decision needed).
2. **P3**, measured with the committed bot: the "far too easy" answer.
3. **P2 + P4** (Template T4).
4. **P5**, retuned after P1 and P3 remove the arena burst.
5. **P7**; then **P6 + P8 + P9** together as T5, after Mark's Decision 3.
6. **P10**.

Ask Mark: (a) zones inside a stage, and how long (B1, B7, B8); (b) reroll /
skip / banish back in 3D (14.5, F4); (c) the new XP shape against "half as fast"
(B2); (d) weather-style events (14.6); (e) tiers as stage count or as pure
difficulty.
