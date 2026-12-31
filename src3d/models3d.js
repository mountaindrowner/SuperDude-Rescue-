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
  var V3 = BABYLON.Vector3;
  var scene = null;
  function hexRGB(h) {
    var c = BABYLON.Color3.FromHexString(h), d = PC3.dayModelRGB && PC3.dayModelRGB(c.r, c.g, c.b);   // v0.91.0 daylight
    return d || [c.r, c.g, c.b];
  }

  // a per-facet colour wobble (+-amt) from a hash of the facet's centre
  function mottle(hex, amt) {
    var c = BABYLON.Color3.FromHexString(hex);
    return function (x, y, z) {
      var h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; h -= Math.floor(h);
      var k = 1 + (h - 0.5) * 2 * amt;
      return new BABYLON.Color3(Math.min(1, c.r * k), Math.min(1, c.g * k), Math.min(1, c.b * k)).toHexString();
    };
  }

  // ---- a flat triangle soup: every face gets its own vertices + colour ----
  // v0.99.32 PIXEL TEXTURE (Megabonk's mix: low-poly shapes with pixels you
  // can see). Every face also gets UVs, box-projected along its main axis in
  // model units x TEX.den texels per unit, into one small tiling grain
  // texture (PC3.pixelGrain) that the lit material multiplies in. Tiny bits
  // (eyes, teeth, rivets) and near-black faces map to one flat texel so faces
  // stay clean. Vertex colours are lifted by 1 / TEX.base so a flat face keeps
  // its exact colour and the grain only adds light and dark pixels.
  var TEX = { size: 64, base: 0.9, den: 16, tiny: 0.13, on: !/[?&]grain=0/.test(location.search) };   // ?grain=0: the old flat colours
  var DEN = TEX.den;                       // texels per model unit for the soup being built (bosses: x their draw scale)
  function Soup() { this.P = []; this.C = []; this.U = []; }
  var _v = new V3();
  var FLAT_UV = 0.5 / 64;
  // a colour's numbers and its "is it dark" (eyes, mouths, tyres stay ungraded) are worked out once per colour
  var _rgbOf = {}, _darkOf = {};
  function rgbOf(hex) { return _rgbOf[hex] || (_rgbOf[hex] = hexRGB(hex)); }
  function dark(hex) { var d = _darkOf[hex]; if (d === undefined) { var c = BABYLON.Color3.FromHexString(hex); d = _darkOf[hex] = c.r * 0.3 + c.g * 0.59 + c.b * 0.11 < 0.16; } return d; }
  // add a primitive: its points + triangles (straight from the engine's shape maths), placed by o.p / o.r / o.s
  // exactly as a mesh would be, coloured with a hex or a function(cx, cy, cz) -> hex per triangle. k scales the
  // points first (a ball is the unit ball times its radius).
  // v1.0.8: a primitive used to be a real mesh, made on the graphics card and thrown away again, about 5,000
  // times while the game started. The numbers that come out are the same, bit for bit.
  var _pq = new BABYLON.Quaternion(), _pm = new BABYLON.Matrix(), _ps = new V3(), _pt = new V3(), _all = [];
  Soup.prototype.add = function (vd, col, o, k) {
    var p = o && o.p, r = o && o.r, s = o && o.s;
    _pt.set(p ? p[0] : 0, p ? p[1] : 0, p ? p[2] : 0);
    _ps.set(s ? s[0] : 1, s ? s[1] : 1, s ? s[2] : 1);
    BABYLON.Quaternion.RotationYawPitchRollToRef(r ? r[1] : 0, r ? r[0] : 0, r ? r[2] : 0, _pq);
    BABYLON.Matrix.ComposeToRef(_ps, _pq, _pt, _pm);
    var pos = vd.positions, ind = vd.indices, all = _all, n = pos.length, vi, t, i;
    var fixed = typeof col === 'string' ? rgbOf(col) : null, fixedDark = typeof col === 'string' && dark(col);
    // the primitive's size: a tiny part gets no grain
    var lx = 1e9, ly = 1e9, lz = 1e9, hx = -1e9, hy = -1e9, hz = -1e9;
    all.length = n;
    for (vi = 0; vi < n; vi += 3) {
      if (k === undefined) V3.TransformCoordinatesFromFloatsToRef(pos[vi], pos[vi + 1], pos[vi + 2], _pm, _v);
      else V3.TransformCoordinatesFromFloatsToRef(pos[vi] * k, pos[vi + 1] * k, pos[vi + 2] * k, _pm, _v);
      all[vi] = _v.x; all[vi + 1] = _v.y; all[vi + 2] = _v.z;
      if (_v.x < lx) lx = _v.x; if (_v.y < ly) ly = _v.y; if (_v.z < lz) lz = _v.z;
      if (_v.x > hx) hx = _v.x; if (_v.y > hy) hy = _v.y; if (_v.z > hz) hz = _v.z;
    }
    var tiny = Math.max(hx - lx, hy - ly, hz - lz) * DEN < TEX.tiny * TEX.den, sc = DEN / TEX.size;
    var P = this.P, C = this.C, U = this.U;
    for (t = 0; t < ind.length; t += 3) {
      i = ind[t] * 3; var x0 = all[i], y0 = all[i + 1], z0 = all[i + 2];
      i = ind[t + 1] * 3; var x1 = all[i], y1 = all[i + 1], z1 = all[i + 2];
      i = ind[t + 2] * 3; var x2 = all[i], y2 = all[i + 1], z2 = all[i + 2];
      var hex = fixed ? null : col((x0 + x1 + x2) / 3, (y0 + y1 + y2) / 3, (z0 + z1 + z2) / 3);
      var rgb = fixed || rgbOf(hex);
      P.push(x0, y0, z0, x1, y1, z1, x2, y2, z2);
      C.push(rgb[0], rgb[1], rgb[2], 1, rgb[0], rgb[1], rgb[2], 1, rgb[0], rgb[1], rgb[2], 1);
      // UVs: project along the face normal's main axis
      var ax = x1 - x0, ay = y1 - y0, az = z1 - z0, bx = x2 - x0, by = y2 - y0, bz = z2 - z0;
      var nx = Math.abs(ay * bz - az * by), ny = Math.abs(az * bx - ax * bz), nz = Math.abs(ax * by - ay * bx);
      if (tiny || (fixed ? fixedDark : dark(hex))) U.push(FLAT_UV, FLAT_UV, FLAT_UV, FLAT_UV, FLAT_UV, FLAT_UV);
      else if (nx >= ny && nx >= nz) U.push(z0 * sc, y0 * sc, z1 * sc, y1 * sc, z2 * sc, y2 * sc);
      else if (ny >= nz) U.push(x0 * sc, z0 * sc, x1 * sc, z1 * sc, x2 * sc, z2 * sc);
      else U.push(x0 * sc, y0 * sc, x1 * sc, y1 * sc, x2 * sc, y2 * sc);
    }
    return this;
  };
  var VD = BABYLON.VertexData, _ico = {}, _tf = {};
  // the unit ball of each fineness, made once (every ball is it times a radius)
  function ico(sub) { return _ico[sub] || (_ico[sub] = VD.CreateIcoSphere({ radius: 1, subdivisions: sub, flat: true })); }
  function place(p, r, s) { _tf.p = p; _tf.r = r; _tf.s = s; return _tf; }
  Soup.prototype.box = function (w, h, d, col, p, r) { return this.add(VD.CreateBox({ width: w, height: h, depth: d }), col, place(p, r)); };
  // v0.99.9 HD: rounder silhouettes at 1080 (still flat-shaded low poly).
  // Spheres go from 20 to 80 facets, round cylinders + rings get ~1.5x the
  // sides; tiny bits (eye shines, rivets) and 6-sided crystals stay as built.
  function hi() { return !(PC3.quality && PC3.quality() === 'retro'); }
  function sides(n, size) { return hi() && n >= 8 && size >= 0.2 ? Math.max(12, Math.round(n * 1.5)) : n; }
  Soup.prototype.cyl = function (dt, db, h, n, col, p, r, s) { return this.add(VD.CreateCylinder({ diameterTop: dt, diameterBottom: db, height: h, tessellation: sides(n, Math.max(dt, db)) }), col, place(p, r, s)); };
  Soup.prototype.ball = function (rad, col, p, s) { return this.add(ico(hi() && rad >= 0.12 ? 2 : 1), col, place(p, undefined, s), rad); };
  // a 20-sided ball that can be turned (builds3d's boulders: a ball is 80 sides)
  Soup.prototype.rock = function (rad, col, p, r, s) { return this.add(ico(1), col, place(p, r, s), rad); };
  // v1.0.9 a TURNED shape (a sausage, a boot, a barrel): prof = [[radius, y], ...] from the bottom up, n sides, one
  // smooth outline (a stack of cylinders and balls always showed its seams)
  Soup.prototype.lathe = function (prof, n, col, p, r, s) {
    var pos = [], ind = [], N = hi() ? Math.round(n * 1.5) : n, i, j, a, q;
    for (j = 0; j < prof.length; j++) for (i = 0; i < N; i++) { a = (i + 0.5) / N * Math.PI * 2; pos.push(Math.sin(a) * prof[j][0], prof[j][1], Math.cos(a) * prof[j][0]); }
    for (j = 0; j < prof.length - 1; j++) for (i = 0; i < N; i++) {
      a = j * N + i; q = j * N + (i + 1) % N;
      if (prof[j][0] > 0) ind.push(a, a + N, q);
      if (prof[j + 1][0] > 0) ind.push(q, a + N, q + N);
    }
    return this.add({ positions: pos, indices: ind }, col, place(p, r, s));
  };
  Soup.prototype.torus = function (d, th, n, col, p, r, s) { return this.add(VD.CreateTorus({ diameter: d, thickness: th, tessellation: sides(n, d) }), col, place(p, r, s)); };
  Soup.prototype.gem = function (size, col, p, s) { return this.add(VD.CreatePolyhedron({ type: 1, size: size }), col, place(p, undefined, s)); };
  Soup.prototype.mesh = function (name, mat) {
    var m = new BABYLON.Mesh(name, scene), vd = new BABYLON.VertexData(), n = this.P.length / 3, ind = n < 65536 ? new Uint16Array(n) : new Uint32Array(n);
    for (var i = 0; i < n; i++) ind[i] = i;
    // v1.0.4 packed numbers, not JS lists: every model of the game is held in half the memory
    var C = new Float32Array(this.C), P = new Float32Array(this.P), NN = new Float32Array(n * 3);
    if (mat && mat.diffuseTexture && mat.diffuseTexture === PC3.pixelGrain) {    // lift so the flat texel gives the exact colour
      for (var c = 0; c < C.length; c++) if (c % 4 !== 3) C[c] /= TEX.base;
    }
    vd.positions = P; vd.colors = C; vd.uvs = new Float32Array(this.U); vd.indices = ind;
    BABYLON.VertexData.ComputeNormals(P, ind, NN); vd.normals = NN;
    vd.applyToMesh(m);
    m.material = mat;
    m.isPickable = false;
    return m;
  };

  // ---- VIEW CULLING (v0.99.41, Mark: "only renders what's in your field of view
  // plus like 10%") ---------------------------------------------------------------
  // The ground + buildings are separate meshes, so Babylon culls them already.
  // Every thin-instance set (props, snacks, pickups, shots) is ONE mesh that
  // must always draw, so we cull its copies ourselves: a copy is drawn only if
  // its bounding sphere, grown by 12% of its distance (the margin), touches the
  // camera's view. Per-frame sets test at add(); street props + flat pictures
  // are re-filtered when the camera moves or turns. ?cull=0 turns it off.
  var CULL = PC3.Cull = { on: !/[?&]cull=0/.test(location.search), planes: null, x: 0, y: 0, z: 0, moved: true, _p: null, _f: null };
  CULL.update = function () {
    var cam = PC3.cam;
    if (!cam || !CULL.on) { CULL.planes = null; return; }
    var tm = cam.getTransformationMatrix();
    if (!CULL.planes) CULL.planes = BABYLON.Frustum.GetPlanes(tm); else BABYLON.Frustum.GetPlanesToRef(tm, CULL.planes);
    var p = cam.globalPosition, f = cam.getDirection(BABYLON.Axis.Z);
    CULL.x = p.x; CULL.y = p.y; CULL.z = p.z;
    CULL.moved = !CULL._p || Math.abs(p.x - CULL._p[0]) + Math.abs(p.y - CULL._p[1]) + Math.abs(p.z - CULL._p[2]) > 0.35 ||
      Math.abs(f.x - CULL._f[0]) + Math.abs(f.y - CULL._f[1]) + Math.abs(f.z - CULL._f[2]) > 0.012;
    if (CULL.moved) { CULL._p = [p.x, p.y, p.z]; CULL._f = [f.x, f.y, f.z]; }
  };
  CULL.sees = function (x, y, z, r) {
    var P = CULL.planes;
    if (!P) return true;
    var dx = x - CULL.x, dy = y - CULL.y, dz = z - CULL.z, rr = r + 0.5 + Math.sqrt(dx * dx + dy * dy + dz * dz) * 0.12;
    for (var i = 0; i < 6; i++) { var q = P[i]; if (q.normal.x * x + q.normal.y * y + q.normal.z * z + q.d <= -rr) return false; }
    return true;
  };
  CULL.stats = { drawn: 0, skipped: 0 };

  // ---- thin-instance sets: immediate mode, refilled every frame ----------
  var _q = new BABYLON.Quaternion(), _m = new BABYLON.Matrix(), _s = new V3(), _t = new V3();
  PC3.Inst = function (mesh, cap) {
    this.mesh = mesh; this.cap = PC3.phone && PC3.phone() ? Math.min(16, cap || 64) : cap || 64; this.n = 0;      // v1.0.5 a phone starts small (it grows by itself)
    var bs = mesh.getBoundingInfo().boundingSphere;
    this.topY = mesh.getBoundingInfo().boundingBox.maximum.y;
    this.rad = bs.radius + bs.center.length();          // a model's reach from its feet (for culling)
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
    // v0.95.0 TERRAIN: everything rides the ground under it (one height per
    // snack while its parts are drawn, so they never split on a slope)
    if (PC3._gLock !== null && PC3._gLock !== undefined) y += PC3._gLock;
    else if (PC3.groundU) y += PC3.groundU(x, z);
    if (!this.static && CULL.planes && this.cull !== false) {
      var ms = typeof s === 'number' ? s : Math.max(s[0], s[1], s[2]);
      if (!CULL.sees(x, y, z, this.rad * ms)) { CULL.stats.skipped++; return; }
    }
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
    if (this.static) return;                              // static sets draw from their culled copy (VM / VK)
    this.mesh.thinInstanceSetBuffer('matrix', this.M, 16, false);
    this.mesh.thinInstanceSetBuffer('color', this.K, 4, false);
  };
  // a static set: copy only the copies in view into the buffers the GPU draws
  PC3.Inst.prototype.cullStatic = function () {
    if (!this.VM || this.VM.length < this.cap * 16) {
      this.VM = new Float32Array(this.cap * 16); this.VK = new Float32Array(this.cap * 4);
      this.mesh.thinInstanceSetBuffer('matrix', this.VM, 16, false);
      this.mesh.thinInstanceSetBuffer('color', this.VK, 4, false);
    }
    var M = this.M, K = this.K, VM = this.VM, VK = this.VK, v = 0, all = !CULL.planes;
    // v0.99.84 a tall thin thing (a lamp, a floodlight) standing right between the camera and you steps out of the picture
    var ST = this.stepsAside && !all && PC3.game && PC3.game.px !== undefined, hx = 0, hz = 0, hl = 1;
    if (ST) { hx = PC3.game.px / 32 - CULL.x; hz = -PC3.game.py / 32 - CULL.z; hl = Math.sqrt(hx * hx + hz * hz) || 1; hx /= hl; hz /= hl; }
    for (var i = 0; i < this.n; i++) {
      var o = i * 16;
      if (!all) {
        var sc = Math.max(Math.abs(M[o]) + Math.abs(M[o + 1]) + Math.abs(M[o + 2]), Math.abs(M[o + 4]) + Math.abs(M[o + 5]) + Math.abs(M[o + 6]), Math.abs(M[o + 8]) + Math.abs(M[o + 9]) + Math.abs(M[o + 10]));
        if (!CULL.sees(M[o + 12], M[o + 13], M[o + 14], this.rad * sc)) continue;
        if (this.boxAside) { var bdx = Math.abs(M[o + 12] - CULL.x), bdz = Math.abs(M[o + 14] - CULL.z); if (bdx < (Math.abs(M[o]) + Math.abs(M[o + 8])) / 2 + 0.35 && bdz < (Math.abs(M[o + 2]) + Math.abs(M[o + 10])) / 2 + 0.35 && CULL.y < M[o + 13] + Math.abs(M[o + 5]) * this.topY + 0.3) continue; }      // v0.99.87 the camera is inside this building: leave it out
        if (ST) { var ax = M[o + 12] - CULL.x, az = M[o + 14] - CULL.z, al = ax * hx + az * hz; if (al > -1 && al < hl - 0.7 && Math.abs(ax * hz - az * hx) < 0.9 + (1 - al / hl) * 2.2) continue; }
      }
      if (v !== i) { VM.set(M.subarray(o, o + 16), v * 16); VK.set(K.subarray(i * 4, i * 4 + 4), v * 4); }
      else if (VM !== M) { VM.set(M.subarray(o, o + 16), v * 16); VK.set(K.subarray(i * 4, i * 4 + 4), v * 4); }
      v++;
    }
    this.vis = v;
    this.mesh.thinInstanceCount = v;
    this.mesh.isVisible = v > 0;
    if (v) { this.mesh.thinInstanceBufferUpdated('matrix'); this.mesh.thinInstanceBufferUpdated('color'); }
  };
  PC3.Inst.prototype.end = function () {
    if (this.static) { this.cullStatic(); return; }
    this.mesh.thinInstanceCount = this.n;
    this.mesh.isVisible = this.n > 0;
    if (this.n) { this.mesh.thinInstanceBufferUpdated('matrix'); this.mesh.thinInstanceBufferUpdated('color'); }
  };
  // the per-frame sets (props are static and refilled only when the street changes)
  PC3.Inst.beginFrame = function () { PC3.Inst.all.forEach(function (s) { if (!s.static) s.begin(); }); };
  PC3.Inst.endFrame = function () { PC3.Inst.all.forEach(function (s) { if (!s.static) s.end(); }); };

  // ---- materials ---------------------------------------------------------
  // the pixel grain (v0.99.32): a 64 px tiling tile around TEX.base, hand-pixel
  // style: soft 1 px noise, darker 2x2 dabs, single bright and dark specks.
  // Texel (0, 0) is exactly TEX.base: the flat texel for tiny / dark parts.
  // Mag NEAREST (sharp pixels up close), mipmapped far away (the mean is ~base,
  // so distant models settle to their flat colour instead of shimmering).
  function grainTexture(sc) {
    var N = TEX.size, cv = document.createElement('canvas'); cv.width = cv.height = N;
    var g = cv.getContext('2d'), im = g.createImageData(N, N), d = im.data, v = new Float32Array(N * N);
    function h(x, y, s) { var q = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return q - Math.floor(q); }
    var x, y;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) v[y * N + x] = TEX.base + (h(x, y, 1) - 0.5) * 0.05;
    for (y = 0; y < N; y += 2) for (x = 0; x < N; x += 2) {          // 2x2 dabs, a little lighter or darker
      var r = h(x >> 1, y >> 1, 2);
      if (r < 0.14) { v[y * N + x] -= 0.055; v[y * N + x + 1] -= 0.055; v[(y + 1) * N + x] -= 0.055; v[(y + 1) * N + x + 1] -= 0.055; }
      else if (r > 0.9) { v[y * N + x] += 0.05; v[y * N + x + 1] += 0.05; v[(y + 1) * N + x] += 0.05; v[(y + 1) * N + x + 1] += 0.05; }
    }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {                 // single specks
      var r2 = h(x, y, 3);
      if (r2 < 0.035) v[y * N + x] = TEX.base - 0.11; else if (r2 > 0.965) v[y * N + x] = 1;
    }
    var mean = 0; for (var i = 0; i < N * N; i++) mean += v[i]; mean /= N * N;
    for (i = 0; i < N * N; i++) {
      var k = i === 0 ? TEX.base : Math.max(0, Math.min(1, v[i] - mean + TEX.base));
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = Math.round(k * 255); d[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    var tx = new BABYLON.DynamicTexture('pixelGrain', cv, sc, true, BABYLON.Texture.NEAREST_LINEAR_MIPLINEAR);
    tx.update(false);
    tx.wrapU = tx.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
    tx.anisotropicFilteringLevel = 1;
    return tx;
  }
  function mats(sc) {
    var lit = new BABYLON.StandardMaterial('lowpoly', sc);
    lit.specularColor = new BABYLON.Color3(0, 0, 0);
    lit.emissiveColor = /[?&]night=1/.test(location.search) ? new BABYLON.Color3(0.15, 0.15, 0.18) : new BABYLON.Color3(0.12, 0.12, 0.12);   // v0.91.0 daylight
    if (TEX.on) lit.diffuseTexture = PC3.pixelGrain = grainTexture(sc);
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
      // v0.99.51 (Phase 2, Mark: "more personality"): the brows slope DOWN
      // to the middle, a mischievous V instead of the old worried frown
      if (brow) S.box(sz * 1.25, sz * 0.28, 0.06, '#191627', [sd * x, y + sz * 0.72, z + 0.02], [0, 0, sd * brow]);
    }
  }
  // v0.99.51 a cheeky GRIN (was a flat line): turned-up corners and one fang
  function grin(S, w, x, y, z) {
    var d = '#191627', h = Math.max(0.035, Math.min(0.07, w * 0.2));
    S.box(w * 0.62, h, 0.04, d, [x, y, z]);
    for (var sd = -1; sd <= 1; sd += 2) S.box(w * 0.3, h, 0.04, d, [x + sd * w * 0.4, y + h * 0.7, z], [0, 0, sd * 0.55]);
    S.box(w * 0.15, h * 0.9, 0.045, '#f7f4ef', [x + w * 0.14, y - h * 0.75, z + 0.004]);
  }
  // a limb, hip (or shoulder) at the origin, hanging down. v0.99.51 REAL
  // LIMBS: it is cut in two at the knee (S = thigh, S.knee.shin = shin +
  // shoe, S.knee.L = the thigh length) so _snackDraw can bend knees + elbows
  function leg(col, shoe, w, h) {
    var S = new Soup(), N = new Soup(), L = h / 2;
    S.box(w, L + w * 0.25, w, col, [0, -(L + w * 0.25) / 2, 0]);
    N.box(w * 0.94, L, w * 0.94, col, [0, -L / 2, 0]);
    N.box(w * 1.3, w * 0.6, w * 1.8, shoe, [0, -L + w * 0.2, w * 0.3]);
    S.knee = { shin: N, L: L }; S.col = col; S.w = w;
    return S;
  }
  // an ARM (v0.99.51 fix, Mark: "arms aren't working well"): the same two
  // halves as a leg, but a HAND centred on the wrist (a leg's shoe pokes
  // forward, which read as a block jutting out of the snack), and an optional
  // cuff band at the wrist
  function arm(col, hand, w, h, cuff) {
    var S = new Soup(), N = new Soup(), L = h / 2;
    S.box(w, L + w * 0.35, w, col, [0, -(L + w * 0.35) / 2 + w * 0.15, 0]);
    N.box(w * 0.92, L, w * 0.92, col, [0, -L / 2, 0]);
    if (cuff) N.box(w * 1.1, w * 0.4, w * 1.1, cuff, [0, -L + w * 0.1, 0]);
    N.box(w * 1.2, w * 1.1, w * 1.2, hand, [0, -L - w * 0.5, 0]);
    S.knee = { shin: N, L: L }; S.w = w;
    return S;
  }
  // v1.0.9 a ROUND limb (BIG FRANK): two sausages with ball joints; end(N, L) puts the hand or boot on the lower half
  function limb(col, w, h, end) {
    var S = new Soup(), N = new Soup(), L = h / 2;
    S.cyl(w, w * 0.94, L, 8, col, [0, -L / 2, 0]); S.ball(w * 0.52, col, [0, 0, 0]);
    N.cyl(w * 0.94, w * 0.88, L, 8, col, [0, -L / 2, 0]); N.ball(w * 0.5, col, [0, 0, 0]);
    end(N, L); S.knee = { shin: N, L: L }; S.col = col; S.w = w;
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
      grin(S, 0.22, 0, 0.43, 0.27);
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
      grin(S, 0.18, 0.02, 0.48, 0.36);
      return { body: S, leg: leg('#5a1414', '#f2e6d8', 0.1, 0.24), hips: [[-0.13, 0.24, 0], [0.13, 0.24, 0]], h: 1.25 };
    },
    hotdog: function () {
      var S = new Soup();
      for (var sd = -1; sd <= 1; sd += 2) S.cyl(0.34, 0.34, 0.86, 6, '#e0a458', [sd * 0.2, 0.7, -0.02], null, [1, 1, 1.25]);
      S.cyl(0.32, 0.32, 0.86, 6, '#c4452f', [0, 0.72, 0.04]);
      S.ball(0.165, '#c4452f', [0, 1.15, 0.04]); S.ball(0.165, '#c4452f', [0, 0.29, 0.04]);
      for (var m = 0; m < 4; m++) S.box(0.16, 0.05, 0.03, '#f2c33c', [0, 0.52 + m * 0.11, 0.2], [0, 0, m % 2 ? 0.6 : -0.6]);
      eyes(S, 0.07, 0.98, 0.19, 0.09, 0.3);
      grin(S, 0.14, 0, 0.82, 0.2);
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
      grin(S, 0.3, 0, 0.42, 0.29);
      return { body: S, leg: leg('#3a3550', '#191627', 0.11, 0.24), hips: [[-0.22, 0.24, 0], [0.22, 0.24, 0]], h: 1.45 };
    },
    pretzel: function () {
      var S = new Soup(), brown = function (x, y, z) { return (Math.floor((x + y) * 6) % 2) ? '#b5651d' : '#a35a18'; };
      S.torus(0.78, 0.26, 8, brown, [-0.27, 1.38, 0], [Math.PI / 2, 0, 0.3]);
      S.torus(0.78, 0.26, 8, brown, [0.27, 1.38, 0], [Math.PI / 2, 0, -0.3]);
      S.torus(1.0, 0.28, 8, brown, [0, 0.95, 0], [Math.PI / 2, 0, 0], [1, 1, 0.8]);
      for (var i = 0; i < 10; i++) S.box(0.07, 0.07, 0.07, '#f7f4ef', [(hash(i, 11) - 0.5) * 1.1, 0.8 + hash(i, 12) * 0.9, 0.15]);
      eyes(S, 0.12, 1.28, 0.16, 0.12, 0.45);
      grin(S, 0.26, 0, 1.08, 0.16);
      return { body: S, leg: leg('#8a4a14', '#191627', 0.2, 0.36), hips: [[-0.26, 0.42, 0], [0.26, 0.42, 0]], h: 2.0 };
    },
    fizz: function () {
      // FIZZ BOMB (v0.87.0): a shaken soda can - gets close, hisses, goes BOOM
      var S = new Soup();
      S.cyl(0.56, 0.56, 0.78, 8, function (x, y, z) { return y > 0.62 && y < 0.82 ? '#f7f4ef' : '#d7352f'; }, [0, 0.62, 0]);
      S.cyl(0.5, 0.56, 0.06, 8, '#cfd4e8', [0, 1.03, 0]);                               // lid
      S.box(0.14, 0.04, 0.06, '#8b879f', [0.06, 1.07, 0.02], [0, 0.4, 0]);              // tab
      for (var i = 0; i < 5; i++) S.ball(0.05 + hash(i, 21) * 0.04, '#f7f4ef', [(hash(i, 22) - 0.5) * 0.3, 1.12 + hash(i, 23) * 0.18, (hash(i, 24) - 0.5) * 0.3]);   // fizz
      eyes(S, 0.11, 0.55, 0.28, 0.12, 0.5);
      grin(S, 0.16, 0, 0.38, 0.28);
      return { body: S, leg: leg('#2c2840', '#f7f4ef', 0.1, 0.22), hips: [[-0.12, 0.22, 0], [0.12, 0.22, 0]], h: 1.25 };
    },
    slinger: function () {
      // v0.99.51 THE PIZZA MAGE (Mark: "pizza slices floating like mages"):
      // a slice in a wizard hat with a melted-cheese beard and a wand. It
      // floats (no legs) and lobs sauce spells from range
      var S = new Soup();
      S.cyl(0.0, 0.95, 1.0, 3, function (x, y, z) { return y < 0.42 ? '#c9853a' : '#f2c33c'; }, [0, 0.82, 0], [0, Math.PI, 0], [1, 1, 0.32]);
      for (var i = 0; i < 4; i++) S.cyl(0.13, 0.13, 0.04, 8, '#b02a2a', [(hash(i, 31) - 0.5) * 0.36, 0.44 + hash(i, 32) * 0.16 + (i & 1) * 0.06, 0.11], [Math.PI / 2, 0, 0]);
      S.box(0.84, 0.12, 0.2, '#9a5b25', [0, 0.36, 0]);                                  // crust
      S.cyl(0.62, 0.62, 0.05, 10, '#4a2f8f', [0, 1.06, 0]);                              // the hat: brim
      S.cyl(0.0, 0.42, 0.62, 8, '#5a3aa8', [0, 1.36, -0.04], [-0.25, 0, 0]);             // the cone, its tip flopped back
      S.cyl(0.43, 0.43, 0.07, 8, '#f2c33c', [0, 1.1, 0]);                                // gold band
      for (var st = 0; st < 3; st++) S.gem(0.04, '#ffe98a', [(st - 1) * 0.1, 1.24 + (st & 1) * 0.12, 0.17 - (st & 1) * 0.05]);
      eyes(S, 0.1, 0.86, 0.12, 0.1, 0.5);
      grin(S, 0.16, 0, 0.71, 0.12);
      S.cyl(0.42, 0.0, 0.42, 4, '#ffe9a0', [0, 0.11, 0.03], [0, Math.PI / 4, 0], [1, 1, 0.35]);   // melted-cheese beard
      S.box(0.06, 0.18, 0.06, '#ffe9a0', [-0.1, 0.02, 0.04]);
      var W = new Soup();                                                                // the wand
      W.box(0.05, 0.5, 0.05, '#6e4a2e', [0, -0.22, 0.04]); W.gem(0.08, '#ffe98a', [0, -0.5, 0.04]);
      return { body: S, leg: null, hips: [], arm: W, shoulders: [[0.42, 0.62, 0.08]], h: 1.4 };
    },
    // ---- THE NEW ARCHETYPES (v0.99.5, after Megabonk's enemy roles) ----
    gummy: function () {                       // pack DARTER
      var S = new Soup();
      S.ball(0.3, mottle('#ff4f6f', 0.08), [0, 0.42, 0], [1, 1.1, 0.9]); S.ball(0.22, mottle('#ff6f8a', 0.08), [0, 0.8, 0.02]);
      S.ball(0.08, '#ff4f6f', [-0.15, 0.98, 0]); S.ball(0.08, '#ff4f6f', [0.15, 0.98, 0]);
      eyes(S, 0.07, 0.83, 0.19, 0.07, 0.5);
      grin(S, 0.1, 0, 0.71, 0.21);
      return { body: S, leg: leg('#d93a5a', '#d93a5a', 0.09, 0.16), hips: [[-0.12, 0.18, 0], [0.12, 0.18, 0]], h: 0.95 };
    },
    bubble: function () {                      // FLYER (street): a floating gum bubble
      var S = new Soup();
      S.ball(0.42, mottle('#ff9ecb', 0.06), [0, 0.5, 0]); S.ball(0.1, '#ffffff', [-0.16, 0.7, 0.3]);
      eyes(S, 0.12, 0.55, 0.39, 0.1, 0.4);
      grin(S, 0.14, 0, 0.38, 0.4);
      return { body: S, leg: leg('#f7f4ef', '#f7f4ef', 0.02, 0.3), hips: [[0, 0.1, 0]], h: 1.0 };
    },
    berry: function () {                       // FLYER (park): a buzzing blueberry with wings
      var S = new Soup();
      S.ball(0.36, mottle('#4a5fd0', 0.08), [0, 0.5, 0]); S.box(0.16, 0.05, 0.16, '#2f3a8a', [0, 0.85, 0]);
      for (var k = 0; k < 4; k++) S.box(0.05, 0.03, 0.12, '#5aa04f', [0, 0.89, 0], [0, k * 0.8, 0]);
      eyes(S, 0.1, 0.55, 0.33, 0.09, 0.5);
      grin(S, 0.14, 0, 0.42, 0.34);
      var W = new Soup(); W.box(0.42, 0.03, 0.26, '#e8fbff', [0.2, 0, 0]);
      return { body: S, leg: W, hips: [[0.2, 0.65, 0], [-0.62, 0.65, 0]], h: 1.0 };
    },
    squirt: function () {                      // SHOOTER (street): a mustard bottle
      var S = new Soup();
      S.cyl(0.42, 0.48, 0.8, 8, mottle('#f2c33c', 0.06), [0, 0.68, 0]); S.cyl(0.22, 0.36, 0.2, 8, '#d93a3a', [0, 1.18, 0]);
      S.cyl(0.04, 0.12, 0.26, 6, '#d93a3a', [0, 1.4, 0]);
      eyes(S, 0.1, 0.8, 0.23, 0.09, 0.55);
      grin(S, 0.16, 0, 0.6, 0.24);
      return { body: S, leg: leg('#a67426', '#191627', 0.09, 0.26), hips: [[-0.11, 0.28, 0], [0.11, 0.28, 0]], h: 1.45 };
    },
    corn: function () {                        // SHOOTER (park): a corn cob
      var S = new Soup();
      S.cyl(0.38, 0.44, 0.9, 8, function (x, y, z) { return (Math.floor(y * 14) + Math.floor(Math.atan2(x, z) * 2.5)) % 2 ? '#f2d24a' : '#e0b830'; }, [0, 0.74, 0]);
      for (var h2 = -1; h2 <= 1; h2 += 2) S.box(0.12, 0.7, 0.3, '#6fae48', [h2 * 0.22, 0.6, -0.05], [0, 0, h2 * 0.25]);
      eyes(S, 0.1, 0.9, 0.21, 0.09, 0.55);
      grin(S, 0.16, 0, 0.72, 0.22);
      return { body: S, leg: leg('#5a8a3a', '#2f5a2f', 0.09, 0.26), hips: [[-0.11, 0.28, 0], [0.11, 0.28, 0]], h: 1.4 };
    },
    cheese: function () {                      // SPLITTER (street): a cheese wheel
      var S = new Soup();
      S.cyl(1.0, 1.0, 0.5, 10, mottle('#f2d24a', 0.06), [0, 0.7, 0], [Math.PI / 2, 0, 0]);
      for (var hh = 0; hh < 5; hh++) S.ball(0.06, '#d9b030', [(hash(hh, 61) - 0.5) * 0.6, 0.5 + hash(hh, 62) * 0.5, 0.25]);
      eyes(S, 0.14, 0.85, 0.27, 0.1, 0.5);
      grin(S, 0.22, 0, 0.6, 0.27);
      return { body: S, leg: leg('#a67426', '#191627', 0.1, 0.24), hips: [[-0.16, 0.24, 0], [0.16, 0.24, 0]], h: 1.3 };
    },
    wedge: function () {
      var S = new Soup();
      S.cyl(0.1, 0.6, 0.36, 3, mottle('#f2d24a', 0.06), [0, 0.38, 0], [0, 0, 0]);
      eyes(S, 0.07, 0.42, 0.14, 0.06, 0.5);
      grin(S, 0.1, 0, 0.32, 0.15);
      return { body: S, leg: leg('#a67426', '#191627', 0.06, 0.18), hips: [[-0.08, 0.2, 0], [0.08, 0.2, 0]], h: 0.7 };
    },
    grape: function () {                       // SPLITTER (park): a bunch of grapes
      var S = new Soup();
      var pts = [[0, 1.05, 0], [-0.2, 0.86, 0.05], [0.2, 0.86, 0.05], [0, 0.82, -0.18], [-0.1, 0.64, 0.1], [0.12, 0.64, 0.1], [0, 0.46, 0.05]];
      pts.forEach(function (q, i) { S.ball(0.17, mottle(i % 2 ? '#8a4ac0' : '#a05ad8', 0.08), q); });
      S.box(0.04, 0.16, 0.04, '#6e4a2e', [0, 1.25, 0]); S.box(0.2, 0.03, 0.12, '#57a04f', [0.1, 1.22, 0], [0, 0, 0.4]);
      eyes(S, 0.08, 0.86, 0.23, 0.07, 0.5);
      grin(S, 0.1, 0, 0.72, 0.23);
      return { body: S, leg: leg('#5a2a7a', '#191627', 0.08, 0.24), hips: [[-0.1, 0.26, 0], [0.1, 0.26, 0]], h: 1.35 };
    },
    grapelet: function () {
      var S = new Soup();
      S.ball(0.22, mottle('#a05ad8', 0.08), [0, 0.38, 0]);
      eyes(S, 0.07, 0.42, 0.2, 0.06, 0.5);
      grin(S, 0.1, 0, 0.31, 0.2);
      return { body: S, leg: leg('#5a2a7a', '#191627', 0.06, 0.16), hips: [[-0.07, 0.17, 0], [0.07, 0.17, 0]], h: 0.65 };
    },
    // ---- THE UNDERGROUND snacks (v0.99.8): slimes and leftovers ----
    blob: function () {
      var S = new Soup();
      S.ball(0.4, mottle('#7fd04a', 0.08), [0, 0.42, 0], [1.15, 0.85, 1.1]); S.ball(0.1, '#d8ffb0', [-0.16, 0.6, 0.26]);
      eyes(S, 0.12, 0.5, 0.42, 0.1, 0.45);
      grin(S, 0.14, 0, 0.36, 0.44);
      return { body: S, leg: leg('#5fb03a', '#5fb03a', 0.1, 0.12), hips: [[-0.18, 0.12, 0], [0.18, 0.12, 0]], h: 1.0 };
    },
    drip: function () {                        // v0.99.89 THE GNAWED DRUMSTICK (Mark: "Drip is not a good enemy"; the key stays)
      var S = new Soup();
      S.ball(0.38, mottle('#c8792a', 0.1), [0, 0.5, 0], [1, 1.15, 0.95]); S.ball(0.16, '#a83a2a', [0.24, 0.76, 0.12]); S.cyl(0.13, 0.13, 0.26, 7, '#f7f0e0', [0, 0.98, 0]);
      S.ball(0.11, '#f7f0e0', [-0.09, 1.12, 0]); S.ball(0.11, '#f7f0e0', [0.09, 1.12, 0]);
      eyes(S, 0.11, 0.58, 0.34, 0.09, 0.55);
      grin(S, 0.16, 0, 0.38, 0.35);
      return { body: S, leg: leg('#d8892e', '#c0302a', 0.07, 0.16), hips: [[-0.12, 0.16, 0], [0.12, 0.16, 0]], h: 1.05 };
    },
    eggy: function () {
      var S = new Soup();
      S.ball(0.44, mottle('#f7efe0', 0.04), [0, 0.8, 0], [1, 1.3, 1]);
      for (var k = 0; k < 5; k++) S.box(0.14, 0.04, 0.03, '#b8a88a', [-0.28 + k * 0.14, 1.12 + (k & 1) * 0.06, 0.34], [0, 0, (k & 1) ? 0.5 : -0.5]);
      S.ball(0.1, '#f2c33c', [0.18, 1.24, 0.3]);
      eyes(S, 0.12, 0.86, 0.42, 0.1, 0.6);
      grin(S, 0.2, 0, 0.66, 0.41);
      return { body: S, leg: leg('#f2c33c', '#c9803a', 0.08, 0.3), hips: [[-0.15, 0.32, 0], [0.15, 0.32, 0]], h: 1.35 };
    },
    moldy: function () {
      var S = new Soup();
      S.box(0.86, 0.8, 0.28, mottle('#e8c890', 0.06), [0, 0.85, 0]); S.ball(0.46, '#c98a4a', [0, 1.25, 0], [1, 0.4, 0.32]);
      S.box(0.72, 0.62, 0.02, '#f2e0b8', [0, 0.84, 0.15]);
      for (var k = 0; k < 6; k++) S.ball(0.08 + hash(k, 41) * 0.06, '#7fb05a', [(hash(k, 42) - 0.5) * 0.66, 0.62 + hash(k, 43) * 0.5, 0.16]);
      eyes(S, 0.13, 0.96, 0.17, 0.1, 0.6);
      grin(S, 0.2, 0, 0.74, 0.17);
      return { body: S, leg: leg('#8a6a3a', '#191627', 0.09, 0.32), hips: [[-0.2, 0.34, 0], [0.2, 0.34, 0]], h: 1.4 };
    },
    heap: function () {
      var S = new Soup();
      S.ball(0.7, mottle('#8a7a5a', 0.1), [0, 0.75, 0], [1.1, 0.8, 1]);
      var bits = ['#c9803a', '#7fb05a', '#d93a3a', '#f2c33c', '#cfd4e8'];
      for (var k = 0; k < 9; k++) { var a = k * 0.7; S.box(0.22, 0.14, 0.18, bits[k % 5], [Math.cos(a) * 0.45, 0.9 + (k % 3) * 0.18, Math.sin(a) * 0.4], [hash(k, 51), a, hash(k, 52)]); }
      S.cyl(0.08, 0.1, 0.5, 6, '#cfd4e8', [0.25, 1.35, -0.1], [0, 0, 0.4]);
      eyes(S, 0.18, 0.95, 0.62, 0.13, 0.6);
      grin(S, 0.3, 0, 0.7, 0.66);
      return { body: S, leg: leg('#6e5a3a', '#191627', 0.16, 0.36), hips: [[-0.3, 0.38, 0], [0.3, 0.38, 0]], h: 1.9 };
    },
    gloop: function () {
      // THE GLOOP KING (THE UNDERGROUND's boss), built small, drawn ~2.8x
      var S = new Soup();
      S.ball(0.8, mottle('#8a4ac0', 0.06), [0, 0.8, 0], [1.1, 0.95, 1]); S.ball(0.5, '#a86ae0', [-0.2, 1.05, 0.3], [1, 0.7, 0.6]);
      for (var k = 0; k < 5; k++) S.ball(0.16, '#7fd04a', [Math.cos(k * 1.25) * 0.75, 0.28, Math.sin(k * 1.25) * 0.75], [1, 0.5, 1]);
      S.cyl(0.42, 0.36, 0.26, 8, '#f2c33c', [0, 1.62, 0]); for (var c = 0; c < 5; c++) S.box(0.1, 0.16, 0.1, '#f2c33c', [Math.cos(c * 1.25) * 0.36, 1.82, Math.sin(c * 1.25) * 0.36]);
      S.ball(0.07, '#ff6fb5', [0, 1.65, 0.4]);
      return { body: S, leg: leg('#6a3aa0', '#6a3aa0', 0.18, 0.2), hips: [[-0.4, 0.2, 0], [0.4, 0.2, 0]],
        arm: arm('#8a4ac0', '#7fd04a', 0.16, 0.6), shoulders: [[-0.82, 1.0, 0], [0.82, 1.0, 0]],
        face: { ex: 0.24, ey: 1.0, ez: 0.79, es: 0.16, my: 0.68, mw: 0.4, mz: 0.8, wob: 1 }, h: 1.6 };   // v0.99.56 the face is the boss rig
    },
    stinky: function () {                      // v0.99.89 SHOOTER (under): a wedge of STINKY CHEESE
      var S = new Soup();
      for (var k = 0; k < 5; k++) S.box(0.86 - k * 0.17, 0.2, 0.42, k % 2 ? '#f2b23a' : '#f7c24a', [0, 0.42 + k * 0.19, 0]); S.box(0.12, 0.14, 0.4, '#f7c24a', [0, 1.36, 0]);
      [[-0.26, 0.5, 0.1], [0.24, 0.9, 0.07], [-0.08, 1.12, 0.06]].forEach(function (h) { S.ball(h[2], '#c8701e', [h[0], h[1], 0.2], [1, 1, 0.4]); }); S.ball(0.1, '#6fbf6a', [0.3, 0.4, 0.2], [1, 1, 0.4]); S.ball(0.08, '#6fbf6a', [-0.36, 0.36, 0.2], [1, 1, 0.4]);
      eyes(S, 0.11, 0.78, 0.22, 0.09, 0.55);
      grin(S, 0.18, 0, 0.56, 0.22);
      return { body: S, leg: leg('#f2b23a', '#6a3f22', 0.08, 0.24), hips: [[-0.18, 0.28, 0], [0.18, 0.28, 0]], h: 1.4 };
    },
    core: function () {                        // v0.99.89 pack DARTER (under): an eaten APPLE CORE
      var S = new Soup();
      S.cyl(0.42, 0.62, 0.16, 9, mottle('#c8302a', 0.08), [0, 0.92, 0]); S.cyl(0.4, 0.44, 0.5, 9, '#f4e2a8', [0, 0.6, 0]); S.cyl(0.6, 0.44, 0.18, 9, mottle('#a8242a', 0.08), [0, 0.3, 0]);
      S.cyl(0.05, 0.06, 0.2, 5, '#6e4a2e', [0, 1.08, 0]); S.box(0.2, 0.04, 0.1, '#7f9a4a', [0.12, 1.12, 0], [0, 0, 0.3]);
      eyes(S, 0.1, 0.68, 0.22, 0.09, 0.55);
      grin(S, 0.15, 0, 0.48, 0.22);
      return { body: S, leg: leg('#c8302a', '#3f6a4a', 0.07, 0.18), hips: [[-0.12, 0.2, 0], [0.12, 0.2, 0]], h: 1.0 };
    },
    gloopbat: function () {                    // FLYER (under): a goo bat
      var S = new Soup();
      S.ball(0.3, mottle('#6a4a9a', 0.08), [0, 0.6, 0]); S.box(0.08, 0.14, 0.06, '#6a4a9a', [-0.14, 0.92, 0], [0, 0, 0.3]); S.box(0.08, 0.14, 0.06, '#6a4a9a', [0.14, 0.92, 0], [0, 0, -0.3]);
      eyes(S, 0.09, 0.64, 0.27, 0.08, 0.5);
      grin(S, 0.14, 0, 0.5, 0.27);
      var W = new Soup(); W.box(0.5, 0.03, 0.3, '#4a3a7a', [0.24, 0, 0]);
      return { body: S, leg: W, hips: [[0.24, 0.68, 0], [-0.72, 0.68, 0]], h: 1.0 };
    },
    slimeball: function () {                   // SPLITTER (under): a big wobbly slime
      var S = new Soup();
      S.ball(0.56, mottle('#3ab0a0', 0.06), [0, 0.56, 0], [1.1, 0.9, 1.05]); S.ball(0.14, '#c8fff4', [-0.22, 0.82, 0.34]);
      eyes(S, 0.15, 0.62, 0.55, 0.12, 0.5);
      grin(S, 0.24, 0, 0.42, 0.55);
      return { body: S, leg: leg('#2a8a7e', '#2a8a7e', 0.12, 0.14), hips: [[-0.24, 0.14, 0], [0.24, 0.14, 0]], h: 1.2 };
    },
    slimelet: function () {
      var S = new Soup();
      S.ball(0.24, mottle('#3ab0a0', 0.08), [0, 0.28, 0], [1.1, 0.85, 1]);
      eyes(S, 0.07, 0.32, 0.22, 0.06, 0.5);
      grin(S, 0.1, 0, 0.23, 0.22);
      return { body: S, leg: leg('#2a8a7e', '#2a8a7e', 0.06, 0.08), hips: [[-0.08, 0.08, 0], [0.08, 0.08, 0]], h: 0.6 };
    },
    // ---- SUPER DUDE LABS snacks (v0.99.7): mutated junk food ----
    zipper: function () {
      var S = new Soup();
      S.box(0.62, 0.7, 0.2, mottle('#8fd0f0', 0.08), [0, 0.6, 0]); S.box(0.64, 0.08, 0.22, '#cfd4e8', [0, 0.97, 0]);
      for (var k = 0; k < 8; k++) S.box(0.04, 0.06, 0.24, '#8b879f', [-0.28 + k * 0.08, 0.97, 0]);
      eyes(S, 0.1, 0.66, 0.11, 0.08, 0.6);
      grin(S, 0.18, 0, 0.48, 0.11);
      return { body: S, leg: leg('#5a7a9a', '#191627', 0.07, 0.24), hips: [[-0.12, 0.26, 0], [0.12, 0.26, 0]], h: 1.0 };
    },
    sodacan: function () {
      var S = new Soup();
      S.cyl(0.62, 0.62, 0.95, 10, mottle('#3fa858', 0.06), [0, 0.76, 0]); S.cyl(0.64, 0.64, 0.12, 10, '#ffffff', [0, 0.84, 0]);
      S.cyl(0.52, 0.62, 0.08, 10, '#cfd4e8', [0, 1.27, 0]); S.box(0.12, 0.03, 0.06, '#cfd4e8', [0.1, 1.32, 0]);
      eyes(S, 0.1, 1.0, 0.31, 0.09, 0.55);
      grin(S, 0.18, 0, 0.62, 0.32);
      return { body: S, leg: leg('#2f7a40', '#191627', 0.09, 0.26), hips: [[-0.13, 0.28, 0], [0.13, 0.28, 0]], h: 1.35 };
    },
    chipbag: function () {
      var S = new Soup();
      S.box(0.8, 0.9, 0.36, mottle('#e0452f', 0.08), [0, 0.75, 0]); S.box(0.82, 0.1, 0.3, '#c0352a', [0, 1.24, 0]);
      S.box(0.5, 0.3, 0.02, '#f2c33c', [0, 0.75, 0.19]); for (var k = 0; k < 3; k++) S.box(0.14, 0.12, 0.04, '#f2d24a', [(k - 1) * 0.18, 1.32, 0], [0, 0, (k - 1) * 0.4]);
      eyes(S, 0.12, 0.9, 0.19, 0.09, 0.55);
      grin(S, 0.2, 0, 0.62, 0.21);
      return { body: S, leg: leg('#8f2626', '#191627', 0.1, 0.28), hips: [[-0.16, 0.3, 0], [0.16, 0.3, 0]], h: 1.4 };
    },
    menace: function () {
      var S = new Soup();
      S.box(1.0, 0.7, 0.7, mottle('#cfd4e8', 0.05), [0, 0.75, 0]); S.box(0.62, 0.48, 0.02, '#a8e04a', [-0.12, 0.75, 0.36]);
      S.box(0.2, 0.5, 0.02, '#5a5678', [0.36, 0.75, 0.36]); for (var k = 0; k < 3; k++) S.box(0.08, 0.06, 0.02, '#35d0ff', [0.36, 0.9 - k * 0.12, 0.37]);
      eyes(S, 0.12, 0.82, 0.38, 0.09, 0.6);
      grin(S, 0.2, 0, 0.62, 0.38);
      return { body: S, leg: leg('#6d6a8e', '#191627', 0.12, 0.38), hips: [[-0.28, 0.4, 0], [0.28, 0.4, 0]], h: 1.4 };
    },
    burger: function () {
      var S = new Soup();
      S.cyl(1.3, 1.2, 0.3, 12, '#d9a05a', [0, 0.55, 0]); S.cyl(1.4, 1.4, 0.24, 12, '#6e3f1e', [0, 0.82, 0]);
      S.cyl(1.46, 1.46, 0.06, 12, '#6fae48', [0, 0.97, 0]); S.cyl(1.4, 1.4, 0.06, 4, '#f2c33c', [0, 1.02, 0], [0, Math.PI / 4, 0]);
      S.ball(0.66, mottle('#d9a05a', 0.06), [0, 1.2, 0], [1, 0.55, 1]);
      for (var k = 0; k < 6; k++) S.box(0.05, 0.03, 0.08, '#fff6e0', [(hash(k, 91) - 0.5) * 0.7, 1.5, (hash(k, 92) - 0.5) * 0.7]);
      eyes(S, 0.18, 1.28, 0.58, 0.13, 0.6);
      grin(S, 0.3, 0, 1.13, 0.62);
      return { body: S, leg: leg('#8a4a2e', '#191627', 0.16, 0.38), hips: [[-0.3, 0.4, 0], [0.3, 0.4, 0]], h: 1.75 };
    },
    vending: function () {
      // THE VENDING BEHEMOTH (SUPER DUDE LABS' boss), built small, drawn ~2.8x
      var S = new Soup();
      S.box(1.0, 1.4, 0.7, mottle('#d93a3a', 0.06), [0, 1.0, 0]); S.box(0.6, 0.86, 0.04, '#8fd0f0', [-0.12, 0.98, 0.36]);
      for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) S.box(0.12, 0.1, 0.04, ['#f2c33c', '#a8e04a', '#ff9ecb', '#35d0ff'][(r + c) % 4], [-0.3 + c * 0.18, 0.7 + r * 0.19, 0.37]);
      S.box(0.22, 0.6, 0.04, '#5a5678', [0.36, 1.0, 0.36]);
      S.box(0.86, 0.28, 0.03, '#0b1a2a', [0, 1.55, 0.36]); S.box(0.9, 0.04, 0.04, '#8b879f', [0, 1.7, 0.36]); S.box(0.9, 0.04, 0.04, '#8b879f', [0, 1.41, 0.36]);   // the SCREEN its face glows on
      return { body: S, leg: leg('#6d6a8e', '#191627', 0.14, 0.3), hips: [[-0.28, 0.32, 0], [0.28, 0.32, 0]],
        arm: arm('#c0352a', '#8b879f', 0.12, 0.5), shoulders: [[-0.6, 1.3, 0], [0.6, 1.3, 0]],
        face: { ex: 0.17, ey: 1.55, ez: 0.38, es: 0.1, my: 0.45, mw: 0.5, mz: 0.37, screen: 1 }, h: 1.75 };   // the dispenser slot is its MOUTH
    },
    cola: function () {                        // FLYER (labs): a cola bottle copter
      var S = new Soup();
      S.cyl(0.36, 0.42, 0.6, 8, mottle('#6e3f1e', 0.06), [0, 0.45, 0]); S.cyl(0.16, 0.36, 0.2, 8, '#6e3f1e', [0, 0.85, 0]);
      S.cyl(0.18, 0.18, 0.1, 8, '#d93a3a', [0, 1.0, 0]); S.box(0.44, 0.12, 0.02, '#ffffff', [0, 0.45, 0.21]);
      eyes(S, 0.08, 0.6, 0.2, 0.07, 0.55);
      grin(S, 0.12, 0, 0.53, 0.21);
      var W = new Soup(); W.box(0.9, 0.03, 0.12, '#cfd4e8', [0, 0, 0]);
      return { body: S, leg: W, hips: [[0, 1.1, 0]], h: 1.1 };
    },
    nuggetbox: function () {                   // SPLITTER (labs): a box of nuggets
      var S = new Soup();
      S.box(0.9, 0.7, 0.7, mottle('#d93a3a', 0.06), [0, 0.65, 0]); S.box(0.92, 0.06, 0.72, '#f2c33c', [0, 0.9, 0]);
      for (var k = 0; k < 4; k++) S.ball(0.14, '#d9a05a', [(k - 1.5) * 0.18, 1.05, 0]);
      eyes(S, 0.14, 0.7, 0.36, 0.1, 0.55);
      grin(S, 0.22, 0, 0.5, 0.36);
      return { body: S, leg: leg('#8f2626', '#191627', 0.1, 0.26), hips: [[-0.18, 0.28, 0], [0.18, 0.28, 0]], h: 1.2 };
    },
    nugget: function () {
      var S = new Soup();
      S.ball(0.24, mottle('#d9a05a', 0.1), [0, 0.34, 0], [1.2, 0.8, 1]);
      eyes(S, 0.07, 0.38, 0.2, 0.06, 0.5);
      grin(S, 0.1, 0, 0.3, 0.22);
      return { body: S, leg: leg('#a06a3a', '#191627', 0.06, 0.14), hips: [[-0.08, 0.15, 0], [0.08, 0.15, 0]], h: 0.6 };
    },
    // ---- SWEET SUBURBS snacks (v0.99.6) ----
    chipbit: function () {
      // v0.99.51 THE GINGERBREAD MAN (Mark: "full-limbed gingerbread men
      // with skeleton animation"): a cookie with icing cuffs and gumdrop buttons
      var S = new Soup(), gb = mottle('#b8682a', 0.08);
      S.cyl(0.46, 0.46, 0.15, 10, gb, [0, 1.0, 0], [Math.PI / 2, 0, 0]);               // head
      S.box(0.46, 0.5, 0.15, gb, [0, 0.6, 0]);                                           // body
      S.box(0.36, 0.03, 0.03, '#f7f4ef', [0, 0.38, 0.075]);                              // icing hem
      var gd = ['#e8384a', '#5ac85a', '#f2d23a'];
      for (var k = 0; k < 3; k++) S.box(0.07, 0.07, 0.04, gd[k], [0, 0.74 - k * 0.13, 0.08]);   // gumdrop buttons
      eyes(S, 0.1, 1.04, 0.08, 0.09, 0.5);
      grin(S, 0.18, 0, 0.9, 0.08);
      return { body: S, leg: leg('#b8682a', '#f7f4ef', 0.15, 0.34), hips: [[-0.13, 0.38, 0], [0.13, 0.38, 0]],
        arm: arm('#b8682a', '#b8682a', 0.12, 0.38, '#f7f4ef'), shoulders: [[-0.29, 0.8, 0], [0.29, 0.8, 0]], armOut: 0.55, h: 1.2 };
    },
    donut: function () {
      var S = new Soup();
      S.torus(0.7, 0.24, 10, mottle('#d9a05a', 0.06), [0, 0.62, 0], [Math.PI / 2, 0, 0]);
      S.torus(0.72, 0.18, 10, '#ff9ecb', [0, 0.64, 0.04], [Math.PI / 2, 0, 0]);
      for (var k = 0; k < 6; k++) { var a = k / 6 * Math.PI * 2; S.box(0.08, 0.03, 0.03, ['#35d0ff', '#f2c33c', '#a8e04a'][k % 3], [Math.cos(a) * 0.27, 0.64 + Math.sin(a) * 0.27, 0.16], [0, 0, a]); }
      eyes(S, 0.1, 0.9, 0.12, 0.08, 0.5);
      grin(S, 0.14, 0, 0.8, 0.14);
      return { body: S, leg: leg('#a06a3a', '#4a2a1a', 0.08, 0.24), hips: [[-0.12, 0.26, 0], [0.12, 0.26, 0]], h: 1.2 };
    },
    cupcake: function () {
      var S = new Soup();
      S.cyl(0.62, 0.48, 0.42, 8, function (x, y, z) { return Math.floor((Math.atan2(x, z) + Math.PI) / (Math.PI / 4)) % 2 ? '#ffb3d1' : '#ff8fbf'; }, [0, 0.5, 0]);
      S.ball(0.36, mottle('#fff2f6', 0.05), [0, 0.86, 0], [1, 0.75, 1]); S.ball(0.24, '#fff2f6', [0, 1.06, 0]); S.ball(0.1, '#d93a3a', [0, 1.24, 0]);
      eyes(S, 0.1, 0.52, 0.3, 0.09, 0.5);
      grin(S, 0.16, 0, 0.38, 0.27);
      return { body: S, leg: leg('#c06a8a', '#4a2a1a', 0.09, 0.26), hips: [[-0.13, 0.28, 0], [0.13, 0.28, 0]], h: 1.35 };
    },
    frosting: function () {
      // v0.99.51 THE BIG GUMMY WORM (Mark: "gummy worms, one big one"): a
      // sugar-dusted head; the striped body is a chain of segments that
      // slithers behind it (_snackDraw, m.worm)
      var S = new Soup();
      S.ball(0.36, mottle('#ff5a8a', 0.06), [0, 0.42, 0], [1, 1, 1.05]);
      for (var k = 0; k < 7; k++) S.box(0.03, 0.03, 0.03, '#ffffff', [(hash(k, 111) - 0.5) * 0.5, 0.6 + hash(k, 112) * 0.15, (hash(k, 113) - 0.5) * 0.4]);
      eyes(S, 0.12, 0.5, 0.33, 0.1, 0.5);
      grin(S, 0.22, 0, 0.32, 0.33);
      var cols = ['#ff7a4a', '#ffb43a', '#f2e06a', '#5ad07a', '#4aa8f0'], segs = [];
      for (var c = 0; c < cols.length; c++) {
        var G = new Soup(); G.ball(0.34, mottle(cols[c], 0.06), [0, 0, 0]);
        G.box(0.03, 0.03, 0.03, '#ffffff', [0.12, 0.27, 0.1]); G.box(0.03, 0.03, 0.03, '#ffffff', [-0.15, 0.24, -0.08]);
        segs.push(G);
      }
      return { body: S, leg: null, hips: [], worm: { segs: segs, n: 9, gap: 0.36, r: 0.34 }, h: 0.9 };
    },
    golemite: function () {
      var S = new Soup();
      S.box(0.9, 0.8, 0.6, mottle('#b0703a', 0.1), [0, 0.95, 0]); S.box(0.62, 0.5, 0.5, mottle('#b0703a', 0.1), [0, 1.6, 0]);
      for (var k = 0; k < 6; k++) S.box(0.12, 0.05, 0.04, '#fff2f6', [-0.3 + (k % 3) * 0.3, 0.8 + Math.floor(k / 3) * 0.3, 0.31]);
      eyes(S, 0.14, 1.66, 0.26, 0.11, 0.6);
      grin(S, 0.28, 0, 1.46, 0.26);
      return { body: S, leg: leg('#8a5a2a', '#4a2a1a', 0.2, 0.5), hips: [[-0.22, 0.52, 0], [0.22, 0.52, 0]],
        arm: arm('#a0683a', '#8a5a2a', 0.18, 0.6), shoulders: [[-0.58, 1.3, 0], [0.58, 1.3, 0]], h: 2.0 };
    },
    cake: function () {
      // THE LAYER CAKE COLOSSUS (SWEET SUBURBS' boss), built small, drawn ~3x
      var S = new Soup();
      S.cyl(0.86, 0.86, 0.32, 10, mottle('#f2c8a0', 0.06), [0, 0.5, 0]); S.cyl(0.9, 0.9, 0.08, 10, '#ff9ecb', [0, 0.68, 0]);
      S.cyl(0.66, 0.66, 0.3, 10, mottle('#8a4a2e', 0.08), [0, 0.86, 0]); S.cyl(0.7, 0.7, 0.07, 10, '#fff2f6', [0, 1.03, 0]);
      S.cyl(0.44, 0.44, 0.26, 10, mottle('#ffb3d1', 0.06), [0, 1.18, 0]);
      for (var k = 0; k < 3; k++) { S.box(0.04, 0.16, 0.04, ['#35d0ff', '#f2c33c', '#a8e04a'][k], [(k - 1) * 0.12, 1.42, 0]); S.ball(0.04, '#ffcf5a', [(k - 1) * 0.12, 1.53, 0]); }
      return { body: S, leg: leg('#c08a5a', '#8a4a2e', 0.13, 0.32), hips: [[-0.22, 0.34, 0], [0.22, 0.34, 0]],
        arm: arm('#f2c8a0', '#ff9ecb', 0.1, 0.4), shoulders: [[-0.5, 0.8, 0.02], [0.5, 0.8, 0.02]],
        face: { ex: 0.12, ey: 0.88, ez: 0.335, es: 0.1, my: 0.56, mw: 0.26, mz: 0.44, candles: [[-0.12, 1.56, 0], [0, 1.56, 0], [0.12, 1.56, 0]] }, h: 1.6 };
    },
    shaker: function () {                      // SHOOTER (suburbs): a sprinkle shaker
      var S = new Soup();
      S.cyl(0.4, 0.46, 0.8, 8, mottle('#ff9ecb', 0.06), [0, 0.7, 0]); S.cyl(0.42, 0.42, 0.16, 8, '#cfd4e8', [0, 1.18, 0]);
      for (var k = 0; k < 5; k++) S.ball(0.03, '#191627', [(k - 2) * 0.06, 1.27, 0]);
      eyes(S, 0.1, 0.82, 0.22, 0.09, 0.55);
      grin(S, 0.16, 0, 0.62, 0.23);
      return { body: S, leg: leg('#c06a8a', '#191627', 0.09, 0.26), hips: [[-0.11, 0.28, 0], [0.11, 0.28, 0]], h: 1.4 };
    },
    jelly: function () { return BEAN(0, true); },      // SPLITTER (suburbs): v0.99.51 a JELLY BEAN
    jellylet: function () { return BEAN(0, false); },
    // ---- ADVENTURE PARK snacks (v0.99.3) ----
    apple: function () {
      var S = new Soup();
      S.ball(0.42, mottle('#d93a3a', 0.1), [0, 0.64, 0], [1, 0.95, 1]);
      S.ball(0.14, '#e85a4a', [-0.16, 0.86, 0.22]);
      S.box(0.05, 0.18, 0.05, '#6e4a2e', [0, 1.1, 0]); S.box(0.2, 0.04, 0.1, '#57a04f', [0.1, 1.12, 0], [0, 0, 0.4]);
      eyes(S, 0.13, 0.7, 0.38, 0.11, 0.4);
      grin(S, 0.18, 0, 0.52, 0.4);
      return { body: S, leg: leg('#7a1d1d', '#f2e6d8', 0.1, 0.24), hips: [[-0.14, 0.26, 0], [0.14, 0.26, 0]], h: 1.2 };
    },
    peeler: function () {
      // v0.99.51 THE SPUD BUDDY (Mark: "potato men"): a lumpy potato with a sprout
      var S = new Soup(), sp = mottle('#c08a4e', 0.12);
      S.ball(0.42, sp, [0, 0.72, 0], [0.95, 1.25, 0.85]);
      S.ball(0.18, sp, [0.26, 0.94, -0.06]); S.ball(0.16, sp, [-0.27, 0.56, -0.04]);       // lumps
      for (var k = 0; k < 5; k++) S.box(0.05, 0.04, 0.03, '#7a5228', [(hash(k, 101) - 0.5) * 0.44, 0.48 + hash(k, 102) * 0.1 + (k & 1) * 0.45, 0.31]);
      S.box(0.04, 0.14, 0.04, '#5aa04f', [0, 1.28, 0]);                                  // sprout
      S.box(0.16, 0.04, 0.08, '#6fc05a', [0.07, 1.34, 0], [0, 0, 0.45]); S.box(0.14, 0.04, 0.08, '#6fc05a', [-0.07, 1.32, 0], [0, 0, -0.45]);
      eyes(S, 0.12, 0.88, 0.33, 0.1, 0.5);
      grin(S, 0.2, 0, 0.66, 0.34);
      return { body: S, leg: leg('#8a5a2e', '#3a2a1a', 0.1, 0.3), hips: [[-0.15, 0.32, 0], [0.15, 0.32, 0]],
        arm: arm('#a87440', '#f7f4ef', 0.08, 0.34), shoulders: [[-0.4, 0.82, 0], [0.4, 0.82, 0]], armOut: 0.4, h: 1.4 };
    },
    banana: function () {
      var S = new Soup(), col = mottle('#f2e06a', 0.08);
      for (var i = 0; i < 5; i++) {
        var t = i / 4, a = (t - 0.5) * 1.0;
        S.box(0.3, 0.32, 0.3, col, [Math.sin(a) * 0.25 - 0.05, 0.42 + t * 1.0, 0], [0, 0, -a]);
      }
      S.box(0.12, 0.14, 0.12, '#6e4a2e', [0.2, 1.5, 0]); S.box(0.1, 0.1, 0.1, '#3a2a1a', [-0.25, 0.32, 0]);
      eyes(S, 0.08, 0.98, 0.16, 0.09, 0.4);
      grin(S, 0.14, -0.02, 0.8, 0.16);
      return { body: S, leg: leg('#a08a3a', '#191627', 0.09, 0.26), hips: [[-0.1, 0.28, 0], [0.1, 0.28, 0]], h: 1.6 };
    },
    tomato: function () {
      var S = new Soup();
      S.ball(0.5, mottle('#e0452f', 0.08), [0, 0.7, 0], [1.1, 0.85, 1.05]);
      for (var k = 0; k < 5; k++) { var a = k / 5 * Math.PI * 2; S.box(0.06, 0.04, 0.26, '#4b9446', [Math.cos(a) * 0.12, 1.1, Math.sin(a) * 0.12], [0, -a, 0]); }
      S.box(0.05, 0.12, 0.05, '#3f7a35', [0, 1.18, 0]);
      eyes(S, 0.15, 0.78, 0.45, 0.12, 0.5);
      grin(S, 0.26, 0, 0.58, 0.47);
      return { body: S, leg: leg('#8f2626', '#191627', 0.11, 0.24), hips: [[-0.17, 0.26, 0], [0.17, 0.26, 0]], h: 1.4 };
    },
    melon: function () {
      var S = new Soup();
      S.ball(0.78, function (x, y, z) { var a = Math.atan2(x, z) + Math.PI; return Math.floor(a / (Math.PI / 6)) % 2 ? '#2f7a33' : '#5aa04f'; }, [0, 1.0, 0], [1, 0.9, 1]);
      eyes(S, 0.22, 1.12, 0.7, 0.16, 0.6);
      S.box(0.4, 0.07, 0.05, '#191627', [0, 0.82, 0.72]);
      for (var tt = 0; tt < 4; tt++) S.box(0.06, 0.07, 0.04, '#ff9e9e', [-0.12 + tt * 0.08, 0.86, 0.74]);
      return { body: S, leg: leg('#2f5a2f', '#191627', 0.16, 0.32), hips: [[-0.25, 0.34, 0], [0.25, 0.34, 0]], h: 1.9 };
    },
    broc: function () {
      // THE BROCCOLISK (ADVENTURE PARK's boss), built small, drawn ~3x
      var S = new Soup();
      S.cyl(0.36, 0.46, 0.7, 7, mottle('#9fd07a', 0.08), [0, 0.62, 0]);
      var top = [[0, 1.28, 0, 0.34], [0.3, 1.12, 0.05, 0.26], [-0.3, 1.12, 0.05, 0.26], [0.18, 1.18, -0.24, 0.24], [-0.18, 1.2, -0.24, 0.24], [0.14, 1.42, 0.12, 0.22], [-0.16, 1.4, 0.1, 0.2]];
      top.forEach(function (b2, i) { S.ball(b2[3], mottle(i % 2 ? '#2f7a33' : '#3f8f3e', 0.14), [b2[0], b2[1], b2[2]]); });
      return { body: S, leg: leg('#6f9f4f', '#2f5a2f', 0.12, 0.28), hips: [[-0.14, 0.3, 0], [0.14, 0.3, 0]],
        arm: arm('#7fb05a', '#3f8f3e', 0.09, 0.36), shoulders: [[-0.4, 0.85, 0.02], [0.4, 0.85, 0.02]],
        face: { ex: 0.1, ey: 0.84, ez: 0.215, es: 0.1, my: 0.64, mw: 0.24, mz: 0.225, sway: 1 }, h: 1.45 };
    },
    guardian: function () {
      // v0.99.60 THE TEMPLE GUARDIAN (THE JUNGLE ISLAND's king): a chocolate-stone idol
      // that wakes up on top of the pyramid, eyes glowing. Built small, drawn ~2.9x.
      var S = new Soup(), st = mottle('#7a5a3e', 0.08), dk = '#5a4230';
      S.box(0.9, 0.8, 0.6, st, [0, 0.75, 0]); S.box(1.05, 0.14, 0.66, dk, [0, 1.18, 0]);              // the body + its belt
      S.box(0.8, 0.62, 0.6, mottle('#8a6a4a', 0.08), [0, 1.55, 0]);                                    // the head
      S.box(0.96, 0.16, 0.66, '#f2c33c', [0, 1.84, 0]); for (var c = 0; c < 5; c++) S.box(0.12, 0.26, 0.08, '#f2c33c', [-0.36 + c * 0.18, 2.0, 0.26]);   // a gold crown band
      S.box(0.7, 0.08, 0.04, dk, [0, 1.74, 0.31]);                                                     // the heavy brow
      S.box(0.18, 0.2, 0.08, mottle('#7a5a3e', 0.08), [0, 1.52, 0.34]);                                 // the nose
      for (var sd = -1; sd <= 1; sd += 2) { S.box(0.12, 0.34, 0.2, st, [sd * 0.46, 1.52, 0.05]); S.box(0.1, 0.1, 0.12, '#35d0ff', [sd * 0.46, 1.52, 0.16]); }   // ears + gems
      S.box(0.3, 0.3, 0.05, '#35d0ff', [0, 0.85, 0.31]); S.box(0.18, 0.18, 0.06, '#e8fbff', [0, 0.85, 0.33]);   // the glowing chest gem
      for (var v = 0; v < 3; v++) S.box(0.05, 0.4, 0.05, '#4b9446', [-0.3 + v * 0.3, 0.9 + (v % 2) * 0.2, 0.31], [0, 0, 0.2]);   // vines across it
      return { body: S, leg: leg('#6a4e36', '#4a3628', 0.2, 0.36), hips: [[-0.25, 0.38, 0], [0.25, 0.38, 0]],
        arm: arm('#7a5a3e', '#6a4e36', 0.2, 0.62), shoulders: [[-0.6, 1.05, 0], [0.6, 1.05, 0]], armOut: 0.3,
        face: { ex: 0.17, ey: 1.6, ez: 0.31, es: 0.11, my: 1.36, mw: 0.36, mz: 0.31, screen: 1 }, h: 1.75 };
    },
    frank: function () {
      // BIG FRANK (v0.99.56, Phase 2 "bosses are unique, never the base model, bigger"): a hot dog WRESTLER in a
      // mask, with bun shoulder pads, a championship belt, taped fists and red boots. Built small, drawn ~3.3x.
      // His face is the boss rig. v1.0.9 ROUND (Mark: v0.86.0 "rounder shapes", then "Go"): he was a straight
      // 12-sided tube with box arms. Now one fat turned sausage with a belly, a dome of a mask, round arms and
      // boots, and round gloves; every band follows his curve (`at(y)` = how wide he is there).
      var S = new Soup(), red = mottle('#c4452f', 0.05), TAU = Math.PI * 2;
      var B = [[0, 0.24], [0.15, 0.26], [0.25, 0.32], [0.32, 0.42], [0.355, 0.54], [0.36, 0.64], [0.345, 0.75], [0.315, 0.86], [0.29, 0.95], [0.28, 1.04], [0.275, 1.13], [0.25, 1.23], [0.2, 1.31], [0.12, 1.37], [0, 1.4]];
      function at(y) { for (var q = 1; q < B.length; q++) if (y <= B[q][1]) { var a = B[q - 1], b = B[q]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); } return 0; }
      function band(y0, y1, out, col) { S.lathe([[at(y0), y0], [at(y0) + out, y0 + 0.012], [at(y1) + out, y1 - 0.012], [at(y1), y1]], 14, col); }
      S.lathe(B, 14, function (x, y, z) { return y > 0.97 && y < 1.2 ? '#f2c33c' : red(x, y, z); });       // the sausage, and the mask painted round his head
      band(0.945, 0.985, 0.018, '#d93a3a'); band(1.185, 1.225, 0.018, '#d93a3a');
      S.ball(0.13, '#d93a3a', [0, 1.36, -0.02], [0.3, 0.75, 1.35]);                                            // its crest
      for (var sd = -1; sd <= 1; sd += 2) {
        S.ball(0.2, '#e0a458', [sd * 0.34, 0.97, -0.02], [1.1, 0.85, 1.25]);                                   // bun shoulder pads
        for (var q = 0; q < 3; q++) S.ball(0.03, '#fff0c8', [sd * (0.3 + q * 0.06), 1.125 - q * 0.022, -0.1 + (q * 7 % 3) * 0.09], [1, 0.6, 1.5]);      // sesame seeds
        S.box(0.05, 0.13, 0.04, '#d93a3a', [sd * 0.2, 1.08, 0.2], [0, sd * 0.75, sd * 0.3]);                   // the mask's eye trim
      }
      for (var m = 0; m < 4; m++) S.box(0.17, 0.042, 0.05, '#f2c33c', [0, 0.695 + m * 0.036, at(0.695 + m * 0.036) - 0.004], [0, 0, m % 2 ? 0.32 : -0.32]);      // mustard down his belly
      band(0.53, 0.66, 0.03, '#2c2840');                                                                       // THE CHAMPIONSHIP BELT
      S.cyl(0.24, 0.24, 0.06, 10, '#f2c33c', [0, 0.595, 0.385], [Math.PI / 2, 0, 0], [1.25, 1, 0.9]); S.cyl(0.12, 0.12, 0.07, 10, '#d93a3a', [0, 0.595, 0.395], [Math.PI / 2, 0, 0]); S.ball(0.035, '#ffe98a', [0, 0.595, 0.43]);
      for (var st = -1; st <= 1; st += 2) S.ball(0.06, '#f2c33c', [st * 0.235, 0.595, 0.305], [1, 1, 0.5]);
      return { body: S, leg: limb('#8f2626', 0.16, 0.32, function (N, L) { N.lathe([[0, -L - 0.03], [0.12, -L - 0.03], [0.13, -L + 0.03], [0.1, -L + 0.1], [0.09, -L + 0.14], [0, -L + 0.14]], 8, '#d93a3a', [0, 0, 0.04], undefined, [1, 1, 1.35]); }), hips: [[-0.16, 0.33, 0], [0.16, 0.33, 0]],
        arm: limb('#c4452f', 0.15, 0.5, function (N, L) { N.cyl(0.18, 0.17, 0.08, 8, '#fff6e0', [0, -L + 0.02, 0]); N.ball(0.13, '#f7f4ef', [0, -L - 0.09, 0], [1, 0.95, 1]); }), shoulders: [[-0.45, 0.98, 0], [0.45, 0.98, 0]], armOut: 0.45,
        face: { ex: 0.1, ey: 1.09, ez: 0.275, es: 0.1, my: 0.875, mw: 0.22, mz: 0.315, capeZ: 0.36 }, h: 1.4 };
    },
  };

  // v0.99.51 JELLY BEANS (Mark: "jelly beans in colours with faces and a J"):
  // five colours; a big bean (jelly, jelly1..4) bursts into little ones of
  // its colour (jellylet, jellylet1..4). run3d picks one per bean (e.mk)
  var BEANS = [['#e8384a', '#9a1f2c'], ['#ff8a2a', '#b0561a'], ['#f2d23a', '#a8901a'], ['#5ac85a', '#2f7a33'], ['#9a5ad8', '#5a2a8a']];
  PC3.BEAN_N = BEANS.length;
  function BEAN(i, big) {
    var col = BEANS[i][0], dark = BEANS[i][1], S = new Soup();
    if (big) {
      S.ball(0.42, mottle(col, 0.06), [0, 0.72, 0], [0.85, 1.3, 0.75]);
      S.ball(0.08, '#ffffff', [-0.17, 1.0, 0.22], [0.7, 1.4, 0.5]);                    // shine
      S.box(0.14, 0.045, 0.03, '#ffffff', [-0.03, 0.69, 0.3]);                            // the J
      S.box(0.05, 0.2, 0.03, '#ffffff', [-0.06, 0.6, 0.3]);
      S.box(0.12, 0.05, 0.03, '#ffffff', [0.0, 0.5, 0.29]);
      S.box(0.045, 0.08, 0.03, '#ffffff', [0.05, 0.54, 0.29]);
      eyes(S, 0.11, 0.98, 0.26, 0.09, 0.5);
      grin(S, 0.16, 0, 0.84, 0.29);
      return { body: S, leg: leg(dark, '#191627', 0.09, 0.26), hips: [[-0.15, 0.28, 0], [0.15, 0.28, 0]], h: 1.3 };
    }
    S.ball(0.22, mottle(col, 0.06), [0, 0.38, 0], [0.85, 1.3, 0.75]);
    S.ball(0.05, '#ffffff', [-0.09, 0.52, 0.11], [0.7, 1.4, 0.5]);
    S.box(0.06, 0.1, 0.03, '#ffffff', [-0.02, 0.28, 0.16]);
    eyes(S, 0.06, 0.46, 0.14, 0.055, 0.5);
    grin(S, 0.09, 0, 0.37, 0.155);
    return { body: S, leg: leg(dark, '#191627', 0.06, 0.16), hips: [[-0.08, 0.17, 0], [0.08, 0.17, 0]], h: 0.65 };
  }
  for (var bi = 1; bi < BEANS.length; bi++) (function (i) {
    BUILD['jelly' + i] = function () { return BEAN(i, true); };
    BUILD['jellylet' + i] = function () { return BEAN(i, false); };
  })(bi);

  // ---- pickups, shots, props ------------------------------------------------
  // ---- THE RAINFOREST'S TREES (v0.99.62, Mark: "make variants of the trees ... different size
  // vines and stuff ... more variance"): one builder per species, a VARIANT number picks its shape
  function vh(v, i) { var x = Math.sin((v + 1) * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); }
  // a hanging vine: a strand with leaves along it and a tuft at the end (len units, thick)
  function vine(S, x, y, z, len, th, k) {
    S.box(th, len, th, k % 2 ? '#2f6e2c' : '#3d8a34', [x, y - len / 2, z], [0.05 * ((k % 3) - 1), 0, 0.04 * ((k % 2) * 2 - 1)]);
    for (var b = 0.7, sd = 1; b < len - 0.3; b += 1.05, sd = -sd) S.box(0.26, 0.04, 0.14, (k + Math.round(b)) % 2 ? '#3f8f3e' : '#57a04f', [x + sd * 0.13, y - b, z], [0, 0.4 * sd, -0.5 * sd]);   // small leaves, alternating sides
    S.ball(0.1 + th, '#3f8f3e', [x, y - len, z], [1, 1.4, 1]);
  }
  function vines(S, v, cx, cy, cz, R, n, l0, l1, th) {
    for (var k = 0; k < n; k++) { var a = k / n * 6.28 + vh(v, k) * 0.8, rr = R * (0.55 + vh(v, k + 20) * 0.45); vine(S, cx + Math.cos(a) * rr, cy, cz + Math.sin(a) * rr, l0 + vh(v, k + 40) * (l1 - l0), th, k); }
  }
  function flowers(S, v, cx, cy, cz, R, n, cols) {
    for (var k = 0; k < n; k++) { var a = vh(v, k + 60) * 6.28, rr = Math.sqrt(vh(v, k + 70)) * R; S.ball(0.16, cols[k % cols.length], [cx + Math.cos(a) * rr, cy + vh(v, k + 80) * 0.25, cz + Math.sin(a) * rr], [1, 0.8, 1]); }
  }
  function buttress(S, n, r, h, col) { for (var b = 0; b < n; b++) { var ra = b / n * 6.28 + 0.3; S.box(0.1, h, r * 1.9, col, [Math.cos(ra) * r * 0.95, h * 0.42, Math.sin(ra) * r * 0.95], [0, -ra + 1.57, 0]); } }
  var TREEB = {
    giant: function (S, v) {                     // an EMERGENT giant (8 to 10 high)
      var bark = mottle(['#7a6a52', '#8a7a62', '#6e5e48', '#7d6c54'][v], 0.14), root = '#5e5040';
      if (v === 0) {                             // the classic: umbrella crown, medium vines
        buttress(S, 6, 0.66, 1.2, root); S.cyl(0.62, 1.0, 4.4, 8, bark, [0, 2.2, 0]); S.cyl(0.5, 0.62, 3.8, 8, bark, [0.05, 6.1, 0]);
        S.box(0.5, 2.2, 0.08, mottle('#3f7a36', 0.2), [0.32, 3.4, 0.2], [0, 0.6, 0]);
        S.box(2.0, 0.2, 0.2, root, [0.8, 7.5, 0.1], [0, 0.4, 0.45]); S.box(1.9, 0.2, 0.2, root, [-0.75, 7.6, -0.2], [0, 0.9, -0.5]);
        canopy(S, 0, 8.3, 3.0, 0.9); vines(S, v, 0, 7.6, 0, 2.6, 8, 2.4, 4.4, 0.07);
      } else if (v === 1) {                      // the TALL one: a slim trunk, a high crown + a side crown, a curtain of long vines
        buttress(S, 5, 0.55, 1.4, root); S.cyl(0.5, 0.9, 5.0, 8, bark, [0, 2.5, 0]); S.cyl(0.4, 0.5, 4.6, 8, bark, [0.1, 7.3, 0], [0, 0, 0.03]);
        S.box(1.8, 0.18, 0.18, root, [0.8, 7.0, 0.2], [0, 0.3, 0.6]);
        canopy(S, 0.15, 10.0, 2.4, 2.1); canopy(S, 1.7, 7.3, 1.3, 0.4);
        vines(S, v, 0.15, 9.4, 0, 2.2, 11, 4.0, 7.2, 0.06); vines(S, v + 7, 1.7, 6.9, 0, 1.0, 4, 1.5, 3.0, 0.05);
      } else if (v === 2) {                      // the STRANGLER FIG: a wide flat crown, aerial roots dropping all round
        buttress(S, 7, 0.75, 1.0, root); S.cyl(0.7, 1.1, 6.6, 9, bark, [0, 3.3, 0]);
        for (var a = 0; a < 9; a++) { var ar = a / 9 * 6.28 + 0.2, rd = 0.75 + vh(v, a) * 0.5; S.box(0.09, 6.4, 0.09, root, [Math.cos(ar) * rd, 3.2, Math.sin(ar) * rd], [0.03 * Math.cos(ar), 0, -0.03 * Math.sin(ar)]); }
        canopy(S, 0, 7.1, 3.7, 1.7); vines(S, v, 0, 6.6, 0, 3.2, 5, 0.9, 2.0, 0.06);
      } else {                                   // the FLOWERING one: a crown dotted with blossom, bromeliads on the branches
        buttress(S, 4, 0.6, 1.2, root); S.cyl(0.6, 0.95, 4.2, 8, bark, [0, 2.1, 0]); S.cyl(0.46, 0.6, 3.8, 8, bark, [-0.05, 5.9, 0], [0, 0, -0.04]);
        S.box(2.2, 0.2, 0.2, root, [-0.9, 7.0, 0.1], [0, 0.2, -0.5]); S.box(1.8, 0.2, 0.2, root, [0.8, 7.2, -0.3], [0, 1.2, 0.5]);
        [[-1.7, 7.6, 0.1], [1.5, 7.7, -0.6], [0.2, 6.2, 0.5]].forEach(function (b, n) { S.cyl(0, 0.5, 0.5, 5, n % 2 ? '#e0402a' : '#f08a2a', [b[0], b[1] + 0.2, b[2]]); S.ball(0.2, '#3f8f3e', b, [1.4, 0.6, 1.4]); });
        canopy(S, 0, 8.1, 3.1, 2.9); flowers(S, v, 0, 8.9, 0, 2.6, 18, ['#ff6fa8', '#ffb03a', '#ff8ac0']);
        vines(S, v, 0, 7.5, 0, 2.7, 6, 2.0, 3.6, 0.07);
      }
    },
    jtree: function (S, v) {                     // a JUNGLE TREE (the middle layer, 4 to 6 high)
      var bark = mottle(['#7d6c54', '#6e5e4a', '#857258', '#76664e'][v], 0.12), root = '#5e5040';
      if (v === 0) {
        buttress(S, 4, 0.38, 0.7, root); S.cyl(0.38, 0.6, 3.2, 7, bark, [0, 1.6, 0], [0, 0, 0.05]); S.cyl(0.28, 0.38, 2.2, 7, bark, [0.12, 4.2, 0], [0, 0, 0.1]);
        canopy(S, 0.2, 5.4, 2.0, 0.75); vines(S, v, 0.2, 4.9, 0, 1.4, 4, 1.8, 3.0, 0.06);
      } else if (v === 1) {                      // the LEANER: a bent trunk, the crown off to one side, a curtain of short vines
        buttress(S, 3, 0.36, 0.6, root); S.cyl(0.34, 0.56, 3.0, 7, bark, [0.3, 1.45, 0], [0, 0, -0.2]); S.cyl(0.26, 0.34, 2.2, 7, bark, [0.95, 3.9, 0], [0, 0, -0.35]);
        canopy(S, 1.3, 5.2, 1.9, 1.3); vines(S, v, 1.3, 4.7, 0, 1.7, 10, 0.9, 2.2, 0.05);
      } else if (v === 2) {                      // the FORKED one: two trunks, two crowns
        buttress(S, 4, 0.4, 0.7, root); S.cyl(0.42, 0.62, 2.8, 7, bark, [0, 1.4, 0]);
        S.cyl(0.24, 0.36, 2.6, 7, bark, [-0.5, 3.9, 0], [0, 0, 0.35]); S.cyl(0.24, 0.36, 3.0, 7, bark, [0.55, 4.1, 0.1], [0, 0, -0.3]);
        canopy(S, -1.0, 5.3, 1.5, 0.3); canopy(S, 1.1, 5.9, 1.6, 2.4); vines(S, v, 0, 5.0, 0, 1.8, 5, 1.2, 3.4, 0.06);
      } else {                                   // the SHORT BUSHY one with orange blossom
        buttress(S, 4, 0.36, 0.6, root); S.cyl(0.36, 0.56, 3.2, 7, bark, [0, 1.6, 0]);
        canopy(S, 0, 4.2, 2.2, 3.1); flowers(S, v, 0, 4.8, 0, 1.9, 12, ['#ff9d3b', '#ffd040']); vines(S, v, 0, 3.8, 0, 1.6, 3, 1.2, 2.0, 0.06);   // vines end above the hop height (they are not trunk)
      }
    },
    palm: function (S, v) {                      // a PALM: ringed trunk, fronds that rise then droop, coconuts
      var segs = [9, 12, 7][v], lean = [-0.07, -0.025, -0.13][v], nf = [11, 8, 13][v], fl = [1.4, 1.9, 1.2][v], nc = [4, 2, 6][v];
      var cA = v === 2 ? '#6a9a3a' : '#3f8f3e', cB = v === 2 ? '#8ab04a' : '#57a04f';
      for (var i = 0; i < segs; i++) S.cyl(0.32 - i * 0.013, 0.36 - i * 0.013, 0.62, 6, i % 2 ? '#9a7448' : '#b08a5a', [i * -lean * 1.35, 0.31 + i * 0.6, 0], [0, 0, lean * i]);
      var tx = segs * -lean * 1.35, ty = 0.31 + segs * 0.6 - 0.15;
      for (var f = 0; f < nf; f++) {
        var a = f / nf * 6.28 + v, ca = Math.cos(a), sa = Math.sin(a), col = f % 3 === 0 ? cA : f % 3 === 1 ? cB : '#2f7a34';
        S.box(1.3, 0.07, 0.5, col, [tx + ca * 0.6, ty + 0.12, sa * 0.6], [0, -a, 0.25]);
        S.box(fl, 0.06, 0.42, col, [tx + ca * (1.2 + fl * 0.4), ty - 0.2 - (fl - 1.2) * 0.3, sa * (1.2 + fl * 0.4)], [0, -a, -0.55 - (fl - 1.4) * 0.2]);
      }
      for (var c = 0; c < nc; c++) S.ball(0.18, c % 3 === 2 ? '#8a6a2a' : '#6e4a2e', [tx + Math.cos(c * 1.6) * 0.25, ty - 0.2 - (c > 3 ? 0.2 : 0), Math.sin(c * 1.6) * 0.25]);
    },
    banana: function (S, v) {                    // a BANANA PLANT (v1: taller, a red flower spike, torn leaves)
      var th = v ? 1.8 : 1.3, nl = v ? 8 : 7;
      S.cyl(0.26, 0.4, th, 6, mottle(v ? '#5f7a34' : '#6f8a3a', 0.1), [0, th / 2, 0]);
      for (var f = 0; f < nl; f++) {
        var a = f / nl * 6.28 + 0.2 + v, ca = Math.cos(a), sa = Math.sin(a), col = f % 2 ? '#4aa04a' : '#62b452', yy = th + 0.45 + (f % 3) * 0.12;
        if (v && f % 3 === 0) { S.box(0.8, 0.05, 0.62, col, [ca * 0.5, yy, sa * 0.5], [0, -a, 0.5]); S.box(0.7, 0.05, 0.5, col, [ca * 1.3, yy - 0.2, sa * 1.3], [0, -a, 0.1]); }
        else S.box(1.7, 0.05, 0.62, col, [ca * 0.85, yy, sa * 0.85], [0, -a, 0.55 - (f % 2) * 0.35]);
      }
      if (v) { for (var b = 0; b < 5; b++) S.box(0.3, 0.12, 0.12, '#e0402a', [0.3 + (b % 2) * 0.1, th - 0.1 - b * 0.22, 0.2], [0, 0, (b % 2 ? 0.5 : -0.5)]); }
      else { S.ball(0.22, '#f2d040', [0.22, 1.2, 0.1], [0.9, 1.5, 0.9]); S.ball(0.1, '#7a3a5a', [0.22, 0.85, 0.1]); }
    },
    cacao: function (S, v) {                     // a CACAO tree: pods right on the trunk (v1: a bigger crown, more pods, a vine)
      S.cyl(0.3, 0.42, v ? 2.4 : 2.0, 6, mottle(v ? '#6e4a2e' : '#7a5232', 0.1), [0, v ? 1.2 : 1.0, 0]);
      canopy(S, 0, v ? 3.15 : 2.75, v ? 1.55 : 1.25, 0.3 + v);
      var pc = v ? ['#e0c03a', '#d9822b', '#a8b040', '#b0532a'] : ['#d9822b', '#b0532a', '#e0a33a', '#8a4a2a'], np = v ? 11 : 7;
      for (var p = 0; p < np; p++) { var pa = p * 0.9; S.ball(0.16, pc[p % 4], [Math.cos(pa) * 0.26, 0.6 + (p % 5) * 0.3, Math.sin(pa) * 0.26], [0.8, 1.35, 0.8]); }
      if (v) vine(S, 0.9, 2.8, 0.3, 1.8, 0.05, 1);
    },
  };
  // v0.99.84 CITY + PARK TREES (Main Street): a leafy round crown in cel tones, not a lollipop.
  // v 0 a street oak, 1 a taller elm with two crowns, 2 a pink BLOSSOM tree
  function crown(S, cx, cy, R, sd, CC) {
    var n, a, rr; S.ball(R * 0.92, mottle(CC[0], 0.1), [cx, cy - R * 0.2, 0], [1.05, 0.62, 1.05]);
    for (n = 0; n < 7; n++) { a = n / 7 * 6.28 + sd; rr = R * 0.58; S.ball(R * 0.5, mottle(CC[1 + n % 2], 0.12), [cx + Math.cos(a) * rr, cy + ((n * 3) % 4 - 1) * 0.11 * R, Math.sin(a) * rr], [1.1, 0.8, 1.1]); }
    for (n = 0; n < 5; n++) { a = n / 5 * 6.28 + sd + 0.6; S.ball(R * 0.42, mottle(CC[2 + n % 2], 0.1), [cx + Math.cos(a) * R * 0.36, cy + R * 0.42, Math.sin(a) * R * 0.36], [1.1, 0.75, 1.1]); }
    S.ball(R * 0.36, mottle(CC[3], 0.08), [cx - R * 0.1, cy + R * 0.66, R * 0.08], [1.1, 0.7, 1.1]);
  }
  TREEB.oak = function (S, v) {
    var bark = mottle(['#6b4c34', '#75583e', '#5e4438'][v], 0.12), G = [['#2f6a34', '#3f8440', '#549c4a', '#76b858'], ['#356e2e', '#4a8a38', '#64a444', '#8cc054'], ['#b8527e', '#e07aa6', '#f29cc0', '#ffd0e2']][v];
    buttress(S, 4, 0.24, 0.3, bark);
    if (v === 1) { S.cyl(0.24, 0.38, 2.3, 7, bark, [0, 1.15, 0]); S.box(1.0, 0.14, 0.14, bark, [0.36, 2.1, 0], [0, 0.2, 0.7]); crown(S, -0.1, 3.55, 1.25, 0.7, G); crown(S, 0.95, 2.75, 0.75, 2.0, G); }
    else { S.cyl(0.26, 0.4, 1.9, 7, bark, [0, 0.95, 0]); S.box(0.9, 0.13, 0.13, bark, [0.3, 1.7, 0.05], [0, 0.4, 0.75]); S.box(0.8, 0.12, 0.12, bark, [-0.28, 1.75, -0.05], [0, 0.3, -0.75]); crown(S, 0, 2.95, v ? 1.3 : 1.4, 0.3 + v, G); if (v === 2) flowers(S, v, 0, 3.3, 0, 1.2, 14, ['#ffffff', '#ffe0ee', '#ff9cc4']); }
  };
  function GLOBE(S, c, hi2) { for (var k = 0; k < 6; k++) { var g = k / 6 * 6.283; S.box(0.12, 0.95, 0.12, '#7f8aa8', [Math.cos(g) * 0.72, 0.45, Math.sin(g) * 0.72]); } S.cyl(1.7, 1.7, 0.1, 12, '#4b5068', [0, 0.05, 0]); S.ball(1.0, c, [0, 1.35, 0]); S.cyl(2.04, 2.04, 0.2, 12, '#e8eef8', [0, 1.35, 0]); S.cyl(1.2, 1.2, 0.12, 12, hi2, [0, 2.2, 0]); S.cyl(0.5, 0.6, 0.4, 8, '#4b5068', [0, 2.42, 0]); S.box(0.4, 0.4, 0.1, '#ffffff', [0, 1.75, 0.92], [-0.4, 0, 0]); S.box(0.06, 0.2, 0.12, '#e2452e', [0.04, 1.78, 0.95], [-0.4, 0, 0.6]); for (k = 0; k < 7; k++) S.box(0.3, 0.05, 0.08, '#c9d1e0', [1.02, 0.3 + k * 0.3, 0]); }
  // v0.99.85 FRUIT TREES (ADVENTURE PARK's orchard): apples, oranges, lemons
  TREEB.fruit = function (S, v) {
    var bark = mottle('#6f5136', 0.12), G = [['#2f6a34', '#3f8440', '#549c4a', '#76b858'], ['#2f6e3c', '#3c8a4a', '#53a35a', '#7cc06c'], ['#4a7a2e', '#649a3a', '#82b448', '#a8d060']][v], FC = ['#e2342c', '#ff9a2e', '#ffe14d'][v];
    buttress(S, 4, 0.2, 0.26, bark); S.cyl(0.24, 0.36, 1.5, 7, bark, [0, 0.75, 0]); S.box(0.8, 0.12, 0.12, bark, [0.28, 1.4, 0.05], [0, 0.4, 0.7]); S.box(0.7, 0.12, 0.12, bark, [-0.26, 1.4, -0.05], [0, 0.3, -0.7]); crown(S, 0, 2.35, 1.2, 0.5 + v, G);
    for (var k = 0; k < 17; k++) { var a = k * 2.4, y = 1.75 + ((k * 5) % 11) / 11 * 1.35, r = Math.sqrt(Math.max(0.05, 1 - Math.pow((y - 2.4) / 1.05, 2))) * 1.24; S.ball(0.17, k % 5 ? FC : '#ffffff', [Math.cos(a) * r, y, Math.sin(a) * r]); if (k % 5 === 0) S.ball(0.17, FC, [Math.cos(a) * r, y - 0.03, Math.sin(a) * r], [1.02, 0.95, 1.02]); }
  };
  var TREE_VARIANTS = PC3.TREE_VARIANTS = { snowpine: 3, fruit: 3, oak: 3, giant: 4, jtree: 4, palm: 3, banana: 2, cacao: 2 };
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
      // v0.96.1: leaves get a little texture - each facet a slightly different
      // green, plus a few small clumps (Mark: "just a little bit")
      S.cyl(0.18, 0.26, 1.1, 5, mottle('#5c4033', 0.08), [0, 0.55, 0]);
      S.ball(0.75, mottle('#3f6b3d', 0.12), [0, 1.55, 0], [1, 0.9, 1]); S.ball(0.5, mottle('#57895a', 0.1), [0.15, 2.1, 0.05]);
      S.ball(0.26, '#4e8650', [-0.5, 1.8, 0.3]); S.ball(0.22, '#64995d', [0.45, 1.45, -0.45]); S.ball(0.2, '#365f35', [0.1, 1.2, 0.6]);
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
    // CONSTRUCTION YARD (v0.88.0): a unit scaffold block (scaled per platform:
    // 1 x 1 x 1, feet at 0) and a unit ramp plank (scaled + tilted per ramp)
    scaffold: function (S) {
      S.box(1, 0.08, 1, '#c9a032', [0, 0.96, 0]);                                    // deck
      S.box(1.02, 0.04, 1.02, '#191627', [0, 0.91, 0]);
      for (var i = 0; i < 4; i++) S.box(0.06, 0.92, 0.06, '#8b879f', [(i % 2 ? 0.45 : -0.45), 0.46, (i < 2 ? 0.45 : -0.45)]);
      for (var j = 0; j < 2; j++) S.box(0.92, 0.05, 0.05, '#6d6a8e', [0, 0.3 + j * 0.3, 0.45 * (j ? 1 : -1)]);
      for (var k = 0; k < 6; k++) S.box(0.16, 0.06, 0.02, k % 2 ? '#191627' : '#f2c33c', [-0.4 + k * 0.16, 0.99, 0.5]);   // hazard stripe
    },
    ramp: function (S) {
      S.box(1, 0.12, 1, '#9a6b3d', [0, 0, 0]);
      for (var k = 0; k < 5; k++) S.box(1.02, 0.03, 0.04, '#6e4a28', [0, 0.07, -0.4 + k * 0.2]);
      for (var sd = -1; sd <= 1; sd += 2) S.box(0.06, 0.1, 1, '#f2c33c', [sd * 0.5, 0.08, 0]);
    },
    // MAIN STREET v2 (v0.99.37, docs/MAP_DESIGN.md): the construction kit,
    // the market, the skate park, the pedestrian street, the quarantine field
    girder: function (S) {                       // an I-beam lying on the ground, 1 unit long (scaled along X)
      S.box(1, 0.06, 0.42, mottle('#d9622b', 0.06), [0, 0.03, 0]); S.box(1, 0.06, 0.42, mottle('#d9622b', 0.06), [0, 0.39, 0]);
      S.box(1, 0.32, 0.07, '#b84f22', [0, 0.21, 0]);
    },
    frame: function (S) {                        // a two-storey steel skeleton, 3 x 3 units, walk-through
      var P = [-1.4, 0, 1.4], i, j;
      for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) if (i !== 1 || j !== 1) S.box(0.16, 4.8, 0.16, mottle('#d9622b', 0.05), [P[i], 2.4, P[j]]);
      [2.4, 4.8].forEach(function (y) {
        for (i = 0; i < 3; i++) { S.box(2.96, 0.14, 0.12, '#c4552a', [0, y, P[i]]); S.box(0.12, 0.14, 2.96, '#c4552a', [P[i], y, 0]); }
      });
      S.box(1.4, 0.06, 1.4, '#9a948a', [-0.7, 2.5, -0.7]);                            // a laid deck panel
      for (i = 0; i < 4; i++) S.box(0.05, 1.9, 0.05, '#8b879f', [-1.4 + i * 0.93, 3.5, 1.4], [0, 0, 0.5]);   // bracing
    },
    crane: function (S) {                        // THE TOWER CRANE (the site's landmark)
      S.box(2.6, 0.6, 2.6, '#9a948a', [0, 0.3, 0]);
      for (var c = 0; c < 4; c++) S.box(0.12, 15, 0.12, '#f2c33c', [(c % 2 ? 0.45 : -0.45), 8.1, (c < 2 ? 0.45 : -0.45)]);
      for (var k = 0; k < 12; k++) { S.box(1.0, 0.08, 0.08, '#e0b02c', [0, 1.2 + k * 1.2, 0.45], [0, 0, k % 2 ? 0.6 : -0.6]); S.box(0.08, 0.08, 1.0, '#e0b02c', [0.45, 1.8 + k * 1.2, 0], [k % 2 ? 0.6 : -0.6, 0, 0]); }
      S.box(1.3, 1.0, 1.1, '#f2c33c', [0, 16.0, 0.9]); S.box(0.9, 0.5, 0.05, '#7fd4f4', [0, 16.1, 1.47]);
      S.box(17, 0.5, 0.7, '#f2c33c', [6.5, 16.9, 0]); S.box(5, 0.5, 0.7, '#f2c33c', [-3.2, 16.9, 0]);
      S.box(1.6, 1.4, 1.0, '#8b879f', [-5.0, 16.2, 0]);
      S.cyl(0.06, 0.06, 6, 4, '#2c2840', [11, 13.6, 0]); S.box(0.5, 0.5, 0.5, '#d93a3a', [11, 10.4, 0]);
      S.cyl(0.0, 0.6, 2.2, 4, '#f2c33c', [0, 18.2, 0]);
    },
    rubble: function (S) {                       // a heap of broken concrete, brick and rebar
      for (var k = 0; k < 9; k++) {
        var a = hash(k, 61) * 6.3, r = hash(k, 62) * 0.55, sz = 0.22 + hash(k, 63) * 0.32;
        S.box(sz * 1.4, sz * 0.7, sz, k % 3 ? mottle('#a39d92', 0.1) : mottle('#b5674a', 0.1), [Math.cos(a) * r, sz * 0.3 + (0.55 - r) * 0.35, Math.sin(a) * r], [hash(k, 64) * 0.6, a, hash(k, 65) * 0.5]);
      }
      S.ball(0.5, mottle('#8f897e', 0.12), [0, 0.1, 0], [1.3, 0.5, 1.1]);
      for (var q = 0; q < 3; q++) S.box(0.04, 0.7, 0.04, '#7a4a32', [-0.2 + q * 0.18, 0.45, 0.1], [0.4 - q * 0.3, 0, 0.5 - q * 0.4]);
    },
    cone: function (S) { S.box(0.42, 0.05, 0.42, '#191627', [0, 0.025, 0]); S.cyl(0.06, 0.32, 0.7, 8, '#ff7a2a', [0, 0.38, 0]); S.cyl(0.18, 0.24, 0.12, 8, '#ffffff', [0, 0.42, 0]); },
    barrier: function (S) {                      // a jersey barrier, 1.4 units long (v0.99.84: it was a crumpled cone with its stripes floating beside it)
      S.box(1.44, 0.2, 0.52, '#cfccc4', [0, 0.1, 0]); S.box(1.42, 0.16, 0.38, '#dcd9d1', [0, 0.27, 0]); S.box(1.4, 0.42, 0.22, '#eceae4', [0, 0.54, 0]);
      for (var k = 0; k < 5; k++) S.box(0.28, 0.2, 0.24, k % 2 ? '#f7f4ef' : '#e2452e', [-0.56 + k * 0.28, 0.6, 0]);
    },
    flood: function (S) {                        // a site / skate park floodlight on a tall pole
      S.box(0.4, 0.12, 0.4, '#3a3550', [0, 0.06, 0]); S.cyl(0.1, 0.14, 5.0, 6, '#5a5678', [0, 2.5, 0]);
      S.box(1.3, 0.1, 0.1, '#3a3550', [0, 5.0, 0]); S.box(1.3, 0.55, 0.22, '#2c2840', [0, 5.3, 0.08], [0.35, 0, 0]);
    },
    floodGlow: function (S) { S.box(1.16, 0.42, 0.05, '#fff6c8', [0, 5.3, 0.21], [0.35, 0, 0]); },
    stall: function (S) {                        // a market stall: a table of produce under a striped canopy
      for (var c = 0; c < 4; c++) S.box(0.08, 1.9, 0.08, '#7a5a3a', [(c % 2 ? 0.92 : -0.92), 0.95, (c < 2 ? 0.5 : -0.5)]);
      S.box(1.9, 0.1, 1.0, '#9a6b3d', [0, 0.78, 0]); S.box(1.86, 0.7, 0.06, '#7a5a3a', [0, 0.4, 0.48]);
      for (var k = 0; k < 6; k++) S.box(0.34, 0.08, 1.24, k % 2 ? '#ffffff' : '#d93a3a', [-0.85 + k * 0.34, 2.0 + (k % 2) * 0.02, 0], [0.18, 0, 0]);
      var FR = ['#ff6b3a', '#a8e04a', '#f2c33c', '#d93a3a', '#ff9ecb'];
      for (var f = 0; f < 5; f++) { S.box(0.3, 0.12, 0.34, '#b07a46', [-0.7 + f * 0.35, 0.89, 0.05]); S.ball(0.12, FR[f], [-0.7 + f * 0.35, 1.0, 0.05], [1.2, 0.6, 1.2]); }
    },
    container: function (S) {                    // a shipping container / site office, 1 x 1 x 1 scaled
      S.box(1, 1, 1, '#ffffff', [0, 0.5, 0]);
      for (var k = 0; k < 9; k++) { S.box(0.03, 0.9, 1.01, '#e2e2e2', [-0.44 + k * 0.11, 0.5, 0]); }
      S.box(1.01, 0.06, 1.01, '#cfcfcf', [0, 0.98, 0]); S.box(1.01, 0.06, 1.01, '#cfcfcf', [0, 0.03, 0]);
    },
    ledge: function (S) { S.box(1, 0.45, 1, mottle('#b9bcc2', 0.05), [0, 0.225, 0]); S.box(1.02, 0.04, 1.02, '#8b8f9a', [0, 0.45, 0]); },
    rail: function (S) {                         // a grind rail, 1 unit long (scaled along X)
      for (var sd = -1; sd <= 1; sd += 2) S.box(0.06, 0.45, 0.06, '#5a5678', [sd * 0.42, 0.225, 0]);
      S.cyl(0.08, 0.08, 1.0, 6, '#cfd4e8', [0, 0.48, 0], [0, 0, Math.PI / 2]);
    },
    bollard: function (S) { S.cyl(0.18, 0.2, 0.8, 8, '#3a3550', [0, 0.4, 0]); S.cyl(0.2, 0.2, 0.08, 8, '#f2c33c', [0, 0.62, 0]); S.ball(0.1, '#3a3550', [0, 0.82, 0]); },
    sitefence: function (S) {                    // a chain-link site fence panel, 1 unit long (scaled along X)
      for (var sd = -1; sd <= 1; sd += 2) { S.box(0.07, 1.6, 0.07, '#8b879f', [sd * 0.48, 0.8, 0]); S.box(0.3, 0.1, 0.3, '#5a5678', [sd * 0.48, 0.05, 0]); }
      S.box(1, 0.05, 0.05, '#8b879f', [0, 1.55, 0]); S.box(1, 0.05, 0.05, '#8b879f', [0, 0.25, 0]);
      for (var k = 0; k < 7; k++) { S.box(0.02, 1.3, 0.02, '#b8bcc8', [-0.42 + k * 0.14, 0.9, 0], [0, 0, 0.5]); S.box(0.02, 1.3, 0.02, '#b8bcc8', [-0.42 + k * 0.14, 0.9, 0], [0, 0, -0.5]); }
      S.box(0.5, 0.26, 0.02, '#f2c33c', [0, 1.05, 0.04]);
    },
    holoPost: function (S) { S.box(0.36, 0.5, 0.36, '#3a3550', [0, 0.25, 0]); S.cyl(0.12, 0.16, 7.2, 6, '#5a5678', [0, 3.6, 0]); S.box(0.3, 0.3, 0.3, '#2c2840', [0, 7.3, 0]); },
    holoGlow: function (S) { S.box(0.2, 0.2, 0.2, '#35d0ff', [0, 7.3, 0]); S.box(0.24, 0.12, 0.24, '#35d0ff', [0, 0.55, 0]); },
    // SHRINES: charge (a crystal on a stone plinth), challenge (a purple star altar)
    shrineC: function (S) {
      S.cyl(1.3, 1.5, 0.3, 8, '#5a5678', [0, 0.15, 0]); S.cyl(0.6, 0.8, 0.9, 6, '#6d6a8e', [0, 0.75, 0]);
      S.gem(0.42, '#a8e04a', [0, 1.75, 0], [1, 1.6, 1]);
    },
    shrineX: function (S) {
      S.cyl(1.4, 1.6, 0.3, 6, '#2c2840', [0, 0.15, 0]); S.cyl(0.9, 1.1, 0.5, 6, '#3a3550', [0, 0.55, 0]);
      for (var k = 0; k < 5; k++) { var a = k / 5 * Math.PI * 2; S.box(0.12, 0.6, 0.12, '#b45ce8', [Math.sin(a) * 0.45, 1.1, Math.cos(a) * 0.45], [0, 0, 0]); }
      S.gem(0.3, '#b45ce8', [0, 1.6, 0], [1, 1.3, 1]);
    },
    pad: function (S) {
      // a JUMP PAD: launches you onto rooftops
      S.cyl(1.4, 1.5, 0.14, 10, '#2c2840', [0, 0.07, 0]);
      S.cyl(1.1, 1.1, 0.06, 10, '#35d0ff', [0, 0.16, 0]);
      for (var k = 0; k < 3; k++) S.box(0.5 - k * 0.12, 0.04, 0.1, '#e8fbff', [0, 0.2, -0.25 + k * 0.22], [0, 0, 0]);
    },
    crown: function (S) {
      // an elite's gold crown (Megabonk: stronger enemies wear one)
      for (var i = 0; i < 4; i++) S.box(i % 2 ? 0.08 : 0.5, 0.14, i % 2 ? 0.5 : 0.08, '#f2c33c', [i === 1 ? 0.21 : i === 3 ? -0.21 : 0, 0, i === 0 ? 0.21 : i === 2 ? -0.21 : 0]);
      for (var k = 0; k < 8; k++) { var a = k / 8 * Math.PI * 2; S.box(0.07, 0.14, 0.07, k % 2 ? '#ffe28a' : '#f2c33c', [Math.sin(a) * 0.22, 0.13, Math.cos(a) * 0.22]); }
      S.gem(0.06, '#ff6b6b', [0, 0.02, 0.25], [1, 1.3, 0.6]);
    },
    // BOSS PORTAL (v0.90.0): a standing ring on a stone base (the glow is fx)
    portal: function (S) {
      S.cyl(2.6, 2.9, 0.3, 10, '#2c2840', [0, 0.15, 0]); S.cyl(2.2, 2.2, 0.06, 10, '#b45ce8', [0, 0.32, 0]);
      S.torus(2.6, 0.32, 14, '#7a3fbf', [0, 1.6, 0], [Math.PI / 2, 0, 0]);
      for (var k = 0; k < 6; k++) { var a = k / 6 * Math.PI * 2; S.gem(0.16, '#ff6b6b', [Math.cos(a) * 1.3, 1.6 + Math.sin(a) * 1.3, 0], [1, 1.4, 1]); }
      for (var sd = -1; sd <= 1; sd += 2) S.box(0.3, 0.5, 0.4, '#3a3550', [sd * 1.25, 0.25, 0]);
    },
    arenaPost: function (S) { S.cyl(0.3, 0.4, 1.6, 6, '#3a3550', [0, 0.8, 0]); S.gem(0.22, '#ff6b6b', [0, 1.8, 0], [1, 1.5, 1]); },
    // ADVENTURE PARK models (v0.99.3)
    pine: function (S) {                         // v0.99.85 five shaggy skirts of boughs (it was three plain cones)
      S.cyl(0.16, 0.24, 0.8, 6, mottle('#5c4033', 0.08), [0, 0.4, 0]);
      for (var r = 0; r < 5; r++) { var y = 0.72 + r * 0.42, w = 0.86 - r * 0.15, c = ['#24583a', '#2f6b3f', '#3a7d48', '#468c52', '#57a05c'][r]; S.cyl(w * 0.7, w * 1.75, 0.34, 9, mottle(c, 0.12), [0, y, 0]); for (var b = 0; b < 8; b++) { var a = b / 8 * 6.283 + r * 0.4; S.box(w * 0.5, 0.09, 0.2, b % 2 ? c : '#5fa862', [Math.cos(a) * w * 0.82, y - 0.17, Math.sin(a) * w * 0.82], [0, -a, -0.38]); } }
      S.cyl(0, 0.42, 0.6, 7, mottle('#62ad66', 0.1), [0, 2.9, 0]);
    },
    rock: function (S) { S.ball(0.55, mottle('#8a877d', 0.14), [0, 0.25, 0], [1, 0.6, 0.85]); S.ball(0.3, mottle('#9d9a8f', 0.1), [0.25, 0.45, 0.1], [1, 0.7, 1]); },
    bush: function (S) { S.ball(0.42, mottle('#3f8a3e', 0.14), [0, 0.32, 0], [1.2, 0.8, 1]); S.ball(0.3, mottle('#57a04f', 0.12), [0.25, 0.45, 0.1]); S.ball(0.26, mottle('#4b9446', 0.12), [-0.25, 0.4, -0.1]); },
    hedge: function (S) { S.box(1, 1, 1, mottle('#2f6b33', 0.1), [0, 0.5, 0]); S.box(1.02, 0.08, 1.02, mottle('#4b8f45', 0.12), [0, 1.0, 0]); },
    slide: function (S) {
      S.box(0.08, 1.4, 0.08, '#d93a3a', [-0.9, 0.7, -0.2]); S.box(0.08, 1.4, 0.08, '#d93a3a', [-0.9, 0.7, 0.2]);
      S.box(0.5, 0.08, 0.5, '#f2c33c', [-0.9, 1.4, 0]); S.box(1.9, 0.06, 0.4, '#35d0ff', [0.05, 0.75, 0], [0, 0, -0.68]);
      for (var k = 0; k < 4; k++) S.box(0.06, 0.06, 0.44, '#8b879f', [-1.05, 0.3 + k * 0.3, 0]);
    },
    swings: function (S) {
      for (var sd = -1; sd <= 1; sd += 2) { S.box(0.08, 1.6, 0.08, '#d93a3a', [sd * 0.9, 0.8, -0.3], [0.2, 0, 0]); S.box(0.08, 1.6, 0.08, '#d93a3a', [sd * 0.9, 0.8, 0.3], [-0.2, 0, 0]); }
      S.box(1.9, 0.08, 0.08, '#f2c33c', [0, 1.55, 0]);
      for (var q = -1; q <= 1; q += 2) { S.box(0.02, 1.0, 0.02, '#cfd4e8', [q * 0.4, 1.05, 0]); S.box(0.3, 0.05, 0.16, '#35d0ff', [q * 0.4, 0.55, 0]); }
    },
    // ROLLERS (v0.99.5, Megabonk's tumbling bones): a meatball / a coconut
    meatball: function (S) { S.ball(0.42, mottle('#8a4a2e', 0.16), [0, 0, 0]); S.box(0.2, 0.05, 0.2, '#d93a3a', [0, 0.38, 0]); eyes(S, 0.12, 0.08, 0.36, 0.1, 0.6); },
    coconut: function (S) { S.ball(0.42, mottle('#6e4a2e', 0.16), [0, 0, 0]); for (var k = 0; k < 3; k++) S.ball(0.06, '#3a2a1a', [(k - 1) * 0.12, 0.12, 0.38]); eyes(S, 0.12, -0.02, 0.38, 0.09, 0.6); },
    gumball: function (S) { S.ball(0.42, mottle('#35d0ff', 0.08), [0, 0, 0]); S.ball(0.1, '#ffffff', [-0.15, 0.2, 0.3]); eyes(S, 0.12, 0.05, 0.38, 0.1, 0.6); },
    // ---- v0.99.60 THE JUNGLE ISLAND -------------------------------------------------------
    // v0.99.61 THE RAINFOREST (Mark: "more foresty than jungle ... a more lush canopy and higher trees")
    // v0.99.61-62 THE RAINFOREST: each species is a builder in TREEB with VARIANTS
    // (Mark: "variants of the trees ... different size vines"); giant1.. are registered below
    giant: function (S) { TREEB.giant(S, 0); },
    oak: function (S) { TREEB.oak(S, 0); },
    fruit: function (S) { TREEB.fruit(S, 0); },
    strut: function (S) { S.box(0.17, 1, 0.17, '#f4efe4', [0, 0.5, 0]); S.box(0.34, 0.03, 0.34, '#8f8778', [0, 0.015, 0]); },      // v0.99.85 a coaster leg (scaled to its height)
    // v0.99.85 the VEGGIE PATCH's giant stalks, and the mound of dirt a digging BROCCOLISK pushes up
    sprout: function (S) {
      S.cyl(1.5, 1.8, 0.36, 9, mottle('#5b3f26', 0.12), [0, 0.18, 0]); S.cyl(0.62, 1.0, 0.7, 8, '#ff8a3c', [0, 0.6, 0]); S.cyl(0.7, 0.64, 0.12, 8, '#e06f24', [0, 0.98, 0]);
      for (var k = 0; k < 7; k++) { var a = k / 7 * 6.283, l = 1.7 + (k % 3) * 0.35; S.box(0.12, l, 0.12, '#5aa83c', [Math.cos(a) * 0.34, 1.0 + l / 2, Math.sin(a) * 0.34], [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3]); S.ball(0.34, k % 2 ? '#6fc24a' : '#4f9a3a', [Math.cos(a) * 0.72, 1.0 + l, Math.sin(a) * 0.72], [1, 0.8, 1]); S.ball(0.24, '#8fd866', [Math.cos(a) * 0.6, 0.75 + l * 0.75, Math.sin(a) * 0.6]); }
    },
    dirtmound: function (S) { S.ball(0.62, mottle('#7a5836', 0.14), [0, 0.02, 0], [1.2, 0.72, 1.2]); for (var k = 0; k < 9; k++) { var a = k * 0.72; S.box(0.24, 0.2, 0.24, k % 2 ? '#5b3f26' : '#8a6540', [Math.cos(a) * (0.5 + (k % 3) * 0.1), 0.16 + (k % 4) * 0.08, Math.sin(a) * (0.5 + (k % 3) * 0.1)], [0.4 * k, a, 0.3]); } },
    // v0.99.84 the construction DIG's excavator (tracks, a cab, a bent arm with a toothed bucket; +Z = forward)
    digger: function (S) {
      for (var sd = -1; sd <= 1; sd += 2) { S.box(0.5, 0.5, 2.3, '#33364a', [sd * 0.72, 0.27, 0]); for (var k = -2; k <= 2; k++) S.cyl(0.34, 0.34, 0.54, 8, '#5a5f78', [sd * 0.72, 0.25, k * 0.46], [0, 0, Math.PI / 2]); }
      S.box(1.5, 0.2, 1.4, '#2b2e40', [0, 0.6, -0.1]); S.box(1.7, 0.75, 1.9, '#f2b62c', [0, 1.05, -0.35]); S.box(1.72, 0.12, 1.92, '#c98d18', [0, 0.72, -0.35]); S.box(1.3, 0.3, 0.6, '#33364a', [0.1, 1.45, -0.98]);
      S.box(0.8, 1.0, 0.95, '#f2b62c', [-0.42, 1.85, 0.12]); S.box(0.7, 0.62, 0.05, '#8fd4f2', [-0.42, 1.95, 0.61]); S.box(0.05, 0.6, 0.7, '#8fd4f2', [-0.84, 1.95, 0.12]); S.box(0.9, 0.1, 1.05, '#33364a', [-0.42, 2.4, 0.12]); S.box(0.16, 0.1, 0.16, '#ff7a3c', [-0.42, 2.5, 0.12]);
      S.box(0.3, 0.36, 1.9, '#f2b62c', [0.36, 2.0, 1.2], [-0.75, 0, 0]); S.box(0.26, 0.3, 1.5, '#e0a322', [0.36, 1.95, 2.3], [0.95, 0, 0]); S.cyl(0.26, 0.26, 0.4, 7, '#33364a', [0.36, 2.62, 1.86], [0, 0, Math.PI / 2]);
      S.box(0.86, 0.6, 0.5, '#6d7190', [0.36, 1.05, 2.78], [0.35, 0, 0]); for (k = -1; k <= 1; k++) S.box(0.14, 0.22, 0.1, '#cfd4e8', [0.36 + k * 0.28, 0.72, 2.98], [0.35, 0, 0]);
    },
    // BIG FRANK's ring: a corner post with its padded turnbuckle
    ringpost: function (S) { S.cyl(0.9, 1.0, 0.16, 8, '#2b3350', [0, 0.08, 0]); S.cyl(0.26, 0.3, 2.7, 8, '#cfd4e8', [0, 1.4, 0]); S.box(0.44, 0.44, 0.44, '#e2283c', [0, 0.95, 0]); S.box(0.44, 0.44, 0.44, '#f7f4ef', [0, 1.6, 0]); S.box(0.44, 0.44, 0.44, '#2f62c8', [0, 2.25, 0]); S.ball(0.2, '#ffc93c', [0, 2.86, 0]); },
    bun: function (S) { S.ball(0.5, '#e0a04a', [0, 0, 0], [1.7, 0.62, 0.85]); S.ball(0.42, '#f6dca0', [0, 0.1, 0], [1.72, 0.5, 0.8]); for (var k = 0; k < 7; k++) S.box(0.07, 0.05, 0.1, '#fff3cf', [(k - 3) * 0.2, 0.33, (k % 3 - 1) * 0.16]); },
    jtree: function (S) { TREEB.jtree(S, 0); },
    palm: function (S) { TREEB.palm(S, 0); },
    banana: function (S) { TREEB.banana(S, 0); },
    cacao: function (S) { TREEB.cacao(S, 0); },
    fern: function (S) {                         // a big FERN (the jungle floor)
      for (var f = 0; f < 9; f++) { var a = f / 9 * 6.28, ca = Math.cos(a), sa = Math.sin(a); S.box(1.0, 0.04, 0.26, f % 2 ? '#3f8f3e' : '#2f7a34', [ca * 0.45, 0.42, sa * 0.45], [0, -a, 0.55]); S.box(0.7, 0.04, 0.2, f % 2 ? '#3f8f3e' : '#2f7a34', [ca * 1.05, 0.58, sa * 1.05], [0, -a, -0.35]); }
      S.ball(0.22, '#2a6a2a', [0, 0.2, 0]);
    },
    tent: function (S) {                         // a base camp tent
      S.cyl(0, 2.0, 1.5, 3, mottle('#e07a30', 0.06), [0, 0.75, 0], [0, 0, 0], [1, 1, 1.5]);
      S.box(0.5, 0.9, 0.05, '#5a2a10', [0, 0.45, -0.62]); S.box(0.06, 1.7, 0.06, '#6e4a2e', [0, 0.85, -1.0]);
      S.box(0.04, 0.04, 1.2, '#cfd4e8', [0.75, 0.2, -0.9], [0.5, 0, 0]); S.box(0.04, 0.04, 1.2, '#cfd4e8', [-0.75, 0.2, -0.9], [0.5, 0, 0]);
    },
    campfire: function (S) {
      for (var i = 0; i < 8; i++) S.ball(0.18, '#8a877d', [Math.cos(i * 0.785) * 0.55, 0.1, Math.sin(i * 0.785) * 0.55], [1, 0.7, 1]);
      S.box(0.9, 0.14, 0.14, '#5a3a22', [0, 0.12, 0], [0, 0.4, 0]); S.box(0.9, 0.14, 0.14, '#6e4a2e', [0, 0.16, 0], [0, -0.6, 0]);
    },
    fireGlow: function (S) { S.cyl(0, 0.55, 0.85, 6, '#ff9d3b', [0, 0.55, 0]); S.cyl(0, 0.32, 0.55, 6, '#ffe28a', [0.04, 0.45, 0.03]); },
    radio: function (S) {                        // the camp's radio mast
      S.box(0.12, 5.0, 0.12, '#cfd4e8', [0, 2.5, 0]); for (var i = 0; i < 6; i++) S.box(0.7 - i * 0.08, 0.05, 0.05, '#cfd4e8', [0, 0.6 + i * 0.75, 0]);
      S.box(0.6, 0.5, 0.4, '#3f6a3a', [0.4, 0.25, 0]); S.ball(0.14, '#ff3a3a', [0, 5.1, 0]);
    },
    idolhead: function (S) {                     // THE IDOL: a giant chocolate-stone head (the plaza's landmark)
      var st = mottle('#8a6a4a', 0.08);
      S.box(2.4, 2.6, 2.1, st, [0, 1.3, 0]); S.box(2.6, 0.5, 2.3, mottle('#6e5238', 0.06), [0, 2.75, 0]);       // head + its band
      S.box(2.0, 0.2, 0.1, '#5a4230', [0, 2.15, 1.06]);                                                       // the brow
      for (var sd = -1; sd <= 1; sd += 2) { S.box(0.55, 0.35, 0.1, '#2c2018', [sd * 0.55, 1.85, 1.07]); S.box(0.3, 0.7, 0.4, st, [sd * 1.3, 1.4, 0.2]); }   // eyes, ears
      S.box(0.6, 0.7, 0.35, mottle('#7a5a3e', 0.08), [0, 1.35, 1.18]);                                        // the nose
      S.box(1.2, 0.3, 0.15, '#5a4230', [0, 0.75, 1.08]); S.box(1.0, 0.12, 0.12, '#2c2018', [0, 0.75, 1.15]); // the lips
      S.box(2.6, 0.3, 2.3, '#6e5238', [0, 0.15, 0]);
    },
    brazier: function (S) { S.cyl(0.5, 0.6, 0.9, 6, mottle('#8a8070', 0.08), [0, 0.45, 0]); S.cyl(0.9, 0.55, 0.35, 8, '#6e6458', [0, 1.05, 0]); },
    totem: function (S) {                        // a stacked-face totem pole
      var C3 = ['#8a6a4a', '#a0784e', '#7a5a3e'];
      for (var t = 0; t < 3; t++) {
        S.box(0.7, 0.8, 0.7, mottle(C3[t], 0.08), [0, 0.4 + t * 0.82, 0]);
        S.box(0.5, 0.12, 0.08, '#2c2018', [0, 0.55 + t * 0.82, 0.36]); S.box(0.3, 0.1, 0.08, '#c0352a', [0, 0.28 + t * 0.82, 0.36]);
      }
      S.box(1.4, 0.16, 0.3, '#3f8f3e', [0, 2.55, 0]);
    },
    wreck: function (S) {                        // an old shipwreck, keeled over on the sand
      var wd = mottle('#7a5232', 0.1);
      S.box(2.6, 1.4, 7.0, wd, [0, 0.7, 0], [0, 0, 0.35]); S.box(2.2, 0.3, 6.6, '#5a3a22', [0.25, 1.35, 0], [0, 0, 0.35]);
      S.cyl(0, 1.5, 1.8, 4, wd, [0.1, 0.7, 3.7], [Math.PI / 2, Math.PI / 4, 0], [1, 1, 0.6]);
      S.box(0.18, 4.5, 0.18, '#6e4a2e', [-0.6, 3.0, -0.5], [0, 0, 0.5]); S.box(1.8, 1.4, 0.04, '#e8e0c8', [-1.0, 3.3, -0.5], [0, 0, 0.5]);
      for (var h = 0; h < 4; h++) S.box(0.05, 0.6, 0.6, '#3a2a1a', [1.35, 0.9, -2.4 + h * 1.4], [0, 0, 0.35]);
    },
    treedeck: function (S) {                     // a treetop deck on stilts (scaled: width, top height, depth)
      S.box(1, 0.08, 1, mottle('#9a6a3a', 0.1), [0, 0.96, 0]);
      for (var i = 0; i < 4; i++) S.box(0.05, 0.96, 0.05, '#6e4a2e', [(i & 1 ? 0.45 : -0.45), 0.48, (i & 2 ? 0.45 : -0.45)]);
      for (var e = 0; e < 4; e++) S.box(e < 2 ? 1 : 0.03, 0.04, e < 2 ? 0.03 : 1, '#c9a070', [e === 2 ? -0.49 : e === 3 ? 0.49 : 0, 1.08, e === 0 ? -0.49 : e === 1 ? 0.49 : 0]);
    },
    bridge: function (S) {                       // a rope bridge strip along X (scaled: length, 1, width)
      for (var i = 0; i < 10; i++) S.box(0.07, 0.05, 1, i % 2 ? '#a07040' : '#8a5a2e', [-0.45 + i * 0.1, 0, 0]);
      S.box(1, 0.03, 0.03, '#c9b078', [0, 0.45, 0.5]); S.box(1, 0.03, 0.03, '#c9b078', [0, 0.45, -0.5]);
    },
    hut: function (S) {                          // a thatched treetop hut
      S.box(1.6, 1.1, 1.6, mottle('#b08a5a', 0.08), [0, 0.55, 0]); S.cyl(0, 2.6, 1.2, 4, mottle('#c9a050', 0.1), [0, 1.7, 0], [0, Math.PI / 4, 0]);
      S.box(0.5, 0.8, 0.05, '#3a2a1a', [0, 0.4, 0.81]);
    },
    ballring: function (S) {                     // the ball court: a sloped stone wall with its stone ring
      S.box(1, 1.6, 0.9, mottle('#a89a7a', 0.08), [0, 0.8, 0]); S.torus(0.7, 0.14, 10, '#8a7a5a', [0, 1.45, 0.5], [Math.PI / 2, 0, 0]);
    },
    arch: function (S) {                         // a sea arch of rock
      var rk = mottle('#8a877d', 0.1);
      S.box(1.0, 2.6, 1.2, rk, [-1.3, 1.3, 0]); S.box(1.0, 2.6, 1.2, rk, [1.3, 1.3, 0]); S.box(3.6, 0.9, 1.3, rk, [0, 2.9, 0]);
    },
    vrock: function (S) {                        // a volcanic boulder: dark, with glowing cracks
      S.ball(0.7, mottle('#4a4048', 0.1), [0, 0.45, 0], [1.2, 0.8, 1]); S.box(0.5, 0.06, 0.06, '#ff7a2a', [0.1, 0.55, 0.62], [0, 0, 0.4]);
    },
    // v0.99.58 CARLOS's ORBITING MOON
    moon: function (S) {
      S.ball(0.3, mottle('#cfd4e8', 0.1), [0, 0, 0]);
      S.ball(0.08, '#9aa3b8', [0.12, 0.1, 0.22], [1, 1, 0.4]); S.ball(0.06, '#9aa3b8', [-0.14, -0.06, 0.23], [1, 1, 0.4]); S.ball(0.05, '#9aa3b8', [0.02, -0.16, 0.24], [1, 1, 0.4]);
    },
    // v0.99.57 boss attack props: the Broccolisk's ROOT SPIKE, the Cake's falling CANDLE
    rootspike: function (S) {
      S.cyl(0, 0.55, 1.7, 6, mottle('#6e4a2e', 0.1), [0, 0.85, 0]); S.cyl(0, 0.3, 0.9, 5, '#5a3a22', [0.22, 0.4, 0.1], [0, 0, -0.5]);
      S.box(0.3, 0.05, 0.16, '#4b9446', [0.12, 1.1, 0.05], [0, 0, 0.6]); S.box(0.26, 0.05, 0.14, '#6fc05a', [-0.12, 0.8, -0.05], [0, 0, -0.6]);
    },
    candlebomb: function (S) {
      S.box(0.26, 1.0, 0.26, '#ff9ecb', [0, 0.5, 0]); for (var i = 0; i < 3; i++) S.box(0.28, 0.08, 0.28, '#fff2f6', [0, 0.2 + i * 0.3, 0], [0, 0.5, 0]);
      S.box(0.04, 0.14, 0.04, '#191627', [0, 1.06, 0]); S.cyl(0, 0.22, 0.4, 6, '#ff9d3b', [0, 1.3, 0]); S.cyl(0, 0.12, 0.26, 6, '#ffe28a', [0, 1.24, 0.02]);
    },
    // v0.99.53 the ARMED snacks' KITCHEN WEAPONS (grip at the origin, pointing +Y)
    fork: function (S) {
      S.box(0.05, 0.46, 0.035, '#cfd4e8', [0, 0.2, 0]); S.box(0.17, 0.06, 0.035, '#e8eef8', [0, 0.45, 0]);
      for (var t = 0; t < 4; t++) S.box(0.026, 0.16, 0.035, '#e8eef8', [-0.064 + t * 0.043, 0.55, 0]);
    },
    wspoon: function (S) { S.box(0.05, 0.44, 0.045, '#b07a46', [0, 0.2, 0]); S.ball(0.11, '#c9884e', [0, 0.5, 0.02], [1, 1.3, 0.45]); },
    spatula: function (S) { S.box(0.05, 0.34, 0.045, '#2c2840', [0, 0.15, 0]); S.box(0.2, 0.22, 0.03, '#cfd4e8', [0, 0.42, 0]); S.box(0.03, 0.14, 0.035, '#8b879f', [-0.04, 0.42, 0]); S.box(0.03, 0.14, 0.035, '#8b879f', [0.04, 0.42, 0]); },
    rollpin: function (S) { S.cyl(0.06, 0.06, 0.14, 6, '#b07a46', [0, 0.05, 0]); S.cyl(0.15, 0.15, 0.44, 8, mottle('#e0b070', 0.06), [0, 0.34, 0]); S.cyl(0.06, 0.06, 0.12, 6, '#b07a46', [0, 0.62, 0]); },
    helmet: function (S) { S.cyl(0.6, 0.7, 0.3, 8, mottle('#8b879f', 0.1), [0, 0.12, 0]); S.cyl(0.85, 0.85, 0.06, 8, '#6d6a8e', [0, 0, 0]); S.box(0.08, 0.2, 0.08, '#cfd4e8', [0, 0.32, 0]); },
    bshot: function (S) { S.ball(0.2, '#d8d8d8', [0, 0, 0]); S.ball(0.11, '#ffffff', [0.05, 0.06, 0.09]); },   // v0.99.36 boss shots: white, tinted per boss
    eblob: function (S) { S.ball(0.18, '#ffd24a', [0, 0, 0]); S.ball(0.1, '#fff6c8', [0.05, 0.05, 0.08]); },
    // SWEET SUBURBS (v0.99.6): a house (body + roof, tinted per house), the
    // bakery's giant cupcake sign, lollipops, candy canes, a picket fence
    // v0.99.86 a real little house: gable ends, framed windows with shutters and flower boxes, a porch. The
    // walls + roof are tinted per house; the icing (the flood got everywhere) is its own white set
    houseBody: function (S) {
      var k, sd;
      S.box(1, 0.64, 1, '#ffffff', [0, 0.32, 0]); S.box(1.02, 0.08, 1.02, '#c9bfc4', [0, 0.04, 0]);
      for (k = 0; k < 4; k++) S.box(1.0, 0.09, 0.9 - k * 0.25, k % 2 ? '#f4ecee' : '#ffffff', [0, 0.68 + k * 0.085, 0]);                      // the gable ends
      S.box(0.24, 0.42, 0.03, '#ffffff', [0, 0.23, 0.505]); S.box(0.18, 0.37, 0.03, '#8a5230', [0, 0.205, 0.52]); S.box(0.1, 0.09, 0.03, '#ffe9a8', [0, 0.31, 0.53]); S.box(0.03, 0.03, 0.03, '#f2c33c', [0.06, 0.19, 0.54]);
      S.box(0.36, 0.045, 0.16, '#e6dcd8', [0, 0.022, 0.58]); S.box(0.4, 0.035, 0.17, '#d98a9c', [0, 0.485, 0.57], [0.18, 0, 0]);
      for (sd = -1; sd <= 1; sd += 2) {
        S.box(0.026, 0.44, 0.03, '#ffffff', [sd * 0.165, 0.25, 0.635]);
        S.box(0.25, 0.27, 0.03, '#ffffff', [sd * 0.325, 0.37, 0.5]); S.box(0.19, 0.21, 0.03, '#7cc8f0', [sd * 0.325, 0.37, 0.512]);
        S.box(0.045, 0.27, 0.03, '#a78fb0', [sd * 0.325 - 0.14, 0.37, 0.515]); S.box(0.045, 0.27, 0.03, '#a78fb0', [sd * 0.325 + 0.14, 0.37, 0.515]);
        S.box(0.25, 0.05, 0.07, '#9a6a44', [sd * 0.325, 0.215, 0.54]); for (k = 0; k < 3; k++) S.box(0.066, 0.045, 0.05, ['#ff5f8c', '#ffd84a', '#ff8fd0'][k], [sd * 0.325 - 0.075 + k * 0.075, 0.255, 0.54]);
        S.box(0.03, 0.2, 0.2, '#7cc8f0', [sd * 0.512, 0.37, 0]); S.box(0.03, 0.12, 0.12, '#7cc8f0', [sd * 0.502, 0.76, 0]);
      }
    },
    houseRoof: function (S) {
      for (var sd = -1; sd <= 1; sd += 2) { S.box(1.14, 0.05, 0.74, '#e8e8e8', [0, 0.785, sd * 0.29], [sd * 0.6, 0, 0]); for (var k = 0; k < 2; k++) S.box(1.15, 0.022, 0.05, k % 2 ? '#d2d2d6' : '#c8c8cc', [0, 0.72 + k * 0.12, sd * (0.43 - k * 0.175)], [sd * 0.6, 0, 0]); }
      S.box(1.16, 0.05, 0.08, '#ffffff', [0, 1.0, 0]); S.box(0.13, 0.34, 0.14, '#b8a0a0', [0.3, 0.97, -0.2]); S.box(0.17, 0.05, 0.18, '#e0d0d0', [0.3, 1.15, -0.2]);
    },
    houseIcing: function (S) {                     // frosting poured over the ridge, dripping off the eaves, with sprinkles
      for (var sd = -1; sd <= 1; sd += 2) {
        S.box(1.17, 0.06, 0.34, '#fff6fa', [0, 0.93, sd * 0.135], [sd * 0.6, 0, 0]);
        for (var k = 0; k < 5; k++) { var w = 0.12 + hash(k, 151 + sd) * 0.07, l = 0.1 + hash(k, 153 + sd) * 0.3, x = -0.47 + k * 0.232; S.box(w, 0.055, l, '#fff6fa', [x, 0.9 - (0.12 + l / 2) * 0.565 + 0.03, sd * (0.23 + (l / 2) * 0.825)], [sd * 0.6, 0, 0]); var d = 0.05 + hash(k, 155 + sd) * 0.12; S.box(0.06, d, 0.03, k % 3 ? '#fff6fa' : '#ffd6e6', [x + 0.03, 0.59 - d / 2, sd * 0.6]); }
        S.box(1.15, 0.035, 0.035, '#fff6fa', [0, 0.595, sd * 0.6]);
        for (k = 0; k < 4; k++) S.box(0.06, 0.02, 0.022, ['#ff5fa8', '#35c0ff', '#ffd23c', '#8ad85a'][k % 4], [-0.4 + k * 0.26, 0.965 - (k % 2) * 0.06, sd * (0.12 + (k % 2) * 0.09)], [sd * 0.6, k, 0]);
      }
    },
    shopFront: function (S) {                      // a bakery's face (unit house frame): a striped awning over a big window of cakes, a sign board
      for (var sd = -1; sd <= 1; sd += 2) { S.box(0.33, 0.3, 0.03, '#ffffff', [sd * 0.31, 0.27, 0.535]); S.box(0.29, 0.25, 0.03, '#fff0c8', [sd * 0.31, 0.27, 0.545]); for (var k = 0; k < 3; k++) { S.box(0.07, 0.07, 0.03, ['#ff9ecb', '#8a4a2e', '#f2c05a'][k], [sd * 0.31 - 0.09 + k * 0.09, 0.205, 0.56]); if (k % 2 === 0) S.box(0.06, 0.05, 0.03, ['#d99a52', '#ffd6e6', '#b45ce8'][k], [sd * 0.31 - 0.09 + k * 0.09, 0.325, 0.56]); } }
      for (k = 0; k < 7; k++) S.box(0.143, 0.03, 0.2, k % 2 ? '#ffffff' : '#ff5fa8', [-0.429 + k * 0.143, 0.47, 0.6], [0.45, 0, 0]);
      S.box(0.62, 0.11, 0.04, '#7a3f5a', [0, 0.58, 0.53]); for (k = 0; k < 4; k++) S.box(0.08, 0.05, 0.03, ['#ffffff', '#ffd23c'][k % 2], [-0.21 + k * 0.14, 0.58, 0.555]);
    },
    bakeryTop: function (S) {
      for (var k = 0; k < 10; k++) { var a = k / 10 * 6.283; S.box(0.165, 0.36, 0.07, k % 2 ? '#ff8fbf' : '#fff0f6', [Math.sin(a) * 0.24, 0.18, Math.cos(a) * 0.24], [-0.16, a, 0]); }
      S.cyl(0.52, 0.66, 0.16, 12, '#fffaf4', [0, 0.42, 0]); S.cyl(0.36, 0.52, 0.15, 12, '#ffeef4', [0, 0.56, 0]); S.cyl(0.14, 0.34, 0.16, 12, '#fffaf4', [0, 0.7, 0]); S.ball(0.09, '#e2283c', [0, 0.84, 0]);
      for (k = 0; k < 9; k++) S.box(0.07, 0.025, 0.025, ['#ff5fa8', '#35c0ff', '#ffd23c'][k % 3], [Math.cos(k * 2.1) * 0.27, 0.45 + (k % 3) * 0.1, Math.sin(k * 2.1) * (0.27 - (k % 3) * 0.05)], [0, k, 0.5]);
    },
    donutTop: function (S) { S.box(0.06, 0.2, 0.06, '#8f98ac', [0, 0.1, 0]); for (var k = 0; k < 10; k++) { var b = k / 10 * 6.283; S.box(0.19, 0.2, 0.17, '#d9a05a', [Math.cos(b) * 0.28, 0.52 + Math.sin(b) * 0.28, 0], [0, 0, b]); S.box(0.15, 0.185, 0.23, '#8a4a2e', [Math.cos(b) * 0.265, 0.52 + Math.sin(b) * 0.265, 0], [0, 0, b]); } for (k = 0; k < 10; k++) { var a = k / 10 * 6.283 + 0.3; S.box(0.07, 0.025, 0.025, ['#ff5fa8', '#35c0ff', '#ffd23c', '#ffffff'][k % 4], [Math.cos(a) * 0.26, 0.52 + Math.sin(a) * 0.26, k % 2 ? 0.135 : -0.135], [0, 0, k]); } },
    cakeTop: function (S) { S.cyl(0.74, 0.7, 0.05, 12, '#dfe6f0', [0, 0.03, 0]); S.cyl(0.6, 0.6, 0.22, 12, '#e2a866', [0, 0.16, 0]); S.cyl(0.63, 0.63, 0.06, 12, '#ff9ecb', [0, 0.28, 0]); S.cyl(0.4, 0.4, 0.2, 12, '#fff1e2', [0, 0.41, 0]); S.cyl(0.43, 0.43, 0.05, 12, '#ff6fb5', [0, 0.52, 0]); for (var k = 0; k < 5; k++) { var a = k * 1.257; S.box(0.035, 0.14, 0.035, ['#35c0ff', '#ffd23c'][k % 2], [Math.cos(a) * 0.13, 0.61, Math.sin(a) * 0.13]); S.ball(0.03, '#ffb02e', [Math.cos(a) * 0.13, 0.71, Math.sin(a) * 0.13]); } },
    // a backyard TRAMPOLINE (SWEET SUBURBS' jump pad), a giant birthday CANDLE, the COLOSSUS's sliding cake LAYER
    tramp: function (S) { for (var k = 0; k < 8; k++) { var a = k * 0.785; if (k % 2) S.box(0.09, 0.42, 0.09, '#8f98ac', [Math.cos(a) * 1.05, 0.2, Math.sin(a) * 1.05]); } S.torus(2.2, 0.18, 16, '#35a0ff', [0, 0.44, 0]); S.cyl(2.0, 2.0, 0.05, 16, '#2b2e40', [0, 0.42, 0]); S.cyl(0.7, 0.7, 0.03, 12, '#ffd23c', [0, 0.46, 0]); S.cyl(0.42, 0.42, 0.03, 12, '#2b2e40', [0, 0.475, 0]); },
    gcandle: function (S) { S.cyl(1.5, 1.8, 0.4, 10, '#ff9ecb', [0, 0.2, 0]); S.cyl(1.2, 1.4, 0.2, 10, '#fff6fa', [0, 0.46, 0]); for (var k = 0; k < 7; k++) S.box(0.62, 0.52, 0.62, k % 2 ? '#ffffff' : '#ff5fa8', [0, 0.8 + k * 0.5, 0], [0, k * 0.35, 0]); S.cyl(0.8, 0.7, 0.16, 8, '#fff6fa', [0, 4.1, 0]); S.box(0.08, 0.3, 0.08, '#3a2a1a', [0, 4.3, 0]); S.ball(0.3, '#ff9a2e', [0, 4.72, 0], [1, 1.7, 1]); S.ball(0.17, '#fff2a8', [0, 4.66, 0.12], [1, 1.7, 1]); },
    cakelayer: function (S) { S.cyl(1.0, 1.0, 0.18, 14, mottle('#e2a866', 0.06), [0, 0.09, 0]); S.cyl(1.02, 1.02, 0.07, 14, '#fff1e2', [0, 0.2, 0]); S.cyl(1.0, 1.0, 0.16, 14, mottle('#8a4a2e', 0.06), [0, 0.3, 0]); S.cyl(1.06, 1.06, 0.1, 14, '#ff9ecb', [0, 0.42, 0]); for (var k = 0; k < 12; k++) { var a = k * 0.524; S.box(0.1, 0.1 + (k % 3) * 0.07, 0.05, '#ff9ecb', [Math.sin(a) * 0.52, 0.34 - (k % 3) * 0.03, Math.cos(a) * 0.52], [0, a, 0]); S.box(0.09, 0.04, 0.04, ['#35c0ff', '#ffd23c', '#8ad85a', '#ffffff'][k % 4], [Math.cos(k * 1.9) * 0.34, 0.48, Math.sin(k * 1.9) * 0.34], [0, k, 0]); } },
    lollipop: function (S) { S.cyl(0.06, 0.06, 1.6, 6, '#f7f4ef', [0, 0.8, 0]); S.cyl(0.9, 0.9, 0.14, 12, function (x, y, z) { return Math.floor((Math.atan2(x, y - 1.75) + Math.PI) * 2) % 2 ? '#ff6fb5' : '#ffffff'; }, [0, 1.75, 0], [Math.PI / 2, 0, 0]); },
    candycane: function (S) {
      for (var k = 0; k < 6; k++) S.box(0.16, 0.3, 0.16, k % 2 ? '#d93a3a' : '#ffffff', [0, 0.15 + k * 0.3, 0]);
      for (var q = 0; q < 4; q++) { var a = q / 3 * Math.PI; S.box(0.16, 0.16, 0.16, q % 2 ? '#d93a3a' : '#ffffff', [Math.cos(a) * 0.22 - 0.22 + 0.22, 1.9 + Math.sin(a) * 0.22, 0]); }
    },
    fence: function (S) {
      for (var k = 0; k < 6; k++) { S.box(0.08, 0.5, 0.05, '#ffffff', [-0.42 + k * 0.17, 0.25, 0]); S.cyl(0, 0.08, 0.08, 4, '#ffffff', [-0.42 + k * 0.17, 0.54, 0]); }
      S.box(1, 0.05, 0.04, '#f2f0ea', [0, 0.36, 0.02]); S.box(1, 0.05, 0.04, '#f2f0ea', [0, 0.16, 0.02]);
    },
    // SUPER DUDE LABS (v0.99.7): blocks, machines, pipes, the perimeter wall
    // v0.99.87 a research block: panelled walls, two rows of lit windows, glass doors with a coloured canopy front and back, vents on the roof
    labBlock: function (S) {
      var k, sd; S.box(1, 0.98, 1, '#c9d1e0', [0, 0.49, 0]); S.box(1.02, 0.09, 1.02, '#4b5068', [0, 0.045, 0]); S.box(1.03, 0.05, 1.03, '#8f98b0', [0, 0.975, 0]); S.box(1.025, 0.035, 1.025, '#35c0ff', [0, 0.92, 0]);
      for (k = 0; k < 4; k++) S.box(0.07, 0.94, 0.07, '#8f98b0', [(k & 1 ? 0.485 : -0.485), 0.47, (k & 2 ? 0.485 : -0.485)]);
      for (sd = -1; sd <= 1; sd += 2) {
        for (var r = 0; r < 2; r++) { S.box(0.86, 0.13, 0.02, '#2f4a72', [0, 0.52 + r * 0.24, sd * 0.502]); S.box(0.02, 0.13, 0.86, '#2f4a72', [sd * 0.502, 0.52 + r * 0.24, 0]); for (k = 0; k < 5; k++) { var c = hash(k * 3 + r, 175 + sd) < 0.4 ? '#ffe9a0' : '#7cc8f0'; S.box(0.13, 0.1, 0.02, c, [-0.34 + k * 0.17, 0.52 + r * 0.24, sd * 0.508]); if (k % 2 === 0) S.box(0.02, 0.1, 0.2, c, [sd * 0.508, 0.52 + r * 0.24, -0.29 + k * 0.145]); } }
        S.box(0.34, 0.36, 0.02, '#4b5068', [0, 0.18, sd * 0.503]); S.box(0.13, 0.3, 0.02, '#9ae8ff', [-0.075, 0.16, sd * 0.51]); S.box(0.13, 0.3, 0.02, '#9ae8ff', [0.075, 0.16, sd * 0.51]); S.box(0.44, 0.035, 0.1, '#e2452e', [0, 0.375, sd * 0.53]);
      }
    },
    labRoof: function (S) { S.box(0.26, 0.5, 0.26, '#7f8aa8', [0.24, 0.25, 0.2]); S.box(0.2, 0.06, 0.2, '#4b5068', [0.24, 0.52, 0.2]); S.box(0.2, 0.34, 0.34, '#8f98b0', [-0.26, 0.17, -0.18]); for (var k = 0; k < 3; k++) S.box(0.21, 0.04, 0.3, '#4b5068', [-0.26, 0.09 + k * 0.1, -0.18]); S.box(0.02, 1.3, 0.02, '#c9d1e0', [0.4, 0.65, -0.36]); S.box(0.05, 0.12, 0.05, '#ff5a5a', [0.4, 1.32, -0.36]); },
    greenhouse: function (S) {                     // glass on a frame, rows of green inside (unit scaled)
      var k, sd; S.box(1.0, 0.16, 1.0, '#b0704a', [0, 0.08, 0]); for (k = 0; k < 6; k++) for (sd = -1; sd <= 1; sd += 2) S.ball(0.11, k % 3 ? '#4fae52' : '#7cd25e', [-0.4 + k * 0.16, 0.26, sd * 0.24], [0.75, 1.3, 1.3]);
      S.box(0.98, 0.42, 0.98, '#bfeef4', [0, 0.38, 0]);
      for (k = 0; k < 6; k++) { S.box(0.022, 0.5, 1.01, '#f4f8fc', [-0.49 + k * 0.196, 0.36, 0]); for (sd = -1; sd <= 1; sd += 2) S.box(0.024, 0.03, 0.62, '#f4f8fc', [-0.49 + k * 0.196, 0.76, sd * 0.25], [sd * 0.6, 0, 0]); }
      for (sd = -1; sd <= 1; sd += 2) { S.box(1.0, 0.02, 0.6, '#a8e2ec', [0, 0.75, sd * 0.25], [sd * 0.6, 0, 0]); S.box(1.02, 0.03, 0.03, '#f4f8fc', [0, 0.6, sd * 0.5]); S.box(0.02, 0.2, 0.5, '#bfeef4', [sd * 0.49, 0.68, 0]); S.box(0.2, 0.42, 0.03, '#f4f8fc', [0, 0.36, sd * 0.5]); S.box(0.15, 0.36, 0.03, '#58b8c8', [0, 0.35, sd * 0.508]); } S.box(1.03, 0.04, 0.05, '#f4f8fc', [0, 0.92, 0]);
    },
    // THE TANK FARM's soda globes: a striped ball of fizz on legs, with a ladder and a gauge
    globe0: function (S) { GLOBE(S, '#ff8a2e', '#ffb86a'); }, globe1: function (S) { GLOBE(S, '#8a4ae0', '#b98af4'); }, globe2: function (S) { GLOBE(S, '#4ab83a', '#8ae06a'); },
    barrels: function (S) { [[-0.38, -0.25, '#b45ce8'], [0.38, -0.2, '#35a0e0'], [0.02, 0.4, '#f2a83c']].forEach(function (b) { S.cyl(0.66, 0.66, 0.95, 9, b[2], [b[0], 0.48, b[1]]); S.cyl(0.7, 0.7, 0.08, 9, '#4b5068', [b[0], 0.3, b[1]]); S.cyl(0.7, 0.7, 0.08, 9, '#4b5068', [b[0], 0.68, b[1]]); S.cyl(0.5, 0.5, 0.04, 9, '#e4e9f2', [b[0], 0.97, b[1]]); }); },
    forklift: function (S) { S.box(1.0, 0.6, 1.5, '#f2a81e', [0, 0.65, -0.1]); S.box(0.9, 0.5, 0.5, '#3a3f55', [0, 0.95, -0.55]); for (var sd = -1; sd <= 1; sd += 2) { S.box(0.09, 1.3, 0.09, '#3a3f55', [sd * 0.42, 1.45, 0.35]); S.box(0.09, 1.3, 0.09, '#3a3f55', [sd * 0.42, 1.45, -0.6]); S.box(0.12, 2.1, 0.12, '#7f8aa8', [sd * 0.3, 1.05, 0.78]); S.box(0.16, 0.07, 1.0, '#7f8aa8', [sd * 0.3, 0.35, 1.3]); for (var w = -1; w <= 1; w += 2) S.cyl(0.52, 0.52, 0.22, 9, '#2b2e40', [sd * 0.5, 0.26, -0.1 + w * 0.5], [0, 0, Math.PI / 2]); } S.box(1.0, 0.1, 1.2, '#f2a81e', [0, 2.12, -0.12]); S.box(0.9, 0.7, 0.9, '#c98f52', [0, 0.75, 1.35]); S.box(0.2, 0.72, 0.92, '#fff0d0', [0, 0.75, 1.35]); },
    pallet: function (S) { S.box(1.5, 0.16, 1.2, '#a87a4a', [0, 0.08, 0]); for (var k = 0; k < 5; k++) { var c = ['#e2452e', '#35a0e0', '#f2c33c', '#e2452e', '#8ad85a'][k]; S.box(0.7, 0.55, 1.05, c, [k > 3 ? 0 : (k % 2 ? 0.37 : -0.37), 0.44 + (k > 3 ? 2 : k >> 1) * 0.56, 0]); S.box(0.36, 0.26, 1.07, '#fff6e0', [k > 3 ? 0 : (k % 2 ? 0.37 : -0.37), 0.44 + (k > 3 ? 2 : k >> 1) * 0.56, 0]); } },
    genset: function (S) { S.box(1.7, 1.0, 1.0, '#5f8fb0', [0, 0.62, 0]); S.box(1.76, 0.14, 1.06, '#3a3f55', [0, 0.08, 0]); for (var k = 0; k < 5; k++) for (var sd = -1; sd <= 1; sd += 2) S.box(0.1, 0.62, 0.04, '#33506a', [-0.6 + k * 0.17, 0.66, sd * 0.51]); S.box(0.44, 0.44, 0.04, '#ffd23c', [0.5, 0.7, 0.51]); S.box(0.1, 0.3, 0.05, '#2b2e40', [0.5, 0.7, 0.525]); S.cyl(0.2, 0.2, 0.7, 7, '#7f8aa8', [-0.55, 1.4, 0.2]); S.box(0.14, 0.14, 0.14, '#8aff5a', [0.7, 1.18, 0.3]); },
    // the BEHEMOTH's pinball table: a glowing bumper, and the giant cans he rolls down the rows
    // THE UNDERGROUND (v0.99.88): heaps of cans, bottles, bin bags, a fish bone; a steam vent + a bouncy mushroom (its jump
    // pads); giant cutlery round the GLOOP KING's plate; a dinner plate to stand on when the slime rises
    cans: function (S) { [[-0.45, 0, 0, '#d8453a'], [0.35, 0.3, 0.6, '#4fa0e0'], [0.1, -0.5, 1.2, '#8ad85a'], [-0.05, 0.1, 0.3, '#ffc93c']].forEach(function (c, i) { var y = i === 3 ? 1.05 : 0.36; S.cyl(0.6, 0.6, 0.72, 9, '#cfd4e8', [c[0], y, c[1]], [i === 1 ? 1.5 : 0, c[2], 0]); S.cyl(0.62, 0.62, 0.42, 9, c[3], [c[0], y, c[1]], [i === 1 ? 1.5 : 0, c[2], 0]); }); },
    bottles: function (S) { [[-0.4, 0.1, '#5ab86a'], [0.1, -0.3, '#b0703a'], [0.45, 0.25, '#6ac4e8']].forEach(function (b, i) { S.cyl(0.5, 0.5, 1.1, 8, b[2], [b[0], 0.55, b[1]]); S.cyl(0.2, 0.46, 0.36, 8, b[2], [b[0], 1.28, b[1]]); S.cyl(0.2, 0.2, 0.36, 8, b[2], [b[0], 1.6, b[1]]); S.cyl(0.52, 0.52, 0.4, 8, ['#fff2dc', '#ffd23c', '#ff8fb4'][i], [b[0], 0.55, b[1]]); S.cyl(0.24, 0.24, 0.1, 8, '#d8453a', [b[0], 1.82, b[1]]); }); },
    binbag: function (S) { S.ball(0.75, '#3f3a58', [0, 0.55, 0], [1.05, 0.8, 1]); S.ball(0.5, '#4d4770', [0.65, 0.4, 0.3], [1, 0.8, 1]); S.cyl(0.36, 0.2, 0.34, 7, '#3f3a58', [0, 1.22, 0]); S.cyl(0.24, 0.24, 0.1, 7, '#ffd23c', [0, 1.08, 0]); S.box(0.5, 0.08, 0.3, '#ffe08a', [-0.4, 0.95, 0.4], [0.4, 0.5, 0.3]); S.ball(0.18, '#e2452e', [0.5, 0.85, 0.5]); },
    fishbone: function (S) { S.box(1.9, 0.12, 0.12, '#f4f0e4', [0, 0.4, 0]); for (var k = 0; k < 5; k++) S.box(0.1, 0.1, 0.95 - k * 0.12, '#f4f0e4', [0.45 - k * 0.3, 0.4, 0]); S.ball(0.36, '#f4f0e4', [1.05, 0.42, 0], [1.1, 0.8, 0.7]); S.ball(0.09, '#2b2e40', [1.15, 0.55, 0.22]); S.box(0.1, 0.1, 0.9, '#f4f0e4', [-1.05, 0.4, 0]); S.box(0.5, 0.36, 0.5, '#7fd04a', [0, 0.14, 0], [0, 0.4, 0]); },
    vent: function (S) { S.cyl(1.9, 2.1, 0.24, 12, '#6d6a8e', [0, 0.12, 0]); S.cyl(1.5, 1.5, 0.1, 12, '#2c2744', [0, 0.26, 0]); for (var k = -2; k <= 2; k++) S.box(0.14, 0.1, 1.45 - Math.abs(k) * 0.25, '#b8b2d0', [k * 0.28, 0.32, 0]); for (k = 0; k < 6; k++) S.ball(0.1, '#ffd23c', [Math.cos(k * 1.047) * 0.87, 0.27, Math.sin(k * 1.047) * 0.87]); },
    bshroom: function (S) { S.cyl(0.8, 1.0, 0.5, 10, '#f2e8d8', [0, 0.25, 0]); S.ball(1.1, '#4fb8e8', [0, 0.52, 0], [1, 0.42, 1]); for (var k = 0; k < 6; k++) S.ball(0.18, '#fff6dc', [Math.cos(k * 1.047) * 0.66, 0.86, Math.sin(k * 1.047) * 0.66], [1, 0.4, 1]); S.ball(0.22, '#fff6dc', [0, 0.98, 0], [1, 0.3, 1]); },
    cfork: function (S) { S.cyl(0.36, 0.44, 3.0, 8, '#dfe4ee', [0, 1.5, 0]); S.box(1.3, 0.5, 0.3, '#dfe4ee', [0, 3.2, 0]); for (var k = -1; k <= 2; k++) S.box(0.2, 1.7, 0.24, '#eef2f8', [k * 0.36 - 0.18, 4.2, 0]); S.cyl(1.3, 1.6, 0.4, 10, '#7fd04a', [0, 0.2, 0]); },
    cknife: function (S) { S.cyl(0.44, 0.5, 2.4, 8, '#8a3f4a', [0, 1.2, 0]); for (var k = 0; k < 2; k++) S.cyl(0.52, 0.52, 0.12, 8, '#ffd23c', [0, 0.7 + k * 1.0, 0]); S.box(0.8, 2.3, 0.16, '#eef2f8', [0.1, 3.5, 0]); S.box(0.5, 0.7, 0.16, '#eef2f8', [0.0, 4.8, 0], [0, 0, 0.3]); S.cyl(1.3, 1.6, 0.4, 10, '#7fd04a', [0, 0.2, 0]); },
    cspoon: function (S) { S.cyl(0.34, 0.44, 3.2, 8, '#dfe4ee', [0, 1.6, 0]); S.ball(0.8, '#eef2f8', [0, 4.0, 0], [0.85, 1.15, 0.3]); S.ball(0.6, '#c4cad6', [0, 4.0, 0.12], [0.85, 1.1, 0.3]); S.cyl(1.3, 1.6, 0.4, 10, '#7fd04a', [0, 0.2, 0]); },
    dish: function (S) { S.cyl(2.0, 1.4, 0.24, 18, '#ffffff', [0, 0.12, 0]); S.cyl(1.94, 1.94, 0.03, 18, '#5a9ae0', [0, 0.25, 0]); S.cyl(1.72, 1.72, 0.04, 18, '#ffffff', [0, 0.26, 0]); S.cyl(1.2, 1.2, 0.04, 18, '#e4ecf8', [0, 0.275, 0]); },
    bumper: function (S) { S.cyl(1.9, 2.1, 0.5, 12, '#3a3f66', [0, 0.25, 0]); S.cyl(1.3, 1.5, 1.0, 12, '#ffffff', [0, 0.95, 0]); S.cyl(1.36, 1.36, 0.3, 12, '#ff3d7a', [0, 0.95, 0]); S.cyl(2.3, 2.0, 0.4, 12, '#ff3d7a', [0, 1.6, 0]); S.cyl(1.5, 2.2, 0.3, 12, '#ffd23c', [0, 1.95, 0]); S.ball(0.5, '#fff6c8', [0, 2.15, 0], [1, 0.6, 1]); },
    bigcan: function (S) { S.cyl(1.3, 1.3, 1.9, 12, '#ffffff', [0, 0, 0], [0, 0, Math.PI / 2]); S.cyl(1.33, 1.33, 0.9, 12, '#e8e8e8', [0, 0, 0], [0, 0, Math.PI / 2]); for (var sd = -1; sd <= 1; sd += 2) S.cyl(1.1, 1.1, 0.12, 12, '#aab4cc', [sd * 1.0, 0, 0], [0, 0, Math.PI / 2]); for (var k = 0; k < 6; k++) S.box(0.5, 0.2, 0.2, '#ffd23c', [0, Math.cos(k * 1.047) * 0.62, Math.sin(k * 1.047) * 0.62], [-k * 1.047, 0, 0]); },
    tank: function (S) {                           // v0.99.87 bands, a sight glass, a ladder, a hazard plate (it was one plain drum)
      S.cyl(1.04, 1.04, 0.12, 12, '#4b5068', [0, 0.06, 0]); S.cyl(1.03, 1.03, 0.07, 12, '#7f8aa8', [0, 0.42, 0]); S.cyl(1.0, 1.0, 0.07, 12, '#7f8aa8', [0, 1.38, 0]); S.box(0.14, 0.8, 0.08, '#8aff5a', [0, 0.9, 0.48]); S.box(0.34, 0.26, 0.06, '#ffd23c', [-0.3, 0.68, 0.42], [0, 0.6, 0]); for (var lk = 0; lk < 6; lk++) S.box(0.06, 0.04, 0.2, '#4b5068', [0.51, 0.25 + lk * 0.24, 0]); S.cyl(0.26, 0.26, 0.24, 8, '#4b5068', [0, 1.86, 0]);
      S.cyl(0.95, 1.0, 1.5, 12, mottle('#b8c1d4', 0.05), [0, 0.75, 0]); S.cyl(0.6, 0.95, 0.3, 12, '#b0b6c8', [0, 1.65, 0]);
      S.cyl(1.0, 1.0, 0.1, 12, '#a8e04a', [0, 0.9, 0]); S.box(0.1, 1.6, 0.1, '#8b879f', [0.45, 0.8, 0.2]);
    },
    crates: function (S) {
      S.box(0.9, 0.5, 0.9, mottle('#9a6b3d', 0.1), [0, 0.25, 0]); S.box(0.6, 0.45, 0.6, mottle('#b07a46', 0.1), [0.1, 0.72, -0.05], [0, 0.4, 0]);
      S.box(0.92, 0.06, 0.92, '#6e4a28', [0, 0.25, 0]); S.box(0.62, 0.05, 0.62, '#6e4a28', [0.1, 0.72, -0.05], [0, 0.4, 0]);
    },
    reactor: function (S) {
      S.cyl(1.0, 1.1, 0.3, 12, '#5a5678', [0, 0.15, 0]); S.cyl(0.7, 0.8, 2.2, 12, mottle('#cfd4e8', 0.05), [0, 1.4, 0]);
      for (var r = 0; r < 3; r++) S.torus(0.82, 0.06, 12, '#a8e04a', [0, 0.8 + r * 0.6, 0]);
      S.cyl(0.4, 0.7, 0.4, 12, '#8b879f', [0, 2.7, 0]); S.ball(0.22, '#a8e04a', [0, 3.0, 0]);
    },
    coil: function (S) {
      S.cyl(0.5, 0.6, 0.3, 8, '#5a5678', [0, 0.15, 0]); S.cyl(0.14, 0.2, 1.6, 8, '#8b879f', [0, 1.0, 0]);
      for (var r = 0; r < 4; r++) S.torus(0.36 - r * 0.04, 0.05, 10, '#c9803a', [0, 0.5 + r * 0.3, 0]);
      S.ball(0.26, '#35d0ff', [0, 1.95, 0]);
    },
    pipes: function (S) {
      for (var sd = -1; sd <= 1; sd += 2) { S.box(0.12, 2.6, 0.12, '#6d6a8e', [sd * 1.5, 1.3, 0]); }
      S.cyl(0.24, 0.24, 3.2, 8, '#8b879f', [0, 2.55, 0.1], [0, 0, Math.PI / 2]); S.cyl(0.16, 0.16, 3.2, 8, '#a8e04a', [0, 2.6, -0.2], [0, 0, Math.PI / 2]);
      S.box(3.2, 0.06, 0.5, '#f2c33c', [0, 2.3, 0]);
    },
    labwall: function (S) {
      S.box(1, 1, 1, mottle('#8b94a4', 0.05), [0, 0.5, 0]);
      for (var k = 0; k < 8; k++) S.box(0.125, 0.08, 1.01, k % 2 ? '#f2c33c' : '#191627', [-0.4375 + k * 0.125, 0.82, 0]);
      S.box(1.01, 0.04, 1.01, '#5a6070', [0, 1.0, 0]);
    },
    // THE UNDERGROUND (v0.99.8): crystals, stalagmites, mushrooms, subway cars, pipes, lanterns, the cave wall
    crystal: function (S) {
      S.cyl(0.5, 0.6, 0.2, 7, '#5a5470', [0, 0.1, 0]);
      var C5 = [[0, 1.0, 0, 0, 0, 0, 1.6], [0.3, 0.6, 0.1, 0, 0, -0.45, 1.0], [-0.28, 0.55, 0.12, 0.2, 0, 0.5, 0.9], [0.05, 0.5, -0.3, -0.45, 0, 0.1, 0.8]];
      C5.forEach(function (c, i) { S.cyl(0.0, 0.26, c[6], 6, i ? '#b8f4ff' : '#dffaff', [c[0], c[1] * c[6] / 1.6 + 0.15, c[2]], [c[3], c[4], c[5]]); S.cyl(0.26, 0.2, 0.2, 6, '#9ae8ff', [c[0], 0.2, c[2]], [c[3], c[4], c[5]]); });
    },
    stalag: function (S) {
      S.cyl(0.04, 0.5, 2.6, 7, mottle('#6c6488', 0.08), [0, 1.3, 0]); S.cyl(0.03, 0.3, 1.5, 6, mottle('#7a7296', 0.08), [0.42, 0.75, 0.2]);
      S.cyl(0.03, 0.24, 1.0, 6, mottle('#605880', 0.08), [-0.36, 0.5, -0.18]); S.cyl(0.55, 0.65, 0.16, 7, '#6a6082', [0, 0.08, 0]);
    },
    shroom: function (S) {
      S.cyl(0.22, 0.3, 1.5, 8, '#f2e8d8', [0, 0.75, 0]); S.cyl(0.32, 0.32, 0.06, 8, '#e0d2c0', [0, 1.1, 0]);
      S.ball(0.85, '#e04a6a', [0, 1.55, 0], [1, 0.5, 1]); S.cyl(0.78, 0.6, 0.1, 10, '#f7e6d6', [0, 1.38, 0]);
      for (var k = 0; k < 6; k++) { var a = k * 1.05 + 0.3; S.ball(0.11, '#fff6ec', [Math.cos(a) * 0.45, 1.82 - (k % 2) * 0.08, Math.sin(a) * 0.45], [1, 0.5, 1]); }
      S.ball(0.11, '#fff6ec', [0, 1.98, 0], [1, 0.4, 1]);
    },
    subcar: function (S) {
      S.box(1, 0.86, 1, mottle('#cfd4e8', 0.03), [0, 0.55, 0]); S.box(1.01, 0.1, 1.01, '#35d0ff', [0, 0.36, 0]);
      S.box(1.012, 0.24, 1.012, '#5a6a80', [0, 0.72, 0]); for (var w = 0; w < 6; w++) S.box(0.11, 0.18, 1.016, '#9fdcff', [-0.42 + w * 0.168, 0.72, 0]);
      S.box(0.98, 0.08, 0.9, '#9aa6b4', [0, 1.02, 0]); S.box(1.0, 0.12, 0.8, '#3a3550', [0, 0.06, 0]);
    },
    sewerpipe: function (S) {
      S.cyl(1.5, 1.5, 1.8, 12, mottle('#8b879f', 0.06), [0, 0.75, 0], [Math.PI / 2, 0, 0]); S.cyl(1.2, 1.2, 1.82, 12, '#3a3550', [0, 0.75, 0], [Math.PI / 2, 0, 0]);
      S.torus(1.6, 0.14, 14, '#6d6a8e', [0, 0.75, 0.9], [Math.PI / 2, 0, 0]); S.torus(1.6, 0.14, 14, '#6d6a8e', [0, 0.75, -0.3], [Math.PI / 2, 0, 0]);
      S.box(0.8, 0.06, 1.2, '#7fd04a', [0, 0.05, 1.3]); S.box(0.5, 0.3, 0.06, '#7fd04a', [0, 0.2, 0.92]);
    },
    lantern: function (S) { S.box(0.1, 1.8, 0.1, '#5a4a3a', [0, 0.9, 0]); S.box(0.5, 0.06, 0.06, '#5a4a3a', [0.22, 1.78, 0]); S.box(0.26, 0.06, 0.26, '#3a3550', [0.42, 1.62, 0]); S.box(0.26, 0.06, 0.26, '#3a3550', [0.42, 1.3, 0]); },
    lanternGlow: function (S) { S.box(0.2, 0.26, 0.2, '#ffd27a', [0.42, 1.46, 0]); },
    cavewall: function (S) {
      S.box(1, 1, 1, mottle('#6f6890', 0.06), [0, 0.5, 0]);
      for (var k = 0; k < 6; k++) S.ball(0.22, mottle('#7d76a0', 0.08), [(hash(k, 31) - 0.5) * 0.8, 1.0, (hash(k, 32) - 0.5) * 0.8], [1, 0.4 + hash(k, 33) * 0.4, 1]);
    },
    boulder: function (S) { S.ball(0.42, mottle('#8a80a2', 0.14), [0, 0, 0]); S.box(0.16, 0.06, 0.16, '#7fd04a', [0.1, 0.38, 0.05]); eyes(S, 0.12, 0.06, 0.37, 0.1, 0.6); },
    // RUINS (v1.0, Megabonk's medieval structures): stone pillar + broken wall
    pillar: function (S) {
      S.box(0.9, 0.2, 0.9, mottle('#8f8a7c', 0.1), [0, 0.1, 0]);
      S.cyl(0.62, 0.7, 1.0, 8, mottle('#b7b0a0', 0.1), [0, 0.7, 0]);
      S.cyl(0.6, 0.62, 0.5, 8, mottle('#aaa292', 0.12), [0, 1.45, 0]);
      S.box(0.86, 0.16, 0.86, mottle('#9c9585', 0.1), [0, 1.78, 0]);
    },
    pillarB: function (S) {
      S.box(0.9, 0.2, 0.9, mottle('#8f8a7c', 0.1), [0, 0.1, 0]);
      S.cyl(0.6, 0.7, 0.9, 8, mottle('#b7b0a0', 0.1), [0, 0.65, 0]);
      S.box(0.3, 0.2, 0.3, mottle('#aaa292', 0.1), [0.35, 0.1, 0.4], [0.3, 0.5, 0.2]);
      S.box(0.25, 0.18, 0.25, mottle('#9c9585', 0.1), [-0.4, 0.09, -0.3], [0, 0.8, 0.4]);
    },
    ruinwall: function (S) {
      // stone blocks in courses with a broken, stepped top + moss
      for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) {
        if (r === 2 && (c === 0 || c === 3)) continue;
        S.box(0.24, 0.3, 0.98, mottle(r % 2 ? '#aaa292' : '#b7b0a0', 0.1), [-0.36 + c * 0.24 + (r % 2 ? 0.06 : 0), 0.15 + r * 0.3, 0]);
      }
      S.box(0.3, 0.05, 1.0, '#5a9a4a', [0.05, 0.92, 0]);
    },
    // THE ARSENAL models (v0.99.1): chunky, readable, made to glow
    candy: function (S) { S.ball(0.22, '#ff6fb5', [0, 0, 0]); S.torus(0.4, 0.06, 10, '#ffffff', [0, 0, 0], [Math.PI / 2, 0, 0]); S.torus(0.4, 0.06, 10, '#7fe3ff', [0, 0, 0], [0, 0, Math.PI / 2]); },
    cutter: function (S) {
      S.cyl(0.62, 0.62, 0.05, 12, '#cfd4e8', [0, 0, 0]); S.cyl(0.18, 0.18, 0.12, 8, '#d93a3a', [0, 0, 0]);
      for (var k = 0; k < 6; k++) { var a = k / 6 * Math.PI * 2; S.box(0.06, 0.07, 0.2, '#f7f4ef', [Math.cos(a) * 0.2, 0.01, Math.sin(a) * 0.2], [0, -a, 0]); }
    },
    sprinkle: function (S) { S.cyl(0.07, 0.07, 0.3, 6, '#ff4fa3', [0, 0, 0], [Math.PI / 2, 0, 0]); S.ball(0.05, '#ffe28a', [0, 0, 0.16]); },
    icebolt: function (S) { S.gem(0.16, '#9fe8ff', [0, 0, 0], [0.8, 0.8, 1.8]); S.gem(0.08, '#ffffff', [0, 0, 0.12], [1, 1, 1.5]); },
    spike: function (S) { S.cyl(0, 0.12, 0.42, 5, '#a8e04a', [0, 0, 0], [Math.PI / 2, 0, 0]); S.cyl(0.12, 0.12, 0.06, 5, '#f2c33c', [0, 0, -0.2], [Math.PI / 2, 0, 0]); },
    coffee: function (S) { S.ball(0.2, '#6e3f1e', [0, 0, 0]); S.ball(0.12, '#e0b07a', [0, 0.05, 0.08]); },
    // v0.99.83 THE BLENDER + what the fusions throw (fusion3d.js)
    blender: function (S) {                      // the machine: a steel base with buttons, a jar of rainbow smoothie, a lid
      S.cyl(1.1, 1.3, 0.16, 8, '#2b3350', [0, 0.08, 0]); S.box(0.95, 0.62, 0.95, '#d93a4e', [0, 0.46, 0]); S.box(1.0, 0.08, 1.0, '#8f2638', [0, 0.18, 0]); S.box(0.72, 0.1, 0.72, '#cfd4e8', [0, 0.81, 0]);
      S.box(0.6, 0.3, 0.04, '#2b3350', [0, 0.48, 0.48]); S.box(0.12, 0.12, 0.05, '#a8e04a', [-0.18, 0.5, 0.51]); S.box(0.12, 0.12, 0.05, '#ffc93c', [0, 0.5, 0.51]); S.box(0.12, 0.12, 0.05, '#35d0ff', [0.18, 0.5, 0.51]);
      S.cyl(0.74, 0.58, 0.34, 8, '#ff6fb5', [0, 1.05, 0]); S.cyl(0.82, 0.74, 0.32, 8, '#ffc93c', [0, 1.38, 0]); S.cyl(0.9, 0.82, 0.3, 8, '#5ad0ff', [0, 1.69, 0]);
      for (var k = 0; k < 4; k++) { var a = k / 4 * Math.PI * 2 + 0.78; S.box(0.09, 1.1, 0.09, '#f4fbff', [Math.cos(a) * 0.46, 1.42, Math.sin(a) * 0.46]); }
      S.cyl(1.02, 1.02, 0.12, 8, '#f4fbff', [0, 1.94, 0]); S.cyl(0.9, 1.0, 0.16, 8, '#2b3350', [0, 2.08, 0]); S.ball(0.14, '#ffc93c', [0, 2.24, 0]);
      S.box(0.1, 0.62, 0.14, '#2b3350', [0.68, 1.48, 0]); S.box(0.2, 0.1, 0.14, '#2b3350', [0.6, 1.8, 0]); S.box(0.2, 0.1, 0.14, '#2b3350', [0.6, 1.2, 0]);
    },
    pizza: function (S) {                        // it faces +Z, so it can spin while its top looks at you
      var q = [Math.PI / 2, 0, 0]; S.cyl(1.2, 1.2, 0.1, 12, '#d99a4a', [0, 0, 0], q); S.cyl(1.0, 1.0, 0.06, 12, '#ffcf4a', [0, 0, 0.06], q);
      for (var k = 0; k < 6; k++) { var a = k / 6 * Math.PI * 2, r = k % 2 ? 0.36 : 0.24; S.cyl(0.24, 0.24, 0.06, 7, '#c8322a', [Math.cos(a) * r, Math.sin(a) * r, 0.1], q); }
      S.box(0.08, 0.18, 0.06, '#4f9a3a', [0.08, 0.05, 0.11]); S.box(0.18, 0.08, 0.06, '#4f9a3a', [-0.2, 0.42, 0.11]); S.box(0.1, 0.14, 0.06, '#4f9a3a', [0.3, -0.38, 0.11]);
    },
    batpan: function (S) { S.box(0.12, 0.12, 0.7, '#5a3a22', [0, 0, 0.1]); S.cyl(1.0, 0.86, 0.16, 10, '#2f3244', [0, 0, 0.92], [0, 0, Math.PI / 2]); S.cyl(0.8, 0.8, 0.18, 10, '#4a4f68', [0, 0, 0.92], [0, 0, Math.PI / 2]); },
    goodisc: function (S) { S.cyl(2, 2, 0.05, 14, '#ffffff', [0, 0.02, 0]); S.cyl(0.5, 0.5, 0.07, 8, '#ffffff', [0.7, 0.03, 0.9]); S.cyl(0.4, 0.4, 0.07, 8, '#ffffff', [-0.95, 0.03, 0.5]); S.cyl(0.36, 0.36, 0.07, 8, '#ffffff', [-0.3, 0.03, -1.0]); },
    icewall: function (S) { S.box(1, 1.1, 0.24, '#bfeaff', [0, 0.55, 0]); S.box(1.02, 0.12, 0.28, '#ffffff', [0, 1.12, 0]); S.box(0.3, 0.3, 0.26, '#8fdcff', [-0.24, 0.42, 0.01]); S.box(0.2, 0.2, 0.26, '#e8f9ff', [0.26, 0.76, 0.01]); },
    pineapple: function (S) { S.ball(0.3, '#f2b63c', [0, 0.36, 0], [1, 1.3, 1]); for (var k = 0; k < 5; k++) { var a = k / 5 * Math.PI * 2; S.cyl(0, 0.12, 0.42, 4, '#4f9a3a', [Math.cos(a) * 0.1, 0.92, Math.sin(a) * 0.1], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]); } },
    snowball: function (S) { S.ball(0.5, '#f4fbff', [0, 0, 0]); S.ball(0.16, '#cfeeff', [0.28, 0.2, 0.3]); S.ball(0.13, '#cfeeff', [-0.32, -0.1, 0.32]); S.ball(0.14, '#dff4ff', [0.05, 0.42, -0.18]); },
    puff: function (S) { S.ball(0.4, '#eef5ff', [0, 0, 0]); S.ball(0.26, '#ffffff', [0.26, 0.14, 0.05]); S.ball(0.22, '#dfe9f8', [-0.26, 0.08, -0.05]); },
    volcano: function (S) { S.cyl(1.0, 2.3, 0.6, 9, '#7a4a30', [0, 0.3, 0]); S.cyl(0.62, 1.05, 0.55, 9, '#8f5836', [0, 0.85, 0]); S.cyl(0.56, 0.56, 0.1, 9, '#ffb43a', [0, 1.13, 0]); S.box(0.16, 0.7, 0.08, '#ffb43a', [0.12, 0.76, 0.5], [-0.45, 0, 0]); S.box(0.12, 0.5, 0.08, '#ffb43a', [-0.5, 0.7, 0.06], [0, 1.57, 0.45]); },
    goo: function (S) { S.ball(0.26, '#ffa52e', [0, 0, 0], [1, 1.15, 1]); S.ball(0.09, '#fff0c0', [-0.08, 0.14, 0.14]); },
    soda: function (S) { S.cyl(0.36, 0.36, 0.66, 10, '#e23b4e', [0, 0, 0], [Math.PI / 2, 0, 0]); S.cyl(0.37, 0.37, 0.16, 10, '#ffffff', [0, 0, 0.02], [Math.PI / 2, 0, 0]); S.cyl(0.24, 0.34, 0.1, 10, '#cfd4e8', [0, 0, 0.37], [Math.PI / 2, 0, 0]); S.cyl(0.3, 0.3, 0.06, 10, '#cfd4e8', [0, 0, -0.35], [Math.PI / 2, 0, 0]); },
    sundae: function (S) { S.ball(0.44, '#ffb3d1', [0, 0.36, 0]); S.ball(0.36, '#fff3dc', [0.02, 0.82, 0]); S.ball(0.28, '#8a5230', [0, 1.18, 0]); S.cyl(0.36, 0.62, 0.1, 9, '#8a5230', [0, 0.98, 0]); S.ball(0.1, '#e2283c', [0, 1.48, 0]); S.box(0.03, 0.16, 0.03, '#4f9a3a', [0.03, 1.6, 0]); for (var k = 0; k < 7; k++) { var a = k * 0.9; S.box(0.06, 0.06, 0.14, ['#35d0ff', '#ffc93c', '#a8e04a'][k % 3], [Math.cos(a) * 0.4, 0.42 + (k % 3) * 0.12, Math.sin(a) * 0.4], [0, a, 0.5]); } },
    bubble: function (S) { S.ball(0.5, '#ff9ed2', [0, 0, 0]); S.ball(0.15, '#ffffff', [-0.2, 0.28, 0.3], [1.3, 0.8, 0.6]); S.ball(0.07, '#ffffff', [0.02, 0.4, 0.24]); },
    popcandy: function (S) { S.gem(0.2, '#ff5fb0', [0, 0, 0]); S.gem(0.14, '#5ad0ff', [0.18, 0.08, 0.05]); S.gem(0.13, '#ffe14d', [-0.12, -0.1, 0.14]); },
    candybar: function (S) {                     // 3 long (Z), chunks of chocolate, bitten caramel ends
      S.box(0.9, 0.42, 2.9, '#5a3218', [0, 0.24, 0]); for (var k = 0; k < 5; k++) S.box(0.74, 0.16, 0.44, '#7a4624', [0, 0.5, -1.12 + k * 0.56]);
      S.box(0.8, 0.12, 0.08, '#ffb43a', [0, 0.2, 1.47]); S.box(0.8, 0.12, 0.08, '#ffb43a', [0, 0.2, -1.47]); S.box(0.95, 0.3, 0.5, '#e2283c', [0, 0.2, -1.3]); S.box(0.97, 0.08, 0.5, '#ffffff', [0, 0.24, -1.3]);
    },
    nacho: function (S) { var q = [Math.PI / 2, 0, 0]; S.cyl(1.0, 1.0, 0.08, 3, '#ffb93a', [0, 0, 0], q); S.cyl(0.72, 0.72, 0.1, 3, '#ffd46a', [0, 0, 0.01], q); S.cyl(0.16, 0.16, 0.05, 6, '#d2332a', [0.1, 0.05, 0.08], q); S.cyl(0.12, 0.12, 0.05, 6, '#4f9a3a', [-0.12, -0.08, 0.08], q); },
    cookie: function (S) {                       // it stands on its edge and rolls (X = its thickness)
      S.cyl(1.2, 1.2, 0.24, 12, '#d79a55', [0, 0, 0], [0, 0, Math.PI / 2]); S.cyl(1.0, 1.0, 0.27, 12, '#e6b36e', [0, 0, 0], [0, 0, Math.PI / 2]);
      for (var k = 0; k < 7; k++) { var a = k * 0.898, r = k % 2 ? 0.36 : 0.18 + k * 0.03; S.box(0.32, 0.14, 0.14, '#4a2814', [0, Math.sin(a) * r, Math.cos(a) * r], [a, 0, 0]); }
    },
    // v0.99.82 ice round a frozen snack (unit wide, unit tall): shards, so you still see who is in there
    iceblock: function (S) {
      for (var k = 0; k < 6; k++) { var a = k / 6 * Math.PI * 2, h = [0.8, 0.5, 0.68, 0.44, 0.74, 0.56][k]; S.cyl(0.02, 0.24, h, 4, k % 2 ? '#bfefff' : '#8fdcff', [Math.cos(a) * 0.44, h / 2, Math.sin(a) * 0.44], [Math.sin(a) * 0.22, a, -Math.cos(a) * 0.22]); }
      S.cyl(1.1, 1.2, 0.08, 8, '#e4faff', [0, 0.04, 0]);
    },
    // v0.99.81 CARLOS's moon (radius 1): craters, sleepy-angry brows, rosy cheeks (+Z = its face)
    bigmoon: function (S) {
      S.ball(1, mottle('#ffd45c', 0.06), [0, 0, 0]);
      S.ball(0.2, '#e8b43e', [0.62, 0.5, 0.52], [1, 1, 0.5]); S.ball(0.15, '#e8b43e', [-0.7, -0.35, 0.52], [1, 1, 0.5]); S.ball(0.12, '#e8b43e', [-0.45, 0.75, 0.4], [1, 1, 0.5]); S.ball(0.13, '#e8b43e', [0.5, -0.72, 0.4], [1, 1, 0.5]);
      S.box(0.13, 0.22, 0.08, '#241a12', [-0.3, 0.1, 0.95]); S.box(0.13, 0.22, 0.08, '#241a12', [0.3, 0.1, 0.95]);
      S.box(0.36, 0.09, 0.09, '#241a12', [-0.31, 0.32, 0.93], [0, 0, -0.42]); S.box(0.36, 0.09, 0.09, '#241a12', [0.31, 0.32, 0.93], [0, 0, 0.42]);
      S.box(0.34, 0.08, 0.08, '#241a12', [0, -0.3, 0.95]); S.box(0.09, 0.09, 0.08, '#241a12', [-0.2, -0.35, 0.92]); S.box(0.09, 0.09, 0.08, '#241a12', [0.2, -0.35, 0.92]);
      S.ball(0.13, '#ff8f7a', [-0.55, -0.12, 0.8], [1, 0.7, 0.4]); S.ball(0.13, '#ff8f7a', [0.55, -0.12, 0.8], [1, 0.7, 0.4]);
    },
    // v0.99.80 the six new weapons (powers3d.js)
    growball: function (S) { S.ball(0.17, '#ffa63c', [0, 0, 0]); S.ball(0.1, '#fff2c8', [0.05, 0.06, 0.06]); S.torus(0.46, 0.05, 10, '#fff0b8', [0, 0, 0], [Math.PI / 2, 0, 0]); },      // v0.99.91 the GROW RAY
    balloon: function (S) { S.ball(0.5, '#ff8a3c', [0, 0.62, 0], [1, 1.18, 1]); S.ball(0.13, '#fff0d8', [-0.2, 0.9, 0.3]); S.cyl(0.02, 0.16, 0.14, 6, '#e06a1e', [0, 0.02, 0]); S.cyl(0.025, 0.025, 0.5, 4, '#f7f0e0', [0, -0.28, 0]); },
    kernel: function (S) { S.ball(0.13, '#fff3c4', [0, 0, 0]); S.ball(0.1, '#ffffff', [0.09, 0.06, 0]); S.ball(0.1, '#ffe08a', [-0.08, 0.05, 0.05]); S.ball(0.07, '#f2b43c', [0, -0.08, 0.03]); },
    puddingblob: function (S) {                  // one lump of the wave: a curl of pudding with cream on its lip (+Z = forward)
      S.ball(0.42, '#6b3a1e', [0, 0.3, -0.08], [1.05, 0.95, 0.9]); S.ball(0.3, '#7d4726', [0, 0.62, 0.12], [1, 0.8, 0.9]);
      S.ball(0.2, '#fff3dc', [0, 0.82, 0.26], [1.2, 0.6, 0.8]); S.ball(0.1, '#fff3dc', [0.2, 0.62, 0.36]); S.ball(0.08, '#fff3dc', [-0.22, 0.56, 0.34]);
    },
    jellomine: function (S) { S.box(0.56, 0.46, 0.56, '#56c94a', [0, 0.25, 0]); S.box(0.44, 0.08, 0.44, '#8ff07e', [0, 0.51, 0]); S.box(0.14, 0.1, 0.05, '#c8ffc0', [-0.14, 0.36, 0.29]); S.ball(0.1, '#ff3b3b', [0, 0.62, 0]); },
    bigpin: function (S) {                       // it lies across its path (X = its length) and rolls over X
      S.cyl(0.44, 0.44, 0.96, 10, '#d9a05b', [0, 0, 0], [0, 0, Math.PI / 2]); S.cyl(0.46, 0.46, 0.08, 10, '#b97c3a', [0.44, 0, 0], [0, 0, Math.PI / 2]); S.cyl(0.46, 0.46, 0.08, 10, '#b97c3a', [-0.44, 0, 0], [0, 0, Math.PI / 2]);
      S.cyl(0.16, 0.16, 0.24, 8, '#d93a3a', [0.6, 0, 0], [0, 0, Math.PI / 2]); S.cyl(0.16, 0.16, 0.24, 8, '#d93a3a', [-0.6, 0, 0], [0, 0, Math.PI / 2]);
      S.box(0.8, 0.05, 0.05, '#f0c78a', [0, 0.21, 0.06]);
    },
    bigum: function (S) { S.ball(0.5, '#ff5fb0', [0, 0, 0]); S.ball(0.14, '#ffd0ea', [-0.2, 0.3, 0.26]); S.torus(0.98, 0.07, 14, '#ffffff', [0, 0, 0], [0.5, 0, 0.3]); },
    flame: function (S) { S.cyl(0, 0.3, 0.6, 6, '#ff9d3b', [0, 0.3, 0]); S.cyl(0, 0.18, 0.4, 6, '#ffe28a', [0.05, 0.22, 0.03]); },
    fridge: function (S) {
      S.box(1, 1.1, 0.42, '#e8f4ff', [0, 0.55, 0]); S.box(1.02, 0.05, 0.44, '#9fb8cf', [0, 0.72, 0]);
      S.box(0.06, 0.32, 0.06, '#8b879f', [0.36, 0.92, 0.23]); S.box(0.06, 0.24, 0.06, '#8b879f', [0.36, 0.42, 0.23]);
    },
    drone: function (S) {
      S.ball(0.22, '#f2c33c', [0, 0, 0], [1, 0.7, 1]); S.ball(0.09, '#35d0ff', [0, 0, 0.2]);
      S.torus(0.62, 0.05, 12, '#cfd4e8', [0, 0.14, 0]); S.box(0.04, 0.2, 0.04, '#5a5678', [0, 0.06, 0]);
    },
    vortex: function (S) { S.ball(0.4, '#1a0f2e', [0, 0, 0]); S.torus(1.1, 0.08, 14, '#b45ce8', [0, 0, 0]); S.torus(0.8, 0.06, 12, '#ff9ecb', [0, 0.05, 0], [0.3, 0, 0]); },
    // HERO KIT models (v0.93.0)
    turret: function (S) {                       // Victoria's pocket sentry
      for (var k = 0; k < 3; k++) { var a = k / 3 * Math.PI * 2; S.box(0.06, 0.5, 0.06, '#5a5678', [Math.cos(a) * 0.2, 0.22, Math.sin(a) * 0.2], [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]); }
      S.cyl(0.42, 0.46, 0.22, 8, '#cfd4e8', [0, 0.52, 0]); S.box(0.12, 0.12, 0.46, '#35d0ff', [0, 0.56, 0.26]);
      S.gem(0.08, '#35d0ff', [0, 0.72, 0]);
    },
    rope: function (S) { S.box(0.16, 0.1, 0.34, '#c9a05a', [0, 0, 0]); S.box(0.17, 0.04, 0.06, '#8a6a3a', [0, 0, 0.1]); },
    thorns: function (S) {                       // Nayah's thorn patch (unit radius)
      S.cyl(2, 2, 0.04, 10, '#3f7a3a', [0, 0.02, 0]);
      for (var k = 0; k < 9; k++) { var a = k / 9 * Math.PI * 2, r = 0.35 + (k % 3) * 0.2; S.cyl(0, 0.14, 0.4, 4, '#2f5e2c', [Math.cos(a) * r, 0.2, Math.sin(a) * r], [Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4]); }
      for (var f = 0; f < 4; f++) { var b = f / 4 * Math.PI * 2 + 0.4; S.ball(0.08, f % 2 ? '#ff9ecb' : '#f2e66a', [Math.cos(b) * 0.55, 0.1, Math.sin(b) * 0.55]); }
    },
    seed: function (S) { S.ball(0.14, '#8a5a2a', [0, 0, 0], [1, 1.3, 1]); S.box(0.04, 0.12, 0.04, '#a8e04a', [0, 0.17, 0]); },
    beamcore: function (S) { S.box(1, 1, 1, '#fff6c8', [0, 0, 0.5]); },
    zapseg: function (S) { S.box(1, 1, 1, '#ffffff', [0, 0, 0.5]); },              // v0.99.63 one stroke of a lightning bolt (z 0..1)
    jet: function (S) {                          // Kevin's rescue jet (flies over the strike lane)
      S.box(0.5, 0.4, 2.2, '#cfd4e8', [0, 0, 0]); S.box(2.6, 0.1, 0.7, '#8b879f', [0, 0, -0.1]);
      S.box(1, 0.08, 0.4, '#8b879f', [0, 0.05, -0.95]); S.box(0.08, 0.5, 0.4, '#d93a3a', [0, 0.3, -0.95]);
      S.box(0.36, 0.2, 0.5, '#35d0ff', [0, 0.22, 0.55]);
    },
    // CITY EVENTS (v0.99.96): a cream pie, and the RUNAWAY PIGGY BANK (its feet are drawn one by one, so it can run)
    pie: function (S) {
      S.cyl(1.0, 0.7, 0.26, 12, '#d9a05a', [0, 0.13, 0]); S.cyl(1.08, 1.0, 0.1, 12, '#c07f3a', [0, 0.28, 0]); S.cyl(0.9, 0.96, 0.12, 12, '#fff6e0', [0, 0.36, 0]);
      S.ball(0.3, '#fffaf0', [0, 0.46, 0], [1, 0.7, 1]); for (var k = 0; k < 7; k++) { var a = k / 7 * 6.283; S.ball(0.13, '#fffaf0', [Math.cos(a) * 0.36, 0.43, Math.sin(a) * 0.36]); } S.ball(0.12, '#e23a4e', [0, 0.72, 0]);
    },
    piggy: function (S) {
      S.ball(0.52, '#ff9ec0', [0, 0.55, 0], [0.92, 0.86, 1.12]); S.ball(0.2, '#ffd0e0', [0, 0.86, -0.12], [1.3, 0.5, 1.5]);
      S.cyl(0.36, 0.4, 0.2, 10, '#ff7fae', [0, 0.56, 0.6], [Math.PI / 2, 0, 0]); for (var sd = -1; sd <= 1; sd += 2) {
        S.box(0.07, 0.1, 0.04, '#7a2f4e', [sd * 0.08, 0.56, 0.71]); S.box(0.14, 0.16, 0.05, '#f7f4ef', [sd * 0.2, 0.75, 0.47]); S.box(0.07, 0.1, 0.05, '#191627', [sd * 0.19, 0.74, 0.5]); S.box(0.2, 0.2, 0.08, '#ff7fae', [sd * 0.27, 1.0, 0.22], [0.3, 0, sd * -0.45]); }
      S.box(0.4, 0.05, 0.12, '#7a2f4e', [0, 1.0, 0]); S.cyl(0.34, 0.34, 0.06, 12, '#ffc93c', [0, 1.12, 0], [0, 0, Math.PI / 2]); S.cyl(0.22, 0.22, 0.07, 12, '#ffe58a', [0, 1.12, 0], [0, 0, Math.PI / 2]);
      S.torus(0.18, 0.05, 8, '#ff7fae', [0, 0.66, -0.6], [0, 0, Math.PI / 2]);
    },
    piggyleg: function (S) { S.cyl(0.2, 0.18, 0.26, 8, '#ff9ec0', [0, -0.08, 0]); S.cyl(0.2, 0.2, 0.08, 8, '#7a2f4e', [0, -0.22, 0]); },
    pot: function (S) {
      // a breakable clay POT (v0.89.0): smash it for coins
      S.cyl(0.36, 0.24, 0.3, 8, '#c96b3a', [0, 0.15, 0]); S.cyl(0.2, 0.36, 0.24, 8, '#b45a2e', [0, 0.42, 0]);
      S.cyl(0.25, 0.25, 0.08, 8, '#8a4424', [0, 0.58, 0]); S.cyl(0.37, 0.37, 0.05, 8, '#f2c33c', [0, 0.3, 0]);
    },
    ac: function (S) { S.box(0.55, 0.36, 0.42, '#6d6a8e', [0, 0.18, 0]); S.cyl(0.3, 0.3, 0.04, 8, '#191627', [0, 0.37, 0]); S.box(0.57, 0.05, 0.44, '#8b879f', [0, 0.36, 0]); },
  };
  var GLOWY = { goo: 1, goodisc: 1, puff: 1, bubble: 1, iceblock: 1, kernel: 1, zapseg: 1, fireGlow: 1, bolt: 1, pellet: 1, spark: 1, lampBulb: 1, water: 1, pad: 1, beamcore: 1, eblob: 1, bshot: 1, candy: 1, sprinkle: 1, icebolt: 1, spike: 1, flame: 1, lanternGlow: 1, floodGlow: 1, holoGlow: 1 };
  var GEMMY = { gem0: 1, gem1: 1, gem2: 1, coin: 1, freeze: 1, crown: 1, shrineC: 1, shrineX: 1, portal: 1, arenaPost: 1, coffee: 1, crystal: 1 };
  // v0.99.39: a STATIC set is only refilled when the street changes (city3d buildProps); anything run3d
  // draws every frame must NOT be here or it piles up (pots did: thousands of copies after a minute)
  var STATIC = { cans: 1, bottles: 1, binbag: 1, fishbone: 1, cfork: 1, cknife: 1, cspoon: 1, greenhouse: 1, globe0: 1, globe1: 1, globe2: 1, barrels: 1, forklift: 1, pallet: 1, genset: 1, bumper: 1, houseIcing: 1, shopFront: 1, donutTop: 1, cakeTop: 1, gcandle: 1, strut: 1, fruit: 1, sprout: 1, oak: 1, digger: 1, ringpost: 1, giant: 1, banana: 1, fern: 1, jtree: 1, palm: 1, cacao: 1, tent: 1, campfire: 1, fireGlow: 1, radio: 1, idolhead: 1, brazier: 1, totem: 1, wreck: 1, treedeck: 1, bridge: 1, hut: 1, ballring: 1, arch: 1, vrock: 1, lamp: 1, lampBulb: 1, hydrant: 1, bin: 1, bench: 1, planter: 1, tree: 1, fountain: 1, water: 1, tower: 1, ac: 1, scaffold: 1, ramp: 1, pine: 1, rock: 1, bush: 1, hedge: 1, slide: 1, swings: 1, pillar: 1, pillarB: 1, ruinwall: 1, houseBody: 1, houseRoof: 1, bakeryTop: 1, lollipop: 1, candycane: 1, fence: 1, crystal: 1, stalag: 1, shroom: 1, subcar: 1, sewerpipe: 1, lantern: 1, lanternGlow: 1, cavewall: 1, labBlock: 1, labRoof: 1, tank: 1, crates: 1, reactor: 1, coil: 1, pipes: 1, labwall: 1,
    girder: 1, frame: 1, crane: 1, rubble: 1, cone: 1, barrier: 1, flood: 1, floodGlow: 1, stall: 1, container: 1, ledge: 1, rail: 1, bollard: 1, sitefence: 1, holoPost: 1, holoGlow: 1 };


  var BOSS_SC = { guardian: 2.9, frank: 3.3, broc: 3.0, cake: 2.9, vending: 2.7, gloop: 2.8, yeti: 2.8 };   // run3d STAGE_DEF boss sc
  // v0.99.54 the LAB (lab3d.js) builds its stations with the same soup + face bits
  // v0.99.61 A RAINFOREST CROWN: a dark underside, a mid layer of flat leaf masses, a few sunlit
  // tops, and long leaf blades poking out round the rim (so it reads as jungle, not a round park tree)
  function canopy(S, cx, cy, R, sd) {
    var CC = ['#173f1a', '#1f5222', '#27642a', '#2f7430', '#4a9a3a'], n, a, rr;
    S.ball(R * 0.95, mottle(CC[0], 0.1), [cx, cy - R * 0.12, 0], [1.15, 0.32, 1.15]);
    for (n = 0; n < 7; n++) { a = n / 7 * 6.28 + sd; rr = R * (0.55 + 0.15 * (n % 2)); S.ball(R * 0.48, mottle(CC[1 + n % 3], 0.13), [cx + Math.cos(a) * rr, cy + (n % 3) * 0.12 * R, Math.sin(a) * rr], [1.2, 0.48, 1.2]); }
    for (n = 0; n < 4; n++) { a = n / 4 * 6.28 + sd + 0.5; S.ball(R * 0.36, mottle(CC[3 + n % 2], 0.12), [cx + Math.cos(a) * R * 0.3, cy + R * 0.32, Math.sin(a) * R * 0.3], [1.2, 0.5, 1.2]); }
    for (n = 0; n < 14; n++) { a = n / 14 * 6.28 + sd * 2; S.box(R * 0.75, 0.05, R * 0.2, n % 2 ? CC[2] : CC[3], [cx + Math.cos(a) * R * 1.05, cy - R * 0.05, Math.sin(a) * R * 1.05], [0, -a, -0.45 - (n % 3) * 0.12]); }
  }
  PC3.Soup = Soup;
  // v1.1.0 what a stage's own file needs to add its models before they are built (peak3d.js; models: the lists above and below)
  PC3.ModelKit = { BUILD: BUILD, SIMPLE: SIMPLE, TREEB: TREEB, STATIC: STATIC, GLOWY: GLOWY, ASIDE: {}, BOXASIDE: {}, leg: leg, arm: arm, limb: limb, eyes: eyes, grin: grin, mottle: mottle, hash: hash };
  PC3.Models = function (sc) {
    scene = sc;
    sc.onBeforeRenderObservable.add(function () {
      CULL.update();
      if (!CULL.moved) return;
      for (var i = 0; i < PC3.Inst.all.length; i++) { var I = PC3.Inst.all[i]; if (I.static && (I.n || I.vis)) I.cullStatic(); }
    });
    var M = mats(sc);
    this.mats = M;
    this.snack = {};
    for (var k in BUILD) {
      DEN = TEX.den * (BOSS_SC[k] || 1);     // bosses are drawn ~3x: finer grain so their pixels match the crowd's
      var d = BUILD[k]();
      DEN = TEX.den;
      var boss = !!BOSS_SC[k];
      var m = { h: d.h, hips: d.hips, shoulders: d.shoulders || null, armOut: d.armOut || 0.16, face: d.face || null,
        body: new PC3.Inst(d.body.mesh('m_' + k, M.lit), boss ? 4 : 128),
        leg: d.leg ? new PC3.Inst(d.leg.mesh('m_' + k + '_leg', M.lit), boss ? 8 : 256) : null,
        arm: d.arm ? new PC3.Inst(d.arm.mesh('m_' + k + '_arm', M.lit), 8) : null };
      // v0.99.51 REAL LIMBS: a limb cut at the knee / elbow gets its lower half
      if (d.leg && d.leg.knee) { m.shin = new PC3.Inst(d.leg.knee.shin.mesh('m_' + k + '_shin', M.lit), boss ? 8 : 256); m.kneeL = d.leg.knee.L; }
      if (d.arm && d.arm.knee) { m.fore = new PC3.Inst(d.arm.knee.shin.mesh('m_' + k + '_fore', M.lit), 8); m.elbowL = d.arm.knee.L; }
      if (m.arm) m.armSet = { I: m.arm, F: m.fore || null, L: m.elbowL || 0, hw: d.arm.w ? d.arm.w * 0.6 : 0.05, sh: m.shoulders, out: m.armOut };
      // v0.99.53 RANKS: a snack with legs but no arms GROWS a pair when it
      // ranks up (ARMED / SPICY), set at its sides at mid-body, to hold a weapon
      if (!d.arm && d.leg && d.leg.col && !boss) {
        var aw = Math.max(0.07, d.leg.w * 0.8), ah = Math.min(0.5, Math.max(0.28, d.h * 0.28)), A2 = arm(d.leg.col, '#f7f4ef', aw, ah);
        var sy0 = d.h * 0.5, hw0 = 0, P = d.body.P;
        for (var pi = 0; pi < P.length; pi += 3) if (P[pi + 1] > sy0 - d.h * 0.15 && P[pi + 1] < sy0 + d.h * 0.15 && Math.abs(P[pi + 2]) < 0.3) hw0 = Math.max(hw0, Math.abs(P[pi]));
        hw0 = Math.min(hw0 || 0.3, 0.7);
        m.gArm = { I: new PC3.Inst(A2.mesh('m_' + k + '_garm', M.lit), 64), F: new PC3.Inst(A2.knee.shin.mesh('m_' + k + '_gfore', M.lit), 64),
          L: A2.knee.L, hw: aw * 0.6, sh: [[-(hw0 + aw * 0.3), sy0, 0], [hw0 + aw * 0.3, sy0, 0]], out: 0.3, wsc: Math.max(0.8, Math.min(1.3, d.h / 1.3)) };
      }
      if (d.worm) {                              // the gummy worm's trailing segments
        m.worm = { n: d.worm.n, gap: d.worm.gap, r: d.worm.r, segs: d.worm.segs.map(function (G, si) { return new PC3.Inst(G.mesh('m_' + k + '_seg' + si, M.lit), 64); }) };
      }
      this.snack[k] = m;
    }
    // v0.99.64 PAINTED SNACKS (mech3d.js, the HOTPLATE way): the Labs crowd's bodies + legs are
    // swapped for shapes-on-shapes models with layered pixel paint and painted faces (?paint=0: the old ones)
    if (PC3.Mech && PC3.Mech.snacks && !/[?&]paint=0/.test(location.search) && !(PC3.phone && PC3.phone())) {      // (a phone always shows the drawn snacks: 8 MB less)
      try {
        var PSN = PC3.Mech.snacks(sc);
        for (var pk in PSN) {
          if (pk.charAt(0) === '_' || !this.snack[pk]) continue;
          var sm = this.snack[pk], pd = PSN[pk];
          sm.body = new PC3.Inst(pd.bodyMesh, 128); sm.leg = new PC3.Inst(pd.legMesh, 256); sm.shin = new PC3.Inst(pd.shinMesh, 256);
          sm.kneeL = pd.kneeL; sm.hips = pd.hips; sm.h = pd.h; sm.painted = true;
        }
      } catch (err) { if (window.console) console.warn('painted snacks', err); }
    }
    // v0.99.56 THE BOSS FACE RIG: unit-sized parts, placed + sized per boss
    // (its `face` spec) and animated every frame in _face
    var FP = this.facep = {};
    var FACE_PARTS = {
      white: [function (Q) { Q.box(1, 1.15, 0.05, '#f7f4ef'); }, M.lit], pupil: [function (Q) { Q.box(0.5, 0.6, 0.05, '#191627'); }, M.lit],
      shut: [function (Q) { Q.box(1.1, 0.2, 0.05, '#191627'); }, M.lit], brow: [function (Q) { Q.box(1.25, 0.28, 0.06, '#191627'); }, M.lit],
      mouth: [function (Q) { Q.box(1, 1, 0.04, '#3a0f18'); }, M.lit], tooth: [function (Q) { Q.box(1, 1, 0.045, '#f7f4ef'); }, M.lit],
      tongue: [function (Q) { Q.box(1, 1, 0.045, '#e85a7a'); }, M.lit],
      geye: [function (Q) { Q.box(1, 1.15, 0.05, '#7ff8ff'); }, M.glow], gbrow: [function (Q) { Q.box(1.25, 0.28, 0.06, '#35d0ff'); }, M.glow],
      kcape: [function (Q) { Q.box(0.9, 1.15, 0.06, '#7a2ab0', [0, -0.575, 0]); Q.box(0.94, 0.1, 0.08, '#f2c33c', [0, -0.02, 0]); Q.box(0.9, 0.08, 0.07, '#f7f4ef', [0, -1.12, 0]); }, M.lit],
    };
    for (var fk in FACE_PARTS) { var FQ = new Soup(); FACE_PARTS[fk][0](FQ); FP[fk] = new PC3.Inst(FQ.mesh('m_face_' + fk, FACE_PARTS[fk][1]), 16); }
    // PIXEL-SKINNED bodies (v0.84.3 test, Mark: "they created the polygonal
    // body base and then slapped on pixel art... let's try that too"):
    // a lofted polygon body + its 4 pixel views projected on (skin3d.js,
    // made by the scratch skin3d.py from the PixelLab rotations)
    this.skin = {};
    var SK3 = PC.SKIN3D || {};
    for (var sk in SK3) {
      var D = SK3[sk], mesh = new BABYLON.Mesh('skin_' + sk, sc), vd = new BABYLON.VertexData(), n = D.p.length / 3, ind = [];
      for (var vi = 0; vi < n; vi++) ind.push(vi);
      vd.positions = D.p; vd.uvs = D.uv; vd.indices = ind;
      vd.normals = []; BABYLON.VertexData.ComputeNormals(D.p, ind, vd.normals);
      vd.applyToMesh(mesh);
      var tx = new BABYLON.Texture(/^data:/.test(D.file) ? D.file : D.file + '?v=' + (window.PC_BUILD || 'dev'), sc, true, true, BABYLON.Texture.NEAREST_SAMPLINGMODE);
      tx.hasAlpha = true;
      var mt = new BABYLON.StandardMaterial('skinMat_' + sk, sc);
      mt.diffuseTexture = tx; mt.specularColor = new BABYLON.Color3(0, 0, 0);
      mt.emissiveColor = new BABYLON.Color3(0.42, 0.42, 0.45);      // keep the pixel colours bright, facets still shade
      mt.transparencyMode = BABYLON.Material.MATERIAL_ALPHATEST; mt.alphaCutOff = 0.5;
      mt.backFaceCulling = false;
      mesh.material = mt; mesh.isPickable = false;
      this.skin[sk] = new PC3.Inst(mesh, sk === 'frank' ? 4 : 256);
    }
    this.set = {};
    for (var s in SIMPLE) {
      var S = new Soup();
      SIMPLE[s](S);
      var inst = new PC3.Inst(S.mesh('m_' + s, GLOWY[s] ? M.glow : GEMMY[s] ? M.gem : M.lit), STATIC[s] ? 256 : 64);
      if (STATIC[s]) inst.static = true;
      if (s === 'lamp' || s === 'lampBulb' || s === 'flood' || s === 'floodGlow' || s === 'lantern' || s === 'lanternGlow' || s === 'strut' || s === 'sprout' || s === 'gcandle' || s === 'bumper' || s === 'cfork' || s === 'cknife' || s === 'cspoon' || s === 'bakeryTop' || s === 'donutTop' || s === 'cakeTop' || s === 'ringpost' || PC3.ModelKit.ASIDE[s]) inst.stepsAside = true;
      if (s === 'labBlock' || s === 'labRoof' || s === 'greenhouse' || s === 'container' || s === 'subcar' || PC3.ModelKit.BOXASIDE[s]) inst.boxAside = true;
      this.set[s] = inst;
      // v0.99.40 FLAT (Mark: "flatten what we can flatten"): round props that never
      // move are drawn as one upright picture of themselves (2 triangles, not
      // hundreds); the real mesh stays for collision (city3d footprints)
      if (FLAT[s] && !/[?&]flat=0/.test(location.search)) this.set[s] = new PC3.Imp(sc, s, SIMPLE[s], inst, M.lit, S);      // (S: the model just built is the one its picture is taken of)
    }
  };

  // ---- IMPOSTORS (v0.99.40): one picture per round, still prop ----------------
  // At load the model is rendered once (side view, slightly from above like the
  // play camera) into a small texture; each copy is then an upright quad that
  // turns to face the camera (around Y only, so trees stay upright). Same
  // begin / add / end as PC3.Inst, so city3d's prop code does not change.
  var FLAT = { snowpine: 1, fruit: 1, oak: 1, giant: 1, banana: 1, fern: 1, jtree: 1, palm: 1, cacao: 1, tree: 1, pine: 1, bush: 1, coil: 1, reactor: 1, tank: 1, crystal: 1, stalag: 1, shroom: 1 };
  PC3.FLAT = FLAT;
  var IMP_CUT = { snowpine: 1, fruit: 1, oak: 1, giant: 1, jtree: 1, palm: 1, cacao: 1, banana: 1, tree: 1, pine: 1 };   // v0.99.61 tall pictures that turn see-through in front of the hero
  var IMP_PITCH = 0.42, IMP_FLIP = 1;
  // the variant keys (giant1, giant2 ...): models, static, flat pictures, see-through like their species
  Object.keys(TREE_VARIANTS).forEach(function (sp) {
    for (var vv = 1; vv < TREE_VARIANTS[sp]; vv++) (function (sp, vv) {
      var key = sp + vv;
      SIMPLE[key] = function (S) { TREEB[sp](S, vv); };
      STATIC[key] = 1; FLAT[key] = 1; IMP_CUT[key] = 1;
    })(sp, vv);
  });                                  // the angle the picture is taken from (the CLOSE camera's tilt)
  PC3.Imp = function (sc, key, build, inst, lit, soup) {
    var S = soup; if (!S) { S = new Soup(); build(S); }      // v1.0.8 every flat prop's model was built twice at start-up
    var src = S.mesh('imp_src_' + key, lit), bb = src.getBoundingInfo().boundingBox, mn = bb.minimum, mx = bb.maximum;
    // v0.99.62 framed TIGHT to the model (Mark: "the boundary box is pretty tight to their shape"),
    // off-centre when it leans (a palm's crown is not cut off): cx is the frame's middle
    var w = (mx.x - mn.x) * 1.04, cx = (mn.x + mx.x) / 2, dep = 2 * Math.max(-mn.z, mx.z) * 1.04, top = mx.y * 1.04, h = top / Math.cos(IMP_PITCH) + dep * Math.sin(IMP_PITCH) * 0.5;
    // v0.99.67 ONE PIXEL SIZE (DECISIONS F27 #2, PokéBonk's rule): the picture has 32 texels per world
    // unit like the snack sprites and the ground, so a bush is not drawn finer than a giant tree
    var TPU = PC3.TPU || 32, tw = Math.max(16, Math.min(512, Math.round(w * TPU / 4) * 4)), th = Math.max(16, Math.min(512, Math.round(h * TPU / 4) * 4));
    var rtt = new BABYLON.RenderTargetTexture('impTex_' + key, { width: tw, height: th }, sc, true);
    rtt.clearColor = new BABYLON.Color4(0, 0, 0, 0);
    // v1.0.4 a function of its own: the pictures are taken again when the graphics card was lost
    function snap() {
      if (!src) { var S2 = new Soup(); build(S2); src = S2.mesh('imp_src_' + key, lit); }
      rtt.renderList = [src]; rtt.refreshRate = 1;
      var cam = new BABYLON.FreeCamera('impCam_' + key, new BABYLON.Vector3(0, top * 0.5 + Math.sin(IMP_PITCH) * 15, -Math.cos(IMP_PITCH) * 15), sc);
      cam.setTarget(new BABYLON.Vector3(0, top * 0.5, 0));
      cam.mode = BABYLON.Camera.ORTHOGRAPHIC_CAMERA;
      cam.orthoLeft = cx - w / 2; cam.orthoRight = cx + w / 2; cam.orthoTop = h / 2; cam.orthoBottom = -h / 2; cam.minZ = 0.5; cam.maxZ = 40;   // inside the fog's start, so the picture is not fogged
      sc.removeCamera(cam);
      rtt.activeCamera = cam;
      rtt.updateSamplingMode(BABYLON.Texture.NEAREST_SAMPLINGMODE);
      sc.customRenderTargets.push(rtt);
      // render it for a few frames (the shaders may still be compiling), then freeze it
      var frames = 0, obs = sc.onAfterRenderObservable.add(function () {
        if (++frames < 20) return;
        rtt.refreshRate = 0;
        var i = sc.customRenderTargets.indexOf(rtt); if (i >= 0) sc.customRenderTargets.splice(i, 1);
        sc.onAfterRenderObservable.remove(obs);
        src.dispose(); cam.dispose(); src = null;
      });
      src.layerMask = 0x10000000; cam.layerMask = 0x10000000;   // only the snapshot camera sees the source model
    }
    this.snap = snap; snap();
    var mat = new BABYLON.StandardMaterial('impMat_' + key, sc);
    mat.disableLighting = true; mat.emissiveColor = new BABYLON.Color3(1, 1, 1); mat.specularColor = new BABYLON.Color3(0, 0, 0);
    mat.diffuseTexture = rtt; rtt.hasAlpha = true; mat.useAlphaFromDiffuseTexture = true;
    mat.transparencyMode = BABYLON.Material.MATERIAL_ALPHATEST; mat.alphaCutOff = 0.5; mat.backFaceCulling = false;
    var quad = BABYLON.MeshBuilder.CreatePlane('imp_' + key, { width: 1, height: 1 }, sc);
    quad.bakeTransformIntoVertices(BABYLON.Matrix.Translation(IMP_FLIP * cx / w, 0.5, 0));   // the foot stays on the copy's spot
    quad.material = mat; quad.isPickable = false;
    // the picture is taken looking down a little: drop its foot a touch so it stands on the ground
    this.key = key; this.mesh = inst.mesh; this.static = true; this.w = w; this.h = h; this.foot = -(top * Math.sin(IMP_PITCH) * Math.sin(IMP_PITCH) / (2 * Math.cos(IMP_PITCH)) + dep * Math.sin(IMP_PITCH) / 4) - 0.06;   // v0.99.62: exactly where the base sits in the picture (it floated before), dug in a touch
    this.q = new PC3.Inst(quad, 64); this.q.static = true;
    // v0.99.61 SEE-THROUGH TREES: a tall tree between the camera and the hero is drawn
    // from a second set with a see-through copy of the picture (so a canopy never hides you)
    if (IMP_CUT[key]) {
      var gquad = BABYLON.MeshBuilder.CreatePlane('impG_' + key, { width: 1, height: 1 }, sc);
      gquad.bakeTransformIntoVertices(BABYLON.Matrix.Translation(IMP_FLIP * cx / w, 0.5, 0));
      var gmat = mat.clone('impGMat_' + key); gmat.alpha = 0.32; gmat.transparencyMode = BABYLON.Material.MATERIAL_ALPHATESTANDBLEND;
      gquad.material = gmat; gquad.isPickable = false;
      this.gq = new PC3.Inst(gquad, 16); this.gq.static = true; this.cutSig = '';
    }
    this.list = []; this.n = 0; this.dirty = false; this.yaw = null;
    var self = this;
    sc.onBeforeRenderObservable.add(function () { self.face(); });
    PC3.Imp.all.push(this);
  };
  PC3.Imp.all = [];
  PC3.Imp.prototype.begin = function () { this.list.length = 0; this.n = 0; this.dirty = true; };
  PC3.Imp.prototype.add = function (x, y, z, yaw, pitch, roll, s, col) {
    var g = PC3._gLock !== null && PC3._gLock !== undefined ? PC3._gLock : (PC3.groundU ? PC3.groundU(x, z) : 0);
    var sx = typeof s === 'number' ? s : s[0], sy = typeof s === 'number' ? s : s[1];
    this.list.push(x, y + g, z, sx, sy, col ? col[0] : 1, col ? col[1] : 1, col ? col[2] : 1);
    this.n++; this.dirty = true;
  };
  PC3.Imp.prototype.end = function () { this.dirty = true; this.face(); };
  // turn every copy to face the camera (only when the camera has turned, or the set changed)
  PC3.Imp.prototype.face = function () {
    var yaw = PC3.camState ? PC3.camState.yaw : 0, L = this.list, k, i, cut = null, sig = '';
    // which copies stand between the camera and the hero (in a band as wide as the picture)
    var R = PC3.game, cam = scene && scene.activeCamera;
    if (this.gq && R && cam && R.state !== 'title') {
      var hx = R.px / 32, hz = -R.py / 32, vx = cam.position.x - hx, vz = cam.position.z - hz, vl = Math.sqrt(vx * vx + vz * vz);
      if (vl > 0.5) {
        vx /= vl; vz /= vl; cut = {};
        for (i = 0, k = 0; i < this.n; i++, k += 8) {
          var dx = L[k] - hx, dz = L[k + 2] - hz, along = dx * vx + dz * vz;
          if (along < 0.1 || along > vl + 1) continue;
          if (Math.abs(dx * vz - dz * vx) < this.w * L[k + 3] * 0.42 + 0.3) { cut[i] = 1; sig += i + ','; }
        }
      }
    }
    if (!this.dirty && this.yaw !== null && Math.abs(yaw - this.yaw) < 0.004 && sig === (this.cutSig || '')) return;
    this.yaw = yaw; this.dirty = false; this.cutSig = sig;
    var Q = this.q, G = this.gq, gl = PC3._gLock;
    PC3._gLock = 0;                                       // heights are already in the list
    Q.begin(); if (G) G.begin();
    for (i = 0, k = 0; i < this.n; i++, k += 8) (cut && cut[i] ? G : Q).add(L[k], L[k + 1] + this.foot * L[k + 4], L[k + 2], yaw, 0, 0, [this.w * L[k + 3], this.h * L[k + 4], 1], [L[k + 5], L[k + 6], L[k + 7]]);
    Q.end(); if (G) G.end();
    PC3._gLock = gl;
  };

  // draw a snack: world px (x, y), altitude (units), facing yaw, scale,
  // walk phase, tint, squash (0..1 for the pop when it goes down)
  var U = 32;
  PC3.Models.prototype.snackDraw = function (key, x, y, alt, yaw, sc, ph, moving, col, squash, o) {
    PC3._gLock = PC3.groundU ? PC3.groundU(x / 32, -y / 32) : 0;
    this._snackDraw(key, x, y, alt, yaw, sc, ph, moving, col, squash, o);
    PC3._gLock = null;
  };
  PC3.Models.prototype._snackDraw = function (key, x, y, alt, yaw, sc, ph, moving, col, squash, o) {
    var m = this.snack[key];
    if (!m) return;
    var skn = PC3.snackSkin !== 'model' && this.skin[key];
    if (skn) {
      // one painted body: it hops and waddles instead of swinging legs
      var hU = m.h * sc, hop = Math.abs(Math.sin(ph)) * 0.09 * hU * moving, sq0 = squash || 0;
      var land = moving ? Math.max(0, 1 - Math.abs(Math.sin(ph)) * 6) * 0.06 : 0;
      var syk = hU * (1 - sq0 * 0.75 - land), sxk = hU * (1 + sq0 * 0.5 + land * 0.6);
      skn.add(x / U, alt + hop, -y / U, yaw, 0, Math.sin(ph) * 0.12 * moving, [sxk, syk, sxk], col);
      return;
    }
    var X = x / U, Z = -y / U, sw = Math.sin(ph) * 0.65 * moving, bob = Math.abs(Math.sin(ph)) * 0.05 * m.h * moving;
    var roll = Math.sin(ph) * 0.1 * moving, sq = squash || 0;
    var sy = sc * (1 - sq * 0.75), sxz = sc * (1 + sq * 0.5);
    var lean = 0.09 * moving, cph = Math.cos(ph);              // v0.99.51 the body leans into the walk
    if (o && o.face) {                                         // v0.99.56 a BOSS acts out its move
      if (o.lean !== undefined) lean = o.lean;
      roll += o.roll || 0;
      if (m.face && m.face.wob) { var wv = Math.sin(o.t * 5.5) * 0.07; sy *= 1 + wv; sxz *= 1 - wv * 0.5; }
      if (m.face && m.face.sway) roll += Math.sin(o.t * 1.6) * 0.07;
    }
    m.body.add(X, alt + bob * sc, Z, yaw, m.worm ? 0 : lean, roll, [sxz, sy, sxz], col);
    if (sq > 0.3) return;
    var c = Math.cos(yaw), s = Math.sin(yaw);
    if (m.worm) {
      // THE GUMMY WORM: its segments trail behind the head, a travelling
      // wave sways them side to side and humps them up as it slithers
      var W = m.worm, nS = W.segs.length, wp = ph * 0.6;
      for (var g = 1; g <= W.n; g++) {
        var gs = sc * (1 - g * 0.055), wave = wp - g * 0.85;
        var lat = Math.sin(wave) * 0.2 * sc * Math.min(1, g / 3) * (0.35 + 0.65 * moving);
        var back = -(0.12 + g * W.gap) * sc, up = W.r * gs + Math.max(0, Math.sin(wave + 1.6)) * 0.14 * sc * moving;
        W.segs[Math.min(nS - 1, Math.floor((g - 1) * nS / W.n))].add(X + lat * c + back * s, alt + up, Z - lat * s + back * c, yaw + Math.cos(wave) * 0.3, 0, 0, gs, col);
      }
      return;
    }
    for (var i = 0; i < m.hips.length; i++) {
      var hp = m.hips[i], hx = hp[0] * sc, hz = hp[2] * sc, hy = alt + hp[1] * sc + bob * sc * 0.4, hpitch = i ? sw : -sw;
      var lx = X + hx * c + hz * s, lz = Z - hx * s + hz * c;
      m.leg.add(lx, hy, lz, yaw, hpitch, 0, sc, col);
      // REAL LIMBS (v0.99.51): the knee bends while that foot swings forward
      if (m.shin) this._lower(m.shin, m.kneeL, lx, hy, lz, yaw, c, s, hpitch, 0, 0.12 + Math.max(0, i ? -cph : cph) * 0.95 * moving, sc, col);
    }
    // ARMS: the snack's own, or (v0.99.53) the grown pair a RANKED snack gets
    var A = m.arm ? m.armSet : (o && o.rank && m.gArm) || null;
    if (A) {
      var wsh = -1;
      if (o && o.wpn && A.F) for (var q = 0; q < A.sh.length; q++) if (A.sh[q][0] > 0) wsh = q;
      for (var j = 0; j < A.sh.length; j++) {
        var sp = A.sh[j], ax = sp[0] * sc, az = sp[2] * sc, apitch = j ? -sw : sw, aroll = (sp[0] < 0 ? -1 : 1) * A.out;   // v0.99.51 fix: tilt OUT from the body (the old sign tucked every arm into it)
        var arx = X + ax * c + az * s, ary = alt + sp[1] * sc + bob * sc, arz = Z - ax * s + az * c;
        if (!A.F && A.sh.length === 1) { apitch = -2.1 + Math.sin(ph * 0.5) * 0.25; aroll = 0.2; }   // the mage holds his wand up
        if (j === wsh && o.swing > 0) apitch = apitch * (1 - o.swing) - 2.6 * o.swing;                  // the weapon arm rises to strike
        if (o && o.face && o.armP !== null && o.armP !== undefined && A === m.armSet) {                 // a boss's pose: both arms
          apitch = o.armP + (j ? 1 : -1) * Math.sin(o.t * (o.armP < -1.5 ? 9 : 3)) * 0.12; if (o.armP < -1.5) aroll *= 1.8;
        }
        A.I.add(arx, ary, arz, yaw, apitch, aroll, sc, col);
        if (!A.F) continue;
        // elbows: a soft bend that grows as the arm swings forward (a real walk), never a T-rex tuck
        var bend = -(0.12 + Math.min(0.6, Math.max(0, -apitch)) * 0.7);
        var el = this._off(A.L, aroll, apitch, c, s, sc), ex = arx + el[0], ey = ary + el[1], ez = arz + el[2];
        A.F.add(ex, ey, ez, yaw, apitch + bend, aroll, sc, col);
        if (j === wsh) {
          // the KITCHEN WEAPON, gripped at the wrist: it points forward from the
          // fist (a quarter turn from the forearm) and turns with it
          var wr = this._off(A.L + A.hw, aroll, apitch + bend, c, s, sc);
          this.set[o.wpn].add(ex + wr[0], ey + wr[1], ez + wr[2], yaw, apitch + bend + Math.PI / 2, aroll, sc * (A.wsc || 1), o.wcol || col);
        }
      }
    }
    if (m.face && o && o.face) this._face(m, X, alt + bob * sc, Z, yaw, lean, roll, sxz, sy, o, col);
  };
  // ---- v0.99.56 THE BOSS FACE: eyes that follow you and blink, brows that
  // anger, a mouth that opens for every move. o = { t, open, look, brow,
  // browUp, squint, dizzy, seed, cape }. Local face spot -> world: scale, then
  // roll, pitch, yaw (Babylon's order), as the body itself was drawn.
  PC3.Models.prototype._face = function (m, X, Y, Z, yaw, pitch, roll, sxz, sy, o, col) {
    var F = m.face, P = this.facep, cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
    var W = [0, 0, 0];
    function at(lx, ly, lz) {
      lx *= sxz; ly *= sy; lz *= sxz;
      var x1 = lx * cr - ly * sr, y1 = lx * sr + ly * cr, y2 = y1 * cp - lz * sp, z2 = y1 * sp + lz * cp;
      W[0] = X + x1 * cyw + z2 * syw; W[1] = Y + y2; W[2] = Z - x1 * syw + z2 * cyw;
      return W;
    }
    function put(I, lx, ly, lz, w, h, xr, xp) { at(lx, ly, lz); I.add(W[0], W[1], W[2], yaw, pitch + (xp || 0), roll + (xr || 0), [w * sxz, h * sy, sxz], col); }
    var t = o.t, sz = F.es, scr = F.screen, blink = !o.dizzy && ((t + (o.seed || 0)) % 3.3) < 0.13, sq = o.squint ? 0.42 : 1;
    var lx = o.dizzy ? Math.cos(t * 9) * 0.9 : (o.look || 0), ly = o.dizzy ? Math.sin(t * 9) * 0.9 : -0.3;
    for (var sd = -1; sd <= 1; sd += 2) {
      var ex = sd * F.ex, ey = F.ey, ez = F.ez;
      if (blink) put(scr ? P.gbrow : P.shut, ex, ey, ez + 0.01, sz * 0.9, sz * 0.7);
      else if (scr) put(P.geye, ex + lx * sz * 0.25, ey + ly * sz * 0.2, ez, sz * 0.8, sz * sq);
      else { put(P.white, ex, ey, ez, sz, sz * sq); put(P.pupil, ex + lx * sz * 0.25, ey + (ly * 0.2 - 0.1) * sz * sq, ez + 0.02, sz, sz * sq); }
      put(scr ? P.gbrow : P.brow, ex, ey + sz * (0.72 + (o.browUp || 0)), ez + 0.025, sz, sz, sd * (o.brow || 0));
    }
    // the mouth: a dark gap that opens, teeth on top (and below once wide), a tongue
    var k = Math.max(0, Math.min(1, o.open || 0)), mw = F.mw, h = mw * (0.16 + 0.62 * k), top = F.my + mw * 0.08;
    put(P.mouth, 0, top - h / 2, F.mz, mw, h);
    for (var tq = 0; tq < 4; tq++) put(P.tooth, (-0.3 + tq * 0.2) * mw, top - mw * 0.07, F.mz + 0.006, mw * 0.13, mw * 0.14);
    if (k > 0.25) for (var tb = 0; tb < 2; tb++) put(P.tooth, (tb ? 0.2 : -0.2) * mw, top - h + mw * 0.07, F.mz + 0.006, mw * 0.13, mw * 0.13);
    if (k > 0.35) put(P.tongue, 0, top - h + mw * 0.1, F.mz + 0.004, mw * 0.5, mw * 0.14);
    // the cake's candles flicker; the king wears his cape
    if (F.candles && PC3.gfx && PC3.gfx.glow) for (var cn = 0; cn < F.candles.length; cn++) {
      var cd = F.candles[cn]; at(cd[0], cd[1] + Math.sin(t * 17 + cn) * 0.01, cd[2]);
      PC3.gfx.glow.add(W[0], W[1], W[2], (0.5 + Math.sin(t * 23 + cn * 2) * 0.12) * sxz, PC3.GLOW.dot, [1, 0.75, 0.3], 0.95);
    }
    if (o.cape) put(P.kcape, 0, 1.15, -(F.capeZ || 0.27), 1, 1, 0, 0.2 + Math.sin(t * 3) * 0.06 + (o.lean > 0 ? o.lean : 0));
  };
  // a limb segment's end, from its top: rotate (0, -L, 0) by roll, pitch, then
  // yaw, times the scale (one shared array: use it before the next call)
  var _O = [0, 0, 0];
  PC3.Models.prototype._off = function (L, roll, pitch, c, s, sc) {
    var x1 = L * Math.sin(roll), y1 = -L * Math.cos(roll), y2 = y1 * Math.cos(pitch), z2 = y1 * Math.sin(pitch);
    _O[0] = (x1 * c + z2 * s) * sc; _O[1] = y2 * sc; _O[2] = (-x1 * s + z2 * c) * sc;
    return _O;
  };
  // the lower half of a limb (shin / forearm), hung from the end of the upper
  // half: rotate (0, -L, 0) by the upper half's roll, pitch, then yaw
  PC3.Models.prototype._lower = function (I, L, x, y, z, yaw, c, s, pitch, roll, bend, sc, col) {
    var x1 = L * Math.sin(roll), y1 = -L * Math.cos(roll);
    var y2 = y1 * Math.cos(pitch), z2 = y1 * Math.sin(pitch);
    I.add(x + (x1 * c + z2 * s) * sc, y + y2 * sc, z + (-x1 * s + z2 * c) * sc, yaw, pitch + bend, roll, sc, col);
  };
  PC3.Models.prototype.draw = function (key, X, Y, Z, yaw, pitch, roll, s, col) {
    this.set[key].add(X, Y, Z, yaw, pitch, roll, s, col);
  };
  // the world-px angle (y down) -> yaw for a +Z-facing model
  PC3.yawOf = function (ang) { return Math.atan2(Math.cos(ang), -Math.sin(ang)); };
})();
