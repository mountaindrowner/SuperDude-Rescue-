# PokeBonk combat: moves, projectiles, hit feel, items, stats

How the combat in PokeBonk is built: weapons ("moves"), projectiles, hit feedback, passives, fusions and the stat pipeline. Everything is in my own words. Code is pointed to only by file:line or identifier. The source strings are Spanish (the English text bundle maps them), so the labels below are translations. "(inferred)" marks a reading I could not fully confirm.

Main locations in `pbsrc/`:
- archetype table: moves.js:100762 (`zR`)
- move to archetype map: moves.js:101085 (`UR`)
- per-move tweaks: moves.js:101515 (`GR`)
- name-regex fallback: moves.js:101619 (`KR`, `qR`)
- move builder: moves.js:101717 (`az`)
- per-tick firing: moves.js:102131 (`Gz`)
- projectile pool: moves.js:94963 (`aI`)
- hit resolver: moves.js:95540 onward (`OI.strike`)
- statuses and reactions: moves.js:95886 / 95949
- stat base: boss.js:218 (`ft`). Stat combine: boss.js:270 (`pt`)
- level-up offers: buildplan.js:9719 (`rp`). Rarity roll: buildplan.js:9618 (`Zf`)
- vitamins: rules.js:5302. Held items: rules.js:4048 onward
- fusions: machine.js:350 onward
- ultimate: main.js:30059 onward
- damage numbers: enemies.js:4450 (`$r`). Particle atlas: enemies.js:3624 (`zr`)

---

## 1. How it works

### 1.1 About 22 archetypes and hundreds of moves (the main trick)

PokeBonk does not write hundreds of weapons. It writes **about 22 behaviour archetypes** and maps every Pokemon move onto one of them. The archetypes are:

bolt, orb, lob, barrage, homing, beam, cone, nova, aura, orbit, strike, dash, chain, smite, meteor, boomerang, trap, vortex, wave, trail, drain, spin.

There are also four special ones: weather, buff, random (Metronome) and fusion.

Each archetype is one data record holding `dmg`, `cd`, `count`, `area`, `speed`, `dur`, `pierce`, a label, a one-line description, and a `stats` list. The `stats` list is the set of upgrades that archetype can roll. For example, bolt can roll dmg/cd/count/pierce/speed/crit/bounce, but nova can only roll dmg/cd/area/status/crit.

**How a move gets its archetype** (`ZR`), in priority order:
1. An explicit override map with about 430 entries: flamethrower is a cone, thunderbolt is a chain, surf is a wave, and so on.
2. For status-class moves: weather, buff or trap.
3. Zero-power physical moves become strike.
4. Moves with drain become drain.
5. Multi-hit moves become barrage.
6. A regex on the move name: beam/laser/cannon → beam, punch/claw/fang/kick → strike, quake/wave/burst → nova, breath/wind/powder → cone, meteor/comet → meteor, storm/tornado → vortex, bomb → lob, ball/orb/sphere/pulse → orb, rush/tackle/charge → dash, spike/trap → trap, thunder/bolt → chain, "rang" → boomerang.
7. Never-miss special moves become homing.
8. Otherwise, a per-type default pair (physical, special). Example: fire is (strike, orb), water is (dash, bolt).

**How a move's numbers are built** (`az`). The archetype's numbers are scaled by the real move's data:
- **Power factor** = clamp(0.72 + power/260, 0.85, 1.30). This multiplies dmg, so power 40 gives ×0.87 and power 120 gives ×1.18.
- **Cooldown factor** = clamp(0.88 + (power−60)/500, 0.85, 1.15), times another 0.85 for priority moves. Stronger moves recharge a little slower; quick-attack style moves recharge faster.
- **Status**: the move's own ailment, with chance clamp(ailment% × 1.6, 0.15, 0.80). If it has none, it gets the type's default status at 12%. That default is: fire → burn, water → wet, electric → paralysis, ice → freeze (chill), grass → root, psychic → confusion, ghost → curse, dark → heal-block, fairy → charm, fighting/flying/steel → knockback, rock/ground → stun, bug/poison → poison. Status-class moves get 80%.
- **Drain**: clamp(drain% × 0.3, 0.05, 0.25). The drain archetype defaults to 12%.
- **High-crit moves**: +15% crit.

A small per-move "special" table then patches count, spread, pulses, dmgMul and status. Examples: petal-dance gets count 3. Outrage becomes a nova with 3 pulses at 40% damage each. Double-kick gets count 2 at ×1.8.

**Visual skins are separate from behaviour.** A large registry keyed by move name (`PF`/`BF`/`zF`, which is most of moves.js's 100k lines) can supply optional hooks: `cast`, `trail`, `hit`, `boom`, `draw`, `orbit`, `aura`, `cone`, `beam`, `strike`, `dash`, `link`, `warn`, `sky`, `nova`, `zone`, plus `color`, `shape` and `size`. The archetype code calls a hook when it exists and draws the generic version when it does not. So a new move works the moment it is mapped, and can get a bespoke look later. Fusions and some species-specific variants (`OWN`, keyed `move:speciesId`) add more skins.

### 1.2 Slots, levels and upgrades

- **Moves**: an array of 4, with 3 open at the start (the 4th is a meta unlock). Each move levels 1→8. A meta item raises the cap to 10.
- **Each level-up of a move** adds a flat **+8% damage**. It then rolls **2 random upgrades** from that archetype's `stats` list, or **3** if the card's rarity factor is 1.6 or more (Epic or Legendary).
- **Upgrade values**, where r is the rarity factor (Common 1.0, Uncommon 1.2, Rare 1.45, Epic 1.75, Legendary 2.1):

| upgrade | value |
|---|---|
| damage | +22% × r |
| cooldown | −8% × r, capped at −25% per pick, applied multiplicatively |
| count | +1, or +2 at Epic and above |
| pierce / bounce | +round(r) |
| area | +15% × r |
| speed | +15% × r |
| duration | +20% × r |
| crit | +5% × r |
| status chance | +25% × r |

- There is also a separate **level curve** on damage: 1 + (level−1) × 0.04. So level 8 is ×1.28 on top of the +8%-per-level adds.
- For "count", melee-ish archetypes (strike/dash/smite/meteor) read "+1 hit" instead of "+1 projectile".
- **Level-up screen** (`rp`): 3 cards (4 with a meta unlock). The card pool is:
  - new moves: from the species kit by level, the evolution line, and moves shared with same-type species
  - two copies of an "upgrade move" card for each non-maxed move
  - "new vitamin" and "upgrade vitamin" cards
- The pool is shuffled, and a move card is forced into first position. Reroll, Skip (pays gold) and Banish (removes a card for the whole run, or a whole species kit) each have limited uses.
- **Rarity roll** (`Zf`): the base weights are Common 70, Uncommon 24, Rare 5, Epic 0.9, Legendary 0.12.
  - The rarer tiers ramp in with a "progress" value = player level + luck/8 + (stage−1) × 12. Rare ramps in over progress 3→10, Epic over 8→18, Legendary over 14→26.
  - Luck (as a fraction s) divides Common by (1+s) and multiplies Uncommon by (1 + 0.5s), Rare by (1+s)², Epic by (1+s)³ and Legendary by (1+s)⁴.

### 1.3 How a move fires (`Gz`)

Every frame, each move's derived values are recomputed from its def, its own mods and the player's stats:
- damage = def.dmg × 1.3 × mods.dmg × level curve × a per-move special multiplier
- area = def.area × mods.area × player area
- count = def.count + mods.count + the player's projectiles stat (only if the archetype's stats list includes count)
- duration = def.dur × mods.dur × player duration
- speed = def.speed × mods.speed × player projectile speed
- **cooldown** = max(0.12 s, def.cd × mods.cd / player attackSpeed)

**Targeting.** Auto-aim picks the nearest enemy within an archetype range: bolt 16, homing 20, beam 15, cone 13, dash 13, chain 14, smite/meteor 14, strike area+3 (at least 6). A manual camera-aim mode also exists. **If nothing is in range, the move does not fire. It waits 0.15–0.25 s and checks again**, so a cooldown is never wasted on empty air.

**What each archetype does:**
- **bolt / drain / homing / orb / boomerang**: N shots in a fan (spread 0.18 rad, or 0.9 for homing). Flags select the behaviour: homing, explode-on-hit, or boomerang+spin. Bounce applies only to bolt (and barrage).
- **barrage**: queues N shots fired 0.06 s apart with ±0.15 rad jitter.
- **lob**: arcs (gravity 22) onto the nearest enemy and explodes on landing.
- **beam**: a continuous line that ticks every 0.09 s for the duration. Length is 14 × sqrt(area stat). Moves with power 110 or more charge for 0.5 s first (26 star particles converge on the player), then fire for 1.3× the duration with a white flash and a shake of 0.25.
- **cone**: ticks every 0.1 s and hits anything within the radius where cos(angle) > 0.72 (about ±44°). Fire and dragon cones spray flame sprites.
- **nova / spin**: an instant ring at the area radius (with knockback 2, or 3 for spin), two expanding rings and 28 spokes of particles. Multi-pulse novas re-fire every 0.22 s, each pulse 12% wider.
- **aura**: hits everything in the radius every cd (0.45 s base).
- **orbit**: N orbs circle at radius = area for `dur` seconds, then go dark for `cd`. Each enemy can be hit once per 0.5 s per orb set.
- **strike**: an arc slash at the nearest enemy, plus extra slashes at other nearby enemies per count.
- **dash**: a line sweep of length = speed, like a charging hit lane. The player does not actually move (inferred from the call; the VFX implies a dash).
- **chain**: hits a target, then jumps to the nearest unhit enemy within `area` (8), count+1 links, ×0.9 damage per hop.
- **smite / meteor**: picks random enemies within 14 and **always includes the boss if present**. It shows a ground telegraph ring (smite lands after 0.22 s, meteor after `dur`), then a sky beam, a burst and the damage.
- **trap**: throws mines 2–7 units away that slide to a stop and explode on contact (life 14 s).
- **vortex**: a slow travelling whirl that pulls enemies in, ticks at 20% damage every 0.35 s and explodes at the end.
- **wave**: a wall of 3–9 shots side by side (count = round(area × 1.4)) that pierce everything.
- **trail**: drops a damaging puddle every 0.28 s while you are moving.
- **weather**: 32 s cd, 14 s duration. Rain boosts water/electric ×1.3; the off-types are nerfed ×0.75.
- **buff**: 14 s cd, 6 s of +damage / +attack speed / +move speed.
- **random (Metronome)**: becomes a random league move every 2.2 s or more, keeping its own mods.

---

## 2. Projectiles (`aI`, moves.js:94963)

**Pool.** One pool of 3000 projectiles, stored as structure-of-arrays (typed arrays for x/y/z, velocity, life, radius, damage, pierce, bounce, flags, explode radius, size, shape, color, slot, knock, drain, target, trail and rotation) with a free-list.

Firing is refused when the pool is 85% full, **or when one move slot already owns more than 35% of the pool**, so a single spammy weapon cannot crowd out the others. Enemy shots skip both limits.

**Behaviour flags**: Hostile, Homing, Boomerang, Arc, Explode, Wave, Pull, Mine, Drain, Spin, Ghost (co-op mirror).
- **Homing** blends velocity toward the target by min(1, dt × 7) each frame, which is a very sticky turn. It retargets to the nearest enemy within 25 if the target dies. Enemy homing shots steer much more lazily, at dt × 1.7.
- **Boomerang**: once 45% of life has passed, it steers back to the player at 1.2× speed and is removed on reaching them.
- **Arc** adds gravity 22.
- **Mine** brakes with exp(−6 dt) and hovers 0.35 above ground.
- **Pull** hugs the ground and drags nearby enemies toward itself. Weights: 9 for normal enemies, 3 for big, 0.5 for bosses. Enemies within 3.5 of the player are skipped so they are not pulled onto you.
- Shots **collide with terrain**: hitting a prop, stepping into a wall or leaving bounds triggers an impact, or an explosion if the shot explodes.

**Hit testing.**
- Enemies live in a **uniform grid with 3-unit cells, rebuilt every frame**. A radius query pads the search by 4 (the largest enemy radius), then does an exact circle test that includes the enemy's own radius. There is also a height check: the shot must be within 0.6 × enemy height + shot radius + 0.6 of the enemy's middle.
- Each shot remembers the **last 8 enemies it hit** (a small ring buffer) so piercing shots never double-hit.
- **Per-frame budget**: at most **160 enemy hits are processed per frame** across all projectiles. The loop starts at a rotating offset (advanced by 37 each frame), so the budget is spread fairly instead of the first shots always winning.
- **Pierce** counts down per hit. Wave, Pull and Boomerang shots never die from pierce.
- **Bounce** retargets the nearest unhit enemy within 14 and refreshes the shot's life to at least 0.8 s.
- Explode shots detonate on the first hit.

**Rendering** (enemies.js:4707 and moves.js:95304).
- Each shot is **one or two camera-facing instanced quads**: one InstancedMesh for normal sprites and one with additive blending for glow. Each instance carries 3 vec4s: position+size, colour+alpha, and atlas index+rotation+glow.
- Opaque sprites use an alpha-dither (screen-door) discard instead of sorting.
- **The sprite atlas is drawn at runtime on a canvas**: 8 × 44 cells of 64 px, white shapes tinted per instance. Shapes include soft blob, star, spark, ring, leaf, flame, bubble, flake, bolt, rock, heart, skull, note, swirl, drop, claw, fang, fist, crescent, wisp, gem and others, plus a set of pixel-art variants (PixFlame, PixBolt, PixLeaf and so on).
- **The look of a player shot**:
  - an additive halo at **1.9× size, 55% alpha**
  - a core: either a soft blob at 0.8× size, or the type's shape at full size, spinning at 3 rad/s (14 with the Spin flag)
  - colour: the type colour (fire orange, water blue, electric yellow and so on)
  - **shape from the type**: fire flame, water drop, grass leaf, electric bolt, ice flake, rock/ground/steel rock, fairy heart, poison bubble, ghost skull, psychic/dark/flying swirl, normal/dragon star
  - fade-out: alpha = min(1, remaining life × 4), so it fades over the last 0.25 s
  - visual size capped at 7 units
- **Readability under load**: when more than 120 shots are alive, your own shots' opacity scales by sqrt(120/count), with a floor of 0.2.
- **Enemy shots** always use one fixed look whatever their type: a dark core, a red halo and a pale-pink centre. You can always tell what will hurt you.
- **Trails**: each shot drops one tiny fading particle per frame with probability min(1, dt × 36), scaled down by 48/(your shot count) when there are many.
- **Impacts**: a plain hit spawns 5 spark particles. An explosion spawns a ground ring, a flash at 1.4 × radius, 14 soft particles, a shake of 0.12 and a "boom" whose volume scales with radius.
- Explosion damage is **pooled per move slot per frame** and applied once per enemy with a hit count, so overlapping blasts give one number, not ten.

---

## 3. Hit feel (`OI.strike`, moves.js:95540)

**Damage batching.**
- Melee, beam and dash archetypes call `groupHit` for every enemy in the shape, then `flushGroup` once. Lingering zones and pulls use an "owed damage" accumulator (`DI`) that sums damage per enemy per slot/type/status and flushes every 0.1 s.
- Each flush makes **one hit call with a `times` count**. Crits for a batch are drawn with a **binomial sample** (exact below 25 hits, a normal approximation above), and status chance becomes 1 − (1−p)^times.
- Above 600 hit calls in one frame, extra hits get lumped into a "crowd" group.
- Several archetypes mark a share of their ticks as "silent" (no number, no particles): aura 30%, cone 60%, beam and pull flushes 40–50%. This keeps the screen readable.

**Damage numbers** (enemies.js:4450).
- A glyph atlas of `0-9 ! + - x k . ₽ M B T Q` is drawn once in a heavy rounded font (Fredoka, 54 px) with a 12 px dark purple outline (#1a1030). Each glyph is an instanced quad with **no depth test**.
- Motion: each number starts with a random ±0.4 jitter, rises at 3.2 units/s with exponential damping (×e^(−5t)), and lives 0.85 s.
- Pop: it **starts at 1.7× scale and shrinks to 1× over the first 12% of its life**, then fades over the last 30%.
- On-screen size = base × clamp(camera distance × 0.08, 0.6, 2.4), so numbers stay readable at any zoom.
- At most 400 numbers at once. When full, small numbers are dropped; big ones push out the oldest.
- Above 10,000, numbers shorten to k/M/B/T/Q.
- Styles:

| hit | size | colour | suffix |
|---|---|---|---|
| normal | 0.52 | white | |
| super-effective | 0.52 | orange #ff9a3a | |
| resisted | 0.52 | grey #a8a8b8 | |
| crit | 0.75 | gold #ffd23a | "!" |
| **mega-crit** (crit chance over 100%) | 1.0 | pink-red #ff4a8a | "!!" |
| damage capped by a guard | 0.52 | slate | |

- Status ticks show only now and then (about 2.2 per second), in orange for burn and lilac for poison.

**Per hit.**
- The enemy gets `flash = 1` (a white flash) and `squash = 0.6` (a sprite squash).
- 60% of the time, a small burst of **type-shaped particles**: 4 normally, 9 on a crit. These are capped at 24 hit bursts and 16 death bursts per frame.
- Crit: a gold flash and a small gold ring. Mega-crit: a pink flash, two rings, a star burst, a "Mega crit!" popup and a tiny shake of 0.05.
- Popups such as "It's super effective!" (25% of super-effective hits) and reaction names are each rate-limited to one per 0.25 s per kind.

**Knockback.**
- Impulse = hit knock × the knockback stat × a class factor (normal 1, elite 0.6, big 0.2, boss/summoner 0.05), ×2.5 if the move's status is "knock". It is applied ×4 along the hit direction (or away from the player), then the knock velocity is clamped.
- **0.6 s per-enemy knock cooldown**, so enemies do not get juggled.
- Knock values by archetype: aura 0.3, cone 0.4, beam/barrage 0.5, plain shots 1.2, orbit/meteor 1.5, explosions ×1.5, nova 2, strike 2.2, dash/wave 2.5, spin 3.

**Hit-stop**: there is none on normal hits. A global `hitstopT` scales game time to **×0.08** and is only used for big beats: boss kill 0.5 s, ultimate 0.32 s, totems 0.25 s, small set pieces 0.06–0.12 s.

**Screen shake** (main.js:34045) uses a trauma model:
- add = strength × 0.55 × distance falloff (1 − d/40) × the player's shake setting
- capped at 0.7, or at 0.22 for small shakes under 0.15, so spam cannot stack into a big shake
- offset = trauma² × 0.3 on three sine waves (frequencies about 26 × 1.1, 1.7 and 1.3)
- decays 2 per second
- typical values: nova 0.18, spin 0.06, smite 0.07, meteor 0.35, explosions 0.12, charged beam 0.25
- the FOV also widens with run speed

**Sound** (dom.js:476). Everything is synthesised (oscillators and filtered noise), and each sound has a **per-key minimum gap**:
- hit: 35 ms gap. A 70 ms square blip whose pitch reads effectiveness (520 Hz super-effective, 360 normal, 220 resisted, ±10% jitter), plus a highpass noise tick. A crit adds a rising 1200 Hz chirp. A mega-crit plays a three-note chime.
- shot: 50 ms gap per type, with a recipe per type (fire is bandpassed noise, electric a saw zap, ice a high triangle and so on).
- nova: 0.1 s gap. Kill pop: 30 ms. Boom: 60 ms.

**Statuses** (moves.js:95886). Each duration × the duration stat; crowd control on bosses × 0.35 and on big enemies × 0.6.

| status | effect |
|---|---|
| burn | 3 s; damage per second = 30% of the hit × status damage |
| poison | 5 s; stacks up to 10; damage per second = 12% of the hit × (0.6 + 0.2 × stacks); also blocks healing |
| paralysis | 3 s; random 0.4 s stuns |
| freeze | builds **chill stacks**: 3 chills, or 1 on a wet enemy, = frozen for 1.6 s; frozen takes ×1.2 damage |
| sleep | 3 s; ×1.8 damage taken; the hit wakes the enemy |
| confusion | 3 s; the enemy bumps neighbours for 2× its own damage |
| wet | 5 s |
| curse | 4 s; +25% damage taken |
| root | 2 s |
| charm | 3 s |
| stun | 0.5 s, with 1.5 s immunity afterwards |

Status visuals: burn trails flames, poison bubbles, paralysis bolt sparks, wet drips, sleep floats a pixel "Z", charm shows hearts.

**Elemental reactions** (moves.js:95949), each with its own popup:
- wet + electric: "Electrocuted" ×1.5, and arcs to up to 12 wet enemies within 9 for 80%
- burn + water: "Steam" ×1.4, confuses and roots in radius 6
- burn + grass/flying: "Inferno" ×1.3, spreads burn in radius 7
- frozen + fighting/rock/steel: "Shatter" ×2.6, 70% splash in radius 5
- poison + fire: "Poison Gas" ×(1.4 + 0.1 per stack), splash
- paralysis + psychic: ×1.6, plus confusion
- charm + dragon: ×2

---

## 4. Items and passives

There are **three passive layers**:

1. **Vitamins** (rules.js:5302). These are the level-up-card passives, Vampire Survivors style.
   - **3 slots**, each levels 1→10 (12 with an item).
   - Each is a single stat with a per-level amount × the card's rarity factor: Protein +10% physical, Calcium +10% special, Iron +5 armor, Zinc +12 shield, Carbos +7% move speed, HP Up +18 HP, PP Up +0.5 projectiles, Ether +8% attack speed, Dire Hit +5% crit, X Speed +12% projectile speed, X Defense +3.5% evasion, X Attack +15% status chance, Stardust +10% area, Elixir +10% duration, Super Potion +0.7 regen, and more.
   - PP Up accumulates fractions: every whole +1 is one more projectile, so at Common rarity you get one projectile every 2 levels.
   - Two oddities: "Cursed" (+12% difficulty per level for +6% XP and gold) and "Loaded Dice" (each level boosts a random other vitamin's stat by 1.5×).
2. **Held items** (rules.js:4048 onward). These come from chests, shops and events, not level-ups.
   - About 147 items across 5 rarities (Common, Uncommon, Rare, Epic, Legendary, coloured #c8d0dc / #5ad87a / #4aa8ff / #c070ff / #ffc83a), plus 18 type boosters.
   - **They stack as copies**, each with a `max` (default 10; many are 1–5). Each is `{key, rarity, desc, mods:[{stat, add|mul}], max}`.
   - The interesting ones are conditional, coded straight into the hit resolver:

| item | effect |
|---|---|
| Binding Band | ×1.2 vs crowd-controlled enemies, per copy |
| Metronome | +2% damage per second without being hit, up to +40% per copy |
| Flame Orb | 5% burn per hit per copy (scaled by status chance) |
| Toxic Orb, Snowball | 6% poison / 6% chill per hit per copy |
| Thunder Stone | a crit sparks a chain to a neighbour, 0.2 s gap |
| Stick | 3% per copy for an ×8 "Bonk!" |
| Razor Fang | executes non-bosses under 4% + 4% HP per copy |
| Lagging Tail | slow moves hit harder: ×(1 + min(0.4, 0.06 × cooldown)) per copy |
| Smooth Rock | +1 bounce to bolt/barrage and +10% projectile speed |
| type boosters | ×1.4 to that type's moves (several boosters add together), +3% to all damage, +10% that type's status chance |

   - Item procs on batched hits use 1 − (1−p)^times, the same as statuses.
3. **Species ability** (a passive per Pokemon, with hooks `onMoveFired`, `afterHit`, `onKill`, `onStatus`, `hitMul`, `critAdd`). Examples: "carnivore" gives strike/spin ×1.15 and a root chance.

**How passives link to moves.** Mostly through **type** (boosters, weather, STAB), **archetype** (Smooth Rock only for bolt/barrage, carnivore only for strike/spin), **cooldown length** (Lagging Tail) and the shared stats (area, duration, projectiles, speed).

**Fusions instead of evolutions** (machine.js; the UI calls the station "Bill's Machine").
- Two moves **both at max level (8)** can be fused at a **map structure** (not a level-up card) into a **single slot**.
- There are about 213 hand-authored "signature" fusions (key `fu-<speciesId>`, each naming its two parent moves; the species' own signature fusion is always offered), plus generic type/reaction/glitch fusions.
- A fusion is its own move with **★1–5 levels** (6 with the TM Case item). Its level curve counts as level + 7, so a ★1 fusion already sits above a level-8 move.
- It **inherits the merged upgrades of both parents**: added stats are summed, and the cooldown multipliers are multiplied together.
- Each fusion has bespoke cast code, an expected hit count `hits`, and an optional **echo** (up to 2 re-casts at 0.3 s intervals for 70% damage).
- **Scaling safety valve** (`Tz`): the visual radius = min(3.4, 1.25 × area^0.9). Any area beyond the cap becomes **damage** instead, ×(excess/3.4)^0.7. A cooldown pushed under 0.3 s also turns into damage, ×0.3/max(0.12, cd). So effects never become screen-filling blobs or strobes, but the investment still pays off.
- The level-up card shows "Fusion ★a → ★b (max ★5)"; a normal move shows "Level a → b (max 8)". The pause/map screen lists "what each fusion still needs".

---

## 5. The stat system

**Base values** (`ft`, boss.js:218). Species base stats are turned into ratios r = stat / (mean of the six stats).

| stat | base |
|---|---|
| maxHp | (70 + 45 × r_hp) × (1 + 0.12 × growth) |
| regen | 0.25 + 0.25 × r_hp |
| armor | 6 × r_def + 3 × r_spdef |
| evasion | 2% + 2% × r_speed |
| moveSpeed | 0.92 + 0.12 × r_speed |
| physical / special | max(0.85, 1.02 + 0.3 × (r − 1)), from Atk / SpA |
| damage | 1 + 0.12 × growth |
| attackSpeed, area, duration, projSpeed, knockback, xpGain, gold, statusChance, statusDamage, healing, superEffective, eliteDamage, powerup | 1 |
| projectiles, bounces, lifesteal, thorns, flinch, megaCrit, overheal | 0 |
| critChance | 5% |
| critDamage | ×1.75 |
| pickupRange | 6 |

typeBoost is a separate map per type.

**How bonuses combine** (`pt`): this is the rule to copy.
1. Apply every **flat add** first.
2. Then, per layer: **every multiplier under 1 multiplies on its own** (penalties compound), and **every multiplier over 1 is summed into one bonus**, applied as ×(1 + Σ).
3. Layers (base items, vitamins, buffs, temporary mods) multiply with each other.

So stacking five +10% damage items gives ×1.5, not ×1.61. Penalties always bite in full.

**Caps** (`ht`):
- evasion ≤ 60%
- **crit chance over 100% spills into mega-crit chance** (capped at 100%); a mega-crit multiplies by critDamage × (1 + 0.5 × (critDamage − 1)), so ×2.41 at base
- attackSpeed ≥ 0.3
- overheal ≤ 100%
- the move cooldown floor is 0.12 s
- armor is probably converted to damage reduction as armor/(armor + 45) (the `_t` curve; inferred)

**Damage pipeline per hit** (in order):
1. base × damage × physical-or-special × run multiplier
2. × STAB 1.25 if the move matches a player type (×1.5625 with Adaptability)
3. × that type's booster
4. × **type effectiveness** from the real type chart, and × the superEffective stat if over 1
5. × weather (×1.3 boosted, ×0.75 nerfed)
6. × item conditionals and the species ability
7. × eliteDamage vs elites and bosses
8. crit / mega-crit roll
9. × status vulnerabilities (curse ×1.25, frozen ×1.2, sleep ×1.8)
10. × reactions
11. minus any shield

Number colour then comes from effectiveness and crit tier.

---

## 6. Ultimate (R) and capture

**The ultimate** (main.js:30059).
- A charge from 0 to 1. It fills passively at 1/95 per second (a 95-second baseline).
- Kills add charge from a refilling "kill budget": each normal kill gives at most 0.004, and the budget refills 0.024 per second, so kills add at most about 2.4% per second.
- Elites add 0.03, big or alpha enemies 0.08, bosses 0.2.
- Rate multipliers come from items, abilities, the lab and relics.
- When full: a ring, a sparkle sound and a toast ("Ultimate ready! Press R"). There is also an auto-ult setting.
- **Firing**: hit-stop 0.32 s, a species portrait cut-in, a screen tint, music duck, a ring plus 24 sparkles converging on the player, shake 0.25, and invulnerability for the duration + 0.6 s.
- **Damage** = 40 × (1 + 0.1 × player level) × difficulty × (1 + 0.15 × evolution tier). Radius scales with sqrt(area).
- Each species has its own ult, named per evolution form. It may return you to where you cast it ("home").

**Capture** (main.js:13900). In this build C opens the incense/rift tool. **Capture uses E**:
- A special target is weakened, then you throw a ball within 9 units.
- Chance = 0.55 + (species catch rate / 255) × 0.35 + 0.2 per failed attempt, +0.15 if the target is paralysed, asleep or frozen, capped at 97%.
- 3 breakouts and it flees.
- A caught Pokemon joins your League for future runs (meta progression, not combat).

---

## 7. Ten sample moves

These are worked from the formulas above, at level 1, before player stats. Per-move skins can change the look but not these numbers, unless the move is in the special table. "Dmg" already includes the 1.3 fire factor.

1. **Ember** (fire, power 40) → **bolt**. Power factor 0.87 → 14.8 per shot, cooldown 0.85 s, speed 24, life 0.8 s (range about 19), radius 0.5, 1 shot, 0 pierce. Can level count, pierce, bounce, speed, crit. Burn 16%. Flame-shaped orange shot.
2. **Shadow Ball** (ghost, 80) → **orb**. 20 per hit; it explodes for 85% of that in radius 2.6. Cooldown 1.38 s, speed 17. Curse 12%. Explosion: ring, flash, shake 0.12.
3. **Razor Leaf** (grass, 55, high crit) → **barrage**. 6 damage × 4 shots, 0.06 s apart, jitter ±0.15 rad, speed 30, life 0.6 s, crit +15%, cooldown 1.0 s. A spray of leaf sprites.
4. **Aura Sphere** (fighting, 80, never misses) → **homing**. 2 shots at 12 damage each, spread 0.9 rad, speed 15, life 1.6 s, very sticky steering, cooldown 1.15 s.
5. **X-Scissor** (bug, 80) → **boomerang**. 18.7 per pass, pierces everything, speed 17, life 1.3 s, turns back after 45% of its life (so it can hit twice), drawn 1.16 units wide and spinning, cooldown 1.56 s.
6. **Flamethrower** (fire, 90) → **cone**. 4.4 per 0.1 s tick for 1 s (about 44 per enemy per cast), radius 7, about ±44°, cooldown 1.88 s, burn 16%, 60% of ticks silent. A flame-sprite spray.
7. **Thunderbolt** (electric, 90) → **chain**. 18 to the first target, then 3 hops within 8 units at ×0.9 each, cooldown 1.32 s, paralysis 16%. Drawn as jagged lightning segments.
8. **Surf** (water, 90) → **wave**. A wall of 6 pieces about 0.9 apart, 20.8 each, pierce everything, speed 13 for 1.1 s (about 14 units), knockback 2.5, cooldown 2.26 s. Wet 12%, which sets up Electrocuted / Shatter combos.
9. **Earthquake** (ground, 100) → **nova**. 31.6 to everything within 6.5, knockback 2, cooldown 2.5 s, shake 0.18, dust ring, stun 12%.
10. **Hydro Pump** (water, 110) → **charged beam**. 0.5 s charge, then a line 14 long and about 1.1 wide hitting for 10.4 every 0.09 s for about 0.6 s (about 65 per enemy), cooldown about 2.7 s including the charge.
---

## Key numbers (quick sheet)

- Archetypes: about 22 (+4 special). Moves mapped to them: about 430 by explicit list, the rest by rules. Fusions: about 213 signature.
- Slots: moves 3 (4 with unlock); vitamins 3; held items unlimited but capped per item.
- Move level cap 8 (10 with an item); fusion ★5 (6); vitamin level cap 10 (12).
- Level-up: 3 cards (4 with unlock); per move level +8% damage plus 2–3 rolled stats.
- Rarity factors 1 / 1.2 / 1.45 / 1.75 / 2.1; base weights 70 / 24 / 5 / 0.9 / 0.12.
- Minimum cooldown 0.12 s. Projectile pool 3000; one slot may use at most 35% of it; 160 hits processed per frame.
- Enemy grid cells 3 units. Homing turn rate dt × 7. Boomerang turns back after 45% of life.
- Damage numbers: 0.85 s life, 1.7× pop, 400 cap. Crit ×1.75; mega ×2.41.
- Knock cooldown 0.6 s per enemy. Hit-stop only on big events (time ×0.08).
- Shake: trauma² × 0.3, decay 2/s, small-shake cap 0.22.
- Hit sound gap 35 ms. Hit bursts at most 24 per frame.

---

## What makes it feel good

1. **Huge variety from few behaviours.** The breadth is mostly data: archetype + type colour + type shape + status + per-move scaling + an optional skin. Each new move costs one line, and stands out from the others through its colour, shape and status.
2. **Simple, bright shots.** Each shot is a halo plus a core, coloured and shaped by type, with a short fading trail. Shot shapes are not distorted by speed (no stretched sprites), and visual size is capped. Enemy shots always share one red look.
3. **Feedback that stays readable in a crowd**: batched damage numbers (one per enemy per flush, with a hit count), silent ticks, per-frame caps on hit and death particles, fading own shots past 120, per-key sound gaps, and a cap on small shakes.
4. **Crits feel special without spam**: gold "!" numbers, a bigger pop, a chirp. Mega-crits get their own colour, popup and chime.
5. **Big beats get the big tools**: hit-stop, cut-ins and heavy shake are kept for ults, boss kills and charged beams, so they still land.
6. **No wasted cooldowns**: moves only fire when something is in range.
7. **Systemic depth through statuses and reactions**: wet + electric, burn + water and so on make "which two weapons do I hold?" an interesting choice.
8. **Late-game scaling that stays sane**: oversize area and ultra-short cooldowns become damage instead of giant visuals or strobing.

---

## How we could do the same in Portion Control (Babylon.js, ES5)

We already have 23 weapons with evolutions, 5 + 5 slots, thin-instanced shots and the Megabonk-style chest flow. Suggested steps, roughly in order of value for effort:

1. **An archetype layer under our weapons.** Add `PC3.ARCH` (in tuning.js, next to the other knobs) with about 12 archetypes that fit snacks: bolt, orb (splat), lob, barrage, homing, beam, cone, nova, orbit, chain, smite/meteor, boomerang, trap, wave, aura.
   - Each holds base dmg/cd/count/area/speed/dur/pierce and an **upgradeable-stats list**.
   - Each of our 23 weapons becomes {arch, flavour (our "type": sweet, spicy, sour, frozen, fizzy...), power, status} plus an optional `skin` hooks object (`cast`, `hit`, `boom`, `draw`).
   - This turns "add a weapon" into a data line, which is how PokeBonk gets its range of moves.
2. **Rolled upgrade cards with rarity.** Replace fixed level descriptions with "+8% damage plus 2 random stats from the archetype list (3 at Epic and above)", using rarity factors 1 / 1.2 / 1.45 / 1.75 / 2.1 and luck-weighted rarity. Give the card frame the rarity colour. This fits our simply-worded power lines ("Hits harder 22%", "Fires faster 8%").
3. **The stat combine rule.** Add flat values first, sum bonuses inside a layer, multiply penalties on their own, multiply layers together. Spill crit over 100% into a "super crit" (×critDamage × 1.375) with its own number colour. Floor cooldown at 0.12 s and attack speed at 0.3.
4. **Shot pool upgrades.** Store shots as structure-of-arrays, keep a per-shot ring of 8 already-hit enemies, cap each weapon at 35% of the pool, process at most N hits per frame from a rotating start, and add flags (homing at dt × 7, boomerang turning back after 45% of life, arc, mine, pull).
   - Our current object-per-shot with a `hits:{}` dictionary creates garbage. The typed-array version does not.
   - Rebuild a 3-unit grid every frame (we have flow fields already; a hash grid is about 40 lines).
5. **Instanced billboard batches for shots and glows.** Use a two-mesh pattern (normal + additive) on one canvas-generated white atlas, tinted per instance. In Babylon that is a thin-instanced plane with a custom ShaderMaterial (or SpriteManager) using three vec4 instance buffers. Our `PC3.Inst` and `glow.burst` already do part of this.
   - Add the 1.9× additive halo plus core, flavour-shaped cores (candy, sprinkle, flame, flake...), the 0.25 s fade-out and the size cap of 7.
   - Fade our own shots when more than 120 are alive. Give **all snack attacks one fixed hostile look**.
6. **Batched damage numbers.** Accumulate damage per enemy per weapon and flush every 0.1 s as one number. Use a canvas glyph atlas with an outline, the 1.7× pop, rise with damping, a 400 cap, white / gold "!" / pink "!!" colours, and no depth test. Make 30–60% of aura and cone ticks silent.
7. **Statuses with chill stacks plus 4–6 reactions**, in kid-safe words: "Sticky!" for syrup + fizz, "Brain freeze!" for frozen + crunch shattering, "Sizzle!" for spicy on a frozen snack melting it. Shorten crowd control on bosses (×0.35) and big snacks (×0.6). Add knockback cooldown 0.6 s per snack and knock values per archetype.
8. **Keep hit-stop and big shake for big moments.** Use our existing `run.later` / slow-mo. Move shake to the trauma model with a cap for small shakes and distance falloff.
9. **Evolutions → optional fusion.** Our chest evolutions stay. A later "Snack Lab fusion" could merge two max-level weapons into one slot that inherits both upgrade sets. Our Danny's Lab is a natural home for it, since PokeBonk places fusion at a map structure. Pair it with the area-to-damage and cooldown-to-damage safety valve.
10. **Ultimate.** If we add one: charge passively over about 95 s, kills add charge from a refilling budget, bosses add 20%. Fire it with hit-stop 0.3, a portrait cut-in (we already have hero portraits), invulnerability for its duration, and damage that scales with level.

Every new knob goes in `src/snack/tuning.js` with a comment, and each change gets a suite test (archetype firing, the stat combine rule, the number batching cap).
