# Portion Control 3D: the decision record

Everything Mark has confirmed for Main Street 3D (v0.82.0 to v0.99.42), what
it replaced, and what we tried and dropped. Reviewed 2026-12-04 against
HANDOVER.md, docs/BUILD_PLAN_3D.md, docs/MAP_DESIGN.md and the code.

**How to use it.** Read this before changing anything listed here. A CURRENT
decision changes only when Mark says so; when he confirms something new, add
it to the right section (newest version last) and mark what it replaces.
Section 13 is what we learned the hard way; section 14 is what is still open.

The 2D era's "LOCKED DECISIONS" (HANDOVER.md, 2026-07-21) still govern the
classic 2D game. For 3D, two of them are superseded: L3 (the 270 px render)
by the HD pass, and L5 (Danny's navy cap and energy pistol) by the canon HD
Danny (H4).

---

## 1. Vision and scope

- **V0. THE CORE PHILOSOPHY: POKEBONK'S FORMULA, OUR OWN GAME.** The rule every other decision is read by.
  > "Pokebonk is basically the perfect game. I love exactly what it does and what it's trying to do, and I need
  > you to try to execute that with our own game ... The same kind of formula. We're not copying, but more like an
  > homage. We're being inspired ... using it to perfect our game. I don't want it to feel like it's a Pokemon
  > clone, but I do want it to learn from the architecture and the concepts, the mechanics, the things that are
  > not copyrightable." (Mark, 2026-12-23)
  - **We take:** its architecture, concepts, mechanics, pacing, numbers and how it makes things feel. It is the default answer to
    every design question; going another way needs a reason.
  - **We never take:** code, art, sounds, music, fonts, names, text or creatures.
  - **It must not feel like a Pokémon clone.** Each idea is rebuilt from OUR world. Already done this way: element types became
    FLAVORS, move fusion became THE BLENDER, ultimates became the BIG MOVES, their Lab became DANNY'S LAB, zones became a day in
    Adventure City. Still to translate: catching allies has NO version here (F60), a character evolving becomes a SUIT UPGRADE.
  - Mark's own calls win over PokéBonk's way. Kid-safe wins over both (no prize wheels, no streak pressure, no real money).
- **V1. A homage to Megabonk, not a copy** (the first north star, 2026-12-01; V0 leads now, and PokéBonk is itself built on
  Megabonk's formula, so nothing here is undone). Its feel, pacing and kinds of
  systems; our own world, heroes, names, art, maps and music. No Megabonk
  assets, names, levels or decompiled code. ("I wanted it to feel like an
  homage to Megabonk.") Every phase is judged against this.
- **V2. The game IS Main Street 3D; the story is set aside** (v0.99.17: "Let the
  game just be the Main Street game."). `index.html` redirects to
  `play3d.html`; `?classic=1` keeps the old 2D title. Nothing 2D was deleted.
- **V3. One rules layer, two renderers.** 3D shares `src/snack/` (tuning,
  enemy numbers, collision) with the 2D game. Main Street has its own map
  builder (W2).
- **V4. Five stages, all built for 3D**: Main Street, Adventure Park, Sweet
  Suburbs, Super Dude Labs, The Underground, each with its own snacks, boss
  and music (v0.99.3 to v0.99.8).
- **V5. The plan** is `docs/BUILD_PLAN_3D.md`. The movement pass was pulled
  forward (it changes how everything else feels).
- **Deferred:** per-stage weather events (v0.99.33, "skip weather events for
  now").

## 2. Look

- **A1. The Megabonk mix** (v0.82.1, restated v0.84.1): the HEROES are 2D pixel
  art; snacks, bosses, pickups, shots and props are low-poly models built in
  code; ground, walls and roofs are pixel textures. ("the only 2D thing would
  be the main character")
- **A2. Pixel grain on every model** (v0.99.32): box-projected UVs at 16
  texels a unit, tiny and dark parts stay flat. `?grain=0` to compare.
- **A3. Daytime** (v0.91.0: "I want it to be daylight"). Sky `#9fdcff`; a stage
  may set its own sky. Main Street v2 paints in daylight directly.
- **A4. Textures: a little, not a lot** (v0.96.0, softened in v0.96.1: closer
  colours, finer grain, fewer paving slabs, mottled trees).
- **A5. See-through buildings**: a building between camera and hero fades to
  fully transparent (v0.82.2: "make it completely transparent").
- **A6. HD 1080 by default** (v0.99.9); MEDIUM 720 and RETRO 540 in SETTINGS.
- **A7. Weapon style** (v0.99.1, BUILD_PLAN 2d): chunky shots with a glowing
  core and trail, every impact pops, area weapons show their area, evolutions
  are bigger and recoloured.
- **A8. Flat props** (v0.99.40: "flatten what we can flatten ... I don't want a
  flat picture for the moving stuff"): props that are round and never move
  (tree, pine, bush, coil, reactor, tank, crystal, stalag, shroom) are one
  upright picture facing the camera. Snacks and anything that moves stay
  real 3D. Buildings stay as they are (already cheap). `?flat=0` to compare.

## 3. Heroes

- **H1. Three heroes in the picker: DANNY, KEVIN, CARLOS** (v0.99.16: "Let's
  only stick to Danny, Kevin, and Carlos right now."). Victoria, Josh and
  Nayah are `hidden: true`; their kits stay in the code.
- **H2. Heroes are 8-direction HD pixel sprites** from Mark's concepts. The
  method (v0.99.10 to v0.99.13): Mark picks a front view from candidates, then
  a Pro Flash turn, then the walk. He approves before any batch.
- **H3. Danny is ALWAYS the HD sprite** (v0.99.18: "use this new Super Dude
  Danny artwork, not the old stuff, not the 3D model"), select portrait
  included. The rigged 3D model loads only with `?hero3d=1`.
- **H4. Canon Danny** (v0.99.14): red backwards cap, spiky brown hair, black
  rectangular glasses, stubble, white lab coat, black atom tee, red and blue
  pens, cuffed blue jeans, black and white high-tops, NO ray gun.
- **H5. Kevin and Carlos follow Mark's concepts** (v0.99.12, v0.99.13). Kevin:
  wavy hair, winged-star tee, olive harness, cargo pants. Carlos: denim jacket
  over a yellow hoodie, camera, telescope, bedroll. HD portraits on a glowing
  panel in each hero's colour (v0.99.31).
- **H6. Size**: fitted to the old 3D Danny's body height (v0.99.15), then 10%
  bigger (v0.99.19).
- **H7. Animation sets**: walk, run, jump and slide for all three (v0.99.19,
  v0.99.20). Cycles follow ground speed so feet do not skate (v0.99.23); run at
  70% of that rate (v0.99.26), walk at 75% (v0.99.28).
- **H8. No shadow under the hero**; everything else keeps its shadow (v0.99.27).
- **H9. A hero's signature weapon never shows in another hero's cards** (v0.93.0).

## 4. World and maps

- **W1. `docs/MAP_DESIGN.md` is law for every 3D map** (v0.99.37: "form a
  structural, architectural, and design language ... rules to help us create
  logical, consistent maps"). Rules S, O, E, P, B, X and the ship checklist.
  The short version: districts with one identity each, one spine, open space
  first, every height explained by a thing, every prop has a host, loot after
  props, designed edges.
- **W2. Main Street v2** (`src3d/mainstreet3d.js`, v0.99.37), Mark's calls:
  construction down to 2 of 9 districts; three city districts that blend into
  a central Market Square; ONE town fountain; half the park a skate park; half
  the trees; less clutter; a real hill as the one natural height. Same layout
  every run, detail re-dealt every run.
- **W3. Ramps carry you only from their foot** (v0.99.37: "the construction
  ramps work weird"). From the side a ramp is a wall or a roof.
- **W4. The edge is a holographic QUARANTINE FIELD** with kid-friendly text
  (v0.99.37), not skyscraper walls. **Beyond it: nothing, only fog** (v0.99.38:
  "just nothing, like faded, fogged, so we don't have to waste resources").
- **W5. Shrines**: charge shrines (stand in the zone, pick 1 of 3 boosts) and
  challenge shrines (summon a marked horde, clear it for a chest), v0.88.0.
  On Main Street they sit at fixed open spots.
- **W6. Solid collision fitted to every prop** (v0.99.9: "solid mesh, solid
  collision"); trees collide at the trunk. `tools/collision_audit.js` checks it.
- **W7. Minimap and full MAP** (v0.94.0) with Megabonk-style icon colours.
- **W8. Rooftops are floors**; jump pads reach them; snacks cannot (v0.87.0).
- **W9. Every stage is rebuilt to MAP_DESIGN** (2026-12-04, Mark: "Do it",
  on the open question below). A shared MAP KIT turns each stage's recipe
  into a map; the noise terraces, cliffs and solid border walls go, the
  quarantine field and fog come in. ADVENTURE PARK first (v0.99.43): woods
  with ruins, rolling hills, an orchard, the big pond, the fountain circle,
  a playground with a giant slide, a picnic meadow, the great lawn (the
  arena) and a rock garden with standing stones. SWEET SUBURBS next
  (v0.99.44): Sugar Street's bakeries and the giant cupcake, Candy Lane and
  its plaza, the town green's ring road, backyards, cul-de-sacs, Sprinkle
  Park, the school field (the arena) and the frosting flood. SUPER DUDE LABS
  (v0.99.45): a campus on service roads, the reactor on a ramped deck, the
  goo works, the tank farm, the warehouses, the grow labs, the loading yard
  (the arena) and the cooling towers. THE UNDERGROUND (v0.99.46): the
  junction chamber, slime canals with crossings and the great outflow, the
  old subway station, crystal caves, the mushroom grove, the pipe works, the
  drip grotto, the great cavern (the arena) and the lost depot. All five
  stages now follow MAP_DESIGN; the old builders are deleted.

## 5. Camera and controls

- **C1. Adjustable camera** (v0.88.1: "I'd prefer if the camera was adjustable
  and not just at one fixed position"): drag, pinch or wheel, presets, AUTO-TURN
  and RESET CAMERA. Saved as `pc3d.cam`.
- **C2. CLOSE is the default** (v0.99.19: "the close camera is probably the best
  default"): distance 5.05, pitch 0.45. Presets are 10% closer than at first
  (v0.99.15).
- **C3. Wide FOV**: 1.45 in portrait, 1.15 in landscape (v0.85.0).
- **C4. Touch**: left-thumb stick plus HOP, SLIDE and CAM buttons (v0.99.25).
- **C5. The stick can never stay stuck** (v0.99.42: "I go into a chest or level
  up, and all of a sudden the joystick is stuck"): it lets go when play stops,
  a thumb still down re-anchors where it is, lifts are caught on the window,
  and a watchdog clears it when no finger is on the glass.

## 6. Movement

- **M1. Sprint, slide, double jump, knockback, rooftops, jump pads** (v0.87.0).
- **M2. A hop clears snacks and stomp rings**; flyers are the exception.
- **M3. 15% slower in 3D**: `MOVE_MULT` 0.85 (v0.98.1: "my movement is too fast").
- **M4. The winded latch**: at 0 stamina, no sprint until 40% is back (v0.99.22,
  fixed the walk/run stutter).
- **M5. Hops carry you over low props** (v0.99.24: "jumping and running
  sometimes stops the running movement mid air").

## 7. Runs, progression and balance

All knobs live in `src/snack/tuning.js` (`ARCADE3D`, `STAGE3D`, `LOOT3D`,
`PORTAL3D`, `TIERS3D`, `ITEMS3D`) with their reference values beside them.

- **B1. 7-minute stages** (v0.84.2: "more like 7 minutes"): `RUN_SEC` 420, the
  15:00 schedule on a 2.1x clock. Snack Attack 2D keeps 15:00.
- **B2. Level up at Megabonk's pace**: `XP_MULT` 0.4 (v0.99.42: "I level up
  way too fast ... half as fast"). Levels 6 / 15 / 27 / 44 at 1 / 3 / 5 / 7
  minutes. The curve itself is Vampire Survivors'.
- **B3. A gentle start** (v0.98.1: "enemy spawn too fast right off the
  beginning"): the crowd starts at 30% and ramps over 150 s.
- **B4. Evolutions from chests**: a max weapon plus its partner passive
  (v0.84.2).
- **B5. All 23 weapons and 23 evolutions** in 3D (v0.99.1), 21 stacking ITEMS
  from chests with rarities and luck (v0.99.2), crits.
- **B6. Loot**: chests cost gold (12, +8 each), pots smash for coins and
  pickups, kills drop coins 10% of the time, level-up cards have rarity
  (v0.89.0).
- **B7. Difficulty tiers**: a tier is 1, 2 or 3 stages in a row; win one to
  open the next (v0.92.0, v0.98.0).
- **B8. The stage script** (v0.98.0): two minibosses, two swarm events, the
  boss PORTAL you choose to enter, or the exponential FINAL SWARM if you wait.
  Later stages are tougher.
- **B9. Enemy roles** (v0.99.5): darters, flyers, shooters, splitters,
  rollers, armoured, added over each stage.

## 8. Bosses

- **E1. Every boss has four telegraphed moves of its own** (v0.99.36,
  `PC3.BOSS_MOVES`): red lanes and circles, glow, a toast, a growl.
  FRANK hop / charge / spray / summon; BROC roots / spiral / charge / summon;
  CAKE triple / barrage / spiral / summon; VENDING fan / bounce / spiral /
  summon; GLOOP flop / goorain / spiral / summon.
- **E2. Big Frank is strong on purpose, but every hit has a tell** (v0.86.0:
  "way too strong, but I guess that's the point"). Charging into a wall
  leaves him dizzy and open.
- **E3. Snacks rise out of the ground; elites and bosses wear a gold crown**
  (v0.85.0).

## 9. Sound and music

- **U1. A live rock/synth score** with per-stage and boss themes, intensity
  that follows the fight, and slower, muffled music under 30% health (v0.99.0).
  CLASSIC TRACKS remain in SETTINGS.
- **U2. All new sound effects** (v0.99.33: "a little more cool, a little less
  basic"): 64 layered sounds with pitch jitter, pan, reverb and a limiter
  (`src3d/sfx3d.js`). 3D only.
  **Replaced by F33 (v0.99.74):** Mark asked for sounds "similar to the pokebonk
  but our own": the layered, reverbed style gave way to small, dry chip sounds.

## 10. Menus and flow

- **F1. The front end**: main menu over the live city, hero select, stage
  select with tiers, per-stage records, PLAY AGAIN (v0.92.0, v0.99.3).
- **F2. The DROP-IN intro** (v0.99.34: "when a round starts, just like in
  Megabonk the player teleports onto the map"; v0.99.35: "a little more
  pizazz"): cinema bars, camera spin, the stage name slams in, a meteor drop,
  slow-motion impact, the hero card, GO! About 3.4 s, any key or tap skips.
  It is a stage intro, not a story cutscene.
- **F3. Megabonk-style rewards**: the game pauses for the chest roulette; a
  big level-up panel; damage numbers; a death cinematic (v0.85.0).
- **F4. A SHOP in the 3D menu** (v0.99.30): the Snack PowerUps, same save and
  prices, minus reroll, skip and banish (not in 3D yet).

- **F5. The menus are a MAD SCIENTIST CONSOLE in pixel art** (v0.99.47: "pixelify
  and video game design, the menus and intro ... little borders and designs ...
  like a mad scientist science console, since this is all about Super Dude
  Danny"). Riveted metal panels, blinking LEDs, hazard stripes, glowing
  scanline screens, console-key buttons, pixel lettering for every title.
- **F6. The game is called PORTION CONTROL, prominently** (v0.99.47: "the game
  should be more prominently called portion control"). The logo leads the
  main menu, the boot screen and the loading card; the page title is
  "Portion Control".
- **F7. Menu sounds** (v0.99.47): hover, press, back, open, toggle, buy and
  refuse each have their own console sound.
- **F8. The chest opens like a slot machine** (v0.99.47: "the item roll floats
  from inside the chest and then it starts rolling in midair and then finally
  you see the item that's chosen. Big effects, big lights, super dopamine
  rush"): charge, the lid flies off, a coin fountain, the item rises and rolls,
  then lands with a flash, rays and confetti in its rarity colour.

- **F9. Powers are simply worded** (v0.99.48: "powers should be simply
  worded"). One short line saying what it does, in everyday words, the
  number last ("Hits 10% harder each level", "Throws a cutter that comes
  back", "2 whisks!"). No jargon: rank, DMG, LV, crit, pierce, foes, area.
- **F10. No light beams over chests** (v0.99.48: "beams of light on chests are
  at weird angles", then "get rid of the beams of light over chests all
  together honestly"). Shrines and the portal keep theirs (they show where to
  go from afar), now upright beams rooted on their spot that lean with the
  perspective like everything else.

- **F11 (LIFTED 2026-12-23, see F48). The Underground is on pause** (playtest 2026-12-04: "the
  underground needs to be put on pause for now, 'cause I don't know what the
  map concept is"). It stays in the code; it leaves the picker until it has a
  concept.
- **F12. A jungle island map is wanted** (same playtest): base camp, temple
  ruins, jungle, a volcano, verticality, the sea as the edge. Not built yet.
- **F13. Snacks are characters, not shapes on legs** (playtest, built
  v0.99.51): faces with personality (V brows, a grin), real knees and elbows,
  and the new kinds Mark named: gingerbread men, potato men, a big gummy
  worm, jelly beans in colours with a J, pizza slices that float like mages.
  The gummy bears stay as they are.
- **F14. Snacks rank up over a stage** (playtest ask, Mark said "Go",
  v0.99.53): ARMED snacks grow arms and carry kitchen weapons (fork, wooden
  spoon, spatula, rolling pin: kid-safe), SPICY snacks are red hot with a
  flame. Each rank is announced with a banner.
- **F15. The entry screen is DANNY'S LAB, built up by your upgrades** (Mark,
  v0.99.54): every SHOP upgrade is a machine in the lab (a blueprint until you
  buy it, bigger with every level), with a build moment when it appears.
- **F16. The lab is a place you walk into** (Mark, v0.99.55: "another button
  on the main menu that's a real place ... you click on ... you build it"):
  a LAB button; tap a machine to build or upgrade it there. The SHOP list
  stays for quick buying.
- **F17. Bosses have live faces and act out their moves; Big Frank is a hot
  dog wrestler** (the playtest, built v0.99.56 when Mark said "continue
  building whatever the next phase is").
- **F18. Boss attacks: obvious, punishing, powerful, avoidable** (Mark,
  v0.99.57). One danger language: zones whose fill grows in and flash before
  landing; RED = get out, GOLD = hop it. Big hits (about a third of a fresh
  hero's health) throw you with a hit-stop. Each boss has its own signature
  moves, colours and sounds.
- **F19. Every hero has an ability; the microwave is a heat-and-pop weapon**
  (Mark: "Do it", v0.99.58): Danny SHRINK RAY, Kevin CAPTAIN'S RALLY, Carlos
  ORBITING MOON; the comet beam fires every 4.5 s (was 10); weapon numbers
  set by a DPS audit.
- **F20. 5 weapon slots + 5 passive slots in Main Street 3D** (Mark: "Yes 5
  and 5", v0.99.59). The 2D Snack Attack keeps 6 + 6.
- **F21. THE JUNGLE ISLAND is stage 2** (Mark, 2026-12-11, approving the concept
  sketch: "I like your choices ... Yes to all your questions"): a CHOCOLATE
  island (Aztec ruins + cacao: cacao jungle, a hot-fudge volcano, a chocolate
  temple), the volcano in a corner (NW), districts: volcano, waterfall cliffs,
  lost temple / treetop village, idol plaza, sea cliffs + cove / base camp
  (start), shipwreck beach, cenote ruins; the sea is the edge (no barrier);
  verticality with reasons. DOUBLE THE SIZE of Main Street ("each section double
  the size"). King: a TEMPLE GUARDIAN (a stone idol that wakes, on the pyramid).
  Story: the crew came for the treasures, several GEMS and a CROSS, hidden in
  small chests you stand by to unlock; finding them gives a special power for the
  boss. Build order (Mark): the map first.
  Built v0.99.60: stage 2 in the picker, after MAIN STREET; "double the size"
  taken as each district twice as wide AND long (the land is about 3x Main
  Street's). Engine rules it brought: floating decks (walk under, stand on from
  above), rooted things sunk on slopes, the sea as the edge (the surf pushes
  you back), wading + hot fudge.
- **F22. The jungle is a RAINFOREST, not a forest** (Mark, 2026-12-11, after
  playing v0.99.60: "the trees seem more foresty than jungle, and I was
  expecting a more lush canopy and higher trees, but also the trees didn't
  load"). v0.99.61: dense layered jungle (giants 8+ high, jungle trees, cacao,
  bananas, ferns) with glades for the fights; flat dark umbrella crowns with
  leaf blades and vines; trees drawn out to the fog; tall trees go see-through
  in front of the hero.
  v0.99.62 (Mark: "make variants of the trees ... different size vines ...
  dug into the ground ... the boundary box is pretty tight to their shape ... a
  few pixels smaller ... so that it's got a little give ... more variance"):
  4 giants (classic, tall + vine curtain, strangler fig, flowering), 4 jungle
  trees (classic, leaner, forked, short + blossom), 3 palms, 2 bananas, 2
  cacao, a tint + width per tree; pictures grounded exactly; solids 4 px
  inside the trunk.
- **F23. Playtest fixes** (Mark, 2026-12-12, v0.99.63): the Toaster Zap
  "chains, and then it chains to the next one ... a little bit slower" with a
  better electricity effect; WATER animates in layers, you sink in and slow
  down ("at least the first two maps": Main Street's park pond + the jungle's
  river, sea and cenote; every 'water' pond on every map follows); the jump
  animation also shows on a jump in place; ONLY TREES block you (bushes and
  plants are walk-through); the PYRAMID is hard stone blocks with real steps.
  Leaves: "we'll work on the leaves later".
- **F24. Pixel mechs** (Mark, 2026-12-12): from a TikTok of pixel-painted robots
  (another artist's work: we build the TECHNIQUE + our own designs, not one-for-one
  copies). The system (shapes on shapes + the layered pixel painter) is in mech3d.js.
  v2 notes from Mark: angular, varied shapes per part (head, big square shoulders, arms,
  legs), less clipping, logical joints + walking. "That's cool. Let's put him in the
  game" -> HOTPLATE is a miniboss; "apply that to a few different enemies" -> the Labs'
  soda can, chip bag and microwave are painted the same way.
- **F25. PokéBonk is the master template** (Mark, 2026-12-14: "I want you to know it and use it
  as a master template. I don't want to copy a single thing verbatim ... replicate not their game,
  but the feel and the style ... it's for free use"). We study its shipped code for methods,
  mechanics and numbers and build our own versions; nothing of theirs (code, shaders, art, sounds,
  fonts, names) goes into the repo. The plan is `docs/PB_MASTER_TEMPLATE.md`.
- **F26. Step 0, the safety ship** (Mark, 2026-12-15: "lets mark our last process before we
  brought in pokebonk ... After that, lets move forward on Step 0"). Restore point cd6e59a
  (docs/RESTORE_POINTS.md). Bosses and minibosses are sized to YOUR damage (FAIR3D), with a
  damage-rate cap and a TIRED OUT rule, as PokéBonk does; choice windows lock input briefly;
  held keys never pick; boss hits follow the tier; the King's arena has no snack spawns.
- **F27. The Step 1 homage calls** (Mark, 2026-12-15, answering the four Step 1 questions:
  "Yes / Yes / No 2D with pixel lab / Yes"):
  1. **Runs become ZONES:** each stage is 3 zones of about 3 minutes, each a re-seeded version of
     the stage's map, then the King (Jungle Island first). Revisits B1 / B7 / B8.
  2. **One pixel density of 32 texels per unit** for ground, walls, props and snack sprites (the
     HD heroes stay the exception), plus a painted sky dome and horizon ring. Revisits A2 (grain
     16) and W4 / P4 (only fog beyond the edge).
  3. **SNACKS BECOME 2D PIXEL SPRITES made with PixelLab**, 8 directions with walk / attack / hurt,
     drawn as billboards in the 3D world like PokéBonk's crowd (one draw per kind). Reverses the
     v0.84.1 call that made the snacks low-poly 3D models; bosses and the mech stay 3D for now.
     Approval gate first: Mark picks each snack's look before the animations are made.
  4. **Reroll / skip / banish come back** to the 3D level-up (2 / 2 / 1 a run, more from the Lab).
     Closes 14.5 / revisits F4.
- **F28. The map, PokéBonk's way** (Mark, 2026-12-15: "can we do the map?", then "The world
  itself"). Jungle Island gets stepped TERRACES with real cliffs, ramps along the paths and a
  reachability fill (revisits E1 "every height is a thing" for that stage: the designed things stay,
  terraces join them). Other stages can opt in with RC.TERRACE.

- **F29. An island ends in open sea** (Mark, 2026-12-17: "the skybox outside of Jungle Island ...
  a distant green tree line ... we don't need that ... just sky and horizon and water, and ... a
  hard invisible wall in the ocean"): a sea stage's horizon is water to the skyline, no land; the
  edge is an invisible wall out in the shallows (no push, no message). Land stages keep the hills.

- **F30. The first itch build is the Jungle Island Edition** (Mark, 2026-12-21: "Removing all the
  maps except for the jungle and all the players except for Super Dude Danny, and put it on
  itch"): only Jungle Island and only Danny, by an edition switch (`src3d/edition3d.js`), never by
  deleting the rest from the game.

- **F31. Balance the PokéBonk way** (Mark, 2026-12-21: "Lets balance to make it harder", then
  "Analyze the balancing done in pokebonk and apply similar logic"): the threat grows on time curves
  (HP, damage, a crowd that grows with the square of time, elites by the minute, chunky early
  snacks, weighted snacks past the live cap), tiers are its ratios. The first minute stays gentle
  (v0.98.1); the pressure comes in the middle and late game. Knobs: tuning.js DIRECTOR3D.

- **F32. Sound by PokéBonk's loudness rules** (Mark, 2026-12-21: "apply loudness rules and make sure
  we have the same amount of sound effects where applicable"; not their sounds, which he scrapped):
  one loudness ladder (danger > hits > rewards > chatter; the more often, the quieter; your weapons
  over the snacks' shots), cooldowns, thinning, a voice cap, music dips for big moments, and a sound
  for every event of ours that has one in PokéBonk.

- **F33. Our sounds in PokéBonk's character, our own recipes** (Mark, 2026-12-21: "make sure our sound
  effects are similar to the pokebonk but our own"): small (1-3 parts), short (~0.2 s), plain waves and
  noise with slides, arpeggios for happy moments, dry; our own notes, jingles and motifs. Replaces U2's
  layered style.

- **F34. The boss rulebook** (Mark, 2026-12-22: "Do it. Make it happen."): every boss closes the gap if
  you keep away, shoves you off if you hug it, and grows impatient; a King changes at 66% and 33% (a
  staged, untouchable moment, then harder; the final phase rains stones); no single boss hit takes over
  35% of your health. The Temple Guardian has its own pillars, idol beam and rolling boulder.

- **F35. A PokéBonk-style UI, our own colours and art** (Mark, 2026-12-22: "I wouldn't mind if our UI
  very closely matched Pokebonk ... we still want to go with our own look, but in terms of like icon
  size and font and look"): heavy ROUNDED type (M PLUS Rounded 1c for titles and numbers, Nunito for
  text: the same open-licence families PokéBonk uses, our own copies in assets/fonts), white paper cards
  with violet-tinted ink, pill keys on a hard darker edge, diagonal stripes on coloured fills, skewed
  striped ribbons for titles and banners, the HUD by corners at PokéBonk's sizes (portrait medal + XP
  ring, name plate, stage plate + pill timer, a round minimap, weapon squares over item tiles), and
  level-up cards with a rarity band. Our name, logo beakers, palette and pixel icons stay ours. The pixel
  console look of v0.99.47 is replaced on screens; the pixel font stays for signs inside the world.
  AMENDED v0.99.77 (Mark, 2026-12-22: "Return the intro screen back to normal, the way we had it
  before, but everything else is good"): the TITLE / MAIN MENU keeps the v0.99.47 console (the pixel
  PORTION CONTROL logo, the riveted panel with LEDs + hazard bars, console keys, the green readout,
  scanlines, the boot title). Every other screen keeps the PokéBonk-style look.
  AMENDED v0.99.78 (Mark, 2026-12-22: "return the coloring to the same lab color instead of white. The
  white is kind of jarring"): NO WHITE SURFACES. PokéBonk's font, sizes, shapes and layout, in the LAB's
  colours: navy steel panels, keys, plates, slots and cards, near-black edges, light words, cyan + gold
  accents, a gold main key. The orange ribbons (level-up, banners, stage intro) stay.

- **F36. The upright-phone HUD is minimal** (Mark, 2026-12-23: "the in-game UI gets too cluttered on
  Portrait Mobile"): one slim top row (health, timer, zone dots, gold, a small minimap), pause under the
  map, filled slots only, one notice at a time. The stage name, tier, KO count, items and the camera key
  moved to the pause screen's run sheet. On every screen: one big announcement at a time.

- **F37. PokéBonk's power-up rules with our own weapons** (Mark, 2026-12-23: "copy the same kind of like
  progression and their abilities, like the average archetypes ... similar abilities, similar build-up"):
  every weapon has an archetype and levels by ROLLED stats sized by rarity, cards say exact numbers,
  evolutions keep your build and grow 5 stars, 19 passives in families, a smooth XP curve, streaks. Six new
  weapons fill the missing archetypes; the resting heroes' weapons are open to everyone. Table: docs/POWERS.md.

- **F38. BIG MOVES** (Mark, 2026-12-23: "let's work on ultimate moves. Building them up and stuff. I think
  that'd be great"): one a hero (GIANT DANNY, RESCUE SQUADRON, SUPER MOON), charged by time and by the
  snacks you stop; past full it saves up to a SUPER version; it grows at levels 10 and 20. R / its own round
  key (camera tilt moved to T / G). The method is PokéBonk's ultimate, the moves are ours.

- **F39. FLAVORS + COMBOS** (Mark, 2026-12-22: "keep going. Wherever we're at", phase 5): every weapon has one of
  five flavors (SIZZLY, STICKY, FROSTY, FIZZY, CRUNCHY); the right second flavor on a snack sets off one of six
  named combos, collected in a combo book. The method is PokéBonk's statuses + reactions, the flavors are ours.
  The burning one is SIZZLY, not spicy: SPICY is the red-hot snack rank.

- **F40. WEAPON FUSION, THE BLENDER** (Mark, 2026-12-22: "really work on phase 5, the fusing of the weapons ... make
  sure that they make sense the same way they do in" PokéBonk): any two weapons at level 6 (or evolved) fuse into one at
  a machine once a zone; recipe, else flavor mix, else same-flavor giant; both parents show, set-up then pay-off;
  the slot is free again and every roll is kept. Ours alone: no random "glitch" (all pairs are a food), the
  machine comes to you, level 6 instead of 8. Evolutions stay (this closes the "later" of B4 / decision 11).

- **F41. PHASE 6: MAIN STREET BROUGHT UP** (Mark, 2026-12-22: "Let's move on to phase 6, start with Main Street"):
  the island's look WITHOUT its random terraces (he turned those down here: "no reason why it's raised"). Every new
  height is a thing: THE DIG (a foundation pit) and TERRACE HILL (a walled garden). BIG FRANK's lot is his wrestling
  ring. A painted CITY SKYLINE on the horizon (a picture, nothing built out there: W4 holds). The five street
  snacks as pixel sprites wait for Mark's pick (F27 approval gate).

- **F42. THE STREET SNACKS' LOOKS** (Mark, 2026-12-23: "Go with yours"): fry B, popcorn A, hotdog A, toast A, pretzel A.
- **F43. ADVENTURE PARK is an adventure park** (same message: "then move on to Adventure Park"): one big attraction in every
  district (coaster + lookout hill, big wheel, treetop course, windmill + fruit trees, balloon, stone terraces), the
  BROCCOLISK's lawn is his veggie patch. Every height is still a thing; no random terraces.

- **F44. SWEET SUBURBS is the neighborhood the flood hit** (Mark, 2026-12-23: "Go for it", after v0.99.85): a landmark per
  district, each with a reason (the tipped MIXING BOWL is where the frosting came from; FROSTING HILL is a layer cake), the
  COLOSSUS's arena is a birthday party. Danger zones must read on an arena's floor: pink was tried and dropped for soft blue.

- **F45. THE SUBURB SNACKS' LOOKS** (Mark, 2026-12-23: "Do it", to "go with yours"): gingerbread man B, donut A, cupcake A, gummy
  worm A, golem B. The worm is a head + a striped body that slithers (F-era call "one big one" kept), never arms and legs.
- **F46. SUPER DUDE LABS is the campus of the NOURISH-RAY** (same message): the machine that buried the city stands on the
  reactor deck; the arena is a pinball table (deep blue, so danger zones read). THE LABS' SNACKS: F24 painted the soda can, chip
  bag and microwave as pixel mechs (12-12), F27 (12-15) made snacks 2D: 2D looks A / B were drawn for all five, and Mark is shown
  today's painted ones too, so he chooses.

- **F47. THE LABS SNACKS' LOOKS** (Mark, 2026-12-23: "Do it", to "go with yours"): snack bag A, soda can B, chip bag A, microwave B,
  burger A. The three painted mech versions (F24) leave the crowd; HOTPLATE stays a mech.
- **F48. THE UNDERGROUND HAS A CONCEPT: THE KINGDOM OF LEFTOVERS** (same message, to "then The Underground, the last stage to get its
  makeover"; it answers F11's "I don't know what the map concept is"): everything the city throws away lands down here, and the
  leftovers built a kingdom out of it. So: a real cave overhead (never a sky), light only through street grates, everything made
  of rubbish. The concept is OURS, waiting for Mark's yes.

- **F49. DRIP IS OUT, THE GNAWED DRUMSTICK IS IN** (Mark, 2026-12-23: "Drip is not a good enemy"; "I think the gnawed drumstick is
  the move"). It takes Drip's place (THE UNDERGROUND's small, quick one) under the same key `drip`.
- **F50. THE UNDERGROUND'S OTHER SNACKS** (Mark, same day: "Ditch the fish bones, and use the rest of your ideas"): slime blob A, rotten
  egg A, moldy sandwich A, garbage heap B, and also the STINKY CHEESE (its shooter, key `stinky`) and the APPLE CORE (its dashing
  pack, key `core`). The gummy bears stay on every other stage (F13).
- **F51. LOOK AT EVERY DRAWING FOR ANYTHING SUGGESTIVE** (Mark on the fish bones: "kind of odd with the tail. It looks a little
  suggestive"). It is a kids' game: no tail, stub or drip hanging between the legs; check the front AND the back view before showing
  him a look. The fish bones drawing was deleted.

- **F52. THE BIG GRIN BANANA** (Mark, 2026-12-23: "Go with the big grin banana"): look B of `banana3`, a plain round bottom. It
  replaces the old banana (F51) in JUNGLE ISLAND and ADVENTURE PARK, so the itch zip is rebuilt too.
- **F53. PHASE 7 HAS STARTED, part 1: GOALS, TODAY'S JOBS, MEDALS** (same message: "then start phase 7"). Built from the biggest gaps in
  docs/pb_compare/07_meta.md (META-6, META-8). Our choices, open to his say: gold only as the prize (nothing that was free got
  locked); NO STREAKS and nothing ever lost for missing a day; no prize wheels, no season pass, nothing to buy with real money.
  Later parts: growing your heroes, dares, events, new modes (no helpers, F60). Ask him first: goals that UNLOCK weapons or stages, and bringing
  Victoria, Josh and Nayah back as things to earn (section 14.4).

- **F54. SUPER DUDE MARK, THE FOURTH HERO** (Mark, 2026-12-23: "For now, the 3 heroes are good. I'd actually want you to build another
  hero ... he's another mad scientist, but he's brown skinned. He's got a side part, nice looking haircut, a little wild ... just a
  simple mustache. He's a little smaller, a little shorter than Super Dude Danny ... not opposite, but he's the complementary ... the
  other side of the coin"). So Victoria, Josh and Nayah stay hidden. He started as a placeholder; F55 is his real look. The kit is our proposal, each part the flip side of Danny's:

  | | Danny | Mark |
  | --- | --- | --- |
  | Ray | shrinks snacks | GROW RAY: grows them until they pop |
  | Trait | tiny snacks get hurt more | CHAIN REACTION: a beaten grown snack goes off and gets others ready |
  | Levels | hits harder | fires faster |
  | Big move | one giant Danny | a crowd of MINI MARKS |
  | Colours | cyan | orange and gold (his lightning bolt) |

- **F55. SUPER DUDE MARK'S REAL LOOK** (Mark sent the picture, 2026-12-23: "Here's a better image of Super Dude Mark ... Make his options
  or his assets with Pixel Labs, just like with Super Dude Danny. Give them all the same kind of animations"). CANON: big wavy
  swept-back black hair, thick brows, black rectangular glasses, thin mustache, open white lab coat with red + blue pens, black
  t-shirt with a gold LIGHTNING BOLT, blue jeans with rolled cuffs, black and white sneakers. The picture is
  `tools/art/pl3d/concepts/mark_concept_sheet.png`; front option B of three was used (our pick, shown to him).
- **F56. SUPER DUDE MARK, THE HAIR, THE FACE AND THE HEIGHT** (Mark, 2026-12-23: "make SuperDude mark the same height as SuperDude Danny
  ... he looks a little Indian when he should look Hispanic. Can we make his hair part too? So he's got like a fade on the side, but on
  top it's ... a messy comb over with a part"). It replaces F55's hair and face and F54's "a little shorter"; the outfit, glasses and
  bolt of his picture stay. CANON HEAD: Hispanic, light brown skin, faded sides and back, a visible part line, a messy comb over,
  black glasses, a neat mustache with light stubble. Six fronts were drawn (`concepts/mark_fronts/`); option 2 was used (our pick, shown to him).

- **F57. PHASE 7 PART 2: HERO LEVELS + SUIT UPGRADES** (Mark, 2026-12-24: "Go", to "hero levels and suit upgrades for all four heroes").
  PokéBonk's two kinds of growth (V0): friendship between runs, evolving inside one. Ours: every hero has their own level (20) that
  grows with every run they play, win or lose, with 11 small perks; and at run level 10 and 20 the hero's SUIT upgrades in a show
  (hits 12% harder, 12% more health, a heal), the same moment the BIG MOVE grows. Our choices, open to his say: the names (TURBO COAT /
  SUPER DUDE SUIT, VOLT COAT / THUNDER SUIT, RESCUE ARMOR / CAPTAIN ARMOR, STAR JACKET / GALAXY SUIT) and the colours. The suits are
  his approved sheets with the cloth dyed; hand-drawn suits (new art) only if he asks. Mark's electricity idea (F56) is still unanswered.

- **F58. A SUIT UPGRADE MUST CHANGE THE SHAPE, NOT THE COLOUR** (Mark, 2026-12-24: "I don't think there's any need right now for
  different suits or colors ... it should change the look of the suit. So not just color, but it should look different ... different
  parts to the asset"). It drops F57's dyed suits. New designs with real parts, the hero's own face and colours kept: level 10 =
  gadgets bolted on, level 20 = the full rig. Looks A and B of all eight: `tools/art/pl3d/concepts/suits/` (`hero_hd.py` SUITS).
  He picks before anything is animated (F27). Until then the dyed ones are only a stand-in.

- **F59. THE SUITS: LOOK A FOR ALL EIGHT** (Mark, 2026-12-24: "I think A for all of them, and then A for all of them. Those are all
  cool"). Danny ROCKET GEAR / SUPER DUDE ARMOR, Mark VOLT GEAR / THUNDER ARMOR, Kevin RESCUE GEAR / WING ARMOR, Carlos STAR GEAR /
  GALAXY SUIT (the names are ours). Two changes for F51: Kevin's WING ARMOR got a flat boxy chest and armor panels round the hips
  (the first drawing was too body-hugging from the side and back), and Danny's slide from behind borrows the back-left view.

- **F60. NO RESCUED HELPERS, NO GROUPS** (Mark, 2026-12-24: "No, not that. I don't want the groups or the rescue helpers."). Nobody
  joins you or fights beside you: PokéBonk's allies have no version in our game. Do not propose them again. (Mark's MINI MARKS big
  move is a hero's own power and stays unless he says otherwise.) Phase 7 part 3 is now DARES + CITY EVENTS only.

- **F61. CITY EVENTS** (Mark, 2026-12-24: "Go, start with city events", to "soda rain that makes everything slippery, or a food fight where
  pies fall from the sky"; it lifts the old "skip weather events for now"). PokéBonk's rule: half a minute that changes the world, a risk and a
  present, it hits the crowd too, never on top of a boss, never twice in a run. Ours, one in each zone: SODA RAIN (skid, snacks slip and
  turn FIZZY), PIE FIGHT (red circles, snacks STICKY), JELLO QUAKE (high hops, land on the snacks), RUNAWAY PIGGY BANK (coins). Always bright
  (his daytime rule: no eclipse), nobody joins you (F60). The last two and all names are ours, open to his say.

- **F62. DARES** (Mark, 2026-12-24: "Go!", to "dares, where you choose to make a boss harder for a better prize"). PokéBonk's seals: asked
  right before the hard part, each yes is a prize, no is always one tap. Ours: FEELING BRAVE? at every portal, 0 to 3 of 3. A zone's dares
  (BIG CROWD, TOUGH / SPEEDY SNACKS, HARD HITTERS, ROLLING TROUBLE) pay a CHEST each when its portal opens; the King's (NO REST, EXTRA LARGE /
  STRONG KING, SNACK PARTY, BEAT THE CLOCK, FALLING ROCKS) pay GOLD, because the run ends right after. Names + sizes ours, open to his say.
- **F63. KEVIN AND CARLOS START AS STRONG AS THE OTHERS** (measured; he said "Go" to looking at Kevin's opening). First minute: 30 and 37
  snacks against 90 to 100. Their own weapon starts quicker and harder and settles by 3:00 of the run, by TIME, never by weapon level (a
  level-up must always feel stronger). Kevin's jets also pick crowds near him first, so the XP falls in reach.

- **F64. NO SNACK OF THE DAY** (Mark, 2026-12-24: "No need for the snack of the day."). No daily twist mode; TODAY'S JOBS (F53) stay. Do
  not propose it again. Phase 7 part 4 is ENDLESS LUNCH only.

- **F65. ENDLESS LUNCH** (Mark, 2026-12-24: shown "Endless Lunch lets you keep going as long as you can" + Snack of the Day, he only cut the
  second: "No need for the snack of the day."). PokéBonk's Survival: no finish line, a boss every few minutes, new land after each, your own
  record. Ours: a tour of the whole city, one COURSE per stage (a zone, then its own King), round and round. Its own card on top of the
  stage picker, open from the start, always on NORMAL. The first King comes early, so he hits at 60%, each later one 10% harder. A King
  gives 35% of your health back. King dares pay chests here (the run goes on). FINISH LUNCH on the pause screen keeps the record.
- **F66. EVERY WEAPON MUST HURT A BOSS** (a bug found with the bots): KEVIN's jets only ever aimed at snacks and the VORTEX skipped bosses,
  so in a King's quiet arena they did nothing. A grown WHISK swung past a King beside you. Fixed + a test over all weapons.

- **F67. HOW IT FEELS** (Mark, 2026-12-24: "Go, start phase 8", to "Danny's Tips ..., a slam attack from a jump, and more bounce in how the
  heroes move"). SNACK SLAM = SLIDE in the air (no new button: SLIDE turns into a gold SLAM key while you are high enough); the higher the
  fall, the bigger. Squash + stretch on the hero, a red edge when you are hurt, a view that widens with speed. Measured: slamming all the
  time doubles the first minute's snacks, a reward for playing, not a must.
- **F68. DANNY'S TIPS.** 12 of them, one at the moment it is needed, once ever, the game waits while you read; doing it pays 5 gold. No goal
  line stays on the screen (his "too cluttered on Portrait Mobile"), which is where we leave PokéBonk's coach. OFF / ON (= from the start)
  in SETTINGS. After 3 runs the basics are taken as known.

- **F69. VERSION 1.0 + THE LAUNCH KIT** (Mark, 2026-12-24: "Sure", to "I'll make this version 1.0 and rewrite the itch page ... new
  screenshots, a short GIF and a new cover for you to approve"). Three covers in `itch/v1/`: HE PICKS (not picked yet). His "Sure" came with
  two open questions in the same message (electricity in Mark's pops; earning stages): NOT taken as a yes to either, asked again.
- **F70. KEYS ARE ALWAYS ON THE SCREEN.** Every menu page and window keeps NEXT / BACK / GO! / KEEP GOING visible at every size; only the middle
  scrolls. itch shows the game at 960 x 540, where the hero picker had hidden NEXT and the pause screen had hidden KEEP GOING.

- **F71. MY CALLS, HANDED TO ME** (Mark, 2026-12-24: "Do what you think is best. Keep going.", to three open questions). He can change any of them:
  1. **Cover C** (the four heroes in their full suits on Jungle Island).
  2. **ELECTRICITY FOR MARK, yes**: SHOCKING POP. A snack he pops shoots a spark at the next snack along (hurts 35%, stops it 0.4 s), 2 with VOLT GEAR, 3 in
     full armor. A chained pop never sparks. His damage stays within ~9% of before (measured).
  3. **STAGES STAY OPEN.** Nobody loses what they can play today; F53 is closed unless he brings it up.
- **F72. YOU SEE THE KING.** The close camera showed only his legs and the HUD hid the rest. In a King's fight the camera steps back and looks up, the health
  bar sits under your name plate (wide screens), only the clock stays on top, and the arena wall is drawn from the inside only.
- **F73. NO NASA.** VICTORIA's portraits (the old 2D game, still in the zip) wore a NASA label: it reads SDL (Super Dude Labs) now (`tools/art/patch_vic.py`).

- **F74. THE BUG SWEEP** (Mark, 2026-12-24: "Let's do a massive bug sweep now"). Four code reviews + button-mashing bots + a wall walker. 40+ real bugs fixed in v1.0.2,
  each important one with a 'sweep' test. The rules that came out of it:
  - Collisions ask `PC.chunkHits` (own + what reaches in from next door), never `PC.chunkSolids` (that one says who DRAWS a thing).
  - One window at a time: a step that can open a window or show only runs while `state === 'play'`.
  - Anything stored as "the clock time I last did X" is reset in `clearField` (a new zone starts its clock at 0).
  - What a card says must happen. CTRL is not a key. Leaving a run early still counts it (after 30 s).

- **F75. THE POWERS THE SWEEP FIXED, REBALANCED BY MEASURING** (Mark, 2026-12-24: "Rebalance the powers that got stronger"). All 30 weapons, before / after, crowd + one
  target + how long a hero lives (`tools/audit3d.js`, `tools/tank3d.js`). Only FORTRESS FRUIT was out of line: heal 6 -> 3 a hit (+50% life -> +25%). Left alone, with the
  numbers: JAWBREAKER (no real change), KETCHUP with "1 more" (+30%, in the pack), WHISK + GIZMOTRON (as before without "1 more"), BUNKER FRIDGE (damage x2, still the
  5th weakest evolution, life 16 -> 18 s).

- **F76. IT CRASHED ON MAIN STREET** (Mark, 2026-12-24: "My game crashed while playing the main city street. I don't know why."). NOT REPRODUCED: 3 full drawn runs, every
  weapon / fusion / boss move / event / hero drawn, no error. Best guess: memory (the page held 162 MB of hidden canvases, 110 MB of JS, ~250 MB of textures; phones kill
  pages for that) or the graphics card taken away (the screen went black for good). Or a chest: ENTER / SPACE did nothing, so the game stood still. All three are fixed, and
  THE BLACK BOX tells us next time (SETTINGS shows LAST STOP). Rules: hidden canvases are shared or closed; a sound can never throw; every reload goes through `PC3.leave()`.

- **F77. THE GAME IS PLAYED ON A PHONE, UPRIGHT** (Mark, 2026-12-24: "I want this to be played on is my phone in portrait mode. That's what I'm playing it on. I was playing on the
  Claude AI pages. It went to the artifact loading and then it reset."). Judge everything at 402 x 874 first. The crash was the PAGE RESTARTING. Two things do that: the claude.ai page
  reloads every open copy when a new version is put up (1.0.3 went up at 15:31 UTC, he wrote at 15:42), and a phone restarts a page that holds too much. Which one it was is NOT known.
  So: (1) KEEP GOING, a cut-off run is given back, whatever cut it off; (2) an upright phone holds 78 MB of textures, not 249, with the same render size.
  WHEN MARK MAY BE PLAYING, an update to the page restarts his game: tell him before or after, and ship once, not five times in a row.

- **F78. THE PORTRAIT CAMERA STAYS AS IT IS** (Mark, 2026-12-24, on 1.0.5: "It seems to be working fine so far. Like, the camera doesn't need to necessarily change. It does work. I
  just want you to keep that in consideration."). Offered: a closer camera on an upright phone. Not wanted now: do not change it unless he asks. What he does want: every new thing is
  designed and checked on an upright phone (402 x 874) first.

- **F79. THE THREE WEAKEST EVOLUTIONS, BOOSTED** (Mark, 2026-12-24: "Boost them"). Crowd damage a second, the middle evolution = 1343 (`tools/audit3d.js`): TESLA TOASTER 427 -> 1307
  (two zaps at once), BUNKER FRIDGE 566 -> 944, MEGA SMOOTHIE 354 -> 957 (7 sips, 5 before). The last two stay a bit under the middle: they also protect or heal. A hero who stands still
  lives as long as before (~14 s, `tools/tank3d.js`). And a BUG in every TOASTER ZAP: a new zap cut off the one still jumping; `w.chains` is a list now. The 2D game is untouched (EVO3D).

- **F80. THE SECOND BUG SWEEP: DOES IT MAKE SENSE?** (Mark, 2026-12-25: "do a massive bug sweep, make sure the code logically makes sense."). Five reviews by RULE, not by file (powers, the life
  of a run, opponents, everything around a run, the world), plus bots that restart the page at random. ~50 fixes in v1.0.7, the important ones in the 'logic' tests. The rules that came out:
  - What a card, a chest or a banner says must happen. An upgrade is only offered where it does something.
  - Money and time keep their change (`_gf`, `runT` on KEEP GOING): never round a 1 back to 1.
  - A King who is down is a WIN, whatever ends the run (`PC3.runWon`). A lost run is lost.
  - One curve for all snacks (`DIRECTOR3D`, ROLE_HP / ROLE_DMG for the light ones). Difficulty was HELD: 21 real-health bot runs each, 9 survived after, 6 before.
  - An evolution is always read through `PC3.evoRec` (v1.0.6 said "EVOLVED! undefined" for two of them).
  - A glow, a burst and a spark add the ground themselves: give them heights above it.
  Known and left: no sound switch on the pause page; pots come back after a restart; the edge hologram may draw over things near it (not confirmed).

- **F81. THE CLEANUP SWEEP: NOTHING THROWN AWAY** (Mark, 2026-12-25: "do a big sweep of bugs and clean up our code, make sure nothing is thrown away that shouldn't be. Let's streamline it, smooth it out, improve it.").
  - THE PLAYER'S THINGS: a zone portal used to delete every chest, coin and gem on the ground without a word. Now chests and gold always come along, near gems too. PokéBonk ASKS at its portal ("leave your chests?");
    we CARRY them: nothing lost by a wrong tap, one window less on a phone. The King's chest comes to your feet at the win. KEEP GOING keeps chests, an open chest, an unpicked shrine, and the fight you were in.
  - THE CODE: only what was PROVEN never to run went (replaced functions, branches for missing settings, the old one-time chaser, unread knobs and styles). Kept on purpose: old-save conversions, the fallback street, every
    debug flag, the 2D game, the resting heroes. Proof: every shape, texture, table and function fingerprinted before / after on six stages, 25 pictures compared, seven 10,000-frame runs replayed step for step.
  - SPEED (phone setup, CPU slowed 4x): the menu 13.5 s -> 7 s; a crowded fight 184 -> 150 ms a frame; the worst hitch 1.4 -> 0.33 s.
  - OPEN, his call: the old 2D game (`?classic=1`) is about 400 of the 510 files but only a few MB. The 24 MB of mp3 music must stay either way: SETTINGS > MUSIC: CLASSIC plays it in 3D.

- **F82. ALL THREE, AND THE 2D GAME OUT OF THE DOWNLOAD** (Mark, 2026-12-25: "Go, do all three, and take the 2D game out").
  - THE TWO WEAK WEAPONS at level 8, crowd damage a second (the middle one is ~590, `tools/audit3d.js`): FREEZE RAY 101 -> 471 (hits harder, and the ice shot goes through 2 snacks); SMOOTHIE STRAW 120 -> 409 (hits harder,
    drinks from 2 snacks from the start) and it still heals, never more than before. Evolved: BLIZZARD RAY 592 -> 1306, MEGA SMOOTHIE 955 -> 1191 (the middle is 1343). PokéBonk's own drain and orb sit below its bolts too, because they do something else as well: so these stop short of the middle on purpose.
  - BIG FRANK ROUND: one turned sausage with a belly, round arms, gloves and boots; same height, face, moves and hit size. Closes the open "round shapes" request from v0.86.0.
  - A SOUND KEY on the pause screen: ON, NO MUSIC, OFF; your volumes come back.
  - THE 2D GAME (Story + Snack Attack) is not in the download or on the claude.ai page any more; it stays in the project. 510 -> 221 files, 41 -> 24 MB zipped. Correction to F81: only 7 of the 22 music files are the 3D game's.

- **F83. A SEVENTH STAGE: SNOW CONE PEAK** (Mark, 2026-12-25: "Go", to the offer of a seventh stage; the idea is mine, his notes decide).
  - ONE IDEA: the snow on this mountain is shaved ice, and the frozen food in it woke up. Landmarks all come from it: the giant snow cone on a walled snow hill, the cocoa mug, a scoop snowman, the big freezer, the igloos, the sundae bowl.
  - ITS OWN WAY TO MOVE, like the park's treetops and the Labs' belts: ICE (you glide 1.4x faster and turn slowly) and a SLED RUN (jump on, 6 s round the loop, snacks fly aside, then it rests).
  - SNACKS: ice cube, ice cream scoop, frozen waffle, ice cream sandwich, TV dinner; ice pops dash in a pack, soft serve shoots, snowballs roll. The five drawings are one look each, NOT yet picked by Mark (F27 still holds: he may change any).
  - KING YETI, the WINTER: AVALANCHE, BELLY SLIDE, ICICLE RAIN, DEEP FREEZE (hop it; then the floor is ice for 7 s), SPRINKLE BLIZZARD, helpers. He keeps his white: the Kings' gold tint made a snow monster yellow.
  - Never pure white ground, and a dark arena floor: gems, coins and the red / gold zones must read on snow.
  - Open like every stage, nothing locked.

## 11. Performance

- **P1. Frame rate beats load time** (v0.99.41: "I don't mind loading speeds
  ... but frame rate and frame drop isn't acceptable").
- **P2. Draw only what the camera sees, plus a margin** (v0.99.41,
  `PC3.Cull`, 12% of distance). Mark after it shipped: "That game runs
  INSANELY smoother."
- **P3. Flat props and flat ground** (A8): about half the triangles.
- **P4. Nothing built beyond the boundary** (W4).
- **P5. Cheap ground bakes**: one bake step a frame; auto resolution drops
  the render size under 40 fps and restores it at 58+ (v0.99.21, v0.99.22).
- **P6. Looks give way to frame rate** (v0.99.69, "It runs a little laggy"):
  the ink outline is the first thing to go. It shares one pass with the zone
  grade, its depth map is half size on big screens, and the auto-resolution
  GOVERNOR drops it when the smallest render size still runs under 40 fps.
  Ground painters read heights coarse first and fine only where it shows
  (the cliff painter: identical walls, a quarter of the time).

## 12. How we ship

- **R1. `tests/snack3d_acceptance.js` is THE suite**: 94/94 before every ship,
  and a new test with every fix.
- **R2. The ship ritual**: bump `PC_BUILD` in three places, HANDOVER entry,
  the three suites, `tools/build_itch.sh`, commit and push, send the zip,
  and republish the claude.ai play page from the built zip.
- **R3. ES5, plain scripts, `window.PC` / `PC3`**; Babylon.js 7.54.3 vendored.
- **R4. Dev hooks stay behind `?dev=1`**; compare switches `?grain=0`,
  `?flat=0`, `?cull=0`, `?night=1`, `?hero3d=1`, `?autores=0`.
- **R5. PixelLab rules** (PIXELLAB.md): never a character's name in a prompt;
  describe only what the reference shows; Mark approves before batches;
  measure colours from the real pixels; check every animation group has all
  8 directions.

---

## 13. Tried and dropped (and why)

**Art**
- Code-built and Blender-built low-poly Danny (CHUNKY, FACETED, CHIBI, HERO),
  v0.83: Mark wants Danny as pixel art. Removed v0.84.1.
- Everything in pixel art, v0.84.0: Mark's pixel-art note was about Danny
  only. Reverted.
- Pixel-skinned snack bodies (sprite pixels projected onto a lofted body),
  v0.84.3: the 3/4 views double up. Models are back by default (v0.85.1);
  the skin is a SETTINGS option. The 3D pixel-skin Danny: "Nope, it doesn't
  look good." Procedural pixel grain (A2) gave the look without the doubling.
- Mark's rigged Tripo 3D Danny, v0.97.0: the movement was "not great".
  Behind `?hero3d=1` since v0.99.18.
- PixelLab /resize for HD heroes: the model re-invented each hero ("Kevin
  looks ridiculous"). Nothing shipped.
- A hero's name in a prompt turned Danny into a caped superhero; a wrong
  colour note gave Kevin the wrong skin. Hence rule R5.
- Template walks drifted (lost caps and props, wrong boots); gear-heavy
  heroes go straight to the skeleton walk.

**Maps**
- The regular grid district (identical scaffold blocks, a pad in every
  block, about 270 pots), v0.88.0.
- Height drawn but not real (v0.95.0), then noise terraces with sheer cliffs
  (v0.99.4) on Main Street: "no reason why it's raised".
- Fountain spam (67), lamps on lawns, 2 x 2 tree stamps, 27 scaffold ramps
  you could climb from the side, rooftop gear on scaffolds, skyscraper walls.
  All gone in v0.99.37.
- A city drawn behind the boundary (v0.99.37): replaced by fog a day later.

**Camera and feel**
- The rise-over chase camera (v0.82.0): see-through buildings did the job
  better.
- XP_MULT 2.2, then 1.0: both too fast. 0.5 only slowed levelling to 60 to
  70%, because fewer levels means fewer kills; 0.4 hit half.
- The Supersized Frank chaser as the final swarm (v0.90.0): replaced by the
  exponential swarm.
- All five bosses sharing Big Frank's moves (until v0.99.36).

**Bugs worth remembering**
- Pots sat in the STATIC list but were redrawn each frame, so copies piled up
  all run (v0.99.39). Anything drawn every frame must not be STATIC.
- A line of code inside a comment broke every glow from v0.95.0 to v0.99.34; another
  silently loaded the old map. A boot test now checks every script loaded.
- Frame logs looked clean while the feet skated: only a recorded video showed
  it. Watch the game, not only the numbers.
- Phone touch bugs do not reproduce in desktop Chromium. Make the bad state
  impossible instead of chasing the exact cause.
- Textures over 4096 px fail on phones (Carlos's sheet, v0.99.21).

## 14. Still open (ask Mark)

1. ~~Other stages vs. MAP_DESIGN.~~ Done (W9): Mark said "Do it"; all four
   rebuilt, v0.99.43 to v0.99.46.
2. **Big Frank's "round shapes".** Mark asked for rounder shapes (v0.86.0).
   DONE in v1.0.9 (F82).
3. **Plan questions with no answer yet**: difficulty target, platforms and
   gamepad, price and release (BUILD_PLAN_3D section 2).
4. **Hidden heroes**: when (or whether) Victoria, Josh and Nayah come back.
5. **Reroll, skip and banish** for the 3D level-up (the shop leaves them out).
6. **Weather events** (deferred).
