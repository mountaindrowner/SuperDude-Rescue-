// goals3d.js - REASONS TO COME BACK (v0.99.90, phase 7 part 1; docs/pb_compare/07_meta.md META-6, META-8).
//   GOALS   things to aim for across every run. Each has steps (500 snacks, then 5,000...); a finished
//           step waits on the GOALS page until you CLAIM its gold.                     vs PB 196 achievements
//   JOBS    3 small ones a day, picked by the date (no server), + a bonus for all three. Nothing is ever
//           lost: a finished job you forgot to claim is paid the next day, and there is NO STREAK. vs PB daily tasks
//   MEDALS  beat a King fast: BRONZE / SILVER / GOLD / CHAMPION, kept per stage and tier.  vs PB time medals
// Counters live in PC3.Rec ('pc3d.rec') under .g; every number is in tuning.js GOALS3D. The Run is only
// listened to (each method below still does exactly what it did).
window.PC3 = window.PC3 || {};
(function () {
  var S = PC.SNACK, X = S.GOALS3D, Run = PC3.Run.prototype, G = PC3.Goals = {};
  var COL = '#ffc93c';
  function num(n) { return String(n | 0).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function size(o) { var n = 0; for (var k in o || {}) if (o[k]) n++; return n; }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  // ---- the save ---------------------------------------------------------
  var LIFE = { runs: 0, pops: 0, elites: 0, giants: 0, minis: 0, kings: 0, pots: 0, chests: 0, bigs: 0, supers: 0, events: 0, dares: 0, course: 0, slams: 0, gold: 0, lv: 0, zone: 1, jobs: 0 };
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  G.data = function () {
    var r = PC3.Rec.get(), g = r.g, k;
    if (!isObj(g)) g = r.g = {};
    if (!isObj(g.life)) { g.life = {}; g.life.runs = r.runs | 0; g.life.kings = PC3.Rec.wins(); if (g.life.kings) g.life.zone = 3; }     // runs from before this counted too
    for (k in LIFE) if (typeof g.life[k] !== 'number' || !isFinite(g.life[k])) g.life[k] = LIFE[k];
    ['snk', 'evo', 'hero', 'done'].forEach(function (q) { if (!isObj(g[q])) g[q] = {}; });      // snacks popped by kind, weapons evolved, Kings beaten by hero, goal steps claimed
    if (!isObj(g.day) || !Array.isArray(g.day.jobs)) g.day = { d: '', jobs: [], bonus: 0 };
    return g;
  };
  var dirty = false, saveT = 0;
  G.flush = function () { if (dirty) { dirty = false; PC3.Rec.save(); } };
  try { window.addEventListener('pagehide', G.flush); } catch (e) {}

  // ---- the goals: value(g) is how far you are; STEPS: [target, gold] in tuning.js ----------
  function bestTier() { var by = PC3.Rec.get().by, t = 0; for (var k in by) for (var i = 0; i < 3; i++) if ((by[k].wins || [])[i] > 0) t = Math.max(t, i + 1); return t; }
  function stagesWon() { var by = PC3.Rec.get().by, n = 0; PC3.STAGE_IDS.forEach(function (k) { var w = by[k] && by[k].wins; if ((w && w[0] + w[1] + w[2] > 0) || (G.data().realm || {})[k]) n++; }); return n; }      // v1.0.7 a King beaten in ENDLESS LUNCH counts
  function golds() { var by = PC3.Rec.get().by, n = 0; for (var k in by) (by[k].medal || []).forEach(function (m) { if (m >= 3) n++; }); return n; }
  function plural(one, many) { return function (n) { return n === 1 ? one : many.replace('#', num(n)); }; }
  var L = [
    { id: 'runs', name: 'LUNCH CREW', icon: 'icon_passive_lunchbox', how: plural('Finish a run', 'Finish # runs'), val: function (g) { return g.life.runs; } },
    { id: 'lv', name: 'POWERING UP', icon: 'icon_passive_juice', how: function (n) { return 'Reach level ' + n + ' in one run'; }, val: function (g) { return g.life.lv; } },
    { id: 'zone', name: 'EXPLORER', icon: 'icon_passive_shoes', how: function (n) { return 'Reach zone ' + n; }, val: function (g) { return g.life.zone; } },
    { id: 'pops', name: 'SNACK STOPPER', icon: 'still_d1_fry', how: function (n) { return 'Stop ' + num(n) + ' snacks'; }, val: function (g) { return g.life.pops; } },
    { id: 'elites', name: 'GOLD RUSH', icon: 'still_d1_popcorn', how: function (n) { return 'Stop ' + n + ' golden snacks'; }, val: function (g) { return g.life.elites; } },
    { id: 'giants', name: 'GIANT TROUBLE', icon: 'still_d4_burger', how: plural('Beat a giant snack', 'Beat # giant snacks'), val: function (g) { return g.life.giants; } },
    { id: 'minis', name: 'MINIBOSS MASHER', icon: 'still_d4_microwave', how: plural('Beat a miniboss', 'Beat # minibosses'), val: function (g) { return g.life.minis; } },
    { id: 'kings', name: 'KING BEATER', icon: 'boss_d2_broc_rear_1', how: plural('Beat a King', 'Beat # Kings'), val: function (g) { return g.life.kings; } },
    { id: 'realms', name: 'SUPER TOUR', icon: 'icon_passive_comic', full: true, how: function (n) { return 'Beat the Kings of ' + n + ' stages'; }, val: stagesWon },
    { id: 'tier', name: 'BRING IT ON', icon: 'icon_passive_spicy', how: function (n) { return 'Win a run on ' + S.TIERS3D[n - 1].label; }, val: bestTier },
    { id: 'golds', name: 'FAST FOOD', icon: 'item_energybar', how: plural('Win a GOLD medal', 'Win # GOLD medals'), val: golds },
    { id: 'pots', name: 'POT SMASHER', icon: 'icon_weapon_haymaker', how: function (n) { return 'Smash ' + num(n) + ' pots'; }, val: function (g) { return g.life.pots; } },
    { id: 'chests', name: 'TREASURE HUNTER', icon: 'pickup_chest_1', how: function (n) { return 'Open ' + n + ' chests'; }, val: function (g) { return g.life.chests; } },
    { id: 'gold', name: 'PIGGY BANK', icon: 'item_piggy', how: function (n) { return 'Pick up ' + num(n) + ' gold'; }, val: function (g) { return g.life.gold; } },
    { id: 'evo', name: 'MAD SCIENTIST', icon: 'icon_weapon_blaster', how: plural('Evolve a weapon', 'Evolve # different weapons'), val: function (g) { return size(g.evo); } },
    { id: 'fuse', name: 'MASTER CHEF', icon: 'icon_passive_soup', how: plural('Fuse 2 weapons in THE BLENDER', 'Make # different fusions'), val: function () { return PC3.fusionsFound ? PC3.fusionsFound() : 0; } },
    { id: 'combos', name: 'TASTE TESTER', icon: 'icon_passive_spicerack', how: function (n) { return 'Find ' + n + ' flavor combos'; }, val: function () { return PC3.combosFound ? PC3.combosFound() : 0; } },
    { id: 'bigs', name: 'BIG MOVER', icon: 'icon_ult_danny', how: plural('Use your BIG MOVE', 'Use your BIG MOVE # times'), val: function (g) { return g.life.bigs; } },
    { id: 'supers', name: 'SUPER SAVER', icon: 'icon_ult_kevin', how: plural('Save up for a SUPER BIG MOVE', 'Use # SUPER BIG MOVES'), val: function (g) { return g.life.supers; } },
    { id: 'heroes', name: 'TEAM PLAYER', icon: 'icon_passive_coat', full: true, how: plural('Beat a King with any hero', 'Beat a King with # heroes'), val: function (g) { return size(g.hero); } },
    { id: 'events', name: 'LOCAL HERO', icon: 'icon_weapon_gumdrop', how: plural('Make it through a city event', 'Make it through # city events'), val: function (g) { return g.life.events; } },
    { id: 'dares', name: 'DAREDEVIL', icon: 'icon_passive_spicy', how: plural('Win a dare', 'Win # dares'), val: function (g) { return g.life.dares; } },
    { id: 'course', name: 'NEVER FULL', icon: 'icon_passive_soup', how: function (n) { return 'Reach course ' + n + ' in ENDLESS LUNCH'; }, val: function (g) { return g.life.course; } },
    { id: 'slams', name: 'SLAM DUNKER', icon: 'icon_weapon_haymaker', how: function (n) { return 'Do ' + num(n) + ' SNACK SLAMS'; }, val: function (g) { return g.life.slams; } },
    { id: 'herolv', name: 'SUPER STAR', icon: 'icon_passive_growth', how: function (n) { return 'Get a hero to level ' + n; }, val: function () { var m = 1; if (PC3.HeroLv) PC3.HERO_IDS.forEach(function (h) { m = Math.max(m, PC3.HeroLv.of(h).lv); }); return m; } },
    { id: 'jobs', name: 'HARD WORKER', icon: 'icon_passive_battery', how: function (n) { return 'Finish ' + n + ' daily jobs'; }, val: function (g) { return g.life.jobs; } },
  ];
  G.LIST = L.filter(function (D) { return !(D.full && PC3.EDITION) && X.STEPS[D.id]; });        // an edition has one stage and one hero
  // the step you are on: { D, i, n, need, gold, ready, done }
  G.at = function (D) {
    var g = G.data(), st = X.STEPS[D.id], i = Math.min(st.length, g.done[D.id] | 0), v = D.val(g) | 0, q = st[Math.min(i, st.length - 1)];
    return { D: D, i: i, of: st.length, v: v, n: Math.min(v, q[0]), need: q[0], gold: q[1], done: i >= st.length, ready: i < st.length && v >= q[0] };
  };
  // steps finished in all (claimed or waiting): what the run watches for its notices
  function reached(D) { var st = X.STEPS[D.id], v = D.val(G.data()) | 0, n = 0; while (n < st.length && v >= st[n][0]) n++; return n; }

  // ---- today's jobs ---------------------------------------------------------
  // k: the counter it listens to; max: the best of one run counts, not the sum; on: only on that stage / hero
  function stageName(id) { return PC3.STAGE_DEF[id] ? PC3.STAGE_DEF[id].name : id; }
  function heroName(id) { var H = PC.heroById && PC.heroById(id); return H ? H.name : id.toUpperCase(); }
  var J = {
    pops: { icon: 'still_d1_fry', how: function (j) { return 'Stop ' + num(j.need) + ' snacks'; } },
    pots: { icon: 'icon_weapon_haymaker', how: function (j) { return 'Smash ' + j.need + ' pots'; } },
    chests: { icon: 'pickup_chest_1', how: function (j) { return 'Open ' + j.need + ' chests'; } },
    gold: { icon: 'item_piggy', how: function (j) { return 'Pick up ' + j.need + ' gold'; } },
    lv: { icon: 'icon_passive_growth', max: true, how: function (j) { return 'Reach level ' + j.need + ' in one run'; } },
    bigs: { icon: 'icon_ult_danny', how: function (j) { return 'Use your BIG MOVE ' + j.need + ' times'; } },
    combos: { icon: 'icon_passive_spicerack', how: function (j) { return 'Make ' + j.need + ' flavor combos'; } },
    giants: { icon: 'still_d4_burger', how: function (j) { return j.need > 1 ? 'Beat ' + j.need + ' giant snacks' : 'Beat a giant snack'; } },
    minis: { icon: 'still_d4_microwave', how: function (j) { return j.need > 1 ? 'Beat ' + j.need + ' minibosses' : 'Beat a miniboss'; } },
    elites: { icon: 'still_d1_popcorn', how: function (j) { return 'Stop ' + j.need + ' golden snacks'; } },
    zone: { icon: 'icon_passive_shoes', max: true, how: function (j) { return 'Reach zone ' + j.need; } },
    evos: { icon: 'icon_weapon_blaster', how: function () { return 'Evolve a weapon'; } },
    fuses: { icon: 'icon_passive_soup', how: function () { return 'Fuse 2 weapons in THE BLENDER'; } },
    kings: { icon: 'boss_d2_broc_rear_1', how: function () { return 'Beat a King'; } },
    stage: { icon: 'icon_passive_comic', full: true, k: 'pops', how: function (j) { return 'Stop ' + j.need + ' snacks in ' + stageName(j.on); } },
    hero: { icon: 'icon_passive_coat', full: true, k: 'pops', how: function (j) { return 'Stop ' + j.need + ' snacks as ' + heroName(j.on); } },
  };
  G.JOB = J;
  G.today = function () { var d = G._now ? new Date(G._now) : new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  // everybody gets the same three on the same day
  G.deal = function (day) {
    var h = 2166136261, i; for (i = 0; i < day.length; i++) { h ^= day.charCodeAt(i); h = Math.imul(h, 16777619); }
    function rnd() { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; }
    for (i = 0; i < 5; i++) rnd();
    var used = {};
    return X.JOBS.map(function (pool, lane) {
      var ok = pool.filter(function (q) { return !used[q[0]] && !(J[q[0]].full && PC3.EDITION); }), q = ok[(rnd() * ok.length) | 0], j = { id: q[0], need: q[1], n: 0, gold: X.JOB_GOLD[lane], st: 0 }, who;
      used[q[0]] = 1;
      if (J[q[0]].full) { who = q[0] === 'stage' ? PC3.STAGE_IDS : PC3.HERO_IDS; j.on = who[(rnd() * who.length) | 0]; }
      return j;
    });
  };
  // a new day: what was finished and never claimed is paid first. Returns that gold.
  G.roll = function () {
    var g = G.data(), t = G.today(), D = g.day, back = 0;
    if (D.d === t) return 0;
    if (D.jobs.length === 3 && /^\d{4}-\d\d-\d\d$/.test(D.d) && t < D.d && Date.parse(D.d) - Date.parse(t) < 3 * 864e5) return 0;      // v1.0.2 the clock went back a day (a flight, a wrong clock): these are still today's jobs
    D.jobs = D.jobs.filter(function (j) { return j && J[j.id]; });
    D.jobs.forEach(function (j) { if (j.st === 1) { j.st = 2; back += j.gold; } });
    if (D.jobs.length === 3 && !D.bonus && D.jobs.every(function (j) { return j.st === 2; })) back += X.JOB_BONUS;
    g.day = { d: t, jobs: G.deal(t), bonus: 0 };
    PC3.Rec.save();
    if (back) { G.owed = (G.owed || 0) + back; pay(back); }
    return back;
  };
  function pay(n) { try { var P = PC.SnackProfile, d = P.get(); d.wallet += n; d.lifetimeGold += n; P.save(); } catch (e) {} }

  // ---- claiming ---------------------------------------------------------------
  // marked first, paid second: a crash in between can never pay twice
  G.claim = function (id) {
    var D = L.filter(function (q) { return q.id === id; })[0], a = D && G.at(D);
    if (!a || !a.ready) return 0;
    G.data().done[id] = a.i + 1; PC3.Rec.save(); pay(a.gold);
    return a.gold;
  };
  G.claimJob = function (i) {
    var g = G.data(), j = g.day.jobs[i];
    if (!j || j.st !== 1) return 0;
    j.st = 2; PC3.Rec.save(); pay(j.gold);
    return j.gold;
  };
  G.bonusReady = function () { var D = G.data().day; return D.jobs.length === 3 && !D.bonus && D.jobs.every(function (j) { return j.st === 2; }); };
  G.claimBonus = function () { if (!G.bonusReady()) return 0; G.data().day.bonus = 1; PC3.Rec.save(); pay(X.JOB_BONUS); return X.JOB_BONUS; };
  G.claimAll = function () {
    var n = 0, got, self = this;
    this.LIST.forEach(function (D) { while ((got = self.claim(D.id))) n += got; });
    for (var i = 0; i < 3; i++) n += this.claimJob(i);
    return n + this.claimBonus();
  };
  // how many things wait for a tap (the number on the main menu's GOALS key)
  G.waiting = function () {
    var n = G.bonusReady() ? 1 : 0;
    G.LIST.forEach(function (D) { if (G.at(D).ready) n++; });
    G.data().day.jobs.forEach(function (j) { if (j.st === 1) n++; });
    return n;
  };

  // ---- medals -------------------------------------------------------------------
  G.MEDALS = [null, { name: 'BRONZE', col: '#d98a4e' }, { name: 'SILVER', col: '#cfd8ea' }, { name: 'GOLD', col: '#ffc93c' }, { name: 'CHAMPION', col: '#7df0ff' }];
  G.medalTime = function (stage, m) { return X.MEDAL[m] + (X.MEDAL_BIG[stage] || 0); };         // seconds: be this fast or faster
  G.medalFor = function (stage, t) { for (var m = 4; m > 1; m--) if (t <= G.medalTime(stage, m)) return m; return 1; };
  G.medalIcon = function (m) { return '<i class="g-medal' + (m ? '' : ' no') + '" style="--mc:' + (m ? G.MEDALS[m].col : '#4a5578') + '">' + (m ? G.MEDALS[m].name.charAt(0) : '?') + '</i>'; };
  // a win: keeps the fastest time + the best medal. { m, fast, newFast, newMedal }
  G.win = function (stage, tier, t) {
    var c = PC3.Rec.cur(stage), i = tier - 1, m = G.medalFor(stage, t), o;
    c.fast = Array.isArray(c.fast) ? c.fast : [0, 0, 0]; c.medal = Array.isArray(c.medal) ? c.medal : [0, 0, 0];
    o = { m: m, newFast: !c.fast[i] || t < c.fast[i], newMedal: m > (c.medal[i] | 0), was: c.fast[i] || 0 };
    if (o.newFast) c.fast[i] = t;
    if (o.newMedal) c.medal[i] = m;
    o.fast = c.fast[i];
    PC3.Rec.save();
    return o;
  };

  // ---- the run tells us what happens -------------------------------------------------
  Run.goal = function (k, n) {
    if (this.noGoals) return;
    var g = G.data(), l = g.life, self = this;
    n = n === undefined ? 1 : n;
    if (k === 'lv' || k === 'zone' || k === 'course') l[k] = Math.max(l[k], n); else if (l[k] !== undefined) l[k] += n;
    dirty = true;
    g.day.jobs.forEach(function (j) {
      var Q = J[j.id]; if (!Q || j.st || (Q.k || j.id) !== k) return;
      if (j.on && j.on !== (j.id === 'stage' ? self.stageId || 'street' : self.heroId || 'danny')) return;
      j.n = Q.max ? Math.max(j.n, n) : j.n + n;
      if (j.n >= j.need) { j.n = j.need; j.st = 1; l.jobs++; (self.newJobs = self.newJobs || []).push(j); self.hud.toast('JOB DONE: ' + Q.how(j).toUpperCase(), COL); }
    });
  };
  // twice a second: did a goal's next step just fall?
  Run.goalTick = function (dt) {
    this._gT = (this._gT || 0) - dt; if (this._gT > 0) return; this._gT = 0.5;
    var g = G.data(), self = this;
    if (this.level > (this._gLv || 0)) { this._gLv = this.level; this.goal('lv', this.level); }
    if (!this._gHad) { this._gHad = {}; G.LIST.forEach(function (D) { self._gHad[D.id] = Math.max(reached(D), g.done[D.id] | 0); }); return; }     // what was done before this run says nothing
    G.LIST.forEach(function (D) {
      var n = reached(D); if (n <= self._gHad[D.id]) return;
      self._gHad[D.id] = n; (self.newGoals = self.newGoals || []).push({ name: D.name, how: D.how(X.STEPS[D.id][n - 1][0]), gold: X.STEPS[D.id][n - 1][1] });
      self.hud.toast('GOAL DONE: ' + D.name, COL);
    });
    saveT += 0.5; if (saveT >= X.SAVE_SEC) { saveT = 0; G.flush(); }
  };
  function after(name, fn) { var f = Run[name]; if (!f) return; Run[name] = function () { var r = f.apply(this, arguments); try { fn.call(this, r, arguments); } catch (e) { if (window.console) console.warn('goals', name, e); } return r; }; }
  after('kill', function (r, a) {
    var e = a[0], s = G.data().snk, k = e.mk || e.key;
    this.goal('pops'); s[k] = (s[k] || 0) + 1;
    if (e.boss) { if (e.king) { this.goal('kings'); var gd = G.data(); gd.hero[this.heroId || 'danny'] = 1; (gd.realm = gd.realm && typeof gd.realm === 'object' ? gd.realm : {})[this.stageId || 'street'] = 1; } }
    else if (e.mini) this.goal('minis'); else if (e.giant) this.goal('giants'); else if (e.elite) this.goal('elites');
  });
  after('breakPot', function () { this.goal('pots'); });
  after('openChest', function () { this.goal('chests'); });
  after('evolveWeapon', function (r, a) { if (a[0]) G.data().evo[a[0].key] = 1; this.goal('evos'); });
  after('fuse', function (r) { if (r) this.goal('fuses'); });
  after('combo', function () { this.goal('combos'); });
  after('nextStage', function () { if (this.endless) this.goal('course', (this.stageI || 0) + 1); else this.goal('zone', (this.stageI || 0) + 1); });
  after('castUlt', function (r) { if (r) { this.goal('bigs'); if (this.ultA && this.ultA.sup) this.goal('supers'); } });
  after('startIntro', function () { if (!this._gSeen) { this._gSeen = true; G.roll(); this.newGoals = []; this.newJobs = []; } });
  after('update', function (r, a) { if (this.state === 'play') this.goalTick(a[0]); });
  (function () {                                       // gold: what really went into your pocket (after every bonus)
    var f = Run.addGold; Run.addGold = function () { var was = this.gold, r = f.apply(this, arguments); this.goal('gold', this.gold - was); return r; };
  })();
  // the end: the run counts, the last steps are checked, the medal is weighed, THEN the results show
  (function () {
    var f = Run.finishEnd;
    Run.finishEnd = function (won) {
      if (this.state !== 'over' && !this.noGoals) try {
        this.goal('runs');
        this.medal = won && this.finalFight ? G.win(this.stageId || 'street', PC3.tier || 1, this.kingAt || this.runT + this.t) : null;
        if (!this._gHad) this.goalTick(1);
        this._gT = 0; this._gLate = true;
      } catch (e) { if (window.console) console.warn('goals end', e); }
      return f.apply(this, arguments);
    };
  })();
  // run3d finishEnd asks for this right before the results (Rec has the win by then)
  Run.goalReport = function () {
    if (this.noGoals) return null;
    this._gT = 0; this.goalTick(1); dirty = true; G.flush();
    return { goals: this.newGoals || [], jobs: this.newJobs || [], medal: this.medal || null, waiting: G.waiting() };
  };

  // ---- pictures of it ---------------------------------------------------------------
  G.bar = function (n, need) { return '<div class="g-bar"><i style="width:' + Math.round(100 * Math.min(1, n / need)) + '%"></i><b>' + num(n) + ' / ' + num(need) + '</b></div>'; };
  G.num = num;
  // three short lines for the pause screen
  G.jobLines = function () {
    var D = G.data().day; if (!D.jobs.length) return '';
    return '<div class="l2 g-jobs">TODAY\'S JOBS' + D.jobs.map(function (j) { return '<div class="' + (j.st ? 'ok' : '') + '">' + J[j.id].how(j) + ' <b>' + (j.st ? 'DONE!' : num(j.n) + ' / ' + num(j.need)) + '</b></div>'; }).join('') + '</div>';
  };
})();
