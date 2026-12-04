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
  var MOUND = { x: 1800, y: 1750, r0: 140, r1: 380, h: 1.5 }, YARD = { x: 1792, y: -1280, r: 175 };
  var PLAY = [{ x: 1400, y: -130, w: 340, h: 230 }, { x: 2170, y: -130, w: 380, h: 250 }, { x: 1400, y: 650, w: 340, h: 230 }];
  PK.build = function (K, R) {
    var i, k, x, y, M = K.M;
    // ---- heights: the hills (natural slopes) and the rock garden mound (E1, E2) ----
    K.hill({ x: -220, y: -1450, r0: 120, r1: 340, h: 1.5 });                // THE BIG HILL (the hills' landmark)
    K.hill({ x: 700, y: -1230, r0: 90, r1: 270, h: 1.0 });
    K.hill({ x: 640, y: -1760, r0: 70, r1: 220, h: 0.8 });
    K.hill({ x: MOUND.x, y: MOUND.y, r0: MOUND.r0, r1: MOUND.r1, h: MOUND.h });
    K.hill({ x: -1700, y: -880, r0: 40, r1: 220, h: 0.6 }); K.hill({ x: -880, y: -1700, r0: 40, r1: 200, h: 0.5 });   // woodland knolls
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
    var t4 = K.line('paved', 200, -1450, -100, -1450, 56);                  // up the big hill to its shrine
    var lane1 = K.line('dirt', 312, -1280, YARD.x - YARD.r + 10, -1280, 56); // the orchard lane, in through the gate
    var lane2 = K.line('dirt', 1792, YARD.y + YARD.r - 10, 1792, MOUND.y - 470, 56);   // the orchard lane south, through the playground
    var t5 = K.wobble('dirt', { x: POND.x, y: POND.y + POND.ry + 120 }, { x: DUCK.x, y: DUCK.y - 400 }, 46, 8, 30, 3.1);   // the lake to the meadow
    var t6 = K.wobble('dirt', { x: 200, y: 1200 }, { x: -860, y: 1700 }, 46, 12, 40, 0.9);         // the lawn to the meadow
    var t7 = K.wobble('gravel', { x: 312, y: 1180 }, { x: 1360, y: 1560 }, 44, 12, 40, 1.7);       // the lawn to the rock garden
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
    // the ruins' old paving
    var RU = PC3.Maps.park.SHRINES[8];
    if (Math.hypot(RU.x - (wx + 256), RU.y - (wy + 256)) < 700) PC3.MapKit.fx.blobs(g, 3, 9, 700, 24, RU.x - 200, RU.y - 200, 400, 400, 20, 46, ['#b8ad9a', '#a89d8a', '#c4b9a6']);
  };
  PK.mapExtra = function (g, k, x0, y0) {
    g.fillStyle = 'rgba(216,199,168,0.75)'; g.beginPath(); g.arc((256 - x0) * k, (256 - y0) * k, 380 * k, 0, 6.29); g.fill();
    g.fillStyle = 'rgba(214,184,138,0.8)'; g.beginPath(); g.arc((YARD.x - x0) * k, (YARD.y - y0) * k, YARD.r * k, 0, 6.29); g.fill();
    PLAY.forEach(function (P) { g.fillStyle = '#d9c08a'; g.fillRect((P.x - P.w / 2 - x0) * k, (P.y - P.h / 2 - y0) * k, P.w * k, P.h * k); });
  };
  PK.over = function (g, wx, wy, sec, cx, cy, K) {
    PC3.StageKit.hillCrowns(g, K, wx, wy, ['#ff6fb5', '#f2e66a', '#ffffff', '#ff9d3b']);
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
    K.obj('house', r.x, r.y, r.w, r.h, o.bakery || o.tall ? 2 : 1, { house: hs });
    var fx = cx + ux * depth / 2, fy = cy + uy * depth / 2, px = -uy, py = ux;
    if (o.edge !== undefined) K.S.marks.push({ k: 'drive', x0: fx, y0: fy, x1: vert ? o.edge : fx, y1: vert ? fy : o.edge, w: o.bakery ? 44 : 24 });
    K.pot(fx + ux * 20 + px * (along / 2 - 12), fy + uy * 20 + py * (along / 2 - 12), o.bakery ? 'shop' : 'porch');
    if (!o.noTree && R() < 0.35) { var tx = cx + px * (along / 2 + 40), ty = cy + py * (along / 2 + 40); if (K.clearOf(tx, ty, 16, { objPad: 8 })) K.tree(tx, ty, 0.75 + R() * 0.2); }
    if (o.yard) {                                                       // the fenced backyard (B1: a built edge), a pool in half of them
      var bd = depth / 2 + 150, bx = cx - ux * bd, by = cy - uy * bd, half = along / 2 + 20;
      for (var t = -half; t < half - 8; t += 64) { var L = Math.min(64, half - t); K.prop('fence', bx + px * (t + L / 2), by + py * (t + L / 2), vert ? Math.PI / 2 : 0, { len: L }); }
      [-1, 1].forEach(function (sd) { var sx0 = cx - ux * (depth / 2 + 75) + px * sd * half, sy0 = cy - uy * (depth / 2 + 75) + py * sd * half; K.prop('fence', sx0, sy0, vert ? 0 : Math.PI / 2, { len: 150 }); });
      if (R() < 0.55) { var qx = cx - ux * (depth / 2 + 78), qy = cy - uy * (depth / 2 + 78); if (K.clearOf(qx, qy, 46, { objPad: 6 })) K.pond({ x: qx, y: qy, r: 40, look: 'pool' }); }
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
  var FMT = { x: 1900, y: 1900, r0: 140, r1: 420, h: 1.5 }, FHILL = { x: -1300, y: 1900, r0: 120, r1: 340, h: 1.5 };
  var MPARK = { x: -1180, y: -1440, w: 560, h: 320 }, BSQ = { x: -440, y: -1440, w: 440, h: 320 };   // the pocket park, the bakery square (kept open, O2)
  var SCHOOL = { x: 66, y: 1110, w: 380, h: 150 }, FIELD = { x: 256, y: 1900, rx: 420, ry: 340 }, SAND = { x: -200, y: 1240, w: 300, h: 190 };
  SB.build = function (K, R) {
    var i, k, x, y, M = K.M, RD = [], rd, SK = PC3.StageKit;
    // ---- heights: the frosting drifts (the flood), Frosting Hill (the park) ----
    K.hill({ x: FMT.x, y: FMT.y, r0: FMT.r0, r1: FMT.r1, h: FMT.h });
    K.hill({ x: FHILL.x, y: FHILL.y, r0: FHILL.r0, r1: FHILL.r1, h: FHILL.h });
    K.hill({ x: 1360, y: 1560, r0: 40, r1: 230, h: 0.6, sx: 1.5, sy: 0.8, frost: true });
    K.hill({ x: 2330, y: 1560, r0: 40, r1: 200, h: 0.5, frost: true });
    K.hill({ x: 1500, y: 2250, r0: 30, r1: 200, h: 0.6, sx: 0.8, sy: 1.4, frost: true });
    FMT.frost = true;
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
    houseRow(K, R, sugarN, -1, { bakery: true, wMin: 130, wMax: 160, dMin: 100, dMax: 120, set: 40, noTree: true, ok: function (x, y) { return y < -150; } });
    houseRow(K, R, sugarN, 1, { bakery: true, wMin: 130, wMax: 160, dMin: 100, dMax: 120, set: 40, noTree: true, ok: function (x, y) { return y < -150; } });
    for (y = -1950; y < -600; y += 190) [-1, 1].forEach(function (sd) { var px = 256 + sd * 52; if (!nearJ(J, px, y, 50) && K.clearOf(px, y, 16, { laneOk: true })) K.prop('planter', px, y, 0); });
    // ---- CANDY LANE: giant sweets along the verge, candy shops behind, THE CANDY PLAZA ----
    K.obj('candy', CANDY.x - 30, CANDY.y - 30, 60, 60, 4, { what: 'lollipop', s: 4.6, tint: 0 });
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
    // ---- THE SCHOOL: the school, the playground, the field (the king's arena) ----
    K.obj('house', SCHOOL.x, SCHOOL.y, SCHOOL.w, SCHOOL.h, 2, { house: { x: SCHOOL.x, y: SCHOOL.y, w: SCHOOL.w, h: SCHOOL.h, face: Math.PI * 1.5, tint: 1, roof: 1, tall: true } });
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
    var hillUp = K.line('paved', FHILL.x + 30, FHILL.y - 400, FHILL.x + 10, FHILL.y - 110, 48);
    [[-1700, 1300, 'slide'], [-1590, 1300, 'swings'], [-1650, 1400, 'slide']].forEach(function (s2) { if (K.clearOf(s2[0], s2[1], 40, { objPad: 16 })) K.obj('play', s2[0] - 40, s2[1] - 22, 80, 44, 1, { what: s2[2] }); });
    [[-1950, 1150], [-1950, 2450], [-650, 2450], [-700, 1150]].forEach(function (c) { K.cluster(c[0], c[1], 3, 70, 0.1, R); });
    [hillLoop, gateP, eastP, schoolP].forEach(function (Wy) { K.lampsAlong(Wy, 300, 'lamp'); K.benchesAlong(Wy, 260, R, 0.55); });
    // ---- THE FROSTING FLOOD: Frosting Mountain + its giant candy cane, the frost trail ----
    K.obj('candy', FMT.x - 20, FMT.y - 20, 40, 40, 5, { what: 'candycane', s: 4.2, tint: 0 });
    var frostLoop = K.loop('frost', FMT.x, FMT.y, 520, 480, 44, 44, 0.04, 2.4);
    K.wobble('frost', { x: 1792, y: 1320 }, { x: 1850, y: FMT.y - 470 }, 44, 4, 10, 0.2);
    K.benchesAlong(frostLoop, 340, R, 0.4);
    for (k = 0; k < 14; k++) { var fa2 = R() * 6.28, fr = 560 + R() * 250; K.S.marks.push({ k: 'puddle', x: FMT.x + Math.cos(fa2) * fr, y: FMT.y + Math.sin(fa2) * fr, r: 24 + R() * 30, c: k % 3 }); }
    for (k = 0; k < 10; k++) K.S.marks.push({ k: 'puddle', x: -1900 + R() * 4300, y: -1900 + R() * 4300, r: 16 + R() * 20, c: k % 3 });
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
      g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 4;
      g.strokeRect(FIELD.x - 300, FIELD.y - 200, 600, 400); g.beginPath(); g.moveTo(FIELD.x, FIELD.y - 200); g.lineTo(FIELD.x, FIELD.y + 200); g.stroke();
      g.beginPath(); g.arc(FIELD.x, FIELD.y, 60, 0, 6.29); g.stroke();
      g.strokeRect(FIELD.x - 300, FIELD.y - 80, 70, 160); g.strokeRect(FIELD.x + 230, FIELD.y - 80, 70, 160);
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
    // frosting on the drifts + Frosting Hill: white caps with pink drips, sprinkles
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
  };
  SB.OBJCOL = function (o) { return o.kind === 'house' ? (o.house.bakery ? '#ff9ecb' : o.house.tall ? '#9fc4ff' : '#e8d8c8') : null; };
  SB.WAYCOL = { frost: '#ffd6e6' };
  PC3.MapKit.make('suburbs', SB);
})();
