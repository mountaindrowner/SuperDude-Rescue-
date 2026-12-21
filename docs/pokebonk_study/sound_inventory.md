# PokéBonk study: the sound inventory (what has a sound, when it plays, how loud)

Mark, 2026-12-21: "what do they have sound effects for, when do they trigger, and what are
their volume ratios". Study only, our own words; no sound or code of theirs is used in our game
(Mark scrapped the idea of replacing ours). Read from the offline build's audio engine and every
place in its code that calls it. Loudness was worked out from each sound's own recipe (every note
and noise burst with its fade, weighted by waveform: a square wave carries more energy than a sine
at the same setting), taking the loudest 50 ms, and set against their **normal hit = 100**. It is
an estimate of how loud each one hits, good for ratios, not a meter reading.

## 1. How the mix is built

- **Every effect is made live from oscillators and filtered noise** (no sound files). Only the
  music and the 386 creature cries are recordings.
- **Four buses** into a master: effects, the per-move "kit" sounds (inside effects), music, cries.
  With the default player volumes, the bus levels end up at **effects 1.00 : cries 0.70 : music
  0.42** (effects 0.7 x 0.55, cries 0.6 x 0.45, music 0.5 x 0.32). Master 0.8.
- **The move kit bus is darkened**: highs cut by 6 dB above 2.6 kHz and a 5.2 kHz low-pass, so
  your own attack sounds (heard hundreds of times a minute) never get shrill. Cries get the same
  treatment (-7 dB above 2.8 kHz, 6 kHz low-pass), and each cry is levelled to the same loudness
  (clamped 0.3x to 1.6x) so a big monster is not louder than a small one.
- **Master chain**: a gentle compressor (-14 dB, 4:1) then a hard limiter (-4 dB, 20:1). Big
  moments squash together instead of clipping.
- **Voice cap**: 56 sounds at once on a computer, 26 on a phone; very short sounds (0.25 s or
  less) get 16 extra slots. Past the cap a new sound is simply skipped.
- **Per-sound cooldowns**: a sound that just played is skipped if asked again too soon (hit 35 ms,
  XP 35 ms, pop 30 ms, coin 50 ms, shots 50 ms each type, boom 60 ms, hurt 100 ms, slam 150 ms,
  charge 220 ms, melody 300 ms...). Fanfares (level up, chest, victory) have none: they are rare.
- **Your attacks thin themselves out**: the same move's sound within 45 ms is dropped, and when it
  keeps firing its volume falls with the square root of how many are stacking (4 in a row play at
  half volume), with a +-5% pitch change each time.
- **Music ducks** (dips) for big moments: an evolution drops it to 20% for 4.8 s, a shiny catch to
  25% for 2.2 s, a form change to 40%; it slides back over 0.8 s.
- Leaving the tab fades everything out over 150 ms; on iPhone it follows the silent switch
  unless the player turns that off.

## 2. The loudness ladder (normal hit = 100)

| Band | Sounds (score) |
|---|---|
| **Huge (230-325)** | boss SLAM (310-325), a team relay entrance (285), versus slam (285), a big BOOM (258), a LEGENDARY loot drop (235) |
| **Big (150-200)** | ground NOVA (193), versus landing (173), BOSS ARRIVES (167), **you get HURT (165)**, a small boom (154), eruption (144), bonk drop (140), catch-ball click (133) |
| **Strong (95-130)** | versus ban / lock (116-131), bell (127), slot lever (117), equip gear (114), slot reel stop (101), **HIT (100)**, red night (96), **LEVEL UP (95)** |
| **Medium (60-95)** | ball shake (93), bounce (92), evolution done (91), drop gear (88), match found (83), **DENY (82)**, **ALARM (81)**, forge (80), roll (76), caught (75), **VICTORY (75)**, pop (66), jackpot (66), **ENCOUNTER (65)**, ball open (60) |
| **Soft (40-60)** | streak milestone (57), slash (56), beam (53), **CHEST (52)**, power-up (51), **COIN (49)**, **HEAL (49)**, spikes (49), jump (49), dodge (45), gear pick-up (45), zap (44), land (43), **XP (41)**, psychic shot (41) |
| **Quiet (25-40)** | rare loot reveal (30-41), melody (38), click (36), fire cone (34), electric / fire / plain shots (28-33), glide (30), whoosh (29), charge (29), common loot (28), slot coins (24) |
| **Whisper (under 25)** | streak tick (19), slot tick (16), **hover (14)** |

Your own attacks (the per-move kit, 164 cast sounds + 35 repeating ones, 1,123 notes in all) sit
mostly at **25 to 55**: the middle of their notes is 0.05, the loudest 0.26, before the darkening
and the stacking cut. **Bosses' attacks are the loud ones; yours are deliberately quiet and dark.**

## 3. Every sound, and when it plays

Counts are how many places in their code call it.

### Combat (yours and the bosses')
| Sound | When it plays | Loud | Length | Cooldown |
|---|---|---|---|---|
| hit | Your move damages an enemy. Pitch says how well it worked: higher for super effective, lower for not very; a bright ping on a crit; a "mega" layer (two bells + a thump) on the biggest hits | 100 | 0.13 s | 35 ms (mega 90 ms) |
| pop (36) | Small hit sparks, bouncing rocks, gold bursting out, a chance on chain hits (30%) | 66 | 0.08 s | 30 ms |
| shot (119, 7 flavours) | A projectile attack fires; one flavour per element (fire hiss, water bloop, electric buzz, grass rustle, ice ping, psychic glide, ghost moan, plain blip). Mostly bosses (84 of 119) | 28-41 | 0.1-0.25 s | 50 ms per flavour |
| beam (10) | A boss starts a beam (grass, water, ice) | 53 | 0.5 s | none |
| cone (34) | A boss breathes a cone (fire, ice, grass), as long as the cone lasts | 34 | 0.8-2.3 s | 200 ms |
| nova (4) | A ring blast around the attacker; deeper for ground moves | 193 | 0.4 s | 100 ms |
| slash (10) | A boss's cutting attack | 56 | 0.12 s | 50 ms |
| whoosh (102) | Dashes, lunges, leaps, things flying past (74 of them in boss moves) | 29 | 0.25 s | 80 ms |
| boom (196) | Explosions and big impacts; sized 0.5-1 by the blast | 154-258 | 0.5-0.65 s | 60 ms |
| slam (40) | A boss's body slam / stomp landing; sized by how hard | 307-323 | 0.5-0.75 s | 150 ms |
| erupt, dig, roll, glide, bounce, spikes, zap | Their move effects: geysers, burrowing, rolling, gliding, bouncing, spike traps, sparks (zap 27, the rest 1-3 each) | 30-144 | 0.1-0.6 s | 50-200 ms |
| melody (34) | Song-type boss moves play a little tune (lullabies, kisses, pendulums) | 38 | ~0.5 s | 300 ms |
| alarm (112) | **A warning**: a boss announces a big move (with its banner), a hazard begins. Three two-tone beeps | 81 | 0.7 s | none |
| bossStart (16) | A boss (or a tower's champion) appears: a deep growl, a rumble, three falling notes | 167 | 1.4 s | none |
| heal (40) | A heal lands (you or a boss healing itself): four rising notes | 49 | 0.4 s | none |
| power (127) | A buff or power-up switches on, a form change, a key UI "yes, that worked" (shop and pass) | 51 | 0.4 s | none |

### You
| Sound | When it plays | Loud | Length | Cooldown |
|---|---|---|---|---|
| hurt | You take damage (with a screen shake, a red flash and a rumble on the pad) | 165 | 0.2 s | 100 ms |
| dodge | An attack misses you, or your shield / protect blocks it | 45 | 0.1 s | 100 ms |
| jump | A hop (also bosses' jumps, pitched by size) | 49 | 0.14 s | 50 ms |
| land | Landing from a jump or a slam | 43 | 0.1 s | 100 ms |
| dive | A ground pound from the air | 46 | 0.32 s | 200 ms |
| charge | A charge-up meter filling; the pitch rises with the charge | 29 | 0.2 s | 220 ms |

### Pickups and growing stronger
| Sound | When it plays | Loud | Length | Cooldown |
|---|---|---|---|---|
| xp | **Every XP orb you pick up.** Each orb in a chain plays the next note up a 5-note scale (3 octaves); the chain resets after 0.45 s without an orb | 41 | 0.08 s | 35 ms |
| coin (57) | Gold gained (mostly shop and menu purchases, rewards) | 49 | 0.24 s | 50 ms |
| levelUp (13) | You level up: a 5-note rising arpeggio over a chord | 95 | 0.9 s | none |
| streak | Every kill in a streak: a tick that climbs a semitone per kill (2 octaves, then wraps) | 19 | 0.06 s | 60 ms |
| streakMilestone (2) | A kill streak milestone (10, 25, 50, 100...) | 57 | 0.5 s | none |
| evolve / evolveDone | Your creature evolves: a rising, speeding-up run of notes for 3.5 s (music ducked), then a fanfare with sparkles | 46 / 91 | 3.5 s / 1.9 s | none |

### Loot, chests and the shop
| Sound | When it plays | Loud | Length | Cooldown |
|---|---|---|---|---|
| chest (10) | A chest opens: four rising notes and a shimmer | 52 | 0.6 s | none |
| gearLoot (6) | An item drops; **5 tiers by rarity**: common a dull tick (28), uncommon a two-note (28), rare a three-note shimmer (41), epic a six-note run with a ringing pad (32, long), legendary a deep boom + chord + sparkle cascade (235, 1.9 s). A shiny item adds the shiny jingle | 28-235 | 0.07-1.9 s | 80 ms (epic+ 250 ms) |
| reveal (4) | A rarity is revealed on a card; more notes for higher rarity | 30 | 0.5 s | none |
| gearPick / gearEquip / gearDrop | Moving items in the bag: pick up (pitch rises with rarity), equip (a clunk + chime, a chord for epic+), drop on the floor | 45 / 114 / 88 | 0.15-0.3 s | 50 / none / 80 ms |
| sell / forge / salvage | Selling (a shower of coin ticks), crafting (an anvil ring + chord), breaking an item down | 30 / 80 / 38 | 0.35-0.7 s | none |
| slot machine set | Their gamble machine: lever, a tick every 70 ms while spinning, each reel stop, a rising tease before the last reel, coins, a sour curse, a jackpot fanfare | 16-117 | 0.03-1.5 s | tick 50 ms |

### Catching and creatures (theirs is a monster-catching game; we have no equivalent)
ballOpen / ballShake / ballClick / caught (throwing, shaking, the click of a catch, the catch
fanfare), shiny and classic (special-look catches, with the music ducked), bonkDrop / bonkGet (a
special drop and its pick-up), encounter (a creature notices you / a challenge starts: four rising
beeps, 65). Plus the **cries**: a creature's own recording when it appears, enrages, calls help,
is caught or evolves.

### The run
| Sound | When it plays | Loud |
|---|---|---|
| victory (25) | A challenge or event won, a boss beaten (short fanfare) | 75 |
| defeat (6) | A challenge failed / you are down | 48 |
| extractCall / extractOpen / extractDone | Calling the escape, the escape opening, escaping with your loot (3.2 s fanfare) | 43-67 |
| redNight (1) | A special dark event starts: a 4.4 s low drone with a minor-key bell | 96 |
| overtake, relayEntry | Their relay mode: passing someone, a team-mate tagging in | 37 / 286 |

### Menus
| Sound | When it plays | Loud | Note |
|---|---|---|---|
| click (752 calls) | Every button press anywhere | 36 | one 40 ms blip |
| deny (288 calls) | Every "you can't": locked, not enough gold, bag full... | 82 | two low buzzes; louder than click on purpose |
| hover (16) | Only on some menus (hovering a choice) | 14 | 40 ms cooldown |

### Versus (online fights) and minigames
vsCall (charge, launch, incoming, land, counter, blocked...), vsSlash / vsSlam / vsLock / vsBan,
matchFound, chat, ping, vsEmote; taiko (a drum game), bell, scope. Loud ones are the slam (285)
and landing (173); the rest 33-131.

## 4. What stands out

1. **A clear ladder.** Danger and impact on top (boss slams and booms 150-325, your hurt 165,
   a boss arriving 167), the feedback of fighting in the middle (hit 100, level up 95, deny 82,
   the warning alarm 81), rewards and pickups soft (chest 52, coin 49, XP 41), the constant
   stuff a whisper (your own attack kit 25-55, streak ticks 19, hover 14).
2. **The more often a sound plays, the quieter it is.** Clicks, XP orbs, ticks and your attacks
   are quiet; one-off moments are loud. Your attacks are quieter than the bosses' attacks.
3. **Sound follows meaning.** Loot gets louder and longer with rarity (a legendary is 8x a
   common); XP and streak sounds climb in pitch as a chain grows; a hit's pitch tells you
   whether it was super effective.
4. **Nothing piles up.** Every frequent sound has a cooldown, repeats get quieter, voices are
   capped, and the limiter keeps the loudest moments clean. Big moments dip the music.
