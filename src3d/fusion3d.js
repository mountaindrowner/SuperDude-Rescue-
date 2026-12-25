// fusion3d.js - THE BLENDER: WEAPON FUSION (v0.99.83, Mark: "let's really work on phase 5, the fusing of
// the weapons, their combinations and all. Make sure that they make sense the same way they do in" PokéBonk).
// What makes THEIR fusions make sense (docs/pokebonk_study/fusions.md), with our own weapons, names and looks:
//  - ANY two grown weapons fuse (level 6 or evolved; theirs need 8, but their runs are far longer); the best match wins, in this order:
//      1 RECIPE  these two exact weapons (15; every weapon is in at least one)
//      2 MIX     their two flavors together: the 6 combos as a weapon, and the 4 pairs that do not react are
//                a food too (10). (Theirs makes a random "glitch" of unrelated pairs; ours always makes sense.)
//      3 FLAVOR  both the same flavor: a giant version of it (5)
//  - you SEE both parents: the first one sets up, the second one pays off
//  - two slots become one (a slot is free again) and everything you rolled on both is kept
//  - a fusion levels on as stars 1-5; an evolved parent makes it start stronger
//  - it happens at a machine out in the world, once a zone; a fusion cannot be fused again
// Every number: PC.SNACK.FUSE3D (src/snack/tuning.js).
window.PC3 = window.PC3 || {};
(function () {
  var S = PC.SNACK, X = S.FUSE3D, P3 = S.POWERS3D, U = 32, TAU = Math.PI * 2, Run = PC3.Run.prototype, W = PC3.WEAPONS, A = PC3.ARCH3D, OF = PC3.FLAVOR_OF, ARS = PC3.ARSENAL3D;
  if (!X || !P3 || !OF) return;
  var C = PC3.COL, GK = PC3.GLOW, FS = PC3.FUSIONS = {}, IDS = PC3.FUSION_IDS = [];
  var RGB = {}; for (var fk in PC3.FLAVORS) RGB[fk] = PC3.FLAVORS[fk].rgb;
  // what a fusion's hits carry: 'fu_<flavor>' stands in for a weapon key in flavor3d (hidden from the weapon lists)
  ['spicy', 'sticky', 'frosty', 'fizzy', 'crunchy'].forEach(function (f) { Object.defineProperty(OF, 'fu_' + f, { value: f, enumerable: false }); S.FLAVOR3D.CHANCE['fu_' + f] = X.STICK; });

  function def(id, kind, name, line, mix, o, cast) {
    var key = 'fu_' + id, fls = kind === 'recipe' ? [OF[mix[0]], OF[mix[1]]] : kind === 'combo' ? (mix.length === 2 ? mix : [PC3.COMBOS[mix].a, PC3.COMBOS[mix].b]) : [mix, mix];
    FS[key] = { id: id, key: key, kind: kind, name: name, line: line, mix: mix, fls: fls, o: o, cast: cast }; IDS.push(key);
    // hidden entries: every W[key] / ARCH3D[key] lookup works, but no list of weapons offers one
    Object.defineProperty(W, key, { enumerable: false, value: { title: name, icon: 'icon_weapon_' + key, desc: line, hero: '-', lv: [], lvDesc: [], base: { cd: o.cd, dmg: X.DMG * (X.POW[id] || 1), area: 1, dur: 1, n: o.n } } });
    // v1.0.7 "lasts longer" is only offered where the cast has something that lasts (2 of 3 fusions never looked at it: a wasted pick)
    var f0 = { dmg: ['dmg'], cd: ['cd'], area: ['area'], count: ['n'], crit: 1 }; if (/F\.D\b/.test(cast.toString()) && !/^(m_slush|f_fizzy)$/.test(id)) f0.dur = ['dur'];
    Object.defineProperty(A, key, { enumerable: false, value: { arch: 'FUSION', f: f0, n: o.noun, ns: o.nouns, max: o.max || 9 } });
    ARS[key] = fire;
  }

  // ---- the toolkit every fusion is built from ---------------------------------------------------
  // F = one cast: { w, d damage, s size, n how many, D how long, x, y you, a the aim, tx, ty the crowd, pa, pb the parents' sounds }
  function smack(R, F, e, k, fl, nx, ny) {
    R._fw = fl ? 'fu_' + fl : ''; R._wc = F.w.crit || 0;
    R.hit(e, F.d * k, nx || 0, ny || 0);
    R._fw = ''; R._wc = 0;
    if (F.w.parents && F.w.parents.indexOf('grower') >= 0 && R.growSnack && R.heroId === 'mark') R.growSnack(e, F.d * 0.5, 60, 3, 1);      // v0.99.91 and so does the grow ray
    if (F.shr && !e.dead) R.shrinkSnack(e, true);                                      // the shrink ray lives on in its fusions
  }
  function around(R, x, y, r, fn) { R.near(x, y, r, function (e) { var dx = e.x - x, dy = e.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1; if (d < r + e.r) fn(e, dx / d, dy / d, d); }); }
  function pop(R, x, y, r, rgb, star) { var g = R.gfx.glow; g.burst(x / U, 0.3, -y / U, 0.4, r * 2.3 / U, 0.28, GK.ring, rgb); g.burst(x / U, 0.7, -y / U, 0.8, Math.min(5, r * 1.5 / U), 0.2, GK.dot, rgb); if (star) g.burst(x / U, 0.9, -y / U, 0.6, Math.min(5, r * 1.6 / U), 0.18, GK.star, C.white); }
  function blow(R, F, x, y, r, k, fl, o) { o = o || {}; pop(R, x, y, r, o.rgb || RGB[fl] || C.gold, k > 0.9); around(R, x, y, r, function (e, nx, ny) { smack(R, F, e, k, fl, nx * (o.kb === undefined ? 1 : o.kb), ny * (o.kb === undefined ? 1 : o.kb)); if (o.each) o.each(e); }); if (k > 1.4) R.shake = Math.max(R.shake, 0.22); }
  function add(R, it) { if (R.fz.length < X.MAX_LIVE) R.fz.push(it); return it; }
  function aft(R, t, fn) { R.fz.push({ k: 'aft', t: t, fn: fn }); }
  function bits(R, x, y, h, n, cols, sp) { if (R.sparks.length > 260) return; for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = (sp || 5) * (0.5 + Math.random() * 0.6); R.sparks.push({ kind: 'crumb', X: x / U, Y: h, Z: -y / U, vx: Math.cos(a) * v, vy: 2.5 + Math.random() * 4, vz: Math.sin(a) * v, t: 0.4 + Math.random() * 0.3, sz: 1.3 + Math.random() * 1.1, col: cols[i % cols.length] }); } }
  function ice(R, e) { R.flavorSet(e, 'frosty', 0); if (!e.dead && !(e.frzT > 0)) R.freezeSnack(e); }
  function voice(k) { if (PC.audio && k) PC.audio.weaponVoice(k); }
  function sfx(n, x, y, r) { if (PC3.SFX) PC3.SFX.play(n, { x: x, y: y, rate: r || 1 }); }
  // something that moves and hits what it touches. o: vx vy t r k fl, re = hits the same snack again after so long, on(it, dt), end(it), look(it, M, G, t)
  function mover(R, F, o) { o.k0 = 'mv'; o.F = F; o.T = o.t; o.age = 0; o.hits = {}; return add(R, o); }
  // a place where things happen. o: x y t r tick k fl pull, on, end, look; on you if me
  function zone(R, F, o) { o.k0 = 'zn'; o.F = F; o.T = o.t; o.age = 0; o.tt = 0; return add(R, o); }
  // something falls from the sky and then fn
  function drop(R, F, x, y, T, model, sc, fn) { return add(R, { k0: 'fl', F: F, x: x, y: y, t: T, T: T, age: 0, model: model, sc: sc, end: fn }); }
  function spot(R, x, y, r) { var a = Math.random() * TAU, q = Math.sqrt(Math.random()) * r; return { x: x + Math.cos(a) * q, y: y + Math.sin(a) * q }; }
  // where the crowd is thickest in reach
  function crowd(R, range) {
    var L = [], best = null, bn = -1;
    R.near(R.px, R.py, range, function (e) { var dx = e.x - R.px, dy = e.y - R.py; if (dx * dx + dy * dy < range * range) L.push(e); });
    if (!L.length) return null;
    for (var i = 0; i < Math.min(12, L.length); i++) { var e = L[(Math.random() * L.length) | 0], n = e.boss || e.mini ? 7 : 0; R.near(e.x, e.y, 90, function (o) { if (Math.abs(o.x - e.x) < 90 && Math.abs(o.y - e.y) < 90) n++; }); if (n > bn) { bn = n; best = e; } }
    F_LIST = L; return best;
  }
  var F_LIST = [];
  function some(n) { var L = F_LIST.filter(function (e) { return !e.dead; }), out = []; while (out.length < n && L.length) out.push(L.splice((Math.random() * L.length) | 0, 1)[0]); return out; }
  function bolt(R, x0, y0, h0, e, rgb) { R.jolts = R.jolts || []; if (R.jolts.length < 40) R.jolts.push({ a: [x0 / U, h0, -y0 / U], b: [e.x / U, e.hU * 0.6, -e.y / U], t: 0.28, s: Math.random() * 99, col: rgb }); e.shockT = 0.3; }

  // ---- firing ---------------------------------------------------------------------------------------
  function fire(w, dt, k, st) {
    w.cdT -= dt; if (w.cdT > 0) return;
    var t = crowd(this, X.RANGE); if (!t) { w.cdT = 0.2; return; }
    w.cdT = Math.max(0.3, w.cd * st.cdMult);
    var ar = (w.area || 1) * st.areaMult, s = Math.min(X.BIG, Math.pow(ar, 0.9)), over = Math.max(1, Math.pow(ar / X.BIG, 0.7)), pa = w.parents || [];
    var F = { w: w, d: w.dmg * k * over, s: s, n: Math.round(w.n) + (st.extraProj || 0), D: Math.min(2.2, (w.dur || 1) * (st.durMult || 1)), x: this.px, y: this.py, a: Math.atan2(t.y - this.py, t.x - this.px), tx: t.x, ty: t.y, t: t, pa: pa[0], pb: pa[1], shr: pa.indexOf('resizer') >= 0 };
    var D = FS[w.key], swap = D.kind === 'recipe' && pa[0] !== D.mix[0]; if (swap) { F.pa = pa[1]; F.pb = pa[0]; }
    if (pa.indexOf('strike') >= 0 && this.rally) this.rally();
    voice(F.pa); D.cast.call(this, this, F);
  }
  var wep0 = Run.updateWeapons;
  Run.updateWeapons = function (dt) { this.fz = this.fz || []; wep0.call(this, dt); this.fuseStep(dt); this.blenderTick(dt); };
  Run.fuseStep = function (dt) {
    var L = this.fz, i, self = this;
    for (i = L.length - 1; i >= 0; i--) {
      var it = L[i]; it.t -= dt; it.age += dt;
      if (it.k === 'aft') { if (it.t <= 0) { L.splice(i, 1); it.fn.call(this); } continue; }
      if (it.k0 === 'mv') {
        if (it.on) it.on(it, dt);
        it.x += it.vx * dt; it.y += it.vy * dt;
        around(this, it.x, it.y, it.r, function (e, nx, ny) {
          if (it.dead || (it.hits[e.id] !== undefined && !(it.re && it.age - it.hits[e.id] > it.re))) return;
          it.hits[e.id] = it.age; var v = Math.sqrt(it.vx * it.vx + it.vy * it.vy) || 1;
          smack(self, it.F, e, it.k, it.fl, it.vx / v, it.vy / v); if (it.hit) it.hit(it, e);
        });
      } else if (it.k0 === 'zn') {
        if (it.me) { it.x = this.px; it.y = this.py; }
        if (it.on) it.on(it, dt);
        if (it.pull) around(this, it.x, it.y, it.r, function (e, nx, ny, d) { if (e.boss || e.mini || d < 14) return; var v = Math.min(d, it.pull * dt * (e.giant ? 0.3 : 1)); e.x -= nx * v; e.y -= ny * v; });
        if (it.tick && (it.tt -= dt) <= 0) { it.tt += it.tick; around(this, it.x, it.y, it.r, function (e, nx, ny) { smack(self, it.F, e, it.k, it.fl, nx * (it.kb || 0), ny * (it.kb || 0)); if (it.each) it.each(e); }); }
      }
      if (it.t <= 0 || it.dead) { var at = L.indexOf(it); if (at >= 0) L.splice(at, 1); if (it.end) it.end(it); }
    }
  };

  // ---- 1. THE RECIPES: both weapons are in the result, the first sets up, the second pays off ----------
  function rcp(id, name, line, a, b, o, cast) { def(id, 'recipe', name, line, [a, b], o, cast); }
  rcp('pizza', 'PIZZA PARTY', 'Flying pizzas splat hot sauce everywhere', 'cutter', 'ketchup', { cd: 2.6, n: 3, noun: 'pizza', max: 9 }, function (R, F) {
    for (var i = 0; i < F.n; i++) { var a = F.a + i / F.n * TAU, v = 420;
      mover(R, F, { x: F.x, y: F.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 1.3, r: 26 * F.s, k: 0.8, fl: 'crunchy', re: 0.45, dr: 0.12 * i, on: function (it, dt) {
        if (it.age > 0.62) { var dx = R.px - it.x, dy = R.py - it.y, d = Math.sqrt(dx * dx + dy * dy) || 1; it.vx = dx / d * 520; it.vy = dy / d * 520; if (d < 26) it.dead = true; }
        it.dr -= dt; if (it.dr <= 0) { it.dr = 0.26; blow(R, F, it.x, it.y, 44 * F.s, 0.42, 'spicy', { rgb: C.ketchup, kb: 0 }); bits(R, it.x, it.y, 0.4, 3, [[0.9, 0.15, 0.1], [1, 0.35, 0.15]]); if (Math.random() < 0.4) voice(F.pb); }
      }, look: function (it, M, G, t) { M.draw('pizza', it.x / U, 0.85, -it.y / U, Math.atan2(-PC3.camFwd.x, -PC3.camFwd.z), -0.75, t * 13, 1.45 * F.s, null); G.addShadow(it.x, it.y, 0.6 * F.s); } }); }
  });
  rcp('popcorn', 'BUTTER BLAST', 'Popcorn pops out of a puddle of butter', 'grease', 'popper', { cd: 2.9, n: 12, noun: 'pop', max: 26 }, function (R, F) {
    var r = 96 * F.s, T = 1.5 * F.D, gap = T / F.n;
    zone(R, F, { x: F.tx, y: F.ty, t: T + 0.2, r: r, tick: 0.4, k: 0.14, fl: 'spicy', nx: 0.3, each: function (e) { e.slowT = Math.max(e.slowT || 0, 0.6); }, on: function (it, dt) {
      it.nx -= dt; while (it.nx <= 0) { it.nx += gap; var q = spot(R, it.x, it.y, r); blow(R, F, q.x, q.y, 44 * F.s, 0.55, 'crunchy', { rgb: C.cream }); bits(R, q.x, q.y, 0.3, 4, [[1.3, 1.25, 1], [1.2, 1, 0.5]], 4); voice(F.pb);
        mover(R, F, { x: q.x, y: q.y, vx: (Math.random() - 0.5) * 120, vy: (Math.random() - 0.5) * 120, t: 0.6, r: -99, k: 0, look: function (p, M) { M.draw('kernel', p.x / U, 0.3 + Math.sin(Math.min(1, p.age / 0.6) * Math.PI) * 2.6, -p.y / U, p.age * 12, p.age * 9, 0, 2.4, null); } }); }
    }, look: function (it, M, G, t) { var g = Math.min(1, it.age * 5) * Math.min(1, it.t * 4); M.draw('goodisc', it.x / U, 0.05, -it.y / U, 0, 0, 0, [r / U * g, 1, r / U * g], [1.25, 1.0, 0.35]); } });
  });
  rcp('roller', 'ICE CREAM ROLLER', 'Freezes a line, then rolls right over it', 'freeze', 'pin', { cd: 3, n: 1, noun: 'roller', max: 5 }, function (R, F) {
    for (var i = 0; i < F.n; i++) (function (a) {
      var ca = Math.cos(a), sa = Math.sin(a), half = 58 * F.s;
      for (var j = 1; j <= 6; j++) (function (j) { aft(R, j * 0.05, function () { var x = F.x + ca * j * 58, y = F.y + sa * j * 58; pop(R, x, y, half, C.cyan); around(R, x, y, half, function (e) { smack(R, F, e, 0.2, 'frosty'); if (!e.dead) ice(R, e); }); }); })(j);
      aft(R, 0.42, function () { voice(F.pb); mover(R, F, { x: F.x, y: F.y, vx: ca * 470, vy: sa * 470, t: 0.85, r: half, k: 1.5, fl: 'crunchy', look: function (it, M, G, t) {
        M.draw('bigpin', it.x / U, 0.62 * F.s, -it.y / U, PC3.yawOf(a), it.age * 13, 0, [half * 2 / U / 1.44, 1.9 * F.s, 1.9 * F.s], null); G.addShadow(it.x, it.y, half / U); bits(R, it.x, it.y, 0.2, 1, [[1.4, 0.9, 1.15], [0.8, 1.2, 1.5]]); } }); });
    })(F.a + (i ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (F.n > 4 ? 1.2 : 0.75) : 0));
  });
  rcp('boba', 'BUBBLE TEA', 'Gumballs rain, then a giant sip heals you', 'gumdrop', 'straw', { cd: 3.4, n: 4, noun: 'gumball', max: 12 }, function (R, F) {
    for (var i = 0; i < F.n; i++) (function (i) { var L = some(1), q = i && L[0] ? L[0] : { x: F.tx, y: F.ty }; drop(R, F, q.x, q.y, 0.45 + i * 0.07, 'bigum', 0.95 * F.s, function (it) { blow(R, F, it.x, it.y, 60 * F.s, 0.75, 'sticky', { rgb: C.pink }); sfx('splat', it.x, it.y); }); })(i);
    aft(R, 0.75 + F.n * 0.07, function () {
      voice(F.pb); var n = 0, L = [];
      around(R, R.px, R.py, 250 * F.s, function (e, nx, ny, d) { if (n >= 16) return; n++; L.push({ x: e.x, y: e.y, h: e.hU * 0.6 }); if (!e.boss && !e.mini) { e.x -= nx * Math.min(d * 0.4, 70); e.y -= ny * Math.min(d * 0.4, 70); } smack(R, F, e, 1.0, 'frosty'); });
      if (n) { R.hp = Math.min(R.maxHp, R.hp + R.maxHp * Math.min(X.SIP_MAX, 0.004 * n)); sfx('slurp', R.px, R.py); }
      zone(R, F, { me: 1, t: 0.4, r: 0, look: function (it, M, G) { var y0 = R.alt + 1.05; L.forEach(function (p) { for (var j = 0; j < 7; j++) { var q = (j / 7 + it.age * 2.4) % 1; G.glow.add((p.x + (R.px - p.x) * q) / U, p.h + (y0 - p.h) * q + Math.sin(q * Math.PI) * 0.6, -(p.y + (R.py - p.y) * q) / U, 0.5, GK.dot, j % 2 ? C.pink : C.white, 1); } }); } });
    });
  });
  rcp('robots', 'ROBOT PARADE', 'Turrets and helpers all fire together', 'sentry', 'drone', { cd: 3.6, n: 4, noun: 'robot', max: 10 }, function (R, F) {
    var T = 2.4 * F.D, n = F.n;
    zone(R, F, { me: 1, t: T, r: 0, sh: 0.35, on: function (it, dt) {
      it.sh -= dt; if (it.sh > 0) return; it.sh = 0.36; crowd(R, 330 * F.s); var L = some(n); if (!L.length) return; voice(Math.random() < 0.5 ? F.pa : F.pb);
      for (var i = 0; i < n; i++) { var e = L[i % L.length], q = it.at(i), a = Math.atan2(e.y - q.y, e.x - q.x); mover(R, F, { x: q.x, y: q.y, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, a: a, h: q.h, t: 0.6, r: 11, k: 0.55, fl: 'fizzy', hit: function (m) { m.dead = true; }, look: function (m, M, G) { M.draw('bolt', m.x / U, m.h, -m.y / U, PC3.yawOf(m.a), 0, 0, 1.3, null); G.glow.add(m.x / U, m.h, -m.y / U, 0.8, GK.dot, C.cyan, 0.7); } }); R.gfx.glow.burst(q.x / U, q.h, -q.y / U, 0.3, 1.2, 0.1, GK.star, C.gold); }
    }, at: function (i) { var a = i / n * TAU + this.age * (i % 2 ? 1.3 : 0.5), r = i % 2 ? 58 : 40; return { x: R.px + Math.cos(a) * r, y: R.py + Math.sin(a) * r, h: i % 2 ? 1.75 : 0.75, a: a }; }, look: function (it, M, G, t) {
      var g = Math.min(1, it.age * 5) * Math.min(1, it.t * 5); for (var i = 0; i < n; i++) { var q = it.at(i); M.draw(i % 2 ? 'drone' : 'turret', q.x / U, i % 2 ? q.h + Math.sin(t * 5 + i) * 0.1 : 0, -q.y / U, PC3.yawOf(q.a), 0, 0, (i % 2 ? 1.25 : 1.1) * g, null); G.addShadow(q.x, q.y, 0.3); } } });
  });
  rcp('hole', 'SHRINK HOLE', 'Pulls snacks in, shrinks them, then POP!', 'vortex', 'resizer', { cd: 3.6, n: 1, noun: 'hole', max: 4 }, function (R, F) {
    var L = [{ x: F.tx, y: F.ty }].concat(some(F.n - 1));
    L.forEach(function (q, i) { var r = 140 * F.s * (i ? 0.75 : 1), x = q.x, y = q.y;
      zone(R, F, { x: x, y: y, t: 1.15, r: r, tick: 0.25, k: 0.16, fl: 'fizzy', pull: 210, each: function (e) { e.shrinkT = 0.3; }, end: function () { blow(R, F, x, y, r * 0.8, 2.2, 'fizzy', { rgb: C.purple, kb: 1.8 }); voice(F.pb); bits(R, x, y, 0.8, 14, [[0.7, 0.4, 1.4], [0.4, 1.2, 1.5]], 8); }, look: function (it, M, G, t) {
        var g = Math.min(1, it.age * 5), sc = r / U * 1.1 * g * (it.t < 0.2 ? it.t * 5 : 1); M.draw('goodisc', x / U, 0.06, -y / U, -t * 7, 0, 0, [sc * 0.5, 1, sc * 0.5], [0.1, 0.05, 0.2]); M.draw('goodisc', x / U, 0.02, -y / U, t * 4, 0, 0, [sc * 0.68, 1, sc * 0.68], [0.55, 0.25, 0.95]); M.draw('vortex', x / U, 0.35, -y / U, -t * 9, 0.12, 0, [sc * 0.72, sc * 0.3, sc * 0.72], null);
        for (var j = 0; j < 8; j++) { var u = 1 - ((it.age * 1.6 + j / 8) % 1), a = j * 2.1 + it.age * 7; G.glow.add((x + Math.cos(a) * r * u) / U, 0.3 + u * 0.5, -(y + Math.sin(a) * r * u) / U, 0.6, GK.star, j % 2 ? C.cyan : C.purple, 1); } } }); });
  });
  // v0.99.91 MARK's recipe, the mirror of the SHRINK HOLE: a straw blows, the grow ray grows
  rcp('balloon', 'BALLOON PARADE', 'Blows up giant balloons that burst on snacks', 'straw', 'grower', { cd: 3.2, n: 3, noun: 'balloon', max: 9 }, function (R, F) {
    var L = [{ x: F.tx, y: F.ty }].concat(some(F.n - 1)), TINT = [null, [1.1, 0.75, 1.3], [0.7, 1.2, 1.3]];
    while (L.length < F.n) L.push(spot(R, F.tx, F.ty, 120));
    L.forEach(function (q, i) { var r = 92 * F.s, x = q.x, y = q.y;
      zone(R, F, { x: x, y: y, t: 0.85 + i * 0.16, r: r, tick: 0.3, k: 0.12, fl: 'frosty', pull: 70, end: function () { blow(R, F, x, y, r, 1.5, 'sticky', { rgb: C.pink, kb: 1.5 }); sfx('gpop', x, y, 0.8); voice(F.pb); bits(R, x, y, 1.6, 9, [[1.6, 0.8, 0.3], [1.5, 1.3, 1.2]], 6); }, look: function (it, M, G, t) {
        var g = Math.min(1, it.age / it.T), sc = (0.25 + 0.95 * g) * r / 62 * (1 + Math.sin(t * 26) * 0.05 * g * g); M.draw('balloon', x / U, 0.35 + g * 0.5, -y / U, t + i, 0, Math.sin(t * 3 + i) * 0.12, sc, TINT[i % 3]); G.addShadow(x, y, sc * 0.4); G.glow.add(x / U, 0.1, -y / U, r * 2 / U, GK.ring, C.pink, 0.25 + 0.3 * g); } }); });
    voice(F.pa);
  });
  rcp('airdrop', 'JELLO AIR DROP', 'Planes drop jello, then it all goes boom', 'mines', 'strike', { cd: 3.6, n: 6, noun: 'jello', max: 14 }, function (R, F) {
    var ca = Math.cos(F.a), sa = Math.sin(F.a), n = F.n, lanes = 2;
    for (var p = -1; p <= 1; p++) mover(R, F, { x: F.tx - ca * 420 - sa * p * 74, y: F.ty - sa * 420 + ca * p * 74, vx: ca * 900, vy: sa * 900, t: 1.0, r: -99, k: 0, look: function (it, M, G) { M.draw('jet', it.x / U, 4.2, -it.y / U, PC3.yawOf(F.a), 0, 0, 1.0, null); G.addShadow(it.x, it.y, 0.8); G.glow.add(it.x / U - ca * 1.2, 4.2, -it.y / U + sa * 1.2, 1.1, GK.dot, C.gold, 0.8); } });
    for (var i = 0; i < n; i++) (function (i) {
      var along = (Math.floor(i / lanes) - (n / lanes - 1) / 2) * 62, side = (i % lanes - 0.5) * 84 * F.s, x = F.tx + ca * along - sa * side, y = F.ty + sa * along + ca * side;
      aft(R, 0.18 + i * 0.04, function () { drop(R, F, x, y, 0.35, 'jellomine', 1.5, function () { blow(R, F, x, y, 50 * F.s, 0.15, 'sticky', { kb: 0 });
        zone(R, F, { x: x, y: y, t: 0.62 + i * 0.045, r: 0, end: function () { blow(R, F, x, y, 66 * F.s, 0.95, 'spicy', { rgb: C.ketchup, kb: 1.4 }); bits(R, x, y, 0.4, 6, [[0.4, 1.3, 0.35], [0.7, 1.4, 0.6]]); if (i % 2 === 0) voice(F.pb); }, look: function (it, M, G, t) { var q = 1 + Math.sin(t * 16) * 0.16; M.draw('jellomine', x / U, 0, -y / U, i, 0, 0, [1.5 * (2 - q), 1.5 * q, 1.5 * (2 - q)], null); G.glow.add(x / U, 1.1, -y / U, 0.5, GK.dot, C.red, Math.floor(t * 12) % 2 ? 1 : 0.3); } }); }); });
    })(i);
  });
  rcp('galaxy', 'MILKSHAKE GALAXY', 'Whisks and beams spin all around you', 'whisk', 'beam', { cd: 4, n: 4, noun: 'whisk', nouns: 'whisks', max: 10 }, function (R, F) {
    var len = 215 * F.s, n = F.n, arms = 2, hb = {}, hw = {};
    zone(R, F, { me: 1, t: 2.4 * F.D, r: 0, a: F.a, hum: 0.5, on: function (it, dt) {
      it.a += dt * 3.1; it.hum -= dt; if (it.hum <= 0) { it.hum = 0.9; voice(F.pb); }
      around(R, R.px, R.py, len, function (e, nx, ny, d) {
        for (var i = 0; i < arms; i++) { var a = it.a + i * TAU / arms, f = nx * Math.cos(a) + ny * Math.sin(a), s = Math.abs(nx * Math.sin(a) - ny * Math.cos(a)) * d; if (f > 0 && s < e.r + 17 && !(it.age - (hb[e.id] === undefined ? -9 : hb[e.id]) < 0.45)) { hb[e.id] = it.age; smack(R, F, e, 0.62, 'frosty', nx * 0.5, ny * 0.5); } }
        for (i = 0; i < n; i++) { var q = it.w(i), dx = e.x - q.x, dy = e.y - q.y; if (dx * dx + dy * dy < (e.r + 20) * (e.r + 20) && !(it.age - (hw[e.id] === undefined ? -9 : hw[e.id]) < 0.4)) { hw[e.id] = it.age; smack(R, F, e, 0.7, 'crunchy', nx, ny); } }
      });
    }, w: function (i) { var a = -this.a * 1.35 + i * TAU / n, r = len * (0.35 + 0.5 * (i % 3) / 2); return { x: R.px + Math.cos(a) * r, y: R.py + Math.sin(a) * r }; }, look: function (it, M, G, t) {
      var g = Math.min(1, it.age * 4) * Math.min(1, it.t * 5), y0 = R.alt + 0.9;
      for (var i = 0; i < arms; i++) { var a = it.a + i * TAU / arms; M.draw('beamcore', R.px / U, y0, -R.py / U, PC3.yawOf(a), 0, 0, [0.15 * g, 0.15 * g, len / U], [0.8, 1.2, 1.6]); for (var j = 1; j < 8; j++) { var c = a - j * 0.09, r = len * j / 8; G.glow.add((R.px + Math.cos(c) * r) / U, y0, -(R.py + Math.sin(c) * r) / U, 1.5, GK.dot, j % 2 ? C.pink : C.cyan, 0.55 * g); } }
      for (i = 0; i < n; i++) { var q = it.w(i); M.draw('whisk', q.x / U, 1.0, -q.y / U, t * 16, 0.3, 0, 1.7 * g, null); G.addShadow(q.x, q.y, 0.3); } } });
  });
  rcp('lasso', 'LIGHTNING LASSO', 'Ropes a crowd, then zaps everyone in it', 'lasso', 'zap', { cd: 3.1, n: 8, noun: 'zap', max: 20 }, function (R, F) {
    var r0 = 135 * F.s, x = F.tx, y = F.ty;
    zone(R, F, { x: x, y: y, t: 0.7, r: r0, tick: 0.3, k: 0.16, fl: 'crunchy', pull: 230, end: function () {
      var n = 0; voice(F.pb); pop(R, x, y, r0 * 0.7, C.cyan, true);
      around(R, x, y, r0, function (e) { if (n >= F.n) return; n++; bolt(R, x, y, 2.6, e, C.cyan); smack(R, F, e, 1.7, 'fizzy'); });
    }, look: function (it, M, G, t) { var q = it.age / it.T, r = r0 * (1.05 - q * 0.6) / U; for (var i = 0; i < 26; i++) { var a = i / 26 * TAU + t * 5; M.draw('rope', x / U + Math.cos(a) * r, 0.75, -y / U + Math.sin(a) * r, Math.atan2(-Math.sin(a), Math.cos(a)) + 0, 0, 0, 1.4 * (r / 4 + 0.35), null); if (i % 4 === 0) G.glow.add(x / U + Math.cos(a) * r, 0.8, -y / U + Math.sin(a) * r, 0.8, GK.star, C.cyan, 0.4 + q * 0.6); } } });
  });
  rcp('mocha', 'MOCHA TSUNAMI', 'A hot coffee blast, then a giant wave', 'espresso', 'pudding', { cd: 3.2, n: 1, noun: 'wave', max: 4 }, function (R, F) {
    var ca = Math.cos(F.a), sa = Math.sin(F.a);
    mover(R, F, { x: F.x, y: F.y, vx: ca * 700, vy: sa * 700, t: 0.42, r: 22, k: 1, fl: 'spicy', end: function (it) { blow(R, F, it.x, it.y, 84 * F.s, 1.1, 'spicy', { rgb: [1, 0.6, 0.3] }); bits(R, it.x, it.y, 0.6, 8, [[0.5, 0.28, 0.14], [0.9, 0.7, 0.5]], 7); }, hit: function (it, e) { if (it.age > 0.1) it.dead = true; }, look: function (it, M, G) { M.draw('coffee', it.x / U, 0.95, -it.y / U, it.age * 9, 0, 0, 2.6, null); G.glow.add(it.x / U, 0.95, -it.y / U, 1.8, GK.dot, [1, 0.6, 0.3], 0.7); } });
    aft(R, 0.38, function () { voice(F.pb); for (var i = 0; i < F.n; i++) (function (a) { var cx = Math.cos(a), sy = Math.sin(a), wide = 205 * F.s, hit = {};
      zone(R, F, { x: F.x, y: F.y, t: 1.1, r: 0, on: function (it, dt) { it.x += cx * 330 * dt; it.y += sy * 330 * dt; R.near(it.x, it.y, wide / 2 + 20, function (e) { if (hit[e.id]) return; var dx = e.x - it.x, dy = e.y - it.y; if (Math.abs(dx * cx + dy * sy) > 26 + e.r || Math.abs(dy * cx - dx * sy) > wide / 2 + e.r) return; hit[e.id] = 1; smack(R, F, e, 1.35, 'sticky', cx * 2.2, sy * 2.2); }); }, look: function (it, M, G, t) {
        var m = Math.max(5, Math.min(13, Math.round(wide / U / 0.6))), up = Math.min(1, it.age * 6) * Math.min(1, it.t * 4); for (var j = 0; j < m; j++) { var o = (j - (m - 1) / 2) * wide / U / m; M.draw('puddingblob', it.x / U - sy * o, 0.05, -it.y / U - cx * o, PC3.yawOf(a), 0, 0, (1.35 + Math.sin(t * 11 + j * 1.3) * 0.15) * up, null); if (j % 3 === 0) G.glow.add(it.x / U - sy * o, 1.6, -it.y / U - cx * o, 1.2, GK.dot, [0.8, 0.8, 0.8], 0.3 * up); } } }); })(F.a + i * TAU / F.n); });
  });
  rcp('homerun', 'HOME RUN', 'Bats giant candies into the crowd', 'jaw', 'skillet', { cd: 2.3, n: 4, noun: 'candy', nouns: 'candies', max: 12 }, function (R, F) {
    voice(F.pb); blow(R, F, F.x + Math.cos(F.a) * 45, F.y + Math.sin(F.a) * 45, 70 * F.s, 0.7, 'crunchy', { rgb: C.white, kb: 1.6 }); sfx('impact', F.x, F.y);
    zone(R, F, { me: 1, t: 0.3, r: 0, look: function (it, M) { var a = F.a - 1.6 + it.age / 0.3 * 3.2; M.draw('batpan', (R.px + Math.cos(a) * 34) / U, 1.0, -(R.py + Math.sin(a) * 34) / U, PC3.yawOf(a), 0, 0, 1.5, null); } });
    for (var i = 0; i < F.n; i++) { var a = F.a + (i - (F.n - 1) / 2) * Math.min(0.28, 2.6 / F.n);
      mover(R, F, { x: F.x, y: F.y, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620, t: 1.5, r: 17 * F.s, k: 0.85, fl: 'crunchy', b: 4, hit: function (it, e) { if (it.b-- <= 0) { it.dead = true; return; } var nx = null, bd = 1e9; R.near(it.x, it.y, 260, function (o) { if (it.hits[o.id] !== undefined) return; var d = (o.x - it.x) * (o.x - it.x) + (o.y - it.y) * (o.y - it.y); if (d < bd) { bd = d; nx = o; } }); if (nx) { var q = Math.atan2(nx.y - it.y, nx.x - it.x); it.vx = Math.cos(q) * 620; it.vy = Math.sin(q) * 620; } R.gfx.glow.burst(it.x / U, 0.8, -it.y / U, 0.3, 1.8, 0.16, GK.star, C.pink); },
        look: function (it, M, G, t) { M.draw('candy', it.x / U, 0.75, -it.y / U, t * 9, t * 11, 0, 2.3 * F.s, null); G.addShadow(it.x, it.y, 0.45); G.glow.add(it.x / U - it.vx * 0.0012, 0.75, -it.y / U + it.vy * 0.0012, 1.3, GK.dot, C.pink, 0.5); } }); }
  });
  rcp('globe', 'SNOW GLOBE', 'Ice walls trap a crowd, then it shatters', 'fridge', 'salt', { cd: 3.7, n: 1, noun: 'globe', max: 4 }, function (R, F) {
    [{ x: F.tx, y: F.ty }].concat(some(F.n - 1)).forEach(function (q, i) { var r = 118 * F.s * (i ? 0.75 : 1), x = q.x, y = q.y;
      zone(R, F, { x: x, y: y, t: 1.05, r: r, tick: 0.3, k: 0.14, fl: 'frosty', on: function (it) { around(R, x, y, r + 26, function (e, nx, ny, d) { if (!e.boss && !e.mini && d > r - 22) { e.x = x + nx * (r - 22); e.y = y + ny * (r - 22); } }); if (!it.ic && it.t < 0.4) { it.ic = 1; around(R, x, y, r, function (e) { ice(R, e); }); } }, end: function () { voice(F.pb); blow(R, F, x, y, r * 1.1, 1.8, 'crunchy', { rgb: C.cyan, kb: 1.4 }); bits(R, x, y, 0.9, 16, [[0.8, 1.3, 1.6], [1.5, 1.5, 1.6]], 9); sfx('shatter', x, y); }, look: function (it, M, G, t) {
        var g = Math.min(1, it.age * 7), m = 9; for (var j = 0; j < m; j++) { var a = j / m * TAU; M.draw('icewall', (x + Math.cos(a) * r) / U, -1.4 * (1 - g), -(y + Math.sin(a) * r) / U, PC3.yawOf(a), 0, 0, [r / U * 0.72, 1.25, 1], null); }
        for (j = 0; j < 14; j++) { var u = (t * 0.7 + j * 0.37) % 1, a2 = j * 2.4 + t * 1.4, rr = r * 0.85 * ((j * 0.618) % 1); M.draw('spark', (x + Math.cos(a2) * rr) / U, 2.6 * (1 - u), -(y + Math.sin(a2) * rr) / U, t * 3, t, 0, 1.5, [1.7, 1.7, 1.9]); } } }); });
  });
  rcp('patch', 'PINEAPPLE PATCH', 'Vines grab snacks, then spikes burst out', 'seeds', 'pineapple', { cd: 3, n: 3, noun: 'plant', max: 8 }, function (R, F) {
    [F.t].concat(some(F.n - 1)).slice(0, F.n).forEach(function (q, i) { var r = 62 * F.s, x = q.x, y = q.y;
      zone(R, F, { x: x, y: y, t: 0.85 + i * 0.1, r: r, tick: 0.35, k: 0.2, fl: 'sticky', each: function (e) { if (!e.boss && !e.mini) e.holdT = Math.max(e.holdT || 0, 0.3); }, end: function () { if (i < 3) voice(F.pb); blow(R, F, x, y, r, 0.75, 'crunchy', { rgb: C.gold }); for (var j = 0; j < 8; j++) { var a = j / 8 * TAU + i; mover(R, F, { x: x, y: y, vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, a: a, t: 0.36, r: 13, k: 0.5, fl: 'crunchy', look: function (it, M) { M.draw('spike', it.x / U, 0.6, -it.y / U, PC3.yawOf(it.a), 0, 0, 1.6, null); } }); } }, look: function (it, M, G, t) {
        var g = Math.min(1, it.age * 4); M.draw('thorns', x / U, 0, -y / U, i, 0, 0, [r / U * g, g, r / U * g], null); M.draw('pineapple', x / U, 0.05, -y / U, t * 2, 0, 0, (0.4 + it.age * 1.5) * F.s * (it.t < 0.15 ? 1.25 : 1), null); } }); });
  });
  rcp('confetti', 'CONFETTI CANNON', 'Big blasts burst into chasing sprinkles', 'blaster', 'sprinkle', { cd: 2.2, n: 4, noun: 'blast', max: 10 }, function (R, F) {
    for (var i = 0; i < F.n; i++) { var a = F.a + (i - (F.n - 1) / 2) * 0.24;
      mover(R, F, { x: F.x, y: F.y, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, t: 0.32, r: 15 * F.s, k: 0.8, fl: 'crunchy', c: i, end: function (it) {
        if (it.c < 3) voice(F.pb); pop(R, it.x, it.y, 40 * F.s, [C.pink, C.cyan, C.gold][it.c % 3], true); bits(R, it.x, it.y, 0.8, 5, [[1.4, 0.5, 1], [0.4, 1.2, 1.5], [1.4, 1.2, 0.3]]);
        for (var j = 0; j < 3; j++) { var b = Math.random() * TAU; mover(R, F, { x: it.x, y: it.y, vx: Math.cos(b) * 330, vy: Math.sin(b) * 330, t: 1.3, r: 11 * F.s, k: 0.5, fl: 'sticky', c: j, hit: function (m) { m.dead = true; }, on: function (m, dt) { var e = R.nearestTo(m.x, m.y, 260, m.hits); if (!e) return; var w = Math.atan2(e.y - m.y, e.x - m.x), c = Math.atan2(m.vy, m.vx), d = Math.atan2(Math.sin(w - c), Math.cos(w - c)); c += Math.max(-9 * dt, Math.min(9 * dt, d)); m.vx = Math.cos(c) * 360; m.vy = Math.sin(c) * 360; }, look: function (m, M) { M.draw('sprinkle', m.x / U, 0.85, -m.y / U, PC3.yawOf(Math.atan2(m.vy, m.vx)), 0, 0, 1.8, [null, [0.4, 1.6, 2], [1.4, 1.8, 0.4]][m.c]); } }); }
      }, look: function (it, M, G, t) { M.draw('shell', it.x / U, 0.9, -it.y / U, PC3.yawOf(Math.atan2(it.vy, it.vx)), 0, 0, 2, null); G.glow.add(it.x / U, 0.9, -it.y / U, 1.3, GK.dot, C.gold, 0.6); } }); }
  });
  rcp('dinner', 'FROZEN DINNER', 'Freezes snacks, then cooks them till they pop', 'freeze', 'microwave', { cd: 3.6, n: 5, noun: 'pop', max: 14 }, function (R, F) {
    var r = 175 * F.s; pop(R, F.x, F.y, r, C.cyan, true); around(R, F.x, F.y, r, function (e) { smack(R, F, e, 0.35, 'frosty'); if (!e.dead) ice(R, e); });
    zone(R, F, { me: 1, t: 0.7, r: 0, look: function (it, M, G, t) { for (var j = 0; j < 3; j++) G.glow.add(R.px / U, 0.4, -R.py / U, r * 2 / U * ((it.age * 1.5 + j / 3) % 1), GK.ring, [1, 0.5, 0.15], 0.6); } });
    aft(R, 0.7, function () { voice(F.pb); var n = 0; pop(R, R.px, R.py, r, [1, 0.5, 0.15], true); around(R, R.px, R.py, r * 1.05, function (e) { var x = e.x, y = e.y; smack(R, F, e, 1.35, 'spicy'); if (n++ < F.n) aft(R, 0.06 + n * 0.05, function () { blow(R, F, x, y, 56, 0.45, 'spicy', { rgb: [1, 0.6, 0.2] }); if (n % 3 === 0) sfx('poof', x, y); }); }); });
  });

  // ---- 2. THE COMBOS: any two weapons whose flavors already react -----------------------------------------
  function cmb(c, name, line, o, cast) { def('c_' + c, 'combo', name, line, c, o, cast); }
  cmb('shatter', 'SNOWBALL SMASH', 'Freezes a crowd, then smashes it', { cd: 3.2, n: 1, noun: 'snowball', max: 4 }, function (R, F) {
    [{ x: F.tx, y: F.ty }].concat(some(F.n - 1)).forEach(function (q, i) { var x = q.x, y = q.y, r = 122 * F.s * (i ? 0.75 : 1);
      aft(R, 0.01 + i * 0.15, function () { pop(R, x, y, r, C.cyan); around(R, x, y, r, function (e) { smack(R, F, e, 0.2, 'frosty'); if (!e.dead) ice(R, e); }); drop(R, F, x, y, 0.6, 'snowball', 2.6 * F.s, function () { voice(F.pb); blow(R, F, x, y, r, 1.9, 'crunchy', { rgb: C.white, kb: 1.6 }); bits(R, x, y, 0.8, 18, [[1.6, 1.6, 1.7], [0.8, 1.3, 1.6]], 9); R.shake = Math.max(R.shake, 0.3); sfx('shatter', x, y); }); }); });
  });
  cmb('sugar', 'SUGAR STORM', 'Syrup rains, then lightning jumps around', { cd: 3.3, n: 9, noun: 'jump', max: 22 }, function (R, F) {
    var x = F.tx, y = F.ty, r = 165 * F.s;
    zone(R, F, { x: x, y: y, t: 0.75, r: r, tick: 0.35, k: 0.15, fl: 'sticky', each: function (e) { R.flavorSet(e, 'sticky', 0); }, end: function () {
      var from = { x: x, y: y, h: 5 }, L = [], n = 0; around(R, x, y, r * 1.2, function (e) { L.push(e); });
      (function hop() { while (L.length && L[0].dead) L.shift(); if (!L.length || n >= F.n) return; var bi = 0, bd = 1e9; L.forEach(function (e, i) { var d = (e.x - from.x) * (e.x - from.x) + (e.y - from.y) * (e.y - from.y); if (d < bd) { bd = d; bi = i; } }); var e = L.splice(bi, 1)[0]; if (n % 3 === 0) voice(F.pb); bolt(R, from.x, from.y, from.h, e, C.pink); pop(R, e.x, e.y, 34, C.pink, true); from = { x: e.x, y: e.y, h: e.hU * 0.6 }; smack(R, F, e, 1.35, 'fizzy'); n++; aft(R, 0.05, hop); })();
    }, look: function (it, M, G, t) { for (var j = 0; j < 6; j++) { var a = j * 1.05 + t * 0.5; G.glow.add((x + Math.cos(a) * r * 0.45) / U, 5.2, -(y + Math.sin(a) * r * 0.45) / U, 3.6, GK.dot, [0.9, 0.5, 0.8], 0.5); } for (j = 0; j < 26; j++) { var u = (t * 1.9 + j * 0.37) % 1, b = j * 2.4, q = r * Math.sqrt((j * 0.618) % 1); M.draw('spark', (x + Math.cos(b) * q) / U, 5 * (1 - u), -(y + Math.sin(b) * q) / U, 0, 0, 0, [1.1, 4.2, 1.1], [1.6, 0.6, 1.2]); } } });
  });
  cmb('steam', 'TEA KETTLE', 'Hot steam bursts up under snacks', { cd: 2.9, n: 5, noun: 'burst', max: 14 }, function (R, F) {
    [F.t].concat(some(F.n - 1)).slice(0, F.n).forEach(function (e, i) { aft(R, 0.01 + i * 0.09, function () { var x = e.x, y = e.y, r = 60 * F.s;
      zone(R, F, { x: x, y: y, t: 0.28, r: 0, look: function (it, M, G) { G.glow.add(x / U, 0.15, -y / U, r * 2 / U * (1.3 - it.age * 2), GK.ring, [1, 0.6, 0.3], 0.8); }, end: function () { if (i % 2 === 0) voice(i % 4 ? F.pb : F.pa); sfx('hiss', x, y); blow(R, F, x, y, r, 1.0, 'spicy', { rgb: [0.9, 0.95, 1], kb: 0.4, each: function (o) { if (!o.boss && !o.mini) o.holdT = Math.max(o.holdT || 0, 0.45); } });
        zone(R, F, { x: x, y: y, t: 0.8, r: r, tick: 0.5, tt: 0.3, k: 0.25, fl: 'frosty', look: function (it, M, G, t) { for (var j = 0; j < 7; j++) { var u = (it.age * 1.7 + j / 7) % 1; M.draw('puff', x / U + Math.sin(j * 2 + t * 3) * 0.35 * (1 + u), u * 4.2, -y / U + Math.cos(j * 2.6 + t * 2) * 0.35 * (1 + u), j, 0, 0, (0.55 + u * 0.95) * F.s * Math.min(1, it.t * 4), null); } } }); } }); }); });
  });
  cmb('caramel', 'CARAMEL VOLCANO', 'A volcano spits hot, sticky caramel', { cd: 3.9, n: 9, noun: 'blob', max: 22 }, function (R, F) {
    var x = F.tx, y = F.ty, T = 1.7 * F.D, gap = T / F.n;
    zone(R, F, { x: x, y: y, t: T + 0.25, r: 62 * F.s, tick: 0.4, k: 0.3, fl: 'spicy', nx: 0.25, on: function (it, dt) { it.nx -= dt; while (it.nx <= 0) { it.nx += gap; F_LIST = []; R.near(x, y, 240 * F.s, function (e) { F_LIST.push(e); }); var e = some(1)[0], q = e || spot(R, x, y, 150 * F.s);
      if (Math.random() < 0.35) voice(Math.random() < 0.5 ? F.pa : F.pb); add(R, { k0: 'lob', F: F, x0: x, y0: y, x: q.x, y: q.y, t: 0.42, T: 0.42, age: 0, end: function (l) { blow(R, F, l.x, l.y, 54 * F.s, 0.72, Math.random() < 0.5 ? 'spicy' : 'sticky', { rgb: C.gold, kb: 0.3, each: function (o) { R.flavorSet(o, 'sticky', 0); } }); } }); } },
      look: function (it, M, G, t) { var g = Math.min(1, it.age * 6) * Math.min(1, it.t * 5); M.draw('volcano', x / U, -0.05, -y / U, 0, 0, 0, 1.35 * F.s * g * (1 + Math.sin(t * 24) * 0.03), null); G.glow.add(x / U, 1.7 * F.s, -y / U, 2.4, GK.dot, [1, 0.6, 0.15], 0.8 * g); } });
  });
  cmb('boom', 'SODA ROCKETS', 'Shaken sodas fly into the crowd and blow up', { cd: 2.7, n: 4, noun: 'soda', max: 11 }, function (R, F) {
    for (var i = 0; i < F.n; i++) (function (i) { aft(R, 0.01 + i * 0.07, function () { var a = F.a + (i - (F.n - 1) / 2) * 0.4, tg = some(1)[0] || F.t; if (i % 2 === 0) voice(F.pa);
      mover(R, F, { x: R.px, y: R.py, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, t: 1.15, r: 15, k: 0.35, fl: 'fizzy', hit: function (it) { if (it.age > 0.15) it.dead = true; }, on: function (it, dt) { if (tg.dead) tg = R.nearestTo(it.x, it.y, 340) || tg; var w = Math.atan2(tg.y - it.y, tg.x - it.x) + Math.sin(it.age * 22 + i) * 0.35, sp = Math.min(640, 200 + it.age * 1100), c = Math.atan2(it.vy, it.vx), d = Math.atan2(Math.sin(w - c), Math.cos(w - c)); c += Math.max(-10 * dt, Math.min(10 * dt, d)); it.vx = Math.cos(c) * sp; it.vy = Math.sin(c) * sp; }, end: function (it) { blow(R, F, it.x, it.y, 74 * F.s, 1.05, 'spicy', { rgb: C.gold, kb: 1.6 }); bits(R, it.x, it.y, 0.7, 7, [[1.4, 0.9, 0.3], [1.5, 1.4, 1.1]], 7); if (i < 4) { voice(F.pb); sfx('boom', it.x, it.y); } },
        look: function (it, M, G, t) { var q = Math.atan2(it.vy, it.vx); M.draw('soda', it.x / U, 1.0, -it.y / U, PC3.yawOf(q), 0, 0, 1.25, null); for (var j = 1; j < 5; j++) G.glow.add((it.x - Math.cos(q) * j * 11) / U, 1.0 + Math.sin(t * 30 + j) * 0.08, -(it.y - Math.sin(q) * j * 11) / U, 1.1 - j * 0.16, GK.dot, j % 2 ? C.gold : C.cream, 0.8); G.addShadow(it.x, it.y, 0.3); } }); }); })(i);
  });
  cmb('icecream', 'SUNDAE DROP', 'A giant ice cream lands and freezes them all', { cd: 3.5, n: 1, noun: 'sundae', max: 4 }, function (R, F) {
    [{ x: F.tx, y: F.ty }].concat(some(F.n - 1)).forEach(function (q, i) { var x = q.x, y = q.y, r = 118 * F.s * (i ? 0.75 : 1);
      drop(R, F, x, y, 0.65 + i * 0.16, 'sundae', 1.9 * F.s, function () { voice(F.pa); sfx('splat', x, y); blow(R, F, x, y, r, 1.5, 'sticky', { rgb: C.pink, kb: 0.8 }); bits(R, x, y, 0.8, 16, [[1.5, 0.9, 1.2], [1.6, 1.5, 1.3], [0.7, 0.4, 0.2]], 8); R.shake = Math.max(R.shake, 0.25);
        aft(R, 0.22, function () { voice(F.pb); pop(R, x, y, r * 1.2, C.cyan, true); around(R, x, y, r * 1.2, function (e) { smack(R, F, e, 0.7, 'frosty'); if (!e.dead) ice(R, e); }); });
        zone(R, F, { x: x, y: y, t: 1.4 * F.D, r: r, tick: 0.4, k: 0.18, fl: 'frosty', each: function (e) { e.slowT = Math.max(e.slowT || 0, 0.6); }, look: function (it, M) { var g = Math.min(1, it.t * 3); M.draw('goodisc', x / U, 0.05, -y / U, 0, 0, 0, [r / U * g, 1, r / U * g], [1.35, 0.95, 1.15]); M.draw('sundae', x / U, -0.15, -y / U, 0, 0, 0, [1.9 * F.s * g, 1.1 * F.s * g, 1.9 * F.s * g], null); } }); }); });
  });

  // the other four pairs do not react on a snack, but they ARE a food: no two weapons make nonsense
  function mix(id, name, line, fls, o, cast) { def('m_' + id, 'combo', name, line, fls, o, cast); }
  mix('pop', 'POPPING CANDY', 'Candy lands, then crackles and pops', ['crunchy', 'fizzy'], { cd: 2.6, n: 6, noun: 'candy', nouns: 'candies', max: 16 }, function (R, F) {
    for (var i = 0; i < F.n; i++) (function (i) { var e = some(1)[0] || F.t, q = i ? spot(R, e.x, e.y, 40) : e, col = [C.pink, C.cyan, C.gold, C.green][i % 4];
      add(R, { k0: 'lob', F: F, model: 'popcandy', x0: F.x, y0: F.y, x: q.x, y: q.y, t: 0.4 + i * 0.03, T: 0.4 + i * 0.03, age: 0, end: function (l) { if (i % 2 === 0) voice(F.pa); blow(R, F, l.x, l.y, 50 * F.s, 0.7, 'crunchy', { rgb: col });
        for (var c = 1; c <= 3; c++) (function (c) { aft(R, c * 0.13, function () { var z = spot(R, l.x, l.y, 34 * F.s); if (i < 2) voice(F.pb); blow(R, F, z.x, z.y, 38 * F.s, 0.34, 'fizzy', { rgb: col, kb: 0.4 }); R.gfx.glow.burst(z.x / U, 0.9, -z.y / U, 0.4, 2.2, 0.16, GK.star, C.white); bits(R, z.x, z.y, 0.5, 3, [[1.6, 0.6, 1.2], [0.5, 1.3, 1.6], [1.6, 1.3, 0.4]], 6); }); })(c); } }); })(i);
  });
  mix('slush', 'SLUSHIE BLASTER', 'Sprays fizzy slush that freezes snacks', ['fizzy', 'frosty'], { cd: 3, n: 12, noun: 'squirt', max: 30 }, function (R, F) {
    var T = 0.95 * F.D, gap = T / F.n;
    zone(R, F, { me: 1, t: T + 0.05, r: 0, nx: 0, c: 0, on: function (it, dt) { it.nx -= dt; while (it.nx <= 0) { it.nx += gap; it.c++; var a = F.a + Math.sin(it.age / T * TAU) * 0.55 + (Math.random() - 0.5) * 0.14, blue = it.c % 2; if (it.c % 4 === 1) voice(it.c % 8 === 1 ? F.pa : F.pb);
      mover(R, F, { x: R.px, y: R.py, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, t: 0.6, r: 19 * F.s, k: 0.62, fl: blue ? 'frosty' : 'fizzy', b: blue, hit: function (m, e) { if (m.b) R.flavorSet(e, 'frosty', 0); }, look: function (m, M, G) { M.draw('snowball', m.x / U, 0.85, -m.y / U, m.age * 9, m.age * 7, 0, (0.55 + m.age * 0.9) * F.s, m.b ? [0.45, 0.85, 1.5] : [1.5, 0.45, 0.8]); G.glow.add(m.x / U, 0.85, -m.y / U, 1.3, GK.dot, m.b ? C.cyan : C.pink, 0.45); } }); } } });
  });
  mix('bar', 'CANDY BAR SLAM', 'A giant candy bar slams down and sticks', ['crunchy', 'sticky'], { cd: 3.1, n: 1, noun: 'candy bar', max: 4 }, function (R, F) {
    for (var i = 0; i < F.n; i++) (function (i) { var o = i ? some(1)[0] || F.t : { x: F.tx, y: F.ty }, a = F.a + Math.PI / 2 + (i ? Math.random() * 1.2 : 0), ca = Math.cos(a), sa = Math.sin(a), half = 120 * F.s, wd = 46 * F.s, x = o.x, y = o.y;
      add(R, { k0: 'fl', F: F, x: x, y: y, t: 0.55 + i * 0.16, T: 0.55 + i * 0.16, age: 0, model: 'candybar', sc: 1, box: [half * 2 / U / 3, F.s * 1.15, F.s * 1.25], yaw: PC3.yawOf(a) + Math.PI / 2, end: function () {
        voice(F.pa); sfx('slam', x, y); R.shake = Math.max(R.shake, 0.28); for (var j = -1; j <= 1; j++) { pop(R, x + ca * half * 0.66 * j, y + sa * half * 0.66 * j, wd * 1.3, C.gold, !j); bits(R, x + ca * half * 0.66 * j, y + sa * half * 0.66 * j, 0.5, 5, [[0.45, 0.25, 0.12], [1.2, 0.8, 0.35]], 7); }
        around(R, x, y, half, function (e) { var dx = e.x - x, dy = e.y - y; if (Math.abs(dy * ca - dx * sa) > wd + e.r) return; smack(R, F, e, 1.9, 'crunchy', -sa * 0.8, ca * 0.8); });
        aft(R, 0.18, function () { voice(F.pb); }); zone(R, F, { x: x, y: y, t: 1.1 * F.D, r: half * 0.8, tick: 0.4, tt: 0.18, k: 0.22, fl: 'sticky', each: function (e) { R.flavorSet(e, 'sticky', 0); }, look: function (it, M) { var g = Math.min(1, it.t * 4); M.draw('candybar', x / U, 0.02, -y / U, PC3.yawOf(a) + Math.PI / 2, 0, 0, [half * 2 / U / 3, F.s * 1.15 * g, F.s * 1.25], null); M.draw('goodisc', x / U, 0.02, -y / U, 0, 0, 0, [half * 0.85 / U * g, 1, half * 0.85 / U * g], [1.2, 0.72, 0.25]); } }); } }); })(i);
  });
  mix('nacho', 'NACHO VOLLEY', 'Hot, crunchy chips fan out and burn', ['crunchy', 'spicy'], { cd: 2.4, n: 6, noun: 'chip', max: 16 }, function (R, F) {
    for (var i = 0; i < F.n; i++) { var a = F.a + (i - (F.n - 1) / 2) * Math.min(0.24, 3.2 / F.n); if (i < 1) voice(F.pa);
      mover(R, F, { x: F.x, y: F.y, vx: Math.cos(a) * 480, vy: Math.sin(a) * 480, a: a, i: i, t: 0.72, r: 21 * F.s, k: 0.8, fl: 'crunchy', hit: function (it, e) { if (!e.dead) R.flavorSet(e, 'spicy', F.d * 0.8); bits(R, it.x, it.y, 0.7, 1, [[1.3, 0.9, 0.3]]); }, end: function (it) { if (it.i % 2 === 0) voice(F.pb); blow(R, F, it.x, it.y, 46 * F.s, 0.5, 'spicy', { rgb: C.ketchup, kb: 0.5 }); bits(R, it.x, it.y, 0.4, 4, [[0.9, 0.2, 0.12], [0.4, 0.8, 0.25], [1.3, 0.9, 0.3]]); },
        look: function (it, M, G, t) { M.draw('nacho', it.x / U, 0.85, -it.y / U, Math.atan2(-PC3.camFwd.x, -PC3.camFwd.z), -0.6, t * 12 + it.i, 1.2 * F.s, null); G.glow.add((it.x - it.vx * 0.03) / U, 0.8, -(it.y - it.vy * 0.03) / U, 1.0, GK.dot, [1, 0.4, 0.1], 0.6); G.addShadow(it.x, it.y, 0.4); } }); }
  });

  // ---- 3. TWO OF THE SAME FLAVOR: a giant of it ----------------------------------------------------------------
  function flv(f, name, line, o, cast) { def('f_' + f, 'flavor', name, line, f, o, cast); }
  flv('spicy', 'HOT SAUCE TORNADO', 'A fire tornado chases snacks', { cd: 4, n: 1, noun: 'tornado', nouns: 'tornadoes', max: 5 }, function (R, F) {
    for (var i = 0; i < F.n; i++) { var a = F.a + i * TAU / F.n; zone(R, F, { x: F.x + Math.cos(a) * 40, y: F.y + Math.sin(a) * 40, i: i, t: 2.6 * F.D, r: 66 * F.s, tick: 0.25, k: 0.5, fl: 'spicy', pull: 60, hum: 0, on: function (it, dt) { var e = R.nearestTo(it.x, it.y, 420), sp = 185; it.hum -= dt; if (it.hum <= 0) { it.hum = 0.6; if (!it.i) voice(Math.random() < 0.5 ? F.pa : F.pb); } if (!it.tg || it.tg.dead) it.tg = F_LIST.length ? some(1)[0] || e : e; if (it.tg) { var q = Math.atan2(it.tg.y - it.y, it.tg.x - it.x); if (Math.abs(it.tg.x - it.x) + Math.abs(it.tg.y - it.y) < 20) it.tg = e; it.x += Math.cos(q) * sp * dt; it.y += Math.sin(q) * sp * dt; } },
      look: function (it, M, G, t) { var g = Math.min(1, it.age * 4) * Math.min(1, it.t * 4); for (var j = 0; j < 16; j++) { var h = j / 16, r = (0.25 + h * 1.35) * F.s * g, b = t * 11 + j * 1.9; M.draw('flame', it.x / U + Math.cos(b) * r, h * 3.6, -it.y / U + Math.sin(b) * r, b, 0.5, 0, [0.9 * g, 1.1 * g, 0.9 * g], j % 3 ? [1.2, 0.5, 0.3] : null); } G.glow.add(it.x / U, 1.5, -it.y / U, 4 * g, GK.dot, [1, 0.35, 0.1], 0.6); G.addShadow(it.x, it.y, 1.1 * F.s); } }); }
  });
  flv('sticky', 'BIG BUBBLE', 'A gum bubble grabs snacks, then pops', { cd: 3.3, n: 1, noun: 'bubble', max: 5 }, function (R, F) {
    [{ x: F.tx, y: F.ty }].concat(some(F.n - 1)).forEach(function (q, i) { var x = q.x, y = q.y, r = 128 * F.s * (i ? 0.7 : 1); voice(F.pa);
      zone(R, F, { x: x, y: y, t: 1.0 + i * 0.12, r: r, tick: 0.3, k: 0.16, fl: 'sticky', pull: 190, end: function () { voice(F.pb); sfx('pop', x, y, 0.6); blow(R, F, x, y, r, 2.1, 'sticky', { rgb: C.pink, kb: 1.8 }); bits(R, x, y, 1, 18, [[1.5, 0.6, 1.1], [1.6, 1.2, 1.5]], 9); }, look: function (it, M, G, t) { var s = r / U * 1.35 * Math.pow(it.age / it.T, 0.6) * (1 + Math.sin(t * 18) * 0.025); G.glow.add(x / U, s * 0.42, -y / U, s * 1.5, GK.dot, [1, 0.35, 0.7], 0.75); G.glow.add(x / U, s * 0.42, -y / U, s * 1.12, GK.ring, [1, 0.6, 0.85], 1); G.glow.add(x / U, s * 0.42, -y / U, s * 1.02, GK.ring, C.white, 0.5);
        M.draw('bubble', x / U + PC3.camRight.x * -s * 0.2 - PC3.camFwd.x * s * 0.4, s * 0.68, -y / U + PC3.camRight.z * -s * 0.2 - PC3.camFwd.z * s * 0.4, 0, 0, 0, [s * 0.16, s * 0.1, s * 0.1], [2, 2, 2]); G.addShadow(x, y, s * 0.45); } }); });
  });
  flv('frosty', 'BLIZZARD', 'A snowstorm whirls around you', { cd: 4, n: 5, noun: 'icicle', max: 14 }, function (R, F) {
    var r = 190 * F.s; zone(R, F, { me: 1, t: 2.3 * F.D, r: r, tick: 0.3, k: 0.4, fl: 'frosty', nx: 0.2, on: function (it, dt) { it.nx -= dt; if (it.nx <= 0) { it.nx = 1.6 / F.n; crowd(R, r); var e = some(1)[0]; if (e) drop(R, F, e.x, e.y, 0.25, 'icebolt', 3.4, function (d) { voice(Math.random() < 0.5 ? F.pa : F.pb); blow(R, F, d.x, d.y, 44, 0.8, 'frosty', { rgb: C.cyan }); }); } },
      look: function (it, M, G, t) { var g = Math.min(1, it.age * 3) * Math.min(1, it.t * 3); for (var j = 0; j < 44; j++) { var q = r * Math.sqrt((j * 0.618) % 1), a = j * 2.4 + t * (2.6 - q / r); M.draw('spark', (R.px + Math.cos(a) * q) / U, 0.3 + ((j * 0.37 + t * 0.5) % 1) * 2.4, -(R.py + Math.sin(a) * q) / U, t * 4 + j, t * 3, 0, (1.3 + (j % 3) * 0.5) * g, [1.7, 1.8, 2]); } for (j = 0; j < 3; j++) G.glow.add(R.px / U, 0.3 + j * 0.4, -R.py / U, r * 2 / U * (0.7 + j * 0.15), GK.ring, C.cyan, 0.12 * g); } });
  });
  flv('fizzy', 'SODA FOUNTAIN', 'Fizzy sparks shower all around you', { cd: 3.4, n: 14, noun: 'spark', max: 34 }, function (R, F) {
    var T = 1.7 * F.D, gap = T / F.n;
    zone(R, F, { me: 1, t: T + 0.1, r: 0, nx: 0, c: 0, on: function (it, dt) { it.nx -= dt; while (it.nx <= 0) { it.nx += gap; it.c++; crowd(R, 250 * F.s); var e = some(1)[0]; if (!e) continue; if (it.c % 3 === 0) voice(it.c % 2 ? F.pa : F.pb); bolt(R, R.px, R.py, R.alt + 3.2, e, C.gold); blow(R, F, e.x, e.y, 42 * F.s, 0.75, 'fizzy', { rgb: C.gold, kb: 0.4 }); } },
      look: function (it, M, G, t) { var g = Math.min(1, it.age * 6) * Math.min(1, it.t * 6); for (var j = 0; j < 22; j++) { var u = (t * 1.5 + j * 0.29) % 1, a = j * 2.4, q = u * 2.4; M.draw('spark', R.px / U + Math.cos(a) * q, R.alt + 1.2 + Math.sin(u * Math.PI) * 2.6 - u * 0.8, -R.py / U + Math.sin(a) * q, a, u * 9, 0, 1.7 * g, j % 2 ? [1.7, 1.4, 0.4] : [1.6, 1.6, 1.7]); } G.glow.add(R.px / U, R.alt + 3.2, -R.py / U, 2, GK.star, C.gold, 0.8 * g); } });
  });
  flv('crunchy', 'COOKIE CRUSHER', 'Giant cookies roll over everyone', { cd: 2.7, n: 2, noun: 'cookie', max: 7 }, function (R, F) {
    for (var i = 0; i < F.n; i++) { var a = F.a + (F.n > 3 ? i * TAU / F.n : (i - (F.n - 1) / 2) * 0.6); if (i < 2) voice(i ? F.pb : F.pa);
      mover(R, F, { x: F.x, y: F.y, vx: Math.cos(a) * 390, vy: Math.sin(a) * 390, a: a, t: 1.05, r: 42 * F.s, k: 1.25, fl: 'crunchy', hit: function (it, e) { bits(R, e.x, e.y, 0.5, 2, [[0.85, 0.6, 0.3], [0.35, 0.2, 0.1]]); }, look: function (it, M, G) { var s = 1.7 * F.s; M.draw('cookie', it.x / U, s * 0.62, -it.y / U, PC3.yawOf(it.a), it.age * 8, 0, s, null); G.addShadow(it.x, it.y, 0.7 * F.s); } }); }
  });

  // ================= WHAT TWO WEAPONS MAKE ================================================================
  PC3.fusionOf = function (a, b) {
    var i, D, fa = OF[a], fb = OF[b]; if (a === b || FS[a] || FS[b]) return null;
    for (i = 0; i < IDS.length; i++) { D = FS[IDS[i]]; if (D.kind === 'recipe' && ((D.mix[0] === a && D.mix[1] === b) || (D.mix[0] === b && D.mix[1] === a))) return D; }
    if (fa === fb) return FS['fu_f_' + fa];
    for (i = 0; i < IDS.length; i++) { D = FS[IDS[i]]; if (D.kind === 'combo' && ((D.fls[0] === fa && D.fls[1] === fb) || (D.fls[0] === fb && D.fls[1] === fa))) return D; }
    return null;
  };
  var RANK = { recipe: 0, combo: 1, flavor: 2 };
  PC3.FUSION_KIND = { recipe: ['RECIPE', '#ffc93c'], combo: ['MIX', '#5ad0ff'], flavor: ['GIANT', '#8ad85a'] };
  function done(w) { return !w.fused && (w.evolved || w.level >= X.AT); }
  Run.fusePairs = function () {
    var L = this.weapons, out = [];
    for (var i = 0; i < L.length; i++) for (var j = i + 1; j < L.length; j++) if (done(L[i]) && done(L[j])) out.push({ a: L[i], b: L[j], D: PC3.fusionOf(L[i].key, L[j].key) });
    return out.sort(function (p, q) { return RANK[p.D.kind] - RANK[q.D.kind]; });
  };
  // the two become one: the slot of the first, everything rolled on both, a star for each evolved parent
  Run.fuseStars = function (a, b) { var n = 1; [a, b].forEach(function (w) { if (w.evolved) n += X.EVO_STARS + Math.floor(((w.star || 1) - 1) * X.STAR_KEEP); }); return Math.min(P3.STAR_MAX, n); };
  Run.fuse = function (p) {
    var a = p.a, b = p.b, D = p.D, i = Math.min(this.weapons.indexOf(a), this.weapons.indexOf(b));
    if (i < 0 || !done(a) || !done(b)) return null;
    this.weapons = this.weapons.filter(function (w) { return w !== a && w !== b; });
    [a, b].forEach(function (w) { this.clearWeapon(w); }, this);      // v1.0.2 with its target marks
    var w = this.addWeapon(D.key); this.weapons.splice(this.weapons.indexOf(w), 1); this.weapons.splice(i, 0, w);
    w.fused = true; w.evolved = true; w.parents = [a.key, b.key]; w.star = this.fuseStars(a, b); w.title = w.name = D.name;
    var m = w.mods, ma = a.mods, mb = b.mods;
    if (ma && mb) {
      m.dmg = ma.dmg + mb.dmg; m.cd = Math.max(X.CD_MIN, ma.cd * mb.cd); m.area = ma.area + mb.area; m.dur = ma.dur + mb.dur; m.crit = ma.crit + mb.crit;
      m.count = Math.round((Math.min(4, ma.count) + Math.min(4, mb.count)) * X.COUNT_KEEP * Math.max(0.3, D.o.n / 4));      // one big thing gets about one more, a shower gets many
      // what a fusion has no use for (goes through, bounces, flies faster, freezes longer) becomes damage: no roll is ever lost
      ['pierce', 'bounce'].forEach(function (q) { m.dmg += (ma[q] + mb[q]) * 0.08; }); ['speed', 'status'].forEach(function (q) { m.dmg += (ma[q] + mb[q]) * 0.4; }); if (!A[D.key].f.dur) m.dmg += (ma.dur + mb.dur) * 0.4;
      m.rar = 1; if (a.evolved) m.rar *= X.EVO_PARENT; if (b.evolved) m.rar *= X.EVO_PARENT;
    }
    this.refit(w); w.cdT = 0.4;
    this.fusions = (this.fusions || 0) + 1; this.hud._lastGear = null; this.hud.weapons(this, true);
    p.isNew = this.fusionFound(D.id);
    return w;
  };
  Run.fusionFound = function (id) { var d; try { d = PC3.Rec.get(); } catch (e) { return false; } d.fusions = d.fusions || {}; if (d.fusions[id]) return false; d.fusions[id] = 1; try { PC3.Rec.save(); } catch (e2) {} this.addGold(X.NEW_GOLD); return true; };
  PC3.fusionsFound = function () { var d = {}, n = 0; try { d = PC3.Rec.get().fusions || {}; } catch (e) {} IDS.forEach(function (k) { if (d[FS[k].id]) n++; }); return n; };

  // ---- the words on the level-up cards -----------------------------------------------------------------------------
  function nm(w) { return w.title || W[w.key].title; }
  Run.fuseLine = function (c) {
    var key = c.key, lv = c.kind === 'w' ? c.w.level : 0, ready = null, plan = null;
    if (c.kind === 'p' || (c.w && (c.w.fused || c.w.evolved))) return '';
    this.weapons.forEach(function (o) { if (o.key === key || o.fused) return; var D = PC3.fusionOf(key, o.key); if (!D) return;
      if (c.kind === 'w' && lv + 1 === X.AT && done(o) && (!ready || RANK[D.kind] < RANK[ready.D.kind])) ready = { D: D, o: o };
      if (D.kind === 'recipe' && !plan) plan = { D: D, o: o }; });
    return ready ? 'Ready to FUSE: ' + ready.D.name + '!' : plan ? 'Fuses with ' + nm(plan.o) + ': ' + plan.D.name : '';
  };
  var pool0 = Run.handPool;
  Run.handPool = function () { var P = pool0.call(this), self = this; P.forEach(function (c) { var l = self.fuseLine(c); if (l) { c.note2 = l; c.wt = (c.wt || 1) * X.HAND_K; } }); return P; };
  var cl0 = Run.comboLine;
  Run.comboLine = function (key) { if (FS[key]) return ''; return cl0.call(this, key); };
  // the pause screen: what is ready, or the pair closest to it
  Run.fuseNeeds = function () {
    var P = this.fusePairs(), L = this.weapons.filter(function (w) { return !w.fused; }), best = null;
    if (P.length) return P.slice(0, 2).map(function (p) { return nm(p.a) + ' + ' + nm(p.b) + ' = <b>' + p.D.name + '</b>'; });
    for (var i = 0; i < L.length; i++) for (var j = i + 1; j < L.length; j++) { var D = PC3.fusionOf(L[i].key, L[j].key), need = 0; [L[i], L[j]].forEach(function (w) { if (!done(w)) need += X.AT - w.level; }); need += RANK[D.kind] * 1.5; if (!best || need < best.n) best = { n: need, a: L[i], b: L[j], D: D }; }
    return best ? [nm(best.a) + (done(best.a) ? '' : ' (LV ' + best.a.level + ')') + ' + ' + nm(best.b) + (done(best.b) ? '' : ' (LV ' + best.b.level + ')') + ' at level ' + X.AT + ' = <b>' + best.D.name + '</b>'] : [];
  };

  // ================= THE BLENDER: the machine out in the world ==================================================
  Run.blenderSpot = function (r0, r1, ahead) {
    var f = PC3.camFwd, base = Math.atan2(-f.z, f.x), gu = PC3.groundU || function () { return 0; };
    for (var i = 0; i < 60; i++) {
      var a = base + (ahead ? (Math.random() - 0.5) * (0.5 + i * 0.06) : (Math.random() - 0.5) * 2.4 + (i > 30 ? Math.random() * TAU : 0)), r = r0 + Math.random() * (r1 - r0), x = this.px + Math.cos(a) * r, y = this.py + Math.sin(a) * r;
      if (!this.validSpot(x, y, 44) || !this.lineClear(this.px, this.py, x, y)) continue;
      var g = gu(x / U, -y / U), ok = Math.abs(gu(x / U + 1.2, -y / U) - g) + Math.abs(gu(x / U - 1.2, -y / U) - g) + Math.abs(gu(x / U, -y / U + 1.2) - g) + Math.abs(gu(x / U, -y / U - 1.2) - g) < 0.7;
      if (!ok && i < 40) continue;
      if (this.shrines.some(function (s) { return Math.abs(s.x - x) + Math.abs(s.y - y) < 130; })) continue;
      return { x: x, y: y };
    }
    return null;
  };
  Run.blenderTick = function (dt) {
    if (this.finalFight || this.arena) { this.blender = null; return; }
    var zk = this.stageId + '/' + (this.stageI || 0) + '/' + (this._zoneRun || 0), B = this.blender;
    if (!B || B.zk !== zk) { var q = this.blenderSpot(X.NEAR[0], X.NEAR[1]); if (!q) return; B = this.blender = { x: q.x, y: q.y, zk: zk, t: 0, used: !!this._blUsed, chk: 0, fly: 0, wait: 0 }; }
    B.t += dt; B.chk -= dt; if (B.wait > 0) B.wait -= dt;
    var dx = this.px - B.x, dy = this.py - B.y, d = Math.sqrt(dx * dx + dy * dy);
    if (B.fly > 0) { B.fly -= dt; if (B.fly <= 0) { B.fly = 0; pop(this, B.x, B.y, 90, C.gold, true); bits(this, B.x, B.y, 0.3, 10, [[0.8, 0.7, 0.6]], 6); this.shake = Math.max(this.shake, 0.25); sfx('land', B.x, B.y, 0.7); } return; }
    if (B.chk <= 0) { B.chk = 0.5; B.ready = !B.used && this.fusePairs().length > 0;
      if (B.ready && !B.said) { B.said = true; if (d < X.COMES) this.hud.toast('THE BLENDER IS READY! FUSE 2 WEAPONS', '#ff8fe0'); sfx('notify', this.px, this.py); }
      if (B.ready && d > X.COMES && B.wait <= 0) { var q2 = this.blenderSpot(150, 230, true); if (q2) { B.x = q2.x; B.y = q2.y; B.fly = 0.7; B.wait = X.AGAIN; B.out = true; this.hud.toast('THE BLENDER IS HERE! FUSE 2 WEAPONS', '#ff8fe0'); sfx('whistle', B.x, B.y); } return; } }
    if (d > 92) B.out = true;
    if (d < 50 && B.out !== false && this.state === 'play' && !this.ultA) {
      B.out = false;
      if (B.used) this.hud.toast('THE BLENDER NEEDS A REST. TRY THE NEXT ZONE', '#a2abc0');
      else if (this.fusePairs().length) this.openBlender();
      else this.hud.toast('THE BLENDER FUSES 2 WEAPONS AT LEVEL ' + X.AT, '#ff8fe0');
    }
  };
  Run.openBlender = function () {
    var self = this, P = this.fusePairs(); if (!P.length || this.state !== 'play') return false;
    this.state = 'cards';
    this.hud.fuseWindow(P, this, function (p) {
      var icons = [W[p.a.key].icon, W[p.b.key].icon], w = self.fuse(p); if (self.blender) self.blender.used = true;
      self.hud.blendShow(p, icons, w, function () { self.state = 'play'; self.fuseMoment(p.D); if (self.pending > 0) self.openLevelUp(); });
    }, function () { self.hud.closeCards(); self.state = 'play'; if (self.pending > 0) self.openLevelUp(); });
    return true;
  };
  Run.fuseMoment = function (D) {
    var ban = this.hud.banner; this.hud.banner = function () {}; try { this.evolveMoment({ name: D.name }); } finally { delete this.hud.banner; if (this.hud.banner !== ban) this.hud.banner = ban; }
    this.hud.banner('FUSED!', D.name + '. A WEAPON SLOT IS FREE!', 'gold');
  };
  Run.drawFusions = function (t) {
    var M = this.models, G = this.gfx, L = this.fz || [], i;
    for (i = 0; i < L.length; i++) { var it = L[i];
      if (it.k0 === 'fl') { var f = Math.max(0, it.t / it.T); G.addShadow(it.x, it.y, it.sc * (0.9 - f * 0.5)); G.glow.add(it.x / U, 0.12, -it.y / U, it.sc * 1.7, GK.ring, C.white, 0.35); M.draw(it.model, it.x / U + f * 1.5, f * 11 + (it.model === 'jellomine' || it.model === 'sundae' || it.box ? 0 : it.sc * 0.4), -it.y / U, it.yaw === undefined ? t * 2 : it.yaw, it.model === 'icebolt' ? 1.57 : 0, 0, it.box || it.sc, null); }
      else if (it.k0 === 'lob') { var q = 1 - Math.max(0, it.t) / it.T, X0 = (it.x0 + (it.x - it.x0) * q) / U, Y0 = (it.model ? 0.9 : 1.7) * (1 - q) + Math.sin(q * Math.PI) * 2.6, Z0 = -(it.y0 + (it.y - it.y0) * q) / U; M.draw(it.model || 'goo', X0, Y0, Z0, t * 9, t * 7, 0, it.model ? 1.3 : 1, null); G.glow.add(X0, Y0, Z0, 1.2, GK.dot, it.model ? C.pink : [1, 0.6, 0.15], 0.7); }
      else if (it.look) it.look(it, M, G, t);
    }
    var B = this.blender; if (!B) return;
    var h = B.fly > 0 ? B.fly / 0.7 * 14 : 0, sq = B.ready ? 1 + Math.sin(t * 22) * 0.03 : 1, X1 = B.x / U, Z1 = -B.y / U;
    M.draw('blender', X1, h, Z1, Math.atan2(this.px / U - X1, -this.py / U - Z1), 0, 0, [1.5 * sq, 1.5 / sq, 1.5 * sq], B.used ? [0.5, 0.5, 0.56] : null); G.addShadow(B.x, B.y, 0.9);
    if (B.used) return;
    for (i = 0; i < 6; i++) { var a = t * (B.ready ? 6 : 1.6) + i * 1.05; G.glow.add(X1 + Math.cos(a) * 0.34, h + 1.55 + (i % 3) * 0.26, Z1 + Math.sin(a) * 0.34, 0.62, GK.dot, [C.pink, C.gold, C.cyan][i % 3], 0.9); }
    if (B.ready) { G.glow.add(X1, h + 6, Z1, 1.3, GK.pillar, C.pink, 0.55, 13); for (i = 0; i < 5; i++) { var u = (t * 0.7 + i / 5) % 1; G.glow.add(X1 + Math.cos(i * 1.3 + t) * 0.9, u * 3.2, Z1 + Math.sin(i * 1.3 + t) * 0.9, 0.7 * (1 - u) + 0.2, GK.star, i % 2 ? C.pink : C.gold, 1); } }
  };
  (function () { var cf = Run.clearField; if (cf) Run.clearField = function () { this.fz = []; return cf.apply(this, arguments); }; })();      // v1.0.8 the King's warp too (the v1.0.2 rule: nothing a weapon left behind follows you)
  ['nextStage', 'end', 'startIntro'].forEach(function (k) { var f = Run[k]; if (f) Run[k] = function () { this.fz = []; if (k !== 'end') this.blender = null; if (k === 'nextStage') { this._zoneRun = (this._zoneRun || 0) + 1; this._blUsed = false; } return f.apply(this, arguments); }; });
})();
