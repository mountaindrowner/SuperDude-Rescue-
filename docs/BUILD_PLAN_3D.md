# Portion Control 3D: full build plan

From the Main Street 3D preview to a full game on the level of Megabonk and
Vampire Survivors. Written 2026-12-01 after Mark's v0.84.2 playtest (updated the same day
with his Megabonk playthrough notes, section 2b):

> "It played pretty well. I would like more effects, more intentionality
> with the abilities, so that they look cooler, better sound effects and
> stuff. And Big Frank needs some work. He's just too rigid and square...
> some more round shapes... He's also way too strong, but I guess that's
> the point... Let's work on a full build plan to getting this game to a
> fully realized full game like you would see in Megabonk or Vampire
> Survivors."

How to use this file: phases run in order; each phase lists its
deliverables and an **acceptance** line that says how we know it is done.
Sizes are in working sessions (one session is roughly one of today's long
build turns). Mark's open decisions are in section 2; nothing past Phase 1
should start until they are answered.

## 0. North star: PokéBonk's formula, our own game (Mark, 2026-12-23)

> "Pokebonk is basically the perfect game. I love exactly what it does and what it's trying to do, and I need
> you to try to execute that with our own game ... The same kind of formula. We're not copying, but more like an
> homage. We're being inspired ... using it to perfect our game. I don't want it to feel like it's a Pokemon
> clone, but I do want it to learn from the architecture and the concepts, the mechanics, the things that are
> not copyrightable." (Mark, 2026-12-23)

The rules for using it are at the top of CLAUDE.md and in DECISIONS V0. Every phase is judged by two questions: does it do what
PokéBonk does this well, and is it unmistakably Super Dude Danny?

**Measured against it, 2026-12-23** (docs/pb_compare/ was written on v0.99.64; this list was checked in the v0.99.90 code):

| PokéBonk has it, we do not yet | Our version | Phase |
| --- | --- | --- |
| ~~Each character grows the more you play them~~ | HERO LEVELS | DONE v0.99.94 |
| ~~Your character EVOLVES in the middle of a run, with a big show~~ | SUIT UPGRADES | DONE v0.99.94 |
| ~~Allies you win join the fight~~ | none: DROPPED, Mark does not want helpers or groups (F60) | never |
| ~~Harder-on-demand, paid in loot~~ | DARES | DONE v0.99.97 |
| ~~Surprise events that change a whole zone for half a minute~~ | CITY EVENTS | DONE v0.99.96 |
| ~~Endless mode~~; a daily twist, the same for everyone | ENDLESS LUNCH (the daily twist is DROPPED, F64) | DONE v0.99.98 |
| Characters, items and maps are EARNED | ask Mark (F53, 14.4) | 7 |
| ~~A coach that teaches as you play~~ | DANNY'S TIPS | DONE v0.99.99 |
| ~~Slam down from a jump; the hero squashes and stretches; the view widens with speed~~ | SNACK SLAM + the same feel | DONE v0.99.99 |

Done in its spirit already: zones + time of day, sprite crowd, director, powers + rarities, fusion, flavors + combos, big moves,
kill streak, boss rulebook, sounds, UI, sky + outline + terraces, goals + daily jobs + medals.

### Where it started: a Megabonk homage (Mark, 2026-12-01)

> "I wanted to really resonate with Megabonk. I wanted it to feel like an
> homage to Megabonk."

Every phase is judged against this: when someone who loves Megabonk plays
Portion Control 3D, it should feel like a love letter to it. **Homage, not
a copy**: we take the feel, the pacing and the kinds of systems; the world,
characters, names, art, maps and music stay ours (Super Dude Danny, Adventure
City, the snack flood). No Megabonk assets, names or levels, and no
decompiled code.

**The Megabonk signature scorecard** (what makes it feel like Megabonk, and
where we stand):

| Signature | Status | Where |
| --- | --- | --- |
| Wide, almost fisheye camera, ~45 deg behind, free rotation | done (v0.85.0) | Phase 1 |
| Low-poly world + pixel art together, crisp vibrant colours | done (pixel Danny, low-poly snacks, pixel city) | Phase 1 |
| Big pop-out numbers, glowing gems | done (v0.85.0) | Phase 1 |
| Enemies rise out of the ground; crowned elites | done (v0.85.0) | Phase 1 |
| Chest window: shake, roulette, reveal | done (v0.85.0) | Phase 1 |
| 3-offer level-up panel taking most of the screen | done (v0.85.0) | Phase 1 |
| Death cinematic; low-health music slows and distorts | done (v0.85.0) | Phase 1 |
| Flashy abilities with trails, rings, explosions | done for 5 weapons (v0.86.0) | Phase 1-2 |
| Boss with readable tells (golem-style timed mini-boss) | done v0.98.0: two timed minibosses a stage (Big Frank, Pretzel Crusher) | Phase 1, 3 |
| Exploding enemies that LAUNCH you; red-circle ranged attackers | done (v0.87.0: Fizz Bomb, Sauce Slinger) | Phase 1d |
| Lots of punchy sound on everything, driving rock/synth music | done v0.99.0 (live rock/synth score that follows the action; 13 new SFX, stereo panning, gem streak pitch) | Phase 1 (SFX), music later |
| MOVEMENT that feels great: sprint, slide, bunny hop / jump pads, climbing slopes | done (v0.87.0: sprint, slide, double jump, jump pads, rooftops; v0.88.0: ramps) | movement pass |
| Big open maps with SECTIONS, slopes, draw distance, explore for loot | done v0.88.0 (9x9 bounded district, 5 sections, ramps, scaffolds, entry toasts); v0.94.0 minimap + MAP; v0.95.0 terraced terrain in the park + plaza | Phase 3 |
| Charge shrines (stand in the zone, pick 1 of 3 stat boosts) | done v0.88.0 (6 shrines, 20% golden = legendary) | Phase 4 |
| Challenge shrines (summon a marked horde for loot) | done v0.88.0 (4 shrines, marked horde, chest reward) | Phase 4 |
| Chests that cost gold (rising price), pots and breakables everywhere | done v0.89.0 (~40 chests, 12 gold +8 each; ~270 pots) | Phase 4 |
| Rarity tiers on upgrades (common to legendary), stat-heavy builds | done v0.89.0 (5 tiers, bonus stat per card, luck shifts odds) | Phase 4 |
| Many weapons + "tome"-style stat books + stacking items | ALL 23 weapons in 3D (v0.99.1) + 10 passives + 21 stacking ITEMS from chests (v0.99.2) | Phase 2, 4 |
| Boss portal you choose to enter; final swarm if you wait | done v0.90.0 (portal at 4:00, KING FRANK arena = the win, FINAL SWARM at 7:00) | Phase 4 |
| Character select: rank, runs, one-line sheet, start kit, skins; quests unlock heroes | done v0.93.0 (all 6 heroes playable with their 3D kits); quests later | Phase 2, 5 |
| Menu over a blurred live 3D scene; fade + load + teleport-in start | done v0.92.0 (front3d.js) | Phase 5 |
| Difficulty tiers per map, overwhelming by design | done v0.92.0 (TIER 1-3); v0.98.0 tiers = 1/2/3 stages, exponential final swarm | Phase 4, 7 |

**Recommendation:** the biggest Megabonk feelings still missing are
MOVEMENT (sprint, slide, jumps, slopes) and OPEN MAPS WITH SECTIONS. Both are
scheduled late (Phases 3-4); consider pulling a movement pass forward to
right after Phase 1, because it changes how every other system feels.
**Mark agreed (2026-12-01): a MOVEMENT PASS comes right after Phase 1** -
sprint, slide, jump pads, ramps and reachable rooftops on Main Street -
before Phase 2.

---

## 1. Where we are (v0.84.2)

| Area | 3D today | Already built in 2D (reusable) |
| --- | --- | --- |
| Stages | 1 (Main Street, endless street grid) | 5 maps with painters: Street, Park, Suburbs, Labs, Underground |
| Run | 7:00 clear + overtime, waves/events from `tuning.js` | Same schedule (15:00) |
| Hero | Danny (8-direction pixel sprite) | 6 heroes with kits and growth; PixelLab has 8-dir Danny only |
| Weapons | 5 (resizer, blaster, whisk, salt, ketchup) + 5 evolutions | 23 in the Snack pool + hero kits, 22 evolutions |
| Passives | 9 | 13 incl. luck / growth / greed / soup |
| Enemies | 5 snacks + elites (low-poly) | 25 snack types across 5 rosters |
| Bosses | Big Frank (blocky, charge + stomp ring) | 5 district bosses with scripts |
| Meta | Gold goes to the Snack wallet | Shop (19 PowerUps), 41 achievements, unlocks, hero shop |
| Feel | Basic sparks, rings, decals, synth SFX, damage numbers | VFX toolkit (`docs/VFX_DNA.md`), 26-voice SFX table (`docs/SFX_VOICES.md`) |
| Front end | One start card + results card | Full Phaser menus |
| Tests | Kiting bot scripts in scratch | `snack_acceptance.js` (78), `story_bot.js`, `snack_bot.js` |

The 3D mode reuses the 2D game's data and rules almost everywhere, which is
why it moved fast. The plan keeps that: **one rules layer (`src/snack/`),
two renderers**, until Mark decides otherwise.

## 2. Decisions for Mark (answer before Phase 2)

1. **Does 3D become THE Snack Attack?** Recommended: yes. 3D replaces the
   2D survivors mode for new players, 2D stays as "Classic" until 3D has
   all five stages, then retires. Story mode stays 2D.
2. **Run length.** 7:00 per stage (current) with an optional endless after
   the clear, or Megabonk's structure (timer, then a boss portal you choose
   when to enter). Recommended: keep 7:00, add the portal choice in Phase 4.
3. **Hero art.** All heroes as 8-direction pixel sprites like Danny
   (consistent with the call on Danny). Cost: roughly 60 to 120 PixelLab
   generations per hero for walk + a cast/attack + a hurt pose.
4. **Difficulty target.** Who should clear Main Street on a first try: a
   kid, or a skilled player? This sets Phase 7 balance targets.
5. **Platforms.** Phones first (touch) and desktop (keyboard, gamepad)?
   Gamepad support is cheap with Babylon and worth it.
6. **Price / release.** Free on itch, pay-what-you-want, or paid 1.0.


## 2b. Megabonk reference: Mark's playthrough notes (2026-12-01)

Mark played Megabonk in a browser and called out what makes it work. These
notes are the quality bar for every phase below. (Mechanics are from his
play and public guides; we do not use decompiled code or assets.)

**Presentation**
- Crisp menu over a blurred, live 3D scene with a slow camera bob; PLAY in
  the centre, settings, language.
- Character select: a limited starting roster you unlock over time; a side
  panel with rank, runs played, a one-sentence description, the starting
  active ability and passive; skins along the bottom.
- Map select shows your high score, the difficulty tier, challenges.
- Confirm: fade out, loading screen, music starts, the hero teleports in
  and "pops out".
- Camera: about 45 degrees above and behind, a WIDE field of view (almost
  fisheye), free rotation. Wide open spaces read better than tight
  streets: our city should be less dense.
- Strong, vibrant colours; big pixel-font numbers that pop; low-poly
  everything with pixel textures you can see (sharp, not smooth). Low-poly
  3D plus 2D pixel art together is part of the charm.
- Death: the camera zooms in, the hero falls over, everything fades to black.
- Low health: the music slows down and distorts.
- Music: driving rock / synth, drums, Castlevania-like energy.

**Level-ups and chests**
- XP tiers: each level takes a bit longer.
- Level-up takes about 80% of the screen: 3 offers, very plainly worded,
  big numbers.
- Chest: a window opens with the chest shaking (sound), you press it, a
  roulette of items flickers, it opens with an effect, the item shows what
  it does, you take it.

**Combat and enemies**
- Abilities are 3D effects with real presence: a fireball is a flaming orb
  trailing rings of fire. Lots of sound on everything.
- Gems glow (luminous), not just little crystals.
- Enemies rise out of the ground to spawn. Simple, readable designs.
- Distinct enemy types: bugs that EXPLODE if you stay close too long (and
  launch you, which is fun), ranged enemies that drop red danger circles,
  heavies. Stronger enemies wear a CROWN over their heads.
- Enemy mix depends on the map section and your level.
- A timed mini-boss (the Stone Golem) with its own effects.

**The map**
- Distinct sections (ruins, zombie area, golem area), each with its own
  challenges and loot, so you are encouraged to explore.
- Not a flat plane: slopes and ramps to go up and down.
- Good draw distance, low detail.
- Charge shrines: stand in the coloured zone for a few seconds, pick 1 of
  3 stat boosts (golden shrines: legendary only).
- Challenge shrines: summon a horde (marked with icons), clear it for loot.

**What this means for us (folded into the phases below)**
- Phase 1 grows: wide FOV + 45 degree camera, pop-out pixel numbers,
  glowing gems, the chest roulette window, the 80% level-up panel, spawn
  from the ground, death cinematic, low-health music effect, elite crowns,
  the exploding bug and the red-circle ranged snack.
- Phase 3 grows: maps become bounded districts with SECTIONS and slopes,
  wider and less dense than today's street grid, each with a timed
  mini-boss; a NEW, more unique city-food roster.
- Phase 4 keeps charge and challenge shrines as the first interactables.
- Phase 5 follows the menu flow above step by step.

**Asset pipeline option: Tripo3D (Mark has credits).** Tripo's official
API has a P series made for low-poly output (text or image to model). The
pipeline would be: Tripo generates an enemy or boss from our concept
sprite, Blender (the `bpy` module, already proven here) cleans it up,
bakes colours to vertex colours and splits limbs for animation, then
exports into the same thin-instance format the snacks use. Needs: Mark's
Tripo API key (the API may bill separately from website credits) and
network access for this environment to the Tripo API host.

## 2c. Megabonk reference: the map + stage script (Mark, 2026-12-01)

Mark shared a Megabonk map screenshot and the community wiki's "Maps &
stages" page (game v1.0.69). Reference only: numbers and structure to aim
for, never names or assets.

**The map screen**: a full-screen MAP window (green title bar, red close X,
N and S compass marks). The world is TERRACED TERRAIN, not streets: big
irregular plateaus, lighter = higher, black = the lowest pits. Icons: ~40
chests (yellow), ~45 pots (white dots), ~6 charge shrines (green
diamonds), red hearts, a pink square, a blue double chevron, the player as
a blue arrow.

**Maps and tiers**: Forest and Desert have 3 stages (10:00, 9:00, 8:00);
Graveyard is one 16:00 stage. Tier N plays stages 1..N, then a final-boss
map. Tier scaling: enemy HP x0.80 / x0.95 / x1.05, damage x0.75 / x0.95 /
x1.10.

**The stage script** (stage 1): start enemy; 3:00 miniboss (30 s);
4:00 swarm event (30 s); 7:00 stronger swarm (30 s); 8:00 miniboss; 10:00
FINAL SWARM. A new enemy type joins every 60 s. Two minibosses per map,
drawn without repeats. During a swarm event normal spawns stop; during a
miniboss they slow to 25%.

**Crowd size**: (5 + 200 x stage progress) x (1 + 0.7 x Difficulty + 0.4 x
stage index) x enemy amount; hard cap 550. Run timer: enemy HP +10% and
damage +2.8% per minute, carried across stages.

**Final swarm**: starts when the stage boss dies or the timer ends. Enemy
HP + (4^minutes - 1), damage + (2^minutes - 1); swarm spawns x1.3 HP, x1.2
speed; target 2.5 per second of swarm, cap 400 then 300; the swarm enemy
upgrades on a clock (0:00, 1:00, 6:00, 12:00).

**Graveyard extras**: a balance shrine (one stat x2, one x0.5), coffins
(boss fights), 22 gravestones (+10% XP, +5% difficulty), 1.5x chests,
2x shrine slots, pumpkins instead of pots, 4-8 microwaves.

## 2d. Megabonk reference: weapons (2026-12-01)

Mark: "make sure that we're taking a lot of notes from Megabonk when it comes
to weapons... how they work, and especially in the 3D environment, their
stylistic choices, the way that they use their effects". From public guides
(thegamer.com, megabonk.org, the fandom wiki), and Mark's own notes:

**Archetypes** (their weapon -> what it does): Bone (bounces between
enemies), Bow / Sniper (piercing shots; the sniper can be aimed), Shotgun
(close spread), Firestaff (fireballs that explode on impact), Rocket
(homing missiles), Chunkers (orbiting rocks), Bananarang (thrown, comes
back), Axe (spinning throws, area damage), Sword (a slash through a crowd),
Lightning Staff (zaps that bounce target to target), Space Noodle (a tether
that hurts everything between), Aura (a constant 360 damage field),
Frostwalker (freezes around you), Flamewalker (a fire trail behind you),
Black Hole (pulls enemies in), Tornado (knocks back), Poison Flask (area
damage + poison), Mines (explode when enemies come close), Aegis (blocks
hits, sends out shockwaves). Upgrades raise one STAT at a time (damage,
count, size, speed, bounces, knockback, crit), and the offer's rarity is
shown by its border colour (we do this since v0.89.0).

**Style rules we follow for every 3D weapon**:
1. Every projectile is a chunky low-poly object with a GLOWING core and a
   TRAIL (fireball = an orb trailing rings of fire).
2. Every impact pops: a ring, sparks / crumbs, a big pop-up number.
3. Area weapons show their area on the ground (a ring or a field) so you
   can read what they cover.
4. Evolved forms are bigger, louder and change colour (purple / gold).
5. Effects are additive glows in saturated colours; shapes stay simple and
   readable even in a crowd of 300.

**Our 13 Snack weapons mapped to those archetypes (v0.99.1)**: JAWBREAKER =
the bouncer, PIZZA CUTTER = the returner, TOASTER ZAP = chain lightning,
GREASE TRAIL = the fire trail, PINEAPPLE GUARD = the shield that bursts when
you are hit, FREEZE RAY = frost shots, VORTEX MIXER = the black hole,
SPRINKLE SWARM = homing missiles, SKILLET SWING = the sword slash, ESPRESSO
CANNON = the charged sniper shot, MICROWAVE BEAM = a sweeping beam, FRIDGE
WALL = the barrier, THE GIZMOTRON = a companion drone.

## 2e. Megabonk reference: map style (2026-12-01)

Mark: "Let's study maps from Megabonk and have similar styles. Same with
enemies later." Public sources (fan wikis, reviews; the wiki pages
themselves are blocked from our build environment) + Mark's map screenshot:

- Forest: "hills, valleys, trees, medieval structures", "lush woodland,
  medieval ruins, and significant verticality"; its in-game line is "A green
  place full of trees, birds, and great vibes". Desert: sandstorms that hide
  enemies. Graveyard: a dark cemetery with crypts, tombstones and coffins.
- Map edges are dressed as tree lines / forest ridges, not walls.
- A "minimalist low-poly" look: simple models and textures so 300+ enemies
  stay smooth; bright, saturated colours.
- Mark's screenshot: the terrain is GRID-ALIGNED, BLOCKY plateaus (lighter =
  higher, black = the lowest pits) with sheer cliffs; a player complaint
  even mentions "ramps with sharp corners and walls".

**What we built (v0.99.4)**: blocky terraces on a 128 px cell grid (whole
levels, neighbours never more than one level apart, ramp cells between
levels, locked flat around shrines / portals / the arena / the start /
ponds); cliffs are REAL for the player (a step up blocks you unless you
double hop or take a ramp; ledges drop you); park RUINS (stone pillars +
broken walls you can stand on); the park edge is a raised FOREST RIDGE with
two rows of pines.

**Still to borrow**: enemy design (Mark's "same with enemies later"), a
per-stage weather event like the Desert sandstorm, crypt / coffin style set
pieces for a spooky stage.

## 2f. Megabonk reference: enemies (2026-12-01)

From the wiki page Mark shared (2c), public guides (fextralife, megabonkwiki,
TV Tropes) and Mark's notes. Forest: Goblin, Strong Goblin, Goblin Tank,
Golem, Slime, Bee, Boomer Spider. Desert: Mummy (+ Tank, Ancient), Scorpion,
Dusty Skeleton, Tumblebone, Wisp, Cactus Shooter. Graveyard: ghosts that
"float through walls". Roles we read from them: basic RUSHERS; STRONG /
TANK versions of the basics; scorpions that "dart around in groups of three
to five" and poison on hit; FLYERS (bees, wisps, ghosts) that ignore walls;
EXPLODERS (the boomer spider; Mark: "bugs that explode... and launch you");
SHOOTERS + area denial (cactus; Mark: "red circles"); ROLLERS ("roll across
the screen in semi-random patterns"); SPLITTERS (slimes). Also: a new type
joins every minute; simple readable designs; elites wear crowns; enemies
rise from the ground (Mark's notes).

**What we built (v0.99.5)**, each with a Main Street / Adventure Park
version: GUMMY BEARS (darter packs of 4: dash, pause, dash; a bump makes you
STICKY, 30% slower for 1.6 s), GUM BUBBLE / BUZZ BERRY (flyers at head
height, weave, ignore walls + cliffs; a hop does not dodge them), MUSTARD
SQUIRTER / CORN COB (keep a distance, glow, fire a straight blob you can
hop over), CHEESE WHEEL / GRAPE BUNCH (split into three fast little ones),
ROLLING MEATBALLS / COCONUTS (lines of six roll across your path every
~35 s from mid-stage; hop or blast them), ARMORED snacks (a helmet, x4 HP,
bigger, slower, hard to shove; ~6% late in a stage). They join on the stage
clock: darters 1:00, (fizz 2:00), flyers 2:30, shooters 3:20, (slingers
4:00), splitters 4:30, rollers 5:00, armor 6:00 (stage time; the 3D run
clock is ~2.1x faster). Sections lean their own way.

## 3. Phases

### Phase 1. Game feel: effects, sound, Big Frank (Mark's asks) - 3 to 4 sessions

The goal: every ability reads as a deliberate, satisfying thing, and Big
Frank feels like a boss, not a box.

**1a. 3D effects kit** (`src3d/fx3d.js`), built on the VFX DNA laws
(stacked additive glows, pooled effect data drawn by one layer, motion over
resolution):
- Additive glow sprites and soft circles (the 3D version of the five-band
  heat bed), trails behind fast shots, muzzle flashes, impact bursts with
  debris, ground scorch/splash decals that fade, rising sparkle on pickups.
- **Hit stop** (2 to 4 frames on heavy hits and kills of elites), tuned
  screen shake by event size, enemy hit flash plus knockback squash,
  **crit** hits with a bigger, gold, bouncing number.
- Kill feedback: low-poly pieces that tumble and fade (snack "crumbs" in
  the snack's colours) instead of only the squash-pop.
- Level-up moment: a burst ring, a short slow-mo, a gold pillar.
- Acceptance: a strip of 8 frames per effect reviewed with the
  fresh-reviewer loop (method from claude-3d-character-skill); 60 fps budget
  held with 300 snacks in headless measure (logic + submit under 5 ms).

**1b. Abilities with intent.** Each weapon gets a signature look and sound,
and its evolution looks clearly upgraded:

| Weapon | Base look | Evolved look |
| --- | --- | --- |
| Resizer Ray | cyan bolt with a shrink-ring trail; target briefly squashes | MEGA RESIZER: thick triple beams, piercing streaks, shrink pulses |
| Portion Blaster | crumb cone with a muzzle puff | BUFFET BLASTER: full 360 ring of plates and crumbs, shockwave decal |
| Whisk Cyclone | spinning whisks with wind streak arcs | TORNADO WHISK: a visible funnel with debris orbiting |
| Salt Shaker | crystalline ring with sparkling grains | SEASON STORM: wide glittering vortex, flakes on hit snacks |
| Ketchup Artillery | arcing bottle with a drip trail, splat crater | CONDIMENT STORM: barrage with mustard + ketchup puddles |

- SFX: port the 26-voice table (`docs/SFX_VOICES.md`) to the 3D page with
  stereo panning by screen position and distance falloff; follow its
  anti-cacophony rules (voice caps, ducking under the boss). Add footsteps,
  hop and land, chest open fanfare, evolution sting, level-up jingle,
  low-health heartbeat.
- Acceptance: Mark can name each weapon with his eyes closed by sound, and
  with sound off by its silhouette.

**1c. Big Frank rebuild.**
- Round shapes: a capsule-shaped sausage, a rounded bun (half-cylinder
  pieces with bevels), round fists and feet, a big round mouth with teeth.
  Built with higher-segment rounded primitives (still low-poly, flat
  shaded) and reviewed with the fresh-reviewer loop against the 2D Frank.
- Life: squash and stretch on steps and landings, jiggle (spring) on the bun
  and mustard, an anticipation crouch before every attack, a "hurt" recoil.
- Moves with clear tells (a red ground marker, a wind-up sound): charge,
  hop-stomp ring (jumpable), mustard spray cone, hot-dog minion summon.
  Phase 2 at half health (faster, angrier colours).
- Strength: keep him a survive-it boss that is very strong, but make every
  hit avoidable and add **damage windows** (he is dizzy for 2 s after a
  charge into a wall). Show his attack pattern so deaths feel fair.
- Acceptance: a kid can name what each tell means after one fight; bot
  measures: no unavoidable damage (every hit preceded by a 0.6 s+ tell).

**1d. Megabonk feel items** (from section 2b): wide FOV and a 45 degree
camera; big pop-out pixel numbers; glowing gems; enemies rise out of the
ground; elite crowns; the chest window with a shaking chest and an item
roulette; the level-up panel at about 80% of the screen with 3 plainly
worded offers; the death cinematic (zoom, fall, fade to black); music that
slows and distorts at low health; two new snack behaviours (an exploding
"fizz bomb" that launches you, and a ranged snack that drops red danger
circles).

### Phase 2. Content parity with Snack Attack - 5 to 7 sessions

- **All 23 weapons** in 3D, built archetype by archetype
  (`docs/ABILITY_ARCHETYPES.md`): orbiters, projectiles, auras, zones,
  summons, beams, lobbed. Each uses the Phase 1 kit, has its 3D evolution,
  and keeps its 2D numbers from `tuning.js`.
- **All passives** (13) and the PowerUps shop effects (already applied).
- **Heroes**: Victoria, Josh, Kevin, Carlos, Nayah as 8-direction pixel
  sprites (PixelLab v3 from their shipped sprites, the same pipeline as
  Danny) with their starting kits and growth (`HERO_GROWTH`).
- Achievements and unlocks wired to 3D events (`snack/achievements.js`).
- Acceptance: a port checklist with one row per weapon (look, sound,
  numbers, evolution) all green; the acceptance suite extended with 3D
  tests (below).

### Phase 3. Worlds: five stages and their bosses - 6 to 8 sessions

**Status (v0.99.8):** ALL FIVE STAGES done in 3D: MAIN STREET, ADVENTURE PARK, SWEET SUBURBS,
SUPER DUDE LABS, THE UNDERGROUND (stage system, per-stage records, each stage built for 3D
with its snacks + boss). Next: per-stage weather events, unique boss move sets.

- 3D versions of Adventure Park, Sweet Suburbs, Super Dude Labs and The
  Underground from their existing painters (the same trick as Main Street:
  painted ground plus extruded solids), each with its low-poly props.
- Each stage's five-snack roster as low-poly models, and its boss rebuilt
  with Phase 1 quality: The Broccolisk, Layer Cake Colossus, Vending
  Behemoth, The Gloop King.
- Stage identity: lighting and fog colour per stage, ambient particles
  (leaves, sprinkles, sparks, drips), stage music sets (already exist).
- Maps become BOUNDED districts with sections (for Main Street: downtown
  blocks, a park strip, a construction site with ramps, rooftops), slopes
  and wide open spaces (less dense than today), a timed mini-boss per map.
- A new, more unique city-food enemy roster with real behaviours
  (exploders, shooters, chargers, splitters), designed for readability.
- Acceptance: each stage clearable by the bot with a mid build; 60 fps
  target held per stage.

### Phase 4. The Megabonk layer: systems that make runs deep - 5 to 6 sessions

- **Movement depth**: sprint, a slide, a double hop or jump pads; ramps and
  rooftops you can reach (vertical play is Megabonk's signature).
- **Interactables**: shrines (stand in to charge a buff), gold-cost chests
  with rising prices, breakable pots and crates, a merchant, secret rooms.
- **Rarity tiers** on level-up cards (common / rare / epic / legendary with
  bigger numbers), rerolls, skips and banishes in 3D (already in 2D data).
- **Items**: stacking passive relics found in chests (Megabonk items /
  VS relics), each with a visible effect.
- **Run structure**: after the clear, a boss portal you choose when to
  enter; endless mode; difficulty tiers per stage (Tier 1 to 3) and the
  TOUGH CROWD curse.
- **Quests**: per-hero and per-stage challenges that unlock content.
- Acceptance: three bot builds (glass cannon, tank, area) all viable;
  runs differ meaningfully by build.

### Phase 5. Front end and meta - 3 to 4 sessions

- A 3D main menu (Danny on a rooftop, the city behind), hero select with a
  turning preview, stage select with tier, the PowerUps shop, an unlock
  tree, achievements, a collection/bestiary.
- Run summary like VS: damage per weapon, kills, gold, time, best.
- Settings: graphics quality (render scale, fog, crowd cap), audio
  sliders, camera sensitivity and invert, control remap, reduced flashing.
- Save: the Snack profile (separate save, try/catch storage), with
  export/import for moving devices.

### Phase 6. Performance and platforms - 2 to 3 sessions

- Phone budget: auto quality (render height 400 to 540, crowd cap,
  shadow count), measured on a real mid-range phone, not only headless.
- Babylon size: ship a minified build (the vendored UMD is 6.8 MB) and
  measure load time on mobile data.
- Gamepad (Babylon gamepad manager), keyboard remap.
- Offline-capable itch build; version check already exists.

### Phase 7. Balance and QA - ongoing, 2 dedicated sessions

- Port the bot harness to a committed `tools/snack3d_bot.js` (kiting, card
  policy, metrics per minute) and a `tests/snack3d_acceptance.js` (boots,
  every weapon fires, evolutions trigger, boss spawns, clear, overtime,
  results, no page errors) that must pass before every ship, like the 78.
- Balance targets from Mark's difficulty answer; curves stay in
  `tuning.js` with VS reference values beside them.
- Kid-safety and accessibility pass (text, flashing, colour-blind-safe
  telegraphs).

### Phase 8. Launch - 1 to 2 sessions

- itch page refresh (`itch/PAGE.md`): new screenshots and a short gameplay
  GIF of the 3D mode, credits, version 1.0, a "what's new" post.

## 4. Order and rough total

| Phase | Sessions |
| --- | --- |
| 1 Game feel (effects, abilities, sound, Big Frank, Megabonk feel items) | 5 to 6 |
| 2 Content parity (weapons, heroes, passives) | 5 to 7 |
| 3 Five stages and bosses | 6 to 8 |
| 4 Megabonk systems | 5 to 6 |
| 5 Front end and meta | 3 to 4 |
| 6 Performance and platforms | 2 to 3 |
| 7 Balance and QA | 2 + ongoing |
| 8 Launch | 1 to 2 |
| **Total** | **about 29 to 38 sessions** |

Every ship keeps the standing rules: version bump in three places, the 78
Snack tests and the story bot pass, HANDOVER updated, push, and the play
page refreshed.

## 5. Phase 1 task list (status)

Done in v0.85.0: items 1 (glow kit, crumbs, hit stop, pop numbers), 6
(wide FOV camera, pop numbers, glowing gems, crowns, spawn from ground),
7 (chest roulette, big level-up panel) and 8 (death cinematic, low-health
music). Done in v0.86.0: items 2 and 3 (signature + evolved looks for all
five weapons) and 5 (Big Frank: four telegraphed moves, dizzy windows,
furious phase). Left in Phase 1: 4 (SFX polish + panning) and the two new
snack behaviours (fizz bomb, red-circle shooter).


1. `src3d/fx3d.js`: additive glow sprite pool, trails, impact bursts,
   debris crumbs, hit stop, crit numbers.
2. Resizer and Blaster signature looks + evolved looks.
3. Whisk, Salt, Ketchup signature looks + evolved looks.
4. 3D SFX: port the voice table, panning, footsteps, hop, chest, evolve,
   level-up; anti-cacophony caps.
5. Big Frank: round rebuild, squash/jiggle, four telegraphed moves, dizzy
   windows, phase 2; fresh-reviewer loop on shape and motion.
6. Wide FOV camera, pop numbers, glowing gems, crowns, spawn-from-ground.
7. Chest roulette window and the big level-up panel.
8. Death cinematic and the low-health music effect.
9. Ship, measure (fps + bot), refresh the play page.

## 6. Playtest notes: Mark + his brother (2026-12-04, v0.99.47-48)

Mark's brother played several full runs (Danny, Carlos; 12+ minutes,
level 85). Sorted into the phases above. Status: DONE (already shipped),
BUG, NEW (to build), CALL (Mark decided), ASK (needs Mark's answer).
What they praised: no lag at all with huge crowds ("I'm amazed it's not
lagging"), the treasure chest animation, the gummy bears, the menus.

### Phase 1. Game feel (effects + sound)

**v0.99.50: Phase 1 DONE** (Mark: "Hit phase 1"), except boss FACE animation,
which needs the bosses rebuilt with separate face parts (moved to the enemy
design pass in Phase 2).

- DONE **Firing needs oomph.** "The firing doesn't feel chunky enough." Player
  shots bigger, louder and flashier than the enemy's. TOASTER ZAP "more zappy".
- DONE **Enemy attacks need sound.** "Enemies are far too quiet", especially
  when they launch things. A cue on every enemy wind-up and shot (the red
  circle telegraph is fine as it is).
- DONE **Mix pass.** "The volume's too loud." Notifications should have
  deliberate sounds; there are "a lot of passive sound effects".
- DONE **Chests: even more dopamine.** More tension and noise as you get it
  (builds on the v0.99.47 chest sequence, which they liked).
- DONE **Evolutions must be unmissable.** A big moment ("a big hoop"), and
  the evolved weapon must look clearly new and cool.
- DONE **Bosses and minibosses arrive cinematically**: a spawn moment you
  cannot miss; entering the boss portal is a whole animation; the king's
  defeat gets a scene ("no big defeat scene, just straight to the win").
  Boss HP numbers on the bar; a little face animation on bosses.
- DONE **Kevin's strike markers look like the ketchup's red circles.** Give
  them their own look (Mark: maybe red, white and blue).
- DONE **Crates smash when touched** (a visible break).
- DONE **The microwave beam stays on the ground when you jump** (should follow
  you). A beam "shoots in a random direction" (check COMET BEAM aim).
- DONE NaN damage numbers (v0.99.49). DONE no light beams over chests (v0.99.48).

### Phase 2. Content: heroes, abilities, enemies
- NEW **A full ability pass.** Mark is not sure about some abilities
  (the microwave beam) and says Kevin's and Carlos's kits "are not very well
  finished". Revisit every weapon's role and feel.
  DONE v0.99.58: every hero has an ABILITY (Danny SHRINK RAY, Kevin CAPTAIN'S
  RALLY, Carlos ORBITING MOON); the comet beam fires twice as often; the
  microwave is now the MICROWAVE BLAST (heat builds, snacks POP); a DPS audit
  of all 23 weapons evened out the strongest and weakest.
- DONE v0.99.59 **Slots: 5 weapons + 5 passives** (Mark: "Yes 5 and 5";
  tuning.js SLOTS3D; the 2D game keeps 6 + 6).
- NEW **The enemy design-language pass.** "All the enemies are sentient
  shapes with legs that waddle." Keep what works (the gummy bears) and
  revisit each snack's niche:
  - creatures that really walk and carry weapons (walk: v0.99.51, every
    snack's legs bend at the knee, arms at the elbow, the body leans in;
    weapons in hand: DONE v0.99.53, the ARMED rank);
  - DONE v0.99.51 full-limbed gingerbread men (SWEET SUBURBS, replaces the
    chip cookie);
  - DONE v0.99.51 potato men (the SPUD BUDDY, ADVENTURE PARK, replaces the
    peeler); a big GUMMY WORM that slithers in striped segments (SWEET
    SUBURBS, replaces the frosting blob);
  - DONE v0.99.51 jelly beans in five colours with faces and a "J" (SWEET
    SUBURBS' splitter; the little beans keep their colour);
  - DONE v0.99.51 the pizza slices float like little mages (wizard hat,
    cheese beard, a wand held up, a purple sparkle under them);
  - DONE v0.99.51 every snack got a face with personality: brows in a V and
    a grin with one fang (was worried brows and a flat line).
- NEW **Enemy tiers over time**, the way Vampire Survivors and Megabonk do
  it: later minutes bring bigger, stronger kinds, not only the same small
  ones made tougher.
  DONE v0.99.53: snack RANKS. From 30% of a stage snacks come ARMED (they grow
  arms and carry kitchen weapons: that also covers "creatures that carry
  weapons"), from 62% SPICY (red hot, a flame, bigger, faster); banners say
  so. Tune in tuning.js RANKS3D.
- NEW **Bosses are unique**: their own shapes, moves and animations, never
  "the base model, bigger". Each stage's enemies fit its theme (some shared).
  PART 1 DONE v0.99.56: every boss has a live face (eyes follow you, blink,
  brows anger, the mouth opens) and acts out its moves; BIG FRANK is a hot
  dog wrestler (no longer a big hot dog), KING FRANK has a cape. Left: the
  PRETZEL CRUSHER miniboss (still the stage's heavy snack, scaled) and a
  themed miniboss per stage.
  PART 2 DONE v0.99.57: every boss its own fight. Five moves each with its own
  telegraph, impact and sound (the elbow drop, vine whip, pollen, candle
  barrage, party popper, laser sweep, slurp ...), one danger language (a fill
  that grows in; red = move, gold = hop), big hits that throw you, and a
  dodging bot shows they can all be avoided.
- NEW (research) **Ready-made low-poly assets** we are allowed to use and
  adjust (CC0 or licensed packs), for what we cannot make ourselves.

### Phase 3. Worlds
- CALL **The Underground is on pause** ("the map concept is unclear ... put
  on pause for now"). It leaves the stage picker until it has a concept.
- DONE (v0.99.60, the map) **A JUNGLE ISLAND map** (part of the story's lore): a base camp,
  Aztec-style temple ruins, thick jungle, a volcano (erupting, in a corner or
  the centre), lots of Easter eggs, Megabonk-like verticality. The sea is the
  edge, so no barrier is needed. "Built super intentionally."
- NEW **More verticality on every map**: double and triple heights, going up
  and down, well thought out (MAP_DESIGN rules E1 to E5 still apply).
- NEW **Rooftops are too safe.** "You can just sit on a building and there's
  nothing they can do about it." Give snacks ways up (jumpers, climbers,
  flyers, shooters) or a reason to come down.
- BUG **Labs:** one building is not 3D; the purple lights (coils) cannot be
  jumped over; the "pillars" (tanks, reactor, coils drawn as flat pictures)
  should be solid 3D objects, kept cheap.
- DONE **The king's arena wall must be obvious** (a hologram wall like the
  quarantine field); they did not know they were locked in.
- NEW **The boss portal is hard to find**: point to it more clearly.

### Phase 4 + 7. Systems and balance (the biggest finding)
- NEW **The game is far too easy.** Carlos at 6:00 was level 31 "in no
  danger"; at 12:12, level 85, the hero stood still in the swarm and could not
  be killed, even with the boss on top of him. Suspects: passive healing and
  life steal too strong, armour cancelling small hits, enemies too slow, too
  weak and not tanky, enemy shots too light and too short. "Attacking might
  still be a little too fast." The boss barely took damage but never
  threatened him either: the boss should be able to kill you.
- NEW **Late runs**: once every slot is full, chests stop giving anything new.
- Balance targets come from Mark's difficulty answer (plan section 2,
  question 4, still open) and the playtest reports below.

### Phase 5. Front end
- DONE v0.99.54 (Mark: "building up the lab ... as you upgrade ... in the entry
  screen") **DANNY'S LAB is the entry screen**: every SHOP upgrade is a lab
  machine, a blueprint until bought, bigger each level, with a build moment.
  Ideas for later: unlockable decorations from achievements, a trophy shelf
  for beaten bosses, the hero select happening in the lab.
- NEW **Everything fits one screen, no scrolling** (the chest result, cards,
  menus), on phones too.
- NEW **The pause menu shows your build**: inventory, what is boosted, and
  your stats on the side.
- NEW **A playtest report**: at the end of a run the game writes a short
  Markdown summary (hero, stage, tier, time, level, build, damage per weapon,
  deaths, what hurt you, level-up times) that playtesters can copy and send.
  Mark gives them to Claude to tune by.

