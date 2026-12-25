// events3d.js - CITY EVENTS, below them the DARES, at the end ENDLESS LUNCH (one file: the page holds 512).
// CITY EVENTS (v0.99.96, phase 7 part 3; DECISIONS F61; docs/pb_compare/06_run.md RUN-12).
// PokéBonk's rule and why it works: now and then the whole world changes for half a minute (the sky shifts, a banner says
// what to do), it is a risk AND a present, it hits the crowd as well as you, it never overlaps a boss, and none comes
// twice in a run. Our four, out of our own world, one in each zone:
//   SODA RAIN              it pours: you run fast and skid, the snacks slip, fall over and turn FIZZY
//   PIE FIGHT              pies out of the sky on red circles: they splat you AND the snacks (STICKY)
//   JELLO QUAKE            the ground is jello: big high hops, land ON the snacks; every wobble throws them in the air
//   RUNAWAY PIGGY BANK     it runs from you and spills coins as you hit it; break it for the rest
// It ends with a present worth a share of a level (so it is always worth it, early or late).
// The Run only knows run.cityEv; every number is in tuning.js CITY3D. Tests: run.noCity = true turns them off.
window.PC3 = window.PC3 || {};
(function () {
  var S = PC.SNACK, X = S.CITY3D, U = 32, Run = PC3.Run.prototype;
  if (!X) return;
  function sfx(n, o) { if (PC3.SFX) PC3.SFX.play(n, o); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function big(e) { return e.boss || e.mini || e.giant; }
  // big + small = the banner; cave = the small line where there is no sky; over = the toast; look = a tint on the zone's own
  // time of day (always bright: Mark's daytime); fog = the sky's colour
  var EV = PC3.CITY_EVENTS = {
    rain:  { big: 'SODA RAIN!', small: 'SO SLIPPERY! SNACKS FALL OVER', cave: 'THE PIPES BURST! SNACKS FALL OVER', over: 'THE SODA RAIN IS OVER!', col: '#ff8fcd', fog: '#ff9ed2', look: { tint: [1.02, 0.96, 1.0], lift: [0.015, 0, 0.012], sat: 1.12 } },
    pies:  { big: 'PIE FIGHT!', small: 'GET OUT OF THE RED CIRCLES', over: 'THE PIE FIGHT IS OVER!', col: '#ffd98a', fog: null, look: { tint: [1.05, 1.0, 0.95], lift: [0.01, 0.005, 0], sat: 1.14 } },
    jello: { big: 'JELLO QUAKE!', small: 'JUMP HIGH! LAND ON THE SNACKS', over: 'THE GROUND IS HARD AGAIN!', col: '#8df05a', fog: '#8cf07a', look: { tint: [0.95, 1.04, 0.95], lift: [0, 0.012, 0], sat: 1.14 } },
    piggy: { big: 'RUNAWAY PIGGY BANK!', small: 'HIT IT TO SPILL ITS COINS', over: 'THE PIGGY BANK GOT AWAY!', col: '#ffc93c', fog: null, look: { tint: [1.04, 1.0, 0.94], lift: [0.01, 0.005, 0], sat: 1.08 } },
  };
  var IDS = PC3.CITY_IDS = ['rain', 'pies', 'jello', 'piggy'];

  // ---- when ----------------------------------------------------------------------
  Run.cityReset = function () {                                  // a new run: a shuffled bag, one event a zone
    var B = IDS.slice(), i, j, k; for (i = B.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); k = B[i]; B[i] = B[j]; B[j] = k; }
    this.cityBag = B; this.cityPlan();
  };
  Run.cityPlan = function () { var W = X.AT[Math.min(this.stageI || 0, X.AT.length - 1)]; this.cityAt = rnd(W[0], W[1]) * this.stageLen; };
  Run.cityFree = function () { return !this.cityEv && !this.finalFight && !this.overtime && !this.cleared && !this.swarmEv && !(this.boss && !this.boss.dead) && !(this.miniE && !this.miniE.dead) && !this.arena; };
  Run.cityTick = function (dt) {
    if (this.noCity) return;
    if (this.cityEv) { this.cityStep(dt); return; }
    if (this.cityAt === undefined || !this.cityBag) this.cityReset();
    if (!(this.cityAt >= 0) || this.t < this.cityAt) return;
    if (this.t > this.stageLen * X.LAST) { this.cityAt = -1; return; }                       // too late in this zone
    if (!this.cityFree()) { this.cityAt = this.t + X.RETRY; return; }                        // a boss or a swarm is on: a little later
    if (this.endless && !this.cityBag.length) { var at = this.cityAt; this.cityReset(); this.cityAt = at; }      // ENDLESS LUNCH: a fresh bag
    var id = this.cityBag.shift(); this.cityAt = -1; if (id) this.cityStart(id);
  };
  Run.cityStart = function (id) {
    var D = EV[id]; if (!D) return null;
    if (this.cityEv) this.cityStop();
    var A = this.cityEv = { id: id, D: D, t: 0, T: X.SEC[id], n: 0, k: (X.TIER || [1])[(PC3.tier || 1) - 1] || 1 }, cave = this.stageId === 'under';
    if (id === 'piggy' && !this.piggySpawn(A)) { this.cityEv = null; this.cityAt = this.t + X.RETRY; this.cityBag.unshift(id); return null; }
    this.cityLook(A); this.hud.banner(D.big, cave && D.cave ? D.cave : D.small, D.col); sfx('cityon'); this.shake = Math.max(this.shake, 0.3);
    var gl = this.gfx.glow, c = BABYLON.Color3.FromHexString(D.col), rgb = A.rgb = [c.r, c.g, c.b];
    var dim = A.dim = rgb.map(function (v) { return v * 0.3; });      // (light adds up: a big ring at full strength washes the screen white)
    for (var i = 0; i < 2; i++) gl.burst(this.px / U, 0.2, -this.py / U, 0.8, 9 + i * 5, 0.6 + i * 0.15, PC3.GLOW.ring, dim);
    if (id === 'rain') { this._slX = this._slY = 0; A.fresh = true; rainMesh(true); }
    if (id === 'jello') { this.gravK = X.JELLO.GRAV; A.next = 0.9; }
    if (id === 'pies') A.next = 1.2;
    return A;
  };
  // the sky + the picture lean toward the event's colour over a couple of seconds, then back to the zone's time of day
  Run.cityLook = function (A) {
    var L = (S.ZONES3D && S.ZONES3D.LOOKS && S.ZONES3D.LOOKS[this.endless ? (this.stageI || 0) % S.ZONES3D.LOOKS.length : Math.min(this.stageI || 0, S.ZONES3D.LOOKS.length - 1)]) || { tint: [1, 1, 1], lift: [0, 0, 0], sat: 1, vig: 0 }, Q = A.D.look;
    if (PC3.Post && PC3.Post.on) PC3.Post.grade({ tint: L.tint.map(function (v, i) { return v * Q.tint[i]; }), lift: L.lift.map(function (v, i) { return v + Q.lift[i]; }), sat: (L.sat || 1) * Q.sat, vig: L.vig }, X.BLEND);
    var sc = PC3.scene; if (sc && A.D.fog && this.stageId !== 'under') { A.f0 = sc.fogColor.clone(); A.f1 = BABYLON.Color3.Lerp(A.f0, BABYLON.Color3.FromHexString(A.D.fog), X.FOG); }
  };
  // stop at once (a new zone, the end of the run): no present, everything put back
  Run.cityStop = function () {
    var A = this.cityEv, self = this; if (!A) return; this.cityEv = null; this.gravK = 1; rainMesh(false);
    (this.enemies || []).forEach(function (e) { e.evY = 0; e.evV = 0; e.evSq = 0; if (e.piggy) { e.dead = true; } }); this.cityPig = null;
    if (this.zones) for (var i = this.zones.length - 1; i >= 0; i--) if (this.zones[i].city) { this.gfx.freeDecal(this.zones[i].dEdge); this.gfx.freeDecal(this.zones[i].dFill); this.zones.splice(i, 1); }
    (this.cityGoo || []).forEach(function (g) { self.gfx.freeDecal(g.d); }); this.cityGoo = [];
    this.zoneLook(this.stageI || 0, X.BLEND);
  };
  // it ran its time (or the piggy bank broke): the present
  Run.cityDone = function (A, won) {
    this.cityStop();
    if (A.id === 'piggy' && !won) { this.hud.toast(A.D.over, A.D.col); return; }
    var n = 8, v = this.xpNext * X.XP_SHARE / n / ((S.ARCADE3D && S.ARCADE3D.XP_MULT) || 1), i, a; for (i = 0; i < n; i++) { a = i / n * 6.283; this.dropGem(this.px + Math.cos(a) * 70, this.py + Math.sin(a) * 70, v); this.gems[this.gems.length - 1].fly = true; }
    if (A.id !== 'piggy') this.addGold(X.GOLD * ((this.stageI || 0) + 1));
    this.hud.toast(won ? 'YOU BROKE THE PIGGY BANK!' : A.D.over + ' +XP', '#a8e04a'); sfx('fanfare'); this.goal && this.goal('events');
  };
  Run.cityStep = function (dt) {
    var A = this.cityEv, k = Math.min(1, A.t / X.BLEND); A.t += dt;
    if (A.f1 && k < 1 && PC3.scene) { var q = BABYLON.Color3.Lerp(A.f0, A.f1, k); PC3.scene.fogColor = q; PC3.scene.clearColor = new BABYLON.Color4(q.r, q.g, q.b, 1); }
    STEP[A.id].call(this, A, dt);
    if (this.cityEv === A && A.t >= A.T) this.cityDone(A, false);
  };
  // damage from the sky: it is yours (their drops too), but carries no flavor of a weapon and never sizes the next boss
  Run.cityHit = function (e, d, nx, ny) { var fw = this._fw; this._fw = ''; this._noMeter = true; this._wc = -1; this.hit(e, d, nx || 0, ny || 0); this._noMeter = false; this._wc = 0; this._fw = fw; };

  var STEP = {
    // SODA RAIN: every moment a few snacks slip: a hop, flat on the floor, FIZZY
    rain: function (A, dt) {
      var R = X.RAIN, L = this.enemies, n, e, self = this; A.sl = (A.sl || 0) + dt; A.snd = (A.snd || 0) - dt;
      if (A.snd <= 0) { A.snd = 0.85; sfx('sodarain'); }
      if (A.sl < 0.12) return; var p = R.SLIP * A.sl; A.sl = 0;
      for (n = 0; n < L.length; n++) { e = L[n]; if (e.dead || e.spawnT > 0 || e.beh === 'fly' || e.beh === 'roll' || big(e) || e.holdT > 0 || Math.random() > p) continue; self.citySlip(e); }
    },
    pies: function (A, dt) {
      var P = X.PIES, self = this; A.next -= dt;
      while (A.next <= 0) { A.next += (P.EVERY[0] + (P.EVERY[1] - P.EVERY[0]) * Math.min(1, A.t / A.T)) / A.k; if (A.T - A.t > P.FUSE) this.cityPie(); }
      for (var i = (this.cityGoo || []).length - 1; i >= 0; i--) { var g = this.cityGoo[i]; g.t -= dt; if (g.t <= 0) { self.gfx.freeDecal(g.d); this.cityGoo.splice(i, 1); } else if (g.t < 0.6) self.gfx.placeDecal(g.d, g.x, g.y, g.r, g.t / 0.6 * 0.9); }
    },
    // JELLO QUAKE: a wobble every few seconds throws every snack on the ground into the air
    jello: function (A, dt) {
      var J = X.JELLO, L = this.enemies, i, e; A.next -= dt; this.gravK = J.GRAV;
      if (A.next <= 0) {
        A.next = J.WAVE; sfx('boing', { rate: 0.8, exact: true }); this.shake = Math.max(this.shake, 0.28); var gl = this.gfx.glow;
        for (i = 0; i < 3; i++) gl.burst(this.px / U, 0.15, -this.py / U, 1 + i * 1.5, 9 + i * 4, 0.8 + i * 0.12, PC3.GLOW.ring, i % 2 ? [0.32, 0.16, 0.26] : A.dim);
        for (i = 0; i < L.length; i++) { e = L[i]; if (e.dead || e.spawnT > 0 || e.beh === 'fly' || e.beh === 'roll' || e.mini) continue; if (Math.abs(e.x - this.px) > J.REACH || Math.abs(e.y - this.py) > J.REACH) continue; e.evV = rnd(J.TOSS[0], J.TOSS[1]) * (e.giant ? 0.6 : 1); e.evY = Math.max(0.01, e.evY || 0); e.holdT = Math.max(e.holdT || 0, 2 * e.evV / J.G); }
      }
      for (i = 0; i < L.length; i++) { e = L[i]; if (!(e.evY > 0)) { if (e.evSq > 0) e.evSq = Math.max(0, e.evSq - dt * 2.5); continue; } e.evV -= J.G * dt; e.evY += e.evV * dt; if (e.evY <= 0) { e.evY = 0; e.evV = 0; e.evSq = 0.5; } }
    },
    piggy: function (A) { var e = this.cityPig; if (!e || e.dead) { if (this.cityEv === A) this.cityDone(A, true); } },
  };

  // ---- SODA RAIN ----
  Run.citySlip = function (e) {
    e.holdT = Math.max(e.holdT || 0, X.RAIN.DOWN); e.hopT = 0.38; e.hopFrom = 0; e.slipT = X.RAIN.DOWN; e.kx += Math.cos(e.ang) * 150; e.ky += Math.sin(e.ang) * 150;
    if (this.flavorSet) this.flavorSet(e, 'fizzy', 0);
    if (Math.abs(e.x - this.px) < 330 && Math.abs(e.y - this.py) < 330) { sfx('boing', { x: e.x, y: e.y, rate: 1.7 }); this.gfx.glow.burst(e.x / U, 0.15, -e.y / U, 0.3, 1.8, 0.3, PC3.GLOW.ring, [1, 0.6, 0.85]); }
  };
  // how you move while it rains: your speed eases toward where you steer, so you skid (a slide is still a slide)
  Run.cityMove = function (vx, vy, dt) {
    var A = this.cityEv; if (!A || A.id !== 'rain') return null;
    if (A.fresh || this.slideT > 0) { A.fresh = false; this._slX = vx; this._slY = vy; return null; }
    var k = Math.min(1, dt * X.RAIN.GRIP); this._slX += (vx - this._slX) * k; this._slY += (vy - this._slY) * k; return [this._slX, this._slY];
  };
  // the rain: two meshes of streaks on a grid, scrolled down (nothing to work out per drop)
  var RM = null, TILE = 26, HIGH = 11;
  function rainMesh(on) {
    if (!on) { if (RM) RM.setEnabled(false); return; }
    if (!RM && PC3.scene) {
      var p = [], ix = [], c = [], N = X.RAIN.STREAKS, i, tx, tz, ty, q; var D = []; for (i = 0; i < N; i++) D.push([rnd(0, TILE), rnd(0, HIGH), rnd(0, TILE), rnd(0.5, 1.3), Math.random()]);
      for (tx = 0; tx < 2; tx++) for (tz = 0; tz < 2; tz++) for (ty = 0; ty < 2; ty++) D.forEach(function (d) {
        for (q = 0; q < 2; q++) { var x = d[0] + tx * TILE, y = d[1] + ty * HIGH, z = d[2] + tz * TILE, w = 0.032, b = p.length / 3, ax = q ? 0 : w, az = q ? w : 0, C = d[4] < 0.45 ? [1, 0.2, 0.6] : d[4] < 0.75 ? [1, 0.5, 0.78] : [1, 1, 1];
          p.push(x - ax, y, z - az, x + ax, y, z + az, x + ax, y + d[3], z + az, x - ax, y + d[3], z - az); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); for (var v = 0; v < 4; v++) c.push(C[0], C[1], C[2], v < 2 ? 1 : 0.25); }
      });
      RM = new BABYLON.Mesh('holoSoda', PC3.scene); var vd = new BABYLON.VertexData(); vd.positions = p; vd.indices = ix; vd.colors = c; vd.applyToMesh(RM); RM.hasVertexAlpha = true;
      var m = new BABYLON.StandardMaterial('sodaM', PC3.scene); m.disableLighting = true; m.emissiveColor = new BABYLON.Color3(1, 1, 1); m.backFaceCulling = false; RM.material = m; RM.isPickable = false; RM.alwaysSelectAsActiveMesh = true;
    }
    if (RM) RM.setEnabled(true);
  }
  PC3.cityRain = function () { return RM; };

  // ---- PIE FIGHT ----
  Run.cityPie = function (x, y) {
    var P = X.PIES, me = x === undefined && Math.random() < P.AT_YOU, L = this.enemies, tries, e;
    if (x === undefined) {
      x = this.px + (me ? rnd(-20, 20) : rnd(-360, 360)); y = this.py + (me ? rnd(-20, 20) : rnd(-360, 360));
      if (!me) for (tries = 0; tries < 6 && L.length; tries++) { e = L[(Math.random() * L.length) | 0]; if (e && !e.dead && Math.abs(e.x - this.px) < 460 && Math.abs(e.y - this.py) < 460) { x = e.x; y = e.y; break; } }
    }
    this.cityEv && this.cityEv.n++;
    return this.zone({ shape: 'circle', x: x, y: y, r: P.R, T: P.FUSE, noHit: true, city: true, drop: 'pie', follow: me ? 0.3 : 0, done: this.citySplat });
  };
  Run.citySplat = function (z) {
    var P = X.PIES, self = this, gl = this.gfx.glow, d = this.gfx.decal('zfill'), i, a, dx = this.px - z.x, dy = this.py - z.y;
    d.mat.emissiveColor.set(1, 0.96, 0.88); this.gfx.placeDecal(d, z.x, z.y, z.r * 0.9, 0.9); (this.cityGoo = this.cityGoo || []).push({ d: d, x: z.x, y: z.y, r: z.r * 0.9, t: 1.8 }); if (this.cityGoo.length > 14) this.gfx.freeDecal(this.cityGoo.shift().d);
    gl.burst(z.x / U, 0.4, -z.y / U, 0.7, z.r / U * 2.6, 0.3, PC3.GLOW.ring, PC3.COL.cream);
    for (i = 0; i < 6; i++) { a = i / 6 * 6.283; gl.burst((z.x + Math.cos(a) * z.r * 0.6) / U, 0.6, -(z.y + Math.sin(a) * z.r * 0.6) / U, 0.4, 1.5, 0.35, PC3.GLOW.dot, i % 2 ? PC3.COL.cream : [1, 0.75, 0.4]); }
    this.crumbs(z.x, z.y, 0.4, 'pie', 6); if (this.t - (this._pieS || -9) > 0.07) { this._pieS = this.t; this.bsfx('splat', z.x, z.y, 1); }
    this.near(z.x, z.y, z.r + 30, function (e) { var ex = e.x - z.x, ey = e.y - z.y, l = Math.sqrt(ex * ex + ey * ey) || 1; if (e.dead || l > z.r + e.r) return; if (self.flavorSet) self.flavorSet(e, 'sticky', 0); self.cityHit(e, e.maxHp * (big(e) ? P.BIG : e.elite || e.rank || e.armor ? P.TOUGH : P.SNACK), ex / l, ey / l); });
    if (this.smashPots) this.smashPots(z.x, z.y, z.r);
    if (dx * dx + dy * dy < (z.r + 6) * (z.r + 6) && this.alt - this.floorY < 1.6) { var hp = this.hp; this.hurt(Math.min(this.maxHp * P.CAP, P.DMG * (this.dirDmg ? this.dirDmg() : 1))); if (this.hp < hp) { this.stickyT = Math.max(this.stickyT || 0, 1.1); this.shake = Math.max(this.shake, 0.35); } }
  };

  // ---- JELLO QUAKE: run3d calls this when you touch down (v = how fast, units a second)
  Run.cityLand = function (v) {
    var A = this.cityEv, J = X.JELLO; if (!A || A.id !== 'jello' || v < J.MIN || this.t - (A.last || -9) < 0.2) return;
    A.last = this.t; var f = Math.min(1, (v - J.MIN) / (J.MAX - J.MIN)), R = J.R[0] + (J.R[1] - J.R[0]) * f, K = J.K[0] + (J.K[1] - J.K[0]) * f, self = this, ref = this.ultRef ? this.ultRef() : 20, gl = this.gfx.glow, x = this.px / U, z = -this.py / U, n = 0;
    this.near(this.px, this.py, R + 30, function (e) { var ex = e.x - self.px, ey = e.y - self.py, l = Math.sqrt(ex * ex + ey * ey) || 1; if (e.dead || l > R + e.r) return; n++; self.cityHit(e, ref * K * (big(e) || e.elite || e.rank || e.armor ? 0.5 : 1), ex / l * 1.6, ey / l * 1.6); });
    gl.burst(x, this.floorY + 0.15, z, 0.6, R / U * 2.4, 0.36, PC3.GLOW.ring, A.rgb); gl.burst(x, this.floorY + 0.2, z, 0.4, R / U * 1.6, 0.3, PC3.GLOW.ring, [1, 0.6, 0.85]);
    sfx('boing', { rate: 1.25 - f * 0.45, exact: true }); if (n) { this.shake = Math.max(this.shake, 0.2 + f * 0.25); if (f > 0.5) sfx('stomp'); } if (this.smashPots) this.smashPots(this.px, this.py, R);
  };

  // ---- RUNAWAY PIGGY BANK ----
  Run.piggySpawn = function (A) {
    var P = X.PIGGY, tr, a, x, y, def = { key: 'piggy', hp: 10, spd: 100, dmg: 0, r: 25, h: 1.6, xp: 0, kb: 0, scaleK: 1, noSwarm: true };
    for (tr = 0; tr < 24; tr++) { a = tr < 10 ? this.spawnAngle() : Math.random() * 6.283; x = this.px + Math.cos(a) * P.START; y = this.py + Math.sin(a) * P.START; if (!this.validSpot(x, y, 24)) continue;
      var e = this.addEnemy(def, x, y); e.piggy = e.giant = true; e.hp = e.maxHp = Math.round(Math.max((this.ultRef ? this.ultRef() : 20) * P.HP, (this.dpsNow ? this.dpsNow() || 0 : 0) * P.SEC_OF_DAMAGE)); e.paid = 0; e.ang = Math.atan2(y - this.py, x - this.px); e.side = Math.random() < 0.5 ? 1 : -1; this.cityPig = e; return e; }
    return null;
  };
  // it runs: away from you, weaving; far enough off it stops, turns round and waits for you
  Run.piggyStep = function (e, dt, frozen) {
    var P = X.PIGGY, dx = e.x - this.px, dy = e.y - this.py, d = Math.sqrt(dx * dx + dy * dy) || 1, i;
    while (e.paid < P.COINS && e.paid < (1 - e.hp / e.maxHp) * P.COINS) { e.paid++; i = Math.random() * 6.283; this.dropCoin(e.x + Math.cos(i) * rnd(14, 40), e.y + Math.sin(i) * rnd(14, 40), 1); if (this.t - (e.snd || -9) > 0.12) { e.snd = this.t; sfx('coin', { x: e.x, y: e.y }); } }
    if (e.flash > 0) e.flash -= dt; if (e.slowT > 0) e.slowT -= dt; if (e.holdT > 0) { e.holdT = Math.min(e.holdT, 0.4) - dt; return; } if (frozen) return;
    e.oink = (e.oink === undefined ? 0.6 : e.oink) - dt; if (e.oink <= 0) { e.oink = rnd(1.6, 3); sfx('oink', { x: e.x, y: e.y }); }
    e.run = d < P.FAR ? 1 : d > P.WAIT ? 0 : e.run === undefined ? 1 : e.run;
    if (!e.run) { e.ang = Math.atan2(-dy, -dx); e.ph += dt * 4; return; }
    if (e.turnT > 0) e.turnT -= dt;
    var a = Math.atan2(dy, dx) + Math.sin(this.t * 2.3) * 0.55 + (e.turnT > 0 ? e.side * 1.5 : 0), sp = PC.PLAYER.SPEED * ((S.ARCADE3D && S.ARCADE3D.MOVE_MULT) || 1) * P.SPEED * (e.slowT > 0 ? 0.7 : 1), nx = e.x + Math.cos(a) * sp * dt, ny = e.y + Math.sin(a) * sp * dt, r = PC.resolveCircle(nx, ny, e.r * 0.8), M = PC3.District && PC3.District.map && PC3.District.map(), sh = M && M.shore && M.shore(r.x, r.y, 170);
    if (sh) r = sh; if (dt > 0 && !(e.turnT > 0) && Math.abs(r.x - e.x) + Math.abs(r.y - e.y) < sp * dt * 0.5) { e.turnT = 0.7; e.side = -e.side; }
    e.x = r.x; e.y = r.y; e.ang = a; e.ph += dt * 16;
  };
  Run.drawPiggy = function (e, dt, t) {
    var M = this.models, G = this.gfx, x = e.x / U, z = -e.y / U, yaw = PC3.yawOf(e.ang), hop = e.run ? Math.abs(Math.sin(e.ph)) * 0.2 : 0, y = hop + (e.evY || 0) - (e.spawnT > 0 ? e.spawnT * 2 : 0), rl = e.run ? Math.sin(e.ph) * 0.16 : Math.sin(e.ph) * 0.08, c = Math.cos(yaw), s = Math.sin(yaw), i;
    var col = e.flash > 0 ? [1.6, 1.5, 1.2] : null; var Z = 1.6; M.draw('piggy', x, y + 0.3, z, yaw, e.run ? 0.1 : 0, rl, Z, col); M.draw('coin', x, y + 2.75 + Math.sin(t * 4) * 0.12, z, t * 4, 0, 0, 2.4, null);
    for (i = 0; i < 4; i++) { var lx = (i % 2 ? 1 : -1) * 0.35, lz = (i < 2 ? 1 : -1) * 0.38; M.draw('piggyleg', x + lx * c + lz * s, y + 0.5, z - lx * s + lz * c, yaw, e.run ? Math.sin(e.ph + (i === 0 || i === 3 ? 0 : 3.14)) * 0.9 : 0, 0, Z, col); }
    G.addShadow(e.x, e.y, 0.95); if (Math.random() < dt * 9) G.glow.burst(x + rnd(-0.5, 0.5), y + rnd(0.4, 1.3), z + rnd(-0.5, 0.5), 0.35, 0.05, 0.5, PC3.GLOW.star, PC3.COL.gold); G.glow.add(x, 0.1, z, 1.9 + Math.sin(t * 5) * 0.2, PC3.GLOW.ring, PC3.COL.gold, 0.55);
  };

  // ---- the Run listens ------------------------------------------------------------
  (function () {
    function wrap(n, f) { var o = Run[n]; if (o) Run[n] = function () { return f.call(this, o, arguments); }; }
    wrap('director', function (o, a) { this.cityTick(a[0]); return o.apply(this, a); });
    wrap('nextStage', function (o, a) { this.cityStop(); var r = o.apply(this, a); this.cityPlan(); return r; });
    wrap('startIntro', function (o, a) { if (!a[0]) { this.cityStop(); this.cityAt = undefined; } return o.apply(this, a); });
    wrap('setStage', function (o, a) { this.cityStop(); return o.apply(this, a); });
    wrap('finishEnd', function (o, a) { this.cityStop(); return o.apply(this, a); });
    wrap('clear', function (o, a) { this.cityStop(); return o.apply(this, a); });
    wrap('kill', function (o, a) {
      var e = a[0]; if (!e.piggy || e.dead) return o.apply(this, a);
      var P = X.PIGGY, n = P.COINS - e.paid + P.BONUS, i, q; e.dead = true; this.cityPig = null;                    // not a snack: it breaks, it is not eaten
      for (i = 0; i < n; i++) { q = i / n * 6.283 * 2.4; this.dropCoin(e.x + Math.cos(q) * rnd(10, 90), e.y + Math.sin(q) * rnd(10, 90), 1); }
      this.crumbs(e.x, e.y, 0.8, 'piggy', 18); this.hitStop = 0.1; this.shake = Math.max(this.shake, 0.45); sfx('pot', { x: e.x, y: e.y }); sfx('pay');
      this.gfx.glow.burst(e.x / U, 0.6, -e.y / U, 0.6, 6, 0.5, PC3.GLOW.ring, PC3.COL.gold); this.gfx.glow.burst(e.x / U, 1, -e.y / U, 1.2, 4, 0.4, PC3.GLOW.star, PC3.COL.gold);
    });
    wrap('drawPowers', function (o, a) {
      o.apply(this, a); var A = this.cityEv, t = a[0], i; if (!A) return;
      var g = this.gfx.glow, x = this.px / U, z = -this.py / U, L = this.enemies;
      if (A.id === 'rain' && RM) {
        var gy = PC3.groundU ? PC3.groundU(x, z) : 0; RM.position.set(Math.floor((x - TILE / 2) / TILE) * TILE, gy - (A.t * X.RAIN.FALL) % HIGH, Math.floor((z - TILE / 2) / TILE) * TILE);
        if (this.state === 'play') for (i = 0; i < 2; i++) if (Math.random() < 0.5) g.burst(x + rnd(-8, 8), 0.06, z + rnd(-8, 8), 0.15, 0.9, 0.3, PC3.GLOW.ring, [1, 0.72, 0.88]);
        for (i = 0; i < L.length; i++) { var e = L[i]; if (!(e.holdT > 0)) e.slipT = 0; if (e.dead || !(e.slipT > 0) || Math.abs(e.x - this.px) > 420 || Math.abs(e.y - this.py) > 420) continue; for (var s = 0; s < 2; s++) { var sa = t * 7 + s * 3.14 + e.id; g.add(e.x / U + Math.cos(sa) * 0.35, e.hU * 0.62 + 0.25, -e.y / U + Math.sin(sa) * 0.35, 0.32, PC3.GLOW.star, PC3.COL.gold, 0.95); } }
      }
      if (A.id === 'jello') for (i = 0; i < 2; i++) { var w = (t * 0.55 + i * 0.5) % 1; g.add(x, 0.07, z, 2 + w * 9, PC3.GLOW.ring, i ? [1, 0.55, 0.8] : A.rgb, (1 - w) * 0.35); }
    });
  })();
})();

// ================= DARES (v0.99.97, DECISIONS F62; docs/pb_compare/06_run.md RUN-4.04) =================
// PokéBonk asks right before the hard part: want it harder? Every "yes" is a prize, and "no" is always fine. It works
// because YOU chose it: a hard fight feels brave, not unfair. Ours come up as you step into a portal:
//   into the next ZONE     harder snacks until that zone's portal opens, a CHEST for each dare
//   to the KING            a harder King, GOLD for each dare (you win the run right after, so a chest would be wasted)
// run.dare = { m: {id: true}, ids, king, on }. Numbers: tuning.js DARE3D. Tests + bots: run.noDare = true.
(function () {
  var S = PC.SNACK, X = S.DARE3D, U = 32, Run = PC3.Run.prototype;
  if (!X) return;
  function pct(k) { return Math.round((k - 1) * 100); }
  function clock() { var F = S.FAIR3D || {}, L = F.KING_SEC || [60]; return Math.round(L[L.length - 1] * X.CLOCK / 5) * 5; }
  var D = PC3.DARES = {
    crowd:  { name: 'BIG CROWD', icon: 'still_d1_popcorn', line: 'A third more snacks' },
    tough:  { name: 'TOUGH SNACKS', icon: 'icon_passive_coat', line: 'Snacks have ' + pct(X.TOUGH) + '% more health' },
    fast:   { name: 'SPEEDY SNACKS', icon: 'icon_passive_shoes', line: 'Snacks run ' + pct(X.FAST) + '% faster' },
    hits:   { name: 'HARD HITTERS', icon: 'icon_weapon_haymaker', line: 'Snacks hit ' + pct(X.HITS) + '% harder' },
    roll:   { name: 'ROLLING TROUBLE', icon: 'still_d3_donut', line: 'Rolling snacks charge at you again and again' },
    quick:  { king: true, name: 'NO REST', icon: 'icon_passive_fan', line: 'The King attacks much more often' },
    big:    { king: true, name: 'EXTRA LARGE KING', icon: 'icon_passive_growth', line: 'The King has a third more health' },
    strong: { king: true, name: 'STRONG KING', icon: 'icon_weapon_haymaker', line: 'The King hits ' + pct(X.STRONG) + '% harder' },
    party:  { king: true, name: 'SNACK PARTY', icon: 'still_d1_fry', line: 'Snacks keep joining the fight' },
    clock:  { king: true, name: 'BEAT THE CLOCK', icon: 'icon_passive_slowcooker', line: 'Beat the King in ' + clock() + ' seconds' },
    rocks:  { king: true, name: 'FALLING ROCKS', icon: 'icon_weapon_strike', line: 'Rocks fall during the whole fight' },
  };
  Run.dareOffer = function (king) {
    var L = Object.keys(D).filter(function (k) { return !!D[k].king === !!king; }), o = []; while (o.length < X.OFFER && L.length) o.push(L.splice(Math.floor(Math.random() * L.length), 1)[0]); return o;
  };
  Run.dareOn = function (id) { var A = this.dare; return !!(A && A.on && A.m[id]); };
  Run.dareTake = function (ids, king) { if (!ids.length) { this.dare = null; return; } var m = {}; ids.forEach(function (k) { m[k] = true; }); this.dare = { m: m, ids: ids, king: !!king, on: false, lost: 0, t: 0 }; };
  function gold() { return Math.round(X.GOLD * ((S.TIERS3D || [])[(PC3.tier || 1) - 1] || { gold: 1 }).gold); }
  PC3.dareGold = gold;
  function wrap(n, f) { var o = Run[n]; if (o) Run[n] = function () { return f.call(this, o, arguments); }; }

  // the question, once per portal
  wrap('enterPortal', function (o, a) {
    var P = this.portal, king = !(P && P.next), self = this, go = a;
    if (this.noDare || !P || P.asked || this.state !== 'play') return o.apply(this, a);
    P.asked = true; this.state = 'cards'; this.moveAmt = 0;
    this.hud.dareWindow(this.dareOffer(king), king, function (ids) { self.hud.closeCards(); self.state = 'play'; self.dareTake(ids, king); if (ids.length && PC3.SFX) PC3.SFX.play('challenge'); o.apply(self, go); });
  });
  wrap('nextStage', function (o, a) { var A = this.dare; if (A && A.on) this.dare = A = null; var r = o.apply(this, a); if (A && !A.king) { A.on = true; A.roll = X.ROLL_EVERY * 0.6; } return r; });
  wrap('startIntro', function (o, a) { if (!a[0]) this.dare = null; return o.apply(this, a); });
  // a zone's dares are won when its portal opens
  wrap('openPortal', function (o, a) {
    var r = o.apply(this, a), A = this.dare, n, i, k, x, y, an; if (!A || !A.on || A.king) return r;
    A.on = false; n = A.ids.length;
    for (i = 0; i < n; i++) { for (k = 0; k < 14; k++) { an = (i / n + k * 0.13) * 6.283; x = this.px + Math.cos(an) * 95; y = this.py + Math.sin(an) * 95; if (this.validSpot(x, y, 18)) break; } this.dropChest(x, y, 'item'); this.gfx.glow.burst(x / U, 0.2, -y / U, 0.4, 4, 0.6, PC3.GLOW.ring, PC3.COL.gold); }
    this.hud.toast(n > 1 ? n + ' DARES DONE! ' + n + ' CHESTS!' : 'DARE DONE! A CHEST FOR YOU!', '#a8e04a'); this.dare = null; if (this.goal) this.goal('dares', n); return r;
  });

  // ---- what they do: the zone ----
  wrap('dirCrowd', function (o, a) { return o.apply(this, a) * (this.dareOn('crowd') ? X.CROWD : 1); });
  wrap('addEnemy', function (o, a) {
    var e = o.apply(this, a); if (!e || !this.dare || !this.dare.on || e.key === 'piggy') return e;
    if (this.dareOn('tough')) e.hp = e.maxHp = Math.round(e.maxHp * X.TOUGH); if (this.dareOn('fast')) e.spd *= X.FAST; if (this.dareOn('hits')) e.dmg *= X.HITS; return e;
  });
  wrap('director', function (o, a) {
    var A = this.dare, dt = a[0]; if (A && A.on) { if (A.king) this.dareKing(A, dt); else if (A.m.roll && !this.overtime && (A.roll -= dt) <= 0) { A.roll = X.ROLL_EVERY; this.spawnRollers(); } }
    return o.apply(this, a);
  });
  // ---- the King ----
  wrap('spawnBoss', function (o, a) {
    var r = o.apply(this, a), B = this.boss, A = this.dare; if (!a[1] || !A || !A.king || !B) return r;
    A.on = true; if (A.m.big) { B.hp = B.maxHp = Math.round(B.maxHp * X.BIG); B.sc *= 1.12; B.hU *= 1.12; } if (A.m.strong) B.dmg = Math.round(B.dmg * X.STRONG); if (A.m.quick) B.impTold = true; if (A.m.clock) A.left = clock(); A.party = 5; A.rock = 6;
    return r;
  });
  wrap('bossImp', function (o, a) { return o.apply(this, a) + (this.dareOn('quick') && a[0] && a[0].king ? X.QUICK : 0); });
  wrap('punish', function (o, a) {
    if (!this.dareOn('strong')) return o.apply(this, a);
    var RB = S.BOSSRULES3D, c = RB && RB.HIT_CAP; a = Array.prototype.slice.call(a); a[0] *= X.STRONG; if (RB) RB.HIT_CAP = c * X.STRONG; try { return o.apply(this, a); } finally { if (RB) RB.HIT_CAP = c; }
  });
  Run.dareKing = function (A, dt) {
    var B = this.boss, R = this.arena, i, an; if (!B || B.dead || !R) return;
    if (A.m.clock && !A.late) { A.left -= dt; if (A.left <= 0) { A.late = true; A.lost++; this.hud.toast('TOO SLOW! THAT DARE IS LOST', '#ff9d3b'); } }
    if (A.m.party && (A.party -= dt) <= 0) {
      A.party = X.PARTY_EVERY; for (i = 0; i < X.PARTY_N && this.enemies.length < X.PARTY_MAX; i++) { an = Math.random() * 6.283; this.addEnemy(this.makeDef(Math.floor(Math.random() * 3), false), R.x + Math.cos(an) * R.R * 0.85, R.y + Math.sin(an) * R.R * 0.85); }
    }
    if (A.m.rocks && !(B.phase >= 3) && (A.rock -= dt) <= 0) {
      A.rock = X.ROCKS_EVERY; for (i = 0; i < X.ROCKS_N; i++) { an = Math.random() * 6.283; var d = i ? 60 + Math.random() * 140 : Math.random() * 40; this.zone({ keep: true, shape: 'circle', x: this.px + Math.cos(an) * d, y: this.py + Math.sin(an) * d, r: 48, T: 1.05 + i * 0.12, dmg: 14, kb: 380, fx: 'slam' }); }
    }
  };
  // the clock rides on the King's own name plate (nothing new on a phone's screen)
  wrap('updateBoss', function (o, a) {
    var r = o.apply(this, a), A = this.dare, B = this.boss; if (A && A.on && A.m.clock && !A.late && B && B.king && this.hud.bossName) { var s = Math.max(0, Math.ceil(A.left)); this.hud.bossName.textContent = B.name + '  ' + Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + s % 60; } return r;
  });
  wrap('bossDown', function (o, a) {
    var B = a[0], A = this.dare, r = o.apply(this, a), n; if (!B.king || !A || !A.on || !A.king) return r;
    A.on = false; n = A.ids.length - A.lost; this.dare = null; if (n < 1) return r;
    if (this.endless) {                                          // lunch goes on: chests are worth more than gold here
      var AR = this.arena; for (var i = 0; i < n; i++) { var an = i / n * 6.283 + 0.5, cx = B.x + Math.cos(an) * 90, cy = B.y + Math.sin(an) * 90, ax = AR ? cx - AR.x : 0, ay = AR ? cy - AR.y : 0, ad = Math.sqrt(ax * ax + ay * ay), am = AR ? AR.R - 50 : 1e9; if (ad > am) { cx = AR.x + ax / ad * am; cy = AR.y + ay / ad * am; } this.dropChest(cx, cy, 'item'); }      // v1.0.8 never outside the ring (you cannot step out to fetch it)
      this.hud.toast((n > 1 ? n + ' DARES' : 'DARE') + ' WON! ' + (n > 1 ? n + ' CHESTS!' : 'A CHEST!'), '#a8e04a'); if (this.goal) this.goal('dares', n); return r;
    }
    var g = this.gold; this.addGold(X.GOLD * n); this.hud.toast((n > 1 ? n + ' DARES' : 'DARE') + ' WON! +' + (this.gold - g) + ' GOLD', '#ffc93c'); if (this.goal) this.goal('dares', n); return r;
  });

  // ---- the window: tap the ones you dare, then the big key ----
  PC3.Hud.prototype.dareWindow = function (ids, king, done) {
    var self = this, H = PC3.HudKit, o = this.overlay, on = {}, B = [], go, END = !!(PC3.game && PC3.game.endless), money = king && !END; o.innerHTML = ''; o.style.display = 'flex';
    var body = H.panelIn(o, 'DARES', 'min(96vw, 860px)'); if (body._panel) body._panel.classList.add('ui-open');
    H.titleOf(body, 'FEELING BRAVE?', 'white').classList.add('rib');
    H.el('div', 'h-fnote top', body, king ? 'Make the King harder? You win ' + (END ? 'a chest' : 'gold') + ' for each dare!' : 'Make the next ' + (END ? 'course' : 'zone') + ' harder? You win a chest for each dare!');
    var list = H.el('div', 'h-cards h-dare', body); if (PC3.UI) PC3.UI.sfx('uiOpen');
    function n() { return ids.filter(function (k) { return on[k]; }).length; }
    function paint() { var c = n(); ids.forEach(function (k, i) { B[i].classList.toggle('on', !!on[k]); }); go.textContent = c ? 'TAKE ' + c + (c > 1 ? ' DARES!' : ' DARE!') : 'NO DARES'; go.className = 'h-btn' + (c ? ' main' : ''); }
    function flip(i) { var k = ids[i]; if (!k) return; on[k] = !on[k]; if (PC3.UI) PC3.UI.sfx('uiToggle'); paint(); }
    function ok() { if (self.locked() || !self._ok) return; self._ok = self._pick = null; if (PC3.UI) PC3.UI.sfx('uiClick'); done(ids.filter(function (k) { return on[k]; })); }
    ids.forEach(function (k, i) {
      var q = D[k], b = H.el('button', 'h-card dr', list, '<div class="cb"><img src="' + H.art(q.icon) + '"><span class="tick">&#10003;</span></div><div class="ct"><div class="cn">' + q.name + '</div><div class="cd">' + q.line + '</div><div class="pz"><img src="' + H.art(money ? 'item_piggy' : 'pickup_chest_1') + '">+' + (money ? gold() + ' GOLD' : '1 CHEST') + '</div></div><span class="ck">' + (i + 1) + '</span>');
      b.style.animationDelay = (i * 0.05) + 's'; b.addEventListener('click', function (e) { e.stopPropagation(); if (!self.locked()) flip(i); }); B.push(b);
    });
    go = H.el('button', 'h-btn', H.el('div', 'h-darego', body)); go.addEventListener('click', function (e) { e.stopPropagation(); ok(); });
    this._pick = flip; this._ok = ok; paint(); this.lockInput(list); this.fitWin();
  };
})();

// ================= ENDLESS LUNCH (v0.99.98, DECISIONS F65; docs/pb_compare/ META-9.02, RUN-17.01) =================
// PokéBonk's Survival: no finish line, a boss every few minutes, new land after each, your own record to beat. It works
// because one more boss is always close. Ours is a lunch that never ends: every COURSE is the next stage of the city (a
// zone, then its own King in his own arena), round and round, tougher with the time you spend among the snacks.
// run.endless; the picker keeps PC3.Rec 'endless' (picked?) and 'end' ({ t, k } = the record).
(function () {
  var S = PC.SNACK, X = S.ENDLESS3D, Run = PC3.Run.prototype;
  if (!X) { Run.endlessOn = function () {}; return; }
  function wrap(n, f) { var o = Run[n]; if (o) Run[n] = function () { return f.call(this, o, arguments); }; }
  PC3.endlessBest = function () { var r = PC3.Rec.get(), e = r.end; return e && typeof e === 'object' && e.t > 0 ? { t: +e.t, k: e.k | 0 } : { t: 0, k: 0 }; };
  Run.endlessOn = function (on) { this.endless = on; this.kingsN = 0; this.arenaT = 0; this.restT = 0; };
  Run.endlessN = function () { return PC3.STAGE_IDS.length; };
  Run.endlessStage = function (i) { return PC3.STAGE_IDS[i % PC3.STAGE_IDS.length]; };
  // the clock of the snacks' curves stands still in a King's arena
  wrap('director', function (o, a) { if (this.endless && this.finalFight) { this.arenaT = (this.arenaT || 0) + a[0]; if (this.kingDown) this.restT = (this.restT || 0) + a[0]; } return o.apply(this, a); });
  // the first Kings hit softer (you meet them early), the later ones harder
  Run.endlessHit = function () { return Math.min(X.HIT_MAX, X.HIT0 + X.HIT * (this.stageI || 0)); };
  wrap('punish', function (o, a) {
    if (!this.endless) return o.apply(this, a);
    var k = this.endlessHit(), RB = S.BOSSRULES3D, c = RB && RB.HIT_CAP; a = Array.prototype.slice.call(a); a[0] *= k;
    if (RB) RB.HIT_CAP = c * Math.min(1, k); try { return o.apply(this, a); } finally { if (RB) RB.HIT_CAP = c; }
  });
  // v1.0.7 what a King's shots do more (or less) of: his blows had it, his shots did not
  Run.kingK = function (B) { return !B || !B.king ? 1 : (this.endless ? this.endlessHit() : 1) * (this.dareOn && this.dareOn('strong') ? S.DARE3D.STRONG : 1); };
  wrap('spawnBoss', function (o, a) { var r = o.apply(this, a); if (this.endless && a[1] && this.boss) this.boss.dmg = Math.max(1, Math.round(this.boss.dmg * this.endlessHit())); return r; });
  // a King falls: no win screen, a rest, and the way to the next course
  wrap('victory', function (o, a) {
    if (!this.endless) return o.apply(this, a);
    if (this.state === 'dying' || this.state === 'over' || !this.arena) return;
    this.kingsN = (this.kingsN || 0) + 1; this.heal(Math.round(this.maxHp * X.HEAL));
    var A = this.arena, an = Math.atan2(A.y - this.py, A.x - this.px), d = Math.hypot(A.x - this.px, A.y - this.py), k = d > 130 ? 0 : 190;      // never under your feet
    this.portal = { x: A.x + Math.cos(an) * k, y: A.y + Math.sin(an) * k, charge: 0, next: true };
    this.hud.banner('COURSE ' + (this.stageI + 1) + ' DONE!', 'GRAB YOUR CHEST, THEN ON TO ' + PC3.STAGE_DEF[this.endlessStage(this.stageI + 1)].name + '!', '#c79bff');
    if (PC3.sfx) PC3.sfx.portal(); if (PC.audio && PC.audio.fanfare) PC.audio.fanfare();
  });
  // the record: more time wins (more Kings, if the time is the same)
  Run.endlessReport = function (total) {
    var r = PC3.Rec.get(), was = PC3.endlessBest(), k = this.kingsN || 0, isNew = !this.noGoals && total > was.t;
    if (isNew) { r.end = { t: Math.round(total * 10) / 10, k: k }; PC3.Rec.save(); }
    return { kings: k, isNew: isNew, t: was.t, k: was.k };
  };
})();
