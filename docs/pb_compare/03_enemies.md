# Enemies and spawning: PokéBonk vs Portion Control
Scope: the enemy roster, stats, roles, ranks, the spawn director and its scripted events, movement / AI, the update loop, drawing, animation, hit / death presentation, drops and enemy attacks. Bosses and minibosses belong to the RUN domain except where the director creates them. Read: `pbsrc/enemies.js` 13203-14343 (grid, roles, store), `boss.js` 22100-22772 (director), `rules.js` 8732-8990 (curves), `moves.js` 94963-96260 (hostile shots, hit, kill, drops), `sprites.js` 2779-4060 (batch shader), `main.js` 33493 / 36146 (caps, governor), `dexmoves.js` 2784 (player hurt); ours: `src3d/run3d.js`, `models3d.js`, `gfx3d.js`, `src/snack/tuning.js`, `src/systems/spawn.js`, plus `docs/pokebonk_study/enemies.md` and the measured `docs/pokebonk_critique/perf_combat.md`.
Confidence: high for every number quoted with a line. Units: ours are px with 32 px = 1 unit (u). Corrections to the earlier study: the hit squash is 0.6 on the main hit but 0.4 on remote / secondary hits (`moves.js:96152`); the "horde" fodder tier is only spawned by the team / horde mode (`dexmoves.js:5008`), not by the classic zone director; MAX_SPAWNS_PER_SEC is 1800 (with a 180 burst), so it never throttles in practice.

## Sub-areas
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

## ENM.1 Roster and pools
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| ENM-1.01 | Each zone's pool is every species whose type matches the biome's types | | `boss.js:22288-22299` | Each stage has its own hand-picked 5-tier roster plus 5 role extras | `src3d/run3d.js:66-87` | MATCH | 0 | keep |
| ENM-1.02 | Zone maturity: zone 1 babies only, zone 2 up to middle forms, zone 3 adults plus strong one-stage species (BST 420+) | ★ | `boss.js:22294-22301` | No zone maturity; later stages reuse the same roster with +50% HP; ranks (armed / spicy) carry the "grown up" read within a stage | `src3d/run3d.js:498`, `src/snack/tuning.js:332` | PARTIAL | 2 | Grown-up roster per zone, T5 |
| ENM-1.03 | Species arrive as "cards": 3 at the start, then one about every 0.8-1.2 min from 1:00 to 9:36 | ★ | `boss.js:22132`, `22216` | Five fixed tiers weighted per minute (`WAVES.w`), and role extras unlock at fixed stage-clock times (28-126 s real) | `src/snack/tuning.js:76-91`, `src3d/run3d.js:518-525` | PARTIAL | 1 | Card draw per minute, T2 |
| ENM-1.04 | Newest card weight 1.4, every older card x0.85, so the mix leans to the newest arrival | ★ | `boss.js:22379-22380` | Tier weights shift by a hand table each minute; no decay of older kinds | `src/snack/tuning.js:76-91` | PARTIAL | 1 | Decay weights, T2 |
| ENM-1.05 | Every third card is a biome "resident" family | | `boss.js:22343`, `22317-22319` | Each stage's roster is all residents by design | `src3d/run3d.js:66-87` | MATCH | 0 | keep |
| ENM-1.06 | After 4:00, 40% of new cards come from a "late" (evolved-type) pool | | `boss.js:22344`, `22315` | No late pool; ranks and the E-tier weights rise instead | `src/snack/tuning.js:86-90`, `335-338` | PARTIAL | 1 | Late pool, T5 |
| ENM-1.07 | Role species ("special" card) added at 2:45 (zone 1) or 1:40 and 5:30, never two of one role | | `boss.js:22220-22228`, `22350-22362` | Role extras join at fixed clock times; section odds lean the mix | `src3d/run3d.js:518-530` | MATCH | 0 | keep |
| ENM-1.08 | Per-role caps by zone and tier (e.g. burrowers 2+2z+tier) | | `enemies.js:13321-13324`, `13859-13864` | No per-role cap; role extras are a % of spawns | `src3d/run3d.js:526-530` | PARTIAL | 1 | Role caps, T5 |
| ENM-1.09 | The card cost scales with base-stat total: cost = 1 + BST/220 | | `boss.js:22373` | All kinds cost the same; toughness comes from the tier table | `src/systems/spawn.js:8-44` | MISSING | 1 | Cost per kind, T2 |
| ENM-1.10 | Few species alive at once (3-12) because of the card system: readable crowds, few draws | | `boss.js:22342-22381` | 5 tiers + up to 6 extras + split kinds = up to ~13 kinds alive at the ceiling | `docs/pokebonk_critique/perf_combat.md:69` | PARTIAL | 1 | Fewer kinds at once, T2 |
| ENM-1.11 | The player's "wanted" species is pulled forward in the pool | | `boss.js:22321-22332` | Collection mechanic | none | N/A | 0 | Catching becomes rescues |
| ENM-1.12 | Kanto first, other regions interleaved every 4th | | `boss.js:22302-22313` | Pokémon regions | none | N/A | 0 | n/a |

## ENM.2 Stats and scaling
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| ENM-2.01 | Base HP from species stats: 12 + BST x 0.055 | | `enemies.js:13844` | Hand table per kind: 8-130 HP | `src/systems/spawn.js:9-43`, `src3d/run3d.js:31-59` | DIFFERENT | 0 | keep (V3, one rules layer) |
| ENM-2.02 | Zone HP curve (1 + 0.3m + r x max(0, m-1.5)^2) x [1, 5.5, 13, 20]: about x15 over 10 min | ★ | `rules.js:8734-8739` | No creep (`ENEMY_HP_PER_MIN` 0); stepped `WAVES.hp` 1.0 -> 2.4 over the 7:00, ranks x1.8 / x3.2: about x5.4 by the end | `src/snack/tuning.js:58`, `76-91`, `src3d/run3d.js:453` | PARTIAL | 2 | Steeper curve, T4 |
| ENM-2.03 | Early "chunk": HP x2.4 at 0:00 sliding to x1.35 at 8:00, XP +35% of the extra | ★ | `boss.js:22416-22418`, `enemies.js:13857` | Gentle start instead: the crowd starts at 30% and ramps over 150 s | `src/snack/tuning.js:295`, `src3d/run3d.js:2432` | DIFFERENT | 1 | keep B3; try chunk factor, T4 |
| ENM-2.04 | Zone head start on the clock: 0 / 75 / 150 s | | `rules.js:8732`, `boss.js:22388-22389` | Later stages: +50% HP, +40% crowd, ranks 0.08 sooner, swarm tier +1 | `src/snack/tuning.js:320-321`, `333` | PARTIAL | 1 | Head start per zone, T5 |
| ENM-2.05 | Damage (5 + atk/16 + spa/24) x (1 + 0.13m) x zone [1, 2, 3.1, 3.4] x tier late factor | | `enemies.js:13852`, `boss.js:22433-22443`, `rules.js:8762` | Hand damage 4-16, stepped x1.0 -> 1.45, ranks x1.2 / 1.4, tier x1-1.5 | `src/snack/tuning.js:76-91`, `344-348` | PARTIAL | 1 | Zone damage ladder, T4 |
| ENM-2.06 | Speed min(6.2, 3 + spe/55) u/s; heavy (>250 kg) x0.8; ramp min(1.3, 1 + 0.02m + 0.06(zone-1)) | | `enemies.js:13851-13852`, `boss.js:22419-22428` | Fixed per kind 34-118 px/s (1.1-3.7 u/s); only spicy x1.15, curse, final swarm x1.2 | `src/systems/spawn.js:9-43`, `src/snack/tuning.js:337` | PARTIAL | 1 | Slow speed ramp, T4 |
| ENM-2.07 | Class multipliers: elite HP x4.5 / size 1.35 / dmg 1.4 / XP 6; alpha 22 / 2.0 / 1.8 / 25; totem 30; summoner 14; boss 70 / 2.6 | | `enemies.js:13841`, `13846`, `13852`, `13857` | Elite size 1.6, dmg 1.5, XP 8 (as a chest), HP = base x level; tank x4 HP; ranks x1.8 / x3.2 | `src3d/run3d.js:458-474` | PARTIAL | 1 | keep, tune T4 |
| ENM-2.08 | Size from the sprite: radius = body width x 0.42, clamped 0.45-4 u; height measured | | `enemies.js:13853-13855` | Hand radius 9-24 px (0.28-0.75 u) and height per kind, x scaleK | `src3d/run3d.js:15-24` | PARTIAL | 0 | keep |
| ENM-2.09 | Tier tables: HP [1, 1.4, 1.9], dmg [1, 1.42, 1.96], speed [1, 1.08, 1.16], amount [1, 1.3, 1.6], cap x1.3, elite +0.08 | | `rules.js:8740-8761` | HP [1, 1.7, 2.6], dmg [1, 1.25, 1.5], crowd [1, 1.25, 1.5]; no speed, elite or event factor | `src/snack/tuning.js:344-348` | PARTIAL | 1 | Add speed / elite / event knobs, T4 |
| ENM-2.10 | Run mutations scale enemy size / HP / speed / damage | | `enemies.js:13847-13848`, `13852` | Curse: HP x(1 + curse), speed x(1 + 0.5 curse), crowd x(1 + curse) | `src3d/run3d.js:449-453`, `2433` | MATCH | 0 | keep |
| ENM-2.11 | "Big" role species: x1.35 size, x3 HP, x1.25 dmg, x3 XP | | `enemies.js:13850`, `13852`, `13857` | Armoured TANK late in a stage: x4 HP, x1.45 size, x0.72 speed, x3 XP, helmet | `src3d/run3d.js:458-460` | MATCH | 0 | keep |
| ENM-2.12 | No stat drawn bigger per minute | | `enemies.js:13841` | Tougher minute steps are drawn up to 1.25x bigger so you SEE them arrive | `src3d/run3d.js:455` | N/A | 0 | ours only (see O-03) |

## ENM.3 Roles and behaviours
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| ENM-3.01 | Roles come from stats, not hand tags (flying type, spa vs atk, speed) | | `enemies.js:13857` | Roles are hand-assigned kinds (B9: darters, flyers, shooters, splitters, rollers, armoured) | `src3d/run3d.js:31-59` | DIFFERENT | 0 | keep (B9) |
| ENM-3.02 | Ranged: backs off under 8 u, strafes sideways 8-13 u, faces you under 18 u | ★ | `enemies.js:14011`, `14063` | SHOOTER backs off under 7.5 u, stands still 7.5-10.6 u, no strafe | `src3d/run3d.js:3960-3961` | PARTIAL | 1 | Add the strafe, T3 |
| ENM-3.03 | Charger: wind-up (locks direction, slows to 15%, squash 0.4, dust), dash 2.4x, recover 0.6x, every 2.5-4.5 s | ★ | `enemies.js:14012-14015`, `14089` | DARTER: 0.55 s at 1.5x then 0.6 s at 0.12x on a fixed beat; no lock, no tell | `src3d/run3d.js:3955-3959` | PARTIAL | 2 | Wind-up tell + locked dash, T3 |
| ENM-3.04 | Flyer: hovers 1.1 u + size, sine bob 0.2 | | `enemies.js:14063-14065` | FLYER: 1.3-1.7 u, bob 0.15, weaves (sine 0.6), ignores walls and the flow field | `src3d/run3d.js:576`, `3982-3986`, `3607` | MATCH | 0 | keep |
| ENM-3.05 | Healer / shielder: pulse every 4.5 s within 8 u, up to 8 allies: heal 15% max HP or shield 20% (cap 40%) | | `enemies.js:14089`, `moves.js:96079-96096` | none | none | MISSING | 1 | A support snack, T5 |
| ENM-3.06 | BURROW role: digs (max 3 buried), surfaces under you after a 2.2 u circle (0.85 s), erupts for 1.3x dmg + shove | | `enemies.js:13523-13571` | none | none | MISSING | 1 | A digging snack, T5 |
| ENM-3.07 | GLIDE role: 8-22 u away, 0.75 s wind-up with a lane telegraph, dives at 24 u/s, lands 1.3 s, every 5-7 s | | `enemies.js:13573-13597` | none (flyers only weave) | none | MISSING | 1 | Diving flyer, T5 |
| ENM-3.08 | ROLL role: 0.65 s wind-up, 26-32 u lane telegraph, rolls 15-19 u/s, bounces off walls 2-3x, flattens other enemies (30-45% HP), then dizzy 1 s | | `enemies.js:13599-13655` | ROLLERS: a line of 6 sweeps straight 9.4 u/s for 4.2 s, dies on walls or on contact; no tell, no bounce | `src3d/run3d.js:997-1019` | PARTIAL | 1 | Lane tell + bounce, T5 |
| ENM-3.09 | SPITE role: puffs up x1.3 under 45% HP; on death a ring of 8 (elite 12) spikes after 0.45 s, max 4 bursts in 24 u | | `enemies.js:13657-13709` | SPLITTERS burst into 3 fast little ones (a different death punish) | `src3d/run3d.js:613-618` | PARTIAL | 1 | keep splitters; add a tell, T5 |
| ENM-3.10 | First time each role appears, a toast says how to beat it | | `enemies.js:13411-13419` | Rollers toast every time ("HOP OVER THEM!"); ranks get a banner; other roles silent | `src3d/run3d.js:1007`, `2407-2413` | PARTIAL | 1 | First-meet hint per role, T6 |
| ENM-3.11 | Treasure creature: flees and zig-zags, x9-30 HP, coins on every hit (0.16 s apart), 30 coin piles on death | | `enemies.js:14000-14003`, `main.js:10380`, `13581-13597` | none (the "golden snack" is a chest elite) | `src3d/run3d.js:2806-2809` | MISSING | 2 | Golden snack event (Decision 9), T5 |
| ENM-3.12 | Stampede members run a locked direction at 1.9x and die off the map | | `enemies.js:13995`, `14051-14053` | Rollers run a locked line and die after 4.2 s or on a wall | `src3d/run3d.js:1010-1015` | MATCH | 0 | keep |
| ENM-3.13 | Horde fodder: 0.3x HP, 0.85x size, 1.15x speed, 0.5x dmg, 0.4x XP, no drops (team / horde mode only) | | `enemies.js:13767-13773`, `13857`, `dexmoves.js:5008` | none | none | MISSING | 1 | Crumb swarm tier, T2 |
| ENM-3.14 | Capture targets flee; shiny variants | | `enemies.js:13999`, `main.js:13711` | Catching | none | N/A | 0 | Becomes rescues |
| ENM-3.15 | Summoner / totem minibosses from the director | | `boss.js:22661-22669` | Two minibosses per stage from a no-repeat bag (Frank, a giant crusher, HOTPLATE) | `src3d/run3d.js:2481-2503` | PARTIAL | 1 | RUN domain, T5 |

## ENM.4 Elites, alphas and ranks
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| ENM-4.01 | Elite chance on every spawn: 1.2% + 0.4%/min + 3%/zone + tier (0 / 4 / 8%), none in zone 1's first 90 s | | `boss.js:22541-22545` | Elites only on the schedule: 14 "golden snacks" at fixed times in a 7:00 stage | `src/snack/tuning.js:100-121`, `src3d/run3d.js:2806-2809` | DIFFERENT | 1 | keep (B4 chest elites); add a small random share, T4 |
| ENM-4.02 | Elite look: a pulsing 1-texel GOLD outline in the shader | ★ | `sprites.js:3605-3612`, `enemies.js:14196` | Gold body tint + a spinning crown (E3) | `src3d/run3d.js:3589`, `3630` | PARTIAL | 1 | Pulsing outline, T1 |
| ENM-4.03 | Alpha: a giant (x22 HP, x2 size, x1.8 dmg, x25 XP), evolved form, banner + alarm, at 2:30 / 5:30 / 8:00 | ★ | `boss.js:22229-22237`, `22603-22614` | The CRUSHER miniboss is a giant tier-E snack (x2.8, crowned) with a WARNING card, 2 a stage | `src3d/run3d.js:2491-2502`, `2506-2515` | PARTIAL | 1 | A giant of the current roster, T5 |
| ENM-4.04 | Alpha outline red; alpha hits capped at 15-25% of your max HP in zone 1 | | `sprites.js:3608`, `enemies.js:13779`, `14092` | Miniboss gold tint + crown; no hit cap | `src3d/run3d.js:3589` | PARTIAL | 1 | Hit cap, T5 |
| ENM-4.05 | Elite wave: 4 + 2 x zone elites at once (x tier events), with a toast, at 4:30-5:30 and 7:30 | | `boss.js:22252-22257`, `22678-22680` | none | none | MISSING | 1 | Elite wave beat, T5 |
| ENM-4.06 | Elites resist knockback (x0.6), alphas / totems x0.2, bosses x0.05 | | `moves.js:96154` | Elite / tank kb 0.12, mini 0.05, heavies 0.3-0.35 | `src3d/run3d.js:459`, `473`, `2496` | MATCH | 0 | keep |
| ENM-4.07 | No visible "rank up" of normal enemies within a zone | | `enemies.js:13819-13858` | RANKS: ARMED (x1.8 HP, arms + kitchen weapon) from 30%, SPICY (x3.2, flame) from 62%, each with a banner | `src/snack/tuning.js:332-340`, `src3d/run3d.js:2789-2797` | N/A | 0 | ours only (see O-04) |
| ENM-4.08 | Elite XP x6; the FIRST elite of a zone drops a free chest | | `enemies.js:13857`, `moves.js:96249` | Every elite drops a chest (evolution chest from 5:00 stage clock) | `src3d/run3d.js:644`, `2808` | DIFFERENT | 0 | keep (B4) |
| ENM-4.09 | From tier 2, a dead elite bursts: 0.9 s circle (3 u), 1.2x dmg, max 6 at once, within 22 u | | `moves.js:96137`, `96167-96187` | none | none | MISSING | 1 | Hard-tier elite pop, T5 |

## ENM.5 The spawn director
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| ENM-5.01 | Credit income per s = 0.7 + 0.014T + 0.5(T/60)^1.75 (0.7 / 2.0 / 13.3 / 37 at 0 / 1 / 5 / 10 min) | ★ | `rules.js:8763`, `boss.js:22562` | Per-minute rows: a minimum (instant refill), then `per` every `int` s up to `max` | `src/snack/tuning.js:76-91`, `src3d/run3d.js:2452-2461` | DIFFERENT | 1 | keep (V3, B1: the VS 15:00 schedule); credits optional, T2 |
| ENM-5.02 | Income x(1 + 0.35(zone-1)) x difficulty x amount stats | | `boss.js:22562` | Crowd x tier spawn x (1 + 0.4 stageI) x (1 + curse) x ramp | `src3d/run3d.js:2433` | MATCH | 0 | keep |
| ENM-5.03 | Credits capped at 2x income + 10 x weight, so a lull never banks a flood | | `boss.js:22563`, `22565` | No bank; the minimum refills at 6 a frame | `src/snack/tuning.js:93` | MATCH | 0 | keep |
| ENM-5.04 | Spend loop: weighted pick of a card; skip role cards whose role is full | | `boss.js:22483-22496` | Weighted tier pick, role odds checked first | `src3d/run3d.js:512-534`, `2798-2804` | MATCH | 0 | keep |
| ENM-5.05 | Wanted cap vCap = (10 + 0.65T + 4.5(T/60)^2) x (1 + 0.6(zone-1)) x tier (54 / 317 / 850 at 1 / 5 / 10 min) | ★ | `boss.js:22560` | Wanted = row min / max x factors; measured live 35 / 68 / 209 / 280 at 1:00 / 3:00 / 5:00 / 6:35 | `src/snack/tuning.js:76-91`, `perf_combat.md:31-34` | PARTIAL | 1 | keep B3 shape, T2 |
| ENM-5.06 | Live cap by quality 500 / 650 / 800 (floor 500), hard ceiling 1400 wanted | | `main.js:33493-33505` | Hard cap 300 (final swarm 400 then 300), no quality link | `src3d/run3d.js:2435-2441`, `src/snack/tuning.js:324` | PARTIAL | 2 | Live cap by quality, T2 |
| ENM-5.07 | Weight = vCap / liveCap: each spawn carries it as HP x w and XP x w; one body stands in for several | ★ | `boss.js:22475-22478`, `enemies.js:13845-13846`, `13857` | none: past 300 the schedule is clipped, so HARD / SUPER stop ramping | `src3d/run3d.js:2435` | MISSING | 2 | Wanted vs live with weight, T2 |
| ENM-5.08 | full() counts mass (weight) and bodies separately | | `boss.js:22479-22482` | Count only; packs, splitters, rings and challenges add past the cap (331 seen at cap 300) | `src3d/run3d.js:578-581`, `616`, `2812`, `perf_combat.md:221-225` | PARTIAL | 1 | One cap for all, T2 |
| ENM-5.09 | Swarm / stampede overflow past the cap folds into a "carry"; one heavier enemy at carry >= max(2, w); past cap + 50 it merges into the last horde enemy | | `enemies.js:13820-13829`, `13865-13868` | none | none | MISSING | 1 | Carry + merge, T2 |
| ENM-5.10 | Spawn ring 24-36 u, random angle, 16 tries | | `boss.js:22445-22458` | 13.75-18.1 u; 65% of spawns inside the camera's view (+-1.9 rad), 10 tries | `src3d/run3d.js:63`, `544-557` | PARTIAL | 1 | Wider ring once crowds are cheap, T2 |
| ENM-5.11 | Spawn rejects off-map, water (unless the map has water), non-spawnable ground; at the edge never closer than 14 u | | `boss.js:22454`, `22772` | Rejects inside solids and out at sea; no edge minimum | `src3d/run3d.js:536-541` | PARTIAL | 1 | Edge minimum, T2 |
| ENM-5.12 | Island fallback: walk inward toward the map centre to find land | | `boss.js:22459-22473` | Mech has a 24-point ring fallback; other spawns simply fail | `src3d/run3d.js:2539-2542` | PARTIAL | 0 | keep |
| ENM-5.13 | Spawn throttle 1800 a s (burst 180): never binding | | `boss.js:22564-22565`, `22772` | 6 a frame while below the minimum, so nothing pops in a heap | `src/snack/tuning.js:93` | MATCH | 0 | keep |
| ENM-5.14 | FPS governor: every 2 s, under 45 fps with crowd >= 85% of cap, cap x0.85 (floor 500); 3 good windows at 55+ -> +50 | ★ | `main.js:36146-36157` | Only the render size adapts (auto resolution, P5); nothing lowers the crowd | `src3d/engine3d.js:165-191` | MISSING | 2 | Crowd governor, T2 |
| ENM-5.15 | Spawns pause for capture / cinematics; boss uses its own clamp | | `enemies.js:13962` | Crowd minimum x0.4 while a miniboss is up; swarm events stop normal spawns | `src3d/run3d.js:2434`, `2442-2451` | PARTIAL | 0 | keep |
| ENM-5.16 | Final swarm spawning: income x6, 6 elites at ~2 bursts a s, ring tightens to 16-24 u | | `boss.js:22539`, `22562`, `22566-22567`, `rules.js:8963-8969` | 2.5 more a s + 40, caps 400 / 300, every spawn x4^min HP, x2^min dmg, purple tint | `src3d/run3d.js:565-569`, `2436-2441`, `src/snack/tuning.js:324` | PARTIAL | 1 | Elite bursts + tight ring, T5 |

## ENM.6 Scripted spawn events
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| ENM-6.01 | A timeline per zone (special, alpha, swarm / stampede, elite wave, totem, summoner, random event), not chance | | `boss.js:22215-22286` | EVENTS (elites, rings) on the 15:00 clock + STAGE3D script (2 minis, 2 swarms) + roller timer | `src/snack/tuning.js:100-121`, `305-312`, `src3d/run3d.js:3434` | MATCH | 0 | keep (B8) |
| ENM-6.02 | Higher tiers pull every hazard beat 15 / 30 s earlier (not cards / specials / events) | | `rules.js:8750`, `boss.js:22277-22279` | Later STAGES pull the script earlier (0.30 -> 0.22 -> 0.19); tiers do not | `src/snack/tuning.js:308-312` | PARTIAL | 1 | Tier pull-in, T5 |
| ENM-6.03 | SWARM ring: 40 (early) or 46 + 12 x zone at once, a full circle at 26 +- 2 u, HP x0.6, banner + alarm | ★ | `boss.js:22616-22633` | Rings of 12-30 at the spawn ring, full HP, "SURROUNDED!" toast | `src3d/run3d.js:2810-2813`, `src/snack/tuning.js:101-120` | PARTIAL | 1 | Bigger, weaker rings with a banner, T5 |
| ENM-6.04 | STAMPEDE: 30 or 34 + 8 x zone in rows of 17, 2.2 u apart, from 34 u behind, x1.9 speed, x0.8 HP, x1.3 dmg, banner + shake 0.3 | ★ | `boss.js:22634-22660` | ROLLERS: a line of 6, 1.75 u apart, from 17.5 u, every 30-42 s from the stage's 5:00 | `src3d/run3d.js:997-1009`, `3434` | PARTIAL | 1 | Wider herd with a banner, T5 |
| ENM-6.05 | FLOCK: 20 bursts of 3 flyers, 0.25 s apart, crossing your path 36 u out, +-9 u spread | | `boss.js:22690-22721` | none | none | MISSING | 1 | Flock of flyers, T5 |
| ENM-6.06 | ROCK RAIN: 14 telegraphed circles (2.6 u) landing 1.3-3 s apart, half spawn an enemy | | `boss.js:22722-22761` | none (slinger sauce circles are per snack) | `src3d/run3d.js:3909-3933` | MISSING | 1 | Snack rain event, T5 |
| ENM-6.07 | Horde beat cycles a shuffled bag of swarm / stampede / flock / rain | | `boss.js:22594-22595` | none | none | MISSING | 1 | Event bag, T5 |
| ENM-6.08 | A swarm rush is announced with WHERE it comes from (ahead / behind / left / right) | | `dexmoves.js:4989-4998`, `5014` | Swarm banners say how long to hold, not where | `src3d/run3d.js:2474` | PARTIAL | 1 | Say the side, T6 |
| ENM-6.09 | A failed totem / summoner / event retries 20 / 15 s later if time remains | | `boss.js:22663-22676` | A failed miniboss spawn is dropped (mech searches a ring first) | `src3d/run3d.js:2497-2498`, `2539-2543` | PARTIAL | 1 | Retry, F |
| ENM-6.10 | Stream swarm: none (rings and herds only) | | `boss.js:22616-22660` | SWARM EVENT: normal spawns stop, the swarm kind pours in at 5 a s for 21 s, x1.25 speed | `src3d/run3d.js:2442-2451`, `2466-2478` | N/A | 0 | ours only (see O-08) |

## ENM.7 Movement and AI
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| ENM-7.01 | Velocity eases toward dir x speed at 10/s (smooth turns) | | `enemies.js:14036-14037` | Velocity set directly each frame | `src3d/run3d.js:3988` | PARTIAL | 1 | Ease turns, T2 |
| ENM-7.02 | Separation: overlap fraction x unit vectors over radius sum, clamped to 4, x6 gain | | `enemies.js:13234-13268`, `14028-14044` | Push over 0.85 x radius sum, applied x min(1, 8dt), no clamp: packed piles jitter | `src3d/run3d.js:3990-3999` | PARTIAL | 1 | Clamp it, T2 |
| ENM-7.03 | Knockback kept apart (kx, kz), decays exp(-7t) | | `enemies.js:14038-14044` | kx, ky decay x(1 - 9dt) | `src3d/run3d.js:3988-3989` | MATCH | 0 | keep |
| ENM-7.04 | Solid boxes resolved per axis: try x, else z, else revert; stuck -> pushed out | | `enemies.js:14055-14058` | `PC.resolveCircle` pushes the circle out of solids | `src3d/run3d.js:4000` | MATCH | 0 | keep |
| ENM-7.05 | No pathing: straight chase plus wall sliding | | `enemies.js:13984-13987` | Flow field: 72 x 72 BFS of 1 u cells rebuilt every 0.2 s, used when line of sight is blocked (checked every 0.3 s, staggered) | `src3d/run3d.js:708-767`, `3979-3981` | N/A | 0 | ours only (see O-01) |
| ENM-7.06 | Auto-hop: ground > 0.45 u higher ahead -> vy = sqrt(60(dh + 0.9)), gravity 30, squash on take-off and landing; falls off ledges > 0.6 | | `enemies.js:14066-14069` | Snacks ride the ground height under them; no hop, cannot climb roofs (W8) | `src3d/models3d.js:1633-1636`, `161-162` | PARTIAL | 1 | Hop on terraces, T2 |
| ENM-7.07 | Water: deep water x0.6 speed (x1.2 water types), sink up to 0.6 u, ripple rings | | `enemies.js:13971-13980` | Snacks sink into dug ponds (ground height) but are not slowed and make no splash | `src3d/run3d.js:3284` (hero only) | PARTIAL | 1 | Wading for snacks, T2 |
| ENM-7.08 | Hard square clamp to the map; arena radius clamp | | `enemies.js:14045-14055` | Snacks far behind (> 43.75 u) re-enter ahead (VS rule); fence in the arena | `src3d/run3d.js:3942-3947`, `3063` | DIFFERENT | 0 | keep (V3: Snack Attack's VS rules) |
| ENM-7.09 | A packed crowd shoves the player: push split by mass r^2 / (r^2 + 0.6) into player.crowdX/Z | | `enemies.js:14070-14086` | none: contact only hurts | `src3d/run3d.js:4002-4006` | MISSING | 2 | Crowd shove, T3 |
| ENM-7.10 | A contact hit shoves the player 3 + min(4, 2.5r) u/s (9 for bosses) | | `enemies.js:14095` | none for snacks (fizz launches you; boss zones knock back) | `src3d/run3d.js:3884`, `2056` | MISSING | 1 | Contact shove, T3 |
| ENM-7.11 | CC fairness: 3 s (2 s for minis) of freeze / sleep / stun, then break free with 2-5 s immunity and a "breaks free!" popup | | `enemies.js:13966` | Global freeze and 2 s ice slow; no immunity | `src3d/run3d.js:597`, `3936` | MISSING | 1 | With statuses, T3 |
| ENM-7.12 | Slows stack as factors: paralysis 0.5, root 0.35, chill -15% each, floor 30% for bosses | | `enemies.js:13968` | Slow x0.5 (ketchup / ice), zap jitter | `src3d/run3d.js:3951` | PARTIAL | 1 | Status slows, T3 |
| ENM-7.13 | NaN guard: a broken position is reset 30 u away | | `enemies.js:13952` | none | none | MISSING | 0 | A cheap guard, F |
| ENM-7.14 | Facing follows smoothed velocity; ranged face you within 18 u | | `enemies.js:14059-14063` | Facing = move direction (snapped); shooters and slingers face you when backing off | `src3d/run3d.js:4007` | MATCH | 0 | keep |
| ENM-7.15 | Hop over enemies: contact needs vertical overlap (height + 0.8) | | `enemies.js:14091` | A hop above 0.62 u clears snacks; flyers still hit up to 2.4 u (M2) | `src3d/run3d.js:4002` | MATCH | 0 | keep (M2) |

## ENM.8 Update architecture
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| ENM-8.01 | Struct of arrays: ~80 typed arrays x 4090 slots, a free list, a gen counter per slot; zero garbage | ★ | `enemies.js:13760`, `13802-13804`, `13830-13833` | Array of objects (~25 fields + later ones), swap-remove; 406-777 KB of garbage a frame | `src3d/run3d.js:559-589`, `perf_combat.md:52` | MISSING | 3 | Typed snack store, T2 |
| ENM-8.02 | Counting-sort grid: 3 u cells over 860 u, packed x / z / radius next to the indices | | `enemies.js:13203-13233` | A new `{}` of arrays every frame, 96 px (3 u) cells | `src3d/run3d.js:671-682` | PARTIAL | 2 | Counting sort, T2 |
| ENM-8.03 | Queries walk one contiguous range per row, exact box, reused result array | | `enemies.js:13269-13283`, `14327-14340` | +64 px pad on every query and a closure call per hit | `src3d/run3d.js:683-691` | PARTIAL | 2 | Exact, closure-free, T2 |
| ENM-8.04 | Dying enemies get radius NaN, so they drop out of separation for free | | `enemies.js:13231` | Dead snacks are skipped by a check per item | `src3d/run3d.js:689` | MATCH | 0 | keep |
| ENM-8.05 | Distance LOD: < 14 u every frame, 14-24 every 2nd, > 24 every 3rd, staggered by index | ★ | `enemies.js:13936-13945` | Every snack, full path, every frame | `src3d/run3d.js:3935-4009` | MISSING | 3 | Update bands, T2 |
| ENM-8.06 | Skipped frames bank their dt; forced update past 0.08 s; bosses / minis exempt | | `enemies.js:13919`, `13941`, `13936` | none | none | MISSING | 2 | With LOD, T2 |
| ENM-8.07 | Render extrapolates skipped enemies by velocity x banked dt | | `enemies.js:14175-14177` | none | none | MISSING | 1 | With LOD, T2 |
| ENM-8.08 | Separation for half the crowd per frame (odd / even); dense ones (>= 120 scanned) every 4th; cached push reused | ★ | `enemies.js:14022-14033` | Every snack every frame: 3.76 ms and 342 KB a frame in a packed 300 crowd | `src3d/run3d.js:3990-3998`, `perf_combat.md:98-113` | MISSING | 3 | Amortise, T2 |
| ENM-8.09 | nearest() searches the grid, full scan only if nothing within a > 40 u query | | `enemies.js:14304-14326` | nearest via a closure over the padded box | `src3d/run3d.js:692-699` | PARTIAL | 1 | Closure-free, T2 |
| ENM-8.10 | A stripped update path for fodder (no separation, solids, statuses) | | `enemies.js:14100-14124` | Rollers take a straight path (`rollStep`) | `src3d/run3d.js:1010-1019` | PARTIAL | 1 | With the fodder tier, T2 |
| ENM-8.11 | Status effects tick in one per-enemy pass; status particles capped per frame and only when visible | | `moves.js:96028-96035`, `96036-96078` | Few statuses, ticked in draw / update ad hoc | `src3d/run3d.js:3588-3599`, `3975-3976` | PARTIAL | 1 | With statuses, T3 |
| ENM-8.12 | Line-of-sight for ranged only on the shot | | `enemies.js:14089` | LOS per snack every 0.3 s, staggered (flow routing) | `src3d/run3d.js:3979-3980` | MATCH | 0 | keep |

## ENM.9 Drawing
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| ENM-9.01 | One instanced quad per species sheet: draws = species on screen + 1 shadow | ★ | `sprites.js:3794`, `3897-3946`, `enemies.js:14189` | Thin-instance sets per model part: 3-7 sets per kind (body, leg, shin, arm, forearm, weapon, flame); ~8 instance writes a snack | `src3d/models3d.js:141-215`, `1638-1710`, `perf_combat.md:69` | PARTIAL | 2 | Far parts off, then baked walk, T2 |
| ENM-9.02 | 2D pixel sprites in 8 directions | | `sprites.js:4050-4055` | Snacks are low-poly 3D models with pixel grain (A1, A8, F13) | `src3d/models3d.js:264-300` | DIFFERENT | 0 | keep (A1, A8) |
| ENM-9.03 | Six per-instance attributes (pos, size, uv, fx: flash / dissolve / outline / squash, tint, look) | | `sprites.js:2780`, `3925-3936` | Matrix + colour per instance; squash via scale; no flash / dissolve / outline channel | `src3d/models3d.js:145-147`, `172-173` | PARTIAL | 1 | An fx channel, T1 |
| ENM-9.04 | Upload only the used range of each buffer | | `sprites.js:3940-3946` | Whole buffer marked updated each frame | `src3d/models3d.js:207-212` | PARTIAL | 1 | Update range, T2 |
| ENM-9.05 | CPU sphere cull per enemy (3 + 4 x scale), bosses always drawn | | `enemies.js:14178`, `sprites.js:4047-4049` | Cull per part (6 planes each), margin 12% of distance | `src3d/models3d.js:130-136`, `163-166` | PARTIAL | 1 | One test per snack, T2 |
| ENM-9.06 | "Enemy view" setting: nearest 120 within 18 u, or 300 within 30 u, or shadows only (64-bucket histogram) | | `enemies.js:14159-14185`, `14275-14290` | none | none | MISSING | 1 | Phone setting, T2 |
| ENM-9.07 | Blob shadows: one instanced mesh (cap 4096), ellipse 0.6, alpha 0.38, size radius x 2.4 | | `sprites.js:3963-3966`, `enemies.js:14269-14272` | One thin-instance shadow set (cap 1200), size 2.6 x radius, culled | `src3d/gfx3d.js:54`, `189-196`, `src3d/run3d.js:3631` | MATCH | 0 | keep |
| ENM-9.08 | Billboard leans 35% toward camera up; nudged 0.25 + 0.05h toward the camera | | `sprites.js:2784-2793` | Real 3D yaw | `src3d/models3d.js:1660` | N/A | 0 | 3D models (A1) |
| ENM-9.09 | Alpha test at 0.5, depth write, no sorting | | `sprites.js:3538`, `3612` | Opaque meshes, depth write | `src3d/models3d.js:141-151` | MATCH | 0 | keep |
| ENM-9.10 | Outline codes: gold elite, red alpha / boss, cyan capture, violet totem, green summoner, rainbow shiny, all pulsing x1.6 | | `sprites.js:3514-3529`, `3605-3612`, `enemies.js:14196` | Tints: gold elite / mini, purple final swarm, grey armour, red spicy + flame; crown | `src3d/run3d.js:3458-3461`, `3589`, `3614-3630` | PARTIAL | 1 | Outline per class, T1 |
| ENM-9.11 | Status tints per instance: frozen blue, burn orange flicker, poison purple, paralysis flicker, wet, curse, chill | | `enemies.js:14226-14248` | Ice blue, zap flicker, microwave heat ramp, shrink | `src3d/run3d.js:3588-3599` | PARTIAL | 1 | With statuses, T3 |
| ENM-9.12 | Bottom of every sprite darkened 0.82 -> 1.05 for grounding; fog in the shader | | `sprites.js:3672-3676` | Scene fog applies; no bottom shade | `src3d/models3d.js:1660` | PARTIAL | 1 | Shade the feet, T1 |
| ENM-9.13 | Stand-in sprite while a sheet streams in; texture LRU trim to 440 / 150 MB | | `sprites.js:3898-3900`, `3990-4002` | Models are built in code at load | `src3d/models3d.js:1467-1470` | N/A | 0 | Nothing to stream |
| ENM-9.14 | Shiny / special variants sparkle (12% a frame) | | `enemies.js:14197-14221` | Jelly beans in 5 colours, painted Labs snacks | `src3d/run3d.js:573`, `src3d/models3d.js:1467-1470` | N/A | 0 | ours only (see O-06) |

## ENM.10 Animation
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| ENM-10.01 | Sheets: walk, idle, attack, hurt, faint, charge x 8 rows, frame times in 1/60 s ticks | | `sprites.js:3903-3915` | A code rig: body bob, lean, legs with knees, arms with elbows, worm segments (F13) | `src3d/models3d.js:1650-1710` | DIFFERENT | 0 | keep (F13) |
| ENM-10.02 | Direction row relative to the camera (atan2 of facing on camera axes, 45-degree sectors) | | `sprites.js:4050-4055` | Continuous yaw | `src3d/run3d.js:3627` | N/A | 0 | 3D models |
| ENM-10.03 | Walk phase rate 0.6 + speed / 4 (faster creatures step faster) | | `enemies.js:14061` | Phase += dt x speed / 9 (a fry ~1.4 strides a s) | `src3d/run3d.js:4008` | MATCH | 0 | keep |
| ENM-10.04 | Random start phase 0-5 s so the crowd never marches in step | | `enemies.js:13857` | Random phase 0-6 rad | `src3d/run3d.js:564` | MATCH | 0 | keep |
| ENM-10.05 | Attack pose 0.4 s on a ranged shot or charge; 0.35 s on a contact hit | | `enemies.js:14089`, `14095`, `14195` | Ranked snacks raise their kitchen weapon near you; shooters glow; plain snacks have no attack pose | `src3d/run3d.js:3608-3613`, `3629` | PARTIAL | 1 | A lunge on contact, T3 |
| ENM-10.06 | Idle frame while frozen or asleep | | `enemies.js:14195` | Legs stop while frozen or rising | `src3d/run3d.js:3627` | MATCH | 0 | keep |
| ENM-10.07 | Foot row scanned from alpha per frame so lunges stay planted | | `sprites.js:3845-3846`, `3922-3926` | One ground height locked per snack so parts never split on slopes | `src3d/models3d.js:1633-1636` | MATCH | 0 | keep |
| ENM-10.08 | Roll role spins through the 8 rows (18 a s) | | `enemies.js:13711-13714` | Rollers tumble (spin 12 rad a s) | `src3d/run3d.js:1012`, `3602` | MATCH | 0 | keep |
| ENM-10.09 | Squash on hop take-off (-0.5) and landing (+0.5) | | `enemies.js:14068` | No hop | none | MISSING | 1 | With the hop, T2 |

## ENM.11 Hit and death presentation
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| ENM-11.01 | Hit tint: warm red (1.5, 0.45, 0.4) at 75%, fading 6/s (~0.17 s); white only while dying | ★ | `enemies.js:13950`, `14262-14266`, `moves.js:95772` | White x2.2 for 0.09 s, then off | `src3d/run3d.js:598`, `3458`, `3589` | PARTIAL | 2 | Warm fading tint, T3 |
| ENM-11.02 | Hit squash 0.6, decays exp(-10t): wider and shorter | ★ | `moves.js:95772`, `enemies.js:13950`, `sprites.js:2788-2789` | none (squash only for the Resizer's shrink and corpses) | `src3d/run3d.js:3627`, `src3d/models3d.js:1651-1652` | MISSING | 2 | Hit pop, T3 |
| ENM-11.03 | Knock impulse 1.5 x 4 = 6 u/s (x2.5 for knock moves) x class factor, 0.6 s cooldown: ~0.9 u of travel | ★ | `moves.js:96154-96162` | 70 px/s (2.2 u/s) x kb, no cooldown: ~0.25 u | `src3d/run3d.js:600`, `3989` | PARTIAL | 2 | Bigger knock + cooldown, T3 |
| ENM-11.04 | Death: 0.35 s in the hurt pose, then a per-texel dissolve with a hot white-yellow edge at 2.2x (embers in the bloom) | ★ | `moves.js:96123`, `enemies.js:13907-13909`, `sprites.js:3614-3619` | The model flattens over 0.22 s with a white tint; 6 crumbs in the snack's colours, a spark and a glow | `src3d/run3d.js:650-653`, `1520-1523`, `3640-3643` | PARTIAL | 1 | Glowing break-up, T3 |
| ENM-11.05 | Death burst: 8 stars + a flash (40 for elites / bosses); normal bursts capped at 16 a frame | | `moves.js:96234-96236`, `95400` | 6 crumbs (14 elite), no per-frame cap | `src3d/run3d.js:652`, `661-668` | PARTIAL | 1 | Cap bursts, T2 |
| ENM-11.06 | Elite / boss kill: bigger burst; no hit-stop | | `moves.js:96236` | Elite kill: hit-stop 0.08, shake 0.25, a gold ring | `src3d/run3d.js:654-657` | MATCH | 0 | keep |
| ENM-11.07 | A pop sound on every kill | | `moves.js:96210` | A pop on every kill | `src3d/run3d.js:658` | MATCH | 0 | keep |
| ENM-11.08 | Enemies appear at the ring with no entrance | | `boss.js:22549` | Snacks climb out of the ground over 0.45 s with a dust ring (E3) | `src3d/run3d.js:61`, `583`, `3593` | N/A | 0 | ours only (see O-02) |

## ENM.12 Drops
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| ENM-12.01 | XP = (1 + BST/300) x early bonus x class (elite 6, alpha 25, summoner 20, totem 35, boss 60) x weight | | `enemies.js:13857` | Gem = kind XP (1-3) x rank (2 / 3) x 3 x XP mods; elites drop a chest instead | `src3d/run3d.js:646`, `src/snack/tuning.js:51` | PARTIAL | 1 | XP x weight, T2 |
| ENM-12.02 | Gold: a 0.2-a-kill accumulator x gold stat x weight (a coin every 5 kills, never random) | | `moves.js:96241-96245`, `95394` | 10% chance of a coin a kill | `src3d/run3d.js:647`, `src/snack/tuning.js:383` | PARTIAL | 1 | Accumulator, T4 |
| ENM-12.03 | 0.6% heal drop a kill; 0.18% power-up (x luck) with an 18-40 s cooldown | | `moves.js:96246-96248` | Kills drop none; medkits and power-ups come from pots | `src/snack/tuning.js:370-373` | MISSING | 1 | Rare kill drops, T4 |
| ENM-12.04 | Fodder and invaders drop no gold or items | | `moves.js:96210` | n/a (no fodder) | none | N/A | 0 | With ENM-3.13 |
| ENM-12.05 | Alpha: a free chest, a rare candy, 40% (60% with the key) a rift | | `moves.js:96210` | Miniboss: a boss chest + 10 gems of 20 | `src3d/run3d.js:633-643` | PARTIAL | 0 | keep |
| ENM-12.06 | XP gems past 500: merge into the nearest within 4 u, or the farthest jumps to you (past 1800 or 60 u) | | `main.js:9215-9243` | Past 420 gems, new XP joins the oldest gem | `src3d/run3d.js:1528-1532` | MATCH | 0 | keep |
| ENM-12.07 | Gem looks by value: 4 sizes | | `main.js:9204-9205` | 3 tiers (< 5, < 20, 20+) | `src3d/run3d.js:1527` | MATCH | 0 | keep |

## ENM.13 Enemy attacks and projectiles
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| ENM-13.01 | Ranged shot every 3-4.8 s within 18 u, only with a clear line (else retry in 0.4 s) | | `enemies.js:14089` | Every 2.6-3.6 s within 16 u, no line check | `src3d/run3d.js:3962-3967` | PARTIAL | 1 | Line check, T3 |
| ENM-13.02 | Shot: 11 u/s, 3 s life, radius 0.45, dmg x0.75, a muzzle flash | | `moves.js:94986-95008` | 7.2 u/s, 2.6 s, hit radius 0.69 u, dmg x1.4 (min 6), a gold flash | `src3d/run3d.js:978-996` | PARTIAL | 1 | Retune, T3 |
| ENM-13.03 | Every hostile shot has ONE look: dark core, red halo, pale-pink centre | ★ | `docs/pokebonk_study/combat.md:155` | Snack shots are a yellow ball with gold glow (gold is also crits, coins, elites); boss shots tinted per boss | `src3d/models3d.js:1242-1243`, `src3d/run3d.js:3633-3637` | PARTIAL | 2 | One red hostile look, T3 |
| ENM-13.04 | Wind-up warning on ranged: none (the pose only) | | `enemies.js:14089` | Shooters glow and make a sound 0.5 s before firing | `src3d/run3d.js:3963`, `3629` | N/A | 0 | ours only (see O-07) |
| ENM-13.05 | Contact damage with 0.45 s i-frames; one hit takes at most 40% of max HP (25% minis / bosses) | | `enemies.js:14090-14096`, `dexmoves.js:2784-2830` | Contact damage minus armour, 0.6 s i-frames, no cap | `src3d/run3d.js:424-432`, `4002-4006`, `src/config.js:114` | PARTIAL | 1 | Hit cap, T5 |
| ENM-13.06 | Ground telegraphs for role attacks (burrow circle, glide / roll lanes with red edge dashes) | | `enemies.js:13425-13462`, `13532` | Slinger red circle (1.4 u), fizz fuse flicker + hiss; boss / mini zones (RUN) | `src3d/run3d.js:3873-3933` | PARTIAL | 1 | Lanes for rollers / darters, T3 |
| ENM-13.07 | Enemy attacks hurt other enemies only for the roll role (30-45% max HP) | | `enemies.js:13631-13646` | The fizz blast hits snacks for 40 | `src3d/run3d.js:3887-3891` | MATCH | 0 | keep |

## Ours only
| ID | What we have | Evidence | Keep / note |
|---|---|---|---|
| O-01 | Flow-field pathing: a crowd pours around buildings instead of piling on a back wall | `src3d/run3d.js:708-767`, `3979-3981` | Keep; PB has none. Make it typed-array cheap in T2 |
| O-02 | Snacks climb out of the ground (0.45 s, dust ring) | `src3d/run3d.js:61`, `583`, `3593` | Keep (E3) |
| O-03 | Tougher minute steps are drawn up to 1.25x bigger | `src3d/run3d.js:455` | Keep; the "you SEE them arrive" rule |
| O-04 | Visible RANKS: armed snacks grow arms and a kitchen weapon, spicy ones a flame; a banner for each | `src3d/run3d.js:2406-2413`, `2789-2797`, `3608-3622` | Keep (F14); PB's nearest is evolution by zone |
| O-05 | Snacks are characters: faces with brows and grins, knees, elbows, gummy worm segments (a suite check fails a snack with no grin) | `src3d/models3d.js:264-300`, `1663-1708` | Keep (F13) |
| O-06 | Painted mech snacks (soda can, chip bag, microwave) from the layered pixel painter; jelly beans in 5 colours | `src3d/models3d.js:1467-1470`, `src3d/mech3d.js:484-519`, `src3d/run3d.js:573` | Keep (F24) |
| O-07 | Audible snack attacks: aim, shot and warning sounds, panned and quieter with distance | `src3d/run3d.js:3903-3908`, `3963` | Keep |
| O-08 | SWARM EVENT: normal spawns stop and one kind streams in for 21 s with a hold-on banner | `src3d/run3d.js:2442-2451`, `2466-2478` | Keep (B8) |
| O-09 | Spawns favour the camera's view (65% within +-1.9 rad) so fewer hits come from off screen | `src3d/run3d.js:544-548` | Keep |
| O-10 | Far snacks (> 43.75 u) re-enter ahead of you (VS rule) | `src3d/run3d.js:3942-3947` | Keep |
| O-11 | FIZZ BOMB (fuse, hiss, a blast that launches you and pops snacks) and the SAUCE SLINGER (lobbed sauce to a red circle) | `src3d/run3d.js:3873-3933` | Keep |
| O-12 | Darter packs of 4 that make you STICKY (slower) for 1.6 s | `src3d/run3d.js:578-581`, `4003` | Keep; add a wind-up (ENM-3.03) |
| O-13 | Section leanings: each district favours its own roles and tiers | `src3d/run3d.js:515-533` | Keep |
| O-14 | Challenge shrines ring you with 10+ snacks at x2.5 HP for an item chest | `src3d/run3d.js:3155-3168` | Keep |
| O-15 | Status reads PB lacks: microwave heat ramp, zap flicker + jitter, shrink ray squash | `src3d/run3d.js:3590-3599` | Keep |

## Summary
- Markers: 146 PokéBonk markers (7 of the N/A rows point at ours-only strengths), plus 15 ours-only rows; 24 are ★ (16%).
- Counts by status: MATCH 31, PARTIAL 65, DIFFERENT 9, MISSING 27, N/A 14.
- The ★ core essentials and their status:
  - ENM-1.02 zone maturity (babies to adults): PARTIAL
  - ENM-1.03 a new species card about every minute: PARTIAL
  - ENM-1.04 the newest card weighted up, older ones decayed: PARTIAL
  - ENM-2.02 HP growth about x15 a zone: PARTIAL
  - ENM-2.03 the early chunk factor: DIFFERENT (B3)
  - ENM-3.02 ranged kite and strafe: PARTIAL
  - ENM-3.03 charger wind-up and dash: PARTIAL
  - ENM-4.02 elite gold outline: PARTIAL
  - ENM-4.03 the alpha giant: PARTIAL
  - ENM-5.01 credit income: DIFFERENT
  - ENM-5.05 the wanted cap curve: PARTIAL
  - ENM-5.07 weight (one body stands in for several): MISSING
  - ENM-5.14 the FPS crowd governor: MISSING
  - ENM-6.03 swarm rings: PARTIAL
  - ENM-6.04 stampedes: PARTIAL
  - ENM-8.01 typed store, zero garbage: MISSING
  - ENM-8.05 distance LOD: MISSING
  - ENM-8.08 amortised separation: MISSING
  - ENM-9.01 one draw per species: PARTIAL
  - ENM-11.01 warm fading hit tint: PARTIAL
  - ENM-11.02 hit squash: MISSING
  - ENM-11.03 knockback with a cooldown: PARTIAL
  - ENM-11.04 glowing dissolve death: PARTIAL
  - ENM-13.03 one red hostile shot look: PARTIAL
- Top 10 gaps, ordered by impact on feel:
  1. ENM-8.05 / 8.08 / 8.01: every snack updates and separates every frame, with garbage: the frame drops Mark named (P1).
  2. ENM-11.02 / 11.01 / 11.03: hits do not read: no squash, a 0.09 s white blink, a quarter-unit shove.
  3. ENM-5.07 / 5.06 / 5.14: the hard 300 cap with no weight and no governor: HARD / SUPER stop ramping, weak phones drop frames.
  4. ENM-3.03: darters dash with no tell; PokéBonk's chargers lock, squash and kick dust first.
  5. ENM-6.03 / 6.04: our rings (12-30, full HP) and roller lines (6) are small next to 40-82 rings and 30-58 herds.
  6. ENM-2.02 / 2.05: HP grows about x5 a stage against about x15, with a flat zone ladder (+50% against x5.5): "far too easy" late.
  7. ENM-7.09 / 7.10: crowds never push you; contact has no shove.
  8. ENM-13.03: gold snack shots blend with crits, coins and elites; one red hostile look would read at a glance.
  9. ENM-1.03 / 1.04 / 1.02: the mix changes by fixed tables, not a new arrival each minute and grown-up kinds per zone.
  10. ENM-9.01: 3-7 draw sets per kind; far snacks pay for shins, arms and weapons nobody can see.
- Our 5 biggest strengths in this domain:
  1. Flow-field pathing around buildings (O-01): PokéBonk only slides along walls.
  2. Snacks as characters, with visible ranks that announce themselves (O-04, O-05).
  3. Fair, readable arrivals: rising out of the ground, spawns in view, audible aims (O-02, O-07, O-09).
  4. Role snacks PokéBonk lacks: fizz bombs, sauce slingers, sticky darter packs, splitters (O-11, O-12).
  5. A scripted, tunable stage (WAVES, EVENTS, STAGE3D) with every knob in `tuning.js` and a VS reference beside it.
