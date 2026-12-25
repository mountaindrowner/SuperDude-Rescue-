// powers3d.js - THE POWERS (v0.99.80, Mark: "let's see how Pokebonk does their
// power-ups and the scaling throughout the game so that we can copy the same
// kind of like progression and their abilities, like the average archetypes").
// Learned from docs/pokebonk_study (their rules, our own weapons, words, art):
//  1. ARCHETYPES: every weapon IS one of ~20 behaviours; the archetype says which
//     stats a level-up can roll for it (PC3.ARCH3D below).
//  2. ROLLED LEVELS: +8% damage and 2 random stats of its archetype (3 on an EPIC
//     card), sized by the card's rarity; the card says the exact numbers.
//  3. EVOLVED weapons keep what you built and level on (stars 1-5).
//  4. 19 PASSIVES in four families, 8 levels each, sized by rarity.
//  5. Six NEW WEAPONS for the archetypes we had no answer to: rapid burst, wave,
//     trap, drain, charge, meteor.
//  6. A smooth XP curve and the STREAK.
// Every number: PC.SNACK.POWERS3D (src/snack/tuning.js).
window.PC3 = window.PC3 || {};
(function () {
  var S = PC.SNACK, P3 = S.POWERS3D, U = 32, W = PC3.WEAPONS, Run = PC3.Run.prototype;
  if (!P3) return;
  function pct(v) { return Math.max(1, Math.round(v * 100)); }

  // ---- 1. the archetypes ----------------------------------------------------
  // f: which of the weapon's own numbers each stat moves; n: the word for one more
  // of what it shoots; max: the most it may ever have; perk: what level 5 adds
  var A = PC3.ARCH3D = {
    resizer:   { arch: 'BOLT',      f: { dmg: ['dmg'], cd: ['cd'], count: ['amount'], pierce: ['pierce'], speed: ['speed'], crit: 1 }, n: 'ray', max: 8 },
    grower:    { arch: 'SWELL',     f: { dmg: ['dmg', 'popDmg'], cd: ['cd'], count: ['amount'], area: ['popR'], speed: ['speed'], crit: 1 }, n: 'ray', max: 7, perk: { set: { shove: 2.4 }, say: 'Pops send snacks flying!' } },
    blaster:   { arch: 'SPREAD',    f: { dmg: ['dmg'], cd: ['cd'], count: ['pellets'], pierce: ['pierce'], crit: 1 }, n: 'pellet', max: 18, step: 2 },
    popper:    { arch: 'BURST',     f: { dmg: ['dmg'], cd: ['cd'], count: ['kernels'], pierce: ['pierce'], speed: ['speed'], crit: 1 }, n: 'kernel', max: 14 },
    sprinkle:  { arch: 'SEEKER',    f: { dmg: ['dmg'], cd: ['cd'], count: ['count'], speed: ['seek'], crit: 1 }, n: 'sprinkle', max: 14 },
    jaw:       { arch: 'BOUNCER',   f: { dmg: ['dmg'], cd: ['cd'], count: ['count'], bounce: ['bounces'], area: ['scale'], crit: 1 }, n: 'candy', ns: 'candies', max: 7 },
    cutter:    { arch: 'BOOMERANG', f: { dmg: ['dmg'], cd: ['cd'], count: ['cutters'], dur: ['out'], crit: 1 }, n: 'cutter', max: 7 },
    freeze:    { arch: 'FROST',     f: { dmg: ['dmg'], cd: ['cd'], count: ['bolts'], status: ['slowMs'], crit: 1 }, n: 'ice shot', max: 8 },
    espresso:  { arch: 'CHARGED',   f: { dmg: ['baseDmg', 'maxBonus'], cd: ['chargeTime'], crit: 1 }, perk: { set: { splash: true }, say: 'Shots splash!' } },
    zap:       { arch: 'CHAIN',     f: { dmg: ['dmg'], cd: ['cd'], count: ['jumps'], crit: 1 }, n: 'jump', max: 14 },
    whisk:     { arch: 'ORBIT',     f: { dmg: ['dmg'], count: ['count'], area: ['radius'], speed: ['degS'], crit: 1 }, n: 'whisk', max: 7 },
    lasso:     { arch: 'AURA',      f: { dmg: ['dmg'], cd: ['tickCd'], area: ['rMin', 'rMax'], crit: 1 } },
    salt:      { arch: 'NOVA',      f: { dmg: ['dmg'], cd: ['cd'], area: ['radius'], crit: 1 } },
    pineapple: { arch: 'SPIKES',    f: { dmg: ['dmg'], count: ['spikes'], crit: 1 }, n: 'spike', max: 26, step: 2 },
    skillet:   { arch: 'SWING',     f: { dmg: ['dmg'], cd: ['cd'], area: ['reach'], crit: 1 }, perk: { set: { both: true }, say: 'Swings both ways!' } },
    microwave: { arch: 'CONE',      f: { dmg: ['dmg', 'popDmg'], cd: ['cd'], area: ['range'], crit: 1 } },
    beam:      { arch: 'BEAM',      f: { dmg: ['dmg'], cd: ['cd'], area: ['width'], count: ['beams'], crit: 1 }, n: 'beam', max: 5 },
    pudding:   { arch: 'WAVE',      f: { dmg: ['dmg'], cd: ['cd'], area: ['width'], speed: ['speed'], count: ['waves'] }, n: 'wave', max: 4 },
    ketchup:   { arch: 'LOB',       f: { dmg: ['dmg', 'puddleDmg'], cd: ['cd'], count: ['shells'], area: ['burstR'], dur: ['puddleLife'] }, n: 'splat', max: 8 },
    gumdrop:   { arch: 'METEOR',    f: { dmg: ['dmg'], cd: ['cd'], count: ['count'], area: ['radius'], crit: 1 }, n: 'gumball', max: 6 },
    strike:    { arch: 'STRIKE',    f: { dmg: ['dmg'], cd: ['cd'], count: ['count'], area: ['radius'], crit: 1 }, n: 'blast', max: 14 },
    pin:       { arch: 'CHARGE',    f: { dmg: ['dmg'], cd: ['cd'], count: ['pins'], area: ['width'], speed: ['speed'], crit: 1 }, n: 'pin', max: 6 },
    mines:     { arch: 'TRAP',      f: { dmg: ['dmg'], cd: ['cd'], count: ['count'], area: ['radius'], dur: ['life'] }, n: 'trap', max: 8 },
    seeds:     { arch: 'PATCH',     f: { dmg: ['dmg'], cd: ['cd'], area: ['radius'], dur: ['life'] } },
    grease:    { arch: 'TRAIL',     f: { dmg: ['dmg'], area: ['segR'], dur: ['life'] }, perk: { set: { slow: true }, say: 'Slows snacks too!' } },
    vortex:    { arch: 'VORTEX',    f: { dmg: ['dmg'], cd: ['cd'], area: ['radius'], dur: ['dur'], status: ['pull'] }, perk: { set: { grind: true }, say: 'Grinds the pile!' } },
    fridge:    { arch: 'WALL',      f: { dmg: ['dmg'], cd: ['cd'], area: ['length'], dur: ['life'] } },
    straw:     { arch: 'DRAIN',     f: { dmg: ['dmg'], cd: ['cd'], count: ['sips'], status: ['sip'], crit: 1 }, n: 'sip', max: 10 },
    drone:     { arch: 'HELPER',    f: { dmg: ['dmg'], cd: ['fireCd'], count: ['count'], area: ['range'], crit: 1 }, n: 'helper', max: 4 },
    sentry:    { arch: 'TURRET',    f: { dmg: ['dmg'], cd: ['fireCd'], count: ['maxTurrets'], area: ['range'], dur: ['life'], crit: 1 }, n: 'turret', max: 6 },
  };

  // ---- 5. the six new weapons (numbers: PokéBonk's archetype table on our scale) --------
  function nw(k, title, desc, base, evo) {
    W[k] = { title: title, icon: 'icon_weapon_' + k, desc: desc, base: base, lv: [], lvDesc: [] };
    PC.EVOLUTIONS = PC.EVOLUTIONS || [];
    if (!PC.EVOLUTIONS.some(function (e) { return e.base === k; })) PC.EVOLUTIONS.push({ base: k, requires: evo[0], name: evo[1], desc: evo[2], apply: evo[3] });
  }
  nw('popper', 'POPCORN POPPER', 'Pops a quick burst of popcorn', { cd: 1.15, dmg: 8, kernels: 4, pierce: 0, speed: 560 },
    ['fan', 'POPCORN MACHINE', 'Popcorn that never stops!', function (w) { w.kernels = 9; w.dmg = 17; w.cd = 0.6; w.pierce = 1; }]);
  nw('pudding', 'PUDDING WAVE', 'A wave rolls over a line of snacks', { cd: 2.4, dmg: 15, width: 120, speed: 300, waves: 1 },
    ['servo', 'PUDDING TSUNAMI', 'Giant waves on both sides!', function (w) { w.width = 210; w.dmg = 40; w.cd = 1.8; w.waves = 2; w.around = true; }]);
  nw('mines', 'JELLO TRAPS', 'Drops jello that goes boom', { cd: 2.6, dmg: 20, count: 2, radius: 58, life: 14 },
    ['slowcooker', 'JELLO MINEFIELD', 'Booms that leave more jello!', function (w) { w.count = 4; w.dmg = 40; w.radius = 78; w.cd = 2.2; w.split = true; }]);
  nw('straw', 'SMOOTHIE STRAW', 'Sips snacks and heals you', { cd: 1.3, dmg: 28, sips: 2, range: 250, sip: 1 },
    ['leftovers', 'MEGA SMOOTHIE', 'Sips a whole crowd!', function (w) { w.sips = 7; w.dmg = 64; w.cd = 0.9; w.sip = 1.6; w.range = 330; }]);
  nw('pin', 'ROLLING PIN', 'Rolls through a line of snacks', { cd: 2.3, dmg: 20, pins: 1, width: 46, speed: 420 },
    ['shoes', 'STEAMROLLER', 'Giant pins flatten everything!', function (w) { w.pins = 3; w.dmg = 52; w.width = 80; w.cd = 1.5; }]);
  nw('gumdrop', 'MEGA GUMBALL', 'Drops a giant gumball on snacks', { cd: 4, dmg: 40, count: 1, radius: 74 },
    ['battery', 'GUMBALL STORM', 'Gumballs rain everywhere!', function (w) { w.count = 4; w.dmg = 66; w.radius = 92; w.cd = 2.8; }]);
  // v0.99.91 SUPER DUDE MARK's GROW RAY (Mark: "he's just the other side of the coin"): Danny's ray shrinks, his grows
  nw('grower', 'GROW RAY', 'Grows snacks until they pop like balloons', { cd: 0.74, dmg: 10, amount: 1, speed: 500, range: 420, popAt: 3, popDmg: 12, popR: 62 },
    ['growth', 'BALLOON PARTY', 'Every snack is a balloon!', function (w) { w.amount = 3; w.dmg = 24; w.popDmg = 34; w.popR = 86; w.cd = 0.58; w.popAt = 2; }]);
  W.grower.hero = 'mark';
  PC3.HERO_KIT.mark = 'grower';
  PC3.HERO_ABILITY.mark = { name: 'SHOCKING POP', line: 'Popped snacks grow others and shoot sparks.' };
  if (PC.ROSTER && !PC.ROSTER.some(function (h) { return h.id === 'mark'; })) PC.ROSTER.push({ id: 'mark', name: 'MARK', role: 'THE OTHER SUPER DUDE', art: 'char_danny', scale: 1.0 });     // the 3D page only: the 2D game has no art of him
  // the resting heroes' weapons (they are not in the picker) join everybody's pool
  ['sentry', 'lasso', 'seeds'].forEach(function (k) { if (W[k]) W[k].hero = null; });
  W.blaster.base.pierce = 0;
  // v0.99.80 the DPS audit on rolled levels (tools note in HANDOVER): the quiet ones up, the runaways down
  [['salt', 11], ['freeze', 21], ['fridge', 14], ['sprinkle', 11], ['sentry', 15], ['pineapple', 10], ['microwave', 5]].forEach(function (d) { if (W[d[0]]) W[d[0]].base.dmg = d[1]; });
  W.microwave.base.popDmg = 9;
  if (PC3.EVO3D && PC3.EVO3D.microwave) PC3.EVO3D.microwave.apply = function (w) { w.full = true; w.dmg = 8; w.range = 180; w.cd = 0.7; w.popAt = 2; w.popDmg = 15; w.popR = 72; };

  // ---- 2. rolled levels ---------------------------------------------------------
  // what a stat may still do for this weapon (a full count drops out of the list)
  function statsOf(w) {
    var D = A[w.key]; if (!D) return ['dmg'];
    var L = [];
    for (var k in D.f) { if ((k === 'count' && w[D.f.count[0]] >= (D.max || 9)) || (k === 'dur' && w.key === 'fridge' && w.evolved)) continue; L.push(k); }      // v1.0.7 the BUNKER's walls stand for good
    return L;
  }
  Run.rollUps = function (w, m) {
    var L = statsOf(w), n = m >= 1.6 ? P3.ROLLS_EPIC : P3.ROLLS, out = [], D = A[w.key] || {};
    while (out.length < n && L.length) {
      var k = L.splice((Math.random() * L.length) | 0, 1)[0], v = P3.UP[k];
      if (k === 'count') v = Math.min((m >= 1.6 ? 2 : 1) * (D.step || 1), Math.max(1, (D.max || 9) - Math.floor(w[D.f.count[0]] || 0)));      // never more than fits
      else if (k === 'pierce' || k === 'bounce') v = Math.max(1, Math.round(m));
      else if (k === 'cd') v = Math.min(P3.CD_MAX, v * m);
      else v *= m;
      out.push({ k: k, v: v });
    }
    return out;
  };
  // the card's lines, in plain words
  Run.upLines = function (w, ups) {
    var D = A[w.key] || {}, L = [], d = P3.LV_DMG;
    ups.forEach(function (u) { if (u.k === 'dmg') d += u.v; });
    L.push('Hits ' + pct(d) + '% harder');
    ups.forEach(function (u) {
      if (u.k === 'cd') L.push(w.key === 'fridge' && w.evolved ? 'Hits ' + pct(1 / (1 - u.v) - 1) + '% more often' : (w.key === 'espresso' ? 'Charges ' : 'Fires ') + pct(1 / (1 - u.v) - 1) + '% faster');
      else if (u.k === 'count') L.push(u.v + ' more ' + (u.v > 1 ? D.ns || D.n + 's' : D.n));
      else if (u.k === 'pierce') L.push('Goes through ' + u.v + ' more');
      else if (u.k === 'bounce') L.push(u.v + ' more bounce' + (u.v > 1 ? 's' : ''));
      else if (u.k === 'area') L.push(D.arch === 'HELPER' || D.arch === 'TURRET' ? 'Sees ' + pct(u.v) + '% farther' : pct(u.v) + '% bigger');
      else if (u.k === 'speed') L.push((w.key === 'sprinkle' ? 'Aims ' + pct(u.v) + '% better' : w.key === 'whisk' ? 'Spins ' + pct(u.v) + '% faster' : 'Flies ' + pct(u.v) + '% faster'));
      else if (u.k === 'dur') L.push((w.key === 'cutter' ? 'Flies ' + pct(u.v) + '% farther' : 'Lasts ' + pct(u.v) + '% longer'));
      else if (u.k === 'crit') L.push(pct(u.v) + '% more double hits');
      else if (u.k === 'status') L.push(w.key === 'vortex' ? 'Pulls ' + pct(u.v) + '% harder' : w.key === 'straw' ? 'Heals ' + pct(u.v) + '% more' : 'Freezes ' + pct(u.v) + '% longer');
    });
    return L;
  };
  function level0(w) { return w.evolved ? S.WEAPON_MAX + (w.star || 1) - 1 : w.level; }     // a 1-star evolution stands on level 8
  // every number again from the weapon's own base and everything rolled so far
  Run.refit = function (w) {
    var D = A[w.key], m = w.mods, B = w.base0, L = level0(w), i, over = 1;
    if (!D || !m) return;
    function each(k, fn) { var F = D.f[k]; if (F && F.length) for (i = 0; i < F.length; i++) if (typeof B[F[i]] === 'number') w[F[i]] = fn(B[F[i]]); }
    var ar = 1 + m.area;
    if (ar > P3.AREA_CAP) { over = Math.pow(ar / P3.AREA_CAP, 0.7); ar = P3.AREA_CAP; }
    var dk = (1 + P3.LV_DMG * (L - 1) + m.dmg) * (1 + P3.CURVE * (L - 1)) * over * (m.rar || 1);
    each('dmg', function (v) { return v * dk; });
    each('cd', function (v) { return v * m.cd; });
    each('area', function (v) { return v * ar; });
    each('speed', function (v) { return v * (1 + m.speed); });
    each('dur', function (v) { return v * (1 + m.dur); });
    each('status', function (v) { return v * (1 + m.status); });
    each('count', function (v) { return Math.min(D.max || 99, v + m.count); });
    each('pierce', function (v) { return v + m.pierce; });
    each('bounce', function (v) { return v + m.bounce; });
    w.crit = m.crit;
  };
  function fit0(w) {
    if (w.mods) return;
    w.mods = { dmg: 0, cd: 1, count: 0, pierce: 0, bounce: 0, area: 0, speed: 0, dur: 0, crit: 0, status: 0 };
    w.base0 = {}; w.crit = 0;
    var D = A[w.key]; if (!D) return;
    for (var k in D.f) if (D.f[k].length) D.f[k].forEach(function (f) { w.base0[f] = w[f]; });
  }
  var add0 = Run.addWeapon;
  Run.addWeapon = function (key) { var w = add0.call(this, key); fit0(w); return w; };
  function topped(w) { return w.evolved ? (w.star || 1) >= P3.STAR_MAX : w.level >= S.WEAPON_MAX; }
  Run.weaponTopped = topped;
  Run.rankWeapon = function (w, m, ups) {
    if (topped(w)) return;
    fit0(w);
    ups = ups || this.rollUps(w, m || 1);
    ups.forEach(function (u) { if (u.k === 'cd') w.mods.cd *= 1 - u.v; else w.mods[u.k] += u.v; });
    if (w.evolved) w.star = (w.star || 1) + 1; else w.level++;
    var D = A[w.key];
    if (!w.evolved && w.level === 5 && D && D.perk) for (var k in D.perk.set) w[k] = D.perk.set[k];
    this.refit(w);
    if (S.FIRE_ON_LEVEL) w.cdT = 0;
    this.hud.weapons(this);
    if (!w.evolved && w.level === S.WEAPON_MAX) {
      var rec = this.partnerOf(w.key), P = rec && S.passive(rec.requires);
      if (rec && this.passives[rec.requires]) this.hud.toast(W[w.key].title + ' MAXED! OPEN A GOLDEN CHEST TO EVOLVE IT', '#f2c33c');
      else if (rec) this.hud.toast(W[w.key].title + ' MAXED! ADD ' + (P ? P.name : rec.requires.toUpperCase()) + ' TO EVOLVE IT', '#f2c33c');
    }
  };
  // ---- 3. an EVOLUTION keeps your build: its numbers are what an AVERAGE level 8 becomes; yours is
  // as much better (or worse) as your rolls were, and never worse than what you were holding
  Run.evolveWeapon = function (w, rec) {
    fit0(w);
    var D = A[w.key], was = {}, k, f;
    for (f in w.base0) was[f] = w[f];
    rec.apply(w);
    w.evolved = true; w.star = 1; w.title = rec.name; w.name = rec.name;
    w.mastery = (w.mastery || 1) * (S.EVO_MASTERY || 1);
    if (D) {
      var ns = 0; for (k in D.f) ns++;
      var picks = (S.WEAPON_MAX - 1) * P3.ROLLS / ns * 1.08, up = P3.UP, lift = 1 + P3.CURVE * (S.WEAPON_MAX - 1);      // the average build's rolls of each stat
      var typ = { dmg: (1 + P3.LV_DMG * (S.WEAPON_MAX - 1) + up.dmg * picks) * lift, cd: Math.pow(1 - up.cd, picks), area: 1 + up.area * picks, speed: 1 + up.speed * picks, dur: 1 + up.dur * picks, status: 1 + up.status * picks };
      for (k in D.f) if (D.f[k].length) D.f[k].forEach(function (fl) {
        if (w[fl] === was[fl] || typeof w[fl] !== 'number') return;                    // this evolution leaves it alone
        var to = w[fl], my = k === 'dmg' ? (1 + P3.LV_DMG * (S.WEAPON_MAX - 1) + w.mods.dmg) * lift : k === 'cd' ? w.mods.cd : 1 + (w.mods[k] || 0);
        if (k === 'count' || k === 'pierce' || k === 'bounce') w.base0[fl] = Math.max(to, was[fl]) - w.mods[k];
        else if (k === 'cd') w.base0[fl] = Math.min(to / typ.cd, was[fl] / my);
        else w.base0[fl] = Math.max(to / typ[k], was[fl] / my);
      });
      this.refit(w);
    }
    w.cdT = 0;
  };

  // ---- 4. the passives -----------------------------------------------------------
  // fam: how likely a new one is offered; line(v): the card, v = this card's amount; set(st, v): v =
  // everything you have of it (adds up inside a passive, multiplies with heroes / items / shrines)
  var PER = P3.PER;
  function shots(R, v) { var a = Math.floor(((R.ppts || {}).duplicator || 0) * PER.duplicator + 1e-6), b = Math.floor(((R.ppts || {}).duplicator || 0) * PER.duplicator + v + 1e-6); return b - a; }
  var PASS = PC3.PASSIVES3D = {
    battery:    { fam: 'damage', line: function (v) { return 'Hits ' + pct(v) + '% harder'; }, set: function (st, v) { st.dmgMult = (st.heroDmg || 1) * (1 + v); } },
    fan:        { fam: 'damage', line: function (v) { return 'Fires ' + pct(v) + '% faster'; }, set: function (st, v) { st.cdMult = (st.heroCd || 1) / (1 + v); } },
    servo:      { fam: 'damage', helps: 'area', helpsNot: 'drone', line: function (v) { return 'Blasts and swings ' + pct(v) + '% bigger'; }, set: function (st, v) { st.areaMult = (st.metaArea || 1) * (1 + v); } },
    duplicator: { fam: 'damage', helps: 'count', line: function (v, R) { var n = shots(R, v); return n > 0 ? 'Every weapon shoots ' + n + ' more' : 'Half of 1 more shot for every weapon'; },
      set: function (st, v) { var n = Math.floor(v + 1e-6), old = st.dupN || 0; st.dupN = n; st.extraProj = (st.extraProj || 0) + n - old; } },
    hawkeye:    { fam: 'damage', name: 'CARROT EYES', line: function (v) { return pct(v) + '% more double hits'; }, set: function (st, v) { st.critP = v; } },
    lens:       { fam: 'style', helps: 'speed', helpsL: ['resizer', 'grower', 'blaster', 'popper', 'sprinkle', 'jaw', 'cutter', 'freeze', 'espresso', 'pineapple', 'drone', 'sentry', 'pudding', 'pin'], line: function (v) { return 'Shots fly ' + pct(v) + '% faster'; }, set: function (st, v) { st.projMult = (st.metaProj || 1) * (1 + v); } },
    slowcooker: { fam: 'style', line: function (v) { return 'Slows and burns last ' + pct(v) + '% longer'; }, set: function (st, v) { st.durMult = (st.metaDur || 1) * (1 + v); } },
    spicy:      { fam: 'grow', name: 'EXTRA SPICY', line: function (v) { return pct(v) + '% more, tougher snacks, ' + pct(v / PER.spicy * P3.SPICY_XP) + '% more XP, coins'; },
      set: function (st, v) { st.spicy = v; st.spicyXp = 1 + v / PER.spicy * P3.SPICY_XP; } },
    spicerack:  { fam: 'style', name: 'SPICE RACK', line: function (v) { return 'Flavors stick ' + pct(v) + '% more often'; }, set: function (st, v) { st.flavP = v; } },      // v0.99.82
    comic:      { fam: 'style', name: 'HERO COMIC', line: function (v) { return 'Big move charges ' + pct(v) + '% faster'; }, set: function (st, v) { st.ultP = v; } },      // v0.99.81
    shoes:      { fam: 'grow', line: function (v) { return 'Run ' + pct(v) + '% faster'; }, set: function (st, v) { st.spdMult = (st.heroSpd || 1) * (1 + v); } },
    magnet:     { fam: 'grow', line: function (v) { return 'Grab from ' + pct(v) + '% farther'; }, set: function (st, v) { st.pickupMult = (st.metaPickup || 1) * (1 + v); } },
    clover:     { fam: 'grow', name: 'LUCKY CLOVER', line: function () { return 'Better cards and chests'; }, set: function (st, v) { st.luck = (st.luck || 0) + v - (st.cloverV || 0); st.cloverV = v; } },
    growth:     { fam: 'grow', name: 'GOLD STAR', line: function (v) { return 'Level up ' + pct(v) + '% faster'; }, set: function (st, v) { st.xpP = 1 + v; } },
    greed:      { fam: 'grow', name: 'COIN SACK', line: function (v) { return 'Coins worth ' + pct(v) + '% more'; }, set: function (st, v) { st.goldP = 1 + v; } },
    coat:       { fam: 'tough', line: function (v, R) { var g = (R.stats.guard || 0), a = 1 - g / (g + P3.GUARD_K), b = 1 - (g + v) / (g + v + P3.GUARD_K); return 'Get hurt ' + pct(1 - b / a) + '% less'; }, set: function (st, v) { st.guard = v; } },
    leftovers:  { fam: 'tough', line: function (v) { return '+' + Math.round(v) + ' health'; }, set: function (st, v) { st.bonusHp = (st.metaHp || 0) + Math.round(v); } },
    soup:       { fam: 'tough', name: 'WARM SOUP', line: function (v) { return 'Heal ' + Math.round(v * 10) + ' every 10 seconds'; }, set: function (st, v) { st.soup = v; } },
    lunchbox:   { fam: 'tough', name: 'LUNCH BOX SHIELD', line: function (v) { return 'A shield that blocks ' + Math.round(v); }, set: function (st, v) { st.shield = v; } },
    peel:       { fam: 'tough', name: 'SLIPPERY BANANA', line: function (v) { return pct(v) + '% chance to slip past a hit'; }, set: function (st, v) { st.dodge = Math.min(P3.DODGE_MAX, v); } },
    juice:      { fam: 'tough', name: 'JUICE BOX', line: function (v) { return pct(v) + '% of hits heal you a little'; }, set: function (st, v) { st.juice = v; } },
  };
  var KEYS = PC3.PASSIVE_KEYS;
  for (var pk in PASS) { if (KEYS.indexOf(pk) < 0) KEYS.push(pk); }
  var old = S.passive;
  Object.keys(PASS).forEach(function (k) {
    var o = old(k) || {}, D = PASS[k];
    D.key = k; D.max = P3.PASSIVE_MAX; D.name = D.name || o.name || k.toUpperCase();
    D.icon = 'icon_passive_' + k; D.desc = D.line(PER[k], { stats: {}, ppts: {} });
  });
  S.passive = function (k) { return PASS[k] || old(k); };
  // points, not levels: a RARE card is worth 1.45 of one
  Run.rankPassive = function (k, m) {
    var P = PASS[k], lv = (this.passives[k] || 0) + 1, st = this.stats;
    if (!P || lv > P.max) return;
    if (this.passiveOrder.indexOf(k) < 0) this.passiveOrder.push(k);
    this.ppts = this.ppts || {};
    if (this.ppts[k] === undefined || !this.passives[k]) this.ppts[k] = this.passives[k] || 0;
    this.passives[k] = lv; this.ppts[k] += m || 1;
    P.set(st, this.ppts[k] * PER[k]);
    var oldMax = this.maxHp;
    this.maxHp = PC.PLAYER.HP + st.bonusHp;
    if (this.maxHp > oldMax) this.hp += this.maxHp - oldMax;
    if (k === 'lunchbox') this.sh = st.shield;
    this.hud.weapons(this);
    if (lv === 1) for (var i = 0; i < this.weapons.length; i++) {
      var w = this.weapons[i], r = this.partnerOf(w.key);
      if (!w.evolved && w.level >= S.WEAPON_MAX && r && r.requires === k) this.hud.toast(W[w.key].title + ' CAN EVOLVE! OPEN A GOLDEN CHEST', '#f2c33c');
    }
  };
  // which of your weapons a passive helps (only the ones that depend on the weapon)
  Run.helpsLine = function (k) {
    var h = PASS[k] && PASS[k].helps;
    if (!h) return '';
    var L = this.weapons.filter(function (w) { var D = A[w.key], q = PASS[k]; return D && w.key !== q.helpsNot && (q.helpsL ? q.helpsL.indexOf(w.key) >= 0 || (w.fused && !!D.f[h]) : D.f[h]); }).map(function (w) { return w.title || W[w.key].title; });
    return L.length === this.weapons.length ? '' : L.length ? 'Helps: ' + L.join(', ') : 'None of your weapons use this';
  };
  Run.evoLine = function (w) {
    var r = !w.evolved && this.partnerOf(w.key); if (!r) return '';
    var P = S.passive(r.requires), have = !!this.passives[r.requires];
    if (w.level + 1 >= S.WEAPON_MAX) return have ? 'With this it is ready to EVOLVE!' : 'To evolve: add ' + P.name;
    return have ? 'Evolves at level ' + S.WEAPON_MAX : 'Evolves with ' + P.name;
  };

  // ---- the hand: PokéBonk's tickets and families on our cards ------------------------
  Run.handPool = function () {
    var H = S.HAND3D || {}, pool = [], self = this, ban = this.banished || {}, i, k;
    var wS = S.SLOTS3D ? S.SLOTS3D.WEAPONS : S.WEAPON_SLOTS, pS = S.SLOTS3D ? S.SLOTS3D.PASSIVES : S.PASSIVE_SLOTS, me = this.heroId || 'danny';
    this.weapons.forEach(function (w) {
      if (topped(w) || ban[w.key]) return;
      pool.push({ kind: 'w', key: w.key, w: w, title: w.title || W[w.key].title, icon: W[w.key].icon, tag: w.evolved ? 'STAR ' + ((w.star || 1) + 1) + ' OF ' + P3.STAR_MAX : 'LV ' + (w.level + 1) + ' OF ' + S.WEAPON_MAX,
        desc: '', note: self.evoLine(w), note2: self.comboLine ? self.comboLine(w.key) : '', wt: W[w.key].hero && !w.fused ? (H.SIGNATURE || 3) : (H.OWNED || 2) });
    });
    if (this.weapons.length < wS) {
      var fresh = [];
      for (k in W) if (!ban[k] && !this.weapons.some(function (x) { return x.key === k; }) && !(W[k].hero && W[k].hero !== me)) fresh.push(k);
      for (i = fresh.length - 1; i > 0; i--) { var r = (Math.random() * (i + 1)) | 0, t = fresh[i]; fresh[i] = fresh[r]; fresh[r] = t; }
      var on = 0;
      fresh.forEach(function (k2) {
        var sig = W[k2].hero === me;
        if (!sig && on >= (H.NEW_WEAPONS_OFFERED || 3)) return;
        if (!sig) on++;
        var rec = self.partnerOf(k2), P = rec && S.passive(rec.requires);
        pool.push({ kind: 'nw', key: k2, title: W[k2].title, icon: W[k2].icon, tag: 'NEW!', desc: W[k2].desc, note: P ? 'Evolves with ' + P.name : '', note2: self.comboLine ? self.comboLine(k2) : '', wt: sig ? (H.SIGNATURE || 3) : (H.NEW_WEAPON || 1) });
      });
    }
    var room = this.passiveOrder.length < pS;
    this._spare = [];
    KEYS.forEach(function (k3) {
      var P = PASS[k3], lv = self.passives[k3] || 0;
      if (!P || ban[k3] || lv >= P.max || (!lv && !room)) return;
      var ev = lv ? [] : self.weapons.filter(function (w) { var q = self.partnerOf(w.key); return q && q.requires === k3 && !w.evolved; }).map(function (w) { return W[w.key].title; });
      var hint = ev.length ? 'Evolves ' + ev.join(' + ') : '';
      var c = { kind: 'p', key: k3, title: P.name, icon: P.icon, tag: lv ? 'LV ' + (lv + 1) + ' OF ' + P.max : 'NEW!', desc: '', note: hint || self.helpsLine(k3), wt: lv ? (H.OWNED || 2) : (H.NEW_PASSIVE || 1) };
      if (lv || hint || Math.random() < (P3.FAMILY[P.fam] || 0.5)) pool.push(c); else self._spare.push(c);
    });
    return pool;
  };
  Run.cards = function () {
    var H = S.HAND3D || {}, pool = this.handPool(), opts = [], i, self = this;
    var luck = this.stats.luck || 0, n = Math.random() < (1 - 1 / (1 + luck * S.FOURTH_CARD_PER_LUCK * 2)) ? 4 : 3;
    if (pool.length < n && this._spare) while (pool.length < n && this._spare.length) pool.push(this._spare.splice((Math.random() * this._spare.length) | 0, 1)[0]);   // a short hand is filled up
    while (opts.length < n && pool.length) {
      var tot = 0; for (i = 0; i < pool.length; i++) tot += pool[i].wt;
      var r = Math.random() * tot;
      for (i = 0; i < pool.length; i++) { r -= pool[i].wt; if (r <= 0) break; }
      opts.push(pool.splice(Math.min(i, pool.length - 1), 1)[0]);
    }
    if (H.FORCE_WEAPON !== false && opts.length && !opts.some(function (c) { return c.kind !== 'p'; })) {
      var best = -1; for (i = 0; i < pool.length; i++) if (pool[i].kind !== 'p' && (best < 0 || pool[i].wt > pool[best].wt)) best = i;
      if (best >= 0) opts[opts.length - 1] = pool[best];
    }
    opts.forEach(function (c) {
      if (c.kind === 'nw') { c.m = 1; return; }                                       // a new weapon has no rarity (it starts at level 1)
      var rar = self.rollRarity();
      if (c.key === 'clover') rar = (S.RARITY3D || [])[0] || rar;                     // its line has no number to grow
      c.rar = rar; c.m = rar.m || 1; c.col = c.m > 1 ? rar.col : null;
      if (c.kind === 'w') {
        c.ups = self.rollUps(c.w, c.m); c.lines = self.upLines(c.w, c.ups);
        var D = A[c.key]; if (!c.w.evolved && c.w.level === 4 && D && D.perk) c.lines.push(D.perk.say);
      } else c.lines = [PASS[c.key].line(PER[c.key] * c.m, self)];
      c.desc = c.lines.map(function (l) { return '<div class="ln">' + l + '</div>'; }).join('');
    });
    return opts;
  };
  Run.take = function (c) {
    if (c.kind === 'w') this.rankWeapon(c.w, c.m, c.ups);
    else if (c.kind === 'nw') c.w = this.addWeapon(c.key);
    else if (c.kind === 'p') this.rankPassive(c.key, c.m);
    else if (c.kind === 'gold') this.addGold(25);
    else if (c.kind === 'heal') this.heal(30);
    if (c.kind === 'p' && c.boost && c.bm && !PASS[c.key]) c.boost.apply(this.stats, c.bm, this);
  };

  // ---- hits, hurts, XP, gold with the new stats ----------------------------------------
  // a double hit: everyone's 5% + CARROT EYES + items + this weapon's own; past 100% it can hit x3
  Run.critRoll = function () {
    var c = P3.CRIT + (this.stats.critChance || 0) + (this.stats.critP || 0) + (this._wc || 0);
    if (Math.random() >= c) return 1;
    return c > 1 && Math.random() < c - 1 ? 3 : 2;
  };
  Run.onHit = function () {                                                              // the JUICE BOX
    var j = this.stats.juice;
    if (!j || this.hp >= this.maxHp || Math.random() >= j) return;
    if ((this._jT || 0) > P3.JUICE_CAP) return;
    this._jT = (this._jT || 0) + 1;
    this.hp = Math.min(this.maxHp, this.hp + 1);
  };
  // what is left of a hit after the banana, the coat and the lunch box (0 = it never landed)
  Run.soften = function (dmg) {
    var st = this.stats;
    if (st.dodge && Math.random() < st.dodge) {
      this.iframes = Math.max(this.iframes, 0.25);
      this.gfx.glow.burst(this.px / U, 0.6, -this.py / U, 0.4, 2, 0.2, PC3.GLOW.ring, PC3.COL.gold);
      if (PC3.SFX) PC3.SFX.play('whoosh', { x: this.px, y: this.py });
      return 0;
    }
    if (st.guard) dmg = Math.max(1, dmg * (1 - st.guard / (st.guard + P3.GUARD_K)));
    this._shT = P3.SHIELD_WAIT;
    if (this.sh > 0) {
      var b = Math.min(this.sh, dmg); this.sh -= b; dmg -= b;
      this.gfx.glow.burst(this.px / U, 0.9, -this.py / U, 0.8, 2.6, 0.25, PC3.GLOW.ring, PC3.COL.cyan);
      if (dmg < 0.5) { this.iframes = PC.PLAYER.IFRAMES; if (PC3.SFX) PC3.SFX.play('clank', { x: this.px, y: this.py }); return 0; }
    }
    return dmg;
  };
  Run.xpNeed = function (L) { var X = P3.XP; return Math.max(3, Math.round(X.K * (X.A + X.B * L + Math.pow(L, X.P)))); };

  // ---- 6. the streak + everything that ticks -------------------------------------------
  Run.streakKill = function () {
    var K = P3.STREAK; if (this.streakT > 0 || !this.streak) this.streak = (this.streak || 0) + 1; else this.streak = 1;
    this.streakT = K.WIN;
    this.bestStreak = Math.max(this.bestStreak || 0, this.streak);
    this._stI = this._stI || 0;
    if (this._stI >= K.AT.length || this.streak < K.AT[this._stI]) return;
    var n = K.AT[this._stI++], g = Math.round((K.GOLD + K.GOLD_K * n) * (1 + (this.stageI || 0)));
    this.addGold(g);
    if (n >= K.MAGNET) { var self = this; this.gems.forEach(function (o) { if ((o.kind === 'gem' || o.kind === 'coin') && Math.abs(o.x - self.px) < 700 && Math.abs(o.y - self.py) < 700) o.fly = true; }); }
    if (n >= K.HEAL) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * K.HEAL_K);
    this.gfx.glow.burst(this.px / U, 0.2, -this.py / U, 0.6, 7, 0.45, PC3.GLOW.ring, PC3.COL.gold);
    if (n >= K.SAY) this.hud.toast(n + ' IN A ROW! +' + g + ' GOLD', '#f2c33c');
  };
  Run.powersTick = function (dt) {
    var st = this.stats;
    if (this.streakT > 0) { this.streakT -= dt; if (this.streakT <= 0) this.streak = 0; }
    if (this._jT > 0) this._jT = Math.max(0, this._jT - P3.JUICE_CAP * dt);
    if (st.soup && this.hp < this.maxHp) this.hp = Math.min(this.maxHp, this.hp + st.soup * dt);
    if (st.shield) {
      if (this.sh === undefined) this.sh = st.shield;
      if (this._shT > 0) this._shT -= dt; else if (this.sh < st.shield) this.sh = Math.min(st.shield, this.sh + st.shield * P3.SHIELD_FILL * dt);
    }
  };

  // ---- the six new weapons at work -----------------------------------------------------
  var FL = 0.12;
  function cool(R, w, dt, st) { w.cdT -= dt; if (w.cdT > 0) return false; return true; }
  function reload(w, st) { w.cdT = Math.max(FL, w.cd * st.cdMult); }
  function hold(w) { w.cdT = 0.2; }                                                     // nobody in reach: keep it loaded (PokéBonk: no wasted cooldowns)
  function voice(k) { if (PC.audio) PC.audio.weaponVoice(k); }
  var ARS = PC3.ARSENAL3D;
  // BURST: kernels in a quick string, a little wild
  ARS.popper = function (w, dt, k, st) {
    if (w.q > 0) {
      w.qT -= dt;
      while (w.q > 0 && w.qT <= 0) {
        w.q--; w.qT += w.qg || 0.06;
        var t = w.tg && !w.tg.dead ? w.tg : this.nearest(330), a = t ? Math.atan2(t.y - this.py, t.x - this.px) : w.a || this.face;
        this.shoot('kernel', this.px, this.py, a + (Math.random() - 0.5) * 0.3, w.speed * st.projMult, 0.6, w.dmg * k, w.pierce || 0, w.evolved, { col: PC3.COL.gold, sc: 1.1 });
        voice('popper');
      }
    }
    if (!cool(this, w, dt, st)) return;
    var tg = this.nearest(330); if (!tg) { hold(w); return; }
    w.tg = tg; w.a = Math.atan2(tg.y - this.py, tg.x - this.px); w.q = w.kernels + (st.extraProj || 0); w.qT = 0; reload(w, st); w.qg = Math.min(0.06, 0.9 * w.cdT / w.q);      // v1.0.7 the burst fits before the next one (a fast POPCORN MACHINE threw its last kernels away)
  };
  // SWELL (v0.99.91): an orange ray that makes a snack bigger; at popAt it bursts and hurts everybody near it
  // the CHAIN fades: each link is LINK as strong as the one before, it stops after LINKS, and a pop alone never pops
  // another (without that a crowd at level 8 popped itself for ever: 6,000 damage a second, ten times any other weapon)
  var ORANGE = [1, 0.62, 0.16], PUFF = 1.2, LINK = 0.5, LINKS = 2;
  ARS.grower = function (w, dt, k, st) {
    if (!cool(this, w, dt, st)) return;
    var t = this.nearest(w.range); if (!t) { hold(w); return; }
    var a = Math.atan2(t.y - this.py, t.x - this.px), n = w.amount + (st.extraProj || 0);
    for (var i = 0; i < n; i++) this.shoot('grow', this.px, this.py, a + (i - (n - 1) / 2) * 0.13, w.speed * st.projMult, w.range / w.speed + 0.15, w.dmg * k, 0, w.evolved,
      { col: ORANGE, sc: 1.05, gd: w.popDmg * k, gr: w.popR * st.areaMult, gn: w.popAt, gk: w.shove || 1 });
    voice('grower'); reload(w, st);
  };
  // one step bigger (bosses, minibosses and giants only count the steps, they keep their size)
  Run.growSnack = function (e, d, r, n, link, kb) {
    if (e.dead || (link && (e.grwAt > this.t || (e.grw || 0) >= 1))) return;           // a pop gets others READY; it takes a hit (or beating them) to set them off
    e.grwL = link || 0; e.grwF = kb || 1;
    e.grw = (e.grw || 0) + 1; e.grwAt = this.t + 0.9; e.growT = 0.24; e.grwD = d; e.grwR = r; e.grwN = n;
    if (!(e.boss || e.mini || e.giant) && (e.grwK || 0) < 4) { e.grwK = (e.grwK || 0) + 1; e.sc *= PUFF; e.hU *= PUFF; e.r *= 1.07; e.spd *= 0.92; }
    if (PC3.SFX) PC3.SFX.play('shrink', { x: e.x, y: e.y, low: true, rate: 1.5 + e.grw * 0.18, exact: true });
    this.gfx.glow.burst(e.x / U, e.hU * 0.5, -e.y / U, 0.3, 1.3 + e.grw * 0.35, 0.2, PC3.GLOW.ring, ORANGE);
    if (e.grw >= n) { e.grw = 0; this.popSoon(e, 0.07 + Math.random() * 0.06, 1); }
  };
  Run.popSoon = function (e, t, k) {
    var Q = this.popQ = this.popQ || []; if (Q.length > 40) return;
    Q.push({ e: e, x: e.x, y: e.y, h: e.hU, t: t, d: (e.grwD || 10) * k * Math.pow(LINK, e.grwL || 0), d0: e.grwD || 10, l: e.grwL || 0, r: e.grwR || 60, n: e.grwN || 3, f: e.grwF || 1, wc: this._wc || 0 });
  };
  Run.popStep = function (dt) {
    var Q = this.popQ, self = this, left = 7; if (!Q || !Q.length) return;
    for (var i = Q.length - 1; i >= 0; i--) {
      var q = Q[i]; q.t -= dt; if (q.t > 0 || left-- <= 0) continue;
      Q.splice(i, 1);
      var e = q.e, x = e.dead ? q.x : e.x, y = e.dead ? q.y : e.y, h = q.h * 0.55, gl = this.gfx.glow, chain = this.heroId === 'mark', fw = this._fw, wc = this._wc;
      if (!e.dead && e.grwK) { var b = Math.pow(PUFF, e.grwK); e.sc /= b; e.hU /= b; e.r /= Math.pow(1.07, e.grwK); e.spd /= Math.pow(0.92, e.grwK); e.grwK = 0; }        // it survived: back to its own size
      gl.burst(x / U, h, -y / U, 0.6, q.r * 2.1 / U, 0.26, PC3.GLOW.ring, ORANGE); gl.burst(x / U, h, -y / U, 0.9, Math.min(4.5, q.r * 1.4 / U), 0.16, PC3.GLOW.dot, PC3.COL.white);
      for (var s = 0; s < 6 && this.sparks.length < 240; s++) { var a = s / 6 * 6.283 + q.r; this.sparks.push({ kind: 'crumb', X: x / U, Y: h + 0.2, Z: -y / U, vx: Math.cos(a) * 5, vy: 3 + Math.random() * 2, vz: Math.sin(a) * 5, t: 0.5, sz: 0.9, col: s % 2 ? [1.6, 0.9, 0.3] : [1.5, 1.4, 1.1] }); }
      if (PC3.SFX) PC3.SFX.play('gpop', { x: x, y: y });
      this._fw = 'grower'; this._wc = q.wc;
      this.near(x, y, q.r, function (o) {
        if (o.dead) return; var dx = o.x - x, dy = o.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1; if (d > q.r + o.r) return;
        if (chain && o !== e && q.l < LINKS) self.growSnack(o, q.d0, q.r, q.n, q.l + 1, q.f);                     // CHAIN REACTION
        self.hit(o, q.d * (o === e ? 1.4 : 1), o === e ? 0 : dx / d * q.f, o === e ? 0 : dy / d * q.f);
      });
      if (chain && !q.l) this.popSparks(e, x, y, h, q);
      this._fw = fw; this._wc = wc;
    }
  };
  // v1.0.1 MARK'S ELECTRICITY: his pop throws lightning at the next snacks along, and they stand there buzzing
  Run.popSparks = function (e, x, y, h, q) {
    var X = PC.SNACK.SPARK3D, L = [], self = this, i, n = X ? X.SPARKS[Math.min(2, this.suit || 0)] : 0; if (!n) return;
    this.near(x, y, q.r + X.JUMP, function (o) {
      if (o === e || o.dead || (o.boss && o.under)) return; var d = Math.sqrt((o.x - x) * (o.x - x) + (o.y - y) * (o.y - y)); if (d <= q.r + X.JUMP) L.push([d < q.r ? d + 1000 : d, o]);      // the ones the pop itself missed go first
    });
    L.sort(function (a, b) { return a[0] - b[0]; }); this._fw = '';
    for (i = 0; i < Math.min(n, L.length); i++) {
      var o = L[i][1], ox = o.x, oy = o.y, oh = o.hU * 0.6;
      (self.jolts || (self.jolts = [])).push({ a: [x / U, h + 0.3, -y / U], b: [ox / U, oh, -oy / U], s: Math.random() * 99, t: X.LIFE, col: PC3.COL.gold });
      this.gfx.glow.burst(ox / U, oh, -oy / U, 0.4, 1.8, 0.2, PC3.GLOW.star, PC3.COL.gold);
      o.shockT = Math.max(o.shockT || 0, X.STUN); if (!(o.boss || o.mini || o.giant || o.piggy)) o.holdT = Math.max(o.holdT || 0, X.STUN);
      self.hit(o, q.d * X.K, 0, 0);
    }
    if (i && PC3.SFX) PC3.SFX.play('w_zap', { x: x, y: y, gain: 0.7 });
  };
  (function () {
    var up = Run.updateWeapons, kl = Run.kill;
    Run.updateWeapons = function (dt) { up.call(this, dt); this.popStep(dt); };
    // whatever beats a grown snack, it goes off (Mark's trait: his whole build feeds it)
    Run.kill = function (e) { if (e.grw > 0 && this.heroId === 'mark' && !e.boss) { this.popSoon(e, 0.05, 0.8); e.grw = 0; } return kl.apply(this, arguments); };
    ['nextStage', 'end', 'startIntro'].forEach(function (n) { var f = Run[n]; if (f) Run[n] = function () { this.popQ = []; return f.apply(this, arguments); }; });
  })();
  // WAVE: a wall of pudding rolls out and through everybody
  ARS.pudding = function (w, dt, k, st) {
    var self = this, i; w.wv = w.wv || [];
    for (i = w.wv.length - 1; i >= 0; i--) {
      var v = w.wv[i], half = w.width * st.areaMult * 0.5; v.t -= dt; v.x += v.cx * v.sp * dt; v.y += v.sy * v.sp * dt; v.age += dt;
      if (v.t <= 0) { w.wv.splice(i, 1); continue; }
      this.near(v.x, v.y, half + 24, function (e) {
        if (v.hit[e.id]) return;
        var rx = e.x - v.x, ry = e.y - v.y, along = rx * v.cx + ry * v.sy, side = -rx * v.sy + ry * v.cx;
        if (Math.abs(along) > 20 + e.r || Math.abs(side) > half + e.r) return;
        v.hit[e.id] = 1; self.hit(e, w.dmg * k, v.cx * 1.6, v.sy * 1.6); e.slowT = Math.max(e.slowT || 0, 0.6 * (st.durMult || 1));
      });
    }
    if (!cool(this, w, dt, st)) return;
    var t = this.nearest(330); if (!t) { hold(w); return; }
    var a = Math.atan2(t.y - this.py, t.x - this.px), n = w.waves + (w.around ? 0 : 0) + (st.extraProj || 0);
    for (i = 0; i < n; i++) {
      var b = a + (w.around || n > 1 ? i * Math.PI * 2 / n : 0), sp = w.speed * st.projMult;
      w.wv.push({ x: this.px + Math.cos(b) * 24, y: this.py + Math.sin(b) * 24, cx: Math.cos(b), sy: Math.sin(b), sp: sp, t: 1.1, age: 0, hit: {} });
    }
    voice('pudding'); this.shake = Math.max(this.shake, 0.05); reload(w, st);
  };
  // TRAP: jello blobs slide out and wait
  ARS.mines = function (w, dt, k, st) {
    var self = this, i, R = w.radius * st.areaMult; w.m = w.m || [];
    for (i = w.m.length - 1; i >= 0; i--) {
      var m = w.m[i]; m.t -= dt; m.age += dt;
      if (m.age < 0.35) { m.x += m.vx * dt; m.y += m.vy * dt; continue; }
      if (m.t <= 0) { w.m.splice(i, 1); continue; }
      var near = false; this.near(m.x, m.y, 22, function (e) { var dx = e.x - m.x, dy = e.y - m.y, r = e.r + 15; if (dx * dx + dy * dy < r * r) near = true; });
      if (!near) continue;
      w.m.splice(i, 1);
      this.near(m.x, m.y, R, function (e) { var dx = e.x - m.x, dy = e.y - m.y, d = Math.sqrt(dx * dx + dy * dy) || 1; if (d < R + e.r) self.hit(e, w.dmg * k * (m.kid ? 0.4 : 1), dx / d * 1.6, dy / d * 1.6); });
      this.gfx.glow.burst(m.x / U, 0.5, -m.y / U, 0.6, R * 2.3 / U, 0.32, PC3.GLOW.ring, PC3.COL.green);
      this.gfx.glow.burst(m.x / U, 0.7, -m.y / U, 0.7, R * 1.4 / U, 0.2, PC3.GLOW.dot, PC3.COL.green);
      if (PC3.SFX) PC3.SFX.play('splat', { x: m.x, y: m.y });
      if (w.split && !m.kid) for (var s = 0; s < 2; s++) { var sa = Math.random() * 6.28; w.m.push({ x: m.x, y: m.y, vx: Math.cos(sa) * 170, vy: Math.sin(sa) * 170, t: 5, age: 0, kid: true }); }
    }
    if (!cool(this, w, dt, st)) return;
    var n = w.count + (st.extraProj || 0);
    for (i = 0; i < n; i++) { var a = Math.random() * 6.28, d = 60 + Math.random() * 150; w.m.push({ x: this.px, y: this.py, vx: Math.cos(a) * d / 0.35, vy: Math.sin(a) * d / 0.35, t: w.life * (st.durMult || 1), age: 0 }); }
    while (w.m.length > 40) w.m.shift();
    voice('mines'); reload(w, st);
  };
  // DRAIN: a straw to the nearest snacks; what it sips, you get
  ARS.straw = function (w, dt, k, st) {
    var i; w.s = w.s || [];
    for (i = w.s.length - 1; i >= 0; i--) { w.s[i].t -= dt; if (w.s[i].t <= 0) w.s.splice(i, 1); }
    if (!cool(this, w, dt, st)) return;
    var n = w.sips + (st.extraProj || 0), skip = {}, got = 0;
    for (i = 0; i < n; i++) {
      var t = this.nearestTo(this.px, this.py, w.range, skip); if (!t) break;
      skip[t.id] = 1; got++;
      this.hit(t, w.dmg * k, -(t.x - this.px) / w.range, -(t.y - this.py) / w.range);
      w.s.push({ e: t, x: t.x, y: t.y, h: t.hU * 0.6, t: 0.32 });
    }
    if (!got) { hold(w); return; }
    this.hp = Math.min(this.maxHp, this.hp + w.sip * Math.min(got, 4) * 0.45);      // v1.0.9 two sips from the start: the same healing at the top (1.8 a drink), a little more early
    voice('straw'); reload(w, st);
  };
  // CHARGE: a rolling pin runs straight ahead over everyone
  ARS.pin = function (w, dt, k, st) {
    var self = this, i, half = w.width * st.areaMult * 0.5; w.p = w.p || [];
    for (i = w.p.length - 1; i >= 0; i--) {
      var v = w.p[i]; v.t -= dt; v.x += v.cx * v.sp * dt; v.y += v.sy * v.sp * dt; v.rot += v.sp * dt / 11;
      if (v.t <= 0) { w.p.splice(i, 1); continue; }
      this.near(v.x, v.y, half + 20, function (e) {
        if (v.hit[e.id]) return;
        var rx = e.x - v.x, ry = e.y - v.y;
        if (Math.abs(rx * v.cx + ry * v.sy) > 14 + e.r || Math.abs(-rx * v.sy + ry * v.cx) > half + e.r) return;
        v.hit[e.id] = 1; self.hit(e, w.dmg * k, v.cx * 2.4, v.sy * 2.4); e.shrinkT = 0.22;
      });
    }
    if (!cool(this, w, dt, st)) return;
    var t = this.nearest(360); if (!t) { hold(w); return; }
    var a = Math.atan2(t.y - this.py, t.x - this.px), n = w.pins + (st.extraProj || 0);
    for (i = 0; i < n; i++) { var b = a + (i - (n - 1) / 2) * 0.5; w.p.push({ x: this.px, y: this.py, cx: Math.cos(b), sy: Math.sin(b), a: b, sp: w.speed * st.projMult, t: 1.0, rot: 0, hit: {} }); }
    voice('pin'); reload(w, st);
  };
  // METEOR: a shadow, then a giant gumball (it always knows where the boss is)
  ARS.gumdrop = function (w, dt, k, st) {
    var self = this, i, R = w.radius * st.areaMult; w.g = w.g || [];
    for (i = w.g.length - 1; i >= 0; i--) {
      var g = w.g[i]; g.t -= dt; if (g.t > 0) continue;
      w.g.splice(i, 1);
      this.near(g.x, g.y, R, function (e) { var dx = e.x - g.x, dy = e.y - g.y, d = Math.sqrt(dx * dx + dy * dy) || 1; if (d < R + e.r) self.hit(e, w.dmg * k, dx / d * 2, dy / d * 2); });
      var gl = this.gfx.glow; gl.burst(g.x / U, 0.2, -g.y / U, 0.7, R * 2.5 / U, 0.4, PC3.GLOW.ring, PC3.COL.pink); gl.burst(g.x / U, 0.8, -g.y / U, 0.8, R * 1.7 / U, 0.22, PC3.GLOW.dot, PC3.COL.white);
      this.crumbs(g.x, g.y, 0.3, 'pot', 5); this.smashPots(g.x, g.y, R); this.shake = Math.max(this.shake, 0.14);
      if (PC3.SFX) PC3.SFX.play('w_gumdrop', { x: g.x, y: g.y });
    }
    if (!cool(this, w, dt, st)) return;
    var n = w.count + (st.extraProj || 0), done = 0;
    for (i = 0; i < n; i++) {
      var B = i === 0 && this.boss && !this.boss.dead && Math.hypot(this.boss.x - this.px, this.boss.y - this.py) < 480 ? this.boss : null, t = B || this.randomTarget(400);
      if (!t) break;
      done++; w.g.push({ x: t.x, y: t.y, t: 0.7 + i * 0.12, T: 0.7 });
    }
    if (!done) hold(w); else reload(w, st);
  };
  // ---- and how they look ------------------------------------------------------------
  Run.drawPowers = function (t) {
    var M = this.models, G = this.gfx, st = this.stats, i, k, j;
    for (i = 0; i < this.weapons.length; i++) {
      var w = this.weapons[i], ev = w.evolved;
      if (w.wv) for (k = 0; k < w.wv.length; k++) {
        var v = w.wv[k], wide = w.width * st.areaMult / U, n = Math.max(3, Math.min(13, Math.round(wide / 0.62))), up = Math.min(1, v.age * 6) * Math.min(1, v.t * 4);
        for (j = 0; j < n; j++) {
          var off = (j - (n - 1) / 2) * wide / n, bob = Math.sin(t * 11 + j * 1.3) * 0.12, sc = (0.95 + bob) * (ev ? 1.35 : 1) * up;
          M.draw('puddingblob', v.x / U - v.sy * off, 0.1, -v.y / U - v.cx * off, PC3.yawOf(Math.atan2(v.sy, v.cx)), 0, 0, sc, null);
        }
        G.glow.add(v.x / U, 0.3, -v.y / U, wide * 0.9, PC3.GLOW.dot, [1, 0.75, 0.45], 0.18 * up);
      }
      if (w.m) for (k = 0; k < w.m.length; k++) {
        var m = w.m[k], sq = 1 + Math.sin(t * 6 + k) * 0.1; if (m.t < 1.5 && Math.floor(t * 10) % 2) continue;
        var ms = (m.kid ? 0.7 : 1) * (ev ? 1.25 : 1);
        M.draw('jellomine', m.x / U, 0.02 + Math.max(0, Math.sin(Math.min(1, m.age / 0.35) * Math.PI)) * 0.9, -m.y / U, k, 0, 0, [ms * (2 - sq), ms * sq, ms * (2 - sq)], null);
        G.glow.add(m.x / U, 0.75 * ms, -m.y / U, 0.35, PC3.GLOW.dot, PC3.COL.red, 0.5 + Math.sin(t * 9 + k) * 0.4);
      }
      if (w.s) for (k = 0; k < w.s.length; k++) {
        var sp = w.s[k], ex = sp.e.dead ? sp.x : (sp.x = sp.e.x), ey = sp.e.dead ? sp.y : (sp.y = sp.e.y), y0 = this.alt + 0.95;
        for (j = 1; j < 14; j++) {
          var q = j / 14, X = (this.px + (ex - this.px) * q) / U, Y = y0 + (sp.h - y0) * q + Math.sin(q * Math.PI) * 0.45, Z = -(this.py + (ey - this.py) * q) / U;
          G.glow.add(X, Y, Z, 0.34, PC3.GLOW.dot, j % 2 ? PC3.COL.pink : PC3.COL.white, 0.9 * Math.min(1, sp.t * 6));
        }
        var qb = 1 - ((sp.t * 3.2) % 1); G.glow.add((ex + (this.px - ex) * qb) / U, y0 + Math.sin(qb * Math.PI) * 0.45, -(ey + (this.py - ey) * qb) / U, 0.8, PC3.GLOW.dot, PC3.COL.pink, 1);
      }
      if (w.p) for (k = 0; k < w.p.length; k++) {
        var p = w.p[k], pw = w.width * st.areaMult / U / 1.44;
        M.draw('bigpin', p.x / U, 0.34 * (ev ? 1.4 : 1), -p.y / U, PC3.yawOf(p.a), p.rot, 0, [pw, ev ? 1.5 : 1.1, ev ? 1.5 : 1.1], null);
        G.glow.add(p.x / U - p.cx * 0.6, 0.2, -p.y / U + p.sy * 0.6, pw * 1.4, PC3.GLOW.dot, [1, 0.9, 0.7], 0.3); G.addShadow(p.x, p.y, pw * 0.5);
      }
      if (w.g) for (k = 0; k < w.g.length; k++) {
        var g = w.g[k], f = Math.max(0, g.t / g.T), gR = w.radius * st.areaMult / U;
        G.addShadow(g.x, g.y, gR * (1.1 - Math.min(1, f) * 0.7)); G.glow.add(g.x / U, 0.1, -g.y / U, gR * 2, PC3.GLOW.ring, PC3.COL.pink, 0.35);
        if (f < 1) { M.draw('bigum', g.x / U + f * 2, 0.5 + f * 11, -g.y / U, t * 5, t * 3, 0, Math.min(2.4, gR * 0.9), null);
          for (j = 1; j < 5; j++) G.glow.add(g.x / U + f * 2 + j * 0.12, 0.7 + f * 11 + j * 0.6, -g.y / U, 1.5 - j * 0.22, PC3.GLOW.dot, j < 3 ? PC3.COL.gold : PC3.COL.red, 0.7 - j * 0.12); }
      }
    }
    if (this.sh > 1) G.glow.add(this.px / U, this.alt + 0.9, -this.py / U, 2.5, PC3.GLOW.ring, PC3.COL.cyan, 0.12 + 0.3 * this.sh / (this.stats.shield || 1));
  };
})();
