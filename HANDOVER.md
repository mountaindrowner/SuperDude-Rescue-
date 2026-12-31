# PORTION CONTROL — Session Handover

> **New session? Read this file first, then `COMPENDIUM.md` (the full
> design doc — §1 Pillars, §2 Art, §3 Performance Bible are law).
> Before generating ANY art, read `PIXELLAB.md` — the complete
> verified reference for the PixelLab API connection.**
> This file is the living state: what is LOCKED, what is built, what
> is next. Update it every session (same ritual as the platformer's
> CLAUDE.md). The remote env is ephemeral — only pushes survive.

---

> **THE CORE PHILOSOPHY (Mark, 2026-12-23), before anything else: PokéBonk's formula, made out of our own world.** Ask how
> PokéBonk does it and why it works, build OUR version, and make sure nobody would call it a Pokémon clone. CLAUDE.md top,
> DECISIONS V0; what it still has that we do not: BUILD_PLAN_3D section 0.

## WHERE WE ARE (latest first)

- **2026-12-31 - v1.1.0 (page Version PAGEV): STAGE 7, SNOW CONE PEAK (F83).** A sunny snow mountain where the frozen food went bad: ice you glide on, a sled run, five new snacks + three with jobs, KING YETI.
  Suite 306/306.
  NEXT: Mark looks at the five snack drawings (one look each: approve or change) and plays the stage on his phone.
  MONEY: PixelLab's 10,000 pictures of this month are used up, and its calls do NOT fail then: they spend his dollar credit ($0.004 left). Read `/v2/balance` first; generate nothing until it renews or he says yes. The five snacks walk with hand-made frames (`pack_snacks.py` step_frames).

- **2026-12-25 - v1.0.9 (page Version 126): HIS THREE + THE 2D GAME OUT (F82).** FREEZE RAY and SMOOTHIE STRAW about 4x stronger before they evolve; BIG FRANK round; a SOUND key on pause; the download is the 3D game only (221 files, 24 MB).
  Suite 299/299.
  NEXT: Mark uploads 1.0.9 and plays it on his phone; his notes decide. Offered and open: a seventh stage.

- **2026-12-25 - v1.0.8 (page Version 124): THE CLEANUP SWEEP (F81).** Loot carried through portals and at the win; KEEP GOING forgets nothing; the menu in about half the time, smoother crowds; dead code out (run3d 4,837 -> ~4,650 lines).
  - Fixed on the way: index.html fetched the whole 2D game while redirecting; an old "pixel skins" pick stuck with no way back; trees kept evening light after a lost graphics card; the 2D cutscenes' hiss.
  - Checked with a build fingerprint, picture compare and replayed runs (scratch tools, not in the repo); 21 random restarts all recovered.
  Suite 295/295.
  NEXT: Mark uploads 1.0.8; ask him: the 2D game out of the download? SMOOTHIE STRAW + FREEZE RAY, BIG FRANK's rounder body, a sound button on pause wait for his "Go".

- **2026-12-25 - v1.0.7 (page Version 123): THE SECOND BUG SWEEP (F80).** Five logic reviews + 14 mashing bots + 46 random page restarts (all recovered). ~50 fixes.
  - Worst: gold bonuses did nothing for coins; "EVOLVED! undefined" (mine, 1.0.6); leaving after the King fell lost the win; menus silent on phones; warnings unseen in water; wasted upgrades.
  - Difficulty held (bots, 21 runs each). Gold per run up ~50%: the bonuses are real now. Watch that the shop does not empty too fast.
  Suite 289/289.
  NEXT: Mark uploads 1.0.7; SMOOTHIE STRAW + FREEZE RAY before they evolve and BIG FRANK's rounder body wait for his "Go".

- **2026-12-24 - v1.0.6 (page Version 122): THE THREE WEAK EVOLUTIONS BOOSTED (F79),** measured before / after; a new zap no longer cuts off the last one.
  Suite 280/280.
  NEXT: Mark uploads 1.0.6 to itch; then his playtest notes. Weak at level 8 too (not evolved, not asked): SMOOTHIE STRAW 119, FREEZE RAY 106 (the middle is ~600).

- **2026-12-24 - v1.0.5 (page Version 121): HIS PHONE, UPRIGHT (F77).** The crash was the page restarting (a new version going up, or the phone running out of memory; not known which).
  - KEEP GOING: hero, build, items, level, zone, time, suit come back after any restart (tested: a reload and a killed page). LAST STOP now says PAGE RELOADED, or gives the note of a run that died.
  - Textures on a phone 249 -> 78 MB, same render size. Three full phone runs drawn: no errors, memory flat.
  - Fixed: HOTPLATE's stored picture was taken before he was painted (black after a lost graphics card, since 1.0.4).
  Suite 279/279.
  Mark on 1.0.5: "working fine so far". The portrait camera STAYS (F78): just keep the upright phone in mind for everything.
  NEXT: boost BUNKER FRIDGE / TOASTER ZAP / SMOOTHIE STRAW if he says yes; the upload.

- **2026-12-24 - v1.0.4 (page Version 120): THE CRASH MARK SAW ON MAIN STREET (F76).** Not reproduced; every likely cause removed.
  - Hidden canvases 162 -> 22 MB, JS 110 -> 54 MB; the lost graphics card pauses and repaints; chests open with ENTER / SPACE; a sound can not stop a frame; THE BLACK BOX.
  - ASK MARK: which device + browser, itch or the claude.ai page, what it looked like (froze / black / back to the start), and SETTINGS > LAST STOP if it happens again.
  Suite 275/275.
  NEXT: his answers; boost BUNKER FRIDGE / TOASTER ZAP / SMOOTHIE STRAW if he says yes; the upload.

- **2026-12-24 - v1.0.3 (page Version 119): THE REBALANCE (F75).** FORTRESS FRUIT heals 3 a hit (was 6). The other fixed powers measured fine and stay.
  - Weak spots seen on the way, NOT changed (ask Mark): BUNKER FRIDGE, TOASTER ZAP, SMOOTHIE STRAW (it heals too) evolutions are a third of the middle one.
  Suite 271/271.
  NEXT: Mark uploads 1.0.3, a run on a real phone.

- **2026-12-24 - v1.0.2 (page Version 118): THE BUG SWEEP (F74).** 4 code reviews (46 findings, several found twice), 15 monkey runs (0 crashes), 4,200 spots (0 stuck), a wall walker (82 -> 0).
  - Worst ones: you could lose after beating the King; gold gone after every run where the browser blocks saving (itch's frame); 82 things you could walk into;
    HOTPLATE's flames never went out; boss waves piled up during a pause; the chest / suit show collision hid the whole HUD.
  - Cards that lied: FORTRESS FRUIT, BUNKER FRIDGE, "1 more" for ketchup / whisk / helpers, JAWBREAKER's size.
  - Not changed, small: the 2D game was not swept.
  Suite 271/271.
  NEXT: Mark uploads 1.0.2 (not 1.0.1), a run on a real phone, fixes from real players.

- **2026-12-24 - v1.0.1 (page Version 117): MARK SAID "DO WHAT YOU THINK IS BEST" (F71-F73).**
  - Cover C; stages stay open; MARK's pops shoot sparks (1 / 2 / 3 with his suits).
  - FOUND + FIXED: in a King's fight you could only see his legs (camera, health bar, arena wall). VICTORIA's NASA label is gone.
  - MARK UPLOADS BY HAND: the 1.0.1 zip + the page kit.
  Suite 264/264. (`ONLY='his kit is'` alone fails: it needs the 'big move' tests first.)
  NEXT: the upload, then fixes from real players; a try on a real phone.

- **2026-12-24 - v1.0.0 (page Version 116): PHASE 8 PART 2: THE LAUNCH KIT (F69, F70).**
  - `itch/PAGE.md` rewritten for the 3D game; 8 screenshots, a GIF and 3 covers in `itch/v1/` (MARK PICKS THE COVER).
  - FOUND + FIXED while taking them: at itch's size the hero picker had no NEXT, and the pause screen no KEEP GOING. Every page and window fits now, tested.
  - MARK UPLOADS BY HAND (this session cannot reach itch.io).
  - ASK MARK: the cover; electricity in Mark's pops; earning stages (F53); a try on a real phone.
  Suite 262/262. Tests: a new player's first tip pauses the run ~1 s after GO, so `boot()` sets noTips (it hung the suite 3 times in 4).
  WATCH: the TIPS test's `off` check failed once in a full run (not seen again; tips OFF measured: 0 tips in 90 s); it now prints what it saw.
  NEXT: his cover pick, the upload, then fixes from real players.

- **2026-12-24 - v0.99.99 (page Version 115): PHASE 8 PART 1: SNACK SLAM, SQUASH + STRETCH, SPEED VIEW, DANNY'S TIPS (F67, F68).**
  - First minute (bot, Danny): 57 snacks without slams, ~110 slamming all the time.
  - A first run shows 9 tips in ~100 s, each once ever. SETTINGS has DANNY'S TIPS: ON / OFF.
  - ASK MARK: electricity in Mark's pops; earning stages (F53).
  Suite 261/261.
  NEXT: PHASE 8 PART 2: THE LAUNCH: version 1.0, itch/PAGE.md rewritten for the 3D game (it still describes the 2D one), new screenshots, a GIF, a cover.

- **2026-12-24 - v0.99.98 (page Version 114): PHASE 7 PART 4: ENDLESS LUNCH (F64, F65). PHASE 7 IS DONE.**
  - The tour of all six stages, a King each, round and round; its own card, record, goal (NEVER FULL) and FINISH LUNCH.
  - 13 courses in a row without an error; a map change takes under 1 s; meshes / textures steady.
  - FOUND + FIXED: KEVIN's jets and the VORTEX never hurt a boss, a grown WHISK missed one beside you (F66). The stage picker's GO! was off the screen on short windows.
  - Bots (ENDLESS=1): Kevin 697 s and 3 Kings (157 s and none before the fix), Mark 350 s and 1, Carlos 360 s and 1, Danny 171 s and none to 1,386 s and 7.
  - ASK MARK: electricity in Mark's pops; earning stages (F53).
  Suite 258/258.
  NEXT: PHASE 8: LAUNCH POLISH (Danny's Tips coach, dive slam, squash, speed FOV), then the launch.

- **2026-12-24 - v0.99.97 (page Version 113): PHASE 7 PART 3b: DARES + KEVIN'S AND CARLOS'S START (Mark: "Go!"; F62, F63). PART 3 IS DONE.**
  - FEELING BRAVE? at every portal: 0 to 3 dares, chests (zones) or gold (the King). New goal DAREDEVIL.
  - Bot (tier 1, Main Street): Danny 375 s with no dares, 284 s with 3 at every portal. Kevin 258 s (was 120 in the park).
  - First minute, snacks stopped (bot, average): Kevin 30 -> 60, Carlos 37 -> 72 (Danny and Mark 90 to 100). Whole runs: Kevin 378 s in the park, Carlos 380 s.
  - ASK MARK: electricity in Mark's pops; earning stages (F53).
  Suite 254/254.
  NEXT: PHASE 7 PART 4: ENDLESS LUNCH (Snack of the Day is DROPPED, F64).

- **2026-12-24 - v0.99.96 (page Version 112): PHASE 7 PART 3a: CITY EVENTS (Mark: "Go, start with city events"; F61).**
  - One in each zone, 25-30 s: SODA RAIN, PIE FIGHT, JELLO QUAKE, RUNAWAY PIGGY BANK. A present at the end (35% of a level + gold). New goal LOCAL HERO.
  - Bot (tier 1): Danny street 374 s and jungle 398 s, Mark jungle 231 s, Kevin park 120 s (level 1 at 51 s, BEFORE his first event: the old
    weak-start problem, look at KEVIN's opening next time). No page errors.
  - ASK MARK: electricity in Mark's pops; earning stages (F53).
  Suite 249/249.
  NEXT: PHASE 7 PART 3b: DARES (harder on purpose for a better prize).

- **2026-12-24 - v0.99.95 (page Version 111): THE SUITS ARE REAL NOW (Mark picked A for all eight; F58, F59).**
  - Eight new sheets (192 frames each): gadgets at run level 10, the full rig at 20, for all four heroes. The dye code is gone.
  - Portraits, the show, the big move banner, the mini Marks and the HERO FILE all show them. Heroes stay exactly as tall.
  - Fixed: going back to DANNY after another hero could keep the other hero's body.
  - Build: skins live inside skin3d.js, the hidden heroes' sheets stay out of the build (the page holds 512 files).
  - ASK MARK: electricity in Mark's pops (he wears tesla coils now); earning stages (F53).
  Suite 244/244.
  NEXT: PHASE 7 PART 3: DARES + CITY EVENTS (rescued helpers / groups are DROPPED, F60). Wait for his go.

- **2026-12-24 - v0.99.94 (page Version 110): PHASE 7 PART 2: HERO LEVELS + SUIT UPGRADES (Mark: "Go"; F57).**
  - Every hero has their own level, 11 perks, a HERO FILE page, XP on the results. A short first run (~70 XP) is a level-up.
  - At run level 10 and 20 the suit upgrades: a 3.4 s show (any tap skips), +12% damage, +12% health, a heal, new colours on every
    frame, the portrait and the MINI MARKS too.
  - Bot (real health, tier 1, Main Street): Danny 369 and 379 s, Mark 262 s: as before (377; 298, 379). ~140-180 XP a run.
  - The JUNGLE EDITION has both for Danny: a new zip was made (optional for Mark to upload).
  - ASK MARK: the suit colours and names; electricity in Mark's pops; earning stages (F53).
  Suite 244/244.
  NEXT: PHASE 7 PART 3: DARES + CITY EVENTS (rescued helpers / groups are DROPPED, F60). Wait for his go.

- **2026-12-23 - v0.99.93 (page Version 109): SUPER DUDE MARK again (F56): Danny's height, a Hispanic face, faded sides + a messy comb over
  with a part, everything redrawn.**
  - Six fronts (tools/art/pl3d/concepts/mark_fronts), option 2 used; 8 directions; walk / run / jump / slide, jump and slide drawn twice and the cleaner take kept.
  - Same kit. New portrait and MINI MARKS icon.
  Suite 236/236.
  NEXT: PHASE 7 PART 2, GROWING YOUR HEROES (hero levels + suit upgrades). OPEN: electricity in his pops? earning stages (F53).

- **2026-12-23 - v0.99.92 (page Version 108): SUPER DUDE MARK'S REAL LOOK, from Mark's own picture (F55).**
  - PixelLab, the same way as Danny: 3 front options, B picked by us (sheet sent to him), 8 directions, walk / run / jump / slide.
    Swapping to A or C = `hero_hd.py turn mark 0|2`, the 4 anims, pack3d, portrait3d, the big move icon.
  - PixelLab sent some jump / slide frames back with bits eaten away (the placeholder had it too). pack3d.py now measures it
    (`ragged`), takes the cleaner of two takes (`jump2` / `slide2`) and swaps what is left for a clean neighbour (`heal`, HEALED heroes).
    Danny's own jump has two mildly ragged frames (south, south-east): left as Mark approved them.
  - Same kit and numbers as v0.99.91. New portrait and MINI MARKS icon.
  Suite 236/236.
  NEXT: PHASE 7 PART 2, GROWING YOUR HEROES (hero levels + suit upgrades). OPEN: does his kit fit him; earning stages (F53).

- **2026-12-23 - v0.99.91 (page Version 107): SUPER DUDE MARK, the fourth hero (Mark: "build another hero ... the other side of the coin").**
  - Placeholder art (PixelLab, Danny's sprite lent only the style). REPLACED in v0.99.92.
  - GROW RAY, CHAIN REACTION, MINI MARKS, fires faster every 10 levels, 12% shorter than Danny; fusion BALLOON PARADE.
  - Measured alone vs a crowd: level 1 15-37 a second (Danny 18-21), level 8 838-1,456 (Danny 604-807, Kevin 642,
    Carlos 1,260).
  - Bot (real health, tier 1, Main Street): Mark 298 and 379 s, Danny 377 s.
  - Known: two frames of his sideways jump are patchy (placeholder art).
  - FIXED: a King sliding to the middle nudged you aside but still hurt you (contact used the distance from before he moved).
  - FIXED: in 1 Labs layout of 4 a toxic barrel stood inside the bio dome's garden.
  - He is NOT in the Jungle Edition (Danny only), so no new itch zip.
  Suite 236/236 (four flaky tests fixed: leftover XP, a random armored snack, a lucky double hit, a boss blinking).
  NEXT: PHASE 7 PART 2, GROWING YOUR HEROES (hero levels + suit upgrades). OPEN: his yes / no on earning stages (F53).

- **2026-12-23 - v0.99.90 (page Version 106): the BIG GRIN BANANA + PHASE 7 PART 1: GOALS, TODAY'S JOBS, MEDALS (Mark: "Go with the big grin
  banana, then start phase 7").**
  - The banana is `banana3:B`, clean from every side. JUNGLE EDITION zip rebuilt: Mark uploads it to itch.
  - GOALS: 21 of them, 59 steps, paid in gold when claimed. A red number on the main menu's GOALS key says how many wait.
  - TODAY'S JOBS: 3 a day by the date + a bonus. No streaks; a finished job you forgot is paid the next day.
  - MEDALS: bronze any win, silver 9:30, gold 8:00, champion 7:00 (JUNGLE ISLAND +0:30), per stage and tier, on the stage card.
  - The results show the medal, goals and jobs done, and CLAIM YOUR GOLD; the pause screen shows today's jobs.
  - FIXED: the results' BEST always read MAIN STREET's record, whatever stage you played.
  - Bot (real health, tier 1): JUNGLE ISLAND won in 6:30, MAIN STREET lost to the King at 387 and 397 s of 3 runs. A run that far banks
    900-1,600 gold, stops 3,300-5,100 snacks (130-190 golden), opens ~27 chests, and finishes about 10 first goals.
  - 2D suite: 'a piercing bolt ... hits it ONCE' failed 1 time in 5 (hits 0; passes on v0.99.89 and .90 alike): a flaky old test.
  Suite 230/230.
  NEXT: PHASE 7 PART 2, GROWING YOUR HEROES (hero levels + small perks, META-4), then helpers and new modes.

- **2026-12-23 - v0.99.89 (page Version 105): PHASE 6 IS DONE. The Underground's snacks as sprites (Mark: "the gnawed drumstick is the
  move"; "Ditch the fish bones, and use the rest of your ideas").**
  - Blob, GNAWED DRUMSTICK (Drip is gone), rotten egg, moldy sandwich, garbage heap; plus the STINKY CHEESE (shooter, stink clouds)
    and the APPLE CORES (dashing pack). Every stage's crowd is now pixel sprites.
  - Still 3D on purpose: bosses, HOTPLATE, and the special snacks (gummy bears, bats, bubbles, splitters, rollers...).
  - F51: check every drawing for anything suggestive before showing it.
  - FIXED: before SLIME TIDE, CUT THE CAKE and SHAKEN SODA the boss slid to the middle right THROUGH you (an unseen hit); he nudges
    you aside now (run3d `bossGlide`).
  - WAITING FOR MARK: the BANANA (Jungle Island + the park, so the itch zip too) fails F51 from one side: its tip points out between
    its legs. Two safer looks drawn (`banana3` A / B); he picks, then `anim` + snack_picks 'banana': 'banana3:X' + a new itch zip.
  - Bot (real health, tier 1): 375, 199 and 76 s (the 76 s one is the WEAK START again, see v0.99.87: worth finding out why).
  Suite 225/225.
  NEXT: PHASE 7, reasons to come back and play again.

- **2026-12-23 - v0.99.88 (page Version 104): the LABS SNACKS as sprites + THE UNDERGROUND, THE KINGDOM OF LEFTOVERS (Mark: "Do it").**
  - The five Labs snacks are pixel sprites (Mark's picks).
  - THE UNDERGROUND had been paused (F11: "I don't know what the map concept is"). It has one now (F48, MAP_DESIGN), and a cave
    instead of a sky. ASK MARK IF THE CONCEPT IS RIGHT.
  - THE GLOOP KING: a giant dinner plate; new moves SLIME TIDE (get on a clean plate) and SPLIT (three little kings).
  - FIXED: jump pads could be buried under houses, tanks or bin bags (6 of 90 in the Labs of v0.99.87; the map tool now refuses to build on one, on every stage).
  - The five Underground snacks: looks A and B drawn, NOT in the game yet: waiting for Mark's picks. DRIP IS REJECTED (F49): four
    replacements drawn (keys fishy / core / cheese / drumstick), waiting for his pick too.
  - Bot (real health, tier 1): 333 s and 398 s; v0.99.87 237 s and 376 s: no harder or easier that you can tell. 240 spots: no traps.
  - Cost: 59,000 to 72,000 triangles (24,000 to 40,000 before), less than JUNGLE ISLAND.
  Suite 223/223.
  NEXT: animate the picked Underground snacks: that closes PHASE 6. Then phase 7 (reasons to come back).

- **2026-12-23 - v0.99.87 (page Version 103): the SUBURB SNACKS as sprites + SUPER DUDE LABS' makeover (Mark: "Do it").**
  - Suburbs: gingerbread man, donut, cupcake, golem walk as pixel sprites; the gummy worm is a pixel head with a slithering body.
  - Labs: the campus of the NOURISH-RAY (MAP_DESIGN has the list), new block / tank / greenhouse models, a research horizon.
  - VENDING BEHEMOTH: a pinball table arena; new moves SNACK ROWS and SHAKEN SODA.
  - FIXED: your view could end up inside a research block (the block is left out while the camera is in it).
  - The five Labs snacks: looks A and B drawn, NOT in the game yet: waiting for Mark's picks.
  - Bot (real health, tier 1) on the Labs: 323 s and 79 s; v0.99.86 313 s and 305 s. The 79 s run was a WEAK START (about 15 damage a
    second in the first 30 s, others do over 1,000), seen in about 1 bot run in 4 since v0.99.79 or so: worth a look one day (what gives
    the other three their early damage?). 230 spots round the new landmarks: none can trap you.
  - Cost: 48,000 to 71,000 triangles (27,000 to 52,000 before), less than JUNGLE ISLAND.
  Suite 218/218.
  NEXT: animate the picked Labs snacks, then THE UNDERGROUND (the last stage of phase 6).

- **2026-12-23 - v0.99.86 (page Version 102): SWEET SUBURBS' makeover (Mark: "Go for it").**
  - A landmark in every district (MAP_DESIGN has the list), new house / shop models, rooftops on the horizon.
  - LAYER CAKE COLOSSUS: a birthday party arena; new moves CUT THE CAKE (run to the green slice) and LAYER SLIDE.
  - The five suburb snacks: looks A and B drawn, NOT in the game yet: waiting for Mark's picks (approval gate F27).
  - FIXED: your view ended up INSIDE the bakeries (3.4 tall, the camera is at 3.0; 12 of 16 spots, since the stage was built):
    shops + the school are 2.85 now, the roof signs step aside, the GIANT CUPCAKE and the truck go see-through.
  - Bot (real health, tier 1): new 340 / 231 / 262 s; v0.99.85 135 / 375 / 401 s and two runs it never died in. It varies so much
    that this shows no clear change (the truck's hits on or off: no clear change either). bot.js's 4th number is the TIER.
  - Cost: about JUNGLE ISLAND's (green 99,000, Sugar Street 114,000 triangles, outline pass included; it was about 42,000).
  Suite 214/214.
  NEXT: animate the picked suburb snacks, then SUPER DUDE LABS.

- **2026-12-23 - v0.99.85 (page Version 101): the STREET SNACKS as sprites + ADVENTURE PARK (Mark: "Go with yours, then move on to Adventure Park").**
  - MAIN STREET's fry, popcorn, hotdog, toast and pretzel are walking pixel sprites. All ten sheets now travel inside
    `src3d/snacksheets3d.js` (the page's file limit); the PNGs to look at are in tools/art/pl3d/snack_sheets.
  - ADVENTURE PARK: a running wooden COASTER round LOOKOUT HILL, a turning BIG WHEEL, a TREETOP COURSE (pads, decks, rope
    bridges), fruit trees + a windmill, a balloon, rowboats, stone terraces in the ROCK GARDEN, bunting, better pines.
  - THE BROCCOLISK: his lawn is a giant VEGGIE PATCH ringed by thorny vines; new moves BURROW and LEAF BLOWER.
  - FIXED: rope bridges over a chunk border dropped you through (JUNGLE ISLAND's too); arena posts and walls no longer
    hide you when you are pinned against them.
  - ARMED / SPICY sprite snacks hold their fork, spoon, spatula or rolling pin (sprites came empty-handed since v0.99.66).
  - Bot (real health) on the park: 398 s and 376 s; v0.99.84 345 s and 376 s, so no harder or easier.
  - Cost: the park draws about what JUNGLE ISLAND does (91,000 against 87,000 to 102,000 triangles, outline pass included);
    it was 41,000 before. ~1 ms a frame more on the test machine; not measured on a phone.
  Suite 211/211.
  NEXT: phase 6 goes on: SWEET SUBURBS (its five snacks need looks for Mark to pick).

- **2026-12-22 - v0.99.84 (page Version 100): PHASE 6 starts, MAIN STREET (Mark: "start with Main Street").**
  - No random terraces here (Mark, v0.99.4: "no reason why it's raised"). New heights with a reason: THE DIG (a timbered
    foundation pit, ramps, 3 chests at the bottom) and TERRACE HILL (stone garden walls, real stairs, flower beds).
  - BIG FRANK's RING: the Cleared Lot is a painted wrestling mat with corner posts; his King fight puts up ropes. New moves OFF
    THE ROPES (bounces across, 2-3 times) and BUN TOSS (they come back).
  - A CITY SKYLINE; leafy oaks, elms and blossom trees; road barriers rebuilt (they were crumpled cones).
  - FIXED EVERYWHERE: the horizon was upside down since v0.99.67 (hills hung from the sky, a strip of sea in the clouds).
    Bosses: hugging one stopped him using his moves; a boss could fill the camera. Lamps no longer block the view.
  - SNACK SPRITES: two looks each of fry, popcorn, hotdog, toast, pretzel are made (`tools/art/pl3d/snacks_pb.py`, state in
    state_snacks.json, zips in zips/). WAITING FOR MARK'S PICK, then: `anim fry:A ...`, snack_picks.json, pack_snacks.py.
  - Bot (real health, 2 runs each): 3:09 and 6:08; v0.99.83 6:07 and 6:37 (one early fall is within the usual spread). Frame time unchanged, ~20% more triangles.
  Suite 207/207.
  NEXT: Mark picks the snacks' looks; animate + ship them; then ADVENTURE PARK.

- **2026-12-22 - v0.99.83 (page Version 99): WEAPON FUSION, THE BLENDER (Mark: "really work on phase 5, the fusing of the weapons").**
  - `src3d/fusion3d.js`, knobs `FUSE3D`, the why + the full list in `docs/pokebonk_study/fusions.md`. Any two weapons at
    level 6 (or evolved) become ONE of 30: 15 RECIPES, 10 FLAVOR MIXES, 5 SAME-FLAVOR giants. The slot is free
    again, every roll of both is kept, it levels on to 5 stars; evolved parents make it stronger.
  - THE BLENDER: a machine near the start of each zone (all 6 stages checked), a pink jar on the map; it comes to you when
    a pair is ready; NOT NOW keeps it; once a zone; then the show (jar, whirr, reveal) and FUSED!
  - Cards: "Ready to FUSE: X!" / "Fuses with Y: X". Pause: what is ready or closest. HOW TO PLAY > COOKBOOK: every recipe's
    two weapons, the name once you have made it (first time: 40 gold), the flavor rules, the combo book.
  - Fixed: armed snacks were swinging the weapon's rolling pin model (same key); it is `bigpin` now.
  - Bot (real health, 8 runs at level 6): 6 fused (first at 2:26-4:40, two of them twice), falls at 2:48-6:36, about as before.
  - The claude.ai page holds at most 512 files: the 31 new icons ship packed in `src3d/icons3d.js` (`tools/art/pl3d/pack_icons.py`).
  Suite 203/203.
  NEXT: Mark plays it (COOKBOOK first); then phase 6, Main Street brought up to Jungle Island's look.

- **2026-12-22 - v0.99.82 (page Version 98): FLAVORS + COMBOS (Mark: "keep going. Wherever we're at").**
  - `src3d/flavor3d.js`, knobs `FLAVOR3D`. Every weapon has a flavor; a hit can leave it on a snack, and it shows on it:
    SIZZLY (burns), STICKY (slow), FROSTY (3 chills = frozen solid), FIZZY (little stops), CRUNCHY (takes 15% more).
  - SIX COMBOS: BRAIN FREEZE (frozen + crunchy, shatters), SUGAR RUSH (sticky + fizzy, sparks jump), STEAM (sizzly +
    frosty, stops everyone near), CARAMEL (sizzly + sticky, spreads both), FIZZ BOOM (sizzly + fizzy, a blast), ICE
    CREAM (sticky + frosty, frozen at once). The name pops up; at most 5 start a frame; a snack rests 0.9 s.
  - THE COMBO BOOK (HOW TO PLAY; the count on the pause sheet): the first time ever pays 15 gold; unfound ones are ???.
  - Cards show the flavor + the combos it makes with what you hold. New passive SPICE RACK (21 now). Bosses: flavors
    wear off sooner, never frozen.
  - Bot (real health, 7 runs): falls at 2:40-6:30, middle ~4:30 (v0.99.81: 4:20-6:30, 3 runs), one reached the King; a combo build
    ends stronger (LV 30-34 at 5:00, was ~26). A build whose flavors do not pair gets 0 combos (the cards say which do).
  Suite 199/199.
  NEXT: phase 6, Main Street brought up to Jungle Island's look (terraces, cliffs, snack sprites, its King).

- **2026-12-23 - v0.99.81 (page Version 97): THE BIG MOVES (Mark: "let's work on ultimate moves. Building them up and stuff").**
  - `src3d/ult3d.js`, knobs `ULT3D`. DANNY: every snack shrinks, he grows GIANT (2.3-3x) and stomps for 5-7 s, a hop
    lands like a wrecking ball. KEVIN: 3-5 waves of 3-5 jets carpet the area, everyone fires faster, a health
    crate at the end. CARLOS: comets while the moon comes down, pulls the crowd in and lands.
  - BUILD-UP: fills in 95 s alone, ~35-45 s in a crowd (kills have a budget; minis, giants, bosses pay extra; x1.6 in a
    boss fight). Past full it saves up to a SUPER one (x1.6, longer / wider). It grows (+30%, new name) at
    levels 10 and 20. New passive HERO COMIC: charges 12% faster a level (20 passives now).
  - CAST: R or the round key (beside the slots; above SLIDE on phones). A 0.5 s freeze, a slanted portrait band
    (`hud.ultCut`), TA-DAA, nothing can hurt you, level-ups wait for the end. Camera tilt keys moved R / F -> T / G.
  - Damage is counted in ordinary snacks of right now, so it always clears a crowd; bosses lose ~10% a move.
  - Hero page, HOW TO PLAY, the pause sheet all show it. Bot (real health, shipped settings): 6-8 a run, the first
    near 1:10, falls at 4:20-6:30 like v0.99.80. `NOULT=1` turns it off in tools/bot3d.js.
  Suite 195/195.
  NEXT: Mark plays it; then snack flavours + combos (docs/POWERS.md, next 1).

- **2026-12-23 - v0.99.80 (page Version 96): THE POWERS, POKEBONK'S BUILD-UP (Mark: "copy the same kind of like progression and their abilities, like the average archetypes").**
  - The side-by-side tables and what is next: `docs/POWERS.md`. Code `src3d/powers3d.js`, knobs `POWERS3D`.
  - ROLLED LEVELS: +8% damage + 2 archetype stats (3 on EPIC / LEGENDARY), sized by rarity, on every card in
    exact numbers with a note (what it evolves with / helps / "None of your weapons use this"). Chests roll too.
  - EVOLUTIONS keep your rolls (never weaker than what you held) and level on as stars 1-5.
  - 6 NEW WEAPONS + evolutions (29 weapons in all; Danny can meet 27): POPCORN POPPER, PUDDING WAVE, JELLO TRAPS,
    SMOOTHIE STRAW, ROLLING PIN, MEGA GUMBALL. POCKET SENTRY, ROPE CYCLONE and THORN SEEDS are open to everyone.
  - 9 NEW PASSIVES (19): CARROT EYES (double hits), EXTRA SPICY, LUCKY CLOVER, GOLD STAR, COIN SACK, WARM SOUP,
    LUNCH BOX SHIELD (a cyan strip on the health bar), SLIPPERY BANANA, JUICE BOX. 15 PixelLab icons.
  - Smooth XP (K 0.55), THE STREAK (coins, a gem pull, a heal at 10 / 25 / 50 ... 1000 in a row), weapons wait
    when nobody is near, 5% double hits for everyone (x3 past 100%).
  - BALANCE: snack HP climbs faster (DIRECTOR3D HP_SQ .15 -> .27, HP_K .65 -> .76) to match. Bot: full run LV 17 ->
    24-27; with real health it falls at 4:00-6:15 in zone 3 (before: 2:10-2:55). ASK Mark if that is too easy.
  - The bot found a crash (a chest upgrading a new weapon) before it shipped; now a test.
  Suite 190/190.
  NEXT: Mark plays it; then flavours + combos (sticky, sizzle, brain freeze) and the big hero move.

- **2026-12-23 - v0.99.79 (page Version 95): THE UPRIGHT-PHONE HUD, DECLUTTERED (Mark: "the in-game UI gets too cluttered on Portrait Mobile").**
  - play3d.html `max-aspect-ratio: 4/5` block rewritten (+ a 385 px one for small phones): one slim top
    row, the boss bar beside the minimap, pause under it, filled slots only, tiny passives, no CAM / KO /
    tier / stage name / items. hud3d: `runSheet` on the pause screen (+ a CAMERA VIEW key) shows those.
  - ONE THING AT A TIME: notices queue on upright phones; on every screen a new banner replaces the old
    one and banners wait for a boss's WARNING card.
  Suite 174/174 (+1: overlaps at 402 x 874 and 360 x 640).
  NEXT: PokéBonk's power-ups and progression (docs/pokebonk_study/combat.md + progression.md).

- **2026-12-22 - v0.99.78 (page Version 94): THE LAB'S COLOURS INSTEAD OF WHITE (Mark: "return the coloring to the same lab color instead of white. The white is kind of jarring").**
  - COLOUR ONLY: font, sizes, shapes, layout and the title are as in v0.99.77. In play3d.html's last
    style block the tokens changed: --paper #323b5c (raised), --paper2 #1c2238 (inset), --paper3 #121828
    (tracks), --edge #0e1220, --steel #5a6688, --ink #eaf1ff / --ink2 / --mute (LIGHT words now), and
    every hard-coded white surface uses them. Use the tokens for anything new.
  - Panel headers are the console's steel with a cyan label; the main key is gold (was green); panels,
    keys, HUD plates, slots, toasts, cards, the boss plate, the hero card and the map window are navy.
    The orange ribbons stay. Tier pills carry dark words.
  - Slots + shop / kit icons sit on a lighter steel tile (dark icons vanished on navy); a brighter epic
    purple; a softer card flash; the chest title is drawn over its glow (it looked washed out).
  Suite 173/173 (+1: no white surfaces, words readable).
  NEXT: Mark looks it over; then PokéBonk-style menu tiles on the inner menus if wanted.

- **2026-12-22 - v0.99.77 (page Version 93): THE TITLE GOES BACK TO THE CONSOLE (Mark: "Return the intro screen back to normal, the way we had it before, but everything else is good"; he picked the title / main menu).**
  - front3d `F.page` toggles `f-classic` on the menu root for the 'main' page only; every v0.99.76 rule
    that touched the title (panels, header, LEDs / hazard hiding, keys, readout, scanlines, the backdrop,
    the logo sizing) carries `:not(.f-classic *)` (or `:not(.f-classic)` on the root), and `.f-classic`
    brings back Courier type. The boot title's font is back too.
  - ui3d: `UI.logo` is the v0.99.47 pixel logo again (on `UI.pixText`); the rounded wordmark is
    `UI.wordmark`, used only by the teleport loading screen.
  - Everything else (other menus, HUD, cards, chest, intro ribbon, boss plate) stays v0.99.76.
  Suite 172/172 (the ui test now checks the title is the console and the other pages are paper).

- **2026-12-22 - v0.99.76 (page Version 92): THE POKEBONK-STYLE UI (Mark: "I wouldn't mind if our UI very closely matched Pokebonk ... icon size and font and look").**
  - FONTS: `assets/fonts` (OFL, fontsource): M PLUS Rounded 1c 700-900 as 'PC Rounded' (titles, keys,
    numbers, HUD) and Nunito 600-900 as 'PC Text' (body); weight 700 default, tabular numbers. CREDITS.txt.
  - TOKENS (play3d.html, the v0.99.76 block at the end of the styles): --ft / --fb, ink #2b2140 family,
    paper #fff / #f4f1fa / #e7e2f2, our palette each with a -d edge shade, rarity --r0..r4, --stripes.
  - ui3d.js: `UI.text` / `UI.title` are REAL TEXT now (a span, `.ui-tx tx-<col>`, a thick ink outline +
    a solid drop, size = scale x 7 px, shrunk to fit `max`); the old pixel renderer is `UI.pixText` (the
    lab's DANNY'S LAB sign keeps it). `UI.logo` is a WORDMARK (two words in the heavy rounded font, navy
    outline, -3 deg tilt, glint) between our bubbling beakers. `UI.panel` = a white card (radius 22) with
    a striped orange-red ribbon header; the LEDs + hazard bars are hidden.
  - KEYS: pills (12 x 26, 17 px / 900), a 4 px hard bottom edge, hover up 2 px, press down 2 px; the main
    key is striped green. Front pages (hero, stages, shop, settings, how to play, lab card, map window) on paper.
  - THE HUD BY CORNERS (hud3d.js constructor + frame + weapons): TOP-LEFT a 90 px portrait MEDAL in a
    conic XP ring with a Lv badge that pops, a white NAME PLATE (name, HP bar green / gold / red pulsing,
    a sliding XP bar); TOP-CENTRE a stage PLATE (name, zone pips done / now, the tier pill) over a big
    PILL TIMER (25 px / 900) and gold + KO pills; TOP-RIGHT a 176 px ROUND minimap (white ring, red outer
    ring) with CAM + pause pills; BOTTOM-LEFT passive / item tiles (34 px, a coloured bottom edge, a count
    bubble) over WEAPON squares (54 px, level badge, a COOLDOWN CURTAIN for weapons slower than 0.8 s),
    empty slots shown. Toasts = white pills with a colour dot; banners = a skewed striped ribbon + a dark
    pill; the boss bar = a white plate under the timer. Damage numbers in the rounded font. Upright
    phones get a tighter, smaller layout (max-aspect-ratio 4/5).
  - LEVEL-UP (hud3d cards): no box; a skewed striped ribbon "LEVEL N!", CARDS IN A ROW (210 x 284, radius
    22): a band in the rarity colour (stripes, a shine sweep on rare+) with the 64 px icon, a rarity pill +
    NEW / UPGRADE pill, the title, the level line, the lines (bonus with a rarity dot), a key hint; rise in
    50 ms apart with a white flash; hover lifts with a rarity ring; on narrow screens the cards lie
    sideways. REROLL (blue) / SKIP (white) / BANISH (red) pills with count bubbles.
  - THE STAGE INTRO is a striped orange ribbon with pills; the BOSS card is a skewed white name plate
    flying in with a red edge between dark WARNING bars; the hero card is a white pill.
  Suite 172/172 (the ui test rewritten for the new look, +1 HUD-by-corners test).
  NEXT: Mark looks it over on itch; then PokéBonk's main-menu tiles (big PLAY tile, skewed menu tiles
  with icons) and the HUD editor / scale setting if wanted.

- **2026-12-22 - v0.99.75 (page Version 91): THE BOSS RULEBOOK, THE TEMPLE GUARDIAN FIRST (Mark: "Do it. Make it happen.").**
  - tuning.js `BOSSRULES3D` + run3d (every boss, `RB`):
    - NO KITING: farther than KITE_R (520 px) for KITE_SEC (3 s) and it LEAPS onto you (`bossDo 'leap'`:
      the flop machinery with `B.leap`, a 120 px red circle, a slam, no goo).
    - NO HUGGING: within its body + HUG_R (40) for HUG_SEC (1.6 s) and it SHOVES you off (`'shove'`: a
      ring of force around it, big knockback).
    - IMPATIENCE (`bossImp`): after 30 s of a fight, +1.2% chase speed and -1.2% rest between moves a
      second, up to 40% (a toast at 10%).
    - A KING CHANGES at 66% and 33% (`bossPhase`): untouchable for 1.8 s (`B.phaseT`; hits do 0), slow
      motion, a roar + impact + crash, rings, a sky pillar, a hop-it ring rolling out, a banner (the
      Guardian's: THE TEMPLE AWAKENS / THE TEMPLE CRUMBLES), then FURIOUS; the FINAL PHASE rains stones
      on the arena (3 red circles every ~3 s). Kings no longer use the old 50% fury.
    - SIZED HITS: no single boss hit (punish or contact) takes more than 35% of your max health.
  - THE TEMPLE GUARDIAN's own set: STONE PILLARS (a ring of pillars around you, then one under you:
    wait for the ring, then step out), stomps, the IDOL BEAM (a gold sweep: hop it), the ROLLING
    BOULDER (a lane lights up, then a boulder thunders down it; two lanes when furious; drawn as the
    `boulder` model rolling, `B.boulders`), the stone storm, summons.
  Suite 171/171 (+1 rulebook test; the per-stage move test now allows 5+ moves).
  NEXT: Mark fights the Guardian on the itch build; then the same rulebook's signatures for the
  other Kings (Frank, Broc, Cake, Vending, Gloop already have five each; they get the rules now).

- **2026-12-21 - v0.99.74 (page Version 90): OUR SOUNDS IN POKEBONK'S CHARACTER (Mark: "Lets make sure our sound effects are
  similar to the pokebonk but our own").**
  - THEIR CHARACTER, measured from 50 of their effects (docs/pokebonk_study/sound_inventory.md): a
    typical sound is 2 parts and 0.2 s (90% under 0.6 s); plain waves (square 34%, sine 32%,
    triangle 28%, saw 6%) + filtered noise; a 4 ms attack and a decay to silence; pitch slides;
    arpeggios 50-90 ms apart over a soft chord for the happy moments; completely DRY.
  - OURS was the opposite (v0.99.33's layered bank): 4 parts typical (up to 16), 0.33 s, 60% sine +
    30% saw, a room, echoes and drive in 127 places. ALL 110 sounds are rewritten in sfx3d.js in
    their character with our own notes and recipes (helpers B note, N noise burst, ARP, CH): bubbly
    slides for pops and gems, crunchy bites for pots and the jaw, our own jingles in C (the victory
    jingle G G C, B C E; level up a C-major run over a chord; a three-note cha-ching; a falling
    minor phrase for game over), a growl and a falling call for a boss arriving. Now: 2 parts
    typical (5 at p90), 0.24 s, square 41% / triangle 32% / sine 24% / saw 3%, dry. Lengths synced to
    the visuals kept (the chest riser 2.4 s, the beam, the laser charge, the slurp). Same names and
    variants; the loudness ladder (LOUD) levels them as before.
  - `PC3.SFX.board()` now renders every sound at its place on the ladder (a listening WAV).
  Suite 170/170 (+1: every recipe dry, small, short, plain waves + noise).
  NEXT: Mark listens; then the boss rulebook.

- **2026-12-21 - v0.99.73 (page Version 89): THE SOUND PASS, BY POKEBONK'S LOUDNESS RULES (Mark: "Lets apply loudness rules
  and make sure we have the same amount of sound effects where applicable to our game"; the study is
  docs/pokebonk_study/sound_inventory.md).**
  - MEASURED FIRST (the bank renders each sound, `land` now records its LOUDNESS: the loudest 50 ms
    RMS). Before, on PokéBonk's scale (a hit = 100): menu click 276 (theirs 36), hover 99 (14), gem
    247 (41), coin 406 (49), our weapons 150-990 (their kit 25-55), hurt 707 (165): our hit was
    almost the quietest sound in the game.
  - THE RULES (sfx3d.js): `LOUD` gives every one of the 110 sounds a target on one ladder and `levelOf`
    plays it at target / its measured loudness (REF 0.13 = a hit): slam 315, impact 258, legendary
    reveal 235, boss death 230, boom / crash 200, roar 167, hurt 165, big weapons 150, hit 100,
    level up 95, deny 82, warning 81, rapid weapons 50 (over the snacks' shots at 35), coin / heal 49,
    gem 41, click 36, hover 14, footsteps 12. `COOL` per-sound cooldowns (hit / gem 35 ms, pop 30,
    coin 50, hurt 100, slam 150 ...); `DENSE` sounds (weapons, pops, gems, shots, steps) thin out as
    they stack (x 1/sqrt n, draining 3 a second); a 56 voice cap (26 on touch, +16 for short ones);
    a compressor (-14 dB 4:1) before a hard limiter (-4 dB 20:1); the rapid weapons through a darker
    KIT bus (-6 dB above 2.6 kHz, 5.2 kHz low-pass); `DUCK` dips the music per moment (evolution to
    20% for 3.5 s, legendary 25% 2.2 s, boss down, game over ...) via the new `PC.audio.duckTo` (the
    synth score and the classic tracks alike). The XP chain climbs a pentatonic (0.45 s to keep it).
    The weapons' old x1.45 is in their target now. Music volume stays the player's setting.
  - COVERAGE (an event of ours that had no sound): CRIT ping, Danny's SHRINK zip (higher each step),
    a POWER rise for buffs (Kevin's rally, vacuum, freeze), the bomb pickup booms, the STAMPEDE horn,
    GAME OVER (`defeat`), the prize landing in the gear bar (`equip`), LOOT TIERS by rarity (chest:
    common `loot0`, uncommon `loot1`, rare `loot2` + the chest chime, epic `reveal`, legendary /
    evolved / gold `revealBig`; a level-up hand with a rare+ card rings its tier). Not applicable:
    dodge (no misses), the kill streak (no streak yet), their catching / slots / crafting / versus.
  Suite 169/169 (+2 sound tests: every sound on its target + the ladder + the rules; every event
  hooked).
  NEXT: Mark listens (the hits are much louder, the chatter much quieter) and says what to nudge
  (one number each in LOUD); then the boss rulebook.

- **2026-12-21 - v0.99.72 (page Version 88): HARDER, BY POKEBONK'S BALANCE (Mark: "Lets balance to make it harder" ->
  "Analyze the balancing done in pokebonk and apply similar logic").**
  - PokéBonk's rules (docs/pokebonk_study/enemies.md 1.4-1.5, progression.md; its curves read in
    its rules.js / boss.js, study only): enemy HP x (1 + .3 m + .15 (m - 1.5)^2) per zone minute,
    x [1, 5.5, 13] per zone; damage x (1 + .13 m); an EARLY CHUNK (HP x2.4 at 0:00 -> x1.35 by 8:00,
    XP +35% of it); a crowd cap 10 + .65 s + 4.5 min^2, x(1 + .6 per zone), and past the live cap one
    sprite stands in for several (HP + XP x the weight); elites 1.2% + .4%/min + 3%/zone (none
    before 1:30, x4.5 HP); tiers HP 1/1.4/1.9, dmg 1/1.42/1.96, speed 1/1.08/1.16, amount 1/1.3/1.6,
    elites +0/4/8%; an FPS governor lowers the live cap.
  - OURS (tuning.js `DIRECTOR3D`, run3d `dirHp` / `dirEarly` / `dirDmg` / `dirCrowd` / `dirElite` /
    `dirWeight`): ONE PokéBonk zone ~ OUR WHOLE RUN (the same climb in player power), so the curves
    run on the RUN clock across our 3 zones and replace the 2D WAVES' hp / dmg steps + STAGE_HP
    (the 2D Snack Attack keeps WAVES). Calibrated with the bot (tools/bot3d.js now has MORTAL=1:
    real HP, the run ends at the first fall; TUNE='{...}' overrides knobs; PORT=): HP_K 0.65 (our
    weapons' scale), XP_K 0.8 (the bigger crowd would level you too fast), crowd x0.4 with a gentler
    linear term (ours refills at once; PB's early crowd is held back by its spawn income: Mark asked
    for a gentle first minute in v0.98.1), +40% crowd per later zone, director elites x3 XP + a
    coin shower (no chest; the scheduled GOLDEN SNACKS keep theirs), stampedes +6 rollers a zone.
    TIERS3D now PokéBonk's ratios + `spd` + `elite`. LIVE_CAP 220 (x0.7 when `PC3.lowPerf`, set by
    autoRes after it has dropped the outline).
  - MEASURED (Danny, Jungle, NORMAL, 4 mortal + 2 immortal runs each): the FIRST MINUTE is as before
    (10-12 alive at 0:30, 18-24 at 1:00; level 3-6 at 1:00); by 2:00 46-66 alive (was 29-34); at 5:00
    187-279 alive (was 125-155); damage taken over a run 1,170-1,640 (was 878-1,054); end levels
    17-26 (was 23-27). The weak mortal bot still falls at 2:50-4:50 (it did at 3:05-3:20): the
    pressure is in the middle and late game, where a good player lives.
  Suite 167/167 (+1 director test).
  NEXT: Mark plays it (NORMAL and HARD) and says where it bites too hard or too soft; the knobs are
  all in DIRECTOR3D (HP_K, CROWD_K, ZONE_CROWD, DMG_LIN, ELITE, XP_K).

- **2026-12-21 - v0.99.71 (page Version 87): THE JUNGLE ISLAND EDITION for itch (Mark: "Removing all the maps except
  for the jungle and all the players except for Super Dude Danny, and put it on itch").**
  - `src3d/edition3d.js` (PC3.EDITION, null in the full game; PC3.EDITIONS.jungle = stages
    ['jungle'], heroes ['danny'], its own stage line). front3d filters STAGES + HEROES by it
    (`PC3.STAGE_IDS` new), a saved stage / hero outside it falls back to the first. `?dev=1&edition=jungle`
    shows it in a dev build. `EDITION=jungle bash tools/build_itch.sh` rewrites the file inside
    the zip -> `dist/portion-control-<v>-jungle-itch.zip`.
  - `itch/JUNGLE_EDITION.md`: the page kit for this build (fields, upload, embed 960 x 540,
    details, AI disclosure, description) + `itch/jungle/` cover (630 x 500) and 6 screenshots
    taken from the real zip. (`itch/PAGE.md` is the old 2D game's.)
  - UPLOADING: this cloud session cannot reach itch.io (the network policy blocks itch.io /
    api.itch.io / broth.itch.zone) and butler needs Mark's itch API key and an existing page, so
    Mark uploads the zip by hand for now (kit section 3).
  - TERRACE FIX (found by the suite on a re-roll): built things were levelled AFTER the ramps
    were carved, which cut ramps off (15 of 30 rolls left a plateau you could not climb). Now
    levelled first (`flattenBuilt(G, n, KEEP)`), ramps never raise ground within 140 px of a
    built thing, a failed edge is not retried, up to 80 carves: 0 of 30 rolls. The test now asks
    for 0 lost cells and built things on level ground; the cliff-painter test uses the volcano.
  - HOW TO PLAY rewritten for zones (it still said tiers were stage counts and pads = rooftops).
  - Seen while testing: about 1 roll in 8 makes a nearly flat island (roll 18 of 30: 3 cliff
    samples, 460 high cells vs ~2,000 usually; the same before this change). The cliff test now
    uses a known hilly roll (seed 101); a floor on how flat a roll may be is a terrace-tuning item.
  Suite 166/166 (+1 edition test), run twice on different rolls.
  NEXT: Mark uploads the Jungle Edition to itch; then his playtest; trees that sway.

- **2026-12-17 - v0.99.70 (page Version 86): THE ISLAND'S EDGE IS THE SEA (Mark: "It runs much better ... the skybox
  outside of Jungle Island ... a distant green tree line ... we don't need that ... just sky and
  horizon and water, and ... a hard invisible wall in the ocean").**
  - sky3d: a map with a SEA edge (`M.sea`) gets an OPEN SEA horizon ring (`paintSea`): water from
    the eye-level horizon down, a crisp horizon line + a few glints, melting into the haze (alpha
    blend) so the real sea, the haze and the horizon read as one view. Land stages keep the hills
    + treeline (`Sky.kind` 'land' / 'sea', swapped in `Sky.frame` by the map in play).
  - jungle3d `JR.SEA_WALL` (200 px past the shoreline): an INVISIBLE WALL. You stop there knee
    deep and slide along it; no surf push, no rings, no toast; knockback stops at it too (run3d).
    Spawns still keep to within 30 px of the beach (validSpot pad 170).
  Suite 165/165 (the jungle test: the wall holds you, says nothing, and the ring is sea on the
  island and land back on Main Street).
  NEXT: Mark's playtest; trees that sway; terraces on the other stages; sprites for the other
  stages' snacks; the boss rulebook.

- **2026-12-17 - v0.99.69 (page Version 85): THE LAG FIX (Mark: "It runs a little laggy").** Measured first
  (scratchpad tools: a CPU profile of a chunk bake, a 250-snack frame, fps at 540 and 1080):
  per-frame JS was small (~2 ms with 250 snacks, ~50 draw calls; the engine's draw-call counter
  is cumulative, not per frame). The costs were (1) CHUNK BAKES: 30-40 ms a jungle chunk, a
  stutter each time you walk into new ground, almost all of it the cliff painter reading the
  height every 2 px (67,000 reads, each paying the island's coastline maths), and (2) the INK
  OUTLINE: a second scene pass into a depth map stuck at the boot size, plus its own full-screen
  pass before the grade.
  - mapkit `paintCliffs`: a 16 px look first (`M.CLIFF_HOT` 0.06 units between neighbours wakes a
    block + the 32 px its wall search reaches); the 2 px heights are read only there, on demand.
    Pixel-identical to the full scan (0 pixels differ on 361 jungle chunks, park + labs too).
  - jungle3d: the coastline is a 2048-angle TABLE (`coastRT`), and `hExtra` skips the shore maths
    inland (r < 3000). A jungle chunk paints in ~10 ms (was ~38), park 1.2 (6.1), labs 2.1 (18.6).
  - post3d: the outline + zone grade are ONE pass (`pcFinish`; `pcZoneGrade` alone with ?outline=0
    or after the governor). The depth map follows the render size and is HALF size past 800 px
    tall (a 2 px line at 1080; at 1080 the old outline barely showed because its map was the
    boot size). The sky dome + horizon ring stay out of the depth map. THE GOVERNOR: autoRes at
    its smallest step and still under 40 fps drops the outline (`Post.dropInk`, `inkOn` puts it
    back). Software rendering at 540: 8.3 -> 9.7 fps with the outline (12.7 without).
  Suite 165/165 (+2 perf tests: depth size + governor round trip; the cliff painter matches the
  full scan on jungle chunks that have walls).
  NEXT: Mark's playtest of the island's terraces + feel; trees that sway; terraces on the other
  stages; sprites for the other stages' snacks; the boss rulebook.

- **2026-12-15 - v0.99.68 (page Version 84): THE MAP, POKEBONK'S WAY (Mark: "can we do the map?" -> "The world
  itself").** Jungle Island steps up in TERRACES (mapkit `buildTerrace`, recipe `JR.TERRACE`):
  a 32 px grid of smooth noise cut into LEVELS (2) of STEP (3.0) units, each step's softness from a
  second noise skewed toward sheer (cubed: mostly cliffs, sometimes grassy slopes), PATHS melt the
  steps into ramps (RAMP 50-170 px), a mask keeps the beaches, river, base camp, temple, volcano,
  shrines and portals low, built things (decks, bridges, huts, braziers ...) keep their level
  ground (`flattenBuilt`, before the blur and again after carving), one 3x3 blur, then a FILL
  from START carves a 0.4-slope ramp into any plateau you could not reach (`M.terraceCarves`).
  Re-rolled with every zone's seed. M.h = max(things, terraces) + extras. Trees on cliff faces
  are dropped (`M.terrSlope` > TREE_SLOPE), props only on flat ground, loot only on flat-ish
  ground. The existing cliff check in run3d blocks a wall (hop or take a ramp). The cliff painter
  now paints walls at 2 px with 0.75-unit courses and a cleaner lip. Sprite snacks stand on the
  ground (sprites3d adds groundU) and HOP up / down a ledge (run3d draw: `hopT`).
  Suite 163/163 (+2 terrace tests: cliffs exist, every raised plateau reachable; a sprite stands
  on a terrace), run twice on different seeds.
  NEXT: tune the island's terraces with Mark's playtest; trees that sway; terraces on the other
  stages (any recipe can set RC.TERRACE); sprites for the other stages' snacks; the boss rulebook.

- **2026-12-15 - v0.99.67 (page Version 83): STEP 1, PART 2 (the look + hit feel; Mark: "Go").**
  - THE INK OUTLINE (`src3d/post3d.js`): a depth map (scene.enableDepthRenderer) + a PostProcess
    that inks a pixel #1A1028 at 85% when a neighbour is farther by > 1 + 0.12 x depth (PokéBonk's
    rule), fading in the fog; runs before the zone grade. Sprite snacks, shadows, beams, decals,
    holograms and water stay out of the depth map (renderListPredicate). ?outline=0 turns it off.
    Cost: one more depth pass (on software rendering 18 -> 10 fps; autoRes takes care on phones).
  - THE SKY (`src3d/sky3d.js` PC3.Sky): a camera-following dome (pixelated in 3x3 screen blocks,
    7 flat bands with Bayer-dithered seams, slow cel clouds with a shaded underside; its horizon
    is the fog, so zone looks recolour it) + a HORIZON RING (far hills + a treeline painted in
    code, hazed toward the fog). Nothing built beyond the edge. ?sky=0 off.
  - ONE PIXEL SIZE: PC3.TPU = 32 (engine3d); the flat tree / prop pictures (PC3.Imp) are now
    32 texels a unit (was a fixed 256 px whatever the size).
  - CLIFFS (mapkit `paintCliffs`): every 4 px ground cell steeper than RC.CLIFF_SLOPE (0.55) is
    repainted by HEIGHT: stone courses (0.55 units a row, a lit top edge, seams), a dark foot,
    and a GRASS LIP over the top with a dark tip; the jungle's colours are fudge browns (JR.CLIFF).
  - HIT FEEL: damage numbers are BATCHED per snack for 0.1 s (`numQ` / `numFlush` / `numStep`;
    64 slots, a big number pushes out the oldest); KNOCKBACK 230 px/s (~0.8 units) once per 0.6 s
    per snack, capped at 2 x max(96, speed); the SHAKE is trauma-squared on smooth waves (no
    white-noise jitter), decaying 1.5 a second.
  - Suite 161/161, 2D 78/78, story bot clean.
  NEXT: trees that sway in pixel steps + a dithered see-through; then PixelLab sprites for the
  other stages' snacks; then the boss rulebook (generic + signature moves, anti-kite, King phases).

- **2026-12-15 - v0.99.66 (page Version 82): STEP 1, PART 1 (the Jungle Island slice; DECISIONS F27).**
  - ZONES (tuning.js ZONES3D): a run is 3 zones of 3:00, each a re-seeded version of the stage's
    map with its own TIME OF DAY (MORNING, GOLDEN AFTERNOON, SUNSET: run3d `zoneLook` sets the
    sky, fog, lights and a grade on the whole picture, `src3d/post3d.js` PC3.Post, the first
    piece of the finishing pass). The snack schedule runs on across zones (`te()` = (runT + t) x
    CLOCK). Each zone's script: a GIANT snack (`spawnGiant`, drops a chest), swarms, a mini, a
    STAMPEDE line of 12. Zones 1-2 open a portal to the next zone, zone 3's leads to the King.
    TIERS3D is pure difficulty now (every tier plays 3 zones).
  - SNACKS ARE PIXELLAB SPRITES on Jungle Island (`src3d/sprites3d.js` PC3.SnackSprites): one
    batched mesh per kind (one draw), camera-relative 8 rows, 35% lean, 6-frame template WALKS,
    a warm hit tint + squash, a pixel DISSOLVE death (corpses 0.35 s), outlines on elites /
    giants / minis, fog. Art: `tools/art/pl3d/snacks_pb.py` (looks + anim), `pack_snacks.py` ->
    `assets/art3d/snacks/*.png` + `src3d/snacksheets3d.js`; picks in snack_picks.json (Mark: "All
    the fruits work really well": look A for all five). ?sprites=0 = the old 3D snacks.
  - LEVEL-UPS (tuning.js HAND3D / RARITY3D / RUNTOOLS3D): a curated ticket hand (owned 2, your
    hero's weapon 3, 3 new weapons offered, new passives 60%), a weapon card in every hand,
    rarity that fades in by level / luck / zone and makes THE CARD bigger (weapon: +30% of (m-1)
    damage, EPIC+ also 8% faster; passive: more of its own stat), REROLL / SKIP / BANISH buttons
    (2 / 2 / 1 + the shop's DO-OVER / NO THANKS / NEVER AGAIN, back on sale), an all-maxed hand =
    a quiet heal + gold, a 0.12 s cooldown floor.
  - Suite 157/157 (+zones, level-up tests; the boss-move test no longer stands the hero on a portal).
  NEXT: Step 1 part 2: the jungle LOOK pass (depth outline, bloom, 32 texels a unit, cliffs with
  a grass lip, sky + horizon ring, tree sway) and hit feel (batched pixel damage numbers,
  knockback cooldown, trauma shake). Then sprites for the other stages' snacks.

- **2026-12-15 - v0.99.65 (claude.ai page Version 81): STEP 0, THE SAFETY SHIP (the first code of the PokéBonk homage; Mark:
  "after that, lets move forward on Step 0").** Restore point before it: cd6e59a
  (docs/RESTORE_POINTS.md).
  - THE FRAME GUARD (main3d.js `PC3.frameGuard`): a frame that throws is caught + counted (the
    loop used to die on one throw: Babylon queues the next frame after the callback returns);
    FAIL_MAX (60) failures in a row during a run end it the normal way (`finishEnd`: results + save).
  - THE INPUT LOCK (hud3d `lockInput` / `locked`): level-up, shrine and chest windows ignore
    taps, clicks and pick keys for 0.45 s after opening (0.22 s when a window follows another);
    the number badges dim while locked; a HELD key (auto-repeat, engine3d passes `e.repeat`)
    never confirms or picks (held Enter ran PLAY > HERO > STAGE > a run); 0.5 s of safety after
    any window closes (run3d `_prevState`).
  - FAIR FIGHTS (tuning.js FAIR3D, run3d `dpsMark` / `dpsNow` / `sizeFoe` / `fairFoe` /
    `fairDmg`): the damage meter takes, each second, the most you put into ONE target, averaged
    over 8 s (x DPS_K 1.6, calibrated with tools/bot3d.js). Minibosses (CRUSHER, BIG FRANK as a
    mini) are sized to 22 s of it, HOTPLATE 25 s, the King 45 / 52 / 60 s by stage (+15% a tier),
    capped at 4x the old level formula, floored at 25% of base. A boss loses at most maxHP / 10
    (minis) or / 25 (King) a second with 3 s banked: no one-shots. Past 2x its planned length it
    is TIRED OUT (x2, x4, x8 every 20 s). The King's arena is quiet (no snack spawns); at the
    portal only the gems within 700 px come with you (coins all do). Bot before -> after:
    T1 Kings 77-190 s -> 38-39 s (jungle 98 s); T3 Kings 286-1,460 s -> 28-62 s; HOTPLATE never
    died -> 39-91 s.
  - BUGS: every boss hit now scales with the tier (`punish`, boss contact, boss shots; only
    HOTPLATE and the CRUSHER did); a second scripted miniboss waits (retries in 15 s) instead of
    replacing the live one in `miniE`; the phone's play FOV is one rule (`PC3.playFov`, 1.45
    width-held portrait / 1.15 landscape) used by fit, the lab and the intro (phones played at
    the lab's 1.2); every open stage is remembered on reload (JUNGLE fell back to MAIN STREET).
  - Suite 150/150 (+11 'step 0' tests), 2D 78/78, story bot clean.
  NEXT: the Jungle Island slice (Step 1): 3 zones with time of day, the zone script, the look pass
  on the jungle, curated level-ups with rarity + reroll / skip / banish + the stat rule, hit feel.
  Needs Mark's yes on the four Step 1 questions (zone length, pixel density 32 + sky ring, 3D
  snacks stay, reroll / skip / banish back).

- **2026-12-15 - RESTORE POINT before the PokéBonk homage (Mark: "mark our last process before we
  brought in pokebonk, in case we need to go back").** `cd6e59a` (v0.99.64, page Version 80) is the
  pre-homage game; everything after it up to 78e33c4 is docs / tools only. How to go back:
  `docs/RESTORE_POINTS.md` (tag pushes are refused by the proxy, so the file is the record; a
  local tag `pre-pokebonk-v0.99.64` exists). NEXT: Step 0, the safety ship (frame guard, card tap
  lock, boss + miniboss HP from your damage, phone FOV, JUNGLE remembered).

- **2026-12-14 - THE PART-BY-PART COMPARISON (Mark: "part for part, piece for piece, line of code by
  line of code ... enumerate those areas of design and direction and the core essentials and
  markers of PB and compare our game to that list").** 9 domains, 154 sub-areas, 1,335 markers,
  each cited in both codebases with a status, gap and next step; 179 are core essentials (★);
  135 ours-only strengths. `docs/PB_COMPARISON.md` = the index, scoreboard (20% MATCH, 40% PARTIAL,
  31% MISSING, 5% DIFFERENT by decision, 4% N/A), the 18 markers of PokéBonk's identity with our
  standing, the 34 ★ rows at gap 3, 14 new bugs for phase F (render loop has no error guard: one
  throw freezes the game; boss moves ignore the tier damage multiplier; a second miniboss
  overwrites miniE; ...), corrections to the earlier docs, 5 new questions (one gold wallet?
  ultimate? hero growth + mastery? achievements / dailies / medals? coach?). Domain files:
  `docs/pb_compare/01_map.md` .. `09_tech.md`. tools/bot3d.js + perf3d.js now write results to
  the OS temp dir (OUT_DIR to override), not into tools/. NEXT: Mark's answers, then phase F.

- **2026-12-14 - THE POKEBONK CRITIQUE (Mark: "deep introspection of the pokebonk code and asset
  collection and game creation ... critique our own creation and propose improvements").**
  Five passes: how their assets were made / shipped + how the game grew, then ours side by side
  (look, perf + combat feel, progression + runs + bosses, UI + sound), with live measurements of
  ours. `docs/PB_CRITIQUE.md` = verdict, scorecard, what is good, the critique, 8 bugs, the plan
  (F fix phase -> T1-T7) and 11 decisions with recommendations; full reports in
  `docs/pokebonk_critique/`. Measuring tools kept: `tools/perf3d.js` (crowd / frame cost /
  garbage) and `tools/bot3d.js` (level pace, boss fight lengths). Key numbers: texels per unit
  hero 72 / ground 32-64 / walls 16 / models 16 / Imp 18-232 (PB 13.5; ours should be 32 because
  our camera is 3x closer); crowd 35/68/209/280 at 1/3/5/6.5 min, 400-780 KB garbage a frame,
  separation 3.8 ms; 67-77% of damage numbers dropped; levels 3/5/8/17/24/46 at
  0:30/1/2/3:30/5/7 min; Kings 77-1,460 s; HOTPLATE never died; 167 UI colours. BUGS to fix first:
  phone FOV 1.2 (lab FOV restored by the intro), JUNGLE not remembered (front3d.js:41), PLAY AGAIN
  reloads, no tap lock on cards, held Enter starts a run, one-tap REFUND ALL / START OVER, menu
  overflows 1280x720. NEXT: Mark's decisions, then phase F.

- **2026-12-14 - THE POKEBONK MASTER TEMPLATE (Mark: "analyze the entire code ... how they do
  what they do ... use it as a master template. I don't want to copy a single thing verbatim").**
  Read the offline build's shipped client (0.11.5, prettified outside the repo) with six study
  passes: world, enemies + performance, combat, progression, runs + bosses, UI + sound. Result:
  `docs/PB_MASTER_TEMPLATE.md` (the ten secrets, each thing Mark loved as "how they do it / our
  version", 6 decisions for Mark, the build order T1 look -> T2 crowds -> T3 combat feel -> T4
  level-ups -> T5 the run -> PB1 bosses -> T6 UI + sound) and the detailed notes in
  `docs/pokebonk_study/`. All in our own words: no code, art, sounds or fonts of theirs in the repo.
  Also: v-reza/pokebonk-re is a mirror of the same client (0.8.13) with a home-made MIT backend
  (addendum 2 in the report). NEXT: Mark's answers to the 6 decisions, then T1 (one texel density +
  the finishing pass: depth outline, grade, bloom, vignette).

- **2026-12-14 - POKEBONK RESEARCH (Mark: "deeply research pokebonk ... replicate the feel ...
  in phases").** PokeBonk is free but CLOSED source (Charcher's code + Nintendo's IP): we do not
  decompile or lift code / assets. `reports/PokéBonk design and feel.md` (+ research_notes/) is the
  public-source report with an 8-phase plan (PB0 measure, PB1 boss rules + difficulty tiers, PB2
  Ultimates, PB3 reroll / banish / skip + fusion machine, PB4 shop / cursed altar / map, PB5 snack
  allies, PB6 Survival, PB7 online). Mark then linked VdustR/pokebonk-offline (an unofficial offline
  repack: AGPL wrapper, the game itself keeps its rights): built it OUTSIDE this repo
  (/home/user/vdustr/pokebonk-offline) and only PLAYED it with a bot (the addendum in the report):
  the kill-streak combo + milestone rewards, the level-up card presentation, fast early levels, the
  Ultimate ring, altars, the meta menus. Screenshots stay out of the repo (their art).

- **2026-12-12 - v0.99.64: HOTPLATE IN THE GAME + PAINTED SNACKS (Mark: "Let's put him
  in the game ... apply that to a few different enemies").** HOTPLATE THE LAB WALKER is a
  MINIBOSS (run3d): `mechRig` builds + paints the mech once at load (a carrier node, scale
  0.46, ~4.7 units tall); `spawnMini` adds 'hotplate' to the bag (shuffled) and makes him
  the run's first miniboss (`_metMech`); `spawnMech` (searches a ring if the random spawn
  fails), `mechStep` (STOMP: a gold circle r 175 when you are within 280; CORE BLAST: a red
  lane 640 x 84 from 200+ away, 1.1 s charge, a lasercharge + laser; he plants his feet for
  both), `drawMech` (the rig at his spot, facing his way, the walk cycle advanced by the
  ground he covers, a white overlay when hit, the charging core + the beam in glow),
  `mechBoom` (six staggered bursts + debris). Beaten: his zones are cleared, a boss chest.
  PAINTED SNACKS: `PC3.Mech.snacks(scene)` builds SODA CAN (octagonal can, label bands, rims,
  pull tab, a face on its front facet), CHIP BAG (pinched bag, crimped seals, a stencilled
  CHIP logo, chips poking out) and MICROWAVE MENACE (chamfered box, glowing green window
  with the face in it, a dial + lights, vents) + jointed legs (hip + knee barrels, wedge
  feet), painted at 22 texels a unit on one atlas, `flip` to the snacks' +z front; models3d
  swaps them into the snack rig (body / leg / shin / kneeL / hips). New painter details:
  `face` (brows, eyes, a toothy grin; painted last, over glow), `bands`, `specks`. Suite
  139/139 (+ HOTPLATE, + painted snacks). The park summon test can flake (a random spawn).

- **2026-12-12 - PIXEL MECHS (side work, not in the game yet).** Mark sent a TikTok of
  pixel-painted robots in a hangar (@garnarbles) and asked for the SYSTEM ("layered
  paintings ... base colour, then textures, then colours and shades and detailing ...
  added onto a box that has multi-boxes"). We do NOT copy that artist's three robots
  one-for-one (their art); we built the technique + our own robot. `src3d/mech3d.js`
  (PC3.Mech): parts are BOXES ON BOXES (Part.box records, Part.finish paints + merges);
  `paintFace` is the LAYERED PIXEL PAINTER at 16 texels a unit: BASE, GRAIN, LIGHT (a
  baked key light in hard bands), AO (each texel tests the part's other boxes: real
  crease shadows, Bayer-dithered), BEVEL (outline, lit top edge, shadowed bottom),
  DETAIL (insets, plates, seams, bolts, vents, hazard stripes, a 3x5 stencil font,
  chipped paint), GLOW (strips + rings into an emissive map, a GlowLayer blooms them);
  PC3.MECH_LAYERS switches layers. HOTPLATE (orange / cream / dark, cyan glow; 4 skins)
  has a skeleton + an idle pose. `mech.html` is the viewer (layer buttons, skins, drag to
  turn; ?t=&a=&l=&s= freezes a frame). Next if Mark wants: put mechs in the game (the
  lab, a boss), more robots from the same system.
  v2 (Mark: "add the angularity ... the heads are different shapes, the shoulders have
  large squares, the arms take different shapes ... less clipping ... logical consistency
  and walking mechanisms"): the shape kit is `box`, `taper` (any top / bottom edge leans in:
  wedges, trapezoids) and `prism` (a convex outline extruded on x / y / z: octagonal barrels,
  chamfered squares, the faceted helmet); faces are painted in their own plane (no stretch)
  and the BEVEL follows the real polygon edges, lit by which way each edge faces in the
  world. HOTPLATE v2: barrel joints on every pivot axis (no armour pushed through armour),
  a wedge helmet + V visor, chamfered square pauldrons with ring plates, a V chest + pec
  plates + hex core, forearms widening to the wrist with a fin, tapered thighs, wedge feet,
  telescoping knee pistons (lookAt each frame); human knees; `update(t, 'walk')` is a walk
  cycle with the lower foot pinned to the floor (toe / heel nodes). mech.html: WALK button
  (the floor scrolls like a treadmill), MECH.setT for recording.

- **2026-12-12 - v0.99.63: PLAYTEST FIXES (Mark: the zap chain, water, the jump,
  only trees collide, a blocky pyramid).**
  TOASTER ZAP (run3d ARSENAL.zap + `zapHop`): the chain is a state (`w.chain`)
  that hops ONE snack every ZAP_HOP 0.14 s (ZAP_JUMP 170 px), a zap sound each
  hop; arcs live 0.42 s. Drawn by `boltLine` (a seeded zigzag of white `zapseg`
  strokes, GLOWY box z 0..1, that STRIKES out over 0.07 s, re-jagged 15x a second,
  a coloured glow halo, 3 forks) + crackle round the hit snack; it flickers out.
  WATER (new `src3d/water3d.js`): 6 DynamicTexture pixel textures (deep + wave for
  flowing / still / sea), alpha materials; `W.build(map)` from `M.water()`
  (discs for 'water' ponds, the jungle's river ribbon + sea plane at -0.32);
  `W.step` scrolls them (river waves flow downstream). Beds: `W.basin` (ponds,
  0.8 deep, a level lip at the rim), jungle `riverCarve` (0.78, not under a
  bridge), the sea shelf (-0.95). Wade ponds have no solid; `slowAt` 0.62 in
  ponds (MS.slowAt + mapkit); `W.levelAt` drives a splash ring + drops + the new
  'wade' sound every 0.36 s. JUMP: the "standing still" line in run3d draw set
  the walk frame even mid-air (a jump in place never animated). COLLISION:
  bush is not a SOLID_PROP; jungle bananas are props. PYRAMID: tier decks s 70
  -> 12; `JR.meshes` builds one Soup mesh: per tier + face a mortar slab, 2
  offset courses of 48 px blocks (5 stone shades), capstones; the GRAND STAIR:
  16 steps + stepped side walls; `JR.hMax` makes the flight walkable (causeway
  end to the top, 0.012 / px). Kit hooks: `RC.hMax`, `RC.meshes` -> `M.extras`
  (district3d installs + disposes them). BUG FOUND: stages3d's Underground
  `MOUND` overwrote Adventure Park's (one scope): the park's mound + pillar ring
  were in its big pond since v0.99.46; renamed UMOUND + a suite check for
  duplicate recipe names. Suite 137/137 (+ zap chain, jump in place, trees
  only, water, pyramid, recipe names). Jungle 56-60 fps.

- **2026-12-12 - v0.99.62: TREE VARIANTS, GROUNDED, TIGHT (Mark: "make variants of
  the trees ... different size vines ... make sure that they're dug into the
  ground. Right now they're all floating ... the boundary box is pretty tight to
  their shape ... a few pixels smaller ... a little give ... more variance").**
  FLOATING was a real bug in every flat picture (PC3.Imp, all stages): the
  picture is taken from a camera tilted 0.42 rad, so the model's base sits
  `top*sin^2/(2cos) + depth*sin/4` above the picture's bottom; the old `foot`
  guessed `tan*w*0.12` (a giant floated ~1.2 units). Now exact, minus 0.06 to dig
  in. Pictures are framed TIGHT to the model (orthoLeft/Right from its x extent,
  the quad shifted so the foot stays on the spot; a leaning palm's crown was cut
  off with a centred frame). VARIANTS: models3d `TREEB` (giant / jtree / palm /
  banana / cacao builders with a variant number) + helpers `vine` (a strand
  with small alternating leaves), `vines`, `flowers`, `buttress`;
  `PC3.TREE_VARIANTS` registers giant1..3, jtree1..3, palm1..2, banana1, cacao1
  (static, flat, see-through). Giants: classic / TALL with a curtain of long
  vines + a side crown / STRANGLER FIG with aerial roots / FLOWERING with
  bromeliads; jungle trees: classic / LEANER / FORKED / SHORT + blossom; palms:
  classic / tall straight / short curved; banana: + red flower spike, torn
  leaves; cacao: + bigger crown, more pods, a vine. mapkit `tree(..., v)`;
  jungle3d picks v by hash; city3d `treeKey` / `treeLook` (a tint + 0.88-1.14
  width per tree, near + far ring). COLLISION: fitTo puts a tree's solid 4 px
  inside its trunk + roots footprint (less on a very thin trunk). Suite 131/131
  (+ the variants test). FPS unchanged (48 thickest jungle, SwiftShader).
  collision_audit's 35% size rule now flags small trunks (the give, by design).

- **2026-12-11 - v0.99.61: THE JUNGLE IS A RAINFOREST (Mark, playing v0.99.60:
  "more foresty than jungle ... I was expecting a more lush canopy and higher
  trees, but also the trees didn't load").** Cause of "didn't load": the live
  chunks (5 x 5, ~1000 px) are smaller than the fog (~1800 px), so the far
  land was bare and trees popped in; on a map this big it showed. FIXES:
  (1) FAR TREES: city3d buildProps also draws the tree pictures of the ring
  out to R + 2 chunks straight from the map layout (Imp quads, no collision).
  (2) NEW MODELS: `giant` (emergent, 8+ high, buttress roots, moss, flat
  umbrella crown, 8 vines), `jtree` rebuilt (5+ high, pale trunk), `palm`
  taller + 11 two-part fronds, `banana`, `fern` (walk-through prop); all flat
  pictures; models3d `canopy()` makes a rainforest crown (dark underside, flat
  leaf masses, sunlit tops, 14 leaf blades round the rim); cacao uses it.
  (3) THE FILL (jungle3d): a jittered 112 px grid over all land, skipping paths
  (75 px), landmark clearings, the river, the beach and GLADES (a smooth noise,
  `vnoise`), density per district; species by layer; ferns at the feet; a pot
  every 6th tree. ~1270 trees. The floor is dappled with shade under each
  crown (`TB` bins, painted per chunk). (4) SEE-THROUGH TREES: tall Imp sets
  (`IMP_CUT`) put copies between the camera and the hero into a second,
  see-through set (`gq`, ALPHATESTANDBLEND, alpha 0.32), checked each frame.
  Frame rate (SwiftShader, 402 x 874, CLOSE camera): 47 fps in the thickest
  jungle, 60 everywhere else (Main Street 60). Suite 130/130 (+ the rainforest
  test); collision audit: no ghosts / invisible walls (it now skips the far
  ring). NEXT: the treasure hunt (gems + a cross in hidden chests).

- **2026-12-11 - v0.99.60: JUNGLE ISLAND, the map (stage 2, Mark: "each section
  double the size ... the second stage ... let's build the map first").**
  `src3d/jungle3d.js`, a map-kit recipe, second in the stage picker. Twice Main
  Street each way (X0 / X1 = +-4608, districts 3072 a side, about 3x the land).
  A chocolate island: THE FUDGE VOLCANO (NW: crater lake + 3 fudge rivers that
  burn, a shrine on a lookout ledge), WATERFALL CLIFFS (3 terraces, the river's
  falls), THE LOST TEMPLE (4 tiers + a grand stair, the ARENA on top, a ball
  court), TREETOP VILLAGE (5 decks on stilts + rope bridges, jump pads under 3),
  IDOL PLAZA (the giant idol head), SECRET COVE (a bay, its headland, 2 sea
  arches), BASE CAMP (the START: tents, fire, radio mast, helipad), SHIPWRECK
  BEACH, CENOTE RUINS. A stone causeway is the spine; the river runs N-S with
  bridges where the ways cross it; palms all round the beach; jungle clusters
  of jungle trees + cacao trees. New models: jtree, palm, cacao (flat
  pictures), tent, campfire, fireGlow, radio, idolhead, brazier, totem, wreck,
  treedeck, bridge, hut, ballring, arch, vrock; the TEMPLE GUARDIAN boss (a
  living face; moves are a first version: hop / roots / charge / STONE STORM /
  summon). STAGE_DEF.jungle borrows tropical snacks for now.
  ENGINE: the kit takes per-recipe bounds (X0 / X1 / BW), `sea`, `LOOT_K`,
  `borderPaint`, `mapUnder`, `hExtra`, `slowAt` (wading), `hurtAt` (hot fudge,
  with a toast), `shore` (the SURF pushes you back to the beach). `D.R`, the
  terrain grid and the minimap follow the map's reach (bug found on the way:
  Main Street's `R` is its random function, so `D.R` now checks for a number).
  FLOATING solids (`float: true`, decks + bridges): collision skips them
  (ground.js + run3d resolveAt), floorAt lands you on one only from above.
  ROOTED objects (`root: true`: jungle trees, boulders, wreck, arches) are
  sunk by the slope (`sink` in mapkit3d, `y0`), and the map rule test checks
  that. The quarantine field never fires round an island (it used Main
  Street's 2048 edge). The run starts at `M.START` (base camp).
  Suite 129/129: jungle in the stage / map / boss-move loops, + the island test
  (start, surf, fudge, wading, deck via pad, walk under decks, flat arena, no
  field); the quarantine toast test no longer flakes (`MS.edgeReset`).
  `tools/collision_audit.js jungle`: no ghosts / invisible walls (cacao reads
  "too big" at the audit's fixed angle: its pods, harmless).
  NEXT (Mark's story): THE TREASURE HUNT: several GEMS + a CROSS in small,
  well-hidden chests you stand by to unlock; all found = a special power for the
  boss. Then the guardian's own moves, chocolate jungle snacks, Easter eggs
  (behind the waterfall, the golden idol), volcano eruptions.

- **2026-12-11 - v0.99.59: 5 + 5 SLOTS (Mark: "Yes 5 and 5").** Main Street 3D
  holds 5 weapons + 5 passives (`tuning.js` SLOTS3D, read in run3d `cards`);
  the 2D Snack Attack keeps WEAPON_SLOTS / PASSIVE_SLOTS = 6. Suite 125/125
  (+ the slots test). With fewer slots the bar fills sooner, so "chests give
  nothing once the slots are full" (build plan Phases 4 + 7) matters more.

- **2026-12-11 - v0.99.58: THE WEAPON + ABILITY PASS (Phase 2, Mark: "Do it").**
  HERO ABILITIES (`PC3.HERO_ABILITY`, shown on the hero picker): DANNY's SHRINK
  RAY (`shrinkSnack`: each ray hit shrinks a snack, 3 times at most: smaller,
  slower, softer; fully shrunk = +20% damage taken, in `hit`); KEVIN's
  CAPTAIN'S RALLY (`rally` after the jet's last bomb: 3 s of +25% run speed and
  weapons firing 25% faster; his first jet 1.2 s after GO); CARLOS's ORBITING
  MOON (`moons`: 1 moon, 2 from level 10, 3 from 20, knocking snacks away;
  the `moon` model). COMET BEAM: every 4.5 s (was 10) with a 0.6 s charge,
  36 dmg (DPS ~5 -> ~8 per snack in its line); RESCUE STRIKE cd 6 -> 5.
  THE MICROWAVE BLAST replaces the spinning beam: pulses of heat waves (a fan
  toward the nearest snack) heat snacks (`heatUp`: they glow hotter, HEATC),
  the 3rd pulse POPS them, splashing + heating neighbours, capped per pulse
  (`_popBudget` 2 / 3 / evolved 5: an uncapped chain ran away to 16,000 DPS in
  the audit). 3D-only evolutions `PC3.EVO3D` (the shared 2D recipe untouched;
  `partnerOf` returns the 3D names): COMET BARRAGE (3 beams every 2.4 s) and
  POPCORN OVEN (cooks all round you, pops after 2). DPS AUDIT (scratch
  dpsaudit.js: each weapon alone vs 40 dummies + 1 target, level 1 + max):
  down: ROPE CYCLONE (1573 -> 1041), ESPRESSO (1446 -> 1023, it rewards
  standing still), SKILLET (999 -> 849); up: SENTRY, GIZMOTRON, SPRINKLE, FREEZE
  (x1.3-1.5). Hero weapons sit at 410-665 (max, crowd). The 5 + 5 slot question
  is still Mark's to answer. Suite 124/124 (+ abilities, + microwave).

- **2026-12-11 - v0.99.57: UNIQUE BOSSES, part 2: every boss its own fight
  (Mark: "make each unique boss feel different ... attacks obvious, to punish,
  to feel powerful, but also avoidable").** DANGER ZONES (run3d `zone` /
  `stepZones` / `placeZone` / `inZone`, stepped in the main update so the
  crusher uses them too): circle / rect (lane) / cone shapes with an outline
  that pulses and a FILL that grows in (new decals in gfx3d: zring, zfill,
  lane, lfill, cone:<arc>, conef:<arc>; `placeRect` / `placeCone` turn them),
  flashing white the instant before landing. RED = get out, GOLD (ZGOLD) =
  hop it (`jump: true`). Landing: `punish` (damage + knockback away / out of
  the lane + hit-stop + shake + 'impact') or `dodged` ("NICE HOP!"), then
  `zoneFx` (slam: dust rings + debris + 'crash'; mustard / goo / fire / pollen
  hazards; spike: root spikes burst up; whip: a vine sweep; confetti; gulp).
  Moves (PC3.BOSS_MOVES, 5 each): FRANK elbow (flying ELBOW DROP: up out of
  sight, a target hunts you then LOCKS 0.8 s before he lands) / charge
  (CLOTHESLINE, throws you) / spray (blobs you see fly in) / hop (suplex
  stomps) / summon (tag team + bell). BROC roots (rippling lanes, spikes) /
  whip (gold cone, hop it) / pollen (blooms -> drifting clouds) / spiral /
  summon. CAKE barrage (candles fall from the sky and explode) / triple /
  popper (confetti cone) / spiral / summon. VENDING laser (screen charges, a
  beam sweeps a 150-degree fan, hop it) / fan (the cans' paths shown first) /
  bounce / spiral / summon. GLOOP flop / slurp (inhales: drags you ~95 px/s,
  the circle round him CHOMPS) / goorain / spiral / summon; furious, he
  leaves a slime trail. Shock rings are gold and heavier; charges punish.
  Seen on the way in: `drawBossFx` (lobbed blobs, falling candles + goo, the
  elbow's growing shadow, spikes, the vine sweep, the laser beam, the slurp's
  inward swirl, pollen puffs, fire flicker). New sounds: bell, whoosh2, crash,
  whip, creak, poof, partyhorn, whistle, lasercharge, laser, slurp, gulp.
  Fairness: a dodging bot (scratch dodgebot.js) avoids 28/32 attack runs
  (furious + candle barrage still catch it sometimes); tuned the elbow lock,
  the slurp pull, the popper cone, barrage spacing + fire patches. The
  PRETZEL CRUSHER's slam is a gold zone now. Suite 122/122 (danger-zone test;
  the move-set test knows 5 moves + checks zones resolve).

- **2026-12-10 - v0.99.56: UNIQUE BOSSES, part 1 (Phase 2, Mark: "continue
  building whatever the next phase is").** The playtest: bosses must never be
  "the base model, bigger", and want a face animation. (1) THE BOSS FACE RIG
  (models3d `_face`, parts in `this.facep`: white / pupil / shut / brow /
  mouth / tooth / tongue, glowing geye / gbrow for a screen face, kcape): each
  boss model has a `face` spec (eye spot + size, mouth spot + width; `screen`,
  `candles`, `wob`, `sway`) instead of painted eyes. Eyes follow the hero,
  blink, squint when hit and spin when dizzy; brows anger (more when furious);
  the mouth opens with teeth + tongue. (2) POSES: run3d `bossPose(B, t)` turns
  the move state into lean / arms / mouth / brows (windup leans back with arms
  up, charge lunges, spray / spiral / fan spit with shaking, summon roars arms
  up, roots slam down, hop arms up, dizzy wobbles); `_snackDraw` takes them
  through `o` (o.face). Idles: broccoli sways, Gloop wobbles like jelly, the
  cake's candles flicker, the vending machine's face glows on a screen and its
  dispenser slot is its mouth. (3) BIG FRANK is a hot dog WRESTLER now (mask,
  bun shoulder pads, gold championship belt, taped fists, red boots, h 1.4);
  KING FRANK wears a purple royal cape. FIX: anything drawn after the run's
  `Inst.endFrame` was dropped (the lab's containment-tube snacks never showed);
  main3d flushes again after `lab.frame`. Suite 121/121 (+ the boss rig test;
  the grain test checks the face parts for flat colour).
  Still to do for unique bosses: the PRETZEL CRUSHER miniboss is the stage's
  heavy snack scaled up; each stage could get its own themed miniboss.

- **2026-12-10 - v0.99.55: the WALK-IN LAB (Mark: "another button on the main
  menu that's a real place ... you click on ... and you build it").** A LAB
  button on the main menu (front3d `F.lab`): the whole screen is the lab (no
  panel; `f-labmode`), a GOLD / LAB readout, < > arrows (and arrow keys / A D)
  stepping through the machines left to right (`PC3.Lab.ORDER`), and a LAB
  CONTROL card. Tap a machine in 3D (lab3d `pick`: `scene.pick` on station
  meshes tagged `metadata.lab`) or on the main menu tap the lab behind it to
  walk straight in to that machine. Selecting (`lab.select`) flies the camera
  to it (`closeUp`, lifted above the card in this mode) with a pulsing ring;
  the card shows the machine, what its upgrade does, level pips and BUILD /
  UPGRADE (price) / MAXED OUT; buying is the SHOP's `buyPowerup`, then the
  build moment plays right there. Esc / BACK deselects, then leaves. The SHOP
  list stays as it was. Suite 120/120.

- **2026-12-08 - v0.99.54: DANNY'S LAB, the entry screen (Mark: "whenever
  you're done ... you're building up the lab ... as you upgrade ... in the
  entry screen").** New `src3d/lab3d.js` (PC3.Lab, made in main3d after the
  front end). The lab is a room built in code in the SAME scene, far off the
  map (`PC3.Lab.O` = 300, 300 units); while the menus are up main3d calls
  `lab.frame(dt)` after `run.update`, so its camera wins (cull planes follow).
  Each of the 15 SHOP upgrades is a STATION (`SLOTS`: muscle gym, bread oven,
  snack fridge, containment tubes, star board, lucky spoon, piggy bank,
  treadmill, turbo fan, snack cannon, radar, robot arm, slow cooker, armor
  stand, duplicator) with a builder per level (`BUILD[id](S, rank, X)`, spinning
  parts + glowing parts); level 0 = a blue wireframe HOLOGRAM blueprint
  (`ghostMat`, no vertex colours). Buying (shop row) or coming back with new
  levels calls `lab.refresh()`, which queues a BUILD MOMENT: the camera flies
  to the station, it springs up in sparks, a pixel banner ("TREADMILL BUILT!" /
  "UPGRADED TO LEVEL 2!"). What you have seen is saved in `pc3d.labSeen` (a
  first visit shows what you own without fanfare; a refund drops the build).
  Danny (or the picked hero) stands on the teleporter pad; GO beams him out.
  Layout: main menu + shop DOCK (landscape: left, the lab on the right; a
  phone: logo top, console bottom, the lab between, the camera's WIDTH fixed
  via FOVMODE_HORIZONTAL_FIXED, restored on close); no blur over the lab. The
  footer shows LAB n/47. Suite 119/119 (2 new 'lab' tests; the pillar test now
  aims in front of the camera, which looks at the lab at the menu).

- **2026-12-05 - v0.99.53: SNACK RANKS over a stage (Phase 2, Mark: "Go").**
  The playtest asked for "later minutes bring bigger, stronger kinds, not only
  the same small ones made tougher". Knobs: `tuning.js` RANKS3D. From 30% of
  a stage a growing share (to 55%) of the walking snacks spawn ARMED: they
  GROW ARMS (models3d `m.gArm`: built for every armless walker from its leg
  colour, set at the body's sides) and hold a KITCHEN WEAPON (`fork`, `wspoon`,
  `spatula`, `rollpin` SIMPLE models, gripped at the wrist via `_off`), and
  raise it to strike when close (`o.swing`); x1.8 HP, x1.2 damage, x2 XP,
  12% bigger. From 62% a share (to 45%) come SPICY: red-hot tint (`SPICYC`),
  a flame on top (the `flame` model + a glow), armed too, x3.2 HP, x1.4
  damage, x1.15 speed, x3 XP, 25% bigger. Later stages bring both in 8%
  sooner. A banner says each one ("THE SNACKS GRABBED FORKS!", "SPICY
  SNACKS!"), checked at the TOP of the director (a swarm event returns early
  and swallowed it; the new test caught that). `_snackDraw` takes an 11th
  arg `o` = {rank, wpn, swing, wcol}; the miniboss crusher never ranks
  (`makeDef(4, false, true)`). Suite 117/117.

- **2026-12-04 - v0.99.52: arms fixed (Mark: "Arms aren't working well").**
  Three faults. (1) An OLD sign bug: `_snackDraw` tilted each arm by
  `(j ? -1 : 1) * 0.35`, which turns it INTO the body, so every arm (bosses
  too) hugged the torso and read as a stub; now `(sp[0] < 0 ? -1 : 1) *
  m.armOut` tilts it out (a model may set `armOut`, default 0.16; gingerbread
  0.55, spud 0.4). (2) Arms were built with `leg()`, so the hand was a SHOE
  poking forward; new `arm(col, hand, w, h, cuff)` has a hand centred on the
  wrist and an optional cuff. (3) Elbows tucked forward like a T-rex; now
  `-(0.12 + max(0, -pitch) * 0.7)`: a soft bend that grows as the arm swings
  forward. Arm swing x1.0 (was 0.8). The suite's rig test now checks every
  elbow sits farther out than its shoulder.

- **2026-12-04 - v0.99.51: PHASE 2 begins, the enemy design pass (Mark:
  "let's go to the next phase").** models3d.js: every snack gets a cheeky face
  (`eyes()` brows now slope to a V, flat mouths became `grin()`: turned-up
  corners + one fang; the bosses keep their toothy mouths). REAL LIMBS:
  `leg()` cuts every limb at the knee (`S.knee = {shin, L}`), the model build
  makes `m.shin` / `m.fore`, and `_snackDraw` bends knees on the forward swing
  and elbows forward (`_lower` hangs the lower half from the upper one's end);
  bodies lean into the walk. NEW CREATURES (same keys, so the 2D game and
  ENEMY_DEFS are untouched): `chipbit` = the GINGERBREAD MAN, `peeler` = the
  SPUD BUDDY, `frosting` = the BIG GUMMY WORM (`m.worm`: 9 segments in 5
  colours trailing in a travelling wave), `jelly` / `jellylet` = JELLY BEANS
  in 5 colours with a J (`BEAN(i, big)`, keys jelly1..4 / jellylet1..4; run3d
  `e.vr` / `e.mk`, the little beans keep their parent's colour), `slinger` =
  the PIZZA MAGE (hat, cheese beard, a wand held up, floats on a purple
  sparkle; no legs). A model may now have `leg: null` + `hips: []`. Suite
  116/116 (new: the rig + worm + mage, jelly colours, every snack grins).

- **2026-12-04 - v0.99.50: PHASE 1 from the playtest (Mark: "Hit phase 1").**
  Everything in build plan section 6, Phase 1, except boss face animation
  (needs face parts; moved to the Phase 2 enemy pass). See CLAUDE.md "PHASE 1
  FEEL" for where each piece lives. Fixes on the way: the comet beam now
  tracks its target through its 0.9 s charge (it fired where the snack WAS);
  the microwave beam rides with your hop; crates smash (splinters + a pop).
  Suite 113/113 (new 'feel' tests: muzzle flash + zap flicker, snack attack
  sounds, Kevin's target, comet tracking, the boss WARNING card + HP number,
  the king's defeat scene before the win + the arena wall). Test gotcha: new
  snacks join the lookup grid only on a full `R.update`, so weapon tests must
  step the game, not call a weapon alone.

- **2026-12-04 - playtest notes filed (no build change).** Mark + his brother
  played several runs. Everything relevant is sorted into the build plan,
  `docs/BUILD_PLAN_3D.md` section 6 (by phase, with DONE / BUG / NEW / CALL /
  ASK). Headline: far too easy (unkillable standing still at 12 min, level
  85). Calls recorded in DECISIONS (F11 the Underground paused, F12 a jungle
  island map wanted). Open ask: 5 + 5 slots instead of 6 + 6.

- **2026-12-04 - v0.99.49: the "NaN!" damage numbers fixed.** Mark: "what is
  NaN". A DOUBLE HIT (crit, from the Fortune Cookie / Golden Spatula items,
  since v0.99.2) passed hud.num the text '42!', which hud.num rounds as a
  number: NaN, shown as "NaN!". run3d `hit` now passes the number (the HUD adds
  the '!'). Found with a sweep (scratchpad nan_hunt.js / nan_fight.js: every
  menu, card, chest and a fight with every weapon, passive and item, scanning
  for NaN / undefined / Infinity). New test: a crit shows "42!". Suite 107/107.

- **2026-12-04 - v0.99.48: light pillars stand in the world; every power simply worded.**
  * Mark: "beams of light on chests are at weird angles", then "get rid of
    the beams of light over chests all together honestly": the gold-cost
    chests have NO light pillar now (run3d draw). The pillars over
    chests, shrines and the portal were Babylon SPRITES: upright on the screen,
    so under the wide tilted camera they leaned away from what they marked.
    fx3d `Glow.add` now sends the pillar cell to `G.beams` (a PC3.Inst of a
    1 x 1 quad, additive, unlit with emissive white, a pillar texture that
    fades to the top), each turned to face the camera around Y. Gotcha: an
    unlit StandardMaterial needs emissiveColor white or it draws black.
  * Mark: "powers should be simply worded". Rewrote every power line: 23
    weapons + their 4 level lines, the level 6-8 steps (tuning stepDesc), 26
    evolutions (shared evolutions.js), passives (snack overrides incl. soup /
    duplicator / luck / growth / greed), 21 items, 19 shop upgrades (shared
    data.js), shrine + card bonus boosts ("BONUS: Run 8% faster"), and the
    hero bonuses ("Hits 10% harder every 10 levels").
  * Suite 106/106 (new: no beam over chests; every power line is short and jargon-free; pillars are
    upright world beams; the old glow-shape test now checks the beam).

- **2026-12-04 - v0.99.47: the MAD SCIENTIST CONSOLE (menus, logo, sounds, the chest).**
  Mark: "pixelify ... the menus and intro ... a mad scientist science console
  ... more prominently called PORTION CONTROL ... sound effects for menus ...
  a pixel animation using that image of the chest ... opens and then the item
  ... rolling in midair ... super dopamine rush".
  * `src3d/ui3d.js` (PC3.UI): a 5 x 7 pixel font drawn into canvases (outline,
    extrude, a gradient face, whole-number scale; `UI.text` / `UI.title`), the
    PORTION CONTROL logo (glint masked by the lettering, bubbling beakers,
    sized to fit width AND height), console panels (`UI.panel`), sounds
    (`UI.sfx`, with fallbacks), hover blips (`UI.wire`, mouse only).
  * Every front-end page and every overlay (level-up, shrine, pause, ready,
    results) is a console panel with a pixel title; buttons are console keys
    (bevel, LED, press-down); tall pages scroll instead of being cut off. The
    boot screen, the loading card ("TELEPORTING..." + a fill bar) and the stage
    intro (hazard-striped band, pixel stage name, pixel GO!) match.
  * 13 new bank sounds (sfx3d.js): uiHover, uiClick, uiBack, uiOpen, uiToggle,
    uiBuy, uiDeny, chestShake, chestCharge, chestOpen, rollTick, reveal,
    revealBig (the big ones duck the music).
  * THE CHEST: drop-in + rattle, CHARGE (hard shake, light leaking from the lid
    seam), BURST (the lid, cut from pickup_chest_1, flies off; the open frames
    3/4 glitter; flash; rays; a coin fountain), the item RISES and ROLLS (it
    spins and flicks through what it could be, ~2 s of slowing ticks; tap to
    skip), the REVEAL (a bang, rings, rays + sparks + confetti in the rarity
    colour, the name slams in in pixel letters), then the cards + TAKE IT.
    run3d's chest results now carry name / rarName / col.
  * Suite 103/103 (new: the logo + panels + font, the console sounds, the chest
    stages from tap to TAKE IT, skipping the roll).

- **2026-12-04 - v0.99.46: THE UNDERGROUND rebuilt; every stage now follows MAP_DESIGN.**
  * Recipe in `src3d/stages3d.js` (MAP_DESIGN section 3b): brick walkways
    crossing in the junction chamber (the old well fountain); slime canals as
    rect ponds with gaps where the spine crosses, towpaths with lanterns,
    barge cargo, THE GREAT OUTFLOW pipe; the old subway (rails painted, trains
    as subcars, a platform pad with gantries); crystal caves (THE GIANT
    CRYSTAL); the mushroom grove (THE GIANT TOADSTOOL on a mossy mound); the
    pipe works (THE BIG VALVE); the drip grotto; the great cavern (arena);
    the lost depot (THE JUNK HEAP, a siding).
  * Kit: `rectClear` tests flatness on a grid over the lot (a long thin lot,
    like a train beside the platform step, was tested as a big circle).
  * CLEANUP: district3d.js went from 916 to ~150 lines: the v0.99.3-8
    builders (buildPark / buildSuburbs / buildLabs / buildUnder, their solids
    and painters), the noise terraces and cliffs, and their dead fallbacks in
    city3d (paint, the forest ridge / steel wall / cave wall borders) and
    map3d (park paths) are deleted. district3d is the stage frame + dispatch.
  * Suite 99/99 (the rules test runs on all four kit stages). Collision audit:
    nothing new (the stalagmite overhang flags dropped from 31 to 7).
  * ALL FOUR STAGES DONE (Mark: "Do it"). NEXT ideas: Big Frank's round
    shapes; reroll / skip / banish in 3D; weather (deferred).

- **2026-12-04 - v0.99.45: SUPER DUDE LABS rebuilt by the map design language.**
  * Recipe in `src3d/stages3d.js` (MAP_DESIGN section 3b): service roads in a
    # on the district borders, spines from the quad; the reactor on a DECK
    (`K.deck`: a frustum, sloped on every side), the goo works (rect goo
    channels with crossings, the vat, pipe bridges), the test tower with a
    jump pad, tank pads, warehouses with loading docks, greenhouses and the
    mutant tree, the loading yard (arena), the cooling towers. Machines get a
    rect as big as their model's footprint (no loot inside a tank).
  * Kit: service roads restyled (hazard edges, a seam, lane dashes).
  * Audit: 0 rule breaks, ~92% open; collision audit clean. Suite 98/98.

- **2026-12-04 - v0.99.44: SWEET SUBURBS rebuilt by the map design language.**
  * Recipe in `src3d/stages3d.js` (MAP_DESIGN section 3b): Sugar Street +
    Maple Avenue meet at the town green's ring road; house rows face every
    road (`houseRow` / `house` / `road` / `junctions` in PC3.StageKit, shared
    with the next stages); backyards with fences + pools; turning circles;
    the candy plaza; the school + field (arena); the frosting flood (drifts
    as hills, Frosting Mountain, the buried Frosting Row). Kit: `reserve()`
    keeps a square or pocket park open from houses; `rectClear()` for lots;
    'model' kind (any model, any size); 'frost' path style.
  * FIX: a house facing west could be drawn turned sideways against its
    solid (an exact float test, `face % PI === 0`, after an angle wrap).
    city3d now tests |sin(face)| < 0.5. New suite test compares every drawn
    house with its solid (fails with the old code: 6 bad).
  * Audit (3 layouts): 0 rule breaks, ~90% open, 1 fountain, ~50 trees.
    Collision audit clean. Suite 97/97, 2D 78/78, story bot clean.

- **2026-12-04 - v0.99.43: ADVENTURE PARK rebuilt by the map design language.**
  Mark: "Do it" (rebuild the other four stages to docs/MAP_DESIGN.md).
  * THE MAP KIT (`src3d/mapkit3d.js`): Main Street v2's pieces made shareable.
    `PC3.MapKit.make(id, recipe)` returns a map module with PC3.MainStreet's
    interface (section, SHRINES/PORTALS/ARENA, h, flat, build, solids,
    propsIn, padAt, paint ground+roofs, dealLoot, paintMap, layout). Ways are
    polylines with styles (paved, dirt, gravel, sand, road, service, brick,
    metal); heights are hills (round or oval slopes), decks (frustums) and
    pads (slabs); props get hosts through lampsAlong / benchesAlong / ring /
    cluster / spot / chestsIn; loot spots are re-checked after every prop.
  * `PC3.District.map()` is the module in play; district3d (sections,
    solids, terrain, install), city3d (paint steps, lamp yaw, flat shading),
    run3d (loot, pads, the field touch), map3d and main3d dispatch through it.
    The quarantine field and fog now go round every map-module stage.
  * ADVENTURE PARK recipe (`src3d/stages3d.js`): see MAP_DESIGN section 3b.
    Audit over 3 layouts: 0 rule breaks, ~97% open, 1 fountain, ~140 trees.
  * Suite 95/95 (new: the rules test for every kit stage; the field test now
    expects the field on the park too; boot checks the kit loaded).
  * `tools/collision_audit.js` was broken since v0.99.40 (flat pictures keep
    a list, not matrices): fixed; all five stages audit clean of new faults.
  * NEXT: Sweet Suburbs, Super Dude Labs, The Underground (one ship each),
    then delete the old builders (buildPark / buildSuburbs / buildLabs /
    buildUnder, the noise terraces) from district3d.js.

- **2026-12-04 - the decision record (no build change).** Mark: "review all
  our work thus far and record our successful decisions". New
  `docs/DECISIONS.md`: every confirmed 3D decision from v0.82.0 to v0.99.42
  by area (vision, look, heroes, maps, camera, movement, balance, bosses,
  sound, menus, performance, shipping) with Mark's words and the version,
  then what was tried and dropped, then the open questions. CLAUDE.md points
  to it. The 2D LOCKED DECISIONS below still hold for the classic game; L3
  and L5 are superseded for 3D. OPEN for Mark: rebuild the other four stages
  to MAP_DESIGN (they still have noise terraces and cliffs); Big Frank's
  round shapes; difficulty / platforms / price; the hidden heroes; reroll /
  skip / banish in 3D; weather.

- **2026-12-04 - v0.99.42: the stuck stick + half-speed levelling.**
  * STICK (Mark: "I go into a chest or level up, and all of a sudden the
    joystick is stuck in a certain direction"). Could not reproduce the exact
    phone quirk with CDP touch (4 scenarios incl. a browser pointercancel), so
    the stick is made impossible to leave stuck: (1) main3d: the moment play
    stops (cards, chest, pause, shrine, the MAP) `PC3.resetStick()` lets go of
    the stick + camera drag; (2) a thumb still down when play resumes
    RE-ANCHORS where it is (engine3d stickScan `I.reanchor`), so no old
    direction carries over; (3) pointerup / pointercancel are also caught on
    the WINDOW (a lift landing on a window over the canvas); (4) WATCHDOG: a
    touch event with no fingers on the glass always clears the stick.
  * LEVELLING (Mark: "I level up way too fast ... half as fast. Check how
    Vampire Survivors and Megabonk scale"). VS: 5 XP to L2, +10 a level to 20,
    +600 wall, +13 to 40, +2400 wall, +16 after (we already use it, walls x0.4
    for the short run); Megabonk (community, bonk.wiki): a smooth
    5 + 5.325 x L^1.065 (67 XP at L10), no walls. Our levels came fast because
    the 15:00 schedule plays in 7:00 with VS-scale gems. A gem-chasing bot
    (scratchpad lvl_sim.js) measured L9 / 27 / 48 / 81 at 1:00 / 3:00 / 5:00 /
    7:00; `ARCADE3D.XP_MULT` 1.0 -> 0.4 gives 6 / 15 / 27 / 44 (~55% of the
    pace all run; x0.5 only gave ~60-70% because fewer levels = fewer kills).
  * Suite: 94/94 (2 new touch tests: a level-up mid-move lets go + re-anchors;
    a lift anywhere / no fingers = no stick). Level-up tests feed XP / XP_MULT.
  * The playable page (claude.ai artifact 6qeCV5Bjz9KDm5vU8kLSNp) is updated
    with every ship now: publish the changed files from the built zip.

- **2026-12-04 - v0.99.41: VIEW CULLING (draw only what the camera sees).**
  Mark: "I don't mind loading speeds ... but frame rate and frame drop isn't
  acceptable. I wonder if we're also practicing ... it only renders what's in
  your field of view plus like 10%." We were only half doing it: the ground and
  buildings (one mesh per chunk) were culled by Babylon, but every thin-instance
  set (all props, snacks, pickups, shots) is one mesh flagged
  `alwaysSelectAsActiveMesh`, so EVERYTHING in the 5 x 5 live chunks was drawn,
  behind the camera too. Now `PC3.Cull` (models3d.js): the camera's frustum
  planes each frame; a copy is drawn only if its bounding sphere (model reach x
  its scale) grown by 12% of its distance touches the view. Per-frame sets
  (snacks, pots, gems, shots, effects) test in Inst.add (one frame old planes,
  the margin covers it); static sets (street props, the flat pictures) keep a
  master buffer and re-filter into a visible buffer (VM / VK) whenever the
  camera moves 0.35 units or turns. Blob shadows (Gfx.addShadow) and glow
  sprites (Glow.add) are culled too. `?cull=0` = off.
  Measured with 250 snacks on screen (cull off -> on): Main Street copies drawn
  1,446 -> 655, triangles 180k -> 114k, glow sprites 58 -> 21, software
  renderer 23 -> 33 fps; Park 1,257 -> 564 copies, 33 -> 40 fps; Labs 1,261 ->
  542, 33 -> 36 fps. Suite: 92/92 (new: a lamp ahead is drawn, one behind is
  not, turning round brings them back; a snack ahead drawn, one behind not).

- **2026-12-04 - v0.99.40: FLAT PROPS + flat ground (half the triangles).**
  Mark, on my top-10 cost list: "flatten what we can flatten ... I don't want a
  flat picture for the moving stuff ... What about buildings?"
  * `PC3.Imp` (models3d.js): the 9 round, still props (`PC3.FLAT`: tree, pine,
    bush, coil, reactor, tank, crystal, stalag, shroom) are rendered ONCE at
    load into a 256 px picture (an orthographic snapshot from the CLOSE camera's
    tilt, 0.42 rad, the real lit + grained material, transparent background,
    a RenderTargetTexture kept for 20 frames then frozen) and drawn as one
    upright quad per copy, turned to face the camera around Y (re-aimed only
    when the camera turns or the set changes). Same begin / add / end as
    PC3.Inst, so city3d's prop code did not change; `.mesh` is still the real
    model, so collision footprints (fitTo / propSolid) are exact. Tints work.
    `?flat=0` = the old 3D models.
  * GROUND: every chunk was a 32 x 32 grid (2,048 triangles) even when flat;
    flat chunks are now one quad (2 triangles), hilly ones switch to the grid
    (`setIndices`, city3d `_slot` / `_shapeGround`).
  * Buildings were already cheap (one merged walls mesh + one roofs mesh per
    chunk, about 10 triangles a building).
  * Measured on screen (props + ground + buildings), before -> after: Main
    Street 92k -> 51k, Adventure Park 103k -> 54k, Suburbs 108k -> 50k, Labs
    91k -> 56k, Underground 77k -> 47k. Snacks stay real 3D (Mark).
  * Also fixed: the quarantine field's text read mirrored on the south and west
    walls (each wall's readable side now faces in).
  * Suite: 91/91 (new: a boot check that every 3D script loaded, so a broken
    Main Street can never silently fall back to the old map; flat props +
    flat ground + footprints). The intro-skip test now waits for its frame.

- **2026-12-04 - v0.99.39: FIX a pot pile-up (a slowdown that grew all run).**
  Found while measuring props for Mark's "what is our most complicated prop"
  question: 'pot' was in models3d's STATIC list (sets refilled only when the
  street changes), but run3d draws the pots EVERY frame, so every frame ADDED
  another copy of every nearby pot: 5,049 copies after a few seconds on Main
  Street, 9,558 three seconds later, 12,000+ on Adventure Park (it was there
  since the pots arrived in v0.89.0, every stage). Over a 7:00 run that is
  hundreds of thousands of invisible pots for the GPU. Pot removed from STATIC
  (it is the only per-frame model there); a suite test now checks the pot
  count stays at the pots near you (89/89).

- **2026-12-04 - v0.99.38: only fog beyond the quarantine field.** Mark: "The
  space beyond the snack containment field could also be just nothing, like
  faded, fogged, so we don't have to waste resources." Border chunks on Main
  Street now hold no buildings (no walls, roofs or roof grading): just the
  invisible `barrier` stop, painted the fog colour with a soft fade out from
  the field's edge. The suite's field test now also checks nothing is built
  there (88/88).

- **2026-12-04 - v0.99.37: MAIN STREET REBUILT by a map design language.**
  Mark reviewed my audit of the old map ("constant reuse of the same
  structure ... water fountains everywhere ... no reason why it's raised ...
  everything is very cluttered ... the construction ramps work weird") and
  asked for a structural, architectural and design LANGUAGE, Megabonk
  research, and a rebuilt map.
  * `docs/MAP_DESIGN.md` (LAW for every 3D map): what is known of Megabonk's
    method and WHY (recipe + re-dealt detail, open kiting space, readable
    plateaus, landmarks, loot that pulls you round, natural edges); our rules:
    structure S1-S6, open space O1-O4, elevation E1-E5 (every height is a
    thing, slopes not cliffs, ramps only from the foot), placement P1-P10
    (every prop has a host), blending B1-B3, the boundary X1; the ship
    checklist.
  * `src3d/mainstreet3d.js` (PC3.MainStreet): 3 x 3 districts. NORTH: Old
    Town (low, pocket squares, car parks), Downtown (tallest, MAIN STREET as a
    planted avenue), the Construction Site. MIDDLE: the Market Quarter (shops,
    MARKET STREET), MARKET SQUARE (the town fountain on Main Street's axis,
    benches facing it, market stalls, a tree ring, a compass rose; streets
    turn into brick pedestrian streets with bollards where they reach it), the
    Cleared Lot (one huge pad = the king's arena). SOUTH: the park woods (paths
    from the hedge gates to a pond loop, natural tree clusters), the lawn with
    a real HILL (slopes, a challenge shrine on top) and the promenade, the
    SKATE PARK (bowl, funbox, spine, ledges, rails, floodlights). The site:
    fence with gates, the TOWER CRANE, clear concrete pads, girders, two
    girder frames, containers, a rubble patch, cones, floodlights. Construction
    is 2 of 9 districts (was 3 of 9 rows); 3 city districts blend into the
    square. Fixed recipe (districts, spine, landmarks, shrines, portals),
    re-dealt detail every run.
  * THE QUARANTINE FIELD: the skyscraper border is gone. A see-through cyan
    hologram wall (hex grid, scrolling QUARANTINE ZONE / PLEASE STAY INSIDE /
    SNACK CONTAINMENT FIELD / STAY SAFE, STAY INSIDE, warning signs, posts),
    with the old city grid continuing behind it (border chunks = buildings +
    an invisible `barrier` solid). Touching it ripples and reminds you.
  * Ramps (Mark: walking into one from the side lifted you onto it): a ramp
    only carries you from its foot; from the side it is a wall up to head
    height and a roof above (run3d floorAt + resolveAt). The scaffold ramps
    are gone from Main Street anyway.
  * Plumbing: world.js's building painter is now `PC.paintBuildingD1`
    (the 2D city is pixel-identical, hash-checked); Main Street paints in
    daylight (no grade / texturize pass) with rooftops graded per building in
    a second bake step (max step ~4.4 ms at HD); new models (girder, frame,
    crane, rubble, cone, barrier, flood, stall, container, ledge, rail,
    bollard, sitefence, holoPost); D.SHRINES / PORTALS / ARENA per stage
    (exact x, y on Main Street); minimap via `MainStreet.paintMap`; flat ground
    shades to exactly 1 on Main Street.
  * Measured (3 layouts, before -> after): fountains 67 -> 1, trees 320 ->
    ~80, lamps 221 -> ~140 (all hosted), hydrants 79 -> ~15, floating props
    dozens -> 0, loot inside props 10-20 a run -> 0, open ground ~94%.
  * Suite: 88/88 (3 new 'map' tests: the rules, the quarantine field, the
    ramp rule).

- **2026-12-03 - v0.99.36: BOSS MOVE SETS.** Mark: "Next" (weather skipped for
  now). All five bosses ran Big Frank's four moves; each now has its own set
  (`PC3.BOSS_MOVES`, run by `bossDo`; same telegraph language: red lanes /
  circles on the ground, a glow, a toast, a growl; FURIOUS at half health
  makes every move bigger):
  * BIG FRANK: stomp, charge, mustard spray, helpers (unchanged).
  * THE BROCCOLISK: ROOT SPIKES (3 red lanes toward you, 5 when furious,
    erupting outward one after another as green spikes: hop or step aside),
    LEAF STORM (a turning spiral of green shots, 3 arms / 4), charge, helpers.
  * LAYER CAKE COLOSSUS: TRIPLE STOMP (3 hops creeping toward you, a ring each,
    about one player hop apart), CANDLE BARRAGE (3-4 waves of marked landing
    spots around you), SPRINKLE STORM (pink spiral), helpers.
  * VENDING BEHEMOTH: CAN CANNON (3-4 volleys of 5-7 fast cans in a fan aimed
    at you, a `cannon` sound), PINBALL CHARGE (bounces off walls back at you
    twice, then dizzy), SODA SPIRAL (cyan), helpers.
  * THE GLOOP KING: BELLY FLOP (a big arc onto a red circle where you stood:
    a ring, 20 damage inside, 6 green goo puddles), GOO RAIN (8-11 lasting goo
    puddles), GOO SPIRAL (purple), helpers.
  * Plumbing: boss shots ride `eshots` (`bossShot`, a new white `bshot` model
    tinted per boss, a `bshot` sound); shock rings are a LIST (`addShock`,
    `clearShocks`) so the triple stomp can chain; decal tints reset in
    `freeDecal`. The arrival toast now reads WATCH THE GROUND: RED MEANS MOVE!
  * Suite: 85/85 (5 new: every move of every boss plays out, does its thing
    and hands back to the chase).

- **2026-12-03 - v0.99.35: the drop-in, with more pizazz.** Mark: "Yes more like
  a Megabonk intro, a little more pizazz." Now ~3.4 s (any key / tap skips):
  * CINEMA BARS slide in (top + bottom 11vh) and out at GO.
  * The camera starts 26 units out, near straight down, and SPINS 240 deg on
    the way down (ease in-out) to behind the spawn.
  * The stage card: a gold-edged band wipes in, a cyan STAGE chip, the name
    SLAMS in from 3.2x with a shake and a glow, tier STARS, the sub + goal pop
    in; a new `slam` sound (thump, drive, brass hit). The card leaves at 1.75 s
    so the drop is clear.
  * The beam flares (white flash) before the drop; the hero falls from 24
    units as a METEOR (stretched, a long two-colour trail, a white streak, a
    sonic-boom ring halfway), the camera FOV tightening as he comes in.
  * IMPACT: 0.32 s of SLOW MOTION (Run.slowT scales dt), a white flash, a FOV
    PUNCH that rings back, two ground SHOCKWAVE ring decals racing out, a dust
    ring, stars, debris crumbs, a bigger shake, the landing squash.
  * The HERO CARD slides in bottom left (portrait, name, role in the hero's
    colour); GO! bursts out of spinning speed lines.
  * Capture trick for videos: tools in the scratchpad drive the game clock by
    hand and pin page timers + CSS animations to it (document.getAnimations).
  * Suite: 80/80 (new: bars, hero card, slow motion, FOV restored).

- **2026-12-03 - v0.99.34: the DROP-IN stage intro.** Mark: "when a round
  starts, just like in Megabonk the player teleports onto the map... a stage
  intro sequence, simple but cool start to the match." (Not a story cinematic.)
  * run3d.js: new run state 'intro' (`startIntro(next)`, `introStep`,
    `introLand`, `endIntro`, `drawIntro`, timings in `PC3.INTRO`), ~2.6 s:
    the camera starts 17 units out, high and turned 130 deg, and swoops round
    behind the spawn (cubic ease); a beam of light in the hero's colour locks
    onto the spawn with a target ring and sparks spiralling down; at 1.5 s the
    hero drops from 13 units along it (stretched, light trail); IMPACT at 2.05 s
    (shockwave rings, dust ring, sparks, shake, landing squash, the camera eases
    into the player's own); GO! at 2.35 s; play at 2.6 s with 1.2 s of
    iframes. He lands facing the camera and turns up the street at GO.
  * Any key or tap skips (first to the landing, then to play). The clock,
    spawns and controls wait for GO; the city music starts on the landing.
  * Plays at the start of a run (main3d go(), replacing the old banner; front3d
    `teleportIn` is now a no-op) AND after every portal into the next stage
    (STAGE 2 / 3 card; the old 'STAGE n' banner is gone).
  * hud3d `intro` / `introGo` / `introDone`: a slanted title band (STAGE n,
    the stage name spacing in, tier, goal, TAP TO SKIP), a GO! pop, and the
    gameplay HUD hidden until GO (`#hud.intro`, CSS in play3d.html).
  * sfx3d: three new sounds, `beam` (lock-on hum + falling whistle), `impact`
    and `go` (a brass stab).
  * BUG FIX found on the way (fx3d.js `Glow.add`): since v0.95.0 the line that
    sets a glow's HEIGHT and CELL sat inside a comment, so every glow drew as
    a 1-unit dot. Light pillars (chest beacons, the portal, the beam), rings
    and stars draw as designed again, everywhere in the game.
  * Suite: 79/79 (4 intro tests: the sequence, skipping, the next-stage
    drop-in, glow shapes).

- **2026-12-03 - v0.99.33: ALL SOUND EFFECTS REDONE.** Mark: "I'm not a big fan
  of the sound effects... make them a little more cool, a little less basic"
  (weather events skipped for now). New `src3d/sfx3d.js`: 64 designed sounds
  (snack pop + hit, pickups, level-up, chest, evolve, revive, fanfare, stage,
  shrine, movement, pads, portal, pots, danger cues, boss roar / hit / death,
  and a voice for every weapon), each LAYERED (transient click, body, sub
  thump, FM bells / metal, drive, echo) and rendered ONCE at load, each in its
  own short OfflineAudioContext (~1.2 s for the whole bank; one shared
  timeline took ~7 s), busiest sounds first. Playback: buffer + small pitch
  jitter, 2-4 variants for frequent sounds, stereo pan by position, a shared
  convolver room on big sounds, a limiter before the sfx bus, music ducks on
  big moments, voice cap (droppable sounds give way at 14). Installed by
  main3d (`PC3.installSfx`) over PC.audio's SFX + PC3.sfx on the 3D page ONLY;
  until a sound is rendered the old one plays. `PC3.SFX.board()` (dev) = the
  whole bank as one WAV (Mark got it as soundboard_v0.99.33.mp3). New suite
  test: 75/75. PixelLab balance after: 4740 of 10000 generations left
  (Tier 3), $0.07 credit.

- **2026-12-03 - v0.99.32: PIXEL GRAIN on every low-poly model (snacks, bosses,
  props, pickups).** Mark: "Next" (snack + boss texturing, Megabonk's mix:
  low-poly shapes with pixels you can see). models3d.js: every Soup face now
  gets UVs, box-projected along its main axis at `PC3.TEX.den` = 16 texels per
  unit (2 world px a texel); bosses build at 16 x their draw scale (`BOSS_SC`)
  so their pixels match the crowd's. The shared lit material multiplies in
  `PC3.pixelGrain`, a 64 px tiling grain made in code (soft noise, 2x2 dabs,
  bright and dark specks, mean = `TEX.base` 0.9; vertex colours lifted by
  1 / 0.9 so flat colours are unchanged). Tiny parts (< 0.13 world units) and
  near-black parts (eyes, mouths, tyres) map to one flat texel and stay clean.
  Mag nearest, mipmapped far away (settles to the flat colour, no shimmer).
  Glow + gem materials are untouched. `?grain=0` shows the old flat look.
  New suite test: 74/74.

- **2026-12-03 - v0.99.31: HD hero-select portraits for Kevin and Carlos.** Mark:
  "Go" (next on my list). `tools/art/pl3d/portrait3d.py` cuts head + chest from
  each hero's HD front idle frame onto a night-sky panel with a stepped glow in
  the hero's colour (Danny cyan, Kevin orange, Carlos purple), 64 -> 128 px;
  Danny's was regenerated by the same tool (looks the same). front3d.js
  `ART3D_OVER` now points all three picker portraits at assets/art3d. New suite
  test checks the picker uses and loads them: 73/73.

- **2026-12-03 - v0.99.30: a SHOP in the 3D menu.** Mark: "Go" (next on my list:
  gold had no use between runs since the 2D game was shelved). front3d.js
  `F.shop`: the Snack PowerUps (same prices, fee formula and save as the 2D
  shop, SnackProfile.buyPowerup / refundAll), minus DO-OVER / NO THANKS /
  NEVER AGAIN (the 3D level-up has no reroll / skip / banish yet); gold in the
  menu footer; the results card points to the SHOP. BUG FOUND by the new shop
  test: upgrades were read once at PAGE LOAD (Run constructor), so anything
  bought in the shop did not count until a reload - main3d go() now re-reads
  them (`_setupStats`) as each run starts. Suite: 72/72 (3 shop tests).

- **2026-12-03 - v0.99.29: a test suite for THE game (Main Street 3D).** Mark:
  "Next" (my recommendation: the 2D suites only cover the shelved 2D game).
  `tests/snack3d_acceptance.js`, 69 checks in ~20 s, gameplay stepped directly
  (R.update) on a clean street (map chests / crates / pots / shrines switched
  off in the test run). Proven useful: against v0.99.23 it fails exactly the
  two bugs fixed since (hop stall, joystick drop). Stable over repeated runs.
  CLAUDE.md now requires it before every ship (69/69).

- **2026-12-03 - v0.99.28: walk animation 25% slower.** Mark: "Slow the walking
  animation more, 25%". `PC3.WALK_RATE = 0.75` (gfx3d.js) beside RUN_RATE 0.7.

- **2026-12-02 - v0.99.27: no shadow under the hero.** Mark: "Get rid of the
  main character shadow". run3d draw(): the hero's addShadow call removed
  (snacks, pickups, bosses keep theirs).

- **2026-12-02 - v0.99.26: slower run animation.** Mark: "Let's slow running
  animations". `PC3.RUN_RATE = 0.7` (gfx3d.js): the run cycle plays at 70% of
  the stride-matched rate (~22 frames/s at sprint instead of ~32; the feet
  glide a little). Walk unchanged (1.0). One number to tune.

- **2026-12-02 - v0.99.25: the joystick no longer drops mid-hop (touch).** Mark:
  "Its still happening. Running into jumping sometimes removes the joystick and
  it gets stuck mid air". When the browser CANCELS the stick's pointer (iPhone
  Safari reads a quick double-tap on HOP as double-tap zoom and cancels every
  finger, ignoring user-scalable=no), the game took it as a lift: no stick, the
  hero froze in the air. Not reproducible in Chromium with correct touch input;
  forcing the cancel reproduced it exactly. Fixes: `touch-action: none` on the
  HUD; touchstart/move/end preventDefault on HOP / SLIDE / CAM / pause and the
  canvas (no browser gestures; these act on pointerdown); SAFETY NET in
  engine3d: a cancelled stick is remembered and re-attaches to the thumb on the
  very next touch event of any finger (every touch event lists all touches).
  Test: touchtest.js (session scratchpad) with a forced pointercancel.

- **2026-12-02 - v0.99.24: hops no longer stall in front of low props.** Mark:
  "jumping and running sometimes stops the running movement mid air". Since
  v0.99.9 benches / bins / hydrants / planters / bushes / fences are solid with
  a height; resolveAt only lets you pass once your CURRENT height clears the
  top, so a hop started just in front of one froze your forward motion for a
  few frames (test: x 183, 183, 183 at a bin). Now while RISING the blocking
  height is the hop's PEAK (`reachY = alt + vy^2 / 2g`), the same for the cliff
  check; rising into a low prop carries you over its top instead of landing
  you on it mid-rise; you only land while falling. Walls + lamp posts (taller
  than any hop) still block (tested).

- **2026-12-02 - v0.99.23: the hero animation STUTTER (foot skating) fixed.** Mark:
  "No the animation is stuttering with the figure". Frame logs were clean (no
  facing flicker, no skipped frames); a recorded video showed the real fault:
  walk/run cycles played at a fixed ~13 frames/s while the hero covers 5.05
  units/s (sprint 7.07) - the art's strides need 24-30 frames/s - so the feet
  SKATED and the pose seemed to hitch. pack3d.py now writes `cyc` per walk/run
  (cycle length / cell height, from the side-view feet spread); run3d tracks
  the ground speed actually covered (`gSpd`, smoothed); gfx3d plays
  frames/s = 6 * speed / (cyc * sprite height). Feet now stay planted.
  Still open: Kevin's max-stride walk bobs 5-6 px a frame (head line); if it
  reads jumpy, regenerate it with a lower leg_extension.

- **2026-12-02 - v0.99.22: walking + running STUTTER fixes.** Mark: "a stutter
  when walking and running sometimes".
  * RUNNING: at 0 stamina the sprint flicked on/off every few frames (speed
    1.0 <-> 1.4x, walk <-> run frames): 99 flips in a 12 s test. Now a WINDED
    latch (no sprint until stamina is back to 40%; the stamina bar turns orange)
    and the speed eases between walk and sprint (run3d `sprintK`). 6 flips.
  * WALKING: a ground bake is now STEPS (city3d `_bakeSteps`: paint / daylight
    grade / surface texture / upload / terrain + buildings), ONE step a frame,
    one chunk in flight (dropped if you walk away); the first frame of a run
    still bakes the near 3x3 at once. Frames over 16 ms of game work in the
    test: 15 -> 1; worst 29.5 -> 16.1 ms.

- **2026-12-02 - v0.99.21: LAG + LOADING FIXES.** Mark: "a pretty serious lag
  and loading issue". Profiled (tools in the session scratchpad; numbers from
  software rendering, real GPUs do better):
  * The STUTTER was the HD ground bake: 45-62 ms a chunk (dayGrade 22 ms +
    texturize 12 ms over 4x the pixels), up to TWO a frame = 100+ ms freezes
    when walking into new blocks. Now: both passes work on whole pixels
    (Uint32) with run reuse, share ONE getImageData/putImageData, and paint on a
    CPU-side `willReadFrequently` scratch canvas blitted to the texture.
    PIXEL-IDENTICAL (hash-checked). One bake a frame; the first call bakes only
    the near 3x3. Bake ~27 ms median, worst frame ~45 ms (was 112); the menu
    shows in ~2 s (was 4.3).
  * Carlos's sheet was 864x4256 (> the 4096 texture limit of many GPUs). pack3d
    lays big sheets out 12 cells wide (the sprite manager wraps cell indexes),
    all heroes now <= 1728x2128.
  * MEDIUM bakes 1x ground textures (53 MB, not 128 MB).
  * AUTO RESOLUTION (engine3d PC3.autoRes, wall clock): < 40 fps for 3 s steps
    the render size down 100/85/70/55%; 20 s of 58+ fps steps back up. Not in
    RETRO; `?autores=0` turns it off (use it for 1080 screenshots in tests).

- **2026-12-02 - v0.99.20: SLIDE animations + Kevin's wide walk really in.** Mark:
  "What about slide animations?" PixelLab `running-slide` (skeleton-v3, 8
  directions) for Danny, Kevin, Carlos (zip key `running_slide`; ~70 gens):
  drop, low slide, get up. Atlas rows 24-31 (`anims.slide`); gfx3d place()
  shows it while slideT > 0 by slide progress (drop, slide, slide, rise).
  FIX: v0.99.19 shipped Kevin WITHOUT his max-stride walk (one direction had
  failed, and the packer only took complete unsuffixed groups) - the missing
  direction was regenerated and pack3d.py now takes the unsuffixed group by
  elimination (ours when our id suffix is absent), falling back per direction.
  ALWAYS check each group has 8 directions after a batch.

- **2026-12-02 - v0.99.19: WALK / RUN / JUMP animations, CLOSE camera, heroes +10%.**
  Mark: "the close camera is probably the best default... characters another
  10% bigger... animations for when they jump... Kevin's walking is kind of
  funky... a little more spread out... walking and then full running
  animations for all of them."
  * PixelLab (skeleton-v3, 8 directions each): `running-6-frames` + `jumping-1`
    for Danny, Kevin, Carlos; Kevin's walk REDONE with the motion sliders
    stride 1.5 / leg_extension 0.8 / posture 0.6 (`walk2`). hero_hd.py
    `anim <hero> <purpose> <template> <dirs|all> [sliders]` saves each
    animation's GROUP ID; never request a direction a group already has (409).
    Some direction jobs fail quietly: check every group has 8 directions.
    ~170 generations; 4,8xx left.
  * pack3d.py `<hero>=hd` now packs 24 rows: walk 0-7, run 8-15, jump 16-23
    (manifest `anims`), groups matched by id (zip key suffix = group id[:8]);
    jump frames = template frames [2,4,5,5,6,7], feet on the walk's ground line.
  * gfx3d place(..., st): in the air the JUMP row by vertical speed (crouch,
    rise, apex, fall), sprinting = RUN cycle, else WALK. Sprites x1.1 over the
    3D-model height. Camera default = CLOSE (5.05 / 0.45); a saved NORMAL
    camera moves to CLOSE once (`v: 3`); RESET CAMERA = CLOSE.

- **2026-12-02 - v0.99.18: DANNY IS THE NEW HD SPRITE, everywhere.** Mark: "use
  this new Super Dude Danny artwork, not the old stuff, not the 3D model."
  heromodel3d.js heroLook() = 'pixel' unless `?hero3d=1` (testing only); the
  Tripo model is no longer even loaded (main3d.js); SETTINGS lost DANNY LOOK;
  an old saved '3d' choice is ignored. Hero select uses a NEW portrait cut from
  the HD sprite (`assets/art3d/portrait_danny.png`, front3d.js heroArt();
  the 2D `assets/art/portrait_danny.png` is untouched for the shelved 2D game).

- **2026-12-02 - v0.99.17: THE GAME IS MAIN STREET 3D (story set aside).** Mark:
  "let's get rid of the story for now. Let the game just be the Main Street
  game." index.html (the itch entry) now goes straight to play3d.html; the old
  2D title (Story + Snack Attack) opens only with `?classic=1`, which the two
  regression suites now use (tests/snack_acceptance.js, tools/story_bot.js).
  3D: no BACK TO TITLE anywhere (main menu, pause = MAIN MENU, results), and
  the results card no longer points to the Snack Attack shop. Nothing 2D was
  deleted. Open: run gold still banks to the Snack Attack wallet, whose shop
  is now out of reach (a 3D shop would give it a use again).

- **2026-12-02 - v0.99.16: the crew is DANNY, KEVIN and CARLOS for now.** Mark:
  "Let's only stick to Danny, Kevin, and Carlos right now." front3d.js
  ALL_HEROES keeps all six; Victoria, Josh and Nayah carry `hidden: true` and
  leave the picker (their HD art / old art stays). A saved pick of a hidden
  hero starts as Danny (main3d.js, PC3.HERO_IDS). Nayah's HD work is paused.
  Open: the select-screen PORTRAITS (assets/art/portrait_*.png) still show the
  old designs, not Mark's concepts.

- **2026-12-02 - v0.99.15: heroes sized to Danny's 3D model + camera 10% closer.**
  Mark: "they're a little small... the size of the previous Danny, and zoom
  in... 10%". Sprites were drawn HERO_H tall INCLUDING empty cell space, so
  bodies showed 1.26-1.42 units vs the 3D Danny's 1.48. pack3d.py now writes
  `fig` (the share of the cell the body fills, tallest south frame) into the
  manifest; gfx3d heroBill sizes each sprite to HERO_H * 1.02 / fig. Camera
  presets + default distance x0.9 (NORMAL 7.75, CLOSE 5.05, FAR 10.8, HIGH
  9.9); a camera saved before (no `v: 2`) gets the same 10% once.

- **2026-12-02 - v0.99.14: HD DANNY from MARK'S CONCEPT (pick #2) - CANON LOOK.**
  Mark: "Here's Super Dude Danny again to stick with the styles"
  (`concepts/danny_concept.png`). Canon Danny = RED BACKWARDS CAP, spiky brown
  hair, black rectangular glasses, stubble, WHITE lab coat, black tee with an
  atom, red + blue pens in the pocket, cuffed blue jeans, black/white
  high-tops, no ray gun. (The COMPENDIUM palette note about his white coat
  stands; the navy-cap pixel Danny is retired - its PixelLab state is kept as
  `danny_v1` in state_hd2.json.) skeleton-v3 walk, all 8 directions first
  try. 80x121 cells. NEXT: Nayah (asked Mark for a concept).

- **2026-12-02 - v0.99.13: HD CARLOS from MARK'S NEW CONCEPT (pick #2).** Mark
  replaced Carlos's look (`concepts/carlos_concept.png`: denim jacket over a
  yellow hoodie, carabiners + purple flashlight, camera, bedroll pack,
  telescope, grey-mauve cargo pants, tan boots). Gear-heavy heroes go straight
  to `hero_hd.py walk3 <hero>` (skeleton-v3 walk, all 8 directions, ~22 gens):
  every direction held on the first try (cheaper than template + fixes).
  96x130 cells. NEXT: Nayah (ask Mark for a concept first). Account note: the
  PixelLab balance fell ~420 gens between two of my checks with only ~18 of
  mine logged - told Mark; may be other use of his account.

- **2026-12-01 - v0.99.12: HD KEVIN from MARK'S CONCEPT (pick #2).** Mark sent a
  new look for Kevin (`tools/art/pl3d/concepts/kevin_concept.png`: wavy brown
  hair, black tee with a winged star, olive harness + pouches, cargo pants with
  knee pads, fingerless gloves). hero_hd.py CONCEPT mode: the concept is keyed,
  fit into the 128 canvas (Pro Flash rejects a style image bigger than the
  canvas) and leads instead of the old sprite. Template walk drifted (white
  boots, stiff legs, a brown flap) -> front/back/left/right redone with
  skeleton-v3 (14 gens). pack3d.py now picks, per direction, the walk group
  with the FEWEST directions (= the fix group; PixelLab's naming of the
  groups is not stable). 98x127 cells. Carlos's three fronts wait on a pick.

- **2026-12-01 - v0.99.11: HD JOSH (Mark picked #2).** Template walk held up;
  only his front walk was redone with skeleton-v3 (the hip rope popped). 72x106
  cells. PixelLab character fe169577-... KEVIN: my first fronts used my own
  wrong "dark brown skin" note (his sprite + portrait are LIGHT TAN: measured
  217,163,125); rejected before Mark saw them, redone from the art - his
  three fronts wait on Mark's pick. hero_hd.py now saves only its own hero's
  state (parallel runs used to overwrite each other). Rule: CHECK COLOURS
  AGAINST THE ORIGINAL PIXELS, never trust an old description.

- **2026-12-01 - v0.99.10: HD HEROES begin (Danny + Victoria), option D.**
  Mark: "D is great. Do the next character", picked Victoria #2.
  `tools/art/pl3d/hero_hd.py`: `fronts <hero>` (3 Pro Flash candidates, the
  ORIGINAL front frame at 2x as the style image, a plain list of what the
  sprite shows, NO NAMES; ~18 gens) -> Mark picks -> `turn <hero> <n>`
  (/create-character-pro-flash, ~2 gens) -> `walk <hero>` (template walk, 8
  dirs). Template walk can drift: Danny's front lost his cap + gun and his
  side views got WHITE jeans; Victoria's back view flickered her ponytail.
  Fix = redo those directions with `mode: 'skeleton-v3'` (keeps colours,
  ~3.5 gens a direction); the packer prefers that group (listed first).
  `pack3d.py <hero>=hd` packs zips/pc3dhd_<hero>.zip (true-south, no cap).
  Danny 102x106 cells (was 42x51), Victoria 52x98 (was 30x50); same in-game
  height. PixelLab characters: Danny e569c256-..., Victoria 2b9a0323-...
  NEXT: Josh's three fronts are made, waiting on Mark's pick; then Kevin,
  Carlos, Nayah. Then snacks/bosses texturing.

- **2026-12-01 - HD hero sprites: one SUPER DUDE DANNY per option (Mark: "Create a
  super dude Danny of each option").** `tools/art/pl3d/danny_options.py`
  (sheet sent to Mark; nothing in the game changed). Findings:
  A original 30x45. B v3 rotate (`/generate-8-rotations-v3` of the original
  front frame): faithful in all 8 directions but no bigger (~2 gens). C Pro
  create_from_concept (portrait + 9x front on a 1024 board, original sprite as
  style): 69x105 and faithful from the FRONT, but it INVENTED A BACKPACK in
  every other direction (~24 gens). D Pro Flash: the words "Super Dude Danny"
  in the prompt made a caped superhero (rejected); the retry with NO NAME, a
  plain list of what is visible, the original front frame at 2x as the style
  image (usage: "This IS the character...") gave 3 faithful fronts at 57x90,
  then `/create-character-pro-flash` (source_image_id) turned the chosen one
  into 8 faithful directions (6 gens a front, 2 for the turn). E: the Tripo
  3D Danny (note: RED cap + PINK coat, vs the pixel Danny's NAVY cap + WHITE
  coat). Waiting on Mark's pick. Never put a character's NAME in a PixelLab
  prompt; describe only what the reference shows.

- **2026-12-01 - HD hero sprites: first attempt REJECTED, nothing shipped.**
  Mark: "Go for the sprites", then "Kevin looks ridiculous and they're not at
  all the same as the original". `tools/art/pl3d/pl3d_hd.py` used PixelLab
  /resize on the tiny 3D front frames with descriptive prompts; the model
  re-invented each hero (~35 generations, scratch only). Options laid out for
  Mark (waiting on his pick): A keep originals, B v3 rotate (no gain in
  size), C Pro create-from-concept (needs his concept art), D Pro Flash from
  a front image HE APPROVES first (recommended, with a candidate sheet), E 3D
  models like Danny. Lesson: never let a text prompt lead on an existing
  character; the original art must lead, and Mark approves before batches.

- **2026-12-01 - v0.99.9: HD PASS (1080p, HD textures + meshes, solid collision).**
  Mark: "I want the game to play at 1080... an asset pass... every asset,
  every house, every environmental thing... solid mesh, solid collision,
  solid graphical resolution".
  * RESOLUTION: the 3D game rendered 540 px tall on purpose (the old low-fi
    call) and CSS-stretched it. `engine3d.js` fit() now renders at the
    screen's real pixels up to 1080 tall, with MSAA; SETTINGS > GRAPHICS:
    HD 1080 (default) / MEDIUM 720 / RETRO 540 (`PC3.quality()`,
    `pc3d.quality`, `?q=`). Crisp-pixel CSS scaling only in RETRO.
  * UI SCALE: the HUD, menus and MAP were laid out in phone px; `--uiz`
    (CSS zoom, `PC3.uiZ` = screen / ~520x600, min 1) grows them on big
    screens. Damage numbers, the off-screen arrow, the joystick and the map
    divide by it. Phones stay at 1.
  * TEXTURES: ground chunks bake at 2x (1024 px; `City.ts`, painters draw in
    world px through a 2x transform; dayGrade + texturize work at full
    size), the building wall atlas at 4x (256x1024) with HD detail (thin
    mortar, window mullions, frame shadows, door panels), mipmaps on;
    effect discs (rings, puddles, warnings) and glow sprites at 4x, smooth.
    Minimap + MAP canvases doubled.
  * MESHES: `models3d.js` Soup spheres 20 -> 80 facets, round cylinders and
    rings ~1.5x sides (tiny bits + 6-sided crystals as built). RETRO keeps
    the old counts.
  * COLLISION: `tools/collision_audit.js` (new) checks every placed model's
    footprint against its collision on all 5 stages. Fixes: every standing
    prop (lamps, hydrants, bins, benches, planters, street trees, fountains,
    bushes, lanterns, fences, pipe-bridge posts) now gets a solid fitted to
    its mesh when its chunk bakes (`propSolid`, kind 'prop', hidden from the
    painters via `District._painting`); every drawn kind solid (trees, rocks,
    pillars, candy, machines, cave things, play sets) is refit to its mesh
    (`fitTo`); solids are as tall as their model (low things can be hopped
    onto). Trees + mushrooms + stalagmites collide at the trunk (walk under
    canopies). Labs tanks / reactors / coils and Underground stalagmites drawn
    bigger to fill their spots. Audit: 0 ghosts, 0 invisible walls.
  * Not done (next): the five pixel-art heroes are still pixel sprites
    (crisp but low-res at 1080); boss + snack TEXTURES; texturize grain is
    still 2 world px.

- **2026-12-01 - v0.99.8: THE UNDERGROUND, the fifth (last) 3D stage.**
  Mark: "Go for it". All five stages are now playable in 3D.
  * `district3d.js` stage 'under': THE JUNCTION (centre, gentle), SLIME
    CANALS (north: slime pools + big sewer pipes), CRYSTAL CAVES (south:
    glowing crystal clusters, the highest terraces), MUSHROOM GROVE (west:
    giant red / blue / gold mushrooms, moss), THE OLD SUBWAY (east: two
    rail lines with parked subway cars). `buildUnder`: brick walkways (a
    ring + four diagonal spokes), slime pools, subway cars (PARK.houses,
    car: true, locked flat); `underSolids` kinds: subcar / cave (crystal,
    stalag, shroom, sewerpipe) / water / hedge (the border); `paintUnder`:
    cobbled cave floor, moss + spores, crystal glints, rails, drain grates,
    mine LANTERN props.
  * Models: crystal (gem material, tinted), stalag, shroom, subcar,
    sewerpipe, lantern + lanternGlow, cavewall (the border, with stalagmites
    + crystals along it), boulder (roller); snacks BLOB, DRIP, EGGY, MOLDY,
    HEAP (2D ENEMY_DEFS numbers); boss THE GLOOP KING (KING GLOOP), miniboss
    HEAP CRUSHER, "BLOB HELPERS!"; role variants GOO BAT (flyer), PUFF
    MUSHROOM (shooter), SLIMEBALL (splitter into slimelets), BOULDERS.
  * A stage can set its own SKY / fog (`STAGE_DEF.sky`, applied in
    setStage): the Underground is a lilac cave glow, the rest stay daylight.
  * Music: an UNDER theme (D minor, 136 bpm). Map: cave colours, brick
    walkways, green slime. Stage select: THE UNDERGROUND open.

- **2026-12-01 - v0.99.7: SUPER DUDE LABS, the fourth 3D stage.**
  Mark: "Cool next".
  * `district3d.js` stage 'labs': CENTRAL CONTROL (centre 3x3, nearly
    flat), THE REACTOR (north), THE TANK YARD (south, high terraces), THE
    GOO WORKS (west: purple goo pools), THE WAREHOUSE (east). `buildLabs`:
    a straight grid of service ROADS (hazard stripes, asphalt, a glowing
    cyan seam), goo pools, LAB BLOCKS (tinted metal, 1-2 storeys);
    `labSolids` kinds: lab / machine (tank, crates, reactor, coil) / water /
    hedge (the border); `paintLabs`: riveted metal floor plates, vents,
    PIPE BRIDGES over the roads every other block.
  * Models: labBlock + labRoof, tank, crates, reactor, coil, pipes,
    labwall (the steel perimeter wall with tanks + crates inside it);
    snacks ZIPPER, SODA CAN, CHIP BAG, MICROWAVE MENACE, BURGER (2D
    ENEMY_DEFS numbers); boss THE VENDING BEHEMOTH (KING BEHEMOTH),
    miniboss BURGER CRUSHER, "CHIP BAG HELPERS!"; role variants COLA
    COPTER (flyer), NUGGET BOX (splitter into nuggets); squirts + meatballs.
  * Music: a LABS theme (E minor arpeggio, 148 bpm). Map: lab colours, grey
    roads, purple goo. Stage select: SUPER DUDE LABS open.
  * Next: THE UNDERGROUND (d5: blob, drip, moldy, eggy, heap; Gloop King).

- **2026-12-01 - v0.99.6: SWEET SUBURBS, the third 3D stage.**
  Mark: "Keep building".
  * `district3d.js` stage 'suburbs': THE CUL-DE-SAC (centre), THE BAKERY
    DISTRICT (north: big pink bakeries with a giant cupcake on the roof),
    THE BACKYARDS (south: pools + picket fences, the highest terraces),
    CANDY LANE (west: giant lollipops + candy canes), MAPLE LANES (east:
    rows of houses). `buildSuburbs`: two wobbly ring ROADS + four spokes
    (kerb, sidewalk, asphalt, dashed line), ~70 HOUSES lining them (each
    faces its road; locked flat on the terraces; solid, one storey to stand
    on), pools; `paintSuburbs`: striped lawns, driveways, FROSTING PUDDLES
    (more near the bakery), mailbox bushes, lamps. Border: the tree ridge
    with oaks. `suburbSolids` kinds: house / water / tree / candy / hedge.
  * Models: houseBody + houseRoof (tinted per house: 6 pastel walls, 4
    roofs), bakeryTop, lollipop, candycane, fence; snacks CHIPBIT, DONUT,
    CUPCAKE, FROSTING, GOLEMITE (2D ENEMY_DEFS numbers); boss THE LAYER
    CAKE COLOSSUS (KING CAKE in the arena), miniboss COOKIE CRUSHER,
    "CUPCAKE HELPERS!"; role variants SPRINKLE SHAKER (shooter), JELLY CUBE
    (splitter into jellylets), GUMBALL rollers; gummies + gum bubbles.
  * Music: a SUBURB theme (F major, 140 bpm). Map: suburb colours, grey
    roads, houses (bakeries pink). Stage select: SWEET SUBURBS open.

- **2026-12-01 - v0.99.5: MEGABONK ENEMY ROLES (darters, flyers, shooters, splitters, rollers, tanks).**
  Mark: "Continue to the next phase" (after "same with enemies later").
  Research + the full list: `docs/BUILD_PLAN_3D.md` 2f.
  * `run3d.js`: EXTRA defs with `beh` (dash / fly / shoot / roll), `pack`,
    `split`; `STAGE_DEF[stage].ex` picks each role's snack per stage;
    `nextDef` adds a role about every stage-minute (odds lean by section);
    `makeDef` makes ~6% of late snacks ARMORED; `addEnemy` spawns packs;
    behaviours in `updateEnemies`; `enemyShot` / `updateEShots` (straight
    blobs, hop to dodge); `spawnRollers` / `rollStep` (lines of 6, die on
    buildings or after 4.2 s); splitters burst in `kill`; `stickyT` slows
    Danny 30%. Draw: flyers hover + flap, rollers tumble, helmets, the
    shooters' aim glow, the blobs with trails, a pink sticky ring.
  * New models (models3d.js): gummy, bubble, berry, squirt, corn, cheese,
    wedge, grape, grapelet (BUILD); meatball, coconut, helmet, eblob (SIMPLE).
  * Tested on both stages: every role spawns and acts, packs, sticky,
    shots, splits, rollers; no errors.

- **2026-12-01 - v0.99.4: MEGABONK-STYLE MAPS (blocky terraces, real cliffs, ruins, forest ridge).**
  Mark: "Let's study maps from Megabonk and have similar styles. Same with
  enemies later." Research notes: `docs/BUILD_PLAN_3D.md` 2e.
  * `district3d.js buildTerrain`: BLOCKY TERRACES on a 128 px cell grid
    (`D.CELLPX`): each cell a whole level (park: hills 3, woods 2, others 1;
    the park border a level-3 ridge; street: its park + plaza sections),
    neighbours at most one level apart (locked cells win), ~1/3 of the
    cells below a step become RAMPS, shrines / portals / arena / start /
    ponds locked flat. Baked to the 16 px height grid: sheer one-level
    cliffs. `D.isRamp(x, y)`.
  * CLIFFS ARE REAL for Danny (`run3d.js` movement): ground rising faster
    than 0.035 units per px is a cliff; you are blocked (slide along it)
    unless your true height clears the top (a DOUBLE HOP clears one level,
    a single hop does not) or you take a ramp; stepping off a ledge drops
    you with gravity. Snacks still flow over the terrain (render offset),
    so the crowd never gets stuck. Tested on both stages.
  * Park RUINS: a broken stone wall (stand on it) between two pillars
    (whole or broken), in the woods + hills (~45% of blocks); models
    `pillar`, `pillarB`, `ruinwall`. The park edge is a FOREST RIDGE: a low
    hedge plus two rows of tall pines along the inside of every border block.

- **2026-12-01 - v0.99.3: ADVENTURE PARK, the second 3D stage.**
  Mark: "Okay let's keep going".
  * STAGES: `PC3.District.install(stage)` ('street' | 'park') swaps the whole
    world (sections, solids, terrain, shrines, loot, the city re-bake, the
    map). `run.setStage(id)`; `PC3.STAGE_DEF` (run3d.js) holds each stage's
    snack roster (tiers 0-4), boss family, crusher + helper names, name.
    The menu: pick a stage card (TAP TO PICK), then its tier; records are
    PER STAGE now (`PC3.Rec.cur()`, `pc3d.rec.by[stage]`, old records move
    to MAIN STREET; rank and wins add up all stages).
  * The park is built FOR 3D (district3d.js, not the 2D ParkLayout):
    THE PARK GATES (centre), THE WILD WOODS (north, dense oaks + pines),
    ROLLING HILLS (south, 3-level terraces), THE BIG POND (west, ponds),
    THE PLAYGROUND (east, slides + swings on sand); winding dirt PATHS (a
    wobbly ring + 4 spokes), flower beds, bushes, benches, lamps, rocks, a
    HEDGE wall; a new layout every run (D.seed). Solids carry a `kind`:
    tree (blocks you, shots fly past; you can hop onto them), rock (step
    up), water (blocks, no standing), hedge (the wall), play. All drawn as
    low-poly models (pine, rock, bush, hedge, slide, swings in models3d.js).
    The ground is painted directly in daylight (`D.paintPark`). No jump
    pads in the park.
  * Snacks: APPLE, PEELER, BANANA, TOMATO, MELON (2D ENEMY_DEFS numbers) as
    new low-poly models; boss THE BROCCOLISK (new model; KING BROCCOLISK
    in the arena), miniboss MELON CRUSHER, "APPLE HELPERS!".
  * Music: a brighter PARK theme (G major, 144 bpm) in sound3d.js.
  * Map: park colours, dirt paths, ponds, tree dots.

- **2026-12-01 - v0.99.2: ITEMS (21 stacking items from chests, Megabonk-style).**
  Mark: "Go next". Megabonk's item rules (public guides): items mainly come
  from chests, luck = better items, most STACK and buff one stat, a few are
  capped; four rarities.
  * `src3d/items3d.js` (new): 21 ORIGINAL food / city items. COMMON: Lucky
    Penny (luck), Speedy Socks (speed), Hot Sauce (damage), Oatmeal Bowl
    (+HP), Magnet Keychain (pickup), Energy Bar (regen), Piggy Bank (gold),
    Coffee Mug (cooldown). RARE: Ice Cube (8% hit freezes), Cactus Cup
    (thorns 20), Fortune Cookie (+6% CRIT), Gold Tooth (KO coins), Big Spoon
    (area), Bandage Roll (KO heals). EPIC: Bouncy Ball (+1 projectile),
    Ghost Pepper (12% KO explodes, chains 3 deep max), Skeleton Key (20%
    free treasure chest), Super Cape (damage + speed). LEGENDARY: Golden
    Spatula (+25% damage, +10% crit), Propeller Hat (one more air hop, max
    2), Clockwork Heart (+1 revive). Chance items stack as 1 - (1 - p)^n.
  * CRITS are new in 3D (`stats.critChance`): double damage and an orange
    "N!" number.
  * TREASURE chests (gold) and CHALLENGE chests now give an ITEM (kind
    'item': roulette of item icons, the item with its rarity, a little
    gold); golden and elite chests keep weapon ranks + evolutions.
    Odds: `S.ITEMS3D` (common 60 / rare 28 / epic 10 / legendary 2, luck
    lifts the rare side). HUD: items join the gear grid with a rarity frame
    and a stack count.
  * Icons: 21 PixelLab pixflux 48 px (`assets/art/item_<id>.png`, script
    `tools/art/pl3d/items_gen.py`, 21 generations).

- **2026-12-01 - v0.99.1: THE FULL ARSENAL IN 3D (all 23 weapons), styled after Megabonk.**
  Mark: "take a lot of notes from Megabonk when it comes to weapons... how
  they work... their stylistic choices, the way that they use their effects".
  * Research saved in `docs/BUILD_PLAN_3D.md` 2d: Megabonk's weapon
    archetypes + FIVE STYLE RULES (glowing core + trail on every projectile,
    every impact pops, area weapons show their area, evolved = bigger +
    recoloured, additive saturated glows on simple readable shapes).
  * The 13 remaining Snack weapons (numbers from the 2D arsenal, evolutions
    from evolutions.js), each mapped to an archetype: JAWBREAKER (bouncer:
    a striped candy with rings that caroms to the next snack), PIZZA CUTTER
    (returner: a flat spinning disc, out then back, hits both ways), TOASTER
    ZAP (chain lightning: jagged cyan-white bolts target to target),
    GREASE TRAIL (fire trail: flickering low-poly flames + glow), PINEAPPLE
    GUARD (when you are hit: a ring of green spikes + a shockwave), FREEZE
    RAY (ice crystals that slow; chilled snacks tint blue), VORTEX MIXER
    (black hole: dark core, purple rings, spiral motes, pulls the crowd),
    SPRINKLE SWARM (homing: colourful sprinkles that steer), SKILLET SWING
    (a white-hot crescent slash), ESPRESSO CANNON (charges while still: a
    tightening gold ring, then a big piercing coffee shot; splash later),
    MICROWAVE BEAM (a sweeping hot beam with wave rings), FRIDGE WALL (a
    barrier slab that shoves + chills; BUNKER FRIDGE orbits you), THE
    GIZMOTRON (gold drones that orbit and shoot).
  * Engine: `shoot(..., opt)` gained bounce / home / ret / slow / splash /
    sc / col; `nearestTo`, `splashAt`; `run.lastHurtT`; nose-first and flat
    shot drawing; `drawArsenal`. DUPLICATOR joins the 3D passive cards (four
    evolutions need it). New models in models3d.js (candy, cutter,
    sprinkle, icebolt, spike, coffee, flame, fridge, drone, vortex).
  * Tested: all 13 fire and KO, all 13 evolutions apply, no errors.

- **2026-12-01 - v0.99.0: MUSIC + SOUND PASS (rock / synth score, more SFX).**
  Mark: "Let's go to the next thing" (the last Megabonk feel item: "driving
  rock / synth... Castlevania-like energy", "lots of sound on everything").
  * `src3d/sound3d.js` (new). PC3.music: an ORIGINAL score synthesized live
    on the shared WebAudio context + music volume (`PC.audio.context /
    musicBus / sfxBus`, small accessors added to audio.js, unused by 2D):
    drums (kick, snare, hats, crash), driving bass, distorted power chords
    (palm-muted chugs + open hits), a lead with echo. CITY theme A minor
    152 bpm (Am F G E), BOSS theme D minor 166 bpm, 8-bar original melodies.
    INTENSITY follows the run (`music.follow`): 0 calm (kick, hats, bass),
    1 drive (+ snare, chords), 2 battle (+ lead, busier drums) for swarms,
    minibosses, bosses or 130+ snacks; the FINAL SWARM plays 8% faster with
    the lead an octave up; LOW HEALTH slows the tempo and pitch and muffles
    it (lowpass). Lookahead scheduler, pauses with the tab.
  * Routing: `PC3.installMusic()` wraps PC.audio.startMusic / stopMusic /
    setMusicRate on the 3D page only. SETTINGS > MUSIC: ROCK SYNTH (default)
    or CLASSIC TRACKS (Mark's mp3 sets), saved as `pc3d.music`.
  * PC3.sfx (new sounds, stereo-panned by screen position where it fits):
    hop + double hop, gem pickups that RISE IN PITCH on a streak, pot smash,
    chest pay (coin cascade), shrine charge ticks + shrine chime, challenge
    rumble, portal open hum, portal whoosh, swarm-event horn, stage-clear
    jingle, low-health heartbeat, a soft hit tick (rate-limited).
  * Dev: `PC3.music.demo(sec, plan)` renders the score offline to a WAV.
    The 50 s demo (calm -> drive -> battle -> boss -> final swarm) builds
    from RMS 0.065 to 0.128 with no clipping.

- **2026-12-01 - v0.98.1: PACING (Mark played: "enemy spawn too fast right off the beginning... too overpowered... gain abilities too fast... my movement is too fast").**
  All knobs in `S.ARCADE3D` / `S.STAGE3D` (tuning.js):
  * GENTLE START: each stage's crowd starts at 30% of the schedule and
    ramps to full over 150 s (`START_CROWD`, `CROWD_RAMP_SEC`; min crowd,
    max crowd and spawn interval all scale). The 3D clock runs the 15:00
    schedule ~2.1x fast, which is why the old start felt instant.
  * SLOWER POWER: `XP_MULT` 2.2 -> 1.0. Bot (kiting, 4x sim): LV 6-7 at
    1:00 and 13-15 at 2:00 (was LV 10 and 19).
  * SLOWER DANNY: `MOVE_MULT` 0.85 (190 -> ~162 px/s; sprint and slide scale too).
  * Swarm events 7 -> 5 snacks a second; Pretzel Crusher slam 20 -> 14
    damage, circle 150 -> 130 px. The kiting bot dies ~2:50-3:20 because it
    does not step out of red circles; a person should last longer - needs
    Mark's playtest.

- **2026-12-01 - v0.98.0: THE STAGE SCRIPT (Megabonk wiki): minibosses, swarm events, exponential final swarm, multi-stage tiers.**
  Mark: "Keep on processing the next phase" (he will send more hero model
  files later; the 3D Danny's movement is "not great" for now).
  * Knobs: `S.STAGE3D` in tuning.js (each with its wiki reference value).
  * Stages: 7:00 / 6:20 / 5:40 (vs 10 / 9 / 8 min). TIER 1 = 1 stage,
    TIER 2 = 2, TIER 3 = 3. After KING FRANK on a stage that is not the
    tier's last: STAGE n CLEAR! and a portal in the arena; step in = the next
    stage (`nextStage`: a new terrain layout, new shrines, chests and pots,
    the city re-baked via `PC3.City.reset`, the minimap repainted; you keep
    level, weapons, passives and gold). Later stages: snack + boss HP +50%
    and crowd +40% per stage. HUD clock reads "STAGE 2  01:23"; results show
    STAGE n / N and the TOTAL time.
  * The script (fractions of the stage, the wiki's three timelines): two
    MINIBOSSES (0.30 / 0.80 on stage 1), drawn without repeats from BIG
    FRANK and the new PRETZEL CRUSHER (a giant crowned pretzel, 0.65 x
    Frank's HP; every ~3.5 s a red circle under it, then a SLAM: be out or
    in the air; golden chest + gems when beaten; its own boss bar). Two 21 s
    SWARM EVENTS (0.40 and 0.70): normal spawns stop, 7 swarm snacks a
    second pour in (the second swarm is a tougher tier). While a miniboss
    is up the normal crowd drops to 40%. The Snack schedule's 'boss' event
    is off in 3D (the script brings the minibosses); its elites and rings
    stay. The boss portal opens at 0.57 of each stage.
  * FINAL SWARM: no more Supersized Frank chaser. Every snack that spawns
    gets HP x 1.3 x 4^minutes and damage x 2^minutes, +20% speed (purple
    tint); the crowd grows 2.5 a second of swarm, capped 400 then 300. The
    portal is still the way out. Overtime gold stays.
  * Tested: the script fires on time, the Crusher drops a golden chest, the
    swarm HP climbs (321 -> 430 -> 5,113 at minute 2), tier 2 goes King ->
    STAGE 1 CLEAR -> portal -> STAGE 2 with the build kept.

- **2026-12-01 - v0.97.0: DANNY AS MARK'S RIGGED 3D MODEL (Tripo) - walking.**
  Mark made a Tripo AI scientist model of Danny: "Let's try it out and see
  if we can walk. Give it a good skeleton."
  * Pipeline (scratch tools + `tools/art/rig3d/rig.py`): the Tripo GLB was
    491k triangles, meshopt-compressed (Blender can't read that). With
    `@gltf-transform/cli`: copy (decode) -> dequantize -> weld -> simplify
    (ratio 0.025) -> resize 1024 = 12,274 triangles. Blender 5 (bpy):
    bake + turn to face -Y, normalise to height 1, a 19-bone humanoid
    (hips, spine, chest, neck, head; shoulder / upper arm / forearm / hand;
    thigh / shin / foot) placed from measured proportions (T-pose arms at
    0.665 H, coat to 0.25 H, big head), bone-heat weights (+ nearest-bone
    fill for the ~340 verts heat missed), three loops keyed in armature
    space: idle (48 f), walk (24 f), run (16 f, leaning). Base colour only
    (normal / metal maps dropped). `assets/models/danny.glb` = 849 KB.
  * Engine: `vendor/babylon.glTF2FileLoader.min.js` (official 7.54.3
    loader, Apache-2.0, credited). `src3d/heromodel3d.js`: loads the GLB,
    swaps the PBR material for a plain lit one (bright, no env map), plays
    idle / walk / run together and BLENDS by speed (walk speeds up with the
    stick, sprint = run), turns smoothly to the heading, red hurt flash,
    i-frame blink, teleport pop, death topple. Only for DANNY; the pixel
    sprite shows until it loads and for the other heroes.
  * Choice: SETTINGS > DANNY LOOK: 3D MODEL / PIXEL (`pc3d.hero3d`,
    default 3D); `?hero3d=0|1` wins.

- **2026-12-01 - v0.96.1: softer textures (Mark: "the brown texturing... a
  little much. Same with the grass... trees a little more textured... the
  brown tiles less numerous").**
  * Construction GRAVEL, park DIRT, terrace ROCK sides: closer colours,
    8 px patches, +-2% grain (was +-8%). GRASS: closer greens, 16 px patches,
    rare flowers. Plaza PAVING slabs 32 px (4x fewer). Yellow road paint is
    now fully removed on park paths and plaza paving.
  * TREES: `PC3.mottle(hex, amt)` (models3d.js) gives each leaf facet its own
    shade (+-12%), plus three small leaf clumps; the trunk is mottled too.

- **2026-12-01 - v0.96.0: SURFACE TEXTURES for the world (ground + walls).**
  Mark: "improve texturing on almost everything. Let's start with map
  texturing... just a little bit... fine if it looks a little pixelated."
  * `city3d.js` `PC3.texturize(g, cx, cy)` runs on every baked chunk after
    the day grade (~11-15 ms a chunk, at bake time only). 2x2 pixel blocks,
    integer hashes of WORLD pixels (seamless across chunks). By surface:
    asphalt grit + a few little cracks; pavements and roofs: slab lines
    every 32 px + speckle; painted grass: 8 px patches + tufts. By section:
    GREEN BELT PARK roads become DIRT PATHS (gravel flecks), MARKET PLAZA
    becomes PAVING SLABS (one colour per slab, grout lines), THE
    CONSTRUCTION YARD becomes GRAVEL; yellow road paint is removed in the
    park and plaza. TERRACES: grassy tops with a few flowers (park), big
    stone blocks (plaza), and rocky cliff sides in bands by height.
  * Wall atlas (`wallSurface`): archetype 0 red BRICK (staggered bricks +
    mortar), 1 cream STUCCO (blotches), 2 teal CLAPBOARD SIDING, 3 mustard
    STONE BLOCKS. Night mode (`?night=1`) keeps the old look.
  * Next texture targets Mark asked about: the low-poly models (snacks,
    props, pickups) are still flat colours.

- **2026-12-01 - v0.95.0: TERRAIN PASS (terraced plateaus, varied scaffolds, fewer pots and pads).**
  Mark: "Next" (after the Megabonk map comparison).
  * `district3d.js` TERRAIN: GREEN BELT PARK and MARKET PLAZA (and the edge
    by the wall) are TERRACED: flat plateaus up to 3 levels x 1.5 units with
    short steep sides (value noise, quantized; a new layout every run;
    tapers to 0 beside streets with buildings; flattened round shrines and
    portal spots). `D.groundAt(x, y)` = a 16 px bilinear grid;
    `PC3.groundU(X, Z)` in render units.
  * It is a RENDER-ONLY height: game logic stays flat 2D (collision, hops,
    contact, shots), so nothing can get stuck. Everything drawn rides it:
    `PC3.Inst.add` adds the ground height (snackDraw locks one height per
    snack so parts never split), glows, shadows, decals (at their highest
    edge), the hero billboard, HUD projection, the camera (+ never inside a
    hill), static props (trees, lamps).
  * `city3d.js`: each chunk's ground is now a 32x32 grid shaped to the
    terrain with vertex shading (sun from the SE; darker sides, lighter
    tops). The MAP shades terraces lighter = higher.
  * Variety: construction scaffolds differ per block (90-170 px, 1-3
    storeys, shifted), with ramps sized to their height. Jump pads in ~45%
    of building blocks (was every one). Pots ~80 (was ~270), 2-5 coins each.

- **2026-12-01 - v0.94.0: the MAP (minimap + full MAP window) + Megabonk map reference.**
  Mark shared a Megabonk map screenshot and the wiki's Maps & stages page;
  the facts are saved in `docs/BUILD_PLAN_3D.md` section 2c (terraced
  terrain, the stage script with minibosses at 3:00 / 8:00 and swarm
  events at 4:00 / 7:00, the crowd formula, the exponential final swarm).
  * `src3d/map3d.js` (new): a 112 px MINIMAP top right (1,400 px window
    around you, north up, your arrow + the camera's look wedge, ~10 fps) and
    the full MAP window (M, TAB, or tap the minimap; pauses with state
    'map'; Escape / X / tapping outside closes): green title bar, red X, N
    and S marks, a key. The ground is a height map tinted by section
    (lighter = taller); icons follow Megabonk's colours: chests yellow, pots
    white, charge shrines green (golden = gold), challenge purple, used =
    grey, the boss portal a pulsing pink-red diamond, jump pads blue
    chevrons, the boss red, the arena ring.
  * What the full map shows: our district is a regular grid (identical
    scaffold blocks, a pad in every block, ~270 pots) where Megabonk's is
    big irregular terraced plateaus with ~45 pots. That is the next map pass.

- **2026-12-01 - v0.93.0: THE WHOLE CREW PLAYS (Victoria, Josh, Kevin, Carlos, Nayah).**
  Mark: "Next" (the hero select was waiting for them).
  * ART: five PixelLab v3 8-direction characters + template walks made from
    each hero's shipped side-view sprite (`pc3d_<hero>` in the library, 50
    generations, ~5,830 left). PixelLab rotated their labels a quarter turn
    (its "south" was really east) and doubled some views, so the packer
    remaps (`CREW_MAP` in `tools/art/pl3d/pack3d.py`: S, SW, E, NE, N real;
    W, NW, SE mirrored). Atlases `assets/art3d/<hero>.png`. Scripts now
    live in `tools/art/pl3d/` (pl3d2.py, pl3d_heroes.py, pack3d.py; zips in
    a `zips/` folder beside them; key from `$PIXELLAB_API_KEY`).
  * KITS in `run3d.js` (numbers from `systems/kits.js`, ranks 6-8 and the
    evolutions from tuning/evolutions as in Snack Attack):
    POCKET SENTRY (turret models that shoot pellets; SENTRY SWARM),
    ROPE CYCLONE (a rope loop swinging wide at LV1, a full ring at max;
    CYCLONE TITAN slows), RESCUE STRIKE (marks the densest crowd with red
    circles, a rescue jet flies over, a line of blasts; CARPET RESCUE),
    COMET BEAM (0.9 s charge with gathering motes, a thick gold beam;
    COMET BARRAGE = 3), THORN SEEDS (lobbed seeds bloom into thorn patches
    that sting and slow; JUNGLE BLOOM).
  * `run.setHero(id)` at GO: the hero's billboard (`gfx.heroBill(h, id)`,
    one sprite manager per hero), their weapon (+ `HERO_START_RANKS`), their
    growth (`HERO_GROWTH` via `heroGrow`). Signature weapons never show up
    in another hero's level-up cards.
  * Tested: every hero starts, kits fire and KO, every evolution applies.

- **2026-12-01 - v0.92.0: the FRONT END (menus, hero + stage select, tiers, teleport-in).**
  Mark: "Next" (Phase 5's menu flow from his Megabonk notes).
  * `src3d/front3d.js` (new): MAIN MENU over the BLURRED LIVE city (CSS
    backdrop blur, the camera orbits Danny while `run.state === 'title'`):
    PLAY, SETTINGS (music + sound sliders, camera auto-turn, camera preset,
    snack look), HOW TO PLAY, BACK TO TITLE; footer rank, runs, version.
  * HERO SELECT: portrait, name, role, a one-line sheet, RANK / RUNS / WINS,
    starting weapon (icon), passive (`HERO_GROWTH` label), skins (CLASSIC).
    Victoria, Josh, Kevin, Carlos, Nayah show greyed as COMING SOON.
  * STAGE SELECT: Main Street (best time + wins per tier) and the other four
    stages as COMING SOON; TIER 1 NORMAL / 2 HARD / 3 SUPER chips (`S.TIERS3D`
    in tuning.js: snack HP + damage, boss HP, crowd, gold). Win a tier (beat
    KING FRANK) to open the next.
  * GO: fade to black, a loading card (stage, tier, a tip), music, then Danny
    TELEPORTS IN (light pillar, ring, a scale pop, `run.popT`).
  * Records: `PC3.Rec` in localStorage `pc3d.rec` (runs, wins/best per tier,
    tierOpen, hero, tier); migrates the old `pc3d.best` / `pc3d.won`.
    Results show the tier and "TIER n UNLOCKED!", and a MAIN MENU button.
    PLAY AGAIN (sessionStorage `pc3d.quick`) skips to a READY? / GO! card
    (one tap, so audio can unlock).
  * Test scripts: start with `PC3.front.go()` (or click PLAY, NEXT, GO!).

- **2026-12-01 - v0.91.0: DAYLIGHT.** Mark: "our color palettes are too
  dark and dull, and I want it to be daylight."
  * `city3d.js`: `PC3.DAY` (default on; `?night=1` brings the old night).
    The shared 2D street painter still paints night colours, so the 3D city
    GRADES each baked chunk texture (`PC3.dayGrade`, a cached per-colour
    remap): night purple-greys become cool daylight greys, everything is
    lifted, real colours get 25% more saturation.
  * Wall atlas: daytime brick red / cream / teal / mustard with white
    frames and sky-blue glass (no more lit yellow windows); softer face
    shading. Models: only their purple-greys are remapped
    (`PC3.dayModelRGB` in `hexRGB`), snack colours untouched.
  * Sky `#9fdcff`, fog pushed back (24 to 56), white sky fill + a warm sun,
    lighter blob shadows. The 2D game is unchanged.

- **2026-12-01 - v0.90.0: the BOSS PORTAL, KING FRANK and the FINAL SWARM.**
  Mark: "Okay next" (the run needed a real ending).
  * Knobs: `S.PORTAL3D` in tuning.js. Spots + arena in `district3d.js`
    (`D.PORTALS`, `D.ARENA` = the middle of MARKET PLAZA; two charge shrines
    moved to (-4, +-1) to keep the arena clear).
  * At 4:00 run time (`OPEN_AT`) a BOSS PORTAL opens on a district edge (a
    tall purple light, a spinning ring, a purple "!" arrow). Stand in it for
    2 s: fade out, the street is cleared, Danny lands in the plaza arena (20
    red light posts, a fence keeps you and the boss in), KING FRANK appears
    (Big Frank's moves, x1.6 HP, x1.25 size, gold, a giant crown).
  * Beat him: YOU WON! banner, results after 3 s titled YOU WON! with
    "YOU BEAT KING FRANK!" (`pc3d.won` saved).
  * At 7:00 without the fight: FINAL SWARM (the old overtime: Supersized
    Frank chases, now with 1.5x the snacks, cap 360). The portal stays open:
    reach it and the chaser is gone, the king fight starts.
  * Start card + banner explain it. Tested: open, enter, fence, win,
    results; swarm then escape through the portal.

- **2026-12-01 - v0.89.0: LOOT PASS (gold-cost chests, pots, card rarity) + a district fix.**
  * FIX: `city3d.js` built its blocks (and `PC3.heightAt`) from
    `PC.defaultChunkSolids`, so v0.88.0 still DREW the old grid in the park
    and plaza (walk-through buildings) and never drew the border wall. Now
    both read `PC.chunkSolids` (the district).
  * Knobs: `S.LOOT3D` in tuning.js (+ `CHEST.paid`).
  * GOLD-COST CHESTS (`makeLoot`, `updateLoot`): ~half the district chunks
    hold one (short gold light pillar). Walk near: status shows the price or
    "NEED N GOLD"; step on it to pay and open (TREASURE CHEST! window, can
    evolve from 5:00 stage time). Price 12, +8 per chest opened. Spending
    also comes out of the shop wallet (`SnackProfile.spendGold`, new).
  * POTS: 2-4 per chunk (+1 in open sections), smash by running or sliding
    into them, or with any blast: 1-3 coins, sometimes a coin bag, medkit,
    big gem or vacuum. Kills drop a coin 10% of the time in 3D (2D: 5%).
  * RARITY on level-up cards: COMMON / UNCOMMON / RARE / EPIC / LEGENDARY
    (62 / 24 / 10 / 3.4 / 0.6, luck multiplies the rare side). Above common
    a card adds a BONUS stat boost (the shrine BOOSTS, x0.5 to x2) and gets a
    coloured frame. `BOOSTS` now take a strength multiplier `m`.
  * Checks: acceptance 78/78, story bot ERRORS none, loot test clean.

- **2026-12-01 - v0.88.1: ADJUSTABLE CAMERA.** Mark: "I'd prefer if the
  camera was adjustable and not just at one fixed position."
  * `engine3d.js`: `camState.user` = the player's own zoom (4.5 to 14
    units) and tilt (0.3 to 1.15 rad), saved as `pc3d.cam` (try/catch).
    Drag sideways turns, drag up/down tilts; mouse wheel or a two-finger
    PINCH on the camera side zooms; keys Q E turn, R F tilt, Z X zoom, V
    cycles presets. Fog and draw distance push back when zoomed out.
  * Presets (`PC3.CAM_PRESETS`): NORMAL, CLOSE, FAR, HIGH; the CAM button
    (HUD, top right) cycles them with a toast.
  * Pause menu: camera help, CAMERA AUTO-TURN ON/OFF (the swing behind the
    run direction), RESET CAMERA.
  * The death cinematic swoops in from wherever the camera was (`C.cine`).

- **2026-12-01 - v0.88.0: the BOUNDED DISTRICT with SECTIONS + SHRINES.**
  Mark: "Yeah, let's go next" (open map + shrines before Phase 2 content).
  * `src3d/district3d.js` (new): a 9x9-chunk district ringed by a wall of
    tall border blocks. Sections by chunk: DOWNTOWN (centre 3x3, the old
    grid), THE CONSTRUCTION YARD (north: scaffold platforms with RAMPS),
    GREEN BELT PARK (south, open), MARKET PLAZA (west, open), OLD TOWN
    (east, 55% of the buildings). It replaces `PC.chunkSolids`, so the 2D
    painter, collision and the 3D blocks all agree. Entering a section
    shows a coloured toast.
  * Slopes: `District.rampHeightAt` feeds `floorAt`; ramps rise north onto
    the 2-storey scaffolds (models `scaffold`, `ramp` in models3d.js).
  * CHARGE SHRINES (6): stand in the 72 px ring for 3 s (leaving resets),
    pick 1 of 3 stat boosts (`BOOSTS`); 20% are GOLDEN (legendary, doubled).
  * CHALLENGE SHRINES (4): touch to summon a marked horde (10 + 2 per 2
    stage-minutes, HP x2.5, purple stars); clear it for a chest.
  * Shrines show tall light pillars (fx glow) so you can find them.
  * Snack mix flavours by section (plaza more FIZZ, old town more SLINGER,
    park weaker tiers, construction tougher).
  * Checks: acceptance 78/78, story bot ERRORS none, district tour clean.

- **2026-12-01 - v0.87.0: Phase 1 done (new snacks) + the MOVEMENT PASS.**
  Mark: the game must feel like an HOMAGE to Megabonk (build plan section 0,
  new signature scorecard); he agreed to pull movement forward.
  * MOVEMENT (`run3d.js update`): SPRINT (Shift, or the stick pushed to the
    edge; x1.4, 3 s stamina, green bar while not full); SLIDE (C / Ctrl /
    touch SLIDE button; 0.42 s at x2.4, 1.1 s cooldown, dust); DOUBLE JUMP;
    KNOCKBACK velocity (`kvx/kvy`); ROOFTOPS are real floors: `floorAt()`
    gives the roof height under you, `resolveAt()` collides only with
    buildings TALLER than you, so you land on, walk across and fall off
    roofs; JUMP PADS (one per chunk, beside its first building, `padsOf`):
    vy 15.5 (~5.5 units, onto 2-3 storey roofs; double jump reaches more).
    Camera follows the floor height smoothly (`camY`); shadows sit on roofs.
    Snacks can't reach the roofs (contact needs you near the street), but
    sauce and blasts can.
  * NEW SNACKS (3D-only `EXTRA` defs, mixed into the waves by `nextDef`):
    FIZZ BOMB (soda can, from stage 2:00, ~10%): within 80 px a 1 s fuse
    (hiss + flashing), then a 120 px blast - 12 damage + LAUNCHES Danny
    (knockback + up) and 40 damage to nearby snacks. SAUCE SLINGER (pizza
    slice, from stage 4:00, ~7%): keeps 230-330 px away, every 3.2 s puts a
    red warning circle where you stand, sauce lands 1 s later (10 damage,
    reaches rooftops).
  * SFX (`audio.js`, 3D-only): step, land, slide, pad, hiss, boom, lob.
  * Start card lists the new controls.
  Next (build plan): Phase 2 content parity, or more of the Megabonk
  scorecard (open maps with sections, shrines). Ask Mark.

- **2026-12-01 - v0.86.0: Phase 1 slice 2 - weapon looks + BIG FRANK's fight.**
  * Signature looks (glow kit): every shot has a glowing trail; RESIZER hits
    pop a cyan shrink ring and squash the target (`e.shrinkT`); MEGA
    RESIZER bolts are 1.8x with purple trails/rings. BLASTER: muzzle puff;
    BUFFET BLASTER adds a gold shockwave ring. WHISK: wind streaks along
    the orbit; TORNADO WHISK adds a spinning funnel of rings. SALT: crystal
    flash + rising sparkles; SEASON STORM a double purple/white ring.
    KETCHUP: drip trail + splash ring; CONDIMENT STORM alternates ketchup
    and MUSTARD puddles (new `mustard` decal texture in gfx3d).
  * BIG FRANK (`bossMove` rotation): HOP-STOMP (jumpable shock ring, red
    glow) -> CHARGE (red lane of warning circles, crouch glow, 0.9 s tell;
    into a wall = DIZZY 2 s: spinning gold stars, takes x1.5 damage, toast
    the first time) -> MUSTARD SPRAY (warning circles where it lands, then
    yellow puddles that hurt while you stand in them - hop) -> SUMMON 4
    hot dog helpers (they rise from the ground). FURIOUS at half health:
    red tint, +25% speed, shorter gaps, faster tells, 6 helpers / 5 splats,
    bigger stomp. Still a survive-it boss; every hit now has a tell.
  * Not yet: per-weapon sound polish beyond the existing voices, the
    fizz-bomb + red-circle snacks (1d), stereo panning.

- **2026-12-01 - v0.85.1: low-poly snack MODELS are the default again.** Mark:
  "return to your original enemy... 3D models." `PC3.snackSkin` defaults to
  'model' (new storage key `pc3d.snacks2` so old picks reset); the pixel
  skins stay on the start-card button for comparison.

- **2026-12-01 - v0.85.0: BUILD PLAN Phase 1, slice 1 (Megabonk feel).** Tripo
  skipped for now (key valid on the v2 API `api.tripo3d.ai` but API balance
  0; Mark's credits look like website credits; Default env now allows
  openapi.tripo3d.com + api.tripo3d.ai; a SuperDude-Rescue env also exists).
  * `src3d/fx3d.js` (new): additive GLOW sprites (code-drawn stepped soft
    dot / ring / star / pillar), immediate pool + timed bursts; palette
    `PC3.COL`, per-snack crumb colours `PC3.CRUMB`.
  * Camera: FOV portrait 1.2 -> 1.45 (horizontal), landscape 0.95 -> 1.15;
    pitch 0.5 -> 0.66 (~38 deg), distance 8.6.
  * Snacks RISE out of the ground (`RISE_T` 0.45 s, dust ring, no contact
    while rising); elites and Big Frank wear a gold CROWN (models3d `crown`).
  * Pop-out damage numbers (big outline, scale pop; >= 40 dmg = gold "!"),
    hit flashes, kill CRUMBS in each snack's colours, elite kills = HIT STOP
    0.08 s + gold ring; glowing gems (tinted pulse per tier).
  * Level-up: gold pillar + ring; the card panel is ~80% of the screen
    (64 px icons, 20 px names, 15 px text).
  * CHEST WINDOW: pickup pauses the game; the chest shakes (clank) until
    tapped (or keys), an icon roulette slows down, then a burst and the
    reward cards (EVOLVED! in gold) + gold, TAKE IT!. `openChest` now
    returns { got: [{icon,title,desc,evo}], gold }.
  * DEATH CINEMATIC: state 'dying' 1.8 s - camera pushes in, Danny topples,
    fade to black, then the results card.
  * LOW HEALTH: music slows and sags (playbackRate 0.82, pitch drops) under
    30% HP - `PC.audio.setMusicRate` (new, shared audio.js, unused by 2D).
  * Showcase script (scratch t3d/showcase.js) captures each moment.
  Next Phase 1 slices: per-weapon signature looks + sounds (1b), Big Frank
  moves / tells / dizzy windows (1c), fizz-bomb + red-circle snacks (1d).

- **2026-12-01 - v0.84.5: 3D pixel-skin Danny REMOVED.** Mark: "Nope, it
  doesn't look good." Danny is his 8-direction pixel sprite only (button,
  `danny_w*` skins and `skin_danny*.png` removed; `skin3d.py` still supports
  `@frames` for later). Pixel-skinned snacks + Big Frank stay.

- **2026-12-01 - v0.84.4: 3D PIXEL SKIN DANNY (option).** Mark: "What about
  Danny? The new 3D-2D effect." `tools/art/skin3d.py` now also builds WALK
  FRAMES (`key=zip@6` -> `danny_w0..w5`, one lofted body per frame, from the
  PixelLab walk cycle) so his legs really step; `run3d.js` draws him from
  `models.skin` when `PC3.dannyLook === '3d'` (start card button DANNY:
  PIXEL SPRITE / 3D PIXEL SKIN, storage `pc3d.dannylook`, `?danny=3d`).
  Result: front / side / back match his sprite with real volume; 3/4 views
  DOUBLE (front + side pictures side by side) - projection skins only line
  up from the angles they were drawn from. An 8-view variant (octagon faces
  aligned to the 8 views, `PC_VIEWS=8`) was tried and was WORSE (smears), so
  4-view stays. Default stays the sprite. The real fix is a texture painted
  ON the model's UVs (Megabonk's way): Tripo3D or a hand UV pass.
  Run the generator: `PC_ZIPS=<scratch>/pl/zips python tools/art/skin3d.py
  danny=danny@6 frank=frank fry=fry popcorn=popcorn toast=toast
  hotdog=hotdog2 pretzel=pretzel2` (PIL + numpy).

- **2026-12-01 - v0.84.3: PIXEL-SKINNED snacks + Big Frank (test, now default).**
  Mark on Megabonk: "they created the polygonal body base... and then
  slapped on pixel art... not depth on the model, just a polygonal shape
  and then pixel art. Let's try that too."
  * `tools/art/skin3d.py` (run with the scratch venv's PIL + numpy, reads
    the PixelLab v3 zips `pc3d_<key>.zip`): lofts a polygon body from the
    FRONT (south) and SIDE (east) silhouettes row by row (chamfered
    8-point rings every 3 px), then UV-maps every face to the pixel view
    that sees it squarely (S / N / E / W, by outward normal). Alpha-tested
    texture, nearest sampling. Output: `assets/art3d/skin_<key>.png` (4-cell
    atlas) + `assets/art3d/skin3d.js` (height-1 mesh data). ~290-500 tris.
    Gotcha fixed: the ring winding faces inward (normal = -cross).
  * `models3d.js`: `this.skin[key]` thin-instance sets (lit + emissive 0.42
    so pixel colours stay bright); `snackDraw` uses them unless
    `PC3.snackSkin === 'model'` - one painted body that hops and waddles.
  * Start card button: SNACKS: PIXEL SKINS / LOW-POLY MODELS (storage key
    `pc3d.snacks`, or `?snacks=pixel|model`). Default PIXEL SKINS.
  * Big Frank this way is round automatically (his sprite's curves).

- **2026-12-01 - FULL BUILD PLAN for the 3D game: `docs/BUILD_PLAN_3D.md`.**
  Mark after the v0.84.2 playtest: "played pretty well"; wants more effects,
  abilities with intent, better SFX, a rounder and livelier Big Frank (he is
  very strong, and that is OK), and a full plan to a Megabonk / VS-scale
  game. The plan: 8 phases (1 game feel - effects, abilities, sound, Big
  Frank; 2 content parity with Snack Attack; 3 five stages + bosses; 4
  Megabonk systems; 5 front end + meta; 6 perf + platforms; 7 balance + QA;
  8 launch), ~27-36 sessions, and six decisions for Mark (section 2) before
  Phase 2. Phase 1's task list is at the end of the plan.

- **2026-11-30 - v0.84.2: MAIN STREET 3D - 7-minute runs + EVOLUTIONS.** Mark:
  "the gameplay seems to take too long, let's do more like 7 minutes. I saw
  that my [weapon] maxed out, and I don't think the power is combined."
  * `tuning.js` ARCADE3D (3D only; Snack Attack 2D keeps 15:00):
    RUN_SEC 420, CLOCK 900/420 (the SAME 15:00 schedule - waves, golden
    snacks, Big Frank at stage 7:30 = real 3:30, evolution chests from
    stage 5:00 = real 2:20, clear at 7:00 - on a faster stage clock), XP_MULT
    2.2, SPIKE_MULT 0.4 (the LV 20/40 XP walls froze a 7:00 run at LV 40).
    `run3d.js te()` = stage time; `PC3.devWarp(sec)` takes STAGE seconds.
  * EVOLUTIONS in 3D (the Snack Attack / VS rule, `src/data/evolutions.js`
    now loaded by play3d.html): weapon at LV 8 + its partner passive evolves
    when you open an evolution chest (golden snack from stage 5:00, or Big
    Frank's). Resizer+Lens = MEGA RESIZER, Blaster+Battery = BUFFET BLASTER
    (full ring), Whisk+Servo = TORNADO WHISK, Salt+Magnet = SEASON STORM,
    Ketchup+Servo = CONDIMENT STORM; EVO_MASTERY damage. Feedback: a MAXED
    toast says what it needs, the partner passive's card says "(evolves X)",
    gear icons show MAX / EVO (gold glow), the chest card says EVOLVED!.
  * Measured (kiting bot with sensible picks, 3x sim): first evolution
    ~3:00, all five by 4:30-5:00 at LV 65-73 in good runs; deaths 3:50-6:50
    (the late crowd is deadly by design; clearing 7:00 is the goal).

- **2026-11-30 - v0.84.1: pixel DANNY + low-poly WORLD (final mix).** Mark:
  "the pixel art comment was in reference to Danny! Not the monsters, those
  were good." v0.84.0 (all pixel) was reverted (`git revert`), restoring the
  v0.83.2 low-poly snacks / Frank / pickups / shots / props, the cooler
  night light and see-through buildings. Danny is ONLY his 8-direction
  pixel sprite (1.45 units, door-sized): the look picker, the 3D Danny kits
  (CHUNKY / FACETED / CHIBI / HERO), the coat-tail spring sim, the Blender
  exporter and `danny_sculpt.js` are removed (git history: v0.83.0-v0.83.2).
  The pixel remakes of hotdog + pretzel from v0.84.0 stay in the PixelLab
  library (`pc3d_hotdog2`, `pc3d_pretzel2`) and in git history (9c1ed7b),
  unused.

- **2026-11-30 - v0.83.2: HERO Danny through the claude-3d-character-skill
  method.** Mark pointed at github.com/droppedoutofcontext/claude-3d-character-skill
  (MIT, Ivan Vasilev; skill text in Russian). Its core: (1) an evaluator /
  optimizer loop - the maker renders the model at the concept's angles and a
  FRESH-context reviewer answers MUST/SHOULD in numbers until no MUST is
  left; (2) movable parts as separate objects pivoted at joints (HERO already
  was); (3) secondary motion from springs derived from frequency + damping,
  fixed 1/120 s substeps, inputs relative to the support. Applied:
  * Review round 1 (sprite sheet rows S/SE/E/N as the concept vs the model):
    5 MUST / 5 SHOULD, all applied except "brim forward" (the cap is
    backwards by design). Coat to mid-shin as an open A-line with lining,
    bigger lapels; less-magenta hemi light (whites read lilac); legs
    0.245/0.235 -> 0.315/0.3, torso 0.46 -> 0.37, wider stance + shoulders;
    head 1.22x wider and sat on the collar; glowing cyan lenses (a glow-
    material part riding the head); lighter cap top; chest pouch + strap;
    chunkier brown shoes; sleeves widen to the cuff.
  * COAT TAILS are their own part hinged at the waist (`SK.waist`,
    `SK.tail`), driven by `PC3.CoatSim` (f 1.6 Hz, zeta 0.38, k=(2 pi f)^2,
    accumulator capped at 8 substeps, soft limits): trail with speed, kick
    on start/stop (smoothed accel), swing on turns, lift + flare on hops.
  * Final review round: form clear; two motion MUSTs (stop snapped, turn
    flat). Cause: the body snapped to each new heading in one frame. Fix:
    the drawn body yaw now chases the facing at 16/s ("head leads, body
    catches up"), smoothed accel, damping 0.38. Measured trace: turn swing
    peak 0.25 rad (target ~0.2), stop overshoot -0.17 settling in ~0.4 s.
  * Review renders + motion strips live in the scratch `review/` folder;
    re-make with the lineup / motion scripts if the loop is run again.

- **2026-11-30 - v0.83.1: HERO Danny - the 3D default.** Mark on the four looks:
  #2 CHUNKY and #3 FACETED best ("#2 simple to block, #3 has more risk...
  the angularity of the face, a jaw"), #4 CHIBI out; asked for elbows and
  knees and for pre-made skeletons / body frames.
  * Frames looked at: Kenney's MIT Starter-Kit-3D-Platformer character (read
    via the git proxy, imported with bpy) is rigid parts with no elbows or
    knees - it confirms the method, not usable as a human frame. Asset
    sites (kenney.nl, quaternius, opengameart) are blocked here.
  * So the skeleton follows the standard game humanoid layout (Mixamo /
    Unity Humanoid): hips > spine > neck > head, upper arm > forearm > hand,
    thigh > shin > foot, stylised ~4 heads tall (`models3d.js` SK).
  * `buildHeroSkel` + `heroSkelDraw`: CHUNKY body (belt + buckle, shirt
    print, open coat with lapels, pockets, shoulder pads, collar, back vent,
    half-belt) + an ANGULAR head built from stacked 8-point rings
    (`Soup.rings`: chin point, jaw line, cheekbones, brow, crown) with nose
    wedge, brow ridge, glasses with arms, ears, sideburns, grin + teeth, and
    a faceted backwards cap. Knees fold as the foot comes through and tuck
    on a hop; the left elbow swings soft, the right elbow cradles the ray
    gun (barrel along the forearm). Head scaled 1.12 to read at play range.
  * Default look is HERO (storage key `pc3d.danny2`, so earlier picks reset
    once); the DANNY button still cycles HERO / SPRITE / CHUNKY / FACETED /
    CHIBI / BLENDER.

- **2026-11-30 - v0.83.0: LOW-POLY DANNY - four 3D test looks.** Mark: "look
  it up [how people use Claude Code for stylistic 3D models]... try doing
  some different options for Danny to have a 3D version... low poly, like
  Megabonk." Research: the two routes in use are Claude driving BLENDER
  (Blender MCP / bpy scripts; good for blocky / stylized low-poly, weak on
  realistic organic forms) and text/image-to-3D services hooked up as MCP
  connectors (Meshy, Hyper3D Rodin, 3D AI Studio, Ludo; need accounts +
  network this environment does not have). So: code-built + Blender-built.
  * `src3d/models3d.js` hero kit: one jointed skeleton (hips, neck,
    shoulders) + `heroDraw` (run cycle, lean, head nod, hop tuck, the ray
    gun arm held up). Looks: CHUNKY (boxes), FACETED (6-8 sided prisms +
    flat icosphere head), CHIBI (big head), and BLENDER.
  * BLENDER look: `tools/blender/danny_bpy.py` runs in plain Python with the
    `bpy` wheel (pip install bpy; Python 3.11 venv; no Blender app needed).
    Skin-modifier limbs/torso, an open flaring solidified coat, round
    glasses (tori), nose, ears, hair shell, backwards cap; organic parts get
    SUBSURF 1 + DECIMATE 0.5 for the faceted PS1/Megabonk look. Exports
    jointed parts (Babylon axes, winding flipped, palette per triangle) to
    `assets/art3d/danny_sculpt.js` (~1,640 tris, 97 KB):
    `python tools/blender/danny_bpy.py assets/art3d/danny_sculpt.js 0.5`.
  * PICK: the 3D start card has a "DANNY: <look>" button (cycles PIXEL
    SPRITE / CHUNKY / FACETED / CHIBI / BLENDER, remembered in storage), or
    `play3d.html?danny=chunky|faceted|chibi|sculpt`. Default stays the
    sprite until Mark picks.

- **2026-11-30 - v0.82.2: MAIN STREET 3D - smaller Danny + SEE-THROUGH.**
  Mark: "make Danny a little bit smaller... size appropriate for a door" and
  "a way for the player to see past or through a building if Danny is
  behind it... make it completely transparent."
  * Danny 1.9 -> 1.45 units (`run3d.js` HERO_H); the wall atlas door is
    now 28 of 32 px (~1.5 units) with a lit transom, a touch taller than him.
  * `city3d.js PC3.City.fade`: every frame, any building the camera-to-Danny
    line crosses (feet or head), or that the camera is inside, fades to
    alpha 0 (FADE_TO, ~0.15 s) and back once he is clear. Per-building
    vertex-alpha ranges in the merged chunk meshes, so no extra draw calls;
    only a chunk with a fading building goes to the transparent pass. The
    painted footprint stays on the street. Rooftop water towers / AC units
    of a vanished building hide with it; park trees on the line hide too.
  * The wall material must NOT be frozen (vertex alpha needs a recompile).
  * Camera: ONE steady angle now (pitch 0.5, distance 9, target 0.85 up);
    the old rise-over / pull-in logic is gone since buildings get out of
    the way instead.

- **2026-11-30 - v0.82.1: MAIN STREET 3D goes LOW-POLY.** Mark: "the only 2D
  thing would be the main character... the enemies and monsters and
  everything else would be that low poly quality style." Danny stays the
  8-direction pixel billboard; everything else is now flat-shaded low-poly:
  * `src3d/models3d.js` (new): a tiny kit (boxes, 4-8 sided prisms, flat
    icospheres, tori) merged into ONE vertex-coloured triangle soup per part,
    drawn with THIN INSTANCES (per-instance colour = hit flash / golden
    elite / frozen tint). Snacks: fries carton, striped popcorn bucket,
    upright hotdog in a bun, angry toaster with toast, pretzel brute; BIG
    FRANK (hotdog boss with teeth + swinging arms, drawn 3.3x). Each has
    swinging legs, a bob and waddle, and a squash-pop when it goes down.
    Pickups (crystal gems, spinning coins, chests, crates, medkit, magnet,
    bomb, freeze, coin bag) and shots (bolt, pellet, whisk, ketchup shell,
    sparks, salt) are models too. 200-300 triangles a snack.
  * STREET PROPS are models where the 2D painter puts them: `world.js`
    gained `PC.paintRecord` - when it is an array, lamps (glow pool still
    painted), hydrants, bins, benches, planters, park trees, fountains,
    rooftop water towers and AC units are RECORDED instead of painted. The
    2D game never sets it (78/78, story bot clean). `city3d.js buildProps`
    refills those static instance sets only when the live chunks change.
  * Lighting: a cool hemispheric sky + a warm low key light for the models;
    the street, walls and roofs stay unlit pixel textures (Megabonk mix).
  * `run3d.js` split into simulate (play only) + `draw()` (every frame, so
    the crowd stays on screen under the cards / pause menu).
  * Retired the enemy / Frank / pickup sprite sheets from `assets/art3d`
    (git history and the scratch PixelLab zips keep them); `pc3d_<key>`
    characters remain in the PixelLab library.
  * Perf: game logic + render submission ~3 ms a frame with 206 snacks
    (headless); 59 draw calls.

- **2026-11-30 - v0.82.0: MAIN STREET 3D - the first 2.5D stage (preview).**
  Mark: "make the first stage... the Megabonk vibe, arcade mode, collect more
  and more... our sprites on a 3D world... a full 360 angle design... I like
  that Megabonk is relatively low quality art." New page `play3d.html` (title
  button MAIN STREET 3D, between SNACK ATTACK and UPGRADES), Babylon.js 7.54.3
  vendored at `vendor/babylon.js` (only OUR code is ES5). Code in `src3d/`:
  * `engine3d.js` boot (renders ~540 px tall, CSS-scaled with crisp pixels =
    the low-fi look, cheap on phones), input (WASD / left-thumb stick, drag or
    Q/E turns, SPACE / HOP button), the chase camera (rises over a building
    before it ever pulls in, so it never ends up inside a wall), `dirRow`.
  * `city3d.js` the SAME endless street the 2D game paints: `PC.paintChunkD1`
    into 25 streamed chunk textures, `PC.defaultChunkSolids` extruded into
    blocks (floors by archetype; roofs show the painted rooftops; walls from
    a code-drawn window atlas). Collision = the 2D `PC.resolveCircle`.
  * `gfx3d.js` 8-direction billboards (row = heading vs camera), one
    thin-instanced blob-shadow mesh, a code-drawn shot atlas, ground decals.
  * `run3d.js` the arcade run on SNACK ATTACK's book: tuning.js WAVES /
    EVENTS (golden snacks with chests, rings, BIG FRANK at 7:30), xpToNext,
    GEM_VALUE, wall growth, passives (`PC.SNACK.passive`), WEAPON_LEVELS 6-8,
    hero growth, the PowerUps shop ranks, crates (CRATE_TABLE), the 15:00
    clear into OVERTIME (supersized Frank, +5 gold / 5 s). Five weapons in 3D
    with the 2D numbers: resizer, blaster, whisk, salt, ketchup. Gold goes to
    the SNACK ATTACK wallet (`PC.SnackProfile.addGold`). Snacks use a BFS
    flow field when a building blocks their line. 3D-only calls: snacks are
    drawn about hero size; pickup reach x1.3; 65% of spawns come in where
    the camera looks (same counts); a HOP clears snacks and Frank's stomp
    ring (his moves: charge after a tell, hop + shock ring).
  * `hud3d.js` HTML HUD: XP / clock / HP / gear / boss bar / toasts /
    damage numbers / chest arrow, level-up cards (keys 1-4), pause, results.
  * ART: `assets/art3d/` 8-direction walk atlases (rows S,SE,E,NE,N,NW,W,SW x
    6 frames) + `manifest3d.js` + `pickups.png`. Danny = the library's
    danny_v3_1 + a new 8-dir walk; fry, popcorn, toast, Frank = NEW PixelLab
    v3 characters made FROM the shipped sprites (`pc3d_<key>` in the
    library); hotdog + pretzel use their clean rotations and HOP in code (the
    walk template turned them humanoid). Packer: scratch `pl/pack3d.py`
    (union bbox crop, alpha threshold, nearest). ~60 generations spent.
  * Dev: `play3d.html?dev=1` = fps readout, `PC3.devWarp(sec)`, and a bot
    stick hook (`PC3.botStick`). Kiting bot: 4:28 at LV 25, 1,000+ KOs, ~48
    fps headless at 3x sim speed with a big crowd.
  * VERSION STAMP: `play3d.html` has its own `PC_BUILD` - bump it with
    index.html + version.json (build_itch.sh refuses a mismatch; the zip now
    carries play3d.html + src3d/).
  * Next ideas: more weapons/passives in 3D, real 3D props (lamps, hydrants,
    benches) instead of the painted ones, evolutions, the other heroes'
    8-dir walks, a "behind you" danger cue, phone perf pass on real devices.

- **2026-11-14 - v0.81.3: VS PARITY phase 7 - economy + overall retune. ALL 7
  PHASES DONE.** Measured with 6 more careers (bots buying like a kid):
  * After phases 2-6 (careers G/H): good stage ladder but a run-3 snowball
    (LV 77-111, 1,000-2,300 gold) and early deaths. Tried GEM_VALUE 2.5 +
    lighter late waves (I/J): progression STALLED (17 runs on the Park).
  * Final (K/L): GEM_VALUE 3.0, LIGHTER late waves (min 11-14 minimums
    200/210/160/240), gentler minute 1 (min 35) and 12-snack bat swarms,
    elite chest gold 15-40 (twice the chests now), Victoria starts her
    Sentry Bot at rank 2 (HERO_START_RANKS). Ladder: Park run 4-5, Suburbs
    6, Labs 7-10, Underground 10-13. Fresh runs LV 10-23, deaths 4-11 min;
    the LV 80-120 power-fantasy runs arrive once ~15-20 shop ranks are owned
    (from ~run 7), paying 1,000-2,600 gold. VS shape: struggle, invest, crush.
  * Still noticed: the bot's Victoria dies early more than other heroes
    (Sentry Bot needs her to stand and deploy; partly the bot). Watch it.

- **2026-11-14 - v0.81.2: VS PARITY phase 6 - hero growth.** `tuning.js`
  HERO_GROWTH: every 10 levels (VS Antonio pattern) Danny +10% damage (to
  +50%), Victoria fires 4% sooner (to -16%), Josh +1 armor (to +4), Kevin
  +10% area (to +40%), Carlos +3% crit (to +12%), Nayah +0.3 HP/s (to
  +1.2), with a "<HERO> GROWS!" call; growth goes on the base stat AND the
  live one, so item recomputes keep it. The hero picker shows each hero's
  GROWS line. Snack only. 78/78.

- **2026-11-14 - v0.81.1: VS PARITY phase 5 - weapon levels 6-8.** Ranks 6-8 are
  real VS-style steps per weapon (`tuning.js` WEAPON_LEVELS: +pellets /
  +bolts / +shells / +amount / reach / cooldown / damage; pooled weapons
  grow by reach and speed, not count), with level-up card text built from
  the step (`stepDesc`). The flat mastery x1.15/1.32/1.5 is now only a
  fallback for a weapon with no table row. [VS] leveling a weapon fires it
  at once (cdT = 0). Evolving multiplies damage by EVO_MASTERY 1.5 (what
  evolutions used to inherit from rank mastery). A test proves every step
  of all 26 weapons changes a stat the weapon has. 77/77.

- **2026-11-14 - v0.81.0: VS PARITY phase 4 - items.** Snack reads items via
  `PC.SNACK.passive(key)` = PC.PASSIVES (names/icons, shared with Story)
  merged with `tuning.js` PASSIVE_TUNE (max/desc/apply, Snack only). Now VS
  values at 5 levels: BATTERY +10% (Spinach), FAN -8% (Empty Tome), SHOES
  +10% (Wings), SERVO +10% (Candelabrador, was 12% x3), LENS +10% (Bracer,
  was 15% x3), SLOW COOKER +10% (Spellbinder, was 25% x3), APRON +1 armor
  x5, MAGNET compounding to ~4x (Attractorb), LEFTOVERS = +20% max HP per
  rank multiplicative (Hollow Heart). New Snack-only WARM SOUP (+0.2 HP/s
  x5, Pummarola) in the starting pool (old saves get it on load); Story's
  LEFTOVERS and every Story value are unchanged. 77/77; Story bot clean.

- **2026-11-14 - v0.80.9: VS PARITY phase 3 - level walls.** XP_SPIKES now VS's
  +600 at 20 / +2400 at 40, with VS's bridge: while you're on a wall level
  every gem counts x(1 + WALL_GROWTH 1.0), so the big bar fills fast instead
  of stalling (time on a wall ~ the old 300/1200 without a bridge). A
  "BIG LEVEL! XP x2" call marks it. Acceptance 76/76.

- **2026-11-14 - v0.80.8: VS PARITY phase 2 - waves.** `tuning.js` WAVES replace
  WAVE_ROWS: per minute an on-screen MINIMUM (refilled at once, 6/frame), a
  trickle (`per` every `int` s) up to a `max` (without it every minute sat
  at the 300 cap), a stepped toughness `hp`/`dmg` (tougher versions arrive
  and are drawn up to 25% bigger) and cast weights. Per-minute HP/damage
  creep is OFF (VS has none). The density follows Mad Forest compressed
  x0.5: spikes (5 the big swarm, 7 the boss, 11-12 the flood, 14 the last
  crowd) with breathers after. Golden elites follow VS's ~13 minute
  bosses (14 now, was 7) and their HP = tier base x stage x max(8, your
  level) like VS minute bosses. Rings = bat swarms / flower walls.
  Fresh-save bots: deaths 5:46-11:07 (median ~8.5 min), one clear; the
  rest of the player-power phases come next, then a phase 7 retune.

- **2026-11-14 - v0.80.7: VS PARITY phase 1 - the tuning file.** Mark: "tune our
  abilities, gameplay, progression and player development to be very
  similar" to Vampire Survivors (all 7 phases, in order; no wiki access, so
  the reference stays as researched). New `docs/VS_REFERENCE.md` (VS numbers,
  sources, verification tags) and `docs/VS_PARITY.md` (side-by-side, gaps,
  plan). New `src/snack/tuning.js` holds EVERY Snack knob (run, XP, enemy
  growth, waves, events, boss, overtime, per-stage tune, chests, crates,
  prices) with the VS value beside each; `data.js` is content only and
  stage rows get mods/otSpeed/gate from `STAGE_TUNE` at load. Snack's enemy
  growth is its own copy (`ENEMY_HP_PER_MIN`), Story keeps PC.TIMESCALE.
  No gameplay change (74/74, bot unchanged). Next: phase 2, waves.

- **2026-11-14 - v0.80.6: the extensive sweep** (Mark: "extensive bug sweep,
  lint sweep... make sure it feels fair, progresses well, not too much too
  soon"). Strict ES5 lint (clean: only dead locals + harmless per-branch
  redeclares), 3 code reviews (UI/input/saves, world/story content, recent
  changes + Snack data), Snack CAREER bots (a kid's progression: newest
  stage, rotate owned heroes, buy cheapest; 6 careers x 14-25 runs), and an
  HONEST Story pilot (A* walking, no teleport, takes damage, retries).
  * **Progression (Snack) - the big fixes:**
    - Stage HP was a cliff: each district's roster is already tougher, and
      `enemyHp` 1.0/1.1/1.2/1.32/1.45 stacked on top - effective HP from
      minute 0 was 32/37/47/75/70 (Labs 2.3x Main Street). Careers died in
      the Labs 15-21 runs straight. Now 1.0/1.1/1.1/0.85/1.15 = a ramp
      ~1.0/1.15/1.35/1.5/1.7x.
    - XP: `GEM_VALUE` 4 -> 3. Once gems stopped orbiting uncollected
      (v0.80.2) first runs hit LV 21-41 and gates flew open.
    - Shop: `PRICE_SCALE` 0.5 on PowerUps (base AND the 1.1^n fee). VS
      prices assume VS gold; our runs bank ~130, so the shop stalled at
      ~10 ranks by run 10 / 13 by run 20 (sim). Now ~16 / ~20 / 27 at 40.
    - Unlock flood: hero signatures 5 -> 8 min (always landed with Survive
      5), Pop 100 -> 250. Run 1 still gives 7-15 on a strong run (VS-like).
    - After (careers E/F): Park run 1-3, Suburbs run 4-5, Labs run 5-7,
      Underground ~run 8; Labs runs LV 29-59 and 100-600 gold; steady buys.
  * **Overtime hand-off (review):** the boss holds untouchable + scriptless
    through the 2.6s celebration, then `Boss.settle()` makes the reaper
    visible/grounded with puddles/shots cleared (a burrowed Broccolisk or
    dived Gloop King stayed INVISIBLE; Cake froze mid-leap); a late boss
    kill can't delete the reaper; quiet respawn (no APPEARS overlap), no
    fake damage numbers; AMAZING GRACE knocks the reaper 420px back; chase
    speed follows zone slows and `stage.otSpeed` (maze maps 0.85); live
    golden snacks drop their chest at 15:00; `markCleared` writes the stage
    card at 15:00.
  * **UI/input/saves:** resize/rotation/itch-fullscreen rebuilds menus (runs,
    cutscenes, Story results and the map letterbox until they end; the title
    skips its intro on a rebuild); Sal's Corner Store prices in TECH (it
    charges TECH) and the door prompts name the right currency; the hidden
    door button no longer eats joystick/dialogue taps in every mission;
    Snack lists keep scroll on tap (landscape picked the wrong stage);
    landscape layouts for the Snack pause, district map, Upgrade Station and
    Story results; tab-hidden music pause on EVERY screen (audio.js);
    steering taps can't pick level-up cards (450ms) or results buttons
    (700ms); the options slider releases off-canvas; the joystick drops on
    pause/resume; rescued heroes and gold survive blocked storage; a corrupt
    Snack save field resets instead of locking Snack Attack out.
  * **World/story:** enemies no longer spawn inside rock (Tower/Sewers snap
    to carved floor); Labs forklifts filed in every chunk they overlap;
    Carlos's cage on open floor; stage 5 kid lines play 1st/2nd/3rd
    (`linesInOrder`); "four signals" (was five); no spaced-hyphen dashes.
  * **Story fairness (honest pilot, partial - a container restart cut it):**
    stage 1 won 3:47 (min HP 34), stage 2 won 2:44 (min HP 22), stage 3
    (Broccolisk) 2 deaths then a win at 2 HP - the first real spike; losses
    still pay TECH. Every objective on every map is reachable on foot
    except the Tower climb (floors). Central spawn sits in a footprint
    (pushed out on frame 1; harmless).
  * **Tools:** the career bot and honest pilot live in the scratchpad (not
    committed); `tools/snack_bot.js` / `tools/story_bot.js` unchanged.
  * Acceptance **74/74** (overtime hand-off, corrupt save, door zone, list
    scroll + store currency added).

- **2026-11-13 - v0.80.5: music stacking fixed** (Mark: "in the beginning it
  plays like 2 or 3 songs").
  * **Cause:** `PC.audio.startMusic` fades the old track by lowering its
    volume and only paused it once the volume reached zero. iOS Safari
    ignores element volume, so on iPhone/iPad the old track never got
    quiet and never stopped: title kept playing under the intro cutscene's
    story music, then the mission map's menu music joined (3 songs).
    Reproduced headless by making `volume` read-only.
  * **Fix (audio.js):** the old track is always paused (and its source
    released) 650ms after a switch, whatever its volume did. Two related
    fixes: a late play()/error callback from a REPLACED track no longer
    clears `curSet` (the next tap would restart the music on a random
    track), and returning to the tab no longer restarts music that
    `stopMusic` had stopped.
  * Checked desktop, iOS-like, and iOS-like with music blocked until the
    first tap, over title -> STORY -> intro -> mission map -> title ->
    SNACK ATTACK -> run -> pause -> tab hide/show: one track at every step.
  * **Known, not changed:** on iPhone the music always plays at full
    volume (iOS ignores element volume), so the MUSIC slider does nothing
    there. Fix = route the MP3 through the Web Audio music bus, BUT iOS
    mutes Web Audio with the silent switch, so music would then go silent
    in silent mode (today only the sound effects do). Mark's call.
  * Acceptance **70/70** (2 new music checks).

- **2026-11-10 - v0.80.4: OVERTIME (the Reaper beat), MEGA RESIZER nerf,
  piercing fix everywhere.** Mark: "run all of that, implement it."
  * **OVERTIME** (`PC.SNACK.OVERTIME` in data.js, all TUNABLE): at 15:00
    the clear is BANKED on the spot (achievements + save, so quitting or
    closing the tab can't lose it), "YOU SURVIVED!" plays for 2.6s, then
    the district boss SUPERSIZES (x1.45, purple bar), or comes back if
    you beat it earlier. It can't be hurt (hits only flash), drops its
    script for a straight chase at 0.70x YOUR move speed +0.06 every 5s
    (faster than you after ~25s), and one touch knocks you out (AMAZING
    GRACE still saves once). Waves keep coming at the 14:00 row. +5 gold
    every 5s survived. The HUD timer counts "+0:23" in purple; results
    show "OVERTIME +m:ss (+N GOLD)"; the stage card keeps your best
    ("OT +m:ss", `records[stage].ot`). Pause works in overtime; the map
    does not. A death in overtime is still a CLEAR (VS: death and
    victory are not exclusive).
  * **MEGA RESIZER** dmg 40 -> 22, cd 0.35 -> 0.42 (3 bolts, pierce 3
    kept). Late-build boss DPS was 1,447 vs 494 for the rank-8 base and
    264 for BUFFET BLASTER (the best other evolution); now ~1.35x its
    base. Shared with Story (evolutions are rare there).
  * **Piercing bolts hit a boss once per pass in Story too** (v0.80.3 was
    Snack only). Story's card pool has no piercing weapon and the Garage
    caps the Resizer at level 4 (no pierce), so only a carded level-5
    Resizer is affected: no Story retune needed.
  * **Found, not changed (next call for Mark):** 4 of 6 signature weapons
    (Vic's Sentry Bot, Carlos's Comet, Nayah's Haymaker, Kevin's Strike)
    target regular snacks only and barely touch a boss, while Danny's
    Resizer aims at the boss - so even after the nerf Danny out-damages
    everyone on bosses (the rank-8 base Resizer alone is ~2x BUFFET
    BLASTER). Letting signatures target the boss would even the heroes.
  * Acceptance **68/68** (the 15:00 test now checks the clear is banked
    before the run ends; a new OVERTIME test covers immunity, the speed
    ramp, the gold, and a death ending as a clear with best OT saved).

- **2026-11-10 - v0.80.3: the district boss is something you SURVIVE first.**
  Mark: "like in Vampire Survivors, you're not meant to beat the boss for a
  long while... the Reaper doesn't lose... you get a lot of upgrades and
  you're able to survive him."
  * **Measured before** (real-time duel, invincible hero standing at the
    boss): a typical 7:30 build (4 weapons at rank 4) killed Big Frank in
    15-28s and the Gloop King in 28-52s; evolved builds in 7-16s. The bot's
    Danny killed Frank 27s after he spawned. A speed bump, not a test.
  * **Now:** [VS] boss HP scales with the player's level when it spawns:
    story HP x `BOSS_HP_PER_LEVEL` 0.8 x max(12, level) (data.js, TUNABLE).
    Frank at level 20 = 48,000; Gloop King at 20 = 89,600. A "SURVIVE
    <BOSS>!" call follows the APPEARS banner, and reaching 15:00 with the
    boss alive reads "YOU OUTLASTED <BOSS>!" (it used to vanish silently).
    Killing it still drops the big chest, now a real late-run feat.
  * **Bot check (fresh saves):** nobody killed a boss; the strongest run
    (Danny, level 35, two evolutions) took Frank 84,000 -> 51,600 by 15:00.
    The bot kites rather than focuses, so a focused player with shop
    power-ups should get a late kill. Tune with the two constants.
  * **Fixed (Snack only):** a piercing bolt hit the boss EVERY frame it
    overlapped (pierce-3 = up to 4 hits); Danny's evolved build did 6,157
    boss DPS vs ~380 for every other hero. Now one hit per pass (0.25s
    per-bullet throttle, so a boomerang still hits out and back).
  * **Open, for Mark:**
    - The same multi-hit exists in Story boss fights; Story's boss HP
      (0.42 ease) was tuned with it, so it was left alone.
    - MEGA RESIZER is still ~4.7x any other evolved build (1,801 vs ~380
      DPS): dmg 40, 3 bolts, cd 0.35 vs base L5 24 / 2 / 0.56. Evolutions
      are shared with Story, so not retuned without a call.
    - 15:00 is still a victory screen. The VS ending is the Reaper: at
      the timer an unbeatable pursuer arrives, the clear is already
      banked, and you survive as long as you can. Not built yet.
  * Acceptance **67/67** (3 new boss checks).

- **2026-11-10 - v0.80.2: preliminary bug sweep (Mark: "simulate the game
  from the code... make sure the code goes where it needs to").**
  * **How:** strict-ES5 eslint (no-undef etc.) over all 28k lines; three
    independent code-read reviews (Story, Snack, combat) with id
    cross-check scripts; the Snack bot on all 5 stages x 6 heroes; a
    real-time hero comparison; and a NEW Story autopilot,
    `tools/story_bot.js`, that plays the whole campaign from the title
    button through every cutscene, debrief, Upgrade Station, brief and
    the Hydro-Drill gate. It now clears all 8 stages with 0 page errors
    in ~2.5 minutes (it arrived at the drill gate with $434-468, so the
    gate is affordable without grinding).
  * **Biggest class - run state leaking between runs.** Phaser keeps ONE
    PC_Game object; `create()` now resets: time.timeScale (a boss kill
    then a quick quit/death left the next run, Story included, at 0.4x
    timers), bossSlow/armSlow (dying in goop left you at 55-60% speed),
    goldMult and reviveCharges (LUCKY SPOON compounded 1.5x/2.25x/3.4x,
    AMAZING GRACE stacked, both leaked into Snack), MUSTARD SEED (free
    Snack level), the boss-hit cooldown clocks (whisk/microwave/beam/
    lasso did no boss damage on a retry), `_statsRecorded` (lifetime
    stats only counted the first run per page load), banish mode.
  * **Combat:** RISTRETTO RAILGUN fired every frame (now 0.45s x cd);
    the spatial hash handed already-killed enemies to weapons and to
    contact damage; vacuumed gems/coins overshot the player forever (and
    flying coins expired at 12s); Salt aura never hurt bosses; Lasso,
    Microwave (boss) and Ketchup puddles skipped `mastery` (Snack ranks
    6-8, owner bonus); ally spread shots left foes alive at 0 HP;
    recycled enemies kept seasoned/shrink/quest tags, and the pool-full
    recycler could delete a golden elite (its chest) or a quest target
    (now last resort, and a recycled quest target leaves the count);
    Sentry Bot bursts chased a dead target's recycled slot.
  * **Snack:** Danny/Nayah XP kit bonus ignored in Snack; crate Lucky
    Penny luck wiped by the LUCKY PENNY item; a chest could open on top
    of level-up cards in the same frame; the 4th luck card had no hotkey;
    the map could open over a chest/pause/clear; a clear reported 15:03.
  * **Story:** Vic's tutorial replayed after every reload (`tutorialSeen`
    saved, never loaded); the LAST fetch/switch line was replaced unread
    by the done line (4 stages); results and the mission strip showed
    the whole wallet as "GOLD +"; Nayah's (and Carlos's) rescue cage
    stood 400-660px from where the rescue triggers, in sewer rock; the
    finale had no `name` (blank map subtitle).
  * **Garage:** the PC_Garage screen (where the stage 7 gate sends you)
    priced and lit everything in TECH but charges GOLD - the drill read
    "300 TP"; now gold throughout. Its next-upgrade text said "Power up!"
    for 4 heroes (constructors threw on the stand-in scene).
  * **itch, storage blocked:** Story gold read 0 forever, so nothing could
    be bought and stage 7 was unreachable that session. PC.meta now keeps
    an in-memory wallet (`setGold`), and pickups write through it.
  * **Perf:** spatial hash keys are integers (were a new string per
    insert AND per query, thousands a frame).
  * Lint leftovers fixed: an implicit global in world_sewer.js, a
    shadowed `ox` in mapview.js.
  * **Not fixed (low impact, logged):** tweened/delayed damage (ketchup
    shells, strike bombs, comets) can land during a card/chest/dialogue
    pause; a comet re-tracks a dead target's recycled slot; per-frame
    closure/object allocations in bullets.update, ground.resolveCircle
    and homing scans; Story banks lifetime stats at the mid-mission boss
    kill, so kills after it are not counted.
  * **Bot note:** the Snack bot runs the world faster than the scene
    clock, so delayed-impact weapons (Carlos's comets) look useless in
    bot runs. At real speed Carlos is the strongest starter. Balance was
    NOT retuned in this pass.
  * Acceptance is **64/64** (11 new sweep regressions + 2 new itch checks).

- **2026-11-10 - v0.80.1: OPTIONS is back (settings regression fixed).**
  * New `src/scenes/options.js`: `PC.OptionsPanel.open(scene, { onClose })`,
    one overlay with MUSIC and SOUND FX sliders (drag or tap, % readout)
    and a DAMAGE NUMBERS on/off row, saved through `PC.audio` and
    `PC.setDmgNumbers` (both already storage-guarded). DONE or Esc closes.
    In `PC_Game` it attaches to the camera-pinned `scene.ui` container and
    converts taps into that container's space.
  * Opened from: the title menu (OPTIONS under SNACK ATTACK), the SNACK
    ATTACK hub (OPTIONS above BACK), the in-run Snack pause (now
    RESUME / OPTIONS / QUIT RUN), and the district map, which is the Story
    pause (its footer is now RESUME | OPTIONS). Esc closes OPTIONS first,
    then the pause or map.
  * **Also fixed:** the Snack hub overflowed in landscape (logical H is
    only K(312) at 1280x720, so BACK sat off screen even in v0.80.0). When
    `H < K(410)` and wide, the logo goes left and the buttons right.
  * Tests: acceptance is now **53/53** (5 new OPTIONS checks: title open and
    DONE, hub saves volumes + damage numbers, pause Esc order, map Esc order, landscape
    buttons on screen; the blocked-storage pass also drives the panel).
    A real-mouse slider-drag harness passed 28/28 in portrait and landscape.

- **2026-11-10 - template gap audit + the Sound Bible (no code change).**
  * ~~REGRESSION to fix first~~ (fixed in v0.80.1): the only settings UI
    (music volume, damage numbers) lived on the old Rush hero select
    (`PC_Select`, `[ SETTINGS ]`), which v0.80.0 made unreachable.
  * **Gaps vs the VS template, biggest first:** Arcana cards (+ the 5:30 /
    10:30 Arcana bosses for 15-min runs); modes (Hurry, Hyper, Inverse,
    Endless) and Limit Break; relics (1 of ~12: map / bestiary / Arcana /
    mode relics missing; the region MAP button works in Snack without one);
    Collection page, secrets, per-hero x per-stage clear grid, hero level
    feats; per-hero level traits (kits are static); weapon UNIONS; floor
    passives that can exceed 6 slots and in-world character coffins;
    stage-specific wave tables (all five stages share one row template
    mapped to their rosters); ranks 6-8 are generic +power, not per-weapon
    data; no uniform weapon stat interface; 6 of 13 passives cap below 5;
    no temporary growth boost after the level 20/40 walls; achievements
    show done/not done but no progress counters or staged reveal; no
    in-game run telemetry (damage per weapon, peak enemies, frame time);
    no deterministic RNG seed; only 6 heroes and 1 elite type per stage
    (template launch: 12-18 heroes, 15-25 elites/bosses); stage select
    does not show stage modifiers; results lack damage per weapon.
  * **Deliberate deviations (Mark's calls / kid-tuning):** 15:00 runs,
    gates 20/30/40/50, separate save, victory instead of the Reaper,
    stages are the five story districts (no vertical or arena stage).
  * **THE SOUND BIBLE** (https://claude.ai/artifact/Y1XRXXDZHTLM4dyRpBPbRJ):
    35 cue sheets (menus, cinematic moods, 6 district sets, every boss +
    CHOMP per phase, Snack hub + 5 stage loops, 11 stingers), four shared
    melodies, delivery spec, prompts. File names there are the hookup
    plan: drop-ins replace existing keys; `cue_*`, `boss_<name>`,
    `chomp_p1-3`, `snack_*`, `sting_*` need a line in audio.js TRACKS and
    the call site (today every cutscene mood plays `story.mp3`; all
    district bosses share `boss_a/b`).

- **2026-11-10 - v0.80.0: SNACK ATTACK, the survivors mode.** Mark sent
  *Vampire_Survivors_Game_Template.md* ("everything we've built can stay as
  a story mode, but make the Vampire Survivors game part based on the
  file"). His three calls: **15-minute runs** (not the template's 30),
  **a separate save** from Story, the title button reads **SNACK ATTACK**
  (it replaces RUSH MODE; the old quick-run code is unreachable but kept).
  * **What's in (template Milestones A + B):** 15:00 runs that clear on
    the timer; 6 weapons + 6 items; 8 weapon ranks (1-5 each weapon's own
    levels, 6-8 scale `mastery` +15/+32/+50% and trim cooldown once); the
    template XP curve (5, +10/level to 20, +13 to 40, +16 after, walls at
    20 and 40); 3-card drafts (+1 card on a luck roll) from the UNLOCKED
    pool only, never an evolution card; REROLL / SKIP / BANISH bought in
    the shop; fallback gold/snack when everything is maxed; authored
    per-minute wave rows + timed set pieces (golden elites at 1:00, 3:00,
    5:00, 9:00, 10:00, 12:00, 12:02; rings; the district boss at 7:30);
    elite and boss CHESTS with 1/3/5 rewards that upgrade what you carry,
    and EVOLUTION only from an eligible chest (elites from 5:00, every boss)
    for a rank-8 weapon + its partner item, one per chest; five stages on
    the existing maps (Main Street = endless city, then Park / Suburbs /
    Labs / Underground) gated at level 20/30/40/50 reached DURING a run of
    the stage before; 6 heroes (Danny owned; Vic $10, Josh $100, Kevin $500
    for sale; Carlos and Nayah earned then bought) at base x (1 + 10% per
    hero bought); 19 gold PowerUps with the template's fee formula and
    REFUND ALL; 70 achievements (39 hand-written + 5 stage clears + 26
    evolutions generated from data) that drip every locked weapon, item,
    stage and hero; crate prizes (coin, coin bag, medkit, Snack Vacuum,
    Snack Bomb, Freeze Bell, Lucky Penny); one RELIC (the Recipe Book in
    Adventure Park, shows recipes in PAUSE); edge arrows to unreached
    chests; unlock toasts; pause (build, recipes, quit); results desk with
    new unlocks; hub / heroes / stages / power-ups / unlocks menus.
  * **Code:** `src/snack/` data.js (all content + [TUNABLE] numbers),
    achievements.js, profile.js (`portioncontrol.snack`, atomic save,
    exactly-once rewards, migration), unlocks.js (run + lifetime counters),
    draft.js, chest.js, run.js (`PC.SnackRun` owns the run), and
    `src/scenes/snack.js`. `PC_Game` branches on `this.snack` in a
    handful of places; Story and the arena keep their exact paths. New
    passives LUCKY PENNY / GOLD STAR / COIN JAR are `snackOnly` (kept out
    of Story drafts). Enemy pool gained `elite` / `fam` / `scaleK` and the
    Freeze Bell hold. `showCards` refuses to open under a Snack overlay;
    `releaseHold()` opens queued level-ups when the overlay closes.
  * **Bugs fixed along the way:** (1) STORY POWER-UPS DID NOTHING: Story's
    `applyAll` raised heroDmg / heroCd / heroSpd after the kit had copied
    them into the live multipliers, so BIGGER MUSCLES, QUICK HANDS and
    RUNNING START were no-ops unless a damage card recomputed them (now
    re-synced; covered by a test). (2) Thorn Seeds ignored `mastery`.
    (3) Regen kept healing during the level-up pause.
  * **Balance (tools/snack_bot.js, 30+ bot runs):** fresh saves now die
    around 7-12 min at level 13-29 for 8-154 gold (avg ~85); about 1 in 4
    runs clears Main Street; the Park opens within the first few runs;
    the first 200-gold PowerUp after 2-3 runs. Kill coins taper with the
    run's pop count so a snowballing clear no longer pays 1,500 gold.
  * **Tests:** `node tests/snack_acceptance.js` = the template's section 23
    as 48 checks, all passing (start state, drafts, slots, ranks, chests,
    evolutions, gates, exactly-once rewards, prices, refund, migration,
    save separation both ways, the Story fix, blocked storage).
  * **Not built yet (template Milestone C):** Arcana cards, Hurry / Hyper
    / Inverse / Endless modes, Limit Break, more relics (map, bestiary),
    collection page, secrets, per-hero level traits. Bot balance is a
    first pass; a human playtest should set the real feel.
  * **Store kit:** PAGE.md copy updated for SNACK ATTACK. `03_swarm` and
    `06_levelup` screenshots still show the old Rush 4+4 tray; retake.

- **2026-11-10 - v0.79.0: SPLIT OUT + ITCH.IO LAUNCH PREP.** Mark: "split
  the Vampire Survivors homage from the platformer into another branch and
  prepare it for an itch.io launch."
  * **New home: `claude/portion-control-standalone`.** Made with
    `git subtree split --prefix=games/portion-control` from
    `claude/portion-control-vslice` @ 74b27f8, so the repo root is now the
    game root and all 171 game commits are kept; the platformer is not on
    this branch. Paths in `tools/` resolve from their own location now.
    (Older entries below say `games/portion-control/...`; on this branch
    that is simply the repo root.)
  * **Release gating (`PC.RELEASE = true`, config.js).** Dev mode is
    `?dev=1` only, never sticky, and the 5-tap version-stamp toggle is off
    (it gave 50,000 gold). Gated behind DEV_MODE: the G (gallery) and T
    (stress) hotkeys desktop players would hit, `?gallery`, `?stress`,
    `?roof`, `?chomptest`, `?chomp=art`, `?unlock`, and the BOSS ARENA pad
    on the mission map.
  * **itch iframe bug fixed:** `pickups.js` read localStorage outside a
    try. itch serves the game in a cross-site iframe, and browsers that
    block third-party storage throw on access, which would have crashed
    every mission start. Verified in a sim with storage forced to throw.
  * **Level-up cards fixed:** title / NEW! tag / description were centred
    on fixed offsets, so a 2-line title plus 3-line description collided.
    Cards are taller and lines stack by measured height, with the
    description font stepping down if needed. Checked: 120 random draws at
    480x854, 390x844 and 1280x720, zero overlaps.
  * **Page hardening (index.html):** title + meta description, no
    pull-to-refresh/long-press/selection, context menu off, noscript note.
  * **Build:** `tools/build_itch.sh` -> `dist/portion-control-<ver>-itch.zip`
    (index.html at zip root; only index/version/src/vendor/assets/CREDITS;
    refuses to build if PC_BUILD and version.json disagree). v0.79.0:
    389 files, 28 MB unpacked, 25 MB zipped. `dist/` is gitignored.
  * **itch sim (passed):** zip unpacked under a CDN-style
    `/html/<id>/` path on one origin, embedded at 480x854 in an iframe on a
    different site. Title -> intro -> mission 1 -> complete -> team link ->
    Upgrade Station -> next brief: zero page errors, zero 404s, no
    version.json reload loop; same run with storage throwing; `?roof=1&unlock=1`
    ignored.
  * **Launch kit in `itch/`:** `PAGE.md` (page copy, embed settings
    450x800 portrait + mobile friendly + fullscreen button, tags, the
    required Generative AI disclosure, pre-publish checklist), cover
    (630x500 and 2x), nine 960x1708 screenshots. `CREDITS.txt` ships in the
    zip with Phaser's MIT notice. `README.md` and `CLAUDE.md` added.
  * **Open for Mark:** (1) Vic's portrait/sprite wear a **NASA** patch;
    NASA's name and insignia are protected, so regenerate with an invented
    agency before selling. (2) Credits wording in `CREDITS.txt`.
    (3) The stage-1 debrief line "every mission, your gear picks its own
    upgrades from what drops" overstates story mode, which has NO mid-run
    level-ups by design (XP banks into TECH); the random card picks are
    Rush Mode only, and the v0.76 XP-curve easing only affects Rush.
    (4) Human playtest of the itch preview on a phone before Public.

- **2026-09-02 - v0.73.0 -> v0.78.0: MARK'S PLAYTHROUGH PATCH (the big
  list, stopped at the park mission).** Six ships, one per workstream.
  Every item on the list is in; the "apply to the rest of the game"
  half is mostly already true (park/suburbs/labs/sewers/tower all had
  layout-engine set pieces; Central was the odd one out).
  * **v0.73.0 quick fixes.** All 53 em dashes purged from dialogue
    (missions 1-7, scripts, quest chant lines). `PC.RENDER.BASE` 400 ->
    440 (10% zoom out). Danny's Resizer cd 0.55 -> 0.69 (25% slower;
    level-4 step 0.45 -> 0.56). Vic's Sentry Bot bursts 1.1 -> 1.5s
    (L2 0.85 -> 1.15), deployed turret 0.25 -> 0.42s. DEPLOY button
    sits a full MAP-button height above the MAP pad, radius 20 -> 25,
    positioned from PC.SAFE/uiK. **Corner start root cause**: the camera
    follow began while the player sprite was still at (0,0), so the
    lerp opened on the map corner and panned to the spawn; the sprite is
    now placed and the camera snapped BEFORE startFollow (game.js).
    Coins redrawn as minted coins (rim, inset ring, pixel $, highlight)
    and they spin while idle (pickups.js).
  * **v0.74.0 newscast.** CRT power-on is a centred graphics redraw
    (a tweened Rectangle grew from its corner - that was the "off
    screen" bug). The story-graphic inset is a real PiP (`_paintPip`:
    framed window + label strip; kinds 'ray' / 'anchor' / any
    portrait). The Ray is a FOUNTAIN: `floodburst` runs a looping
    emitter (capped at ~26 live stills, freed on landing) until the
    footage changes; `clearFootage` kills it; the emitter glow throbs
    in update(). **Day 2 returns to the desk** (`news_desk_danny`: Danny
    in the PiP) and then flips to `danny_live` (Danny big in the garage,
    anchor in the PiP) with a new line calling every teammate by name.
    Scripts.js beats rewritten accordingly.
  * **v0.75.0 Central District set pieces** (region.js id branches):
    City Hall = capitol (limestone wings, pink-granite dome on a
    columned drum, colonnade, grand stair with red carpet, flags);
    Bloom Tower = stepped high-rise (4 setback tiers with deep shadow,
    pink window bands, rooftop garden + helipad, spire beacon, B
    mark); Garage (corrugated roof, skylight strip, dish, cyan antenna
    masts, SD bolt, tyres/crates, wide roll-up door, oil stain); Sal's
    (rooftop marquee billboard, giant cup mascot, string lights,
    green scalloped awning, produce crates); Diner (chrome banded
    roof, neon EAT sign box, hot-dog pole sign, checkerboard band,
    booth windows, jukebox glow); Frostbite Bank (frost panels, huge
    vault dial, giant $ and snowflake, HVAC, colonnade, icicles, lit
    holding pad). **THE SUBSTATION is an OPEN fenced yard now**
    (`_substationLayout/_substationSolids/_paintSubstation`): 3 rows
    of transformer units with walking gaps and a clear centre aisle
    (the defend pad), lattice pylons with sagging wires, bus bars,
    control shed, chain-link fence with a south gate + DANGER sign.
    Its furniture is COLLISION via `region.extras` (new hook in
    chunkSolids). **Central Plaza has a RING ROAD** (kerbs, asphalt,
    dashed centre line following the organic outline, crosswalk stubs
    at the street mouths, inner sidewalk ring, raised terrace with a
    shadowed riser, lamp posts). **Vic's cage stands at the bank door
    from mission start** with her greyed inside (quest.js constructor);
    `rescueSequence` cracks that same cage.
  * **v0.76.0 THE LINEAR LOOP.** mission complete -> `PC_Cutscene`
    mode 'comms' (TEAM LINK: big facing portraits, speaker lights up
    and leans in, others dim; cast of 2-3, surprise speakers take the
    centre slot) -> `PC_Upgrade` (UPGRADE STATION, new scene: PASSIVES
    tab = PC.POWERUPS priced in TECH; GEAR tab = every hero's signature
    rank + gadgets priced in GOLD; payout strip; NEXT MISSION) ->
    `PC_Missions` with `autoBrief` opening the next brief. Debrief
    scripts live in `src/data/story/debriefs.js` (stage1..7); stage1
    carries Vic's worked TECH/GOLD example; stage6/7 plant WHY THE
    TOWER (every district feeds power up one line to the roof; the
    Ray is growing a body there; the only route past the flood is
    Nayah's tunnels into the lobby). **ECONOMY FLIPPED per Mark**:
    TECH -> passives (costs /5), GOLD -> gear (garage ranks 120/240/
    400, Hydro-Drill $300). Mission Board landmark removed from map1;
    freeroam.js dropped from the loader (file kept, unused). Old
    PC_Shop / PC_Garage scenes still exist but nothing routes to them.
    Tutorial pad page 5 + Vic's radio line teach the new split. Finale
    results card reads ADVENTURE CITY SAVED with the six portraits. XP
    curve eased (FIRST 5 -> 7, CURVE_MULT 1.30 -> 1.36) for "abilities
    too fast". Chain finale blurb rewritten.
  * **v0.77.0 MUSIC SETS.** 19 of Mark's platformer tracks copied into
    assets/music as sets: city(3) park suburb labs sewer tower boss
    chomp story title menu results gameover. `PC.audio.startMusic(set)`
    is idempotent per set and crossfades between sets; a refused
    pre-gesture play() no longer triggers the synth (unlock replays the
    wanted set). Hooks: game.js create picks the set from
    `region.def.fabric`; spawnBoss -> 'boss'; CHOMP (confront.js +
    retry) -> 'chomp'; title/missions/upgrade/results/gameover; cutscene
    `music` beats play the story track (synth pads only if the MP3 is
    missing). Verified: every set switches, every MP3 200s.
  * **v0.78.0 MISSION AUDIT.** Stage 1 fuses, stage 4 crates and stage
    5 kids are HOLD-to-take under guard swarms; stage 2 boosters became
    an ORDERED relay sequence (garage -> city hall -> tower); stage 3
    vents are an ordered sequence (greenhouse first, as Vic says).
    Nayah's "suicidal" line sanitized.
  * **Harness notes**: scratchpad probes (all fresh-page, WebGL denied,
    402x874): probe-start, probe-cutscene, probe-landmarks (teleport +
    zoom per lot), probe-flow (force `quest.complete()` -> debrief ->
    upgrade buys -> auto brief), probe-music, probe-missions. Git MUST
    run from the repo root (`games/portion-control` cwd breaks
    pathspecs).
  * **Open**: Mark to review all new copy (debriefs, relay/vent lines,
    Danny's team call-out); the economy numbers are a first cut; the
    old shop/garage scenes can be deleted once nothing else needs them.

- **2026-08-08 - v0.72.0: VIBRANT FROSTING, BIGGER BOSSES, GLOOP'S BAD
  FRAMES CUT.** Mark: "make sure the cake's frosting attack is vibrant
  multicolor; the vending machine should be much bigger; goop's attack
  frames are bad, don't use, and make him bigger; then update all our
  essential files."
  * **THE FROSTING BUG - AND THE GATE THAT HID IT.** The v0.65 "make it
    multicoloured" change set a per-blob TINT... on `fx_puddle` art that
    is painted KETCHUP RED, and Phaser tint MULTIPLIES. Cyan x red =
    muddy red. The frosting had never actually been multicoloured on
    screen, and **my gate passed it anyway because it asserted
    `img.tintTopLeft` - the tint NUMBER, not the rendered pixel.** Same
    class of mistake as the invisible Gloop King (asserting
    `sprite.visible`). Fixes:
    - 'slow' puddles are now DRAWN in the gfx layer (deep pool +
      full-opacity core + highlight) in their true colour; only Frank's
      damage puddles still use the red art, where red is correct. This
      also fixes the gloop slick, which had been muddy-red too.
    - Palette went pastel -> CANDY: hot pink / yellow / cyan / green /
      purple / orange. Sprinkles doubled to 14 per puddle, bigger, full
      opacity, white added.
    - Sprinkles are gated on `party` (an array tint = frosting), so the
      sewer slick never gets birthday sprinkles.
    - **The gate now samples REAL CANVAS PIXELS** in a ring around each
      puddle: >=80% must be vivid (channel spread >=60, brightness
      >=110) across >=2 distinct hue buckets. Verified live:
      15 samples, 14 vivid, 2 hues.
  * **VENDING BEHEMOTH baseS 1.75 -> 2.35** (much bigger; hitbox
    untouched).
  * **GLOOP KING baseS 1.45 -> 2.05**, and his `anims` map is GONE -
    the rejected v3 attack frames are DELETED from disk, the manifest
    and PC.ASSETS rather than left dead in the atlas. Every state now
    plays his good 6-frame walk cycle; his channel/erupt reads come
    from the code poses already in his script (vent sag, spiral lean,
    erupt stretch). Gate asserts the frames are absent AND that
    `PC.BOSSES.gloopKing.anims` is undefined.
  * **ESSENTIAL FILES UPDATED**: PIXELLAB.md gains a ★ PROVEN RECIPE
    section for the v3 boss pipeline (exact call sequence, the 6-frames
    -in-a-4-frame-request quirk, pad-never-scale, valid template ids,
    library persistence, the proxy-reset/double-bill trap, and what
    three failed approaches looked like). COMPENDIUM.md's boss art rule
    now reads 4- OR 6-frame with `walkFrames` declaring it.
  * All four suites GREEN: district-bosses (19 checks), arena, ending,
    roof-fight.


- **2026-08-08 - v0.71.0: BIGGER MACHINE, THE OLD CUPCAKE, AND IT
  HOPS.** Mark: "increase the size of the vending machine and let's go
  back to the previous cake and have the cake jump instead of walk."
  * Vending Behemoth baseS 1.45 -> 1.75 (hitbox unchanged).
  * Cake art REVERTED to the v0.69 frames (git checkout from 66f67a6 -
    the approved striped-wrapper cupcake identity, 4-frame set); the
    v3 cake render is retired but its character stays in the PixelLab
    library if ever wanted. assets/manifest/def all back to 4 frames
    for cake; vend + gloop keep their 6-frame v3 cycles.
  * **THE HOP** (Cake script, 'active'): locomotion in LEAPS - 0.38s
    grounded coil (squash builds), 0.42s airborne arc toward the
    player (b.hopY lifts the BODY 46px while the chassis shadow stays
    grounded - that split sells the height), landing thud (shake +
    dust + splat). Ground covered per cycle matches the old drift
    speed exactly (hv = spd * 1.9), so the fight's balance is
    untouched; after the 60% split the hops get faster for free.
  * Chassis: scripts may set `b.hopY`; sprite position adds it, shadow
    ignores it.
  * Gate: hop check (airborne phase seen, lift < -20px, grounded rests,
    net displacement) + frame-count table per boss (cake 4, vend/gloop
    6). district-bosses + arena GREEN.


- **2026-08-07 - v0.70.0: V3 CHARACTER PIPELINE - THE BOSSES REALLY
  WALK.** Mark (with screenshot proof at v0.69.0): "they stretch and
  waddle but they don't walk. Not like Big Frank. Make new assets
  using PixelLab v3 and create animations." He was right - the v0.69
  animate-with-text frames only shuffled a few pixels.
  * **THE V3 PIPELINE (first use in this project)**: `POST /v2/
    create-character-v3` with our reference sprite -> library-persisted
    character -> `POST /v2/animate-character {mode: 'template',
    template_animation_id, directions: ['south']}` -> professional
    skeleton-retargeted cycles -> `GET /characters/{id}/zip`.
    Templates used: `walking` (6 frames), `cross-punch` (-> lunge),
    `crouching` (-> rear/wind-up). REAL leg swings, identity locked.
  * Character IDs (in Mark's PixelLab web library as pc_boss_*):
    cake 7c2f6292, vend b3ffc166, gloop f617533c. A duplicate
    pc_boss_vend 5727c365 exists from a connection-reset retry -
    harmless, deletable from the library.
  * All three walk cycles + matched rear/lunge installed, padded to
    128 canvas (v3 outputs 116/124 - pad, never fractional-scale).
    New-look v3 renders (sanctioned: "make NEW assets") - the cupcake
    is the best it has ever looked.
  * Engine: per-def `walkFrames` (6) + assets.js per-entry frame count
    + manifest walk_5/6 lines + fps scaled so the cycle keeps its
    cadence. baseS 1.45 for vend/gloop compensates canvas padding.
  * LESSONS: v2 calls need retry wrappers (the egress proxy resets
    connections ~1 in 10 - and a reset AFTER create still billed and
    created the character: check /characters before re-creating).
    Template ids are per-template validated - 'attack' is not in the
    mannequin catalog; 'cross-punch' is.
  * Gates: distinct-frames check extended to all 6 frames; atlas guard
    knows the per-boss frame counts. district-bosses + arena GREEN.
  * Meter: ~830/2000 generations.


- **2026-08-07 - v0.69.0: REAL WALK CYCLES (the Frank pipeline).**
  Mark: "none of them walk - they squish and wobble. Is generating a
  walking animation not possible like you did with Big Frank?" It is -
  Frank's walk came from `/animate-with-text`, and the remade bosses
  had only gotten init-image pose variants (near-clones). THREE rounds
  to land it, all lessons recorded:
  * Round 1 (generic description, default guidance): identity
    mutation exactly as PIXELLAB.md warns - the cupcake grew human
    legs with shorts, the vending machine became a pink CRT robot,
    the gloop turned demon-frog. Unusable.
  * Round 2 (FULL character description + `image_guidance_scale` 3.0):
    CAKE landed perfectly (4 on-model waddle frames) and GLOOP landed
    (crown slime, matches the installed D5 identity); vending still
    reinvented itself every frame.
  * Round 3 (+ `init_images: [ref] x 4` pinning every frame): VENDING
    landed - four consistent frames of the red snack machine with its
    legs clearly striding. **NEW RECIPE for rigid/odd-shaped subjects:
    full character description + image_guidance_scale 3 + init_images
    per frame.**
  * Vend + gloop rear/lunge re-derived from the new walk frames
    (strength-300 variants) so the whole family matches; ALL their art
    moved to the clean 64-grid at 128px canvas (slots 144 -> 128 in
    assets.js), with per-def `baseS` support in PC.Boss (1.29 for
    both) holding the old on-screen size. Hitboxes unchanged.
  * The code waddle stays but drops to an ACCENT (squash 0.07 ->
    0.045, sway 5 -> 3.5 deg) - the walk lives in the frames now.
  * NOTE FOR MARK: the vending machine's exact pixel identity shifted
    slightly with the new consistent cycle (still a red glass-front
    walking machine); the gloop walk now matches the crowned-slime
    boss art properly. Veto either and the old frames are one command
    away (git).
  * Gate: new pairwise-distinct check hashes all 4 walk frames of
    cake/vend/gloop from the PACKED ATLAS - the clone-frames bug
    cannot ship again. district-bosses, arena, ending all GREEN.
  * PixelLab meter: ~845/2000 generations remain.


- **2026-08-07 - v0.68.0: THE GAUNTLET AND THE ENDING.** Mark: "flesh
  out the seventeen floors - constant wave of enemies, with healing,
  just a basic gauntlet. And the ending - explosions and all kinds of
  effects, a lot of details, so it feels special."
  * **THE GAUNTLET** (`src/story/gauntlet.js` + the `mixed` spawn set
    that map6 named but NEVER EXISTED - it was silently falling back
    to the d1 fry roster):
    - The spawn clock is driven by ALTITUDE, not time: every floor
      climbed is a permanent step up the heat curve (floor*12.5 into
      the phase table, monotonic - retreating never cools it off).
      Floor 1 opens gently; floor 17 runs at the roster ceiling.
    - The `mixed` set throws the whole campaign at you: fries and
      apples at the bottom, pretzels/golemites/burgers/heaps at the
      top.
    - FLOOR N/17 counter on every floor; a medkit drops at every
      third landing (SUPPLIES!) - the breather that keeps constant
      pressure fair for a kid.
    - Stepping onto the roof ends the gauntlet and clears the crowd -
      nothing follows Danny into the confrontation.
  * **THE ENDING** (`src/story/finale.js`, PC.ChompFinale). The old
    path had a LATENT CRASH - onChompDown handed to onBossDefeated,
    which tweens `b.sprite` and hides `b.tele`; CHOMP has neither.
    It had simply never been allowed to run to the end. Now the final
    blow starts a ~9s spectacle:
    - BOOMS 0-3.6s: an escalating explosion chain walks across the
      machine; the four arms blow out one by one; the five roof
      tethers SNAP one by one (chomp_arms `snapped` support - snapped
      pipes stop drawing, sparks at each socket).
    - THE BIG ONE at 3.6s: full white flash, the hardest shake in the
      game (0.022), ten simultaneous bursts, a steam gush from every
      vent (face emit forced).
    - QUIET: it sinks, the lenses go dark (the face overlay's rise
      guard does this for free), CHOMP STOPPED! gold card.
    - FIREWORKS 6.2-8.8s: nova/levelup bursts across the sky + a coin
      rain around Danny.
    - Then the dialogue that lands the theme: "...did I... not
      help?" / Danny's listening line + TWO new beats (CHOMP: "one
      plate at a time?", Vic: "snack duty - SMALL snacks") - reviewed,
      kid-safe.
    - CAMPAIGN COMPLETE! card (3s, bursts), `PC.meta.setFlag(
      'campaignComplete')`, then the mission closes through
      `quest.onBossDown()` - the same path every mission ends on
      (markCleared + results desk with the win).
    - Driven from the storyPause block like the phase cinematic (the
      twice-learned lesson), with boss.update + pickups.update kept
      alive under it so the sink, dead arms, steam and coin vacuum
      all play during the hold.
  * New gate `verify-ending.js` - a full end-to-end: boots the REAL
    finale mission, checks the mixed roster, the altitude clock
    (floor 10 spawnT 125 vs floor 1 at 13), the medkit landings, the
    roof clear, then fights through the confrontation, lands the
    final blow and follows the whole ending to the results desk. 10
    checks GREEN. roof-fight, phases, bossdoc, roles, arena re-run
    green.
  * Voice script: Mark will author later (his call this session).


- **2026-08-07 - v0.67.0: callout sanitation, final pass.** Mark:
  "completely sanitized as close as we can, no room left for
  questioning" on STICKY FROSTING and GOO SPIRAL. Replaced with
  FROSTING SPLASH! and AROUND WE GO! - plain nouns and playful
  phrasing with zero adjectives that could carry a second reading.
  The automated screen in verify-district-bosses was WIDENED to ban
  the whole word class outright (sticky/moist/wet/juicy/lick/suck +
  the existing violence list), so no future line can reintroduce the
  problem. Current set: KETCHUP RAIN, COMING THROUGH, FLORET FLURRY,
  DOWN I GO, SURPRISE, CUPCAKE SPLIT, FROSTING SPLASH, SNACK TIME,
  CANDY CORN AWAY, SOLD OUT, DOWN THE DRAIN, AROUND WE GO, RIPPLE
  TIME, SPLAT SPLAT. Gate green.


- **2026-08-07 - v0.66.0: callout wording pass.** Mark disliked SAUCE
  STORM / FROSTING TIME / GOO-NADO. Replaced with lines that plainly
  SAY what the attack is (the callout's job is removing mystery, not
  landing a pun): KETCHUP RAIN! / STICKY FROSTING! (names the slow
  effect) / GOO SPIRAL!. Full current set: KETCHUP RAIN, COMING
  THROUGH, FLORET FLURRY, DOWN I GO, SURPRISE, CUPCAKE SPLIT, STICKY
  FROSTING, SNACK TIME, CANDY CORN AWAY, SOLD OUT, DOWN THE DRAIN,
  GOO SPIRAL, RIPPLE TIME, SPLAT SPLAT. All still pass the automated
  appropriateness screen. district-bosses 17 checks green.


- **2026-08-07 - v0.65.0: WALKS THAT READ, THE 60% SPLIT, SPRINKLES,
  AND CALLOUTS.** Mark's batch: the vending machine and cake "do move
  but there's no walking animation"; the cake "doesn't split - maybe a
  large cake that splits into multiple cupcakes at sixty percent"; the
  red splotches "start looking like blood - make it multicoloured with
  sprinkles"; and "each boss announces what they're attacking with"
  plus "an inappropriate check".
  * **THE WADDLE**: the flipbook alone never read because the
    strength-300 walk frames were near-clones. Two fixes together:
    (1) the chassis now PERFORMS the walk - a movement-driven,
    step-timed squash-and-stretch with side sway and a hop, playing
    only while the boss actually moves (`b.moving` off real position
    delta); (2) the stride frames (walk 1 + 3) for cake and vending
    were regenerated at strength 200 with explicit big-step leaning
    poses, so the art genuinely alternates under the code motion.
  * **THE SPLIT**: Cake redesigned to ONE gate at 60% HP - the
    colossus bursts, FOUR live cupcakes scatter out of it, and what
    remains is smaller (1.32 -> 0.92) and faster (76 -> 124), stunned
    wide open through the moment. Idempotent (`b.split`), gated in
    the suite including a re-trigger probe at 20%.
  * **SPRINKLES, NOT BLOOD**: `splat()` accepts a tint ARRAY - each
    frosting blob picks its own pastel (pink/butter/sky/mint/
    lavender), and slow puddles draw seven coloured sprinkle dashes
    on top. The gate asserts >= 2 distinct puddle tints and no plain
    red. Frank keeps his red ketchup - it reads as condiment on a
    street-food boss and Mark's note was about the cake.
  * **CALLOUTS**: new `PC.Boss.say(text, tint)` - a bold shout above
    the boss's head when a move starts, one at a time. 12 wired
    across all five bosses (SAUCE STORM!, FLORET FLURRY!, CUPCAKE
    SPLIT!, CANDY CORN AWAY!, GOO-NADO!, ...). Every string was
    manually reviewed for the VBS audience - food puns only, zero
    violence words - AND the gate runs an automated screen: fetches
    boss_scripts.js, extracts every say() string, asserts uppercase
    food-safe charset and a banned-word list (blood/kill/die/...).
  * verify-district-bosses now 17 checks GREEN (split-once, pastel
    tints, overhead callout, appropriateness screen, live waddle
    sway/squash sampling); arena re-run green.


- **2026-08-07 - v0.64.0: THE GLOOP KING, VISIBLE AND DANMAKU.** Mark:
  "the gloop king is not visible. Have him more of a bullet hell but
  for kids."
  * **THE INVISIBILITY WAS THE CHOMP BUG REPEATED**: boss_d5_gloop_*
    PNGs existed on disk with manifest lines, but PC.ASSETS only had a
    slot for `boss_d5_mother` (a stale concept name) - so the atlas
    never packed him and the sprite rendered nothing. He has been
    invisible since D5 shipped. Registered walk x4 + rear/lunge x2 at
    144. The gate now has an INVISIBILITY GUARD: every boss frame set
    asserted present in the atlas (`tex.has`), because `sprite.
    visible === true` is a flag, not a pixel.
  * **KID BULLET HELL** - full script rewrite. He barely moves and
    fills the room with slow, fat, readable goo:
    - SPIRAL: two arms of blobs on a lazily turning emitter (105px/s,
      r13) - the safe lane rotates with it, wide enough to stroll.
    - RINGS: two expanding rings, offset, each with two WIDE gaps.
    - FANS: three aimed 5-shot fans with a step-aside beat between.
    - Every blob flies slower than the player walks (<=130 vs 190) -
      walking out always works (doc 2.3.4).
    - After EVERY pattern: 'vent' - he sags, bubbles, and takes double
      damage for 1.5s. The fight breathes: dodge-phase, punish-phase.
    - The puddle DIVE stays as his reposition every ~7th beat (guard
      0.25, never immune), erupting with slick + daze. Drip call kept.
  * He never fires from OFF SCREEN: beyond 340px he closes at full
    speed with patterns held - "bullets from nowhere" is the doc's
    fairness complaint.
  * anims: spiral/burst/ringTell play the rear (channel) set, erupt
    the lunge set.
  * verify-district-bosses updated: 13 checks GREEN (spiral slower
    than walk speed asserted blob-by-blob, vent window, gapped rings,
    guarded dive, atlas guard); arena re-run green.


- **2026-08-07 - v0.63.0: BOSS ART + REMAKES ROUND (Mark's critique
  batch).** Three notes: walking + special animations for the bosses;
  the Cake Colossus candles read devilish ("would have liked a massive
  cupcake, less fiendish"); the Vending Behemoth "looks badly made -
  remake as a walking vending machine who goes slowly but spawns tons
  of junk food and launches candy corn rockets"; and the Broccolisk
  dig "could disappear then appear under the player".
  * **CAKE COLOSSUS is now a GIANT CUPCAKE**: swirled pink frosting
    dome, a cherry on top (no candles anywhere - `negative_description`
    banned candles/fire/devil), pastel striped wrapper, stubby frosting
    feet, friendly face. Fight unchanged (still the Shedder).
  * **VENDING BEHEMOTH remade, art AND fight**: new walking-machine
    art (red snack machine on sturdy legs). New script: it never
    plants - it WALKS at you, slowly (spd 78 -> 46), always. RESTOCK
    flings the door open and pours 6 junk minions onto the floor;
    CANDY CORN ROCKETS - three per salvo, drawn in code as banded
    yellow/orange/white rockets arcing from the roof hatch onto
    magenta reticles that LOCK where you stood (step off = dodge, doc
    2.3.4); every third salvo = SOLD OUT overheat (2.5s window kept).
  * **BROCCOLISK dig rework**: no more mound chase - it vanishes
    entirely, a reticle shadows you for 1.5s, LOCKS for 0.7s (ring
    tightens + fills), and it erupts AT the lock point. Stepping off
    after the lock always dodges; guard 0.25 while under stays.
  * **ANIMATIONS**: 24 new frames via PixelLab (pixflux base + init-
    image variants at strength 300, recipe 4; cake 64->128 x2, vending
    48->144 x3, integer NEAREST only). Every boss's SPECIAL states now
    map to art sets in PC.BOSSES.anims (rear = wind-up, lunge =
    strike): broc fan/erupt, cake shed, vending restock/launch/
    overheat, gloop ringTell/erupt. Walk flipbook verified live in the
    gate (frame advances while walking; flipX covers left/right).
  * PixelLab meter after the batch: ~875/2000 generations remain.
  * Gate updates: verify-district-bosses now asserts the vanish-dig
    surfaces AT the lock, rocket marks stay locked when the player
    moves, the restock flood spawns, and the walk flipbook animates -
    12 checks GREEN; arena + roof-fight re-run green.


- **2026-08-07 - v0.62.0: THE BOSS ARENA.** Mark: "give me a menu item
  that allows me to test these bosses without having to select the
  levels. Just a quick boss arena, and I can select from each one to
  try them out the way that they would fight in the actual game."
  * The BOSS TEST pad on the missions map is now the **BOSS ARENA**:
    one chooser, every boss in the game one tap away. Two sections -
    the five district bosses, then the three CHOMP roof rows (FIGHT
    DRAWN / FIGHT CAULDRON / A/B; the two LOOK pose rows were dropped,
    A/B covers art review).
  * **"The way they would fight in the actual game" is the load-bearing
    phrase**, and both of the things it needs key off `scene.
    storyMission`, which an arena doesn't have. New `PC.ARENA_BOSS`
    flag (config.js, consumed by PC_Game on boot -> `this.arenaBoss`):
    - `PC.ease()` now serves **STORY numbers** for an arena scene too
      (bossHp 0.42, contact 0.75, charge 0.75) - otherwise Mark would
      duel full quick-run bosses and judge the wrong fight.
    - `gainXp` **banks** in the arena, so a duel is never interrupted
      by a quick-run card pick.
    - `SpawnDirector` takes `scene.arenaSet` when there's no region, so
      the ambient pressure is the boss's own district roster (broc ->
      park produce, cake -> desserts, vending -> junk, gloop -> goo).
  * The boss walks in through the real `spawnBoss` entrance (which now
    takes an id) after a 1.4s breath, with an `ARENA: <NAME>` banner.
  * **Both endings bounce straight back to the missions map** - no
    results desk, no run summary. Win or lose, the next attempt or the
    next boss is one tap away (doc 2.3.8, retry friction). Story state
    is never touched; the flag is consumed on boot so it cannot leak
    into a real mission.
  * New gate `verify-arena.js` (6 checks) GREEN - includes asserting
    the Gloop duel is the campaign fight (story HP 2352 = 5600*0.42,
    own script, goo roster) and that both exits land on PC_Missions.
    district-bosses, roof-fight and bossdoc re-run green.

- **2026-08-07 - v0.61.0: FIVE BOSSES, FIVE FIGHTS.** Mark: "make sure
  they're all different and related to their setting and their
  character itself and to our boss md file. I want every boss to feel
  different and fun."
  * **The audit finding was stark**: all five district bosses ran the
    IDENTICAL script - drift, red ketchup splat, telegraphed charge -
    with only the numbers and the sprite changed. The Broccolisk lobbed
    ketchup. The Gloop King fought exactly like a hot dog. That is the
    boss doc's sponge complaint verbatim (2.3.5: the sponge problem is
    a VARIETY problem).
  * **New `src/systems/boss_scripts.js`** - one fight per boss, keyed
    to character + district; `boss.js` is now a shared chassis (single
    damage path, bar, contact, art flipbook, pose amp, defeat flow)
    that dispatches to `PC.BossScripts[id]`:
    - **FRANK the CHARGER** (bank): keeps charge + condiment splat -
      they are HIS now, nobody else copies them. New: the charge ends
      in a SKID (a sausage at speed does not corner) - 1.2s punish.
    - **BROCCOLISK the BURROWER** (park): serpentine weave, GREEN
      floret fan, burrow -> dirt mound chases you at 130 (you walk
      190) -> erupts where it stops -> surfaces dazed 1.6s.
    - **CAKE the SHEDDER** (suburbs): its HP phases ARE its tiers - at
      2/3 and 1/3 a layer sheds into two live cupcakes and the boss
      gets SMALLER and FASTER (1.32/76 -> 1.08/108 -> 0.88/138), stun
      2s. Frosting mortar lays pink puddles that SLOW (0.55x), not
      damage - pressure without chip.
    - **VENDING the ARTILLERY** (labs): plants itself (only waddles if
      you leave 480px), aimed can volleys, a 3x3 falling snack grid
      with TWO safe cells (read the gap), minion restock (zipper +
      sodacan), then OVERHEAT: "SOLD OUT", sparks, 2.5s window - the
      longest before the Tower.
    - **GLOOP the TIDE** (sewers): expanding goo ring with two gaps,
      puddle DIVE that slides at you at 140 - shots into the puddle
      still land at 25% (`guard`), because invulnerable-until-X is the
      doc's named anti-trope - erupt + slow slick, drip call.
  * **Doc spine across all five**: every telegraph is now the reserved
    magenta (Frank's lane was red - also the ketchup colour, the exact
    collision the rule forbids); every big move ends in a punish
    window drawn with the same cyan ring CHOMP uses (vuln = double
    damage); mounds/pulls are all slower than the player, so nothing
    is guaranteed damage; each boss teaches ONE word in campaign order
    (charge -> ground marker -> phase shed -> bullet grid -> area
    wave), so by the Tower the player speaks CHOMP's whole language.
  * Chassis additions: `guard` (partial damage while under), `vuln`,
    `noContact`, `baseS` (Cake shrinks it), pooled hand-collided
    `shots`, `splat(n, tint, kind)` with 'slow' puddles feeding a new
    `scene.bossSlow` hook in game.js (recomputed every frame, same
    contract as armSlow). Dead-branch clears the gfx layer so a boss
    killed mid-tell doesn't leave its mound painted forever.
  * Quick-run mode still gets Frank by default - unchanged.
  * New gate `verify-district-bosses.js` (10 checks) GREEN; roof-fight,
    bossdoc, phases and roles all re-run green.

- **2026-08-07 - v0.60.0: PHASES THAT READ AS PHASES.** Mark: "we also
  didn't have phases in the fight with boss model changes? cinematic
  moments? difficulty spikes?"
  * **The honest answer was that all three half-existed.** There were
    already three phases with separate baked body art, a size escalation
    (0.91 / 1.07 / 1.24), tightening cadence and a line of dialogue -
    but a gate went past in a shake and a flash, the art delta was two
    small panels, and the only spike was slightly shorter gaps. So the
    machinery was there and none of it LANDED.
  * **THE CINEMATIC** - new `src/systems/chomp_phase.js`. A gate now
    takes the camera for ~3.3s: push in on CHOMP, it rears and SLAMS
    every boom into the deck (spark bursts at each tip, 0.020 shake,
    magenta flash), a letterboxed title card names the phase - PHASE 2
    SECOND HELPINGS / PHASE 3 EVERYTHING ON THE MENU with a CHOMP line -
    then the camera hands back. It runs on the same `storyPause` the
    dialogue uses, so every attack system already stops for it.
  * **THE MODEL CHANGES ARE REAL NOW.** Phase 2 BOLTS MORE MACHINE ON
    (a second hopper tier over the brow, fat food canisters clamped to
    both shoulders, hazard stripes down the plinth, a cracked cheek
    panel with wiring showing). Phase 3 is the same machine COMING
    APART while it keeps trying: scorch dithered out of every seam, a
    torn chest panel with the core glowing white-hot through it, food
    fused over the chassis in slabs, tines along the brow, extra
    conduits strapped down the neck - and the live face escalates with
    it, lenses going from amber to RED.
  * **THE DIFFICULTY SPIKE** is now in the ARMS, via `arms.overdrive(n)`
    and a `GEAR` table: cooldowns to 0.72x then 0.52x, blender radius
    +12%/+26%, server volleys 3 -> 5 pellets, saucer 3 -> 4 puddles,
    booms swinging 1.35x/1.75x harder. The attractor gets stronger too
    but is capped so it can NEVER outrun the player - gated.
  * The phase-2 dialogue box was removed: CHOMP says its piece on the
    card, and a second box for the same beat is just an interruption.
    Phase 3 keeps Vic, because another voice reacting is the one thing
    the card cannot do.
  * **TWO BUGS, BOTH THE SAME SHAPE AS THE v0.57.0 ONE** - a system
    that stops the world also stops whatever was supposed to un-stop
    it:
    1. The beat froze on its first frame. `storyPause` returns from
       game.js update BEFORE the boss updates, so nothing drove it and
       it never handed the camera back. The beat (and the boss's fig,
       arms and moves, so the slam plays) is now driven from INSIDE the
       storyPause block.
    2. The card rendered as a DOUBLE image when two gates overlapped.
       `enterPhase` now closes a running beat before starting a new one
       - allies fire right up to the freeze and a big hit can cross two
       thresholds at once, and the orphaned card would otherwise sit on
       screen for the rest of the fight.
  * The card is anchored to the live camera rect in world space rather
    than parented to `scene.ui`: that container is re-positioned from
    `worldView` at the TOP of update and this beat moves the camera
    afterwards, so a screen-space card lands a frame behind a camera
    travelling several hundred px. Verified by sampling canvas pixels,
    not by eye.
  * New gate `verify-phases.js` (7 checks) GREEN; roles, bossdoc,
    moves, arms, roof-fight, confront and portrait all re-run green.
    `verify-roof-fight` needed updating, not fixing - the crew now
    arrives when the phase-3 camera hands back rather than the instant
    HP crosses the line, which is better staging.

- **2026-08-07 - v0.59.0: FOUR ARMS, FOUR JOBS.** Mark: "let's make the
  arms longer by 75%, let's have those blades at the end spinning, and
  maybe have each arm have a different purpose?"
  * **+75% REACH** - the boom constant went 320 -> 560
    (`PC.CHOMP_ARM_REACH`, exposed so the gate can assert it).
  * **EACH ARM IS A DIFFERENT APPLIANCE**, with its own head, its own
    identity colour, its own clock and its own name in the kill message:
    - **SERVER** (gold): a food cannon. Aimed barrel + spinning intake
      fan; fires a 3-shot spread of portions on a magenta muzzle tell.
      The pellets ride the moveset's existing crumb list, so they are
      collided, drawn and amnestied by the same code as everything else
      CHOMP throws - no second projectile system.
    - **BLENDER** (red): a four-blade rotor on a real rotation with a
      blur disc behind it. No cooldown - it is dangerous simply by
      existing, which makes it the arm most players will take first.
    - **ATTRACTOR** (violet): a tractor dish that DRAGS you toward it at
      105px/s. Never damages you; it just ruins your positioning and
      feeds you to everything else. 105 < the player's 190, so it is
      always escapable (doc 2.3.4, no guaranteed damage).
    - **SAUCER** (green): sprays goop puddles that slow you to 0.60.
      Also harmless alone. 190*0.60 = 114 still beats the 105 pull, so
      goop + beam together can never trap you - the doc's "stacked AoE"
      complaint (2.3.6) taken seriously.
  * That turns "shoot the arms" into a real decision instead of four
    identical HP bags, which is the doc's "a good boss gives you
    options" (2.3.9) and its note that variety, not health, is what
    stops a long fight reading as a sponge (2.3.5).
  * Colour discipline held: only the two arms that can actually hurt you
    telegraph, and only the SERVER uses the reserved magenta. The
    attractor and the saucer deliberately do NOT get a danger colour.
  * The conveyor move now **prefers the blender** - swinging a spinning
    blade rotor through you is coherent; swinging the attractor dish is
    not. Falls back to the nearest live arm.
  * `scene.armSlow` is the new slow hook in game.js, recomputed from
    scratch every frame by the arms system so it can never stick after
    the fight. `arms.amnesty()` now runs on every phase gate and on the
    power-down alongside the moveset's.
  * **TWO THINGS THE 75% BROKE, both found by gating rather than by
    eye:**
    1. **Tips wandered off screen.** The arm tips are TARGETS - each
       carries the HP pip you shoot at. At fight zoom the camera is only
       251 world px half-wide, and the anti-camp shove from v0.57.0
       keeps the player ~245px off the core so the camera is never even
       centred on CHOMP. A 560px boom cannot fit sideways at all. The
       rest angles were re-aimed to within ~24 degrees of vertical
       (where the portrait screen has 546px of room) and the squash
       relaxed 0.62 -> 0.85. All four tips on screen at once is simply
       not deliverable at this length; the gate asserts the thing that
       IS true and matters - walk toward any arm and its head and pip
       come into view.
    2. **The down pair read as LEGS** - the exact note that killed the
       old generated CHOMP ("he's not enough of a stationary machine").
       Fixed by bolting each boom to its own hardpoint on the plinth
       (`mountOf`, lining up with the gold sockets the body texture
       already paints) instead of all four leaving one point, and by
       staggering the rest angles so the four are not a symmetric X.
  * New gate `verify-roles.js` (7 checks) GREEN; bossdoc, moves, arms,
    roof-fight and confront all re-run green.

- **2026-08-07 - v0.58.0: CHOMP'S PORTRAIT IS THE MACHINE HE ACTUALLY
  IS.** The shipped `portrait_chomp` PNG was generated back when CHOMP
  was the CAULDRON design. So on the roof the player talked to one
  machine and then fought a completely different one, seconds apart, in
  the most important scene in the game.
  * **The portrait is now PAINTED FROM `paint()`** - the same function
    that bakes the boss body, so it uses the same geometry, the same
    3-value ramps and the same top-left light. It cannot drift from the
    boss again, because it IS the boss.
    `PC.buildChompPortrait(scene)` in `chomp_drawn.js`, built lazily the
    first time he speaks and cached as texture `portrait_chomp_drawn`.
  * The baked body deliberately leaves the eye sockets and the mouth
    hollow for `PC.ChompFace` to fill live. A portrait has no live
    overlay, so `paintPortraitFace()` bakes a static one - lenses
    forward and slightly down (meeting the reader), iris rings lit,
    mouth about 70% open like he is mid-sentence.
  * **CROPPED TO THE HEAD.** The whole machine squeezed into the 52px
    dialogue well was a smudge. First attempt cropped 32 design units
    at 4x, which cut both eyes off and read as a grille - the face
    block is 42 units wide. Landed on **48 units at an exact 3x**
    (144px texture): brow, both tracking lenses, cheek hardware, mouth
    slats, neck collars and the shoulder line.
  * `DialogueBox.show` now **fits whatever texture it is handed** to the
    well (`PORT / frame.width`) instead of assuming every portrait is
    128px, and switched `setFrame` -> `setTexture` so a speaker can
    carry a standalone texture at all. Every other speaker is untouched
    and still reads its atlas frame - gated.
  * The stale `portrait_chomp` PNG stays in the manifest on purpose: it
    is one frame, and it keeps the fallback path alive.
  * New gate `verify-portrait.js` (4 checks) GREEN, plus confront,
    roof-fight and bossdoc re-run green.

- **2026-08-07 - v0.57.0: THE FIGHT, AUDITED AGAINST THE BOSS DOC.**
  Mark handed over `bossdesignreference.md` ("the fundamentals of good
  boss fight designs - implement the most that you can into this fight
  with what we currently have"). Every change below cites the rule it
  answers, so the next session can re-audit against the same document.
  * **1.4 RESERVED TELEGRAPH COLOUR.** The doc's rule is that one hue
    means "this will hurt you" and is never used for anything else.
    Ours was gold - which is also CHOMP's own trim, his arm lamps and
    the armour pips, i.e. the single worst possible choice. Every
    telegraph moved to `PC.CHOMP_TELL_COLOR = 0xff3ea5` (magenta),
    reserved and used nowhere else. The recovery ring got the opposite
    treatment: cyan, which now reliably means SAFE.
  * **1.2 + APPENDIX - THE PUNISH WINDOW IS THE BOSS'S OWN ANIMATION.**
    Every move now ends in a real recovery (`RECOVER`: serve 1.5s,
    conveyor 2.1s, buffet 1.4s, seconds 1.1s) during which a cyan ring
    pulses at the core and **all damage is doubled** (`VULN_MULT`). In
    a bullet-heaven the player doesn't choose when to swing, so the
    punish has to be positional - stand in it and your existing DPS is
    worth twice as much. Recovery stopped being a pause and became the
    reason to move toward him.
  * **2.3.3 REACT TO POSITION, NEVER TO A BUTTON.** Anti-camp shove:
    sit inside `r + 60` for 0.9s and he serves you personally - a
    telegraphed magenta ring, then 12 damage and a shove clear of the
    core. It reads your POSITION only; there is no input-reading
    anywhere in the fight.
  * **1.9 + 3.4 THE TRANSITION IS A SCRIPTED BEAT.** `enterPhase()`
    now does all four jobs at once: 1.6s invulnerability, projectile
    **amnesty** (everything in flight despawns - the doc's rule that a
    transition may never kill you), 1.5s of grace before anything new
    fires, and a shake + magenta flash so the new phase reads as new.
  * **APPENDIX - PHASE GATES ON HP *OR* TIME.** DPS in a bullet-heaven
    varies wildly by build, so an HP-only gate means a weak loadout
    never sees phase 3 and a strong one skips phase 2 in six seconds.
    `phaseOf()` returns `max(byHp, byTime)` with time gates at 50s and
    105s, and a `gates` map makes each threshold fire **exactly once**
    however the two curves cross.
  * **3.4 ANTI-FRUSTRATION.** Pity aggression (he eases off after he
    lands one on you), a death cancel (a move in flight cannot kill
    you during the power-down), and no guaranteed damage anywhere -
    every move has a dodge (2.3.4).
  * **2.3.7 OCCLUSION.** The doc maps the camera complaint straight
    onto 2D: your boss must never cover the player. Danny went to
    depth 22 and his ghosts to 21, above the boss body (18) and the
    live face (19). You can always see yourself.
  * **2.3.8 RETRY FRICTION.** Dying on the roof sets `PC.ROOF_RETRY`,
    consumed on the next create - you land back in the fight instead
    of re-walking the confrontation. Nobody re-watches a cutscene.
  * **THE ONE REAL BUG THIS FOUND**: the shove was a *delta* along the
    player-to-core vector, so standing on the exact centre (dx = dy =
    0) gave it no direction and camping the dead middle was free. It
    now shoves to a fixed RADIUS with a fallback direction.
  * New gate `verify-bossdoc.js` (7 checks) - GREEN, plus moves, arms,
    face, confront, roof-fight and tower all re-run green.

- **2026-08-06 - v0.56.0: THE MOVESET. CHOMP FIGHTS BACK.** Mark:
  "let's make him 30% bigger and let's have his arms more threatening.
  Now let's make his phases and attacks and such."
  * **+30% SIZE** (PHASE_SCALE 0.91/1.07/1.24) and the hitbox followed
    (r 96 -> 125). At the old scale he read as a set piece rather than
    something standing in your way.
  * **THE ARMS ARE WEAPONS NOW**: reach 250 -> 320, heavier booms, and
    the friendly green panel wing is gone - each head is a pair of
    hinged JAWS that open and close on their own clock and flare WIDE
    during a wind-up, with a red hazard lamp that strobes instead of a
    cheerful amber one.
  * **`src/systems/chomp_moves.js` - FOUR MOVES**, all of them acts of
    hospitality, because it cannot conceive that being fed is
    unwelcome:
    - PORTION SERVE: a dinner plate painted on the deck under you,
      filling over 1.35s, then the meal lands. Doubles from phase 2.
    - CONVEYOR: the arm NEAREST you winds up (jaws flare, the arc it
      will sweep is painted red on the deck) then swings a belt of food
      through it. Needs a living arm - which is what makes the arms
      worth killing rather than optional.
    - BUFFET: a radial spread from the chute with TWO opposite GAPS, so
      the answer is always "read the gap", never "tank it".
    - SECONDS!: a greatest-hits wave, one creature from every district
      at once. Phase 3 only.
  * **PHASE CADENCE**: p1 gap 3.4-4.6s and only serve/conveyor (it
    teaches the plate); p2 2.6-3.6s and adds the buffet; p3 1.9-2.8s
    with everything. Never the same move twice running.
  * Everything damaging is drawn in ONE graphics layer and collided by
    hand against the player, the way the boss puddles work - it never
    touches the bullet system, so nothing here can leak into normal
    play. It also holds fire entirely while `storyPause` is up, so a
    plate can never land mid-dialogue.
  Gates: new verify-moves 6/6 - it attacks unprompted, walking off the
  plate avoids it, standing in it costs you, the phases genuinely open
  up the pool, and it holds fire during dialogue. Face, arms, tower and
  confront all still green, zero errors.
  TEST LESSON: the first dodge check failed because the SCHEDULER kept
  firing during the 2.2s window and a second plate landed on the
  player - the mechanic was fine, the test was measuring noise. Freeze
  the scheduler when asserting on a single move.
  **NEXT, small but visible: `portrait_chomp` is still the generated
  cauldron** and the drawn design won, so the dialogue portrait no
  longer matches the thing on screen. Then the ending/credits.

- **2026-08-06 - v0.55.0: CHOMP IS ALIVE.** Mark: "make his eyes follow
  the player character wherever they go, make the mouth open and close
  a bit, maybe a bit of smoke or steam out the top, maybe make his base
  a bit wider too and a neck kind of segment?"
  ARCHITECTURE: the body stays a BAKED texture and only the parts that
  move are drawn per frame on top of it (`PC.ChompFace`, depth 19).
  Same split as the sewer water over cached terrain - the heavy shading
  work stays out of the frame loop, and about 30 draw ops a frame buy
  the whole performance. The baked body deliberately leaves the eye
  sockets and the mouth cavity HOLLOW; baking them would show a second,
  staring pair through the overlay.
  * **EYES TRACK THE PLAYER.** Two clamped lerps against the player's
    offset, smoothed so they glide rather than snap, with a lit cyan
    iris ring and a fixed specular. This is the single cheapest thing
    in the file and the one that makes it feel alive - a machine whose
    lenses follow you is watching you. Powered down, they roll down and
    go dark.
  * **THE MOUTH WORKS.** A slow idle chew on a sine, snapping WIDE
    whenever it serves; the grille slats compress as the aperture
    closes and an amber glow shows in the throat when it opens fully.
  * **STEAM** from three vent stacks, pooled, swelling as it rises,
    thinner and slower once powered down.
  * **GEOMETRY**: the plinth is now the FULL width of the frame, and a
    real ribbed NECK segment with gold collars sits between the face
    block and the shoulders.
  Gates: new verify-face - asserts the gaze actually crosses over when
  the player moves left vs right (-0.96 / +0.92), that the mouth's
  aperture varies over time, and that steam is live. 4/4, plus arms,
  tower and confront green, zero errors.
  **STILL TO BUILD: the moveset.** PORTION SERVE, CONVEYOR, BUFFET,
  SECONDS! The serve pose and mouth-wide state are already wired for it.

- **2026-08-06 - v0.54.0: THE DRAWN DESIGN WINS, AND THE ARMS ARE IN.**
  Mark: "our drawn version works great. More greeble and more extended
  tubes and wires leading to him would improve his design. And also add
  the arm segments as well to the fight. Now let's figure out his
  phases and increase his hp."
  * **DRAWN IS NOW DEFAULT** (`PC.CHOMP_ART`). `?chomp=art` still
    brings the generated cauldron back for comparison, and the BOSS
    TEST node still offers both.
  * **GREEBLE**: vent stacks along the shoulder, a gauge cluster on one
    cheek, hazard chevrons on the other, junction boxes on the plinth,
    a stencilled plate number. The rule that keeps greeble from
    becoming noise: every piece is a THING a machine would have, at
    three sizes, clustered near seams and edges rather than sprinkled.
  * **TETHERS** (`chomp_arms.js`): five feed pipes and slack cables
    running from roof plant and parapet INTO CHOMP - dark casing, lit
    core line, a sagging cable alongside, gold socket collars where
    they meet the roof, and an amber pulse travelling *inward* so they
    read as feeding it. This is what makes it look plumbed into the
    building instead of parked on it.
  * **THE FOUR BOOM ARMS**, drawn in code because a stamped arm is only
    correct at the angle it was drawn and these sweep through all of
    them. Three jointed segments with gold hinges, a green panel wing
    and a lamp at the tip, a health pip under each so a child can see
    it is a target, and a dead arm hangs drooped and dark and sparking
    for the rest of the fight.
  * **THE PHASE SHAPE**: while ANY arm lives the core is armoured to
    0.28; each kill peels a quarter of that back; all four down and the
    core takes full damage. Shots land on arms FIRST (hook in
    scene.hitBoss), so stripping them is the fight's first job rather
    than an optional distraction. Armour pips sit on the boss bar so
    the reason your shots bounce is on screen, not a hidden multiplier.
  * **HP 5200 -> 14000** (5880 after story ease) plus 4x900 arm HP.
    5200 was dying in under a minute once allies were landing.
  * GEOMETRY FIX: the stand-off was 640px, which framed the
    conversation but left CHOMP off the top of the screen once the
    camera went back to following Danny. 400 keeps the machine in frame
    at fight zoom and still reads as a stand-off in the wide shot.
  Gates: new verify-arms (5/5 - arms exist and armour, HP raised,
  armoured core soaks, arms die one at a time through the real damage
  door, stripped core takes full damage), plus tower/confront green.
  **STILL TO BUILD: the moveset.** PORTION SERVE, CONVEYOR, BUFFET,
  SECONDS! It has arms and armour now, but it still does not attack.

- **2026-08-06 - v0.53.0: THE BOSS TEST NODE.** Mark: "make that final
  fight area a separate node on the map, so I can easily just access it
  and try all the different versions of the boss fight."
  A red pad clipped to the side of Adventure Tower on the mission map,
  OFF the chain - it is not a story beat, it is a workbench, and it
  never touches save state. Tapping it opens a chooser with every
  version, one tap each:
  * FIGHT: CAULDRON   - warp to the stair head, play it for real
  * FIGHT: DRAWN      - same, with the drawn design
  * A/B: SIDE BY SIDE - both posed together
  * LOOK: CAULDRON / LOOK: DRAWN - one posed, closer in
  The rows just set the runtime flags the roof already reads
  (PC.CHOMP_ART / PC.CHOMP_TEST / PC.ROOF_WARP) and start the game, so
  the node and the URL params are the same one mechanism - no second
  code path to rot. The `?roof=` and `?chomptest=` links still work.
  Gate: verify-bosstest walks the node, opens the chooser and clicks
  every row, asserting each one lands on the tower roof in the mode it
  promised. 5/5, zero errors.

- **2026-08-06 - v0.52.0: ?roof=1 DEV WARP.** Mark: "how do I travel
  there fast?" There was no way - the only route to the finale fight
  was seventeen floors of switchback, which is fine for a player and
  useless for testing the beat you are actually working on.
  `?roof=1` jumps from the title straight to the head of the LAST
  stairwell, one step below the roof, with the climb objective already
  tapped through. Walk up and the confrontation fires exactly as it
  would after the full climb - it is the real beat, not a pose.
  That is the difference from `?chomptest=`: the tester POSES the art
  side by side; the warp PLAYS the fight.
  THE DEV LINKS, all one tap, all on this branch via GitHack:
  * `?roof=1`          play the confrontation + fight
  * `?chomptest=1`     both CHOMP designs side by side
  * `?chomptest=art`   the generated cauldron alone
  * `?chomptest=drawn` the drawn blocky face alone
  * `?unlock=1`        every built stage active on the mission map
  Gate: verify-roofwarp asserts it lands below the roof line and that
  walking up arms the confrontation on its own. Zero errors.

- **2026-08-06 - v0.51.0: the A/B tester becomes a one-tap dev LINK.**
  Mark: "give me the tester link so I can load each one and see what
  they look like separately."
  `?chomptest=` now takes a MODE and goes straight to the roof from the
  title - no climbing seventeen floors to look at a sprite:
  * `?chomptest=1`     both designs side by side (0.46 zoom)
  * `?chomptest=art`   the generated cauldron alone (0.74 zoom)
  * `?chomptest=drawn` the drawn blocky face alone (0.74 zoom)
  Danny stands in frame for SCALE - the entire reason to test in-engine
  rather than off a contact sheet. All four states cycle every 3.2s.
  THE RIG IS NOW UNKILLABLE. The first build let the director get its
  ticks in before the delayed arm fired; enemies chewed through Danny
  while he posed and the art comparison ended on OVERWHELMED at 0:06.
  It now clears the field every tick, noops enemies.spawn, empties
  scene.weapons (his auto-fire was shooting things mid-test) and pins
  hp/invUntil. A dev rig that can kill you is not a dev rig.
  LIVE LINK (GitHack, this branch):
  https://raw.githack.com/mountaindrowner/SuperDude-Rescue-/claude/portion-control-vslice/games/portion-control/index.html?chomptest=1
  Gates: all three modes verified one-tap, plus roof-fight and confront
  green, zero errors.

- **2026-08-06 - v0.50.0: THE CHOMP A/B TESTER + the drawn design gets
  its shading pass.** Mark: "let's do a dev level tester with both
  options. I only want more shadowing and detailing and texturing on
  your design."
  `?chomptest=1` on the finale drops you on the roof with the cutscene
  skipped and BOTH CHOMP designs standing side by side at REAL PLAY
  SCALE, labelled, with Danny between them for size, cycling phase 1 ->
  2 -> 3 -> powered down every 3.2s. The camera stops following and
  holds the pair at 0.46 zoom; the HUD hides. A sprite sheet lies about
  scale - this does not, it is the actual camera on the actual roof.
  `?chomp=drawn` makes the real fight use the drawn design instead.
  `src/systems/chomp_drawn.js` is the drawn CHOMP with the detail pass:
  every surface now has a 3-value ramp with HUE-SHIFTED lights and
  darks (never a flat lighten/darken), dithered transition bands so a
  limited palette reads as a gradient, rivets with their own highlight
  and shadow pixel, panel seams as a dark/light pair, ambient occlusion
  under every overhang, cast shadow from the brow onto the eyes,
  scanlines and a specular dot in the eye panels, and scuff wear placed
  by hand so it never reads as a pattern. Lit from the TOP-LEFT
  throughout - one light, obeyed everywhere. It renders ONCE into
  canvas textures at boot, so it costs exactly what a sprite costs.
  Both designs run through the same PC.ChompFigure, which now takes a
  style ('art' | 'drawn'), so whichever wins needs no other change.
  Gates: verify-chomptest (rig arms, all four states cycle), plus
  verify-roof-fight and verify-confront still green, zero errors.

- **2026-08-06 - v0.49.0: CHOMP IS THE CAULDRON.** Eleven design rounds
  with Mark, ending on his pick: "let's do f5, best so far" - a
  colossal riveted STEW CAULDRON with a heavy gold rim, mint enamel
  stew churning inside, ladle mounts around the edge, sensor lenses
  and a grille for a face. A machine SHAPED like food, bolted in
  place, and the ladle mounts are exactly where the four boom arms
  will bolt on.
  THE ROUNDS, because the failures are the useful part:
  1 cute robot with legs -> "not enough of a stationary machine"
  2 dark industrial box  -> "kind of scary"
  3 pastel smiling drum  -> "they all look like babies"
  4 serious faceless core-> "add a distorted, more neutral face"
  5 radial disc + face   -> FAILED STRUCTURALLY: a radially symmetric
    disc has NO TOP OR BOTTOM, so nothing in it can read as
    eyes-above-mouth. The generator resolved the contradiction by
    ignoring the face. Fix: give the body a definite top and bottom
    and describe WHERE PARTS SIT, never saying the word "face".
  6 pyramid              -> came back isometric, because a stepped
    pyramid and a flat overhead view are mutually exclusive
  7 face-first + blocky  -> view='side' pushed it into CHARACTER
    territory and four of six came back as mechs WITH LEGS. 'high
    top-down' has never once produced a limb; keep it.
  8 hand-DRAWN blocky face (draw-chomp.py, kept in scratchpad) - the
    fallback if generation had kept failing, and still the right tool
    if CHOMP ever needs to animate its face.
  RULES THAT NOW HOLD FOR ANY BOSS ART:
  * generate ANCHOR CANDIDATES first, pick one, derive everything else
    from that ONE image at init strength **150** (210 clones, 95
    drifts into a different machine)
  * `view: 'high top-down'` + `direction: 'south'` - the earlier
    diagonal problem was that neither was ever set
  * a frame needs a slot in **PC.ASSETS** or it ships INVISIBLE; a PNG
    on disk plus a manifest line is not enough
  SHIPPED: chomp_p1/p2/p3 x (walk_1, walk_2, serve_1) + chomp_down at
  256px, all derived from the anchor so they are provably the same
  machine; portrait_chomp REDONE to match (a portrait that disagrees
  with the thing on screen breaks the game's most important scene -
  this is the second time it has been redone for that reason).
  Escalation is carried in code (PHASE_SCALE 0.7/0.82/0.95) because
  the art holds its silhouette on purpose - a machine should not morph.
  Gates: verify-confront and verify-roof-fight green, zero errors.
  **STILL TO BUILD: the four boom arms (code, so they can rotate and
  die one at a time) and CHOMP'S MOVESET.** It stands there and takes
  it. PORTION SERVE (serve_1 art exists), CONVEYOR, BUFFET, SECONDS!

- **2026-08-06 - v0.48.0: CHOMP IS A MACHINE NOW.** Mark on the first
  art pass: "I don't like that CHOMP, he's not enough of a stationary
  machine." He was right - it came back as a cute little robot with
  legs and feet, and legs read as something that WALKS AT YOU. CHOMP
  never moves and never needed to: it brings the food to you. It is an
  APPLIANCE.
  Rebuilt as a wide bolted-down rooftop installation: a huge cafeteria
  serving counter, two round cyan gauge lamps in the front panel for
  eyes, a dark dial between them for a nose, a row of serving slots
  behind a gold rail reading as a grin, vents and a chimney on top, a
  side control unit, bolts at the base. 320x192 frames (5:3) instead
  of square - the shape itself has to say "cannot move".
  METHOD THAT FINALLY WORKED (worth repeating for any future boss):
  **generate ANCHOR CANDIDATES FIRST.** Three different base machines
  (`pl-chomp-cand.py`), pick the one that reads right, then derive
  every phase and pose from that ONE image at init strength **150**.
  Two earlier batches failed on the two ends of that dial: 210 cloned
  phase 1 into all three phases, 95 let each phase drift into a
  different machine. 150 holds the silhouette while the description
  still lands.
  Because the art deliberately does NOT morph (a machine shouldn't),
  the escalation is carried in CODE: PHASE_SCALE 0.65/0.75/0.86 so
  phase 3 fills the frame. And the idle is now a machine HUM - a 1.2px
  shiver at 9Hz - not the creature bob it had, which made it look like
  something that could take a step.
  PORTRAIT REDONE to match: the old round-robot head against a
  bolted-down machine broke the one scene the whole game is built
  toward. `portrait_chomp` is now the machine's front panel.
  Gates: verify-confront and verify-roof-fight both green, zero errors.
  **STILL TO BUILD: THE MOVESET.** It stands there and takes it.
  PORTION SERVE (the serve_1 pose art exists for it), THE CONVEYOR,
  BUFFET, SECONDS!. Then the ending and credits.

- **2026-08-06 - v0.47.0: CHOMP GETS A FACE + THE FIGHT CAMERA.**
  Mark: "let's work on the CHOMP asset - give it maybe three phases"
  and "for the CHOMP fight we should zoom the camera out a little bit,
  maybe ten percent, maybe even twenty, so they can see more of the
  fight and it feels more cinematic."
  **THE ART** (PixelLab batch `pl-batch-chomp.py`, 10 generations,
  1010 left): three phase forms + a SERVE telegraph pose each + the
  powered-down pose. The art brief was one line - **IT MUST NEVER LOOK
  EVIL** - because the ending only lands if a child feels sorry for it.
  So the same round friendly face and serving-chute grin survive all
  three phases; what escalates is how much FOOD is fused to it and how
  bright the stolen Ray burns in its crown. `chomp_down` has DARK BLANK
  EYES - that one frame is the emotional beat of the whole game.
  Phase scale escalates in code (1.0 / 1.18 / 1.42) on top of the art
  so phase 3 physically towers.
  LESSON (cost a debug round): a PNG on disk and a manifest line are
  NOT enough to get a frame in the game. **PC.ASSETS in assets.js is
  what the atlas packs** - without a reserved slot CHOMP shipped
  INVISIBLE, shadow only. Frames are declared there now.
  ART LESSON: the first batch came back with three near-identical
  phases because init_image strength 210 locked the silhouette to
  phase 1. Dropped to 95 and let the DESCRIPTION drive the shape,
  keeping continuity through the palette remap instead. Escalation is
  the whole point of phase art - anchor it loosely.
  **THE CAMERA**: `PC.FIGHT_ZOOM = 0.8` (a 20% wider view) in
  confront.js - one knob, one place. The brace wide-shot now eases
  STRAIGHT INTO the fight zoom instead of snapping back, and
  `scene.zoomTarget` lerps the camera anywhere on demand.
  The HUD lives in a world-space container pinned to the camera, so a
  zoom would shrink it - `game.js` now counter-scales `this.ui` by
  baseZoom/zoom every frame, so the interface holds its real on-screen
  size at ANY zoom. (That fix is general; it is why the fight can be
  played wide at all.)
  Gates: verify-roof-fight 6/6 and verify-confront still green with
  the real art in, zero page errors.
  **STILL TO BUILD: CHOMP'S MOVESET.** It currently stands there and
  takes it. PORTION SERVE (telegraphed plate ring - the serve_1 pose
  art is already generated for it), THE CONVEYOR (sweeping belt),
  BUFFET (radial with gaps), SECONDS! (a greatest-hits wave from all
  five districts). Then the ending/credits.

- **2026-08-06 - v0.46.0: THE LAST FIGHT, part 1 - CHOMP + THE CREW
  DROP-INS.** Mark's design call: "it's Super Dude Danny versus CHOMP,
  and then every now and then one of the crew steps in or flies in and
  they get to help - they're automatically just running around with
  their ability doing damage." He took all three recommendations:
  timed fixed-order drop-ins, CHOMP's full four-move "it serves you"
  moveset, and a hero picking Danny up once per phase.
  BUILT THIS PASS (deliberately the risky half first - the allies are
  the only genuinely new AI in the game; if they don't feel good
  nothing else matters):
  * `src/systems/chomp.js` - PC.Chomp. DUCK-TYPES as PC.Boss (x, y, r,
    dead, damage()) so it drops straight into scene.boss and every
    existing weapon, aim helper and hit path works unchanged. 5200 HP
    (x0.42 story ease = 2184), three phases at 66%/33% marked on the
    health bar so a kid can see the fight's shape. It reuses the
    CONFRONTATION'S OWN FIGURE - the thing you were just talking to
    becomes the thing you fight, no swap, no cut.
  * It does not die. `powerDown()` - it sinks, the lights go out, and
    the two written lines play ("...did I... not help?" / "You wanted
    to feed everyone..."). An explosion would fight the ending.
  * `src/systems/allies.js` - PC.AllySystem. Every 25s the next hero in
    RESCUE order (Victoria, Josh, Kevin, Carlos, Nayah) drops in:
    growing shadow, landing shake, their own shout, then ~15s running
    an autonomous patrol around the player and firing their ability at
    CHOMP through `scene.hitBoss` - the SAME damage door the player's
    guns use, so an ally can never do something the player couldn't.
    Phase 3 calls `allIn()` and all five arrive and stay.
  * THE PICK-UP: `scene.die()` on the roof asks the crew first. One
    hero hauls Danny up at half HP, once per phase. This is the
    story's own answer to "is the finale too hard for a seven-year-old".
  * Phase beats are LINES, not stat bumps: phase 2 = "Here is MORE!",
    phase 3 = the whole crew + Vic's only shout in the game.
  BUG THE GATE CAUGHT: the finale mission had ONE objective ('arrive'
  at the roof), so it COMPLETED the instant Danny stepped up and tore
  the scene down mid-cutscene (`cameras.main` undefined). mission8 now
  has a second 'boss' beat that spawns nothing - PC.Confront already
  set bossSpawned - and exists purely to hold the mission open until
  onBossDown() closes it.
  Gates: new `verify-roof-fight.js` 6/6 (handoff, ally lands on the
  timer, ally does real damage, knockdown gets picked up, phase 3
  brings all five, powers down instead of dying); verify-confront and
  the objectives suite still green; zero page errors.
  **NEXT: CHOMP's moveset** - PORTION SERVE (telegraphed plate ring),
  THE CONVEYOR (sweeping belt of food), BUFFET (radial with gaps),
  SECONDS! (a greatest-hits wave from all five districts). Then the
  real PixelLab art for CHOMP, then the ending/credits.

- **2026-08-06 - v0.45.0: THE ROOF + THE CONFRONTATION** (Mark: "the
  final floor to transition to the roof, and the roof is just a large
  map... one realistically sized roof area, and that's with the final
  boss... our character moves up on its own, but it's like the playable
  animation... a cinematic that uses the gameplay engine, so it's the
  sprite that we play with").
  **THE ROOF IS NO LONGER A BAND.** It sits above the 17-floor stack as
  its own 4608x3072 arena (map now 42 blocks / 21504px), wider than the
  shaft below it, open sky on all four sides. Painted as a ROOF and not
  a floor: tar membrane in welded panels, gravel ballast round the
  parapet, and the boss ring painted dead centre. AC banks, vents,
  plant and the ANTENNA MAST (what the Ray climbed) get their own paint
  pass, because they sit on solid cells and so fall outside the floor
  clip - otherwise the roof is a field of anonymous dark boxes.
  **THE FINAL STAIR IS CENTRED** on the roof, so the player climbs out
  looking straight down the deck at what is waiting.
  **THE CONFRONTATION** (`src/story/confront.js`): NOT PC_Cutscene. No
  scene switch, no second art style - the camera, the world and above
  all Danny's own walk cycle are the ones the player has had their
  thumb on all game; the stick is simply taken away. It arms the moment
  he steps onto the roof (the roof IS the trigger) and runs
  **walk -> reveal -> talk -> brace -> over**: he paces out to his mark,
  the camera drifts up to CHOMP who rises, the three written finale
  lines play shot/reverse-shot (the beats are stepped inside Confront,
  not quest.playScript, because only that loop knows who is speaking),
  then the camera pulls back into a wide two-shot and hands control
  back. Danny's weapons hold fire throughout - he does not shoot
  something that is still saying hello. CHOMP is drawn in-world as a
  PLACEHOLDER figure (hopper body, serving-chute grin, conveyor arms,
  far-too-cheerful eyes, the Ray still socketed in its crown); the real
  PixelLab batch is the next art job. Its dialogue portrait is already
  real art.
  Supporting: new quiet objective type **'arrive'** (reaching the place
  IS the beat - no ring, no surge, so a cutscene can own what happens
  next); quest logic holds while the confrontation is armed; the
  confront claims the frame BEFORE quest.update, or a beat arms its
  wave on the very frame Danny steps up (caught on a screenshot -
  "THE SURGE IS COMING!" mid-cutscene); the HUD hides for the wide
  shot, because it is a world-space container pinned to the camera and
  a zoom change shrank it into the corner.
  `src/data/story/mission8.js` is a SKELETON: one 'arrive' objective to
  the roof. Per-floor beats and the boss fight are deliberately unbuilt
  (Mark: "after that, we'll figure out the boss battle mechanics").
  Gates: verify-tower 14999/14999 cells + 92/92 checks; new
  verify-confront plays the whole sequence and asserts the beat order
  and that control comes back; objectives suite still 6/6. Zero errors.
  HARNESS LAW LEARNED: `scene.now` FREEZES during storyPause, so never
  gate a test's dialogue taps on it.

- **2026-08-06 - v0.44.0 (IN PROGRESS): ADVENTURE TOWER, the sixth
  fabric. NOW SEVENTEEN FLOORS + ROOF** (Mark, on seeing the first
  8-floor build: "Way more floors"). The map grew to 36 blocks
  (18432px) so every band stays a full 1024px tall, and interiors
  NARROWED 4608 -> 3584 because seventeen 9-screen halls would be a
  slog. Real building program bottom to top so the climb tells you
  your height without a number: LOBBY / SECURITY & MAIL / FOOD COURT
  / OFFICES / MECHANICAL / ARCHIVE / SKY DECK* / ATRIUM / ACN STUDIO
  / PLANT ROOM / GREENHOUSE* / SERVER FLOOR / EXECUTIVE /
  OBSERVATION* / ANTENNA PLANT / PENTHOUSE / SKY LOBBY / ROOFTOP
  (* = balcony out over the city). Same-kind floors are jittered and
  mirrored per index so F10 is never F5 and F12 is never F6.
  PERF: the grid build buckets obstacles per floor and finds the band
  by arithmetic, so a 4x-bigger map builds in **30ms** (the sewers
  take 36ms). Re-verified: 12554/12554 cells reachable, 92/92 PASS.
  LENGTH WATCH: 17 crossings of 3584px is ~5-6 min of pure walking
  before any fighting, so the finale now runs ~12-15 min rather than
  the 8-10 agreed. Most floors must therefore be TRANSIT with only
  ~7 objective beats, and the checkpoint heals matter more. Mark: "Now let's begin building the final map." Design
  decided with him: ONE mission, 8 floors + rooftop, ~8-10 min, mid
  checkpoint after Frank Mk-II; the rescued heroes escort ONE AT A
  TIME, handing off at each stairwell; the two exterior floors are
  OPEN BALCONY ARENAS (no new grapple mechanic - zero glitch risk),
  so Carlos's Grapnel-Sight stays as the Garage ENTRY gate for the
  finale node, same shape as the Hydro-Drill gate on stage7.
  **PERSPECTIVE RULING (the one thing the engine decided):** the game
  is top-down, so the Tower is NOT a side-on cutaway. Each floor is a
  floor PLAN seen from above and the nine plans stack as bands up the
  map - F1 at the bottom edge, ROOF at the top. Walking up the screen
  is walking up the building.
  LANDED THIS PASS: `src/systems/world_tower.js` (PC.TowerLayout) +
  `src/data/story/map6.js` + region dispatch + index wiring.
  Geometry: BAND 1024/floor, interior 4608x832, stairwells 448 wide
  through the 192px slab, ends ALTERNATING so every floor is crossed
  (a switchback climb); balconies jut 1408px into the sky off F5 SKY
  DECK (east) and F8 OBSERVATION (west); roof band is wider.
  Three surfaces and only three, so a kid always knows where they
  stand: FLOOR (lit, walkable), STRUCTURE (concrete guts, solid),
  SKY (night city far below, solid). Same GRID law as the Underground
  - quantize once at 64px, flood-seal anything unreachable from the
  lobby, and let paint/collision/wall-edges all read those cells.
  Per-floor furniture gives each floor a shape: lobby desk+planters,
  CUBICLE MAZE on F2, food-court kiosks, Frank's plant room, sky-deck
  planters, F6 ATRIUM light well (walk the ring), server rack rows,
  observation bar, rooftop AC units. Floor identity is a faint colour
  WASH + one honest marking each (no camouflage texture - that lesson
  came from the sewer rock). Stairwells paint as real steps with
  handrails and a green landing nose. Floor-number signs on every
  floor, STAIRS UP at every shaft, OPEN BALCONY on the juts.
  GATE: new `verify-tower.js` - BFS the real collision grid from the
  lobby spawn: **8168/8168 cells reachable**, every floor PASSes from
  BOTH ends, both balconies, all 8 stairwells top and bottom, and all
  9 quest targets. Atlas renders zero errors.
  **NEXT, in order:** (1) escort system - one hero follows and
  auto-fires their signature, handing off at each stairwell; (2)
  mission8 objectives + the 20 already-WRITTEN finale VO lines; (3)
  Frank Mk-II mid-boss on F4 + CHOMP 3-phase on the roof (needs a
  PixelLab batch: 3 phase forms + the powered-down/reboot pose);
  (4) ending, credits, endless/Patrol unlock; (5) mapview tower
  schematic + missions-node gate on Grapnel-Sight.

- **2026-08-06 - v0.43.0: THE WALKING SPACES (Mark: "The underground
  is a confusing place. I can walk on water? The catwalk isn't a
  catwalk? What's the point of the bridges?").** Three answers, all
  enforced by the grid so paint == collision:
  (1) **WATER IS SOLID in the Catwalk Maze.** v0.42.0's wading slow
  was a half-measure - if you can walk it, it isn't water. Now
  `_analyticCarved` opens the maze ONLY within 66px of a deck lane,
  so the planks are the floor. (The food still ignores terrain - it
  beelines through anything, engine-wide - so the maze is a PLAYER
  constraint: they ooze at you across the water while you're held to
  the walkways. That is the tension the zone is for.) The water is
  painted in a new step 1b
  UNDER-FLOOR pass (before the floor clip) - dark water, depth
  pooling, ripples - so what you can't walk on still LOOKS like the
  reason you can't.
  (2) **The catwalk is a real lattice.** Decks now run on every block
  line (512px lattice, a superset of the odd tunnel lines, so every
  tunnel mouth still lands on a deck) instead of three lonely planks
  in a lake: 6 vertical x 5 horizontal decks, 128px wide, weathered
  timber (new COL.deck family) with cross-boards, a center stringer
  beam, and HANDRAILS + posts down both edges. Wall edges over water
  render as deck curb + rail (and a water-shadow band instead of the
  black rock void - a black gap read as a hole you could fall
  through).
  (3) **The bridges have a point.** The gutter drains (44px channels
  down every non-ring corridor) now cost you: within 22px of the bent
  centerline you wade at 0.8x - EXCEPT on a bridge deck. `onBridge()`
  matches the painted planks exactly (every 256px, +/-15), and the
  live flow overlay skips them too, so dry-looking stone IS dry. The
  "WADING..." label fires once per run per kind (a per-entry label
  flickered every few steps down a corridor).
  Also: goo banned from the maze (biome identity), catwalk shimmer
  skips the planks, and quest targeting got `snapWalk()` - any
  objective point that lands off-floor is pulled to the nearest
  walkable cell (the surge-exit target sat in the rock band between
  corridors and could never have closed).
  Battery: connectivity 12300/12300 cells reachable + all 12
  objective points PASS, objectives suite 6/6, subway 4/4, unlock
  5/5, probes + atlas zero errors. NEW GATE `verify-catwalk.js` -
  BFS the collision grid, then DRIVE the player through it with the
  real MoveInput vector (no teleports): 65 cells / 23 waypoints from
  the north approach to the surge exit, arrived. "The grid says it's
  connected" is not proof; a body walking it is. Version pair 0.43.0.
  **WATCH:** stage7's SURVIVE THE SURGE is where the campaign bot
  walls (3/3 deaths, minHP 1-9) - it walled there BEFORE this change
  too (see bots7.log), so it is not a v0.43.0 regression, but the
  128px decks make the crossing tighter. If it plays too hard for
  kids, the levers in order are: the surge ring size/interval in
  quest.js (8 per 5s, already x EASE.ring 0.55), then EASE.STORY.ring,
  then widening the decks to 256px (4 grid cells - 128 and 256 are
  the only widths that land on cell lines).

- **2026-08-04 - v0.42.0: LIVING UNDERGROUND (Mark's map-review batch:
  animated water, fungal identity, reservoir story, catwalk vision,
  pump definition).** (1) LIVE WATER: src/systems/sewerflow.js - the
  terrain is cached, so a thin live overlay animates on top (same
  trick as the train): flow dashes drift along every sewer gutter
  toward the sump, shimmer glints cross the Catwalk water, spore
  motes drift down the Fungal Cavern. VFX-DNA rules (per-line phase
  seeds, two-clock sines, zero allocation). (2) FUNGAL CAVERN: whole-
  cavern green moss wash + mossy pools, hero mushrooms up to ~76px,
  and a ZONE EFFECT - thick spores slow the player to 0.78x inside
  ("THICK SPORES..." float on entry). (3) CATWALK VISION answered:
  planks are the fast path; stepping in the water WADES (0.6x slow,
  "WADING..."), enemies unaffected - the maze now means something
  without hard walls (zoneEffectAt in world_sewer.js, speed hook in
  game.js). STAY ON THE CATWALKS sign added. (4) COLLAPSED RESERVOIR
  rebuilt to tell its story: concrete tank ring, three tiered
  drained-basin stains stepping down to the last puddle, crack web
  from the pool rim, and a caved-in NE corner - rubble cone, stone
  boulders, two fallen I-beams, dust fan + STRUCTURE UNSAFE sign.
  (5) PUMP WORKS defined: industrial plate-floor zone, two riveted
  pressure tanks with feed pipes, a floor pipe run linking all three
  pumps, drain channel to the gutter. SPORE ZONE sign at the fungal
  approach. Battery: objectives + subway green, probes + atlas zero
  errors. Version pair 0.42.0.

- **2026-08-04 - v0.41.0: SIGNAGE + STATIONS (Mark: "obvious subway
  distinction and obvious sewer distinction... signs... obvious
  subway hubs... take a nice hard look").** The Underground learned
  to talk. ZONE IDENTITY: wall edges near the Loop Line ring render
  as pale SUBWAY TILE with a cyan accent lip vs warm sewer brick
  everywhere else (_nearRing in _wallEdges). STATIONS: 8 platforms
  (4 ring corners + 4 mid-ring incl. under the Main Grate) - tiled
  decking, yellow safety line, shadowed columns, bench, LOOP LINE -
  STATION board; corner stations SPLIT into two decks capped with
  safety strips so no deck ever runs under a rail, and every
  track-x-track crossing sits on an 80px dark diamond plate with
  steel border + X brace. SIGNAGE (canvas fillText, 10px caps,
  precomputed world-coord list): landmark arrow plates at every
  cavern approach (first walkable pad N/S/E/W), SEWER ACCESS +
  AUTHORIZED PERSONNEL ONLY at the grate, NO SWIMMING (sump), CITY
  VAULT - KEEP OUT (cistern), SURGE ZONE - DO NOT STOP (catwalk),
  MIND THE TRAIN / LOOP LINE plates along the ring. Z-ORDER LAW:
  signage is the map's FINAL paint layer - nothing can occlude a
  sign (a goo blob over the RESERVOIR plate taught us). Also: goo
  banned from ring corridors (the subway stays swept), pump manifold
  got seams + rivets (was a flat lavender slab), reservoir basin got
  the corridor seam grid + stone-toned rubble (no third surface
  value, no dark spots), catwalk ripples ~2x. Judge ran a hard-look
  round (ITERATE, 6 findings) + confirmation round: SHIP - "the
  crossing went from the worst artifact on the map to one of its
  best set pieces." Probes grew sw_sign + sw_station cameras.
  Version pair 0.41.0.

- **2026-08-04 - v0.40.0: THE GRID (Mark: "boundaries more strict...
  a nice straight line at the edge... tiling should not mix... black
  spots in the middle of paths don't make sense").** The sewer carve
  is now QUANTIZED once at region build onto the 64px collision grid
  and cleaned: (1) one smoothing pass joins lone nubs so stepped edges
  read as deliberate tiles; (2) rock components smaller than 12 cells
  (stray debris in walkways) become floor - NOTE THE LESSON: the first
  version removed rock "not connected to the map border", but the
  subway ring is a floor MOAT, so every interior rock mass counted as
  an island and the whole map melted into one plaza (caught on the
  atlas render); size is the correct test; (3) floor unreachable from
  the spawn becomes rock (kills sealed pockets, guarantees ONE
  region). From then on the grid IS the level: carvedAt is a grid
  lookup, solids/paint-clip/wall-edges all read the same cells, so
  every boundary is a hard axis-aligned line and paint === collision
  by construction. Paint clip switched from sampled polygons to
  merged floor-cell rects (_floorRects); pipes + goo now draw inside
  the same clip so decor can never bleed onto rock. The serpentine
  tunnels survive as stepped tile paths (deliberate, Zelda-like)
  instead of wobbly curves. Battery: connectivity 100% + all mission
  points, subway 4/4, objectives (hold + sequence) green, atlas
  clean. Version pair 0.40.0.

- **2026-08-04 - v0.39.0: SEWER READABILITY OVERHAUL (Mark on-device:
  "I don't know if I'm under or in or if there's a roof... anything
  not walkable should be rock, bordered by walls... reconsider").**
  Root cause: the rock's boulder texture put mid-tone shapes over the
  dark that read as a CEILING, and the wall treatment was decorative
  banding, not walls. The fix is the classic top-down dungeon grammar:
  (1) rock is FLAT near-black (#0c1110) with barely-visible mottle -
  no boulders, no cracks, no mid-tones; (2) floor lifted to a clearly
  lighter flagstone (#4a5a52 family) - hard two-value world;
  (3) REAL WALL EDGES: 16px cell scan off carvedAt draws a warm brick
  course (void gap -> #6b5844 brick w/ joint ticks -> pale lip) ONLY
  where floor truly meets rock - no phantom bands across open rooms
  (the old clipped-stroke approach drew corridor edges through
  chambers); (4) noise cut: wet glints, ambient puddles, rock cracks
  all removed; goo recolored to bright slime green MATCHING the d5
  mobs (was swamp-olive) and density reduced to near-sump only.
  Landmark painters remapped to the new palette. Probes + full atlas
  zero errors. Version pair 0.39.0.

- **2026-08-04 - v0.38.0: ?unlock=1 PREVIEW MODE (Mark: "a version
  with all the new levels unlocked so I can try them").** Same live
  build, opt-in by URL param: every BUILT stage shows ACTIVE on the
  mission map (finale stays SIGNAL SCRAMBLED), the stage-7 Hydro-Drill
  seal is bypassed, and story runs get a PREVIEW LOADOUT banner + two
  free upgrades at start (the boss-drop grant path) so late stages are
  testable on a fresh kit. Runtime-only by design: the story save and
  meta wallet are never written by the mode, so dropping the param
  resumes normal progression exactly where it was. The self-healing
  cache reload now PRESERVES query params (it used to strip ?unlock on
  the version-mismatch reload). verify-unlock: 5 checks green (flag,
  all-active, unsealed brief, loadout grant, and param-off = normal
  gating untouched). Version pair 0.38.0.

- **2026-08-04 - v0.37.0: SIGNATURE OBJECTIVES, KEPT SIMPLE (Mark:
  "create some variation... keep them simple so there's no possible
  errors").** Two new objective behaviors, both pure timer/distance
  logic on the proven quest engine. (1) VALVE HOLD (stage 7 B2, now
  CRANK THE VALVES): fetch grew an optional `hold: seconds` - standing
  within 44px fills a progress ring (green when close, gold when
  paused); walking away PAUSES, never resets; audio tick while
  cranking. (2) ORDERED SWITCHES (stage 6 B2, now REROUTE THE VAULT
  POWER, replacing the blueprint fetch): new 'sequence' type - three
  NUMBERED breakers around the Vault flipped 1-2-3; the right one
  chimes + turns green + spawns a guard ring; a wrong one buzzes,
  resets all, and locks out until the player steps 70px back (no
  re-trigger machine-gunning); compass points at the next pending
  switch; banner counts x/3. Carlos/Danny page quips folded into the
  switch lines. Cleanup: next() destroys leftover item/switch visuals
  + the hold gfx (scene-reuse safe). DEFERRED per Mark's caution: park
  herding (build only if provably unbreakable); REJECTED: suburbs
  river crossing; train-riding shelved (the risky one). Battery:
  verify-objectives 6/6 (no instant take, pause-not-reset,
  wrong-order lockout + recovery, completion) + mission/ease/subway
  regressions green, zero page errors. Version pair 0.37.0.

- **2026-08-04 - v0.36.0: THE UNDERGROUND TWISTS (Mark: "add twisting
  and turning spaces... a real subway hub connecting to sewers, not
  just straight lines").** The sewer fabric's third geometry pass:
  every NON-ring tunnel now serpentines (centerline offset +-104px by
  smooth noise, baked into carvedAt so collision still equals pixels),
  junction chambers went lumpy-organic (8 hashed spoke radii lerped by
  angle), and DIAGONAL interchange connectors cut between junction
  nodes (~10 hashed segments, 184px wide). THE SUBWAY RING STAYS
  ENGINEERING-STRAIGHT - the train needs it, and the contrast is the
  design: bored transit tunnels vs hand-dug winding sewers. Paint
  side: _shapesFor emits sampled POLYGONS for winding strips/lumpy
  chambers/diagonal quads; the wall treatment unified into clipped
  boundary strokes (lip under, masonry skirt, edge shadow - works for
  any shape); water gutters and wall pipes are stroked polylines that
  follow their tunnel's curve; ring rails/bridges unchanged. Map view
  schematic deliberately stays straight-line (subway-map style).
  verify-subway 4/4 green after the rework, probes + full atlas zero
  page errors. Version pair 0.36.0.

- **2026-08-04 - v0.35.0: THE LOOP LINE + GLOOP KING REGEN (Mark's
  round on the sewers).** (1) SEWER/SUBWAY COMBO (Mark: "the subway
  rotates around the whole map slowly and it's a constant threat"):
  the outer ring corridors (cols/rows 1 and 17) now carry subway
  RAILS instead of water gutters (world_sewer.js _railsV/_railsH -
  twin steel rails, ties, third-rail warning stripes; the ring passes
  through the Main Grate cavern, which now reads as the station).
  src/systems/subway.js: PC.Subway - a 3-car ghost train orbits the
  16.4k-px ring at 210px/s forever; headlight beam, rumble+shake
  telegraph within 620px, damages the player through the normal
  armor/i-frame math (14 contact), and FLATTENS any food monster on
  the rails (dodge = skill, wake-riding = reward). Sewers-only
  (game.js guards on region id, nulled per create); map view draws
  the ring in gold twin rails. verify-subway.js: 4 checks green,
  zero page errors. (2) GLOOP KING REGENERATED (Mark: the old art's
  center drip "looks strangely inappropriate"): new 8-frame set with
  an explicit flat-skirt prompt (wide melting dome, candle-drip
  skirt, NOTHING central), quantized as before + a crown-gilding
  pass (frames 2-8 came out pale-crowned; topmost-20px band of each
  frame remapped to frame 1's gold so the walk cycle can't flicker).
  (3) Stage 7 renamed DOWN THE DRAIN (v0.34.1, Mark: GOING DEEP
  sounds inappropriate) - chain, mission, VO script all updated.
  (4) Full-map atlas render (map-atlas-sewers.js in scratchpad)
  delivered to Mark. Version pair 0.35.0.

- **2026-08-04 - v0.34.0: MAP 5 - THE UNDERGROUND (the whole Sewers,
  Mark: "complete the entire sewers... same design intricacy and
  philosophy").** The fifth fabric and the first INVERTED one:
  world_sewer.js carves tunnels OUT of solid rock - corridors 256px
  wide on the odd block lines (walls 768 thick), junction chambers
  where lines cross, eight spec caverns; carvedAt() is the ONE
  deterministic source for painter + solids, corridor bounds sit
  exactly on the 64px solid grid so collision === pixels. THREE judge
  rounds to SHIP (verdict: "the most distinctive map of the five"):
  round 1 killed the grid-textured rock (a grid reads as FLOOR - rock
  is now near-black irregular boulder mass), round 2 split the three
  green grammars (moss = desaturated wall-hugging patches; sludge =
  dark-olive outlined puddles with bubbles, zone-gated so clean rooms
  stay clean; mushrooms = cap-on-stem with spots + glow pools, fungal
  only) and built the light logic (grate daylight beam, mushroom glow,
  cistern treasure pool = the only bright spots), round 3 densified
  the mushroom clusters + scaled the Gloop King's junk throne to a
  real centerpiece (stepped junk base, gold-trim tapering seat back +
  finial). Judge residuals (non-blocking, future polish): catwalk
  ripple dashes + pipe couplings, reservoir upper-strip rubble.
  MISSION 7 GOING DEEP (stage7, spec IV.5 lines verbatim): clear
  Junction Alpha -> 3 guarded VALVE WHEELs (pumps/fungal/reservoir)
  -> SURVIVE THE SURGE, the new 'reach' quest type (stepping onto the
  Catwalk Maze arms it; goo boils up around the player every 5s until
  they exit the far side - the timer is the crowd) -> THE GLOOP KING
  (5600 base HP, story-eased like all bosses) -> rescue NAYAH +
  chant. d5 roster blob/drip/moldy/eggy/heap + boss, 23 PixelLab
  pieces (24 generations, ~1035 left), follow-up frames quantized to
  frame-1 palettes. HYDRO-DRILL soft gate per spec I.2: Garage grew a
  GEAR strip (one-time TP gadgets, appears once the Labs are cleared;
  drill 150 TP) and the stage7 node shows SEALED + Vic's verbatim
  gate line + a button that walks you to the Garage. The Old Cistern
  pays a once-per-save coin+gem jackpot on first entry. Map view
  draws the tunnel schematic (dark rock, lit corridors, chambers).
  VO script regenerated: 133 lines, stage-7 spec lines SHIPPED, 11
  new connective lines DRAFT pending Mark. Battery green
  (ease/linear/map + probes, zero page errors). Version pair 0.34.0.
  NEXT: the FINALE - Adventure Tower vertical ascent + CHOMP.

- **2026-08-04 - v0.33.0: MARK'S POST-AUDIT BATCH.** Four asks from
  his review of the campaign audit. (1) RUSH MODE: QUICK RUN renamed
  on the title (only UI spot it's named). (2) EARNED CHESTS: the free
  supply chest at defend-ARM and boss-ARM is gone (Mark: "abilities
  need to be EARNED... unless you beat a boss or collect resources");
  the chest now drops as the REWARD for completing a hold, and bosses
  pay on the kill as before. (3) RECOVERY FROM THE TABLES: story
  kills roll medkits at 3% (rush stays 1.5%); crates + the checkpoint
  patch-up unchanged. (4) VIC'S PAD (src/story/tutorial.js, new
  file + index.html): the opening tutorial is a full-screen
  transmission TO THE PLAYER - scrim, cyan pad frame, INCOMING
  header with blinking signal bars, Vic portrait, five taps with one
  icon per idea (~40 words replacing six radio paragraphs); same
  once-per-save flag. BALANCE FALLOUT of earned chests: stage 1
  re-walled (bot lost the Frank duel 3 straight), root-caused the
  duel itself - the 320px/s lunge vs 190px/s player means RUNNING
  AWAY mathematically never escapes; only a sideways dodge in the
  0.7s telegraph survives. EASE knob grew bossCharge 0.75 (story
  lunge 240px/s - a head-start retreat now escapes a full lunge) +
  bossHp 0.42 (buys back the removed arm chest). ALSO FIXED, found
  by the gate runs: killing a story boss set scene.won which made
  die() A NO-OP for the whole rescue tail - the bot once finished a
  mission at -56 HP immortal; `won` now clears when the quest takes
  over, hp floors at 1 there, and contact/puddle damage stops
  applying once dead. GATE DATA (fresh-save bot, weak dueler): duel
  win rate ~1 in 3-4 at rank 0-1; every loss pays 40-60 TECH so
  rank 1-2 arrive within two retries. Humans read telegraphs far
  better than the bot - MARK SHOULD FEEL THE FRANK DUEL ON DEVICE
  and rule; softening levers if wanted: bossHp 0.35, bossContact
  0.6, or a first-boss-only mercy. verify-v33 (7 checks: rename,
  pad flow, earned chests, odds) + verify-mission (updated: pre-mark
  tutorialSeen - the pad has its own harness; and the v0.19 freeroam
  final-wait fix) + ease/linear/freeroam/garage/map + beam/comet/
  lasso ALL GREEN, zero page errors. Version pair 0.33.0.

- **2026-08-04 - v0.32.0: FULL-CAMPAIGN BOT AUDIT -> STORY BALANCE +
  THE BOSS-AIM BUG.** Mark: "Greatest system to play the game. Try it
  out... test the economy of tech and in cash... see what's too easy.
  Do the whole game as much as we have." Built a PLAYER BOT harness
  (scratchpad bot-play.js): drives the real MoveInput vector, dodges
  crowds, orbits clear rings, kites bosses, steps out of ketchup
  puddles, breaks crates when hurt, taps dialogue, and SHOPS between
  attempts (Garage TECH first, then Sal's priority list). 3 attempts
  per beat, 7-min cap, full economy sampling. BASELINE (v0.31.1):
  **1 win in 18 attempts, 5 of 6 stages hard walls.** Root causes:
  (1) wall-clock spawn phases + no story leveling - travel/fetch burn
  clock so late objectives met phase-5 pressure (129 live at a t=210s
  defend) on a base kit; (2) zero HP recovery between objectives -
  attrition compounded (bot entered stage1's boss at 2 HP); (3) defend
  spiral - pushed out pauses the timer but waves kept spawning, crowd
  only grew (two 400s+ uncompletable holds); (4) bosses quick-run-tuned
  (3000-5000 HP, 20-26 contact vs ~22 DPS kit); and (5) **a real bug:
  PC.aimAt only scanned enemies.pool - AUTO-AIM COULD NEVER TARGET THE
  BOSS** (scene.boss is separate), duel shots streamed along the walk
  direction and hit Frank by accident. FIXES (story tier only, quick
  run untouched): story spawn clock (game.js spawnT - full rate only
  while an objective is hot, 0.25x traveling, capped 210s; timeline
  rings ride it + theme per map roster); checkpoint patch-up (+1/3 max
  HP per objective complete, quest.js next()); defend wave guard (no
  new waves past 45 live); EASE bossHp 0.5 / bossContact 0.75
  (boss.js); boss beat arms with a supply chest like defends; and the
  aim fix (boss is a first-class aimAt target - benefits quick run
  too). VERIFIED: stages 1+2 now WIN FIRST TRY (stage1: full HP at
  every checkpoint, ~100s Frank duel dipping to 3 HP - a real climax;
  stage2 154s comfortable); stage3 attempt1 beat defend+boss and timed
  out only in the final rescue cutscene at the harness's 7-min cap.
  Remaining stage3 "failures" were bot-nav artifacts (minHP 69-100,
  lost in the park's organic geometry - kids can see). Battery green
  (ease/linear/freeroam/garage/map/mission + beam/comet/lasso);
  verify-mission's final wait updated for the v0.19 freeroam seam
  (was stale, expected PC_Results). ECONOMY (measured): guaranteed TP
  m1-m6 = 125/105/125/105/125/125 = 710 + ~10-30 kill TECH per
  mission; Garage max 380/hero -> campaign funds ~2 maxed heroes;
  coins ~0.26/kill + crate fans (15-30) + boss fan -> first Sal's rank
  after ~1-2 missions, deep ranks long-tail; LOSS payouts kept every
  retry meaningful (bot could always buy something after 2 losses).
  Defend zones centered on solid landmarks (park) are slightly awkward
  - flagged, not changed. FIXED-BUILD RESULTS: stage1 WIN 1st try
  (257s, Frank duel 100->36 dipping to 3 - a real climax), stage2 WIN
  1st try (154s, minHP 88), stage4 WIN 1st try (297s, minHP 21),
  stage3 attempt1 beat defend+boss and timed out only in the final
  rescue cutscene (harness 7-min cap); stage5 played FRESH-SAVE
  (conservative, ~half real player power) = 2 duel losses then WIN on
  attempt 3 with garage rank 1; stage6 fresh-save stalled on the
  Behemoth duel but a focused boss-diag PROVED mechanics sound (aim
  locked BOSS, ~23 DPS landing continuously -> ~40s kill at real
  stage-6 power). Remaining bot failures were its own nav/kiting
  ceilings, documented in the logs. LOW-PRIORITY EDGE to verify
  someday: one stage5 win sampled hp=-4 mid-final-beat - possible
  race between the mission-complete heal and the death check.

- **2026-08-02 - v0.31.1: CLARITY + FLAVOR BATCH (Mark's carry-forward
  list).** DESCRIPTION LAW: every passive, shop power-up and the
  jawbreaker's level lines rewritten dummy-proof - name the concrete
  effect AND what it applies to ("Blasts, rings & swings reach 12%
  wider", "ALL weapons hit 8% harder per rank", "Anything you SHOOT
  flies faster"), no stat jargon (Mark: "increased weapon area - what
  does that mean, for what weapons?"). SHARP EYES desc no longer says
  XP (gems are the currency word now). MUSTARD SEED honors its promise
  in story mode: with no level-ups it grants one upgrade outright at
  run start (boss-drop grant path) instead of banking 5 useless XP.
  JAWBREAKER: three REAL hard-candy sprites generated (pinwheel swirl,
  wrapped strawberry - the grandma candy - and a striped mint); each
  shot picks one at random, untinted and SOLID (the bullet system
  ADD-blends everything but pellets - candy frames are excluded or
  they'd glow like plasma), tumbling as it caroms. ADVENTURE TOWER on
  the mission map is a real skyline piece now: stepped silhouette,
  lit window grid with dark gaps, ledges, antenna, and the Ray as a
  layered purple glow with a pulsing pink core - compact enough to
  clear the header (first draft collided with it). Battery green.
  STILL OPEN: city building uniqueness + VOTE NAYAH poster; side
  quests; weapon-combo system (banked).

- **2026-08-02 - v0.31.0: ON-DEVICE FEEDBACK BATCH 2 (Mark, confirmed
  on-latest this time).** ECONOMY CLARITY: story mode shows NO XP
  anywhere - the counter reads `TECH +n` live as gems are collected
  (Mark: "are tech points the same as exp? that's all confusing").
  Two currencies on screen, ever: coins (Sal's) + TECH (Garage). The
  XP bar survives only in quick run, where levelling is the loop.
  TOP DECLUTTERED: MAP button moved to bottom-right above the home
  indicator; the objective banner centres in the space RIGHT of the
  HUD column (`scene.hudRight`) so it can never overlap the tray.
  FIRE ORIGIN: all shots now leave from CENTRE MASS - `PC.fireY(scene)`
  (py - FIRE_LIFT 16) replaced every hand-rolled `scene.py - 4/6`
  across weapons/kits/arsenals/heroes2 (they came from the feet).
  DEFENDS BEATABLE: arming a defend AIRDROPS a power chest at the zone
  (same walk-over grant as boss drops) - with fixed loadouts the hold
  was the wall (Mark: "defend substation is unbeatable"); waves also
  slowed 4.5s/8 -> 7s/6 and stage1's hold cut 60s -> 40s.
  START WHERE YOU STOOD: same-map missions launched from the free-roam
  board no longer teleport you back to the district entry
  (PC.STORY.pendingSpawn carries the position through the restart).
  MAP 1 REWORK: the Nourish-Ray Stage is now THE DEMO SITE - the
  wrecked demo stage where the story began (broken platform, torn
  "THE END OF HU-" banner, scorch blast, the first purple goo, hazard
  tape); Central Plaza got ring paving + fountain + planters/benches/
  flags; the Mission Board is an OPEN KIOSK that reads as what it does
  (signboard of pinned notices, MISSIONS header, gold GO! note,
  floodlight) - Mark asked twice what that building was, because it
  WAS just a building. Full battery green.
  STILL OPEN (carry-forward): dummy-proof ability descriptions;
  jawbreaker as real hard candies; city building uniqueness + VOTE
  NAYAH poster; finale tower node art; side quests; weapon-combo
  system (banked).

- **2026-08-01 - v0.30.2: ON-DEVICE FEEDBACK BATCH 1.** Mark played a
  long session and filed ~19 notes; this is the half that was breaking
  the session. **THE BIG ONE - STALE INDEX:** he had been playing
  v0.29.0 while believing it was v0.30.1, which invalidated four of his
  observations (no HP gauge, level-ups still firing, spawns still
  brutal). `?v=` busts every SCRIPT but index.html itself has no
  buster, so a CDN can serve an old index forever. FIX: `version.json`
  + a boot check in index.html that fetches it uncacheable and, if the
  build differs, reloads ONCE against a fresh URL (sessionStorage
  guard, no loop). **version.json is now part of the version-lockstep
  set with PC_BUILD.** THE REST: the "persistent cone on the character"
  was `itemGlow`, a muzzle-cone sprite pinned to the hero and pulsing
  forever - CUT, and `vfx.muzzleFlash` is now a no-op so every call
  site stays valid (Mark: "the muzzle flash effect is not good"). The
  objective banner's panel was hardcoded at y 27 h 15 while the TEXT
  moved with the type scale in v0.27.2, so the text hung below its own
  bar - the panel is MEASURED from the text now (the same R4 lesson as
  the dialogue box; watch for other hardcoded panels). The intro TV was
  sized in pixel constants tuned at BASE 312 and floated small and high
  after the zoom-out - the set is proportional to the viewport now and
  centred in the space ABOVE the dialogue box. Spawn pressure halved
  again (story 415 -> 268 spawns/min, cap 156 -> 109). NEW SCENE
  `danny_interview` replaces the brooding `danny_room` beat: Danny
  answers the press on camera ("I'm gonna find my team - and we're
  gonna put this city back together"), with two new PixelLab stamps
  (cs_reporter, cs_danny_mic) and press-flash pops. Battery green.
  **STILL OPEN from that session, in Mark's words** (next batches):
  ability descriptions must be dummy-proof ("increased weapon area -
  what does that mean, for what weapons?"); the bouncing candy weapon
  should look like real hard candies and vary between them; city
  buildings need per-building uniqueness; the VOTE NAYAH FOR MAYOR
  poster Easter egg is missing; the Nourish-Ray Stage and the Mission
  Board don't read as anything; buildings have openings you can't
  enter (walk-on-top confusion); side quests still unbuilt; the finale
  tower node on the mission map needs detail; and BANKED for later -
  combining weapons/abilities into OP combos.

- **2026-08-01 - v0.30.1: HP GAUGE + THE LOADOUT TRAY (Mark: "easier to
  read hp bar and a section under that, that shows which abilities and
  weapons have been chosen and filling out the boxes. Like vampire
  survivor does").** HP was a 70x8 sliver of flat colour; it's now a
  framed gauge - dark socket, lit top edge on the fill, segment ticks
  every 25 HP, the number printed on the bar, and the fill shifts
  CHERRY -> CHEESE -> KETCHUP as it drops, so "am I hurt" is readable
  without counting pixels. THE TRAY: two rows of slot boxes under the
  bars - 4 weapons (cyan) over 4 passives (lime) - each filled slot
  showing its icon on a slate bed with a rank pip on a dark chip, gold
  frame + ★ when maxed or evolved; empty slots stay near-black with a
  dash so a kid can SEE what's still open. The whole block is inset off
  the screen edge and the run stats moved below it. TWO PHASER GOTCHAS
  worth keeping: (1) a Container renders children in ADD order and
  IGNORES their depth, so the slot icons had to be attached AFTER the
  hud graphics or the opaque box beds painted over them - hence
  `attachLoadout()` called last; (2) icon frames are NOT a uniform
  source size, so a fixed setScale let some art spill out of its box -
  use setDisplaySize. Full battery green (ease/linear/map/labs/
  suburbs/park/freeroam/garage/beat4).

- **2026-08-01 - v0.30.0: THE PROGRESSION REWORK (Mark: "make the game
  a little easier, the enemy spawns are overwhelming... I don't think
  our players should level up in story mode, it should only be
  gathering exp and cash and then upgrading after completions or
  losses... give the bosses a power up drop... players only gain
  abilities by buying them or defeating bosses").** Four changes that
  only work TOGETHER, which is the thing to understand before tuning
  any of them: in a survivors-like the spawn ramp is balanced against
  an in-run power curve, so removing level-ups without flattening the
  ramp would have made minute 4 unwinnable - the exact overwhelm Mark
  reported, worse. THE EASE KNOB: `PC.EASE` in config.js, two tiers
  (QUICK / STORY), multiplied into the director's interval + live cap
  and into quest ring/clear counts - ONE place to tune pressure
  instead of four spawn tables. Story at 4:00 went 643 spawns/min @
  cap 260 -> 415 @ 156 (measured by verify-ease, not eyeballed).
  `PC.TIMESCALE` HP/DMG per minute softened 0.10/0.04 -> 0.06/0.025
  for the same reason. NO STORY LEVELLING: gainXp banks
  `scene.bankedXp` and returns - no card pick ever interrupts an
  objective, the HUD reads `XP nnn`, and the XP bar fills toward the
  next TECH chunk so banking still has a heartbeat. Quick run keeps
  the classic level-and-pick loop untouched (it's the arcade mode).
  THE PAYOUT: results converts banked XP -> TP at 10:1 on a WIN and on
  a LOSS - a defeat is now productive, which is what makes the
  "upgrade after completions or losses" loop honest. Coins already
  persisted on pickup. BOSS DROPS: `PC.Boss.die` calls
  `scene.dropBossPower()`, leaving a glowing chest where the boss
  fell; walking over it GRANTS one existing upgrade via PC.applyCard -
  new weapon > evolution > rank-up, never a heal - with a one-line
  reveal banner. No menu, no decision: in story mode this is the only
  power spike inside a mission and it should feel like a trophy.
  NET SHAPE: abilities now come from Sal's (coins), the Garage (TP,
  now fed by every run), and bosses. GOTCHA FIXED: fx.burst asked for
  5 frames of a 4-frame fx_levelup set. New harness verify-ease.js;
  full battery green (linear/park/labs/suburbs/freeroam/map/garage/
  beat4). OPEN QUESTION for Mark after he plays it: with a fixed
  loadout, a mission with no boss (e.g. beat 4) has no power spike at
  all - if that reads flat, the fix is a mid-mission supply crate that
  grants like the boss drop, NOT re-enabling level-ups.

- **2026-08-01 - v0.29.0: THE DISTRICT MAP (Mark: "put a map view when
  the player presses pause or goes to the menu for story mode - it'll
  help with navigation").** The districts are 7680px square and the
  camera shows ~400 of that, so the compass arrow alone never answered
  "where am I / what's around me." NEW `src/scenes/mapview.js`
  PC_MapView, an overlay scene on the shop/garage contract
  ({overlay, resume} pauses the run; {back, mapId, missionId} previews
  from the menu). It draws a SCHEMATIC from each layout engine's OWN
  geometry - park polylines + ponds, suburb streets + culs + frosting
  rivers, labs road bands with glowing seams, city street grid - so a
  district reads as itself at a glance. On it: numbered landmark lots
  (legend below), the live objective as a pulsing gold ring, walk-in
  storefronts wearing $ / G chips instead of an index (one chip per
  lot - stacked markers collided), YOU as a pinging green dot, the
  free-roam board as NEXT, plus an objective strip with distance +
  8-point compass and a MISSION checklist (done / now / coming).
  ENTRY: a [MAP] button top-right in story runs only (a quick run has
  no district), M or ESC on desktop; and a 4th MAP button on the
  mission map footer. THE BUG THIS SHOOK OUT (worth remembering):
  GameScene is ONE instance reused for every run, so conditionally-
  created HUD objects persist as DESTROYED objects into the next
  create - the quick run re-attached the story run's dead buttons and
  Phaser threw `undefined.sys` inside uiAttach. Null every optional
  HUD field at the top of create. New harness verify-map.js: MAP
  pauses + opens on top, nothing moves or takes damage while it's up,
  RESUME restores the same spot, the clock is frozen, and the menu
  preview runs with no game behind it - across all four districts.
  Full battery green (linear/freeroam/garage/park/suburbs/labs/text).

- **2026-07-31 - v0.28.0: SUPER DUDE LABS (Map 4 / beat 6) + THE
  REVEAL.** The fourth fabric: INDUSTRY (`src/systems/world_labs.js`
  PC.LabsLayout) - strict Manhattan service roads (hazard-stripe
  edges, glowing cyan lab seams, dashed junctions), warehouse/server-
  shed filler walked along the roads, chain-link YARDS (tank farms /
  crate stacks / cable spools, gate gaps), OVERHEAD PIPE RUNS that
  cross roads on stanchions (SE-displaced shadow sells the height),
  conveyor belts, floodlights/valves/forklifts, oil stains + grates -
  and the mutated-JUNK story layer (purple goo, glinting junk piles,
  sparking wires, can heaps) heaviest around Central Control, whose
  roof is cracked open and erupting. Landmarks: Front Gate (booth,
  barrier arms, SUPER DUDE LABS sign), Reactor Yard (dome NORTH of
  the yard so the defend ring is walkable - a solid dome centered on
  the quest spot made B3 unwinnable, caught by verify-labs), vault
  (bolted plating + giant hatch wheel), roofless Assembly Hall
  corridor, twin Cooling Towers, Antenna Array (glow ring + dishes +
  lattice mast), Central Control, Loading Docks. Mission 6 "SIGNAL
  LOST" (`mission6.js`, spec cast lines VERBATIM + new connective
  lines in VOICE_SCRIPT.md): clear gate -> 3 blueprint pages at the
  vault -> stabilize reactor 70s -> VENDING BEHEMOTH (hp 5000,
  rear/lunge) -> rescue CARLOS at the Antenna Array, where
  {action:'reveal'} plays THE REVEAL (quest.towerReveal: world dims,
  Adventure Tower silhouette rises, a cyan signal arc traces up to
  the Ray's glow, flash, release) before the chant. d4 roster is
  REAL PixelLab art from day one (pl-batch-d4.py, 22 gens: zipper/
  chipbag/soda/burger/microwave + boss walk x4 + poses; ~1068 gens
  remain). Critters gated to park/suburb fabrics (a squirrel wandered
  into the labs). Spawn set 'junk' + ringKinds row. verify-labs.js
  B1-B5 ALL GREEN incl. the reveal; full battery green.
  JUDGE LOOP (3 rounds): R1 kills - hall floor painted OVER its own
  belts (set-piece FLOORS now paint before belts), vault a flat mauve
  field (panel grid + giant south vault door), antenna a 2px mast
  (real lattice tower + kiosk at ring center), pipes read flat
  (stanchion LEGS + displaced shadow). R2 lesson - the fx contact-
  sheet tool screenshots THROUGH the game canvas and silently broke
  when BASE grew to 400; sheets are now composed from the PNGs with
  PIL (canvas sized from content, clipping impossible). R3 - boss
  frames from separate generations DRIFT (brown trim on rear_2/
  lunge_1, green moss on lunge_2); a shared-palette quantize can't
  fix mis-colored source REGIONS - the 3 bad frames were REGENERATED
  off clean pair-mates with explicit color anchoring + negative_
  description, then all 8 remapped to walk_1's 14-color palette
  (audit by the judge's own metric: drift px 3276-5220 -> 45-900 =
  legit snack-window content). Labs SHIP; park re-confirmed SHIP.

- **2026-07-31 - v0.27.0: SWEET SUBURBS (Map 3 / beat 5) + park detail
  layer (Mark: "add that layer of detailing, and let's build the next
  map... think about it logically, what the design philosophy should
  be").** THE PHILOSOPHY, now doctrine: each map gets its own GEOMETRY.
  Central = grid (order). Park = organic (no straight lines). Suburbs =
  CURVES WITH REPETITION - crescent streets ending in cul-de-sac
  circles, houses repeating with small variations; the dessert flood
  VIOLATES that domestic order and its gradient (heaviest at the
  Bakery, thinning to the Welcome Sign) silently points the player at
  the boss. NEW `src/systems/world_suburb.js` PC.SuburbLayout (drop-in
  sibling of ParkLayout - region.js just branches on fabric): gentler
  sine-curved street network w/ sidewalks + dashed centerlines + 4
  turnaround circles (manhole + chalk hopscotch), houses WALKED ALONG
  the streets (anti-overlap hash; pastel body + roof-plane/ridge +
  fenced backyard + yard prop pool/playset/grill + mailbox + bushes),
  driveways as ROTATED slabs connecting each house to its own street
  anchor (captured at build time) with the family car parked at the
  driveway's angle, frosting ROOF drifts + eave drips where flood>0.55,
  suburban shade-tree lattice (rim treeline; area-scaled), candy
  lattice (gumdrops solid/canes/cherries/drifts), 2 authored frosting
  RIVERS out of the Bakery, ice-cream trucks/lamps/hydrants along
  streets. Landmarks: Welcome Sign, frosting-lake Community Pool
  (loungers/umbrellas/floaties/towels), School (courtyard wings, roof
  court, "HELP!" banner + faces at windows = the trapped-kids story
  hook), Rec Center BALLFIELD (defend), Water Tower tank, THE BIG OAK
  (area-scaled canopy tufts + tire swing at the player approach),
  Block Party ruins (striped pop-up tents, tipped tables/grill,
  balloons), THE BAKERY (dark roof + frosting eruption + rivulets +
  scalloped awning + display windows w/ little cakes). ART: PixelLab
  balance hit $0 - the d3 dessert roster (donut/chip bit/cupcake/
  frosting sludge/cookie golemite; walk x2 + stills) and the LAYER
  CAKE COLOSSUS (walk x4 + rear/lunge poses) are procedural painters
  in NEW `src/handart_d3.js` (PC.HANDART layer: real art > handart >
  generic blobs, so future PixelLab PNGs replace them with zero code
  changes). Mission 5 "SUGAR RUSH" (`mission5.js`, spec cast lines
  VERBATIM; connective lines new - Mark to review in VOICE_SCRIPT.md):
  clear cul-de-sac -> free 3 kids at the School (fetch w/ NEW per-item
  dx/dy spread + icon override; Pip's line rides pickup 1) -> defend
  ballfield 60s -> LAYER CAKE COLOSSUS (hp 4200, rear/lunge anims) ->
  rescue KEVIN. quest.ringKinds is table-driven now (suburb ring bug:
  d1 street food spawned on the cul-de-sac clear).
  **v0.27.1 CORRECTION (Mark):** the "PixelLab balance $0" claim above
  was THE DOCUMENTED MISTAKE (PIXELLAB.md billing note, now promoted
  to the top of that file): /v1/balance always reads $0 - the real
  meter is /v2/balance (subscription generations; ~1092 remain). REAL
  PixelLab art for the whole d3 roster + LAYER CAKE COLOSSUS (walk x4
  + rear/lunge) generated via the proven pl-batch-d2 recipe (22 gens,
  pl-batch-d3.py) and manifest-registered - the handart_d3.js painters
  are now the offline fallback layer they were designed to be.
  Park detail layer
  same session: real CAROUSEL painter (the round-water branch was
  painting lily pads + ducks ON the carousel), terraced AMPHITHEATER
  with stage, softened pine, hedge contrast. JUDGE LOOP (2 rounds):
  R1 ITERATE - 4 of 8 landmarks failed at play scale (Big Oak flat
  green fields; Bakery front bare + sign truncated to "THE B" - a
  canvas textAlign STATE LEAK from id-keyed painters into the shared
  name plate, fix at the source; School slab w/o story hook; Block
  Party invisible) + driveways floating + pool south bare + 2 enemy
  retints. All applied; area-scaling reused (the zoo-pen lesson).
  R2 kills: driveway slab crossed a road (anchor = street CENTERLINE
  -> clamp at the curb), and TWO landmarks failed the LOT-FRACTION
  TRAP - a 1600px lot's props placed by fraction land outside the
  ~400px viewport centered on the door column; dressing must be
  DOOR/CENTER-ANCHORED (school banner, bakery windows/rivulets/vents).
  R3 verdict: SHIP; the same round re-judged the PARK and its last
  three notes shipped too (pier -> T-head destination w/ railing +
  lantern + varied planks + flanking reeds/pads + water dither; zoo
  walkway bunting/bench/popcorn cart; bakery drip taper + cherry
  shadow tint). VERIFIED: verify-suburbs.js B1-B5 end to end ALL
  GREEN + full battery (park/linear/freeroam/garage/beat4) green,
  zero errors.
  NEXT: Map 4 SUPER DUDE LABS (stage6, rescue Carlos, VENDING
  BEHEMOTH, the Tower reveal) - spec'd in STORY_SPEC Map 4; needs a
  'labs' fabric (industrial: conveyor yards, pipe banks - a THIRD
  geometry variant: rigid but diagonal/industrial?) + d4 junk roster
  (art: handart_d3 pattern until PixelLab top-up).

- **2026-07-30 - v0.26.0: THE ORGANIC PARK (Mark: "a natural feeling
  park, mostly no straight lines... same level of attention to detail
  that you gave the city. Then subject your design to an agent to judge
  your work and then loop that").** `src/systems/world_park.js` is now
  `PC.ParkLayout`, a full organic layout engine that replaces the city
  grid for `fabric:'park'`: a hand-authored node graph (entrance -> hub
  -> 3 loops + 2 dead-end spurs) rendered as sine-perturbed WINDING
  paths; a deterministic TREE LATTICE (88px cells, value-noise density
  with a treeline boost near the map edge) shared verbatim by the
  painter AND `solidsForChunk` so collision always matches pixels;
  grand oaks (r 42-62) / oaks / maples / pines / bushes / rocks /
  stumps / logs; soft-edged grass mottle + flower clusters from the
  same noise field; 5 organic ponds; lamps/benches/trail signs bucketed
  along the paths; a swingset+slide+seesaw playground on a sand blob;
  brick-pillar PARK GATES with an ADVENTURE PARK arch and a clipped
  HEDGE perimeter; and the deliberately RIGID zoo pocket - gravel
  grid, central walkway, 2x2 THEMED habitats (savanna/jungle/ice/
  waterhole) with plush-style painted animals, feed troughs, double-
  rail fences, bunting, ticket booth, CITY ZOO arch. NEW
  `src/systems/critters.js`: pooled ambient squirrels/birds/rabbits
  (PixelLab sprites) that idle, hop, and SCURRY from the player; they
  spawn INSIDE the viewport away from the player - the first draft
  spawned them off-screen and nobody ever saw one. region.js: Big Pond
  got daytime water (#38678a base, dithered band seams, sparkle), lily
  pad clusters, 10px ducks with V-wakes, and a plank PIER that is the
  mission dock (quest.spotOf water branch); greenhouse/aviary/ranger
  got roof painters. THE JUDGE LOOP (3 rounds, per Mark's instruction):
  an agent re-read Mark's verbatim brief against full renders each
  round. R1 kills: grass mottle on the 8px lattice read as BRICK
  (fix: unaligned soft fills); trees smaller than the player read as
  agave (fix: grand tier + sharper clustering); zoo was an empty tan
  floor. R2 kill, the important lesson: the zoo pens are ~626x396 EACH,
  so absolute dressing counts ("3 animals") vanished into flat colour
  fields - ALL habitat density now SCALES WITH PEN AREA (~14 animals/
  pen + props; rule: every screen-sized patch shows an animal + a
  prop). R3 verdict: SHIP. Verified: verify-park / beat4 / linear /
  freeroam / garage all green, zero page errors. DEBT (judge's queued
  polish list): amphitheater + carousel are the last two POIs that read
  as debug geometry at map scale; pine/rosette still the weakest tree
  shape; hedge lit-lobes could use one notch more contrast vs grass;
  small-pond ducks only on r>120 ponds.

- **2026-07-30 - v0.25.0: THE TEXT STANDARD (Mark's on-device shot:
  "inspect all text and text boxes for dialogs, they almost always spill
  out and are too small or not formatted well. Create some rules to
  standardize quality").** THE AUDIT: 98 text objects using FIFTEEN font
  sizes from 6px to 26px with no system, and only 7 declaring a wrap
  width - 91 could overflow. Level-up cards explained what they DID in
  7px. NEW `src/systems/ui.js` = the standard: six roles (micro 8 /
  caption 9 / body 11 / label 13 / title 18 / display 26), PC.SAFE 10 +
  PC.SAFE_BOTTOM 16, and helpers `PC.ui.text/fit/panelFor/measure/
  clampRect`. Rules R1-R7 written up in `docs/UI_TEXT_STANDARD.md`
  (pick a role not a px; sentences never below body; variable text MUST
  wrap or fit(); panels MEASURED from their text; safe area; stroke over
  gameplay; a dialogue box never exceeds 45% of screen height).
  DIALOGUE BOX REBUILT - it was the actual failure in the screenshot:
  fixed 74px tall regardless of content, text column starting 6px INSIDE
  the portrait well, 9px body copy, ▼ in the very corner, and the panel
  8px off the bottom (under the home indicator) with the version stamp
  printed inside it. Now it MEASURES the line and grows, the column
  clears the portrait, body is 11px, ▼ is inset, and it clears
  SAFE_BOTTOM. The in-game build stamp moved TOP-right, because
  bottom-right is dialogue territory. Cards: title 8->11, desc 7->9.
  fit() applied to mission titles, mission-map node labels and garage
  kit names. TWO BUGS THE SCREENSHOT EXPOSED: (1) "foes -31" - onKill
  decremented liveCount unconditionally, so overlapping damage (two
  bullets, an AoE tick) double-counted the same enemy and the counter
  drifted negative AND kills/gems were double-awarded; now guarded on
  e.active + clamped at 0. (2) the fps readout and dev SWARM button were
  visible in normal builds; both are DEV_MODE-only now. VERIFIED
  (verify-text.js) at THREE phone shapes (19.5:9, 16:9, landscape) with
  short / real / deliberately-overlong copy: text never crosses the box,
  box always fits name+text+padding and never shrinks as copy grows,
  clears the bottom safe area, column clears the portrait, body >= 11px,
  box under 45% of screen height. linear/freeroam/garage/park green.
  DEBT: the other ~90 text objects still use literal sizes - not broken
  (fixed strings, fixed boxes) but new work should use PC.ui.

- **2026-07-29 - v0.24.0: MAP LAYOUT PASS (Mark's whole-map critique via
  tools/map_atlas.js).** THE STRUCTURAL FIX - "it shouldn't cover
  streets": landmark rects were block-sized minus a 20px inset, so every
  lot bulldozed the fabric's road bands and left slivers. Landmarks are
  now placed in LAND PARCELS: the fabric puts a 128px road at 192..320
  of each 512 cell, so the land between streets is a 384px square
  straddling the cell boundary. `PC.PARCEL` + `PC.parcelRect(c0,r0,c1,r1)`
  in region.js; map data coords are PARCEL indices now, and 1 parcel =
  "1 square" in Mark's sizing language. MARK'S SIZES, applied: City Hall
  4, Bloom Tower 4 (squarely centred), Frostbite Bank 4, Central Plaza
  6, Substation 2, Sal's 1, Diner 1, Garage 1, Mission Board 1,
  Nourish-Ray Stage 1 (it was oversized AND unreadable - "I don't even
  know what that's supposed to be"; still needs its own painter).
  PARK SHAPES, per Mark: landmarks take `shape` and `fenced`. New
  `_organicPath()` traces a sine-perturbed ellipse keyed to the landmark
  id, so open lots get WAVY outlines instead of rectangles ("should be
  wavy, like an actual park"); `shape:'round'` gives the pond concentric
  water bands + ripples and the carousel a disc; `fenced:true` rings the
  Zoo Enclosures with a post fence and a south gate gap (Mark: "create a
  sectioned off space for the zoo"). ENGINE FIX the layout exposed:
  several quest beats hardcoded "+ h/2 + 80" to put the action on the
  apron OUTSIDE a building's south face - correct for solid lots, but it
  landed objectives outside OPEN ones entirely (the now-open Park Gates
  never triggered). New `PC.Quest.spotOf(mk, pad)` is the single source
  of truth: open lots use their centre, solid lots the apron. Used by
  targetXY, the clear ring, the defend zone + its waves, and the boss
  spawn. Harnesses now travel via `quest.targetXY()`/`spotOf()` rather
  than recomputing offsets, so future map shapes can't break them.
  (Test gotcha: with Vic's tutorial running, objective 0 is unarmed and
  targetXY is legitimately null - wait for idx>=0 first.) All green:
  park / beat4 / freeroam / linear / garage / region.
  STILL OPEN from the critique, in value order: the filler fabric is
  uniform wallpaper (wants block TYPES - dense/sparse/lot/plaza), the
  landmark plates are still flat colour slabs needing per-landmark
  interior painters, and ~40% of each map has no reason to be visited
  (side quests + loot).

- **2026-07-29 - v0.23.1: VFX DENSITY + PARTICLE BUMP (Mark on v0.23.0:
  "they're fantastic... increase the pixel density a little bit and
  particle effects maybe just a little bit").** THE METHOD, stated so it
  can be repeated: these effects are CODE-DRAWN into the atlas at a
  NATIVE frame size, then displayed at a scale. Density = raise the
  native size and lower the display scale by roughly the same factor -
  the on-screen footprint barely moves while the number of source pixels
  inside it goes up. (Do NOT push display scale below ~1.0: nearest-
  neighbour would start DROPPING source pixels and it shimmers.)
  Applied ~1.4x: bolt 22x10 -> 30x14 (display 1.4 -> 1.1), splat 44 ->
  60 (1.45 -> 1.15), flame 28 -> 40 (divisor 26 -> 38), puddle 48 -> 64
  (1.4 -> 1.05), muzzle 20x13 -> 28x18, pop 32 -> 40, spark 16 -> 22.
  PARTICLES up a notch: bullet trail interval 32ms -> 22ms w/ the ghost
  pool 46 -> 72, sparkle chance 0.45 -> 0.7, splat droplets 16 -> 22,
  ketchup gobs 7 -> 11, flame tongues 3 -> 4 per segment, embers 3.0 ->
  5.0/s, muzzle ejects 3 sparks. FX cap 260 has room; measured 57-60fps
  with 8 bolts + trails on screen. ALSO: `fx.update` now FADES the last
  third of every burst - nothing pops out of existence any more, which
  is the difference between "an animation ended" and "the smoke
  cleared". Muzzle re-tuned for the bigger canvas (core was swamping
  the cone at 28x18). All green: verify-vfx + park + freeroam.

- **2026-07-29 - v0.23.0: THE VFX QUALITY PASS (Mark: "let's make sure
  we sift through our animations and make sure they have that premium
  feeling quality... take your time, don't do a quick pass").**
  **THE SHARED LESSON**: every effect Mark disliked was a ROUND,
  UNDIRECTED primitive - a circle for a splash, a ring for fire, an orb
  for a bolt. The fix each time was SHAPE + DIRECTION. All new painters
  are scanline-drawn (fillRect per column) so edges stay crisp pixel art
  instead of the soft anti-aliased curves arc() gives.
  **1. DANNY'S BOLT** (assets.js `bolt` kind): `proj_resizer` was a real
  PNG of a round blob - REMOVED FROM THE MANIFEST so the new procedural
  art wins; re-registered NON-SQUARE (22x10) so rotation reads. Profile
  is deliberately asymmetric - long thin tail swelling to a blunt round
  nose at 78% - because a shape that tapers at BOTH ends reads as a lens
  and loses its heading. Layers: outer glow, body, front-loaded heat,
  white-hot core, tail wisp. `proj_drone_bolt` too.
  **2. BOLT BEHAVIOUR** (weapons.js): rotation is now recomputed EVERY
  FRAME from (dx,dy) - homing/boomerang shots used to keep their launch
  angle forever, which nobody noticed while the art was a circle. New
  46-strong GHOST pool: each after-image copies the bullet's own frame +
  rotation and fades/flattens, so the streak always matches the shot.
  Plus sparkle flecks.
  **3. THE ON-SCREEN LAW** (Mark: "it's firing too far off screen"):
  new `PC.onScreen(scene,x,y,inset)` + `PC.viewReach(scene)`. aimAt now
  refuses off-screen targets AND clamps any weapon's range to half the
  viewport; bullets fizzle (spark) 4px inside the view edge instead of
  sailing hundreds of px into the dark. Danny's nominal 420 range vs a
  ~156px half-screen was the whole complaint. Balance re-measured after:
  415 kills / 321s / no deaths - targeting got BETTER, not starved.
  **4. KETCHUP** (assets.js `splat` + `puddle`): the splash is 7
  irregular overlapping lobes (never a circle) with 16 STREAKED droplets
  flung outward; the lingering puddle is the same idea settled, plus wet
  gloss. Landing now = big rotated splat + impact flash + 7 small
  rotated sauce gobs that land a beat later + a shake. fx.burst gained
  `scale`, and `fx.burstRot` randomises the angle so repeated splashes
  never look stamped.
  **5. FLAMES** (assets.js `flame` + vfx heatBed + arsenal3): each
  burning segment is now THREE animated flame tongues (4-frame loop,
  per-lick phase/height/lean) standing on a HEAT BED - five stacked ADD
  bands red->orange->yellow that read as the gradient Mark asked for.
  Replaces one tinted ring. `PC.Vfx.heatBed(x,y,r,i)` is stateless:
  callers re-submit every frame, the renderer owns the look.
  **6. MUZZLE**: was a 12px blob on turrets only. Now a DIRECTIONAL
  20x13 cone (bright narrow at the barrel, widening + fading to nothing)
  with back-blast rays, aimed by an angle argument - and fired on EVERY
  energy shot from BulletSystem.fire, not just turrets.
  **7. ZOOM**: BASE 340 -> 312 (~8% closer) per "I would still zoom up
  again just a little bit"; it also pulls the firing boundary in.
  TOOLING: `scratchpad/fx-sheet.js` renders any set of atlas frames
  blown up (FX_ROWS env var) - the iteration loop for painters without
  playing the game. VERIFIED (verify-vfx.js ALL GREEN): heading
  orientation in 8 directions incl. after a homing turn, edge stop
  (travelled 158 vs half-width 156), off-screen targets refused,
  after-images present and fading, ketchup lands as a splat, grease
  burns as 3 flame tongues on a heat bed. park/freeroam/garage
  regressions green. GOTCHA: pi and -pi are the same heading - compare
  angles modulo 2pi or a correct implementation looks broken.

- **2026-07-29 - v0.22.0: BOSS ANIMATION STATES + BEAT 4 (Mark: "make
  sure the Broccolisk has multiple animations to make them look good...
  let's move on with the next step").** HALF THE CAMPAIGN IS NOW
  PLAYABLE (beats 1-4 of 8). **BOSS ANIMS**: PC.BOSSES entries take an
  optional `anims` map of STATE -> {set, frames, fps}; the boss already
  had a real state machine (intro/active/telegraph/charge) that was
  wearing the walk cycle throughout. Broccolisk now plays `rear` (2f)
  on the wind-up and `lunge` (2f) on the strike. Art: 4 new frames via
  pixflux + init_image off walk_1. **KEY LESSON**: init_image at
  strength 260 keeps identity so well that the generated poses were
  nearly indistinguishable at 128px - generated pose art ALONE does not
  read. Fixed with POSE AMPLIFICATION in code (the VS "code-side life"
  law): telegraph scales 1.18x/1.34x + tilts -9deg over 0.55s (rears
  up), charge scales 1.30x/0.84x + tilts into its heading with a
  vibration (stretched strike), and the sprite now flips to face the
  player. That combination reads instantly; the art gives the detail,
  the transform gives the silhouette. Missing frame sets fall back to
  the walk cycle via a texture check, so Big Frank is untouched and any
  future boss can ship with partial animation. **BEAT 4**: NEW
  `src/data/story/mission4.js` - "CRITTER PATROL", Josh's park
  spotlight (clear the amphitheater 18 / round up 3 CRITTER CRATEs at
  aviary+carousel+pens / settle the pens 45s, 105 TP, no boss, no
  rescue). DATA-ONLY - no engine work at all, which is the pipeline
  paying off. Its dialogue is NEW and in-voice (Josh: "Sleepin' like
  lambs. Well. The lambs are. The ostrich has opinions.") - MARK TO
  REVIEW. VERIFIED (verify-beat4.js ALL GREEN): each fight state uses
  its own frame set, Big Frank falls back to walking, beat 4 loads as
  Josh w/ ROPE CYCLONE on the park fabric, all three objectives play,
  105 TP banked, chain points at beat 5. park/freeroam regressions
  green. NEXT: Map 3 (Sweet Suburbs) for beat 5 + rescue Kevin, or
  side-quest encounters in free roam.

- **2026-07-29 - v0.21.0: MAP 2 - ADVENTURE PARK IS PLAYABLE (beat 3).**
  The campaign is now two maps deep and the data-driven map pipeline is
  PROVEN: a whole new district cost one painter + two data files.
  NEW `src/systems/world_park.js` (PC.paintChunkPark - same 512px block
  geometry as the city so COLLISION IS FREE AND IDENTICAL: road bands
  become gravel garden paths w/ stone edging, and the deterministic
  quadrant "buildings" are repainted as HEDGE BLOCKS straight from the
  same PC.defaultChunkSolids rects. Lawn gets world-aligned mow stripes,
  tufts, clover + tiny wildflowers; hedges get cast shadow, lit top
  face, canopy lumps and occasional topiary). NEW `src/data/story/
  map2.js` (8 landmarks: Park Gates / Greenhouse / Zoo Enclosures /
  Big Pond (open) / Carousel (open) / Aviary Tower / Amphitheater /
  Ranger Station; `fabric:'park'`, `spawnSet:'park'`) + `src/data/story/
  mission3.js` ("GONE WILD" B1-B5: clear the gates 20 / cap 3 VINE CAPS
  / hold the pond dock 50s / BROCCOLISK / rescue JOSH; spec IV.2 cast
  lines VERBATIM, connective lines new). PLUGGABLE SEAMS ADDED: region
  picks its ground painter from `def.fabric`; `PC.SPAWN_SETS` gives
  each map its own roster (director reads `region.def.spawnSet`);
  `PC.BOSSES` table + `new PC.Boss(scene,x,y,id)` so a boss beat names
  its boss (`boss:'broccolisk'`, 3400hp); `scene.bossBanner(name)`
  shared by patrol + story. ART (19 gens, ~1124 left): 5 feral produce
  (apple/tomato/melon/banana/peeler, walk x2 + inert still each, frame
  B via init_image per PIXELLAB recipe 4) + THE BROCCOLISK 4 frames
  (64 -> x2 NEAREST to 128). All registered in manifest.js - the d2
  slots were procedural placeholders before. TWO BUGS THE HARNESS
  CAUGHT (both invisible to a smoke test): boss.js line 132 animated
  the walk cycle off `PC.BOSS_D1.key` so the Broccolisk WORE BIG
  FRANK'S SPRITE while reporting the right name/hp - now `this.artKey`;
  and PC.Quest.ring() hardcoded ['fry','fry','popcorn','hotdog'] so
  park objective swarms were street food - now `this.ringKinds` off the
  region's spawnSet. VERIFIED (verify-park.js ALL GREEN): park loads w/
  park fabric + produce set + 8 landmarks, objective swarm is d2, boss
  is the Broccolisk w/ its own art, all 5 beats play, Josh unlocked,
  stage3 banked at 125 TP, and CENTRAL IS UNCHANGED (city fabric,
  street food, 2 doors). freeroam/garage/linear regressions green.
  NEXT: beat 4 (Josh's park spotlight mission) is a data-only file;
  then side-quest encounters in free roam, or Map 3 (Sweet Suburbs).

- **2026-07-28 - v0.20.1: INTRO GATING FIX (Mark on-device: "I'm
  playing .20 but where's the intro cinematic?").** ROOT CAUSE:
  `PC_Missions.create()` called `storyState.setIntroSeen()` just for
  BEING OPENED, so any save that had ever reached the mission map -
  including every save from v0.18/v0.19 - was permanently flagged and
  STORY jumped straight past the newscast. FIX: the flag is now set in
  title.js at the moment the cutscene is actually launched, and the
  mission map no longer touches it. ADDED a `[ REPLAY INTRO ]` link
  (top-right of the mission map) so the newscast can be rewatched any
  time without wiping progress - also covers a kid who taps SKIP.
  Verified (probe-replay.js): fresh save plays it, returning save
  skips to the map, REPLAY works and leaves cleared stages cleared;
  linear + newscast regressions green. NOTE for existing saves: the
  flag is already set, so use REPLAY INTRO (or dev [RESET STORY]).

- **2026-07-28 - v0.20.0: THE GARAGE (TP SINK) + WALK-IN STORES + VIC'S
  TUTORIAL.** Closes the economy loop and the onboarding gap.
  **ECONOMY, final shape** (Mark: "maybe they all share buffs, but each
  one only has their unique ability"): COINS -> Sal's Corner Store =
  shared team passives (unchanged); TECH POINTS -> the Garage = YOUR
  hero's own signature. NEW `src/data/garage.js` (PC.GARAGE: COSTS
  [60,120,200] TP for ranks 1-3, rank/nextCost/canBuy/buy, nextDesc()
  reads the weapon's OWN per-level desc so the store can't lie) + `src/
  scenes/garage.js` (PC_Garage: one row per hero w/ portrait, kit name,
  LV, next effect, cost, level pips; locked heroes dimmed to "??? /
  RESCUE THEM FIRST"). A rank PRE-LEVELS the signature: kits.js
  applyHeroKit runs w.level++/applyLevel() rank times after masterize,
  so a tuned hero STARTS at level 1+rank (capped at 3 of 5 so in-run
  level-ups still climb). Exclusive by construction - it only ever
  touches the hero being played, so Danny can never get Kevin's Air
  Support. **WALK-IN STORES**: NEW `src/story/doors.js` (PC.Doors -
  pulsing doormats at the store/garage lots, proximity ENTER prompt +
  E key; entering PAUSES PC_Game and LAUNCHES the store as an overlay,
  closing resumes the SAME run - HP, objective, everything). shop.js +
  garage.js share an `{overlay, resume}` init contract w/ a close()
  that stops+resumes instead of scene.start. Mission map footer is now
  SAL'S / GARAGE / TITLE. **TUTORIAL**: mission1 gained a `tutorial`
  beat list (6 Vic radio lines: drag to walk / gear auto-fires / pop
  the fries / follow the gold arrow / free roam + spend / go) that
  PC.Quest plays once ever (PC.storyState.tutorialSeen) before
  objective 0. THOSE 6 LINES ARE STILL MARK-REVIEW (also DRAFT in
  docs/VOICE_SCRIPT.md). TWO GOTCHAS BURNED: (1) a PAUSED Phaser scene
  still RENDERS, and the stores are registered before PC_Game, so an
  overlay needs `scene.bringToTop()` or it draws underneath the frozen
  street; (2) doors.update() must run ABOVE the storyPause gate or the
  doormats blink out every time anyone talks - and door lots must be
  anchored to the region's carved door BAY (mk.y+mk.h-30), not outside
  the lot, because a fabric building can sit flush against the south
  wall (that's what hid Sal's door). VERIFIED (verify-garage.js ALL
  GREEN): tutorial fires once + hands off + never replays; garage
  prompt -> pause -> overlay -> buy (TP 500->440, rank 1, Kevin
  untouched) -> close -> same run resumes at hp 42 on objective 0 ->
  next run Danny starts at signature LEVEL 2; Sal's overlay round trip.
  Full battery green (freeroam/linear/shop/newscast). NEXT: side-quest
  encounters in free roam, then Map 2 (Adventure Park) art + mission
  chain to make beat 3 playable.

- **2026-07-28 - v0.19.0: THE FREE-ROAM SEAM (Mark's linear-flow
  direction: "you're thrown into the gameplay... free roaming around
  the city, finishing objectives... a,b,c,d,e,f,g... there's just
  extra things you can do on the way").** Finishing a story mission NO
  LONGER bounces to a results screen - the city stays open. NEW
  `src/story/freeroam.js` (PC.FreeRoam: compact in-world MISSION
  COMPLETE reward card w/ TP+gold+pops, pulsing world marker + bobbing
  chevron at the MISSION BOARD, edge compass, "FREE ROAM - HEAD TO THE
  MISSION BOARD" banner, proximity-armed START button (tap zone +
  SPACE/ENTER) -> fade-out -> scene.restart into the next beat).
  quest.complete() now hands to `scene.enterFreeRoam(next, earned)`
  whenever the next chain beat is BUILT; results is now ONLY for
  death / campaign end / next-map-not-built. enterFreeRoam clears the
  swarm (new `EnemySystem.clearAll(fx)` w/ pop bursts, capped at 12)
  and the director drops to 0.25x. GameScene fades IN on story runs so
  beat->beat is a cut, never a menu. CHAIN RESTRUCTURED to Mark's 8
  linear beats w/ helper fns (chainIndex/nextInChain/beatBuilt): Danny
  runs the rescue missions on each new map; the freshly-rescued hero
  gets ONE spotlight mission on that same map (beats 2 and 4) so
  "new character, city you know" is taught while it's novel, then the
  back half drives to the Tower. NEW `src/data/story/mission2.js` -
  BEAT 2 "LOUD AND CLEAR", the first spotlight: play as VIC on Central,
  3 objectives (clear Bloom Tower approach 16 / fetch 2 SIGNAL BOOSTERS
  at cityhall+garage / defend the array 45s), no boss, no rescue,
  105 TP. Its dialogue is NEW (not spec'd) and in-voice - Vic dry, Danny
  on radio, Bloom cameo - MARK SHOULD REVIEW. VERIFIED
  (verify-freeroam.js ALL GREEN): full Stage 1 -> stays in PC_Game,
  results NOT started, 0 foes left, reward card + marker shown, next
  beat armed as stage2/victoria -> walk to board arms START -> beat 2
  loads as VIC on the SAME map with her own 3-objective quest, no menu
  in between -> death still routes results -> mission map with beat 2
  playable. verify-linear trimmed to the parts freeroam doesn't cover;
  newscast/region/shop regressions green. NEXT: walk-in shops (Sal's
  storefront opens PC_Shop, the GARAGE = the missing TP sink for hero
  signature levels) then Vic's radio tutorial at the top of Stage 1
  (6 DRAFT lines already in docs/VOICE_SCRIPT.md awaiting approval).

- **2026-07-28 - VOICE-OVER SCRIPT COMPILED (Mark: "compile all of the
  scripts... I'm gonna see if I can implement eleven labs").** NEW
  `docs/VOICE_SCRIPT.md` (readable master: totals, 11-character
  casting sheet w/ ElevenLabs Voice-Design prompts + per-character
  stability/similarity/style starting points, every line with a
  delivery note, hand-back instructions, v3 audio-tag guidance) +
  `docs/voice_lines.csv` (95 rows, batch-ready: file_id/status/
  scene/speaker/character/delivery_note/line/chars). BOTH are
  GENERATED by `tools/build_vo_script.py` from one data table so
  recorded text can never drift from shipped text - re-run it
  whenever lines are added. 95 lines / 5,568 chars total: 28
  SHIPPED (intro newscast + Stage 1 + chant = voicing the playable
  slice, ~1.9k chars), 61 WRITTEN (spec'd Stages 2-5 + finale +
  cast-addendum flavor - text locked, safe to record early), 6
  DRAFT (Vic tutorial lines Claude proposed for the new linear
  flow - MARK MUST APPROVE before recording). File-ID convention
  `vo_<scene>_<nnn>_<speaker>.mp3` -> drop in `assets/vo/`. NOT
  BUILT YET (the playback side, ~half a day once audio exists):
  PC.voice loader + lazy per-scene manifest, DialogueBox plays the
  clip + ducks music 60% + paces the typewriter to clip length,
  tap-advance stops the clip, MISSING FILE = silent fallback to the
  synth blips (so partial recordings ship fine), VOICE volume
  slider. Multi-take note: the chant's "For love—!" needs one take
  per rescuable hero.

- **2026-07-28 - v0.18.2: NEWSCAST INTRO CINEMATIC (Mark: "the intro
  is barely understandable... maybe it's a newscast. We're looking
  at an old style tube TV and on it is a newscast").** cutscene.js
  rebuilt around a CRT presentation: Danny's garage room (shelf,
  tools, floor, glow spill) -> tube TV (bezel/speaker grille/dials/
  rabbit ears/brand plate; body+tube-glass render BELOW the footage,
  details above) -> footage plays inside a GeometryMask'd container
  with scanlines/vignette/glare + real CRT static + power-on line.
  ACN news chrome: BREAKING banner, scrolling ticker, blinking LIVE
  bug, ACN corner bug. Footage scenes: news_desk (NEW anchor
  portrait behind an ACN desk, window skyline w/ ADVENTURE TOWER +
  the Ray glinting on top, story-graphic inset), demo (close-up
  stage w/ bunting + the Nourish-Ray device + REAL sprites:
  char_danny_idle presenting, NEW cs_bloom/cs_sal(cart)/cs_pip minis
  + a 7-person crowd from NEW cs_civ_a/b/c back-view sprites),
  flood (night, stage buried in food stills), danny_room (TV drops
  to idle static, Danny steps IN FRONT of the set for "I did this."
  + wrist-pad portraits6 + GO). scripts.js: spec IV.0 cast lines
  VERBATIM; two new ACN anchor linking lines + chrome/scene beats.
  New beat type { chrome: {banner,ticker,live} }. ASSETS (7 gens,
  ~1143 left): portrait_anchor (npc-portrait recipe) + 6 48px
  cutscene figures (crowd prompts "seen from behind" direction:
  north). SPEAKERS += anchor ("ACN NEWS", pitch 1.05). GOTCHAS
  BURNED: (1) anything that fills the screen rect at bezel/detail
  depth blacks out the whole masked footage layer - tube glass and
  bezel BODY must be depth-below-footage, only out-of-window details
  on top (cost two debug rounds); (2) text meant to sit over chrome
  graphics must be a top-level depth-21 object, not a container
  child (container depth < chromeG). Verified headless
  (verify-newscast.js): all 7 phases screenshotted, lands on
  PC_Missions, zero errors/frame warnings; verify-intro +
  verify-linear regressions green.

- **2026-07-28 - v0.18.1: DEFEAT PORTRAITS (Mark: "Generate defeat
  portraits too").** All 6 heroes now have a KO/defeat expression
  variant (portrait_<hero>_ko.png, 128px) shown framed on the
  results LOSE screen ("OVERWHELMED!") - story deaths show the
  ASSIGNED hero's KO face. PIPELINE (new, document-worthy): v2
  `/edit-image` on the SHIPPED portrait = identity/colors/framing
  preserved, expression re-authored by text. 11 gens total incl.
  re-rolls (balance ~1150 left). LESSONS: (1) the endpoint returns
  RAW RGBA bytes (128*128*4), NOT a PNG - detect the PNG magic and
  wrap with PIL Image.frombytes otherwise; (2) gentle prompts
  ("sad, downcast") barely move smiling faces - the reliable
  recipe is text_guidance_scale 10 + explicit anatomy ("eyes
  squeezed SHUT with big cartoon tears, mouth wide open in a
  wobbly upside-down U wail, absolutely no smile") which landed
  kevin/josh/nayah after softer passes failed. Registered in
  manifest.js + assets.js (procedural portrait painter remains the
  missing-file fallback). Verified headless: quick-run kevin death
  + story danny death both render the KO portrait, zero frame
  warnings, zero errors (scratchpad verify-ko.js; sheets
  ko_sheet4.png).

- **2026-07-28 - v0.18.0: THE LINEAR STORY SPINE (Mark: "I really
  don't want a hero select... you're given the character and then
  given the mission... you unlock more and more of a mission map -
  as you play it reveals and unlocks the next mission for you to
  select if you lose or leave the game").** Story mode NEVER shows
  PC_Select anymore. NEW: src/data/story/chain.js (the 6-stage
  linear campaign table verbatim from STORY_SPEC Part II/IV: stage1
  THE BIG OOPS/central -> stage2 GONE WILD/park -> stage3 SUGAR
  RUSH/suburbs -> stage4 SIGNAL LOST/labs -> stage5 GOING DEEP/
  sewers -> finale TO THE TOP/tower; each entry ASSIGNS the hero -
  rescue rotation: you play each stage as the hero rescued in the
  previous one, danny->vic->josh->kevin->carlos->nayah. MARK TO
  REVIEW that assignment - trivially editable per-entry in
  chain.js), src/story/state.js (PC.storyState: localStorage
  'portioncontrol.story' {introSeen, cleared, revealSeen}; status(i)
  = cleared | active | soon (unlocked but map unbuilt = SIGNAL
  SCRAMBLED) | tease (fogged ??? one past the frontier) | hidden;
  DEV mode reveals all + [RESET STORY] button), src/scenes/
  missions.js (PC_Missions: the MISSION MAP - snaking node path
  climbing to a tower glyph over a textured board, lit route dots on
  cleared segments, per-state node art, assigned-hero portrait
  chips, tap node -> mission BRIEF sheet w/ blurb + "YOU PLAY AS"
  hero + GO, NEW MISSION UNLOCKED reveal fanfare once per fresh
  node, Sal's Store + Title footer, TP + coin wallet). FLOW: title
  STORY -> intro cutscene ONCE (introSeen) -> mission map forever
  after; GO sets PC.STORY.pendingMission {id,map,hero} -> GameScene
  forces this.hero from the chain (localStorage hero ignored) +
  region from entry.map + quest from missions[entry.id] (mission1
  now registered by MISSION id 'stage1', 'central' kept as alias);
  quest.complete() generalized (rescue hero read from the rescue
  beat, rescued name/art from the chain) + marks storyState cleared
  -> results (win OR lose) routes story back to PC_Missions, where
  the next node reveals; lose = pick the mission again (Mark's
  resume-on-loss). Quick run untouched: QUICK RUN/select clear
  pendingMission, free hero pick, no region/quest. Shop takes a
  {back} param so the mission map returns to itself. VERIFIED
  (scratchpad verify-linear.js, ALL GREEN): fresh save -> STORY ->
  cutscene -> map (stage1 active/stage2 tease/rest hidden as fogged
  waypoints) -> real UI taps node+GO -> hero forced danny w/
  localStorage=josh -> full B1-B5 bot run -> TP 125 + vic unlocked
  + stage1 cleared -> map shows cleared check + stage2 SIGNAL
  SCRAMBLED + reveal fanfare -> replay -> forced death -> results
  lose (danny portrait) -> map -> quick-run regression (victoria
  free-pick, no quest). Full battery re-run green (mission/region/
  intro/title-seq/dev/shop; verify-dev's localStorage error is its
  own about:blank init-script artifact, not game code). GOTCHA
  LEARNED: interactive zones under an overlay must setDepth ABOVE
  it - Phaser input sorts by depth, and the brief's dim rectangle
  (depth 30) ate the GO zone's taps until the zone went to 40.
  KNOWN STAGE-2+ WORK: quest chant + fetch-item icon + defend waves
  are stage1-flavored; generalize when park map lands. NEXT per
  STORY_BUILD_PLAN: hub landmarks in-world (Garage TP UI, Sal's
  storefront, Mission Board as in-world map trigger) OR straight to
  Map 2 art batch + mission chain - Mark's call.

- **2026-07-27 - v0.17.2: STORY-3 SHIPPED - THE MISSION ENGINE +
  FULL STAGE 1 (Mark: "Fire away... test everything").** NEW:
  src/story/quest.js (PC.Quest rides inside GameScene: objective
  chain state machine, edge-of-screen compass w/ on-target hover
  marker, objective banner w/ live progress + defend bar, in-game
  dialogue via PC.DialogueBox uiAttached w/ scene.storyPause world
  gate, TP awards via PC.meta.bump('tp'), THE CHANT + confetti,
  cage-crack rescue sequence) + src/data/story/mission1.js (Stage 1
  "THE BIG OOPS" B1-B5, dialogue VERBATIM from spec IV.1). Beat
  types: clear (ring-spawn tracked swarm at landmark, kill-count),
  fetch (3 fuse items = pulsing battery icons, guard swarms on
  approach, walk-over collect, Sal's chili-dog line at the diner),
  defend (in-zone cumulative timer + wave spawns + progress bar),
  boss (Big Frank spawned at the Bank on approach; onBossDefeated
  rerouted to quest), rescue (cage crack -> Vic reveal -> script ->
  CHANT -> mission complete). GameScene wiring: quest tick +
  storyPause gate, notifyKill, timer-boss disabled in story,
  ambient director x0.5 in story, results shows TECH +N TP; story
  results suppress the patrol unlock banner (Vic's rescue is the
  moment; stat unlocks still register silently). VERIFIED: scripted
  bot played the ENTIRE mission B1->B5: TP exactly 125 (5x10 + 50 +
  25 first-clear), Victoria unlocked, clear_stage1 flagged, zero
  errors/warnings; design shots: banner+marker over City Hall
  swarm, Big Frank at the Bank, Vic-in-cage rescue w/ typed
  dialogue, DISTRICT CLEARED w/ TECH +125. FULL REGRESSION BATTERY (Mark: "test
  everything") ALL GREEN: intro cinematic plays + hands off; region
  collision/door/OOB + quick-run reverts to default solids; title
  door sequence + SCALE 3 on dpr-3 devices; dev modes (?dev=1 /
  sticky / 5-tap off / #dev); all-26-weapons audit zero missing
  frames + zero errors; meta shop buy/persist/apply + Amazing Grace
  revive-once-then-die; balance smoke danny 99 kills / carlos 61 -
  in band. NEXT: STORY-4 hub + Garage = vertical slice.

- **2026-07-27 - v0.17.1: STORY-2 SHIPPED - the authored CENTRAL
  DISTRICT region map.** KEY DECISION (guardrail-driven): ONE
  rendering path - block = 512px = one native fabric street cell,
  map = 15x15 blocks = EXACTLY 7680px; the existing paintChunkD1
  paints every in-bounds chunk untouched and the region OVERLAYS
  landmarks/border/void (spec's 20x20@384 rescaled, topology
  preserved). NEW: src/data/story/map1.js (10 landmarks in block
  coords w/ per-landmark color+accent; spawn at the Mission
  Board), src/story/region.js (PC.Region: world-px landmark rects
  lot-inset 20px; chunkSolids = fabric solids minus landmark lots
  plus slab-with-south-door-bay collision (72px door, walk-in
  60px); paintChunk = fabric -> hazard-stripe map rim -> void grid
  beyond -> landmark plates; plates are LAYER-LAW placeholders:
  cast shadow + roof light/occlusion/rim + lit south face + door
  glow + windows + seeded roof vents + name signage; open
  landmarks (plaza/demo stage) = textured ground feature, no
  solid). PLUGGABLE SEAMS: PC.chunkSolids now = PC.
  defaultChunkSolids unless PC.installRegion(region) overrides;
  PC.Ground takes an optional painter. GameScene: reads PC.STORY.
  pendingMap (set by title STORY, cleared by QUICK RUN), spawns at
  region spawn, clamps movement to bounds. VERIFIED: spawn 4089/
  3936 on 7680 map, slab collision pushes out, door bay walkable,
  OOB pushes in, quick-run regression = default solids + no
  region, zero errors; screenshot tour (board/cityhall/bank/plaza/
  corner) - bank door bay + hazard corner look right. NEXT:
  STORY-3 quest/compass + Stage-1 chain (B1-B5).

- **2026-07-27 - v0.17.0: STORY-1 SHIPPED (Mark: "Build.") - the
  dialogue engine + cutscene runner + THE INTRO CINEMATIC.** New:
  `src/story/dialogue.js` (PC.DialogueBox: bottom lab-panel,
  portrait well, speaker tag, typewriter ~40ch/s, per-speaker
  textBlip pitch via PC.SPEAKERS table incl. NPCs; tap = reveal,
  tap = advance), `src/story/cutscene.js` (PC_Cutscene scene: beat
  list {say|scene|action|music|wait}, [SKIP >], scene painters
  plaza_sunny/plaza_flooded - sun+clouds vs stars+moon, skyline,
  demo stage w/ Ray emitter, crowd dots vs hash-scattered food-
  still flood piles; actions: flash/shake/smashcut/sodatip (the
  fateful cup tips + fizz)/floodburst (eruption of atlas food +
  gold flash)/portraits6 (wrist-pad call-up)/confetti+chant),
  `src/data/story/scripts.js` (IV.0 intro VERBATIM). audio.js:
  textBlip(pitch, wave) + musicCue(tag) synth pad stubs (hopeful/
  tense/lift/warm/boss/triumphant - Suno slots in later). NPC
  PORTRAITS generated (4 gens): bloom/sal/pip/chomp at 128 (64
  native x2). TITLE: >> STORY << is now the primary entry (temp
  next: PC_Select until Stage 1), QUICK RUN keeps the survivor
  mode, POWER-UPS third. Verified headless: full intro playthrough
  tap-by-tap, all beats fire, lands on select, zero errors/frame
  warnings; screenshots at Pip line / floodburst / aftermath /
  portraits6. NEXT: STORY-2 region-JSON loader + Central District
  7680px map (per docs/STORY_BUILD_PLAN.md).

- **2026-07-27 - STORY MODE PLANNED (docs/STORY_BUILD_PLAN.md).**
  Mark delivered the locked mother-session spec (docs/STORY_SPEC.md
  "Junk-Food Flood" + STORY_CAST_ADDENDUM.md) and asked for a
  construction plan. Plan written: reconciliations table (Coins ==
  existing gold/shop = Sal's Corner Store; TP = new currency ->
  Garage permanent sig start-levels + gate tools; current quick-run
  survives as PATROL; Stage 1 == existing Big Frank/Vic rescue;
  spec boss names win over registry placeholders; d5 re-themed
  sludge for Sewers), new-systems file map (story/dialogue,
  cutscene, region, quest, hub, garage + data/story/*), art budget
  (~20 gens for the vertical slice, ~150 total staged), and the
  build order: v0.17.0 dialogue+intro cinematic -> region maps ->
  quest/compass Stage-1 chain -> v0.18.0 hub+Garage = THE VERTICAL
  SLICE, then Maps 2-5 and the Tower finale. Feature-flag
  PC.STORY_MODE; patrol path untouched when off. AWAITING Mark's
  go on the plan (or he just says build).

- **2026-07-27 - v0.16.1: CHARGED COMET BEAM + DIFFICULTY RAMP +
  ECONOMY (Mark's verdicts).** (1) COMET BEAM total rework ("too
  much like Danny's laser... a charged beam that slowly coalesces,
  then shoots on a BIG beam, then stops, once every ~10s"): now a
  state machine idle(cd 10) -> charge 0.9s (converging motes + a
  growing white-hot orb, shrinkRing, windup SFX layer) -> FIRE
  0.55s (thick 3-layer lance: gold glow / orange body / white core,
  width 26->40 by level, range 430, anchored to the player,
  direction locked at charge, corridor ticks every 0.22s + boss
  line-hit) -> stop. Levels: dmg 50/70/-/-/95, L3 wider+cd8.5, L4
  twin beams, L5 cosmic lance; duplicator adds beams; COMET
  BARRAGE evo = 3 lances cd 5.5 dmg 110. New layered beam voice
  (rise 0.85s -> blast). BeamWeapon now takes scene (both ctor
  call sites updated). (2) DIFFICULTY ("still a little too easy...
  ramp sooner"): spawn phases compressed ~1min earlier (hotdogs at
  1:40, pretzels at 3:30, caps 45/85/130/190/260/300, perTick 3 in
  the last 90s), ring events earlier+bigger (45s/16, 120s/22,
  200s/28), TIMESCALE HP 0.06->0.10 DMG 0.02->0.04 per min. (3)
  ECONOMY (delegated): kill-coin drop 10%->13% at value 2 (gold
  now scales with performance = varies run to run). VALIDATED:
  full 320s bot run = 570 kills, minHp 26, 112 dmg absorbed,
  survived to the boss - danger arc restored; first-100s kills
  85->98. Beam freeze-frames verified (charge orb + lance).

- **2026-07-27 - v0.16.0: ASSET QUALITY PIPELINE + PUNCH LIST (Mark:
  "pipeline and asset quality first"; mother-session docs archived
  as docs/ASSET_QUALITY.md + docs/ENV_PIPELINE.md).** THE BIG MOVE:
  the FX frames are BAKED from code painters in assets.js, so
  rewriting 4 painters to the 3-layer recipes upgraded every
  burst/ring/projectile at once, free at runtime: `proj` = layered
  orb (rim -> base -> bottom-right occlusion -> up-left highlight ->
  hot core; covers all remaining placeholder projectiles incl. every
  eproj), `burst` = flash core + radial spark quads + debris (fx_pop
  /spark/muzzle/freeze), `ring` = darker outer rim + bright edge +
  falloff bands + glints (fx_nova/levelup/aura/cyclone + elite
  aura), `puddle` = rim/base/inner-shade/glint. New lite()/shade()
  hue-shifted ramps (yellow-white highlights, violet shadows).
  vfx.js telegraph rings gained a soft interior falloff (dark rim
  impossible on the ADD layer - documented). PATH-A BATCH (8 gens):
  real art for pickup_health (glossy heart), pickup_magnet,
  pickup_bomb, CHEST closed+open -> pickup_chest_1..4 (brightness
  shimmer frames), CAGE 48px -> pickup_cage_1..3 (PIL crack overlays
  + shattered gap - Victoria's rescue cage is now real), and
  characterful eproj_tomato/eproj_soda. COMPENDIUM Appendix A added:
  the 8 style-law amendments (no-flat-fill, color roles canon,
  top-left light, hue ramps, additive=energy-only, small-object
  rule, screenshot gate, environment painter contract). ENV doc
  audit: the D1 chunk painter ALREADY complies (cast shadows,
  contact halos, roof rims, textured surfaces since round 10);
  the contract now binds D2-D5 set construction. Verified:
  9-asset contact sheet, all-26-weapons audit zero errors, in-run
  screenshot shows layered rings/bursts live. Balance ~1160/2000
  gens. NEXT: WP-SCRIPTURE (Mark-approved queue).

- **2026-07-27 - v0.15.0: PER-ABILITY SFX VOICES (mother-session
  deliverable docs/SFX_VOICES.md, built to spec).** audio.js gains
  VOICE_FAM (12 family timbre defaults) + VOICES (26 weapon rows:
  wave/base Hz/glide/dur/noise/reps/gap; espresso, ketchup, and
  comet are 2-layer sequences - windup->pop, thwup->splat,
  sky-whistle->crash) + one combinator playVoice(key): per-key
  throttle gap (anti-cacophony rule 2), +-cents pitch jitter per
  trigger (rule 3), burst reps, family air/wave/gain fallbacks.
  Public API: PC.audio.weaponVoice(key) - safe to call every frame
  (continuous weapons DO: whisk/lasso/microwave call it per-frame
  and the gap becomes their tick loop, rule 1; grease per-segment,
  salt per-aura-tick). ALL 26 activation sites rewired off the
  shared shoot()/pop() onto their own voice; impacts still use the
  shared rate-limited pop/splat (rule 6); the 18 existing event SFX
  untouched (additive, flag PC.SFX_VOICES). Earcon test (spec 6.4):
  dev-mode [SFX TEST] button top-left of the title plays all 26 in
  sequence at 0.5s spacing. Verified headless: 26 scheduled, full
  playthrough zero errors; all-weapons audit zero errors/warnings.
  Register spacing per spec keeps the live mix legible (minions
  HIGH / shots MID / strikes+fire LOW). Mark should ear-test on
  device via ?dev=1 -> [ SFX TEST ], then a live run.

- **2026-07-27 - v0.14.9: PINEAPPLE RETALIATION + KEVIN'S AIMED
  STRIKE BUTTON (both Mark-approved this session).** (1) PINEAPPLE
  GUARD rework per Mark's spec: completely DORMANT until the player
  takes a hit, then 8 lime spike bullets (L3 10, L5 12, +extraProj)
  launch radially at 430px/s with pierce 3 and fly to the screen
  edge; no ring, no aura (kills the third player-circle the
  archetype audit flagged). FORTRESS FRUIT evo = 16 spikes dmg 48 +
  heal 6 on retaliation. (2) KEVIN manual strike: masterize sets
  w.manual (OWNER-ONLY; inheritors keep auto densest-cluster) ->
  STRIKE cooldown button bottom-right (Vic Deploy pattern: red
  ready ring, gold cd sweep, 'TAP!' armed state, tap-again
  cancels); when armed the next map tap converts screen->world
  (worldView + p/SCALE) and drops the telegraph + bombing run
  there. Verified headless: arm->tap world coords EXACT, cd
  engages, bombs land on point; pineapple 0->8 live spikes on
  hurt; zero errors. "Ability buttons" is now an approved pattern
  (Vic + Kevin). DOCS refreshed for the mother-session handoff:
  briefs 2 confirms Mark's chunk-order framing (fixed city =
  ordered 512px chunks, ring-streamed, flat memory); archetypes
  doc marks both reworks shipped. Mark is handing the two docs to
  the mother session now (SFX voice table + story/map briefs
  expected back).

- **2026-07-27 - v0.14.8: PULL-SLAM FULLY CUT (Mark: "I don't like
  the telegraph and slam shockwave for Josh, it doesn't make
  sense").** The whole Task-9 pull/slam block is gone from
  LassoWeapon (JOSH_PULLSLAM flag retired=false); the lasso is now
  PURE spinning-loop damage - it winds up once at run start
  (spinup 0.25 -> 1 over ~1s) and then just swings. Josh's kit
  masterize (dizzy on loop touch) unchanged. Bot rolls 66/4 - his
  variance is engagement-dependent (fleeing bot sometimes outruns
  the swarm entirely); constant loop uptime replaces slam burst,
  net similar. His identity is now entirely the level-growing
  cowboy loop.

- **2026-07-27 - v0.14.7: MARK'S FIRST REAL PLAYTEST SWEEP (died
  ~3:30 twice; long voice-note feedback).** SHIPPED FIXES: (1)
  classic Pocket Sentry turrets = real sig_turret art (were tinted
  crates - "still look like little boxes"). (2) Lasso pull REMOVED
  (Mark: "some function that sucks enemies in... I don't know what
  that's about") - telegraph + slam cycle stays, no suction. (3)
  Comet Call: NEVER fires off-screen (waits, retries 0.3s until a
  foe is visible - no fallback), falls STRAIGHT DOWN (spawn directly
  above, rotation -PI/4 verticalizes the diagonal art), slowed 200
  ->330ms. (4) Supply crates spawn only OFF-SCREEN (worldView edge
  + 40-100px). (5) XP curve softened 1.35/3 -> 1.30/2 ("3 minutes
  and I'm level 6 barely"). (6) COMET BEAM (classic, inheritable)
  golden pierce-bolt identity (tint+scale) - "just a copy of
  Danny's laser". (7) FIDELITY: real PixelLab art for gem_small/
  med/gold (faceted crystals) + proj_resizer (glowing cyan bolt) -
  pipeline: gen 48 -> alpha-threshold -> content-crop -> NEAREST to
  registry size. NEW DOCS for the mother session (Mark requested):
  docs/MOTHER_SESSION_BRIEFS.md (SFX synth architecture breakdown +
  data-driven voice-table proposal; map/chunk system context + max
  quest-map size answer = 8192px ceiling / 4096px recommended slice;
  asset quality pipeline rule) and docs/ABILITY_ARCHETYPES.md (full
  taxonomy, doubling-up audit - headline: Pineapple should become
  pure RETALIATION, dropping the third player-ring; Beam may need
  held-line laser if gold pass insufficient). ROADMAP ADDED: STORY
  MODE / QUEST MAP (per-hero missions on a large unique map,
  portrait-driven objectives, compass; vertical slice = Danny,
  flooded city, 4096x4096). NOT yet done: per-ability SFX voices
  (awaiting mother-session architecture), Pineapple rework (awaiting
  Mark approval), Josh loop epicycle polish (Mark: "first stage
  works well" - parked). Deaths at ~3:30 on two heroes noted:
  difficulty is per design (meta-shop investment is the loop), but
  watch after XP softening.

- **2026-07-27 - v0.14.6: DEV MODE MADE BULLETPROOF (Mark: "the dev
  mode isn't working").** v0.14.5's ?dev=1 likely failed on-device
  via CDN cache or a dropped query string (mobile browsers/home-
  screen links eat queries). Now THREE ways in: `?dev=1`, `#dev`,
  or the SECRET TOGGLE - tap the version stamp 5x fast on any menu
  (generous hit area) -> flips `portioncontrol.dev` in localStorage
  + reloads. Dev is STICKY once activated (persists on the plain
  URL until toggled off the same way). Verified headless: query on,
  sticky on plain URL, 5-tap-equivalent off, hash on. HARNESS TRAP
  (twice now): addInitScript localStorage.clear() runs on EVERY
  navigation - seed-once guard required; and same-page #hash
  navigation doesn't re-run scripts (go via about:blank).

- **2026-07-27 - v0.14.5: DEVELOPER MODE via ?dev=1 (Mark: "give me
  an admin version... everything unlocked so I could test").**
  config.js: `PC.DEV_MODE` from the URL query -> DEV_ALL_UNLOCKED
  true + gold topped up to $50k (only if below); version stamp
  shows red bold "vX.Y.Z DEV". The PLAIN URL stays the real player
  experience (verified: same browser, dev URL = 6/6 heroes + $50k,
  plain URL = danny only). Session-scoped by URL, nothing dev
  persists except the test gold.

- **2026-07-27 - v0.14.4: LASSO FINAL FORM - LEVEL-DRIVEN COWBOY
  SWING (Mark: "tiny loop swings WIDE around him... every time he
  levels it up, it increases the size of the loop and brings it in
  ...the bigger it gets, the closer it comes").** Geometry now keyed
  to WEAPON LEVEL, not spin-up: `k=(level-1)/(max-1); loopR=(16+
  (r-16)*k)*(0.35+0.65*spin); orbit=(r-loopR)*(1-k)`. L1 = small
  loop swinging WIDE at rope's end (threat range ~r but thin
  coverage); each level grows the loop and reels the swing inward;
  L5 = the complete circle centered on him. Post-slam spin-up now
  only TIGHTENS the loop briefly (vulnerability window preserved).
  Rope+knot attached at every stage; damage = the drawn loop.
  Tuning: base dmg 9->10 to keep L1 viable (bot rolls 23/40, mean
  ~32 = mid-pack; 13 at dmg 9 too thin, 72 at dmg 11 too hot).
  Verified L1/L3/L5 freeze-frames. This is the FOURTH lasso
  iteration and Mark's spec is now fully expressed - don't rework
  the geometry again without new direction.

- **2026-07-27 - v0.14.3: LASSO COWBOY SWING (Mark's final read:
  "small rotating circle at the end of a rope... revolves around
  him like a cowboy... gradually the circle gets bigger and the
  arc centers more around the player until it's a complete circle
  round").** One geometry change over v0.14.2: the loop's orbit is
  now `orbit = (1-spin) * (loopR + 12)` - at wind-up the tiny loop
  swings CLOSE around his body on a short rope; as spin grows the
  loop expands while the swing center converges onto the player,
  ending as the full circle around him (rope + knot attached
  throughout; damage = the drawn loop, unchanged). Verified
  freeze-frames both states; probe 160 hits/5s on the dummy
  annulus; bot band ~25-53 kills across re-rolls (one 4-kill
  outlier = bot wandered into empty streets, not a regression -
  re-roll 29). Balance holds mid-pack.

- **2026-07-27 - v0.14.2: LASSO MORPH (Mark: "begins as a small
  rotating circle at the end of the lasso which gradually ends at
  the full loop around").** Replaced the partial-arc rework with
  the real-lasso morph: the rope from Josh's hand ends in a CLOSED
  loop that starts tiny (7px) twirling FAST at the rope tip, and
  grows as it spins up until loop center converges on Josh and
  loopR = full radius (the geometry: center = player +
  dir(lead)*(r-loopR), so the morph is one continuous expression).
  Damage = whatever the drawn loop touches (no more angle gating -
  the small-loop wind-up after each slam IS the vulnerability
  window). Boss check follows the loop too. Balance re-run: josh
  53 kills/11 dmg (was 72 OP; bot variance 31-53 across runs) -
  mid-pack beside kevin 51/carlos 60, CC identity intact.
  Verified freeze-frames: small loop at hand + grown full loop.

- **2026-07-27 - v0.14.1: THE BALANCE LAB (Mark: "create agents to
  try each character... break down the math... Carlos comets
  off-screen... Josh too OP + lasso visual... Nayah too short
  range").** NEW scratchpad harness `balance-bots.js`: every hero
  plays the SAME 100s with the SAME kiting bot (flees weighted
  enemy centroid, auto-picks first card, taps Vic's deploy),
  measuring kills/dmgTaken/minHp/level. BASELINE FINDINGS:
  victoria 84 kills/0 dmg (top, untouched), josh 72/11 (confirmed
  OP), carlos 60/23, kevin 51/12, nayah 22/0 (confirmed weak),
  danny 15(!)/6 - ROOT CAUSE: aimAt's cone tracks MOVEMENT
  direction, so the kiting playstyle fired AWAY from chasers.
  CHANGES SHIPPED: (1) aimAt over-the-shoulder fallback (cone miss
  -> nearest foe any direction): danny 15 -> 85. (2) CARLOS:
  comets target the farthest foe INSIDE cam.worldView (pad 14/44),
  off-screen only when nothing visible - the comet always lands
  on-screen. (3) NAYAH buff: reach 58->78, TWO fists from L1
  (L5 = 3), dmg 9/13/18: 22 -> 65 kills, still 0 dmg taken
  (lifesteal identity works). (4) JOSH rework + nerf: lasso now
  drawn as a rope from his hand to a SPINNING PARTIAL ARC that
  closes into a full loop as it spins up (Mark's spec); damage only
  along the DRAWN arc; every slam resets spin-up to 25% (1.4s
  vulnerability window); pull radius rMax+34 -> +26. TUNING
  LESSON: slam 2x->1.7x collapsed him to 8 kills - a THRESHOLD
  effect (slam stopped one-shotting scaled fries, flinging 1hp
  survivors out of reach); restored 2x, kept the other nerfs ->
  31 kills / 5 dmg = mid-low with heavy CC utility. FINAL LEAGUE
  (100s kiting bot): danny 85/0, vic 84/0, nayah 65/0, carlos
  60/23, kevin 51/12, josh ~31. OBSERVATION (not a bug): ranged
  killers (vic/kevin/carlos) stayed LEVEL 1 - their kills drop
  gems far away and the kiting bot never walks back; melee-ish
  heroes leveled. Real players collect better; watch it on-device.
  Lasso probe harness `probe-lasso.js` (16-dummy annulus ring, 144
  hits/5s verified).

- **2026-07-27 — v0.13.0: TITLE SEQUENCE + SHARPNESS + LAB UI +
  HERO UNLOCKS (Mark: "high quality... Megaman X... metal doors...
  heavy duty security lab... text still blurry... characters
  unlockable all except the first").** (1) SHARPNESS ROOT CAUSE:
  SCALE was locked 2 but iPhones are DPR 3 -> final 1.5x CSS
  upscale = the blur. SCALE now = clamp(round(devicePixelRatio),
  2, 3) (DPR_CAP 3); a 3x phone renders 1:1 device pixels. (2)
  TITLE SEQUENCE (title.js rewrite): sealed riveted bulkhead
  (3 new PixelLab textures: ui_door_plate steel / ui_hazard
  stripes / ui_emblem = glowing cyan FORK security badge) with
  pulsing red lamps + "SECURITY LAB - SEALED" -> clank + shake ->
  hiss, doors slide apart revealing the lab interior (light
  falloff, receding grid, ceiling glow, dust motes) -> PORTION /
  CONTROL steel plates FALL in with impact shake + sparks (layered
  extrude/face/highlight text on beveled scanlined plates + pulsing
  underglow) -> menu powers on (portrait marquee on a steel shelf,
  riveted panel buttons). Any tap skips. New audio: clank + hiss.
  (3) PC.labPanel(g,x,y,w,h,opts) shared beveled-steel panel
  (drop shadow, top light, bottom occlusion, inner shadow, rivets)
  applied across title/select/shop/results. (4) UNLOCKS LIVE:
  DEV_ALL_UNLOCKED=false. PC.HERO_UNLOCKS unique conditions -
  victoria RESCUE (win D1, existing hook), kevin SURVIVE TO THE
  BOSS, nayah POP 750 SNACKS lifetime (live progress on her locked
  cell), carlos REACH LEVEL 8 IN ONE RUN, josh HIRE FOR $3000 (tap
  his locked cell). Lifetime stats in PC.meta (totalPops/bestLevel/
  reachedBoss/wonD1, recorded at die/win via recordRunStats);
  results runs PC.checkHeroUnlocks -> green NEW HERO UNLOCKED
  banner w/ portrait + fanfare. GOTCHA FIXED: setTintFill is a no-op
  on the canvas renderer - locked silhouettes now use setTint.
  HARNESS NOTES: WebGL-denial init script REQUIRED for timing-true
  headless runs (SwiftShader crawls Phaser timers ~1/4 speed -
  same documented gotcha as the platformer); harnesses updated for
  the PC_Title entry flow. Verified: full door sequence staged
  screenshots, fresh-save locks (danny only), nayah+carlos unlock
  via simulated lifetime stats + banner, shop/select panel
  restyle, all-26-weapons audit zero warnings. Heroes' unique
  ADVANTAGES remain their kits + owner mastery (heroes2/kits);
  unique unlock PATHS are new.

- **2026-07-27 — v0.12.0: WP-METASHOP + TITLE HUB (the "invest
  between runs" loop, PHASE2 7).** NEW: `src/data/powerups.js` —
  14 ranked permanent power-ups + `PC.meta` (ranks persist in
  `portioncontrol.meta`; gold stays in pickups' existing
  `portioncontrol.gold` key — extended, not forked). 10 food-flavored
  stat lines (BIGGER MUSCLES +4%dmg, QUICK HANDS -3%cd, RUNNING
  START, BIG APPETITE +10HP, LONG ARMS area, SNACK RADAR pickup,
  FAST FOOD shot speed, SHARP EYES +XP, LUCKY SPOON +gold, SECOND
  HELPING +1 proj flagship $4k) + 4 faith-themed authored per Mark's
  delegation (ARMOR OF GOD block, DAILY BREAD regen, MUSTARD SEED
  start-with-a-level-up $1.5k, AMAZING GRACE one revive/run at half
  HP — $8k flagship). COMPOSE-SAFE: meta multiplies hero* bases and
  adds meta* bases; the 6 overwriting PASSIVE formulas in weapons.js
  now fold meta* in, so an in-run card never wipes a purchase.
  NEW SCENES: PC_Title (wordmark, portrait marquee, START /
  POWER-UPS, gold) and PC_Shop (2-col grid, rank pips, affordability
  coloring, instant buy). Boot -> Title; select gains TITLE > back
  link. game.js: meta.applyAll after applyHeroKit, hp init includes
  bonusHp, die() consumes reviveCharges (half HP + crowd fling +
  nova + revive sting + AMAZING GRACE! float) before dead, mustard
  seed pops its free card at t+0.8s. goldMult applied in pickups
  (min 1/coin). VERIFIED headless: 6 buys deduct exactly, ranks +
  gold persist across reload, in-run heroDmg 1.08/hp 110/goldMult
  1.1, seed card opens at run start, revive at 55/110 then charge
  exhausts, zero frame warnings/errors. ECONOMY IS A KNOB: costs
  assume ~$300-800/run income; retune when Mark reports real run
  yields (spec target was 1-2k/run — may need coin value bump).
  NEXT: WP-SCRIPTURE (Mark delegated question authoring to Claude),
  WP-COLLECTIONS/unlocks, WP-LOOT.

- **2026-07-26 — v0.11.4: CACHE-SKEW ARMOR (Mark on-device: "Nope
  still there" — purple squares SURVIVED the v0.11.3 fix on his
  phone).** Diagnosis: my v0.11.3 fix was correct for the code, but
  the game is ~29 separate un-versioned JS files — Mark's device had
  a MIXED CACHE (new kits.js asking for `sig_bomb` + a stale cached
  assets.js registry without it -> missing frame -> giant purple
  first-frame fallback, persistent on his device only; unreproducible
  here because our fetches are always fresh). THREE-PART FIX:
  (1) index.html now defines `window.PC_BUILD` (THE single version
  bump point) and document.writes every script tag with
  `?v=PC_BUILD` — files can never skew across builds once index.html
  refreshes; (2) boot.js busts art PNG URLs the same way (portraits
  changed content under stable names — same trap); (3) buildAtlas
  reserves a guaranteed-transparent 4px `px_missing` frame
  (clearRect'd corner) and patches the atlas texture's `get` so ANY
  unknown frame renders INVISIBLE + logs `PC missing frame ->
  blank:` instead of the 160px purple D5 boss. config.js now derives
  `PC.VERSION` from PC_BUILD (bump ritual = edit ONE line in
  index.html). Verified: full 26-weapon audit clean, negative
  control shows blank+warning (not purple), stamp reads v0.11.4.
  NOTE for Mark's device: ONE more hard-refresh may be needed to
  pick up the new index.html; after that, staleness self-heals.

- **2026-07-26 — v0.11.3: THE PINK SQUARES BUG (Mark, on-device:
  "Kevin's ability has the pink squares still... thoroughly check
  all of them").** ROOT CAUSE: `fx.burst(x, y, prefix, frames, ...)`
  animates frames `<prefix>_1..n` — TEN call sites passed either a
  full frame name as prefix (`'fx_nova_1'` -> nonexistent
  `fx_nova_1_1`) or more frames than registered (`'fx_pop', 5` when
  fx_pop has 4). A missing atlas frame silently falls back to the
  atlas's first frame = the 160px BERRY-purple D5 boss -> giant
  pink squares flashing inside explosions. Kevin's strike boom had
  BOTH bugs, so every bomb flashed pink (my freeze-frame
  verification caught the bomb sprite but not the boom frames).
  Fixed all 10 sites (kits 63/143/240/241, heroes2 62/202/203,
  arsenal2 36/230, arsenal3 431). WHY EVERY EARLIER VERIFY MISSED
  IT: Phaser logs missing frames as console WARNINGS and the
  harnesses only captured errors. HARNESS LAW FROM NOW ON: capture
  console 'warning' + 'error'; scratchpad `audit-frames.js` grants
  ALL 26 weapons maxed at once, runs the swarm 20s, sweeps every
  registry key against the atlas, and was negative-controlled (a
  deliberately bogus frame DOES surface as `Texture "atlas" has no
  frame ...`). Current state: zero frame warnings, zero missing
  registry keys, zero page errors with all 26 weapons live.

- **2026-07-26 — v0.11.2: version stamp on EVERY screen + Kevin
  audit (Mark: "sure Kevin doesn't have placeholder on his ability?
  add the version number to all screens so I can tell").** New
  `PC.stampVersion(scene)` helper (main.js, next to
  applyRenderScale) — 8px steel text bottom-right, depth 999; called
  in select/results/gallery create (game scene already had its own
  verText; boot is a zero-frame pass-through). KEVIN AUDIT RESULT:
  clean on current build — falling bomb = real `sig_bomb` art
  (since v0.10.1), telegraph = intended danger-red vector ring,
  explosions = shared fx_pop/fx_nova bursts (all-weapon FX
  language, not Kevin-specific), icon = real crosshair
  (v0.11.0). If Mark sees a yellow streak bomb he's on a PRE-0.10.1
  CACHED build — the stamps exist precisely to diagnose that.
  Verified: bomb freeze-framed mid-fall in a Kevin run, stamps
  visible on select + results screenshots, zero errors.

- **2026-07-26 — v0.11.1: PORTRAITS REDONE FROM THE ELEMENT LAB
  CARDS (Mark: "the portraits kinda suck... base them on the cards,
  get the ethnicities right").** The v0.11.0 portrait-character-pro
  portraits re-synthesized identity from the tiny idle sprites and
  whitewashed the whole cast. THE FIX: the repo already carries the
  true likenesses — `games/element-lab/assets/cards/<hero>.jpg`
  (900x1250 card art). Pipeline: hand-tuned bust crop per card
  (frac coords in scratchpad pl script) -> 512x512 -> v2
  `/image-to-pixelart` (sync, output 128, **1 gen each** vs 25 for
  portrait-pro!) -> portrait_<hero>.png. Style CONVERSION not
  re-synthesis, so faces/skin/hair carry exactly; card backgrounds
  come along and read as mini trading-card portraits (on-brand:
  the cards ARE canon likenesses). Results screen: portrait scale
  0.6 + gold frame stroke. LESSON: for likeness-critical art,
  image-to-pixelart on real reference art beats every generative
  path - cheaper AND right. Balance ~1182/2000. All 6 verified
  in-game, zero errors.

- **2026-07-26 — v0.11.0: ICON + PORTRAIT ART WAVE (Mark: "do number
  one and two").** (1) CARD ICONS: every weapon key (26) and passive
  key (10) now owns a real icon frame `icon_weapon_<key>` /
  `icon_passive_<key>` — 36 pixflux one-shots at 48px NATIVE (no
  rescale; registry cells moved 24->48, card draw scale 1.6->0.8 =
  same footprint, 4x detail). PC.WEAPON_ICONS rewritten to a
  loop (was many-to-few reuse: lasso/cutter shared whisk, zap shared
  microwave, etc.); PASSIVES duplicator/slowcooker/leftovers got own
  icons (old icon_passive_capacitor + icon_weapon_soothe registry
  keys removed, grep-verified unreferenced). (2) PORTRAITS: all 6
  heroes via v2 `portrait-character-pro` (character_to_portrait,
  input = shipped idle sprite so identity is exact, result_size 128
  2K). COST WARNING: 25 gens EACH at 128 (150 total; submit returns
  HTTP 202 not 200, and a treat-202-as-failure bug cost one dup
  danny submit). PC.SIZE.PORTRAIT 96->128; old 96px portrait_danny
  deleted/regenerated; results.js lose screen now shows the SELECTED
  hero's portrait (scale 0.45). Manifest +41 keys. Verified
  headless: zero missing atlas frames, cards screenshot real icons
  (sprinkle jar / skillet / strike reticle), results shows Danny
  portrait, zero errors. Balance: ~1188/2000 generations remain.
  Remaining placeholder fronts: D2-D5 enemies/bosses/tiles/props +
  future title-hub art. NEXT: WP-METASHOP + title hub.

- **2026-07-26 — v0.10.1: SIGNATURE-WEAPON ART BATCH (doc §4 TODO
  cleared).** 5 PixelLab pixflux one-shots (1 gen each; balance
  1378.85 -> ~1373.85): `sig_sentrybot` 32 (Vic's hovering bot pal,
  cyan eye, faces east — code setFlipX handles west), `sig_turret`
  40 (tripod heavy turret, mustard warning stripes), `sig_comet` 48
  (golden fireball, head bottom-left / tail up-right — matches the
  (+24,-170)->target travel line so the streak needs NO rotation),
  `sig_bomb` 32 (Kevin's falling supply bomb), `sig_ketchup_shell`
  32 (glossy lobbed glob). All alpha-thresholded (a>=90). Wired:
  assets.js registry block ("signature-weapon props") + manifest 5
  keys; heroes2.js bot/turret/comet swapped off tinted
  pickup_crate/proj_resizer (tints+ADD blend+rotation removed - the
  art carries the look now); kits.js Kevin bomb + arsenal2.js
  ketchup shell likewise. Verified headless: both runs zero errors,
  atlas has all 5 frames, Vic's bot rides at frame sig_sentrybot +
  deploy spawns the real turret, comet freeze-framed mid-fall
  in-world (looks right at native scale 1). Remaining placeholders
  after this batch: weapon/passive ICONS (letter badges), hero
  PORTRAITS (portrait-character-pro is the tool), D2-D5
  enemies/bosses/tiles/props, results/gallery art. D1 in-run is now
  placeholder-free.

- **2026-07-26 — v0.10.0: HERO REWORK WAVE (Tasks 6-8 + Task 9, ALL
  flags approved by Mark).** NOTE: container recycled mid-session -
  repo re-cloned at default branch; recovered via checkout -B from
  origin (nothing pushed was lost; scratchpad node_modules needed
  reinstall). New `systems/heroes2.js` + flags in config
  (VIC_SENTRY_BOT / CARLOS_COMET_CALL / NAYAH_HAYMAKER / SALT_AURA /
  JOSH_PULLSLAM, all default true; legacy classes remain for
  flag-off AND for inheritance - other heroes drafting POCKET
  SENTRY/COMET BEAM/THORN SEEDS get the classics). VIC = SENTRY BOT:
  robot pal walks beside her firing aimed 3-round bursts (distinct
  from Gizmotron's orbit pecks) + THE GAME'S ONLY ACTIVE INPUT: a
  Vic-exclusive DEPLOY button (bottom-right, cooldown ring,
  stopPropagation so it doesn't grab the joystick) dropping a heavy
  turret; her masterize (cd*0.8/life*1.5) applies to deploy cd +
  turret life (verified 8.6s cd). CARLOS = COMET CALL: marker on the
  FARTHEST foe -> comet streaks down -> big impact (critBoost
  applies) + the column above takes 50%; evo METEOR SHOWER now
  literal (old beam evo renamed COMET BARRAGE). NAYAH = HAYMAKER
  FLURRY: rapid punches at nearest w/ LIFESTEAL + alternating
  punch-arc flashes; masterize +1 lifesteal; evo KNOCKOUT QUEEN
  (haymaker+fan). Also SWARM PROTOCOL (sentrybot+duplicator). SALT
  AURA rework: constant 0.4s tick, applies SEASONED (take +25% dmg
  from ALL sources 2s, amp applied in damageEnemy) - verified 117
  concurrently seasoned. JOSH PULL-SLAM: every ~5s rope telegraphs,
  PULLS crowd in 0.5s, then SLAMS x2 dmg + big fling (+0.8s dizzy w/
  stun mastery). Kit names updated on select screen. FPS: recycled
  container is ~10% slower baseline (control: plain Danny 54fps at
  389 foes canvas renderer); reworks cost ~3fps worst-case. TODO
  NEXT: PixelLab art for Vic's bot/turret + Carlos comet (doc §4),
  weapon list/HANDOVER arsenal doc refresh, then WP-METASHOP.

- **2026-07-26 — v0.9.4: VFX Tasks 3-5 (Danny shrink-ray, Kevin
  falling bombs, living fire).** All behind PC.VFX_V2. TASK 3: vfx
  gains `shrinkRing` (contracting muzzle ring); Resizer fires with
  it + every resizer bolt carries `shrinkFx:450` -> victims visually
  SHRINK to 0.82x for 0.45s (enemies.js waddle multiplies by shf;
  bullet hit sets e.shrinkUntil). Note: fries die in one resizer hit
  so shrink shows on tankier foes - verified 2 concurrent shrunk on
  a 500hp test swarm. TASK 4: Kevin's strafe booms are now BOMBS
  that visibly fall (160ms tween from y-85) then detonate; damage
  moved into the boom closure (timing +0.16s, mechanic unchanged);
  legacy instant path behind flag. TASK 5: Grease Trail is living
  fire - per-segment flicker (alpha+scale sin), color ramp by age
  mustard->cheese->ketchup, drifting ember bursts (rate-limited by
  fx pool). VERIFIED: 59fps at 370 foes, 0 errors. STILL AWAITING
  MARK: Task 6-8 flag rulings (Vic deploy button, bot-vs-Gizmotron,
  Nayah Haymaker, Carlos comets) + Task 9 leftovers (Salt aura
  debuff, Josh pull-slam, evolution-transform audit).

- **2026-07-26 — v0.9.3: VFX TOOLKIT (Weapons&VFX doc Tasks 1-2).**
  Doc reviewed with Mark; 4 design flags surfaced (Vic deploy button
  = first active input, Vic bot vs Gizmotron overlap, Nayah
  Haymaker signature swap, Carlos comet delivery) - AWAITING his
  rulings before Tasks 6-8. Tasks 1-2 executed: NEW `systems/vfx.js`
  (`PC.Vfx`, flag `PC.VFX_V2` default true): pooled telegraphRing
  (12, pulsing danger-red AoE preview), lingeringField (8,
  flickering translucent area - never solid), muzzleFlash /
  impactBurst (via fx.js tinted bursts), clamped shake(px<=3);
  one shared additive Graphics redrawn per frame; scene.vfx created
  + updated in game.js. ROUTING: Kevin's Rescue Strike telegraph is
  now a proper pulsing red reticle (nova-marker legacy path kept
  behind flag), Vic's turrets get a cyan deploy ring + muzzle
  flashes, Ketchup Artillery shows landing telegraph rings before
  shells hit, SPRINKLE SWARM recolored pink->CYAN (color-law
  violation: pink is enemy-only; Ketchup's red kept as thematic
  exception). Audited all 23 weapons: no raw rectangles remain (Vic
  turret crate sprite is real art, replaced in Task 6). VERIFIED:
  60fps at 347 foes with rings live; VFX_V2=false restores legacy
  marker at 60fps. NEXT (awaiting Mark): Tasks 3-5 (Danny shrink-ray
  look, Kevin bomb sequence, flame trail) can proceed anytime;
  Tasks 6-8 need flag rulings.

- **2026-07-26 — v0.9.2: ARSENAL COMPLETE — slice 3 (9 archetypes) +
  THE GIZMOTRON rename.** SNACK DRONE renamed THE GIZMOTRON (Mark);
  evo now GIZMOTRON ARMADA. BulletSystem gained additive behaviors:
  `boomerang` (outbound timer -> steer back to player, despawn at
  hand), `homing` (steer rad/s to nearest), `bounces` (ricochet:
  carom to another nearby enemy), `scale`, plus a 0.25s per-enemy
  re-hit throttle for piercing/returning/bouncing bullets
  (e.pierceCd). New `systems/arsenal3.js`: PIZZA CUTTER (boomerang),
  TOASTER ZAP (chain lightning w/ jagged gfx, dmg falloff 0.85^j),
  GREASE TRAIL (move-drop slick segments), JAWBREAKER (ricochet),
  SPRINKLE SWARM (radial homing burst), SKILLET SWING (directional
  melee arc + gfx wedge flash), VORTEX MIXER (pull-together
  enabler), ESPRESSO CANNON (charge-while-still, release on move),
  PINEAPPLE GUARD (aura + retaliate on scene.lastHurtT, set at both
  player-hurt sites). 9 evolutions: PIZZA STORM, TESLA TOASTER,
  INFERNO TRAIL, WRECKING JAWBREAKER, SPRINKLE STORM, FRYING FURY
  (360 pan), SINGULARITY BLENDER, RISTRETTO RAILGUN (instant
  charge), FORTRESS FRUIT (heals on payback). TOTALS: 23 weapons /
  10 passives / 23 evolutions - ArsenalExpansion doc fully
  implemented except Lucky Ladle (waits for WP-LOOT rarity/reroll).
  VERIFIED: two full loadout batches at 59-60fps under 340+ swarms,
  SPRINKLE STORM + RISTRETTO RAILGUN evolve correctly, 0 errors.
  NEXT: WP-METASHOP + WP-COLLECTIONS title hub, then WP-SCRIPTURE.

- **2026-07-25 — v0.9.1: ARSENAL SLICE 2 — Mark's three named
  weapons + evolutions.** New `systems/arsenal2.js`: KETCHUP
  ARTILLERY (tween-lobbed shells onto a ranged cluster -> AoE burst
  + pooled slowing puddle, player-cherry tint to stay distinct from
  boss ketchup), MICROWAVE BEAM (rotating sweep corridor, per-enemy
  0.4s tick via e.mwCd, graphics beam + end blob, boss corridor
  check), FRIDGE WALL (perpendicular-to-aim chilled segment,
  soft-block = 0.4s dmg tick + strong perpendicular shove + chill
  slow; 3 placed walls max). Evolutions: CONDIMENT STORM
  (ketchup+servo), PLASMA CAROUSEL (microwave+lens, twin beams),
  BUNKER FRIDGE (fridge+coat -> orbit:true, 4 walls circle the
  player - finally gives Padded Apron an evolution). All in the
  shared card pool. Pool now 14 weapons / 10 passives / 14
  evolutions. VERIFIED: 107 kills in 7s with the loadout, 61fps at
  293-foe swarm (canvas renderer), BUNKER FRIDGE offer+apply+orbit,
  0 errors. REMAINING from the ArsenalExpansion doc: slice 3 = 9
  archetypes (Pizza Cutter boomerang, Toaster Zap chain, Grease
  Trail, Jawbreaker ricochet-off-enemies, Sprinkle Swarm homing,
  Skillet Swing melee, Vortex Mixer pull, Espresso Cannon charge,
  Pineapple Guard retaliate) + their evos + Lucky Ladle (with
  WP-LOOT).

- **2026-07-25 — v0.9.0: ARSENAL EXPANSION SLICE 1 (from Mark's
  ArsenalExpansion doc, saved decisions).** Doc reviewed vs code: no
  conflicts; 4 adaptations agreed - Lucky Ladle DEFERRED (needs
  rarity/reroll machinery from WP-LOOT), Carlos §B reworded (his
  global crit already covers everything; flavor = beam critBoost
  +10% extra), Fridge Wall will soft-block (knockback) not
  hard-block, Jawbreaker ricochets off enemies not "edges".
  SHIPPED: 3 new passives (DUPLICATOR TRAY +1 proj/rank max2 ->
  stats.extraProj consumed by resizer/blaster/beam/freeze; SLOW
  COOKER +25% duration/rank -> stats.durMult on turret life + patch
  life; LEFTOVERS +15maxHP +0.5regen/rank -> stats.bonusHp/regen,
  maxHp clamps updated in heal card/medkit/HUD, regen tick in
  update). 6 FLAVOR MASTERIES via kit.masterize (owner-only, on top
  of +25%): Danny bolts shrink/slow 900ms, Vic (existing), Nayah
  patches root 0.7s, Kevin +2 strafe passes (bonusPass, safe vs
  applyLevel overwrites), Carlos beam critBoost, Josh ring dizzies
  0.5s. 5 SIGNATURE EVOLUTIONS in data/evolutions.js: SENTRY SWARM
  (sentry+duplicator), JUNGLE BLOOM (seeds+slowcooker), CARPET
  RESCUE (strike+battery), METEOR SHOWER (beam+duplicator), CYCLONE
  TITAN (lasso+servo). Passive count 7->10, evolutions 6->11.
  VERIFIED: all masteries land, passives measurably applied, CYCLONE
  TITAN offered as golden card, regen works, 53fps at 392 foes on
  worst-case canvas renderer. NEXT SLICES from the doc: (2) Ketchup
  Artillery + Microwave Beam + Fridge Wall + their evos, (3) the
  remaining 9 archetype weapons (boomerang/chain/trail/ricochet/
  homing/melee/pull/charge/aura) + Lucky Ladle with WP-LOOT.

- **2026-07-25 — v0.8.1: SIGNATURE INHERITANCE + OWNER MASTERY (new
  Mark design, NOT in PHASE2 - confirmed to him).** All six hero
  signature weapons now appear in the shared level-up card pool
  (SIGS list in drawCards, own signature excluded since you start
  with it) - any hero can inherit a teammate's weapon mid-run. The
  OWNER's copy carries SIGNATURE MASTERY: `w.mastery = 1.25` (+25%
  power at every level, applied at every damage-calc site via
  `this.dmg * (this.mastery || 1)`); per-kit flavor mastery via
  `kit.masterize(w)` where fields are never overwritten by
  applyLevel (Victoria: deploy cd x0.8, turret life x1.5 - other
  kits' extra flavors TODO, dmg-only for now since their level-ups
  set cd/count/radius absolutely). Emergent bonus: inherited
  Resizer + Focus Lens still evolves to MEGA RESIZER for ANY hero.
  Card pool now ~18 distinct candidates (6 signatures + 5 generic
  weapons + 7 passives) for 4+4 slots. VERIFIED: Josh lasso mastery
  1.25 + full foreign-sig pool; Victoria sentry cd 5.6/life 21.
  TODO next in this thread: signature evolutions for the other 5
  heroes, flavor masteries for Nayah/Kevin/Carlos/Josh, "a bunch
  more" weapons (Mark) - candidates: ketchup lob artillery,
  microwave sweep beam, fridge wall.

- **2026-07-25 — v0.8.0: BUILD-CRAFTING UPDATE (WP-EVOLUTIONS pulled
  forward per Mark: "the fun is choices + combos").** Card pool grew
  from 3 weapons + 3 %-passives to: WEAPONS x6 pickup (Resizer,
  Blaster, Whisk + NEW Salt Shaker garlic-nova w/ expanding ring
  visual, Snack Drone orbiting pet that pelts nearest, Freeze Ray
  that SLOWS 45% w/ cyan tint - enemies.js slow + bullet slowMs/tint
  support) + hero signatures; PASSIVES x7 (battery/fan/shoes + NEW
  Snack Magnet +20% pickup, Focus Lens +15% shot speed, Servo Motor
  +12% area, Padded Apron flat armor). New stats plumbing: projMult
  (BulletSystem), areaMult (whisk/salt/seeds/lasso/strike),
  pickupMult (gems call), armor (contact + boss contact - boss now
  also respects Josh's dmgTakenMult, was a gap). EVOLUTIONS
  (`src/data/evolutions.js`, data-driven): maxed weapon + partner
  passive GUARANTEES a golden pulsing EVOLVE card in slot 1 -
  MEGA RESIZER (resizer+lens), TORNADO WHISK (whisk+servo), BUFFET
  BLASTER 360-ring (blaster+battery), SEASON STORM (salt+magnet),
  BLIZZARD RAY (freeze+fan), WINGMAN SQUAD (drone+shoes). applyCard
  'evolve' plays PC.audio.evolve + burst + shake. VERIFIED: full
  4-weapon build, passives measurably applied, evolve card offered +
  applied (MEGA RESIZER dmg40/x3/pierce3), 60fps at 400 foes.
  Signature-weapon evolutions for the other 5 heroes = future round.

- **2026-07-25 — v0.7.4: WP-JUICE SHIPPED.** New `systems/juice.js`:
  pooled DAMAGE NUMBERS (24 texts, ~14/s rate limit, rise+fade 0.45s,
  crits bigger + cherry, fed from the single PC.damageEnemy path +
  hitBoss; toggleable + persisted `portioncontrol.settings`),
  pooled PROJECTILE TRAILS (70 additive sparks, 45ms cadence per
  bullet, cap-drop never grow), GEM SHIMMER (sin scale pulse in
  gems.update). Select-screen panel renamed [ SETTINGS ] and gains a
  DAMAGE NUMBERS ON/OFF row. Enemy squish/waddle already existed
  (ARTDNA) - not duplicated. Verified: 60fps at 384 foes with juice
  on (canvas renderer), toggle persists, 0 errors. NEXT:
  WP-METASHOP + WP-COLLECTIONS (title hub, permanent gold power-ups),
  then WP-SCRIPTURE (Claude authors ~150 questions, Mark reviews),
  EVOLUTIONS/LOOT, ENVFIDELITY, DISTRICT2.

- **2026-07-25 — v0.7.3: on-device UI misposition FIXED + music
  default 10% (Mark).** Mark's phone screenshot showed level-up
  cards/HUD/version tag drifting off toward the top-left mid-run —
  scrollFactor(0) UI under a ZOOMED camera mispositions once the
  camera scrolls (menus were fine; my headless checks never eyeballed
  the in-run HUD - lesson: screenshot the GAME scene after movement).
  FIX: all in-run screen-space UI now lives in `scene.ui`, a
  world-space container pinned to `camera.worldView.x/y` every
  update; children keep plain logical coords; `scene.uiAttach(obj)`
  is the API (joystick gfx, HUD set, cards, banners, boss bar all
  attached; setScrollFactor(0) removed from game.js/input.js).
  Verified: player at (678,-493) with cards open — everything
  centered/cornered correctly. AUDIO: default music volume 0.35 ->
  0.10 (Mark), with a v:2 save migration that preserves a user's
  custom SFX but resets music to the new default once.

- **2026-07-25 — v0.7.2: SHARPNESS FIX (Mark: "text fuzzy, edges
  soft").** Root cause: the canvas backing store was the LOGICAL size
  (340xH) CSS-stretched ~3x to the phone — text/vector could never be
  sharp. Fix = PHASE2 4-B internal render scale: `PC.RENDER.SCALE=2`;
  canvas = logical*2; every scene calls `PC.applyRenderScale(this)`
  (camera setZoom(2) + centerOn) so ALL layout stays in logical
  coords; global Text factory patch defaults `style.resolution=2`
  (dense glyph canvases under the zoom = crisp text); vector Graphics
  (HUD, rings, telegraphs) render at 2x automatically; sprites get a
  clean integer 2x. GOTCHAS BAKED IN: (1) with camera zoom, scrollX
  is NOT the visible left edge — every visibility window
  (ground chunks, enemy cull + spawn ring centers in enemies.js /
  spawn.js) now uses `cam.worldView`; (2) raw pointer coords are in
  canvas px — joystick (input.js), audio sliders, gallery paging
  divide by SCALE; interactive-zone hit-tests need nothing (camera
  transforms them). Danny kit renamed RESIZER RAY (fits cell +
  matches his actual signature). VERIFIED (canvas renderer, worst
  case): 59fps at 388 live enemies, joystick drag moves player,
  select/game screenshots visibly crisp. NOTE: headless WebGL
  (SwiftShader) reads ~31fps — that is a harness artifact, not real
  device perf; always force-canvas for fps comparisons.

- **2026-07-25 — v0.7.1: WP-AUDIO SHIPPED.** audio.js upgraded in
  place (PHASE2 premise was stale — buses/caps already existed):
  persisted mix (localStorage `portioncontrol.audio`, default music
  .35 / sfx .85, `setMusicVol/setSfxVol/getVols`), music DUCKING
  (~38% dip, ~250ms recovery) on level-up/chest/roar/boss-die/
  fanfare/revive, shared feedback-delay "air" send for chime SFX,
  detuned layering. NEW SFX (musical language: major = good, low
  minor = danger): `cardSelect` (E->B fifth), `telegraph` (low growl
  + minor-2nd rub; Kevin strike + boss charge), `roar` (boss
  entrance/charge), `splat` (condiment), `bossHit` (throttled thunk
  in hitBoss), `bossDie` (descend + resolve arpeggio), `fanfare`
  (rescue/victory triad + held C+G), `revive` + `evolve` (reserved
  for WP-SCRIPTURE / WP-EVOLUTIONS). Call sites remapped (boss no
  longer reuses hurt() for everything). Select screen gains
  [ AUDIO ] gear -> panel with draggable MUSIC/SOUND FX sliders
  (audible tick while dragging SFX). Verified: all 18 SFX methods
  clean, sliders persist, combat 60fps. NEXT: WP-JUICE (damage
  numbers, trails, enemy squish, gem art), then METASHOP +
  COLLECTIONS title hub, SCRIPTURE (Claude authors, Mark reviews).

- **2026-07-25 — v0.7.0: PHASE 2.0 TRACK 0 SHIPPED — HERO KITS LIVE.**
  Mark delegated the open decisions (2026-07-25): camera stays (no
  further zoom-out; "4K feel" comes via fidelity/juice), Claude may
  author scripture/faith content (overrides PHASE2 §2.8), difficulty
  pillar proceeds as specced. DECISIONS MADE: kits = Danny A /
  Victoria B / Nayah A / Kevin A / Carlos C / Josh B (each VS
  archetype once); D1 captive = VICTORIA; unlock flow = Danny start,
  rescues unlock, `PC.DEV_ALL_UNLOCKED=true` for now. NEW
  `systems/kits.js`: SentryWeapon (Vic turrets), SeedWeapon (Nayah
  thorn patches), StrikeWeapon (Kevin marked strafe), BeamWeapon
  (Carlos farthest-enemy pierce + only crit source), LassoWeapon
  (Josh breathing rope ring), Danny keeps Resizer + Eureka level-up
  pulse; per-hero passives via stats.heroDmg/heroCd/heroSpd (PASSIVES
  now COMPOSE on hero base — never overwrite), scene.xpMult/
  dmgTakenMult/kbMult, PC.rollDmg crit helper. Item glow = pulsing
  additive spark at per-hero offset while walking (code-side,
  VS-law). Select screen: locked heroes = silhouette + ??? +
  "RESCUE TO UNLOCK" (honors DEV_ALL_UNLOCKED); kit name shown under
  role. D1 win calls PC.unlockHero('victoria'); rescue cage now pops
  Victoria. REAL BUG FIXED in ground.js (locked file, zero-regression
  fix per guardrail 1): chunk canvas textures are game-global, so
  scene restarts left images bound to stale canvases -> "floating
  building block" artifact; now remove-before-addCanvas. VERIFIED:
  all 6 heroes fight with their signature weapon at 60fps, 0 errors,
  5-restart artifact sweep clean. NEXT: WP-AUDIO (extend existing
  audio.js - it already HAS buses/caps, PHASE2 premise stale there),
  then JUICE, METASHOP+COLLECTIONS, SCRIPTURE (Claude authors, Mark
  reviews), EVOLUTIONS/LOOT, ENVFIDELITY, DISTRICT2.

- **2026-07-24 — v0.6.4: ROSTER FINAL — whole cast on the v3
  generation.** Final picks, all animated + live in-game: Danny =
  v3_1, Victoria = v3_5 (re-rolled from her pro pick for engine
  consistency), Nayah = v3_3, Kevin = v3_9, Carlos = v3_2, Josh =
  v3_3. Every hero: 92-96px canvas, figure ~46px, roster scale 1.1
  (Josh 1.15), east idle + 6-frame east template walk, west = flip.
  `final_roster_eastwest.png` in concepts/heroes/engines is the
  canonical lineup. Verified: all 6 select + launch with own art,
  0 errors. Character ids for every roll in engines_state.json (the
  PixelLab library keeps them; more directions/animations can be
  ordered later by id). NEXT: kit picks (CHARACTERS.md A/B/C per
  hero) + D1 rescue hero + item-glow walk polish (code-side).
  ~1400 generations remain.

- **2026-07-24 — ART-REVIEW LAW (Mark): judge EAST, not south.** The
  game renders only east + west-flip; south/north rotations are never
  used. ALL future option sheets must show the EAST rotation (and
  ideally the west flip) — a sprite that wins on the south view can
  lose on the side view (Danny v3 opt 2's forward-extended ray gun
  only reads from the east). Danny engine sheets redone east-first
  (`concepts/heroes/engines/danny_engines_east.png`) + a
  `roster_east_lineup.png` of all six current in-game east idles at
  relative scale. Danny pick still pending.

- **2026-07-24 — v0.6.0: ROSTER ART CLOSED + CHARACTER SELECT LIVE.**
  Kevin = v3 option 9 (leaner build; Mark picked it seeing the
  lighter-than-card skin + red tie). All 6 heroes now playable:
  boot -> PC_Select (new `scenes/select.js`, 2-col portrait grid /
  3-col landscape, bobbing idle sprites, gold ring, tap-twice to
  start, pick persisted at `portioncontrol.hero`); results loops
  back to select. `PC.ROSTER` in config.js (id/name/role/art/scale —
  scale normalizes figure heights to Danny's ~50px: Vic 1.25, Nayah/
  Kevin/Carlos 1.1, Josh 1.15). game.js player+ghosts are hero-
  agnostic via `this.hero`. GOTCHA fixed: the atlas packs ONLY
  PC.ASSETS registry entries — manifest alone is not enough; the
  fictional cook/tech/muscle/scout/medic + captured_* placeholder
  entries were replaced with the real roster at true canvas sizes
  (68/84/92/92/92/88). Verified headless: all 6 select cells launch
  with their own art + scale, zero page errors. KITS still pending
  (all heroes run Danny's default loadout — CHARACTERS.md picks
  needed) + D1 rescue hero still unnamed. 1433 generations remain.

- **2026-07-24 — FINAL HERO ART LOCKED (4/5) + Kevin re-rolls.**
  Mark's engine picks: Victoria = PRO, Nayah = v3 opt 3, Carlos =
  v3 opt 2, Josh = v3 opt 3; Kevin = none of round 1 (settled-for
  v3_3 rejected in favor of a re-roll). The four winners are
  template-walk animated and their frames REPLACED the standard-round
  art in `assets/art/` under the SAME keys (`char_<name>_idle` +
  `walk_1..6`; canvases now 84px Victoria-pro / 96px v3 vs Danny's
  68 — apply a per-hero display scale at wire-in time, sprites are
  NOT yet drawn by gameplay code). Kevin got 3 fresh v3 rolls
  (options 4/5/6, dark brown skin + broad commanding build written
  explicitly) in `concepts/heroes/engines/kevin_v3_[456]_south.png`
  + `kevin_v3_options2.png`. AWAITING MARK: Kevin 4/5/6, then kit
  A/B/C picks + D1 rescue hero. Style-prompt law confirmed to Mark:
  one shared scaffold, only the outfit/item clause varies. 1440
  generations remain.

- **2026-07-24 — ENGINE COMPARISON ROUND (v3 + pro) + VS-style item
  law.** Mark's art direction locked: heroes are IDENTIFIED BY THEIR
  HELD ITEM, Vampire-Survivors-style — Victoria holds the wrench,
  Nayah bare fists with work gloves (no item), Kevin nothing (strong
  commanding gait), Carlos telescope, Josh WHIP (rope is out),
  Danny ray gun (existing). ANIMATION POLICY: walk-only + static
  idle holding the item; NO attack-animation catalog; the item may
  subtly animate during walk (Danny's gun glow) — do that via code
  overlay or a tiny state variant, not new anims. Ran the same
  descriptions through create-character-v3 (3 rolls each, ~2 gens
  ea, 96px canvas, 8 rotations, richer painterly shading) and
  create-character-pro (1 each, ~16 gens, 84px, crunchier classic
  pixel clusters). All 20 in `concepts/heroes/engines/`
  (`<hero>_<v3_N|pro>_south.png`, `*_engines.png` sheets,
  `engines_overview.png`, `engines_state.json` char ids). Honest
  caveats logged for Mark: Nayah's skin renders lighter in all 3 v3
  rolls (her PRO roll matches the card best); Kevin's v3 rolls also
  lighter than his standard pick. AWAITING MARK: engine + roll per
  hero (mixing engines is fine; a winner gets template-walk + game
  wiring; 96px v3 sprites will be integer-scaled to fit). 1470
  generations remain.

- **2026-07-24 — ROSTER ART COMPLETE.** Mark chose Victoria 3,
  Kevin 3, Carlos 1, Nayah 1, Josh 1 — all five animated and in the
  atlas (`char_<name>_idle` + `walk_1..6`). Boot verified clean.
  STILL PENDING from Mark: kit A/B/C pick per hero (CHARACTERS.md)
  + which hero is the District 1 rescue. NEXT BUILD STEP: character
  select + kit implementation.
- **2026-07-24 — (superseded detail) winners round.** Mark
  chose Victoria 3, Kevin 3, Carlos 1, Nayah 1. Each winner ran
  through v2 `animate-character` (template
  walk, east) — 4 generations total — and shipped-Danny-convention
  frames landed in `assets/art/`: `char_<name>_idle` (east rotation)
  + `char_<name>_walk_1..6`, all in the manifest/atlas (verified:
  headless boot 0 errors, only the perennial favicon 404). NOT yet
  playable — no character-select system exists; assets are staged
  for it. Kit A/B/C picks per hero also still pending (CHARACTERS.
  md). PixelLab character_ids in `concepts/heroes/heroes_v2_state.
  json` (also in the account library) if more directions/animations
  are needed. ~1582 generations remain. NEXT: Josh pick -> kit picks
  -> character select + kit implementation; D1_RESCUE still the
  placeholder until Mark names the District 1 rescue hero.

- **2026-07-24 — HERO AVATARS ROUND 2 (v2 pipeline).** Round 1 (v1
  pixflux 64px chibi concepts) REJECTED by Mark: "all of them are
  bad" — not the style of shipped Danny, too childish, not
  card-accurate. LESSON (now law): ALL playable-character art goes
  through the v2 `create-character-with-4-directions` pipeline at
  shipped-Danny settings (48x48 request -> 68px template canvas, low
  detail, basic shading, low top-down) — never v1 one-shots, and no
  "kid-friendly big eyes" prompt language ("adult hero ... normal
  human proportions ... 90s SNES Konami style" is the formula).
  Mark's outfit specs (verbatim, used in the prompts): Victoria =
  denim onesie/overalls with straps + techie devices; Nayah = jean
  jacket, jeans, boots, white shirt, backpack; Kevin = navy bomber
  jacket with patches, tactical pants, boots; Carlos = jean jacket
  over mustard hoodie, telescope + backpack; Josh = khaki shirt over
  blue undershirt, khakis, boots, cowboy hat. 5 heroes x 3 rolls
  created (15 gens; parallel job submission caused "heavy load"
  failures — serialized one-at-a-time submission is the reliable
  pattern). `concepts/heroes/`: `<hero>_<n>_south.png` rolls,
  `*_v2_options.png` sheets (shipped Danny as in-row style ref),
  `v2_overview.png`, `heroes_v2_state.json` (PixelLab character_ids —
  the winners' ids get template-walk animated later). `CHARACTERS.md`
  kits (3 per hero) still stand. AWAITING MARK: pick roll 1/2/3 per
  hero + kit A/B/C per hero. ~1586 generations remain.
- **2026-07-23 — Rescued teammate is a REAL SDD character, not "The
  Cook" (Mark).** Mark: the rescue must be a Super Dude Danny roster
  character (Adventure City team: Victoria/Nayah/Kevin/Carlos/Josh) -
  he'll supply art + name later. Removed the invented Cook: `hero_cook`
  art/manifest deleted; rescue + results now use a clean
  stasis-pod PLACEHOLDER (`hero_placeholder`, code-drawn silhouette +
  "?") and generic wording ("TEAMMATE RESCUED" / "YOUR HERO JOINED THE
  TEAM"). Data hook `PC.D1_RESCUE = { name, art }` in config.js - to
  wire the real hero later: drop art, add manifest key, set name+art.
  Verified: win flow shows placeholder, 0 errors.
- **2026-07-23 — M5 SHIPPED: Big Frank finale + hero rescue (VERTICAL
  SLICE COMPLETE).** `systems/boss.js` - THE BIG FRANK (128px, hp3000,
  spd100, contact20): drifts at the player, **Charge** every 6s (0.7s
  Cherry-tint telegraph draws the dash lane -> dash 320 for 1.1s),
  **Condiment Splatter** every 9s (5 warning shadows -> ketchup puddles
  r30, 3s, 8dmg/s), **enrage <25%** (red tint, charge every 4s).
  `damage()` is the ONLY HP path and sole caller of die()->
  onBossDefeated() (Perf Bible 10 - win can't miss). Full-width boss HP
  bar. Bullets + Whisk route hits through `scene.hitBoss`. **Dopamine
  chain**: entrance = white flash + shake + double-roar + BIG FRANK
  APPEARS banner (Back.out pop); ambient spawns thin to 0.55x while he
  lives; defeat = slowmo (timeScale 0.4) + Frank shrinks+spins to 35%
  and pops + 24-coin confetti rain -> DISTRICT CLEARED banner -> cage
  cracks (3 frames) -> **The Cook** springs out (hero_cook, v1 pixflux
  chef) with level-up burst + sparkle ring + THE COOK RESCUED ->
  win results. `scenes/results.js` reworked: win path = green bg +
  confetti rain + rescued-hero portrait + JOINED THE TEAM + TIME/POPS/
  LEVEL/GOLD; lose path = Overwhelmed. Verified headless: boss spawns
  at 5:00, single-path defeat sets won=true, results win=true, 0
  errors. **M0-M5 VERTICAL SLICE DONE** - District 1 is playable start
  to finish. Next: evaluate with Mark, then M6+ (meta shell, full
  arsenal, districts 2-5) if greenlit.
- **2026-07-23 — PLAYTEST ROUND 10: 8 fixes from Mark's recorded run.**
  (1) **Zoom out**: `PC.RENDER.BASE` 270->340, main.js derives logical
  size from it - ~26% more map visible (Danny size kept). (2)
  **Building collisions fixed**: collision math was already 100%
  correct (headless-verified all 1152 rects eject) - real issues were
  perception: player now anchored at FEET (origin 0.5,0.82) so he stops
  at buildings instead of sinking in (r 10->13); buildings read clearly
  RAISED (brighter roofs, top rim highlight, strong contact + cast
  shadow) so none feel invisible. (3) **Spawn director** (new
  `systems/spawn.js`): 10min->5min (RUN.BOSS_AT_S 300), gentle early /
  intense late 6-phase timeline, all 5 D1 foods introduced over time
  with distinct stats + time-scaling, Ring events at phase turns. (4)
  **Separation strengthened** (round-10 stacking): all-pairs per cell
  (cap 12), 2 passes, 0.95x full-radius target. (5) **Health + crates
  + gold** (new `systems/pickups.js`): ambient shiny lab supply crates
  (break on touch/bullet -> med-kit heal35 or coin fan), med-kit + coin
  drops from popped food (1.5% / ~8.5%), coins = gold meta-currency
  (HUD `$`, localStorage `portioncontrol.gold`), floatText. (6)
  **Shot graphics**: PixelLab whisk sprite (metal wire loops) on the
  Whisk Cyclone + flying-fries pellet on the Portion Blaster (solid
  blend, not the beam's glow). (7) **Adventure City music**: 3 tracks
  copied to `assets/music/city_{a,b,c}.mp3`, random per run via
  HTMLAudioElement (synth fallback). Verified headless: zoom 340,
  late-game 4-food mix, coin->gold + medkit->heal, 59fps, 0 errors.
  **Next per COMPENDIUM: M5 District 1 slice** (Big Frank boss +
  rescue + win/lose) - the remaining vertical-slice milestone.
- **2026-07-23 — BUILDING CHARACTER PASS + M4 SHIPPED (round 9).**
  Mark approved the art direction ("right on the money") - world and
  code-painting confirmed as the way. (1) **Buildings got character**:
  4 archetypes by hash (shop: striped awning + glow sign / apartment:
  roof garden + clothesline / office: skylight grid / diner: checker
  awning + glowing burger sign), lit south faces (warm windows, some
  dark, door + light spill), water towers on stilts, AC units,
  antennas, roof hatches. Empty plaza quadrants now hold mini-parks
  (grass, trees, path cross) or fountains (stone ring, shimmer) or
  stay open. (2) **M4 level-up cards COMPLETE** (COMPENDIUM M4):
  weapons.js rebuilt as a framework - Resizer L1-5 (dmg/amount/cd/
  pierce per 7.1), Portion Blaster (40-degree cone, life 0.35s, 7.2),
  Whisk Cyclone (orbiting sprites, per-enemy 0.5s tick via e.whiskCd,
  7.3); passives battery/fan/shoes apply through scene.stats
  (dmgMult/cdMult/spdMult); PC.damageEnemy is the single damage path
  (flash+knockback+kill). Card flow: level-ups queue pendingLevels ->
  showCards pauses the WORLD (update early-returns; runT verified
  frozen), 3 distinct draws (weapon-up / weapon-new while <4 slots /
  passives / Snack Break heal when maxed), tap or keys 1-3, stacked
  level-ups chain card sets. Verified headless end-to-end: 2 stacked
  picks, fan lv2 applied, resume at 58fps, zero errors.
  **Next per COMPENDIUM: M5 - District 1 vertical slice** (full 8.1
  spawn timeline + Ring/Elite/Golden events, Big Frank with Charge +
  Condiment Splatter + enrage, single-path damageBoss, cage rescue of
  hero 2, win/lose screens).
- **2026-07-23 — KID-SAFE ENEMY PIVOT COMPLETE + Danny A wired (round 8).**
  Mark's ruling: enemies must NOT be monsters/mascots - they are PLAIN
  OVERSIZED FOOD OBJECTS (no faces, no legs; a kids' game). L4's
  "menacing face" grammar now applies to BOSSES ONLY; the swarm is
  cheerful giant food. Art: 5 plain foods via v1 pixflux (bright
  cheerful, negative: face/eyes/legs/monster) at game-grid sizes;
  installed as walk_1=walk_2=still (single frame). Motion is ALL code:
  squash-stretch waddle (scaleY 1+sin*0.07 / scaleX inverse) + the
  rotation wobble + knockback + separation. Pop fiction upgraded: the
  still renders at 55% scale - the Resizer visibly SHRINKS food back
  to normal. **Danny = v2 option A (low detail)**: 68px canvas, idle =
  standing east rotation, 6-frame template walk (cycle *10 %6), E/W
  flip only per Mark's VS reference; ghost-trail after-image live.
  V2 NOTES: create-1-direction-object works and persists to the
  library BUT its images are only served from backblaze.pixellab.ai,
  which this environment's egress policy BLOCKS (characters are
  fetchable via /characters/{id}/zip on the api host; objects have no
  zip endpoint - flag the host to Mark if object downloads are ever
  needed). The 13 option-characters from this round remain in Mark's
  library. Verified: friendly food swarm + Danny A + waddle at 59fps,
  zero errors. **Next: M4 level-up cards** (still the milestone).
- **2026-07-22 — WALK SOLVED: skeleton animation pipeline (round 7).**
  Mark rejected 5 animate-with-text walk options ("all terrible" -
  correct: that endpoint animates well but MUTATES identity: fedoras,
  red visors, aging). THE fix: **animate-with-skeleton**:
  estimate-skeleton on Mark's Danny #1 (0.1 gen) -> hand-authored
  walk poses at the bone level (18 keypoints, normalized; gun arm
  steady, far arm swings, legs stride +/-0.11x, pass frames drop
  0.02y) -> animate-with-skeleton with reference_image = HIS EXACT
  SPRITE. Identity CANNOT drift. API rules learned (-> PIXELLAB.md):
  canvas must be exactly 256/128/64/32/16 square (pad 48 art into 64,
  no scaling, crop back); model is a 3-FRAME WINDOW (stride/pass/
  stride; 4-frame cycle reuses the pass frame); estimate costs 0.1
  gen, animate 1 gen. Frames installed as char_danny_walk_1..4.
  **This is now the standard pipeline for ALL character animation**
  (heroes 2-6, bosses if needed). Verified in-game, zero errors.
- **2026-07-22 — ROUND 6: buildings, crowd physics, directional fire,
  simple walk, all map art hand-painted.** Mark (after clearing a
  stale cached load): painted map WORKS, but PixelLab map assets
  still bad -> ALL props/litter now painted in code inside world.js
  (lamppost+glow, hydrant, trashcan, bench, planter, fries/wrapper/
  cup litter) - zero atlas blits on the ground. **BUILDINGS added as
  real obstacles** (overrides COMPENDIUM 2.6 no-obstacles):
  deterministic footprints per plaza quadrant (PC.chunkSolids, cached,
  computable without painting so off-screen enemies collide too),
  painted as rooftop slabs (parapet, world-keyed speckle, AC units w/
  fans, hatch, pipe, drop shadow, optional shopfront awning stripe).
  Collision: PC.resolveCircle (circle vs rects, least-penetration
  exit) applied to player (r10) and every enemy. **Anti-stacking**:
  ARTDNA soft-separation - same-cell neighbor pairs shove apart
  (0.8x combined radii target, capped push) - crowds now CROWD.
  **Fire direction**: consulted COMPENDIUM 4 (auto at nearest, no aim
  input) vs Mark's instinct (fire where moving, like the VS knife) -
  implemented the knife model: Resizer fires along last movement
  direction with a ~35-degree cone-assist snap to the nearest enemy
  in front; no aim input added. Danny no longer snaps to face
  targets. **Walk fixed**: perpetual-flying-coat run scrapped; new
  calm 4-frame walk (coat hangs naturally, negative: coat flying/
  running) from Mark's #1 base at strength 300; lean reduced to a
  whisper. Verified: buildings block + swarm splits around them, no
  stacking, directional bolts, 59fps @ 52 foes, zero errors.
- **2026-07-22 — WORLD REBUILT IN CODE (Mark round 5: "map is ugly,
  character slides, shooting lackluster - make it like Adventure
  City").** Mark's screenshots vs real VS proved it: VS ground is ONE
  continuous quiet surface, ours was hash-tile checkerboard. Fix:
  **`systems/world.js` - procedural street painter, the Adventure
  City approach**: every detail keyed to WORLD coordinates (borders
  invisible), structured city grid per 512px block - plaza concrete
  with world-aligned slab seams + stains, road bands with sidewalks
  (slab seams), light curbs, asphalt with 2-tone world-keyed speckle
  + wheel-wear lanes, yellow center dashes (skip intersections),
  crosswalk zebras, manholes, seeded cracks, lamp glow pools at
  intersection corners, props BLITTED FROM THE ATLAS at logical spots
  (furniture on sidewalks, parked car on road edge, litter sparse).
  `ground.js` rewritten: 12-slot pool of 512px canvas textures
  (addCanvas + refresh), zero churn. PixelLab tiles retired from the
  ground (props/litter PNGs still used - they read well).
  **Anim fix**: Danny "slides" because init-chain frames were too
  similar. New: `char_danny_idle` (Mark's aim pose) + 3 RUNNING
  stride frames (strength 200, explicit full-stride leg prompts,
  side profile) + code juice (1px step bob, lean into movement,
  rotation wobble). **Shooting juice**: bullets ADD-blend at 1.4x,
  impact sparks on every hit, layered shoot SFX.
  GOTCHA logged: world.js loads before ground.js -> PC.hash01 must be
  lazy-bound, not captured at IIFE time ("H is not a function").
  Verified: painted streets + 49-foe swarm at 59fps, zero errors.
- **2026-07-22 — KONAMI CAST COMPLETE: Mark picked Danny #1.**
  From a 6-candidate lineup (all in the rev-2 outfit) Mark chose #1
  (crouched firing pose, coat flare). Walk cycle (3 pose gens via
  init chain, stride/together/stride/together) + 96px portrait built
  from that exact sprite, native 48. Full D1 cast re-rolled in ARTDNA
  Konami style (style suffix v2, selective outline, shading tier by
  size, anti-chibi negatives): all 5 enemies x2 frames, 5 stills,
  Big Frank x4 (64 -> x2 to 128). Verified in-game: complete new-
  style swarm at 59fps, wobble + knockback live, zero errors.
  **Next: M4 level-up cards** (unchanged).
- **2026-07-22 — ART DIRECTION SHIFT: chibi -> 90s-Konami shaded
  (Mark round 4 + his VS Art DNA guide, now `ARTDNA.md` - art law,
  wins over COMPENDIUM on art).** Size stays 48px (option B locked).
  Implemented ARTDNA's REQUIRED juice: (1) per-enemy sin-rotation
  walk wobble (rotation = sin(animT*6+phase)*0.06 - "the single
  highest-value trick"), (2) 120ms reversed-velocity knockback on
  bullet hits along bullet direction (per-def kbMult: heavies 0.3,
  bosses 0), stack-free timestamp. Also fixed a real bug found in
  passing: spawn() never copied def.still, so pop-to-harmless-food
  stills NEVER showed in-game - now copied. Style suffix v2 (90s SNES
  Konami, selective outline, 3-tone shading, negative: chibi/big
  head) produced samples: 2 Danny candidates (A medium / B detailed
  shading) + Konami fry + hotdog - sheet sent to Mark for style
  approval BEFORE re-rolling the whole cast. Fry upgrade is dramatic.
  Verified: game clean with wobble+knockback, zero errors.
- **2026-07-21 — Danny upgraded to 48px native (Mark round 3: quality).**
  Mark flagged the in-game Danny as low quality vs the raw art - root
  cause: 64px anim frames crushed to 32. Produced a true-scale options
  sheet (A 32 / B 48 / C 64 on the real street, fry for reference) -
  implemented **B: 48px native** as the working choice (reversible:
  regenerate at another size + registry size field if Mark picks
  differently after seeing the sheet). New native-48 walk set: base +
  3 pose gens via init_image chain (strength 320), loop order
  stride-L/together/stride-R/together, NO scaling anywhere. Registry
  now supports per-char size (danny 48, others 32 until their art
  lands). Muzzle flash offset widened for the bigger sprite. Verified
  in-game: face/coat/goggles/gun all read at speed, 59fps @ 50 foes,
  zero errors. **Next: M4 level-up cards.**
- **2026-07-21 — District 1 ENVIRONMENT art live (Mark: "make the
  levels highly cohesive").** PixelLab env batch (19 keys -> manifest
  now 43): asphalt ground (one 64x64 texture, 3x 32px crops), road
  decals (worn yellow paint, pothole), 6 food-litter flood decals,
  all 8 street props (lamppost/bench/hydrant/trashcan/newsbox/crate/
  car 64x64/sign). **Cohesion recipe (keep for districts 2-5):**
  ground graded dark - desaturate x0.55, brightness x0.62, 30% blend
  toward navy 0x2a2544 - so the swarm always pops (readability
  pillar); props muted cool + same chunky-outline style as sprites;
  litter decals stay warm (the outbreak reads on the street).
  gradeKeepAlpha() in the batch script preserves decal transparency.
  Verified in the portrait build: dressed street + 50-foe swarm,
  60fps, zero errors. Known polish knob: 32px tile seams show as a
  patchwork (VS-like, acceptable); if Mark wants it smoother, draw
  the full 64px texture per 2x2 tile block in ground.js.
- **2026-07-21 — PIXELLAB ART IS LIVE + portrait-first flip (Mark round 2).**
  (1) **PixelLab works**: the $0 USD balance was a red herring - the
  account bills by subscription GENERATIONS (usage returns
  `{type:'generations'}`); Mark confirmed plenty remain. Pipeline:
  `generate-image-pixflux` (API floor 32px, CEILING 64px - generate
  24px targets at 48 and 128px bosses at 64, integer nearest-scale to
  target) + `animate-with-text` (min 64px, reference image + action ->
  4 frames). Alpha cleaned at threshold 90. Batch scripts in
  scratchpad (`pl-batch-d1.py`).
  (2) **Full District 1 art set generated + wired** (24 keys in
  `assets/art/manifest.js`, atlas prefers them over placeholders):
  Danny 4-frame walk + 96px portrait, all 5 D1 enemies x2 walk frames,
  5 harmless-food stills, Big Frank boss x4. Chibi style matches the
  brief perfectly (goofy-cute-menacing, thick outlines).
  NOTE: PixelLab art keeps its native colors - the 16-color palette
  law now governs code-drawn FX/UI/readability channels (Cyan shots /
  Pink enemy shots / Lime XP / Red danger), not generated sprites.
  (3) **PORTRAIT-FIRST render (L3 rewritten)**: Mark scrapped
  widescreen - VS-mobile portrait is the target. Portrait locks
  logical WIDTH 270, height follows aspect (iPhone ~270x587,
  verified fills screen exactly); landscape/desktop locks height 270.
  (4) handart.js remains as the sub-manifest fallback layer.
  Verified: portrait fills iPhone viewport, real art renders in game +
  50-foe mixed swarm at 60fps, zero errors. **Next: M4 level-up
  cards** + remaining art (heroes 2-6, districts 2-5, FX/icons) in
  later batches.
- **2026-07-21 — M3 SHIPPED + Mark's round-1 notes all fixed.**
  (1) **True widescreen**: logical height stays 270, WIDTH now follows
  the device aspect (clamped 320-640; iPhone 17 ~19.5:9 -> 587 wide,
  canvas verified edge-to-edge, zero letterbox; re-fits live on
  rotation). L3 render lock revised accordingly. (2) **Music + SFX**:
  `systems/audio.js` - synthesized WebAudio (bouncy D1 loop ~136bpm +
  pop/shoot/gem/hurt/levelup/ui), voice-capped 8, pop rate-limited,
  gesture-unlocked, suspends when tab hidden. Mark can supply composed
  MP3 loops later. (3) **Danny is a real character**: hand-authored
  32px pixel maps in `src/handart.js` (white coat, grape tie, cyan
  goggle band, spiky hair, boots, Resizer arm ALWAYS extended) - 4
  walk frames + 96px portrait + fry enemy 2 frames + fry still.
  Handart layers UNDER the manifest override: PixelLab replaces
  file-by-file with zero code changes. (4) **M3 combat core**:
  `systems/weapons.js` (pooled bullets + Resizer auto-fire at nearest,
  Danny faces his target when idle), `systems/fx.js` (pooled pop puffs
  + harmless-food stills + muzzle), `systems/gems.js` (pooled gems,
  vacuum at 72px, VS merge at cap), game scene has HP + timestamp
  i-frames + 10Hz blink + camera shake, XP/level curve with LEVEL UP
  banner, kill counter, MM:SS timer, ambient spawner (interval tightens
  with time), death -> `scenes/results.js` (stats + tap to retry).
  (5) **Mobile dev button**: on-screen [SWARM] tap = the old T stress
  key. Verified headless: 7 auto-kills in 6s, gems drop, death ->
  results -> restart, 60fps, zero errors, iPhone-aspect fills window.
  **PIXELLAB: API key present but balance is $0.00 — Mark must top up
  at pixellab.ai, then batch-generate all art (Danny first; prompts in
  L5/COMPENDIUM 2.4).** Next: M4 level-up cards (3-card picks, Portion
  Blaster + Whisk Cyclone + 3 passives).
- **2026-07-21 — M1 + M2 SHIPPED: the feel + the framerate are proven.**
  M1: `systems/input.js` (WASD/arrows + floating touch joystick per
  COMPENDIUM 4, ghost ring, zero-latency read in update),
  `systems/ground.js` (endless district: 512px chunk RenderTextures
  pooled + rebaked from deterministic hashes - tiles/decals/flood/
  props), `scenes/game.js` (manual movement 190px/s instant
  accel/stop, 4-frame walk X-flip, idle frame 1, cam lerp 0.12).
  Verified: 189.7px per held second, flip + follow + touch vector all
  correct, 60fps, 0 errors. M2: `systems/spatialhash.js` (72px cells,
  reused buckets, zero-alloc rebuild) + `systems/enemies.js` (pooled
  swarm allocated at boot, no physics bodies, cull + shared 6fps
  flipbook, farthest-recycle at cap) + stress key T / ?stress=1.
  Verified at FULL 400 cap: canvas renderer 60fps, SwiftShader
  SOFTWARE-GPU WebGL 52fps (a real phone GPU is far faster - the
  55fps@300 mobile bar looks comfortable; final verdict on Mark's
  phone at M5). Swarm converges correctly, hash live (12 buckets),
  0 errors. **Next: M3 combat core** (Resizer Beam auto-fire, pooled
  bullets, hit flash, pop VFX + food still, gems + magnet + merge,
  HP, timestamp i-frames, death -> results).
- **2026-07-21 — M0 SHIPPED: asset pipeline + placeholders + atlas.**
  `src/config.js` (all locked numbers), `src/assets.js` (290-entry
  registry covering the whole 2.5 manifest + chunky placeholder
  painters with hash-varied faces + shelf-packed ONE-canvas runtime
  atlas, 1024x1024), `src/scenes/boot.js` (manifest-driven real-art
  override -> atlas -> M0 gallery with fps readout), `index.html`,
  vendored Phaser. Real art lands by dropping `assets/art/<key>.png`
  + one line in `assets/art/manifest.js` - zero code changes.
  Verified headless: boots clean, 290/290 frames packed, 0 page
  errors, gallery pages render at 60fps. **Next: M1 feel harness**
  (Danny walks: 4-frame flip anim, joystick + WASD, camera lerp,
  endless D1 ground). Then M2 perf harness before any gameplay.
- **2026-07-21 — Project opened. Spec locked (this file).**
  Branch cut from Jftc7 @ `73783a5`. v1 target: M0-M5 vertical slice,
  then STOP and evaluate with Mark before Districts 2-5.

## Branch truth

| Branch | Role |
|---|---|
| `claude/portion-control-vslice` | **THIS project. All Portion Control work here.** |
| `claude/super-dude-danny-platformer-Jftc7` | The live trilogy (platformer + Element Lab). Do not develop Portion Control there. Its CLAUDE.md map points here. |

Everything lives self-contained in `games/portion-control/` (own
vendored Phaser, own save keys, zero imports from the other games) —
the exact isolate-then-fold-in path THE ELEMENT LAB took for v2.0.

---

## LOCKED DECISIONS (Mark, 2026-07-21 — change only if he says so)

### L1. Product shape
- Kid-friendly **Vampire Survivors-style roguelite** per COMPENDIUM.
- **v1 target = the vertical slice, M0–M5**: fully playable District 1
  (City Center), Big Frank boss, rescue of hero #2. Evaluate before M6+.
- **Action + rescue story only — NO scripture/lesson layer** (unlike
  the platformer). Kid-safe tone rules still apply: no gore, enemies
  POP back into normal harmless food.
- Distribution destination: TBD (candidate: third menu door in Super
  Dude Adventures as update 3.0, like the Lab was for 2.0). Build
  self-contained so any path stays open.

### L2. Engine & files
- **Phaser 3.80.1**, vendored copy in `vendor/` (copied from the
  Element Lab's — same version, separate file, so this folder stays
  portable on its own).
- Plain script tags, no bundler (house style). One system per file:
  `src/scenes/*`, `src/systems/*`, `src/entities/*`, `src/data/*`.
- **`src/config.js` holds every number** from COMPENDIUM §5–§8 and
  §13 as named constants. Tuning never means hunting through logic.
- localStorage prefix: **`portioncontrol.*`** (platformer owns
  `superDudeDanny.*`, Lab owns `dannylab.*` — never collide).

### L3. Render lock (the Vampire Survivors feel)
- **Logical HEIGHT locked at 270; width follows device aspect**
  (clamp 320-640) so phones get edge-to-edge widescreen with no
  letterbox (Mark, round 1: "full widescreen on an iPhone 17" - that
  lands at ~587x270). `Scale.FIT` + live re-fit on rotation.
- `pixelArt: true`, `roundPixels: true`, devicePixelRatio capped at 2.
- **All art drawn at native pixel size, camera zoom 1.** A 32px Danny
  on a 270px-tall view ≈ VS's on-screen character scale; the view
  shows ~15×8.4 tiles of world — swarm-density readability like VS.
- Camera follows player with **lerp 0.12**. Instant accel/stop, no
  inertia. Sprite flips on X only. Input→motion visible next frame.
- Endless plane world (no walls, no obstacles, no collision geometry)
  — tiles + props are pure decor, per COMPENDIUM §2.6.
- Knob: if playtest feels cramped, widen logical view (e.g. 540×304)
  — sprite art does NOT change, only the camera sees more.

### L4. Art direction lock
- **The 16-color palette in COMPENDIUM §2.2 is absolute.** Every
  asset, placeholder, FX tint, and UI color comes from those 16 hex
  values (constant file in M0). The four readability laws: player
  shots Cyan, enemy shots Pink, XP Lime, danger Ketchup/Cherry —
  never violated by anything, ever.
- **Animation law (§2.1)**: enemies 2-frame walk @ ~6fps, players
  4-frame walk, bosses 4-frame; hurt = white tint flash 80ms; death =
  shared pop puff + 1-frame normal-food still; projectiles 1 frame
  rotated in code. No idle/attack/death frames for anyone.
- Canvas sizes + `category_district_name_anim_frame.png` naming per
  §2.3. One texture atlas for everything (§3.5).
- Look: flat top-down, chunky simple shapes, thick Ink outline, big
  goofy-cute-slightly-menacing faces, squash-and-stretch wobble.
  Charm from faces + motion + FX, never frame count.
- **Placeholder-first pipeline (M0)**: every asset exists on day one
  as a code-drawn colored shape with a face, at final size and final
  file name. Real PixelLab art replaces files one by one with zero
  code changes. The game is never blocked on art.

### L5. Character #1 — DANNY (locked rev 2, Mark 2026-07-22; heroes 2–6 named later)
The star is **Super Dude Danny** himself, in the ARTDNA.md Konami
style ("Option B" = detailed shading, NOT chibi, normal human
proportions, 48px canvas). **Outfit locked by Mark:** long white lab
coat OPEN over a **black t-shirt and blue jeans**, **dark blue
backwards baseball cap**, **glasses** (not goggles), brown hair,
small energy pistol with glowing cyan tip, firing pose facing right.
Confident grin. (The earlier chibi spec below is HISTORICAL - kept
only for the fallback pixel maps in handart.js:)

- **Canvas 32×32**, body ~26px tall, chibi proportions ≈ 55% head /
  45% body. Thick Ink outline.
- **White lab coat** (`#f7f4ef` White) — his signature — over a
  **Grape** (`#45356e`) undershirt; **Steel** boots; **Cocoa** messy
  brown hair tuft.
- **Cyan goggles** (`#35d0ff`) — big round lenses with a Cloud glint,
  strapped up on his forehead (face stays readable). Palette §2.2
  literally reserves Cyan for "Resizer energy, Danny's goggles".
- Right hand: **the Resizer** — a small Steel/Grape ray-gun with a
  glowing Cyan energy bulb (his starting weapon in-fiction and
  in-game: Resizer Beam).
- Expression: goofy determined grin, Ink dot eyes — the scientist
  cheerfully cleaning up his own mess, sleeves rolled up.
- Anim: 4-frame walk (contact / down / pass / up), code 2px idle bob,
  X-flip for direction. Plus one 96px portrait (head + shoulders,
  same look, bigger grin).
- Stats per COMPENDIUM §6 row 1: 100 HP · 190 spd · Resizer Beam ·
  +10% XP gain.
- PixelLab prompt (subject + mandatory §2.4 style suffix):
  *"small chibi scientist hero, white lab coat over dark purple
  shirt, spiky brown hair, cyan goggles on forehead, holding a small
  ray-gun gadget with glowing cyan bulb, walking, flat top-down pixel
  art, chunky simple shapes, thick dark outline, 16-color limited
  palette, goofy cute slightly menacing cartoon face, kid-friendly,
  transparent background"*

Heroes 2–6: archetypes/stats/unlocks per COMPENDIUM §6 stand as-is
(Cook/Tech/Muscle/Scout/Medic); Mark supplies names + looks later.
Grep-friendly placeholder names stay until then.

### L6. Performance Bible = law
COMPENDIUM §3 in full: pool everything, no physics bodies on the
swarm, spatial hash 72px, hard caps (300 enemies mobile / 400 desktop,
400 player bullets, 240 enemy bullets, 600 gems w/ merge, 260 FX),
one atlas, dt-clamped movement, cull off-camera, cheap FX only, audio
pool ~8 voices, `damageBoss()` single path, timestamp i-frames.
Target: **≥55 fps at 300 enemies on a mid-range phone**, proven by
the M2 stress harness BEFORE gameplay is built. `fps · foes` readout
stays on through all of development.

---

## Milestone board

| M | What | Status |
|---|---|---|
| M0 | Palette consts + placeholder generator + atlas; boots 100% placeholder | **DONE** |
| M1 | Feel harness: Danny walk, joystick+WASD, camera, endless D1 ground | **DONE** |
| M2 | Perf harness: 300 pooled chasers + spatial hash + culling @ 55fps | **DONE** (headless; phone check at M5) |
| M3 | Combat core: Resizer Beam, pops, gems, HP, i-frames, results | **DONE** |
| M4 | Level-ups: XP curve, 3-card picks, +2 weapons +3 passives | **NEXT** |
| M5 | District 1 slice: full roster/timeline, Big Frank, Cook rescue | — |
| — | **EVALUATE WITH MARK** | — |
| M6–M9 | Meta shell → arsenal → districts 2–5 → polish | held |

## How to run / verify

- Static server from repo root (same as the trilogy):
  `python3 -m http.server 8000` → `localhost:8000/games/portion-control/`
  (index.html arrives with M0).
- Headless verification: playwright-core + the sandbox Chromium at
  `/opt/pw-browsers/chromium-1194/chrome-linux/chrome`. **Inherited
  trilogy lesson: deny WebGL via an init script** (override
  `getContext` to return null for webgl) so Phaser uses Canvas —
  headless SwiftShader runs ~15fps and Phaser's smoothed clock crawls
  ~¼ speed, which makes timers look broken when they aren't. FPS
  numbers from headless runs are NOT the perf verdict; the M2 bar is
  judged on real hardware (Mark's phone) + relative headless deltas.

## Open questions for Mark

1. Names + looks for heroes 2–6 (Cook/Tech/Muscle/Scout/Medic).
   Candidate: the Adventure City rescue team (Victoria, Nayah, Kevin,
   Carlos, Josh) — his call.
2. Distribution destination (3.0 door in Super Dude Adventures vs
   standalone app vs PWA-only).
3. Who drives final art — Claude via PixelLab (like the Lab's atoms)
   or Mark supplying sprites. Placeholders make this deferrable.
4. Is "Portion Control" the final title?

## End-of-session ritual (same as the trilogy)

1. Refresh WHERE WE ARE + the milestone board.
2. Log any knob changes / decisions in LOCKED DECISIONS.
3. Commit `Handover: <one line>` and push
   `git push -u origin claude/portion-control-vslice`.
