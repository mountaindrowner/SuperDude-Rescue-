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
})();
