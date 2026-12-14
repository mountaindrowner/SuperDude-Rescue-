# PokéBonk: moment-to-moment gameplay feel

Research date: 2026-12-14. Method: web search only.

**Source-quality warning (read first).**
- Direct page fetches were blocked in this research session: dexerto.com and pokebonk.com did not resolve through the session's network allowlist. So every finding below comes from search-engine extracts of the pages, not from reading full pages. Quotes are as the search tool returned them. To verify, allow those hosts and re-read the pages.
- Almost all detailed mechanics come from a large swarm of unofficial fan or SEO "guide" sites (pokebonk.gg, .co, .org, .wiki, .info, poke-bonk.com, pokebonkdex.com, megabonk.org/pokebonk, and others). Many of them contradict each other on numbers and on the "current" version (anything from v0.6.3 to v0.10.13 shows up). Some say they datamined the game. Treat each number as "one fan site says, for one version".
- Dating conflict: the brief says launch was about Oct 14, 2025. Several fan pages give their patch dates as **October 2026** (for example "v0.8.5 (October 21, 2026)", and "Beta 0.6.3, checked 18 October 2026"). Dexerto only says "October 14", with no year in the extract. Either the fan sites have the year wrong, or the game launched in Oct 2026. Not resolved. The game's own patch history should settle it.
- Only one news outlet (Dexerto) was confirmed covering it, plus Digg (an aggregator), RetroGems (a small blog) and webiano.digital. No real Reddit or Lemmy player threads came back from search.

---

## 1. Movement (speed, jump, glide, slide/dash, verticality, Megabonk comparison)

### Takeaway
You run your Pokémon directly in third person with WASD. Space jumps, and holding Space glides if the Pokémon can fly. Shift is a slide in most guides (one says dash). The world is built for verticality (cliffs, jumps), copying Megabonk's "vertical 3D space". No source gives a base move speed in units. The only hard numbers are speed and jump modifiers on items or kits, a soft cap on speed stacking, and slide invulnerability timings.

### Cited Findings
- The developer, Charcher, said in Spanish (Oct 14) that the game is heavily inspired by Megabonk's world mechanics and its **vertical 3D space**. — [Dexerto via search](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/)
- You pick Bulbasaur, Charmander or Squirtle and explore "a world with cliffs and jumps". — [pokebonk.gg](https://pokebonk.gg/) (fan site)
- Controls: WASD or the arrow keys move your Pokémon. **Space = jump; hold it to glide when your Pokémon can fly.** — [pokebonk.co controls](https://pokebonk.co/guides/controls); [pokebonk.wiki controls](https://pokebonk.wiki/guides/controls-and-aiming/); [pokebonk.today controls](https://pokebonk.today/pokebonk-controls/)
- **Shift** is listed as **slide** in some guides and as **dash** in another ("Dash | Shift"). — summary of [pokebonk.games controls](https://pokebonk.games/guides/controls/), [pokebonk.co](https://pokebonk.co/guides/controls), [pokebonk.lorepond.com](https://pokebonk.lorepond.com/guides/controls)
- A slide exists as a mechanic: the item **Shed Shell** gives invulnerability during a slide, which a patch cut to **0.35 s with a 0.8 s recharge** "so it can no longer be chained forever". — [pokebonk.org updates](https://pokebonk.org/updates) / patch-note aggregators ([pokebonk.wiki patch notes](https://pokebonk.wiki/guides/patch-notes/))
- Speed soft cap: "**Movement speed above ×3 has reduced effect**" (Survival mode, v0.8.5). — [pokebonk.org updates](https://pokebonk.org/updates); [pokebonkgame.io updates](https://pokebonkgame.io/updates/)
- Extra jumps exist as kit modifiers: Rhyhorn's "Prehistoric Wings" gives **+15% speed and +1 jump**, you glide by holding Jump, and "while airborne (and for 1 s after landing), your attacks deal **×1.25 damage**". — [pokebonk.co tier list](https://pokebonk.co/tier-list); [pokebonk-wiki.wiki ultimates](https://pokebonk-wiki.wiki/ultimates/)
- Aerodactyl's flying-type gliding helps it meet that airborne-damage condition. — [pokebonk.co tier list](https://pokebonk.co/tier-list)
- Bug fix in v0.8.78: "Jumping that only worked once per map and keys that got stuck now respond properly." — patch aggregators ([pokebonk.wiki patch notes](https://pokebonk.wiki/guides/patch-notes/), [survivorsdb updates](https://survivorsdb.com/pokebonk/updates))
- Lab (meta) upgrades and held items change mobility and pickup. One related number: the Lab upgrade "Magnetism" gives +0.6 pickup range per level (max 5, first level 70 Stardust). — [pokebonkgame.io lab upgrades](https://pokebonkgame.io/wiki/lab-upgrades/)
- Megabonk, for comparison (its own community guides): bunny hopping keeps speed but does not build it from a standstill. Sliding down slopes gains more speed than being in the air. Holding two direction keys (strafing diagonally) or turning the camera while moving builds speed. With about +20% movement speed you can reach "insane speeds". — [Steam: Megabonk movement tips](https://steamcommunity.com/app/3405340/discussions/0/600790307912615909/); [Steam guide "How To Go Fast"](https://steamcommunity.com/sharedfiles/filedetails/?id=3580446535); [dtgre Megabonk movement guide](https://www.dtgre.com/2025/10/megabonk-advanced-movement-bunny-hop-sliding-guide.html)
- Megabonk reviews praise "Source-engine" momentum physics, plus jumping, sliding and wall-hugging. — [Megabonk reviews summarised in search](https://game8.co/articles/reviews/megabonk-review); [gameshub review](https://www.gameshub.com/news/reviews/megabonk-review-2832477/)
- A fan comparison page says the two share a similar loop and that Megabonk is a useful genre reference for movement, wave pressure and build drafting. — [playpokebonk.com PokeBonk vs Megabonk](https://playpokebonk.com/pokebonk-vs-megabonk)

### Inferences
- The traversal set looks like Megabonk's (jump, slide, verticality, extra jumps as upgrades), with one Pokémon twist: **glide-on-hold for Flying types**, and kits that reward being airborne (×1.25 airborne damage). So vertical play feeds back into damage, not only escape.
- The ×3 speed soft cap and the slide-invulnerability nerf suggest players were stacking speed and slide i-frames to trivialise runs. That is a sign movement is a big source of power, as in Megabonk.
- Whether PokéBonk has Megabonk's momentum tech (bunny-hop speed keeping, slope-slide speed gain, strafe acceleration) is unknown. No source mentions it for PokéBonk.

### Gaps
- No base movement speed, jump height, gravity, glide fall rate, slide length or slide cooldown (outside Shed Shell) was found.
- No confirmation of ramps, jump pads, climbing or ledge grabs in PokéBonk.
- Whether Shift is slide or dash (or changed between versions) is unresolved.
- No hands-on comparison of how traversal "feels" against Megabonk.

---

## 2. Camera

### Takeaway
A mouse-orbit third-person camera behind your Pokémon, with mouse-wheel zoom (touch: drag to orbit, pinch to zoom). There is optional target lock (right-click) and an aim-mode toggle (Q). Sensitivity and Invert Y are in settings. Camera speed and motion sickness are the most often reported complaints.

### Cited Findings
- The mouse turns the camera. The mouse wheel zooms ("Mouse wheel | Camera zoom | Adjust how close the camera sits"). — [pokebonk.lorepond.com controls](https://pokebonk.lorepond.com/guides/controls); [pokebonk.co controls](https://pokebonk.co/guides/controls)
- Mobile: a left-side joystick, drag to move the camera, pinch to zoom, on-screen buttons on the right. — [pokebonk.co mobile](https://pokebonk.co/guides/mobile); [pokebonk.co controls](https://pokebonk.co/guides/controls)
- **Right-click locks a target**. **Q** switches auto and manual aim. Manual aim fires toward where the camera faces. — [pokebonk.co controls](https://pokebonk.co/guides/controls); [pokebonk.wiki controls & aiming](https://pokebonk.wiki/guides/controls-and-aiming/)
- Settings → Controls has mouse sensitivity and Invert Y. One guide says the camera can turn the wrong way on some controllers, and there is an option to change how the right stick is read. — [pokebonk.org troubleshooting](https://pokebonk.org/guides/troubleshooting); [pokebonk.info troubleshooting](https://pokebonk.info/guides/troubleshooting/)
- A "farther camera" is suggested as a lag fix, which implies distance changes rendering cost. — [pokebonk troubleshooting guides](https://pokebonkgame.io/guides/troubleshooting/)
- A review names the camera as the main drawback: "aggressive camera sensitivity and rapid mouse adjustments triggered serious vestibular disorientation and motion sickness during extended runs". — [Remakit review](https://www.remakit.com/pokebonk/)
- A user report (Oct 20; Firefox on CachyOS Linux) describes a very fast camera even at minimum sensitivity. The guide that reports it could not reproduce it. — [pokebonk.org troubleshooting](https://pokebonk.org/guides/troubleshooting)
- A fan wiki lists "the camera or attacks feel wrong" as a common complaint, and points to Q (aim mode) as the usual cause. — [pokemonsurvivor.wiki](https://pokemonsurvivor.wiki/pokebonk/)
- Patches reportedly fixed the camera rotation after menus. — [troubleshooting/patch aggregators](https://pokebonk.lorepond.com/guides/troubleshooting)
- A big-map zoom (mouse wheel, pinch or buttons) came in v0.8.17. — [pokebonkgame.io updates](https://pokebonkgame.io/updates/)
- Megabonk reviews also say its camera struggles in tight or fast areas. — [Megabonk review roundup](https://gamecritix.co.uk/megabonk-review/)

### Inferences
- The camera is a free-orbit camera, like Megabonk's. Its facing also matters for aiming in manual mode, so the camera is an input, not just a view.
- "Feels wrong" complaints likely come from players who switched to manual aim by accident (Q), so moves fired toward the camera instead of at the nearest enemy. A lesson for replicating it: make the aim mode very visible on the HUD.

### Gaps
- No default camera distance, pitch angle, FOV or follow damping/lag values were found.
- Whether lock-on also turns the camera (a soft lock) or only aims is unclear.

---

## 3. Controls (keyboard/mouse, controller, touch)

### Takeaway
Full keyboard/mouse, gamepad (in runs and all menus since v0.5.1) and automatic touch mode on phones and tablets. Keys can be rebound, apart from a few reserved keys.

### Cited Findings
- Key map from fan guides: **WASD/arrows** move; **mouse** camera; **Space** jump (hold = glide for fliers); **Shift** slide (or dash); **R** Ultimate; **Y** Auto-Ultimate toggle (another guide says it is in Settings → Controls); **Q** auto/manual aim; **right-click** lock a target; **E** interact; **Esc** pause; **mouse wheel** zoom; **H** hides attacks and damage numbers together for the run. — [pokebonk.co controls](https://pokebonk.co/guides/controls); [pokebonk.games controls](https://pokebonk.games/guides/controls/); [pokebonk.today controls](https://pokebonk.today/pokebonk-controls/); [pokebonk.org troubleshooting (H key)](https://pokebonk.org/guides/troubleshooting)
- Keys can be rebound in Settings. Reserved keys that can't be changed: Esc, Enter, Tab and 1 to 4. — [controls guides summary](https://pokebonk.wiki/guides/controls-and-aiming/)
- Gamepad: "Controller support in runs and all menus arrived in v0.5.1; later patches added more controller settings". Xbox, PlayStation and generic pads map automatically, and there is a dead-zone slider. — [poke-bonk.wiki how to play](https://poke-bonk.wiki/guides/how-to-play/); [pokebonk-wiki.wiki controls](https://pokebonk-wiki.wiki/controls/)
- Touch: switches on automatically on phones and tablets (virtual joystick plus buttons). It can be forced in Settings → Controls → Touch controls. — [pokebonk.co mobile](https://pokebonk.co/guides/mobile); [megabonk.org/pokebonk mobile](https://megabonk.org/pokebonk/mobile/)
- Unofficial native wrappers (Android/Windows, with controller support) exist on GitHub. One copy is marked DEPRECATED. — [GitHub benladen/unofficial_pokebonk_app](https://github.com/benladen/unofficial_pokebonk_app); [GitHub JOWEND04 fork](https://github.com/JOWEND04/unofficial_pokebonk_app)
- iPhone: an option to "Play sound with the iPhone on silent". — [playpokebonk.net settings](https://playpokebonk.net/en/guides/settings-controls)

### Inferences
- The control set is small. Survivors-style auto-fire means the only "skill" inputs are move, jump/glide, slide, the Ultimate and (optionally) aim or lock-on.

### Gaps
- No default controller button layout was found.
- No source describes how touch handles jump/slide/Ultimate button placement in detail.

---

## 4. Combat (auto vs aimed, moves, Ultimates, types, who you control)

### Takeaway
You ARE the Pokémon (a starter partner that you drive directly). Its up to 4 moves auto-fire on cooldown at the nearest enemy (or toward the camera in manual aim). Level-ups offer 3 cards (new move / move level / held item). Moves level to 5 (or 8 per other guides) and can be fused at "Bill's Machine". A charged **Ultimate** on **R** makes you invulnerable while it plays. Per-Pokémon signature Ultimates are often "dash/jump between enemies" sequences. A softened Pokémon type chart applies (×1.35 super effective, ×0.8 resisted, ×0.5 immune, +25% STAB).

### Cited Findings
- You choose a starter (Bulbasaur, Charmander, Squirtle) and "your partner attacks automatically". — [search summary of Dexerto + RetroGems](https://retrogems.fr/en/pokebonk-free-pokemon-survivors-browser-game/)
- "Your attacks fire automatically while you keep moving through the swarm. Your job is mainly positioning and choosing upgrades." — [fan guides via search](https://poke-bonk.net/)
- Moves fire automatically when their cooldown ends. Real cooldown = base cooldown / attack speed. — [poke-bonk.online moves DB](https://poke-bonk.online/moves/)
- Cooldown floor is disputed: **0.6 s**, with time shaved below that turned into extra damage up to ×5 — [pokebonkdex.com damage](https://pokebonkdex.com/en/mechanics/damage/); versus a **0.12 s** floor — [poke-bonk.com combat mechanics](https://poke-bonk.com/combat-mechanics/)
- Example move numbers (version-dependent): one move at **15.2 damage per hit, 1.1 s cooldown**. — [pokebonkdb.org attacks](https://pokebonkdb.org/wiki/attacks). Worked example: base 20 rises to a 38.6 final hit after the stat, type and effectiveness multipliers. — [pokebonkdex.com damage](https://pokebonkdex.com/en/mechanics/damage/)
- Moves have "shapes" (projectile/area categories are catalogued by shape) and fusion recipes. — [pokebonkdb.org attacks](https://pokebonkdb.org/wiki/attacks); [pokebonk.wiki mechanics & glossary](https://pokebonk.wiki/guides/mechanics-and-glossary/)
- Automatic aim targets the closest enemy. Manual aim fires toward the camera. — [pokebonk.co controls](https://pokebonk.co/guides/controls)
- Level-up: "pauses the game and offers three choices: a new move (your Pokémon can know four), a level for a move you know (up to Lv 5, where it evolves into a stronger move), or a held item (up to four, each up to Lv 5)". The Lab's "Fourth option" upgrade adds a 4th card. — [pokebonk.co move fusions / guide summary](https://pokebonk.co/guides/move-fusions); [pokebonkgame.io lab upgrades](https://pokebonkgame.io/wiki/lab-upgrades/)
- Bill's Machine fuses two moves at level 8+ (another guide: "both at max level (8 by default)"). The fusion takes the first move's slot and frees the other. — [pokebonk.co move fusions](https://pokebonk.co/guides/move-fusions); [pokebonkbuilds.com move fusions](https://pokebonkbuilds.com/move-fusions). NOTE: this conflicts with the "up to Lv 5" figure above. The move cap probably differs by version or with the TM Case item.
- RetroGems: upgrade cards can add a move, strengthen an attack or give a vitamin. — [retrogems.fr](https://retrogems.fr/en/pokebonk-free-pokemon-survivors-browser-game/)
- **Ultimate**: "Your Ultimate charges as you fight. Press R (or tap the Ultimate button) when it is ready; **you are invulnerable while it plays**." Other guides say it "charges while you survive". — [pokebonk.gg beginner guide](https://pokebonk.gg/beginner-guide); [controls guides](https://pokebonk.co/guides/controls)
- Auto-Ultimate fires on its own once charged **and enemies are near**. — [pokebonk.co controls](https://pokebonk.co/guides/controls)
- The Ultimate tier follows evolution stage ("evolving matters"). — [pokebonk.gg builds](https://pokebonk.gg/builds)
- Signature Ultimate examples: **Rattata "Frenzied Attack"**: "jump from enemy to enemy biting **seven** times, invulnerable while it lasts". **Doduo "Pecking Rush"**: "dash between enemies delivering **nine** double pecks, invulnerable". **Aerodactyl**: a dive Ultimate with "a strong area finish". One guide counts **63 signature Ultimates plus shared-by-type** ones. — [pokebonk-wiki.wiki ultimates](https://pokebonk-wiki.wiki/ultimates/); [pokebonk.co tier list](https://pokebonk.co/tier-list)
- A co-op patch closed "two endless-invulnerability tricks ... opening and closing the slot machine in co-op, and chained automatic Ultimate". — [patch summary via search](https://pokebonk.co/tier-list)
- **Type chart** (fan sites agree): super effective **×1.35**, resisted **×0.8**, immune **×0.5**, dual-type products capped at **×0.4 to ×1.8**. **STAB +25%** (+56% with Adaptability). Weather: boosted types ×1.3, reduced ×0.75. — [pokebonk.info mechanics](https://pokebonk.info/guides/mechanics/); [poke-bonk.com combat mechanics](https://poke-bonk.com/combat-mechanics/)
- Status effects and "elemental reactions" exist as systems. — [pokebonk.info mechanics](https://pokebonk.info/guides/mechanics/); [poke-bonk.com combat mechanics](https://poke-bonk.com/combat-mechanics/)
- Evolution happens automatically in-run at set levels. Bulbasaur: stage 2 at **Lv 24**, final at **Lv 41** (pokebonk.gg, from the game code). Squirtle Lv 24 / Lv 44 (poke-bonk.net). pokebonkgame.net claims Lv 8 / Lv 20 for every starter. Evolution can be switched off in the pause menu. — [pokebonk.gg beginner guide](https://pokebonk.gg/beginner-guide); [poke-bonk.net how to play](https://poke-bonk.net/how-to-play/); [pokebonkgame.net](https://pokebonkgame.net/how-to-play/)
- Roster: Dexerto/RetroGems say 151 Kanto Pokémon. Fan sites list 79 "partners" and later 138 partners by Season 3/4, which suggests the playable roster grew in patches. — [megabonk.org pokemon finder](https://megabonk.org/pokebonk/pokemon/); [pokebonk.co Season 4 tier list](https://pokebonk.co/tier-list)

### Inferences
- **The core feel choice: "you are the monster"**. There is no trainer avatar in any description. The Pokémon is the player character, its moves are the survivors-style weapons, and evolution is the "weapon evolution / level-milestone" moment.
- Ultimates fill the "panic button" role (invulnerable, screen-clearing, often an auto-targeted dash chain between enemies). That gives a bursty skill moment over an otherwise passive auto-fire loop.
- Type multipliers are much flatter than the main games (×1.35 / ×0.8 rather than ×2 / ×0.5), so type matters but never decides a fight. That suits a horde game.
- Lock-on (right-click) and manual aim (Q) are opt-in layers on top of auto-aim. So the default is pure survivors, with aiming for players who want control.

### Gaps
- What an Ultimate looks like on screen (camera cut, slow-mo, banner) is not described anywhere I could reach.
- How fast the Ultimate charges (per kill? per damage? per second?) is not quantified. Sources say both "as you fight" and "while you survive".
- No first-party patch notes were read. All numbers are fan-reported.

---

## 5. Juice and feedback

### Takeaway
Very little first-hand description exists. What can be confirmed: damage numbers exist (H hides them along with attack visuals), screen shake has toggle and intensity settings, the audio has separate music / effects / **Pokémon cries** sliders, XP comes as "candy" pickups with a magnet radius, level-up pauses the game for card picks, and evolution happens automatically mid-run.

### Cited Findings
- Settings: "Screen shake" and "Shake intensity" ("inspect these if repeated hits make the camera difficult to read"). — [pokebonk.org troubleshooting](https://pokebonk.org/guides/troubleshooting)
- The **H** key hides/shows attacks **and damage numbers** together for the current run. — [pokebonk.org troubleshooting](https://pokebonk.org/guides/troubleshooting); [poke-bonk.com troubleshooting](https://poke-bonk.com/troubleshooting/)
- Sound settings: master, music, effects, **Pokémon cries**, mute in background. — [playpokebonk.net settings](https://playpokebonk.net/en/guides/settings-controls)
- Graphics: High/Medium/Low (v0.6.2). "Enemies drawn": Nearby (300 closest), Very close (120) or Shadows only (v0.8.81). Enemies still exist but fewer models are drawn. — [pokebonk.wiki browser troubleshooting](https://pokebonk.wiki/guides/browser-troubleshooting/); [pokebonk-wiki.wiki troubleshooting](https://pokebonk-wiki.wiki/troubleshooting/)
- XP pickups are **candies**. The held item Magnet gives **+30% candy pickup range per level** (another guide says Magnet is an Electric damage boost, a conflict). The Lab "Magnetism" upgrade gives +0.6 range per level. — [pokebonk.co / poke-bonk.com items](https://poke-bonk.com/items/); [pokebonkgame.io lab upgrades](https://pokebonkgame.io/wiki/lab-upgrades/)
- Level-up pauses the game and shows 3 cards (4 with the Lab upgrade). — [guide summary](https://pokebonk.co/guides/move-fusions)
- Meta progression: the "Lab" with "Stardust" currency (for example Magnetism, first level 70 Stardust). — [pokebonkgame.io lab upgrades](https://pokebonkgame.io/wiki/lab-upgrades/)
- Charcher said AI tools helped make the 3D Pokémon models (with Blender). Pokémon data comes from PokeAPI. — [webiano.digital](https://webiano.digital/pokebonks-creator-says-an-ai-model-helped-build-the-3d-pokemon-models/)

### Inferences
- The "Enemies drawn" setting at 300 / 120 shows the design target is very large hordes (hundreds on screen). It also shows that rendering crowds is the main performance limit in a browser.
- Pokémon cries having their own slider suggests every Pokémon makes its cry often (spawns, hits, evolutions). That is a cheap but strong layer of audio identity a designer could copy with original creature voices.

### Gaps
- No description of hit effects, hit-stop, knockback, death pops or the evolution animation.
- No information on the music (original or remixed Kanto themes), or on level-up or evolution stingers.
- No candy magnet base radius found.

---

## 6. What players say feels good or bad

### Takeaway
Hardly any real player voice could be reached. The main recorded negative is the camera (too fast or sensitive, motion sickness), plus confusion over aim mode, input bugs (jump once per map, stuck keys) and browser performance. Positives are mostly framing from press: the appeal of Pokémon in Megabonk's formula, free, in the browser.

### Cited Findings
- Negative: camera sensitivity and motion sickness. — [Remakit review](https://www.remakit.com/pokebonk/)
- Negative: a very fast camera at minimum sensitivity (Firefox/CachyOS report, Oct 20). — [pokebonk.org troubleshooting](https://pokebonk.org/guides/troubleshooting)
- Negative: "the camera or attacks feel wrong" is a common complaint, tied to the Q aim-mode toggle. — [pokemonsurvivor.wiki](https://pokemonsurvivor.wiki/pokebonk/)
- Negative: bugs patched for jumping only working once per map and stuck keys (v0.8.78), and camera rotation after menus. — [pokebonk.wiki patch notes](https://pokebonk.wiki/guides/patch-notes/)
- Balance exploits patched: infinite slide i-frames (Shed Shell), chained auto-Ultimate invulnerability, speed above ×3. — [pokebonk.org updates](https://pokebonk.org/updates)
- Context: Charcher asked for player feedback in a weeklong balancing beta at launch. — [Dexerto via search](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/)
- Community: r/PokeBonk now covers this 3D game after an Oct 23 moderator handoff (the earlier project of the same name became "PokéSwarm"). Also r/PokeBonkGame and r/pokebonked, Charcher's Discord, and @ImCharcher on X. — [pokebonk.org community FAQ](https://pokebonk.org/guides/community-faq)
- Megabonk, for contrast: movement is praised ("really satisfying ... Source-engine momentum"), and its camera is criticised in tight or fast areas. — [Megabonk reviews](https://game8.co/articles/reviews/megabonk-review)

### Inferences
- Lessons for a replica: (a) ship conservative default camera sensitivity with a wide range and acceleration off; (b) make the aim mode obvious; (c) cap stacking movement speed and slide i-frames, since players will chain them.

### Gaps
- No Reddit, Lemmy (lemmy.world/post/55328262), Digg comment, YouTube or TikTok player impressions could be reached. Searches returned only fan guide sites. A designer needing real player sentiment should read r/PokeBonk and the Lemmy thread directly, or allow those hosts in this session's network settings and re-run.
