# PokeBonk study: run structure, bosses, landmarks, events, difficulty

Scope: how a "classic" run is built, how bosses work, the interactables, the random
events and the difficulty knobs. Everything here is mechanics and numbers in my own
words; file:line pointers are into the prettified bundles in `scratchpad/pbsrc/`.
Source strings are Spanish (the English file maps Spanish to English), so quoted names
below are my translations.

Where a bundle lives (useful for later digging):
- `rules.js`: map definitions (array `s`, line 14 on), difficulty tier table `H`
  (~8741), HP/damage curves (`Jr`, `Yr`, `qr`), final-swarm/collapse constants (`Z`),
  medal times (`mr`, ~8335).
- `boss.js`: despite the name it holds the **spawn director** (class `Ts`, ~22125),
  the **generic boss AI** (class `Rs`, ~22790), the per-boss "mech" add-ons (~4100 to
  ~22000), and the **legendary kits** with phases (base class `D`, ~600; kits from ~860).
- `main.js`: the Run (`buildStage` ~33870, stage transition `$fwb162` ~32160, boss death
  `onBossKilled` ~34610), random events (`Tx`/`Cx`, ~13200), minibosses (`Sx`, ~12746),
  challenge seals (`gk`/`_k`, ~33042), tutorial coach text (~19150-19530, a great plain
  description of the intended flow), map-specific events (~9500-12700).
- `buildplan.js`: the **interactables** class `qf` (~7835): placement (`populate`
  ~7951), labels (~8388), effects (`interactNow` ~8578), altar tiers (`Ff` ~7680).
- `enemies.js`: terrain generator (class `Es`, ~10270; landmarks ~11520).
- `machine.js` (the "unknown" one): the **fusion/signature move machine** for the
  player's attacks: a table of combo moves keyed `fu-<species>` (two learned moves
  fuse into a signature attack), each with damage data plus a tiny Web Audio synth
  recipe for its sound. Not run-structure related.
- `riftaffix.js` / `riftcard.js`: rift (side-dungeon) modifiers. `mythic.js`: one
  premium cosmetic skin definition. `expedition.js`: loot/gear tables for Expedition.
  `bossrush.js`: Boss Challenge (weekly event) menus. `arborada.js` / `remolino.js`:
  per-map gimmicks for two later maps.

---

## 1. How it works

### 1.1 A classic run = 3 zones of ONE biome, each a freshly generated map, + an optional sanctuary

- A map ("biome") is one data record (`rules.js` 14+): size, enemy types, "late" types,
  resident species, sky/fog/light, prop list and density, relief (plateau levels,
  massifs), weather pool, music, texture palette, `bosses`/`guardians` per zone,
  `totems` and `summoners` per zone, `legendaries`, and an optional `sanctuary`.
- **The 3 zones are variants of the same biome, not hand-made levels.** On each portal
  the run disposes the terrain and calls `buildStage` again with
  `seed + stage * 7919`, so the heightfield, landmarks, props and every interactable are
  re-rolled. Same rules, same palette family, new layout. (main.js ~33870, ~32160.)
- What changes per zone:
  - **Time of day.** Zone 1 "Morning", zone 2 "Golden afternoon", zone 3 "Twilight"
    (stars, fireflies). Built by `ne()` in rules.js: a base look, lerped toward warm or
    dusk colours, then overridden by the biome's own `zones[]` entries. Very cheap,
    very effective progression signal.
  - **Enemy pool maturity.** The director filters species by evolution stage: zone 1
    basic forms only, zone 2 up to first evolutions, zone 3 evolved forms with no
    basics (boss.js `$gepu2o`). Late types join later.
  - **A head start on the clock.** Zone 2 behaves as if 75 s had already passed, zone 3
    as if 150 s (`qr = [0,75,150]`, eased in over the first 20 s).
  - **Stage multipliers** on HP, damage, spawn rate and cap (section 2).
  - **Boss archetype** (see 1.3): each zone's guardian draws from a 3-species list, and
    in the forest each list shares a signature style (zone 1 "cross", zone 2 "leap",
    zone 3 "charge").
- **Sanctuary (zone 4).** Maps with a `sanctuary` block have a hand-built arena
  (`VC()` picks an arena layout per map: desert, coast, glacier, volcano, cave, bell
  tower...). After the zone 3 guardian the portal asks: "Sanctuary" (legendary fight,
  then optional Overtime) or "Straight to Overtime". Maps without a sanctuary put the
  legendary directly in zone 3 instead of a guardian. So the full arc is
  guardian, guardian, guardian, legendary (or guardian, guardian, legendary).
- Tutorial text says it plainly: "cross 3 zones beating their guardian, and at the end
  the legendary of the sanctuary".

### 1.2 Zone loop and the 10-minute clock

1. Spawn at the map centre (terrain `spawn`). The timer counts **down from 10:00**
   (`stageEnd = 600`).
2. Fight the horde, open chests, use altars. The **director timeline** fires scripted
   beats (see 1.5).
3. The guardian sleeps at a **monument** (`boss` interactable) placed 55-97% of the way
   to the edge, shown on the minimap. Walk up and press interact. Before it wakes, a
   modal offers up to 3 **Challenge Seals** (optional modifiers for rewards).
4. Boss fight. On death: banner, **a portal opens where it died**, a free chest
   ("Super Ball") drops, plus one more free chest per Rhydon roar and per kept seal,
   20 coin piles, a candy, a **relic choice**, and **incense** (rift currency).
5. Walk into the portal (it nags if free chests are left unopened) -> fade -> next zone.
- If the clock hits 0 before you beat the guardian: **FINAL SWARM** banner
  ("You shouldn't still be here..."). Spawn credits x6, elites rain in, enemy HP and
  damage grow per minute of swarm. After 8 min of swarm (10 in zone 3) a **COLLAPSE**
  starts: an HP drain that starts at 0.15% max HP/s and multiplies by 2.4 every
  minute, and healing is cut. The boss stays summonable, so the swarm is a soft
  timer, not a fail state.
- Coach hints fire at 140 s ("each zone lasts 10 minutes"), at level 9 or 330 s
  ("go wake the guardian"), and at 520 s ("swarm in about a minute").

### 1.3 Bosses

Three layers of boss code:

**A. Generic guardian AI** (boss.js `Rs.update`). Every guardian uses it:
- Alternates a **generic move** and a **signature move** (`sigNext` toggles).
- Generic pool (never repeats the last): *slams* (3 red circles at your feet and
  predicted position, r 3.6, 1.1 s fuse), *ring* (14 shots outward), *charge* (red lane
  22 long telegraphed 0.75 s, then a 30-speed dash), *volley* (3 aimed 5-shot fans,
  leading your velocity), *wave* (orange circle on itself, then expanding shock rings
  you must jump). Enraged adds *spiral* (3-arm rotating bullet hose for 2.6 s),
  *meteor* (8 + 2 x stage falling circles, every third aimed at your predicted spot)
  and *pools* (3 circles that leave damaging ground for 6 s).
- Signature by species, 3 shapes: **cross** (two crossing lanes centred on you,
  then it dashes through the crossing; enraged adds a third lane and a shard burst),
  **leap** (orange circle r 5 on you, airborne arc, landing slam + 12 shards; enraged
  adds a shock ring), **charge** (long lane telegraph, 42-speed dash at 2.2x damage;
  enraged chains a second charge).
- **Enrage** under 50% HP (55%/60% on Hard/Nightmare): banner "Fury!", speed x1.2,
  cooldowns tick 1.35x faster, shoves you back, unlocks the extra moves.
- **Escorts**: every 22 s (16 enraged) it calls 2 + stage + tier extras, some elite,
  capped at 4 + 2 x stage.
- **Anti-kite**: if you stay over 18 m away for 2.5 s it leaps onto you.
- **Anti-turtle ("impatient")**: if you go 12 s without being hit (within 30 m), its
  attack rate climbs up to +40% over 20 s.
- **Exhaustion**: after 2x the planned fight length it takes 2x damage every extra 20 s
  ("Exhausted!") so a weak build can still finish.
- **Telegraph timing** is multiplied by the tier factor (1 / 0.92 / 0.85) and by the
  Swift seal (0.85).
- Colours: red = get out, orange = jump/landing zone, the boss's type colour for
  meteors and pools; yellow marks for storm lightning.

**B. Per-boss "mechs"** (boss.js ~4100-22000, ~80 of them, `ms()` picks by map +
species). Later maps give each guardian a bespoke signature pair that alternates
(e.g. "Solar Beam / Vine Whip", "Hydro Cannon / Rapid Spin", "Honeycomb / Brick Break",
"Hypnotic Gaze / Stampede"). Many interact with the arena or map props. One tower boss
is intangible until you light three memorial candles (then it takes 1.6x damage for
12 s), another goes through 3 named phases (Double Team -> Blackout -> Dream Eater).

**C. Legendary kits** (boss.js base class `D`, ~600). The final bosses are full
3-phase encounters:
- Phases at 66% and 33% HP. Each phase has a name shown in a banner
  ("Phase 2: Drought"). Transition: 2.6 s invulnerable and locked, hit-stop, big rings,
  nearby enemies blasted away, the **arena changes** (weather swap, lava fissures
  opening, sandstorm closing in) via the sanctuary's `phaseChange`.
- **Barrier pacing**: HP can't fall faster than a floor line that slides from the
  phase's top to its bottom over 18 s ("Barrier!" popup). So every phase lasts at
  least ~18 s whatever your DPS; you can't skip a phase.
- Attack rate per phase x1 / x1.12 / x1.3; phase 3 moves 15% faster; move pool grows in
  phase 2; phase 3 adds an **ultimate** on a 9-16 s timer.
- Arenas have breakable columns; line attacks stop at the first column (`firstBlock`),
  so cover is real and gets destroyed.
- The boss orbits you inside a preferred distance band (e.g. 8-14 m) and switches
  orbit direction every 2.5-5 s.

**Boss HP: tuned to YOUR damage.** This is the cleverest bit. On spawn the boss gets a
base HP from the curves, then `As()` raises it to "what your measured DPS would deal in
N seconds" (`combat.meter.budget`), N = 40 / 50 / 60 s for the zone 1/2/3 guardian,
60 s for legendaries, x(1 + 0.15 x tier) x your difficulty stat, x1.3 per roar. The
raise is capped at 4x base. A **damage-rate cap** (`js()`) stops it losing more than
maxHP / 25-35 s per second (3 s burst bank), so no build one-shots a boss. The Boss
Rush event even advertises "the clones don't adapt to your damage", confirming the
normal mode does.

**Boss hits are special**: a boss strike deals at least a % of your max HP (8-14%,
x1.2/x1.4 on Hard/Nightmare, more in the sanctuary), never more than 34% in one hit,
your evasion counts half, and it applies a **wound**: healing halved for 4/5/6 s.

### 1.4 Minibosses and elites during a zone

- **Dominant ("totem") Pokemon**: aura'd big enemy, spawned 20-28 m away with a purple
  banner. Fight sized for 18/22/26 s of your DPS. Cycles leap-or-charge, ring of shots,
  slams; calls up to 10 minions every 13 s; enrages at the fury threshold. Drops incense.
- **Summoner**: stationary, 34-46 m away, keeps calling its pre-evolutions, **leaves
  after 75 s** ("find it before it goes"). Sized for 10/12/14 s.
- **Alpha**: a giant furious version of a pool species (red banner).
- **Elite** chance per spawn: 1.2% + 0.4%/min + 3% per zone + tier bonus (0/4/8%),
  +12% during an Eclipse. Elite waves are scripted beats.

### 1.5 The director timeline (the "script" of a zone)

Not random spawning: a per-zone schedule built at zone start (boss.js ~22200). For a
normal zone (seconds):
- New enemy "card" (species added to the spawn deck) about every 48-72 s up to 9:36.
- Special: 165 (zone 1) or 100 + 330.
- Alpha: 150, 330, 480.
- Horde: swarm-or-stampede at 235 (zone 1) / 200, swarm 390, stampede 520.
  Swarm = a full ring of 46 + 12 x stage weak enemies at 26 m. Stampede = a herd of
  34 + 8 x stage running in a line. Also "flock" (a river of flyers) and "rock rain"
  (14 telegraphed falling rocks that also spawn rock enemies).
- Elite wave: 330 (zone 1) / 270, 450.
- Dominant: 290 / 255, and 420. Summoner: 360. Nightmare adds a Dominant at 510.
- Random event: one in 170-300 s in zone 1; two (130-230, 340-460) in zones 2-3.
- Hard/Nightmare pull every combat beat earlier by 15/30 s.
- If a beat can't fire (boss alive, another event running) it retries 15-20 s later.
Endless/Expedition use repeating "beats" with intervals instead of a fixed list.

---

## 2. Key numbers

**Difficulty tiers** (Normal / Hard / Nightmare; `H` in rules.js):
| knob | N | H | NM |
|---|---|---|---|
| enemy HP | 1 | 1.4 | 1.9 |
| enemy damage | 1 | 1.42 | 1.96 |
| enemy speed | 1 | 1.08 | 1.16 |
| enemy amount | 1 | 1.3 | 1.6 |
| live cap | 1 | 1.15 | 1.3 |
| extra elite chance | 0 | +4% | +8% |
| event sizes (swarms etc.) | 1 | 1.2 | 1.4 |
| beats earlier by | 0 | 15 s | 30 s |
| telegraph time | 1 | 0.92 | 0.85 |
| enrage at HP | 50% | 55% | 60% |
| boss escorts | +0 | +1 | +2 |
| wound (heal-halving) | 4 s | 5 s | 6 s |
| boss hit floor | x1 | x1.2 | x1.4 |
| XP mult | 1 | 1.15 | 1.3 |
| meta currency mult | 1 | 1.75 | 2.5 |
Tier tooltips: Hard "more, faster, more elites; bosses warn less"; Nightmare "bigger
hordes, elites that explode on death, merciless bosses".

**Enemy HP multiplier** = stageBase x (1 + 0.3m + (m - 1.5)^2 x k) x tier x difficulty
stat, where m = virtual minutes, stageBase = 1 / 5.5 / 13 / 20 for zones 1-4 and
k = 0.15 / 0.07 / 0.05 / 0.05. Rough results: zone 1 goes 1x -> ~15x over 10 min,
zone 2 starts ~6x and ends ~60x, zone 3 starts ~20x and ends ~120x.
**Enemy damage** = (1 + 0.13m) x 1 / 2 / 3.1 / 3.4 by zone x a late-zone tier factor.
**Speed** = min(1.3, 1 + 0.02m + 0.06 x (zone - 1)).
**Spawn credits/s** = 0.7 + 0.014s + 0.5(s/60)^1.75 (s = virtual seconds)
x (1 + 0.35 x (zone - 1)) x amount stats. **Live cap** = (10 + 0.65s + 4.5(s/60)^2)
x (1 + 0.6 x (zone - 1)) x tier cap.
**Boss base HP share by zone**: 0.8 / 0.55 / 0.5 / 0.5 of the curve (then DPS-tuned).
**Rhydon roar**: +30% boss HP and +12% damage per roar, +escorts, +1 free chest, max 3.
**Challenge seals** (pick up to 3 of 3 offered, seeded per zone): Fury (wakes enraged,
guardians only), Swift (+25% attack rate, telegraphs x0.85), Anti-heal (healing x0.25
while it lives), Horde (6 elites every 8 s), Clock (kill within 1.5x planned time or
lose all seal rewards; 2x for legendaries), Double Team (two elite copies at 50% HP).
Each kept seal = +1 free chest and +0.1 to the Overtime multiplier.
**Chest price** (per run, not per zone): 18 x (1.22^n + linear term) with steeper
growth after 12 buys; n = chests bought. Luck and an item shave up to 25% / 40%.
**Medals** (time attack, per map and tier): Bronze = any clear, Silver <= 21:00,
Gold <= 15:00, Champion <= 10:30 (+3:00 on 4-zone maps), all x(1 + 0.05 x tier).
Rewards 80 / 150 / 250 / 400 dust x(1 + 0.5 x tier). The HUD shows splits per zone
against your personal best.
**Overtime** (after the legendary): 30 s rounds, up to 24, reward multipliers
1.25 / 1.5 / 2 / 2.5 / 3 / 4, ramping HP/damage; cash out by walking into the portal.

---

## 3. Landmarks and interactables (part of How it works)

Placement (buildplan.js `populate`): one seeded RNG per zone; for each item, try 30
random points between 14 m and the edge and keep the one **farthest from everything
already placed** (best-candidate sampling). Items of the same kind count double
distance, items of the same family 1.5x, so altars spread apart, shops spread apart.
Scenery landmarks (grove, fairy ring, arch, hollow, meadow, boulders, ponds) are
reserved first by the terrain generator so nothing lands on them. Counts scale with
map area (`0.5 + 0.5 x areaMul`).

Per normal zone (before area scaling):
| thing | count | what it does |
|---|---|---|
| Guardian monument | 1 | wakes the zone boss (seals modal first) |
| Unown altar | 5 | **charge shrine**: stand in the circle (8 / 14 / 22 / 35 s for common / rare / epic / gold, the circle shrinks 6 -> 4.5 m, progress drains if you leave). Pick 1 of 3 boons (gold: 2 of 4). Epic and gold spawn 4 / 6 waves while charging. ~30% rare, ~15% epic, up to 30% chance one is gold (luck). Ring colour on the minimap = rarity (blue, green, purple, gold). |
| Rhydon | 1 | the "roar" difficulty key-in above |
| Gengar altar ("greed") | 1 | +20% difficulty, +25% XP and gold, permanent |
| Cursed altar | 1 | rare item now; +15% enemies and +10% difficulty |
| Challenge altar | 2 | summons 8 + 3 x zone of one species around you; kill them all for a free chest |
| Cursed chest | 2 | free chest, 40-80% chance of a better one, +5% difficulty, triggers an ambush |
| Free chest | 3 | 1 reward |
| Paid chest | 14 | escalating price, choice of 3 (inferred from the count passed) |
| Rock / berry bush / bounce mushroom | 14 / 5 / 3 | coins; 50% heal; launch pad onto ledges |
| Shops and NPCs | ~9 | Meowth shop, Ditto (clone an item), Hypno (forget a move), Porygon (trade one stat for another), Snorlax (blessing or gold), Magnemite (vacuum all XP), slot machine, fossil (revive for max HP), dojo (challenge for a blessing), egg nest (hatches after N kills), caged Pokemon (pay to free: XP + research) |
- Shown via minimap icons, each with a ring; interactables have a reuse timer in Endless.
  Chests had light beacons until opened. After the boss dies the HUD tells you how many
  chests are left and marks them; the portal gets an edge-of-screen arrow.
- Sanctuary zone: just one interactable, the **shrine**, which wakes the legendary.
- Portal: spawns at the boss's death spot (pulled inward if near the edge).

## 4. Random events (part of How it works)

Pool of four, each used at most once per run (Endless refills), picked by weight
(Meowth 0.8, others 1), blocked while a boss, map event or other event runs.
- **Spectral Fog** (45 s): sky goes violet, view distance ~26 m, minimap blanks,
  ghostly flying enemies with double XP spawn in packs of 3 + zone every 4 s (max 30).
- **Electric Storm** (40 s): dark sky, rain soaks enemies (wet status), lightning every
  0.9-1.6 s: 35% at your feet, else on an enemy; yellow circle r 3 with a 0.6-1.1 s
  fuse; hits you for real damage, enemies for 30% HP + paralysis.
- **Eclipse** (40 s): near-dark red sky, night species spawn, elites +12%, and a shiny
  (rare catchable) can appear.
- **Golden Meowth** (25 s): a fleeing treasure enemy that drops coins on every hit;
  minimap marks it.
- **Map events** (separate, one per map): volcano eruption, cave-in, water spout that
  launches you onto the horde, blizzard (wind pushes you, take cover behind rocks or
  freeze if you stand still), golden Magikarp, a fleeing Farfetch'd to catch from
  behind... 45-50% chance per zone, at a random time between 75 and 420 s.
- **Mewtwo invasion** (rare, zone 2-3, 70-150 s in): everything goes silent, all
  enemies vanish, a 22 m psychic cage forms and you duel a hard boss inside it.
- **Rifts**: player-opened side dungeons using incense (dropped by Dominants, Summoners,
  challenges, guardians). Seal it by beating waves and an Alpha; ignore it and it
  "overflows", buffing the whole horde. Each rift rolls affixes from a weighted list:
  banes (swift horde +35% speed, armour +70% HP, fury +30% damage, extra elites,
  colossal Alpha, clock -35% time, fasting, shockwaves to jump, meteors, gale, escort,
  regen), boons (harvest, arsenal, treasure, gold rush) and twists (dual type, fog,
  eclipse). The player picks the risk card (calm / even / risky / reckless = 0-3 banes)
  and reward scales with banes.

## 5. Other modes (brief)

Endless (milestone boss every 5 min, pacts/curses after each, migrate through portals
to new land, night at 45 min), Tower (Lavender Tower floors with puzzle bosses), Boss
Rush (weekly, 10 rooms alternating prep room / arena: guardian, guardian, legendary,
legendary, Mewtwo; fixed HP, real-time clock, medals and leaderboard), Raid (a
Dynamax boss after a prep room), Expedition (huge Wilds / Safari maps: loot, extraction
windows, red night, collapse), Mutation (daily rule set), Relay, Versus, Duel, co-op,
Training. All reuse the same director and boss code with different curves.

---

## 6. What makes it feel good

1. **One map, three moods.** Re-rolling the layout and moving the sun from morning to
   dusk makes three zones feel like a journey at almost no art cost, and the evolving
   enemy pool (babies -> adults) tells the same story.
2. **The player chooses when the fight starts.** The boss waits at a monument; you farm
   until ready, with the 10-minute clock and the Final Swarm as the pressure. Agency +
   urgency.
3. **Every boss fight lasts about the same time** (40-60 s, legendaries ~60 s with
   18 s minimum phases) because HP follows your DPS, with a damage-rate cap and an
   exhaustion fallback. Strong builds still feel strong (escorts and adds melt) but the
   boss gets to show its moves.
4. **Readable danger.** Every heavy attack is a ground shape first (circle, lane, cross,
   ring), coloured by meaning, with a fuse around 0.75-1.1 s. Bosses name their moves
   on screen. Rings must be jumped, which uses the jump button.
5. **Bosses fight back against degenerate play**: leap if you kite, speed up if you never
   get hit, percent-of-max-HP hits that armour can't erase, wounds that slow healing.
6. **Risk is a menu**: Rhydon roars, Gengar altar, cursed altar/chests, seals, rift
   cards, tier choice. Each is opt-in and pays in loot. This is the "key in difficulty
   at different points" Mark noticed.
7. **The zone is scripted, not just random.** Fixed beats (Alpha at 2:30, swarm, elite
   wave, Dominant, event) give a rhythm with a peak every 60-90 s.
8. **Payoff moments**: boss death = banner, hit-stop, shake, portal, a cluster of free
   chests, relic pick. Time-attack splits on the HUD and medals make replays matter.

## 7. How we could do the same in Portion Control (Babylon.js, ES5)

We already have 6 stages each with a boss, minibosses, chests, shrines, a portal and
7-minute runs. Suggestions, roughly in order of value / cost:

1. **Zone variants per stage (cheap, big win).** Split a stage into 3 zones of ~2:20
   (or keep 7:00 per zone if we want longer runs). On the portal, re-run the map kit
   with `seed + zone * 7919` (MapKit recipes are already rule-based, so a new seed = a
   new town). Add a `zones` look list to `PC3.STAGE_DEF` (morning / afternoon / dusk:
   sky, fog, sun colour and direction, motes) and lerp from the base. Let ENEMY_DEFS
   carry a `tier` so zone 1 spawns basic snacks, zone 3 the ARMED/SPICY ranks
   (RANKS3D already exists: drive it by zone instead of only by time).
2. **A boss monument instead of a timed boss.** Place a `bossAltar` landmark at 55-97%
   radius with best-candidate spacing; the boss spawns when the player presses it.
   Keep the clock as pressure: at 0, a "FINAL SNACK RUSH" (x6 spawns, HP/damage creep)
   and later a slow HP drain. Put every number in `tuning.js` (BOSS3D / ZONES3D).
3. **DPS-tuned boss HP.** Keep a rolling damage meter (sum of player damage over the
   last ~20 s). On spawn: `hp = max(baseHp, min(4 * baseHp, dps * targetSecs))`,
   targetSecs 40 / 50 / 60. Add a per-second damage cap (maxHp / 25 s, 3 s bank) and an
   exhaustion multiplier after 2x targetSecs. This fixes "boss melts" and "boss takes
   forever" at once.
4. **Formalise our boss AI as generic + signature.** `PC3.BOSS_MOVES` already has five
   moves per boss. Restructure to: a shared generic pool (slam circles, ring of shots,
   charge lane, aimed fan, jumpable shock ring), alternating with that boss's 1-2
   signatures; enrage at 50% adds spiral / meteor / pools. Add anti-kite leap (>18 m for
   2.5 s) and the impatience ramp. Our `run.zone` circle/lane/cone + RED/GOLD colours
   already match their scheme.
5. **Final boss phases** (stage bosses or a run finale): 3 phases at 66/33%, 2.6 s
   invulnerable transition with a named banner, an arena change per phase, the 18 s
   barrier floor, attack-rate 1 / 1.12 / 1.3, an ultimate in phase 3. Breakable cover
   props that stop lane attacks.
6. **Opt-in difficulty landmarks** (kid-friendly names): a "Dare Bell" (Rhydon roar:
   boss +30% HP, +1 free chest, up to 3), a "Greedy Gnome" altar (+20% difficulty,
   +25% XP and gold), cursed chests that start an ambush, and 1-3 boss "seals" picked
   at the monument. Each must say exactly what it does in one short line.
7. **Charge shrines with rarity.** Our shrines can become stand-in-the-circle charges
   with tiers (8 / 14 / 22 / 35 s, shrinking radius, waves on high tiers, ring colour =
   rarity on the minimap), 5 per zone, offer 3 pick 1 (gold: pick 2 of 4).
8. **A director timeline per zone** in tuning.js: an ordered list of beats (new enemy,
   Alpha, swarm ring, stampede line, elite wave, miniboss, random event) with retry on
   conflict, and a tier offset that pulls beats earlier. Easy to test with the bot.
9. **Four global events + one per stage**: Fog (short sight, bonus-XP ghosts), Storm
   (yellow-circle lightning that hits snacks too), Eclipse (dark, rare drops), Golden
   Snack (fleeing coin piñata). Each 25-45 s, once per run, banner + sky change; our
   lighting is daytime so these double as visual variety.
10. **Time attack**: record zone splits, show them on the HUD and results screen, award
    Bronze / Silver / Gold / Champion with time limits that loosen 5% per tier.
11. **Difficulty tiers** as one table like theirs (HP, damage, speed, amount, cap, elite
    chance, telegraph time, enrage threshold, escort count) so every system reads one
    multiplier source.

Confidence: high for everything read directly (tables, timelines, formulas, labels).
Inferred / medium: the paid chest giving 3 choices, the altar `drain` meaning progress
decay, the exact purpose of the "late" type list, and that the zone look list is the
only per-zone art change (no zone-specific props seen).
