// main3d.js - boots MAIN STREET 3D: the engine, the street, the HUD, the
// start card (it doubles as the audio unlock tap), pause and the loop.
window.PC3 = window.PC3 || {};
(function () {
  function start() {
    var canvas = document.getElementById('c3d');
    var boot = document.getElementById('boot');
    if (boot) boot.style.display = 'none';
    var scene = PC3.boot(canvas);
    var city = PC3.city = new PC3.City(scene);
    var gfx = PC3.gfx = new PC3.Gfx(scene);
    var hud = PC3.hud = new PC3.Hud(document.getElementById('hud'));
    var run = PC3.game = new PC3.Run(gfx, hud);
    // start on the crossroads of the spawn chunk, facing up the street
    run.px = 256; run.py = 330;
    PC3.camState.yaw = 0;
    city.update(run.px, run.py, true);
    PC3.bindPointer(canvas);
    run.state = 'title';

    var started = false;
    function go() {
      if (started) return;
      started = true;
      try { if (PC.audio) { PC.audio.unlock(); PC.audio.startMusic('city'); } } catch (e) {}
      hud.closeCards();
      run.state = 'play';
      hud.banner('MAIN STREET', 'SURVIVE ' + PC3.clock(PC.SNACK.ARCADE3D.RUN_SEC) + '!');
    }
    var best = 0;
    try { best = parseFloat(localStorage.getItem('pc3d.best') || '0') || 0; } catch (e) {}
    // SNACK LOOK (v0.84.3 test): pixel-skinned bodies or the low-poly models.
    // ?snacks=pixel|model wins, else the last pick (storage may throw).
    var sm = /[?&]snacks=(pixel|model)/.exec(location.search), ssv = null;
    try { ssv = localStorage.getItem('pc3d.snacks'); } catch (e) {}
    PC3.snackSkin = sm ? sm[1] : (ssv === 'model' ? 'model' : 'pixel');
    var dm = /[?&]danny=(sprite|3d)/.exec(location.search), dsv = null;
    try { dsv = localStorage.getItem('pc3d.dannylook'); } catch (e) {}
    PC3.dannyLook = dm ? dm[1] : (dsv === '3d' ? '3d' : 'sprite');
    function dannyLabel() { return 'DANNY: ' + (PC3.dannyLook === 'sprite' ? 'PIXEL SPRITE' : '3D PIXEL SKIN'); }
    function cycleDanny() {
      PC3.dannyLook = PC3.dannyLook === 'sprite' ? '3d' : 'sprite';
      try { localStorage.setItem('pc3d.dannylook', PC3.dannyLook); } catch (e) {}
      var b = document.getElementById('dannyBtn'); if (b) b.textContent = dannyLabel();
    }
    function snackLabel() { return 'SNACKS: ' + (PC3.snackSkin === 'model' ? 'LOW-POLY MODELS' : 'PIXEL SKINS'); }
    function cycleSnacks() {
      PC3.snackSkin = PC3.snackSkin === 'model' ? 'pixel' : 'model';
      try { localStorage.setItem('pc3d.snacks', PC3.snackSkin); } catch (e) {}
      var b = document.getElementById('snackBtn'); if (b) b.textContent = snackLabel();
    }
    hud.menu('MAIN STREET 3D', '<div class="res">' +
      '<div>Run, hop and blast your way through the snack flood.</div>' +
      '<div class="note">MOVE: WASD or left thumb</div>' +
      '<div class="note">TURN: drag, or Q and E</div>' +
      '<div class="note">HOP: SPACE or the HOP button (hop over snacks and stomps!)</div>' +
      (best ? '<div class="note">BEST TIME ' + PC3.clock(best) + '</div>' : '') +
      '<div class="note">PREVIEW BUILD</div></div>', [
      { label: 'START', main: true, fn: go },
      { label: dannyLabel(), id: 'dannyBtn', fn: cycleDanny },
      { label: snackLabel(), id: 'snackBtn', fn: cycleSnacks },
      { label: 'BACK TO TITLE', fn: function () { location.href = 'index.html'; } },
    ]);

    PC3.togglePause = function () {
      if (run.state === 'play') {
        run.state = 'paused';
        hud.menu('PAUSED', null, [
          { label: 'KEEP GOING', main: true, fn: function () { hud.closeCards(); run.state = 'play'; } },
          { label: 'START OVER', fn: function () { location.reload(); } },
          { label: 'BACK TO TITLE', fn: function () { try { PC.SnackProfile.save(); } catch (e) {} location.href = 'index.html'; } },
        ]);
      } else if (run.state === 'paused') { hud.closeCards(); run.state = 'play'; }
    };
    PC3.onKey = function (code) {
      if (run.state === 'title' && (code === 'Enter' || code === 'Space')) { go(); PC3.input.jump = false; return; }
      if (code === 'Escape' || code === 'KeyP') PC3.togglePause();
      hud.key(code);
    };
    document.addEventListener('visibilitychange', function () {
      try { if (PC.audio && PC.audio.setHidden) PC.audio.setHidden(document.hidden); } catch (e) {}
      if (document.hidden && run.state === 'play') PC3.togglePause();
    });

    var last = performance.now();
    PC3.engine.runRenderLoop(function () {
      var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      PC3.now += dt;
      run.update(dt);
      city.update(run.px, run.py, false);
      scene.render();
    });
    // dev-only peek at the frame rate + a clock warp for testing
    if (PC3.DEV) {
      PC3.devWarp = function (sec) {
        // sec = STAGE time (the 15:00 schedule); the run clock is faster
        run.t = sec / PC.SNACK.ARCADE3D.CLOCK;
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
