# In-run progression and economy: PokéBonk vs Portion Control

Scope: everything that turns kills into power and loot inside one run: XP, gems, level-up hands, rarity, reroll/skip/banish, card info, slots, luck, the streak, gold, chests, in-run shops and NPC services, level-scaled rewards, the power curve, end-of-run currency and opt-in risk. Read in PB: dexmoves.js (XP), buildplan.js (offer, rarity, items, chests, shop, interactables), main.js (pickups, streak, level-up flow, UI, chest flow), rules.js (rarity table, vitamins, stardust), enemies.js (XP values), boss.js (early factor), moves.js (upgrade rolls, drops). Ours: tuning.js, data.js, run3d.js, items3d.js, hud3d.js, front3d.js, sfx3d.js, profile.js, plus one fresh `tools/bot3d.js` run (Danny, Main Street, Tier 1, portal at 5:00) for gold and kill numbers. Builds on `docs/pokebonk_study/progression.md` and `docs/pokebonk_critique/progression_runs.md`; nothing there is contradicted, a few numbers are corrected (chest price list, gem overflow rule, cursed chest floor). Confidence: PB formulas read directly in code; PB "feel" claims and the PB player power curve are inferred. Units: PB metres; ours px (32 px = 1 unit, hero 1.45 units tall).

## Sub-areas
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

## PRG.1 XP and levels
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-1.01 | XP to next = round(8 + 5.5L + L^1.8): 15, 22, 32, 54 @5, 126 @10, 338 @20; smooth, no walls | ★ | dexmoves.js:2190 | VS linear 5, +10 to L20, +13 to L40, +16 after, walls +600/+2400 scaled x0.4 (L20 needs 435 vs L21 208) | src/snack/tuning.js:37-43, src3d/run3d.js:500-503 | PARTIAL | 2 | XP3D smooth curve, K by bot; T4 |
| PRG-1.02 | Cumulative XP: Lv15 1,328, Lv30 7,284, Lv46 21,728; ~510 mobs to Lv15 at ~2.6 XP | | dexmoves.js:2190 (derived) | Raw need Lv15 980, Lv30 4,580, Lv46 12,345; x0.4 intake = 1.2 XP a fry, ~820 fries to Lv15 | src/snack/tuning.js:291, run3d.js:401 | PARTIAL | 1 | retune with curve; T4 |
| PRG-1.03 | Mob XP grows with species size: 1 + BST/300 (about 1.8 to 2.7) | | enemies.js:13857 | Per-kind xp 1 / 2 / 3 x GEM_VALUE 3 x XP_MULT 0.4 = 1.2 / 2.4 / 3.6 | src/systems/spawn.js:8-60, run3d.js:646 | MATCH | 0 | keep |
| PRG-1.04 | Role XP: elite x6, summoner x20, alpha x25, totem x35, boss x60 | | enemies.js:13857 | Golden snack: no gem, a chest only; miniboss 10 gems x20 raw (80 XP); boss 12 x20 (96 XP), flat | run3d.js:642-646, :2372 | PARTIAL | 1 | XP by role + share of level; T4 |
| PRG-1.05 | "Big" variants HP x3, XP x3; horde fodder XP x0.4 | | enemies.js:13850-13857 | ARMORED tank HP x4, XP x3; ARMED HP 1.8 XP x2; SPICY HP 3.2 XP x3 | run3d.js:458-468, tuning.js:332-340 | MATCH | 0 | keep |
| PRG-1.06 | Early chunk factor: plain spawns HP x(1.35 + 1.05 x max(0, 1 - t/480)), XP x(1 + 0.35 x bonus): x2.4 HP, x1.49 XP at 0:00 | ★ | boss.js:22416, enemies.js:13845 | None; the opening is thinned instead (crowd 30% ramping over 150 s) | tuning.js:295 | MISSING | 2 | CHUNK knob, bot-tuned; T4 |
| PRG-1.07 | XP gained = value x xpGain stat x tier XP (1 + 0.15 per tier) | | dexmoves.js:2754-2756, main.js:33732 | value x XP_MULT x growthMult x wall bridge; tiers give gold x1.4/1.8 but no XP | run3d.js:400-401, tuning.js:344-348 | PARTIAL | 1 | XP +15%/tier; T5 |
| PRG-1.08 | One pickup can pay many levels; each queues its own pick (pendingLevels) | | dexmoves.js:2757, main.js:34067 | Same loop; `pending++` per level, cards reopen until 0 | run3d.js:402-412, :390-396 | MATCH | 0 | keep |
| PRG-1.09 | Card screen title shows the level, plus "N level-ups left" while a queue remains | | main.js:43915-43931 | Title is the final level on every card of the queue; no count left | run3d.js:390 | PARTIAL | 1 | "2 MORE TO PICK" line; T6 |
| PRG-1.10 | Hold levels: a toggle banks level-ups to open later (K / L keys, pad hold); unopened levels auto-resolved by plan at the end | | main.js:35467-35533, :36184 | None | none | MISSING | 0 | later, maybe never (kids); keep |
| PRG-1.11 | Resume grace: 0.7 s of i-frames after a level-up or chest modal closes | | main.js:33466, :35787-35790 | Back to play with no i-frames | run3d.js:395 | MISSING | 1 | 0.7 s grace; F |
| PRG-1.12 | Order of beats: species evolution first, then level cards, then queued chests (pendingChest) | | main.js:35536, :35800, :36126-36133 | A chest opens at once; queued levels follow it | run3d.js:1573, :1711 | PARTIAL | 0 | keep |
| PRG-1.13 | Level-tied power steps: species evolves at its level (+12% damage a stage); +12% at L24/L44 if never evolved | | boss.js:218 (notes), main.js:35441-35462 | Hero growth every 10 levels (Danny +10% damage x5, Kevin area, Carlos crit); Carlos moons at L10/L20 | tuning.js:396-421, run3d.js:409, :1632 | MATCH | 0 | keep |
| PRG-1.14 | A level gives no stats by itself; all power comes from picks, items, evolution | | boss.js:270 (notes) | Same, apart from hero growth | run3d.js:400-413 | MATCH | 0 | keep |

## PRG.2 Gems and pickups
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-2.01 | 4 gem looks by value (<4, 4-11, 12-39, 40+): colour + size .62/.78/.98/1.25, glow, twinkle; 12+ bursts and rings on pickup and pulses the XP bar | ★ | main.js:9140, :9396-9410, :9311-9316 | 3 tiers (<5, 5-19, 20+): cyan / green / gold glow; no pickup burst, no bar pulse | run3d.js:1527, :3761 | PARTIAL | 1 | 4 looks + big-gem pop; T6 |
| PRG-2.02 | XP and coins never expire; heal 60 s, magnet / bomb / repel 120 s, blink for the last 8 s | | main.js:9188-9191, :9274, :9387 | Gems, coins and dropped items never expire; crates vanish past 900 px | run3d.js:1541-1554, :1741 | PARTIAL | 0 | expire power-ups; keep |
| PRG-2.03 | Drops pop out with a random throw, bounce and settle; no pickup for the first 0.35 s | | main.js:9257-9260, :9283-9300 | Gem appears on the kill spot and bobs | run3d.js:1532 | PARTIAL | 1 | scatter + settle; T3 |
| PRG-2.04 | Merging every 1.2 s once >240 resting XP orbs (>100 coins): orbs older than 1 s fold into the first orb of their 3.5 m cell | | main.js:9269, :9420-9440 | No merging until the 420 cap | run3d.js:1529 | MISSING | 1 | cell merge; T2 |
| PRG-2.05 | Overflow past 500 orbs (200 coins): sample 48, add into the nearest within 4 m; else move the farthest; else into a flying orb | | main.js:9208-9234 | Past 420 gems, XP goes to the oldest gem anywhere on the map | run3d.js:1529-1531 | PARTIAL | 1 | nearest-gem rule; F |
| PRG-2.06 | Fixed pool of 2,500 pickups in typed arrays, free list | | main.js:9141, :9196 | Plain object array, coins and items share it, no cap on coins | run3d.js:1528-1540 | PARTIAL | 0 | perf domain; T2 |
| PRG-2.07 | Pickup reach 6 m base (several hero heights); +1.2 m a passive level, +0.6 a Lab level | | main.js:9265, rules.js:5302-5528 | 72 px x1.3 = 2.9 units (2 hero heights); MAGNET passive x1.4 .. x4.0 compounding; shop +reach | run3d.js:62, :1542, tuning.js:172, :188-189 | PARTIAL | 1 | base reach up ~1.5x; T4 |
| PRG-2.08 | Homing: speed 16 + 6 x age m/s, eased in, collected within 0.9 m | | main.js:9283-9287 | max(260, 900 - d) px/s (8 to 28 units/s), collected within 18 px | run3d.js:1548-1550 | MATCH | 0 | keep |
| PRG-2.09 | XP chain: 0.45 s window, each orb steps the pickup sound up (`xpChain`) | | main.js:9270, :9310 | 0.45 s window, quarter-tone steps (2^(n/24)), cap one octave | src3d/sfx3d.js:894-899 | PARTIAL | 1 | musical scale steps; T6 |
| PRG-2.10 | Coins collected inside 0.4 s sum into one floating "+N" | | main.js:9270, :9329 | No coin number; only the HUD counter ticks | hud3d.js:80 | MISSING | 1 | "+N" float; T6 |
| PRG-2.11 | Coin looks by value against (2 + 2 x zone) x gold stat: coin, nugget, big nugget | | main.js:9363, :9413-9418 | One coin model; COIN BAG item | run3d.js:3763 | PARTIAL | 1 | 3 coin looks; T6 |
| PRG-2.12 | Magnet pickup pulls every XP orb and coin for 4 s x power-up stat | | main.js:9335-9337 | SNACK VACUUM: every gem flies at once, coins not included | run3d.js:1562 | PARTIAL | 0 | include coins; T4 |
| PRG-2.13 | Kill drops: heal 0.6% x power-up stat (25% max HP); power-up 0.18% x luck x power-up, min gap max(18, 40/powerup) s, none in the final swarm | | moves.js:96244-96247, main.js:9331-9333 | Crates every 16 s (medkit 35 HP, vacuum, bomb, freeze, coins) and pots; kills never drop power-ups | tuning.js:436-448, run3d.js:1727-1758 | PARTIAL | 1 | keep crates; tiny kill-drop odds; T4 |
| PRG-2.14 | No global gem vacuum when the boss arrives | | (absence) main.js:9262-9302 | warpStep sets every gem on the map flying one line before the King spawns: L18 to L29 in 5 s | run3d.js:3026-3027 | PARTIAL | 2 | nearby gems only, King after; F |

## PRG.3 The level-up offer
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-3.01 | 3 cards; a permanent 4th from the Lab ("Fourth choice") | | main.js:35517-35519 | 3, a 4th by chance luck/(1 + luck) each hand | run3d.js:347 | PARTIAL | 1 | 4th as a Lab machine; PB3 |
| PRG-3.02 | Ticket pool: owned move below cap 2 tickets, owned passive 2, signature kit move 3 each | ★ | buildplan.js:9731-9779 | Flat: every owned weapon 1, every new weapon 1 (17 at start), every passive 1; signature in 21% of early hands | run3d.js:317-346 | PARTIAL | 3 | HAND3D tickets; T4 |
| PRG-3.03 | Kit moves unlock by player level (kit slots at L0 / 2 / 4 / 7) | | buildplan.js:9652-9655 (`or`) | One signature weapon at start; no hero kit | run3d.js:200, :245 | MISSING | 1 | 2-3 weapon hero kits; T4 |
| PRG-3.04 | New moves rationed: at most one learnset move (35%) and one shared-kit move (50%) a hand, only with a free slot | | buildplan.js:9734-9742 | All 17 unowned weapons enter while a slot is free | run3d.js:324-330 | PARTIAL | 2 | cap new weapons per hand; T4 |
| PRG-3.05 | New passive enters by family chance: damage 65%, alt 45%, utility 35%, defence 25%; else only filler | | buildplan.js:10012-10017, :9772-9777 | Every passive equal | run3d.js:331-344 | MISSING | 2 | family odds; T4 |
| PRG-3.06 | Forced move card: after the shuffle the first move card (new or upgrade) goes to the front | ★ | buildplan.js:9789-9795 | None: a hand can be all passives | run3d.js:346-348 | MISSING | 3 | force a weapon card; T4 |
| PRG-3.07 | Favourites: player-marked moves with % odds jump the queue (Lab Affinity raises them) | | buildplan.js:9675-9693, :9796 | None | none | MISSING | 0 | later; keep |
| PRG-3.08 | Build plan: a saved plan badges matching cards and fusion ingredients; auto-picks follow it | | buildplan.js:4488-4520, main.js:43838 | None | none | MISSING | 0 | later; keep |
| PRG-3.09 | Filler: a short hand is topped up from leftover new moves, then filler passives | | buildplan.js:9802-9817 | A small pool gives 1-2 cards; nothing tops it up | run3d.js:348 | PARTIAL | 1 | top-up order; T4 |
| PRG-3.10 | Empty hand: no window; heal 20% + 15 gold + a tiny permanent "training" bonus (7 stats, value / min(3, 1 + n/25)); one banner | ★ | main.js:35606-35624, buildplan.js:1871-1880 | A window of BAG OF GOLD +25 / HOT MEAL +30; 29-73% of all hands late | run3d.js:361-364 | PARTIAL | 2 | quiet auto-reward; T4 |
| PRG-3.11 | One offer left and a setting on: auto-take it | | main.js:35573 | None | none | MISSING | 0 | keep |
| PRG-3.12 | Rolls seeded per level ("lv n"); reopening shows the same hand; roll log for leaderboards | | buildplan.js:9706-9710, main.js:35538-35541 | Math.random each time | run3d.js:346 | N/A | 0 | no leaderboards; keep |
| PRG-3.13 | Full slots: "new" tickets drop out; "No moves left to learn" note | | buildplan.js:9727-9728, main.js:43917-43928 | New weapons only while a slot is free; no note | run3d.js:324 | MATCH | 0 | keep |

## PRG.4 Rarity
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-4.01 | 5 tiers, colours grey / green / blue / purple / gold, rolled per card | | rules.js:3990-3992, buildplan.js:9617 | Same 5 names and colours, per card | tuning.js:375-381, run3d.js:351-359 | MATCH | 0 | keep |
| PRG-4.02 | Base weights 70 / 24 / 5 / 0.9 / 0.12 | | buildplan.js:9632 | 62 / 24 / 10 / 3.4 / 0.6 | tuning.js:376-380 | PARTIAL | 1 | PB weights; T4 |
| PRG-4.03 | Ramp: power = level + luck/8 + 12 x (zone - 1); Rare fades in 3-10, Epic 8-18, Legendary 14-26 (none Rare+ at L2) | ★ | buildplan.js:9630-9632 | Flat from L1: 0-6 Rare+ in the first 10 hands; Legendaries before 5:00 | run3d.js:367-374 | MISSING | 2 | RAMP knob; T4 |
| PRG-4.04 | Luck shapes the curve: common /(1+s), uncommon x(1+s/2), rare (1+s)^2, epic ^3, legendary ^4 | | buildplan.js:9632 | Every non-common weight x(1 + 1.5 x luck) alike | run3d.js:368-372 | PARTIAL | 1 | power-law luck; T4 |
| PRG-4.05 | Rarity multiplies THIS card's numbers x1 / 1.2 / 1.45 / 1.75 / 2.1 | ★ | rules.js:3992, buildplan.js:9887-9890 | Card step unchanged; Uncommon+ adds a random unrelated BONUS (x0.5 to x2 of a shrine boost) | run3d.js:351-359, :3082-3099 | PARTIAL | 2 | scale the card; T4 |
| PRG-4.06 | Move level: flat +8% damage plus 2 random stats from its archetype (3 at Epic+): dmg +22%, cd -8% (cap -25%), area +15%, speed +15%, dur +20%, crit +5%, +1 shot (+2 Epic+), +1 pierce | ★ | moves.js:101886-101977 | Fixed hand-made steps per weapon (levels 2-5 own, 6-8 from WEAPON_LEVELS) | tuning.js:223-250, run3d.js:281-287 | PARTIAL | 2 | keep steps, x rarity, Epic+ extra step; T4 |
| PRG-4.07 | Passive card = per-level value x rarity (area +10% common to +21% legendary) | | buildplan.js:9887-9890, rules.js:5302-5528 | Fixed +10% (or +1 armor) a level | tuning.js:173-200 | PARTIAL | 1 | x rarity; T4 |
| PRG-4.08 | New moves carry no rarity (shown as "Move") | | buildplan.js:9695-9704, main.js:43804 | New-weapon cards roll rarity and a BONUS | run3d.js:351 | PARTIAL | 0 | no rarity on NEW; T4 |
| PRG-4.09 | Minimum-rarity floor and an availability mask (chests, altars, free chests ask for Uncommon+ etc.) | | buildplan.js:9619-9632 | Golden shrine = x2 strength tagged LEGENDARY; no floors | run3d.js:3141 | PARTIAL | 1 | floors per source; T5 |
| PRG-4.10 | One rarity function feeds cards, items (+10 luck), shop, altars, blessings | | buildplan.js:10040, :9984 (Ap) | Three tables: cards (LOOT3D 5 tiers), items (ITEMS3D 4 tiers, no uncommon), shrines x1/x2 | tuning.js:300, :375-382, items3d.js:58-66 | PARTIAL | 1 | one RARITY3D; T4 |

## PRG.5 Reroll / skip / banish
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-5.01 | Per run: reroll 2, skip 2, banish 1, + Lab levels (up to +6 each) + hero mastery perks (+1 each) | ★ | main.js:33741 | None in 3D; the 2D shop rows are hidden (SHOP_SKIP); DECISIONS 14.5 open | front3d.js:240-244 | MISSING | 3 | RUNTOOLS3D 2/2/1; PB3 |
| PRG-5.02 | Reroll redraws the whole hand from the same pool | | main.js:35580-35583 | None | none | MISSING | 2 | with 5.01; PB3 |
| PRG-5.03 | Skip takes nothing and pays max(10 x zone, 20% of the chest price) gold | | main.js:35585 | None | none | MISSING | 2 | SKIP_GOLD; PB3 |
| PRG-5.04 | Banish: two taps with an outline; the key is gone for the run; an upgrade banish freezes that move ("stays at Lv n"); banish a whole kit; banished items leave the chest pool too | | main.js:35581-35584, :43841-43860, buildplan.js:10037 | None | none | MISSING | 2 | NEVER AGAIN; PB3 |
| PRG-5.05 | Profile exclusions (item archive, moves off, Lab off) keep things out of every run | | main.js:33615 (itemsOff, movesOff) | None | none | MISSING | 0 | later; keep |
| PRG-5.06 | Buttons show the count left, grey out at 0, have keys and pad buttons | | main.js:43862-43905, :43937-43941 | None | none | MISSING | 1 | console keys; T6 |
| PRG-5.07 | Lab prices: reroll 100, 145, 200, 280, 390, 550 dust | | rules.js:5640-5864 (notes) | 2D data: DO-OVER 1000, NO THANKS 100, NEVER AGAIN 100 (+2 each a rank), hidden in 3D | src/snack/data.js:92-97 | PARTIAL | 1 | Lab machines; PB3 |

## PRG.6 Card information
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-6.01 | Exact numbers on every line ("+22% damage", "-8% cooldown"), already rarity-scaled | ★ | buildplan.js:9863-9900, moves.js:101880-101884 | One plain line; damage adds say "Hits harder" with no number | tuning.js:254-270, run3d.js:296-299 | PARTIAL | 1 | numbers in plain words (F9); T4 |
| PRG-6.02 | "Level a -> b (max m)", "Fusion star a -> b" | | buildplan.js:9866-9879 | Tag "LV n" | run3d.js:322 | PARTIAL | 1 | "LV 3 > 4 OF 8"; T6 |
| PRG-6.03 | Before -> after stat rows on move cards (2 rows for a new move) | | buildplan.js:14787-14815 | None | none | MISSING | 1 | before/after; T6 |
| PRG-6.04 | "Affects: your moves" / "None of your moves use it" for class damage, projectiles, shot speed, area, duration (cards and item tips) | ★ | buildplan.js:10051-10066, main.js:43790-43796 | None: a LENS card shows even with no shooting weapon | none | MISSING | 2 | "Helps: X" / "None of your weapons use this"; T4 |
| PRG-6.05 | Fusion hints on the card: "X is ready (with Y)", "Closer to X: Lv n/8", "Fusion X: missing Y" | | main.js:38442-38466 | "(evolves X)" on a new partner passive; toasts at max ("ADD LENS TO EVOLVE") | run3d.js:338-343, :290-294, :310-313 | PARTIAL | 1 | progress line; T4 |
| PRG-6.06 | NEW / NEW (vitamin) / UPGRADE tag; new move shows type, class, archetype | | main.js:43800-43815 | NEW! / LV n tags | run3d.js:322, :328, :343 | MATCH | 0 | keep |
| PRG-6.07 | Your build as a chip row under the cards (moves with levels, vitamins) | | main.js:43942-43970 | Gear bar sits behind the overlay | hud3d.js:275-280, :433-448 | PARTIAL | 1 | build row in panel; T6 |
| PRG-6.08 | Number keys 1-N, Enter, reroll / skip / banish hotkeys | | main.js:43915-43941 | Keys 1-4 | hud3d.js:450-453 | MATCH | 0 | keep |

## PRG.7 Slots and caps
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-7.01 | Move slots 3, a 4th from the Lab | | main.js:33889 | 5 weapons | tuning.js:27 | DIFFERENT | 0 | keep (DECISIONS F20) |
| PRG-7.02 | Passive slots 3, +1 +1 from the Lab | | main.js:33889 | 5 passives | tuning.js:27 | DIFFERENT | 0 | keep (F20) |
| PRG-7.03 | Move max level 8 (10 with an item); fusions 5 stars; ups past 8 are stored | | dexmoves.js:2587, moves.js:101936 | Weapons max 8; evolved weapons stop | tuning.js:28 | MATCH | 0 | keep |
| PRG-7.04 | Passive max level 10 (12 with an item) | | dexmoves.js:2593 | Passives max 5 | tuning.js:174-190 | PARTIAL | 1 | consider 8; T4 |
| PRG-7.05 | Build length ~53 picks (3 moves x8 + 3 passives x10), then training levels | | derived | ~64 picks (5 weapons x8 + 5 passives x5), maxed by ~L55-60 (bot: L62 all maxed) | derived; bot run | PARTIAL | 1 | with 3.10; T4 |
| PRG-7.06 | Stat rule: add within a source group, multiply across groups; penalties alone (detail in COMBAT) | | boss.js:270 | Every source multiplies (`*=` helpers) | items3d.js:19-23, run3d.js:3082-3099 | PARTIAL | 2 | STATS3D groups; T4 |

## PRG.8 Luck
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-8.01 | Luck in points from 0: vitamin +10 a level, Lab +5, training +2; luckMult = 1 + luck/100 | | rules.js:5302-5528, buildplan.js:1877 | Luck as a fraction: LUCKY SPOON +0.1 a rank (x3), LUCKY PENNY item +0.1; no luck passive in the 3D card pool | data.js:82-83, items3d.js:30, run3d.js:201 | PARTIAL | 1 | luck passive in pool; T4 |
| PRG-8.02 | Luck is read in many places: card rarity, items (+10), chest price (up to -25%), cursed chest odds, altar gold odds, Snorlax, rocks, kill power-ups | | buildplan.js:9619-9632, :7846, :8611, :8690, :8745, :7785 | 4th card, card rarity, chest 3/5 rewards x(1 + luck), item rarity | run3d.js:347, :368, :1665, items3d.js:58 | PARTIAL | 1 | chest discount, shrine gold; T4 |
| PRG-8.03 | Loaded dice: a passive that rolls a random passive's stat | | rules.js:5520-5528 | None | none | MISSING | 0 | keep |

## PRG.9 The kill streak
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-9.01 | Streak: +1 a kill, breaks after 3 s, timer frozen in menus, horde kills do not count, best streak kept | ★ | main.js:34268-34270, :36265, :36672 | None | none | MISSING | 3 | STREAK3D; T5 |
| PRG-9.02 | Milestones 10, 25, 50, 100, 150, 200, 300, 400, 500, 750, 1000 once a run: gold (3 + 0.04n) x zone; 25+ a 4 s magnet; 50+ heal 15% | | main.js:34271-34279 | None | none | MISSING | 2 | same marks; T5 |
| PRG-9.03 | Streak HUD counter; a sound that rises per kill; a milestone sound, ring and burst | | main.js:42755, :34269, :34278 | None | none | MISSING | 1 | combo counter; T6 |
| PRG-9.04 | An item that scales attack speed with the live streak (+1.5% per 10, cap +25%) | | progression.md 1.5 (main.js) | None | none | MISSING | 0 | later; keep |

## PRG.10 Gold and coins
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-10.01 | Kill gold: 0.2 x gold stat a kill on a fractional accumulator (no luck involved) | | moves.js:95394, :96241-96244 | 10% chance of a 1-coin drop a kill; bot: 1,077 kills by 5:00 | tuning.js:383, run3d.js:647 | PARTIAL | 1 | accumulator, 0.15-0.2; T4 |
| PRG-10.02 | Gold scales with the zone: streak, skip, rocks, Snorlax, coin looks, shop and chest floors | | main.js:34272, :35585, buildplan.js:8690, :8743, :7666 | Tier gold x1 / 1.4 / 1.8 on every coin; stage gold mods never set in 3D (always street) | tuning.js:344-348, run3d.js:211, :415 | PARTIAL | 1 | stage gold mod; T5 |
| PRG-10.03 | Gold rocks (14 a zone): 6-14 x max(zone, chest price/90) gold, 15% x luck a power-up | | buildplan.js:8020, :8742-8746 | ~80 pots a map: 2-5 coins + a table (bag 12, medkit 8, gem 8, vacuum 2 of 100) | tuning.js:368-373, run3d.js:2898-2910, :2867 | MATCH | 0 | keep |
| PRG-10.04 | Gold stat: nugget passive +15% a level, Lab +8%, greed altar +25%, cursed passive +6% a level | | rules.js:5302-5528, buildplan.js:8630-8640 | PIGGY BANK shop +10% a rank, PIGGY item +10%; greed passive not in the 3D pool | data.js:86, items3d.js:36, run3d.js:201 | PARTIAL | 0 | keep |
| PRG-10.05 | Run gold is separate from the meta currency: Pokédollars die with the run, stardust is earned at the end | | main.js:34060-34062, rules.js:8263 | One currency: every coin goes to the shop wallet as you grab it; paid chests spend the wallet | run3d.js:414-419, :2940, profile.js:143-149 | DIFFERENT | 2 | ask Mark: run gold vs wallet (F4, B6); PB4 |
| PRG-10.06 | Decline a chest item to sell it: max(10 / 18 / 30 / 50 / 90 x zone, ...) gold by rarity | | main.js:35815-35828, buildplan.js:7664-7667 | None | none | MISSING | 1 | SELL key on chest; PB4 |
| PRG-10.07 | Measured income (PB estimate): ~0.2 gold a kill, about 380 by 7:00 at our kill count | | derived from moves.js:95394 | Bot (Danny, T1): run gold 1 / 5 / 22 / 64 / 158 / 252 at 0:30 / 1 / 2 / 3 / 5 / 7 after 3 chests (60 gold); 1,197 at the end | tools/bot3d.js run | PARTIAL | 1 | retune with 10.01; T4 |

## PRG.11 Chests
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-11.01 | Paid chest price 18 x (1.22^n + steps/30) x 1.12^(n-12): 18, 43, 69, 96, 124, 154, 185, 219, 256, 297, 341 (11th), 2,206 (16th); first 10 cost 1,461 | ★ | buildplan.js:7645-7652, :9588 | 12 + 8 each: 12, 20, 28 ... 84 (10th); first 10 cost 480 | tuning.js:365-366, run3d.js:2940 | PARTIAL | 2 | steep CHEST_PRICE curve; PB4 |
| PRG-11.02 | Chest price discounts: luck up to -25% (luck/400), big-nugget item -8% a stack to -40%, relics | | buildplan.js:7844-7847 | SKELETON KEY: 20% a chest is free (stacks 1 - 0.8^n) | items3d.js:48, run3d.js:2933 | PARTIAL | 0 | keep key; T4 |
| PRG-11.03 | A paid chest offers 3 items to pick 1 (or sell); a free chest 1 item, Uncommon+ | | buildplan.js:8851-8852, main.js:35798-35828 | Paid chest: 1 random item, 60 / 28 / 10 / 2, plus 0-4 gold | run3d.js:1659-1663, tuning.js:300 | PARTIAL | 2 | pick 1 of 3; PB4 |
| PRG-11.04 | Free chests: 3 placed a zone, the FIRST elite of each zone, challenge wins, alpha kills, events; free ones do not raise the price | ★ | moves.js:96249, buildplan.js:8036, :8839 | Every golden snack (~14 a run) drops a chest of weapon ranks; challenge shrines (4) drop item chests | run3d.js:644, :631, tuning.js:100-122 | PARTIAL | 1 | first golden snack = sure chest; T5 |
| PRG-11.05 | Cursed chest: free, Rare+ floor at 40% x luck (cap 80%) else Uncommon; +5% difficulty for the run; an ambush | | buildplan.js:8610-8615 | None | none | MISSING | 1 | SPICY CHEST dare; PB4 |
| PRG-11.06 | Item roll weights: items tagged with your type x4, other tagged x0.35; damage 2, alt 1, utility .75, defence .45 | | buildplan.js:10006-10011, :10049 | Uniform inside a rarity | items3d.js:58-72 | PARTIAL | 1 | hero / damage weights; T4 |
| PRG-11.07 | Item pity: after 3 chests with no damage/alt item the next roll is damage-only | | main.js:35809, :35816, buildplan.js:10045-10048 | None | none | MISSING | 1 | ITEM_PITY 3; T4 |
| PRG-11.08 | Chests hold items only; moves come from levels and fusion | | buildplan.js:10035-10049 | Golden / boss chests give 1 / 3 / 5 weapon or passive ranks and the evolution; paid and challenge chests give items | run3d.js:1658-1694 | DIFFERENT | 0 | keep (B4, F3) |
| PRG-11.09 | Nothing left to give: gold instead (x2 rarity price) | | main.js:35809-35813 | Ranks stop; only the chest gold | run3d.js:1686, :1691 | MATCH | 0 | keep |
| PRG-11.10 | Chests a zone: 14 paid, 3 free, 2 cursed (x map area), +2 a dowsing-machine level | | buildplan.js:8019-8045 | ~40 paid a map (x LOOT_K on the jungle), 6-10 opened a stage | run3d.js:2866-2869 | PARTIAL | 1 | fewer, dearer; PB4 |
| PRG-11.11 | Chests wait in a queue while a level-up is open; 1.7 s busy after opening | | main.js:35799-35805, buildplan.js:8852 | Chest opens at once; levels wait for it | run3d.js:1573, :1711 | MATCH | 0 | keep |

## PRG.12 Shops and NPC services in a run (placement: RUN domain)
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-12.01 | Shop NPC: 4 items a zone; price 80 / 130 / 220 / 400 / 750 x 2.2^(zone-1); after 2 + chests/3 buys each buy inflates by rarity x1.15 to x2 | | buildplan.js:10387-10411, main.js:33517-33522 | No in-run shop; the SHOP is a menu of permanent upgrades | front3d.js:238-260 | MISSING | 2 | SNACK CART stall; PB4 |
| PRG-12.02 | Shop restock: 0.5 x 80 x 2.2^(zone-1) x 1.5^rerolls | | main.js:35842-35849 | None | none | MISSING | 1 | with 12.01; PB4 |
| PRG-12.03 | Clone one of your items, once a zone | | buildplan.js:8647-8655, main.js:35857 | None | none | MISSING | 1 | COPY MACHINE; PB4 |
| PRG-12.04 | Forget a move or passive; learn a "lesson" move | | buildplan.js:8656, :9836-9850 | None | none | MISSING | 1 | respec booth; PB4 |
| PRG-12.05 | Swap one stat for another | | buildplan.js:8433, :8665 | None | none | MISSING | 0 | keep |
| PRG-12.06 | Free a caged creature: 20 + 10 x zone gold, +50% of a level and research | | buildplan.js:8496-8498, :8731-8741 | None | none | MISSING | 1 | RESCUE cage (kid-safe); PB4 |
| PRG-12.07 | Sleeper: 50% x luck (cap 85%) a blessing, else gold max(30 x zone, 50% of chest price) | | buildplan.js:8688-8699 | None | none | MISSING | 1 | sleepy NPC gift; PB4 |
| PRG-12.08 | XP magnet NPC: pulls all XP for 5 s | | buildplan.js:8700-8702 | SNACK VACUUM pickup | run3d.js:1562 | PARTIAL | 0 | keep |
| PRG-12.09 | Berry bushes heal 50% once (5 a zone) | | buildplan.js:8703-8705 | Medkits from crates and pots (35 HP) | tuning.js:440-448 | PARTIAL | 0 | keep |
| PRG-12.10 | Slot machine (40 x 2^(zone-1) x 1.08^spins, pity counter) | | buildplan.js:4669-4675, main.js:35970-35997 | None | none | N/A | 0 | gambling excluded (kids) |
| PRG-12.11 | Charge altars by tier: charge 8 / 14 / 22 / 35 s, min rarity 0-3, offers 3/3/3/4, picks 1/1/1/2; tiers 15% epic, 30% uncommon, gold min(0.3, 0.2 sqrt(luck)) | | buildplan.js:7693-7700, :7785-7797 | Charge shrines: 3 s flat, 20% golden (x2 strength), 3 boosts pick 1 | run3d.js:3119-3127, :3137-3154, district3d.js:103 | PARTIAL | 2 | SHRINE3D tiers; T5 |
| PRG-12.12 | Fusion machine: join two max moves | | buildplan.js:8678, main.js:38442 | Evolutions from golden chests | run3d.js:1581-1592 | DIFFERENT | 0 | keep (B4; Decision 11 later) |

## PRG.13 Rewards that scale with your level
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-13.01 | Rewards pay a share of xpNext: 35% (golden fish, beast gift, an event), 30% (blackout, bird), 50% (cage), 8% (bowling), 6% (presents) | ★ | main.js:10504, :10987, :11135, :11499, :11805, :12335, :23970, buildplan.js:8737 | Fixed: miniboss 200 raw, boss 240 raw, pot gem 24 raw (x0.4) | run3d.js:642, :2372, :2905 | MISSING | 2 | XP_SHARE rewards; T5 |
| PRG-13.02 | Rare Candy: instant level that keeps your bar (xp capped at 99% of the new need); alpha drop; +2 levels from a start bag | | dexmoves.js:2746-2747, moves.js:96205, main.js:33866 | None | none | MISSING | 1 | GOLD STAR candy from minibosses; T5 |
| PRG-13.03 | Gold rewards sized to the chest price (skip 20%, sleeper 50%, rocks chest/90) | | main.js:35585, buildplan.js:8690, :8743 | Fixed: BAG OF GOLD 25, coin bag 10-20, chest gold 15-40 / 120-200 | run3d.js:362, :1560, tuning.js:429-431 | MISSING | 1 | gold as share of price; PB4 |

## PRG.14 The power curve against enemy scaling
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-14.01 | Enemy HP by clock: zone 1 x1 -> x4.3 (5:00) -> x14.8 (10:00); zone bases 1 / 5.5 / 13; smooth | ★ | rules.js:8734 | WAVES steps 1.0 -> 2.4 x ARMED / SPICY mix: ~x5.4 by 7:00 | tuning.js:76-92, :332-340, run3d.js:447-468 | PARTIAL | 2 | smooth growth; T4 |
| PRG-14.02 | Player DPS grows roughly with enemy HP (a focused build ~x15 by 10:00, inferred) | | progression.md 1.4 (inferred) | All-target DPS ~13 (0:30) -> ~1,200 (5:00) -> ~7,500 (7:00): x90 then x580 against x5.4 toughness | progression_runs.md 2.6 | PARTIAL | 3 | STATS3D + curve; T4 |
| PRG-14.03 | Level pace: Lv2 at 0:20, Lv15 at 2:33 (playtest); gaps grow slowly and steadily | | progression.md 1.1 | Median L3 / 5 / 8 / 17 / 24 / 46 at 0:30 / 1 / 2 / 3:30 / 5 / 7; new bot run L2 / 4 / 7 / 10 / 20 / 32 (portal 5:00), L20 -> L62 in the arena | progression_runs.md; tools/bot3d.js | PARTIAL | 2 | P5 bands; T4 |
| PRG-14.04 | Elites scale by clock (x4.5 HP), not by your level | | enemies.js:13846 | Golden snack HP = base x stage x max(8, your level) (VS rule) | tuning.js:126-127, run3d.js:469-474 | PARTIAL | 1 | clock-based elites; T4 |
| PRG-14.05 | Boss HP from your damage (detail in BOSS / RUN domains) | | boss.js (notes) | Boss and miniboss HP x max(12, level): Kings 77-1,460 s | run3d.js:1763 | PARTIAL | 3 | phase F fix; F |

## PRG.15 End-of-run currency
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-15.01 | Stardust = kills on a falling scale + time/12 s (cap 30 min) + overtime + 60 a zone + 60 a boss + 10 an alpha + 300 a win, x(1 + 0.5 tier); ~800-1,000 a win | ★ | rules.js:8263 | No formula: grabbed coins are the wallet; bot run banked 1,197 gold (Tier 1) | run3d.js:414-419, :2841-2853 | DIFFERENT | 1 | add a small win/boss bonus (F4); PB4 |
| PRG-15.02 | Tier multiplies the payout (+50% a tier) | | rules.js:8263 | Tier gold x1.4 / x1.8 on every coin | tuning.js:344-348 | MATCH | 0 | keep |
| PRG-15.03 | Retire with honour from a portal: end now for +X% dust | | buildplan.js:8433-8436 | None | none | MISSING | 0 | keep |
| PRG-15.04 | Run score: kills x2 + time x3 + damage/200 + 1,500 a zone + 800 a boss + 6,000 a win, x tier | | rules.js:8263 (nr) | Results show time, level, kills, gold, best time | hud3d.js:470-479 | PARTIAL | 1 | a SCORE line; T6 |
| PRG-15.05 | Hero mastery XP a run (8/min + 2 sqrt(kills) + 15 a boss + win) unlocks perks (+1 reroll, +1 skip, +1 banish ...) | | cosmetics.js:1322-1387 | None (heroes are bought) | data.js:44-49 | MISSING | 1 | meta domain; PB5 |

## PRG.16 Curses and opt-in risk inside a run
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PRG-16.01 | Greed altar (1 a zone): +20% difficulty, +25% XP, +25% gold for the run | ★ | buildplan.js:8630-8643 | None | none | MISSING | 2 | GREEDY GNOME; T5 |
| PRG-16.02 | Cursed altar: +15% enemies, +10% difficulty for a Rare+ item | | buildplan.js:8619-8629 | None | none | MISSING | 1 | dare altar; T5 |
| PRG-16.03 | Cursed passive in the card pool: +12% difficulty, +6% XP and gold a level | | rules.js:5302-5528 (cursed) | TOUGH CROWD (shop): +10% HP, +5% speed, +10% crowd a rank, no reward | data.js:88-89, run3d.js:449-453, :2433 | PARTIAL | 1 | give it XP + gold; T5 |
| PRG-16.04 | Lure passive: +18% elite spawns a level (more elite XP) | | rules.js:5302-5528 (super-lure) | None | none | MISSING | 0 | keep |
| PRG-16.05 | Roar totem: up to 3 roars, guardian tougher with escorts, +1 free chest each (RUN domain) | | buildplan.js:8448-8456 | None | none | MISSING | 1 | DARE BELL; T5 |
| PRG-16.06 | White Flute (Lab toggle): +12% enemies, +10% XP, +5 luck a level | | rules.js:5640-5864 (notes) | TOUGH CROWD only, no XP or luck back | data.js:88-89 | PARTIAL | 1 | SPICY MODE toggle; PB4 |

## Ours only
| ID | What we have | Evidence | Keep / note |
|---|---|---|---|
| PRG-O.01 | Weapon EVOLUTIONS from golden chests with a big slow-mo moment and banner | run3d.js:1670-1681, :1715-1726 | Keep (B4); add the card progress line (6.05) |
| PRG-O.02 | Golden snacks: timed elite set pieces (~14 a run) that each drop a chest | tuning.js:100-122, run3d.js:2805-2809 | Keep, but make the first one a sure chest and keep the rest XP-rich |
| PRG-O.03 | A level-up fires that weapon at once (FIRE_ON_LEVEL) | tuning.js:276, run3d.js:287 | Keep: instant payoff |
| PRG-O.04 | The chest window: charge, lid flies, the prize rolls in midair, rarity reveal (F8) | hud3d.js:146-267 | Keep; scored no gap in the critique |
| PRG-O.05 | 21 kid-friendly stacking items with diminishing proc stacks (1 - (1-p)^n) | items3d.js:26-49 | Keep; add type / damage weights |
| PRG-O.06 | Power lines in plain words, checked at 46 characters (F9) | tuning.js:173-200, tests | Keep; numbers fit inside the rule |
| PRG-O.07 | VS wall bridge: on a wall level every gem counts x2 | tuning.js:38, run3d.js:401 | Drop with the smooth curve |
| PRG-O.08 | Snack RANKS: ARMED / SPICY spawn later, worth x2 / x3 XP, with a banner | tuning.js:332-340, run3d.js:463-468 | Keep: a visible XP ramp |
| PRG-O.09 | Hero growth every 10 levels with a call-out toast | tuning.js:396-421 | Keep |
| PRG-O.10 | Crates every 16 s and ~80 smashable pots with a drop table | tuning.js:368-373, :436-448 | Keep: a steady small-reward heartbeat |
| PRG-O.11 | One wallet: every coin grabbed builds Danny's Lab live (F15) | run3d.js:417, profile.js:143 | Keep the feel; decide whether chests should spend it (10.05) |
| PRG-O.12 | OVERTIME pays +5 gold every 5 s you survive | tuning.js:145-146, run3d.js:2428-2429 | Keep |
| PRG-O.13 | Maxed weapon toasts name the partner passive ("ADD LENS TO EVOLVE IT") | run3d.js:290-294, :310-313 | Keep; move it onto the card too |

## Summary
- Markers: 128 (PRG-1 14, PRG-2 14, PRG-3 13, PRG-4 10, PRG-5 7, PRG-6 8, PRG-7 6, PRG-8 3, PRG-9 4, PRG-10 7, PRG-11 11, PRG-12 12, PRG-13 3, PRG-14 5, PRG-15 5, PRG-16 6); 13 ours-only.
- By status: MATCH 15, PARTIAL 61, DIFFERENT 6, MISSING 44, N/A 2.
- ★ core essentials (19, 15%): 1.01 smooth XP curve PARTIAL; 1.06 early chunk factor MISSING; 2.01 four gem looks PARTIAL; 3.02 ticket pool PARTIAL; 3.06 forced move card MISSING; 3.10 quiet empty-hand reward PARTIAL; 4.03 rarity ramp MISSING; 4.05 rarity scales the card PARTIAL; 4.06 rolled upgrades with +8% base PARTIAL; 5.01 reroll / skip / banish MISSING; 6.01 exact numbers PARTIAL; 6.04 "none of your moves use it" MISSING; 9.01 kill streak MISSING; 11.01 steep chest price PARTIAL; 11.04 free chest from the first elite PARTIAL; 13.01 share-of-level rewards MISSING; 14.01 smooth enemy HP growth PARTIAL; 15.01 end-of-run stardust DIFFERENT; 16.01 greed altar MISSING.
- Top 10 gaps, by impact on feel:
  1. PRG-14.02: our damage outgrows snack toughness 20-100 fold (x580 vs x5.4); fix the stat rule and curve.
  2. PRG-3.06 / 3.02: flat hand; your signature weapon is in 21% of hands; tickets + a forced weapon card.
  3. PRG-2.14: every gem vacuumed at the King warp (11 card windows in 5 s); nearby gems only.
  4. PRG-5.01: no reroll / skip / banish in 3D (2 / 2 / 1 + Lab).
  5. PRG-4.03 / 4.05: rarity is flat from L1 and adds an unrelated bonus; ramp it and scale the card.
  6. PRG-9.01: no kill streak (3 s window, milestone gold / magnet / heal).
  7. PRG-1.01 / 1.06: VS walls instead of a smooth curve; no early chunk factor.
  8. PRG-3.10: 29-73% of late hands are a gold / heal window; reward empty levels quietly.
  9. PRG-6.04: no "helps / none of your weapons use this" line, so trap picks stay.
  10. PRG-13.01 / 11.01: fixed XP and gold rewards and a cheap linear chest price (480 for 10 vs 1,461).
- Our 5 biggest strengths here:
  1. Evolutions from golden chests with a real moment (PRG-O.01).
  2. The chest window roll and reveal (PRG-O.04).
  3. Plain-word powers with a tested length rule (PRG-O.06).
  4. Visible XP ramp through ARMED / SPICY ranks and hero growth call-outs (PRG-O.08, O.09).
  5. A steady small-reward heartbeat: pots, crates, golden snacks, overtime gold, all feeding the lab (PRG-O.10 to O.12).
