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
    var drawFace = null;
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
          var q = BABYLON.Vector3.TransformCoordinates(p, B.inv), cx = Math.max(B.bmin[0], Math.min(B.bmax[0], q.x)), cy = Math.max(B.bmin[1], Math.min(B.bmax[1], q.y)), cz = Math.max(B.bmin[2], Math.min(B.bmax[2], q.z));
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
      // colour bands across the face (a label round a can)
      (st.bands || []).forEach(function (bd) { var c3 = rgb(bd[2]), b0 = V(bd[0]), b1 = V(bd[1]) - 1; for (j = b0; j <= b1; j++) for (i = 0; i < w; i++) setc(i, j, c3); for (i = 0; i < w; i++) { tint(i, b1, 1.18); tint(i, b0, 0.75); } });
      // specks (seeds, sprinkles): [[u, v]...] light pixels with a dark one under
      (st.specks || []).forEach(function (sp) { var sx2 = U(sp[0]), sy2 = V(sp[1]); setc(sx2, sy2, [250, 240, 210]); tint(sx2, sy2 - 1, 0.6); });
      // a PIXEL FACE: angry brows, eyes with pupils, a toothy grin (the snacks' cheek)
      drawFace = function () {
        var fc2 = st.face, ew = Math.max(2, Math.round(fc2.size * w)), eh = ew + 1, ecx = U(fc2.u), ecy = V(fc2.v), gap = Math.max(1, Math.round(fc2.gap * w));
        var INK = [25, 22, 39], WHT = [247, 244, 239];
        [-1, 1].forEach(function (sd) {
          var ex0 = sd < 0 ? ecx - gap - ew : ecx + gap, ey0 = ecy - eh + 1;
          for (j = -1; j <= eh; j++) for (i = -1; i <= ew; i++) setc(ex0 + i, ey0 + j, (i < 0 || j < 0 || i >= ew || j >= eh) ? INK : WHT, 1);
          var pxp = sd < 0 ? ex0 + ew - 1 - Math.floor(ew / 2) : ex0, pw2 = Math.max(1, Math.floor(ew / 2));
          for (j = 0; j < Math.max(1, eh - 1); j++) for (i = 0; i < pw2; i++) setc(pxp + i, ey0 + j, INK, 1);
          for (i = -1; i <= ew; i++) { var by2 = ey0 + eh + 1 + Math.round((sd < 0 ? (i + 1) : (ew - i)) * 0.5); setc(ex0 + i, by2, INK, 1); }   // the brow slopes down to the middle
        });
        if (fc2.grin) {
          var gcx = U(fc2.grin[0]), gcy = V(fc2.grin[1]), gw = Math.max(3, Math.round(fc2.grin[2] * w));
          for (i = -gw; i <= gw; i++) { var lift = Math.abs(i) >= gw - 1 ? 1 : 0; setc(gcx + i, gcy + lift, INK, 1); if (Math.abs(i) < gw - 1) { setc(gcx + i, gcy + 1, WHT, 1); setc(gcx + i, gcy + 2, INK, 1); } }
        }
      };
      // stencilled text
      if (st.decal) {
        var tx2 = U(st.decal.u), ty2 = V(st.decal.v), dc = st.decal.col ? rgb(st.decal.col) : null;
        st.decal.text.split('').forEach(function (ch, ci) {
          glyphRows(ch).forEach(function (row, ry) { for (var cx2 = 0; cx2 < 3; cx2++) if (row & (4 >> cx2)) { if (dc) setc(tx2 + ci * 4 + cx2, ty2 - ry, dc); else tint(tx2 + ci * 4 + cx2, ty2 - ry, 0.45); } });
        });
      }
    }
    // BEVEL (v0.99.64: along the face's REAL edges, any polygon): a 1-texel outline, then the
    // chamfer: an edge that faces the key light in the world is lit, one facing away is shadowed
    if (lay & L.BEVEL) {
      var bw = Math.min(w, h) >= 18 ? 2 : 1, PE = F.edges, oc = darkOf(base);
      for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
        var pxc = i + 0.5, pyc = j + 0.5, best = 1e9, bl = 0;
        for (var e = 0; e < PE.length; e++) {
          var E0 = PE[e], ex2 = E0[2] - E0[0], ey2 = E0[3] - E0[1], tt = Math.max(0, Math.min(1, ((pxc - E0[0]) * ex2 + (pyc - E0[1]) * ey2) / (ex2 * ex2 + ey2 * ey2 || 1)));
          var dd2 = Math.hypot(pxc - E0[0] - ex2 * tt, pyc - E0[1] - ey2 * tt);
          if (dd2 < best) { best = dd2; bl = E0[4]; }
        }
        if (!F.inside(pxc, pyc) || best < 1) { setc(i, j, oc, 1); continue; }
        if (best < 1 + bw) { var inner = best < 2; tint(i, j, bl > 0.2 ? (inner ? 1.3 : 1.14) : bl < -0.2 ? (inner ? 0.7 : 0.85) : bl > 0 ? 1.08 : 0.9); }
        if (st.wear && best < 2.2 && R() < st.wear * 0.35) setc(i, j, [190, 192, 200], 1);   // chipped paint along the edges
      }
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
    if ((lay & L.DETAIL) && st.face && drawFace) drawFace();                // the face goes on last (over a glowing window too)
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

  // ---- A PART: SHAPES ON SHAPES, merged into one mesh, hung off a joint ------------------------
  // v0.99.64 (Mark: "add the angularity and interesting shapings ... ours are just big boxes"):
  //   box(sz, at, rot, st, faces)                     a block
  //   taper(sz, at, rot, st, faces, ins)              a block whose top / bottom edges lean in:
  //       ins = { t: [left, right, front, back], b: [...] } insets in units (wedges, trapezoids)
  //   prism(profile, depth, at, rot, st, faces, axis)  a convex outline extruded along an axis
  //       ('z' default, 'x', 'y'): octagonal joints, chamfered slabs, faceted helmets
  // faces: { front, back, left, right, top, bottom, side } style overrides (null = no face)
  function Part(name, M) { this.name = name; this.M = M; this.boxes = []; }
  var V3 = BABYLON.Vector3;
  function v3(a) { return new V3(a[0], a[1], a[2]); }
  Part.prototype.shape = function (faces, at, rot, st, fo) {
    var mat = BABYLON.Matrix.RotationYawPitchRoll((rot && rot[1]) || 0, (rot && rot[0]) || 0, (rot && rot[2]) || 0).multiply(BABYLON.Matrix.Translation(at[0], at[1], at[2]));
    var inv = mat.clone(), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; inv.invert();
    faces.forEach(function (f) { f.pts.forEach(function (p) { for (var k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[k]); mx[k] = Math.max(mx[k], p[k]); } }); });
    this.boxes.push({ geom: faces, mat: mat, inv: inv, bmin: mn, bmax: mx, st: st, faces: fo || {} });
    return this;
  };
  // the 6 faces of 8 corners: b0..b3 the bottom ring (-x-z, +x-z, +x+z, -x+z), t0..t3 the top
  function hexFaces(b, t) {
    return [{ name: 'front', pts: [b[0], b[1], t[1], t[0]] }, { name: 'back', pts: [b[2], b[3], t[3], t[2]] },
      { name: 'right', pts: [b[1], b[2], t[2], t[1]] }, { name: 'left', pts: [b[3], b[0], t[0], t[3]] },
      { name: 'top', pts: [t[0], t[1], t[2], t[3]] }, { name: 'bottom', pts: [b[3], b[2], b[1], b[0]] }];
  }
  Part.prototype.taper = function (sz, at, rot, st, fo, ins) {
    var a = sz[0] / 2, b = sz[1] / 2, c = sz[2] / 2, T = (ins && ins.t) || [0, 0, 0, 0], B = (ins && ins.b) || [0, 0, 0, 0];
    var bot = [[-a + B[0], -b, -c + B[2]], [a - B[1], -b, -c + B[2]], [a - B[1], -b, c - B[3]], [-a + B[0], -b, c - B[3]]];
    var top = [[-a + T[0], b, -c + T[2]], [a - T[1], b, -c + T[2]], [a - T[1], b, c - T[3]], [-a + T[0], b, c - T[3]]];
    return this.shape(hexFaces(bot, top), at, rot, st, fo);
  };
  Part.prototype.box = function (sz, at, rot, st, fo) { return this.taper(sz, at, rot, st, fo, null); };
  Part.prototype.prism = function (prof, depth, at, rot, st, fo, axis) {
    var d = depth / 2, P = prof.slice(), area = 0, k;
    for (k = 0; k < P.length; k++) { var q = P[(k + 1) % P.length]; area += P[k][0] * q[1] - q[0] * P[k][1]; }
    if (area < 0) P.reverse();
    var map = axis === 'x' ? function (x, y, e) { return [e, y, -x]; } : axis === 'y' ? function (x, y, e) { return [x, e, -y]; } : function (x, y, e) { return [x, y, e]; };
    var caps = axis === 'x' ? ['left', 'right'] : axis === 'y' ? ['bottom', 'top'] : ['front', 'back'];
    var faces = [{ name: caps[0], pts: P.map(function (p) { return map(p[0], p[1], -d); }) }, { name: caps[1], pts: P.slice().reverse().map(function (p) { return map(p[0], p[1], d); }) }];
    for (k = 0; k < P.length; k++) { var p0 = P[k], p1 = P[(k + 1) % P.length]; faces.push({ name: 'side', idx: k, pts: [map(p0[0], p0[1], d), map(p1[0], p1[1], d), map(p1[0], p1[1], -d), map(p0[0], p0[1], -d)] }); }
    return this.shape(faces, at, rot, st, fo);
  };
  // outline helpers: a chamfered rectangle, a regular n-gon
  PC3.Mech = { L: L };
  var OCT = PC3.Mech.oct = function (w, h, c) { var a = w / 2, b = h / 2; return [[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]]; };
  var NGON = PC3.Mech.ngon = function (r, n, rot) { var o = []; for (var k = 0; k < n; k++) { var a = (rot || 0) + k / n * Math.PI * 2; o.push([Math.cos(a) * r, Math.sin(a) * r]); } return o; };
  var FRONT_ONLY = ['glow', 'ring', 'vents', 'insets', 'plates', 'decal', 'stripes', 'lights', 'face', 'specks'];
  Part.prototype.finish = function (scene, mat, parent, flip) {   // flip: turn it to face +z (the snacks' front)
    var M = this.M, P = [], N = [], UV = [], I = [], self = this, NN = M.atlas.N, tpu = M.tpu || TPU;
    this.boxes.forEach(function (B, bi) {
      var cen = V3.TransformCoordinates(new V3((B.bmin[0] + B.bmax[0]) / 2, (B.bmin[1] + B.bmax[1]) / 2, (B.bmin[2] + B.bmax[2]) / 2), B.mat);
      B.geom.forEach(function (f, fi) {
        var ov = f.name === 'side' ? (B.faces.side && B.faces.side[f.idx] !== undefined ? B.faces.side[f.idx] : B.faces.sides) : B.faces[f.name];
        if (ov === null || (B.st.skip && B.st.skip.indexOf(f.name) >= 0)) return;
        var st = {}, q;
        for (q in B.st) if (FRONT_ONLY.indexOf(q) < 0 || f.name === 'front') st[q] = B.st[q];
        for (q in (ov || {})) st[q] = ov[q];
        var W = f.pts.map(function (p) { return V3.TransformCoordinates(v3(p), B.mat); }), np = W.length;
        // the face's normal (pointing out of the shape) and a basis: V up the face, U to its right
        var n = V3.Cross(W[1].subtract(W[0]), W[2].subtract(W[0])); if (n.length() < 1e-6) n = V3.Cross(W[2].subtract(W[0]), W[np - 1].subtract(W[0]));
        n.normalize();
        var fc = W.reduce(function (s2, p) { return s2.add(p); }, V3.Zero()).scale(1 / np);
        if (V3.Dot(n, fc.subtract(cen)) < 0) n.scaleInPlace(-1);
        var up = new V3(0, 1, 0), Vb = up.subtract(n.scale(V3.Dot(up, n)));
        if (Vb.length() < 0.3) { var fz = new V3(0, 0, 1); Vb = fz.subtract(n.scale(V3.Dot(fz, n))); }
        Vb.normalize(); var Ub = V3.Cross(n, Vb).normalize();
        var uv = W.map(function (p) { var d0 = p.subtract(W[0]); return [V3.Dot(d0, Ub), V3.Dot(d0, Vb)]; });
        var u0 = Math.min.apply(null, uv.map(function (a) { return a[0]; })), u1 = Math.max.apply(null, uv.map(function (a) { return a[0]; }));
        var w0 = Math.min.apply(null, uv.map(function (a) { return a[1]; })), w1 = Math.max.apply(null, uv.map(function (a) { return a[1]; }));
        var tw = Math.max(4, Math.round((u1 - u0) * tpu)), th = Math.max(4, Math.round((w1 - w0) * tpu)), r = M.atlas.alloc(tw, th);
        var tp = uv.map(function (a) { return [(a[0] - u0) / Math.max(1e-6, u1 - u0) * tw, (a[1] - w0) / Math.max(1e-6, w1 - w0) * th]; });
        var ar2 = 0; for (q = 0; q < np; q++) { var t2 = tp[(q + 1) % np]; ar2 += tp[q][0] * t2[1] - t2[0] * tp[q][1]; }
        var poly = ar2 < 0 ? tp.slice().reverse() : tp, Wp = ar2 < 0 ? W.slice().reverse() : W;
        // each edge: its texel ends + how much its outward side faces the key light in the world
        var edges = poly.map(function (a, e) {
          var b2 = poly[(e + 1) % np], A3 = Wp[e], B3 = Wp[(e + 1) % np], mid = A3.add(B3).scale(0.5), od = mid.subtract(fc);
          od = od.subtract(n.scale(V3.Dot(od, n))).normalize();
          return [a[0], a[1], b2[0], b2[1], od.x * KEY[0] + od.y * KEY[1] + od.z * KEY[2]];
        });
        var inside = function (x, y) { for (var e = 0; e < np; e++) { var a = poly[e], b2 = poly[(e + 1) % np]; if ((b2[0] - a[0]) * (y - a[1]) - (b2[1] - a[1]) * (x - a[0]) < -0.01) return false; } return true; };
        paintFace(M.atlas, r, { w: tw, h: th, n: [n.x, n.y, n.z], st: st, seed: bi * 17 + fi * 5 + 3, edges: edges, inside: inside,
          pos: function (i, j) { return W[0].add(Ub.scale(u0 + (i + 0.5) / tw * (u1 - u0))).add(Vb.scale(w0 + (j + 0.5) / th * (w1 - w0))).add(n.scale(0.02)); } }, self.boxes, B, M);
        var base = P.length / 3;
        var fl = flip ? -1 : 1;
        for (q = 0; q < np; q++) { P.push(W[q].x * fl, W[q].y, W[q].z * fl); N.push(n.x * fl, n.y, n.z * fl); UV.push((r.x + tp[q][0]) / NN, 1 - (r.y + (th - tp[q][1])) / NN); }
        for (q = 1; q < np - 1; q++) I.push(base, base + q, base + q + 1);
      });
    });
    var m = new BABYLON.Mesh(this.name, scene), vd = new BABYLON.VertexData();
    vd.positions = P; vd.normals = N; vd.uvs = UV; vd.indices = I; vd.applyToMesh(m);
    m.material = mat; m.parent = parent; m.isPickable = false;
    return m;
  };
  // v1.0.4 once it is on the graphics card, a big atlas is kept as a small PNG instead of 16 MB of open canvas (it is only needed again
  // if the graphics card is taken away: PC3.Mech.wake)
  var SHELF = [];
  function shelve(tx, cv) {
    if (!cv.toBlob || cv.width < 512) return;
    try { cv.toBlob(function (b) { if (!b) return; SHELF.push({ tx: tx, cv: cv, b: b, n: cv.width }); cv.width = cv.height = 1; }); } catch (e) {}
  }
  PC3.Mech.wake = function () {
    SHELF.splice(0).forEach(function (S) {
      var im = new Image(), u = URL.createObjectURL(S.b);
      im.onload = function () { S.cv.width = S.cv.height = S.n; S.cv.getContext('2d').drawImage(im, 0, 0); try { S.tx.update(); } catch (e) {} URL.revokeObjectURL(u); shelve(S.tx, S.cv); };
      im.src = u;
    });
  };
  // v1.0.5 a phone keeps the painted robots at half size (he is 1/3 of a tall screen: 24 MB less)
  function half(cv) { if (!PC3.phone || !PC3.phone() || cv.width < 1024) return cv; var h = document.createElement('canvas'); h.width = h.height = cv.width / 2; h.getContext('2d').drawImage(cv, 0, 0, h.width, h.height); cv.width = cv.height = 1; return h; }
  // the painted picture goes to the graphics card once ALL its parts are painted (seal): only then is it halved and shelved
  function seal(m) {
    var K = m._seal, A = K.A; A.col = half(A.col); A.glo = half(A.glo);
    var dt = new BABYLON.DynamicTexture(K.name + 'C', A.col, K.scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE); dt.update(); shelve(dt, A.col); m.diffuseTexture = dt;
    if (K.lit) { var et = new BABYLON.DynamicTexture(K.name + 'E', A.glo, K.scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE); et.update(); shelve(et, A.glo); m.emissiveTexture = et; }
    else A.glo.width = A.glo.height = 1;
  }
  function material(scene, A, name, lit) {
    var m = new BABYLON.StandardMaterial(name, scene);
    m._seal = { A: A, name: name, lit: !!lit, scene: scene }; m.emissiveColor = new BABYLON.Color3(1, 1, 1);
    m.specularColor = new BABYLON.Color3(0, 0, 0); m.backFaceCulling = false;
    if (!lit) { m.disableLighting = true; m.emissiveColor = new BABYLON.Color3(0, 0, 0); m.diffuseColor = new BABYLON.Color3(1, 1, 1); m.ambientColor = new BABYLON.Color3(1, 1, 1); }
    return m;
  }

  // ======================= THE ROBOT: "HOTPLATE" v2 (an original design) =====================
  // v0.99.64 (Mark: "the heads are different shapes, the shoulders have large squares, the arms
  // take different shapes ... less clipping ... logical consistency and walking mechanisms"):
  //  - every pivot is a round (octagonal) BARREL on the axis it turns about, so turning a joint
  //    never pushes one part's armour into the next; armour stops short of its neighbours
  //  - shapes: a faceted wedge helmet, big chamfered square pauldrons, a V chest (wide at the
  //    top), tapered limbs, wedge feet; telescoping KNEE PISTONS (housing on the thigh, rod on
  //    the shin, each aimed at the other every frame) that slide as the knee bends
  //  - human knees (they bend forward), and a WALK cycle with the feet planted (the lower foot
  //    is pinned to the floor each frame)
  PC3.Mech.build = function (scene, o) {
    o = o || {};
    var BODY = o.body || '#e07a2e', TRIM = o.trim || '#ece6d8', DARK = o.dark || '#3c414e', GLOW = o.glow || '#52f2ff', CHROME = '#aeb4c2';
    var M = { atlas: new Atlas(2048), glowCol: GLOW, layers: o.layers === undefined ? L.ALL : o.layers };
    function mk(base) { return function (x) { var st = {}, k; for (k in base) st[k] = base[k]; for (k in x) st[k] = x[k]; return st; }; }
    var A = mk({ col: BODY, kind: 'armor', wear: 0.08 }), T = mk({ col: TRIM, kind: 'armor', wear: 0.05 }), D = mk({ col: DARK, kind: 'metal' }), Jn = mk({ col: DARK, kind: 'joint', seams: 0 });
    var root = new BABYLON.TransformNode('mech', scene), J = {}, parts = [];
    function node(n, parent, at) { var t = new BABYLON.TransformNode(n, scene); t.parent = parent; t.position.set(at[0], at[1], at[2]); J[n] = t; return t; }
    function part(n) { var p = new Part(n, M); parts.push([p, n]); return p; }
    var BAR = function (r) { return NGON(r, 8, Math.PI / 8); };          // a joint barrel's outline
    // ---- the skeleton
    node('hip', root, [0, 5.0, 0]); node('torso', J.hip, [0, 0.75, 0]); node('head', J.torso, [0, 3.7, -0.3]); J.head.scaling.setAll(1.18);
    [-1, 1].forEach(function (s) {
      var S = s < 0 ? 'L' : 'R';
      node('sho' + S, J.torso, [s * 1.95, 2.6, 0.05]); node('elb' + S, J['sho' + S], [s * 0.25, -2.0, 0]);
      node('thi' + S, J.hip, [s * 1.2, -0.2, 0]); node('kne' + S, J['thi' + S], [0, -2.4, 0]); node('ank' + S, J['kne' + S], [0, -2.45, 0]);
      node('toe' + S, J['ank' + S], [0, -0.85, -1.75]); node('heel' + S, J['ank' + S], [0, -0.85, 1.05]);
      node('ph' + S, J['thi' + S], [0, -0.85, 0.7]); node('pr' + S, J['kne' + S], [0, -1.15, 0.85]);
    });
    // ---- PELVIS: a horizontal barrel, a trapezoid belt, a pointed codpiece with a vent, a rear plate
    part('hip')
      .prism(OCT(1.5, 1.1, 0.3), 2.0, [0, 0, 0], null, D(), null, 'x')
      .taper([2.8, 0.65, 1.8], [0, 0.32, 0], null, A({ insets: [[0.08, 0.2, 0.3, 0.8], [0.7, 0.2, 0.92, 0.8]], glow: [[0.42, 0.42, 0.58, 0.6]] }), null, { b: [0.3, 0.3, 0.15, 0.15] })
      .taper([1.0, 1.0, 0.4], [0, -0.42, -0.86], [0.12, 0, 0], T({ vents: [0.22, 0.42, 0.78, 0.85] }), null, { b: [0.3, 0.3, 0, 0] })
      .taper([1.6, 0.8, 0.3], [0, -0.15, 0.95], [-0.15, 0, 0], A({ seams: 0 }), null, { b: [0.25, 0.25, 0, 0] });
    // ---- TORSO: an octagonal waist, an abdomen plate, the V CHEST (wide at the top), angled pec
    //      plates, a hex core, a collar, shoulder sockets, a back pack + twin octagonal stacks
    part('torso')
      .prism(OCT(1.3, 1.2, 0.3), 1.2, [0, 0.35, 0], null, Jn(), null, 'y')
      .taper([2.1, 0.55, 1.55], [0, 0.7, -0.08], null, A({ seams: 0 }), null, { t: [0.15, 0.15, 0.12, 0.1], b: [0.05, 0.05, 0.05, 0.05] })
      .taper([3.4, 2.3, 2.3], [0, 2.05, 0.02], null, A({ insets: [[0.05, 0.6, 0.2, 0.92], [0.8, 0.6, 0.95, 0.92]], decal: { text: 'HP-07', u: 0.36, v: 0.2 } }), null, { b: [0.6, 0.6, 0.35, 0.05] })
      .taper([1.4, 1.1, 0.45], [-0.8, 2.45, -1.22], [0.08, 0.06, 0], T({ glow: [[0.15, 0.62, 0.85, 0.74]], seams: 0 }), null, { t: [0.05, 0.1, 0.22, 0], b: [0.25, 0.05, 0, 0] })
      .taper([1.4, 1.1, 0.45], [0.8, 2.45, -1.22], [0.08, -0.06, 0], T({ glow: [[0.15, 0.62, 0.85, 0.74]], seams: 0 }), null, { t: [0.1, 0.05, 0.22, 0], b: [0.05, 0.25, 0, 0] })
      .prism(NGON(0.42, 6, Math.PI / 6), 0.3, [0, 1.6, -1.12], null, D({ ring: [0.5, 0.5, 0.38] }))
      .taper([2.0, 0.42, 1.7], [0, 3.38, 0.05], null, T({ seams: 0 }), null, { t: [0.25, 0.25, 0.25, 0.25] })
      .prism(BAR(0.5), 0.45, [-1.82, 2.55, 0.05], null, Jn(), null, 'x').prism(BAR(0.5), 0.45, [1.82, 2.55, 0.05], null, Jn(), null, 'x')
      .taper([2.5, 1.9, 0.9], [0, 2.1, 1.55], null, D({ insets: [[0.12, 0.12, 0.88, 0.88]] }), { back: { vents: [0.15, 0.2, 0.85, 0.75] } }, { t: [0.2, 0.2, 0, 0.3] })
      .prism(OCT(0.62, 0.62, 0.16), 2.2, [-0.8, 3.55, 1.5], [-0.14, 0, 0.05], A({ seams: 0, bolts: false }), { side: { 0: D({ glow: [[0.3, 0.15, 0.7, 0.85]] }), 4: D({ glow: [[0.3, 0.15, 0.7, 0.85]] }) } }, 'y')
      .prism(OCT(0.62, 0.62, 0.16), 2.2, [0.8, 3.55, 1.5], [-0.14, 0, -0.05], A({ seams: 0, bolts: false }), { side: { 0: D({ glow: [[0.3, 0.15, 0.7, 0.85]] }), 4: D({ glow: [[0.3, 0.15, 0.7, 0.85]] }) } }, 'y')
      .prism(OCT(0.8, 0.8, 0.2), 0.3, [-0.82, 4.75, 1.67], [-0.14, 0, 0.05], Jn(), null, 'y').prism(OCT(0.8, 0.8, 0.2), 0.3, [0.82, 4.75, 1.67], [-0.14, 0, -0.05], Jn(), null, 'y');
    // ---- HEAD: a FACETED WEDGE helmet (a side outline extruded across), a brow over a V visor, a
    //      vented jaw, a fin crest, angled ear fins, an antenna
    var HELM = [[-0.75, 0.25], [0.62, 0.25], [0.86, 0.72], [0.48, 1.32], [-0.5, 1.36], [-0.82, 0.86]];   // (forward, up)
    part('head')
      .prism(OCT(0.7, 0.7, 0.16), 0.5, [0, 0.05, 0.15], null, Jn(), null, 'y')
      .prism(HELM, 1.55, [0, 0, 0], null, A({ seams: 0 }), { left: { insets: [[0.2, 0.3, 0.7, 0.75]] }, right: { insets: [[0.3, 0.3, 0.8, 0.75]] } }, 'x')
      .box([0.7, 0.18, 0.1], [-0.36, 0.62, -0.9], [0, 0, 0.3], T({ kind: 'flat', glow: [[0, 0, 1, 1]] }))
      .box([0.7, 0.18, 0.1], [0.36, 0.62, -0.9], [0, 0, -0.3], T({ kind: 'flat', glow: [[0, 0, 1, 1]] }))
      .taper([1.7, 0.22, 0.55], [0, 0.95, -0.72], [-0.35, 0, 0], T({ seams: 0 }), null, { t: [0.1, 0.1, 0.15, 0] })
      .taper([1.1, 0.42, 0.45], [0, 0.32, -0.65], null, D({ vents: [0.15, 0.2, 0.85, 0.8] }), null, { b: [0.2, 0.2, 0.12, 0] })
      .taper([0.24, 0.62, 1.4], [0, 1.6, -0.05], null, A({ seams: 0 }), { left: { glow: [[0.15, 0.35, 0.75, 0.5]] }, right: { glow: [[0.25, 0.35, 0.85, 0.5]] } }, { t: [0.04, 0.04, 0.6, 0.15] })
      .taper([0.32, 0.75, 0.85], [-0.9, 0.8, 0.1], [0, 0, 0.18], D({ seams: 0 }), { left: { vents: [0.2, 0.2, 0.8, 0.8] } }, { t: [0, 0, 0.35, 0.05] })
      .taper([0.32, 0.75, 0.85], [0.9, 0.8, 0.1], [0, 0, -0.18], D({ seams: 0 }), { right: { vents: [0.2, 0.2, 0.8, 0.8] } }, { t: [0, 0, 0.35, 0.05] })
      .box([0.07, 0.95, 0.07], [0.62, 1.75, 0.45], [0, 0, -0.18], D({ kind: 'flat' })).box([0.16, 0.16, 0.16], [0.7, 2.22, 0.45], null, D({ kind: 'flat', lights: [[0.3, 0.5]] }), { left: { lights: [[0.3, 0.5]] }, right: { lights: [[0.3, 0.5]] } });
    [-1, 1].forEach(function (s) {
      var S = s < 0 ? 'L' : 'R', out = s < 0 ? 'left' : 'right';
      function F(o2) { var f = {}; f[out] = o2; return f; }
      // ---- SHOULDER: a barrel on the swing axis, a BIG CHAMFERED SQUARE pauldron (an octagon
      //      extruded upward) tilted out, a raised square plate with the core ring on its outer
      //      face, a top trim, a lower lip, vents underneath; the upper arm under it
      part('sho' + S)
        .prism(BAR(0.5), 0.55, [s * 0.15, 0, 0], null, Jn(), null, 'x')
        .prism(OCT(2.15, 2.4, 0.42), 1.95, [s * 0.88, 0.5, 0], [0, 0, s * -0.12], A({ seams: 0 }), { top: { stripes: [[0.08, 0.15, 0.25, 0.85]] } }, 'y')
        .box([0.22, 1.45, 1.55], [s * 1.98, 0.42, 0], [0, 0, s * -0.12], T({ seams: 0 }), F({ ring: [0.5, 0.5, 0.36] }))
        .taper([2.3, 0.28, 2.55], [s * 0.85, 1.6, 0], [0, 0, s * -0.12], T({ seams: 0 }), null, { t: [0.25, 0.25, 0.25, 0.25] })
        .prism(OCT(2.35, 2.6, 0.5), 0.3, [s * 0.9, -0.62, 0], [0, 0, s * -0.12], T({ seams: 0 }), null, 'y')
        .box([1.5, 0.22, 1.7], [s * 0.9, -0.84, 0], [0, 0, s * -0.12], D(), { bottom: { vents: [0.12, 0.15, 0.88, 0.85] } })
        .prism(OCT(0.85, 0.85, 0.2), 1.3, [s * 0.25, -1.2, 0], null, Jn(), null, 'y')
        .taper([1.05, 0.9, 1.1], [s * 0.25, -1.15, 0], null, A({ seams: 0, bolts: false }), null, { b: [0.1, 0.1, 0.1, 0.1], t: [0.06, 0.06, 0.06, 0.06] });
      // ---- FOREARM: an elbow barrel, a forearm that WIDENS to the wrist, a wedge guard fin on its
      //      outer side, an octagonal cuff, a blocky hand with three fingers + a thumb
      part('elb' + S)
        .prism(BAR(0.45), 0.92, [0, 0, 0], null, Jn(), null, 'x')
        .taper([1.2, 1.55, 1.3], [0, -1.0, -0.05], null, A({ insets: [[0.15, 0.25, 0.85, 0.7]] }), null, { t: [0.18, 0.18, 0.18, 0.18] })
        .taper([0.28, 1.35, 1.35], [s * 0.72, -1.05, -0.05], null, T({ seams: 0 }), F({ glow: [[0.25, 0.25, 0.4, 0.85]] }), { t: [0, 0, 0.45, 0.2], b: [0, 0, 0.1, 0.05] })
        .prism(OCT(1.45, 1.55, 0.3), 0.4, [0, -1.85, -0.05], null, T({ seams: 0 }), null, 'y')
        .box([0.9, 0.55, 0.8], [0, -2.3, -0.1], null, D({ seams: 0 }))
        .taper([0.26, 0.7, 0.3], [-0.3, -2.78, -0.33], [0.3, 0, 0], D({ seams: 0 }), null, { b: [0.04, 0.04, 0.06, 0.06] })
        .taper([0.26, 0.7, 0.3], [0, -2.8, -0.36], [0.3, 0, 0], D({ seams: 0 }), null, { b: [0.04, 0.04, 0.06, 0.06] })
        .taper([0.26, 0.7, 0.3], [0.3, -2.78, -0.33], [0.3, 0, 0], D({ seams: 0 }), null, { b: [0.04, 0.04, 0.06, 0.06] })
        .taper([0.28, 0.6, 0.3], [-s * 0.5, -2.55, -0.05], [0, 0, -s * 0.3], D({ seams: 0 }), null, { b: [0.04, 0.04, 0.06, 0.06] });
      // ---- THIGH: a hip barrel, armour that TAPERS to the knee, a front plate, (the piston housing)
      part('thi' + S)
        .prism(BAR(0.5), 0.7, [0, 0, 0], null, Jn(), null, 'x')
        .taper([1.55, 1.85, 1.6], [0, -1.15, 0], null, A({ seams: 1 }), null, { b: [0.18, 0.18, 0.22, 0.2] })
        .taper([1.2, 1.45, 0.32], [0, -1.05, -0.9], null, A({ glow: [[0.42, 0.55, 0.58, 0.85]], seams: 0 }), null, { t: [0.08, 0.08, 0, 0.08], b: [0.2, 0.2, 0, 0] });
      // ---- SHIN: a knee barrel, an angled knee cap, a shell sloped away at the back top (so the
      //      bent knee clears the thigh), a front plate, a wedge calf
      part('kne' + S)
        .prism(BAR(0.58), 1.15, [0, 0, 0], null, Jn(), null, 'x')
        .taper([1.3, 0.9, 0.5], [0, 0.08, -0.7], [-0.22, 0, 0], T({ glow: [[0.38, 0.42, 0.62, 0.62]], seams: 0 }), null, { t: [0.15, 0.15, 0.22, 0] })
        .taper([1.5, 2.05, 1.6], [0, -1.33, 0.05], null, A({ vents: [0.22, 0.1, 0.78, 0.34] }), F({ glow: [[0.15, 0.3, 0.25, 0.85]], insets: [[0.35, 0.15, 0.85, 0.85]] }), { t: [0.05, 0.05, 0, 0.4], b: [0.12, 0.12, 0.15, 0.1] })
        .taper([1.2, 1.5, 0.32], [0, -1.15, -0.86], [0.04, 0, 0], A({ plates: [[0.15, 0.2, 0.85, 0.8]], seams: 0 }), null, { b: [0.15, 0.15, 0, 0] })
        .taper([0.95, 1.2, 0.5], [0, -1.6, 0.9], null, D({ seams: 0 }), null, { t: [0.1, 0.1, 0, 0.3], b: [0.1, 0.1, 0, 0.1] });
      // ---- FOOT: an ankle barrel, a WEDGE top (sloping to the toe), a sole, a toe cap, a heel
      part('ank' + S)
        .prism(BAR(0.45), 0.9, [0, 0, 0], null, Jn(), null, 'x')
        .taper([1.6, 0.55, 2.2], [0, -0.38, -0.3], null, A({ insets: [[0.15, 0.2, 0.85, 0.8]] }), { top: { insets: [[0.2, 0.25, 0.8, 0.6]], seams: 0 } }, { t: [0.2, 0.2, 0.7, 0.3] })
        .box([1.9, 0.28, 2.85], [0, -0.71, -0.35], null, D({ seams: 0 }))
        .taper([1.75, 0.42, 0.8], [0, -0.48, -1.42], null, T({ glow: [[0.25, 0.4, 0.75, 0.6]], seams: 0 }), null, { t: [0.12, 0.12, 0.42, 0] })
        .taper([1.25, 0.48, 0.6], [0, -0.5, 1.0], null, D({ seams: 0 }), null, { t: [0.1, 0.1, 0, 0.3] });
      // ---- KNEE PISTONS: a housing on the thigh, a chrome rod on the shin (aimed every frame)
      part('ph' + S).prism(OCT(0.38, 0.38, 0.1), 1.25, [0, 0, 0.62], null, D({ seams: 0 }), null, 'z').prism(OCT(0.5, 0.5, 0.12), 0.18, [0, 0, 1.22], null, T({ seams: 0 }), null, 'z');
      part('pr' + S).prism(NGON(0.11, 6), 1.6, [0, 0, 0.8], null, { col: CHROME, kind: 'metal', seams: 0 }, null, 'z').prism(OCT(0.32, 0.32, 0.08), 0.22, [0, 0, 0.05], null, D({ seams: 0 }), null, 'z');
    });
    var mat = material(scene, M.atlas, 'mechMat' + Math.floor(Math.random() * 1e6), o.lit !== false), meshes = [];
    parts.forEach(function (pp) { meshes.push(pp[0].finish(scene, mat, J[pp[1]])); });
    seal(mat);                                             // upload once everything is painted
    var CHAIN = ['hip', 'torso', 'thiL', 'kneL', 'ankL', 'toeL', 'heelL', 'phL', 'prL', 'thiR', 'kneR', 'ankR', 'toeR', 'heelR', 'phR', 'prR'];
    function legs(sL, sR) {                                     // [thigh, knee, ankle] for each leg
      [[sL, 'L'], [sR, 'R']].forEach(function (a) { J['thi' + a[1]].rotation.x = a[0][0]; J['kne' + a[1]].rotation.x = a[0][1]; J['ank' + a[1]].rotation.x = a[0][2]; });
    }
    function pose(t, mode) {
      var walk = mode === 'walk', br = Math.sin(t * 1.5), p = t * 2.4;
      root.position.y = 0;
      if (walk) {
        var leg = function (ph) { var th = 0.18 + 0.42 * Math.sin(ph), kn = -(0.3 + 0.75 * Math.max(0, Math.sin(ph + 1.35))); return [th, kn, -(th + kn) * 0.92]; };
        legs(leg(p), leg(p + Math.PI));
        J.hip.rotation.set(0, -0.06 * Math.sin(p), 0.035 * Math.sin(p));
        J.torso.rotation.set(0.08, 0.11 * Math.sin(p), -0.03 * Math.sin(p));
        J.head.rotation.set(0.02 + 0.03 * Math.sin(p * 2), -0.08 * Math.sin(p), 0);
        [-1, 1].forEach(function (s) {
          var S = s < 0 ? 'L' : 'R', opp = s < 0 ? p + Math.PI : p;   // each arm swings with the OTHER leg
          J['sho' + S].rotation.set(0.32 * Math.sin(opp), 0, s * 0.06); J['elb' + S].rotation.set(0.45 + 0.2 * Math.max(0, Math.sin(opp)), 0, 0);
        });
      } else {
        legs([0.3 + br * 0.02, -0.6 - br * 0.04, 0.3 + br * 0.02], [0.3 + br * 0.02, -0.6 - br * 0.04, 0.3 + br * 0.02]);
        J.thiL.rotation.z = -0.06; J.thiR.rotation.z = 0.06; J.ankL.rotation.z = 0.06; J.ankR.rotation.z = -0.06;
        J.hip.rotation.set(0, Math.sin(t * 0.75) * 0.04, 0);
        J.torso.rotation.set(0.06 + br * 0.02, Math.sin(t * 0.75) * 0.06, 0);
        J.head.rotation.set(Math.sin(t * 0.9) * 0.05, Math.sin(t * 0.45) * 0.35, 0);
        [-1, 1].forEach(function (s) { var S = s < 0 ? 'L' : 'R'; J['sho' + S].rotation.set(0.04 + Math.sin(t * 0.75 + s) * 0.04, 0, s * (0.06 + br * 0.02)); J['elb' + S].rotation.set(0.38 + br * 0.04, 0, 0); });
      }
      if (walk) { J.thiL.rotation.z = J.thiR.rotation.z = J.ankL.rotation.z = J.ankR.rotation.z = 0; }
      // plant the lower foot on the floor (y = 0)
      root.computeWorldMatrix(true); CHAIN.forEach(function (k) { J[k].computeWorldMatrix(true); });
      var low = Math.min(J.toeL.getAbsolutePosition().y, J.heelL.getAbsolutePosition().y, J.toeR.getAbsolutePosition().y, J.heelR.getAbsolutePosition().y);
      root.position.y = -low;
      root.computeWorldMatrix(true); CHAIN.forEach(function (k) { J[k].computeWorldMatrix(true); });
      // aim each piston half at the other: the rod slides in and out of its housing
      ['L', 'R'].forEach(function (S) {
        var a = J['ph' + S].getAbsolutePosition().clone(), b = J['pr' + S].getAbsolutePosition().clone();
        J['ph' + S].lookAt(b, 0, 0, 0, BABYLON.Space.WORLD); J['pr' + S].lookAt(a, 0, 0, 0, BABYLON.Space.WORLD);
      });
      if (mat.emissiveTexture) mat.emissiveTexture.level = 0.85 + Math.sin(t * 3.1) * 0.15;
    }
    pose(0);
    return { root: root, joints: J, meshes: meshes, material: mat, atlas: M.atlas, update: pose };
  };

  // ======================= PAINTED SNACKS (v0.99.64) ========================================
  // Mark: "take what we learned from him ... apply that to a few different enemies". The SUPER
  // DUDE LABS crowd rebuilt the HOTPLATE way: shapes on shapes, the layered pixel painter, a
  // painted PIXEL FACE, barrel joints at the hips + knees and wedge feet. Each returns the same
  // rig the snack models use (body / thigh / shin meshes, hips, knee length, height), so the
  // game's walk, ranks, flashes and squash all work unchanged (models3d swaps them in).
  PC3.Mech.snacks = function (scene) {
    var M = { atlas: new Atlas(1024), glowCol: '#a8e04a', layers: L.ALL, tpu: 22 };
    var INK = '#2a2838', SILVER = '#cfd4e8', out = {}, all = [];
    function st(col, x) { var o = { col: col, kind: 'armor', seams: 0, bolts: false }; for (var k in x) o[k] = x[k]; return o; }
    function legs(col, foot, w, L1, L2) {                  // a thigh (hip barrel + tapered thigh) and a shin (knee barrel + shin + a wedge foot)
      var th = new Part('thigh', M), sh = new Part('shin', M), BR = function (r) { return NGON(r, 8, Math.PI / 8); };
      th.prism(BR(w * 0.55), w * 1.15, [0, 0, 0], null, st(INK, { kind: 'joint' }), null, 'x').taper([w, L1, w * 1.1], [0, -L1 / 2, 0], null, st(col), null, { b: [w * 0.12, w * 0.12, w * 0.1, w * 0.1] });
      sh.prism(BR(w * 0.5), w * 1.1, [0, 0, 0], null, st(INK, { kind: 'joint' }), null, 'x').taper([w * 0.9, L2, w], [0, -L2 / 2, 0], null, st(col), null, { b: [w * 0.08, w * 0.08, 0, 0] })
        .taper([w * 1.45, w * 0.5, w * 2.0], [0, -L2 - w * 0.12, -w * 0.35], null, st(foot), null, { t: [w * 0.15, w * 0.15, w * 0.7, w * 0.2] });
      return [th, sh];
    }
    // ---- THE SODA CAN: an octagonal can, a white label band, silver rims, a pull tab, a face on its front facet
    var can = new Part('sodacan', M), canCol = '#3fa858';
    can.prism(OCT(0.74, 0.74, 0.18), 0.9, [0, 0.78, 0], null, st(canCol, { bands: [[0.4, 0.62, '#f4f2ea'], [0.46, 0.56, '#d8343c']] }),
      { top: { bands: null, col: SILVER }, bottom: { bands: null }, side: { 4: st(canCol, { bands: [[0.4, 0.62, '#f4f2ea'], [0.46, 0.56, '#d8343c']], face: { u: 0.5, v: 0.84, size: 0.16, gap: 0.05, grin: [0.5, 0.18, 0.26] } }) } }, 'y')
      .prism(OCT(0.68, 0.68, 0.17), 0.08, [0, 1.27, 0], null, st(SILVER, { kind: 'metal' }), null, 'y')
      .prism(OCT(0.68, 0.68, 0.17), 0.07, [0, 0.3, 0], null, st(SILVER, { kind: 'metal' }), null, 'y')
      .taper([0.14, 0.03, 0.22], [0.06, 1.32, 0.04], [0, 0.4, 0], st(SILVER, { kind: 'flat' }));
    out.sodacan = { body: can, legs: legs('#2f7a40', INK, 0.12, 0.15, 0.13), hips: [[-0.15, 0.31, 0], [0.15, 0.31, 0]], h: 1.35, kneeL: 0.15 };
    // ---- THE CHIP BAG: a bag that pinches toward its crimped seals, a stencilled logo, chips poking out, a face
    var bag = new Part('chipbag', M), bagCol = '#e0452f';
    bag.taper([0.84, 0.86, 0.42], [0, 0.79, 0], null, st(bagCol, { face: { u: 0.5, v: 0.86, size: 0.12, gap: 0.05, grin: [0.5, 0.2, 0.18] }, decal: { text: 'CHIP', u: 0.14, v: 0.6, col: '#f2d24a' }, plates: [[0.1, 0.36, 0.9, 0.64]] }), null, { t: [0.04, 0.04, 0.12, 0.12], b: [0.02, 0.02, 0.06, 0.06] })
      .box([0.88, 0.1, 0.16], [0, 1.27, 0], null, st('#c0352a', { vents: [0.05, 0.2, 0.95, 0.8] }), { back: { vents: [0.05, 0.2, 0.95, 0.8] } })
      .box([0.86, 0.07, 0.18], [0, 0.33, 0], null, st('#c0352a'))
      .taper([0.16, 0.18, 0.05], [-0.18, 1.38, 0], [0, 0, 0.4], st('#f2d24a', { kind: 'flat' }), null, { t: [0.04, 0.04, 0, 0] })
      .taper([0.16, 0.2, 0.05], [0.02, 1.4, 0.02], [0, 0, -0.1], st('#f2d24a', { kind: 'flat' }), null, { t: [0.04, 0.04, 0, 0] })
      .taper([0.16, 0.17, 0.05], [0.2, 1.37, -0.02], [0, 0, -0.45], st('#f2d24a', { kind: 'flat' }), null, { t: [0.04, 0.04, 0, 0] });
    out.chipbag = { body: bag, legs: legs('#8f2626', INK, 0.13, 0.15, 0.13), hips: [[-0.17, 0.31, 0], [0.17, 0.31, 0]], h: 1.4, kneeL: 0.15 };
    // ---- THE MICROWAVE MENACE: a chamfered box, a glowing green door window (its face is in the window), a control strip with a dial + lights, vents, stubby legs
    var mw = new Part('menace', M);
    mw.taper([1.02, 0.72, 0.74], [0, 0.8, 0], null, st(SILVER, { glow: [[0.08, 0.14, 0.64, 0.86]], face: { u: 0.36, v: 0.7, size: 0.065, gap: 0.03, grin: [0.36, 0.3, 0.1] } }), { right: { vents: [0.2, 0.25, 0.8, 0.75] }, left: { vents: [0.2, 0.25, 0.8, 0.75] } }, { t: [0.05, 0.05, 0.05, 0.05], b: [0.03, 0.03, 0.03, 0.03] })
      .box([0.22, 0.6, 0.05], [0.36, 0.8, -0.38], null, st('#5a5678', { kind: 'metal', ring: [0.5, 0.72, 0.28], lights: [[0.3, 0.35], [0.3, 0.22]] }))
      .box([0.08, 0.5, 0.06], [-0.43, 0.8, -0.39], null, st('#eef0f6', { kind: 'flat' }))
      .taper([0.9, 0.08, 0.6], [0, 1.2, 0], null, st('#dfe3ee', { kind: 'metal' }), null, { t: [0.05, 0.05, 0.05, 0.05] });
    out.menace = { body: mw, legs: legs('#6d6a8e', INK, 0.15, 0.2, 0.17), hips: [[-0.3, 0.43, 0], [0.3, 0.43, 0]], h: 1.4, kneeL: 0.2 };
    // paint + build (one shared atlas, one material); faces turned to the snacks' +z front
    var mat = material(scene, M.atlas, 'snackPaint', true);
    mat.emissiveColor = new BABYLON.Color3(1, 1, 1);
    Object.keys(out).forEach(function (k) {
      var o2 = out[k];
      o2.bodyMesh = o2.body.finish(scene, mat, null, true); o2.legMesh = o2.legs[0].finish(scene, mat, null, true); o2.shinMesh = o2.legs[1].finish(scene, mat, null, true);
    });
    seal(mat);
    out._mat = mat;
    return out;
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
    seal(mat);
    return out;
  };
})();
