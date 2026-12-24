// hero3d.js - GROWING YOUR HEROES (v0.99.94, phase 7 part 2). PokéBonk grows a character twice, for two reasons
// (docs/pb_compare/02_player.md PLY-9, PLY-16; 07_meta.md META-4), and so do we, out of our own world:
//   HERO LEVELS    between runs: every hero levels up the more you play THEM, with small perks for good. Even a
//                  lost run moves the bar.                                    vs PB friendship, 30 levels, 8 perks
//   SUIT UPGRADES  inside a run: at level 10 and 20 the hero's own suit upgrades in a big show: hits harder, more
//                  health, a heal, a new look till the run ends.              vs PB evolving mid-run
// A suit is a whole new BODY with real parts (v0.99.95, Mark: "not just color, but it should look different ... different
// parts to the asset"): its own 8-direction sheet, PC.ART3D[hero + '_s1' / '_s2'] (level 10 = gadgets bolted on, level 20 =
// the full rig), sized so the hero stands as tall as before. Numbers: tuning.js HEROLV3D, SUIT3D.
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
  // names, the light of the show, and what is new on them (the hero's file)
  var SUITS = PC3.SUITS = {
    danny:  [{ name: 'ROCKET GEAR', rgb: [0.25, 0.8, 1], line: 'Power gloves, rocket boots and goggles' },
             { name: 'SUPER DUDE ARMOR', rgb: [1, 0.35, 0.25], line: 'A glowing core and a jetpack' }],
    mark:   [{ name: 'VOLT GEAR', rgb: [1, 0.85, 0.25], line: 'Spark coils and one big power glove' },
             { name: 'THUNDER ARMOR', rgb: [1, 0.75, 0.2], line: 'Tall coils and two giant gloves' }],
    kevin:  [{ name: 'RESCUE GEAR', rgb: [1, 0.6, 0.25], line: 'Steel pads, a headset and a jetpack' },
             { name: 'WING ARMOR', rgb: [1, 0.5, 0.2], line: 'Metal wings and a pilot helmet' }],
    carlos: [{ name: 'STAR GEAR', rgb: [0.75, 0.5, 1], line: 'Moon boots and a star map glove' },
             { name: 'GALAXY SUIT', rgb: [0.6, 0.55, 1], line: 'A real space suit with a planet on it' }],
  };
  PC3.suitKey = function (id, n) { return id + '_s' + n; };
  // the portrait: packed in icons3d.js (pack_icons.py), so it is there before the sheet is
  PC3.suitFace = function (id, n) { return (PC3.ICONS && PC3.ICONS['port_' + PC3.suitKey(id, n)]) || null; };
  // one sheet = one sprite manager, made once a visit. ok() = the picture has arrived
  var SHEET = {};
  function sheet(gfx, id, n) {
    var k = PC3.suitKey(id, n), A = PC.ART3D[k], Q = SHEET[k]; if (Q || !A) return Q || null;
    Q = SHEET[k] = { A: A, key: k, bad: false };
    Q.mgr = new BABYLON.SpriteManager('suit_' + k, '', 2, { width: A.cw, height: A.ch }, gfx.scene, 0.01, BABYLON.Texture.NEAREST_SAMPLINGMODE);
    Q.tex = new BABYLON.Texture(A.file + '?v=' + (window.PC_BUILD || 'dev'), gfx.scene, true, false, BABYLON.Texture.NEAREST_SAMPLINGMODE, null, function () { Q.bad = true; });
    Q.tex.hasAlpha = true; Q.tex.wrapU = Q.tex.wrapV = BABYLON.Texture.CLAMP_ADDRESSMODE; Q.mgr.texture = Q.tex; Q.mgr.isPickable = false;
    Q.ok = function () { return !Q.bad && Q.tex.isReady(); };
    return Q;
  }
  PC3.suitSheet = function (id, n) { return PC3.game ? sheet(PC3.game.gfx, id, n) : null; };
  function has(id) { return !!SUITS[id] && !!PC.ART3D[PC3.suitKey(id, 1)] && !!PC.ART3D[PC3.suitKey(id, 2)]; }

  // the first suit loads as the run starts, the second one once you wear the first
  Run.suitPrep = function () { this.suit = 0; var id = this.heroId || 'danny'; if (X && has(id) && !(PC3.phone && PC3.phone())) sheet(this.gfx, id, 1); };
  // v1.0.5 a phone (10 MB a suit) waits until it is 2 levels away
  Run.suitNear = function () { var n = (this.suit || 0) + 1, id = this.heroId || 'danny'; if (X && !this.noSuit && n <= X.AT.length && this.level >= X.AT[n - 1] - 2 && has(id)) sheet(this.gfx, id, n); };
  Run.suitDef = function (n) { var D = SUITS[this.heroId || 'danny']; return D && n > 0 ? D[n - 1] : null; };
  Run.suitFace = function () { return this.suit ? PC3.suitFace(this.heroId || 'danny', this.suit) : null; };
  // back to the plain clothes (a new hero, a new run)
  Run.suitOff = function () {
    var b = this.hero; this.suit = 0; this.suitA = null; if (this.hud) this.hud._hero = null;
    if (b && b.sps) { suitShow(b, 0); b.sps.forEach(function (q) { if (q && q.sp !== b.sp) q.sp.dispose(); }); b.sps = null; }
    if (b) b.tint = null;
  };
  // which body is drawn: 0 = plain, 1 / 2 = the suits. hero.sp, .w, .h, .cols and .anims always belong to the body you see
  function suitShow(b, n) {
    var o = b.sp, q = b.sps && b.sps[n]; if (!q || q.sp === o) return;
    var s = q.sp, feet = o.position.y - o.height * 0.5; s.width = q.w; s.height = q.h; s.angle = o.angle; s.position.copyFrom(o.position); s.position.y = feet + q.h * 0.5; s.cellIndex = o.cellIndex; s.color.copyFrom(o.color); s.isVisible = o.isVisible; o.isVisible = false;
    b.sp = s; b.w = q.w; b.h = q.h; b.cols = q.cols; b.anims = q.anims;
  }
  // the size: hero + suit are measured the same way (pack3d.py suit_fig: head to feet, no antennas), so nobody grows
  function bodyH(gfx, id, A, sc) { return (PC3.HERO_H || 1.45) * 1.02 * 1.1 / (A.fig || 1) * (sc || (PC3.HERO_SIZE || {})[id] || 1); }
  // puts every suit up to n on, if its sheet is here. true = suit n is ready to be seen
  Run.suitBody = function (n) {
    var id = this.heroId || 'danny', b = this.hero, i;
    b.sps = b.sps || [{ sp: b.sp, w: b.w, h: b.h, cols: b.cols, anims: b.anims }];
    for (i = 1; i <= n; i++) if (!b.sps[i]) {
      var Q = sheet(this.gfx, id, i); if (!Q || !Q.ok()) continue;
      var A = Q.A, h = bodyH(this.gfx, id, A), sp = new BABYLON.Sprite(Q.key, Q.mgr); sp.isPickable = false; sp.isVisible = false;
      b.sps[i] = { sp: sp, w: h * A.cw / A.ch, h: h, cols: A.cols, anims: A.anims };
    }
    var on = !!b.sps[n]; b.tint = on || !SUITS[id] ? null : SUITS[id][n - 1].rgb;            // a slow connection: a glow of its colour until it lands
    return on;
  };

  // ---- THE UPGRADE: when, what, and the show ------------------------------------------------
  Run.suitDue = function () { if (!X || this.noSuit || !has(this.heroId || 'danny')) return 0; var n = 0; X.AT.forEach(function (l, i) { if (this.level >= l) n = i + 1; }, this); return n > (this.suit || 0) ? (this.suit || 0) + 1 : 0; };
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
      if (!(this.hero.sps && this.hero.sps[A.n])) this.suitBody(A.n);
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
    this.suitA = null; if (A && A.n < X.AT.length && !(PC3.phone && PC3.phone())) sheet(this.gfx, this.heroId || 'danny', A.n + 1); var cd = this.hud.root.querySelectorAll('.h-suit'); for (var ci = 0; ci < cd.length; ci++) cd[ci].parentNode.removeChild(cd[ci]);      // it never covers the level-up cards
    if (A) { C.yaw = A.yaw; suitShow(this.hero, A.n); if (A.n === X.AT.length || !this.suitDue()) this.hud.toast(this.suitDef(A.n).name + ' ON!', '#ffc93c'); }
    C.cine = false; this.hud.root.classList.remove('h-suiting'); this.state = 'play'; this.iframes = Math.max(this.iframes, X.SAFE); this.hud._hero = null;
    if (this.pending > 0 && !this.ultA) this.openLevelUp();
  };
  (function () {
    var open0 = Run.openLevelUp, up0 = Run.update, draw0 = Run.drawPowers, ultd0 = Run.drawUlt;
    if (ultd0) Run.drawUlt = function () {
      ultd0.apply(this, arguments); var id = this.heroId, L2 = this.ultA && this.gfx._minis && this.gfx._minis[id], n = this.suit || 0; if (!L2 || !L2.mgr) return;
      if (n && !(SHEET[PC3.suitKey(id, n)] || { ok: function () { return false; } }).ok()) n = 0;
      if (L2.suit === n) return; L2.suit = n;                                               // MARK's minis wear what he wears
      var A = n ? PC.ART3D[PC3.suitKey(id, n)] : PC.ART3D[id]; L2.mgr.texture = n ? SHEET[PC3.suitKey(id, n)].tex : L2.tx0; L2.mgr.cellWidth = A.cw; L2.mgr.cellHeight = A.ch;
      L2.forEach(function (m) { m.h = bodyH(null, id, A, L2.sc); m.w = m.h * A.cw / A.ch; m.cols = A.cols; m.anims = A.anims; m.sp.width = m.w; m.sp.height = m.h; });
    };
    // the suit comes first, its level-up cards right after
    Run.openLevelUp = function () { var n = this.state === 'play' && this.suitDue(); if (n) { this.suitStart(n); return; } return open0.apply(this, arguments); };
    Run.update = function (dt) {
      if (this.state === 'suit') this.suitStep(dt);
      if (this.state === 'play') this.suitNear();
      // a sheet that came late is put on as soon as it is here
      if (this.suit && this.state === 'play' && this.hero && !(this.hero.sps && this.hero.sps[this.suit]) && this.suitBody(this.suit)) suitShow(this.hero, this.suit);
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
