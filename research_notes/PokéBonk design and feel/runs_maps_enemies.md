# PokéBonk: run structure, maps, enemies, bosses, catching/team, player reception

Research date: 2026-12-14. Researcher notes for the report writer.

**Method and reliability caveat (read first).** This cloud session could not open any PokéBonk page directly: WebFetch failed DNS for pokebonk.com, pokebonk.gg, pokebonk.info, poke-bonk.online, poke-bonk.wiki, dexerto.com and digg.com (these hosts are outside the session's allowed network domains). Every finding below comes from **web-search result summaries/snippets** of those pages, not from reading them in full. Also: the PokéBonk "guide" space is crowded with dozens of near-identical unofficial fan/SEO sites (pokebonk.gg, .info, .homes, .org, .co, .cc, .run, poke-bonk.com, poke-bonk.wiki, pokebonk-wiki.wiki, pokebonkguide.wiki, megabonk.org/pokebonk, pokebonkdex.com, etc.). None is the developer's own docs; several disagree; some cite specific game versions (v0.7.1, v0.7.7, v0.8.17, v0.8.18, v0.8.26) and "Seasons" 1 to 4. Treat any number as "per fan guide X at version Y". The only press sources found (Dexerto EN/FR, Digg, Webiano, 36Kr, Retrogems) are thin on mechanics. The game has been patched often since launch (Oct 14, 2025); expect drift.

## Run structure: length, timer, stages, final boss, endless, difficulty, end conditions

### Takeaway
There are two main run modes. **Classic** is a finite, map-based run: 3 zones per map, each ending in a "guardian" boss that you wake at an altar; beating it opens a portal; after zone 3 a portal leads to a **shrine** with the map's **legendary** (Mew in Viridian Forest), whose defeat wins the map. Classic has Normal / Hard / Nightmare difficulty. **Survival** is endless: a boss every 5 minutes, "pacts" (power-for-curse) at milestones, scheduled legendaries (Mew 15:00, Moltres 30:00, Mewtwo 45:00 in older builds) and an "Endless Night" ramp; survival time is the leaderboard score. Co-op and ranked variants also exist per fan guides.

### Cited Findings
- Launch: solo developer Charcher announced PokéBonk on Oct 14 (2025) as a 3D survivors-like; free, in-browser, guest mode lets you try a run without registering; each run starts with one of three starters; built around Kanto's original 151 with evolutions and "Ultimate" attacks; not every Pokémon is available from the start; mechanics and vertical 3D design strongly inspired by Megabonk; nonprofit fan project, would be taken down if the rights holder objected — [Dexerto](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/); [Dexerto FR](https://www.dexerto.fr/pokemon/jeu-gratuit-navigateur-transforme-pokemon-en-megabonk-1661797/); [Digg](https://digg.com/gaming/ao6fcz6o)
- At launch the dev asked for feedback for a week-long balancing beta; the servers reportedly crashed the next day from traffic — [Webiano](https://webiano.digital/pokebonks-creator-says-an-ai-model-helped-build-the-3d-pokemon-models/); [Retrogems](https://retrogems.fr/en/pokebonk-free-pokemon-survivors-browser-game/)
- After defeating a BOSS in a session players have a chance to get "Bonk Coins" for cosmetic customization — search summary of launch coverage ([Dexerto](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/) / [Digg](https://digg.com/gaming/ao6fcz6o))
- Pre-run flow: enter (guest), pick a starter, then choose region (map), mode, and difficulty; Viridian Forest on Normal is the usual first pick; Classic recommended for a first run — [pokebonk.gg beginner guide](https://pokebonk.gg/beginner-guide); [pokebonkgame.io](https://pokebonkgame.io/guides/getting-started/); [poke-bonk.wiki](https://poke-bonk.wiki/guides/beginner-guide/)
- **Classic:** a map has three zones; each zone ends with a guardian whose defeat opens the portal to the next zone; the last boss of a map is a legendary Pokémon — [pokebonk.gg](https://pokebonk.gg/)
- In each zone you find the guardian's altar, wake it with E, beat it to open a portal; after the zone 3 guardian a portal leads to the shrine where Mew waits (Viridian Forest) — [pokebonk.org](https://pokebonk.org/guides/getting-started); [poke-bonk.org](https://poke-bonk.org/guides/first-run/); [poke-bonk.wiki Viridian Forest](https://poke-bonk.wiki/biomes/viridian-forest/)
- The shrine is described as a separate shrine area rather than a fourth ordinary guardian zone (another guide calls it a "fourth stage") — [poke-bonk.wiki Rocky Desert](https://poke-bonk.wiki/biomes/rocky-desert/); [poke-bonk.com maps](https://poke-bonk.com/maps/)
- **Zone timer (conflicting):** one guide says each zone has a **10:00 countdown; at 0 the FINAL SWARM spawns (x6 enemies)**; another says zone timers are not a guaranteed completion time and the timer does not force you out of a zone — [search summary of first-run guides: pokebonkguide.com](https://pokebonkguide.com/guides/01-beginner/); [pokebonk.cc](https://pokebonk.cc/guides/getting-started)
- Guides advise leveling and opening Poké Balls before waking the guardian; waking early means fewer levels/items — [pokebonk.gg beginner guide](https://pokebonk.gg/beginner-guide)
- **Difficulty (Classic only):** Normal = x1 baseline. **Hard: enemy HP x1.4, damage x1.42, speed x1.08, count x1.3, Stardust (meta currency) x1.75. Nightmare: HP x1.9, damage x1.96, speed x1.16, count x1.6, Stardust x2.5.** A second fan site gives the same values and calls them configuration multipliers — [PokéBonk Dex difficulties](https://pokebonkdex.com/en/difficulties/); [poke-bonk.com game modes](https://poke-bonk.com/game-modes/)
- In-game prep cards reportedly label Hard "enemies +70%" and Nightmare "enemies +160%", which do not match the x1.3 / x1.6 count multipliers (likely UI summary text) — [PokéBonk Dex difficulties](https://pokebonkdex.com/en/difficulties/)
- Normal, Hard and Nightmare are Classic only; Survival has no difficulty picker and no final victory — [pokebonkgame.org Classic vs Survival](https://pokebonkgame.org/guides/classic-vs-survival/); [megabonk.org survival](https://megabonk.org/pokebonk/survival/)
- **Survival:** a boss arrives every 5 minutes; at milestones you choose a pact (power now in exchange for a curse for the rest of the run); one of three pacts after each milestone, or decline — [megabonk.org survival](https://megabonk.org/pokebonk/survival/); [poke-bonk.wiki survival](https://poke-bonk.wiki/guides/survival-mode/)
- Survival milestone schedule (older/Season 2 builds): guardians at most milestones, **Mew at 15:00, Moltres at 30:00, Mewtwo at 45:00**, Endless Night at 45:00 ("wild Pokémon get stronger every minute"); defeating Mew at 15:00 continues the run rather than winning — [megabonk.org survival](https://megabonk.org/pokebonk/survival/); [poke-bonk.wiki survival](https://poke-bonk.wiki/guides/survival-mode/)
- **Later change (Season 3):** Endless Night at 30, Mewtwo at 35, "Apocalypse" at 40 with increasing difficulty; a wiki says Endless Night moved from minute 45 (Season 2) to minute 30 (Season 3) — [pokebonkwiki.com](https://pokebonkwiki.com/); [pokebonkgame.org](https://pokebonkgame.org/guides/classic-vs-survival/)
- Survival time is your score on the Survival leaderboards; no fixed duration awards a final victory — [poke-bonk.wiki survival](https://poke-bonk.wiki/guides/survival-mode/)
- After the first hour the horde keeps accelerating — [pokebonk.gg](https://pokebonk.gg/)
- Ranked mode exists with "Overtime" and "Challenge Seals" per one fan wiki — [pokebonkguide.wiki ranked](https://pokebonkguide.wiki/ranked/)
- Co-op (matchmaking, team survival, pause) and a "Versus beta" are described by fan sites; one claims a Season 4 "Relay Mode" with a 4-partner squad swapped mid-run (unconfirmed elsewhere) — [pokebonk.lorepond.com co-op](https://pokebonk.lorepond.com/guides/co-op); [pokemon-auto-chess.org multiplayer](https://www.pokemon-auto-chess.org/en/fan-games/pokebonk/multiplayer)

### Inferences
- Classic run length is roughly 3 zones x up to ~10 minutes + shrine fight, so on the order of 25 to 35 minutes if players use most of each zone timer; players can rush the altar to shorten it. (Inference from the 10:00 zone timer claim; no source gives a measured Classic run time.)
- The structure is Megabonk-like (find-the-boss-then-portal, timer pressure ending in a swarm) with a Pokémon "legendary at the shrine" capstone, and a separate endless mode for leaderboards.
- Win = beat the shrine legendary (Classic); lose = HP to 0 (implied, standard). Survival only ends on death.

### Gaps
- No official statement of run length, win screen or loss conditions; no official patch notes read directly (pokebonk.com unreachable).
- Whether the zone timer is a hard countdown to a "Final Swarm" in the current build is contested.
- Exact Survival schedule in the current (Dec 2026) build is unclear (Season 2 vs Season 3 timings).

## Maps: which areas, size, layout, terrain, interactables, procedural vs hand-made

### Takeaway
Maps are themed "regions", not literal Kanto routes: **Viridian Forest** (start, legendary Mew) and **Rocky Desert** (legendary Moltres) in Season 1, then **Storm Coast** (Zapdos) and **Celestial Glacier** (Articuno) in Season 2. Each has 3 zones + shrine. Interactables include guardian altars, Poké Balls (paid chests with a 3-item choice and rising price), Unown/challenge/cursed altars, and Survival events (comets, Meowth, Ditto/Hypno, Snorlax, Magnemite). Map size and generation method are not documented anywhere I could find.

### Cited Findings
- Four maps listed: Viridian Forest, Rocky Desert, Storm Coast (with Zapdos), Celestial Glacier (with Articuno) — [pokebonk.gg](https://pokebonk.gg/)
- Viridian Forest is unlocked from the start; Rocky Desert unlocks after clearing Viridian Forest on Classic (one guide: on Normal); reaching 15:00 in Survival, beating a Survival Mew or a migration portal does not count — [poke-bonk.com maps](https://poke-bonk.com/maps/); [poke-bonk.online maps](https://poke-bonk.online/maps/); [megabonk.org maps](https://megabonk.org/pokebonk/maps/)
- Rocky Desert unlocks Storm Coast; completing Storm Coast unlocks Celestial Glacier — [pokebonk.info maps](https://pokebonk.info/guides/maps/); [pokebonk.homes maps](https://pokebonk.homes/maps/)
- Season 2 added Storm Coast (Zapdos, Thunder Cape Shrine) and Celestial Glacier (Articuno, Sky Lake Shrine), each with six guardians; official patch notes reportedly confirm only maps, shrine legendaries and the six-guardian count. Search summary dated Season 2 as Oct 21 and its end as 4 Nov 17:30 UTC, and printed the year as 2026; given a Halloween tie-in and Oct 2025 launch this is more likely 2025 (unresolved) — [pokebonkgame.io updates](https://pokebonkgame.io/updates/); [pokebonk.org Season 2](https://pokebonk.org/guides/season-2); [pokebonk.info Season 2](https://pokebonk.info/guides/season-2/)
- One fan wiki says Season 1 opened 2 of 6 maps present in the code; another site lists Johto maps Lake of Rage and Mt. Silver, with Suicune as Lake of Rage's final boss (likely a later "Johto" update; unverified) — search summary of [pokebonk-wiki.wiki](https://pokebonk-wiki.wiki/) and others
- Rocky Desert weather: clear, sandstorm, scorching sun; Survival hazards: quicksand that drags you in, burning ground — [poke-bonk.wiki Rocky Desert](https://poke-bonk.wiki/biomes/rocky-desert/); [pokebonk.info maps](https://pokebonk.info/guides/maps/)
- Storm Coast: tides flood the beaches roughly every 90 s; waterspouts pull in wild Pokémon and the player; shrine mechanic: charge three lightning rods to cause a discharge that knocks Zapdos down — [pokebonk.info Season 2](https://pokebonk.info/guides/season-2/); [pokebonk.info maps](https://pokebonk.info/guides/maps/)
- Celestial Glacier has ice hazards (dedicated guide exists) — [pokebonk.info Celestial Glacier](https://pokebonk.info/guides/maps/celestial-glacier/)
- Guardians are picked per run from a per-zone list "by the run's seed"; each zone also has a separate Totem and Summoner — [poke-bonk.wiki Viridian Forest](https://poke-bonk.wiki/biomes/viridian-forest/); [poke-bonk.wiki Rocky Desert](https://poke-bonk.wiki/biomes/rocky-desert/)
- **Guardian altars** wake the zone boss with E; **Unown altars** give a temporary blessing if you stand in their circle until charged; **challenge altars** summon a wave whose clear rewards a ball (Super Ball per one source, Great Ball per another); **cursed altars** add enemies and difficulty for a better item roll — [poke-bonk.com survival events](https://poke-bonk.com/survival-events/); [pokebonkguide.com map & zones](https://pokebonkguide.com/guides/05-map-zones-and-guardians/)
- **Poké Balls on the map** are the item chests: opening costs ₽ (money dropped by wild Pokémon); a paid ball offers a choice of three items and the price rises with each purchase — [survivorsdb.com](https://survivorsdb.com/pokebonk/guide); [poke-bonk.wiki beginner](https://poke-bonk.wiki/guides/beginner-guide/)
- Survival events: comets, Unown altars, Meowth visits, Ditto/Hypno encounters; Snorlax and Magnemite as optional map encounters; "migration portals" exist — [poke-bonk.com game modes](https://poke-bonk.com/game-modes/); [poke-bonk.com survival events](https://poke-bonk.com/survival-events/)
- Map UI: M opens a big map (pauses), holding Tab shows it without pausing; guardian altars, shrines and portals are marked; up to three player markers — [pokebonk-wiki.wiki controls](https://pokebonk-wiki.wiki/controls/); [pokebonkgame.org updates](https://pokebonkgame.org/updates/)
- The game is described as heavily inspired by Megabonk "especially its 3D world and verticality" — [pokebonk.homes](https://pokebonk.homes/); [Dexerto](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/)

### Inferences
- The "seeded per run" guardian pick and per-run altar/shrine locations suggest at least partly procedural placement on hand-authored biome themes (like Megabonk), but no source says whether terrain itself is generated.
- No source mentions PokéCenters or berries as interactables; healing likely comes from items/drops (unverified).
- Maps scale difficulty by progression gate (forest -> desert -> coast -> glacier) plus environmental hazards per biome (sandstorm/quicksand, tides/waterspouts, ice), a cheap way to make each map feel distinct.

### Gaps
- No numbers for map size, zone layout, verticality features (jump pads, cliffs, ramps) or whether zones are separate arenas or areas of one map.
- PokéCenters, berries, NPC trainers, statues/shrine-buffs (Megabonk-style) not confirmed.
- Johto maps (Lake of Rage, Mt. Silver) unverified.

## Enemies: hordes, wave/density scaling, roles, elites, shinies, ramp

### Takeaway
Enemies are wild Kanto Pokémon in hordes; difficulty ramps via difficulty multipliers (Classic), the per-zone timer ending in a x6 "Final Swarm" (one guide), elite waves, Endless Night / Apocalypse ramps (Survival), and wild shinies with 2.5x HP. Role taxonomy (melee/ranged/tank) is not documented in sources found.

### Cited Findings
- Wild Pokémon surround you; a boss every 5 minutes (Survival); after the first hour the horde keeps accelerating — [pokebonk.gg](https://pokebonk.gg/)
- A wave of elite Pokémon, stronger than normal, approaches the player (no timing given) — [overinteractive.live](https://overinteractive.live/en/games/pokebonk)
- Zone timer end: FINAL SWARM spawns with x6 enemies (one guide, contested) — [pokebonkguide.com beginner](https://pokebonkguide.com/guides/01-beginner/)
- Per-zone "Summoner" pools, e.g. Beedrill and Butterfree listed in Viridian Forest zone 1 (column unlabeled; may be summoners/enemy pool) — [poke-bonk.wiki Viridian Forest](https://poke-bonk.wiki/biomes/viridian-forest/)
- Shinies: base 8% chance per zone; + luck/1000 (up to +8 points); Shiny Charm x1.5; flee timer 120 s (150 s with Shiny Charm); rule cited from v0.8.18. Another guide gives a 40 to 420 s window (conflict) — [pokebonk.gg shiny](https://pokebonk.gg/shiny); [pokemon-auto-chess.org shiny](https://www.pokemon-auto-chess.org/en/fan-games/pokebonk/shiny)
- A wild shiny has 2.5x the HP of a normal wild Pokémon at that point; catching it counts toward the Shiny Collection, not as a normal unlock — [pokebonk.gg beginner](https://pokebonk.gg/beginner-guide); [pokebonk.gg shiny](https://pokebonk.gg/shiny)
- Difficulty scales enemy HP/damage/speed/count (see multipliers above) — [PokéBonk Dex](https://pokebonkdex.com/en/difficulties/)
- Endless Night: wild Pokémon get stronger every minute — [megabonk.org survival](https://megabonk.org/pokebonk/survival/)
- Challenge Seal "Horde" exists (more enemies during a boss fight, inferred from name) — [pokebonkwiki.com bosses](https://pokebonkwiki.com/guides/bosses/)

### Inferences
- Shinies function like Megabonk-style rare roaming targets: timed, tanky, rewarding (collection) rather than mandatory.
- Swarm scaling is time-based within a zone plus a step up per zone/map; the x6 Final Swarm is the soft "leave now" pressure.

### Gaps
- No spawn-rate curves, enemy counts on screen, enemy role list, or per-zone enemy rosters beyond fragments.
- "Alpha" wild Pokémon exist (Support Alphas are caught with a Friend Ball) but their spawn rules were not found.

## Bosses: which, when, attacks, mini-bosses

### Takeaway
Each zone has a **guardian** (a fully evolved/strong Kanto Pokémon chosen per run from a 3-option pool), woken at an altar; the map's **legendary** waits at the shrine. Boss design rules per fan guides: a shared moveset (Burst, Shockwave you jump over; Fury adds Whirlwind, Skyfall, Hostile Ground), damage capped at 1/3 max HP per hit, "Impatience" after 12 s without damage, "Exhausted" double damage every 20 s in long fights, short CC windows, and optional "Challenge Seals" (pick from 3 of 6) for rewards.

### Cited Findings
- Viridian Forest guardian pools: zone 1 Scyther / Raichu / Golduck; zone 2 Pinsir / Poliwrath / Persian; zone 3 Nidoking / Golem / Arcanine; shrine: Mew — [poke-bonk.online maps](https://poke-bonk.online/maps/); [poke-bonk.wiki Viridian Forest](https://poke-bonk.wiki/biomes/viridian-forest/)
- v0.7.7 in-game test: Scyther as zone 1 guardian had 4,203 HP — [pokebonk-wiki.wiki in-game tests](https://pokebonk-wiki.wiki/in-game-tests/)
- Rocky Desert guardian candidates: zone 1 Sandslash / Hitmonlee / Dodrio; zone 3 Nidoqueen / Aerodactyl / Dragonite; shrine: Moltres (Fire/Flying) — [poke-bonk.wiki Rocky Desert](https://poke-bonk.wiki/biomes/rocky-desert/)
- Storm Coast guardians: Kingler, Electrode, Gyarados, Tentacruel, Starmie, Electabuzz; legendary Zapdos. Celestial Glacier: Dewgong, Hypno, Cloyster, Jynx, Lapras, Alakazam; legendary Articuno — [pokebonk.info Season 2](https://pokebonk.info/guides/season-2/); [pokebonk-wiki.wiki Celestial Glacier](https://pokebonk-wiki.wiki/regions/celestial-glacier/)
- Season 2 guardians have specific counters: Kingler "Clamp Guard" (attack from behind), Electrode "Minefield", Gyarados Hyper Beam with a recharge window, Dewgong "Ice Sled", Hypno "Hypnotic Pendulum", Cloyster shell (barely damaged when closed, nearly double when open); some details are from the announcement and unverified in client — [pokebonk.co bosses](https://pokebonk.co/guides/bosses); [pokebonk.info Celestial Glacier](https://pokebonk.info/guides/maps/celestial-glacier/)
- Guardians enter **Fury** at low HP (attack faster, chain signature moves; exact % unverified) — [pokebonkwiki.com bosses](https://pokebonkwiki.com/guides/bosses/); [pokebonk.info bosses](https://pokebonk.info/guides/bosses/)
- Base attacks Burst and Shockwave (jump over it); Fury adds Whirlwind, Skyfall, Hostile Ground — [pokebonkwiki.com bosses](https://pokebonkwiki.com/guides/bosses/)
- One boss hit can take at most about 1/3 of your max HP, then applies "Wounded" (half healing for 4 s) — [pokebonkwiki.com bosses](https://pokebonkwiki.com/guides/bosses/)
- **Impatience:** 12 s without taking damage, the guardian attacks more often. **Exhaustion:** if a fight lasts much longer than expected, the boss takes double damage every 20 s ("Exhausted!") — [pokebonkwiki.com bosses](https://pokebonkwiki.com/guides/bosses/); [pokebonk.info bosses](https://pokebonk.info/guides/bosses/)
- CC on bosses: freeze/sleep/stun ~2 s, then immune to those for 5 s — [pokebonkwiki.com bosses](https://pokebonkwiki.com/guides/bosses/)
- **Challenge Seals:** before waking a guardian at the Monument or a legendary at the Shrine, choose from 3 of 6 seals: Fury (starts enraged), Agility (attacks 25% faster), Heal Block (healing to 1/4), Horde, Timer, Double Team — [pokebonkwiki.com bosses](https://pokebonkwiki.com/guides/bosses/); [pokebonkguide.wiki ranked](https://pokebonkguide.wiki/ranked/)
- Moltres' (as a partner) passive includes a 6 m ring of flames every 6 s; unlocking Moltres requires beating it in Rocky Desert on Hard — [pokebonk.homes Moltres](https://pokebonk.homes/pokedex/moltres/)
- Survival: Mew 15:00, Moltres 30:00, Mewtwo 45:00 (later: Mewtwo 35:00) — see Run structure section sources

### Inferences
- The guardian rule set (cap per hit, anti-stall Impatience, anti-slog Exhaustion, CC immunity window) is a reusable, boss-agnostic framework; per-boss identity comes from 1 to 2 signature mechanics plus a "counter" (attack from behind, wait for shell to open, punish recharge).
- "Totem" and "Summoner" per zone suggest mini-boss/elite tiers below guardians (names only; behaviour unknown).

### Gaps
- No HP numbers beyond the one v0.7.7 test; no attack timings/telegraph shapes; Mew/Mewtwo/legendary patterns not found; mini-boss rules unknown.

## Catching / team: starters, catching, party, unlockable characters

### Takeaway
You play as one Pokémon ("partner"). Bulbasaur, Charmander or Squirtle is the free first pick. Permanent roster = the **League** (fan guides count 79 Kanto families; one site 138 incl. Johto). Unlocking works as: finish a challenge -> the Pokémon appears in a later run -> weaken it and press E / throw a Poké Ball to catch it. Mid-run, **Support Alphas** caught with a Friend Ball fight beside you for that run only (2 slots, 3 with a Lab upgrade). Meta progression: Stardust, the Lab, Bonk Coins (cosmetics).

### Cited Findings
- Each run starts with one of three starters — [Dexerto](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/)
- First run: choose Bulbasaur, Charmander or Squirtle free; that family becomes the first League member; the other two unlock after a short prerequisite (about 2 runs finished, losses count), then appear in zones to weaken and catch with E — [pokebonk.gg unlock](https://pokebonk.gg/unlock-pokemon); [pokebonk.info unlock](https://pokebonk.info/guides/unlock-pokemon/); [pokebonkguide.wiki](https://pokebonkguide.wiki/unlock-pokemon/)
- Finishing a challenge does not add the Pokémon; it appears in the next run; defeat it and throw the Poké Ball — [pokebonk.cc unlocking partners](https://pokebonk.cc/guides/unlocking-partners); [megabonk.org how to catch](https://megabonk.org/pokebonk/how-to-catch-pokemon/)
- Roster size: "All 79" League challenges (several sites) vs "All 138" (pokebonk.co, likely after a Johto update) — [megabonk.org unlocks](https://megabonk.org/pokebonk/unlocks/); [pokebonk.co unlock](https://pokebonk.co/guides/unlock-pokemon)
- Example challenge: Pikachu — defeat 10,000 Pokémon in rain (138-family version) — [pokebonk.co unlock](https://pokebonk.co/guides/unlock-pokemon)
- Legendary unlock example: Moltres — beat it in Rocky Desert on Hard — [pokebonk.homes Moltres](https://pokebonk.homes/pokedex/moltres/)
- **Support Alphas:** caught with a Friend Ball, fight beside you for one run, never join the League; base 2 slots, Lab upgrade to 3 — [megabonk.org how to catch](https://megabonk.org/pokebonk/how-to-catch-pokemon/)
- Partners have role passives, e.g. Kangaskhan "Parental Bond" repeats every hit at 25% damage; Sandshrew +30% speed in sandstorm; Ultimates, items and Lab upgrades are shared across partners (Stardust-funded) — [megabonk.org how to catch](https://megabonk.org/pokebonk/how-to-catch-pokemon/); [poke-bonk.wiki Rocky Desert](https://poke-bonk.wiki/biomes/rocky-desert/)
- Evolutions and Ultimate attacks happen in run — [Dexerto](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/)
- Season 2 added "Fusions" and the Lab — [pokebonk.org Season 2](https://pokebonk.org/guides/season-2); [pokebonk.info Season 2](https://pokebonk.info/guides/season-2/)
- Clan system highlighted at announcement — [Webiano](https://webiano.digital/pokebonks-creator-says-an-ai-model-helped-build-the-3d-pokemon-models/)

### Inferences
- "151 Pokémon" (press) and "79 partners" (guides) are consistent: Kanto's 151 species collapse to roughly 79 evolution families, and you unlock a family, then evolve within a run.
- Catching splits into two loops: a meta loop (challenge -> spawn -> catch = new playable character) and an in-run loop (Friend Ball Alphas = temporary pets/turrets). For an equivalent design: unlock characters by in-run achievements that then require a "capture encounter", plus limited temporary companions.

### Gaps
- How often Alphas spawn, how strong Support allies are, and whether Friend Balls are bought or found: unknown.
- Evolution trigger in run (level? item?) not found.

## Player reception: pacing, difficulty, content

### Takeaway
Little substantive player criticism surfaced. Reviews are mixed-to-positive: praise for the addictive loop and nostalgic charm; complaints about camera motion sickness, progression variety and early unlock pacing. No Lemmy or Reddit discussion was retrievable.

### Cited Findings
- Retrogems: player score 13.3/20 from 9 reviews (6 recommend, 3 "not for me"); notes the week-long beta balancing — [Retrogems](https://retrogems.fr/en/pokebonk-free-pokemon-survivors-browser-game/)
- Youxi Chaguan: controls mostly movement and jumping since skills fire automatically; satisfying with nostalgic charm — [Youxi Chaguan](https://youxichaguan.com/en/archives/215625)
- Remakit: 4.4/5, addictive roguelite loop; motion sickness and disorientation from aggressive camera sensitivity in longer runs — [Remakit](https://www.remakit.com/pokebonk/)
- A user comment wishes for more progression variety and earlier unlocks (low-reliability portal page) — [games-unblocked.org](https://games-unblocked.org/unblocked/pok-bonk)
- 36Kr: developer heavily used AI tools for scenarios, art, VFX and music; Webiano: Blender + an AI model for 3D models, art from fan images — [36Kr](https://eu.36kr.com/en/p/4061092152579207); [Webiano](https://webiano.digital/pokebonks-creator-says-an-ai-model-helped-build-the-3d-pokemon-models/)

### Inferences
- Anti-stall boss rules (Exhaustion, Impatience) and the zone timer's Final Swarm suggest the dev tuned against slow, overly long fights, a common survivors pacing complaint.
- The many unlock challenges (e.g. 10,000 kills in rain) imply a grind-heavy meta, consistent with the "earlier unlocks" wish.

### Gaps
- Lemmy post (lemmy.world/post/55328262), Reddit threads and YouTube chapters could not be accessed or did not surface in search; no direct "too easy / too long" opinions found.
- The developer's own social posts / official patch notes were not reachable (pokebonk.com blocked in this session).
