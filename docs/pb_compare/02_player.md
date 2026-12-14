# The player character, controls and camera: PokéBonk vs Portion Control
Scope: who you play, their stats, how they move, get hurt, heal, die, the ultimate, in-run growth, the hero sprite, the camera, every input path and character meta.
Read: PB `dexmoves.js` player class `Ks` (L2204-4045, the real player code; not main.js), `boss.js` L169-283 (stats), `main.js` ultimate (L30059-30260), camera (L36060-36660), touch (L37427-37650), evolution (L35646-35790), death (L34954); `sprites.js` (keys, gamepad), `hudlayout.js`, `looks.js` / `rules.js` (roster), `cosmetics.js` (friendship). Ours: `src3d/run3d.js`, `engine3d.js`, `gfx3d.js`, `hud3d.js`, `front3d.js`, `main3d.js`, `src/snack/tuning.js`, `src/config.js`, `docs/DECISIONS.md`.
Confidence: high on numbers read directly; PB units are world units (hero about 1.8 tall), ours converted from px at 32 px a unit. Earlier notes said the player lived in main.js; it is in dexmoves.js.

## Sub-areas
1. Roster and identity: how many heroes, how chosen, kits, signature passives.
2. Base stats: what each hero starts with and how stats combine.
3. Ground movement: speed, acceleration, sprint, terrain and status effects on movement.
4. Jump and air: height, airtime, extra jumps, glide, air control, landing.
5. Slide, dive and special movement: slide, dive-slam, climb, surf, skate, stuck rescue.
6. Taking damage: i-frames, evasion, armour, caps, knockback, hurt feedback.
7. Healing, shields, revives: regen, healing stat, wound, overheal, shield, rescue chain.
8. The ultimate: charge, firing, presentation, settings.
9. In-run growth: evolution, stat bumps, form changes.
10. Hero sprite presentation: sheets, directions, animation states, lean, shadow, skins.
11. The camera: distance, pitch, FOV, follow, lift, zoom, shake, cinematics, presets.
12. Keyboard, mouse and gamepad: bindings, rebinding, pointer lock, pads, rumble.
13. Touch controls and HUD layout: stick, buttons, gestures, scale, layout editor.
14. Aim and convenience: auto / manual aim, lock-on, auto-run, auto-ult, held level-ups, input lock.
15. Death and its presentation.
16. Character meta: mastery (friendship), unlocks, cosmetics.

## PLY.1 Roster and identity
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-1.01 | A big roster: 213 rostered characters (49 common, 101 uncommon, 42 rare, 21 legendary) | | `looks.js:35-140`, `rules.js:2930-2972` | 3 heroes in the picker (6 in code; Victoria, Josh, Nayah hidden) | `src3d/front3d.js:77-85` | DIFFERENT | 0 | keep (H1) |
| PLY-1.02 | Every character has a ROLE title ("Steed", "Magnet", "Jungle ninja") | | `looks.js:37`, `rules.js:2931` | Each hero has a role line under the name | `src3d/front3d.js:288-289` | MATCH | 0 | keep |
| PLY-1.03 | Signature KIT: 4 own moves per character, offered at player level 0 / 2 / 4 / 7 with 3x weight | ★ | `looks.js:39`, study `progression.md:79-81` | One signature weapon per hero (start weapon); never offered to other heroes | `src3d/run3d.js:200`, `:241-252`; DECISIONS H9 | PARTIAL | 2 | 4-weapon kits per hero, PB3 |
| PLY-1.04 | Signature PASSIVE per character: stat mods plus a behaviour (fire hoof prints, a yawn every 6 s) | ★ | `moves.js:4942-4960`, `dexmoves.js:2215` | HERO ABILITY per hero: Shrink Ray, Captain's Rally, Orbiting Moon | `src3d/run3d.js:194-198`, `:1614-1650` | MATCH | 0 | keep |
| PLY-1.05 | The passive gets stronger when the character evolves ("as Rapidash, +10% speed...") | | `moves.js:4944` | Carlos's moons grow at level 10 and 20; others do not change | `src3d/run3d.js:1631-1633` | PARTIAL | 1 | grow each ability twice, PB3 |
| PLY-1.06 | Physical / special damage class picked from the attack vs sp. attack share (x0.85 to x1.3) | | `boss.js:209-214` | None; all heroes deal the same | none | N/A | 0 | keep (no stat sheet for kids) |
| PLY-1.07 | Type traits change movement: flying / levitate glide, fighting / bug / ghost climb walls, water surfs | | `dexmoves.js:2191`, `:3806-3808`, `:3852`, `:3756` | No per-hero movement trait | none | MISSING | 1 | one move trait per hero (Carlos glides?), PB3 |
| PLY-1.08 | Picker: partner stands big in the live menu scene and "cheers" (hop + attack frame, 0.9 s) when chosen | | `main.js:47853`, `:47977-47979` | Picked hero appears in Danny's Lab; tile click plays a toggle sound | `src3d/front3d.js:300-303`, `src3d/lab3d.js:312` | PARTIAL | 1 | a hop + pose on pick, T6 |
| PLY-1.09 | Picker shows starting kit, passive and stats | | study `ui_sound.md:134-139` | Card shows START weapon, ABILITY, PASSIVE (growth), rank / runs / wins | `src3d/front3d.js:290-297` | MATCH | 0 | keep |

## PLY.2 Base stats
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-2.01 | Base stats derived per character from six species stats as shares of the total | | `boss.js:215-221` | Every hero starts identical: 100 HP, speed 190 px/s | `src/config.js:114` | MISSING | 1 | 2-3 stat tilts per hero, PB3 |
| PLY-2.02 | Max HP = (70 + 45 x hpShare) x (1 + 0.12 x evo stage): about 115 average | | `boss.js:224` | 100 + shop / item bonuses | `src3d/run3d.js:270`, `src/config.js:114` | PARTIAL | 1 | per-hero HP tilt, PB3 |
| PLY-2.03 | Base regen 0.25 + 0.25 x hpShare (about 0.5 HP/s) on every character | | `boss.js:225` | Base regen 0; only shop / Energy Bar | `src3d/run3d.js:3417`, `src3d/items3d.js:35` | MISSING | 1 | small base regen, T4 |
| PLY-2.04 | Base armour 6 x def + 3 x spdef shares (about 9) and evasion 2% + 2% x speed share | | `boss.js:226-227` | Armour 0 base; no evasion stat | `src3d/run3d.js:255-258` | MISSING | 1 | with the stat rule, T4 |
| PLY-2.05 | Move speed multiplier 0.92 + 0.12 x speed share | | `boss.js:229` | Same speed for every hero | `src3d/run3d.js:3280` | MISSING | 1 | per-hero speed tilt, PB3 |
| PLY-2.06 | 40 stats, each typed flat / mult / percentage points (jumps, jump height, slam, healing...) | | `boss.js:169-208` | About 25 fields in one stats bag, no typing | `src3d/run3d.js:255-258` | PARTIAL | 1 | typed stat table, T4 |
| PLY-2.07 | Stat rule: flats first, mults add within a source, sources multiply, penalties multiply alone | | `boss.js:268-277` | Everything multiplies in turn | `src3d/run3d.js:264-269` | MISSING | 2 | the stat rule, T4 |
| PLY-2.08 | Clamps: evasion 60%, crit over 100% spills into mega-crit, overheal 100% | | `boss.js:280` | No clamps (crit chance unbounded in theory) | none | MISSING | 1 | with the stat rule, T4 |
| PLY-2.09 | Lab and friendship bonuses add straight onto the base numbers | | `dexmoves.js:2205`, `:2320` | Shop powerups apply as meta stats before the run | `src3d/run3d.js:261-271` | MATCH | 0 | keep |
| PLY-2.10 | Level-ups give no automatic stats; power comes from cards, evolution, items | | study `progression.md:197` | Same; only the hero growth step every 10 levels | `src3d/run3d.js:400-412` | MATCH | 0 | keep |

## PLY.3 Ground movement
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-3.01 | Walk speed 6.3 u/s x moveSpeed: about 3.5 hero heights a second | ★ | `dexmoves.js:2182`, `:3746` | 190 px/s x 0.85 = 5.05 u/s, 3.1 hero heights/s | `src/config.js:114`, `src/snack/tuning.js:296` | MATCH | 0 | keep (M3) |
| PLY-3.02 | Movement is relative to the camera yaw | | `dexmoves.js:3726-3739` | Same (camera forward / right) | `src3d/run3d.js:3278-3279` | MATCH | 0 | keep |
| PLY-3.03 | Near-instant ground response: velocity blends at about 44/s toward the target | ★ | `dexmoves.js:3801-3805` | Instant: velocity set directly each frame | `src3d/run3d.js:3300` | MATCH | 0 | keep |
| PLY-3.04 | No sprint: one speed; the Shift key is the slide | | `dexmoves.js:3758` | SPRINT x1.4 on Shift (or full stick), 3 s stamina, 0.75/s refill, eased 9/s | `src3d/run3d.js:3290-3298` | DIFFERENT | 0 | keep (M1) |
| PLY-3.05 | Landing buffer: 0.12 s after a hard landing keeps extra speed (x0.97 a frame) | | `dexmoves.js:3805`, `:3897` | None | none | MISSING | 0 | optional, T3 |
| PLY-3.06 | Terrain slows: wading x0.85, swimming x0.7, para x0.55, hazard slow | | `dexmoves.js:3756-3758` | Wading via map `slowAt`; gummy STICKY x0.7 for 1.6 s | `src3d/run3d.js:3282-3284`, `:4003` | PARTIAL | 0 | keep |
| PLY-3.07 | Player statuses: paralysis, sleep, charm (reversed controls), frozen, bound | | `dexmoves.js:2210-2214`, `:3741-3744` | Only STICKY slow | `src3d/run3d.js:3282` | PARTIAL | 0 | keep (kid-friendly: no reversed controls) |
| PLY-3.08 | Ice: skating with momentum, slip turns, skate marks | | `dexmoves.js:3751-3800`, `:3488-3538` | None | none | MISSING | 0 | stage hazard idea, PB4 |
| PLY-3.09 | Enemy crowd pushes the player, capped at 5.5 u/s; "anchor" cuts it to 35% | | `dexmoves.js:2186-2187`, `:3837-3840` | Snacks never push the hero | `src3d/run3d.js:3990-3998` | MISSING | 1 | crowd push, cap, T3 |
| PLY-3.10 | Step-up of 0.6 u, more while moving fast; collision sub-stepped past 1.2 u | | `dexmoves.js:3829-3870` | Cliff rule (rise > 0.035/px blocks), slide along walls; resolveAt with hop reach | `src3d/run3d.js:3321-3348` | MATCH | 0 | keep (W3) |
| PLY-3.11 | Footstep dust while running (chance dt x speed x 0.4) | | `dexmoves.js:3937` | Footstep SOUND every 0.3 s; wading splash rings + drops | `src3d/run3d.js:3362-3372` | PARTIAL | 1 | foot dust puffs, T3 |

## PLY.4 Jump and air
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-4.01 | Jump: v 11 x sqrt(jumpHeight), gravity 30: peak 2.0 u (1.1 hero heights), airtime 0.73 s | ★ | `dexmoves.js:2177`, `:3820` | v 7.6, gravity 22: peak 1.31 u (0.8-0.9 hero heights), airtime 0.69 s | `src3d/run3d.js:29` | MATCH | 0 | keep |
| PLY-4.02 | Extra jumps are a STAT (base 0): no double jump until an item or perk | | `boss.js:244`, `dexmoves.js:3818-3826` | DOUBLE JUMP for everyone; Propeller Hat +1 (max 2) | `src3d/run3d.js:3387-3392`, `src3d/items3d.js:52` | DIFFERENT | 0 | keep (M1) |
| PLY-4.03 | An extra jump is x0.92 power, with a white ring and a higher-pitched jump sound | | `dexmoves.js:3826` | x0.9 power, white ring, `hop2` sound | `src3d/run3d.js:3388-3390` | MATCH | 0 | keep |
| PLY-4.04 | Jump height is a stat (x sqrt) players can build | | `boss.js:245`, `dexmoves.js:3820` | Fixed | none | MISSING | 0 | maybe an item, PB3 |
| PLY-4.05 | Air control: accelerate up to 0.9 of speed, top air speed 1.7x | | `dexmoves.js:3809-3816` | Full ground control in the air | `src3d/run3d.js:3299-3316` | PARTIAL | 0 | keep (kid-friendly) |
| PLY-4.06 | Glide: flying types hold jump while falling, fall capped at 2 u/s, steer at 6/s | | `dexmoves.js:3806-3808`, `:3828` | None | none | MISSING | 1 | a hero glide trait, PB3 |
| PLY-4.07 | Landing (vy below -8): squash 0.6, land sound, dust, water splash | | `dexmoves.js:3897` | Landing (vy below -9): land sound + grey ring; no squash | `src3d/run3d.js:3409-3411` | PARTIAL | 1 | sprite squash on land, T3 |
| PLY-4.08 | Jumping in water allowed (jump from the surface) | | `dexmoves.js:3826` | Jumping works in our shallow water | `src3d/run3d.js:3384-3386` | MATCH | 0 | keep |
| PLY-4.09 | A hop clears ground attacks: contact only when height overlaps (enemy height + 0.8) | | `enemies.js:14123`, `:14154` | Contact only below 0.62 u ("NICE HOP!"), flyers to 2.4 u | `src3d/run3d.js:29`, `:4001-4005`, `:2062-2065` | MATCH | 0 | keep (M2) |
| PLY-4.10 | Jump pads / launchers (relaunch, iframes while flying) | | `main.js:12545-12600` | JUMP PADS onto rooftops (v 15.5, about 5.5 u up) | `src3d/run3d.js:3395-3402`; DECISIONS W8 | MATCH | 0 | keep |

## PLY.5 Slide, dive and special movement
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-5.01 | SLIDE: 0.55 s, starts at 1.9x speed in the INPUT direction, decays exp(-2.2t): about 3.8 u | ★ | `dexmoves.js:3760-3771` | SLIDE: 0.42 s at a constant 2.4x in the FACING direction: about 5.1 u | `src3d/run3d.js:3302-3312` | PARTIAL | 1 | burst-then-decay, use stick dir, T3 |
| PLY-5.02 | Slide cooldown 0.9 s (shorter with items, up to -30%) | | `dexmoves.js:3761-3763` | Cooldown 1.1 s, no item | `src3d/run3d.js:3304` | MATCH | 0 | keep |
| PLY-5.03 | Slide only on the ground and only while moving | | `dexmoves.js:3760` | Works standing and mid-air | `src3d/run3d.js:3303` | PARTIAL | 0 | ground-only, T3 |
| PLY-5.04 | Slide gives NO invulnerability (only the Shed Shell item: 0.35 s every 0.8 s) | | `dexmoves.js:2183-2184`, `:3761` | No i-frames either; slide breaks pots wider (44 vs 30) | `src3d/run3d.js:2924` | MATCH | 0 | keep |
| PLY-5.05 | Slide juice: dust puffs, whoosh, water spray; sprite squashed 0.4 | | `dexmoves.js:3765`, `:3975` | Purple glow trail, slide sound, 4-frame slide animation | `src3d/run3d.js:3305`, `:3311`; `src3d/gfx3d.js:156-160` | MATCH | 0 | keep (H7) |
| PLY-5.06 | DIVE-SLAM: the slide key in the air (over 1.2 u up) dives at 34 u/s | ★ | `dexmoves.js:3758-3759` | None | none | MISSING | 2 | ground pound on slide-in-air, T3 |
| PLY-5.07 | Slam damage (12 + 1.5 x level) x (1 + 2s), radius 3.2-6.5, stun chance, s = drop height / 8; cooldown 2 s | | `dexmoves.js:3280-3300`, `:2179-2180` | None | none | MISSING | 2 | with 5.06, T3 |
| PLY-5.08 | First high fall teaches it: a one-time toast "press slide in the air to dive" | | `dexmoves.js:3895` | One-time JUMP PAD toast only | `src3d/run3d.js:3401` | PARTIAL | 0 | add with 5.06, T3 |
| PLY-5.09 | Wall climb for climbing types (pushing into a wall lifts you at 7.5 u/s) | | `dexmoves.js:3852` | None | none | MISSING | 0 | maybe a hero trait, PB3 |
| PLY-5.10 | Surf: water types move 1.35x on deep water with a wake | | `dexmoves.js:3756-3758`, `:3449-3487` | None | none | MISSING | 0 | not needed |
| PLY-5.11 | Stuck rescue: no progress for 3 s while pushing, teleport to a free spot with rings | | `dexmoves.js:3875-3886`, `:2490-2531` | None | none | MISSING | 1 | safety net, F |

## PLY.6 Taking damage
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-6.01 | Hit i-frames 0.45 s | ★ | `dexmoves.js:2830` | 0.6 s | `src/config.js:114`, `src3d/run3d.js:429` | MATCH | 0 | keep |
| PLY-6.02 | I-frames blink at 20 Hz | | `dexmoves.js:3967` | 20 Hz blink to 55% alpha | `src3d/run3d.js:3810-3812` | MATCH | 0 | keep |
| PLY-6.03 | Evasion roll (cap 60%): "-" text, dodge sound, 0.25 s i-frames, on-dodge item hooks | | `dexmoves.js:2787-2803` | No evasion | none | MISSING | 1 | evasion stat + items, T4 |
| PLY-6.04 | One-hit blocks from items (shell every 10 s, guard every 14 s) | | `dexmoves.js:2804-2806` | None | none | MISSING | 0 | a bubble item, PB3 |
| PLY-6.05 | Armour as a curve: damage x (1 - armour / (armour + 45)) | | `boss.js:283`, `dexmoves.js:2809` | Flat: damage minus armour, at least 1 | `src3d/run3d.js:427` | PARTIAL | 1 | percentage armour, T4 |
| PLY-6.06 | Type effectiveness on the player, clamped 0.5 to 1.6 | | `dexmoves.js:2809` | None | none | N/A | 0 | flavours stay on snacks |
| PLY-6.07 | Per-hit cap: a normal mob hit at most 40% max HP, elites / minis 25% | | `enemies.js:13763`, `:13779`, `:14092` | No cap; boss `punish` sized near a third of fresh HP | `src3d/run3d.js:2043-2047` | PARTIAL | 1 | hit cap as % of max HP, PB1 |
| PLY-6.08 | Contact shove 3 to 7 u/s (9 from bosses), summed, capped at 12, decays exp(-9) | | `enemies.js:14093`, `dexmoves.js:2779-2783`, `:3841` | Contact: no shove. Boss punish 16 u/s decaying 4/s (about 4 u) | `src3d/run3d.js:2056`, `:3315` | PARTIAL | 1 | small contact shove, T3 |
| PLY-6.09 | Hurt feedback pack: flash, hurt pose 0.3 s, squash 0.5, red number, chroma kick, shake 0.12, rumble, screen flash, sound | ★ | `dexmoves.js:2830`, `main.js:1734`, `:42374` | Red tint 0.25 s, shake 0.25, hurt sound; no pose, number, squash or screen flash | `src3d/run3d.js:429`, `:3812` | PARTIAL | 2 | hurt pose, screen flash, squash, T3 |
| PLY-6.10 | Low-HP red vignette (canvas-drawn edge glow) | | `main.js:41715-41735` | Low HP (below 30%): music slows to 0.82 + heartbeat every 0.85 s; no vignette | `src3d/run3d.js:3270-3274` | PARTIAL | 1 | add a red edge, T6 |
| PLY-6.11 | Not hurt during transitions, intro waits, frozen time | | `dexmoves.js:2786` | Only in 'play'; 1.2 s i-frames after landing and portals | `src3d/run3d.js:426`, `:2756`, `:3032` | MATCH | 0 | keep |
| PLY-6.12 | Resume grace: 0.7 s i-frames after any card / modal closes | | `main.js:35790`, `:33466` | None | none | MISSING | 1 | grace on resume, F |
| PLY-6.13 | Thorns stat hurts contact attackers | | `dexmoves.js:2831`, `:2890` | CACTUS CUP item: 20 per bump | `src3d/run3d.js:4004`, `src3d/items3d.js:40` | MATCH | 0 | keep |
| PLY-6.14 | Hurt log: every hit recorded by source for the death screen | | `dexmoves.js:2819-2822`, `:2853` | None | none | MISSING | 1 | "what got you" on results, T6 |

## PLY.7 Healing, shields and revives
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-7.01 | Regen is continuous every frame | | `dexmoves.js:3714` | Whole HP once a second | `src3d/run3d.js:3416-3417` | PARTIAL | 0 | per-frame regen, T4 |
| PLY-7.02 | Healing stat multiplies every heal | | `dexmoves.js:2766` | None | `src3d/run3d.js:421-424` | MISSING | 0 | maybe, T4 |
| PLY-7.03 | WOUND status: heals halved for its time, a "Wound!" popup | | `dexmoves.js:2776-2778` | None | none | MISSING | 0 | not needed |
| PLY-7.04 | Overheal: extra heal becomes a gold buffer up to the stat x max HP, decays 1%/s, absorbs first | | `dexmoves.js:2769-2770`, `:2811-2814`, `:3714` | None | none | MISSING | 1 | "Extra snack" buffer item, PB3 |
| PLY-7.05 | Shield stat: refills 25%/s after 3 s unhit, absorbs before HP | | `dexmoves.js:2815-2818`, `:3714` | None | none | MISSING | 1 | a bubble shield item, PB3 |
| PLY-7.06 | Lifesteal through a budget (max 8% max HP, refills 5%/s), shown as batched heal numbers | | `dexmoves.js:2772-2775`, `:3714` | BANDAGE ROLL: 15% chance to heal on a kill | `src3d/items3d.js:44` | PARTIAL | 0 | keep |
| PLY-7.07 | Rescue chain before death: Sturdy (1 HP, every 90 s), Focus Sash (once), Focus Band (chance) | | `dexmoves.js:2858-2867` | None | none | MISSING | 1 | "last bite" 1-HP save item, PB3 |
| PLY-7.08 | Revive items: 35% HP + 2.5 s i-frames, or 60% + 3 s, with a nuke | | `dexmoves.js:2861-2866`, `main.js:28786` | Revive (shop / Clockwork Heart): 50% HP, 2.5 s i-frames, blast 260 px, toast | `src3d/run3d.js:432-441`, `src3d/items3d.js:53` | MATCH | 0 | keep |
| PLY-7.09 | Regen items double after 4 s without a hit | | `dexmoves.js:3713` | None | none | MISSING | 0 | optional, PB3 |
| PLY-7.10 | Heal sources show a burst / numbers on the hero | | `dexmoves.js:3699`, `:3714` | Heal plays a sound; no visual | `src3d/run3d.js:421-424` | PARTIAL | 1 | green + burst and number, T3 |

## PLY.8 The ultimate
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-8.01 | An ULTIMATE on its own key (R): one per character, named per evolution form | ★ | `main.js:30076-30092` | None | none | MISSING | 3 | Super Move per hero, PB2 |
| PLY-8.02 | Passive charge: full in 95 s | ★ | `main.js:30059`, `:30172` | None | none | MISSING | 3 | PB2 |
| PLY-8.03 | Kill charge from a refilling budget: 0.4% a kill, budget 2.4% refilling 2.4%/s | | `main.js:30060-30061`, `:30158-30167` | None | none | MISSING | 2 | PB2 |
| PLY-8.04 | Big kills charge more: boss +20%, alpha +8%, elite +3%; getting hurt adds 35% of the HP fraction lost | | `main.js:30158-30170`, `dexmoves.js:2822` | None | none | MISSING | 2 | PB2 |
| PLY-8.05 | Ready cue: a gold ring, sparkle sound, toast "Ultimate ready! Press R: name"; deny sound if pressed early | | `main.js:30103-30117`, `:30172` | None | none | MISSING | 2 | PB2 |
| PLY-8.06 | Firing: hit-stop 0.32 s, portrait cut-in, screen tint, music duck to 0.35, 24 sparkles converge, ring 4.5, shake 0.25, rumble | ★ | `main.js:30174-30217` | None (we have the parts: portraits, hitStop, glow bursts) | `src3d/hud3d.js:362-368`, `src3d/run3d.js:3264` | MISSING | 3 | PB2 |
| PLY-8.07 | Invulnerable for the ult's duration + 0.6 s; 0.6 s attack pose aimed at the target | | `main.js:30200-30202`, `dexmoves.js:3958-3962` | None | none | MISSING | 2 | PB2 |
| PLY-8.08 | Damage 40 x (1 + 0.1 x level) x difficulty x (1 + 0.15 x evolution tier), radius x sqrt(area) | | `main.js:30196` | None | none | MISSING | 2 | PB2 |
| PLY-8.09 | Camera pulls back 2.6 u while the ult plays | | `main.js:36620`, `:36098-36099` | None | none | MISSING | 1 | PB2 |
| PLY-8.10 | "Home": after the ult you can be returned to where you cast it (0.4 s i-frames) | | `main.js:30128-30157` | None | none | N/A | 0 | not needed |
| PLY-8.11 | Settings: auto-ult (fires when a foe is within 26 and you are not anchored, or below 50% HP), quiet ult, pose off | | `main.js:30172`, `:30081-30084`, `:30202` | None | none | MISSING | 1 | PB2 |
| PLY-8.12 | Rate boosts: Lab +4% a level, friendship +5%, items x1.25 to x1.4 | | `main.js:30097-30099` | None | none | MISSING | 1 | PB2 |
| PLY-8.13 | A second super: MAX FORM (Mega / Giga / Dynamax) on F: charges from altars, hero grows, camera +4 u | | `dexmoves.js:11125-11145`, `main.js:42053` | None | none | MISSING | 1 | later "Super Dude suit" idea, PB6 |

## PLY.9 In-run growth
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-9.01 | The character EVOLVES mid-run at set levels (per roster; branch choice for some) | ★ | `main.js:33905-33922`, `rules.js:2980` | No form change | none | MISSING | 2 | "suit upgrades" at levels, PB3 |
| PLY-9.02 | Each stage: +12% damage and max HP, heal to max(HP %, 50%) + 30% | | `boss.js:222`, `dexmoves.js:2331-2334` | HERO GROWTH every 10 levels: Danny +10% damage, Kevin +10% area, Carlos +3% crit (max 4-5) | `src/snack/tuning.js:396-410`, `src3d/run3d.js:409` | PARTIAL | 1 | add a heal + bigger moment, PB3 |
| PLY-9.03 | Evolution cinematic 3.6 s: camera 3.6 u at pitch 0.22 orbiting, old / new forms flicker faster, beam, rings, music duck, 2.6 s i-frames | ★ | `main.js:35646-35745` | Growth is a toast only | `src3d/run3d.js:409-410` | MISSING | 2 | a growth moment (reuse evolveMoment), PB3 |
| PLY-9.04 | Result card: before / after stats, shake 0.6 | | `main.js:35778` | None | none | MISSING | 1 | PB3 |
| PLY-9.05 | Fully evolved: extra growth at level 24 and 44 (+12% damage and HP, "grew stronger") | | `dexmoves.js:2289-2303` | Covered by 9.02 schedule | `src/snack/tuning.js:396-410` | MATCH | 0 | keep |
| PLY-9.06 | Level-ups wait while an evolution or ult cast plays | | `main.js:36003-36005` | Level-up opens immediately | `src3d/run3d.js:411`, `:383-386` | MISSING | 1 | hold cards in big moments, T4 |
| PLY-9.07 | Level-up gives a ring + pillar at the hero | | `main.js:35590-35600` | Gold pillar + ground ring on level-up | `src3d/run3d.js:387-389` | MATCH | 0 | keep |

## PLY.10 Hero sprite presentation
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-10.01 | 8-direction sheets; the row is picked relative to the CAMERA so turning the camera turns the hero | ★ | `dexmoves.js:3966`, study `enemies.md:172-173` | Same: `dirRow` against camera forward / right | `src3d/engine3d.js:317-323`; DECISIONS H2 | MATCH | 0 | keep |
| PLY-10.02 | Small chunky frames: 40-48 px, 0.074 u per pixel (13.5 / u) | | `sprites.js:2683` | HD 114 x 122 px cells, about 72 texels / u | `src3d/gfx3d.js:128-145`; study `look.md:57` | DIFFERENT | 0 | keep (H2, H3) |
| PLY-10.03 | Animation states: idle, walk, attack, hurt (plus stunt anims) | | `dexmoves.js:3946-3963` | Walk, run, jump (6 phases by vertical speed), slide (4); idle = one standing frame | `src3d/gfx3d.js:152-185`; DECISIONS H7 | PARTIAL | 1 | idle breathe + hurt frame, T3 |
| PLY-10.04 | Anim rate follows speed (0.5 + speed / 7) | | `dexmoves.js:3937` | Stride-matched cycles, walk x0.75, run x0.7 | `src3d/gfx3d.js:170-181` | MATCH | 0 | keep (H7) |
| PLY-10.05 | Attack pose: a 0.3 s bob; standing still, the hero turns to face its aim | | `dexmoves.js:3954-3957` | Faces last move direction; weapons do not turn him | `src3d/run3d.js:3827` | MISSING | 1 | face the target when idle, T3 |
| PLY-10.06 | Kit moves act through the body: dash "stunts" move the sprite with afterimage ghosts | | `dexmoves.js:3964-3971`, `main.js:36662-36666` | None | none | MISSING | 1 | afterimages on slide, T3 |
| PLY-10.07 | Squash / stretch: jump -0.5, land 0.6, hurt 0.5, slide 0.4, decays 10/s | ★ | `dexmoves.js:3709`, `:3826`, `:3897`, `:3975` | None on the hero (only the teleport pop scale) | `src3d/run3d.js:3817-3823` | MISSING | 2 | sprite squash, T3 |
| PLY-10.08 | Billboard leans 35% toward the camera's up and is nudged toward the camera | | `sprites.js:2632`, study `enemies.md:135-137` | Screen-facing Babylon sprite (no lean) | `src3d/gfx3d.js:138` | PARTIAL | 1 | judge at high pitch, T1 |
| PLY-10.09 | Blob shadow 1.4 under the hero | | `dexmoves.js:4012-4015` | No shadow under the hero | `src3d/run3d.js:3835`; DECISIONS H8 | DIFFERENT | 0 | keep (H8) |
| PLY-10.10 | A light-blue ground ring (2.1 u) under the player every frame | | `dexmoves.js:4031-4043` | None | none | MISSING | 1 | ask Mark; helps in crowds, T6 |
| PLY-10.11 | Black pixel outline in the art plus the depth-outline pass | | study `look.md:48` | No outline | `src3d/gfx3d.js:128-145` | MISSING | 1 | 1-px dark edge, T1 |
| PLY-10.12 | Skins: shiny, classic, "my look" (mythic), spectral, flair aura and trail | | `dexmoves.js:3940-3999` | A "SKINS: CLASSIC" placeholder only | `src3d/front3d.js:297` | MISSING | 1 | 1-2 skins per hero, PB6 |
| PLY-10.13 | Invisibility shows the sprite at 50% | | `dexmoves.js:3968` | None | none | N/A | 0 | no invisibility |
| PLY-10.14 | Render scale for forms / evolution (x1.05-1.3 flicker) | | `dexmoves.js:3945`, `main.js:35700` | Teleport pop: grow from 0 with 1.25 overshoot over 0.45 s | `src3d/run3d.js:3817-3823` | PARTIAL | 0 | keep |
| PLY-10.15 | Hero body collision radius 0.5 u | | `dexmoves.js:2488` | 13 px = 0.41 u | `src3d/run3d.js:27` | MATCH | 0 | keep |

## PLY.11 The camera
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-11.01 | Default boom 9 u (zoom 4.5 to 26) | | `main.js:36605`, `:33508`, `:36093` | CLOSE 5.05 u (4.5 to 14), presets NORMAL 7.75, FAR 10.8, HIGH 9.9 | `src3d/engine3d.js:235-245` | DIFFERENT | 0 | keep (C2); try a PB preset (C3 Q4) |
| PLY-11.02 | Pitch 0.45 rad (range -0.25 to 1.25) | | `main.js:36092`, `:36606` | 0.45 (range 0.3 to 1.15) | `src3d/engine3d.js:235`, `:239` | MATCH | 0 | keep |
| PLY-11.03 | FOV 70 deg vertical, a player setting | | `main.js:36654` | 1.15 rad (66 deg) vertical landscape, 1.45 horizontal portrait; no setting | `src3d/engine3d.js:197-200` | PARTIAL | 1 | FOV slider, T6 |
| PLY-11.04 | Speed FOV: +0.8 deg per u/s above 8, up to +10, eased at 6/s | ★ | `main.js:36653-36656` | None | none | MISSING | 2 | sprint / slide FOV, T3 |
| PLY-11.05 | Exponential follow: XZ rate 18, Y rate 10 | ★ | `main.js:36605` | XZ locked to the hero (no lag); Y eased at 6/s taking 35% of the hop | `src3d/run3d.js:3448-3451` | PARTIAL | 1 | rate-18 follow, T3 |
| PLY-11.06 | Look-at 1.5 u above the target; camera +0.6 | | `main.js:36617`, `:36636` | Look-at 2.0 u ahead along camera forward, 0.2 above the eye height 0.85 | `src3d/engine3d.js:307-311` | PARTIAL | 0 | keep (looks ahead of the run) |
| PLY-11.07 | Terrain lift: 4 samples along the boom, clear by 0.8, camBlock cylinders; rises at 22/s, settles at 5/s | | `main.js:36639-36649` | One sample under the camera, clamp to ground + 1.2, instant | `src3d/engine3d.js:309` | PARTIAL | 1 | 4 samples, rise / settle, T1 |
| PLY-11.08 | Things in the way: camBlock lifts; props fade with a screen-door dither | | `main.js:36643`, study `world.md:55` | Buildings fade fully transparent; tall trees go see-through | `src3d/run3d.js:3453`; DECISIONS A5 | DIFFERENT | 0 | keep (A5) |
| PLY-11.09 | Trauma shake: trauma squared x 0.3 on smooth sine waves at 26 Hz, decays 2/s, capped 0.7, distance falloff 40 u | ★ | `main.js:34045-34056`, `:36650-36652` | Random jitter of shake x 0.5 u, linear decay 1/s, no cap or falloff | `src3d/run3d.js:3445-3450` | PARTIAL | 2 | trauma shake, T3 |
| PLY-11.10 | Shake settings: on / off and a strength slider | | `main.js:34048`, `:34055` | None | none | MISSING | 1 | shake setting, T6 |
| PLY-11.11 | Free camera yaw (mouse / stick); no auto-follow behind the run | | `main.js:36090-36093` | Drag / Q-E yaw plus AUTO-TURN that swings behind the run (1.6 touch, 0.7 desktop) | `src3d/engine3d.js:283-302`; DECISIONS C1 | DIFFERENT | 0 | keep (C1) |
| PLY-11.12 | Wheel zoom 1 u a notch, saved to settings | | `main.js:36093` | Wheel / pinch / Z-X zoom, saved `pc3d.cam` | `src3d/engine3d.js:71-74`, `:262-276` | MATCH | 0 | keep |
| PLY-11.13 | Cinematic blend system: follow a target, own dist / pitch / orbit, eases in 0.6 s, out 1.4 s, smoothstep | | `main.js:36095`, `:36610-36620` | `C.cine` for intro swoop and death push-in (eased 8/s) | `src3d/run3d.js:2660-2707`, `:2833-2838` | PARTIAL | 1 | one blend helper for bosses / growth, T5 |
| PLY-11.14 | Yaw-back: after a capture / cinematic the yaw eases home at 3.2/s | | `main.js:36087-36088` | Yaw reset to 0 at stage start | `src3d/run3d.js:2644` | PARTIAL | 0 | keep |
| PLY-11.15 | Arena: the boom is clamped inside the arena radius (min 2.5) | | `main.js:36624-36634` | None; the arena wall is drawn | `src3d/run3d.js:3800-3807` | MISSING | 0 | optional, PB1 |
| PLY-11.16 | Menu camera presets per screen (main r 12, select r 15, maps r 30), eased | | `main.js:47825-47846` | Lab camera per station + slow menu orbit | `src3d/lab3d.js:380-397`, `src3d/main3d.js:111` | MATCH | 0 | keep |
| PLY-11.17 | FOV kept correct across screens | | `main.js:36654` | BUG: phone plays at FOV 1.2 (lab's) not 1.45 after the drop-in | `src3d/run3d.js:2663`, `:2750`, `src3d/lab3d.js:391` | PARTIAL | 2 | fix, F |
| PLY-11.18 | Hit-stop as a global time scale x0.08 for big beats | | `main.js:36081`, `:34057-34059` | Hit-stop freezes play (punish 0.13, boss beats) | `src3d/run3d.js:3264`, `:2057` | MATCH | 0 | keep |

## PLY.12 Keyboard, mouse and gamepad
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-12.01 | Defaults: WASD / arrows, Space jump, Shift slide, E interact, R ult, F form, M map, P pause | | `sprites.js:233-261`, `dexmoves.js:2172-2176` | WASD / arrows, Space hop, C / Ctrl slide, Shift sprint, Tab / M map, Esc / P pause, V camera | `src3d/engine3d.js:18-26`, `src3d/main3d.js:86-97` | MATCH | 0 | keep |
| PLY-12.02 | Full rebinding: 27 actions, conflict groups, labels shown everywhere | | `sprites.js:262`, `main.js:995`, `:41248` | None | none | MISSING | 1 | rebind screen, T6 |
| PLY-12.03 | Pointer lock: the mouse turns the camera freely (sensitivity x 0.0024, invert Y) | | `main.js:1188-1193`, `:36091-36092` | Drag to turn (0.0065 rad/px) and tilt; Q/E, R/F keys | `src3d/engine3d.js:56-66`, `:283-288` | PARTIAL | 1 | sensitivity + invert, T6 |
| PLY-12.04 | GAMEPAD: Xbox / PlayStation / Switch glyphs, picks the active pad, menus navigable | | `sprites.js:404-406`, `:885-918`, `:920-930` | No gamepad | none | MISSING | 2 | gamepad (DECISIONS 14.3 open), T6 |
| PLY-12.05 | Pad sticks: radial deadzone 0.15 (setting 0.05-0.4), drift calibration, quadratic right-stick look | | `sprites.js:450-452`, `:826-858` | None | none | MISSING | 1 | with 12.04, T6 |
| PLY-12.06 | Rumble: dual-rumble on hurt / ult / booms, at most every 450 ms, setting | | `sprites.js:488-500`, `dexmoves.js:2830` | None | none | MISSING | 1 | with 12.04 (+ phone vibrate), T6 |
| PLY-12.07 | Key hints hidden on touch, pad glyphs swap in when a pad is used | | `main.js:19286-19292`, study `ui_sound.md:203` | Key help text in pause only; no swap | `src3d/main3d.js:74-76` | PARTIAL | 0 | keep |
| PLY-12.08 | Blur / pagehide / visibility release every held key | | `main.js:1040`, `:37605-37607` | Blur clears keys, stick and camera drag | `src3d/engine3d.js:27` | MATCH | 0 | keep |

## PLY.13 Touch controls and HUD layout
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-13.01 | Floating stick where the left thumb lands (left 42% of the screen) | ★ | `main.js:37465-37473` | Floating stick in the left 50% | `src3d/engine3d.js:38-41` | MATCH | 0 | keep (C4) |
| PLY-13.02 | Stick radius 46 px x scale; the base follows the thumb past 1.15 radius | | `main.js:37427-37429`, `:37481-37486` | Full at 54 px; base stays put (knob clamps at 40) | `src3d/engine3d.js:139`, `src3d/hud3d.js:93-99` | PARTIAL | 0 | follow the thumb, T6 |
| PLY-13.03 | Touch stick is DIGITAL: under 10% nothing, over it full speed | | `main.js:37428`, `:37488-37489` | Analog 6-54 px; full stick also sprints | `src3d/engine3d.js:139`, `src3d/run3d.js:3293` | DIFFERENT | 0 | keep (C4, M1: sprint needs analog) |
| PLY-13.04 | Fixed-stick option | | `main.js:37466-37469` | None | none | MISSING | 0 | optional, T6 |
| PLY-13.05 | Right side: drag to look (x3), two fingers to pinch-zoom | | `main.js:37475-37500`, `:37427-37432` | Right half drag turns / tilts, pinch zooms | `src3d/engine3d.js:42-66` | MATCH | 0 | keep |
| PLY-13.06 | Buttons: JUMP, SLIDE, LOCK, ULT ring, FORM, ACT, incense, bag, potion, PAUSE, AIM, fullscreen | ★ | `main.js:37540-37580` | HOP, SLIDE, CAM (+ pause, map in the HUD) | `src3d/hud3d.js:37-39` | PARTIAL | 1 | ULT button with PB2, fullscreen, T6 |
| PLY-13.07 | Touch scale 0.5-1.5 and opacity 0.2-1 settings | | `main.js:37440-37445` | None | none | MISSING | 1 | HUD / button size, T6 |
| PLY-13.08 | HUD editor: 9 anchors, per-block scale 0.5-2, opacity, hide; separate PC and touch layouts; stick / jump / slide / pause cannot hide | | `hudlayout.js:5-160` | None | none | MISSING | 1 | later, T6 |
| PLY-13.09 | Player HP bar follows the hero (or fixed), offset setting | | `hudlayout.js:183-187` | HP bar in the top HUD | `src3d/hud3d.js:28` | PARTIAL | 0 | optional, T6 |
| PLY-13.10 | Stick safety: release on blur, pagehide, visibility; pointer + touch capture on window; letGo if no touches | | `main.js:37588-37640` | Same and more: re-anchor a held thumb, recover a cancelled pointer within 3 s, watchdog | `src3d/engine3d.js:77-120`; DECISIONS C5 | MATCH | 0 | keep (C5) |
| PLY-13.11 | Tap the minimap to open the map | | `main.js:37455-37464`, `:37501-37503` | MAP from the HUD / keys | `src3d/main3d.js:92-93` | PARTIAL | 0 | keep |
| PLY-13.12 | No browser gestures: touchstart / touchmove default prevented | | `main.js:37582-37590` | Same on canvas and buttons | `src3d/engine3d.js:76`, `src3d/hud3d.js:48-54` | MATCH | 0 | keep |

## PLY.14 Aim and convenience
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-14.01 | Auto-aim: nearest in range WITH line of sight; healers / shielders first | ★ | `main.js:34488-34506` | Nearest in range, no line of sight or priority | `src3d/run3d.js:692-699` | PARTIAL | 1 | sight check + priority snacks, T3 |
| PLY-14.02 | Target LOCK (right click / button): keeps one target while within 1.6x range | | `main.js:34470-34472`, `:37548` | None | none | MISSING | 1 | lock on bosses, T6 |
| PLY-14.03 | Manual aim mode: aim along the camera, crosshair shown | | `main.js:34474-34485`, `:42942` | None | none | MISSING | 0 | not needed for kids |
| PLY-14.04 | Auto-run toggle (T): keeps walking forward | | `dexmoves.js:3731`, `sprites.js:245` | None (AUTO-TURN covers phones) | none | MISSING | 0 | optional, T6 |
| PLY-14.05 | Hold level-ups (K) and open them later (L), a setting | | `main.js:35473-35491` | Cards open the moment you level | `src3d/run3d.js:411` | MISSING | 1 | hold option, T4 |
| PLY-14.06 | Input lock: R pressed within 350 ms of leaving play is ignored in the modal | | `main.js:36205` | BUG: a key in the same frame picks a card; Enter held runs into a stage | none | MISSING | 2 | tap lock, F |
| PLY-14.07 | Clean-FX key (H) to hide your own effects | | `sprites.js:249`, `dexmoves.js:3693` | None | none | MISSING | 0 | optional, T6 |

## PLY.15 Death and its presentation
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-15.01 | On death: time scale 0.25, defeat sound, music intensity 0, results after 0.6 s | | `main.js:34967-34970` | 'dying' 1.8 s: fade to black 1.5 s, music to x0.6, results | `src3d/run3d.js:2826-2840` | MATCH | 0 | keep |
| PLY-15.02 | Hero shows the hurt pose when dead | | `dexmoves.js:3963` | Hero topples 90 deg over 0.45 s; camera pushes in to 3.2 u, pitch 0.34 | `src3d/run3d.js:2835-2838` | MATCH | 0 | keep |
| PLY-15.03 | Death snapshot: what hurt you over the last seconds, shown on results | | `dexmoves.js:2853-2856`, `:2140-2170` | Results: time, level, kills, gold, best; no cause | `src3d/run3d.js:2851-2853` | MISSING | 1 | "Got you: FRY x12" line, T6 |
| PLY-15.04 | Rescue causes kept (why each save fired) | | `dexmoves.js:2843-2849` | None | none | MISSING | 0 | with 15.03 |
| PLY-15.05 | Co-op: downed, bleed-out, revive by a partner (2.5 s i-frames) | | `main.js:32125`, `:31294` | None | none | N/A | 0 | no co-op (PB7) |
| PLY-15.06 | Region-cleared grace: dying after the region is won still counts as a win | | `main.js:34960-34969` | None | none | MISSING | 0 | optional, PB1 |
| PLY-15.07 | Victory locks i-frames at 99 and slows time to 0.25 | | `main.js:34927-34932` | Win goes straight to results (the king's staged defeat first) | `src3d/run3d.js:2827` | PARTIAL | 0 | keep |

## PLY.16 Character meta
| ID | Marker | ★ | PB evidence | Ours | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| PLY-16.01 | Per-character FRIENDSHIP XP a run: 8 / min + 2 sqrt(kills) + 15 a boss (cap 12) + win 60 x (1 + tier) | ★ | `cosmetics.js:1322-1325` | Only global rank, runs, wins | `src3d/front3d.js:292` | MISSING | 2 | hero mastery, PB3 |
| PLY-16.02 | Friendship perks at 3-20: +10 HP, +3% speed, +1 reroll, +2 armour, +1 skip, ult +5%, +1 banish, +5% XP | | `cosmetics.js:1326-1387` | None | none | MISSING | 2 | kid-sized perks per hero, PB3 |
| PLY-16.03 | Friendship tiers Bronze to Rainbow with titles, frames, a form at 5, a plate at 22 | | `cosmetics.js:1400-1424`, `:1430-1460` | None | none | MISSING | 1 | badges per hero, PB3 |
| PLY-16.04 | Characters unlock by CHALLENGES ("survive 15 minutes", "sleep 8,000") | | `looks.js:40-44` | Heroes are open or hidden; no unlock path | `src3d/front3d.js:77-85` | MISSING | 1 | unlocks when hidden heroes return (14.4), PB6 |
| PLY-16.05 | Rarity rank per character (common to legendary) | | `looks.js:41` | None | none | N/A | 0 | no gacha-style ranks |
| PLY-16.06 | Per-starter treasure sets (items, titles, frames, looks) | | `cosmetics.js:2041-2060` | None | none | MISSING | 0 | later cosmetics, PB6 |
| PLY-16.07 | Lab upgrades feed the character (base stats, ult rate) | | `dexmoves.js:2205`, `main.js:30098` | SHOP / Lab stations feed every hero | `src3d/run3d.js:261-271`, `src3d/lab3d.js` | MATCH | 0 | keep |

## Ours only
| ID | What we have | Evidence | Keep / note |
|---|---|---|---|
| PLY-O.01 | Stamina SPRINT x1.4 with the WINDED latch (no sprint until 40%), eased speed | `src3d/run3d.js:3286-3298`; M4 | Keep: Megabonk feel, stutter-free |
| PLY-O.02 | The DROP-IN intro: camera swoop, stage card, meteor landing, FOV punch, hero card, GO | `src3d/run3d.js:2655-2760` | Keep: stronger arrival than PB's |
| PLY-O.03 | DEATH CINEMATIC: push-in, the hero topples, fade, music sags | `src3d/run3d.js:2826-2840` | Keep |
| PLY-O.04 | Low-HP music slows to 0.82 and a heartbeat plays | `src3d/run3d.js:3270-3274` | Keep; add a red edge to match |
| PLY-O.05 | HOP over low props while rising (hop peak reach), rooftops as floors, jump pads | `src3d/run3d.js:3316-3322`, `:3395-3402`; M5, W8 | Keep |
| PLY-O.06 | "NICE HOP!" praise when a hop dodges a zone | `src3d/run3d.js:2062-2065` | Keep |
| PLY-O.07 | Dedicated HD jump (6 phases) and slide (4) animation rows, stride-matched walk / run | `src3d/gfx3d.js:147-185`; H7 | Keep: PB has no jump frames |
| PLY-O.08 | Camera AUTO-TURN behind the run (one-thumb play) and 4 named presets, V / CAM to cycle | `src3d/engine3d.js:240-245`, `:297-302`; C1 | Keep |
| PLY-O.09 | Fog pushed back as the camera pulls out | `src3d/engine3d.js:295` | Keep |
| PLY-O.10 | Stick re-anchor and lost-pointer recovery beyond PB's letGo | `src3d/engine3d.js:82-103`; C5 | Keep |
| PLY-O.11 | Hero abilities you can SEE: Carlos's moons orbiting, Kevin's rally trail | `src3d/run3d.js:2273-2280` | Keep |
| PLY-O.12 | Teleport-in pop (grow with overshoot) from the lab pad | `src3d/run3d.js:3817-3823`, `src3d/front3d.js:398` | Keep |
| PLY-O.13 | Wading: splash ring, drops, a slosh sound per step | `src3d/run3d.js:3365-3369` | Keep |

## Summary
- Counts by status (169 markers, 23 ★): MATCH 40, PARTIAL 41, DIFFERENT 9, MISSING 73, N/A 6.
- ★ core essentials and status:
  - PLY-1.03 signature kit per hero: PARTIAL
  - PLY-1.04 signature passive: MATCH
  - PLY-3.01 walk speed in hero heights: MATCH
  - PLY-3.03 snappy ground control: MATCH
  - PLY-4.01 jump about 1 hero height, 0.7 s: MATCH
  - PLY-5.01 slide burst: PARTIAL
  - PLY-5.06 dive-slam: MISSING
  - PLY-6.01 hit i-frames: MATCH
  - PLY-6.09 the hurt feedback pack: PARTIAL
  - PLY-8.01 the ultimate: MISSING
  - PLY-8.02 95 s charge: MISSING
  - PLY-8.06 ult firing presentation: MISSING
  - PLY-9.01 evolving mid-run: MISSING
  - PLY-9.03 evolution cinematic: MISSING
  - PLY-10.01 camera-relative 8 directions: MATCH
  - PLY-10.07 squash and stretch: MISSING
  - PLY-11.04 speed FOV: MISSING
  - PLY-11.05 exponential follow: PARTIAL
  - PLY-11.09 trauma shake: PARTIAL
  - PLY-13.01 floating touch stick: MATCH
  - PLY-13.06 the touch button set: PARTIAL
  - PLY-14.01 smart auto-aim: PARTIAL
  - PLY-16.01 per-hero mastery: MISSING
- Top 10 gaps, by impact on feel:
  1. PLY-8.01/8.02/8.06 No ultimate: no charge to watch, no big button moment (PB2).
  2. PLY-6.09 The hurt reads weak: no hurt pose, squash, number or screen flash (T3).
  3. PLY-11.09 Shake is random jitter, no trauma curve, cap or falloff (T3).
  4. PLY-11.05 / 11.04 Camera has no follow lag and no speed FOV, so sprint and slide feel flat (T3).
  5. PLY-10.07 No squash / stretch on hop, land, hurt or slide (T3).
  6. PLY-5.06 / 5.07 No dive-slam: the slide key does nothing special in the air (T3).
  7. PLY-9.01 / 9.03 Heroes never change mid-run; growth is a toast (PB3).
  8. PLY-14.06 / 6.12 Input lock and resume grace missing: stray picks and hits right after a card (F).
  9. PLY-11.17 Phone FOV bug: 1.2 instead of the signed-off 1.45 after the drop-in (F).
  10. PLY-16.01 / 16.02 No per-hero mastery, so playing a hero builds nothing of its own (PB3).
- Our 5 biggest strengths here:
  1. The drop-in intro and the death cinematic (PLY-O.02, O.03).
  2. Sprint with the winded latch plus the double hop, rooftops and jump pads (O.01, O.05).
  3. HD heroes with real jump and slide animation sets, stride-matched (O.07).
  4. Touch stick that can never stick, and one-thumb AUTO-TURN (O.08, O.10).
  5. Visible hero abilities and low-HP music that tells you you are in trouble (O.04, O.11).
