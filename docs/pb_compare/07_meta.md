# Meta progression, modes, save, settings and accessibility: PokéBonk vs Portion Control
Scope: everything outside a single run: currencies, the Lab vs our SHOP and Danny's Lab, roster and collection, mastery, item unlocks, quests and live layers, pre-run setup, records, modes, the save, settings, accessibility, onboarding, the online layer and money. Read: PB `rules.js` (Lab 5612-5870, quests 5948+, tasks / bag / shop / medals / seasons 7729-8420), `buildplan.js` (profile 12173-12385, settle 12600-12700, buys 12940-13370), `cosmetics.js` (friendship 1295-1387, mutation 3375-3420, pass 4535 / 4862), `main.js` (hints 19027-19140, coach 19256-19660, run setup 33456-33736), `menus.js` (guide 1843-2808, tours 4891-5600, settings 35700-36040), `offline-backend.js.js`, plus `pass.js`, `daycare.js`, `training*.js`, `bossrush.js`, `expedition.js`, `maint.js`. Ours: `src3d/front3d.js`, `lab3d.js`, `main3d.js`, `engine3d.js`, `hud3d.js`, `run3d.js` (meta hooks), `src/snack/profile.js`, `data.js`, `tuning.js`, `achievements.js`, `docs/DECISIONS.md`, `itch/PAGE.md`.
Confidence: high for numbers read from tables and formulas (Lab, friendship, medals, tasks, dust). `offline-backend.js.js` is the offline port's shim (a third party), so the save SHAPE is PB's but the storage key and the missing cloud are the port's; upstream PB saves to its server. Our gold-per-run (~130) is a tuning note, not measured in 3D.

## Sub-areas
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

## META-1 Meta loop and currencies
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-1.01 | Two currencies: in-run money buys balls and shop items; Stardust, the meta currency, is paid once at the end | ★ | `rules.js:8263`, `buildplan.js:12940` | One GOLD: each coin banks to the shop wallet at pickup; chests spend that same wallet mid-run | `src3d/run3d.js:414-418`, `run3d.js:2936-2940`, `src/snack/profile.js:143-153` | PARTIAL | 2 | Decide one wallet vs a run-end Lab payout; PB6 |
| META-1.02 | Run-end formula: kills on a falling scale (0.04 each to 5k, 0.012 to 40k), +1 per 12 s (cap 30 min), +60 per extra zone, +60 per boss, +10 per alpha, +300 win, x(1 + 0.5 x tier) | | `rules.js:8253`, `rules.js:8263` | No end payout; wealth = coins picked up minus chests bought; tier scales coins x1 / 1.4 / 1.8 | `src/snack/tuning.js:344-347`, `run3d.js:415` | PARTIAL | 2 | Add a run-end bonus (stage, king, win, tier); PB6 |
| META-1.03 | "Win or lose, you always take something" | | `menus.js:2470-2474` | Coins are banked at pickup, so a loss keeps them | `profile.js:143-148` | MATCH | 0 | keep |
| META-1.04 | Results itemise the payout: run dust, shiny dust, medal dust, new-best flags, friendship gain, task progress, who joined | ★ | `buildplan.js:12672-12700` | Results list time, level, kills, gold, best, tier unlocked; no breakdown, no NEW BEST flag, no "what you can buy now" | `src3d/hud3d.js:470-489` | PARTIAL | 2 | Itemised results + NEW BEST + next buy; T6 |
| META-1.05 | Rare second currency (Bonkoins): at most 3 a run, from guardians and legendaries, spent on Treasures | | `menus.js:2470-2474` | None | none | MISSING | 1 | Optional; keep one currency; PB6 |
| META-1.06 | Endless retire bonus: dust x1.5 if you retire after 40 min | | `rules.js:8264`, `rules.js:8900-8903` | No endless mode in 3D | none | MISSING | 1 | With Survival; PB6 |
| META-1.07 | Unlock pace: Lab 27 rows, 137 levels, ~90,300 dust; items ~96,300; ~800-1,000 dust a won run, so ~200 runs to own all | | `rules.js:5612-5864`, `rules.js:5885` | SHOP 16 rows, 48 ranks, ~49,000 gold (fee formula x0.5); ~130 gold banked a run (note) means ~375 runs | `data.js:59-91`, `profile.js:108-115`, `tuning.js:448-451` | PARTIAL | 2 | Measure gold/run with a bot; retune PRICE_SCALE; PB6 |
| META-1.08 | First run buys several things: cheapest Lab levels are 70-100 dust against ~800 a run | | `rules.js:5662`, `rules.js:5737` | Cheapest ranks 100-170 gold; a first 3D run likely affords one or none after chests | `profile.js:108-115` | PARTIAL | 2 | Guarantee 2-3 buys after run 1; PB6 |
| META-1.09 | A separate score for boards: kills x2 + time x3 + damage/200 + stage x1,500 + bosses x800 + win 6,000, x tier | | `rules.js:8265` | No score; RANK = 1 + wins weighted 1 / 2 / 3 by tier | `src3d/front3d.js:71` | PARTIAL | 1 | Local score on results; PB6 |
| META-1.10 | Anti-farm: time past 30 min pays only if kills keep up (2 kills a second) | | `rules.js:8256-8262` | OVERTIME pays +5 gold every few seconds with no cap | `tuning.js:145`, `run3d.js:2429` | PARTIAL | 1 | Cap overtime gold; PB6 |

## META-2 The Lab vs our SHOP and Danny's Lab
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-2.01 | The Lab: 27 permanent upgrades; price = round-to-5(base x growth^level x 0.85), growth 1.13-1.6 per row | ★ | `rules.js:5612-5615`, `rules.js:5640-5864` | SHOP: 19 PowerUps (16 shown); price = (base x (owned+1) + 20 x 1.1^all ranks) x 0.5, so every buy raises every price (VS rule) | `data.js:59-97`, `profile.js:108-115`, `tuning.js:451` | PARTIAL | 1 | Keep VS fee; deepen rows; PB6 |
| META-2.02 | Stat rows: damage +4% x8, HP +8 x8, speed +2.5% x6, XP +5% x6, gold +8% x6, luck +5 x6, pickup +0.6 x5, regen +0.2 x5, armour +2 x6, crit +1% x5, attack speed +2% x5, area +3% x5, ultimate +4% x5 | | `rules.js:5683-5825` | might +5% x5, HP +10 x3, regen +0.1/s x5, armour -1 x3, cooldown -2.5% x2, area +5% x2, shot speed x2, duration x2, +1 shot x1, move +5% x2, magnet +25% x2, luck x3, XP +3% x5, gold +10% x5 | `data.js:60-87` | PARTIAL | 1 | Same idea, shallower (2-5 levels vs 5-8); PB6 |
| META-2.03 | Run tools: Reroll / Skip / Banish +1 per level, 6 levels each (reroll 100 to 550) | ★ | `rules.js:5655-5675` | DO-OVER / NO THANKS / NEVER AGAIN exist (+2 a level, 5 levels) but are hidden: the 3D level-up has no reroll, skip or banish | `front3d.js:244`, `data.js:92-97`, DECISIONS 14.5 | MISSING | 3 | Build them, unhide the rows; T4 |
| META-2.04 | Fourth card choice (one level, ~2,550) | | `rules.js:5676-5682`, `main.js:35517` | Always 3 cards | none | MISSING | 2 | A Lab machine for a 4th card; T4 |
| META-2.05 | Extra slots bought: 4th move ~1,275; passive slots +1 / +1 (~1,020 / 2,550) | | `rules.js:5641-5654` | 5 weapons + 5 passives from the start | `tuning.js:27`, DECISIONS F20 | DIFFERENT | 1 | keep (F20) |
| META-2.06 | Start with a Max Revive (~4,250) | | `rules.js:5764-5770` | AMAZING GRACE (10,000 x 0.5 + fee) gives one revive; it has no station in Danny's Lab | `data.js:90`, `run3d.js:269`, `lab3d.js:19-35` | PARTIAL | 1 | Add a revive station; F |
| META-2.07 | White Flute: opt-in, +12% enemies, +10% XP, +5 luck a level; switch on or off for free | | `rules.js:5840-5857` | TOUGH CROWD: +10% HP and crowd, +5% speed a rank, no reward, only undone by REFUND ALL | `data.js:88`, `run3d.js:449-453` | PARTIAL | 2 | Pay XP + luck back; make it a toggle; PB6 |
| META-2.08 | Lab toggles: a maxed stat row can be switched off (labOff), the flute any time | | `rules.js:5866-5870`, `buildplan.js:12947-12952` | None; REFUND ALL is all or nothing | `front3d.js:276` | MISSING | 1 | Per-machine ON/OFF in the Lab; PB6 |
| META-2.09 | Collection rows: research +25%, ally slot 2 to 3, archive slots, wanted member, affinity (favourite odds, 18 levels) | | `rules.js:5771-5864` | None (no collection, allies or favourites) | none | MISSING | 1 | When allies / favourites exist; PB5 |
| META-2.10 | Bigger bag: bring 3 prep items, not 2 (~3,400) | | `rules.js:5826-5832` | No bag | none | MISSING | 1 | With the lunchbox (META-7.05); PB6 |
| META-2.11 | Lab is a menu page of icon tiles with pips and price | | `menus.js:2492-2512` | DANNY'S LAB: a walk-in 3D room, 15 machines that grow per level, a BUILD MOMENT on return, plus the quick SHOP list | `lab3d.js:19-35`, `lab3d.js:400-438`, `front3d.js:191-237` | DIFFERENT | 0 | keep (F15, F16) |
| META-2.12 | Lab total depth 137 levels; the late rows (archive, affinity, wanted) are long-term sinks | | `rules.js:5785`, `rules.js:5833`, `rules.js:5858` | 48 ranks; nothing to buy after ~49k gold | `data.js:59-97` | PARTIAL | 1 | Add long sinks (cosmetic machines); PB6 |

## META-3 Roster, unlocks and collection
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-3.01 | The League: ~386 members; each is unlocked by a challenge (win with X, defeat N), then shows up in runs to be caught | ★ | `menus.js:4931-4955`, `buildplan.js:12600-12608` | 3 heroes, all open; Victoria, Josh, Nayah hidden in code; no unlock chase in 3D | `front3d.js:77-86`, DECISIONS H1, 14.4 | DIFFERENT | 2 | In-run RESCUES unlock the hidden three (ask Mark); PB6 |
| META-3.02 | Three starters (1, 4, 7) unlocked at once; one is your partner | | `buildplan.js:12168`, `buildplan.js:12337-12340` | Danny, Kevin, Carlos open from the start | `front3d.js:78-82` | MATCH | 0 | keep |
| META-3.03 | Research: kills of a member fill its research; +25% per Lab level; research notebook and avatars | | `rules.js:5771-5777`, `menus.js:2667` | None in 3D (2D counts kills per family) | `profile.js:33` | MISSING | 1 | A "snack journal" of pops per snack; PB6 |
| META-3.04 | Collection extras: seen list, shinies with perks at 2 / 4 / 6 / 10 / 15 (+3 luck, +4% XP, +3% damage), forms, classics (+200 dust) | | `rules.js:8283-8316`, `buildplan.js:12600-12611` | Golden snacks exist in a run, nothing is collected | none | MISSING | 1 | Golden-snack sticker book with small perks; PB6 |
| META-3.05 | Wanted: mark a missing member so it shows sooner (3 Lab levels) | | `rules.js:5833-5839` | No catchable roster | none | N/A | 0 | Only if rescues arrive |
| META-3.06 | Per-member records: wins bitmask per tier, played list, per-member map and tier locks | | `buildplan.js:12857`, `buildplan.js:12611` | RUNS / WINS on the hero card are global, not per hero; only the last hero is saved | `front3d.js:292`, `front3d.js:30` | PARTIAL | 1 | Per-hero runs, wins, best; F |
| META-3.07 | Member card tabs: passive, moves, evolutions, Ultimate | | `menus.js:4936-4941` | Hero card: START weapon, ABILITY, PASSIVE growth, one line | `front3d.js:290-297` | MATCH | 0 | keep |
| META-3.08 | Looks: shiny skins, event and treasure skins, trainer looks | | `menus.js:2308`, `offline-backend.js.js:1127-1170` | "SKINS: CLASSIC" placeholder only | `front3d.js:297` | MISSING | 1 | Palette skins earned by wins; PB6 |
| META-3.09 | Allies: caught alphas join as support (2 slots, 3 with the Lab) | | `rules.js:5865` | None | none | MISSING | 1 | PB5 |

## META-4 Character mastery and the daycare
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-4.01 | Friendship per member: XP a run = 8/min + 2 x sqrt(kills) + 15 per boss (cap 12) + win 60 x (1 + tier) | ★ | `cosmetics.js:1322-1325` | No cross-run hero growth; HERO_GROWTH is in-run only (every 10 levels) | `tuning.js:396-420` | MISSING | 2 | Hero mastery levels; PB6 |
| META-4.02 | 30 levels; level L needs round-to-10(80 + 50 x L^1.5) XP | | `cosmetics.js:1295-1320` | None | none | MISSING | 1 | Copy the shape, our numbers; PB6 |
| META-4.03 | Perks at 3 / 6 / 8 / 11 / 13 / 16 / 18 / 20: +10 HP, +3% speed, +1 reroll, +2 armour, +1 skip, Ultimate +5%, +1 banish, +5% XP | | `cosmetics.js:1326-1387` | None | none | MISSING | 2 | 8 small perks per hero; PB6 |
| META-4.04 | Friendship gates: the Ultimate opens at Friendship 5 (about 3 good runs), mega / max path later | | `menus.js` ("Gánatela" string) | Hero ABILITY works from run 1 | `front3d.js:294-295`, DECISIONS F19 | PARTIAL | 1 | Keep the ability free; gate a cosmetic; PB6 |
| META-4.05 | Friendship gain shown on the results | | `buildplan.js:12672-12700` | None | none | MISSING | 1 | With META-4.01; PB6 |
| META-4.06 | Daycare: an idle place where guests earn friendship per hour, berries, jobs, decor comfort | | `daycare.js:505`, `daycare.js:1001-1189` | None | none | N/A | 0 | Real-time waiting loop; not for a kids' arcade |

## META-5 Item unlocks, archive and build tools
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-5.01 | 98 items start locked; buy each into the drop pool for 150-3,500 dust (96,300 total) | | `rules.js:5885`, `buildplan.js:12954-12957` | 3D: all 21 items and 23 weapons in the pool from run 1. 2D Snack Attack unlocks weapons and passives by 41 achievements (unused in 3D) | `src/snack/achievements.js:15`, `profile.js:163-179` | MISSING | 2 | Unlock part of the pool through achievements; PB6 |
| META-5.02 | Item Archive: exclude items from balls and shop; slots = 5 per Lab level + 1 per owned item | | `rules.js:5785-5791`, `rules.js:5888`, `buildplan.js:12985-12990` | None | none | MISSING | 1 | After banish exists; T4 |
| META-5.03 | Move filters per member (up to 40 moves off) and type filters | | `buildplan.js:12994-13015` | None; a hero's signature weapon never shows for others | DECISIONS H9 | PARTIAL | 1 | Later; T4 |
| META-5.04 | Favourites: mark moves; the Affinity row raises their odds by rarity | | `rules.js:5858-5864`, `rules.js:5622-5639` | None | none | MISSING | 1 | T4 |
| META-5.05 | Build presets and the Training Field: try a build at any level, no death | | `training_2.js:1066`, `training.js` | Dev hooks only (`?dev=1`, devWarp) | `main3d.js:122-129` | MISSING | 1 | A Lab "test range"; PB6 |
| META-5.06 | Build sharing and renting between players | | `buildshare.js` | None | none | N/A | 0 | Online; PB7 |

## META-6 Quests, achievements and the live layer
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-6.01 | Achievements: 196 in 11 groups (collection 42, adventure 29, combat 29, boss 26, feat 21, team 16, difficulty 10, rift 8, secret 7, endless 4, fusion 4), 80-6,000 dust each plus titles | ★ | `rules.js:5948`, `buildplan.js:13018-13025` | 3D: none. 2D Snack Attack: 41 with gold, weapon, passive, hero and stage rewards, written atomically | `achievements.js:15`, `profile.js:163-179` | MISSING | 3 | Port the 41 to 3D with a console list; PB6 |
| META-6.02 | Daily tasks: 3 a day from a date-seeded pool (pop 500, play 2, open 6 balls, break 8 rocks, survive 8 min...), 60 / 100 / 160 dust, 1 reroll | ★ | `rules.js:7729-7760`, `rules.js:8122-8165` | None | none | MISSING | 2 | 3 daily "snack jobs" seeded by the date, no server; PB6 |
| META-6.03 | All-three bonus: 50 dust x daily streak (cap 5) + a bag item | | `buildplan.js:13335-13366` | None | none | MISSING | 1 | Bonus without streak loss; PB6 |
| META-6.04 | Weekly tasks: 3 at 300 / 450 / 700, bonus 500 + items | | `rules.js:7953`, `rules.js:8124`, `buildplan.js:13339` | None | none | MISSING | 1 | PB6 |
| META-6.05 | Login reward: a 7-day track (60, 80 + candy, 100 + egg ... 300 + shiny stone) | | `rules.js:8126-8150` | None | none | MISSING | 1 | Only a no-pressure version; PB6 |
| META-6.06 | Season pass: 100 levels, 31 days, XP from play (50 a run, 14/min up to 40, win 100, first run 250), daily cap 3,000 then 25%; free, cosmetic only | | `cosmetics.js:4862-4900`, `pass.js` | None | none | N/A | 0 | Seasonal clock and FOMO; a never-ending sticker book instead |
| META-6.07 | Events calendar: dated events with their own mode (Lavender Tower), points track 50-2,000, exclusive cosmetics, menu card and music | | `offline-backend.js.js:137-200` | None | none | N/A | 0 | Needs live ops |
| META-6.08 | Daily bag shop: stock 1-4 a day per item, price +50% per buy that day | | `rules.js:8209-8248`, `buildplan.js:12963-12979` | None | none | MISSING | 1 | With the lunchbox; PB6 |
| META-6.09 | Treasures: 3 prize wheels of 10, no repeats, 3 Bonkoins a spin, a grand prize | | `menus.js:2582-2606` | None | none | N/A | 0 | Gambling-shaped; excluded |
| META-6.10 | Quest prizes include titles and looks | | `buildplan.js:13020-13023` | None | none | MISSING | 1 | Console badges / stickers; PB6 |
| META-6.11 | Menu tiles carry pulsing badges when something can be claimed | | `docs/pokebonk_study/ui_sound.md:150-170` | No badges; the Lab plays a build moment for new levels | `lab3d.js:265-275` | PARTIAL | 1 | LED badge on SHOP when a buy is affordable; T6 |

## META-7 Pre-run setup
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-7.01 | Flow: Play, then partner, then region and tier, then bag, then Start | | `menus.js:4891-4985` | PLAY, HERO SELECTOR, TELEPORT TARGET (stage + tier), GO! | `front3d.js:173`, `front3d.js:281-343` | MATCH | 0 | keep |
| META-7.02 | Map chain: winning a map opens the next (forest, desert, coast, glacier...) | ★ | `buildplan.js:12318-12325`, `menus.js:2338-2342` | All 6 stages open from the start; no "next map" goal | `front3d.js:87-94` | PARTIAL | 2 | Ask Mark: open the next stage with a Tier 1 win; PB6 |
| META-7.03 | Tiers per map: Normal, Hard, Nightmare, each opened by a win on the one before; dust x1 / 1.5 / 2 | | `menus.js:4975`, `rules.js:8263` | NORMAL / HARD / SUPER per stage, win to open the next; gold x1 / 1.4 / 1.8; tier = 1 / 2 / 3 stages | `front3d.js:59-68`, `tuning.js:344-347` | MATCH | 0 | keep (B7) |
| META-7.04 | Map card shows the guardians and the legendary waiting there | | `menus.js:4963-4970` | Stage card names the king in one line, with best and wins | `front3d.js:326-327` | PARTIAL | 1 | King portrait + the stage's snacks; T6 |
| META-7.05 | Bag: bring 2 one-use helpers (3 with the Lab): +2 levels, +25% XP, +50% gold, +1 alpha a zone, a sure shiny, Master Ball, Everstone, +20 luck, Lure | | `rules.js:8167-8205` | None | none | MISSING | 2 | A 2-slot "lunchbox" of one-use snacks; PB6 |
| META-7.06 | Last partner and map remembered | | `buildplan.js:12290`, `buildplan.js:12383` | Hero, stage and tier remembered, but JUNGLE ISLAND is forgotten on reload (missing from the list) | `front3d.js:41` | PARTIAL | 2 | Add 'jungle' to the check; F |
| META-7.07 | "Again" repeats the same partner and map | | `menus.js:4996-5000` | PLAY AGAIN reloads into a READY? card with the same picks | `hud3d.js:485`, `main3d.js:58-68` | MATCH | 0 | keep |
| META-7.08 | Lock text explains a closed map or tier | | `menus.js` ("Aún no has desbloqueado esa dificultad") | Locked tiers say "WIN TIER n" | `front3d.js:332` | MATCH | 0 | keep |

## META-8 Records
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-8.01 | Bests per map and tier (best, times, kills) and new-best flags on the results | | `buildplan.js:12285-12290`, `buildplan.js:12680-12700` | best[] and wins[] per stage per tier; no kills or level bests, no NEW BEST flag | `front3d.js:39-55`, `hud3d.js:479` | PARTIAL | 1 | Add bests + flags; F |
| META-8.02 | A win's best is the FASTEST time (medals measure it) | | `rules.js:8337-8349` | best = longest total time, even for wins, so a quicker win never shows | `front3d.js:62` | PARTIAL | 2 | Fastest-win record per tier; F |
| META-8.03 | Time medals on a win: Bronze any, Silver at most 1,260 s, Gold 900 s, Champion 630 s (+180 on big maps, +5% a tier); medal dust 80 / 150 / 250 / 400 x (1 + 0.5 tier) | ★ | `rules.js:8318-8350` | None | none | MISSING | 2 | Medal times per stage, shown on the stage card; PB6 |
| META-8.04 | Run history: last 30 runs with seed, build, items, splits; losses under 60 s are dropped | | `buildplan.js:12316`, `buildplan.js:12630-12672` | Only a run count; leaving from the pause records nothing | `front3d.js:61`, `main3d.js:81` | MISSING | 1 | A "mission log" of the last 10; PB6 |
| META-8.05 | Zone splits recorded for time attack | | `buildplan.js:12660` | None | none | MISSING | 1 | Stage splits on Tier 2-3; PB6 |
| META-8.06 | Lifetime counters (kills, captures, tasks...) feed quests | | `buildplan.js:12285`, `buildplan.js:13018-13025` | 3D keeps none; 2D keeps life.* counters | `profile.js:33-34` | PARTIAL | 1 | Write life.* from 3D runs; PB6 |
| META-8.07 | Mode records: endless time, tower floor, rush bosses + time | | `buildplan.js:12290`, `rules.js:5928` | No other 3D modes | none | MISSING | 1 | With the modes; PB6 |

## META-9 Modes
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-9.01 | Classic: 3 zones of one map, guardians, the legendary, tiers | | `menus.js:1947`, `docs/pokebonk_study/runs_bosses.md:66` | 7:00 stage, portal king; a tier chains 1-3 stages | `tuning.js:291`, `tuning.js:305-306` | DIFFERENT | 1 | keep (B1, B7); Decision 3 open |
| META-9.02 | Survival / Endless: no zones, an endless horde, a boss every 5 min, its own board by time | ★ | `menus.js:2369-2372`, `rules.js:5928` | Only the short FINAL SWARM after the clock; 2D Snack Attack has OVERTIME | `tuning.js:145`, `run3d.js:2429-2433` | PARTIAL | 2 | Survival with kings every 5 min; PB6 |
| META-9.03 | Boss Rush: weekly 5 clones, prep rooms, fixed HP, real time, medals | | `bossrush.js:290`, `runs_bosses.md:303` | Dev-only boss arena | CLAUDE.md (boss arena behind `?dev=1`) | MISSING | 1 | KING RUSH of the 6 kings; PB6 |
| META-9.04 | Tower: floor by floor with puzzle bosses (an event mode) | | `menus.js:2443`, `runs_bosses.md:303` | None | none | MISSING | 1 | Later; PB6 |
| META-9.05 | Raid: a clan's weekly boss with a shared HP bar | | `menus.js:7846` | None | none | N/A | 0 | Needs clans; PB7 |
| META-9.06 | Expedition: an extraction mode; lose your loot except the safe pocket if you fall | | `menus.js:2440-2442`, `expedition.js` | None | none | MISSING | 1 | Loss-heavy; low priority; PB6 |
| META-9.07 | Daily Mutation: a date-seeded twist (Metronome, Dynamax wilds, Candy Fever, Glass...), same map, seed and tier for all; no unlock, no bag; 60-300 dust by progress | ★ | `cosmetics.js:3375-3420`, `menus.js:2401-2408` | None | none | MISSING | 2 | "Snack of the Day" twist seeded by the date, no server; PB6 |
| META-9.08 | Training Field: a sandbox with chosen moves and levels; you never die | | `training_2.js:1066`, `training.js` | None for players | none | MISSING | 1 | Lab test range; PB6 |
| META-9.09 | Online modes: Versus, Duel against ghosts, Relay, co-op with 1-3 friends | | `menus.js:2421-2437`, `menus.js:5749`, `menus.js:11531-11557` | None | none | N/A | 0 | PB7, kids online |
| META-9.10 | A Modes card on the menu, one tile and one Guide chapter per mode | | `menus.js:11520-11560` | One mode in 3D; 2D Story and Snack Attack only via `?classic=1` | `front3d.js:173-177` | PARTIAL | 1 | A MODES key when a 2nd mode lands; PB6 |

## META-10 The save
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-10.01 | One profile object (v: 1) holds every meta field | | `buildplan.js:12255-12315`, `offline-backend.js.js:2104` | Split over ~10 keys: portioncontrol.snack (schema 1), pc3d.rec (no version), pc3d.labSeen, pc3d.cam (v 3), pc3d.quality, pc3d.music, pc3d.snacks2, pc3d.hero3d, portioncontrol.audio | `profile.js:10-11`, `front3d.js:28`, `lab3d.js:245`, `engine3d.js:152`, `engine3d.js:248` | PARTIAL | 1 | Give pc3d.rec a version; F |
| META-10.02 | Load merges defaults, then repairs each field of a wrong type | | `buildplan.js:12327-12385` | migrate() refills missing or wrong-typed fields; Rec.load patches arrays; camera v1 to v3 steps | `profile.js:46-55`, `front3d.js:29-44`, `engine3d.js:248-256` | MATCH | 0 | keep |
| META-10.03 | Storage is untrusted: every field validated, a bad value throws before play | | `offline-backend.js.js:49-115`, `offline-backend.js.js:2034-2100` | Every access in try/catch (itch iframe); the game plays with storage blocked | `profile.js:1-6`, `profile.js:57-65` | MATCH | 0 | keep |
| META-10.04 | Device-only settings (27 keys: quality, pixel, fov, fpsLimit, key binds, HUD scale...) kept out of the synced profile | | `buildplan.js:12173` | Everything is on the device | none | N/A | 0 | No cloud |
| META-10.05 | Save and quit at a calm moment, continue up to 14 days later; autosave every 60 s, checkpoint 30 s, hash-checked | | `main.js:33456-33458`, `main.js:45856-45876`, `menus.js:2203`, `offline-backend.js.js:2155-2185` | A reload or MAIN MENU ends the run (coins already banked) | `main3d.js:79-81` | MISSING | 1 | Low; runs are 7 min; PB6 |
| META-10.06 | A settled run is never paid twice (settled ids) | | `offline-backend.js.js:2108-2125` | Runs commit once (state 'over' guard); 2D dedups by run id | `run3d.js:2843-2850`, `profile.js:187-190` | MATCH | 0 | keep |
| META-10.07 | Cloud save with an account (upload / download) | | `offline-backend.js.js:2141-2149` | None | none | N/A | 0 | No accounts for kids; PB7 |
| META-10.08 | Profile written on settlement and menu actions; run checkpoints on a timer | | `main.js:33456-33458` | The whole Snack profile is re-serialised to storage on every coin picked up | `profile.js:143-148`, `run3d.js:417` | PARTIAL | 1 | Batch wallet saves (every few s + run end); F |

## META-11 Settings: graphics and performance
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-11.01 | Quality high / medium / low (effect density 1 / 0.8 / 0.5) | | `main.js:33736`, `menus.js:35884` | GRAPHICS: HD 1080 / MEDIUM 720 / RETRO 540 render height | `engine3d.js:147-159`, `front3d.js:367` | MATCH | 0 | keep |
| META-11.02 | Battery saver: 30 fps and density x0.7 | | `main.js:33736`, `menus.js:35710` | None | none | MISSING | 1 | T6 |
| META-11.03 | FPS limit: smooth / 60 / 30 | | `menus.js:35700-35710` | None | none | MISSING | 1 | T6 |
| META-11.04 | Pixel ratio setting | | `buildplan.js:12204` | AUTO RESOLUTION: 100 / 85 / 70 / 55% below 40 fps, back up at 58+ | `engine3d.js:160-174` | MATCH | 0 | keep |
| META-11.05 | Show FPS toggle | | `buildplan.js:12201` | Dev-only counter | `main3d.js:130-135` | PARTIAL | 1 | A player toggle; T6 |
| META-11.06 | Effect knobs: FX opacity, own-attack opacity, glow, amount, hide my attacks, pickup FX full / simple / off | | `menus.js:35884-35900` | None | none | MISSING | 1 | FX AMOUNT slider; T6 |
| META-11.07 | Enemy view: all / near / very near / shadows only | | `menus.js:35884-35890` | None (culling is automatic) | `CLAUDE.md` (PC3.Cull) | MISSING | 1 | Low; T6 |
| META-11.08 | Calm candies: smaller XP pickups with no shine | | `menus.js:35890` | None | none | MISSING | 1 | Low; T6 |

## META-12 Settings: audio, camera, controls, HUD, language
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-12.01 | Volumes: master 0.8, music 0.5, SFX 0.7, cries 0.6 | | `buildplan.js:12188-12192` | MUSIC and SOUNDS sliders | `front3d.js:354-358`, `src/systems/audio.js:19` | PARTIAL | 1 | Add MASTER; T6 |
| META-12.02 | Menu music choice | | `buildplan.js:12193` | MUSIC: ROCK SYNTH / CLASSIC TRACKS | `front3d.js:365-366`, `sound3d.js:271-272` | MATCH | 0 | keep |
| META-12.03 | Mute when the tab is hidden (default on) | | `main.js:48170`, `main.js:48661` | Audio hidden + auto pause when the tab hides | `main3d.js:98-102` | MATCH | 0 | keep |
| META-12.04 | Camera: FOV 70, distance slider (9), sensitivity, invert Y, aim mode | | `buildplan.js:12194-12210` | 4 presets + AUTO-TURN + drag / pinch, saved | `engine3d.js:240-262`, `front3d.js:362-363` | PARTIAL | 1 | Sensitivity + invert; T6 |
| META-12.05 | Key and mouse rebinding (swap on clash, reset) and pad rebinding | | `menus.js:35990-35993` | Fixed keys | `main3d.js:86-97` | MISSING | 1 | Low; T6 |
| META-12.06 | Gamepad: rumble, d-pad move, dead zone 0.15 | | `buildplan.js:12240-12244` | None | DECISIONS 14.3 | MISSING | 1 | Ask Mark (platforms); T6 |
| META-12.07 | Touch: control size, opacity, fixed stick | | `buildplan.js:12221-12240` | Floating stick + HOP / SLIDE / CAM; no options | `hud3d.js:36-53`, DECISIONS C4 | PARTIAL | 1 | Button size; T6 |
| META-12.08 | HUD scale 0.5-1.3 (1.0 max on phones), HUD opacity, boss bar opacity, boss HP as number or % | | `menus.js:35995-36000` | None | none | MISSING | 2 | HUD SIZE (planned); T6 |
| META-12.09 | Show / hide: banners, toasts, minimap, streak, items, damage numbers, float text; minimap size, north-up | | `buildplan.js:12198-12218` | None in 3D (2D has a damage-number switch) | `src/systems/juice.js:6-15` | MISSING | 1 | T6 |
| META-12.10 | HUD editor: 30 blocks, 9 anchors, scale, opacity, PC and touch layouts | | `hudedit.js`, `hudlayout.js` | None | none | MISSING | 1 | Skip for kids; keep |
| META-12.11 | 10 languages (Spanish source + de, en, fr, it, ja, ko, pt, ru, zh), picker on the menu | | `menus.js:19480-19495`, build `assets/*-*.js` | English only | `play3d.html:2`, `itch/PAGE.md` | MISSING | 1 | Later |
| META-12.12 | Theme: light / dark / auto | | `buildplan.js:12204` | One console look | DECISIONS F5 | DIFFERENT | 0 | keep |
| META-12.13 | Settings in the pause menu | | `menus.js:28779` (Ajustes tile) | Pause offers camera only; full settings only on the main menu | `main3d.js:70-84` | PARTIAL | 1 | SETTINGS key in pause; T6 |
| META-12.14 | Settings grouped into pages: Sound, Graphics, Controls, Keys, Interface, Touch, Pad | | `menus.js:35871-35995` | One page: 2 sliders + 5 toggles | `front3d.js:346-371` | PARTIAL | 1 | Tabs once rows grow; T6 |

## META-13 Accessibility and comfort
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-13.01 | Reduce flashes | | `buildplan.js:12202`, `main.js:33736` (vfx.calm) | None; chest and evolution moments double-flash | `hud3d.js:197`, `hud3d.js:229` | MISSING | 2 | CALM FLASHES toggle; T6 |
| META-13.02 | Screen shake on / off and strength | | `buildplan.js:12198-12199` | Shake always on | `run3d.js` (40 shake calls) | MISSING | 2 | SHAKE slider; T6 |
| META-13.03 | Damage numbers and floating text on / off | | `buildplan.js:12196-12197` | None in 3D | `juice.js:6-15` (2D only) | MISSING | 1 | T6 |
| META-13.04 | Reduced motion honoured in CSS (85 rules) and in counters | | `css_menus.css`, `css_main.css`, `dexmoves.js:14159` | None | `play3d.html` | MISSING | 1 | With the motion grammar; T6 |
| META-13.05 | Hints announce through aria-live; ~200 aria attributes in menus | | `main.js:19133`, `menus.js` | No aria; pixel titles keep their words in the element | `ui3d.js` (UI.text) | PARTIAL | 1 | aria-label on keys; T6 |
| META-13.06 | Auto-take a lone card; hold level-ups to pick later | | `main.js:35468-35481`, `main.js:35573` | None | none | MISSING | 1 | T4 |
| META-13.07 | Colour-blind aid: none; danger reads by colour and shape | | (none found) | RED / GOLD zones by colour | DECISIONS F18 | MATCH | 0 | Consider a hop pattern on GOLD; T6 |

## META-14 Onboarding
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-14.01 | In-run coach: ~17 lessons fired by events (first run, move, auto attacks, XP, pick an upgrade, reroll, HP, money, items, zone clock, Ultimate, evolution, last minute, guardian, seals, zone 2, sanctuary); each pauses and sets a goal | ★ | `main.js:19256-19660` | None in a run; a HOW TO PLAY page and one loading tip | `front3d.js:372-389`, `front3d.js:420-425` | MISSING | 3 | Danny's coach, 8-10 lessons; T6 |
| META-14.02 | Lesson art matches the device: pad, phone or keys | | `main.js:19168-19200` | HOW TO PLAY names keys and thumb in text | `front3d.js:376-381` | PARTIAL | 1 | T6 |
| META-14.03 | First 3 runs: walking near a ball, altar, shop, guardian, alpha, portal or egg shows a one-time hint; seen letters saved | | `main.js:19027-19140` | The chest price prompt shows every time; no first-time hints | `run3d.js:2934-2936` | PARTIAL | 2 | One-time hints for chest, pot, shrine, pad, portal; T6 |
| META-14.04 | Menu tours per screen (main, league, maps, results +6): a guide points at each part with a line | | `menus.js:4891-5600` | None | none | MISSING | 1 | First visit to the Lab and SHOP; T6 |
| META-14.05 | The Guide: ~35 illustrated chapters, any time | | `menus.js:1843-2808` | FIELD MANUAL: 10 lines on one page | `front3d.js:372-389` | PARTIAL | 1 | Pages with pictures; T6 |
| META-14.06 | First launch: a guided first run, not the whole guide | | `maint.js` ("Bienvenida nueva"), `buildplan.js:12337` | First launch opens the main menu; seenIntro exists only in the 2D save | `main3d.js:68`, `profile.js:38` | PARTIAL | 2 | First launch goes straight into a coached run; T6 |
| META-14.07 | Tips switch and remembered coach / tours | | `buildplan.js:12245-12250` | None | none | MISSING | 1 | With 14.01; T6 |
| META-14.08 | In-game patch notes (~2,250 lines) | | `maint.js` | Version stamp only | `front3d.js:181` | MISSING | 1 | WHAT'S NEW card; T6 |
| META-14.09 | Report-a-bug button | | `menus.js:28779` | None | none | N/A | 0 | Needs a server; itch comments |

## META-15 Social and online
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-15.01 | Accounts: name and password rules; names with emails or long numbers refused | | `rules.js:5590-5605` | None | none | N/A | 0 | Child privacy; PB7 |
| META-15.02 | Boards per mode and season | | `menus.js:13717` | None | none | N/A | 0 | Local records instead; PB7 |
| META-15.03 | 7-day ranked seasons from 2026-10-12, auto-renewing | | `rules.js:8351-8420` | None | none | N/A | 0 | PB7 |
| META-15.04 | Clans (level 30, emblem, missions, rivalries), friends, mailbox, ideas board | | `menus.js:2706-2790` | None | none | N/A | 0 | PB7 |
| META-15.05 | Co-op 1-3 friends with revives, Versus, Duels against ghosts, Relay | | `menus.js:2421-2437` | None | none | N/A | 0 | PB7; a local ghost later |
| META-15.06 | Trainer card cosmetics: avatar, frame, title, banner, plate, aura, trail, emotes | | `buildplan.js:12309-12313`, `pass.js` | None | none | MISSING | 1 | A local console badge board; PB6 |
| META-15.07 | Run validation against cheating | | `integrity.js` | None | none | N/A | 0 | Offline game |
| META-15.08 | Discord and X links on the menu | | `menus.js:28779` | None | none | N/A | 0 | Kids |

## META-16 Monetisation and kid safety
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| META-16.01 | Free; no purchases; the pass is free and cosmetic ("nothing here changes a run") | | `pass.js` strings, `menus.js:26600` | Free on itch, no purchases | `itch/PAGE.md` | MATCH | 0 | keep |
| META-16.02 | A Ko-fi donation link in the menu | | `menus.js:28422` | None (itch has its own pay-what-you-want) | none | N/A | 0 | keep |
| META-16.03 | In-run slot machine with pity, "Casino x10", prize wheels | | `menus.js:2259`, `main.js:44374` | The chest rolls like a slot but always pays an item | DECISIONS F8 | N/A | 0 | Gambling excluded |
| META-16.04 | Real-time pressure: streaks, season and event ends, daily stock | | `buildplan.js:13343-13366`, `cosmetics.js:4862` | Nothing is time-gated | none | N/A | 0 | Keep it that way for kids |

## Ours only
| ID | What we have | Evidence | Keep / note |
|---|---|---|---|
| META-O1 | DANNY'S LAB: a walk-in 3D room where each upgrade is a machine (blueprint until bought, bigger per level) with a BUILD MOMENT; remembers what it has shown | `lab3d.js:19-35`, `lab3d.js:265-275`, `lab3d.js:400-438`, `front3d.js:191-237` | Keep; the strongest meta asset (F15, F16). Add revive, 4th card, reroll / skip / banish machines |
| META-O2 | REFUND ALL: every rank back for all the gold spent | `profile.js:127-133`, `front3d.js:276` | Keep; PB has no respec |
| META-O3 | Separate saves for Story and Snack Attack; the game runs with storage blocked (itch iframe) | `profile.js:1-6`, CLAUDE.md | Keep |
| META-O4 | Loading card with the logo, stage name, tier and a tip, then the DROP-IN intro | `front3d.js:392-425`, CLAUDE.md (PC3.INTRO) | Keep |
| META-O5 | PLAY AGAIN quick start through sessionStorage and a READY? card | `main3d.js:58-68`, `front3d.js:396` | Keep |
| META-O6 | Auto resolution under 40 fps | `engine3d.js:160-174` | Keep |
| META-O7 | SNACK LOOK and MUSIC STYLE switches | `main3d.js:46-53`, `sound3d.js:271-272` | Keep |
| META-O8 | Hero ability and growth shown on the hero card | `front3d.js:291-296`, `tuning.js:396-411` | Keep |
| META-O9 | 2D Snack Attack meta: 41 achievements that unlock weapons, passives, heroes and stages; hero shop at +10% a hero; stage records | `achievements.js:15`, `profile.js:73-104`, `profile.js:163-201` | Port to 3D (META-5.01, META-6.01) |
| META-O10 | Story mode rescues (heroes unlocked by playing) | `src/systems/kits.js:649-662` | The model for 3D hero unlocks (META-3.01) |
| META-O11 | Kid safety by design: no accounts, chat, boards, ads, gambling or timers | whole game | Keep |
| META-O12 | Plain-word upgrade lines | DECISIONS F9, `data.js:60-97` | Keep |

## Summary
- **Markers: 137** (META-1 10, META-2 12, META-3 9, META-4 6, META-5 6, META-6 11, META-7 8, META-8 7, META-9 10, META-10 8, META-11 8, META-12 14, META-13 7, META-14 9, META-15 8, META-16 4).
- **Status counts:** MATCH 16, PARTIAL 37, DIFFERENT 5, MISSING 58, N/A 21.
- **Core essentials (★, 13 of 137, 9%):** META-1.01 two currencies (PARTIAL), 1.04 itemised results (PARTIAL), 2.01 the Lab (PARTIAL), 2.03 reroll / skip / banish (MISSING), 3.01 League unlock chase (DIFFERENT), 4.01 friendship mastery (MISSING), 6.01 achievements (MISSING in 3D), 6.02 daily tasks (MISSING), 7.02 map chain (PARTIAL), 8.03 time medals (MISSING), 9.02 Survival (PARTIAL), 9.07 Daily Mutation (MISSING), 14.01 in-run coach (MISSING). Meta is a supporting layer, so the ★ share is kept low on purpose.
- **Top 10 gaps, by impact on feel:**
  1. META-2.03 No reroll / skip / banish in 3D; the shop rows sit hidden (T4).
  2. META-14.01 No in-run coach; a new kid learns from one text page (T6).
  3. META-6.01 3D has no achievements; the 2D set of 41 is unused (PB6).
  4. META-4.01 No hero mastery: nothing grows per hero across runs (PB6).
  5. META-1.07 / 1.08 The shop curve is long and lumpy; the first run may buy nothing (PB6, measure first).
  6. META-7.02 Every stage is open from the start: no "next map" goal (ask Mark).
  7. META-8.03 / 8.02 No time medals, and a faster win never beats the record (F, PB6).
  8. META-9.07 / 9.02 No daily twist and no Survival: no reason to come back tomorrow (PB6).
  9. META-13.01 / 13.02 No flash or shake settings in a flash-heavy game (T6).
  10. META-7.06 JUNGLE ISLAND is forgotten on reload (`front3d.js:41`) (F, one line).
- **Other findings:** the pause MAIN MENU leaves a run without counting it (`main3d.js:81`); `pc3d.best`, `pc3d.won`, `pc3d.cleared` are still written though `pc3d.rec` replaced them (`run3d.js:2823`, `2846`, `3076`); every coin re-saves the whole profile (`profile.js:143-148`); `itch/PAGE.md` still describes the 2D game (Phaser, Story, 15-minute runs, "Interactive tutorial"); DECISIONS F11 pauses THE UNDERGROUND, yet `front3d.js:93` keeps it open in the picker (CLAUDE.md lists it as live, so F11 may need closing).
- **Our 5 biggest strengths:** (1) Danny's Lab, a place you build, beats PB's tile menu (META-O1); (2) kid safety by design, with no accounts, gambling or timers (META-O11, 16.x); (3) a sturdy save: try/catch everywhere, type-checked migration, plays with storage blocked (META-10.02, 10.03); (4) per-stage tiers unlocked by wins, already the same as PB (META-7.03); (5) a ready-made achievement and unlock system in the 2D code, waiting to be ported (META-O9).
