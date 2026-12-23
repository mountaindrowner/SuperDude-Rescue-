// hero3d.js - GROWING YOUR HEROES (v0.99.94, phase 7 part 2). PokéBonk grows a character twice, for two reasons
// (docs/pb_compare/02_player.md PLY-9, PLY-16; 07_meta.md META-4), and so do we, out of our own world:
//   HERO LEVELS    between runs: every hero levels up the more you play THEM, with small perks for good. Even a
//                  lost run moves the bar.                                    vs PB friendship, 30 levels, 8 perks
//   SUIT UPGRADES  inside a run: at level 10 and 20 the hero's own suit upgrades in a big show: hits harder, more
//                  health, a heal, a new look till the run ends.              vs PB evolving mid-run
// The suits are the hero's OWN approved sheet with its cloth dyed (a mask by colour, then a 4-colour ramp by
// brightness): no new art files, every animation has them. Numbers: tuning.js HEROLV3D, SUIT3D.
// Levels are kept in PC3.Rec ('pc3d.rec') as .hx = { hero: xp }.
window.PC3 = window.PC3 || {};
(function () {
  var S = PC.SNACK, L = S.HEROLV3D, X = S.SUIT3D, U = 32, Run = PC3.Run.prototype, G = PC3.HeroLv = {};

  // ================= HERO LEVELS =================
  function hx() { var r = PC3.Rec.get(); if (!r.hx || typeof r.hx !== 'object' || Array.isArray(r.hx)) r.hx = {}; return r.hx; }
  G.need = function (lv) { return Math.round((L.BASE + L.GROW * Math.pow(lv, 1.5)) / 5) * 5; };      // XP from lv to lv + 1
  G.at = function (xp) {
    var lv = 1, n = Math.max(0, +xp || 0);
    while (lv < L.MAX && n >= G.need(lv)) { n -= G.need(lv); lv++; }
    return { lv: lv, n: Math.floor(n), need: lv < L.MAX ? G.need(lv) : 0, max: lv >= L.MAX };
  };
  G.of = function (id) { return G.at(hx()[id]); };
  // what a run is worth to its hero: time, snacks, bosses, a win
  G.runXp = function (sec, kills, bosses, won, tier) { return Math.round(L.PER_MIN * sec / 60 + L.PER_ROOT * Math.sqrt(Math.max(0, kills)) + L.PER_BOSS * Math.min(L.BOSS_CAP, bosses) + (won ? L.WIN * (1 + (tier || 1)) : 0)); };
  // the perks, the same small ones for everybody. Each: [level, words, what it does to a fresh run]
  var P = G.PERKS = [
    [2, '+10 health', function (R, st) { st.metaHp += 10; st.bonusHp += 10; }],
    [3, 'Run 3% faster', function (R, st) { st.heroSpd *= 1.03; st.spdMult *= 1.03; }],
    [4, '1 more REROLL each run', function (R) { R.tools.reroll++; }],
    [5, 'Get hurt 4% less', function (R, st) { st.heroGuard = 0.04; }],
    [6, 'Grab from 10% farther', function (R, st) { st.metaPickup *= 1.1; st.pickupMult *= 1.1; }],
    [7, '1 more SKIP each run', function (R) { R.tools.skip++; }],
    [8, 'Big move charges 5% faster', function (R, st) { st.heroUlt = 0.05; }],
    [10, '1 more BANISH each run', function (R) { R.tools.banish++; }],
    [12, 'Level up 5% faster', function (R, st) { st.metaGrowth *= 1.05; st.growthMult *= 1.05; }],
    [15, 'Hits 5% harder', function (R, st) { st.heroDmg *= 1.05; st.dmgMult *= 1.05; }],
    [20, '+20 health', function (R, st) { st.metaHp += 20; st.bonusHp += 20; }],
  ];
  G.next = function (lv) { for (var i = 0; i < P.length; i++) if (P[i][0] > lv) return P[i]; return null; };
  // a badge that grows up with the hero
  G.badge = function (lv) { return lv >= 20 ? '#ff7fd0' : lv >= 15 ? '#7df0ff' : lv >= 10 ? '#ffc93c' : lv >= 5 ? '#cfd8ea' : '#d98a4e'; };

  // a run starts with its hero's perks. setHero may be called more than once: never twice on the same numbers
  Run.heroPerks = function () {
    var id = this.heroId || 'danny', st = this.stats, lv = this.heroLv = G.of(id).lv, self = this;
    if (st._perks) { this._setupStats(); st = this.stats; }
    st._perks = id;
    P.forEach(function (p) { if (lv >= p[0]) p[2](self, st); });
    this.maxHp = PC.PLAYER.HP + st.bonusHp; this.hp = this.maxHp;
  };
  (function () {
    var set0 = Run.setHero, soft0 = Run.soften, ult0 = Run.ultAdd, end0 = Run.finishEnd, rep0 = Run.goalReport, kill0 = Run.kill, intro0 = Run.startIntro;
    Run.setHero = function (id) { this.suitOff(); set0.call(this, id); if (!this.noHeroLv) this.heroPerks(); this.suitPrep(); };
    if (soft0) Run.soften = function (d) { var g = this.stats.heroGuard; return soft0.call(this, g ? Math.max(1, d * (1 - g)) : d); };
    if (ult0) Run.ultAdd = function (v) { return ult0.call(this, v * (1 + (this.stats.heroUlt || 0))); };
    Run.kill = function (e) { if (e.boss || e.mini) this.bossN = (this.bossN || 0) + 1; return kill0.apply(this, arguments); };
    Run.startIntro = function (next) { if (!next) this.bossN = 0; return intro0.apply(this, arguments); };
    // the run is over: the hero gets its XP before the results are drawn
    Run.finishEnd = function (won) {
      if (this.state !== 'over' && !this.noHeroLv) try {
        var id = this.heroId || 'danny', h = hx(), was = G.at(h[id]), gain = G.runXp((this.runT || 0) + this.t, this.kills, this.bossN || 0, won && this.finalFight, PC3.tier || 1);
        h[id] = Math.max(0, +h[id] || 0) + gain; var now = G.at(h[id]);
        this.heroRep = { id: id, gain: gain, was: was, now: now, got: P.filter(function (p) { return p[0] > was.lv && p[0] <= now.lv; }).map(function (p) { return p[1]; }) };
        PC3.Rec.save();
      } catch (e) { if (window.console) console.warn('hero xp', e); }
      return end0.apply(this, arguments);
    };
    if (rep0) Run.goalReport = function () { var r = rep0.apply(this, arguments); if (r && this.heroRep) r.hero = this.heroRep; return r; };
  })();
  function name(id) { var H = PC.heroById && PC.heroById(id); return H ? H.name : String(id).toUpperCase(); }
  G.name = name;
  // the results' line: the bar, the level-up, what is new
  G.report = function (r) {
    var up = r.now.lv > r.was.lv;
    return '<div class="hl-rep"><i class="hl-b" style="--hb:' + G.badge(r.now.lv) + '">' + r.now.lv + '</i><div class="t"><div class="n">' + name(r.id) + (up ? ' <em>LEVEL UP!</em>' : ' LEVEL ' + r.now.lv) + '</div>' +
      G.barOf(r.now) + (r.got.length ? '<div class="g">NEW: ' + r.got.join(', ') + '</div>' : '') + '</div><b>+' + r.gain + '</b></div>';
  };
  G.barOf = function (a) { return a.max ? '<div class="g-bar"><i style="width:100%"></i><b>TOP LEVEL!</b></div>' : PC3.Goals.bar(a.n, a.need); };

  // ================= SUITS =================
  // parts of a sheet by colour (h degrees, s and v 0..1); l = the brightness that maps to the ramp's two ends; n = the
  // smallest patch that counts (so eyes, lenses and a hair fade keep their colours)
  var PART = {
    coat:  { s: [0, 0.33], v: [0.4, 1], l: [0.42, 1.02], n: 24 },
    jeans: { h: [200, 238], s: [0.5, 1], v: [0.2, 1], l: [0.08, 0.6], n: 14 },
    olive: { h: [26, 54], s: [0.42, 0.95], v: [0.2, 0.78], l: [0.12, 0.66], n: 14 },
    denim: { h: [178, 222], s: [0.13, 0.7], v: [0.2, 1], l: [0.14, 0.76], n: 24 },
    plum:  { h: [325, 360], s: [0.12, 0.36], v: [0.3, 0.72], l: [0.2, 0.68], n: 40 },
  };
  var NIGHT = '#0b0f26 #1b2450 #33427f #6076b8', GOLD = '#5a3204 #c07a0c #ffc02e #fff0a0';
  var SUITS = PC3.SUITS = {
    danny:  [{ name: 'TURBO COAT', rgb: [0.25, 0.8, 1], dye: { coat: '#0d3350 #1a74a8 #35b6ea #b4f0ff', jeans: NIGHT } },
             { name: 'SUPER DUDE SUIT', rgb: [1, 0.35, 0.25], dye: { coat: '#4a0a16 #a81c2a #e83a36 #ff9a7a', jeans: GOLD } }],
    mark:   [{ name: 'VOLT COAT', rgb: [1, 0.85, 0.25], dye: { coat: '#6a3e04 #cc8a0a #ffcc2e #fff2a0', jeans: NIGHT } },
             { name: 'THUNDER SUIT', rgb: [0.5, 0.6, 1], dye: { coat: '#080a1e #1a2054 #3444a8 #8fa2ff', jeans: GOLD } }],
    kevin:  [{ name: 'RESCUE ARMOR', rgb: [0.4, 0.7, 1], dye: { olive: '#101c38 #264680 #4a84d4 #b0d8ff' } },
             { name: 'CAPTAIN ARMOR', rgb: [1, 0.5, 0.2], dye: { olive: '#4a1208 #b0341a #f06a30 #ffc890' } }],
    carlos: [{ name: 'STAR JACKET', rgb: [0.75, 0.5, 1], dye: { denim: '#260e4a #6430ae #a468ee #e8ccff' } },
             { name: 'GALAXY SUIT', rgb: [1, 0.8, 0.3], dye: { denim: GOLD, plum: '#1c0c40 #46288e #7450d0 #baa0ff' } }],
  };
  function ramp(s) { return s.split(' ').map(function (c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }); }
  // one job per hero and visit: cut the sheet into cells, dye them a few milliseconds a frame, then hand over the textures
  var JOB = {};
  function Job(id) {
    var self = this, A = PC.ART3D[id], D = SUITS[id]; this.id = id; this.A = A; this.i = 0; this.done = false; this.fail = !A || !D; this.tex = []; this.face = [];
    if (this.fail) return;
    this.parts = []; D.forEach(function (d) { for (var k in d.dye) if (self.parts.indexOf(k) < 0) self.parts.push(k); });
    this.lut = D.map(function (d) { return self.parts.map(function (k) { return d.dye[k] ? lut(ramp(d.dye[k])) : null; }); });
    var im = this.im = new Image(); im.onerror = function () { self.fail = true; }; im.src = A.file + '?v=' + (window.PC_BUILD || 'dev');
  }
  function lut(C) { var o = new Uint8Array(256 * 3); for (var i = 0; i < 256; i++) { var t = i / 255 * 2.999, k = t | 0, f = t - k; for (var c = 0; c < 3; c++) o[i * 3 + c] = C[k][c] + (C[k + 1][c] - C[k][c]) * f; } return o; }
  Job.prototype.start = function () {
    var A = this.A, im = this.im, c = document.createElement('canvas'), self = this; c.width = im.width; c.height = im.height; this.W = im.width; this.H = im.height; this.cols = Math.floor(im.width / A.cw); this.rows = Math.floor(im.height / A.ch);
    this.g = c.getContext('2d', { willReadFrequently: true }); this.g.drawImage(im, 0, 0);
    this.out = SUITS[this.id].map(function () { var q = document.createElement('canvas'); q.width = self.W; q.height = self.H; return q.getContext('2d'); });
    var n = A.cw * A.ch; this.cls = new Uint8Array(n); this.lum = new Uint8Array(n); this.stk = new Int32Array(n); this.cmp = new Int32Array(n);
  };
  Job.prototype.cell = function (k) {
    var A = this.A, w = A.cw, h = A.ch, x0 = (k % this.cols) * w, y0 = ((k / this.cols) | 0) * h, D = this.g.getImageData(x0, y0, w, h), d = D.data, n = w * h, cls = this.cls, lum = this.lum, i, j, p, P2 = this.parts, stk = this.stk, cmp = this.cmp, any = false;
    for (i = 0; i < n; i++) {
      cls[i] = 0; j = i * 4; if (d[j + 3] < 128) continue; any = true;
      var r = d[j], g = d[j + 1], b = d[j + 2], mx = r > g ? (r > b ? r : b) : (g > b ? g : b), mn = r < g ? (r < b ? r : b) : (g < b ? g : b), df = mx - mn, s = mx ? df / mx : 0, v = mx / 255, hu = -1;
      for (p = 0; p < P2.length; p++) {
        var Q = PART[P2[p]]; if (s < Q.s[0] || s > Q.s[1] || v < Q.v[0] || v > Q.v[1]) continue;
        if (Q.h) { if (hu < 0) hu = !df ? 0 : mx === r ? ((g - b) / df * 60 + 360) % 360 : mx === g ? (b - r) / df * 60 + 120 : (r - g) / df * 60 + 240; if (hu < Q.h[0] || hu > Q.h[1]) continue; }
        cls[i] = p + 1; lum[i] = Math.max(0, Math.min(255, ((0.3 * r + 0.59 * g + 0.11 * b) / 255 - Q.l[0]) / (Q.l[1] - Q.l[0]) * 255)); break;
      }
    }
    if (!any) return;
    // small islands of a colour are not cloth (bit 7 = kept)
    for (i = 0; i < n; i++) {
      var c = cls[i]; if (!c || c > 63) continue; var sp = 0, m = 0; stk[sp++] = i; cls[i] = c | 64;
      while (sp) { var q = stk[--sp], x = q % w; cmp[m++] = q; if (x > 0 && cls[q - 1] === c) { cls[q - 1] |= 64; stk[sp++] = q - 1; } if (x < w - 1 && cls[q + 1] === c) { cls[q + 1] |= 64; stk[sp++] = q + 1; } if (q >= w && cls[q - w] === c) { cls[q - w] |= 64; stk[sp++] = q - w; } if (q < n - w && cls[q + w] === c) { cls[q + w] |= 64; stk[sp++] = q + w; } }
      if (m >= PART[P2[c - 1]].n) for (j = 0; j < m; j++) cls[cmp[j]] = c | 128;
    }
    var src = this.lut.length > 1 ? new Uint8ClampedArray(d) : null;
    for (var t = 0; t < this.lut.length; t++) {
      if (t) d.set(src);
      for (i = 0; i < n; i++) if (cls[i] & 128) { var T = this.lut[t][(cls[i] & 63) - 1]; if (T) { j = i * 4; var e = lum[i] * 3; d[j] = T[e]; d[j + 1] = T[e + 1]; d[j + 2] = T[e + 2]; } }
      this.out[t].putImageData(D, x0, y0);
    }
  };
  // ms = how long it may take now (Infinity = finish)
  Job.prototype.step = function (ms, scene) {
    if (this.done || this.fail) return true; if (!this.im.complete || !this.im.width) return false;
    try {
      if (!this.g) this.start(); var t0 = performance.now(), N = this.cols * this.rows;
      while (this.i < N) { this.cell(this.i++); if (performance.now() - t0 > ms) return false; }
      while (this.tex.length < this.out.length) {                        // one upload a frame
        var k = this.tex.length, tx = new BABYLON.DynamicTexture('suit_' + this.id + k, this.out[k].canvas, scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE);
        tx.update(false);                                                     // (the canvas itself is the texture's: no second copy in memory)
        tx.hasAlpha = true; this.face.push(this.port(k)); this.tex.push(tx); if (ms < 1e6) return false;
      }
      this.done = true; this.g = this.out = this.cls = this.lum = this.stk = this.cmp = this.im = null;
    } catch (e) { this.fail = true; if (window.console) console.warn('suit', this.id, e); }             // a locked-down canvas: the show still runs, the hero is only tinted
    return true;
  };
  // the portrait in the new suit, framed like tools/art/pl3d/portrait3d.py
  Job.prototype.port = function (k) {
    var A = this.A, c = document.createElement('canvas'), g = c.getContext('2d'), R = SUITS[this.id][k].rgb, r, x, y; c.width = c.height = 128; g.imageSmoothingEnabled = false;
    g.fillStyle = 'rgb(28,40,92)'; g.fillRect(0, 0, 128, 128);
    for (r = 30; r > 0; r -= 3) { var q = 0.25 + 0.55 * (1 - r / 30); g.fillStyle = 'rgb(' + [28, 40, 92].map(function (s0, i) { return Math.round(s0 + (R[i] * 255 - s0) * q); }).join() + ')'; g.beginPath(); g.arc(64, 76, r * 2, 0, 7); g.fill(); }
    var D = this.g.getImageData(0, 0, A.cw, A.ch).data, top = -1, x0 = 1e9, x1 = 0; for (y = 0; y < A.ch && (top < 0 || y < top + 22); y++) for (x = 0; x < A.cw; x++) if (D[(y * A.cw + x) * 4 + 3] > 127) { if (top < 0) top = y; x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    g.drawImage(this.out[k].canvas, Math.round((x0 + x1) / 2) - 32, Math.max(0, top), 64, 64, 0, 0, 128, 128); return c.toDataURL();
  };
  PC3.suitJob = function (id) { return JOB[id] || (JOB[id] = new Job(id)); };

  Run.suitPrep = function () { this.suit = 0; if (X && SUITS[this.heroId || 'danny']) PC3.suitJob(this.heroId || 'danny'); };
  Run.suitDef = function (n) { var D = SUITS[this.heroId || 'danny']; return D && n > 0 ? D[n - 1] : null; };
  Run.suitFace = function () { var J = this.suit && JOB[this.heroId || 'danny']; return (J && J.face[this.suit - 1]) || null; };
  // back to the plain clothes (a new hero, a new run)
  Run.suitOff = function () {
    var b = this.hero; this.suit = 0; this.suitA = null; if (this.hud) this.hud._hero = null;
    if (b && b.sps) { suitShow(b, 0); b.sps.forEach(function (s) { if (s && s !== b.sp) s.dispose(); }); b.sps = null; }
  };
  // which body is drawn: 0 = plain, 1 / 2 = the suits. Everything else keeps using hero.sp
  function suitShow(b, n) {
    var o = b.sp, s = b.sps && b.sps[n]; if (!s || s === o) return;
    s.width = o.width; s.height = o.height; s.angle = o.angle; s.position.copyFrom(o.position); s.cellIndex = o.cellIndex; s.color.copyFrom(o.color); s.isVisible = o.isVisible; o.isVisible = false; b.sp = s;
  }
  var MGR = {};
  Run.suitBody = function (n) {
    var id = this.heroId || 'danny', J = JOB[id], b = this.hero, A = PC.ART3D[id]; if (!J) return; J.step(Infinity, this.gfx.scene);
    if (!J.done) { b.tint = SUITS[id] && n ? SUITS[id][n - 1].rgb : null; return; }
    b.sps = b.sps || [b.sp];
    for (var i = 1; i <= n; i++) if (!b.sps[i]) {
      var k = id + i, M = MGR[k]; if (!M) { M = MGR[k] = new BABYLON.SpriteManager('suit_' + k, '', 2, { width: A.cw, height: A.ch }, this.gfx.scene, 0.01, BABYLON.Texture.NEAREST_SAMPLINGMODE); M.texture = J.tex[i - 1]; M.isPickable = false; }
      var s = new BABYLON.Sprite(k, M); s.isPickable = false; s.isVisible = false; b.sps[i] = s;
    }
    suitShow(b, n);
  };

  // ---- THE UPGRADE: when, what, and the show ------------------------------------------------
  Run.suitDue = function () { if (!X || this.noSuit || !SUITS[this.heroId || 'danny']) return 0; var n = 0; X.AT.forEach(function (l, i) { if (this.level >= l) n = i + 1; }, this); return n > (this.suit || 0) ? (this.suit || 0) + 1 : 0; };
  // the numbers, at once (the show can be skipped, the upgrade cannot)
  Run.suitUp = function (n) {
    var st = this.stats, hp = Math.round(this.maxHp * X.HP), o = { hp0: this.maxHp };
    st.heroDmg *= 1 + X.DMG; st.dmgMult *= 1 + X.DMG; st.metaHp = (st.metaHp || 0) + hp; st.bonusHp += hp; this.maxHp += hp;
    this.hp = Math.min(this.maxHp, Math.max(this.hp + hp, this.maxHp * X.HEAL_MIN) + this.maxHp * X.HEAL_ADD); this.suit = n; o.hp = hp; return o;
  };
  Run.suitStart = function (n) {
    var o = this.suitUp(n), C = PC3.camState, self = this, big = this.ultName ? this.ultName() : '';
    this.suitA = { n: n, t: 0, hp: o.hp, yaw: C.yaw, big: big, flip: 0 }; this.state = 'suit'; this.slowT = 0; this.hitStop = 0; this.moveAmt = 0; this.iframes = 0; this.hurtFlash = 0;      // no hit-blink: nothing moves or hurts in the show
    C.cine = true; if (PC3.SFX) PC3.SFX.play('evolve'); this.hud.root.classList.add('h-suiting');
    this.suitBody(n); suitShow(this.hero, n - 1);
    this._suitTap = function () { if (self.suitA && self.suitA.t > 0.5) self.suitSkip(); }; document.addEventListener('pointerdown', this._suitTap);
  };
  Run.suitSkip = function () { var A = this.suitA; if (!A || A.t < 0.5) return; if (A.t < X.SHOW) A.t = X.SHOW - 0.001; else A.t = X.END; };
  Run.suitStep = function (dt) {
    var A = this.suitA, C = PC3.camState, gl = this.gfx.glow, x = this.px / U, z = -this.py / U, y = this.alt, D = this.suitDef(A && A.n), i; if (!A || !D) { this.suitEnd(); return; }
    A.t += dt; var t = A.t, e = Math.min(1, t / X.END); e = e * e * (3 - 2 * e);
    C.max = 2.3; C.base = 0.16; C.yaw = A.yaw + e * Math.PI * 2;                       // once around: you see their face when it happens
    if (!A.done && t < X.SHOW) {                                                        // old / new, faster and faster
      A.flip -= dt; if (A.flip <= 0) { A.flip = 0.03 + 0.2 * Math.pow(1 - t / X.SHOW, 1.6); A.on = !A.on; suitShow(this.hero, A.on ? A.n : A.n - 1); }
      if (Math.random() < dt * 40) { var a = Math.random() * 6.283, r = 1.6 * (1 - t / X.SHOW) + 0.4; gl.burst(x + Math.cos(a) * r + PC3.camFwd.x * 0.5, y + Math.random() * 1.9, z + Math.sin(a) * r + PC3.camFwd.z * 0.5, 0.45, 0.1, 0.35, PC3.GLOW.star, Math.random() < 0.5 ? D.rgb : PC3.COL.white); }
    } else if (!A.done) {
      A.done = true; suitShow(this.hero, A.n); this.shake = 0.6; this.hud.introFlash(0.45); if (PC3.SFX) PC3.SFX.play('ultGrow');
      // all the light stands BEHIND the hero (seen from the camera), so the new suit is what you look at
      var bx = x + PC3.camFwd.x * 2.2, bz = z + PC3.camFwd.z * 2.2, dim = D.rgb.map(function (v) { return v * 0.6; });
      gl.burst(bx, y + 5, bz, 2.6, 0.5, 1.2, PC3.GLOW.pillar, dim, 13);
      for (i = 0; i < 3; i++) gl.burst(bx, y + 1 + i * 0.1, bz, 0.8, 6 + i * 4, 0.45 + i * 0.12, PC3.GLOW.ring, i % 2 ? [0.6, 0.6, 0.6] : dim);
      for (i = 0; i < 14; i++) { var b = i / 14 * 6.283; gl.burst(x + PC3.camRight.x * Math.cos(b) * 1.5, y + 1 + Math.sin(b) * 1.2, z + PC3.camRight.z * Math.cos(b) * 1.5, 0.6, 1.6, 0.6, PC3.GLOW.star, i % 2 ? D.rgb : PC3.COL.gold); }
      this.hud.suitCard(this, D, A);
      var self = this; this.enemies.forEach(function (q) { if (q.dead || Math.abs(q.x - self.px) > X.PUSH || Math.abs(q.y - self.py) > X.PUSH) return; if (q.boss || q.mini) return; var dx = q.x - self.px, dy = q.y - self.py, d = Math.sqrt(dx * dx + dy * dy) || 1; q.kx = dx / d * 420; q.ky = dy / d * 420; });      // room to breathe
    }
    if (t >= X.END) this.suitEnd();
  };
  Run.suitEnd = function () {
    var A = this.suitA, C = PC3.camState; if (this._suitTap) { document.removeEventListener('pointerdown', this._suitTap); this._suitTap = null; }
    this.suitA = null; var cd = this.hud.root.querySelectorAll('.h-suit'); for (var ci = 0; ci < cd.length; ci++) cd[ci].parentNode.removeChild(cd[ci]);      // it never covers the level-up cards
    if (A) { C.yaw = A.yaw; suitShow(this.hero, A.n); if (A.n === X.AT.length || !this.suitDue()) this.hud.toast(this.suitDef(A.n).name + ' ON!', '#ffc93c'); }
    C.cine = false; this.hud.root.classList.remove('h-suiting'); this.state = 'play'; this.iframes = Math.max(this.iframes, X.SAFE); this.hud._hero = null;
    if (this.pending > 0 && !this.ultA) this.openLevelUp();
  };
  (function () {
    var open0 = Run.openLevelUp, up0 = Run.update, draw0 = Run.drawPowers, ultd0 = Run.drawUlt;
    if (ultd0) Run.drawUlt = function () {
      ultd0.apply(this, arguments); var L2 = this.ultA && this.gfx._minis && this.gfx._minis[this.heroId]; if (!L2 || !L2.mgr) return;
      var J2 = JOB[this.heroId], T = (this.suit && J2 && J2.tex[this.suit - 1]) || L2.tx0; if (L2.mgr.texture !== T) L2.mgr.texture = T;
    };
    // the suit comes first, its level-up cards right after
    Run.openLevelUp = function () { var n = this.state === 'play' && this.suitDue(); if (n) { this.suitStart(n); return; } return open0.apply(this, arguments); };
    Run.update = function (dt) {
      if (this.state === 'suit') this.suitStep(dt);
      var J = X && JOB[this.heroId || 'danny']; if (J && !J.done && !J.fail && this.state !== 'intro') J.step(X.MS, this.gfx.scene);
      return up0.apply(this, arguments);
    };
    // a quiet glow while you wear it: the last suit leaves sparks when you run
    Run.drawPowers = function (t) {
      draw0.apply(this, arguments); var D = this.suitDef(this.suit); if (!D || this.ultA) return;
      var g = this.gfx.glow, x = this.px / U, z = -this.py / U, i; g.add(x, this.alt + 0.08, z, 1.5 + Math.sin(t * 4) * 0.12, PC3.GLOW.ring, D.rgb, 0.1 + 0.07 * this.suit);
      if (this.suit > 1) for (i = 0; i < 4; i++) { var q = (t * 0.8 + i / 4) % 1, a = i * 2.4 + t * 1.5; g.add(x + Math.cos(a) * 0.55, this.alt + q * 1.7, z + Math.sin(a) * 0.55, 0.38, PC3.GLOW.star, i % 2 ? D.rgb : PC3.COL.gold, (1 - q) * 0.9); }
    };
  })();
  // the card: what you got, while the hero shows off (nothing to press)
  PC3.Hud.prototype.suitCard = function (R, D, A) {
    var up = [['Hits ' + Math.round(X.DMG * 100) + '% harder'], ['+' + A.hp + ' health']]; if (R.ultRank && X.AT[A.n - 1] === S.ULT3D.RANK_AT[A.n]) up.push(['Big move: ' + A.big]);
    var c = document.createElement('div'), f = R.suitFace(); c.className = 'h-suit'; c.style.setProperty('--sc', 'rgb(' + D.rgb.map(function (v) { return Math.round(v * 255); }).join() + ')');
    c.innerHTML = '<img src="' + (f || 'assets/art3d/portrait_' + (R.heroId || 'danny') + '.png?v=' + (window.PC_BUILD || 'dev')) + '"><div class="tx"><div class="k">SUIT UPGRADE!</div><div class="n">' + D.name + '</div>' + up.map(function (l) { return '<div class="l">' + l[0] + '</div>'; }).join('') + '</div>';
    this.root.appendChild(c); setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 4000);
  };
})();
