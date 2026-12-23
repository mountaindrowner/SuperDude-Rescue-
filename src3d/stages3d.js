// stages3d.js - the stage RECIPES built with the map kit (mapkit3d.js), by the
// map design language (docs/MAP_DESIGN.md, v0.99.43 on). Main Street v2 has its
// own module (mainstreet3d.js); these are the other stages:
//   ADVENTURE PARK (v0.99.43)
// Each recipe: GRID (3 x 3 districts, north row first), SECTIONS, the fixed
// spots (SHRINES, PORTALS, ARENA), a build(K, R) that lays out the heights,
// ways, objects, props and loot spots by their hosts, and the painters.
window.PC3 = window.PC3 || {};
(function () {
  var C = 512;
  function H(a, b, c) { return PC.hash01(a, b, c); }
  function inCircle(x, y, cx, cy, r) { return (x - cx) * (x - cx) + (y - cy) * (y - cy) < r * r; }
  // blobs keyed by chunk, drawn from the 3 x 3 neighbourhood so one that spills
  // over a chunk edge is drawn on both sides (no seams)
  function blobsAround(g, cx, cy, salt, n, r0, r1, cols, keep) {
    for (var j = cy - 1; j <= cy + 1; j++) for (var i = cx - 1; i <= cx + 1; i++) {
      for (var k = 0; k < n; k++) {
        var x = i * C + H(i, j, salt + k) * C, y = j * C + H(i, j, salt + 50 + k) * C, r = r0 + H(i, j, salt + 100 + k) * (r1 - r0);
        if (x + r < cx * C || x - r > cx * C + C || y + r < cy * C || y - r > cy * C + C) continue;
        if (keep && !keep(x, y)) continue;
        g.fillStyle = cols[k % cols.length]; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill();
      }
    }
  }
  function specks(g, wx, wy, cx, cy, n, salt, cols, w, h, keep) {
    for (var i = 0; i < n; i++) {
      var x = wx + ((H(cx, cy, salt + i) * C) | 0), y = wy + ((H(cx, cy, salt + 7000 + i) * C) | 0);
      if (keep && !keep(x, y)) continue;
      g.fillStyle = cols[i % cols.length]; g.fillRect(x, y, w || 2, h || 2);
    }
  }
  function grass(g, wx, wy, cx, cy, base) {
    g.fillStyle = base; g.fillRect(wx, wy, C, C);
    blobsAround(g, cx, cy, 10, 18, 22, 70, ['rgba(255,255,220,0.07)', 'rgba(20,60,20,0.08)']);
    specks(g, wx, wy, cx, cy, 220, 1000, ['rgba(30,80,30,0.35)', 'rgba(30,80,30,0.35)', 'rgba(200,240,140,0.35)'], 2, 4);
  }
  function hillCrowns(g, K, wx, wy, flowers) {
    K.S.hills.forEach(function (q, n) {
      if (q.h <= 0 || q.x + q.r1 < wx || q.x - q.r1 > wx + C || q.y + q.r1 < wy || q.y - q.r1 > wy + C) return;
      g.fillStyle = 'rgba(255,255,210,0.10)'; g.beginPath(); g.ellipse(q.x, q.y, (q.r0 + 60) * (q.sx || 1), (q.r0 + 60) * (q.sy || 1), 0, 0, 6.29); g.fill();
      if (flowers) for (var k = 0; k < 40; k++) {
        var fa = H(k, n, 81) * 6.29, fr = q.r0 + 20 + H(k, n, 82) * 70;
        g.fillStyle = flowers[k % flowers.length]; g.fillRect(q.x + Math.cos(fa) * fr * (q.sx || 1), q.y + Math.sin(fa) * fr * (q.sy || 1), 4, 4);
      }
    });
  }
  PC3.StageKit = { blobsAround: blobsAround, specks: specks, grass: grass, hillCrowns: hillCrowns };

  // =====================================================================================
  // ADVENTURE PARK (v0.99.43). A real town park, laid out like one:
  //          WEST                 CENTRE                 EAST
  //  NORTH   THE WILD WOODS       ROLLING HILLS          THE ORCHARD
  //          trails, the ruins    three grassy hills     fruit-tree rows, the fruit yard
  //  MIDDLE  THE BIG POND         FOUNTAIN CIRCLE        THE PLAYGROUND
  //          the lake, its loop   the hub, the fountain  sand pits, the giant slide
  //  SOUTH   PICNIC MEADOW        THE GREAT LAWN         THE ROCK GARDEN
  //          the duck pond        open (the king arena)  the standing stones mound
  // The spine: THE GRAND PROMENADE (north to south) and THE LAKE WALK (west to
  // east) cross at the fountain circle. Heights are hills and the rock garden
  // mound (natural slopes, E2); nothing is raised without a reason.
  // =====================================================================================
  var PK = {
    GRID: [['woods', 'hills', 'orchard'], ['pond', 'plaza', 'play'], ['meadow', 'lawn', 'rocks']],
    SECTIONS: {
      woods:   { name: 'THE WILD WOODS',   col: '#7fd07a' },
      hills:   { name: 'ROLLING HILLS',    col: '#c6e06a' },
      orchard: { name: 'THE ORCHARD',      col: '#ff9d3b' },
      pond:    { name: 'THE BIG POND',     col: '#35d0ff' },
      plaza:   { name: 'FOUNTAIN CIRCLE',  col: '#f2c33c' },
      play:    { name: 'THE PLAYGROUND',   col: '#ff9ecb' },
      meadow:  { name: 'PICNIC MEADOW',    col: '#a8e04a' },
      lawn:    { name: 'THE GREAT LAWN',   col: '#7cd05a' },
      rocks:   { name: 'THE ROCK GARDEN',  col: '#c9c2b0' },
    },
    SHRINES: [
      { type: 'charge', x: -1150, y: -1150 }, { type: 'charge', x: -1750, y: -150 }, { type: 'charge', x: 680, y: -760 },
      { type: 'charge', x: 2170, y: 660 }, { type: 'charge', x: -1800, y: 1250 }, { type: 'charge', x: 1250, y: 2350 },
      { type: 'challenge', x: -220, y: -1450 }, { type: 'challenge', x: 1800, y: 1750 }, { type: 'challenge', x: -1550, y: -1650 },
      { type: 'challenge', x: 1792, y: -1280 },
    ],
    PORTALS: [{ x: 256, y: -1900 }, { x: -1920, y: 256 }, { x: 2400, y: 256 }, { x: 256, y: 2400 }],
    ARENA: { x: 256, y: 1792 },
    MAPCOL: { woods: '#2f5a34', hills: '#4a7a44', orchard: '#46703e', pond: '#3d6a44', plaza: '#5a6a4a', play: '#4a6e44', meadow: '#47763f', lawn: '#4a7c46', rocks: '#6a6858', border: '#0b0d18' },
    EDGE: 'rgba(120,170,110,0.8)',
  };
  var POND = { x: -1250, y: 640, r: 300, ry: 220 }, DUCK = { x: -1280, y: 1800, r: 120 };
  var BP = PC3.Builds.PARK;                              // v0.99.85 the built attractions (builds3d.js)
  var MOUND = { x: 1800, y: 1750, r0: 140, r1: 380, h: 1.5 }, YARD = { x: 1792, y: -1280, r: 175 };
  var PLAY = [{ x: 1400, y: -130, w: 340, h: 230 }, { x: 2170, y: -130, w: 380, h: 250 }];
  // v0.99.85 THE TREETOP COURSE: decks in the trees of THE WILD WOODS, rope bridges between, a jump pad under two
  var TOPS = [{ x: -1720, y: -620, w: 170, h: 170, hut: 1, pad: 1 }, { x: -1330, y: -620, w: 150, h: 150 }, { x: -900, y: -620, w: 170, h: 170, pad: 1 }, { x: -900, y: -940, w: 150, h: 150, hut: 1 }, { x: -1720, y: -1180, w: 150, h: 150 }];
  // what grows where: leafy oaks and blossom in the park, big old ones in the woods, fruit in the orchard
  PK.treeOf = function (x, y, s, pine, d) {
    var q = H(x | 0, y | 0, 77);
    if (d === 'orchard') return { what: 'fruit', v: (Math.floor((y + 2048) / 200) % 3 + 3) % 3, s: s * 1.15 };
    if (pine) return null;
    return { what: 'oak', v: q < (d === 'woods' ? 0.05 : 0.22) ? 2 : q < 0.6 ? 1 : 0, s: d === 'woods' ? s * 1.4 : s };
  };
  PK.hExtra = function (x, y) { return PC3.Builds.terraceH(BP.HILL, x, y) + PC3.Builds.terraceH(BP.ROCKS, x, y); };
  PK.meshes = function (sc, K) { return PC3.Builds.park(sc, K); };
  PK.CLIFFS = false;                                     // its walls are built, not painted
  PK.build = function (K, R) {
    var i, k, x, y, M = K.M;
    // ---- heights: the hills (natural slopes) and the rock garden mound (E1, E2) ----
    // v0.99.85 LOOKOUT HILL (rock ledges, wooden stairs) and the ROCK GARDEN's two stone terraces: PK.hExtra
    K.hill({ x: 700, y: -1230, r0: 90, r1: 270, h: 1.0 });
    K.hill({ x: 640, y: -1760, r0: 70, r1: 220, h: 0.8 });
    K.hill({ x: -1960, y: -1260, r0: 40, r1: 220, h: 0.6 }); K.hill({ x: -880, y: -1700, r0: 40, r1: 200, h: 0.5 });   // woodland knolls
    K.hill({ x: -700, y: 2250, r0: 50, r1: 240, h: 0.6 });                  // a meadow rise
    // ---- water ----
    K.pond({ x: POND.x, y: POND.y, r: POND.r, ry: POND.ry, look: 'water' });
    K.pond({ x: DUCK.x, y: DUCK.y, r: DUCK.r, look: 'water' });
    // ---- the spine (S2) and the paths (S3): every path ends somewhere ----
    var prom = K.line('paved', 256, -2048, 256, 2560, 112);                 // THE GRAND PROMENADE
    var walk = K.line('paved', -2048, 256, 2560, 256, 96);                  // THE LAKE WALK
    var lake = K.loop('dirt', POND.x, POND.y, POND.r + 130, POND.ry + 120, 46, 40, 0.04, 1.3);
    var mead = K.loop('dirt', DUCK.x, DUCK.y, 440, 400, 46, 40, 0.05, 2.1);
    var rockL = K.loop('gravel', MOUND.x, MOUND.y, 480, 470, 44, 40, 0.03, 0.7);
    var t1 = K.wobble('dirt', { x: -1150, y: 210 }, { x: -1250, y: -1080 }, 46, 14, 50, 0.4);    // lake walk -> the woods
    var t2 = K.wobble('dirt', { x: -1250, y: -1080 }, { x: -1520, y: -1500 }, 46, 8, 30, 1.1);   // -> the ruins
    var t3 = K.wobble('dirt', { x: 200, y: -1000 }, { x: -1250, y: -1080 }, 46, 16, 60, 2.2);    // the hills -> the woods
    var t4 = K.line('paved', 200, -1450, BP.HILL.x + 105, -1450, 56);       // up LOOKOUT HILL's stairs to its shrine
    var lane1 = K.line('dirt', 312, -1280, YARD.x - YARD.r + 10, -1280, 56); // the orchard lane, in through the gate
    var lane2 = K.line('dirt', 1792, YARD.y + YARD.r - 10, 1792, MOUND.y - 470, 56);   // the orchard lane south, through the playground
    var t5 = K.wobble('dirt', { x: POND.x, y: POND.y + POND.ry + 120 }, { x: DUCK.x, y: DUCK.y - 400 }, 46, 8, 30, 3.1);   // the lake to the meadow
    var t6 = K.wobble('dirt', { x: 200, y: 1200 }, { x: -860, y: 1700 }, 46, 12, 40, 0.9);         // the lawn to the meadow
    var t7 = K.wobble('gravel', { x: 312, y: 1180 }, { x: 1360, y: 1560 }, 44, 12, 40, 1.7);       // the lawn to the rock garden
    // ---- v0.99.85 THE BIG DIPPER's legs, THE BIG WHEEL, the windmill, the balloon's stake (solids; builds3d.js draws them) ----
    BP._legs = BP.legs(K);
    BP._legs.forEach(function (q) { q.L.forEach(function (c) { K.obj('strut', c[0] - 5, c[1] - 5, 10, 10, (q.h - 0.12) / PC3.FLOOR_H, { root: true }); }); });
    [[-34, -80], [34, -80], [-34, 80], [34, 80]].forEach(function (o) { K.obj('post', BP.WHEEL.x + o[0] - 8, BP.WHEEL.y + o[1] - 8, 16, 16, 6); });
    K.obj('post', BP.MILL.x - 46, BP.MILL.y - 46, 92, 92, 5);
    K.reserve({ x: BP.WHEEL.x - 130, y: BP.WHEEL.y - 210, w: 260, h: 420 }); K.reserve({ x: BP.BALLOON.x - 90, y: BP.BALLOON.y - 90, w: 180, h: 180 });
    // THE TREETOP COURSE: up a jump pad, across the rope bridges; the chests up there are the reason to climb
    var DFL = 3.06 / PC3.FLOOR_H;
    TOPS.forEach(function (D) { K.obj('deck', D.x - D.w / 2, D.y - D.h / 2, D.w, D.h, DFL, { float: true, hut: !!D.hut, hutYaw: H(D.x | 0, D.y | 0, 5) * 6.28 }); if (D.pad) K.jump(D.x, D.y); });
    [[0, 1], [1, 2], [2, 3], [0, 4]].forEach(function (pr) {
      var a = TOPS[pr[0]], b = TOPS[pr[1]], hz = a.y === b.y; if (hz ? a.x > b.x : a.y > b.y) { var tm = a; a = b; b = tm; }
      if (hz) K.obj('bridge', a.x + a.w / 2, a.y - 28, b.x - b.w / 2 - (a.x + a.w / 2), 56, DFL, { float: true }); else K.obj('bridge', a.x - 28, a.y + a.h / 2, 56, b.y - b.h / 2 - (a.y + a.h / 2), DFL, { float: true });
    });
    [[-1850, -500], [-1590, -760], [-1210, -740], [-1030, -500], [-1020, -1080], [-1860, -1060]].forEach(function (c, n) { if (K.distToWays(c[0], c[1]) > 30 && K.clearOf(c[0], c[1], 18, { objPad: 4 })) K.tree(c[0], c[1], 1.15 + (n % 2) * 0.15, false); });
    // THE BROCCOLISK's VEGGIE PATCH: giant leafy stalks round the arena
    for (k = 0; k < 8; k++) { var ga = (k + 0.5) / 8 * Math.PI * 2; K.obj('sprout', M.ARENA.x + Math.cos(ga) * 468 - 12, M.ARENA.y + Math.sin(ga) * 468 - 12, 24, 24, 2, { yaw: k }); }
    // ---- FOUNTAIN CIRCLE: the hub (S5: the fountain is its landmark, P5) ----
    var FT = { x: 256, y: 96 };
    K.prop('fountain', FT.x, FT.y, 0, { s: 2.0 });
    for (k = 0; k < 6; k++) {                                               // benches facing the fountain (P3)
      if (k === 3) continue;
      var ang = (-90 + k * 60) * Math.PI / 180, bx = FT.x + Math.cos(ang) * 150, by = FT.y + Math.sin(ang) * 150;
      if (Math.abs(bx - 256) < 70) continue;
      K.prop('bench', bx, by, Math.atan2(FT.x - bx, -(FT.y - by)));
      if (k === 1 || k === 5) K.prop('bin', bx + Math.cos(ang + 1.57) * 34, by + Math.sin(ang + 1.57) * 34, 0);
    }
    for (k = 0; k < 8; k++) { var la = (22.5 + k * 45) * Math.PI / 180; K.prop('lamp', 256 + Math.cos(la) * 345, 256 + Math.sin(la) * 345, la + Math.PI / 2, { host: 'plaza' }); }
    for (k = 0; k < 8; k++) { var ta = (22.5 + k * 45) * Math.PI / 180; K.tree(256 + Math.cos(ta) * 470, 256 + Math.sin(ta) * 470, 1.05); }   // the formal frame (P6)
    for (k = 0; k < 16; k++) { var ba = (11.25 + k * 22.5) * Math.PI / 180; if (k % 4 === 1 || k % 4 === 2) continue; x = 256 + Math.cos(ba) * 420; y = 256 + Math.sin(ba) * 420; if (K.clearOf(x, y, 16)) K.prop('bush', x, y, R() * 6.28); }
    [[-260, -260], [770, -260], [-260, 770], [770, 770]].forEach(function (c) { K.cluster(c[0], c[1], 3, 70, 0.1, R); K.chest(c[0] + 90 * (c[0] < 256 ? 1 : -1), c[1] + 90 * (c[1] < 256 ? 1 : -1), 'garden'); });
    // ---- THE BIG POND: benches along the north shore facing the water, reeds ----
    for (x = POND.x - 230; x <= POND.x + 230; x += 115) { y = POND.y - POND.ry - 50; if (K.clearOf(x, y, 22)) { K.prop('bench', x, y, Math.PI); K.pot(x + 40, y - 28, 'picnic'); } }
    for (k = 0; k < 10; k++) { var ra = R() * 6.28, rx = POND.x + Math.cos(ra) * (POND.r + 46), ry = POND.y + Math.sin(ra) * (POND.ry + 46); if (K.distToWays(rx, ry) > 20 && K.clearOf(rx, ry, 16)) K.prop('bush', rx, ry, R() * 6.28); }
    // ---- THE WILD WOODS: tree clusters off the trails, knolls, THE OLD RUINS ----
    var RU = M.SHRINES[8];
    for (k = 0; k < 7; k++) { var pa = k / 7 * Math.PI * 2 + 0.3; K.obj('pillar', RU.x + Math.cos(pa) * 150 - 11, RU.y + Math.sin(pa) * 150 - 11, 22, 22, 1, { broken: k % 3 === 1 }); }
    K.obj('ruinwall', RU.x - 46, RU.y - 190 - 9, 92, 18, 1, { horiz: true });
    K.obj('ruinwall', RU.x + 190 - 9, RU.y - 46, 18, 92, 1, { horiz: false });
    K.pot(RU.x - 120, RU.y + 120, 'ruins'); K.pot(RU.x + 120, RU.y + 130, 'ruins'); K.pot(RU.x - 160, RU.y - 40, 'ruins');
    var WB = K.dbox('woods'), made = 0;
    for (i = 0; i < 60 && made < 10; i++) {
      x = WB.x + 80 + R() * (WB.w - 160); y = WB.y + 80 + R() * (WB.h - 160);
      if (K.distToWays(x, y) < 70 || K.nearSpecial(x, y, 60)) continue;
      if (K.cluster(x, y, 3 + Math.floor(R() * 4), 95, 0.6, R)) { made++; K.pot(x + 80, y + 70, 'forage'); }
    }
    for (i = 0, k = 0; i < 80 && k < 12; i++) { x = WB.x + R() * WB.w; y = WB.y + R() * WB.h; if (K.distToWays(x, y) > 40 && K.clearOf(x, y, 18)) { K.prop('bush', x, y, R() * 6.28); k++; } }
    for (i = 0, k = 0; i < 60 && k < 5; i++) { var rs = K.spot(WB, 22, R, { wayPad: 30 }); if (rs) { K.obj('rock', rs.x - 18, rs.y - 14, 36, 28, 1); k++; } }
    // ---- ROLLING HILLS: open meadows, rocks at the feet, trees at the district edges ----
    [[-450, -700], [960, -1950], [-450, -1950], [960, -700]].forEach(function (c) { K.cluster(c[0], c[1], 3 + Math.floor(R() * 2), 80, 0.3, R); });
    var HB = K.dbox('hills');
    for (i = 0, k = 0; i < 80 && k < 6; i++) { var hs = K.spot(HB, 20, R, { wayPad: 30 }); if (hs) { K.obj('rock', hs.x - 18, hs.y - 14, 36, 28, 1); k++; } }
    K.chest(700, -1230, 'hilltop'); K.chest(640, -1760, 'hilltop');
    // ---- THE ORCHARD: a picket fence with two gates (B1), fruit-tree rows, the fruit yard ----
    for (y = -2048; y < -512; y += 64) { if (Math.abs(y + 32 - (-1280)) < 60) continue; K.prop('fence', 1024, y + 32, Math.PI / 2, { len: 64 }); }
    for (x = 1024; x < 2560; x += 64) { if (Math.abs(x + 32 - 1792) < 60) continue; K.prop('fence', x + 32, -512, 0, { len: 64 }); }
    for (y = -1930; y < -560; y += 200) for (x = 1130; x < 2520; x += 165) {
      var ox = x + (Math.floor(y / 200) & 1 ? 75 : 0);
      if (Math.abs(y - (-1280)) < 90 || Math.abs(ox - 1792) < 90 || inCircle(ox, y, YARD.x, YARD.y, YARD.r + 60)) continue;
      if (!K.clearOf(ox, y, 16, { objPad: 10 })) continue;
      K.tree(ox, y, 0.8 + R() * 0.2, false);
      if (R() < 0.6) K.pot(ox, y + 42, 'basket');                        // fruit baskets under the trees (P9)
    }
    for (k = 0; k < 6; k++) {                                              // fruit stands round the yard, crates behind them (P9)
      var sa = (30 + k * 60) * Math.PI / 180, sx = YARD.x + Math.cos(sa) * (YARD.r - 30), sy = YARD.y + Math.sin(sa) * (YARD.r - 30);
      K.obj('stall', sx - 32, sy - 18, 64, 36, 2.0 / 1.5, { yaw: Math.atan2(YARD.x - sx, -(YARD.y - sy)) + Math.PI });
      K.pot(YARD.x + Math.cos(sa) * (YARD.r + 25), YARD.y + Math.sin(sa) * (YARD.r + 25), 'stand');
    }
    [[1300, -1700], [2300, -1700], [1300, -850], [2300, -850]].forEach(function (c) { if (K.clearOf(c[0], c[1], 30)) { K.obj('machine', c[0] - 20, c[1] - 20, 40, 40, 1, { what: 'crates' }); K.pot(c[0] + 40, c[1], 'crates'); } });
    // ---- THE PLAYGROUND: sand pits with play sets, benches facing them, THE GIANT SLIDE ----
    PLAY.forEach(function (P, n) {
      var big = n === 1;
      if (big) K.obj('play', P.x - 60, P.y - 40, 120, 80, 3, { what: 'slide', s: 3.2 });
      var sets = big ? [[-130, -60], [130, -60], [-130, 70], [130, 70]] : [[-90, -40], [90, -40], [0, 60]];
      sets.forEach(function (o, m) { if (K.clearOf(P.x + o[0], P.y + o[1], 40, { objPad: 16 })) K.obj('play', P.x + o[0] - 40, P.y + o[1] - 22, 80, 44, 1, { what: (m + n) % 2 ? 'swings' : 'slide' }); });
      [[0, -P.h / 2 - 34, 0], [0, P.h / 2 + 34, Math.PI], [-P.w / 2 - 34, 0, -Math.PI / 2], [P.w / 2 + 34, 0, Math.PI / 2]].forEach(function (b) {
        if (K.clearOf(P.x + b[0], P.y + b[1], 22)) { K.prop('bench', P.x + b[0], P.y + b[1], b[2]); K.pot(P.x + b[0] + 38, P.y + b[1] + (b[1] ? 0 : 30), 'picnic'); }
      });
      K.chest(P.x + P.w / 2 - 30, P.y - P.h / 2 + 30, 'sandpit');
    });
    // ---- PICNIC MEADOW: the duck pond, picnic blankets by the benches, trees at the edges ----
    [[-1900, 1150], [-1900, 2400], [-640, 1150], [-640, 2420]].forEach(function (c) { K.cluster(c[0], c[1], 3 + Math.floor(R() * 2), 80, 0.2, R); });
    for (k = 0; k < 8; k++) { var da = k / 8 * 6.28 + 0.2; x = DUCK.x + Math.cos(da) * (DUCK.r + 60); y = DUCK.y + Math.sin(da) * (DUCK.r + 60); if (K.clearOf(x, y, 16)) K.prop('bush', x, y, R() * 6.28); }
    // ---- THE GREAT LAWN: open (the arena); trees only at its far corners ----
    [[-420, 1150], [-420, 2460], [930, 2460], [930, 1150]].forEach(function (c) { K.cluster(c[0], c[1], 3, 70, 0.1, R); });
    // ---- THE ROCK GARDEN: the mound with its standing stones, boulder groups round it ----
    for (k = 0; k < 6; k++) { var sa2 = k / 6 * Math.PI * 2; K.obj('pillar', MOUND.x + Math.cos(sa2) * 108 - 11, MOUND.y + Math.sin(sa2) * 108 - 11, 22, 22, 1, { broken: k % 2 === 1 }); }
    for (k = 0, i = 0; i < 120 && k < 9; i++) {
      var ga = R() * 6.28, gr = 560 + R() * 180, gx = MOUND.x + Math.cos(ga) * gr, gy = MOUND.y + Math.sin(ga) * gr, put = 0;
      if (M.district(gx, gy) !== 'rocks' || K.distToWays(gx, gy) < 50) continue;
      for (var q = 0; q < 3; q++) { var qx = gx + (R() - 0.5) * 90, qy = gy + (R() - 0.5) * 90; if (K.clearOf(qx, qy, 22, { objPad: 6 })) { K.obj('rock', qx - 20, qy - 16, 40, 32, 1); put++; } }
      if (put) { k++; K.pot(gx + 50, gy + 40, 'rocks'); }
    }
    // ---- lamps along the paved and main paths (P1), benches facing the paths (P3, P4) ----
    [prom, walk].forEach(function (Wy) { K.lampsAlong(Wy, 256, 'lamp', { skip: function (lx, ly) { return inCircle(lx, ly, 256, 256, 440); } }); K.benchesAlong(Wy, 300, R, 0.45); });
    [lake, mead, t5, t6, lane2].forEach(function (Wy) { K.lampsAlong(Wy, 320, 'lamp'); K.benchesAlong(Wy, 260, R, 0.55); });
    K.benchesAlong(rockL, 320, R, 0.5);
    [t1, t3].forEach(function (Wy) { K.benchesAlong(Wy, 400, R, 0.4); });
    // picnic blankets on the meadow beside the benches
    K.S.props.forEach(function (p) { if (p.k === 'bench' && M.district(p.x, p.y) === 'meadow' && R() < 0.7) K.S.marks.push({ k: 'blanket', x: p.x + Math.sin(p.rot) * 50, y: p.y + Math.cos(p.rot) * 50, c: Math.floor(R() * 3) }); });
    // ---- chests in open clearings everywhere (P9) ----
    [['woods', 6], ['hills', 5], ['orchard', 4], ['pond', 4], ['play', 4], ['meadow', 5], ['lawn', 4], ['rocks', 5], ['plaza', 2]].forEach(function (w) { K.chestsIn(w[0], w[1], R); });
  };
  PK.ground = function (g, wx, wy, sec, cx, cy, K) {
    var S = PC3.StageKit;
    S.grass(g, wx, wy, cx, cy, '#6fae48');
    if (sec === 'woods') S.blobsAround(g, cx, cy, 300, 9, 50, 120, ['rgba(40,70,30,0.16)', 'rgba(90,70,40,0.12)']);
    if (sec === 'lawn' || sec === 'orchard') for (var x = Math.floor(wx / 64) * 64; x < wx + C; x += 64) { g.fillStyle = (x / 64) & 1 ? 'rgba(255,255,255,0.05)' : 'rgba(0,40,0,0.035)'; g.fillRect(x, wy, 64, C); }
    if (sec === 'meadow' || sec === 'hills') S.specks(g, wx, wy, cx, cy, 120, 3000, ['#ff6fb5', '#f2e66a', '#ffffff', '#ff9d3b', '#b45ce8'], 3, 3);
    if (Math.hypot(MOUND.x - (wx + 256), MOUND.y - (wy + 256)) < 1200) {   // the rock garden's gravel, a natural wobbly edge (B2)
      g.fillStyle = '#b5ab98'; g.beginPath();
      for (var a = 0; a <= 64; a++) { var an = a / 64 * 6.2832, rr = 740 + Math.sin(an * 5 + 0.7) * 45 + Math.sin(an * 11 + 2.1) * 18; g.lineTo(MOUND.x + Math.cos(an) * rr, MOUND.y + Math.sin(an) * rr); }
      g.fill();
      g.save(); g.clip();
      PC3.MapKit.fx.speckle(g, wx, wy, C, C, 4, 41, 0.22, '#a39884', 2); PC3.MapKit.fx.speckle(g, wx, wy, C, C, 4, 42, 0.1, '#c8bfae', 1);
      S.blobsAround(g, cx, cy, 400, 6, 30, 70, ['rgba(110,170,80,0.35)'], function (x, y) { return Math.hypot(x - MOUND.x, y - MOUND.y) > 420; });
      g.restore();
    }
  };
  PK.under = function (g, wx, wy, sec, cx, cy, K) {
    // the fountain circle's paving, its ring and flower beds
    if (Math.hypot(256 - (wx + 256), 256 - (wy + 256)) < 1000) {
      g.save(); g.beginPath(); g.arc(256, 256, 380, 0, 6.29); g.clip();
      PC3.MapKit.fx.slabs(g, Math.max(wx, -124), Math.max(wy, -124), Math.min(wx + C, 636) - Math.max(wx, -124), Math.min(wy + C, 636) - Math.max(wy, -124), 32, ['#d8c7a8', '#cdbb9c', '#e0d2b6'], '#a8957a', 12);
      g.restore();
      g.strokeStyle = '#b89f7c'; g.lineWidth = 14; g.beginPath(); g.arc(256, 256, 380, 0, 6.29); g.stroke();
      g.fillStyle = '#e6dbc4'; g.beginPath(); g.arc(256, 96, 200, 0, 6.29); g.fill();
      g.strokeStyle = '#b89f7c'; g.lineWidth = 8; g.beginPath(); g.arc(256, 96, 200, 0, 6.29); g.stroke();
      for (var k = 0; k < 8; k++) {
        var ba = (22.5 + k * 45) * Math.PI / 180, fx = 256 + Math.cos(ba) * 470, fy = 256 + Math.sin(ba) * 470;
        g.fillStyle = '#7a6448'; g.beginPath(); g.arc(fx, fy, 40, 0, 6.29); g.fill();
        for (var f = 0; f < 26; f++) { g.fillStyle = ['#ff6fb5', '#f2e66a', '#ffffff', '#ff9d3b'][f % 4]; g.fillRect(fx + (H(k, f, 91) - 0.5) * 66, fy + (H(f, k, 92) - 0.5) * 66, 4, 4); }
      }
    }
    // the fruit yard, the sand pits
    if (Math.hypot(YARD.x - (wx + 256), YARD.y - (wy + 256)) < 700) { g.fillStyle = '#c9a878'; g.beginPath(); g.arc(YARD.x, YARD.y, YARD.r + 40, 0, 6.29); g.fill(); g.fillStyle = '#d6b88a'; g.beginPath(); g.arc(YARD.x, YARD.y, YARD.r, 0, 6.29); g.fill(); }
    PLAY.forEach(function (P) {
      if (P.x + P.w < wx - 40 || P.x - P.w > wx + C + 40 || P.y + P.h < wy - 40 || P.y - P.h > wy + C + 40) return;
      g.fillStyle = '#9a6b3d'; g.fillRect(P.x - P.w / 2 - 10, P.y - P.h / 2 - 10, P.w + 20, P.h + 20);
      g.fillStyle = '#e2cf9a'; g.fillRect(P.x - P.w / 2, P.y - P.h / 2, P.w, P.h);
      PC3.MapKit.fx.speckle(g, P.x - P.w / 2, P.y - P.h / 2, P.w, P.h, 4, 61, 0.15, '#cdb880', 2);
    });
    // v0.99.85 the big wheel's plaza: a ring of coloured slabs
    if (Math.abs(BP.WHEEL.x - wx - 256) < 560 && Math.abs(BP.WHEEL.y - wy - 256) < 560) {
      var wq = BP.WHEEL; g.fillStyle = '#b89f7c'; g.beginPath(); g.arc(wq.x, wq.y, 206, 0, 6.29); g.fill();
      for (var ws = 0; ws < 16; ws++) { g.fillStyle = ws % 2 ? '#f1e2c4' : '#ffcf8a'; g.beginPath(); g.moveTo(wq.x, wq.y); g.arc(wq.x, wq.y, 196, ws / 16 * 6.2832, (ws + 1) / 16 * 6.2832); g.closePath(); g.fill(); }
      g.strokeStyle = '#e2452e'; g.lineWidth = 8; g.beginPath(); g.arc(wq.x, wq.y, 150, 0, 6.29); g.stroke();
    }
    // the ruins' old paving
    var RU = PC3.Maps.park.SHRINES[8];
    if (Math.hypot(RU.x - (wx + 256), RU.y - (wy + 256)) < 700) PC3.MapKit.fx.blobs(g, 3, 9, 700, 24, RU.x - 200, RU.y - 200, 400, 400, 20, 46, ['#b8ad9a', '#a89d8a', '#c4b9a6']);
  };
  PK.mapExtra = function (g, k, x0, y0) {
    g.fillStyle = 'rgba(216,199,168,0.75)'; g.beginPath(); g.arc((256 - x0) * k, (256 - y0) * k, 380 * k, 0, 6.29); g.fill();
    g.fillStyle = 'rgba(214,184,138,0.8)'; g.beginPath(); g.arc((YARD.x - x0) * k, (YARD.y - y0) * k, YARD.r * k, 0, 6.29); g.fill();
    PLAY.forEach(function (P) { g.fillStyle = '#d9c08a'; g.fillRect((P.x - P.w / 2 - x0) * k, (P.y - P.h / 2 - y0) * k, P.w * k, P.h * k); });
    // v0.99.85 the attractions
    var disc = function (x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc((x - x0) * k, (y - y0) * k, Math.max(2, r * k), 0, 6.29); g.fill(); };
    [BP.HILL, BP.ROCKS].forEach(function (q) { q.steps.forEach(function (r) { disc(q.x, q.y, r, 'rgba(225,235,205,0.3)'); }); }); var AR = PC3.Maps.park.ARENA; disc(AR.x, AR.y, 440, '#7a5836'); disc(AR.x, AR.y, 100, '#5fae3e'); disc(BP.WHEEL.x, BP.WHEEL.y, 200, '#ffcf8a'); disc(BP.MILL.x, BP.MILL.y, 60, '#c8452f'); disc(BP.BALLOON.x, BP.BALLOON.y, 70, '#ff5f6e');
    TOPS.forEach(function (D) { g.fillStyle = '#c99a64'; g.fillRect((D.x - D.w / 2 - x0) * k, (D.y - D.h / 2 - y0) * k, D.w * k, D.h * k); });
    g.strokeStyle = '#e2452e'; g.lineWidth = Math.max(2, 14 * k); g.beginPath(); BP.path().forEach(function (p, n) { if (n % 4 === 0) g.lineTo((p.x - x0) * k, (p.y - y0) * k); }); g.closePath(); g.stroke();
  };
  PK.over = function (g, wx, wy, sec, cx, cy, K) {
    PC3.StageKit.hillCrowns(g, K, wx, wy, ['#ff6fb5', '#f2e66a', '#ffffff', '#ff9d3b']);
    // v0.99.85 lighter lawns on the two terraced hills, a flower bed inside every wall
    [[BP.HILL, 1], [BP.ROCKS, 0]].forEach(function (E) {
      var q = E[0]; if (Math.abs(q.x - wx - 256) > 256 + q.st.r1 + 20 || Math.abs(q.y - wy - 256) > 256 + q.st.r1 + 20) return;
      q.steps.forEach(function (sr, si) {
        g.fillStyle = E[1] ? (si ? 'rgba(255,255,190,0.17)' : 'rgba(255,255,190,0.09)') : (si ? '#8fc566' : '#7db856'); g.beginPath(); g.arc(q.x, q.y, sr, 0, 6.29); g.fill();
        g.strokeStyle = '#6a4a30'; g.lineWidth = 13; g.beginPath(); g.arc(q.x, q.y, sr - 38, 0, 6.29); g.stroke();
        for (var k = 0; k < sr * 0.6; k++) { var fb = k / (sr * 0.6) * 6.2832, fq = sr - 38 + (H(k, si, 83) - 0.5) * 9; g.fillStyle = k % 4 === 0 ? '#4f9a3a' : ['#ff6fb5', '#f2e66a', '#ffffff', '#ff9d3b', '#b98cf0'][(H(k, si, 84) * 5) | 0]; g.fillRect(q.x + Math.cos(fb) * fq - 2, q.y + Math.sin(fb) * fq - 2, 5, 5); }
      });
    });
    // stone treads painted under the ROCK GARDEN's steps (the ground is a hair above each one's front edge)
    var RQ = BP.ROCKS; if (Math.abs(RQ.x - wx - 256) < 256 + RQ.st.r1 + 20 && Math.abs(RQ.y - wy - 256) < 320) for (var sw = -1; sw <= 1; sw += 2) for (var tr = RQ.st.r0 - 6; tr < RQ.st.r1 + 8; tr += 9) { g.fillStyle = (tr / 9 | 0) % 2 ? '#d8d1c1' : '#c9c1b0'; g.fillRect(sw > 0 ? RQ.x + tr : RQ.x - tr - 9, RQ.y - RQ.st.hw, 9, RQ.st.hw * 2); }
    // THE VEGGIE PATCH (the BROCCOLISK's arena): rings of dug soil with rows of leafy greens, a compost heart
    var AR = PC3.Maps.park.ARENA;
    if (Math.abs(AR.x - wx - 256) < 760 && Math.abs(AR.y - wy - 256) < 760) {
      g.fillStyle = '#5b3f26'; g.beginPath(); g.arc(AR.x, AR.y, 452, 0, 6.29); g.fill(); g.fillStyle = '#7a5836'; g.beginPath(); g.arc(AR.x, AR.y, 438, 0, 6.29); g.fill();
      for (var ri = 0; ri < 7; ri++) {
        var rr = 415 - ri * 46; g.strokeStyle = ri % 2 ? '#6b4b2d' : '#8a6540'; g.lineWidth = 24; g.beginPath(); g.arc(AR.x, AR.y, rr, 0, 6.29); g.stroke(); g.strokeStyle = 'rgba(40,24,10,0.35)'; g.lineWidth = 3; g.beginPath(); g.arc(AR.x, AR.y, rr - 13, 0, 6.29); g.stroke();
        var np = Math.floor(rr / 9); for (var pi = 0; pi < np; pi++) { var pa = pi / np * 6.2832 + ri * 0.2; if (pi % 12 > 8) continue; var gx = AR.x + Math.cos(pa) * rr, gy = AR.y + Math.sin(pa) * rr, col = [['#5aa83c', '#7cc957'], ['#3f8f4a', '#63b56a'], ['#8fc24a', '#b7e06a']][ri % 3];
          for (var lf = 0; lf < 5; lf++) { var la = lf * 1.2566 + pi; g.fillStyle = lf % 2 ? col[0] : col[1]; g.fillRect(gx + Math.cos(la) * 6 - 4, gy + Math.sin(la) * 6 - 4, 8, 8); } g.fillStyle = ri % 3 === 1 ? '#ff8a3c' : '#e8f7b0'; g.fillRect(gx - 2, gy - 2, 5, 5); }
      }
      g.fillStyle = '#4a3320'; g.beginPath(); g.arc(AR.x, AR.y, 108, 0, 6.29); g.fill(); g.fillStyle = '#5fae3e'; for (var bl = 0; bl < 5; bl++) { var ba = bl * 1.2566 - 1.571; g.beginPath(); g.arc(AR.x + Math.cos(ba) * 44, AR.y + Math.sin(ba) * 38 - 8, 32, 0, 6.29); g.fill(); } g.fillStyle = '#83cf5a'; g.beginPath(); g.arc(AR.x, AR.y - 14, 34, 0, 6.29); g.fill(); g.fillStyle = '#a8dc86'; g.fillRect(AR.x - 14, AR.y + 16, 28, 56);
    }
    K.S.marks.forEach(function (m) {
      if (m.k !== 'blanket' || m.x < wx - 60 || m.x > wx + C + 60 || m.y < wy - 60 || m.y > wy + C + 60) return;
      var col = ['#d93a3a', '#35a0ff', '#f2c33c'][m.c];
      for (var j = 0; j < 4; j++) for (var i = 0; i < 5; i++) { g.fillStyle = (i + j) & 1 ? '#ffffff' : col; g.fillRect(m.x - 30 + i * 12, m.y - 22 + j * 11, 12, 11); }
    });
  };
  PC3.MapKit.make('park', PK);

  // ---- shared by the street-built stages: roads with house rows, junctions ----------------
  // a road: an axis-aligned 'road' way plus what its houses need to know
  function road(K, v, c, a0, a1, w, side, list) {
    var Wy = v ? K.line('road', c, a0, c, a1, w, { side: side }) : K.line('road', a0, c, a1, c, w, { side: side });
    var rd = { v: v, c: c, a0: a0, a1: a1, hw: w / 2, side: side, way: Wy };
    list.push(rd); return rd;
  }
  // the crossings of the roads (for zebras, hydrants, and keeping lamps off them)
  function junctions(list) {
    var out = [];
    list.forEach(function (a) { if (!a.v) return; list.forEach(function (b) {
      if (b.v) return;
      if (a.c >= b.a0 - 2 && a.c <= b.a1 + 2 && b.c >= a.a0 - 2 && b.c <= a.a1 + 2) out.push({ x: a.c, y: b.c, hv: a.hw, hh: b.hw, sv: a.side, sh: b.side });
    }); });
    return out;
  }
  function nearJ(J, x, y, r) { return J.some(function (j) { return Math.abs(j.x - x) < j.hv + r && Math.abs(j.y - y) < j.hh + r; }); }
  // a house facing a road (face: the way to the road, px angle), its lot clear; a front path,
  // a flower pot by the door (P9), sometimes a side-yard tree, a fenced backyard with a pool
  function house(K, R, cx, cy, along, depth, face, o) {
    o = o || {};
    var ux = Math.round(Math.cos(face)), uy = Math.round(Math.sin(face)), vert = ux !== 0;
    var r = vert ? { x: cx - depth / 2, y: cy - along / 2, w: depth, h: along } : { x: cx - along / 2, y: cy - depth / 2, w: along, h: depth };
    if (!K.rectClear(r, o.pad === undefined ? 14 : o.pad)) return null;
    var hs = { x: r.x, y: r.y, w: r.w, h: r.h, face: face, tint: o.tint !== undefined ? o.tint : Math.floor(R() * 5), roof: o.roof !== undefined ? o.roof : Math.floor(R() * 4), bakery: !!o.bakery, tall: !!o.tall, top: o.top };
    K.obj('house', r.x, r.y, r.w, r.h, o.bakery || o.tall ? 1.42 : 1.2, { house: hs });
    var fx = cx + ux * depth / 2, fy = cy + uy * depth / 2, px = -uy, py = ux;
    if (o.edge !== undefined) K.S.marks.push({ k: 'drive', x0: fx, y0: fy, x1: vert ? o.edge : fx, y1: vert ? fy : o.edge, w: o.bakery ? 44 : 24 });
    K.pot(fx + ux * 20 + px * (along / 2 - 12), fy + uy * 20 + py * (along / 2 - 12), o.bakery ? 'shop' : 'porch');
    if (!o.noTree && R() < 0.35) { var tx = cx + px * (along / 2 + 40), ty = cy + py * (along / 2 + 40); if (K.clearOf(tx, ty, 16, { objPad: 8 })) K.tree(tx, ty, 0.75 + R() * 0.2); }
    if (o.yard) {                                                       // the fenced backyard (B1: a built edge), a pool in half of them
      var bd = depth / 2 + 150, bx = cx - ux * bd, by = cy - uy * bd, half = along / 2 + 20;
      for (var t = -half; t < half - 8; t += 64) { var L = Math.min(64, half - t); K.prop('fence', bx + px * (t + L / 2), by + py * (t + L / 2), vert ? Math.PI / 2 : 0, { len: L }); }
      [-1, 1].forEach(function (sd) { var sx0 = cx - ux * (depth / 2 + 75) + px * sd * half, sy0 = cy - uy * (depth / 2 + 75) + py * sd * half; K.prop('fence', sx0, sy0, vert ? 0 : Math.PI / 2, { len: 150 }); });
      if (R() < 0.55) { var qx = cx - ux * (depth / 2 + 78), qy = cy - uy * (depth / 2 + 78); if (K.clearOf(qx, qy, 46, { objPad: 6 })) K.pond({ x: qx, y: qy, r: 40, look: 'pool' }); }
      else { var ux2 = cx - ux * (depth / 2 + 78), uy2 = cy - uy * (depth / 2 + 78); if (K.clearOf(ux2, uy2, 34, { objPad: 6 })) { K.jump(ux2, uy2); K.reserve({ x: ux2 - 40, y: uy2 - 40, w: 80, h: 80 }); } }      // v0.99.86 the other half have a TRAMPOLINE: bounce up onto the roofs
      K.pot(bx + ux * 22 + px * (half - 20), by + uy * 22 + py * (half - 20), 'backyard');
    }
    return hs;
  }
  // a row of houses down one side of a road (S4: a street wall), facing it
  function houseRow(K, R, rd, sd, o) {
    o = o || {};
    var t = rd.a0 + 20, put = 0;
    while (t < rd.a1 - 40) {
      var along = (o.wMin || 96) + R() * ((o.wMax || 124) - (o.wMin || 96)), depth = (o.dMin || 80) + R() * ((o.dMax || 100) - (o.dMin || 80));
      var off = rd.hw + (o.set || 34) + depth / 2, mid = t + along / 2;
      var cx = rd.v ? rd.c + sd * off : mid, cy = rd.v ? mid : rd.c + sd * off;
      var face = rd.v ? (sd > 0 ? Math.PI : 0) : (sd > 0 ? Math.PI * 1.5 : Math.PI / 2);
      var oo = {}; for (var f in o) oo[f] = o[f];
      oo.edge = rd.c + sd * rd.hw;
      if (typeof o.yard === 'function') oo.yard = o.yard(cx, cy);
      if (o.tintFn) oo.tint = o.tintFn(R);
      if ((!o.ok || o.ok(cx, cy)) && house(K, R, cx, cy, along, depth, face, oo)) { put++; t += along + (o.gap || 40) + R() * 30; }
      else t += 24;
    }
    return put;
  }
  PC3.StageKit.road = road; PC3.StageKit.junctions = junctions; PC3.StageKit.house = house; PC3.StageKit.houseRow = houseRow;
  function paintJunctions(g, wx, wy, J, asphalt) {
    J.forEach(function (j) {
      if (j.x + j.hv + 40 < wx || j.x - j.hv - 40 > wx + C || j.y + j.hh + 40 < wy || j.y - j.hh - 40 > wy + C) return;
      var av = j.hv - j.sv, ah = j.hh - j.sh;
      g.fillStyle = asphalt; g.fillRect(j.x - av, j.y - ah, av * 2, ah * 2);
      g.fillStyle = 'rgba(255,255,255,0.78)';
      for (var z = -av + 6; z < av - 4; z += 12) { g.fillRect(j.x + z, j.y - ah - 18, 8, 12); g.fillRect(j.x + z, j.y + ah + 6, 8, 12); }
      for (z = -ah + 6; z < ah - 4; z += 12) { g.fillRect(j.x - av - 18, j.y + z, 12, 8); g.fillRect(j.x + av + 6, j.y + z, 12, 8); }
    });
  }
  function paintDrives(g, wx, wy, K, col) {
    K.S.marks.forEach(function (m) {
      if (m.k !== 'drive' || Math.max(m.x0, m.x1) + 40 < wx || Math.min(m.x0, m.x1) - 40 > wx + C || Math.max(m.y0, m.y1) + 40 < wy || Math.min(m.y0, m.y1) - 40 > wy + C) return;
      g.fillStyle = col;
      if (m.x0 === m.x1) g.fillRect(m.x0 - m.w / 2, Math.min(m.y0, m.y1), m.w, Math.abs(m.y1 - m.y0)); else g.fillRect(Math.min(m.x0, m.x1), m.y0 - m.w / 2, Math.abs(m.x1 - m.x0), m.w);
    });
  }

  // =====================================================================================
  // SWEET SUBURBS (v0.99.44). A real suburb, laid out like one:
  //          WEST                 CENTRE                 EAST
  //  NORTH   MAPLE LANES          THE BAKERY DISTRICT    CANDY LANE
  //          house-lined lanes    SUGAR STREET's shops,  giant sweets, THE CANDY
  //                               THE GIANT CUPCAKE      PLAZA's giant lollipop
  //  MIDDLE  THE BACKYARDS        THE TOWN GREEN         THE CUL-DE-SACS
  //          fenced yards, pools  the ring road, the     dead ends with turning
  //                               fountain               circles
  //  SOUTH   SPRINKLE PARK        THE SCHOOL FIELD       THE FROSTING FLOOD
  //          FROSTING HILL, play  the school, the field  frosting drifts, FROSTING
  //                               (the king's arena)     MOUNTAIN, a buried street
  // The spine: SUGAR STREET (north to south) and MAPLE AVENUE (west to east)
  // meet at the town green's ring road. Every road ends at the ring, a turning
  // circle, the school, the park gate, a frosting drift or the field.
  // =====================================================================================
  var SB = {
    GRID: [['maple', 'bakery', 'candy'], ['yards', 'green', 'culdesac'], ['park', 'school', 'flood']],
    SECTIONS: {
      maple:    { name: 'MAPLE LANES',         col: '#ff9d3b' },
      bakery:   { name: 'THE BAKERY DISTRICT', col: '#ff9ecb' },
      candy:    { name: 'CANDY LANE',          col: '#ff6fb5' },
      yards:    { name: 'THE BACKYARDS',       col: '#a8e04a' },
      green:    { name: 'THE TOWN GREEN',      col: '#f2c33c' },
      culdesac: { name: 'THE CUL-DE-SACS',     col: '#ffd070' },
      park:     { name: 'SPRINKLE PARK',       col: '#7fd07a' },
      school:   { name: 'THE SCHOOL FIELD',    col: '#35d0ff' },
      flood:    { name: 'THE FROSTING FLOOD',  col: '#ffc2dc' },
    },
    SHRINES: [
      { type: 'charge', x: -1700, y: -1280 }, { type: 'charge', x: -1700, y: 720 }, { type: 'charge', x: 1750, y: 640 },
      { type: 'charge', x: -800, y: 1700 }, { type: 'charge', x: 2300, y: 1250 }, { type: 'charge', x: -250, y: 820 },
      { type: 'challenge', x: -1300, y: 1900 }, { type: 'challenge', x: 2250, y: -1760 }, { type: 'challenge', x: 820, y: 1360 },
      { type: 'challenge', x: 1200, y: 2350 },
    ],
    PORTALS: [{ x: 256, y: -1900 }, { x: -1920, y: 256 }, { x: 2400, y: 256 }, { x: 256, y: 2420 }],
    ARENA: { x: 256, y: 1900 },
    MAPCOL: { maple: '#4a7a44', bakery: '#5a6a4a', candy: '#6a5a5a', yards: '#47763f', green: '#4a7c46', culdesac: '#4a7a44', park: '#3d6a44', school: '#4a6e54', flood: '#7a6a72', border: '#0b0d18' },
    EDGE: 'rgba(150,200,130,0.8)',
  };
  var GREEN = { x: 256, y: 256, r: 300 }, CANDY = { x: 1792, y: -1280, r: 170 };
  var SU = PC3.Builds.SUB;                               // v0.99.86 the built landmarks (builds3d.js)
  SB.skyline = 'roofs';
  SB.treeOf = function (x, y, s, pine, d) { if (pine) return null; var q = H(x | 0, y | 0, 79), pk = d === 'candy' || d === 'bakery' ? 0.75 : d === 'green' ? 0.5 : 0.18; return { what: 'oak', v: q < pk ? 2 : q < pk + (1 - pk) / 2 ? 1 : 0, s: s * 1.05 }; };
  SB.hExtra = function (x, y) { return PC3.Builds.terraceH(SU.CAKE, x, y); };
  SB.meshes = function (sc, K) { return PC3.Builds.suburb(sc, K); };
  SB.CLIFFS = false;                                     // the cake's walls are built, not painted
  var FMT = { x: 1900, y: 1900, r0: 140, r1: 420, h: 1.5 }, FHILL = { x: -1300, y: 1900, r0: 120, r1: 340, h: 1.5 };
  var MPARK = { x: -1180, y: -1440, w: 560, h: 320 }, BSQ = { x: -440, y: -1440, w: 440, h: 320 };   // the pocket park, the bakery square (kept open, O2)
  var SCHOOL = { x: 66, y: 1110, w: 380, h: 150 }, FIELD = { x: 256, y: 1900, rx: 420, ry: 340 }, SAND = { x: -200, y: 1240, w: 300, h: 190 };
  SB.build = function (K, R) {
    var i, k, x, y, M = K.M, RD = [], rd, SK = PC3.StageKit;
    // ---- heights: the frosting drifts (the flood), Frosting Hill (the park) ----
    K.hill({ x: FMT.x, y: FMT.y, r0: FMT.r0, r1: FMT.r1, h: FMT.h });
    // v0.99.86 FROSTING HILL is THE BIG LAYER CAKE now: two cake tiers with wafer stairs (SB.hExtra)
    K.hill({ x: 1360, y: 1560, r0: 40, r1: 230, h: 0.6, sx: 1.5, sy: 0.8, frost: true });
    K.hill({ x: 2330, y: 1560, r0: 40, r1: 200, h: 0.5, frost: true });
    K.hill({ x: 1500, y: 2250, r0: 30, r1: 200, h: 0.6, sx: 0.8, sy: 1.4, frost: true });
    FMT.frost = true;
    // ---- v0.99.86 the landmarks' solids (builds3d.js draws them) ----
    [[-75, -75], [75, -75], [-75, 75], [75, 75]].forEach(function (o) { K.obj('post', SU.TOWER.x + o[0] - 11, SU.TOWER.y + o[1] - 11, 22, 22, 5); });
    SU.candles().forEach(function (c) { K.obj('post', c[0] - 7, c[1] - 7, 14, 14, 2); });
    K.obj('post', SU.BOWL.x - 80, SU.BOWL.y - 70, 160, 140, 3); K.obj('post', SU.WHISK.x - 20, SU.WHISK.y - 20, 40, 40, 2);
    SU.BURIED.forEach(function (b) { K.obj('post', b.x - 56, b.y - 48, 112, 96, 0.7); });
    K.obj('post', SU.BUS.x - 28, SU.BUS.y - 100, 56, 180, 1.2); K.obj('post', SU.FLAG.x - 5, SU.FLAG.y - 5, 10, 10, 3);
    SU.gifts().forEach(function (g) { K.obj('post', g[0] - 25, g[1] - 25, 50, 50, 1.1); });
    for (k = 0; k < 8; k++) { var gca = (k + 0.5) / 8 * Math.PI * 2; K.obj('gcandle', M.ARENA.x + Math.cos(gca) * 468 - 23, M.ARENA.y + Math.sin(gca) * 468 - 23, 46, 46, 2, { yaw: k }); }
    // ---- the roads (S2, S3) ----
    var ring = K.loop('road', GREEN.x, GREEN.y, GREEN.r, GREEN.r, 112, 56, 0, 0, { side: 22 });
    var sugarN = road(K, true, 256, -2048, GREEN.y - GREEN.r, 128, 24, RD), sugarS = road(K, true, 256, GREEN.y + GREEN.r, 1040, 128, 24, RD);
    var mapleW = road(K, false, 256, -2048, GREEN.x - GREEN.r, 128, 24, RD), mapleE = road(K, false, 256, GREEN.x + GREEN.r, 2560, 128, 24, RD);
    [-1536, -1024].forEach(function (yy) { road(K, false, yy, -2048, 256, 96, 18, RD); });
    var mapleX = road(K, true, -1280, -2048, 1030, 96, 18, RD);
    road(K, false, -1280, 256, CANDY.x - CANDY.r + 20, 112, 20, RD); road(K, false, -1280, CANDY.x + CANDY.r - 20, 2560, 112, 20, RD);   // CANDY LANE
    road(K, true, 1792, -2048, CANDY.y - CANDY.r + 20, 96, 18, RD); road(K, true, 1792, CANDY.y + CANDY.r - 20, -640, 96, 18, RD);
    var CIRC = [{ x: 1792, y: -640, from: 'n' }];                    // turning circles: where each dead end's stub comes in from
    [1400, 2100].forEach(function (sx) { road(K, true, sx, -250, 256, 96, 18, RD); road(K, true, sx, 256, 760, 96, 18, RD); CIRC.push({ x: sx, y: -250, from: 's' }, { x: sx, y: 760, from: 'n' }); });
    var frostRow = road(K, true, 1792, 256, 1330, 96, 18, RD);
    CIRC.forEach(function (c) { K.loop('road', c.x, c.y, 60, 60, 120, 18, 0, 0, { side: 18 }); });
    var J = junctions(RD);
    K.S.marks.push({ k: 'juncs', J: J });
    K.reserve(MPARK); K.reserve(BSQ);
    // MAPLE POCKET PARK: trees at its corners, benches facing in, a chest in the middle
    [[MPARK.x + 40, MPARK.y + 40], [MPARK.x + MPARK.w - 40, MPARK.y + 40], [MPARK.x + 40, MPARK.y + MPARK.h - 40], [MPARK.x + MPARK.w - 40, MPARK.y + MPARK.h - 40]].forEach(function (c) { K.cluster(c[0], c[1], 2, 30, 0, R); });
    [[0, -110, 0], [0, 110, Math.PI], [-200, 0, -Math.PI / 2], [200, 0, Math.PI / 2]].forEach(function (b) { var bx = MPARK.x + MPARK.w / 2 + b[0], by = MPARK.y + MPARK.h / 2 + b[1]; if (K.clearOf(bx, by, 22)) { K.prop('bench', bx, by, b[2]); K.pot(bx + 40, by + (b[1] ? 0 : 40), 'picnic'); } });
    K.chest(MPARK.x + MPARK.w / 2, MPARK.y + MPARK.h / 2, 'pocket');
    // THE BAKERY SQUARE: bake-sale stalls (their crates hold the pots), planters, benches
    [[-340, -1380], [-60, -1380], [-340, -1180], [-60, -1180]].forEach(function (c, n) { K.obj('stall', c[0] - 32, c[1] - 18, 64, 36, 2.0 / 1.5, { yaw: n < 2 ? Math.PI : 0 }); K.pot(c[0] + 52, c[1] + (n < 2 ? -24 : 24), 'stall'); });
    [[-200, -1400, 0], [-200, -1160, Math.PI]].forEach(function (b) { if (K.clearOf(b[0], b[1], 22)) K.prop('bench', b[0], b[1], b[2]); });
    K.chest(-200, -1280, 'square');
    // ---- THE TOWN GREEN: the fountain, benches facing it, flower beds, the frame of trees ----
    var FT = { x: 256, y: 150 };
    K.prop('fountain', FT.x, FT.y, 0, { s: 1.6 });
    for (k = 0; k < 6; k++) { var ang = (-90 + k * 60) * Math.PI / 180, bx = FT.x + Math.cos(ang) * 120, by = FT.y + Math.sin(ang) * 120; if (K.clearOf(bx, by, 22)) K.prop('bench', bx, by, Math.atan2(FT.x - bx, -(FT.y - by))); }
    for (k = 0; k < 8; k++) { var ta = (22.5 + k * 45) * Math.PI / 180; x = 256 + Math.cos(ta) * 470; y = 256 + Math.sin(ta) * 470; if (K.clearOf(x, y, 16)) K.tree(x, y, 1.0); }
    // ---- THE BAKERY DISTRICT: THE GIANT CUPCAKE first, then shops down Sugar Street ----
    SK.house(K, R, 490, -1760, 210, 220, Math.PI, { bakery: true, top: 4.4, edge: 256 + 64, noTree: true });
    K.S.objs[K.S.objs.length - 1].house.built = true; K.S.objs[K.S.objs.length - 1]._fl = 2;                    // THE GIANT CUPCAKE (builds3d.js)
    houseRow(K, R, sugarN, -1, { bakery: true, wMin: 130, wMax: 160, dMin: 100, dMax: 120, set: 40, noTree: true, ok: function (x, y) { return y < -150; } });
    houseRow(K, R, sugarN, 1, { bakery: true, wMin: 130, wMax: 160, dMin: 100, dMax: 120, set: 40, noTree: true, ok: function (x, y) { return y < -150; } });
    for (y = -1950; y < -600; y += 190) [-1, 1].forEach(function (sd) { var px = 256 + sd * 52; if (!nearJ(J, px, y, 50) && K.clearOf(px, y, 16, { laneOk: true })) K.prop('planter', px, y, 0); });
    // ---- CANDY LANE: giant sweets along the verge, candy shops behind, THE CANDY PLAZA ----
    K.obj('post', CANDY.x - 40, CANDY.y - 40, 80, 80, 1);                // THE GIANT LOLLIPOP (it turns: builds3d.js)
    for (k = 0; k < 6; k++) { var ca = k / 6 * 6.2832 + 0.5; x = CANDY.x + Math.cos(ca) * 120; y = CANDY.y + Math.sin(ca) * 120; if (K.clearOf(x, y, 16, { special: true })) K.obj('candy', x - 12, y - 12, 24, 24, 2, { what: k % 2 ? 'candycane' : 'lollipop', s: 1.4, tint: k % 4 }); }
    RD.forEach(function (r2) {
      if (r2.v || r2.c !== -1280) return;
      for (x = r2.a0 + 70, k = 0; x < r2.a1 - 50; x += 150, k++) [-1, 1].forEach(function (sd) {
        var cy = r2.c + sd * (r2.hw + 22);
        if (!nearJ(J, x, cy, 40) && K.clearOf(x, cy, 16, { laneOk: true })) K.obj('candy', x - 12, cy - 12, 24, 24, 2, { what: (k + (sd > 0 ? 1 : 0)) % 2 ? 'candycane' : 'lollipop', s: 1.5, tint: (k + sd + 4) % 4 });
      });
      [-1, 1].forEach(function (sd) { houseRow(K, R, r2, sd, { set: 70, tintFn: function (Rr) { return [5, 0, 3][Math.floor(Rr() * 3)]; }, roof: 0 }); });
    });
    // ---- the houses along every other road (S4); backyards on Maple Avenue west ----
    RD.forEach(function (r2) {
      if (r2 === sugarN || r2.c === -1280 && !r2.v) return;
      var yard = r2 === mapleW ? function (cx, cy) { return M.district(cx, cy) === 'yards'; } : null;
      [-1, 1].forEach(function (sd) { houseRow(K, R, r2, sd, { yard: yard, ok: function (cx, cy) { var d = M.district(cx, cy); return d !== 'park' && d !== 'school' && (r2 !== frostRow || cy < 1200); } }); });
    });
    // round each turning circle: three houses facing it
    CIRC.forEach(function (c) {
      var fromS = c.from === 's' ? 1 : -1;                               // the house at the far end faces back down the stub
      SK.house(K, R, c.x, c.y - fromS * (125 + 45), 110, 90, fromS > 0 ? Math.PI / 2 : Math.PI * 1.5, {});
      SK.house(K, R, c.x - 125 - 45, c.y, 110, 90, 0, {}); SK.house(K, R, c.x + 125 + 45, c.y, 110, 90, Math.PI, {});
    });
    SU.HOOPS.forEach(function (q) { var hp = SU.hoop(q); K.obj('post', hp.x - 5, hp.y - 5, 10, 10, 2); });   // v0.99.86 a basketball hoop by every turning circle
    // ---- THE SCHOOL: the school, the playground, the field (the king's arena) ----
    K.obj('house', SCHOOL.x, SCHOOL.y, SCHOOL.w, SCHOOL.h, 1.42, { house: { x: SCHOOL.x, y: SCHOOL.y, w: SCHOOL.w, h: SCHOOL.h, face: Math.PI * 1.5, tint: 1, roof: 1, tall: true } });
    [[-90, -40, 'slide'], [90, -40, 'swings'], [0, 55, 'slide']].forEach(function (s2) { K.obj('play', SAND.x + s2[0] - 40, SAND.y + s2[1] - 22, 80, 44, 1, { what: s2[2] }); });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { K.prop('flood', FIELD.x + c[0] * 520, FIELD.y + c[1] * 330, Math.atan2(-c[1], -c[0]) - Math.PI / 2); });
    [-1, 1].forEach(function (sd) { [-120, 0, 120].forEach(function (oy) { var bx2 = FIELD.x + sd * 545; if (K.clearOf(bx2, FIELD.y + oy, 22, { arenaOk: true })) K.prop('bench', bx2, FIELD.y + oy, sd < 0 ? Math.PI / 2 : -Math.PI / 2); K.pot(bx2 + sd * 46, FIELD.y + oy + 30, 'bleachers'); }); });
    K.pot(SCHOOL.x - 30, SCHOOL.y + 40, 'school'); K.pot(SCHOOL.x + SCHOOL.w + 30, SCHOOL.y + 40, 'school');
    // ---- SPRINKLE PARK: a hedge with a gate (B1), Frosting Hill, the play corner, a pond ----
    for (x = -2048; x < -512; x += 64) { if (Math.abs(x + 32 - (-1280)) < 70) continue; K.obj('hedgerow', x, 1024 - 12, 64, 24, 1.0 / 1.5); }
    for (y = 1024; y < 2560; y += 64) { if (Math.abs(y + 32 - 1650) < 70) continue; K.obj('hedgerow', -512 - 12, y, 24, 64, 1.0 / 1.5); }
    K.pond({ x: -820, y: 2300, r: 90, look: 'water' });
    var hillLoop = K.loop('paved', FHILL.x, FHILL.y, 440, 400, 52, 40, 0.04, 0.6);
    var gateP = K.wobble('paved', { x: -1280, y: 1030 }, { x: -1300, y: FHILL.y - 400 }, 52, 6, 20, 0.3);
    var eastP = K.wobble('paved', { x: FHILL.x + 440, y: FHILL.y - 60 }, { x: -512, y: 1650 }, 52, 8, 30, 1.2);
    var schoolP = K.wobble('paved', { x: -512, y: 1650 }, { x: SAND.x, y: SAND.y + SAND.h / 2 + 20 }, 52, 8, 30, 2.2);
    var hillUp = K.line('paved', FHILL.x + 430, FHILL.y, FHILL.x + 345, FHILL.y, 60);      // to the cake's wafer stairs
    [[-1700, 1300, 'slide'], [-1590, 1300, 'swings'], [-1650, 1400, 'slide']].forEach(function (s2) { if (K.clearOf(s2[0], s2[1], 40, { objPad: 16 })) K.obj('play', s2[0] - 40, s2[1] - 22, 80, 44, 1, { what: s2[2] }); });
    [[-1950, 1150], [-1950, 2450], [-650, 2450], [-700, 1150]].forEach(function (c) { K.cluster(c[0], c[1], 3, 70, 0.1, R); });
    [hillLoop, gateP, eastP, schoolP].forEach(function (Wy) { K.lampsAlong(Wy, 300, 'lamp'); K.benchesAlong(Wy, 260, R, 0.55); });
    // ---- THE FROSTING FLOOD: Frosting Mountain + its giant candy cane, the frost trail ----
    var frostLoop = K.loop('frost', FMT.x, FMT.y, 520, 480, 44, 44, 0.04, 2.4);
    K.wobble('frost', { x: 1792, y: 1320 }, { x: 1850, y: FMT.y - 470 }, 44, 4, 10, 0.2);
    K.benchesAlong(frostLoop, 340, R, 0.4);
    for (k = 0; k < 14; k++) { var fa2 = R() * 6.28, fr = 560 + R() * 250; K.S.marks.push({ k: 'puddle', x: FMT.x + Math.cos(fa2) * fr, y: FMT.y + Math.sin(fa2) * fr, r: 24 + R() * 30, c: k % 3 }); }
    for (k = 0; k < 10; k++) K.S.marks.push({ k: 'puddle', x: -1900 + R() * 4300, y: -1900 + R() * 4300, r: 16 + R() * 20, c: k % 3 });
    // v0.99.86 whose roof got frosted: all of CANDY LANE, most near the flood, some elsewhere; three kinds of shop sign
    K.S.objs.forEach(function (o, n) { if (o.kind !== 'house') return; var d2 = M.district(o.x, o.y), q = H(o.x | 0, o.y | 0, 157); o.house.ice = q < (d2 === 'candy' ? 1 : d2 === 'culdesac' || d2 === 'flood' ? 0.7 : d2 === 'bakery' ? 0.6 : 0.3) && !o.house.tall; o.house.kind = n % 3; });
    // ---- the street furniture (P1, P2, P3): lamps on the sidewalks, hydrants at junctions, bus stops ----
    RD.forEach(function (r2) { K.lampsAlong(r2.way, 224, 'lamp', { skip: function (lx, ly) { return nearJ(J, lx, ly, 46) || CIRC.some(function (c) { return Math.hypot(c.x - lx, c.y - ly) < 190; }); } }); });
    K.lampsAlong(ring, 200, 'lamp', { skip: function (lx, ly) { return Math.abs(lx - 256) < 90 || Math.abs(ly - 256) < 90; } });
    J.forEach(function (j) { if (R() > 0.6) return; var hx = j.x + (R() < 0.5 ? -1 : 1) * (j.hv - 9), hy = j.y + (R() < 0.5 ? -1 : 1) * (j.hh + 40); if (K.clearOf(hx, hy, 10, { laneOk: true })) K.prop('hydrant', hx, hy, 0); });
    [sugarN, mapleW, mapleE].forEach(function (r2) { K.benchesAlong(r2.way, 640, R, 0.7); });
    // ---- chests in open lawns (P9) ----
    [['maple', 4], ['bakery', 3], ['candy', 4], ['yards', 4], ['green', 4], ['culdesac', 5], ['park', 6], ['school', 3], ['flood', 6]].forEach(function (w) { K.chestsIn(w[0], w[1], R); });
    [[-350, -350], [860, -350], [-350, 860], [860, 860]].forEach(function (c) { K.chest(c[0], c[1], 'green'); });
  };
  SB.ground = function (g, wx, wy, sec, cx, cy, K) {
    var S = PC3.StageKit;
    S.grass(g, wx, wy, cx, cy, '#7cc45a');
    for (var x = Math.floor(wx / 32) * 32; x < wx + C; x += 32) { g.fillStyle = (x / 32) & 1 ? 'rgba(255,255,255,0.04)' : 'rgba(0,40,0,0.03)'; g.fillRect(x, wy, 32, C); }
    if (sec === 'flood') S.blobsAround(g, cx, cy, 500, 10, 30, 80, ['rgba(255,242,246,0.55)', 'rgba(255,190,220,0.45)', 'rgba(190,240,216,0.45)']);
  };
  SB.under = function (g, wx, wy, sec, cx, cy, K) {
    var fx = PC3.MapKit.fx;
    // the green: a fountain court, flower beds round the ring
    if (Math.hypot(GREEN.x - (wx + 256), GREEN.y - (wy + 256)) < 900) {
      g.save(); g.beginPath(); g.arc(256, 150, 150, 0, 6.29); g.clip();
      fx.slabs(g, 106, 0, 300, 300, 24, ['#e6dbc4', '#ddd0b6', '#ece2cc'], '#b89f7c', 21); g.restore();
      for (var k = 0; k < 8; k++) { var ba = (22.5 + k * 45) * Math.PI / 180, bx = 256 + Math.cos(ba) * 200, by = 256 + Math.sin(ba) * 200; g.fillStyle = '#7a6448'; g.beginPath(); g.arc(bx, by, 26, 0, 6.29); g.fill(); for (var f = 0; f < 18; f++) { g.fillStyle = ['#ff6fb5', '#f2e66a', '#ffffff', '#b45ce8'][f % 4]; g.fillRect(bx + (H(k, f, 93) - 0.5) * 40, by + (H(f, k, 94) - 0.5) * 40, 4, 4); } }
    }
    // the candy plaza: a pink and white checker
    if (Math.hypot(CANDY.x - (wx + 256), CANDY.y - (wy + 256)) < 700) {
      g.save(); g.beginPath(); g.arc(CANDY.x, CANDY.y, CANDY.r, 0, 6.29); g.clip();
      for (var yy = CANDY.y - CANDY.r; yy < CANDY.y + CANDY.r; yy += 32) for (var xx = CANDY.x - CANDY.r; xx < CANDY.x + CANDY.r; xx += 32) { g.fillStyle = ((xx / 32 + yy / 32) & 1) ? '#ffc2dc' : '#fff2f6'; g.fillRect(xx, yy, 32, 32); }
      g.restore(); g.strokeStyle = '#ff6fb5'; g.lineWidth = 8; g.beginPath(); g.arc(CANDY.x, CANDY.y, CANDY.r, 0, 6.29); g.stroke();
    }
    // the school: the forecourt, the playground sand, the field + track
    if (wy + C > 1000 && wy < 2560 && wx + C > -520 && wx < 1040) {
      fx.slabs(g, SCHOOL.x - 30, 1040, SCHOOL.w + 60, SCHOOL.y - 1040, 24, ['#d8d2c4', '#cec8ba'], '#b0a898', 22);
      g.fillStyle = '#9a6b3d'; g.fillRect(SAND.x - SAND.w / 2 - 8, SAND.y - SAND.h / 2 - 8, SAND.w + 16, SAND.h + 16); g.fillStyle = '#e2cf9a'; g.fillRect(SAND.x - SAND.w / 2, SAND.y - SAND.h / 2, SAND.w, SAND.h);
      g.fillStyle = '#c8574a'; g.beginPath(); g.ellipse(FIELD.x, FIELD.y, FIELD.rx + 40, FIELD.ry + 40, 0, 0, 6.29); g.fill();
      g.fillStyle = '#5aa83e'; g.beginPath(); g.ellipse(FIELD.x, FIELD.y, FIELD.rx, FIELD.ry, 0, 0, 6.29); g.fill();
      for (var s = -FIELD.rx; s < FIELD.rx; s += 48) { g.fillStyle = (s / 48) & 1 ? 'rgba(255,255,255,0.06)' : 'rgba(0,40,0,0.05)'; g.fillRect(FIELD.x + s, FIELD.y - FIELD.ry, 48, FIELD.ry * 2); }
      // v0.99.86 THE BIRTHDAY PARTY (the COLOSSUS's arena): a giant round tablecloth, a doily edge, eight slices
      var AX = FIELD.x, AY = FIELD.y, ck;
      for (ck = 0; ck < 40; ck++) { g.fillStyle = '#fffafc'; g.beginPath(); g.arc(AX + Math.cos(ck / 40 * 6.2832) * 436, AY + Math.sin(ck / 40 * 6.2832) * 436, 32, 0, 6.29); g.fill(); g.fillStyle = '#ffc2dc'; g.beginPath(); g.arc(AX + Math.cos(ck / 40 * 6.2832) * 446, AY + Math.sin(ck / 40 * 6.2832) * 446, 9, 0, 6.29); g.fill(); }
      g.save(); g.beginPath(); g.arc(AX, AY, 434, 0, 6.29); g.clip(); g.fillStyle = '#b4cdec'; g.fillRect(AX - 440, AY - 440, 880, 880);      // soft blue: red, gold and green danger zones all read on it
      for (ck = -440; ck < 440; ck += 80) { g.fillStyle = 'rgba(70,112,184,0.27)'; g.fillRect(AX + ck, AY - 440, 40, 880); g.fillRect(AX - 440, AY + ck, 880, 40); } g.restore();
      g.strokeStyle = '#ff8fbf'; g.lineWidth = 7; g.beginPath(); g.arc(AX, AY, 425, 0, 6.29); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 5; for (ck = 0; ck < 8; ck++) { var ca3 = ck / 8 * 6.2832 - 1.571; g.beginPath(); g.moveTo(AX + Math.cos(ca3) * 126, AY + Math.sin(ca3) * 126); g.lineTo(AX + Math.cos(ca3) * 420, AY + Math.sin(ca3) * 420); g.stroke(); }
      [[128, '#ffffff'], [118, '#e2a866'], [104, '#ff9ecb'], [80, '#fff6fa'], [62, '#ffb9d8']].forEach(function (c4) { g.fillStyle = c4[1]; g.beginPath(); g.arc(AX, AY, c4[0], 0, 6.29); g.fill(); });
      for (ck = 0; ck < 150; ck++) { var ra4 = H(ck, 1, 159) * 6.2832, rr4 = 140 + H(ck, 2, 159) * 280; g.fillStyle = ['#ff5fa8', '#35c0ff', '#ffd23c', '#8ad85a', '#b45ce8'][ck % 5]; g.fillRect(AX + Math.cos(ra4) * rr4, AY + Math.sin(ra4) * rr4, 9, 4); }
      g.lineWidth = 2; g.beginPath(); g.ellipse(FIELD.x, FIELD.y, FIELD.rx + 20, FIELD.ry + 20, 0, 0, 6.29); g.stroke();
    }
    if (BSQ.x < wx + C && BSQ.x + BSQ.w > wx && BSQ.y < wy + C && BSQ.y + BSQ.h > wy) fx.slabs(g, Math.max(BSQ.x, wx), Math.max(BSQ.y, wy), Math.min(BSQ.x + BSQ.w, wx + C) - Math.max(BSQ.x, wx), Math.min(BSQ.y + BSQ.h, wy + C) - Math.max(BSQ.y, wy), 32, ['#f0d8e0', '#e8ccd6', '#f6e2ea'], '#c9a8b4', 23);
    if (MPARK.x < wx + C && MPARK.x + MPARK.w > wx && MPARK.y < wy + C && MPARK.y + MPARK.h > wy) { g.strokeStyle = '#d9d2c2'; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(MPARK.x + 30, MPARK.y + 30); g.lineTo(MPARK.x + MPARK.w - 30, MPARK.y + MPARK.h - 30); g.moveTo(MPARK.x + 30, MPARK.y + MPARK.h - 30); g.lineTo(MPARK.x + MPARK.w - 30, MPARK.y + 30); g.stroke(); }
    paintDrives(g, wx, wy, K, '#c9c2b0');
  };
  SB.over = function (g, wx, wy, sec, cx, cy, K) {
    var J = null;
    K.S.marks.forEach(function (m) { if (m.k === 'juncs') J = m.J; });
    if (J) paintJunctions(g, wx, wy, J, '#6e6f7a');
    // v0.99.86 the BIG LAYER CAKE's icing tops, chalk drawings on the turning circles
    var CK = SU.CAKE; if (Math.abs(CK.x - wx - 256) < 256 + CK.st.r1 + 20 && Math.abs(CK.y - wy - 256) < 256 + CK.st.r1 + 20) {
      CK.steps.forEach(function (sr, si) { g.fillStyle = si ? '#fff0f6' : '#ffd9e8'; g.beginPath(); g.arc(CK.x, CK.y, sr + 4, 0, 6.29); g.fill(); g.strokeStyle = si ? '#ffb9d8' : '#fff6fa'; g.lineWidth = 10; g.beginPath(); g.arc(CK.x, CK.y, sr - 30, 0, 6.29); g.stroke(); for (var k = 0; k < sr * 0.4; k++) { g.fillStyle = ['#ff5fa8', '#35c0ff', '#ffd23c', '#8ad85a', '#b45ce8'][k % 5]; var ka = H(k, si, 161) * 6.29, kr = Math.sqrt(H(si, k, 162)) * (sr - 8); g.fillRect(CK.x + Math.cos(ka) * kr, CK.y + Math.sin(ka) * kr, 8, 3); } });
      for (var tr2 = CK.st.r0 - 6; tr2 < CK.st.r1 + 8; tr2 += 9) { g.fillStyle = (tr2 / 9 | 0) % 2 ? '#d99a52' : '#c98a44'; g.fillRect(CK.x + tr2, CK.y - CK.st.hw, 9, CK.st.hw * 2); }
    }
    SU.HOOPS.forEach(function (q, n) {
      if (Math.abs(q.x - wx - 256) > 400 || Math.abs(q.y - wy - 256) > 400) return; var C4 = ['#ff9ecb', '#8fe0ff', '#fff2a8', '#b8f0a0'], hp = SU.hoop(q), han = Math.atan2(q.y - hp.y, q.x - hp.x);
      g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 3; g.beginPath(); g.arc(hp.x, hp.y, 88, han - 0.75, han + 0.75); g.stroke();
      g.strokeStyle = C4[n % 4]; g.lineWidth = 3; g.beginPath(); g.arc(q.x - 40, q.y + 20, 14, 0, 6.29); g.stroke(); for (var k = 0; k < 8; k++) { var sa5 = k * 0.785; g.beginPath(); g.moveTo(q.x - 40 + Math.cos(sa5) * 19, q.y + 20 + Math.sin(sa5) * 19); g.lineTo(q.x - 40 + Math.cos(sa5) * 27, q.y + 20 + Math.sin(sa5) * 27); g.stroke(); }
      for (k = 0; k < 5; k++) { g.strokeStyle = C4[(k + n) % 4]; g.strokeRect(q.x - 6 + (k % 2 ? 0 : 9), q.y - 66 + k * 20, k % 2 ? 36 : 18, 18); }
    });
    // frosting on the drifts: white caps with pink drips, sprinkles
    K.S.hills.forEach(function (q, n) {
      if (q.x + q.r1 < wx || q.x - q.r1 > wx + C || q.y + q.r1 < wy || q.y - q.r1 > wy + C) return;
      var rx = (q.r0 + (q.r1 - q.r0) * 0.55) * (q.sx || 1), ry = (q.r0 + (q.r1 - q.r0) * 0.55) * (q.sy || 1);
      g.fillStyle = n % 2 ? '#ffc2dc' : '#ffd6e6'; g.beginPath();
      for (var a = 0; a <= 40; a++) { var an = a / 40 * 6.2832, wob = 1 + Math.sin(an * 7 + n) * 0.07 + (a % 4 === 0 ? 0.1 : 0); g.lineTo(q.x + Math.cos(an) * rx * wob, q.y + Math.sin(an) * ry * wob); }
      g.fill();
      g.fillStyle = '#fff6fa'; g.beginPath(); g.ellipse(q.x, q.y, rx * 0.72, ry * 0.72, 0, 0, 6.29); g.fill();
      for (var k = 0; k < 50; k++) { var sa = H(k, n, 95) * 6.29, sr = H(n, k, 96) * 0.9; g.fillStyle = ['#ff6fb5', '#35d0ff', '#f2c33c', '#a8e04a', '#b45ce8'][k % 5]; g.fillRect(q.x + Math.cos(sa) * rx * sr, q.y + Math.sin(sa) * ry * sr, 5, 2); }
    });
    K.S.marks.forEach(function (m) {
      if (m.k !== 'puddle' || m.x + m.r + 30 < wx || m.x - m.r - 30 > wx + C || m.y + m.r + 30 < wy || m.y - m.r - 30 > wy + C) return;
      g.fillStyle = ['#fff2f6', '#ffb3d1', '#b8f0d8'][m.c];
      for (var k = 0; k < 5; k++) { g.beginPath(); g.arc(m.x + (H(k, m.c, 97) - 0.5) * m.r, m.y + (H(m.c, k, 98) - 0.5) * m.r, m.r * (0.5 + H(k, k, 99) * 0.4), 0, 6.29); g.fill(); }
      for (k = 0; k < 6; k++) { g.fillStyle = ['#ff6fb5', '#f2c33c', '#35d0ff', '#a8e04a'][k % 4]; g.fillRect(m.x + (H(k, 1, 90) - 0.5) * m.r * 1.4, m.y + (H(1, k, 90) - 0.5) * m.r * 1.4, 5, 2); }
    });
  };
  SB.mapExtra = function (g, k, x0, y0) {
    g.fillStyle = 'rgba(120,190,90,0.9)'; g.beginPath(); g.arc((256 - x0) * k, (256 - y0) * k, 244 * k, 0, 6.29); g.fill();
    g.fillStyle = '#c8574a'; g.beginPath(); g.ellipse((FIELD.x - x0) * k, (FIELD.y - y0) * k, (FIELD.rx + 40) * k, (FIELD.ry + 40) * k, 0, 0, 6.29); g.fill();
    g.fillStyle = '#5aa83e'; g.beginPath(); g.ellipse((FIELD.x - x0) * k, (FIELD.y - y0) * k, FIELD.rx * k, FIELD.ry * k, 0, 0, 6.29); g.fill();
    g.fillStyle = '#ffc2dc'; g.beginPath(); g.arc((CANDY.x - x0) * k, (CANDY.y - y0) * k, CANDY.r * k, 0, 6.29); g.fill();
    // v0.99.86 the landmarks
    var disc = function (x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc((x - x0) * k, (y - y0) * k, Math.max(2, r * k), 0, 6.29); g.fill(); };
    disc(SU.CAKE.x, SU.CAKE.y, 310, '#ff9ecb'); disc(SU.CAKE.x, SU.CAKE.y, 200, '#fff0f6'); disc(FIELD.x, FIELD.y, 436, '#b4cdec'); disc(FIELD.x, FIELD.y, 118, '#ff9ecb'); disc(SU.BOWL.x, SU.BOWL.y, 105, '#5ab4e8'); disc(SU.TOWER.x, SU.TOWER.y, 80, '#ff8fc4'); disc(SU.CUP.x, SU.CUP.y, 110, '#fffaf4'); disc(SU.CUP.x, SU.CUP.y, 34, '#e2283c');
  };
  SB.OBJCOL = function (o) { return o.kind === 'house' ? (o.house.bakery ? '#ff9ecb' : o.house.tall ? '#9fc4ff' : '#e8d8c8') : null; };
  SB.WAYCOL = { frost: '#ffd6e6' };
  PC3.MapKit.make('suburbs', SB);
  // =====================================================================================
  // SUPER DUDE LABS (v0.99.45). A research campus, laid out like one:
  //          WEST                 CENTRE                 EAST
  //  NORTH   THE GOO WORKS        THE REACTOR            THE TEST RANGE
  //          goo channels, THE    the core on its deck   test pads, THE TEST TOWER
  //          BIG GOO VAT          (ramped all round)     (a jump pad to its roof)
  //  MIDDLE  THE TANK FARM        CENTRAL CONTROL        THE WAREHOUSES
  //          tanks on pads        the quad, THE FOUNTAIN loading docks, containers
  //                               the HQ blocks
  //  SOUTH   THE GROW LABS        THE LOADING YARD       THE COOLING TOWERS
  //          greenhouses, THE     open asphalt (the      three giant towers
  //          MUTANT TREE          king's arena)
  // Service roads frame the districts (a # on their borders); the spine roads run
  // from the quad to the reactor deck, the yard, the tank farm and the
  // warehouses. The only raised ground is a THING: the reactor deck (sloped on
  // every side, E3) and the slab pads (a step, E5).
  // =====================================================================================
  var LB = {
    GRID: [['goo', 'reactor', 'range'], ['tanks', 'control', 'warehouse'], ['grow', 'yard', 'cooling']],
    SECTIONS: {
      goo:       { name: 'THE GOO WORKS',       col: '#b45ce8' },
      reactor:   { name: 'THE REACTOR',         col: '#a8e04a' },
      range:     { name: 'THE TEST RANGE',      col: '#f2c33c' },
      tanks:     { name: 'THE TANK FARM',       col: '#ff9d3b' },
      control:   { name: 'CENTRAL CONTROL',     col: '#35d0ff' },
      warehouse: { name: 'THE WAREHOUSES',      col: '#e0b870' },
      grow:      { name: 'THE GROW LABS',       col: '#7fd07a' },
      yard:      { name: 'THE LOADING YARD',    col: '#c9c2b0' },
      cooling:   { name: 'THE COOLING TOWERS',  col: '#9ae8ff' },
    },
    SHRINES: [
      { type: 'charge', x: -1750, y: -950 }, { type: 'charge', x: 1950, y: -1350 }, { type: 'charge', x: -1000, y: 650 },
      { type: 'charge', x: 1800, y: 700 }, { type: 'charge', x: -1750, y: 1800 }, { type: 'charge', x: 1850, y: 1350 },
      { type: 'challenge', x: 470, y: -1350 }, { type: 'challenge', x: 2150, y: -800 }, { type: 'challenge', x: -700, y: 2250 },
      { type: 'challenge', x: 2250, y: 2300 },
    ],
    PORTALS: [{ x: 256, y: -1920 }, { x: -1920, y: 256 }, { x: 2400, y: 256 }, { x: 256, y: 2420 }],
    ARENA: { x: 256, y: 1792 },
    MAPCOL: { goo: '#4a4458', reactor: '#4a5048', range: '#555048', tanks: '#4f5058', control: '#4a5462', warehouse: '#545048', grow: '#3d5a44', yard: '#3e4250', cooling: '#4a5560', border: '#0b0d18' },
    EDGE: 'rgba(140,150,170,0.85)', PADCOL: '#8a8e98',
  };
  var DECK = { x: 220, y: -1350, hx: 320, hy: 210, s: 170, h: 1.5 }, VAT = { x: -1350, y: -1350, r: 200 }, QUAD = { x: 256, y: 256, r: 330 };
  var TOWERS = [{ x: 1450, y: 1500 }, { x: 2050, y: 1850 }, { x: 1500, y: 2250 }], MUTANT = { x: -1180, y: 1800 }, TEST = { x: 1500, y: -1600 };
  var LU = PC3.Builds.LAB;                               // v0.99.87 the built landmarks (builds3d.js)
  LB.skyline = 'works'; LB.CLIFFS = false;
  LB.meshes = function (sc, K) { return PC3.Builds.labs(sc, K); };
  LB.treeOf = function (x, y, s, pine, d) { return pine ? null : { what: 'oak', v: H(x | 0, y | 0, 81) < 0.5 ? 0 : 1, s: s }; };
  LB.build = function (K, R) {
    var i, k, x, y, M = K.M, J = [];
    // ---- heights: the reactor deck (a built height with slopes all round), slab pads ----
    K.deck({ x: DECK.x, y: DECK.y, hx: DECK.hx, hy: DECK.hy, s: DECK.s, h: DECK.h });
    // ---- the service roads: a # along the district borders, the spines from the quad ----
    var RS = [];
    [-512, 1024].forEach(function (c) { RS.push(K.line('service', c, -2048, c, 2560, 112)); RS.push(K.line('service', -2048, c, 2560, c, 112)); });
    [[-512, -512], [1024, -512], [-512, 1024], [1024, 1024]].forEach(function (p2) { J.push({ x: p2[0], y: p2[1], hv: 56, hh: 56, sv: 0, sh: 0 }); });
    RS.push(K.line('service', 256, -512 + 56, 256, QUAD.y - QUAD.r, 96)); RS.push(K.line('service', 256, QUAD.y + QUAD.r, 256, 1024 - 56, 96));
    RS.push(K.line('service', -512 + 56, 256, QUAD.x - QUAD.r, 256, 96)); RS.push(K.line('service', QUAD.x + QUAD.r, 256, 1024 - 56, 256, 96));
    var toReactor = K.line('service', 256, -512 - 56, 256, DECK.y + DECK.hy + DECK.s - 10, 96);
    var toYard = K.line('service', 256, 1024 + 56, 256, 1300, 96);
    var toTanks = K.line('service', -2048, 256, -512 - 56, 256, 96), toWare = K.line('service', 1024 + 56, 256, 2560, 256, 96);
    RS.push(toReactor, toYard, toTanks, toWare);
    K.S.marks.push({ k: 'juncs', J: J });
    // ---- v0.99.87 the landmarks' solids (builds3d.js draws them): pylons, belts, the dome's feet, the shrink-ray test, the pump ----
    LU.pylons().forEach(function (p) { K.obj('post', p.x - 9, p.y - 9, 18, 18, 3); });
    LU.BELTS.forEach(function (b) { K.line('metal', b.x0, b.y, b.x1, b.y, 60); [b.x0, b.x1].forEach(function (ex) { [-1, 1].forEach(function (sd) { K.obj('post', ex - 27, b.y + sd * 37 - 6, 54, 12, 2); }); }); });
    LU.ribs().forEach(function (p) { K.obj('post', p[0] - 11, p[1] - 11, 22, 22, 2); }); K.reserve({ x: LU.DOME.x - 220, y: LU.DOME.y - 220, w: 440, h: 440 });
    K.obj('post', LU.DEMO.x - 74, LU.DEMO.y - 30, 148, 60, 1.6); K.obj('post', LU.GUN.x - 26, LU.GUN.y - 26, 52, 52, 2);
    K.obj('post', LU.VAT.x - 34, LU.VAT.y - 34, 68, 68, 3);
    for (k = 0; k < 8; k++) { var bma = (k + 0.5) / 8 * Math.PI * 2; K.obj('bumper', M.ARENA.x + Math.cos(bma) * 472 - 30, M.ARENA.y + Math.sin(bma) * 472 - 30, 60, 60, 1.2); }
    // clutter that belongs: barrels by the goo, pallets + forklifts by the docks, generators by the coils
    function gear(what, x0, y0, s, yaw, rr) { if (!K.clearOf(x0, y0, rr, { objPad: 10 }) || K.distToWays(x0, y0) < rr + 14) return false; K.obj('model', x0 - rr, y0 - rr, rr * 2, rr * 2, 1, { what: what, s: s, yaw: yaw }); return true; }
    function lab(x0, y0, w, h, tall, tint, why) {
      var r = { x: x0 - w / 2, y: y0 - h / 2, w: w, h: h };
      if (!K.rectClear(r, 14)) return null;
      K.obj('lab', r.x, r.y, r.w, r.h, tall, { house: { x: r.x, y: r.y, w: r.w, h: r.h, tall: tall, tint: tint } });
      if (why) { K.pot(r.x - 22, r.y + r.h - 20, why); K.pot(r.x + r.w + 22, r.y + 20, why); }
      return r;
    }
    // a machine with a rect as big as its model's footprint (radius in px per unit of scale)
    function machine(what, x0, y0, s, opt) { var rr = { tank: 32, crates: 15, reactor: 35, coil: 19 }[what] * s; if (!K.clearOf(x0, y0, rr, opt || { objPad: 10 })) return false; K.obj('machine', x0 - rr, y0 - rr, rr * 2, rr * 2, what === 'crates' ? 1 : 2, { what: what, s: s }); if (what !== 'crates') { K.pot(x0 + rr + 26, y0 + 10, 'machine'); K.pot(x0 - 10, y0 + rr + 26, 'machine'); } return true; }
    // ---- CENTRAL CONTROL: the quad, its fountain, the HQ blocks at the corners ----
    var FT = { x: 256, y: 130 };
    K.prop('fountain', FT.x, FT.y, 0, { s: 1.8 });
    for (k = 0; k < 6; k++) { var ang = (-90 + k * 60) * Math.PI / 180, bx = FT.x + Math.cos(ang) * 130, by = FT.y + Math.sin(ang) * 130; if (K.clearOf(bx, by, 22)) K.prop('bench', bx, by, Math.atan2(FT.x - bx, -(FT.y - by))); }
    for (k = 0; k < 8; k++) { var la = (22.5 + k * 45) * Math.PI / 180; K.prop('lamp', QUAD.x + Math.cos(la) * 310, QUAD.y + Math.sin(la) * 310, la + Math.PI / 2, { host: 'quad' }); }
    for (k = 0; k < 8; k++) { var pa = (22.5 + k * 45) * Math.PI / 180; x = QUAD.x + Math.cos(pa) * 380; y = QUAD.y + Math.sin(pa) * 380; if (K.clearOf(x, y, 16)) K.prop('planter', x, y, 0); }
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c, n) {
      var r = lab(QUAD.x + c[0] * 440, QUAD.y + c[1] * 440, 220, 180, 3, [0, 1, 2, 1][n], 'hq');
      if (r) K.jump(QUAD.x + c[0] * 440 - c[0] * 150, QUAD.y + c[1] * 440);
    });
    // ---- THE REACTOR: the core on its deck, tesla coils round the foot ----
    K.obj('post', DECK.x - 118, DECK.y - 118, 236, 236, 4);              // THE NOURISH-RAY (builds3d.js)
    for (k = 0; k < 8; k++) { var ca = k / 8 * 6.2832 + 0.39, cr = Math.max(DECK.hx, DECK.hy) + DECK.s + 70; machine('coil', DECK.x + Math.cos(ca) * cr * 1.05, DECK.y + Math.sin(ca) * cr * 0.8, 1.9); }
    [[DECK.x - DECK.hx + 30, DECK.y - DECK.hy + 30], [DECK.x - DECK.hx + 30, DECK.y + DECK.hy - 30], [DECK.x + DECK.hx - 30, DECK.y - DECK.hy + 30]].forEach(function (c) { if (machine('crates', c[0], c[1], 1.35, { objPad: 8, special: true })) K.pot(c[0] + 34, c[1], 'deck'); });
    // ---- THE GOO WORKS: the vat ringed by tanks, goo channels with crossings, pipe bridges ----
    K.pond({ x: VAT.x, y: VAT.y, r: VAT.r, look: 'goo' });
    for (k = 0; k < 6; k++) { var ta = k / 6 * 6.2832 + 0.5; if (machine('tank', VAT.x + Math.cos(ta) * 320, VAT.y + Math.sin(ta) * 320, 1.8)) K.pot(VAT.x + Math.cos(ta) * 390, VAT.y + Math.sin(ta) * 390, 'vat'); }
    [[-1990, -1600], [-1520, -1060], [-1000, -640]].forEach(function (seg) { K.pond({ x: (seg[0] + seg[1]) / 2, y: -1800, rect: { x: seg[0], y: -1828, w: seg[1] - seg[0], h: 56 }, look: 'goo' }); });
    [[-1960, -1500], [-1380, -900]].forEach(function (seg) { K.pond({ x: -780, y: (seg[0] + seg[1]) / 2, rect: { x: -808, y: seg[0], w: 56, h: seg[1] - seg[0] }, look: 'goo' }); });
    [[-1800, -1800, Math.PI / 2], [-1250, -1800, Math.PI / 2], [-780, -1700, 0], [-780, -1150, 0]].forEach(function (p2) { K.prop('pipes', p2[0], p2[1], p2[2]); });
    var gooWalk = K.line('metal', -1990, -1720, -870, -1720, 40);
    // ---- THE TEST RANGE: the test tower (a jump pad to its roof), test pads with targets ----
    var tt = lab(TEST.x, TEST.y, 120, 120, 5, 2, 'tower');
    if (tt) K.jump(TEST.x, TEST.y + 100);
    [{ x: 1250, y: -1150, w: 520, h: 260 }, { x: 1900, y: -1950, w: 460, h: 280 }].forEach(function (P) {
      K.pad({ x: P.x, y: P.y, w: P.w, h: P.h, ph: 0.2, look: 'concrete' });
      for (var t = 0; t < 3; t++) { var tx = P.x + P.w - 50, ty = P.y + 50 + t * (P.h - 100) / 2; if (machine('crates', tx, ty, 1.35, { objPad: 8 })) K.pot(tx - 40, ty, 'targets'); }
      if (P.y !== -1150) machine('coil', P.x + 50, P.y + P.h / 2, 1.8);
      K.prop('flood', P.x - 26, P.y - 26, Math.atan2(P.h, P.w) - Math.PI / 2); K.prop('flood', P.x + P.w + 26, P.y + P.h + 26, Math.atan2(-P.h, -P.w) - Math.PI / 2);
    });
    // ---- THE TANK FARM: tanks in pairs on slab pads, crates between ----
    [{ x: -1850, y: -330, w: 420, h: 260 }, { x: -1200, y: -330, w: 420, h: 260 }, { x: -1850, y: 480, w: 420, h: 260 }].forEach(function (P) {
      K.pad({ x: P.x, y: P.y, w: P.w, h: P.h, ph: 0.2, look: 'concrete' });
      [110, P.w - 110].forEach(function (ox, on) { K.obj('model', P.x + ox - 58, P.y + P.h / 2 - 58, 116, 116, 2, { what: 'globe' + (((P.x + 2000) / 400 | 0) + on) % 3, s: 1.75, yaw: on ? 2.6 : 0.5 }); });      // v0.99.87 the soda globes
      if (machine('crates', P.x + P.w / 2, P.y + P.h / 2, 1.35, { objPad: 8, flatOk: true })) K.pot(P.x + P.w / 2, P.y + P.h / 2 + 46, 'tanks');
    });
    // ---- THE WAREHOUSES: four blocks facing the spine, loading docks, containers behind ----
    [[1450, -150, 1], [2150, -150, 1], [1450, 660, -1], [2150, 660, -1]].forEach(function (w0) {
      var r = lab(w0[0], w0[1], 300, 170, 2, 1, null);
      if (!r) return;
      var dy = w0[2] > 0 ? r.y + r.h : r.y - 50;
      K.pad({ x: r.x + 30, y: dy, w: r.w - 60, h: 50, ph: 0.2, look: 'concrete' });
      K.pot(r.x + 20, dy + 25, 'dock'); K.pot(r.x + r.w - 20, dy + 25, 'dock');
      var cy2 = w0[2] > 0 ? r.y - 90 : r.y + r.h + 90;
      for (var c2 = 0; c2 < 2; c2++) { var cx2 = r.x + 70 + c2 * 160; if (K.clearOf(cx2, cy2, 60, { objPad: 8 })) { K.obj('container', cx2 - 58, cy2 - 21, 116, 42, 1.4 / 1.5, { horiz: true, tint: Math.floor(R() * 4) }); K.pot(cx2, cy2 + (w0[2] > 0 ? -40 : 40), 'container'); } }
      K.jump(w0[0] + 190, w0[1] + w0[2] * 40);
    });
    // ---- THE GROW LABS: greenhouses in rows, planter beds, THE MUTANT TREE ----
    K.obj('post', MUTANT.x - 30, MUTANT.y - 30, 60, 60, 3);              // THE MUTANT TREE under its dome (builds3d.js)
    [[-1700, 1280], [-1250, 1280], [-800, 1280], [-1650, 2320], [-1150, 2320]].forEach(function (g0) { lab(g0[0], g0[1], 240, 120, 1, 3, 'greenhouse'); });
    for (y = 1500; y < 2150; y += 110) for (x = -1950; x < -1450; x += 70) { if (K.clearOf(x, y, 16, { objPad: 8 })) K.prop('bush', x, y, R() * 6.28); }
    for (y = 1500; y < 2150; y += 110) for (x = -900; x < -600; x += 70) { if (K.clearOf(x, y, 16, { objPad: 8 })) K.prop('bush', x, y, R() * 6.28); }
    // ---- THE LOADING YARD: open asphalt (the arena); containers + floodlights round its edge ----
    [[-330, 1350], [-330, 2250], [840, 1350], [840, 2250], [-330, 1800], [840, 1800]].forEach(function (c, n) { if (K.clearOf(c[0], c[1], 60, { objPad: 8 })) { var hz = n < 4; K.obj('container', c[0] - (hz ? 58 : 21), c[1] - (hz ? 21 : 58), hz ? 116 : 42, hz ? 42 : 116, 1.4 / 1.5, { horiz: hz, tint: n % 4 }); K.pot(c[0] + (hz ? 0 : (c[0] < 256 ? 40 : -40)), c[1] + (hz ? (c[1] < 1792 ? 40 : -40) : 0), 'container'); } });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { K.prop('flood', 256 + c[0] * 520, 1792 + c[1] * 420, Math.atan2(-c[1], -c[0]) - Math.PI / 2); });
    for (k = 0; k < 8; k++) K.prop('cone', 256 - 60 + (k % 2) * 120, 1110 + Math.floor(k / 2) * 50, 0);
    // ---- THE COOLING TOWERS: three giants, coils, a walkway between them ----
    TOWERS.forEach(function (t2, n) { K.obj('post', t2.x - 145, t2.y - 145, 290, 290, 6); K.pot(t2.x + 215, t2.y + 40, 'tower'); });
    var cwalk = K.way('metal', [{ x: 1080, y: 1300 }, { x: TOWERS[0].x, y: TOWERS[0].y - 210 }, { x: TOWERS[1].x - 220, y: TOWERS[1].y - 60 }, { x: TOWERS[2].x + 230, y: TOWERS[2].y - 40 }], 48);
    for (k = 0; k < 6; k++) { var cs = K.spot(K.dbox('cooling'), 30, R, { wayPad: 20 }); if (cs) machine('coil', cs.x, cs.y, 1.8); }
    // ---- v0.99.87 the working clutter, each kind where it is used ----
    [['goo', 'barrels', 6, 1.15, 34], ['tanks', 'barrels', 3, 1.15, 34], ['tanks', 'genset', 3, 1.2, 36], ['reactor', 'genset', 4, 1.2, 36], ['warehouse', 'pallet', 7, 1.2, 34], ['warehouse', 'forklift', 3, 1.15, 38], ['yard', 'pallet', 2, 1.2, 34], ['yard', 'forklift', 1, 1.15, 38], ['range', 'genset', 3, 1.2, 36], ['range', 'barrels', 2, 1.15, 34], ['cooling', 'genset', 4, 1.2, 36], ['cooling', 'barrels', 2, 1.15, 34], ['grow', 'barrels', 2, 1.15, 34]].forEach(function (G2) {
      var bx3 = K.dbox(G2[0]), n3 = 0; for (var t3 = 0; t3 < 90 && n3 < G2[2]; t3++) { x = bx3.x + 60 + R() * (bx3.w - 120); y = bx3.y + 60 + R() * (bx3.h - 120); if (K.nearSpecial(x, y, 50) || Math.hypot(x - M.ARENA.x, y - M.ARENA.y) < 540 || Math.hypot(x - LU.DOME.x, y - LU.DOME.y) < LU.DOME.r + 30) continue; if (gear(G2[1], x, y, G2[3], Math.floor(R() * 4) * 1.571 + (R() - 0.5) * 0.4, G2[4])) { n3++; if (R() < 0.5) K.pot(x + G2[4] + 22, y + 10, 'gear'); } }
    });
    // ---- lamps along the service roads (P1), benches at the quad and the yard ----
    RS.forEach(function (Wy) { K.lampsAlong(Wy, 256, 'lamp', { skip: function (lx, ly) { return J.some(function (j) { return Math.abs(j.x - lx) < 120 && Math.abs(j.y - ly) < 120; }) || Math.hypot(lx - QUAD.x, ly - QUAD.y) < QUAD.r + 60; } }); });
    [gooWalk, cwalk].forEach(function (Wy) { K.benchesAlong(Wy, 300, R, 0.5); });
    RS.forEach(function (Wy) { K.benchesAlong(Wy, 420, R, 0.35); });              // break benches along the roads (a pot behind each)
    // ---- chests in the open (P9) ----
    [['goo', 4], ['reactor', 4], ['range', 5], ['tanks', 4], ['control', 3], ['warehouse', 4], ['grow', 4], ['yard', 3], ['cooling', 5]].forEach(function (w) { K.chestsIn(w[0], w[1], R); });
    [[DECK.x - 200, DECK.y], [DECK.x + 40, DECK.y + 150]].forEach(function (c) { K.chest(c[0], c[1], 'deck'); });
  };
  LB.ground = function (g, wx, wy, sec, cx, cy, K) {
    var base = { goo: '#9a98aa', reactor: '#a0a8a0', range: '#a8a498', tanks: '#a0a4ac', control: '#a6aebb', warehouse: '#a8a49a', grow: '#8fb070', yard: '#a0a4ac', cooling: '#a2acb6' }[sec] || '#a3acb8';
    g.fillStyle = base; g.fillRect(wx, wy, C, C);
    if (sec === 'grow') { PC3.StageKit.grass(g, wx, wy, cx, cy, '#79b04c'); return; }
    // metal floor plates: 64 px, seams + rivets, a few darker or lighter plates
    for (var ty = wy; ty < wy + C; ty += 64) for (var tx = wx; tx < wx + C; tx += 64) {
      var hv = H(Math.floor(tx / 64), Math.floor(ty / 64), 11);
      if (hv < 0.15 || hv > 0.9) { g.fillStyle = hv < 0.15 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.07)'; g.fillRect(tx, ty, 64, 64); }
      g.fillStyle = 'rgba(40,46,60,0.35)'; g.fillRect(tx, ty, 64, 2); g.fillRect(tx, ty, 2, 64);
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(tx + 6, ty + 6, 2, 2); g.fillRect(tx + 56, ty + 6, 2, 2); g.fillRect(tx + 6, ty + 56, 2, 2); g.fillRect(tx + 56, ty + 56, 2, 2);
    }
    // v0.99.87 cable runs from the NOURISH-RAY out to every corner, a stencil in each block of floor
    var CB = { goo: '#b45ce8', reactor: '#a8e04a', range: '#f2c33c', tanks: '#ff9d3b', control: '#35d0ff', warehouse: '#e0b870', yard: '#ff3d7a', cooling: '#9ae8ff' }[sec];
    if (CB) { var cyy = wy + 128 + Math.floor(H(cx, cy, 13) * 3) * 64, cxx = wx + 128 + Math.floor(H(cx, cy, 14) * 4) * 64; g.fillStyle = '#4b5068'; g.fillRect(wx, cyy - 9, C, 18); g.fillStyle = CB; g.fillRect(wx, cyy - 4, C, 3); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(wx, cyy + 3, C, 2); for (var cl = 0; cl < C; cl += 64) { g.fillStyle = '#7f8aa8'; g.fillRect(wx + cl + 26, cyy - 12, 10, 24); }
      if (H(cx, cy, 15) < 0.7) { g.save(); g.translate(cxx, wy + 380); g.fillStyle = 'rgba(40,46,70,0.3)'; g.fillRect(-58, -40, 116, 80); g.strokeStyle = CB; g.lineWidth = 5; g.strokeRect(-58, -40, 116, 80); g.fillStyle = CB; g.font = 'bold 44px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['A', 'B', 'C', 'D', 'E'][(cx + 10) % 5] + ((cy + 12) % 9 + 1), 0, 3); g.restore(); } }
    if (sec === 'goo') PC3.StageKit.blobsAround(g, cx, cy, 600, 6, 14, 40, ['rgba(138,58,192,0.28)', 'rgba(180,92,232,0.22)']);
  };
  LB.under = function (g, wx, wy, sec, cx, cy, K) {
    var fx = PC3.MapKit.fx;
    // the quad: paving in a circle, a ring, a court round the fountain
    if (Math.hypot(QUAD.x - (wx + 256), QUAD.y - (wy + 256)) < 900) {
      g.save(); g.beginPath(); g.arc(QUAD.x, QUAD.y, QUAD.r, 0, 6.29); g.clip();
      fx.slabs(g, QUAD.x - QUAD.r, QUAD.y - QUAD.r, QUAD.r * 2, QUAD.r * 2, 32, ['#d6dbe2', '#ccd2da', '#dfe3e8'], '#a8b0bc', 31); g.restore();
      g.strokeStyle = '#35d0ff'; g.lineWidth = 6; g.beginPath(); g.arc(QUAD.x, QUAD.y, QUAD.r, 0, 6.29); g.stroke();
      g.strokeStyle = '#8e96a6'; g.lineWidth = 4; g.beginPath(); g.arc(256, 130, 170, 0, 6.29); g.stroke();
    }
    // the reactor deck: grating on top, hazard chevrons down the slopes
    if (DECK.x + DECK.hx + DECK.s > wx && DECK.x - DECK.hx - DECK.s < wx + C && DECK.y + DECK.hy + DECK.s > wy && DECK.y - DECK.hy - DECK.s < wy + C) {
      var ox = DECK.x - DECK.hx - DECK.s, oy = DECK.y - DECK.hy - DECK.s, ow = (DECK.hx + DECK.s) * 2, oh = (DECK.hy + DECK.s) * 2;
      g.fillStyle = '#7d8494'; g.fillRect(ox, oy, ow, oh);
      for (var s2 = 0; s2 < ow; s2 += 40) { g.fillStyle = (s2 / 40) & 1 ? '#f2c33c' : '#2a2838'; g.fillRect(ox + s2, oy, 20, oh); }
      g.fillStyle = '#8e96a6'; g.fillRect(DECK.x - DECK.hx - 10, DECK.y - DECK.hy - 10, DECK.hx * 2 + 20, DECK.hy * 2 + 20);
      fx.slabs(g, DECK.x - DECK.hx, DECK.y - DECK.hy, DECK.hx * 2, DECK.hy * 2, 32, ['#9aa2b2', '#909aa8', '#a4acba'], '#5a6070', 32);
      g.strokeStyle = '#a8e04a'; g.lineWidth = 6; g.strokeRect(DECK.x - DECK.hx, DECK.y - DECK.hy, DECK.hx * 2, DECK.hy * 2);
    }
    // the loading yard: asphalt with bay lines
    if (wy + C > 1080 && wx + C > -512 && wx < 1024) {
      var Y0 = 1300, Y1 = 2480, X0b = -440, X1b = 952;
      g.fillStyle = '#5a5e6c'; g.fillRect(Math.max(X0b, wx), Math.max(Y0, wy), Math.min(X1b, wx + C) - Math.max(X0b, wx), Math.min(Y1, wy + C) - Math.max(Y0, wy));
      fx.speckle(g, Math.max(X0b, wx), Math.max(Y0, wy), Math.min(X1b, wx + C) - Math.max(X0b, wx), Math.min(Y1, wy + C) - Math.max(Y0, wy), 4, 71, 0.1, '#51555f', 1);
      g.fillStyle = 'rgba(242,195,60,0.85)';
      for (var bx = X0b + 40; bx < X1b - 40; bx += 64) { g.fillRect(bx, Y0 + 10, 4, 70); g.fillRect(bx, Y1 - 80, 4, 70); }
      // v0.99.87 THE PINBALL TABLE (the BEHEMOTH's arena): deep blue, so red, gold and green danger zones read on it
      var PX = 256, PY = 1792, pq, pa3; g.fillStyle = '#c4cbda'; g.beginPath(); g.arc(PX, PY, 452, 0, 6.29); g.fill(); g.fillStyle = '#24305c'; g.beginPath(); g.arc(PX, PY, 440, 0, 6.29); g.fill();
      for (pq = 0; pq < 5; pq++) { g.strokeStyle = ['#2f3f78', '#35c0ff', '#2f3f78', '#ff3d7a', '#2f3f78'][pq]; g.globalAlpha = pq % 2 ? 0.65 : 1; g.lineWidth = pq % 2 ? 6 : 26; g.beginPath(); g.arc(PX, PY, 415 - pq * 66, 0, 6.29); g.stroke(); } g.globalAlpha = 1;
      for (pq = 0; pq < 16; pq++) { pa3 = pq / 16 * 6.2832; g.save(); g.translate(PX + Math.cos(pa3) * 382, PY + Math.sin(pa3) * 382); g.rotate(pa3 + 1.571); g.fillStyle = pq % 2 ? '#ffd23c' : '#5ad8ff'; g.beginPath(); g.moveTo(-13, 12); g.lineTo(0, -14); g.lineTo(13, 12); g.lineTo(0, 5); g.fill(); g.restore(); }
      for (pq = 0; pq < 40; pq++) { pa3 = pq / 40 * 6.2832; g.fillStyle = pq % 2 ? '#fff2a8' : '#ff8fb4'; g.beginPath(); g.arc(PX + Math.cos(pa3) * 432, PY + Math.sin(pa3) * 432, 6, 0, 6.29); g.fill(); }
      for (pq = 0; pq < 5; pq++) { pa3 = pq / 5 * 6.2832 - 1.571; g.fillStyle = '#3a4c8c'; g.beginPath(); g.arc(PX + Math.cos(pa3) * 190, PY + Math.sin(pa3) * 190, 34, 0, 6.29); g.fill(); g.fillStyle = ['#ff3d7a', '#ffd23c', '#5ad8ff', '#8ad85a', '#b98af4'][pq]; g.beginPath(); g.arc(PX + Math.cos(pa3) * 190, PY + Math.sin(pa3) * 190, 25, 0, 6.29); g.fill(); g.fillStyle = '#24305c'; g.font = 'bold 20px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['50', '100', '25', '75', '10'][pq], PX + Math.cos(pa3) * 190, PY + Math.sin(pa3) * 190 + 1); }
      g.fillStyle = '#ffd23c'; g.beginPath(); for (pq = 0; pq < 10; pq++) { pa3 = pq / 10 * 6.2832 - 1.571; g.lineTo(PX + Math.cos(pa3) * (pq % 2 ? 34 : 82), PY + Math.sin(pa3) * (pq % 2 ? 34 : 82)); } g.fill(); g.fillStyle = '#ff3d7a'; g.beginPath(); g.arc(PX, PY, 26, 0, 6.29); g.fill();
    }
    // greenhouse soil rows + the mutant tree's ring of roots
    if (sec === 'grow') {
      g.fillStyle = '#7a5a3a';
      for (var ry = 1500; ry < 2150; ry += 110) { g.fillRect(Math.max(-1980, wx), ry - 18, Math.min(-1420, wx + C) - Math.max(-1980, wx), 36); g.fillRect(Math.max(-930, wx), ry - 18, Math.min(-570, wx + C) - Math.max(-930, wx), 36); }
      g.fillStyle = '#6a4a2a'; g.beginPath(); g.arc(MUTANT.x, MUTANT.y, 150, 0, 6.29); g.fill();
      g.fillStyle = '#b45ce8'; for (var k = 0; k < 30; k++) g.fillRect(MUTANT.x + (H(k, 1, 77) - 0.5) * 280, MUTANT.y + (H(1, k, 77) - 0.5) * 280, 4, 4);
    }
    // cooling tower bases
    TOWERS.forEach(function (t2) { if (Math.hypot(t2.x - (wx + 256), t2.y - (wy + 256)) < 700) { g.fillStyle = '#7d8494'; g.beginPath(); g.arc(t2.x, t2.y, 200, 0, 6.29); g.fill(); g.strokeStyle = '#f2c33c'; g.lineWidth = 8; g.stroke(); } });
  };
  LB.over = function (g, wx, wy, sec, cx, cy, K) {
    K.S.marks.forEach(function (m) { if (m.k === 'juncs') m.J.forEach(function (j) { if (Math.abs(j.x - (wx + 256)) < 400 && Math.abs(j.y - (wy + 256)) < 400) { g.fillStyle = '#4a4e5c'; g.fillRect(j.x - 56, j.y - 56, 112, 112); g.fillStyle = '#35d0ff'; g.fillRect(j.x - 2, j.y - 56, 4, 112); g.fillRect(j.x - 56, j.y - 2, 112, 4); } }); });
  };
  LB.mapExtra = function (g, k, x0, y0) {
    var disc = function (x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc((x - x0) * k, (y - y0) * k, Math.max(2, r * k), 0, 6.29); g.fill(); };
    g.strokeStyle = '#5ad8ff'; g.lineWidth = Math.max(1.5, 12 * k); g.beginPath(); for (var rs = 0; rs <= 60; rs++) { var rp = LU.rail(rs / 60 * LU.rail(0).L); g.lineTo((rp.x - x0) * k, (rp.y - y0) * k); } g.stroke();
    LU.BELTS.forEach(function (b) { g.fillStyle = '#f2c33c'; g.fillRect((b.x0 - x0) * k, (b.y - 28 - y0) * k, (b.x1 - b.x0) * k, 56 * k); });
    g.fillStyle = 'rgba(210,218,228,0.8)'; g.beginPath(); g.arc((QUAD.x - x0) * k, (QUAD.y - y0) * k, QUAD.r * k, 0, 6.29); g.fill();
    g.fillStyle = '#5a5e6c'; g.fillRect((-440 - x0) * k, (1300 - y0) * k, 1392 * k, 1180 * k);
    disc(256, 1792, 440, '#24305c'); disc(256, 1792, 70, '#ffd23c'); disc(DECK.x, DECK.y, 115, '#a8f03a'); disc(LU.DOME.x, LU.DOME.y, 212, '#9ae8ff'); disc(LU.DOME.x, LU.DOME.y, 90, '#3fae6a'); LU.TOWERS.forEach(function (q) { disc(q.x, q.y, 150, '#d6d0c3'); disc(q.x, q.y, 90, '#eef4fa'); });
  };
  LB.OBJCOL = function (o) { return o.kind === 'lab' ? (o.house.tint === 3 ? '#a8e0b0' : '#dfe6ee') : o.kind === 'machine' ? (o.what === 'reactor' ? '#a8e04a' : o.what === 'tank' ? '#cfd4e8' : o.what === 'coil' ? '#35d0ff' : '#9a6b3d') : null; };
  PC3.MapKit.make('labs', LB);
  // =====================================================================================
  // THE UNDERGROUND (v0.99.46; v0.99.88 THE KINGDOM OF LEFTOVERS). The tunnels under the city, laid out on purpose:
  //          WEST                 CENTRE                 EAST
  //  NORTH   CRYSTAL CAVES        SLIME CANALS           THE OLD SUBWAY
  //          crystal clusters,    two canals with        two rail lines, parked
  //          THE GIANT CRYSTAL    crossings, THE GREAT   cars, THE OLD STATION's
  //                               OUTFLOW pipe           platform
  //  MIDDLE  MUSHROOM GROVE       THE JUNCTION           THE PIPE WORKS
  //          toadstool clusters,  the brick chamber,     sewer pipes, valve tanks,
  //          THE GIANT TOADSTOOL  THE OLD WELL fountain  THE BIG VALVE
  //  SOUTH   THE DRIP GROTTO      THE GREAT CAVERN       THE LOST DEPOT
  //          stalagmites, THE     open rock (the king's  crates, a siding,
  //          DRIP POOL            arena)                 THE JUNK HEAP
  // The spine: brick walkways north to south and west to east, crossing in the
  // junction chamber and the canals at their crossings. Heights are THINGS: the
  // toadstool's mossy mound, the junk heap, cave knolls, the station platform.
  // =====================================================================================
  var UG = {
    GRID: [['caves', 'canals', 'subway'], ['grove', 'junction', 'pipes'], ['grotto', 'cavern', 'depot']],
    SECTIONS: {
      caves:    { name: 'THE ROCK CANDY MINE', col: '#ff9ed4' },
      canals:   { name: 'THE BIG DRAINS',  col: '#a8e04a' },
      subway:   { name: 'THE LOST SUBWAY', col: '#ff9d3b' },
      grove:    { name: 'MUSHROOM GROVE',  col: '#ff6fb5' },
      junction: { name: 'LEFTOVER TOWN',   col: '#f2c33c' },
      pipes:    { name: 'THE PIPE WORKS',  col: '#b0b6c8' },
      grotto:   { name: 'THE DRIP GROTTO', col: '#9ae8ff' },
      cavern:   { name: "THE KING'S PLATE", col: '#c98af4' },
      depot:    { name: 'THE JUNK MOUNTAIN', col: '#e0b870' },
    },
    SHRINES: [
      { type: 'charge', x: -1700, y: -700 }, { type: 'charge', x: -150, y: -1350 }, { type: 'charge', x: 2200, y: -650 },
      { type: 'charge', x: -1700, y: -100 }, { type: 'charge', x: 1800, y: 700 }, { type: 'charge', x: -700, y: 2250 },
      { type: 'challenge', x: 1800, y: 1800 }, { type: 'challenge', x: -1700, y: 1400 }, { type: 'challenge', x: -900, y: -1700 },
      { type: 'challenge', x: 2150, y: -1800 },
    ],
    PORTALS: [{ x: 256, y: -1920 }, { x: -1920, y: 256 }, { x: 2400, y: 256 }, { x: 256, y: 2420 }],
    ARENA: { x: 256, y: 1792 },
    MAPCOL: { caves: '#3a3a58', canals: '#3a4a3e', subway: '#4a4440', grove: '#4a3a4e', junction: '#4e4858', pipes: '#454a56', grotto: '#3a4658', cavern: '#4a4650', depot: '#4e4a42', border: '#0b0d18' },
    EDGE: 'rgba(120,110,160,0.85)', PADCOL: '#9a9088',
  };
  var CHAMBER = { x: 256, y: 256, r: 340 }, RAILS = [-1500, -1000], PLATFORM = { x: 1380, y: -1400, w: 760, h: 300 };
  var UMOUND = { x: -1300, y: 650, r0: 110, r1: 320, h: 1.2 }, HEAP = { x: 1800, y: 1800, r0: 120, r1: 330, h: 1.3 }, DRIP = { x: -1200, y: 1900, r: 150 };   // v0.99.63: was MOUND, which overwrote ADVENTURE PARK's (its mound pillars stood in the big pond)
  var CANALS = [{ y: -1650, gaps: [256, 720] }, { y: -1050, gaps: [256, -160] }], GIANT = { x: -1300, y: -1300 }, VALVE = { x: 1650, y: -100 }, SIDING = 2300;
  // v0.99.88 THE KINGDOM OF LEFTOVERS (DECISIONS F47: Mark had paused this stage: "I don't know what the map concept is"):
  // everything the city throws away lands down here, and the leftovers built a kingdom of it. A real cave, no sky.
  var UN = PC3.Builds.UNDER;
  UG.skyline = 'cave'; UG.CLIFFS = false;
  UG.meshes = function (sc, K) { return PC3.Builds.under(sc, K); };
  UG.build = function (K, R) {
    var i, k, x, y, M = K.M;
    // ---- the landmarks' solids (builds3d.js draws them) ----
    UN.houses().forEach(function (h) { K.obj('post', h.x - 44, h.y - 44, 88, 88, 1.6); });
    K.obj('post', UN.CANDY.x - 78, UN.CANDY.y - 78, 156, 156, 4); K.obj('post', UN.CANDY.x + 142, UN.CANDY.y - 8, 74, 80, 4);
    K.obj('post', UN.BOILER.x - 106, UN.BOILER.y - 106, 212, 212, 3.4); K.obj('post', UN.CRANE.x - 40, UN.CRANE.y - 40, 80, 80, 5); K.obj('post', UMOUND.x - 42, UMOUND.y - 42, 84, 84, 3);
    UN.junk().forEach(function (j) { K.obj('post', j.x - 24, j.y - 24, 48, 48, 1.4); });
    [UN.RAIL.x0, UN.RAIL.x1].forEach(function (tx) { [-1, 1].forEach(function (sd) { K.obj('post', tx - 26, UN.RAIL.y + sd * 56 - 16, 52, 32, 3); }); });
    for (k = 0; k < 8; k++) { var cta = (k + 0.5) / 8 * Math.PI * 2; K.obj('cutlery', M.ARENA.x + Math.cos(cta) * 470 - 22, M.ARENA.y + Math.sin(cta) * 470 - 22, 44, 44, 3, { what: ['cfork', 'cknife', 'cspoon'][k % 3], yaw: -cta + Math.PI / 2 }); }
    // jump pads: steam vents by the pipes, bouncy mushrooms in the grove
    [[1300, -330], [2150, 480], [-1550, 300], [-700, -200], [760, -1350], [1300, 2150]].forEach(function (p) { K.jump(p[0], p[1]); K.reserve({ x: p[0] - 36, y: p[1] - 36, w: 72, h: 72 }); });
    function trash(what, x0, y0, s, rr) { if (!K.clearOf(x0, y0, rr, { objPad: 8 }) || K.distToWays(x0, y0) < rr + 12) return false; K.obj('model', x0 - rr, y0 - rr, rr * 2, rr * 2, 0.6, { what: what, s: s, yaw: R() * 6.28 }); return true; }
    // ---- heights (E1): the toadstool's mossy mound, the junk heap, two cave knolls ----
    K.hill({ x: UMOUND.x, y: UMOUND.y, r0: UMOUND.r0, r1: UMOUND.r1, h: UMOUND.h, moss: true });
    K.hill({ x: HEAP.x, y: HEAP.y, r0: HEAP.r0, r1: HEAP.r1, h: HEAP.h, junk: true });
    K.hill({ x: -1750, y: -1650, r0: 40, r1: 220, h: 0.6 }); K.hill({ x: -800, y: -900, r0: 40, r1: 200, h: 0.5 });
    K.pad({ x: PLATFORM.x, y: PLATFORM.y, w: PLATFORM.w, h: PLATFORM.h, ph: 0.2, look: 'platform' });
    // ---- the slime canals (with crossings where the walkways go over), the drip pool ----
    CANALS.forEach(function (cn) {
      var xs = [-470].concat(cn.gaps.slice().sort(function (a, b) { return a - b; })).concat([990]), segs = [];
      for (var g2 = 0; g2 < xs.length - 1; g2++) { var a = g2 ? xs[g2] + 60 : xs[g2], b = g2 < xs.length - 2 ? xs[g2 + 1] - 60 : xs[g2 + 1]; if (b - a > 80) segs.push([a, b]); }
      segs.forEach(function (sg) { K.pond({ x: (sg[0] + sg[1]) / 2, y: cn.y, rect: { x: sg[0], y: cn.y - 35, w: sg[1] - sg[0], h: 70 }, look: 'slime' }); });
    });
    K.pond({ x: DRIP.x, y: DRIP.y, r: DRIP.r, look: 'water' });              // the dripping tap's pool
    K.pond({ x: -1750, y: 2250, r: 90, look: 'slime' }); K.pond({ x: -650, y: 1500, r: 70, look: 'slime' });
    // ---- the walkways (S2, S3): the brick spine through the junction, towpaths, cave + grotto paths ----
    var spineN = K.line('brick', 256, -2048, 256, CHAMBER.y - CHAMBER.r, 96), spineS = K.line('brick', 256, CHAMBER.y + CHAMBER.r, 256, 1322, 96), spineS2 = K.line('brick', 256, 2262, 256, 2560, 96);      // v0.99.88 it stops at the rim of THE KING'S PLATE
    var spineW = K.line('brick', -2048, 256, CHAMBER.x - CHAMBER.r, 256, 96), spineE = K.line('brick', CHAMBER.x + CHAMBER.r, 256, 2560, 256, 96);
    var tow1 = K.line('brick', -480, -1740, 990, -1740, 56), tow2 = K.line('brick', -480, -1140, 990, -1140, 56);
    var caveN = K.wobble('brick', { x: -1280, y: 210 }, { x: GIANT.x + 40, y: GIANT.y + 230 }, 64, 12, 40, 0.8);
    var caveE = K.wobble('brick', { x: -1240, y: -1000 }, { x: -480, y: -1140 }, 56, 8, 40, 1.9);
    var grottoP = K.wobble('brick', { x: 210, y: 1200 }, { x: DRIP.x + DRIP.r + 120, y: DRIP.y - 60 }, 56, 12, 50, 2.6);
    var depotP = K.wobble('metal', { x: 302, y: 1150 }, { x: HEAP.x - HEAP.r1 - 30, y: HEAP.y - 80 }, 48, 12, 40, 0.5);
    var pipeW = K.line('metal', 1200, -300, 1200, 800, 48), pipeW2 = K.line('metal', 1200, 800, 2400, 800, 48);
    // ---- THE JUNCTION: the brick chamber, the old well (the fountain), lanterns round it ----
    var FT = { x: 256, y: 140 };
    K.prop('fountain', FT.x, FT.y, 0, { s: 1.7 });
    for (k = 0; k < 6; k++) { var ang = (-90 + k * 60) * Math.PI / 180, bx = FT.x + Math.cos(ang) * 125, by = FT.y + Math.sin(ang) * 125; if (K.clearOf(bx, by, 22)) K.prop('bench', bx, by, Math.atan2(FT.x - bx, -(FT.y - by))); }
    for (k = 0; k < 8; k++) { var la = (22.5 + k * 45) * Math.PI / 180; K.prop('lantern', CHAMBER.x + Math.cos(la) * 320, CHAMBER.y + Math.sin(la) * 320, la + Math.PI, { host: 'chamber' }); }
    UN.houses().forEach(function (h) { K.pot(h.x + Math.cos(h.a + 0.13) * 90 - Math.sin(h.a) * 40, h.y + Math.sin(h.a) * 90 + Math.cos(h.a) * 40, 'town'); });      // v0.99.88 LEFTOVER TOWN's houses stand here now
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { K.chest(CHAMBER.x + c[0] * 230, CHAMBER.y + c[1] * 230, 'chamber'); });
    function cave(what, x0, y0, s, tint, opt) { var rr = { crystal: 19, stalag: 20, shroom: 26, sewerpipe: 48 }[what] * s / 1.5; if (!K.clearOf(x0, y0, rr, opt || { objPad: 8 })) return false; K.obj('cave', x0 - rr, y0 - rr, rr * 2, rr * 2, what === 'stalag' ? 3 : 2, { what: what, s: s, tint: tint || 0, yaw: opt && opt.yaw }); return true; }
    function caveCluster(what, cx0, cy0, n, spread, sMin, sMax, tint) { var put = 0; for (var t = 0; t < n * 6 && put < n; t++) { var a = R() * 6.28, rr = Math.sqrt(R()) * spread; var px = cx0 + Math.cos(a) * rr, py = cy0 + Math.sin(a) * rr; if (K.distToWays(px, py) < 30) continue; if (cave(what, px, py, sMin + R() * (sMax - sMin), tint === undefined ? Math.floor(R() * 3) : tint)) put++; } return put; }
    // ---- CRYSTAL CAVES: THE GIANT CRYSTAL, crystal clusters + stalagmites off the paths ----
    K.pot(GIANT.x + 90, GIANT.y + 90, 'crystal'); K.pot(GIANT.x - 100, GIANT.y + 80, 'crystal');
    var CB = K.dbox('caves');
    for (i = 0, k = 0; i < 40 && k < 9; i++) { x = CB.x + 80 + R() * (CB.w - 160); y = CB.y + 80 + R() * (CB.h - 160); if (K.distToWays(x, y) < 70 || K.nearSpecial(x, y, 60) || Math.hypot(x - GIANT.x, y - GIANT.y) < 220) continue; if (caveCluster(R() < 0.6 ? 'crystal' : 'stalag', x, y, 3 + Math.floor(R() * 3), 80, 1.3, 2.0)) { k++; K.pot(x + 70, y + 60, 'cave'); } }
    // ---- SLIME CANALS: THE GREAT OUTFLOW at the head of the north canal, lanterns on the towpaths ----
    K.obj('cave', -470 - 100, -1650 - 60, 120, 120, 3, { what: 'sewerpipe', s: 2.6, yaw: PC3.yawOf(0) });
    [tow1, tow2].forEach(function (Wy) { K.lampsAlong(Wy, 260, 'lantern'); K.benchesAlong(Wy, 340, R, 0.5); });
    [[-300, -1820], [600, -1820], [-300, -1210], [800, -1210]].forEach(function (c) { if (K.clearOf(c[0], c[1], 24, { objPad: 8 })) { K.obj('machine', c[0] - 20, c[1] - 20, 40, 40, 1, { what: 'crates', s: 1.35 }); K.pot(c[0] + 46, c[1], 'cargo'); K.pot(c[0] - 46, c[1], 'cargo'); } });   // barge cargo by the towpaths
    // ---- THE OLD SUBWAY: rails, parked trains, the station platform, gantries over it ----
    RAILS.forEach(function (ry, n) {
      if (ry === UN.RAIL.y) return;                                        // the LEFTOVER EXPRESS runs on this one
      var x0 = 1100 + R() * 120;
      for (var c2 = 0; c2 < 3; c2++) {
        var len = 220 + R() * 50, box = { x: x0, y: ry - 30, w: len, h: 60 };
        if (box.x + box.w > 2500) break;
        if (K.rectClear(box, 10)) { K.obj('subcar', box.x, box.y, box.w, box.h, 1, { house: { tint: Math.floor(R() * 3) } }); K.pot(box.x - 26, ry + (n ? 50 : -50), 'luggage'); K.pot(box.x + box.w + 26, ry + (n ? 50 : -50), 'luggage'); }
        x0 += len + 90 + R() * 160;
      }
    });
    for (k = 0; k < 3; k++) K.prop('pipes', PLATFORM.x + 130 + k * 250, PLATFORM.y + PLATFORM.h / 2, Math.PI / 2);
    for (k = 0; k < 4; k++) { var px2 = PLATFORM.x + 100 + k * 180; if (K.clearOf(px2, PLATFORM.y + 40, 22, { flatOk: true })) K.prop('bench', px2, PLATFORM.y + 40, Math.PI); if (K.clearOf(px2 + 90, PLATFORM.y + PLATFORM.h - 40, 22, { flatOk: true })) K.prop('bench', px2 + 90, PLATFORM.y + PLATFORM.h - 40, 0); K.pot(px2 + 45, PLATFORM.y + 80, 'platform'); }
    [[PLATFORM.x + 20, PLATFORM.y + 20], [PLATFORM.x + PLATFORM.w - 20, PLATFORM.y + 20], [PLATFORM.x + 20, PLATFORM.y + PLATFORM.h - 20], [PLATFORM.x + PLATFORM.w - 20, PLATFORM.y + PLATFORM.h - 20]].forEach(function (c) { K.prop('lantern', c[0], c[1], 0, { host: 'platform' }); });
    // ---- MUSHROOM GROVE: THE GIANT TOADSTOOL on its mossy mound, toadstool clusters ----
    var GB = K.dbox('grove');
    for (i = 0, k = 0; i < 40 && k < 8; i++) { x = GB.x + 80 + R() * (GB.w - 160); y = GB.y + 80 + R() * (GB.h - 160); if (K.distToWays(x, y) < 70 || K.nearSpecial(x, y, 60) || Math.hypot(x - UMOUND.x, y - UMOUND.y) < UMOUND.r1 + 60) continue; if (caveCluster('shroom', x, y, 3 + Math.floor(R() * 3), 80, 1.2, 1.8)) { k++; K.pot(x + 60, y + 70, 'grove'); } }
    // ---- THE PIPE WORKS: THE BIG VALVE, sewer pipes lying about, valve tanks, crates ----
    K.pot(VALVE.x + 150, VALVE.y + 60, 'valve');
    var PB = K.dbox('pipes');
    for (i = 0, k = 0; i < 60 && k < 6; i++) { var sp = K.spot(PB, 50, R, { wayPad: 30 }); if (sp && cave('sewerpipe', sp.x, sp.y, 1.4, 0, { objPad: 10, yaw: Math.floor(R() * 4) * Math.PI / 2 })) { k++; K.pot(sp.x + 70, sp.y + 30, 'pipe'); } }
    for (i = 0, k = 0; i < 60 && k < 5; i++) { var tp = K.spot(PB, 60, R, { wayPad: 30 }); if (tp) { K.obj('machine', tp.x - 58, tp.y - 58, 116, 116, 2, { what: 'tank', s: 1.8 }); K.pot(tp.x + 80, tp.y, 'tank'); k++; } }
    // ---- THE DRIP GROTTO: giant stalagmites round THE DRIP POOL, a stalagmite field ----
    for (k = 0; k < 7; k++) { var da = k / 7 * 6.2832 + 0.2; cave('stalag', DRIP.x + Math.cos(da) * (DRIP.r + 90), DRIP.y + Math.sin(da) * (DRIP.r + 90), 3.0, 0, { objPad: 6 }); }
    var DB = K.dbox('grotto');
    for (i = 0, k = 0; i < 40 && k < 8; i++) { x = DB.x + 80 + R() * (DB.w - 160); y = DB.y + 80 + R() * (DB.h - 160); if (K.distToWays(x, y) < 70 || K.nearSpecial(x, y, 60) || Math.hypot(x - DRIP.x, y - DRIP.y) < 330) continue; if (caveCluster(R() < 0.75 ? 'stalag' : 'crystal', x, y, 2 + Math.floor(R() * 3), 70, 1.3, 2.2)) { k++; K.pot(x + 60, y + 60, 'grotto'); } }
    // ---- THE GREAT CAVERN: open (the arena); stalagmites and lanterns only round its edge ----
    for (k = 0; k < 12; k++) { var ca2 = k / 12 * 6.2832; x = 256 + Math.cos(ca2) * 600; y = 1792 + Math.sin(ca2) * 560; if (M.district(x, y) === 'cavern') cave('stalag', x, y, 2.2, 0, { objPad: 6 }); }
    // ---- THE LOST DEPOT: THE JUNK HEAP, crates, containers, a car on the old siding ----
    var DP = K.dbox('depot');
    for (i = 0, k = 0; i < 60 && k < 6; i++) { var cp = K.spot(DP, 30, R, { wayPad: 30 }); if (cp && Math.hypot(cp.x - HEAP.x, cp.y - HEAP.y) > HEAP.r1 + 40) { K.obj('machine', cp.x - 20, cp.y - 20, 40, 40, 1, { what: 'crates', s: 1.35 }); K.pot(cp.x + 44, cp.y + 10, 'depot'); k++; } }
    [[1250, 1300], [1250, 2300], [2350, 1300]].forEach(function (c, n) { if (K.clearOf(c[0], c[1], 60, { objPad: 8 })) { K.obj('container', c[0] - 58, c[1] - 21, 116, 42, 1.4 / 1.5, { horiz: true, tint: n % 4 }); K.pot(c[0], c[1] + 40, 'container'); } });
    var sid = { x: 1300, y: SIDING - 30, w: 240, h: 60 };
    if (K.rectClear(sid, 10)) K.obj('subcar', sid.x, sid.y, sid.w, sid.h, 1, { house: { tint: 1 } });
    // ---- v0.99.88 the city's rubbish, everywhere it could have rolled ----
    [['junction', 'cans', 3, 1.0, 26], ['junction', 'bottles', 2, 1.0, 26], ['canals', 'binbag', 5, 1.15, 30], ['canals', 'fishbone', 4, 1.1, 36], ['subway', 'cans', 3, 1.1, 28], ['subway', 'binbag', 3, 1.15, 30], ['pipes', 'cans', 4, 1.15, 30], ['pipes', 'bottles', 3, 1.1, 28], ['grotto', 'bottles', 3, 1.1, 28], ['grotto', 'fishbone', 3, 1.1, 36], ['grove', 'bottles', 2, 1.1, 28], ['caves', 'cans', 2, 1.1, 28], ['depot', 'binbag', 6, 1.25, 34], ['depot', 'cans', 5, 1.2, 30], ['depot', 'bottles', 3, 1.15, 28], ['cavern', 'fishbone', 2, 1.1, 36], ['cavern', 'binbag', 2, 1.15, 30]].forEach(function (G3) {
      var bx4 = K.dbox(G3[0]), n4 = 0; for (var t4 = 0; t4 < 90 && n4 < G3[2]; t4++) { x = bx4.x + 60 + R() * (bx4.w - 120); y = bx4.y + 60 + R() * (bx4.h - 120); if (K.nearSpecial(x, y, 50) || Math.hypot(x - M.ARENA.x, y - M.ARENA.y) < 540 || Math.hypot(x - HEAP.x, y - HEAP.y) < HEAP.r1 + 50 || Math.hypot(x - UMOUND.x, y - UMOUND.y) < UMOUND.r1 + 30 || (y > -1570 && y < -930 && x > 1040)) continue; if (trash(G3[1], x, y, G3[3], G3[4])) { n4++; if (R() < 0.4) K.pot(x + G3[4] + 22, y + 10, 'trash'); } }
    });
    // ---- lanterns along the walkways (P1), benches facing them (P3) ----
    [spineN, spineS, spineW, spineE].forEach(function (Wy) { K.lampsAlong(Wy, 280, 'lantern', { skip: function (lx, ly) { return Math.hypot(lx - CHAMBER.x, ly - CHAMBER.y) < CHAMBER.r + 60; } }); K.benchesAlong(Wy, 400, R, 0.4); });
    [caveN, caveE, grottoP, depotP, pipeW, pipeW2].forEach(function (Wy) { K.lampsAlong(Wy, 320, 'lantern'); K.benchesAlong(Wy, 360, R, 0.45); });
    // ---- chests in the open (P9) ----
    [['caves', 5], ['canals', 4], ['subway', 4], ['grove', 5], ['junction', 2], ['pipes', 5], ['grotto', 5], ['cavern', 3], ['depot', 5]].forEach(function (w) { K.chestsIn(w[0], w[1], R); });
  };
  UG.ground = function (g, wx, wy, sec, cx, cy, K) {
    var base = { caves: '#8a84b0', canals: '#7f8a98', subway: '#948a86', grove: '#8a7f98', junction: '#8f88a8', pipes: '#8a8c9c', grotto: '#8290a8', cavern: '#958d9c', depot: '#958c80' }[sec] || '#8f88a8';
    g.fillStyle = base; g.fillRect(wx, wy, C, C);
    // a cobbled cave floor: big soft stones, then grit
    for (var ty = wy; ty < wy + C; ty += 48) for (var tx = wx + ((ty / 48) & 1) * 24 - 24; tx < wx + C; tx += 48) {
      var hv = H(Math.floor(tx / 48), Math.floor(ty / 48), 21);
      if (hv < 0.3 || hv > 0.75) { g.fillStyle = hv < 0.3 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.07)'; g.fillRect(tx + 2, ty + 2, 44, 44); }
      g.fillStyle = 'rgba(40,30,60,0.2)'; g.fillRect(tx, ty, 48, 2); g.fillRect(tx, ty, 2, 48);
    }
    PC3.StageKit.specks(g, wx, wy, cx, cy, 140, 4000, ['rgba(40,30,60,0.25)', 'rgba(40,30,60,0.25)', 'rgba(255,255,255,0.18)'], 2, 2);
    if (sec === 'grove') { PC3.StageKit.blobsAround(g, cx, cy, 700, 10, 20, 60, ['rgba(120,200,90,0.12)']); PC3.StageKit.specks(g, wx, wy, cx, cy, 40, 4500, ['rgba(255,160,220,0.7)'], 3, 3); }
    if (sec === 'caves' || sec === 'grotto') PC3.StageKit.specks(g, wx, wy, cx, cy, 40, 4800, ['rgba(120,240,255,0.7)', 'rgba(200,140,255,0.7)'], 3, 3);
    if (sec === 'canals') PC3.StageKit.blobsAround(g, cx, cy, 800, 5, 12, 30, ['rgba(120,220,90,0.18)']);
  };
  UG.under = function (g, wx, wy, sec, cx, cy, K) {
    var fx = PC3.MapKit.fx;
    // the junction chamber: brick rings, the well's court
    if (Math.hypot(CHAMBER.x - (wx + 256), CHAMBER.y - (wy + 256)) < 900) {
      g.save(); g.beginPath(); g.arc(CHAMBER.x, CHAMBER.y, CHAMBER.r, 0, 6.29); g.clip();
      fx.slabs(g, CHAMBER.x - CHAMBER.r, CHAMBER.y - CHAMBER.r, CHAMBER.r * 2, CHAMBER.r * 2, 24, ['#9a7a6c', '#a3837a', '#8f7064'], '#6a5058', 41); g.restore();
      g.strokeStyle = '#5a4a5a'; g.lineWidth = 12; g.beginPath(); g.arc(CHAMBER.x, CHAMBER.y, CHAMBER.r, 0, 6.29); g.stroke();
      g.strokeStyle = '#6a5a6a'; g.lineWidth = 6; g.beginPath(); g.arc(256, 140, 165, 0, 6.29); g.stroke();
    }
    // rails: a gravel bed, sleepers, two steel rails (the subway + the depot's siding)
    RAILS.concat([SIDING]).forEach(function (ry) {
      if (ry + 40 < wy || ry - 40 > wy + C) return;
      var x0 = Math.max(wx, 1040), x1 = Math.min(wx + C, 2560);
      if (x1 <= x0) return;
      g.fillStyle = '#6e6660'; g.fillRect(x0, ry - 36, x1 - x0, 72);
      g.fillStyle = '#7a5a3e'; for (var sx = Math.ceil(x0 / 24) * 24; sx < x1; sx += 24) g.fillRect(sx, ry - 30, 10, 60);
      g.fillStyle = '#cfd4e8'; g.fillRect(x0, ry - 20, x1 - x0, 5); g.fillRect(x0, ry + 15, x1 - x0, 5);
    });
    // v0.99.88 pools of daylight under the manhole grates; bottle caps, crumbs and wrappers trodden into the floor
    UN.LIGHTS.forEach(function (l) { if (Math.abs(l[0] - wx - 256) > 380 || Math.abs(l[1] - wy - 256) > 380) return; for (var lq = 0; lq < 3; lq++) { g.fillStyle = 'rgba(255,240,190,' + [0.1, 0.12, 0.14][lq] + ')'; g.beginPath(); g.arc(l[0], l[1], 104 - lq * 26, 0, 6.29); g.fill(); } });
    for (var lt = 0; lt < 9; lt++) { var ltx = wx + 30 + H(cx * 9 + lt, cy, 185) * (C - 60), lty = wy + 30 + H(cx, cy * 9 + lt, 186) * (C - 60), lk = Math.floor(H(lt, cx + cy * 7, 187) * 3); g.save(); g.translate(ltx, lty); g.rotate(lt * 1.3); if (lk === 0) { g.fillStyle = ['#c0566a', '#4f8fb8', '#c9a03c'][lt % 3]; g.beginPath(); g.arc(0, 0, 9, 0, 6.29); g.fill(); g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(0, 0, 5, 0, 6.29); g.fill(); } else if (lk === 1) { g.fillStyle = 'rgba(240,226,190,0.8)'; g.fillRect(-10, -6, 20, 12); g.fillStyle = 'rgba(192,86,106,0.8)'; g.fillRect(-10, -2, 20, 4); } else { g.fillStyle = 'rgba(201,143,82,0.7)'; for (var cr = 0; cr < 5; cr++) g.fillRect(cr * 7 - 14, (cr * 11) % 9 - 4, 4, 4); } g.restore(); }
    // THE KING'S PLATE (the arena): a giant chipped dinner plate, slime round the rim. Dark slate in the middle, so
    // red, gold and green danger zones all read on it
    if (Math.abs(UN.PLATE.x - wx - 256) < 770 && Math.abs(UN.PLATE.y - wy - 256) < 770) {
      var PLX = UN.PLATE.x, PLY = UN.PLATE.y, pj, pja; g.fillStyle = '#7fd04a'; g.beginPath(); for (pj = 0; pj <= 60; pj++) { pja = pj / 60 * 6.2832; g.lineTo(PLX + Math.cos(pja) * (456 + Math.sin(pj * 1.9) * 16 + (pj % 5 === 0 ? 16 : 0)), PLY + Math.sin(pja) * (456 + Math.sin(pj * 1.9) * 16 + (pj % 5 === 0 ? 16 : 0))); } g.fill();
      [[446, '#cfc8dc'], [436, '#e8e4f0'], [404, '#8f86ac'], [396, '#3b3658'], [300, '#454066'], [292, '#353052']].forEach(function (pc) { g.fillStyle = pc[1]; g.beginPath(); g.arc(PLX, PLY, pc[0], 0, 6.29); g.fill(); });
      for (pj = 0; pj < 32; pj++) { pja = pj / 32 * 6.2832; g.fillStyle = pj % 2 ? '#7a5ac0' : '#4fa07a'; g.beginPath(); g.arc(PLX + Math.cos(pja) * 420, PLY + Math.sin(pja) * 420, pj % 2 ? 9 : 6, 0, 6.29); g.fill(); }
      g.strokeStyle = '#2a2644'; g.lineWidth = 4; [[0.4, 430], [2.6, 420], [4.4, 430]].forEach(function (ck) { g.beginPath(); g.moveTo(PLX + Math.cos(ck[0]) * ck[1], PLY + Math.sin(ck[0]) * ck[1]); g.lineTo(PLX + Math.cos(ck[0] + 0.09) * 350, PLY + Math.sin(ck[0] + 0.09) * 350); g.lineTo(PLX + Math.cos(ck[0] - 0.05) * 270, PLY + Math.sin(ck[0] - 0.05) * 270); g.stroke(); });
      g.fillStyle = '#5f5890'; g.beginPath(); for (pj = 0; pj < 10; pj++) { pja = pj / 10 * 6.2832 - 1.571; g.lineTo(PLX + Math.cos(pja) * (pj % 2 ? 46 : 84), PLY + Math.sin(pja) * (pj % 2 ? 46 : 84)); } g.fill(); g.fillStyle = '#8f7fd0'; g.beginPath(); g.arc(PLX, PLY, 30, 0, 6.29); g.fill();
    }
    // the giant crystal's glow on the floor, the drip pool's wet ring
    if (Math.hypot(GIANT.x - (wx + 256), GIANT.y - (wy + 256)) < 700) { g.fillStyle = 'rgba(120,240,255,0.18)'; g.beginPath(); g.arc(GIANT.x, GIANT.y, 220, 0, 6.29); g.fill(); }
    if (Math.hypot(DRIP.x - (wx + 256), DRIP.y - (wy + 256)) < 800) { g.fillStyle = 'rgba(90,140,110,0.25)'; g.beginPath(); g.arc(DRIP.x, DRIP.y, DRIP.r + 150, 0, 6.29); g.fill(); }
  };
  UG.over = function (g, wx, wy, sec, cx, cy, K) {
    K.S.hills.forEach(function (q, n) {
      if (q.x + q.r1 < wx || q.x - q.r1 > wx + C || q.y + q.r1 < wy || q.y - q.r1 > wy + C) return;
      if (q.moss) { g.fillStyle = 'rgba(110,180,80,0.45)'; g.beginPath(); g.arc(q.x, q.y, q.r0 + 120, 0, 6.29); g.fill(); g.fillStyle = 'rgba(255,160,220,0.8)'; for (var k = 0; k < 40; k++) g.fillRect(q.x + (H(k, 2, 79) - 0.5) * q.r0 * 3, q.y + (H(2, k, 79) - 0.5) * q.r0 * 3, 3, 3); }
      else if (q.junk) { for (var j = 0; j < 160; j++) { var a = H(j, 3, 83) * 6.29, r = Math.sqrt(H(3, j, 83)) * (q.r0 + 140); g.fillStyle = ['#7a6a5a', '#9a8a70', '#5fb03a', '#b0564a', '#8a80a2'][j % 5]; g.fillRect(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, 6 + (j % 4) * 2, 4 + (j % 3) * 2); } }
      else { g.fillStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.arc(q.x, q.y, q.r0 + 60, 0, 6.29); g.fill(); }
    });
  };
  UG.mapExtra = function (g, k, x0, y0) {
    var disc = function (x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc((x - x0) * k, (y - y0) * k, Math.max(2, r * k), 0, 6.29); g.fill(); };
    disc(UN.PLATE.x, UN.PLATE.y, 450, '#7fd04a'); disc(UN.PLATE.x, UN.PLATE.y, 430, '#e8e4f0'); disc(UN.PLATE.x, UN.PLATE.y, 390, '#3b3658'); disc(UN.CANDY.x, UN.CANDY.y, 110, '#ff9ed4'); disc(UN.SHROOM.x, UN.SHROOM.y, 130, '#e03f62'); disc(UN.BOILER.x, UN.BOILER.y, 110, '#b06a4a'); UN.houses().forEach(function (h) { disc(h.x, h.y, 50, '#ffe08a'); });
    g.fillStyle = '#9a7a6c'; g.beginPath(); g.arc((CHAMBER.x - x0) * k, (CHAMBER.y - y0) * k, CHAMBER.r * k, 0, 6.29); g.fill();
    g.fillStyle = '#6e6660'; RAILS.concat([SIDING]).forEach(function (ry) { g.fillRect((1040 - x0) * k, (ry - 36 - y0) * k, 1520 * k, 72 * k); });
  };
  UG.OBJCOL = function (o) { return o.kind === 'cave' ? (o.what === 'crystal' ? '#9ae8ff' : o.what === 'shroom' ? '#e04a6a' : o.what === 'sewerpipe' ? '#8b879f' : '#7a7296') : null; };
  UG.WAYCOL = { brick: '#9a7a6c', metal: '#8e96a6' };
  PC3.MapKit.make('under', UG);
})();
