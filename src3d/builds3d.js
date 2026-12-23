// builds3d.js - THE BUILT LANDMARKS (v0.99.85, phase 6): real meshes a stage puts up on its map (PC3.District
// asks the map for them: M.extras), with moving parts. Main Street's terrace walls, ADVENTURE PARK's coaster,
// big wheel, windmill and balloon. One file for every stage (the claude.ai page holds 512 files).
// A mesh with .pcTick(t, dt) is moved every frame (PC3.Builds.tick, called from the run's draw).
window.PC3 = window.PC3 || {};
(function () {
  var U = 32, TAU = Math.PI * 2, B = PC3.Builds = {};
  function H(a, b, c) { return PC.hash01(a, b, c); }
  function lit() { var M = PC3.gfx && PC3.gfx.models && PC3.gfx.models.mats; return M ? M.lit : null; }
  B.tick = function (t, dt) { var L = PC3.District && PC3.District._extra; if (L) for (var i = 0; i < L.length; i++) if (L[i].pcTick) L[i].pcTick(t, dt); };
  // a box in game px (x, y, width, depth), height y0..y0+h in units
  function box(S, x, y, w, d, y0, h, col, yaw) { S.box(w / U, h, d / U, col, [x / U, y0 + h / 2, -y / U], yaw === undefined ? undefined : [0, yaw, 0]); }
  B.box = box;

  // ---- a TERRACED HILL: Q = { x, y, steps: [r outer .. inner], d (rise each), e, st: { hw, r0, r1 } } ----------------
  // the height rule (the map's h) and the walls that go with it. look: 'stone' (cut blocks) or 'rock' (boulders)
  B.terraceH = function (Q, x, y) {
    var dx = x - Q.x, dy = y - Q.y, d = Math.sqrt(dx * dx + dy * dy), T = Q.st, h = 0; if (d > T.r1) return 0;
    for (var i = 0; i < Q.steps.length; i++) h += Q.d * Math.max(0, Math.min(1, (Q.steps[i] - d) / Q.e));
    if (Math.abs(dy) < T.hw && Math.abs(dx) > T.r0 && (!T.side || dx * T.side > 0)) h = Q.d * Q.steps.length * (T.r1 - Math.abs(dx)) / (T.r1 - T.r0);
    return h;
  };
  var LOOKS = {
    stone: { b: ['#bdb6a6', '#afa797', '#c9c2b3', '#b6ad9b'], cap: ['#e4ddcd', '#d6cebc'], step: ['#d8d1c1', '#cbc3b1'], nose: '#f0eadc' },
    rock:  { b: ['#8f8778', '#7f7768', '#9c9484', '#877e6c'], cap: ['#7fae52', '#74a24a'], step: ['#a9784a', '#9b6b3f'], nose: '#c99a64' },
  };
  // a chunky 20-sided boulder (a ball is 80: a whole ledge of them cost more than the rest of the park)
  function boulder(S, r, col, p, s) { S.add(BABYLON.MeshBuilder.CreateIcoSphere('b', { radius: r, subdivisions: 1, flat: true }, PC3.scene), col, { p: p, s: s, r: [p[0] * 3.1, p[2] * 2.3, 0] }); }
  B.terrace = function (S, Q, look) {
    var L = LOOKS[look || 'stone'], T = Q.st, rock = look === 'rock', i, r;
    function gap(a, R, pad) { return Math.abs(Math.sin(a)) * R < T.hw + pad && (!T.side || Math.cos(a) * T.side > 0); }
    Q.steps.forEach(function (sr, si) {
      var lo = Q.d * si, n = Math.round(TAU * sr / (rock ? 40 : 46)), da = TAU / n, cw = 2 * (sr + 18) * Math.tan(da / 2), a;
      for (i = 0; i < n; i++) for (r = 0; r < 2; r++) {
        a = (i + (r ? 0.5 : 0)) * da; if (gap(a, sr, 24)) continue; var q = H(i, r, 101 + si), x = Q.x + Math.cos(a) * (sr + 8), y = Q.y + Math.sin(a) * (sr + 8);
        if (rock) { var o = 6 + H(i, r, 107 + si) * 12 - r * 5; boulder(S, 0.92 + q * 0.2, L.b[(q * 4) | 0], [(Q.x + Math.cos(a) * (sr + o)) / U, lo + 0.2 + r * 0.78, -(Q.y + Math.sin(a) * (sr + o)) / U], [1, 0.72 + q * 0.2, 0.9]); }
        else box(S, x, y, cw - 2.5, 20, lo - 0.25 + r * 0.86, r ? 0.86 : 0.84, L.b[(q * 4) | 0], a + Math.PI / 2);
      }
      for (i = 0; i < n; i++) { a = (i + 0.25) * da; if (gap(a, sr, 26)) continue; box(S, Q.x + Math.cos(a) * (sr - 1), Q.y + Math.sin(a) * (sr - 1), cw - 1 + (rock ? 6 : 0), rock ? 40 : 44, lo + Q.d - 0.05, rock ? 0.14 + H(i, si, 109) * 0.08 : 0.17, L.cap[i % 2], a + Math.PI / 2); }
    });
    var nS = 14, run = T.r1 - T.r0, top = Q.d * Q.steps.length;
    for (var sd = -1; sd <= 1; sd += 2) { if (T.side && T.side !== sd) continue; for (i = 0; i < nS; i++) {
      var xa = T.r1 - run * i / nS, xb = T.r1 - run * (i + 1) / nS, hT = top * (i + 0.6) / nS, cx = Q.x + sd * (xa + xb) / 2;
      box(S, cx, Q.y, xa - xb, T.hw * 2 - 4, rock ? hT - 0.16 : -0.2, rock ? 0.16 : hT + 0.2, L.step[i % 2]); box(S, Q.x + sd * (xa - 1.5), Q.y, 3, T.hw * 2 - 4, hT - 0.02, 0.05, L.nose);
      for (var sy = -1; sy <= 1; sy += 2) {
        if (rock) { if (i % 3 === 1) { S.cyl(0.14, 0.16, hT + 1.0, 6, '#6e4a2e', [cx / U, (hT + 1.0) / 2 - 0.1, -(Q.y + sy * (T.hw + 3)) / U]); } }
        else { box(S, cx, Q.y + sy * (T.hw + 7), xa - xb - 1, 16, -0.2, top * (i + 1) / nS + 0.5, L.b[(i + (sy > 0 ? 1 : 3)) % 4]); box(S, cx, Q.y + sy * (T.hw + 7), xa - xb, 20, top * (i + 1) / nS + 0.3, 0.1, L.cap[0]); }
      }
    }
      if (rock) for (sy = -1; sy <= 1; sy += 2) { var len = Math.sqrt(run * run + (top * U) * (top * U)) / U; S.box(len, 0.1, 0.1, '#8a5f3a', [(Q.x + sd * (T.r1 + T.r0) / 2) / U, top / 2 + 0.85, -(Q.y + sy * (T.hw + 3)) / U], [0, 0, -sd * Math.atan2(top, run / U)]); }   // the hand rails
    }
  };

  // ======================= ADVENTURE PARK ================================================================
  var PK = B.PARK = {
    // THE BIG DIPPER: a closed loop round ROLLING HILLS (game px, height in units), always over head height
    TRACK: [[620, -640, 2.2], [250, -610, 3.8], [-140, -640, 6.2], [-430, -830, 7.8], [-540, -1230, 2.7], [-535, -1660, 5.4], [-160, -1870, 6.6], [256, -1720, 4.6], [600, -1960, 7.0], [900, -1820, 2.9], [880, -1450, 5.8], [945, -1060, 2.5], [900, -760, 2.2]],
    WHEEL: { x: 1400, y: 650, r: 5.4, hub: 6.5 }, MILL: { x: 2330, y: -1700 }, BALLOON: { x: -1720, y: 2130 },
    HILL: { x: -220, y: -1450, steps: [300, 196], d: 1.5, e: 12, st: { hw: 36, r0: 112, r1: 352, side: 1 } },
    ROCKS: { x: 1800, y: 1750, steps: [340, 212], d: 1.5, e: 12, st: { hw: 38, r0: 150, r1: 384 } },
  };
  var path = null;
  // the coaster's line: 520 even samples { x, y, h, s, dx, dy } on a closed Catmull-Rom
  PK.path = function () {
    if (path) return path;
    var P = PK.TRACK, n = P.length, raw = [], L = 0, i, k;
    function cr(a, b, c, d, t) { return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }
    for (i = 0; i < n; i++) for (k = 0; k < 60; k++) { var A = P[(i + n - 1) % n], E = P[i], F = P[(i + 1) % n], G = P[(i + 2) % n], t = k / 60; raw.push([cr(A[0], E[0], F[0], G[0], t), cr(A[1], E[1], F[1], G[1], t), Math.max(2.0, cr(A[2], E[2], F[2], G[2], t))]); }
    var cum = [0]; for (i = 1; i <= raw.length; i++) { var p = raw[i - 1], q = raw[i % raw.length]; L += Math.sqrt((q[0] - p[0]) * (q[0] - p[0]) + (q[1] - p[1]) * (q[1] - p[1]) + (q[2] - p[2]) * (q[2] - p[2]) * U * U); cum.push(L); }
    path = []; path.len = L; var N = 520, j = 0;
    for (i = 0; i < N; i++) { var s = i / N * L; while (cum[j + 1] < s) j++; var f = (s - cum[j]) / (cum[j + 1] - cum[j] || 1), a = raw[j], b = raw[(j + 1) % raw.length]; path.push({ x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, h: a[2] + (b[2] - a[2]) * f }); }
    for (i = 0; i < N; i++) { var u = path[(i + N - 1) % N], v = path[(i + 1) % N], dl = Math.sqrt((v.x - u.x) * (v.x - u.x) + (v.y - u.y) * (v.y - u.y)) || 1; path[i].dx = (v.x - u.x) / dl; path[i].dy = (v.y - u.y) / dl; path[i].p = Math.atan2((v.h - u.h) * U, dl); }
    return path;
  };
  PK.at = function (s) { var P = PK.path(), N = P.length, f = ((s / P.len) % 1 + 1) % 1 * N, i = Math.floor(f), k = f - i, a = P[i], b = P[(i + 1) % N]; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, h: a.h + (b.h - a.h) * k, yaw: Math.atan2(a.dx, -a.dy), p: a.p }; };
  // where its legs stand (the map makes each a solid, the mesh draws it): never on a path
  PK.legs = function (K) {
    var P = PK.path(), out = [], step = 10;
    for (var i = 0; i < P.length; i += step) { var p = P[i], ok = true, L = []; for (var sd = -1; sd <= 1; sd += 2) { var x = p.x - p.dy * sd * 26, y = p.y + p.dx * sd * 26; if (K.distToWays(x, y) < 16 || K.nearSpecial(x, y, 10)) ok = false; L.push([x, y]); } if (ok) out.push({ i: i, h: p.h, L: L }); }
    return out;
  };
  // every built thing of the park, one still mesh + the moving ones
  B.park = function (sc, K) {
    var S = new PC3.Soup(), M = lit(), out = [], G = function (x, y) { return PC3.District.groundAt ? K.M.h(x, y) : 0; }, i, k, sd;
    // every landmark is its own mesh (the coaster in 8 stretches), so what the camera does not see is not drawn
    function flush(name) { out.push(S.mesh('park_' + name, M)); S = new PC3.Soup(); }
    B.terrace(S, PK.HILL, 'rock'); flush('hill'); B.terrace(S, PK.ROCKS, 'stone'); flush('rocks');
    // ---- THE BIG DIPPER ----
    var P = PK.path(), N = P.length, W2 = '#d9d2c2', RAIL = '#e2452e', PART = N / 8, part = 0;
    function legsOf(n) { (PK._legs || []).forEach(function (q) { if (Math.floor(q.i / PART) === n) legSet(q); }); }
    for (i = 0; i < N; i += 2) {
      if (Math.floor(i / PART) !== part) { legsOf(part); flush('coaster' + part); part++; }
      var a = P[i], b = P[(i + 2) % N], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, mh = (a.h + b.h) / 2, gl = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y)) / U, yaw = Math.atan2(b.x - a.x, -(b.y - a.y)), pit = -Math.atan2(b.h - a.h, gl), len = Math.sqrt(gl * gl + (b.h - a.h) * (b.h - a.h)) + 0.06;
      for (sd = -1; sd <= 1; sd += 2) S.box(0.12, 0.12, len, RAIL, [(mx - a.dy * sd * 15) / U, mh, -(my + a.dx * sd * 15) / U], [pit, yaw, 0]);
      S.box(1.34, 0.09, 0.2, i % 4 ? '#8a5f3a' : '#9a6c44', [a.x / U, a.h - 0.1, -a.y / U], [pit, yaw, 0]);
    }
    legsOf(part); flush('coaster' + part);
    function legSet(q) {
      var p = P[q.i], top = q.h - 0.12, yaw = Math.atan2(p.dx, -p.dy), g0 = [G(q.L[0][0], q.L[0][1]), G(q.L[1][0], q.L[1][1])];
      // (the legs themselves are 'strut' models, so one in front of the camera can step aside)
      S.box(1.75, 0.13, 0.13, W2, [p.x / U, top - 0.02, -p.y / U], [0, yaw, 0]);
      var gm = Math.max(g0[0], g0[1]);
      for (var y1 = gm + 2.0; y1 < top - 0.7; y1 += 1.7) { var y2 = Math.min(top - 0.1, y1 + 1.7), l = Math.sqrt(1.62 * 1.62 + (y2 - y1) * (y2 - y1)), an = Math.atan2(y2 - y1, 1.62); S.box(1.7, 0.1, 0.1, W2, [p.x / U, y1, -p.y / U], [0, yaw, 0]); S.box(l, 0.08, 0.08, W2, [p.x / U, (y1 + y2) / 2, -p.y / U], [0, yaw, an]); S.box(l, 0.08, 0.08, W2, [p.x / U, (y1 + y2) / 2, -p.y / U], [0, yaw, -an]); }
    }
    // ---- THE BIG WHEEL's frame ----
    var Q = PK.WHEEL, X = Q.x / U, Z = -Q.y / U;
    for (sd = -1; sd <= 1; sd += 2) for (k = -1; k <= 1; k += 2) { var ll = Math.sqrt(Q.hub * Q.hub + 6.2); S.box(0.3, ll, 0.3, '#f4efe4', [X + sd * 1.05, Q.hub / 2, Z + k * 1.24], [-k * Math.atan2(2.49, Q.hub), 0, 0]); }
    for (sd = -1; sd <= 1; sd += 2) { S.box(0.22, 0.22, 2.7, '#d9d2c2', [X + sd * 1.05, Q.hub * 0.48, Z]); S.box(0.5, 0.5, 0.5, '#e2452e', [X + sd * 1.05, Q.hub, Z]); }
    S.box(3.0, 0.16, 4.6, '#9a6c44', [X, 0.08, Z]); S.box(2.8, 0.1, 4.4, '#b98552', [X, 0.2, Z]);
    flush('wheelFrame');
    // ---- THE WINDMILL's tower ----
    var ML = PK.MILL, mX = ML.x / U, mZ = -ML.y / U;
    S.cyl(2.0, 3.0, 5.0, 8, '#f1e9d8', [mX, 2.5, mZ]); S.cyl(3.1, 3.2, 0.5, 8, '#8f8778', [mX, 0.2, mZ]); S.cyl(0, 2.7, 1.7, 8, '#c8452f', [mX, 5.8, mZ]); S.cyl(2.35, 2.35, 0.16, 8, '#8a5f3a', [mX, 4.9, mZ]);
    S.box(0.8, 1.4, 0.2, '#7a4a28', [mX, 0.9, mZ - 1.38], [0.1, 0, 0]); S.box(0.55, 0.6, 0.2, '#8fd4f2', [mX, 3.1, mZ - 1.16], [0.1, 0, 0]);
    flush('millTower');
    // ---- BUNTING round the fountain circle, lamp to lamp, and over the promenade ----
    var FC = ['#ff5f6e', '#ffc93c', '#5ad0ff', '#8ad85a', '#ff8fd0'];
    for (i = 0; i < 8; i++) { var a0 = (22.5 + i * 45) * Math.PI / 180, a1 = a0 + Math.PI / 4; for (k = 1; k < 12; k++) { var f = k / 12, bx = 256 + (Math.cos(a0) * (1 - f) + Math.cos(a1) * f) * 345, by = 256 + (Math.sin(a0) * (1 - f) + Math.sin(a1) * f) * 345, sag = 2.95 - Math.sin(f * Math.PI) * 0.75, ya = Math.atan2(Math.sin(a1) - Math.sin(a0), Math.cos(a1) - Math.cos(a0)); S.box(0.62, 0.03, 0.03, '#f4efe4', [bx / U, sag, -by / U], [0, ya, 0]); S.cyl(0.42, 0, 0.42, 3, FC[(i + k) % 5], [bx / U, sag - 0.22, -by / U], [0, ya, 0], [1, 1, 0.16]); } }
    flush('bunting');
    // ---- the ponds: rowboats and lily pads ----
    [[-1380, 560, 0.5, '#e2452e'], [-1130, 700, 2.2, '#3f8fe0'], [-1290, 760, 1.2, '#ffc93c']].forEach(function (b) { var c = Math.cos(b[2]), n = Math.sin(b[2]), x = b[0] / U, z = -b[1] / U, y = -0.06; S.box(0.95, 0.1, 2.0, '#8a5f3a', [x, y, z], [0, b[2], 0]); for (sd = -1; sd <= 1; sd += 2) { S.box(0.1, 0.42, 2.0, b[3], [x + c * sd * 0.5, y + 0.18, z - n * sd * 0.5], [0, b[2], sd * -0.2]); S.box(1.0, 0.42, 0.1, b[3], [x + n * sd * 1.02, y + 0.18, z + c * sd * 1.02], [0, b[2], 0]); } S.box(0.9, 0.08, 0.26, '#c99a64', [x, y + 0.24, z], [0, b[2], 0]); });
    for (i = 0; i < 22; i++) { var dk = i > 14, pa = H(i, 3, 121) * TAU, pr = Math.sqrt(H(i, 4, 121)) * 0.86, lx = dk ? -1280 + Math.cos(pa) * pr * 105 : -1250 + Math.cos(pa) * pr * 290, ly = dk ? 1800 + Math.sin(pa) * pr * 105 : 640 + Math.sin(pa) * pr * 210; S.cyl(0.62 + H(i, 5, 121) * 0.3, 0.66, 0.05, 8, i % 3 ? '#4f9a3a' : '#68b24a', [lx / U, -0.07, -ly / U]); if (i % 4 === 0) S.ball(0.14, '#ff8fd0', [lx / U, 0.04, -ly / U], [1, 0.8, 1]); }
    flush('ponds');
    // ================= the moving parts =================
    // the train: an engine car + three more, faster downhill
    var cars = [], C1 = ['#ffc93c', '#5ad0ff', '#8ad85a', '#ff8fd0'];
    for (i = 0; i < 4; i++) { var T = new PC3.Soup(); T.box(1.15, 0.24, 1.35, '#33364a', [0, 0.2, 0]); T.box(1.2, 0.5, 1.3, C1[i], [0, 0.5, -0.02]); T.box(0.95, 0.3, 0.95, '#2b2e40', [0, 0.68, -0.05]); T.box(1.0, 0.5, 0.16, '#8f2638', [0, 0.92, -0.5]); T.box(1.0, 0.08, 0.08, '#cfd4e8', [0, 0.95, 0.35]); if (!i) { T.box(0.9, 0.34, 0.3, C1[0], [0, 0.45, 0.76]); T.box(0.24, 0.2, 0.1, '#ffffff', [-0.28, 0.55, 0.9]); T.box(0.24, 0.2, 0.1, '#ffffff', [0.28, 0.55, 0.9]); T.box(0.1, 0.1, 0.12, '#191627', [-0.26, 0.54, 0.93]); T.box(0.1, 0.1, 0.12, '#191627', [0.26, 0.54, 0.93]); T.box(0.5, 0.08, 0.1, '#ffffff', [0, 0.36, 0.92]); } var cm = T.mesh('parkCar' + i, M); cm.isPickable = false; cars.push(cm); out.push(cm); }
    var pos = 0, spd = 200, wT = 0;
    cars[0].pcTick = function (t, dt) {
      dt = Math.min(0.05, dt || 0); var h0 = PK.at(pos).h, want = Math.sqrt(150 * 150 + 2 * 9.5 * U * U * Math.max(0, 7.9 - h0) * 0.5); spd += (want - spd) * Math.min(1, dt * 2.5); pos += spd * dt;
      for (var n = 0; n < 4; n++) { var q = PK.at(pos - n * 48); cars[n].position.set(q.x / U, q.h + 0.02, -q.y / U); cars[n].rotation.set(-q.p, q.yaw, 0); }
      wT -= dt; var R = PC3.game, l = PK.at(pos); if (R && R.state === 'play' && wT <= 0 && Math.abs(l.x - R.px) + Math.abs(l.y - R.py) < 330) { wT = 4; if (PC3.SFX) PC3.SFX.play('whoosh2', { x: l.x, y: l.y, low: true }); }
    };
    // the big wheel (its plane faces the fountain circle) with ten gondolas that stay upright
    var W = new PC3.Soup(), rr = Q.r, n2 = 20;
    for (sd = -1; sd <= 1; sd += 2) { for (i = 0; i < n2; i++) { var wa = (i + 0.5) / n2 * TAU, sl = TAU * rr / n2 + 0.05; W.box(0.16, 0.16, sl, i % 2 ? '#ffc93c' : '#ff5f6e', [sd * 0.6, Math.sin(wa) * rr, Math.cos(wa) * rr], [Math.PI / 2 - wa + Math.PI, 0, 0]); } for (i = 0; i < 10; i++) { var sa = i / 10 * TAU; W.box(0.1, rr, 0.1, '#f4efe4', [sd * 0.6, Math.sin(sa) * rr / 2, Math.cos(sa) * rr / 2], [Math.PI / 2 - sa, 0, 0]); } }
    for (i = 0; i < 10; i++) { var ba = i / 10 * TAU; W.box(1.5, 0.12, 0.12, '#cfd4e8', [0, Math.sin(ba) * rr, Math.cos(ba) * rr]); } W.cyl(0.7, 0.7, 1.9, 10, '#e2452e', [0, 0, 0], [0, 0, Math.PI / 2]);
    var wm = W.mesh('parkWheel', M); wm.position.set(X, Q.hub, Z); out.push(wm);
    var gd = []; for (i = 0; i < 10; i++) { var GD = new PC3.Soup(), gc = FC[i % 5]; GD.box(1.0, 0.5, 1.0, gc, [0, -0.95, 0]); GD.box(1.06, 0.1, 1.06, '#f4efe4', [0, -0.68, 0]); for (k = 0; k < 4; k++) GD.box(0.07, 0.7, 0.07, '#f4efe4', [(k & 1 ? 0.44 : -0.44), -0.35, (k & 2 ? 0.44 : -0.44)]); GD.cyl(0.2, 1.5, 0.4, 6, gc, [0, 0.12, 0]); var gm2 = GD.mesh('parkGondola' + i, M); gd.push(gm2); out.push(gm2); }
    wm.pcTick = function (t) { var a = t * 0.16; wm.rotation.x = -a; for (var j = 0; j < 10; j++) { var g = j / 10 * TAU + a; gd[j].position.set(X, Q.hub + Math.sin(g) * rr, Z + Math.cos(g) * rr); gd[j].rotation.x = Math.sin(t * 0.9 + j) * 0.05; } };
    // the windmill's sails
    var V = new PC3.Soup(); for (i = 0; i < 4; i++) { var va = i * Math.PI / 2; V.box(0.14, 3.4, 0.12, '#8a5f3a', [-Math.sin(va) * 1.7, Math.cos(va) * 1.7, 0], [0, 0, va]); V.box(0.8, 2.5, 0.05, i % 2 ? '#f4efe4' : '#ffd9d9', [-Math.sin(va) * 2.05 + Math.cos(va) * 0.42, Math.cos(va) * 2.05 + Math.sin(va) * 0.42, 0.02], [0, 0, va]); } V.cyl(0.5, 0.5, 0.4, 8, '#c8452f', [0, 0, 0], [Math.PI / 2, 0, 0]);
    var vm = V.mesh('parkMill', M); vm.position.set(mX, 4.4, mZ - 1.55); vm.pcTick = function (t) { vm.rotation.z = t * 0.7; }; out.push(vm);
    // the balloon: it bobs and sways on its rope over PICNIC MEADOW
    var A = new PC3.Soup(), bc = ['#ff5f6e', '#ffe9b0']; for (i = 0; i < 12; i++) { var aa = i / 12 * TAU; for (k = 0; k < 6; k++) { var lat = -1.05 + k * 0.48, lr = Math.cos(lat) * 2.5; A.box(lr * 0.56, 1.32, 0.16, k === 3 ? '#5ad0ff' : bc[i % 2], [Math.cos(aa) * lr, 7.4 + Math.sin(lat) * 2.7, Math.sin(aa) * lr], [-lat * 0.9, -aa - Math.PI / 2, 0]); } } A.cyl(1.7, 1.7, 0.5, 12, '#ff5f6e', [0, 9.85, 0]); A.cyl(0.9, 1.2, 0.3, 12, '#ffe9b0', [0, 4.75, 0]);
    for (k = 0; k < 4; k++) A.box(0.05, 2.2, 0.05, '#c9b078', [(k & 1 ? 0.42 : -0.42), 3.65, (k & 2 ? 0.42 : -0.42)]); A.box(1.1, 0.8, 1.1, '#a9784a', [0, 2.3, 0]); A.box(1.2, 0.12, 1.2, '#7a5230', [0, 2.72, 0]); A.box(0.05, 1.9, 0.05, '#c9b078', [0, 0.95, 0]);
    var am = A.mesh('parkBalloon', M), BL = PK.BALLOON; am.position.set(BL.x / U, 0, -BL.y / U); am.pcTick = function (t) { am.position.y = Math.sin(t * 0.8) * 0.28 + 0.1; am.rotation.z = Math.sin(t * 0.5) * 0.04; am.rotation.x = Math.cos(t * 0.42) * 0.035; am.rotation.y = t * 0.05; }; out.push(am);
    out.forEach(function (m) { m.isPickable = false; if (m.pcTick) m.pcTick(0, 0.016); });
    return out;
  };
})();
