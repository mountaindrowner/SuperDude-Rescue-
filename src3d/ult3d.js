// ult3d.js - THE BIG MOVES (v0.99.81, Mark: "let's work on ultimate moves.
// Building them up and stuff. I think that'd be great"). One a hero, charged
// by time and by the snacks you stop; full = use it, or save on for SUPER.
//   DANNY   shrinks every snack tiny, then grows GIANT and stomps about
//   KEVIN   calls in a squadron: waves of jets, then a health crate
//   MARK    shrinks tiny and calls a crew of little Marks: they grow snacks till they pop, then one big pop
//   CARLOS  rains comets while the moon comes down, then drops it
// The method is PokéBonk's ultimate (docs/pokebonk_study/combat.md 6): the
// freeze, the portrait, nothing can hurt you, the big finish. The moves, art and
// words are ours. Every number: PC.SNACK.ULT3D (src/snack/tuning.js).
window.PC3 = window.PC3 || {};
(function () {
  var S = PC.SNACK, X = S.ULT3D, U = 32, Run = PC3.Run.prototype;
  if (!X) return;
  var MOVES = PC3.BIG_MOVES = {
    danny:  { names: ['BIG DANNY', 'GIANT DANNY', 'MEGA DANNY'], line: 'Grow giant and stomp every snack!', icon: 'icon_ult_danny', col: '#33c3ff', share: 13 },
    kevin:  { names: ['RESCUE SQUAD', 'RESCUE SQUADRON', 'THE WHOLE AIR FORCE'], line: 'Jets blast everything, then drop health', icon: 'icon_ult_kevin', col: '#ff5a4e', share: 8 },
    mark:   { names: ['MINI MARKS', 'MARK ARMY', 'TOO MANY MARKS'], line: 'Shrink tiny and call a crew of mini Marks!', icon: 'icon_ult_mark', col: '#ffa63c', share: 10 },
    carlos: { names: ['FALLING MOON', 'SUPER MOON', 'MOONQUAKE'], line: 'Comets rain, then the moon drops!', icon: 'icon_ult_carlos', col: '#ffc93c', share: 7 },
  };
  function move(R) { return MOVES[R.heroId] || MOVES.danny; }
  var MINI_MAX = 22;
  function sfx(n, o) { if (PC3.SFX) PC3.SFX.play(n, o || null); }
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

  Run.ultRank = function () { var r = 1; for (var i = 1; i < X.RANK_AT.length; i++) if (this.level >= X.RANK_AT[i]) r = i + 1; return r; };
  Run.ultName = function () { return move(this).names[this.ultRank() - 1]; };
  Run.ultAdd = function (v) {
    if (this.ultA) return;                                                    // a big move does not pay for the next one
    var was = this.ult || 0; v *= 1 + (this.stats.ultP || 0);
    if (was >= 1) v *= X.OVER; else if (was + v > 1) v = 1 - was + (was + v - 1) * X.OVER;
    this.ult = Math.min(2, was + v);
    if (was < 1 && this.ult >= 1) {
      sfx('ultReady');
      this.gfx.glow.burst(this.px / U, 0.2, -this.py / U, 0.6, 8, 0.5, PC3.GLOW.ring, PC3.COL.gold);
      if (!this._ultTold) { this._ultTold = true; this.hud.toast(PC3.input.touch ? 'BIG MOVE READY! TAP IT' : 'BIG MOVE READY! PRESS R', '#ffc93c'); }
    } else if (was < 2 && this.ult >= 2) { sfx('ultReady', { rate: 1.26, exact: true }); this.hud.toast('SUPER BIG MOVE READY!', '#ff7fc4'); }
  };
  // stopping snacks charges it (a small budget a second, so a crowd cannot fill it in one go)
  Run.ultKill = function (e) {
    if (this.ultA) return;
    var g = Math.min(X.KILL, this.ultB === undefined ? X.KILL : this.ultB);
    if (g > 0) this.ultB = (this.ultB === undefined ? X.BUDGET * 4 : this.ultB) - g; else g = 0;
    this.ultAdd(g + (e.boss ? X.BOSS : e.mini ? X.MINI : e.giant ? X.GIANT : e.elite ? X.ELITE : 0));
  };

  // ---- cast ------------------------------------------------------------------------
  Run.castUlt = function () {
    if (this.state !== 'play' || this.ultA || this.won) return false;
    if (!((this.ult || 0) >= 1)) { this.hud.ultNo(); return false; }
    var sup = this.ult >= 1.999, r = this.ultRank(), M = move(this), k = STEP[this.heroId] ? this.heroId : 'danny';
    this.ult = 0;
    var A = this.ultA = { hero: k, t: 0, r: r, sup: sup, pow: (1 + X.RANK * (r - 1)) * (sup ? X.SUPER : 1), ref: this.ultRef(), left: {}, x: this.px, y: this.py, share: M.share };
    if (k === 'danny') { var D = X.DANNY; A.dur = D.SEC + D.SEC_RANK * (r - 1) + (sup ? 1.5 : 0); A.big = D.SCALE + D.SCALE_RANK * (r - 1) + (sup ? 0.5 : 0); A.stT = 0.75; A.foot = 1; }
    else if (k === 'mark') { var MK = X.MARK; A.dur = MK.SEC + MK.SEC_RANK * (r - 1) + (sup ? 1.2 : 0); A.n = Math.min(MINI_MAX, MK.N + MK.N_RANK * (r - 1) + (sup ? 6 : 0)); A.m = []; }
    else if (k === 'kevin') { var K = X.KEVIN; A.waves = K.WAVES + r - 1 + (sup ? 2 : 0); A.jets = K.JETS + r - 1; A.dur = A.waves * K.GAP + 0.75; A.jet = []; A.sent = 0; A.a0 = Math.atan2(-PC3.camFwd.z, PC3.camFwd.x); }
    else { var C = X.CARLOS; A.n = C.COMETS + C.COMETS_RANK * (r - 1) + (sup ? 8 : 0); A.fell = 0; A.c = []; A.R = (C.MOON_R + C.MOON_R_RANK * (r - 1) + (sup ? 90 : 0)) * Math.sqrt(this.stats.areaMult || 1); A.dur = C.MOON_AT + 0.7; this.moonSpot(A); }
    // the beat: freeze, the portrait flies by, everything leans in
    this.hitStop = Math.max(this.hitStop || 0, X.CUTIN); this.shake = Math.max(this.shake, 0.4);
    this.clearShocks && this.clearShocks();
    this.hud.ultCut(this.heroId || 'danny', M.names[r - 1], M.col, sup);
    sfx('ultGo');
    var gl = this.gfx.glow, x = this.px / U, z = -this.py / U;
    gl.burst(x, 0.2, z, 9, 0.5, 0.5, PC3.GLOW.ring, PC3.COL.gold); gl.burst(x, 0.3, z, 0.6, 16, 0.7, PC3.GLOW.ring, PC3.COL.white);
    for (var i = 0; i < 16; i++) { var a = i / 16 * 6.283; gl.burst(x + Math.cos(a) * 3, 0.6 + (i % 4) * 0.5, z + Math.sin(a) * 3, 0.9, 0.15, 0.55, PC3.GLOW.star, i % 2 ? PC3.COL.gold : PC3.COL.white); }
    return true;
  };
  // what an ordinary snack of this stage has right now
  Run.ultRef = function () {
    var L = this.sdef().roster, h = 0, n = 0;
    for (var i = 0; i < L.length; i++) { var d = PC.ENEMY_DEFS[L[i]]; if (d) { h += d.hp; n++; } }
    return Math.max(8, h / Math.max(1, n) * (this.dirHp ? this.dirHp() * this.dirEarly() : 1) * (this.mods.enemyHp || 1));
  };
  // k = how many ordinary snacks' worth; a boss loses a share of the move's whole cut
  Run.ultHit = function (e, k, nx, ny) {
    var A = this.ultA, d;
    if (!A || e.dead) return;
    if (e.boss || e.mini) {
      var all = e.maxHp * X.BOSS_CUT * A.pow, L = A.left[e.id] === undefined ? all : A.left[e.id];
      d = Math.min(L, all * k / A.share); A.left[e.id] = L - d; if (d <= 0) return;
    } else { d = A.ref * k * A.pow; if (e.elite || e.giant || e.armor || e.rank) d *= X.TOUGH; }
    this._noMeter = true; this._wc = -1;                                      // its damage never sizes the next boss, no double hits
    this.hit(e, d, nx || 0, ny || 0);
    if (!(e.boss || e.mini) && Math.random() < 0.75) e.nAcc = 0;                // a few numbers, not a wall of them
    this._noMeter = false; this._wc = 0;
  };
  Run.ultBlast = function (x, y, R, k, col, quiet) {
    var self = this;
    this.near(x, y, R, function (e) { var dx = e.x - x, dy = e.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1; if (d < R + e.r) self.ultHit(e, k, dx / d * 2, dy / d * 2); });
    var gl = this.gfx.glow;
    gl.burst(x / U, 0.2, -y / U, 0.5, R * 2.4 / U, 0.36, PC3.GLOW.ring, col); if (!quiet) gl.burst(x / U, 0.7, -y / U, 0.6, R * 1.7 / U, 0.22, PC3.GLOW.dot, PC3.COL.gold);
    this.smashPots(x, y, R);
  };
  // the thickest crowd near you (where the moon comes down)
  Run.moonSpot = function (A) {
    var best = null, bn = -1, L = this.enemies;
    if (this.boss && !this.boss.dead && Math.hypot(this.boss.x - this.px, this.boss.y - this.py) < 520) { A.mx = this.boss.x; A.my = this.boss.y; return; }
    for (var i = 0; i < Math.min(20, L.length); i++) {
      var e = L[(Math.random() * L.length) | 0], n = 0; if (!e || e.dead || Math.hypot(e.x - this.px, e.y - this.py) > 340) continue;
      this.near(e.x, e.y, 150, function () { n++; }); if (n > bn) { bn = n; best = e; }
    }
    A.mx = best ? best.x : this.px + Math.cos(this.face) * 170; A.my = best ? best.y : this.py + Math.sin(this.face) * 170;
    var fx = PC3.camFwd.x, fy = -PC3.camFwd.z, ah = (A.mx - this.px) * fx + (A.my - this.py) * fy;      // and always where you can see it: ahead of the camera
    if (ah < 215) { A.mx += fx * (215 - ah); A.my += fy * (215 - ah); }
  };

  // ---- every frame ----------------------------------------------------------------------
  Run.ultTick = function (dt) {
    var I = PC3.input, r = this.ultRank();
    if (this._ultR === undefined) this._ultR = r;
    if (r > this._ultR) { this._ultR = r; this.hud.toast('YOUR BIG MOVE GREW: ' + this.ultName() + '!', '#ffc93c'); }
    if (I.ult) { I.ult = false; this.castUlt(); }
    this.ultB = Math.min(X.BUDGET * 4, (this.ultB === undefined ? X.BUDGET * 4 : this.ultB) + X.BUDGET * dt);
    if (!this.ultA) { this.ultAdd(dt / X.CHARGE * (this.boss && !this.boss.dead ? X.BOSS_RATE : 1)); return; }
    var A = this.ultA; A.t += dt;
    STEP[A.hero].call(this, A, dt);
    if (A.t >= A.dur) this.ultStop(true);
  };
  Run.ultStop = function (done) {
    var A = this.ultA; if (!A) return;
    this.ultA = null; this.iframes = Math.max(this.iframes, X.SAFE);
    if (PC3.camState) PC3.camState.pull = 1;
    if (A.hero === 'mark' && this.gfx._minis && this.gfx._minis.mark) this.gfx._minis.mark.forEach(function (b) { b.sp.isVisible = false; });
    if (this.hero && this.hero.sp) { this.hero.sp.width = this.hero.w; this.hero.sp.height = this.hero.h; }
    if (done && this.pending > 0 && this.state === 'play') this.openLevelUp();       // the level-ups it earned waited for the show to end
  };
  var STEP = {
    danny: function (A, dt) {
      var D = X.DANNY, self = this;
      if (!A.wave) {                                                               // everybody gets tiny
        A.wave = true;
        this.near(this.px, this.py, D.WAVE_R, function (e) {
          if (Math.hypot(e.x - self.px, e.y - self.py) > D.WAVE_R) return;
          e.shrinkT = 0.22; e.slowT = Math.max(e.slowT || 0, 2.5);
          for (var s = 0; s < 3; s++) self.shrinkSnack(e, true);
        });
        var gl = this.gfx.glow; for (var i = 0; i < 3; i++) gl.burst(this.px / U, 0.3 + i * 0.3, -this.py / U, 0.6, 34 - i * 6, 0.7 + i * 0.1, PC3.GLOW.ring, i % 2 ? PC3.COL.white : PC3.COL.cyan);
        sfx('shrink', { rate: 0.6, exact: true });
      }
      A.sc = 1 + (A.big - 1) * (A.t < 0.75 ? ease((A.t - 0.15) / 0.5) * (1 + 0.14 * Math.sin(Math.max(0, Math.min(1, (A.t - 0.15) / 0.6)) * Math.PI)) : 1 - ease((A.t - A.dur + 0.45) / 0.45));
      if (!A.grew && A.t > 0.2) { A.grew = true; sfx('ultGrow'); }
      if (PC3.camState) PC3.camState.pull = 1 + 0.42 * (A.sc - 1);                // step back so all of him fits
      if (A.t < 0.6 || A.t > A.dur - 0.3) return;
      var up = this.alt > this.floorY + 0.12, R = D.R * A.sc / D.SCALE;
      if (up) A.air = true;
      else if (A.air) { A.air = false; A.stT = D.STOMP; this.stomp(this.px, this.py, R * 1.9, D.SLAM_K, true); }    // a hop lands like a wrecking ball
      A.stT -= dt;
      if (!up && A.stT <= 0) {
        A.stT = D.STOMP; A.foot = -A.foot;
        var mv = this.moveAmt > 0.05 ? 24 : 0, fx = Math.cos(this.face), fy = Math.sin(this.face);
        this.stomp(this.px + fx * mv - fy * 14 * A.foot, this.py + fy * mv + fx * 14 * A.foot, R, D.K, false);
      }
    },
    // v0.99.91 the other side of Danny's coin: Danny gets giant, Mark gets tiny and there are LOTS of him
    mark: function (A, dt) {
      var K = X.MARK, i, m, self = this, home = A.t > A.dur - 0.85;
      if (!A.out) {
        A.out = true; sfx('shrink', { rate: 0.8, exact: true }); sfx('ultGrow', { rate: 1.5, gain: 0.6 });
        for (i = 0; i < A.n; i++) { var a = i / A.n * 6.283; A.m.push({ x: this.px + Math.cos(a) * 10, y: this.py + Math.sin(a) * 10, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, cd: 0.3 + (i % 4) * 0.08, hop: 0.35, a: a, e: null, r: Math.random() }); }
        for (i = 0; i < 3; i++) this.gfx.glow.burst(this.px / U, 0.3 + i * 0.3, -this.py / U, 0.6, 9 + i * 4, 0.5 + i * 0.1, PC3.GLOW.ring, i % 2 ? PC3.COL.white : [1, 0.62, 0.16]);
      }
      A.sc = 1 - (1 - K.SCALE) * ease((A.t - 0.1) / 0.35) * (1 - ease((A.t - A.dur + 0.3) / 0.22)); if (A.t > A.dur - 0.2) A.sc *= 1 + 0.25 * Math.sin((A.t - A.dur + 0.2) / 0.2 * Math.PI);
      if (PC3.camState) PC3.camState.pull = 1 + 0.18 * ease(A.t / 0.6) * (1 - ease((A.t - A.dur + 0.4) / 0.4));
      var B = this.boss && !this.boss.dead ? this.boss : this.miniE && !this.miniE.dead ? this.miniE : null;
      for (i = 0; i < A.m.length; i++) {
        m = A.m[i]; m.cd -= dt; if (m.hop > 0) m.hop -= dt;
        var tx, ty, sp = K.RUN;
        if (home) { tx = this.px; ty = this.py; sp = 640; }
        else {
          if (!m.e || m.e.dead) { m.e = B && i % 2 === 0 && Math.hypot(B.x - this.px, B.y - this.py) < 560 ? B : this.randomTarget(430); }
          if (m.e) { tx = m.e.x; ty = m.e.y; } else { m.a += dt * 2; tx = this.px + Math.cos(m.a) * 90; ty = this.py + Math.sin(m.a) * 90; }
        }
        var dx = tx - m.x, dy = ty - m.y, d = Math.sqrt(dx * dx + dy * dy) || 1, near = m.e && !home ? m.e.r + 16 : 14;
        if (d > near) { var q = Math.min(1, dt * 9); m.vx += (dx / d * sp - m.vx) * q; m.vy += (dy / d * sp - m.vy) * q; } else { m.vx *= 1 - Math.min(1, dt * 10); m.vy *= 1 - Math.min(1, dt * 10); }
        m.x += m.vx * dt; m.y += m.vy * dt;
        if (m.e && !home && d < near + 10 && m.cd <= 0) {                                  // hop on it, puff it up, POP
          m.cd = K.EVERY; m.hop = 0.3; var e = m.e; e.growT = 0.24;
          this.ultBlast(e.x, e.y, K.R, K.K, [1, 0.62, 0.16], i % 3 !== 0); if (i % 2 === 0) sfx('gpop', { x: e.x, y: e.y }); this.shake = Math.max(this.shake, 0.12);
          if (Math.random() < 0.5) m.e = null;
        }
      }
      if (!A.boom && A.t > A.dur - 0.16) {                                               // everybody jumps back in: he is big again, with a POP
        A.boom = true; this.ultBlast(this.px, this.py, K.BOOM_R, K.BOOM_K, PC3.COL.gold); this.crumbs(this.px, this.py, 0.6, 'pot', 12);
        for (i = 0; i < 3; i++) this.gfx.glow.burst(this.px / U, 0.3 + i * 0.2, -this.py / U, 0.8, 16 + i * 6, 0.45 + i * 0.12, PC3.GLOW.ring, i % 2 ? PC3.COL.white : [1, 0.62, 0.16]);
        this.hud.introFlash(0.35); this.shake = 0.6; this.hitStop = Math.max(this.hitStop || 0, 0.08); sfx('slam'); sfx('gpop', { rate: 0.6, exact: true });
      }
    },
    kevin: function (A, dt) {
      var K = X.KEVIN, i, j;
      this.rallyT = Math.max(this.rallyT || 0, 0.25);                                  // everybody fires faster under the jets
      if (A.sent < A.waves && A.t >= 0.15 + A.sent * K.GAP) {
        var a = A.a0 + [0, 1.05, -1.05, 1.57, 0.5, -0.5, 0][A.sent % 7] + (A.sent % 2 ? Math.PI : 0); A.sent++;
        for (j = 0; j < A.jets; j++) { var off = (j - (A.jets - 1) / 2) * K.LANE; A.jet.push({ x: this.px, y: this.py, ca: Math.cos(a), sa: Math.sin(a), off: off, d: -K.LEN / 2 - Math.abs(off) * 0.7 - 260, next: -K.LEN / 2 }); }
        sfx('w_strike', { rate: 1 + A.sent * 0.05 });
      }
      for (i = A.jet.length - 1; i >= 0; i--) {
        var J = A.jet[i]; J.d += K.SPEED * dt;
        while (J.next <= J.d && J.next <= K.LEN / 2) {
          var bx = J.x + J.ca * J.next - J.sa * J.off, by = J.y + J.sa * J.next + J.ca * J.off;
          this.ultBlast(bx, by, K.R, K.K, PC3.COL.red, Math.random() < 0.55); this.shake = Math.max(this.shake, 0.22); J.next += K.EVERY;
          if (Math.random() < 0.3) this.crumbs(bx, by, 0.3, 'pot', 2);
          if (Math.random() < 0.35) sfx('boom', { x: bx, y: by, gain: 0.6 });
        }
        if (J.d > K.LEN / 2 + 700) A.jet.splice(i, 1);
      }
      if (!A.gift && A.t > A.dur - 0.4) {                                             // the captain never leaves without helping
        A.gift = true; for (i = 0; i < K.MEDKITS + (A.sup ? 1 : 0); i++) this.dropItem(this.px + 46 - i * 92, this.py - 34, 'medkit');
        this.gfx.glow.burst(this.px / U, 5, -this.py / U, 1.6, 0.4, 0.7, PC3.GLOW.pillar, PC3.COL.green, 12); this.hud.toast('RESCUE CRATE! GRAB IT!', '#a8e04a');
      }
    },
    carlos: function (A, dt) {
      var C = X.CARLOS, i, self = this;
      while (A.fell < A.n && A.t > 0.2 + A.fell * (C.MOON_AT - 0.7) / A.n) {
        A.fell++; var t = this.randomTarget(420), a = Math.random() * 6.28, d = 60 + Math.random() * 300;
        A.c.push({ x: t ? t.x : this.px + Math.cos(a) * d, y: t ? t.y : this.py + Math.sin(a) * d, t: 0.5 });
      }
      for (i = A.c.length - 1; i >= 0; i--) {
        var c = A.c[i]; c.t -= dt; if (c.t > 0) continue;
        A.c.splice(i, 1); this.ultBlast(c.x, c.y, C.R, C.K, PC3.COL.gold); this.shake = Math.max(this.shake, 0.16); if (i % 2 === 0) sfx('w_comet', { x: c.x, y: c.y, gain: 0.5, rate: 1.2 });
      }
      if (PC3.camState) PC3.camState.pull = 1 + 0.4 * ease(A.t / 0.8) * (1 - ease((A.t - A.dur + 0.4) / 0.4));      // look up: the moon is coming
      // the moon pulls everybody under it on the way down
      if (!A.down && A.t > 0.9) this.near(A.mx, A.my, A.R + 90, function (e) {
        if (e.boss || e.mini) return; var dx = A.mx - e.x, dy = A.my - e.y, d2 = Math.sqrt(dx * dx + dy * dy) || 1; if (d2 > A.R + 90 || d2 < 30) return;
        var p = C.PULL * dt; e.x += dx / d2 * p; e.y += dy / d2 * p; e.slowT = Math.max(e.slowT || 0, 0.3);
      });
      if (!A.down && A.t >= C.MOON_AT) {
        A.down = true; this.ultBlast(A.mx, A.my, A.R, C.MOON_K, PC3.COL.white);
        var gl = this.gfx.glow, x = A.mx / U, z = -A.my / U, r = A.R / U;
        for (i = 0; i < 4; i++) gl.burst(x, 0.2 + i * 0.1, z, 1, r * (2.2 + i * 0.7), 0.5 + i * 0.13, PC3.GLOW.ring, i % 2 ? PC3.COL.gold : PC3.COL.white);
        gl.burst(x, 1, z, 2, r * 2.6, 0.35, PC3.GLOW.dot, PC3.COL.white); this.crumbs(A.mx, A.my, 1.2, 'frank', 22);
        this.hud.introFlash(0.55); this.hitStop = Math.max(this.hitStop || 0, 0.14); this.slowT = Math.max(this.slowT || 0, 0.3); this.shake = 0.75; sfx('slam'); sfx('crash');
      }
    },
  };
  Run.stomp = function (x, y, R, k, big) {
    this.ultBlast(x, y, R, k, big ? PC3.COL.gold : PC3.COL.cyan, !big);
    this.gfx.glow.burst(x / U, 0.1, -y / U, 0.8, R * 1.7 / U, 0.3, PC3.GLOW.dot, [0.8, 0.72, 0.6]);
    this.crumbs(x, y, 0.2, 'pot', big ? 9 : 3);
    this.shake = Math.max(this.shake, big ? 0.6 : 0.3); if (big) this.hitStop = Math.max(this.hitStop || 0, 0.05);
    sfx(big ? 'slam' : 'stomp', { x: x, y: y });
  };

  // ---- the look -------------------------------------------------------------------------
  Run.drawUlt = function (t) {
    var A = this.ultA, M = this.models, G = this.gfx, i, k, x = this.px / U, z = -this.py / U;
    if (!A) {
      if ((this.ult || 0) >= 1 && this.state === 'play') G.glow.add(x, 0.12, z, 2 + Math.sin(t * 5) * 0.2, PC3.GLOW.ring, this.ult >= 2 ? PC3.COL.pink : PC3.COL.gold, 0.35 + 0.15 * Math.sin(t * 5));
      return;
    }
    if (A.hero === 'danny' && A.sc) {
      var hb = this.hero; hb.sp.width = hb.w * A.sc; hb.sp.height = hb.h * A.sc; hb.sp.position.y += hb.h * (A.sc - 1) * 0.5;
      G.addShadow(this.px, this.py, 0.42 * A.sc); G.glow.add(x, 0.1, z, A.sc * 1.7, PC3.GLOW.ring, PC3.COL.cyan, 0.4 + 0.2 * Math.sin(t * 9));
      for (i = 0; i < 5; i++) { var q = (t * 0.7 + i / 5) % 1, sa = i * 2.4 + t; G.glow.add(x + Math.cos(sa) * A.sc * 0.6, this.alt + q * A.sc * 1.5, z + Math.sin(sa) * A.sc * 0.6, 0.5, PC3.GLOW.star, PC3.COL.cyan, 1 - q); }
    }
    if (A.hero === 'mark' && A.sc) {
      var mh = this.hero, L = G.miniBills('mark', MINI_MAX, 0.62), fdt = Math.min(0.05, Math.max(0, t - (A.dt0 === undefined ? t : A.dt0))); A.dt0 = t;
      mh.sp.width = mh.w * A.sc; mh.sp.height = mh.h * A.sc; mh.sp.position.y += mh.h * (A.sc - 1) * 0.5; G.glow.add(x, 0.1, z, 1.5, PC3.GLOW.ring, PC3.COL.gold, 0.4 + 0.2 * Math.sin(t * 9));
      for (i = 0; i < L.length; i++) {
        var mm = A.m && A.m[i], b = L[i], gone = !mm || (A.boom && Math.hypot(mm.x - this.px, mm.y - this.py) < 70);
        b.sp.isVisible = !gone; if (gone) continue;
        var ms = Math.sqrt(mm.vx * mm.vx + mm.vy * mm.vy), hop = mm.hop > 0 ? Math.sin(mm.hop / 0.35 * Math.PI) * 0.75 : 0;
        G.place(b, mm.x, mm.y, hop, ms > 20 ? Math.atan2(mm.vy, mm.vx) : null, ms > 20 ? 1 : 0, fdt, 14, { air: hop > 0.05, vy: 0, run: ms > 120, spd: ms / U });
        G.addShadow(mm.x, mm.y, 0.26);
      }
    }
    if (A.jet) for (k = 0; k < A.jet.length; k++) {
      var J = A.jet[k], jx = (J.x + J.ca * J.d - J.sa * J.off) / U, jz = -(J.y + J.sa * J.d + J.ca * J.off) / U;
      if (Math.abs(jx - x) > 34 || Math.abs(jz - z) > 34) continue;
      var cp = PC3.cam && PC3.cam.position; if (cp && Math.hypot(jx - cp.x, jz - cp.z) < 3.2) continue;      // not a wing in your face
      M.draw('jet', jx, 3.3, jz, PC3.yawOf(Math.atan2(J.sa, J.ca)), 0, Math.sin(t * 6 + k) * 0.12, 1.25, null); G.addShadow(jx * U, -jz * U, 0.9);
      for (i = 1; i < 7; i++) G.glow.add(jx - J.ca * i * 0.8, 3.3, jz + J.sa * i * 0.8, 1.0 - i * 0.12, PC3.GLOW.dot, i < 3 ? PC3.COL.gold : i % 2 ? PC3.COL.red : PC3.COL.white, 0.8 - i * 0.1);
    }
    if (A.hero === 'carlos') {
      for (k = 0; k < A.c.length; k++) {
        var c = A.c[k], f = c.t / 0.5, cx = c.x / U + f * 4, cy = 0.5 + f * 11, cz = -c.y / U;
        M.draw('coffee', cx, cy, cz, t * 9, t * 7, 0, 2.2, [2, 1.6, 0.7]); G.glow.add(c.x / U, 0.1, cz, X.CARLOS.R * 2 / U, PC3.GLOW.ring, PC3.COL.gold, 0.35);
        for (i = 0; i < 7; i++) G.glow.add(cx + i * 0.2, cy + i * 0.55, cz, 1.7 - i * 0.2, PC3.GLOW.dot, i < 3 ? PC3.COL.white : PC3.COL.gold, 0.9 - i * 0.12);
      }
      var mx = A.mx / U, mz = -A.my / U, R = A.R / U, T = X.CARLOS.MOON_AT, fall = Math.max(0, 1 - A.t / T), h = fall * fall * 26 + fall * 5, sc = Math.min(2.9, R * 0.24);
      if (A.t < T + 0.12) {
        G.addShadow(A.mx, A.my, R * (0.5 + 0.5 * (1 - fall))); G.glow.add(mx, 0.12, mz, R * 2, PC3.GLOW.ring, PC3.COL.gold, 0.3 + 0.4 * (1 - fall));
        var face = Math.atan2(PC3.cam.position.x - mx, PC3.cam.position.z - mz);
        M.draw('bigmoon', mx, sc * 0.9 + h, mz, face, fall * 0.5 - 0.15, Math.sin(t * 3) * 0.08, sc, null); G.glow.add(mx, sc + h, mz, sc * 4.2, PC3.GLOW.dot, [1, 0.85, 0.4], 0.35);
        if (fall < 0.5) for (i = 0; i < 6; i++) G.glow.add(mx + Math.sin(i * 1.9) * sc * 0.6, sc * 2 + h + i * 0.8, mz + Math.cos(i * 2.3) * sc * 0.6, 2.4 - i * 0.25, PC3.GLOW.dot, PC3.COL.gold, 0.5 - i * 0.06);
      }
    }
  };
  // a big move never survives a scene change
  ['nextStage', 'end', 'startIntro'].forEach(function (n) { var f = Run[n]; if (f) Run[n] = function () { this.ultStop(false); return f.apply(this, arguments); }; });
})();
