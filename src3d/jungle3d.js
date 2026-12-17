// jungle3d.js - THE JUNGLE ISLAND (v0.99.60), stage 2. Mark (2026-12-11): "a map
// that's like an island, like a jungle island, lots of verticality ... a base camp
// ... a temple ... lots of jungle ... a volcano ... filled with Easter eggs ...
// built super intentionally", the lore: "they go to a jungle island ... full of ...
// Aztec-esque ruins". His calls on the concept sketch: a CHOCOLATE island (Aztec
// ruins + cacao: a hot-fudge volcano, a chocolate-stone temple), the volcano in a
// corner, the sea as the edge, and DOUBLE the size of Main Street (each district
// 3072 px, the island 9216 px across). Built with the map kit by docs/MAP_DESIGN.md:
//          WEST                  CENTRE                 EAST
//  NORTH   THE FUDGE VOLCANO     WATERFALL CLIFFS       THE LOST TEMPLE
//          ash slopes, fudge     three terraces, the    the stepped pyramid (the
//          rivers, the crater    river falls down them  king's arena on top), ball court
//  MIDDLE  TREETOP VILLAGE       IDOL PLAZA             SECRET COVE
//          decks on stilts,      the giant stone head,  a headland, sea arches,
//          rope bridges, pads    where the ways meet    the cove inlet
//  SOUTH   BASE CAMP (start)     SHIPWRECK BEACH        CENOTE RUINS
//          tents, the fire,      palms, the wreck,      the sinkhole pool,
//          the helipad, radio    tide pools             ruins round it
// The spine: THE OLD CAUSEWAY, base camp -> the idol plaza -> the temple stair,
// with a branch to the volcano's foot. Every height is a thing (E1): the volcano
// cone and crater, the cliff terraces, the pyramid's tiers, the cove headland,
// the treetop decks. The edge is the sea: the beach slopes into the shallows,
// and past them the surf pushes you back (no barrier).
window.PC3 = window.PC3 || {};
(function () {
  var C = 512, K = PC3.MapKit;
  if (!K) return;
  function H(a, b, c) { return PC.hash01(a, b, c); }
  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

  // ---- THE SHAPE OF THE ISLAND ---------------------------------------------------------
  var X0 = -4608, X1 = 4608;
  // a rounded square (a superellipse) with a wobbly shore and the cove's inlet in the east
  function coastR(a) {
    var c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), p = 3.2;
    var r = 4300 / Math.pow(Math.pow(c, p) + Math.pow(s, p), 1 / p);
    r += 130 * Math.sin(3 * a + 0.7) + 80 * Math.sin(7 * a + 2.1) + 50 * Math.sin(13 * a + 0.4);
    var da = Math.atan2(Math.sin(a - 0.02), Math.cos(a - 0.02));
    r -= 950 * Math.exp(-(da / 0.11) * (da / 0.11));                        // THE SECRET COVE's inlet
    return r;
  }
  // v0.99.69 PERF: the ground height asks for the shore on every read, so the shore is a TABLE
  // (2048 angles, read linearly; the cove's inlet spans ~70 of them). coastR stays the shape.
  var CT_N = 2048, CT = new Float32Array(CT_N + 1);
  for (var ct = 0; ct <= CT_N; ct++) CT[ct] = coastR(ct / CT_N * Math.PI * 2);
  CT[CT_N] = CT[0];
  function coastRT(a) { var f = (a < 0 ? a + Math.PI * 2 : a) / (Math.PI * 2) * CT_N, i = f | 0; if (i >= CT_N) i = CT_N - 1; return CT[i] + (CT[i + 1] - CT[i]) * (f - i); }
  var COAST_IN = 3000;                               // the shore never comes closer than ~3,090 (the cove's tip)
  function coastD(x, y) { return Math.sqrt(x * x + y * y) - coastRT(Math.atan2(y, x)); }   // < 0 on land
  var SHORE = [];                                    // the shoreline, sampled once (for painting)
  for (var si = 0; si < 400; si++) { var sa = si / 400 * Math.PI * 2; SHORE.push([Math.cos(sa), Math.sin(sa), coastR(sa)]); }
  function shorePath(g, off) {
    g.beginPath();
    for (var i = 0; i < SHORE.length; i++) { var q = SHORE[i], r = q[2] + off; if (i) g.lineTo(q[0] * r, q[1] * r); else g.moveTo(q[0] * r, q[1] * r); }
    g.closePath();
  }

  // ---- fixed spots -------------------------------------------------------------------------
  var V = { x: -2650, y: -2650 };                    // THE FUDGE VOLCANO
  var TP = { x: 2500, y: -2500, tiers: [[820, 1.5], [700, 3.0], [580, 4.5], [470, 6.0]] };   // THE LOST TEMPLE (half-widths, heights)
  var CAMP = { x: -2750, y: 2650 }, IDOL = { x: 0, y: -120 }, CEN = { x: 2700, y: 2700, r: 320 };
  var COVE = { x: 3450, y: -520 }, WRECK = { x: 1100, y: 3960 };
  var RIVER = [{ x: -200, y: -4300 }, { x: -160, y: -3300 }, { x: -60, y: -2400 }, { x: 260, y: -1500 }, { x: 700, y: -650 }, { x: 790, y: 60 }, { x: 620, y: 820 }, { x: 360, y: 1800 }, { x: 260, y: 2900 }, { x: 210, y: 4500 }];
  var DECKS = [                                      // THE TREETOP VILLAGE: decks on stilts (top 3 units)
    { x: -3400, y: -400, w: 250, h: 250, hut: true, pad: true }, { x: -2850, y: -400, w: 230, h: 230 },
    { x: -3400, y: 200, w: 250, h: 250, hut: true }, { x: -2850, y: 200, w: 250, h: 230, hut: true, pad: true },
    { x: -3400, y: 800, w: 230, h: 230, hut: true, pad: true },
  ];
  var JR = {
    // v0.99.67 CLIFFS (mapkit paintCliffs): fudge-brown stone courses, a jungle-green lip
    CLIFF: ['#7a5a42', '#6d4f3a', '#87664b'], CLIFF_HI: '#a8835f', CLIFF_SEAM: '#3c281d', LIP: ['#3f8a3c', '#4d9a45'], LIP_TIP: '#1f4a24',
    X0: X0, X1: X1, sea: true, LOOT_K: 2.2, TREE_MAX: 2800,   // v0.99.61 a rainforest: far more trees than the town rule (170 a Main Street)
    GRID: [['volcano', 'falls', 'temple'], ['treetop', 'idol', 'cove'], ['camp', 'beach', 'cenote']],
    SECTIONS: {
      volcano: { name: 'THE FUDGE VOLCANO', col: '#ff8a2a' },
      falls:   { name: 'WATERFALL CLIFFS',  col: '#7fd4f4' },
      temple:  { name: 'THE LOST TEMPLE',   col: '#f2c33c' },
      treetop: { name: 'TREETOP VILLAGE',   col: '#a8e04a' },
      idol:    { name: 'IDOL PLAZA',        col: '#e0b070' },
      cove:    { name: 'SECRET COVE',       col: '#35d0ff' },
      camp:    { name: 'BASE CAMP',         col: '#ff9d3b' },
      beach:   { name: 'SHIPWRECK BEACH',   col: '#f2e06a' },
      cenote:  { name: 'CENOTE RUINS',      col: '#5ad0c8' },
    },
    START: { x: -2560, y: 2440 },
    SHRINES: [
      { type: 'charge', x: -1650, y: -2600 }, { type: 'charge', x: -510, y: -1975 }, { type: 'charge', x: 1465, y: -2050 },
      { type: 'charge', x: -2350, y: -900 }, { type: 'charge', x: 1250, y: 500 }, { type: 'charge', x: 2750, y: 450 },
      { type: 'challenge', x: -1500, y: 3100 }, { type: 'challenge', x: 1750, y: 3100 }, { type: 'challenge', x: 3350, y: 1500 },
      { type: 'challenge', x: -3500, y: 1500 },
    ],
    PORTALS: [{ x: 0, y: -1250 }, { x: -1250, y: 300 }, { x: 1500, y: 1700 }, { x: -600, y: 3350 }],
    ARENA: { x: TP.x, y: TP.y },                     // the king fights on top of the pyramid
    MAPCOL: { volcano: '#5a4e4c', falls: '#4a7a54', temple: '#7a6a4a', treetop: '#2f5a2e', idol: '#5a6a40', cove: '#3f7050', camp: '#6a5a3a', beach: '#4a7040', cenote: '#3f6a4a', border: '#1f5e90' },
  };

  // ---- the ways' looks ----------------------------------------------------------------------
  K.STY.causeway = { layers: [[16, '#6e624e'], [0, '#b5a88c']], ticks: { every: 30, col: 'rgba(90,78,58,0.5)' }, worn: 'rgba(255,240,200,0.08)' };
  K.STY.jpath = { layers: [[8, '#4a3a24'], [0, '#86663e']], grit: '#6a4e2e' };
  K.STY.river = { layers: [[26, '#cfc29a'], [14, '#86c8ec'], [0, '#3a8ac8']], ticks: { every: 26, col: 'rgba(255,255,255,0.28)' } };
  K.STY.fudge = { layers: [[18, '#2a170e'], [0, '#7a3e1e']], worn: 'rgba(255,140,40,0.75)' };

  // distance to a polyline (px)
  function polyDist(L, x, y) {
    var best = 1e9;
    for (var i = 0; i < L.length - 1; i++) {
      var a = L[i], b = L[i + 1], ex = b.x - a.x, ey = b.y - a.y, t = ((x - a.x) * ex + (y - a.y) * ey) / (ex * ex + ey * ey || 1);
      t = Math.max(0, Math.min(1, t));
      var dx = a.x + ex * t - x, dy = a.y + ey * t - y, d = dx * dx + dy * dy;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  var FUDGE = [], BRIDGES = [], TREES = [], TB = {};   // filled by build() (TREES / TB: the rainforest, binned by chunk for the shade)

  JR.build = function (K, R) {
    var i, k, x, y, M = K.M;
    FUDGE.length = 0; BRIDGES.length = 0; TREES.length = 0; TB = {};
    // ---- HEIGHTS (E1): the volcano + its crater, the cliff terraces, the pyramid, the headland ----
    K.hill({ x: V.x, y: V.y, r0: 280, r1: 1500, h: 7.0 });                  // THE FUDGE VOLCANO
    K.hill({ x: V.x, y: V.y, r0: 110, r1: 330, h: -3.2 });                  // its crater
    K.deck({ x: -1650, y: -2600, hx: 110, hy: 110, h: 3.6, s: 200 });      // the shrine's LOOKOUT LEDGE on the volcano's flank (flat, P-special)
    K.hill({ x: V.x + 900, y: V.y + 300, r0: 40, r1: 300, h: 0.9 }); K.hill({ x: V.x + 250, y: V.y + 1000, r0: 40, r1: 280, h: 0.8 });   // old lava mounds
    K.deck({ x: -60, y: -3880, hx: 1300, hy: 520, h: 4.5, s: 160 });        // WATERFALL CLIFFS: three terraces stepping down to the south
    K.deck({ x: -60, y: -3250, hx: 1300, hy: 470, h: 3.0, s: 160 });
    K.deck({ x: -60, y: -2650, hx: 1300, hy: 430, h: 1.5, s: 160 });
    TP.tiers.forEach(function (t) { K.deck({ x: TP.x, y: TP.y, hx: t[0], hy: t[0], h: t[1], s: 12 }); });   // THE LOST TEMPLE: four HARD tiers (v0.99.63: stone-block walls, jungle3d JR.meshes)
    K.hill({ x: COVE.x - 150, y: COVE.y - 800, r0: 260, r1: 680, h: 2.0, sx: 0.9, sy: 1.2 });   // the headland north of the cove's inlet
    K.hill({ x: -1100, y: 3600, r0: 60, r1: 320, h: 0.7 }); K.hill({ x: 2200, y: 3750, r0: 60, r1: 300, h: 0.6 });   // dunes
    // ---- WATER: the cenote (a sinkhole pool you walk round) ----
    K.pond({ x: CEN.x, y: CEN.y, r: CEN.r, look: 'water' });
    // ---- THE WAYS: the old causeway (the spine), its volcano branch, jungle paths, the river, fudge ----
    var spine = K.way('causeway', [{ x: CAMP.x + 200, y: CAMP.y - 220 }, { x: -1700, y: 1600 }, { x: -480, y: 470 }, { x: 0, y: 330 }, { x: 470, y: -480 }, { x: 1500, y: -1380 }, { x: TP.x, y: -1540 }], 120);
    var toV = K.way('causeway', [{ x: -480, y: -460 }, { x: -1600, y: -1600 }], 100);
    var paths = [
      K.wobble('jpath', { x: -120, y: -720 }, { x: -120, y: -2150 }, 54, 10, 60, 0.4),        // the plaza to the cliffs
      K.wobble('jpath', { x: -120, y: -2150 }, { x: -260, y: -3650 }, 54, 10, 40, 1.4),       // up the terraces
      K.wobble('jpath', { x: 680, y: -60 }, { x: COVE.x - 500, y: COVE.y + 200 }, 54, 14, 80, 0.9),   // the plaza to the cove
      K.wobble('jpath', { x: -240, y: 680 }, { x: -300, y: 3800 }, 54, 16, 90, 2.2),          // the plaza to the beach (west of the river)
      K.wobble('jpath', { x: CAMP.x - 80, y: CAMP.y - 420 }, { x: -3080, y: 1050 }, 54, 10, 60, 3.1),  // the camp to the treetops
      K.wobble('jpath', { x: -3080, y: -650 }, { x: -2350, y: -1450 }, 54, 8, 40, 0.3),       // the treetops to the volcano foot
      K.wobble('jpath', { x: 400, y: 3700 }, { x: CEN.x - 420, y: CEN.y + 150 }, 54, 12, 60, 1.7),    // the beach to the cenote
      K.wobble('jpath', { x: CEN.x + 50, y: CEN.y - 420 }, { x: 3150, y: 250 }, 54, 12, 70, 2.6),     // the cenote to the cove
      K.wobble('jpath', { x: 3250, y: -1640 }, { x: COVE.x - 150, y: COVE.y - 500 }, 54, 8, 40, 0.6), // the temple to the cove
      K.wobble('jpath', { x: CAMP.x + 450, y: CAMP.y + 300 }, { x: -1150, y: 3700 }, 54, 10, 60, 1.1), // the camp to the beach
    ];
    var river = K.way('river', RIVER, 130);
    // where a way crosses the river: a plank bridge (no wading there)
    [spine, toV].concat(paths).forEach(function (Wy) {
      for (var a = 0; a < Wy.pts.length - 1; a++) for (var b = 0; b < RIVER.length - 1; b++) {
        var p = Wy.pts[a], q = Wy.pts[a + 1], r1 = RIVER[b], r2 = RIVER[b + 1];
        var d = (q.x - p.x) * (r2.y - r1.y) - (q.y - p.y) * (r2.x - r1.x);
        if (Math.abs(d) < 1e-6) continue;
        var t = ((r1.x - p.x) * (r2.y - r1.y) - (r1.y - p.y) * (r2.x - r1.x)) / d, u = ((r1.x - p.x) * (q.y - p.y) - (r1.y - p.y) * (q.x - p.x)) / d;
        if (t >= 0 && t <= 1 && u >= 0 && u <= 1) BRIDGES.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, ang: Math.atan2(q.y - p.y, q.x - p.x), w: Wy.w });
      }
    });
    // HOT FUDGE rivers down the volcano (hop them: they burn)
    [[[V.x + 120, V.y + 220], [V.x + 520, V.y + 720], [V.x + 880, V.y + 1180]],
     [[V.x - 170, V.y + 190], [V.x - 420, V.y + 780], [V.x - 520, V.y + 1230]],
     [[V.x + 240, V.y - 40], [V.x + 780, V.y - 220], [V.x + 1230, V.y - 160]]].forEach(function (L) {
      FUDGE.push(K.way('fudge', L.map(function (p) { return { x: p[0], y: p[1] }; }), 64));
    });
    // ---- BASE CAMP: tents round the fire, crates, the radio mast, the helipad ----
    K.obj('model', CAMP.x - 30, CAMP.y - 30, 60, 60, 0.5, { what: 'campfire', s: 1.3 });
    K.prop('fireGlow', CAMP.x, CAMP.y, 0, { s: 1.4 });
    for (k = 0; k < 6; k++) {
      var ta = k / 6 * Math.PI * 2 + 0.4, tx = CAMP.x + Math.cos(ta) * 340, ty = CAMP.y + Math.sin(ta) * 340;
      if (Math.hypot(tx - JR.START.x, ty - JR.START.y) < 200 || K.distToWays(tx, ty) < 70) continue;
      K.obj('model', tx - 50, ty - 50, 100, 100, 1, { what: 'tent', yaw: Math.atan2(CAMP.x - tx, -(CAMP.y - ty)) + Math.PI, s: 1.4 });
      K.pot(tx + Math.cos(ta) * 90, ty + Math.sin(ta) * 90, 'camp');
    }
    [[-3150, 2900], [-2400, 3100], [-3200, 2300]].forEach(function (c) { if (K.clearOf(c[0], c[1], 30)) { K.obj('machine', c[0] - 20, c[1] - 20, 40, 40, 1, { what: 'crates' }); K.pot(c[0] + 44, c[1], 'crates'); } });
    K.obj('model', -3100 - 20, 2420 - 20, 40, 40, 3, { what: 'radio', s: 1.2 });
    K.pad({ x: -2300, y: 2850, w: 240, h: 240, look: 'concrete', helipad: true });
    // ---- THE TREETOP VILLAGE: decks on stilts, rope bridges between, pads under three of them ----
    var DFL = 3.06 / 1.75;
    DECKS.forEach(function (D) {
      K.obj('deck', D.x - D.w / 2, D.y - D.h / 2, D.w, D.h, DFL, { float: true, hut: !!D.hut, hutYaw: H(D.x | 0, D.y | 0, 5) * 6.28 });
      if (D.pad) K.jump(D.x, D.y);                                       // a jump pad UNDER the deck: an elevator up to it
    });
    [[0, 1], [2, 3], [0, 2], [1, 3], [2, 4]].forEach(function (pr) {
      var a = DECKS[pr[0]], b = DECKS[pr[1]];
      if (a.y === b.y) K.obj('bridge', a.x + a.w / 2, a.y - 28, b.x - b.w / 2 - (a.x + a.w / 2), 56, DFL, { float: true });
      else K.obj('bridge', a.x - 28, a.y + a.h / 2, 56, b.y - b.h / 2 - (a.y + a.h / 2), DFL, { float: true });
    });
    // ---- IDOL PLAZA: the giant stone head, a ring of pillars, braziers ----
    K.obj('model', IDOL.x - 110, IDOL.y - 110, 220, 220, 3, { what: 'idolhead', s: 2.6, yaw: 0 });
    for (k = 0; k < 10; k++) { var pa = k / 10 * Math.PI * 2 + 0.31; x = Math.cos(pa) * 600; y = Math.sin(pa) * 600; if (K.distToWays(x, y) > 40) K.obj('pillar', x - 13, y - 13, 26, 26, 1, { broken: k % 3 === 1, s: 1.3 }); }
    [[-300, -300], [300, -300], [-300, 300], [300, 300]].forEach(function (c) {
      if (K.distToWays(c[0], c[1]) < 50) return;
      K.obj('model', c[0] - 22, c[1] - 22, 44, 44, 1, { what: 'brazier', s: 1.1 }); K.prop('fireGlow', c[0], c[1], 0, { y0: 1.25, s: 0.9 });
      K.pot(c[0] + 60, c[1] + 40, 'ruins');
    });
    // ---- THE LOST TEMPLE: braziers on the top, totems by the stair, the ball court, ruins ----
    var TT = TP.tiers[TP.tiers.length - 1][0] - 60;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) {
      var bx = TP.x + c[0] * TT, by = TP.y + c[1] * TT;
      K.obj('model', bx - 22, by - 22, 44, 44, 1, { what: 'brazier', s: 1.3 }); K.prop('fireGlow', bx, by, 0, { y0: 1.45, s: 1.1 });
    });
    [[-160, 80], [160, 80]].forEach(function (c) { K.obj('model', TP.x + c[0] - 24, -1540 + c[1] - 24, 48, 48, 2, { what: 'totem', s: 1.3, yaw: 0 }); });
    K.obj('model', 1950 - 40, -2240 - 20, 80, 40, 1.5, { what: 'ballring', s: 1.6, yaw: 0, root: true });
    K.obj('model', 1950 - 40, -1880 - 20, 80, 40, 1.5, { what: 'ballring', s: 1.6, yaw: Math.PI, root: true });
    K.pot(1800, -2060, 'court'); K.pot(2100, -2060, 'court');
    for (k = 0; k < 8; k++) { var ra = k / 8 * Math.PI * 2; x = TP.x + Math.cos(ra) * 1080; y = TP.y + Math.sin(ra) * 1080; if (M.district(x, y) === 'temple' && K.clearOf(x, y, 20)) K.obj('pillar', x - 13, y - 13, 26, 26, 1, { broken: k % 2 === 0, s: 1.2 }); }
    // ---- THE VOLCANO: dark boulders round its foot ----
    for (k = 0, i = 0; i < 120 && k < 22; i++) {
      var va = R() * 6.28, vr = 600 + R() * 1000; x = V.x + Math.cos(va) * vr; y = V.y + Math.sin(va) * vr;
      if (coastD(x, y) > -300 || K.distToWays(x, y) < 50 || !K.clearOf(x, y, 30, { flatOk: true })) continue;
      K.obj('model', x - 26, y - 22, 52, 44, 1, { what: 'vrock', s: 1 + R() * 0.6, root: true }); k++;
    }
    // ---- THE COVE: sea arches on the headland's shore ----
    [[3900, -1000, 0.4], [3780, 520, -0.3]].forEach(function (c) { K.obj('model', c[0] - 60, c[1] - 30, 120, 60, 3, { what: 'arch', s: 1.3, yaw: c[2], root: true }); });
    // ---- SHIPWRECK BEACH: the wreck on the sand ----
    K.obj('model', WRECK.x - 90, WRECK.y - 120, 180, 240, 2.5, { what: 'wreck', s: 1.5, yaw: 0.5, root: true });
    K.pot(WRECK.x - 140, WRECK.y - 60, 'wreck'); K.pot(WRECK.x + 120, WRECK.y + 40, 'wreck'); K.pot(WRECK.x - 60, WRECK.y + 160, 'wreck');
    // ---- THE CENOTE: a ring of ruined pillars round the sinkhole ----
    for (k = 0; k < 9; k++) { var ca = k / 9 * Math.PI * 2 + 0.2; x = CEN.x + Math.cos(ca) * (CEN.r + 140); y = CEN.y + Math.sin(ca) * (CEN.r + 140); if (K.clearOf(x, y, 18)) K.obj('pillar', x - 13, y - 13, 26, 26, 1, { broken: k % 3 === 0, s: 1.2 }); }
    K.obj('ruinwall', CEN.x - 70, CEN.y - CEN.r - 260, 140, 18, 1, { horiz: true }); K.obj('ruinwall', CEN.x + CEN.r + 250, CEN.y - 70, 18, 140, 1, { horiz: false });
    K.pot(CEN.x - CEN.r - 120, CEN.y + 80, 'ruins'); K.pot(CEN.x + 90, CEN.y + CEN.r + 130, 'ruins');
    // ---- PALMS along the whole beach (the shore's own trees, P6) ----
    for (i = 0; i < 400; i += 3) {
      var pa2 = i / 400 * Math.PI * 2, pr2 = coastR(pa2) - 150 - H(i, 1, 51) * 80;
      x = Math.cos(pa2) * pr2; y = Math.sin(pa2) * pr2;
      if (x < X0 + 80 || x > X1 - 80 || y < X0 + 80 || y > X1 - 80) continue;
      if (Math.hypot(x - CAMP.x, y - CAMP.y) < 560 || Math.hypot(x - WRECK.x, y - WRECK.y) < 260 || Math.hypot(x - V.x, y - V.y) < 1400) continue;
      if (K.distToWays(x, y) < 40 || !K.clearOf(x, y, 18, { flatOk: true, objPad: 12 })) continue;
      K.tree(x, y, 1.0 + H(i, 2, 52) * 0.35, false, 'palm', Math.floor(H(i, 4, 54) * PC3.TREE_VARIANTS.palm));
      if (H(i, 3, 53) < 0.5) K.pot(x + 30, y + 26, 'coconuts');
    }
    // ---- THE RAINFOREST (v0.99.61, Mark: "more foresty than jungle ... a more lush canopy and higher
    // trees"): every bit of land that is not a path, a landmark's clearing or a GLADE is jungle, in
    // layers: EMERGENT GIANTS (8 high, away from the paths), JUNGLE TREES + cacao (5), banana plants,
    // and big ferns on the floor. The glades (a smooth noise) keep open ground for the fights (O1).
    function vnoise(px, py, sc, sd) {
      var fx = px / sc, fy = py / sc, ix = Math.floor(fx), iy = Math.floor(fy), tx = smooth(fx - ix), ty = smooth(fy - iy);
      var a = H(ix, iy, sd), b = H(ix + 1, iy, sd), c = H(ix, iy + 1, sd), d = H(ix + 1, iy + 1, sd);
      return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
    }
    var DENS = { treetop: 0.8, falls: 0.74, idol: 0.66, cove: 0.7, beach: 0.55, cenote: 0.72, camp: 0.6, temple: 0.6, volcano: 0.45 };
    var CELL = 112, RADS = { giant: 30, jtree: 22, cacao: 18, banana: 14 }, nT = 0;
    var T0 = TP.tiers[0][0] + 150;
    for (y = X0 + 200; y < X1 - 200; y += CELL) for (x = X0 + 200; x < X1 - 200; x += CELL) {
      var h1 = H(x | 0, y | 0, 61), h2 = H(x | 0, y | 0, 62), h3 = H(x | 0, y | 0, 63), h4 = H(x | 0, y | 0, 64);
      var jx = x + (h1 - 0.5) * CELL * 0.8, jy = y + (h2 - 0.5) * CELL * 0.8;
      if (coastD(jx, jy) > -380) continue;                                    // the beach is the palms'
      var dw = K.distToWays(jx, jy);
      if (dw < 75 || vnoise(jx, jy, 620, 71) < 0.38) continue;                // the paths + the glades stay open
      if (Math.max(Math.abs(jx - TP.x), Math.abs(jy - TP.y)) < T0 || Math.hypot(jx - V.x, jy - V.y) < 1250 || Math.hypot(jx - IDOL.x, jy - IDOL.y) < 680 ||
          Math.hypot(jx - CAMP.x, jy - CAMP.y) < 640 || Math.hypot(jx - CEN.x, jy - CEN.y) < CEN.r + 300 || Math.hypot(jx - WRECK.x, jy - WRECK.y) < 320 ||
          polyDist(RIVER, jx, jy) < 110 || K.nearSpecial(jx, jy, 60)) continue;
      var dist = M.district(jx, jy);
      if (h3 > (DENS[dist] || 0.7)) continue;
      var sp = h4 < 0.2 && dw > 170 ? 'giant' : h4 < 0.62 ? 'jtree' : h4 < 0.78 ? 'cacao' : 'banana';
      if (!K.clearOf(jx, jy, RADS[sp], { objPad: 8, flatOk: true })) continue;
      var tsc = (sp === 'giant' ? 0.9 : 0.85) + H(x | 0, y | 0, 65) * 0.4;
      var tv = Math.floor(H(x | 0, y | 0, 74) * PC3.TREE_VARIANTS[sp]);   // v0.99.62 a variant of its species
      if (sp === 'banana') {                                                   // v0.99.63 (Mark: "only trees ... collidable"): a banana PLANT is a walk-through prop
        if (!K.clearOf(jx, jy, 14, { objPad: 6 })) continue;
        K.prop('banana' + (tv || ''), jx, jy, H(x | 0, y | 0, 75) * 6.28, { s: tsc });
      } else K.tree(jx, jy, tsc, false, sp, tv);
      nT++;
      var tk = Math.floor(jx / C) + ',' + Math.floor(jy / C); TREES.push([jx, jy, sp, tsc]); (TB[tk] = TB[tk] || []).push(TREES[TREES.length - 1]);
      if (H(x | 0, y | 0, 66) < 0.5) {                                        // a fern at its foot
        var fx = jx + (H(x | 0, y | 0, 67) - 0.5) * 120, fy = jy + (H(x | 0, y | 0, 68) - 0.5) * 120;
        if (K.distToWays(fx, fy) > 50 && K.clearOf(fx, fy, 14, { objPad: 4 })) K.prop('fern', fx, fy, H(x | 0, y | 0, 69) * 6.28, { s: 0.9 + H(x | 0, y | 0, 70) * 0.5 });
      }
      if (nT % 6 === 0) { var px2 = jx + 46, py2 = jy + 30; if (K.clearOf(px2, py2, 14, { objPad: 8 })) K.pot(px2, py2, 'forage'); }
    }
    // ---- torches along the causeway (P1: the spine's own lights) ----
    [spine, toV].forEach(function (Wy) { K.lampsAlong(Wy, 300, 'lantern'); });
    // ---- chests in open clearings everywhere (P9) ----
    [['volcano', 11], ['falls', 13], ['temple', 12], ['treetop', 12], ['idol', 11], ['cove', 13], ['camp', 10], ['beach', 14], ['cenote', 13]].forEach(function (w) { K.chestsIn(w[0], w[1], R, { objPad: 16, flatOk: false }); });
    // chests up on the treetop decks and the temple top are a climb's reward
    K.chest(DECKS[1].x, DECKS[1].y, 'deck'); K.chest(TP.x + 300, TP.y - 300, 'temple top');
    // nothing out at sea
    K.S.loot.pots = K.S.loot.pots.filter(function (p) { return coastD(p.x, p.y) < -60; });
    K.S.loot.chests = K.S.loot.chests.filter(function (p) { return coastD(p.x, p.y) < -80; });
  };

  // ======================= THE STEP PYRAMID (v0.99.63, Mark: "the pyramid to feel more blocky ...
  // hard blocks on that since that's actually what it's supposed to be") ======================
  // Each tier is a hard step faced with STONE BLOCKS (two courses a tier, offset like brickwork,
  // each block its own shade, dark mortar behind, a pale capstone course on top). The way up is
  // THE GRAND STAIR on the south face: one walkable flight from the causeway's end to the top
  // (JR.hMax), drawn as real steps between two stone side walls.
  var STAIR = { x0: TP.x - 120, x1: TP.x + 120, yTop: TP.y + TP.tiers[3][0] - 20, yFoot: TP.y + 960, h: TP.tiers[3][1] };
  JR.hMax = function (x, y) {
    if (x < STAIR.x0 || x > STAIR.x1 || y < STAIR.yTop || y > STAIR.yFoot) return 0;
    return STAIR.h * Math.min(1, (STAIR.yFoot - y) / (STAIR.yFoot - STAIR.yTop - 20));
  };
  JR.meshes = function (sc, K) {
    var S = new PC3.Soup(), U = 32, tiers = TP.tiers, BW = 48, BH = 0.75, DEP = 0.62, i;
    var STONE = ['#9a7a58', '#8a6a4a', '#a5855f', '#7e6044', '#927254'], MORT = '#3e2e22', CAP = '#b8987a';
    function blk(x, y, w, d, y0, h, col) { S.box(w / U, h, d / U, col, [x / U, y0 + h / 2, -y / U]); }
    tiers.forEach(function (t, n) {
      var half = t[0], top = t[1], bot = n ? tiers[n - 1][1] : 0, face = half + 14, rows = Math.round((top - bot) / BH);
      [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (sd, k) {            // N, S, W, E faces
        var horiz = sd[0] === 0, L = face * 2;
        // the mortar behind (one long dark slab), then the blocks proud of it
        if (horiz) blk(TP.x, TP.y + sd[1] * (face - DEP * U * 0.6), L, DEP * U * 0.8, bot, top - bot, MORT);
        else blk(TP.x + sd[0] * (face - DEP * U * 0.6), TP.y, DEP * U * 0.8, L, bot, top - bot, MORT);
        for (var r = 0; r < rows; r++) {
          var off = (r + n) % 2 ? BW / 2 : 0, y0 = bot + r * BH;
          for (var a = -face - off; a < face; a += BW) {
            var a0 = Math.max(-face, a), a1 = Math.min(face, a + BW); if (a1 - a0 < 8) continue;
            var mid = (a0 + a1) / 2;
            if (sd[1] === 1 && Math.abs(mid) < 128) continue;                 // the stair's gap in the south face
            var col = STONE[Math.floor(PC.hash01(n * 31 + k, Math.round(a / 7) + r * 101, 77) * STONE.length)], wv = a1 - a0 - 3;
            if (horiz) blk(TP.x + mid, TP.y + sd[1] * (face - DEP * U * 0.5), wv, DEP * U, y0 + 0.02, BH - 0.05, col);
            else blk(TP.x + sd[0] * (face - DEP * U * 0.5), TP.y + mid, DEP * U, wv, y0 + 0.02, BH - 0.05, col);
          }
        }
        // the capstones along the top edge
        if (horiz) { for (var c = -face; c < face; c += BW * 1.5) { var cm = c + BW * 0.75; if (sd[1] === 1 && Math.abs(cm) < 128) continue; blk(TP.x + cm, TP.y + sd[1] * (face - DEP * U * 0.55), BW * 1.5 - 4, DEP * U * 1.15, top - 0.02, 0.16, CAP); } }
        else for (c = -face; c < face; c += BW * 1.5) blk(TP.x + sd[0] * (face - DEP * U * 0.55), TP.y + c + BW * 0.75, DEP * U * 1.15, BW * 1.5 - 4, top - 0.02, 0.16, CAP);
      });
    });
    // THE GRAND STAIR: 16 real steps up the ramp, stone side walls flanking it
    var nS = 16, run = STAIR.yFoot - STAIR.yTop;
    for (i = 0; i < nS; i++) {
      var ya = STAIR.yFoot - run * i / nS, yb = STAIR.yFoot - run * (i + 1) / nS, hT = STAIR.h * (i + 0.5) / nS;
      S.box((STAIR.x1 - STAIR.x0 - 8) / U, hT, (ya - yb) / U, i % 2 ? '#c2a880' : '#b89c74', [TP.x / U, hT / 2, -((ya + yb) / 2) / U]);
      S.box((STAIR.x1 - STAIR.x0 - 8) / U, 0.06, 0.12, '#7a5e40', [TP.x / U, hT + 0.01, -(ya - 3) / U]);   // the step's nose shadow
    }
    [-1, 1].forEach(function (sd) {
      var wx = TP.x + sd * 134;
      for (i = 0; i < nS; i++) {
        var ya2 = STAIR.yFoot - run * i / nS, yb2 = STAIR.yFoot - run * (i + 1) / nS, hW = STAIR.h * (i + 1) / nS + 0.45;
        S.box(26 / U, hW, (ya2 - yb2 - 2) / U, STONE[(i + (sd > 0 ? 1 : 3)) % STONE.length], [wx / U, hW / 2, -((ya2 + yb2) / 2) / U]);
      }
    });
    var M = PC3.gfx && PC3.gfx.models && PC3.gfx.models.mats;
    return [S.mesh('templeBlocks', M ? M.lit : null)];
  };

  // ======================= GROUND RULES ========================================================
  // the beach slopes down into the sea (the height the kit adds on top of its things)
  // v0.99.63 (Mark: "flowing water ... so I can sink in it"): the RIVER's bed is dug out (not under
  // a bridge: you cross dry), and past the beach the sea floor shelves down under the waves
  function riverCarve(x, y) {
    var d = polyDist(RIVER, x, y);
    if (d >= 72) return 0;
    for (var i = 0; i < BRIDGES.length; i++) if (Math.hypot(BRIDGES[i].x - x, BRIDGES[i].y - y) < BRIDGES[i].w * 0.5 + 46) return 0;
    return -0.78 * smooth((72 - d) / 42);
  }
  // v0.99.68 TERRACES (mapkit buildTerrace; Mark: "can we do the map?", the world, PokéBonk's way):
  // the island's land steps up in 3-unit levels with fudge-stone cliffs and grassy slopes; flat
  // where things need it (the beaches, the river, base camp, the temple, the shrines + portals)
  JR.TERRACE = {
    STEP: 3.0, LEVELS: 2, FREQ: 1 / 3200, SOFT: [0.008, 0.35], RAMP: [50, 170], WALK: 0.9, RAMP_SLOPE: 0.4, TREE_SLOPE: 0.9,
    mask: function (x, y) {
      var m = smooth((-coastD(x, y) - 650) / 700);                                       // the beaches stay low
      m = Math.min(m, smooth((polyDist(RIVER, x, y) - 220) / 380));                       // the river valley
      m = Math.min(m, smooth((Math.hypot(x - JR.START.x, y - JR.START.y) - 420) / 500));  // base camp
      m = Math.min(m, smooth((Math.max(Math.abs(x - TP.x), Math.abs(y - TP.y)) - 900) / 400));   // the temple stands on its own
      m = Math.min(m, smooth((Math.hypot(x - V.x, y - V.y) - 1500) / 600));               // the volcano is its own mountain
      for (var i = 0; i < JR.SHRINES.length; i++) m = Math.min(m, smooth((Math.hypot(x - JR.SHRINES[i].x, y - JR.SHRINES[i].y) - 160) / 260));
      for (var k = 0; k < JR.PORTALS.length; k++) m = Math.min(m, smooth((Math.hypot(x - JR.PORTALS[k].x, y - JR.PORTALS[k].y) - 160) / 260));
      return m;
    },
  };
  JR.hExtra = function (x, y) {
    var r2 = x * x + y * y, sea = 0;
    if (r2 > COAST_IN * COAST_IN) { var d = coastD(x, y); if (d > -60) sea = -0.95 * smooth((d + 60) / 260); }   // inland: no shore maths
    return sea + riverCarve(x, y);
  };
  JR.water = function (K) {
    var M = K.M;
    return [{ kind: 'ribbon', pts: RIVER, w: 132, level: function (x, y) { return M.h(x, y) - riverCarve(x, y) - 0.14; } }, { kind: 'sea', level: -0.32 }];
  };
  // THE SEA WALL (v0.99.70, Mark: "a hard invisible wall in the ocean, so that they don't go too
  // far"): out past the shallows you simply stop (no push, no message); you slide along it.
  // pad: be this far inside it (a spawn spot stays near the beach)
  JR.SEA_WALL = 200;
  JR.shore = function (x, y, pad) {
    var a = Math.atan2(y, x), lim = coastRT(a) + JR.SEA_WALL - (pad || 0), r = Math.sqrt(x * x + y * y);
    if (r <= lim) return null;
    return { x: Math.cos(a) * lim, y: Math.sin(a) * lim };
  };
  // wading: the shallows and the river (not on a bridge)
  JR.slowAt = function (x, y) {
    if (coastD(x, y) > -30) return 0.72;
    if (polyDist(RIVER, x, y) < 62) {
      for (var i = 0; i < BRIDGES.length; i++) if (Math.hypot(BRIDGES[i].x - x, BRIDGES[i].y - y) < BRIDGES[i].w * 0.5 + 50) return 1;
      return 0.7;
    }
    return 1;
  };
  // hot fudge: the rivers down the volcano and the crater's lake
  JR.hurtAt = function (x, y) {
    if (Math.hypot(x - V.x, y - V.y) < 200) return 9;
    for (var i = 0; i < FUDGE.length; i++) if (polyDist(FUDGE[i].pts, x, y) < FUDGE[i].w / 2 - 6) return 6;
    return 0;
  };

  // ======================= PAINT ================================================================
  var SEA = '#2f7fbf', SEA2 = '#3a90cc', SHALLOW = '#5fb8dc', WET = '#d6c48e', SAND = '#ead79c';
  function seaWaves(g, wx, wy, cx, cy) {
    PC3.StageKit.specks(g, wx, wy, cx, cy, 70, 9100, ['rgba(255,255,255,0.35)', 'rgba(180,230,255,0.4)'], 14, 3);
  }
  JR.borderPaint = function (g, wx, wy, cx, cy) { g.fillStyle = SEA; g.fillRect(wx, wy, C, C); seaWaves(g, wx, wy, cx, cy); };
  JR.ground = function (g, wx, wy, sec, cx, cy, K) {
    var S = PC3.StageKit, mx = wx + 256, my = wy + 256, cd = coastD(mx, my);
    // the sea, the shallows, the wet sand, the beach, then the land
    g.fillStyle = SEA; g.fillRect(wx, wy, C, C);
    if (cd > 700) { seaWaves(g, wx, wy, cx, cy); return; }
    g.fillStyle = SEA2; shorePath(g, 320); g.fill();
    g.fillStyle = SHALLOW; shorePath(g, 150); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,0.6)'; shorePath(g, 40); g.stroke();   // the surf line
    g.fillStyle = WET; shorePath(g, 20); g.fill();
    g.fillStyle = SAND; shorePath(g, -40); g.fill();
    if (cd < -1000 || cd > -900) S.specks(g, wx, wy, cx, cy, 90, 9200, ['rgba(180,150,90,0.4)', 'rgba(255,255,255,0.4)'], 3, 2);
    // the land: the jungle floor, clipped inside the beach
    g.save(); shorePath(g, -260); g.clip();
    var base = { volcano: '#5a6a3a', falls: '#4a8040', temple: '#557a3a', treetop: '#2f6428', idol: '#4f7a36', cove: '#4f8a46', camp: '#5a7a38', beach: '#5f8a42', cenote: '#3f7438' }[sec] || '#4a7a38';
    g.fillStyle = base; g.fillRect(wx, wy, C, C);
    S.blobsAround(g, cx, cy, 9300, 14, 24, 80, ['rgba(20,50,15,0.18)', 'rgba(120,90,40,0.12)', 'rgba(200,230,120,0.07)']);
    S.specks(g, wx, wy, cx, cy, 240, 9400, ['rgba(20,60,20,0.4)', 'rgba(140,110,60,0.35)', 'rgba(190,230,120,0.3)'], 2, 4);
    if (sec === 'treetop' || sec === 'cenote') S.blobsAround(g, cx, cy, 9500, 10, 40, 110, ['rgba(10,40,10,0.22)']);
    // v0.99.61 THE CANOPY's SHADE: dappled dark under every tree, leaf litter in it
    var SH = { giant: 120, jtree: 80, cacao: 56, banana: 40 };
    for (var tj = cy - 1; tj <= cy + 1; tj++) for (var ti = cx - 1; ti <= cx + 1; ti++) {
      var TL = TB[ti + ',' + tj]; if (!TL) continue;
      for (var tn = 0; tn < TL.length; tn++) {
        var T = TL[tn], sr = SH[T[2]] * T[3];
        if (T[0] + sr < wx || T[0] - sr > wx + C || T[1] + sr < wy || T[1] - sr > wy + C) continue;
        for (var dp = 0; dp < 7; dp++) {                                       // dappled: patches of shade, light between them
          var da = H(tn, dp, 96) * 6.28, dr = Math.sqrt(H(dp, tn, 97)) * sr * 0.75, ds = sr * (0.22 + H(tn + dp, 3, 95) * 0.2);
          g.fillStyle = dp % 2 ? 'rgba(10,36,12,0.16)' : 'rgba(14,44,14,0.12)'; g.beginPath(); g.arc(T[0] + Math.cos(da) * dr, T[1] + Math.sin(da) * dr, ds, 0, 6.283); g.fill();
        }
        for (var lf = 0; lf < 6; lf++) { var la = H(tn, lf, 98) * 6.28, lr = H(lf, tn, 99) * sr * 0.8; g.fillStyle = lf % 2 ? 'rgba(120,80,40,0.45)' : 'rgba(150,120,50,0.4)'; g.fillRect(T[0] + Math.cos(la) * lr, T[1] + Math.sin(la) * lr, 5, 3); }
      }
    }
    // THE VOLCANO's ash: dark round the cone, fading into the jungle
    var vd = Math.hypot(mx - V.x, my - V.y);
    if (vd < 2400) {
      var gr = g.createRadialGradient(V.x, V.y, 200, V.x, V.y, 1750);
      gr.addColorStop(0, '#3e3430'); gr.addColorStop(0.55, '#5a4e4a'); gr.addColorStop(0.85, 'rgba(90,78,74,0.6)'); gr.addColorStop(1, 'rgba(90,78,74,0)');
      g.fillStyle = gr; g.fillRect(wx, wy, C, C);
      PC3.MapKit.fx.speckle(g, wx, wy, C, C, 6, 9600, 0.12, 'rgba(30,24,22,0.5)', 3);
      // cracks that glow on the cone
      g.strokeStyle = 'rgba(255,120,40,0.55)'; g.lineWidth = 3;
      for (var c = 0; c < 18; c++) { var ca = H(c, 1, 97) * 6.28, c0 = 360 + H(c, 2, 97) * 600; g.beginPath(); g.moveTo(V.x + Math.cos(ca) * c0, V.y + Math.sin(ca) * c0); g.lineTo(V.x + Math.cos(ca + 0.05) * (c0 + 120), V.y + Math.sin(ca + 0.05) * (c0 + 120)); g.lineTo(V.x + Math.cos(ca - 0.03) * (c0 + 200), V.y + Math.sin(ca - 0.03) * (c0 + 200)); g.stroke(); }
    }
    // WATERFALL CLIFFS: rock faces along the terrace edges
    if (sec === 'falls' || (my < -2000 && Math.abs(mx) < 1700)) {
      [-3360, -2780, -2220].forEach(function (ey) {
        g.fillStyle = 'rgba(120,112,100,0.85)'; g.fillRect(-1360, ey - 60, 2600, 150);
        PC3.MapKit.fx.speckle(g, -1360, ey - 60, 2600, 150, 6, 9700, 0.3, 'rgba(70,64,58,0.6)', 4);
      });
    }
    // THE TEMPLE: stone paving round the pyramid, its tiers as stone blocks, the grand stair
    if (Math.hypot(mx - TP.x, my - TP.y) < 1800) {
      var t0 = TP.tiers[0][0] + 160;
      PC3.MapKit.fx.slabs(g, Math.max(wx, TP.x - t0), Math.max(wy, TP.y - t0), Math.min(wx + C, TP.x + t0) - Math.max(wx, TP.x - t0), Math.min(wy + C, TP.y + t0) - Math.max(wy, TP.y - t0), 48, ['#b5a080', '#a8936f', '#bea98a'], '#8a7656', 31);
      TP.tiers.forEach(function (t, n) {
        g.strokeStyle = n % 2 ? '#7a6446' : '#6a5438'; g.lineWidth = 10; g.strokeRect(TP.x - t[0], TP.y - t[0], t[0] * 2, t[0] * 2);
        g.fillStyle = 'rgba(255,240,200,0.06)'; g.fillRect(TP.x - t[0], TP.y - t[0], t[0] * 2, t[0] * 2);
      });
      g.fillStyle = '#c9b48e'; g.fillRect(TP.x - 120, TP.y + TP.tiers[3][0], 240, TP.tiers[0][0] - TP.tiers[3][0] + 60);   // THE GRAND STAIR (south face)
      g.fillStyle = 'rgba(90,70,40,0.55)';
      for (var st = TP.y + TP.tiers[3][0]; st < TP.y + TP.tiers[0][0] + 60; st += 22) g.fillRect(TP.x - 120, st, 240, 4);
      g.fillStyle = '#7a5a3a'; g.fillRect(TP.x - 120, TP.y + TP.tiers[3][0], 14, TP.tiers[0][0] - TP.tiers[3][0] + 60); g.fillRect(TP.x + 106, TP.y + TP.tiers[3][0], 14, TP.tiers[0][0] - TP.tiers[3][0] + 60);
      // the ball court's field
      g.fillStyle = '#c9b48e'; g.fillRect(1700, -2180, 500, 240); g.strokeStyle = '#8a7656'; g.lineWidth = 6; g.strokeRect(1700, -2180, 500, 240);
    }
    // IDOL PLAZA: old paving, cracked, grass in the joints
    if (Math.hypot(mx - IDOL.x, my - IDOL.y) < 1200) {
      g.save(); g.beginPath(); g.arc(0, 0, 720, 0, 6.29); g.clip();
      PC3.MapKit.fx.slabs(g, wx, wy, C, C, 56, ['#b8ab8e', '#a99c80', '#c4b79a'], '#8a7e66', 33);
      S.blobsAround(g, cx, cy, 9800, 8, 14, 40, ['rgba(80,130,50,0.45)']);
      g.restore();
      g.strokeStyle = '#8a7e66'; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 720, 0, 6.29); g.stroke();
    }
    // BASE CAMP: a trodden dirt clearing, the helipad
    if (Math.hypot(mx - CAMP.x, my - CAMP.y) < 1100) {
      g.fillStyle = '#9a7a4e'; g.beginPath(); g.arc(CAMP.x, CAMP.y, 560, 0, 6.29); g.fill();
      PC3.MapKit.fx.speckle(g, wx, wy, C, C, 5, 9900, 0.15, 'rgba(120,90,50,0.5)', 3);
    }
    // THE CENOTE: a pale limestone rim
    if (Math.hypot(mx - CEN.x, my - CEN.y) < 1000) { g.fillStyle = '#cfc6ae'; g.beginPath(); g.arc(CEN.x, CEN.y, CEN.r + 110, 0, 6.29); g.fill(); g.fillStyle = '#b8ad94'; g.beginPath(); g.arc(CEN.x, CEN.y, CEN.r + 50, 0, 6.29); g.fill(); }
    g.restore();
  };
  JR.over = function (g, wx, wy, sec, cx, cy, K) {
    var mx = wx + 256, my = wy + 256;
    // the crater's hot-fudge lake, bubbling
    if (Math.hypot(mx - V.x, my - V.y) < 900) {
      g.fillStyle = '#2a170e'; g.beginPath(); g.arc(V.x, V.y, 230, 0, 6.29); g.fill();
      g.fillStyle = '#7a3e1e'; g.beginPath(); g.arc(V.x, V.y, 200, 0, 6.29); g.fill();
      g.fillStyle = 'rgba(255,140,40,0.8)';
      for (var b = 0; b < 14; b++) { g.beginPath(); g.arc(V.x + Math.cos(b * 2.3) * 120 * H(b, 1, 3), V.y + Math.sin(b * 2.3) * 120 * H(b, 2, 3), 10 + H(b, 3, 3) * 16, 0, 6.29); g.fill(); }
    }
    // WATERFALLS where the river drops over each terrace edge
    [-3360, -2780, -2220].forEach(function (ey) {
      var rx = -60 - 100 + (ey + 3360) * 0.1;
      if (Math.abs(ey - my) > 700 || Math.abs(rx - mx) > 700) return;
      g.fillStyle = 'rgba(240,250,255,0.85)'; g.fillRect(rx - 80, ey - 70, 160, 170);
      g.fillStyle = 'rgba(160,215,245,0.8)'; for (var f = 0; f < 8; f++) g.fillRect(rx - 76 + f * 20, ey - 70, 6, 170);
    });
    // bridges over the river
    BRIDGES.forEach(function (B) {
      if (Math.abs(B.x - mx) > 600 || Math.abs(B.y - my) > 600) return;
      g.save(); g.translate(B.x, B.y); g.rotate(B.ang);
      g.fillStyle = '#7a5232'; g.fillRect(-110, -B.w / 2 - 6, 220, B.w + 12);
      g.fillStyle = '#a07040'; for (var p = -104; p < 104; p += 16) g.fillRect(p, -B.w / 2, 12, B.w);
      g.restore();
    });
    // the helipad's H
    K.S.pads.forEach(function (P) {
      if (!P.helipad || P.x > wx + C || P.x + P.w < wx || P.y > wy + C || P.y + P.h < wy) return;
      var hx = P.x + P.w / 2, hy = P.y + P.h / 2;
      g.strokeStyle = '#f2c33c'; g.lineWidth = 8; g.beginPath(); g.arc(hx, hy, P.w * 0.38, 0, 6.29); g.stroke();
      g.fillStyle = '#ffffff'; g.fillRect(hx - 40, hy - 46, 16, 92); g.fillRect(hx + 24, hy - 46, 16, 92); g.fillRect(hx - 24, hy - 8, 48, 16);
    });
    // tide pools on the beach
    if (coastD(mx, my) > -500 && coastD(mx, my) < 200) PC3.StageKit.blobsAround(g, cx, cy, 9990, 2, 16, 34, ['rgba(95,184,220,0.8)'], function (x, y) { var d = coastD(x, y); return d > -200 && d < -60; });
  };
  // the minimap: the island in its sea
  JR.mapUnder = function (g, k, x0, y0) {
    g.fillStyle = '#1f5e90'; g.fillRect(0, 0, 4000, 4000);
    g.save(); g.translate(-x0 * k, -y0 * k); g.scale(k, k);
    g.fillStyle = '#4fa8d0'; shorePath(g, 150); g.fill();
    g.fillStyle = '#e2cf9a'; shorePath(g, 0); g.fill();
    g.fillStyle = '#3f7038'; shorePath(g, -250); g.fill();
    var gr = g.createRadialGradient(V.x, V.y, 100, V.x, V.y, 1500); gr.addColorStop(0, '#3e3430'); gr.addColorStop(1, 'rgba(90,78,74,0)'); g.fillStyle = gr; g.beginPath(); g.arc(V.x, V.y, 1500, 0, 6.29); g.fill();
    g.fillStyle = '#ff8a2a'; g.beginPath(); g.arc(V.x, V.y, 200, 0, 6.29); g.fill();
    TP.tiers.forEach(function (t, n) { g.fillStyle = ['#a8936f', '#b5a080', '#c4b08e', '#d2c09e'][n]; g.fillRect(TP.x - t[0], TP.y - t[0], t[0] * 2, t[0] * 2); });
    g.fillStyle = '#b8ab8e'; g.beginPath(); g.arc(0, 0, 720, 0, 6.29); g.fill();
    g.fillStyle = '#9a7a4e'; g.beginPath(); g.arc(CAMP.x, CAMP.y, 560, 0, 6.29); g.fill();
    g.restore();
  };
  JR.WAYCOL = { causeway: '#cfc2a2', jpath: '#9a7a4a', river: '#4fa8e0', fudge: '#c0602a' };
  JR.OBJCOL = function (o) { return o.kind === 'deck' || o.kind === 'bridge' ? '#c9a070' : o.kind === 'model' ? ({ tent: '#e07a30', idolhead: '#8a6a4a', wreck: '#7a5232', radio: '#cfd4e8' }[o.what] || '#8a877d') : o.kind === 'tree' ? '#1c3f20' : null; };
  K.make('jungle', JR);
  PC3.Jungle = { coastD: coastD, coastR: coastR, V: V, TP: TP, CAMP: CAMP, DECKS: DECKS, RIVER: RIVER };
})();
