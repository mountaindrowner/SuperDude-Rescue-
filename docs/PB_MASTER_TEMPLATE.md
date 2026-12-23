# The PokéBonk master template

What this is: Mark loved almost everything about PokéBonk (Dec 2026, after playing the
offline build): the UI, the menu, the fonts, the sound, the HD 2D-in-3D look, the
ground, the trees, the smooth no-lag crowds, the projectiles, the bosses, the
balance, the leveling, the 3-zones-then-boss run, the landmarks, the random events.
He asked us to study how it is done and use that as a **master template** for
Portion Control.

**Why it leads (Mark, 2026-12-23: "Pokebonk is basically the perfect game"):** its way is our default answer, rebuilt from our own
world, and it must never feel like a Pokémon clone (DECISIONS V0).

**The rule (Mark's own words: "I don't want to copy a single thing verbatim").** We
read the game's shipped code (the pokebonk-offline build, 0.11.5) to learn
**methods, mechanics and numbers**, the way you would study any game. Nothing of
theirs goes into our game: no code, no shaders, no art, no sounds, no fonts, no
names. Everything below is written in our own words, and every piece we build is
our own, in our own snack-and-city style. Game mechanics and techniques are not
anyone's property; their art and code are.

The six detailed study notes (about 28,000 words, with file pointers into their
bundle) are in `docs/pokebonk_study/`: `world.md`, `enemies.md`, `combat.md`,
`progression.md`, `runs_bosses.md`, `ui_sound.md`. This page is the summary and the
plan.

---

## Part 1. The ten secrets

If we only learn ten things, these are the ones.

1. **One pixel size for the whole world.** Ground, cliffs, characters and props are
   all drawn at about 13.5 texture pixels per world unit. Nothing looks sharper or
   blurrier than its neighbour. That, not big textures, is the "HD" look. Their
   ground textures are only 128 x 128.
2. **Hard edges and dither, never blends.** Borders between grass, path, sand,
   shadow and light are hard cuts on the pixel grid with a 4 x 4 dither pattern.
   It looks painted instead of filtered.
3. **A dark outline drawn around everything.** A screen pass draws a dark plum line
   wherever the depth jumps. Every sprite, cliff and tree gets a clean silhouette.
   Then a gentle colour grade (cool shadows, warm lights), soft bloom and a
   vignette tie everything into one picture.
4. **Crowds are cheap because of how they are stored and drawn.** One draw call per
   enemy species, sprites with no half-see-through pixels (no sorting), every
   enemy a row in typed arrays (no garbage), far enemies updated every 2nd or 3rd
   frame, and a live cap where one enemy can stand in for several.
5. **Hundreds of attacks from about 22 behaviours.** Each move is a behaviour
   (bolt, lob, beam, cone, orbit, chain, nova...) plus a type that sets its
   colour, shot shape and status effect. A new move is one line of data.
6. **Shots are two layers:** a soft additive glow 1.9x the size, and a small shaped
   core in the type colour. Enemy shots always share one red look so you always
   know what hurts.
7. **Level-ups are curated, not random.** Rarity is rolled per card and multiplies
   its numbers (x1 to x2.1). Almost every hand includes a weapon card. You see
   exact before-and-after numbers and a warning when a pick helps none of your
   weapons.
8. **Three zones are the same map, rebuilt.** Each portal throws the map away and
   rebuilds it from the same rules with a new seed. The time of day moves from
   morning to golden afternoon to dusk, and the enemies grow up. Three moods for
   almost no extra art.
9. **You choose when the boss fight starts, and it always lasts about a minute.**
   The boss sleeps at a monument; you wake it. Its health is set from your own
   damage output, so strong builds do not melt it and weak builds still finish.
10. **Everything has a sound and the sound carries meaning.** All effects are made
    in code. Pickups climb a musical scale, loot sounds match rarity colours, and
    busy fights stay clean through per-sound cooldowns and "repeats get quieter".

---

## Part 2. Each thing Mark loved: how they do it, how we do it

### 2.1 The HD look (2D sprites in a 3D world)

**How they do it.**
- One constant: 13.5 texels per world unit. Hero and enemy sprites are 0.074 units
  per sprite pixel (the same number), trees 0.085, small props 0.05.
- Small art, drawn sharp: nearest filtering up close, blended mipmaps far away
  (no shimmer), anisotropy 4. Sprite sheets have no mipmaps at all.
- Antialiasing off; the depth outline pass cleans the edges instead.
- Sprites are billboards that lean 35% toward the camera (so they never look paper
  thin from above), are nudged slightly toward the camera so feet never sink into
  slopes, and are darkened a little at the bottom so they sit on the ground.
- A typical walking enemy frame is only about 32 x 40 pixels. At the default camera
  each art pixel becomes a crisp block of about 6 screen pixels.

**Our version.**
- Pick ONE density and enforce it everywhere, from one constant (`PC3.TPU`).
  **Corrected by the critique (`docs/PB_CRITIQUE.md` 4.1): 32 per unit, not 16.**
  Our camera is about 3x closer than theirs, so 16 would be 2.6x chunkier on
  screen; 32 (our world pixel `PC3.U`) lands near their look. The HD hero stays a
  deliberate exception.
- Sampling on every painted texture: magnify nearest, minify with mipmaps,
  anisotropy 4. Sprite atlases: nearest, no mipmaps, alpha test at 0.5.
- Turn off antialiasing once the outline pass (2.3) is in.

### 2.2 The ground and cliffs (Mark's "two layers")

Mark's idea, checked against the code: **half right.** It is one ground mesh and one
shader. Per pixel the shader picks a "top" material (grass) or a "wall" material
(cliff) by how steep the ground is. Then it paints **a strip of grass with a dark
tip hanging over the top edge of every cliff**. That strip is the "grass laid over
the revealed cliff" he saw.

**How they do it.**
- The terrain is a heightfield (cell 1.12 units), stepped into terraces 4.6 units
  high (2 to 3 character heights). A noise decides how sharp each step is, so one
  map has both sheer cliffs and soft grassy slopes.
- Roads turn cliffs into ramps. A fill pass carves a ramp to any plateau you could
  not reach, so every flat top is walkable.
- The game stores, for each ground point, the highest and lowest height nearby.
  From that the shader knows how far below the cliff top a pixel is: that drives
  the grass overhang (0.2 to 0.8 units, varying per 2-pixel column, dark tip) and
  a dark band at the foot of every wall (ambient occlusion).
- Cliff walls are textured along the wall, never stretched: u is world X or Z, v is
  world height, snapped to the pixel grid. Many maps draw the rock procedurally as
  stone courses (rows of bricks with lit tops, dark undersides and moss on ledges).
- The grass is often not a picture at all: the shader takes the tile's average
  colour, makes 3 flat tones in big noise patches, and stamps tiny grass tufts
  and 4-petal flowers on a grid.
- Living ground: wind bands sweep across the grass, cloud shadows drift over it,
  and tree shadows are baked into one low-resolution mask painted as one flat cool
  tone (overlapping shadows never stack).
- Light is two hard bands with a dithered edge; the shade side keeps 30% of the sun
  so nothing goes black.

**Our version.** A terrain shader (`ShaderMaterial`) for the map-kit ground:
pixel-grid sampling at `PC3.TPU`, the slope test for walls, wall-aligned cliff
UVs, the grass lip with a dark tip, foot AO, 2-3 flat ground tones with dither,
wind bands and cloud shadows, and a baked prop-shadow mask. Our heights already
come from "things" (MAP_DESIGN), so we keep our shapes and change only how they
are painted. This is the biggest single visual upgrade on the list.

### 2.3 Trees, props, sky and the finishing pass

**How they do it.**
- Every billboard prop on a map (about 630 trees, 430 big props and 3,600 small
  ones on the forest map) is **one instanced draw**. They are not culled at all,
  because one draw call is cheaper than culling.
- Trees sway with the wind **in whole-pixel steps**, like hand animation: the bend
  grows with height above a stiff trunk, a gust envelope rolls across the map in
  one wind direction, and the top dips on an arc so the tree swings rather than
  stretches.
- Things between the camera and the hero fade with a dither pattern instead of
  transparency (no sorting problems).
- Placement: woods and glades from a slow noise, flat ground only, roads kept
  clear. Then 4 to 6 **landmark vignettes** (a giant tree ringed by smaller ones, a
  fairy ring of mushrooms, an arch, a hollow log) are spread as far apart as
  possible (best of 40 random tries).
- Sky: a dome pixelated in 4 x 4 screen blocks, 7 flat colour bands, a pixel sun,
  cel-shaded clouds. Behind the map: two painted panorama rings (far mountains,
  near hills) that turn with the camera and fade into the fog.
- Finishing pass: the depth outline (plum #1A1028 at 85%), a toon grade (cool
  shadows, warm highlights, a slight S-curve), bloom only on very bright things
  (threshold 0.92), a vignette, and a tint per time of day.

**Our version.**
- Hand-painted billboard trees and flowers as one thin-instance set with the
  pixel-step wind sway, beside our `PC3.Imp` pictures.
- Dithered see-through for our fading buildings and trees (`IMP_CUT` today uses
  copies in a separate set).
- Landmark vignettes as a recipe list in `stages3d.js`, placed by farthest-point
  sampling.
- A sky dome shader and two horizon rings painted in our own style.
- The finishing pass: a depth-outline `PostProcess` plus Babylon's
  `DefaultRenderingPipeline` (bloom, vignette, grade). This alone will make the
  current game look more finished.

### 2.4 Crowds without lag

**How they do it.**
- **Drawing:** one instanced quad mesh per species; the draw calls are "species on
  screen + 1 for all the shadows". The spawner only adds a new species about once
  a minute, so that is about 3 to 12 draws for a crowd of 800.
- **No sorting:** sprite pixels are fully solid or fully cut away (alpha test), and
  they write depth like solid objects.
- **No garbage:** all enemies live in about 80 parallel typed arrays (4,090 slots)
  with a free list. Nothing is created or destroyed during a fight.
- **A grid rebuilt every frame** (3-unit cells, counting sort) answers "who is near
  whom" for spacing, targeting and area hits.
- **Distance detail:** close enemies update every frame, farther ones every 2nd or
  3rd frame (their skipped time is banked and they are drawn extrapolated). Only
  half the crowd recomputes its spacing each frame, very packed ones every 4th.
- **A cheap fodder tier:** straight-line movers with no spacing or collision
  checks, weaker and worth less XP.
- **Two caps:** a "wanted" count from the clock, and a "live" cap (500 / 650 / 800
  by quality). When wanted is bigger, each new enemy carries the extra as weight:
  more HP and more XP. Difficulty stays the same while the body count stays
  bounded.
- **Self-tuning:** every 2 seconds, if the frame rate is under 45, the live cap
  drops to 85% and the render resolution steps down by 0.1 (not below 0.6); after
  good frames both climb back.

**Our version.** Every item works in ES5: a struct-of-arrays snack store, the
counting-sort grid, distance update bands, the fodder tier, the wanted/live caps
with weight (the numbers go in `tuning.js`), the FPS governor, and dynamic
resolution with `engine.setHardwareScalingLevel`. Our snacks are already thin
instances, so they batch well either way; see Decision 1 for sprites.

### 2.5 Enemy animation and hit feedback

**How they do it.**
- Sheets have 6 animations (walk, idle, attack, hurt, faint, charge) in 8
  directions, with per-frame timing in 1/60 s ticks.
- The direction is picked relative to the camera. Walk speed follows move speed,
  and every enemy starts at a random point in its walk so the crowd never marches
  in step. This is why imperfect frames do not matter: the crowd's motion, squash
  and flashes carry it.
- On load, the game scans each frame's pixels to find where the feet are, so frames
  of different sizes stay planted, and it sizes the hitbox from the same scan.
- Hit: a warm red flash (not white) and a squash. Knockback has a 0.6 s cooldown per
  enemy so nothing gets juggled.
- Death: 0.35 s in the hurt pose, then a **pixel dissolve**: random pixels vanish
  and a thin glowing edge burns through (the bloom turns it into embers).
- Elites get a pulsing 1-pixel outline drawn in the shader (gold elite, red giant,
  rainbow rare).
- Behaviour comes from stats, not hand tags: shooters keep their distance and
  strafe, fast hitters wind up and charge, others fly, heal or shield. Enemies
  auto-hop up small ledges and squash on landing. A packed crowd physically shoves
  the player.

**Our version.** The red flash, squash, knockback cooldown, dissolve with a glowing
edge and in-shader elite outline all fit our snack draw. Our armed and spicy ranks
already give the "elite" read; add the pulsing outline. Auto-hop for snacks fits
our terraces.

### 2.6 Attacks, projectiles and hit feel

**How they do it.**
- **About 22 behaviours** (bolt, orb, lob, barrage, homing, beam, cone, nova, aura,
  orbit, strike, dash, chain, smite, meteor, boomerang, trap, vortex, wave, trail,
  drain, spin). Each holds base numbers and the list of upgrades it can roll.
- A move's power slightly scales damage (x0.85 to x1.3) and cooldown. The type sets
  colour, shot shape and a status effect.
- **Moves only fire when something is in range;** otherwise they wait a fraction
  of a second. No cooldown is wasted on empty air.
- **One pool of 3,000 shots** in typed arrays. One weapon may use at most 35% of it,
  so a spammy weapon cannot crowd out the rest. At most 160 hits are processed per
  frame, starting from a rotating offset so it stays fair. Each shot remembers its
  last 8 victims so piercing never double-hits.
- **The look:** a glow halo plus a shaped core, all drawn from a sheet of white
  shapes the game paints on a canvas at load and tints per shot. Shots fade over
  their last 0.25 s. When more than 120 of your shots are alive, your shots turn a
  little transparent so the screen stays readable.
- **Damage numbers** are batched: one number per enemy per short window, with the
  hit count. They pop from 1.7x to 1x size, rise and slow down, last 0.85 s, scale
  with camera distance and are capped at 400. Normal hits are white, crits gold
  with "!", and crit chance over 100% becomes a "mega crit" in pink with "!!".
- Some of each aura, cone and beam's ticks are silent (no number, no particles).
- **Freeze-frames only for big moments** (boss kill 0.5 s, ultimate 0.3 s). Screen
  shake uses a "trauma" value with a cap for small shakes, so spam never adds up.
- **Statuses and reactions:** burn, poison, paralysis, chill stacks to freeze,
  sleep, wet, curse. Combos have names and bonuses (wet + electric arcs to other
  wet enemies; frozen + a heavy hit shatters).
- **Over-scaling safety valve:** area past a cap and cooldown under a floor turn
  into extra damage instead of screen-filling effects or strobing.

**Our version.**
- An archetype layer under our 23 weapons (`PC3.ARCH`, numbers in `tuning.js`),
  so a new weapon is a data line plus an optional custom look.
- The shot pool in typed arrays with the per-weapon share and the per-frame hit
  budget. Our object-per-shot today creates garbage.
- Halo plus core shots in snack "flavours" (sweet, spicy, sour, frozen, fizzy):
  candy, sprinkle, flame, flake and bubble shapes on a canvas atlas.
- Batched damage numbers in our 5 x 7 pixel digits, white / gold "!" / pink "!!".
- "Fire only in range", silent ticks, and the area / cooldown safety valve.
- A few kid-friendly flavour combos ("Brain freeze!", "Sizzle!", "Sticky!").

### 2.7 Weapons, skills, items and stats

**How they do it.**
- 3 move slots (a 4th from meta progress), 3 passive slots (up to 5), and held
  items from chests that stack as copies.
- Each move level-up: +8% damage plus 2 random upgrades from its behaviour's list
  (3 on Epic or Legendary), each scaled by rarity. Upgrades include +22% damage,
  -8% cooldown, +1 projectile, +1 pierce, +15% area, +20% duration.
- Passives are single stats (+10% area, +7% speed, +18 HP...). The extra-projectile
  passive adds half a projectile per level, so you get one more every 2 levels.
- Interesting items are conditional: more damage while you have not been hit,
  burn chance per hit, an instant win on very low-health enemies, a crit that
  chains to a neighbour.
- **Fusions** replace evolutions: two maxed moves fuse at a machine on the map into
  one slot, and the new move keeps both parents' upgrades.
- **The stat rule:** flat bonuses first; inside one source, bonuses add (+10% and
  +10% = +20%); separate sources multiply together; penalties always multiply on
  their own. Evasion caps at 60%; attack speed has a floor; armour reduces damage
  by armour/(armour + 45).
- **Ultimate:** charges over about 95 s, faster from kills (with a cap) and big
  kills. Firing it gives a freeze-frame, a portrait cut-in, a music dip and
  invulnerability.

**Our version.** Adopt the stat rule (it keeps one stat from running away and
rewards mixed builds), rolled upgrades with rarity, the half-projectile passive
and a few conditional items. Keep our chest evolutions; a fusion machine in
Danny's Lab style is a later option (Decision 6). The Ultimate is PB2 in our
existing plan.

### 2.8 Leveling and balance

**How they do it.**
- **XP to next level** = 8 + 5.5 x level + level^1.8: a smooth curve with no walls
  (15, 22, 32 ... 126 at level 10, 338 at level 20). Every level-up queues its
  own card pick.
- **Early enemies are chunky:** extra health that slides from x2.4 at the start to
  x1.35 at minute 8, with extra XP to match. The opening feels weighty instead of
  empty.
- Gems come in 4 looks by value and never expire; past about 240 on the ground,
  nearby gems merge into fat ones.
- Many rewards pay **a share of your current level's XP** (35%, 30%, 8%, 6%), so a
  chest or event is always worth it, early or late. That is built-in catch-up.
- **The hand:** 3 cards (4 with meta progress), built from weighted tickets. Each
  owned weapon or passive that can still level gets 2 tickets, signature moves 3,
  damage passives come up more than defence ones, and nearly every hand is forced
  to include a weapon card. An empty hand heals 20% and pays gold.
- **Rarity per card:** base odds 70 / 24 / 5 / 0.9 / 0.12 (Common to Legendary).
  The top tiers only fade in as level, luck and zone rise, so no Legendary in the
  first minutes. Rarity multiplies the card's numbers by 1 / 1.2 / 1.45 / 1.75 /
  2.1.
- **Reroll 2, Skip 2, Banish 1** per run, growing through meta upgrades. Skip pays
  gold.
- **"None of your moves use this"** only shows for stats that depend on the weapon
  (projectiles, area, duration, projectile speed, damage type).
- **Kill streak:** breaks after 3 s with no kill. Rewards come once at 10, 25, 50,
  100 ... 1000 kills: gold, a magnet from 25, a 15% heal from 50. Its sound rises
  with each kill.
- **Scaling:** enemy health grows about 15x over a 10-minute zone, and each new zone
  starts it 5.5x and then 13x higher. Difficulty tiers multiply health by
  1 / 1.4 / 1.9.
- Chest prices climb steeply (18, 43, 69, 96, 154 ...), a natural brake on item
  snowballing.

**Our version.** In order: rarity plus the curated hand, then reroll / skip /
banish, then the warning line and evolution hints on cards, then the streak.
Then retune our XP curve to a smooth power curve and try the early chunk factor,
measured with the bot. Every knob goes in `tuning.js` with its reference value
beside it.

### 2.9 The run: 3 zones, then the boss

Mark asked: "are they different variants of the same level, or all different
levels?" **Variants of the same level.**

**How they do it.**
- A classic run is 3 zones of one map. Each portal disposes the map and rebuilds it
  with a new seed: same rules, new layout.
- Per zone: the time of day (morning, golden afternoon, dusk with stars and
  fireflies), the enemy pool (babies first, grown-ups later), a head start on the
  clock (75 s, then 150 s) and bigger multipliers.
- Some maps add a hand-built 4th arena for the final legendary boss.
- Each zone has a 10:00 clock. The zone's guardian sleeps at a monument on the
  minimap; you walk up and wake it when you feel ready. If the clock runs out, a
  "final swarm" begins and later your health starts to drain, so you are pushed to
  go. It is a soft timer, not a loss.
- After the boss: a portal where it died, free chests, coins and a reward pick.
- **Each zone runs a script**, not pure chance: a new enemy type about every
  minute, a giant at 2:30, swarm rings, stampedes, elite waves, minibosses, and 1
  or 2 random events. Harder tiers pull every beat 15 or 30 s earlier.

**Landmarks per zone** (spread as far apart as possible): the boss monument, 5
charge shrines (stand in a shrinking circle for 8 to 35 s by rarity, then pick a
boon), free and paid chests, a challenge altar, a greed altar, a cursed altar,
cursed chests, shops and helpers.

**Random events** (each once per run): spectral fog (short sight, ghost enemies
with double XP), an electric storm (lightning circles that hit enemies too), an
eclipse (dark sky, more elites, a rare catch), and a golden treasure creature that
drops coins when hit and runs away. Each map also has its own event (an eruption, a
blizzard, a cave-in).

**"Key in difficulty at different points"** (what Mark noticed): 3 tiers, a "roar"
that makes the boss up to 3x tougher for a free chest each, up to 3 challenge seals
before a boss, greed and cursed altars, and risk cards for side dungeons. Each is
opt-in and pays in loot.

**Our version.**
- Split each stage into 3 zones re-seeded through the map kit (our recipes are
  already rule-based, so a new seed gives a new town), with a time-of-day look list
  in `PC3.STAGE_DEF` and the snack ranks driven by zone.
- A boss monument you wake, instead of a timed boss, with a "FINAL SNACK RUSH" at
  0:00.
- A zone script in `tuning.js`, four kid-safe random events, our shrines as charge
  shrines with rarity, and opt-in dares with one-line kid-safe wording.
- Run length is Mark's call (Decision 3).

### 2.10 Bosses

**How they do it.**
- **Health from your damage:** the game measures your damage per second and sets the
  boss's health to last 40 / 50 / 60 s (zones 1 / 2 / 3), capped at 4x the base. A
  damage-rate cap stops one-shots. If a fight runs past twice its planned length,
  the boss starts taking double damage ("Exhausted!").
- **Generic plus signature:** bosses alternate a shared move (slam circles, a ring
  of shots, a charge lane, aimed fans, a shock ring you must jump) with their own
  signature (a cross of two lanes, a leap, a long charge).
- **Enrage at 50% health:** faster, new moves (bullet spiral, meteors, damaging
  pools).
- **Fair-play rules:** if you stay far away for 2.5 s, it leaps onto you; if you go
  12 s without being hit, it attacks faster; escorts every 22 s.
- **Final bosses:** 3 named phases at 66% and 33%, a short invulnerable change with
  an arena change, a "barrier" so every phase lasts at least about 18 s, and an
  ultimate in the last phase. Breakable columns block line attacks, so cover is
  real.
- **Every big attack is a ground shape first** (circle, lane, cross, ring) with a
  fuse of about 0.75 to 1.1 s. Red means get out; orange means jump.
- Boss hits take a share of your max health (8 to 14%, never more than 34%) and
  briefly halve healing.

**Our version.** `PC3.BOSS_MOVES` and `run.zone` (circle / lane / cone, RED / GOLD)
already match the shape. Add: health from your damage, the damage-rate cap and
"Exhausted!", generic plus signature alternation, enrage at 50%, the leap-if-far
and faster-if-untouched rules, and 3 phases with a barrier for the kings. This is
PB1 in our plan.

### 2.11 Map size, camera and pace

**Their numbers:** maps about 340 to 400 units across, a hero about 1.8 units tall
moving at 6.3 units/s, so about a minute to cross a map. The camera: FOV 70 that
widens by up to 10 with speed, 9 units back, about 26 degrees down, smooth follow,
and it lifts over terrain. Fog from about 80 to 290 units. You see about 25 to 40
units around you: enough to read danger, small enough that the map feels big.

**Our version.** Measure ours in the same terms (hero heights to cross a map,
seconds to cross) and compare before changing anything. Our fixed camera stays
(signed off), but borrow the speed-widened FOV, the smooth follow rates and the
trauma shake.

### 2.12 UI, menus and fonts

**How they do it.**
- **A strict kit:** about 7 colours, each with a darker partner for the bottom
  edge. Neutrals are tinted violet, never pure black. One corner-radius family, one
  shadow recipe, one diagonal stripe texture on every coloured fill, one bouncy
  ease. New parts change only the colour variable.
- **Physical buttons:** a hard edge underneath; pressing moves the button down 2 px
  and removes the edge; focus lifts it and shows a bouncing cursor above.
- **Fonts:** two rounded, very bold free fonts (titles at weight 800 to 900),
  numbers in fixed-width figures so timers never jitter.
- Titles, tiles and banners lean 6 to 8 degrees, with the text kept straight.
- Pixel-art icons inside clean rounded panels.
- **The menu is a live 3D scene:** wandering creatures, your partner big in the
  middle cheering when picked, and the camera gliding to a set spot per screen. A
  dark gradient on the left keeps the buttons readable.
- **Motion grammar:** entrances overshoot, groups enter 50 ms apart, screens swap
  out in 160 ms and in over 300 ms, idle shines and bobs keep screens alive, and it
  all turns off with reduced motion.
- **Input lock:** when a level-up or chest opens, taps are ignored for 0.4 to 0.6 s,
  so a player mashing attack never picks a card by accident.
- **Level-up cards:** a rarity-coloured top band with stripes and a big pixel icon,
  a NEW / UPGRADE tag, bullet markers in the rarity colour, a shine sweep on rare
  cards; cards rise in 50 ms apart with a white flash.
- **HUD:** corner-anchored groups, one HUD-size setting, a portrait in an XP ring,
  a big pill timer that turns red at the end, a round minimap, weapon slots with a
  cooldown curtain, item tiles with a rarity-coloured edge. An optional HUD editor.

**Our version.** Their soft rounded style is theirs; ours is the pixel mad-scientist
console, and it stays. We take the **rules**: a written token sheet (about 6
console hues, each with a dark edge partner, one shadow, one texture such as our
hazard stripes), physical console keys, the motion grammar snapped to whole
pixels, camera presets per screen in Danny's Lab, the input lock, rarity-band
cards, and a HUD-size setting.

### 2.13 Sound

**How they do it.**
- **Every effect is made in code as it plays,** from about 30 small sound "atoms".
  The game ships no effect files, only music and creature cries.
- **Clean busy moments:**
  - per-sound cooldowns (hits 35 ms, coins 50 ms);
  - the same sound repeated quickly gets quieter, at 1/sqrt(n), so a swarm sounds
    fuller, not louder;
  - small random pitch changes;
  - a voice cap (26 on phones, 56 on desktop) with spare slots for short blips;
  - a glue compressor and a limiter on everything;
  - harsh sources filtered so they sit under the music.
- **Meaning:**
  - XP pickups climb a pentatonic scale as you chain them;
  - the streak climbs in semitones;
  - loot has 5 sound tiers that match the 5 rarity colours;
  - evolution is an arpeggio that speeds up and swells;
  - every button clicks and every refused action buzzes.
- **Music:** loop points (the intro plays once, then the loop), the boss track
  whenever a boss is alive, crossfades of 0.6 s out and 0.8 s in, and smooth dips
  under big moments (down over 0.3 s, back over 0.8 s).

**Our version.** Our sound bank (`sfx3d.js`) is the same idea, and pre-rendering is
kinder to phones. Add the mix rules: cooldowns for every busy sound, the 1/sqrt(n)
repeats, overflow slots for short sounds, the pentatonic gem climb (one sound
played at stepped pitches), 5 reveal tiers, the speeding-up arpeggio for
evolutions, smooth music dips (ours drop instantly), a music director with boss
crossfades, and a click or buzz on every console key.

---

## Part 3. Decisions for Mark

1. **Snacks: 3D models or pixel sprites?** PokéBonk's crowd look is 8-direction
   pixel sprites. Our heroes already are. Sprite snacks would match the heroes and
   get the dissolve and outline for free, but each snack type needs a sheet (art
   cost per snack). Our 3D snacks already batch well. A middle path: keep 3D for
   bosses, the mech and special snacks, and sprite the common crowd.
2. **The ground rewrite.** The terrain shader (2.2) changes the look of every map.
   Recommended, as its own phase, one stage first for Mark to judge.
3. **Run shape.** Today: 6 stages of 7:00 each. PokéBonk: 3 zones of one map (up to
   10:00 each) then a boss. Options: each stage becomes 3 short zones plus its
   boss; or keep 7:00 stages and only borrow the boss monument and zone script.
4. **Camera.** Keep our fixed camera (signed off) and borrow only the follow, the
   speed FOV and the shake? Recommended yes.
5. **UI style.** Keep the pixel console and apply their rules (recommended), or
   move toward a rounded style?
6. **Fusion.** Keep chest evolutions only, or add a fusion machine later as well?

---

## Part 4. The build order

This folds into the PB phases already in `reports/PokéBonk design and feel.md`
(PB1 bosses, PB2 Ultimate, PB3 build depth, PB4 living maps, PB5 allies, PB6
modes, PB7 online). The new template phases come first because they touch
everything after them. Each phase ships on its own, with suite tests, and Mark
plays it before the next.

| Phase | What | Mostly in |
|---|---|---|
| **T1 The look** | One texel density; the finishing pass (depth outline, grade, bloom, vignette); dynamic resolution; then the terrain shader with the grass lip, on one stage first | models3d, city3d, mapkit3d, main3d |
| **T2 Crowds** | Snack store in typed arrays, the grid, distance update bands, fodder tier, wanted/live caps with weight, FPS governor; sprite crowd batch if Decision 1 says so | run3d, models3d, tuning.js |
| **T3 Combat feel** | Typed-array shot pool, halo plus core shots, fire only in range, batched pixel damage numbers, red flash, squash, dissolve, trauma shake, silent ticks | run3d, fx3d, hud3d |
| **T4 Level-ups** | Rarity, curated hand, reroll / skip / banish, warning line, evolution hints, the stat rule, kill streak | run3d, hud3d, front3d, tuning.js |
| **T5 The run** | Zones re-seeded with time of day, boss monument, zone script, random events, charge shrines, opt-in dares (with Decision 3) | run3d, stages3d, mapkit3d |
| **PB1 Bosses** | Health from your damage, damage cap, Exhausted, generic plus signature, enrage, fair-play rules, phases for kings | run3d |
| **T6 UI and sound** | Token sheet, physical keys, motion grammar, input lock, rarity cards, HUD size; sound mix rules, gem climb, reveal tiers, music director, smooth dips | ui3d, hud3d, sfx3d |
| PB2 to PB7 | Ultimate, build depth and fusion, living maps, allies, modes, online | as in the report |

**Updated by `docs/PB_CRITIQUE.md`:** a short fix phase F comes first (bugs, boss
health from your damage, input safety), then T1 to T6 with each critique's
proposals folded in, and a new T7 for asset plumbing.

**Start with T1.** The finishing pass is small and changes every screen, and the
pixel-density rule is the foundation the ground, trees and sprites all build on.
