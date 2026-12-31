// =====================================================================================
// SNOW CONE PEAK (v1.1.0, stage 7; Mark: "Go" to a seventh stage). The snowy mountain above the city where
// the frozen food went bad. A map-kit recipe (docs/MAP_DESIGN.md section 3g), its built landmarks and its models.
//          WEST                 CENTRE                 EAST
//  NORTH   THE FROZEN FALLS     THE GIANT SNOW CONE    THE SLED RUN
//          the blue raspberry   a snow hill of two     a loop of ice that carries
//          icefall + its pool   steps, the cone on top you, the ski jump inside
//  MIDDLE  THE SNOWY PINES      FROSTY SQUARE          THE ICE RINK
//          deep woods, THE      the ski village, THE   skating, the ice smoother,
//          GONDOLA overhead     COCOA MUG (fountain)   THE SCOOP SNOWMAN
//  SOUTH   IGLOO VILLAGE        THE SUNDAE BOWL        THE BIG FREEZER
//          sugar cube igloos    the king's arena       the freezer they all
//          round a frozen lake                         climbed out of
// The spine: packed snow paths from the square to all four sides. THE FROZEN RIVER runs from the falls' pool
// through the woods to the lake: ice is this stage's fast road (you glide: quicker, but slow to turn).
// Heights are THINGS: the snow hill's two steps, the ski jump's mound, the freezer's lid.
// =====================================================================================
(function () {
  'use strict';
  var U = 32, C = 512, TAU = Math.PI * 2, B = PC3.Builds, MK = PC3.ModelKit;
  function H(a, b, s) { return PC.hash01(a, b, s); }
  var mottle = MK.mottle, eyes = MK.eyes, grin = MK.grin, leg = MK.leg, arm = MK.arm;

  // ======================= THE PLACES (game px) ==========================================
  var PK = B.PEAK = {
    HILL: { x: 256, y: -1290, steps: [330, 214], d: 1.5, e: 12, st: { hw: 42, r0: 126, r1: 392, ns: true } },
    FALLS: { x: -1300, y: -1720, w: 760, d: 110 },
    POOL: { x: -1300, y: -1330, rx: 340, ry: 230 }, RINK: { x: 1792, y: 256, rx: 430, ry: 310 }, LAKE: { x: -1330, y: 1690, rx: 340, ry: 250 },
    RIVER: [[-1300, -1140], [-1430, -820], [-1590, -430], [-1540, -20], [-1400, 256], [-1470, 620], [-1610, 960], [-1480, 1280], [-1390, 1480]],
    SLED: { x: 1792, y: -1280, rx: 500, ry: 450, w: 88, spd: 330, MAX: 6, REST: 5 },
    JUMP: { x: 1792, y: -1290, r0: 100, r1: 300, h: 1.2 },
    MUG: { x: 256, y: 96 }, SQUARE: { x: 256, y: 256, r: 340 },
    LIFT: { a: [-1870, 830], b: [-640, -400], n: 4 },
    SNOWMAN: { x: 1792, y: -170 }, IGLOO: { x: -1290, y: 2190 },
    IGLOOS: [[-1800, 1330, '#ff8fc0'], [-1050, 1250, '#7fe0b0'], [-840, 1700, '#ffd23c'], [-1850, 2010, '#7fc8ff'], [-880, 2150, '#c99aff']],
    BOWL: { x: 256, y: 1792 }, FREEZER: { x: 1850, y: 1470, w: 560, h: 210, top: 2.7 },
  };
  function inE(q, x, y, pad) { var a = (x - q.x) / (q.rx + (pad || 0)), b = (y - q.y) / (q.ry + (pad || 0)); return a * a + b * b < 1; }
  PK.onIce = function (x, y, pad) { return inE(PK.POOL, x, y, pad) || inE(PK.RINK, x, y, pad) || inE(PK.LAKE, x, y, pad); };
  // where you are round the sled run: null, or { a: the angle, off: px from its middle line, tx, ty: which way it runs }
  PK.sledAt = function (x, y) {
    var Q = PK.SLED, a = Math.atan2((y - Q.y) / Q.ry, (x - Q.x) / Q.rx), cx = Q.x + Math.cos(a) * Q.rx, cy = Q.y + Math.sin(a) * Q.ry, tx = -Math.sin(a) * Q.rx, ty = Math.cos(a) * Q.ry, l = Math.sqrt(tx * tx + ty * ty) || 1;
    tx /= l; ty /= l; var off = (x - cx) * ty - (y - cy) * tx;
    return Math.abs(off) > Q.w / 2 || Math.abs(x - cx) + Math.abs(y - cy) > 160 ? null : { a: a, off: off, tx: tx, ty: ty };
  };

  // ======================= THE MODELS ====================================================
  var SM = MK.SIMPLE, SNOW = mottle('#eef6ff', 0.03), SNOW2 = mottle('#d3e4f6', 0.04), ICE = ['#8fdcff', '#b6ebff', '#6cc6f2'];
  // A SNOWY PINE: dark skirts of boughs with snow lying on each (0 = the classic, 1 = tall and heavy with snow, 2 = short, fat and blue)
  MK.TREEB.snowpine = function (S, v) {
    var G = [['#2a5f4c', '#33705a', '#3e8168', '#4a9276', '#58a384'], ['#27584e', '#2f675a', '#397868', '#468a76', '#549a84'], ['#3a6f8a', '#447f9b', '#5090ac', '#5fa2bd', '#70b3cc']][v], n = v === 1 ? 6 : v === 2 ? 4 : 5, st = v === 1 ? 0.5 : 0.46, w0 = v === 2 ? 1.05 : 0.92, y, w, r, b, a;
    S.cyl(0.2, 0.3, 0.9, 6, mottle('#5f4636', 0.08), [0, 0.42, 0]); S.cyl(1.1, 1.5, 0.14, 9, SNOW, [0, 0.05, 0]);
    for (r = 0; r < n; r++) {
      y = 0.78 + r * st; w = w0 * (1 - r / (n + 0.8));
      S.cyl(w * 0.66, w * 1.85, 0.4, 9, mottle(G[Math.min(4, r)], 0.1), [0, y, 0]);
      S.cyl(w * 0.5, w * (v === 1 ? 1.62 : 1.4), 0.2, 9, r % 2 ? SNOW : SNOW2, [0, y + 0.17, 0]);
      for (b = 0; b < 7; b++) { a = b / 7 * TAU + r * 0.45; S.box(w * 0.42, 0.1, 0.26, G[Math.min(4, r)], [Math.cos(a) * w * 0.88, y - 0.17, Math.sin(a) * w * 0.88], [0, -a, -0.3]); if ((b + r) % 2 || v === 1) S.box(w * 0.32, 0.07, 0.2, SNOW, [Math.cos(a) * w * 0.86, y - 0.1, Math.sin(a) * w * 0.86], [0, -a, -0.3]); }
    }
    S.cyl(0, 0.4, 0.55, 7, SNOW, [0, 0.78 + n * st + 0.06, 0]);
  };
  // the ski village: a timber house under a deep roof of snow (its door looks to +z)
  SM.chalet = function (S) {
    var W = mottle('#a86c3e', 0.08), W2 = '#8a5430', T = '#6b3f24', k, sd;
    S.box(4.2, 0.5, 3.4, mottle('#8f97ac', 0.08), [0, 0.25, 0]); S.box(4.0, 1.6, 3.2, W, [0, 1.2, 0]);
    for (k = 0; k < 4; k++) S.box(4.06, 0.07, 3.26, W2, [0, 0.68 + k * 0.38, 0]);
    for (sd = -1; sd <= 1; sd += 2) { for (k = -1; k <= 1; k += 2) S.box(0.24, 1.7, 0.24, T, [sd * 2.0, 1.2, k * 1.6]); S.box(0.7, 0.62, 0.1, '#ffe08a', [sd * 1.18, 1.3, 1.62]); S.box(0.84, 0.1, 0.16, SNOW, [sd * 1.18, 0.95, 1.66]); S.box(0.07, 0.62, 0.12, T, [sd * 1.18, 1.3, 1.63]); S.box(0.16, 0.66, 0.12, '#d9483a', [sd * 0.74, 1.3, 1.64]); S.box(0.16, 0.66, 0.12, '#d9483a', [sd * 1.62, 1.3, 1.64]); }
    S.box(0.86, 1.3, 0.12, '#c8452f', [0, 1.05, 1.62]); S.box(0.12, 0.12, 0.1, '#ffd23c', [0.26, 1.0, 1.7]); S.box(1.1, 0.12, 0.6, SNOW, [0, 0.52, 1.95]);
    for (k = 0; k < 5; k++) S.box(3.7 - k * 0.78, 0.28, 3.12, W, [0, 2.1 + k * 0.27, 0]);      // the gable
    S.box(0.6, 0.5, 0.1, '#ffe08a', [0, 2.45, 1.6]);
    for (sd = -1; sd <= 1; sd += 2) { S.box(2.95, 0.14, 4.1, T, [sd * 1.18, 2.72, 0], [0, 0, -sd * 0.6]); S.box(2.98, 0.32, 4.2, SNOW, [sd * 1.22, 2.93, 0], [0, 0, -sd * 0.6]); for (k = 0; k < 6; k++) S.cyl(0.13, 0, 0.32 + (k % 3) * 0.14, 5, '#c8f0ff', [sd * 2.36, 1.82 - (k % 3) * 0.05, -1.7 + k * 0.68]); }
    S.box(0.5, 0.3, 4.24, SNOW, [0, 3.72, 0]); S.box(0.56, 1.3, 0.56, '#b0564a', [1.15, 3.3, -0.7]); S.box(0.68, 0.2, 0.68, SNOW, [1.15, 4.0, -0.7]);
  };
  // giant ice pops somebody stuck in the snow
  SM.icepops = function (S) {
    [['#ff5a6a', '#ff8a94', -0.62, 0.12, -0.16], ['#ffb02e', '#ffd070', 0.66, -0.2, 0.2]].forEach(function (q, n) {
      var r = [0.1 * (n ? 1 : -1), n * 0.7, q[4]], sn = -Math.sin(q[4]), h = n ? 1.75 : 2.15;
      S.box(0.2, 1.0, 0.12, '#e8c890', [q[2], 0.4, q[3]], r); S.box(0.9, h, 0.42, mottle(q[0], 0.05), [q[2] + sn * (h / 2 + 0.4), 0.72 + h / 2, q[3]], r); S.cyl(0.9, 0.9, 0.42, 10, q[1], [q[2] + sn * (h + 0.4), 0.72 + h, q[3]], [Math.PI / 2, 0, r[2]]);
      for (var k = -1; k <= 1; k += 2) S.box(0.13, h * 0.72, 0.46, q[1], [q[2] + k * 0.2 + sn * (h / 2 + 0.4), 0.72 + h / 2, q[3]], r);
    });
    S.cyl(1.9, 2.5, 0.22, 10, SNOW, [0, 0.08, 0]);
  };
  // a stack of ice cubes as big as you
  SM.icecubes = function (S) {
    function cube(x, y, z, s, yw, c) { S.box(s, s, s, mottle(c, 0.05), [x, y + s / 2, z], [0, yw, 0]); S.box(s * 0.72, s * 0.72, s * 1.02, '#d6f5ff', [x, y + s / 2, z], [0, yw, 0]); S.box(s * 1.02, s * 0.72, s * 0.72, '#d6f5ff', [x, y + s / 2, z], [0, yw, 0]); S.box(s * 0.84, 0.05, s * 0.84, '#f4fcff', [x, y + s + 0.01, z], [0, yw, 0]); S.box(s * 0.5, s * 0.5, s * 1.04, ICE[1], [x, y + s / 2, z], [0, yw, 0]); }
    cube(-0.62, 0, 0.1, 1.15, 0.12, ICE[0]); cube(0.64, 0, -0.08, 1.1, -0.2, ICE[2]); cube(0.02, 1.14, 0, 1.05, 0.5, ICE[0]);
  };
  // a snowman made of three scoops, with a waffle cone hat (the rink's giant one is built from the same)
  function scoopman(S, k, x, y, z) {
    function P(a, b, c) { return [x + a * k, y + b * k, z + c * k]; }
    [[1.0, 0.72, '#fff3dc'], [0.76, 1.98, '#ffa6c8'], [0.56, 3.0, '#b4f0d0']].forEach(function (q) { S.ball(q[0] * k, mottle(q[2], 0.04), P(0, q[1], 0), [1, 0.92, 1]); for (var i = 0; i < 9; i++) { var a = i / 9 * TAU; S.ball(q[0] * 0.24 * k, q[2], P(Math.cos(a) * q[0] * 0.86, q[1] - q[0] * 0.5, Math.sin(a) * q[0] * 0.86), [1, 0.7, 1]); } });
    S.cyl(0, 0.74 * k, 1.2 * k, 10, mottle('#e0a458', 0.12), P(0, 3.95, 0)); S.cyl(0.86 * k, 0.9 * k, 0.12 * k, 10, '#c98a44', P(0, 3.4, 0));
    for (var sd = -1; sd <= 1; sd += 2) { S.ball(0.1 * k, '#2a1a22', P(sd * 0.2, 3.12, 0.5)); S.box(1.1 * k, 0.09 * k, 0.09 * k, '#6b3f24', P(sd * 1.12, 2.2, 0), [0, 0, sd * 0.5]); S.box(0.34 * k, 0.07 * k, 0.07 * k, '#6b3f24', P(sd * 1.55, 2.6, 0), [0, 0, -sd * 0.5]); }
    S.cyl(0, 0.16 * k, 0.6 * k, 7, '#ff8a3c', P(0, 2.98, 0.78), [Math.PI / 2, 0, 0]); for (var b = -2; b <= 2; b++) S.ball(0.045 * k, '#2a1a22', P(b * 0.12, 2.78 + b * b * 0.025, 0.53));
    for (b = 0; b < 3; b++) S.ball(0.09 * k, ['#e2283c', '#35a0ff', '#ffd23c'][b], P(0, 1.62 + b * 0.3, 0.74 - Math.abs(b - 1) * 0.03));
    S.torus(1.0 * k, 0.2 * k, 12, '#e2283c', P(0, 2.56, 0)); S.box(0.24 * k, 0.8 * k, 0.12 * k, '#e2283c', P(0.34, 2.12, 0.74), [0.1, 0, 0.1]);
  }
  SM.scoopman = function (S) { scoopman(S, 0.62, 0, 0, 0); };
  SM.snowbank = function (S) { S.ball(0.8, SNOW, [0, 0.02, 0], [1.5, 0.42, 0.9]); S.ball(0.5, SNOW2, [0.85, 0.02, 0.15], [1.2, 0.42, 0.9]); S.ball(0.42, SNOW, [-0.9, 0.02, -0.1], [1.1, 0.36, 0.9]); };
  // a sugar cube igloo (its door looks to +z; the mat and flag take the tint)
  function igloo(S, r, x, z, col) {
    var rows = 5, n, i, a, y, rr, bh = r * 0.98 / rows, gap;
    for (n = 0; n < rows; n++) {
      y = (n + 0.5) * bh; rr = r * Math.sqrt(Math.max(0.05, 1 - Math.pow((n + 0.35) / rows, 2))); var c = Math.max(7, Math.round(TAU * rr / (r * 0.36)));
      for (i = 0; i < c; i++) { a = (i + (n % 2) * 0.5) / c * TAU; gap = n < 2 && Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < 0.36; if (gap) continue; S.box(TAU * rr / c * 0.94, bh * 0.93, r * 0.26, (i * 7 + n * 3) % 4 === 0 ? '#dcebfb' : (i + n) % 3 ? '#fbfdff' : '#eaf3fd', [x + Math.cos(a) * rr, y, z + Math.sin(a) * rr], [-n * 0.2, Math.PI / 2 - a, 0]); }
    }
    S.ball(r * 0.86, '#c3d9f0', [x, 0, z], [1, 1.02, 1]); S.ball(r * 0.36, '#f4faff', [x, r * 0.86, z], [1, 0.6, 1]);
    for (i = 0; i < 2; i++) S.torus(r * 0.86, r * 0.24, 12, i ? '#fbfdff' : col, [x, r * 0.2, z + r * (0.98 + i * 0.2)], [Math.PI / 2, 0, 0]);
    S.cyl(r * 0.7, r * 0.7, 0.1, 12, '#1f3350', [x, r * 0.2, z + r * 1.1], [Math.PI / 2, 0, 0]); S.box(r * 0.7, 0.05, r * 0.5, col, [x, 0.03, z + r * 1.5]);
    S.cyl(0.07, 0.07, r * 0.7, 6, '#8a5f3a', [x, r * 1.3, z]); S.box(r * 0.42, r * 0.24, 0.05, col, [x + r * 0.22, r * 1.5, z]);
  }
  SM.sugarigloo = function (S) { igloo(S, 1.7, 0, 0, '#ffffff'); };
  SM.wafer = function (S) { S.cyl(1.0, 1.0, 4.4, 12, mottle('#d99a52', 0.1), [0, 2.0, 0], [0.1, 0, 0]); for (var k = 0; k < 6; k++) S.torus(1.0, 0.14, 12, '#b87334', [0, 0.4 + k * 0.72, -0.16 + k * 0.07], [0.1, 0, 0]); S.ball(0.42, '#fff6ea', [0, 4.25, 0.22], [1, 0.6, 1]); S.cyl(1.7, 2.1, 0.5, 12, '#fff6ea', [0, 0.16, 0]); S.ball(0.3, '#fff6ea', [0.6, 0.45, 0.4]); };
  SM.skirack = function (S) { S.box(1.7, 0.1, 0.1, '#8a5f3a', [0, 0.95, 0]); for (var k = 0; k < 2; k++) S.box(0.12, 1.0, 0.12, '#8a5f3a', [k ? 0.8 : -0.8, 0.5, 0]); for (k = 0; k < 4; k++) { var c = ['#e2452e', '#35a0ff', '#ffd23c', '#4ac07a'][k]; S.box(0.12, 1.9, 0.05, c, [-0.54 + k * 0.36, 0.95, 0.12], [-0.12, 0, 0]); S.box(0.12, 0.2, 0.06, '#ffffff', [-0.54 + k * 0.36, 1.2, 0.1], [-0.12, 0, 0]); } S.ball(0.5, SNOW, [0, 0, 0], [2, 0.3, 0.8]); };
  SM.peabag = function (S) { S.box(1.7, 0.62, 1.2, mottle('#4aa84a', 0.05), [0, 0.42, 0], [0, 0, 0.05]); S.ball(0.6, '#56b856', [0, 0.52, 0], [1.3, 0.7, 0.9]); S.box(0.9, 0.05, 0.7, '#f4fbff', [0, 0.95, 0]); S.box(0.16, 0.5, 1.24, '#dff4ff', [0.88, 0.42, 0], [0, 0, 0.05]); for (var k = 0; k < 9; k++) S.ball(0.13, k % 2 ? '#7fd84a' : '#5cc03a', [1.1 + (k % 3) * 0.26, 0.12, -0.5 + k * 0.13]); S.ball(0.2, '#7fd84a', [-0.15, 1.0, 0]); S.ball(0.2, '#7fd84a', [0.2, 1.0, 0.1]); };
  // the jump pad here: a giant bouncy MARSHMALLOW
  SM.mallow = function (S) { S.cyl(2.0, 2.2, 0.1, 14, '#7a4a30', [0, 0.05, 0]); S.cyl(1.5, 1.6, 0.36, 14, '#fff6f4', [0, 0.24, 0]); S.cyl(1.3, 1.5, 0.12, 14, '#ffffff', [0, 0.46, 0]); S.cyl(0.9, 0.9, 0.03, 14, '#ffb8d0', [0, 0.53, 0]); S.cyl(0.6, 0.6, 0.03, 14, '#ffffff', [0, 0.545, 0]); };
  // the king's things: a rolling ball of snow, an icicle that falls
  SM.bigsnow = function (S) { S.rock(1.0, mottle('#f4faff', 0.04), [0, 0, 0]); for (var k = 0; k < 9; k++) { var a = k * 2.4, y = 1 - (k + 0.5) / 4.5, r = Math.sqrt(Math.max(0, 1 - y * y)); S.rock(0.3, k % 3 ? '#cfe2f6' : ['#ff8fc0', '#6cc6f2', '#ffd23c'][k / 3 | 0], [Math.cos(a) * r * 0.82, y * 0.82, Math.sin(a) * r * 0.82]); } };
  SM.icicle = function (S) { S.cyl(0.9, 0, 2.5, 7, mottle('#8fdcff', 0.06), [0, 1.25, 0]); S.cyl(0.5, 0, 1.8, 6, '#dff8ff', [0.32, 1.6, 0.1]); S.cyl(0.46, 0, 1.5, 6, '#b6ebff', [-0.34, 1.75, -0.08]); S.cyl(1.2, 1.0, 0.24, 8, '#f4fcff', [0, 2.6, 0]); };
  SM.snowball = function (S) { S.rock(0.42, mottle('#f4faff', 0.05), [0, 0, 0]); S.rock(0.16, '#c4dcf4', [-0.2, 0.24, 0.12]); S.rock(0.14, '#c4dcf4', [0.24, -0.2, -0.16]); eyes(S, 0.12, 0.05, 0.37, 0.1, 0.6); };
  MK.GLOWY.icicle = 0;
  ['snowpine', 'chalet', 'icepops', 'icecubes', 'scoopman', 'snowbank', 'sugarigloo', 'wafer', 'skirack', 'peabag'].forEach(function (k) { MK.STATIC[k] = 1; });
  SM.snowpine = function (S) { MK.TREEB.snowpine(S, 0); };
  MK.ASIDE.wafer = MK.ASIDE.icepops = 1; MK.BOXASIDE.chalet = 1;

  // ---- the snacks' 3D bodies (you see them only with ?sprites=0; the game draws the pixel ones), and the three role snacks ----
  var BD = MK.BUILD, Soup = PC3.Soup;
  BD.icecube = function () { var S = new Soup(); S.box(0.66, 0.66, 0.6, mottle('#a8e4ff', 0.05), [0, 0.6, 0]); S.box(0.5, 0.5, 0.62, '#d6f5ff', [0, 0.6, 0]); S.ball(0.26, '#ffffff', [0.05, 0.95, 0], [1.3, 0.5, 1]); S.ball(0.08, '#e2283c', [-0.2, 0.42, 0.3]); eyes(S, 0.13, 0.7, 0.31, 0.1, 0.6); grin(S, 0.18, 0, 0.5, 0.31); return { body: S, leg: leg('#4a7fc0', '#2f5a9a', 0.09, 0.24), hips: [[-0.14, 0.27, 0], [0.14, 0.27, 0]], h: 1.05 }; };
  BD.scoop = function () { var S = new Soup(); S.ball(0.4, mottle('#ff8fc0', 0.06), [0, 0.6, 0]); S.cyl(0, 0.5, 0.6, 8, mottle('#e0a458', 0.12), [0, 1.18, 0]); for (var k = 0; k < 7; k++) S.ball(0.11, '#ff8fc0', [Math.cos(k * 0.9) * 0.34, 0.38, Math.sin(k * 0.9) * 0.34]); eyes(S, 0.12, 0.7, 0.37, 0.1, 0.6); grin(S, 0.18, 0, 0.5, 0.39); return { body: S, leg: leg('#e8b88a', '#ff5fa0', 0.08, 0.24), hips: [[-0.13, 0.27, 0], [0.13, 0.27, 0]], h: 1.25 }; };
  BD.waffle = function () { var S = new Soup(), k; S.box(0.86, 0.86, 0.24, mottle('#d99a3c', 0.06), [0, 0.8, 0]); for (k = -1; k <= 1; k++) { S.box(0.07, 0.86, 0.28, '#b87428', [k * 0.26, 0.8, 0]); S.box(0.86, 0.07, 0.28, '#b87428', [0, 0.8 + k * 0.26, 0]); } S.box(0.34, 0.16, 0.28, '#ffd24a', [0, 1.28, 0]); S.box(0.9, 0.12, 0.3, '#dff4ff', [0, 1.2, 0]); eyes(S, 0.15, 0.94, 0.16, 0.11, 0.6); grin(S, 0.22, 0, 0.68, 0.16); return { body: S, leg: leg('#b87428', '#6e3f1e', 0.1, 0.32), hips: [[-0.2, 0.34, 0], [0.2, 0.34, 0]], h: 1.35 }; };
  BD.icesand = function () { var S = new Soup(); S.cyl(0.98, 0.98, 0.2, 12, mottle('#4a2a1e', 0.1), [0, 0.5, 0]); S.cyl(0.92, 0.92, 0.4, 12, '#fff6ea', [0, 0.78, 0]); S.cyl(0.98, 0.98, 0.2, 12, mottle('#4a2a1e', 0.1), [0, 1.08, 0]); S.torus(0.94, 0.12, 12, '#d92c3a', [0, 0.42, 0]); eyes(S, 0.18, 0.86, 0.45, 0.12, 0.7); grin(S, 0.26, 0, 0.66, 0.46); return { body: S, leg: leg('#e0a060', '#3a2018', 0.12, 0.34), hips: [[-0.22, 0.36, 0], [0.22, 0.36, 0]], h: 1.35 }; };
  BD.tvdinner = function () { var S = new Soup(); S.box(1.2, 1.2, 0.3, mottle('#b8c4d8', 0.05), [0, 1.0, 0]); S.box(1.04, 1.04, 0.32, '#5a6478', [0, 1.0, 0]); S.box(0.5, 0.4, 0.34, '#5fae3a', [-0.25, 1.3, 0]); S.box(0.44, 0.4, 0.34, '#fff0c8', [0.27, 1.3, 0]); S.box(0.96, 0.5, 0.34, '#7a4022', [0, 0.78, 0]); eyes(S, 0.22, 1.08, 0.19, 0.16, 0.7); grin(S, 0.34, 0, 0.76, 0.19); return { body: S, leg: leg('#8a5a3a', '#7a4022', 0.17, 0.4), hips: [[-0.3, 0.42, 0], [0.3, 0.42, 0]], h: 1.9 }; };
  BD.icepop = function () { var S = new Soup(), k; S.box(0.42, 0.62, 0.22, function (x, y) { return y > 0.86 ? '#ff5a6a' : y > 0.66 ? '#ffffff' : '#4aa8ff'; }, [0, 0.66, 0]); S.box(0.44, 0.22, 0.24, '#ff5a6a', [0, 0.86, 0]); S.cyl(0.42, 0.42, 0.22, 10, '#ff5a6a', [0, 0.96, 0], [Math.PI / 2, 0, 0]); S.box(0.44, 0.2, 0.24, '#4aa8ff', [0, 0.45, 0]); for (k = -1; k <= 1; k += 2) S.box(0.05, 0.5, 0.25, '#e8f6ff', [k * 0.1, 0.7, -0.01]); S.box(0.12, 0.26, 0.07, '#e8c890', [0, 0.26, 0]); eyes(S, 0.1, 0.84, 0.13, 0.09, 0.6); grin(S, 0.14, 0, 0.66, 0.13); return { body: S, leg: leg('#e8c890', '#d9483a', 0.07, 0.22), hips: [[-0.11, 0.25, 0], [0.11, 0.25, 0]], h: 1.0 }; };
  BD.softserve = function () { var S = new Soup(), k; S.cyl(0.5, 0.28, 0.5, 8, mottle('#e0a458', 0.12), [0, 0.5, 0]); S.cyl(0.62, 0.56, 0.14, 8, '#c98a44', [0, 0.78, 0]); for (k = 0; k < 4; k++) S.torus(0.44 - k * 0.11, 0.24 - k * 0.03, 10, k % 2 ? '#ffd9e8' : '#fff6ea', [0, 0.94 + k * 0.17, 0]); S.cyl(0, 0.16, 0.26, 7, '#fff6ea', [0.03, 1.58, 0], [0, 0, -0.3]); eyes(S, 0.12, 1.02, 0.33, 0.1, 0.6); grin(S, 0.18, 0, 0.6, 0.23); return { body: S, leg: leg('#b87334', '#6e3f1e', 0.09, 0.26), hips: [[-0.11, 0.29, 0], [0.11, 0.29, 0]], h: 1.45 }; };
  // ---- THE SUNDAE YETI (the king; built small, drawn 2.8x): a shaggy mountain of vanilla, waffle cone horns, hot fudge hair, a cherry ----
  BD.yeti = function () {
    var S = new Soup(), k, r, a, W = mottle('#f6faff', 0.04), W2 = '#dce9f8';
    S.ball(0.8, W, [0, 0.86, 0], [1.12, 1.0, 0.98]); S.ball(0.6, W, [0, 1.5, 0.04], [1.08, 0.9, 1]);
    // the shaggy coat: rows of whipped cream tufts, pointing down
    for (r = 0; r < 4; r++) for (k = 0; k < 13; k++) { a = (k + (r % 2) * 0.5) / 13 * TAU; if (r > 1 && Math.sin(a) > 0.45) continue; var rr = [0.76, 0.9, 0.84, 0.66][r]; S.cyl(0.24, 0, 0.34, 5, (k + r) % 3 ? W2 : '#ffffff', [Math.cos(a) * rr, [0.42, 0.74, 1.1, 1.42][r], Math.sin(a) * rr * 0.92], [Math.sin(a) * -0.5, 0, Math.cos(a) * 0.5]); }
    S.ball(0.56, mottle('#ffc4dc', 0.05), [0, 0.76, 0.42], [1, 1, 0.66]);                       // a strawberry belly
    S.ball(0.44, '#a9d8f6', [0, 1.5, 0.3], [1.02, 0.82, 0.78]);                                    // the frosty blue face
    S.ball(0.6, mottle('#5a3020', 0.06), [0, 1.76, -0.02], [1.02, 0.56, 1]);                       // hot fudge hair, running down
    for (k = 0; k < 9; k++) { a = k / 9 * TAU + 0.35; var dl = 0.2 + (k * 5 % 4) * 0.09; S.cyl(0.17, 0.13, dl, 6, '#5a3020', [Math.cos(a) * 0.55, 1.76 - dl / 2, Math.sin(a) * 0.53]); S.ball(0.09, '#5a3020', [Math.cos(a) * 0.55, 1.76 - dl, Math.sin(a) * 0.53]); }
    for (k = 0; k < 14; k++) { a = k * 2.4; r = 0.18 + (k % 4) * 0.1; S.box(0.11, 0.04, 0.04, ['#ff5fa8', '#35c0ff', '#ffd23c', '#8ad85a'][k % 4], [Math.cos(a) * r, 2.09 - r * 0.24, Math.sin(a) * r], [0, a * 1.7, 0]); }
    S.cyl(0.3, 0.5, 0.16, 9, '#ffffff', [0, 2.12, 0]); S.ball(0.17, '#e2283c', [0, 2.28, 0]); S.box(0.03, 0.22, 0.03, '#5a8f3a', [0.03, 2.48, 0], [0, 0, -0.3]);
    for (var sd = -1; sd <= 1; sd += 2) { S.cyl(0, 0.34, 0.66, 8, mottle('#e0a458', 0.14), [sd * 0.68, 1.98, 0], [0, 0, -sd * 0.7]); S.torus(0.34, 0.09, 8, '#c98a44', [sd * 0.5, 1.8, 0], [0, 0, -sd * 0.7]); }
    return { body: S, leg: leg('#dce9f8', '#a9d8f6', 0.3, 0.36), hips: [[-0.4, 0.36, 0], [0.4, 0.36, 0]],
      arm: arm('#eef5ff', '#a9d8f6', 0.3, 0.92, '#dce9f8'), shoulders: [[-0.88, 1.32, 0.04], [0.88, 1.32, 0.04]], armOut: 0.24,
      face: { ex: 0.17, ey: 1.56, ez: 0.63, es: 0.15, my: 1.29, mw: 0.36, mz: 0.62 }, h: 1.75 };
  };

  // ======================= THE BUILT LANDMARKS ===========================================
  B.peak = function (sc, K) {
    if (!PC3.gfx || !PC3.gfx.models) return [];
    var S = new Soup(), M = PC3.gfx.models.mats.lit, out = [], i, k, a, sd, q, x, z, W = '#f4faff', W2 = '#d3e4f6', RK = ['#7f93b4', '#8ea2c2', '#7186a8'];
    function see(m, x, z, r) { var old = m.pcTick; m.pcTick = function (t, dt) { if (old) old(t, dt); var cm = PC3.cam && PC3.cam.position, R = PC3.game, op = 1; if (cm && R && R.px !== undefined) { var ux = R.px / U - cm.x, uz = -R.py / U - cm.z, ul = Math.sqrt(ux * ux + uz * uz) || 1, vx = x - cm.x, vz = z - cm.z, va = (vx * ux + vz * uz) / ul; if (vx * vx + vz * vz < (r + 0.8) * (r + 0.8) || (va > 0 && va < ul && Math.abs(vx * uz - vz * ux) / ul < r + 0.3)) op = 0.25; } m.visibility += (op - m.visibility) * Math.min(1, (dt || 0.016) * 10); }; }
    function flush(name, x, y, r) { var m = S.mesh('peak_' + name, M); S = new Soup(); if (r) see(m, x / U, -y / U, r); out.push(m); return m; }
    function own(name, fn, x, y, z) { var T = new Soup(); fn(T); var m = T.mesh('peak_' + name, M); m.position.set(x / U, y, -z / U); out.push(m); return m; }
    function glow(x, y, z, s, col, al) { var G = PC3.gfx && PC3.gfx.glow; if (G && G.add) G.add(x, y, z, s, PC3.GLOW.dot, col, al); }
    function bar(T, p, q, w, col) { var dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.sqrt(dx * dx + dy * dy + dz * dz); T.box(w, w, l, col, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [-Math.asin(dy / l), Math.atan2(dx, dz), 0]); }
    // ---- THE SNOW HILL and THE GIANT SNOW CONE stuck in its top ----
    B.terrace(S, PK.HILL, 'ice');
    var SY = ['#ff4f6a', '#35a8ff', '#ffc93c'];                                                     // cherry, blue raspberry, lemon syrup runs down the steps
    [[0.75, 0], [1.25, 1], [1.95, 2], [2.4, 0], [3.9, 1], [4.45, 2], [5.15, 0], [5.55, 1]].forEach(function (g) { [330, 214].forEach(function (sr, si) { var w = 1.5 + H(g[1], si, 201), R0 = (sr + 21) / U, X = PK.HILL.x / U + Math.cos(g[0]) * R0, Z = -PK.HILL.y / U - Math.sin(g[0]) * R0, y0 = si * 1.5; S.box(w, 1.52, 0.12, SY[g[1]], [X, y0 + 0.86, Z], [0, g[0] + Math.PI / 2, 0]); S.box(w, 0.1, 1.5, SY[g[1]], [PK.HILL.x / U + Math.cos(g[0]) * (sr - 6) / U, y0 + 1.63, -PK.HILL.y / U - Math.sin(g[0]) * (sr - 6) / U], [0, g[0] + Math.PI / 2, 0]); for (var d = -1; d <= 1; d++) S.ball(0.22, SY[g[1]], [X + Math.cos(g[0] + 1.571) * d * w * 0.34, y0 + 0.14 + Math.abs(d) * 0.2, Z - Math.sin(g[0] + 1.571) * d * w * 0.34]); }); });
    flush('hill');
    x = PK.HILL.x / U; z = -PK.HILL.y / U;
    for (i = 0; i < 16; i++) { a = i / 16 * TAU; S.box(1.0, 5.6, 0.14, i % 2 ? '#ffffff' : '#ff5a6e', [x + Math.sin(a) * 1.72, 5.5, z + Math.cos(a) * 1.72], [0.42, a, 0]); }
    S.cyl(5.7, 0.9, 5.4, 16, '#ffe4e8', [x, 5.5, z]); S.torus(5.9, 0.34, 18, '#ffffff', [x, 8.15, z]);
    function syr(px, py, pz) { var an = Math.atan2(pz, px), n = Math.floor((an / TAU + 0.5) * 6 + py * 0.12) % 3, h = Math.sin(px * 9.1 + py * 7.7 + pz * 5.3); return h > 0.72 ? '#ffffff' : [['#ff4f6a', '#ff7688'], ['#35a8ff', '#6cc6ff'], ['#ffc93c', '#ffdc78']][(n + 3) % 3][h > 0 ? 1 : 0]; }
    var ball = own('conetop', function (T) { T.ball(3.05, syr, [0, 0, 0], [1, 0.92, 1]); for (var n = 0; n < 26; n++) { var b = n * 2.4, yy = 0.95 - n / 26 * 1.1, rr = Math.sqrt(Math.max(0, 1 - yy * yy)); T.rock(0.5 + H(n, 3, 203) * 0.3, syr(Math.cos(b) * rr * 3, yy * 3, Math.sin(b) * rr * 3), [Math.cos(b) * rr * 2.8, yy * 2.6, Math.sin(b) * rr * 2.8]); } T.cyl(0.3, 0.3, 5.0, 8, '#e2283c', [1.3, 2.9, -0.5], [0.1, 0, -0.42]); for (n = 0; n < 4; n++) T.cyl(0.32, 0.32, 0.3, 8, '#ffffff', [0.95 + n * 0.45, 2.1 + n * 1.0, -0.5 + 0.05 * n], [0.1, 0, -0.42]); }, PK.HILL.x, 9.4, PK.HILL.y);
    S.cyl(3.6, 4.6, 0.5, 14, W, [x, 3.15, z]); for (i = 0; i < 8; i++) { a = i * 0.785; S.rock(0.5, i % 2 ? W : W2, [x + Math.cos(a) * 1.9, 3.35, z + Math.sin(a) * 1.9]); }
    flush('cone', PK.HILL.x, PK.HILL.y, 2.2); see(ball, x, z, 2.6);
    // ---- THE FROZEN FALLS: a rock wall, the blue raspberry waterfall frozen on it ----
    q = PK.FALLS; x = q.x / U; z = -q.y / U; var hw = q.w / U / 2;
    for (i = 0; i < 15; i++) for (k = 0; k < 5; k++) { var fx = -hw + (i + 0.5 + (k % 2) * 0.35) / 15 * hw * 2, top = 6.4 - Math.abs(fx) * 0.24; if (k * 1.45 > top) continue; S.rock(1.12 + H(i, k, 207) * 0.3, mottle(RK[(i + k) % 3], 0.06), [x + fx, 0.4 + k * 1.4, z + (H(k, i, 208) - 0.5) * 0.9 + 0.35 - k * -0.12], [i, k, 0], [1.05, 0.95, 0.95]); if ((k + 1) * 1.45 > top) S.ball(0.95, i % 2 ? W : W2, [x + fx, 1.25 + k * 1.4, z + 0.3], [1.1, 0.5, 1.1]); }
    for (i = 0; i < 15; i++) { fx = -4.3 + i * 0.615; var hh = 6.6 - Math.abs(fx) * 0.22; S.cyl(0.95 - (i % 3) * 0.14, 1.15, hh, 7, mottle(['#3fb4f6', '#7fd6ff', '#b6ecff', '#5cc4fa'][(i * 3) % 4], 0.06), [x + fx, hh / 2 - 0.1, z - 1.35 - Math.cos(fx * 0.34) * 0.5], [0, i, 0]); if (i % 2) S.cyl(0.3, 0.2, hh * 0.7, 6, '#eefaff', [x + fx + 0.2, hh * 0.56, z - 2.0 - Math.cos(fx * 0.34) * 0.45]); }
    for (i = 0; i < 9; i++) S.rock(0.7, i % 2 ? '#dff6ff' : W, [x - 4.4 + i * 1.1, 0.12, z - 2.5 - (i % 2) * 0.5], undefined, [1.1, 0.6, 1]);
    for (i = 0; i < 12; i++) { sd = i < 6 ? -1 : 1; fx = sd * (5.2 + (i % 6) * 0.95); hh = 0.8 + H(i, 1, 209) * 1.2; S.cyl(0.34, 0, hh, 6, '#c8f0ff', [x + fx, 6.0 - Math.abs(fx) * 0.24 - hh / 2, z - 1.0]); }
    flush('falls');
    // ---- THE SKI JUMP: a tower in the ring of the sled run, its ramp coming down to the south ----
    q = PK.JUMP; x = q.x / U; z = -q.y / U; var JB = 1.2;
    for (sd = -1; sd <= 1; sd += 2) { for (k = 0; k < 2; k++) S.box(0.3, 8.6, 0.3, '#c8452f', [x + sd * 1.1, JB + 3.9, z + 1.0 + k * 1.7]); for (k = 0; k < 4; k++) bar(S, [x + sd * 1.1, JB + 0.4 + k * 2, z + 1.0], [x + sd * 1.1, JB + 2.2 + k * 2, z + 2.7], 0.13, '#ffffff'); }
    for (k = 0; k < 4; k++) S.box(2.4, 0.16, 0.16, '#ffffff', [x, JB + 1.4 + k * 2, z + 1.0]);
    S.box(3.0, 0.3, 2.6, '#8a5f3a', [x, JB + 8.2, z + 1.85]); S.box(2.8, 1.6, 2.2, '#e8d8c0', [x, JB + 9.2, z + 2.0]); S.box(1.8, 0.7, 0.1, '#8fd8ff', [x, JB + 9.4, z + 0.88]); for (sd = -1; sd <= 1; sd += 2) S.box(2.1, 0.3, 3.1, W, [x + sd * 0.82, JB + 10.45, z + 1.9], [0, 0, -sd * 0.5]);
    var P0 = [0.6, 8.2], pts = []; for (i = 0; i <= 12; i++) { var f = i / 12; pts.push([P0[0] - f * 7.4, JB + 8.0 - 7.3 * Math.sin(f * 1.5708) + (f > 0.78 ? (f - 0.78) * 5.2 : 0)]); }
    for (i = 0; i < 12; i++) { var p0 = pts[i], p1 = pts[i + 1], ln = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + 0.06, an = Math.atan2(p0[1] - p1[1], p0[0] - p1[0]); for (sd = -1; sd <= 1; sd++) S.box(sd ? 0.2 : 2.0, sd ? 0.5 : 0.24, ln, sd ? '#35a0ff' : i % 2 ? W : '#e4f0fc', [x + sd * 1.1, (p0[1] + p1[1]) / 2 + (sd ? 0.12 : 0), z + (p0[0] + p1[0]) / 2], [-an, 0, 0]); if (i % 3 === 2 && p1[1] > JB + 0.8) for (sd = -1; sd <= 1; sd += 2) S.box(0.2, p1[1] - JB + 0.3, 0.2, '#c8452f', [x + sd * 0.9, (p1[1] + JB - 0.3) / 2, z + p1[0]]); }
    flush('skijump', q.x, q.y, 1.7);
    // ---- the sled run's banks of snow and its flags; the sled itself ----
    q = PK.SLED; for (i = 0; i < 84; i++) { a = i / 84 * TAU; for (sd = -1; sd <= 1; sd += 2) { var br = sd * (q.w / 2 + 14), bx2 = q.x + Math.cos(a) * (q.rx + br), by2 = q.y + Math.sin(a) * (q.ry + br); if (K.distToWays(bx2, by2, function (Wy) { return Wy.style !== 'sled'; }) < 4) continue; S.rock(0.62 + H(i, sd + 1, 211) * 0.2, i % 2 ? W : W2, [bx2 / U, 0.08, -by2 / U], [i, 0, 0], [1.25, 0.62, 1.1]); if (i % 7 === 3) { S.cyl(0.09, 0.09, 1.5, 5, '#8a5f3a', [bx2 / U, 0.9, -by2 / U]); S.box(0.62, 0.4, 0.05, i % 2 ? '#ff5a6e' : '#35a0ff', [bx2 / U + 0.34, 1.42, -by2 / U]); } } }
    flush('banks');
    var sled = own('sled', function (T) { for (var s2 = -1; s2 <= 1; s2 += 2) { T.box(0.12, 0.12, 1.9, '#cfd8e8', [s2 * 0.42, 0.08, 0]); T.box(0.12, 0.5, 0.12, '#cfd8e8', [s2 * 0.42, 0.28, 0.92], [0.5, 0, 0]); T.box(0.12, 0.26, 0.12, '#8a5f3a', [s2 * 0.42, 0.24, -0.5]); T.box(0.12, 0.26, 0.12, '#8a5f3a', [s2 * 0.42, 0.24, 0.4]); } for (s2 = -1; s2 <= 1; s2++) T.box(0.3, 0.1, 1.7, s2 ? '#e2452e' : '#ffd23c', [s2 * 0.34, 0.4, 0]); T.cyl(0.9, 0.9, 0.12, 10, '#e2452e', [0, 0.42, 0.84]); }, q.x + q.rx, 0, q.y);
    var SQ = PK.SLED, SR = PK.ride = { on: false, t: 0, rest: 0, v: 0, n: 0, said: false };
    sled.pcTick = function (t, dt) {
      var R = PC3.game, L = R && R.state === 'play' && R.stageId === 'peak' && dt ? PK.sledAt(R.px, R.py) : null; dt = Math.min(0.05, dt || 0);
      if (R && R.sledT > 0) R.sledT -= dt;
      var go = L && R.alt < 0.35 && !(SR.rest > 0);
      if (SR.rest > 0 && !L) SR.rest -= dt;                                                          // the sled comes back once you have been off the run a while
      if (go) {
        if (!SR.on) { SR.on = true; SR.t = 0; SR.v = 120; R.esfx('whoosh2', R.px, R.py); if (!SR.said) { SR.said = true; R.hud.toast('SLED RUN! HOLD ON!', '#7fe0ff'); } }
        SR.t += dt; SR.v += (SQ.spd - SR.v) * Math.min(1, dt * 2.5);
        R.px += (L.tx * SR.v - L.ty * L.off * 0.5) * dt; R.py += (L.ty * SR.v + L.tx * L.off * 0.5) * dt; R.sledT = 0.12; R.face = Math.atan2(L.ty, L.tx);
        for (var n = 0; n < R.enemies.length; n++) { var e = R.enemies[n]; if (e.dead || e.boss || e.mini || e.mech || e.spawnT > 0 || (e.trkT || 0) > R.t) continue; var ex = e.x - R.px, ey = e.y - R.py; if (ex * L.tx + ey * L.ty > -20 && ex * ex + ey * ey < 52 * 52) { e.trkT = R.t + 0.6; R.cityHit(e, e.maxHp * (e.giant || e.piggy ? 0.05 : e.elite ? 0.15 : 0.6), L.tx, L.ty); SR.n++; R.esfx('w_skillet', e.x, e.y); } }
        if (R.gfx && R.gfx.glow && Math.random() < 0.5) R.gfx.glow.burst(R.px / U - L.tx * 0.8, 0.15, -(R.py / U - L.ty * 0.8), 0.5, 0.2, 0.4, PC3.GLOW.dot, [0.8, 0.95, 1]);
        if (SR.t > SQ.MAX) { SR.rest = SQ.REST; SR.on = false; R.kvx = L.ty * -260; R.kvy = L.tx * 260; R.esfx('whoosh2', R.px, R.py); }      // it tips you out into the middle
        sled.isVisible = true; sled.position.set(R.px / U, 0.02, -R.py / U); sled.rotation.y = Math.atan2(L.tx, -L.ty); return;
      }
      if (SR.on) { SR.on = false; if (R) { R.kvx += 0; } }
      sled.isVisible = !(SR.rest > 0); sled.position.set((SQ.x + SQ.rx * Math.cos(2.6)) / U, 0.02, -(SQ.y + SQ.ry * Math.sin(2.6)) / U); var pl = PK.sledAt(SQ.x + SQ.rx * Math.cos(2.6), SQ.y + SQ.ry * Math.sin(2.6)); if (pl) sled.rotation.y = Math.atan2(pl.tx, -pl.ty);
    };
    // ---- THE GONDOLA over the woods: two stations, pylons, six cabins going round ----
    q = PK.LIFT; var A0 = [q.a[0] / U, -q.a[1] / U], B0 = [q.b[0] / U, -q.b[1] / U], LL = Math.hypot(B0[0] - A0[0], B0[1] - A0[1]), ux = (B0[0] - A0[0]) / LL, uz = (B0[1] - A0[1]) / LL, nx = -uz, nz = ux, CH = 6.4, YW = Math.atan2(ux, uz);
    for (i = 0; i < q.n; i++) { f = (i + 0.5) / q.n; var PX = A0[0] + ux * LL * f, PZ = A0[1] + uz * LL * f; S.cyl(0.4, 0.62, CH, 8, '#8f98b0', [PX, CH / 2, PZ]); S.box(3.2, 0.26, 0.4, '#5a6480', [PX, CH + 0.1, PZ], [0, YW, 0]); S.cyl(1.3, 1.6, 0.4, 9, W, [PX, 0.14, PZ]); for (sd = -1; sd <= 1; sd += 2) S.cyl(0.4, 0.4, 0.2, 8, '#ffd23c', [PX + nx * sd * 1.3, CH + 0.1, PZ + nz * sd * 1.3], [0, YW, Math.PI / 2]); }
    for (sd = -1; sd <= 1; sd += 2) bar(S, [A0[0] + nx * sd * 1.3, CH + 0.28, A0[1] + nz * sd * 1.3], [B0[0] + nx * sd * 1.3, CH + 0.28, B0[1] + nz * sd * 1.3], 0.08, '#3a4258');
    [A0, B0].forEach(function (p) { for (var c = 0; c < 4; c++) { var ox = (c & 1 ? 1.9 : -1.9), oz = (c & 2 ? 1.5 : -1.5); S.box(0.3, CH + 1.2, 0.3, '#8a5f3a', [p[0] + ox, (CH + 1.2) / 2, p[1] + oz]); } S.cyl(3.0, 3.0, 0.26, 14, '#e2452e', [p[0], CH + 0.2, p[1]]); S.cyl(0.6, 0.6, 1.0, 8, '#ffd23c', [p[0], CH + 0.4, p[1]]); for (var s3 = -1; s3 <= 1; s3 += 2) { S.box(2.7, 0.14, 4.2, '#6b3f24', [p[0] + s3 * 1.1, CH + 1.7, p[1]], [0, 0, -s3 * 0.42]); S.box(2.75, 0.34, 4.3, W, [p[0] + s3 * 1.13, CH + 1.92, p[1]], [0, 0, -s3 * 0.42]); } });
    flush('lift');
    var CC = ['#ff5a6e', '#ffc93c', '#35a8ff', '#4ac07a', '#ff8fc0', '#b48aff'];
    for (i = 0; i < 6; i++) (function (n) { var cab = own('cabin' + n, function (T) { T.box(0.08, 1.1, 0.08, '#3a4258', [0, -0.4, 0]); T.box(1.2, 1.25, 1.5, CC[n], [0, -1.6, 0]); T.box(1.24, 0.5, 1.2, '#cfeeff', [0, -1.38, 0]); T.box(0.9, 0.5, 1.54, '#cfeeff', [0, -1.38, 0]); T.cyl(0.9, 1.5, 0.3, 8, W, [0, -0.86, 0]); }, 0, CH, 0); cab.pcTick = function (t) { var u = ((t * 0.018 + n / 6) % 1) * 2, bk = u > 1, f2 = bk ? 2 - u : u, s4 = bk ? -1 : 1; cab.position.set(A0[0] + ux * LL * f2 + nx * s4 * 1.3, CH + 0.26, A0[1] + uz * LL * f2 + nz * s4 * 1.3); cab.rotation.y = YW; cab.rotation.z = Math.sin(t * 1.3 + n) * 0.05; }; })(i);
    // ---- FROSTY SQUARE: THE COCOA MUG (the fountain): marshmallows bob in it, it steams ----
    q = PK.MUG; x = q.x / U; z = -q.y / U;
    S.cyl(6.0, 6.4, 0.3, 18, '#b0bed4', [x, 0.12, z]); S.cyl(4.6, 5.2, 0.5, 18, '#ffffff', [x, 0.42, z]); S.cyl(3.6, 3.3, 2.6, 16, '#e2452e', [x, 1.9, z]); S.torus(3.6, 0.26, 18, '#ffffff', [x, 3.2, z]); S.cyl(3.64, 3.58, 0.34, 16, '#ffffff', [x, 1.2, z]); S.cyl(3.3, 3.3, 0.1, 16, '#6e3f24', [x, 3.12, z]);
    S.torus(1.7, 0.36, 12, '#e2452e', [x + 2.1, 1.95, z], [Math.PI / 2, 0, 0]); for (i = 0; i < 6; i++) { a = i / 6 * TAU; S.box(0.13, 0.9, 0.1, '#ffffff', [x + Math.sin(i / 6 * Math.PI) * 0, 2.2, z - 1.75], [0, 0, i / 6 * Math.PI]); }
    for (i = 0; i < 5; i++) { a = [2.1, 3.0, 3.9, 0.4, 5.5][i]; S.cyl(0.5, 0.36, 2.0 - (i % 3) * 0.4, 7, '#7a4a2c', [x + Math.cos(a) * 1.78, 2.2 + (i % 3) * 0.2, z + Math.sin(a) * 1.78]); S.ball(0.26, '#7a4a2c', [x + Math.cos(a) * 1.78, 1.2 + (i % 3) * 0.4, z + Math.sin(a) * 1.78]); S.ball(0.6, '#6e3f24', [x + Math.cos(a) * 2.5, 0.66, z + Math.sin(a) * 2.5], [1, 0.12, 1]); }
    flush('mug', q.x, q.y, 1.8);
    var mm = own('mallows', function (T) { for (var n = 0; n < 5; n++) { var b = n / 5 * TAU; T.cyl(0.62, 0.62, 0.5, 9, n % 2 ? '#ffd6e4' : '#ffffff', [Math.cos(b) * (n ? 0.95 : 0.2), 0, Math.sin(b) * (n ? 0.95 : 0.2)], [0.25, b, 0.2]); } }, q.x, 3.2, q.y);
    mm.pcTick = function (t) { mm.rotation.y = t * 0.25; mm.position.y = 3.24 + Math.sin(t * 1.6) * 0.07; var X = PK.MUG.x / U, Z = -PK.MUG.y / U; for (var n = 0; n < 4; n++) { var f3 = (t * 0.3 + n / 4) % 1; glow(X + Math.sin(t * 0.9 + n * 2) * 0.4, 3.6 + f3 * 2.4, Z, 1.1 + f3 * 1.5, [0.9, 0.85, 0.8], 0.16 * (1 - f3)); } };
    // ---- strings of lights round the square, lantern to lantern ----
    for (i = 0; i < 8; i++) { var a0 = (22.5 + i * 45) * Math.PI / 180, a1 = a0 + Math.PI / 4; for (k = 1; k < 10; k++) { f = k / 10; S.ball(0.11, CC[(i + k) % 5], [(256 + (Math.cos(a0) * (1 - f) + Math.cos(a1) * f) * 322) / U, 2.3 - Math.sin(f * Math.PI) * 0.5, -(256 + (Math.sin(a0) * (1 - f) + Math.sin(a1) * f) * 322) / U]); } }
    flush('lights');
    // ---- THE ICE RINK: a low bank round it, two goals, THE SCOOP SNOWMAN, the ice smoother ----
    q = PK.RINK; for (i = 0; i < 72; i++) { a = i / 72 * TAU; if (Math.min(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))) < 0.16) continue; S.box(1.3, 0.42, 0.24, i % 6 === 0 ? '#ff5a6e' : i % 2 ? '#ffffff' : '#dfeafa', [(q.x + Math.cos(a) * (q.rx + 12)) / U, 0.2, -(q.y + Math.sin(a) * (q.ry + 12)) / U], [0, Math.atan2(Math.cos(a) * q.ry, -Math.sin(a) * q.rx), 0]); }
    [-1, 1].forEach(function (s5) { var gx = (q.x + s5 * 330) / U, gz = -q.y / U; for (var e2 = -1; e2 <= 1; e2 += 2) S.box(0.14, 1.2, 0.14, '#e2283c', [gx, 0.6, gz + e2 * 1.1]); S.box(0.14, 0.14, 2.34, '#e2283c', [gx, 1.2, gz]); for (var n3 = 0; n3 < 6; n3++) S.box(0.05, 1.2, 0.05, '#ffffff', [gx + s5 * 0.6, 0.6, gz - 1.0 + n3 * 0.4]); S.box(0.66, 0.05, 2.3, '#ffffff', [gx + s5 * 0.3, 1.18, gz]); });
    flush('rink');
    var man = own('snowman', function (T) { scoopman(T, 1.9, 0, 0.1, 0); }, PK.SNOWMAN.x, 0, PK.SNOWMAN.y); man.rotation.y = Math.PI; see(man, PK.SNOWMAN.x / U, -PK.SNOWMAN.y / U, 2.2);      // it looks at the rink
    var zam = own('smoother', function (T) { T.box(1.5, 0.8, 2.6, '#35a0ff', [0, 0.75, 0]); T.box(1.54, 0.2, 2.64, '#ffffff', [0, 0.5, 0]); T.box(1.3, 0.9, 1.1, '#ffffff', [0, 1.5, 0.7]); T.box(1.34, 0.12, 1.2, '#35a0ff', [0, 2.0, 0.7]); T.box(1.2, 0.5, 0.1, '#1f3350', [0, 1.5, 1.27]); T.box(1.9, 0.22, 0.5, '#8f98b0', [0, 0.16, -1.5]); T.box(1.8, 0.1, 0.24, '#ffd23c', [0, 0.32, -1.5]); for (var n4 = 0; n4 < 4; n4++) T.cyl(0.62, 0.62, 0.28, 10, '#2b2e40', [(n4 & 1 ? 0.7 : -0.7), 0.31, (n4 & 2 ? 0.85 : -0.85)], [0, 0, Math.PI / 2]); T.ball(0.6, '#ffffff', [0, 1.2, -0.6], [1, 0.5, 1]); T.ball(0.12, '#ff9a2e', [0, 2.14, 0.7]); }, q.x, 0, q.y);
    var ZM = PK.smoother = { a: 1, v: 0, hk: 0 };
    zam.pcTick = function (t, dt) {
      var R = PC3.game, G2 = PK.RINK, live = R && R.state === 'play' && R.stageId === 'peak'; dt = Math.min(0.05, dt || 0); if (R && !live && R.state !== 'title') dt = 0;
      var rx = G2.rx * 0.62, ry = G2.ry * 0.66, ca = Math.cos(ZM.a), sa = Math.sin(ZM.a), X = G2.x + ca * rx, Y = G2.y + sa * ry, dx = -sa * rx, dy = ca * ry, l = Math.sqrt(dx * dx + dy * dy), want = 70, ps; dx /= l; dy /= l;
      if (live) { var hx = R.px - X, hy = R.py - Y, al = hx * dx + hy * dy, ac = -hx * dy + hy * dx; ZM.hk -= dt; if (al > 0 && al < 130 && Math.abs(ac) < 44 && R.alt < 1.6) { want = 0; if (ZM.hk <= 0) { ZM.hk = 6; R.esfx('partyhorn', X, Y); } } if (Math.abs(al) < 54 && Math.abs(ac) < 34 && R.alt < 1.6) { if (al > 40) { R.px += dx * (54 - al); R.py += dy * (54 - al); } else { ps = ac >= 0 ? 34 - ac : -34 - ac; R.px += -dy * ps; R.py += dx * ps; } } }
      ZM.v += (want - ZM.v) * Math.min(1, dt * (want ? 1.6 : 9)); ZM.a += ZM.v * dt / l; zam.position.set(X / U, 0, -Y / U); zam.rotation.y = Math.atan2(dx, -dy);
    };
    // ---- IGLOO VILLAGE: THE GREAT IGLOO, and the fishing hole's stool and rod ----
    q = PK.IGLOO; igloo(S, 3.7, q.x / U, -q.y / U, '#ff8fc0'); flush('igloo', q.x, q.y, 3.4);
    // ---- THE BIG FREEZER: a chest freezer the size of a house, its lid thrown open ----
    q = PK.FREEZER; x = q.x / U; z = -q.y / U; var FW = q.w / U, FD = q.h / U;
    S.box(FW, q.top, FD, mottle('#f1f6fc', 0.02), [x, q.top / 2, z]); S.box(FW + 0.16, 0.34, FD + 0.16, '#8fa4c4', [x, 0.17, z]); S.box(FW + 0.14, 0.3, FD + 0.14, '#35a0ff', [x, q.top - 0.5, z]);
    S.box(FW - 0.9, 0.06, FD - 0.9, '#cdeeff', [x, q.top + 0.01, z]); for (sd = -1; sd <= 1; sd += 2) { S.box(FW, 0.22, 0.44, '#ffffff', [x, q.top + 0.06, z + sd * (FD / 2 - 0.22)]); S.box(0.44, 0.22, FD, '#ffffff', [x + sd * (FW / 2 - 0.22), q.top + 0.06, z]); }
    S.box(FW, 0.5, FD * 0.96, '#f1f6fc', [x, q.top + 2.9, z + FD / 2 + 0.85], [-1.32, 0, 0]); S.box(FW - 1.2, 0.2, FD * 0.8, '#bfe4fb', [x, q.top + 2.85, z + FD / 2 + 0.52], [-1.32, 0, 0]); S.box(3.0, 0.4, 0.3, '#8fa4c4', [x, q.top - 0.1, z - FD / 2 - 0.16]);
    for (i = 0; i < 3; i++) S.box(0.24, 1.6, 0.12, '#35a0ff', [x - FW / 2 + 2.2, 1.25, z - FD / 2 - 0.05], [0, 0, i * Math.PI / 3]); S.box(1.5, 0.7, 0.12, '#1f3350', [x + FW / 2 - 1.8, 1.4, z - FD / 2 - 0.04]); for (i = 0; i < 3; i++) S.box(0.24, 0.24, 0.16, ['#ff5a6e', '#8ad85a', '#35d0ff'][i], [x + FW / 2 - 2.25 + i * 0.44, 1.4, z - FD / 2 - 0.06]);
    for (i = 0; i < 18; i++) { hh = 0.3 + H(i, 2, 213) * 0.7; S.cyl(0.22, 0, hh, 5, '#c8f0ff', [x - FW / 2 + 0.6 + i * (FW - 1.2) / 17, q.top - 0.05 - hh / 2, z - FD / 2 - 0.2]); }
    // what is still inside: a tub, ice pops, a pizza box, fish fingers
    S.cyl(2.2, 2.0, 1.5, 14, '#ff8fc0', [x - 5.6, q.top + 0.7, z + 0.6]); S.cyl(2.3, 2.3, 0.3, 14, '#ffffff', [x - 5.6, q.top + 1.5, z + 0.6]); S.box(2.7, 0.4, 2.7, '#e0b070', [x + 5.4, q.top + 0.3, z + 0.6], [0.0, 0.3, 0.0]); S.box(2.7, 0.4, 2.7, '#d9483a', [x + 5.5, q.top + 0.72, z + 0.7], [0, 0.12, 0]);
    [[-2.6, '#ff5a6a', 0.2], [-1.4, '#8ad85a', -0.15]].forEach(function (p) { S.box(0.86, 1.7, 0.4, p[1], [x + p[0], q.top + 1.0, z + 1.2], [0, 0, p[2]]); S.box(0.2, 0.7, 0.12, '#e8c890', [x + p[0] - p[2] * 1.3, q.top + 2.1, z + 1.2], [0, 0, p[2]]); });
    for (i = 0; i < 7; i++) S.rock(0.55, i % 2 ? W : '#cdeeff', [x - 6.6 + i * 2.2, q.top + 0.15, z + FD / 2 - 0.8], [i, 0, 0], [1.1, 0.7, 1]);
    flush('freezer').pcTick = function (t) { var X = PK.FREEZER.x / U, Z = -PK.FREEZER.y / U; for (var n = 0; n < 6; n++) { var f4 = (t * 0.16 + n / 6) % 1; glow(X - 6.5 + n * 2.6 + Math.sin(t + n) * 0.3, PK.FREEZER.top + 0.1 - f4 * 1.5, Z - 3.3 - f4 * 1.6, 1.6 + f4 * 1.6, [0.75, 0.95, 1], 0.2 * (1 - f4)); } };
    // ---- the falling snow: one still cloud of flakes, slid down and wrapped round you (one draw) ----
    var SN = 14, SH = 11, flakes = own('snowfall', function (T) { for (var n = 0; n < 26; n++) { var fx4 = H(n, 1, 217) * SN, fy4 = H(n, 2, 217) * SH, fz4 = H(n, 3, 217) * SN, fs = 0.05 + H(n, 4, 217) * 0.045; for (var tx = -1; tx <= 1; tx++) for (var tz = -1; tz <= 1; tz++) for (var ty = 0; ty < 2; ty++) T.gem(fs, '#ffffff', [fx4 + tx * SN, fy4 + ty * SH, fz4 + tz * SN]); } }, 0, 0, 0);
    flakes.alwaysSelectAsActiveMesh = true; flakes.pcTick = function (t) { var R = PC3.game, cx = R && R.px !== undefined ? R.px / U : 0, cz = R && R.py !== undefined ? -R.py / U : 0, ox = Math.sin(t * 0.35) * 1.4, oz = t * 0.35; flakes.position.set(Math.floor((cx - ox) / SN) * SN + ox, -((t * 1.25) % SH), Math.floor((cz - oz) / SN) * SN + oz); };
    out.forEach(function (m) { m.isPickable = false; if (m.pcTick) m.pcTick(0, 0.016); });
    return out;
  };

  // ======================= THE RECIPE ====================================================
  MKWAYS();
  function MKWAYS() {
    var Y = PC3.MapKit.STY;
    Y.snow = { layers: [[12, '#a9c3e2'], [0, '#c6d8ec']], grit: '#b3c9e2' };                 // a trodden path: a shade darker than the snow round it
    Y.ice = { layers: [[26, '#eef6ff'], [10, '#8fc4ea'], [0, '#a9defa']] };
    Y.sled = { layers: [[22, '#e8f2fd'], [8, '#5fb2e4'], [0, '#8fd6fb']] };
    Y.plank = { layers: [[10, '#6b4a34'], [0, '#a9784a']], ticks: { every: 14, col: 'rgba(70,44,28,0.5)' } };
  }
  function slick(Wy) { return Wy.style === 'ice' || Wy.style === 'sled'; }
  function dry(Wy) { return !slick(Wy); }
  var KK = null;
  var RC = {
    GRID: [['falls', 'summit', 'slopes'], ['pines', 'square', 'rink'], ['igloos', 'bowl', 'freezer']],
    SECTIONS: {
      falls:   { name: 'THE FROZEN FALLS',     col: '#5cc4fa' },
      summit:  { name: 'THE GIANT SNOW CONE',  col: '#ff7688' },
      slopes:  { name: 'THE SLED RUN',         col: '#ffc93c' },
      pines:   { name: 'THE SNOWY PINES',      col: '#58c08a' },
      square:  { name: 'FROSTY SQUARE',        col: '#ff9d6b' },
      rink:    { name: 'THE ICE RINK',         col: '#9ae8ff' },
      igloos:  { name: 'IGLOO VILLAGE',        col: '#ff9ecb' },
      bowl:    { name: 'THE SUNDAE BOWL',      col: '#c99aff' },
      freezer: { name: 'THE BIG FREEZER',      col: '#7fb8ff' },
    },
    SHRINES: [
      { type: 'charge', x: -1830, y: -1080 }, { type: 'charge', x: -330, y: -1850 }, { type: 'charge', x: 2360, y: -680 },
      { type: 'charge', x: -800, y: 640 }, { type: 'charge', x: 2330, y: 760 }, { type: 'charge', x: -700, y: 1880 },
      { type: 'challenge', x: 850, y: -1830 }, { type: 'challenge', x: 1500, y: -1040 }, { type: 'challenge', x: -1880, y: 1690 },
      { type: 'challenge', x: 2300, y: 2250 },
    ],
    PORTALS: [{ x: 256, y: -1920 }, { x: -1920, y: 256 }, { x: 2400, y: 256 }, { x: 256, y: 2420 }],
    ARENA: { x: 256, y: 1792 },
    MAPCOL: { falls: '#a9cbe8', summit: '#c4d8ec', slopes: '#b6d0ea', pines: '#a8c6d8', square: '#bfcfe4', rink: '#b0d2ee', igloos: '#c2d2ea', bowl: '#b8c4e2', freezer: '#aec6e4', border: '#0b0d18' },
    EDGE: 'rgba(120,160,210,0.85)', PADCOL: '#d6e6f6', skyline: 'alps',
    CLIFF: ['#8fb0d6', '#7fa2cb', '#9dbde0'], CLIFF_HI: '#c4dcf4', CLIFF_SEAM: '#5f82ae', LIP: ['#e6f1fc', '#dbe9f8'], LIP_TIP: '#a9c3e2',
    WAYCOL: { snow: '#8fa9c8', ice: '#5cc4fa', sled: '#2f9fe8', plank: '#a9784a' }, TREE_MAX: 190,
  };
  RC.CLIFFS = false;                                       // (the snow hill's walls are built, builds: 'hill')
  RC.hExtra = function (x, y) { return B.terraceH(PK.HILL, x, y); };
  RC.meshes = function (sc, K) { return B.peak(sc, K); };
  RC.treeOf = function (x, y, s, pine, d) { var q = H(x | 0, y | 0, 221); return { what: 'snowpine', v: d === 'pines' ? (q < 0.45 ? 1 : q < 0.85 ? 0 : 2) : q < 0.5 ? 0 : q < 0.7 ? 1 : 2, s: s * 1.12 }; };
  RC.OBJCOL = function (o) { return o.kind === 'tree' ? '#3f7f78' : o.what === 'chalet' ? '#b06a3e' : o.what === 'sugarigloo' ? '#ffffff' : o.what === 'icecubes' ? '#6cc6f2' : o.what === 'icepops' ? '#ff7688' : null; };
  RC.build = function (K, R) {
    var i, k, t, x, y, a, M = K.M, Q = PK.SQUARE, q; KK = K;
    function post(x0, y0, w, h, fl) { return K.obj('post', x0 - w / 2, y0 - h / 2, w, h, fl); }
    // off the ice, off the ways, off the special spots?
    function ok(x0, y0, r) { return !PK.onIce(x0, y0, r + 14) && K.distToWays(x0, y0) > r + 12 && K.clearOf(x0, y0, r, { objPad: 12 }); }
    // ---- heights (E1): the snow hill's steps are hExtra; the ski jump stands on a mound ----
    K.hill({ x: PK.JUMP.x, y: PK.JUMP.y, r0: PK.JUMP.r0, r1: PK.JUMP.r1, h: PK.JUMP.h });
    // ---- the landmarks' solids (B.peak draws them) ----
    post(PK.HILL.x, PK.HILL.y, 96, 96, 5.6);
    q = PK.FALLS; for (i = 0; i < 4; i++) post(q.x - q.w / 2 + q.w * (i + 0.5) / 4, q.y, q.w / 4, q.d, 3.2);
    [-1, 1].forEach(function (s) { post(PK.JUMP.x + s * 35, PK.JUMP.y - 60, 16, 64, 5); });
    [PK.LIFT.a, PK.LIFT.b].forEach(function (p) { for (var c = 0; c < 4; c++) post(p[0] + (c & 1 ? 61 : -61), p[1] + (c & 2 ? 48 : -48), 14, 14, 5); });
    for (i = 0; i < PK.LIFT.n; i++) { a = (i + 0.5) / PK.LIFT.n; post(PK.LIFT.a[0] + (PK.LIFT.b[0] - PK.LIFT.a[0]) * a, PK.LIFT.a[1] + (PK.LIFT.b[1] - PK.LIFT.a[1]) * a, 26, 26, 4.2); }
    post(PK.MUG.x, PK.MUG.y, 132, 132, 2.1); post(PK.SNOWMAN.x, PK.SNOWMAN.y, 96, 96, 5); post(PK.IGLOO.x, PK.IGLOO.y, 184, 184, 2.3);
    q = PK.FREEZER; post(q.x, q.y, q.w, q.h, q.top / 1.5);
    [-1, 1].forEach(function (s) { post(PK.RINK.x + s * 330, PK.RINK.y - 35, 8, 8, 0.8); post(PK.RINK.x + s * 330, PK.RINK.y + 35, 8, 8, 0.8); });
    for (k = 0; k < 8; k++) { a = (k + 0.5) / 8 * TAU; K.obj('model', PK.BOWL.x + Math.cos(a) * 474 - 20, PK.BOWL.y + Math.sin(a) * 474 - 20, 40, 40, 2.7, { what: 'wafer', s: 1, yaw: -a - Math.PI / 2, noFit: true }); }
    // ---- the ice: THE FROZEN RIVER (falls to lake), THE SLED RUN's loop ----
    var river = K.way('ice', PK.RIVER.map(function (p) { return { x: p[0], y: p[1] }; }), 118);
    q = PK.SLED; var run = K.loop('sled', q.x, q.y, q.rx, q.ry, q.w, 48, 0, 0);
    // ---- the snow paths (S2, S3): the spine from the square, the ring round the snow hill, the spurs ----
    var HX = PK.HILL.x, HY = PK.HILL.y;
    var sN = K.line('snow', 256, HY + 470, 256, Q.y - Q.r, 92), sS = K.line('snow', 256, Q.y + Q.r, 256, 1318, 92), sS2 = K.line('snow', 256, 2266, 256, 2560, 92);
    var sW = K.line('snow', -1320, 256, Q.x - Q.r, 256, 92), sW2 = K.line('snow', -2048, 256, -1480, 256, 92), br = K.line('plank', -1490, 256, -1310, 256, 92, { cap: 'butt' });
    var sE = K.line('snow', Q.x + Q.r, 256, PK.RINK.x - PK.RINK.rx - 10, 256, 92), sE2 = K.line('snow', PK.RINK.x + PK.RINK.rx + 10, 256, 2560, 256, 84);
    var ring = K.loop('snow', HX, HY, 462, 462, 76, 32, 0, 0), sN2 = K.line('snow', 256, HY - 462, 256, -2048, 84);
    var pF = K.wobble('snow', { x: HX - 470, y: HY }, { x: PK.POOL.x + PK.POOL.rx + 40, y: PK.POOL.y + 30 }, 60, 10, 22, 0.8), pS = K.line('snow', HX + 470, HY, PK.SLED.x - PK.SLED.rx - 52, HY, 66);
    var pI = K.wobble('snow', { x: 210, y: 1190 }, { x: PK.LAKE.x + PK.LAKE.rx + 60, y: PK.LAKE.y - 130 }, 60, 12, 44, 2.6), pZ = K.wobble('snow', { x: 302, y: 1190 }, { x: 1760, y: 1680 }, 60, 14, 46, 0.5);
    var pR = K.wobble('snow', { x: PK.RINK.x, y: PK.RINK.y + PK.RINK.ry + 20 }, { x: 1440, y: 1700 }, 60, 14, -60, 0.2), pU = K.line('snow', PK.RINK.x, -500, PK.RINK.x, -780, 60);
    // ---- jump pads: giant marshmallows (one by the freezer lifts you onto it) ----
    [[-620, -1000], [1180, -640], [-1840, 560], [1250, 830], [-1560, 2300], [1480, 1500], [900, -300]].forEach(function (p) { K.jump(p[0], p[1]); K.reserve({ x: p[0] - 36, y: p[1] - 36, w: 72, h: 72 }); });
    // ---- FROSTY SQUARE: lanterns, benches facing the mug, chalets all round ----
    for (k = 0; k < 8; k++) { a = (22.5 + k * 45) * Math.PI / 180; K.prop('lantern', Q.x + Math.cos(a) * 322, Q.y + Math.sin(a) * 322, a + Math.PI, { host: 'square' }); }
    for (k = 0; k < 6; k++) { a = (k * 60) * Math.PI / 180; x = PK.MUG.x + Math.cos(a) * 158; y = PK.MUG.y + Math.sin(a) * 158; if (K.clearOf(x, y, 22)) K.prop('bench', x, y, Math.atan2(PK.MUG.x - x, -(PK.MUG.y - y))); }
    [[-150, -190, 0], [-330, 40, 1], [662, -190, 0], [842, 40, 3], [-330, 520, 1], [-150, 740, 2], [662, 740, 2], [842, 520, 3]].forEach(function (h) {        // the door looks at the square: 0 = south, 1 = east, 2 = north, 3 = west
      var w = h[2] % 2 ? 122 : 138, d = h[2] % 2 ? 138 : 122; if (!K.rectClear({ x: h[0] - w / 2, y: h[1] - d / 2, w: w, h: d }, 8)) return;
      K.obj('model', h[0] - w / 2, h[1] - d / 2, w, d, 1.5, { what: 'chalet', s: 1, yaw: [Math.PI, Math.PI / 2, 0, -Math.PI / 2][h[2]] });
      var fx = [0, 1, 0, -1][h[2]], fy = [1, 0, -1, 0][h[2]]; K.pot(h[0] + fx * 92 + fy * 58, h[1] + fy * 92 + fx * 58, 'porch'); K.pot(h[0] + fx * 92 - fy * 58, h[1] + fy * 92 - fx * 58, 'porch');
      if (R() < 0.6) K.prop('skirack', h[0] + fx * 80 + fy * 74, h[1] + fy * 80 + fx * 74, [Math.PI, Math.PI / 2, 0, -Math.PI / 2][h[2]]);
    });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { K.chest(Q.x + c[0] * 200, Q.y + c[1] * 200 + 30, 'square'); });
    // ---- IGLOO VILLAGE round the lake ----
    PK.IGLOOS.forEach(function (g) { if (!K.clearOf(g[0], g[1], 56, { objPad: 8 }) || PK.onIce(g[0], g[1], 60)) return; K.obj('model', g[0] - 50, g[1] - 50, 100, 100, 1.1, { what: 'sugarigloo', s: 1, yaw: Math.atan2(PK.LAKE.x - g[0], -(PK.LAKE.y - g[1])) }); K.pot(g[0] + 84, g[1] + 20, 'igloo'); K.pot(g[0] - 84, g[1] + 20, 'igloo'); });
    // ---- a copse of snowy pines / a model somewhere sensible in a district ----
    function pines(id, n, per, spread) {
      var bx = K.dbox(id), put = 0; for (t = 0; t < n * 14 && put < n; t++) { x = bx.x + 90 + R() * (bx.w - 180); y = bx.y + 90 + R() * (bx.h - 180); if (PK.onIce(x, y, 60) || K.distToWays(x, y) < 60 || K.nearSpecial(x, y, 50) || Math.hypot(x - M.ARENA.x, y - M.ARENA.y) < 600) continue; var m2 = 0; for (var u = 0; u < per * 7 && m2 < per; u++) { var a2 = R() * TAU, r2 = Math.sqrt(R()) * spread, tx = x + Math.cos(a2) * r2, ty = y + Math.sin(a2) * r2; if (M.district(tx, ty) !== id || !ok(tx, ty, 18)) continue; K.tree(tx, ty, 0.9 + R() * 0.45, true); m2++; } if (m2) { put++; if (R() < 0.6) K.pot(x + spread + 26, y + 20, 'pines'); } }
    }
    function put(id, what, n, r, s, fl, why) { var bx = K.dbox(id), m2 = 0; for (t = 0; t < n * 30 && m2 < n; t++) { x = bx.x + 80 + R() * (bx.w - 160); y = bx.y + 80 + R() * (bx.h - 160); if (!ok(x, y, r) || Math.hypot(x - M.ARENA.x, y - M.ARENA.y) < 560) continue; K.obj('model', x - r, y - r, r * 2, r * 2, fl, { what: what, s: s, yaw: R() * TAU }); m2++; if (why) { K.pot(x + r + 24, y + 12, why); if (R() < 0.5) K.pot(x - r - 24, y - 8, why); } } }
    pines('pines', 13, 6, 125); pines('falls', 5, 4, 95); pines('summit', 4, 3, 80); pines('slopes', 4, 3, 80); pines('igloos', 3, 3, 80); pines('rink', 4, 3, 80); pines('freezer', 2, 3, 70); pines('bowl', 3, 3, 70);
    // ---- THE BIG FREEZER: what fell out of it ----
    put('freezer', 'icecubes', 5, 46, 1.1, 1.5, 'ice'); put('freezer', 'icepops', 4, 40, 1.15, 1.6, 'pops'); put('freezer', 'peabag', 4, 40, 1.25, 0.6, 'peas');
    put('slopes', 'icepops', 2, 40, 1.1, 1.6, 'pops'); put('falls', 'icecubes', 3, 46, 1.05, 1.5, 'ice'); put('rink', 'icecubes', 2, 44, 1, 1.4, 'ice'); put('igloos', 'icepops', 2, 38, 1.1, 1.6, 'pops'); put('summit', 'icepops', 2, 38, 1.1, 1.6, 'pops');
    put('pines', 'scoopman', 2, 24, 1, 1.4, 'snowman'); put('igloos', 'scoopman', 2, 24, 1, 1.4, 'snowman'); put('rink', 'scoopman', 2, 24, 1, 1.4, 'snowman'); put('summit', 'scoopman', 1, 24, 1, 1.4, 'snowman');
    // ---- soft drifts of snow (you walk through them) ----
    ['falls', 'summit', 'slopes', 'pines', 'rink', 'igloos', 'freezer', 'bowl', 'square'].forEach(function (id) { var bx = K.dbox(id), m3 = 0; for (t = 0; t < 60 && m3 < 6; t++) { x = bx.x + 60 + R() * (bx.w - 120); y = bx.y + 60 + R() * (bx.h - 120); if (!ok(x, y, 26) || Math.hypot(x - Q.x, y - Q.y) < 380) continue; K.prop('snowbank', x, y, R() * TAU, { s: 0.8 + R() * 0.7 }); m3++; } });
    // ---- lanterns along the paths (P1), benches facing them (P3) ----
    [sN, sS, sW, sW2, sE, sE2].forEach(function (Wy) { K.lampsAlong(Wy, 270, 'lantern', { skip: function (lx, ly) { return Math.hypot(lx - Q.x, ly - Q.y) < Q.r + 50 || PK.onIce(lx, ly, 20); } }); K.benchesAlong(Wy, 380, R, 0.45); });
    [ring, pF, pS, pI, pZ, pR, pU].forEach(function (Wy) { K.lampsAlong(Wy, 330, 'lantern', { skip: function (lx, ly) { return PK.onIce(lx, ly, 20); } }); K.benchesAlong(Wy, 400, R, 0.45); });
    // ---- rewards for going up: the snow hill's steps, the freezer's lid ----
    [[0.62, 270], [2.5, 270], [3.7, 270], [5.6, 270]].forEach(function (c) { K.pot(HX + Math.cos(c[0]) * c[1], HY + Math.sin(c[0]) * c[1], 'hill'); }); K.chest(HX - 130, HY - 90, 'hill'); K.chest(HX + 140, HY + 80, 'hill');
    // ---- chests in the open (P9) ----
    [['falls', 5], ['summit', 3], ['slopes', 5], ['pines', 5], ['square', 2], ['rink', 5], ['igloos', 5], ['bowl', 3], ['freezer', 5]].forEach(function (w) { K.chestsIn(w[0], w[1], R); });
  };
  // ---- the ice under your feet: true where you glide (bridges and paths over it are dry) ----
  RC.iceAt = function (x, y) {
    if (PK.onIce(x, y, -4)) return true;
    return !!KK && KK.distToWays(x, y, slick) < 0 && KK.distToWays(x, y, dry) > 0;
  };
  // ======================= THE PAINT =====================================================
  function ell(g, q, pad, col) { g.fillStyle = col; g.beginPath(); g.ellipse(q.x, q.y, q.rx + pad, q.ry + pad, 0, 0, 6.29); g.fill(); }
  RC.ground = function (g, wx, wy, sec, cx, cy, K) {
    // never pure white: a pale blue snow, so gems, coins and the red, gold and green zones read on it
    g.fillStyle = { falls: '#cbdff3', summit: '#d5e4f4', slopes: '#d0e1f3', pines: '#c6dbea', square: '#cddcee', rink: '#cde0f3', igloos: '#d3e0f3', bowl: '#ccd8ee', freezer: '#c8daf0' }[sec] || '#cfe0f2'; g.fillRect(wx, wy, C, C);
    PC3.StageKit.blobsAround(g, cx, cy, 900, 9, 34, 96, ['rgba(255,255,255,0.35)', 'rgba(150,184,222,0.16)']);
    for (var i = 0; i < 16; i++) { var x = wx + H(cx * 16 + i, cy, 231) * C, y = wy + H(cx, cy * 16 + i, 232) * C, w = 26 + H(i, cx, 233) * 54; g.fillStyle = 'rgba(134,170,212,0.30)'; g.fillRect(x | 0, y | 0, w | 0, 3); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect((x + 5) | 0, (y - 3) | 0, (w * 0.8) | 0, 3); }      // wind ripples
    PC3.StageKit.specks(g, wx, wy, cx, cy, 90, 4000, ['rgba(255,255,255,0.95)', 'rgba(140,176,216,0.4)', 'rgba(255,255,255,0.95)'], 3, 3);
    if (sec === 'pines') PC3.StageKit.specks(g, wx, wy, cx, cy, 34, 4500, ['rgba(70,120,110,0.5)'], 4, 2);
    if (sec === 'summit') PC3.StageKit.specks(g, wx, wy, cx, cy, 30, 4700, ['rgba(255,90,110,0.55)', 'rgba(53,168,255,0.55)', 'rgba(255,201,60,0.6)'], 4, 4);
    if (sec === 'freezer') PC3.StageKit.specks(g, wx, wy, cx, cy, 26, 4800, ['rgba(95,192,58,0.8)', 'rgba(255,255,255,0.9)'], 5, 5);
  };
  // a sheet of ice: a snowy lip, a dark rim, then clear bands with skate marks and glints
  function sheet(g, q, n) {
    ell(g, q, 20, '#eaf3fd'); ell(g, q, 8, '#7fb4de'); ell(g, q, 0, '#a4dbf8'); ell(g, q, -26, '#b4e4fb'); g.save(); g.beginPath(); g.ellipse(q.x, q.y, q.rx, q.ry, 0, 0, 6.29); g.clip();
    for (var i = 0; i < 26; i++) { var x = q.x + (H(i, n, 241) - 0.5) * q.rx * 2, y = q.y + (H(n, i, 242) - 0.5) * q.ry * 2, r = 40 + H(i, n, 243) * 110, a = H(i, n, 244) * 6.28; g.strokeStyle = i % 3 ? 'rgba(255,255,255,0.5)' : 'rgba(90,150,200,0.32)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, a, a + 0.9); g.stroke(); }
    for (i = 0; i < 9; i++) { x = q.x + (H(i, n, 245) - 0.5) * q.rx * 1.6; y = q.y + (H(n, i, 246) - 0.5) * q.ry * 1.5; g.fillStyle = 'rgba(255,255,255,0.55)'; for (var k = 0; k < 4; k++) g.fillRect(x + k * 9, y - k * 9, 24, 5); }
    g.restore();
  }
  function near(q, wx, wy, r) { return Math.abs(q.x - wx - 256) < 256 + r && Math.abs(q.y - wy - 256) < 256 + r; }
  RC.under = function (g, wx, wy, sec, cx, cy, K) {
    var q, i, a, Q = PK.SQUARE;
    [PK.POOL, PK.RINK, PK.LAKE].forEach(function (e, n) { if (near(e, wx, wy, e.rx + 30)) sheet(g, e, n + 1); });
    // the rink's lines: a red middle, two blue lines, five circles
    q = PK.RINK; if (near(q, wx, wy, q.rx)) { g.save(); g.beginPath(); g.ellipse(q.x, q.y, q.rx - 2, q.ry - 2, 0, 0, 6.29); g.clip(); g.fillStyle = 'rgba(226,40,60,0.75)'; g.fillRect(q.x - 5, q.y - q.ry, 10, q.ry * 2); g.fillStyle = 'rgba(47,120,220,0.7)'; g.fillRect(q.x - 150, q.y - q.ry, 9, q.ry * 2); g.fillRect(q.x + 141, q.y - q.ry, 9, q.ry * 2); g.lineWidth = 6; g.strokeStyle = 'rgba(47,120,220,0.7)'; g.beginPath(); g.arc(q.x, q.y, 74, 0, 6.29); g.stroke(); g.strokeStyle = 'rgba(226,40,60,0.6)'; [[-240, -120], [240, -120], [-240, 120], [240, 120]].forEach(function (c) { g.beginPath(); g.arc(q.x + c[0], q.y + c[1], 46, 0, 6.29); g.stroke(); }); g.restore(); }
    // the lake's fishing hole
    q = PK.LAKE; if (near(q, wx, wy, q.rx)) { g.fillStyle = '#dff2ff'; g.beginPath(); g.arc(q.x + 40, q.y - 20, 34, 0, 6.29); g.fill(); g.fillStyle = '#2f6ea8'; g.beginPath(); g.arc(q.x + 40, q.y - 20, 26, 0, 6.29); g.fill(); g.fillStyle = '#7fd0f8'; g.fillRect(q.x + 28, q.y - 32, 14, 4); }
    // FROSTY SQUARE: pale paving stones with snow in the joints
    if (Math.hypot(Q.x - wx - 256, Q.y - wy - 256) < 900) { g.save(); g.beginPath(); g.arc(Q.x, Q.y, Q.r, 0, 6.29); g.clip(); PC3.MapKit.fx.slabs(g, Q.x - Q.r, Q.y - Q.r, Q.r * 2, Q.r * 2, 32, ['#a9b6cc', '#b4c0d4', '#9eacc4'], '#dce8f6', 43); g.restore(); g.strokeStyle = '#e8f2fd'; g.lineWidth = 16; g.beginPath(); g.arc(Q.x, Q.y, Q.r, 0, 6.29); g.stroke(); g.strokeStyle = '#c8604f'; g.lineWidth = 6; g.beginPath(); g.arc(PK.MUG.x, PK.MUG.y, 122, 0, 6.29); g.stroke(); }
    // THE SUNDAE BOWL (the arena): a glass dish set in the snow, whipped cream and cherries round the rim, a deep frozen
    // berry sauce in the middle. Dark on purpose: the red, gold and green zones all read on it
    q = PK.BOWL; if (near(q, wx, wy, 520)) {
      g.fillStyle = '#ffffff'; for (i = 0; i < 40; i++) { a = i / 40 * TAU; g.beginPath(); g.arc(q.x + Math.cos(a) * 446, q.y + Math.sin(a) * 446, i % 2 ? 34 : 27, 0, 6.29); g.fill(); }
      [[440, '#e6eefa'], [428, '#9fb6d8'], [414, '#dbe9fb'], [398, '#3a3564'], [300, '#443f74'], [290, '#36315e'], [120, '#443f74'], [112, '#3a3564']].forEach(function (c) { g.fillStyle = c[1]; g.beginPath(); g.arc(q.x, q.y, c[0], 0, 6.29); g.fill(); });
      for (i = 0; i < 20; i++) { a = (i + 0.5) / 20 * TAU; var x = q.x + Math.cos(a) * 440, y = q.y + Math.sin(a) * 440; g.fillStyle = i % 2 ? '#e2283c' : '#ff9ecb'; g.beginPath(); g.arc(x, y, i % 2 ? 13 : 8, 0, 6.29); g.fill(); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(x - 6, y - 7, 5, 4); }
      g.strokeStyle = 'rgba(160,150,220,0.35)'; g.lineWidth = 5; for (i = 0; i < 9; i++) { a = i / 9 * TAU; g.beginPath(); g.arc(q.x + Math.cos(a) * 190, q.y + Math.sin(a) * 190, 90, a, a + 1.9); g.stroke(); }
      g.fillStyle = '#5f58a0'; g.beginPath(); for (i = 0; i < 12; i++) { a = i / 12 * TAU; g.lineTo(q.x + Math.cos(a) * (i % 2 ? 40 : 84), q.y + Math.sin(a) * (i % 2 ? 40 : 84)); } g.fill();
    }
    // the freezer's cold breath on the snow in front of it, the falls' spray
    q = PK.FREEZER; if (near(q, wx, wy, 420)) { for (i = 0; i < 3; i++) { g.fillStyle = 'rgba(150,215,250,0.2)'; g.beginPath(); g.ellipse(q.x, q.y + 130, 330 - i * 60, 120 - i * 26, 0, 0, 6.29); g.fill(); } }
  };
  RC.over = function (g, wx, wy, sec, cx, cy, K) {
    var q = PK.SLED, i, a, h = PK.HILL;
    // the sled run's arrows
    if (near(q, wx, wy, 620)) for (i = 0; i < 40; i++) { a = i / 40 * TAU; var x = q.x + Math.cos(a) * q.rx, y = q.y + Math.sin(a) * q.ry; if (x < wx - 40 || x > wx + C + 40 || y < wy - 40 || y > wy + C + 40) continue; g.save(); g.translate(x, y); g.rotate(Math.atan2(Math.cos(a) * q.ry, -Math.sin(a) * q.rx)); g.fillStyle = i % 2 ? '#ffffff' : '#ffd23c'; g.beginPath(); g.moveTo(16, 0); g.lineTo(-6, -20); g.lineTo(-16, -20); g.lineTo(4, 0); g.lineTo(-16, 20); g.lineTo(-6, 20); g.fill(); g.restore(); }
    // skate marks down the frozen river
    PK.RIVER.forEach(function (p, n) { if (!n || !near({ x: p[0], y: p[1] }, wx, wy, 380)) return; var o = PK.RIVER[n - 1]; for (i = 0; i < 6; i++) { var t = (i + 0.5) / 6, x = o[0] + (p[0] - o[0]) * t, y = o[1] + (p[1] - o[1]) * t; if (K.distToWays(x, y, dry) < 26) continue; g.fillStyle = i % 2 ? 'rgba(255,255,255,0.6)' : 'rgba(90,150,200,0.35)'; g.fillRect(x - 22 + (i % 3) * 14, y - 20, 4, 40); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(x - 30 + (i % 4) * 12, y, 22, 5); } });
    // the snow hill: fresh snow on the steps, syrup run down over the top
    if (near(h, wx, wy, 420)) { g.fillStyle = '#e2edf9'; g.beginPath(); g.arc(h.x, h.y, 330, 0, 6.29); g.fill(); g.fillStyle = '#ecf4fd'; g.beginPath(); g.arc(h.x, h.y, 212, 0, 6.29); g.fill(); [[0.75, '#ff4f6a'], [1.25, '#35a8ff'], [1.95, '#ffc93c'], [2.4, '#ff4f6a'], [3.9, '#35a8ff'], [4.45, '#ffc93c'], [5.15, '#ff4f6a'], [5.55, '#35a8ff']].forEach(function (c) { g.strokeStyle = c[1]; g.lineCap = 'round'; g.lineWidth = 34; g.beginPath(); g.moveTo(h.x + Math.cos(c[0]) * 70, h.y + Math.sin(c[0]) * 70); g.lineTo(h.x + Math.cos(c[0]) * 200, h.y + Math.sin(c[0]) * 200); g.stroke(); g.beginPath(); g.moveTo(h.x + Math.cos(c[0]) * 236, h.y + Math.sin(c[0]) * 236); g.lineTo(h.x + Math.cos(c[0]) * 316, h.y + Math.sin(c[0]) * 316); g.stroke(); }); }
  };
  RC.mapExtra = function (g, k, x0, y0) {
    function el(q, col, p) { g.fillStyle = col; g.beginPath(); g.ellipse((q.x - x0) * k, (q.y - y0) * k, (q.rx + (p || 0)) * k, (q.ry + (p || 0)) * k, 0, 0, 6.29); g.fill(); }
    function disc(q, r, col) { el({ x: q.x, y: q.y, rx: r, ry: r }, col); }
    [PK.POOL, PK.RINK, PK.LAKE].forEach(function (e) { el(e, '#5cc4fa'); }); disc(PK.SQUARE, 340, '#9aa8c0'); disc(PK.MUG, 90, '#e2452e');
    disc(PK.HILL, 330, '#ffffff'); disc(PK.HILL, 214, '#ffd9e0'); disc(PK.HILL, 110, '#ff4f6a'); disc(PK.BOWL, 450, '#ffffff'); disc(PK.BOWL, 400, '#3a3564'); disc(PK.IGLOO, 110, '#ffffff'); disc(PK.SNOWMAN, 60, '#ffa6c8');
    g.fillStyle = '#ffffff'; g.fillRect((PK.FREEZER.x - 280 - x0) * k, (PK.FREEZER.y - 105 - y0) * k, 560 * k, 210 * k); g.fillStyle = '#6f86ac'; g.fillRect((PK.FALLS.x - 380 - x0) * k, (PK.FALLS.y - 55 - y0) * k, 760 * k, 110 * k);
  };
  PC3.MapKit.make('peak', RC);
  PC3.Maps.peak.iceAt = RC.iceAt;
})();
