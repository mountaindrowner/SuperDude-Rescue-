// engine3d.js - MAIN STREET 3D (v0.82.0): the 2.5D build. Babylon boot,
// input, and the chase camera. The game logic keeps the 2D game's WORLD
// PIXELS (speeds, radii and ranges read straight from the same tables);
// only rendering converts: 32 px = 1 unit, X = x / 32, Z = -y / 32, so
// map north (smaller y) is +Z and the painted chunk textures line up.
// ES5, plain script tags, window.PC3 for the 3D-only code.
window.PC = window.PC || {};
window.PC3 = window.PC3 || {};
(function () {
  var U = 32;
  PC3.U = U;
  PC3.now = 0;
  // dev mode stays behind ?dev=1 like the 2D game (PC.DEV_MODE lives there)
  PC3.DEV = /[?&]dev=1/.test(location.search);

  // ---- input -------------------------------------------------------
  var I = PC3.input = { keys: {}, jump: false, camDrag: 0, lastCam: -99, joy: null, cam: null, touch: false };
  window.addEventListener('keydown', function (e) {
    I.keys[e.code] = true;
    if (e.code === 'Space') { I.jump = true; e.preventDefault(); }
    if (/^Arrow/.test(e.code)) e.preventDefault();
    if (PC3.onKey) PC3.onKey(e.code);
  });
  window.addEventListener('keyup', function (e) { I.keys[e.code] = false; });
  window.addEventListener('blur', function () { I.keys = {}; I.joy = null; I.cam = null; });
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
      }
      try { el.setPointerCapture(e.pointerId); } catch (er) {}
      if (PC3.onGesture) PC3.onGesture();
      e.preventDefault();
    });
    el.addEventListener('pointermove', function (e) {
      if (I.joy && e.pointerId === I.joy.id) { I.joy.x = e.clientX; I.joy.y = e.clientY; }
      else if (I.cam && e.pointerId === I.cam.id) {
        I.camDrag += e.clientX - I.cam.x; I.cam.x = e.clientX; I.lastCam = PC3.now;
      }
    });
    function up(e) {
      if (I.joy && e.pointerId === I.joy.id) I.joy = null;
      if (I.cam && e.pointerId === I.cam.id) I.cam = null;
    }
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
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

  // ---- boot ----------------------------------------------------------
  PC3.SKY = '#1d1830';
  PC3.boot = function (canvas) {
    var engine = new BABYLON.Engine(canvas, false,
      { preserveDrawingBuffer: false, stencil: false, antialias: false, powerPreference: 'high-performance',
        doNotHandleContextLost: false }, false);
    // LOW-FI ON PURPOSE (Mark: "I like that Megabonk is relatively low
    // quality art"): render about 540 px tall and let CSS scale it up
    // with crisp pixels. Cheap on phones, and it reads as one style.
    function fit() {
      var h = canvas.clientHeight || window.innerHeight || 540;
      engine.setHardwareScalingLevel(Math.max(1, h / PC3.RENDER_H));
      engine.resize();
      // portrait phones: hold the WIDTH of the view, not the height, or
      // the street turns into a keyhole
      var cam = PC3.cam;
      if (cam) {
        var portrait = (canvas.clientWidth || 1) < (canvas.clientHeight || 1);
        cam.fovMode = portrait ? BABYLON.Camera.FOVMODE_HORIZONTAL_FIXED : BABYLON.Camera.FOVMODE_VERTICAL_FIXED;
        cam.fov = portrait ? 1.2 : 0.95;
      }
    }
    PC3.RENDER_H = 540;
    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

    var scene = new BABYLON.Scene(engine);
    var sky = BABYLON.Color3.FromHexString(PC3.SKY);
    scene.clearColor = new BABYLON.Color4(sky.r, sky.g, sky.b, 1);
    scene.fogMode = BABYLON.Scene.FOGMODE_LINEAR;
    scene.fogColor = sky;
    scene.fogStart = 16; scene.fogEnd = 36;
    scene.skipPointerMovePicking = true;
    scene.autoClearDepthAndStencil = true;
    scene.blockMaterialDirtyMechanism = false;

    var cam = new BABYLON.FreeCamera('cam', new BABYLON.Vector3(0, 6, -9), scene);
    cam.inputs.clear();
    cam.minZ = 0.3; cam.maxZ = 60; cam.fov = 0.95;
    PC3.engine = engine; PC3.scene = scene; PC3.cam = cam;
    PC3.fit = fit;
    fit();
    return scene;
  };

  // ---- the chase camera ---------------------------------------------
  // Megabonk-style: behind and above the hero, yaw turned by drag (or
  // Q/E), gently swinging behind the run direction on touch so a phone
  // never needs two thumbs. When a building blocks the view the camera
  // RISES over it first (a steeper look-down), and only pulls in if even
  // the steepest angle is blocked - so it never ends up inside a wall.
  var C = PC3.camState = { yaw: 0, dist: 9.6, max: 9.6, pitch: 0.5, base: 0.5, h: 1.0 };
  var PITCHES = [0, 0.78, 1.02, 1.25];
  PC3.camFwd = { x: 0, z: 1 };
  PC3.camRight = { x: 1, z: 0 };
  function blockedAt(X, Y, Z, fx, fz, pitch, D, heightAt) {
    var cp = Math.cos(pitch), sp = Math.sin(pitch);
    for (var d = 1.0; d <= D + 0.6; d += 0.5) {
      var qx = X - fx * cp * d, qz = Z - fz * cp * d, qy = Y + C.h + sp * d;
      if (heightAt(qx * U, -qz * U) > qy - 0.6) return d;
    }
    return 0;
  }
  var _tgt = null;
  PC3.updateCamera = function (dt, X, Y, Z, move, heightAt) {
    var cam = PC3.cam;
    if (I.camDrag) { C.yaw += I.camDrag * 0.0065; I.camDrag = 0; }
    if (I.keys.KeyQ) { C.yaw -= 2.2 * dt; I.lastCam = PC3.now; }
    if (I.keys.KeyE) { C.yaw += 2.2 * dt; I.lastCam = PC3.now; }
    // auto-follow: swing behind the run, never fighting a manual turn
    if (move && (move.x || move.y) && PC3.now - I.lastCam > 1.4) {
      var follow = I.touch ? 1.6 : 0.7;
      C.yaw += move.x * follow * dt * Math.min(1, Math.abs(move.y) + 0.35);
    }
    var fx = Math.sin(C.yaw), fz = Math.cos(C.yaw);
    PC3.camFwd.x = fx; PC3.camFwd.z = fz;
    PC3.camRight.x = fz; PC3.camRight.z = -fx;
    var wantP = C.base, want = C.max;
    if (heightAt) {
      var found = false;
      for (var i = 0; i < PITCHES.length; i++) {
        var pt = PITCHES[i] || C.base;
        if (!blockedAt(X, Y, Z, fx, fz, pt, C.max, heightAt)) { wantP = pt; found = true; break; }
      }
      if (!found) {
        wantP = PITCHES[PITCHES.length - 1];
        var bd = blockedAt(X, Y, Z, fx, fz, wantP, C.max, heightAt);
        want = Math.max(2.4, bd - 0.9);
      }
    }
    C.pitch += (wantP - C.pitch) * Math.min(1, dt * (wantP > C.pitch ? 7 : 2));
    // a pitch still catching up must not clip either: pull in meanwhile
    if (heightAt) {
      var bnow = blockedAt(X, Y, Z, fx, fz, C.pitch, C.max, heightAt);
      if (bnow) want = Math.min(want, Math.max(2.4, bnow - 0.9));
    }
    C.dist += (want - C.dist) * Math.min(1, dt * (want < C.dist ? 16 : 2.5));
    var D = C.dist, cp = Math.cos(C.pitch), sp = Math.sin(C.pitch);
    cam.position.set(X - fx * cp * D, Y + C.h + sp * D, Z - fz * cp * D);
    _tgt = _tgt || new BABYLON.Vector3();
    var lead = 2.2 * Math.cos(C.pitch) / Math.cos(C.base);
    _tgt.set(X + fx * lead, Y + C.h + 0.2, Z + fz * lead);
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
