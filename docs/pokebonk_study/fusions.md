# Fusions: why PokéBonk's make sense, and ours (v0.99.83)

Mark, 2026-12-24: "Let's really work on phase 5, the fusing of the weapons, their combinations and all. Make sure
that they make sense the same way they do in" PokéBonk. Their method in our own words; none of their fusions,
names, code or looks are used.

## Their rules

| rule | PokéBonk |
|---|---|
| who can fuse | any two moves at the top level (8) that are not fusions |
| where | a machine on the map, once per visit; a short scene, then a banner |
| what you get, best match first | 1. a named pair of two exact moves (213) 2. a reaction, if the two TYPES react (8) 3. the same type twice: a giant of it (18) 4. unrelated: a "glitch" that turns into a random one each time |
| how a good one is built | the first parent SETS UP (gathers, freezes, marks, rains), the second PAYS OFF (the big hit); you recognise both; about one cast every 3-4 s, about 4 hits a target |
| upgrades | both parents' bonuses add up (waits multiply); it levels on, 5 stars |
| slots | two become one: a slot is free |
| too big / too fast | past a cap it turns into damage |
| help | cards say "this makes X ready" / "goes with Y"; the pause screen lists what each needs |
| a second way | two moves can also just SHARE a slot with a small bonus (not built here) |

## Ours: `src3d/fusion3d.js`, knobs `FUSE3D`

- THE BLENDER stands near the start of every zone. When two weapons can fuse and you are far away, it comes to
  you (our maps are big, our zones short). Once a zone; not in the King's arena.
- Level 6, not 8: one of their zones is as long as our whole run. With 8 the bot fused in 1 run of 3 (at 4:15); with 6 in
  3 of 4 (first at 2:26-4:06). It is a choice: fuse early, or evolve first (an evolved parent: x1.35 and more stars).
- EVERY pair makes sense. Instead of their glitch, the four flavor pairs that do not react are foods too.

| 1. RECIPES (setup + payoff) | |
|---|---|
| PIZZA PARTY = Pizza Cutter + Ketchup | BUTTER BLAST = Grease Trail + Popcorn |
| ICE CREAM ROLLER = Freeze Ray + Rolling Pin | BUBBLE TEA = Gumball + Smoothie Straw |
| ROBOT PARADE = Sentry + Gizmotron | SHRINK HOLE = Vortex + Resizer Ray (Danny) |
| JELLO AIR DROP = Jello Traps + Rescue Strike (Kevin) | MILKSHAKE GALAXY = Whisk + Comet Beam (Carlos) |
| LIGHTNING LASSO = Rope + Toaster Zap | MOCHA TSUNAMI = Espresso + Pudding Wave |
| HOME RUN = Jawbreaker + Skillet | SNOW GLOBE = Fridge Wall + Salt Shaker |
| PINEAPPLE PATCH = Thorn Seeds + Pineapple | CONFETTI CANNON = Portion Blaster + Sprinkles |
| FROZEN DINNER = Freeze Ray + Microwave | (every weapon is in at least one) |

| 2. FLAVOR MIXES | |
|---|---|
| frosty + crunchy SNOWBALL SMASH | sticky + fizzy SUGAR STORM |
| sizzly + frosty TEA KETTLE | sizzly + sticky CARAMEL VOLCANO |
| sizzly + fizzy SODA ROCKETS | sticky + frosty SUNDAE DROP |
| crunchy + fizzy POPPING CANDY | fizzy + frosty SLUSHIE BLASTER |
| crunchy + sticky CANDY BAR SLAM | crunchy + sizzly NACHO VOLLEY |

3\. SAME FLAVOR: HOT SAUCE TORNADO, BIG BUBBLE, BLIZZARD, SODA FOUNTAIN, COOKIE CRUSHER.

The hits carry the right flavor at the right moment (the set-up freezes, the pay-off is crunchy), so the combos of
v0.99.82 go off inside a fusion by themselves.

Sizes (crowd of 24, damage a second): two level 8 weapons ~750; a fusion of them ~1,000 (740-1,370); of two evolved ones
~2,000; 5 stars ~2,000. `POW` holds each one's size: measure again after changing any of them.
