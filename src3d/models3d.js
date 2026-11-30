// models3d.js - the LOW-POLY kit (v0.82.1). Mark: "the only 2D thing would
// be the main character... everything else, the enemies and monsters and
// environments, that low poly quality style." So Danny stays a pixel
// sprite and everything else is built here from a handful of chunky
// primitives (boxes, 4-8 sided prisms, flat icospheres, tori), merged into
// ONE flat-shaded, vertex-coloured mesh per part, and drawn with thin
// instances: one draw call per part for the whole crowd.
// Models face +Z with their feet at y = 0. Sizes are in units (32 px).
window.PC3 = window.PC3 || {};
(function () {
  var MB = BABYLON.MeshBuilder, V3 = BABYLON.Vector3;
  var scene = null;
  function hexRGB(h) { var c = BABYLON.Color3.FromHexString(h); return [c.r, c.g, c.b]; }

  // ---- a flat triangle soup: every face gets its own vertices + colour ----
  function Soup() { this.P = []; this.C = []; }
  var _v = new V3();
  // add a primitive: position / rotation / scaling it like a mesh, colour
  // it with a hex or a function(cx, cy, cz) -> hex per triangle
  Soup.prototype.add = function (mesh, col, o) {
    o = o || {};
    if (o.p) mesh.position.set(o.p[0], o.p[1], o.p[2]);
    if (o.r) mesh.rotation.set(o.r[0], o.r[1], o.r[2]);
    if (o.s) mesh.scaling.set(o.s[0], o.s[1], o.s[2]);
    mesh.computeWorldMatrix(true);
    var wm = mesh.getWorldMatrix(), pos = mesh.getVerticesData(BABYLON.VertexBuffer.PositionKind), ind = mesh.getIndices();
    var fixed = typeof col === 'string' ? hexRGB(col) : null;
    for (var t = 0; t < ind.length; t += 3) {
      var tri = [];
      for (var k = 0; k < 3; k++) {
        var i = ind[t + k] * 3;
        V3.TransformCoordinatesFromFloatsToRef(pos[i], pos[i + 1], pos[i + 2], wm, _v);
        tri.push(_v.x, _v.y, _v.z);
      }
      var rgb = fixed || hexRGB(col((tri[0] + tri[3] + tri[6]) / 3, (tri[1] + tri[4] + tri[7]) / 3, (tri[2] + tri[5] + tri[8]) / 3));
      for (k = 0; k < 9; k++) this.P.push(tri[k]);
      for (k = 0; k < 3; k++) this.C.push(rgb[0], rgb[1], rgb[2], 1);
    }
    mesh.dispose();
    return this;
  };
  Soup.prototype.box = function (w, h, d, col, p, r) { return this.add(MB.CreateBox('b', { width: w, height: h, depth: d }, scene), col, { p: p, r: r }); };
  Soup.prototype.cyl = function (dt, db, h, n, col, p, r, s) { return this.add(MB.CreateCylinder('c', { diameterTop: dt, diameterBottom: db, height: h, tessellation: n }, scene), col, { p: p, r: r, s: s }); };
  Soup.prototype.ball = function (rad, col, p, s) { return this.add(MB.CreateIcoSphere('i', { radius: rad, subdivisions: 1, flat: true }, scene), col, { p: p, s: s }); };
  Soup.prototype.torus = function (d, th, n, col, p, r, s) { return this.add(MB.CreateTorus('t', { diameter: d, thickness: th, tessellation: n }, scene), col, { p: p, r: r, s: s }); };
  Soup.prototype.gem = function (size, col, p, s) { return this.add(MB.CreatePolyhedron('g', { type: 1, size: size }, scene), col, { p: p, s: s }); };
  // a faceted solid from stacked 8-point rings: [{y, rx, zf, zb, dz}] (front
  // depth zf, back depth zb, dz shifts the ring forward). Capped top and
  // bottom. col = hex or function(cx, cy, cz). The angular-jaw HEAD uses it.
  Soup.prototype.rings = function (R, col, off) {
    var N = 8, pts = [], i, j, o = off || [0, 0, 0];
    for (i = 0; i < R.length; i++) {
      var r = R[i], ring = [];
      for (j = 0; j < N; j++) {
        var a = j / N * Math.PI * 2, c = Math.cos(a);
        ring.push([o[0] + Math.sin(a) * r.rx, o[1] + r.y, o[2] + (r.dz || 0) + (c > 0 ? c * r.zf : c * r.zb)]);
      }
      pts.push(ring);
    }
    var self = this;
    function tri(a, b, c) {
      var rgb = typeof col === 'string' ? hexRGB(col) : hexRGB(col((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3));
      self.P.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      for (var k = 0; k < 3; k++) self.C.push(rgb[0], rgb[1], rgb[2], 1);
    }
    for (i = 0; i < pts.length - 1; i++) for (j = 0; j < N; j++) {
      var a0 = pts[i][j], a1 = pts[i][(j + 1) % N], b0 = pts[i + 1][j], b1 = pts[i + 1][(j + 1) % N];
      tri(a0, b0, a1); tri(a1, b0, b1);
    }
    var bot = pts[0], top = pts[pts.length - 1];
    function centre(rg) { var c = [0, 0, 0]; rg.forEach(function (p) { c[0] += p[0] / N; c[1] += p[1] / N; c[2] += p[2] / N; }); return c; }
    var cb = centre(bot), ct = centre(top);
    for (j = 0; j < N; j++) { tri(cb, bot[j], bot[(j + 1) % N]); tri(ct, top[(j + 1) % N], top[j]); }
    return this;
  };
  Soup.prototype.mesh = function (name, mat) {
    var m = new BABYLON.Mesh(name, scene), vd = new BABYLON.VertexData(), n = this.P.length / 3, ind = [];
    for (var i = 0; i < n; i++) ind.push(i);
    vd.positions = this.P; vd.colors = this.C; vd.indices = ind;
    vd.normals = []; BABYLON.VertexData.ComputeNormals(this.P, ind, vd.normals);
    vd.applyToMesh(m);
    m.material = mat;
    m.isPickable = false;
    return m;
  };

  // ---- thin-instance sets: immediate mode, refilled every frame ----------
  var _q = new BABYLON.Quaternion(), _m = new BABYLON.Matrix(), _s = new V3(), _t = new V3();
  PC3.Inst = function (mesh, cap) {
    this.mesh = mesh; this.cap = cap || 64; this.n = 0;
    this.M = new Float32Array(this.cap * 16); this.K = new Float32Array(this.cap * 4);
    mesh.thinInstanceSetBuffer('matrix', this.M, 16, false);
    mesh.thinInstanceSetBuffer('color', this.K, 4, false);
    mesh.thinInstanceCount = 0;
    mesh.alwaysSelectAsActiveMesh = true;
    mesh.isVisible = false;
    PC3.Inst.all.push(this);
  };
  PC3.Inst.all = [];
  PC3.Inst.prototype.begin = function () { this.n = 0; };
  // x, y, z in units; yaw / pitch / roll in radians; s = uniform scale or
  // [sx, sy, sz]; col = [r, g, b] multiplier (null = white)
  PC3.Inst.prototype.add = function (x, y, z, yaw, pitch, roll, s, col) {
    if (this.n >= this.cap) this._grow();
    BABYLON.Quaternion.RotationYawPitchRollToRef(yaw || 0, pitch || 0, roll || 0, _q);
    if (typeof s === 'number') _s.set(s, s, s); else _s.set(s[0], s[1], s[2]);
    _t.set(x, y, z);
    BABYLON.Matrix.ComposeToRef(_s, _q, _t, _m);
    _m.copyToArray(this.M, this.n * 16);
    var o = this.n * 4;
    this.K[o] = col ? col[0] : 1; this.K[o + 1] = col ? col[1] : 1; this.K[o + 2] = col ? col[2] : 1; this.K[o + 3] = 1;
    this.n++;
  };
  PC3.Inst.prototype._grow = function () {
    var cap = this.cap * 2, M = new Float32Array(cap * 16), K = new Float32Array(cap * 4);
    M.set(this.M); K.set(this.K);
    this.M = M; this.K = K; this.cap = cap;
    this.mesh.thinInstanceSetBuffer('matrix', this.M, 16, false);
    this.mesh.thinInstanceSetBuffer('color', this.K, 4, false);
  };
  PC3.Inst.prototype.addMatrix = function (m, col) {
    if (this.n >= this.cap) this._grow();
    m.copyToArray(this.M, this.n * 16);
    var o = this.n * 4;
    this.K[o] = col ? col[0] : 1; this.K[o + 1] = col ? col[1] : 1; this.K[o + 2] = col ? col[2] : 1; this.K[o + 3] = 1;
    this.n++;
  };
  PC3.Inst.prototype.end = function () {
    this.mesh.thinInstanceCount = this.n;
    this.mesh.isVisible = this.n > 0;
    if (this.n) { this.mesh.thinInstanceBufferUpdated('matrix'); this.mesh.thinInstanceBufferUpdated('color'); }
  };
  // the per-frame sets (props are static and refilled only when the street changes)
  PC3.Inst.beginFrame = function () { PC3.Inst.all.forEach(function (s) { if (!s.static) s.begin(); }); };
  PC3.Inst.endFrame = function () { PC3.Inst.all.forEach(function (s) { if (!s.static) s.end(); }); };

  // ---- materials ---------------------------------------------------------
  function mats(sc) {
    var lit = new BABYLON.StandardMaterial('lowpoly', sc);
    lit.specularColor = new BABYLON.Color3(0, 0, 0);
    lit.emissiveColor = new BABYLON.Color3(0.15, 0.15, 0.18);      // night lift (v0.83.2: less magenta)
    var glow = new BABYLON.StandardMaterial('glow', sc);
    glow.disableLighting = true; glow.emissiveColor = new BABYLON.Color3(1, 1, 1);
    var gem = new BABYLON.StandardMaterial('gemMat', sc);
    gem.specularColor = new BABYLON.Color3(0.6, 0.6, 0.6);
    gem.emissiveColor = new BABYLON.Color3(0.5, 0.5, 0.5);
    return { lit: lit, glow: glow, gem: gem };
  }

  // ---- shared face bits ----------------------------------------------------
  function eyes(S, x, y, z, sz, brow) {
    for (var sd = -1; sd <= 1; sd += 2) {
      S.box(sz, sz * 1.15, 0.05, '#f7f4ef', [sd * x, y, z]);
      S.box(sz * 0.5, sz * 0.6, 0.05, '#191627', [sd * x + sd * sz * 0.08, y - sz * 0.1, z + 0.02]);
      if (brow) S.box(sz * 1.25, sz * 0.28, 0.06, '#191627', [sd * x, y + sz * 0.72, z + 0.02], [0, 0, -sd * brow]);
    }
  }
  function leg(col, shoe, w, h) {
    var S = new Soup();
    S.box(w, h, w, col, [0, -h / 2, 0]);
    S.box(w * 1.3, w * 0.6, w * 1.8, shoe, [0, -h + w * 0.2, w * 0.3]);
    return S;
  }
  function hash(i, s) { return PC.hash01(i, s, 4242); }

  // ---- the snacks --------------------------------------------------------
  // each: body soup, leg soup, hips [[x, y, z]...], arms (optional), h
  var BUILD = {
    fry: function () {
      var S = new Soup();
      S.cyl(0.92, 0.7, 0.68, 4, '#d7352f', [0, 0.56, 0], [0, Math.PI / 4, 0]);
      S.box(0.5, 0.07, 0.03, '#f2c33c', [0, 0.82, 0.31]);
      for (var i = 0; i < 10; i++) {
        var fx = (hash(i, 1) - 0.5) * 0.5, fz = (hash(i, 2) - 0.5) * 0.26;
        S.box(0.09, 0.5 + hash(i, 3) * 0.16, 0.09, i % 3 ? '#f2c33c' : '#ffd866', [fx, 0.98, fz], [(hash(i, 4) - 0.5) * 0.5, 0, (hash(i, 5) - 0.5) * 0.6]);
      }
      eyes(S, 0.13, 0.62, 0.27, 0.13, 0.35);
      S.box(0.22, 0.05, 0.04, '#191627', [0, 0.43, 0.27]);
      return { body: S, leg: leg('#7a1d1d', '#f2e6d8', 0.11, 0.24), hips: [[-0.14, 0.24, 0], [0.14, 0.24, 0]], h: 1.3 };
    },
    popcorn: function () {
      var S = new Soup();
      S.cyl(0.86, 0.64, 0.7, 8, function (x, y, z) {
        var a = Math.atan2(x, z) + Math.PI, k = Math.floor(a / (Math.PI / 4));
        return k % 2 ? '#d7352f' : '#f2e6d8';
      }, [0, 0.57, 0]);
      for (var i = 0; i < 9; i++) {
        var a = i / 9 * Math.PI * 2, rr = i === 8 ? 0 : 0.26;
        S.ball(0.14 + hash(i, 7) * 0.05, ['#fff4cf', '#ffe9a8', '#f7d98b'][i % 3], [Math.cos(a) * rr, 0.98 + hash(i, 8) * 0.1 + (i === 8 ? 0.12 : 0), Math.sin(a) * rr]);
      }
      eyes(S, 0.12, 0.66, 0.37, 0.12, 0.25);
      S.box(0.18, 0.06, 0.04, '#191627', [0.02, 0.48, 0.36], [0, 0, 0.2]);
      return { body: S, leg: leg('#5a1414', '#f2e6d8', 0.1, 0.24), hips: [[-0.13, 0.24, 0], [0.13, 0.24, 0]], h: 1.25 };
    },
    hotdog: function () {
      var S = new Soup();
      for (var sd = -1; sd <= 1; sd += 2) S.cyl(0.34, 0.34, 0.86, 6, '#e0a458', [sd * 0.2, 0.7, -0.02], null, [1, 1, 1.25]);
      S.cyl(0.32, 0.32, 0.86, 6, '#c4452f', [0, 0.72, 0.04]);
      S.ball(0.165, '#c4452f', [0, 1.15, 0.04]); S.ball(0.165, '#c4452f', [0, 0.29, 0.04]);
      for (var m = 0; m < 4; m++) S.box(0.16, 0.05, 0.03, '#f2c33c', [0, 0.52 + m * 0.11, 0.2], [0, 0, m % 2 ? 0.6 : -0.6]);
      eyes(S, 0.07, 0.98, 0.19, 0.09, 0.3);
      return { body: S, leg: leg('#8f2626', '#191627', 0.1, 0.24), hips: [[-0.12, 0.25, 0], [0.12, 0.25, 0]], h: 1.3 };
    },
    toast: function () {
      var S = new Soup();
      S.box(0.86, 0.6, 0.56, '#c9ccd8', [0, 0.54, 0]);
      S.box(0.88, 0.08, 0.58, '#6d6a8e', [0, 0.27, 0]);
      S.box(0.08, 0.06, 0.2, '#191627', [0.47, 0.6, 0]);
      for (var sl = -1; sl <= 1; sl += 2) {
        S.box(0.6, 0.03, 0.1, '#191627', [0, 0.845, sl * 0.12]);
        S.box(0.5, 0.42, 0.07, '#9a5b25', [0, 0.98, sl * 0.12]);
        S.box(0.42, 0.34, 0.08, '#e8b56a', [0, 1.0, sl * 0.12]);
      }
      eyes(S, 0.17, 0.62, 0.29, 0.13, 0.4);
      S.box(0.3, 0.06, 0.03, '#191627', [0, 0.42, 0.29]);
      return { body: S, leg: leg('#3a3550', '#191627', 0.11, 0.24), hips: [[-0.22, 0.24, 0], [0.22, 0.24, 0]], h: 1.45 };
    },
    pretzel: function () {
      var S = new Soup(), brown = function (x, y, z) { return (Math.floor((x + y) * 6) % 2) ? '#b5651d' : '#a35a18'; };
      S.torus(0.78, 0.26, 8, brown, [-0.27, 1.38, 0], [Math.PI / 2, 0, 0.3]);
      S.torus(0.78, 0.26, 8, brown, [0.27, 1.38, 0], [Math.PI / 2, 0, -0.3]);
      S.torus(1.0, 0.28, 8, brown, [0, 0.95, 0], [Math.PI / 2, 0, 0], [1, 1, 0.8]);
      for (var i = 0; i < 10; i++) S.box(0.07, 0.07, 0.07, '#f7f4ef', [(hash(i, 11) - 0.5) * 1.1, 0.8 + hash(i, 12) * 0.9, 0.15]);
      eyes(S, 0.12, 1.28, 0.16, 0.12, 0.45);
      S.box(0.26, 0.06, 0.04, '#191627', [0, 1.08, 0.16]);
      return { body: S, leg: leg('#8a4a14', '#191627', 0.2, 0.36), hips: [[-0.26, 0.42, 0], [0.26, 0.42, 0]], h: 2.0 };
    },
    frank: function () {
      // BIG FRANK, built at hotdog scale and drawn ~3.3x
      var S = new Soup();
      for (var sd = -1; sd <= 1; sd += 2) S.cyl(0.38, 0.38, 0.9, 6, '#e0a458', [sd * 0.23, 0.72, -0.03], null, [1, 1, 1.3]);
      S.cyl(0.36, 0.36, 0.92, 6, '#c4452f', [0, 0.75, 0.05]);
      S.ball(0.185, '#c4452f', [0, 1.21, 0.05]); S.ball(0.185, '#c4452f', [0, 0.29, 0.05]);
      for (var m = 0; m < 5; m++) S.box(0.18, 0.05, 0.03, '#f2c33c', [0, 0.95 + (m % 2) * 0.05, 0.23], [0, 0, m % 2 ? 0.6 : -0.6]);
      eyes(S, 0.08, 1.06, 0.22, 0.1, 0.5);
      S.box(0.26, 0.11, 0.03, '#191627', [0, 0.8, 0.22]);
      for (var tt = 0; tt < 5; tt++) S.box(0.04, 0.05, 0.03, '#f7f4ef', [-0.1 + tt * 0.05, 0.83, 0.235]);
      return { body: S, leg: leg('#8f2626', '#191627', 0.12, 0.26), hips: [[-0.13, 0.27, 0], [0.13, 0.27, 0]],
        arm: leg('#c4452f', '#c4452f', 0.1, 0.36), shoulders: [[-0.42, 0.95, 0.02], [0.42, 0.95, 0.02]], h: 1.33 };
    },
  };

  // ---- pickups, shots, props ------------------------------------------------
  var SIMPLE = {
    gem0: function (S) { S.gem(0.13, '#35d0ff', [0, 0, 0], [1, 1.5, 1]); },
    gem1: function (S) { S.gem(0.16, '#a8e04a', [0, 0, 0], [1, 1.5, 1]); },
    gem2: function (S) { S.gem(0.2, '#f2c33c', [0, 0, 0], [1, 1.5, 1]); },
    coin: function (S) { S.cyl(0.4, 0.4, 0.08, 10, '#f2c33c', [0, 0, 0], [Math.PI / 2, 0, 0]); S.box(0.06, 0.18, 0.1, '#c9a032', [0, 0, 0]); },
    chest: function (S) {
      S.box(0.9, 0.5, 0.6, '#7a4a28', [0, 0.25, 0]); S.box(0.92, 0.22, 0.62, '#5c3519', [0, 0.6, 0]);
      S.box(0.94, 0.06, 0.64, '#f2c33c', [0, 0.5, 0]); S.box(0.12, 0.16, 0.05, '#f2c33c', [0, 0.45, 0.31]);
      for (var sd = -1; sd <= 1; sd += 2) S.box(0.06, 0.74, 0.64, '#c9a032', [sd * 0.38, 0.37, 0]);
    },
    crate: function (S) {
      S.box(0.8, 0.8, 0.8, '#9a6b3d', [0, 0.4, 0]);
      for (var i = -1; i <= 1; i += 2) { S.box(0.84, 0.1, 0.84, '#6e4a28', [0, 0.4 + i * 0.3, 0]); S.box(0.1, 0.84, 0.84, '#6e4a28', [i * 0.3, 0.4, 0]); }
    },
    medkit: function (S) { S.box(0.6, 0.4, 0.45, '#f7f4ef', [0, 0.2, 0]); S.box(0.36, 0.1, 0.47, '#d7352f', [0, 0.25, 0]); S.box(0.1, 0.32, 0.47, '#d7352f', [0, 0.2, 0]); },
    vacuum: function (S) {
      S.box(0.5, 0.14, 0.14, '#d7352f', [0, 0.1, 0]); for (var sd = -1; sd <= 1; sd += 2) { S.box(0.14, 0.4, 0.14, '#d7352f', [sd * 0.18, 0.3, 0]); S.box(0.15, 0.12, 0.15, '#cfd4e8', [sd * 0.18, 0.54, 0]); }
    },
    bomb: function (S) { S.ball(0.3, '#2c2840', [0, 0.3, 0]); S.cyl(0.1, 0.1, 0.12, 6, '#6d6a8e', [0, 0.62, 0]); S.box(0.04, 0.16, 0.04, '#c9a032', [0.04, 0.74, 0], [0, 0, -0.4]); },
    freeze: function (S) { S.gem(0.2, '#8fd8ff', [0, 0.3, 0], [1, 1.6, 1]); S.gem(0.13, '#cff2ff', [0.2, 0.18, 0.05], [1, 1.6, 1]); S.gem(0.13, '#35d0ff', [-0.18, 0.16, -0.05], [1, 1.6, 1]); },
    coinbag: function (S) { S.ball(0.32, '#b08a4e', [0, 0.3, 0], [1, 0.9, 1]); S.cyl(0.2, 0.3, 0.14, 6, '#8a6a38', [0, 0.6, 0]); S.cyl(0.18, 0.18, 0.04, 8, '#f2c33c', [0, 0.32, 0.3], [Math.PI / 2, 0, 0]); },
    bolt: function (S) { S.ball(0.16, '#35d0ff', [0, 0, 0]); S.ball(0.09, '#e8fbff', [0, 0, 0.06]); },
    pellet: function (S) { S.ball(0.11, '#f2c33c', [0, 0, 0]); },
    shell: function (S) { S.ball(0.2, '#b02a2a', [0, 0, 0]); S.box(0.06, 0.06, 0.06, '#ff8f8f', [0.08, 0.1, 0.12]); },
    spark: function (S) { S.box(0.1, 0.1, 0.1, '#ffffff', [0, 0, 0]); },
    salt: function (S) { S.box(0.07, 0.07, 0.07, '#f7f4ef', [0, 0, 0]); },
    whisk: function (S) {
      S.cyl(0.07, 0.07, 0.36, 6, '#8f2626', [0, -0.2, 0]);
      for (var k = 0; k < 3; k++) S.torus(0.34, 0.03, 8, '#cfd4e8', [0, 0.14, 0], [0, k * Math.PI / 3, 0], [1, 1.6, 1]);
    },
    // ---- street props (built where the painter says they stand) ----
    lamp: function (S) {
      S.box(0.3, 0.08, 0.3, '#191627', [0, 0.04, 0]);
      S.cyl(0.1, 0.13, 3.0, 6, '#2c2840', [0, 1.5, 0]);
      S.box(0.7, 0.08, 0.08, '#2c2840', [0.3, 2.98, 0]);
      S.box(0.36, 0.16, 0.28, '#191627', [0.58, 2.92, 0]);
    },
    lampBulb: function (S) { S.box(0.28, 0.06, 0.2, '#ffe28a', [0.58, 2.83, 0]); },
    hydrant: function (S) {
      S.cyl(0.3, 0.32, 0.5, 6, '#b03030', [0, 0.25, 0]); S.cyl(0.24, 0.3, 0.14, 6, '#8f2626', [0, 0.56, 0]);
      S.box(0.5, 0.12, 0.12, '#8f2626', [0, 0.34, 0]); S.box(0.4, 0.05, 0.4, '#191627', [0, 0.02, 0]);
    },
    bin: function (S) {
      S.cyl(0.46, 0.4, 0.66, 8, '#3f3b58', [0, 0.33, 0]); S.cyl(0.52, 0.5, 0.08, 8, '#2c2840', [0, 0.69, 0]);
      S.cyl(0.47, 0.47, 0.05, 8, '#55516f', [0, 0.45, 0]);
    },
    bench: function (S) {
      S.box(1.3, 0.08, 0.4, '#6e5866', [0, 0.42, 0]); S.box(1.3, 0.34, 0.07, '#5c4854', [0, 0.66, -0.18]);
      for (var sd = -1; sd <= 1; sd += 2) S.box(0.08, 0.42, 0.36, '#191627', [sd * 0.55, 0.21, 0]);
    },
    planter: function (S) {
      S.box(0.9, 0.36, 0.5, '#3a3550', [0, 0.18, 0]);
      S.ball(0.24, '#3f6b3d', [-0.22, 0.48, 0]); S.ball(0.3, '#57895a', [0.06, 0.55, 0]); S.ball(0.2, '#3f6b3d', [0.3, 0.46, 0.05]);
    },
    tree: function (S) {
      S.cyl(0.18, 0.26, 1.1, 5, '#5c4033', [0, 0.55, 0]);
      S.ball(0.75, '#3f6b3d', [0, 1.55, 0], [1, 0.9, 1]); S.ball(0.5, '#57895a', [0.15, 2.1, 0.05]);
    },
    fountain: function (S) {
      S.cyl(1.8, 1.9, 0.3, 10, '#5a5678', [0, 0.15, 0]);
      S.torus(1.7, 0.16, 10, '#6d6a8e', [0, 0.32, 0]);
      S.cyl(0.25, 0.32, 0.9, 6, '#6d6a8e', [0, 0.6, 0]); S.cyl(0.7, 0.3, 0.16, 8, '#5a5678', [0, 1.05, 0]);
    },
    water: function (S) { S.cyl(1.56, 1.56, 0.06, 10, '#3d6485', [0, 0.3, 0]); S.cyl(0.6, 0.6, 0.04, 8, '#8fb8d8', [0, 1.13, 0]); },
    tower: function (S) {
      for (var i = 0; i < 4; i++) S.box(0.08, 0.7, 0.08, '#191627', [(i % 2 ? 1 : -1) * 0.3, 0.35, (i < 2 ? 1 : -1) * 0.3]);
      S.cyl(0.9, 0.9, 0.9, 8, '#5c4a40', [0, 1.15, 0]); S.cyl(0.92, 0.92, 0.08, 8, '#3c2f28', [0, 0.9, 0]);
      S.cyl(0.05, 1.0, 0.45, 8, '#2c2430', [0, 1.82, 0]);
    },
    ac: function (S) { S.box(0.55, 0.36, 0.42, '#6d6a8e', [0, 0.18, 0]); S.cyl(0.3, 0.3, 0.04, 8, '#191627', [0, 0.37, 0]); S.box(0.57, 0.05, 0.44, '#8b879f', [0, 0.36, 0]); },
  };
  var GLOWY = { bolt: 1, pellet: 1, spark: 1, lampBulb: 1, water: 1 };
  var GEMMY = { gem0: 1, gem1: 1, gem2: 1, coin: 1, freeze: 1 };
  var STATIC = { lamp: 1, lampBulb: 1, hydrant: 1, bin: 1, bench: 1, planter: 1, tree: 1, fountain: 1, water: 1, tower: 1, ac: 1 };


  // ---- SUPER DUDE DANNY in low-poly (v0.83.0 options) ----------------------
  // Mark: "try doing some different options for Danny to have a 3D version
  // of him... low poly, like Megabonk." One jointed skeleton, several
  // looks. Every part is built in its OWN frame with the joint at the
  // origin (limbs hang down -Y, the head sits up +Y from the neck), so the
  // pose code can swing them. Palette sampled from his sprite.
  var DC = { coat: '#eef3f6', coatS: '#b9c6d0', shirt: '#1b1f2b', jeans: '#385277', jeansS: '#293e61',
    cap: '#24365a', skin: '#f0b078', hair: '#4a2a14', shoe: '#3f2512', frame: '#111318', lens: '#bfe9ff',
    gun: '#6d6a8e', glow: '#35d0ff' };
  var HERO_STYLES = {
    // name: proportions + which primitives (box = chunky, round = faceted)
    chunky:  { legLen: 0.5,  torsoH: 0.5,  headS: 1.0,  round: false, label: 'CHUNKY' },
    faceted: { legLen: 0.52, torsoH: 0.5,  headS: 0.95, round: true,  label: 'FACETED' },
    chibi:   { legLen: 0.3,  torsoH: 0.36, headS: 1.6,  round: false, label: 'CHIBI' },
  };
  PC3.HERO_STYLES = HERO_STYLES;
  function buildHero(P) {
    var L = P.legLen, T = P.torsoH, k = P.headS, R = P.round, i, sd;
    var leg = new Soup(), torso = new Soup(), head = new Soup(), armL = new Soup(), armR = new Soup();
    // legs: jeans + shoe, hanging from the hip
    if (R) leg.cyl(0.13, 0.15, L - 0.06, 6, DC.jeans, [0, -(L - 0.06) / 2, 0]);
    else leg.box(0.15, L - 0.06, 0.16, DC.jeans, [0, -(L - 0.06) / 2, 0]);
    leg.box(0.17, 0.09, 0.25, DC.shoe, [0, -L + 0.045, 0.04]);
    leg.box(0.16, 0.03, 0.05, DC.coatS, [0, -L + 0.1, 0.15]);              // shoe toe stripe
    // torso (origin = hip centre): shirt, open lab coat with tails, belt
    var tw = 0.36, td = 0.21;
    if (R) {
      torso.cyl(0.36, 0.3, T, 8, DC.shirt, [0, T / 2, 0], null, [1, 1, 0.66]);
      torso.cyl(0.46, 0.4, T + 0.14, 8, function (x, y, z) {
        // the coat: white all round EXCEPT an open front strip
        return (z > 0.05 && Math.abs(x) < 0.09) ? DC.shirt : (z < -0.05 ? DC.coatS : DC.coat);
      }, [0, T / 2 - 0.07, 0], null, [1, 1, 0.68]);
    } else {
      torso.box(tw - 0.04, T, td - 0.02, DC.shirt, [0, T / 2, 0]);
      for (sd = -1; sd <= 1; sd += 2) {
        torso.box(0.12, T + 0.14, 0.035, DC.coat, [sd * 0.125, T / 2 - 0.07, td / 2 + 0.01]);      // front panels
        torso.box(0.035, T + 0.14, td + 0.02, DC.coat, [sd * (tw / 2 + 0.01), T / 2 - 0.07, 0]);   // sides
        torso.box(0.07, 0.16, 0.04, DC.coatS, [sd * 0.08, T - 0.06, td / 2 + 0.03], [0, 0, sd * 0.35]); // lapels
        torso.box(0.06, 0.07, 0.03, DC.coatS, [sd * 0.13, T * 0.42, td / 2 + 0.03]);                // pockets
      }
      torso.box(tw + 0.04, T + 0.14, 0.035, DC.coatS, [0, T / 2 - 0.07, -td / 2 - 0.01]);          // back
    }
    torso.box(0.06, 0.05, 0.03, DC.glow, [0.125 * (R ? 0.9 : 1), T * 0.72, td / 2 + 0.035]);       // badge
    // head (origin = neck): skin block, hair, BACKWARDS cap, big glasses
    var hw = 0.3 * k, hh = 0.3 * k, hd = 0.28 * k, hy = 0.04 + hh / 2;
    if (R) head.ball(0.17 * k, DC.skin, [0, hy, 0], [1, 1.02, 0.98]);
    else head.box(hw, hh, hd, DC.skin, [0, hy, 0]);
    head.box(0.1, 0.06, 0.1, DC.skin, [0, 0.02, 0]);                                               // neck
    if (R) head.box(0.24 * k, hh * 0.4, hd * 0.3, DC.hair, [0, hy + hh * 0.1, -0.1 * k]);          // hair at the back
    else head.box(hw + 0.02, hh * 0.55, hd * 0.3, DC.hair, [0, hy - hh * 0.05, -hd / 2 + 0.02]);
    for (sd = -1; sd <= 1; sd += 2) {
      if (R) head.box(0.05 * k, hh * 0.4, hd * 0.4, DC.hair, [sd * 0.13 * k, hy + hh * 0.08, -hd * 0.22]);
      else head.box(0.04 * k, hh * 0.45, hd * 0.55, DC.hair, [sd * (hw / 2 + 0.005), hy + hh * 0.05, -hd * 0.12]);
      head.box(0.04 * k, 0.07 * k, 0.05 * k, DC.skin, [sd * (hw / 2 + 0.02), hy, 0]);               // ears
      // glasses: frame + light lens + an eye behind
      var gx = sd * hw * 0.24, gy = hy + hh * 0.06, gz = (R ? 0.15 * k : hd / 2) + 0.012;
      head.box(0.11 * k, 0.085 * k, 0.02, DC.frame, [gx, gy, gz]);
      head.box(0.085 * k, 0.06 * k, 0.022, DC.lens, [gx, gy, gz + 0.004]);
      head.box(0.03 * k, 0.035 * k, 0.024, '#1b1f2b', [gx + sd * 0.008, gy - 0.004, gz + 0.006]);
    }
    var fz = R ? 0.15 * k : hd / 2;
    head.box(0.05 * k, 0.015 * k, 0.02, DC.frame, [0, hy + hh * 0.08, fz + 0.013]);                // bridge
    head.box(0.1 * k, 0.025 * k, 0.02, '#7a3b2a', [0.02 * k, hy - hh * 0.28, fz + (R ? -0.02 : 0.01)], [0, 0, -0.12]); // grin
    // the cap, worn backwards: dome on top, brim out the BACK
    if (R) head.ball(0.18 * k, DC.cap, [0, hy + hh * 0.32, -0.01], [1.02, 0.55, 1.0]);
    else head.box(hw + 0.03, hh * 0.32, hd + 0.03, DC.cap, [0, hy + hh * 0.42, 0]);
    head.box(hw * 0.85, 0.035 * k, hd * 0.55, DC.cap, [0, hy + hh * 0.3, -hd / 2 - hd * 0.22]);
    head.box(0.05 * k, 0.05 * k, 0.05 * k, DC.coatS, [0, hy + hh * 0.6, 0]);                        // button
    // arms (origin = shoulder): sleeve + hand; the right one holds the ray gun
    function arm(S, gun) {
      if (R) S.cyl(0.11, 0.12, 0.38, 6, DC.coat, [0, -0.19, 0]);
      else S.box(0.12, 0.38, 0.13, DC.coat, [0, -0.19, 0]);
      S.box(0.13, 0.05, 0.14, DC.coatS, [0, -0.36, 0]);                                             // cuff
      S.box(0.09, 0.09, 0.09, DC.skin, [0, -0.43, 0]);
      if (gun) {
        S.box(0.07, 0.2, 0.09, DC.gun, [0, -0.52, 0.02]);                                           // barrel along the arm
        S.box(0.05, 0.08, 0.08, DC.frame, [0, -0.44, -0.06]);                                       // grip
        S.box(0.09, 0.05, 0.1, DC.glow, [0, -0.63, 0.02]);                                          // glowing tip
      }
    }
    arm(armL, false); arm(armR, true);
    var neckY = T + 0.02, shY = T - 0.06, shX = tw / 2 + 0.07;
    return { leg: leg, torso: torso, head: head, armL: armL, armR: armR,
      hips: [[-0.09, 0, 0], [0.09, 0, 0]], neck: [0, neckY, 0], shoulders: [[-shX, shY, 0], [shX, shY, 0]],
      hipY: L, h: L + neckY + 0.04 + hh * 0.58 + 0.04 };
  }


  // ---- "HERO" Danny (v0.83.1): Mark's pick-and-mix - #2's simple blocky
  // body + #3's angular face, pushed further (a real jaw, cheekbones, a
  // brow), plus ELBOWS and KNEES. The skeleton follows the standard game
  // humanoid layout (Mixamo / Unity Humanoid: hips > spine > neck > head,
  // upper arm > forearm > hand, thigh > shin > foot) at stylised ~4 heads
  // tall. Each bone is its own part, built with its joint at the origin.
  // v0.83.2 round-1 review numbers: belt ~0.42H (was 0.34H), stance + shoulders wider, coat to mid-shin
  var SK = { thigh: 0.315, shin: 0.3, upper: 0.23, fore: 0.22, torso: 0.37, hipW: 0.105, shW: 0.25, waist: 0.06, tail: 0.43, headDrop: 0.04 };
  function buildHeroSkel() {
    var thigh = new Soup(), shin = new Soup(), torso = new Soup(), head = new Soup(), tails = new Soup(), lens = new Soup();
    var upper = new Soup(), foreL = new Soup(), foreR = new Soup(), sd;
    // ---- legs: thigh (hip -> knee), shin + shoe (knee -> floor)
    thigh.box(0.155, SK.thigh, 0.165, DC.jeans, [0, -SK.thigh / 2, 0]);
    thigh.box(0.16, 0.05, 0.17, DC.jeansS, [0, -SK.thigh + 0.02, 0]);                 // knee
    shin.box(0.14, SK.shin - 0.07, 0.15, DC.jeans, [0, -(SK.shin - 0.07) / 2, 0]);
    shin.box(0.15, 0.04, 0.16, DC.jeansS, [0, -SK.shin + 0.085, 0]);                 // jean cuff
    shin.box(0.175, 0.1, 0.23, DC.shoe, [0, -SK.shin + 0.05, 0.04]);
    shin.box(0.18, 0.025, 0.24, '#2a1a0e', [0, -SK.shin + 0.012, 0.04]);             // sole
    shin.box(0.16, 0.05, 0.06, '#5a3a20', [0, -SK.shin + 0.075, 0.14]);              // toe
    // ---- torso (origin = hips): belt, shirt, open coat with tails, collar
    var T = SK.torso, tw = 0.42, td = 0.23;
    torso.box(0.33, 0.07, 0.2, '#2c2430', [0, 0.02, 0]);                               // belt
    torso.box(0.06, 0.05, 0.03, '#c9a032', [0, 0.02, 0.105]);                          // buckle
    torso.box(tw - 0.05, T - 0.04, td - 0.03, DC.shirt, [0, T / 2 + 0.02, 0]);
    torso.box(0.15, 0.08, 0.05, '#101219', [0, T * 0.55, 0.105]);                      // chest pouch
    torso.box(0.03, T * 0.9, 0.02, '#101219', [0.05, T * 0.5, 0.11], [0, 0, 0.35]);     // strap
    // the coat ABOVE the waist rides the torso; the TAILS below it are their
    // own part, hinged at the waist and swung by springs (secondary motion)
    var W0 = SK.waist, UH = T + 0.02 - W0, TL = SK.tail;
    for (sd = -1; sd <= 1; sd += 2) {
      torso.box(0.125, UH, 0.035, DC.coat, [sd * 0.13, W0 + UH / 2, td / 2 + 0.01]);
      torso.box(0.035, UH, td + 0.02, DC.coat, [sd * (tw / 2 + 0.01), W0 + UH / 2, 0]);
      torso.box(0.085, 0.2, 0.04, DC.coatS, [sd * 0.09, T - 0.08, td / 2 + 0.03], [0, 0, sd * 0.38]);     // lapels
      torso.box(0.016, UH * 0.75, 0.04, '#3a4256', [sd * 0.05, W0 + UH * 0.37, td / 2 + 0.02]);            // lining
      torso.box(0.075, 0.07, 0.03, DC.coatS, [sd * 0.135, T * 0.3, td / 2 + 0.03]);                       // pockets
      torso.box(0.12, 0.07, 0.24, DC.coat, [sd * (tw / 2 - 0.03), T - 0.01, 0]);                          // shoulder pads
      // tails (origin = waist hinge): front flaps open a little, sides kick out
      // A-line: the front flaps part into a V (review: 0.06H gap -> 0.14H at the hem), sides flare ~8-11 deg
      tails.box(0.15, TL, 0.035, DC.coat, [sd * 0.13, -TL / 2, td / 2 + 0.01], [0.05, 0, sd * 0.17]);
      tails.box(0.018, TL, 0.04, '#3a4256', [sd * 0.06, -TL / 2, td / 2 + 0.015], [0.05, 0, sd * 0.17]);  // lining
      tails.box(0.035, TL, td + 0.04, DC.coat, [sd * (tw / 2 + 0.035), -TL / 2, 0], [0, 0, sd * 0.19]);
      tails.box(0.16, 0.035, 0.045, DC.coatS, [sd * 0.13 + sd * TL * 0.17, -TL + 0.02, td / 2 + 0.03], [0.05, 0, sd * 0.17]); // hem
    }
    torso.box(tw + 0.05, UH, 0.035, DC.coatS, [0, W0 + UH / 2, -td / 2 - 0.01]);
    // the back: a touch longer than the front, swept back ~11 deg (review)
    tails.box(tw + 0.12, TL + 0.03, 0.035, DC.coatS, [0, -(TL + 0.03) / 2, -td / 2 - 0.02], [-0.13, 0, 0]);
    tails.box(0.03, TL * 0.7, 0.02, '#9aa8b4', [0, -TL * 0.65, -td / 2 - 0.07], [-0.13, 0, 0]);    // back vent
    tails.box(tw + 0.13, 0.035, 0.045, '#9aa8b4', [0, -TL - 0.01, -td / 2 - 0.08], [-0.13, 0, 0]); // hem
    torso.box(0.2, 0.06, 0.05, DC.coatS, [0, T + 0.01, -td / 2 + 0.01]);                // collar
    torso.box(0.24, 0.045, 0.025, DC.coatS, [0, 0.15, -td / 2 - 0.035]);              // half-belt
    for (sd = -1; sd <= 1; sd += 2) torso.box(0.03, 0.03, 0.02, '#8b879f', [sd * 0.1, 0.15, -td / 2 - 0.05]);
    torso.box(0.055, 0.05, 0.03, DC.glow, [0.135, T * 0.68, td / 2 + 0.035]);           // badge
    torso.box(0.1, 0.04, 0.09, DC.skin, [0, T + 0.02, 0]);                              // neck (short: head sits on the collar)
    // ---- head (origin = neck top): the angular jaw head from rings
    var HR = [
      { y: 0.0,   rx: 0.045, zf: 0.04, zb: 0.0,  dz: 0.07 },    // chin point
      { y: 0.055, rx: 0.115, zf: 0.1,  zb: 0.04, dz: 0.02 },    // jaw line
      { y: 0.15,  rx: 0.148, zf: 0.125, zb: 0.13 },             // cheekbones
      { y: 0.245, rx: 0.152, zf: 0.125, zb: 0.15 },             // brow
      { y: 0.325, rx: 0.13,  zf: 0.1,  zb: 0.13 },              // crown
      { y: 0.36,  rx: 0.07,  zf: 0.05, zb: 0.07 },
    ];
    head.rings(HR, function (x, y, z) {
      if (z < -0.03 && y > 0.06) return DC.hair;                       // back of the head
      if (Math.abs(x) > 0.115 && y > 0.18 && z < 0.06) return DC.hair;   // sideburns
      return DC.skin;
    }, [0, 0.02, 0]);
    head.box(0.035, 0.06, 0.05, '#e39a62', [0, 0.17, 0.15], [-0.35, 0, 0]);            // nose
    head.box(0.24, 0.025, 0.03, '#d98f58', [0, 0.235, 0.13]);                          // brow ridge
    for (sd = -1; sd <= 1; sd += 2) {
      var gx = sd * 0.062, gy = 0.2;
      head.box(0.11, 0.08, 0.02, DC.frame, [gx, gy, 0.142]);
      head.box(0.026, 0.03, 0.024, '#1b1f2b', [gx + sd * 0.006, gy - 0.004, 0.14]);
      head.box(0.02, 0.016, 0.1, DC.frame, [sd * 0.143, gy + 0.012, 0.09]);           // arms of the glasses
      head.box(0.035, 0.07, 0.05, DC.skin, [sd * 0.155, 0.17, 0.0]);                   // ears
    }
    head.box(0.035, 0.012, 0.02, DC.frame, [0, 0.212, 0.148]);                          // bridge
    head.box(0.085, 0.022, 0.02, '#7a3b2a', [0.012, 0.085, 0.117], [0, 0, -0.14]);      // grin
    head.box(0.045, 0.012, 0.02, '#f7f4ef', [0.012, 0.09, 0.124], [0, 0, -0.14]);       // teeth
    // the cap, backwards: a faceted dome + the brim out the back
    head.rings([
      { y: 0.27, rx: 0.165, zf: 0.145, zb: 0.165 },
      { y: 0.34, rx: 0.15,  zf: 0.125, zb: 0.15 },
      { y: 0.4,  rx: 0.1,   zf: 0.08,  zb: 0.1 },
    ], function (x, y, z) { return y > 0.36 ? '#5a78a8' : DC.cap; }, [0, 0, 0]);
    head.box(0.24, 0.025, 0.14, DC.cap, [0, 0.275, -0.205]);
    head.box(0.11, 0.06, 0.012, '#f2e6d8', [0, 0.3, -0.162]);                         // strap gap
    head.box(0.04, 0.03, 0.04, DC.coatS, [0, 0.41, 0]);
    // a touch bigger (reads at play range) and 1.22x wider (review: head read narrow)
    for (var hp = 0; hp < head.P.length; hp += 3) { head.P[hp] *= 1.12 * 1.22; head.P[hp + 1] *= 1.12; head.P[hp + 2] *= 1.12 * 1.12; }
    // glowing cyan lenses (review: the concept's bright goggle-glasses): a glow-material part on the head
    for (sd = -1; sd <= 1; sd += 2) lens.box(0.08 * 1.12 * 1.22, 0.052 * 1.12, 0.012, '#7ff3ff', [sd * 0.062 * 1.12 * 1.22, 0.2 * 1.12, 0.142 * 1.12 * 1.12 + 0.016]);
    // ---- arms: upper (shoulder -> elbow), forearm + hand (elbow -> hand)
    upper.box(0.125, SK.upper, 0.135, DC.coat, [0, -SK.upper / 2, 0]);
    upper.box(0.13, 0.045, 0.14, DC.coatS, [0, -SK.upper + 0.01, 0]);                 // elbow crease
    function fore(S, gun) {
      S.box(0.13, SK.fore - 0.03, 0.135, DC.coat, [0, -(SK.fore - 0.03) / 2, 0]);
      S.box(0.15, 0.05, 0.15, DC.coatS, [0, -SK.fore + 0.03, 0]);                     // cuff (wider: review)
      S.box(0.09, 0.09, 0.095, DC.skin, [0, -SK.fore - 0.035, 0]);                     // hand
      S.box(0.03, 0.05, 0.035, DC.skin, [0.045, -SK.fore - 0.02, 0.04]);               // thumb
      if (gun) {
        // ray gun along the forearm line, so an aimed arm points it ahead
        S.box(0.065, 0.2, 0.08, DC.gun, [0, -SK.fore - 0.12, 0.02]);
        S.box(0.08, 0.05, 0.09, DC.glow, [0, -SK.fore - 0.235, 0.02]);
        S.box(0.05, 0.07, 0.06, DC.frame, [0, -SK.fore - 0.06, -0.06]);                 // grip
      }
    }
    fore(foreL, false); fore(foreR, true);
    var hipY = SK.thigh + SK.shin;
    return { thigh: thigh, shin: shin, torso: torso, head: head, upper: upper, foreL: foreL, foreR: foreR, tails: tails, lens: lens,
      hipY: hipY, h: hipY + T + 0.07 - SK.headDrop + 0.43 * 1.12 };
  }

  PC3.Models = function (sc) {
    scene = sc;
    var M = mats(sc);
    this.mats = M;
    this.snack = {};
    for (var k in BUILD) {
      var d = BUILD[k]();
      var m = { h: d.h, hips: d.hips, shoulders: d.shoulders || null,
        body: new PC3.Inst(d.body.mesh('m_' + k, M.lit), k === 'frank' ? 4 : 128),
        leg: new PC3.Inst(d.leg.mesh('m_' + k + '_leg', M.lit), k === 'frank' ? 8 : 256),
        arm: d.arm ? new PC3.Inst(d.arm.mesh('m_' + k + '_arm', M.lit), 8) : null };
      this.snack[k] = m;
    }
    this.hero = {};
    // the BLENDER-built Danny (assets/art3d/danny_sculpt.js, scratch
    // danny_bpy.py): skin-modifier limbs, subdivided then decimated facets
    var DS = PC.DANNY_SCULPT;
    if (DS && !HERO_STYLES.sculpt) HERO_STYLES.sculpt = { label: 'BLENDER', data: true };
    if (DS) {
      var hsb = { h: DS.h, hipY: DS.hipY, hips: DS.hips, neck: DS.neck, shoulders: DS.shoulders };
      for (var pn in DS.parts) {
        var Sd = new Soup(), part = DS.parts[pn];
        Sd.P = part.p;
        for (var ti = 0; ti < part.c.length; ti++) {
          var rgb = hexRGB(DS.pal[part.c[ti]]);
          for (var vi = 0; vi < 3; vi++) Sd.C.push(rgb[0], rgb[1], rgb[2], 1);
        }
        hsb[pn] = new PC3.Inst(Sd.mesh('hero_sculpt_' + pn, M.lit), 4);
      }
      this.hero.sculpt = hsb;
    }
    var hz = buildHeroSkel(), hh2 = { skel: true, h: hz.h, hipY: hz.hipY };
    ['thigh', 'shin', 'torso', 'head', 'upper', 'foreL', 'foreR', 'tails', 'lens'].forEach(function (part) {
      hh2[part] = new PC3.Inst(hz[part].mesh('hero2_' + part, part === 'lens' ? M.glow : M.lit), 4);
    });
    this.hero.hero = hh2;
    if (!HERO_STYLES.hero) HERO_STYLES.hero = { label: 'HERO', data: true };
    for (var hk in HERO_STYLES) {
      if (HERO_STYLES[hk].data) continue;
      var hb = buildHero(HERO_STYLES[hk]), hs = { h: hb.h, hipY: hb.hipY, hips: hb.hips, neck: hb.neck, shoulders: hb.shoulders };
      ['leg', 'torso', 'head', 'armL', 'armR'].forEach(function (part) {
        hs[part] = new PC3.Inst(hb[part].mesh('hero_' + hk + '_' + part, M.lit), 4);
      });
      this.hero[hk] = hs;
    }
    this.set = {};
    for (var s in SIMPLE) {
      var S = new Soup();
      SIMPLE[s](S);
      var inst = new PC3.Inst(S.mesh('m_' + s, GLOWY[s] ? M.glow : GEMMY[s] ? M.gem : M.lit), STATIC[s] ? 256 : 64);
      if (STATIC[s]) inst.static = true;
      this.set[s] = inst;
    }
  };

  // draw a snack: world px (x, y), altitude (units), facing yaw, scale,
  // walk phase, tint, squash (0..1 for the pop when it goes down)
  var U = 32;
  PC3.Models.prototype.snackDraw = function (key, x, y, alt, yaw, sc, ph, moving, col, squash) {
    var m = this.snack[key];
    if (!m) return;
    var X = x / U, Z = -y / U, sw = Math.sin(ph) * 0.65 * moving, bob = Math.abs(Math.sin(ph)) * 0.05 * m.h * moving;
    var roll = Math.sin(ph) * 0.1 * moving, sq = squash || 0;
    var sy = sc * (1 - sq * 0.75), sxz = sc * (1 + sq * 0.5);
    m.body.add(X, alt + bob * sc, Z, yaw, 0, roll, [sxz, sy, sxz], col);
    if (sq > 0.3) return;
    var c = Math.cos(yaw), s = Math.sin(yaw);
    for (var i = 0; i < m.hips.length; i++) {
      var hp = m.hips[i], hx = hp[0] * sc, hz = hp[2] * sc;
      m.leg.add(X + hx * c + hz * s, alt + hp[1] * sc + bob * sc * 0.4, Z - hx * s + hz * c, yaw, i ? sw : -sw, 0, sc, col);
    }
    if (m.arm) {
      for (var j = 0; j < m.shoulders.length; j++) {
        var sp = m.shoulders[j], ax = sp[0] * sc, az = sp[2] * sc;
        m.arm.add(X + ax * c + az * s, alt + sp[1] * sc + bob * sc, Z - ax * s + az * c, yaw, j ? -sw * 0.8 : sw * 0.8, (j ? -1 : 1) * 0.35, sc, col);
      }
    }
  };
  PC3.Models.prototype.draw = function (key, X, Y, Z, yaw, pitch, roll, s, col) {
    this.set[key].add(X, Y, Z, yaw, pitch, roll, s, col);
  };
  // DANNY: X, Y, Z in units (feet), yaw, pose = { ph: walk phase, mv: 0..1,
  // air: 0..1 (hop), aim: 0..1 (gun arm up), t: clock }, hU = height
  var _R = new BABYLON.Matrix(), _L = new BABYLON.Matrix(), _W = new BABYLON.Matrix(), _hq = new BABYLON.Quaternion();
  var _one = new V3(1, 1, 1), _hv = new V3(), _hs = new V3();
  function local(px, py, pz, pitch, roll, out) {
    BABYLON.Quaternion.RotationYawPitchRollToRef(0, pitch, roll, _hq);
    _hv.set(px, py, pz);
    BABYLON.Matrix.ComposeToRef(_one, _hq, _hv, out);
    return out;
  }
  var _E = new BABYLON.Matrix(), _W2 = new BABYLON.Matrix(), _L2 = new BABYLON.Matrix();
  // the jointed HERO: chains hips > knee, shoulder > elbow
  PC3.Models.prototype.heroSkelDraw = function (m, X, Y, Z, yaw, pose, hU, col) {
    var sc = hU / m.h, mv = pose.mv, air = pose.air || 0, ph = pose.ph, i;
    var bob = Math.abs(Math.cos(ph)) * 0.045 * mv + Math.sin(pose.t * 2.2) * 0.006 - air * 0.0;
    var lean = 0.16 * mv;
    BABYLON.Quaternion.RotationYawPitchRollToRef(yaw, lean, Math.sin(ph) * 0.045 * mv, _hq);
    _hs.set(sc, sc, sc);
    _hv.set(X, Y + (m.hipY + bob - air * 0.06) * sc, Z);
    BABYLON.Matrix.ComposeToRef(_hs, _hq, _hv, _R);
    m.torso.addMatrix(_R, col);
    // coat tails: the spring sim's pitch / roll (PC3.CoatSim), flared with speed
    var cs = pose.coat || { pitch: 0.12 * mv, roll: 0, flare: 0 };
    BABYLON.Quaternion.RotationYawPitchRollToRef(0, cs.pitch - lean, cs.roll, _hq);
    _hv.set(0, SK.waist, 0); _hs.set(1 + cs.flare * 0.35, 1, 1 + cs.flare * 0.2);
    BABYLON.Matrix.ComposeToRef(_hs, _hq, _hv, _L);
    _L.multiplyToRef(_R, _W); m.tails.addMatrix(_W, col);
    local(0, SK.torso + 0.07 - SK.headDrop, 0, -lean * 0.6 + Math.sin(ph * 2) * 0.03 * mv, 0, _L);
    _L.multiplyToRef(_R, _W); m.head.addMatrix(_W, col); m.lens.addMatrix(_W, null);
    // legs: thigh swings, the knee folds as the foot comes through
    for (i = 0; i < 2; i++) {
      var sg = i ? 1 : -1, lph = ph + (i ? Math.PI : 0), sw = Math.sin(lph) * mv;
      var hipP = (sw * 0.75 - lean) * (1 - air) + air * (i ? -1.15 : -0.35);
      var knee = (0.12 + 1.0 * Math.max(0, Math.cos(lph))) * mv * (1 - air) + air * (i ? 1.6 : 0.7) + 0.05;
      local(sg * SK.hipW, 0, 0, hipP, 0, _L);
      _L.multiplyToRef(_R, _W); m.thigh.addMatrix(_W, col);
      local(0, -SK.thigh, 0, knee, 0, _L2);
      _L2.multiplyToRef(_W, _W2); m.shin.addMatrix(_W2, col);
    }
    // arms: left swings with a soft elbow; right holds the ray gun out
    var swL = Math.sin(ph + Math.PI) * mv;
    local(-SK.shW, SK.torso - 0.06, 0, (swL * 0.65 - lean * 0.5) * (1 - air) - air * 0.5, -0.1 - air * 0.8, _L);
    _L.multiplyToRef(_R, _W); m.upper.addMatrix(_W, col);
    local(0, -SK.upper, 0, -0.35 - 0.45 * Math.max(0, -swL) - air * 0.6, 0, _L2);
    _L2.multiplyToRef(_W, _W2); m.foreL.addMatrix(_W2, col);
    var aim = pose.aim === undefined ? 1 : pose.aim;
    local(SK.shW, SK.torso - 0.06, 0, -0.95 * aim - lean + Math.sin(ph) * 0.05 * mv, 0.12 + air * 0.4, _L);
    _L.multiplyToRef(_R, _W); m.upper.addMatrix(_W, col);
    local(0, -SK.upper, 0, -0.55 * aim, 0, _L2);
    _L2.multiplyToRef(_W, _W2); m.foreR.addMatrix(_W2, col);
  };
  // ---- coat tails secondary motion. Method from droppedoutofcontext /
  // claude-3d-character-skill (MIT) "motion recipes": springs derived from a
  // frequency and damping ratio, k = (2 pi f)^2, d = 2 zeta sqrt(k); fixed
  // 1/120 s substeps through an accumulator capped at 8 (no catch-up burst
  // after a hitch); inputs are relative to the support (Danny), so running
  // does not pin the coat back like a gale; soft limits, not walls.
  PC3.CoatSim = function () {
    var f = 1.6, z = 0.38, k = Math.pow(2 * Math.PI * f, 2);   // review: 0.45 -> 0.38 so a stop swings past rest
    this.k = k; this.d = 2 * z * Math.sqrt(k);
    this.p = 0; this.pv = 0; this.r = 0; this.rv = 0; this.fl = 0; this.flv = 0;
    this.acc = 0; this.lastV = 0; this.lastYaw = null; this.turn = 0; this.accS = 0;
  };
  function soft(x, max) { var a = Math.abs(x), s0 = max * 0.7; if (a <= s0) return x; var t = s0 + (max - s0) * (1 - Math.exp(-(a - s0) / (max - s0))); return x < 0 ? -t : t; }
  // speed in units/s, yaw of the body, vertical velocity (units/s)
  PC3.CoatSim.prototype.step = function (dt, speed, yaw, vy) {
    var H = 1 / 120;
    if (this.lastYaw === null) this.lastYaw = yaw;
    var dy = yaw - this.lastYaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
    this.lastYaw = yaw;
    var turnRate = dt > 0 ? dy / dt : 0;
    this.turn += (turnRate - this.turn) * Math.min(1, dt * 6);
    var accel = dt > 0 ? (speed - this.lastV) / dt : 0; this.lastV = speed;
    // a start / stop is one frame of huge acceleration: spread it over ~0.15 s, keep its size
    this.accS += (accel - this.accS) * Math.min(1, dt * 7);
    // targets: trail back with speed, kick on starts/stops, swing out on turns, lift on a hop
    var tp = 0.06 + speed * 0.045 + Math.max(-0.13, Math.min(0.12, this.accS * 0.02)) + (vy < -1 ? Math.min(0.3, -vy * 0.03) : 0);
    var tr = Math.max(-0.3, Math.min(0.3, -this.turn * 0.045));                   // review: ~0.2 rad on a sharp turn
    var tf = Math.min(1, speed / 6) * 0.45 + (Math.abs(vy) > 1 ? 0.3 : 0);        // review: hop flare read as a board
    this.acc = Math.min(this.acc + dt, 8 * H);
    while (this.acc >= H) {
      this.acc -= H;
      this.pv += ((tp - this.p) * this.k - this.pv * this.d) * H; this.p += this.pv * H;
      this.rv += ((tr - this.r) * this.k - this.rv * this.d) * H; this.r += this.rv * H;
      this.flv += ((tf - this.fl) * this.k * 0.6 - this.flv * this.d) * H; this.fl += this.flv * H;
    }
    return { pitch: soft(this.p, 0.75), roll: soft(this.r, 0.45), flare: Math.max(0, Math.min(1, this.fl)) };
  };

  PC3.Models.prototype.heroDraw = function (style, X, Y, Z, yaw, pose, hU, col) {
    var m = this.hero[style];
    if (!m) return;
    if (m.skel) return this.heroSkelDraw(m, X, Y, Z, yaw, pose, hU, col);
    var sc = hU / m.h, sw = Math.sin(pose.ph) * pose.mv, air = pose.air || 0;
    var bob = Math.abs(Math.cos(pose.ph)) * 0.05 * pose.mv + Math.sin(pose.t * 2.2) * 0.008;
    var lean = 0.14 * pose.mv;
    // root: hips, scaled, leaned into the run, turned to face
    BABYLON.Quaternion.RotationYawPitchRollToRef(yaw, lean, Math.sin(pose.ph) * 0.05 * pose.mv, _hq);
    _hs.set(sc, sc, sc);
    _hv.set(X, Y + (m.hipY + bob) * sc, Z);
    BABYLON.Matrix.ComposeToRef(_hs, _hq, _hv, _R);
    m.torso.addMatrix(_R, col);
    // head: a little counter-bob and a nod with the step
    local(m.neck[0], m.neck[1], m.neck[2], -lean * 0.6 + Math.sin(pose.ph * 2) * 0.03 * pose.mv, 0, _L);
    _L.multiplyToRef(_R, _W); m.head.addMatrix(_W, col);
    // legs swing; in the air one tucks up
    for (var i = 0; i < 2; i++) {
      var hp = m.hips[i], sgn = i ? 1 : -1;
      var lp = (sgn * sw * 0.8) * (1 - air) + air * (i ? -0.9 : 0.35) - lean;
      local(hp[0], hp[1], hp[2], lp, 0, _L);
      _L.multiplyToRef(_R, _W); m.leg.addMatrix(_W, col);
    }
    // left arm swings against the legs; right arm holds the gun up and out
    var sL = m.shoulders[0], sR = m.shoulders[1];
    local(sL[0], sL[1], sL[2], (sw * 0.7) * (1 - air) - air * 0.4 - lean * 0.5, -0.12 - air * 0.9, _L);
    _L.multiplyToRef(_R, _W); m.armL.addMatrix(_W, col);
    var aim = pose.aim === undefined ? 1 : pose.aim;
    local(sR[0], sR[1], sR[2], -1.35 * aim + (-sw * 0.6) * (1 - aim) - lean + Math.sin(pose.ph) * 0.06 * pose.mv, 0.08 + air * 0.5, _L);
    _L.multiplyToRef(_R, _W); m.armR.addMatrix(_W, col);
  };

  // the world-px angle (y down) -> yaw for a +Z-facing model
  PC3.yawOf = function (ang) { return Math.atan2(Math.cos(ang), -Math.sin(ang)); };
})();
