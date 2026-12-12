// mech3d.js - PIXEL MECHS (v0.99.64). Mark sent a clip of chunky pixel-painted robots in a
// hangar: "get the dimension to it ... it plays a really good trick by simulating dimension
// with the painting ... layered paintings: base colour, then textures, then colours and shades
// and detailing ... added onto a box that has multi-boxes connected to it ... create a kind of
// system to recreate". THE SYSTEM, in two halves:
//  1. BOXES ON BOXES: a part is a core block with armour plates, trims and chamfer layers
//     stacked proud of it, so there is real depth (Part.box records them).
//  2. THE LAYERED PAINTER: every face of every box gets its own pixel texture at a fixed
//     density (TPU texels a unit), painted in LAYERS (Part.finish -> paintFace):
//       BASE     the flat colour
//       GRAIN    a quiet 2-tone texture
//       LIGHT    a baked key light: tops bright, undersides dark, a gradient down each side,
//                quantised + ordered-dithered (Bayer) so it reads as pixel art, not a blur
//       AO       real ambient occlusion: each texel looks for the part's OTHER boxes near it
//                (a crease where a plate meets the core darkens), dithered too
//       BEVEL    the chamfer trick: a 1-texel dark outline, a lit top edge, a shadowed bottom
//       DETAIL   recessed panels (shadow top-left, light bottom-right), raised plates, seams,
//                bolts, vents, hazard stripes, stencilled text, chipped-paint wear
//       GLOW     strips + rings (a dark lip, the colour, a hot core), also into the glow map
//     Each layer can be switched off (opts.layers) to see the robot build up.
// The robot here is OUR OWN design (the clip's robots are another artist's work).
// Usage: var m = PC3.Mech.build(scene, { body, trim, dark, glow, layers }); m.update(t);
window.PC3 = window.PC3 || {};
(function () {
  var L = PC3.MECH_LAYERS = { BASE: 1, GRAIN: 2, LIGHT: 4, AO: 8, BEVEL: 16, DETAIL: 32, GLOW: 64, ALL: 127 };
  var TPU = 16;
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(v, i, j, steps) { return Math.floor(v * steps + BAYER[(j & 3) * 4 + (i & 3)] / 16) / steps; }
  // a tiny 3 x 5 pixel font for stencils
  var FONT = { '0': '7557', '1': '2622', '2': '7172', '3': '7373', '4': '5571', '5': '7471', '6': '7477', '7': '7111', '8': '7777', '9': '7771',
    A: '2757', B: '6765', C: '7447', D: '6556', E: '7647', F: '7644', H: '5755', K: '5655', L: '4447', M: '5775', O: '7557', P: '7744', R: '7765', S: '7417', T: '7222', V: '5552', X: '5255', '-': '0700', ' ': '0000' };
  function glyphRows(ch) { var s = FONT[ch] || FONT[' ']; return [s[0], s[1], s[1], s[2], s[3]].map(function (c) { return parseInt(c, 10); }); }

  // ---- THE ATLAS ------------------------------------------------------------------------
  function Atlas(size) {
    this.N = size; this.x = 1; this.y = 1; this.rowH = 0;
    this.col = document.createElement('canvas'); this.col.width = this.col.height = size;
    this.glo = document.createElement('canvas'); this.glo.width = this.glo.height = size;
    this.g = this.col.getContext('2d'); this.e = this.glo.getContext('2d');
    this.g.fillStyle = '#000'; this.g.fillRect(0, 0, size, size); this.e.fillStyle = '#000'; this.e.fillRect(0, 0, size, size);
  }
  Atlas.prototype.alloc = function (w, h) {
    if (this.x + w + 1 > this.N) { this.x = 1; this.y += this.rowH + 1; this.rowH = 0; }
    if (this.y + h + 1 > this.N && !this.full) { this.full = true; if (window.console) console.warn('mech atlas full'); }
    var r = { x: this.x, y: this.y, w: w, h: h };
    this.x += w + 1; this.rowH = Math.max(this.rowH, h);
    return r;
  };

  // ---- THE LAYERED FACE PAINTER ------------------------------------------------------------
  // F: { w, h, n (normal, part space), pos(i, j) -> part-space point, st (style), seed }
  // st: { col, kind: 'armor'|'metal'|'joint'|'flat'|'light', insets, plates, vents, stripes,
  //       seams (n), bolts, decal: {text, u, v}, wear, glow: [[u0,v0,u1,v1]], ring: [cu,cv,r] }
  var KEY = (function () { var v = [-0.45, 0.85, -0.6], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
  function paintFace(A, r, F, boxes, self, M) {
    var w = r.w, h = r.h, st = F.st, lay = M.layers, R = rng(F.seed), i, j, k, n = F.n;
    var C = new Float32Array(w * h * 3), E = new Float32Array(w * h * 3), base = rgb(st.col), gcol = rgb(st.glowCol || M.glowCol);
    var S = new Float32Array(w * h);                     // a brightness factor per texel (layers multiply into it)
    var id = function (x, y) { return y * w + x; };
    for (k = 0; k < w * h; k++) { C[k * 3] = base[0]; C[k * 3 + 1] = base[1]; C[k * 3 + 2] = base[2]; S[k] = 1; }
    if (st.kind === 'light') { for (k = 0; k < w * h; k++) { E[k * 3] = E[k * 3 + 1] = E[k * 3 + 2] = 255; C[k * 3] = C[k * 3 + 1] = C[k * 3 + 2] = 255; } return out(); }
    function tint(x, y, f) { if (x < 0 || y < 0 || x >= w || y >= h) return; S[id(x, y)] *= f; }
    function setc(x, y, c, f) { if (x < 0 || y < 0 || x >= w || y >= h) return; var q = id(x, y) * 3; C[q] = c[0]; C[q + 1] = c[1]; C[q + 2] = c[2]; if (f !== undefined) S[id(x, y)] = f; }
    function glowp(x, y, c, e) { if (x < 0 || y < 0 || x >= w || y >= h) return; var q = id(x, y) * 3; C[q] = c[0]; C[q + 1] = c[1]; C[q + 2] = c[2]; S[id(x, y)] = 1; E[q] = c[0] * e; E[q + 1] = c[1] * e; E[q + 2] = c[2] * e; }
    var U = function (u) { return Math.round(u * w); }, V = function (v) { return Math.round(v * h); };
    // GRAIN: a quiet two-tone texture (single texels and 2 x 1 dabs)
    if (lay & L.GRAIN) for (k = 0; k < w * h * 0.025; k++) { var gx = Math.floor(R() * w), gy = Math.floor(R() * h), gf = R() < 0.5 ? 0.94 : 1.05; tint(gx, gy, gf); if (R() < 0.3) tint(gx + 1, gy, gf); }
    // LIGHT: the face's turn to the key light, a gradient down each side, quantised + dithered
    if (lay & L.LIGHT) {
      var dl = n[0] * KEY[0] + n[1] * KEY[1] + n[2] * KEY[2], f0 = 0.66 + 0.34 * Math.max(0, dl) + (n[1] < -0.5 ? -0.12 : 0);
      for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
        var gr = Math.abs(n[1]) > 0.5 ? 0 : (j / Math.max(1, h - 1) - 0.5) * 0.2;   // brighter toward the top of a side
        S[id(i, j)] *= Math.round(Math.min(1.25, f0 + gr) * 14) / 14;          // hard pixel bands, no noise
      }
    }
    // AO: every texel looks for the part's other boxes close in front of it
    if ((lay & L.AO) && !st.noAO) {
      var RAD = 0.6;
      for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
        var p = F.pos(i, j), occ = 0;
        for (var b = 0; b < boxes.length; b++) {
          var B = boxes[b]; if (B === self) continue;
          var q = BABYLON.Vector3.TransformCoordinates(p, B.inv), cx = Math.max(-B.hx, Math.min(B.hx, q.x)), cy = Math.max(-B.hy, Math.min(B.hy, q.y)), cz = Math.max(-B.hz, Math.min(B.hz, q.z));
          var dx = q.x - cx, dy = q.y - cy, dz = q.z - cz, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (d >= RAD || d < 1e-4) continue;
          var cw = BABYLON.Vector3.TransformCoordinates(new BABYLON.Vector3(cx, cy, cz), B.mat);   // the nearest point of that box
          var tx = cw.x - p.x, ty = cw.y - p.y, tz = cw.z - p.z;
          if ((tx * n[0] + ty * n[1] + tz * n[2]) / (d || 1) < -0.15) continue;   // behind this face: no shadow
          var o = 1 - d / RAD; occ += o * o;
        }
        if (occ > 0) S[id(i, j)] *= dither(1 - 0.5 * Math.min(1, occ), i, j, 7);
      }
    }
    // DETAIL (before the bevel so the face's own edge stays crisp)
    if ((lay & L.DETAIL) && st.kind !== 'flat') {
      var dk = 0.62, lt = 1.22;
      // seams: a dark engraved line with a light line under it
      var ns = st.seams !== undefined ? st.seams : (st.kind === 'armor' && w > 18 && h > 18 ? 1 + Math.floor(R() * 2) : 0);
      for (k = 0; k < ns; k++) {
        if (R() < 0.5 || st.seamDir === 'h') { var sy = 4 + Math.floor(R() * (h - 8)); for (i = 2; i < w - 2; i++) { tint(i, sy, dk); tint(i, sy - 1, lt); } }
        else { var sx = 4 + Math.floor(R() * (w - 8)); for (j = 2; j < h - 2; j++) { tint(sx, j, dk); tint(sx + 1, j, lt); } }
      }
      // recessed panels: shadow on the top + left inside edge, light on the bottom + right
      (st.insets || []).forEach(function (s) {
        var a = U(s[0]), b = V(s[1]), c = U(s[2]) - 1, d2 = V(s[3]) - 1;
        for (j = b; j <= d2; j++) for (i = a; i <= c; i++) tint(i, j, 0.86);
        for (i = a; i <= c; i++) { tint(i, d2, 0.62); tint(i, d2 - 1, 0.8); tint(i, b, 1.18); }
        for (j = b; j <= d2; j++) { tint(a, j, 0.7); tint(c, j, 1.12); }
        if (st.bolts !== false && c - a > 6 && d2 - b > 6) [[a + 2, b + 2], [c - 2, b + 2], [a + 2, d2 - 2], [c - 2, d2 - 2]].forEach(function (p2) { tint(p2[0], p2[1], 0.55); tint(p2[0] - 1, p2[1] + 1, 1.35); });
      });
      // raised plates: light on the top + left edge, a cast shadow under + right
      (st.plates || []).forEach(function (s) {
        var a = U(s[0]), b = V(s[1]), c = U(s[2]) - 1, d2 = V(s[3]) - 1;
        for (j = b; j <= d2; j++) for (i = a; i <= c; i++) tint(i, j, 1.06);
        for (i = a; i <= c; i++) { tint(i, d2, 1.3); tint(i, b, 0.7); tint(i + 1, b - 1, 0.75); }
        for (j = b; j <= d2; j++) { tint(a, j, 1.15); tint(c, j, 0.8); tint(c + 1, j - 1, 0.78); }
      });
      // vents: a recessed grille of dark slats
      if (st.vents) {
        var vr = st.vents === true ? [0.2, 0.25, 0.8, 0.75] : st.vents, va = U(vr[0]), vb = V(vr[1]), vc = U(vr[2]) - 1, vd = V(vr[3]) - 1;
        for (j = vb; j <= vd; j++) for (i = va; i <= vc; i++) tint(i, j, (vd - j) % 2 === 0 ? 0.42 : 0.78);
        for (i = va - 1; i <= vc + 1; i++) { tint(i, vd + 1, 0.55); tint(i, vb - 1, 1.2); }
        for (j = vb; j <= vd; j++) { tint(va - 1, j, 0.6); tint(vc + 1, j, 1.1); }
      }
      // hazard stripes
      (st.stripes || []).forEach(function (s) {
        var a = U(s[0]), b = V(s[1]), c = U(s[2]) - 1, d2 = V(s[3]) - 1, Y = [236, 178, 40], K = [40, 40, 46];
        for (j = b; j <= d2; j++) for (i = a; i <= c; i++) setc(i, j, ((i + j) >> 2) % 2 ? Y : K);
      });
      // bolts at the corners of big armour faces
      if (st.kind === 'armor' && st.bolts !== false && w > 22 && h > 22) [[3, 3], [w - 4, 3], [3, h - 4], [w - 4, h - 4]].forEach(function (p2) { tint(p2[0], p2[1], 0.5); tint(p2[0] + 1, p2[1], 0.75); tint(p2[0], p2[1] + 1, 1.4); });
      // stencilled text
      if (st.decal) {
        var tx2 = U(st.decal.u), ty2 = V(st.decal.v), dc = st.decal.col ? rgb(st.decal.col) : null;
        st.decal.text.split('').forEach(function (ch, ci) {
          glyphRows(ch).forEach(function (row, ry) { for (var cx2 = 0; cx2 < 3; cx2++) if (row & (4 >> cx2)) { if (dc) setc(tx2 + ci * 4 + cx2, ty2 - ry, dc); else tint(tx2 + ci * 4 + cx2, ty2 - ry, 0.45); } });
        });
      }
    }
    // BEVEL: outline, a lit top edge, a shadowed bottom edge, the sides a touch apart
    if (lay & L.BEVEL) {
      var bw = Math.min(w, h) >= 18 ? 2 : 1;
      for (i = 0; i < w; i++) { for (k = 1; k <= bw; k++) { tint(i, h - 1 - k, k === 1 ? 1.32 : 1.15); tint(i, k, k === 1 ? 0.7 : 0.84); } }
      for (j = 1; j < h - 1; j++) { tint(1, j, 1.1); tint(w - 2, j, 0.86); }
      // chipped paint along the edges (st.wear 0..1)
      if (st.wear) for (var wk = 0; wk < (w + h) * st.wear; wk++) { var ex = R() < 0.5 ? Math.floor(R() * w) : (R() < 0.5 ? 1 : w - 2), ey = ex === 1 || ex === w - 2 ? Math.floor(R() * h) : (R() < 0.5 ? 1 : h - 2); setc(ex, ey, [190, 192, 200], 1); }
      for (i = 0; i < w; i++) { setc(i, 0, darkOf(base), 1); setc(i, h - 1, darkOf(base), 1); }
      for (j = 0; j < h; j++) { setc(0, j, darkOf(base), 1); setc(w - 1, j, darkOf(base), 1); }
    }
    // GLOW: strips (a dark lip, the colour, a hot core) and rings
    if (lay & L.GLOW) {
      var hot = gcol.map(function (v) { return v + (255 - v) * 0.6; });
      (st.glow || []).forEach(function (s) {
        var a = U(s[0]), b = V(s[1]), c = Math.max(a, U(s[2]) - 1), d2 = Math.max(b, V(s[3]) - 1), horiz = (c - a) >= (d2 - b);
        for (i = a - 1; i <= c + 1; i++) { tint(i, b - 1, 0.45); tint(i, d2 + 1, 0.45); }
        for (j = b - 1; j <= d2 + 1; j++) { tint(a - 1, j, 0.45); tint(c + 1, j, 0.45); }
        for (j = b; j <= d2; j++) for (i = a; i <= c; i++) { var core = horiz ? (d2 - b >= 2 ? j === Math.round((b + d2) / 2) : j === d2) : (c - a >= 2 ? i === Math.round((a + c) / 2) : i === a); glowp(i, j, core ? hot : gcol, core ? 1 : 0.85); }
      });
      if (st.ring) {
        var rcx = st.ring[0] * w, rcy = st.ring[1] * h, rr = st.ring[2] * Math.min(w, h);
        for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
          var dd = Math.hypot(i + 0.5 - rcx, j + 0.5 - rcy);
          if (dd < rr + 2.2 && dd >= rr + 1) tint(i, j, 0.5);
          else if (dd < rr + 1 && dd >= rr - 0.6) glowp(i, j, hot, 1);
          else if (dd < rr - 0.6 && dd >= rr - 2) glowp(i, j, gcol, 0.85);
          else if (dd < rr - 2 && dd >= rr - 3.2) tint(i, j, 0.4);
          else if (dd < rr - 3.2) { tint(i, j, 0.55); if (dd < 2.2) glowp(i, j, hot, 1); }
        }
      }
      (st.lights || []).forEach(function (s) { var lx = U(s[0]), ly = V(s[1]); glowp(lx, ly, hot, 1); glowp(lx + 1, ly, gcol, 0.8); tint(lx - 1, ly, 0.5); tint(lx + 2, ly, 0.5); });
    }
    return out();
    function out() {
      var cd = A.g.createImageData(w, h), ed = A.e.createImageData(w, h), D = cd.data, ED = ed.data;
      for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
        var s = id(i, j), o2 = ((h - 1 - j) * w + i) * 4, f = S[s];
        D[o2] = Math.min(255, C[s * 3] * f); D[o2 + 1] = Math.min(255, C[s * 3 + 1] * f); D[o2 + 2] = Math.min(255, C[s * 3 + 2] * f); D[o2 + 3] = 255;
        ED[o2] = E[s * 3]; ED[o2 + 1] = E[s * 3 + 1]; ED[o2 + 2] = E[s * 3 + 2]; ED[o2 + 3] = 255;
      }
      A.g.putImageData(cd, r.x, r.y); A.e.putImageData(ed, r.x, r.y);
    }
  }
  function darkOf(c) { return [c[0] * 0.36 + 8, c[1] * 0.38 + 10, c[2] * 0.42 + 18]; }   // the outline: dark, a touch blue

  // ---- A PART: boxes on boxes, merged into one mesh, hung off a joint ------------------------
  function Part(name, M) { this.name = name; this.M = M; this.boxes = []; }
  // sz [sx,sy,sz], at [x,y,z] (centre, part space), rot [rx,ry,rz], st (style for every face),
  // faces { front, back, left, right, top, bottom } (style overrides per face; null skips it)
  Part.prototype.box = function (sz, at, rot, st, faces) {
    var mat = BABYLON.Matrix.RotationYawPitchRoll((rot && rot[1]) || 0, (rot && rot[0]) || 0, (rot && rot[2]) || 0).multiply(BABYLON.Matrix.Translation(at[0], at[1], at[2]));
    var inv = mat.clone(); inv.invert();
    this.boxes.push({ sz: sz, at: at, mat: mat, inv: inv, hx: sz[0] / 2, hy: sz[1] / 2, hz: sz[2] / 2, st: st, faces: faces || {} });
    return this;
  };
  var FACE_ORDER = ['front', 'back', 'right', 'left', 'top', 'bottom'];
  Part.prototype.finish = function (scene, mat, parent) {
    var M = this.M, P = [], N = [], UV = [], I = [], self = this;
    this.boxes.forEach(function (B, bi) {
      var a = B.hx, b = B.hy, c = B.hz, sz = B.sz;
      var FD = {
        front: [[-a, -b, -c], [a, -b, -c], [a, b, -c], [-a, b, -c], [0, 0, -1], sz[0], sz[1]],
        back: [[a, -b, c], [-a, -b, c], [-a, b, c], [a, b, c], [0, 0, 1], sz[0], sz[1]],
        right: [[a, -b, -c], [a, -b, c], [a, b, c], [a, b, -c], [1, 0, 0], sz[2], sz[1]],
        left: [[-a, -b, c], [-a, -b, -c], [-a, b, -c], [-a, b, c], [-1, 0, 0], sz[2], sz[1]],
        top: [[-a, b, -c], [a, b, -c], [a, b, c], [-a, b, c], [0, 1, 0], sz[0], sz[2]],
        bottom: [[-a, -b, c], [a, -b, c], [a, -b, -c], [-a, -b, -c], [0, -1, 0], sz[0], sz[2]],
      };
      FACE_ORDER.forEach(function (fk, fi) {
        if (B.faces[fk] === null || (B.st.skip && B.st.skip.indexOf(fk) >= 0)) return;
        var f = FD[fk], st = {}, o = B.faces[fk] || {}, q;
        for (q in B.st) if (['glow', 'ring', 'vents', 'insets', 'plates', 'decal', 'stripes', 'lights'].indexOf(q) < 0 || fk === 'front') st[q] = B.st[q];
        for (q in o) st[q] = o[q];
        var tpu = M.tpu || TPU, tw = Math.max(4, Math.round(f[5] * tpu)), th = Math.max(4, Math.round(f[6] * tpu)), r = M.atlas.alloc(tw, th);
        var V3 = BABYLON.Vector3, p0 = V3.TransformCoordinates(new V3(f[0][0], f[0][1], f[0][2]), B.mat), p1 = V3.TransformCoordinates(new V3(f[1][0], f[1][1], f[1][2]), B.mat), p3 = V3.TransformCoordinates(new V3(f[3][0], f[3][1], f[3][2]), B.mat);
        var nn = V3.TransformNormal(new V3(f[4][0], f[4][1], f[4][2]), B.mat).normalize();
        var eu = p1.subtract(p0), ev = p3.subtract(p0);
        paintFace(M.atlas, r, { w: tw, h: th, n: [nn.x, nn.y, nn.z], st: st, seed: bi * 17 + fi * 5 + 3,
          pos: function (i, j) { return p0.add(eu.scale((i + 0.5) / tw)).add(ev.scale((j + 0.5) / th)).add(nn.scale(0.02)); } }, self.boxes, B, M);
        var base = P.length / 3, NN = M.atlas.N, uv = [[r.x, r.y + th], [r.x + tw, r.y + th], [r.x + tw, r.y], [r.x, r.y]];
        for (var v = 0; v < 4; v++) {
          var pw = V3.TransformCoordinates(new V3(f[v][0], f[v][1], f[v][2]), B.mat);
          P.push(pw.x, pw.y, pw.z); N.push(nn.x, nn.y, nn.z); UV.push(uv[v][0] / NN, 1 - uv[v][1] / NN);
        }
        I.push(base, base + 2, base + 1, base, base + 3, base + 2);
      });
    });
    var m = new BABYLON.Mesh(this.name, scene), vd = new BABYLON.VertexData();
    vd.positions = P; vd.normals = N; vd.uvs = UV; vd.indices = I; vd.applyToMesh(m);
    m.material = mat; m.parent = parent; m.isPickable = false;
    return m;
  };
  function material(scene, A, name, lit) {
    var dt = new BABYLON.DynamicTexture(name + 'C', A.col, scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE);
    var et = new BABYLON.DynamicTexture(name + 'E', A.glo, scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE);
    dt.update(); et.update();
    var m = new BABYLON.StandardMaterial(name, scene);
    m.diffuseTexture = dt; m.emissiveTexture = et; m.emissiveColor = new BABYLON.Color3(1, 1, 1);
    m.specularColor = new BABYLON.Color3(0, 0, 0); m.backFaceCulling = false;
    if (!lit) { m.disableLighting = true; m.emissiveTexture = null; m.emissiveColor = new BABYLON.Color3(0, 0, 0); m.diffuseColor = new BABYLON.Color3(1, 1, 1); m.ambientColor = new BABYLON.Color3(1, 1, 1); }
    return m;
  }

  // ======================= THE ROBOT: "HOTPLATE" (an original design) ========================
  // A lab-built walker. Every part is a dark FRAME with ARMOUR stacked on it, trims and chamfer
  // layers on the armour, so it has real depth before a single texel is painted.
  PC3.Mech = { L: L };
  PC3.Mech.build = function (scene, o) {
    o = o || {};
    var BODY = o.body || '#e07a2e', TRIM = o.trim || '#ece6d8', DARK = o.dark || '#3c414e', GLOW = o.glow || '#52f2ff';
    var M = { atlas: new Atlas(2048), glowCol: GLOW, layers: o.layers === undefined ? L.ALL : o.layers };
    var A = function (x) { var s = { col: BODY, kind: 'armor', wear: 0.08 }; for (var k in x) s[k] = x[k]; return s; };
    var T = function (x) { var s = { col: TRIM, kind: 'armor', wear: 0.05 }; for (var k in x) s[k] = x[k]; return s; };
    var D = function (x) { var s = { col: DARK, kind: 'metal' }; for (var k in x) s[k] = x[k]; return s; };
    var root = new BABYLON.TransformNode('mech', scene), J = {}, parts = [];
    function node(n, parent, at) { var t = new BABYLON.TransformNode(n, scene); t.parent = parent; t.position.set(at[0], at[1], at[2]); J[n] = t; return t; }
    function part(n) { var p = new Part(n, M); parts.push([p, n]); return p; }
    node('hip', root, [0, 5.0, 0]); node('torso', J.hip, [0, 0.6, 0]); node('head', J.torso, [0, 3.0, -0.55]);
    [-1, 1].forEach(function (s) {
      var S = s < 0 ? 'L' : 'R';
      node('sho' + S, J.torso, [s * 2.3, 2.35, 0]); node('elb' + S, J['sho' + S], [s * 0.6, -1.8, 0]);
      node('thi' + S, J.hip, [s * 1.05, -0.25, 0]); node('kne' + S, J['thi' + S], [0, -2.2, -0.35]); node('ank' + S, J['kne' + S], [0, -2.2, 0.35]);
    });
    // ---- PELVIS: a frame, an armoured belt, a groin plate with a vent, hip pistons
    part('hip')
      .box([2.2, 1.0, 1.4], [0, 0, 0], null, D())
      .box([2.9, 0.75, 1.75], [0, -0.3, 0], null, A({ insets: [[0.08, 0.2, 0.3, 0.8], [0.7, 0.2, 0.92, 0.8]], glow: [[0.4, 0.45, 0.6, 0.6]] }))
      .box([3.0, 0.22, 1.85], [0, 0.1, 0], null, T())
      .box([1.0, 1.15, 0.45], [0, -0.6, -0.95], [0.14, 0, 0], T({ vents: [0.2, 0.25, 0.8, 0.7] }))
      .box([0.5, 0.5, 1.9], [-1.25, -0.15, 0], null, D()).box([0.5, 0.5, 1.9], [1.25, -0.15, 0], null, D());
    // ---- CHEST: a frame, a deep armoured block, angled upper plates (a V taper), a raised
    //      chest plate with the CORE ring, a collar, a back pack with twin stacks
    part('torso')
      .box([1.3, 1.5, 1.3], [0, -0.05, 0], null, D())
      .box([3.5, 2.5, 2.3], [0, 1.35, 0.05], null, A({ insets: [[0.06, 0.12, 0.28, 0.5], [0.72, 0.12, 0.94, 0.5]], decal: { text: 'HP-07', u: 0.08, v: 0.9 } }))
      .box([2.2, 1.6, 0.35], [0, 1.45, -1.25], null, T({ plates: [[0.1, 0.12, 0.9, 0.3]], ring: [0.5, 0.58, 0.34] }))
      .box([2.0, 0.6, 2.5], [-1.15, 2.6, 0.05], [0, 0, 0.32], A({ glow: [[0.12, 0.42, 0.88, 0.58]] }, null), { top: { glow: [[0.12, 0.45, 0.88, 0.55]] } })
      .box([2.0, 0.6, 2.5], [1.15, 2.6, 0.05], [0, 0, -0.32], A({ glow: [[0.12, 0.42, 0.88, 0.58]] }), { top: { glow: [[0.12, 0.45, 0.88, 0.55]] } })
      .box([1.6, 0.5, 1.6], [0, 2.85, -0.15], null, D())
      .box([3.0, 0.9, 0.45], [0, 0.45, -1.2], [0.1, 0, 0], T({ vents: [0.1, 0.25, 0.9, 0.75] }))
      .box([2.7, 1.9, 0.9], [0, 1.5, 1.55], null, D({ insets: [[0.1, 0.1, 0.9, 0.9]] }), { back: { vents: [0.15, 0.2, 0.85, 0.8] } })
      .box([2.9, 0.3, 1.0], [0, 2.5, 1.55], null, T())
      .box([0.6, 2.4, 0.6], [-0.85, 3.45, 1.45], [-0.2, 0, 0.07], A({ seams: 0 }), { front: { glow: [[0.32, 0.12, 0.68, 0.85]] }, back: { glow: [[0.32, 0.12, 0.68, 0.85]] } })
      .box([0.6, 2.4, 0.6], [0.85, 3.45, 1.45], [-0.2, 0, -0.07], A({ seams: 0 }), { front: { glow: [[0.32, 0.12, 0.68, 0.85]] }, back: { glow: [[0.32, 0.12, 0.68, 0.85]] } })
      .box([0.8, 0.32, 0.8], [-0.86, 4.7, 1.7], [-0.2, 0, 0.07], D({ kind: 'joint' })).box([0.8, 0.32, 0.8], [0.86, 4.7, 1.7], [-0.2, 0, -0.07], D({ kind: 'joint' }));
    // ---- HEAD: a neck frame, a helmet with a brow, a glowing V visor, cheek vents, a crest + antenna
    part('head')
      .box([0.9, 0.55, 0.9], [0, -0.25, 0.25], null, D())
      .box([1.7, 1.15, 1.5], [0, 0.4, 0], null, A({ seams: 0, insets: [[0.12, 0.08, 0.88, 0.62]] }))
      .box([0.75, 0.22, 0.12], [-0.38, 0.42, -0.8], [0, 0, 0.28], T({ kind: 'flat', glow: [[0, 0, 1, 1]] }))
      .box([0.75, 0.22, 0.12], [0.38, 0.42, -0.8], [0, 0, -0.28], T({ kind: 'flat', glow: [[0, 0, 1, 1]] }))
      .box([1.9, 0.3, 1.65], [0, 1.05, 0.05], [0.06, 0, 0], T())
      .box([0.32, 0.7, 1.3], [0, 1.4, 0.15], [0.25, 0, 0], A({ seams: 0 }), { left: { glow: [[0.2, 0.42, 0.85, 0.58]] }, right: { glow: [[0.2, 0.42, 0.85, 0.58]] } })
      .box([0.35, 0.65, 0.75], [-0.98, 0.35, 0.1], null, D({ vents: true }), { left: { vents: [0.2, 0.2, 0.8, 0.8] } })
      .box([0.35, 0.65, 0.75], [0.98, 0.35, 0.1], null, D({ vents: true }), { right: { vents: [0.2, 0.2, 0.8, 0.8] } })
      .box([0.08, 0.9, 0.08], [0.7, 1.4, 0.5], [0, 0, -0.15], D({ kind: 'flat' })).box([0.16, 0.16, 0.16], [0.77, 1.86, 0.5], null, D({ kind: 'flat', lights: [[0.3, 0.5]] }), { left: { lights: [[0.3, 0.5]] }, right: { lights: [[0.3, 0.5]] } });
    [-1, 1].forEach(function (s) {
      var S = s < 0 ? 'L' : 'R', out = s < 0 ? 'left' : 'right';
      function F(o2) { var f = {}; f[out] = o2; return f; }
      // ---- PAULDRON: a joint, a big tilted shell with the glowing core on its outer face, a top
      //      plate, a trim lip, vents under it, a side armour plate
      part('sho' + S)
        .box([1.1, 1.1, 1.1], [0, 0, 0], null, D({ kind: 'joint' }))
        .box([2.2, 2.0, 2.4], [s * 0.5, 0.4, 0], [0, 0, s * -0.16], A({ glow: [[0.15, 0.8, 0.85, 0.87]], insets: [[0.12, 0.12, 0.88, 0.62]] }), F({ ring: [0.5, 0.47, 0.32] }))
        .box([2.0, 0.35, 2.2], [s * 0.42, 1.48, 0], [0, 0, s * -0.16], T({ stripes: [[0.05, 0.25, 0.3, 0.75]] }), { top: { stripes: [[0.06, 0.2, 0.26, 0.8]] } })
        .box([2.45, 0.32, 2.65], [s * 0.6, -0.65, 0], [0, 0, s * -0.16], T())
        .box([1.7, 0.4, 1.9], [s * 0.6, -0.95, 0], [0, 0, s * -0.16], D({ vents: true }), { bottom: { vents: [0.15, 0.15, 0.85, 0.85] } })
        .box([0.75, 1.7, 0.85], [s * 0.3, -1.05, 0], null, D({ kind: 'joint' }));
      // ---- FOREARM: an elbow, a shell with a glow strip + a raised plate, a wrist guard, a fist
      part('elb' + S)
        .box([0.9, 0.9, 0.9], [0, 0, 0], null, D({ kind: 'joint' }))
        .box([1.3, 2.0, 1.4], [0, -1.15, -0.1], null, A({ glow: [[0.3, 0.18, 0.7, 0.26]], plates: [[0.15, 0.4, 0.85, 0.85]] }))
        .box([1.5, 0.42, 1.55], [0, -0.3, -0.1], null, T())
        .box([1.42, 0.5, 1.5], [0, -2.0, -0.1], null, T({ insets: [[0.1, 0.2, 0.9, 0.8]], bolts: false }))
        .box([1.05, 0.75, 1.05], [0, -2.55, -0.15], null, D({ kind: 'joint' }))
        .box([0.3, 0.8, 0.3], [-0.33, -3.15, -0.45], [0.28, 0, 0], D()).box([0.3, 0.8, 0.3], [0.33, -3.15, -0.45], [0.28, 0, 0], D()).box([0.3, 0.65, 0.3], [0, -3.1, 0.32], [-0.35, 0, 0], D());
      // ---- THIGH: a hip joint, an armoured block, a front plate, a piston behind
      part('thi' + S)
        .box([1.0, 1.0, 1.0], [0, 0, 0], null, D({ kind: 'joint' }))
        .box([1.3, 2.0, 1.5], [0, -1.15, 0], null, D())
        .box([1.45, 1.6, 0.5], [0, -1.0, -0.65], null, A({ glow: [[0.38, 0.6, 0.62, 0.86]], seams: 0 }))
        .box([1.55, 1.2, 1.2], [0, -1.3, 0.05], null, A({ seams: 1 }))
        .box([0.35, 1.9, 0.35], [0, -1.1, 0.9], [0.2, 0, 0], D({ kind: 'joint' }));
      // ---- SHIN: a knee joint, an angled knee cap, a shell with vents, a front plate, pistons
      part('kne' + S)
        .box([0.95, 0.95, 0.95], [0, 0, 0], null, D({ kind: 'joint' }))
        .box([1.3, 1.0, 0.65], [0, 0.15, -0.6], [-0.3, 0, 0], T({ glow: [[0.38, 0.4, 0.62, 0.62]] }))
        .box([1.4, 2.15, 1.55], [0, -1.25, 0.1], null, A({ vents: [0.2, 0.08, 0.8, 0.36] }), F({ glow: [[0.15, 0.25, 0.25, 0.85]], insets: [[0.35, 0.15, 0.85, 0.85]] }))
        .box([1.2, 1.2, 0.35], [0, -0.85, -0.75], [-0.05, 0, 0], A({ plates: [[0.12, 0.15, 0.88, 0.85]], seams: 0 }))
        .box([0.3, 1.9, 0.3], [s * 0.5, -1.2, 0.95], null, D({ kind: 'joint' })).box([0.3, 1.9, 0.3], [s * -0.5, -1.2, 0.95], null, D({ kind: 'joint' }));
      // ---- FOOT: an ankle, a wide sole, an armoured top, a toe cap with a light, a heel spur
      part('ank' + S)
        .box([0.85, 0.65, 0.85], [0, 0, 0], null, D({ kind: 'joint' }))
        .box([2.0, 0.32, 2.9], [0, -0.62, -0.35], null, D({ seams: 0 }))
        .box([1.7, 0.45, 2.1], [0, -0.3, -0.25], null, A({ insets: [[0.15, 0.2, 0.85, 0.8]] }), { top: { insets: [[0.15, 0.2, 0.85, 0.6]], seams: 0 } })
        .box([1.8, 0.45, 0.85], [0, -0.42, -1.6], [-0.18, 0, 0], T({ glow: [[0.25, 0.4, 0.75, 0.6]] }))
        .box([1.3, 0.5, 0.65], [0, -0.45, 1.25], null, D({ kind: 'joint' }));
    });
    var mat = material(scene, M.atlas, 'mechMat' + Math.floor(Math.random() * 1e6), o.lit !== false), meshes = [];
    parts.forEach(function (pp) { meshes.push(pp[0].finish(scene, mat, J[pp[1]])); });
    mat.diffuseTexture.update(); if (mat.emissiveTexture) mat.emissiveTexture.update();   // upload once everything is painted
    function pose(t) {
      var br = Math.sin(t * 1.5), sway = Math.sin(t * 0.75);
      J.hip.position.y = 4.88 - br * 0.07; J.hip.rotation.y = sway * 0.04;
      J.torso.rotation.x = 0.06 + br * 0.02; J.torso.rotation.y = sway * 0.06;
      J.head.rotation.y = Math.sin(t * 0.45) * 0.35; J.head.rotation.x = Math.sin(t * 0.9) * 0.05;
      [-1, 1].forEach(function (s) {
        var S = s < 0 ? 'L' : 'R';
        J['sho' + S].rotation.z = s * (0.1 + br * 0.025); J['sho' + S].rotation.x = -0.08 + Math.sin(t * 0.75 + s) * 0.05;
        J['elb' + S].rotation.x = -0.35 - br * 0.04;
        J['thi' + S].rotation.x = -0.32 - br * 0.03; J['thi' + S].rotation.z = s * 0.08;
        J['kne' + S].rotation.x = 0.62 + br * 0.06;
        J['ank' + S].rotation.x = -0.3 - br * 0.03; J['ank' + S].rotation.z = -s * 0.08;
      });
      if (mat.emissiveTexture) mat.emissiveTexture.level = 0.85 + Math.sin(t * 3.1) * 0.15;
    }
    pose(0);
    return { root: root, joints: J, meshes: meshes, material: mat, atlas: M.atlas, update: pose };
  };

  // ======================= A SIMPLE HANGAR (the backdrop; later) =============================
  PC3.Mech.hangar = function (scene) {
    var M = { atlas: new Atlas(2048), glowCol: '#ffffff', tpu: 8, layers: L.ALL };
    var SL = '#525a6c', SLD = '#5c6476', YEL = '#e8a62a';
    var floor = new Part('floor', M), gantry = new Part('gantry', M), lights = new Part('lights', M);
    for (var fx = -5; fx < 5; fx++) for (var fz = -5; fz < 5; fz++) floor.box([6, 0.2, 6], [fx * 6 + 3, -0.1, fz * 6 + 3], null, { col: (fx + fz) % 2 ? SL : '#4c5466', kind: 'armor', noAO: true, seams: 0, bolts: false, skip: ['bottom', 'left', 'right', 'front', 'back'] });
    [[0, -6.5, 14, 0.3], [0, 6.5, 14, 0.3], [-7, 0, 0.3, 13.3], [7, 0, 0.3, 13.3]].forEach(function (l) { floor.box([l[2], 0.06, l[3]], [l[0], 0.03, l[1]], null, { col: YEL, kind: 'flat', noAO: true }); });
    [-11, -5, 5, 11].forEach(function (gx, n) {
      var gz = 10 + (n % 2) * 2;
      gantry.box([1.2, 16, 1.2], [gx - 2, 8, gz], null, { col: SLD, kind: 'metal', noAO: true }).box([1.2, 16, 1.2], [gx + 2, 8, gz], null, { col: SLD, kind: 'metal', noAO: true });
      for (var lv = 3; lv < 16; lv += 4) gantry.box([5.4, 0.5, 2.4], [gx, lv, gz - 0.6], null, { col: '#666e80', kind: 'armor', noAO: true, seams: 0 }).box([5.4, 0.15, 0.15], [gx, lv + 1.0, gz - 1.75], null, { col: YEL, kind: 'flat', noAO: true });
      for (var q = 0; q < 3; q++) lights.box([1.1, 0.5, 0.25], [gx - 1.3 + q * 1.3, 16.6, gz - 0.7], null, { col: '#f4f6ff', kind: 'light' });
    });
    var mat = material(scene, M.atlas, 'hangarMat', true);
    var out = [floor.finish(scene, mat, null), gantry.finish(scene, mat, null), lights.finish(scene, mat, null)];
    mat.diffuseTexture.update(); mat.emissiveTexture.update();
    return out;
  };
})();
