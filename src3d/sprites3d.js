// sprites3d.js - THE SNACK CROWD AS PIXEL SPRITES (v0.99.66, DECISIONS F27, Mark: "No, 2D with
// pixel lab"). PokéBonk's crowd method (docs/PB_MASTER_TEMPLATE.md 2.4-2.5), our own art from
// PixelLab (tools/art/pl3d/snacks_pb.py -> tools/art/pl3d/pack_snacks.py):
//  - ONE mesh per snack kind, its quads rebuilt every frame: a crowd of one kind = one draw call.
//  - Every pixel is solid or cut away (no blending, no sorting); nearest sampling, no mipmaps.
//  - 32 texels per world unit (PC3.TPU): a sprite's canvas size IS its size in the world.
//  - Billboards lean 35% toward the camera's up (never paper thin from a high camera) and sit a
//    little toward the camera so feet never sink into a slope.
//  - The facing row (8 directions, PixelLab order S SE E NE N NW W SW) is picked RELATIVE TO THE
//    CAMERA, so turning the camera turns the crowd.
//  - Feel in the shader: a warm red HIT TINT that fades, SQUASH, a pixel DISSOLVE with a glowing
//    edge when it dies, a 1-texel OUTLINE for elites / giants, linear fog like the scene's.
// Sheets: PC3.SNACK_SHEETS[key] = { file, fw, fh, foot, cols, walk: [first, n], fps } with rows =
// the 8 directions. ?sprites=0 keeps the old 3D snacks.
window.PC3 = window.PC3 || {};
(function () {
  var TPU = PC3.TPU = 32;
  var LEAN = 0.35, NUDGE = 0.25;
  var VS = [
    'precision highp float;',
    'attribute vec3 position;', 'attribute vec2 uv;', 'attribute vec4 fx;', 'attribute vec4 tint;',
    'uniform mat4 viewProjection;', 'uniform mat4 view;', 'uniform vec2 fogSE;',
    'varying vec2 vUV;', 'varying vec4 vFx;', 'varying vec4 vTint;', 'varying float vFog;',
    'void main(void) {',
    '  vec4 p = vec4(position, 1.0);',
    '  gl_Position = viewProjection * p;',
    '  vUV = uv; vFx = fx; vTint = tint;',
    '  float d = abs((view * p).z);',
    '  vFog = clamp((fogSE.y - d) / max(0.001, fogSE.y - fogSE.x), 0.0, 1.0);',
    '}'].join('\n');
  var FS = [
    'precision highp float;',
    'uniform sampler2D atlas;', 'uniform vec2 texel;', 'uniform vec3 fogColor;', 'uniform float time;',
    'varying vec2 vUV;', 'varying vec4 vFx;', 'varying vec4 vTint;', 'varying float vFog;',
    'vec3 olCol(float k) { return k < 1.5 ? vec3(1.0, 0.82, 0.25) : k < 2.5 ? vec3(1.0, 0.3, 0.25) : vec3(0.4, 0.95, 1.0); }',
    'void main(void) {',
    '  vec4 c = texture2D(atlas, vUV);',
    '  vec3 col;',
    '  if (c.a < 0.5) {',
    '    if (vFx.z < 0.5) discard;',
    '    float n = texture2D(atlas, vUV + vec2(texel.x, 0.0)).a + texture2D(atlas, vUV - vec2(texel.x, 0.0)).a',
    '            + texture2D(atlas, vUV + vec2(0.0, texel.y)).a + texture2D(atlas, vUV - vec2(0.0, texel.y)).a;',
    '    if (n < 0.5) discard;',
    '    col = olCol(vFx.z) * (1.15 + 0.35 * sin(time * 6.0));',
    '  } else {',
    '    col = c.rgb * vTint.rgb;',
    '    col = mix(col, vec3(1.5, 0.45, 0.4), clamp(vFx.x, 0.0, 1.0) * 0.75);',
    '  }',
    '  if (vFx.y > 0.0) {',
    '    vec2 px = floor(vUV / texel);',
    '    float h = fract(sin(dot(px, vec2(12.9898, 78.233))) * 43758.5453);',
    '    if (h < vFx.y) discard;',
    '    if (h < vFx.y + 0.09) col = vec3(2.2, 1.9, 1.2);',
    '  }',
    '  col = mix(fogColor, col, vFog);',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'].join('\n');

  var SS = PC3.SnackSprites = { kinds: {}, on: false, scene: null, R: new Float32Array(3), Up: new Float32Array(3), F: new Float32Array(3) };

  SS.init = function (scene) {
    if (this.scene || /[?&]sprites=0/.test(location.search) || !PC3.SNACK_SHEETS || !window.BABYLON) return;
    this.scene = scene; this.on = true;
    var self = this;
    if (PC3.phone && PC3.phone()) { this.lazy = true; return; }      // v1.0.5 a phone loads the snacks of the stage it plays (SS.want)
    Object.keys(PC3.SNACK_SHEETS).forEach(function (k) { try { self.make(k, PC3.SNACK_SHEETS[k]); } catch (e) { if (window.console) console.warn('sprite', k, e); } });
  };
  SS.has = function (key) { var K = this.kinds[key]; if (!K && this.lazy && PC3.SNACK_SHEETS[key]) this.make(key, PC3.SNACK_SHEETS[key]); return !!(K && K.ready); };
  // v1.0.5 the snacks of one stage: the missing ones load, the others go
  SS.want = function (D) {
    if (!this.lazy || !D) return;
    var L = D.roster.concat(Object.keys(D.ex || {}).map(function (q) { return D.ex[q]; })), k, K; if (L.indexOf('frosting') >= 0) L.push('wormseg');
    for (k in this.kinds) if (L.indexOf(k) < 0) { K = this.kinds[k]; delete this.kinds[k]; K.mesh.dispose(); K.mat.dispose(); K.tex.dispose(); }
    for (var i = 0; i < L.length; i++) if (PC3.SNACK_SHEETS[L[i]] && !this.kinds[L[i]]) this.make(L[i], PC3.SNACK_SHEETS[L[i]]);
  };
  SS.make = function (key, sh) {
    var sc = this.scene, K = { key: key, sh: sh, n: 0, cap: 0, ready: false };
    var url = sh.data || 'assets/art3d/snacks/' + sh.file + '?v=' + (window.PC_BUILD || 'dev');      // v0.99.85 the sheet travels inside snacksheets3d.js
    var tex = new BABYLON.Texture(url, sc, true, true, BABYLON.Texture.NEAREST_SAMPLINGMODE, function () { K.ready = true; }, function () { K.ready = false; });
    tex.wrapU = tex.wrapV = BABYLON.Texture.CLAMP_ADDRESSMODE; tex.hasAlpha = true;
    K.tex = tex; K.W = sh.cols * sh.fw; K.H = 8 * sh.fh;
    var mat = new BABYLON.ShaderMaterial('snackSprite_' + key, sc, { vertexSource: VS, fragmentSource: FS },
      { attributes: ['position', 'uv', 'fx', 'tint'], uniforms: ['viewProjection', 'view', 'fogSE', 'fogColor', 'texel', 'time'], samplers: ['atlas'] });
    mat.setTexture('atlas', tex); mat.backFaceCulling = false;
    mat.setVector2('texel', new BABYLON.Vector2(1 / K.W, 1 / K.H));
    K.mat = mat;
    var mesh = new BABYLON.Mesh('snackSprites_' + key, sc);
    mesh.material = mat; mesh.isPickable = false; mesh.alwaysSelectAsActiveMesh = true; mesh.doNotSyncBoundingInfo = true;
    K.mesh = mesh;
    this.grow(K, 64);
    this.kinds[key] = K;
  };
  SS.grow = function (K, cap) {
    K.cap = cap;
    var o0 = [K.pos, K.uv, K.fx, K.tint];
    K.pos = new Float32Array(cap * 12); K.uv = new Float32Array(cap * 8); K.fx = new Float32Array(cap * 16); K.tint = new Float32Array(cap * 16);
    if (o0[0]) { K.pos.set(o0[0]); K.uv.set(o0[1]); K.fx.set(o0[2]); K.tint.set(o0[3]); }      // v1.0.7 the ones already drawn this frame stay (they blinked)
    var idx = new Uint32Array(cap * 6);
    for (var i = 0; i < cap; i++) { var v = i * 4, o = i * 6; idx[o] = v; idx[o + 1] = v + 1; idx[o + 2] = v + 2; idx[o + 3] = v; idx[o + 4] = v + 2; idx[o + 5] = v + 3; }
    var m = K.mesh;
    m.setVerticesData(BABYLON.VertexBuffer.PositionKind, K.pos, true, 3);
    m.setVerticesData(BABYLON.VertexBuffer.UVKind, K.uv, true, 2);
    m.setVerticesData('fx', K.fx, true, 4);
    m.setVerticesData('tint', K.tint, true, 4);
    m.setIndices(idx, cap * 4, true);
  };
  // the camera's right, leaned up and forward vectors for this frame
  SS.beginFrame = function () {
    if (!this.on) return;
    var cam = PC3.cam; if (!cam) return;
    var r = cam.getDirection(BABYLON.Axis.X), u = cam.getDirection(BABYLON.Axis.Y), f = cam.getDirection(BABYLON.Axis.Z);
    var ux = u.x * LEAN, uy = 1 - LEAN + u.y * LEAN, uz = u.z * LEAN, ul = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1;
    this.R[0] = r.x; this.R[1] = r.y; this.R[2] = r.z;
    this.Up[0] = ux / ul; this.Up[1] = uy / ul; this.Up[2] = uz / ul;
    this.F[0] = f.x; this.F[1] = f.y; this.F[2] = f.z;
    // the camera's flattened forward + right on the ground, for the facing rows
    var fl = Math.sqrt(f.x * f.x + f.z * f.z) || 1; this.fx = f.x / fl; this.fz = f.z / fl;
    var rl = Math.sqrt(r.x * r.x + r.z * r.z) || 1; this.rx = r.x / rl; this.rz = r.z / rl;
    for (var k in this.kinds) this.kinds[k].n = 0;
  };
  // facing (a world-space angle in the game's 2D coords: x right, y down) -> PixelLab row 0..7
  SS.row = function (ang) {
    var wx = Math.cos(ang), wz = -Math.sin(ang);              // the game's y is the world's -z
    var r = wx * this.rx + wz * this.rz, k = wx * this.fx + wz * this.fz;
    var th = Math.atan2(r, -k);                               // 0 = facing the camera (south), +90 deg = east
    var i = Math.round(th / (Math.PI / 4)); return ((i % 8) + 8) % 8;
  };
  // add one snack: o = { x, y (game px), alt (units), ang, sc, ph (walk phase s), moving 0-1,
  //   col [r,g,b] tint or null, flash 0-1, squash, dissolve 0-1, outline 0/1 gold /2 red /3 cyan }
  SS.add = function (key, o) {
    var K = this.kinds[key];
    if (!K || !K.ready) return false;
    var cull = PC3.Cull, X = o.x / 32, Z = -o.y / 32;
    var sh = K.sh, sc = o.sc || 1, w = sh.fw / TPU * sc, h = sh.fh / TPU * sc;
    if (cull && cull.on && cull.sees && !cull.sees(X, (PC3.groundU ? PC3.groundU(X, Z) : 0) + (o.alt || 0) + h * 0.5, Z, Math.max(w, h) * 0.7)) return true;
    if (K.n >= K.cap) { this.grow(K, K.cap * 2); }
    var i = K.n++;
    // the frame: its row is the facing, its column the walk frame (or a bob on the idle frame)
    var row = this.row(o.ang || 0), col = 0, mov = o.moving || 0, bob = 0, sq = o.squash || 0;
    if (o.frame !== undefined) col = o.frame;                 // v0.99.87 a fixed cell (a gummy worm's body segment)
    else if (sh.walk && sh.walk[1] > 0) col = sh.walk[0] + (mov > 0.2 ? Math.floor((o.ph || 0) * (sh.fps || 8)) % sh.walk[1] : 0);   // standing = walk frame 0 (same size as the walk)
    else if (mov > 0.2) { var s = Math.sin((o.ph || 0) * 10); bob = Math.abs(s) * 0.06 * sc; sq += -0.08 * s; }   // a waddle until walk frames exist
    var sqW = 1 + 0.35 * sq, sqH = 1 - 0.3 * sq;
    var hw = w * 0.5 * sqW, hh = h * sqH, foot = (sh.foot || 0) / TPU * sc * sqH;
    var R = this.R, Up = this.Up, F = this.F;
    var gy = PC3.groundU ? PC3.groundU(X, Z) : 0;           // v0.99.68 stand on the terraces
    var bx = X - F[0] * NUDGE, by = gy + (o.alt || 0) + bob - foot - F[1] * NUDGE, bz = Z - F[2] * NUDGE;
    var p = K.pos, j = i * 12;
    // corners: bottom-left, bottom-right, top-right, top-left
    p[j] = bx - R[0] * hw; p[j + 1] = by - R[1] * hw; p[j + 2] = bz - R[2] * hw;
    p[j + 3] = bx + R[0] * hw; p[j + 4] = by + R[1] * hw; p[j + 5] = bz + R[2] * hw;
    p[j + 6] = p[j + 3] + Up[0] * hh; p[j + 7] = p[j + 4] + Up[1] * hh; p[j + 8] = p[j + 5] + Up[2] * hh;
    p[j + 9] = p[j] + Up[0] * hh; p[j + 10] = p[j + 1] + Up[1] * hh; p[j + 11] = p[j + 2] + Up[2] * hh;
    var u0 = col / sh.cols, u1 = (col + 1) / sh.cols, v0 = 1 - (row + 1) / 8, v1 = 1 - row / 8, uv = K.uv, q = i * 8;
    uv[q] = u0; uv[q + 1] = v0; uv[q + 2] = u1; uv[q + 3] = v0; uv[q + 4] = u1; uv[q + 5] = v1; uv[q + 6] = u0; uv[q + 7] = v1;
    var fx = K.fx, tn = K.tint, c = o.col, f = o.flash || 0, d = o.dissolve || 0, ol = o.outline || 0;
    for (var v = 0; v < 4; v++) {
      var a = i * 16 + v * 4;
      fx[a] = f; fx[a + 1] = d; fx[a + 2] = ol; fx[a + 3] = 0;
      tn[a] = c ? c[0] : 1; tn[a + 1] = c ? c[1] : 1; tn[a + 2] = c ? c[2] : 1; tn[a + 3] = 1;
    }
    return true;
  };
  SS.endFrame = function () {
    if (!this.on) return;
    var sc = this.scene, fs = sc.fogStart || 24, fe = sc.fogEnd || 56, fc = sc.fogColor, t = PC3.now || 0;
    for (var k in this.kinds) {
      var K = this.kinds[k], m = K.mesh, n = K.n;
      m.setEnabled(n > 0 && K.ready);
      if (!n || !K.ready) continue;
      m.updateVerticesData(BABYLON.VertexBuffer.PositionKind, K.pos);
      m.updateVerticesData(BABYLON.VertexBuffer.UVKind, K.uv);
      m.updateVerticesData('fx', K.fx);
      m.updateVerticesData('tint', K.tint);
      var sm = m.subMeshes && m.subMeshes[0];
      if (sm) { sm.indexStart = 0; sm.indexCount = n * 6; sm.verticesStart = 0; sm.verticesCount = n * 4; }
      K.mat.setVector2('fogSE', new BABYLON.Vector2(fs, fe));
      K.mat.setColor3('fogColor', fc);
      K.mat.setFloat('time', t);
    }
  };
})();
