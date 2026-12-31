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
    if (T.ns) { var dq = dx; dx = dy; dy = dq; }                                 // v1.1.0 ns: the stairs run north and south, not east and west
    for (var i = 0; i < Q.steps.length; i++) h += Q.d * Math.max(0, Math.min(1, (Q.steps[i] - d) / Q.e));
    if (Math.abs(dy) < T.hw && Math.abs(dx) > T.r0 && (!T.side || dx * T.side > 0)) h = Q.d * Q.steps.length * (T.r1 - Math.abs(dx)) / (T.r1 - T.r0);
    return h;
  };
  var LOOKS = {
    stone: { b: ['#bdb6a6', '#afa797', '#c9c2b3', '#b6ad9b'], cap: ['#e4ddcd', '#d6cebc'], step: ['#d8d1c1', '#cbc3b1'], nose: '#f0eadc' },
    rock:  { b: ['#8f8778', '#7f7768', '#9c9484', '#877e6c'], cap: ['#7fae52', '#74a24a'], step: ['#a9784a', '#9b6b3f'], nose: '#c99a64' },
    cake:  { b: ['#e2a866', '#fff1e2', '#eab878', '#ffe6ee'], cap: ['#ff9ecb', '#ffb0d5'], step: ['#d99a52', '#c98a44'], nose: '#fff6fa' },
    ice:   { b: ['#a9d4f2', '#97c6ea', '#bfe2f8', '#9fcdee'], cap: ['#ffffff', '#eef6ff'], step: ['#d3e4f6', '#c2d8ee'], nose: '#ffffff' },      // v1.1.0 blocks of ice under fresh snow
    // a giant layer cake: sponge, cream, dripping icing, wafer stairs
  };
  // a chunky 20-sided boulder (a ball is 80: a whole ledge of them cost more than the rest of the park)
  function boulder(S, r, col, p, s) { S.rock(r, col, p, [p[0] * 3.1, p[2] * 2.3, 0], s); }
  B.terrace = function (S, Q, look) {
    var L = LOOKS[look || 'stone'], T = Q.st, rock = look === 'rock', i, r;
    function gap(a, R, pad) { if (T.ns) a = Math.PI / 2 - a; return Math.abs(Math.sin(a)) * R < T.hw + pad && (!T.side || Math.cos(a) * T.side > 0); }
    Q.steps.forEach(function (sr, si) {
      var lo = Q.d * si, n = Math.round(TAU * sr / (rock ? 40 : 46)), da = TAU / n, cw = 2 * (sr + 18) * Math.tan(da / 2), a;
      for (i = 0; i < n; i++) for (r = 0; r < 2; r++) {
        a = (i + (r ? 0.5 : 0)) * da; if (gap(a, sr, 24)) continue; var q = H(i, r, 101 + si), x = Q.x + Math.cos(a) * (sr + 8), y = Q.y + Math.sin(a) * (sr + 8);
        if (rock) { var o = 6 + H(i, r, 107 + si) * 12 - r * 5; boulder(S, 0.92 + q * 0.2, L.b[(q * 4) | 0], [(Q.x + Math.cos(a) * (sr + o)) / U, lo + 0.2 + r * 0.78, -(Q.y + Math.sin(a) * (sr + o)) / U], [1, 0.72 + q * 0.2, 0.9]); }
        else box(S, x, y, cw - 2.5, 20, lo - 0.25 + r * 0.86, r ? 0.86 : 0.84, L.b[look === 'cake' ? r + (i % 2) * 2 : (q * 4) | 0], a + Math.PI / 2);
        if (look === 'cake' && r) { var dl = 0.25 + H(i, si, 131) * 0.75; box(S, Q.x + Math.cos(a) * (sr + 19), Q.y + Math.sin(a) * (sr + 19), cw * 0.52, 7, lo + Q.d - dl, dl, L.cap[i % 2], a + Math.PI / 2); }
      }
      for (i = 0; i < n; i++) { a = (i + 0.25) * da; if (gap(a, sr, 26)) continue; box(S, Q.x + Math.cos(a) * (sr - 1), Q.y + Math.sin(a) * (sr - 1), cw - 1 + (rock ? 6 : 0), rock ? 40 : 44, lo + Q.d - 0.05, rock ? 0.14 + H(i, si, 109) * 0.08 : 0.17, L.cap[i % 2], a + Math.PI / 2); }
    });
    var nS = 14, run = T.r1 - T.r0, top = Q.d * Q.steps.length, step = !T.ns ? box : function (S1, x1, y1, w1, d1, a1, b1, c1) { box(S1, Q.x + y1 - Q.y, Q.y + x1 - Q.x, d1, w1, a1, b1, c1); };
    for (var sd = -1; sd <= 1; sd += 2) { if (T.side && T.side !== sd) continue; for (i = 0; i < nS; i++) {
      var xa = T.r1 - run * i / nS, xb = T.r1 - run * (i + 1) / nS, hT = top * (i + 0.6) / nS, cx = Q.x + sd * (xa + xb) / 2;
      step(S, cx, Q.y, xa - xb, T.hw * 2 - 4, rock ? hT - 0.16 : -0.2, rock ? 0.16 : hT + 0.2, L.step[i % 2]); step(S, Q.x + sd * (xa - 1.5), Q.y, 3, T.hw * 2 - 4, hT - 0.02, 0.05, L.nose);
      for (var sy = -1; sy <= 1; sy += 2) {
        if (rock) { if (i % 3 === 1) { S.cyl(0.14, 0.16, hT + 1.0, 6, '#6e4a2e', [cx / U, (hT + 1.0) / 2 - 0.1, -(Q.y + sy * (T.hw + 3)) / U]); } }
        else { step(S, cx, Q.y + sy * (T.hw + 7), xa - xb - 1, 16, -0.2, top * (i + 1) / nS + 0.5, L.b[(i + (sy > 0 ? 1 : 3)) % 4]); step(S, cx, Q.y + sy * (T.hw + 7), xa - xb, 20, top * (i + 1) / nS + 0.3, 0.1, L.cap[0]); }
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

  // ======================= SWEET SUBURBS (v0.99.86) =======================================================
  var SB = B.SUB = {
    CUP: { x: 490, y: -1760 }, TOWER: { x: -900, y: -1280 }, GREEN: { x: 256, y: 256, r: 300 }, LOLLY: { x: 1792, y: -1280 },
    CAKE: { x: -1300, y: 1900, steps: [300, 196], d: 1.5, e: 12, st: { hw: 36, r0: 112, r1: 352, side: 1 } },
    BOWL: { x: 1900, y: 1900 }, WHISK: { x: 2080, y: 1960 }, BUS: { x: 560, y: 1160 }, FLAG: { x: 26, y: 1072 }, SCHOOL: { x: 256, y: 1185 },
    BURIED: [{ x: 1360, y: 1560, c: '#e0708c' }, { x: 2330, y: 1560, c: '#6f86cf' }, { x: 1500, y: 2250, c: '#6fae7c' }],
    HOOPS: [{ x: 1792, y: -640, s: -1 }, { x: 1400, y: -250, s: 1 }, { x: 2100, y: -250, s: 1 }, { x: 1400, y: 760, s: -1 }, { x: 2100, y: 760, s: -1 }],
    GIFTS: [[60, 520], [122, 516], [238, 520], [300, 518]],
  };
  SB.hoop = function (q) { return { x: q.x + 84, y: q.y - q.s * 84 }; };
  B.suburb = function (sc, K) {
    var S = new PC3.Soup(), M = lit(), out = [], i, k, a, sd, SP = ['#ff5fa8', '#35c0ff', '#ffd23c', '#8ad85a', '#b45ce8'];
    function flush(name) { out.push(S.mesh('sub_' + name, M)); S = new PC3.Soup(); }
    function own(name, fn, x, y, z) { var T = new PC3.Soup(); fn(T); var m = T.mesh('sub_' + name, M); m.position.set(x / U, y, -z / U); out.push(m); return m; }
    // ---- THE GIANT CUPCAKE: a bakery you can see from anywhere (its solid is the shop's own) ----
    var X = SB.CUP.x / U, Z = -SB.CUP.y / U;
    for (i = 0; i < 24; i++) { a = i / 24 * TAU; S.box(0.98, 3.9, 0.34, i % 2 ? '#ff8fbf' : '#fff0f6', [X + Math.sin(a) * 3.35, 1.95, Z + Math.cos(a) * 3.35], [-0.12, a, 0]); }
    S.cyl(6.4, 5.4, 3.8, 12, '#ff9ecb', [X, 1.9, Z]);
    [[7.9, 3.9, 1.1], [6.7, 4.8, 1.1], [5.2, 5.7, 1.1], [3.6, 6.6, 1.0], [2.0, 7.4, 0.9]].forEach(function (q, n) { S.cyl(q[0] * 0.86, q[0], q[2] * 0.6, 14, n % 2 ? '#fff6ec' : '#fffdf8', [X, q[1], Z]); S.cyl(q[0] * 0.62, q[0] * 0.86, q[2] * 0.4, 14, n % 2 ? '#fbeadb' : '#fff2e4', [X, q[1] + q[2] * 0.5, Z]); });
    for (i = 0; i < 46; i++) { a = H(i, 1, 141) * TAU; k = H(i, 2, 141); var sr = 3.75 - k * 2.6, shy = 4.05 + k * 3.2; S.box(0.46, 0.13, 0.13, SP[i % 5], [X + Math.cos(a) * sr, shy, Z + Math.sin(a) * sr], [H(i, 3, 141) * 2, a, 0.5]); }
    S.ball(0.8, '#e2283c', [X, 8.5, Z]); S.ball(0.22, '#ffb0b8', [X - 0.35, 8.85, Z + 0.5]); S.box(0.1, 1.1, 0.1, '#5a8f3a', [X + 0.12, 9.5, Z], [0, 0, -0.25]);
    S.box(0.24, 2.1, 1.5, '#7a4a28', [X - 3.42, 1.0, Z]); S.box(0.3, 0.5, 1.9, '#fff6fa', [X - 3.5, 2.25, Z]); S.box(0.16, 0.16, 0.16, '#ffd23c', [X - 3.6, 1.0, Z + 0.45]);
    for (sd = -1; sd <= 1; sd += 2) { S.box(0.24, 1.0, 1.0, '#8fd8ff', [X - 3.1, 1.75, Z + sd * 1.75], [0, sd * 0.45, 0]); S.box(0.3, 0.12, 1.2, '#fff6fa', [X - 3.14, 1.2, Z + sd * 1.75], [0, sd * 0.45, 0]); }
    for (k = 0; k < 6; k++) S.box(1.0, 0.1, 0.4, k % 2 ? '#fff6fa' : '#ff5fa8', [X - 3.95, 2.62, Z - 1.0 + k * 0.4], [0, 0, 0.35]);
    flush('cupcake'); var cpm = out[out.length - 1];
    // the camera is in it, or it stands between the camera and you: see through it
    cpm.pcTick = function (t, dt) { var cm = PC3.cam && PC3.cam.position, R = PC3.game, op = 1; if (cm && R && R.px !== undefined) { var ux = R.px / U - cm.x, uz = -R.py / U - cm.z, ul = Math.sqrt(ux * ux + uz * uz) || 1, vx = X - cm.x, vz = Z - cm.z, va = (vx * ux + vz * uz) / ul; if (vx * vx + vz * vz < 21 || (va > 0 && va < ul && Math.abs(vx * uz - vz * ux) / ul < 4)) op = 0.25; } cpm.visibility += (op - cpm.visibility) * Math.min(1, (dt || 0.016) * 10); };
    // ---- THE DONUT TOWER over the pocket park: four legs you walk between ----
    var T0 = SB.TOWER, tx = T0.x / U, tz = -T0.y / U;
    for (i = 0; i < 4; i++) { var lx = (i & 1 ? 1 : -1), lz = (i & 2 ? 1 : -1); S.box(0.3, 6.5, 0.3, '#eef2f8', [tx + lx * 2.05, 3.2, tz + lz * 2.05], [-lz * 0.1, 0, lx * 0.1]); S.box(0.8, 0.3, 0.8, '#8f98ac', [tx + lx * 2.35, 0.15, tz + lz * 2.35]); }
    for (k = 0; k < 2; k++) { var bw = 4.0 - k * 0.7, bh = 2.7 + k * 2.1; for (sd = -1; sd <= 1; sd += 2) { S.box(bw, 0.16, 0.16, '#c9d2e2', [tx, bh, tz + sd * bw / 2]); S.box(0.16, 0.16, bw, '#c9d2e2', [tx + sd * bw / 2, bh, tz]); } }
    S.cyl(3.6, 3.6, 1.7, 12, '#8fd8ff', [tx, 7.2, tz]); S.cyl(3.75, 3.75, 0.3, 12, '#fff6fa', [tx, 6.5, tz]); S.cyl(3.75, 3.75, 0.3, 12, '#fff6fa', [tx, 7.9, tz]); S.cyl(0.6, 3.6, 0.9, 12, '#ff9ecb', [tx, 8.45, tz]);
    flush('tower');
    var dm = own('donut', function (T) { for (var q = 0; q < 18; q++) { var g = q / 18 * TAU, cg = Math.cos(g) * 1.8, sg0 = Math.sin(g) * 1.8; T.box(1.3, 0.78, 0.86, '#d9a05a', [cg, sg0, 0], [0, 0, g]); T.box(0.9, 0.7, 1.0, '#d9a05a', [cg, sg0, 0], [0, 0, g]); T.box(1.12, 0.74, 1.1, '#ff8fc4', [cg * 0.985, sg0 * 0.985, 0], [0, 0, g]); T.box(0.76, 0.68, 1.36, '#ff9ecb', [cg, sg0, 0], [0, 0, g]); } for (q = 0; q < 34; q++) { var b = H(q, 1, 143) * TAU, r = 1.45 + H(q, 2, 143) * 0.75, sg = q % 2 ? 1 : -1; T.box(0.4, 0.12, 0.12, SP[q % 5], [Math.cos(b) * r, Math.sin(b) * r, sg * 0.71], [0, 0, H(q, 3, 143) * 3]); } }, T0.x, 11.0, T0.y);
    dm.pcTick = function (t) { dm.rotation.y = t * 0.4; };
    // ---- THE BIG LAYER CAKE (SPRINKLE PARK): three-unit cake with wafer stairs, candles round the top ----
    B.terrace(S, SB.CAKE, 'cake'); var CK = SB.CAKE;
    for (i = 0; i < 90; i++) { a = H(i, 4, 145) * TAU; k = i % 2; var cr = CK.steps[k] - 12 - H(i, 5, 145) * 26; if (Math.abs(Math.sin(a)) * cr < 50 && Math.cos(a) > 0) continue; S.box(0.34, 0.08, 0.1, SP[i % 5], [(CK.x + Math.cos(a) * cr) / U, CK.d * (k + 1) + 0.14, -(CK.y + Math.sin(a) * cr) / U], [0, H(i, 6, 145) * 3, 0]); }
    SB.candles().forEach(function (c, n) { var cx = c[0] / U, cz = -c[1] / U; for (var b = 0; b < 5; b++) S.box(0.36, 0.42, 0.36, b % 2 ? '#ffffff' : SP[n % 5], [cx, 3.2 + b * 0.42, cz], [0, 0.4 * b, 0]); S.box(0.06, 0.2, 0.06, '#3a2a1a', [cx, 5.2, cz]); S.ball(0.2, '#ffb02e', [cx, 5.45, cz], [1, 1.6, 1]); S.ball(0.1, '#fff2a8', [cx, 5.42, cz], [1, 1.6, 1]); });
    flush('cake');
    // ---- THE MIXING BOWL: where the FROSTING FLOOD came from. Tipped over, still pouring toward the town ----
    var BW = SB.BOWL, h0 = K.M.h(BW.x, BW.y), bx = BW.x / U, bz = -BW.y / U, tl = 0.86, cs = Math.cos(tl), sn = Math.sin(tl);
    function on(u, r, an) { return [bx + Math.cos(an) * r, h0 + 2.0 + u * cs - Math.sin(an) * r * sn, bz + u * sn + Math.sin(an) * r * cs]; }        // a spot in the tipped bowl's own frame (u along its axis)
    S.cyl(6.6, 3.2, 2.7, 16, '#3f97dc', on(0, 0, 0), [tl, 0, 0]); S.cyl(7.3, 7.0, 0.5, 16, '#2f7cc0', on(1.3, 0, 0), [tl, 0, 0]); S.cyl(5.9, 5.0, 0.7, 16, '#fff2f6', on(-0.3, 0, 0), [tl, 0, 0]); S.cyl(5.7, 5.7, 0.2, 16, '#ffb9d8', on(1.52, 0, 0), [tl, 0, 0]); S.cyl(3.4, 4.6, 0.3, 14, '#fff2f6', on(1.68, 0, 0), [tl, 0, 0]); S.cyl(1.2, 2.6, 0.4, 12, '#ffd6e6', on(1.95, 0, 0), [tl, 0, 0]); S.cyl(5.45, 4.35, 0.5, 16, '#ffffff', on(-0.7, 0, 0), [tl, 0, 0]);
    for (i = 0; i < 16; i++) { a = i / 16 * TAU; var p0 = on(-0.35, 2.55, a); S.box(0.5, 0.5, 0.2, i % 2 ? '#ffffff' : '#ff9ecb', p0, [0, -a + Math.PI / 2, 0]); }
    for (i = 0; i < 17; i++) { var fy = BW.y - 96 - i * 24, fw = 2.6 + i * 0.12 + Math.sin(i * 1.3) * 0.35, fh = K.M.h(BW.x, fy); S.cyl(fw * 0.9, fw, 0.34, 10, i % 3 ? '#ffd6e6' : '#fff2f6', [bx + Math.sin(i * 0.8) * 0.35, fh + 0.13 + (i < 2 ? 0.7 - i * 0.3 : 0), -fy / U], undefined, [1, 1, 0.62]); }
    for (i = 0; i < 26; i++) { fy = BW.y - 110 - H(i, 7, 147) * 390; S.box(0.34, 0.1, 0.1, SP[i % 5], [bx + (H(i, 8, 147) - 0.5) * 2.4, K.M.h(BW.x, fy) + 0.34, -fy / U], [0, H(i, 9, 147) * 3, 0]); }
    flush('bowl');
    var blobs = []; for (i = 0; i < 5; i++) blobs.push(own('blob' + i, function (T) { T.ball(0.75, i % 2 ? '#fff2f6' : '#ffb9d8', [0, 0, 0], [1.25, 0.5, 1]); T.box(0.3, 0.1, 0.1, SP[i], [0.1, 0.36, 0.1], [0, i, 0]); }, BW.x, 0, BW.y));
    blobs[0].pcTick = function (t) { for (var n = 0; n < 5; n++) { var u = (t * 0.07 + n / 5) % 1, y = BW.y - 90 - u * 400, s = Math.min(1, u * 8) * Math.min(1, (1 - u) * 6); blobs[n].position.set(bx + Math.sin(u * 9 + n) * 0.6, K.M.h(BW.x, y) + 0.3 + (u < 0.08 ? (0.08 - u) * 12 : 0), -y / U); blobs[n].scaling.set(s, s * (1 + Math.sin(t * 4 + n) * 0.12), s); } };
    var WK = SB.WHISK, wx = WK.x / U, wz = -WK.y / U, wh = K.M.h(WK.x, WK.y); S.cyl(0.5, 0.6, 2.6, 8, '#e2452e', [wx + 1.5, wh + 4.2, wz], [0, 0, -0.42]); for (i = 0; i < 3; i++) S.torus(2.5, 0.16, 12, '#dfe6f0', [wx + 0.35, wh + 1.7, wz], [Math.PI / 2, i * 1.047, 0], [1, 1, 1.45]);
    flush('whisk');
    // ---- the houses the flood buried on FROSTING ROW: only their roofs stick out ----
    SB.BURIED.forEach(function (b, n) { var h = K.M.h(b.x, b.y), x = b.x / U, z = -b.y / U; for (sd = -1; sd <= 1; sd += 2) { S.box(3.6, 0.2, 2.3, b.c, [x, h + 0.62, z + sd * 0.86], [sd * 0.62, 0, 0]); S.box(3.7, 0.16, 0.9, '#fff6fa', [x, h + 1.18, z + sd * 0.38], [sd * 0.62, 0, 0]); for (k = 0; k < 5; k++) S.box(0.4, 0.14, 0.6 + H(k, n, 149) * 0.5, '#fff6fa', [x - 1.5 + k * 0.75, h + 0.86, z + sd * 0.8], [sd * 0.62, 0, 0]); } S.box(3.2, 1.0, 1.4, '#ffeede', [x, h + 0.35, z]); S.box(0.5, 1.5, 0.5, '#c0564a', [x + 1.0, h + 1.2, z - 0.4]); S.cyl(0.85, 0.7, 0.24, 8, '#fff6fa', [x + 1.0, h + 2.0, z - 0.4]); for (k = 0; k < 9; k++) S.ball(0.6, k % 2 ? '#ffd6e6' : '#fff2f6', [x + Math.cos(k * 0.7) * 1.9, h + 0.08, z + Math.sin(k * 0.7) * 1.7], [1.2, 0.5, 1]); });
    flush('buried');
    // ---- THE SCHOOL: a clock tower, a flag, the yellow bus ----
    var SC = SB.SCHOOL, sx = SC.x / U, sz = -SC.y / U; S.box(2.2, 3.6, 2.2, '#f4f7ff', [sx, 4.6, sz]); S.box(2.5, 0.24, 2.5, '#5f78c8', [sx, 6.4, sz]); S.cyl(0, 3.3, 1.9, 4, '#5f78c8', [sx, 7.45, sz], [0, Math.PI / 4, 0]); S.ball(0.22, '#ffd23c', [sx, 8.5, sz]);
    for (sd = -1; sd <= 1; sd += 2) { S.cyl(1.5, 1.5, 0.12, 14, '#ffd23c', [sx, 5.35, sz + sd * 1.12], [Math.PI / 2, 0, 0]); S.cyl(1.24, 1.24, 0.14, 14, '#ffffff', [sx, 5.35, sz + sd * 1.14], [Math.PI / 2, 0, 0]); S.box(0.1, 0.5, 0.08, '#2b2e40', [sx, 5.55, sz + sd * 1.24]); S.box(0.36, 0.1, 0.08, '#2b2e40', [sx + 0.15, 5.35, sz + sd * 1.24]); }
    var fx = SB.FLAG.x / U, fz = -SB.FLAG.y / U; S.cyl(0.1, 0.14, 5.6, 6, '#dfe6f0', [fx, 2.8, fz]); S.ball(0.16, '#ffd23c', [fx, 5.7, fz]);
    var bs = SB.BUS, gx = bs.x / U, gz = -bs.y / U; S.box(1.7, 1.5, 4.8, '#ffc62e', [gx, 1.25, gz]); S.box(1.74, 0.16, 4.84, '#2b2e40', [gx, 1.0, gz]); S.box(1.5, 0.2, 4.4, '#fff3c8', [gx, 2.08, gz]); S.box(1.6, 0.8, 0.9, '#ffb61e', [gx, 0.85, gz + 2.7]); S.box(1.4, 0.7, 0.1, '#8fd8ff', [gx, 1.6, gz + 2.42]); for (sd = -1; sd <= 1; sd += 2) { for (k = 0; k < 5; k++) S.box(0.06, 0.5, 0.62, '#8fd8ff', [gx + sd * 0.86, 1.6, gz - 1.8 + k * 0.85]); for (k = -1; k <= 1; k += 2) S.cyl(0.8, 0.8, 0.3, 10, '#2b2e40', [gx + sd * 0.75, 0.4, gz + k * 1.6], [0, 0, Math.PI / 2]); S.box(0.24, 0.2, 0.08, '#fff6d8', [gx + sd * 0.5, 0.8, gz + 3.17]); }
    flush('school');
    var fl = own('flag', function (T) { for (var q = 0; q < 5; q++) T.box(0.36, 1.1, 0.05, q % 2 ? '#fff6fa' : '#ff5fa8', [0.24 + q * 0.34, 0, Math.sin(q * 1.2) * 0.12]); }, SB.FLAG.x, 4.95, SB.FLAG.y); fl.pcTick = function (t) { fl.rotation.y = Math.sin(t * 1.3) * 0.35; };
    // ---- the CUL-DE-SACS' basketball hoops, and the birthday presents round the school field ----
    SB.HOOPS.forEach(function (q) { var p = SB.hoop(q), x = p.x / U, z = -p.y / U, ya = Math.atan2(q.x - p.x, -(q.y - p.y)), c = Math.sin(ya), n = Math.cos(ya); S.box(0.2, 3.1, 0.2, '#5a6480', [x, 1.55, z]); S.box(1.7, 1.15, 0.1, '#ffffff', [x + c * 0.45, 3.2, z + n * 0.45], [0, ya, 0]); S.box(0.7, 0.5, 0.12, '#e2452e', [x + c * 0.46, 3.05, z + n * 0.46], [0, ya, 0]); S.box(0.5, 0.36, 0.14, '#ffffff', [x + c * 0.47, 3.05, z + n * 0.47], [0, ya, 0]); S.cyl(0.84, 0.84, 0.09, 8, '#ff7a2e', [x + c * 0.92, 2.8, z + n * 0.92]); S.cyl(0.7, 0.44, 0.5, 8, '#eef2f8', [x + c * 0.92, 2.52, z + n * 0.92]); });
    flush('hoops');
    SB.gifts().forEach(function (g, n) { var x = g[0] / U, z = -g[1] / U, c1 = SP[n % 5], c2 = SP[(n + 2) % 5]; S.box(1.5, 1.2, 1.5, c1, [x, 0.6, z]); S.box(0.3, 1.24, 1.54, '#fff6fa', [x, 0.61, z]); S.box(1.54, 1.24, 0.3, '#fff6fa', [x, 0.61, z]); S.box(1.0, 0.8, 1.0, c2, [x + 0.15, 1.6, z - 0.1], [0, 0.4, 0]); S.box(0.22, 0.84, 1.04, '#ffd23c', [x + 0.15, 1.6, z - 0.1], [0, 0.4, 0]); for (sd = -1; sd <= 1; sd += 2) S.ball(0.26, '#ffd23c', [x + 0.15 + sd * 0.24, 2.1, z - 0.1], [1.3, 0.7, 0.8]); });
    flush('gifts');
    SB.gifts().forEach(function (g, n) { var bm = own('balloons' + n, function (T) { for (var q = 0; q < 4; q++) { var qx = (q % 2 ? 0.55 : -0.5), qy = 3.2 + (q * 0.55), qz = (q > 1 ? 0.45 : -0.4); T.ball(0.56, SP[(q + n) % 5], [qx, qy, qz], [1, 1.2, 1]); T.box(0.04, qy - 0.5, 0.04, '#eef2f8', [qx * 0.5, qy / 2 - 0.3, qz * 0.5], [0, 0, -qx / qy]); } }, g[0], 1.2, g[1]); bm.pcTick = function (t) { bm.rotation.x = Math.sin(t * 0.9 + n) * 0.07; bm.rotation.z = Math.cos(t * 0.7 + n) * 0.07; }; });
    // ---- THE GIANT LOLLIPOP over the CANDY PLAZA, slowly turning ----
    var LP = SB.LOLLY; S.cyl(0.42, 0.5, 6.4, 8, '#ffffff', [LP.x / U, 3.2, -LP.y / U]); S.cyl(2.4, 2.9, 0.5, 12, '#ff9ecb', [LP.x / U, 0.25, -LP.y / U]); flush('lollyStick');
    var lm = own('lolly', function (T) { var N2 = 20; T.cyl(5.0, 5.0, 0.6, 20, '#ff6fb5', [0, 0, 0], [Math.PI / 2, 0, 0]); for (var ar = 0; ar < 3; ar++) for (var q = 0; q < N2; q++) { var u = q / N2, r = 0.25 + u * 2.05, b = u * 5.2 + ar * TAU / 3; for (var f = -1; f <= 1; f += 2) T.box(0.36 + u * 0.3, 0.36 + u * 0.36, 0.12, ar === 2 ? '#8fe0ff' : '#ffffff', [Math.cos(b) * r, Math.sin(b) * r, f * 0.31], [0, 0, b]); } }, LP.x, 8.2, LP.y);
    lm.pcTick = function (t) { lm.rotation.y = t * 0.5; };
    // ---- THE ICE CREAM TRUCK: round and round the TOWN GREEN. It brakes for you, and bowls over snacks ----
    var tr = own('truck', function (T) { T.box(1.5, 1.35, 2.5, '#fff2f6', [0, 1.15, -0.35]); T.box(1.52, 0.3, 2.52, '#ff8fbf', [0, 0.62, -0.35]); T.box(1.4, 0.75, 0.9, '#ff8fbf', [0, 0.85, 1.25]); T.box(1.3, 0.5, 0.1, '#8fd8ff', [0, 1.45, 0.93]); T.box(1.44, 0.1, 1.0, '#ffffff', [0, 1.86, 0.4]); for (var q = -1; q <= 1; q += 2) { for (var w = -1; w <= 1; w += 2) T.cyl(0.66, 0.66, 0.26, 10, '#2b2e40', [q * 0.68, 0.33, w * 1.05 + 0.1], [0, 0, Math.PI / 2]); T.box(0.08, 0.62, 1.2, '#8fd8ff', [q * 0.77, 1.3, -0.5]); for (var s = 0; s < 4; s++) T.box(0.5, 0.06, 0.32, s % 2 ? '#ffffff' : '#35c0ff', [q * 0.98, 1.72, -0.98 + s * 0.32], [0, 0, -q * 0.4]); T.box(0.24, 0.2, 0.08, '#fff2a8', [q * 0.45, 0.85, 1.72]); } T.cyl(0.62, 0, 1.1, 8, '#d99a52', [0, 2.4, -0.5]); T.ball(0.52, '#ff9ecb', [0, 3.1, -0.5]); T.ball(0.4, '#fff6ec', [0, 3.6, -0.5]); T.ball(0.14, '#e2283c', [0, 4.0, -0.5]); }, 0, 0, 0);
    SB.truck = { a: 0.4, v: 0, m: tr, hk: 0, hits: SB.truck ? SB.truck.hits : undefined };
    tr.pcTick = function (t, dt) {
      var Q = SB.truck, G = SB.GREEN, R = PC3.game, live = R && R.state === 'play' && R.stageId === 'suburbs'; dt = Math.min(0.05, dt || 0); if (R && !live && R.state !== 'title') dt = 0;
      var ca = Math.cos(Q.a), sa = Math.sin(Q.a), x = G.x + ca * G.r, y = G.y + sa * G.r, fx2 = -sa, fy2 = ca, want = 135, hx, hy, al, ac;
      if (live) {
        hx = R.px - x; hy = R.py - y; al = hx * fx2 + hy * fy2; ac = -hx * fy2 + hy * fx2; Q.hk -= dt;
        if (al > 0 && al < 150 && Math.abs(ac) < 46 && R.alt < 1.6) { want = 0; if (Q.hk <= 0) { Q.hk = 5; R.esfx('partyhorn', x, y); } }        // it brakes for you, with a toot
        if (Math.abs(al) < 62 && Math.abs(ac) < 34 && R.alt < 1.6) { var ps = ac >= 0 ? 34 - ac : -34 - ac; if (al > 44) { R.px += fx2 * (62 - al); R.py += fy2 * (62 - al); } else { R.px += -fy2 * ps; R.py += fx2 * ps; } }
        if (Q.v > 40 && Q.hits !== false) for (var n = 0; n < R.enemies.length; n++) { var e = R.enemies[n]; if (e.dead || e.boss || e.mini || e.mech || e.spawnT > 0 || (e.trkT || 0) > R.t) continue; var ex = e.x - x, ey = e.y - y, el = ex * fx2 + ey * fy2, ec = -ex * fy2 + ey * fx2; if (Math.abs(el) < 58 && Math.abs(ec) < 30 + e.r * 0.5) { e.trkT = R.t + 0.6; R.cityHit(e, e.maxHp * (e.giant || e.piggy ? 0.05 : e.elite ? 0.15 : 0.6), fx2 + (ec > 0 ? -fy2 : fy2), fy2 + (ec > 0 ? fx2 : -fx2)); Q.n = (Q.n || 0) + 1; R.esfx('w_skillet', e.x, e.y); } }
      }
      Q.v += (want - Q.v) * Math.min(1, dt * (want ? 1.6 : 9)); Q.a += Q.v * dt / G.r; ca = Math.cos(Q.a); sa = Math.sin(Q.a);
      // between the camera and you: see through it
      var cm = PC3.cam && PC3.cam.position, op = 1; if (cm && R) { var ux = R.px / U - cm.x, uz = -R.py / U - cm.z, ul = Math.sqrt(ux * ux + uz * uz) || 1, vx = (G.x + ca * G.r) / U - cm.x, vz = -(G.y + sa * G.r) / U - cm.z, va = (vx * ux + vz * uz) / ul; if (va > -1 && va < ul && Math.abs(vx * uz - vz * ux) / ul < 2.2) op = 0.3; } tr.visibility += (op - tr.visibility) * Math.min(1, dt * 10);
      tr.position.set((G.x + ca * G.r) / U, Math.abs(Math.sin(t * 9)) * 0.03 * Math.min(1, Q.v / 60), -(G.y + sa * G.r) / U); tr.rotation.y = Math.atan2(-sa, -ca);
    };
    out.forEach(function (m) { m.isPickable = false; if (m.pcTick) m.pcTick(0, 0.016); });
    return out;
  };
  // ======================= SUPER DUDE LABS (v0.99.87) =====================================================
  var LAB = B.LAB = {
    RAY: { x: 220, y: -1350 }, VAT: { x: -1350, y: -1350, r: 200 }, DEMO: { x: 1530, y: -1020 }, GUN: { x: 1305, y: -1020 }, QUAD: { x: 256, y: 256 },
    DOME: { x: -1180, y: 1800, r: 212 }, TOWERS: [{ x: 1450, y: 1500 }, { x: 2050, y: 1850 }, { x: 1500, y: 2250 }],
    BELTS: [{ y: 80, x0: 1210, x1: 2420, d: 1 }, { y: 432, x0: 1210, x1: 2420, d: -1 }], RAIL: { x: 256, y: 256, h: 768, r: 170, z: 5.5 },
  };
  // the MONORAIL's line: a rounded square over the service roads. s in px -> { x, y, yaw }
  LAB.rail = function (s) {
    var q = LAB.RAIL, a = q.h - q.r, st = a * 2, arc = q.r * Math.PI / 2, L = (st + arc) * 4, n, x, y, an; s = ((s % L) + L) % L; n = Math.floor(s / (st + arc)); s -= n * (st + arc);
    if (s < st) { x = -a + s; y = -q.h; an = 0; } else { an = (s - st) / q.r; x = a + Math.sin(an) * q.r; y = -q.h + q.r - Math.cos(an) * q.r; }
    var c = [1, 0, -1, 0][n], d = [0, 1, 0, -1][n], h = an + n * Math.PI / 2; return { x: q.x + x * c - y * d, y: q.y + x * d + y * c, yaw: Math.atan2(Math.cos(h), -Math.sin(h)), L: L, h: h };
  };
  LAB.pylons = function () { var o = [], L = LAB.rail(0).L, n = 20; for (var i = 0; i < n; i++) { var p = LAB.rail((i + 0.5) / n * L), bend = Math.abs(p.x - LAB.RAIL.x) > LAB.RAIL.h - LAB.RAIL.r && Math.abs(p.y - LAB.RAIL.y) > LAB.RAIL.h - LAB.RAIL.r ? -1 : 1, nx = Math.sin(p.h) * bend, ny = -Math.cos(p.h) * bend; if (Math.abs(p.x + nx * 84 - 256) < 76 || Math.abs(p.y + ny * 84 - 256) < 76) continue;      /* never in a spine road */ o.push({ x: p.x + nx * 84, y: p.y + ny * 84, rx: p.x, ry: p.y }); } return o; };
  LAB.ribs = function () { var o = []; for (var i = 0; i < 8; i++) { var a = (i + 0.5) / 8 * TAU; o.push([LAB.DOME.x + Math.cos(a) * LAB.DOME.r, LAB.DOME.y + Math.sin(a) * LAB.DOME.r]); } return o; };
  function holoMat() { if (B._holo && !B._holo.isDisposed) return B._holo; var m = B._holo = new BABYLON.StandardMaterial('labHolo', PC3.scene); m.disableLighting = true; m.emissiveColor = new BABYLON.Color3(0.35, 1, 0.5); m.alpha = 0.72; m.backFaceCulling = true; return m; }
  B.labs = function (sc, K) {
    var S = new PC3.Soup(), M = lit(), out = [], i, k, a, sd, ST = '#c4cbda', DK = '#4b5068', GR = '#a8f03a';
    function flush(name) { out.push(S.mesh('lab2_' + name, M)); S = new PC3.Soup(); }
    function own(name, fn, x, y, z, mat) { var T = new PC3.Soup(); fn(T); var m = T.mesh('lab2_' + name, mat || M); m.position.set(x / U, y, -z / U); out.push(m); return m; }
    function glow(x, y, z, s, col, al) { var G = PC3.gfx && PC3.gfx.glow; if (G && G.add) G.add(x, y, z, s, PC3.GLOW.dot, col, al); }
    function bar(p, q, w, col) { var dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.sqrt(dx * dx + dy * dy + dz * dz); S.box(w, w, l, col, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [-Math.asin(dy / l), Math.atan2(dx, dz), 0]); }
    // ---- THE NOURISH-RAY on the reactor deck: the machine that buried the city in snacks ----
    var RX = LAB.RAY.x / U, RZ = -LAB.RAY.y / U, h0 = 1.5;
    S.cyl(7.2, 7.8, 0.6, 14, DK, [RX, h0 + 0.3, RZ]); S.cyl(6.4, 7.0, 0.35, 14, '#f2c33c', [RX, h0 + 0.75, RZ]); S.cyl(5.0, 6.0, 0.8, 14, ST, [RX, h0 + 1.25, RZ]);
    for (i = 0; i < 6; i++) { a = i / 6 * TAU; var px = RX + Math.cos(a) * 2.35, pz = RZ + Math.sin(a) * 2.35; S.box(0.5, 3.4, 0.7, i % 2 ? '#8f98b0' : ST, [px, h0 + 3.1, pz], [0, -a, 0]); S.box(0.54, 0.3, 0.74, '#f2c33c', [px, h0 + 2.4, pz], [0, -a, 0]); S.box(0.54, 0.3, 0.74, GR, [px, h0 + 4.3, pz], [0, -a, 0]); }
    S.cyl(5.6, 5.2, 0.7, 14, DK, [RX, h0 + 5.0, RZ]); S.cyl(4.4, 5.6, 0.5, 14, ST, [RX, h0 + 5.6, RZ]);
    for (i = 0; i < 4; i++) { a = (i + 0.5) / 4 * TAU; bar([RX + Math.cos(a) * 3.2, h0 + 1.0, RZ + Math.sin(a) * 3.2], [RX + Math.cos(a) * 6.4, h0 + 0.15, RZ + Math.sin(a) * 4.8], 0.36, '#e0703a'); }
    flush('ray');
    var gAt = function (x, z) { return PC3.groundU ? PC3.groundU(x, z) : 0; };      // v1.0.7 a glow adds the ground itself
    var core = own('core', function (T) { T.cyl(2.3, 2.3, 3.2, 12, '#b8ff4a', [0, 0, 0]); for (var q = 0; q < 4; q++) T.cyl(2.5, 2.5, 0.16, 12, '#f0ffc8', [0, -1.2 + q * 0.8, 0]); }, LAB.RAY.x, h0 + 3.1, LAB.RAY.y, PC3.gfx.models.mats.glow);
    core.pcTick = function (t) { var s = 1 + Math.sin(t * 5) * 0.05; core.scaling.set(s, 1, s); glow(RX, h0 + 3.1 - gAt(RX, RZ), RZ, 6 + Math.sin(t * 5), [0.6, 1, 0.25], 0.4); };
    var gun = own('gun', function (T) { T.ball(1.7, ST, [0, 0, 0]); T.cyl(1.5, 2.0, 3.0, 12, '#e2452e', [0, 1.6, 0]); T.cyl(2.5, 2.5, 0.35, 12, '#f2c33c', [0, 1.4, 0]); for (var q = 0; q < 4; q++) T.cyl(2.9 - q * 0.4, 2.9 - q * 0.4, 0.22, 14, q % 2 ? '#ffffff' : '#35c0ff', [0, 3.3 + q * 0.62, 0]); T.cyl(0.6, 1.1, 2.6, 10, DK, [0, 4.0, 0]); T.ball(0.62, GR, [0, 5.6, 0]); }, LAB.RAY.x, h0 + 6.5, LAB.RAY.y);
    gun.pcTick = function (t) { var y = t * 0.22, p = 0.98; gun.rotation.set(p, y, 0); var l = 5.8, tx = RX + Math.sin(y) * Math.sin(p) * l, tz = RZ + Math.cos(y) * Math.sin(p) * l, ty = h0 + 6.5 + Math.cos(p) * l, pu = (t * 0.6) % 1; glow(tx, ty - gAt(tx, tz), tz, 2.2 + Math.sin(t * 9) * 0.4, [0.6, 1, 0.3], 0.8); for (var n = 0; n < 5; n++) { var f = pu + n; glow(tx + Math.sin(y) * Math.sin(p) * f * 1.6, ty + Math.cos(p) * f * 1.6, tz + Math.cos(y) * Math.sin(p) * f * 1.6, 1.3 - n * 0.18, [0.7, 1, 0.4], 0.5 - n * 0.09); } };
    // ---- the hologram over the quad: a burger brought down to the right size, over and over ----
    var ho = own('holo', function (T) { T.cyl(3.4, 3.1, 0.6, 14, '#9ff0ff', [0, -0.9, 0]); T.cyl(3.6, 3.6, 0.4, 14, '#5ad8ff', [0, -0.3, 0]); T.cyl(3.7, 3.7, 0.16, 14, '#d8fbff', [0, 0.02, 0]); T.ball(1.75, '#9ff0ff', [0, 0.25, 0], [1, 0.62, 1]); for (var q = 0; q < 9; q++) T.box(0.2, 0.1, 0.12, '#ffffff', [Math.cos(q * 2.3) * (0.3 + (q % 3) * 0.4), 1.24 - (q % 3) * 0.16, Math.sin(q * 2.3) * (0.3 + (q % 3) * 0.4)]); }, 256, 5.4, 130, holoMat());
    ho.pcTick = function (t) { var c = (t * 0.22) % 1, s = c < 0.4 ? 1.25 : c < 0.55 ? 1.25 - (c - 0.4) / 0.15 * 0.8 : c < 0.9 ? 0.45 : 0.45 + (c - 0.9) / 0.1 * 0.8; ho.scaling.set(s, s, s); ho.rotation.y = t * 0.6; ho.position.y = 5.3 + Math.sin(t * 1.4) * 0.15; glow(256 / U, 3.4, -130 / U, 3.4, [0.3, 1, 0.45], 0.3); };
    // ---- THE GOO WORKS: the pump in the vat, pouring from four spouts, bubbles ----
    var VX = LAB.VAT.x / U, VZ = -LAB.VAT.y / U; S.cyl(1.7, 2.1, 4.6, 12, ST, [VX, 2.1, VZ]); S.cyl(2.4, 2.4, 0.4, 12, '#b45ce8', [VX, 3.2, VZ]); S.cyl(3.0, 2.2, 0.8, 12, DK, [VX, 4.7, VZ]); S.cyl(0.5, 2.6, 1.0, 12, '#b45ce8', [VX, 5.6, VZ]); S.ball(0.36, '#ff5a5a', [VX, 6.3, VZ]);
    for (i = 0; i < 4; i++) { a = i / 4 * TAU + 0.4; var c4 = Math.cos(a), s4 = Math.sin(a); bar([VX + c4 * 1.0, 4.4, VZ + s4 * 1.0], [VX + c4 * 3.1, 4.7, VZ + s4 * 3.1], 0.62, '#8f98b0'); S.cyl(0.85, 0.7, 0.6, 8, DK, [VX + c4 * 3.3, 4.45, VZ + s4 * 3.3]); S.cyl(0.42, 0.75, 4.4, 8, '#a44ae0', [VX + c4 * 3.3, 2.1, VZ + s4 * 3.3]); S.cyl(1.7, 1.9, 0.1, 10, '#c98af4', [VX + c4 * 3.3, 0.1, VZ + s4 * 3.3]); }
    flush('pump');
    var bub = []; for (i = 0; i < 6; i++) bub.push(own('bub' + i, function (T) { T.ball(0.55, i % 2 ? '#c98af4' : '#a44ae0', [0, 0, 0]); T.ball(0.14, '#f4e2ff', [-0.2, 0.32, 0.25]); }, LAB.VAT.x, 0, LAB.VAT.y));
    bub[0].pcTick = function (t) { for (var n = 0; n < 6; n++) { var u = (t * 0.45 + n / 6) % 1, q = Math.floor(t * 0.45 + n / 6) * 7 + n, b = H(q, 1, 171) * TAU, r = 2.4 + H(q, 2, 171) * 3, s = u < 0.8 ? u / 0.8 : (1 - u) * 2; bub[n].position.set(VX + Math.cos(b) * r, 0.05 + u * 0.35, VZ + Math.sin(b) * r); bub[n].scaling.set(s, s * 0.9, s); } };
    // ---- THE SHRINK-RAY TEST: a donut the size of a truck, zapped down to a snack, and back ----
    var DM = LAB.DEMO, GN = LAB.GUN, gx = GN.x / U, gz = -GN.y / U; S.cyl(1.5, 1.8, 0.4, 10, DK, [gx, 0.4, gz]); S.cyl(0.5, 0.7, 1.4, 8, ST, [gx, 1.2, gz]); S.ball(0.75, '#e2452e', [gx, 2.3, gz]); S.cyl(0.7, 1.0, 1.7, 10, '#e2452e', [gx + 1.0, 2.3, gz], [0, 0, -Math.PI / 2]); for (i = 0; i < 3; i++) S.cyl(1.4 - i * 0.24, 1.4 - i * 0.24, 0.16, 12, i % 2 ? '#ffffff' : '#35c0ff', [gx + 1.5 + i * 0.36, 2.3, gz], [0, 0, -Math.PI / 2]); S.ball(0.28, GR, [gx + 2.7, 2.3, gz]);
    S.box(4.6, 0.3, 1.8, DK, [DM.x / U, 0.32, -DM.y / U]); S.box(4.7, 0.12, 1.9, '#f2c33c', [DM.x / U, 0.42, -DM.y / U]); flush('demo');
    var dn = own('demodonut', function (T) { for (var q = 0; q < 16; q++) { var g = q / 16 * TAU, cg = Math.cos(g) * 1.45, sg = Math.sin(g) * 1.45; T.box(1.05, 0.68, 0.8, '#d9a05a', [cg, sg + 2.0, 0], [0, 0, g]); T.box(0.9, 0.64, 1.1, '#ff8fc4', [cg * 0.985, sg * 0.985 + 2.0, 0], [0, 0, g]); if (q % 2) for (var f = -1; f <= 1; f += 2) T.box(0.34, 0.1, 0.1, ['#ffffff', '#35c0ff', '#ffd23c', '#8ad85a'][(q >> 1) % 4], [Math.cos(g + 0.15) * 1.45, Math.sin(g + 0.15) * 1.45 + 2.0, f * 0.57], [0, 0, q]); } }, DM.x, 0.48, DM.y);
    dn.pcTick = function (t) { var c = (t / 6) % 1, s = c < 0.3 ? 1 : c < 0.45 ? 1 - (c - 0.3) / 0.15 * 0.68 : c < 0.8 ? 0.32 : c < 0.92 ? 0.32 + (c - 0.8) / 0.12 * 0.68 : 1, zap = (c > 0.28 && c < 0.46) || (c > 0.79 && c < 0.93), col = c < 0.6 ? [0.5, 1, 0.3] : [1, 0.75, 0.25]; dn.scaling.set(s, s, s); if (zap) { var bx = gx + 2.8, ex = DM.x / U - 1.3 * s, by = 0.48 + 2 * s; for (var n = 0; n <= 14; n++) { var u = n / 14; glow(bx + (ex - bx) * u, 2.3 + (by - 2.3) * u + Math.sin(t * 40 + n * 2) * 0.1, gz, 0.9, col, 0.75); } glow(DM.x / U, by, -DM.y / U, 5 * s + 1, col, 0.35); } };
    // ---- THE WAREHOUSES' CONVEYOR BELTS: they carry the boxes, and you, and the snacks ----
    LAB.BELTS.forEach(function (b, n) { var xm = (b.x0 + b.x1) / 2, L = (b.x1 - b.x0) / U, z = -b.y / U; S.box(L, 0.1, 1.76, '#2f3346', [xm / U, 0.05, z]); for (sd = -1; sd <= 1; sd += 2) { S.box(L, 0.24, 0.2, '#f2c33c', [xm / U, 0.12, z + sd * 0.96]); [b.x0, b.x1].forEach(function (ex) { S.box(1.7, 2.6, 0.3, '#5a6480', [ex / U, 1.3, z + sd * 1.15]); }); } [b.x0, b.x1].forEach(function (ex) { S.box(1.8, 0.9, 2.7, '#7f8aa8', [ex / U, 2.8, z]); S.box(1.86, 0.2, 2.76, '#f2c33c', [ex / U, 2.4, z]); S.box(0.3, 0.3, 0.3, n ? '#ff5a5a' : GR, [ex / U, 3.4, z]); for (k = 0; k < 4; k++) S.box(0.08, 1.1, 0.5, k % 2 ? '#3a3f55' : '#4b5068', [ex / U, 1.75, z - 0.8 + k * 0.53]); }); });
    flush('belts');
    LAB.BELTS.forEach(function (b, n) {
      var L = (b.x1 - b.x0) / U, NC = 19, ch = own('chev' + n, function (T) { for (var q = 0; q < NC; q++) for (var f = -1; f <= 1; f += 2) T.box(0.16, 0.03, 0.86, '#7f8aa8', [-L / 2 + (q + 0.5) * L / NC, 0.115, f * 0.36], [0, f * b.d * 0.6, 0]); }, (b.x0 + b.x1) / 2, 0, b.y), bx = [], SPD = 78, gap = L / NC * U;
      for (var q = 0; q < 6; q++) bx.push(own('box' + n + '_' + q, function (T) { var c = ['#c98f52', '#e2452e', '#35a0e0'][(q + n) % 3]; T.box(1.0, 0.8, 1.0, c, [0, 0.52, 0]); T.box(0.24, 0.82, 1.02, '#fff0d0', [0, 0.52, 0]); T.box(0.5, 0.3, 1.04, '#ffffff', [0, 0.5, 0]); T.box(0.28, 0.16, 1.06, ['#ffd23c', '#ff8fc4', '#8ad85a'][q % 3], [0, 0.5, 0]); }, b.x0, 0, b.y));
      ch.pcTick = function (t, dt) {
        ch.position.x = ((b.x0 + b.x1) / 2 + b.d * ((t * SPD) % gap - gap / 2)) / U;
        for (var w = 0; w < 6; w++) { var u = ((t * SPD) / (b.x1 - b.x0) + w / 6) % 1; bx[w].position.x = (b.d > 0 ? b.x0 + u * (b.x1 - b.x0) : b.x1 - u * (b.x1 - b.x0)) / U; }
        var R = PC3.game; if (!R || R.state !== 'play' || R.stageId !== 'labs' || !dt) return; dt = Math.min(0.05, dt);
        if (Math.abs(R.py - b.y) < 30 && R.px > b.x0 + 30 && R.px < b.x1 - 30 && R.alt < 0.35) R.px += b.d * SPD * dt;
        for (var e = 0; e < R.enemies.length; e++) { var E = R.enemies[e]; if (!E.dead && !E.boss && !(E.spawnT > 0) && E.beh !== 'fly' && Math.abs(E.y - b.y) < 30 && E.x > b.x0 + 30 && E.x < b.x1 - 30) E.x += b.d * SPD * dt; }
      };
    });
    // ---- THE BIO DOME over the MUTANT TREE ----
    var DO = LAB.DOME, dx = DO.x / U, dz = -DO.y / U, dr = DO.r / U, HT = 9.2;
    LAB.ribs().forEach(function (p, n) { var an = Math.atan2(p[1] - DO.y, p[0] - DO.x), pr = null; for (var q = 0; q <= 7; q++) { var e = q / 7 * 1.45, c = Math.cos(e) * dr, pt = [dx + Math.cos(an) * c, 0.1 + Math.sin(e) * HT, dz - Math.sin(an) * c]; if (pr) bar(pr, pt, 0.2, '#e8f2ff'); pr = pt; } S.box(0.7, 0.8, 0.7, DK, [p[0] / U, 0.4, -p[1] / U]); });
    [0.45, 0.85, 1.2].forEach(function (e, n) { var c = Math.cos(e) * dr, y = 0.1 + Math.sin(e) * HT; for (var q = 0; q < 16; q++) { var a0 = q / 16 * TAU, a1 = (q + 1) / 16 * TAU; bar([dx + Math.cos(a0) * c, y, dz + Math.sin(a0) * c], [dx + Math.cos(a1) * c, y, dz + Math.sin(a1) * c], 0.15, n ? '#9ae8ff' : '#e8f2ff'); } }); S.cyl(0.8, 1.6, 0.5, 8, GR, [dx, HT + 0.1, dz]); flush('dome');
    var TW = '#6a4a86', tp = [[0, 0, 0], [0.25, 1.5, 0.1], [-0.15, 3.0, -0.15], [0.3, 4.3, 0.15]]; for (i = 0; i < 3; i++) { S.cyl(1.5 - i * 0.35, 1.9 - i * 0.4, 1.7, 8, i % 2 ? '#7a5898' : TW, [dx + (tp[i][0] + tp[i + 1][0]) / 2, (tp[i][1] + tp[i + 1][1]) / 2 + 0.05, dz + (tp[i][2] + tp[i + 1][2]) / 2], [0, i, (tp[i][0] - tp[i + 1][0]) * 0.55]); } for (i = 0; i < 6; i++) { a = i / 6 * TAU; bar([dx + Math.cos(a) * 0.6, 0.6, dz + Math.sin(a) * 0.6], [dx + Math.cos(a) * 2.2, 0.0, dz + Math.sin(a) * 2.2], 0.42, TW); }
    [[0, 6.2, 0, 2.0], [1.7, 5.3, 0.6, 1.3], [-1.7, 5.5, -0.3, 1.4], [0.3, 5.2, -1.6, 1.3], [-0.4, 5.0, 1.6, 1.25]].forEach(function (q, n) { S.ball(q[3], ['#3fae6a', '#57c878', '#2f945a'][n % 3], [dx + q[0], q[1], dz + q[2]], [1.15, 0.85, 1.15]); }); for (i = 0; i < 9; i++) { a = i * 2.2; S.cyl(0.05, 0.05, 0.7, 4, TW, [dx + Math.cos(a) * 2.0, 4.5 - (i % 3) * 0.3, dz + Math.sin(a) * 2.0]); }
    flush('mutant');
    var fr = own('fruit', function (T) { for (var q = 0; q < 9; q++) { var b = q * 2.2, y = 4.0 - (q % 3) * 0.3; T.ball(0.4, q % 3 ? '#d86aff' : '#8aff5a', [Math.cos(b) * 2.0, y, Math.sin(b) * 2.0], [1, 1.25, 1]); } }, DO.x, 0, DO.y, PC3.gfx.models.mats.glow); fr.pcTick = function (t) { fr.rotation.y = Math.sin(t * 0.5) * 0.04; glow(dx, 3.7, dz, 6 + Math.sin(t * 2), [0.8, 0.4, 1], 0.25); };
    // ---- THE COOLING TOWERS, steaming ----
    var steam = []; LAB.TOWERS.forEach(function (q, n) { var x = q.x / U, z = -q.y / U, pr = [5.0, 4.3, 3.7, 3.35, 3.3, 3.5, 3.8]; for (var s = 0; s < 6; s++) S.cyl(pr[s + 1] * 2, pr[s] * 2, 1.75, 16, s === 4 ? '#e2452e' : s % 2 ? '#c9c2b4' : '#d6d0c3', [x, 0.88 + s * 1.75, z]); S.cyl(7.8, 7.5, 0.3, 16, '#8f98b0', [x, 10.6, z]); S.cyl(6.6, 6.6, 0.1, 16, '#eef4fa', [x, 10.72, z]); S.box(1.6, 2.2, 0.5, DK, [x, 1.1, z + 5.0]); S.box(1.2, 1.8, 0.55, '#7f8aa8', [x, 0.95, z + 5.02]); for (var w = 0; w < 3; w++) S.box(0.3, 0.3, 0.3, '#ff5a5a', [x + Math.cos(w * 2.1) * 3.95, 10.9, z + Math.sin(w * 2.1) * 3.95]); flush('cool' + n); for (w = 0; w < 4; w++) steam.push([own('steam' + n + w, function (T) { T.ball(1.7, '#f4f8fc', [0, 0, 0], [1, 0.75, 1]); T.ball(1.1, '#e4ecf4', [1.0, 0.3, 0.3]); }, q.x, 11, q.y), x, z, w / 4 + n * 0.13]); });
    steam[0][0].pcTick = function (t) { steam.forEach(function (q) { var u = (t * 0.1 + q[3]) % 1, s = 0.6 + u * 1.2; if (u > 0.8) s *= (1 - u) * 5; q[0].position.set(q[1] + u * u * 3.4, 10.6 + u * 7, q[2]); q[0].scaling.set(s, s, s); q[0].rotation.y = t * 0.2 + q[3] * 9; }); };
    // ---- THE MONORAIL round the campus, over the service roads ----
    var L = LAB.rail(0).L, N = 96, Zr = LAB.RAIL.z; for (i = 0; i < N; i++) { var p0 = LAB.rail(i / N * L), p1 = LAB.rail((i + 1) / N * L), l = Math.sqrt((p1.x - p0.x) * (p1.x - p0.x) + (p1.y - p0.y) * (p1.y - p0.y)) / U + 0.05, yw = Math.atan2(p1.x - p0.x, -(p1.y - p0.y)); S.box(0.7, 0.5, l, i % 6 ? '#aab4cc' : '#35c0ff', [(p0.x + p1.x) / 2 / U, Zr, -(p0.y + p1.y) / 2 / U], [0, yw, 0]); if (i % 24 === 23) flush('rail' + (i / 24 | 0)); }
    LAB.pylons().forEach(function (p) { S.box(0.5, Zr - 0.4, 0.5, '#7f8aa8', [p.x / U, (Zr - 0.4) / 2, -p.y / U]); S.box(0.8, 0.4, 0.8, '#f2c33c', [p.x / U, 0.2, -p.y / U]); bar([p.x / U, Zr - 0.45, -p.y / U], [p.rx / U, Zr - 0.4, -p.ry / U], 0.4, '#7f8aa8'); }); flush('pylons');
    var cars = []; for (i = 0; i < 3; i++) cars.push(own('train' + i, function (T) { T.box(1.7, 1.5, 3.4, '#f2f6fc', [0, 1.0, 0]); T.box(1.74, 0.34, 3.44, '#e2452e', [0, 0.62, 0]); T.box(1.76, 0.56, 2.9, '#2f86c8', [0, 1.3, 0]); T.box(1.5, 0.2, 3.1, '#c4cbda', [0, 1.84, 0]); for (var q = -1; q <= 1; q += 2) T.box(0.24, 0.7, 2.6, '#7f8aa8', [q * 0.55, 0.0, 0]); if (!i) { T.box(1.5, 1.0, 0.7, '#f2f6fc', [0, 0.85, 1.9]); T.box(1.3, 0.5, 0.3, '#2f86c8', [0, 1.3, 2.05]); T.box(0.3, 0.2, 0.1, '#fff2a8', [-0.5, 0.7, 2.28]); T.box(0.3, 0.2, 0.1, '#fff2a8', [0.5, 0.7, 2.28]); } }, 256, Zr, -512)); 
    cars[0].pcTick = function (t) { for (var n = 0; n < 3; n++) { var p = LAB.rail(t * 190 - n * 118); cars[n].position.set(p.x / U, Zr + 0.2, -p.y / U); cars[n].rotation.y = p.yaw; } };
    out.forEach(function (m) { m.isPickable = false; if (m.pcTick) m.pcTick(0, 0); });
    return out;
  };
  // ======================= THE UNDERGROUND (v0.99.88): THE KINGDOM OF LEFTOVERS =============================
  // the one idea (DECISIONS F47): everything the city throws away lands down here, and the leftovers built a kingdom of it
  var UN = B.UNDER = {
    TOWN: { x: 256, y: 256, r: 452 }, HOUSES: ['carton', 'can', 'pizza', 'pot', 'carton', 'boot', 'can', 'pizza'],
    FALLS: [[-150, -1650], [880, -1650], [-350, -1050], [640, -1050]], RAIL: { y: -1000, x0: 1090, x1: 2500 },
    CANDY: { x: -1300, y: -1300 }, SHROOM: { x: -1300, y: 650 }, BOILER: { x: 1650, y: -100 }, TAP: { x: -1200, y: 1900 }, HEAP: { x: 1800, y: 1800 }, CRANE: { x: 2230, y: 2080 }, PLATE: { x: 256, y: 1792 },
    LIGHTS: [[256, 330], [-1000, -700], [-1500, 250], [1500, 330], [2050, -1350], [-800, 1500], [256, 1400], [1300, 1900], [256, -1250]],
    JUNK: [[20, 262, 'boot'], [75, 258, 'duck'], [128, 262, 'clock'], [200, 258, 'umbrella'], [255, 262, 'tv'], [315, 258, 'cup']],
  };
  UN.houses = function () { return UN.HOUSES.map(function (k, i) { var a = (22.5 + i * 45) * Math.PI / 180; return { k: k, x: UN.TOWN.x + Math.cos(a) * UN.TOWN.r, y: UN.TOWN.y + Math.sin(a) * UN.TOWN.r, a: a }; }); };
  UN.junk = function () { return UN.JUNK.map(function (j) { var a = j[0] * Math.PI / 180; return { k: j[2], x: UN.HEAP.x + Math.cos(a) * j[1], y: UN.HEAP.y + Math.sin(a) * j[1], a: a }; }); };
  function shaftMat() { if (B._shaft) return B._shaft; var m = B._shaft = new BABYLON.StandardMaterial('underShaft', PC3.scene); m.disableLighting = true; m.emissiveColor = new BABYLON.Color3(1, 0.93, 0.7); m.alpha = 0.1; m.backFaceCulling = false; m.disableDepthWrite = true; m.fogEnabled = false; return m; }
  B.under = function (sc, K) {
    var S = new PC3.Soup(), M = lit(), out = [], i, k, a, sd, T0 = UN.TOWN, CC = ['#ff5f7a', '#4fb8e8', '#ffc93c', '#8ad85a', '#c98af4'];
    function push(m, x, z, r) { if (r) seeThrough(m, x, z, r); out.push(m); return m; }
    function flush(name, x, y, r) { var m = push(S.mesh('und_' + name, M), x / U, -y / U, r); S = new PC3.Soup(); return m; }
    function own(name, fn, x, y, z, mat, r) { var T = new PC3.Soup(); fn(T); var m = T.mesh('und_' + name, mat || M); m.position.set(x / U, y, -z / U); return push(m, x / U, -z / U, r); }
    function glow(x, y, z, s, col, al) { var G = PC3.gfx && PC3.gfx.glow; if (G && G.add) G.add(x, y, z, s, PC3.GLOW.dot, col, al); }
    // the camera is in it, or it stands between the camera and you: see through it
    function seeThrough(m, x, z, r) { var old = m.pcTick; m.pcTick = function (t, dt) { if (old) old(t, dt); var cm = PC3.cam && PC3.cam.position, R = PC3.game, op = 1; if (cm && R && R.px !== undefined) { var ux = R.px / U - cm.x, uz = -R.py / U - cm.z, ul = Math.sqrt(ux * ux + uz * uz) || 1, vx = x - cm.x, vz = z - cm.z, va = (vx * ux + vz * uz) / ul; if (vx * vx + vz * vz < (r + 0.8) * (r + 0.8) || (va > 0 && va < ul && Math.abs(vx * uz - vz * ux) / ul < r + 0.3)) op = 0.25; } m.visibility += (op - m.visibility) * Math.min(1, (dt || 0.016) * 10); }; }
    function at(m, fn) { var see = m.pcTick; m.pcTick = function (t, dt) { fn(t, dt); if (see) see(t, dt); }; }
    // ---- LEFTOVER TOWN: eight houses made of the city's rubbish, doors to the well, windows lit ----
    var HS = {
      carton: function (T) { T.box(2.5, 3.0, 2.5, '#f4f2ea', [0, 1.5, 0]); T.box(2.54, 0.9, 2.54, '#4fa0e0', [0, 1.75, 0]); T.box(2.56, 0.12, 2.56, '#2f78b8', [0, 2.24, 0]); for (var q = -1; q <= 1; q += 2) T.box(2.5, 0.1, 1.75, q > 0 ? '#e6e2d6' : '#f4f2ea', [0, 3.52, q * 0.64], [q * 0.72, 0, 0]); for (q = 0; q < 4; q++) T.box(2.3, 0.3, 2.2 - q * 0.6, '#dcd8cc', [0, 3.1 + q * 0.26, 0]); T.box(2.5, 0.5, 0.16, '#d8453a', [0, 4.25, 0]); T.box(0.5, 0.5, 0.1, '#ffffff', [-0.7, 1.75, 1.27]); T.cyl(0.8, 0.8, 0.2, 10, '#d8453a', [0.7, 3.55, 0.85], [0.72, 0, 0]); face(T, 1.27, 2.55); },
      can: function (T) { T.cyl(2.7, 2.7, 2.7, 14, '#c4cad6', [0, 1.35, 0]); for (var q = 0; q < 4; q++) T.cyl(2.8, 2.8, 0.1, 14, '#9aa2b4', [0, 0.3 + q * 0.72, 0]); T.cyl(2.76, 2.76, 1.1, 14, '#d8453a', [0, 1.35, 0]); T.cyl(2.78, 2.78, 0.14, 14, '#ffd23c', [0, 1.9, 0]); T.cyl(2.78, 2.78, 0.14, 14, '#ffd23c', [0, 0.82, 0]); T.cyl(2.8, 2.8, 0.12, 14, '#dfe4ee', [0.35, 3.15, -0.35], [-0.35, 0, -0.35]); T.cyl(2.5, 2.5, 0.06, 14, '#6a4a3a', [0, 2.72, 0]); T.cyl(0.3, 0.34, 1.0, 8, '#7a8296', [-0.7, 3.3, 0.3]); face(T, 1.36, 2.3); },
      pizza: function (T) { T.box(3.4, 0.5, 3.0, '#d9a868', [0, 0.25, 0]); T.box(3.2, 1.9, 2.8, '#c99350', [0, 1.4, 0]); T.box(3.7, 0.2, 3.3, '#e8c088', [0, 2.45, 0], [0.12, 0, 0]); T.cyl(1.7, 1.7, 0.06, 14, '#d8453a', [0, 2.6, 0], [0.12, 0, 0]); for (var q = 0; q < 6; q++) T.cyl(0.3, 0.3, 0.08, 8, '#ffd23c', [Math.cos(q) * 0.55, 2.62 - Math.sin(q) * 0.06, Math.sin(q) * 0.55], [0.12, 0, 0]); T.box(0.7, 0.9, 0.7, '#b07a40', [1.0, 2.9, -0.8]); T.box(3.24, 0.14, 2.84, '#a87038', [0, 0.62, 0]); face(T, 1.42, 1.8); },
      pot: function (T) { T.ball(1.65, '#e06a4a', [0, 1.35, 0], [1, 0.86, 1]); T.cyl(2.5, 2.7, 0.24, 14, '#c0502f', [0, 2.35, 0]); T.ball(1.2, '#e8805f', [0, 2.5, 0], [1, 0.5, 1]); T.ball(0.3, '#ffd23c', [0, 3.25, 0]); T.cyl(0.36, 0.6, 1.5, 8, '#c0502f', [1.9, 1.75, 0], [0, 0, -0.75]); T.torus(1.5, 0.26, 10, '#c0502f', [-1.7, 1.5, 0], [Math.PI / 2, 0, 0]); T.cyl(2.2, 2.4, 0.3, 12, '#8f3f28', [0, 0.15, 0]); for (var q = 0; q < 7; q++) T.ball(0.2, '#fff0d8', [Math.cos(q * 0.9) * 1.62, 1.75, Math.sin(q * 0.9) * 1.62]); face(T, 1.62, 1.75); },
      boot: function (T) { T.box(2.0, 3.2, 2.0, '#a8683a', [0, 2.0, -0.4]); T.box(2.1, 1.2, 3.6, '#a8683a', [0, 0.9, 0.3]); T.ball(1.0, '#b87848', [0, 1.1, 1.7], [1.05, 0.72, 0.8]); T.box(2.3, 0.4, 4.2, '#4a3428', [0, 0.2, 0.4]); T.box(2.2, 0.4, 2.2, '#c98a58', [0, 3.7, -0.4]); for (var q = 0; q < 4; q++) T.box(1.3, 0.12, 0.1, '#ffe9b0', [0, 1.75 + q * 0.42, 0.63]); T.cyl(0, 2.7, 1.4, 4, '#5f8f4a', [0, 4.5, -0.4], [0, Math.PI / 4, 0]); T.box(0.5, 0.7, 0.1, '#ffe08a', [0, 3.0, 0.62]); T.box(0.8, 1.2, 0.1, '#6e3f22', [0, 0.95, 2.46]); },
    };
    function face(T, z, y) { T.box(0.9, 1.4, 0.12, '#6e3f22', [0, 0.7, z]); T.box(0.7, 1.2, 0.14, '#8a5230', [0, 0.65, z + 0.02]); T.box(0.12, 0.12, 0.18, '#ffd23c', [0.24, 0.68, z + 0.04]); for (var q = -1; q <= 1; q += 2) { T.box(0.56, 0.56, 0.12, '#5a3a2a', [q * 0.86, Math.min(y, 1.8), z - 0.04]); T.box(0.42, 0.42, 0.14, '#ffe08a', [q * 0.86, Math.min(y, 1.8), z - 0.02]); } }
    UN.houses().forEach(function (h, n) { var m = own('house' + n, HS[h.k], h.x, 0, h.y, null, 1.9); m.rotation.y = Math.atan2(-Math.cos(h.a), Math.sin(h.a)); });
    // strings of bottle-cap bunting and bulbs, house to house
    for (i = 0; i < 8; i++) { var a0 = (22.5 + i * 45) * Math.PI / 180, a1 = a0 + Math.PI / 4; for (k = 1; k < 12; k++) { var f = k / 12, bx = T0.x + (Math.cos(a0) * (1 - f) + Math.cos(a1) * f) * 400, by = T0.y + (Math.sin(a0) * (1 - f) + Math.sin(a1) * f) * 400, sag = 5.7 - Math.sin(f * Math.PI) * 0.9, ya = Math.atan2(Math.sin(a1) - Math.sin(a0), Math.cos(a1) - Math.cos(a0)); S.box(0.8, 0.04, 0.04, '#3a3350', [bx / U, sag, -by / U], [0, ya, 0]); if (k % 2) S.ball(0.17, '#ffe9a0', [bx / U, sag - 0.22, -by / U]); else S.cyl(0.38, 0.38, 0.1, 8, CC[(i + k) % 5], [bx / U, sag - 0.28, -by / U], [Math.PI / 2, ya, 0]); } } flush('bunting');
    at(out[0], function (t) { for (var q = 0; q < 8; q++) { var b = (q * 45) * Math.PI / 180; glow((T0.x + Math.cos(b) * 375) / U, 4.8, -(T0.y + Math.sin(b) * 375) / U, 2.6 + Math.sin(t * 2 + q) * 0.2, [1, 0.8, 0.4], 0.35); } });
    // ---- LIGHT from the street above, through nine manhole grates ----
    UN.LIGHTS.forEach(function (l, n) { var x = l[0] / U, z = -l[1] / U; S.cyl(3.4, 3.4, 0.3, 14, '#4a4468', [x, 14.2, z]); S.cyl(2.8, 2.8, 0.34, 14, '#fff6d0', [x, 14.1, z]); for (var q = -2; q <= 2; q++) S.box(0.22, 0.4, 2.8 - Math.abs(q) * 0.5, '#4a4468', [x + q * 0.52, 14.0, z]); own('shaft' + n, function (T) { T.cyl(2.7, 6.2, 14.0, 14, '#ffffff', [0, 7.0, 0]); }, l[0], 0.05, l[1], shaftMat()); }); flush('grates');
    // stone teeth hanging out of the dark, each its own spot (seeded by the map)
    for (i = 0; i < 44; i++) { var tx = -1950 + H(i, 1, 181) * 4400, ty = -1950 + H(i, 2, 181) * 4400, th = 2.5 + H(i, 3, 181) * 4.5, tr = 0.7 + H(i, 4, 181) * 0.9; S.cyl(tr * 2, 0.1, th, 7, ['#6c6488', '#7a7296', '#5c547a'][i % 3], [tx / U, 14.5 - th / 2, -ty / U], [0, i, 0]); if (i % 3 === 0) S.cyl(tr * 1.1, 0.05, th * 0.6, 6, '#7a7296', [tx / U + tr, 14.6 - th * 0.3, -ty / U + 0.3]); if (i % 11 === 10) flush('teeth' + (i / 11 | 0)); } 
    // ---- THE BIG DRAINS: pipes out of the ceiling, slime pouring into the canals ----
    UN.FALLS.forEach(function (q) { var x = q[0] / U, z = -q[1] / U; S.cyl(2.6, 2.6, 8.4, 12, '#8b879f', [x, 10.4, z]); S.cyl(3.0, 3.0, 0.6, 12, '#6d6a8e', [x, 6.4, z]); S.cyl(3.0, 3.0, 0.5, 12, '#6d6a8e', [x, 9.4, z]); S.cyl(2.1, 2.1, 0.1, 12, '#2c2744', [x, 6.08, z]); S.cyl(1.7, 1.3, 6.2, 10, '#7fd04a', [x, 3.1, z]); S.cyl(0.5, 0.4, 6.2, 6, '#c4ff7a', [x + 0.55, 3.1, z + 0.45]); S.cyl(2.7, 3.2, 0.24, 12, '#b4f06a', [x, 0.16, z]); for (var e = 0; e < 7; e++) S.ball(0.36, e % 2 ? '#c4ff7a' : '#8fe04a', [x + Math.cos(e * 0.9) * 1.3, 0.22, z + Math.sin(e * 0.9) * 1.0], [1, 0.6, 1]); }); flush('falls');
    var fb = []; for (i = 0; i < 8; i++) fb.push(own('drop' + i, function (T) { [['#ff8a5a', '#ffd23c', '#e86a8a', '#f4e2c0'][i % 4]].forEach(function (c) { if (i % 2) T.ball(0.4, c, [0, 0, 0], [1.2, 0.8, 1]); else { T.box(0.7, 0.5, 0.6, c, [0, 0, 0]); T.box(0.72, 0.14, 0.62, '#ffffff', [0, 0.05, 0]); } }); }, 0, 0, 0));
    at(fb[0], function (t) { for (var q = 0; q < 8; q++) { var u = (t * 0.42 + q * 0.37) % 1, F = UN.FALLS[q % 4]; fb[q].position.set(F[0] / U + Math.sin(q * 2.1) * 0.5, 6 - u * u * 6, -F[1] / U + 0.75); fb[q].rotation.set(t * 3 + q, q, 0); } for (q = 0; q < 4; q++) glow(UN.FALLS[q][0] / U, 0.6, -UN.FALLS[q][1] / U, 4, [0.6, 1, 0.3], 0.3); });
    // ---- THE LEFTOVER EXPRESS: a sardine-tin train on the lost subway's near line ----
    var RL = UN.RAIL; [RL.x0, RL.x1].forEach(function (x, n) { var X = x / U, Z = -RL.y / U; S.box(1.6, 4.0, 1.0, '#8a7f98', [X, 2.0, Z + 1.75]); S.box(1.6, 4.0, 1.0, '#8a7f98', [X, 2.0, Z - 1.75]); S.box(1.7, 1.0, 4.6, '#9a8fa8', [X, 4.3, Z]); S.box(1.76, 0.3, 4.7, '#ffd23c', [X, 3.9, Z]); S.box(0.5, 3.6, 2.6, '#1c1830', [X + (n ? 0.5 : -0.5), 1.8, Z]); S.ball(0.26, '#ff5a5a', [X + (n ? -0.9 : 0.9), 4.3, Z + 1.0]); S.ball(0.26, '#ffd23c', [X + (n ? -0.9 : 0.9), 4.3, Z - 1.0]); }); flush('tunnels');
    var tr = []; for (i = 0; i < 3; i++) tr.push(own('train' + i, function (T) { var c = ['#e2452e', '#4fb8e8', '#ffc93c'][i]; T.box(3.2, 0.2, 1.7, '#3a3550', [0, 0.45, 0]); T.box(3.1, 0.9, 1.7, c, [0, 0.95, 0]); T.box(3.14, 0.24, 1.74, '#dfe4ee', [0, 1.45, 0]); T.box(2.7, 0.12, 1.3, '#6a4a3a', [0, 1.5, 0]); for (var q = -1; q <= 1; q += 2) for (var w = -1; w <= 1; w += 2) T.cyl(0.6, 0.6, 0.2, 9, '#c9a45a', [q * 1.0, 0.3, w * 0.85], [Math.PI / 2, 0, 0]); if (!i) { T.box(1.0, 1.3, 1.5, '#dfe4ee', [-0.9, 2.0, 0]); T.box(1.2, 0.16, 1.8, '#e2452e', [-0.9, 2.7, 0]); T.cyl(0.6, 0.4, 0.8, 8, '#3a3550', [0.8, 1.9, 0]); T.ball(0.3, '#fff2a8', [1.65, 1.05, 0]); } else for (q = 0; q < 5; q++) T.ball(0.42, ['#c98f52', '#8ad85a', '#ff8fb4', '#e2452e', '#f4e2c0'][(q + i) % 5], [-0.9 + q * 0.45, 1.65 + (q % 2) * 0.2, (q % 2 ? 0.25 : -0.25)], [1, 0.8, 1]); }, 0, 0, RL.y));
    UN.train = { x: 0, on: false, m: tr };
    at(tr[0], function (t, dt) {
      var P = 15, u = (t % P) / P, dir = Math.floor(t / P) % 2 ? -1 : 1, L = RL.x1 - RL.x0, run = 0.5, on = u < run, R = PC3.game, x = dir > 0 ? RL.x0 + u / run * (L + 260) - 130 : RL.x1 - u / run * (L + 260) + 130; UN.train.x = x; UN.train.on = on; UN.train.dir = dir;
      for (var q = 0; q < 3; q++) { var cx = x - dir * q * 112, vis = on && cx > RL.x0 + 20 && cx < RL.x1 - 20; tr[q].setEnabled(vis); tr[q].position.set(cx / U, Math.abs(Math.sin(t * 14 + q)) * 0.03, -RL.y / U); tr[q].rotation.y = dir > 0 ? 0 : Math.PI; }
      if (u > 0.88 || on) { var bl = Math.sin(t * 12) > 0; glow((RL.x0) / U + 0.9, 4.3, -RL.y / U + (bl ? 1 : -1), 1.8, bl ? [1, 0.3, 0.3] : [1, 0.8, 0.3], 0.9); glow((RL.x1) / U - 0.9, 4.3, -RL.y / U + (bl ? 1 : -1), 1.8, bl ? [1, 0.3, 0.3] : [1, 0.8, 0.3], 0.9); }
      if (!R || R.state !== 'play' || R.stageId !== 'under' || !dt || !on) return;
      if (u < 0.02 && !(UN.train.tt > t)) { UN.train.tt = t + 3; R.esfx('partyhorn', x, RL.y); }
      for (q = 0; q < 3; q++) { cx = x - dir * q * 112; if (cx < RL.x0 || cx > RL.x1) continue; if (Math.abs(R.px - cx) < 58 && Math.abs(R.py - RL.y) < 34 && R.alt < 1.6) { var s = R.py >= RL.y ? 1 : -1; R.py = RL.y + s * 36; R.kvy += s * 260; if (!(UN.train.bt > t)) { UN.train.bt = t + 1; R.shake = Math.max(R.shake, 0.25); R.esfx('w_skillet', R.px, R.py); } }
        for (var n = 0; n < R.enemies.length; n++) { var e = R.enemies[n]; if (e.dead || e.boss || e.mini || e.mech || e.spawnT > 0 || (e.trkT || 0) > R.t) continue; if (Math.abs(e.x - cx) < 60 && Math.abs(e.y - RL.y) < 32 + e.r * 0.4) { e.trkT = R.t + 0.6; R.cityHit(e, e.maxHp * (e.giant || e.piggy ? 0.05 : e.elite ? 0.2 : 0.8), dir, e.y >= RL.y ? 1 : -1);      /* v1.0.2 not two bumps for a GIANT; never counted as your damage */  } } }
    });
    // ---- THE ROCK CANDY MINE: a mountain of sugar crystal, the winding wheel over it ----
    var CX = UN.CANDY.x / U, CZ = -UN.CANDY.y / U; S.cyl(5.2, 6.4, 0.9, 9, '#5f5880', [CX, 0.45, CZ]); [[0, 0, 7.4, 1.5, 0, 0], [1.4, 0.4, 5.0, 1.1, 0.05, -0.32], [-1.3, 0.5, 5.4, 1.15, 0.1, 0.3], [0.4, -1.4, 4.4, 1.0, -0.34, -0.1], [-0.6, 1.5, 4.0, 1.0, 0.36, 0.12], [2.2, -0.7, 3.0, 0.8, -0.2, -0.55], [-2.2, -0.6, 3.2, 0.8, -0.15, 0.55]].forEach(function (c, n) { var col = ['#8fe8ff', '#ff9ed4', '#c98af4', '#ffd27a', '#9af0b0'][n % 5], l2 = ['#d8f8ff', '#ffd4ec', '#e6ccff', '#fff0c8', '#d4ffe0'][n % 5]; S.cyl(c[3] * 1.7, c[3] * 2, c[2] * 0.72, 6, col, [CX + c[0] - c[5] * c[2] * 0.36, 0.7 + c[2] * 0.36, CZ + c[1] + c[4] * c[2] * 0.36], [c[4], 0, c[5]]); S.cyl(0, c[3] * 1.7, c[2] * 0.28, 6, l2, [CX + c[0] - c[5] * c[2] * 0.86, 0.7 + c[2] * 0.86, CZ + c[1] + c[4] * c[2] * 0.86], [c[4], 0, c[5]]); }); flush('candy', UN.CANDY.x, UN.CANDY.y, 3.0);
    at(out[out.length - 1], function (t) { glow(CX, 3.2, CZ, 10 + Math.sin(t * 1.5), [0.6, 0.85, 1], 0.3); });
    var MX = CX + 5.6, MZ = CZ - 1.0; for (sd = -1; sd <= 1; sd += 2) for (k = -1; k <= 1; k += 2) S.box(0.28, 7.2, 0.28, '#8a5f3a', [MX + sd * 1.0, 3.5, MZ + k * 1.0], [-k * 0.1, 0, sd * 0.1]); for (k = 0; k < 3; k++) { S.box(2.4 - k * 0.3, 0.2, 0.2, '#6e4a2e', [MX, 1.8 + k * 1.9, MZ + 1.0 - k * 0.16]); S.box(2.4 - k * 0.3, 0.2, 0.2, '#6e4a2e', [MX, 1.8 + k * 1.9, MZ - 1.0 + k * 0.16]); } S.box(1.9, 0.24, 1.9, '#8a5f3a', [MX, 7.0, MZ]); S.box(2.4, 0.16, 2.6, '#c0502f', [MX, 9.0, MZ], [0.1, 0, 0]); S.box(0.06, 5.6, 0.06, '#3a3350', [MX, 4.4, MZ]); flush('mine', UN.CANDY.x + 5.6 * U, UN.CANDY.y + U, 1.6);
    var wh = own('wheel', function (T) { T.torus(2.3, 0.26, 14, '#c9a45a', [0, 0, 0], [0, 0, Math.PI / 2]); for (var q = 0; q < 6; q++) T.box(0.12, 1.1, 0.12, '#c9a45a', [0, Math.cos(q * 1.047) * 0.55, Math.sin(q * 1.047) * 0.55], [q * 1.047, 0, 0]); T.cyl(0.4, 0.4, 0.6, 8, '#6e4a2e', [0, 0, 0], [0, 0, Math.PI / 2]); }, UN.CANDY.x + 5.6 * U, 8.1, UN.CANDY.y + U); at(wh, function (t) { wh.rotation.x = Math.sin(t * 0.5) * 5; });
    var bk = own('bucket', function (T) { T.cyl(1.1, 0.8, 0.9, 8, '#8a8fa4', [0, 0, 0]); for (var q = 0; q < 4; q++) T.ball(0.3, ['#8fe8ff', '#ff9ed4', '#ffd27a', '#c98af4'][q], [Math.cos(q * 1.6) * 0.26, 0.5, Math.sin(q * 1.6) * 0.26]); }, UN.CANDY.x + 5.6 * U, 3, UN.CANDY.y + U); at(bk, function (t) { bk.position.y = 3.2 + Math.sin(t * 0.5) * 2.4; });
    // ---- THE MUSHROOM INN: the giant toadstool on its mound, somebody lives in it ----
    var SX = UN.SHROOM.x / U, SZ = -UN.SHROOM.y / U, sh = K.M.h(UN.SHROOM.x, UN.SHROOM.y); S.cyl(2.1, 3.0, 4.6, 12, '#f2e8d8', [SX, sh + 2.3, SZ]); S.cyl(3.2, 2.6, 0.4, 12, '#e0d2c0', [SX, sh + 3.7, SZ]); S.box(1.1, 1.8, 0.3, '#6e3f22', [SX, sh + 0.9, SZ - 1.38], [0.1, 0, 0]); S.box(0.86, 1.5, 0.34, '#8a5230', [SX, sh + 0.8, SZ - 1.42], [0.1, 0, 0]); for (sd = -1; sd <= 1; sd += 2) S.cyl(0.8, 0.8, 0.3, 10, '#ffe08a', [SX + sd * 0.75, sh + 2.7, SZ - 1.02], [Math.PI / 2, -sd * 0.5, 0]); S.cyl(8.2, 6.6, 0.5, 14, '#f7e0d0', [SX, sh + 4.75, SZ]); S.ball(4.3, '#e03f62', [SX, sh + 5.0, SZ], [1, 0.52, 1]); for (i = 0; i < 12; i++) { a = i * 2.4; var rr = 1.2 + (i % 4) * 0.85, yy = Math.sqrt(Math.max(0.02, 1 - Math.pow(rr / 4.3, 2))) * 2.24; S.ball(0.5 + (i % 3) * 0.12, '#fff2dc', [SX + Math.cos(a) * rr, sh + 5.05 + yy, SZ + Math.sin(a) * rr], [1, 0.45, 1]); } S.box(0.5, 1.4, 0.5, '#a8683a', [SX + 2.0, sh + 7.4, SZ]); flush('inn', UN.SHROOM.x, UN.SHROOM.y, 1.9);
    at(out[out.length - 1], function (t) { glow(SX, sh + 4.2, SZ, 9 + Math.sin(t * 1.3) * 0.6, [1, 0.5, 0.75], 0.28); });
    // ---- THE PIPE WORKS: the big boiler, its red wheel, pipes to every corner, steam ----
    var BX = UN.BOILER.x / U, BZ = -UN.BOILER.y / U; S.cyl(6.4, 6.8, 5.2, 14, '#b06a4a', [BX, 2.6, BZ]); for (k = 0; k < 4; k++) S.cyl(6.95 - k * 0.08, 6.95 - k * 0.08, 0.24, 14, '#7a4630', [BX, 0.4 + k * 1.55, BZ]); S.ball(3.2, '#c47a56', [BX, 5.2, BZ], [1, 0.45, 1]); S.cyl(1.4, 1.6, 2.2, 10, '#7a4630', [BX - 0.8, 7.3, BZ]); S.cyl(1.9, 1.9, 0.3, 10, '#b06a4a', [BX - 0.8, 8.4, BZ]); S.cyl(1.7, 1.7, 0.2, 14, '#f4f0e4', [BX + 1.9, 3.7, BZ - 2.85], [Math.PI / 2, -0.55, 0]); S.box(0.1, 0.7, 0.1, '#e2452e', [BX + 1.98, 3.85, BZ - 2.98], [0, 0, 0.6]); S.box(1.6, 1.0, 0.3, '#ff9a3c', [BX - 1.6, 1.1, BZ - 3.05], [0, 0.45, 0]); S.box(1.8, 0.2, 0.36, '#4a3428', [BX - 1.6, 1.7, BZ - 3.05], [0, 0.45, 0]); [[1, 0, 24], [-1, 0, 14], [0, 1, 11], [0, -1, 18]].forEach(function (d) { S.cyl(0.95, 0.95, d[2], 9, '#9a93ae', [BX + d[0] * (3 + d[2] / 2), 6.2, BZ + d[1] * (3 + d[2] / 2)], d[0] ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]); for (var q = 1; q < 4; q++) S.cyl(1.25, 1.25, 0.3, 9, '#6d6a8e', [BX + d[0] * (3 + d[2] * q / 4), 6.2, BZ + d[1] * (3 + d[2] * q / 4)], d[0] ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]); }); flush('boiler', UN.BOILER.x, UN.BOILER.y, 3.5);
    var vw = own('valve', function (T) { T.torus(3.0, 0.36, 14, '#e2452e', [0, 0, 0], [Math.PI / 2, 0, 0]); for (var q = 0; q < 4; q++) T.box(0.26, 1.4, 0.2, '#e2452e', [Math.sin(q * 1.571) * 0.7, Math.cos(q * 1.571) * 0.7, 0], [0, 0, -q * 1.571]); T.cyl(0.7, 0.7, 0.5, 8, '#ffd23c', [0, 0, 0], [Math.PI / 2, 0, 0]); }, UN.BOILER.x - 34, 3.5, UN.BOILER.y + 3.75 * U); at(vw, function (t) { vw.rotation.z = Math.sin(t * 0.45) * 2.6; });
    var st = []; for (i = 0; i < 5; i++) st.push(own('puff' + i, function (T) { T.ball(0.9, '#e8e4f0', [0, 0, 0], [1, 0.8, 1]); T.ball(0.6, '#d8d2e4', [0.6, 0.2, 0.2]); }, UN.BOILER.x, 9, UN.BOILER.y)); at(st[0], function (t) { for (var q = 0; q < 5; q++) { var u = (t * 0.22 + q / 5) % 1, s = (0.5 + u * 1.3) * (u > 0.75 ? (1 - u) * 4 : 1); st[q].position.set(BX - 0.8 + Math.sin(u * 5 + q) * 0.5, 8.6 + u * 4.4, BZ); st[q].scaling.set(s, s, s); } });
    // ---- THE DRIP GROTTO: somebody upstairs left the tap on ----
    var TX = UN.TAP.x / U, TZ = -UN.TAP.y / U; S.cyl(1.5, 1.5, 7.8, 10, '#dfe6f2', [TX, 10.80, TZ - 2.4]); S.cyl(2.2, 2.2, 0.5, 10, '#aab4c8', [TX, 7.60, TZ - 2.4]); S.cyl(1.3, 1.3, 3.0, 10, '#dfe6f2', [TX, 6.80, TZ - 1.1], [Math.PI / 2, 0, 0]); S.cyl(1.2, 1.5, 1.6, 10, '#dfe6f2', [TX, 6.00, TZ + 0.2]); S.cyl(1.1, 1.3, 0.3, 10, '#8f98b0', [TX, 5.15, TZ + 0.2]); S.box(2.8, 0.36, 0.5, '#4fb8e8', [TX, 8.10, TZ - 0.9]); S.box(0.5, 0.36, 2.8, '#4fb8e8', [TX, 8.10, TZ - 0.9]); flush('tap');
    var dr = own('drip', function (T) { T.ball(0.5, '#8fe0ff', [0, 0, 0], [1, 1.15, 1]); T.cyl(0, 0.7, 0.7, 8, '#8fe0ff', [0, 0.6, 0]); T.ball(0.14, '#ffffff', [-0.18, 0.12, 0.34]); }, UN.TAP.x, 7.8, UN.TAP.y - 6), rg = own('ripple', function (T) { T.torus(2.0, 0.12, 18, '#d8f8ff', [0, 0, 0]); }, UN.TAP.x, 0.02, UN.TAP.y - 6); at(dr, function (t) { var u = (t * 0.45) % 1, hang = Math.min(1, u / 0.45), fall = Math.max(0, (u - 0.45) / 0.3), s = 0.3 + hang * 0.7; dr.scaling.set(s, s, s); dr.position.y = 4.8 - fall * fall * 4.8; dr.setEnabled(fall < 1); var w = Math.max(0, (u - 0.75) / 0.25); rg.setEnabled(w > 0); rg.scaling.set(0.4 + w * 2.4, 1, 0.4 + w * 2.4); if (w > 0) glow(TX, 0.3, TZ + 0.2, 2 + w * 3, [0.5, 0.9, 1], 0.6 * (1 - w)); });
    // ---- THE MOUNTAIN OF LOST THINGS and the claw that keeps adding to it ----
    var HX = UN.HEAP.x, HY = UN.HEAP.y, JC = ['#c9803a', '#7fb05a', '#d8453a', '#f2c33c', '#cfd4e8', '#4fa0e0', '#e86a8a']; for (i = 0; i < 74; i++) { a = i * 2.4; var jr = 128 + ((i * 37) % 100) / 100 * 190; if (Math.abs(Math.sin(a)) < 0.16) continue; var jx = HX + Math.cos(a) * jr, jy = HY + Math.sin(a) * jr, jh = K.M.h(jx, jy), js = 0.5 + H(i, 5, 183) * 0.8; if (i % 3) S.box(js * 1.2, js * 0.8, js, JC[i % 7], [jx / U, jh + js * 0.25, -jy / U], [H(i, 6, 183), i, H(i, 7, 183)]); else S.cyl(js * 0.8, js * 0.8, js * 1.3, 8, JC[i % 7], [jx / U, jh + js * 0.3, -jy / U], [1.2, i, H(i, 7, 183)]); } flush('junk');
    var JM = {
      boot: function (T) { T.box(1.3, 2.4, 1.3, '#7a4a8a', [0, 1.4, -0.5]); T.box(1.35, 1.0, 2.6, '#7a4a8a', [0, 0.6, 0.1]); T.box(1.45, 0.26, 2.9, '#ffd23c', [0, 0.13, 0.15]); T.box(1.42, 0.3, 1.42, '#ffd23c', [0, 2.5, -0.5]); },
      duck: function (T) { T.ball(1.2, '#ffd23c', [0, 0.9, 0], [1, 0.75, 1.25]); T.ball(0.8, '#ffd23c', [0, 2.1, 0.7]); T.box(0.6, 0.2, 0.6, '#ff8a2e', [0, 2.0, 1.5]); for (var q = -1; q <= 1; q += 2) T.ball(0.14, '#191627', [q * 0.36, 2.35, 1.34]); },
      clock: function (T) { T.cyl(2.8, 2.8, 0.6, 16, '#d8453a', [0, 1.5, 0], [Math.PI / 2, 0, 0]); T.cyl(2.3, 2.3, 0.66, 16, '#fff6e0', [0, 1.5, 0], [Math.PI / 2, 0, 0]); T.box(0.14, 0.9, 0.72, '#2b2e40', [0, 1.9, 0]); T.box(0.7, 0.14, 0.72, '#2b2e40', [0.3, 1.5, 0]); for (var q = -1; q <= 1; q += 2) T.ball(0.45, '#ffd23c', [q * 0.8, 3.05, 0]); },
      umbrella: function (T) { T.cyl(0.2, 3.8, 1.3, 8, '#4fa0e0', [0, 2.9, 0], [0.25, 0, 0]); T.cyl(0.14, 0.14, 3.2, 6, '#8a5f3a', [0, 1.5, 0.3], [0.25, 0, 0]); T.ball(0.2, '#ffd23c', [0, 3.7, -0.2]); },
      tv: function (T) { T.box(2.6, 2.0, 1.6, '#a8683a', [0, 1.1, 0], [0, 0, 0.12]); T.box(1.8, 1.4, 0.1, '#7fe0d8', [-0.25, 1.1, 0.82], [0, 0, 0.12]); T.box(0.3, 1.2, 0.1, '#5a3a2a', [0.95, 1.2, 0.82], [0, 0, 0.12]); for (var q = -1; q <= 1; q += 2) T.box(0.07, 1.4, 0.07, '#cfd4e8', [q * 0.4, 2.7, 0], [0, 0, -q * 0.5]); },
      cup: function (T) { T.cyl(2.2, 1.5, 2.8, 12, '#ffffff', [0, 1.4, 0], [0, 0, 0.3]); T.cyl(2.12, 1.75, 1.2, 12, '#e2452e', [-0.05, 1.45, 0], [0, 0, 0.3]); T.cyl(2.4, 2.4, 0.2, 12, '#dfe4ee', [-0.42, 2.75, 0], [0, 0, 0.3]); T.cyl(0.18, 0.18, 2.2, 6, '#ff5f7a', [-0.9, 3.6, 0], [0, 0, 0.45]); },
    };
    UN.junk().forEach(function (j, n) { var m = own('lost' + n, JM[j.k], j.x, K.M.h(j.x, j.y) - 0.15, j.y, null, 1.3); m.rotation.y = -j.a + Math.PI / 2; });
    var KX = UN.CRANE.x / U, KZ = -UN.CRANE.y / U; S.box(2.6, 0.5, 2.6, '#4a4468', [KX, 0.25, KZ]); S.box(0.9, 9.4, 0.9, '#f2a81e', [KX, 4.9, KZ]); for (k = 0; k < 6; k++) S.box(1.0, 0.16, 1.0, '#3a3350', [KX, 1.4 + k * 1.4, KZ]); flush('mast', UN.CRANE.x, UN.CRANE.y, 1.0);
    var arm = own('crane', function (T) { T.box(1.6, 1.3, 1.6, '#e2452e', [0, 0.2, 0]); T.box(1.0, 0.7, 0.1, '#8fd8ff', [0, 0.3, 0.82]); T.box(0.5, 0.5, 15.5, '#f2a81e', [0, 1.1, 5.4]); for (var q = 0; q < 8; q++) T.box(0.54, 0.54, 0.16, '#3a3350', [0, 1.1, -1.4 + q * 1.9]); T.box(1.3, 1.0, 1.2, '#4a4468', [0, 1.0, -2.6]); }, UN.CRANE.x, 9.7, UN.CRANE.y), claw = own('claw', function (T) { T.box(0.07, 6, 0.07, '#3a3350', [0, 3.6, 0]); T.cyl(1.0, 0.7, 0.6, 8, '#cfd4e8', [0, 0.5, 0]); for (var q = 0; q < 3; q++) T.box(0.2, 1.3, 0.2, '#aab4c8', [Math.sin(q * 2.09) * 0.7, -0.2, Math.cos(q * 2.09) * 0.7], [Math.cos(q * 2.09) * 0.4, 0, -Math.sin(q * 2.09) * 0.4]); T.box(0.9, 0.7, 0.8, '#ff8fb4', [0, -0.6, 0], [0.3, 0.4, 0]); }, UN.CRANE.x, 5, UN.CRANE.y);
    at(arm, function (t) { var y = 0.95 + Math.sin(t * 0.3) * 0.9 + Math.PI, l = 11.5; arm.rotation.y = y; claw.position.set(KX + Math.sin(y) * l, 5.6 + Math.sin(t * 0.75) * 1.2, KZ + Math.cos(y) * l); claw.rotation.y = y; });
    out.forEach(function (m) { m.isPickable = false; if (m.pcTick) m.pcTick(1, 0); });
    return out;
  };
  SB.candles = function () { var C = SB.CAKE, o = []; for (var i = 0; i < 7; i++) { var a = (i + 1) / 8 * TAU; o.push([C.x + Math.cos(a) * 166, C.y + Math.sin(a) * 166]); } return o; };
  SB.gifts = function () { return SB.GIFTS.map(function (g) { var a = g[0] * Math.PI / 180; return [256 + Math.cos(a) * g[1], 1900 + Math.sin(a) * g[1]]; }); };
})();
