# Run structure, bosses, minibosses, events and difficulty: PokéBonk vs Portion Control
Scope: a classic PokéBonk run from spawn to results (zones, clock, director script, boss wake, generic boss AI,
per-boss mechs, legendary kits, minibosses, telegraphs, interactable effects, events, rifts, tiers, medals,
rewards, other modes) against Main Street 3D. Read: pbsrc `boss.js` (director 22125-22780, sizing 22773-22802,
generic AI 22803-23440, legendary base 592-860), `main.js` (minibosses 12746-13060, events 13202-13420, coach
19150-19530, seals 33042-33140, buildStage 33873, spawnBoss / onBossKilled 34572-34700, transition 34781, swarm
collapse 35879, wakeBoss 35896, zone card 42326), `rules.js` (tiers 8741, medals 8320-8348, collapse / swarm
8945-8980), `buildplan.js` (populate 7951, altar tiers 7694, effects 8597-8800), `riftaffix.js`; ours: `run3d.js`,
`tuning.js`, `hud3d.js`, `front3d.js`, `DECISIONS.md`, measurements in `pokebonk_critique/progression_runs.md`.
Confidence: high where a line is cited; distances: PB metres vs our px (32 px = 1 unit, about 1 m). One correction
to the earlier study: a legendary's ULTIMATE fires 2 s into phase 3, then every 14 s (boss.js:1047, :1055), not on
a 9-16 s timer.

## Sub-areas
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

## RUN-1 Run flow and zones
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-1.01 | A classic run = 3 zones of ONE map, each rebuilt with seed + stage x 7919, then the final boss | ★ | main.js:33875, :34781 | Tier 1 = one 7:00 stage; Tier 2 / 3 replay 2 / 3 stages with a fresh deal | run3d.js:2625-2646; tuning.js:305 | PARTIAL | 2 | 3 zones per stage (Decision 6), T5 |
| RUN-1.02 | Run length (zones) is fixed; difficulty tier is a separate table | | rules.js:8741 | A tier IS the stage count (1 / 2 / 3) | tuning.js:344-348 | DIFFERENT (B7) | 2 | revisit B7 with Decision 6, T5 |
| RUN-1.03 | Some maps add a 4th hand-built sanctuary arena; after zone 3 you pick "Sanctuary" or "straight to Overtime" | | main.js:34578, :34693 | Every stage has a KING arena (Main Street lot, jungle pyramid top); no path choice | mainstreet3d.js:57; jungle3d.js:84 | PARTIAL | 1 | keep arenas; path choice PB6 |
| RUN-1.04 | Arrival: fade in at the map spawn, a 3.3 s non-blocking card "Map · Zone n/3", a zone title, the tier line | | main.js:33873, :42326-42335 | The DROP-IN: 3.4 s cinematic, stage name slam, meteor landing, GO!; clock waits | run3d.js:2655-2660 | MATCH | 0 | keep (F2) |
| RUN-1.05 | Each zone has its own time of day: morning, golden afternoon, twilight with stars | ★ | rules.js:2030-2075; main.js:33880 | Always the same daylight; only a per-stage sky colour | run3d.js:66-87, :489 | MISSING | 2 | morning / noon / golden list per stage (A3 holds), T5 |
| RUN-1.06 | The enemy pool grows up per zone: basic forms, then first evolutions, then evolved only | | boss.js:22288-22300 | ARMED / SPICY ranks by stage time, 0.08 earlier per later stage | tuning.js:332-339; run3d.js:2787 | PARTIAL | 1 | drive RANKS3D by zone, T5 |
| RUN-1.07 | Zone multipliers: HP base 1 / 5.5 / 13 / 20, damage 1 / 2 / 3.1 / 3.4, spawn credits +35% and cap +60% per zone, speed +6% per zone | | rules.js:8735, :8762; boss.js:22560-22562 | Later stage: +50% snack and boss HP, +40% crowd, shorter (420 / 380 / 340 s) | tuning.js:306, :320-321 | PARTIAL | 1 | one ZONES3D table, T5 |
| RUN-1.08 | Zone change: fade out, dispose, rebuild, fade in; a failed build retries once, else the run ends and saves | | main.js:34781-34805 | Warp vortex 0.5 s, fade, `nextStage`, drop-in again | run3d.js:2996-3009 | MATCH | 0 | keep |
| RUN-1.09 | The next-zone portal opens where the guardian died (pulled in from the edge) | | main.js:34653; buildplan.js:8256 | Boss portal opens at 57% of the stage on the farthest edge spot; after the KING, a portal at the arena | run3d.js:2959-2973, :2618 | DIFFERENT (B8) | 1 | zone portal at the death spot, T5 |
| RUN-1.10 | 4 s after the kill a toast counts chests left (marked on the map); the portal asks again if free chests are unopened | | main.js:34644-34652, :34693-34703 | None: chests left behind are lost silently | none | MISSING | 1 | count toast + "PRESS AGAIN", T5 |
| RUN-1.11 | You enter the portal with the interact key | | buildplan.js:8720 | Stand 2 s in the 60 px ring (a % readout) | run3d.js:2974-2985; tuning.js:354 | DIFFERENT (kid-friendly, no button) | 0 | keep |
| RUN-1.12 | A run checkpoint is saved after each boss (resume later) | | main.js:34636 | None; a reload loses the run | none | MISSING | 1 | PB6 |
| RUN-1.13 | Win = walk into the last portal after the legendary | | main.js:34640 | KING down, staged defeat, YOU WON! after 3 s | run3d.js:2396, :3071 | DIFFERENT (auto win) | 0 | keep |
| RUN-1.14 | Overtime AFTER the legendary: opt in at the relit shrine, 30 s rounds up to 24, reward x1.25 to x4 (+0.1 a kept seal), cash out at the portal | | rules.js:8971-8980; main.js:34666 | OVERTIME = the final swarm after the clock: +5 gold per 5 s until you fall; none after the KING | tuning.js:140-149; run3d.js:2427-2429 | PARTIAL | 1 | a King overtime later, PB6 |

## RUN-2 The clock
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-2.01 | A 10:00 countdown per zone | ★ | main.js:33571 | 7:00 per stage (then 6:20, 5:40), the HUD counts UP | tuning.js:291, :306; hud3d.js:76 | DIFFERENT (B1) | 1 | show time LEFT, T6 |
| RUN-2.02 | Head start: zones 2 / 3 behave as if 75 / 150 s had passed, eased in over 20 s | | rules.js:8733; boss.js:22382-22386 | Each stage restarts the WAVES at minute 0 and the 30% gentle start again | run3d.js:2629, :2432 | MISSING | 2 | `HEAD: [0, 0.12, 0.25]`, T5 |
| RUN-2.03 | FINAL SWARM at 0:00: banner, spawn credits x6, elite packs of 6 (2/s chance), HP x6^min, damage x2.5^min, speed +8%/min to x1.6, spawns 16-24 m | ★ | boss.js:22563-22568, :22768; rules.js:8962-8968 | FINAL SWARM: HP x1.3 x 4^min, damage x2^min, speed x1.2, crowd +2.5/s from 40, cap 400 then 300 | run3d.js:565-569, :2436-2441; tuning.js:324 | MATCH | 0 | keep; retune in T5 |
| RUN-2.04 | The swarm is a soft timer: the guardian can still be woken | | main.js:35896 | The boss portal stays open in the swarm | run3d.js:2821 | MATCH | 0 | keep |
| RUN-2.05 | COLLAPSE after 8 min of swarm (10 in zone 3): drain 0.15% max HP/s x2.4 per minute, healing cut to 50% over 240 s | | rules.js:8945-8960; main.js:35879-35895 | None; the swarm just gets tougher until you fall | none | MISSING | 1 | low priority, T5 |
| RUN-2.06 | Coach card at 140 s: "each zone lasts 10 minutes, then the final swarm" | | main.js:19397-19404 | None | none | MISSING | 1 | T6 coach |
| RUN-2.07 | Coach "go wake the guardian" at level 9 or 330 s | | main.js:19453-19460 | Banner when the portal opens: FOLLOW THE ARROW | run3d.js:2970 | PARTIAL | 1 | T6 coach |
| RUN-2.08 | Coach "swarm in about a minute" at 520 s | | main.js:19439-19446 | None | none | MISSING | 1 | toast at stageLen - 60, T5 |
| RUN-2.09 | A goal-driven coach for new players: cards with goals (move, beat 5, reach Lv2, open a chest, cast the Ultimate), each once | | main.js:19150-19530 | One-off toasts (JUMP PAD, DIZZY) and boss subtitles | run3d.js:1820, :3401 | PARTIAL | 2 | a first-run goal coach, T6 |

## RUN-3 The zone script (director timeline)
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-3.01 | A per-zone timeline built at zone start and fired by zone time; Endless uses repeating beats with intervals | ★ | boss.js:22216-22285, :22131-22165 | STAGE3D.SCRIPT (fractions: mini, swarm, swarm, mini) + the EVENTS list on the 2.14x clock | tuning.js:100-121, :308-312; run3d.js:2466-2479 | PARTIAL | 1 | one ZONE_SCRIPT3D list, T5 |
| RUN-3.02 | A new enemy card every 48-72 s (1:00 to 9:36), 3 at the start; newest weight 1.4, older x0.85 | | boss.js:22216, :22343-22374 | A new ROLE about every stage-minute (60 / 120 / 150 / 200 / 240 / 270 clock s) plus WAVES weights per minute | run3d.js:512-525; tuning.js:76-92 | MATCH | 0 | keep |
| RUN-3.03 | Every 3rd card is a map resident; late types after 240 s at 40% | | boss.js:22343-22349 | Sections lean the mix (woods fliers, plazas fizz, ponds splitters) | run3d.js:513-530 | PARTIAL | 0 | keep (own method) |
| RUN-3.04 | A special-role card at 165 s (zone 1) or 100 + 330 s | | boss.js:22220-22228 | Roles join at fixed clock times (fizz 120, slinger 240) | run3d.js:519-523 | MATCH | 0 | keep |
| RUN-3.05 | ALPHA, a giant furious evolved form, at 150, 330, 480 s; red banner | | boss.js:22230-22240, :22598-22610 | Golden snacks (crowned elites with chests) about 14 a stage | tuning.js:100-121; run3d.js:2806-2809 | PARTIAL | 1 | a giant ALPHA beat, T5 |
| RUN-3.06 | Hordes: SWARM ring of 46 + 12 x zone at 26 m (HP x0.6) at 235 / 200 and 390 s; STAMPEDE line of 34 + 8 x zone (HP x0.8, damage x1.3) at 520 s | ★ | boss.js:22245-22250, :22616-22660 | 'ring' events of 12-30 ("SURROUNDED!") and 21 s SWARM events (5/s, normal spawns stop) | tuning.js:101-120, :313-314; run3d.js:2442-2451, :2810 | PARTIAL | 1 | add the stampede line, T5 |
| RUN-3.07 | RIVER / flock: 20 pulses of 3 fliers across your path over 5 s (HP x0.5) | | boss.js:22690-22720 | None | none | MISSING | 1 | T5 |
| RUN-3.08 | ROCK RAIN: 14 marked falling rocks (r 2.6, fuse 1.3 + 0.12n s) that hurt and spawn rock enemies | | boss.js:22722-22766 | None outside boss moves | none | MISSING | 1 | a "pie rain" beat, T5 |
| RUN-3.09 | ELITE WAVE of 4 + 2 x zone elites at 330 / 270 and 450 s | | boss.js:22678-22680 | None (golden snacks come one at a time) | none | MISSING | 1 | T5 |
| RUN-3.10 | Dominant at 290 / 255 and 420 s, Summoner at 360 s, a 3rd Dominant at 510 s on Nightmare | | boss.js:22260-22285 | Two minibosses at 30% and 80% (2:06 and 5:36 on stage 1) | tuning.js:309-311 | PARTIAL | 1 | T5 |
| RUN-3.11 | Random event: one in 170-300 s in zone 1, two (130-230, 340-460) in zones 2-3 | | boss.js:22270-22276 | None | none | MISSING | 2 | T5 (Decision 9) |
| RUN-3.12 | Hard / Nightmare pull combat beats 15 / 30 s earlier (never before 60 s) | | boss.js:22277-22279 | Later stages run the script earlier (0.30 to 0.22 to 0.19) | tuning.js:309-311 | PARTIAL | 1 | tier offset, T5 |
| RUN-3.13 | A blocked miniboss beat retries 20 s later, an event 15 s later, if time is left | | boss.js:22661-22677 | Fires regardless; a 2nd miniboss replaces `miniE` while the 1st still walks | run3d.js:2481-2500 | MISSING | 1 | guard + retry, F |
| RUN-3.14 | No minibosses or events while a guardian lives or after the zone is cleared | | main.js:12847, :13329 | The script stops only in the KING arena or the final swarm | run3d.js:2405 | PARTIAL | 1 | T5 |

## RUN-4 The boss start
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-4.01 | The guardian sleeps at a MONUMENT 55-97% of the way to the edge, on the minimap from the start; you wake it with interact | ★ | buildplan.js:8003-8006, :8706; main.js:35896 | A boss PORTAL opens at 57% of the stage on the farthest edge spot; you choose when to step in | run3d.js:2959-2973; tuning.js:319 | PARTIAL | 1 | monument from the start, T5 |
| RUN-4.02 | The boss appears 6-10 m from the monument and at least 8 m from you | | main.js:34584-34590 | KING 160 px north of the arena centre, you 200 px south (about 11 units apart) | run3d.js:3024-3028 | MATCH | 0 | keep |
| RUN-4.03 | First move after 2.5 s; first escort call at 1.5 s | | boss.js:22843 | First move after 3 s (KING 2 s) | run3d.js:1769-1770 | MATCH | 0 | keep |
| RUN-4.04 | CHALLENGE SEALS: up to 3 of 3 seeded offers before the fight: Fury (enraged at 2.6 s), Swift (+25% rate, tells x0.85), Anti-heal (x0.25), Horde (6 elites every 8 s), Clock (1.5x planned time or lose the seal loot), Double Team (2 elite copies at 50%); each kept = +1 free chest, +0.1 Overtime | ★ | main.js:33042-33140, :34658-34665 | None | none | MISSING | 2 | kid DARES at the portal, T5 / PB1 |
| RUN-4.05 | Rhydon ROAR: up to 3, each +30% boss HP, +12% damage, +1 escort step, +1 free chest | | boss.js:366-367; main.js:32304, :34654 | None | none | MISSING | 1 | a DARE BELL, T5 |
| RUN-4.06 | Boss start: a sting, music intensity 1 | | boss.js:22850 | `arrive`: WARNING card, red beam, rings, 0.35 s slow motion, roar, boss music | run3d.js:1773-1780, :2506-2515; hud3d.js:312 | MATCH | 0 | keep (ours richer) |
| RUN-4.07 | ESCORTS on a timer: every 22 s (16 enraged), 2 + zone + tier + roars, the first 1-2 elite, cap 4 + 2 x zone, same-type cards | | boss.js:22991-22994, :23069-23090 | 'summon' is one slot of five: 4 (6 furious) snacks at 90 px; the normal crowd keeps coming at 40% | run3d.js:2188-2191, :1909-1918, :2434 | PARTIAL | 2 | escort timer + quiet arena, F |
| RUN-4.08 | Guardians fight on the open map with the zone's crowd; only the sanctuary is an arena | | main.js:34572-34593 | Mid-stage BIG FRANK on the map; the KING in a sealed arena (R 430 px) | run3d.js:3011-3031, :3036 | DIFFERENT (B8) | 0 | keep |

## RUN-5 Generic boss AI
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-5.01 | A shared GENERIC move alternates with the species' SIGNATURE (`sigNext`) | ★ | boss.js:23005-23020 | Five own moves in a fixed loop (`nextMove + 1` mod 5) | run3d.js:2154-2157 | PARTIAL | 2 | shared pool + signatures, PB1 |
| RUN-5.02 | Random pick, never the last generic again | | boss.js:23021-23023 | Fixed order: one fight teaches the loop | run3d.js:2156 | PARTIAL | 1 | shuffled bag, no repeats, PB1 |
| RUN-5.03 | Each move sets the next gap: 2.8-4.6 s | | boss.js:23091-23420 | `bossGap` 3.5-5 s (x0.7 furious) | run3d.js:1969 | MATCH | 0 | keep |
| RUN-5.04 | SLAMS: 3 red circles r 3.6 m, 1.1 s, the first at your PREDICTED spot (velocity x0.8); furious adds a 2nd triple at 0.7 s | | boss.js:23091-23116 | MUSTARD SQUIRT: 4 / 6 circles r 50 px, 1.0-1.4 s, first at your feet, puddles | run3d.js:2179-2183 | PARTIAL | 1 | lead the first circle, PB1 |
| RUN-5.05 | RING: 14 shots outward (18, three bursts furious), 10 m/s | | boss.js:23117-23131 | None (spirals only) | none | MISSING | 1 | PB1 |
| RUN-5.06 | CHARGE: red lane 22 m, 0.75 s tell, dash 30 m/s for 0.75 s, x1.5, shove 11; furious chains a 2nd | | boss.js:23132-23147 | CLOTHESLINE: lane 640 px, wind-up 0.95 (0.75), 420 (480) px/s for 0.85 s, punish 28, throw 760; into a wall = DIZZY | run3d.js:2168-2172, :1798-1823, :1949 | MATCH | 0 | keep |
| RUN-5.07 | VOLLEY: 3 (4) fans of 5 shots 0.17 rad apart, 15 m/s, aimed at where you WILL be (velocity x0.5) | | boss.js:23148-23167 | CAN CANNON: 3 (4) fans of 5 (7), 0.17 rad, 300 px/s, aimed at you now, paths shown first; VENDING only | run3d.js:2196-2201, :1880-1890 | PARTIAL | 1 | lead + share it, PB1 |
| RUN-5.08 | WAVE: orange circle 0.8 s, then 2 (3) shock rings 0.55 s apart growing 13 m/s to 26 m; jump them ("Dodged!") | | boss.js:23168-23185, :22920-22930 | SUPLEX / TRIPLE STOMP: gold rings 330 px/s to 250-400 px, 1-3 per move; NICE HOP! | run3d.js:2184-2187, :1957-1965, :2062 | MATCH | 0 | keep |
| RUN-5.09 | Furious unlocks SPIRAL (3 arms, 9 volleys/s, 8.5 m/s, 2.6 s), METEOR (8 + 2 x zone, every 3rd predicted) and POOLS (3 x r 3.4, ground 6 s at 4% HP per 0.5 s) | | boss.js:23186-23268 | Spiral is a normal move for every boss (3 / 4 arms, every 0.11 s, 150 px/s, 2.5-3 s); barrage / goo rain ~ meteor; pollen / goo ~ pools; fury unlocks nothing | run3d.js:2192-2195, :1871-1879, :2218-2243 | PARTIAL | 1 | fury unlocks one move, PB1 |
| RUN-5.10 | Three signature shapes by species: CROSS (2 lanes through you, then a dash; 3 + shards furious), LEAP (orange r 5, 1.07 s arc, x1.8 slam + 12 shards; + ring furious), CHARGE (0.8 s lane, 42 m/s, x2.2; chains) | | boss.js:23322-23422, :23423 | Own sets: ELBOW / FLOP = leap, CLOTHESLINE / PINBALL = charge, ROOTS = lanes; no cross, no shards | run3d.js:2119-2126 | PARTIAL | 1 | keep sets; add a cross to one boss, PB1 |
| RUN-5.11 | ENRAGE at 50% (55 / 60% Hard / Nightmare): "Fury!" banner, speed x1.2, timers x1.35, shoves you if within 10 m, 1.4 s pause, escorts at 0.6 s | ★ | boss.js:23055-23068 | FURIOUS at 50%: toast, chase x1.25, gaps x0.7, bigger moves, hits x1.15, red tint, roar | run3d.js:1921-1926, :2048 | MATCH | 0 | keep; tier threshold T5 |
| RUN-5.12 | ANTI-KITE: more than 18 m away for 2.5 s and it LEAPS onto you (the timer decays 2x when close) | ★ | boss.js:22996, :22999-23002 | None: you can kite at range forever | none | MISSING | 2 | gold leap after 2.5 s past ~560 px, PB1 |
| RUN-5.13 | IMPATIENCE: 12 s without hurting you (within 30 m) and its attack rate climbs to +40% over 20 s ("Impatient!") | | boss.js:22803-22805, :22997-22998 | None | none | MISSING | 2 | PB1 |
| RUN-5.14 | EXHAUSTION: past 2x the planned fight it takes 2^(t/20) more damage ("Exhausted!") | | boss.js:22852-22858, :22968 | None | none | MISSING | 2 | F, with HP from DPS |
| RUN-5.15 | Telegraph time x tier (1 / 0.92 / 0.85) and x0.85 for the Swift seal | | boss.js:23046 | Fixed per move; fury shortens a few | run3d.js:2170, :2175 | MISSING | 1 | T5 |
| RUN-5.16 | The move's name floats over the boss for 2.2 s | | boss.js:23043 | A toast with the name AND what to do ("CLOTHESLINE! GET OUT OF THE LANE!") | run3d.js:2172, :2177 | MATCH | 0 | keep |
| RUN-5.17 | Boss shots are capped and coloured by the boss's type | | boss.js:22866-22888 | `bossShot` tinted per boss (SPIRAL table), life 3.2 s | run3d.js:2127-2135 | MATCH | 0 | keep |

## RUN-6 Boss sizing and boss hits
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-6.01 | HP FROM YOUR DAMAGE: raised to measured DPS x 40 / 50 / 60 s (zones 1-3), 60 s legendary, x(1 + 0.15 tier) x difficulty x(1 + 0.3 x roars), capped 4x base | ★ | boss.js:22773-22797, :22840 | HP = base x 0.8 x max(12, level) x tier x stage (KING x1.6), fixed at the warp; Tier 1 KINGs 77-190 s, Tier 3 884 / 1,460 s | run3d.js:1763; tuning.js:132-133 | MISSING | 3 | F (P1) |
| RUN-6.02 | Base HP share by zone 0.8 / 0.55 / 0.5 / 0.5 of the enemy curve, at +2.5 min | | boss.js:22770, :22826 | Base HP per boss 3,000-5,600 | run3d.js:67-86 | PARTIAL | 1 | becomes the floor in F |
| RUN-6.03 | DAMAGE-RATE CAP: at most max HP / 25-35 s per second for guardians (10-14 s Dominant, 6-8 s Summoner), 3 s burst bank | ★ | boss.js:22787-22802 | None | none | MISSING | 2 | F |
| RUN-6.04 | BOSS HIT FLOOR: a strike takes at least 8% max HP (x1.2 / x1.4 Hard / NM, x1.15-1.25 sanctuary), at most 34% (60% for big ones); evasion counts half | ★ | boss.js:593-600, :22860-22864 | `punish` flat 18-34 minus armor (x1.15 furious); boss hits are NOT scaled by tier (only HOTPLATE / CRUSHER) | run3d.js:2045-2048, :1767, :2554 | MISSING | 2 | HIT_MIN 0.1 / HIT_MAX 0.34, PB1 |
| RUN-6.05 | WOUND: a boss strike halves healing for 4 / 5 / 6 s | | boss.js:595, :22862 | None | none | MISSING | 1 | PB1 |
| RUN-6.06 | A strike has hit-stop 0.1-0.14 and a shove (11 on a charge) | | boss.js:22962-22964 | `punish`: throw 320-950, hit-stop 0.13, shake 0.65, out of a lane sideways | run3d.js:2045-2061 | MATCH | 0 | keep |
| RUN-6.07 | Damage windows: legendaries get DAZED / downed and take x1.3-1.4 | | boss.js:6218, :7732 | DIZZY after a wall bonk: x1.5 for 2 s (1.4 s furious) | run3d.js:592, :1816-1820 | MATCH | 0 | keep (E2) |

## RUN-7 Per-boss mechanics, mapped onto our bosses
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-7.01 | About 75 per-boss "mechs" picked by map + species, each a PAIR of named signatures that alternate (Solar Beam / Vine Whip...) | | boss.js:22085-22100, :16315 | `PC3.BOSS_MOVES`: five named moves each, own tell, impact and sound | run3d.js:2119-2126 | MATCH | 0 | keep (E1, F18) |
| RUN-7.02 | Mechs USE THE MAP: webs strung between trees, memorial candles, lightning rods, geysers | | boss.js:17621, :5242, :5580, :6437 | Charge into a wall = DIZZY; VENDING's pinball bounces off walls | run3d.js:1807-1823 | PARTIAL | 1 | one prop mechanic per boss, PB4 |
| RUN-7.03 | A tip toast the first time a mechanic appears ("stand by a live rod") | | boss.js:5580, :6437, :7081 | "IS DIZZY! HIT HIM NOW!" once; instructions on every move | run3d.js:1820 | MATCH | 0 | keep |
| RUN-7.04 | A parry: slide as the ring turns gold to send the ball back | | boss.js:7081 | None (hops dodge, nothing reflects) | none | MISSING | 1 | one boss, PB1 |
| RUN-7.05 | FRANK vs their guardian kit: leap, charge, slams + pools, wave, escorts | | boss.js:23091-23420 | ELBOW (r 112 px target hunts then locks 0.8 s before, 32), CLOTHESLINE, MUSTARD (puddles 3.5 s), SUPLEX rings, TAG TEAM; no ring, no lead, no gap-closer when far | run3d.js:2120, :2168-2191 | PARTIAL | 1 | mustard ring + leap-if-far, PB1 |
| RUN-7.06 | BROCCOLISK vs the kit: cross-like lanes, wave, pools | | boss.js:23270-23330 | ROOTS (3 / 5 lanes of 9 spikes r 36, 0.07 s apart), VINE WHIP (gold cone r 310, jump), POLLEN (5 / 7 clouds 3.6 s), SPIRAL, SUMMON; no gap-closer, easy to kite | run3d.js:2121, :2202-2222 | PARTIAL | 1 | add a lunge, PB1 |
| RUN-7.07 | LAYER CAKE vs the kit: meteor (every 3rd at your predicted spot), wave | | boss.js:23199-23242 | CANDLE BARRAGE (3 / 4 waves of 4, r 64, 1.1 s, fire 1.5 s), TRIPLE STOMP, PARTY POPPER (cone r 420), SPIRAL, SUMMON; no prediction | run3d.js:2122, :2223-2239 | PARTIAL | 1 | lead every 3rd candle, PB1 |
| RUN-7.08 | VENDING vs the kit: beam sweeps (legendary), volley, chained charge | | boss.js:23148, :23132 | LASER SWEEP (gold cone 470, charge 1.05, sweep 1.35), CAN CANNON, PINBALL CHARGE (2 bounces), SPIRAL, SUMMON | run3d.js:2123, :2250-2257, :1851-1865 | MATCH | 0 | keep |
| RUN-7.09 | GLOOP vs the kit: leap + ring (furious), pull (legendary), meteor + pools | | boss.js:23373-23401; :2690 | BELLY FLOP (r 125, 1.3 s, ring 330, 6 goo pools), SLURP (pulls ~95 px/s, chomp r 105), GOO RAIN (8 / 11), SPIRAL, SUMMON, furious slime trail | run3d.js:2124, :2244-2263, :1953-1956 | MATCH | 0 | keep |
| RUN-7.10 | Every guardian has its own signature pair | | boss.js:22085 | THE TEMPLE GUARDIAN borrows hop / roots / charge / spiral / summon (a first version) | run3d.js:2125 | PARTIAL | 2 | own signatures, PB1 |
| RUN-7.11 | A different guardian per zone (`guardians[stage]`), 3 per map | | main.js:34581-34584 | One boss per stage; minis are Frank, a stage-named CRUSHER and HOTPLATE | run3d.js:67-86, :2481-2503 | PARTIAL | 1 | a guardian per zone, T5 |
| RUN-7.12 | A puzzle boss: untouchable until 3 candles are lit, then x1.35; 3 named phases (Double Team, Blackout, Dream Eater) | | boss.js:5242-5476 | None | none | MISSING | 1 | PB6 tower |

## RUN-8 Final bosses
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-8.01 | 3 NAMED PHASES at 66% and 33% with a "Phase 2: name" banner and an arena subtitle | ★ | boss.js:592, :684-700 | The KING has one phase + fury at 50% | run3d.js:1921-1926 | MISSING | 2 | King phases, PB1 |
| RUN-8.02 | Phase change: 2.6 s immune and locked, hit-stop 0.25, shake 0.7, rings r 12 / 20, snacks within 10 m blasted away | | boss.js:684-697 | None | none | MISSING | 2 | with 8.01, PB1 |
| RUN-8.03 | BARRIER: HP cannot fall below a line that slides from the phase top to its bottom over 18 s ("Barrier!") | ★ | boss.js:652-672 | None | none | MISSING | 2 | PHASE_MIN 15, PB1 |
| RUN-8.04 | Attack rate per phase x1 / 1.12 / 1.3, phase 3 moves 15% faster, the move pool grows | | boss.js:601, :642, :702 | Fury: gaps x0.7, once | run3d.js:1969 | PARTIAL | 1 | PB1 |
| RUN-8.05 | An ULTIMATE in phase 3: 2 s after the phase starts, then every 14 s | | boss.js:1047, :1055 | None | none | MISSING | 2 | PB1 |
| RUN-8.06 | CATACLYSM: a long charge-up; survive behind cover or more than 26 m away ("In cover!") | | boss.js:813-860 | None | none | MISSING | 1 | PB1 / PB4 |
| RUN-8.07 | The arena changes each phase (weather swap, lava fissures, sandstorm closing in) | | boss.js:700; main.js:33880 | A static arena with a red hologram wall | run3d.js:3036-3060 | MISSING | 1 | PB1 |
| RUN-8.08 | Breakable columns stop line attacks (`firstBlock`) and get destroyed | | boss.js:740, :781 | None: the arena is open | none | MISSING | 1 | PB4 |
| RUN-8.09 | The boss ORBITS you inside a band (e.g. 8-14 m), flipping direction every 2.5-5 s | | boss.js:629-645 | The KING chases straight along the flow field | run3d.js:1793-1797 | PARTIAL | 1 | PB1 |
| RUN-8.10 | Legendary HP from a fixed formula (x1.6 x1.35 x2.5), raised to 60 s of your DPS; damage fixed x5.3 | | main.js:34595-34603 | KING = stage boss HP x1.6, size x1.25 | run3d.js:1763; tuning.js:357-358 | PARTIAL | 2 | F |
| RUN-8.11 | The finale is a different creature: the map's legendary | | main.js:34578-34582 | A KING version of the stage boss (Frank wears a cape) | run3d.js:1770, :2342 | PARTIAL | 1 | keep; consider a true King, PB1 |
| RUN-8.12 | Defeat: banner, hit-stop 0.5, shake 0.8, victory sting | | main.js:34636-34644 | Staged defeat: 1.1 s slow motion, 6 bursts, rings, gold pillar, flash, "IS DOWN!" | run3d.js:2379-2397 | MATCH | 0 | keep (ours richer) |

## RUN-9 Minibosses
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-9.01 | DOMINANT: aura, 20-28 m away, purple banner, sized to 18 / 22 / 26 s of your DPS with a 10-14 s rate cap | ★ | main.js:12846-12873; boss.js:22773-22790 | BIG FRANK / PRETZEL CRUSHER / HOTPLATE at 30% and 80%; HP from level (HOTPLATE 21,528 at 2:06; never died in 8 bot runs) | run3d.js:2481-2549 | PARTIAL | 3 | MINI_SEC 22, F |
| RUN-9.02 | Dominant cycle: leap or charge (by speed), ring, slams (3 / 4 x r 3.2, 1.1 s); furious rings after the leap | | main.js:12982-12990, :12996-13011 | CRUSHER: one gold slam r 130 every 3.2-4.2 s; HOTPLATE: STOMP gold r 175 within 280 px (0.9 s), CORE BLAST lane 640 x 84 from 200+ px (1.1 s, every 5-6.5 s) | run3d.js:2550-2569, :2607-2616 | PARTIAL | 1 | a third move each, PB1 |
| RUN-9.03 | Dominant calls up to 10 minions every 13 s (3 + zone, elites from zone 2) | | main.js:12976-12981 | Minis never call help | none | MISSING | 1 | PB1 |
| RUN-9.04 | Dominant anti-kite: more than 16 m for 2.5 s = a leap | | main.js:12970-12973 | HOTPLATE shoots at range but never closes; CRUSHER is slow (62) | run3d.js:2558, :2496 | PARTIAL | 1 | PB1 |
| RUN-9.05 | Dominant enrages at the tier's fury line (speed x1.2, x1.35 rate) | | main.js:12955-12956 | Minis never enrage | none | MISSING | 1 | PB1 |
| RUN-9.06 | SUMMONER: still, 34-46 m away, calls its family every 4.5 s (up to 10 + 2 x zone), jumps away once at 50%, LEAVES after 75 s ("find it before it goes") | | main.js:12875-12900, :12807, :12943, :13012-13030 | None | none | MISSING | 1 | a snack-spawner cart, T5 |
| RUN-9.07 | Elite chance per spawn 1.2% + 0.4%/min + 3%/zone + tier 0 / 4 / 8% (+12% eclipse); none in zone 1's first 90 s | | boss.js:22528-22533 | No random elites; ARMED / SPICY ranks rise to a 55% / 45% share | run3d.js:2789-2797; tuning.js:332-339 | PARTIAL | 1 | keep ranks (F14); add a tier elite %, T5 |
| RUN-9.08 | The crowd keeps flowing while a miniboss lives | | boss.js:22551-22568 | Crowd minimum x0.4 while a mini lives (3 quiet minutes when HOTPLATE cannot die) | run3d.js:2434; tuning.js:315 | DIFFERENT (B8) | 1 | fine once 9.01 is fixed, F |

## RUN-10 Telegraph language
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-10.01 | Every heavy attack is a ground shape first (circle, lane, cross, ring), then it lands | ★ | boss.js:23091-23420 | `run.zone`: circle / rect / cone, pulsing outline + a fill that grows in | run3d.js:1988-2042 | MATCH | 0 | keep (F18) |
| RUN-10.02 | Colours: red = get out, orange = jump / landing, the boss's type colour for meteors / pools, yellow for storm bolts | | boss.js:23101, :23175, :23213 | RED = get out, GOLD = hop it | run3d.js:1987, :1993 | MATCH | 0 | keep |
| RUN-10.03 | Fuses 0.75 s (charge) to 1.1 s (slams, meteor), leap 1.07, wave 0.8 | | boss.js:23098, :23140, :23172, :23384 | 0.75-1.85 s (charge 0.95, spray 1.0-1.4, elbow 1.85, slurp 2.4-2.8, HOTPLATE 0.9 / 1.1) | run3d.js:2170-2261, :2554, :2560 | MATCH | 0 | keep (a little longer for kids) |
| RUN-10.04 | A lane = a fill plus two edge lines, then a beam strike | | boss.js:23270-23310 | Lane outline + a fill that grows along it | run3d.js:2002-2005 | MATCH | 0 | keep |
| RUN-10.05 | A flash on landing | | boss.js:783 | The whole zone turns WHITE 0.13 s BEFORE it lands | run3d.js:1999 | MATCH | 0 | keep |
| RUN-10.06 | Aimed shapes LEAD you (velocity x0.5-0.9) | | boss.js:23099, :23156, :23207 | The elbow target FOLLOWS you then LOCKS 0.8 s before, with a growing shadow | run3d.js:2032, :2293 | DIFFERENT (F18: readable) | 0 | keep |
| RUN-10.07 | Falling rocks drop 18 m along the camera line onto their circle | | boss.js:23215-23226 | Blobs arc in from the boss; candles and goo drop in the last 0.5-0.65 s | run3d.js:2283-2292 | MATCH | 0 | keep |
| RUN-10.08 | Rings must be jumped (feet under 1.3 m = hit) | | boss.js:22927 | GOLD zones and rings miss you above DODGE_ALT 0.62 | run3d.js:1963, :2036 | MATCH | 0 | keep (M2) |

## RUN-11 Interactable effects
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-11.01 | CHARGE ALTARS by rarity: 8 / 14 / 22 / 35 s, circle 6 to 4.5 m, progress drains 6-3/s when you leave, 3 pick 1 (gold 4 pick 2), epic / gold call 4 / 6 waves; ~30% rare, ~15% epic, gold chance min(30%, 20% x sqrt luck); ring colour = rarity | ★ | buildplan.js:7694-7760, :7785-7795 | 6 CHARGE SHRINES: 3 s, r 72 px, reset to 0 if you step out, 20% golden (x2 boost, still 1 of 3) | run3d.js:3119-3127, :3137-3153; district3d.js:103 | PARTIAL | 2 | SHRINE3D tiers, T5 |
| RUN-11.02 | CHALLENGE altar: 8 + 3 x zone of ONE species at 8-11 m, 1 + zone/2 elites; clear it for a free chest | | buildplan.js:8750-8793 | CHALLENGE SHRINE: 10 + 2 per 2 clock-min mixed snacks, HP x2.5, ring at 220 px; an item chest | run3d.js:3155-3168, :630-631 | MATCH | 0 | keep (W5) |
| RUN-11.03 | GREED altar: +20% difficulty, +25% XP and gold, for the run | | buildplan.js:8630-8642 | None | none | MISSING | 1 | GREEDY GNOME, T5 |
| RUN-11.04 | CURSED altar: a rare item now; +15% enemies, +10% difficulty | | buildplan.js:8619-8629 | None | none | MISSING | 1 | T5 |
| RUN-11.05 | CURSED chest: free, 40% (x luck, max 80%) of a better one, +5% difficulty, then an ambush of 4 + 2 x zone | | buildplan.js:8610-8615, :8795 | None | none | MISSING | 1 | T5 |
| RUN-11.06 | Helpers / NPCs in the map: shop, clone an item, forget a move, swap a stat, blessing or gold (50% x luck), vacuum all XP, fossil (power for max HP), dojo trial | | buildplan.js:8019-8040, :8643-8702 | None in a run (the SHOP is in the menu; vacuum is a pot / crate drop) | tuning.js:372, :443 | MISSING | 2 | kid helpers, PB4 |
| RUN-11.07 | Slot machine (spend gold on spins) | | buildplan.js:8680-8687 | None | none | N/A (gambling excluded) | 0 | none |
| RUN-11.08 | Berry bush: heal 50% | | buildplan.js:8703 | Medkits from pots (8%) and crates (26%) | tuning.js:371, :443 | PARTIAL | 0 | keep |
| RUN-11.09 | Rock: 6-14 x zone coins, 15% x luck a pickup | | buildplan.js:8740 | Pots: 2-5 coins + a loot table | run3d.js:2898-2910 | MATCH | 0 | keep |
| RUN-11.10 | Bounce mushroom: a launch pad onto ledges | | buildplan.js:8444 | Jump pads onto rooftops | run3d.js:3401 | MATCH | 0 | keep (W8) |
| RUN-11.11 | Egg nest hatches after N kills | | buildplan.js:8468, :8675 | None | none | MISSING | 1 | PB5 allies |
| RUN-11.12 | Cage: pay gold to free a creature: +50% of a level of XP + research | | buildplan.js:8731-8739 | None | none | MISSING | 1 | a RESCUE cage (our name!), PB5 |

## RUN-12 Random events and map events
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-12.01 | Four global events, each once a run, weighted (golden one 0.8), blocked by a boss or another event; banner + sky blend in 3 s; 25-45 s | ★ | main.js:13202-13345 | None (weather deferred, DECISIONS "Deferred", 14.6) | none | MISSING | 2 | T5 (Decision 9) |
| RUN-12.02 | SPECTRAL FOG 45 s: sight 2-26 m, minimap blank, flying ghosts worth 2x XP in packs of 3 + zone every 4 s (max 30) | | main.js:13203-13225, :13378-13395 | None | none | MISSING | 1 | FOGGY LUNCH, T5 |
| RUN-12.03 | ELECTRIC STORM 40 s: a bolt every 0.9-1.6 s, 35% at your feet, yellow r 3 circle 0.6-1.1 s; enemies lose 30% HP + paralysis | | main.js:13227-13248 | None | none | MISSING | 1 | THUNDER SNACKS, T5 |
| RUN-12.04 | ECLIPSE 40 s: near-dark red sky, night species, elites +12%, a shiny can appear | | main.js:13249-13270, :13321 | None | none | DIFFERENT (A3 daytime) | 0 | a daytime SUGAR RUSH instead |
| RUN-12.05 | GOLDEN treasure creature 25 s: flees, drops coins on every hit, marked on the minimap | | main.js:13271-13275 | None in 3D | none | MISSING | 1 | GOLDEN TOAST, T5 |
| RUN-12.06 | One MAP EVENT per map (eruption, cave-in, water spout, blizzard with cover), 45-50% a zone at 75-420 s | | main.js:9500-12700 | Static map hazards only (hot fudge, wading) | jungle3d.js (hurtAt / slowAt) | MISSING | 1 | PB4 living maps |
| RUN-12.07 | A rare INVASION: everything vanishes, a 22 m cage, a duel (zones 2-3, 70-150 s) | | main.js:14047-14064 | None | none | MISSING | 1 | PB6 |

## RUN-13 Rifts and side dungeons
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-13.01 | RIFTS opened with incense (from minibosses, challenges, guardians): beat waves + an Alpha to seal; ignored, it overflows and buffs the horde; missed beats replay after | | main.js:34630 (rifts.gain); boss.js:22762 | None | none | MISSING | 1 | PB6 |
| RUN-13.02 | Rift affixes: banes (+35% speed, +70% HP, +30% damage, elites, colossal Alpha, -35% time, pulses, meteors, gale, escort, regen), boons, twists, weights 6-10 | | riftaffix.js:6-120 | None | none | MISSING | 1 | PB6 |
| RUN-13.03 | The RISK CARD: calm / even / risky / reckless = 0-3 banes, reward grows with banes | | riftcard.js | None | none | MISSING | 1 | PB6 |

## RUN-14 Difficulty tiers and key-ins
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-14.01 | ONE tier table (Normal / Hard / Nightmare) that every system reads | ★ | rules.js:8741-8761 | TIERS3D (hp, dmg, spawn, gold) + the tier sets the stage count | tuning.js:344-348; run3d.js:206 | PARTIAL | 2 | T5 |
| RUN-14.02 | HP 1 / 1.4 / 1.9 and damage 1 / 1.42 / 1.96 | | rules.js:8742-8743 | HP 1 / 1.7 / 2.6 (bosses too); damage 1 / 1.25 / 1.5 for snacks only (boss moves unscaled) | tuning.js:345-347; run3d.js:562, :2048 | PARTIAL | 1 | T5 |
| RUN-14.03 | Speed 1 / 1.08 / 1.16; amount 1 / 1.3 / 1.6; live cap 1 / 1.15 / 1.3 | | rules.js:8744-8748 | Spawn 1 / 1.25 / 1.5; no speed step; cap fixed 300 | run3d.js:2433-2435 | PARTIAL | 1 | T5 |
| RUN-14.04 | Elites +0 / 4 / 8%, event sizes x1 / 1.2 / 1.4, beats 0 / 15 / 30 s earlier | | rules.js:8749-8751 | None | none | MISSING | 1 | T5 |
| RUN-14.05 | Boss knobs per tier: tells 1 / 0.92 / 0.85, fury 50 / 55 / 60%, escorts +0 / 1 / 2, wound 4 / 5 / 6 s, hit floor x1 / 1.2 / 1.4, late-zone damage 1.04-1.5 | | rules.js:8751-8760 | None (only HOTPLATE / CRUSHER hits scale) | run3d.js:2554, :2612 | MISSING | 2 | PB1 |
| RUN-14.06 | Tier pays: reward dust x1 / 1.25 / 1.5, medal rewards x(1 + 0.5 tier) | | rules.js:8767, :8348 | Gold 1 / 1.4 / 1.8; winning opens the next tier | tuning.js:345-347; front3d.js:59-66 | MATCH | 0 | keep |
| RUN-14.07 | The tier's one-line warning on the zone card ("bosses warn less") | | main.js:42333-42335 | Tier line on stage select ("TWO stages. Tougher snacks...") | front3d.js:336; tuning.js:345-347 | MATCH | 0 | keep |
| RUN-14.08 | KEY-IN DIFFICULTY inside the run, all opt-in and paid in loot: roar, seals, greed, cursed altar, cursed chests, rift cards | ★ | main.js:32304, :33054; buildplan.js:8610-8642 | Only TOUGH CROWD in the shop (+10% crowd a rank, max 5) and choosing to wait for the swarm | data.js:88-89; run3d.js:2433 | MISSING | 2 | DARES, T5 |
| RUN-14.09 | A `difficulty` stat multiplies enemy HP, spawns and elite odds (+5% elites per +1.0) | | boss.js:22396, :22531, :22562 | `curse` multiplies the crowd count only | run3d.js:2433 | PARTIAL | 1 | T5 |
| RUN-14.10 | A danger readout: 0.5 x log2(HP x damage x amount x speed^2) | | boss.js:22430-22433 | None | none | MISSING | 1 | a danger meter, T6 |

## RUN-15 Medals, time attack, splits
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-15.01 | MEDALS per map and tier: Bronze any clear, Silver 21:00, Gold 15:00, Champion 10:30 (+3:00 on 4-zone maps), x(1 + 0.05 tier); rewards 80 / 150 / 250 / 400 dust x(1 + 0.5 tier) | ★ | rules.js:8320-8348 | None | none | MISSING | 2 | medals on our clock, T5 / PB6 |
| RUN-15.02 | Zone SPLITS recorded and shown at each clear with the delta to your best | | main.js:34636-34638 | None | none | MISSING | 1 | T6 |
| RUN-15.03 | Best = fastest clear per map-tier (with splits) | | main.js:34637 | BEST = longest survival per stage and tier | front3d.js:59-63; run3d.js:2846 | PARTIAL | 1 | add a best WIN time, T6 |
| RUN-15.04 | Clear stats kept: HP left, hits taken, the hero | | main.js:34634 | Level, kills, gold | hud3d.js:470-479 | PARTIAL | 1 | T6 |

## RUN-16 Rewards at zone end and run end
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-16.01 | Guardian payout: a free chest + 1 per roar + 1 per kept seal, 20 coin piles (5 x zone each), a candy, incense, sometimes a special drop | | main.js:34653-34690 | A boss chest (70% three, 30% five items, 120-200 gold) + 12 gems of 20 | run3d.js:2367-2372; tuning.js:430 | PARTIAL | 1 | payout grows with dares, T5 |
| RUN-16.02 | A RELIC choice after each zone guardian | | main.js:34634 | None | none | MISSING | 1 | PB3 |
| RUN-16.03 | Miniboss / elite payout: incense + loot; the first elite of a zone gives a free chest | | boss.js:22130; main.js:22234 | A boss chest + 10 gems; every golden snack carries a chest | run3d.js:633-644 | MATCH | 0 | keep |
| RUN-16.04 | Run results with medals, splits, dust, research | | rules.js:8348; main.js:34636 | SURVIVED, OVERTIME, STAGE x / y, LEVEL, SNACKS STOPPED, GOLD, BEST, TIER UNLOCKED; PLAY AGAIN reloads the page | hud3d.js:470-487 | PARTIAL | 1 | T6 |
| RUN-16.05 | Clears feed the meta (region cleared, counts, research) | | main.js:34636 | Wins per stage and tier; RANK = weighted wins | front3d.js:59-71 | MATCH | 0 | keep |

## RUN-17 Other modes
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| RUN-17.01 | ENDLESS: a milestone boss every 5 min, a pact after each, migration portals to new land, night at 45 min, collapse | | boss.js:22131-22165; main.js:22418-22436 | None in 3D | none | MISSING | 1 | PB6 |
| RUN-17.02 | BOSS RUSH (weekly): 10 rooms prep / arena, fixed HP, medals | | bossrush.js; boss.js:22283 | None | none | MISSING | 1 | PB6 (all 6 Kings in a row) |
| RUN-17.03 | TOWER: floors with puzzle bosses | | boss.js:22823; main.js:34620 | None | none | MISSING | 0 | PB6 |
| RUN-17.04 | Expedition, Raid, daily Mutation, Training ground | | main.js:42232, :19664 | None | none | MISSING | 0 | PB6 |
| RUN-17.05 | Versus, Relay, Duel, co-op | | main.js:32990-33040 | None | none | MISSING | 0 | PB7 online |

## Ours only
| ID | What we have | Evidence | Keep / note |
|---|---|---|---|
| RUN-O.01 | The DROP-IN intro: camera swoop, stage-name slam, meteor landing, GO! (3.4 s, skippable) | run3d.js:2647-2660 | Keep (F2); far bigger than their 3.3 s card |
| RUN-O.02 | `arrive`: a WARNING card, red beam, rings and slow motion for every boss AND miniboss | run3d.js:2506-2515; hud3d.js:312-321 | Keep |
| RUN-O.03 | A staged boss defeat (slow motion, bursts, rings, pillar, flash) before the win | run3d.js:2379-2397 | Keep |
| RUN-O.04 | Bosses with live faces and a pose for every move | run3d.js:2339-2365 | Keep (F17) |
| RUN-O.05 | Move toasts that say WHAT TO DO in kid words | run3d.js:2172-2262 | Keep |
| RUN-O.06 | Danger fills grow in and flash white 0.13 s before they land | run3d.js:1998-2009 | Keep (F18) |
| RUN-O.07 | The ELBOW DROP target that hunts you, then locks, under a growing shadow | run3d.js:2173-2178, :2032, :2293 | Keep |
| RUN-O.08 | Cones as a third danger shape (VINE WHIP, PARTY POPPER, LASER SWEEP) | run3d.js:2006-2007, :2216, :2237, :2255 | Keep |
| RUN-O.09 | Walls matter: a charge into a wall = DIZZY x1.5; PINBALL bounces | run3d.js:1807-1823 | Keep (E2) |
| RUN-O.10 | HOTPLATE, a pixel-painted mech miniboss with a real walk cycle that plants its feet to stomp or fire | run3d.js:2516-2606 | Keep (F24); fix its HP (RUN-9.01) |
| RUN-O.11 | The ARENA SEALED hologram wall | run3d.js:3036-3060 | Keep |
| RUN-O.12 | Out of a lane you are thrown sideways the near way | run3d.js:2051-2053 | Keep |
| RUN-O.13 | Overtime gold: +5 every 5 s of final swarm | run3d.js:2427-2429; tuning.js:145-146 | Keep |
| RUN-O.14 | RANK banners: "THE SNACKS GRABBED FORKS!" / "SPICY SNACKS!" | run3d.js:2407-2413; tuning.js:335-338 | Keep (F14) |
| RUN-O.15 | Each section of the map leans the snack mix | run3d.js:513-530 | Keep |
| RUN-O.16 | Stage-themed names: CRUSHER per stage, HELPERS toast per stage | run3d.js:67-86 | Keep |
| RUN-O.17 | Two more modes in the 2D game: Story (8 stages) and Snack Attack (15:00 VS run) | index.html?classic=1 | Keep as the PB6 base |

## Summary
- Markers: 155 (+17 ours-only). Status: MATCH 36, PARTIAL 47, DIFFERENT 9, MISSING 62, N/A 1.
  Most MISSING rows are rules and numbers (boss fairness, dares, events, medals), not art.
- ★ core essentials (23): RUN-1.01 3 zones (PARTIAL), 1.05 time of day (MISSING), 2.01 10:00 clock (DIFFERENT), 2.03
  final swarm (MATCH), 3.01 zone timeline (PARTIAL), 3.06 hordes (PARTIAL), 4.01 monument you wake (PARTIAL), 4.04
  seals (MISSING), 5.01 generic + signature (PARTIAL), 5.11 enrage (MATCH), 5.12 anti-kite (MISSING), 6.01 HP from
  DPS (MISSING), 6.03 rate cap (MISSING), 6.04 hit floor (MISSING), 8.01 King phases (MISSING), 8.03 barrier
  (MISSING), 9.01 Dominant sizing (PARTIAL), 10.01 ground telegraphs (MATCH), 11.01 charge altars by rarity
  (PARTIAL), 12.01 random events (MISSING), 14.01 one tier table (PARTIAL), 14.08 key-in difficulty (MISSING), 15.01
  medals (MISSING).
- Top 10 gaps, by impact on feel:
  1. RUN-6.01 / 6.03 / 5.14: boss HP from your DPS, a rate cap, Exhausted (Kings 77-1,460 s today).
  2. RUN-9.01: minibosses sized to 18-26 s of damage (HOTPLATE never dies; 3 quiet minutes).
  3. RUN-5.01 / 5.02: a shuffled generic + signature mix instead of a fixed 5-move loop.
  4. RUN-5.12 / 5.13: anti-kite leap and impatience (fair play both ways).
  5. RUN-6.04 / 14.05: boss hits sized to your max HP and scaled by tier (now flat and unscaled).
  6. RUN-8.01 / 8.03 / 8.05: King phases, barrier, an ultimate.
  7. RUN-4.07: an escort timer and a quiet arena (the KING fight is a swarm with a boss in it).
  8. RUN-1.01 / 1.05 / 2.02: 3 zones per stage with a time of day and a clock head start.
  9. RUN-4.04 / 14.08: opt-in dares (seals, bell, greedy gnome, cursed chests).
  10. RUN-12.01 / 11.01: random events and charge shrines whose rarity sets the charge time.
- Our 5 biggest strengths here:
  1. The danger language (`run.zone`) reads as clearly as theirs, plus a white pre-flash and cones.
  2. Boss SHOW: arrival card, live faces and poses, staged defeat, the drop-in.
  3. Five bespoke moves per boss with their own sound and impact: more identity than their generic guardians.
  4. Agency + urgency already there: a portal you choose, a sealed arena, the final swarm that keeps the way open.
  5. Walls and machines: DIZZY / PINBALL and HOTPLATE give fights a physical, readable texture.
- Bugs seen on the way: a 2nd scripted miniboss overwrites `miniE` while the first still lives (run3d.js:2481-2500);
  boss move damage ignores the tier's `dmg` (run3d.js:2048 vs :2554).
