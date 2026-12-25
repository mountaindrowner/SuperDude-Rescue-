// gfx3d.js - what is NOT a low-poly model: Danny (the one 2D thing, an
// 8-direction pixel billboard: row = his heading vs the camera), the
// night lighting the models are lit by, blob shadows and ground decals.
window.PC3 = window.PC3 || {};
(function () {
  var U = 32;
  var NEAREST = BABYLON.Texture.NEAREST_SAMPLINGMODE;
  function v(url) { return url + '?v=' + (window.PC_BUILD || 'dev'); }

  function discTex(scene, name, draw) {
    // v0.99.9 HD: drawn at 4x (256 px) and filtered smoothly
    var t = new BABYLON.DynamicTexture(name, { width: 256, height: 256 }, scene, true, BABYLON.Texture.TRILINEAR_SAMPLINGMODE);
    var g = t.getContext();
    g.clearRect(0, 0, 256, 256);
    g.save(); g.scale(4, 4);
    draw(g);
    g.restore();
    t.update(true);
    t.hasAlpha = true;
    return t;
  }

  PC3.Gfx = function (scene) {
    this.scene = scene;
    // night street light: a cool sky fill + a warm low streetlamp key
    var hemi = new BABYLON.HemisphericLight('sky', new BABYLON.Vector3(0.2, 1, -0.3), scene);
    // v0.83.2: cooler, less magenta (review: whites were reading lilac)
    var day = PC3.DAY !== false && !/[?&]night=1/.test(location.search);
    // v0.91.0 DAYLIGHT: a bright sky fill + a warm high sun (night: the old rig)
    hemi.diffuse = BABYLON.Color3.FromHexString(day ? '#ffffff' : '#c3c9e6');
    hemi.groundColor = BABYLON.Color3.FromHexString(day ? '#9aa3b8' : '#38344f');
    hemi.intensity = day ? 1.0 : 0.8;
    var key = new BABYLON.DirectionalLight('key', new BABYLON.Vector3(-0.55, -1, 0.65), scene);
    key.diffuse = BABYLON.Color3.FromHexString(day ? '#fff1d6' : '#ffd9a0');
    key.intensity = day ? 0.85 : 0.75;
    // v0.99.66: kept for the ZONE time of day (run3d zoneLook)
    this.hemi = hemi; this.key = key;
    this.lit0 = { hd: hemi.diffuse.clone(), hg: hemi.groundColor.clone(), hi: hemi.intensity, kd: key.diffuse.clone(), ki: key.intensity };
    this.models = new PC3.Models(scene);
    this.glow = new PC3.Glow(scene);

    var A = PC.ART3D.danny;
    this.heroMgr = new BABYLON.SpriteManager('sm_danny', v(A.file), 2, { width: A.cw, height: A.ch }, scene, 0.01, NEAREST);
    this.heroMgr.isPickable = false;

    // blob shadows: ONE thin-instanced disc for every actor
    var disc = BABYLON.MeshBuilder.CreateDisc('shadow', { radius: 0.5, tessellation: 14 }, scene);
    disc.rotation.x = Math.PI / 2;
    disc.bakeCurrentTransformIntoVertices();
    var sm = PC3.unlitMat('shadowMat', scene);
    sm.emissiveColor = new BABYLON.Color3(0.04, 0.03, 0.08);
    sm.alpha = day ? 0.32 : 0.42;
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
    // MUSTARD splats (Big Frank's spray, CONDIMENT STORM's every other shell)
    this.mustardTex = discTex(scene, 'mustardTex', function (g) {
      g.fillStyle = 'rgba(242,195,60,0.9)';
      for (var b = 0; b < 9; b++) {
        var a = b / 9 * Math.PI * 2, r = 9 + (b % 3) * 4;
        g.beginPath(); g.arc(32 + Math.cos(a) * 14, 32 + Math.sin(a) * 14, r, 0, Math.PI * 2); g.fill();
      }
      g.beginPath(); g.arc(32, 32, 20, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(201,140,20,0.9)'; g.beginPath(); g.arc(36, 36, 9, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,241,168,0.8)'; g.fillRect(24, 22, 6, 3);
    });
    // v0.99.57 DANGER ZONES (the boss pass): white shapes, tinted per zone (red =
    // get out, gold = hop it). An outline that pulses + a fill that grows in.
    this.zringTex = discTex(scene, 'zringTex', function (g) {
      g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.arc(32, 32, 30, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(255,255,255,1)'; g.lineWidth = 3.5; g.beginPath(); g.arc(32, 32, 29.5, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1.2; g.beginPath(); g.arc(32, 32, 25, 0, Math.PI * 2); g.stroke();
    });
    this.zfillTex = discTex(scene, 'zfillTex', function (g) {
      var gr = g.createRadialGradient(32, 32, 0, 32, 32, 30);
      gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.85, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0.95)');
      g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 30, 0, Math.PI * 2); g.fill();
    });
    this.laneTex = discTex(scene, 'laneTex', function (g) {
      g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(1, 1, 62, 62);
      g.strokeStyle = 'rgba(255,255,255,1)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 61, 61);
      g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 3;
      for (var c = 0; c < 4; c++) { var x0 = 8 + c * 14; g.beginPath(); g.moveTo(x0, 14); g.lineTo(x0 + 9, 32); g.lineTo(x0, 50); g.stroke(); }   // chevrons: this way
    });
    this.lfillTex = discTex(scene, 'lfillTex', function (g) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,255,255,0.95)'; g.fillRect(58, 0, 6, 64); });
    this.coneTex = {};
    this.warnTex = discTex(scene, 'warnTex', function (g) {
      g.fillStyle = 'rgba(255,80,80,0.28)'; g.beginPath(); g.arc(32, 32, 30, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(255,107,107,0.95)'; g.lineWidth = 4;
      g.beginPath(); g.arc(32, 32, 29, 0, Math.PI * 2); g.stroke();
    });
    // v0.99.50 KEVIN's RESCUE STRIKE marker (playtest: "the missiles have the red circle ... very
    // similar to the ketchup"): a red, white and blue target with a crosshair
    this.targetTex = discTex(scene, 'targetTex', function (g) {
      g.fillStyle = 'rgba(40,90,210,0.38)'; g.beginPath(); g.arc(32, 32, 30, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(230,50,60,0.95)'; g.lineWidth = 4; g.beginPath(); g.arc(32, 32, 29, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 20, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(60,120,255,0.95)'; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 11, 0, Math.PI * 2); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.95)'; g.fillRect(31, 6, 2, 16); g.fillRect(31, 42, 2, 16); g.fillRect(6, 31, 16, 2); g.fillRect(42, 31, 16, 2);
      g.fillStyle = 'rgba(230,50,60,0.95)'; g.fillRect(30, 30, 4, 4);
    });
    this.decals = [];
  };

  // ---- Danny's billboard ------------------------------------------------
  PC3.Gfx.prototype.heroBill = function (hU, id) {
    // v0.93.0: any hero of the crew (their own 8-direction atlas + manager)
    var A = PC.ART3D[id || 'danny'] || PC.ART3D.danny, mgr = this.heroMgr;
    if (id && id !== 'danny' && PC.ART3D[id]) {
      mgr = this.heroMgrs = this.heroMgrs || {};
      mgr = mgr[id] || (mgr[id] = new BABYLON.SpriteManager('sm_' + id, v(A.file), 2, { width: A.cw, height: A.ch }, this.scene, 0.01, NEAREST));
      mgr.isPickable = false;
    }
    var sp = new BABYLON.Sprite(id || 'danny', mgr);
    sp.isPickable = false;
    // v0.99.15 (Mark: "a little small... the size of the previous Danny"): size
    // the sprite by its BODY (A.fig = the share of the cell the body fills) so
    // every hero stands as tall as Danny's 3D model (HERO_H * 1.02)
    // v0.99.19 (Mark: "another 10% bigger"): x1.1 over the 3D-model height
    if (A.fig) hU = (PC3.HERO_H || hU) * 1.02 * 1.1 / A.fig * ((PC3.HERO_SIZE || {})[id] || 1);
    var b = { sp: sp, cols: A.cols, h: hU, w: hU * A.cw / A.ch, t: 0, row: 0, anims: A.anims || null, airT: 0 };
    sp.width = b.w; sp.height = b.h;
    return b;
  };
  // a hero's size on top of `fig` (the tallest WALK frame). Mark's walk bobs less than Danny's, so equal figs stood him 2% taller:
  // measured from behind, standing, both are now 1.58 units.
  PC3.HERO_SIZE = { mark: 0.98 };                        // v0.99.93 Mark: "make SuperDude mark the same height as SuperDude Danny"
  // v0.99.91 a pool of little copies of a hero (MARK's big move): made once, hidden until used
  PC3.Gfx.prototype.miniBills = function (id, n, sc) {
    var P = this._minis = this._minis || {}, A = PC.ART3D[id];
    if (P[id]) return P[id];
    var mgr = new BABYLON.SpriteManager('smini_' + id, v(A.file), n, { width: A.cw, height: A.ch }, this.scene, 0.01, NEAREST), L = []; mgr.isPickable = false;
    for (var i = 0; i < n; i++) {
      var sp = new BABYLON.Sprite(id + 'mini' + i, mgr), h = (PC3.HERO_H || 1.45) * 1.02 * 1.1 / (A.fig || 1) * sc; sp.isPickable = false; sp.isVisible = false;
      var b = { sp: sp, cols: A.cols, h: h, w: h * A.cw / A.ch, t: i * 1.7, row: 0, anims: A.anims || null, airT: 0 }; sp.width = b.w; sp.height = b.h; L.push(b);
    }
    L.mgr = mgr; L.tx0 = mgr.texture; L.sc = sc; L.suit = 0;                      // v0.99.94 hero3d dresses them like their hero
    return (P[id] = L);
  };
  // st (v0.99.19, the HD heroes' animation sets): { air, vy, run }. In the air
  // the JUMP row shows by vertical speed (crouch, rise, apex, fall); sprinting
  // on the ground plays the RUN cycle; else the WALK cycle.
  PC3.RUN_RATE = 0.7;        // run cycle speed vs. stride-matched (Mark: slower)
  PC3.WALK_RATE = 0.75;      // v0.99.28 (Mark: "slow the walking animation more, 25%")
  PC3.Gfx.prototype.place = function (b, x, y, alt, ang, moving, dt, fps, st) {
    var sp = b.sp, AN = b.anims, base = 0;
    if (ang !== null) b.row = PC3.dirRow(ang);
    var col = 0;
    if (st && st.slide >= 0 && AN && AN.slide) {
      // SLIDE (v0.99.20): drop, the low slide, back up - over the slide's time
      b.airT = 0; base = AN.slide.row;
      var sp2 = st.slide;
      col = sp2 < 0.12 ? 1 : sp2 < 0.55 ? 2 : sp2 < 0.82 ? 3 : 4;
    } else if (st && st.air && AN && AN.jump) {
      b.airT += dt; base = AN.jump.row;
      var vy = st.vy || 0;
      col = b.airT < 0.07 ? 0 : vy > 4.5 ? 1 : vy > 1.5 ? 2 : vy > -1.5 ? 3 : vy > -5 ? 4 : 5;
    } else {
      b.airT = 0;
      var running = st && st.run && AN && AN.run && moving > 0.05;
      if (running) base = AN.run.row;
      if (moving > 0.05) {
        // v0.99.23 (Mark: "the animation is stuttering with the figure"): the
        // cycle used to play at a fixed ~13 frames/s while the hero covered
        // ground ~2x faster, so the feet SKATED. Now one cycle per stride drawn
        // in the art (`cyc` = cycle length / cell height, from pack3d.py).
        var cyc = AN && (running ? AN.run : AN.walk) && (running ? AN.run : AN.walk).cyc;
        // v0.99.26 (Mark: "let's slow running animations"): the run plays at
        // RUN_RATE of the stride-matched speed (1 = feet exactly planted)
        if (cyc && st && st.spd > 0.05) b.t += dt * b.cols * st.spd / (cyc * b.h) * (running ? PC3.RUN_RATE : PC3.WALK_RATE);
        else b.t += dt * (fps || 9) * (running ? 1.35 : 1) * Math.min(1.3, 0.5 + moving);
        col = Math.floor(b.t) % b.cols;
      }
    }
    var gy = PC3.groundU ? PC3.groundU(x / U, -y / U) : 0;           // v0.95.0 terrain
    sp.position.x = x / U; sp.position.z = -y / U; sp.position.y = gy + alt + b.h * 0.5;
    sp.cellIndex = (base + b.row) * b.cols + col;
  };

  // ---- shadows (reset each frame, then push) -------------------------
  PC3.Gfx.prototype.beginShadows = function () { this.nShadow = 0; };
  PC3.Gfx.prototype.addShadow = function (x, y, rU, yU) {
    if (this.nShadow >= this.shadowCap) return;
    if (PC3.Cull && PC3.Cull.planes && !PC3.Cull.sees(x / U, (yU || 0) + (PC3.groundU ? PC3.groundU(x / U, -y / U) : 0), -y / U, rU + 0.3)) return;   // v0.99.41: only in view
    var o = this.nShadow * 16, B = this.shadowBuf, d = rU * 2;
    B[o] = d; B[o + 5] = 1; B[o + 10] = d;
    B[o + 12] = x / U; B[o + 13] = (yU || 0) + 0.03 + (PC3.groundU ? PC3.groundU(x / U, -y / U) : 0); B[o + 14] = -y / U;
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
    var Z = { zring: this.zringTex, zfill: this.zfillTex, lane: this.laneTex, lfill: this.lfillTex };
    mat.diffuseTexture = Z[kind] || (kind.indexOf('cone') === 0 ? this.cone(kind) : kind === 'ring' ? this.ringTex : kind === 'puddle' ? this.puddleTex : kind === 'mustard' ? this.mustardTex : kind === 'target' ? this.targetTex : this.warnTex);
    mat.useAlphaFromDiffuseTexture = true;
    mat.disableDepthWrite = true;
    mesh.material = mat;
    mesh.isPickable = false;
    var d = { mesh: mesh, mat: mat, kind: kind, busy: true };
    this.decals.push(d);
    return d;
  };
  PC3.Gfx.prototype.placeDecal = function (d, x, y, rPx, alpha, yOff) {
    // on a slope a flat decal sits at its highest edge so it never sinks in
    var gU = 0;
    if (PC3.groundU) { var X = x / U, Z = -y / U, r = rPx / U; gU = Math.max(PC3.groundU(X, Z), PC3.groundU(X + r * 0.7, Z), PC3.groundU(X - r * 0.7, Z), PC3.groundU(X, Z + r * 0.7), PC3.groundU(X, Z - r * 0.7)); gU = Math.min(gU, PC3.groundU(X, Z) + 0.5);      // v1.0.7 not at the top of the cliff next to it
      var wL = PC3.Water ? PC3.Water.levelAt(x, y) : null; if (wL !== null && wL + 0.05 > gU) gU = wL + 0.05; }      // and ON the water: a warning on the bed could not be seen
    d.mesh.position.set(x / U, 0.04 + gU + (yOff || 0), -y / U);
    var s = rPx * 2 / U;
    d.mesh.scaling.set(s, 1, s);
    d.mat.alpha = alpha;
  };
  // a CONE (sector) texture, apex at the centre, opening toward +X: 'cone:<arc>' or 'conef:<arc>' (filled)
  PC3.Gfx.prototype.cone = function (kind) {
    if (this.coneTex[kind]) return this.coneTex[kind];
    var arc = parseFloat(kind.split(':')[1]) || 1.2, fill = kind.indexOf('conef') === 0;
    return (this.coneTex[kind] = discTex(this.scene, kind, function (g) {
      g.beginPath(); g.moveTo(32, 32); g.arc(32, 32, 30, -arc / 2, arc / 2); g.closePath();
      if (fill) { g.fillStyle = 'rgba(255,255,255,0.72)'; g.fill(); return; }
      g.fillStyle = 'rgba(255,255,255,0.16)'; g.fill();
      g.strokeStyle = 'rgba(255,255,255,1)'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
    }));
  };
  // a decal turned to `ang` (world px angle): a lane (rect, x/y its centre) or a cone (x/y its apex)
  PC3.Gfx.prototype.placeRect = function (d, x, y, len, wid, ang, alpha) {
    this.placeDecal(d, x, y, Math.max(len, wid) / 2, alpha);
    d.mesh.scaling.set(Math.max(0.01, len / U), 1, Math.max(0.01, wid / U)); d.mesh.rotation.y = ang;
  };
  PC3.Gfx.prototype.placeCone = function (d, x, y, r, ang, alpha) {
    this.placeDecal(d, x, y, r, alpha); d.mesh.rotation.y = ang;
  };
  PC3.Gfx.prototype.freeDecal = function (d) { d.busy = false; d.mesh.setEnabled(false); d.mat.emissiveColor.set(1, 1, 1); };   // v0.99.36: tints (goo) reset
})();
