// snack/tuning.js - SNACK ATTACK TUNING (v0.80.7). EVERY gameplay knob for
// the survivors mode lives here, and only here. Each knob shows our value
// and, after "vs:", the Vampire Survivors reference it is tuned against
// (numbers and rules from docs/VS_REFERENCE.md; the side-by-side and the
// plan are in docs/VS_PARITY.md). Change a number here, run
//   node tests/snack_acceptance.js      (rules still hold)
//   node tools/snack_bot.js 3 street danny 6 1   (how it plays)
// and nothing else needs touching.
//
// Story mode never reads this file: Snack-only copies of shared numbers
// (enemy growth, passives, weapon levels, hero growth) are kept here so
// tuning Snack can't move the campaign.
//
// Fixed differences we KEEP (Mark's calls): 15-minute runs (VS 30:00, so VS
// timelines compress x0.5), a separate save, the kid-friendly OVERTIME
// ending instead of a one-hit Reaper.
window.PC = window.PC || {};
PC.SNACK = PC.SNACK || {};
(function (T) {

  // ================================================================== RUN
  T.RUN_SEC = 900;              // stage clear at 15:00          vs: 1800 (30:00)
  T.WEAPON_SLOTS = 6;           // weapon slots                  vs: 6
  T.PASSIVE_SLOTS = 6;          // item slots                    vs: 6
  // v0.99.59 MAIN STREET 3D (Mark, the playtest: "strict 5 and 5 ... at 6 it ends up being
  // too many"; confirmed "Yes 5 and 5"): 5 weapons + 5 passives. The 2D Snack Attack keeps 6 + 6.
  T.SLOTS3D = { WEAPONS: 5, PASSIVES: 5 };   // vs Megabonk: 4 weapons, 4 tomes
  T.WEAPON_MAX = 8;             // weapon levels                 vs: 8
  T.EVO_CHEST_FROM_SEC = 300;   // evolution chests from 5:00    vs: 10:00 (x0.5)

  // ============================================================ XP / LEVELS
  // XP to the next level: 5, then +10 per level to 20, +13 to 40, +16
  // after, plus a wall at 20 and 40.                 vs: same formula
  // v0.80.9 (VS parity phase 3): VS's own walls, with VS's bridge - while
  // you're ON a wall level every gem counts x(1 + WALL_GROWTH), so the big
  // bar fills fast instead of stalling (time on a wall ~ the old 300/1200)
  T.XP_SPIKES = { 20: 600, 40: 2400 };              // vs: +600 / +2400
  T.WALL_GROWTH = 1.0;                              // vs: +100% Growth until the next level
  T.xpToNext = function (level) {
    var need = 5, L;
    for (L = 2; L <= level; L++) need += (L <= 20 ? 10 : L <= 40 ? 13 : 16);
    return need + (T.XP_SPIKES[level] || 0);
  };
  // XP per gem point. Stands in for the 30 -> 15 minute compression: VS
  // levels are reached in half the clock here.       vs: enemy XP x Growth
  // v0.80.6: 4.0 -> 3.0 (first runs hit LV 21-41 once gems stopped
  // orbiting uncollected; gates flew open).
  // v0.81.3 (phase 7): tried 2.5 - progression stalled (17 runs stuck on
  // the Park, gates are level-based). 3.0 + LIGHTER late waves instead: the
  // snowball (LV 77-111 by 15:00) came from the minute 11-14 XP fountain.
  T.GEM_VALUE = 3.0;
  // chance of a 4th level-up card per +100% luck
  T.FOURTH_CARD_PER_LUCK = 0.5;                     // vs: P = 1 - 1/totalLuck

  // =============================================================== ENEMIES
  // v0.80.8 (VS parity phase 2): NO per-minute HP/damage creep. VS keeps
  // every enemy's stats fixed and gets harder by swapping tougher TYPES in
  // on schedule; ours does the same with each minute's `hp`/`dmg` step
  // below (the tougher versions are drawn bigger so you SEE them arrive).
  T.ENEMY_HP_PER_MIN = 0;                           // vs: 0 (was 0.06 until v0.80.7)
  T.ENEMY_DMG_PER_MIN = 0;                          // vs: 0 (was 0.025)

  // ---- WAVES: one row per minute of the 15 (VS's 30 compressed x0.5).
  //   min  : on-screen MINIMUM. Below it the stage refills at once (a few
  //          per frame, so nothing pops in a heap).    vs: same rule
  //   int  : with the minimum met, `per` more every `int` seconds...
  //   max  : ...but only up to `max` on screen, so quiet minutes really are
  //          quiet (without it every minute filled to the 300 cap).
  //   hp / dmg : the toughness step for this minute's cast (stepped, not
  //          creeping: tougher versions ARRIVE).       vs: new types at 5 / 12 / 17
  //   w    : cast weights over the stage roster's tiers A (basic) / B (fast,
  //          weak) / C (sturdy) / D (odd one) / E (heavy).
  // vs Mad Forest minimums: 15, 30, 50, 40, 30, 10, 20, 80, 100, 30, 10,
  //   300 (11:00), 20, 150, 20, 100, 100, 20, 60, 100, 100, 300, 200, 300,
  //   300, 100, 150, 300, -, 300: spikes with breathers after them.
  T.WAVES = [
    { max:  40, min:  20, int: 1.00, per: 1, hp: 1.00, dmg: 1.00, w: [1, 0, 0, 0, 0], beat: 'learn' },               // 0  vs 0-1
    { max:  60, min:  35, int: 0.60, per: 1, hp: 1.00, dmg: 1.00, w: [6, 4, 0, 0, 0], beat: 'first swarm' },         // 1  vs 2-3
    { max:  60, min:  25, int: 0.80, per: 2, hp: 1.00, dmg: 1.00, w: [4, 3, 3, 0, 0], beat: 'breather' },            // 2  vs 4-5
    { max: 100, min:  60, int: 0.50, per: 2, hp: 1.15, dmg: 1.05, w: [3, 3, 3, 1, 0], beat: 'sturdy ones arrive' },  // 3  vs 6-7
    { max: 130, min:  80, int: 0.50, per: 2, hp: 1.15, dmg: 1.05, w: [2, 5, 2, 1, 0], beat: 'fast swarm' },          // 4  vs 8-9
    { max: 160, min: 110, int: 0.20, per: 2, hp: 1.25, dmg: 1.08, w: [3, 4, 2, 1, 0], beat: 'THE BIG SWARM' },       // 5  vs 10-11
    { max:  90, min:  40, int: 0.40, per: 2, hp: 1.25, dmg: 1.08, w: [2, 1, 3, 3, 1], beat: 'breather, heavies' },   // 6  vs 12
    { max: 160, min: 110, int: 0.30, per: 3, hp: 1.55, dmg: 1.15, w: [3, 2, 2, 2, 1], beat: 'the district boss' },   // 7  vs 13-14
    { max: 130, min:  70, int: 0.25, per: 3, hp: 1.55, dmg: 1.15, w: [2, 4, 2, 1, 1], beat: 'power fantasy' },       // 8  vs 15-16
    { max: 180, min: 110, int: 0.25, per: 3, hp: 1.80, dmg: 1.25, w: [2, 2, 3, 2, 2], beat: 'threat mix' },          // 9  vs 17-18
    { max: 160, min:  90, int: 0.30, per: 3, hp: 1.80, dmg: 1.25, w: [1, 2, 2, 3, 2], beat: 'heavies' },             // 10 vs 19-20
    { max: 240, min: 200, int: 0.10, per: 3, hp: 2.10, dmg: 1.35, w: [2, 3, 2, 2, 2], beat: 'THE FLOOD' },           // 11 vs 21-22
    { max: 260, min: 210, int: 0.10, per: 4, hp: 2.10, dmg: 1.35, w: [1, 2, 2, 3, 3], beat: 'the flood, heavier' },  // 12 vs 23-24
    { max: 230, min: 160, int: 0.12, per: 4, hp: 2.40, dmg: 1.45, w: [1, 1, 2, 3, 4], beat: 'the test' },            // 13 vs 25-26
    { max: 280, min: 240, int: 0.10, per: 4, hp: 2.40, dmg: 1.45, w: [2, 2, 2, 3, 4], beat: 'the last crowd' },      // 14 vs 27-29
  ];
  T.REFILL_PER_FRAME = 6;       // spawns per frame while below the minimum
  T.BOSS_BREATHER = 0.6;        // minimum x this while the district boss is up (let the fight breathe)

  // ---- TIMED SET PIECES: golden elites carry chests (from EVO_CHEST_FROM_SEC
  // they can evolve), rings are VS's bat swarms and flower walls.
  // vs: minute bosses at 1, 3, 5, 7, 9, 10, 15, 16, 18, 20, 22, 23, 25, 27,
  //     29 (~13 chests a run); bat swarms 2-4; flower walls 5, 15, 21.
  T.EVENTS = [
    { at: 60,  type: 'elite', tier: 'C' },                    // vs 1:00-3:00
    { at: 75,  type: 'ring',  tier: 'B', n: 12 },             // bat swarm
    { at: 105, type: 'ring',  tier: 'B', n: 12 },             // bat swarm
    { at: 150, type: 'elite', tier: 'C' },                    // vs 5:00
    { at: 165, type: 'ring',  tier: 'A', n: 18 },             // flower wall
    { at: 225, type: 'elite', tier: 'D' },                    // vs 7-9
    { at: 300, type: 'elite', tier: 'C' },                    // vs 10:00: first evolution chest
    { at: 330, type: 'elite', tier: 'B' },                    // vs 11:00
    { at: 390, type: 'elite', tier: 'D' },                    // vs 13
    { at: 450, type: 'boss' },                                // the district boss (vs 15:00 Giant Werewolf)
    { at: 480, type: 'elite', tier: 'E' },                    // vs 16
    { at: 540, type: 'elite', tier: 'D' },                    // vs 18
    { at: 600, type: 'elite', tier: 'E' },                    // vs 20
    { at: 630, type: 'ring',  tier: 'C', n: 26 },             // flower wall (vs 21)
    { at: 660, type: 'elite', tier: 'C' },                    // vs 22
    { at: 690, type: 'elite', tier: 'D' },                    // vs 23
    { at: 750, type: 'elite', tier: 'E' },                    // vs 25: the big test
    { at: 780, type: 'ring',  tier: 'E', n: 20 },
    { at: 810, type: 'elite', tier: 'C' },                    // vs 27
    { at: 840, type: 'ring',  tier: 'B', n: 30 },             // vs 29 bat swarm
    { at: 870, type: 'elite', tier: 'E' },                    // vs 29
  ];
  // golden elite HP = its tier's base HP x the stage x this x max(MIN, your
  // level) - a snowballing build meets tougher elites.
  // vs: minute boss HP = listed HP x player level at spawn
  T.ELITE_HP_PER_LEVEL = 1.0;
  T.ELITE_HP_MIN_LEVEL = 8;

  // ---- THE DISTRICT BOSS: survived first, beaten later (v0.80.3, Mark).
  // HP = its Story HP x PER_LEVEL x max(MIN_LEVEL, your level at spawn).
  // vs: boss HP = listed HP x player level at spawn
  T.BOSS_HP_PER_LEVEL = 0.8;
  T.BOSS_HP_MIN_LEVEL = 12;

  // ---- OVERTIME: the Reaper beat (v0.80.4, Mark's call). At 15:00 the
  // clear is banked, the district boss SUPERSIZES (or returns): it can't
  // be hurt, its touch knocks you out, and it chases faster and faster.
  // vs: Reaper at 30:00, 655,350 x level HP, one-hit kill, speed 1,200,
  //     +1 Reaper per minute. Ours is a kid version you can outrun a while.
  T.OVERTIME = {
    CELEBRATE_SEC: 2.6,   // the YOU SURVIVED moment before it starts
    SPEED0: 0.70,         // chase speed as a fraction of YOUR move speed...
    RAMP: 0.06,           // ...plus this much every RAMP_EVERY seconds
    RAMP_EVERY: 5,
    GOLD: 5,              // bonus gold every GOLD_EVERY seconds survived
    GOLD_EVERY: 5,
    CONTACT: 9999,        // one touch = down (AMAZING GRACE still saves once)
    SCALE: 1.45,          // how much bigger it gets
  };

  // ================================================================ STAGES
  // Per stage: enemy HP, gold and XP multipliers, overtime chase speed
  // (maze maps slower: it floats through walls, you can't), and the gate
  // that opens it (reach this level in a run of the previous stage).
  // enemyHp is tuned to the ROSTER (each district's snacks are already
  // tougher than Main Street's): effective HP ramps ~1.0/1.15/1.35/1.5/1.7x.
  // vs: gates level 20 / 40 / 60 / 80 in 30-min runs; later stages add
  //     move speed and gold (Dairy Plant +20% gold).
  T.STAGE_TUNE = {
    street:      { mods: { enemyHp: 1.0,  gold: 1.0,  xp: 1.0 }, otSpeed: 1.0,  gate: null },
    park:        { mods: { enemyHp: 1.1,  gold: 1.15, xp: 1.1 }, otSpeed: 0.92, gate: { stage: 'street',  level: 20 } },
    suburbs:     { mods: { enemyHp: 1.1,  gold: 1.3,  xp: 1.2 }, otSpeed: 0.95, gate: { stage: 'park',    level: 30 } },
    labs:        { mods: { enemyHp: 0.85, gold: 1.45, xp: 1.3 }, otSpeed: 0.85, gate: { stage: 'suburbs', level: 40 } },
    underground: { mods: { enemyHp: 1.15, gold: 1.6,  xp: 1.4 }, otSpeed: 0.85, gate: { stage: 'labs',    level: 50 } },
  };

  // ================================================== ITEMS (passives)
  // v0.81.0 (VS parity phase 4): Snack's own item values. Names and icons
  // come from PC.PASSIVES (shared with Story); max / desc / apply here win
  // in Snack, so Story keeps its numbers. Read items through
  // PC.SNACK.passive(key), never PC.PASSIVES directly, in Snack code.
  var MAG = [1, 1.4, 1.9, 2.5, 3.2, 4.0];            // compounding magnet steps
  T.PASSIVE_TUNE = {
    battery:    { max: 5, desc: 'Hits 10% harder each level',                                // vs Spinach +10% x5 (was 8%)
                  apply: function (st, lv) { st.dmgMult = (st.heroDmg || 1) * (1 + 0.10 * lv); } },
    fan:        { max: 5, desc: 'Fires 8% faster each level',                                // vs Empty Tome -8% x5 (was 6%)
                  apply: function (st, lv) { st.cdMult = (st.heroCd || 1) * (1 - 0.08 * lv); } },
    shoes:      { max: 5, desc: 'Run 10% faster each level',                                        // vs Wings +10% x5 (was 6%)
                  apply: function (st, lv) { st.spdMult = (st.heroSpd || 1) * (1 + 0.10 * lv); } },
    servo:      { max: 5, desc: 'Blasts and swings 10% bigger each level',                  // vs Candelabrador +10% x5 (was 12% x3)
                  apply: function (st, lv) { st.areaMult = (st.metaArea || 1) * (1 + 0.10 * lv); } },
    lens:       { max: 5, desc: 'Shots fly 10% faster each level',                       // vs Bracer +10% x5 (was 15% x3)
                  apply: function (st, lv) { st.projMult = (st.metaProj || 1) * (1 + 0.10 * lv); } },
    slowcooker: { max: 5, desc: 'Slows and burns last 10% longer each level',                  // vs Spellbinder +10% x5 (was 25% x3)
                  apply: function (st, lv) { st.durMult = (st.metaDur || 1) * (1 + 0.10 * lv); } },
    coat:       { max: 5, desc: 'Get hurt 1 less each level',                                // vs Armor +1 x5 (was x3)
                  apply: function (st, lv) { st.armor = lv + (st.metaArmor || 0); } },
    magnet:     { max: 5, desc: 'Grab gems and coins from farther',                   // vs Attractorb compounding, ~4x at 5 (was +20% x3)
                  apply: function (st, lv) { st.pickupMult = (st.metaPickup || 1) * MAG[Math.min(5, lv)]; } },
    leftovers:  { max: 5, desc: '20% more health each level',                                          // vs Hollow Heart x1.2 per level (was +15 HP and healing x3)
                  apply: function (st, lv) { var base = PC.PLAYER.HP + (st.metaHp || 0);
                    st.bonusHp = (st.metaHp || 0) + Math.round(base * (Math.pow(1.2, lv) - 1)); } },
    // soup (WARM SOUP, vs Pummarola +0.2 HP/s x5), duplicator, luck (Clover),
    // growth (Crown), greed (Stone Mask) already match VS: only plain words (v0.99.48)
    soup:       { desc: 'Heal a little every second' },
    duplicator: { desc: 'Every weapon shoots 1 more' },
    luck:       { desc: 'Better chests and cards' },
    growth:     { desc: 'Level up 8% faster each level' },
    greed:      { desc: 'Coins worth 10% more each level' },
  };
  var _pd = {};
  T.passive = function (k) {
    if (_pd[k]) return _pd[k];
    var base = PC.PASSIVES && PC.PASSIVES[k];
    if (!base) return null;
    var t = T.PASSIVE_TUNE[k], d = {};
    for (var f in base) d[f] = base[f];
    if (t) for (var g in t) d[g] = t[g];
    return (_pd[k] = d);
  };

  // ================================================== WEAPON LEVELS 6-8
  // v0.81.1 (VS parity phase 5): levels 1-5 are each weapon's own steps;
  // 6, 7 and 8 are listed here as real changes (more shots, bigger reach,
  // faster, harder), not a flat damage multiplier.
  // vs: every level is a concrete step (+1 Amount / +5-10 damage / +10%
  //     Area / -cooldown / +1 Pierce), alternating "more" and "harder".
  // Step = { add: { field: n }, mul: { field: x } }. Pooled weapons (whisk
  // 3 blades, drone 2, sentry 3 turrets, sentry bot 2 bots) grow by reach,
  // speed and damage, not count.
  var A = function (o) { return { add: o }; }, M = function (o) { return { mul: o }; };
  var AM = function (a, m) { return { add: a, mul: m }; };
  T.WEAPON_LEVELS = {
    blaster:   [A({ pellets: 2 }),          M({ cd: 0.88 }),               A({ dmg: 3 })],
    whisk:     [M({ radius: 1.15 }),        A({ dmg: 6 }),                 A({ dmg: 6 })],
    salt:      [M({ radius: 1.12 }),        A({ dmg: 4 }),                 A({ dmg: 5 })],
    microwave: [M({ halfArc: 1.2 }),        M({ tickCd: 0.85 }),           A({ dmg: 5 })],
    fridge:    [M({ life: 1.25 }),          M({ cd: 0.85 }),               A({ dmg: 6 })],
    drone:     [M({ range: 1.15 }),         M({ fireCd: 0.85 }),           A({ dmg: 5 })],
    freeze:    [A({ bolts: 1 }),            M({ cd: 0.88 }),               A({ dmg: 4 })],
    ketchup:   [A({ shells: 1 }),           M({ burstR: 1.15 }),           A({ dmg: 8, puddleDmg: 2 })],
    cutter:    [A({ cutters: 1 }),          M({ cd: 0.88 }),               A({ dmg: 5 })],
    zap:       [M({ cd: 0.88 }),            A({ dmg: 5 }),                 A({ dmg: 5 })],
    grease:    [M({ life: 1.25 }),          A({ dmg: 2 }),                 A({ dmg: 3 })],
    jaw:       [A({ dmg: 6 }),              M({ cd: 0.88 }),               A({ dmg: 6 })],
    sprinkle:  [A({ count: 2 }),            M({ cd: 0.88 }),               A({ dmg: 3 })],
    skillet:   [M({ halfArc: 1.15 }),       M({ cd: 0.88 }),               A({ dmg: 7 })],
    vortex:    [M({ radius: 1.12 }),        M({ dur: 1.2 }),               AM({ dmg: 3 }, { cd: 0.9 })],
    espresso:  [A({ maxBonus: 15 }),        M({ chargeTime: 0.85 }),       A({ baseDmg: 8 })],
    pineapple: [A({ dmg: 6 }),              A({ dmg: 6 }),                 A({ dmg: 8 })],
    resizer:   [A({ amount: 1 }),           M({ cd: 0.88 }),               A({ pierce: 1, dmg: 4 })],   // vs Magic Wand: +1 amount, +1 pierce, +10 dmg
    sentry:    [M({ fireCd: 0.85 }),        M({ life: 1.25 }),             A({ dmg: 5 })],
    lasso:     [A({ dmg: 5 }),              M({ tickCd: 0.85 }),           A({ dmg: 6 })],
    strike:    [A({ count: 2 }),            M({ cd: 0.88 }),               A({ dmg: 10 })],
    beam:      [M({ width: 1.2 }),          M({ cd: 0.85 }),               A({ dmg: 25 })],
    seeds:     [M({ radius: 1.15 }),        M({ cd: 0.85 }),               A({ dmg: 4 })],
    sentrybot: [M({ range: 1.15 }),         M({ cd: 0.85, burstCd: 0.85 }), A({ dmg: 5 })],
    comet:     [A({ comets: 1 }),           M({ cd: 0.88 }),               AM({ dmg: 14 }, { impactR: 1.1 })],
    haymaker:  [A({ dmg: 5 }),              M({ cd: 0.88 }),               A({ dmg: 4, lifesteal: 1 })],
  };
  // what a step says on its level-up card
  var NOUN = { pellets: 'pellets', bolts: 'bolts', shells: 'shells', cutters: 'cutters', count: 'more',
               amount: 'more shots', comets: 'comets', pierce: 'more snacks it goes through' };
  T.stepDesc = function (st) {
    var out = [], f;
    if (st.add) for (f in st.add) {
      if (f === 'dmg' || f === 'baseDmg') out.push('Hits harder');
      else if (f === 'maxBonus') out.push('Bigger charge');
      else if (f === 'puddleDmg') out.push('Hotter puddles');
      else if (f === 'lifesteal') out.push('Heals more');
      else out.push('+' + st.add[f] + ' ' + (NOUN[f] || f));
    }
    if (st.mul) for (f in st.mul) {
      var pct = Math.round(Math.abs(st.mul[f] - 1) * 100);
      if (/cd|Cd|chargeTime/.test(f)) out.push('Fires ' + pct + '% faster');
      else if (f === 'life' || f === 'dur') out.push('Lasts ' + pct + '% longer');
      else out.push(pct + '% bigger');
    }
    return out.join(', ');
  };
  T.applyStep = function (w, st) {
    var f;
    if (st.add) for (f in st.add) if (typeof w[f] === 'number') w[f] += st.add[f];
    if (st.mul) for (f in st.mul) if (typeof w[f] === 'number') w[f] *= st.mul[f];
  };
  T.FIRE_ON_LEVEL = true;       // a level-up fires that weapon at once       vs: same
  // ---- MAIN STREET 3D arcade pace (v0.84.2, Mark: "the gameplay seems to
  // take too long, let's do more like 7 minutes"). The 3D run plays the
  // SAME 15:00 schedule above (waves, golden snacks, Big Frank, evolution
  // chests) on a faster stage clock, so everything arrives in 7:00; XP is
  // boosted so weapons still max out (and evolve) inside the shorter run.
  // Snack Attack (2D) keeps its 15:00.
  // SPIKE_MULT: the level 20 / 40 XP walls (XP_SPIKES) are sized for long
  // runs; at full size the 3D run froze at LV 40 for its last 2.5 minutes.
  // v0.99.42 (Mark: "I level up way too fast ... half as fast"): XP 1.0 -> 0.4.
  // Measured with a gem-chasing bot over a 7:00 Main Street run, levels at
  // 1:00 / 3:00 / 5:00 / 7:00 went 9 / 27 / 48 / 81 -> 6 / 15 / 27 / 44 (about
  // 55% of the old pace all run; x0.5 only cut it to ~60-70%: fewer levels =
  // fewer kills, it compounds). The curve itself stays VS's (5, +10 to 20, +13
  // to 40, +16 after; Megabonk's community curve is a smooth 5 + 5.3 x L^1.065).
  T.ARCADE3D = { RUN_SEC: 420, CLOCK: 900 / 420, XP_MULT: 0.4, SPIKE_MULT: 0.4,   // v0.98.1: XP 2.2 -> 1.0; v0.99.42: 1.0 -> 0.4
    // v0.98.1 (Mark: "enemy spawn too fast right off the beginning"): each
    // stage's crowd starts at START_CROWD of the schedule and ramps to full
    // over CROWD_RAMP_SEC (vs Megabonk: the crowd grows 5 -> 205 over a stage)
    START_CROWD: 0.3, CROWD_RAMP_SEC: 150,
    MOVE_MULT: 0.85 };                // v0.98.1: Danny runs 15% slower in 3D (Mark: "my movement is too fast")
  // MAIN STREET 3D ITEMS (v0.99.2): the rarity odds of an item from a
  // treasure / challenge chest. Luck multiplies everything above common by
  // (1 + luck x luckK)                         vs Megabonk: luck = better items
  T.ITEMS3D = { common: 60, rare: 28, epic: 10, legendary: 2, luckK: 1.5 };
  // MAIN STREET 3D STAGE SCRIPT (v0.98.0, the Megabonk wiki Mark shared,
  // docs/BUILD_PLAN_3D.md 2c). A tier = how many stages you play (Tier 1 =
  // 1, Tier 2 = 2, Tier 3 = 3); each stage is shorter and tougher, on a new
  // terrain layout, and you keep your build.
  T.STAGE3D = {
    LENGTHS: [420, 380, 340],          // run seconds per stage      vs 10:00, 9:00, 8:00
    // the script, as fractions of the stage                       vs the wiki's stage timelines
    SCRIPT: [
      [{ at: 0.30, type: 'mini' }, { at: 0.40, type: 'swarm', tier: 0 }, { at: 0.70, type: 'swarm', tier: 2 }, { at: 0.80, type: 'mini' }],
      [{ at: 0.22, type: 'mini' }, { at: 0.33, type: 'swarm', tier: 0 }, { at: 0.67, type: 'swarm', tier: 2 }, { at: 0.78, type: 'mini' }],
      [{ at: 0.19, type: 'mini' }, { at: 0.31, type: 'swarm', tier: 1 }, { at: 0.50, type: 'swarm', tier: 3 }, { at: 0.63, type: 'mini' }],
    ],
    SWARM_SEC: 21,                     // a swarm event's length    vs 30 s
    SWARM_RATE: 5,                     // swarm spawns per second (normal spawns stop; v0.98.1: 7 -> 5)
    MINI_SLOW: 0.4,                    // normal crowd while a miniboss is up   vs 25%
    MINIBOSSES: ['frank', 'crusher'],  // two per stage, no repeats until both are used
    CRUSHER_HP: 0.65,                  // x Big Frank's HP formula
    CRUSHER_R: 130, CRUSHER_SLAM: 14,  // its slam circle (px) + damage (v0.98.1: 150 / 20 -> 130 / 14; Frank's stomp is 15)
    PORTAL_AT: 0.57,                   // the boss portal opens at this part of the stage
    STAGE_HP: 0.5,                     // +50% snack + boss HP per later stage   vs run timer +10%/min
    STAGE_CROWD: 0.4,                  // +40% crowd per later stage            vs 0.4 x stage index
    // THE FINAL SWARM (at the end of the clock): every snack that spawns
    // gets HP x 4^minutes and damage x 2^minutes, x1.3 HP, x1.2 speed
    FINAL: { hpBase: 4, dmgBase: 2, hpX: 1.3, spdX: 1.2, perSec: 2.5, cap1: 400, cap2: 300 },
  };
  // MAIN STREET 3D LEVEL-UPS (v0.99.66, Step 1 of the PokéBonk homage; DECISIONS F27 #4).
  // A CURATED HAND: weighted tickets (your weapons and passives that can still level 2 each, your
  // hero's own weapon 3, only a few new ones on offer), at least one weapon card in every hand;
  // RARITY makes THAT card bigger (no random bonus stat) and only fades in as you level; REROLL /
  // SKIP / BANISH; an empty hand gives a quiet heal + gold instead of a window.
  //                                                         vs PokéBonk: tickets 2 / 2 / 3, forced move
  T.HAND3D = {
    OWNED: 2, SIGNATURE: 3, NEW_WEAPON: 1, NEW_PASSIVE: 1,
    NEW_WEAPONS_OFFERED: 3,          // unowned weapons that can enter one hand (besides your own)
    NEW_PASSIVE_CHANCE: 0.6,         // each unowned passive enters the pool with this chance      vs 25-65% by kind
    FORCE_WEAPON: true,
    EMPTY_HEAL: 0.2, EMPTY_GOLD: 15, // all maxed: heal 20% + 15 gold, no window                   vs 20% + 15 gold
    CD_FLOOR: 0.12,                  // no weapon fires faster than this (s)                         vs 0.12 s
  };
  // per-card rarity: base odds, the level each tier fades in over, how much bigger it makes the card
  T.RARITY3D = [
    { id: 'common',    name: 'COMMON',    col: '#cfd4e8', w: 70,   from: 0,  to: 0,  m: 1 },
    { id: 'uncommon',  name: 'UNCOMMON',  col: '#a8e04a', w: 24,   from: 0,  to: 0,  m: 1.2 },
    { id: 'rare',      name: 'RARE',      col: '#35d0ff', w: 5,    from: 3,  to: 10, m: 1.45 },
    { id: 'epic',      name: 'EPIC',      col: '#b45ce8', w: 0.9,  from: 8,  to: 18, m: 1.75 },
    { id: 'legendary', name: 'LEGENDARY', col: '#f2c33c', w: 0.12, from: 14, to: 26, m: 2.1 },
  ];
  T.RAR_WEAPON_DMG = 0.3;            // a weapon card's extra damage: 30% of (m - 1)  (RARE +14%, LEGENDARY +33%)
  T.RAR_EPIC_CD = 0.92;              // EPIC and LEGENDARY weapon cards also fire 8% faster
  T.RUNTOOLS3D = { REROLL: 2, SKIP: 2, BANISH: 1, SKIP_GOLD: 10 };   // a run's start (the shop adds more)   vs 2 / 2 / 1
  // MAIN STREET 3D ZONES (v0.99.66, Step 1 of the PokéBonk homage; DECISIONS F27, Mark: "3 zones
  // a stage, then the King"). A run is 3 ZONES of one stage, each a re-seeded version of its map
  // with its own TIME OF DAY; zones 1 and 2 end in a portal to the next zone, zone 3's portal leads
  // to the King. The snack schedule runs ON across the zones (one 15:00 schedule over the whole
  // run, like PokéBonk's zone head starts), and each zone keeps STAGE3D's tougher snacks.
  // TIERS3D is now pure difficulty (every tier plays 3 zones).
  //                                                                  vs PokéBonk: 3 zones of 10:00
  T.ZONES3D = {
    COUNT: 3,
    LENGTH: 180,                     // a zone's clock (s); at 0 the FINAL SWARM starts      vs 600 s
    CLOCK: 900 / 540,                // the 15:00 schedule over 9 minutes of zones
    PORTAL_AT: 0.6,                  // the zone portal opens at this part of the zone        vs the guardian
    // each zone's beats, at parts of the zone                       vs PB alpha 2:30, swarm, stampede, mini
    SCRIPT: [
      [{ at: 0.25, type: 'giant' }, { at: 0.40, type: 'swarm', tier: 0 }, { at: 0.55, type: 'mini' }, { at: 0.75, type: 'stampede' }],
      [{ at: 0.20, type: 'giant' }, { at: 0.35, type: 'swarm', tier: 1 }, { at: 0.50, type: 'mini' }, { at: 0.65, type: 'stampede' }, { at: 0.85, type: 'swarm', tier: 2 }],
      [{ at: 0.15, type: 'giant' }, { at: 0.30, type: 'swarm', tier: 2 }, { at: 0.45, type: 'mini' }, { at: 0.60, type: 'stampede' }, { at: 0.80, type: 'swarm', tier: 3 }],
    ],
    // a GIANT: one big, tough snack of the stage's crowd                      vs PB alpha x22 HP, x2 size
    GIANT: { hp: 14, size: 2.0, dmg: 1.6, xp: 20, kb: 0.15 },
    STAMPEDE: 12,                    // rollers in a stampede line                            vs PB 30-58
    // the TIME OF DAY per zone: a grade on the whole picture + the sky, fog and lights
    LOOKS: [
      { name: 'MORNING',          sky: null,      skyMix: 0,    tint: [1, 1, 1],          lift: [0, 0, 0],             sat: 1.0,  vig: 0.16, key: null,      keyI: 1.0,  hemiI: 1.0 },
      { name: 'GOLDEN AFTERNOON', sky: '#ffc982', skyMix: 0.55, tint: [1.07, 0.96, 0.80], lift: [0.025, 0.012, 0],     sat: 1.08, vig: 0.26, key: '#ffc27a', keyI: 1.05, hemiI: 0.95 },
      { name: 'SUNSET',           sky: '#a07ccc', skyMix: 0.65, tint: [0.86, 0.78, 0.98], lift: [0.035, 0.005, 0.045], sat: 0.96, vig: 0.38, key: '#ff9a6a', keyI: 0.75, hemiI: 0.8 },
    ],
  };
  // MAIN STREET 3D POWERS (v0.99.80, Mark: "see how Pokebonk does their power-ups and the scaling
  // throughout the game so that we can copy the same kind of like progression and their abilities, like
  // the average archetypes"; docs/pokebonk_study/combat.md 1-5, progression.md 1.1-1.5). Their RULES with
  // our own weapons (src3d/powers3d.js does the work; the 2D Snack Attack keeps WEAPON_LEVELS / PASSIVE_TUNE).
  T.POWERS3D = {
    // QUICK START (v0.99.97): KEVIN's jets and CARLOS's beam are slow and heavy: 30 and 37 snacks in the first minute, where DANNY and
    // MARK stop 90 to 100. A hero's OWN weapon starts this much sooner and harder and settles by SEC of the run (by time, never by
    // weapon level: a level-up must always feel stronger).                                       vs PB: every starter clears alike
    QUICK: { SEC: 180, strike: { cd: 0.34, dmg: 1.6 }, beam: { cd: 0.4, dmg: 1.5 } },
    // A WEAPON LEVEL: always +8% damage, plus 2 stats rolled from its archetype's list (3 on an EPIC or
    // LEGENDARY card), each as big as the card's rarity. The whole damage also climbs 4% a level.     vs PB the same
    LV_DMG: 0.08, CURVE: 0.04, ROLLS: 2, ROLLS_EPIC: 3,
    UP: { dmg: 0.22, cd: 0.08, count: 1, pierce: 1, bounce: 1, area: 0.15, speed: 0.15, dur: 0.20, crit: 0.05, status: 0.25 },   // vs PB the same
    CD_MAX: 0.25,                    // one card never cuts more than 25% of the wait                     vs 25%
    AREA_CAP: 2.4,                   // past 2.4x its size a weapon stops growing: the rest turns into damage (power 0.7)   vs PB the same valve
    STAR_MAX: 5,                     // an EVOLVED weapon levels on as stars 1-5                          vs PB fusion stars 1-5
    CRIT: 0.05,                      // everyone's chance to hit twice as hard                            vs 5% x1.75
    // PASSIVES: 8 levels, each worth its amount x the card's rarity (add up within a passive, multiply
    // with items / shrines / the shop)                                                                  vs PB 10 levels, 3-5 slots
    PASSIVE_MAX: 8,
    // how often a NEW passive of each family may enter a hand                                            vs PB .65 / .45 / .35 / .25
    FAMILY: { damage: 0.65, style: 0.45, grow: 0.35, tough: 0.25 },
    PER: { battery: 0.10, fan: 0.08, servo: 0.10, duplicator: 0.5, hawkeye: 0.05, lens: 0.12, slowcooker: 0.10, spicy: 0.12, shoes: 0.06,
           magnet: 0.20, clover: 0.10, growth: 0.10, greed: 0.15, coat: 5, leftovers: 18, soup: 0.6, lunchbox: 12, peel: 0.035, juice: 0.02, comic: 0.12, spicerack: 0.15 },
    SPICY_XP: 0.06,                  // EXTRA SPICY: +12% snacks and snack health for +6% XP and coins       vs PB Cursed the same
    GUARD_K: 45,                     // guard g takes g / (g + 45) off a hit                              vs PB armor / (armor + 45)
    DODGE_MAX: 0.6,                  //                                                                    vs 60%
    SHIELD_WAIT: 5, SHIELD_FILL: 0.25, // the lunch box refills 25% a second after 5 s without a hit
    FORTRESS_HEAL: 3,                // v1.0.3 FORTRESS FRUIT heals this per hit you take (6 gave back half of all damage: +50% life; 3 = +25%), at most ~5 a second like the juice box
    JUICE_CAP: 5,                    // the juice box heals at most 5 a second
    // XP to the next level: K x (A + B L + L^P): smooth, no walls at 20 / 40                              vs PB 8 + 5.5 L + L^1.8
    // K from the bot: a full run used to end near LV 17 (one finished weapon); now LV 8 / 14 / 21 / 26 at 1 / 2 / 3 / 4 minutes
    XP: { K: 0.55, A: 8, B: 5.5, P: 1.8 },
    // THE STREAK: snacks stopped in a row, less than WIN s apart; each mark pays once a run: coins, a
    // gem pull from MAGNET up, a heal from HEAL up                                                        vs PB the same marks
    STREAK: { WIN: 3, AT: [10, 25, 50, 100, 150, 200, 300, 400, 500, 750, 1000], GOLD: 3, GOLD_K: 0.04, MAGNET: 25, HEAL: 50, HEAL_K: 0.15, SAY: 50 },
  };
  // THE BIG MOVES (v0.99.81, Mark: "let's work on ultimate moves. Building them up and stuff"; PokéBonk's
  // ultimate, docs/pokebonk_study/combat.md 6; src3d/ult3d.js does the work). One per hero. It charges by
  // itself and faster the more snacks you stop; full = use it, or keep saving for the SUPER version; it
  // grows with your level.
  T.ULT3D = {
    CHARGE: 95,                      // seconds to fill with nothing else going on                           vs PB 95
    KILL: 0.004, BUDGET: 0.018,      // each snack stopped, and the most that can add a second: ~35-45 s in a crowd   vs .004 / .024
    ELITE: 0.03, MINI: 0.10, GIANT: 0.08, BOSS: 0.2,   // tougher ones, on top                                vs .03 / .08 / .2
    BOSS_RATE: 1.6,                  // it fills faster while a boss is up (there are few snacks to stop)
    OVER: 0.6,                       // past full it keeps filling at this speed, up to a second full bar = SUPER
    SUPER: 1.6,                      // a SUPER big move is this much stronger (and longer / wider)
    RANK_AT: [1, 10, 20], RANK: 0.3, // it grows at these levels, +30% each                                   vs +15% per evolution
    // its damage is counted in "ordinary snacks of right now", so it always clears a crowd, early or late
    TOUGH: 2.5,                      // elites and giants take up to this much more of it
    BOSS_CUT: 0.10,                  // the whole move takes about this much off a boss (x rank, x SUPER)
    CUTIN: 0.5,                      // the freeze while the portrait flies by                                vs .32
    SAFE: 0.8,                       // nothing hurts you during it, and this long after                      vs .6
    DANNY:  { SEC: 5.0, SEC_RANK: 1.0, SCALE: 2.3, SCALE_RANK: 0.35, STOMP: 0.36, R: 105, K: 1.3, SLAM_K: 2.6, SPEED: 1.2, WAVE_R: 760 },
    KEVIN:  { WAVES: 3, JETS: 3, GAP: 0.75, LANE: 118, LEN: 1080, SPEED: 1250, EVERY: 92, R: 80, K: 1.2, MEDKITS: 1 },
    MARK:   { SEC: 4.8, SEC_RANK: 0.6, N: 8, N_RANK: 3, RUN: 350, R: 60, K: 0.8, EVERY: 0.34, SCALE: 0.5, SPEED: 1.35, BOOM_R: 290, BOOM_K: 3 },   // v0.99.91
    CARLOS: { COMETS: 12, COMETS_RANK: 6, R: 72, K: 0.8, MOON_AT: 2.9, MOON_R: 350, MOON_R_RANK: 70, MOON_K: 5, PULL: 150 },
  };
  // THE BLENDER: WEAPON FUSION (v0.99.83; PokéBonk's fusion machine, docs/pokebonk_study/fusions.md; the
  // work is in src3d/fusion3d.js). Two finished weapons become one; the slot is free again.
  T.FUSE3D = {
    AT: 6,                           // both weapons need this level (or be evolved)                           vs PB 8, its top; but one of its zones is as long as our whole run
    DMG: 12,                         // one hit of a fusion, x its POW                                        vs PB 17 x 1.3
    POW: { balloon: 0.7, pizza: 0.43, boba: 0.84, airdrop: 0.7, mocha: 1.08, patch: 0.48, c_shatter: 0.32, c_caramel: 0.71, m_pop: 0.73, m_nacho: 0.57, f_frosty: 0.44, popcorn: 0.87, robots: 1.22, galaxy: 0.52, homerun: 0.64, confetti: 0.76, c_sugar: 0.72, c_boom: 0.29, m_slush: 0.67, f_spicy: 0.55, f_fizzy: 0.86, roller: 0.27, hole: 0.68, lasso: 0.86, globe: 0.34, dinner: 0.59, c_steam: 0.67, c_icecream: 0.48, m_bar: 0.78, f_sticky: 0.55, f_crunchy: 0.8 },                         // each fusion's own size, from the damage audit (a 1-star fusion of two level 8s ~ both of them, and a quarter more)
    EVO_PARENT: 1.35,                // each EVOLVED parent makes it this much stronger, for good             (PB has no evolutions)
    EVO_STARS: 1, STAR_KEEP: 0.5,    // ... and starts it a star higher, plus half the stars it had
    COUNT_KEEP: 0.5,                 // "1 more" rolls of both parents: this share carries over (x how many the fusion makes / 4)
    CD_MIN: 0.55,                    // both parents' speed rolls multiply, but never under this              vs PB cooldown floor
    BIG: 1.7,                        // a fusion never draws wider than this; more size turns into damage     vs PB 3.4 cap, ^0.7
    RANGE: 400,                      // it waits until a snack is this close
    STICK: 0.5,                      // the chance its hits leave their flavor
    SIP_MAX: 0.05,                   // BUBBLE TEA heals at most this much of your health a sip
    NEAR: [150, 260],                // where the machine stands when a zone starts
    COMES: 520, AGAIN: 14,           // farther than this when a fusion is ready: it comes to you (and again after so long)
    HAND_K: 1.25,                    // cards that lead to a fusion turn up a little more often
    NEW_GOLD: 40,                    // the first time you ever make one
    MAX_LIVE: 150,                   // the most moving pieces at once
  };
  // SNACK FLAVORS + COMBOS (v0.99.82; PokéBonk's statuses and reactions, docs/pokebonk_study/combat.md 3; the
  // work is in src3d/flavor3d.js). Every weapon has a flavor; a hit can leave it on a snack; the right SECOND
  // flavor sets off a named combo.
  T.FLAVOR3D = {
    // seconds each lasts (x your "lasts longer")                                                         vs PB burn 3, wet 5, chill, paralysis 3
    SPICY: 3, STICKY: 4, FROSTY: 4, FIZZY: 3, CRUNCHY: 4,
    BURN: 0.30, BURN_TICK: 0.5,      // sizzling: 30% of the hit every second                               vs 30%
    CHILLS: 3, FREEZE: 1.6, FROZEN_X: 1.2,   // 3 chills = frozen solid 1.6 s, and it takes 20% more        vs the same
    STUN: 0.4, STUN_EVERY: 1.1,      // tingling: a little stop every so often                              vs random 0.4 s stuns
    CRACK_X: 1.15,                   // cracked: takes 15% more                                             vs curse x1.25
    BOSS_TIME: 0.35, BIG_TIME: 0.6,  // it wears off bosses and big ones faster; neither can be frozen      vs the same
    // the chance a hit leaves its flavor (slow, heavy weapons often; rapid ones now and then)              vs 12% - 80%
    CHANCE: { grower: 0.3, ketchup: 0.6, espresso: 0.8, microwave: 0.25, grease: 0.25, strike: 0.5, pudding: 0.7, gumdrop: 0.9, sprinkle: 0.25, mines: 0.8, seeds: 0.4,
              freeze: 1, fridge: 0.6, straw: 0.6, beam: 0.35, resizer: 0.3, zap: 0.35, drone: 0.2, sentry: 0.2, vortex: 0.15 },
    CHANCE_OTHER: 0.18,
    // the combos: x = this hit, splash = share of it to everyone within r                                  vs shatter 2.6 + 70%, electrocuted 1.5 + 80% x12, steam 1.4, inferno 1.3
    COMBO: { shatter: { x: 2.6, splash: 0.7, r: 105 }, sugar: { x: 1.5, splash: 0.8, r: 190, n: 8 }, steam: { x: 1.4, r: 115, stun: 0.7 },
             caramel: { x: 1.3, r: 120 }, boom: { x: 1.4, splash: 0.6, r: 90 }, icecream: { x: 1.2 } },
    REST: 0.9,                       // the same snack rests this long between combos
    PER_FRAME: 5,                    // no more than this many combos start in one frame
    SAY_GAP: 0.5,                    // each combo's name pops up at most this often                        vs 0.25 s
    NEW_GOLD: 15,                    // gold the first time you ever find a combo
  };
  // MAIN STREET 3D SPAWN DIRECTOR (v0.99.72, Mark: "Lets balance to make it harder" -> "Analyze the
  // balancing done in pokebonk and apply similar logic"; docs/pokebonk_study/enemies.md 1.4-1.5,
  // progression.md 1.1 / 1.4). PokéBonk's rules, in our own numbers: the threat grows with TIME on
  // three curves, a crowd that grows with the square of time, elites that get commoner every
  // minute, and early snacks that are fewer but CHUNKIER. One PokéBonk zone (10:00) is about our
  // whole run (3 zones, 6-9 min: the same climb in player power), so every curve runs on the RUN
  // clock (minutes since the drop-in, across zones) and replaces the 2D WAVES' hp / dmg steps and the
  // per-zone STAGE_HP. The 2D Snack Attack keeps WAVES. Measured with tools/bot3d.js (MORTAL=1).
  T.DIRECTOR3D = {
    // snack HP x (1 + HP_LIN m + HP_SQ max(0, m - HP_SQ_FROM)^2), m = run minutes   vs PB zone 1: .3 / .15 from 1.5
    HP_LIN: 0.3, HP_SQ: 0.27, HP_SQ_FROM: 1.5,   // v0.99.80 HP_SQ .15 -> .27, HP_K .65 -> .76: builds grow faster now (POWERS3D), so snacks do too
    HP_K: 0.76,                                  // our scale: PokéBonk's curve on OUR weapons' numbers (bot-calibrated)
    // the EARLY CHUNK: x(EARLY_END + EARLY_ADD x (1 - m / EARLY_MIN)) HP, its XP up by EARLY_XP of that
    EARLY_END: 1.35, EARLY_ADD: 1.05, EARLY_MIN: 8, EARLY_XP: 0.35,           // vs PB 2.4 -> 1.35 over 8:00, XP +35% of it
    XP_K: 0.8,                                   // a snack's XP x this: the bigger crowd would level you too fast (v0.99.42's pace kept)
    DMG_LIN: 0.13,                                                           // snack damage x (1 + .13 m)   vs PB .13 / min
    // the CROWD: (C0 + C1 s + C2 (s / 60)^2) x CROWD_K, s = run seconds        vs PB virtual cap 10 + .65 s + 4.5 min^2
    C0: 10, C1: 0.45, C2: 4.5, CROWD_K: 0.4,     // ours refills at once (PB's early crowd is held back by its spawn income): a gentle first minute, then the square takes over
    ZONE_CROWD: 0.4,                             // x(1 + .4 per later zone) on the crowd       vs PB +60% per zone
    TRICKLE: 1.4,                                // above the crowd, extra spawns up to this x the crowd
    LIVE_CAP: 220,                               // snacks actually alive; past it each new one counts as several:
                                                 // HP and XP x (crowd / LIVE_CAP)              vs PB live cap 500-800 + weight
    LOW_PERF_CAP: 0.7,                           // a device still slow at the smallest render size: 70% as many (heavier) snacks  vs PB FPS governor
    // ELITES: chance per spawn BASE + PER_MIN m + PER_ZONE (zone - 1) + the tier's, none before FROM s
    ELITE: { BASE: 0.012, PER_MIN: 0.004, PER_ZONE: 0.03, FROM: 90, HP: 4.5, SIZE: 1.35, XP: 3, DMG: 1.3 },   // vs PB the same + x4.5 HP / 1.35 size / x6 XP (x3 here: ours come in bigger numbers)
    ROLE_HP: 0.7, ROLE_DMG: 0.7,                 // the ROLE snacks (dashers, flyers, shooters, splitters, rollers): HP curve ^ this, this share of the damage curve: they stay the light ones
    STAMPEDE_ZONE: 6,                            // a stampede has 6 more rollers each later zone   vs PB +8 per stage
  };
  // MAIN STREET 3D FAIR FIGHTS (v0.99.65, Step 0 of the PokéBonk homage; docs/PB_CRITIQUE.md,
  // docs/pb_compare/06_run.md RUN-6). The bot found King fights of 77 s to 1,460 s and a
  // HOTPLATE that never died (his HP followed your LEVEL). Now a boss is sized to YOUR
  // damage: the game measures your focused damage a second (the most you put into one
  // snack each second, averaged), and a boss gets that x a fight length. A boss can lose
  // at most maxHP / RATE a second (no one-shots), and a fight that runs long tires it out.
  T.FAIR3D = {
    DPS_WIN: 8,                  // seconds of focused damage averaged                 vs PB rolling meter
    DPS_K: 1.6,                  // the meter reads ~half a boss's real intake (snacks die in 1-2 hits); bot3d-calibrated
    MINI_SEC: 22,                // a miniboss lasts about this long                   vs PB 18 / 22 / 26 s
    MECH_K: 1.15,                // HOTPLATE a little longer than the others
    KING_SEC: [45, 52, 60],      // the King, by stage in the run                       vs PB 40 / 50 / 60 s
    TIER_K: 0.15,                // +15% fight length per tier above NORMAL           vs PB +15% per tier
    MAX_K: 4,                    // never above 4x the old level formula               vs PB cap 4x base
    FLOOR_K: 0.25,               // never below 25% of the boss's base HP
    RATE_MINI: 10, RATE_KING: 25,// a boss loses at most maxHP / RATE a second        vs PB maxHP / 25-35 s (guardian)
    RATE_BANK: 3,                // seconds of that budget it can bank for a burst     vs PB 3 s
    EXHAUST_AFTER: 2,            // past 2x its planned length it is EXHAUSTED         vs PB 2x
    EXHAUST_EVERY: 20, EXHAUST_MAX: 8,   // damage x2, x4, x8 every 20 s more             vs PB x2 every 20 s
    QUIET_ARENA: true,           // no snack spawns in the King's arena (he calls his own)
    GEM_PULL_R: 700,             // only gems this near (px) fly to you at the portal; coins all come
    RESUME_SAFE: 0.5,            // seconds of safety after a window closes            vs PB 0.4-0.6 s input lock
  };
  // MAIN STREET 3D BOSS RULEBOOK (v0.99.75, Mark: "Do it. Make it happen." -> the boss rulebook; the
  // PokéBonk study's boss rules, our own moves): every boss keeps you in the fight and gets harder the
  // longer it runs; a King changes at two health marks; no single hit can take most of your health.
  T.BOSSRULES3D = {
    KITE_R: 520, KITE_SEC: 3.0,      // farther than this for this long: it LEAPS onto you        vs PB anti-kite gap closers
    HUG_R: 40, HUG_SEC: 1.6,         // hugging it (its body + this) this long: it SHOVES you off
    IMPATIENT_AFTER: 30,             // seconds into a fight before it grows IMPATIENT              vs PB impatience
    IMPATIENT_RATE: 0.012,           // then +1.2% chase speed and -1.2% rest between moves a second
    IMPATIENT_MAX: 0.4,              // up to 40%
    PHASES: [0.66, 0.33],            // a KING changes at 66% and 33% of its health                 vs PB king phases
    PHASE_SEC: 1.8,                  // the change: it cannot be hurt this long (a ring rolls out: hop it)
    RAIN_EVERY: 3.2, RAIN_N: 3,      // the FINAL PHASE: stones rain on the arena every 3.2 s, 3 at a time
    HIT_CAP: 0.35,                   // one boss hit never takes more than 35% of your max health  vs PB sized hits
  };
  // MAIN STREET 3D snack RANKS (v0.99.53, Phase 2, the playtest: "later
  // minutes bring bigger, stronger kinds, not only the same small ones made
  // tougher"). From `at` (a part of the stage) a share of the walking snacks
  // spawn ranked up; the share grows to `share` over `ramp`. A SPICY snack is
  // armed too. Each later stage brings the ranks in SHIFT sooner.
  //                                     vs Megabonk: stronger enemy variants over a stage; VS: new types at 5 / 12 / 17
  T.RANKS3D = {
    SHIFT: 0.08,
    LIST: [
      { id: 'armed', at: 0.30, ramp: 0.20, share: 0.55, hp: 1.8, dmg: 1.2, spd: 1.0, size: 1.12, xp: 2,
        banner: 'THE SNACKS GRABBED FORKS!', sub: 'ARMED SNACKS ARE TOUGHER AND WORTH MORE', col: '#cfd4e8' },
      { id: 'spicy', at: 0.62, ramp: 0.20, share: 0.45, hp: 3.2, dmg: 1.4, spd: 1.15, size: 1.25, xp: 3,
        banner: 'SPICY SNACKS!', sub: 'RED HOT, FAST AND EXTRA TOUGH', col: '#ff6b3a' },
    ],
  };
  // MAIN STREET 3D difficulty TIERS (v0.92.0, Megabonk): win a tier to open
  // the next. hp/dmg scale every snack (and the bosses' HP), spawn scales
  // the crowd, gold scales coins (harder = richer).
  T.TIERS3D = [
    // v0.99.72 (Mark: "make it harder ... apply PokéBonk's logic"): PokéBonk's tier ratios. The
    // curves (DIRECTOR3D) now carry the difficulty; a tier multiplies them, plus faster snacks
    // (spd) and more elites (elite). Was HARD 1.7 / 1.25 / 1.25, SUPER 2.6 / 1.5 / 1.5.
    //                                                        vs PB hp 1/1.4/1.9, dmg 1/1.42/1.96, speed 1/1.08/1.16, amount 1/1.3/1.6, elite +0/4/8%
    { label: 'NORMAL', col: '#a8e04a', hp: 1,   dmg: 1,    spawn: 1,   spd: 1,    elite: 0,    gold: 1,   desc: 'The classic lunch rush.' },
    { label: 'HARD',   col: '#f2c33c', hp: 1.4, dmg: 1.42, spawn: 1.3, spd: 1.08, elite: 0.04, gold: 1.4, desc: 'Tougher snacks, bigger crowds, more gold.' },
    { label: 'SUPER',  col: '#ff6b6b', hp: 1.9, dmg: 1.96, spawn: 1.6, spd: 1.16, elite: 0.08, gold: 1.8, desc: 'Only for true Super Dudes. Lots of gold!' },
  ];
  // REASONS TO COME BACK (v0.99.90, phase 7; src3d/goals3d.js; docs/pb_compare/07_meta.md). Measured with
  // the bot: a great run banks 900-1,600 gold, a short one 5-300. A first step pays about a first SHOP upgrade.
  T.GOALS3D = {
    // each goal's steps: [how many, gold]                                   vs PB 80-6,000 dust at ~900 a run
    STEPS: {
      runs: [[1, 60], [10, 200], [50, 700]],            lv: [[10, 60], [20, 120], [30, 250], [40, 600]],
      zone: [[2, 80], [3, 160]],                        pops: [[500, 60], [5000, 200], [25000, 600], [100000, 1500]],
      elites: [[50, 60], [500, 200], [3000, 700]],     giants: [[1, 60], [10, 200], [50, 600]],
      minis: [[1, 60], [10, 200], [50, 600]],           kings: [[1, 300], [5, 600], [25, 1500]],
      realms: [[2, 300], [4, 600], [6, 1500]],          tier: [[2, 400], [3, 800]],
      golds: [[1, 300], [3, 700]],                      pots: [[50, 60], [500, 200], [2500, 600]],
      chests: [[10, 60], [100, 250], [500, 700]],       gold: [[1000, 60], [10000, 250], [50000, 900]],
      evo: [[1, 80], [5, 250], [15, 800]],              fuse: [[1, 100], [10, 400], [30, 1500]],
      combos: [[3, 80], [6, 200]],                      bigs: [[1, 40], [25, 150], [150, 500]],
      supers: [[1, 60], [20, 300]],                     heroes: [[2, 300], [3, 600], [4, 1000]],
      jobs: [[3, 80], [30, 400], [100, 1200]],          herolv: [[5, 200], [10, 500], [20, 2000]],
      events: [[1, 60], [10, 200], [60, 700]],          dares: [[1, 80], [10, 300], [50, 1000]],
      course: [[2, 100], [4, 400], [7, 1500]],          slams: [[10, 60], [200, 250], [1500, 800]],
    },
    // TODAY'S JOBS: one from each row, [what, how many]; easy = any run, hard = a good run   vs PB 3 a day, 60 / 100 / 160 + 50
    JOBS: [
      [['pops', 200], ['pots', 12], ['chests', 3], ['gold', 100], ['bigs', 2]],
      [['pops', 800], ['lv', 15], ['giants', 1], ['minis', 1], ['elites', 40], ['combos', 40], ['stage', 300], ['hero', 300]],
      [['zone', 3], ['lv', 25], ['evos', 1], ['fuses', 1], ['kings', 1], ['minis', 3], ['chests', 20]],
    ],
    JOB_GOLD: [60, 100, 160], JOB_BONUS: 80,
    // MEDALS: beat the King in this many seconds. [_, bronze = any win, silver, gold, champion]. The portals open
    // at 1:48 of each zone: a bot that never waits wins in about 6:30, staying to the end of each zone takes 10:00+.   vs PB 21:00 / 15:00 / 10:30
    MEDAL: [0, 1e9, 570, 480, 420],
    MEDAL_BIG: { jungle: 30 },          // a map twice the size: longer walks to the portals     vs PB +180 s
    SAVE_SEC: 8,                        // write the counters this often in a run
  };
  // MARK'S SPARKS (v1.0.1; Mark: "do what you think is best"): a snack he POPS throws SPARKS bolts (no suit, first suit,
  // second suit: his coils do something) to snacks up to JUMP px past the pop, for K of
  // its damage; an ordinary snack stands still STUN s. Only a first pop sparks (never a chained one), so it cannot run away.
  T.SPARK3D = { SPARKS: [1, 2, 3], JUMP: 130, K: 0.35, STUN: 0.4, LIFE: 0.22 };
  // HOW IT FEELS (v0.99.99, phase 8; src3d/feel3d.js; docs/pb_compare/02_player.md PLY-5.06, 5.07, 10.07, 11.04)
  T.FEEL3D = {
    // SNACK SLAM: SLIDE in the air, higher than MIN_H units. A fall of FULL_H is the biggest one: R px, K = ordinary snacks' worth of damage
    //                                          vs PB from 1.2 up, 34 units/s, (12 + 1.5 x level) x (1 + 2s), 3.2 to 6.5 units, stuns, 2 s apart
    SLAM: { MIN_H: 0.9, SPEED: 30, FULL_H: 5, R: [92, 185], K: [0.25, 1.25], TOUGH: 0.5, STUN: 0.7, CD: 2, SAFE: 0.3 },
    // the hero's body, easing back EASE a second (+ short and wide, - tall and thin)   vs PB hop -.5, land .6, hurt .5, slide .4, 10 a second
    SQUASH: { HOP: 0.5, LAND: 0.55, LAND_V: 4, HURT: 0.5, SLIDE: 0.4, DIVE: 0.7, SLAM: 1, EASE: 9 },
    // the view: PER degrees for every unit a second over FROM, up to MAX; TALL = this much of it on an upright phone    vs PB .8 over 8, up to 10
    // a KING's fight (v1.0.1): the camera steps back to DIST (never closer than yours), tilts TILT flatter and aims UP higher, so you see his face
    KING: { DIST: 7.4, TILT: 0.16, UP: 1.5, EASE: 2.2, TALL: 0.35 /* this much of it on an upright phone */ },
    VIEW: { FROM: 5.6, PER: 1.5, MAX: 9, EASE: 6, TALL: 0.55, SLAM: 11 },
  };
  // DANNY'S TIPS (v0.99.99): seconds between two, how long you have to do it, gold for doing it, safe after it, ms before it can be closed;
  // after KNOWS runs the BASICS are taken as known                                    vs PB ~17 lessons, each pauses and sets a goal
  T.TIPS3D = { GAP: 11, NOW: 5 /* a tip about danger waits only this long */, DO_SEC: 25, GOLD: 5, SAFE: 0.6, LOCK: 600, KNOWS: 3, BASICS: ['move', 'shoot', 'gems', 'hop'] };
  // ENDLESS LUNCH (v0.99.98, phase 7 part 4; the last part of src3d/events3d.js; docs/pb_compare/ META-9.02, RUN-17.01): a tour of
  // every stage, one COURSE each (a zone, then that stage's King), round and round, until you fall.
  //                                                                       vs PB Survival: a boss every 5 min of a 30 min run, new land after it
  T.ENDLESS3D = {
    HEAL: 0.35,                      // after a King: this much of your health back
    // the first King comes at 1:48 (a normal run's at 5:24 or later): he hits at HIT0, each later one HIT harder, up to HIT_MAX (the 35%-of-your-
    // health rule moves with it below 1, never above)
    HIT0: 0.6, HIT: 0.1, HIT_MAX: 1.6,
    // the snacks' curves (DIRECTOR3D) run on the time spent among SNACKS: the King's arena does not count (no XP there)
  };
  // DARES (v0.99.97, phase 7 part 3; the second half of src3d/events3d.js; docs/pb_compare/ RUN-4.04, RUN-4.05): at every portal, pick
  // 0 to 3 of them. A zone's end when its portal opens (a chest each), the King's when he falls (gold each).
  T.DARE3D = {
    OFFER: 3,                        // how many are on the table                                          vs PB 3 seals, each a free chest
    GOLD: 80,                        // each King dare you win (x the tier's gold)
    CROWD: 1.33, TOUGH: 1.4, FAST: 1.2, HITS: 1.4, ROLL_EVERY: 20,                                       // vs PB a roar: +30% HP, +12% damage
    QUICK: 0.3, BIG: 1.33, STRONG: 1.3,        // the King: rests this much less, health, hits             vs PB Swift +25%
    PARTY_EVERY: 8, PARTY_N: 5, PARTY_MAX: 15,                                                           // vs PB Horde: 6 elites every 8 s
    CLOCK: 1.5,                      // beat him within this x his planned fight                            vs PB the same
    ROCKS_EVERY: 3.4, ROCKS_N: 2,
  };
  // CITY EVENTS (v0.99.96, phase 7 part 3; src3d/events3d.js; docs/pb_compare/06_run.md RUN-12)
  T.CITY3D = {
    AT: [[0.28, 0.33], [0.06, 0.24], [0.05, 0.24]],   // one in each zone, somewhere in this part of it   vs PB 1 / 2 / 2 in zones 3x as long
    LAST: 0.86, RETRY: 5,            // never this late in a zone; a boss or a swarm is on: try again (s)   vs PB 15 s
    SEC: { rain: 30, pies: 28, jello: 28, piggy: 25 },                                                   // vs PB 25-45 s
    TIER: [1, 1.2, 1.4],             // more pies on the harder tiers                                        vs PB the same
    XP_SHARE: 0.35, GOLD: 10,        // the present: this part of a level, + gold x the zone                 vs PB 35% of a level
    BLEND: 2, FOG: 0.6,              // the sky changes over 2 s                                             vs PB 3 s
    RAIN: { GRIP: 2.4, SPEED: 1.18, SLIP: 0.17, DOWN: 1.3, STREAKS: 260, FALL: 15 },   // GRIP: lower = more skid; SLIP: a snack's chance to fall each second
    // a pie every EVERY s (slow to fast), AT_YOU of them at your feet; FUSE = the red circle's time          vs PB a bolt every .9-1.6 s, 35% at you, 30% of a foe's HP
    PIES: { EVERY: [0.62, 0.34], AT_YOU: 0.3, FUSE: 1.15, R: 58, DMG: 9, CAP: 0.12, SNACK: 0.35, TOUGH: 0.15, BIG: 0.03 },
    // GRAV: your fall in jello; a WAVE every so many s tosses the crowd up TOSS (units/s) under G; a landing of MIN..MAX units/s = R px, K ordinary snacks
    JELLO: { GRAV: 0.5, WAVE: 3.8, REACH: 720, TOSS: [5, 8], G: 13, MIN: 5.5, MAX: 12, R: [78, 150], K: [0.5, 1.5] },
    // HP: ordinary snacks, or this many seconds of your damage; SPEED x yours; COINS along the way + BONUS when it breaks
    PIGGY: { HP: 7, SEC_OF_DAMAGE: 6, SPEED: 1.02, START: 250, FAR: 270, WAIT: 400, COINS: 20, BONUS: 15 },   // vs PB x9-30 HP, 30 piles of coins
  };
  // GROWING YOUR HEROES (v0.99.94, phase 7 part 2; src3d/hero3d.js; docs/pb_compare/ PLY-9, PLY-16, META-4)
  // HERO LEVELS, kept between runs. A run's XP: 8 a minute + 2 x root of the snacks + 15 a boss (12 at most) + a win
  // 60 x (1 + tier): the formula is PB's friendship. A level costs BASE + GROW x level^1.5.    vs PB 80 + 50 x, 30 levels, runs twice as long
  // So: a short first run (~70) is a level-up already, a great run ~200, level 10 ~25 good runs, level 20 ~85.
  T.HEROLV3D = { PER_MIN: 8, PER_ROOT: 2, PER_BOSS: 15, BOSS_CAP: 12, WIN: 60, BASE: 40, GROW: 25, MAX: 20 };
  // SUIT UPGRADES inside a run (the BIG MOVE grows at the same levels: one big moment, not two)
  T.SUIT3D = {
    AT: [10, 20],                    // run levels                                            vs PB each character's own levels (~16 / 36)
    DMG: 0.12, HP: 0.12,             // hits harder, more health                               vs PB +12% / +12% a stage
    HEAL_MIN: 0.5, HEAL_ADD: 0.3,    // at least half your health, then 30% more                vs PB the same
    SHOW: 1.3, END: 3.4, SAFE: 2.0,  // the change, the end of the show, safe after it (s)     vs PB 3.6 s, 2.6 s safe
    PUSH: 230,                       // the snacks this near are blown back
  };
  // MAIN STREET 3D run ending (v0.90.0, the Megabonk homage): a BOSS PORTAL
  // opens mid-run; step in to fight KING FRANK for the win. Wait until the
  // clock runs out and the FINAL SWARM comes (the portal stays open).
  T.PORTAL3D = {
    OPEN_AT: 240,               // run seconds (4:00 of 7:00; Big Frank comes at 3:30)
    ENTER_SEC: 2,               // stand in the portal this long to go through
    RADIUS: 60,                 // px, the portal's zone
    ARENA_R: 430,               // px, the boss arena (an invisible fence + light posts)
    KING_HP: 1.6,               // x Big Frank's HP formula
    KING_SCALE: 1.25,           // x Big Frank's size
    WIN_DELAY: 3,               // seconds of celebration before the results
  };
  // MAIN STREET 3D loot (v0.89.0, the Megabonk homage: gold-cost chests, pots,
  // rarity). Gold picked up still goes to the shop wallet; chests spend it.
  T.LOOT3D = {
    CHEST_ODDS: 0.5,            // chance a district chunk holds a gold-cost chest
    CHEST_PRICE: 12,            // the first chest's price
    CHEST_PRICE_STEP: 8,        // each chest opened makes the next one dearer
    CHEST_GOLD: [0, 4],         // gold back from a paid chest (the loot is the point)
    POTS_PER_CHUNK: [0, 1],     // breakable pots per chunk, +1 in open sections (v0.95.0: ~80, Megabonk ~45)
    POT_COINS: [2, 5],          // coins from a pot (fewer pots, so each pays more)
    POT_TABLE: [                // what else a pot can hold (weights)
      { kind: 'none', w: 70 }, { kind: 'coinbag', w: 12 }, { kind: 'medkit', w: 8 },
      { kind: 'gem', w: 8 }, { kind: 'vacuum', w: 2 },
    ],
    // level-up card RARITY: odds (luck shifts them up) + the bonus stat it adds
    RARITY: [
      { id: 'common',    name: 'COMMON',    col: '#cfd4e8', w: 62,  bonus: 0 },
      { id: 'uncommon',  name: 'UNCOMMON',  col: '#a8e04a', w: 24,  bonus: 0.5 },
      { id: 'rare',      name: 'RARE',      col: '#35d0ff', w: 10,  bonus: 1 },
      { id: 'epic',      name: 'EPIC',      col: '#b45ce8', w: 3.4, bonus: 1.5 },
      { id: 'legendary', name: 'LEGENDARY', col: '#f2c33c', w: 0.6, bonus: 2 },
    ],
    RARITY_LUCK: 1.5,
    KILL_COIN_ODDS: 0.1,        // 3D: a pop drops a coin a bit more often (chests need gold)           // luck multiplies the odds of everything above common
  };
  T.EVO_MASTERY = 1.5;          // an evolved weapon's damage x this          vs: evolutions far outclass level 8

  // ================================================== HERO GROWTH
  // v0.81.2 (VS parity phase 6): each hero grows every `every` levels, up to
  // `max` times, on top of their starting perk, so they come online over
  // a run. Our own heroes and numbers, VS's pattern.
  // vs: Antonio +10% Might every 10 levels to +50%; Arca -5% cooldown every
  //     10 to -15%; others grow XP / speed / area on a level schedule.
  // `grow(st, n)` applies step n (1, 2, ...) to both the base stat and the
  // live one, so items that recompute from the base keep the growth.
  var ratio = function (per, n, sign) { return (1 + sign * per * n) / (1 + sign * per * (n - 1)); };
  T.HERO_GROWTH = {
    danny:    { every: 10, max: 5, label: 'Hits 10% harder every 10 levels',
                call: 'HITS HARDER!', grow: function (st, n) { var f = ratio(0.10, n, 1); st.heroDmg *= f; st.dmgMult *= f; } },
    victoria: { every: 10, max: 4, label: 'Fires faster every 10 levels',
                call: 'FIRES FASTER!', grow: function (st, n) { var f = ratio(0.04, n, -1); st.heroCd *= f; st.cdMult *= f; } },
    josh:     { every: 10, max: 4, label: 'Get hurt less every 10 levels',
                call: 'TOUGHER!', grow: function (st) { st.metaArmor = (st.metaArmor || 0) + 1; st.armor = (st.armor || 0) + 1; } },
    kevin:    { every: 10, max: 4, label: 'Bigger blasts every 10 levels',
                call: 'BIGGER BLASTS!', grow: function (st, n) { var f = ratio(0.10, n, 1); st.metaArea = (st.metaArea || 1) * f; st.areaMult *= f; } },
    carlos:   { every: 10, max: 4, label: 'More double hits every 10 levels',
                call: 'MORE DOUBLE HITS!', grow: function (st) { st.critChance = (st.critChance || 0) + 0.03; } },
    nayah:    { every: 10, max: 4, label: 'Heals more every 10 levels',
                call: 'HEALS MORE!', grow: function (st) { st.metaRegen = (st.metaRegen || 0) + 0.3; st.regen = (st.regen || 0) + 0.3; } },
  };
  // (v0.99.91 SUPER DUDE MARK, 3D only: Danny hits harder, Mark fires faster)
  T.HERO_GROWTH.mark = { every: 10, max: 5, label: 'Fires 5% faster every 10 levels',
    call: 'FIRES FASTER!', grow: function (st, n) { var f = ratio(0.05, n, -1); st.heroCd *= f; st.cdMult *= f; } };
  // a hero's starting weapon begins above level 1 (Snack only). Victoria's
  // Sentry Bot was the weakest opener (careers: deaths at 1-4 min)
  // vs: some VS characters start with a bonus (+1 Amount, +10% Speed)
  T.HERO_START_RANKS = { victoria: 1 };
  T.heroGrow = function (scene) {
    var h = scene.hero && T.HERO_GROWTH[scene.hero.id];
    if (!h || scene.level % h.every !== 0) return;
    var n = scene.level / h.every;
    if (n > h.max) return;
    h.grow(scene.stats, n);
    if (scene.floatText) scene.floatText(scene.hero.name + ' GROWS! ' + h.call, 0xa8e04a);
  };

  // ================================================== CHESTS, GOLD, SHOP
  // chest contents: 1 / 3 / 5 rewards (5 rolled first, then 3), each
  // chance x (1 + luck); gold paid on top.
  // vs: typical boss row 5-item 3% / 3-item 10% / 1-item 100%, x totalLuck;
  //     chest gold 100-200 / 300-600 / 500-1,000 (VS-sized economy).
  T.CHEST = {
    normal: { three: 0.10, five: 0.02, gold: [15, 40] },     // v0.81.3: twice the chests now (14 elites)
    boss:   { three: 0.70, five: 0.30, gold: [120, 200] },
    paid:   { three: 0.12, five: 0.03, gold: [0, 4] },        // MAIN STREET 3D gold-cost chests (v0.89.0)
  };
  // a regular pop rarely drops a coin (gold is not a kill salary)
  T.COIN_ODDS = 0.05;           // vs: coins come from light sources, not kills
  // seconds between breakable crates (kids get more than the template's 20-45 s)
  T.CRATE_EVERY = 16;           // vs: light sources (braziers) on the map
  // what a crate drops (weights)
  // vs: light-source weights coin 50 / bag 10 / rich bag 1 / chicken 12 /
  //     clock 2 / rosary 1 / vacuum 2 (non-gold x luck)
  T.CRATE_TABLE = [
    { kind: 'coin',    w: 34 },
    { kind: 'coinbag', w: 10 },
    { kind: 'medkit',  w: 26 },
    { kind: 'vacuum',  w: 10 },
    { kind: 'bomb',    w: 8 },
    { kind: 'freeze',  w: 7 },
    { kind: 'penny',   w: 5 },
  ];
  // PowerUp price = (base x (owned + 1) + floor(20 x 1.1^all ranks)) x this.
  // vs: same formula at x1, but VS runs pay VS-sized gold; ours bank ~130.
  T.PRICE_SCALE = 0.5;
  T.HERO_PRICE_STEP = 0.10;     // +10% of base per hero already bought     vs: a surcharge (formula unverified)
  T.HERO_PRICE_CAP = 2.0;       // never above 2x base

})(PC.SNACK);

// apply the stage tuning onto the content rows (data.js loads first)
(function () {
  var S = PC.SNACK;
  if (!S.STAGES) return;
  S.STAGES.forEach(function (st) {
    var t = S.STAGE_TUNE[st.id];
    if (!t) return;
    st.mods = t.mods; st.otSpeed = t.otSpeed; st.gate = t.gate;
  });
})();
