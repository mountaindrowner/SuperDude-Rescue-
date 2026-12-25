// water3d.js - ANIMATED WATER (v0.99.63). Mark: "I would like to have a flowing water
// animation, not just the flat animation ... layers involved in it, so I can sink in it.
// Same thing with general water ... if you walk in there, slowly down."
// Every wadeable water (a 'water' pond on any map, the jungle's river and sea) is drawn as
// TWO animated layers over a DUG-OUT bed: a deep layer (dark blue, slow drift) and a wave
// layer (light streaks + glints with see-through gaps) that FLOWS down a river and drifts
// on ponds and the sea. The ground under the water is lowered (`basin`, the river carve, the
// sea shelf), so you sink into it; the map's slowAt slows you; you splash as you wade.
// Map modules hand their surfaces over with M.water(): { kind: 'disc', x, y, r, ry, level }
// | { kind: 'ribbon', pts, w, level(x, y) } | { kind: 'sea', level }. Levels are in units.
window.PC3 = window.PC3 || {};
(function () {
  var U = 32, W = PC3.Water = { meshes: [], surf: [], sea: null, t: 0 };
  W.DEPTH = 0.8;                                         // a pond's middle, below its rim
  W.wade = function (pd) { return !pd.rect && (pd.look || 'water') === 'water'; };
  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function dn(pd, x, y) { var dx = (x - pd.x) / pd.r, dy = (y - pd.y) / (pd.ry || pd.r); return Math.sqrt(dx * dx + dy * dy); }
  // the dug-out bed of a pond (<= 0): flat-ish in the middle, a shelf round the rim
  W.basin = function (pd, x, y) { if (!W.wade(pd)) return 0; var d = dn(pd, x, y); return d >= 0.9 ? 0 : -W.DEPTH * smooth((0.9 - d) / 0.42); };   // a level lip round the rim, then the shelf
  W.inPond = function (pd, x, y, k) { return W.wade(pd) && dn(pd, x, y) < (k || 1); };

  // ---- the pixel textures (painted once) ----------------------------------------------
  function paint(name, size, fn) {
    var t = new BABYLON.DynamicTexture(name, { width: size, height: size }, PC3.scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE);
    var g = t.getContext(); fn(g, size); t.update(false);
    t.wrapU = t.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE; t.hasAlpha = true;
    return t;
  }
  function rnd(i) { var x = Math.sin(i * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); }
  function deepPaint(base, lite, dark) {
    return function (g, n) {
      g.fillStyle = base; g.fillRect(0, 0, n, n);
      for (var i = 0; i < 70; i++) { g.fillStyle = i % 3 ? dark : lite; g.fillRect(Math.floor(rnd(i) * n), Math.floor(rnd(i + 99) * n), 2 + Math.floor(rnd(i + 7) * 6), 2); }
      g.fillStyle = 'rgba(255,255,255,0.08)';                                        // soft caustic bands
      for (var c = 0; c < 6; c++) { var y0 = Math.floor(rnd(c + 300) * n); for (var x = 0; x < n; x += 2) g.fillRect(x, (y0 + Math.round(Math.sin(x / n * 6.283 * 2 + c) * 3) + n) % n, 2, 1); }
    };
  }
  function wavePaint(g, n) {
    g.clearRect(0, 0, n, n);
    for (var i = 0; i < 46; i++) {                                                     // wave crests: short light streaks
      var x = Math.floor(rnd(i + 500) * n), y = Math.floor(rnd(i + 600) * n), w = 3 + Math.floor(rnd(i + 700) * 9);
      g.fillStyle = i % 4 ? 'rgba(200,240,255,0.75)' : 'rgba(255,255,255,0.95)'; g.fillRect(x, y, w, 1);
      g.fillStyle = 'rgba(150,215,255,0.45)'; g.fillRect(x + 1, y + 1, Math.max(1, w - 2), 1);
    }
    for (i = 0; i < 14; i++) { g.fillStyle = '#ffffff'; g.fillRect(Math.floor(rnd(i + 900) * n), Math.floor(rnd(i + 950) * n), 1, 1); }   // glints
  }
  function mat(name, tex, alpha, emis) {
    var m = new BABYLON.StandardMaterial(name, PC3.scene);
    m.diffuseTexture = tex; m.disableLighting = true; m.emissiveColor = new BABYLON.Color3(emis, emis, emis);
    m.specularColor = new BABYLON.Color3(0, 0, 0); m.alpha = alpha; m.backFaceCulling = false;
    if (tex.hasAlpha) { m.useAlphaFromDiffuseTexture = true; }
    m.transparencyMode = BABYLON.Material.MATERIAL_ALPHABLEND;
    return m;
  }
  W.init = function () {
    if (W.ready || !PC3.scene) return W.ready;
    var T = W.T = {};
    T.flowDeep = paint('wDeepF', 64, deepPaint('#2b86b8', '#3fa0d0', '#2373a4'));
    T.flowWave = paint('wWaveF', 64, wavePaint);
    T.stillDeep = paint('wDeepS', 64, deepPaint('#2f8fd0', '#46a8e4', '#2a7cbc'));
    T.stillWave = paint('wWaveS', 64, wavePaint);
    T.seaDeep = paint('wDeepSea', 64, deepPaint('#2f7fbf', '#3a90cc', '#2870ac'));
    T.seaWave = paint('wWaveSea', 64, wavePaint);
    T.flowDeep.hasAlpha = T.stillDeep.hasAlpha = T.seaDeep.hasAlpha = false;
    W.M = {
      flowDeep: mat('wmFD', T.flowDeep, 0.82, 1), flowWave: mat('wmFW', T.flowWave, 0.9, 1),
      stillDeep: mat('wmSD', T.stillDeep, 0.8, 1), stillWave: mat('wmSW', T.stillWave, 0.75, 1),
      seaDeep: mat('wmSeaD', T.seaDeep, 0.8, 1), seaWave: mat('wmSeaW', T.seaWave, 0.7, 1),
    };
    PC3.scene.onBeforeRenderObservable.add(function () { W.step(PC3.scene.getEngine().getDeltaTime() / 1000); });
    W.ready = true;
    return true;
  };
  // the layers move: a river's waves run downstream, its deep layer slower; ponds and the sea drift
  W.step = function (dt) {
    if (!W.T) return;
    dt = Math.min(0.1, dt || 0); W.t += dt;
    var T = W.T, t = W.t;
    T.flowWave.vOffset -= dt * 0.9; T.flowDeep.vOffset -= dt * 0.35; T.flowWave.uOffset = Math.sin(t * 0.7) * 0.03;
    T.stillWave.uOffset += dt * 0.05; T.stillWave.vOffset = Math.sin(t * 0.5) * 0.12; T.stillDeep.uOffset -= dt * 0.015;
    T.seaWave.vOffset += dt * 0.08; T.seaWave.uOffset = Math.sin(t * 0.4) * 0.2; T.seaDeep.uOffset += dt * 0.01;
  };

  // ---- the surfaces of a stage -------------------------------------------------------
  W.clear = function () { W.meshes.forEach(function (m) { m.dispose(); }); W.meshes = []; W.surf = []; W.sea = null; };
  function layer(mesh, m2, lift) { var w = mesh.clone(mesh.name + '_w'); w.material = m2; w.position.y += lift; w.alphaIndex = 2; W.meshes.push(w); return w; }
  function disc(s) {
    var m = BABYLON.MeshBuilder.CreateDisc('wPond', { radius: 1, tessellation: 48 }, PC3.scene);
    m.rotation.x = Math.PI / 2; m.scaling.x = s.r / U; m.scaling.y = (s.ry || s.r) / U;
    m.position.set(s.x / U, s.level, -s.y / U); m.bakeCurrentTransformIntoVertices();
    // tile the textures by size (one 64-texel tile every 2.5 units)
    var uv = m.getVerticesData(BABYLON.VertexBuffer.UVKind), k = 2 * s.r / U / 2.5;
    for (var i = 0; i < uv.length; i++) uv[i] *= k;
    m.setVerticesData(BABYLON.VertexBuffer.UVKind, uv);
    m.material = W.M.stillDeep; m.isPickable = false; m.alphaIndex = 1; W.meshes.push(m);
    layer(m, W.M.stillWave, 0.03);
  }
  function ribbon(s) {
    // resample the line every 28 px; left/right edges at +-w/2; v runs along the flow
    var P = s.pts, pts = [], i, j;
    for (i = 0; i < P.length - 1; i++) {
      var a = P[i], b = P[i + 1], L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(L / 28));
      for (j = 0; j < n; j++) pts.push({ x: a.x + (b.x - a.x) * j / n, y: a.y + (b.y - a.y) * j / n });
    }
    pts.push(P[P.length - 1]);
    var pos = [], uvs = [], ind = [], v = 0, hw = s.w / 2;
    for (i = 0; i < pts.length; i++) {
      var p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
      var dx = q.x - o.x, dy = q.y - o.y, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl;
      if (i) v += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) / 80;
      var lx = p.x + nx * hw, ly = p.y + ny * hw, rx = p.x - nx * hw, ry = p.y - ny * hw;
      pos.push(lx / U, s.level(lx, ly), -ly / U, rx / U, s.level(rx, ry), -ry / U);
      uvs.push(0, v, s.w / 80, v);
      if (i) { var b0 = (i - 1) * 2; ind.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2); }
    }
    var m = new BABYLON.Mesh('wRiver', PC3.scene), vd = new BABYLON.VertexData();
    vd.positions = pos; vd.uvs = uvs; vd.indices = ind; vd.normals = []; BABYLON.VertexData.ComputeNormals(pos, ind, vd.normals);
    vd.applyToMesh(m); m.material = W.M.flowDeep; m.isPickable = false; m.alphaIndex = 1; W.meshes.push(m);
    layer(m, W.M.flowWave, 0.03);
  }
  function sea(s) {
    var m = BABYLON.MeshBuilder.CreateGround('wSea', { width: 420, height: 420, subdivisions: 1 }, PC3.scene);
    m.position.y = s.level; var uv = m.getVerticesData(BABYLON.VertexBuffer.UVKind);
    for (var i = 0; i < uv.length; i++) uv[i] *= 420 / 3;
    m.setVerticesData(BABYLON.VertexBuffer.UVKind, uv);
    m.material = W.M.seaDeep; m.isPickable = false; m.alphaIndex = 1; W.meshes.push(m);
    layer(m, W.M.seaWave, 0.03);
    W.sea = s;
  }
  W.build = function (MM) {
    W.clear();
    if (!MM || !MM.water || !W.init()) return;
    var list = MM.water() || [];
    list.forEach(function (s) { W.surf.push(s); if (s.kind === 'disc') disc(s); else if (s.kind === 'ribbon') ribbon(s); else if (s.kind === 'sea') sea(s); });
  };
  // the water's level at a point (units), or null on dry land
  function segDist(px, py, a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy, t = l2 ? Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l2)) : 0;
    return Math.hypot(px - a.x - dx * t, py - a.y - dy * t);
  }
  W.levelAt = function (x, y) {
    for (var i = 0; i < W.surf.length; i++) {
      var s = W.surf[i];
      if (s.kind === 'disc' && dn(s, x, y) < 1) return s.level;
      if (s.kind === 'ribbon') for (var j = 0; j < s.pts.length - 1; j++) if (segDist(x, y, s.pts[j], s.pts[j + 1]) < s.w / 2) return s.level(x, y);
    }
    if (W.sea && PC3.District && PC3.District.groundAt && PC3.District.groundAt(x, y) < W.sea.level) return W.sea.level;
    return null;
  };
})();
