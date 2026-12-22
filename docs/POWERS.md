# The powers: PokéBonk's system and ours (v0.99.80)

Mark, 2026-12-23: "see how Pokebonk does their power-ups and the scaling throughout the game so that we can
copy the same kind of like progression and their abilities, like the average archetypes ... make sure we have
similar stuff, similar abilities, similar build-up."

Their method, our own weapons, names, art and words. Study: `pokebonk_study/combat.md`, `progression.md`.
Code: `src3d/powers3d.js`; every number: `POWERS3D` in `src/snack/tuning.js`.

## Archetypes

| PokéBonk | what it does | ours |
|---|---|---|
| bolt | a straight shot | RESIZER RAY |
| barrage | a quick string of small shots | POPCORN POPPER (new), PORTION BLASTER (a spread) |
| homing | finds its target | SPRINKLE SWARM |
| bolt + bounce | caroms on | JAWBREAKER |
| boomerang | out and back | PIZZA CUTTER |
| orb (with a status) | a shot that chills | FREEZE RAY |
| charged beam | wind up, then a big one | ESPRESSO CANNON |
| beam | a line through everybody | COMET BEAM (Carlos) |
| chain | hops snack to snack | TOASTER ZAP |
| orbit / spin | circles you | WHISK CYCLONE |
| aura | hurts what is near | ROPE CYCLONE (now for everyone) |
| nova | a ring around you | SALT SHAKER |
| strike | a close swing | SKILLET SWING |
| cone | a fan in front | MICROWAVE BLAST |
| wave | a wall that rolls out | PUDDING WAVE (new) |
| lob | arcs over and splashes | KETCHUP ARTILLERY |
| meteor / smite | falls from the sky | MEGA GUMBALL (new), RESCUE STRIKE (Kevin) |
| dash | a charge down a line | ROLLING PIN (new) |
| trap | waits, then booms | JELLO TRAPS (new), THORN SEEDS (now for everyone) |
| trail | burns behind you | GREASE TRAIL |
| vortex | pulls a crowd together | VORTEX MIXER |
| drain | takes health for you | SMOOTHIE STRAW (new) |
| (allies) | helpers that shoot | THE GIZMOTRON, POCKET SENTRY (now for everyone) |
| (none) | blocks / bites back | FRIDGE WALL, PINEAPPLE GUARD (ours) |
| weather, buff, random | 14 s of a boost | not yet |

## The build-up, side by side

| rule | PokéBonk | ours before | ours now |
|---|---|---|---|
| a weapon level | +8% damage + 2 random stats of its archetype (3 at Epic) | a fixed list | the same rule |
| amounts | dmg 22%, speed 8%, +1 shot, size 15%, crit 5% ... x rarity | hand-made | the same |
| rarity | x1 / 1.2 / 1.45 / 1.75 / 2.1 on the card | a small damage bonus | the whole card |
| the card | exact numbers | "Hits harder!" | exact numbers + what it evolves with |
| past the top | fusions level on, 5 stars, inherit both parents | an evolution was the end | evolutions keep your rolls, 5 stars |
| passives | 25, 10 levels, families .65 / .45 / .35 / .25 | 10, 5 levels, all alike | 19, 8 levels, the same families |
| same stat twice | adds inside a source, multiplies across | mixed | the same rule |
| crit | 5% base, past 100% a mega-crit | items only | the same (x2, then x3) |
| armor | a / (a + 45) | minus a flat number | the same (shop armor stays flat) |
| XP | 8 + 5.5 L + L^1.8 | steps with walls at 20 / 40 | the same curve x 0.55 |
| streak | 3 s window, 11 marks | none | the same marks |
| nobody in reach | the move waits | fired at air | waits |
| too fast / too big | turns into damage | capped | turns into damage |
| snack HP by the minute | +30% a minute + 15% of its square | the same x 0.65 | +30% + 27% of its square, x 0.76 |

Bot, a full Jungle Island run (cannot be knocked out): before, LV 17, one weapon done, 1 passive; now LV 24-27, an
evolved weapon with stars, a second near the top, 2-3 more growing, 2-3 passives. With real health (3 runs each):
before, knocked out at 2:10-2:55 in zone 1-2; now at 4:00-6:15, always in zone 3, nobody beat the King. If Mark finds
it too easy: DIRECTOR3D.HP_K up (0.85-1.0 were tried: the opening drags) or DMG_LIN / CROWD_K up.

## Next in this system

1. DONE in v0.99.82: FLAVORS + COMBOS (their types, statuses, reactions): src3d/flavor3d.js, FLAVOR3D.
2. DONE in v0.99.81: the BIG MOVES (their ultimate): src3d/ult3d.js, ULT3D.
3. DONE in v0.99.83: FUSION (their machine): src3d/fusion3d.js, FUSE3D, pokebonk_study/fusions.md.
4. "Boost" powers (their buff / weather).
