# Portion Control - standalone branch

**This branch IS the game.** Develop Portion Control here:
`claude/portion-control-standalone`. The repo root is the game root.

- It was split out of `games/portion-control/` on
  `claude/portion-control-vslice` (2026-11-10, `git subtree split`, full
  history kept). That old branch is history now; do not develop there.
- The Super Dude Danny **platformer** lives on its own trunk
  (`claude/super-dude-danny-platformer-Jftc7`) and is not on this branch.

## THE CORE PHILOSOPHY (above every other rule here)

> "Pokebonk is basically the perfect game. I love exactly what it does and what it's trying to do, and I need
> you to try to execute that with our own game ... The same kind of formula. We're not copying, but more like an
> homage. We're being inspired ... using it to perfect our game. I don't want it to feel like it's a Pokemon
> clone, but I do want it to learn from the architecture and the concepts, the mechanics, the things that are
> not copyrightable." (Mark, 2026-12-23)

**PokéBonk's formula, made out of our own world.** Before designing or changing ANYTHING:
1. **How does PokéBonk do it, and WHY does it work?** Look it up (`docs/PB_MASTER_TEMPLATE.md`, `docs/pokebonk_study/`,
   `docs/pb_compare/`), never guess. Its answer is the default; doing it another way needs a reason, written down.
2. **What is OUR version?** Learn the rule, the numbers, the pacing, the architecture. Then build it from food, heroes, mad
   science and Adventure City, so that it would make sense in our game if PokéBonk had never existed.
3. **The clone test: would someone say "that's a Pokémon game"?** Then redo it. NEVER theirs: code, art, sounds, music,
   fonts, names, text, creatures; and no catching monsters in balls, no element types, no starters, no trainers or gyms.
Mark's own calls (docs/DECISIONS.md) beat PokéBonk's way, and kid-safe beats both. Full record: DECISIONS V0.

## Read first

1. `HANDOVER.md` - living state, newest entry first.
2. `COMPENDIUM.md` - design law. `PIXELLAB.md` before generating ANY art.
3. `itch/PAGE.md` - the itch.io launch kit.
4. `docs/BUILD_PLAN_3D.md` - the phased plan for the full 3D game. Its north
   star (section 0): PokéBonk's formula in our own world (it began as a Megabonk homage).
5. `docs/PB_MASTER_TEMPLATE.md` - the PokéBonk master template (Mark, 2026-12-14): how it
   achieves each thing Mark loved and our own version of each; build order T1-T6. Learn the
   method, never copy code or assets. `docs/PB_CRITIQUE.md` measures ours against it (phase F
   fixes first, then T1-T7; texel density 32 per unit, not 16). `docs/PB_COMPARISON.md` is the
   part-by-part list (1,335 markers in 9 domains, `docs/pb_compare/`): close its rows by phase.

## Standing rules

- Commit and push after every change (`git push -u origin claude/portion-control-standalone`);
  the environment is ephemeral and only pushes survive.
- Bump `PC_BUILD` in `index.html`, `play3d.html` and `version.json` together on every ship.
- Keep `HANDOVER.md` updated. Never open a PR unless asked.
- ES5, plain script tags, `window.PC` namespace, no bundler.
- `PC.RELEASE = true` (src/config.js): dev mode is `?dev=1` only, and every
  test hook (gallery, G/T keys, boss arena, `?roof`, `?chomptest`,
  `?unlock`) is gated on it. Keep new debug hooks behind `PC.DEV_MODE`.
- All storage access goes through try/catch: itch.io embeds the game in a
  cross-site iframe where blocked storage THROWS.
- Player-facing text: kid-safe, and no em dashes.
- **End every reply to Mark with what's next** (Mark, 2026-12-04: "after every
  response, could you also tell me what phase we're going into next, or what's
  next?"): one short line naming the next phase or step.
- Test harness: Playwright (`require('playwright')`, preinstalled Chromium),
  canvas renderer forced by denying WebGL, viewport 402x874 or 480x854.

## Snack Attack (the survivors mode)

- Spec: Mark's *Vampire Survivors Game Template* (`docs/VS_TEMPLATE.md`),
  with his calls: **15-minute runs**, a **separate save** from Story, the
  title button reads **SNACK ATTACK**.
- **Every gameplay knob lives in `src/snack/tuning.js`**, each with its VS
  reference value beside it (`docs/VS_REFERENCE.md`; the side-by-side and
  the VS-parity plan are in `docs/VS_PARITY.md`). `data.js` is content only.
  Measure changes with `tools/snack_bot.js`.
- Everything Snack Attack is a branch on `scene.snack` in `PC_Game`; Story
  and the boss arena must keep their exact paths. Run
  `node tests/snack_acceptance.js` before every ship (must be 78/78).
- Story: `node tools/story_bot.js` plays the whole campaign from the title
  (~2.5 min); a clean run ends with all 8 stages cleared and ERRORS none.

## Main Street 3D (THE GAME since v0.99.17)

- v0.99.17 (Mark): the game is Main Street 3D; the story is set aside.
  `index.html` redirects to `play3d.html`; `index.html?classic=1` still opens
  the old 2D title (Story + Snack Attack) - the regression suites use it.
- **Run `node tests/snack3d_acceptance.js` before every ship (must be 299/299,
  ~6 minutes; `ONLY='regex'` runs a few).** It is THE game's suite: boot + picker, hero sheets + animation sets,
  all 23 weapons, all 23 evolutions, walk/run/jump/slide frames, the winded
  latch, hopping over low props, all 7 stages + bosses, level-up cards, death
  + results, the touch stick surviving a browser cancel, no page errors. Add a
  test with every fix.

- `play3d.html` + `src3d/` (Babylon.js in `vendor/babylon.js`). It reuses the
  2D collision (`PC.resolveCircle`), the 2D rooftop painter (`PC.paintBuildingD1`),
  ENEMY_DEFS and every Snack Attack knob in
  `src/snack/tuning.js`; gold goes to the Snack Attack wallet and is spent in the
  3D menu's SHOP (v0.99.30, front3d.js F.shop: the Snack PowerUps minus
  the 3D level-up's REROLL / SKIP / BANISH, v0.99.66, are sold there too).
- Look (v0.84.1, Mark's call): the HEROES are pixel art (8-direction sprites,
  `assets/art3d/<hero>.png`; since v0.99.16 only DANNY, KEVIN and CARLOS (and SUPER DUDE MARK since v0.99.91) are in the picker, HD from Mark's concepts in `tools/art/pl3d/concepts/`; the other three are `hidden` in front3d.js); the snacks, Big Frank, pickups, shots and street
  props are low-poly models built in code (`src3d/models3d.js`, thin
  instances, every face with a 16-texels-a-unit pixel grain since v0.99.32;
  each stage's generator places the props). The ground is painted pixel
  textures, buildings are blocks with painted walls + rooftops; buildings fade
  when they hide the hero. (Pixel-skinned snack bodies: only with
  `?snacks=pixel` since v1.0.8.)
  DANNY is ALWAYS the HD pixel sprite from Mark's concept (v0.99.18); the rigged
  Tripo 3D model (`assets/models/danny.glb`, `tools/art/rig3d/rig.py`) only
  loads with `?hero3d=1`. His select portrait is `assets/art3d/portrait_danny.png`.
  DAYTIME since v0.91.0 (Mark). Main Street v2 paints in daylight directly
  (only the shared rooftops go through `PC3.dayGrade`); `?night=1` is legacy.
- STAGES (v0.99.8): MAIN STREET, JUNGLE ISLAND (stage 2 since v0.99.60), ADVENTURE PARK, SWEET SUBURBS, SUPER DUDE LABS, THE
  UNDERGROUND and SNOW CONE PEAK (stage 7 since v1.1.0) (`PC3.District.install(stage)`, `PC3.STAGE_DEF` in run3d.js; the last four are
  map-kit recipes in stages3d.js since v0.99.43-46; a stage can set its own `sky` colour).
- MAPS FOLLOW docs/MAP_DESIGN.md (v0.99.37, Mark: "form a structural,
  architectural, and design language ... rules to help us create logical,
  consistent maps"). MAIN STREET v2 is `src3d/mainstreet3d.js` (PC3.MainStreet):
  3 x 3 districts (Old Town, Downtown, the Construction Site / Market Quarter,
  Market Square, the Cleared Lot / the park woods, the lawn + hill, the skate
  park), Main Street as a planted avenue ending on the town fountain, heights
  only from things (hill, skate bowl / funbox / spine, slabs), props placed by
  host rules, loot from checked spots, and a HOLOGRAPHIC QUARANTINE FIELD at
  the edge with only fog beyond it (v0.99.38: nothing built out there). Ramps only carry you from their
  foot (run3d floorAt / resolveAt). The old one-tile street (world.js
  paintChunkD1) is now only the 2D game's.
  EVERY STAGE BY THE SAME RULES (v0.99.43 on, Mark: "Do it"): the MAP KIT
  (`src3d/mapkit3d.js`, PC3.MapKit.make) turns a stage RECIPE
  (`src3d/stages3d.js`) into a map module with Main Street's interface;
  `PC3.District.map()` is the module in play (district / city / run / map all
  dispatch through it). All four are rebuilt: ADVENTURE PARK (v0.99.43), SWEET SUBURBS (v0.99.44),
  SUPER DUDE LABS (v0.99.45), THE UNDERGROUND (v0.99.46); the old builders and
  noise terraces are deleted (district3d.js is now only the stage frame). The suite's
  'map' tests run the rules on every kit stage; `tools/collision_audit.js`
  checks models against their solids on all five.
- THE CONSOLE UI (v0.99.47, Mark: "pixelify ... the menus and intro ... like a
  mad scientist science console ... the game should be more prominently called
  PORTION CONTROL"): `src3d/ui3d.js` (PC3.UI). A hand-made 5 x 7 pixel FONT
  drawn into canvases (outline, extrude, gradient face, whole-number scale):
  `UI.text` / `UI.title` (the words stay in the element for tests), the
  PORTION CONTROL `UI.logo` (glint + bubbling beakers), `UI.panel` (riveted
  console frame, LEDs, hazard header), console-key buttons, `UI.sfx` (13 new
  bank sounds: uiHover / uiClick / uiBack / uiOpen / uiToggle / uiBuy / uiDeny,
  chestShake / chestCharge / chestOpen / rollTick / reveal / revealBig),
  `UI.wire` (hover blips). Styles: the ui- / cw- classes in play3d.html.
  THE CHEST (hud3d chestWindow): charge, the lid (cut from the chest art) flies
  off, the item rises and ROLLS in midair, the reveal in its rarity colour.
- POWERS ARE SIMPLY WORDED (v0.99.48, Mark): one short line that says what it
  does, everyday words ("snacks", "hits harder", "fires faster", "bigger",
  "grab from farther", "get hurt less", "level up faster", "each level"), the
  number last. No jargon (rank, DMG, LV, crit, pierce, foes, sooner, area).
  The suite's 'ui' test checks every power line (46 characters max).
- LIGHT PILLARS (v0.99.48): none over chests (Mark: "get rid of the beams of
  light over chests"); shrines + the portal keep theirs. fx3d Glow.add sends the pillar cell to `G.beams`,
  upright quads in the world turned to face the camera around Y (a sprite
  stands upright on the SCREEN, so it leaned off its chest).
- PHASE 1 FEEL (v0.99.50, the playtest, docs/BUILD_PLAN_3D.md section 6):
  muzzle flash on every `shoot`, shots 30% bigger with a hot core, a pop on
  every hit, YOUR weapon sounds x1.45 over the snacks'; the Zap is a fat
  forking bolt and zapped snacks flicker (`e.shockT`); snack attacks have
  sounds (`run.esfx`: eaim / eshot / ewarn); the bank 20% down with passive
  sounds trimmed (now sfx3d LOUD); toasts chime (notify / alert). Chests: a zoom +
  darken + riser during the roll, a double flash + coins, the prize flies into
  the gear bar; an EVOLUTION gets `evolveMoment` (slow-mo, rainbow rings, a
  beam, a pixel banner). Bosses: `arrive` (WARNING card `hud.bossIntro`, red
  beam, rings, slow-mo), HP numbers on the bar, the portal lifts you into a
  vortex, the king's defeat is a staged scene before the win (`run.later` =
  game-clock beats), the arena has a red hologram wall (`arenaWall`).
  Kevin's strike marks a red-white-blue 'target' decal.
- THE SNACKS' DESIGN LANGUAGE (v0.99.51, Phase 2, Mark: "sentient shapes with
  legs that waddle" was the old problem): cheeky faces (`eyes()` V brows +
  `grin()`; the suite fails any snack without a grin), limbs with knees and
  elbows (`leg()` returns the thigh with `.knee.shin`, `_snackDraw` + `_lower`
  bend them), bodies lean into the walk; arms use `arm()` (a hand, not a shoe) and tilt OUT by
  `armOut` (v0.99.52 fixed an old sign that tucked every arm into the body). The gingerbread man (`chipbit`), the
  spud buddy (`peeler`), the big gummy worm (`frosting`, `m.worm` segments),
  jelly beans in 5 colours (`jelly`, `e.mk` = jelly1..4) and the floating
  pizza mage (`slinger`) replaced older shapes under the SAME keys.
- SNACK RANKS (v0.99.53, `tuning.js` RANKS3D): later in a stage snacks spawn
  ARMED (they grow arms, `m.gArm`, and swing a fork / wooden spoon / spatula /
  rolling pin) or SPICY (red hot + a flame, armed, bigger, faster), tougher
  and worth more XP; a banner announces each. run3d `rollRank` / `rankF`,
  drawn through `snackDraw(..., o)`.
- DANNY'S LAB (v0.99.54, Mark): the menus' backdrop is the lab (`src3d/lab3d.js`,
  PC3.Lab), off the map in the same scene; each SHOP upgrade is a station that is
  a hologram blueprint until bought and grows with each level, with a BUILD
  MOMENT when you buy (or come back with) a new level. `pc3d.labSeen` remembers
  what was shown. The main menu + shop dock aside so the lab shows. The LAB
  button (v0.99.55, `F.lab`) walks you in: tap a machine (`lab.pick`) or use the
  arrows, and its card builds / upgrades it there.
- FLAT PROPS (v0.99.40, Mark: "flatten what we can flatten ... I don't want a
  flat picture for the moving stuff"): round props that never move (`PC3.FLAT`:
  tree, pine, bush, coil, reactor, tank, crystal, stalag, shroom) are drawn as
  one upright picture each (`PC3.Imp` in models3d.js: rendered once at load
  from the play camera's tilt, turned to face the camera around Y). The real
  mesh stays for collision footprints. Flat ground chunks are one quad (2
  triangles), hilly ones the full 32 x 32 grid. Snacks and anything that moves
  stay real 3D. `?flat=0` shows the old models.
- VIEW CULLING (v0.99.41, Mark: "frame rate and frame drop isn't acceptable"):
  `PC3.Cull` in models3d.js. Ground + buildings are per-chunk meshes Babylon
  culls itself; every thin-instance set (props, snacks, pickups, shots), the
  blob shadows and the glow sprites are culled by us: drawn only if the bounding
  sphere, grown by 12% of its distance, touches the camera view. Per-frame sets
  test at add(); static sets (street props, flat pictures) keep a master list
  and re-filter into the GPU buffer when the camera moves or turns. `?cull=0`
  turns it off. Anything new drawn with PC3.Inst gets this for free.
- THE BOSS RIG (v0.99.56): bosses have live faces (models3d `_face`, a `face`
  spec per boss model: eyes follow you, blink, squint, brows anger, the mouth
  opens) and act out each move (run3d `bossPose`). BIG FRANK is a hot dog
  wrestler, KING FRANK has a cape. Anything drawn after `PC3.Inst.endFrame`
  needs another endFrame (main3d does it after the lab).
- HERO ABILITIES (v0.99.58, `PC3.HERO_ABILITY`): Danny SHRINK RAY (`shrinkSnack`),
  Kevin CAPTAIN'S RALLY (`rally`, `rallyT`), Carlos ORBITING MOON (`moons`). The
  MICROWAVE is the MICROWAVE BLAST (heat + POP, `heatUp`, capped per pulse);
  `PC3.EVO3D` holds 3D-only evolutions (COMET BARRAGE, POPCORN OVEN). Weapon
  numbers were balanced with a DPS audit (each weapon alone vs a crowd).
- BOSS MOVE SETS (v0.99.57, Mark: "each unique boss feel different ... obvious,
  punish, powerful, avoidable"): `PC3.BOSS_MOVES`, five per boss, run by
  `bossDo`. FRANK elbow / charge / spray / hop / summon; BROC roots / whip /
  pollen / spiral / summon; CAKE barrage / triple / popper / spiral / summon;
  VENDING laser / fan / bounce / spiral / summon; GLOOP flop / slurp / goorain
  / spiral / summon. Every attack telegraphs as a DANGER ZONE (`run.zone`:
  circle / lane / cone, a fill that grows in, white flash, RED = get out, GOLD =
  hop it) and lands through `punish` (damage + knockback + hit-stop) and
  `zoneFx`; `drawBossFx` shows what is coming in. Shots: `bossShot` (white `bshot` model tinted per boss, `SPIRAL`);
  rings: `addShock` / `clearShocks` (a list now).
- STAGE INTRO (v0.99.34, Mark: "like in Megabonk the player teleports onto the
  map"): the DROP-IN, run3d.js `startIntro` / `introStep` / `PC3.INTRO`. Run
  state 'intro' (~3.4 s, any key or tap skips; v0.99.35 "more pizazz"): cinema
  bars, a spinning camera swoop, the stage name SLAMS in (hud3d `intro`), a
  sky beam, a meteor drop, a slow-motion impact (flash, FOV punch, ground
  shockwave rings, debris), the hero's name card, GO! from speed lines, 'play'. It
  plays at the start of a run and after every portal into the next stage; the
  clock, spawns and controls wait for GO; the music starts on the landing.
- SOUND EFFECTS (v0.99.33, Mark: "more cool, a little less basic"): `src3d/sfx3d.js`,
  a bank of 129 small sounds rendered once at load (OfflineAudioContext) and
  played as samples with pitch jitter, pan and a limiter (dry, no reverb). It
  re-routes PC.audio's SFX + PC3.sfx on the 3D page only (the 2D game keeps
  its own). Tune a sound in its `def(...)` recipe; `PC3.SFX.board()` (dev)
  renders the whole bank to one WAV to listen to.
- JUNGLE ISLAND (v0.99.60, stage 2, Mark: "double the size ... the second
  stage"): `src3d/jungle3d.js`, a map-kit recipe twice Main Street's size each
  way (recipe X0 / X1 = +-4608; `D.R` / the terrain grid / the minimap follow
  the map's reach). A chocolate island: the fudge volcano (NW), waterfall
  cliffs, the lost temple (the arena on its top), the treetop village, the idol
  plaza, the secret cove, base camp (START), shipwreck beach, the cenote. The
  SEA is the edge (`shore` surf push, no quarantine field); new recipe hooks
  `slowAt` (wading), `hurtAt` (hot fudge), `hExtra`, `LOOT_K`, `borderPaint`,
  `mapUnder`. FLOATING decks + rope bridges (`float: true`: walk under, stand
  on only from above; jump pads under three); ROOTED things (`root: true`) are
  sunk on slopes. THE RAINFOREST (v0.99.61, Mark: "more foresty than jungle ...
  a more lush canopy and higher trees ... the trees didn't load"): the land is
  filled in layers (giant 8+ high, jtree, cacao, banana, fern props) with glades
  (a smooth noise) + clear paths + landmark clearings; models3d `canopy()` makes
  the flat rainforest crowns; the floor is shaded under each tree. FAR TREES:
  city3d buildProps draws the tree pictures of the ring past the live chunks
  (R + 2) from the layout, so nothing pops in. SEE-THROUGH TREES: tall Imp sets
  (`IMP_CUT`) move copies between the camera and the hero into a see-through
  set (`gq`). TREE VARIANTS (v0.99.62, Mark: "variants ... different size vines
  ... dug into the ground ... the boundary box tight ... a few pixels smaller"):
  models3d `TREEB` builders + `PC3.TREE_VARIANTS` (giant 4, jtree 4, palm 3,
  banana 2, cacao 2; keys giant1.. registered as flat + see-through), the
  object's `v` picks one (city3d `treeKey`), `treeLook` tints + widens each
  copy a little; Imp pictures are framed tight (off-centre for a lean) and their
  `foot` is the exact drop for the camera tilt (they floated before); a tree's
  solid sits 4 px inside its trunk + roots (fitTo). King: THE TEMPLE GUARDIAN (`guardian` model; moves are a
  first version). MAP_DESIGN section 3b has the plan.
- PLAYTEST FIXES (v0.99.63, Mark):
  WATER (`src3d/water3d.js`, PC3.Water): every 'water' pond on every map, the
  jungle river and the sea are two ANIMATED layers (a deep layer + a wave layer
  of pixel streaks; a river's waves flow downstream, ponds + sea drift) over a
  DUG-OUT bed (`Water.basin` in MS.h / mapkit M.h, the river carve + sea shelf
  in jungle hExtra), so you sink in; ponds are no longer walls; map `slowAt`
  slows you; you splash + slosh ('wade' sound). Maps hand surfaces over with
  `M.water()`. TOASTER ZAP: the chain hops one snack at a time (`zapHop`,
  ZAP_HOP 0.14 s, ZAP_JUMP 170) drawn as real lightning (`boltLine` /
  `boltSeg`: white `zapseg` strokes that strike out, a glow halo, forks, crackle
  on the snack). JUMP: a jump in place now shows the jump frames (run3d draw
  no longer forces the standing frame mid-air). ONLY TREES COLLIDE: bushes
  (SOLID_PROP) and banana plants (now props) are walk-through. THE STEP
  PYRAMID: hard tiers (deck s 12) faced with stone blocks + a grand stair of
  real steps (jungle3d `JR.meshes` via mapkit `M.extras`, `JR.hMax` the
  walkable flight). stages3d had two `MOUND`s (the Underground's overwrote the
  park's: its mound + pillars sat in the big pond); now UMOUND + a suite check.
- PIXEL MECHS (v0.99.64, Mark sent a clip of pixel-painted robots: "create a kind of
  system to recreate ... let's put him in the game ... apply that to a few different
  enemies"): `src3d/mech3d.js` (PC3.Mech). SHAPES ON SHAPES (Part: `box`, `taper` with
  leaning edges, `prism` = an extruded convex outline on x / y / z) + the LAYERED PIXEL
  PAINTER (`paintFace`, every face its own texture: BASE, GRAIN, LIGHT in hard bands, real
  AO between shapes, BEVEL along the real polygon edges, DETAIL incl. painted pixel FACES +
  bands + stencils, GLOW into an emissive map). HOTPLATE (an original design, not the
  clip's artist's robots): barrel joints on every pivot, telescoping knee pistons, a walk
  cycle with planted feet; IN THE GAME as a MINIBOSS (run3d `spawnMech` / `mechStep` /
  `drawMech` / `mechBoom`): the run's first miniboss, then in the miniboss bag; STOMP (gold
  circle) up close, CORE BLAST (red lane) from range; his rig is built once at load
  (`mechRig`, scale 0.46). PAINTED SNACKS: the Labs' SODA CAN, CHIP BAG and MICROWAVE MENACE
  are rebuilt this way (`PC3.Mech.snacks`, swapped into models3d's snack rig; `?paint=0`
  shows the old ones). `mech.html` is the robot viewer (layers, skins, walk).
- STEP 0 SAFETY (v0.99.65, the PokéBonk homage's first ship; restore point before it in
  docs/RESTORE_POINTS.md): the FRAME GUARD (main3d `PC3.frameGuard`: a throwing frame is caught;
  60 in a row end the run with results); the INPUT LOCK (hud3d `lockInput` / `locked`, 0.45 s on
  every choice window, held keys never pick, 0.5 s safe after a window); FAIR FIGHTS (tuning.js
  FAIR3D: bosses + minibosses sized to your focused damage x a fight length, a damage-rate cap,
  TIRED OUT past 2x, a quiet King's arena, only near gems at the portal); boss hits scale with the
  tier; one play FOV rule `PC3.playFov`; every open stage remembered.
- STEP 1 PART 1 (v0.99.66, DECISIONS F27): ZONES (tuning.js ZONES3D: 3 zones of 3:00 a run, each
  re-seeded with a TIME OF DAY via run3d `zoneLook` + `src3d/post3d.js` PC3.Post grade; the schedule
  runs on across zones; a zone script with a GIANT snack and a STAMPEDE; zones 1-2 portal to the
  next zone, zone 3 to the King; tiers = difficulty only). SNACK SPRITES (`src3d/sprites3d.js`
  PC3.SnackSprites, PixelLab art via tools/art/pl3d/snacks_pb.py + pack_snacks.py ->
  assets/art3d/snacks + src3d/snacksheets3d.js; the jungle five so far; ?sprites=0 = 3D snacks).
  LEVEL-UPS (HAND3D curated hand, RARITY3D scales the card, RUNTOOLS3D reroll / skip / banish).
- STEP 1 PART 2 (v0.99.67): the INK OUTLINE (post3d.js depth-edge pass, before the zone grade;
  ?outline=0), the SKY (sky3d.js PC3.Sky: banded pixel dome + cel clouds + a painted horizon ring;
  ?sky=0), PC3.TPU = 32 for the flat pictures, CLIFFS on map-kit slopes (mapkit paintCliffs: stone
  courses + a grass lip; RC.CLIFF / LIP colours, RC.CLIFF_SLOPE), BATCHED damage numbers (run3d
  numQ, 0.1 s), KNOCKBACK with a 0.6 s cooldown, a TRAUMA shake.
- TERRACES (v0.99.68, Mark: "can we do the map?"): a recipe with RC.TERRACE gets PokéBonk's stepped
  land (mapkit `buildTerrace`: noise cut into levels of STEP units, sheer or soft steps, paths melt
  into ramps, a mask keeps special places low, built things keep level ground, a reachability fill
  carves ramps; `M.terrAt` / `M.terrSlope`). Jungle Island has it (`JR.TERRACE`). Snacks hop ledges.
- PERF (v0.99.69, Mark: "It runs a little laggy"): the cliff painter looks at 16 px first
  (`M.CLIFF_HOT`) and reads 2 px heights only near walls; the jungle's coast is a table; the outline +
  grade are one pass (`pcFinish`) with a depth map at the render size (half past 800 tall); the
  autoRes GOVERNOR drops the outline when the smallest size is still under 40 fps. Measure before
  optimising: the engine's _drawCalls counter is cumulative (use SceneInstrumentation).
- THE ISLAND'S EDGE (v0.99.70, Mark): a sea map (`M.sea`) gets an OPEN SEA horizon ring (sky3d
  `paintSea`, no hills or trees); the Jungle's edge is an INVISIBLE WALL in the water (`JR.SEA_WALL`
  200 px past the shore, silent, you slide along it).
- THE JUNGLE ISLAND EDITION (v0.99.71, Mark: "put it on itch"): `src3d/edition3d.js` (PC3.EDITION,
  null = the full game) limits the pickers to Jungle Island + Danny; `EDITION=jungle bash
  tools/build_itch.sh` builds `dist/portion-control-<v>-jungle-itch.zip`; the page kit is
  `itch/JUNGLE_EDITION.md` + `itch/jungle/`. This session cannot reach itch.io (network policy):
  Mark uploads by hand.
- THE DIRECTOR (v0.99.72, Mark: "make it harder ... apply PokéBonk's balancing"): tuning.js
  `DIRECTOR3D` + run3d `dirHp` / `dirEarly` / `dirDmg` / `dirCrowd` / `dirElite` / `dirWeight`: snack HP,
  damage and the crowd grow on the RUN clock (one PokéBonk zone ~ our whole run), chunkier early snacks,
  elites by the minute, weighted snacks past LIVE_CAP; tiers are PokéBonk's ratios. Balance with
  `MORTAL=1 node tools/bot3d.js danny jungle 130 1 smart` (TUNE='{"DIRECTOR3D":{...}}' to sweep).
- THE LOUDNESS RULES (v0.99.73, Mark, from docs/pokebonk_study/sound_inventory.md): sfx3d.js `LOUD` (every
  sound's place on one ladder, a hit = 100; `levelOf` plays it at target / its measured loudness), `COOL`
  cooldowns, `DENSE` thinning, a 56 / 26 voice cap, compressor + limiter, the darker KIT bus for rapid
  weapons, `DUCK` music dips via `PC.audio.duckTo`. A NEW SOUND NEEDS A LOUD TARGET (the suite checks).
- OUR SOUNDS IN POKEBONK'S CHARACTER (v0.99.74, Mark): every recipe in sfx3d.js is small (1-3 parts), short
  (~0.2 s), plain waves + noise bursts with slides, arpeggios for happy moments, and DRY (no room / echo /
  drive); our own notes and motifs. Write new sounds with the B / N / ARP / CH helpers (the suite checks).
- THE BOSS RULEBOOK (v0.99.75, Mark): tuning.js `BOSSRULES3D` + run3d: every boss LEAPS onto you if you
  keep away (KITE), SHOVES you off if you hug it, grows IMPATIENT (`bossImp`); a King CHANGES at 66% / 33%
  (`bossPhase`: untouchable 1.8 s, then furious; the final phase rains stones); no boss hit over 35% of
  your max health. The TEMPLE GUARDIAN's set: pillars, hop, idolbeam, boulder, spiral, summon.
- THE POKEBONK-STYLE UI (v0.99.76, Mark: "very closely matched Pokebonk ... icon size and font and look"):
  rounded fonts in `assets/fonts` ('PC Rounded' = M PLUS Rounded 1c, 'PC Text' = Nunito, OFL), tokens
  in the last style block of play3d.html (--ft / --fb, ink, paper, palette + -d edges, --stripes);
  `UI.text` / `UI.title` are real text (`UI.pixText` = the old pixel font, for in-world signs only),
  `UI.panel` a rounded card with a header; pill keys on a hard edge; the
  HUD by corners (medal + XP ring, name plate, stage plate + pill timer, round minimap, weapon squares +
  item tiles with cooldown curtains); level-up cards in a row with a rarity band. DECISIONS F35.
  BUT THE TITLE / MAIN MENU stays the v0.99.47 console (v0.99.77, Mark): `f-classic` on the menu root
  for the 'main' page; new-look rules carry `:not(.f-classic *)`; `UI.logo` = the pixel logo,
  `UI.wordmark` = the rounded one (loading screen only).
  AND NO WHITE SURFACES (v0.99.78, Mark: "the white is kind of jarring"): the lab's navy steel through the
  tokens (--paper / --paper2 / --paper3 / --edge / --steel, --ink = light words), a gold main key; dark
  icons get a lighter steel tile. The suite checks it.
- UPRIGHT PHONES (v0.99.79, Mark: "too cluttered on Portrait Mobile"): the `max-aspect-ratio: 4/5` block in
  play3d.html keeps only mid-fight needs; `hud.runSheet` (pause) shows the rest; `hud.toast` queues (one at a
  time) when `hud.upright()`; `hud.banner` shows one at a time everywhere and waits for the boss card. The
  suite checks nothing overlaps at 402 and 360 wide: anything new on the HUD must pass it.
- THE POWERS (v0.99.80, Mark: "copy the same kind of like progression and their abilities, like the average
  archetypes"; docs/POWERS.md): `src3d/powers3d.js` (loaded after run3d) + `POWERS3D` in tuning.js OWN weapon
  levels, passives, cards and XP in 3D. `PC3.ARCH3D[key]` = a weapon's archetype + which of its fields each stat
  moves; `rollUps` / `upLines` / `rankWeapon(w, m, ups)` / `refit` (always recomputed from `w.base0` + `w.mods`:
  never edit a weapon's numbers directly); `evolveWeapon` keeps the build, stars to 5; `PC3.PASSIVES3D` (19, points =
  levels x rarity). WEAPONS' `lv` / `lvDesc`, WEAPON_LEVELS and PASSIVE_TUNE are now the 2D game's only. A NEW
  WEAPON: base in `nw(...)`, an ARCH3D row, `ARS.<key>`, a look in `drawPowers`, a sound `w_<key>` + LOUD, an icon.
- THE BIG MOVES (v0.99.81, Mark: "ultimate moves. Building them up"): `src3d/ult3d.js` + `ULT3D` in tuning.js.
  `run.ult` 0..1 = charging, 1..2 = saving for SUPER; `ultAdd` / `ultKill` (a budget) / `ultTick`; `castUlt` starts
  `run.ultA`, `STEP.<hero>` runs it, `drawUlt` draws it, `ultStop` puts size + camera back. Damage goes through
  `ultHit` (counted in ORDINARY SNACKS OF RIGHT NOW; bosses lose at most BOSS_CUT), never `hit`. HUD: `h-ult`, `ultCut`.
  R casts it; camera tilt keys are T / G. Names + lines: `PC3.BIG_MOVES`.
- FLAVORS + COMBOS (v0.99.82, Mark: "keep going"): `src3d/flavor3d.js` + `FLAVOR3D` in tuning.js. `PC3.FLAVOR_OF[weapon]`
  = spicy (shown as SIZZLY; SPICY is the snack RANK) / sticky / frosty / fizzy / crunchy. `run._fw` = the weapon a hit
  comes from (set in updateWeapons, updateShots, updateLobs; '' = no flavor): anything new that hits LATER than its
  weapon's step must carry it (`s.fw`). `hit` -> `flavorHit` (extra damage, starts a `combo`, may `flavorSet`); `e.holdT` =
  stands still; `drawFlavors` shows it. `PC3.COMBOS` (6), found ones in `pc3d.rec` `.combos` (the book: HOW TO PLAY).
  A NEW WEAPON also needs a FLAVOR_OF row (else crunchy) and, if slow or rapid, a CHANCE.
- WEAPON FUSION, THE BLENDER (v0.99.83, Mark: "the fusing of the weapons ... make sense the same way they do in"
  PokéBonk; docs/pokebonk_study/fusions.md): `src3d/fusion3d.js` + `FUSE3D` in tuning.js. `PC3.FUSIONS` (30, keys `fu_*`):
  `rcp` recipe / `cmb` + `mix` flavor mix / `flv` same flavor; `PC3.fusionOf(a, b)`; `run.fusePairs` / `fuse(p)` /
  `openBlender` / `blenderTick`. `W['fu_*']` and `ARCH3D['fu_*']` are NON-ENUMERABLE (loops over weapons never see
  them). A cast is built from `mover` / `zone` / `drop` / `blow` / `aft` in `run.fz` (cleared on a new zone), hits go through
  `smack` with a flavor. After changing one, measure it and set its `POW` (~1,000 crowd damage a second for two level 8
  parents). A NEW WEAPON needs a recipe (the suite checks). HUD: `fuseWindow`, `blendShow`; the COOKBOOK is `F.cookbook`.
  FILE LIMIT: the claude.ai page holds 512 files and the build is at ~509, so NEW ICONS go in
  `tools/art/pl3d/fusion_icons/` and ship packed in `src3d/icons3d.js` (`pack_icons.py`), not in assets/art.
- PHASE 6, MAIN STREET (v0.99.84, Mark: "start with Main Street"; MAP_DESIGN section 3): mainstreet3d `digH` / `hillH` +
  `MS.extras` (built walls; `D.buildExtras`, called again by main3d once the models exist), leafy trees (TREEB `oak`, 3
  variants, pink blossom in Old Town), `M.skyline` = sky3d's painted city horizon. HORIZON TEXTURES use `update(true)`: they were
  upside down on every stage from v0.99.67 to .83. BIG FRANK: moves `ropes` + `buns`, the arena wall is ring ropes on
  Main Street; after a SHOVE every boss follows with a real move (`B.shoved`); a boss between you and the camera is not drawn
  (`_bossHid`); lamps + floodlights there step aside (`Inst.stepsAside`). The five street snacks are sprites
  since v0.99.85 (Mark's picks; `snacks_pb.py looks` -> pick -> `anim` -> snack_picks.json -> `pack_snacks.py`, sheets go INSIDE
  src3d/snacksheets3d.js as data URIs, never as new files).
- PHASE 6, ADVENTURE PARK (v0.99.85): `src3d/builds3d.js` = every stage's BUILT landmarks (`PC3.Builds`; put the next stages' here,
  not in new files): `terrace` / `terraceH` (walled hills, 'stone' or 'rock' look, shared with Main Street), `park` (the
  coaster on `PARK.path()`, big wheel, windmill, balloon). A mesh with `.pcTick(t, dt)` is moved by `Builds.tick` in the run's
  draw. Give every landmark its OWN mesh (`flush(name)`), so what is off screen is not drawn, and use `boulder` for big rocks (20
  faces; a `ball` is 80). An ARMED sprite snack holds its weapon model (run3d draw). Recipe hook `RC.treeOf(x, y, s, pine, district)` = what grows where (TREEB `oak`, `fruit`). BROCCOLISK: moves
  `burrow` (`B.under` = untouchable, harmless, drawn as `dirtmound`) + `gust` (wind via kvx; the vine wall pricks), vine arena
  wall (`_awall.vines`). The arena wall goes see-through when the camera is behind it.
- PHASE 6, SWEET SUBURBS (v0.99.86): builds3d `suburb` + `SUB` (spots), the 'cake' look of `terrace`; `SUB.truck` (moved in its
  `pcTick`, which also brakes for / pushes the hero and hits snacks); models `houseBody` / `houseRoof` / `houseIcing` (house.ice) /
  `shopFront` / `bakeryTop` / `donutTop` / `cakeTop` (house.kind), `tramp` (the pads there), `gcandle`, `cakelayer`; `house.built` = drawn
  by builds3d. Recipe `skyline: 'roofs'` = sky3d's neighborhood horizon. COLOSSUS: moves `slices` (8 cones, `z.safe` green, never
  hits) + `layers`, party arena wall (`_awall.party`). An arena floor must keep red / gold / green zones readable. ITS FIVE SNACKS
  are sprites since v0.99.87; `frosting` is a HEAD only (pack_snacks `round_head`) and run3d draws nine `wormseg` sprites (`o.frame` =
  the colour) slithering behind it (Mark's big gummy worm: never arms or legs).
- PHASE 6, SUPER DUDE LABS (v0.99.87): builds3d `labs` + `LAB` (spots, `rail(s)`, `pylons()`, `ribs()`, `BELTS`: the belts' `pcTick` carries the
  hero + snacks); models `labBlock` / `labRoof` / `greenhouse` (house.tint 3) / `globe0-2` / `barrels` / `forklift` / `pallet` / `genset` /
  `bumper` / `bigcan`; `Inst.boxAside` = a building the camera is inside is not drawn; recipe `skyline: 'works'`. BEHEMOTH: moves `rows`
  (every other row, then the others; `B.boulders` with `.can`) + `jets` (`B.jA` spins; `B.jOn`), arena wall `_awall.arcade`. ITS FIVE
  SNACKS are sprites since v0.99.88 (Mech.snacks' painted rigs only show with ?sprites=0).
- PHASE 6, THE UNDERGROUND = THE KINGDOM OF LEFTOVERS (v0.99.88, DECISIONS F48; Mark had paused it for want of a concept): builds3d `under` +
  `UNDER` (spots, `houses()`, `junk()`, `train`); `seeThrough(mesh, x, z, r)` inside it fades a landmark the camera is in or behind; skyline
  'cave' = sky3d's rock dome (uniform `cave`) + cave wall ring, NO sky there ever; models `cans` / `bottles` / `binbag` / `fishbone` / `vent` /
  `bshroom` (its pads) / `cfork` / `cknife` / `cspoon` / `dish`. GLOOP KING: `tide` (one big `z.tide` zone, `z.dish` plates are safe) + `split`
  (`B.blobs`, `B.under` while split), arena wall `_awall.slime`. ITS SNACKS
  are sprites since v0.99.89 (F49, F50): `drip` = THE GNAWED DRUMSTICK, `stinky` = the cheese shooter (its `eshots` carry `stink`), `core` = the
  apple core pack; snack_picks.json takes 'drumstick:A' = another drawing under a game key. Every look must pass F51 (nothing suggestive).
- PHASE 7 PART 1, REASONS TO COME BACK (v0.99.90, DECISIONS F53): `src3d/goals3d.js` (PC3.Goals, loaded after front3d) + `GOALS3D` in
  tuning.js. Counters in `pc3d.rec` under `.g` (life, snk = pops by kind, evo, hero, done, day). GOALS (steps, claimed on `F.goals`),
  3 JOBS a day dealt from the date (`G.deal`; unclaimed ones are paid the next day; no streaks), MEDALS (`G.win`, `cur().fast` / `.medal`).
  The Run is only listened to (`after('kill', ...)` wraps); something new to count = `run.goal('name', n)`. `run.noGoals` turns it off. A
  new weapon / stage / hero needs nothing here; a new GOAL needs a LIST row + STEPS + an icon, a new JOB a J row + a JOBS entry.
- SUPER DUDE MARK (v0.99.91, DECISIONS F54-F56; outfit from his picture `concepts/mark_concept_sheet.png`, head by F56; art: `hero_hd.py` fronts / turn / anim x4
  -> `pack3d.py mark=hd` -> `portrait3d.py mark`). Weapon `grower` (powers3d `ARS.grower`, `growSnack(e, d, r, n, link, kb)`, `popSoon`,
  `popStep`; `e.grw` = steps grown), trait = `heroId === 'mark'` in popStep + the kill wrap, big move `STEP.mark` + `gfx.miniBills`, height = Danny's
  (`PC3.HERO_SIZE` could change one), fusion `balloon`. A pop never pops another by itself (it ran away to 6,000 damage a second). He is in PC.ROSTER only on the 3D page.
  A NEW HERO needs: art + portrait, front3d ALL_HEROES + ART3D_OVER, HERO_KIT / HERO_ABILITY / BIG_MOVES + STEP / HERO_GROWTH, heroCol, a weapon, the suite's hero lists.
- PHASE 7 PART 2, GROWING YOUR HEROES (v0.99.94, DECISIONS F57): `src3d/hero3d.js` (loaded after goals3d) + `HEROLV3D`, `SUIT3D` in tuning.js.
  HERO LEVELS: `PC3.HeroLv` (`of(id)`, `runXp`, `PERKS`), XP in `pc3d.rec` `.hx`; `run.heroPerks()` runs in setHero, once per `stats` object. A perk
  that a passive could overwrite has its own stat (`heroGuard`, `heroUlt`). Pages: `F.heroes` bar, `F.perks`. SUITS (v0.99.95, F58, F59: real parts, never a recolour): each one is a
  whole sheet `PC.ART3D[hero + '_s1' / '_s2']` (`hero_hd.py` SUITS -> `turn` -> 4 x `anim` -> `pack3d.py <key>=hd` (refuses missing directions, `suit_fig` keeps the
  hero's height) -> `portrait3d.py <key>` -> `pack_icons.py`); one state file per suit with `HD_STATE` when several run at once (20 jobs at most, some get DROPPED: check
  every direction). `PC3.SUITS[hero]` = names + light, `PC3.suitSheet(id, n)`, `run.suitDue / suitStart / suitStep / suitEnd` (run state 'suit'), `hero.sps[n]` = the bodies;
  always use `hero.sp / .w / .h / .anims`. Tests set `R.noSuit` / `R.noHeroLv`. FILE LIMIT: `build_itch.sh` leaves out the hidden heroes' sheets + skin_*.png (inside skin3d.js).
- PHASE 7 PART 3, CITY EVENTS (v0.99.96, DECISIONS F61): `src3d/events3d.js` (loaded after hero3d, it wraps the Run last) + `CITY3D` in tuning.js. One a zone from a
  shuffled bag (`cityBag`, `cityAt`, `cityTick`), `run.cityEv` = the one that is on, `STEP.<id>`, `cityStart(id)` / `cityDone` (the present) / `cityStop` (puts EVERYTHING back:
  call it from anything that ends a zone). `stageScript` waits while one is on. Damage from it = `cityHit` (no flavor, never sizes a boss). Hooks in run3d: `cityMove` (skid), `gravK`,
  `cityLand`, `piggyStep` / `drawPiggy`, `e.evY` / `e.evSq` / `e.slipT`. Big light rings must be dim (they add up to a white screen). Tests set `R.noCity = true`; stub `R.director` and
  nothing ticks. A NEW EVENT: a row in `PC3.CITY_EVENTS` + `CITY_IDS`, a STEP, SEC, its numbers, a test. NO HELPERS OR GROUPS ever (F60).
- PHASE 7 PART 3, DARES (v0.99.97, DECISIONS F62): the second half of `src3d/events3d.js` + `DARE3D`. `PC3.DARES[id]` (`king: true` = for the King), `run.dare = { m, ids, king, on }`,
  `dareOn(id)`, `dareTake`, `hud.dareWindow(ids, king, done)`; asked in the `enterPortal` wrap (`portal.asked`), won in `openPortal` (chests) / `bossDown` (gold). Windows made in other
  files use `PC3.HudKit`; `hud._ok` = Enter / Space. Tests set `R.noDare = true`; bots: `DARE=0..3`. QUICK START (F63): `POWERS3D.QUICK` + `run.quickStart(w, 'cd' | 'dmg')`. A NEW HERO:
  measure the first minute (snacks stopped by 60 s should be 60+).
- PHASE 7 PART 4, ENDLESS LUNCH (v0.99.98, DECISIONS F65): the last part of `src3d/events3d.js` + `ENDLESS3D`. `run.endless` (set by `endlessOn` in main3d go() from
  `pc3d.rec` `.endless`), a COURSE = `stageI`, `endlessStage(i)` = `PC3.STAGE_IDS` in turn; `nextStage` calls `setStage`, `victory` is wrapped (a portal in the arena, `portal.next`),
  `arenaT` stops the snacks' curves in the arena, the record is `.end` `{ t, k }` (`PC3.endlessBest`), never the stage records. Anything that reads `stageI` as "zone of 3" must
  think of courses. Bots: `ENDLESS=1`. EVERY WEAPON MUST HURT A BOSS (F66): `run.boss` is NOT in `run.enemies`; use `near` / `nearest`, or look at both (the suite checks all).
- PHASE 8, HOW IT FEELS + DANNY'S TIPS (v0.99.99, DECISIONS F67, F68): `src3d/feel3d.js` (loaded after events3d) + `FEEL3D`, `TIPS3D`. SNACK SLAM: `slamTry` (the slide key in the
  air), `run.slamA`, `slamLand`; `run.squash` (+ short, - tall) drawn by `drawSquash`; `feelCam` owns `cam.fov` during play. TIPS: `PC3.TIPS` rows (`when`, `say`, `mem`, `did`),
  run state 'tip', `hud.tipCard` / `tipClear`, seen ones in `pc3d.rec` `.tips`, off = `.tipsOff`. Tests + bots set `R.noTips = true` (else the run waits in state 'tip'). (The build was at 510 of
  511 files then; it is 221 since v1.0.9.)
- VERSION 1.0 (v1.0.0, DECISIONS F69, F70): EVERY PAGE + WINDOW FITS: pages = `.f-page > .ui-panel` capped to the screen, only the middle (`.f-hero`, `.f-shoplist`,
  `.f-how`, `.f-set`, `.f-stages`) scrolls; `F.fit` shrinks the main menu; `hud.menu` = `.h-menup` (`two` columns when wide); `hud.fitWin` shrinks cards + dares. The suite
  checks 9 pages + 4 windows at 6 sizes: a new page needs one of those middle classes. PRESS KIT: `itch/PAGE.md`, `itch/v1/`, `tools/press3d.js <out> <scene>` (GIF=1), `tools/cover3d.js`.
- v1.0.1 (DECISIONS F71-F73): MARK's SHOCKING POP (`popSparks` in powers3d, `SPARK3D`; first pops only, `q.l === 0`). A KING's fight: `camState.king` 0..1 (feelCam, `FEEL3D.KING`),
  class `h-king` on the HUD root, `.h-boss` under the name plate when wide. The arena wall is one-sided (seen from inside): never make it double again.
- v1.0.2 THE BUG SWEEP (DECISIONS F74): `PC.chunkHits` = collisions (own solids + neighbours' that reach in; `PC3.solidVer++` when a solid changes), `PC.chunkSolids` = who draws it.
  `run.clearField()` (new zone + King's warp) empties what weapons left behind + resets the "last time" clocks: a new weapon's list or clock goes in there. `run.kingDown` = you
  can not lose any more. play3d.html's first script keeps the save in window.name when storage is blocked (`PC_MEMSAVE`). `tools/monkey3d.js <hero> <stage> <sec> <seed> [E]` mashes
  everything through a whole run (MORT=1 = it can die).
- v1.0.4 IT DOES NOT CRASH (DECISIONS F76): ground tiles share `city._scr`; mech3d `shelve` / `Mech.wake` (atlases sleep as PNGs); `Imp.snap()` takes a flat picture again; main3d has
  the lost-graphics-card handling (`#gfxlost`) and `PC3.BlackBox` (`pc3d.live` = the note of a run going on, `pc3d.crash` = the last 3 deaths, `pc3d.lite` = MEDIUM graphics after one).
  Anything PAINTED at load must be repaintable in `onContextRestoredObservable`. Leave a run with `PC3.leave()`, never `location.reload()`. `tools/soak3d.js <hero> <seed> <W> <H> <wall sec>` =
  a whole drawn run with memory; `tools/cover_all3d.js w|b|h` = everything drawn once.
- v1.0.5 AN UPRIGHT PHONE (DECISIONS F77, F78; Mark plays on his phone in portrait, on the claude.ai page): judge everything at 402 x 874 first; the portrait camera stays as it is. `PC3.RunSave` (main3d): the run is kept in `pc3d.run`
  every 4 s and given back after a restart ("YOUR RUN IS SAFE!"). A NEW NUMBER THAT LIVES ON THE RUN AND MUST SURVIVE goes in its `NUM` / `OBJ` list; weapons keep every plain field, `mods`, `base0`,
  `parents`. `PC3.phone()` (?phone=1 / 0): ground at 1x, half size robot atlases, `SnackSprites.want` (only the stage's snacks), the suit 2 levels early. mech3d `seal(mat)` uploads an atlas AFTER it is
  painted. An update of the claude.ai page RELOADS every open copy. `PHONE=1 node tools/soak3d.js ...`.
- v1.0.7 THE LOGIC SWEEP (DECISIONS F80; tests group 'logic'): `addGold` keeps the change (`_gf`) and returns what you got; `PC3.runWon(run)`; `clearMarks(true)` keeps zones with `keep: true` (rocks);
  `Run.kingK(B)` scales a King's shots; `Run.roleDmg()`; `_scT` = one scripted beat per 5 s; `PC3.evoRec(key, rec)`; an EVO3D row may hold only what differs; `PC.audio.wake()` on every tap; RunSave also keeps the
  dare, used shrines, the blender, and the next course while you rest after an ENDLESS King. Water meshes have alphaIndex 1 / 2 (warnings draw on top). `PHONE=1 RELOAD=70 node tools/monkey3d.js ...` = restarts at random.
- v1.0.8 THE CLEANUP SWEEP (DECISIONS F81; tests group 'care'): WHAT YOU EARNED COMES WITH YOU: `lootAlong(x0, y0, to)` + `chestsBy(x, y)` (zone portal, King's warp), `sweepUp()` (a win counts what
  is left on the ground); anything new that drops loot must survive both. RunSave also keeps `ch` (chests, `_owed` = the one whose window is open), `owe` (miniboss, giant, city event), and lets go of a run it can not read.
  `Soup` shapes are numbers only (`VertexData`, never a mesh); `S.rock` = a 20-sided ball. HOTPLATE is built in idle time or under the loading card (`mechRig`), a horizon when first shown (`Sky.ringOf`). NEVER read
  `clientWidth` / `offsetWidth` in a frame: use `PC3.viewW` / `viewH`. The outline's depth pass takes `getCustomRenderList`, never a `renderListPredicate`. A flag's files load only with the flag (play3d.html list).
- v1.0.9 (DECISIONS F82; tests group 'v109'): THE DOWNLOAD IS THE 3D GAME ONLY (221 files, 24 MB zipped): `tools/keep3d.js` takes the 2D game out of the BUILD (never the project: `index.html?classic=1`, its art,
  music and suites stay here). It keeps what the 3D code NAMES: a picture key must appear as a literal or as `'prefix_' + x`, and music only through `startMusic('set')`, or it will be missing from the build. There is room for
  new files again. THE SOUND KEY: `PC3.soundFlip / soundMode / soundLabel` (sound3d.js, `pc3d.vol`). BIG FRANK is round: `Soup.lathe(profile, sides, col)` + `limb(col, w, h, end)` in models3d.js; use them for round shapes.
- v1.1.0 STAGE 7, SNOW CONE PEAK (DECISIONS F83; tests group 'snow cone peak'): all of it is in `src3d/peak3d.js` (spots `PC3.Builds.PEAK`, models through `PC3.ModelKit`, landmarks `B.peak`, the recipe, `iceAt`): the pattern for a
  next stage = ONE new file + rows (ENEMY_DEFS, LOOK, EXTRA, STAGE_DEF, STAGES, city3d KEYS, fx3d crumbs, sound3d tune, sky3d RINGS). ICE: `Run.iceMove` + `ICE3D`; the sled: `PK.ride`, `run.sledT`. KING YETI: moves `avalanche`
  (`B.boulders` `.snow`), `bellyslide` (st 'ropes'), `icicles` (fx 'ice'), `freeze` (a hazard of kind 'ice', no damage), arena wall `_awall.ice`, never tinted gold. PIXELLAB: out of pictures it silently spends Mark's dollars: read `/v2/balance` first.
- SLOTS (v0.99.59, Mark: "Yes 5 and 5"): 5 weapons + 5 passives in 3D (`tuning.js`
  SLOTS3D); the 2D Snack Attack keeps 6 + 6.
- Runs are three zones of 3:00 (ZONES3D; it was one 7:00 run) (`tuning.js` ARCADE3D: the 15:00 schedule on a faster stage
  clock) and weapons EVOLVE from chests like Snack Attack (v0.84.2).
- Test with WebGL ON (`--use-angle=swiftshader`); `?dev=1` gives
  `PC3.devWarp(sec)` and the `PC3.botStick` hook.

## Decisions

`docs/DECISIONS.md` is the record of every decision Mark has confirmed (and
what was tried and dropped). Read it before changing anything he has signed
off; add to it when he confirms something new.

## Build the itch upload

`tools/build_itch.sh` -> `dist/portion-control-<version>-itch.zip`. Mark also
plays the claude.ai page https://claude.ai/artifact/6qeCV5Bjz9KDm5vU8kLSNp:
after every ship, unzip the build and republish the files that changed (git
diff since the last published version) to that same URL, with `index.html`
as the page.
