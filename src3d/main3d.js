// main3d.js - boots MAIN STREET 3D: the engine, the street, the HUD, the
// start card (it doubles as the audio unlock tap), pause and the loop.
window.PC3 = window.PC3 || {};
(function () {
  // ---- v1.0.4 THE BLACK BOX (Mark: "My game crashed ... I don't know why") --------------------------------
  // A page the browser kills can not say goodbye. So while you play, a little note of where you are is kept (every 4 s) and torn up when a
  // run ends or you leave properly. If it is still there at the next start, the game died: what it knew goes into pc3d.crash, SETTINGS shows it.
  var BB = PC3.BlackBox = {
    on: false, t: 0, err: '',
    note: function (R) {
      var m = window.performance && performance.memory;
      return [window.PC_BUILD, (R.stageId || 'street') + (R.endless ? '-endless' : ''), 'z' + ((R.stageI || 0) + 1) + (R.finalFight ? 'K' : ''), Math.round(R.t || 0) + 's', R.heroId || 'danny', 'lv' + R.level,
        R.enemies.length + 'sn', Math.round(PC3.engine.getFps()) + 'fps', PC3.quality(), window.innerWidth + 'x' + window.innerHeight, m ? Math.round(m.usedJSHeapSize / 1048576) + 'mb' : '', BB.ctx ? 'gfx' + BB.ctx : '', R.state, BB.err].filter(Boolean).join(' ');
    },
    tick: function (R) {
      if (R.state === 'title') { if (this.on) this.clear(); return; }
      if (R.state === 'over') { if (!this.over) { this.over = true; this.clear(); RS.clear(); } return; }
      this.over = false;
      if (R._pendUp && R.state === 'play') { R._pendUp = false; if (R.pending > 0) R.openLevelUp(); }
      if (this._st !== R.state) { if (/^(cards|chest)$/.test(this._st || '') && R.state === 'play') this.t = 0; this._st = R.state; }      // v1.0.8 a pick or a purchase is kept at once
      var now = Date.now(); if (now < this.t) return; this.t = now + 4000; this.on = true;
      try { localStorage.setItem('pc3d.live', this.note(R)); } catch (e) {}
      RS.save(R);
    },
    // the page goes away with a run on it (a reload, a new version, a closed tab): no crash, but the run is kept and we remember it
    bye: function () { var R = PC3.game; if (!this.on || !R) return; if (PC3.runWon(R) || R.state === 'dying') { try { R.finishEnd(PC3.runWon(R)); } catch (e0) {} this.clear(); RS.clear(); return; }      /* v1.0.8 a run that ends as the page closes still counts (its save was already let go) */ RS.save(R); try { localStorage.setItem('pc3d.bye', Date.now() + '|' + this.note(R)); } catch (e) {} this.clear(); },
    log: function (n) { var L = []; try { L = JSON.parse(localStorage.getItem('pc3d.crash') || '[]'); } catch (e) {} if (!Array.isArray(L)) L = []; L.unshift(n); localStorage.setItem('pc3d.crash', JSON.stringify(L.slice(0, 3))); },
    clear: function () { this.on = false; this.t = 0; try { localStorage.removeItem('pc3d.live'); } catch (e) {} },
    // a line of trouble: kept with the note at once
    fault: function (m) { this.err = String(m).replace(/\s+/g, ' ').slice(0, 160); this.t = 0; },
    // at the start of the page: did the last run die?
    boot: function () {
      try {
        var b = localStorage.getItem('pc3d.bye'), n = localStorage.getItem('pc3d.live'); localStorage.removeItem('pc3d.bye');
        if (b && !n && Date.now() - parseInt(b, 10) < 60000) { b = b.slice(b.indexOf('|') + 1); this.log('PAGE RELOADED' + (b.split(' ')[0] !== window.PC_BUILD ? ' (new version ' + window.PC_BUILD + ')' : '') + ' ' + b); }
        if (!n) return;
        localStorage.removeItem('pc3d.live');
        this.log(n); localStorage.setItem('pc3d.lite', '1');
        this.died = n;
      } catch (e2) {}
    },
    last: function () { try { var L = JSON.parse(localStorage.getItem('pc3d.crash') || '[]'); return Array.isArray(L) && L.length ? String(L[0]) : ''; } catch (e) { return ''; } },
  };
  // ---- v1.0.5 KEEP GOING (Mark: "It went to the artifact loading and then it reset") -------------------------------
  // A phone may restart the page whenever it likes, and the claude.ai page reloads itself when a new version comes in. So the run is kept
  // too (every 4 s, about 4 KB of plain numbers) and the next start gives it back: same hero, build, level, zone and time, on a clear field.
  // Never from inside the King's arena (you come back just before the portal) or a show. Gone when the run ends or you leave it yourself.
  var RS = PC3.RunSave = {
    KEY: 'pc3d.run', KEEP: 24 * 3600 * 1000,
    NUM: ['t', 'runT', 'arenaT', 'stageI', 'stageLen', 'level', 'xp', 'xpNext', 'kills', 'gold', 'pending', 'hp', 'maxHp', 'revives', 'chestPrice', 'stamMax', 'kingsN', 'bossN', 'ult', 'bestStreak', 'fusions', 'cityAt', 'restT', 'streak', 'streakT',
      '_ev', '_sc', '_rk', '_metMech', '_crateT', '_otGold', '_gLv', '_ultTold', '_gf', '_stI', 'combos'],
    OBJ: ['stats', 'mods', 'passives', 'passiveOrder', 'ppts', 'items', 'itemOrder', 'tools', 'banished', 'miniBag', 'cityBag'],
    flat: function (o) { var r = {}, k, v; for (k in o) { v = o[k]; if (typeof v === 'number' ? isFinite(v) : typeof v === 'boolean' || typeof v === 'string') r[k] = v; } return r; },
    take: function (R) {
      var S = { v: 1, at: Date.now(), build: window.PC_BUILD, hero: R.heroId || 'danny', stage: R.stageId || 'street', endless: !!R.endless, tier: PC3.tier || 1, suit: R.suit || 0, n: {}, o: {} }, F = this.flat;
      this.NUM.forEach(function (k) { if (R[k] !== undefined) S.n[k] = R[k]; }); S.n = F(S.n);
      this.OBJ.forEach(function (k) { if (R[k]) S.o[k] = Array.isArray(R[k]) ? R[k].slice() : F(R[k]); });
      S.w = R.weapons.map(function (w) { var q = F(w); if (w.mods) q.mods = F(w.mods); if (w.base0) q.base0 = F(w.base0); if (w.parents) q.parents = w.parents.slice(); return q; });
      // v1.0.7 what you already used up in this zone stays used, and a dare you took stays taken
      S.sh = (R.shrines || []).filter(function (s) { return s.used && s !== R._shPick && !(s.left > 0); }).map(function (s) { return s.id; }); S.bl = !!(R.blender && R.blender.used);      // (v1.0.8 not one whose cards are still up, or whose challenge is still on)
      // v1.0.8 YOUR CHESTS (on the ground, or in a window that was open: a paid one had already cost its gold) and THE FIGHT YOU WERE IN
      // (its golden chest is how weapons evolve) come back too. They were all forgotten.
      S.ch = (R.chests || []).map(function (c) { return [c.kind, c.evo ? 1 : 0]; }); if (R._owed && R.state === 'chest') S.ch.push([R._owed.kind, R._owed.evo ? 1 : 0]);
      S.owe = {}; if ((R.miniE && !R.miniE.dead && R.enemies.indexOf(R.miniE) >= 0) || (R.boss && !R.boss.dead && !R.boss.king)) S.owe.mini = 1;
      if (R.enemies.some(function (e) { return e.giant && !e.dead; })) S.owe.giant = 1; if (R.cityEv) S.owe.city = R.cityEv.id;
      if (R.dare && !R.dare.king) { S.dare = F(R.dare); S.dare.ids = R.dare.ids.slice(); S.dare.m = F(R.dare.m); }
      // resting after a King in ENDLESS LUNCH: he stays beaten, you come back at the start of the next course
      if (this.next(R)) { S.next = true; S.n.runT += S.n.t; S.n.t = 0; S.n.stageI++; S.stage = R.endlessStage(S.n.stageI); S.n._sc = S.n._rk = 0; delete S.n.cityAt; S.sh = []; S.bl = false; delete S.dare; S.owe = {}; }
      return S;
    },
    next: function (R) { return !!(R.endless && R.kingDown && R.portal && R.portal.next); },
    ok: function (R) { return /^(play|paused|cards|chest|tip|map)$/.test(R.state) && (this.next(R) || (!R.finalFight && !R.arena && !R.kingDown)) && !R.ultA && !R.suitA && R.hp > 0 && (R.runT || 0) + R.t >= 10; },
    save: function (R) { if (!this.ok(R)) return false; try { if (PC3.Goals && PC3.Goals.flush) PC3.Goals.flush(); localStorage.setItem(this.KEY, JSON.stringify(this.take(R))); return true; } catch (e) { return false; } },      // (v1.0.8 the goals' counters with it: a King beaten seconds before the page went was kept in the run but not on the board)
    clear: function () { try { localStorage.removeItem(this.KEY); } catch (e) {} },
    // the kept run, if it is one we can still play
    get: function () {
      try {
        var S = JSON.parse(localStorage.getItem(this.KEY) || 'null');
        if (S && S.v === 1 && Date.now() - S.at < this.KEEP && S.n && S.o && Array.isArray(S.w) && S.w.length && PC3.HERO_IDS.indexOf(S.hero) >= 0 && PC3.STAGE_DEF[S.stage] && S.w.every(function (w) { return PC3.WEAPONS[w.key]; }) &&
          Object.keys(S.o.passives || {}).every(function (k) { return PC.SNACK.passive(k); }) && Object.keys(S.o.items || {}).every(function (k) { return !PC3.ITEMS || PC3.ITEMS[k]; })) return S;      // v1.0.8 (an update may take a power away: the menu then, not a broken run)
      } catch (e) {}
      this.clear(); return null;
    },
    // onto a run whose stage + hero are set
    put: function (R, S) {
      var k; for (k in S.n) R[k] = S.n[k];
      for (k in S.o) if (k === 'stats') { for (var q in S.o.stats) R.stats[q] = S.o.stats[q]; } else R[k] = S.o[k];
      if (R.t > R.stageLen - 4) { R.runT += R.t - (R.stageLen - 4); R.t = R.stageLen - 4; R.overtime = R.cleared = false; }      // the portal was open: it opens again right away (your time stays your time)
      if (S.next) { var EV = PC.SNACK.EVENTS, te = R.te(); R._ev = 0; while (R._ev < EV.length && EV[R._ev].at < te) R._ev++; }
      (R.shrines || []).forEach(function (s) { if ((S.sh || []).indexOf(s.id) >= 0) s.used = true; }); R._blUsed = !!S.bl;
      if (S.dare && S.dare.m && Array.isArray(S.dare.ids)) R.dare = S.dare;
      R.weapons = [];
      S.w.forEach(function (o) { var w = R.addWeapon(o.key); for (var f in o) w[f] = o[f]; w.hitCd = {}; w.cdT = Math.min(1, w.cdT || 0); });
      if (S.suit && R.suitBody) { R.suit = S.suit; R.suitBody(S.suit); }
      // v1.0.8 your chests wait at your feet, and what you were fighting comes back for its prize
      var MM = PC3.District && PC3.District.map && PC3.District.map(), sx = MM && MM.START ? MM.START.x : R.px, sy = MM && MM.START ? MM.START.y : R.py, O = S.owe || {};
      R.chests = (Array.isArray(S.ch) ? S.ch : []).filter(function (c) { return Array.isArray(c) && typeof c[0] === 'string'; }).slice(0, 12).map(function (c) { return { x: sx, y: sy, kind: c[0], evo: !!c[1] }; });
      R.chestsBy(sx, sy + 110); R._came = R.chests.length;
      if (O.mini) R._miniRetry = R.t + 6;
      if (O.giant && R.spawnGiant) R.later(9, R.spawnGiant);
      if (O.city && PC3.CITY_EVENTS && PC3.CITY_EVENTS[O.city] && Array.isArray(R.cityBag)) { R.cityBag = [O.city].concat(R.cityBag); R.cityAt = R.t + 8; }
      if (R.goal) R.goal(R.endless ? 'course' : 'zone', (R.stageI || 0) + 1);
      R.hp = Math.max(R.hp, R.maxHp * 0.5);                                                    // the page's fault, not yours: at least half your health
      R.hud._lastGear = null; R.hud.weapons(R); R._pendUp = R.pending > 0;
    },
  };
  BB.boot();
  window.addEventListener('error', function (e) { if (e && e.message) BB.fault(e.message + ' ' + String(e.filename || '').split('/').pop().split('?')[0] + ':' + (e.lineno || 0)); });
  window.addEventListener('unhandledrejection', function (e) { BB.fault('promise ' + ((e && e.reason && e.reason.message) || (e && e.reason) || '')); });
  // leaving properly, or put away by the phone (it may close a game in the background: that is no crash)
  window.addEventListener('pagehide', function () { BB.bye(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && BB.on && PC3.game) { RS.save(PC3.game); BB.clear(); } });
  // v1.0.7 the King has fallen but his show is not over yet (~6 s): whatever ends the run now, it is a WIN
  PC3.runWon = function (R) { return !!(R && !R.endless && R.finalFight && (R.kingDown || R.won) && R.state !== 'over'); };
  // every way out of a run is a fresh page. Hand everything back first: phones were slow to, and a few runs in a row piled up
  PC3.leave = function () {
    BB.clear(); RS.clear();
    try { PC3.engine.stopRenderLoop(); if (PC3.city && PC3.city._scr) PC3.city._scr.width = 0; if (PC3.map && PC3.map._bcv) PC3.map._bcv.width = 0; PC3.engine.dispose(); } catch (e) {}
    location.reload();
  };
  function start() {
    var canvas = document.getElementById('c3d');
    var boot = document.getElementById('boot');
    if (boot) boot.style.display = 'none';
    var scene = PC3.boot(canvas);
    if (PC3.District) PC3.District.install();             // v0.88.0: the bounded district with sections
    var city = PC3.city = new PC3.City(scene);
    var gfx = PC3.gfx = new PC3.Gfx(scene);
    if (PC3.District && PC3.District.buildExtras) PC3.District.buildExtras();      // v0.99.84
    if (PC3.Post && PC3.cam) PC3.Post.init(scene, PC3.cam);  // v0.99.66 the finishing pass (the zone grade first)
    if (PC3.Sky) PC3.Sky.init(scene);                        // v0.99.67 the pixel sky dome + the horizon ring
    if (PC3.SnackSprites) PC3.SnackSprites.init(scene);      // v0.99.66 the snack crowd as PixelLab sprites (DECISIONS F27)
    if (PC3.MainStreet && PC3.District) PC3.MainStreet.barrier(!!PC3.District.map());   // v0.99.37: the quarantine field's posts need the models
    PC3._heroLook = PC3.heroLook();
    if (PC3.installMusic) PC3.installMusic();                // v0.99.0: the rock / synth score
    if (PC3.installSfx) PC3.installSfx();                    // v0.99.33: the redone sound effects (sfx3d.js)
    if (PC3.HeroModel && PC3._heroLook === '3d') PC3.heroModel = new PC3.HeroModel(scene);   // v0.97.0 Tripo Danny: ?hero3d=1 only since v0.99.18
    var hud = PC3.hud = new PC3.Hud(document.getElementById('hud'));
    var run = PC3.game = new PC3.Run(gfx, hud);
    var map = PC3.map = new PC3.Map(run, hud);              // v0.94.0 minimap + MAP window (M)
    // start on the crossroads of the spawn chunk, facing up the street
    run.px = 256; run.py = 330;
    PC3.camState.yaw = 0;
    city.update(run.px, run.py, true);
    PC3.bindPointer(canvas);
    run.state = 'title';

    var started = false;
    function go(sv, quiet) {
      if (started) return;
      started = true;
      run.mechRig();                                                  // v1.0.8 HOTPLATE is there before any run (never built in the middle of one)
      try { sessionStorage.setItem('pc3d.quick', '1'); } catch (e) {}      // PLAY AGAIN is one tap, also after KEEP GOING
      if (!(sv && sv.w)) { sv = null; RS.clear(); }                 // a new run: the old one is let go
      else { var RG = PC3.Rec.get(); RG.hero = sv.hero; RG.endless = sv.endless; if (!sv.endless) RG.stage = sv.stage; PC3.tier = sv.tier; }
      run.endlessOn(!!PC3.Rec.get().endless);                     // v0.99.98 ENDLESS LUNCH
      var want = sv ? sv.stage : run.endless ? run.endlessStage(0) : PC3.Rec.get().stage || 'street';
      if (want !== (run.stageId || 'street')) run.setStage(want);   // v0.99.3 stages
      try { if (PC.audio) PC.audio.unlock(); } catch (e) {}      // the music starts on the drop-in's landing (run3d introLand)
      hud.closeCards();
      PC3.camState.yaw = 0;
      // v0.99.30: re-read the shop upgrades as the run starts (the Run is made at
      // page load, so anything bought in the SHOP since did not count until a reload)
      if (run._setupStats) { run._setupStats(); run.hp = run.maxHp; }
      var hid = PC3.Rec.get().hero || 'danny';
      if (PC3.HERO_IDS && PC3.HERO_IDS.indexOf(hid) < 0) hid = PC3.Rec.get().hero = 'danny';   // a hidden hero falls back to Danny
      run.setHero(hid);           // v0.93.0: the whole crew
      if (PC3.SnackSprites && PC3.SnackSprites.want) PC3.SnackSprites.want(PC3.STAGE_DEF[run.stageId || 'street']);
      if (sv) {
        try { RS.put(run, sv); } catch (e) { BB.fault('keep going: ' + (e && e.message)); PC3.leave(); return; }      // v1.0.8 a kept run that will not go on is let go (it used to stop on every start for a day)
        BB.t = 0; if (quiet) return; run.startIntro(true); return;
      }
      run.startIntro();          // v0.99.34: the DROP-IN stage intro (run3d.js), then play
    }
    // SNACK LOOK (v0.84.3 test): the pixel-skinned bodies only come with ?snacks=pixel (play3d.html then loads
    // skin3d.js). v1.0.8: the SETTINGS switch went in v1.0.2 but its saved pick ('pc3d.snacks2') still counted,
    // so an old "pixel" pick drew BIG FRANK without his face, with no way to switch back.
    PC3.snackSkin = /[?&]snacks=pixel\b/.test(location.search) ? 'pixel' : 'model';
    // v0.92.0 FRONT END (front3d.js): menu over the blurred live city, hero +
    // stage select, then the teleport-in. PLAY AGAIN skips straight to the go.
    var front = PC3.front = new PC3.Front(hud, run, go);
    // v0.99.54 DANNY'S LAB: the menus' backdrop, built up by the SHOP upgrades (lab3d.js)
    try { if (PC3.Lab) PC3.lab = new PC3.Lab(gfx); } catch (e) { PC3.lab = null; if (window.console) console.warn('lab', e); }
    var quick = false;
    try { quick = sessionStorage.getItem('pc3d.quick') === '1'; } catch (e) {}
    var kept = RS.get();                                          // leaving a run (PLAY AGAIN, MAIN MENU) lets it go, so this is always a run that was cut off
    if (kept) {
      // v1.0.5 the page was restarted in the middle of a run: it is still here
      var sec = Math.round((kept.n.runT || 0) + (kept.n.t || 0)), zn = (kept.n.stageI || 0) + 1;
      hud.menu('YOUR RUN IS SAFE!', '<div class="res"><div>' + PC3.STAGE_DEF[kept.stage].name + (kept.endless ? ', COURSE ' : ', ZONE ') + zn + '</div><div>LEVEL ' + (kept.n.level || 1) + '</div><div>TIME ' + Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2) + '</div></div>', [
        { label: 'KEEP GOING!', main: true, fn: function () { hud.closeCards(); go(kept); } },
        { label: 'FINISH IT HERE', fn: function () { hud.closeCards(); go(kept, true); run.finishEnd(false); } },
      ], 'WELCOME BACK');
    } else if (quick) {
      // the first tap unlocks audio (browsers need a gesture) and starts the run
      var qe = !!PC3.Rec.get().endless; PC3.tier = qe ? 1 : PC3.Rec.get().tier;
      hud.menu('READY?', '<div class="res"><div>' + (qe ? 'ENDLESS LUNCH' : 'TIER ' + PC3.tier + ': ' + PC.SNACK.TIERS3D[PC3.tier - 1].label) + '</div></div>', [
        { label: 'GO!', main: true, fn: function () { hud.closeCards(); go(); } },
        { label: 'MAIN MENU', fn: function () { hud.closeCards(); front.open(); } },
      ]);
    } else {
      front.open();
      try { if (sessionStorage.getItem('pc3d.page') === 'goals' && front.goals) front.goals(); sessionStorage.removeItem('pc3d.page'); } catch (e) {}      // v0.99.90 straight from the results
    }
    // v1.0.8 HOTPLATE (the walking robot: a second of painting) is built once the menu is up and the page is quiet,
    // not before the menu could show. A run that starts first builds him under its loading card (go, front3d F.go).
    (window.requestIdleCallback || function (f) { return setTimeout(f, 1500); })(function () { if (run.state === 'title') run.mechRig(); }, { timeout: 4000 });

    // v1.0.2 leaving a run early still counts it (hero XP, best time, the endless record): "every run counts"
    function bank() { try { if ((run.runT || 0) + run.t >= 30) run.finishEnd(PC3.runWon(run)); } catch (e) {} }
    PC3.togglePause = function () {
      if (run.state === 'play') {
        run.state = 'paused';
        function autoLabel() { return 'CAMERA AUTO-TURN: ' + (PC3.camAuto() ? 'ON' : 'OFF'); }
        function viewLabel() { return 'CAMERA VIEW: ' + PC3.CAM_PRESETS[PC3.camState.user.preset || 0].name; }
        hud.menu('PAUSED', hud.runSheet(run) + '<div class="res">' +
          '<div class="note">CAMERA: drag to turn and tilt, ' + (PC3.input.touch ? 'pinch to zoom</div></div>' : 'wheel to zoom</div>' +
          '<div class="note">Keys: R big move, Q E turn, T G tilt, Z X zoom, V presets</div></div>'), [
          { label: 'KEEP GOING', main: true, fn: function () { hud.closeCards(); run.state = 'play'; } },
        ].concat(run.endless ? [{ label: 'FINISH LUNCH', fn: function () { hud.closeCards(); run.finishEnd(false); } }] : []).concat([      // v0.99.98 stop when you like: your record counts
          { label: PC3.soundLabel(), id: 'soundBtn', fn: function () { PC3.soundFlip(); var b = document.getElementById('soundBtn'); if (b) b.textContent = PC3.soundLabel(); } },      // v1.0.9
          { label: autoLabel(), id: 'autoBtn', fn: function () { PC3.camAuto(!PC3.camAuto()); var b = document.getElementById('autoBtn'); if (b) b.textContent = autoLabel(); } },
          { label: viewLabel(), id: 'viewBtn', fn: function () { PC3.camPreset(); PC3.camSave(); var b = document.getElementById('viewBtn'); if (b) b.textContent = viewLabel(); } },
          { label: 'RESET CAMERA', fn: function () { PC3.camPreset(1); PC3.camSave(); } },   // v0.99.19: CLOSE is the default
          { label: 'START OVER', fn: function () { bank(); PC3.leave(); } },
          { label: 'MAIN MENU', fn: function () { bank(); try { PC.SnackProfile.save(); } catch (e) {} try { sessionStorage.removeItem('pc3d.quick'); } catch (e) {} PC3.leave(); } },
        ]));
      } else if (run.state === 'paused') { hud.closeCards(); run.state = 'play'; }
    };
    PC3.onKey = function (code, repeat) {
      // v0.99.65 (Step 0): a HELD key never confirms or picks. Holding Enter used to run
      // PLAY > HERO > STAGE > GO into a run; a held number picked a level-up card.
      if (repeat && /^(Enter|NumpadEnter|Space|Digit[1-4]|Numpad[1-4]|Escape|KeyP|KeyM|KeyV|Tab)$/.test(code)) return;
      if (run.state === 'title') {
        if (front.screen && front.key(code)) { PC3.input.jump = false; return; }
        if (!front.screen && (code === 'Enter' || code === 'Space') && (kept || quick)) { hud.closeCards(); if (kept) go(kept); else go();      // v1.0.7 (Enter on YOUR RUN IS SAFE! threw the run away)
          PC3.input.jump = false; return; }
        PC3.input.jump = false;
        return;
      }
      if (run.state === 'intro') { run.skipIntro(); PC3.input.jump = false; return; }   // any key skips the drop-in
      if (run.state === 'suit') { run.suitSkip(); PC3.input.jump = false; return; }      // v0.99.94 and the suit show
      if (run.state === 'tip') { if (hud._tipOk && !repeat) hud._tipOk(); PC3.input.jump = PC3.input.slide = false; return; }      // v0.99.99 DANNY'S TIPS
      if (map.open) { if (code === 'Escape' || code === 'KeyM' || code === 'Tab') map.close(); return; }
      if (code === 'KeyM' || code === 'Tab') { map.toggle(); return; }
      if (code === 'Escape' || code === 'KeyP') PC3.togglePause();
      if (code === 'KeyR' && !repeat && run.state === 'play') PC3.input.ult = true;      // v0.99.81 the BIG MOVE
      if (code === 'KeyV' && run.state === 'play') hud.camCycle();
      hud.key(code);
    };
    document.addEventListener('visibilitychange', function () {
      try { if (PC.audio && PC.audio.setHidden) PC.audio.setHidden(document.hidden); } catch (e) {}
      if (document.hidden && run.state === 'play') PC3.togglePause();
    });

    var last = performance.now(), resT = last, wasStopped = true;
    // v0.99.65 (Step 0): THE FRAME GUARD. Babylon queues the next frame only after
    // this callback returns, so one thrown error used to freeze the game for good.
    // A failed frame is now caught and counted; the next frame runs as normal. If
    // frames keep failing (FAIL_MAX in a row) during a run, the run ends the normal
    // way (results + save) instead of hanging on a frozen picture.
    var FG = PC3.frameGuard = { n: 0, total: 0, last: '', seen: {}, FAIL_MAX: 60, ended: false };
    function frameFail(e, where) {
      FG.n++; FG.total++;
      var msg = where + ': ' + ((e && e.message) || String(e));
      FG.last = msg; BB.fault(msg);
      if (!FG.seen[msg]) { FG.seen[msg] = 1; try { console.error('[frame guard] ' + msg, e && e.stack); } catch (e2) {} }
      if (FG.n >= FG.FAIL_MAX && !FG.ended && run.state !== 'title' && run.state !== 'over') {
        FG.ended = true;
        try { run.finishEnd(PC3.runWon(run)); } catch (e3) { try { console.error('[frame guard] could not end the run', e3); } catch (e4) {} }
      }
    }
    // v1.0.4 THE GRAPHICS CARD WAS TAKEN AWAY (another app, low memory, a sleeping laptop): the picture went black and came back with holes.
    // Now the run pauses, and everything that was painted is painted again
    var lostT = 0;
    function lostCard(on, stuck) {
      var L = document.getElementById('gfxlost'); if (L) L.parentNode.removeChild(L); if (!on) return;
      L = document.createElement('div'); L.id = 'gfxlost'; L.className = 'h-lost';
      L.innerHTML = '<div class="bx"><div class="n">' + (stuck ? 'THE PICTURE GOT STUCK' : 'ONE MOMENT!') + '</div><div class="l">' + (stuck ? 'Your run is safe. Start the game again to go on.' : 'Painting the city again.') + '</div></div>';
      if (stuck) { var b = document.createElement('button'); b.className = 'h-btn main'; b.textContent = 'START AGAIN'; b.addEventListener('click', function () { if (!RS.save(run) && !RS.get()) { bank(); PC3.leave(); return; } BB.clear(); location.reload(); });      /* v1.0.8 in the King's arena nothing new can be kept, but the run from before his portal still is */ L.firstChild.appendChild(b); }      // v1.0.7 KEEP GOING is what this is for
      document.body.appendChild(L);
    }
    // v1.0.7 any tap or key wakes the sound (menus too); another tab that changed the save is heard while this one is in the menus
    ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (n) { document.addEventListener(n, function () { try { if (PC.audio && PC.audio.wake) PC.audio.wake(); } catch (e) {} }, true); });
    window.addEventListener('storage', function (e) {
      if (run.state !== 'title') return;
      try { if (e.key === 'pc3d.rec') PC3.Rec.load(); else if (e.key && /snack/i.test(e.key)) PC.SnackProfile.reload(); } catch (e2) {}
    });
    PC3.engine.onContextLostObservable.add(function () {
      BB.ctx = (BB.ctx || 0) + 1; if (run.state === 'play') PC3.togglePause();
      lostCard(true); clearTimeout(lostT); lostT = setTimeout(function () { lostCard(true, true); }, 7000);
    });
    PC3.engine.onContextRestoredObservable.add(function () {
      clearTimeout(lostT);
      // v1.0.8 the tree pictures are taken again in the NOON light they were first taken in (in an evening zone they
      // came back orange for the rest of the visit); the zone's own light returns when the pictures are done
      var gl = PC3.gfx, left = 26, ob;
      try {
        if (gl && gl.lit0) { gl.key.diffuse = gl.lit0.kd.clone(); gl.key.intensity = gl.lit0.ki; gl.hemi.intensity = gl.lit0.hi; }
        city.reset(); city.update(run.px, run.py, true); if (PC3.Mech && PC3.Mech.wake) PC3.Mech.wake(); if (PC3.Imp) PC3.Imp.all.forEach(function (q) { q.snap(); q.dirty = true; });
      } catch (e) { frameFail(e, 'repaint'); }
      ob = scene.onAfterRenderObservable.add(function () {
        if (--left > 0) return;
        scene.onAfterRenderObservable.remove(ob); lostCard(false);
        try { if (run.state !== 'title' && run.zoneLook) run.zoneLook(run.stageI || 0); } catch (e2) {}
      });
    });
    PC3.engine.runRenderLoop(function () {
      var ok = true;
      try { frame(); } catch (e) { ok = false; frameFail(e, 'update'); }
      try { scene.render(); } catch (e5) { ok = false; frameFail(e5, 'render'); }
      if (ok) { FG.n = 0; if (run.state === 'title') FG.ended = false; }
    });
    function frame() {
      var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      PC3.now += dt;
      if (now - resT >= 1000) { resT = now; if (PC3.autoRes) PC3.autoRes(PC3.engine.getFps(), run.state === 'play'); }   // wall clock: slow devices react in seconds
      var inLab = run.state === 'title' && PC3.lab && PC3.lab.on;
      if (run.state === 'title' && !inLab) PC3.camState.yaw += dt * 0.12;   // the menu's slow orbit around Danny
      run.update(dt);
      BB.tick(run);
      if (inLab) { PC3.lab.frame(dt); PC3.Inst.endFrame(); }     // v0.99.54: the lab camera wins while the menus are up (v0.99.56: + upload what it drew)
      map.frame(dt);
      // v0.99.42: any window that stops play (level-up cards, a chest, pause, the
      // MAP) lets go of the touch stick, so it can never come back stuck
      var stopped = run.state !== 'play' || map.open;
      if (stopped && !wasStopped && PC3.resetStick) PC3.resetStick();
      if (stopped) PC3.input.jump = PC3.input.slide = PC3.input.ult = false;      // v1.0.2 a key pressed in a window does nothing in the run after it
      wasStopped = stopped;
      if (PC3.music) PC3.music.follow(run);
      city.update(run.px, run.py, false);
    }
    // dev-only peek at the frame rate + a clock warp for testing
    if (PC3.DEV) {
      PC3.devWarp = function (sec) {
        // sec = STAGE time (the 15:00 schedule); the run clock is faster
        run.t = PC.SNACK.ZONES3D ? Math.max(0, sec / PC.SNACK.ZONES3D.CLOCK - (run.runT || 0)) : sec / PC.SNACK.ARCADE3D.CLOCK;
        while (run._ev < PC.SNACK.EVENTS.length && PC.SNACK.EVENTS[run._ev].at < sec - 1) run._ev++;
      };
      var f = document.createElement('div');
      f.style.cssText = 'position:absolute;right:6px;bottom:6px;color:#a8e04a;font:12px monospace;z-index:50';
      document.body.appendChild(f);
      setInterval(function () { f.textContent = PC3.engine.getFps().toFixed(0) + ' fps  ' + run.enemies.length + ' snacks'; }, 500);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
