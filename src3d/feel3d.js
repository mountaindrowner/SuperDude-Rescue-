// feel3d.js - PHASE 8: HOW IT FEELS, and DANNY'S TIPS (v0.99.99; DECISIONS F67, F68). Loaded last of the run's files.
//   SNACK SLAM    press SLIDE in the air: you dive, and the landing squashes the snacks under you. The higher the fall, the
//                 bigger the slam.                                        vs PB PLY-5.06 / 5.07 (its reason: a jump becomes a choice)
//   SQUASH        the hero stretches in a hop, squashes on landing, on a hit and in a slide             vs PB PLY-10.07
//   SPEED VIEW    the view widens a little as you go faster                                            vs PB PLY-11.04
//   DANNY'S TIPS  one short tip the moment you first need it, the game waits while you read             vs PB META-14.01
// Every number: tuning.js FEEL3D, TIPS3D. Tests + bots: run.noTips = true.
window.PC3 = window.PC3 || {};
(function () {
  var S = PC.SNACK, X = S.FEEL3D, U = 32, Run = PC3.Run.prototype;
  if (!X) return;
  function sfx(n, o) { if (PC3.SFX) PC3.SFX.play(n, o); }

  // ================= SNACK SLAM =================
  Run.slamReady = function () { return !this.slamA && this.alt - this.floorY > X.SLAM.MIN_H && !(this.slamCd > 0) && !this.ultA; };
  // run3d asks before it slides: true = that press was a slam
  Run.slamTry = function () {
    if (this.alt - this.floorY <= 0.06 && this.vy <= 0) return false;              // on the ground: a slide
    if (!this.slamReady()) return true;                                             // too low (or too soon): the press does nothing, no slide in the air
    this.slamA = { y0: this.alt }; this.slideT = 0; this.squash = -X.SQUASH.DIVE; sfx('whoosh2');
    return true;
  };
  Run.slamLand = function () {
    var A = this.slamA, L = X.SLAM; this.slamA = null; this.slamCd = L.CD; if (!A) return;
    var s = Math.max(0, Math.min(1, (A.y0 - this.floorY) / L.FULL_H)), R = L.R[0] + (L.R[1] - L.R[0]) * s, K = L.K[0] + (L.K[1] - L.K[0]) * s, ref = this.ultRef ? this.ultRef() : 20, self = this, x = this.px / U, z = -this.py / U, y = this.floorY, gl = this.gfx.glow, n = 0, i, a;
    this.near(this.px, this.py, R + 40, function (e) {
      var dx = e.x - self.px, dy = e.y - self.py, d = Math.sqrt(dx * dx + dy * dy) || 1, big = e.boss || e.mini || e.giant; if (e.dead || d > R + e.r || (e.boss && e.under)) return; n++;
      if (!big && !e.piggy) e.holdT = Math.max(e.holdT || 0, L.STUN);
      var fw = self._fw; self._fw = ''; self.hit(e, ref * K * (big || e.elite || e.rank || e.armor ? L.TOUGH : 1), dx / d * 1.8, dy / d * 1.8); self._fw = fw;
    });
    if (this.smashPots) this.smashPots(this.px, this.py, R);
    this.squash = X.SQUASH.SLAM; this.iframes = Math.max(this.iframes, L.SAFE); this.shake = Math.max(this.shake, 0.3 + s * 0.3); if (n) this.hitStop = Math.max(this.hitStop || 0, 0.05);
    sfx('stomp'); if (s > 0.4 && n) sfx('boom', { gain: 0.5 });
    gl.burst(x, y + 0.12, z, 0.6, R / U * 2.3, 0.34, PC3.GLOW.ring, [0.75, 0.62, 0.3]); gl.burst(x, y + 0.12, z, 0.4, R / U * 1.5, 0.26, PC3.GLOW.ring, [0.6, 0.6, 0.6]);
    for (i = 0; i < 10; i++) { a = i / 10 * 6.283; gl.burst(x + Math.cos(a) * R / U * 0.6, y + 0.25, z + Math.sin(a) * R / U * 0.6, 0.5, 1.4, 0.35, PC3.GLOW.dot, [0.5, 0.44, 0.36]); }
    if (this.crumbs) this.crumbs(this.px, this.py, 0.3, 'pot', 6);
    this.slams = (this.slams || 0) + 1; if (this.goal) this.goal('slams');
  };

  // ================= SQUASH AND STRETCH (+ = short and wide, - = tall and thin) =================
  function add(R, v) { if (Math.abs(v) > Math.abs(R.squash || 0) || v * (R.squash || 0) < 0) R.squash = v; }
  Run.feelLand = function (v) { if (this.slamA) { this.slamLand(); return; } if (v > X.SQUASH.LAND_V) add(this, Math.min(1, X.SQUASH.LAND * v / 8)); };
  Run.feelTick = function (dt) {
    var Q = X.SQUASH; if (this.slamCd > 0) this.slamCd -= dt;
    if (this.vy > 3 && this.vy > (this._vy0 || 0) + 3) add(this, -Q.HOP); this._vy0 = this.vy;
    if (this.slideT > 0 && !(this._sl0 > 0)) add(this, Q.SLIDE); this._sl0 = this.slideT;
    if (this.hurtFlash > (this._hf0 || 0) + 0.05) { add(this, Q.HURT); this.hud.hurtEdge(); } this._hf0 = this.hurtFlash;
    if (this.squash) { this.squash *= Math.max(0, 1 - dt * Q.EASE); if (Math.abs(this.squash) < 0.01) this.squash = 0; }
  };
  // after the hero is placed: his feet stay where they are
  Run.drawSquash = function () {
    var b = this.hero, s = this.squash || 0, w = b.w * (1 + 0.35 * s), h = b.h * (1 - 0.3 * s); if (!s && b.sp.width === b.w) return;
    b.sp.width = w; b.sp.height = h; b.sp.position.y += (h - b.h) * 0.5;
  };
  PC3.Hud.prototype.hurtEdge = function () {
    var e = this._hurtE; if (!e) { e = this._hurtE = document.createElement('div'); e.className = 'h-hurt'; this.root.insertBefore(e, this.root.firstChild); }
    e.classList.remove('go'); void e.offsetWidth; e.classList.add('go');
  };

  // ================= SPEED VIEW =================
  Run.feelCam = function (dt) {
    // v1.0.1 a KING is as tall as a house: with the close camera you only ever saw his legs
    var CS = PC3.camState, kf = this.state !== 'intro' && this.state !== 'title' && this.finalFight && this.boss && this.boss.king && !this.boss.dead ? (this.hud.upright && this.hud.upright() ? X.KING.TALL : 1) : 0, kg = CS.king || 0;
    CS.king = this.state === 'intro' || this.state === 'title' ? 0 : Math.abs(kf - kg) < 0.004 ? kf : kg + (kf - kg) * Math.min(1, dt * X.KING.EASE);
    if (this._kfH !== kf) { this._kfH = kf; this.hud.root.classList.toggle('h-king', !!kf); }
    var c = PC3.cam, V = X.VIEW; if (!c || (this.state !== 'play' && !this.fovA)) return;
    if (this.state === 'intro' || this.state === 'title') { this.fovA = 0; return; }
    var tall = c.fovMode === BABYLON.Camera.FOVMODE_HORIZONTAL_FIXED, live = this.state === 'play', v = live ? Math.max(this.gSpd || 0, this.slamA ? V.SLAM : 0) : 0, want = Math.min(V.MAX, Math.max(0, v - V.FROM) * V.PER) * Math.PI / 180 * (tall ? V.TALL : 1);
    this.fovA = (this.fovA || 0) + (want - (this.fovA || 0)) * Math.min(1, dt * V.EASE); if (this.fovA < 0.0005 && !want) this.fovA = 0;
    c.fov = PC3.playFov(null).fov + this.fovA;
  };
})();

// ================= DANNY'S TIPS =================
// PokéBonk's coach: the lesson comes at the exact moment it is useful, the game waits, and there is something to DO. Ours is
// Danny himself, 12 tips, each once ever (pc3d.rec .tips), never two within GAP seconds. Kids read slowly, so it really
// waits; done it? NICE! and a little gold. No goal line stays on the screen (Mark: phones get cluttered fast).
(function () {
  var S = PC.SNACK, X = S.TIPS3D, Run = PC3.Run.prototype;
  if (!X) return;
  function touch() { return !!(PC3.input && PC3.input.touch); }
  function k(key, thumb) { return '<b>' + (touch() ? thumb : key) + '</b>'; }
  function near(R, L, r, ok) { for (var i = 0; i < (L || []).length; i++) if (ok(L[i]) && Math.abs(L[i].x - R.px) < r && Math.abs(L[i].y - R.py) < r) return L[i]; return null; }
  // when(R): is this the moment; say(): one or two short sentences; did(R, m): is it done (m = the memory of how things were)
  var T = PC3.TIPS = [
    { id: 'move', name: 'RUN!', when: function (R) { return R.t > 0.6; }, say: function () { return touch() ? 'Put your <b>LEFT THUMB</b> on the screen and drag to run.' : 'Run with <b>W A S D</b>. Drag the mouse to look around.'; }, mem: function (R) { return { x: R.px, y: R.py }; }, did: function (R, m) { return Math.abs(R.px - m.x) + Math.abs(R.py - m.y) > 160; } },
    { id: 'shoot', name: 'IT SHOOTS BY ITSELF', when: function (R) { return R.t > 4 && R.enemies.length > 2; }, say: function () { return 'Your weapon does the work! Just <b>stay near the snacks</b>, but do not let them touch you.'; }, mem: function (R) { return R.kills; }, did: function (R, m) { return R.kills >= m + 5; } },
    { id: 'gems', name: 'GRAB THE GEMS', when: function (R) { return R.kills >= 4 && R.level === 1 && R.gems.length > 1; }, say: function () { return 'Snacks drop <b>GEMS</b>. Pick them up to level up and choose a new power!'; }, mem: function (R) { return R.level; }, did: function (R, m) { return R.level > m; } },
    { id: 'hop', name: 'HOP OVER THEM', when: function (R) { return R.t > 24 && near(R, R.enemies, 130, function (e) { return !e.dead; }); }, say: function () { return 'Too many? ' + k('SPACE', 'HOP') + ' jumps right over them. Press it <b>again in the air</b> to go higher!'; }, mem: function () { return 0; }, did: function (R) { return R.jumps >= 2; } },
    { id: 'slam', name: 'SNACK SLAM', when: function (R) { return R.tipSeen('hop') && R.t > 40 && near(R, R.enemies, 170, function (e) { return !e.dead; }); }, say: function () { return 'Hop, then press ' + k('C', 'SLAM') + ' <b>in the air</b>. You crash down on the snacks!'; }, mem: function (R) { return R.slams || 0; }, did: function (R, m) { return (R.slams || 0) > m; } },
    { id: 'chest', name: 'TREASURE!', when: function (R) { return R.gold >= (R.chestPrice || 1e9) && near(R, R.paid, 380, function (c) { return !c.used; }); }, say: function () { return 'You have enough gold for that <b>TREASURE CHEST</b>. Walk up to it!'; }, mem: function (R) { return (R.paid || []).filter(function (c) { return c.used; }).length; }, did: function (R, m) { return (R.paid || []).filter(function (c) { return c.used; }).length > m; } },
    { id: 'big', name: 'YOUR BIG MOVE IS FULL', when: function (R) { return R.ult >= 1 && !R.ultA; }, say: function () { return (touch() ? 'Tap its <b>BIG ROUND BUTTON</b>' : 'Press <b>R</b>') + ' when lots of snacks are close. Stopping snacks fills it up again.'; }, mem: function () { return 0; }, did: function (R) { return !!R.ultA; } },
    { id: 'shrine', name: 'A TALL LIGHT', when: function (R) { return R.t > 30 && near(R, R.shrines, 260, function (s) { return !s.used && s.type === 'charge'; }); }, say: function () { return 'That is a <b>SHRINE</b>. Stand in its ring for 3 seconds and pick a boost!'; }, mem: function (R) { return R.shrines.filter(function (s) { return s.used; }).length; }, did: function (R, m) { return R.shrines.filter(function (s) { return s.used; }).length > m; } },
    { id: 'health', name: 'LOW ON HEALTH', now: true, when: function (R) { return R.hp / R.maxHp < 0.4; }, say: function () { return 'Get away from the crowd! Smash <b>CRATES</b>: some have a first aid kit inside.'; } },
    { id: 'zone', name: 'WATCH THE GROUND', now: true, when: function (R) { return (R.boss && !R.boss.dead) || (R.miniE && !R.miniE.dead); }, say: function () { return '<b class="r">RED</b> on the ground: get out of it! <b class="g">GOLD</b>: hop over it!'; } },
    { id: 'portal', name: 'THE PORTAL IS OPEN', when: function (R) { return !!R.portal && !R.finalFight && !R.chests.length && !R.cityPig; }, say: function () { return 'Follow the arrow and <b>stand in the portal</b>. Or stay a little and get stronger first.'; } },
    { id: 'blender', name: 'THE BLENDER', when: function (R) { return !!(R.blender && !R.blender.used && R.fusePairs && R.fusePairs().length); }, say: function () { return 'Two of your weapons can become <b>ONE SUPER WEAPON</b>. Find the big blender on the map!'; } },
  ];
  function mem() { var r = PC3.Rec.get(); if (!r.tips || typeof r.tips !== 'object' || Array.isArray(r.tips)) { r.tips = {}; if ((r.runs | 0) >= X.KNOWS) X.BASICS.forEach(function (i) { r.tips[i] = 1; }); } return r.tips; }     // someone who has played for a while knows how to walk
  PC3.tipsOn = function (on) { var r = PC3.Rec.get(); if (on !== undefined) { r.tipsOff = !on; if (on) { r.tips = {}; } PC3.Rec.save(); } return !r.tipsOff; };       // switched on again = from the start
  Run.tipSeen = function (id) { return !!mem()[id]; };
  Run.tipTick = function (dt) {
    if (this.noTips || !PC3.tipsOn()) return; var i, D, m = mem(), G = this.tipG;
    if (G) { G.t -= dt; if (G.D.did && G.D.did(this, G.m)) { this.tipG = null; var tg = this.addGold(X.GOLD); this.hud.toast('NICE! +' + tg + ' GOLD', '#a8e04a'); if (PC3.SFX) PC3.SFX.play('notify'); } else if (G.t <= 0) this.tipG = null; }
    this._tipT = (this._tipT === undefined ? 0 : this._tipT) - dt; this._tipL = (this._tipL || 0) - dt; if (this._tipL > 0) return; this._tipL = 0.25;
    if (this.cityEv || this.ultA || this.slamA || this.alt - this.floorY > 0.1) return;                    // not in the middle of something
    var calm = !(this.boss && !this.boss.dead) && !(this.miniE && !this.miniE.dead);
    for (i = 0; i < T.length; i++) { D = T[i]; if (m[D.id] || (D.now ? this._tipT > X.GAP - X.NOW : this._tipT > 0 || !calm) || !D.when(this)) continue; this.tipShow(D); return; }
  };
  Run.tipShow = function (D) {
    var self = this; mem()[D.id] = 1; PC3.Rec.save(); this._tipT = X.GAP; this.state = 'tip'; this.moveAmt = 0; this.tipG = D.did ? { D: D, m: D.mem(this), t: X.DO_SEC } : null;
    this.hud.tipCard(D.name, D.say(), function () { if (self.state === 'tip') { self.state = 'play'; self.iframes = Math.max(self.iframes, X.SAFE); if (PC3.input) PC3.input.jump = PC3.input.slide = false; } });
  };
  PC3.Hud.prototype.tipClear = function () { var L = this.root.querySelectorAll('.h-tipwrap'); for (var i = 0; i < L.length; i++) L[i].parentNode.removeChild(L[i]); this._tipOk = null; };
  PC3.Hud.prototype.tipCard = function (name, html, done) {
    this.tipClear();
    var self = this, c = document.createElement('div'), t0 = performance.now(), over = false; c.className = 'h-tipwrap';
    c.innerHTML = '<div class="h-tip"><img src="assets/art3d/portrait_danny.png?v=' + (window.PC_BUILD || 'dev') + '"><div class="tx"><div class="k">DANNY\'S TIP</div><div class="n">' + name + '</div><div class="l">' + html + '</div><div class="go">' + (touch() ? 'TAP TO GO ON' : 'PRESS ANY KEY') + '</div></div></div>';
    this.root.appendChild(c); if (PC3.UI) PC3.UI.sfx('uiOpen');
    this._tipOk = function () { if (over || performance.now() - t0 < X.LOCK) return; over = true; self._tipOk = null; if (c.parentNode) c.parentNode.removeChild(c); if (PC3.UI) PC3.UI.sfx('uiClick'); done(); };
    c.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); if (self._tipOk) self._tipOk(); });
  };
  (function () {
    var up0 = Run.update, end0 = Run.finishEnd, in0 = Run.startIntro;
    Run.update = function (dt) { if (this.state === 'play') this.tipTick(dt); return up0.apply(this, arguments); };
    Run.startIntro = function (next) { this._tipT = 0; this.slamA = null; this.tipG = null; this.hud.tipClear(); return in0.apply(this, arguments); };
    Run.finishEnd = function () { this.tipG = null; this.hud.tipClear(); return end0.apply(this, arguments); };
  })();
})();
