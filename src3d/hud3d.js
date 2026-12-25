// hud3d.js - the 3D street's HUD, in plain HTML over the canvas: XP bar,
// clock, health, held gear, boss bar, toasts, damage numbers, the
// level-up cards, the pause menu and the results card. Touch gets a
// stick ring and a HOP button. Player text: kid-safe, no em dashes.
window.PC3 = window.PC3 || {};
(function () {
  var U = 32;
  function el(tag, cls, parent, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function art(k) { return PC3.ICONS && PC3.ICONS[k] ? PC3.ICONS[k] : 'assets/art/' + k + '.png?v=' + (window.PC_BUILD || 'dev'); }
  function clock(t) { t = Math.max(0, Math.floor(t)); var m = Math.floor(t / 60), s = t % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  PC3.clock = clock;

  PC3.Hud = function (root) {
    this.root = root;
    // v0.99.76 THE HUD BY CORNERS (PokéBonk's layout + sizes, docs/pokebonk_study/ui_sound.md 1.5):
    // TOP-LEFT a portrait MEDAL in an XP ring + a level badge, a white NAME PLATE (name, HP, XP);
    // TOP-CENTRE a stage PLATE (name, zone pips, tier) over a big PILL TIMER, gold + KO pills;
    // TOP-RIGHT the round minimap (map3d); BOTTOM-LEFT the weapon squares + the item tiles
    var tl = el('div', 'h-tl', root);
    var medal = el('div', 'h-medal', tl);
    this.ring = el('div', 'h-ring', medal);
    this.port = el('img', 'h-port', medal);
    this.lv = el('div', 'h-lv', medal, 'Lv 1');
    var plate = el('div', 'h-plate', tl);
    this.heroName = el('div', 'h-hname', plate, '');
    this.hpBar = el('div', 'h-hp', plate); this.hpFill = el('div', 'h-hpfill', this.hpBar); this.hpSh = el('div', 'h-hpsh', this.hpBar); this.hpTxt = el('div', 'h-hptxt', this.hpBar, '100');
    this.xpBar = el('div', 'h-xp', plate); this.xpFill = el('div', 'h-xpfill', this.xpBar);
    var tc = el('div', 'h-tc', root);
    var zp = el('div', 'h-zplate', tc);
    this.zName = el('div', 'h-zname', zp, '');
    var zrow = el('div', 'h-zrow', zp);
    this.zPips = el('div', 'h-zpips', zrow); this.zTier = el('div', 'h-ztier', zrow);
    this.time = el('div', 'h-time', tc, '00:00');
    var cnt = el('div', 'h-cnt', tc);
    this.goldEl = el('div', 'h-gold', cnt, '<img src="' + art('pickup_coin') + '"> <span>0</span>');
    this.goldN = this.goldEl.querySelector('span');
    this.killEl = el('div', 'h-kills', cnt, 'KO 0');
    this.gear = el('div', 'h-gear', root);
    this.bossEl = el('div', 'h-boss', root); this.bossName = el('div', 'h-bossname', this.bossEl); this.bossBar = el('div', 'h-bossbar', this.bossEl); this.bossFill = el('div', 'h-bossfill', this.bossBar);
    this.toasts = el('div', 'h-toasts', root);
    this.nums = []; this.numLayer = el('div', 'h-nums', root);
    for (var i = 0; i < 64; i++) { var n = el('div', 'h-num', this.numLayer); n.style.display = 'none'; this.nums.push({ el: n, t: 0 }); }
    this.arrow = el('div', 'h-arrow', root, '<img src="' + art('pickup_chest_1') + '">');
    this.overlay = el('div', 'h-over', root);
    this.pauseBtn = el('button', 'h-pause', root, 'II');
    this.camBtn = el('button', 'h-cam', root, 'CAM');     // v0.88.1: cycles camera presets
    this.jumpBtn = el('button', 'h-jump', root, 'HOP');
    this.slideBtn = el('button', 'h-jump h-slide', root, 'SLIDE');
    // v0.99.81 THE BIG MOVE: a round key in a ring that fills (cyan), then fills again (pink = SUPER)
    this.ultBtn = el('button', 'h-ult', root, '<i class="rg"></i><img alt="big move"><b>R</b><span></span>');
    this.ultImg = this.ultBtn.querySelector('img'); this.ultLbl = this.ultBtn.querySelector('span');
    this.ultBtn.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); if (PC3.game && PC3.game.state === 'play') PC3.input.ult = true; });
    this.statusEl = el('div', 'h-status', root);
    this.stamBar = el('div', 'h-stam', root); this.stamFill = el('div', 'h-stamfill', this.stamBar);
    this.stick = el('div', 'h-stick', root); this.knob = el('div', 'h-knob', this.stick);
    var self = this;
    this.pauseBtn.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); if (PC3.togglePause) PC3.togglePause(); });
    this.camBtn.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); self.camCycle(); });
    this.jumpBtn.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); PC3.input.jump = true; });
    this.slideBtn.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); PC3.input.slide = true; });
    // v0.99.25 (Mark: "running into jumping sometimes removes the joystick and
    // it gets stuck mid air"): a quick double-tap on HOP was read by the browser
    // as DOUBLE-TAP ZOOM, which cancels every finger on the screen - including
    // the thumb on the stick. These buttons act on pointerdown, so the browser's
    // own touch handling can be switched off for them.
    [this.jumpBtn, this.slideBtn, this.camBtn, this.pauseBtn, this.ultBtn].forEach(function (bt) {
      ['touchstart', 'touchend', 'touchmove'].forEach(function (ev) { bt.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false }); });
    });
    this._v = new BABYLON.Vector3();
    this._lastGear = '';
  };

  // world px + altitude -> CSS px (null when behind the camera)
  PC3.Hud.prototype.project = function (x, y, alt) {
    var eng = PC3.engine, sc = PC3.scene, cam = PC3.cam;
    this._v.set(x / U, alt + (PC3.groundU ? PC3.groundU(x / U, -y / U) : 0), -y / U);
    var rw = eng.getRenderWidth(), rh = eng.getRenderHeight();
    var p = BABYLON.Vector3.Project(this._v, BABYLON.Matrix.IdentityReadOnly, sc.getTransformMatrix(), cam.viewport.toGlobal(rw, rh));
    if (p.z < 0 || p.z > 1) return null;
    var cv = eng.getRenderingCanvas();
    var z = PC3.uiZ || 1;                          // v0.99.9: the HUD is zoomed, so place in HUD px
    return { x: p.x * cv.clientWidth / rw / z, y: p.y * cv.clientHeight / rh / z };
  };

  PC3.Hud.prototype.frame = function (R, dt) {
    var xf = Math.min(1, R.xp / R.xpNext);
    this.xpFill.style.width = (xf * 100).toFixed(1) + '%';
    this.xpFill.className = 'h-xpfill' + (R.wall ? ' wall' : '');
    this.ring.style.setProperty('--xp', xf.toFixed(3));
    if (this._lvN !== R.level) { if (this._lvN) { this.lv.classList.remove('pop'); void this.lv.offsetWidth; this.lv.classList.add('pop'); } this._lvN = R.level; this.lv.textContent = 'Lv ' + R.level; }
    if (this._hero !== R.heroId) {
      this._hero = R.heroId;
      this.port.src = (R.suitFace && R.suitFace()) || 'assets/art3d/portrait_' + R.heroId + '.png?v=' + (window.PC_BUILD || 'dev');
      var HD = PC.heroById ? PC.heroById(R.heroId) : null; this.heroName.textContent = HD && HD.name ? HD.name : String(R.heroId || '').toUpperCase();
    }
    // the stage plate: name, zone pips (done green, now red), the tier pill
    var ZN3 = PC.SNACK.ZONES3D, EL = R.endless, nz = EL ? Math.max(3, R.endlessN()) : ZN3 ? ZN3.COUNT : 1, zi = R.stageI || 0, zkey = (R.stageId || '') + zi + (PC3.tier || 1) + (EL ? 'e' : '');
    if (this._zk !== zkey) {
      this._zk = zkey;
      var SD = R.sdef ? R.sdef() : null, TT = PC.SNACK.TIERS3D && PC.SNACK.TIERS3D[(PC3.tier || 1) - 1];
      this.zName.textContent = SD && SD.name ? SD.name : '';
      var ph = ''; for (var zq = 0; zq < nz; zq++) ph += '<i class="' + (zq < zi % nz ? 'done' : zq === zi % nz ? 'now' : '') + '"></i>';
      this.zPips.innerHTML = ph + '<span>' + (EL ? 'COURSE ' + (zi + 1) : 'ZONE ' + (zi + 1) + '/' + nz) + '</span>';
      this.zTier.textContent = EL ? 'ENDLESS' : TT ? TT.label : ''; this.zTier.style.background = EL ? '#c79bff' : TT ? TT.col : '';
    }
    this.time.textContent = R.cleared && R.overtime ? 'OT ' + clock(R.otT) : clock(R.endless ? R.runT + R.t : R.t);
    this.time.className = 'h-time' + (R.overtime ? ' ot' : '');
    this.goldN.textContent = R.gold;
    this.killEl.textContent = 'KO ' + R.kills;
    var slm = R.slamReady && R.slamReady() && R.state === 'play'; if (slm !== this._slm) { this._slm = slm; this.slideBtn.textContent = slm ? 'SLAM' : 'SLIDE'; this.slideBtn.classList.toggle('slam', !!slm); }      // v0.99.99
    var hf = Math.max(0, R.hp / R.maxHp);
    this.hpFill.style.width = (hf * 100).toFixed(1) + '%';
    this.hpFill.className = 'h-hpfill' + (hf < 0.25 ? ' low' : hf < 0.5 ? ' mid' : '');
    this.hpTxt.textContent = Math.ceil(Math.max(0, R.hp)) + ' / ' + Math.round(R.maxHp);
    this.hpSh.style.width = R.stats.shield ? Math.max(0, Math.min(1, (R.sh || 0) / R.stats.shield)) * 100 + '%' : '0';      // v0.99.80 the lunch box shield
    // the weapon squares' COOLDOWN CURTAINS (slow weapons only: fast ones would flicker)
    if (this._wslots) for (var ws = 0; ws < this._wslots.length; ws++) {
      var wq = R.weapons[ws], cu = this._wslots[ws];
      if (!wq || !cu) continue;
      if (wq.cdT > (cu._last || 0) + 0.05) cu._max = wq.cdT;
      cu._last = wq.cdT;
      var cf = cu._max >= 0.8 && wq.cdT > 0 ? Math.min(1, wq.cdT / cu._max) : 0;
      cu.style.transform = 'scaleY(' + cf.toFixed(3) + ')';
    }
    // touch controls
    var I = PC3.input;
    this.jumpBtn.style.display = I.touch ? 'block' : 'none';
    this.slideBtn.style.display = I.touch ? 'block' : 'none';
    // stamina (sprint) bar: only while it is not full
    var sf = R.stam === undefined ? 1 : R.stam / R.stamMax;
    this.stamBar.style.display = sf < 0.999 ? 'block' : 'none';
    this.stamFill.style.width = (sf * 100).toFixed(1) + '%';
    this.stamFill.className = 'h-stamfill' + (R.winded ? ' winded' : '');      // v0.99.22: orange until sprint is back
    if (I.joy) {
      this.stick.style.display = 'block';
      var jz = PC3.uiZ || 1;
      this.stick.style.left = (I.joy.x0 / jz - 50) + 'px'; this.stick.style.top = (I.joy.y0 / jz - 50) + 'px';
      var dx = (I.joy.x - I.joy.x0) / jz, dy = (I.joy.y - I.joy.y0) / jz, d = Math.sqrt(dx * dx + dy * dy), m = Math.min(1, 40 / (d || 1));
      if (d > 40) { dx *= m; dy *= m; }
      this.knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    } else this.stick.style.display = 'none';
    // v0.99.82 combo names, floating where they went off
    if (this.cbs) for (var cbi = 0; cbi < this.cbs.length; cbi++) {
      var cb = this.cbs[cbi]; if (cb.t <= 0) continue;
      cb.t -= dt; cb.alt += dt * 0.9; var cp = cb.t > 0 ? this.project(cb.x, cb.y, cb.alt) : null;
      if (!cp) { cb.el.style.display = 'none'; continue; }
      var ca = 1.0 - cb.t, cs = ca < 0.1 ? 0.4 + ca * 9 : ca < 0.18 ? 1.3 - (ca - 0.1) * 3.75 : 1;
      cb.el.style.display = 'block'; cb.el.style.opacity = Math.min(1, cb.t * 4).toFixed(2);
      cb.el.style.transform = 'translate(' + (cp.x | 0) + 'px,' + (cp.y | 0) + 'px) translate(-50%,-50%) rotate(-5deg) scale(' + cs.toFixed(2) + ')';
    }
    // the BIG MOVE's ring
    var BMs = PC3.BIG_MOVES, bm = BMs && (BMs[R.heroId] || BMs.danny);
    if (bm) {
      var uv = R.ult || 0, on = !!R.ultA, cls = 'h-ult' + (on ? ' on' : uv >= 2 ? ' super' : uv >= 1 ? ' ready' : '') + (I.touch ? ' touch' : '');
      if (this._ultC !== cls) { this._ultC = cls; this.ultBtn.className = cls; }
      if (this._ultI !== bm.icon) { this._ultI = bm.icon; this.ultImg.src = art(bm.icon); }
      this.ultBtn.style.setProperty('--u', on ? Math.max(0, 1 - R.ultA.t / R.ultA.dur).toFixed(3) : Math.min(1, uv).toFixed(3));
      this.ultBtn.style.setProperty('--o', on ? 0 : Math.max(0, uv - 1).toFixed(3));
      var ul = on || uv >= 1 ? (uv >= 2 || (on && R.ultA.sup) ? 'SUPER ' : '') + R.ultName() : '';
      if (this._ultL !== ul) { this._ultL = ul; this.ultLbl.textContent = ul; }
    } else this.ultBtn.style.display = 'none';
    // damage numbers
    for (var i = 0; i < this.nums.length; i++) {
      var n = this.nums[i];
      if (n.t <= 0) continue;
      n.t -= dt; n.alt += dt * 1.4;
      var p = n.t > 0 ? this.project(n.x, n.y, n.alt) : null;
      if (!p) { n.el.style.display = 'none'; if (n.t <= 0) n.t = 0; continue; }
      n.el.style.display = 'block';
      // POP: numbers burst in big and settle (Megabonk), crits bigger + gold
      var age = n.T - n.t, pop = age < 0.12 ? 1 + (1 - age / 0.12) * (n.big ? 1.1 : 0.7) : 1;
      n.el.style.transform = 'translate(' + (p.x | 0) + 'px,' + (p.y | 0) + 'px) translate(-50%,-50%) scale(' + pop.toFixed(2) + ')';
      n.el.style.opacity = Math.min(1, n.t * 3).toFixed(2);
    }
  };
  PC3.Hud.prototype.num = function (x, y, alt, v, col, big) {
    var best = null, old = null;
    for (var i = 0; i < this.nums.length; i++) { if (this.nums[i].t <= 0) { best = this.nums[i]; break; } if (!old || this.nums[i].t < old.t) old = this.nums[i]; }
    if (!best && big) best = old;                       // v0.99.67 full: a big number pushes out the oldest, a small one is dropped
    if (!best) return;
    best.T = best.t = big ? 0.8 : 0.6; best.big = !!big;
    best.x = x + (Math.random() - 0.5) * 18; best.y = y; best.alt = alt;
    best.el.textContent = Math.round(v) + (big ? '!' : '');
    best.el.className = 'h-num' + (big ? ' big' : '');
    best.el.style.color = col || '#f7f4ef';
  };

  // fade the whole screen to black (alpha 1) or back (0) over sec
  PC3.Hud.prototype.fade = function (alpha, sec) {
    if (!this.fadeEl) { this.fadeEl = el('div', 'h-fade', this.root); }
    var f = this.fadeEl;
    f.style.transition = 'opacity ' + (sec || 1) + 's ease-in';
    setTimeout(function () { f.style.opacity = alpha; }, 20);
  };

  // THE CHEST WINDOW (v0.99.47, Mark: "the chest ... actually opening and the
  // item comes out ... floats from inside the chest and then it starts rolling
  // in midair and then finally you see the item that's chosen. Big effects, big
  // lights, super dopamine rush"):
  //   1 the chest drops in and rattles (TAP!)
  //   2 CHARGE: it shakes hard, light leaks from under the lid
  //   3 BURST: the lid (cut from the chest art) flies off, the open chest pops,
  //     a flash, light rays, a spray of coins
  //   4 the item RISES out of the chest and ROLLS in midair, flicking through
  //     what it could be, ticking slower and slower (tap to skip)
  //   5 REVEAL: it lands on the prize: a bang, a ring, rays in the prize's
  //     rarity colour, sparks + confetti, its name SLAMS in; then the cards
  PC3.Hud.prototype.chestWindow = function (kind, icons, open, done) {
    var o = this.overlay, self = this, UI = PC3.UI || { sfx: function () {}, title: function (e, t) { e.textContent = t; } };
    o.innerHTML = ''; o.style.display = 'flex';
    var box = el('div', 'h-chestwin', o), gold = kind === 'boss' ? ' gold' : '';
    var ttl = kind === 'boss' ? 'A GOLDEN CHEST!' : kind === 'paid' || kind === 'item' ? 'TREASURE CHEST!' : 'A CHEST!';
    UI.title(el('div', 'h-ctitle', box), ttl, { col: 'gold', scale: 5, max: Math.min(520, (window.innerWidth || 600) / (PC3.uiZ || 1) - 30) });
    var stage = el('div', 'cw-stage', box);
    el('div', 'cw-rays', stage); el('div', 'cw-glow', stage);
    var ring = el('div', 'cw-ring', stage);
    var chest = el('div', 'cw-chest idle' + gold, stage), c1 = art('pickup_chest_1');
    chest.innerHTML = '<img class="open" src="' + art('pickup_chest_3') + '"><img class="base" src="' + c1 + '"><img class="lid" src="' + c1 + '"><i class="seam"></i>';
    var openImg = chest.querySelector('.open');
    var item = el('div', 'cw-item', stage, '<div class="spin"><img></div>'), itemImg = item.querySelector('img'), spin = item.querySelector('.spin');
    var nameEl = el('div', 'cw-name', box), rarEl = el('div', 'cw-rar', box);
    var hint = el('div', 'h-sub ui-blink', box, PC3.input && PC3.input.touch ? 'TAP THE CHEST!' : 'CLICK THE CHEST OR PRESS ENTER!');
    var timers = [], phase = 0, res = null, col = gold ? '#f2c33c' : '#35d0ff', glitter = null;
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    var rattle = setInterval(function () { UI.sfx('chestShake'); }, 1100);
    later(function () { UI.sfx('chestShake'); }, 450);
    function flash(a) { var f = el('div', 'cw-flash', self.root); f.style.setProperty('--fa', a); setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 600); }
    function shake() { o.classList.remove('h-shake'); void o.offsetWidth; o.classList.add('h-shake'); }
    function sparks(n, cols, r0, r1, up) {
      for (var i = 0; i < n; i++) {
        var a = up ? -Math.PI / 2 + (Math.random() - 0.5) * 2.4 : Math.random() * 6.283, r = r0 + Math.random() * (r1 - r0), sz = 5 + Math.random() * 9;
        var sp = el('i', 'cw-spark', stage);
        sp.style.background = cols[i % cols.length]; sp.style.width = sp.style.height = sz + 'px';
        sp.style.boxShadow = '0 0 8px ' + cols[i % cols.length];
        sp.style.setProperty('--x', Math.cos(a) * r + 'px'); sp.style.setProperty('--y', (Math.sin(a) * r + (up ? 0 : Math.random() * 90)) + 'px');
        sp.style.setProperty('--d', (0.7 + Math.random() * 0.7) + 's'); sp.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
        (function (e) { setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 1500); })(sp);
      }
    }
    function tap(ev) {
      if (ev) ev.stopPropagation();
      if (phase === 0) charge();
      else if (phase === 2) reveal();                        // impatient? skip the roll
    }
    function charge() {
      phase = 1; clearInterval(rattle);
      res = open();
      var g0 = res.got[0] || {};
      col = g0.col || (g0.evo || gold ? '#f2c33c' : '#35d0ff');
      stage.style.setProperty('--rc', col);
      hint.className = 'h-sub'; hint.textContent = '';
      chest.className = 'cw-chest charge' + gold;
      UI.sfx('chestCharge');
      later(burst, 620);
    }
    function burst() {
      chest.className = 'cw-chest opened' + gold;
      stage.classList.add('lit');
      flash(0.6); shake();
      UI.sfx('chestOpen');
      sparks(22, ['#f2c33c', '#fff6c8', '#ffa83b', '#ffe27a'], 110, 230, true);       // a fountain of coins
      var f = 0; glitter = setInterval(function () { openImg.src = art(++f % 2 ? 'pickup_chest_4' : 'pickup_chest_3'); }, 180);
      later(roll, 280);
    }
    function roll() {
      phase = 2;
      item.className = 'cw-item rise';
      // v0.99.50 (playtest: "getting chests needs to be even more dopamine hitting ... the tension"):
      // the chest creeps closer, the room darkens, a riser builds under the ticks
      stage.classList.add('tense'); o.classList.add('cw-dark');
      UI.sfx('chestRiser');
      later(function () { if (phase === 2) item.className = 'cw-item float'; }, 720);
      var n = 0, delay = 50;                                  // ~2.2 s of ticks, slowing down
      (function tick() {
        if (phase !== 2) return;
        itemImg.src = art(icons[(Math.random() * icons.length) | 0] || (res.got[0] && res.got[0].icon));
        UI.sfx('rollTick', { rate: 0.85 + n * 0.04, exact: true });
        spin.style.animationDuration = (0.14 + n * 0.035).toFixed(2) + 's';
        n++; delay *= 1.075;
        if (n < 20) later(tick, delay); else later(reveal, 140);
      })();
    }
    function reveal() {
      if (phase >= 3) return;
      phase = 3;
      var g0 = res.got[0] || {};
      itemImg.src = art(g0.icon || icons[0]);
      item.className = 'cw-item done';
      stage.classList.add('reveal');
      ring.className = 'cw-ring go';
      flash(0.95); shake(); later(function () { flash(0.5); shake(); }, 140);
      stage.classList.remove('tense'); o.classList.remove('cw-dark');
      if (g0.rarName === 'EVOLVED!') stage.classList.add('evo');                 // an evolution: rainbow rays
      // v0.99.73 the reveal by RARITY (PokéBonk's 5 tiers): legendary / evolved / gold = the big one, epic = the
      // fanfare, the rest the chest chime + their tier (common a tick, uncommon two notes, rare a shimmer)
      var rn = g0.rarName || '';
      if (g0.evo || gold || rn === 'LEGENDARY') UI.sfx('revealBig');
      else if (rn === 'EPIC') UI.sfx('reveal');
      else { UI.sfx('chest'); UI.sfx(rn === 'RARE' ? 'loot2' : rn === 'UNCOMMON' ? 'loot1' : 'loot0'); }
      later(function () { if (PC3.sfx && PC3.sfx.pay) PC3.sfx.pay(); }, 260);             // a shower of coins
      sparks(18, ['#f2c33c', '#fff6c8', '#ffa83b'], 120, 260, true);
      sparks(36, [col, '#ffffff', '#fff6c8', '#f2c33c'], 150, 340);
      later(function () { sparks(26, ['#ff6fb5', '#35d0ff', '#a8e04a', '#f2c33c', '#b45ce8'], 120, 300); }, 220);   // confetti
      later(function () { var r2 = el('div', 'cw-ring go', stage); r2.style.animationDuration = '1s'; }, 160);
      UI.title(nameEl, g0.name || (g0.title || '').replace(/<[^>]*>/g, ''), { col: col, scale: 4, depth: 2, max: Math.min(520, (window.innerWidth || 600) / (PC3.uiZ || 1) - 30) });
      rarEl.textContent = g0.rarName || ''; rarEl.style.color = col;
      later(rest, 480);
    }
    function rest() {
      var after = el('div', 'cw-after', box);
      var list = el('div', 'h-cards', after);
      res.got.forEach(function (g) {
        el('div', 'h-card' + (g.evo ? ' evo' : ''), list, '<img src="' + art(g.icon) + '"><div class="ct"><div class="cn">' + g.title + '</div><div class="cd">' + (g.desc || '') + '</div></div>');
      });
      el('div', 'h-sub', after, '<b style="color:#f2c33c;font-size:22px">+' + res.gold + ' GOLD</b>');
      var take = el('button', 'h-btn main', after, 'TAKE IT!');
      take.addEventListener('click', function (e2) { e2.stopPropagation(); UI.sfx('uiClick'); finish(); });
      phase = 4;
    }
    // v0.99.50: the prize flies up into your gear bar (after the window closes: play resumes at once)
    function flyHome() {
      var g0 = res && res.got[0];
      if (!g0) return;
      var from = itemImg.getBoundingClientRect(), to = self.gear.getBoundingClientRect(), z = PC3.uiZ || 1;
      var f = el('img', 'cw-fly', self.root); f.src = itemImg.src;
      f.style.left = from.left / z + 'px'; f.style.top = from.top / z + 'px'; f.style.width = from.width / z + 'px'; f.style.height = from.height / z + 'px';
      void f.offsetWidth;
      f.style.left = (to.left + 6) / z + 'px'; f.style.top = (to.top + 4) / z + 'px'; f.style.width = '26px'; f.style.height = '26px'; f.style.opacity = '0.2';
      setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); self.gear.classList.remove('got'); void self.gear.offsetWidth; self.gear.classList.add('got'); UI.sfx('equip'); }, 520);   // v0.99.73 the prize lands: clunk + chime
    }
    function finish() {
      if (phase >= 4) flyHome();
      timers.forEach(clearTimeout); clearInterval(rattle); if (glitter) clearInterval(glitter);
      self._pick = null; self.closeCards(); done();
    }
    stage.addEventListener('click', function (ev) { if (self.locked()) { ev.stopPropagation(); return; } tap(ev); });
    this.lockInput();
    // keys 1-4 / space: open it, skip the roll, then take it
    this._pick = function () { if (phase >= 4) finish(); else if (phase !== 1 && phase !== 3) tap(); };
    // v1.0.4 ENTER does it all; SPACE only opens the chest (it is the hop key: a hop too many must not skip the prize). Neither did anything: the game looked stuck
    this._ok = function (code) { if (self.locked() || !self._pick) return; if (code !== 'Space' || phase === 0) self._pick(); };
  };

  PC3.Hud.prototype.weapons = function (R) {
    var key = R.weapons.map(function (w) { return w.key + w.level + (w.evolved ? 'e' + (w.star || 1) : ''); }).join() + '|' + R.passiveOrder.map(function (k) { return k + R.passives[k]; }).join()
      + '|' + (R.itemOrder || []).map(function (k) { return k + R.items[k]; }).join();
    if (key === this._lastGear) return;
    this._lastGear = key;
    // v0.99.76 PokéBonk's slots: the PASSIVES + ITEMS as small tiles (a coloured bottom edge, a count
    // bubble) over the WEAPON squares (white, a key edge, a level badge, a cooldown curtain)
    var hp = '', hw = '', SL = PC.SNACK.SLOTS3D || {}, nw = SL.WEAPONS || 5, np = SL.PASSIVES || 5;
    R.passiveOrder.forEach(function (k) { var P = PC.SNACK.passive(k); hp += '<div class="g p"><img src="' + art(P.icon) + '"><b>' + R.passives[k] + '</b></div>'; });
    for (var pe = R.passiveOrder.length; pe < np; pe++) hp += '<div class="g p empty"></div>';
    // v0.99.2 ITEMS: their icon, a rarity-coloured edge, the stack count
    (R.itemOrder || []).forEach(function (k) {
      var I = PC3.ITEMS[k], c = PC3.ITEM_RAR[I.rar].col;
      hp += '<div class="g i" style="--ec:' + c + '"><img src="' + art(PC3.itemIcon(k)) + '"><b>' + (R.items[k] > 1 ? R.items[k] : '') + '</b></div>';
    });
    R.weapons.forEach(function (w) { hw += '<div class="g w' + (w.evolved ? ' evo' : '') + '"><img src="' + art(PC3.WEAPONS[w.key].icon) + '"><i class="cu"></i><b>' + (w.evolved ? '&#9733;' + (w.star || 1) : w.level === PC.SNACK.WEAPON_MAX ? 'MAX' : w.level) + '</b>' + (PC3.FLAVOR_OF && PC3.FLAVORS[PC3.FLAVOR_OF[w.key]] ? '<i class="fd" style="background:' + PC3.FLAVORS[PC3.FLAVOR_OF[w.key]].col + '"></i>' : '') + '</div>'; });
    for (var we = R.weapons.length; we < nw; we++) hw += '<div class="g w empty"></div>';
    this.gear.innerHTML = '<div class="h-prow">' + hp + '</div><div class="h-wrow">' + hw + '</div>';
    this._wslots = [].slice.call(this.gear.querySelectorAll('.g.w .cu'));
  };

  PC3.Hud.prototype.camCycle = function () {
    if (!PC3.camPreset) return;
    this.toast('CAMERA: ' + PC3.camPreset(), '#35d0ff');
    PC3.camSave();
  };
  PC3.Hud.prototype.status = function (text) {
    if (this._st === text) return;
    this._st = text;
    this.statusEl.textContent = text;
    this.statusEl.style.display = text ? 'block' : 'none';
  };
  // v0.99.50 (playtest: "we're also missing HP numbers on the boss"): the number on the bar
  function short(n) { n = Math.max(0, Math.ceil(n)); return n >= 100000 ? Math.round(n / 1000) + 'K' : n >= 10000 ? (n / 1000).toFixed(1).replace('.0', '') + 'K' : String(n); }
  PC3.Hud.prototype.boss = function (name, frac, hp, max) {
    if (!name) { this.bossEl.style.display = 'none'; return; }
    this.bossEl.style.display = 'block';
    this.bossName.textContent = name;
    this.bossFill.style.width = Math.max(0, frac * 100).toFixed(1) + '%';
    if (!this.bossHp) this.bossHp = el('div', 'h-bosshp', this.bossBar);
    this.bossHp.textContent = hp !== undefined ? short(hp) + ' / ' + short(max) : '';
  };
  // a boss ARRIVES: hazard bands slide in, WARNING scrolls, the name slams in red pixel letters
  PC3.Hud.prototype.bossIntro = function (tag, name, sub) {
    if (this.bossCard && this.bossCard.parentNode) this.bossCard.parentNode.removeChild(this.bossCard);
    if (this._ban && this._ban.parentNode) this._ban.parentNode.removeChild(this._ban);        // v0.99.79 the boss card has the screen
    var c = el('div', 'h-bosscard', this.root, '<div class="haz t"><span>WARNING &nbsp; WARNING &nbsp; WARNING &nbsp; WARNING &nbsp; WARNING &nbsp; WARNING &nbsp; WARNING</span></div>' +
      '<div class="mid"><div class="tag">' + tag + '</div><div class="nm"></div><div class="sub">' + (sub || '') + '</div></div><div class="haz b"><span>WARNING &nbsp; WARNING &nbsp; WARNING &nbsp; WARNING &nbsp; WARNING &nbsp; WARNING &nbsp; WARNING</span></div>');
    var nm = c.querySelector('.nm');
    if (PC3.UI) PC3.UI.title(nm, name, { col: 'red', scale: 7, depth: 3, max: Math.min(820, (window.innerWidth || 600) / (PC3.uiZ || 1) - 24) }); else nm.textContent = name;
    this.bossCard = c;
    setTimeout(function () { c.className += ' out'; }, 2300);
    setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 2800);
  };

  var toastSndT = 0;
  // v0.99.79 a phone held upright has room for ONE notice: the rest wait their turn (3 at most, never the
  // same one twice), and none show while a banner is up
  PC3.Hud.prototype.upright = function () { return (window.innerWidth || 1) / (window.innerHeight || 1) <= 0.8; };
  PC3.Hud.prototype.toast = function (text, col) {
    if (this.upright()) {
      var q = this._tq = this._tq || [];
      if (this._toastNow === text || q.some(function (x) { return x[0] === text; })) return;
      if (this._toastNow || Date.now() < (this._banT || 0)) { q.push([text, col]); while (q.length > 3) q.shift(); this._toastWait(); return; }
      this._toastNow = text; this._toastWait();
    }
    this._toast(text, col);
  };
  PC3.Hud.prototype._toastWait = function () {
    var self = this;
    if (this._tqT) return;
    this._tqT = setTimeout(function () {
      self._tqT = 0;
      if (Date.now() < (self._banT || 0)) { self._toastWait(); return; }
      self._toastNow = null;
      while (self.toasts.firstChild) self.toasts.removeChild(self.toasts.firstChild);
      var n = (self._tq || []).shift();
      if (n) self.toast(n[0], n[1]);
    }, Math.max(1500, (this._banT || 0) - Date.now()));
  };
  PC3.Hud.prototype._toast = function (text, col) {
    // v0.99.50 (playtest: "notifications should be a little more sound effect intentional"):
    // a chime with every notice, a warning tone for the red / orange ones (never two in 0.6 s)
    var now = Date.now();
    if (now - toastSndT > 600 && PC3.UI && !(PC3.game && PC3.game.state === 'intro')) { toastSndT = now; PC3.UI.sfx(/^#(ff6b6b|ff9d3b|d93a3a)/i.test(col || '') ? 'alert' : 'notify'); }
    var t = el('div', 'h-toast', this.toasts, text);
    t.style.setProperty('--tc', col || '#9a6bff');                    // v0.99.76 a white pill, the colour as its dot
    while (this.toasts.children.length > 3) this.toasts.removeChild(this.toasts.firstChild);
    setTimeout(function () { t.className += ' out'; }, 1600);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2100);
  };
  // ---- the DROP-IN stage intro (v0.99.34; v0.99.35 more pizazz) --------------
  // cinema bars, the stage card SLAMS in, a white flash, the hero's name card,
  // GO! out of spinning speed lines; the gameplay HUD waits for GO
  function gone(e, ms) { setTimeout(function () { if (e && e.parentNode) e.parentNode.removeChild(e); }, ms); }
  PC3.Hud.prototype.intro = function (stage, name, sub, goal, tier) {
    var R = this.root;
    ['introEl', 'lboxEl', 'heroCard'].forEach(function (k) { if (this[k]) { gone(this[k], 0); this[k] = null; } }, this);
    R.classList.remove('intro-out'); R.classList.add('intro');
    this.lboxEl = el('div', 'h-lbox', R, '<i class="t"></i><i class="b"></i>');
    var stars = '';
    for (var i = 0; i < (tier || 0); i++) stars += '<b>&#9733;</b>';
    this.introEl = el('div', 'h-intro', R, '<div class="band"></div><div class="stg">' + stage + '</div><div class="nm">' + name + '</div>' +
      (stars ? '<div class="stars">' + stars + '</div>' : '') + (sub ? '<div class="sub">' + sub + '</div>' : '') + (goal ? '<div class="goal">' + goal + '</div>' : ''));
    this.skipEl = el('div', 'h-skip', R, 'TAP TO SKIP');
    // v0.99.47: the stage name in the console's pixel lettering
    var nm = this.introEl.querySelector('.nm');
    if (nm && PC3.UI) PC3.UI.title(nm, name, { col: 'gold', scale: 8, depth: 3, max: Math.min(820, (window.innerWidth || 600) / (PC3.uiZ || 1) - 24) });
  };
  PC3.Hud.prototype.introCardOut = function () {
    if (this.introEl && this.introEl.className.indexOf('out') < 0) { this.introEl.className += ' out'; gone(this.introEl, 450); this.introEl = null; }
  };
  PC3.Hud.prototype.introFlash = function (a) {
    var f = el('div', 'h-flash', this.root);
    f.style.setProperty('--fa', a || 0.8);
    gone(f, 700);
  };
  PC3.Hud.prototype.introHero = function (id, col) {
    var H = PC.heroById ? PC.heroById(id) : null, c = col || [0.2, 0.8, 1];
    var rgb = 'rgb(' + Math.round(c[0] * 255) + ',' + Math.round(c[1] * 255) + ',' + Math.round(c[2] * 255) + ')';
    var src = 'assets/art3d/portrait_' + id + '.png?v=' + (window.PC_BUILD || 'dev');
    this.heroCard = el('div', 'h-herocard', this.root, '<img src="' + src + '"><div class="tx"><div class="hn">' + (H ? H.name : id.toUpperCase()) + '</div>' +
      '<div class="hr">' + (H && H.role ? H.role : '') + '</div></div>');
    this.heroCard.style.setProperty('--hc', rgb);
  };
  PC3.Hud.prototype.introGo = function () {
    var g = el('div', 'h-go', this.root, '<div class="lines"></div><div class="tx">GO!</div>');
    if (PC3.UI) PC3.UI.title(g.querySelector('.tx'), 'GO!', { col: 'lime', scale: 14, depth: 3, max: Math.min(500, (window.innerWidth || 600) / (PC3.uiZ || 1) - 30) });
    this.introCardOut();
    if (this.lboxEl) this.lboxEl.className += ' out';
    if (this.heroCard) this.heroCard.className += ' out';
    if (PC3.sfx && PC3.sfx.go) PC3.sfx.go();
    gone(g, 1000);
  };
  PC3.Hud.prototype.introDone = function () {
    var R = this.root;
    this.introCardOut();
    ['lboxEl', 'heroCard', 'skipEl'].forEach(function (k) { if (this[k]) { if (this[k].className.indexOf(' out') < 0) this[k].className += ' out'; gone(this[k], 500); this[k] = null; } }, this);
    if (R.classList.contains('intro')) { R.classList.remove('intro'); R.classList.add('intro-out'); setTimeout(function () { R.classList.remove('intro-out'); }, 600); }
  };
  // v0.99.79 ONE BIG ANNOUNCEMENT AT A TIME: a new banner takes the old one's place, and a banner waits for
  // a boss's WARNING card to leave (they used to pile up on top of each other)
  PC3.Hud.prototype.banner = function (big, small, col) {
    var self = this, up = this.upright();
    if (this.bossCard && this.bossCard.parentNode) {
      var bq = this._bq = this._bq || [];
      bq.push([big, small, col]); while (bq.length > 2) bq.shift();
      if (!this._bqT) this._bqT = setTimeout(function tick() {
        if (self.bossCard && self.bossCard.parentNode) { self._bqT = setTimeout(tick, 250); return; }
        var n = self._bq.shift();
        if (n) self.banner(n[0], n[1], n[2]);
        self._bqT = self._bq.length ? setTimeout(tick, 2500) : 0;
      }, 250);
      return;
    }
    if (this._ban && this._ban.parentNode) this._ban.parentNode.removeChild(this._ban);
    this._banT = Date.now() + 2400; this.root.classList.add('h-banning');
    setTimeout(function () { if (Date.now() >= self._banT) self.root.classList.remove('h-banning'); }, 2450);
    var b = this._ban = el('div', 'h-banner', this.root, '<div class="big">' + big + '</div><div class="small">' + (small || '') + '</div>');
    if (PC3.UI) PC3.UI.title(b.querySelector('.big'), big, { col: col || 'gold', scale: up ? 5 : 8, depth: 3, max: Math.min(760, (window.innerWidth || 600) / (PC3.uiZ || 1) - (up ? 84 : 30)) });
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 2600);
  };
  PC3.Hud.prototype.chest = function (got, gold) {
    var h = '<div class="big">CHEST!</div>';
    got.forEach(function (g) { h += '<div class="line">' + g + '</div>'; });
    h += '<div class="line gold">+' + Math.round(gold) + ' GOLD</div>';
    var b = el('div', 'h-banner chest', this.root, h);
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 2600);
  };

  // chest pointer: an edge arrow toward the nearest chest
  PC3.Hud.prototype.pointers = function (R) {
    // a dropped chest first; else the BOSS PORTAL (v0.90.0: a purple arrow)
    var pig = R.cityPig, c = pig || R.chests[0], port = !c && R.portal && (!R.finalFight || R.portal.next), ak = pig ? 'g' : port ? 'p' : 'c';      // v0.99.96 the RUNAWAY PIGGY BANK first
    if (port) c = R.portal;
    if (this._arrowKind !== ak) {
      this._arrowKind = ak;
      this.arrow.innerHTML = pig ? '<img src="' + art('item_piggy') + '">' : port ? '<div class="h-portarrow">!</div>' : '<img src="' + art('pickup_chest_1') + '">';
    }
    if (!c) { this.arrow.style.display = 'none'; return; }
    var cv = PC3.engine.getRenderingCanvas(), W = cv.clientWidth / (PC3.uiZ || 1), H = cv.clientHeight / (PC3.uiZ || 1);
    var p = this.project(c.x, c.y, 0.6);
    if (p && p.x > 20 && p.x < W - 20 && p.y > 60 && p.y < H - 20) { this.arrow.style.display = 'none'; return; }
    var dx = c.x - R.px, dy = c.y - R.py;
    var X = dx / U, Z = -dy / U, a = X * PC3.camRight.x + Z * PC3.camRight.z, f = X * PC3.camFwd.x + Z * PC3.camFwd.z;
    var ang = Math.atan2(-f, a), r = Math.min(W, H) * 0.42;
    this.arrow.style.display = 'block';
    this.arrow.style.left = (W / 2 + Math.cos(ang) * r - 16) + 'px';
    this.arrow.style.top = (H / 2 + Math.sin(ang) * r - 16) + 'px';
  };

  // ---- overlays ------------------------------------------------------
  PC3.HudKit = { el: el, art: art, panelIn: function () { return panelIn.apply(null, arguments); }, titleOf: function () { return titleOf.apply(null, arguments); } };      // for windows made in other files (events3d DARES)
  // the overlays are console panels with pixel titles (v0.99.47)
  function titleOf(parent, text, col, scale) {
    var t = el('div', 'h-ctitle', parent);
    if (PC3.UI) PC3.UI.title(t, text, { col: col || 'gold', scale: scale || 5, max: Math.min(560, (window.innerWidth || 600) / (PC3.uiZ || 1) - 50) });
    else t.textContent = text;
    return t;
  }
  function panelIn(o, label, w) {
    if (!PC3.UI) return o;
    PC3.UI.wire(o);
    var b = PC3.UI.panel(o, label);
    b._panel.style.width = w || 'min(94vw, 640px)';
    return b;
  }
  // v0.99.65 (Step 0) THE INPUT LOCK: a window that wants a choice (level-up, shrine,
  // chest) ignores taps, clicks and pick keys for a moment after it opens, so a key
  // or tap meant for the game never picks a card by accident. A window that follows
  // right after another (a run of level-ups) locks for a shorter beat.
  var LOCK_MS = 450, LOCK_AGAIN_MS = 220;
  PC3.Hud.prototype.lockInput = function (list) {
    var now = performance.now(), again = now - (this._closeT || -1e9) < 900;
    this._lockUntil = now + (again ? LOCK_AGAIN_MS : LOCK_MS);
    if (list) { list.classList.add('h-lock'); setTimeout(function () { list.classList.remove('h-lock'); }, again ? LOCK_AGAIN_MS : LOCK_MS); }
  };
  PC3.Hud.prototype.locked = function () { return performance.now() < (this._lockUntil || 0); };
  // ---- v0.99.83 THE BLENDER (fusion3d.js) ------------------------------------------------------
  PC3.fuseChips = function (D) {
    var F = PC3.FLAVORS, h = '', two = D.fls.length && D.fls[0] !== D.fls[1] ? D.fls : D.fls.slice(0, 1);
    two.forEach(function (f) { h += ' <span class="fv" style="--fv:' + F[f].col + '">' + F[f].name + '</span>'; });
    return h;
  };
  // pick what to make: both weapons, what they become and why it fits
  PC3.Hud.prototype.fuseWindow = function (P, R, pick, no) {
    var o = this.overlay, self = this, W = PC3.WEAPONS; o.innerHTML = ''; o.style.display = 'flex';
    var body = panelIn(o, 'THE BLENDER: PICK A FUSION', 'min(96vw, 1060px)'); if (body._panel) body._panel.classList.add('ui-open');
    titleOf(body, 'FUSE 2 WEAPONS!', 'white').classList.add('rib');
    var list = el('div', 'h-cards h-fuse', body); if (PC3.UI) PC3.UI.sfx('uiOpen');
    this._pick = function (i) { if (P[i]) { self._pick = null; if (PC3.UI) PC3.UI.sfx('uiClick'); pick(P[i]); } };
    P.forEach(function (p, i) {
      var K = PC3.FUSION_KIND[p.D.kind], n = R.fuseStars(p.a, p.b), st = ''; for (var s = 0; s < 5; s++) st += s < n ? '&#9733;' : '<i>&#9733;</i>';
      var b = el('button', 'h-card fz', list, '<div class="cb" style="--rc:' + K[1] + '"><span class="rp" style="color:' + K[1] + '">' + K[0] + '</span><span class="mx"><img src="' + art(W[p.a.key].icon) + '"><em>+</em><img src="' + art(W[p.b.key].icon) + '"></span><img class="to" src="' + art(W[p.D.key].icon) + '"></div>' +
        '<div class="ct"><div class="cn">' + p.D.name + '</div><div class="cs"><span class="st">' + st + '</span>' + PC3.fuseChips(p.D) + '</div><div class="cd">' + p.D.line + '</div><div class="cx">' + (p.a.title || W[p.a.key].title) + ' + ' + (p.b.title || W[p.b.key].title) + '</div></div>' + (i < 4 ? '<div class="ck">' + (i + 1) + '</div>' : ''));
      b.style.setProperty('--rc', K[1]); b.style.animationDelay = (i * 0.05) + 's';
      b.addEventListener('click', function (e) { e.stopPropagation(); if (!self.locked() && self._pick) self._pick(i); });
    });
    el('div', 'h-fnote', body, 'The two become one and keep all their upgrades. You get a weapon slot back!');
    var row = el('div', 'h-tools', body), bt = el('button', 'h-tool t-skip', row, 'NOT NOW');
    bt.addEventListener('click', function (e) { e.stopPropagation(); if (self.locked()) return; if (PC3.UI) PC3.UI.sfx('uiBack'); no(); });
    this.lockInput(list);
  };
  // the show: both go in the jar, it whirrs, out comes the new one
  PC3.Hud.prototype.blendShow = function (p, icons, w, done) {
    var o = this.overlay, self = this, D = p.D, T = [], over = false, ended = false, col = PC3.FUSION_KIND[D.kind][1]; o.innerHTML = ''; o.style.display = 'flex'; this._pick = null;
    var box = el('div', 'h-blend', o), F = PC3.FLAVORS, c1 = D.fls[0] ? F[D.fls[0]].col : '#ff8fe0', c2 = D.fls[1] ? F[D.fls[1]].col : '#5ad0ff'; box.style.setProperty('--c1', c1); box.style.setProperty('--c2', c2); box.style.setProperty('--rc', col);
    el('div', 'rays', box); el('div', 'sw', box); el('img', 'jar', box).src = art('icon_blender'); el('img', 'in a', box).src = art(icons[0]); el('img', 'in b', box).src = art(icons[1]);
    var res = el('img', 'res', box), nm = el('div', 'nm', box), ds = el('div', 'ds', box); res.src = art(PC3.WEAPONS[D.key].icon);
    function sfx(n) { if (PC3.UI) PC3.UI.sfx(n); }
    function at(ms, fn) { T.push(setTimeout(fn, ms)); }
    function show() {
      if (over) return; over = true; T.forEach(clearTimeout); box.classList.add('go', 'out'); sfx('fused');
      if (PC3.UI) PC3.UI.title(nm, D.name, { col: 'gold', scale: 5, max: Math.min(560, (window.innerWidth || 600) / (PC3.uiZ || 1) - 40) }); else nm.textContent = D.name;
      ds.innerHTML = (p.isNew ? '<b class="nw">NEW FUSION! ' + PC3.fusionsFound() + ' OF ' + PC3.FUSION_IDS.length + '</b>' : '') + '<div>' + D.line + '</div><div class="ch">' + PC3.fuseChips(D) + '</div>';
      setTimeout(function () { if (ended) return; var b = el('button', 'h-btn main', box, "LET'S GO!"); b.addEventListener('click', function (e) { e.stopPropagation(); if (PC3.UI) PC3.UI.sfx('uiClick'); fin(); }); }, 450);
      setTimeout(function () { if (!ended) self._pick = function () { fin(); }; }, 700);      // v1.0.7 (it took over the level-up cards that came after)
    }
    function fin() { if (ended) return; ended = true; self.closeCards(); done(); }
    at(60, function () { box.classList.add('go'); sfx('whoosh'); }); at(560, function () { box.classList.add('whir'); sfx('blend'); }); at(1600, show);
    box.addEventListener('click', function (e) { e.stopPropagation(); if (!over && !self.locked()) show(); });
    this.lockInput(null); this._blend = { show: show, fin: fin };
  };
  // v0.99.82 the weapon's FLAVOR on its card
  function flavChip(c) {
    if (PC3.FUSIONS && PC3.FUSIONS[c.key]) return PC3.fuseChips(PC3.FUSIONS[c.key]);      // v0.99.83 both of its flavors
    var F = c.kind !== 'p' && PC3.FLAVOR_OF && PC3.FLAVORS[PC3.FLAVOR_OF[c.key]];
    return F ? ' <span class="fv" style="--fv:' + F.col + '">' + F.name + '</span>' : '';
  }
  PC3.Hud.prototype.cards = function (title, opts, pick, tools) {
    var o = this.overlay, self = this;
    this._banish = false;
    o.innerHTML = '';
    o.style.display = 'flex';
    // v0.99.76 PokéBonk's level-up: no box; a skewed striped RIBBON for the title, the CARDS in a row
    var body = panelIn(o, /SHRINE/.test(title) ? 'SHRINE CONSOLE: PICK A BOOST' : 'UPGRADE MATRIX: PICK ONE', 'min(96vw, 1060px)');
    if (body._panel) body._panel.classList.add('ui-open');
    titleOf(body, title, 'white').classList.add(/SHRINE/.test(title) ? 'rib-lime' : 'rib');
    var list = el('div', 'h-cards', body);
    if (PC3.UI) PC3.UI.sfx('uiOpen');
    // v0.99.73 a hand with a RARE card or better rings its tier as it opens (the loot ladder)
    var RI = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 }, bestR = -1;
    opts.forEach(function (c) { var ri = c && c.rar ? RI[c.rar.id] : -1; if (ri > bestR) bestR = ri; });
    if (bestR >= 2 && PC3.UI) setTimeout(function () { PC3.UI.sfx(['', '', 'loot2', 'reveal', 'revealBig'][bestR]); }, 180);
    this._pick = function (i) { if (opts[i] && self._banish && tools && tools.onBanish) { self._banish = false; if (PC3.UI) PC3.UI.sfx('uiBack'); tools.onBanish(opts[i]); return; } if (opts[i]) {      /* v1.0.2 BANISH works with the number keys too */ self._pick = null; if (PC3.UI) PC3.UI.sfx('uiClick'); pick(opts[i]); } };
    opts.forEach(function (c, i) {
      // v0.99.76 THE CARD (PokéBonk's anatomy): a band in the rarity colour holding the 64 px icon, a rarity
      // pill + a NEW / UPGRADE pill on it, then the title, its level line, the lines, the key hint
      var rid = c.rar ? c.rar.id : 'common', rcol = c.rar ? c.rar.col : '#a2abc0', isNew = /NEW/.test(c.tag || '');
      var b = el('button', 'h-card r-' + rid, list,
        '<div class="cb" style="--rc:' + rcol + '">' + (c.rar ? '<span class="rp" style="color:' + rcol + '">' + c.rar.name + '</span>' : '') +
        '<span class="np">' + (isNew ? 'NEW' : 'UPGRADE') + '</span><img src="' + art(c.icon) + '"></div>' +
        '<div class="ct"><div class="cn">' + c.title + '</div><div class="cs">' + (c.tag || '') + flavChip(c) + '</div><div class="cd">' + c.desc + '</div>' + (c.note ? '<div class="cx' + (/^None/.test(c.note) ? ' off' : '') + '">' + c.note + '</div>' : '') + (c.note2 ? '<div class="cx co">' + c.note2 + '</div>' : '') + '</div><div class="ck">' + (i + 1) + '</div>');
      b.style.setProperty('--rc', rcol); b.style.animationDelay = (i * 0.05) + 's';
      if (c.col) b.className += ' rare';
      b.addEventListener('click', function (e) {
        e.stopPropagation(); if (self.locked()) return;
        if (self._banish && tools && tools.onBanish) { self._banish = false; if (PC3.UI) PC3.UI.sfx('uiBack'); tools.onBanish(opts[i]); return; }
        if (self._pick) self._pick(i);
      });
    });
    // v0.99.66 REROLL / SKIP / BANISH (PokéBonk: 2 / 2 / 1 a run, more from the shop)
    if (tools && (tools.reroll || tools.skip || tools.banish)) {
      var row = el('div', 'h-tools', body);
      [['reroll', 'REROLL', tools.onReroll], ['skip', 'SKIP', tools.onSkip], ['banish', 'BANISH', null]].forEach(function (t) {
        var n = tools[t[0]] || 0, bt = el('button', 'h-tool t-' + t[0] + (n ? '' : ' off'), row, t[1] + ' <b>' + n + '</b>');
        bt.addEventListener('click', function (e) {
          e.stopPropagation(); if (self.locked() || !n) { if (PC3.UI && !n) PC3.UI.sfx('uiDeny'); return; }
          if (t[0] === 'banish') { self._banish = !self._banish; list.classList.toggle('banish', self._banish); if (PC3.UI) PC3.UI.sfx('uiToggle'); if (self._banish) self.toast('PICK A CARD TO BANISH', '#ff6b6b'); return; }
          if (PC3.UI) PC3.UI.sfx('uiClick');
          t[2]();
        });
      });
    }
    this.lockInput(list); this.fitWin();
  };
  // v1.0.0 a window without a box (cards, dares) shrinks a little on a very low screen instead of hiding its keys
  PC3.Hud.prototype.fitWin = function () {
    var o = this.overlay, p = o.querySelector('.ui-open'); if (!p) return; p.style.zoom = '';
    for (var i = 0, z = 1; i < 4 && o.scrollHeight > o.clientHeight + 1 && z > 0.6; i++) { z *= Math.min(0.98, o.clientHeight / o.scrollHeight); p.style.zoom = z.toFixed(3); }
  };
  window.addEventListener('resize', function () { setTimeout(function () { if (PC3.hud) PC3.hud.fitWin(); }, 60); });
  PC3.Hud.prototype.closeCards = function () { if (this._pick || this.overlay.style.display !== 'none') this._closeT = performance.now(); this.overlay.style.display = 'none'; this.overlay.innerHTML = ''; this._pick = this._ok = null; };
  PC3.Hud.prototype.key = function (code) {
    var m = /^(Digit|Numpad)([1-4])$/.exec(code);
    if (m && this._pick && !this.locked()) this._pick(parseInt(m[2], 10) - 1);
    if ((code === 'Enter' || code === 'NumpadEnter' || code === 'Space') && this._ok) this._ok(code);                // v0.99.97 the dares' big key
  };

  var MENU_COL = { 'PAUSED': 'cyan', 'READY?': 'lime', 'YOU WON!': 'gold', 'YOU SURVIVED!': 'lime', 'LUNCH IS OVER!': 'red' };
  PC3.Hud.prototype.menu = function (title, sub, buttons, label) {
    var o = this.overlay;
    o.innerHTML = '';
    o.style.display = 'flex';
    var body = panelIn(o, label || (title === 'PAUSED' ? 'SYSTEM PAUSED' : /WON|SURVIVED|OVER/.test(title) ? 'MISSION REPORT' : 'SNACK LAB CONSOLE'), 'min(92vw, 440px)');
    titleOf(body, title, MENU_COL[title] || 'gold').classList.add('h-mt');
    if (body._panel) { body._panel.classList.add('h-menup'); body._panel.classList.toggle('two', !!sub); }      // v1.0.0 its keys are always on the screen (wide: beside the sheet)
    if (sub) el('div', 'h-sub', body, sub.replace('<div class="res">', '<div class="res ui-screen">'));
    var list = el('div', 'h-btns', body);
    buttons.forEach(function (b) {
      var e = el('button', 'h-btn' + (b.main ? ' main' : ''), list, b.label);
      if (b.id) e.id = b.id;
      e.addEventListener('click', function (ev) { ev.stopPropagation(); if (PC3.UI) PC3.UI.sfx(/BACK|MENU|QUIT/.test(b.label) ? 'uiBack' : 'uiClick'); b.fn(); });
    });
  };
  // v0.99.82 a combo's name (6 at once at most: the oldest gives way)
  PC3.Hud.prototype.combo = function (x, y, alt, name, col) {
    if (!this.cbs) { this.cbs = []; for (var i = 0; i < 6; i++) { var e = el('div', 'h-combo', this.numLayer); e.style.display = 'none'; this.cbs.push({ el: e, t: 0 }); } }
    var b = this.cbs[0]; for (var j = 1; j < 6; j++) if (this.cbs[j].t < b.t) b = this.cbs[j];
    b.x = x; b.y = y; b.alt = alt; b.t = 1.0; b.el.textContent = name; b.el.style.color = col;
  };
  // v0.99.81 the big move's CUT-IN: a slanted band races across with the hero's portrait and the move's name
  PC3.Hud.prototype.ultCut = function (id, name, col, sup) {
    if (this._cut && this._cut.parentNode) this._cut.parentNode.removeChild(this._cut);
    if (this._ban && this._ban.parentNode) this._ban.parentNode.removeChild(this._ban);
    this._banT = Date.now() + 1200;                                              // notices wait for it
    var up = this.upright(), c = this._cut = el('div', 'h-ultcut' + (sup ? ' super' : ''), this.root, '<div class="band"><i></i></div><img src="' + ((PC3.game && PC3.game.suitFace && PC3.game.suitFace()) || 'assets/art3d/portrait_' + id + '.png?v=' + (window.PC_BUILD || 'dev')) + '"><div class="tx">' + (sup ? '<b>SUPER</b>' : '') + '<div class="nm"></div></div>');
    c.style.setProperty('--uc', col);
    if (PC3.UI) PC3.UI.title(c.querySelector('.nm'), name + '!', { col: 'white', scale: up ? 6 : 9, max: Math.min(620, (window.innerWidth || 600) / (PC3.uiZ || 1) * (up ? 0.44 : 0.52)) }); else c.querySelector('.nm').textContent = name + '!';
    setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 1150);
  };
  PC3.Hud.prototype.ultNo = function () {                                          // not full yet: a shake and a soft no
    var b = this.ultBtn; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); this._ultC = null; if (PC3.UI) PC3.UI.sfx('uiDeny');
  };
  // v0.99.79 YOUR RUN, on the pause screen: where you are and everything you carry
  PC3.Hud.prototype.runSheet = function (R) {
    var SD = R.sdef ? R.sdef() : null, ZN3 = PC.SNACK.ZONES3D, TT = (PC.SNACK.TIERS3D || [])[(PC3.tier || 1) - 1];
    function s(icon, n, ec) { return '<div class="s"' + (ec ? ' style="--ec:' + ec + '"' : '') + '><img src="' + art(icon) + '">' + (n ? '<b>' + n + '</b>' : '') + '</div>'; }
    var h = '<div class="h-sheet"><div class="l1">' + (SD ? SD.name : '') + '</div><div class="l2">' + (R.endless ? 'ENDLESS LUNCH &nbsp; COURSE ' + ((R.stageI || 0) + 1) : (ZN3 ? 'ZONE ' + ((R.stageI || 0) + 1) + ' OF ' + ZN3.COUNT + ' &nbsp; ' : '') + (TT ? TT.label : '')) +
      '</div><div class="l2">SNACKS STOPPED <b>' + R.kills + '</b> &nbsp; GOLD <b>' + R.gold + '</b></div><div class="set">';
    R.weapons.forEach(function (w) { h += s(PC3.WEAPONS[w.key].icon, w.evolved ? '&#9733;' + (w.star || 1) : w.level === PC.SNACK.WEAPON_MAX ? 'MAX' : w.level, w.evolved ? '#ffc93c' : ''); });
    h += '</div><div class="set">';
    R.passiveOrder.forEach(function (k) { h += s(PC.SNACK.passive(k).icon, R.passives[k], '#6fd24a'); });
    (R.itemOrder || []).forEach(function (k) { h += s(PC3.itemIcon(k), R.items[k] > 1 ? R.items[k] : '', PC3.ITEM_RAR[PC3.ITEMS[k].rar].col); });
    h += '</div>';
    var BM = PC3.BIG_MOVES && (PC3.BIG_MOVES[R.heroId] || PC3.BIG_MOVES.danny);
    if (BM && R.ultName) h += '<div class="l2">BIG MOVE: <b>' + R.ultName() + '</b> &nbsp; ' + (R.ult >= 2 ? 'SUPER!' : R.ult >= 1 ? 'READY!' : Math.floor((R.ult || 0) * 100) + '%') + '</div>';
    var FN = R.fuseNeeds ? R.fuseNeeds() : [];                    // v0.99.83 what can fuse, or what is closest
    if (FN.length) h += '<div class="l2 fz">' + (R.fusePairs().length ? 'READY FOR THE BLENDER: ' : 'NEXT FUSION: ') + FN.join('<br>') + '</div>';
    if (R.dare && R.dare.on) h += '<div class="l2">DARES: <b>' + R.dare.ids.map(function (k) { return PC3.DARES[k].name; }).join(', ') + '</b></div>';
    if (PC3.COMBOS) h += '<div class="l2">COMBOS THIS RUN: <b>' + (R.combos || 0) + '</b> &nbsp; FOUND <b>' + PC3.combosFound() + ' OF 6</b></div>';
    if (PC3.Goals && !R.noGoals) h += PC3.Goals.jobLines();         // v0.99.90 today's three
    return h + '</div>';
  };
  PC3.Hud.prototype.results = function (r) {
    var sub = '<div class="res">' +
      '<div>SURVIVED <b>' + clock(r.t) + '</b></div>' +
      (r.cleared && !r.king ? '<div>OVERTIME <b>' + clock(r.ot) + '</b></div>' : '') +
      (r.endless ? '<div>KINGS BEATEN <b>' + r.endless.kings + '</b></div>' : r.stages > 1 ? '<div>' + (PC.SNACK.ZONES3D ? 'ZONE' : 'STAGE') + ' <b>' + r.stage + ' / ' + r.stages + '</b></div>' : '') +
      '<div>LEVEL <b>' + r.level + '</b></div>' +
      '<div>SNACKS STOPPED <b>' + r.kills + '</b></div>' +
      '<div>GOLD <b>' + r.gold + '</b></div>' +
      '<div class="note">Spend your gold in the SHOP on the main menu.</div>' +
      '<div class="note">' + (r.endless ? (r.endless.isNew ? '<b style="color:#ffc93c">NEW RECORD!</b>' : 'BEST ' + clock(r.endless.t) + ', ' + r.endless.k + (r.endless.k === 1 ? ' KING' : ' KINGS')) : 'BEST ' + clock(r.best)) + '</div></div>';
    if (r.king) sub = sub.replace('<div class="res">', '<div class="res"><div style="color:#f2c33c">YOU BEAT <b>' + (r.kingName || 'KING FRANK') + '</b>!</div>');
    var TD = PC.SNACK.TIERS3D && PC.SNACK.TIERS3D[(r.tier || 1) - 1];
    if (r.endless) sub = sub.replace('<div class="res">', '<div class="res"><div style="color:#c79bff">ENDLESS LUNCH</div>');
    else if (TD) sub = sub.replace('<div class="res">', '<div class="res"><div style="color:' + TD.col + '">TIER ' + r.tier + ': ' + TD.label + '</div>');
    if (r.opened) sub = sub.replace('<div class="note">BEST', '<div style="color:#a8e04a">TIER ' + r.opened + ' UNLOCKED!</div><div class="note">BEST');
    // v0.99.90 (phase 7) what this run did for you: a medal, goals, jobs, gold to claim
    var P = r.rep, GO = PC3.Goals, h = '', gb = null;
    if (P && GO) {
      if (P.medal) h += '<div class="g-won">' + GO.medalIcon(P.medal.m) + '<span style="color:' + GO.MEDALS[P.medal.m].col + '">' + GO.MEDALS[P.medal.m].name + ' MEDAL!</span></div>' +
        '<div class="note">' + (P.medal.newFast ? (P.medal.was ? 'NEW FASTEST WIN! (WAS ' + clock(P.medal.was) + ')' : 'YOUR FIRST WIN HERE!') : 'FASTEST WIN ' + clock(P.medal.fast)) + '</div>';
      var did = P.jobs.map(function (j) { return ['JOB DONE', GO.JOB[j.id].how(j), j.gold]; }).concat(P.goals.map(function (g) { return ['GOAL DONE', g.how, g.gold]; }));
      did.slice(0, 4).forEach(function (q) { h += '<div class="g-did"><i>' + q[0] + '</i><span>' + q[1] + '</span><b>+' + q[2] + '</b></div>'; });
      if (did.length > 4) h += '<div class="note">AND ' + (did.length - 4) + ' MORE!</div>';
      if (P.waiting) gb = { label: 'CLAIM YOUR GOLD (' + P.waiting + ')', fn: function () { try { sessionStorage.removeItem('pc3d.quick'); sessionStorage.setItem('pc3d.page', 'goals'); } catch (e) {} PC3.leave(); } };
      if (P.hero && PC3.HeroLv) h = PC3.HeroLv.report(P.hero) + h;                    // v0.99.94 the hero's own level
      if (h) sub = sub.replace('<div class="note">Spend your gold', h + '<div class="note">Spend your gold');
      if (gb) sub = sub.replace('<div class="note">Spend your gold in the SHOP on the main menu.</div>', '');
    }
    this.menu(r.king ? 'YOU WON!' : 'LUNCH IS OVER!', sub, [      // v1.0.7 (it said YOU SURVIVED! to someone who had just been knocked out)
      { label: 'PLAY AGAIN', main: true, fn: function () { PC3.leave(); } },
    ].concat(gb ? [gb] : []).concat([
      { label: 'MAIN MENU', fn: function () { try { sessionStorage.removeItem('pc3d.quick'); } catch (e) {} PC3.leave(); } },
    ]));
  };
})();
