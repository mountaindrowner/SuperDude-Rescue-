# PokéBonk: tech, development history and reception

Research date: 2026-12-14. Method: web search only. Every direct page fetch failed in this session because the hosts are outside the sandbox's allowed network (pokebonk.com, dexerto.com, digg.com and webiano.digital all returned ENOTFOUND). So nothing here comes from reading pokebonk.com itself. Everything below comes from search-engine snippets and summaries of the cited pages. Many "pokebonk.*" domains are unofficial SEO fan guides that contradict each other, so treat their specifics (version numbers, dates, counts) as low confidence unless a primary source agrees.

**IMPORTANT DATE CORRECTION:** The brief says "launched around Oct 14, 2025". The evidence says **Oct 14, 2026**. Charcher's announcement tweet has status ID 2110395400914092426. Decoding that Twitter snowflake ID gives 2026-10-14 15:40 UTC (computed locally: (id >> 22) + 1288834974657 ms). Retrogems also says "October 14, 2026" ([Retrogems](https://retrogems.fr/en/pokebonk-free-pokemon-survivors-browser-game/)), and a Chinese article calls Megabonk (released 2025) "last year's hit indie game" ([youxichaguan](https://youxichaguan.com/en/archives/215625)). So at the time of research the game was about 2 months old. Its whole history (Seasons 1 to 4) fits into Oct to Dec 2026.

## Tech: engine, 3D models, art, delivery, performance, back end

### Takeaway
No public source names the engine. The confirmed tech facts: it is a WebGL browser game at pokebonk.com with guest play plus accounts, leaderboards, clans and (beta) browser-to-browser co-op. Its 3D Pokémon models were made "in Blender with Opus" (Charcher's own words), which is very likely Anthropic's Claude Opus driving or helping in Blender. The sprites are fan-made CC art, and the Pokémon data comes from PokeAPI. Performance on weak devices is a known pain point, handled with a Battery-saver mode (30 fps cap, lower resolution) and memory fixes.

### Cited Findings
- Charcher's own disclosure (Spanish, X thread under the launch post): "Los sprites son fan-made (CC) y los modelos 3D están hechos en Blender con Opus" (the sprites are fan-made, Creative Commons, and the 3D models are made in Blender with Opus). Reported via search summary of [Charcher on X](https://x.com/ImCharcher/status/2110395411349582308) and [webiano.digital](https://webiano.digital/pokebonks-creator-says-an-ai-model-helped-build-the-3d-pokemon-models/). Webiano's headline: "PokeBonk's creator says an AI model helped build the 3D Pokémon models". It describes Blender "in combination with an AI model" and Pokémon artwork from fan-made images.
- The game's legal page reportedly says the scenery, trees, rocks, 3D models, visual effects, interface icons and music were "created for this project" with AI image and audio generation tools and Blender, and that Pokémon data comes from PokeAPI. Source: search summaries citing the legal page via [Retrogems](https://retrogems.fr/en/pokebonk-free-pokemon-survivors-browser-game/) and [youxichaguan](https://youxichaguan.com/en/archives/215625). The pokebonk.com legal page itself could not be fetched.
- Engine: no source states the official game's engine. The only three.js reference is for an UNOFFICIAL clone ("PokeBonk: Pocket Survivor", made in OpenGame Studio, three.js r180 in a single index.html). It is not Charcher's game ([GitHub opengameapp/pokebonk](https://github.com/opengameapp/pokebonk)).
- Do not confuse it with "PokeBonk by Touchzada", a different game whose credits say its models were extracted from Pokémon Sword and Shield ([portedgames](https://portedgames.com/pokebonk-touchzada/)).
- Delivery: it plays on the website with no download, and a guest option lets you try a run before registering an account ([Dexerto, via search summary](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/)). ScamAdviser says it is "not distributed as a download or in any app store" ([ScamAdviser](https://www.scamadviser.com/articles/pokebonk-review-is-pokebonkcom-a-safe-pokemon-fan-game)). This conflicts with later fan guides, which say Charcher ships desktop and Android builds listed in the game menu ([pokemon-auto-chess.org](https://www.pokemon-auto-chess.org/en/fan-games/pokebonk/play)). Possibly the clients were added after ScamAdviser's early review. Unverified.
- Version numbers seen: beta 0.6.3 when Digg covered it at launch ([digg](https://digg.com/gaming/ao6fcz6o), via search summary). Later 0.8.x (Season 2), 0.9.x (Season 3), 0.10.x (Season 4), and a "Web Client 0.10.51" ([pokebonk.org/updates](https://pokebonk.org/updates); [pokemon-auto-chess.org](https://www.pokemon-auto-chess.org/en/fan-games/pokebonk/play)). One fan site claims v0.11.7 ([pokebonkwiki.com](https://pokebonkwiki.com/guides/patch-notes/)).
- Performance: guides recommend a Battery saver setting that "caps 30 fps and lowers resolution", plus lower graphics quality and a "Hide my attacks" option on mobile. Without hardware acceleration the game can run "at very few fps even on a good device" ([pokebonk.gg/mobile](https://pokebonk.gg/mobile); [pokebonk.gg/lag-fix](https://pokebonk.gg/lag-fix)).
- v0.8.85 reportedly reduced memory use, with fewer crashes on iPhone, iPad and PC. Developer notes mention mobile memory-release fixes and fewer portal crashes. Late Survival and co-op put the most on screen and slow down ([pokebonkguide.wiki/lag-fix](https://pokebonkguide.wiki/lag-fix/); [pokebonk.gg/lag-fix](https://pokebonk.gg/lag-fix)).
- Back end: accounts, leaderboards (an All-time board, reset at the Season 4 transition; co-op runs only count on a co-op board), and clans (founding costs 2,000 Stardust, starts at 30 slots, up to 200 slots in Season 2 / v0.8.0). Co-op is rooms of 2 to 4 trainers "connected directly between their browsers", still labelled beta. Co-op results reach the leaderboard only if every member has an account ([pokebonk.gg/multiplayer](https://pokebonk.gg/multiplayer); [megabonk.org multiplayer](https://megabonk.org/pokebonk/multiplayer/); [pokebonk.org/updates](https://pokebonk.org/updates)).
- Launch-day server crash: Dexerto reports the game "crashed its own servers within a day of launch". A fan log records Charcher posting a server-overload notice on Oct 22, 2026 at 08:06 UTC, and later notes say the server copes better when many players join at once ([Dexerto via search](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/); [pokebonk.homes patch notes](https://pokebonk.homes/patch-notes/)).
- Pokémon roster: all 151 Kanto Pokémon at launch, later expanded to Johto for 251 ([portedgames](https://portedgames.com/pokebonk/)).

### Inferences
- "Opus" most plausibly means Anthropic's Claude Opus, an LLM, used to script or drive Blender (for example via Python or a Blender MCP bridge), not a 3D generator like Meshy, Tripo or Hunyuan. No source spells this out, and a search for those generator names with PokéBonk found nothing. If so, the models are procedurally built or LLM-assisted Blender meshes, which fits a simple, low-poly look. The art style ("low-poly" vs other) is not confirmed by any text source.
- "Connected directly between their browsers" strongly suggests WebRTC peer-to-peer for co-op, with a central server only for accounts, leaderboards and clans. This would explain how a self-funded solo dev keeps server costs low.
- The Battery-saver and "hide my attacks" options suggest effect overdraw from attack VFX is the main mobile bottleneck. This is a useful lesson for any survivors-like on WebGL.

### Gaps
- Engine/framework: not found in any source. It needs a look at pokebonk.com's loading screen or credits, which was not reachable here.
- Download size and load times: no figures found.
- Exact art style description from a reliable source: not found.
- Login providers (Google etc.): not found.

## Development: Charcher, timeline, AI use, roadmap, patch cadence, community

### Takeaway
Charcher (@ImCharcher, Alicante, Spain, "hyperactive indie game dev") built PokéBonk solo in about 2 weeks of intense, openly AI-assisted work. It announced on Oct 14, 2026 and has updated very fast since: Seasons 2, 3 (Johto, v0.9.0, around Nov 4) and 4 all landed within about 2 months, with frequent point patches, daily "Mutations", rotating maps, and an active Discord.

### Cited Findings
- Announcement (Oct 14, 2026, Spanish): "He creado PokéBonk, un survivors-like 3D de Pokémon (si, otro mas xD) Inspirando fuertemente en Megabonk (a nivel mecánicas de mundo y sobre todo verticalidad del mundo 3D) mezcladas tematicamente con mecanicas de siempre que ofrece Pokémon." (I've made PokéBonk, a 3D Pokémon survivors-like, yes another one, strongly inspired by Megabonk in world mechanics and above all the verticality of the 3D world, themed with Pokémon's classic mechanics.) Posted with a trailer ([X](https://x.com/ImCharcher/status/2110395400914092426)).
- On AI (reply in the same thread): "«Charcher, ¿has usado IA?» Sí, claro. Pero como herramienta, no como un escupitajo que con 1 prompt me lo saca todo. Llevo 2 semanas e incontables horas refinándolo todo, como hacía hace años picando código." ("Have you used AI?" Yes, of course. But as a tool, not as something I spit one prompt into and get everything. I've spent 2 weeks and countless hours refining everything, like I did years ago hand-writing code.) ([X](https://x.com/ImCharcher/status/2110395411349582308)).
- Further reported stance: he is in favour of AI as a productive tool, and as a non-profit fan game he cannot invest more than the server costs (search summary of the X thread / [Dexerto](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/)).
- Profile: X lists Alicante, Spain, and describes him as a "hyperactive indie game dev". His YouTube channel describes him as the "Creator of PokéBonk" ([X profile](https://x.com/ImCharcher); [YouTube](https://www.youtube.com/@Charcher/videos)). No earlier projects were found. One fan FAQ mentions a "former same-name project became PokéSwarm", but no link to Charcher is confirmed ([pokebonk.org FAQ](https://pokebonk.org/guides/community-faq)).
- Solo: described as built by a solo developer ([search summary citing webiano/Dexerto](https://webiano.digital/pokebonks-creator-says-an-ai-model-helped-build-the-3d-pokemon-models/)). A Chinese post calls it a "个人 AI Coding 出来的网页游戏" (a web game made by one person with AI coding) ([向阳乔木 on X](https://x.com/vista8/status/2113656514510807297)).
- Discord: public invite discord.gg/X7KusQqx8X, linked from the game ([poke-bonk.wiki/links](https://poke-bonk.wiki/links/)). An official pinned post reportedly says pokebonk.com is the only official site and warns that copies on other domains may carry ads or try to harvest credentials ([portedgames](https://portedgames.com/pokebonk/)).
- Timeline (fan logs, medium confidence):
  - Oct 14, 2026: announcement. One site says the beta launched Oct 16 and crashed the next day.
  - Digg coverage at beta 0.6.3.
  - Oct 22: server-overload notice ([pokebonk.homes](https://pokebonk.homes/patch-notes/)).
  - Season 2 = v0.8.0 (clans up to 200 slots) ([pokebonk.gg/updates](https://pokebonk.gg/updates)).
  - Season 3 = v0.9.0 around Nov 4: Johto, all 100 Johto Pokémon added to the world, 59 more League members (138 total), a free Johto starter choice (Chikorita, Cyndaquil, Totodile), four new maps, "Rifts and Relics", a fusion rework, 49 Johto achievements ([pokebonk.org/updates](https://pokebonk.org/updates); [pokebonkguide.wiki/updates](https://pokebonkguide.wiki/updates/)).
  - Nov 5: Johto Daily Mutations start ("Day and Night in Ilex Forest"). v0.9.21: Johto Mutation rewards accept any Pokémon, replacing the Johto-only rule ([megabonk.org updates](https://megabonk.org/pokebonk/updates/); [pokebonk.cc](https://pokebonk.cc/guides/version-notes)).
  - v0.9.x fixes: Johto challenges, evolution moves, Rift repairs, Expedition and save issues. v0.9.26 around Nov 16 ([pokebonk.cc](https://pokebonk.cc/guides/version-notes)).
  - Season 3 / "The Great Expedition" ended Nov 19, 17:30 UTC ([pokebonkguide.wiki/updates](https://pokebonkguide.wiki/updates/)).
  - Season 4 (v0.10.x): leaderboards reset, including All-time. Solo map rotation: Storm Coast, Celestial Glacier, Ilex Forest, Ecruteak City. Team Survival selectable in co-op rooms, with a shared boss every 4 minutes ([pokebonk.org/updates](https://pokebonk.org/updates)).
  - One site claims Season 5 with Hoenn at v0.11.7. Unconfirmed, and it conflicts with other sites ([pokebonkwiki.com](https://pokebonkwiki.com/guides/patch-notes/)).
- Core loop as described: pick a Kanto starter, level four moves in a run, fuse pairs into stronger moves, unlock more "League partners" between runs. Evolutions and clan competition are included ([pokemon-auto-chess.org](https://www.pokemon-auto-chess.org/en/fan-games/pokebonk); [Dexerto via search](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/)).

### Inferences
- The update rhythm looks like live-service seasons of about 2 to 3 weeks, with daily mutations and rotating maps to keep a browser audience returning. This is much faster than Megabonk's cadence, and probably only possible because AI-assisted content (models, icons, music) is cheap to produce.
- Leaderboard resets each season plus clans create social retention without monetization.

### Gaps
- Official, first-hand patch notes (in game or on Discord) were not readable. All version and date details come from fan sites.
- A formal public roadmap was not found.
- Charcher's prior shipped games: not found.

## Legal / IP stance

### Takeaway
PokéBonk presents itself as a free, non-profit, unaffiliated fan project with no ads or purchases, and it promises to take content down quickly on request. As of the latest sources (around late Oct to Nov 2026) no Nintendo or The Pokémon Company action was reported, and the game appeared to still be online.

### Cited Findings
- Nonprofit fan project. All Pokémon rights remain with Nintendo, and it will be taken down immediately if the rights holder objects ([Dexerto via search](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/); [Retrogems](https://retrogems.fr/en/pokebonk-free-pokemon-survivors-browser-game/)).
- ScamAdviser: "a genuine, free fan game with no ads or purchases, and its privacy policy is clearer than most", but unofficial and "could be taken down by Nintendo or The Pokémon Company at any time". The project says flagged content, or the whole project, will be removed within 72 hours of a rights-holder request, with no formal legal notice needed ([ScamAdviser](https://www.scamadviser.com/articles/pokebonk-review-is-pokebonkcom-a-safe-pokemon-fan-game)). ScamAdviser's trust page calls the site "likely safe" but notes a hidden owner identity and an IPQS "suspicious" flag ([ScamAdviser check](https://www.scamadviser.com/check-website/pokebonk.com)).
- The creator pays for the servers himself ([Retrogems](https://retrogems.fr/en/pokebonk-free-pokemon-survivors-browser-game/)).
- No report of a takedown or C&D was found. Nintendo's precedent: the PokéNet MMO C&D, Pokémon Prism (2016), Pokémon Essentials ([Engadget](https://www.engadget.com/2010-04-02-nintendo-shuts-down-fan-made-pokemon-mmo.html); [Nintendo Life](https://www.nintendolife.com/news/2018/08/nintendo_enforces_takedown_of_fan-made_game_creator_pokemon_essentials)).
- A large clone ecosystem exists: many "pokebonk.*" domains are ad-funded guides or copies (for example pokebonk.gg runs Google AdSense) ([pokebonk.gg privacy](https://pokebonk.gg/privacy-policy)).

### Inferences
- The "200 million yuan revenue" claim in Chinese coverage ([youxichaguan](https://youxichaguan.com/en/archives/215625); [X post citing Huxiu](https://x.com/vista8/status/2113656514510807297)) contradicts the free, no-purchase model. It is almost certainly a mistranslation, a conflation with another game, or a mistake. Do not repeat it as fact.

### Gaps
- Current availability on 2026-12-14 could not be checked directly (pokebonk.com unreachable from this sandbox). Fan pages describing Season 4 suggest it was live into December.

## Reception: praise, complaints, traffic, comparisons

### Takeaway
It went viral fast: press coverage in Dexerto (EN and FR), Digg, Chinese tech media and YouTube, plus servers overloaded within a day. Reported totals range from about 181k registered players to "over 1 million". The draw is "Megabonk, but Pokémon, free, instantly in the browser". The main friction points are AI-use debate, server capacity, mobile/low-end performance, and a flood of clone sites. No established critic review was found.

### Cited Findings
- Dexerto (EN) headline: "Pokemon fan game turns Kanto into Megabonk in your browser". Players battle wild Pokémon, collect upgrades and evolve partners in the browser ([Dexerto](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/)). Dexerto FR: "jeu gratuit navigateur transforme Pokémon en Megabonk" ([Dexerto FR](https://www.dexerto.fr/pokemon/jeu-gratuit-navigateur-transforme-pokemon-en-megabonk-1661797/)).
- YouTube: "This AI Generated Pokemon Game Actually Blew My Mind" ([YouTube](https://www.youtube.com/watch?v=Y6-zwbO1SOs)). This shows the AI angle is part of the hook, not only a criticism.
- Chinese reaction: "据说点进去玩一会儿就上瘾" (they say once you click in and play a bit, you're hooked) ([向阳乔木 on X](https://x.com/vista8/status/2113656514510807297)). Youxichaguan frames it as a sensation while raising concerns about AI's effect on developers' livelihoods ([youxichaguan](https://youxichaguan.com/en/archives/215625)).
- Traffic: over 181,000 registered players from leaderboard data, with daily growth above 40,000 at one point (fan-site figure). Baidu Baike says total players exceeded 1 million, citing the in-game leaderboard ([search summary citing webiano / fan logs](https://webiano.digital/pokebonks-creator-says-an-ai-model-helped-build-the-3d-pokemon-models/); [Baidu Baike](https://baike.baidu.com/en/item/Pok%C3%A9Bonk/8166617)). These are cumulative counts at different dates, not peak concurrents.
- Complaints and pain points seen in guides: white or black screens, lag and low FPS, lost runs and save issues, portal crashes, and maintenance downtime ([pokebonk-wiki.wiki troubleshooting](https://pokebonk-wiki.wiki/troubleshooting/); [pokebonk.gg/lag-fix](https://pokebonk.gg/lag-fix)). Server overload at launch ([Dexerto via search](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/)).
- AI-use pushback was strong enough that Charcher answered "have you used AI?" pre-emptively in the launch thread ([X](https://x.com/ImCharcher/status/2110395411349582308)).
- Comparison: explicitly framed against Megabonk's world mechanics and especially its vertical 3D space ([X](https://x.com/ImCharcher/status/2110395400914092426)). Charcher himself jokes "si, otro mas" ("yes, another one"), acknowledging other Pokémon survivors-likes.

### Inferences
- What players seem to love, inferred from coverage framing: zero-friction access (no download, guest play), nostalgia (Kanto 151, starters, evolutions), Megabonk-style movement and verticality, collection and meta-progression (League partners, fusions), and social layers (clans, leaderboards, co-op).
- Lessons for a similar browser 3D survivors game: plan server capacity for virality on day one; ship a low-power mode and a VFX-hiding toggle; keep the core client-side or peer-to-peer; be upfront about AI use; and claim your official domain early, because clones and SEO guide farms appear within days.

### Gaps
- Reddit, Lemmy, Hacker News and ResetEra threads were not surfaced by search, so specific player quotes of praise or complaint are missing. The suggested Lemmy post (lemmy.world/post/55328262) and Digg comments could not be fetched.
- No balance-change specifics (damage numbers etc.) from primary patch notes.
- No peak concurrent player figure from a reliable source.
