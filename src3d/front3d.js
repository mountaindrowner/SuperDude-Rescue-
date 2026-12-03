// front3d.js - MAIN STREET 3D's front end (v0.92.0, the Megabonk homage):
// a crisp menu over the BLURRED, LIVE city (the camera slowly circles
// Danny), then HERO SELECT (rank, runs, a one-line sheet, starting weapon
// and passive, skins), STAGE SELECT (best time, wins, difficulty TIERS),
// SETTINGS, and the start: fade out, a loading card, music, and Danny
// TELEPORTS IN with a pop. Records live in localStorage 'pc3d.rec' (every
// access in try/catch: itch's iframe can throw).
window.PC3 = window.PC3 || {};
(function () {
  function art(k) { return 'assets/art/' + k + '.png?v=' + (window.PC_BUILD || 'dev'); }
  // 3D-only art that replaces the 2D game's (v0.99.18: Danny's portrait from his HD sprite)
  var ART3D_OVER = { portrait_danny: 1, portrait_kevin: 1, portrait_carlos: 1 };   // HD portraits, tools/art/pl3d/portrait3d.py
  function heroArt(k) { return ART3D_OVER[k] ? 'assets/art3d/' + k + '.png?v=' + (window.PC_BUILD || 'dev') : art(k); }
  function el(tag, cls, parent, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function clock(s) { return PC3.clock ? PC3.clock(s) : Math.floor(s) + 's'; }

  // ---- records -----------------------------------------------------------
  var Rec = PC3.Rec = {
    data: null,
    load: function () {
      var d = null;
      try { d = JSON.parse(localStorage.getItem('pc3d.rec') || 'null'); } catch (e) { d = null; }
      if (!d || typeof d !== 'object') {
        d = { runs: 0, wins: [0, 0, 0], best: [0, 0, 0], tierOpen: 1, hero: 'danny', tier: 1 };
        // carry the old single records over (v0.90.0 and before)
        try {
          d.best[0] = parseFloat(localStorage.getItem('pc3d.best') || '0') || 0;
          if (localStorage.getItem('pc3d.won')) { d.wins[0] = 1; d.tierOpen = 2; }
        } catch (e) {}
      }
      if (!d.wins || d.wins.length < 3) d.wins = [0, 0, 0];
      if (!d.best || d.best.length < 3) d.best = [0, 0, 0];
      // v0.99.3: records PER STAGE (d.by[stage]); the old ones become MAIN STREET's
      if (!d.by || typeof d.by !== 'object') d.by = { street: { wins: d.wins, best: d.best, tierOpen: d.tierOpen | 0 || 1 } };
      if (d.stage !== 'park' && d.stage !== 'suburbs' && d.stage !== 'labs' && d.stage !== 'under') d.stage = 'street';
      Rec.data = d;
      var c = Rec.cur();
      d.tier = Math.max(1, Math.min(c.tierOpen, d.tier | 0 || 1));
      return d;
    },
    // the selected stage's records
    cur: function (stage) {
      var d = Rec.data, k = stage || d.stage || 'street';
      var c = d.by[k] || (d.by[k] = { wins: [0, 0, 0], best: [0, 0, 0], tierOpen: 1 });
      if (!c.wins || c.wins.length < 3) c.wins = [0, 0, 0];
      if (!c.best || c.best.length < 3) c.best = [0, 0, 0];
      c.tierOpen = Math.max(1, Math.min(3, c.tierOpen | 0 || 1));
      return c;
    },
    get: function () { return Rec.data || Rec.load(); },
    save: function () { try { localStorage.setItem('pc3d.rec', JSON.stringify(Rec.get())); } catch (e) {} },
    // end of a run: returns the tier newly unlocked (or 0)
    commit: function (tier, t, won) {
      var d = Rec.get(), c = Rec.cur(), i = tier - 1, opened = 0;
      d.runs++;
      c.best[i] = Math.max(c.best[i] || 0, t);
      if (won) {
        c.wins[i] = (c.wins[i] || 0) + 1;
        if (tier < 3 && c.tierOpen <= tier) { c.tierOpen = tier + 1; opened = tier + 1; }
      }
      Rec.save();
      return opened;
    },
    wins: function () { var d = Rec.get(), n = 0; for (var k in d.by) n += d.by[k].wins[0] + d.by[k].wins[1] + d.by[k].wins[2]; return n; },
    rank: function () { var d = Rec.get(), n = 1; for (var k in d.by) n += d.by[k].wins[0] + d.by[k].wins[1] * 2 + d.by[k].wins[2] * 3; return n; },
  };

  // the heroes. v0.99.16 (Mark: "only stick to Danny, Kevin and Carlos right
  // now"): the crew with his concept designs; the rest stay in the code,
  // HIDDEN from the picker (drop `hidden` to bring one back)
  var ALL_HEROES = [
    { id: 'danny', line: 'The hero of Adventure City. Big heart, bigger ray gun.', weapon: 'resizer', open: true },
    { id: 'victoria', line: 'Time tech with a pocket full of sentry turrets.', weapon: 'sentry', open: true, hidden: true },
    { id: 'josh', line: 'Zookeeper with a spinning rope and a soft spot for critters.', weapon: 'lasso', open: true, hidden: true },
    { id: 'kevin', line: 'Captain who calls a rescue jet down on the biggest crowd.', weapon: 'strike', open: true },
    { id: 'carlos', line: 'Galaxy guide who charges up one mighty comet beam.', weapon: 'beam', open: true },
    { id: 'nayah', line: 'Nature expert whose thorn seeds sting and slow.', weapon: 'seeds', open: true, hidden: true },
  ];
  var HEROES = ALL_HEROES.filter(function (h) { return !h.hidden; });
  PC3.HERO_IDS = HEROES.map(function (h) { return h.id; });
  var STAGES = [
    { id: 'street', name: 'MAIN STREET', line: 'Downtown, the plaza, the construction yard and more. Find the portal and beat KING FRANK.', col: '#f2c33c', open: true },
    { id: 'park', name: 'ADVENTURE PARK', line: 'Woods, hills, a big pond and a playground. Fruit and veggie snacks, and KING BROCCOLISK.', col: '#a8e04a', open: true },
    { id: 'suburbs', name: 'SWEET SUBURBS', line: 'Cul-de-sacs, a bakery, candy lane and backyard pools. Desserts on the loose, and KING CAKE.', col: '#ff9ecb', open: true },
    { id: 'labs', name: 'SUPER DUDE LABS', line: 'Control rooms, a reactor, a tank yard and the goo works. Junk food gone wild, and KING BEHEMOTH.', col: '#35d0ff', open: true },
    { id: 'under', name: 'THE UNDERGROUND', line: 'Slime canals, crystal caves, a mushroom grove and the old subway. Slimes and leftovers, and the GLOOP KING.', col: '#b45ce8', open: true },
  ];

  PC3.Front = function (hud, run, onGo) {
    this.hud = hud; this.run = run; this.onGo = onGo;
    this.root = el('div', 'f-root', document.body);
    this.screen = null; this.heroI = 0;
    Rec.load();
    for (var hi = 0; hi < HEROES.length; hi++) if (HEROES[hi].id === Rec.get().hero) this.heroI = hi;
  };
  var F = PC3.Front.prototype;

  F.open = function () {
    this.root.style.display = 'flex';
    this.hud.root.style.visibility = 'hidden';
    this.main();
  };
  F.close = function () {
    this.root.style.display = 'none';
    this.root.innerHTML = '';
    this.hud.root.style.visibility = '';
    this.screen = null;
  };
  F.page = function (name, title) {
    this.root.innerHTML = '';
    this.screen = name;
    var p = el('div', 'f-page f-' + name, this.root);
    if (title) el('div', 'f-title', p, title);
    this._main = null;
    return p;
  };
  F.btn = function (parent, label, fn, main, cls) {
    var b = el('button', 'f-btn' + (main ? ' main' : '') + (cls ? ' ' + cls : ''), parent, label);
    b.addEventListener('click', function (e) { e.stopPropagation(); try { if (PC.audio && PC.audio.cardSelect) PC.audio.cardSelect(); } catch (er) {} fn(); });
    if (main) this._main = fn;
    return b;
  };
  F.key = function (code) {
    if ((code === 'Enter' || code === 'Space') && this._main) { this._main(); return true; }
    if (code === 'Escape' && this._back) { this._back(); return true; }
    return false;
  };

  // ---- MAIN MENU ------------------------------------------------------------
  F.main = function () {
    var self = this, p = this.page('main');
    el('div', 'f-logo', p, '<div class="f-small">PORTION CONTROL</div><div class="f-big">MAIN STREET <span>3D</span></div>');
    var b = el('div', 'f-btns', p);
    this.btn(b, 'PLAY', function () { self.heroes(); }, true);
    this.btn(b, 'SHOP', function () { self.shop(); });
    this.btn(b, 'SETTINGS', function () { self.settings(); });
    this.btn(b, 'HOW TO PLAY', function () { self.howto(); });
    var d = Rec.get();
    el('div', 'f-foot', p, 'GOLD ' + wallet() + ' &nbsp; RANK ' + Rec.rank() + ' &nbsp; RUNS ' + d.runs + ' &nbsp; v' + (window.PC_BUILD || ''));
    this._back = null;
  };

  // ---- SHOP (v0.99.30): the permanent PowerUps, bought with run gold ---------
  // The same upgrades, prices and save as Snack Attack's shop (snack/data.js
  // POWERUPS + SnackProfile.buyPowerup); every 3D run already applies them
  // (run3d _setupStats). Rerolls / skips / banishes are left out: the 3D
  // level-up has no reroll, skip or banish buttons yet.
  var SHOP_SKIP = { reroll: 1, skip: 1, banish: 1 };
  var SHOP_ICON = { curse: 'enemy_d1_fry_walk_1' };         // its 2D icon lives only in the sprite atlas
  function wallet() { try { return PC.SnackProfile.get().wallet | 0; } catch (e) { return 0; } }
  F.shop = function () {
    var self = this, P = PC.SnackProfile, p = this.page('shop', 'SHOP');
    var sub = el('div', 'f-shopsub', p);
    var list = el('div', 'f-shoplist', p);
    var keep = 0;
    function build() {
      keep = list.scrollTop;
      sub.innerHTML = 'GOLD <b>' + wallet() + '</b> &nbsp; UPGRADES HELP EVERY HERO';
      list.innerHTML = '';
      PC.SNACK.POWERUPS.forEach(function (pu) {
        if (SHOP_SKIP[pu.id]) return;
        var rank = P.rank(pu.id), cost = P.powerupCost(pu.id), maxed = cost === null, afford = !maxed && wallet() >= cost;
        var pips = '';
        for (var r = 0; r < pu.max; r++) pips += '<i class="' + (r < rank ? 'on' : '') + '"></i>';
        var row = el('button', 'f-shoprow' + (maxed ? ' maxed' : afford ? ' afford' : ''), list,
          '<img src="' + art(SHOP_ICON[pu.id] || pu.icon) + '"><div class="t"><div class="n">' + pu.name + '</div><div class="d">' + pu.desc + '</div>' +
          '<div class="pips">' + pips + '</div></div><div class="c">' + (maxed ? 'MAXED' : cost + ' GOLD') + '</div>');
        row.addEventListener('click', function (e) {
          e.stopPropagation();
          if (P.buyPowerup(pu.id)) { try { if (PC.audio && PC.audio.levelup) PC.audio.levelup(); } catch (er) {} }
          else { try { if (PC.audio && PC.audio.hurt) PC.audio.hurt(); } catch (er) {} }
          build();
        });
      });
      list.scrollTop = keep;
    }
    build();
    var b = el('div', 'f-btns wide', p);
    this.btn(b, 'BACK', function () { self.main(); }, true);
    this.btn(b, 'REFUND ALL', function () { P.refundAll(); build(); });
    this._back = function () { self.main(); };
  };

  // ---- HERO SELECT ----------------------------------------------------------
  F.heroes = function () {
    var self = this, p = this.page('heroes', 'CHOOSE YOUR HERO'), d = Rec.get();
    var H = HEROES[this.heroI], R = PC.heroById ? PC.heroById(H.id) : { name: H.id.toUpperCase(), role: '' };
    var card = el('div', 'f-hero', p);
    el('img', 'f-portrait' + (H.open ? '' : ' locked'), card).src = heroArt('portrait_' + H.id);
    var info = el('div', 'f-info', card);
    el('div', 'f-name', info, R.name + (H.open ? '' : ' <span class="f-soon">COMING SOON</span>'));
    el('div', 'f-role', info, R.role);
    el('div', 'f-line', info, H.line);
    if (H.open) {
      var WD = PC3.WEAPONS && PC3.WEAPONS[H.weapon], G = PC.SNACK.HERO_GROWTH && PC.SNACK.HERO_GROWTH[H.id];
      el('div', 'f-stats', info, 'RANK <b>' + Rec.rank() + '</b> &nbsp; RUNS <b>' + d.runs + '</b> &nbsp; WINS <b>' + Rec.wins() + '</b>');
      if (WD) el('div', 'f-kit', info, '<img src="' + art(WD.icon) + '"><div><b>START: ' + WD.title + '</b><br>' + WD.desc + '</div>');
      if (G) el('div', 'f-kit', info, '<div class="f-pass">+</div><div><b>PASSIVE</b><br>' + G.label + '</div>');
      el('div', 'f-skins', info, 'SKINS <span class="f-skin on">CLASSIC</span>');
    } else el('div', 'f-stats', info, 'Joins the 3D crew in a future update!');
    var row = el('div', 'f-row', p);
    HEROES.forEach(function (h, i) {
      var t = el('button', 'f-tile' + (i === self.heroI ? ' on' : '') + (h.open ? '' : ' locked'), row, '<img src="' + heroArt('portrait_' + h.id) + '">');
      t.addEventListener('click', function (e) { e.stopPropagation(); self.heroI = i; self.heroes(); });
    });
    var b = el('div', 'f-btns wide', p);
    if (H.open) this.btn(b, 'NEXT', function () { Rec.get().hero = H.id; self.stages(); }, true);
    else { var x = this.btn(b, 'COMING SOON', function () {}, false, 'off'); x.disabled = true; this._main = function () { self.heroI = 0; self.heroes(); }; }
    this.btn(b, 'BACK', function () { self.main(); });
    this._back = function () { self.main(); };
  };

  // ---- STAGE + TIER SELECT -------------------------------------------------
  F.stages = function () {
    var self = this, p = this.page('stages', 'CHOOSE A STAGE'), d = Rec.get(), T = PC.SNACK.TIERS3D || [];
    var list = el('div', 'f-stages', p);
    STAGES.forEach(function (s) {
      var picked = s.open && d.stage === s.id;
      var c = el('div', 'f-stage' + (s.open ? ' on' : ' locked') + (picked ? ' picked' : ''), list);
      c.style.borderColor = s.col;
      el('div', 'f-sname', c, s.name + (s.open ? (picked ? '' : ' <span class="f-soon" style="color:#cfd4e8">TAP TO PICK</span>') : ' <span class="f-soon">COMING SOON</span>')).style.color = s.col;
      if (!s.open) return;
      if (!picked) {
        c.addEventListener('click', function (e) { e.stopPropagation(); d.stage = s.id; d.tier = Math.min(d.tier, Rec.cur(s.id).tierOpen); Rec.save(); self.stages(); });
        return;
      }
      var rc = Rec.cur(s.id);
      el('div', 'f-line', c, s.line);
      el('div', 'f-stats', c, 'BEST <b>' + clock(rc.best[d.tier - 1] || 0) + '</b> &nbsp; WINS <b>' + (rc.wins[d.tier - 1] || 0) + '</b> (TIER ' + d.tier + ')');
      var tiers = el('div', 'f-tiers', c);
      T.forEach(function (t, i) {
        var open = i + 1 <= rc.tierOpen;
        var b = el('button', 'f-tier' + (d.tier === i + 1 ? ' on' : '') + (open ? '' : ' locked'), tiers,
          '<b>TIER ' + (i + 1) + '</b><br>' + t.label + (open ? '' : '<br><small>WIN TIER ' + i + '</small>'));
        b.style.setProperty('--tc', t.col);
        b.addEventListener('click', function (e) { e.stopPropagation(); if (!open) return; d.tier = i + 1; Rec.save(); self.stages(); });
      });
      var td = T[d.tier - 1];
      if (td) el('div', 'f-tdesc', c, td.desc);
    });
    var b = el('div', 'f-btns wide', p);
    this.btn(b, 'GO!', function () { self.go(); }, true);
    this.btn(b, 'BACK', function () { self.heroes(); });
    this._back = function () { self.heroes(); };
  };

  // ---- SETTINGS / HOW TO PLAY -------------------------------------------------
  F.settings = function () {
    var self = this, p = this.page('settings', 'SETTINGS'), box = el('div', 'f-set', p);
    function slider(label, get, set) {
      var r = el('div', 'f-srow', box, '<span>' + label + '</span>');
      var s = el('input', '', r); s.type = 'range'; s.min = 0; s.max = 100; s.value = Math.round(get() * 100);
      s.addEventListener('input', function () { set(s.value / 100); });
      s.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    }
    var A = PC.audio;
    if (A && A.getVols) {
      slider('MUSIC', function () { return A.getVols().music / 0.3; }, function (v) { A.setMusicVol(v * 0.3); });
      slider('SOUNDS', function () { return A.getVols().sfx; }, function (v) { A.setSfxVol(v); });
    }
    function toggle(get, flip) {
      var b = self.btn(box, get(), function () { flip(); b.textContent = get(); });
    }
    toggle(function () { return 'CAMERA AUTO-TURN: ' + (PC3.camAuto() ? 'ON' : 'OFF'); }, function () { PC3.camAuto(!PC3.camAuto()); });
    toggle(function () { return 'CAMERA: ' + PC3.CAM_PRESETS[PC3.camState.user.preset || 0].name; }, function () { PC3.camPreset(); PC3.camSave(); });
    if (PC3.snackLabel) toggle(PC3.snackLabel, PC3.cycleSnacks);
    toggle(function () { return 'MUSIC: ' + (PC3.musicStyle() === 'rock' ? 'ROCK SYNTH' : 'CLASSIC TRACKS'); },
      function () { PC3.setMusicStyle(PC3.musicStyle() === 'rock' ? 'classic' : 'rock'); try { PC.audio.startMusic(PC3.music.want || 'city'); } catch (e) {} });
    toggle(function () { return 'GRAPHICS: ' + PC3.QUALITY_NAME[PC3.quality()]; }, PC3.cycleQuality);
    var b = el('div', 'f-btns', p);
    this.btn(b, 'BACK', function () { self.main(); }, true);
    this._back = function () { self.main(); };
  };
  F.howto = function () {
    var self = this, p = this.page('howto', 'HOW TO PLAY');
    el('div', 'f-how', p,
      '<div>Run, hop and blast your way through the snack flood.</div>' +
      '<div><b>MOVE</b> WASD or left thumb</div>' +
      '<div><b>CAMERA</b> drag to turn and tilt, wheel or pinch to zoom, CAM for presets</div>' +
      '<div><b>HOP</b> SPACE or HOP (tap again in the air to DOUBLE HOP)</div>' +
      '<div><b>SPRINT</b> hold SHIFT, or push the stick all the way</div>' +
      '<div><b>SLIDE</b> C or SLIDE (zip right through the snacks)</div>' +
      '<div><b>MAP</b> M, or tap the minimap in the corner</div>' +
      '<div>Blue JUMP PADS launch you onto the rooftops. Smash POTS for coins and spend gold on TREASURE CHESTS.</div>' +
      '<div>Stand in a green SHRINE for a boost. Touch a purple one to call a challenge.</div>' +
      '<div>Each stage brings two MINIBOSSES and two SNACK SWARMS. Then a BOSS PORTAL opens: step in and beat the KING! When the clock runs out the FINAL SWARM comes, and it gets tougher every minute.</div>' +
      '<div>TIER 1 is one stage, TIER 2 two stages, TIER 3 three. You keep your build between stages.</div>');
    var b = el('div', 'f-btns', p);
    this.btn(b, 'BACK', function () { self.main(); }, true);
    this._back = function () { self.main(); };
  };

  // ---- GO: fade, a loading card, then Danny teleports in -----------------------
  F.go = function () {
    var self = this, d = Rec.get();
    PC3.tier = d.tier; Rec.save();
    try { if (PC.audio) PC.audio.unlock(); } catch (e) {}      // inside the tap: browsers need the gesture
    try { sessionStorage.setItem('pc3d.quick', '1'); } catch (e) {}
    this.root.innerHTML = '';
    var fade = el('div', 'f-fade', this.root);
    var T = (PC.SNACK.TIERS3D || [])[d.tier - 1];
    var SD = PC3.STAGE_DEF && PC3.STAGE_DEF[d.stage];
    el('div', 'f-load', fade, '<div class="f-big">' + (SD ? SD.name : 'MAIN STREET') + '</div><div class="f-small">' + (T ? 'TIER ' + d.tier + ': ' + T.label : '') + '</div><div class="f-tip">TIP: ' + PC3.Front.tip() + '</div>');
    this._main = null; this._back = null;
    setTimeout(function () { fade.className += ' in'; }, 20);
    setTimeout(function () {
      fade.className = 'f-fade in out';
      self.onGo();
      self.teleportIn();
    }, 1300);
    setTimeout(function () { self.close(); }, 1900);
  };
  PC3.Front.tip = function () {
    var tips = ['Hop over Big Frank\'s stomp ring!', 'Slide right through a crowd of snacks.', 'Golden shrines only offer LEGENDARY boosts.',
      'A weapon at max level plus its partner evolves in a chest.', 'Gold chests get pricier each time you open one.',
      'Rare cards carry a bonus boost.', 'Jump pads reach the rooftops, where most snacks cannot follow.'];
    return tips[(Math.random() * tips.length) | 0];
  };
  // Danny pops out of a light pillar
  F.teleportIn = function () {
    var R = this.run, gl = R.gfx.glow, U = PC3.U;
    gl.burst(R.px / U, 4, -R.py / U, 0.4, 2.2, 0.9, PC3.GLOW.pillar, PC3.COL.cyan, 12);
    gl.burst(R.px / U, 0.15, -R.py / U, 0.5, 7, 0.6, PC3.GLOW.ring, PC3.COL.cyan);
    gl.burst(R.px / U, 1, -R.py / U, 0.3, 3.5, 0.5, PC3.GLOW.dot, PC3.COL.white);
    R.popT = 0.45;
    try { if (PC.audio && PC.audio.pad) PC.audio.pad(); } catch (e) {}
  };
})();
