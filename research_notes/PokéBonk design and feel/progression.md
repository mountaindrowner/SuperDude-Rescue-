# PokéBonk progression systems (in-run and between-run)

Research date: 2026-12-14. Method and reliability notes, read these first:

- **Network limits:** WebFetch could not reach `pokebonk.com` (the official site) or `www.dexerto.fr` (both failed with ENOTFOUND, so they are outside this session's allowed network). After those two failures I did not try to fetch other hosts. Everything below comes from WebSearch result summaries of the pages cited. A search summary can merge or misread a page, so treat exact numbers as "reported by that page", not as verified. To read pages in full, `pokebonk.com` and `dexerto.fr` have to be allowed in the session's network settings.
- **Source quality:** Almost every detailed source is an unofficial fan or guide site. There are dozens of look-alike domains (pokebonk.gg, .org, .info, .co, .homes, .wiki, poke-bonk.com/.org/.wiki/.online, pokebonkgame.io/.com/.org, pokebonkbuilds.com, pokebonk-wiki.wiki, megabonk.org/pokebonk, and so on). Many look like SEO sites, and they often disagree. The one press source found was Dexerto (English); Digg links to it. Where sources conflict, both values are given.
- **Version churn:** The sources cite versions from v0.7.1 to v0.11.14, and seasons 1 to 4. Content grew a lot: from 79 Kanto families to 138 partners (79 Kanto + 59 Johto), and from 3 to 6 Treasure wheels. Any number may be out of date.
- **Date conflict:** The brief says the game launched around Oct 14, **2025**. A search summary said the game was "announced October 14, 2026", and season dates in the fan sources are Oct 21, 2026 (Season 2), Nov 4, 2026 (Season 3) and about Nov 19-20, 2026 (Season 4). Seasons last about 15 days, so four seasons by December fits an **October 2026** launch better than October 2025. This is unresolved: either the year is 2026, or the summaries got the year wrong. Check it before citing.
- I did not read or decompile the game bundle. Some fan sites say their numbers come from "extracted stat rules" or "game code". Those claims are noted where they appear but were not used as a method here.

---

## 1. In-run leveling (XP, level-up choices, rerolls / banish / skip, rarity, luck)

### Takeaway
A Megabonk-style card draft. Knocked-out wild Pokémon drop EXP candies (blue, green and gold, small to big). Each level-up offers **3 cards (4 with the one-time Lab upgrade "Fourth option")**. The cards are new moves, move level-ups, Vitamins (stat boosts) and fusion star-ups. Each card has a rarity (Common, Uncommon, Rare, Epic, Legendary) that scales its value. **Refresh (reroll), Banish and Skip** are charges bought in the Lab. **Luck** pushes up card and item rarity.

### Cited Findings
- XP source: knocked-out Pokémon drop EXP candies, "blue, green and gold, from small to big". They fly to you when you walk near them — search summary of [pokebonkgame.net how-to-play](https://pokebonkgame.net/how-to-play/) and the related Lab and item guides ([pokebonkgame.io lab](https://pokebonkgame.io/wiki/lab-upgrades/)).
- "Every level lets you pick an upgrade card"; knocked-out Pokémon drop experience — [pokebonk.gg beginner guide](https://pokebonk.gg/beginner-guide).
- 3 cards per level-up by default. The Lab upgrade **Fourth option** (max level 1) makes it 4. Its cost is listed as 2,550 Stardust on some sites and 3,000 on others — [poke-bonk.org lab and run upgrades](https://poke-bonk.org/wiki/lab-and-run-upgrades/); [pokebonk.org lab calculator](https://pokebonk.org/wiki/lab-upgrades); [poke-bonk.wiki lab upgrades](https://poke-bonk.wiki/guides/lab-upgrades/).
- **Refresh, Banish and Skip** change which offers you see. They are Lab upgrades whose first levels cost roughly 70 to 130 Stardust each — [poke-bonk.org](https://poke-bonk.org/wiki/lab-and-run-upgrades/); [pokebonk.org lab calculator](https://pokebonk.org/wiki/lab-upgrades).
- Card rarities: Common, Uncommon, Rare, Epic, Legendary, "the rarer, the stronger". Vitamin values grow with the card's rarity — [pokebonk.info level-up guide](https://pokebonk.info/guides/upgrades/); [pokebonkgame.io items & vitamins](https://pokebonkgame.io/wiki/items-and-vitamins/).
- Luck: the Lab upgrade **Fortune** gives +5 luck per level (max 6). Its first level costs 120 or 140 Stardust, depending on the site. One guide says "every 100 luck roughly doubles Rare offers". Another says luck improves card and item rarity **and makes Poké Balls cheaper** — [poke-bonk.org](https://poke-bonk.org/wiki/lab-and-run-upgrades/); [pokebonk.games lab](https://pokebonk.games/guides/lab-upgrades/).
- In-run luck sources: the Star Piece vitamin (+10 luck per level) and Lucky Punch (+10 luck, +3% crit) — [pokebonkgame.com items](https://pokebonkgame.com/items/); [poke-bonk.com items](https://poke-bonk.com/items/).
- XP gain: the Lab upgrade **Study** gives +5% EXP per level (max 6). The held item **Lucky Egg** gives +12% EXP from candies per level — [poke-bonk.com items](https://poke-bonk.com/items/); [pokebonkgame.io lab](https://pokebonkgame.io/wiki/lab-upgrades/).
- A new move from the partner's evolution line is offered "at random", with one source putting the chance at **35% per level-up**, and only when a slot is free — [pokebonkgame.io move learning](https://pokebonkgame.io/wiki/move-learning/).

### Inferences
- The structure copies Megabonk's draft: a 3-card offer, reroll / banish / skip as bought charges, and luck that tilts rarity. Rarity scales the size of a stat roll rather than unlocking different cards.
- Because a new move is a random offer (~35%) that needs a free slot, the run tension is "fill your slots early or hold out for your signature moves".

### Gaps
- Exact rarity weights, the luck formula, the XP curve (XP per level), and how many charges each Lab level of Refresh, Banish or Skip grants were not found.
- Whether the 3 candy colours have fixed XP values (for example 1/5/25) was not found.

---

## 2. Moves / weapons: slots, levelling, fusions ("evolutions"), types, strongest builds

### Takeaway
Each partner has a fixed **kit** of moves (its signature moves). Moves fill **slots: 3 open at the start, a 4th bought in the Lab** (1,275 Stardust is the most-cited price). The **Ultimate (R key) sits outside the slots**. Moves level to **Lv 8 (+4% damage per level, plus a random bonus)**, or Lv 10 with the Legendary item **TM Case**. Two max-level moves can be **fused at Bill's Machine** (a map object) into one fusion move. That frees a slot, and the fusion then levels by **stars ★1 to ★5 (★6 with TM Case)**. This is PokéBonk's version of Megabonk or Vampire Survivors evolutions.

### Cited Findings
- The Ultimate (R key) sits outside the move slots and never takes one — [pokebonkgame.io move learning](https://pokebonkgame.io/wiki/move-learning/).
- Slot count conflicts: "three open at the start"; the Lab can unlock a fourth; another site lists slots opening at **player levels 1, 2, 4 and 7** — [pokebonkgame.io move learning](https://pokebonkgame.io/wiki/move-learning/). Another source: "Move 2 is usually offered at player level 2, move 3 at level 4, and move 4 at level 7"; the level on a move card is the run level at which that move can be offered, not an evolution level — search summary of [pokebonk.games evolution guide](https://pokebonk.games/guides/evolution/) and [poke-bonk.wiki starters](https://poke-bonk.wiki/guides/starters/).
- 4th move slot: most guides say 1,275 Stardust (one says this is the Season 2 price); one outlier says 1,500 "read from the in-game UI" — [poke-bonk.com lab upgrades](https://poke-bonk.com/lab-upgrades/); [pokebonk.org lab calculator](https://pokebonk.org/wiki/lab-upgrades).
- Move levels: regular moves cap at **Lv 8, +4% damage per level**. A move upgrade adds "base damage and a random bonus", up to Lv 8 (10 with TM Case) — [pokebonkgame.io move fusions](https://pokebonkgame.io/wiki/move-fusions/); [pokebonk.info upgrades](https://pokebonk.info/guides/upgrades/).
- **TM Case** (Legendary item): +2 move levels (to 10) and +1 fusion star (to ★6) — [pokebonk-wiki.wiki items](https://pokebonk-wiki.wiki/items/); [pokebonkgame.io move fusions](https://pokebonkgame.io/wiki/move-fusions/).
- **Fusion rules:** learn two moves that can fuse, level both to max, and fuse them at **Bill's Machine**, "one fusion per machine". The fusion starts at ★1 and rises to ★5 through the regular upgrade cards — [pokebonk.info season 2](https://pokebonk.info/guides/season-2/); [pokebonkgame.io move fusions](https://pokebonkgame.io/wiki/move-fusions/). Fusing frees a slot — [pokebonkgame.io move learning](https://pokebonkgame.io/wiki/move-learning/).
- Recipe counts conflict by version: Season 2 added 106 fusions ([pokebonk.homes](https://pokebonk.homes/move-fusions/)); "165 Bill's Machine recipes" ([pokemon-auto-chess.org](https://www.pokemon-auto-chess.org/en/fan-games/pokebonk/fusions)); "79 signature recipes" (one per family, [pokebonk.org fusion finder](https://pokebonk.org/wiki/move-fusions)); "14 verified Season 3 recipes" on another site.
- Fusion examples. Starter signature fusions: Razor Leaf + Solar Beam = Flower Beam; Fire Spin + Flamethrower = Fiery Whirlwind; Rapid Spin + Hydro Pump = Hydro Spiral. Others: Shadow Ball + Hex = Gloomy Curse; Icicle Spear + Icicle Crash = Icicle Rain; Stealth Rock + Head Smash = Rock Snake; Electro Ball + Thunder = Ball Storm; Poison Sting + Poison Jab = Lethal Sting — [pokebonk.homes move fusions](https://pokebonk.homes/move-fusions/); [pokebonk.org](https://pokebonk.org/wiki/move-fusions).
- **Type-pair fusions** also exist: Water + Electric = Conductive Storm; Fire + Water = Boiling Geyser (one guide says these lists are historical) — [pokebonk.homes](https://pokebonk.homes/move-fusions/).
- Type items: Common items are "simple type boosters" (for example a Fire-move booster). Vitamins split damage into physical (Protein) and special (Calcium) — [pokebonkgame.io items & vitamins](https://pokebonkgame.io/wiki/items-and-vitamins/); [pokebonk-wiki.wiki items](https://pokebonk-wiki.wiki/items/).
- **Strongest builds and tier lists (they change every season):**
  - Season 2 guide: "no single best build"; Squirtle's "Iron Turret" is the safest copyable build; Abra/Alakazam is the strongest passive; it publishes no win rates — [pokebonk.info best builds](https://pokebonk.info/guides/best-builds/).
  - Season 3: Celebi top, then Chikorita and Heracross ([megabonk.org](https://megabonk.org/pokebonk/)); another Season 3 list puts Gastly and Nidoran♂ in S tier ([lorepond](https://pokebonk.lorepond.com/tier-list)).
  - Season 4: Lugia and Raikou S tier, Yanma A; Lugia's signature fusion is "Eye of the Hurricane" (Rain Dance + Aeroblast) — [pokebonk.co tier list](https://pokebonk.co/tier-list).
  - v0.10.51 list: Mewtwo #2, Celebi #12 — [pokemon-auto-chess.org builds](https://www.pokemon-auto-chess.org/en/fan-games/pokebonk/builds).
  - Bulbasaur is the usual safe first pick (Synthesis healing + sleep) — [pokebonkbuilds.com](https://pokebonkbuilds.com/).
  - The pokebonk.gg tier list ranks "79 families S-D" — [pokebonk.gg tier list](https://pokebonk.gg/tier-list); [pokebonk.gg builds](https://pokebonk.gg/builds).

### Inferences
- Design pattern: **a weapon is a fixed per-character kit plus random off-kit moves; a fusion is two maxed moves combined at a world object (not from a chest)**. It works like Vampire Survivors evolutions but has to happen at a place on the map, which ties build progress to moving around the map. Fusing also frees a slot, a second reward on top of the stronger move.
- A capped item (TM Case) that raises every cap by +2 / +1 star is a good "late-run power spike" lever.
- Partner passives (for example Alakazam's) seem to matter as much as moves for tier placement.

### Gaps
- Per-move damage numbers, cooldowns and per-level breakdowns were not gathered. Fan wikis list them per Pokémon, but full pages could not be fetched.
- How type matchups work against wild Pokémon (if they do at all) is not confirmed.
- No Reddit-sourced community "broken build" consensus was found.

---

## 3. Pokémon evolution during a run

### Takeaway
Your partner **evolves mid-run at fixed player levels**. The starters' most-cited thresholds are **Lv 24 (stage 2) and Lv 41-44 (stage 3)**, not the main-series 16/36. Evolving **keeps the kit (same moves)**, raises an HP and damage multiplier by about **+0.12 per stage**, changes the model, and **upgrades the Ultimate one tier**. No stones or items were reported.

### Cited Findings
- Starter run evolution levels: Squirtle → Wartortle Lv 24 → Blastoise Lv 41; Charmander → Charmeleon Lv 24 → Charizard Lv 44. One guide gives the data-file thresholds of 16/36 for Charmander but says the in-run result for starters is 24 — search summary of [pokebonk.games evolution](https://pokebonk.games/guides/evolution/), [poke-bonk.wiki charmander](https://poke-bonk.wiki/pokemon/charmander/), [pokebonk.run best starter](https://pokebonk.run/builds/best-starter/).
- Conflicting third-stage levels: Venusaur 41, Charizard and Blastoise 44 (one site) — search summary covering [pokebonk.co best starter](https://pokebonk.co/guides/best-starter) and [poke-bonk.wiki bulbasaur](https://poke-bonk.wiki/pokemon/bulbasaur/). One guide says these come from "the game code" and are not confirmed in play.
- Outlier: Dratini → Dragonair at **30**, Dragonair → Dragonite at **50** — [poke-bonk.wiki dragonite](https://poke-bonk.wiki/pokemon/dragonite/).
- Stats: "Evolving does not change your kit. Stats rise by a multiplier"; "each evolution stage adds 0.12 to the HP and damage multiplier". Dragonite example: 1.12x damage at Dragonair, 1.24x at Dragonite; run HP 107 (Dratini) → 138 (Dragonite) — [poke-bonk.wiki dragonite](https://poke-bonk.wiki/pokemon/dragonite/); [pokebonk.games evolution](https://pokebonk.games/guides/evolution/).
- The Ultimate upgrades at each evolution stage (Dragonite: "Final Draco Meteor") — [poke-bonk.wiki dragonite](https://poke-bonk.wiki/pokemon/dragonite/); [pokebonkgame.io move learning](https://pokebonkgame.io/wiki/move-learning/).
- Evolution-line moves come "from the rest of the partner's evolution family" and are offered at random — [pokebonkgame.io move learning](https://pokebonkgame.io/wiki/move-learning/).
- The game covers the 151 Kanto Pokémon "including evolutions and Ultimate attacks" — [Dexerto](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/) (via search summary); [Digg](https://digg.com/gaming/ao6fcz6o).

### Inferences
- The evolution is a level-gated spectacle that fires two or three times per run (once Lv 24 and Lv 41+ are reached). The numbers are modest (+12% HP and damage per stage), and the main payoff is a **new look plus a stronger Ultimate**. That keeps balance safe while the moment still feels big.
- Single-stage Pokémon (legendaries, Mew) presumably have no evolution spikes. That is likely balanced through their base stats or kit (not confirmed).

### Gaps
- Whether two-stage lines (for example Pikachu) or stone evolutions have other thresholds; whether evolving restores HP; and the Ultimate's charge mechanic (time vs damage dealt) were not found.

---

## 4. Items: passive / held items, consumables, chests (Poké Balls), shrines / altars; caps and stacking

### Takeaway
Held items (102-126 depending on version, plus 26 Vitamins) come from **Poké Balls on the map** (paid with in-run PokéDollars ₽: pick 1 of 3), **free Poké Balls from guardians** (one Uncommon or better item), **Meowth's travelling shop** (₽, he leaves after 45 s, prices rise if you buy repeatedly), and altars or map events (Rocket Casino slot machine, Fossil Ruins, cursed altar, Helix Fossil, a hatched Egg). Each item has a **max stack** (usually 10, Choice items 5, Legendaries 1-3). A maxed item shows "Max" and stops being offered. Items can be **archived** (removed from the pool) to tighten what you get offered.

### Cited Findings
- Sources: Poké Balls on the map (paid with ₽ dropped by wild Pokémon), chests, guardian Great Balls, Meowth's shop. Beaten guardians spawn **free Poké Balls with coin showers** — [pokebonkbuilds items & vitamins](https://pokebonkbuilds.com/items-vitamins); [pokebonk.homes items](https://pokebonk.homes/items/).
- Paid Poké Balls: pick **1 of 3** items. Free ones: **one Uncommon or better** item — [pokebonk.homes items](https://pokebonk.homes/items/); [poke-bonk.wiki items](https://poke-bonk.wiki/items/).
- Meowth's shop: 4 items for ₽ (one source); "Meowth sometimes passes by ... he leaves after 45 seconds" (another). Prices rise whenever you buy several items in a row without opening wild Poké Balls on the map — [pokebonkgame.io items & vitamins](https://pokebonkgame.io/wiki/items-and-vitamins/); [pokebonk.info items](https://pokebonk.info/guides/items/).
- Other item sources: Rocket Casino slot machine, Fossil Ruins, cursed altar, hatched Egg; altars such as the Helix Fossil — [pokebonk.homes items](https://pokebonk.homes/items/); [poke-bonk.wiki items](https://poke-bonk.wiki/items/).
- Each item has a max; copies beyond it do nothing. Once maxed it shows "Max" and Meowth stops offering it — [pokebonk.info items](https://pokebonk.info/guides/items/).
- **Archive:** archived items stop appearing in Poké Balls and the shop — [shinybonk lab & bag](https://shinybonk.com/guides/pokebonk-lab-and-bag/); [pokebonkbuilds](https://pokebonkbuilds.com/items-vitamins).
- Pool size: 126 items + 26 Vitamins (v0.8.92). **67 in the pool from the start, 59 unlocked in the Lab** with Stardust. Another site lists 102 chest items — [pokebonk-wiki.wiki items](https://pokebonk-wiki.wiki/items/); [pokebonk.homes items](https://pokebonk.homes/items/); [poke-bonk.wiki items](https://poke-bonk.wiki/items/).
- Item rarity roles: Common = simple type boosters; Uncommon = broader boosts; Rare = strong but often with a drawback; Epic = build-shaping; Legendary = rarest, often capped at 1-3 — [pokebonkgame.io items & vitamins](https://pokebonkgame.io/wiki/items-and-vitamins/).
- Example items: Lucky Punch +10 luck, +3% crit; Quick Claw +10% attack speed; Dusk Stone +40% crit damage, +8% crit; Shiny Stone +15% total damage, +15% area; Choice Band/Specs +35% physical (or special) damage, -8% attack speed, cap 5; Magnet +30% candy pickup range per level; Lucky Egg +12% EXP from candies per level — [poke-bonk.com items](https://poke-bonk.com/items/); [pokebonkgame.com items](https://pokebonkgame.com/items/).
- **Bag / starting items:** the Shop (a menu) spends Stardust on Bag items with a **daily purchase limit, resetting at 00:00 UTC**. Patch 0.9.22 split the Shop into Items and Cosmetics — [shinybonk lab & bag](https://shinybonk.com/guides/pokebonk-lab-and-bag/); [survivorsdb updates](https://survivorsdb.com/pokebonk/updates).
- A Master Ball is a prize item (from rivalry wins, see section 7) — [pokebonk.gg multiplayer](https://pokebonk.gg/multiplayer).
- Maps have "Shrines" — [pokebonkguide.com map & zones](https://pokebonkguide.com/guides/05-map-zones-and-guardians/).

### Inferences
- The Meowth price-ramp ("prices rise if you buy in a row without opening map balls") is a neat anti-camping lever. It pushes players to explore the map for the cheaper balls.
- "Archive" is Megabonk's banish moved out to the meta: a persistent per-account pool filter.
- The PokéDollar economy plus pay-to-open balls mirrors Megabonk's gold chests, whose cost rises with each one opened. Luck making balls cheaper (section 1) links the economy to luck.

### Gaps
- Ball price curve (₽ per ball, rise per open), drop rates by rarity, the exact contents of shrines and altars, and the full list of Bag items were not found.

---

## 5. Stats list and scaling

### Takeaway
Reported stats: HP, physical damage, special damage, total damage, attack speed, projectile speed, area, crit chance, crit damage, luck, EXP gain, pickup range, evasion, overheal (shield above max HP), plus movement or stamina from the Lab. Vitamins add a fixed % per level (usually cap 10) and scale with card rarity. Reported hard caps: **evasion 60%, crit 100%, overheal 100%, attack-speed floor 0.3**.

### Cited Findings
- Vitamins (per level): **Ether** +8% attack speed, cap 10; **Protein** +12% (or +10% in v0.8.92) physical damage; **Calcium** special damage; **Direct X / Dire Hit** +5% crit (another reading: +0.05 flat); **Stardust** (vitamin) +10% area; **Star Piece** +10 luck; **X Speed** +12% projectile speed — [pokebonkgame.com items](https://pokebonkgame.com/items/); [pokebonk-wiki.wiki items](https://pokebonk-wiki.wiki/items/); [poke-bonk.online vitamins](https://poke-bonk.online/vitamins/).
- 26 Vitamins in total (v0.8.92) — [pokebonk-wiki.wiki items](https://pokebonk-wiki.wiki/items/).
- Caps: evasion 60%, crit chance 100%, overheal 100%, attack-speed floor 0.3 (the site says it got these from "extracted stat rules"); stack caps usually 10, Choice items 5 — search summary covering [poke-bonk.com items](https://poke-bonk.com/items/) and [megabonk.org items-vitamins](https://megabonk.org/pokebonk/items-vitamins/).
- **Vitamin slots** are a Lab upgrade (max 2), which implies a limit on how many vitamin types you can carry — [pokebonk.org lab calculator](https://pokebonk.org/wiki/lab-upgrades); [poke-bonk.online vitamins](https://poke-bonk.online/vitamins/) ("stack calculator & slot limits").
- Lab stat upgrades and max levels: **Training 8, Stamina 8, Agility 6, Study 6 (+5% EXP each), Trading 6, Fortune 6 (+5 luck each), Magnetism 5 (+0.6 pickup range each), Vitamin slots 2, Fourth option 1, Revive 1** — [pokebonk.org lab calculator](https://pokebonk.org/wiki/lab-upgrades); [pokebonkgame.io lab](https://pokebonkgame.io/wiki/lab-upgrades/).
- Evolution adds about +0.12 to the HP and damage multiplier per stage — [poke-bonk.wiki dragonite](https://poke-bonk.wiki/pokemon/dragonite/).
- Move levels: +4% damage per level, up to Lv 8 or 10 — [pokebonkgame.io move fusions](https://pokebonkgame.io/wiki/move-fusions/).

### Inferences
- The names suggest Training = damage or HP, Stamina = HP or sprint stamina, Agility = move speed, Trading = cheaper shop / ₽ gain. This is inferred from the names only.
- Damage is split physical / special, so items like Choice Band vs Choice Specs push you to commit to one damage family. That works like a "type" axis for builds.

### Gaps
- The exact effects of Training, Stamina, Agility, Trading and Revive; partners' base stats; and whether stats stack additively or multiplicatively were not confirmed. Armour, regen and lifesteal stats were not found.

---

## 6. Meta progression: accounts, currency, unlocks, permanent upgrades, quests, collection

### Takeaway
- **Stardust** is the main meta currency. Every finished run pays it (×1.75 on Hard, ×2.5 on Nightmare), as do daily and weekly tasks, 70 achievements and season prizes. It is spent in the **Lab** (about 19-24 permanent upgrades, 51k-66k Stardust to max) and on **item unlocks**, Bag items and founding a clan.
- **Bonkoins** are a second, rarer currency that drops in play. It is spent on **Treasures** prize wheels (3 per spin, 30 per full wheel) for cosmetics.
- **Pokémon unlocks** take two steps: complete the partner's League **challenge**, then **catch** it in a later run. The League is 79 families (Kanto), later 138 with Johto. Mew and Mewtwo are capstones.
- Maps and difficulty unlock in order: win Normal, then Hard opens, then Nightmare.
- Guests can play with no account and convert later. Unused guest profiles are deleted after 60 days.

### Cited Findings
- Stardust per run is "calculated on the game's server"; Hard pays ×1.75 Stardust with enemies 70% stronger, Nightmare ×2.5 with enemies 160% stronger — [pokebonkgame.org classic vs survival](https://pokebonkgame.org/guides/classic-vs-survival/); [poke-bonk.com maps](https://poke-bonk.com/maps/).
- Tasks: 3 daily (60 / 100 / 160 Stardust) and 3 weekly (300 / 450 / 700). **70 achievements** paying 50 to 5,000 Stardust each — [pokebonkgame.io lab](https://pokebonkgame.io/wiki/lab-upgrades/); [pokebonkguide.com lab & star dust](https://pokebonkguide.com/guides/02-lab-and-star-dust/).
- Lab totals to max everything: about 51,165 (19 upgrades), about 57,680 (v0.8.25 data), about 65,755 (24 upgrades, 111 purchasable levels) — [pokebonk.org lab calculator](https://pokebonk.org/wiki/lab-upgrades); [pokebonkdb lab](https://pokebonkdb.org/wiki/lab); [pokebonk-wiki.wiki lab](https://pokebonk-wiki.wiki/lab/).
- The Lab also unlocks items, which then appear in Poké Balls and Meowth's shop (59 of 126 items are Lab-locked) — [shinybonk lab & bag](https://shinybonk.com/guides/pokebonk-lab-and-bag/); [pokebonk-wiki.wiki items](https://pokebonk-wiki.wiki/items/).
- Recommended first buys: the first levels of Skip, Refresh, Banish, Training and Stamina (about 70-130 each) — [pokebonk.org lab calculator](https://pokebonk.org/wiki/lab-upgrades).
- **Bonkoins:** drop in play and cannot be bought ("the game has no purchases at all"). A spin costs 3, a full wheel 30. The Treasures button lights up when you can afford a spin. Wheels: Charmander, Bulbasaur and Squirtle Treasures at launch, 6 wheels after v0.9.19 — [pokebonk.gg bonkoins](https://pokebonk.gg/bonkoins); [pokebonk.homes treasures](https://pokebonk.homes/treasures/).
- Skins and looks are unlocked as prizes — [pokebonk.gg looks](https://pokebonk.gg/looks).
- **Unlocking Pokémon:** complete the challenge, then catch it in a run. A completed challenge alone does not add it to your League. A failed catch does not reset the challenge, and the Pokémon can come back — [pokebonk.gg unlock-pokemon](https://pokebonk.gg/unlock-pokemon); [pokebonk.co unlock](https://pokebonk.co/guides/unlock-pokemon).
- League size: 79 families (one per Kanto evolution line, older guides). 138 = 79 Kanto + 59 Johto (newest guide) — [pokebonk.gg unlock](https://pokebonk.gg/unlock-pokemon); [pokebonk.co unlock](https://pokebonk.co/guides/unlock-pokemon).
- The two starters you did not pick unlock through a two-run challenge plus a later capture. **Mew's** challenge is capturing the other League members. **Mewtwo** needs a 60-member League, captures of Articuno, Zapdos and Moltres, and a Rocky Desert win on Hard — [pokebonk.info unlock](https://pokebonk.info/guides/unlock-pokemon/); [pokebonk.co unlock](https://pokebonk.co/guides/unlock-pokemon).
- **Maps and difficulty:** Classic has Normal, Hard and Nightmare. A Normal win unlocks that region's Hard, and a Hard win unlocks Nightmare. Winning a map unlocks the next one. A fresh guest account had only Viridian Forest on Normal open. Regions end at a shrine with a legendary: Mew (Viridian Forest Shrine), Moltres (Rocky Desert), Zapdos (Storm Coast), Articuno (Celestial Glacier) — [pokebonkgame.org classic vs survival](https://pokebonkgame.org/guides/classic-vs-survival/); [pokebonk.homes maps](https://pokebonk.homes/maps/); [pokebonkgame.com guide](https://pokebonkgame.com/guide/).
- Run structure: pick a partner from your League and a region. Each map has 3 zones: level up, open Poké Balls, then wake the zone guardian at its altar; beating it opens the portal onward — [pokebonk.gg](https://pokebonk.gg/). A zone is cleared by beating its guardian, not by outlasting the clock. Timer conflict: a 10:00 zone timer that ends in a final swarm at 0:00, vs "a Summoner at 6:00; after 10 min the final swarm starts and enemies grow stronger every minute" — [pokebonk.homes maps](https://pokebonk.homes/maps/); [poke-bonk.wiki rocky desert](https://poke-bonk.wiki/biomes/rocky-desert/). There are also **Survival** and **Time Attack** modes (Time Attack has medals) — [pokebonkgame.org classic vs survival](https://pokebonkgame.org/guides/classic-vs-survival/); [pokebonk.gg seasons](https://pokebonk.gg/seasons).
- Accounts: you can play as a guest with no sign-up and use "Save to account" later. Guest profiles unused for **60 days** are deleted. Guest progress lives in one browser (one site claims it is server-side per device). Account-based cross-device saving was announced in November — [pokebonkguide.wiki save progress](https://pokebonkguide.wiki/save-progress/); [pokebonk.space accounts](https://pokebonk.space/guides/pokebonk-account-and-saves); [Digg](https://digg.com/gaming/ao6fcz6o).
- No ads and no purchases (a non-profit fan game) — [Digg](https://digg.com/gaming/ao6fcz6o); [pokebonk.gg bonkoins](https://pokebonk.gg/bonkoins).

### Inferences
- The two-step unlock (do a challenge, then catch it in a run) turns roster growth into **in-run goals**. Each run can carry a "go find X" errand, and the capture moment is a reward inside the run.
- Several stacked meta tracks run in parallel: Lab (power), item pool (variety), League (roster), map and difficulty ladder (content), Treasures (cosmetics), tasks and achievements (Stardust faucets), seasons (social). Short sessions always pay into at least one of them.
- Difficulty tiers multiply Stardust (×1.75 / ×2.5), which is the main late-game faucet.

### Gaps
- Base Stardust per run (server-side), Bonkoin drop rates, Treasure wheel prize tables and odds (pokebonk.gg/bonkoins has them but could not be fetched), and any Pokédex or shiny collection system were not found.

---

## 7. Social: clans, leaderboards, seasons, multiplayer

### Takeaway
Seasons last about 15 days. At each season's start the leaderboards, clan points, rivalries, missions, streaks and clan records reset. Boards: **KOs, Survival, Time Attack**, plus co-op boards. **Clans** (2,000 Stardust to found, 30 slots to start, up to 100 or 200 later) pool members' **clan points** from valid runs (KOs, guardians, Alphas, legendaries, wins; Hard and Nightmare pay more). The top 50 clans per board win Stardust (150 to 1,000 by tier) plus cosmetics. **Rivalry Duels** pit clans against each other through ghost runs. Co-op is 2-4 players by room code (beta).

### Cited Findings
- Season dates: S1 ended Oct 21; S2 ran Oct 21 (17:03 or 16:30 UTC) to Nov 4, 2026 17:30 UTC; S3 started Nov 4 (v0.9) and ended Nov 19, 17:30 UTC; S4 notes are dated about Nov 20. A season lasts about 14-15 days — [pokebonk.gg seasons](https://pokebonk.gg/seasons); [lorepond season 3](https://pokebonk.lorepond.com/guides/season-3); [pokebonk.org community FAQ](https://pokebonk.org/guides/community-faq).
- Season 2 reset everything: leaderboards, clan points, rivalries, missions, streaks, clan records — [pokebonk.gg seasons](https://pokebonk.gg/seasons).
- Clan prizes: the top 50 clans win, counted separately on the KOs and Survival boards. Stardust by tier: **150 (top 50), 250 (top 25), 400 (top 10), 650 (Elite), 1,000 (Master)** — [pokebonk.gg seasons](https://pokebonk.gg/seasons). Cosmetics: clan places top 3 / top 20 / top 50 give "Tin Tower Phoenix / Bell Tower / Johto Lantern" — [pokebonk.org community FAQ](https://pokebonk.org/guides/community-faq).
- Prize eligibility (since v0.8.58): a member must score at least the larger of **500 points** and **25% of the average score of members who scored**. The old rule was 2% of the clan total — [pokebonk.gg seasons](https://pokebonk.gg/seasons).
- Player rewards: badge frames and Stardust for top players on the KO, Survival and Time Attack boards. The team reviews the boards and hands out rewards **manually**, so they can arrive late — [pokebonk.org community FAQ](https://pokebonk.org/guides/community-faq).
- Clans: founding costs **2,000 Stardust**, with 30 member slots to start; up to 200 (Season 2, v0.8.0) or 100 depending on the source — [poke-bonk.com clans](https://poke-bonk.com/clans/); [pokebonk.info patch notes](https://pokebonk.info/guides/patch-notes/).
- Clan points come from members' valid runs: KOs, guardians, Alphas, legendaries and wins, with more for Hard and Nightmare. Co-op: since 0.9.0 co-op runs give clan points (first worded as ranked co-op only). Co-op boards with 5 or more teams pay prizes to their top 10 — [pokebonk.gg multiplayer](https://pokebonk.gg/multiplayer); [megabonk.org multiplayer](https://megabonk.org/pokebonk/multiplayer/).
- **Rivalry Duels:** play the same run as a member of a rival clan, against their ghost; this raises your duelist rating. Each member run adds its clan points to the rivalry, **up to 10,000 per run**; a rivalry needs 2 or more members. **Winning gives 1,500 Stardust, 2 Bonkoins and a Master Ball** — [pokebonk.gg multiplayer](https://pokebonk.gg/multiplayer).
- **Co-op:** 2-4 trainers in a room by code or "Find a match"; you must be signed in; friends need an account; labelled beta — [poke-bonk.com clans](https://poke-bonk.com/clans/); [pokebonk.gg multiplayer](https://pokebonk.gg/multiplayer). One older page (about v0.7.10) said co-op was undocumented; the title "Clans, Not Co-op" is an outdated take — [pokebonk.run multiplayer](https://pokebonk.run/guides/multiplayer/).
- Anti-cheat: waves of bans, for example "another 172 accounts suspended", and "146 banned for good (95 cheating, 46 bots, 5 auto-play)". Flagged runs count right away and are reviewed afterwards. Runs that used a Murkrow Foul Play bug were removed from the boards without sanctions — [survivorsdb updates](https://survivorsdb.com/pokebonk/updates); [pokebonkdex changelog](https://pokebonkdex.com/en/changelog/).

### Inferences
- The clan prize threshold (the larger of 500 or 25% of the active average) stops passive members from riding along. It is worth copying.
- Short 15-day seasons with a full reset keep the boards fresh for a small team. They also need a run validator, since cheating and bot bans are frequent.
- Rivalries use asynchronous ghost runs, which give a PvP feel without netcode.

### Gaps
- How a run's clan points are calculated, Survival and Time Attack scoring, the Elite and Master tier rules, and Time Attack medal thresholds were not found.

---

## 8. What players say (satisfying, grindy, unbalanced, exploits)

### Takeaway
I found **no first-hand player opinion threads** (Reddit, YouTube comments) in search. A search for Reddit opinions on the progression returned only unrelated games. The only evidence is indirect: patch logs full of exploit fixes and cheat bans, fan "what to buy first" guides (which suggest the Lab grind is real), and tier lists that reshuffle every season.

### Cited Findings
- Patches are mostly bug fixes and exploit fixes, for example "0.9.24 is a Season 3 exploit / bugfix" with "no partner-passive or starter rewrite" — [survivorsdb updates](https://survivorsdb.com/pokebonk/updates).
- A Murkrow Foul Play exploit was removed from the leaderboards without sanctions; repeated cheat and bot bans — [survivorsdb updates](https://survivorsdb.com/pokebonk/updates); [pokebonkdex changelog](https://pokebonkdex.com/en/changelog/).
- Leaderboard exploits are to be reported privately to moderation — [pokebonk.org troubleshooting](https://pokebonk.org/guides/troubleshooting).
- Fan guides stress Lab buy order, and maxing the Lab costs about 51k-66k Stardust — [pokebonk.org lab calculator](https://pokebonk.org/wiki/lab-upgrades).
- S-tier picks change every season (Squirtle/Alakazam → Celebi/Gastly → Lugia/Raikou) — sources in section 2.
- Press framing: free, in the browser, no download, Megabonk-inspired "mechanics and vertical 3D world" — [Dexerto](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/); [Digg](https://digg.com/gaming/ao6fcz6o); [retrogems.fr](https://retrogems.fr/en/pokebonk-free-pokemon-survivors-browser-game/).

### Inferences
- The flood of fan SEO sites suggests high search interest. It is not evidence of satisfaction.
- Johto partners topping the Season 3 and 4 lists suggests power creep from new content (inference).
- A 51k-66k Stardust Lab, with daily task payouts of 60-160, implies dozens of hours to max out. That is a deliberate long tail.

### Gaps
- Real community sentiment (Reddit, Discord, YouTube) could not be found or fetched. Searching r/PokeBonk or the developer's X account (@ImCharcher), or reading the official Discord, would fill this.
