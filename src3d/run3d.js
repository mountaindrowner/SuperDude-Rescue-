// run3d.js - the MAIN STREET 3D arcade run. Megabonk's core: run around
// a real 3D street, survive, scoop up XP and gold, level up, get huge.
// It plays by SNACK ATTACK's book: the same wave table, the same timed
// events (golden snacks, rings, BIG FRANK at 7:30), the same XP curve,
// passives, hero growth and the 15:00 clear into OVERTIME - every knob
// is read from src/snack/tuning.js, nothing is re-tuned here. Gold goes
// into the Snack Attack wallet, so the 3D street feeds the same shop.
window.PC3 = window.PC3 || {};
(function () {
  var U = 32, S = PC.SNACK, A3 = S.ARCADE3D || { RUN_SEC: S.RUN_SEC, CLOCK: 1, XP_MULT: 1 };
  var ROSTER = ['fry', 'popcorn', 'hotdog', 'toast', 'pretzel'];
  // 3D reads smaller than 2D top-down, so snacks are built about hero
  // size (models3d.js; h = units tall, r = collision px). Speeds / HP / damage stay
  // the 2D table's (systems/spawn.js PC.ENEMY_DEFS).
  var LOOK = { fry: { h: 1.3, r: 13 }, popcorn: { h: 1.25, r: 13 }, hotdog: { h: 1.3, r: 16 },
               toast: { h: 1.45, r: 16 }, pretzel: { h: 2.0, r: 24 },
               // ADVENTURE PARK (v0.99.3)
               apple: { h: 1.2, r: 13 }, peeler: { h: 1.4, r: 13 }, banana: { h: 1.6, r: 16 }, tomato: { h: 1.4, r: 17 }, melon: { h: 1.9, r: 24 },
               // THE UNDERGROUND (v0.99.8)
               blob: { h: 1.0, r: 12 }, drip: { h: 1.05, r: 9 }, eggy: { h: 1.35, r: 15 }, moldy: { h: 1.4, r: 16 }, heap: { h: 1.9, r: 24 },
               // SUPER DUDE LABS (v0.99.7)
               zipper: { h: 1.0, r: 11 }, sodacan: { h: 1.35, r: 14 }, chipbag: { h: 1.4, r: 16 }, menace: { h: 1.4, r: 20 }, burger: { h: 1.75, r: 24 },
               // SWEET SUBURBS (v0.99.6)
               chipbit: { h: 1.2, r: 11 }, donut: { h: 1.2, r: 13 }, cupcake: { h: 1.35, r: 16 }, frosting: { h: 0.9, r: 20 }, golemite: { h: 2.0, r: 24 } };
  // v0.82.2 (Mark: "a little bit smaller... size appropriate for a door"):
  // 1.9 -> 1.45 units; the painted doors are ~1.5 (city3d.js wall atlas)
  var HERO_H = 1.45, HERO_R = 13;
  PC3.HERO_H = HERO_H;
  var JUMP_V = 7.6, GRAV = 22, DODGE_ALT = 0.62;   // a hop clears snacks
  // v0.87.0 (build plan 1d): two 3D-only snacks with real behaviours
  var EXTRA = {
    fizz:    { hp: 14, spd: 118, dmg: 4, xp: 2, kb: 1, h: 1.25, r: 13 },   // FIZZ BOMB: gets close, hisses, explodes
    slinger: { hp: 30, spd: 74,  dmg: 6, xp: 3, kb: 0.8, h: 1.4, r: 15 },  // SAUCE SLINGER: lobs sauce at red circles
    // v0.99.5 Megabonk's enemy ROLES (build plan 2f): darter packs, flyers,
    // straight shooters, splitters, rollers (+ an armored tank variant)
    gummy:    { hp: 9,  spd: 150, dmg: 5,  xp: 1, kb: 1,   h: 0.95, r: 11, beh: 'dash', pack: 4 },
    bubble:   { hp: 12, spd: 96,  dmg: 6,  xp: 1, kb: 1,   h: 1.0,  r: 13, beh: 'fly' },
    berry:    { hp: 12, spd: 100, dmg: 6,  xp: 1, kb: 1,   h: 1.0,  r: 13, beh: 'fly' },
    squirt:   { hp: 24, spd: 50,  dmg: 6,  xp: 2, kb: 0.8, h: 1.45, r: 14, beh: 'shoot' },
    corn:     { hp: 24, spd: 50,  dmg: 6,  xp: 2, kb: 0.8, h: 1.4,  r: 14, beh: 'shoot' },
    cheese:   { hp: 40, spd: 60,  dmg: 8,  xp: 2, kb: 0.6, h: 1.3,  r: 18, split: 'wedge' },
    grape:    { hp: 40, spd: 60,  dmg: 8,  xp: 2, kb: 0.6, h: 1.35, r: 18, split: 'grapelet' },
    wedge:    { hp: 8,  spd: 112, dmg: 4,  xp: 1, kb: 1,   h: 0.7,  r: 9 },
    grapelet: { hp: 8,  spd: 112, dmg: 4,  xp: 1, kb: 1,   h: 0.65, r: 9 },
    meatball: { hp: 30, spd: 300, dmg: 10, xp: 1, kb: 0,   h: 0.84, r: 15, beh: 'roll' },
    shaker:   { hp: 26, spd: 52,  dmg: 6,  xp: 2, kb: 0.8, h: 1.4,  r: 14, beh: 'shoot' },
    jelly:    { hp: 44, spd: 60,  dmg: 8,  xp: 2, kb: 0.6, h: 1.3,  r: 18, split: 'jellylet' },
    jellylet: { hp: 9,  spd: 115, dmg: 4,  xp: 1, kb: 1,   h: 0.65, r: 9 },
    gumball:  { hp: 30, spd: 310, dmg: 10, xp: 1, kb: 0,   h: 0.84, r: 15, beh: 'roll' },
    coconut:  { hp: 30, spd: 300, dmg: 10, xp: 1, kb: 0,   h: 0.84, r: 15, beh: 'roll' },
    cola:     { hp: 14, spd: 100, dmg: 7,  xp: 1, kb: 1,   h: 1.1,  r: 13, beh: 'fly' },
    nuggetbox:{ hp: 48, spd: 58,  dmg: 9,  xp: 2, kb: 0.6, h: 1.2,  r: 18, split: 'nugget' },
    gloopbat: { hp: 14, spd: 104, dmg: 7,  xp: 1, kb: 1,   h: 1.0,  r: 13, beh: 'fly' },
    stinky:   { hp: 28, spd: 52,  dmg: 7,  xp: 2, kb: 0.8, h: 1.4,  r: 14, beh: 'shoot' },   // v0.99.89 STINKY CHEESE: puffs stink clouds
    core:     { hp: 10, spd: 150, dmg: 5,  xp: 1, kb: 1,   h: 1.0,  r: 11, beh: 'dash', pack: 4 },   // v0.99.89 APPLE CORES: the leftovers' dashing pack
    puff:     { hp: 28, spd: 50,  dmg: 7,  xp: 2, kb: 0.8, h: 1.4,  r: 14, beh: 'shoot' },
    slimeball:{ hp: 50, spd: 58,  dmg: 9,  xp: 2, kb: 0.6, h: 1.2,  r: 18, split: 'slimelet' },
    slimelet: { hp: 10, spd: 118, dmg: 4,  xp: 1, kb: 1,   h: 0.6,  r: 9 },
    boulder:  { hp: 34, spd: 300, dmg: 11, xp: 1, kb: 0,   h: 0.84, r: 15, beh: 'roll' },
    nugget:   { hp: 10, spd: 115, dmg: 4,  xp: 1, kb: 1,   h: 0.6,  r: 9 },
  };
  var FIZZ_FUSE = 1.0, FIZZ_R = 120, FIZZ_DMG = 12, SAUCE_DMG = 10;
  var RISE_T = 0.45;    // v0.85.0: snacks rise out of the ground (Megabonk)
  var PICK_3D = 1.3;     // 3D pickup reach vs 2D (third-person depth is hard to judge)
  var SPAWN_R0 = 440, SPAWN_R1 = 580, FAR_R = 1400;
  var FRANK = { hp: 3000, spd: 100, contact: 20, name: 'BIG FRANK' };   // systems/boss.js PC.BOSS_D1
  // v0.99.3 STAGES: each stage's snacks (tiers 0-4) and its boss family
  var STAGE_DEF = {
    street: { roster: ['fry', 'popcorn', 'hotdog', 'toast', 'pretzel'], boss: { key: 'frank', name: 'BIG FRANK', short: 'FRANK', hp: 3000, spd: 100, contact: 20, sc: 3.3, h: 1.4 },
      crusher: 'PRETZEL CRUSHER', helpers: 'HOT DOG HELPERS!', name: 'MAIN STREET',
      ex: { dasher: 'gummy', flyer: 'bubble', shooter: 'squirt', splitter: 'cheese', roller: 'meatball' } },
    // v0.99.60 THE JUNGLE ISLAND (stage 2, jungle3d.js): the island's own chocolate snacks + the
    // guardian's own moves come next; until then the tropical fruit crowd + a first guardian
    jungle: { roster: ['apple', 'banana', 'peeler', 'tomato', 'melon'], boss: { key: 'guardian', name: 'THE TEMPLE GUARDIAN', short: 'GUARDIAN', hp: 3800, spd: 96, contact: 22, sc: 2.9, h: 1.75 },
      crusher: 'MELON CRUSHER', helpers: 'JUNGLE HELPERS!', name: 'JUNGLE ISLAND',
      ex: { dasher: 'gummy', flyer: 'berry', shooter: 'corn', splitter: 'grape', roller: 'coconut' } },
    park: { roster: ['apple', 'peeler', 'banana', 'tomato', 'melon'], boss: { key: 'broc', name: 'THE BROCCOLISK', short: 'BROCCOLISK', hp: 3400, spd: 108, contact: 20, sc: 3.0, h: 1.45 },
      crusher: 'MELON CRUSHER', helpers: 'APPLE HELPERS!', name: 'ADVENTURE PARK',
      ex: { dasher: 'gummy', flyer: 'berry', shooter: 'corn', splitter: 'grape', roller: 'coconut' } },
    suburbs: { roster: ['chipbit', 'donut', 'cupcake', 'frosting', 'golemite'], boss: { key: 'cake', name: 'LAYER CAKE COLOSSUS', short: 'CAKE', hp: 4200, spd: 94, contact: 22, sc: 2.9, h: 1.6 },
      crusher: 'COOKIE CRUSHER', helpers: 'CUPCAKE HELPERS!', name: 'SWEET SUBURBS',
      ex: { dasher: 'gummy', flyer: 'bubble', shooter: 'shaker', splitter: 'jelly', roller: 'gumball' } },
    labs: { roster: ['zipper', 'sodacan', 'chipbag', 'menace', 'burger'], boss: { key: 'vending', name: 'VENDING BEHEMOTH', short: 'BEHEMOTH', hp: 5000, spd: 88, contact: 24, sc: 2.7, h: 1.75 },
      crusher: 'BURGER CRUSHER', helpers: 'CHIP BAG HELPERS!', name: 'SUPER DUDE LABS',
      ex: { dasher: 'gummy', flyer: 'cola', shooter: 'squirt', splitter: 'nuggetbox', roller: 'meatball' } },
    under: { roster: ['blob', 'drip', 'eggy', 'moldy', 'heap'], boss: { key: 'gloop', name: 'THE GLOOP KING', short: 'GLOOP', hp: 5600, spd: 90, contact: 24, sc: 2.8, h: 1.6 },
      crusher: 'HEAP CRUSHER', helpers: 'BLOB HELPERS!', name: 'THE UNDERGROUND', sky: '#7d74a8',
      ex: { dasher: 'core', flyer: 'gloopbat', shooter: 'stinky', splitter: 'slimeball', roller: 'boulder' } },
  };
  PC3.STAGE_DEF = STAGE_DEF;
  var FRANK_SC = 3.3;    // the low-poly Frank is built hotdog-sized; he stands ~4.4 units

  // ---- the five 3D weapons (2D numbers: systems/weapons.js, arsenal2.js)
  // L2-L5 mirror each 2D applyLevel; L6-L8 are tuning.js WEAPON_LEVELS.
  var W = PC3.WEAPONS = {
    resizer: { title: 'RESIZER RAY', icon: 'icon_weapon_resizer', desc: 'Shoots a shrink ray at snacks',
      base: { cd: 0.69, dmg: 12, amount: 1, speed: 520, pierce: 0, range: 420 },
      lv: [function (w) { w.dmg = 18; }, function (w) { w.amount = 2; }, function (w) { w.cd = 0.56; }, function (w) { w.dmg = 24; w.pierce = 1; }],
      lvDesc: ['Hits harder!', 'Shoots 2 at once!', 'Shoots faster!', 'Goes through snacks!'] },
    blaster: { title: 'PORTION BLASTER', icon: 'icon_weapon_blaster', desc: 'Blasts snacks up close',
      base: { cd: 1.4, pellets: 3, dmg: 8 },
      lv: [function (w) { w.pellets = 5; }, function (w) { w.dmg = 12; }, function (w) { w.cd = 1.1; }, function (w) { w.pellets = 7; }],
      lvDesc: ['More pellets!', 'Hits harder!', 'Shoots faster!', 'Even more pellets!'] },
    whisk: { title: 'WHISK CYCLONE', icon: 'icon_weapon_whisk', desc: 'Whisks spin around you',
      base: { radius: 70, dmg: 10, count: 1, degS: 180 },
      lv: [function (w) { w.count = 2; }, function (w) { w.dmg = 16; w.radius = 80; }, function (w) { w.count = 3; }, function (w) { w.dmg = 22; w.degS = 220; }],
      lvDesc: ['2 whisks!', 'Bigger and harder!', '3 whisks!', 'Spins faster and harder!'] },
    salt: { title: 'SALT SHAKER', icon: 'icon_weapon_salt', desc: 'A salt ring hurts snacks near you',
      base: { cd: 2.4, dmg: 8, radius: 55 },
      lv: [function (w) { w.dmg = 12; }, function (w) { w.radius = 70; }, function (w) { w.cd = 1.8; }, function (w) { w.dmg = 17; }],
      lvDesc: ['Hits harder!', 'Bigger ring!', 'Shakes faster!', 'Hits even harder!'] },
    ketchup: { title: 'KETCHUP ARTILLERY', icon: 'icon_weapon_ketchup', desc: 'Lobs ketchup that slows snacks',
      base: { cd: 3.2, dmg: 16, burstR: 38, shells: 1, puddleLife: 2.5, puddleDmg: 3 },
      lv: [function (w) { w.dmg = 24; }, function (w) { w.burstR = 48; w.puddleLife = 3.2; }, function (w) { w.shells = 2; }, function (w) { w.dmg = 34; w.puddleDmg = 6; }],
      lvDesc: ['Hits harder!', 'Bigger splats!', '2 shots!', 'Slows even more!'] },
    // ---- THE CREW'S SIGNATURE WEAPONS (v0.93.0; numbers = systems/kits.js) ----
    sentry: { title: 'POCKET SENTRY', icon: 'icon_weapon_sentry', desc: 'Drops little turrets that shoot', hero: 'victoria',
      base: { cd: 7, maxTurrets: 2, fireCd: 0.55, dmg: 12, range: 200, life: 14 },     // v0.99.58 audit: dmg x1.5 (it sat at the bottom)
      lv: [function (w) { w.fireCd = 0.38; }, function (w) { w.dmg = 18; }, function (w) { w.maxTurrets = 3; }, function (w) { w.range = 260; w.dmg = 24; }],
      lvDesc: ['Shoots faster!', 'Hits harder!', '3 turrets!', 'Shoots farther and harder!'] },
    lasso: { title: 'ROPE CYCLONE', icon: 'icon_weapon_lasso', desc: 'A rope spins around you', hero: 'josh',
      base: { rMin: 36, rMax: 64, dmg: 10, tickCd: 0.5 },                                // v0.99.58 audit: top of the table, max level halved
      lv: [function (w) { w.dmg = 11; }, function (w) { w.rMin = 44; w.rMax = 78; }, function (w) { w.tickCd = 0.45; }, function (w) { w.dmg = 12; }],
      lvDesc: ['Hits harder!', 'Bigger swing!', 'Spins faster!', 'Bigger and harder!'] },
    strike: { title: 'RESCUE STRIKE', icon: 'icon_weapon_strike', desc: 'Calls a jet to blast the crowd', hero: 'kevin',
      base: { cd: 5, dmg: 22, count: 4, radius: 36 },
      lv: [function (w) { w.dmg = 30; }, function (w) { w.count = 6; }, function (w) { w.cd = 4; }, function (w) { w.dmg = 42; w.radius = 44; }],
      lvDesc: ['Bigger booms!', 'Longer blast!', 'Comes more often!', 'Full blast!'] },
    beam: { title: 'COMET BEAM', icon: 'icon_weapon_beam', desc: 'A long beam that goes through snacks', hero: 'carlos',
      // v0.99.58 (the playtest: Carlos's kit "not very well finished"): one beam every 10 s left him
      // with ~5 damage a second; now every 4.5 s with a quicker charge (DPS ~8 per snack in a 430 px line)
      base: { cd: 4.5, dmg: 36, width: 26, beams: 1, range: 430, charge: 0.6 },
      lv: [function (w) { w.dmg = 50; }, function (w) { w.width = 34; w.cd = 3.8; }, function (w) { w.beams = 2; }, function (w) { w.dmg = 70; w.cd = 3.2; w.width = 40; }],
      lvDesc: ['Hits harder!', 'Wider and faster!', '2 beams!', 'Super beam!'] },
    seeds: { title: 'THORN SEEDS', icon: 'icon_weapon_seeds', desc: 'Plants thorns that hurt and slow', hero: 'nayah',
      base: { cd: 2.2, dmg: 6, radius: 34, life: 4, maxPatches: 6 },
      lv: [function (w) { w.dmg = 9; }, function (w) { w.radius = 44; w.life = 5; }, function (w) { w.cd = 1.6; }, function (w) { w.dmg = 13; w.maxPatches = 8; }],
      lvDesc: ['Hits harder!', 'Bigger and longer!', 'Plants faster!', 'Sharper thorns!'] },
  };
  // ---- THE ARSENAL (v0.99.1): the other 13 Snack weapons, numbers from the 2D
  // game (systems/arsenal2.js, arsenal3.js, weapons.js), 3D looks after
  // Megabonk's archetypes (build plan 2d) ----
  function wdef(title, icon, desc, base, lv, lvDesc) { return { title: title, icon: 'icon_weapon_' + icon, desc: desc, base: base, lv: lv, lvDesc: lvDesc }; }
  W.jaw = wdef('JAWBREAKER', 'jaw', 'A candy that bounces between snacks', { cd: 2.6, dmg: 14, bounces: 4, count: 1, scale: 2 },
    [function (w) { w.dmg = 20; }, function (w) { w.bounces = 6; }, function (w) { w.count = 2; }, function (w) { w.dmg = 27; w.scale = 2.6; }],
    ['Hits harder!', 'More bounces!', '2 candies!', 'Bigger and harder!']);
  W.cutter = wdef('PIZZA CUTTER', 'cutter', 'Throws a cutter that comes back', { cd: 1.9, dmg: 11, out: 0.5, cutters: 1 },
    [function (w) { w.dmg = 16; }, function (w) { w.out = 0.72; }, function (w) { w.dmg = 21; }, function (w) { w.cutters = 2; }],
    ['Hits harder!', 'Flies farther!', 'Hits even harder!', '2 cutters!']);
  W.zap = wdef('TOASTER ZAP', 'zap', 'Zaps jump from snack to snack', { cd: 1.4, dmg: 12, jumps: 2 },
    [function (w) { w.dmg = 17; }, function (w) { w.jumps = 3; }, function (w) { w.cd = 1.0; }, function (w) { w.dmg = 23; w.jumps = 4; }],
    ['Hits harder!', 'Jumps 1 more time!', 'Zaps faster!', 'Bigger zaps!']);
  W.grease = wdef('GREASE TRAIL', 'grease', 'Leaves a hot trail behind you', { dmg: 4, segR: 20, life: 1.6, slow: false },
    [function (w) { w.dmg = 6; }, function (w) { w.segR = 27; }, function (w) { w.life = 2.4; }, function (w) { w.dmg = 9; w.slow = true; }],
    ['Hotter!', 'Wider trail!', 'Burns longer!', 'Hotter and slows!']);
  W.pineapple = wdef('PINEAPPLE GUARD', 'pineapple', 'Spikes hurt snacks that touch you', { spikes: 8, dmg: 14 },
    [function (w) { w.dmg = 20; }, function (w) { w.spikes = 10; }, function (w) { w.dmg = 26; }, function (w) { w.spikes = 12; w.dmg = 34; }],
    ['Sharper spikes!', 'More spikes!', 'Even sharper!', 'Full spike crown!']);
  W.freeze = wdef('FREEZE RAY', 'freeze', 'Freezes snacks so they slow down', { cd: 1.6, dmg: 8, slowMs: 2000, bolts: 1 },   // v0.99.58 audit: up
    [function (w) { w.slowMs = 2600; }, function (w) { w.dmg = 13; w.cd = 1.3; }, function (w) { w.bolts = 2; }, function (w) { w.dmg = 19; w.slowMs = 3200; }],
    ['Freezes longer!', 'Harder and faster!', '2 shots!', 'Deep freeze!']);
  W.vortex = wdef('VORTEX MIXER', 'vortex', 'Pulls snacks into a pile', { cd: 5.5, dmg: 4, radius: 90, pull: 180, dur: 1.3, grind: false },
    [function (w) { w.radius = 115; }, function (w) { w.pull = 260; w.dur = 1.7; }, function (w) { w.cd = 4.2; }, function (w) { w.grind = true; w.dmg = 9; }],
    ['Pulls from farther!', 'Stronger and longer!', 'Starts faster!', 'Hurts the pile!']);
  W.sprinkle = wdef('SPRINKLE SWARM', 'sprinkle', 'Sprinkles chase snacks', { cd: 2.0, dmg: 9, count: 4, seek: 3 },   // v0.99.58 audit: up
    [function (w) { w.dmg = 13; }, function (w) { w.count = 6; }, function (w) { w.seek = 5; }, function (w) { w.dmg = 17; w.count = 8; }],
    ['Hits harder!', 'More sprinkles!', 'Better aim!', 'Sprinkle storm!']);
  W.skillet = wdef('SKILLET SWING', 'skillet', 'Swings a big pan in front of you', { cd: 1.1, dmg: 15, reach: 55, halfArc: 1.05, both: false },   // v0.99.58 audit: max down 20%
    [function (w) { w.dmg = 20; }, function (w) { w.halfArc = 1.45; }, function (w) { w.cd = 0.8; }, function (w) { w.dmg = 24; w.both = true; }],
    ['Hits harder!', 'Wider swing!', 'Swings faster!', 'Swings both ways!']);
  W.espresso = wdef('ESPRESSO CANNON', 'espresso', 'Stand still to charge a big shot', { chargeTime: 1.4, baseDmg: 14, maxBonus: 40, splash: false, instant: false },   // v0.99.58 audit: max down (it rewarded standing still most)
    [function (w) { w.maxBonus = 52; }, function (w) { w.chargeTime = 1.15; }, function (w) { w.baseDmg = 18; }, function (w) { w.splash = true; w.maxBonus = 60; }],
    ['Bigger shot!', 'Charges faster!', 'Hits harder!', 'Shots splash!']);
  // v0.99.58 the MICROWAVE BLAST (the playtest: Mark was unsure about the old spinning
  // beam, which did what the whisk + rope already do). Now its own thing: heat
  // waves cook the snacks in front of you, each pulse makes them hotter, and
  // at full heat they POP, splashing (and heating) the snacks around them.
  W.microwave = wdef('MICROWAVE BLAST', 'microwave', 'Cooks snacks until they pop', { cd: 1.0, dmg: 6, range: 140, halfArc: 0.6, popAt: 3, popDmg: 12, popR: 55 },
    [function (w) { w.dmg = 9; }, function (w) { w.range = 180; w.halfArc = 0.75; }, function (w) { w.cd = 0.75; }, function (w) { w.popDmg = 18; w.popR = 68; }],
    ['Hits harder!', 'Bigger blast!', 'Pulses faster!', 'Bigger pops!']);
  W.fridge = wdef('FRIDGE WALL', 'fridge', 'Drops an icy wall that blocks snacks', { cd: 6, dmg: 8, length: 60, life: 5, kb: 1.6, orbit: false },
    [function (w) { w.dmg = 12; }, function (w) { w.life = 7; }, function (w) { w.length = 84; }, function (w) { w.kb = 2.6; w.dmg = 16; }],
    ['Colder!', 'Lasts longer!', 'Longer wall!', 'Pushes snacks back!']);
  W.drone = wdef('THE GIZMOTRON', 'drone', 'A flying helper that shoots', { count: 1, fireCd: 0.85, dmg: 12, range: 240 },   // v0.99.58 audit: dmg x1.5
    [function (w) { w.fireCd = 0.62; }, function (w) { w.dmg = 18; }, function (w) { w.count = 2; }, function (w) { w.fireCd = 0.48; w.dmg = 22; }],
    ['Shoots faster!', 'Hits harder!', '2 helpers!', 'Super fast!']);
  W.resizer.hero = 'danny';
  // v0.99.58 3D-only evolutions for weapons the 3D game reworked (the shared
  // src/data/evolutions.js recipe stays the 2D game's): same partner, new effect
  PC3.EVO3D = {
    resizer: { desc: '3 giant rays that go through snacks!' }, espresso: { desc: 'Charges super fast, goes through everything!' },      // v1.0.7 what they really do
    // v1.0.6 (Mark: "Boost them", DECISIONS F79): the three weakest evolutions, brought up by measuring (tools/audit3d.js)
    zap: { apply: function (w) { w.name = 'TESLA TOASTER'; w.twin = true; w.jumps = 8; w.dmg = 34; w.cd = 0.85; } },
    fridge: { apply: function (w) { w.name = 'BUNKER FRIDGE'; w.orbit = true; w.dmg = 53; w.length = 78; w.kb = 2.6; } },
    beam: { name: 'COMET BARRAGE', desc: '3 beams that fire super fast!', apply: function (w) { w.beams = 3; w.cd = 2.4; w.dmg = 80; w.width = 44; } },
    microwave: { name: 'POPCORN OVEN', desc: 'Cooks all around you!', apply: function (w) { w.full = true; w.dmg = 11; w.range = 190; w.cd = 0.6; w.popAt = 2; w.popDmg = 26; w.popR = 80; } },
  };
  // v0.99.58 THE HEROES' ABILITIES (the playtest: Kevin's + Carlos's kits "not very
  // well finished"; Megabonk: every character a weapon AND a trait of their own)
  PC3.HERO_ABILITY = {
    danny: { name: 'SHRINK RAY', line: 'Ray hits shrink snacks. Tiny snacks get hurt more.' },
    kevin: { name: "CAPTAIN'S RALLY", line: 'Each jet pass: run and fire faster for 3 seconds.' },
    carlos: { name: 'ORBITING MOON', line: 'A moon circles you, knocking snacks away. More at level 10 and 20.' },
  };
  // each hero: their signature weapon (the 3D roster, v0.93.0)
  PC3.HERO_KIT = { danny: 'resizer', victoria: 'sentry', josh: 'lasso', kevin: 'strike', carlos: 'beam', nayah: 'seeds' };
  var PASSIVE_KEYS = ['battery', 'fan', 'shoes', 'servo', 'lens', 'magnet', 'coat', 'leftovers', 'slowcooker', 'duplicator'];
  PC3.PASSIVE_KEYS = PASSIVE_KEYS;                      // v0.99.80 powers3d.js adds the rest

  function rnd(a, b) { return a + Math.random() * (b - a); }
  var CDF = (S.HAND3D && S.HAND3D.CD_FLOOR) || 0.12;
  var L3 = S.LOOT3D || {}, P3 = S.PORTAL3D || {}, ST = S.STAGE3D || null, RK = S.RANKS3D || null, FA = S.FAIR3D || {}, ZN = S.ZONES3D || null;
  var DR = ZN && S.DIRECTOR3D ? S.DIRECTOR3D : null;
  var RB = S.BOSSRULES3D || null;                       // v0.99.75 the boss rulebook     // v0.99.72 the spawn DIRECTOR (PokéBonk's balance curves)
  var S3_RESUME_SAFE = FA.RESUME_SAFE || 0.5;
  var WPNS = ['fork', 'wspoon', 'spatula', 'rollpin'];   // v0.99.53 what an ARMED snack grabs
  function TIER() { var T = S.TIERS3D; return (T && T[(PC3.tier || 1) - 1]) || { hp: 1, dmg: 1, spawn: 1, gold: 1 }; }

  PC3.Run = function (gfx, hud) {
    this.gfx = gfx; this.hud = hud; this.models = gfx.models;
    this.stage = S.stageById('street');
    this.mods = this.stage.mods || { enemyHp: 1, gold: 1, xp: 1 };
    this.t = 0; this.state = 'play'; this.level = 1; this.xp = 0; this.xpNext = xpToNext(1);
    this.kills = 0; this.gold = 0; this.pending = 0; this.wall = false;
    this.px = 256; this.py = 256; this.alt = 0; this.vy = 0; this.face = -Math.PI / 2; this.moveAmt = 0;
    this.iframes = 0; this.hurtFlash = 0; this.shake = 0;
    this.enemies = []; this.shots = []; this.gems = []; this.chests = []; this.crates = []; this.puddles = []; this.rings = [];
    this.lobs = []; this.sparks = []; this.corpses = []; this.marks = []; this.hazards = []; this.sauces = []; this.shocks = [];
    this.kvx = 0; this.kvy = 0; this.floorY = 0; this.jumps = 0; this.stamMax = 3; this.stam = 3;
    this.slideT = 0; this.slideCd = 0; this.pads = {};
    this.shrines = PC3.District ? PC3.District.makeShrines() : []; this.section = null;
    this.makeLoot();                                          // v0.89.0 pots + gold-cost chests
    this.portal = null; this.finalFight = false; this.won = false;   // v0.90.0
    this.items = {}; this.itemOrder = [];                    // v0.99.2 items
    this.stageI = 0; this.runT = 0; this.stageLen = ZN ? ZN.LENGTH : ST ? ST.LENGTHS[0] : A3.RUN_SEC;   // v0.98.0 stages
    this._sc = 0; this._rk = 0; this.swarmEv = null; this.miniBag = []; this.miniE = null; this._swAcc = 0; this._metMech = false;
    this.weapons = []; this.passives = {}; this.passiveOrder = [];
    this._id = 1; this._acc = 0; this._ev = 0; this._crateT = 0; this._regen = 0;
    this.boss = null; this.cleared = false; this.overtime = false; this.otT = 0; this._otGold = 0; this.freezeT = 0;
    this._setupStats();
    this.hp = this.maxHp;
    this.hero = gfx.heroBill(HERO_H);
    this.addWeapon('resizer');
    this.mechRig();                                                  // v0.99.64 HOTPLATE, built + painted once at load
  };

  // the chosen hero (front3d.js GO): their sprite, signature weapon, growth
  PC3.Run.prototype.setHero = function (id) {
    if (!PC.ART3D[id]) id = 'danny';
    this.heroId = id;
    if (id !== (this._bodyId || 'danny')) {                        // v0.99.95 (back to DANNY kept the other hero's body)
      this.hero.sp.dispose();
      this.hero = this.gfx.heroBill(HERO_H, id); this._bodyId = id;
    }
    this.weapons = [];
    var w = this.addWeapon(PC3.HERO_KIT[id] || 'resizer');
    if (id === 'kevin') w.cdT = 1.2;                              // v0.99.58 the first jet comes right after GO
    if (id === 'carlos') w.cdT = 0.8;
    this.rallyT = 0; this.moonA = 0;
    var extra = (S.HERO_START_RANKS || {})[id] || 0;
    for (var i = 0; i < extra; i++) this.rankWeapon(w);
    this.hud.weapons(this);
  };

  // ---- stats: the Snack PowerUps shop, exactly as snack/run.js does ----
  PC3.Run.prototype._setupStats = function () {
    var st = this.stats = { heroDmg: 1, heroCd: 1, heroSpd: 1, dmgMult: 1, cdMult: 1, spdMult: 1, areaMult: 1,
      projMult: 1, durMult: 1, pickupMult: 1, bonusHp: 0, armor: 0, regen: 0, extraProj: 0, luck: 0,
      growthMult: 1, greedMult: 1, curse: 0, metaHp: 0, metaArea: 1, metaPickup: 1, metaProj: 1, metaExtraProj: 0,
      metaArmor: 0, metaRegen: 0, metaLuck: 0, metaGrowth: 1, metaGreed: 1, metaDur: 1 };
    var shim = { stats: st, reviveCharges: 0, snack: { rerolls: 0, skips: 0, banishes: 0 } };
    try {
      S.POWERUPS.forEach(function (p) { var r = PC.SnackProfile.rank(p.id); if (r > 0) p.apply(shim, r); });
    } catch (e) {}
    st.dmgMult = st.heroDmg; st.cdMult = st.heroCd; st.spdMult = st.heroSpd;
    st.bonusHp += st.metaHp; st.areaMult *= st.metaArea; st.pickupMult *= st.metaPickup;
    st.projMult *= st.metaProj; st.extraProj += st.metaExtraProj; st.armor += st.metaArmor;
    st.regen += st.metaRegen; st.durMult = st.metaDur;
    st.luck = st.metaLuck; st.growthMult = st.metaGrowth; st.greedMult = st.metaGreed;
    this.revives = shim.reviveCharges || 0;
    this.toolsInit(shim);                                     // v0.99.66 reroll / skip / banish
    this.maxHp = PC.PLAYER.HP + st.bonusHp;
  };

  // ---- weapons and passives ----------------------------------------
  PC3.Run.prototype.addWeapon = function (key) {
    var D = W[key], w = { key: key, level: 1, cdT: 0.3, ang: 0, hitCd: {} };
    for (var f in D.base) w[f] = D.base[f];
    this.weapons.push(w);
    this.hud.weapons(this);
    return w;
  };
  PC3.Run.prototype.rankWeapon = function (w) {
    if (w.level >= S.WEAPON_MAX) return;
    w.level++;
    var D = W[w.key];
    if (w.level <= 5) D.lv[w.level - 2](w);
    else S.applyStep(w, S.WEAPON_LEVELS[w.key][w.level - 6]);
    if (S.FIRE_ON_LEVEL) w.cdT = 0;
    this.hud.weapons(this);
    // maxed: say what it combines with (the evolution itself comes from a chest)
    if (w.level === S.WEAPON_MAX) {
      var rec = this.partnerOf(w.key), P = rec && S.passive(rec.requires);
      if (rec && this.passives[rec.requires]) this.hud.toast(W[w.key].title + ' MAXED! OPEN A GOLDEN CHEST TO EVOLVE IT', '#f2c33c');
      else if (rec) this.hud.toast(W[w.key].title + ' MAXED! ADD ' + (P ? P.name : rec.requires.toUpperCase()) + ' TO EVOLVE IT', '#f2c33c');
    }
  };
  PC3.Run.prototype.weaponNextDesc = function (w) {
    var D = W[w.key], n = w.level + 1;
    return n <= 5 ? D.lvDesc[n - 2] : S.stepDesc(S.WEAPON_LEVELS[w.key][n - 6]);
  };
  PC3.Run.prototype.rankPassive = function (k) {
    var P = S.passive(k), lv = (this.passives[k] || 0) + 1;
    if (lv > P.max) return;
    if (!this.passives[k]) this.passiveOrder.push(k);
    this.passives[k] = lv;
    var oldMax = this.maxHp;
    P.apply(this.stats, lv);
    this.maxHp = PC.PLAYER.HP + this.stats.bonusHp;
    if (this.maxHp > oldMax) this.hp += this.maxHp - oldMax;
    this.hud.weapons(this);
    if (lv === 1) for (var wi = 0; wi < this.weapons.length; wi++) {
      var ww = this.weapons[wi], rr = this.partnerOf(ww.key);
      if (!ww.evolved && ww.level >= S.WEAPON_MAX && rr && rr.requires === k) this.hud.toast(W[ww.key].title + ' CAN EVOLVE! OPEN A GOLDEN CHEST', '#f2c33c');
    }
  };

  // ---- the level-up draft -------------------------------------------
  // ---- THE LEVEL-UP HAND (v0.99.66, Step 1 of the PokéBonk homage; tuning.js HAND3D / RARITY3D) ----
  // Every option is a TICKET entry: your weapons and passives that can still level (2 each), your
  // hero's own weapon (3), a few new weapons, some new passives (1). Cards are drawn by weight,
  // at least one is a weapon card, banished options never come back, and each card rolls a RARITY
  // that makes THAT card bigger.
  PC3.Run.prototype.handPool = function () {
    var H = S.HAND3D || {}, pool = [], i, k, self = this, ban = this.banished || {};
    var wSlots = S.SLOTS3D ? S.SLOTS3D.WEAPONS : S.WEAPON_SLOTS, pSlots = S.SLOTS3D ? S.SLOTS3D.PASSIVES : S.PASSIVE_SLOTS;
    for (i = 0; i < this.weapons.length; i++) {
      var w = this.weapons[i];
      if (w.level < S.WEAPON_MAX && !ban[w.key]) pool.push({ kind: 'w', key: w.key, w: w, title: w.title || W[w.key].title, icon: W[w.key].icon,
        tag: 'LV ' + (w.level + 1), desc: this.weaponNextDesc(w), wt: W[w.key].hero ? (H.SIGNATURE || 3) : (H.OWNED || 2) });
    }
    if (this.weapons.length < wSlots) {
      var fresh = [];
      for (k in W) {
        if (ban[k] || this.weapons.some(function (x) { return x.key === k; })) continue;
        if (W[k].hero && W[k].hero !== (this.heroId || 'danny')) continue;     // signature weapons stay with their hero
        fresh.push(k);
      }
      for (i = fresh.length - 1; i > 0; i--) { var r = (Math.random() * (i + 1)) | 0, t = fresh[i]; fresh[i] = fresh[r]; fresh[r] = t; }
      var newOn = 0;
      fresh.forEach(function (k2) {
        var sig = W[k2].hero === (self.heroId || 'danny');
        if (!sig && newOn >= (H.NEW_WEAPONS_OFFERED || 3)) return;
        if (!sig) newOn++;
        pool.push({ kind: 'nw', key: k2, title: W[k2].title, icon: W[k2].icon, tag: 'NEW!', desc: W[k2].desc, wt: sig ? (H.SIGNATURE || 3) : (H.NEW_WEAPON || 1) });
      });
    }
    var heldP = this.passiveOrder.length;
    for (i = 0; i < PASSIVE_KEYS.length; i++) {
      k = PASSIVE_KEYS[i];
      var P = S.passive(k);
      if (!P || ban[k]) continue;
      var lv = this.passives[k] || 0;
      if (lv >= P.max || (!lv && heldP >= pSlots)) continue;
      if (!lv && Math.random() > (H.NEW_PASSIVE_CHANCE === undefined ? 0.6 : H.NEW_PASSIVE_CHANCE)) continue;
      var hint = '';
      for (var hw = 0; hw < this.weapons.length; hw++) {
        var hr = this.partnerOf(this.weapons[hw].key);
        if (!lv && hr && hr.requires === k && !this.weapons[hw].evolved) hint = ' (evolves ' + W[this.weapons[hw].key].title + ')';
      }
      pool.push({ kind: 'p', key: k, title: P.name, icon: P.icon, tag: lv ? 'LV ' + (lv + 1) : 'NEW!', desc: P.desc + hint, wt: lv ? (H.OWNED || 2) : (H.NEW_PASSIVE || 1) });
    }
    return pool;
  };
  // the passive a rarity grows: the BOOST of the same stat (no random bonus stat any more)
  var RAR_BOOST = { battery: 'dmg', fan: 'cd', shoes: 'spd', servo: 'area', magnet: 'mag', coat: 'arm', leftovers: 'hp' };
  PC3.Run.prototype.cards = function () {
    var H = S.HAND3D || {}, pool = this.handPool(), opts = [], i;
    var luck = this.stats.luck || 0, n = Math.random() < (1 - 1 / (1 + luck * S.FOURTH_CARD_PER_LUCK * 2)) ? 4 : 3;
    // draw by weight, no repeats
    while (opts.length < n && pool.length) {
      var tot = 0; for (i = 0; i < pool.length; i++) tot += pool[i].wt;
      var r = Math.random() * tot;
      for (i = 0; i < pool.length; i++) { r -= pool[i].wt; if (r <= 0) break; }
      opts.push(pool.splice(Math.min(i, pool.length - 1), 1)[0]);
    }
    // at least one WEAPON card in every hand (PokéBonk's forced move card)
    if (H.FORCE_WEAPON !== false && opts.length && !opts.some(function (c) { return c.kind === 'w' || c.kind === 'nw'; })) {
      var best = -1; for (i = 0; i < pool.length; i++) if ((pool[i].kind === 'w' || pool[i].kind === 'nw') && (best < 0 || pool[i].wt > pool[best].wt)) best = i;
      if (best >= 0) opts[opts.length - 1] = pool[best];
    }
    // RARITY: per card; it makes THIS card bigger
    for (i = 0; i < opts.length; i++) {
      var c = opts[i], rar = this.rollRarity();
      if (c.kind === 'p' && !RAR_BOOST[c.key]) rar = (S.RARITY3D || [])[0] || rar;     // a passive with nothing to grow stays common
      c.rar = rar; c.col = rar.m > 1 ? rar.col : null; c.m = rar.m || 1;
      if (c.m > 1) {
        c.tag += ' <span class="rar" style="color:' + rar.col + '">' + rar.name + '</span>';
        if (c.kind === 'w' || c.kind === 'nw') {
          c.extra = (c.m - 1) * (S.RAR_WEAPON_DMG || 0.3);
          c.desc += '<div class="bonus" style="color:' + rar.col + '">' + rar.name + ': hits ' + Math.round(c.extra * 100) + '% harder' + (c.m >= 1.7 ? ', fires 8% faster' : '') + '</div>';
        } else if (c.kind === 'p') {
          c.boost = BOOSTS.filter(function (b) { return b.id === RAR_BOOST[c.key]; })[0];
          c.bm = (c.m - 1) * 2.5;
          if (c.boost) c.desc += '<div class="bonus" style="color:' + rar.col + '">' + rar.name + ': ' + c.boost.desc(c.bm) + '</div>';
        }
      }
    }
    return opts;
  };
  // the rarity roll: base odds 70 / 24 / 5 / 0.9 / 0.12, the top tiers fade in with level + luck + zone
  PC3.Run.prototype.rollRarity = function () {
    var R = S.RARITY3D, i;
    if (!R) return { m: 1 };
    var luck = this.stats.luck || 0, c = this.level + luck * 100 / 8 + 12 * (this.stageI || 0), w = [], tot = 0;
    for (i = 0; i < R.length; i++) {
      var ramp = R[i].to > R[i].from ? Math.max(0, Math.min(1, (c - R[i].from) / (R[i].to - R[i].from))) : 1;
      var v = R[i].w * ramp * (i === 0 ? 1 / (1 + luck) : Math.pow(1 + luck, i === 1 ? 0.5 : i - 1));
      w.push(v); tot += v;
    }
    var r = Math.random() * tot;
    for (i = 0; i < R.length; i++) { r -= w[i]; if (r <= 0) return R[i]; }
    return R[0];
  };
  PC3.Run.prototype.take = function (c) {
    if (c.kind === 'w') this.rankWeapon(c.w);
    else if (c.kind === 'nw') c.w = this.addWeapon(c.key);
    else if (c.kind === 'p') this.rankPassive(c.key);
    else if (c.kind === 'gold') this.addGold(25);
    else if (c.kind === 'heal') this.heal(30);
    if (c.extra && c.w) { c.w.dmg *= 1 + c.extra; if (c.m >= 1.7 && c.w.cd) c.w.cd *= S.RAR_EPIC_CD || 0.92; }
    if (c.boost && c.bm) c.boost.apply(this.stats, c.bm, this);
  };
  // the run's REROLL / SKIP / BANISH charges (tuning RUNTOOLS3D + the shop's DO-OVER / NO THANKS / NEVER AGAIN)
  PC3.Run.prototype.toolsInit = function (shim) {
    var T3 = S.RUNTOOLS3D || { REROLL: 0, SKIP: 0, BANISH: 0 };
    this.tools = { reroll: T3.REROLL + (shim ? shim.snack.rerolls : 0), skip: T3.SKIP + (shim ? shim.snack.skips : 0), banish: T3.BANISH + (shim ? shim.snack.banishes : 0) };
    this.banished = {};
  };
  PC3.Run.prototype.openLevelUp = function () {
    var self = this;
    this.state = 'cards';
    if (PC.audio) PC.audio.levelup();
    var gl = this.gfx.glow;
    gl.burst(this.px / U, 3, -this.py / U, 1.0, 1.6, 0.9, PC3.GLOW.pillar, PC3.COL.gold, 7);
    gl.burst(this.px / U, 0.15, -this.py / U, 0.5, 6, 0.7, PC3.GLOW.ring, PC3.COL.gold);
    var opts = this.cards(), H = S.HAND3D || {};
    function next() { self.pending--; if (self.pending > 0) self.openLevelUp(); else { self.state = 'play'; self.hud.closeCards(); } }
    if (!opts.length) {
      // v0.99.66 everything is maxed: a quiet reward, no window (PokéBonk)
      this.heal(Math.round(this.maxHp * (H.EMPTY_HEAL || 0.2))); this.addGold(H.EMPTY_GOLD || 15);
      this.hud.toast('ALL MAXED! A SNACK BREAK: +HEALTH +GOLD', '#a8e04a');
      this.pending--;
      if (this.pending > 0) this.openLevelUp(); else { this.state = 'play'; this.hud.closeCards(); }
      return;
    }
    var T = this.tools || { reroll: 0, skip: 0, banish: 0 };
    function show(o) {
      self.hud.cards('LEVEL ' + self.level + '!', o, function (c) {
        self.take(c);
        if (PC.audio) PC.audio.cardSelect();
        next();
      }, {
        reroll: T.reroll, skip: T.skip, banish: T.banish,
        onReroll: function () { if (T.reroll <= 0) return false; var o3 = self.cards(); if (!o3.length) return false; T.reroll--; show(o3); return true; },
        onSkip: function () { if (T.skip <= 0) return false; T.skip--; var g = ((S.RUNTOOLS3D || {}).SKIP_GOLD || 10) * (1 + (self.stageI || 0)); g = self.addGold(g); self.hud.toast('SKIPPED: +' + g + ' GOLD', '#f2c33c'); next(); return true; },
        onBanish: function (c) {
          if (T.banish <= 0 || !c || !c.key) return false;
          T.banish--; self.banished[c.key] = true;
          self.hud.toast(c.title + ' IS GONE FOR THIS RUN', '#ff6b6b');
          var o2 = self.cards();
          if (!o2.length) { next(); return true; }
          show(o2); return true;
        },
      });
    }
    show(opts);
  };

  // ---- xp, gold, health ---------------------------------------------
  PC3.Run.prototype.addXp = function (v) {
    this.xp += v * A3.XP_MULT * (this.stats.growthMult || 1) * (this.stats.xpP || 1) * (this.stats.spicyXp || 1) * (this.wall ? 1 + S.WALL_GROWTH : 1);
    while (this.xp >= this.xpNext) {
      this.xp -= this.xpNext;
      this.level++;
      this.xpNext = xpToNext(this.level);
      this.wall = !this.xpNeed && !!S.XP_SPIKES[this.level];
      this.pending++;
      var self = this;
      S.heroGrow({ hero: { id: this.heroId || 'danny', name: (this.heroId || 'danny').toUpperCase() }, level: this.level, stats: this.stats,
        floatText: function (t) { self.hud.toast(t, '#a8e04a'); } });
    }
    if (this.pending > 0 && this.state === 'play' && !this.ultA) this.openLevelUp();      // v0.99.81 the show is not interrupted
  };
  PC3.Run.prototype.addGold = function (n) {
    // v1.0.7 the change is kept (`_gf`): a coin is worth 1, so x1.1 to x1.4 always rounded back to 1 and no gold upgrade did anything for coins
    var x = n * (this.stats.greedMult || 1) * (this.stats.goldP || 1) * (this.stats.spicyXp || 1) * (this.mods.gold || 1) * TIER().gold + (this._gf || 0);
    n = Math.max(1, Math.floor(x + 1e-6)); this._gf = Math.max(0, x - n);
    this.gold += n;
    try { PC.SnackProfile.addGold(n); } catch (e) {}
    if (PC.audio) PC.audio.coin();
    return n;
  };
  PC3.Run.prototype.heal = function (n) {
    this.hp = Math.min(this.maxHp, this.hp + n);
    if (PC.audio) PC.audio.heal();
  };
  PC3.Run.prototype.hurt = function (dmg) {
    if (this.iframes > 0 || this.state !== 'play' || this.ultA || this.kingDown) return;      // v0.99.81 nothing hurts you during a big move; v1.0.2 nor once the King is beaten (you could still lose)
    this.lastHurtT = this.t;                                              // v1.0.2 only a REAL hit (the PINEAPPLE fired every frame of a big move)
    dmg = Math.max(1, dmg - (this.stats.armor || 0));
    if (this.soften) { dmg = this.soften(dmg); if (!(dmg > 0)) return; }      // v0.99.80 banana, coat, lunch box
    this.hp -= dmg;
    this.iframes = PC.PLAYER.IFRAMES; this.hurtFlash = 0.25; this.shake = 0.25;
    if (PC.audio) PC.audio.hurt();
    if (this.hp <= 0) this.down();
  };
  PC3.Run.prototype.down = function () {
    if (this.revives > 0) {
      this.revives--;
      this.hp = this.maxHp * 0.5; this.iframes = 2.5;
      this.blast(this.px, this.py, 260, 0, true);
      this.hud.toast('AMAZING GRACE! BACK ON YOUR FEET!', '#f2c33c');
      if (PC.audio && PC.audio.revive) PC.audio.revive();
      return;
    }
    this.hp = 0;
    this.end(false);
  };

  // ---- enemies --------------------------------------------------------
  PC3.Run.prototype.makeDef = function (tier, elite, noRank) {
    var key = (this.sdef().roster)[tier] || 'fry', d = PC.ENEMY_DEFS[key], L = LOOK[key];
    var min = this.te() / 60, curse = this.stats.curse || 0;
    var step = S.WAVES[Math.min(S.WAVES.length - 1, Math.floor(min))];
    var def = { key: key, xp: d.xp, h: L.h, r: L.r, kb: d.kbMult,
      spd: d.spd * (1 + 0.5 * curse),
      hp: Math.round(d.hp * (1 + S.ENEMY_HP_PER_MIN * min) * this.mods.enemyHp * (1 + curse) * step.hp),
      dmg: Math.round(d.dmg * (1 + S.ENEMY_DMG_PER_MIN * min) * step.dmg), scaleK: 1 };
    if (DR) {
      // v0.99.72 THE DIRECTOR: HP and damage grow on the run clock; early snacks are chunkier (and juicier)
      var ek = this.dirEarly();
      def.hp = Math.max(1, Math.round(d.hp * this.dirHp() * ek * this.mods.enemyHp * (1 + curse)));
      def.dmg = Math.max(1, Math.round(d.dmg * this.dirDmg()));
      def.xp = d.xp * (1 + DR.EARLY_XP * (ek - 1)) * (DR.XP_K || 1);
    } else if (step.hp > 1) def.scaleK = Math.min(1.25, 1 + (step.hp - 1) * 0.12);
    // v0.99.5 the TANK role (Megabonk's Goblin Tank): late in a stage some
    // snacks come ARMORED - a helmet, x4 HP, bigger, slower, hard to shove
    if (!elite && !noRank && this.te() >= 360 && Math.random() < 0.06) {
      def.armor = true; def.hp *= 4; def.scaleK *= 1.45; def.spd *= 0.72; def.kb = 0.12; def.xp *= 3; def.dmg = Math.round(def.dmg * 1.4);
    }
    // v0.99.53 RANKS: later in a stage more snacks come ARMED (they grow arms
    // and grab a kitchen weapon) or SPICY (red hot, armed, bigger, faster)
    // v0.99.72 THE DIRECTOR's ELITES: rarer early, commoner every minute and zone (PokéBonk's rule);
    // a golden crown + x4.5 HP; they pay in XP + a coin shower, not a chest (the scheduled GOLDEN SNACKS keep those)
    if (DR && !elite && !noRank && Math.random() < this.dirElite()) {
      var DE = DR.ELITE;
      def.elite = true; def.dElite = true; def.hp = Math.round(def.hp * DE.HP); def.scaleK *= DE.SIZE; def.xp *= DE.XP; def.dmg = Math.round(def.dmg * DE.DMG); def.kb = Math.min(def.kb || 1, 0.3);
      return this.dirWeight(def);
    }
    var rk = !elite && !noRank ? this.rollRank() : 0;
    if (rk) {
      var RR = RK.LIST[rk - 1];
      def.rank = rk; def.hp = Math.round(def.hp * RR.hp); def.dmg = Math.round(def.dmg * RR.dmg);
      def.spd *= RR.spd; def.scaleK *= RR.size; def.xp *= RR.xp;
    }
    if (elite) {
      var lvE = Math.max(S.ELITE_HP_MIN_LEVEL, this.level);
      def.elite = true; def.scaleK = 1.6;
      def.hp = Math.round(d.hp * this.mods.enemyHp * (1 + curse) * S.ELITE_HP_PER_LEVEL * lvE);
      def.xp = d.xp * 8; def.kb = 0.12; def.spd *= 0.85; def.dmg = Math.round(def.dmg * 1.5);
    }
    return this.dirWeight(def);
  };
  // v0.99.72 past the live cap one snack stands in for several: HP and XP x the weight (PokéBonk)
  PC3.Run.prototype.dirWeight = function (def) {
    var w = this._w || 1;
    if (w > 1 && !def.elite) { def.hp = Math.round(def.hp * w); def.xp *= w; def.weight = w; }
    return def;
  };
  // the STAGE clock: the 15:00 schedule, run fast so it fits the 7:00 arcade run
  // the SCHEDULE clock: v0.99.66 ZONES run it on across the whole run (one 15:00 schedule over the
  // three zones), so zone 2 starts where zone 1 left off, like PokéBonk's zone head starts
  PC3.Run.prototype.te = function () { return ZN ? (this.runT + this.t) * ZN.CLOCK : this.t * A3.CLOCK; };
  PC3.Run.prototype.zoneCount = function () { return ZN ? ZN.COUNT : ST ? (PC3.tier || 1) : 1; };
  // ---- the ZONE's TIME OF DAY (v0.99.66): the sky, the fog, the lights and a grade on the whole picture
  PC3.Run.prototype.zoneLook = function (i, sec) {
    var L = ZN && ZN.LOOKS && ZN.LOOKS[this.endless ? (i || 0) % ZN.LOOKS.length : Math.min(i || 0, ZN.LOOKS.length - 1)], g = this.gfx, sc = PC3.scene;
    if (!L || !sc) return;
    var base = BABYLON.Color3.FromHexString(STAGE_DEF[this.stageId || 'street'].sky && PC3.SKY !== '#1d1830' ? STAGE_DEF[this.stageId || 'street'].sky : (PC3.SKY || '#9fdcff'));
    var sky = L.sky ? BABYLON.Color3.Lerp(base, BABYLON.Color3.FromHexString(L.sky), L.skyMix || 0) : base;
    sc.clearColor = new BABYLON.Color4(sky.r, sky.g, sky.b, 1); sc.fogColor = sky;
    if (g && g.lit0) {
      g.key.diffuse = L.key ? BABYLON.Color3.Lerp(g.lit0.kd, BABYLON.Color3.FromHexString(L.key), 0.75) : g.lit0.kd.clone();
      g.key.intensity = g.lit0.ki * (L.keyI || 1); g.hemi.intensity = g.lit0.hi * (L.hemiI || 1);
    }
    if (PC3.Post && PC3.Post.on) PC3.Post.grade(L, sec || 0);
    this.lookName = L.name;
  };
  PC3.Run.prototype.sdef = function () { return STAGE_DEF[this.stageId || 'street'] || STAGE_DEF.street; };
  // switch the world to a stage (v0.99.3): district, city, shrines, loot, map
  PC3.Run.prototype.setStage = function (id) {
    var D = PC3.District;
    this.stageId = STAGE_DEF[id] ? id : 'street';
    if (D) { D.install(this.stageId); this.shrines = D.makeShrines(); }
    this.makeLoot(); this.pads = {}; this.section = null;
    if (PC3.city && PC3.city.reset) PC3.city.reset();
    // the sky / fog: daylight blue, or the stage's own (THE UNDERGROUND: a cave glow)
    if (PC3.scene && PC3.SKY) {
      var skyC = BABYLON.Color3.FromHexString(STAGE_DEF[this.stageId].sky && PC3.SKY !== '#1d1830' ? STAGE_DEF[this.stageId].sky : PC3.SKY);
      PC3.scene.clearColor = new BABYLON.Color4(skyC.r, skyC.g, skyC.b, 1); PC3.scene.fogColor = skyC;
    }
    if (this.state !== 'title' && PC3.SnackSprites && PC3.SnackSprites.want) PC3.SnackSprites.want(STAGE_DEF[this.stageId]);      // v1.0.5
    if (PC3.map) PC3.map.base = PC3.map.paintBase(D ? D.R : 2);
    PC3.stageId = this.stageId;
    var SMM = D && D.map && D.map();
    if (SMM && SMM.START) { this.px = SMM.START.x; this.py = SMM.START.y; }   // v0.99.60 the island starts at BASE CAMP
  };
  // later stages: tougher snacks and bosses (v0.98.0)
  PC3.Run.prototype.stageK = function () { return DR ? 1 : 1 + (ST ? ST.STAGE_HP : 0) * (this.stageI || 0); };   // v0.99.72: the director's run curve instead
  // ---- v0.99.72 THE DIRECTOR's curves (tuning.js DIRECTOR3D), all on the RUN clock ----
  PC3.Run.prototype.runMin = function () { return Math.max(0, (this.runT || 0) + (this.t || 0) - (this.arenaT || 0)) / 60; };      // arenaT: ENDLESS LUNCH only
  PC3.Run.prototype.dirHp = function (m) { m = m === undefined ? this.runMin() : m; var q = Math.max(0, m - DR.HP_SQ_FROM); return (DR.HP_K || 1) * (1 + (this.stats.spicy || 0)) * (1 + DR.HP_LIN * m + DR.HP_SQ * q * q); };
  PC3.Run.prototype.dirEarly = function (m) { m = m === undefined ? this.runMin() : m; return DR.EARLY_END + DR.EARLY_ADD * Math.max(0, 1 - m / DR.EARLY_MIN); };
  PC3.Run.prototype.dirDmg = function (m) { m = m === undefined ? this.runMin() : m; return 1 + DR.DMG_LIN * m; };
  PC3.Run.prototype.dirCrowd = function (sec, zone) { sec = sec === undefined ? this.runMin() * 60 : sec; zone = zone === undefined ? this.stageI || 0 : zone; return (1 + (this.stats.spicy || 0)) * (DR.C0 + DR.C1 * sec + DR.C2 * (sec / 60) * (sec / 60)) * DR.CROWD_K * (1 + (DR.ZONE_CROWD || 0) * zone); };
  PC3.Run.prototype.dirElite = function () {
    var E = DR.ELITE, m = this.runMin();
    if (m * 60 < E.FROM) return 0;
    return E.BASE + E.PER_MIN * m + E.PER_ZONE * (this.stageI || 0) + (TIER().elite || 0);
  };
  // Snack Attack's XP curve with the level 20 / 40 walls scaled for the short run
  function xpToNext(level) {
    if (PC3.Run.prototype.xpNeed) return PC3.Run.prototype.xpNeed(level);      // v0.99.80 the smooth curve (POWERS3D.XP), no walls
    var spike = S.XP_SPIKES[level] || 0;
    return S.xpToNext(level) - spike + Math.round(spike * (A3.SPIKE_MULT === undefined ? 1 : A3.SPIKE_MULT));
  }
  // what a fizz bomb's blast or a slinger's sauce does now (they were the same from the first second to the last, on every tier)
  PC3.Run.prototype.roleDmg = function () { return DR ? (1 + (this.dirDmg() - 1) * DR.ROLE_DMG) * TIER().dmg * (this.dareOn && this.dareOn('hits') ? S.DARE3D.HITS : 1) : 1; };
  PC3.Run.prototype.makeExtra = function (key) {
    var d = EXTRA[key], min = this.te() / 60, curse = this.stats.curse || 0;
    var step = S.WAVES[Math.min(S.WAVES.length - 1, Math.floor(min))];
    var def = { key: key, xp: d.xp, h: d.h, r: d.r, kb: d.kb, scaleK: 1, spd: d.spd * (1 + 0.5 * curse),
      hp: Math.round(d.hp * this.mods.enemyHp * (1 + curse) * step.hp), dmg: Math.round(d.dmg * step.dmg),
      beh: d.beh, pack: d.pack, split: d.split };
    if (!DR) return def;
    // v1.0.7 THE DIRECTOR's curves for the role snacks too (dashers, flyers, shooters, splitters, rollers): they still followed the old
    // table, so late in a run half the crowd was paper. ROLE keeps them the light ones
    var ek = this.dirEarly();
    def.hp = Math.max(1, Math.round(d.hp * Math.pow(this.dirHp() * ek, DR.ROLE_HP) * this.mods.enemyHp * (1 + curse)));
    def.dmg = Math.max(1, Math.round(d.dmg * (1 + (this.dirDmg() - 1) * DR.ROLE_DMG)));
    def.xp = d.xp * (1 + DR.EARLY_XP * (ek - 1)) * (DR.XP_K || 1);
    return this.dirWeight(def);
  };
  // the wave mix: from stage 2:00 some fizz bombs, from 4:00 some sauce slingers
  PC3.Run.prototype.nextDef = function (row) {
    var te = this.te(), r = Math.random(), sec = this.section, X = this.sdef().ex || {};
    // each SECTION leans its own way (Megabonk: different areas, different threats)
    var fz = sec === 'plaza' || sec === 'square' ? 0.2 : 0.1, sl = sec === 'oldtown' || sec === 'market' ? 0.16 : 0.07;   // v0.99.37: + Main Street v2's sections
    // v0.99.5: a NEW ROLE joins about every minute of the stage clock (wiki:
    // "a new enemy type joins the pool every 60 seconds")
    var odds = [
      [60,  X.dasher,   sec === 'playground' || sec === 'downtown' || sec === 'skate' || sec === 'culdesac' || sec === 'yard' || sec === 'subway' ? 0.09 : 0.05],
      [120, 'fizz',     fz],
      [150, X.flyer,    sec === 'woods' || sec === 'park' || sec === 'lawn' || sec === 'candy' || sec === 'reactor' || sec === 'caves' ? 0.12 : 0.06],
      [200, X.shooter,  sec === 'hills' || sec === 'plaza' || sec === 'square' || sec === 'lanes' || sec === 'control' || sec === 'mold' ? 0.08 : 0.04],
      [240, 'slinger',  sl],
      [270, X.splitter, sec === 'pond' || sec === 'oldtown' || sec === 'bakery' || sec === 'goo' || sec === 'canals' ? 0.09 : 0.05],
    ], acc = 0;
    for (var oi = 0; oi < odds.length; oi++) {
      if (!odds[oi][1] || te < odds[oi][0]) continue;
      acc += odds[oi][2];
      if (r < acc) return this.makeExtra(odds[oi][1]);
    }
    var w = row.w;
    if (sec === 'park' || sec === 'woods' || sec === 'lawn') w = [w[0] + 2, w[1] + 2, w[2], w[3], w[4]];                 // light, fast crowds
    else if (sec === 'construction' || sec === 'warehouse' || sec === 'site' || sec === 'lot') w = [w[0], w[1], w[2] + 2, w[3] + 2, w[4] + 1]; // sturdy ones
    return this.makeDef(this.pickTier(w), false);
  };
  PC3.Run.prototype.validSpot = function (x, y, r) {
    var VMM = PC3.District && PC3.District.map && PC3.District.map();
    if (VMM && VMM.shore && VMM.shore(x, y, 170)) return false;                // v0.99.60 not out at sea (v0.99.70: 30 px past the beach, as before)
    var rs = PC.resolveCircle(x, y, r);
    return Math.abs(rs.x - x) + Math.abs(rs.y - y) < 1;
  };
  // 3D can't see behind you the way a top-down view can, so most spawns
  // come in where the camera is looking (same counts, fairer directions)
  PC3.Run.prototype.spawnAngle = function () {
    if (Math.random() < 0.35) return Math.random() * Math.PI * 2;
    var F = PC3.camFwd, look = Math.atan2(-F.z, F.x);      // camera forward, in world-px angle
    return look + rnd(-1.9, 1.9);
  };
  PC3.Run.prototype.spawnAt = function (def, ang) {
    for (var tries = 0; tries < 10; tries++) {
      var a = (ang !== undefined && tries === 0) ? ang : this.spawnAngle();
      var rr = rnd(SPAWN_R0, SPAWN_R1);
      var x = this.px + Math.cos(a) * rr, y = this.py + Math.sin(a) * rr;
      if (!this.validSpot(x, y, def.r)) continue;
      return this.addEnemy(def, x, y);
    }
    return null;
  };
  PC3.Run.prototype.addEnemy = function (def, x, y) {
    var k = def.scaleK || 1;
    var TT = TIER(), hp = Math.round(def.hp * TT.hp * this.stageK());     // v0.92.0 tier, v0.98.0 stage
    var e = { id: this._id++, key: def.key, x: x, y: y, r: def.r * k, hp: hp, maxHp: hp, spd: def.spd,
      dmg: def.dmg * TT.dmg, xp: def.xp, kb: def.kb, elite: !!def.elite, sc: k * (def.elite ? 1 : 1), hU: def.h * k,
      kx: 0, ky: 0, flash: 0, slowT: 0, ang: 0, ph: Math.random() * 6, spawnT: RISE_T };
    if (this.overtime && ST && !def.noSwarm) {
      // THE FINAL SWARM: HP x 4^minutes, damage x 2^minutes (+30% HP, +20% speed)
      var F = ST.FINAL, m = this.otT / 60, hk = F.hpX * Math.pow(F.hpBase, m);
      e.hp = e.maxHp = Math.round(e.hp * hk); e.dmg *= Math.pow(F.dmgBase, m); e.spd *= F.spdX; e.swarm = true;
    }
    if (def.beh) { e.beh = def.beh; e.bt = Math.random(); }
    if (def.split) e.split = def.split;
    // v0.99.51 JELLY BEANS come in colours (a model per colour); the little ones keep their bean's
    if (def.key === 'jelly' || def.key === 'jellylet') { e.vr = def.vr !== undefined ? def.vr : Math.floor(Math.random() * (PC3.BEAN_N || 1)); if (e.vr) e.mk = def.key + e.vr; }
    if (def.armor) e.armor = true;
    if (TT.spd) e.spd *= TT.spd;                         // v0.99.72 a tier's faster snacks (PokéBonk)
    if (def.dElite) e.dElite = true;
    if (def.rank) { e.rank = def.rank; e.wpn = WPNS[Math.floor(Math.random() * WPNS.length)]; }
    if (def.beh === 'fly') { e.flyH = 1.3 + Math.random() * 0.4; e.wob = Math.random() * 6; }
    this.enemies.push(e);
    if (def.pack && !def.packed) {                     // DARTERS come as a pack
      var pd = {}; for (var pk in def) pd[pk] = def[pk]; pd.packed = true;
      for (var pi = 1; pi < def.pack; pi++) { var pa = pi / def.pack * Math.PI * 2; if (this.validSpot(x + Math.cos(pa) * 34, y + Math.sin(pa) * 34, def.r)) this.addEnemy(pd, x + Math.cos(pa) * 34, y + Math.sin(pa) * 34); }
    }
    // it climbs out of the ground: a dust ring where it breaks through
    this.gfx.glow.burst(x / U, 0.1, -y / U, 0.3, def.h * k * 1.3, 0.45, PC3.GLOW.ring, [0.55, 0.5, 0.65]);
    return e;
  };
  PC3.Run.prototype.removeEnemy = function (i) {
    this.enemies[i] = this.enemies[this.enemies.length - 1];
    this.enemies.pop();
  };
  PC3.Run.prototype.hit = function (e, dmg, nx, ny) {
    if (e.dead) return;
    if (e.boss && e.st === 'dizzy') dmg *= 1.5;                // dizzy = damage window
    if (e.shr >= 3) dmg *= 1.2;                                  // v0.99.58 fully SHRUNK by Danny's ray
    if (this._fw && !this._noMeter && this.flavorHit) dmg = this.flavorHit(e, dmg);      // v0.99.82 FLAVORS + COMBOS (flavor3d.js)
    if (e.dead) return;                                          // v1.0.7 the combo's own blast got it: it was beaten twice (double XP, two chests)
    // v0.99.2 items: CRITS (double, a big orange number) and the ICE CUBE freeze
    var crit = this.critRoll ? this.critRoll() : this.stats.critChance && Math.random() < this.stats.critChance ? 2 : 1;   // v0.99.80 x2, or x3 past 100%
    crit = crit > 1 ? crit : 0;
    if (crit) { dmg *= crit; if (PC3.SFX) PC3.SFX.play('crit', { x: e.x, y: e.y }); }   // v0.99.73 a crit has its own ping
    if (this.items.icecube && !e.boss && Math.random() < PC3.itemChance(this, 'icecube', 0.08)) { e.slowT = Math.max(e.slowT || 0, 2); e.iceT = 2; }
    if (e.boss && e.under) return;                               // v0.99.85 dug in: nothing reaches him
    if (e.boss && e.phaseT > 0) { dmg = 0; e.flash = 0.05; }    // v0.99.75 a King CHANGING cannot be hurt
    if (!this._noMeter) this.dpsMark(e, dmg);                      // v0.99.81 a big move does not size the next boss
    if (e.fsec) dmg = this.fairDmg(e, dmg);
    e.hp -= dmg; e.flash = 0.09;
    if (this.stats.juice) this.onHit();
    if (PC3.sfx) PC3.sfx.hit(e.x, e.y);
    // v0.99.67 KNOCKBACK (PokéBonk): a real push (~0.8 units), at most once every 0.6 s per snack, capped,
    // so a crowd is shoved back instead of juggled
    if ((nx || ny) && !(e.kbUntil > this.t)) {
      var kb = 230 * (e.kb === undefined ? 1 : e.kb);
      e.kx += nx * kb; e.ky += ny * kb; e.kbUntil = this.t + 0.6;
      var kl = Math.sqrt(e.kx * e.kx + e.ky * e.ky), kc = 2 * Math.max(96, e.spd || 0);
      if (kl > kc) { e.kx *= kc / kl; e.ky *= kc / kl; }
    }
    // v0.99.67 BATCHED NUMBERS (PokéBonk): the hits on one snack add up for a tenth of a second and
    // show as ONE number (most numbers used to be dropped in a crowd)
    if (!(e.nT > 0)) { e.nT = 0.1; e.nAcc = 0; e.nCrit = false; (this.numQ || (this.numQ = [])).push(e); }
    e.nAcc += dmg; if (crit) e.nCrit = Math.max(e.nCrit || 0, crit);
    var big = dmg >= 40 || crit;
    // v0.99.50: every hit pops (a flash + a star), bigger on big hits
    this.gfx.glow.burst(e.x / U, e.hU * 0.55, -e.y / U, 0.4, big ? 1.9 : 1.15, 0.13, PC3.GLOW.dot, big ? PC3.COL.gold : PC3.COL.white);
    if (big || Math.random() < 0.35) this.gfx.glow.burst(e.x / U, e.hU * 0.6, -e.y / U, 0.5, big ? 2.4 : 1.4, 0.14, PC3.GLOW.star, crit ? [1, 0.6, 0.25] : PC3.COL.white);
    if (e.hp <= 0) { this.numFlush(e); this.kill(e); }
  };
  PC3.Run.prototype.numFlush = function (e) {
    if (!(e.nAcc > 0) || (this._noMeter && !e.boss && !e.mini && Math.random() < 0.75)) { e.nT = 0; e.nAcc = 0; return; }      // v0.99.81 a big move: a few numbers, not a wall
    var v = e.nAcc, crit = e.nCrit, big = v >= 40 || crit;
    this.hud.num(e.x, e.y, e.hU + 0.2, v, crit > 2 ? '#ff6fd0' : crit ? '#ff9d3b' : e.nHot && !big ? '#ffa65c' : big ? '#f2c33c' : e.boss ? '#ff6b6b' : '#f7f4ef', big);
    e.nAcc = 0; e.nT = 0; e.nCrit = false; e.nHot = false;
  };
  PC3.Run.prototype.numStep = function (dt) {
    var Q = this.numQ; if (!Q) return;
    for (var i = Q.length - 1; i >= 0; i--) {
      var e = Q[i]; e.nT -= dt;
      if (e.nT <= 0 || e.dead) { this.numFlush(e); Q[i] = Q[Q.length - 1]; Q.pop(); }
    }
  };
  // ---- FAIR FIGHTS (v0.99.65, Step 0; tuning.js FAIR3D) -------------------------------
  // THE DAMAGE METER: each second, the most damage you put into ONE target (so a blast
  // that hits 30 snacks does not count 30 times); the last DPS_WIN seconds averaged.
  PC3.Run.prototype.dpsMark = function (e, dmg) {
    var sec = Math.floor(this.t);
    if (sec !== this._dpsSec) {
      if (this._dpsSec !== undefined && this._dpsMax > 0) { (this._dpsRing || (this._dpsRing = [])).push(this._dpsMax); if (this._dpsRing.length > (FA.DPS_WIN || 8)) this._dpsRing.shift(); }
      this._dpsSec = sec; this._dpsMax = 0;
    }
    if (e._dpsS !== sec) { e._dpsS = sec; e._dpsV = 0; }
    e._dpsV += dmg;
    if (e._dpsV > this._dpsMax) this._dpsMax = e._dpsV;
  };
  PC3.Run.prototype.dpsNow = function () {
    var r = this._dpsRing;
    if (!r || r.length < 3) return 0;            // not enough fighting seen yet: keep the old formula
    var s = 0;
    for (var i = 0; i < r.length; i++) s += r[i];
    return s / r.length;
  };
  // a boss's HP from your damage: about `sec` seconds of it, within the floor and the cap
  PC3.Run.prototype.sizeFoe = function (oldHp, baseHp, sec) {
    var d = this.dpsNow();
    if (!(d > 0)) return Math.round(oldHp);
    var hp = d * (FA.DPS_K || 1) * sec * (1 + (FA.TIER_K || 0) * ((PC3.tier || 1) - 1));
    return Math.round(Math.max(baseHp * (FA.FLOOR_K || 0.25), Math.min(oldHp * (FA.MAX_K || 4), hp)));
  };
  // mark a boss for the fair-fight rules: its planned length + how fast it may lose HP
  PC3.Run.prototype.fairFoe = function (e, sec, rate) {
    e.fsec = sec; e.bornT = this.t; e.rate = rate; e.rT = this.t; e.rbank = e.maxHp / rate * (FA.RATE_BANK || 3); e.exK = 1;
  };
  PC3.Run.prototype.fairDmg = function (e, dmg) {
    // EXHAUSTED: past 2x its planned length it takes double damage, more every 20 s
    var age = this.t - e.bornT, over = age - e.fsec * (FA.EXHAUST_AFTER || 2), k = 1;
    if (over > 0) k = Math.min(FA.EXHAUST_MAX || 8, Math.pow(2, 1 + Math.floor(over / (FA.EXHAUST_EVERY || 20))));
    if (k > e.exK) { e.exK = k; if (k === 2) this.hud.toast(e.name + ' IS TIRED OUT!', '#a8e04a'); }
    dmg *= k;
    // THE RATE CAP: at most maxHP / RATE a second (x the tired-out factor), a few seconds banked
    var cap = e.maxHp / e.rate * k;
    e.rbank = Math.min(cap * (FA.RATE_BANK || 3), e.rbank + (this.t - e.rT) * cap); e.rT = this.t;
    if (dmg > e.rbank) dmg = Math.max(0, e.rbank);
    e.rbank -= dmg;
    return dmg;
  };
  PC3.Run.prototype.kill = function (e) {
    if (e.dead) return;
    e.dead = true;
    if (this.ultKill) this.ultKill(e);                              // v0.99.81 the BIG MOVE charges
    if (e.boss) { this.bossDown(e); return; }
    this.kills++;
    if (this.streakKill) this.streakKill();                         // v0.99.80 THE STREAK
    // v0.99.5 SPLITTERS burst into three fast little ones
    if (e.split && !e.mini) {
      var sd2 = this.makeExtra(e.split);
      sd2.vr = e.vr;
      for (var sp3 = 0; sp3 < 3; sp3++) { var sa3 = sp3 / 3 * Math.PI * 2 + Math.random(); var ne = this.addEnemy(sd2, e.x + Math.cos(sa3) * 24, e.y + Math.sin(sa3) * 24); ne.spawnT = 0; }
      this.gfx.glow.burst(e.x / U, e.hU * 0.5, -e.y / U, 0.4, 2.4, 0.25, PC3.GLOW.ring, PC3.COL.gold);
    }
    // v0.99.2 items on a KO
    if (this.items.goldtooth && Math.random() < PC3.itemChance(this, 'goldtooth', 0.08)) this.dropCoin(e.x - 8, e.y + 4, 1);
    if (this.items.bandage && Math.random() < PC3.itemChance(this, 'bandage', 0.15)) { this.hp = Math.min(this.maxHp, this.hp + 2); this.gfx.glow.burst(this.px / U, 1, -this.py / U, 0.3, 1.2, 0.3, PC3.GLOW.dot, PC3.COL.green); }
    if (this.items.pepper && (this._pepper || 0) < 3 && Math.random() < PC3.itemChance(this, 'pepper', 0.12)) {
      this._pepper = (this._pepper || 0) + 1;                     // a chain can only go 3 deep
      var fw0 = this._fw, wc0 = this._wc; this._fw = ''; this._wc = 0;      // v1.0.7 an item has no flavor (it borrowed the weapon's)
      this.splashAt(e.x, e.y, 64, 25 * this.stats.dmgMult, PC3.COL.red); this._fw = fw0; this._wc = wc0;
      this.gfx.glow.burst(e.x / U, 0.6, -e.y / U, 0.5, 3.2, 0.3, PC3.GLOW.dot, [1, 0.45, 0.15]);
      if (PC.audio && PC.audio.boom && Math.random() < 0.3) PC.audio.boom();
      this._pepper--;
    }
    if (e.giant) { this.dropChest(e.x, e.y, 'item'); this.hud.toast('YOU BEAT THE GIANT SNACK!', '#a8e04a'); }   // v0.99.66
    if (e.chal) {
      var sh = e.chal; sh.left--;
      if (sh.left <= 0) { this.hud.toast('CHALLENGE COMPLETE!', '#b45ce8'); this.dropChest(sh.x, sh.y, 'item'); }
    }
    if (e.mini) {
      this.dropChest(e.x, e.y, 'boss'); this.miniE = null; this.hud.boss(null);
      if (e.warn) { this.gfx.freeDecal(e.warn); e.warn = null; }
      if (e.slamZ && this.zones) { var zi = this.zones.indexOf(e.slamZ); if (zi >= 0) { this.gfx.freeDecal(e.slamZ.dEdge); this.gfx.freeDecal(e.slamZ.dFill); this.zones.splice(zi, 1); } e.slamZ = null; }   // beaten mid-slam: no slam
      var selfR = this;
      ['stompZ', 'blastZ'].forEach(function (zk) { if (e[zk] && selfR.zones) { var zj = selfR.zones.indexOf(e[zk]); if (zj >= 0) { selfR.gfx.freeDecal(e[zk].dEdge); selfR.gfx.freeDecal(e[zk].dFill); selfR.zones.splice(zj, 1); } e[zk] = null; } });
      if (e.mech) this.mechBoom(e);
      this.hud.toast('YOU BEAT THE ' + e.name + '!', '#a8e04a');
      this.hitStop = 0.12; this.shake = 0.4;
      for (var mg = 0; mg < 10; mg++) this.dropGem(e.x + rnd(-50, 50), e.y + rnd(-50, 50), 20);
    }
    else if (e.elite && e.dElite) {                      // v0.99.72 a director elite: big XP + a coin shower
      this.dropGem(e.x, e.y, e.xp * S.GEM_VALUE * (this.mods.xp || 1));
      for (var dc = 0; dc < 4; dc++) this.dropCoin(e.x + rnd(-30, 30), e.y + rnd(-30, 30), 1);
    }
    else if (e.elite) this.dropChest(e.x, e.y, 'normal', e.evo);
    else {
      this.dropGem(e.x, e.y, e.xp * S.GEM_VALUE * (this.mods.xp || 1));
      if (Math.random() < (L3.KILL_COIN_ODDS || S.COIN_ODDS)) this.dropCoin(e.x + 8, e.y + 6, 1);
    }
    // a squashy POP: the model flattens out over a blink
    this.corpses.push({ key: e.mk || e.key, x: e.x, y: e.y, yaw: PC3.yawOf(e.ang), ang: e.ang, sc: e.sc, t: 0, elite: e.elite });
    this.spark(e.x, e.y, 0.6 * e.sc, 4);
    this.crumbs(e.x, e.y, e.hU, e.key, e.elite ? 14 : 6);
    this.gfx.glow.burst(e.x / U, e.hU * 0.5, -e.y / U, 0.4, e.hU * 1.4, 0.22, PC3.GLOW.dot, e.elite ? PC3.COL.gold : PC3.COL.cream);
    if (e.elite) {
      this.hitStop = 0.08; this.shake = Math.max(this.shake, 0.25);
      this.gfx.glow.burst(e.x / U, 0.15, -e.y / U, 0.5, 5, 0.5, PC3.GLOW.ring, PC3.COL.gold);
    }
    if (PC.audio) PC.audio.pop();
  };
  // kill debris: chunky crumbs in the snack's own colours, tumbling out
  PC3.Run.prototype.crumbs = function (x, y, hU, key, n) {
    var C = PC3.CRUMB[key] || [PC3.COL.cream, PC3.COL.gold];
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = rnd(2.5, 5);
      this.sparks.push({ kind: 'crumb', X: x / U, Y: hU * rnd(0.3, 0.7), Z: -y / U, vx: Math.cos(a) * sp, vy: rnd(3, 6.5), vz: Math.sin(a) * sp,
        t: rnd(0.45, 0.7), col: C[i % C.length], sz: rnd(1.4, 2.4) });
    }
  };

  // ---- the spatial hash (rebuilt every frame) -----------------------
  var CELL = 96;
  PC3.Run.prototype.buildHash = function () {
    var g = this.grid = {}, E = this.enemies;
    for (var i = 0; i < E.length; i++) {
      var e = E[i], k = Math.floor(e.x / CELL) * 100003 + Math.floor(e.y / CELL);
      (g[k] || (g[k] = [])).push(e);
    }
    if (this.boss && !this.boss.dead) {
      var bk = Math.floor(this.boss.x / CELL) * 100003 + Math.floor(this.boss.y / CELL);
      (g[bk] || (g[bk] = [])).push(this.boss);
    }
  };
  PC3.Run.prototype.near = function (x, y, r, fn) {
    var g = this.grid, x0 = Math.floor((x - r - 64) / CELL), x1 = Math.floor((x + r + 64) / CELL);
    var y0 = Math.floor((y - r - 64) / CELL), y1 = Math.floor((y + r + 64) / CELL);
    for (var cx = x0; cx <= x1; cx++) for (var cy = y0; cy <= y1; cy++) {
      var L = g[cx * 100003 + cy];
      if (!L) continue;
      for (var i = 0; i < L.length; i++) if (!L[i].dead) fn(L[i]);
    }
  };
  PC3.Run.prototype.nearest = function (range) {
    var best = null, bd = range * range, x = this.px, y = this.py;
    this.near(x, y, range, function (e) {
      if (e.boss && e.under) return;                             // v1.0.7 nothing to aim at while he is under the ground
      var dx = e.x - x, dy = e.y - y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = e; }
    });
    return best;
  };


  // ---- the FLOW FIELD: snacks path around the blocks ------------------
  // A 72x72 grid of 32 px cells around the hero, BFS from the hero's cell,
  // rebuilt a few times a second. Every snack steps toward the neighbour
  // closest to you, so a crowd pours around a building instead of
  // piling up against its back wall.
  var FC = 32, FN = 72;
  PC3.Run.prototype.buildFlow = function () {
    var F = this.flow || (this.flow = { d: new Int16Array(FN * FN), b: new Uint8Array(FN * FN), q: new Int32Array(FN * FN), x0: 0, y0: 0 });
    var cx0 = Math.floor(this.px / FC) - (FN >> 1), cy0 = Math.floor(this.py / FC) - (FN >> 1);
    F.x0 = cx0; F.y0 = cy0;
    var B = F.b, D = F.d, Q = F.q, i, j;
    B.fill(0); D.fill(-1);
    var C = PC.CHUNK, ch0 = Math.floor(cx0 * FC / C), ch1 = Math.floor((cx0 + FN) * FC / C);
    var cv0 = Math.floor(cy0 * FC / C), cv1 = Math.floor((cy0 + FN) * FC / C), m = 8;
    for (var a = ch0; a <= ch1; a++) for (var c = cv0; c <= cv1; c++) {
      var sol = PC.chunkSolids(a, c);
      for (var k = 0; k < sol.length; k++) {
        var r = sol[k];
        if (r.float) continue;                                             // v1.0.7 a deck in the trees is no wall for the crowd under it
        var i0 = Math.max(0, Math.floor((r.x - m) / FC) - cx0), i1 = Math.min(FN - 1, Math.floor((r.x + r.w + m) / FC) - cx0);
        var j0 = Math.max(0, Math.floor((r.y - m) / FC) - cy0), j1 = Math.min(FN - 1, Math.floor((r.y + r.h + m) / FC) - cy0);
        for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) {
          var mx = (cx0 + i + 0.5) * FC, my = (cy0 + j + 0.5) * FC;
          if (mx > r.x - m && mx < r.x + r.w + m && my > r.y - m && my < r.y + r.h + m) B[j * FN + i] = 1;
        }
      }
    }
    var s = (FN >> 1) * FN + (FN >> 1), head = 0, tail = 0;
    B[s] = 0; D[s] = 0; Q[tail++] = s;
    while (head < tail) {
      var cur = Q[head++], ci = cur % FN, cj = (cur / FN) | 0, nd = D[cur] + 1;
      for (var dj = -1; dj <= 1; dj++) for (var di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        var ni = ci + di, nj = cj + dj;
        if (ni < 0 || nj < 0 || ni >= FN || nj >= FN) continue;
        var n = nj * FN + ni;
        if (B[n] || D[n] >= 0) continue;
        if (di && dj && (B[cj * FN + ni] || B[nj * FN + ci])) continue;   // no corner cutting
        D[n] = nd; Q[tail++] = n;
      }
    }
  };
  PC3.Run.prototype.lineClear = function (x0, y0, x1, y1) {
    var dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.sqrt(dx * dx + dy * dy) / 40);
    for (var i = 1; i < n; i++) if (PC3.heightAt(x0 + dx * i / n, y0 + dy * i / n) > 0) return false;
    return true;
  };
  // a unit direction toward the hero for a snack at (x, y), or null = go straight
  var _fd = { x: 0, y: 0 };
  PC3.Run.prototype.flowDir = function (x, y) {
    var F = this.flow;
    if (!F) return null;
    var i = Math.floor(x / FC) - F.x0, j = Math.floor(y / FC) - F.y0;
    if (i < 1 || j < 1 || i >= FN - 1 || j >= FN - 1) return null;
    var D = F.d, here = D[j * FN + i];
    if (here >= 0 && here <= 2) return null;                 // close: chase straight
    var best = here >= 0 ? here : 1e9, bi = 0, bj = 0;
    for (var dj = -1; dj <= 1; dj++) for (var di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      var v = D[(j + dj) * FN + i + di];
      if (v >= 0 && v < best) { best = v; bi = di; bj = dj; }
    }
    if (!bi && !bj) return null;
    var tx = (F.x0 + i + bi + 0.5) * FC - x, ty = (F.y0 + j + bj + 0.5) * FC - y, l = Math.sqrt(tx * tx + ty * ty) || 1;
    _fd.x = tx / l; _fd.y = ty / l;
    return _fd;
  };

  // ---- shots ------------------------------------------------------------
  PC3.Run.prototype.shoot = function (kind, x, y, ang, speed, life, dmg, pierce, evo, opt) {
    var s = { kind: kind, x: x, y: y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, sp: speed,
      life: life, dmg: dmg, pierce: pierce, wc: this._wc || 0, fw: this._fw || '', hits: {}, alt: 0.95, spin: Math.random() * 6, evo: !!evo };
    // v0.99.1 behaviours: bounce (retarget), home (turn rate), ret (boomerang),
    // slow (seconds), splash (px), sc (model scale), col (trail colour)
    if (opt) for (var k in opt) s[k] = opt[k];
    this.shots.push(s);
    // v0.99.50 (playtest: "the firing doesn't feel chunky enough ... I'm not sure if I'm
    // doing it"): a MUZZLE FLASH where every shot leaves, in the shot's colour, plus a
    // little ring (one per weapon per 40 ms, so a spread is one flash, not ten)
    if (this.gfx && (this.t - (this._mz && this._mz[kind] || -9) > 0.04)) {
      (this._mz = this._mz || {})[kind] = this.t;
      var mc = s.col || (kind === 'bolt' ? (evo ? PC3.COL.purple : PC3.COL.cyan) : kind === 'icebolt' ? PC3.COL.cyan : kind === 'sprinkle' ? PC3.COL.pink : PC3.COL.gold);
      var mx = x + Math.cos(ang) * 20, my = y + Math.sin(ang) * 20, mh = (x === this.px && y === this.py ? this.alt : 0) + 0.95;
      this.gfx.glow.burst(mx / U, mh, -my / U, 0.9, 1.9, 0.12, PC3.GLOW.dot, PC3.COL.white);
      this.gfx.glow.burst(mx / U, mh, -my / U, 0.5, 2.6, 0.18, PC3.GLOW.star, mc);
      this.gfx.glow.burst(mx / U, mh, -my / U, 0.3, 1.8, 0.16, PC3.GLOW.ring, mc);
    }
    return s;
  };
  // the nearest live snack to a point (skip ids in `skip`)
  // v0.99.63 THE TOASTER ZAP's hop: strike this snack from the last one, light it up, crackle
  var ZAP_HOP = 0.14, ZAP_JUMP = 170, ZAP_LIFE = 0.42;
  PC3.Run.prototype.zapHop = function (w, C, cur, k) {
    var U = 32, zc = w.evolved ? PC3.COL.purple : PC3.COL.cyan, from = C.from;
    C.hit[cur.id] = 1;
    w.arcs.push({ x0: from.x, y0: from.y, x1: cur.x, y1: cur.y, h: cur.hU * 0.6, h0: from.hero ? this.alt + 1.0 : from.hU * 0.6, t: ZAP_LIFE, T: ZAP_LIFE, seed: Math.random() * 99, tgt: cur, j: C.j });
    this.hit(cur, w.dmg * k, 0, 0);
    cur.shockT = 0.45;                                                     // the snack jitters, lit up
    this.gfx.glow.burst(cur.x / U, cur.hU * 0.6, -cur.y / U, 0.7, 3.0, 0.24, PC3.GLOW.star, zc);
    this.gfx.glow.burst(cur.x / U, cur.hU * 0.6, -cur.y / U, 0.5, 1.8, 0.14, PC3.GLOW.dot, PC3.COL.white);
    this.gfx.glow.burst(cur.x / U, 0.12, -cur.y / U, 0.3, 2.4, 0.28, PC3.GLOW.ring, zc);
    for (var zs = 0; zs < 6; zs++) { var za = Math.random() * 6.28; this.sparks.push({ kind: 'crumb', X: cur.x / U, Y: cur.hU * 0.6, Z: -cur.y / U, vx: Math.cos(za) * 6, vy: 2 + Math.random() * 4, vz: Math.sin(za) * 6, t: 0.35, col: zs % 2 ? PC3.COL.white : zc, sz: 1 }); }
    if (PC.audio) PC.audio.weaponVoice('zap');
    C.from = { x: cur.x, y: cur.y, hU: cur.hU }; C.j++;
  };
  PC3.Run.prototype.nearestTo = function (x, y, range, skip) {
    var best = null, bd = range * range;
    this.near(x, y, range, function (e) {
      if (skip && skip[e.id]) return;
      var dx = e.x - x, dy = e.y - y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = e; }
    });
    return best;
  };
  PC3.Run.prototype.splashAt = function (x, y, R, dmg, col) {
    var self = this;
    this.near(x, y, R, function (e) {
      var dx = e.x - x, dy = e.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (d < R + e.r) self.hit(e, dmg, dx / d, dy / d);
    });
    this.gfx.glow.burst(x / U, 0.5, -y / U, 0.4, R * 2.2 / U, 0.3, PC3.GLOW.ring, col);
  };
  PC3.Run.prototype.updateShots = function (dt) {
    var self = this;
    for (var i = this.shots.length - 1; i >= 0; i--) {
      var s = this.shots[i];
      this._wc = s.wc; this._fw = s.fw;                                 // v0.99.80 the weapon's own double-hit chance rides on its shots
      if (s.home) {                                    // SPRINKLES: steer at the nearest snack
        var ht = this.nearestTo(s.x, s.y, 320);
        if (ht) {
          var want = Math.atan2(ht.y - s.y, ht.x - s.x), cur = Math.atan2(s.vy, s.vx), dd = want - cur;
          while (dd > Math.PI) dd -= Math.PI * 2;
          while (dd < -Math.PI) dd += Math.PI * 2;
          cur += Math.max(-s.home * dt, Math.min(s.home * dt, dd));
          s.vx = Math.cos(cur) * s.sp; s.vy = Math.sin(cur) * s.sp;
        }
      }
      if (s.ret !== undefined) {                       // the PIZZA CUTTER: out, then back to you
        s.ret -= dt;
        if (s.ret <= 0) {
          if (!s.back) { s.back = true; s.hits = {}; }
          var bx = this.px - s.x, by = this.py - s.y, bl = Math.sqrt(bx * bx + by * by) || 1;
          s.vx = bx / bl * s.sp * 1.15; s.vy = by / bl * s.sp * 1.15;
          if (bl < 24) s.life = 0;
        }
      }
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; s.spin += dt * 12;
      var dead = s.life <= 0 || (s.ret === undefined && PC3.heightAt(s.x, s.y) > s.alt);
      if (!dead) {
        this.near(s.x, s.y, 30 + (s.hr || 0), function (e) {
          if (s.dead || s.hits[e.id]) return;
          var dx = e.x - s.x, dy = e.y - s.y, rr = e.r + (s.hr || 7);
          if (dx * dx + dy * dy > rr * rr) return;
          s.hits[e.id] = 1;
          var sl = Math.sqrt(s.vx * s.vx + s.vy * s.vy) || 1;
          if (s.kind === 'grow') self.growSnack(e, s.gd, s.gr, s.gn, 0, s.gk);                    // v0.99.91 MARK's GROW RAY (first, so a snack it beats goes off too)
          self.hit(e, s.dmg, s.vx / sl, s.vy / sl);
          if (s.kind === 'bolt') {                                   // the RESIZER: a shrink ring, the target squashes
            e.shrinkT = 0.22;
            if (!e.dead) self.shrinkSnack(e, s.evo);                 // v0.99.58 DANNY's SHRINK RAY
            self.gfx.glow.burst(e.x / U, e.hU * 0.55, -e.y / U, 0.3, s.evo ? 2.4 : 1.4, 0.2, PC3.GLOW.ring, s.evo ? PC3.COL.purple : PC3.COL.cyan);
          }
          if (s.slow) { e.slowT = Math.max(e.slowT || 0, s.slow); e.iceT = s.slow; }
          if (s.splash) self.splashAt(e.x, e.y, s.splash, s.dmg * 0.4, s.col || PC3.COL.gold);
          if (s.bounce > 0) {                            // the JAWBREAKER: carom to the next snack
            var nx = self.nearestTo(e.x, e.y, 280, s.hits);
            if (nx) {
              s.bounce--; s.life = Math.max(s.life, 0.9);
              var ba = Math.atan2(nx.y - e.y, nx.x - e.x); s.vx = Math.cos(ba) * s.sp; s.vy = Math.sin(ba) * s.sp;
              self.gfx.glow.burst(e.x / U, s.alt, -e.y / U, 0.3, 1.6, 0.18, PC3.GLOW.ring, s.col || PC3.COL.pink);
              if (PC3.sfx) PC3.sfx.hit(e.x, e.y);
              return;
            }
          }
          if (s.pierce-- <= 0) s.dead = true;
        });
        dead = s.dead;
      }
      if (dead) { this.shots[i] = this.shots[this.shots.length - 1]; this.shots.pop(); }
    }
    this._wc = 0; this._fw = '';
  };

  // v0.99.80 NO WASTED SHOTS (PokéBonk): a weapon with nobody in reach stays loaded
  var HOLD = { resizer: function (w) { return w.range; }, blaster: 260, jaw: 360, cutter: 300, freeze: 380, sprinkle: 400, skillet: function (w, st) { return w.reach * st.areaMult * 1.25 + 40; },
    salt: function (w, st) { return w.radius * st.areaMult * 1.15 + 30; }, microwave: function (w, st) { return w.range * st.areaMult + 60; }, vortex: 260, ketchup: 320 };
  // ---- weapon behaviours --------------------------------------------
  PC3.Run.prototype.updateWeapons = function (dt) {
    var st = this.stats, self = this;
    if (this.rallyT > 0) dt *= 1.25;                              // v0.99.58 KEVIN's RALLY: everything fires 25% faster
    for (var i = 0; i < this.weapons.length; i++) {
      var w = this.weapons[i], dmgK = st.dmgMult * (w.mastery || 1);
      this._wc = w.crit || 0; this._fw = w.key;
      if (w.cd && w.cd * st.cdMult < CDF) dmgK *= CDF / (w.cd * st.cdMult);              // v0.99.80 faster than the floor = harder instead
      var hr = HOLD[w.key];
      if (hr && w.cdT - dt <= 0 && !w.v && !this.nearest(typeof hr === 'number' ? hr : hr(w, st))) { w.cdT = 0.15; if (w.flash > 0) w.flash -= dt; continue; }
      if (w.key === 'whisk') { this.whisk(w, dt, dmgK); continue; }
      if (w.key === 'lasso') { this.lasso(w, dt, dmgK); continue; }
      if (w.key === 'sentry') { this.sentry(w, dt, dmgK); continue; }
      if (w.key === 'strike') { this.strike(w, dt, dmgK * this.quickStart(w, 'dmg')); continue; }
      if (w.key === 'beam') { this.beam(w, dt, dmgK * this.quickStart(w, 'dmg')); continue; }
      if (w.key === 'seeds') { this.seeds(w, dt, dmgK); continue; }
      if (ARSENAL[w.key]) { ARSENAL[w.key].call(this, w, dt, dmgK, st); continue; }
      w.cdT -= dt;
      if (w.cdT > 0) continue;
      if (w.key === 'resizer') {
        var tg = this.nearest(w.range);
        var base = tg ? Math.atan2(tg.y - this.py, tg.x - this.px) : this.face;
        var amount = w.amount + (st.extraProj || 0);
        for (var n = 0; n < amount; n++) {
          var a = base + (n - (amount - 1) / 2) * 0.12;
          this.shoot('bolt', this.px, this.py, a, w.speed * st.projMult, w.range / w.speed + 0.15, w.dmg * dmgK, w.pierce, w.evolved);
        }
        w.cdT = Math.max(CDF, w.cd * st.cdMult);
      } else if (w.key === 'blaster') {
        var tb = this.nearest(260);
        var bb = tb ? Math.atan2(tb.y - this.py, tb.x - this.px) : this.face;
        var pel = w.pellets + (st.extraProj || 0), arc = 40 * Math.PI / 180;
        for (var p = 0; p < pel; p++) {
          var pa = w.ring ? bb + p / pel * Math.PI * 2 : bb + (p / Math.max(1, pel - 1) - 0.5) * arc;   // BUFFET BLASTER: full circle
          this.shoot('pellet', this.px, this.py, pa, 420 * st.projMult, 0.35, w.dmg * dmgK, w.pierce || 0, w.evolved);
        }
        // muzzle puff out of Danny's ray gun; BUFFET BLASTER: a full gold shockwave
        var mz = this.gfx.glow;
        mz.burst(this.px / U + Math.cos(bb) * 0.6, 0.95, -this.py / U - Math.sin(bb) * 0.6, 0.4, 1.3, 0.14, PC3.GLOW.dot, PC3.COL.gold);
        if (w.evolved) mz.burst(this.px / U, 0.5, -this.py / U, 1, 9, 0.4, PC3.GLOW.ring, PC3.COL.gold);
        w.cdT = Math.max(CDF, w.cd * st.cdMult);
      } else if (w.key === 'salt') {
        var R = w.radius * st.areaMult * 1.15, px = this.px, py = this.py, sd = w.dmg * dmgK;
        this.near(px, py, R, function (e) {
          var dx = e.x - px, dy = e.y - py, d = Math.sqrt(dx * dx + dy * dy) || 1;
          if (d > R + e.r) return;
          self.hit(e, sd, dx / d, dy / d);
        });
        this.ring(px, py, R, 0.3, 'ring');
        // SALT: a crystal flash and sparkles; SEASON STORM: a double purple-white ring
        var gs = this.gfx.glow;
        gs.burst(px / U, 0.4, -py / U, 1, R / U * 2.2, 0.3, PC3.GLOW.ring, w.evolved ? PC3.COL.purple : PC3.COL.white);
        if (w.evolved) gs.burst(px / U, 0.9, -py / U, 1, R / U * 2.8, 0.45, PC3.GLOW.ring, PC3.COL.white);
        for (var sk = 0; sk < (w.evolved ? 10 : 6); sk++) {
          var sa2 = Math.random() * Math.PI * 2, sr2 = Math.random() * R / U;
          gs.burst(px / U + Math.cos(sa2) * sr2, 0.3 + Math.random(), -py / U + Math.sin(sa2) * sr2, 0.6, 0.15, 0.5, PC3.GLOW.star, PC3.COL.white);
        }
        for (var g = 0; g < 14; g++) {                  // a puff of salt grains
          var ga = g / 14 * Math.PI * 2;
          this.sparks.push({ kind: 'salt', X: px / U, Y: 0.9, Z: -py / U, vx: Math.cos(ga) * R / U * 3.2, vy: rnd(1, 3), vz: -Math.sin(ga) * R / U * 3.2, t: 0.3 });
        }
        w.cdT = Math.max(CDF, w.cd * st.cdMult);
      } else if (w.key === 'ketchup') {
        for (var sh = 0; sh < w.shells + (st.extraProj || 0); sh++) {
          var tk = this.randomTarget(320);
          var tx = tk ? tk.x : this.px + Math.cos(this.face) * 160 + rnd(-60, 60);
          var ty = tk ? tk.y : this.py + Math.sin(this.face) * 160 + rnd(-60, 60);
          this.lobs.push({ x0: this.px, y0: this.py, x1: tx, y1: ty, t: 0, T: 0.6, w: w, dmgK: dmgK, X: 0, Y: 0, Z: 0 });
        }
        w.cdT = Math.max(CDF, w.cd * st.cdMult);
      }
      if (PC.audio) PC.audio.weaponVoice(w.key);
    }
    this._wc = 0; this._fw = '';
  };
  PC3.Run.prototype.randomTarget = function (range) {
    var list = [], x = this.px, y = this.py;
    this.near(x, y, range, function (e) {
      var dx = e.x - x, dy = e.y - y;
      if (dx * dx + dy * dy < range * range) list.push(e);
    });
    return list.length ? list[(Math.random() * list.length) | 0] : null;
  };
  PC3.Run.prototype.whisk = function (w, dt, dmgK) {
    var self = this, R = w.radius * this.stats.areaMult * 1.15, dmg = w.dmg * dmgK;
    w.ang += w.degS * Math.PI / 180 * dt;
    w.pos = []; var wn = Math.min(9, w.count + (this.stats.extraProj || 0));
    for (var i = 0; i < wn; i++) {
      var a = w.ang + i * Math.PI * 2 / wn, x = this.px + Math.cos(a) * R, y = this.py + Math.sin(a) * R;
      w.pos.push({ x: x, y: y, a: a });
      this.near(x, y, 24, function (e) {
        var dx = e.x - x, dy = e.y - y, rr = e.r + 12;
        if (dx * dx + dy * dy > rr * rr) return;
        if ((w.hitCd[e.id] || 0) > self.t) return;
        w.hitCd[e.id] = self.t + 0.5;
        var d = Math.sqrt(dx * dx + dy * dy) || 1;
        self.hit(e, dmg, dx / d, dy / d);
      });
      // v0.99.98 a BOSS inside the ring: the whole arm hits him (a grown whisk swung past a King right beside you: 0 damage at level 8)
      var B = this.boss;
      if (B && !B.dead && !((w.hitCd[B.id] || 0) > this.t)) {
        var bx = B.x - this.px, by = B.y - this.py, al = Math.max(0, Math.min(R, bx * Math.cos(a) + by * Math.sin(a))), ox = bx - Math.cos(a) * al, oy = by - Math.sin(a) * al;
        if (ox * ox + oy * oy < (B.r + 12) * (B.r + 12)) { w.hitCd[B.id] = this.t + 0.5; this.hit(B, dmg, 0, 0); }
      }
    }
    if (this.t - (w._gc || 0) > 5) { w._gc = this.t; w.hitCd = {}; }
  };
  // ---- v0.99.5 ENEMY SHOTS (the shooters) + ROLLER lines -------------------
  PC3.Run.prototype.enemyShot = function (e, ang) {
    this.eshots = this.eshots || [];
    this.esfx('eshot', e.x, e.y);                                      // v0.99.50: every snack shot is heard
    this.eshots.push({ x: e.x + Math.cos(ang) * 18, y: e.y + Math.sin(ang) * 18, vx: Math.cos(ang) * 230, vy: Math.sin(ang) * 230, t: 2.6, dmg: Math.max(6, Math.round(e.dmg * 1.4)), stink: e.key === 'stinky', gcol: e.key === 'stinky' ? STINKG : undefined });
    this.gfx.glow.burst((e.x + Math.cos(ang) * 18) / U, e.hU * 0.8, -(e.y + Math.sin(ang) * 18) / U, 0.4, 1.2, 0.15, PC3.GLOW.dot, PC3.COL.gold);
    if (PC.audio && PC.audio.lob && Math.random() < 0.4) PC.audio.lob();
  };
  PC3.Run.prototype.updateEShots = function (dt) {
    var L = this.eshots;
    if (!L) return;
    for (var i = L.length - 1; i >= 0; i--) {
      var b = L[i];
      b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt;
      var dx = this.px - b.x, dy = this.py - b.y;
      if (dx * dx + dy * dy < 22 * 22 && this.alt - this.floorY < 0.9) { this.hurt(b.dmg); b.t = 0; this.gfx.glow.burst(b.x / U, 0.8, -b.y / U, 0.3, 1.6, 0.2, PC3.GLOW.dot, PC3.COL.gold); }
      if (b.t <= 0 || PC3.heightAt(b.x, b.y) > 0.9) { L[i] = L[L.length - 1]; L.pop(); }
    }
  };
  // a line of ROLLERS sweeps across your path (Megabonk's tumbling bones)
  PC3.Run.prototype.spawnRollers = function (count) {
    var key = (this.sdef().ex || {}).roller;
    if (!key) return;
    var ang = Math.random() * Math.PI * 2, side = { x: Math.cos(ang), y: Math.sin(ang) }, perp = { x: -side.y, y: side.x };
    var def = this.makeExtra(key), n = count || 6;      // v0.99.66 a zone STAMPEDE sends a longer line
    if (count) { this.hud.banner('STAMPEDE!', 'HOP OVER THEM OR GET OUT OF THE WAY!', '#ff9d3b'); if (PC3.sfx && PC3.sfx.horn) PC3.sfx.horn(); }
    for (var i = 0; i < n; i++) {
      var off = (i - (n - 1) / 2) * 56 + (Math.random() - 0.5) * 20;
      var x = this.px - side.x * 560 + perp.x * off, y = this.py - side.y * 560 + perp.y * off;
      var e = this.addEnemy(def, x, y);
      e.spawnT = 0; e.rvx = side.x * def.spd; e.rvy = side.y * def.spd; e.life = 4.2; e.spin = 0;
    }
    this.hud.toast('ROLLING ' + ({ meatball: 'MEATBALLS', coconut: 'COCONUTS', gumball: 'GUMBALLS', boulder: 'BOULDERS' }[key] || 'SNACKS') + '! HOP OVER THEM!', '#ff9d3b');
  };
  PC3.Run.prototype.rollStep = function (e, dt, frozen) {
    if (frozen) return true;
    e.life -= dt; e.spin += dt * 12;
    e.x += e.rvx * dt; e.y += e.rvy * dt;
    var dx = this.px - e.x, dy = this.py - e.y;
    if (e.life <= 0 || PC3.heightAt(e.x, e.y) > 0.5) { e.dead = true; return true; }
    if (dx * dx + dy * dy < (e.r + HERO_R) * (e.r + HERO_R) && this.alt < DODGE_ALT) { this.hurt(e.dmg); e.dead = true; this.crumbs(e.x, e.y, 0.5, e.key, 6); }
    return true;
  };

  // ---- THE ARSENAL behaviours (v0.99.1) ---------------------------------
  function cool(self, w, dt, st) { w.cdT -= dt; if (w.cdT > 0) return false; w.cdT = Math.max(CDF, w.cd * st.cdMult); return true; }
  function aimAt(self, range) { var t = self.nearest(range); return t ? Math.atan2(t.y - self.py, t.x - self.px) : self.face; }
  var ARSENAL = {
    jaw: function (w, dt, k, st) {                     // the BOUNCER
      if (!cool(this, w, dt, st)) return;
      var n = w.count + (st.extraProj || 0), a = aimAt(this, 360);
      for (var i = 0; i < n; i++) this.shoot('candy', this.px, this.py, a + (i - (n - 1) / 2) * 0.35, 360 * st.projMult, 2.2, w.dmg * k, 0, w.evolved,
        { bounce: w.bounces, hr: 7 * (w.scale / 2) * (st.areaMult > 1 ? Math.sqrt(st.areaMult) : 1), sc: w.scale * 0.55 * (st.areaMult > 1 ? Math.sqrt(st.areaMult) : 1), col: w.evolved ? PC3.COL.purple : PC3.COL.pink });
      if (PC.audio) PC.audio.weaponVoice('jaw');
    },
    cutter: function (w, dt, k, st) {                  // the RETURNER
      if (!cool(this, w, dt, st)) return;
      var n = w.cutters + (st.extraProj || 0), a = aimAt(this, 300);
      for (var i = 0; i < n; i++) this.shoot('cutter', this.px, this.py, a + (i - (n - 1) / 2) * (Math.PI * 2 / Math.max(2, n)), 440 * st.projMult, 4, w.dmg * k, 99, w.evolved,
        { ret: w.out * (st.durMult || 1), sc: w.evolved ? 1.6 : 1.15, col: PC3.COL.white });
      if (PC.audio) PC.audio.weaponVoice('cutter');
    },
    zap: function (w, dt, k, st) {                     // CHAIN LIGHTNING
      // v0.99.63 (Mark: "chains, and then it chains to the next one ... a little bit slower"): the
      // bolt hops ONE snack at a time, ZAP_HOP apart, so you watch it travel down the line
      if (w.arcs) for (var q = w.arcs.length - 1; q >= 0; q--) { w.arcs[q].t -= dt; if (w.arcs[q].t <= 0) w.arcs.splice(q, 1); }
      // v1.0.6 every zap finishes its own trip: a new one used to cut off the one still jumping, so "1 more jump" and "fires faster" were lost
      w.chains = w.chains || [];
      for (var ci = w.chains.length - 1; ci >= 0; ci--) {
        var C = w.chains[ci]; C.t -= dt;
        if (C.t > 0) continue;
        var cur = C.cur;
        if (cur && cur.hp > 0) this.zapHop(w, C, cur, k);
        cur = C.j < C.n ? this.nearestTo(C.from.x, C.from.y, ZAP_JUMP, C.hit) : null;
        if (cur) { C.cur = cur; C.hit[cur.id] = 1; C.t = ZAP_HOP; } else w.chains.splice(ci, 1);
      }
      if (!cool(this, w, dt, st)) return;
      var first = this.nearest(230);
      if (!first) { w.cdT = 0.3; return; }
      w.arcs = w.arcs || [];
      // the TESLA TOASTER throws two at once, at two different snacks: they leave each other's alone as they go through the crowd
      var hitZ = {}, nz = w.twin ? 2 : 1;
      for (var zi = 0; zi < nz && first; zi++) {
        w.chains.push({ cur: first, from: { x: this.px, y: this.py, hU: null, hero: true }, hit: hitZ, n: w.jumps + 1 + (st.extraProj || 0), j: 0, t: zi * 0.05 });
        hitZ[first.id] = 1; first = this.nearestTo(this.px, this.py, 230, hitZ) || first;      // all alone (a King): it gets both
      }
      this.gfx.glow.burst(this.px / U, this.alt + 1.1, -this.py / U, 0.6, 2.2, 0.15, PC3.GLOW.star, w.evolved ? PC3.COL.purple : PC3.COL.cyan);   // the spark leaves your hand
      this.shake = Math.max(this.shake, 0.05);
    },
    grease: function (w, dt, k, st) {                  // the FIRE TRAIL
      w.segs = w.segs || [];
      var dx = this.px - (w.lx === undefined ? this.px : w.lx), dy = this.py - (w.ly === undefined ? this.py : w.ly);
      if (w.lx === undefined || dx * dx + dy * dy > 22 * 22) {
        w.lx = this.px; w.ly = this.py;
        w.segs.push({ x: this.px, y: this.py, t: w.life * (st.durMult || 1), tick: 0, seed: Math.random() * 6 });
        if (w.segs.length > 60) w.segs.shift();              // v1.0.7 24 pieces cut the trail short: "lasts longer" did nothing
      }
      var self = this, R = w.segR * st.areaMult * 1.15;
      for (var i = w.segs.length - 1; i >= 0; i--) {
        var sg = w.segs[i];
        sg.t -= dt; sg.tick -= dt;
        if (sg.t <= 0) { w.segs.splice(i, 1); continue; }
        if (sg.tick > 0) continue;
        sg.tick = 0.4;
        this.near(sg.x, sg.y, R, function (e) {
          var ex = e.x - sg.x, ey = e.y - sg.y;
          if (ex * ex + ey * ey > (R + e.r) * (R + e.r)) return;
          self.hit(e, w.dmg * k, 0, 0);
          if (w.slow || w.evolved) e.slowT = Math.max(e.slowT || 0, 0.6);
        });
      }
    },
    pineapple: function (w, dt, k, st) {               // THE SHIELD THAT BITES BACK
      if (!this.lastHurtT || this.lastHurtT === w.seen) return;
      w.seen = this.lastHurtT;
      var n = w.spikes + (st.extraProj || 0);
      for (var i = 0; i < n; i++) this.shoot('spike', this.px, this.py, i / n * Math.PI * 2 + Math.random() * 0.15, 430 * st.projMult, 0.9, w.dmg * k, 3, w.evolved,
        { sc: w.evolved ? 1.5 : 1.15, col: PC3.COL.green });
      this.gfx.glow.burst(this.px / U, 0.5, -this.py / U, 0.6, 7, 0.35, PC3.GLOW.ring, PC3.COL.green);
      this.shake = Math.max(this.shake, 0.15);
      if (w.heal && this.nearest(300)) this.heal(S.POWERS3D ? S.POWERS3D.FORTRESS_HEAL : w.heal);      // v1.0.2 FORTRESS FRUIT: "you heal when they hit"
      if (PC.audio) PC.audio.weaponVoice('pineapple');
    },
    freeze: function (w, dt, k, st) {                  // FROST SHOTS
      if (!cool(this, w, dt, st)) return;
      var n = w.bolts + (st.extraProj || 0), a = aimAt(this, 380);
      for (var i = 0; i < n; i++) this.shoot('icebolt', this.px, this.py, a + (i - (n - 1) / 2) * 0.22, 480 * st.projMult, 0.9, w.dmg * k, w.evolved ? 2 : 0, w.evolved,
        { slow: w.slowMs / 1000 * (st.durMult || 1), sc: w.evolved ? 1.6 : 1.2, col: PC3.COL.cyan });
      if (PC.audio) PC.audio.weaponVoice('freeze');
    },
    vortex: function (w, dt, k, st) {                  // THE BLACK HOLE
      var self = this, V = w.v;
      if (V) {
        V.t -= dt; V.tick -= dt; V.spin += dt * 6;
        var R = w.radius * st.areaMult * 1.15, tick = V.tick <= 0;
        if (tick) V.tick = w.grind || w.evolved ? 0.25 : 0.4;
        this.near(V.x, V.y, R, function (e) {
          var dx = V.x - e.x, dy = V.y - e.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
          if (d > R + (e.boss ? e.r * 0.6 : 0)) return;
          if (e.boss || e.mini) { if (tick) self.hit(e, w.dmg * k, 0, 0); return; }                  // v0.99.98 too heavy to pull, but it hurts
          var p = Math.min(d, w.pull * dt);
          e.x += dx / d * p; e.y += dy / d * p;
          if (tick) self.hit(e, w.dmg * k, 0, 0);
        });
        if (V.t <= 0) { w.v = null; this.gfx.glow.burst(V.x / U, 0.6, -V.y / U, 0.5, R * 2.2 / U, 0.3, PC3.GLOW.ring, PC3.COL.purple); }
        return;
      }
      if (!cool(this, w, dt, st)) return;
      var t = this.nearest(260);
      var tx = t ? t.x : this.px + Math.cos(this.face) * 150, ty = t ? t.y : this.py + Math.sin(this.face) * 150;
      w.v = { x: tx, y: ty, t: w.dur * (st.durMult || 1), tick: 0, spin: 0 };
      this.gfx.glow.burst(tx / U, 0.6, -ty / U, 0.3, 4, 0.4, PC3.GLOW.ring, PC3.COL.purple);
      if (PC.audio) PC.audio.weaponVoice('vortex');
    },
    sprinkle: function (w, dt, k, st) {                // HOMING MISSILES
      if (!cool(this, w, dt, st)) return;
      var n = w.count + (st.extraProj || 0), a = aimAt(this, 400);
      var cols = [PC3.COL.pink, PC3.COL.cyan, PC3.COL.gold, PC3.COL.green, PC3.COL.white];
      for (var i = 0; i < n; i++) this.shoot('sprinkle', this.px, this.py, a + (i - (n - 1) / 2) * 0.45, 330 * st.projMult, 2.4, w.dmg * k, 0, w.evolved,
        { home: w.seek, sc: w.evolved ? 1.6 : 1.25, col: cols[i % cols.length] });
      if (PC.audio) PC.audio.weaponVoice('sprinkle');
    },
    skillet: function (w, dt, k, st) {                 // THE SLASH
      if (w.flash > 0) w.flash -= dt;
      if (!cool(this, w, dt, st)) return;
      var self = this, a = aimAt(this, 160), R = w.reach * st.areaMult * 1.25, arcs = w.both ? [a, a + Math.PI] : [a];
      w.flash = 0.2; w.flashA = arcs;
      arcs.forEach(function (aa) {
        self.near(self.px, self.py, R, function (e) {
          var dx = e.x - self.px, dy = e.y - self.py, d = Math.sqrt(dx * dx + dy * dy) || 1;
          if (d > R + e.r) return;
          var da = Math.atan2(dy, dx) - aa;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          if (Math.abs(da) > w.halfArc) return;
          self.hit(e, w.dmg * k, dx / d * 2.2, dy / d * 2.2);
        });
      });
      if (PC.audio) PC.audio.weaponVoice('skillet');
    },
    espresso: function (w, dt, k, st) {                // THE CHARGED SNIPER SHOT
      var moving = this.moveAmt > 0.1;
      w.charge = w.charge || 0;
      if (w.instant || w.evolved) w.charge = Math.min(1, w.charge + dt / (0.95 * (w.mods ? w.mods.cd : 1) * st.cdMult));   // v0.99.80 0.45 -> 0.95 s (it carries your build now)
      else if (!moving) w.charge = Math.min(1, w.charge + dt / (w.chargeTime * st.cdMult));
      var release = (w.instant || w.evolved) ? w.charge >= 1 : (moving && w.charge > 0.25) || w.charge >= 1;
      if (!release) return;
      var t = this.nearest(520);
      if (!t && !moving) return;
      var a = t ? Math.atan2(t.y - this.py, t.x - this.px) : this.face;
      this.shoot('coffee', this.px, this.py, a, 660 * st.projMult, 1.0, (w.baseDmg + w.maxBonus * w.charge) * k, 99, w.evolved,
        { sc: 1 + w.charge * 1.2, splash: w.splash || w.evolved ? 46 : 0, col: PC3.COL.gold });
      this.gfx.glow.burst(this.px / U + Math.cos(a) * 0.6, 0.95, -this.py / U - Math.sin(a) * 0.6, 0.5, 1.6 + w.charge * 1.5, 0.2, PC3.GLOW.dot, PC3.COL.gold);
      this.shake = Math.max(this.shake, 0.08 + w.charge * 0.12);
      w.charge = 0;
      if (PC.audio) PC.audio.weaponVoice('espresso');
    },
    microwave: function (w, dt, k, st) {               // v0.99.58 THE MICROWAVE BLAST: heat waves, heat builds, snacks POP
      w.cdT -= dt;
      if (w.cdT > 0) return;
      w.cdT = Math.max(CDF, w.cd * st.cdMult);
      var self = this, R = w.range * st.areaMult, tg = this.nearest(R + 80), dir = tg ? Math.atan2(tg.y - this.py, tg.x - this.px) : this.face;
      var ha = w.full ? Math.PI : w.halfArc, px = this.px, py = this.py;
      (w.waves = w.waves || []).push({ b: this.t, dir: dir, ha: ha, R: R });
      this._popBudget = w.full ? 5 : w.level >= 4 ? 3 : 2;                            // a pulse can set off this many pops, no more (no runaway chains)
      this.near(px, py, R, function (e) {
        var dx = e.x - px, dy = e.y - py, d = Math.sqrt(dx * dx + dy * dy) || 1;
        if (d > R + e.r) return;
        if (!w.full) { var da = Math.atan2(dy, dx) - dir; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > ha + e.r / d) return; }
        self.hit(e, w.dmg * k, dx / d, dy / d);
        if (!e.dead) self.heatUp(e, w, k, 0);
      });
      if (PC3.SFX && PC3.SFX.play) PC3.SFX.play('hiss', { x: px, y: py, gain: 0.35, rate: 1.6 });
    },

    fridge: function (w, dt, k, st) {                  // THE BARRIER
      var self = this, i;
      w.walls = w.walls || [];
      if (w.orbit || w.evolved) {                       // v1.0.2 BUNKER FRIDGE: always 4, evenly round you
        while (w.walls.length < 4) w.walls.push({ x: this.px, y: this.py, ang: 0, t: 9, tick: 0, pop: 0.25, oa: 0 });
        w.oa = (w.oa || 0) + dt * 1.6; for (i = 0; i < 4; i++) { w.walls[i].t = 9; w.walls[i].oa = w.oa + i * Math.PI / 2 - dt * 1.6; }
      } else if (cool(this, w, dt, st)) {
        var t = this.nearest(260), a = t ? Math.atan2(t.y - this.py, t.x - this.px) : this.face;
        if (w.walls.length >= 3) w.walls.shift();
        w.walls.push({ x: this.px + Math.cos(a) * 60, y: this.py + Math.sin(a) * 60, ang: a, t: w.life * (st.durMult || 1), tick: 0, pop: 0.25, oa: a });
        this.gfx.glow.burst(this.px / U + Math.cos(a) * 1.9, 0.3, -this.py / U - Math.sin(a) * 1.9, 0.5, 4, 0.35, PC3.GLOW.ring, PC3.COL.cyan);
        if (PC.audio) PC.audio.weaponVoice('fridge');
      }
      var half = w.length * st.areaMult * 0.5;
      for (i = w.walls.length - 1; i >= 0; i--) {
        var wl = w.walls[i];
        wl.t -= dt; wl.tick -= dt; if (wl.pop > 0) wl.pop -= dt;
        if (w.orbit || w.evolved) { wl.oa += dt * 1.6; wl.x = this.px + Math.cos(wl.oa) * 70; wl.y = this.py + Math.sin(wl.oa) * 70; wl.ang = wl.oa; }
        if (wl.t <= 0) { w.walls.splice(i, 1); continue; }
        var ca = Math.cos(wl.ang), sa = Math.sin(wl.ang), tick = wl.tick <= 0;
        if (tick) wl.tick = 0.5 * (w.evolved ? (w.mods ? w.mods.cd : 1) * st.cdMult : 1);      // v1.0.7 the BUNKER's walls never wait: "faster" is how often they hit
        this.near(wl.x, wl.y, half + 30, function (e) {
          var rx = e.x - wl.x, ry = e.y - wl.y, along = -rx * sa + ry * ca, across = rx * ca + ry * sa;
          if (Math.abs(along) > half + e.r || Math.abs(across) > 14 + e.r) return;
          // shove it back to the far side, and chill it
          var sg = across >= 0 ? 1 : -1;
          e.x += ca * sg * 120 * dt; e.y += sa * sg * 120 * dt;      // v1.0.7 a push per second, not per frame
          if (tick) { self.hit(e, w.dmg * k, ca * sg * w.kb, sa * sg * w.kb); e.slowT = Math.max(e.slowT || 0, 0.5); }
        });
      }
    },
    drone: function (w, dt, k, st) {                   // THE COMPANION
      var n = Math.min(6, w.count + (st.extraProj || 0)), i;
      w.d = w.d || [];
      while (w.d.length < n) w.d.push({ fireT: 0.3 + w.d.length * 0.3, x: this.px, y: this.py });
      w.spin = (w.spin || 0) + dt * 1.8;
      for (i = 0; i < n; i++) {
        var dr = w.d[i], a = w.spin + i * Math.PI * 2 / n, tx = this.px + Math.cos(a) * 46, ty = this.py + Math.sin(a) * 46;
        dr.x += (tx - dr.x) * Math.min(1, dt * 8); dr.y += (ty - dr.y) * Math.min(1, dt * 8);
        dr.fireT -= dt;
        if (dr.fireT > 0) continue;
        var t = this.nearestTo(dr.x, dr.y, w.range);
        if (!t) { dr.fireT = 0.2; continue; }
        dr.fireT = w.fireCd * st.cdMult;
        var fa = Math.atan2(t.y - dr.y, t.x - dr.x);
        var sh = this.shoot('pellet', dr.x, dr.y, fa, 520 * st.projMult, w.range / 520 + 0.1, w.dmg * k, 0, w.evolved, { col: PC3.COL.gold });
        sh.alt = 1.9;
        this.gfx.glow.burst(dr.x / U, 1.9, -dr.y / U, 0.3, 0.9, 0.1, PC3.GLOW.dot, PC3.COL.gold);
        if (PC.audio) PC.audio.weaponVoice('drone');
      }
    },
  };

  PC3.ARSENAL3D = ARSENAL;                              // v0.99.80 powers3d.js adds six more

  // ---- THE CREW'S KITS (v0.93.0) ------------------------------------------
  // a per-weapon, per-snack hit cooldown (keyed by snack id, in run seconds)
  function ready(self, w, e, cd) {
    if ((w.hitCd[e.id] || 0) > self.t) return false;
    w.hitCd[e.id] = self.t + cd;
    return true;
  }
  // VICTORIA: drops pellet turrets that shoot the nearest snack
  PC3.Run.prototype.sentry = function (w, dt, dmgK) {
    var st = this.stats, self = this, i;
    w.turrets = w.turrets || [];
    w.cdT -= dt;
    if (w.cdT <= 0) {
      var max = (w.maxTurrets || 2) + (st.extraProj || 0);
      w.cdT = Math.max(CDF, Math.min(w.cd * st.cdMult, w.life * (st.durMult || 1) / max));      // v1.0.7 quick enough to keep them all standing ("1 more turret" did nothing)
      if (w.turrets.length >= max) w.turrets.shift();
      w.turrets.push({ x: this.px, y: this.py, t: w.life * (st.durMult || 1), fireT: 0.25, yaw: this.face, pop: 0.3 });
      this.gfx.glow.burst(this.px / U, 0.2, -this.py / U, 0.4, 3, 0.4, PC3.GLOW.ring, PC3.COL.cyan);
      if (PC.audio && PC.audio.ui) PC.audio.ui();
    }
    for (i = w.turrets.length - 1; i >= 0; i--) {
      var tu = w.turrets[i];
      tu.t -= dt; if (tu.pop > 0) tu.pop -= dt;
      if (tu.t <= 0) { w.turrets.splice(i, 1); continue; }
      tu.fireT -= dt;
      if (tu.fireT > 0) continue;
      var best = null, bd = w.range * w.range * st.areaMult;
      this.near(tu.x, tu.y, w.range, function (e) {
        var dx = e.x - tu.x, dy = e.y - tu.y, d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = e; }
      });
      if (!best) { tu.fireT = 0.2; continue; }
      tu.fireT = w.fireCd * st.cdMult;                       // v1.0.7 "fires faster" works on turrets too
      var a = Math.atan2(best.y - tu.y, best.x - tu.x);
      tu.yaw = a;
      this.shoot('pellet', tu.x + Math.cos(a) * 12, tu.y + Math.sin(a) * 12, a, 460 * st.projMult, w.range / 460 + 0.1, w.dmg * dmgK, w.evolved ? 1 : 0, w.evolved);
      this.gfx.glow.burst((tu.x + Math.cos(a) * 14) / U, 0.6, -(tu.y + Math.sin(a) * 14) / U, 0.3, 0.9, 0.1, PC3.GLOW.dot, PC3.COL.cyan);
      if (PC.audio) PC.audio.weaponVoice('sentry');
    }
    if (this.t - (w._gc || 0) > 5) { w._gc = this.t; w.hitCd = {}; }
  };
  // JOSH: a rope loop swinging around him (wide at LV1, a full ring at max)
  PC3.Run.prototype.lasso = function (w, dt, dmgK) {
    var self = this, st = this.stats;
    w.spin = Math.min(1, (w.spin === undefined ? 0.25 : w.spin) + dt / 1.4);
    w.ang = (w.ang || 0) + dt * (9 - 4 * w.spin);
    var am = st.areaMult * 1.15;
    var r = (w.rMin + (w.rMax - w.rMin) * (0.5 + 0.5 * Math.sin(this.t * 5.2))) * am;
    var k = w.evolved ? 1 : Math.min(1, (w.level - 1) / 4);
    var loopR = (16 + (r - 16) * k) * (0.35 + 0.65 * w.spin), orbit = (r - loopR) * (1 - k);
    var cx = this.px + Math.cos(w.ang) * orbit, cy = this.py + Math.sin(w.ang) * orbit;
    w.loop = { x: cx, y: cy, r: loopR };
    var dmg = w.dmg * dmgK;
    this.near(cx, cy, loopR + 20, function (e) {
      var dx = e.x - cx, dy = e.y - cy, d = Math.sqrt(dx * dx + dy * dy);
      if (Math.abs(d - loopR) > e.r + 9) return;
      if (!ready(self, w, e, w.tickCd * self.stats.cdMult)) return;
      var fx = e.x - self.px, fy = e.y - self.py, fl = Math.sqrt(fx * fx + fy * fy) || 1;
      self.hit(e, dmg, fx / fl, fy / fl);
      if (w.stun || w.evolved) e.slowT = Math.max(e.slowT || 0, 0.5);
    });
    if (PC.audio && Math.random() < dt * 2) PC.audio.weaponVoice('lasso');
    if (this.t - (w._gc || 0) > 5) { w._gc = this.t; w.hitCd = {}; }
  };
  // KEVIN: marks the densest crowd, then a rescue jet strafes it with blasts
  // v0.99.97 QUICK START (tuning POWERS3D.QUICK): 1 = nothing left of it
  PC3.Run.prototype.quickStart = function (w, k) {
    var Q = S.POWERS3D && S.POWERS3D.QUICK, D = Q && Q[w.key]; if (!D || PC3.HERO_KIT[this.heroId] !== w.key || w.evolved) return 1;
    return 1 + (D[k] - 1) * Math.max(0, 1 - ((this.runT || 0) + this.t) / Q.SEC);
  };
  PC3.Run.prototype.strike = function (w, dt, dmgK) {
    var st = this.stats, self = this;
    if (!w.pend) {
      w.cdT -= dt;
      if (w.cdT > 0) return;
      // densest cluster: sample snacks, count neighbours within 60 px
      var best = null, bn = 0, list = this.enemies;
      for (var s = 0; s < Math.min(24, list.length); s++) {
        var e = list[(Math.random() * list.length) | 0], n = 0;
        if (!e || e.dead) continue;
        var dx0 = e.x - this.px, dy0 = e.y - this.py;
        if (dx0 * dx0 + dy0 * dy0 > 420 * 420) continue;
        this.near(e.x, e.y, 60, function (o) { var dx = o.x - e.x, dy = o.y - e.y; if (dx * dx + dy * dy < 3600) n++; });
        n += 2.5 * (1 - Math.sqrt(dx0 * dx0 + dy0 * dy0) / 420);      // v0.99.97 the ones near you first: their XP falls where you can reach it
        if (n > bn) { bn = n; best = e; }
      }
      // v0.99.98 a BOSS is not in the snacks' list: the jets never went for him (KEVIN's own weapon did nothing to a King)
      var BS = this.boss; if (BS && !BS.dead && !BS.under && !(BS.alt > 2.5) && Math.pow(BS.x - this.px, 2) + Math.pow(BS.y - this.py, 2) < 420 * 420 && bn < 7) best = BS;
      if (!best) { w.cdT = 0.4; return; }
      w.cdT = Math.max(CDF, w.cd * st.cdMult * this.quickStart(w, 'cd'));
      var total = w.count + (st.extraProj || 0), ang = Math.random() * Math.PI;
      w.pend = { x: best.x, y: best.y, ang: ang, at: 0.8, fired: 0, next: 0, total: total, marks: [] };
      for (var m = 0; m < total; m++) {
        var idx = m - (total - 1) / 2, mx = best.x + Math.cos(ang) * idx * 40, my = best.y + Math.sin(ang) * idx * 40;
        var dm = this.gfx.decal('target'); this.gfx.placeDecal(dm, mx, my, w.radius * st.areaMult, 0.85);   // v0.99.50: its own red-white-blue target
        w.pend.marks.push(dm);
      }
      if (PC.audio && PC.audio.telegraph) PC.audio.telegraph();
      return;
    }
    var p = w.pend;
    p.at -= dt;
    p.jet = (p.jet || 0) + dt;
    if (p.at > 0) return;
    p.next -= dt;
    if (p.next > 0) return;
    p.next = 0.08;
    var idx2 = p.fired - (p.total - 1) / 2, bx = p.x + Math.cos(p.ang) * idx2 * 40, by = p.y + Math.sin(p.ang) * idx2 * 40;
    var R = w.radius * st.areaMult, dmg = w.dmg * dmgK;
    this.near(bx, by, R, function (e) {
      var dx = e.x - bx, dy = e.y - by, d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (d > R + e.r) return;
      self.hit(e, e.boss ? Math.min(dmg, 200) : dmg, dx / d, dy / d);
    });
    this.smashPots(bx, by, R);
    var gl = this.gfx.glow;
    gl.burst(bx / U, 0.6, -by / U, 0.6, R / U * 2.6, 0.35, PC3.GLOW.dot, PC3.COL.gold);
    gl.burst(bx / U, 0.15, -by / U, 0.4, R / U * 2.4, 0.4, PC3.GLOW.ring, PC3.COL.red);
    gl.burst(bx / U, 2, -by / U, 0.5, 1.4, 0.3, PC3.GLOW.pillar, PC3.COL.gold, 4);
    this.crumbs(bx, by, 0.4, 'pot', 4);
    this.shake = Math.max(this.shake, 0.12);
    if (PC.audio && PC.audio.boom) PC.audio.boom();
    if (p.marks[p.fired]) this.gfx.freeDecal(p.marks[p.fired]);
    p.fired++;
    if (p.fired >= p.total) { w.pend = null; this.rally(); }      // v0.99.58 KEVIN's RALLY
  };
  // CARLOS: charge (0.9 s, motes gather), then a thick comet beam (0.55 s)
  PC3.Run.prototype.beam = function (w, dt, dmgK) {
    var self = this, st = this.stats;
    w.st = w.st || 'idle';
    if (w.st === 'idle') {
      w.cdT -= dt;
      if (w.cdT > 0) return;
      var tg = this.nearest(w.range);
      if (!tg) { w.cdT = 0.3; return; }
      w.dir = Math.atan2(tg.y - this.py, tg.x - this.px); w.tg = tg;
      w.st = 'charge'; w.chT = w.charge || 0.9;
      if (PC.audio) PC.audio.weaponVoice('beam');
      return;
    }
    if (w.st === 'charge') {
      w.chT -= dt;
      // v0.99.50: the beam keeps tracking its target while it charges (it used to fire
      // where the snack WAS 0.9 s ago, which read as a random direction)
      if (!w.tg || w.tg.dead) w.tg = this.nearest(w.range);
      if (w.tg) { var want = Math.atan2(w.tg.y - this.py, w.tg.x - this.px), dd = Math.atan2(Math.sin(want - w.dir), Math.cos(want - w.dir)); w.dir += dd * Math.min(1, dt * 14); }
      if (w.chT <= 0) { w.st = 'fire'; w.fT = 0.55; this.shake = Math.max(this.shake, 0.15); if (PC.audio && PC.audio.boom) PC.audio.boom(); }
      return;
    }
    w.fT -= dt;
    var n = w.beams + (st.extraProj || 0), w2 = w.width * st.areaMult * 0.5, dmg = w.dmg * dmgK;
    w.dirs = [];
    for (var b = 0; b < n; b++) {
      var a = w.dir + (b - (n - 1) / 2) * 0.3, ca = Math.cos(a), sa = Math.sin(a), px = this.px, py = this.py;
      w.dirs.push(a);
      this.near(px + ca * w.range * 0.5, py + sa * w.range * 0.5, w.range * 0.55, function (e) {
        var rx = e.x - px, ry = e.y - py, along = rx * ca + ry * sa;
        if (along < -6 || along > w.range) return;
        if (Math.abs(-rx * sa + ry * ca) > w2 + e.r) return;
        if (!ready(self, w, e, 0.22)) return;
        self.hit(e, dmg, ca, sa);
      });
    }
    if (w.fT <= 0) { w.st = 'idle'; w.cdT = Math.max(CDF, w.cd * st.cdMult * this.quickStart(w, 'cd')); w.dirs = null; }
    if (this.t - (w._gc || 0) > 5) { w._gc = this.t; w.hitCd = {}; }
  };
  // NAYAH: lobbed seeds bloom into thorn patches that sting and slow
  PC3.Run.prototype.seeds = function (w, dt, dmgK) {
    var self = this, st = this.stats, i;
    w.patches = w.patches || []; w.flying = w.flying || [];
    w.cdT -= dt;
    if (w.cdT <= 0) {
      w.cdT = Math.max(CDF, w.cd * st.cdMult);
      var n = 1 + (st.extraProj || 0);
      for (var s = 0; s < n; s++) {
        var tg = this.randomTarget(300), tx, ty;
        if (tg) { tx = tg.x; ty = tg.y; } else { tx = this.px + Math.cos(this.face) * rnd(90, 180); ty = this.py + Math.sin(this.face) * rnd(90, 180); }
        w.flying.push({ x0: this.px, y0: this.py, x1: tx + rnd(-20, 20) * s, y1: ty + rnd(-20, 20) * s, t: 0, T: 0.5 });
      }
      if (PC.audio) PC.audio.weaponVoice('seeds');
    }
    for (i = w.flying.length - 1; i >= 0; i--) {
      var f = w.flying[i];
      f.t += dt;
      var k = Math.min(1, f.t / f.T);
      f.X = (f.x0 + (f.x1 - f.x0) * k) / U; f.Z = -(f.y0 + (f.y1 - f.y0) * k) / U; f.Y = 0.8 + Math.sin(k * Math.PI) * 2.2;
      if (k < 1) continue;
      w.flying.splice(i, 1);
      if (w.patches.length >= w.maxPatches) w.patches.shift();
      w.patches.push({ x: f.x1, y: f.y1, t: w.life * (st.durMult || 1), tick: 0, grow: 0 });
      this.gfx.glow.burst(f.x1 / U, 0.2, -f.y1 / U, 0.4, w.radius * st.areaMult * 2.4 / U, 0.4, PC3.GLOW.ring, PC3.COL.green);
    }
    var r = w.radius * st.areaMult * 1.15, dmg = w.dmg * dmgK;
    for (i = w.patches.length - 1; i >= 0; i--) {
      var pt = w.patches[i];
      pt.t -= dt; pt.grow = Math.min(1, pt.grow + dt * 4);
      if (pt.t <= 0) { w.patches.splice(i, 1); continue; }
      pt.tick -= dt;
      if (pt.tick > 0) continue;
      pt.tick = 0.5;
      this.near(pt.x, pt.y, r, function (e) {
        var dx = e.x - pt.x, dy = e.y - pt.y;
        if (dx * dx + dy * dy > (r + e.r) * (r + e.r)) return;
        var d = Math.sqrt(dx * dx + dy * dy) || 1;
        self.hit(e, dmg, dx / d * 0.3, dy / d * 0.3);
        e.slowT = Math.max(e.slowT || 0, 0.7);           // the thorns root
      });
    }
  };
  PC3.Run.prototype.updateLobs = function (dt) {
    this._fw = 'ketchup'; this.stepLobs(dt); this._fw = '';                  // v0.99.82 its splats and puddles are spicy
  };
  PC3.Run.prototype.stepLobs = function (dt) {
    var self = this;
    for (var i = this.lobs.length - 1; i >= 0; i--) {
      var L = this.lobs[i];
      L.t += dt;
      var k = Math.min(1, L.t / L.T), x = L.x0 + (L.x1 - L.x0) * k, y = L.y0 + (L.y1 - L.y0) * k;
      L.X = x / U; L.Y = 0.6 + Math.sin(k * Math.PI) * 3.2; L.Z = -y / U;
      if (Math.random() < 0.6) this.gfx.glow.burst(L.X, L.Y, L.Z, 0.45, 0.15, 0.3, PC3.GLOW.dot, PC3.COL.ketchup);   // drip trail
      if (k < 1) continue;
      var w = L.w, R = w.burstR * this.stats.areaMult * 1.15, dmg = w.dmg * L.dmgK;
      this.near(x, y, R, function (e) {
        var dx = e.x - x, dy = e.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        if (d > R + e.r) return;
        self.hit(e, dmg, dx / d * 0.8, dy / d * 0.8);
      });
      this.spark(x, y, 0.4, 6, 'shell');
      this.shake = Math.max(this.shake, 0.08);
      // CONDIMENT STORM: every other splat is MUSTARD
      this._mus = !this._mus;
      var pd = this.gfx.decal(w.evolved && this._mus ? 'mustard' : 'puddle');
      this.gfx.glow.burst(x / U, 0.3, -y / U, 0.5, R / U * 2.4, 0.3, PC3.GLOW.ring, PC3.COL.ketchup);
      this.gfx.placeDecal(pd, x, y, R * 1.05, 0.75);
      this.puddles.push({ d: pd, x: x, y: y, r: R, t: w.puddleLife * (this.stats.durMult || 1), dmg: w.puddleDmg * L.dmgK, tick: 0 });
      if (PC.audio && PC.audio.splat) PC.audio.splat();
      this.lobs[i] = this.lobs[this.lobs.length - 1]; this.lobs.pop();
    }
    for (var p = this.puddles.length - 1; p >= 0; p--) {
      var P = this.puddles[p];
      P.t -= dt; P.tick -= dt;
      if (P.tick <= 0) {
        P.tick = 0.5;
        this.near(P.x, P.y, P.r, function (e) {
          var dx = e.x - P.x, dy = e.y - P.y;
          if (dx * dx + dy * dy > (P.r + e.r) * (P.r + e.r)) return;
          e.slowT = Math.max(e.slowT, 0.6);
          self.hit(e, P.dmg, 0, 0);
        });
      }
      P.d.mat.alpha = Math.min(0.75, P.t * 1.5);
      if (P.t <= 0) { this.gfx.freeDecal(P.d); this.puddles[p] = this.puddles[this.puddles.length - 1]; this.puddles.pop(); }
    }
  };

  // a ring pulse decal that grows out to R over T
  PC3.Run.prototype.ring = function (x, y, R, T, kind) {
    var d = this.gfx.decal(kind || 'ring');
    this.rings.push({ d: d, x: x, y: y, R: R, t: 0, T: T });
  };
  PC3.Run.prototype.updateRings = function (dt) {
    for (var i = this.rings.length - 1; i >= 0; i--) {
      var r = this.rings[i];
      r.t += dt;
      var k = Math.min(1, r.t / r.T);
      this.gfx.placeDecal(r.d, r.follow ? this.px : r.x, r.follow ? this.py : r.y, r.R * (0.35 + 0.65 * k), 1 - k * k, 0.01);
      if (k >= 1) { this.gfx.freeDecal(r.d); this.rings[i] = this.rings[this.rings.length - 1]; this.rings.pop(); }
    }
  };
  // a bomb / revive shove
  PC3.Run.prototype.blast = function (x, y, R, dmg, shove) {
    var self = this;
    this.near(x, y, R, function (e) {
      var dx = e.x - x, dy = e.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (d > R) return;
      if (shove) { e.kx += dx / d * 600; e.ky += dy / d * 600; }
      if (dmg) self.hit(e, e.boss ? Math.min(dmg, 200) : dmg, dx / d, dy / d);
    });
    this.ring(x, y, R, 0.45, 'ring');
    this.smashPots(x, y, R);
  };

  // ---- sparks ---------------------------------------------------------
  PC3.Run.prototype.spark = function (x, y, alt, n, kind) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      this.sparks.push({ kind: kind || 'spark', X: x / U, Y: alt, Z: -y / U, vx: Math.cos(a) * 3, vy: rnd(2, 5), vz: Math.sin(a) * 3, t: 0.35 });
    }
  };
  PC3.Run.prototype.updateSparks = function (dt) {
    if (this.sparks.length > 1000) this.sparks.splice(0, this.sparks.length - 1000);      // v1.0.2 a wild fight made 1,800 crumbs: the oldest go first
    for (var i = this.sparks.length - 1; i >= 0; i--) {
      var s = this.sparks[i];
      s.t -= dt; s.vy -= 14 * dt;
      s.X += s.vx * dt; s.Y = Math.max(0.05, s.Y + s.vy * dt); s.Z += s.vz * dt;
      if (s.t <= 0) { this.sparks[i] = this.sparks[this.sparks.length - 1]; this.sparks.pop(); }
    }
    for (var c = this.corpses.length - 1; c >= 0; c--) {
      this.corpses[c].t += dt;
      if (this.corpses[c].t > (PC3.SnackSprites && PC3.SnackSprites.has(this.corpses[c].key) ? 0.35 : 0.22)) { this.corpses[c] = this.corpses[this.corpses.length - 1]; this.corpses.pop(); }
    }
  };

  // ---- pickups: gems, coins, chests, crates ---------------------------
  function gemTier(v) { return v < 5 ? 0 : v < 20 ? 1 : 2; }
  PC3.Run.prototype.dropGem = function (x, y, v) {
    if (this.gems.length >= 420) {           // merge into the oldest gem (VS rule)
      for (var i = 0; i < this.gems.length; i++) if (this.gems[i].kind === 'gem') { this.gems[i].v += v; return; }
    }
    this.gems.push({ x: x, y: y, v: v, fly: false, kind: 'gem', bob: Math.random() * 6 });
  };
  PC3.Run.prototype.dropCoin = function (x, y, v) {
    this.gems.push({ x: x, y: y, v: v, fly: false, kind: 'coin', bob: Math.random() * 6 });
  };
  PC3.Run.prototype.dropItem = function (x, y, kind) {
    if (kind === 'coin' || kind === 'penny') { this.dropCoin(x, y, kind === 'penny' ? 5 : 1); return; }
    this.gems.push({ x: x, y: y, v: 0, fly: false, kind: kind, bob: 0 });
  };
  PC3.Run.prototype.updateGems = function (dt) {
    var R = PC.PLAYER.PICKUP_R * (this.stats.pickupMult || 1) * PICK_3D, R2 = R * R;
    for (var i = this.gems.length - 1; i >= 0; i--) {
      var g = this.gems[i], dx = this.px - g.x, dy = this.py - g.y, d2 = dx * dx + dy * dy;
      var item = g.kind !== 'gem' && g.kind !== 'coin';
      if (!g.fly && (item ? d2 < 26 * 26 : d2 < R2)) g.fly = true;
      if (g.fly) {
        var d = Math.sqrt(d2) || 1, sp = Math.max(260, 900 - d);
        var gst = Math.min(d, sp * dt); g.x += dx / d * gst; g.y += dy / d * gst;      // v1.0.7 never past you (on a slow phone gems flew circles round you)
        if (d - gst < 18) { this.collect(g); this.gems[i] = this.gems[this.gems.length - 1]; this.gems.pop(); continue; }
      }
      g.bob += dt * 3;
    }
  };

  PC3.Run.prototype.collect = function (g) {
    var self = this;
    if (g.kind === 'gem') { if (PC3.sfx) PC3.sfx.gem(); else if (PC.audio) PC.audio.gem(); this.addXp(g.v); }
    else if (g.kind === 'coin') this.addGold(g.v);
    else if (g.kind === 'coinbag') this.addGold(10 + ((Math.random() * 11) | 0));
    else if (g.kind === 'medkit') { this.heal(PC.PLAYER.MEDKIT_HEAL); this.hud.toast('+' + PC.PLAYER.MEDKIT_HEAL + ' HEALTH', '#a8e04a'); }
    else if (g.kind === 'vacuum') { this.gems.forEach(function (o) { if (o.kind === 'gem') o.fly = true; }); this.hud.toast('SNACK VACUUM!', '#35d0ff'); if (PC3.SFX) PC3.SFX.play('power'); }
    else if (g.kind === 'bomb') { this.blast(this.px, this.py, 420, 9999); this.shake = 0.35; this.hud.toast('KA-BOOM!', '#ff6b6b'); if (PC3.SFX) PC3.SFX.play('impact'); }
    else if (g.kind === 'freeze') { this.freezeT = 5 * (this.stats.durMult || 1); this.hud.toast('FREEZE!', '#35d0ff'); if (PC3.SFX) PC3.SFX.play('power', { rate: 0.8, exact: true }); }
  };
  PC3.Run.prototype.dropChest = function (x, y, kind, evo) {
    this.chests.push({ x: x, y: y, kind: kind, evo: kind === 'boss' || !!evo });
    this.hud.toast(kind === 'boss' ? 'A GOLDEN CHEST!' : 'A CHEST DROPPED!', '#f2c33c');
  };
  PC3.Run.prototype.updateChests = function (dt) {
    for (var i = this.chests.length - 1; i >= 0; i--) {
      if (this.state !== 'play') break;                      // v1.0.2 one window at a time (a gem may have opened one this very frame)
      var c = this.chests[i], dx = this.px - c.x, dy = this.py - c.y;
      if (dx * dx + dy * dy < 34 * 34) { this.chestWindow(c.kind, c.evo); this.spark(c.x, c.y, 0.8, 10, 'spark'); this.chests.splice(i, 1); }
    }
    this.hud.pointers(this);
  };

  // EVOLUTION (the Snack Attack / VS rule, src/snack/chest.js): a weapon at
  // max level + its partner passive evolves when you open an evolution
  // chest (golden snacks from 5:00 stage time, and Big Frank's). One per chest.
  PC3.Run.prototype.evolvable = function () {
    if (!PC.EVOLUTIONS) return null;
    for (var i = 0; i < this.weapons.length; i++) {
      var w = this.weapons[i];
      if (w.evolved || w.level < S.WEAPON_MAX) continue;
      for (var j = 0; j < PC.EVOLUTIONS.length; j++) {
        var rec = PC.EVOLUTIONS[j];
        if (rec.base === w.key && this.passives[rec.requires]) return { rec: rec, w: w };
      }
    }
    return null;
  };
  // ---- v0.99.58 the MICROWAVE's heat: each pulse heats a snack; at full heat it POPS,
  // splashing the snacks round it (and heating them: a chain, 3 deep at most)
  PC3.Run.prototype.heatUp = function (e, w, k, depth) {
    if (e.boss) return;
    if (this.t - (e.heatAt || -9) > 3) e.heat = 0;                 // it cools off after 3 s
    e.heat = (e.heat || 0) + 1; e.heatAt = this.t; e.heatMax = w.popAt;
    if (e.heat < w.popAt || depth > 2 || !(this._popBudget > 0) || this.t - (e.popAt || -9) < 0.6) return;
    this._popBudget--; e.heat = 0; e.popAt = this.t;
    var self = this, R = w.popR * this.stats.areaMult, dmg = w.popDmg * k, x = e.x, y = e.y;
    this.gfx.glow.burst(x / U, e.hU * 0.6, -y / U, 0.8, R / U * 2.4, 0.3, PC3.GLOW.ring, [1, 0.55, 0.25]);
    this.gfx.glow.burst(x / U, e.hU * 0.6, -y / U, 0.7, 2.6, 0.25, PC3.GLOW.star, [1, 0.85, 0.4]);
    this.crumbs(x, y, e.hU * 0.6, e.key, 5);
    if (PC3.SFX && PC3.SFX.play && this.t - (this._popSfx || -9) > 0.06) { this._popSfx = this.t; PC3.SFX.play('pop', { x: x, y: y, gain: 0.8, rate: 1.25 }); }
    this.near(x, y, R, function (o) {
      if (o.dead) return;
      var dx = o.x - x, dy = o.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (d > R + o.r) return;
      self.hit(o, dmg, dx / d, dy / d);
      if (!o.dead && o !== e) self.heatUp(o, w, k, depth + 1);
    });
  };
  // ---- v0.99.58 THE HEROES' ABILITIES (PC3.HERO_ABILITY) ----
  // DANNY, SHRINK RAY: each ray hit shrinks a snack (3 times at most): smaller,
  // slower, softer; a fully shrunk snack takes +20% from everything (in hit)
  PC3.Run.prototype.shrinkSnack = function (e, evo) {
    if (this.heroId !== 'danny' || e.boss || e.mini || (e.shr || 0) >= 3) return;
    e.shr = (e.shr || 0) + 1;
    if (PC3.SFX) PC3.SFX.play('shrink', { x: e.x, y: e.y, low: true, rate: 1 + e.shr * 0.12, exact: true });   // v0.99.73 the shrink ray zips (higher each step)
    e.sc *= 0.88; e.hU *= 0.88; e.r *= 0.92; e.spd *= 0.92; e.dmg *= 0.85;
    if (e.shr === 3) this.gfx.glow.burst(e.x / U, e.hU * 0.5, -e.y / U, 0.4, 1.8, 0.3, PC3.GLOW.star, evo ? PC3.COL.purple : PC3.COL.cyan);
  };
  // KEVIN, CAPTAIN'S RALLY: every jet pass, 3 s of running + firing faster (update / updateWeapons)
  PC3.Run.prototype.rally = function () {
    if (this.heroId !== 'kevin') return;
    if (!(this.rallyT > 0)) { this.hud.toast("CAPTAIN'S RALLY!", '#35d0ff'); if (PC3.SFX) PC3.SFX.play('power'); }   // v0.99.73 a buff switches on
    this.rallyT = 3;
    this.gfx.glow.burst(this.px / U, 0.4, -this.py / U, 0.8, 3.2, 0.4, PC3.GLOW.ring, PC3.COL.cyan);
  };
  // CARLOS, ORBITING MOON: 1 moon, 2 from level 10, 3 from level 20; each knocks snacks away
  PC3.Run.prototype.moons = function (dt) {
    var n = this.heroId === 'carlos' ? 1 + (this.level >= 10 ? 1 : 0) + (this.level >= 20 ? 1 : 0) : 0;
    this.moonN = n;
    if (!n) return;
    this.moonA = (this.moonA || 0) + dt * 3.4;
    this.moonHit = this.moonHit || {};
    var self = this, R = 62 * Math.sqrt(this.stats.areaMult), dmg = (8 + this.level * 0.35) * this.stats.dmgMult;
    for (var m = 0; m < n; m++) {
      var a = this.moonA + m * Math.PI * 2 / n, mx = this.px + Math.cos(a) * R, my = this.py + Math.sin(a) * R;
      this.near(mx, my, 24, function (e) {
        var dx = e.x - mx, dy = e.y - my;
        if (dx * dx + dy * dy > (e.r + 14) * (e.r + 14)) return;
        if (self.t - (self.moonHit[e.id] || -9) < 0.5) return;
        self.moonHit[e.id] = self.t;
        var ox = e.x - self.px, oy = e.y - self.py, ol = Math.sqrt(ox * ox + oy * oy) || 1;
        self.hit(e, e.boss ? dmg * 0.5 : dmg, ox / ol * 2.2, oy / ol * 2.2);
      });
    }
    if (this.t - (this._mgc || 0) > 6) { this._mgc = this.t; this.moonHit = {}; }
  };
  // v1.0.7 an evolution as the 3D game has it: what EVO3D does not say comes from the shared recipe (TESLA TOASTER and BUNKER FRIDGE had no name: "EVOLVED! undefined")
  PC3.evoRec = function (key, rec) {
    var E3 = PC3.EVO3D[key]; if (!E3 || !rec) return rec;
    return { base: key, requires: rec.requires, name: E3.name || rec.name, desc: E3.desc || rec.desc, apply: E3.apply || rec.apply };
  };
  PC3.Run.prototype.partnerOf = function (key) {
    for (var j = 0; PC.EVOLUTIONS && j < PC.EVOLUTIONS.length; j++) if (PC.EVOLUTIONS[j].base === key) {
      var rec = PC.EVOLUTIONS[j];
      return PC3.evoRec(key, rec);   // v0.99.58 the 3D names
    }
    return null;
  };
  function lvTag(w) { return w.evolved ? ' STAR ' + (w.star || 1) : ' LV ' + w.level; }
  PC3.Run.prototype.openChest = function (kind, evo) {
    if (kind === 'item' && PC3.ITEMS) {
      // v0.99.2: treasure + challenge chests hold an ITEM (Megabonk); luck = better ones
      var id = PC3.rollItem(this), I = PC3.giveItem(this, id), RR = PC3.ITEM_RAR[I.rar], cnt = this.items[id];
      var gB = this.gold; this.addGold(Math.round(rnd(1, 4))); var g0 = this.gold - gB;
      return { got: [{ icon: PC3.itemIcon(id), title: I.name + (cnt > 1 ? ' x' + cnt : '') + ' <span style="color:' + RR.col + '">' + RR.name + '</span>', desc: I.desc, evo: I.rar === 'legendary', name: I.name, rarName: RR.name, col: RR.col }], gold: g0 };
    }
    var T = S.CHEST[kind] || S.CHEST.normal, luck = 1 + (this.stats.luck || 0), r = Math.random();
    var n = r < T.five * luck ? 5 : r < (T.five + T.three) * luck ? 3 : 1;
    var got = [], self = this, evolved = false;
    // rewards come back as cards for the chest window: { icon, title, desc, evo }
    for (var i = 0; i < n; i++) {
      var ev = (evo && !evolved) ? this.evolvable() : null;
      if (ev) {
        ev.rec = PC3.evoRec(ev.w.key, ev.rec);            // v0.99.58
        this.evolveWeapon(ev.w, ev.rec);                  // v0.99.80 it keeps what you built
        evolved = true;
        got.push({ icon: W[ev.w.key].icon, title: 'EVOLVED! ' + ev.rec.name, desc: ev.rec.desc, evo: true, name: ev.rec.name, rarName: 'EVOLVED!', col: '#f2c33c' });
        this.hud.weapons(this, true);
        if (PC.audio && PC.audio.evolve) PC.audio.evolve();
        continue;
      }
      var opts = [];
      this.weapons.forEach(function (w) { if (!self.weaponTopped(w)) opts.push({ w: w }); });
      PASSIVE_KEYS.forEach(function (k) { var P = S.passive(k); if (self.passives[k] && self.passives[k] < P.max) opts.push({ p: k }); });
      if (!opts.length) break;
      var o = opts[(Math.random() * opts.length) | 0];
      if (o.w) { var ups = this.rollUps(o.w, 1), said = this.upLines(o.w, ups).join(', '); this.rankWeapon(o.w, 1, ups); got.push({ name: (o.w.title || W[o.w.key].title) + lvTag(o.w), rarName: 'WEAPON UP!', col: '#35d0ff', icon: W[o.w.key].icon, title: (o.w.title || W[o.w.key].title) + lvTag(o.w), desc: said }); }        // v0.99.80 a chest rolls like a card
      else { var PD = PC3.PASSIVES3D && PC3.PASSIVES3D[o.p], pl = PD && S.POWERS3D ? PD.line(S.POWERS3D.PER[o.p], this) : ''; this.rankPassive(o.p); var PP = S.passive(o.p); got.push({ icon: PP.icon, title: PP.name + ' LV ' + this.passives[o.p], desc: pl || PP.desc, name: PP.name + ' LV ' + this.passives[o.p], rarName: 'POWER UP!', col: '#a8e04a' }); }
    }
    var gold = Math.round(rnd(T.gold[0], T.gold[1]));
    var gA = this.gold; this.addGold(gold);
    return { got: got, gold: this.gold - gA };
  };
  // THE CHEST WINDOW (Megabonk): the game pauses, the chest shakes until you
  // tap it, a roulette of icons flickers, then it pops open on the rewards
  PC3.Run.prototype.chestWindow = function (kind, evo) {
    var self = this, pool = [];
    this.state = 'chest';
    if (kind === 'item' && PC3.ITEMS) { for (var ik in PC3.ITEMS) pool.push(PC3.itemIcon(ik)); }
    else {
      this.weapons.forEach(function (w) { pool.push(W[w.key].icon); });
      PASSIVE_KEYS.forEach(function (k) { var P = S.passive(k); if (P) pool.push(P.icon); });
    }
    var lastRes = null;
    this.hud.chestWindow(kind, pool, function () { lastRes = self.openChest(kind, evo); return lastRes; }, function () {
      self.state = 'play';
      // v0.99.50 (playtest: "when you get an evolution, it should be very obvious"): the moment
      var evg = lastRes && lastRes.got.filter(function (g) { return g.rarName === 'EVOLVED!'; })[0];
      if (evg) self.evolveMoment(evg);
      if (self.pending > 0) self.openLevelUp();
    });
  };
  // an EVOLUTION lands in the world: slow motion, rainbow shockwaves, a beam on you, a big banner
  PC3.Run.prototype.evolveMoment = function (g) {
    var X = this.px / U, Z = -this.py / U, gl = this.gfx.glow, cols = [PC3.COL.gold, PC3.COL.purple, PC3.COL.cyan, PC3.COL.pink, PC3.COL.green];
    this.slowT = 0.9;
    this.shake = Math.max(this.shake, 0.45);
    for (var i = 0; i < 5; i++) gl.burst(X, 0.15 + i * 0.05, Z, 0.5, 9 + i * 3, 0.7 + i * 0.12, PC3.GLOW.ring, cols[i]);
    gl.burst(X, 6, Z, 2.2, 0.3, 1.2, PC3.GLOW.pillar, PC3.COL.gold, 14);
    gl.burst(X, 6, Z, 1.2, 0.2, 1.0, PC3.GLOW.pillar, PC3.COL.white, 14);
    for (var k = 0; k < 14; k++) { var a = k / 14 * 6.28; gl.burst(X + Math.cos(a) * 1.4, 1 + Math.sin(k) * 0.4, Z + Math.sin(a) * 1.4, 0.6, 2.2, 0.6, PC3.GLOW.star, cols[k % 5]); }
    this.crumbs(this.px, this.py, 1.2, 'frank', 18);
    if (PC.audio && PC.audio.evolve) PC.audio.evolve();
    this.hud.banner('EVOLVED!', g.name || '', 'gold');
  };
  PC3.Run.prototype.updateCrates = function (dt) {
    this._crateT += dt;
    if (this._crateT >= S.CRATE_EVERY && this.crates.length < 2) {
      this._crateT = 0;
      for (var tries = 0; tries < 8; tries++) {
        var a = Math.random() * Math.PI * 2, rr = rnd(260, 420);
        var x = this.px + Math.cos(a) * rr, y = this.py + Math.sin(a) * rr;
        if (!this.validSpot(x, y, 18)) continue;
        if (this.arena && Math.pow(x - this.arena.x, 2) + Math.pow(y - this.arena.y, 2) > Math.pow(this.arena.R - 30, 2)) continue;      // v1.0.2 never outside the sealed arena
        this.crates.push({ x: x, y: y, yaw: Math.random() * 6 });
        break;
      }
    }
    for (var i = this.crates.length - 1; i >= 0; i--) {
      var c = this.crates[i], dx = this.px - c.x, dy = this.py - c.y;
      if (dx * dx + dy * dy > 900 * 900) { this.crates.splice(i, 1); continue; }
      if (dx * dx + dy * dy < 30 * 30) {
        var tot = 0, k;
        S.CRATE_TABLE.forEach(function (o) { tot += o.w; });
        var rr2 = Math.random() * tot, kind = 'coin';
        for (k = 0; k < S.CRATE_TABLE.length; k++) { rr2 -= S.CRATE_TABLE[k].w; if (rr2 <= 0) { kind = S.CRATE_TABLE[k].kind; break; } }
        this.spark(c.x, c.y, 0.5, 8, 'spark');
        // v0.99.50 (playtest: "when the crates are touched, they should smash"): splinters + a pop
        this.crumbs(c.x, c.y, 0.5, 'crate', 14);
        this.gfx.glow.burst(c.x / U, 0.5, -c.y / U, 0.4, 2.2, 0.3, PC3.GLOW.ring, PC3.COL.cream);
        this.shake = Math.max(this.shake, 0.06);
        if (PC3.sfx && PC3.sfx.pot) PC3.sfx.pot(c.x, c.y);
        if (PC.audio && PC.audio.clank) PC.audio.clank();
        this.dropItem(c.x - dx * 0.8, c.y - dy * 0.8, kind);
        this.crates.splice(i, 1);
      }
    }
  };

  // ---- BIG FRANK: the 7:30 survive-it boss, jump his stomp ring ------
  PC3.Run.prototype.spawnBoss = function (supersized, king) {
    this.kingDown = false;
    var BD = this.sdef().boss;
    var lv = Math.max(S.BOSS_HP_MIN_LEVEL, this.level), hp = Math.round(BD.hp * S.BOSS_HP_PER_LEVEL * lv * (king ? P3.KING_HP || 1.6 : 1) * TIER().hp * this.stageK());
    var fsec = king ? (FA.KING_SEC || [45])[Math.min(this.stageI || 0, (FA.KING_SEC || [45]).length - 1)] : FA.MINI_SEC || 22;
    if (!supersized && FA.MINI_SEC) hp = this.sizeFoe(hp, BD.hp * (king ? P3.KING_HP || 1.6 : 1), fsec);   // v0.99.65 sized to your damage
    var a = Math.random() * Math.PI * 2, x = this.px + Math.cos(a) * (king ? 300 : 520), y = this.py + Math.sin(a) * (king ? 300 : 520);
    if (king && this.arena) { x = this.arena.x; y = this.arena.y - 160; }      // v1.0.2 the red beam comes down where he lands
    var p = PC.resolveCircle(x, y, 40);
    var sc = BD.sc * (supersized ? S.OVERTIME.SCALE : king ? P3.KING_SCALE || 1.25 : 1);
    var boss = { id: this._id++, boss: true, key: BD.key, x: p.x, y: p.y, r: supersized ? 64 : 44, hp: hp, maxHp: hp,
      spd: BD.spd, dmg: Math.round(BD.contact * TIER().dmg), sc: sc, hU: BD.h * sc, kx: 0, ky: 0, kb: 0, flash: 0, slowT: 0, ang: 0, ph: 0,
      st: 'chase', stT: 3, nextMove: 0, name: supersized ? 'SUPERSIZED ' + BD.name : BD.name, alt: 0, vy: 0, super: !!supersized };
    if (king) { boss.king = true; boss.name = 'KING ' + BD.short; boss.r = 54; boss.stT = 2; }
    if (!supersized && FA.MINI_SEC) this.fairFoe(boss, fsec, king ? FA.RATE_KING || 25 : FA.RATE_MINI || 10);
    this.boss = boss;
    if (king) {
      if (PC.audio) { if (PC.audio.roar) PC.audio.roar(); PC.audio.startMusic('boss'); }
      if (boss.key === 'frank') this.bsfx('bell', boss.x, boss.y, 0.9);
      this.arrive(boss, this.endless ? 'COURSE ' + (this.stageI + 1) : 'THE FINAL FIGHT', this.endless ? 'BEAT HIM TO KEEP LUNCH GOING!' : 'THE ARENA IS SEALED. BEAT HIM TO WIN!');
      return;
    }
    if (PC.audio) { if (PC.audio.roar) PC.audio.roar(); PC.audio.startMusic('boss'); }
    if (boss.key === 'frank') this.bsfx('bell', boss.x, boss.y, 0.9);           // v0.99.57 DING DING: the wrestler is in the ring
    this.arrive(boss, supersized ? 'OVERTIME!' : 'BOSS INCOMING', supersized ? 'IT WILL NOT STOP!' : 'RED: GET OUT. GOLD: HOP IT!');
  };
  // v1.0.2 on their own clock: HOTPLATE is no `this.boss`, so his flames burned on for the rest of the zone
  PC3.Run.prototype.stepHazards = function (dt) {
    // hazards: mustard puddles hurt while you stand in them (hop over!)
    for (var hz = this.hazards.length - 1; hz >= 0; hz--) {
      var H = this.hazards[hz];
      H.t -= dt;
      H.d.mat.alpha = Math.min(0.85, H.t * 1.2);
      var hdx = this.px - H.x, hdy = this.py - H.y;
      if (hdx * hdx + hdy * hdy < H.r * H.r && this.alt < 0.3) this.hurt(H.dmg);
      if (H.t <= 0) { this.gfx.freeDecal(H.d); this.hazards.splice(hz, 1); }
    }
  };
  PC3.Run.prototype.updateBoss = function (dt) {
    var B = this.boss;
    if (!B || B.dead) return;
    if (!(isFinite(B.x) && isFinite(B.y))) { B.x = (this.arena || { x: this.px }).x; B.y = (this.arena || { y: this.py - 200 }).y; B.st = 'chase'; B.stT = 1; B.cx = B.cy = 0; }      // v1.0.4 never lost off the map
    var dx = this.px - B.x, dy = this.py - B.y, d = Math.sqrt(dx * dx + dy * dy) || 1, sp = B.spd, mv = 1;
    B.stT -= dt;
    // v0.99.75 THE RULEBOOK: no kiting it forever, no hugging it, it grows impatient, a King has phases
    if (RB && !B.super) {
      B.age = (B.age || 0) + dt;
      if (B.phaseT > 0) B.phaseT -= dt;
      var imp = this.bossImp(B);
      sp *= 1 + imp;
      if (imp >= 0.1 && !B.impTold) { B.impTold = true; this.hud.toast(B.name + ' GROWS IMPATIENT!', '#ff9d3b'); }
      if (B.st === 'chase' && this.state === 'play') {
        B.farT = d > RB.KITE_R ? (B.farT || 0) + dt : 0;
        B.hugT = d < B.r + HERO_R + RB.HUG_R ? (B.hugT || 0) + dt : 0;
        if (B.farT > RB.KITE_SEC) { B.farT = 0; this.bossDo(B, 'leap', dx / d, dy / d); }
        else if (B.hugT > RB.HUG_SEC) { B.hugT = 0; this.bossDo(B, 'shove', dx / d, dy / d); B.shoved = true; }
      }
      if (B.king && B.st !== 'phase') {
        var ph = B.hp < B.maxHp * RB.PHASES[1] ? 3 : B.hp < B.maxHp * RB.PHASES[0] ? 2 : 1;
        if (ph > (B.phase || 1)) this.bossPhase(B, ph);
      }
      if (B.phase >= 3 && B.st !== 'phase') {                         // the FINAL PHASE: stones rain on the arena
        B.rainT = (B.rainT === undefined ? 1 : B.rainT) - dt;
        if (B.rainT <= 0) {
          B.rainT = RB.RAIN_EVERY * (B.key === 'guardian' ? 0.9 : 1);
          for (var rq = 0; rq < RB.RAIN_N; rq++) { var ra = Math.random() * Math.PI * 2, rr = rq ? rnd(70, 220) : rnd(0, 40); this.zone({ keep: true, shape: 'circle', x: this.px + Math.cos(ra) * rr, y: this.py + Math.sin(ra) * rr, r: 48, T: 1.05 + rq * 0.12, dmg: 14, kb: 380, fx: 'slam' }); }
        }
      }
    }
    if (B.super) {
      // OVERTIME: relentless, a little faster every few seconds
      var OT = S.OVERTIME;
      sp = PC.PLAYER.SPEED * this.stats.spdMult * (OT.SPEED0 + OT.RAMP * Math.floor(this.otT / OT.RAMP_EVERY)) * (this.stage.otSpeed || 1);
      var of = this.flowDir(B.x, B.y);
      B.x += (of ? of.x : dx / d) * sp * dt; B.y += (of ? of.y : dy / d) * sp * dt;
    } else if (B.st === 'chase') {
      var bf = this.flowDir(B.x, B.y), bux = bf ? bf.x : dx / d, buy = bf ? bf.y : dy / d;
      var cs = sp * (B.slowT > 0 ? 0.6 : 1) * (B.fury ? 1.25 : 1);
      B.x += bux * cs * dt; B.y += buy * cs * dt;
      if (B.stT <= 0) this.bossMove(B, dx / d, dy / d);
    } else if (B.st === 'windup') {
      // CHARGE tell: he crouches and glows, a red lane shows where he will run
      B.flash = 0.05; mv = 0;
      if (B.stT <= 0) { B.st = 'charge'; B.stT = 0.85; this.clearMarks(true); }
    } else if (B.st === 'charge') {
      var ox = B.x, oy = B.y;
      B.x += B.cx * (B.fury ? 480 : 420) * dt; B.y += B.cy * (B.fury ? 480 : 420) * dt; mv = 1.6;
      var pw = PC.resolveCircle(B.x, B.y, B.r * 0.7);
      var bonk = Math.abs(pw.x - B.x) + Math.abs(pw.y - B.y) > 2, cA = this.arena;
      if (cA) { var cax = B.x - cA.x, cay = B.y - cA.y; if (Math.sqrt(cax * cax + cay * cay) > cA.R - 26 && cax * B.cx + cay * B.cy > 0) bonk = true; }      // v1.0.7 the arena's own wall counts (he leaned on it)
      if (bonk || B.stT <= 0) {
        // into a wall = DIZZY: a damage window (stars, takes extra damage)
        if (bonk && B.bounces > 0) {
          // PINBALL CHARGE: off the wall and straight back at you
          B.bounces--; B.st = 'windup'; B.stT = 0.55; this.shake = 0.25;      // v1.0.7 with a lane to read, like the first one
          var bdx = this.px - B.x, bdy = this.py - B.y, bdl = Math.sqrt(bdx * bdx + bdy * bdy) || 1;
          B.cx = bdx / bdl; B.cy = bdy / bdl; B.x = ox; B.y = oy;
          this.zone({ shape: 'rect', x: B.x, y: B.y, ang: Math.atan2(B.cy, B.cx), len: 640, wid: B.r * 2.3, T: B.stT, noHit: true });
          this.gfx.glow.burst(B.x / U, 2, -B.y / U, 1, 5, 0.4, PC3.GLOW.ring, PC3.COL.cyan);
          if (PC.audio && PC.audio.clank) PC.audio.clank();
        } else if (bonk) {
          B.bounces = 0;
          B.st = 'dizzy'; B.stT = B.fury ? 1.4 : 2.0; this.shake = 0.35;
          this.gfx.glow.burst(B.x / U, 2, -B.y / U, 1, 5, 0.4, PC3.GLOW.ring, PC3.COL.gold);
          if (!this._dizzyTold) { this._dizzyTold = true; this.hud.toast(this.sdef().boss.short + ' IS DIZZY! HIT HIM NOW!', '#a8e04a'); }
          if (PC.audio && PC.audio.clank) PC.audio.clank();
        } else { B.st = 'chase'; B.stT = this.bossGap(B); }
      }
    } else if (B.st === 'burrow') {
      B.bt += dt; mv = 0;
      if (!B.under && !B.lock) {                                           // going down
        B.alt = -B.hU * Math.min(1, B.bt / 0.6); if (Math.random() < 0.6) this.crumbs(B.x, B.y, 0.5, 'pot', 2);
        if (B.bt >= 0.6) { B.under = true; B.bt = 0; B.alt = 0; }
      } else if (B.under && !B.lock) {                                     // the hunt
        var bsp = B.fury ? 330 : 270; if (d > 8) { B.x += dx / d * Math.min(d, bsp * dt); B.y += dy / d * Math.min(d, bsp * dt); }
        if (Math.random() < 0.5) this.crumbs(B.x, B.y, 0.3, 'pot', 1);
        if (B.bt > 0.7 && (d < 26 || B.bt > 1.9)) { B.lock = this.zone({ shape: 'circle', x: this.px, y: this.py, r: 108, T: B.fury ? 0.65 : 0.8, dmg: 28, kb: 820, fx: 'spike' }); B.lx = this.px; B.ly = this.py; B.bt = 0; B.lT = B.fury ? 0.65 : 0.8; this.bsfx('creak', B.x, B.y); }
      } else if (B.under) {                                                // LOCKED: he waits right under it, then up
        B.x += (B.lx - B.x) * Math.min(1, dt * 9); B.y += (B.ly - B.y) * Math.min(1, dt * 9);
        if (B.bt >= B.lT) { B.under = false; B.bt = 0; B.x = B.lx; B.y = B.ly; this.shake = Math.max(this.shake, 0.4); this.crumbs(B.x, B.y, 1.2, 'pot', 22); this.bsfx('slam', B.x, B.y); }
      } else {                                                             // bursting out
        var bu = Math.min(1, B.bt / 0.6); B.alt = bu < 0.35 ? -B.hU * (1 - bu / 0.35) : Math.sin((bu - 0.35) / 0.65 * Math.PI) * 1.3;
        if (bu >= 1) { B.alt = 0; B.lock = null; B.bt = 0; B.digs--; if (B.digs <= 0) { B.st = 'chase'; B.stT = this.bossGap(B); } }
      }
    } else if (B.st === 'gust') {
      mv = 0;
      if (!(B.blow > 0)) { if (B.stT <= 0) { B.blow = B.fury ? 2.3 : 1.9; B.stT = B.blow; this.bsfx('whoosh2', B.x, B.y, 0.7); } }
      else {
        B.blow = B.stT; var gd = Math.atan2(Math.sin(Math.atan2(dy, dx) - B.ga), Math.cos(Math.atan2(dy, dx) - B.ga)); B.ga += Math.max(-0.5 * dt, Math.min(0.5 * dt, gd));      // it turns after you, slowly
        if (Math.abs(gd) < 0.85 && d < 640) { var gp = PC.PLAYER.SPEED * this.stats.spdMult * 0.82 * 4; this.kvx += Math.cos(B.ga) * gp * dt; this.kvy += Math.sin(B.ga) * gp * dt; }
        if (this.arena && this.state === 'play') { var tx = this.px - this.arena.x, ty = this.py - this.arena.y; if (Math.sqrt(tx * tx + ty * ty) > this.arena.R - 5) this.hurt(9); }                     // the thorns
        if (B.stT <= 0) { B.blow = 0; B.st = 'chase'; B.stT = this.bossGap(B); }
      }
    } else if (B.st === 'ropes') {                                        // v0.99.84 lean, slingshot, bounce, again
      if (!B.rrun) {
        mv = 0; B.flash = 0.05; B.x -= B.cx * 46 * dt; B.y -= B.cy * 46 * dt;
        if (B.stT <= 0) { B.rrun = true; B.stT = 1.5; this.clearMarks(true); this.bsfx('whoosh2', B.x, B.y); }
      } else {
        var rsp = B.fury ? 660 : 580, AR = this.arena, rx0 = B.x, ry0 = B.y; B.x += B.cx * rsp * dt; B.y += B.cy * rsp * dt; mv = 1.9;
        var rw = PC.resolveCircle(B.x, B.y, B.r * 0.7), hitR = Math.abs(rw.x - B.x) + Math.abs(rw.y - B.y) > 2;
        if (AR) { var rdx = B.x - AR.x, rdy = B.y - AR.y; if (Math.sqrt(rdx * rdx + rdy * rdy) > AR.R - 26 && rdx * B.cx + rdy * B.cy > 0) hitR = true; }
        else if (B.stT < 0.75) hitR = true;                                // out in the street there are no ropes: he turns after a good run
        if (hitR || B.stT <= 0) {
          B.rrun = false; B.legs--; B.x = rx0; B.y = ry0; this.shake = Math.max(this.shake, 0.25);
          this.gfx.glow.burst(B.x / U, 1.6, -B.y / U, 1, 5, 0.35, PC3.GLOW.ring, B.legs % 2 ? PC3.COL.red : PC3.COL.cyan); this.bsfx('bell', B.x, B.y, 1.2);
          if (B.legs <= 0) { B.st = 'chase'; B.stT = this.bossGap(B); }
          else { var rpx = this.px - B.x, rpy = this.py - B.y, rpl = Math.sqrt(rpx * rpx + rpy * rpy) || 1; B.cx = rpx / rpl; B.cy = rpy / rpl; B.stT = B.fury ? 0.6 : 0.75; this.zone({ shape: 'rect', x: B.x, y: B.y, ang: Math.atan2(B.cy, B.cx), len: 900, wid: B.r * 2.2, T: B.stT, noHit: true }); }
        }
      }
    } else if (B.st === 'dizzy') {
      mv = 0; B.wob = (B.wob || 0) + dt * 9;
      if (B.stT <= 0) { B.st = 'chase'; B.stT = this.bossGap(B); }
    } else if (B.st === 'hop') {
      B.vy -= GRAV * dt; B.alt = Math.max(0, B.alt + B.vy * dt); mv = 0.3;
      if (B.hopsLeft !== undefined) { B.x += dx / d * 70 * dt; B.y += dy / d * 70 * dt; }      // the triple stomp creeps toward you
      if (B.alt <= 0 && B.vy < 0) {
        // the stomp: a shock ring rolls out - be in the air when it passes
        B.alt = 0;
        if (B.hopsLeft > 0) { B.hopsLeft--; B.vy = 7.5; } else { B.st = 'chase'; B.stT = this.bossGap(B); }
        this.addShock(B.x, B.y, B.hopsLeft !== undefined ? (B.fury ? 300 : 250) : (B.fury ? 380 : 300));
        this.shake = 0.3;
        this.gfx.glow.burst(B.x / U, 0.2, -B.y / U, 1, 8, 0.5, PC3.GLOW.ring, PC3.COL.red);
        if (PC.audio && PC.audio.bossHit) PC.audio.bossHit();
        if (B.st === 'chase') B.hopsLeft = undefined;
      }
    } else if (B.st === 'tide') {                                          // v0.99.88 he sits in the middle of his plate
      mv = 0; this.bossGlide(B, dt, 6);
      if (B.stT <= 0) { B.st = 'chase'; B.stT = B.shoved ? 0.7 : this.bossGap(B); B.shoved = false; }
    } else if (B.st === 'split') {                                         // v0.99.88 three little kings, hop by hop
      mv = 0; B.spT += dt; var hd = B.hopN ? B.hopD : 0.5, hu = Math.min(1, B.spT / hd), bq;
      for (bq = 0; bq < B.blobs.length; bq++) { var bb = B.blobs[bq]; bb.x = bb.fx + (bb.tx - bb.fx) * hu; bb.y = bb.fy + (bb.ty - bb.fy) * hu; bb.alt = Math.sin(hu * Math.PI) * (B.hopN ? 2.6 : 1.6); }
      B.x += ((B.blobs[0].x + B.blobs[1].x + B.blobs[2].x) / 3 - B.x) * Math.min(1, dt * 8); B.y += ((B.blobs[0].y + B.blobs[1].y + B.blobs[2].y) / 3 - B.y) * Math.min(1, dt * 8);
      if (hu >= 1) {
        B.hopN++; B.spT = 0; this.bsfx('splat', this.px, this.py, 0.6); this.shake = Math.max(this.shake, 0.16);
        if (B.hopN > B.hopsN) { B.under = false; B.blobs = null; B.st = 'chase'; B.stT = B.shoved ? 0.7 : this.bossGap(B); B.shoved = false; this.crumbs(B.x, B.y, 1.0, 'gloop', 14); this.bsfx('gulp', B.x, B.y); }
        else {
          var last = B.hopN === B.hopsN, ARs = this.arena, mx3 = B.x, my3 = B.y, bA = Math.atan2(this.py - my3, this.px - mx3);
          if (last && Math.hypot(this.px - mx3, this.py - my3) < 150) { mx3 = this.px - Math.cos(bA) * 170; my3 = this.py - Math.sin(bA) * 170; }      // they squish together beside you, never on you
          for (bq = 0; bq < 3; bq++) { var b4 = B.blobs[bq], sa4 = B.hopN * 1.3 + bq * 2.09, sr4 = bq ? 120 : 0; b4.fx = b4.x; b4.fy = b4.y; b4.tx = last ? mx3 : this.px + Math.cos(sa4) * sr4; b4.ty = last ? my3 : this.py + Math.sin(sa4) * sr4; if (ARs) { var ad = Math.hypot(b4.tx - ARs.x, b4.ty - ARs.y); if (ad > ARs.R - 30) { b4.tx = ARs.x + (b4.tx - ARs.x) / ad * (ARs.R - 30); b4.ty = ARs.y + (b4.ty - ARs.y) / ad * (ARs.R - 30); } } if (!last) this.zone({ shape: 'circle', x: b4.tx, y: b4.ty, r: 62, T: B.hopD, dmg: 20, kb: 380 }); }
        }
      }
    } else if (B.st === 'jets') {                                          // v0.99.87 SHAKEN SODA
      mv = 0; B.jT += dt; this.bossGlide(B, dt, 6);
      if (B.jT >= B.jC) {
        if (!B.jOn) { B.jOn = true; this.shake = Math.max(this.shake, 0.35); this.bsfx('laser', B.x, B.y, 0.8); }
        B.jA += B.jS * dt * Math.min(1, (B.jT - B.jC) / 0.5);
        var jdx = this.px - B.x, jdy = this.py - B.y, jd = Math.sqrt(jdx * jdx + jdy * jdy);
        if (this.state === 'play' && jd > B.r * 0.6 && jd < B.jR) for (var jq = 0; jq < 4; jq++) { var jda = Math.atan2(jdy, jdx) - B.jA - jq * Math.PI / 2; jda = Math.atan2(Math.sin(jda), Math.cos(jda)); if (Math.abs(jda) < 1.5 && Math.abs(Math.sin(jda)) * jd < 20) { this.punish(22, B.x, B.y, 420, { shape: 'rect', x: B.x, y: B.y, ang: B.jA + jq * Math.PI / 2 }); break; } }
        if (B.jT >= B.jC + B.jD) { B.jOn = false; B.st = 'chase'; B.stT = B.shoved ? 0.7 : this.bossGap(B); B.shoved = false; }
      }
    } else if (B.st === 'slices') {                                       // v0.99.86 he takes the middle of the table and waits for the cut
      mv = 0; this.bossGlide(B, dt, 5);
      if (B.stT <= 0) { B.st = 'chase'; B.stT = B.shoved ? 0.7 : this.bossGap(B); B.shoved = false; }
    } else if (B.st === 'spray' || B.st === 'whip' || B.st === 'pollen' || B.st === 'popper' || B.st === 'roots') {
      // v0.99.57 he stands and lets his zones land (they live in this.zones)
      mv = 0;
      if (B.stT <= 0) { B.st = 'chase'; B.stT = B.shoved ? 0.7 : this.bossGap(B); B.shoved = false; }      // v0.99.84 a shove is followed by a real move (hugging a boss used to stop him using any)
    } else if (B.st === 'elbow') {
      // FLYING ELBOW DROP: up (out of sight), riding above the hunting target, then DOWN
      mv = 0; B.elT += dt;
      var ez = B.ez, upk = Math.min(1, B.elT / 0.45), rem = B.elDur - B.elT;
      if (ez) { B.x = B.ex0 + (ez.x - B.ex0) * upk; B.y = B.ey0 + (ez.y - B.ey0) * upk; }
      B.alt = rem > 0.26 ? 10 * upk : Math.max(0, 10 * rem / 0.26);
      if (B.elT >= B.elDur) { B.alt = 0; B.ez = null; this.addShock(B.x, B.y, B.fury ? 330 : 270); B.st = 'chase'; B.stT = this.bossGap(B); }
    } else if (B.st === 'laser') {
      // LASER SWEEP: charge, then the beam turns through the fan; hop it as it passes
      mv = 0; B.lzT += dt;
      if (B.lzT >= B.lzCharge) {
        if (!B.lzOn) { B.lzOn = true; this.bsfx('laser', B.x, B.y); this.shake = Math.max(this.shake, 0.25); }
        var lk = Math.min(1, (B.lzT - B.lzCharge) / B.lzDur);
        B.lzA = B.lzA0 + (B.lzA1 - B.lzA0) * lk;
        var ldx = this.px - B.x, ldy = this.py - B.y, ld = Math.sqrt(ldx * ldx + ldy * ldy), lha = Math.atan2(ldy, ldx) - B.lzA;
        lha = Math.atan2(Math.sin(lha), Math.cos(lha));
        if (ld < 480 && Math.cos(lha) > 0 && Math.abs(Math.sin(lha)) * ld < 20 + HERO_R) {
          if (this.alt >= DODGE_ALT) { if (!B.lzDodged) { B.lzDodged = true; this.dodged(); } }
          else this.punish(30, B.x, B.y, 620, { shape: 'rect', x: B.x, y: B.y, ang: B.lzA });
        }
        if (lk >= 1) { B.st = 'chase'; B.stT = this.bossGap(B); B.lzOn = false; B.lzDodged = false; }
      } else B.lzA = B.lzA0;
    } else if (B.st === 'slurp') {
      // SLURP: everything is dragged toward his mouth; the circle around him CHOMPS when it fills
      mv = 0;
      if (this.state === 'play' && d > 8) { var pull = (B.fury ? 460 : 380) * dt; this.kvx -= dx / d * pull; this.kvy -= dy / d * pull; }   // ~95 px/s of drag: you outrun it, slowly
      if (B.stT <= 0) { B.st = 'chase'; B.stT = this.bossGap(B); }
    } else if (B.st === 'spiral') {
      // a SPIRAL of shots turning slowly: weave through the gaps (or hop them)
      mv = 0; B.fireT = (B.fireT || 0) - dt;
      if (B.fireT <= 0) {
        B.fireT = 0.11; B.spA = (B.spA || 0) + 0.3;
        var arms = B.fury ? 4 : 3;
        for (var ar = 0; ar < arms; ar++) this.bossShot(B, B.spA + ar * Math.PI * 2 / arms, B.fury ? 175 : 150, 7);
      }
      if (B.stT <= 0) { B.st = 'chase'; B.stT = this.bossGap(B); }
    } else if (B.st === 'fan') {
      // CAN CANNON: volleys of fast cans in a fan, aimed at you
      mv = 0; B.fireT = (B.fireT || 0) - dt;
      if (B.fireT <= 0 && B.vols > 0) {
        B.fireT = 0.5; B.vols--;
        var aim = B.fanAim !== undefined ? B.fanAim : Math.atan2(dy, dx), nf = B.fury ? 7 : 5;
        B.fanAim = undefined;
        for (var fi = 0; fi < nf; fi++) this.bossShot(B, aim + (fi - (nf - 1) / 2) * 0.17, 300, 9);
        if (PC3.sfx && PC3.sfx.cannon) PC3.sfx.cannon(B.x, B.y);
      }
      if (B.stT <= 0) { B.st = 'chase'; B.stT = this.bossGap(B); }
    } else if (B.st === 'flop') {
      // BELLY FLOP: a big arc onto the marked circle, then a ring of goo
      mv = 0.2; B.flT += dt;
      var fk = Math.min(1, B.flT / B.flDur);
      B.x = B.fx0 + (B.tx - B.fx0) * fk; B.y = B.fy0 + (B.ty - B.fy0) * fk; B.alt = 4 * 5.5 * fk * (1 - fk);
      if (fk >= 1) {
        B.alt = 0; this.shake = 0.5;
        this.addShock(B.tx, B.ty, B.fury ? 400 : 330);                       // (the circle's own zone dealt the flop)
        if (!B.leap) for (var gp = 0; gp < 6; gp++) {
          var ga = gp / 6 * Math.PI * 2 + Math.random() * 0.5, gdm = this.gfx.decal('mustard'), gx = B.tx + Math.cos(ga) * 130, gy = B.ty + Math.sin(ga) * 130;
          gdm.mat.emissiveColor.set(0.55, 1, 0.45); this.gfx.placeDecal(gdm, gx, gy, 50, 0.85);
          this.hazards.push({ d: gdm, x: gx, y: gy, r: 42, t: 5, dmg: 6 });
        }
        this.gfx.glow.burst(B.tx / U, 0.2, -B.ty / U, 1, 10, 0.6, PC3.GLOW.ring, PC3.COL.green);
        if (B.leap) this.bsfx('slam', B.tx, B.ty); else if (PC.audio && PC.audio.splat) PC.audio.splat();
        if (PC.audio && PC.audio.bossHit) PC.audio.bossHit();
        B.leap = false; B.st = 'chase'; B.stT = this.bossGap(B);
      }
    } else if (B.st === 'phase') {
      // v0.99.75 A KING CHANGES: it roars and shakes in place, untouchable, then comes back harder
      mv = 0; B.flash = 0.04;
      if (B.stT <= 0) { B.st = 'chase'; B.stT = 1.0; }
    } else if (B.st === 'summon') {
      mv = 0;
      if (B.stT <= 0) {
        for (var si = 0; si < (B.fury ? 6 : 4); si++) {
          var sa = si / (B.fury ? 6 : 4) * Math.PI * 2;
          this.addEnemy(this.makeDef(2, false), B.x + Math.cos(sa) * 90, B.y + Math.sin(sa) * 90);
        }
        this.hud.toast(this.sdef().helpers, '#ff9ecb');
        B.st = 'chase'; B.stT = this.bossGap(B);
      }
    }
    // PHASE 2 at half health: FURIOUS (faster, shorter gaps, red)
    if (!B.super && !B.fury && !(B.king && RB) && B.hp < B.maxHp * 0.5) {
      B.fury = true; this.shake = 0.4;
      this.hud.toast(B.name + ' IS FURIOUS!', '#ff6b6b');
      this.gfx.glow.burst(B.x / U, 2.5, -B.y / U, 1, 9, 0.6, PC3.GLOW.ring, PC3.COL.red);
      if (PC.audio && PC.audio.roar) PC.audio.roar();
    }
    if (B.slowT > 0) B.slowT -= dt;
    if (B.flash > 0) B.flash -= dt;
    B.ph += dt * 6 * mv;
    B.mv = mv;
    var p = PC.resolveCircle(B.x, B.y, B.r * 0.7);
    B.x = p.x; B.y = p.y;
    if (B.st === 'laser') B.ang = B.lzA;
    else if (B.st !== 'charge' && B.st !== 'ropes') B.ang = Math.atan2(dy, dx);
    else B.ang = Math.atan2(B.cy, B.cx);
    // contact (v0.99.91: where you are NOW. `d` is from before he moved, so a boss sliding to the middle nudged you aside and hurt you anyway)
    var dc = Math.sqrt((this.px - B.x) * (this.px - B.x) + (this.py - B.y) * (this.py - B.y));
    if (dc < B.r + HERO_R && this.alt < DODGE_ALT * 1.6 && B.alt < 1.2 && B.alt > -0.4 && !B.under && B.st !== 'phase') {      // v1.0.7 nor while he changes (beaten into it high in the air he fell on you)
     
      if (B.super && this.iframes <= 0 && this.state === 'play') {
        if (this.revives > 0) this.down(); else { this.hp = 0; this.end(false); }
      } else if (B.st === 'charge' || (B.st === 'ropes' && B.rrun)) this.punish(28, B.x, B.y, 760);          // v0.99.57 a charge THROWS you
      else this.hurt(RB ? Math.min(B.dmg, Math.max(1, Math.round(this.maxHp * RB.HIT_CAP))) : B.dmg);
    }
    // v0.99.57 the furious GLOOP KING leaves a trail of slime behind him
    if (B.key === 'gloop' && B.fury && B.st === 'chase') {
      B.trailT = (B.trailT || 0) - dt;
      if (B.trailT <= 0) { B.trailT = 1.1; var tdm = this.gfx.decal('mustard'); tdm.mat.emissiveColor.set(0.55, 1, 0.45); this.gfx.placeDecal(tdm, B.x, B.y, 46, 0.8); this.hazards.push({ d: tdm, x: B.x, y: B.y, r: 40, t: 4, dmg: 5, kind: 'goo' }); }
    }
    // the shock rings (v0.99.36: several at once for the TRIPLE STOMP)
    for (var si2 = this.shocks.length - 1; si2 >= 0; si2--) {
      var sk = this.shocks[si2];
      sk.r += 330 * dt;
      this.gfx.placeDecal(sk.d, sk.x, sk.y, sk.r, Math.max(0, 1 - sk.r / sk.R) * 0.9 + 0.1);
      var pd = Math.sqrt((this.px - sk.x) * (this.px - sk.x) + (this.py - sk.y) * (this.py - sk.y));
      if (!sk.hit && Math.abs(pd - sk.r) < 20 && this.alt < DODGE_ALT) { sk.hit = true; this.punish(18, sk.x, sk.y, 460); }
      if (sk.r >= sk.R) { this.gfx.freeDecal(sk.d); this.shocks.splice(si2, 1); }
    }
    // v0.99.75 the GUARDIAN's rolling boulders (their lanes of zones deal the hits; this is the stone you see)
    if (B.boulders) for (var bo = B.boulders.length - 1; bo >= 0; bo--) { var BB = B.boulders[bo]; BB.t += dt; if (BB.t > BB.T) B.boulders.splice(bo, 1); }
    this.hud.boss(B.name, B.hp / B.maxHp, B.hp, B.maxHp);
  };
  // Big Frank's move rotation: hop-stomp, charge, mustard spray, summon
  PC3.Run.prototype.bossGap = function (B) { return rnd(3.5, 5) * (B.fury ? 0.7 : 1) * (1 - this.bossImp(B)); };
  // v0.99.75 IMPATIENCE: 0 for the first IMPATIENT_AFTER s of a fight, then +RATE a second, up to MAX
  PC3.Run.prototype.bossImp = function (B) { return RB && !B.super ? Math.min(RB.IMPATIENT_MAX, Math.max(0, ((B.age || 0) - RB.IMPATIENT_AFTER) * RB.IMPATIENT_RATE)) : 0; };
  // v0.99.75 A KING CHANGES (66% and 33%): a staged moment, untouchable, then harder (FURIOUS; the final
  // phase rains stones on the arena)
  PC3.Run.prototype.bossPhase = function (B, ph) {
    var X = B.x / U, Z = -B.y / U, gl = this.gfx.glow;
    this.clearMarks(); B.boulders = null; B.blobs = null; B.ez = null; B.alt = 0; B.leap = false; B.under = false; B.lock = null; B.blow = 0; B.jOn = false; B.rrun = false;
    B.phase = ph; B.st = 'phase'; B.stT = RB.PHASE_SEC; B.phaseT = RB.PHASE_SEC; B.fury = true; B.farT = B.hugT = 0;
    this.slowT = Math.max(this.slowT || 0, 0.6); this.shake = Math.max(this.shake, 0.6);
    this.addShock(B.x, B.y, 360);                                            // the change rolls a ring out: hop it
    for (var r = 0; r < 3; r++) gl.burst(X, 0.2 + r * 0.05, Z, 0.9, 9 + r * 4, 0.7 + r * 0.15, PC3.GLOW.ring, r === 1 ? PC3.COL.gold : PC3.COL.red);
    gl.burst(X, 6, Z, 2.5, 0.4, 1.2, PC3.GLOW.pillar, ph >= 3 ? PC3.COL.red : PC3.COL.gold, 14);
    var GN = B.key === 'guardian';
    this.hud.banner(B.name, ph >= 3 ? (GN ? 'THE TEMPLE CRUMBLES! WATCH FOR FALLING STONES!' : 'FINAL PHASE! WATCH FOR FALLING STONES!') : (GN ? 'THE TEMPLE AWAKENS! IT GETS ANGRY!' : 'PHASE 2! IT GETS ANGRY!'), ph >= 3 ? '#ff6b6b' : '#ff9d3b');
    if (PC.audio && PC.audio.roar) PC.audio.roar();
    this.bsfx('impact', B.x, B.y, 1);
    this.later(0.5, function () { this.bsfx('crash', B.x, B.y, 1); });
  };
  // keep = the rocks and stones already falling stay (v1.0.7: every new move wiped them)
  PC3.Run.prototype.clearMarks = function (keep) {
    var self = this, stay = [];
    this.marks.forEach(function (m) { self.gfx.freeDecal(m.d); });
    this.marks = [];
    (this.zones || []).forEach(function (z) { if (keep && z.keep) { stay.push(z); return; } self.gfx.freeDecal(z.dEdge); self.gfx.freeDecal(z.dFill); });
    this.zones = stay;
  };

  // ==== v0.99.57 DANGER ZONES (Mark: "their attacks ... obvious, to punish, to
  // feel powerful, but also avoidable"). Every boss attack marks the ground
  // first: an outline that pulses and a fill that GROWS IN, flashing white the
  // instant before it lands, so you can always read WHEN. RED = get out, GOLD =
  // hop it. Then it lands hard: a big hit with knockback + hit-stop, and an
  // impact you feel even when you dodge it (dust ring, debris, shake, a boom).
  // z = { shape: circle | rect | cone, x, y (rect / cone: where it starts), r,
  //   len, wid, ang, arc, T, dmg, kb, jump, noHit, fx, follow (s of tracking
  //   you), lob {x, y} (a blob flies in), drop (a model falls in), done(z) }
  var ZRED = [1, 0.24, 0.2], ZGOLD = [1, 0.62, 0.04], ZWHITE = [1, 1, 1];
  PC3.Run.prototype.zone = function (z) {
    var G = this.gfx, arc = z.shape === 'cone' ? (z.arc || 1.2).toFixed(2) : '';
    z.t = 0; z.T = z.T || 1;
    z.dEdge = G.decal(z.shape === 'rect' ? 'lane' : z.shape === 'cone' ? 'cone:' + arc : 'zring');
    z.dFill = G.decal(z.shape === 'rect' ? 'lfill' : z.shape === 'cone' ? 'conef:' + arc : 'zfill');
    z.col = z.col || (z.jump ? ZGOLD : ZRED);
    (this.zones = this.zones || []).push(z);
    this.placeZone(z, 0);
    return z;
  };
  PC3.Run.prototype.placeZone = function (z, k) {
    var G = this.gfx, late = z.T - z.t < 0.13, c = late ? ZWHITE : z.col;
    var ea = 0.6 + 0.35 * Math.sin(z.t * (7 + k * 26)), fa = late ? 0.95 : 0.3 + 0.5 * k;
    z.dEdge.mat.emissiveColor.set(c[0], c[1], c[2]); z.dFill.mat.emissiveColor.set(c[0], c[1], c[2]);
    if (z.shape === 'rect') {
      var cx = Math.cos(z.ang), cy = Math.sin(z.ang);
      G.placeRect(z.dEdge, z.x + cx * z.len / 2, z.y + cy * z.len / 2, z.len, z.wid, z.ang, ea);
      G.placeRect(z.dFill, z.x + cx * z.len * k / 2, z.y + cy * z.len * k / 2, z.len * k, z.wid, z.ang, fa);
    } else if (z.shape === 'cone') {
      G.placeCone(z.dEdge, z.x, z.y, z.r, z.ang, ea); G.placeCone(z.dFill, z.x, z.y, z.r * Math.max(0.02, k), z.ang, fa);
    } else { G.placeDecal(z.dEdge, z.x, z.y, z.r, ea); G.placeDecal(z.dFill, z.x, z.y, z.r * Math.max(0.02, k), fa); }
    z.dFill.mesh.position.y += 0.012;                              // the fill above its outline
  };
  PC3.Run.prototype.inZone = function (z, x, y, pad) {
    var dx = x - z.x, dy = y - z.y, d;
    pad = pad || 0;
    if (z.shape === 'rect') {
      var cx = Math.cos(z.ang), cy = Math.sin(z.ang), al = dx * cx + dy * cy;
      return al >= -pad && al <= z.len + pad && Math.abs(-dx * cy + dy * cx) <= z.wid / 2 + pad;
    }
    d = Math.sqrt(dx * dx + dy * dy);
    if (z.shape === 'cone') {
      if (d > z.r + pad) return false;
      var da = Math.atan2(dy, dx) - z.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
      return Math.abs(da) <= (z.arc || 1.2) / 2 + (d > 1 ? pad / d : 0) || d < pad;
    }
    return d <= z.r + pad;
  };
  PC3.Run.prototype.stepZones = function (dt) {
    var Zs = this.zones;
    if (!Zs || !Zs.length) return;
    for (var i = Zs.length - 1; i >= 0; i--) {
      var z = Zs[i];
      z.t += dt;
      if (z.follow && z.t < z.follow) { var fk = Math.min(1, dt * 4.5); z.x += (this.px - z.x) * fk; z.y += (this.py - z.y) * fk; }   // it hunts you, then LOCKS
      if (z.t < z.T) { this.placeZone(z, Math.min(1, z.t / z.T)); continue; }
      Zs.splice(i, 1); this.gfx.freeDecal(z.dEdge); this.gfx.freeDecal(z.dFill);
      if (!z.noHit && this.state === 'play' && this.inZone(z, this.px, this.py, HERO_R * 0.5)) {
        if (z.jump && this.alt >= DODGE_ALT) this.dodged();
        else this.punish(z.dmg || 15, z.shape === 'circle' ? z.x : this.px - Math.cos(z.ang + Math.PI / 2) * (z.side || 1), z.shape === 'circle' ? z.y : this.py - Math.sin(z.ang + Math.PI / 2) * (z.side || 1), z.kb, z.shape !== 'circle' ? z : null);
      }
      if (z.fx) this.zoneFx(z);
      if (z.done) z.done.call(this, z);
    }
  };
  // a BIG HIT: it hurts (about a third of a fresh hero's health), throws you,
  // freezes the frame a beat and shakes the screen
  PC3.Run.prototype.punish = function (dmg, fx, fy, kb, z) {
    if (this.iframes > 0 || this.state !== 'play') return false;
    var hp0 = this.hp;
    // v0.99.65: every boss hit scales with the tier's damage (only HOTPLATE and the CRUSHER did before)
    var hd = Math.round(dmg * TIER().dmg * (this.boss && this.boss.fury ? 1.15 : 1));
    if (RB) hd = Math.min(hd, Math.max(1, Math.round(this.maxHp * RB.HIT_CAP)));   // v0.99.75 no single boss hit takes most of your health
    this.hurt(hd);
    if (this.hp >= hp0) return false;
    var dx = this.px - fx, dy = this.py - fy, l = Math.sqrt(dx * dx + dy * dy);
    if (z && z.shape === 'rect') {                                   // out of a lane: sideways, the near way
      var nx = -Math.sin(z.ang), ny = Math.cos(z.ang), sd = (this.px - z.x) * nx + (this.py - z.y) * ny >= 0 ? 1 : -1;
      dx = nx * sd; dy = ny * sd; l = 1;
    } else if (z && z.shape === 'cone') { dx = this.px - z.x; dy = this.py - z.y; l = Math.sqrt(dx * dx + dy * dy); }
    if (l < 1) { dx = Math.cos(Math.random() * 6.3); dy = Math.sin(Math.random() * 6.3); l = 1; }
    this.kvx += dx / l * (kb || 520); this.kvy += dy / l * (kb || 520);
    this.hitStop = Math.max(this.hitStop || 0, 0.13); this.shake = Math.max(this.shake, 0.65);
    this.gfx.glow.burst(this.px / U, 1, -this.py / U, 0.7, 4, 0.35, PC3.GLOW.star, PC3.COL.red);
    this.bsfx('impact', this.px, this.py, 1);
    return true;
  };
  PC3.Run.prototype.dodged = function () {
    this.gfx.glow.burst(this.px / U, 0.3, -this.py / U, 0.5, 2.4, 0.3, PC3.GLOW.ring, PC3.COL.gold);
    if (this.t - (this._dodgeT || -99) > 8) { this._dodgeT = this.t; this.hud.toast('NICE HOP!', '#a8e04a'); }
  };
  // a boss sound: loud, placed where it happens
  PC3.Run.prototype.bsfx = function (name, x, y, g) {
    if (!PC3.SFX || !PC3.SFX.play) return;
    var dx = (x === undefined ? this.px : x) - this.px, dy = (y === undefined ? this.py : y) - this.py, d = Math.sqrt(dx * dx + dy * dy);
    PC3.SFX.play(name, { x: x === undefined ? this.px : x, y: y === undefined ? this.py : y, gain: (g || 1) * Math.max(0.4, 1 - d / 1400) });
  };
  // what an attack looks + sounds like when it LANDS (dodged or not)
  var HZ = { mustard: [1, 1, 1], goo: [0.55, 1, 0.45], fire: [1, 0.55, 0.25], pollen: [0.85, 1, 0.35] };
  PC3.Run.prototype.zoneFx = function (z) {
    var G = this.gfx.glow, X = z.x / U, Z = -z.y / U, near = Math.sqrt((this.px - z.x) * (this.px - z.x) + (this.py - z.y) * (this.py - z.y)), now = this.t;
    var B = this.boss, bc = B ? (SPIRAL[B.key] || SPIRAL.frank)[1] : PC3.COL.gold;
    if (z.fx === 'slam') {
      this.shake = Math.max(this.shake, Math.max(0.2, 0.75 - near / 900));
      if (near < 520) this.hitStop = Math.max(this.hitStop || 0, 0.06);
      G.burst(X, 0.2, Z, 1, z.r / U * 2.6, 0.55, PC3.GLOW.ring, bc);
      G.burst(X, 0.4, Z, 0.8, z.r / U * 1.6, 0.4, PC3.GLOW.ring, PC3.COL.white);
      G.burst(X, 1.2, Z, 1.4, 4, 0.5, PC3.GLOW.star, bc);
      this.crumbs(z.x, z.y, 0.3, z.ckey || (B ? B.key : 'frank'), 14);
      this.bsfx('crash', z.x, z.y);
    } else if (HZ[z.fx]) {
      var dm = this.gfx.decal(z.fx === 'pollen' ? 'zfill' : 'mustard'), tc = HZ[z.fx];
      dm.mat.emissiveColor.set(tc[0], tc[1], tc[2]);
      var zr = z.r || (z.wid || 80) / 2, hr = z.fx === 'pollen' ? zr * 1.15 : z.fx === 'fire' ? zr * 0.75 : zr * 0.95;      // v1.0.2 a lane has no r
      this.gfx.placeDecal(dm, z.x, z.y, hr, z.fx === 'pollen' ? 0.5 : 0.85);
      this.hazards.push({ d: dm, x: z.x, y: z.y, r: hr * 0.9, t: z.fx === 'pollen' ? 3.6 : z.fx === 'goo' ? 5.5 : z.fx === 'fire' ? 1.5 : 3.5, dmg: z.fx === 'fire' ? 7 : 6, kind: z.fx });
      G.burst(X, 0.4, Z, 0.6, zr / U * 1.8, 0.35, z.fx === 'fire' ? PC3.GLOW.star : PC3.GLOW.dot, z.fx === 'fire' ? [1, 0.55, 0.2] : z.fx === 'goo' ? PC3.COL.green : z.fx === 'pollen' ? [1, 0.95, 0.4] : PC3.COL.gold);
      if (z.fx === 'fire') { G.burst(X, 1, Z, 1, 3.5, 0.45, PC3.GLOW.ring, [1, 0.5, 0.15]); this.shake = Math.max(this.shake, 0.3); }
      if (now - (this._zsfx || -9) > 0.08) { this._zsfx = now; this.bsfx(z.fx === 'fire' ? 'boom' : z.fx === 'pollen' ? 'poof' : 'splat', z.x, z.y, 0.8); }
    } else if (z.fx === 'spike') {
      (this.spikes = this.spikes || []).push({ x: z.x, y: z.y, t: 0, a: Math.random() * 6.28 });
      this.crumbs(z.x, z.y, 0.2, 'broc', 2);
      this.shake = Math.max(this.shake, 0.18);
      if (now - (this._zsfx || -9) > 0.12) { this._zsfx = now; this.bsfx('creak', z.x, z.y, 0.8); }
    } else if (z.fx === 'whip' || z.fx === 'confetti') {
      if (z.fx === 'whip') (this.sweeps = this.sweeps || []).push({ x: z.x, y: z.y, r: z.r, a0: z.ang - (z.arc || 1.2) / 2, a1: z.ang + (z.arc || 1.2) / 2, t: 0 });
      var arc = z.arc || 1.2, conf = z.fx === 'confetti', CC = [[1, 0.4, 0.6], [0.4, 0.9, 1], [1, 0.85, 0.3], [0.6, 1, 0.4], [0.8, 0.5, 1]];
      for (var q = 0; q < (conf ? 16 : 11); q++) {
        var qa = z.ang - arc / 2 + arc * (q / (conf ? 15 : 10)), qr = (conf ? 0.35 + Math.random() * 0.65 : 0.82) * z.r;
        G.burst((z.x + Math.cos(qa) * qr) / U, conf ? 1 : 0.5, -(z.y + Math.sin(qa) * qr) / U, 0.5, conf ? 2.4 : 1.8, 0.4, conf ? PC3.GLOW.star : PC3.GLOW.dot, conf ? CC[q % 5] : PC3.COL.green);
      }
      this.shake = Math.max(this.shake, 0.35);
      this.bsfx(conf ? 'boom' : 'whip', z.x, z.y);
    } else if (z.fx === 'tide') {                                         // v0.99.88 the slime comes up over the whole plate
      for (var tq = 0; tq < 26; tq++) { var ta4 = Math.random() * 6.28, td = Math.sqrt(Math.random()) * z.r; G.burst((z.x + Math.cos(ta4) * td) / U, 0.4, -(z.y + Math.sin(ta4) * td) / U, 0.8, 3.4, 0.5, tq % 3 ? PC3.GLOW.dot : PC3.GLOW.ring, tq % 2 ? [0.6, 1, 0.3] : [0.75, 0.5, 1]); }
      this.shake = Math.max(this.shake, 0.4); this.bsfx('splat', z.x, z.y); this.bsfx('gulp', z.x, z.y, 0.6);
    } else if (z.fx === 'candles') {                                      // v0.99.86 a slice of the table goes up in candle fire
      for (var cq = 0; cq < 7; cq++) { var ca = z.ang + (Math.random() - 0.5) * z.arc * 0.8, cd = (0.25 + cq * 0.11) * z.r; G.burst((z.x + Math.cos(ca) * cd) / U, 0.9, -(z.y + Math.sin(ca) * cd) / U, 0.7, 3.0, 0.45, cq % 2 ? PC3.GLOW.star : PC3.GLOW.dot, cq % 2 ? [1, 0.55, 0.2] : [1, 0.8, 0.35]); }
      this.shake = Math.max(this.shake, 0.35);
      if (now - (this._zsfx || -9) > 0.12) { this._zsfx = now; this.bsfx('boom', z.x, z.y, 0.9); }
    } else if (z.fx === 'gulp') {
      G.burst(X, 1.5, Z, 1, 5, 0.5, PC3.GLOW.ring, PC3.COL.green);
      this.shake = Math.max(this.shake, 0.4);
      this.bsfx('gulp', z.x, z.y);
    }
  };
  // v0.99.36 BOSS MOVE SETS: every boss has its own rotation of four moves
  // (they all used Big Frank's before). Every move is telegraphed: red lanes or
  // circles on the ground, a glow, a toast, a growl.
  // v0.99.57 (Mark: "make each unique boss feel different"): five moves each,
  // every one with its own telegraph, its own impact and its own sound.
  PC3.BOSS_MOVES = {
    frank: ['elbow', 'charge', 'buns', 'ropes', 'spray', 'hop', 'summon'],      // the WRESTLER: elbow drop, clothesline, mustard, suplex stomps, tag team
    broc: ['roots', 'burrow', 'whip', 'pollen', 'gust', 'spiral', 'summon'],     // NATURE: root eruption, vine whip, pollen blooms, leaf storm, seedlings
    cake: ['barrage', 'slices', 'triple', 'layers', 'popper', 'spiral', 'summon'], // THE PARTY: candle barrage, triple stomp, party popper, sprinkle storm
    vending: ['laser', 'rows', 'fan', 'jets', 'bounce', 'spiral', 'summon'],   // THE MACHINE: laser sweep, can cannon, pinball charge, soda spiral
    gloop: ['flop', 'tide', 'slurp', 'split', 'goorain', 'spiral', 'summon'],   // THE SLIME: belly flop, slurp, goo rain, goo spiral
    guardian: ['pillars', 'hop', 'idolbeam', 'boulder', 'spiral', 'summon'],   // v0.99.75 THE TEMPLE GUARDIAN: stone pillars, stomps, the idol beam, the rolling boulder
  };
  var SPIRAL = { guardian: ['STONE STORM', PC3.COL.gold, [1, 0.8, 0.4]], broc: ['LEAF STORM', PC3.COL.green, [0.55, 1, 0.3]], cake: ['SPRINKLE STORM', PC3.COL.pink, [1, 0.55, 0.85]],
    vending: ['SODA SPIRAL', PC3.COL.cyan, [0.25, 0.85, 1]], gloop: ['GOO SPIRAL', PC3.COL.purple, [0.75, 0.4, 1]], frank: ['MUSTARD SPIRAL', PC3.COL.gold, [1, 0.8, 0.25]] };
  PC3.Run.prototype.bossShot = function (B, ang, spd, dmg) {
    var sp = SPIRAL[B.key] || SPIRAL.frank;
    this.eshots = this.eshots || [];
    this.eshots.push({ x: B.x + Math.cos(ang) * B.r, y: B.y + Math.sin(ang) * B.r, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, t: 3.2,
      dmg: Math.round(dmg * TIER().dmg * (this.kingK ? this.kingK(B) : 1)), gcol: sp[1], tint: sp[2], big: true });
    if (PC3.sfx && PC3.sfx.bshot) PC3.sfx.bshot(B.x, B.y);
  };
  PC3.Run.prototype.addShock = function (x, y, R) {
    this.shocks = this.shocks || [];
    var sd = this.gfx.decal('zring'); sd.mat.emissiveColor.set(ZGOLD[0], ZGOLD[1], ZGOLD[2]);   // v0.99.57 GOLD: hop it
    this.shocks.push({ x: x, y: y, r: 20, R: R, hit: false, d: sd });
  };
  PC3.Run.prototype.clearShocks = function () {
    var gfx = this.gfx;
    (this.shocks || []).forEach(function (sk) { gfx.freeDecal(sk.d); });
    this.shocks = [];
  };
  // red circles around the player where something will land
  PC3.Run.prototype.markSpots = function (B, n, r0, r1) {
    for (var m = 0; m < n; m++) {
      var ang = Math.random() * Math.PI * 2, dist = m ? rnd(r0, r1) : rnd(0, 40);
      var px2 = this.px + Math.cos(ang) * dist, py2 = this.py + Math.sin(ang) * dist;
      var dw = this.gfx.decal('warn'); this.gfx.placeDecal(dw, px2, py2, 46, 0.8); this.marks.push({ d: dw, x: px2, y: py2 });
    }
  };
  // v0.99.89 a boss sliding to the middle of his arena (CUT THE CAKE, SHAKEN SODA, SLIME TIDE) nudges you aside: he used to
  // run right through you, a hit nobody could see coming
  PC3.Run.prototype.bossGlide = function (B, dt, k) {
    B.x += (B.sx - B.x) * Math.min(1, dt * k); B.y += (B.sy - B.y) * Math.min(1, dt * k);
    var dx = this.px - B.x, dy = this.py - B.y, l = Math.sqrt(dx * dx + dy * dy), min = B.r + HERO_R + 3;
    if (l < min && this.state === 'play') { if (l < 1) { dx = 0; dy = 1; l = 1; } this.px = B.x + dx / l * min; this.py = B.y + dy / l * min; }
  };
  PC3.Run.prototype.bossMove = function (B, ux, uy) {
    var set = PC3.BOSS_MOVES[B.key] || PC3.BOSS_MOVES.frank;
    B.nextMove = (B.nextMove + 1) % set.length;
    this.bossDo(B, set[B.nextMove], ux, uy);
  };
  PC3.Run.prototype.bossDo = function (B, mv, ux, uy) {
    var self = this, F = B.fury, k, m, toA = Math.atan2(this.py - B.y, this.px - B.x);
    this.clearMarks(true);
    // spots around you: the first right where you stand
    function spots(n, r0, r1) {
      var out = [];
      for (var q = 0; q < n; q++) { var a = Math.random() * Math.PI * 2, dd = q ? rnd(r0, r1) : rnd(0, 30); out.push([self.px + Math.cos(a) * dd, self.py + Math.sin(a) * dd]); }
      return out;
    }
    if (mv === 'charge' || mv === 'bounce') {
      // CLOTHESLINE / PINBALL: a lane fills while he winds up, then he runs it
      B.st = 'windup'; B.stT = F ? 0.75 : 0.95; B.cx = ux; B.cy = uy; B.bounces = mv === 'bounce' ? 2 : 0;
      this.zone({ shape: 'rect', x: B.x, y: B.y, ang: Math.atan2(uy, ux), len: 640, wid: B.r * 2.3, T: B.stT, noHit: true });
      this.hud.toast(mv === 'bounce' ? 'PINBALL CHARGE! IT BOUNCES BACK!' : B.key === 'frank' ? 'CLOTHESLINE! GET OUT OF THE LANE!' : 'CHARGE! GET OUT OF THE LANE!', '#ff6b6b');
    } else if (mv === 'elbow') {
      // FLYING ELBOW DROP: up out of sight, a target HUNTS you, LOCKS, and he crashes down on it
      B.st = 'elbow'; B.elT = 0; B.elDur = F ? 1.55 : 1.85; B.ex0 = B.x; B.ey0 = B.y;   // the target LOCKS 0.8 s (0.65 furious) before he lands: run!
      B.ez = this.zone({ shape: 'circle', x: this.px, y: this.py, r: 112, T: B.elDur, follow: B.elDur - (F ? 0.65 : 0.8), dmg: 32, kb: 780, fx: 'slam' });
      this.hud.toast('FLYING ELBOW DROP! RUN FROM THE TARGET!', '#ff6b6b');
      this.bsfx('whoosh2', B.x, B.y);
    } else if (mv === 'ropes') {
      // v0.99.84 OFF THE ROPES: he leans back, then slingshots across the ring, bounces off the ropes and comes again
      B.st = 'ropes'; B.legs = F ? 3 : 2; B.rrun = false; B.stT = F ? 0.95 : 1.15; B.cx = ux; B.cy = uy; B.lean0 = 1;
      this.zone({ shape: 'rect', x: B.x, y: B.y, ang: Math.atan2(uy, ux), len: 900, wid: B.r * 2.2, T: B.stT, noHit: true });
      this.hud.toast('OFF THE ROPES! HE BOUNCES BACK!', '#ff6b6b');
    } else if (mv === 'buns') {
      // v0.99.84 BUN TOSS: buns fly out, turn round, and come back down the same lanes
      var nb = F ? 3 : 2, bs2 = 62, bn = 8, bt0 = 0.95, dtb = 0.055;
      B.st = 'roots'; B.stT = 2.3; B.boulders = [];
      for (var bl = 0; bl < nb; bl++) {
        var bla = toA + (bl - (nb - 1) / 2) * (F ? 0.42 : 0.5);
        for (k = 1; k <= bn; k++) {
          this.zone({ shape: 'circle', x: B.x + Math.cos(bla) * (B.r + k * bs2), y: B.y + Math.sin(bla) * (B.r + k * bs2), r: 42, T: bt0 + k * dtb, dmg: 20, kb: 520, fx: null });
          this.zone({ shape: 'circle', x: B.x + Math.cos(bla) * (B.r + k * bs2), y: B.y + Math.sin(bla) * (B.r + k * bs2), r: 42, T: bt0 + (bn * 2 + 3 - k) * dtb, dmg: 20, kb: 520, fx: null });
        }
        B.boulders.push({ bun: true, x: B.x + Math.cos(bla) * B.r, y: B.y + Math.sin(bla) * B.r, ang: bla, t: 0, t0: bt0, far: bn * bs2, half: (bn + 1) * dtb, T: bt0 + (bn * 2 + 3) * dtb });
      }
      this.hud.toast('BUN TOSS! THEY COME BACK!', '#f2c33c');
      this.later(bt0, function () { if (self.boss === B) self.bsfx('whoosh2', B.x, B.y); });
    } else if (mv === 'spray') {
      // MUSTARD SQUIRT: blobs you can SEE flying in, puddles where they land
      B.st = 'spray'; B.stT = 1.5;
      spots(F ? 6 : 4, 60, 170).forEach(function (p, q) { self.zone({ shape: 'circle', x: p[0], y: p[1], r: 50, T: 1.0 + q * 0.09, dmg: 12, kb: 320, fx: 'mustard', lob: { x: B.x, y: B.y, col: [1, 0.85, 0.2] } }); });
      this.hud.toast('MUSTARD INCOMING!', '#f2c33c');
    } else if (mv === 'hop' || mv === 'triple') {
      // SUPLEX STOMPS / TRIPLE STOMP: every landing rolls a GOLD ring out: hop it
      B.st = 'hop'; B.vy = mv === 'triple' ? 8 : 9; B.hopsLeft = mv === 'triple' ? (F ? 3 : 2) : (F ? 1 : 0);
      this.hud.toast(mv === 'triple' ? 'TRIPLE STOMP! HOP EVERY RING!' : 'SUPLEX STOMP! HOP THE RINGS!', '#ff9ecb');
    } else if (mv === 'summon') {
      B.st = 'summon'; B.stT = 0.8;
      this.gfx.glow.burst(B.x / U, 0.2, -B.y / U, 1, 7, 0.8, PC3.GLOW.ring, PC3.COL.pink);
      if (B.key === 'frank') this.bsfx('bell', B.x, B.y, 0.8);                         // TAG TEAM: ding ding
    } else if (mv === 'spiral') {
      var sp = SPIRAL[B.key] || SPIRAL.frank;
      B.st = 'spiral'; B.stT = F ? 3.0 : 2.5; B.fireT = 0.6; B.spA = Math.random() * 6.28;
      this.hud.toast(sp[0] + '! WEAVE THROUGH!', '#' + sp[1].map(function (c) { var h = Math.round(c * 255).toString(16); return h.length < 2 ? '0' + h : h; }).join(''));
    } else if (mv === 'fan') {
      // CAN CANNON: the first volley's paths show first
      B.st = 'fan'; B.stT = F ? 2.6 : 2.1; B.vols = F ? 4 : 3; B.fireT = 0.75; B.fanAim = toA;
      var nf = F ? 7 : 5;
      for (k = 0; k < nf; k++) this.zone({ shape: 'rect', x: B.x, y: B.y, ang: toA + (k - (nf - 1) / 2) * 0.17, len: 560, wid: 30, T: 0.75, noHit: true });
      this.hud.toast('CAN CANNON! STEP BETWEEN THE LINES!', '#ff6b6b');
    } else if (mv === 'roots') {
      // ROOT ERUPTION: lanes of roots tear up one after another, out from him
      B.st = 'roots'; B.stT = 1.9;
      var lanes = F ? 5 : 3;
      for (var ln = 0; ln < lanes; ln++) {
        var la = toA + (ln - (lanes - 1) / 2) * 0.42;
        for (k = 1; k <= 9; k++) this.zone({ shape: 'circle', x: B.x + Math.cos(la) * (40 + k * 56), y: B.y + Math.sin(la) * (40 + k * 56), r: 36, T: 0.95 + k * 0.07, dmg: 24, kb: 520, fx: 'spike' });
      }
      this.hud.toast('ROOT ERUPTION! STEP ASIDE!', '#a8e04a');
      this.bsfx('creak', B.x, B.y);
    } else if (mv === 'burrow') {
      // v0.99.85 BURROW: he digs himself in, a hump of dirt hunts you, LOCKS, and he bursts out of the ground
      B.st = 'burrow'; B.bt = 0; B.digs = F ? 2 : 1; B.lock = null; B.under = false;
      this.hud.toast('HE DUG DOWN! WATCH THE DIRT!', '#a8e04a'); this.bsfx('creak', B.x, B.y);
    } else if (mv === 'gust') {
      // v0.99.85 LEAF BLOWER: a great breath of wind and leaves pushes you at the thorny wall: run into it
      B.st = 'gust'; B.stT = 0.95; B.blow = 0; B.ga = toA;
      this.zone({ shape: 'cone', x: B.x, y: B.y, r: 540, arc: 1.7, ang: toA, T: 0.95, noHit: true });
      this.hud.toast('LEAF BLOWER! RUN INTO THE WIND!', '#f2c33c');
    } else if (mv === 'whip') {
      // VINE WHIP: a wide GOLD sweep at ankle height: hop it
      var wT = F ? 0.7 : 0.9;
      B.st = 'whip'; B.stT = wT + 0.35;
      this.zone({ shape: 'cone', x: B.x, y: B.y, r: 310, arc: 2.1, ang: toA, T: wT, jump: true, dmg: 26, kb: 680, fx: 'whip' });
      this.hud.toast('VINE WHIP! HOP IT!', '#f2c33c');
    } else if (mv === 'pollen') {
      // POLLEN BLOOMS: flowers pop up around you and burst into lingering clouds
      B.st = 'pollen'; B.stT = 1.9;
      spots(F ? 7 : 5, 90, 230).forEach(function (p, q) { self.zone({ shape: 'circle', x: p[0], y: p[1], r: 72, T: 1.35 + q * 0.1, dmg: 12, kb: 300, fx: 'pollen' }); });
      this.hud.toast('POLLEN BLOOMS! STAY OUT OF THE CLOUDS!', '#f2c33c');
    } else if (mv === 'barrage') {
      // CANDLE BARRAGE: lit candles fall out of the sky in waves and explode
      var waves = F ? 4 : 3;
      B.st = 'spray'; B.stT = waves * 0.85 + 1.4;
      for (var wv = 0; wv < waves; wv++) this.later(wv * 0.85, function () {
        if (self.boss !== B || B.dead) return;
        spots(4, 70, 230).forEach(function (p) { self.zone({ shape: 'circle', x: p[0], y: p[1], r: 64, T: 1.1, dmg: 22, kb: 520, fx: 'fire', drop: 'candlebomb' }); });
        self.bsfx('whistle', self.px, self.py, 0.7);
      });
      this.hud.toast('CANDLE BARRAGE! WATCH THE SKY!', '#ff9ecb');
    } else if (mv === 'tide') {
      // v0.99.88 SLIME TIDE: the whole plate floods; a few clean dinner plates float up: get onto one
      var AT = this.arena || { x: B.x, y: B.y, R: 430 }, rds = F ? 2 : 1, tT = F ? 1.9 : 2.2;
      B.st = 'tide'; B.stT = rds * (tT + 0.5) + 0.3; B.sx = AT.x; B.sy = AT.y;
      var flood = function () {
        if (self.boss !== B || B.dead || B.st !== 'tide') return;
        // v0.99.89 the way to the plate may not lead through him (he sits in the middle)
        var clearWay = function (x, y) { var dx5 = x - self.px, dy5 = y - self.py, l5 = dx5 * dx5 + dy5 * dy5 || 1, u5 = Math.max(0, Math.min(1, ((AT.x - self.px) * dx5 + (AT.y - self.py) * dy5) / l5)); return Math.hypot(self.px + dx5 * u5 - AT.x, self.py + dy5 * u5 - AT.y) > Math.min(B.r + 34, Math.hypot(self.px - AT.x, self.py - AT.y) - 2); };
        var P3 = [], a4 = Math.random() * 6.28, d4, x4, y4, q; for (q = 0; q < 24; q++) { a4 += 0.7; d4 = 130 + Math.random() * 70; x4 = self.px + Math.cos(a4) * d4; y4 = self.py + Math.sin(a4) * d4; if (Math.hypot(x4 - AT.x, y4 - AT.y) < AT.R - 75 && Math.hypot(x4 - AT.x, y4 - AT.y) > B.r + 70 && clearWay(x4, y4)) break; }       // the first is always near you, never under him
        if (q === 24) { a4 = Math.atan2(self.py - AT.y, self.px - AT.x) + 0.55; x4 = AT.x + Math.cos(a4) * 260; y4 = AT.y + Math.sin(a4) * 260; }
        P3.push([x4, y4]); for (q = 0; q < 2; q++) { a4 = Math.atan2(y4 - AT.y, x4 - AT.x) + 2.1 * (q + 1); P3.push([AT.x + Math.cos(a4) * 270, AT.y + Math.sin(a4) * 270]); }
        var sf = P3.map(function (p) { return self.zone({ shape: 'circle', x: p[0], y: p[1], r: 66, T: tT, noHit: true, safe: true, dish: true, col: [0.25, 1.1, 0.4] }); });
        self.zone({ shape: 'circle', x: AT.x, y: AT.y, r: AT.R + 8, T: tT, noHit: true, tide: true, fx: 'tide', done: function (z) { if (this.state !== 'play' || !this.inZone(z, this.px, this.py, 6)) return; var ok = P3.some(function (p) { return Math.hypot(this.px - p[0], this.py - p[1]) < 74; }, this); if (!ok) this.punish(26, AT.x, AT.y, 420, null); } });
        sf.forEach(function (z) { z.dEdge.mesh.position.y += 0.03; z.lift = 0.03; });
        self.bsfx('slurp', B.x, B.y, 0.8);
      };
      flood(); if (rds > 1) this.later(tT + 0.5, flood);
      this.hud.toast('SLIME TIDE! GET ON A PLATE!', '#8ad85a');
    } else if (mv === 'split') {
      // v0.99.88 SPLIT: he bursts into three little kings who hop after you, then squish back together
      B.st = 'split'; B.spT = 0; B.hopN = 0; B.hopsN = F ? 6 : 5; B.hopD = F ? 0.78 : 0.95; B.under = true; B.blobs = [];
      for (k = 0; k < 3; k++) B.blobs.push({ x: B.x, y: B.y, fx: B.x, fy: B.y, tx: B.x + Math.cos(toA + (k - 1) * 1.1) * 120, ty: B.y + Math.sin(toA + (k - 1) * 1.1) * 120 });
      B.spT = 0; this.shake = Math.max(this.shake, 0.3); this.crumbs(B.x, B.y, 1.0, 'gloop', 18); this.bsfx('splat', B.x, B.y);
      this.hud.toast('HE SPLIT UP! WATCH THE CIRCLES!', '#c98af4');
    } else if (mv === 'rows') {
      // v0.99.87 SNACK ROWS: every other row of the table lights up, giant cans roll down them; then the OTHER rows do
      var AR3 = this.arena || { x: B.x, y: B.y, R: 430 }, rA = Math.abs(ux) > Math.abs(uy) ? (ux > 0 ? 0 : Math.PI) : (uy > 0 ? Math.PI / 2 : -Math.PI / 2), waves3 = F ? 3 : 2, rT = F ? 1.0 : 1.2, first = Math.random() < 0.5 ? 0 : 1;
      B.st = 'roots'; B.stT = waves3 * (rT + 0.35) + 0.5; B.boulders = [];
      var roll = function (w) {
        if (self.boss !== B || B.dead) return;
        var ca3 = Math.cos(rA), sa3 = Math.sin(rA), W3 = AR3.R * 2 / 8;
        for (var q = 0; q < 8; q++) { if ((q + w + first) % 2) continue; var off3 = (q - 3.5) * W3, hl = Math.sqrt(Math.max(0, AR3.R * AR3.R - Math.pow(Math.abs(off3) - W3 / 2, 2))), sx3 = AR3.x - sa3 * off3 - ca3 * hl, sy3 = AR3.y + ca3 * off3 - sa3 * hl;
          self.zone({ shape: 'rect', x: sx3, y: sy3, ang: rA, len: hl * 2, wid: W3 - 8, T: rT, dmg: 24, kb: 520 });
          if (B.boulders) B.boulders.push({ can: q + 1, x: sx3, y: sy3, ang: rA, t: 0, t0: rT - 0.12, spd: hl * 2 / 0.5, T: rT + 0.42 }); }
        self.later(rT - 0.1, function () { if (self.boss === B && !B.dead) { self.shake = Math.max(self.shake, 0.3); self.bsfx('crash', self.px, self.py, 0.6); } });
      };
      roll(0); for (k = 1; k < waves3; k++) (function (w) { self.later(w * (rT + 0.35), function () { roll(w); }); })(k);
      this.hud.toast('SNACK ROWS! STAND IN THE GAPS!', '#35c0ff');
    } else if (mv === 'jets') {
      // v0.99.87 SHAKEN SODA: he shakes himself up, then four jets of soda spin round him: run with the spin
      var AJ = this.arena || { x: B.x, y: B.y, R: 430 };
      B.st = 'jets'; B.jT = 0; B.jOn = false; B.jC = F ? 1.0 : 1.2; B.jD = F ? 3.8 : 3.2; B.jS = (Math.random() < 0.5 ? -1 : 1) * (F ? 0.62 : 0.5); B.jA = toA + Math.PI / 4; B.sx = AJ.x; B.sy = AJ.y; B.jR = AJ.R + 10;
      for (k = 0; k < 4; k++) this.zone({ shape: 'rect', x: AJ.x, y: AJ.y, ang: B.jA + k * Math.PI / 2, len: B.jR, wid: 46, T: B.jC, noHit: true });
      this.hud.toast('SHAKEN SODA! RUN WITH THE SPIN!', '#35c0ff'); this.bsfx('lasercharge', B.x, B.y);
    } else if (mv === 'slices') {
      // v0.99.86 CUT THE CAKE: the whole tablecloth is cut in eight; every slice but the GREEN one goes up in candle fire
      var AC = this.arena || { x: B.x, y: B.y, R: 430 }, rounds = F ? 2 : 1, sT = F ? 1.55 : 1.8;
      B.st = 'slices'; B.stT = rounds * (sT + 0.35) + 0.2; B.sx = AC.x; B.sy = AC.y;
      var cut = function () {
        if (self.boss !== B || B.dead || B.st !== 'slices') return;
        var w8 = Math.PI / 4, off = -Math.PI / 2, mine = Math.floor((Math.atan2(self.py - AC.y, self.px - AC.x) - off) / w8), safe = mine + (Math.random() < 0.5 ? -1 : 1);       // always the slice next to yours
        for (var q = 0; q < 8; q++) { var ok = ((q - safe) % 8 + 8) % 8 === 0; self.zone({ shape: 'cone', x: AC.x, y: AC.y, r: AC.R + 25, arc: w8, ang: off + (q + 0.5) * w8, T: sT, dmg: 26, kb: 420, noHit: ok, safe: ok, col: ok ? [0.25, 1.1, 0.4] : null, fx: ok ? null : 'candles' }); }
        self.bsfx('lasercharge', B.x, B.y, 0.7);
      };
      cut(); if (rounds > 1) this.later(sT + 0.35, cut);
      this.hud.toast('CUT THE CAKE! RUN TO THE GREEN SLICE!', '#8ad85a');
    } else if (mv === 'layers') {
      // v0.99.86 LAYER SLIDE: he spins his cake layers down the table at you, one after another: step aside each time
      var nL = F ? 4 : 3;
      B.st = 'roots'; B.stT = 0.9 + nL * 0.55 + 0.5; B.boulders = [];
      var slide = function (n) {
        if (self.boss !== B || B.dead) return;
        var la2 = Math.atan2(self.py - B.y, self.px - B.x), Tn = 0.8, st2 = 58, nz = 12, ox = B.x + Math.cos(la2) * B.r, oy = B.y + Math.sin(la2) * B.r;
        for (var q = 0; q <= nz; q++) self.zone({ shape: 'circle', x: ox + Math.cos(la2) * q * st2, y: oy + Math.sin(la2) * q * st2, r: 46, T: Tn + q * 0.05, dmg: 24, kb: 640 });
        if (B.boulders) B.boulders.push({ layer: n + 1, x: ox, y: oy, ang: la2, t: 0, t0: Tn, spd: st2 / 0.05, T: Tn + nz * 0.05 + 0.1 });
        self.later(Tn, function () { if (self.boss === B && !B.dead) self.bsfx('whoosh2', B.x, B.y, 0.8); });
      };
      slide(0); for (k = 1; k < nL; k++) (function (n) { self.later(n * 0.55, function () { slide(n); }); })(k);
      this.hud.toast('LAYER SLIDE! STEP ASIDE!', '#ff9ecb');
    } else if (mv === 'popper') {
      // PARTY POPPER: a confetti blast down a cone
      var pT = F ? 0.9 : 1.1;
      B.st = 'popper'; B.stT = pT + 0.45;
      this.zone({ shape: 'cone', x: B.x, y: B.y, r: 420, arc: 1.1, ang: toA, T: pT, dmg: 26, kb: 840, fx: 'confetti' });
      this.later(Math.max(0, pT - 0.55), function () { if (self.boss === B) self.bsfx('partyhorn', B.x, B.y); });
      this.hud.toast('PARTY POPPER! GET OUT OF THE CONE!', '#ff9ecb');
    } else if (mv === 'goorain') {
      B.st = 'spray'; B.stT = 1.8;
      spots(F ? 11 : 8, 60, 300).forEach(function (p, q) { self.zone({ shape: 'circle', x: p[0], y: p[1], r: 56, T: 1.2 + q * 0.05, dmg: 12, kb: 320, fx: 'goo', drop: 'goo' }); });
      this.hud.toast('GOO RAIN! FIND A DRY SPOT!', '#a8e04a');
    } else if (mv === 'flop') {
      // BELLY FLOP: a big arc onto the circle, then a ring + goo
      B.st = 'flop'; B.flT = 0; B.flDur = F ? 1.1 : 1.3; B.fx0 = B.x; B.fy0 = B.y; B.tx = this.px; B.ty = this.py;
      this.zone({ shape: 'circle', x: B.tx, y: B.ty, r: 125, T: B.flDur, dmg: 32, kb: 780, fx: 'slam' });
      this.hud.toast('BELLY FLOP! GET OUT OF THE CIRCLE!', '#a8e04a');
      this.bsfx('whoosh2', B.x, B.y);
    } else if (mv === 'laser') {
      // LASER SWEEP: the screen-eyes charge, then a beam sweeps the whole fan: hop it
      var side = Math.random() < 0.5 ? -1 : 1;
      B.st = 'laser'; B.lzT = 0; B.lzOn = false; B.lzCharge = F ? 0.85 : 1.05; B.lzDur = F ? 1.1 : 1.35;
      B.lzA0 = toA - 1.3 * side; B.lzA1 = toA + 1.3 * side; B.lzA = B.lzA0;
      this.zone({ shape: 'cone', x: B.x, y: B.y, r: 470, arc: 2.6, ang: toA, T: B.lzCharge, jump: true, noHit: true });
      this.hud.toast('LASER SWEEP! HOP THE BEAM!', '#f2c33c');
      this.bsfx('lasercharge', B.x, B.y);
    } else if (mv === 'slurp') {
      // SLURP: he inhales and DRAGS you in; be out of his mouth's circle when it shuts
      B.st = 'slurp'; B.stT = F ? 2.4 : 2.8;
      this.zone({ shape: 'circle', x: B.x, y: B.y, r: 105, T: B.stT, dmg: 34, kb: 950, fx: 'gulp' });
      this.hud.toast('SLURP! RUN AWAY OR GET CHOMPED!', '#a8e04a');
      this.bsfx('slurp', B.x, B.y);
    } else if (mv === 'leap') {
      // v0.99.75 THE RULEBOOK's GAP CLOSER (you kept away too long): a leap onto the circle under you
      B.st = 'flop'; B.leap = true; B.flT = 0; B.flDur = F ? 1.05 : 1.25; B.fx0 = B.x; B.fy0 = B.y; B.tx = this.px; B.ty = this.py;
      this.zone({ shape: 'circle', x: B.tx, y: B.ty, r: 120, T: B.flDur, dmg: 26, kb: 720, fx: 'slam' });
      this.hud.toast(B.key === 'guardian' ? 'THE GUARDIAN LEAPS! GET OUT OF THE CIRCLE!' : 'IT LEAPS AT YOU! GET OUT OF THE CIRCLE!', '#ff6b6b');
      this.bsfx('whoosh2', B.x, B.y);
    } else if (mv === 'shove') {
      // v0.99.75 THE RULEBOOK's SHOVE (you hugged it too long): a ring of force around it
      B.st = 'roots'; B.stT = 0.95;
      this.zone({ shape: 'circle', x: B.x, y: B.y, r: B.r + 120, T: 0.7, dmg: 14, kb: 900, fx: 'slam' });
      this.hud.toast('TOO CLOSE! IT SHOVES YOU OFF!', '#ff6b6b');
    } else if (mv === 'pillars') {
      // STONE PILLARS (the GUARDIAN): a ring of pillars erupts around you, then one right where you stand:
      // wait for the ring, then step out through it
      B.st = 'roots'; B.stT = 2.3;
      var pn = F ? 10 : 8, pr = 165, pa = Math.random() * 6.28, cx0 = this.px, cy0 = this.py;
      for (k = 0; k < pn; k++) this.zone({ shape: 'circle', x: cx0 + Math.cos(pa + k * Math.PI * 2 / pn) * pr, y: cy0 + Math.sin(pa + k * Math.PI * 2 / pn) * pr, r: 46, T: 1.1 + k * 0.03, dmg: 24, kb: 520, fx: 'spike' });
      this.zone({ shape: 'circle', x: cx0, y: cy0, r: 95, T: F ? 1.75 : 1.95, dmg: 26, kb: 640, fx: 'spike' });
      this.hud.toast('STONE PILLARS! WAIT FOR THE RING, THEN STEP OUT!', '#f2c33c');
      this.bsfx('creak', B.x, B.y);
    } else if (mv === 'idolbeam') {
      // THE IDOL BEAM (the GUARDIAN): its eyes charge, then a beam sweeps the fan in front: hop it
      var side2 = Math.random() < 0.5 ? -1 : 1;
      B.st = 'laser'; B.lzT = 0; B.lzOn = false; B.lzCharge = F ? 0.9 : 1.1; B.lzDur = F ? 1.0 : 1.25;
      B.lzA0 = toA - 1.2 * side2; B.lzA1 = toA + 1.2 * side2; B.lzA = B.lzA0;
      this.zone({ shape: 'cone', x: B.x, y: B.y, r: 470, arc: 2.4, ang: toA, T: B.lzCharge, jump: true, noHit: true });
      this.hud.toast('THE IDOL BEAM! HOP IT!', '#f2c33c');
      this.bsfx('lasercharge', B.x, B.y);
    } else if (mv === 'boulder') {
      // THE ROLLING BOULDER (the GUARDIAN): a lane lights up, then a boulder thunders down it
      var lanes2 = F ? 2 : 1;
      B.st = 'roots'; B.stT = 2.0; B.boulders = [];
      for (var lb = 0; lb < lanes2; lb++) {
        var ba = toA + (lanes2 > 1 ? (lb ? 0.3 : -0.3) : 0), step = 52, nst = 13, t0 = 0.95;
        for (k = 1; k <= nst; k++) this.zone({ shape: 'circle', x: B.x + Math.cos(ba) * (B.r + k * step), y: B.y + Math.sin(ba) * (B.r + k * step), r: 50, T: t0 + k * 0.06, dmg: 26, kb: 700, fx: k % 3 ? null : 'slam' });
        B.boulders.push({ x: B.x + Math.cos(ba) * B.r, y: B.y + Math.sin(ba) * B.r, ang: ba, t: 0, t0: t0, spd: step / 0.06, T: t0 + nst * 0.06 + 0.15 });
      }
      this.hud.toast('ROLLING BOULDER! GET OUT OF THE LANE!', '#ff6b6b');
      this.later(0.9, function () { if (self.boss === B) self.bsfx('crash', B.x, B.y, 0.8); });
    } else {
      B.st = 'hop'; B.stT = 0.8; B.vy = 9; B.hopsLeft = 0;
    }
    if (PC.audio && PC.audio.telegraph) PC.audio.telegraph();
  };
  // v0.99.57 what the bosses' attacks look like on the way in
  var LOBCOL = [1, 0.85, 0.2], GOOCOL = [0.5, 1, 0.4];
  PC3.Run.prototype.drawBossFx = function (dt, t) {
    var M = this.models, G = this.gfx, Zs = this.zones || [], i, B = this.boss;
    // v0.99.87 SHAKEN SODA: four fizzing jets
    if (B && B.st === 'jets') for (i = 0; i < 4; i++) for (var jn = 0; jn < 20; jn++) {
      var jaa = B.jA + i * Math.PI / 2, jf = B.jOn ? (jn + (t * 7) % 1) / 20 : -1; if (jf < 0) break;
      var jr = B.r * 0.5 + jf * (B.jR - B.r * 0.5), jX = (B.x + Math.cos(jaa) * jr) / U, jZ = -(B.y + Math.sin(jaa) * jr) / U, jY = 0.9 + Math.sin(jn * 1.7 + t * 14) * 0.22;
      M.draw('bshot', jX, jY, jZ, t * 9 + jn, t * 7, 0, 1.5 + jf * 0.8, jn % 3 ? [0.35, 0.85, 1] : [1, 1, 1]); if (jn % 2) G.glow.add(jX, jY, jZ, 1.5, PC3.GLOW.dot, [0.4, 0.9, 1], 0.4);
    }
    // v0.99.85 the LEAF BLOWER: streaks of wind and leaves out of his mouth
    if (B && B.blow > 0) for (i = 0; i < 90; i++) {
      var gq = (t * 1.7 + i * 0.317) % 1, gw = B.ga + ((i * 0.618) % 1 - 0.5) * 1.5, gr = (0.08 + gq * 0.92) * 560, gX = (B.x + Math.cos(gw) * gr) / U, gZ = -(B.y + Math.sin(gw) * gr) / U, gY = B.hU * 0.6 * (1 - gq) + 0.5 + Math.sin(i + t * 5) * 0.4;
      if (i % 2) M.draw('spark', gX, gY, gZ, t * 9 + i, t * 7, 0, [4.6, 1.0, 2.8], i % 4 === 1 ? [0.4, 1.0, 0.3] : [0.75, 1.3, 0.35]); else for (var gk = 0; gk < 3; gk++) G.glow.add(gX - Math.cos(gw) * gk * 0.5, gY, gZ + Math.sin(gw) * gk * 0.5, 0.9 - gk * 0.2, PC3.GLOW.dot, [0.85, 1, 0.8], 0.5 - gk * 0.12);
    }
    // v0.99.75 the GUARDIAN's boulders: rising out of the temple floor, then thundering down the lane
    if (B && B.boulders) for (i = 0; i < B.boulders.length; i++) {
      if (B.boulders[i].bun) {                                            // v0.99.84 the BUN TOSS: out, and back
        var BN = B.boulders[i], bu = Math.max(0, BN.t - BN.t0) / BN.half, bd = BN.far * (bu < 1 ? Math.sin(bu * 1.571) : Math.max(0, Math.cos((bu - 1) * 1.571))), bnx = (BN.x + Math.cos(BN.ang) * bd) / U, bnz = -(BN.y + Math.sin(BN.ang) * bd) / U;
        M.draw('bun', bnx, 0.95, bnz, t * 17, 0, 0.2, 1.9 * Math.min(1, BN.t / 0.35), null); G.addShadow(bnx * U, -bnz * U, 0.8); if (bu > 0) G.glow.add(bnx, 0.9, bnz, 2.2, PC3.GLOW.dot, PC3.COL.gold, 0.4);
        continue;
      }
      if (B.boulders[i].can) {                                            // v0.99.87 SNACK ROWS: a giant can rolling down its row
        var CN = B.boulders[i], cnr = Math.max(0, CN.t - CN.t0) * CN.spd, cnx = CN.x + Math.cos(CN.ang) * cnr, cny = CN.y + Math.sin(CN.ang) * cnr;
        if (cnr > 0) { M.draw('bigcan', cnx / U, 1.0, -cny / U, PC3.yawOf(CN.ang), cnr / U * 1.5, 0, 1.5, [[1, 0.25, 0.25], [0.3, 0.75, 1], [0.45, 1, 0.35], [1, 0.6, 0.2]][CN.can % 4]); G.addShadow(cnx, cny, 1.3); }
        continue;
      }
      if (B.boulders[i].layer) {                                          // v0.99.86 LAYER SLIDE: a spinning disc of cake
        var CL = B.boulders[i], cr = Math.max(0, CL.t - CL.t0) * CL.spd, clx = CL.x + Math.cos(CL.ang) * cr, cly = CL.y + Math.sin(CL.ang) * cr;
        M.draw('cakelayer', clx / U, 0.15, -cly / U, t * 16, 0, 0, 2.9 * Math.min(1, CL.t / 0.3), CL.layer % 2 ? null : [1.05, 0.9, 1]); G.addShadow(clx, cly, 1.4); if (cr > 0) G.glow.add(clx / U, 0.4, -cly / U, 3, PC3.GLOW.dot, PC3.COL.pink, 0.35);
        continue;
      }
      var BB = B.boulders[i], run = Math.max(0, BB.t - BB.t0), bx = BB.x + Math.cos(BB.ang) * run * BB.spd, by = BB.y + Math.sin(BB.ang) * run * BB.spd, bs = 2.4 * Math.min(1, BB.t / 0.4);
      M.draw('boulder', bx / U, 0.9 * bs * 0.42, -by / U, PC3.yawOf(BB.ang), run * 14, 0, bs, null);
      if (run > 0) G.glow.add(bx / U, 0.2, -by / U, 1.4, PC3.GLOW.dot, [0.75, 0.6, 0.45], 0.35);
    }
    // v0.99.58 the heroes' abilities you can see: CARLOS's moons, KEVIN's rally
    if (this.moonN) for (i = 0; i < this.moonN; i++) {
      var ma = this.moonA + i * Math.PI * 2 / this.moonN, mR = 62 * Math.sqrt(this.stats.areaMult), mx = this.px + Math.cos(ma) * mR, my = this.py + Math.sin(ma) * mR;
      M.draw('moon', mx / U, this.alt + 1.0, -my / U, t * 1.5, 0.3, 0, 1, null);
      G.glow.add(mx / U, this.alt + 1.0, -my / U, 0.9, PC3.GLOW.dot, [0.75, 0.85, 1], 0.45);
      G.glow.add((this.px + Math.cos(ma - 0.35) * mR) / U, this.alt + 1.0, -(this.py + Math.sin(ma - 0.35) * mR) / U, 0.45, PC3.GLOW.dot, [0.75, 0.85, 1], 0.3);
    }
    if (this.rallyT > 0 && this.moveAmt > 0.1) G.glow.add((this.px - Math.cos(this.face) * 16) / U, 0.4, -(this.py - Math.sin(this.face) * 16) / U, 1.1, PC3.GLOW.dot, PC3.COL.cyan, 0.5);
    for (i = 0; i < Zs.length; i++) {
      var z = Zs[i], left = z.T - z.t;
      if (z.dish) { var dk = Math.min(1, z.t / 0.25), db = Math.sin(t * 3 + z.x) * 0.04; M.draw('dish', z.x / U, 0.12 * dk + db * dk, -z.y / U, 0, 0, 0, [2.05 * dk, 1, 2.05 * dk], null); G.glow.add(z.x / U, 0.6, -z.y / U, 4.4, PC3.GLOW.dot, [0.4, 1, 0.5], 0.35); }      // v0.99.88 a clean plate to stand on
      if (z.lob && left < 0.65) {                                 // a blob arcing in from the boss
        var lk = 1 - left / 0.65, lx = z.lob.x + (z.x - z.lob.x) * lk, ly = z.lob.y + (z.y - z.lob.y) * lk;
        M.draw('eblob', lx / U, 0.6 + 4.5 * lk * (1 - lk) * 2, -ly / U, t * 8, 0, 0, 2.0, z.lob.col || LOBCOL);
        G.glow.add(lx / U, 0.6 + 4.5 * lk * (1 - lk) * 2, -ly / U, 0.8, PC3.GLOW.dot, PC3.COL.gold, 0.6);
      }
      if (z.drop && left < 0.5) {                                 // something falling out of the sky onto it
        var dh = 11 * left / 0.5;
        if (z.drop === 'goo') M.draw('eblob', z.x / U, dh + 0.4, -z.y / U, t * 5, 0, 0, 2.6, GOOCOL);
        else { M.draw(z.drop, z.x / U, dh, -z.y / U, t * 3 + i, 0.25, 0, 1.6, null); G.glow.add(z.x / U, dh + 2.1, -z.y / U, 1.2, PC3.GLOW.dot, [1, 0.6, 0.2], 0.9); }
      }
      if (z.follow) G.addShadow(z.x, z.y, (z.r / U) * (0.3 + 0.7 * Math.min(1, z.t / z.T)));   // the ELBOW DROP's shadow grows under you
    }
    // the VINE WHIP: a thick vine sweeping through its fan, a fading trail behind
    var SW = this.sweeps || [];
    for (i = SW.length - 1; i >= 0; i--) {
      var w = SW[i]; w.t += dt;
      for (var tr = 0; tr < 5; tr++) {
        var wk = Math.max(0, Math.min(1, (w.t - tr * 0.025) / 0.2)), wa = w.a0 + (w.a1 - w.a0) * wk;
        for (var rr2 = 0.15; rr2 <= 1; rr2 += 0.09) G.glow.add((w.x + Math.cos(wa) * w.r * rr2) / U, 0.35, -(w.y + Math.sin(wa) * w.r * rr2) / U, (0.9 - tr * 0.13) * (0.6 + rr2 * 0.5), PC3.GLOW.dot, tr ? [0.45, 0.9, 0.3] : [0.75, 1, 0.5], 1 - tr * 0.17);
      }
      if (w.t > 0.36) SW.splice(i, 1);
    }
    // ROOT SPIKES: up out of the ground, a beat, back down
    var SP = this.spikes || [];
    for (i = SP.length - 1; i >= 0; i--) {
      var sk = SP[i]; sk.t += dt;
      var off = sk.t < 0.1 ? -1.8 * (1 - sk.t / 0.1) : sk.t > 0.75 ? -1.8 * Math.min(1, (sk.t - 0.75) / 0.4) : 0;
      M.draw('rootspike', sk.x / U, off, -sk.y / U, sk.a, 0, 0, 1.15, null);
      if (sk.t > 1.15) SP.splice(i, 1);
    }
    // lingering danger you can see: pollen clouds drift, fire patches flicker
    for (i = 0; i < this.hazards.length; i++) {
      var H = this.hazards[i];
      if (H.kind === 'pollen') for (var pc = 0; pc < 3; pc++) G.glow.add((H.x + Math.cos(t * 0.8 + pc * 2.1 + i) * H.r * 0.5) / U, 0.5 + ((t * 0.4 + pc * 0.33) % 1) * 1.4, -(H.y + Math.sin(t * 0.8 + pc * 2.1 + i) * H.r * 0.5) / U, 1.3, PC3.GLOW.dot, [1, 0.95, 0.45], 0.45);
      else if (H.kind === 'fire') G.glow.add(H.x / U, 0.4 + Math.sin(t * 13 + i) * 0.1, -H.y / U, 1.1 + Math.sin(t * 17 + i) * 0.25, PC3.GLOW.dot, [1, 0.5, 0.15], 0.75);
    }
    if (!B || B.dead) return;
    var BX = B.x / U, BZ = -B.y / U;
    if (B.st === 'laser') {                                        // the LASER: a thin aim line while charging, then the beam
      var la = B.lzA, ca = Math.cos(la), sa = Math.sin(la), on = B.lzOn;
      for (var q = 1.2; q < 15; q += on ? 0.45 : 0.9) {
        var lx2 = BX + ca * q, lz2 = BZ - sa * q;
        G.glow.add(lx2, 0.55, lz2, on ? 0.95 + Math.sin(t * 40 + q) * 0.15 : 0.35, PC3.GLOW.dot, on ? [1, 0.25, 0.2] : [1, 0.3, 0.25], on ? 1 : 0.5 + Math.sin(t * 20) * 0.3);
        if (on) G.glow.add(lx2, 0.55, lz2, 0.35, PC3.GLOW.dot, [1, 1, 1], 1);
      }
      if (on) G.glow.add(BX + ca * 15, 0.5, BZ - sa * 15, 2.2, PC3.GLOW.star, [1, 0.4, 0.3], 0.9);
    } else if (B.st === 'slurp') {                                 // the SLURP: everything swirling into his mouth
      for (var s2 = 0; s2 < 16; s2++) {
        var ph = (t * 1.4 + s2 * 0.137) % 1, ang = t * 2.4 + s2 * 0.39, rr = 9 * (1 - ph);
        G.glow.add(BX + Math.cos(ang) * rr, 0.4 + 1.6 * ph, BZ - Math.sin(ang) * rr, 0.45 + ph * 0.3, PC3.GLOW.dot, PC3.COL.green, 0.4 + ph * 0.5);
      }
    } else if (B.st === 'elbow' && B.alt > 6) G.glow.add(BX, B.alt + 1, BZ, 2.5, PC3.GLOW.star, PC3.COL.gold, 0.5);
  };
  // v0.99.56 THE BOSS RIG's pose for this frame: the body acts out the move
  // (lean, arms) and the face reacts (mouth, brows, eyes). models3d _face.
  var BPOSE = { face: true };
  PC3.Run.prototype.bossPose = function (B, t) {
    var o = BPOSE, st = B.st;
    if (B.seed === undefined) B.seed = Math.random() * 10;
    o.t = t; o.seed = B.seed; o.cape = !!B.king && B.key === 'frank'; o.squint = B.flash > 0; o.dizzy = st === 'dizzy';
    o.open = 0.1 + Math.max(0, Math.sin(t * 7)) * 0.12; o.lean = undefined; o.roll = 0; o.armP = null;
    o.brow = B.fury ? 0.62 : 0.38; o.browUp = 0;
    if (st === 'windup') { o.open = 0.55; o.lean = -0.24; o.armP = -2.3; o.brow = 0.7; }
    else if (st === 'burrow') { o.open = 0.7; o.armP = -2.6; o.lean = 0.3; o.brow = 0.7; }
    else if (st === 'gust') { o.open = B.blow > 0 ? 1 : 0.2; o.lean = B.blow > 0 ? 0.36 : -0.3; o.armP = B.blow > 0 ? 0.5 : -0.7; o.brow = 0.6; }
    else if (st === 'ropes' && !B.rrun) { o.open = 0.5; o.lean = -0.3; o.armP = -0.5; o.brow = 0.6; }
    else if (st === 'charge' || st === 'ropes') { o.open = 0.9; o.lean = 0.32; o.armP = -0.9; o.brow = 0.7; }
    else if (st === 'spray' || st === 'spiral' || st === 'fan') { o.open = 0.72 + Math.sin(t * 14) * 0.25; o.lean = -0.08; o.armP = -1.4; o.roll = Math.sin(t * 22) * 0.025; }
    else if (st === 'summon') { o.open = 1; o.lean = -0.2; o.armP = -2.8; o.browUp = 0.15; o.brow = 0.2; }
    else if (st === 'roots') { o.open = 0.5; o.lean = 0.34; o.armP = -0.35; o.brow = 0.7; }
    else if (st === 'hop' || st === 'flop') { o.open = 0.45; o.armP = -2.0; o.lean = B.alt > 0.2 ? -0.12 : 0.15; }
    else if (st === 'dizzy') { o.open = 0.3; o.brow = -0.35; o.lean = Math.sin(t * 4) * 0.08; o.roll = Math.sin(t * 3) * 0.12; }
    // v0.99.57 the new moves
    else if (st === 'elbow') { o.open = 0.9; o.armP = -2.9; o.lean = B.alt > 2 && B.elT < B.elDur - 0.3 ? -0.3 : 0.45; o.brow = 0.75; }
    else if (st === 'whip') { o.open = 0.6; o.armP = B.stT > 0.4 ? -2.7 : 0.4; o.lean = B.stT > 0.4 ? -0.22 : 0.3; o.brow = 0.7; }
    else if (st === 'pollen') { o.open = 0.7; o.armP = -2.6; o.lean = -0.1; o.browUp = 0.1; }
    else if (st === 'tide') { o.open = 0.9; o.armP = -2.5; o.brow = 0.8; }
    else if (st === 'split') { o.open = 0.7; o.armP = -1.2; o.brow = 0.7; }
    else if (st === 'jets') { o.open = 1; o.armP = -2.4; o.brow = 0.9; o.lean = B.jOn ? 0 : Math.sin(B.jT * 40) * 0.16; }
    else if (st === 'slices') { o.open = 0.9; o.armP = -2.7; o.lean = -0.1; o.brow = 0.8; }
    else if (st === 'popper') { o.open = 1; o.armP = -1.7; o.lean = B.stT > 0.45 ? -0.26 : 0.32; o.brow = 0.6; }
    else if (st === 'laser') { o.open = B.lzOn ? 0.55 : 0.1; o.brow = 0.85; o.lean = -0.06; o.armP = -1.0; if (B.lzOn) o.roll = Math.sin(t * 40) * 0.02; }
    else if (st === 'slurp') { o.open = 1; o.lean = 0.22; o.armP = -1.3; o.brow = 0.5; o.roll = Math.sin(t * 18) * 0.02; }
    else if (st === 'phase') { o.open = 1; o.armP = -2.9; o.lean = -0.28; o.brow = 0.95; o.roll = Math.sin(t * 34) * 0.05; }   // v0.99.75 a King changing: a roar to the sky
    if (B.fury && st === 'chase') o.roll += Math.sin(t * 31) * 0.015;               // shaking with rage
    if (o.squint) o.open = Math.max(o.open, 0.35);
    // look at the hero: how far off to the side of where the boss faces
    var rel = Math.atan2(this.py - B.y, this.px - B.x) - B.ang;
    rel = Math.atan2(Math.sin(rel), Math.cos(rel));
    o.look = Math.max(-1, Math.min(1, -Math.sin(rel) * 1.6));
    return o;
  };
  PC3.Run.prototype.bossDown = function (B) {
    this.clearMarks();
    var gfx = this.gfx; this.hazards.forEach(function (H) { gfx.freeDecal(H.d); }); this.hazards = [];
    this.kills++;
    this.dropChest(B.x, B.y, 'boss');
    for (var i = 0; i < 12; i++) this.dropGem(B.x + rnd(-60, 60), B.y + rnd(-60, 60), 20);
    this.spark(B.x, B.y, 2, 16, 'spark');
    this.corpses.push({ key: B.key, x: B.x, y: B.y, yaw: PC3.yawOf(B.ang), sc: B.sc, t: 0 });
    this.clearShocks();
    if (B.king) { this.kingDown = true; this.kingAt = (this.runT || 0) + this.t; this.eshots = []; }      // kingAt: the medal's time (the show after it does not count)
    this.boss = null;
    this.hud.boss(null);
    if (PC.audio) { if (PC.audio.bossDie) PC.audio.bossDie(); if (!B.king) PC.audio.startMusic('city'); }
    // v0.99.50 THE DEFEAT: slow motion, the boss bursts in stages, a white flash, then the win
    var X = B.x / U, Z = -B.y / U, gl = this.gfx.glow, H = B.hU || 3, cols = [PC3.COL.gold, PC3.COL.red, PC3.COL.white, PC3.COL.purple];
    this.slowT = B.king ? 1.1 : 0.5; this.shake = Math.max(this.shake, 0.5);
    var n = B.king ? 6 : 3;
    for (var k = 0; k < n; k++) this.later(k * (B.king ? 0.28 : 0.2), function () {
      var ox = (Math.random() - 0.5) * 2, oz = (Math.random() - 0.5) * 2;
      gl.burst(X + ox, H * (0.3 + Math.random() * 0.6), Z + oz, 1, 5 + Math.random() * 3, 0.5, PC3.GLOW.dot, cols[(Math.random() * 4) | 0]);
      gl.burst(X + ox, H * 0.5, Z + oz, 0.6, 4, 0.4, PC3.GLOW.star, PC3.COL.white);
      this.crumbs(B.x + ox * U, B.y - oz * U, H * 0.6, B.key, 10);
      this.shake = Math.max(this.shake, 0.4);
      if (PC.audio && PC.audio.boom) PC.audio.boom();
    });
    this.later(B.king ? 1.75 : 0.65, function () {
      for (var r = 0; r < 4; r++) gl.burst(X, 0.15 + r * 0.05, Z, 0.8, 14 + r * 5, 0.8 + r * 0.15, PC3.GLOW.ring, cols[r]);
      gl.burst(X, 8, Z, 3, 0.4, 1.4, PC3.GLOW.pillar, PC3.COL.gold, 18);
      this.hud.introFlash(0.85);
      this.hud.banner(B.name, B.king ? 'IS DOWN!' : 'BEATEN!', 'lime');
      if (B.king) { if (PC.audio) PC.audio.startMusic('city'); if (!ZN && ST && this.stageI + 1 < (PC3.tier || 1)) this.later(1.2, this.stageClear); else this.later(1.2, this.victory); }
    });
  };

  // ---- the stage clock -----------------------------------------------
  PC3.Run.prototype.director = function (dt) {
    var t = this.t;
    if (!this.portal && t >= (ZN ? this.stageLen * ZN.PORTAL_AT : ST ? this.stageLen * ST.PORTAL_AT : P3.OPEN_AT || 240)) this.openPortal();
    if (!this.cleared && !this.finalFight && t >= this.stageLen) { this.clear(); return; }
    if (ST && !this.finalFight && !this.overtime) this.stageScript(dt);
    // v0.99.53 a new RANK arrives: say so (up here, so a swarm event can't swallow it)
    if (RK && !this.overtime && !this.finalFight) {
      var rf = this.rankF();
      while (this._rk < RK.LIST.length && rf >= RK.LIST[this._rk].at) {
        var RA = RK.LIST[this._rk++];
        this.hud.banner(RA.banner, RA.sub, RA.col);
        if (PC3.sfx && PC3.sfx.horn) PC3.sfx.horn();
      }
    }
    if (this.cleared && !this.overtime && !this.finalFight) {
      this._celebrate -= dt;
      if (this._celebrate <= 0) {
        this.overtime = true;
        if (this.boss && !this.boss.dead) { this.clearShocks(); this.boss = null; if (PC.audio) PC.audio.startMusic('city'); }
        this.hud.boss(null); this.clearMarks();
        if (this.miniE) { if (this.miniE.warn) this.gfx.freeDecal(this.miniE.warn); this.miniE.dead = true; this.miniE = null; }
        if (!ST) this.spawnBoss(true);          // v0.98.0: the exponential FINAL SWARM replaces the chaser
        this.swarmEv = null;
      }
      return;
    }
    if (this.overtime) {
      this.otT += dt; this._otGold += dt;
      if (this._otGold >= S.OVERTIME.GOLD_EVERY) { this._otGold = 0; var og = this.addGold(S.OVERTIME.GOLD); this.hud.toast('+' + og + ' OVERTIME GOLD', '#f2c33c'); }
    }
    this._w = 1;                                       // v1.0.7 (a swarm's weight stayed on for the King's helpers)
    if (this.finalFight && FA.QUIET_ARENA) return;     // v0.99.65 the King's arena: no snack spawns (he calls his own)
    var te = this.te(), row = S.WAVES[Math.min(S.WAVES.length - 1, Math.floor(te / 60))];
    var ramp = this.overtime || DR ? 1 : Math.min(1, (A3.START_CROWD || 1) + (1 - (A3.START_CROWD || 1)) * this.t / (A3.CROWD_RAMP_SEC || 1));   // v0.98.1 a gentle start
    var k = (1 + (this.stats.curse || 0)) * (this.overtime && !ST ? 1.5 : 1) * TIER().spawn * (DR ? 1 : 1 + (ST ? ST.STAGE_CROWD : 0) * this.stageI) * ramp, minOn = (DR ? this.dirCrowd() : row.min) * k, live = this.enemies.length;   // v0.90.0: the FINAL SWARM is thicker
    // v0.99.72 THE DIRECTOR's crowd grows with the square of the run clock; past the live cap each snack weighs more
    var maxOn = DR ? minOn * DR.TRICKLE : row.max * k;
    var lcap = DR ? DR.LIVE_CAP * (PC3.lowPerf ? DR.LOW_PERF_CAP || 0.7 : 1) : 0;   // a struggling device draws fewer, heavier snacks
    this._w = DR ? Math.max(1, minOn / lcap) : 1;
    if (DR) { minOn = Math.min(minOn, lcap); maxOn = Math.min(maxOn, lcap); }
    if (((this.boss && !this.boss.dead) || (this.miniE && !this.miniE.dead)) && !this.overtime) { var br = ST ? ST.MINI_SLOW : S.BOSS_BREATHER; minOn *= br; maxOn *= br; }      // v1.0.7 both ends: the trickle filled it right up again
    var cap = this.overtime ? 360 : 300;
    if (ST && this.overtime) {
      // the final swarm's crowd: 2.5 more per second of swarm, capped (wiki)
      var F = ST.FINAL;
      minOn = Math.min(F.perSec * this.otT + 40, this.otT < 120 ? F.cap1 : F.cap2) * k;
      cap = this.otT < 120 ? F.cap1 : F.cap2;
    }
    if (this.swarmEv) {
      // a SWARM EVENT: normal spawns stop, the swarm snack pours in
      this.swarmEv.t -= dt;
      this._swAcc += dt * ST.SWARM_RATE;
      while (this._swAcc >= 1 && live < cap) { this._swAcc -= 1; live++; var sd = this.makeDef(this.swarmEv.tier, false); sd.spd *= 1.25; var se = this.spawnAt(sd); if (se) se.swarmEv = true; }
      for (var sr = 0; sr < 3 && live < Math.min(cap, minOn); sr++, live++) { var sd3 = this.makeDef(this.swarmEv.tier, false); sd3.spd *= 1.25; var se3 = this.spawnAt(sd3); if (se3) se3.swarmEv = true; }      // v1.0.7 never a smaller crowd than an ordinary minute
      if (this.swarmEv.t <= 0) { this.swarmEv = null; this.hud.toast('THE SWARM THINS OUT', '#a8e04a'); }
      var E0 = S.EVENTS;
      while (this._ev < E0.length && this.te() >= E0[this._ev].at) { this.event(E0[this._ev]); this._ev++; }
      this._w = 1;
      return;
    }
    if (live < minOn) {
      for (var r = 0; r < S.REFILL_PER_FRAME && live < minOn && live < cap; r++, live++) this.spawnAt(this.nextDef(row));
      this._acc = 0;
    } else {
      this._acc += dt;
      if (this._acc >= row.int / k && live < Math.min(cap, maxOn)) {
        this._acc = 0;
        for (var n = 0; n < row.per; n++) this.spawnAt(this.nextDef(row));
      }
    }
    this._w = 1;                                     // events + scripts spawn at weight 1
    var E = S.EVENTS;
    while (this._ev < E.length && te >= E[this._ev].at) { this.event(E[this._ev]); this._ev++; }
  };
  // ---- THE STAGE SCRIPT (v0.98.0): minibosses + swarm events on a clock ----
  PC3.Run.prototype.stageScript = function (dt) {
    var SCR = ZN ? ZN.SCRIPT : ST.SCRIPT, sc = SCR[Math.min(this.stageI, SCR.length - 1)];
    if (this.cityEv) return;                               // v0.99.96 a CITY EVENT is on: the giants, swarms and minibosses wait their turn
    if (this._miniRetry && this.t >= this._miniRetry) this.spawnMini();
    if (this._scT > this.t) return;
    if (this._sc < sc.length && this.t >= sc[this._sc].at * this.stageLen) {      // v1.0.7 one at a time, 5 s apart (after a city event the giant and the swarm came together)
      this._scT = this.t + 5;
      var ev = sc[this._sc++];
      if (ev.type === 'mini') this.spawnMini();
      else if (ev.type === 'swarm') {
        this.swarmEv = { t: ST.SWARM_SEC, tier: Math.min(4, ZN ? ev.tier : ev.tier + this.stageI) };      // v1.0.7 the zone script has its own tiers: they were added twice (every late swarm was the slowest snack)
        this._swAcc = 0;
        this.hud.banner(ev.tier >= 2 ? 'BIG SNACK SWARM!' : 'SNACK SWARM!', 'HOLD ON FOR ' + ST.SWARM_SEC + ' SECONDS!');
        if (PC3.sfx) PC3.sfx.horn();
        if (PC.audio && PC.audio.roar) PC.audio.roar();
      }
      else if (ev.type === 'giant') this.spawnGiant();
      else if (ev.type === 'stampede') this.spawnRollers(ZN ? ZN.STAMPEDE + (DR ? DR.STAMPEDE_ZONE * (this.stageI || 0) : 0) : 0);
    }
  };
  // ---- a GIANT (v0.99.66, the zone script; PokéBonk's ALPHA): one big, tough snack of the
  // stage's own crowd, announced; beaten, it drops a chest
  PC3.Run.prototype.spawnGiant = function () {
    var G = (ZN && ZN.GIANT) || { hp: 14, size: 2, dmg: 1.6, xp: 20, kb: 0.15 };
    var def = this.makeDef(Math.floor(Math.random() * 5), false, true);
    def.hp = Math.round(def.hp * G.hp); def.scaleK *= G.size; def.dmg = Math.round(def.dmg * G.dmg); def.xp *= G.xp; def.kb = G.kb; def.noSwarm = true;
    var e = this.spawnAt(def);
    if (!e) return null;
    e.giant = true;
    this.hud.banner('A GIANT SNACK!', 'BEAT IT FOR A CHEST', '#ff9d3b');
    if (PC3.sfx && PC3.sfx.horn) PC3.sfx.horn();
    return e;
  };
  // two minibosses a stage, drawn without repeats: BIG FRANK or the PRETZEL CRUSHER
  PC3.Run.prototype.spawnMini = function () {
    // v0.99.65: a second scripted miniboss used to replace the first in miniE while it still
    // walked (its bar and its kill reward went missing). Now it waits until the first is beaten.
    if (this.miniE && !this.miniE.dead && this.enemies.indexOf(this.miniE) >= 0) { this._miniRetry = this.t + 15; return; }
    this._miniRetry = 0;
    if (!this.miniBag.length) {
      this.miniBag = ST.MINIBOSSES.slice().concat(this.mechRig() ? ['hotplate'] : []);   // v0.99.64 HOTPLATE THE LAB WALKER joins
      for (var mb = this.miniBag.length - 1; mb > 0; mb--) { var mj = Math.floor(Math.random() * (mb + 1)), mt = this.miniBag[mb]; this.miniBag[mb] = this.miniBag[mj]; this.miniBag[mj] = mt; }
      if (!this._metMech && this.mechRig()) { this._metMech = true; this.miniBag.splice(this.miniBag.indexOf('hotplate'), 1); this.miniBag.unshift('hotplate'); }   // the run's first miniboss
    }
    var which = this.miniBag.shift();
    if (which === 'hotplate') { this.spawnMech(); return; }
    if (which === 'frank' && this.boss) which = 'crusher';
    if (which === 'frank') { this.spawnBoss(false); return; }
    // the PRETZEL CRUSHER: a giant crowned pretzel; every few seconds it rears
    // up (a red circle shows where) and SLAMS - be out of the circle or in the air
    var def = this.makeDef(4, false, true);
    var lv = Math.max(S.BOSS_HP_MIN_LEVEL, this.level);
    def.hp = Math.round(this.sdef().boss.hp * S.BOSS_HP_PER_LEVEL * lv * ST.CRUSHER_HP);
    def.scaleK = 2.8; def.spd = 62; def.dmg = 18; def.kb = 0.05; def.xp = 60; def.noSwarm = true;
    var e = this.spawnAt(def);
    if (!e) return;
    e.mini = true; e.name = this.sdef().crusher; e.slamT = 3.5;
    if (FA.MINI_SEC) { e.hp = e.maxHp = this.sizeFoe(e.maxHp, this.sdef().boss.hp * ST.CRUSHER_HP, FA.MINI_SEC); this.fairFoe(e, FA.MINI_SEC, FA.RATE_MINI || 10); }   // v0.99.65 sized to your damage
    this.miniE = e;
    this.arrive(e, 'MINIBOSS', 'GET OUT OF THE RED CIRCLE!');
    if (PC.audio && PC.audio.roar) PC.audio.roar();
  };
  // a boss / miniboss ARRIVES: the WARNING card, a red beam where it climbs out,
  // shockwave rings, a beat of slow motion, an alarm
  PC3.Run.prototype.arrive = function (b, tag, sub) {
    var X = b.x / U, Z = -b.y / U, gl = this.gfx.glow;
    this.hud.bossIntro(tag, b.name, sub);
    if (PC3.SFX && PC3.SFX.play) PC3.SFX.play('alert', { gain: 1.2 });
    gl.burst(X, 7, Z, 2.6, 0.4, 1.6, PC3.GLOW.pillar, PC3.COL.red, 16);
    gl.burst(X, 7, Z, 1.2, 0.2, 1.4, PC3.GLOW.pillar, PC3.COL.white, 16);
    for (var i = 0; i < 3; i++) this.later(0.15 + i * 0.22, function () { gl.burst(X, 0.15, Z, 0.6, 12, 0.8, PC3.GLOW.ring, PC3.COL.red); this.shake = Math.max(this.shake, 0.25); });
    this.later(0.45, function () { if (PC3.sfx && PC3.sfx.slam) PC3.sfx.slam(); });
    this.slowT = Math.max(this.slowT || 0, 0.35);
  };
  // ======================= HOTPLATE THE LAB WALKER (v0.99.64) ===============================
  // Mark: "That's cool. Let's put him in the game." The pixel mech (mech3d.js) walks in as a
  // MINIBOSS (the run's first, then in the miniboss bag). He walks at you on his real walk
  // cycle; close up he STOMPS (a GOLD circle: hop it or get out), from range he charges his
  // chest core and fires a CORE BLAST down a RED lane (step out of it). Beaten: he blows apart.
  var MECH_SC = 0.46;
  PC3.Run.prototype.mechRig = function () {
    if (this._mech !== undefined) return this._mech;
    this._mech = null;
    if (!PC3.Mech || !PC3.scene || /[?&]mech=0/.test(location.search)) return null;
    try {
      var m = PC3.Mech.build(PC3.scene, { body: '#e07a2e', trim: '#ece6d8', glow: '#52f2ff' }), car = new BABYLON.TransformNode('mechCar', PC3.scene);
      m.root.parent = car; car.scaling.setAll(MECH_SC); car.setEnabled(false); m.car = car;
      m.material.emissiveColor = new BABYLON.Color3(1, 1, 1);
      this._mech = m;
    } catch (err) { if (window.console) console.warn('mech', err); }
    return this._mech;
  };
  PC3.Run.prototype.spawnMech = function () {
    var def = this.makeDef(4, false, true), lv = Math.max(S.BOSS_HP_MIN_LEVEL, this.level);
    def.hp = Math.round(this.sdef().boss.hp * S.BOSS_HP_PER_LEVEL * lv * ST.CRUSHER_HP * 1.15);
    def.scaleK = 2.6; def.spd = 58; def.dmg = 20; def.kb = 0.02; def.xp = 70; def.noSwarm = true;
    var e = this.spawnAt(def);
    for (var sa = 0; !e && sa < 24; sa++) {                              // he must not just fail to turn up: search the ring
      var sx = this.px + Math.cos(sa * 0.2618) * 620, sy = this.py + Math.sin(sa * 0.2618) * 620;
      if (this.validSpot(sx, sy, def.r)) e = this.addEnemy(def, sx, sy);
    }
    if (!e) return;
    e.mini = true; e.mech = true; e.key = 'hotplate'; e.name = 'HOTPLATE THE LAB WALKER'; e.hU = 10.2 * MECH_SC;
    e.stompT = 3.4; e.blastT = 5.5; e.mph = 0; e.spd0 = e.spd;
    if (FA.MINI_SEC) { e.hp = e.maxHp = this.sizeFoe(e.maxHp, this.sdef().boss.hp * ST.CRUSHER_HP * 1.15, FA.MINI_SEC * (FA.MECH_K || 1.15)); this.fairFoe(e, FA.MINI_SEC * (FA.MECH_K || 1.15), FA.RATE_MINI || 10); }   // v0.99.65 sized to your damage
    this.miniE = e;
    this.arrive(e, 'MINIBOSS', 'HOP THE STOMP! DODGE THE BEAM!');
    if (PC.audio && PC.audio.roar) PC.audio.roar();
  };
  PC3.Run.prototype.mechStep = function (e, dt) {
    var dx = this.px - e.x, dy = this.py - e.y, d = Math.sqrt(dx * dx + dy * dy);
    e.stompT -= dt; e.blastT -= dt; if (e.beamT > 0) e.beamT -= dt;
    if (e.stompT <= 0.9 && !e.stompZ && !e.blastZ && d < 280) {
      e.stompT = 0.9;                                                      // v1.0.7 his clock starts with the circle (he stomped early, the hit came later)
      e.stompZ = this.zone({ shape: 'circle', x: e.x, y: e.y, r: 175, T: 0.9, jump: true, dmg: 22, kb: 650, fx: 'slam' });
      if (PC.audio && PC.audio.telegraph) PC.audio.telegraph();
    }
    if (e.stompT <= 0) { e.stompT = e.stompZ ? 3.0 + Math.random() : 0.9; if (e.stompZ) e.stompAnim = 0.4; e.stompZ = null; }
    if (e.blastT <= 1.1 && !e.blastZ && !e.stompZ && d >= 200) {
      e.blastA = Math.atan2(dy, dx); e.blastT = 1.1;
      e.blastZ = this.zone({ shape: 'rect', x: e.x, y: e.y, ang: e.blastA, len: 640, wid: 84, T: 1.1, dmg: 26, kb: 520, fx: 'fire' });
      if (PC3.SFX && PC3.SFX.play) PC3.SFX.play('lasercharge', { x: e.x, y: e.y, gain: 0.9 });
    }
    if (e.blastT <= 0) {
      if (e.blastZ) { e.beamT = 0.4; if (PC3.SFX && PC3.SFX.play) PC3.SFX.play('laser', { x: e.x, y: e.y, gain: 1 }); this.shake = Math.max(this.shake, 0.18); }
      e.blastT = e.blastZ ? 5 + Math.random() * 1.5 : 1.1; e.blastZ = null;
    }
    e.spd = e.blastZ || e.beamT > 0 || e.stompZ ? 0 : e.spd0;            // he plants his feet to stomp + to fire
    if (e.blastZ || e.beamT > 0) e.ang = e.blastA;
  };
  PC3.Run.prototype.drawMech = function (e, dt, frozen) {
    var m = this.mechRig(), G = this.gfx, t = this.t;
    if (!m) return;
    m._used = true; m.car.setEnabled(true);
    var gx = e.x / U, gz = -e.y / U, gy = PC3.groundU ? PC3.groundU(gx, gz) : 0, rise = e.spawnT > 0 ? -e.hU * (e.spawnT / RISE_T) : 0;
    var mv = e.lx === undefined ? 0 : Math.sqrt((e.x - e.lx) * (e.x - e.lx) + (e.y - e.ly) * (e.y - e.ly)); e.lx = e.x; e.ly = e.y;
    if (!frozen) e.mph += mv / U / 4.6 * 6.283;                            // the walk cycle advances with the ground he covers
    var walking = mv > 0.15 && !frozen, stomp = e.stompAnim > 0 ? (e.stompAnim -= dt, Math.sin(Math.max(0, e.stompAnim) / 0.4 * Math.PI)) : 0;
    m.car.position.set(gx, gy + rise - stomp * 0.25, gz);
    var yaw = PC3.yawOf(e.ang) + Math.PI; m.car.rotation.y = yaw;
    m.update(walking ? e.mph / 2.4 : t, walking ? 'walk' : 'idle');
    var fl = e.flash > 0;
    m.meshes.forEach(function (ms) { ms.renderOverlay = fl; ms.overlayColor = BABYLON.Color3.White(); ms.overlayAlpha = 0.55; });
    G.addShadow(e.x, e.y, 1.7);
    if (e.blastZ) {                                                       // charging: the core glows hotter
      var ck = 1 - Math.max(0, e.blastT) / 1.1, cx = e.x + Math.cos(e.blastA) * 30, cy = e.y + Math.sin(e.blastA) * 30;
      G.glow.add(cx / U, 2.9 * MECH_SC * 2, -cy / U, 0.6 + ck * 1.6, PC3.GLOW.dot, PC3.COL.cyan, 0.5 + ck * 0.5);
    }
    if (e.beamT > 0) {                                                    // the CORE BLAST down the lane
      for (var b = 0; b < 22; b++) {
        var q = b / 21, bx = e.x + Math.cos(e.blastA) * 640 * q, by = e.y + Math.sin(e.blastA) * 640 * q, hb = 3.0 - q * 2.2;      // v1.0.7 the glow adds the ground itself
       
        G.glow.add(bx / U, hb, -by / U, 1.6 + Math.sin(t * 40 + b) * 0.3, PC3.GLOW.dot, PC3.COL.cyan, 0.85);
        G.glow.add(bx / U, hb, -by / U, 0.7, PC3.GLOW.dot, PC3.COL.white, 1);
      }
    }
  };
  PC3.Run.prototype.mechBoom = function (e) {                              // beaten: he blows apart in bursts
    var X = e.x / U, Z = -e.y / U, gl = this.gfx.glow, self = this;
    for (var i = 0; i < 6; i++) this.later(i * 0.12, function () {
      var ox = (Math.random() - 0.5) * 2.5, oz = (Math.random() - 0.5) * 2.5;
      gl.burst(X + ox, 1.5 + Math.random() * 3, Z + oz, 1.2, 4.5, 0.5, PC3.GLOW.star, i % 2 ? PC3.COL.cyan : [1, 0.55, 0.2]);
      gl.burst(X + ox, 0.2, Z + oz, 0.5, 3.5, 0.6, PC3.GLOW.ring, [1, 0.6, 0.25]);
      if (PC3.SFX && PC3.SFX.play) PC3.SFX.play('boom', { x: e.x, y: e.y, gain: 0.8 });
      self.shake = Math.max(self.shake, 0.3);
    });
    for (var k = 0; k < 24; k++) { var a = Math.random() * 6.28; this.sparks.push({ kind: 'crumb', X: X, Y: 2 + Math.random() * 2, Z: Z, vx: Math.cos(a) * 9, vy: 4 + Math.random() * 6, vz: Math.sin(a) * 9, t: 0.9, col: k % 3 === 0 ? [0.25, 0.27, 0.32] : k % 3 === 1 ? [0.88, 0.48, 0.18] : [0.93, 0.9, 0.85], sz: 2 }); }
  };
  PC3.Run.prototype.crusherStep = function (e, dt) {
    e.slamT -= dt;
    var R2 = ST.CRUSHER_R || 130;
    // v0.99.57 the SLAM is a GOLD danger zone now (hop it or get out), like the bosses'
    if (e.slamT <= 0.95 && !e.slamZ) {
      e.slamZ = this.zone({ shape: 'circle', x: e.x, y: e.y, r: R2, T: 0.95, jump: true, dmg: Math.round((ST.CRUSHER_SLAM || 14) * 1.5), kb: 600, fx: 'slam', ckey: e.key });
      if (PC.audio && PC.audio.telegraph) PC.audio.telegraph();
    }
    if (e.slamT <= 0) { e.slamT = 3.2 + Math.random(); e.slamZ = null; }
  };
  // after KING FRANK on a stage that is not the tier's last: a portal onward
  PC3.Run.prototype.stageClear = function () {
    var A = this.arena || { x: this.px, y: this.py };
    this.portal = { x: A.x, y: A.y, charge: 0, next: true };
    this.hud.banner('STAGE ' + (this.stageI + 1) + ' CLEAR!', 'STEP INTO THE PORTAL FOR STAGE ' + (this.stageI + 2));
    if (PC3.sfx) PC3.sfx.stage();
    if (PC.audio && PC.audio.fanfare) PC.audio.fanfare();
  };
  // v1.0.2 what your weapons left lying about stays behind in the old zone; and the little "not again so soon" clocks start
  // over with the zone's clock (combo names, muzzle flashes and pops went quiet for minutes)
  PC3.Run.prototype.clearField = function () {
    var gfx = this.gfx, self = this;
    this.shots.length = 0; if (this.eshots) this.eshots.length = 0;
    this.puddles.forEach(function (P) { gfx.freeDecal(P.d); }); this.puddles.length = 0;
    this.weapons.forEach(function (w) { self.clearWeapon(w); });
    this._cbS = {}; this._mz = {}; this._popSfx = this._zsfx = this._dodgeT = this._pieS = this._hotToast = undefined; this.lastHurtT = 0;
  };
  PC3.Run.prototype.clearWeapon = function (w) {
    var gfx = this.gfx;
    ['turrets', 'm', 'patches', 'flying', 'walls', 'segs', 'wv', 'p', 'g', 'arcs'].forEach(function (k) { if (Array.isArray(w[k])) w[k].length = 0; });
    if (w.pend) { (w.pend.marks || []).slice(w.pend.fired).forEach(function (d) { gfx.freeDecal(d); }); w.pend = null; }
    w.v = null; w.chains = null; w.seen = 0; w.hitCd = {}; w.tg = null; w.q = 0; if (w.st) w.st = undefined;
  };
  PC3.Run.prototype.nextStage = function () {
    var D = PC3.District, gfx = this.gfx;
    this.runT += this.t;
    this.stageI++;
    this.t = 0; this.stageLen = ZN ? ZN.LENGTH : ST.LENGTHS[Math.min(this.stageI, ST.LENGTHS.length - 1)];
    this._ev = 0;
    if (ZN) { var EV0 = S.EVENTS, te0 = this.te(); while (this._ev < EV0.length && EV0[this._ev].at < te0) this._ev++; }   // the schedule runs on: no catch-up burst
    this._sc = 0; this._scT = 0; this._rk = 0; this.swarmEv = null; this.miniE = null;
    this.cleared = false; this.overtime = false; this.otT = 0; this.finalFight = false; this.arena = null; this.won = false;
    this.portal = null; this.boss = null; this.hud.boss(null); this.kingDown = false; this.kingAt = 0;
    this.clearField();
    this.enemies.length = 0; this.lobs.length = 0; this.gems.length = 0; this.chests.length = 0; this.crates.length = 0; this.sauces.forEach(function (q) { if (q.d) gfx.freeDecal(q.d); }); this.sauces.length = 0;
    this.clearMarks();
    this.hazards.forEach(function (H) { gfx.freeDecal(H.d); }); this.hazards = [];
    this.clearShocks();
    // a new stage: new terrain, new shrines, new loot
    if (this.endless) this.setStage(this.endlessStage(this.stageI));                  // v0.99.98 ENDLESS LUNCH: every course is another place
    else {
    if (D) { D.install(D.stage); this.shrines = D.makeShrines(); }
    this.makeLoot(); this.pads = {};
    if (PC3.city && PC3.city.reset) PC3.city.reset();
    if (PC3.map) PC3.map.base = PC3.map.paintBase(D ? D.R : 2);
    }
    var NMM = D && D.map && D.map();
    this.px = NMM && NMM.START ? NMM.START.x : 256; this.py = NMM && NMM.START ? NMM.START.y : 330; this.alt = 0; this.vy = 0; this.floorY = 0;
    PC3.camState.yaw = 0;
    if (PC.audio) PC.audio.startMusic('city');
  };
  // ---- STAGE INTRO: the DROP-IN (v0.99.34; v0.99.35 "more like a Megabonk
  // intro, a little more pizazz") ---------------------------------------------
  // ~3.4 s, any key / tap skips: cinema bars; the camera spins down from high
  // above the stage; the stage name SLAMS in; a beam locks onto the spawn and
  // flares; the hero falls from 24 units as a meteor (sonic-boom ring halfway);
  // IMPACT in slow motion (white flash, FOV punch, shockwave rings across the
  // ground, debris, shake); the hero's name card; GO! out of speed lines. The
  // clock, the spawns and the controls only start at GO.
  var IN = { swoop: 2.35, cardOut: 1.75, drop: 2.0, land: 2.42, card: 2.62, go: 3.0, end: 3.35, fall: 24, slow: 0.32 };
  PC3.INTRO = IN;
  PC3.Run.prototype.startIntro = function (next) {
    this.state = 'intro'; this.introT = 0; this.introNext = !!next; this.introLanded = false; this.introBoom = false;
    this.alt = IN.fall; this.vy = 0; this.moveAmt = 0; this.face = Math.PI / 2;   // facing the camera for the landing
    var C = PC3.camState;
    C.cine = true; C.yaw = -4.2; C.dist = C.max = 26; C.pitch = C.base = 1.25;
    this.camY = 0; this.slowT = 0;
    this._fov0 = PC3.playFov ? PC3.playFov(PC3.cam).fov : (PC3.cam ? PC3.cam.fov : 1);   // v0.99.65 the PLAY fov, never the lab's
    var sd = this.sdef(), T = (PC.SNACK.TIERS3D || [])[(PC3.tier || 1) - 1];
    this.zoneLook(this.stageI || 0, 0);                          // v0.99.66 the zone's time of day
    if (ZN) {
      var LK = this.lookName || '';
      if (this.endless) this.hud.intro('COURSE ' + (this.stageI + 1) + (LK ? ': ' + LK : ''), sd.name, 'ENDLESS LUNCH', this.stageI ? 'A NEW KING IS HUNGRY!' : 'BEAT THE KING TO KEEP LUNCH GOING!', 0);
      else this.hud.intro('ZONE ' + (this.stageI + 1) + ' OF ' + ZN.COUNT + (LK ? ': ' + LK : ''), sd.name, next ? 'TOUGHER SNACKS. KEEP GOING!' : (T ? 'TIER ' + (PC3.tier || 1) + ': ' + T.label : ''),
        this.stageI === ZN.COUNT - 1 ? 'THE KING WAITS AT THE END!' : 'GROW STRONG, FIND THE PORTAL!', next ? 0 : (PC3.tier || 1));
    } else
    this.hud.intro(next ? 'STAGE ' + (this.stageI + 1) : 'STAGE 1', sd.name, next ? 'TOUGHER SNACKS. KEEP GOING!' : (T ? 'TIER ' + (PC3.tier || 1) + ': ' + T.label : ''),
      next ? '' : 'GROW STRONG, THEN BEAT THE KING!', next ? 0 : (PC3.tier || 1));
    if (PC3.sfx && PC3.sfx.whoosh) PC3.sfx.whoosh();
    if (PC3.sfx && PC3.sfx.beam) PC3.sfx.beam();
    var self = this;
    this._introSkip = function () { if (self.state === 'intro' && self.introT > 0.35) self.skipIntro(); };
    document.addEventListener('pointerdown', this._introSkip);
  };
  PC3.Run.prototype.skipIntro = function () {
    if (this.state !== 'intro') return;
    if (this.introT < IN.land) { this.introT = IN.land - 0.01; this.hud.introCardOut(); }     // straight to the landing
    else { this.slowT = 0; this.introT = IN.end; }
  };
  PC3.Run.prototype.heroCol = function () {
    var id = this.heroId || 'danny';
    return id === 'mark' ? [1, 0.62, 0.16] : id === 'kevin' ? [1, 0.62, 0.23] : id === 'carlos' ? PC3.COL.purple : PC3.COL.cyan;
  };
  PC3.Run.prototype.introStep = function (dt) {
    var C = PC3.camState, t0 = this.introT, t = this.introT = t0 + dt, cam = PC3.cam;
    // the swoop: spinning down from high over the stage, round behind the hero (ease in-out)
    if (!this.introLanded) {
      var k = Math.min(1, t / IN.swoop), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      C.yaw = -4.2 * (1 - e); C.dist = C.max = 26 + (8 - 26) * e; C.pitch = C.base = 1.25 + (0.6 - 1.25) * e;
    }
    if (t0 < 0.3 && t >= 0.3 && PC3.sfx && PC3.sfx.slam) PC3.sfx.slam();          // the title SLAM
    if (t0 < IN.cardOut && t >= IN.cardOut) this.hud.introCardOut();
    if (t0 < IN.drop - 0.25 && t >= IN.drop - 0.25) this.hud.introFlash(0.35);   // the beam flares
    // the drop: a meteor out of the sky, faster and faster
    if (t < IN.drop) { this.alt = IN.fall; this.vy = 0; }
    else if (t < IN.land) {
      var f = (t - IN.drop) / (IN.land - IN.drop); this.alt = IN.fall * (1 - f * f); this.vy = -40;
      if (!this.introBoom && f > 0.45) {                                         // the sonic boom on the way down
        this.introBoom = true;
        var G0 = this.gfx.glow, hc0 = this.heroCol();
        G0.burst(this.px / U, this.alt + 1, -this.py / U, 0.5, 5, 0.4, PC3.GLOW.ring, hc0);
        G0.burst(this.px / U, this.alt + 1, -this.py / U, 0.3, 3, 0.3, PC3.GLOW.ring, PC3.COL.white);
      }
      if (cam && this._fov0) cam.fov = this._fov0 * (1 - 0.1 * f);              // tighten as he comes in
    }
    else if (!this.introLanded) this.introLand();
    if (this.introLanded && cam && this._fov0) {                                // the FOV punch, settling back
      var q = Math.max(0, t - IN.land);
      cam.fov = this._fov0 * (1 + 0.2 * Math.exp(-q * 7) * Math.cos(q * 9));
    }
    // the ground shockwaves
    if (this.introRings) {
      for (var i = 0; i < this.introRings.length; i++) {
        var R = this.introRings[i];
        R.t += dt;
        var rk = Math.min(1, R.t / R.T);
        this.gfx.placeDecal(R.d, this.px, this.py, 10 + R.R * (1 - (1 - rk) * (1 - rk)), 0.9 * (1 - rk));
      }
    }
    if (this.updateSparks) this.updateSparks(dt);
    if (t0 < IN.card && t >= IN.card) this.hud.introHero(this.heroId || 'danny', this.heroCol());
    if (t0 < IN.go && t >= IN.go) this.hud.introGo();
    if (t >= IN.end) this.endIntro();
  };
  PC3.Run.prototype.introLand = function () {
    this.introLanded = true; this.introT = Math.max(this.introT, IN.land);
    this.alt = 0; this.vy = 0; this.landT = 0.32;
    this.slowT = IN.slow;                                   // a beat of slow motion
    var X = this.px / U, Z = -this.py / U, G = this.gfx.glow, hc = this.heroCol();
    G.burst(X, 0.2, Z, 0.6, 12, 0.7, PC3.GLOW.ring, hc);
    G.burst(X, 0.2, Z, 0.4, 7, 0.7, PC3.GLOW.ring, PC3.COL.white);
    G.burst(X, 1, Z, 0.5, 3.6, 0.3, PC3.GLOW.dot, PC3.COL.white);
    G.burst(X, 8, Z, 1.8, 0.2, 0.55, PC3.GLOW.pillar, hc, 20);
    for (var i = 0; i < 16; i++) {                        // dust kicked out in a ring
      var a = i / 16 * Math.PI * 2, r = 0.8 + Math.random() * 1.2;
      G.burst(X + Math.cos(a) * r, 0.3 + Math.random() * 0.4, Z + Math.sin(a) * r, 0.5, 1.5 + Math.random(), 0.8, PC3.GLOW.dot, [0.6, 0.56, 0.5]);
    }
    for (var j = 0; j < 14; j++) { var b = Math.random() * Math.PI * 2, rr = Math.random() * 1.2; G.burst(X + Math.cos(b) * rr, 0.6 + Math.random() * 2.5, Z + Math.sin(b) * rr, 0.45, 0.05, 0.8, PC3.GLOW.star, j % 2 ? hc : PC3.COL.white); }
    if (this.crumbs) { this.crumbs(this.px, this.py, 0.3, 'pot', 10); this.crumbs(this.px, this.py, 0.3, 'toast', 8); }
    // shockwave rings racing out across the ground
    this.introRings = [{ d: this.gfx.decal('ring'), t: 0, T: 0.75, R: 300 }, { d: this.gfx.decal('ring'), t: -0.08, T: 0.6, R: 170 }];
    this.shake = 0.6;
    this.hud.introFlash(0.75);
    PC3.camState.cine = false;                            // settle into the player's own camera
    if (PC3.sfx && PC3.sfx.impact) PC3.sfx.impact(); else if (PC.audio && PC.audio.boom) PC.audio.boom();
    if (!this.introNext && PC.audio) PC.audio.startMusic('city');     // the music kicks in on the landing
  };
  PC3.Run.prototype.endIntro = function () {
    if (!this.introLanded) this.introLand();
    if (this._introSkip) { document.removeEventListener('pointerdown', this._introSkip); this._introSkip = null; }
    if (this.introRings) { var gfx = this.gfx; this.introRings.forEach(function (R) { gfx.freeDecal(R.d); }); this.introRings = null; }
    if (PC3.cam) { if (PC3.playFov) PC3.playFov(PC3.cam); else if (this._fov0) PC3.cam.fov = this._fov0; }
    this.introT = undefined; this.alt = 0; this.vy = 0; this.slowT = 0;
    this.face = -Math.PI / 2;                             // he dropped in facing us; at GO he turns up the street
    PC3.camState.cine = false;
    this.hud.introDone();
    this.state = 'play';
    this.iframes = Math.max(this.iframes || 0, 1.2);
  };
  PC3.Run.prototype.drawIntro = function (G, dt) {
    var t = this.introT, X = this.px / U, Z = -this.py / U, hb = this.hero, hc = this.heroCol();
    var base = hb.sp.position.y - hb.h * 0.5;               // place() put the feet here (terrain included)
    hb.sp.width = hb.w; hb.sp.height = hb.h;
    if (t !== undefined && t < IN.land) {
      // the beam locks on and pulses: a light that thickens, a target ring, sparks spiralling down
      var bk = Math.min(1, t / IN.drop), fl = t > IN.drop - 0.25 ? 1.25 : 1;
      G.glow.add(X, 20, Z, (0.2 + bk * 0.7) * fl, PC3.GLOW.pillar, hc, (0.25 + bk * 0.45 + Math.sin(t * 30) * 0.08) * fl, 42);
      G.glow.add(X, 20, Z, (0.08 + bk * 0.22) * fl, PC3.GLOW.pillar, PC3.COL.white, 0.55 * bk, 42);
      G.glow.add(X, 0.12, Z, 1 + bk * 2.4 + Math.sin(t * 9) * 0.15, PC3.GLOW.ring, hc, 0.3 + bk * 0.5);
      G.glow.add(X, 0.12, Z, 4.2 - bk * 2.2, PC3.GLOW.ring, PC3.COL.white, 0.3 * bk);
      for (var s = 0; s < 6; s++) { var a = t * 5 + s * 1.05, y = (16 - ((t * 11 + s * 2.7) % 16)); G.glow.add(X + Math.cos(a) * 1.1, y, Z + Math.sin(a) * 1.1, 0.4, PC3.GLOW.star, s % 2 ? hc : PC3.COL.white, 0.85); }
      if (t < IN.drop) hb.sp.isVisible = false;
      else {
        // the meteor: stretched with speed, a long bright trail, sparks shed
        hb.sp.width = hb.w * 0.72; hb.sp.height = hb.h * 1.45; hb.sp.position.y = base + hb.h * 0.72;
        G.glow.add(X, this.alt + hb.h * 0.6, Z, 1.6, PC3.GLOW.dot, hc, 0.55);
        for (var tr = 1; tr <= 8; tr++) G.glow.add(X, this.alt + hb.h + tr * 0.9, Z, 1.25 - tr * 0.12, PC3.GLOW.dot, tr % 3 ? hc : PC3.COL.white, 0.65 - tr * 0.07);
        G.glow.add(X, this.alt + hb.h + 4, Z, 0.5, PC3.GLOW.pillar, PC3.COL.white, 0.7, 8);
      }
    }
    if (this.landT > 0) {                                  // the landing squash, springing back up
      var q = 1 - this.landT / 0.32, sq = q < 0.35 ? q / 0.35 : 1 - (q - 0.35) / 0.65;
      hb.sp.width = hb.w * (1 + 0.36 * sq); hb.sp.height = hb.h * (1 - 0.34 * sq); hb.sp.position.y = base + hb.sp.height * 0.5;
      this.landT -= dt;
      if (this.landT <= 0) { hb.sp.width = hb.w; hb.sp.height = hb.h; hb.sp.position.y = base + hb.h * 0.5; }
    }
  };
  // how far into its rank schedule this stage is (a later stage runs ahead)
  PC3.Run.prototype.rankF = function () { return (this.t / (this.stageLen || 420)) + (RK ? RK.SHIFT : 0) * (this.stageI || 0); };
  // 0 = a plain snack, 1 = ARMED, 2 = SPICY: the highest rank that wins its roll
  PC3.Run.prototype.rollRank = function () {
    if (!RK) return 0;
    var f = this.rankF();
    for (var i = RK.LIST.length - 1; i >= 0; i--) {
      var R = RK.LIST[i], share = Math.max(0, Math.min(1, (f - R.at) / R.ramp)) * R.share;
      if (share > 0 && Math.random() < share) return i + 1;
    }
    return 0;
  };
  PC3.Run.prototype.pickTier = function (w) {
    var tot = 0, i;
    for (i = 0; i < w.length; i++) tot += w[i];
    var r = Math.random() * tot;
    for (i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return i; }
    return 0;
  };
  PC3.Run.prototype.event = function (ev) {
    if (ev.type === 'elite') {
      var e = this.spawnAt(this.makeDef(S.TIERS.indexOf(ev.tier), true));
      if (e) e.evo = ev.at >= S.EVO_CHEST_FROM_SEC;
      if (e) { this.hud.toast('GOLDEN SNACK!', '#f2c33c'); if (PC.audio && PC.audio.roar) PC.audio.roar(); }
    } else if (ev.type === 'ring') {
      var def = this.makeDef(S.TIERS.indexOf(ev.tier), false);
      for (var i = 0; i < ev.n; i++) this.spawnAt(def, (i / ev.n) * Math.PI * 2);
      this.hud.toast('SURROUNDED!', '#ff9ecb');
    } else if (ev.type === 'boss' && !this.boss && !ST) {
      this.spawnBoss(false);
    }
  };
  PC3.Run.prototype.clear = function () {
    this.cleared = true; this._celebrate = S.OVERTIME.CELEBRATE_SEC;
    var outlasted = this.boss && !this.boss.dead ? this.boss.name : null;
    this.hud.banner('FINAL SWARM!', this.portal ? 'RUN FOR THE BOSS PORTAL!' : (outlasted ? 'YOU OUTLASTED ' + outlasted + '!' : this.sdef().name + ' CLEARED'));
    if (PC.audio && PC.audio.fanfare) PC.audio.fanfare();
    try { localStorage.setItem('pc3d.cleared', '1'); } catch (e) {}
  };
  // DEATH CINEMATIC (Megabonk): the camera pushes in, Danny topples, all fades black
  PC3.Run.prototype.end = function (won) {
    if (this.state === 'over' || this.state === 'dying') return;
    if (won) { this.finishEnd(true); return; }
    if (PC3.RunSave) PC3.RunSave.clear();                           // v1.0.7 a lost run is lost (reloading during the fall gave it back)
    this.state = 'dying'; this.dieT = 0;
    if (PC3.SFX) PC3.SFX.play('defeat');                         // v0.99.73 game over has a sound (it was only the music slowing)
    this.hud.fade(1, 1.5);
    if (PC.audio && PC.audio.setMusicRate) PC.audio.setMusicRate(0.6);
  };
  PC3.Run.prototype.dyingStep = function (dt) {
    this.dieT += dt;
    var C = PC3.camState, k = Math.min(1, this.dieT / 1.2);
    C.cine = true;     // swoop in from wherever the player set the camera
    C.max = C.user.dist + (3.2 - C.user.dist) * k; C.base = C.user.pitch + (0.34 - C.user.pitch) * k;
    this.hero.sp.angle = -Math.min(1, this.dieT / 0.45) * Math.PI / 2;
    if (this.dieT > 1.8) this.finishEnd(false);
  };
  PC3.Run.prototype.finishEnd = function (won) {
    if (this.state === 'over') return;
    this.state = 'over';
    if (PC.audio && PC.audio.setMusicRate) PC.audio.setMusicRate(1);
    var best = 0;
    try { best = parseFloat(localStorage.getItem('pc3d.best') || '0') || 0; if (this.t > best) localStorage.setItem('pc3d.best', String(this.t)); } catch (e) {}
    try { PC.SnackProfile.save(); } catch (e2) {}
    if (PC.audio) PC.audio.startMusic(won ? 'results' : 'gameover');
    var king = won && this.finalFight, opened = 0, tier = PC3.tier || 1, total = Math.max(0, this.runT + this.t - (this.restT || 0));      // restT: resting in a beaten King's arena (ENDLESS LUNCH) is no record
   
    if (this.endless) { best = 0; PC3.Rec.get().runs++; }                             // its own board: endlessReport
    else if (PC3.Rec) { opened = PC3.Rec.commit(tier, total, king); best = PC3.Rec.cur().best[tier - 1]; }      // v0.99.90 this stage's own best (it read MAIN STREET's)
    var rep = null; try { rep = this.goalReport ? this.goalReport() : null; } catch (e3) {}
    this.hud.results({ won: won, t: total, level: this.level, kills: this.kills, gold: this.gold,
      best: Math.max(best, total), cleared: this.cleared, ot: this.otT, king: king, tier: tier, opened: opened,
      stage: this.stageI + 1, stages: this.zoneCount(), kingName: 'KING ' + this.sdef().boss.short, stageName: this.sdef().name, rep: rep, endless: this.endless ? this.endlessReport(total) : null });
  };

  // ---- LOOT (v0.89.0, Megabonk): clay POTS to smash for coins, and
  // GOLD-COST CHESTS dotted around the district; each one opened makes the
  // next one dearer. Knobs: S.LOOT3D in tuning.js.
  PC3.Run.prototype.makeLoot = function () {
    var D = PC3.District, C = PC.CHUNK, R = D ? D.R : 2, self = this;
    this.pots = {}; this.paid = []; this.chestPrice = L3.CHEST_PRICE || 12;
    if (D && D.map && D.map()) {
      // v0.99.37 (docs/MAP_DESIGN.md P9): pots where things are kept, chests in
      // open sight, from spots the generator checked against every prop
      var LK = (D.map().RC && D.map().RC.LOOT_K) || 1;                 // v0.99.60 a bigger map holds more
      var dl = D.map().dealLoot(this, Math.round(80 * LK), Math.round(40 * LK));
      this.pots = dl.pots; this.paid = dl.paid;
      return;
    }
    function farFromThings(x, y) {
      if (Math.abs(x - 256) + Math.abs(y - 300) < 220) return false;          // the start spot
      for (var i = 0; i < self.shrines.length; i++) {
        var sh = self.shrines[i];
        if (Math.abs(x - sh.x) < 130 && Math.abs(y - sh.y) < 130) return false;
      }
      if (D && D.rampHeightAt(x, y) > 0) return false;
      return true;
    }
    for (var cy = -R; cy <= R; cy++) for (var cx = -R; cx <= R; cx++) {
      var sec = D ? D.section(cx, cy) : 'downtown', list = [], open = sec === 'park' || sec === 'plaza';
      var PP = L3.POTS_PER_CHUNK || [2, 4], n = Math.round(rnd(PP[0], PP[1])) + (open ? 1 : 0);
      for (var tries = 0; tries < 30 && list.length < n; tries++) {
        var x = cx * C + rnd(30, C - 30), y = cy * C + rnd(30, C - 30);
        if (!this.validSpot(x, y, 24) || !farFromThings(x, y)) continue;
        list.push({ x: x, y: y, yaw: Math.random() * 6 });
      }
      this.pots[cx + ',' + cy] = list;
      if (Math.random() < (L3.CHEST_ODDS || 0.5)) {
        for (var t2 = 0; t2 < 30; t2++) {
          var x2 = cx * C + rnd(60, C - 60), y2 = cy * C + rnd(60, C - 60);
          if (!this.validSpot(x2, y2, 30) || !farFromThings(x2, y2)) continue;
          this.paid.push({ x: x2, y: y2, yaw: Math.random() * 6, used: false });
          break;
        }
      }
    }
  };
  PC3.Run.prototype.breakPot = function (p) {
    var LC = L3.POT_COINS || [1, 3], n = Math.round(rnd(LC[0], LC[1])), i;
    for (i = 0; i < n; i++) { var a = Math.random() * 6.28; this.dropCoin(p.x + Math.cos(a) * 14, p.y + Math.sin(a) * 14, 1); }
    var tab = L3.POT_TABLE || [], tot = 0;
    tab.forEach(function (o) { tot += o.w; });
    var r = Math.random() * tot, kind = 'none';
    for (i = 0; i < tab.length; i++) { r -= tab[i].w; if (r <= 0) { kind = tab[i].kind; break; } }
    if (kind === 'gem') this.dropGem(p.x, p.y + 10, 8 * S.GEM_VALUE);
    else if (kind !== 'none') this.dropItem(p.x, p.y + 10, kind);
    this.crumbs(p.x, p.y, 0.5, 'pot', 8);
    this.spark(p.x, p.y, 0.4, 4);
    if (PC3.sfx) PC3.sfx.pot(p.x, p.y); else if (PC.audio && PC.audio.clank) PC.audio.clank();
  };
  PC3.Run.prototype.smashPots = function (x, y, R) {
    var C = PC.CHUNK, c0 = Math.floor((x - R) / C), c1 = Math.floor((x + R) / C), r0 = Math.floor((y - R) / C), r1 = Math.floor((y + R) / C);
    for (var cy = r0; cy <= r1; cy++) for (var cx = c0; cx <= c1; cx++) {
      var list = this.pots && this.pots[cx + ',' + cy];
      if (!list) continue;
      for (var i = list.length - 1; i >= 0; i--) {
        var p = list[i], dx = p.x - x, dy = p.y - y;
        if (dx * dx + dy * dy < R * R) { this.breakPot(p); list.splice(i, 1); }
      }
    }
  };
  PC3.Run.prototype.updateLoot = function (dt) {
    // pots: smash by running into them (or sliding through), or any blast
    if (this.alt - this.floorY < 1.2 && this.floorY < 0.5) this.smashPots(this.px, this.py, this.slideT > 0 ? 44 : 30);
    // gold-cost chests
    var status = '';
    for (var i = 0; i < this.paid.length; i++) {
      var c = this.paid[i];
      if (c.used) continue;
      var dx = this.px - c.x, dy = this.py - c.y, d2 = dx * dx + dy * dy;
      if (d2 > 110 * 110 || this.alt > 0.6) continue;
      var price = this.chestPrice;
      if (c.free === undefined) c.free = this.items.key ? Math.random() < PC3.itemChance(this, 'key', 0.2) : false;
      if (c.free) price = 0;
      if (this.gold >= price) {
        status = price ? 'CHEST: ' + price + ' GOLD. STEP ON IT TO OPEN!' : 'FREE CHEST! STEP ON IT TO OPEN!';
        if (d2 < 36 * 36) {
          c.used = true;
          this.gold -= price;
          if (price) { try { PC.SnackProfile.spendGold(price); } catch (e) {} this.chestPrice += L3.CHEST_PRICE_STEP || 8; }
          else this.hud.toast('THE SKELETON KEY OPENS IT FREE!', '#b45ce8');
          this.spark(c.x, c.y, 0.8, 10, 'spark');
          this.hud.num(c.x, c.y, 1.4, '-' + price, '#f2c33c', true);
          if (PC3.sfx) PC3.sfx.pay();
          this.chestWindow('item');
          status = '';
          break;
        }
      } else status = 'CHEST: NEED ' + price + ' GOLD (YOU HAVE ' + this.gold + ')';
    }
    this._lootStatus = status;
  };

  // ---- THE BOSS PORTAL + KING FRANK (v0.90.0, Megabonk) ------------------
  // The portal opens at P3.OPEN_AT on the district edge (a tall red-purple
  // light). Stand in it to warp to the plaza arena and fight KING FRANK;
  // beat him to WIN. If the clock runs out first, the FINAL SWARM comes, and
  // the portal is still the way out.
  PC3.Run.prototype.openPortal = function () {
    var D = PC3.District, C = PC.CHUNK, best = null, bd = -1;
    var spots = D ? D.PORTALS : [{ cx: 2, cy: 0 }];
    for (var i = 0; i < spots.length; i++) {
      var x = spots[i].x !== undefined ? spots[i].x : spots[i].cx * C + 256, y = spots[i].y !== undefined ? spots[i].y : spots[i].cy * C + 256;
      var p = PC.resolveCircle(x, y, 40), dx = p.x - this.px, dy = p.y - this.py, d = dx * dx + dy * dy;
      // the farthest spot from Danny, with a little luck so it moves around
      d *= 0.6 + Math.random() * 0.8;
      if (d > bd) { bd = d; best = { x: p.x, y: p.y, charge: 0 }; }
    }
    this.portal = best;
    // v0.99.66 ZONES: zones 1 and 2 open a portal to the NEXT ZONE; zone 3's leads to the King
    if (ZN && !this.endless && this.stageI < ZN.COUNT - 1) {
      best.next = true;
      this.hud.banner('ZONE PORTAL!', 'STEP IN FOR ZONE ' + (this.stageI + 2) + ' OF ' + ZN.COUNT + ', OR STAY TO GROW STRONGER');
    } else this.hud.banner('BOSS PORTAL!', 'FOLLOW THE ARROW. STEP IN TO FACE THE KING!');
    if (PC3.sfx) PC3.sfx.portal();
    if (PC.audio && PC.audio.fanfare) PC.audio.fanfare();
  };
  PC3.Run.prototype.updatePortal = function (dt) {
    var P = this.portal;
    if (!P || (this.finalFight && !P.next) || this.won) return '';
    var dx = this.px - P.x, dy = this.py - P.y, R = P3.RADIUS || 60;
    if (dx * dx + dy * dy < R * R && this.alt < 0.6) {
      P.charge += dt / (P3.ENTER_SEC || 2);
      if (P.charge >= 1) { this.enterPortal(); return ''; }
      return (P.next ? (this.endless ? 'TO COURSE ' : ZN ? 'TO ZONE ' : 'TO STAGE ') + (this.stageI + 2) + ' ' : 'ENTERING THE BOSS PORTAL ') + Math.floor(P.charge * 100) + '%';
    }
    P.charge = Math.max(0, P.charge - dt);
    return '';
  };
  PC3.Run.prototype.enterPortal = function () {
    this.state = 'warp'; this.warpT = 0; this.warpY0 = this.alt;
    var X = this.px / U, Z = -this.py / U, gl = this.gfx.glow;
    for (var i = 0; i < 4; i++) gl.burst(X, 0.2 + i * 0.6, Z, 0.5, 6 + i * 2, 0.6 + i * 0.1, PC3.GLOW.ring, i % 2 ? PC3.COL.pink : PC3.COL.purple);
    gl.burst(X, 6, Z, 2, 0.3, 0.9, PC3.GLOW.pillar, PC3.COL.purple, 14);
    this.hud.introFlash(0.35);
    this.later(0.32, function () { this.hud.fade(1, 0.3); });
    if (PC3.sfx) { PC3.sfx.whoosh(); if (PC3.sfx.beam) PC3.sfx.beam(); }
    if (PC.audio && PC.audio.pad) PC.audio.pad();
  };
  PC3.Run.prototype.warpStep = function (dt) {
    this.warpT += dt;
    // v0.99.50: up into the vortex, spinning, sparks swirling in
    if (this.warpT < 0.5) {
      var k = this.warpT / 0.5, X = this.px / U, Z = -this.py / U;
      this.alt = (this.warpY0 || 0) + k * k * 3.2; this.face += dt * 18;
      for (var s2 = 0; s2 < 3; s2++) { var a = this.warpT * 14 + s2 * 2.1, r = 1.6 * (1 - k) + 0.3; this.gfx.glow.add(X + Math.cos(a) * r, this.alt + 0.6 + s2 * 0.4, Z + Math.sin(a) * r, 0.5, PC3.GLOW.star, s2 % 2 ? PC3.COL.pink : PC3.COL.purple, 0.9); }
    }
    if (this.warpT >= 0.5 && this.portal && this.portal.next) {
      this.nextStage();
      this.hud.fade(0, 0.6);
      this.warpT = 0.5;
      this.startIntro(true);           // v0.99.34: every stage starts with the drop-in
      return;
    }
    if (this.warpT >= 0.5 && !this.finalFight) {
      // in the dark: clear the street, move to the arena, bring out the king
      var gfx = this.gfx, i;
      this.finalFight = true;
      this.enemies.length = 0; this.lobs.length = 0;
      this.swarmEv = null; if (this.miniE && this.miniE.warn) this.gfx.freeDecal(this.miniE.warn); this.miniE = null;
      this.clearMarks();
      this.hazards.forEach(function (H) { gfx.freeDecal(H.d); }); this.hazards = [];
      this.clearShocks();
      if (this.ultStop) this.ultStop(false);                 // v1.0.2 a big move does not follow you into the arena
      this.clearField(); this.slamA = null; if (this.cityStop) this.cityStop();
      if (this.boss) { this.boss = null; this.hud.boss(null); }
      this.overtime = false;              // the chaser is gone: this is the last fight
      var A = PC3.District ? PC3.District.ARENA : { x: this.px, y: this.py };
      this.arena = { x: A.x, y: A.y, R: P3.ARENA_R || 430 };
      this._warpX = this.px; this._warpY = this.py;          // where you stepped into the portal
      this.px = A.x; this.py = A.y + 200; this.alt = 0; this.vy = 0; this.floorY = 0; this.kvx = this.kvy = 0;
      PC3.camState.yaw = 0;
      if (PC3.city) PC3.city.update(this.px, this.py, true);      // v1.0.7 the ground is there when the light comes back (it filled in tile by tile)
      // v0.99.65: coins all come with you; only the gems NEAR you do (every gem on the map used to
      // fly in at once: 11 level-ups in 5 seconds as the King arrived)
      var PR = FA.GEM_PULL_R || 1e9, kept = [];
      for (i = 0; i < this.gems.length; i++) {
        var gm = this.gems[i], gdx = gm.x - this._warpX, gdy = gm.y - this._warpY;
        if (gm.kind === 'coin' || (gm.kind === 'gem' && gdx * gdx + gdy * gdy < PR * PR)) gm.fly = true;
        if (gm.kind !== 'gem' || gm.fly) kept.push(gm);
      }
      this.gems = kept;
      this.chests.forEach(function (c, ci, L) { c.x = A.x + (ci - (L.length - 1) / 2) * 60; c.y = A.y + 300; });      // v1.0.2 chests you left come along (the arrow pointed out of the arena at them)
      this.crates.length = 0;
      this.spawnBoss(false, true);
      var B = this.boss; B.x = A.x; B.y = A.y - 160;
      this.hud.fade(0, 0.6);
      this.gfx.glow.burst(this.px / U, 2, -this.py / U, 0.5, 3, 0.7, PC3.GLOW.pillar, PC3.COL.purple, 8);
    }
    if (this.warpT >= 1.1) { this.state = 'play'; this.iframes = Math.max(this.iframes, 1.2); }
  };
  // v0.99.50 (playtest: "you can't leave the arena? Oh, I didn't know that ... it should be more
  // obvious, like a holographic wall"): a glowing red hologram ring round the king's arena
  PC3.Run.prototype.arenaWall = function () {
    var A = this.arena, sc = PC3.scene, W = this._awall;
    if (!A) { if (W) W.mesh.setEnabled(false); return; }
    var ropes = (this.stageId || 'street') === 'street', vines = this.stageId === 'park', party = this.stageId === 'suburbs', arcade = this.stageId === 'labs', slime = this.stageId === 'under';      // v0.99.85 the BROCCOLISK's is a wall of thorny vines
                                   // v0.99.84 BIG FRANK's arena is a wrestling ring: ropes, not a hologram
    if (W && (W.ropes !== ropes || W.vines !== vines || W.party !== party || W.arcade !== arcade || W.slime !== slime)) { W.mesh.dispose(); W.tex.dispose(); W.mat.dispose(); W = this._awall = null; }
    if (!W) {
      var cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
      var g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128);
      gr.addColorStop(0, 'rgba(255,90,90,0)'); gr.addColorStop(0.55, 'rgba(255,90,90,0.18)'); gr.addColorStop(0.9, 'rgba(255,120,120,0.55)'); gr.addColorStop(1, 'rgba(255,220,220,0.95)');
      g.fillStyle = gr; g.fillRect(0, 0, 512, 128);
      g.strokeStyle = 'rgba(255,160,160,0.35)'; g.lineWidth = 2;
      for (var y = 8; y < 128; y += 18) for (var x = (y / 18 % 2) * 16; x < 512; x += 32) { g.beginPath(); for (var a = 0; a < 6; a++) { var an = a * Math.PI / 3; g.lineTo(x + Math.cos(an) * 8, y + Math.sin(an) * 8); } g.closePath(); g.stroke(); }
      if (ropes) {
        g.clearRect(0, 0, 512, 128); var g2 = g.createLinearGradient(0, 40, 0, 128); g2.addColorStop(0, 'rgba(255,120,120,0)'); g2.addColorStop(1, 'rgba(255,150,130,0.35)'); g.fillStyle = g2; g.fillRect(0, 40, 512, 88);
        [[46, '#2f62c8', '#7fa4f2', '#1c3f8c'], [70, '#f7f4ef', '#ffffff', '#b9bccb'], [94, '#e2283c', '#ff8088', '#96162a']].forEach(function (rp) { g.fillStyle = rp[1]; g.fillRect(0, rp[0], 512, 9); g.fillStyle = rp[2]; g.fillRect(0, rp[0] + 1, 512, 2); g.fillStyle = rp[3]; g.fillRect(0, rp[0] + 7, 512, 2); for (var rq = 0; rq < 512; rq += 16) g.fillRect(rq, rp[0], 2, 9); });
      }
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = 'bold 22px monospace'; g.textBaseline = 'middle';
      if (vines) {
        g.clearRect(0, 0, 512, 128); var VC = ['#2f6a34', '#3f8440', '#57a04a', '#24522a'];
        for (var vi = 0; vi < 9; vi++) { g.strokeStyle = VC[vi % 4]; g.lineWidth = 9 - (vi % 3) * 2; g.beginPath(); for (var vx = 0; vx <= 512; vx += 8) g.lineTo(vx, 74 + (vi - 4) * 9 + Math.sin(vx / 512 * 6.2832 * (2 + vi % 3) + vi * 1.7) * 15); g.stroke(); }
        for (var vt = 0; vt < 150; vt++) { var vX = (vt * 73) % 512, vY = 36 + (vt * 37) % 88; if (vt % 3) { g.fillStyle = vt % 2 ? '#6cbf52' : '#4f9a3a'; g.fillRect(vX, vY, 11, 6); g.fillStyle = '#9be070'; g.fillRect(vX + 2, vY + 1, 6, 2); } else { g.fillStyle = '#f1e6c8'; g.beginPath(); g.moveTo(vX, vY); g.lineTo(vX + 5, vY - 11); g.lineTo(vX + 9, vY); g.fill(); } }
      }
      if (party) {                                                       // v0.99.86 the COLOSSUS's: an icing fence with candles and party flags
        g.clearRect(0, 0, 512, 128); var PC5 = ['#ff5fa8', '#35c0ff', '#ffd23c', '#8ad85a', '#b45ce8'];
        for (var pf = 0; pf < 16; pf++) { var fX = pf * 32; g.fillStyle = pf % 2 ? '#fff6fa' : '#ffd6e6'; g.fillRect(fX + 3, 84, 26, 44); g.beginPath(); g.arc(fX + 16, 84, 13, Math.PI, 0); g.fill(); }
        g.fillStyle = '#ff8fbf'; g.fillRect(0, 92, 512, 10); for (pf = 0; pf < 32; pf++) { g.beginPath(); g.arc(pf * 16 + 8, 102, 8, 0, Math.PI); g.fill(); if (pf % 3 === 0) g.fillRect(pf * 16 + 5, 102, 6, 16); }
        for (pf = 0; pf < 8; pf++) { var cX = pf * 64 + 28; for (var cs2 = 0; cs2 < 5; cs2++) { g.fillStyle = cs2 % 2 ? '#ffffff' : PC5[pf % 5]; g.fillRect(cX, 48 + cs2 * 8, 8, 8); } g.fillStyle = '#ff9a2e'; g.beginPath(); g.ellipse(cX + 4, 38, 5, 9, 0, 0, 6.29); g.fill(); g.fillStyle = '#fff2a8'; g.beginPath(); g.ellipse(cX + 4, 41, 2.5, 5, 0, 0, 6.29); g.fill(); }
        g.strokeStyle = '#ffffff'; g.lineWidth = 2; for (pf = 0; pf < 4; pf++) { g.beginPath(); for (var sX = 0; sX <= 128; sX += 8) g.lineTo(pf * 128 + sX, 8 + Math.sin(sX / 128 * Math.PI) * 16); g.stroke(); for (sX = 8; sX < 128; sX += 16) { var sY = 8 + Math.sin(sX / 128 * Math.PI) * 16; g.fillStyle = PC5[(sX / 16 + pf | 0) % 5]; g.beginPath(); g.moveTo(pf * 128 + sX - 6, sY); g.lineTo(pf * 128 + sX + 6, sY); g.lineTo(pf * 128 + sX, sY + 13); g.fill(); } }
      }
      if (arcade) {                                                      // v0.99.87 the BEHEMOTH's: a pinball rail with neon tubes and chasing bulbs
        g.clearRect(0, 0, 512, 128); g.fillStyle = '#3a4470'; g.fillRect(0, 92, 512, 36); g.fillStyle = '#c4cbda'; g.fillRect(0, 88, 512, 6); g.fillRect(0, 122, 512, 6);
        for (var ab = 0; ab < 32; ab++) { g.fillStyle = ab % 2 ? '#fff2a8' : '#ff8fb4'; g.beginPath(); g.arc(ab * 16 + 8, 108, 5, 0, 6.29); g.fill(); }
        for (ab = 0; ab < 8; ab++) { g.fillStyle = '#c4cbda'; g.fillRect(ab * 64 + 28, 26, 8, 64); g.fillStyle = '#ffd23c'; g.fillRect(ab * 64 + 25, 20, 14, 10); }
        [[42, '#ff3d7a', 'rgba(255,61,122,0.3)'], [62, '#5ad8ff', 'rgba(90,216,255,0.3)']].forEach(function (tb) { g.fillStyle = tb[2]; g.fillRect(0, tb[0] - 5, 512, 16); g.fillStyle = tb[1]; g.fillRect(0, tb[0], 512, 6); g.fillStyle = '#ffffff'; g.fillRect(0, tb[0] + 1, 512, 2); });
      }
      if (slime) {                                                       // v0.99.88 the GLOOP KING's: a curtain of slime dripping from a rail of bones
        g.clearRect(0, 0, 512, 128); g.fillStyle = 'rgba(110,200,60,0.55)'; g.fillRect(0, 96, 512, 32);
        for (var sl = 0; sl < 32; sl++) { var slx = sl * 16, sll = 26 + ((sl * 53) % 40); g.fillStyle = sl % 2 ? '#7fd04a' : '#6abf3a'; g.fillRect(slx, 34, 16, sll); g.beginPath(); g.arc(slx + 8, 34 + sll, 8, 0, 3.15); g.fill(); g.fillStyle = '#c4ff7a'; g.fillRect(slx + 3, 38, 3, sll - 8); g.fillStyle = '#7fd04a'; g.beginPath(); g.arc(slx + 8, 104 + (sl % 3) * 3, 11, 3.14, 0); g.fill(); }
        g.fillStyle = '#efe8d8'; g.fillRect(0, 26, 512, 9); g.fillStyle = '#c9bfa8'; g.fillRect(0, 33, 512, 3); for (sl = 0; sl < 8; sl++) { g.fillStyle = '#efe8d8'; g.beginPath(); g.arc(sl * 64 + 6, 25, 8, 0, 6.29); g.arc(sl * 64 + 6, 36, 8, 0, 6.29); g.fill(); g.fillRect(sl * 64 + 2, 34, 8, 94); }
      }
      if (!ropes && !vines && !party && !arcade && !slime) for (var tx = 20; tx < 512; tx += 256) g.fillText('ARENA SEALED', tx, 64);
      var tex = new BABYLON.DynamicTexture('arenaTex', cv, sc, true); tex.update(true); tex.hasAlpha = true; tex.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
      var mat = new BABYLON.StandardMaterial('arenaMat', sc);
      mat.diffuseTexture = tex; mat.emissiveTexture = tex; mat.opacityTexture = tex; mat.disableLighting = true; mat.backFaceCulling = true; mat.disableDepthWrite = true; mat.alpha = 0.9;
      var R = A.R / U, mesh = BABYLON.MeshBuilder.CreateCylinder('arenaWall', { height: 4, diameter: R * 2, tessellation: 72, cap: BABYLON.Mesh.NO_CAP, sideOrientation: BABYLON.Mesh.BACKSIDE }, sc);      // v1.0.1 seen from the INSIDE only: nothing of it between you and a camera that stands behind it
      mesh.material = mat; mesh.isPickable = false; mesh.alphaIndex = 999;
      tex.uScale = Math.round(R * 2 * Math.PI / 16);
      W = this._awall = { mesh: mesh, tex: tex, mat: mat, R: A.R, ropes: ropes, vines: vines, party: party, arcade: arcade, slime: slime };
    }
    W.mesh.setEnabled(true);
    W.mesh.position.set(A.x / U, 2 + (PC3.groundU ? PC3.groundU(A.x / U, -A.y / U) : 0), -A.y / U);
    var k = A.R / W.R; W.mesh.scaling.set(k, 1, k);
    W.tex.uOffset = ropes || vines || party || arcade || slime ? 0 : (this.t * 0.03) % 1;
    W.mat.alpha = ropes || vines || party || arcade || slime ? 1 : 0.75 + Math.sin(this.t * 3) * 0.12;
  };
  // keep Danny (and the king) inside the arena fence
  PC3.Run.prototype.fence = function () {
    var A = this.arena;
    if (!A) return;
    var dx = this.px - A.x, dy = this.py - A.y, d = Math.sqrt(dx * dx + dy * dy);
    if (d > A.R) { this.px = A.x + dx / d * A.R; this.py = A.y + dy / d * A.R; }
    var B = this.boss;
    if (B) { dx = B.x - A.x; dy = B.y - A.y; d = Math.sqrt(dx * dx + dy * dy); if (d > A.R - 20) { B.x = A.x + dx / d * (A.R - 20); B.y = A.y + dy / d * (A.R - 20); } }
  };
  PC3.Run.prototype.victory = function () {
    this.won = true; this.winT = P3.WIN_DELAY || 3;
    this.enemies.forEach(function (e) { e.shrinkT = 0.3; });
    this.hud.banner('YOU WON!', this.sdef().name + ' IS SAVED!');
    if (PC.audio && PC.audio.fanfare) PC.audio.fanfare();
    try { localStorage.setItem('pc3d.won', '1'); } catch (e) {}
  };

  // ---- SHRINES + SECTIONS (v0.88.0) ---------------------------------------
  // v0.89.0: m = strength (1 normal, 2 golden shrine; card rarity bonuses 0.5 to 2)
  function pc(n, m) { return Math.round(n * m); }
  var BOOSTS = [
    { id: 'dmg',  title: 'POWER',      icon: 'icon_passive_battery',  desc: function (m) { return 'Hits ' + pc(8, m) + '% harder'; },
      apply: function (st, m) { var f = 1 + 0.08 * m; st.heroDmg *= f; st.dmgMult *= f; } },
    { id: 'spd',  title: 'SPEED',      icon: 'icon_passive_shoes',    desc: function (m) { return 'Run ' + pc(8, m) + '% faster'; },
      apply: function (st, m) { var f = 1 + 0.08 * m; st.heroSpd *= f; st.spdMult *= f; } },
    { id: 'cd',   title: 'QUICKNESS',  icon: 'icon_passive_fan',      desc: function (m) { return 'Fires ' + pc(6, m) + '% faster'; },
      apply: function (st, m) { var f = 1 - 0.06 * m; st.heroCd *= f; st.cdMult *= f; } },
    { id: 'area', title: 'SIZE',       icon: 'icon_passive_servo',    desc: function (m) { return 'Blasts and swings ' + pc(10, m) + '% bigger'; },
      apply: function (st, m) { var f = 1 + 0.1 * m; st.metaArea = (st.metaArea || 1) * f; st.areaMult *= f; } },
    { id: 'hp',   title: 'HEALTH',     icon: 'icon_passive_leftovers', desc: function (m) { return '+' + pc(20, m) + ' max health'; },
      apply: function (st, m, R) { var n = pc(20, m); st.metaHp = (st.metaHp || 0) + n; st.bonusHp += n; R.maxHp += n; R.hp += n; } },
    { id: 'mag',  title: 'MAGNET',     icon: 'icon_passive_magnet',   desc: function (m) { return 'Grab from ' + pc(25, m) + '% farther'; },
      apply: function (st, m) { var f = 1 + 0.25 * m; st.metaPickup = (st.metaPickup || 1) * f; st.pickupMult *= f; } },
    { id: 'arm',  title: 'ARMOR',      icon: 'icon_passive_coat',     desc: function (m) { return 'Get hurt ' + Math.max(1, pc(1, m)) + ' less'; },
      apply: function (st, m) { var n = Math.max(1, pc(1, m)); st.metaArmor = (st.metaArmor || 0) + n; st.armor = (st.armor || 0) + n; } },
    { id: 'xp',   title: 'WISDOM',     icon: 'gem_gold',              desc: function (m) { return 'Level up ' + pc(10, m) + '% faster'; },
      apply: function (st, m) { st.growthMult = (st.growthMult || 1) * (1 + 0.1 * m); } },
  ];
  PC3.Run.prototype.updateWorld = function (dt) {
    if (this.miniE && !this.boss) {
      if (this.miniE.dead) this.miniE = null;
      else this.hud.boss(this.miniE.name, this.miniE.hp / this.miniE.maxHp, this.miniE.hp, this.miniE.maxHp);
    }
    var D = PC3.District;
    if (!D) return;
    // entering a section: say its name
    var sec = D.sectionAt(this.px, this.py);
    if (sec !== this.section && sec !== 'border') {
      if (this.section) this.hud.toast('ENTERING ' + D.SECTIONS[sec].name, D.SECTIONS[sec].col);
      this.section = sec;
    }
    // shrines
    var status = '';
    for (var i = 0; i < this.shrines.length; i++) {
      var sh = this.shrines[i];
      if (sh.used) continue;
      var dx = this.px - sh.x, dy = this.py - sh.y, d2 = dx * dx + dy * dy;
      if (sh.type === 'charge') {
        // CHARGE SHRINE: stand in the zone; stepping out resets it
        if (d2 < 72 * 72 && this.alt < 0.5) {
          var c0 = Math.floor(sh.charge * 8);
          sh.charge += dt / 3;
          if (PC3.sfx && Math.floor(sh.charge * 8) > c0) PC3.sfx.charge(sh.charge);
          status = (sh.gold ? 'GOLDEN SHRINE ' : 'CHARGING ') + Math.floor(sh.charge * 100) + '%';
          if (sh.charge >= 1) { sh.used = true; this.shrineBoost(sh); }
        } else if (sh.charge > 0) sh.charge = 0;
      } else if (d2 < 44 * 44 && this.alt < 0.5) {
        // CHALLENGE SHRINE: step on it to summon a marked horde
        sh.charge += dt / 0.8;
        status = 'SUMMONING A CHALLENGE...';
        if (sh.charge >= 1) { sh.used = true; this.startChallenge(sh); }
      } else sh.charge = 0;
    }
    this.hud.status(this._portalStatus || status || this._lootStatus || '');
  };
  PC3.Run.prototype.shrineBoost = function (sh) {
    var self = this, pool = BOOSTS.slice(), opts = [];
    for (var i = 0; i < 3; i++) {
      var b = pool.splice((Math.random() * pool.length) | 0, 1)[0];
      opts.push({ kind: 'stat', title: b.title, icon: b.icon, tag: sh.gold ? 'LEGENDARY' : '+', desc: b.desc(sh.gold ? 2 : 1), boost: b, m: sh.gold ? 2 : 1, col: sh.gold ? '#f2c33c' : null });
    }
    this.gfx.glow.burst(sh.x / U, 3, -sh.y / U, 1, 2, 0.8, PC3.GLOW.pillar, sh.gold ? PC3.COL.gold : PC3.COL.green, 8);
    if (PC3.sfx) PC3.sfx.shrine();
    if (PC.audio && PC.audio.levelup) PC.audio.levelup();
    this.state = 'cards';
    this.hud.cards(sh.gold ? 'GOLDEN SHRINE!' : 'CHARGE SHRINE!', opts, function (c) {
      c.boost.apply(self.stats, c.m, self);
      if (PC.audio && PC.audio.cardSelect) PC.audio.cardSelect();
      self.hud.closeCards();
      self.state = 'play';
      if (self.pending > 0) self.openLevelUp();
    });
  };
  PC3.Run.prototype.startChallenge = function (sh) {
    var n = 10 + Math.floor(this.te() / 120) * 2;
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, def = this.makeDef(this.pickTier(S.WAVES[Math.min(14, Math.floor(this.te() / 60))].w), false);
      def.hp = Math.round(def.hp * 2.5);
      var e = this.addEnemy(def, sh.x + Math.cos(a) * 220, sh.y + Math.sin(a) * 220);
      e.chal = sh;
    }
    sh.left = n;
    this.gfx.glow.burst(sh.x / U, 0.2, -sh.y / U, 1, 14, 0.8, PC3.GLOW.ring, PC3.COL.purple);
    this.hud.toast('CHALLENGE! DEFEAT ALL ' + n + '!', '#b45ce8');
    if (PC3.sfx) PC3.sfx.challenge();
    if (PC.audio && PC.audio.roar) PC.audio.roar();
  };

  // ---- rooftops + jump pads ---------------------------------------------
  // the roof height under a world-px point (0 = the street)
  PC3.Run.prototype.floorAt = function (x, y, fromAlt) {
    var C = PC.CHUNK, sol = (PC.chunkHits || PC.chunkSolids)(Math.floor(x / C), Math.floor(y / C)), h = 0;
    for (var i = 0; i < sol.length; i++) {
      var b = sol[i];
      if (b.kind === 'water') continue;                       // ponds: no standing on them
      if (b.float) {                                          // v0.99.60 a DECK / ROPE BRIDGE: you stand on it only if you came from above (a pad, a jump, the next plank)
        var ft = PC3.bldgFloors(b) * PC3.FLOOR_H;
        if (fromAlt !== undefined && fromAlt >= ft - 0.45 && x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) h = Math.max(h, ft);
        continue;
      }
      if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) h = Math.max(h, PC3.bldgFloors(b) * PC3.FLOOR_H);
    }
    if (PC3.District) {
      // SLOPES: walk up the ramps. v0.99.37 (Mark: "if I'm walking towards it
      // from a side ... it immediately causes me to climb it"): a ramp only
      // carries you if you are already on it or stepped on at its foot
      var rh = PC3.District.rampHeightAt(x, y);
      if (rh > 0 && (fromAlt === undefined || rh <= fromAlt + 0.45)) h = Math.max(h, rh);
    }
    return h;
  };
  // circle vs only the buildings TALLER than you (so you can walk on roofs)
  PC3.Run.prototype.resolveAt = function (x, y, r, Y) {
    var C = PC.CHUNK;
    for (var cy = Math.floor((y - r) / C); cy <= Math.floor((y + r) / C); cy++) {
      for (var cx = Math.floor((x - r) / C); cx <= Math.floor((x + r) / C); cx++) {
        var sol = (PC.chunkHits || PC.chunkSolids)(cx, cy);
        for (var i = 0; i < sol.length; i++) {
          var s = sol[i];
          if (s.float) continue;                                    // v0.99.60 walk under decks + bridges
          if (s.kind !== 'water' && PC3.bldgFloors(s) * PC3.FLOOR_H <= Y + 0.05) continue;
          var nx = Math.max(s.x, Math.min(x, s.x + s.w)), ny = Math.max(s.y, Math.min(y, s.y + s.h));
          var dx = x - nx, dy = y - ny, d2 = dx * dx + dy * dy;
          if (d2 >= r * r) continue;
          if (d2 > 0.0001) { var d = Math.sqrt(d2), push = (r - d) / d; x += dx * push; y += dy * push; }
          else {
            var l = x - s.x, rr = s.x + s.w - x, t = y - s.y, bo = s.y + s.h - y, m = Math.min(l, rr, t, bo);
            if (m === l) x = s.x - r; else if (m === rr) x = s.x + s.w + r; else if (m === t) y = s.y - r; else y = s.y + s.h + r;
          }
        }
        // v0.99.37 RAMPS from the side (docs/MAP_DESIGN.md E4): where the ramp is
        // above a step and below head height it is a wall; higher, you walk under it
        var rps = PC3.District ? PC3.District.ramps(cx, cy) : [];
        for (var ri = 0; ri < rps.length; ri++) {
          var rp = rps[ri];
          if (x < rp.x - r || x > rp.x + rp.w + r || y < rp.y || y > rp.y + rp.h) continue;
          var rh = rp.h1 * (rp.y + rp.h - y) / rp.h;
          if (rh <= Y + 0.45 || rh > Y + 1.9) continue;
          if (x > rp.x + 4 && x < rp.x + rp.w - 4 && this.floorY >= rh - 0.5) continue;      // already on it
          x = x < rp.x + rp.w / 2 ? Math.min(x, rp.x - r) : Math.max(x, rp.x + rp.w + r);
        }
      }
    }
    return { x: x, y: y };
  };
  // one jump pad per chunk, on the street beside its first building
  PC3.Run.prototype.padsOf = function (cx, cy) {
    var k = cx + ',' + cy;
    if (this.pads[k] !== undefined) return this.pads[k];
    var sol = PC.chunkSolids(cx, cy), pad = null;
    var MM = PC3.District && PC3.District.map && PC3.District.map();
    if (MM) return (this.pads[k] = MM.padAt(cx, cy));                  // v0.99.37 / v0.99.43: the map module places its pads
    if (this.stageId !== 'street') return (this.pads[k] = null);       // the park + suburbs have hills, not pads   // v0.99.37: by the tallest building, on the sidewalk
    if (sol.length && PC.hash01(cx, cy, 77) < 0.45) {                  // v0.95.0: fewer pads (not one in every block)
      var b = sol[0], x = b.x + b.w + 34, y = b.y + b.h * 0.5;
      if (this.validSpot(x, y, 24)) pad = { x: x, y: y };
    }
    return (this.pads[k] = pad);
  };
  PC3.Run.prototype.padNear = function (x, y) {
    var C = PC.CHUNK, cx = Math.floor(x / C), cy = Math.floor(y / C);
    for (var j = cy - 1; j <= cy + 1; j++) for (var i = cx - 1; i <= cx + 1; i++) {
      var p = this.padsOf(i, j);
      if (p && (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) < 26 * 26) return p;
    }
    return null;
  };

  // ---- the frame -------------------------------------------------------
  // v0.99.50 cinematic beats on the game clock: later(sec, fn)
  PC3.Run.prototype.later = function (sec, fn) { (this.fxq = this.fxq || []).push({ t: sec, fn: fn }); };
  PC3.Run.prototype.stepFx = function (dt) {
    var q = this.fxq;
    if (!q || !q.length || /^(paused|map|cards|chest|tip|suit)$/.test(this.state)) return;      // v1.0.2 a boss's next waves wait while the game does (they all came at once after a pause)
    for (var i = q.length - 1; i >= 0; i--) { q[i].t -= dt; if (q[i].t <= 0) { var f = q[i].fn; q.splice(i, 1); f.call(this); } }
  };
  PC3.Run.prototype.update = function (dt) {
    if (this.slowT > 0) { this.slowT -= dt; dt *= 0.3; }          // v0.99.35: the drop-in's slow-motion impact beat
    this.stepFx(dt);
    var I = PC3.input, st = this.stats;
    var mv = PC3.readMove();
    // v0.99.65 (Step 0): coming back from a window (cards, a chest, a shrine) gives a
    // short safe beat, so a snack standing on you cannot hit you the instant play resumes
    if (this.state === 'play' && /^(cards|chest|paused|map)$/.test(this._prevState || '')) this.iframes = Math.max(this.iframes || 0, S3_RESUME_SAFE);
    this._prevState = this.state;
    var live = this.state === 'play';
    if (live && this.hitStop > 0) { this.hitStop -= dt; live = false; }      // HIT STOP: a beat of freeze
    if (this.state === 'dying') this.dyingStep(dt);
    if (this.state === 'warp') this.warpStep(dt);
    if (this.state === 'intro') this.introStep(dt);
    if (live) {
      this.t += dt;
      // low health: the music slows and sags (Megabonk), back to normal when healed
      var mr = this.hp / this.maxHp < 0.3 ? 0.82 : 1;
      this.musRate = this.musRate === undefined ? 1 : this.musRate + (mr - this.musRate) * Math.min(1, dt * 1.5);
      if (this.hp / this.maxHp < 0.3 && PC3.sfx) { this._beat = (this._beat || 0) - dt; if (this._beat <= 0) { this._beat = 0.85; PC3.sfx.heart(); } }
      if (Math.abs(this.musRate - (this._musSet || 1)) > 0.01 && PC.audio && PC.audio.setMusicRate) { this._musSet = this.musRate; PC.audio.setMusicRate(this.musRate); }
      // move, relative to the camera
      // ---- MOVEMENT (v0.87.0, the Megabonk pass): sprint, slide, double
      // jump, rooftops you can stand on, jump pads, knockback
      var F = PC3.camFwd, Rt = PC3.camRight;
      var wx = Rt.x * mv.x + F.x * mv.y, wz = Rt.z * mv.x + F.z * mv.y;
      var spd = PC.PLAYER.SPEED * (A3.MOVE_MULT || 1) * st.spdMult;
      if (this.ultA && this.ultA.hero === 'danny') spd *= S.ULT3D.DANNY.SPEED;      // v0.99.81 giant steps
      if (this.ultA && this.ultA.hero === 'mark') spd *= S.ULT3D.MARK.SPEED;        // v0.99.91 tiny and quick
      if (this.rallyT > 0) { this.rallyT -= dt; spd *= 1.25; }                 // v0.99.58 KEVIN's RALLY
      if (this.stickyT > 0) { this.stickyT -= dt; spd *= 0.7; }                // gummy STICKY
      var GMM = PC3.District && PC3.District.map && PC3.District.map();
      if (this.cityEv && this.cityEv.id === 'rain') spd *= S.CITY3D.RAIN.SPEED;      // v0.99.96 SODA RAIN
      if (GMM && GMM.slowAt && this.alt - this.floorY < 0.3) spd *= GMM.slowAt(this.px, this.py);   // v0.99.60 wading (the river, the shallows)
      this.moveAmt = Math.sqrt(mv.x * mv.x + mv.y * mv.y);
      // v0.99.22 (Mark: "a stutter when walking and running sometimes"): with
      // stamina at 0 the sprint used to flick on and off every few frames (speed
      // 1.0 <-> 1.4x, walk <-> run frames). Now: once WINDED, no sprint until
      // stamina is back to 40%, and the speed EASES between walk and sprint.
      if (this.stam <= 0.001) this.winded = true;
      else if (this.winded && this.stam >= this.stamMax * 0.4) this.winded = false;
      var sprinting = this.moveAmt > 0.3 && !this.winded && this.slideT <= 0 &&
        (I.keys.ShiftLeft || I.keys.ShiftRight || (I.joy && this.moveAmt > 0.97));
      this.sprinting = sprinting;
      if (sprinting) this.stam = Math.max(0, this.stam - dt);
      else this.stam = Math.min(this.stamMax, this.stam + dt * 0.75);
      this.sprintK = (this.sprintK || 1) + ((sprinting ? 1.4 : 1) - (this.sprintK || 1)) * Math.min(1, dt * 9);
      spd *= this.sprintK;
      if (this.moveAmt > 0.05) this.face = Math.atan2(-wz, wx);
      var vx = this.moveAmt > 0.05 ? wx * spd : 0, vy2 = this.moveAmt > 0.05 ? -wz * spd : 0;
      // SLIDE: a fast low burst you can slip through snacks with
      if (this.slideCd > 0) this.slideCd -= dt;
      if (I.slide && this.slamTry && this.slamTry()) I.slide = false;               // v0.99.99 in the air it is the SNACK SLAM (feel3d.js)
      if (I.slide && this.slideCd <= 0) {
        this.slideT = 0.42; this.slideCd = 1.1; this.slideAng = this.face;
        if (PC.audio && PC.audio.slide) PC.audio.slide();
      }
      I.slide = false;
      if (this.slideT > 0) {
        this.slideT -= dt;
        var ss = PC.PLAYER.SPEED * (A3.MOVE_MULT || 1) * st.spdMult * 2.4;
        vx = Math.cos(this.slideAng) * ss; vy2 = Math.sin(this.slideAng) * ss;
        this.gfx.glow.burst(this.px / U, this.floorY + 0.1, -this.py / U, 0.5, 0.15, 0.35, PC3.GLOW.dot, [0.6, 0.55, 0.7]);
      }
      if (this.slamA) { vx *= 0.25; vy2 *= 0.25; }                                  // the slam goes DOWN
      var cmv = this.cityEv && this.cityMove ? this.cityMove(vx, vy2, dt) : null; if (cmv) { vx = cmv[0]; vy2 = cmv[1]; }      // v0.99.96 you skid in the soda rain
      vx += this.kvx; vy2 += this.kvy;
      this.kvx *= Math.max(0, 1 - dt * 4); this.kvy *= Math.max(0, 1 - dt * 4);
      // v0.99.24 (Mark: "jumping and running sometimes stops the running
      // movement mid air"): rising in a hop, anything lower than the hop's PEAK
      // no longer blocks you (you used to hang in front of benches, bins and
      // planters until you cleared their top). Walls, poles and anything taller
      // than the hop still block; falling, the old rule (your height) applies.
      var reachY = this.vy > 0 ? this.alt + this.vy * this.vy / (2 * GRAV * (this.gravK || 1)) : this.alt;
      // v1.0.7 in steps of 10 px: at 20 fps a slide went straight through fences and hedges
      var q = { x: this.px, y: this.py }, qn = Math.max(1, Math.min(12, Math.ceil(Math.sqrt(vx * vx + vy2 * vy2) * dt / 10)));
      for (var qi = 0; qi < qn; qi++) q = this.resolveAt(q.x + vx * dt / qn, q.y + vy2 * dt / qn, HERO_R, reachY);
      // v1.0 CLIFFS (Megabonk-style terraces): a step up more than ~0.4 units
      // blocks you unless you are high enough in the air (a double hop clears
      // one level) or you take a RAMP; stepping off a ledge drops you.
      var Dg = PC3.District;
      if (Dg && Dg.groundAt) {
        // a CLIFF is ground rising faster than 0.035 units per px (ramps: ~0.012)
        var px0 = this.px, py0 = this.py, g0 = Dg.groundAt(px0, py0), abs0 = g0 + reachY, nx = q.x, ny = q.y;   // a cliff the hop will clear does not stop you mid-air
        var steepUp = function (x, y) {
          var mdx = x - px0, mdy = y - py0, ml = Math.sqrt(mdx * mdx + mdy * mdy);
          if (ml < 0.01) return false;
          var ax = px0 + mdx / ml * 18, ay = py0 + mdy / ml * 18, ga = Dg.groundAt(ax, ay), gm = Dg.groundAt(x, y);
          var top = Math.max(ga, gm);
          return (top - g0) / 18 > 0.035 && top - g0 > 0.3 && abs0 < top - 0.1;
        };
        if (steepUp(nx, ny)) {
          if (!steepUp(nx, py0)) ny = py0;                       // slide along the cliff
          else if (!steepUp(px0, ny)) nx = px0;
          else { nx = px0; ny = py0; }
        }
        q.x = nx; q.y = ny;
        var g1 = Dg.groundAt(nx, ny), dg = g0 - g1, mv2 = Math.sqrt((nx - px0) * (nx - px0) + (ny - py0) * (ny - py0)) || 1;
        var onGround = this.alt <= this.floorY + 0.01 && this.vy <= 0;
        if ((dg > 0 && dg / mv2 > 0.035) || !onGround) this.alt = Math.max(0, this.alt + dg);   // off a ledge: fall; mid-air: keep the true height
      }
      // v0.99.23: the GROUND SPEED actually covered (units/s, smoothed) drives
      // the walk / run frame rate so the feet stay planted (no skating)
      var gsp = dt > 0 ? Math.sqrt((q.x - this.px) * (q.x - this.px) + (q.y - this.py) * (q.y - this.py)) / U / dt : 0;
      this.gSpd = (this.gSpd || 0) + (gsp - (this.gSpd || 0)) * Math.min(1, dt * 12);
      this.px = q.x; this.py = q.y;
      // v0.99.60 THE SEA; v0.99.70 a hard INVISIBLE WALL out in the water (Mark): you stop there
      // and slide along it; no push back, no rings, no message
      if (GMM && GMM.shore) {
        var sp = GMM.shore(this.px, this.py);
        if (sp) {
          this.px = sp.x; this.py = sp.y;
          var nr = Math.sqrt(sp.x * sp.x + sp.y * sp.y) || 1, out = (this.kvx * sp.x + this.kvy * sp.y) / nr;
          if (out > 0) { this.kvx -= out * sp.x / nr; this.kvy -= out * sp.y / nr; }   // knockback stops at the wall too
        }
      }
      // footsteps
      if (this.moveAmt > 0.05 && this.alt <= this.floorY + 0.01) {
        this._stepT = (this._stepT || 0) - dt * (sprinting ? 1.5 : 1);
        var wl = PC3.Water ? PC3.Water.levelAt(this.px, this.py) : null, wet = wl !== null && wl > (PC3.District && PC3.District.groundAt ? PC3.District.groundAt(this.px, this.py) : 0) + 0.12;
        if (this._stepT <= 0) {
          this._stepT = wet ? 0.36 : 0.3;
          if (wet) {                                                       // v0.99.63 WADING: a splash ring + drops round your legs, a slosh
            var wg = wl - (Dg && Dg.groundAt ? Dg.groundAt(this.px, this.py) : 0); this.gfx.glow.burst(this.px / U, wg + 0.04, -this.py / U, 0.4, 1.7, 0.35, PC3.GLOW.ring, [0.75, 0.92, 1]);
            for (var wd = 0; wd < 4; wd++) { var wa = Math.random() * 6.28; this.sparks.push({ kind: 'crumb', X: this.px / U + Math.cos(wa) * 0.25, Y: wg + 0.1, Z: -this.py / U + Math.sin(wa) * 0.25, vx: Math.cos(wa) * 2.5, vy: 2.5 + Math.random() * 2, vz: Math.sin(wa) * 2.5, t: 0.4, col: [0.8, 0.94, 1], sz: 0.8 }); }
            if (PC3.SFX && PC3.SFX.play) PC3.SFX.play('wade', { gain: 0.6 });
          } else if (PC.audio && PC.audio.step) PC.audio.step();
        }
      }
      // vertical: floors are the street (0) or the roof you stand on
      this.floorY = this.floorAt(this.px, this.py, this.alt);
      if (GMM && GMM.hurtAt && this.alt - this.floorY < 0.3) {            // v0.99.60 HOT FUDGE burns (hop over it)
        var hz = GMM.hurtAt(this.px, this.py);
        if (hz > 0) {
          this.hurt(hz);
          if (this.t - (this._hotToast || -99) > 10) { this._hotToast = this.t; this.hud.toast('HOT FUDGE! HOP OVER IT!', '#ff9d3b'); }
        }
      }
      if (PC3.MainStreet && PC3.District && PC3.District.map()) PC3.MainStreet.edgeTouch(this);   // the quarantine field, every map-module stage
      var grounded = this.alt <= this.floorY + 0.001 && this.vy <= 0;
      if (I.jump) {
        if (grounded) { this.vy = JUMP_V; this.jumps = 1; if (PC3.sfx) PC3.sfx.hop(); else if (PC.audio && PC.audio.ui) PC.audio.ui(); }
        else if (this.jumps < 2 + (this.items.propeller || 0)) {      // DOUBLE JUMP (+1 per PROPELLER HAT)
          this.vy = JUMP_V * 0.9; this.jumps++;
          if (PC3.sfx) PC3.sfx.hop2();
          this.gfx.glow.burst(this.px / U, this.alt, -this.py / U, 0.4, 2.2, 0.3, PC3.GLOW.ring, PC3.COL.white);
          if (!PC3.sfx && PC.audio && PC.audio.ui) PC.audio.ui();
        }
      }
      I.jump = false;
      // JUMP PADS: up onto the rooftops
      if (grounded && this.floorY < 0.1) {
        var pad = this.padNear(this.px, this.py);
        if (pad) {
          this.vy = 15.5; this.jumps = 1;
          this.gfx.glow.burst(pad.x / U, 2.5, -pad.y / U, 1, 1.6, 0.6, PC3.GLOW.pillar, PC3.COL.cyan, 6);
          if (!this._padTold) { this._padTold = true; this.hud.toast('JUMP PAD! LAND ON THE ROOFTOPS!', '#35d0ff'); }
          if (PC.audio && PC.audio.pad) PC.audio.pad();
        }
      }
      if (this.alt > this.floorY || this.vy > 0) {
        this.vy -= GRAV * (this.gravK || 1) * dt; if (this.slamA) this.vy = -S.FEEL3D.SLAM.SPEED; this.alt += this.vy * dt;      // gravK: the JELLO QUAKE
        if (this.alt < this.floorY && this.vy > 0) this.alt = this.floorY;   // rising over a low thing: carried over its top, the hop goes on
        else if (this.alt <= this.floorY) {
          if (this.cityEv && this.cityLand) this.cityLand(-this.vy);
          if (this.feelLand) this.feelLand(-this.vy);
          if (this.vy < -9 && PC.audio && PC.audio.land) PC.audio.land();
          if (this.vy < -9) this.gfx.glow.burst(this.px / U, this.floorY + 0.1, -this.py / U, 0.4, 2.4, 0.3, PC3.GLOW.ring, [0.7, 0.65, 0.8]);
          this.alt = this.floorY; this.vy = 0; this.jumps = 0;
        }
      } else { if (this.slamA && this.feelLand) { this.feelLand(0); this.vy = 0; this.jumps = 0; } this.alt = this.floorY; }      // v1.0.2 the hill came up to meet a slam: that is a landing too (you crawled on, still slamming)
      if (this.feelTick) this.feelTick(dt);                 // v0.99.99 squash + stretch, the slam's rest
      if (this.iframes > 0) this.iframes -= dt;
      if (this.freezeT > 0) this.freezeT -= dt;
      if (this.ultTick) this.ultTick(dt);                   // v0.99.81 THE BIG MOVES (ult3d.js)
      if (this.flavorTick) this.flavorTick(dt);             // v0.99.82 what is on the snacks wears on
      if (this.powersTick) this.powersTick(dt);             // v0.99.80 soup, lunch box, streak
      this._regen += dt;
      if (this._regen >= 1) { this._regen -= 1; if (st.regen) this.hp = Math.min(this.maxHp, this.hp + st.regen); }
      this.director(dt);
      this._flowT = (this._flowT || 0) - dt;
      if (this._flowT <= 0) { this._flowT = 0.2; this.buildFlow(); }
      this.buildHash();
      this.updateEnemies(dt);
      this.stepZones(dt);                                         // v0.99.57 every danger zone (bosses + the crusher)
      this.stepHazards(dt);
      this.updateBoss(dt);
      this.fence();
      if (this.won && (this.winT -= dt) <= 0) { this.won = false; this.finishEnd(true); return; }
      if (this.state === 'play') this.updateWeapons(dt);
      this.moons(dt);                                             // v0.99.58 CARLOS's ORBITING MOON
      this.updateShots(dt);
      this.updateLobs(dt);
      this.updateSauces(dt);
      this.updateEShots(dt);
      // ROLLER lines from the middle of a stage (every ~35 s of run time)
      if (this.te() >= 300 && !this.finalFight) { this._rollT = (this._rollT === undefined ? 8 : this._rollT) - dt; if (this._rollT <= 0) { this._rollT = 30 + Math.random() * 12; this.spawnRollers(); } }
      // v1.0.2 one thing at a time: once a step has opened a window, started a show or ended the run, the rest of them wait a frame
      if (this.state === 'play') this.updateLoot(dt);
      if (this.state === 'play') this._portalStatus = this.updatePortal(dt);
      if (this.state === 'play') this.updateWorld(dt);
      if (this.state === 'play') this.updateGems(dt);
      if (this.state === 'play') this.updateChests(dt);
      if (this.state === 'play') this.updateCrates(dt);
      this.updateRings(dt);
      this.updateSparks(dt);
    } else if (this.state !== 'play') I.jump = false;      // v1.0.2 a hop pressed in a hit's tiny freeze still happens
    if (this.hurtFlash > 0) this.hurtFlash -= dt;
    if (this.shake > 0) this.shake -= dt * 1.5;
    this.numStep(dt);
    this.draw(live || this.state === 'intro' || this.state === 'suit' ? dt : 0);
    // v0.99.67 TRAUMA SHAKE (PokéBonk): the offset grows with shake SQUARED on smooth waves, so small
    // shakes stay gentle and big ones land; no white-noise jitter
    var tr = Math.min(0.7, Math.max(0, this.shake)), sa = tr * tr * 0.55, tt = PC3.now || 0;
    var shx = sa * (Math.sin(tt * 28.6) + 0.5 * Math.sin(tt * 44.2)), shz = sa * (Math.sin(tt * 22.1 + 1.3) + 0.5 * Math.sin(tt * 37.7 + 0.7));
    var cyT = this.floorY + (this.alt - this.floorY) * 0.35 + (PC3.groundU ? PC3.groundU(this.px / U, -this.py / U) : 0);   // v0.95.0: + the terrain
    this.camY = this.camY === undefined ? cyT : this.camY + (cyT - this.camY) * Math.min(1, dt * 6);
    PC3.updateCamera(dt, this.px / U + shx, this.camY, -this.py / U + shz,
      live ? mv : null);
    if (this.feelCam) this.feelCam(dt);                                             // v0.99.99 the view widens with speed
    // see-through: fade whatever building stands between the camera and Danny
    if (PC3.city) PC3.city.fade(PC3.cam.position, this.px / U, this.alt, -this.py / U, HERO_H, dt);
    this.hud.frame(this, dt);
  };

  // ---- drawing: every model, every frame (immediate mode) ---------------
  var WHITE = null, FLASH = [2.2, 2.2, 2.2], GOLD = [1.3, 1.05, 0.45], ICE = [0.6, 0.9, 1.5], HURT = [1.8, 0.7, 0.7], ZAPT = [0.8, 1.9, 2.4];
  var SUPER = [0.85, 0.65, 1.2], GOLDCHEST = [1.4, 1.15, 0.5];
  var HEATC = [1, 1, 1];
  var GROWN = [1.18, 0.98, 0.72], GROWN2 = [1.5, 1.15, 0.6];
  var STINKS = [[0.42, 0.78, 0.24], [0.62, 0.92, 0.34], [0.34, 0.62, 0.3]], STINKC = [0.5, 0.85, 0.32], STINKG = [0.5, 1, 0.3];
  var SPICYC = [1.2, 0.62, 0.5], FLAME = [1, 0.5, 0.12], RO = { rank: 0, wpn: null, swing: 0, wcol: null };   // v0.99.53 ranks
  var ITEM_MODEL = { medkit: 'medkit', vacuum: 'vacuum', bomb: 'bomb', freeze: 'freeze', coinbag: 'coinbag' };
  // the arsenal's effects (v0.99.1; style rules in the build plan 2d)
  // v0.99.63 a lightning stroke from A to B (render units): a seeded zigzag of white zapseg strokes
  // (grown to `grow` of its length), a glow dot at each corner, `forks` branches off it
  function zr(sd, i) { var x = Math.sin(sd * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); }
  PC3.Run.prototype.boltLine = function (A, B, seed, grow, wd, col, glow, forks) {
    var M = this.models, G = this.gfx, dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.01;
    var hx = Math.sqrt(dx * dx + dz * dz) || 0.01, px = -dz / hx, pz = dx / hx;            // a sideways direction
    var n = Math.max(4, Math.round(L / 0.55)), pts = [A];
    for (var i = 1; i < n; i++) {
      var q = i / n, amp = Math.sin(q * Math.PI) * Math.min(0.6, L * 0.17), sj = (zr(seed, i) - 0.5) * 2 * amp, vj = (zr(seed, i + 50) - 0.5) * amp;
      pts.push([A[0] + dx * q + px * sj, A[1] + dy * q + vj, A[2] + dz * q + pz * sj]);
    }
    pts.push(B);
    var last = Math.max(1, Math.ceil(n * grow));
    for (i = 0; i < last; i++) this.boltSeg(pts[i], pts[i + 1], wd, glow, col, i === last - 1 ? grow * n - i : 1);
    for (var f = 0; f < forks && grow >= 1; f++) {                      // forks: 3 short strokes wandering off
      var P = pts[1 + Math.floor(zr(seed, f + 90) * (n - 1))], fa = zr(seed, f + 95) * 6.28, cur = P;
      for (var fs = 0; fs < 3; fs++) {
        var len = 0.38 - fs * 0.08, nx = [cur[0] + Math.cos(fa + (zr(seed, f * 7 + fs) - 0.5)) * len, cur[1] + (zr(seed, f * 9 + fs) - 0.6) * 0.3, cur[2] + Math.sin(fa + (zr(seed, f * 7 + fs) - 0.5)) * len];
        this.boltSeg(cur, nx, wd * 0.55, glow * 0.6, col, 1); cur = nx;
      }
    }
  };
  PC3.Run.prototype.boltSeg = function (P, Q, wd, glow, col, part) {
    var dx = (Q[0] - P[0]) * part, dy = (Q[1] - P[1]) * part, dz = (Q[2] - P[2]) * part, hz = Math.sqrt(dx * dx + dz * dz), L = Math.sqrt(hz * hz + dy * dy);
    if (L < 0.005) return;
    this.models.draw('zapseg', P[0], P[1], P[2], Math.atan2(dx, dz), -Math.atan2(dy, hz), 0, [wd, wd, L], null);
    if (glow > 0) {                                                       // the coloured halo (additive glow) round the white-hot stroke
      this.gfx.glow.add(P[0] + dx * 0.25, P[1] + dy * 0.25, P[2] + dz * 0.25, glow * Math.max(0.55, L * 0.8), PC3.GLOW.dot, col, 0.8);
      this.gfx.glow.add(P[0] + dx * 0.75, P[1] + dy * 0.75, P[2] + dz * 0.75, glow * Math.max(0.55, L * 0.8), PC3.GLOW.dot, col, 0.8);
    }
  };
  PC3.Run.prototype.drawArsenal = function (t) {
    var M = this.models, G = this.gfx, st = this.stats, i, k;
    for (i = 0; i < this.weapons.length; i++) {
      var w = this.weapons[i], ev = w.evolved;
      if (w.key === 'zap' && w.arcs) for (k = 0; k < w.arcs.length; k++) {
        // v0.99.63 (Mark: "the electricity effect is very boring"): a crisp white zigzag that STRIKES
        // out from the last snack to the next (it grows along the line), a coloured glow round it,
        // forks that branch off, sparks crawling over the snack it hit; the zigzag jumps 15 times a
        // second and the bolt flickers out
        var ac = w.arcs[k], col = ev ? PC3.COL.purple : PC3.COL.cyan, age = ac.T - ac.t, lf = ac.t / ac.T, h0 = ac.h0 === undefined ? 0.9 : ac.h0;
        var grow = Math.min(1, age / 0.07), flick = lf < 0.45 && (Math.floor(t * 30 + ac.seed) % 3 === 0);
        if (flick) continue;
        var A = [ac.x0 / U, h0, -ac.y0 / U], B = [ac.x1 / U, ac.h, -ac.y1 / U];
        this.boltLine(A, B, ac.seed + Math.floor(t * 15) * 7.3, grow, (0.1 + 0.07 * lf) * (ev ? 1.4 : 1), col, 0.9 + lf * 0.8, 3);
        if (ac.tgt && grow >= 1) {                                         // the snack it hit crackles
          var tg = ac.tgt, cr = Math.max(0.35, tg.hU * 0.45), cyT = tg.hU * 0.55;
          for (var cn = 0; cn < 3; cn++) {
            var ca = ac.seed + cn * 2.1 + Math.floor(t * 20) * 1.7;
            this.boltLine([tg.x / U + Math.cos(ca) * cr, cyT + Math.sin(ca * 1.3) * cr * 0.8, -tg.y / U + Math.sin(ca) * cr], [tg.x / U + Math.cos(ca + 2.2) * cr, cyT + Math.cos(ca) * cr * 0.6, -tg.y / U + Math.sin(ca + 2.2) * cr], ca, 1, 0.04, col, 0.35, 0);
          }
        }
      }
      if (w.key === 'grease' && w.segs) for (k = 0; k < w.segs.length; k++) {
        var sg = w.segs[k], life = Math.min(1, sg.t * 2), fl = 0.7 + Math.sin(t * 14 + sg.seed) * 0.2;
        M.draw('flame', sg.x / U, 0, -sg.y / U, sg.seed, 0, 0, [fl * life * (ev ? 1.4 : 1), (0.8 + Math.sin(t * 11 + sg.seed * 2) * 0.3) * life * (ev ? 1.5 : 1), fl * life], null);
        G.glow.add(sg.x / U, 0.3, -sg.y / U, w.segR * st.areaMult * 2.3 / U * life, PC3.GLOW.dot, ev ? PC3.COL.red : [1, 0.55, 0.15], 0.45);
      }
      if (w.key === 'vortex' && w.v) {
        var V = w.v, R = w.radius * st.areaMult * 1.15 / U, f = Math.min(1, V.t * 3);
        M.draw('vortex', V.x / U, 0.6, -V.y / U, V.spin, 0, 0, (ev ? 1.5 : 1.1) * f, null);
        G.glow.add(V.x / U, 0.1, -V.y / U, R * 2, PC3.GLOW.ring, PC3.COL.purple, 0.5 * f);
        for (k = 0; k < 10; k++) {
          var ra = V.spin * 1.3 + k * 0.628, rr = R * (1 - ((t * 0.8 + k * 0.1) % 1));
          G.glow.add(V.x / U + Math.cos(ra) * rr, 0.4 + k * 0.05, -V.y / U + Math.sin(ra) * rr, 0.45, PC3.GLOW.dot, k % 2 ? PC3.COL.pink : PC3.COL.purple, 0.8 * f);
        }
      }
      if (w.key === 'skillet' && w.flash > 0 && w.flashA) {
        // a white-hot crescent slash, fading
        var Rr = w.reach * st.areaMult * 1.25, fk = w.flash / 0.2;
        w.flashA.forEach(function (aa) {
          for (var m = 0; m <= 12; m++) {
            var sa2 = aa - w.halfArc + (w.halfArc * 2) * m / 12;
            G.glow.add((this.px + Math.cos(sa2) * Rr * 0.85) / U, 0.9, -(this.py + Math.sin(sa2) * Rr * 0.85) / U, 0.9 * fk + 0.2, PC3.GLOW.dot, m % 3 ? PC3.COL.white : (ev ? PC3.COL.red : PC3.COL.gold), 0.9 * fk);
          }
        }, this);
      }
      if (w.key === 'espresso' && w.charge > 0.05) {
        // the charge: a tightening gold ring + gathering motes
        G.glow.add(this.px / U, 0.15, -this.py / U, 2.6 - w.charge * 1.4, PC3.GLOW.ring, PC3.COL.gold, 0.25 + w.charge * 0.6);
        for (k = 0; k < 4; k++) { var ma = t * 4 + k * 1.57, md = 1.1 * (1 - w.charge) + 0.3; G.glow.add(this.px / U + Math.cos(ma) * md, 1, -this.py / U + Math.sin(ma) * md, 0.3 + w.charge * 0.3, PC3.GLOW.dot, PC3.COL.gold, 0.9); }
      }
      if (w.key === 'microwave' && w.waves) {
        // v0.99.58 the MICROWAVE BLAST: three wavy heat arcs roll out across its fan
        for (k = w.waves.length - 1; k >= 0; k--) {
          var wv = w.waves[k], wk = (this.t - wv.b) / 0.38;
          if (wk > 1) { w.waves.splice(k, 1); continue; }
          for (var arc3 = 0; arc3 < 3; arc3++) {
            var rk = wk - arc3 * 0.16;
            if (rk <= 0 || rk > 1) continue;
            var ar = wv.R * rk, steps = Math.max(5, Math.round(wv.ha * ar / 14));
            for (var as2 = 0; as2 <= steps; as2++) {
              var aa2 = wv.dir - wv.ha + 2 * wv.ha * as2 / steps, wob = Math.sin(as2 * 1.7 + t * 30) * 4;
              G.glow.add((this.px + Math.cos(aa2) * (ar + wob)) / U, this.alt + 0.7, -(this.py + Math.sin(aa2) * (ar + wob)) / U, 0.55 + rk * 0.3, PC3.GLOW.dot, arc3 === 1 ? [1, 0.45, 0.6] : ev ? [1, 0.6, 1] : [1, 0.6, 0.25], (1 - rk) * 0.9);
            }
          }
        }
      }
      if (w.key === 'fridge' && w.walls) for (k = 0; k < w.walls.length; k++) {
        var wl = w.walls[k], len = w.length * st.areaMult / U, pp = wl.pop > 0 ? 1 + wl.pop * 2 : 1;
        if (wl.t < 1 && Math.floor(t * 12) % 2) continue;
        M.draw('fridge', wl.x / U, 0, -wl.y / U, PC3.yawOf(wl.ang) + Math.PI / 2, 0, 0, [len, 1.3 * pp, 1], ev ? [0.8, 0.95, 1.3] : null);
        G.glow.add(wl.x / U, 0.1, -wl.y / U, len * 1.3, PC3.GLOW.ring, PC3.COL.cyan, 0.3);
      }
      if (w.key === 'drone' && w.d) for (k = 0; k < w.d.length; k++) {
        var dr = w.d[k];
        M.draw('drone', dr.x / U, 1.9 + Math.sin(t * 4 + k) * 0.12, -dr.y / U, t * 9, 0, 0, ev ? 1.4 : 1.1, ev ? [1.3, 0.8, 1.4] : null);
        G.glow.add(dr.x / U, 1.85, -dr.y / U, 0.6, PC3.GLOW.dot, PC3.COL.cyan, 0.5);
        G.addShadow(dr.x, dr.y, 0.25);
      }
    }
  };
  PC3.Run.prototype.draw = function (dt) {
    var M = this.models, G = this.gfx, i, frozen = this.freezeT > 0, t = this.t;
    PC3.Inst.beginFrame();
    var SS = PC3.SnackSprites && PC3.SnackSprites.on ? PC3.SnackSprites : null;   // v0.99.66 sprite snacks
    if (SS) SS.beginFrame();
    G.beginShadows();
    G.glow.begin();
    G.glow.step(dt);
    // snacks
    var MR = this._mech; if (MR) { if (!MR._used) MR.car.setEnabled(false); MR._used = false; }   // no HOTPLATE drawn last frame: hide his rig
    for (i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      if (e.dead) continue;
      if (e.piggy) { this.drawPiggy(e, dt, t); continue; }
      if (e.mech) { this.drawMech(e, dt, frozen); continue; }          // v0.99.64 HOTPLATE: his own rig, not a snack model
      if (e.iceT > 0) e.iceT -= dt;
      var col = e.flash > 0 ? FLASH : frozen || e.iceT > 0 ? ICE : e.elite || e.mini ? GOLD : e.swarm ? SUPER : WHITE;
      if (col === WHITE && e.heat > 0 && t - e.heatAt < 3) {          // v0.99.58 COOKING in the microwave: hotter each pulse
        var hf = Math.min(1, e.heat / (e.heatMax || 3)); HEATC[0] = 1 + 0.45 * hf; HEATC[1] = 1 - 0.35 * hf; HEATC[2] = 1 - 0.5 * hf; col = HEATC;
      }
      var rise = e.spawnT > 0 ? -e.hU * (e.spawnT / RISE_T) : 0;
      if (e.fl && col === WHITE && this.flavorTint) col = this.flavorTint(e) || WHITE;      // v0.99.82 its flavor shows
      if (e.shockT > 0) {                                     // v0.99.50 ZAPPED: an electric flicker and a jitter
        e.shockT -= dt;
        if (Math.floor(t * 30) % 2) col = ZAPT;
        rise += (Math.random() - 0.5) * 0.12;
      }
      if (e.shrinkT > 0) e.shrinkT -= dt;
      if (e.growT > 0) e.growT -= dt;
      if (e.grw > 0 && col === WHITE) col = e.grw >= (e.grwN || 3) - 1 && Math.floor(t * 12) % 2 ? GROWN2 : GROWN;       // v0.99.91 GROWN: warm, and it blinks when the next hit pops it
      // v0.99.5 roles: rollers tumble, flyers hover at head height, tanks wear a helmet, shooters glow before they fire
      if (e.beh === 'roll') {
        M.draw(e.key, e.x / U, 0.42, -e.y / U, PC3.yawOf(Math.atan2(e.rvy, e.rvx)), e.spin || 0, 0, 1.25, col);
        G.addShadow(e.x, e.y, 0.5);
        G.glow.add((e.x - e.rvx * 0.05) / U, 0.2, -(e.y - e.rvy * 0.05) / U, 0.9, PC3.GLOW.dot, [0.7, 0.6, 0.5], 0.35);
        continue;
      }
      var fly = e.beh === 'fly' ? e.flyH + Math.sin(t * 4 + e.id) * 0.15 : 0, ro = null;
      // v0.99.68 TERRACES: a snack that reaches a ledge HOPS up (or drops down) it on an arc instead
      // of sliding up the wall (PokéBonk's auto-hop); drawn only, its feet land on the new ground
      if (PC3.groundU && e.beh !== 'fly') {
        var gNow = PC3.groundU(e.x / U, -e.y / U);
        if (e.gPrev !== undefined && Math.abs(gNow - e.gPrev) > 0.5 && !(e.hopT > 0)) { e.hopT = 0.38; e.hopFrom = e.gPrev - gNow; }
        e.gPrev = gNow;
        if (e.hopT > 0) { e.hopT -= dt; var hp = 1 - Math.max(0, e.hopT) / 0.38; fly += e.hopFrom * (1 - hp) + Math.sin(hp * Math.PI) * (0.5 + Math.max(0, -e.hopFrom) * 0.25); }
      }
      if (e.evY > 0) fly += e.evY;                                              // v0.99.96 tossed up by the JELLO QUAKE
      if (e.rank) {
        // v0.99.53 RANKED: hold the kitchen weapon, raise it and strike when close
        var rdx = this.px - e.x, rdy = this.py - e.y, near = rdx * rdx + rdy * rdy < 110 * 110 ? 1 : 0;
        e.swk = (e.swk || 0) + (near - (e.swk || 0)) * Math.min(1, dt * 6);
        RO.rank = e.rank; RO.wpn = e.wpn; RO.wcol = col; RO.swing = e.swk * (0.55 + 0.45 * Math.sin(t * 9 + e.id));
        ro = RO;
        if (e.rank === 2) {                                   // SPICY: red hot, with a flame on top
          if (col === WHITE) col = SPICYC;
          if (e.spawnT <= 0) {
            var fw = 0.55 * e.sc, fh = (0.85 + Math.sin(t * 13 + e.id) * 0.22) * e.sc;
            M.draw('flame', e.x / U, rise + e.hU * 0.93, -e.y / U, t * 2 + e.id, 0, 0, [fw, fh, fw], null);
            G.glow.add(e.x / U, rise + e.hU * 1.05, -e.y / U, 0.9 + Math.sin(t * 17 + e.id * 3) * 0.2, PC3.GLOW.dot, FLAME, 0.6);
          }
        }
      }
      if (e.key === 'slinger') {                              // v0.99.51 the PIZZA MAGE floats on a sparkle
        fly = 0.4 + Math.sin(t * 3 + e.id) * 0.12;
        if (e.spawnT <= 0) G.glow.add(e.x / U, rise + fly - 0.15, -e.y / U, 0.55 + Math.sin(t * 9 + e.id) * 0.15, PC3.GLOW.dot, PC3.COL.purple, 0.55);
      }
      if (SS && SS.has(e.mk || e.key)) {
        // v0.99.66 a PIXEL SPRITE (PokéBonk's crowd): a warm hit tint that fades, a squash pop, outlines on elites / giants
        e.sph = (e.sph === undefined ? Math.random() * 5 : e.sph) + dt * (0.6 + (e.spd || 80) / 160);
        e.hitT = e.flash > 0 ? 1 : Math.max(0, (e.hitT || 0) - dt * 6);
        var tintC = col === FLASH || col === WHITE ? null : col;
        SS.add(e.mk || e.key, { x: e.x, y: e.y, alt: rise + fly, ang: e.ang, sc: e.sc * (e.growT > 0 ? 1 + e.growT * 0.9 : 1), ph: e.sph, moving: frozen || e.spawnT > 0 || e.holdT > 0 || this.state === 'suit' ? 0 : 1,
          col: e.armor && !tintC ? [0.85, 0.85, 0.9] : tintC, flash: e.hitT, squash: e.hitT * 0.6 + (e.shrinkT > 0 ? e.shrinkT * 1.1 : 0) + (e.evSq || 0) + (e.slipT > 0 && e.holdT > 0 && !(e.hopT > 0) ? 0.55 : 0),
          outline: e.giant || e.mini ? 2 : e.elite ? 1 : 0 });
        // v0.99.87 THE BIG GUMMY WORM: a sprite head with its striped body slithering behind it (Mark: it slithers)
        var WM = (e.mk || e.key) === 'frosting' && SS.has('wormseg') ? M.snack.frosting.worm : null;
        if (WM && e.spawnT <= 0) {
          var wmv = frozen || e.holdT > 0 ? 0 : 1, wq = e.sph * 7, wdx = Math.cos(e.ang), wdy = Math.sin(e.ang);
          for (var wg = 1; wg <= WM.n; wg++) {
            var wgs = e.sc * (1 - wg * 0.055), wwv = wq - wg * 0.85, wlt = Math.sin(wwv) * 0.62 * e.sc * Math.min(1, wg / 2.5) * (0.5 + 0.5 * wmv) * U, wbk = (0.1 + wg * WM.gap * 0.78) * e.sc * U;
            SS.add('wormseg', { x: e.x - wdx * wbk - wdy * wlt, y: e.y - wdy * wbk + wdx * wlt, alt: rise + fly + (0.12 * Math.min(4, wg) * 0.4 + Math.max(0, Math.sin(wwv + 1.6)) * 0.42) * e.sc * (0.4 + 0.6 * wmv) * (1 - wg / 14), ang: 0, sc: wgs, frame: (wg - 1) % 5, col: tintC, flash: e.hitT, outline: e.giant || e.mini ? 2 : e.elite ? 1 : 0 });
          }
        }
        // v0.99.85 an ARMED sprite really holds its fork (the banner said so, the sprites came empty-handed):
        // at its right side, leaning forward, raised and brought down when it is close
        if (ro && ro.wpn && e.spawnT <= 0 && !WM) {
          var wca = Math.cos(e.ang), wsa = Math.sin(e.ang), wof = e.hU * 0.46 * U, wfw = e.hU * 0.16 * U;
          M.draw(ro.wpn, (e.x - wsa * wof + wca * wfw) / U, rise + fly + e.hU * (0.34 + 0.2 * ro.swing) + Math.abs(Math.sin(e.sph * 12)) * 0.05, -(e.y + wca * wof + wsa * wfw) / U, PC3.yawOf(e.ang), 0.35 - 0.9 * e.swk + 1.7 * (e.swk - ro.swing), 0, e.sc * 1.7, col === SPICYC ? null : col);
        }
      } else
      M.snackDraw(e.mk || e.key, e.x, e.y, rise + fly, PC3.yawOf(e.ang), e.sc, e.beh === 'fly' ? t * 30 + e.id : e.ph, frozen || e.spawnT > 0 || e.holdT > 0 ? 0 : 1, e.armor && col === WHITE ? [0.85, 0.85, 0.9] : col, e.shrinkT > 0 ? e.shrinkT * 1.1 : 0, ro);
      if (e.armor) M.draw('helmet', e.x / U, rise + e.hU * 0.92, -e.y / U, PC3.yawOf(e.ang), 0, 0, e.sc * 0.8, null);
      if (e.key === 'stinky' && e.spawnT <= 0) for (var sk = 0; sk < 2; sk++) { var su = (t * 0.7 + e.id * 0.37 + sk * 0.5) % 1; M.draw('puff', (e.x + Math.sin(t * 2 + sk * 3 + e.id) * 7) / U, e.hU * 0.95 + su * 0.9, -e.y / U, t + sk, 0, 0, (0.34 + su * 0.3) * (1 - su * 0.55), STINKC); }      // the smell coming off it
      if (e.aim) G.glow.add(e.x / U, e.hU * 0.8, -e.y / U, 1.2 + Math.sin(t * 25) * 0.3, PC3.GLOW.dot, PC3.COL.gold, 0.7);
      if (e.elite || e.mini) M.draw('crown', e.x / U, rise + e.hU + 0.3 + Math.sin(t * 3 + e.id) * 0.05, -e.y / U, t * 1.2, 0, 0, 0.9, null);
      if (e.spawnT <= 0) G.addShadow(e.x, e.y, e.r / U * 1.3);
    }
    if (this.eshots) for (i = 0; i < this.eshots.length; i++) {
      var eb = this.eshots[i], ebl = Math.sqrt(eb.vx * eb.vx + eb.vy * eb.vy) || 1;
      if (eb.stink) for (var sc3 = 0; sc3 < 5; sc3++) { var sa3 = t * 3.2 + sc3 * 1.257, sr3 = sc3 ? 0.3 : 0; M.draw('puff', eb.x / U + Math.cos(sa3) * sr3, 0.9 + Math.sin(sa3 * 1.3) * sr3 * 0.8, -eb.y / U + Math.sin(sa3) * sr3, sa3, 0, 0, (sc3 ? 0.46 : 0.62) + Math.sin(t * 9 + sc3) * 0.06, STINKS[sc3 % 3]); }      // v0.99.89 a rolling cloud of stink
      else M.draw(eb.big ? 'bshot' : 'eblob', eb.x / U, 0.8, -eb.y / U, t * 6, t * 4, 0, eb.big ? 1.6 : 1.3, eb.tint || null);
      for (var et = 1; et <= 3; et++) G.glow.add((eb.x - eb.vx / ebl * et * 8) / U, 0.8, -(eb.y - eb.vy / ebl * et * 8) / U, 0.55 - et * 0.1, PC3.GLOW.dot, eb.gcol || PC3.COL.gold, 0.7 - et * 0.15);
      G.addShadow(eb.x, eb.y, 0.2);
    }
    if (this.stickyT > 0) G.glow.add(this.px / U, 0.2, -this.py / U, 1.4, PC3.GLOW.ring, PC3.COL.pink, 0.6);
    for (i = 0; i < this.corpses.length; i++) {
      var c = this.corpses[i];
      if (SS && SS.has(c.key)) { SS.add(c.key, { x: c.x, y: c.y, alt: 0, ang: c.ang || 0, sc: c.sc, flash: 1 - c.t / 0.35, dissolve: Math.min(1, c.t / 0.35), squash: 0.3 * (1 - c.t / 0.35) }); continue; }   // v0.99.66 the pixel DISSOLVE
      M.snackDraw(c.key, c.x, c.y, 0, c.yaw, c.sc, 0, 0, FLASH, Math.min(1, c.t / 0.22));
    }
    var B = this.boss;
    if (B && !B.dead) {
      // v0.99.84 a boss standing between you and the camera used to fill the whole screen: he turns invisible for
      // that moment (his shadow and a red ring stay, so you know he is right behind you)
      var bcp = PC3.cam && PC3.cam.position, bHid = false;
      if (bcp && B.alt < 6) {
        var bhx = this.px / U - bcp.x, bhz = -this.py / U - bcp.z, bhl = Math.sqrt(bhx * bhx + bhz * bhz) || 1, bax = B.x / U - bcp.x, baz = -B.y / U - bcp.z, bal = (bax * bhx + baz * bhz) / bhl;
        bHid = bal < bhl - 0.9 && bal > -B.r / U - 0.5 && Math.abs(bax * bhz - baz * bhx) / bhl < B.r / U + 0.7;
      }
      this._bossHid = bHid;
      if (B.blobs) { for (var gb = 0; gb < B.blobs.length; gb++) { var GB = B.blobs[gb]; M.snackDraw('gloop', GB.x, GB.y, GB.alt || 0, PC3.yawOf(Math.atan2(this.py - GB.y, this.px - GB.x)), B.sc * 0.42, t * 6 + gb, 0, B.king ? GOLD : B.flash > 0 ? HURT : WHITE, 0, this.bossPose(B, t)); G.addShadow(GB.x, GB.y, 1.1); M.draw('crown', GB.x / U, (GB.alt || 0) + B.hU * 0.42 + 0.35, -GB.y / U, t + gb, 0, 0, 1.0, null); } }
      else if (B.under) { var bmw = 2.6 + Math.sin(t * 22) * 0.12; M.draw('dirtmound', B.x / U, 0, -B.y / U, t * 3, 0, 0, [bmw, bmw * (0.8 + Math.sin(t * 17) * 0.1), bmw], null); }
      else if (bHid) { G.addShadow(B.x, B.y, B.r / U * 1.4); G.glow.add(B.x / U, 0.25, -B.y / U, B.r / U * 3.4, PC3.GLOW.ring, PC3.COL.red, 0.9); }
      else {
      M.snackDraw(B.key, B.x, B.y, B.alt, PC3.yawOf(B.ang), B.sc, B.ph, B.mv === undefined ? 1 : Math.min(1, B.mv),
        B.flash > 0 ? HURT : B.super ? SUPER : B.king ? (B.fury ? [1.5, 0.85, 0.5] : GOLD) : B.fury ? [1.35, 0.8, 0.75] : WHITE, 0, this.bossPose(B, t));
      G.addShadow(B.x, B.y, B.r / U * 1.4);
      }
      if (!bHid && !B.under) M.draw('crown', B.x / U, B.alt + B.hU + 0.5 + Math.sin(t * 2) * 0.08, -B.y / U, t * 0.8, 0, 0, B.king ? 2.8 : 1.8, null);
      if (B.st === 'dizzy') for (var ds = 0; ds < 4; ds++) {
        var da = t * 5 + ds * Math.PI / 2;
        G.glow.add(B.x / U + Math.cos(da) * 1.1, B.hU + 0.2, -B.y / U + Math.sin(da) * 1.1, 0.7, PC3.GLOW.star, PC3.COL.gold, 1);
      }
      if (B.st === 'windup' || B.st === 'spray' || B.st === 'summon' || B.st === 'spiral' || B.st === 'fan' || B.st === 'roots') G.glow.add(B.x / U, B.hU * 0.5, -B.y / U, B.hU * 1.3, PC3.GLOW.dot, B.st === 'summon' ? PC3.COL.pink : B.st === 'roots' ? PC3.COL.green : B.st === 'spiral' ? (SPIRAL[B.key] || SPIRAL.frank)[1] : PC3.COL.red, 0.5 + Math.sin(t * 20) * 0.2);
    }
    this.drawBossFx(dt, t);                                       // v0.99.57 the boss attacks you can SEE coming
    // shots
    for (i = 0; i < this.shots.length; i++) {
      var s = this.shots[i], sl2 = Math.sqrt(s.vx * s.vx + s.vy * s.vy) || 1;
      var ssc = (s.sc || (s.evo ? 1.8 : 1)) * 1.3, dirY = PC3.yawOf(Math.atan2(s.vy, s.vx));   // v0.99.50: player shots 30% bigger
      // v0.99.1: pointy shots fly nose-first, the cutter spins flat, candies tumble
      if (s.kind === 'grow') M.draw('growball', s.x / U, s.alt, -s.y / U, s.spin, s.spin * 0.7, 0, ssc * (1 + Math.sin(t * 22 + s.spin) * 0.12), null);
      else if (s.kind === 'cutter') M.draw('cutter', s.x / U, s.alt, -s.y / U, s.spin * 2.5, 0, 0, ssc, null);
      else if (s.kind === 'sprinkle' || s.kind === 'icebolt' || s.kind === 'spike' || s.kind === 'coffee') M.draw(s.kind, s.x / U, s.alt, -s.y / U, dirY, 0, s.spin, ssc, null);
      else M.draw(s.kind, s.x / U, s.alt, -s.y / U, s.spin, s.spin * 0.7, 0, ssc, null);
      // glowing trail behind every shot (MEGA RESIZER: thick purple-cyan)
      var tc = s.col || (s.kind === 'bolt' ? (s.evo ? PC3.COL.purple : PC3.COL.cyan) : PC3.COL.gold);
      var ntr = s.kind === 'bolt' || s.kind === 'coffee' || s.kind === 'sprinkle' ? 6 : s.kind === 'cutter' ? 0 : 4;
      G.glow.add(s.x / U, s.alt, -s.y / U, (s.evo ? 1.1 : 0.75) * (s.kind === 'coffee' ? ssc : 1), PC3.GLOW.dot, PC3.COL.white, 0.7);   // the hot core
      for (var tr = 1; tr <= ntr; tr++) {
        var back = tr * (s.kind === 'bolt' ? 9 : 7) * (s.evo ? 1.5 : 1) * (s.kind === 'coffee' ? ssc : 1);
        G.glow.add((s.x - s.vx / sl2 * back) / U, s.alt, -(s.y - s.vy / sl2 * back) / U, (s.evo ? 1.15 : 0.75) * (1 - tr * 0.12) * (s.kind === 'coffee' ? ssc : 1), PC3.GLOW.dot, tc, 0.85 - tr * 0.11);
      }
      if (s.kind === 'candy' || s.kind === 'cutter') G.glow.add(s.x / U, s.alt, -s.y / U, 0.9 * ssc, PC3.GLOW.ring, tc, 0.45);
    }
    for (i = 0; i < this.lobs.length; i++) M.draw('shell', this.lobs[i].X, this.lobs[i].Y, this.lobs[i].Z, t * 8, t * 5, 0, 1, null);
    this.drawArsenal(t);
    if (this.drawPowers) this.drawPowers(t);
    if (this.drawFlavors) this.drawFlavors(t);             // v0.99.82
    if (PC3.Builds) PC3.Builds.tick(t, dt);                // v0.99.85 the stage's moving landmarks (the coaster, the big wheel)
    if (this.drawFusions) this.drawFusions(t);             // v0.99.83 the blender + what the fusions do
    for (i = 0; i < this.weapons.length; i++) {
      var w = this.weapons[i];
      if (w.key !== 'whisk' || !w.pos) continue;
      for (var k = 0; k < w.pos.length; k++) {
        var wp = w.pos[k];
        M.draw('whisk', wp.x / U, this.alt + 0.85, -wp.y / U, -wp.a, 0.5, w.ang * 3, w.evolved ? 1.8 : 1.3, null);
        // wind streaks along the orbit behind each whisk
        var wr = Math.sqrt((wp.x - this.px) * (wp.x - this.px) + (wp.y - this.py) * (wp.y - this.py));
        for (var ws = 1; ws <= 3; ws++) {
          var wa = wp.a - ws * 0.22;
          G.glow.add((this.px + Math.cos(wa) * wr) / U, this.alt + 0.85, -(this.py + Math.sin(wa) * wr) / U, 0.6 - ws * 0.1, PC3.GLOW.dot, PC3.COL.white, 0.45 - ws * 0.1);
        }
      }
      if (w.key === 'whisk' && w.evolved && w.pos) {
        // TORNADO WHISK: a spinning funnel of rings around Danny
        for (var fr = 0; fr < 5; fr++) G.glow.add(this.px / U, this.alt + 0.3 + fr * 0.5, -this.py / U, 1.5 + fr * 0.8 + Math.sin(t * 9 + fr) * 0.2, PC3.GLOW.ring, PC3.COL.white, 0.35);
      }
    }
    // the crew's kits (v0.93.0)
    for (i = 0; i < this.weapons.length; i++) {
      var kw = this.weapons[i], kk;
      if (kw.key === 'sentry' && kw.turrets) for (kk = 0; kk < kw.turrets.length; kk++) {
        var tu = kw.turrets[kk], tsc = (kw.evolved ? 1.3 : 1.05) * (tu.pop > 0 ? 1 + tu.pop : 1);
        if (tu.t < 2 && Math.floor(t * 12) % 2) continue;                  // blinks out
        M.draw('turret', tu.x / U, 0, -tu.y / U, PC3.yawOf(tu.yaw), 0, 0, tsc, null);
        G.addShadow(tu.x, tu.y, 0.35);
        G.glow.add(tu.x / U, 0.75 * tsc, -tu.y / U, 0.5, PC3.GLOW.dot, PC3.COL.cyan, 0.5 + Math.sin(t * 8 + kk) * 0.2);
      }
      if (kw.key === 'lasso' && kw.loop) {
        var L = kw.loop, segs = Math.max(10, Math.round(L.r / 5)), ly = this.alt + 0.7;
        for (kk = 0; kk < segs; kk++) {
          var la = kk / segs * Math.PI * 2 + kw.ang;
          M.draw('rope', (L.x + Math.cos(la) * L.r) / U, ly, -(L.y + Math.sin(la) * L.r) / U, -la, 0, 0, kw.evolved ? 1.5 : 1, null);
        }
        // the rope from Josh's hand to the loop
        var hx = L.x + Math.cos(Math.atan2(this.py - L.y, this.px - L.x)) * L.r, hy = L.y + Math.sin(Math.atan2(this.py - L.y, this.px - L.x)) * L.r;
        for (kk = 1; kk < 5; kk++) {
          var q = kk / 5;
          M.draw('rope', (this.px + (hx - this.px) * q) / U, ly + 0.15 * Math.sin(q * Math.PI), -(this.py + (hy - this.py) * q) / U, -Math.atan2(hy - this.py, hx - this.px) + Math.PI / 2, 0, 0, 0.8, null);
        }
        if (kw.evolved) G.glow.add(L.x / U, 0.15, -L.y / U, L.r * 2 / U, PC3.GLOW.ring, PC3.COL.gold, 0.4);
      }
      if (kw.key === 'strike' && kw.pend) {
        // the rescue jet sweeps along the lane, high over the street
        var pj = kw.pend, jk = Math.min(1.2, pj.jet / (0.8 + pj.total * 0.08)), jlen = (pj.total + 6) * 40;
        var jx = pj.x + Math.cos(pj.ang) * (jk - 0.5) * jlen, jy = pj.y + Math.sin(pj.ang) * (jk - 0.5) * jlen;
        M.draw('jet', jx / U, 6.5, -jy / U, PC3.yawOf(pj.ang), 0, 0, 1.6, null);
        G.glow.add((jx - Math.cos(pj.ang) * 60) / U, 6.5, -(jy - Math.sin(pj.ang) * 60) / U, 1.1, PC3.GLOW.dot, PC3.COL.gold, 0.7);
      }
      if (kw.key === 'beam') {
        if (kw.st === 'charge') {
          var ck = 1 - Math.max(0, kw.chT) / (kw.charge || 0.9);
          for (kk = 0; kk < 6; kk++) { var ma = t * 3.1 + kk * 1.05, md = (1 - ck) * 1.4 + 0.2; G.glow.add(this.px / U + Math.cos(ma) * md, this.alt + 1 + Math.sin(ma * 1.3) * 0.3, -this.py / U + Math.sin(ma) * md, 0.35, PC3.GLOW.dot, PC3.COL.gold, 0.9); }
          G.glow.add(this.px / U + Math.cos(kw.dir) * 0.5, this.alt + 1, -this.py / U - Math.sin(kw.dir) * 0.5, 0.3 + ck * 1.2, PC3.GLOW.dot, PC3.COL.white, 0.9);
        } else if (kw.st === 'fire' && kw.dirs) {
          var fk = Math.max(0, kw.fT) / 0.55, bw = kw.width * this.stats.areaMult / U;
          for (kk = 0; kk < kw.dirs.length; kk++) {
            var ba = kw.dirs[kk], bL = kw.range / U, bx0 = this.px / U, bz0 = -this.py / U;
            M.draw('beamcore', bx0, this.alt + 1, bz0, PC3.yawOf(ba), 0, 0, [bw * 0.45 * (0.6 + fk * 0.4), bw * 0.3, bL], null);
            for (var bs = 0; bs < bL; bs += 0.7) G.glow.add(bx0 + Math.cos(ba) * bs, this.alt + 1, bz0 - Math.sin(ba) * bs, bw * (1.1 + Math.sin(t * 30 + bs) * 0.15) * (0.5 + fk * 0.5), PC3.GLOW.dot, PC3.COL.gold, 0.55);
          }
        }
      }
      if (kw.key === 'seeds') {
        if (kw.flying) for (kk = 0; kk < kw.flying.length; kk++) { var sf = kw.flying[kk]; if (sf.X !== undefined) M.draw('seed', sf.X, sf.Y, sf.Z, t * 6, t * 4, 0, 1.3, null); }
        if (kw.patches) for (kk = 0; kk < kw.patches.length; kk++) {
          var tp = kw.patches[kk], tr2 = kw.radius * this.stats.areaMult * 1.15 / U * tp.grow * (tp.t < 0.5 ? tp.t * 2 : 1);
          M.draw('thorns', tp.x / U, 0, -tp.y / U, kk, 0, 0, [tr2 * 0.55, Math.min(1, tr2 * 0.6), tr2 * 0.55], kw.evolved ? [1.1, 1.3, 0.9] : null);
          G.glow.add(tp.x / U, 0.1, -tp.y / U, tr2 * 2, PC3.GLOW.ring, PC3.COL.green, 0.3);
        }
      }
    }
    for (i = 0; i < this.sparks.length; i++) {
      var sp = this.sparks[i], sk = Math.max(0.2, sp.t / 0.35);
      if (sp.kind === 'crumb') M.draw('spark', sp.X, sp.Y, sp.Z, sp.t * 14, sp.t * 9, 0, sp.sz * Math.min(1, sp.t * 3), sp.col);
      else M.draw(sp.kind === 'salt' ? 'salt' : sp.kind === 'shell' ? 'shell' : 'spark', sp.X, sp.Y, sp.Z, sp.t * 20, sp.t * 13, 0, sp.kind === 'shell' ? sk * 0.6 : sk, null);
    }
    // pickups
    for (i = 0; i < this.gems.length; i++) {
      var g = this.gems[i], gy = 0.42 + Math.sin(g.bob) * 0.08, X = g.x / U, Z = -g.y / U;
      if (g.kind === 'gem') {
        var tier = gemTier(g.v);
        M.draw('gem' + tier, X, gy, Z, t * 2 + g.bob, 0, 0, 1, null);
        // luminous: a pulsing glow behind every gem (Megabonk)
        G.glow.add(X, gy, Z, 0.7 + tier * 0.25 + Math.sin(t * 5 + g.bob) * 0.08, PC3.GLOW.dot, tier === 0 ? PC3.COL.cyan : tier === 1 ? PC3.COL.green : PC3.COL.gold, 0.55);
      }
      else if (g.kind === 'coin') M.draw('coin', X, gy, Z, t * 4 + g.bob, 0, 0, 1, null);
      else { M.draw(ITEM_MODEL[g.kind] || 'coinbag', X, 0.05 + Math.abs(Math.sin(t * 3)) * 0.12, Z, t * 1.5, 0, 0, 1, null); G.addShadow(g.x, g.y, 0.35); }
    }
    for (i = 0; i < this.chests.length; i++) {
      var ch = this.chests[i], big = ch.kind === 'boss';
      M.draw('chest', ch.x / U, Math.abs(Math.sin(t * 3)) * 0.15, -ch.y / U, t * 0.8, 0, 0, big ? 1.5 : 1, big ? GOLDCHEST : null);
      G.addShadow(ch.x, ch.y, big ? 0.8 : 0.55);
    }
    for (i = 0; i < this.crates.length; i++) {
      M.draw('crate', this.crates[i].x / U, 0, -this.crates[i].y / U, this.crates[i].yaw, 0, 0, 1, null);
      G.addShadow(this.crates[i].x, this.crates[i].y, 0.55);
    }
    // pots near Danny; gold-cost chests (v0.99.48, Mark: "get rid of the beams of
    // light over chests all together": no light pillar over them any more)
    var PCk = PC.CHUNK, qcx = Math.floor(this.px / PCk), qcy = Math.floor(this.py / PCk);
    for (var qj = qcy - 2; qj <= qcy + 2; qj++) for (var qi = qcx - 2; qi <= qcx + 2; qi++) {
      var pl = this.pots[qi + ',' + qj];
      if (!pl) continue;
      for (var pk = 0; pk < pl.length; pk++) { M.draw('pot', pl[pk].x / U, 0, -pl[pk].y / U, pl[pk].yaw, 0, 0, 1.4, null); G.addShadow(pl[pk].x, pl[pk].y, 0.5); }
    }
    for (i = 0; i < this.paid.length; i++) {
      var pc2 = this.paid[i];
      if (pc2.used) continue;
      var pdx = pc2.x - this.px, pdy = pc2.y - this.py;
      if (pdx * pdx + pdy * pdy < 1400 * 1400) { M.draw('chest', pc2.x / U, 0, -pc2.y / U, pc2.yaw, 0, 0, 1.15, null); G.addShadow(pc2.x, pc2.y, 0.6); }
    }
    // the BOSS PORTAL (a spinning ring + a tall red-purple light) and the arena posts
    var PO = this.portal;
    if (PO && (!this.finalFight || PO.next)) {
      var POX = PO.x / U, POZ = -PO.y / U;
      M.draw('portal', POX, 0, POZ, t * 0.4, 0, 0, 1.3, null);
      G.glow.add(POX, 9, POZ, 2.2, PC3.GLOW.pillar, PC3.COL.purple, 0.7 + Math.sin(t * 4) * 0.15, 18);
      G.glow.add(POX, 2.1, POZ, 3.2 + Math.sin(t * 6) * 0.3, PC3.GLOW.dot, PC3.COL.red, 0.55);
      G.glow.add(POX, 0.12, POZ, (P3.RADIUS || 60) * 2 / U, PC3.GLOW.ring, PC3.COL.purple, 0.4 + PO.charge * 0.6);
      for (var ps = 0; ps < 5; ps++) { var pa = t * 2 + ps * 1.256; G.glow.add(POX + Math.cos(pa) * 1.6, 2.1 + Math.sin(pa) * 1.6, POZ, 0.5, PC3.GLOW.star, PC3.COL.pink, 0.9); }
    }
    this.arenaWall();
    if (this.arena) {
      var AR = this.arena;
      for (var ap = 0; ap < 20; ap++) {
        var aa = ap / 20 * Math.PI * 2, AX = (AR.x + Math.cos(aa) * AR.R) / U, AZ = -(AR.y + Math.sin(aa) * AR.R) / U;
        if (PC3.cam) {                                                   // v0.99.85 a post right between the camera and you is left out
          var pcx = PC3.cam.position.x, pcz = PC3.cam.position.z, phx = this.px / U - pcx, phz = -this.py / U - pcz, phl = Math.sqrt(phx * phx + phz * phz) || 1, pal = ((AX - pcx) * phx + (AZ - pcz) * phz) / phl;
          if (pal > -1 && pal < phl - 0.3 && Math.abs((AX - pcx) * phz - (AZ - pcz) * phx) / phl < 1.3) continue;
        }
        M.draw('arenaPost', AX, 0, AZ, aa, 0, 0, 1.2, null);
        G.glow.add(AX, 2.2, AZ, 1.1, PC3.GLOW.dot, PC3.COL.red, 0.6 + Math.sin(t * 5 + ap) * 0.2);
      }
      G.glow.add(AR.x / U, 0.1, -AR.y / U, AR.R * 2 / U, PC3.GLOW.ring, PC3.COL.red, 0.35);
    }
    // Danny: his 8-direction pixel sprite (v0.84.1: Mark wants HIM in pixel art)
    var blink = this.iframes > 0 && Math.floor(t * 20) % 2 === 0;
    this.hero.sp.isVisible = true;
    this.hero.sp.color.set(1, this.hurtFlash > 0 ? 0.5 : 1, this.hurtFlash > 0 ? 0.5 : 1, blink ? 0.55 : 1);
    if (this.hero.tint && this.suit) { var ht = this.hero.tint, hc = this.hero.sp.color; hc.r *= 0.55 + 0.45 * ht[0]; hc.g *= 0.55 + 0.45 * ht[1]; hc.b *= 0.55 + 0.45 * ht[2]; }      // v0.99.94 a suit where the sheet could not be dyed
    this.gfx.place(this.hero, this.px, this.py, this.alt, this.moveAmt > 0.05 ? this.face : null, this.moveAmt, dt, 10,
      { air: this.alt > this.floorY + 0.06 || this.vy > 0.01, vy: this.vy, run: !!this.sprinting, spd: this.gSpd || 0,
        slide: this.slideT > 0 ? 1 - this.slideT / 0.42 : -1 });
    // TELEPORT-IN pop (front3d.js): grow from nothing with a little overshoot
    if (this.popT !== undefined) {
      var hb = this.hero, pk = this.popT > 0 ? 1 - this.popT / 0.45 : 1;
      var psc = pk < 0.6 ? pk / 0.6 * 1.25 : 1.25 - (pk - 0.6) / 0.4 * 0.25;
      hb.sp.width = hb.w * psc; hb.sp.height = hb.h * psc;
      hb.sp.position.y = this.alt + hb.h * psc * 0.5;
      if (this.popT > 0) this.popT -= dt; else this.popT = undefined;
    }
    // standing still: face the way you last moved, on the standing frame (v0.99.63: NOT in the air or
    // mid-slide; Mark: "he doesn't have a jumping animation" - a jump in place was always this frame)
    var inAir = this.alt > this.floorY + 0.06 || this.vy > 0.01;
    if (this.moveAmt <= 0.05) { this.hero.row = PC3.dirRow(this.face); if (!inAir && !(this.slideT > 0)) this.hero.sp.cellIndex = this.hero.row * this.hero.cols; else this.gfx.place(this.hero, this.px, this.py, this.alt, null, 0, 0, 10, { air: inAir, vy: this.vy, run: false, spd: 0, slide: this.slideT > 0 ? 1 - this.slideT / 0.42 : -1 }); }
    if (this.introT !== undefined || this.landT > 0) this.drawIntro(G, dt);
    else if (this.popT === undefined && !this.ultA && this.drawSquash) this.drawSquash();      // v0.99.99
    // v0.97.0: Danny as Mark's rigged 3D model (settings DANNY LOOK)
    var HM = PC3.heroModel;
    if (HM && HM.ready) {
      if ((this.heroId || 'danny') === 'danny' && PC3._heroLook === '3d') { this.hero.sp.isVisible = false; HM.place(this, dt); }
      else HM.hide();
    }
    if (this.drawUlt) this.drawUlt(t);                      // v0.99.81
    // v0.99.27 (Mark: "get rid of the main character shadow"): no blob shadow under the hero
    // SHRINES: a tall light pillar each (seen from afar), the zone ring, charge glow
    for (var shi = 0; shi < this.shrines.length; shi++) {
      var sh = this.shrines[shi], SX = sh.x / U, SZ = -sh.y / U;
      var shc = sh.type === 'challenge' ? PC3.COL.purple : sh.gold ? PC3.COL.gold : PC3.COL.green;
      M.draw(sh.type === 'charge' ? 'shrineC' : 'shrineX', SX, 0, SZ, t * 0.6, 0, 0, sh.used ? 0.8 : 1.1, sh.used ? [0.45, 0.45, 0.5] : null);
      if (sh.used) continue;
      G.glow.add(SX, 7, SZ, 1.4, PC3.GLOW.pillar, shc, 0.55 + Math.sin(t * 3 + shi) * 0.15, 14);
      if (sh.type === 'charge') {
        G.glow.add(SX, 0.12, SZ, 72 * 2 / U, PC3.GLOW.ring, shc, 0.35 + sh.charge * 0.5);
        if (sh.charge > 0) G.glow.add(SX, 0.15, SZ, 72 * 2 / U * sh.charge, PC3.GLOW.dot, shc, 0.5);
      }
    }
    for (var ci = 0; ci < this.enemies.length; ci++) {
      var ce = this.enemies[ci];
      if (ce.chal && !ce.dead) G.glow.add(ce.x / U, ce.hU + 0.45, -ce.y / U, 0.55, PC3.GLOW.star, PC3.COL.purple, 0.9);
    }
    // jump pads near Danny + sauce in flight
    var Cc = PC.CHUNK, pcx = Math.floor(this.px / Cc), pcy = Math.floor(this.py / Cc);
    for (var pj = pcy - 2; pj <= pcy + 2; pj++) for (var pi = pcx - 2; pi <= pcx + 2; pi++) {
      var pd2 = this.padsOf(pi, pj);
      if (!pd2) continue;
      M.draw(this.stageId === 'suburbs' ? 'tramp' : this.stageId === 'under' ? (PC3.District.map().district(pd2.x, pd2.y) === 'grove' ? 'bshroom' : 'vent') : 'pad', pd2.x / U, 0, -pd2.y / U, t, 0, 0, 1, null);
      G.glow.add(pd2.x / U, 0.4, -pd2.y / U, 1.6 + Math.sin(t * 6) * 0.2, PC3.GLOW.dot, PC3.COL.cyan, 0.6);
    }
    for (var si2 = 0; si2 < this.sauces.length; si2++) {
      var sc2 = this.sauces[si2];
      if (sc2.X === undefined) continue;
      M.draw('shell', sc2.X, sc2.Y, sc2.Z, t * 8, t * 5, 0, 1.1, null);
      G.glow.add(sc2.X, sc2.Y, sc2.Z, 0.7, PC3.GLOW.dot, PC3.COL.ketchup, 0.6);
    }
    G.endShadows();
    G.glow.end();
    PC3.Inst.endFrame();
    if (SS) SS.endFrame();
  };

  // FIZZ BOMB: close in, then a fuse - hiss, flash - and BOOM. The blast
  // LAUNCHES Danny (Megabonk's exploding bugs) and hurts snacks nearby too.
  PC3.Run.prototype.fizzStep = function (e, d, dt) {
    if (d < 80) e.fuse = (e.fuse || 0) + dt; else if (e.fuse) e.fuse = Math.max(0, e.fuse - dt * 0.5);
    if (!e.fuse) return false;
    e.flash = Math.sin(e.fuse * (8 + e.fuse * 30)) > 0 ? 0.05 : 0;
    e.hissT = (e.hissT || 0) - dt;
    if (e.hissT <= 0) { e.hissT = 0.25; if (PC.audio && PC.audio.hiss) PC.audio.hiss(); }
    if (e.fuse < FIZZ_FUSE) return false;
    var self = this, x = e.x, y = e.y;
    if (d < FIZZ_R && this.alt < 0.8) {
      this.hurt(FIZZ_DMG * this.roleDmg());
      var ax = (this.px - x) / (d || 1), ay = (this.py - y) / (d || 1);
      this.kvx += ax * 520; this.kvy += ay * 520;            // LAUNCHED
      this.vy = Math.max(this.vy, 8.5); this.alt = Math.max(this.alt, this.floorY + 0.05); this.jumps = 1;
    }
    this.near(x, y, FIZZ_R, function (o) {
      if (o === e || o.boss) return;
      var ox = o.x - x, oy = o.y - y, od = Math.sqrt(ox * ox + oy * oy) || 1;
      if (od < FIZZ_R) self.hit(o, 40, ox / od * 3, oy / od * 3);
    });
    var gl = this.gfx.glow;
    gl.burst(x / U, 0.6, -y / U, 0.6, FIZZ_R / U * 2.4, 0.35, PC3.GLOW.ring, [1, 0.55, 0.2]);
    gl.burst(x / U, 0.8, -y / U, 0.6, 3.2, 0.25, PC3.GLOW.dot, PC3.COL.gold);
    this.crumbs(x, y, e.hU, 'fry', 12);
    this.shake = Math.max(this.shake, 0.3);
    if (PC.audio && PC.audio.boom) PC.audio.boom();
    e.hp = 0; this.kill(e);
    return true;
  };
  // SAUCE SLINGER: a red circle where you stand, then the sauce lands there
  // v0.99.50 a snack's own sound, quieter with distance, panned to where it is
  PC3.Run.prototype.esfx = function (name, x, y) {
    if (!PC3.SFX || !PC3.SFX.play) return;
    var dx = x - this.px, dy = y - this.py, d = Math.sqrt(dx * dx + dy * dy);
    if (d > 900) return;
    PC3.SFX.play(name, { x: x, y: y, gain: Math.max(0.3, 1 - d / 900), low: true });
  };
  PC3.Run.prototype.lobSauce = function (e) {
    var tx = this.px + (Math.random() - 0.5) * 30, ty = this.py + (Math.random() - 0.5) * 30, dm = this.gfx.decal('warn');
    var ty0 = this.floorAt(tx, ty);
    this.gfx.placeDecal(dm, tx, ty, 46, 0.85, ty0);
    this.sauces.push({ x0: e.x, y0: e.y, x1: tx, y1: ty, t: 0, T: 1.0, d: dm, floor: ty0 });
    if (PC.audio && PC.audio.lob) PC.audio.lob();
    this.esfx('ewarn', tx, ty);                                        // v0.99.50: the red circle pings
  };
  PC3.Run.prototype.updateSauces = function (dt) {
    for (var i = this.sauces.length - 1; i >= 0; i--) {
      var S2 = this.sauces[i];
      S2.t += dt;
      var k = Math.min(1, S2.t / S2.T);
      S2.X = (S2.x0 + (S2.x1 - S2.x0) * k) / U; S2.Z = -(S2.y0 + (S2.y1 - S2.y0) * k) / U;
      S2.Y = 1.2 + (S2.floor - 1.2) * k + Math.sin(k * Math.PI) * 3.5;
      if (k < 1) continue;
      var dx = this.px - S2.x1, dy = this.py - S2.y1;
      if (dx * dx + dy * dy < 46 * 46 && this.alt - S2.floor < 0.4) this.hurt(SAUCE_DMG * this.roleDmg());
      this.gfx.glow.burst(S2.x1 / U, S2.floor + 0.3, -S2.y1 / U, 0.5, 3, 0.3, PC3.GLOW.ring, PC3.COL.ketchup);
      this.crumbs(S2.x1, S2.y1, 0.4, 'fry', 5);
      if (PC.audio && PC.audio.splat) PC.audio.splat();
      this.gfx.freeDecal(S2.d);
      this.sauces.splice(i, 1);
    }
  };

  PC3.Run.prototype.updateEnemies = function (dt) {
    var px = this.px, py = this.py, frozen = this.freezeT > 0;
    for (var i = this.enemies.length - 1; i >= 0; i--) {
      var e = this.enemies[i];
      if (e.dead) { this.removeEnemy(i); continue; }
      if (e.spawnT > 0) { e.spawnT -= dt; continue; }     // still climbing out
      if (e.piggy) { this.piggyStep(e, dt, frozen); continue; }                  // v0.99.96 the RUNAWAY PIGGY BANK
      var dx = px - e.x, dy = py - e.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (d > FAR_R) {
        // VS rule: a snack left far behind re-enters ahead of you
        var a = Math.atan2(dy, dx) + rnd(-0.8, 0.8);
        var nx = px + Math.cos(a) * SPAWN_R1, ny = py + Math.sin(a) * SPAWN_R1;
        if (this.validSpot(nx, ny, e.r)) { e.x = nx; e.y = ny; }
        continue;
      }
      if (e.holdT > 0 && !frozen) {                        // v0.99.82 frozen solid, tingling or steamed: it stands there
        e.holdT -= dt; if (e.slowT > 0) e.slowT -= dt; if (e.flash > 0) e.flash -= dt;
        if (e.kx || e.ky) { var hr2 = PC.resolveCircle(e.x + e.kx * dt, e.y + e.ky * dt, e.r * 0.8); e.x = hr2.x; e.y = hr2.y; e.kx *= Math.max(0, 1 - dt * 9); e.ky *= Math.max(0, 1 - dt * 9); }
        continue;
      }
      if (e.key === 'fizz' && !frozen && this.fizzStep(e, d, dt)) continue;
      if (e.mini && !frozen) { if (e.mech) this.mechStep(e, dt); else this.crusherStep(e, dt); }
      var spd = frozen ? 0 : e.spd * (e.slowT > 0 ? 0.5 : 1);
      var away = false;
      // ---- v0.99.5 ROLES ----
      if (e.beh === 'roll') { if (this.rollStep(e, dt, frozen)) continue; continue; }
      if (e.beh === 'dash' && !frozen) {                 // DARTER: dash, pause, dash
        e.bt = (e.bt || 0) + dt;
        var cyc = e.bt % 1.15;
        spd = cyc < 0.55 ? e.spd * 1.5 : e.spd * 0.12;
      }
      if (e.beh === 'shoot' && !frozen) {                // SHOOTER: keep a distance, glow, fire straight
        if (d < 240) away = true; else if (d < 340) spd = 0;
        e.cd = (e.cd === undefined ? 1.5 + Math.random() * 2 : e.cd) - dt;
        if (e.cd <= 0.5 && !e.aim && d < 480) { e.aim = true; this.esfx('eaim', e.x, e.y); }   // v0.99.50: you HEAR it take aim
        if (e.cd <= 0) {
          e.cd = 2.6 + Math.random(); e.aim = false;
          if (d < 520) this.enemyShot(e, Math.atan2(dy, dx));
        }
      }
      if (e.key === 'slinger' && !frozen) {
        // keep a throwing distance, lob sauce at where you stand
        if (d < 230) away = true; else if (d < 330) spd = 0;
        e.cd = (e.cd === undefined ? 1 + Math.random() * 2 : e.cd) - dt;
        if (e.cd <= 0 && d < 460) { e.cd = 3.2; this.lobSauce(e); }
      }
      if (e.slowT > 0) e.slowT -= dt;
      if (e.flash > 0) e.flash -= dt;
      // straight at you unless a building is in the way (checked a few
      // times a second per snack, staggered), then follow the flow field
      e.lt = (e.lt || Math.random() * 0.3) - dt;
      if (e.lt <= 0) { e.lt = 0.3; e.blocked = d > 90 && !this.lineClear(e.x, e.y, px, py); }
      var fd = e.blocked && e.beh !== 'fly' ? this.flowDir(e.x, e.y) : null, ux = fd ? fd.x : dx / d, uy = fd ? fd.y : dy / d;
      if (e.beh === 'fly') {                             // FLYER: weaves at head height, over everything
        e.wob += dt * 3;
        var wv = Math.sin(e.wob) * 0.6; ux = dx / d - dy / d * wv; uy = dy / d + dx / d * wv;
        var ul = Math.sqrt(ux * ux + uy * uy) || 1; ux /= ul; uy /= ul;
      }
      if (away) { ux = -dx / d; uy = -dy / d; }
      var vx = ux * spd + e.kx, vy = uy * spd + e.ky;
      e.kx *= Math.max(0, 1 - dt * 9); e.ky *= Math.max(0, 1 - dt * 9);
      // soft separation (only close neighbours)
      var sx = 0, sy = 0, er = e.r;
      this.near(e.x, e.y, er * 2, function (o) {
        if (o === e || o.boss) return;
        var ox = e.x - o.x, oy = e.y - o.y, rr = (er + o.r) * 0.85, d2 = ox * ox + oy * oy;
        if (d2 >= rr * rr || d2 < 0.01) return;
        var dd = Math.sqrt(d2), push = (rr - dd) / dd;
        sx += ox * push; sy += oy * push;
      });
      e.x += vx * dt + sx * Math.min(1, dt * 8); e.y += vy * dt + sy * Math.min(1, dt * 8);
      if (e.beh !== 'fly') { var rs = PC.resolveCircle(e.x, e.y, e.r * 0.8); e.x = rs.x; e.y = rs.y; }
      // contact (a hop over them dodges it - but not a FLYER at head height)
      if (d < e.r + HERO_R && (this.alt < DODGE_ALT || (e.beh === 'fly' && this.alt < 2.4))) {
        if (e.beh === 'dash') { this.stickyT = 1.6; }        // a gummy bump: STICKY (slower for a moment)
        if (this.items.cactus && (e.thornT || 0) < this.t) { e.thornT = this.t + 0.5; this.hit(e, 20 * this.items.cactus, -dx / d, -dy / d); this.gfx.glow.burst(e.x / U, e.hU * 0.5, -e.y / U, 0.3, 1.2, 0.15, PC3.GLOW.star, PC3.COL.green); }
        this.hurt(e.dmg);
      }
      e.ang = away ? Math.atan2(dy, dx) : Math.atan2(uy, ux);
      if (!frozen) e.ph += dt * e.spd / 9;
    }
  };
})();
