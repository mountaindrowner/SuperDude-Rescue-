# PokéBonk: progression and balance notes

Area: XP and levelling, the level-up offer, stats, scaling over time, the kill
streak, economy and meta. Written from reading the prettified bundles (mechanics
and numbers only, in my own words). Pointers are file:line in `pbsrc/`.
Confidence tags: **[read]** = read directly in code, **[inferred]** = my reading
of intent or a number I derived, **[unsure]** = guess.

Context the code gives: a classic run is **3 zones of 10 minutes**, each on a new
map; you wake the zone's guardian at an altar; after the guardian falls a "final
swarm" pushes you to the portal. Your level carries across zones. Three
difficulty tiers: Normal / Hard / Nightmare.

---

## 1. How it works

### 1.1 XP and levels

- **XP to next level** = `round(8 + 5.5 x L + L^1.8)` where L is your current
  level (dexmoves.js:2190, used by the player's level function at :2743). So
  15, 22, 32 ... 126 at L10, 201 at L14, 338 at L20, 629 at L30. A gentle
  power curve, no walls or spikes. **[read]** (Endless mode multiplies it by an
  extra curve; ignore for us.)
- Multi-level: picking up a big gem loops through as many levels as it pays
  for; each one queues a separate card pick (`pendingLevels`). **[read]**
- XP actually gained = gem value x your `xpGain` stat x the run's difficulty
  XP multiplier (1 + 0.15 per tier). **[read]** (dexmoves.js:2756, main.js:33732)
- **Enemy XP value** (enemies.js:13857): `(1 + BST/300)` (BST = the species'
  base-stat total, so bigger species are worth more, roughly 1.8 to 2.7 for
  normal mobs) x an early-game bonus (below) x a role multiplier: **elite x6,
  summoner x20, alpha x25, totem x35, boss x60**; "big" variants x3; horde
  fodder x0.4. **[read]**
- **The early chunk factor** (boss.js:22416): ordinary spawns get HP x
  `1.35 + 1.05 x max(0, 1 - t/480 s)` - i.e. **x2.4 at 0:00 falling to x1.35 by
  minute 8** - and their XP is raised by 35% of that bonus (x1.49 at the start,
  x1.12 late). Early enemies are fewer, chunkier and juicier. **[read]**; that
  it exists to make early kills feel weighty is **[inferred]**.
- **Gems**: one XP orb per kill, value as above. Four looks by value (<4,
  4-11, 12-39, 40+: colour and size step up, the big ones get a ring and burst
  on pickup) (main.js:9141, :9388). Orbs **never expire**; other pickups do
  (heal 60 s, magnet/bomb/repel 120 s). **[read]**
- **Merging**: every 1.2 s, if more than ~240 resting orbs exist, any orb older
  than 1 s merges into the first orb in its 3.5 m grid cell (values add). Past
  500 live orbs a new drop is added into the nearest existing orb instead.
  (main.js:9218, :9443) **[read]** So late game you see a few fat purple/red
  gems instead of thousands of green ones.
- **Pickup**: base pickup radius **6 m**; once inside, an orb homes in at
  `16 + 6 x age` m/s and is collected within 0.9 m. A short 0.45 s chain timer
  raises the pickup sound's pitch per orb (`xpChain`). Magnet power-up pulls
  every XP + coin for 4 s x your power-up stat. **[read]**
- **XP chunks that scale with you**: many rewards pay a fraction of your
  *current* level requirement rather than a fixed number: 35%, 30%, 8% or 6% of
  `xpNext` from various events/chests (main.js:10504, :10987, :11499, :11805),
  and an Alpha kill drops a Rare Candy (instant level). **[read]** This is an
  automatic catch-up: these always feel like a meaningful bump. **[inferred]**
- **Hold levels**: a toggle lets you bank level-ups and open them later
  (`levelsHeld`, `openHeldLevels`, main.js:35467-35491). **[read]**

**Pace check vs Mark's playtest** (Lv2 at 0:20, Lv15 at 2:33): Lv2 needs 15 XP
= about 5 early kills at ~3 XP each; plausible at the opening spawn rate. Lv15
needs **1,328 cumulative XP** = ~8.7 XP/s average by 2:33. The director's
income alone over 2.5 min buys roughly 170-200 ordinary spawns (~550 XP), so the
rest likely came from lab XP bonuses (up to +30% Study, Flute +10%/lvl),
tier XP (+15%/tier), the first swarm/events, scaled-XP chunks and Rare Candy.
**[inferred, medium-low confidence]**: the curve fits, the exact mix I can't
verify without playing.

### 1.2 The level-up offer (buildplan.js:9714-9819, main.js:35535-35604)

**Card count**: 3; **4** with the Lab upgrade "Fourth choice" (3,000-dust class
price). **[read]** If only one offer exists and a setting is on, it is auto-taken.
If **nothing** can be offered: heal 20%, +15 gold, and a tiny permanent
"training" bonus per empty level (a banner says so once you've learned
everything). **[read]**

**What goes into the pool** (each entry is a "ticket"; more tickets = more
likely):

1. **New move** (only if a move slot is free):
   - your character's **signature kit** moves, unlocked at player level
     0 / 2 / 4 / 7 for kit slots 1-4 (looks.js `Ne`), **3 tickets each**;
   - one **learnset** move (moves the species learns at or below
     `2.6 x level + 10`), with 35% chance;
   - one **shared kit** move borrowed from another character you own of a
     matching type, 50% chance;
   - **favourites** (a player-marked list with %-chances, improved by the Lab's
     "Affinity") jump straight to the front. **[read]**
2. **Move upgrade**: each owned move below its cap gets **2 tickets**. **[read]**
3. **Passive ("vitamin") upgrade**: each owned passive below its cap gets
   **2 tickets**. **[read]**
4. **New passive** (only if a passive slot is free): each unowned passive enters
   the main pool by a category chance - **damage 65%, utility-offence 45%,
   economy 35%, defence 25%** - otherwise it is kept only as filler. (So damage
   passives show up most.) **[read]**

Then: shuffle; **force the first move card (new or upgrade) to the front** so
almost every level-up shows at least one move option; favourites in front of
that; take the first N distinct keys; if still short, top up with leftover new
moves, then filler passives. **[read]** Everything is seeded per level, so a
reroll redraws from the same pool (and the roll log is kept for anti-cheat).

**Slots and caps** **[read]**:
- Moves: **3 slots** (4th via Lab, 1,500), max level **8** (10 with an item);
  fusion moves max **5 stars**.
- Passives: **3 slots** (+1, +1 via Lab), max level **10** (12 with an item).
- When slots are full, "new" tickets simply aren't added; the pool is upgrades
  only.

**Rarity** (5 tiers: Common grey, Uncommon green, Rare blue, Epic purple,
Legendary gold; rules.js:3990). Rolled **per card** (buildplan.js:9618). Base
weights 70 / 24 / 5 / 0.9 / 0.12, but the upper three **ramp in by a "power"
number** `c = level + luck/8 + 12 x (zone - 1)`: Rare fades in from c 3 to 10,
Epic 8 to 18, Legendary 14 to 26. Luck (s = luck/100) divides common's weight by
(1+s) and multiplies the others by (1+s/2), (1+s)^2, (1+s)^3, (1+s)^4. **[read]**

| situation | Com / Unc / Rare / Epic / Leg (%) |
|---|---|
| Lv2, luck 0 | 74.5 / 25.5 / 0 / 0 / 0 |
| Lv10, luck 0 | 70.6 / 24.2 / 5.0 / 0.2 / 0 |
| Lv26+, luck 0 | 70 / 24 / 5 / 0.9 / 0.1 |
| Lv26, luck 30 | 58 / 30 / 9 / 2.1 / 0.4 |
| Lv26, luck 60 | 47 / 34 / 14 / 4.0 / 0.9 |
| Lv30, luck 100, zone 2 | 35 / 36 / 20 / 7.2 / 1.9 |

(derived from the formula) **[inferred numbers, formula read]**

**What rarity changes**: a multiplier on the card's numbers, **x1 / 1.2 / 1.45
/ 1.75 / 2.1** (rules.js:3992). **[read]**
- Passive card: per-level value x rarity (e.g. Area +10% common, +21% legendary).
- Move upgrade card: picks **2 random stats** from that move archetype's allowed
  list (**3 stats at Epic/Legendary**), each scaled by rarity: damage +22%,
  cooldown -8% (cap -25%), area +15%, projectile speed +15%, duration +20%,
  crit +5%, status chance +25%, +1 projectile (+2 at Epic+), +1 pierce/bounce
  (rounded rarity). **Plus a flat +8% damage every level regardless.**
  (moves.js:101886-101977) **[read]**
- Each of ~25 move **archetypes** (bolt, orb, lob, barrage, homing, beam, cone,
  nova, aura, orbit, strike, dash, chain, smite, meteor, boomerang, trap,
  vortex, wave, trail, drain, spin, weather, buff, random, fusion) has its own
  base damage / cooldown / count / area and its own upgradeable-stat list
  (moves.js:100762). A move's base damage is then scaled by the source move's
  power (x0.85-1.3) and cooldown by power/priority. **[read]**

**Card UI facts** (main.js:43798-43840, buildplan.js:9850): title, "Level a ->
b (max m)" or "Fusion star a -> b", the exact upgrade lines ("+22% damage",
"-8% cooldown"), a NEW / UPGRADE tag, rarity colour band + shine at Rare+, and:
- **"Affects: <your moves>" / "None of your moves use it"**: only for stats
  whose value depends on the move: physical / special damage (by move class),
  projectiles (archetype upgrades `count`), projectile speed (`speed`), area,
  duration. The list is your equipped moves that qualify. (buildplan.js:10058-
  10072) **[read]**
- **Fusion hints** on the card: "With this upgrade, X is ready (with Y)" when
  both partner moves will be at level 8; "Closer to X: move Lv n/8"; "Fusion X:
  missing Y". Fusion = two specific max-level moves combine (like VS
  evolutions). (main.js:38442-38466) **[read]**

**Reroll / Skip / Banish** (main.js:33741, :35582-35587) **[read]**:
- Per run: **Reroll 2, Skip 2, Banish 1**, + Lab levels (up to +6 each) +
  character friendship perks (+1 each at friendship 8 / 13 / 18).
- Reroll redraws the whole hand.
- Skip takes nothing and pays gold = max(10 x zone, 20% of the current chest
  price).
- Banish removes that option for the rest of the run (a move upgrade banish
  freezes that move at its level, the card warns "won't upgrade again"); a
  variant banishes a whole borrowed kit. Banishes can also be pre-set in the
  profile ("archive") so items/moves never appear.

### 1.3 Stats

**Full stat list** (boss.js:169-208): max HP, regen/s, armor, evasion, shield,
move speed, damage, physical dmg, special dmg, attack speed, projectiles, area,
duration, projectile speed, crit chance, crit damage, lifesteal, thorns,
knockback, pickup range, XP gain, gold, luck, difficulty, elite damage, extra
jumps, jump height, status chance, status damage, healing, super-effective dmg,
flinch, bounces, enemy amount, mega-crit, overheal, power-ups, elite spawn,
slam (fall) damage. Each is tagged as flat, multiplier, or percentage-points.

**Base values** (boss.js:218) **[read]**: derived from the character's six base
stats as shares of the total (average share = 1):
- max HP = (70 + 45 x hpShare) x growth; regen 0.25 + 0.25 x hpShare;
  armor 6 x defShare + 3 x spdefShare; evasion 2% + 2% x speedShare;
  move speed 0.92 + 0.12 x speedShare.
- damage = **1 + 0.12 per evolution stage** (also +12% at player level 24 and 44
  if you haven't evolved, "grew stronger" toast).
- physical / special multipliers 0.85-1.3 by attack vs sp.attack share.
- crit 5%, crit dmg x1.75, pickup 6, everything else 1 or 0.

**How sources combine** (boss.js:270) **[read]**:
1. Lab and friendship bonuses are added straight onto the base numbers.
2. All flat "+N" mods from every source are added.
3. Multipliers are grouped by source (passives, items, temp buffs, ability,
   active buffs, allies, relics, forms...). **Inside a group, bonuses add**
   (+10% and +10% = +20%); **groups multiply** with each other; any multiplier
   below 1 always multiplies on its own.
4. Clamps: evasion max 60%; crit chance over 100% spills into **mega-crit**;
   overheal max 100%; attack speed floor 0.3; luck also gives luckMult =
   1 + luck/100. Armor -> damage taken x (1 - armor/(armor+45)).

**Level-ups give no automatic stats** - all power comes from the cards,
evolutions, items and the Lab. **[read]** Passive per-level values (common
rarity): physical/special dmg +10%, armor +5, shield +12, move speed +7%, max HP
+18, projectiles +0.5 (a whole projectile every 2 common levels), attack speed
+8%, crit +5 pts, projectile speed +12%, evasion +3.5 pts, status chance +15%,
area +10%, duration +10%, regen +0.7, gold +15%, XP +10%, luck +10, lifesteal
+2 pts, pickup +1.2, plus a curse (+12% difficulty, +6% XP and gold per level),
thorns, overheal, elite-lure, power-up and a "loaded dice" wildcard. (rules.js:
5302-5528) **[read]**

### 1.4 Scaling over time

Clock: each zone has its own clock, but zones 2/3 start as if 75 s / 150 s had
already passed (rules.js:8732). **[read]**

- **Enemy HP multiplier** (rules.js:8734): `(1 + 0.3t + r x t'^2) x zoneBase`,
  t in minutes; zoneBase **1 / 5.5 / 13**; r 0.15 / 0.07 / 0.05; zone 1 has a
  1.5-minute grace before the squared term. Zone 1: x1 at 0:00, x4.3 at 5:00,
  x14.8 at 10:00. Zone 2: x8 -> x73. Zone 3: x27 -> x163. **[read + derived]**
- Raw enemy HP = (12 + 0.055 x BST) x that x tier x early chunk factor; elites
  x4.5, summoners x14, alphas x22, totems x30, bosses x70. (enemies.js:13846)
- **Enemy damage** = (1 + 0.13t) x zone 1 / 2 / 3.1 x a late-zone tier factor;
  base 5 + atk/16 + spatk/24, elite x1.4, boss x2.2. **[read]**
- **Enemy speed** = min(1.3, 1 + 0.02t + 0.06 per zone), cap 6.2 m/s. **[read]**
- **How many**: the director earns spawn credits per second
  `0.7 + 0.014 x sec + 0.5 x min^1.75` (0.7/s at start, 13/s at 5:00, 37/s at
  10:00) x (1 + 0.35 per zone) x difficulty x amount; a card (species) costs
  `1 + BST/220`. Live cap `10 + 0.65 x sec + 4.5 x min^2` (54 at 1:00, 318 at
  5:00, 850 at 10:00) x (1 + 0.6 per zone). (boss.js:22560, rules.js:8763)
- **Elites**: chance per spawn 1.2% + 0.4%/min + 3% per later zone + tier
  (0 / 4 / 8%), none in the first 90 s of zone 1; the **first elite in each
  zone drops a free chest**. (boss.js:22544, moves.js drops) **[read]**
- **Scripted beats** (boss.js:22215): a new enemy species ("card") every ~1 min;
  specials, Alphas at 2:30 / 5:30 / 8:00, swarm or stampede ~3:55 then 6:30 /
  8:40, elite waves 5:30 / 7:30, totems, a summoner at 6:00, random events.
  Hard/Nightmare pull these 15 / 30 s earlier. **[read]**
- **Difficulty tiers** (rules.js:8740): HP x1 / 1.4 / 1.9, damage x1 / 1.42 /
  1.96, speed x1 / 1.08 / 1.16, amount x1 / 1.3 / 1.6, swarm/event sizes x1 /
  1.2 / 1.4, telegraph time x1 / 0.92 / 0.85; rewards: XP +15%/tier, end-of-run
  dust +50%/tier. **[read]**
- **Overtime pressure** (rules.js:8945, [inferred purpose]): from 8:00 (10:00 in
  zone 3) a growing HP drain starts (x2.4 per minute) and healing fades to 50%
  over 4 min; after the boss, the **final swarm** multiplies credits x6, spawns
  elite packs, and enemy HP grows x6 per minute / damage x2.5 per minute, speed
  +8%/min (cap x1.6). It is a soft "leave now" timer. **[read numbers]**

**Player power curve vs enemies** **[inferred]**: enemy HP in zone 1 grows ~15x
in 10 min. The player's damage compounds from: +8%/move level plus +22%
damage-ups x rarity, ~+10%/passive level in separate multiplicative groups,
items, +12% per evolution, extra projectiles. Two maxed moves already sit near
x3-4 each before passives; the grouped-multiplicative stacking lets a focused
build reach x15+ by 10:00, and the zone 2 x5.5 jump is meant to be met by the
evolution (+12%), fusion and the items bought with zone 1 gold.

### 1.5 Kill streak combo (main.js:34268-34280, :36672)

- Every kill +1; the streak dies after **3 s** without a kill. The 3 s timer
  pauses while a menu is open. Horde fodder doesn't count. **[read]**
- Milestones **10, 25, 50, 100, 150, 200, 300, 400, 500, 750, 1000**, each paid
  once per run: gold `(3 + 0.04 x streak) x zone`; from 25 a 4 s **XP magnet**;
  from 50 a **15% heal**. Toast + ring + its own sound; the streak sound rises
  per kill. Best streak is a run stat. **[read]**
- An item scales attack speed with the live streak (+1.5% per 10, cap +25%);
  a "streak" contract in Survival mode asks for a streak target. **[read]**

### 1.6 Economy and meta

**In-run gold** **[read]**: 0.2 gold per kill x gold stat (accumulated, dropped
as coins); streak milestones; skip; events. Sinks:
- **Chests** cost 18 x a steep curve of chests bought: 18, 43, 69, 96, 154,
  256 (8th), 341 (10th), ~2,200 (15th) (buildplan.js:7645). Item rarity roll is
  the same rarity function with +10 bonus luck; damage items are 2x as likely
  as defence ones, and items tagged with your type 4x (buildplan.js:10037).
- **Shop**: item price by rarity, x2.2 per zone, bounded by a fraction of the
  chest price; rerolling the stock costs x1.5 each time.
- **Slot machine** with a **pity counter**: "guaranteed item after N spins with
  no prize" (main.js:44374).

**Stardust** (end of run, rules.js:8263): kills on a diminishing scale (0.04 each
for the first 5,000, 0.012 to 40,000, then 0.001) + 1 per 12 s survived (cap
30 min) + 60 per extra zone reached + 60 per boss + 10 per alpha + 300 for a
win, then x(1 + 0.5 x tier). A normal winning run is roughly **800-1,000 dust**
**[inferred]**. Plus achievement/quest dust (80 to 6,000 each), new-species and
shiny bonuses, daily reward.

**The Lab** (rules.js:5640-5864), prices `round5(base x growth^level x 0.85)`
**[read]**:
- Stats: Damage +4%/lvl (8 lvls, 85 -> 895), HP +8 (8), Speed +2.5% (6),
  XP +5% (6), Gold +8% (6), Luck +5 (6), Pickup +0.6 (5), Regen +0.2 (5),
  Armor +2 (6), Crit +1% (5), Attack speed +2% (5), Area +3% (5), Ultimate
  charge +4% (5).
- Run tools: Reroll / Skip / Banish +1 each (6 levels; reroll 100, 145, 200,
  280, 390, 550), Fourth card (one level, ~2,550), 4th move slot (~1,275),
  passive slots +1/+1 (~1,020 / 2,550), start with a Max Revive (~4,250),
  bigger bag (bring 3 items).
- Collection: research speed, ally slot, item archive (exclude items), wanted
  Pokémon, Affinity (favourite-move odds, 18 levels).
- **White Flute** (5 levels): +12% enemies, +10% XP, +5 luck per level; a free
  toggle - an opt-in "curse".
- Item unlocks: ~100 items bought into the drop pool for 150-3,500 dust.

**Character mastery ("friendship")**: per-character XP per run = 8/min + 2 x
sqrt(kills) + 15/boss + win bonus; perks at levels 3-20: +10 HP, +3% speed,
+1 reroll, +2 armor, +1 skip, ultimate +5%, +1 banish, +5% XP. (cosmetics.js:
1322-1387) **[read]**

Other layers (brief): quests/achievements in 12 categories with dust rewards;
daily/weekly tasks; daily login reward; a season pass with pass XP; a daily
consumables shop whose prices rise 50% per buy. Characters are unlocked by
catching/researching species (kills of a species fill its research).

### 1.7 Balancing helpers

- **Rewards scaled to xpNext** (35% / 30% / 8% / 6% of a level) and Rare
  Candy: always meaningful, never overpowered. **[read]**
- **Guaranteed move card** in every hand; damage passives weighted up; fillers
  so a hand is never empty; empty level-ups heal and pay. **[read]**
- **Early chunk factor** (fewer, tougher, richer early enemies). **[read]**
- **Rarity ramps by level and zone**, so legendaries can't happen in the first
  minutes but are common enough later. **[read]**
- **Chest price climbs steeply**, a natural brake on item snowballing. **[read]**
- **Slot pity**, **first elite = free chest** per zone. **[read]**
- **Opt-in curses** (Cursed passive, White Flute, difficulty stat) trade danger
  for XP/gold/luck. **[read]**
- No dynamic difficulty from player performance found; scaling is purely by
  clock, zone and tier. Anti-cheat code (rules.js:8617) bounds plausible
  level/kills for leaderboards; not a balance mechanic. **[read]**

---

## 2. Key numbers (cheat sheet)

| knob | value |
|---|---|
| XP to next | 8 + 5.5L + L^1.8 (15, 22, 32, 54@5, 126@10, 338@20, 629@30) |
| cumulative XP for Lv15 | 1,328 |
| enemy XP | (1 + BST/300) x early bonus (1.49 -> 1.12) x role (elite 6, alpha 25, boss 60) |
| pickup radius | 6 m base; +0.6/Lab lvl; +1.2/passive lvl |
| gem merge | >240 orbs, cells 3.5 m, every 1.2 s |
| cards | 3 (4 with Lab) |
| tickets | kit move 3, owned move up 2, owned passive up 2, new passive 25-65% |
| rarity mult | 1 / 1.2 / 1.45 / 1.75 / 2.1 |
| rarity base weights | 70 / 24 / 5 / 0.9 / 0.12, ramps by level+luck/8+12/zone |
| move level | +8% dmg + 2 random stats (3 at Epic+), max 8 |
| slots | moves 3 (+1), passives 3 (+2) |
| reroll/skip/banish | 2 / 2 / 1 + Lab (+6) + friendship (+1) |
| skip pays | max(10 x zone, 20% chest price) gold |
| streak | 3 s window; 10, 25, 50, 100 ... 1000; gold, magnet >=25, heal >=50 |
| enemy HP zone 1 | x1 -> x4.3 (5:00) -> x14.8 (10:00) |
| zone base HP | x1 / x5.5 / x13 |
| enemy dmg | (1 + 0.13/min) x 1 / 2 / 3.1 |
| tiers | HP 1/1.4/1.9, dmg 1/1.42/1.96, amount 1/1.3/1.6 |
| chests | 18, 43, 69, 96, 154 ... |
| gold per kill | 0.2 x gold stat |
| armor | taken x (1 - a/(a+45)) |

---

## 3. What makes it feel good

1. **A smooth, slightly super-linear XP curve** (no walls): level-ups arrive
   every few seconds early and every ~20-30 s later; the gap grows only as fast
   as the spawn rate, so the rhythm stays steady. **[inferred]**
2. **Every card has visible, exact numbers** (before -> after, +22% damage,
   -8% cooldown) and the rarity colour tells you how big before you read.
3. **Rarity is per card and amplifies the numbers** - a gold card is
   literally 2.1x and touches 3 stats. You *feel* luck, and luck/level/zone all
   feed it, so the late game has more exciting hands.
4. **The hand is curated, not random**: a move option is (almost) always there,
   your signature moves come early (3 tickets, unlocked by level), damage
   passives show up more than defensive ones, filler prevents empty hands.
   This is likely why Mark calls the levelling "balanced".
5. **Agency tools in small numbers** (2 rerolls, 2 skips, 1 banish) that the
   Lab and character mastery slowly grow - choice becomes a meta reward.
6. **"None of your moves use it"** removes trap picks and teaches synergy;
   fusion hints show progress toward a goal on the very card you're choosing.
7. **Additive within a source, multiplicative across sources**: stacking one
   stat has diminishing *relative* returns, mixing passives + items + buffs is
   rewarded. Builds grow fast but don't explode from one stat.
8. **Clock-driven enemy growth with stepped zones**: each new map is a visible
   jump (x5.5, x13) that your zone-1 build must earn its way through.
9. **The streak** gives a second, faster heartbeat (3 s window) with small,
   frequent rewards (gold, a magnet sweep, a heal) - it rewards staying in the
   crowd.
10. **Rewards sized to your level** (chunks of xpNext) mean a chest or event is
    always worth it, early or late.

---

## 4. How we could do the same in Portion Control

Our frame: 7:00 runs (900-s schedule on a faster clock), 23 weapons + 23
evolutions, 5 + 5 slots, 3-card level-ups with no reroll/skip/banish yet, gold
SHOP, all knobs in `src/snack/tuning.js`. Our XP curve is VS-style (+10 / +13 /
+16 per level with walls at 20 and 40) at XP_MULT 0.4.

1. **Rarity on level-up cards (highest value)**. Add a per-card rarity roll
   with PokéBonk's shape: weights 70 / 24 / 5 / 0.9 / 0.12, ramped by
   `level + luck/8` (our luck passive feeds it), multiplier 1 / 1.2 / 1.45 /
   1.75 / 2.1 on the card's step. For weapons, a Rare+ card could apply the
   level step x mult, and Epic+ could add one extra bonus (e.g. +1 Amount).
   Colour band + shine on our console cards. Knobs: `RARITY3D` in tuning.js.
   Kid-safe names: "Common / Good / Great / Super / Legendary"?
2. **Curated hand**. Port the ticket rules: owned weapon/passive below max = 2
   tickets; new items only while a slot is free; damage passives more likely
   than defence; force at least one weapon card into each hand; fillers (gold
   or a snack heal) so a hand is never empty. Our "empty" fallback can copy
   theirs: heal 20% + a few coins.
3. **Reroll / Skip / Banish**: start 2 / 2 / 1 per run, sell +1 levels in the
   SHOP (prices like 100, 145, 200, 280, 390, 550 in our gold). Skip pays coins.
   Banish = gone for the run. Hook them into the 3D level-up UI (front3d/hud3d).
4. **"No weapon uses this" warning**: we already have stats that only some
   weapons use (bigger, fly faster, last longer). A line on the card - "Helps:
   Toaster Zap, Pizza Mage" or "None of your weapons use this" - is cheap and
   kid-friendly. Must keep the 46-character rule.
5. **Evolution progress on cards**: "With this, X is ready to EVOLVE (with Y)"
   and "X: level 6/8" on the weapon card, since our weapons evolve from chests.
6. **XP curve**: consider replacing the linear+walls curve with a smooth
   `a + b x L + L^1.8`-style curve, tuned to our 7:00 clock so Lv ~25-30 lands
   near the end. Measure with `tools/snack_bot.js`. The PokéBonk pace (Lv15 at
   2:33 of a 10-minute zone) is about 2.6x faster than a 7:00-run needs if we
   aim for a similar final level; scale by tuning, not by copying.
7. **Early chunk factor**: ordinary snacks spawn with HP x2.4 -> x1.35 over the
   first 8 (game-clock) minutes and give +35% of that as bonus XP. Fewer,
   juicier snacks early makes the opening less empty. Cheap to try.
8. **Gem tiers + merging**: 4 gem looks by value (<4, 4-11, 12-39, 40+), merge
   in 3.5 m cells past ~240 resting gems, gems never expire. Helps both feel and
   our thin-instance budget.
9. **Kill streak**: 3 s window, milestones 10 / 25 / 50 / 100 / 150 / 200 /
   300 ..., coins `(3 + 0.04 x n) x stage`, magnet at 25+, heal 15% at 50+, a
   rising pitch per kill and a console banner. Freeze the timer in menus.
10. **Stat stacking rule**: adopt "add within a source group, multiply across
    groups" (passives / items / temporary buffs / hero ability). It keeps any
    one passive from running away while rewarding mixed builds.
11. **Scaled rewards**: chests/events/bosses that pay "35% of a level" instead
    of fixed XP keep late rewards meaningful.
12. **Chest price curve**: if 3D chests cost gold, use a steep climb (x2.4,
    x1.6, x1.4 ... and much steeper after 10) instead of a flat price.
13. **Meta**: our SHOP already sells stat ups; add the "run tools" row (reroll,
    skip, banish, 4th card) as the expensive late buys, and an opt-in "Spicy
    Mode" (like the White Flute): more snacks, more XP and luck.
14. **Per-hero mastery** (later): small perks per hero at mastery levels, using
    their formula (minutes + sqrt(kills) + bosses + win) as a starting point.

Suggested order: rarity + curated hand (1, 2) -> reroll/skip/banish (3) ->
warning + evolution hints (4, 5) -> streak (9) -> curve and early-chunk retune
with the bot (6, 7) -> gems (8) -> meta (13, 14). Every new knob goes in
`tuning.js` with the PokéBonk reference value beside it, and each gets a
`snack3d_acceptance.js` test.
