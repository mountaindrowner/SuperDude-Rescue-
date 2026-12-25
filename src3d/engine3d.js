// engine3d.js - MAIN STREET 3D (v0.82.0): the 2.5D build. Babylon boot,
// input, and the chase camera. The game logic keeps the 2D game's WORLD
// PIXELS (speeds, radii and ranges read straight from the same tables);
// only rendering converts: 32 px = 1 unit, X = x / 32, Z = -y / 32, so
// map north (smaller y) is +Z and the painted chunk textures line up.
// ES5, plain script tags, window.PC3 for the 3D-only code.
window.PC = window.PC || {};
window.PC3 = window.PC3 || {};
(function () {
  PC3.TPU = 32;                  // v0.99.67 ONE PIXEL SIZE: texels per world unit for sprites, pictures and ground (DECISIONS F27)
  PC3.now = 0;
  // dev mode stays behind ?dev=1 like the 2D game (PC.DEV_MODE lives there)
  PC3.DEV = /[?&]dev=1/.test(location.search);

  // ---- input -------------------------------------------------------
  var I = PC3.input = { keys: {}, jump: false, slide: false, camDrag: 0, camTilt: 0, lastCam: -99, joy: null, cam: null, touch: false };
  window.addEventListener('keydown', function (e) {
    I.keys[e.code] = true;
    if (e.code === 'Space') { I.jump = true; e.preventDefault(); }
    if (e.code === 'Tab') e.preventDefault();                // TAB opens the MAP (v0.94.0)
    if (e.code === 'KeyC') I.slide = true;   // v0.87.0 slide; v1.0.2 no longer CTRL: CTRL + W closed the tab
    if (/^Arrow/.test(e.code)) e.preventDefault();
    if (PC3.onKey) PC3.onKey(e.code, e.repeat);    // v0.99.65: held keys auto-repeat; menus and cards ignore that
  });
  window.addEventListener('keyup', function (e) { I.keys[e.code] = false; });
  window.addEventListener('blur', function () { I.keys = {}; I.joy = null; I.cam = null; I.cam2 = null; });
  // a phone shows its HOP button from the first frame, not the first drag
  try { I.touch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0 && !window.matchMedia('(pointer: fine)').matches); } catch (e) {}
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') I.touch = true;
  }, true);

  PC3.bindPointer = function (el) {
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || e.pointerType === 'pen') I.touch = true;
      var w = el.clientWidth || window.innerWidth;
      // touch: left half is the stick, right half turns the camera.
      // mouse: any drag turns the camera (WASD moves)
      if (e.pointerType !== 'mouse' && e.clientX < w * 0.5 && !I.joy) {
        I.joy = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY };
      } else if (!I.cam) {
        I.cam = { id: e.pointerId, x: e.clientX, y: e.clientY };
      } else if (!I.cam2) {
        // a second finger on the camera side: PINCH to zoom (v0.88.1)
        I.cam2 = { id: e.pointerId, x: e.clientX, y: e.clientY };
        I.pinch = Math.max(20, Math.sqrt(Math.pow(I.cam2.x - I.cam.x, 2) + Math.pow(I.cam2.y - I.cam.y, 2)));
      }
      try { el.setPointerCapture(e.pointerId); } catch (er) {}
      e.preventDefault();
    });
    el.addEventListener('pointermove', function (e) {
      if (I.joy && e.pointerId === I.joy.id) { I.joy.x = e.clientX; I.joy.y = e.clientY; }
      else if (I.cam && (e.pointerId === I.cam.id || (I.cam2 && e.pointerId === I.cam2.id))) {
        var p = e.pointerId === I.cam.id ? I.cam : I.cam2;
        if (I.cam2) {
          p.x = e.clientX; p.y = e.clientY;
          var d = Math.max(20, Math.sqrt(Math.pow(I.cam2.x - I.cam.x, 2) + Math.pow(I.cam2.y - I.cam.y, 2)));
          PC3.camZoom(I.pinch / d);            // fingers apart = closer
          I.pinch = d;
        } else {
          // sideways drag turns, up/down drag tilts (v0.88.1)
          I.camDrag += e.clientX - p.x; I.camTilt += e.clientY - p.y;
          p.x = e.clientX; p.y = e.clientY;
        }
        I.lastCam = PC3.now;
      }
    });
    // mouse wheel / trackpad: zoom
    el.addEventListener('wheel', function (e) {
      PC3.camZoom(Math.exp(Math.max(-1, Math.min(1, e.deltaY / 300))));
      e.preventDefault();
    }, { passive: false });
    // v0.99.25: no browser gestures on the play area either
    ['touchstart', 'touchmove', 'touchend'].forEach(function (ev) { el.addEventListener(ev, function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false }); });
    // SAFETY NET: if the browser still cancels the stick's pointer while the
    // thumb stays down, the TOUCH events keep coming - re-attach the stick to
    // that finger (same anchor, so the direction carries on) until it lifts
    // every touch event lists ALL fingers on the screen (e.touches), so the HOP
    // tap itself re-attaches a cancelled stick if the thumb is still down
    function stickScan(e) {
      var w = el.clientWidth || window.innerWidth, all = e.touches || [], i, t;
      if (I.joy && I.joy.tid !== undefined && I.joy.tid !== null) {
        var still = null;
        for (i = 0; i < all.length; i++) if (all[i].identifier === I.joy.tid) still = all[i];
        if (still) { I.joy.x = still.clientX; I.joy.y = still.clientY; } else I.joy = null;
      } else if (!I.joy && I.reanchor && PC3.game && PC3.game.state === 'play') {
        // v0.99.42: a window (level-up, chest, pause, map) closed with the thumb
        // still down: the stick restarts from where the thumb IS (no old direction)
        for (i = 0; i < all.length; i++) {
          t = all[i];
          if (t.clientX < w * 0.5) { I.joy = { id: null, tid: t.identifier, x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY }; I.reanchor = false; break; }
        }
      } else if (!I.joy && I.lostJoy && PC3.now - I.lostJoy.t < 3) {
        for (i = 0; i < all.length; i++) {
          t = all[i];
          if (t.clientX < w * 0.5) { I.joy = { id: null, tid: t.identifier, x0: I.lostJoy.x0, y0: I.lostJoy.y0, x: t.clientX, y: t.clientY }; I.lostJoy = null; break; }
        }
      }
      if (!all.length) { I.lostJoy = null; I.reanchor = false; if (I.joy) I.joy = null; }   // v0.99.42 WATCHDOG: no finger on the glass = no stick
    }
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (ev) { window.addEventListener(ev, stickScan, { passive: true }); });
    function up(e) {
      if (I.joy && e.pointerId === I.joy.id) {
        // a CANCEL (not a lift): remember the stick so a still-held thumb can re-attach
        if (e.type !== 'pointerup') I.lostJoy = { x0: I.joy.x0, y0: I.joy.y0, t: PC3.now };
        I.joy = null;
      }
      if (I.cam2 && e.pointerId === I.cam2.id) I.cam2 = null;
      else if (I.cam && e.pointerId === I.cam.id) { I.cam = I.cam2; I.cam2 = null; }
    }
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
    // v0.99.42 (Mark: "I go into a chest or level up, and all of a sudden the
    // joystick is stuck in a certain direction"): a lift that lands on a window
    // over the canvas still lets go of the stick
    window.addEventListener('pointerup', function (e) { if (I.joy && e.pointerId === I.joy.id) up(e); }, true);
    window.addEventListener('pointercancel', function (e) { if (I.joy && e.pointerId === I.joy.id) up(e); }, true);
  };

  // let go of the stick (and the camera drag) when a window opens; a thumb that
  // is still down re-anchors where it is once play resumes (v0.99.42)
  PC3.resetStick = function () {
    I.joy = null; I.lostJoy = null; I.cam = null; I.cam2 = null; I.camDrag = 0; I.camTilt = 0;
    I.reanchor = !!I.touch;
  };
  // stick in camera space: x = right, y = forward, length <= 1
  PC3.readMove = function () {
    if (PC3.DEV && PC3.botStick) return PC3.botStick;      // dev balance bot
    var x = 0, y = 0, K = I.keys;
    if (K.KeyA || K.ArrowLeft) x -= 1;
    if (K.KeyD || K.ArrowRight) x += 1;
    if (K.KeyW || K.ArrowUp) y += 1;
    if (K.KeyS || K.ArrowDown) y -= 1;
    if (I.joy) {
      var dx = I.joy.x - I.joy.x0, dy = I.joy.y - I.joy.y0, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 6) { var m = Math.min(1, d / 54); x = dx / d * m; y = -dy / d * m; }
    }
    var l = Math.sqrt(x * x + y * y);
    if (l > 1) { x /= l; y /= l; }
    return { x: x, y: y };
  };

  // ---- render quality (v0.99.9) -------------------------------------------
  // v1.0.5 A PHONE (Mark plays upright on his phone; phones restart a page that holds too much): the same sharp picture, but only what this
  // stage needs is kept in memory. ?phone=1 / ?phone=0 forces it
  PC3.phone = function () {
    if (PC3._ph !== undefined) return PC3._ph;
    var m = /[?&]phone=([01])/.exec(location.search), a = window.screen && screen.width || window.innerWidth, b = window.screen && screen.height || window.innerHeight, c = false;
    try { c = window.matchMedia('(pointer: coarse)').matches; } catch (e) {}
    return (PC3._ph = m ? m[1] === '1' : c && Math.min(a, b) <= 540);
  };
  PC3.QUALITY_H = { hd: 1080, medium: 720, retro: 540 };
  PC3.QUALITY_NAME = { hd: 'HD 1080', medium: 'MEDIUM 720', retro: 'RETRO 540' };
  PC3.quality = function () {
    if (PC3._q) return PC3._q;
    var m = /[?&]q=(hd|medium|retro)/.exec(location.search), q = m ? m[1] : null;
    if (!q) { try { q = localStorage.getItem('pc3d.quality'); } catch (e) {} }
    if (!q) { try { if (localStorage.getItem('pc3d.lite')) q = 'medium'; } catch (e2) {} }      // v1.0.4 the game died on this device once: lighter pictures (GRAPHICS in SETTINGS wins)
    return (PC3._q = PC3.QUALITY_H[q] ? q : 'hd');
  };
  PC3.setQuality = function (q) {
    PC3._q = PC3.QUALITY_H[q] ? q : 'hd'; PC3.resScale = 1;
    try { localStorage.setItem('pc3d.quality', PC3._q); localStorage.removeItem('pc3d.lite'); } catch (e) {}
    if (PC3.refit) PC3.refit();
  };
  // v0.99.21 AUTO RESOLUTION: a device that cannot hold the frame rate at
  // the chosen size renders a step smaller (100 > 85 > 70 > 55%), and only
  // climbs back after a long, steady 58+ fps. RETRO never changes; ?autores=0 off.
  PC3.resScale = 1;
  var RES_STEPS = [1, 0.85, 0.7, 0.55], low = 0, high = 0;
  PC3.autoRes = function (fps, playing) {
    if (!playing || PC3.quality() === 'retro' || /[?&]autores=0\b/.test(location.search)) { low = high = 0; return; }
    var i = RES_STEPS.indexOf(PC3.resScale);
    if (fps < 40) { low++; high = 0; } else if (fps > 58) { high++; low = 0; } else { low = high = 0; }
    if (low >= 3 && i < RES_STEPS.length - 1) { PC3.resScale = RES_STEPS[i + 1]; low = 0; if (PC3.refit) PC3.refit(); }
    else if (low >= 3 && PC3.Post && PC3.Post.dropInk && PC3.Post.dropInk()) low = 0;   // v0.99.69 still slow at the smallest size: the outline goes
    else if (low >= 3 && !PC3.lowPerf) { PC3.lowPerf = true; low = 0; }                 // v0.99.72 and then fewer (heavier) snacks
    else if (high >= 20 && i > 0) { PC3.resScale = RES_STEPS[i - 1]; high = 0; if (PC3.refit) PC3.refit(); }
  };
  PC3.cycleQuality = function () { var o = ['hd', 'medium', 'retro']; PC3.setQuality(o[(o.indexOf(PC3.quality()) + 1) % 3]); };

  // ---- boot ----------------------------------------------------------
  PC3.SKY = /[?&]night=1/.test(location.search) ? '#1d1830' : '#9fdcff';   // v0.91.0: a DAYTIME sky (Mark)
  PC3.boot = function (canvas) {
    var engine = new BABYLON.Engine(canvas, false,
      { preserveDrawingBuffer: false, stencil: false, antialias: true, powerPreference: 'high-performance',
        doNotHandleContextLost: false }, false);
    // v0.99.9 HD (Mark: "I want the game to play at 1080"): render at the
    // screen's real pixels, up to 1080 tall (QUALITY setting: HD 1080,
    // MEDIUM 720, RETRO 540 = the old low-fi look, scaled with crisp pixels).
    // The canvas' size on the page, read when it can change (a resize) and twice a second (hud3d frame). Asking
    // the page for it makes the browser lay the whole HUD out again, and the HUD asked dozens of times a frame
    // (every damage number, the chest arrow, the camera): a third of the game's own work in a busy fight (v1.0.8).
    PC3.viewRead = function () { PC3.viewW = canvas.clientWidth || window.innerWidth || 480; PC3.viewH = canvas.clientHeight || window.innerHeight || 540; };
    function fit() {
      PC3.viewRead();
      var h = canvas.clientHeight || window.innerHeight || 540, dpr = window.devicePixelRatio || 1;
      // UI SCALE: the HUD + menus were laid out for phones; grow them with big screens
      var W = window.innerWidth || 480, Hh = window.innerHeight || 540;
      PC3.uiZ = Math.max(1, Math.round(Math.min(W / 520, Hh / 600) * 20) / 20);
      document.documentElement.style.setProperty('--uiz', PC3.uiZ);
      PC3.RENDER_H = PC3.QUALITY_H[PC3.quality()] || 1080;
      var rh = Math.min(PC3.RENDER_H, Math.round(h * dpr)) * (PC3.quality() === 'retro' ? 1 : PC3.resScale);
      engine.setHardwareScalingLevel(h / Math.max(1, rh));
      canvas.style.imageRendering = PC3.quality() === 'retro' ? 'pixelated' : 'auto';   // smooth scaling unless RETRO
      engine.resize();
      // portrait phones: hold the WIDTH of the view, not the height, or
      // the street turns into a keyhole
      var cam = PC3.cam;
      if (cam && !(PC3.lab && PC3.lab.on)) PC3.playFov(cam);   // the lab sets its own while it shows
    }
    // v0.99.65 (Step 0): THE PLAY FOV in one place. Portrait phones hold the WIDTH of the view
    // (or the street turns into a keyhole), at 1.45 (decision C3); landscape 1.15 (v0.85.0: wide,
    // almost fisheye, Megabonk). The intro and the lab used to save and put back whatever FOV
    // was set, so a phone that left the lab (1.2) kept 1.2 for the whole run.
    PC3.playFov = function (cam) {
      cam = cam || PC3.cam;
      var portrait = PC3.viewW < PC3.viewH;
      var r = { mode: portrait ? BABYLON.Camera.FOVMODE_HORIZONTAL_FIXED : BABYLON.Camera.FOVMODE_VERTICAL_FIXED, fov: portrait ? 1.45 : 1.15 };
      if (cam) { cam.fovMode = r.mode; cam.fov = r.fov; }
      return r;
    };
    fit();
    PC3.refit = fit;
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

    var scene = new BABYLON.Scene(engine);
    var sky = BABYLON.Color3.FromHexString(PC3.SKY);
    scene.clearColor = new BABYLON.Color4(sky.r, sky.g, sky.b, 1);
    scene.fogMode = BABYLON.Scene.FOGMODE_LINEAR;
    scene.fogColor = sky;
    scene.fogStart = 24; scene.fogEnd = 56;
    scene.skipPointerMovePicking = true;
    scene.autoClearDepthAndStencil = true;
    scene.blockMaterialDirtyMechanism = false;

    var cam = new BABYLON.FreeCamera('cam', new BABYLON.Vector3(0, 6, -9), scene);
    cam.inputs.clear();
    cam.minZ = 0.3; cam.maxZ = 60; cam.fov = 0.95;
    PC3.engine = engine; PC3.scene = scene; PC3.cam = cam;
    fit();
    return scene;
  };

  // ---- the chase camera ---------------------------------------------
  // Megabonk-style: behind and above the hero, yaw turned by drag (or
  // Q/E), gently swinging behind the run direction on touch so a phone
  // never needs two thumbs. v0.82.2: ONE steady angle - buildings in the
  // way fade out instead (city3d.js PC3.City.fade), so the camera no
  // longer has to climb over them or push in.
  // v0.99.15 (Mark: "zoom in a little bit, 10%"): every camera distance x0.9
  // v0.99.19 (Mark: "the close camera is probably the best default"): CLOSE
  var C = PC3.camState = { yaw: 0, dist: 5.05, max: 5.05, pitch: 0.45, base: 0.45, h: 0.85 };
  // v0.88.1 ADJUSTABLE CAMERA (Mark): the player's own zoom + tilt. Drag
  // up/down or R/F tilts, wheel / pinch / Z and X zoom, the CAM button
  // cycles presets. Saved between runs (storage may throw in the iframe).
  var DIST_MIN = 4.5, DIST_MAX = 14, TILT_MIN = 0.3, TILT_MAX = 1.15;
  PC3.CAM_PRESETS = [
    { name: 'NORMAL', dist: 7.75, pitch: 0.66 },
    { name: 'CLOSE', dist: 5.05, pitch: 0.45 },
    { name: 'FAR', dist: 10.8, pitch: 0.78 },
    { name: 'HIGH', dist: 9.9, pitch: 1.1 },
  ];
  C.user = { dist: 5.05, pitch: 0.45, auto: true, preset: 1, v: 3 };
  try {
    var sv = JSON.parse(localStorage.getItem('pc3d.cam') || 'null');
    if (sv && typeof sv.dist === 'number') {
      // a camera saved before v0.99.15 gets the same 10% zoom-in, once
      C.user.dist = sv.v >= 2 ? sv.dist : Math.max(DIST_MIN, sv.dist * 0.9);
      C.user.pitch = typeof sv.pitch === 'number' && isFinite(sv.pitch) ? sv.pitch : 0.45; C.user.auto = sv.auto !== false; C.user.preset = Math.max(0, Math.min(PC3.CAM_PRESETS.length - 1, sv.preset | 0));
      // v0.99.19: CLOSE is the new default - a camera still on NORMAL moves to it, once
      if (!(sv.v >= 3) && (sv.preset | 0) === 0) { C.user.preset = 1; C.user.dist = 5.05; C.user.pitch = 0.45; }
      C.user.v = 3;
    }
  } catch (e) {}
  var _saveT = 0;
  PC3.camSave = function () {
    try { localStorage.setItem('pc3d.cam', JSON.stringify(C.user)); } catch (e) {}
  };
  function clampUser() {
    C.user.dist = Math.max(DIST_MIN, Math.min(DIST_MAX, C.user.dist));
    C.user.pitch = Math.max(TILT_MIN, Math.min(TILT_MAX, C.user.pitch));
    _saveT = 0.6;
  }
  PC3.camZoom = function (f) { C.user.dist *= f; clampUser(); };
  PC3.camTiltBy = function (r) { C.user.pitch += r; clampUser(); };
  PC3.camPreset = function (i) {
    if (i === undefined) i = (C.user.preset + 1) % PC3.CAM_PRESETS.length;
    var p = PC3.CAM_PRESETS[i];
    C.user.preset = i; C.user.dist = p.dist; C.user.pitch = p.pitch; clampUser();
    return p.name;
  };
  PC3.camAuto = function (on) { if (on !== undefined) { C.user.auto = !!on; PC3.camSave(); } return C.user.auto; };
  C.max = C.dist = C.user.dist; C.base = C.pitch = C.user.pitch;
  C.cine = false;    // the death cinematic takes over max/base
  PC3.camFwd = { x: 0, z: 1 };
  PC3.camRight = { x: 1, z: 0 };
  var _tgt = null;
  PC3.updateCamera = function (dt, X, Y, Z, move) {
    var cam = PC3.cam;
    if (I.camDrag) { C.yaw += I.camDrag * 0.0065; I.camDrag = 0; }
    if (I.keys.KeyQ) { C.yaw -= 2.2 * dt; I.lastCam = PC3.now; }
    if (I.keys.KeyE) { C.yaw += 2.2 * dt; I.lastCam = PC3.now; }
    if (I.camTilt) { PC3.camTiltBy(I.camTilt * 0.004); I.camTilt = 0; }
    if (I.keys.KeyT) PC3.camTiltBy(1.0 * dt);       // v0.99.81: R is the BIG MOVE now, the tilt keys are T / G
    if (I.keys.KeyG) PC3.camTiltBy(-1.0 * dt);
    if (I.keys.KeyZ) PC3.camZoom(1 - 1.2 * dt);
    if (I.keys.KeyX) PC3.camZoom(1 + 1.2 * dt);
    if (_saveT > 0 && (_saveT -= dt) <= 0) PC3.camSave();
    if (!C.cine) { var kg = C.king || 0, KV = PC.SNACK.FEEL3D && PC.SNACK.FEEL3D.KING; C.max = (C.user.dist + (kg ? Math.max(0, KV.DIST - C.user.dist) * kg : 0)) * (C.pull || 1); C.base = C.user.pitch - (kg ? Math.min(KV.TILT, Math.max(0, C.user.pitch - 0.2)) * kg : 0); }      // pull: a giant hero needs a step back (ult3d)
    // a farther camera sees farther: push the fog back with it
    var sc = PC3.scene;
    if (sc) { var far = Math.max(0, C.dist - 8.6) * 1.6; sc.fogStart = 24 + far; sc.fogEnd = 56 + far; cam.maxZ = 64 + far; }
    // auto-follow: swing behind the run, never fighting a manual turn
    if (C.user.auto && move && (move.x || move.y) && PC3.now - I.lastCam > 1.4) {
      var follow = I.touch ? 1.6 : 0.7;
      C.yaw += move.x * follow * dt * Math.min(1, Math.abs(move.y) + 0.35);
    }
    var fx = Math.sin(C.yaw), fz = Math.cos(C.yaw);
    PC3.camFwd.x = fx; PC3.camFwd.z = fz;
    PC3.camRight.x = fz; PC3.camRight.z = -fx;
    C.pitch += (C.base - C.pitch) * Math.min(1, dt * 8);
    C.dist += (C.max - C.dist) * Math.min(1, dt * 8);
    var D = C.dist, cp = Math.cos(C.pitch), sp = Math.sin(C.pitch);
    cam.position.set(X - fx * cp * D, Y + C.h + sp * D, Z - fz * cp * D);
    // never inside a hill behind you (v0.95.0 terrain)
    if (PC3.groundU) { var gC = PC3.groundU(cam.position.x, cam.position.z) + 1.2; if (cam.position.y < gC) cam.position.y = gC; }
    _tgt = _tgt || new BABYLON.Vector3();
    _tgt.set(X + fx * 2.0, Y + C.h + 0.2 + (C.king ? PC.SNACK.FEEL3D.KING.UP * C.king * (C.cine ? 0 : 1) : 0), Z + fz * 2.0);
    cam.setTarget(_tgt);
  };

  // which of the 8 art rows faces the camera, for a world-px heading
  // rows: S, SE, E, NE, N, NW, W, SW (S = walking toward the camera)
  PC3.dirRow = function (ang) {
    var dx = Math.cos(ang), dz = -Math.sin(ang);
    var a = dx * PC3.camFwd.x + dz * PC3.camFwd.z;           // away from camera
    var b = dx * PC3.camRight.x + dz * PC3.camRight.z;       // to screen right
    var th = Math.atan2(a, b);
    return ((Math.round((th + Math.PI / 2) / (Math.PI / 4)) % 8) + 8) % 8;
  };
})();
