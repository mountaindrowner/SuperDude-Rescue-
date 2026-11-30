// gfx3d.js - PIXEL ART in a 3D street (v0.84.0, Mark: "stick to pixel art
// and remake them so it's consistent all around"). Everything that moves
// or stands on the street is a camera-facing pixel sprite: Danny, the
// snacks and Big Frank turn through 8 directions (row = heading vs the
// camera); pickups, shots and street props are the game's own pixel art.
// The city stays painted pixel textures on block shapes. Sprites are drawn
// IMMEDIATE-MODE from pools (begin / add / end every frame), so the run's
// draw() stays the single place that decides what is on screen.
window.PC3 = window.PC3 || {};
(function () {
  var U = 32;
  var NEAREST = BABYLON.Texture.NEAREST_SAMPLINGMODE;
  function v(url) { return url + '?v=' + (window.PC_BUILD || 'dev'); }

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
    px(2, 7, 9, 2, 6, '#8f2626'); px(2, 4, 1, 8, 9, '#cfd4e8');
    g.clearRect(2 * 16 + 5, 2, 6, 7); px(2, 7, 1, 2, 9, '#cfd4e8'); px(2, 5, 9, 6, 1, '#8b879f');
    // 3 ketchup shell: red blob with a highlight
    px(3, 4, 4, 8, 9, '#b02a2a'); px(3, 3, 6, 10, 5, '#b02a2a'); px(3, 5, 5, 3, 2, '#ff8f8f');
    // 4 spark: white plus
    px(4, 7, 2, 2, 12, '#f7f4ef'); px(4, 2, 7, 12, 2, '#f7f4ef'); px(4, 6, 6, 4, 4, '#fff6c0');
    // 5 salt grain
    px(5, 6, 6, 4, 4, '#f7f4ef'); px(5, 7, 5, 2, 6, '#f7f4ef');
    // 6 gold star
    px(6, 7, 1, 2, 14, '#f2c33c'); px(6, 1, 7, 14, 2, '#f2c33c'); px(6, 5, 5, 6, 6, '#f2c33c'); px(6, 6, 6, 4, 4, '#fff1a8');
    // 7 soft glow dot
    px(7, 5, 5, 6, 6, 'rgba(242,195,60,0.6)'); px(7, 6, 6, 4, 4, 'rgba(255,241,168,0.9)');
    return cv;
  }

  // ---- immediate-mode sprite pools ---------------------------------------
  PC3.SpritePool = function (mgr) { this.mgr = mgr; this.list = []; this.n = 0; this.static = false; PC3.SpritePool.all.push(this); };
  PC3.SpritePool.all = [];
  PC3.SpritePool.prototype.begin = function () { this.n = 0; };
  // centre X, Y, Z in units; w x h units; cell; col = [r,g,b,a] or null
  PC3.SpritePool.prototype.add = function (X, Y, Z, w, h, cell, col, angle) {
    var sp = this.list[this.n];
    if (!sp) { sp = new BABYLON.Sprite('s', this.mgr); sp.isPickable = false; this.list.push(sp); }
    this.n++;
    sp.isVisible = true;
    sp.position.set(X, Y, Z); sp.width = w; sp.height = h; sp.cellIndex = cell; sp.angle = angle || 0;
    if (col) sp.color.set(col[0], col[1], col[2], col.length > 3 ? col[3] : 1); else sp.color.set(1, 1, 1, 1);
  };
  PC3.SpritePool.prototype.end = function () { for (var i = this.n; i < this.list.length; i++) this.list[i].isVisible = false; };
  PC3.SpritePool.beginFrame = function () { PC3.SpritePool.all.forEach(function (p) { if (!p.static) p.begin(); }); };
  PC3.SpritePool.endFrame = function () { PC3.SpritePool.all.forEach(function (p) { if (!p.static) p.end(); }); };

  // which of the 8 art rows faces the camera, for a world-px heading (atan2(dy, dx))
  PC3.yawOf = function (ang) { return Math.atan2(Math.cos(ang), -Math.sin(ang)); };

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
    // every 8-direction atlas (danny + the snacks + Frank), plus pickups,
    // shots and street props, each one sprite manager
    var ART = PC.ART3D, CAP = { danny: 2, fry: 320, popcorn: 320, hotdog: 220, toast: 220, pretzel: 160, frank: 3 };
    this.mgr = {}; this.pool = {}; this.art = ART;
    for (var k in ART) {
      if (k === 'danny') continue;
      var m = new BABYLON.SpriteManager('sm_' + k, v(ART[k].file), CAP[k] || 200, { width: ART[k].cw, height: ART[k].ch }, scene, 0.01, NEAREST);
      m.isPickable = false; this.mgr[k] = m; this.pool[k] = new PC3.SpritePool(m);
    }
    var pk = new BABYLON.SpriteManager('sm_pick', v('assets/art3d/pickups.png'), 700, { width: 32, height: 32 }, scene, 0.01, NEAREST);
    var fx = new BABYLON.SpriteManager('sm_fx', fxCanvas().toDataURL(), 900, { width: 16, height: 16 }, scene, 0.01, NEAREST);
    var pr = new BABYLON.SpriteManager('sm_props', v('assets/art3d/props.png'), 600, { width: 48, height: 64 }, scene, 0.01, NEAREST);
    pk.isPickable = fx.isPickable = pr.isPickable = false;
    this.pick = new PC3.SpritePool(pk); this.fx = new PC3.SpritePool(fx);
    this.props = new PC3.SpritePool(pr); this.props.static = true;
    var A = PC.ART3D.danny;
    this.heroMgr = new BABYLON.SpriteManager('sm_danny', v(A.file), 2, { width: A.cw, height: A.ch }, scene, 0.01, NEAREST);
    this.heroMgr.isPickable = false;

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
    this.shadowCap = 1200;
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

  // ---- Danny's billboard ------------------------------------------------
  PC3.Gfx.prototype.heroBill = function (hU) {
    var A = PC.ART3D.danny;
    var sp = new BABYLON.Sprite('danny', this.heroMgr);
    sp.isPickable = false;
    var b = { sp: sp, cols: A.cols, h: hU, w: hU * A.cw / A.ch, t: 0, row: 0 };
    sp.width = b.w; sp.height = b.h;
    return b;
  };
  PC3.Gfx.prototype.place = function (b, x, y, alt, ang, moving, dt, fps) {
    var sp = b.sp;
    if (ang !== null) b.row = PC3.dirRow(ang);
    var col = 0;
    if (moving > 0.05) { b.t += dt * (fps || 9) * Math.min(1.3, 0.5 + moving); col = Math.floor(b.t) % b.cols; }
    sp.position.x = x / U; sp.position.z = -y / U; sp.position.y = alt + b.h * 0.5;
    sp.cellIndex = b.row * b.cols + col;
  };

  // an 8-direction pixel billboard: world px (x, y), feet altitude, heading,
  // walk phase, height in units, tint, squash 0..1 (the pop when it goes down)
  PC3.Gfx.prototype.dir8 = function (key, x, y, alt, ang, ph, hU, col, squash) {
    var A = this.art[key], P = this.pool[key];
    if (!A || !P) return;
    var row = PC3.dirRow(ang), c = A.hop ? 0 : ((Math.floor(ph) % A.cols) + A.cols) % A.cols;
    var lift = A.hop ? Math.abs(Math.sin(ph * 0.55)) * hU * 0.24 : 0, sq = squash || 0;
    var h = hU * (1 - sq * 0.75), w = hU * A.cw / A.ch * (1 + sq * 0.5);
    P.add(x / U, alt + lift + h / 2, -y / U, w, h, row * A.cols + c, col);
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
})();
