# Combat: weapons, projectiles, hits, statuses, passives, items, fusions, stats: PokéBonk vs Portion Control
Scope: how attacks are defined, aimed, levelled, fired, resolved, felt, shown and scaled. Read on their side: moves.js (archetypes 100762, builder 101717, upgrades 101834-102019, firing 102131-102910, shot pool 94963-95330, hit resolver 95541-95822, statuses 95886, reactions 95949, DOT 96036), boss.js 169-300 + 22784-22802, rules.js 4048-5545, machine.js 340-500, enemies.js 4450-4705, main.js 34045 + 34470-34540, dexmoves.js 2770-2832. Ours: src3d/run3d.js (v0.99.64), fx3d.js, hud3d.js, sfx3d.js, items3d.js, models3d.js, src/snack/tuning.js, src/data/evolutions.js, src/systems/weapons.js (PC.PASSIVES).
Units: ours are converted at 32 px = 1 unit. Their world units are not ours one-for-one (our camera sits about 3x closer, PB_CRITIQUE), so read ranges as ratios. Confidence high on everything cited by line; "(study)" marks a number taken from docs/pokebonk_study/combat.md that I saw the code for but did not re-derive. This refines the study: the damage number shows the summed damage, not a hit count; hostile shots also break on cover; there is a DPS meter that sizes guardians; and there are VFX budgets per time window.

## Sub-areas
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

## CMB.1 Weapon architecture
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| CMB-1.01 | About 22 behaviour archetypes + 4 specials; each is one data record (dmg, cd, count, area, speed, dur, pierce, label, desc, upgradable `stats` list); hundreds of moves reuse them | ★ | moves.js:100762 | 23 weapons, each its own code path (W base + `lv` functions + an ARSENAL / prototype function); no shared archetype record | src3d/run3d.js:93, 1023, 1243-1435 | PARTIAL | 2 | PC3.ARCH layer under the 23, PB3 |
| CMB-1.02 | Move to archetype by an explicit map (~430) then rules: status class, zero power, drain, multi-hit, name regex, never-miss, type default pair | | moves.js:101085, 101619 | We author each weapon by hand; no move list to map | run3d.js:141 | N/A | 0 | no Pokémon move list; keep |
| CMB-1.03 | Numbers from move data: power factor clamp(0.72+P/260, 0.85, 1.3) on dmg; cd factor clamp(0.88+(P-60)/500, 0.85, 1.15), priority x0.85; per-move specials table (count, pulses, dmgMul) | | moves.js:101717-101750, 101515 | Hand-set numbers, balanced by a DPS audit of each weapon alone vs a crowd (v0.99.58) | run3d.js:116, 120, 157; DECISIONS F19 | N/A | 0 | no power data; keep audit |
| CMB-1.04 | Look is separate from behaviour: a skin registry by move with optional hooks (cast, trail, hit, boom, draw, orbit, aura, cone, beam, strike, dash, link, warn, sky, nova, zone, color, shape, size); generic fallback when absent | | moves.js:102166-102170 (`BF(zF(...))`), 95317 | Every weapon has a bespoke look, but drawn inline in `draw` / `drawArsenal` per key; no generic fallback | run3d.js:3495, 3658-3690 | PARTIAL | 1 | skin hooks on the ARCH layer, PB3 |
| CMB-1.05 | The move's TYPE sets shot colour, shot shape and a default status (12%) | | moves.js:95329 (`lI`), 95389 (`SI`), 101727 | The weapon sets colour and model; no flavour layer | run3d.js:782, 1028, 1097 | PARTIAL | 1 | snack flavours, PB3 |
| CMB-1.06 | Derived values recomputed every frame: dmg = def.dmg x 1.3 x mods.dmg x level curve; area, count, dur, speed x player stats; cd = max(0.12, cd x mods.cd / attackSpeed) | | moves.js:102144-102156 | Same idea at fire time: w.dmg x dmgMult x mastery; w.cd x cdMult; area x areaMult; extraProj added | run3d.js:886, 902-904, 1021 | MATCH | 0 | keep |
| CMB-1.07 | Species ability hooks into combat: onMoveFired, afterHit, onKill, onStatus, hitMul, critAdd | | moves.js:102383-102390, 95669-95672, 95801 | Hero abilities coded inline: SHRINK RAY (3 stacks, +20% taken), RALLY (+25% fire/run 3 s), ORBITING MOON | run3d.js:194, 593, 1617-1650 | PARTIAL | 1 | hook points in hit/kill, PB3 |
| CMB-1.08 | Per-move cast sound with a per-type fallback (`Bz`) | | moves.js:102117 | `weaponVoice(key)` per weapon, from the 3D sound bank | run3d.js:948; sfx3d.js:857-866 | MATCH | 0 | keep |

## CMB.2 Per-archetype behaviour (theirs mapped to our nearest)
PB dmg below is the archetype base before x1.3 and the power factor (study: about x1.1-1.4 in all). Ours is level 1.
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| CMB-2.01 | BOLT: 13 dmg, cd 1.0, 1 shot, speed 24, life 0.8 (about 19 u), r 0.5, fan 0.18 rad; rolls dmg/cd/count/pierce/speed/crit/bounce | | moves.js:100763, 102400 | RESIZER RAY 12, cd 0.69, 16.3 u/s, 13.1 u range, spread 0.12 rad; FREEZE RAY 8, cd 1.6, 15 u/s, 13.5 u | run3d.js:95, 896-904, 1093 | MATCH | 0 | keep |
| CMB-2.02 | ORB: 15, cd 1.5, speed 17, explodes on hit for 85% in r 2.6 | | moves.js:100775, 102418-102425 | No exploding ball; ESPRESSO splash 1.4 u at 40% only at level 5 / evolved | run3d.js:1160-1161, 862 | PARTIAL | 1 | an exploding snack ball, PB3 |
| CMB-2.03 | LOB: 20, cd 1.9, arc (gravity 22, 0.75 s flight) onto the nearest within 15, blast r 3.2 | | moves.js:100787, 102459 | KETCHUP: 16, cd 3.2, 0.6 s arc (peak 3.2 u) to a random snack within 10 u, blast r 1.4 u + slowing puddle 2.5 s; SEEDS lob into thorn patches | run3d.js:111, 939-946, 1436-1476, 1394 | MATCH | 0 | keep |
| CMB-2.04 | BARRAGE: 5 x 4 shots, 0.06 s apart, jitter +-0.15 rad, speed 30, knock 0.5 | | moves.js:100799, 102351, 102501 | BLASTER: 3 x 8 pellets all at once in a 40 deg fan, 13.1 u/s, 0.35 s life (4.6 u), cd 1.4 | run3d.js:99, 905-917 | PARTIAL | 1 | keep fan; a staggered-burst weapon later, PB3 |
| CMB-2.05 | HOMING: 9 x 2, spread 0.9, speed 15, life 1.6, velocity blended to target at min(1, dt x 7); retarget within 25 | | moves.js:100811, 95116-95124 | SPRINKLE SWARM: 4 x 9, spread 0.45, 10.3 u/s, life 2.4, turn capped at 3 rad/s (5 at L4), nearest within 10 u every frame | run3d.js:163, 1124-1131, 827-836 | PARTIAL | 1 | stickier steer, staggered retarget, T3 |
| CMB-2.06 | BEAM: 7 per 0.09 s tick for 0.45 s, length 14 x sqrt(area), width 1.1; power 110+ charges 0.5 s (26 stars in), then 1.3x dur, white flash, shake 0.25 | | moves.js:100823, 102300-102350, 102510-102556 | COMET BEAM: 36 per 0.22 s per snack for 0.55 s, 13.4 u long, 0.8 u wide, 0.6 s charge that keeps tracking, cd 4.5, shake 0.15 | run3d.js:127-131, 1354-1392 | MATCH | 0 | keep |
| CMB-2.07 | CONE: 3.2 per 0.1 s for 1 s, r 7, cos > 0.72 (+-44 deg), 3 flame sprites a frame, 60% silent ticks | | moves.js:100835, 102252-102299 | MICROWAVE BLAST: one pulse each 1.0 s, 6 dmg, r 4.4 u, +-34 deg, heat stacks to a POP (12 in 1.7 u) | run3d.js:176, 1167-1183, 1595 | PARTIAL | 1 | keep the pop; add silent ticks, T3 |
| CMB-2.08 | NOVA: 22, cd 2.6, ring r 6.5, knock 2, two rings + 28 spokes, shake 0.18; multi-pulse every 0.22 s, +12% wider, 40% dmg | | moves.js:100847, 102569-102616 | SALT SHAKER: 8, cd 2.4, r 2.0 u, knock 1, ring decal + crystal flash + 14 grains | run3d.js:106, 918-938 | PARTIAL | 1 | bigger ring, pulses at evo, PB3 |
| CMB-2.09 | AURA: 4.5 every 0.45 s to all within 3.6, knock 0.3, 30% silent | | moves.js:100859, 102206-102228 | No steady aura; LASSO ring and SALT pulses fill the role | run3d.js:1277, 918 | PARTIAL | 1 | an aura weapon, PB3 |
| CMB-2.10 | ORBIT: 9, 2 orbs at r 3.2, 3.2 rad/s, on 4 s then off 5.5 s, each snack once per 0.5 s per set, knock 1.5 | | moves.js:100871, 102177-102205 | WHISK: 10, 1 whisk at r 2.5 u, 3.1 rad/s, always on, 0.5 s per snack; Carlos's MOONS 0.5 s, knock 2.2 | run3d.js:102, 959-976, 1631-1650 | MATCH | 0 | keep |
| CMB-2.11 | STRIKE: 17, cd 0.95, arc slash r 3.3 at the nearest within max(6, area+3), extra slashes per count, knock 2.2, grouped hits | | moves.js:100883, 102617-102655 | SKILLET: 15, cd 1.1, reach 2.1 u, +-60 deg (both ways at L5), knock 2.2 | run3d.js:166, 1132-1149 | MATCH | 0 | keep |
| CMB-2.12 | DASH: 20, cd 2.3, a 13 u lane 1.8 wide in front, knock 2.5, grouped | | moves.js:100895, 102656-102687 | none | none | MISSING | 1 | a charge-lane weapon, PB3 |
| CMB-2.13 | CHAIN: 13, cd 1.4, first within 14, count+1 links (4), each hop to the nearest unhit within 8, x0.9 per hop (study), instant | | moves.js:100907, 102688-102726 | TOASTER ZAP: 12, cd 1.4, first within 7.2 u, 3 targets, hop within 5.3 u, 0.14 s per hop, no falloff | run3d.js:148, 1038-1059, 793-805 | MATCH | 0 | keep (the hop is Mark's ask) |
| CMB-2.14 | SMITE: 24 x 2 on random snacks within 14, boss first, 0.22 s telegraph ring then sky hit r 1.9 | | moves.js:100919, 102727-102773 | RESCUE STRIKE: 22 x 4 blasts r 1.1 u in a line on the densest cluster, 0.8 s target decals, 0.08 s apart, cd 5 | run3d.js:123, 1300-1352 | PARTIAL | 1 | boss priority, T5 |
| CMB-2.15 | METEOR: 45, cd 4, r 4.2, lands after dur 0.7 with a telegraph, shake 0.35 | | moves.js:100931, 102727-102773 | RESCUE STRIKE stands in; the COMET weapon exists only in 2D | run3d.js:1300; tuning.js:248 | PARTIAL | 1 | port comet to 3D, PB3 |
| CMB-2.16 | BOOMERANG: 14, pierce all, speed 17, life 1.3, turns back after 45% of life at 1.2x, removed on reaching you; fires even with no target | | moves.js:100943, 95127-95136 | PIZZA CUTTER: 11, pierce all, 13.75 u/s, out 0.5 s then home at 1.15x, removed within 0.75 u, hit list reset on return | run3d.js:145, 1031-1037, 837-845 | MATCH | 0 | keep |
| CMB-2.17 | TRAP: 30, 2 mines thrown 2-7 u, slide and brake exp(-6t), hover 0.35, explode on contact r 3, life 14 s | | moves.js:100955, 102774-102807, 95138 | none (turrets and walls are placed, but no mines) | none | MISSING | 1 | a jelly-mine weapon, PB3 |
| CMB-2.18 | VORTEX: travels at 7, pulls (weights 9 / 3 / 0.5 boss), ticks 20% every 0.35 s, explodes at the end 85% | | moves.js:100967, 102810-102850, 95205-95215 | VORTEX MIXER: stationary, pulls 5.6 u/s within 3.2 u, 4 dmg / 0.4 s, 1.3 s, no end blast, skips bosses + minis | run3d.js:160, 1100-1123 | PARTIAL | 1 | end blast, weighted pull, PB3 |
| CMB-2.19 | WAVE: 15, wall of 3-9 pieces (round(area x 1.4)), pierce all, speed 13 for 1.1 s, knock 2.5 | | moves.js:100979, 102851-102902 | FRIDGE WALL: a stationary icy wall 1.9 u, 8 / 0.5 s, shoves, kb 1.6; no travelling wall | run3d.js:179, 1185-1212 | PARTIAL | 1 | a rolling wave (evo?), PB3 |
| CMB-2.20 | TRAIL: 6, drop a zone every 0.28 s while moving, r 1.7, life 3 s, zone ticks 0.45 s, 50% silent | | moves.js:100991, 102229-102251, 102053 | GREASE TRAIL: 4 / 0.4 s, a segment every 0.7 u moved, r 0.72 u, life 1.6 s, max 24 | run3d.js:151, 1060-1082 | MATCH | 0 | keep |
| CMB-2.21 | DRAIN: 10, homing shots that heal you 12% of damage | | moves.js:101003, 102414 | none (HAYMAKER lifesteal is 2D only) | tuning.js:249 | MISSING | 1 | a healing weapon, PB3 |
| CMB-2.22 | SPIN: 9, cd 0.8, ring r 3.2 around you, knock 3, 14 spokes, shake 0.06 | | moves.js:101015, 102569 | ROPE CYCLONE (Josh, hidden): 10 per 0.5 s on a swinging ring 1.3-2.3 u | run3d.js:119-122, 1277-1298 | PARTIAL | 1 | knock 3 ring, PB3 |
| CMB-2.23 | WEATHER: cd 32, 14 s; rain / sun / sand / hail boost two types x1.3, nerf one x0.75 | | moves.js:101027, 102903 | none; weather is a still-open question | DECISIONS 14.6 | MISSING | 0 | wait for Mark |
| CMB-2.24 | BUFF: cd 14, 6 s of damage x1.25, attack speed x1.2, move speed x1.15 | | moves.js:101039, 102906; boss.js:155-167 | Kevin's CAPTAIN'S RALLY: 3 s of fire + run x1.25 after each jet pass; shrine boosts | run3d.js:884, 1624-1629 | PARTIAL | 0 | keep |
| CMB-2.25 | RANDOM (Metronome): becomes a random league move every max(2.2, 4.5 x cd) s, keeping its upgrades | | moves.js:101051, 102107 | none | none | MISSING | 0 | optional fun item, PB3 |

## CMB.3 Targeting
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| CMB-3.01 | Auto-aim range per archetype: bolt 16, homing 20, beam 15, barrage 15, cone 13, dash 13, chain 14, smite 14, lob 15 | | moves.js:102410, 102511, 102558, 102657, 102689 | Range per weapon: resizer 13.1, jaw 11.3, freeze 11.9, sprinkle 12.5, cutter 9.4, blaster 8.1, zap 7.2, drone 7.5, beam 13.4, espresso 16.3 u | run3d.js:897, 906, 1026, 1053, 1095, 1126 | MATCH | 0 | keep |
| CMB-3.02 | FIRE ONLY IN RANGE: with no target the move waits 0.15-0.25 s and checks again; no cooldown spent on air | ★ | moves.js:102411-102414, 102512, 102620, 102690, 102738 | Waits: zap 0.3, beam 0.3, drone / sentry 0.2, strike 0.4, espresso holds. Fire at the facing: resizer, blaster, jaw, freeze, sprinkle, skillet, vortex, fridge, ketchup, seeds | run3d.js:1022, 1054, 1224, 1266, 1315, 1361 | PARTIAL | 2 | wait 0.2 s in all 10, T3 |
| CMB-3.03 | Boomerang and cone fire anyway, along the facing / camera | | moves.js:102411, 102557 | Cutter and microwave also fire with no target | run3d.js:1033, 1171 | MATCH | 0 | keep |
| CMB-3.04 | Target priority: a locked target (within 1.6x range), then healers / shielders within 0.85x, then the nearest with a clear line of sight, then the nearest | | main.js:34470-34505 | Pure nearest (no line of sight, no priority); ketchup / seeds pick a random snack; strike picks the densest of 24 samples | run3d.js:692-699, 951, 1306-1314 | PARTIAL | 1 | line of sight + support first, T3 |
| CMB-3.05 | Manual aim mode: camera yaw, best snack in a forward cone; strike swings even with no target | | main.js:34474-34485, 34507-34525 | Auto aim only (touch first) | none | MISSING | 0 | keep (touch) |
| CMB-3.06 | Vertical aim: shots climb or dip to the target's mid-height (dy clamped +-1.2) | | main.js:34530-34535 | Shots fly flat at 0.95 u (drone 1.9) | run3d.js:772, 1228 | PARTIAL | 0 | needed only for tall / flying snacks, T3 |
| CMB-3.07 | Smite / meteor always put the boss first when in range | | moves.js:102735-102740 | Strike ignores the boss and caps a blast on it at 200 | run3d.js:1339 | PARTIAL | 1 | boss first, T5 |

## CMB.4 Weapon levels and upgrades
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| CMB-4.01 | Level cap 8 (10 with an item); fusions star 1-5 (6 with an item) | | moves.js:101941-101944 | WEAPON_MAX 8 | tuning.js:28; run3d.js:282 | MATCH | 0 | keep |
| CMB-4.02 | Each level: +8% damage plus 2 random upgrades from the archetype's list (3 at rarity factor 1.6+) | ★ | moves.js:101886-101900, 101941-101975 | Fixed authored steps: L2-L5 per weapon (`lv`), L6-L8 from a table (e.g. jaw +6 dmg, cd x0.88, +6 dmg) | run3d.js:281-288; tuning.js:223-250 | PARTIAL | 2 | rolled steps inside the authored frame, T4 |
| CMB-4.03 | Upgrade values: dmg +22% r, cd -8% r (max 25%, multiplied), count +1 (+2 Epic), pierce / bounce +round(r), area / speed +15% r, dur +20% r, crit +5% r, status +25% r | | moves.js:101902-101924 | Steps: dmg +3 to +25 flat, cd x0.85-0.88, +1 shot, area x1.12-1.2, life x1.25 | tuning.js:224-250 | MATCH | 0 | keep |
| CMB-4.04 | Card rarity (1 / 1.2 / 1.45 / 1.75 / 2.1) multiplies the upgrade itself | | moves.js:101886-101889 | Rarity adds a random, unrelated BONUS stat (x0.5-2 of +8% dmg, +10% area...) to any card | run3d.js:349-359, 3082-3100; tuning.js:375-381 | PARTIAL | 2 | rarity scales the card, T4 |
| CMB-4.05 | A damage level curve: x(1 + 0.04 per level), so level 8 is x1.28 on top | | moves.js:102019 | none (steps only) | none | MISSING | 0 | not needed with authored steps |
| CMB-4.06 | Upgrades live as `mods` (dmg, cd, count, area, speed, dur, pierce, crit, status, bounce); extras stack past the cap; de-levelling is reversible | | moves.js:101812-101820, 101941, 101979 | Steps mutate the weapon's own fields (applyStep add / mul) | tuning.js:271-275 | PARTIAL | 1 | mods object with ARCH, PB3 |
| CMB-4.07 | Card text per upgrade line; "+1 hit" instead of "+1 projectile" for strike / dash / smite / meteor | | moves.js:101834-101870 | One simply worded line per step ("Fires 12% faster", "+1 more shots"); suite caps it at 46 characters | tuning.js:252-270; DECISIONS F9 | MATCH | 0 | keep |
| CMB-4.08 | The projectiles stat adds to count only for archetypes that list 'count' | | moves.js:102150 | extraProj read by 13 weapons; orbit / ring / trail / cone weapons ignore it | run3d.js:899, 1026, 1086, 1249 | MATCH | 0 | keep |
| CMB-4.09 | Slots: 3 moves (4th from meta), 3 vitamins (up to 5) | | study 1.2; rules.js | 5 weapons + 5 passives | tuning.js:27; DECISIONS F20 | DIFFERENT | 0 | keep (F20) |

## CMB.5 The projectile system
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| CMB-5.01 | One pool of 3,000 shots in typed arrays with a free list | ★ | moves.js:94916, 94963-94975 | One object per shot with a `hits:{}` dictionary, option merge; swap-pop on death | run3d.js:770-776, 877 | PARTIAL | 2 | typed pool, T3 |
| CMB-5.02 | Refuse a shot at 85% full, or when one slot already owns 35% of the pool; enemy shots skip both | | moves.js:94917, 94969-94971 | No caps (measured 5-27 alive, so not a CPU problem today) | run3d.js:776 | MISSING | 1 | per-weapon share, T3 |
| CMB-5.03 | Flags: Hostile, Homing, Boomerang, Arc, Explode, Wave, Pull, Mine, Drain, Spin, Capped, Alpha, Ghost | | moves.js:94930 | Ad hoc fields: home, ret, bounce, slow, splash, sc, col | run3d.js:773-775 | PARTIAL | 1 | flags with the pool, T3 |
| CMB-5.04 | Homing blends velocity by min(1, dt x 7); retargets within 25 when the target dies | | moves.js:95116-95124 | Turn-rate cap (3-5 rad/s) toward the nearest within 10 u, recomputed every frame (an 8 x 8 cell scan) | run3d.js:827-836 | PARTIAL | 1 | blend + staggered retarget, T3 |
| CMB-5.05 | Arc gravity 22 | | moves.js:95138 | Arcs are scripted sin curves (ketchup 0.6 s / 3.2 u, seeds 0.5 s / 2.2 u) | run3d.js:1442, 1412 | MATCH | 0 | keep |
| CMB-5.06 | Pull hugs the ground; weights 9 normal / 3 big / 0.5 boss; skips snacks within 3.5 of you; pull every 2-4 frames by count | | moves.js:94922-94928, 95200-95215 | Flat pull 5.6 u/s; bosses and minis skipped entirely; no safe zone around you | run3d.js:1106-1113 | PARTIAL | 1 | weights + safe zone, PB3 |
| CMB-5.07 | Terrain: a prop, a step up or out of bounds = impact (5 sparks) or explosion | | moves.js:95150-95165, 95027 | Shot removed silently when the ground is above it (cutter ignores walls) | run3d.js:847 | PARTIAL | 1 | impact sparks on walls, T3 |
| CMB-5.08 | Pierce counts down per hit; wave / pull / boomerang never die from pierce | | moves.js:95272-95276 | pierce-- per hit; cutter and espresso pierce 99 | run3d.js:873, 1034, 1160 | MATCH | 0 | keep |
| CMB-5.09 | Bounce: next unhit snack within 14, life refreshed to at least 0.8 s | | moves.js:95262-95270, 95281 | JAWBREAKER: next unhit within 8.75 u, life at least 0.9 s, ring + hit sound per carom | run3d.js:863-871 | MATCH | 0 | keep |
| CMB-5.10 | Each shot remembers its last 8 victims (ring buffer) | | moves.js:95294-95303 | `hits` dictionary per shot, unbounded; reset when the cutter turns | run3d.js:772, 840, 853 | PARTIAL | 1 | 8-slot ring, T3 |
| CMB-5.11 | Enemy shots: same pool, Hostile flag; dmg x0.75 of contact, speed 11, life 3; broken by cover / higher ground; on hit a shove 3.5 + 8 sparks | | moves.js:94993-95015, 95176-95197 | Separate list; dmg x1.4 of contact (min 6), 7.2 u/s, life 2.6; removed by walls; no shove | run3d.js:978-995 | PARTIAL | 1 | weaker, readable snack shots, T3 |
| CMB-5.12 | Every hostile shot is cleared with sparks at a boss kill, stage clear or big beat | | moves.js:95024; main.js:23489, 23518, 34632 | Boss down clears marks, hazards and shock rings, not snack / boss shots | run3d.js:2367-2376 | MISSING | 1 | clear eshots on boss down, T5 |
| CMB-5.13 | Explosion damage pooled per slot per frame: one hit per snack with a `times` count | | moves.js:95030-95075 | splashAt hits each snack at once; overlapping blasts give several numbers | run3d.js:815-822 | MISSING | 1 | pool blasts, T3 |
| CMB-5.14 | Lingering zones list capped at 260; each zone ticks every 0.45 s into an owed-damage pool flushed every 0.1 s | | moves.js:102053-102103 | Puddles / patches / trail segments tick per snack every 0.4-0.5 s; caps per weapon (24 segments, 6-8 patches, 3 walls) | run3d.js:1066, 1415, 1462-1476 | PARTIAL | 1 | owed accumulator, T3 |

## CMB.6 Hit resolution
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| CMB-6.01 | Uniform 3 u grid rebuilt each frame (typed arrays); query pads by the largest enemy radius, then an exact circle test | | study 2; enemies.js grid | 96 px (3 u) cells in a new object each frame; every query pads +64 px (2 u) and calls a closure per snack | run3d.js:671-691 | PARTIAL | 2 | typed grid + gather(), T2 |
| CMB-6.02 | Height check: the shot must be within 0.6 x height + r + 0.6 of the snack's middle | | moves.js:95232 | Flat XY test only (r + 7 px) | run3d.js:851-852 | MISSING | 1 | needed for flyers, T3 |
| CMB-6.03 | Budget: at most 160 snack hits per frame across all shots, starting from a rotating offset (+37) | | moves.js:94918, 95086-95092 | none | none | MISSING | 1 | hit budget, T3 |
| CMB-6.04 | Melee, beam and dash call groupHit per snack, then one flushGroup: one hit with a `times` count | ★ | moves.js:95586-95602, 102340, 102650 | Each snack in a swing / beam / blast is hit separately | run3d.js:1137-1147, 1382-1388 | MISSING | 2 | batch per cast, T3 |
| CMB-6.05 | Batched crits by binomial sample (exact up to 24, normal approx above); status chance 1-(1-p)^times | | moves.js:95469-95480, 95678-95690, 95795 | No batches; item chance per copy uses 1-(1-p)^n | items3d.js:26 | PARTIAL | 1 | with 6.04, T3 |
| CMB-6.06 | Above 600 hit calls in a frame, extra hits lump into a crowd group flushed later (10 ms time slice) | | moves.js:95603-95618 | none | none | MISSING | 0 | after 6.03, T3 |
| CMB-6.07 | SILENT TICKS: aura 30%, cone 60%, beam 40%, zones and pulls 50% show no number or particles | | moves.js:102222, 102296, 102349, 102102 | Every tick of every weapon asks for a number, a glow and a sound | run3d.js:598-605 | MISSING | 2 | silent ticks for salt, grease, puddles, beam, T3 |
| CMB-6.08 | Recursion guard: a hit inside a hit stops at depth 24 | | moves.js:95572-95575 | Ghost pepper chain 3 deep; microwave pops depth 2 + 2-5 pops a pulse | run3d.js:622-628, 1174, 1599 | MATCH | 0 | keep |
| CMB-6.09 | Orbit re-hit gate 0.5 s per snack per orb set (map cleared past 300) | | moves.js:102188-102196 | Per-weapon hitCd per snack (whisk 0.5, lasso 0.5, beam 0.22), cleared every 5 s | run3d.js:969-975, 1237-1241 | MATCH | 0 | keep |
| CMB-6.10 | VFX budgets: 8 landing bursts + 10 telegraphs per 0.15 s; 24 hit bursts + 16 status FX per frame, only if on screen | | moves.js:102041-102052, 95817; 96028-96035 | Glow capped at 1,400 sprites, 300 timed (oldest shifted out); muzzle flash once per weapon per 40 ms | fx3d.js:89-104; run3d.js:780 | PARTIAL | 1 | per-frame burst caps, T2 |
| CMB-6.11 | Boss immune phases: no damage, a grey "-" 25% of the time | | moves.js:95637 | Overtime / supersized boss cannot be hurt; no feedback mark | tuning.js:140-148 | PARTIAL | 0 | show "-" , T3 |

## CMB.7 Damage numbers
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| CMB-7.01 | One instanced glyph layer: atlas of 0-9 ! + - x k . and suffixes, heavy rounded font 54 px, 12 px dark outline, no depth test | | enemies.js:4450-4475 | 36 DOM divs, CSS weight 900 at 17 / 26 px; layout thrash 0.65-0.78 ms a frame | hud3d.js:32-33, 101-124; play3d.html:55-57 | PARTIAL | 2 | pixel-font glyph layer, T3 |
| CMB-7.02 | Cap 400; when full, small numbers drop and big ones push out the oldest | ★ | enemies.js:4451-4453, 4477-4481 | First free of 36 wins; when full every number is dropped, crits too (67-77% dropped in combat) | hud3d.js:115-118 | PARTIAL | 3 | evict small for big, then cap 200+, T3 |
| CMB-7.03 | One number per snack per batch (summed, no hit count shown) | | moves.js:95819, 95596-95601 | One number per hit call | run3d.js:602 | MISSING | 2 | with CMB-6.04, T3 |
| CMB-7.04 | Motion: +-0.4 jitter, rise 3.2 u/s damped e^-5t, life 0.85 s | | enemies.js:4489-4498, 4507 | +-0.28 u jitter, rise 1.4 u/s linear, life 0.6 (0.8 big) | hud3d.js:103, 119-121 | PARTIAL | 1 | damped rise, T3 |
| CMB-7.05 | Pop: 1.7x shrinking to 1x over the first 12% of life; fade over the last 30% | | enemies.js:4516-4518 | 1.7x (2.1x big) shrinking over the first 0.12 s; fade over the last 0.33 s | hud3d.js:108-111 | MATCH | 0 | keep |
| CMB-7.06 | Size by camera distance clamp(d x 0.08, 0.6, 2.4) | | enemies.js:4467 | Fixed screen size (CSS px) | hud3d.js:110 | MATCH | 0 | keep |
| CMB-7.07 | Styles: normal 0.52 white; super-effective orange; resisted grey; crit 0.75 gold "!"; mega-crit 1.0 pink "!!"; guard-capped slate | | moves.js:95818-95819; enemies.js:4698-4702 | Normal white; 40+ gold "!"; crit orange "!"; boss hits red | run3d.js:601-602 | PARTIAL | 1 | gold "!", pink "!!", T3 |
| CMB-7.08 | Burn / poison ticks show about 2.2 a second (orange / lilac); heals show green "+n"; k / M / B suffixes past 10,000 | | moves.js:96043; enemies.js:4435-4449, 4703 | No DOT numbers, no heal numbers, plain rounding | run3d.js:420-423 | MISSING | 1 | heal "+n" now, DOT with statuses, T3 |

## CMB.8 Hit feel
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| CMB-8.01 | Hit flash = 1, decaying 6/s (about 0.17 s), a warm red tint at 75%; white kept for deaths | ★ | moves.js:95761; enemies.js:13950 | Binary white x2.2 for 0.09 s | run3d.js:598, 3458, 3589 | PARTIAL | 2 | warm fading tint, T3 |
| CMB-8.02 | Squash 0.6 on every hit, decaying exp(-10t) | | moves.js:95761; enemies.js:13950 | Only the Resizer's target squashes (shrinkT 0.22) | run3d.js:857, 3599 | PARTIAL | 2 | a hit pop on every hit, T3 |
| CMB-8.03 | Particles: 60% of hits, 4 type-shaped (9 on a crit), at most 24 hit bursts a frame | | moves.js:95817 | A glow dot on every hit + a star 35% of the time (always on big); no per-frame cap | run3d.js:604-605 | PARTIAL | 1 | cap + flavour shapes, T3 |
| CMB-8.04 | Crit: gold flash + small ring; mega-crit: pink flash, two rings, a star burst, a "Mega crit!" popup, shake 0.05 | | moves.js:95817-95818 | Crit: orange star, bigger dot | run3d.js:604-605 | PARTIAL | 1 | gold / pink tiers, T3 |
| CMB-8.05 | Knockback: impulse = knock x stat x class x 4 along the hit, clamped to max(3, speed) x 2 x sqrt(stat) | ★ | moves.js:95775-95790 | 70 px/s x snack kb x a per-call magnitude, decaying 9/s (about 0.25 u of travel), no clamp | run3d.js:600, 3988-3989 | PARTIAL | 2 | about 0.8 u + clamp, T3 |
| CMB-8.06 | 0.6 s knock cooldown per snack, so nothing gets juggled | | moves.js:95778 | none: impulses stack (sprays shove far) | run3d.js:600 | MISSING | 2 | 0.6 s cooldown, T3 |
| CMB-8.07 | Class factors: normal 1, elite 0.6, big 0.2, boss / summoner 0.05 | | moves.js:95776 | Per-species kbMult; armored 0.12; bosses 0 | run3d.js:459, 600, 1768 | PARTIAL | 1 | ranked 0.8, elite 0.6, mini 0.2, T3 |
| CMB-8.08 | Knock per archetype: aura 0.3, cone 0.4, beam / barrage 0.5, shots 1.2, orbit / meteor 1.5, blasts x1.5, nova 2, strike 2.2, dash / wave 2.5, spin 3 | | moves.js:102224, 102294, 102349, 102188, 102604, 102651 | Per weapon: seeds 0.3, ketchup 0.8, salt / shots 1, fridge 1.6-2.6, skillet / moons 2.2, revive blast 600 px/s | run3d.js:1431, 1449, 923, 1209, 1145, 1646, 1499 | MATCH | 0 | keep |
| CMB-8.09 | Hit-stop only for big beats, as time x0.08 (boss kill 0.5 s, ultimate 0.32, totems 0.25, set pieces 0.06-0.12) | ★ | main.js:34058, 36081 | Saved for big beats too, but a full freeze: elite kill 0.08, mini 0.12, boss punish 0.13, near boss zone 0.06; slow-mo x0.3 for evolution 0.9 s and boss defeat 0.5 / 1.1 s | run3d.js:641, 655, 2057, 2079, 3259, 3264 | PARTIAL | 1 | freeze to x0.08 scale, T3 |
| CMB-8.10 | Trauma shake: add = s x 0.55 x (1 - d/40) x setting; cap 0.7, or 0.22 for adds under 0.15; offset trauma^2 x 0.3 on three sines; decay 2/s | ★ | main.js:34045-34060 | A timer, max-not-sum (good); white-noise offset +-0.25 x shake u; decays 1/s; no distance falloff, no small-shake cap | run3d.js:3445-3450 | PARTIAL | 2 | trauma model, T3 |
| CMB-8.11 | Shake values: spin 0.06, smite 0.07, beam 0.08 (charged 0.25), explosion 0.12, nova 0.18, meteor 0.35 | | moves.js:102551-102555, 102608 | zap 0.05 every cast, ketchup 0.08, espresso 0.08-0.2, strike 0.12, beam 0.15, pineapple 0.15 | run3d.js:1058, 1452, 1163, 1347, 1373, 1090 | MATCH | 0 | drop zap's per-cast shake, T3 |
| CMB-8.12 | Hit sound: 35 ms gap; a 70 ms square blip whose pitch reads effectiveness (520 / 360 / 220 Hz); crit adds a rising chirp; mega-crit a three-note chime | | study 3 (dom.js:476); moves.js:95819 | 50 ms gap, 4 variants, +-3% pitch, mix 0.75; no crit sound | sfx3d.js:128-133, 799, 887-892 | PARTIAL | 1 | crit chirp, T6 |
| CMB-8.13 | Shot sound gap 50 ms per type; kill pop 30 ms | | study 3 | Per-weapon gaps 0.08-2.0 s (WGAP), yours x1.45 over the snacks'; kill pops at most 8 a second | sfx3d.js:591-593, 857-866, 868-874 | MATCH | 0 | keep |
| CMB-8.14 | Muzzle flash at the cast point (1.4, 0.1 s) | | moves.js:102432 | Dot + star + ring in the shot's colour, once per weapon per 40 ms | run3d.js:780-787 | MATCH | 0 | keep |

## CMB.9 Statuses and reactions
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| CMB-9.01 | 13 statuses (burn, poison, paralysis, freeze, sleep, confusion, wet, curse, heal-block, charm, root, knock, stun); every move carries one (its own, or the type's at 12%) | ★ | moves.js:95389-95420, 95886-95935, 101727 | Weapon-bound effects only: slow (x0.5 speed), ice tint, zap flicker, heat stacks, shrink stacks | run3d.js:861, 1079, 1432, 1470, 798, 1595, 1617, 3951 | PARTIAL | 2 | 4-5 flavour statuses, T3 |
| CMB-9.02 | Burn: 3 s x duration, DPS 30% of the hit x status damage | | moves.js:95893 | none (GREASE is zone ticks; "burns" in its text only) | run3d.js:1060-1081 | MISSING | 1 | "toasty" DOT for spicy shots, T3 |
| CMB-9.03 | Poison: 5 s, stacks to 10, 12% x (0.6 + 0.2 x stacks) per second, blocks healing | | moves.js:95896, 96036-96045 | none | none | MISSING | 1 | "sour" stacking DOT, T3 |
| CMB-9.04 | Freeze builds CHILL stacks: 3 (1 if wet) = frozen 1.6 s x duration x CC factor; frozen takes x1.2 | | moves.js:95902-95904, 95697 | FREEZE RAY slows 2-3.8 s and tints; ICE CUBE 8% a 2 s slow; heat stacks to a POP is our stack-to-trigger | run3d.js:157, 1096-1097, 597, 1595-1613 | PARTIAL | 1 | chill to a real freeze, T3 |
| CMB-9.05 | Paralysis random 0.4 s stuns; stun 0.5 s with 1.5 s immunity after | | moves.js:95899, 95929 | Zap flicker + jitter is visual only | run3d.js:798, 3594-3597 | PARTIAL | 1 | a short zap stun, T3 |
| CMB-9.06 | Vulnerabilities: sleep x1.8 (a hit wakes it), curse +25%, frozen x1.2 | | moves.js:95697, 95712-95718 | Danny's 3-stack SHRINK: +20% from everything; boss DIZZY x1.5 | run3d.js:592-593, 1617-1622 | PARTIAL | 1 | keep shrink; frozen bonus, T3 |
| CMB-9.07 | Confusion: bumps a neighbour for 2x its own damage (max 10 a frame); charm; root 2 s | | moves.js:95908, 96056-96064 | Seeds "root" = 0.7 s slow; vortex pull | run3d.js:1432, 1106 | PARTIAL | 1 | later, PB3 |
| CMB-9.08 | Crowd control on bosses x0.35, on big snacks x0.6 | | moves.js:95860-95863 | Boss slow is 0.6 speed (not 0.5); vortex and shrink skip bosses and minis | run3d.js:1107, 1618, 1795 | PARTIAL | 0 | one CC factor table, T3 |
| CMB-9.09 | Status chance = move chance x the statusChance stat; items' procs also scale with it | | moves.js:95795-95797, 95832 | Weapon effects land on every hit (100%); only ICE CUBE rolls | run3d.js:597, 861 | PARTIAL | 1 | chances for flavour statuses, T3 |
| CMB-9.10 | Seven named reactions with popups (0.25 s per kind): wet+electric x1.5 arcs to 12 wet within 9; burn+water x1.4; burn+grass x1.3 spreads; frozen+heavy "Shatter" x2.6 splash; poison+fire x1.4+; para+psychic x1.6; charm+dragon x2 | ★ | moves.js:95940-96027 | No named reactions; the microwave heat-POP chain is reaction-like | run3d.js:1595-1613 | PARTIAL | 2 | 4-6 kid-safe combos ("Brain freeze!", "Sizzle!"), T3 |
| CMB-9.11 | Status looks: burn flames, poison bubbles, paralysis sparks, wet drips, sleep pixel Z, charm hearts; capped 16 a frame, on screen only | | moves.js:96036-96060, 96028 | Ice tint, zap flicker, cooking tint (hotter each pulse) | run3d.js:3589-3598 | PARTIAL | 1 | with each new status, T3 |

## CMB.10 Passives (vitamins)
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| CMB-10.01 | Vitamins level 1-10 (12 with an item) | | study 4; rules.js:5302 | Passives level to 5 (duplicator 2) | tuning.js:173-200; weapons.js:640 | PARTIAL | 0 | keep 5 (VS rule) |
| CMB-10.02 | Each level's amount x the card's rarity factor | | rules.js:5545-5554 (`zt`) | Fixed amount per level; rarity adds an unrelated bonus | tuning.js:174-192; run3d.js:349-359 | PARTIAL | 1 | rarity scales it, T4 |
| CMB-10.03 | Offence values: Protein / Calcium +10% dmg, Ether +8% attack speed, Stardust +10% area, Elixir +10% duration, X Speed +12% shot speed, Dire Hit +5% crit, X Attack +15% status | | rules.js:5302-5440 | BATTERY +10% dmg, FAN -8% cooldown, SERVO +10% area, SLOW COOKER +10% duration, LENS +10% shot speed; no crit / status passive | tuning.js:174-185 | MATCH | 0 | add a crit passive, T4 |
| CMB-10.04 | Defence values: Iron +5 armour, Zinc +12 regenerating shield, HP Up +18, Super Potion +0.7 regen, X Defense +3.5% evasion, Max Potion +2% lifesteal | | rules.js:5320-5470 | COAT -1 damage a level, LEFTOVERS x1.2 max HP a level; no shield, evasion or lifesteal passive; SOUP is 2D only | tuning.js:186-195; run3d.js:201 | PARTIAL | 1 | shield or lifesteal option, T4 |
| CMB-10.05 | PP Up +0.5 projectile a level (one shot every 2 levels, up to +5) | | rules.js:5346-5354 | DUPLICATOR +1 a level, max 2; BOUNCY BALL item +1 | weapons.js:640; items3d.js:47 | PARTIAL | 1 | half-step accumulator, T4 |
| CMB-10.06 | Cursed incense: +12% difficulty a level for +6% XP and gold | | rules.js:5455-5468 | TOUGH CROWD is a shop rank (+10% curse), not a card | data.js:88-89 | PARTIAL | 0 | keep |
| CMB-10.07 | Thorns vitamin: +10, hits all around you, poisons, also fires on a dodge | | rules.js:5480-5487; dexmoves.js:2789 | PINEAPPLE GUARD weapon (8 spikes when you are hurt) + CACTUS item (20 per copy on a bump, 0.5 s per snack) | run3d.js:154, 1083-1092, 4004 | MATCH | 0 | keep |
| CMB-10.08 | Oddities: Loaded Dice (a random other vitamin x1.5 a level); Enigma Berry overheal as gold HP | | rules.js:5488-5528 | none | none | MISSING | 0 | optional, PB3 |

## CMB.11 Held items
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| CMB-11.01 | About 147 items + 18 type boosters in 5 rarities | | rules.js:4048-5288 | 21 items in 4 rarities (common 60 / rare 28 / epic 10 / legendary 2, luck x1.5 on the rare side) | items3d.js:11-56; tuning.js:300; DECISIONS B5 | PARTIAL | 1 | grow to ~40, PB3 |
| CMB-11.02 | Copies stack, each item with its own `max` (default 10, many 1-5) | | rules.js:4048-5288 (`max`) | Copies stack without a cap, except PROPELLER HAT (2) | items3d.js:53, 66 | PARTIAL | 1 | per-item max, PB3 |
| CMB-11.03 | Items are data: mods [{stat, add or mul}] through the stat combine | | rules.js:4050-4110; boss.js:270 | `apply()` functions that multiply hero and live stats (hotsauce 1.07 per copy, compounding) | items3d.js:19-24, 38-52 | PARTIAL | 1 | data mods, T4 |
| CMB-11.04 | Conditional damage inside the hit: Binding Band x1.2 vs crowd-controlled; Metronome +2%/s unhit to +40%; Lagging Tail slow moves hit harder; Zoom Lens far +4%; Razor Claw close crits; healthy-target and status-target bonuses | ★ | moves.js:95650-95668, 95686-95689 | none: items change flat stats or roll a proc | items3d.js:28-56 | MISSING | 2 | 4-5 kid-clear conditionals, PB3 |
| CMB-11.05 | On-hit procs scaled by status chance: Flame Orb 5% burn, Toxic Orb / Snowball 6%; Thunder Stone: a crit sparks a chain (0.2 s gap) | | moves.js:95828-95848 | ICE CUBE 8% a 2 s slow per copy | run3d.js:597 | PARTIAL | 1 | with statuses, T3 |
| CMB-11.06 | Executes and big procs: Razor Fang finishes non-bosses under 4% + 4% HP a copy; Stick 3% a copy for x8 "Bonk!" | | moves.js:95693, 95749-95760 | FORTUNE COOKIE / GOLDEN SPATULA add crit chance only | items3d.js:41, 51 | MISSING | 1 | a "Bonk!" style proc, PB3 |
| CMB-11.07 | On-kill: Destiny Knot sends overflow damage to the nearest within 8 (2 hops) | | rules.js:5258-5264; moves.js:95762 | GHOST PEPPER 12% a pop explodes (2 u, 25 x dmg, chain 3 deep); GOLD TOOTH coin; BANDAGE heal | run3d.js:620-628 | MATCH | 0 | keep |
| CMB-11.08 | Defensive procs: Guard Spec blocks a hit every 14 s; Dome Fossil every 10 s; Bright Powder speed + crit after a dodge | | dexmoves.js:2790-2800 | CLOCKWORK HEART revive; CACTUS thorns | items3d.js:53; run3d.js:433-441 | PARTIAL | 1 | a bubble-block item, PB3 |
| CMB-11.09 | Damage credited per source: per move (damageDone), per item, ultimate, allies | | moves.js:95762-95768 | none; results show time, level, KOs, gold | run3d.js:2851-2853 | MISSING | 1 | per-weapon damage on results, T6 |

## CMB.12 Fusions vs our evolutions
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| CMB-12.01 | FUSION: two moves both at level 8 fuse at a map structure (Bill's Machine) into one slot | ★ | machine.js:340-500; study 4 | EVOLUTION: a level 8 weapon + its partner passive evolves when an evolution chest opens (golden snacks from 5:00 of the 15:00 clock, boss chests) | run3d.js:1581-1592, 1670-1681; tuning.js:29 | DIFFERENT | 1 | keep (B4); lab fusion later, PB3 |
| CMB-12.02 | The fusion inherits both parents' upgrades (adds summed, cooldowns multiplied) | | machine.js:340-354 | The recipe overwrites fields with set values, then damage x1.5 (EVO_MASTERY) | evolutions.js:7-80; run3d.js:1673-1676; tuning.js:385 | DIFFERENT | 0 | keep (B4) |
| CMB-12.03 | Two slots become one, freeing a slot | | machine.js (fusion slot) | The evolved weapon keeps its slot; the passive stays too | run3d.js:1675 | DIFFERENT | 1 | consider with fusion, PB3 |
| CMB-12.04 | Fusions level on, star 1-5 (6 with TM Case); the level curve counts level + 7 | | moves.js:101941, 102019 | An evolved weapon has no further levels | run3d.js:282 | MISSING | 1 | evo stars, PB3 |
| CMB-12.05 | About 213 signature fusions (the species' own always offered) + generic type / reaction fusions | | machine.js (789 `fu-` refs) | 23 recipes, one per weapon (+2 3D-only: COMET BARRAGE, POPCORN OVEN) | evolutions.js:7; run3d.js:188-191 | PARTIAL | 1 | keep 1:1; add a few cross-weapon combos, PB3 |
| CMB-12.06 | Echo: up to 2 recasts 0.3 s apart at 70% | | machine.js:388-401 | none | none | MISSING | 0 | evo flourish, PB3 |
| CMB-12.07 | Each fusion has an expected hit count (`hits` 4.2-5) used to balance its damage | | machine.js:493-2030 | A one-off DPS audit of every weapon (v0.99.58) | DECISIONS F19 | PARTIAL | 0 | script the audit, T4 |
| CMB-12.08 | UI: "Fusion star a to b (max 5)"; the pause screen lists what each fusion still needs | | study 4 | Toasts "MAXED! ADD X TO EVOLVE IT", card hint "(evolves X)", the EVOLVED moment (slow-mo, 5 rainbow rings, beam, banner) | run3d.js:290-294, 341, 1715-1726 | MATCH | 0 | keep |

## CMB.13 Stats, combine rules, caps, damage pipeline
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| CMB-13.01 | About 45 stats (incl. crit damage, mega crit, evasion, lifesteal, thorns, knockback, status chance / damage, elite damage, bounces, healing, overheal) | | boss.js:169-216, 218-270 | About 16: dmg, cd, speed, area, shot speed, duration, pickup, HP, armour, regen, extra shots, luck, growth, greed, curse, crit chance | run3d.js:255-271 | PARTIAL | 1 | add crit dmg, elite dmg, knockback, T4 |
| CMB-13.02 | Base values: HP 70 + 45 r (about 115) x growth; regen 0.25+; armour about 9; evasion about 4%; crit 5%; crit damage x1.75 | | boss.js:218-265 | HP 100, regen 0, armour 0, crit 0%, crit x2 | config.js:114; run3d.js:595-596 | PARTIAL | 1 | 5% base crit, T4 |
| CMB-13.03 | THE COMBINE RULE: all flat adds first; per layer, penalties multiply on their own and bonuses sum into x(1 + sum); layers multiply | ★ | boss.js:270-279 (`pt`) | Passives add within (1 + 0.1 lv); items, boosts and hero growth multiply per copy (compounding); shop ranks multiply | tuning.js:175; items3d.js:19-22; run3d.js:3084 | PARTIAL | 2 | the rule, T4 |
| CMB-13.04 | Floors: move cooldown 0.12 s, attack speed 0.3 | | moves.js:102024, 102154; boss.js:281 | No floor (fan -40%, mugs 0.95 per copy, boosts -6% each) | run3d.js:904, 1021 | MISSING | 1 | floor 0.12 s, T4 |
| CMB-13.05 | SAFETY VALVE: visual radius min(3.4, 1.25 x area^0.9); area past the cap becomes damage x(excess/3.4)^0.7; cooldown under 0.3 s becomes damage x0.3/max(0.12, cd) | ★ | moves.js:102024-102040; machine.js:428 | none: area and rate scale visuals without limit | run3d.js:919, 1068, 1135 | MISSING | 1 | valve on area + cd, T4 |
| CMB-13.06 | Crit over 100% spills into mega-crit (cap 100%); a mega deals critDamage x (1 + 0.5 x (critDamage - 1)) = x2.41 | | boss.js:281; moves.js:95678-95684 | Crit doubles; no overflow tier | run3d.js:595-596 | MISSING | 1 | "super crit" pink, T4 |
| CMB-13.07 | Armour as reduction armour / (armour + 45); evasion up to 60%, a dodge shows "-" with 0.25 s iframes | | boss.js:283-284; dexmoves.js:2787-2789 | Armour subtracts flat (min 1 damage); no evasion | run3d.js:427 | PARTIAL | 2 | armour as %, T4 |
| CMB-13.08 | Damage pipeline: base x damage x phys/special x run, x STAB 1.25, x type booster, x effectiveness (x superEffective), x weather, x item / ability conditionals, x eliteDamage, crit roll, x status vulnerability, x reactions, minus shield, guard cap | | moves.js:95628-95760 | weapon dmg x dmgMult x mastery, then x1.5 boss dizzy, x1.2 fully shrunk, x2 crit | run3d.js:886, 590-598 | PARTIAL | 2 | grow the pipeline in this order, T4 |
| CMB-13.09 | Type effectiveness from the real chart (super-effective / resisted numbers, "It's super effective!" 25% popups) | | moves.js:95644-95650, 95819 | none; the plan's stand-in is snack flavours | none | MISSING | 1 | flavours, PB3 |
| CMB-13.10 | STAB: x1.25 when the move matches your type (x1.5625 with Adaptability) | | moves.js:95644 | Signature weapon per hero (only their hero sees it) + hero growth (Danny +10% dmg every 10 levels) | run3d.js:200, 327; tuning.js:397-398; DECISIONS H9 | PARTIAL | 0 | keep |
| CMB-13.11 | eliteDamage stat vs elites, minis and bosses; a boss "exhaust" factor | | moves.js:95653, 95695 | none (only the dizzy x1.5 window) | run3d.js:592 | MISSING | 1 | elite damage stat, T4 |
| CMB-13.12 | DPS METER: per-second damage over 120 s, the 85th percentile; guardians / totems / summoners get HP = your DPS x 25-35 / 10-14 / 6-8 s (max 4x), and a damage-rate guard banked 3 s | | moves.js:95367-95392; boss.js:22784-22802 | Fixed boss HP formulas; a 200 cap per strike / bomb hit on bosses; Kings measured 77-1,460 s | run3d.js:1339, 1500; PB_CRITIQUE | PARTIAL | 2 | size King fights to DPS, T5 |
| CMB-13.13 | Lifesteal (whole rolls, each heals 1 + 0.5% max HP) and drain, through a leech budget | | moves.js:95806-95812; dexmoves.js:2772-2775 | BANDAGE 15% a pop heals 2; ENERGY BAR regen | items3d.js:36, 43; run3d.js:621 | PARTIAL | 1 | small lifesteal item, PB3 |
| CMB-13.14 | Damage taken: evasion, type clamp 0.5-1.6, armour %, per-hit floor / ceiling as a share of max HP, overheal, shield, iframes 0.45 | | dexmoves.js:2785-2830 | Armour flat, iframes 0.6; boss punishes sized to about a third of a fresh hero (F18) | run3d.js:424-432, 2045-2061; config.js:114 | PARTIAL | 1 | ceiling per hit, T4 |

## CMB.14 The shot look
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| CMB-14.01 | A player shot = an additive halo 1.9x at 55% + a core (a soft blob 0.8x, or the type shape at 1x spinning 3 rad/s, 14 with Spin) | ★ | moves.js:95317 | A chunky 3D model x1.3 + a white hot core glow 0.75 u at 0.7 + a coloured trail; a ring halo only on candy / cutter | run3d.js:3658-3673; DECISIONS A7 | PARTIAL | 1 | coloured 1.9x halo, T3 |
| CMB-14.02 | Shape from type: flame, drop, leaf, bolt, flake, rock, heart, bubble, skull, swirl, star | | moves.js:95329-95366 | Shape from weapon: cyan ray ball, gold pellet, pink candy with rings, cutter, sprinkle, ice gem, spike, coffee bean | models3d.js:958-960, 1362-1370 | MATCH | 0 | keep (A7) |
| CMB-14.03 | A runtime sprite atlas, 8 x 44 cells of 64 px, white shapes tinted per instance, plus pixel variants | | study 2 (enemies.js:3624) | A 4-cell glow atlas (dot, ring, star, pillar) | fx3d.js:11-40 | PARTIAL | 1 | flavour shapes (candy, sprinkle, flame, flake, bubble), T3 |
| CMB-14.04 | Two instanced quad sets (alpha-dithered normal + additive glow), 3 vec4 per instance | | moves.js:95304-95320; enemies.js:4707 | Babylon SpriteManager, 1,400 sprites, ADD; shot models via thin instances | fx3d.js:43-50; models3d.js:157 | PARTIAL | 1 | one thin-instanced quad set, T2 |
| CMB-14.05 | Fade-out: alpha = min(1, life x 4), the last 0.25 s | | moves.js:95314 | Shots vanish at life 0 | run3d.js:846-847 | MISSING | 1 | fade, T3 |
| CMB-14.06 | Visual size capped at 7 u | | moves.js:95313, 95328 | none (largest is espresso 2.2 x 1.3) | run3d.js:1161 | MISSING | 0 | with the valve, T4 |
| CMB-14.07 | Past 120 alive, your shots fade by sqrt(120/n), floor 0.2 | | moves.js:95306-95308 | none (5-27 alive today) | none | MISSING | 0 | when volume rises, T3 |
| CMB-14.08 | HOSTILE LOOK: every enemy shot the same: dark core, red halo 1.5x at 45%, pale pink centre | ★ | moves.js:95317, 95325-95327 | Snack shots are a yellow blob with a gold trail (our pellets, drone and turret shots are gold too); boss shots white tinted per boss | run3d.js:3633-3637; models3d.js:1242-1243 | PARTIAL | 2 | one red hostile look, T3 |
| CMB-14.09 | Trails: one fading particle a frame (prob min(1, dt x 36)), thinned by 48 / your shot count | | moves.js:95166-95169 | 4-6 trail glows re-added every frame per shot at fixed spacing (30 shots = about 200 sprites) | run3d.js:3666-3672 | PARTIAL | 1 | drop-and-fade trail, T3 |
| CMB-14.10 | No speed stretch; shapes spin | | moves.js:95141 | Pointy shots fly nose-first, the cutter spins flat, candies tumble | run3d.js:3661-3665 | MATCH | 0 | keep |

## CMB.15 Readability settings
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| CMB-15.01 | Settings for effect opacity, own-effect opacity, hide my attacks, glow, reduce flashes, effect amount, damage numbers on / off, float text, shake on / off | | main.js:33736, 34048; buildplan.js:12239-12337 | SETTINGS has music, sounds and track (quality elsewhere); none of these | front3d.js:346-400 | MISSING | 1 | shake + numbers + flashes toggles, T6 |

## Ours only
| ID | What we have | Evidence | Keep / note |
|---|---|---|---|
| CMB-O1 | Every weapon is bespoke in code and look (23 weapons, 23 evolutions), and the suite fires every one and every evolution | run3d.js:93-185, 1023-1435; tests/snack3d_acceptance.js | Keep; an ARCH layer should sit under these, not replace them |
| CMB-O2 | Hero signature weapons and hero abilities: SHRINK RAY stacks (+20% taken at 3), CAPTAIN'S RALLY, ORBITING MOON | run3d.js:194-200, 1617-1650; DECISIONS F19, H9 | Keep |
| CMB-O3 | MICROWAVE heat stacks that POP and chain, with a pop budget per pulse (2 / 3 / 5) and a depth cap | run3d.js:1167-1183, 1595-1613 | Keep; a model for kid-safe "reactions" |
| CMB-O4 | RESCUE STRIKE aims at the densest crowd (24 samples), shows target decals, a jet strafes in 0.08 s beats | run3d.js:1300-1352 | Keep |
| CMB-O5 | TOASTER ZAP travels one hop at a time (0.14 s) drawn as real forked lightning | run3d.js:793-805, 3467-3494 | Keep (Mark's ask) |
| CMB-O6 | Charge-while-still ESPRESSO sniper, FRIDGE barrier walls, PINEAPPLE spikes when hurt, POCKET SENTRY turrets, GIZMOTRON companions: archetypes PB lacks | run3d.js:1150-1166, 1185-1232, 1243-1275 | Keep |
| CMB-O7 | The EVOLVED moment (0.9 s slow-mo, 5 rainbow rings, a beam, a banner) after the chest slot machine | run3d.js:1715-1726; DECISIONS F8 | Keep |
| CMB-O8 | Chunky 3D shot models that fly nose-first or tumble (A7) | run3d.js:3658-3665 | Keep; add the halo around them |
| CMB-O9 | A levelled weapon fires at once (FIRE_ON_LEVEL) | tuning.js:276; run3d.js:287 | Keep |
| CMB-O10 | Simply worded power lines, suite-checked (46 characters, no jargon) | tuning.js:252-270; DECISIONS F9 | Keep |
| CMB-O11 | Weapon voice gaps per key turn every-frame calls into a rhythm; your weapons x1.45 over the snacks' | sfx3d.js:590-593, 857-866 | Keep |
| CMB-O12 | Per-weapon knock magnitudes already exist (seeds 0.3 to skillet 2.2) | run3d.js:1145, 1431, 1449 | Keep; add the cooldown and clamp |
| CMB-O13 | Every gameplay knob in tuning.js with its reference value beside it | tuning.js:1-16, 223-250 | Keep; add PB values beside new knobs |

## Summary
- Counts by status (157 markers): MATCH 33, PARTIAL 83, DIFFERENT 4, MISSING 35, N/A 2. Plus 13 ours-only.
- The ★ core essentials (18) and their status (none is a full MATCH; 14 PARTIAL, 3 MISSING, 1 DIFFERENT by decision):
  - CMB-1.01 archetype layer: PARTIAL
  - CMB-3.02 fire only in range: PARTIAL
  - CMB-4.02 +8% plus rolled upgrades per level: PARTIAL
  - CMB-5.01 typed shot pool: PARTIAL
  - CMB-6.04 grouped hits per cast: MISSING
  - CMB-7.02 number cap where big evicts small: PARTIAL (gap 3)
  - CMB-8.01 fading warm hit flash: PARTIAL
  - CMB-8.05 knockback with clamp: PARTIAL
  - CMB-8.09 hit-stop only for big beats: PARTIAL (right use, wrong method)
  - CMB-8.10 trauma shake: PARTIAL
  - CMB-9.01 statuses on every attack: PARTIAL
  - CMB-9.10 named reactions: PARTIAL
  - CMB-11.04 conditional items: MISSING
  - CMB-12.01 fusion at a machine: DIFFERENT (B4)
  - CMB-13.03 the combine rule: PARTIAL
  - CMB-13.05 area / cooldown safety valve: MISSING
  - CMB-14.01 halo plus core shots: PARTIAL
  - CMB-14.08 one hostile shot look: PARTIAL
- Top 10 gaps, by impact on feel:
  1. CMB-7.02 / 7.03 / 6.04: numbers drop 67-77% in a fight and are not batched per snack; crits vanish with the rest.
  2. CMB-8.05 / 8.06: knockback is a quarter unit, stacks with no cooldown, so hits do not land and sprays shove.
  3. CMB-8.01 / 8.02: a 0.09 s white blink with no squash; hits read weak.
  4. CMB-3.02: 10 of 23 weapons fire into empty air.
  5. CMB-14.08: snack shots are gold like ours; danger does not read at a glance.
  6. CMB-6.07: no silent ticks; aura and zone weapons flood numbers, glows and sound.
  7. CMB-8.10: white-noise shake with no small cap; zap shakes every cast.
  8. CMB-9.01 / 9.10: no statuses or combos, so "which two weapons?" is not a choice.
  9. CMB-13.03 / 13.04 / 13.05: stats compound with no floor or valve, the root of "too easy" late.
  10. CMB-4.02 / 4.04: fixed level steps, and rarity adds an unrelated bonus instead of growing the card.
- Our 5 biggest strengths here:
  1. 23 bespoke weapons and 23 evolutions, each with its own look and behaviour, all tested.
  2. Hero signature weapons and abilities (shrink stacks, rally, moons).
  3. The microwave heat-POP chain and the hop-by-hop zap: reactions and readable chains of our own.
  4. Set-piece weapons PB lacks: densest-crowd jet strike, charge sniper, walls, turrets, companions.
  5. Big-beat discipline already in place: hit-stop and slow-mo kept for elites, minibosses, punishes, evolutions and boss defeats.
