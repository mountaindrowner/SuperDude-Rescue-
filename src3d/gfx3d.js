// gfx3d.js - billboards, blob shadows, shots and ground decals for the 3D
// street. Characters are the 2D game's pixel art as 8-direction walk
// atlases (assets/art3d, PixelLab, made from the shipped sprites): each
// one is a camera-facing sprite whose row is picked from the angle
// between where it walks and where the camera looks, so walking around
// a snack shows its side and its back. Nearest sampling everywhere.
window.PC3 = window.PC3 || {};
(function () {
  var U = 32;
  var NEAREST = BABYLON.Texture.NEAREST_SAMPLINGMODE;
  var CAP = { danny: 2, fry: 320, popcorn: 320, hotdog: 220, toast: 220, pretzel: 160, frank: 3 };
  function v(url) { return url + '?v=' + (window.PC_BUILD || 'dev'); }

  // ---- the shot / spark atlas, drawn in code (16 px cells) ----------
  var FX = { bolt: 0, pellet: 1, whisk: 2, shell: 3, spark: 4, salt: 5, star: 6, ring: 7 };
  PC3.FX = FX;
  function fxCanvas() {
    var cv = document.createElement('canvas');
    cv.width = 128; cv.height = 16;
    var g = cv.getContext('2d');
    function px(c, x, y, w, h, col) { g.fillStyle = col; g.fillRect(c * 16 + x, y, w, h); }
    // 0 resizer bolt: cyan orb with a white core
    px(0, 4, 4, 8, 8, '#1a8fb8'); px(0, 3, 5, 10, 6, '#1a8fb8'); px(0, 5, 3, 6, 10, '#1a8fb8');
    px(0, 5, 5, 6, 6, '#35d0ff'); px(0, 6, 6, 3, 3, '#e8fbff');
    // 1 blaster pellet: a warm round snack crumb
    px(1, 5, 5, 6, 6, '#c9a032'); px(1, 4, 6, 8, 4, '#c9a032'); px(1, 6, 6, 3, 2, '#f2e6a0');
    // 2 whisk: steel loops on a handle
    px(2, 7, 9, 2, 6, '#8f2626'); px(2, 4, 1, 8, 9, '#cfd4e8'); px(2, 5, 2, 6, 7, 'rgba(0,0,0,0)');
    g.clearRect(2 * 16 + 5, 2, 6, 7); px(2, 7, 1, 2, 9, '#cfd4e8'); px(2, 5, 9, 6, 1, '#8b879f');
    // 3 ketchup shell: red blob with a highlight
    px(3, 4, 4, 8, 9, '#b02a2a'); px(3, 3, 6, 10, 5, '#b02a2a'); px(3, 5, 5, 3, 2, '#ff8f8f');
    // 4 spark: white plus
    px(4, 7, 2, 2, 12, '#f7f4ef'); px(4, 2, 7, 12, 2, '#f7f4ef'); px(4, 6, 6, 4, 4, '#fff6c0');
    // 5 salt grain
    px(5, 6, 6, 4, 4, '#f7f4ef'); px(5, 7, 5, 2, 6, '#f7f4ef');
    // 6 gold star (level up / chest flare)
    px(6, 7, 1, 2, 14, '#f2c33c'); px(6, 1, 7, 14, 2, '#f2c33c'); px(6, 5, 5, 6, 6, '#f2c33c'); px(6, 6, 6, 4, 4, '#fff1a8');
    // 7 soft glow dot
    px(7, 5, 5, 6, 6, 'rgba(242,195,60,0.6)'); px(7, 6, 6, 4, 4, 'rgba(255,241,168,0.9)');
    return cv;
  }

  function discTex(scene, name, draw) {
    var t = new BABYLON.DynamicTexture(name, { width: 64, height: 64 }, scene, false, NEAREST);
    var g = t.getContext();
    g.clearRect(0, 0, 64, 64);
    draw(g);
    t.update(true);
    t.hasAlpha = true;
    return t;
  }

  PC3.Gfx = function (scene) {
    this.scene = scene;
    this.mgr = {};
    var A = PC.ART3D || {};
    for (var k in A) {
      var m = new BABYLON.SpriteManager('sm_' + k, v(A[k].file), CAP[k] || 200,
        { width: A[k].cw, height: A[k].ch }, scene, 0.01, NEAREST);
      m.isPickable = false;
      this.mgr[k] = m;
    }
    this.pick = new BABYLON.SpriteManager('sm_pick', v('assets/art3d/pickups.png'), 700, { width: 32, height: 32 }, scene, 0.01, NEAREST);
    this.fx = new BABYLON.SpriteManager('sm_fx', fxCanvas().toDataURL(), 900, { width: 16, height: 16 }, scene, 0.01, NEAREST);
    this.pick.isPickable = this.fx.isPickable = false;

    // blob shadows: ONE thin-instanced disc for every actor
    var disc = BABYLON.MeshBuilder.CreateDisc('shadow', { radius: 0.5, tessellation: 14 }, scene);
    disc.rotation.x = Math.PI / 2;
    disc.bakeCurrentTransformIntoVertices();
    var sm = PC3.unlitMat('shadowMat', scene);
    sm.emissiveColor = new BABYLON.Color3(0.04, 0.03, 0.08);
    sm.alpha = 0.42;
    sm.disableDepthWrite = true;
    disc.material = sm;
    disc.isPickable = false;
    disc.alwaysSelectAsActiveMesh = true;
    this.shadowCap = 900;
    this.shadowBuf = new Float32Array(16 * this.shadowCap);
    for (var i = 0; i < this.shadowCap; i++) { var o = i * 16; this.shadowBuf[o] = 1; this.shadowBuf[o + 5] = 1; this.shadowBuf[o + 10] = 1; this.shadowBuf[o + 15] = 1; }
    disc.thinInstanceSetBuffer('matrix', this.shadowBuf, 16, false);
    disc.thinInstanceCount = 0;
    this.shadow = disc;
    this.nShadow = 0;

    // ground decals: salt rings, ketchup puddles, boss warnings
    this.ringTex = discTex(scene, 'ringTex', function (g) {
      g.strokeStyle = 'rgba(247,244,239,0.95)'; g.lineWidth = 5;
      g.beginPath(); g.arc(32, 32, 28, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(207,212,232,0.45)'; g.lineWidth = 3;
      g.beginPath(); g.arc(32, 32, 22, 0, Math.PI * 2); g.stroke();
    });
    this.puddleTex = discTex(scene, 'puddleTex', function (g) {
      g.fillStyle = 'rgba(176,42,42,0.85)';
      for (var b = 0; b < 9; b++) {
        var a = b / 9 * Math.PI * 2, r = 9 + (b % 3) * 4;
        g.beginPath(); g.arc(32 + Math.cos(a) * 14, 32 + Math.sin(a) * 14, r, 0, Math.PI * 2); g.fill();
      }
      g.beginPath(); g.arc(32, 32, 20, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,143,143,0.6)'; g.fillRect(24, 22, 6, 3);
    });
    this.warnTex = discTex(scene, 'warnTex', function (g) {
      g.fillStyle = 'rgba(255,80,80,0.28)'; g.beginPath(); g.arc(32, 32, 30, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(255,107,107,0.95)'; g.lineWidth = 4;
      g.beginPath(); g.arc(32, 32, 29, 0, Math.PI * 2); g.stroke();
    });
    this.decals = [];
  };

  // ---- billboards ---------------------------------------------------
  // key = art3d atlas, hU = drawn height in units
  PC3.Gfx.prototype.bill = function (key, hU) {
    var A = PC.ART3D[key] || PC.ART3D.fry, m = this.mgr[key] || this.mgr.fry;
    var sp = new BABYLON.Sprite(key, m);
    sp.isPickable = false;
    var b = { sp: sp, cols: A.cols, h: hU, w: hU * A.cw / A.ch, t: Math.random() * 6, row: 0, hop: !!A.hop };
    sp.width = b.w; sp.height = b.h;
    return b;
  };
  // place a billboard: world px (x, y), altitude in units, heading (rad),
  // moving speed 0..1 for the walk cadence
  PC3.Gfx.prototype.place = function (b, x, y, alt, ang, moving, dt, fps) {
    var sp = b.sp;
    if (ang !== null) b.row = PC3.dirRow(ang);
    var col = 0;
    if (b.hop) {
      // turntable art (hotdog, pretzel): no legs to walk on, so they BOUNCE
      if (moving > 0.05) b.t += dt * (fps || 9) * 0.55;
      alt += Math.abs(Math.sin(b.t)) * b.h * 0.24;
    } else if (moving > 0.05) { b.t += dt * (fps || 9) * Math.min(1.3, 0.5 + moving); col = Math.floor(b.t) % b.cols; }
    sp.position.x = x / U; sp.position.z = -y / U; sp.position.y = alt + b.h * 0.5;
    sp.cellIndex = b.row * b.cols + col;
  };
  PC3.Gfx.prototype.size = function (b, hU) {
    b.w = b.w * hU / b.h; b.h = hU;
    b.sp.width = b.w; b.sp.height = b.h;
  };

  // ---- shadows (reset each frame, then push) -------------------------
  PC3.Gfx.prototype.beginShadows = function () { this.nShadow = 0; };
  PC3.Gfx.prototype.addShadow = function (x, y, rU) {
    if (this.nShadow >= this.shadowCap) return;
    var o = this.nShadow * 16, B = this.shadowBuf, d = rU * 2;
    B[o] = d; B[o + 5] = 1; B[o + 10] = d;
    B[o + 12] = x / U; B[o + 13] = 0.03; B[o + 14] = -y / U;
    this.nShadow++;
  };
  PC3.Gfx.prototype.endShadows = function () {
    this.shadow.thinInstanceCount = this.nShadow;
    this.shadow.thinInstanceBufferUpdated('matrix');
  };

  // ---- decals (flat, on the ground) ---------------------------------
  PC3.Gfx.prototype.decal = function (kind) {
    for (var i = 0; i < this.decals.length; i++) {
      var d0 = this.decals[i];
      if (!d0.busy && d0.kind === kind) { d0.busy = true; d0.mesh.setEnabled(true); return d0; }
    }
    var mesh = BABYLON.MeshBuilder.CreateGround('decal', { width: 1, height: 1 }, this.scene);
    var mat = PC3.unlitMat('decalMat', this.scene);
    mat.diffuseTexture = kind === 'ring' ? this.ringTex : kind === 'puddle' ? this.puddleTex : this.warnTex;
    mat.useAlphaFromDiffuseTexture = true;
    mat.disableDepthWrite = true;
    mesh.material = mat;
    mesh.isPickable = false;
    var d = { mesh: mesh, mat: mat, kind: kind, busy: true };
    this.decals.push(d);
    return d;
  };
  PC3.Gfx.prototype.placeDecal = function (d, x, y, rPx, alpha, yOff) {
    d.mesh.position.set(x / U, 0.04 + (yOff || 0), -y / U);
    var s = rPx * 2 / U;
    d.mesh.scaling.set(s, 1, s);
    d.mat.alpha = alpha;
  };
  PC3.Gfx.prototype.freeDecal = function (d) { d.busy = false; d.mesh.setEnabled(false); };

  // ---- fx sprites (shots, sparks) ------------------------------------
  PC3.Gfx.prototype.fxSprite = function (cell, sizeU) {
    var sp = new BABYLON.Sprite('fx', this.fx);
    sp.cellIndex = cell; sp.width = sp.height = sizeU; sp.isPickable = false;
    return sp;
  };
  PC3.Gfx.prototype.pickSprite = function (cell, sizeU) {
    var sp = new BABYLON.Sprite('pk', this.pick);
    sp.cellIndex = cell; sp.width = sp.height = sizeU; sp.isPickable = false;
    return sp;
  };
})();
