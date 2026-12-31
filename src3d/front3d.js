// front3d.js - MAIN STREET 3D's front end (v0.92.0, the Megabonk homage):
// a crisp menu over the BLURRED, LIVE city (the camera slowly circles
// Danny), then HERO SELECT (rank, runs, a one-line sheet, starting weapon
// and passive, skins), STAGE SELECT (best time, wins, difficulty TIERS),
// SETTINGS, and the start: fade out, a loading card, music, and Danny
// TELEPORTS IN with a pop. Records live in localStorage 'pc3d.rec' (every
// access in try/catch: itch's iframe can throw).
window.PC3 = window.PC3 || {};
(function () {
  function art(k) { return PC3.ICONS && PC3.ICONS[k] ? PC3.ICONS[k] : 'assets/art/' + k + '.png?v=' + (window.PC_BUILD || 'dev'); }
  // 3D-only art that replaces the 2D game's (v0.99.18: Danny's portrait from his HD sprite)
  var ART3D_OVER = { portrait_danny: 1, portrait_kevin: 1, portrait_carlos: 1, portrait_mark: 1 };   // HD portraits, tools/art/pl3d/portrait3d.py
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
      // v0.99.65 (Step 0): any stage in the picker is remembered (JUNGLE ISLAND was missing, so a
      // reload always fell back to MAIN STREET)
      var known = STAGES ? STAGES.some(function (s) { return s.id === d.stage && s.open; }) : /^(street|jungle|park|suburbs|labs|under|peak)$/.test(d.stage);
      if (!known) d.stage = STAGES && STAGES.length ? STAGES[0].id : 'street';
      d.runs = Math.max(0, d.runs | 0);
      Rec.data = d;
      for (var bk in d.by) { if (!d.by[bk] || typeof d.by[bk] !== 'object') delete d.by[bk]; else Rec.cur(bk); }      // v1.0.2 one damaged record used to stop the game from loading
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
    { id: 'mark', line: 'Danny makes things tiny. Mark makes them HUGE. Two sides of one big brain.', weapon: 'grower', open: true },      // v0.99.91 SUPER DUDE MARK (Mark's own picture since .92)
    { id: 'victoria', line: 'Time tech with a pocket full of sentry turrets.', weapon: 'sentry', open: true, hidden: true },
    { id: 'josh', line: 'Zookeeper with a spinning rope and a soft spot for critters.', weapon: 'lasso', open: true, hidden: true },
    { id: 'kevin', line: 'Captain who calls a rescue jet down on the biggest crowd.', weapon: 'strike', open: true },
    { id: 'carlos', line: 'Galaxy guide who charges up one mighty comet beam.', weapon: 'beam', open: true },
    { id: 'nayah', line: 'Nature expert whose thorn seeds sting and slow.', weapon: 'seeds', open: true, hidden: true },
  ];
  // v0.99.71 an EDITION build (src3d/edition3d.js, the itch JUNGLE EDITION) keeps only its own
  var ED = PC3.EDITION || null;
  var HEROES = ALL_HEROES.filter(function (h) { return !h.hidden && (!ED || ED.heroes.indexOf(h.id) >= 0); });
  PC3.HERO_IDS = HEROES.map(function (h) { return h.id; });
  var STAGES = [
    { id: 'street', name: 'MAIN STREET', line: 'Downtown, the plaza, the construction yard and more. Find the portal and beat KING FRANK.', col: '#f2c33c', open: true },
    { id: 'jungle', name: 'JUNGLE ISLAND', line: 'Twice as big! Base camp, the treetop village, the idol plaza, the fudge volcano and the lost temple. Beat the TEMPLE GUARDIAN.', col: '#a8e04a', open: true },
    { id: 'park', name: 'ADVENTURE PARK', line: 'Woods, rolling hills, an orchard, a big pond, a playground and a rock garden. Fruit and veggie snacks, and KING BROCCOLISK.', col: '#a8e04a', open: true },
    { id: 'suburbs', name: 'SWEET SUBURBS', line: 'Sugar Street, the town green, candy lane, cul-de-sacs, the school field and the frosting flood. Desserts on the loose, and KING CAKE.', col: '#ff9ecb', open: true },
    { id: 'labs', name: 'SUPER DUDE LABS', line: 'Central control, the reactor deck, the goo works, the tank farm, warehouses and the cooling towers. Junk food gone wild, and KING BEHEMOTH.', col: '#35d0ff', open: true },
    { id: 'under', name: 'THE UNDERGROUND', line: 'Everything the city throws away lands down here, and the leftovers built a kingdom out of it. Leftover Town, the Big Drains, the Junk Mountain, and the GLOOP KING on his plate.', col: '#b45ce8', open: true },
    { id: 'peak', name: 'SNOW CONE PEAK', line: 'A snowy mountain where the frozen food went bad. Skate the ice, ride the sled run, and climb to the giant snow cone. Beat THE SUNDAE YETI.', col: '#7fe0ff', open: true },
  ];
  if (ED) STAGES = STAGES.filter(function (s) { return ED.stages.indexOf(s.id) >= 0; }).map(function (s) { if (ED.lines && ED.lines[s.id]) s.line = ED.lines[s.id]; return s; });
  PC3.STAGE_IDS = STAGES.map(function (s) { return s.id; });

  PC3.Front = function (hud, run, onGo) {
    this.hud = hud; this.run = run; this.onGo = onGo;
    this.root = el('div', 'f-root', document.body);
    if (PC3.UI) PC3.UI.wire(this.root);                        // v0.99.47: hover blips on every console key
    // v0.99.55 tap the LAB itself (anywhere that is not a panel or a button):
    // on the main menu it walks you in, inside it picks that machine
    var self0 = this;
    this.root.addEventListener('click', function (e) {
      var t = e.target;
      if (!PC3.lab || !(t === self0.root || (t.classList && (t.classList.contains('f-page') || t.classList.contains('lab-hit'))))) return;
      if (self0.screen !== 'main' && self0.screen !== 'lab') return;
      var id = PC3.lab.pick(e.clientX, e.clientY);
      if (self0.screen === 'main') { if (id) { if (PC3.UI) PC3.UI.sfx('uiOpen'); self0.lab(id); } return; }
      if (PC3.UI) PC3.UI.sfx(id ? 'uiToggle' : 'uiBack');
      self0.labSel(id);
    });
    this.screen = null; this.heroI = 0;
    Rec.load();
    for (var hi = 0; hi < HEROES.length; hi++) if (HEROES[hi].id === Rec.get().hero) this.heroI = hi;
  };
  var F = PC3.Front.prototype;

  F.open = function () {
    this.root.style.display = 'flex';
    this.hud.root.style.visibility = 'hidden';
    if (PC3.lab) { PC3.lab.show(true); this.root.classList.add('f-lab'); }
    this.main();
  };
  F.close = function () {
    if (PC3.lab) PC3.lab.show(false);
    this.root.classList.remove('f-lab', 'f-dock'); this.docked = false;
    this.root.style.display = 'none';
    this.root.innerHTML = '';
    this.hud.root.style.visibility = '';
    this.screen = null;
  };
  // v0.99.47 (Mark: "a mad scientist science console"): every page is a console
  // panel (riveted frame, LEDs, a hazard-striped header) with a pixel title
  var LABELS = { lab: 'LAB CONTROL', heroes: 'HERO SELECTOR', stages: 'TELEPORT TARGET', shop: 'UPGRADE LAB', settings: 'CONSOLE SETTINGS', howto: 'FIELD MANUAL', cook: 'THE BLENDER', goals: 'MISSION BOARD', perks: 'HERO FILE', main: 'SNACK LAB CONSOLE MK.3' };
  F.page = function (name, title) {
    var first = !this.screen;
    this.root.innerHTML = '';
    this.screen = name;
    this._arrow = null;
    this.root.classList.toggle('f-labmode', name === 'lab');
    this.root.classList.toggle('f-classic', name === 'main');     // v0.99.77 the title / main menu keeps the v0.99.47 console look
    var p = el('div', 'f-page f-' + name, this.root);
    // v0.99.54 the main menu + shop dock aside so DANNY'S LAB shows (landscape: left, portrait: bottom)
    this.docked = !!PC3.lab && (name === 'main' || name === 'shop');
    this.root.classList.toggle('f-dock', this.docked);
    if (name !== 'main' && name !== 'lab' && PC3.UI) {
      p = PC3.UI.panel(p, LABELS[name] || 'SDL CONSOLE');
      if (title) PC3.UI.title(el('div', 'f-title', p), title, { scale: 4, max: Math.min(500, (window.innerWidth || 600) / (PC3.uiZ || 1) - 70) });
    } else if (title) el('div', 'f-title', p, title);
    if (!first && PC3.UI) PC3.UI.sfx('uiOpen');
    this._main = null;
    return p;
  };
  F.btn = function (parent, label, fn, main, cls) {
    var b = el('button', 'f-btn' + (main ? ' main' : '') + (cls ? ' ' + cls : ''), parent, label);
    b.addEventListener('click', function (e) { e.stopPropagation(); if (PC3.UI) PC3.UI.sfx(label === 'BACK' ? 'uiBack' : 'uiClick'); fn(); });
    if (main) this._main = fn;
    return b;
  };
  F.key = function (code) {
    if ((code === 'ArrowLeft' || code === 'ArrowRight' || code === 'KeyA' || code === 'KeyD') && this._arrow) { this._arrow(code === 'ArrowLeft' || code === 'KeyA' ? -1 : 1); return true; }
    if ((code === 'Enter' || code === 'Space') && this._main) { this._main(); return true; }
    if (code === 'Escape' && this._back) { this._back(); return true; }
    return false;
  };

  // ---- MAIN MENU ------------------------------------------------------------
  F.main = function () {
    var self = this, p = this.page('main');
    if (PC3.UI) PC3.UI.logo(p); else el('div', 'f-logo', p, '<div class="f-big">PORTION <span>CONTROL</span></div>');
    var body = PC3.UI ? PC3.UI.panel(p, LABELS.main) : p;
    body._panel && (body._panel.style.width = 'min(86vw, 340px)');
    var b = el('div', 'f-btns', body);
    this.btn(b, 'PLAY', function () { self.heroes(); }, true);
    if (PC3.Goals) {                                          // v0.99.90 what to aim for; the number = things to claim
      PC3.Goals.roll();
      var gw = PC3.Goals.waiting();
      this.btn(b, 'GOALS' + (gw ? ' <i class="g-badge">' + gw + '</i>' : ''), function () { self.goals(); });
    }
    if (PC3.lab) this.btn(b, 'LAB', function () { self.lab(); });       // v0.99.55: walk into Danny's Lab
    this.btn(b, 'SHOP', function () { self.shop(); });
    this.btn(b, 'SETTINGS', function () { self.settings(); });
    this.btn(b, 'HOW TO PLAY', function () { self.howto(); });
    var d = Rec.get();
    if (PC3.lab) PC3.lab.refresh();                         // anything bought since you last looked gets its BUILD MOMENT
    var LV = PC3.lab ? PC3.lab.level() : null;
    el('div', 'f-foot ui-screen ui-readout', body, '<span>GOLD <b>' + wallet() + '</b></span>' + (LV ? '<span>LAB <b>' + LV.n + '/' + LV.max + '</b></span>' : '') + '<span>RANK <b>' + Rec.rank() + '</b></span><span>RUNS <b>' + d.runs + '</b></span><span class="ui-blink">v' + (window.PC_BUILD || '') + '</span>');
    if (PC3.BlackBox && PC3.BlackBox.died) el('div', 'f-died', body, 'The game stopped by itself last time, sorry! Your gold is safe.');      // v1.0.4
    this.fit(); setTimeout(function () { if (self.screen === 'main') self.fit(); }, 400);      // again when the lettering has landed
    this._back = null;
  };

  // ---- THE WALK-IN LAB (v0.99.55, Mark: "another button on the main menu
  // that's a real place ... you click on, you could see it and you build it").
  // The whole screen is Danny's Lab: tap a machine (or step with the arrows)
  // and its card says what it does, its level and price, with BUILD / UPGRADE.
  // Buying here is the same as the SHOP (SnackProfile.buyPowerup).
  function puOf(id) { return (PC.SNACK.POWERUPS || []).filter(function (p) { return p.id === id; })[0]; }
  F.lab = function (sel) {
    var self = this, L = PC3.lab;
    if (!L) { this.shop(); return; }
    var p = this.page('lab');
    p.className += ' lab-hit';
    var top = el('div', 'lab-top', p);
    this.labRead = el('div', 'ui-screen ui-readout lab-read', top);
    var arrows = el('div', 'lab-arrows', p);
    this.btn(arrows, '<', function () { self._arrow(-1); }, false, 'lab-arrow');
    this.btn(arrows, '>', function () { self._arrow(1); }, false, 'lab-arrow');
    var card = el('div', 'lab-card', p);
    this.labBody = PC3.UI ? PC3.UI.panel(card, LABELS.lab) : card;
    this._arrow = function (d) {
      var O = PC3.Lab.ORDER, i = L.sel ? O.indexOf(L.sel) : (d > 0 ? -1 : 0);
      if (PC3.UI) PC3.UI.sfx('uiToggle');
      self.labSel(O[(i + d + O.length) % O.length]);
    };
    this._back = function () { if (L.sel) { self.labSel(null); return; } self.main(); };
    this.labSel(sel || null);
  };
  F.labSel = function (id) {
    var self = this, L = PC3.lab, P = PC.SnackProfile, b = this.labBody;
    if (!L || !b) return;
    L.select(id);
    var LV = L.level();
    this.labRead.innerHTML = '<span>GOLD <b>' + wallet() + '</b></span><span>LAB <b>' + LV.n + '/' + LV.max + '</b></span>';
    b.innerHTML = '';
    var keys = el('div', 'f-btns wide', b);
    if (!id) {
      el('div', 'lab-hint', b, 'TAP A MACHINE TO BUILD OR UPGRADE IT').parentNode.insertBefore(b.lastChild, keys);
      this.btn(keys, 'BACK', function () { self.main(); }, true);
      return;
    }
    var pu = puOf(id), S2 = PC3.Lab.SLOTS[id], rank = P.rank(id), cost = P.powerupCost(id), maxed = cost === null;
    var pips = ''; for (var r = 0; r < pu.max; r++) pips += '<i class="' + (r < rank ? 'on' : '') + '"></i>';
    var info = el('div', 'lab-info', b,
      '<img src="' + art(SHOP_ICON[id] || pu.icon) + '"><div class="t"><div class="n">' + S2.name + '</div>' + (pu.name !== S2.name ? '<div class="u">' + pu.name + '</div>' : '') +
      '<div class="d">' + pu.desc + '</div><div class="pips">' + pips + '</div></div>');
    b.insertBefore(info, keys);
    var label = maxed ? 'MAXED OUT' : (rank ? 'UPGRADE' : 'BUILD') + ' (' + cost + ' GOLD)';
    var buy = this.btn(keys, label, function () {
      if (maxed) { if (PC3.UI) PC3.UI.sfx('uiDeny'); return; }
      if (P.buyPowerup(id)) { if (PC3.UI) PC3.UI.sfx('uiBuy'); L.refresh(); self.labSel(id); }
      else { if (PC3.UI) PC3.UI.sfx('uiDeny'); buy.textContent = 'NEED ' + (cost - wallet()) + ' MORE GOLD'; buy.className += ' off'; }
    }, true, maxed ? 'off' : wallet() >= cost ? '' : 'poor');
    this.btn(keys, 'BACK', function () { self.labSel(null); });
  };

  // ---- SHOP (v0.99.30): the permanent PowerUps, bought with run gold ---------
  // The same upgrades, prices and save as Snack Attack's shop (snack/data.js
  // POWERUPS + SnackProfile.buyPowerup); every 3D run already applies them
  // (run3d _setupStats). v0.99.66: the 3D level-up has REROLL / SKIP / BANISH now, so the
  // DO-OVER / NO THANKS / NEVER AGAIN rows are back on sale (they add to RUNTOOLS3D).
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
        var rank = P.rank(pu.id), cost = P.powerupCost(pu.id), maxed = cost === null, afford = !maxed && wallet() >= cost;
        var pips = '';
        for (var r = 0; r < pu.max; r++) pips += '<i class="' + (r < rank ? 'on' : '') + '"></i>';
        var row = el('button', 'f-shoprow' + (maxed ? ' maxed' : afford ? ' afford' : ''), list,
          '<img src="' + art(SHOP_ICON[pu.id] || pu.icon) + '"><div class="t"><div class="n">' + pu.name + '</div><div class="d">' + pu.desc + '</div>' +
          '<div class="pips">' + pips + '</div></div><div class="c">' + (maxed ? 'MAXED' : cost + ' GOLD') + '</div>');
        row.addEventListener('click', function (e) {
          e.stopPropagation();
          if (P.buyPowerup(pu.id)) { if (PC3.UI) PC3.UI.sfx('uiBuy'); if (PC3.lab) PC3.lab.refresh(); }   // v0.99.54: the lab builds it
          else if (PC3.UI) PC3.UI.sfx('uiDeny');
          build();
        });
      });
      list.scrollTop = keep;
    }
    build();
    var b = el('div', 'f-btns wide', p);
    this.btn(b, 'BACK', function () { self.main(); }, true);
    this.btn(b, 'REFUND ALL', function () { P.refundAll(); build(); if (PC3.lab) PC3.lab.refresh(); });
    this._back = function () { self.main(); };
  };

  // ---- GOALS (v0.99.90, phase 7: goals3d.js) -----------------------------------
  F.goals = function () {
    var self = this, G = PC3.Goals; G.roll();
    var p = this.page('goals', 'GOALS'), sub = el('div', 'f-shopsub', p), list = el('div', 'f-shoplist g-list', p), b = el('div', 'f-btns wide', p), allB, keep = 0;
    function row(o) {
      var r = el('button', 'f-shoprow g-row' + (o.ready ? ' afford' : o.done ? ' maxed' : ''), list, '<img src="' + art(o.icon) + '"><div class="t"><div class="n">' + o.name + '</div>' + (o.how ? '<div class="d">' + o.how + '</div>' : '') + (o.done ? '' : G.bar(o.n, o.need)) + '</div><div class="c">' + (o.done ? 'DONE!' : o.ready ? '<span class="g-claim">CLAIM</span>' : '') + (o.done ? '' : '<div>' + G.num(o.gold) + ' GOLD</div>') + '</div>');
      r.addEventListener('click', function (e) { e.stopPropagation(); if (!o.ready) { if (PC3.UI) PC3.UI.sfx('uiDeny'); return; } o.claim(); if (PC3.UI) PC3.UI.sfx('uiBuy'); build(); });
    }
    function build() {
      keep = list.scrollTop; list.innerHTML = '';
      var n = G.waiting(), day = G.data().day;
      sub.innerHTML = 'GOLD <b>' + G.num(wallet()) + '</b>' + (G.owed ? ' &nbsp; PAID FROM LAST TIME: <b>' + G.owed + '</b>' : '');
      el('div', 'g-head', list, 'TODAY\'S JOBS <small>New ones every day. Miss a day? You lose nothing!</small>');
      day.jobs.forEach(function (j, i) { row({ icon: G.JOB[j.id].icon, name: G.JOB[j.id].how(j), n: j.n, need: j.need, gold: j.gold, ready: j.st === 1, done: j.st === 2, claim: function () { G.claimJob(i); } }); });
      var did = day.jobs.filter(function (j) { return j.st; }).length;
      row({ icon: 'pickup_chest_1', name: 'Finish all three', n: did, need: 3, gold: PC.SNACK.GOALS3D.JOB_BONUS, ready: G.bonusReady(), done: !!day.bonus, claim: function () { G.claimBonus(); } });
      // ready first, then the closest, then the finished
      var A = G.LIST.map(G.at); A.forEach(function (a, i) { a.o = a.ready ? 0 : a.done ? 3 : 2 - a.n / a.need; a.k = i; });
      A.sort(function (x, y) { return x.o - y.o || x.k - y.k; });
      el('div', 'g-head', list, 'GOALS <small>' + A.reduce(function (s, a) { return s + a.i; }, 0) + ' OF ' + A.reduce(function (s, a) { return s + a.of; }, 0) + ' DONE</small>');
      A.forEach(function (a) { var pips = ''; for (var i = 0; i < a.of; i++) pips += '<i class="' + (i < a.i ? 'on' : '') + '"></i>'; row({ icon: a.D.icon, name: a.D.name + '<span class="g-pips">' + pips + '</span>', how: a.D.how(a.need), n: a.n, need: a.need, gold: a.gold, ready: a.ready, done: a.done, claim: function () { G.claim(a.D.id); } }); });
      list.scrollTop = keep;
      if (allB) { allB.innerHTML = 'CLAIM ALL'; allB.className = 'f-btn' + (n ? ' main' : ' off'); }
    }
    allB = this.btn(b, 'CLAIM ALL', function () { if (PC3.Goals.claimAll()) { if (PC3.UI) PC3.UI.sfx('uiBuy'); } list.scrollTop = 0; build(); });
    this.btn(b, 'BACK', function () { G.owed = 0; self.main(); });
    this._main = this._back = function () { G.owed = 0; self.main(); };
    build();
  };

  // ---- HERO SELECT ----------------------------------------------------------
  // v1.0.0 the main menu always fits its window (itch shows it at 960 x 540): the same look, a little smaller
  F.fit = function () {
    var r = this.root, p = r && r.querySelector('.f-main'); if (!p) return; p.style.zoom = '';
    for (var i = 0, z = 1; i < 4 && r.scrollHeight > r.clientHeight + 1 && z > 0.55; i++) { z *= Math.min(0.98, r.clientHeight / r.scrollHeight); p.style.zoom = z.toFixed(3); }
  };
  window.addEventListener('resize', function () { setTimeout(function () { if (PC3.front && PC3.front.screen === 'main') PC3.front.fit(); }, 60); });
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
      var AB = PC3.HERO_ABILITY && PC3.HERO_ABILITY[H.id];
      if (AB) el('div', 'f-kit f-ability', info, '<div class="f-pass">*</div><div><b>ABILITY: ' + AB.name + '</b><br>' + AB.line + '</div>');   // v0.99.58
      var BM = PC3.BIG_MOVES && PC3.BIG_MOVES[H.id];
      if (BM) el('div', 'f-kit f-bigmove', info, '<img src="' + art(BM.icon) + '"><div><b>BIG MOVE: ' + BM.names[0] + '</b><br>' + BM.line + '</div>');   // v0.99.81
      if (G) el('div', 'f-kit', info, '<div class="f-pass">+</div><div><b>PASSIVE</b><br>' + G.label + '</div>');
      if (PC3.HeroLv) {                                       // v0.99.94 this hero's own level + what comes next
        var HL = PC3.HeroLv, lv = HL.of(H.id), nx = HL.next(lv.lv), SU = PC3.SUITS && PC3.SUITS[H.id];
        var hb = el('button', 'f-hlv', info, '<i class="hl-b" style="--hb:' + HL.badge(lv.lv) + '">' + lv.lv + '</i><div class="t"><div class="n">HERO LEVEL ' + lv.lv + '</div>' + HL.barOf(lv) + '<div class="g">' + (nx ? 'Level ' + nx[0] + ': ' + nx[1] : 'Every perk is yours!') + '</div></div><span class="go">&#9654;</span>');
        hb.addEventListener('click', function (e) { e.stopPropagation(); if (PC3.UI) PC3.UI.sfx('uiClick'); self.perks(); });
        if (SU) el('div', 'f-skins', info, 'SUITS ' + SU.map(function (s, i) { return '<span class="f-skin" style="background:rgb(' + s.rgb.map(function (v) { return Math.round(110 + v * 145); }).join() + ')">' + s.name + '</span>'; }).join(' '));
      }
    } else el('div', 'f-stats', info, 'Joins the 3D crew in a future update!');
    var row = el('div', 'f-row', p);
    HEROES.forEach(function (h, i) {
      var t = el('button', 'f-tile' + (i === self.heroI ? ' on' : '') + (h.open ? '' : ' locked'), row, '<img src="' + heroArt('portrait_' + h.id) + '">' + (PC3.HeroLv ? '<i class="hl-b" style="--hb:' + PC3.HeroLv.badge(PC3.HeroLv.of(h.id).lv) + '">' + PC3.HeroLv.of(h.id).lv + '</i>' : ''));
      t.addEventListener('click', function (e) { e.stopPropagation(); if (PC3.UI) PC3.UI.sfx('uiToggle'); self.heroI = i; if (PC3.lab && h.open) PC3.lab.setHero(h.id); self.heroes(); });
    });
    var b = el('div', 'f-btns wide', p);
    if (H.open) this.btn(b, 'NEXT', function () { Rec.get().hero = H.id; self.stages(); }, true);
    else { var x = this.btn(b, 'COMING SOON', function () {}, false, 'off'); x.disabled = true; this._main = function () { self.heroI = 0; self.heroes(); }; }
    this.btn(b, 'BACK', function () { self.main(); });
    this._back = function () { self.main(); };
  };

  // ---- THE HERO FILE (v0.99.94): every perk this hero has and will get, and the suits ----
  F.perks = function () {
    var self = this, HL = PC3.HeroLv, H = HEROES[this.heroI], lv = HL.of(H.id), p = this.page('perks', HL.name(H.id)), list = el('div', 'f-shoplist g-list', p), X = PC.SNACK.SUIT3D;
    el('div', 'f-hlv top', list, '<i class="hl-b" style="--hb:' + HL.badge(lv.lv) + '">' + lv.lv + '</i><div class="t"><div class="n">HERO LEVEL ' + lv.lv + '</div>' + HL.barOf(lv) + '<div class="g">Play as ' + HL.name(H.id) + ' to level up. Every run counts, win or lose!</div></div>');
    var SU = PC3.SUITS && PC3.SUITS[H.id];
    if (SU) { el('div', 'g-head', list, 'SUIT UPGRADES <small>They come during a run</small>'); SU.forEach(function (s, i) { el('div', 'f-perk on', list, '<img class="f-suitpic" src="' + PC3.suitFace(H.id, i + 1) + '"><span>' + s.name + '<small>' + s.line + '</small><small>Hits ' + Math.round(X.DMG * 100) + '% harder, more health, and a heal</small></span><b>RUN LEVEL ' + X.AT[i] + '</b>'); }); }
    el('div', 'g-head', list, 'PERKS <small>Yours for good, in every run</small>');
    HL.PERKS.forEach(function (q) { var on = lv.lv >= q[0]; el('div', 'f-perk' + (on ? ' on' : ''), list, '<i class="hl-b" style="--hb:' + (on ? HL.badge(q[0]) : '#4a5578') + '">' + q[0] + '</i><span>' + q[1] + '</span><b>' + (on ? 'GOT IT' : 'LEVEL ' + q[0]) + '</b>'); });
    this.btn(el('div', 'f-btns', p), 'BACK', function () { self.heroes(); }, true);
    this._back = function () { self.heroes(); };
  };

  // ---- STAGE + TIER SELECT -------------------------------------------------
  F.stages = function () {
    var self = this, p = this.page('stages', 'CHOOSE A STAGE'), d = Rec.get(), T = PC.SNACK.TIERS3D || [];
    var list = el('div', 'f-stages', p);
    // v0.99.98 ENDLESS LUNCH: its own card on top
    (function () {
      var on = !!d.endless, R9 = PC3.endlessBest ? PC3.endlessBest() : null, c; if (!R9) return;
      c = el('div', 'f-stage f-endless on' + (on ? ' picked' : ''), list); c.style.borderColor = '#c79bff';
      el('div', 'f-sname', c, 'ENDLESS LUNCH' + (on ? '' : ' <span class="f-soon f-tap">TAP TO PICK</span>'));
      if (!on) { c.addEventListener('click', function (e) { e.stopPropagation(); if (PC3.UI) PC3.UI.sfx('uiToggle'); d.endless = true; Rec.save(); self.stages(); }); return; }
      el('div', 'f-line', c, STAGES.length > 1 ? 'Every place, every King, one after the other. Beat a King to reach the next course. How long can you last?' : 'Beat the King, and lunch goes on: a new course, tougher snacks, and the King again. How long can you last?');
      el('div', 'f-stats', c, R9.t ? 'BEST <b>' + clock(R9.t) + '</b> &nbsp; KINGS BEATEN <b>' + R9.k + '</b>' : 'NO RECORD YET. SET ONE!');
    })();
    STAGES.forEach(function (s) {
      var picked = s.open && d.stage === s.id && !d.endless;
      var c = el('div', 'f-stage' + (s.open ? ' on' : ' locked') + (picked ? ' picked' : ''), list);
      c.style.borderColor = s.col;
      el('div', 'f-sname', c, s.name + (s.open ? (picked ? '' : ' <span class="f-soon f-tap">TAP TO PICK</span>') : ' <span class="f-soon">COMING SOON</span>')).style.color = s.col;
      if (!s.open) return;
      if (!picked) {
        c.addEventListener('click', function (e) { e.stopPropagation(); if (PC3.UI) PC3.UI.sfx('uiToggle'); d.stage = s.id; d.endless = false; d.tier = Math.min(d.tier, Rec.cur(s.id).tierOpen); Rec.save(); self.stages(); });
        return;
      }
      var rc = Rec.cur(s.id);
      el('div', 'f-line', c, s.line);
      el('div', 'f-stats', c, 'BEST <b>' + clock(rc.best[d.tier - 1] || 0) + '</b> &nbsp; WINS <b>' + (rc.wins[d.tier - 1] || 0) + '</b> (TIER ' + d.tier + ')');
      if (PC3.Goals) {                                          // v0.99.90 the medal + the time to beat for the next one
        var GM = PC3.Goals, md = (rc.medal || [])[d.tier - 1] | 0, ft = (rc.fast || [])[d.tier - 1] || 0;
        el('div', 'g-line', c, GM.medalIcon(md) + '<span>' + (ft ? 'FASTEST WIN <b>' + clock(ft) + '</b>. ' : '') + (md >= 4 ? 'The top medal is yours!' : md ? 'Win in ' + clock(GM.medalTime(s.id, md + 1)) + ' for ' + GM.MEDALS[md + 1].name + '.' : 'Beat the King for a medal. Faster wins earn better ones!') + '</span>');
      }
      var tiers = el('div', 'f-tiers', c);
      T.forEach(function (t, i) {
        var open = i + 1 <= rc.tierOpen;
        var b = el('button', 'f-tier' + (d.tier === i + 1 ? ' on' : '') + (open ? '' : ' locked'), tiers,
          '<b>TIER ' + (i + 1) + '</b>' + (PC3.Goals && ((rc.medal || [])[i] | 0) ? PC3.Goals.medalIcon(rc.medal[i]) : '') + '<br>' + t.label + (open ? '' : '<br><small>WIN TIER ' + i + '</small>'));
        b.style.setProperty('--tc', t.col);
        b.addEventListener('click', function (e) { e.stopPropagation(); if (PC3.UI) PC3.UI.sfx(open ? 'uiToggle' : 'uiDeny'); if (!open) return; d.tier = i + 1; Rec.save(); self.stages(); });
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
    toggle(function () { return 'MUSIC: ' + (PC3.musicStyle() === 'rock' ? 'ROCK SYNTH' : 'CLASSIC TRACKS'); },
      function () { PC3.setMusicStyle(PC3.musicStyle() === 'rock' ? 'classic' : 'rock'); try { PC.audio.startMusic(PC3.music.want || 'city'); } catch (e) {} });
    if (PC3.tipsOn) toggle(function () { return 'DANNY\'S TIPS: ' + (PC3.tipsOn() ? 'ON' : 'OFF'); }, function () { PC3.tipsOn(!PC3.tipsOn()); });
    toggle(function () { return 'GRAPHICS: ' + PC3.QUALITY_NAME[PC3.quality()]; }, PC3.cycleQuality);
    if (PC3.BlackBox && PC3.BlackBox.last()) { var cn = el('div', 'f-crash', box, ''); cn.textContent = 'LAST STOP: ' + PC3.BlackBox.last(); }      // v1.0.4 what the black box knows: read it to whoever fixes the game
    var b = el('div', 'f-btns', p);
    this.btn(b, 'BACK', function () { self.main(); }, true);
    this._back = function () { self.main(); };
  };
  F.howto = function () {
    var self = this, p = this.page('howto', 'HOW TO PLAY');
    el('div', 'f-how ui-screen', p,
      '<div>Run, hop and blast your way through the snack flood.</div>' +
      '<div><b>MOVE</b> WASD or left thumb</div>' +
      '<div><b>CAMERA</b> drag to turn and tilt, wheel or pinch to zoom, CAM for presets</div>' +
      '<div><b>HOP</b> SPACE or HOP (tap again in the air to DOUBLE HOP)</div>' +
      '<div><b>SNACK SLAM</b> C or SLAM in the air: crash down on the snacks. The higher, the bigger!</div>' +
      '<div><b>SPRINT</b> hold SHIFT, or push the stick all the way</div>' +
      '<div><b>SLIDE</b> C or SLIDE (zip right through the snacks)</div>' +
      '<div><b>BIG MOVE</b> R, or tap its button when it is full. Stopping snacks fills it. Save it up past full for a SUPER one!</div>' +
      '<div><b>MAP</b> M, or tap the minimap in the corner</div>' +
      '<div>Blue JUMP PADS launch you up high (rooftops, treetop decks). Smash POTS for coins and spend gold on TREASURE CHESTS.</div>' +
      '<div>Stand in a green SHRINE for a boost. Touch a purple one to call a challenge.</div>' +
      '<div>Every run is THREE ZONES, from morning to sunset, with MINIBOSSES, a GIANT snack and a STAMPEDE along the way. When a zone\'s PORTAL opens, step in for the next zone (you keep your build). After the third, the portal takes you to the KING!</div>' +
      (PC3.CITY_EVENTS ? '<div><b>CITY EVENTS</b> Once in every zone the whole city goes crazy: SODA RAIN, a PIE FIGHT, a JELLO QUAKE or a RUNAWAY PIGGY BANK. Get through it for a present!</div>' : '') +
      (PC3.endlessBest ? '<div><b>ENDLESS LUNCH</b> Pick it with the stages. ' + (PC3.EDITION ? 'Beat the King' : 'Every course is another place with its own King. Beat him') + ' and lunch goes on! Stop when you like from the pause screen.</div>' : '') +
      (PC3.DARES ? '<div><b>DARES</b> At every portal you can make it harder: pick 1, 2 or 3 dares. Win them for chests, or for gold when you beat the King. You can always say no!</div>' : '') +
      (PC3.HeroLv ? '<div><b>HEROES GROW</b> Your suit upgrades at level 10 and 20 of a run. And every hero has their own level that goes up the more you play them, with perks you keep.</div>' : '') +
      (PC3.Goals ? '<div><b>GOALS</b> pay gold for the SHOP: long ones to work on, plus 3 small jobs every day. Beat a King fast for a better MEDAL!</div>' : '') +
      '<div>Pick your POWERS at each level up: REROLL, SKIP or BANISH the cards you do not want. TIER 2 and TIER 3 make the snacks tougher.</div>' + (PC3.FUSIONS ? '<div>Get 2 weapons to LEVEL ' + PC.SNACK.FUSE3D.AT + ' and take them to THE BLENDER. It FUSES them into one, and you get a weapon slot back! The COOKBOOK shows what goes together.</div>' : ''));
    var b = el('div', 'f-btns', p);
    if (PC3.FUSIONS) this.btn(b, 'COOKBOOK', function () { self.cookbook(); }, true);
    this.btn(b, 'BACK', function () { self.main(); }, !PC3.FUSIONS);
    this._back = function () { self.main(); };
  };
  // ---- v0.99.83 THE COOKBOOK: every recipe's two weapons (its name once you have made it), the rules, the combos
  F.cookbook = function () {
    var self = this, p = this.page('cook', 'COOKBOOK'), d = Rec.get().fusions || {}, FS = PC3.FUSIONS, W = PC3.WEAPONS, FL = PC3.FLAVORS, h = '', K = PC3.FUSION_KIND;
    function img(k) { return '<img src="' + art(W[k].icon) + '">'; }
    function chip(f) { return '<span class="fv" style="--fv:' + FL[f].col + '">' + FL[f].name + '</span>'; }
    function res(D) { return d[D.id] ? img(D.key) + '<span><b>' + D.name + '</b><small>' + D.line + '</small></span>' : '<i class="q">?</i><span><i>Not made yet</i></span>'; }
    h += '<div>Two LEVEL ' + PC.SNACK.FUSE3D.AT + ' weapons + THE BLENDER = one FUSION. Any two work! You have made <b>' + PC3.fusionsFound() + ' OF ' + PC3.FUSION_IDS.length + '</b>.</div>';
    h += '<div class="bt" style="color:' + K.recipe[1] + '">1. RECIPES: these two weapons</div>';
    PC3.FUSION_IDS.forEach(function (k) { var D = FS[k]; if (D.kind === 'recipe') h += '<div class="rw" title="' + W[D.mix[0]].title + ' + ' + W[D.mix[1]].title + '">' + img(D.mix[0]) + '<em>+</em>' + img(D.mix[1]) + '<em>=</em>' + res(D) + '</div>'; });
    h += '<div class="bt" style="color:' + K.combo[1] + '">2. FLAVOR MIXES: no recipe? Their flavors mix</div>';
    PC3.FUSION_IDS.forEach(function (k) { var D = FS[k]; if (D.kind === 'combo') h += '<div class="rw">' + chip(D.fls[0]) + '<em>+</em>' + chip(D.fls[1]) + '<em>=</em>' + res(D) + '</div>'; });
    h += '<div class="bt" style="color:' + K.flavor[1] + '">3. SAME FLAVOR: a giant one</div>';
    PC3.FUSION_IDS.forEach(function (k) { var D = FS[k]; if (D.kind === 'flavor') h += '<div class="rw">' + chip(D.fls[0]) + '<em>+</em>' + chip(D.fls[0]) + '<em>=</em>' + res(D) + '</div>'; });
    el('div', 'f-how f-cook ui-screen', p, h + (PC3.comboBook ? PC3.comboBook() : ''));
    this.btn(el('div', 'f-btns', p), 'BACK', function () { self.howto(); }, true);
    this._back = function () { self.howto(); };
  };

  // ---- GO: fade, a loading card, then Danny teleports in -----------------------
  F.go = function () {
    var self = this, d = Rec.get();
    PC3.tier = d.endless ? 1 : d.tier; Rec.save();
    try { if (PC.audio) PC.audio.unlock(); } catch (e) {}      // inside the tap: browsers need the gesture
    try { sessionStorage.setItem('pc3d.quick', '1'); } catch (e) {}
    this.root.innerHTML = '';
    if (PC3.lab) { PC3.lab.setHero(d.hero); PC3.lab.teleport(); }       // v0.99.54: beamed out from the lab's pad
    var fade = el('div', 'f-fade', this.root);
    var T = (PC.SNACK.TIERS3D || [])[d.tier - 1];
    var SD = PC3.STAGE_DEF && PC3.STAGE_DEF[d.endless ? PC3.STAGE_IDS[0] : d.stage];
    var ld = el('div', 'f-load', fade);
    if (PC3.UI) {
      (PC3.UI.wordmark || PC3.UI.logo)(ld, true);          // v0.99.77 the loading screen keeps the new wordmark
      PC3.UI.title(el('div', 'f-title', ld), SD ? SD.name : 'MAIN STREET', { col: 'white', scale: 6, max: Math.min(560, (window.innerWidth || 600) * 0.86) });
      el('div', 'f-small', ld, (d.endless ? 'ENDLESS LUNCH' : T ? 'TIER ' + d.tier + ': ' + T.label : '') + ' &nbsp; <span class="ui-blink">TELEPORTING...</span>');
      el('div', 'ui-bar', ld, '<i></i>');
      el('div', 'f-tip ui-screen', ld, 'TIP: ' + PC3.Front.tip());
      PC3.UI.sfx('uiOpen');
    } else el('div', '', ld, '<div class="f-big">' + (SD ? SD.name : 'MAIN STREET') + '</div><div class="f-small">' + (T ? 'TIER ' + d.tier + ': ' + T.label : '') + '</div><div class="f-tip">TIP: ' + PC3.Front.tip() + '</div>');
    this._main = null; this._back = null;
    setTimeout(function () { fade.className += ' in'; }, 20);
    setTimeout(function () {
      if (self.run && self.run.mechRig) self.run.mechRig();      // v1.0.8 HOTPLATE is built under this card if he is not yet (he was built before the menu could show)
      fade.className = 'f-fade in out';
      self.onGo();
    }, 1300);
    setTimeout(function () { self.close(); }, 1900);
  };
  PC3.Front.tip = function () {
    var tips = ['Press SLIDE in the air for a SNACK SLAM. The higher you are, the bigger it is!', 'ENDLESS LUNCH visits every place and every King. How far can you go?', 'Feeling brave? Take a DARE at a portal for a better prize.', 'City events! In a PIE FIGHT the pies hit the snacks too.', 'JELLO QUAKE? Jump, and land on the snacks!', 'A RUNAWAY PIGGY BANK spills coins every time you hit it.', 'Your suit upgrades at level 10 and level 20!', 'Every hero has their own level. Play one more to unlock perks.', 'Finish GOALS and daily jobs for gold to spend in the SHOP.', 'Beat a King fast to win a GOLD medal.', 'Hop over Big Frank\'s stomp ring!', 'Slide right through a crowd of snacks.', 'Golden shrines only offer LEGENDARY boosts.',
      'A weapon at max level plus its partner evolves in a chest.', 'Gold chests get pricier each time you open one.',
      'Rare cards carry a bonus boost.', 'Jump pads reach the rooftops, where most snacks cannot follow.'];
    if (PC3.EDITION) tips = tips.filter(function (t) { return !/every place|FRANK|Frank/.test(t); });      // v1.0.2 the Jungle edition has one place
    return tips[(Math.random() * tips.length) | 0];
  };
})();
