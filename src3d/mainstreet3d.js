// mainstreet3d.js - MAIN STREET rebuilt by the map design language (v0.99.37,
// docs/MAP_DESIGN.md). Mark: "consider yourself an expert game map designer
// ... like a city planner ... form a structural, architectural, and design
// language". The old Main Street stamped the 2D game's one city block 81 times
// and re-skinned it; this builds the district on purpose:
//
//          WEST                 CENTRE               EAST
//  NORTH   OLD TOWN (city)      DOWNTOWN (city)      THE CONSTRUCTION SITE
//  MIDDLE  MARKET QUARTER       MARKET SQUARE        THE CLEARED LOT
//  SOUTH   GREEN BELT PARK      PARK LAWN + HILL     SKATE PARK
//
// The spine: MAIN STREET (an avenue, north to south, ending on the town
// fountain, then a park promenade) and MARKET STREET (west to east, across the
// square, in through the site gate). The recipe (districts, spine, landmarks,
// shrines, portals) is the same every run; block contents, tree clusters, site
// pads, rubble and loot are re-dealt (D.seed). Every prop has a HOST (rules P1
// to P10), height always has a reason (E1 to E5), districts meet at designed
// edges (B1 to B3), and the edge is a holographic QUARANTINE FIELD (X1).
window.PC3 = window.PC3 || {};
(function () {
  var C = 512, X0 = -2048, X1 = 2560;           // the play area (9 x 9 chunks)
  var MS = PC3.MainStreet = {};
  var D = null;                                 // PC3.District, bound in build()

  // ---- the recipe -------------------------------------------------------------
  var GRID = [['oldtown', 'downtown', 'site'], ['market', 'square', 'lot'], ['woods', 'lawn', 'skate']];
  MS.SECTIONS = {
    oldtown:  { name: 'OLD TOWN',              col: '#ff9ecb' },
    downtown: { name: 'DOWNTOWN',              col: '#f2c33c' },
    site:     { name: 'THE CONSTRUCTION SITE', col: '#ff9d3b' },
    market:   { name: 'THE MARKET QUARTER',    col: '#ffb070' },
    square:   { name: 'MARKET SQUARE',         col: '#35d0ff' },
    lot:      { name: 'THE CLEARED LOT',       col: '#e0b870' },
    woods:    { name: 'GREEN BELT PARK',       col: '#a8e04a' },
    lawn:     { name: 'THE PARK LAWN',         col: '#7fd07a' },
    skate:    { name: 'THE SKATE PARK',        col: '#b45ce8' },
  };
  var CITY = { oldtown: 1, downtown: 1, market: 1 };
  function band(v) { return v < -512 ? 0 : v < 1024 ? 1 : 2; }
  MS.district = function (x, y) {
    if (x < X0 || y < X0 || x >= X1 || y >= X1) return 'border';
    return GRID[band(y)][band(x)];
  };
  MS.section = function (cx, cy) { return MS.district(cx * C + 256, cy * C + 256); };

  // fixed spots (the recipe): shrines in open places, never a junction (P10)
  MS.SHRINES = [
    { type: 'charge', x: -1440, y: -1440 }, { type: 'charge', x: -1440, y: 608 }, { type: 'charge', x: -160, y: 620 },
    { type: 'charge', x: 650, y: 1650 }, { type: 'charge', x: 1450, y: -1750 }, { type: 'charge', x: 2150, y: 2150 },
    { type: 'challenge', x: -190, y: 1800 }, { type: 'challenge', x: -900, y: 2300 }, { type: 'challenge', x: 2250, y: -350 },
    { type: 'challenge', x: 928, y: -1120 },
  ];
  MS.SHRINES.forEach(function (s) { s.cx = Math.floor(s.x / C); s.cy = Math.floor(s.y / C); });
  // portals: the far end of each spine road, by the quarantine field
  MS.PORTALS = [{ x: 256, y: -1900 }, { x: -1920, y: 256 }, { x: 2400, y: 256 }, { x: 256, y: 2400 }];
  MS.PORTALS.forEach(function (s) { s.cx = Math.floor(s.x / C); s.cy = Math.floor(s.y / C); });
  MS.ARENA = { x: 1792, y: 256 };              // the king's arena: the Cleared Lot's big pad
  MS.START = { x: 256, y: 330 };
  var FOUNTAIN = { x: 256, y: 96 };            // the town fountain, on Main Street's axis
  var HILL = { x: -190, y: 1800, r0: 150, r1: 340, h: 1.5 };
  var BOWL = { x: 1480, y: 1500, r0: 80, r1: 230, h: -1.2 };
  var FUNBOX = { x: 2120, y: 1480, hx: 90, hy: 60, s: 100, h: 0.9 };
  var SPINE = { y: 2150, x0: 1350, x1: 1850, w: 110, h: 1.1 };
  var DECK = { x0: 1180, y0: 1180, x1: 2420, y1: 2420 };
  var LOTPAD = { x: 1792 - 500, y: 256 - 500, w: 1000, h: 1000 };
  // v0.99.84 (phase 6) heights with a reason:
  // THE DIG: the hole for the next tower. Two dirt levels (1.5 each), a haul ramp from the west onto the
  // bench, a second from the east down to the floor, and the best loot at the bottom
  // (every edge sits on the ground mesh's 16 px grid, so the walls are straight)
  var DIG = MS.DIG = { x: 1648, y: -1984, w: 800, h: 592, ix: 1840, iy: -1824, iw: 448, ih: 288, d: 1.5, e: 16, ra: { y: -1680, hw: 64, len: 160 }, rb: { y: -1680, hw: 48, len: 160 } };
  // TERRACE HILL: the park hill as a stepped garden, two stone-walled terraces, stairs up its east and west
  HILL.steps = [332, 206]; HILL.d = 1.5; HILL.e = 12; HILL.st = { hw: 38, r0: 118, r1: 372 };
  MS.HILL = HILL; MS.skyline = true;           // sky3d: a city on the horizon
  function digH(x, y) {
    if (x <= DIG.x || x >= DIG.x + DIG.w || y <= DIG.y || y >= DIG.y + DIG.h) return 0;
    var a = Math.min(x - DIG.x, DIG.x + DIG.w - x, y - DIG.y, DIG.y + DIG.h - y), h = -DIG.d * Math.min(1, a / DIG.e), A = DIG.ra, B = DIG.rb;
    if (Math.abs(y - A.y) < A.hw && x < DIG.x + A.len) h = -DIG.d * (x - DIG.x) / A.len;
    if (x > DIG.ix && x < DIG.ix + DIG.iw && y > DIG.iy && y < DIG.iy + DIG.ih) {
      var b = Math.min(x - DIG.ix, DIG.ix + DIG.iw - x, y - DIG.iy, DIG.iy + DIG.ih - y), k = Math.min(1, b / DIG.e);
      if (Math.abs(y - B.y) < B.hw && x > DIG.ix + DIG.iw - B.len) k = (DIG.ix + DIG.iw - x) / B.len;
      h -= DIG.d * k;
    }
    return h;
  }
  function hillH(x, y) {
    var dx = x - HILL.x, dy = y - HILL.y, d = Math.sqrt(dx * dx + dy * dy), T = HILL.st, h = 0; if (d > T.r1) return 0;
    for (var i = 0; i < HILL.steps.length; i++) h += HILL.d * Math.max(0, Math.min(1, (HILL.steps[i] - d) / HILL.e));
    if (Math.abs(dy) < T.hw && Math.abs(dx) > T.r0) h = HILL.d * HILL.steps.length * (T.r1 - Math.abs(dx)) / (T.r1 - T.r0);
    return h;
  }
  var PAD_H = 0.2;                             // a slab lip: a step, not a cliff (E5)

  // ---- small helpers ----------------------------------------------------------
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function H(a, b, c) { return PC.hash01(a, b, c); }
  function inRect(x, y, r, pad) { pad = pad || 0; return x >= r.x - pad && x < r.x + r.w + pad && y >= r.y - pad && y < r.y + r.h + pad; }

  // ---- HEIGHT: every height has a reason (E1) ---------------------------------
  MS.h = function (x, y) {
    var h = 0, d, k;
    h += hillH(x, y) + digH(x, y);                                             // v0.99.84 the terrace hill, the dig
    d = Math.hypot(x - BOWL.x, y - BOWL.y);                                   // the skate bowl
    if (d < BOWL.r1) h += BOWL.h * (1 - smooth((d - BOWL.r0) / (BOWL.r1 - BOWL.r0)));
    var ox = Math.max(0, Math.abs(x - FUNBOX.x) - FUNBOX.hx), oy = Math.max(0, Math.abs(y - FUNBOX.y) - FUNBOX.hy);
    k = Math.max(ox, oy);                                                      // the funbox: a frustum, slopes all round
    if (k < FUNBOX.s) h += FUNBOX.h * (1 - smooth(k / FUNBOX.s));
    if (x > SPINE.x0 - 100 && x < SPINE.x1 + 100) {                            // the spine ramp
      var e = Math.min(smooth((x - SPINE.x0 + 100) / 100), smooth((SPINE.x1 + 100 - x) / 100));
      h += SPINE.h * (1 - smooth(Math.abs(y - SPINE.y) / SPINE.w)) * e;
    }
    for (var i = 0; i < pads.length; i++) if (inRect(x, y, pads[i])) { h = Math.max(h, PAD_H); break; }   // concrete slabs
    if (PC3.Water) for (i = 0; i < ponds.length; i++) h += PC3.Water.basin(ponds[i], x, y);   // v0.99.63 the pond's dug-out bed
    return h;
  };
  // v0.99.63 WADING (Mark: "if you walk in there, slowly down"): the pond slows you; its surface animates
  MS.slowAt = function (x, y) { if (PC3.Water) for (var i = 0; i < ponds.length; i++) if (PC3.Water.inPond(ponds[i], x, y, 0.9)) return 0.62; return 1; };
  MS.water = function () { return ponds.map(function (pd) { return { kind: 'disc', x: pd.x, y: pd.y, r: pd.r, ry: pd.ry, level: MS.h(pd.x + pd.r + 8, pd.y) - 0.12 }; }); };
  // a footprint is FLAT if its corners and centre share one height (P8)
  MS.flat = function (x, y, r) {
    var h0 = MS.h(x, y);
    for (var a = 0; a < 8; a++) if (Math.abs(MS.h(x + Math.cos(a * 0.785) * r, y + Math.sin(a * 0.785) * r) - h0) > 0.04) return false;
    return true;
  };

  // ---- the layout (filled by build) ------------------------------------------------
  var streets = [], paths = [], bldgs = [], objs = [], props = [], pads = [], loot = { pots: [], chests: [] }, jump = {}, ponds = [], pockets = [], parks = [];
  MS.layout = function () { return { streets: streets, paths: paths, buildings: bldgs, objects: objs, props: props, pads: pads, loot: loot, ponds: ponds }; };

  // STREETS: axis-aligned bands. w = full width (sidewalks included), side = sidewalk width, med = median
  function street(kind, x0, y0, x1, y1, w, side, med) { streets.push({ kind: kind, x0: x0, y0: y0, x1: x1, y1: y1, w: w, side: side, med: med || 0, v: x0 === x1 }); }
  function streetAt(x, y, pad) {
    for (var i = 0; i < streets.length; i++) {
      var s = streets[i], hw = s.w / 2 + (pad || 0);
      if (s.v ? (Math.abs(x - s.x0) < hw && y >= s.y0 - (pad || 0) && y < s.y1 + (pad || 0)) : (Math.abs(y - s.y0) < hw && x >= s.x0 - (pad || 0) && x < s.x1 + (pad || 0))) return s;
    }
    return null;
  }
  // the carriageway (asphalt) only: a prop may stand on a sidewalk, never in a lane (O3)
  function inLane(x, y, pad) {
    for (var i = 0; i < streets.length; i++) {
      var s = streets[i], hw = s.w / 2 - s.side + (pad || 0);
      if (s.kind === 'ped') continue;
      if (s.v ? (Math.abs(x - s.x0) < hw && y >= s.y0 && y < s.y1) : (Math.abs(y - s.y0) < hw && x >= s.x0 && x < s.x1)) return true;
    }
    return false;
  }
  function distToPaths(x, y) {
    var best = 1e9;
    for (var p = 0; p < paths.length; p++) {
      var L = paths[p].pts;
      for (var i = 0; i < L.length - 1; i++) {
        var a = L[i], b = L[i + 1], ex = b.x - a.x, ey = b.y - a.y, t = ((x - a.x) * ex + (y - a.y) * ey) / (ex * ex + ey * ey || 1);
        t = Math.max(0, Math.min(1, t));
        var dx = a.x + ex * t - x, dy = a.y + ey * t - y, d = Math.sqrt(dx * dx + dy * dy) - paths[p].w / 2;
        if (d < best) best = d;
      }
    }
    return best;
  }
  MS.distToPaths = distToPaths;
  // is a circle clear of buildings, solid objects, props and the specials?
  function clearOf(x, y, r, opt) {
    opt = opt || {};
    var i;
    for (i = 0; i < bldgs.length; i++) if (inRect(x, y, bldgs[i], r + (opt.bPad === undefined ? 10 : opt.bPad))) return false;
    for (i = 0; i < objs.length; i++) { var o = objs[i]; if (o.kind === 'barrier') continue; if (inRect(x, y, o, r + (opt.objPad === undefined ? 10 : opt.objPad))) return false; }
    for (i = 0; i < props.length; i++) { var p = props[i], pr = PROP_R[p.k] || 10; if (Math.hypot(p.x - x, p.y - y) < r + pr + (opt.propPad || 4)) return false; }
    if (!opt.special) {
      for (i = 0; i < MS.SHRINES.length; i++) if (Math.hypot(MS.SHRINES[i].x - x, MS.SHRINES[i].y - y) < 130 + r) return false;
      for (i = 0; i < MS.PORTALS.length; i++) if (Math.hypot(MS.PORTALS[i].x - x, MS.PORTALS[i].y - y) < 120 + r) return false;
      if (Math.hypot(MS.START.x - x, MS.START.y - y) < 150 + r) return false;
      if (!opt.arenaOk && Math.hypot(MS.ARENA.x - x, MS.ARENA.y - y) < 470 + r) return false;
    }
    for (i = 0; i < ponds.length; i++) if (Math.hypot(ponds[i].x - x, ponds[i].y - y) < ponds[i].r + r + 20) return false;
    if (!opt.laneOk && inLane(x, y, r)) return false;
    if (!opt.flatOk && !MS.flat(x, y, r + 24)) return false;
    return true;
  }
  MS.clearOf = clearOf;
  var PROP_R = { lamp: 10, bench: 22, bin: 10, hydrant: 9, planter: 16, bush: 16, bollard: 7, cone: 8, barrier: 24, flood: 12, fountain: 64, frame: 56 };
  function prop(k, x, y, rot, extra) { var o = { k: k, x: x, y: y, rot: rot, ms: true }; if (extra) for (var f in extra) o[f] = extra[f]; props.push(o); return o; }
  function obj(kind, x, y, w, h, fl, extra) {
    var o = { kind: kind, x: x, y: y, w: w, h: h, _fl: fl };
    if (extra) for (var f in extra) o[f] = extra[f];
    objs.push(o); return o;
  }
  // v0.99.84 leafy city trees: oaks and elms on the streets, some in blossom in OLD TOWN and the park
  function tree(x, y, s, pine) {
    var r = 14, d = MS.district(x, y), q = H(x | 0, y | 0, 77), pb = d === 'oldtown' ? 0.5 : d === 'lawn' || d === 'woods' ? 0.22 : 0.08;
    return obj('tree', x - r, y - r, r * 2, r * 2, 2, pine ? { s: s, pine: true } : { s: s, pine: false, what: 'oak', v: q < pb ? 2 : q < pb + (1 - pb) * 0.45 ? 1 : 0 });
  }
  var FH = 1.5;                                  // PC3.FLOOR_H (units a floor)

  // ======================= BUILD ===================================================
  MS.build = function () {
    D = PC3.District;
    var R = rng((D.seed || 1) * 7919 + 13), i, j, k, x, y;
    streets = []; paths = []; bldgs = []; objs = []; props = []; pads = []; loot = { pots: [], chests: [] }; jump = {}; ponds = []; pockets = []; parks = [];
    MS.R = R;

    // ---- 1. THE STREETS (S2, S3) --------------------------------------------------
    // city verticals (x = a chunk centre): Old Town + Market Quarter run on into the park gates
    [-1792, -1280, -768].forEach(function (sx) { street('street', sx, X0, sx, 1024, 128, 24); });
    // downtown: the two side streets end in the square as PEDESTRIAN streets (B1)
    [-256, 768].forEach(function (sx) { street('street', sx, X0, sx, -672, 128, 24); street('ped', sx, -672, sx, -512, 128, 24); });
    // MAIN STREET: the avenue, a planted median, ending on the town fountain
    street('avenue', 256, X0, 256, -672, 192, 24, 32); street('ped', 256, -672, 256, -512, 192, 24);
    // the cross streets of Old Town + Downtown: to the site fence (one gate, two closed)
    [-1792, -1280, -768].forEach(function (sy) { street('street', X0, sy, 1024, sy, 128, 24); });
    // the Market Quarter: two streets + MARKET STREET into the square (pedestrian for the last stretch)
    [-256, 768].forEach(function (sy) { street('street', X0, sy, -672, sy, 128, 24); street('ped', -672, sy, -512, sy, 128, 24); });
    street('market', X0, 256, -672, 256, 160, 32); street('ped', -672, 256, -512, 256, 160, 32);
    // the site roads: Market Street on through the gate to the Cleared Lot; the north gate road
    street('site', 1024, 256, 2560, 256, 128, 0); street('site', 1024, -1280, 1500, -1280, 112, 0);
    // the park promenade: Main Street carried on south as a wide paved walk
    street('promenade', 256, 1024, 256, X1, 112, 0);

    // ---- 2. THE SITE + THE LOT (construction, 2 districts): fence, crane, pads ---------
    // the site fence (B1): along x = 1024 and y = 1024, gates on the roads
    function fenceLine(x0, y0, x1, y1, gaps) {
      var v = x0 === x1, L = v ? y1 - y0 : x1 - x0;
      for (var t = 0; t < L; t += 64) {
        var a = (v ? y0 : x0) + t, mid = a + 32;
        if (gaps.some(function (g) { return Math.abs(mid - g[0]) < g[1] / 2 + 32; })) continue;
        if (v) obj('sitefence', x0 - 4, a, 8, 64, 1.6 / FH, { v: true }); else obj('sitefence', a, y0 - 4, 64, 8, 1.6 / FH, { v: false });
      }
    }
    fenceLine(1024, X0, 1024, 1024, [[-1280, 128], [256, 160], [-1792, 0], [-768, 0]]);
    fenceLine(1024, 1024, X1, 1024, [[1792, 128]]);
    // the closed streets: jersey barriers across the road before the fence
    [-1792, -768].forEach(function (sy) { for (k = -1; k <= 1; k++) prop('barrier', 1000, sy + k * 30, Math.PI / 2); });
    // THE TOWER CRANE (the site's landmark, S5)
    var CR = { x: 1792, y: -1240 };
    obj('crane', CR.x - 42, CR.y - 42, 84, 84, 0.6 / FH, { yaw: R() * 6.28 });
    obj('post', CR.x - 15, CR.y - 15, 30, 30, 20);
    prop('flood', CR.x - 90, CR.y + 70, 0); prop('flood', CR.x + 90, CR.y - 70, Math.PI);
    // big clear CONCRETE PADS (O2): 3 in the site, the huge one in the lot
    pads.push(LOTPAD);
    var siteBox = { x: 1090, y: -1990, w: 1410, h: 1420 };
    for (i = 0, k = 0; i < 80 && k < 3; i++) {
      var pw = 300 + R() * 180, ph = 260 + R() * 180, px = siteBox.x + R() * (siteBox.w - pw), py = siteBox.y + R() * (siteBox.h - ph);
      var P = { x: px, y: py, w: pw, h: ph };
      if (pads.some(function (q) { return P.x < q.x + q.w + 90 && P.x + P.w + 90 > q.x && P.y < q.y + q.h + 90 && P.y + P.h + 90 > q.y; })) continue;
      if (P.x < DIG.x + DIG.w + 60 && P.x + P.w + 60 > DIG.x && P.y < DIG.y + DIG.h + 60 && P.y + P.h + 60 > DIG.y) continue;      // v0.99.84 not in the dig
      if (inRect(CR.x, CR.y, P, 120) || streetAt(px + pw / 2, py + ph / 2, ph / 2 + 40)) continue;
      if (MS.SHRINES.some(function (s) { return inRect(s.x, s.y, P, 140); })) continue;
      pads.push(P); k++;
    }
    // floodlights at two corners of every pad (P1: the site's lights)
    pads.forEach(function (P, n) {
      var corners = [[P.x - 26, P.y - 26], [P.x + P.w + 26, P.y + P.h + 26], [P.x + P.w + 26, P.y - 26], [P.x - 26, P.y + P.h + 26]];
      for (var c = 0; c < (n === 0 ? 4 : 2); c++) prop('flood', corners[c][0], corners[c][1], Math.atan2(P.y + P.h / 2 - corners[c][1], P.x + P.w / 2 - corners[c][0]) - Math.PI / 2);
    });
    // GIRDERS in the way (hop them), two standing FRAMES, containers, a RUBBLE patch
    function siteSpot(r, opt) {
      for (var t = 0; t < 60; t++) {
        var sx = 1100 + R() * 1400, sy = -1990 + R() * 2950;
        if (sy > -560 && sy < -470) continue;
        if (inRect(sx, sy, DIG, r + 24)) continue;
        if (pads.some(function (q) { return inRect(sx, sy, q, r + 30); })) continue;
        if (streetAt(sx, sy, r + 20)) continue;
        if (clearOf(sx, sy, r, opt)) return { x: sx, y: sy };
      }
      return null;
    }
    for (i = 0; i < 2; i++) { var fs = siteSpot(70); if (!fs) continue; prop('frame', fs.x, fs.y, R() < 0.5 ? 0 : Math.PI / 2); [-45, 0, 45].forEach(function (ax) { [-45, 0, 45].forEach(function (ay) { if (ax || ay) obj('post', fs.x + ax - 4, fs.y + ay - 4, 8, 8, 4.8 / FH); }); }); }
    for (i = 0; i < 7; i++) {
      var gs = siteSpot(70); if (!gs) continue;
      var horiz = R() < 0.5, n = 1 + Math.floor(R() * 3), L2 = 100 + R() * 70;
      for (k = 0; k < n; k++) { var off = (k - (n - 1) / 2) * 18; obj('girder', horiz ? gs.x - L2 / 2 : gs.x + off - 7, horiz ? gs.y + off - 7 : gs.y - L2 / 2, horiz ? L2 : 14, horiz ? 14 : L2, 0.42 / FH, { horiz: horiz }); }
    }
    for (i = 0; i < 4; i++) { var cs = siteSpot(70); if (!cs) continue; var hz = R() < 0.5; obj('container', cs.x - (hz ? 58 : 21), cs.y - (hz ? 21 : 58), hz ? 116 : 42, hz ? 42 : 116, 1.4 / FH, { horiz: hz, tint: Math.floor(R() * 4) }); loot.pots.push({ x: cs.x + (hz ? 0 : 40), y: cs.y + (hz ? 40 : 0), why: 'site' }); }
    var rb = siteSpot(130);
    if (rb) {
      MS.rubble = { x: rb.x, y: rb.y, rx: 170, ry: 120 };
      for (i = 0; i < 9; i++) { var ra = R() * 6.28, rr = R(); var qx = rb.x + Math.cos(ra) * rr * 140, qy = rb.y + Math.sin(ra) * rr * 95; if (clearOf(qx, qy, 18, { flatOk: true, objPad: 6 })) obj('rubble', qx - 18, qy - 18, 36, 36, 0.7 / FH, { yaw: R() * 6.28, s: 0.9 + R() * 0.5 }); }
    } else MS.rubble = null;
    // v0.99.84 THE DIG: the excavator on the bench, spoil heaps + barriers along the rim (none at the ramp), pipes of light
    obj('digger', DIG.x + DIG.w - 116, DIG.y + DIG.h - 110, 76, 76, 1.2 / FH, { yaw: -2.2, s: 1.15 });
    for (i = 0; i < 26; i++) {
      var per = i / 26 * (DIG.w + DIG.h) * 2, bxr, byr, rot = 0;
      if (per < DIG.w) { bxr = DIG.x + per; byr = DIG.y - 24; } else if (per < DIG.w + DIG.h) { bxr = DIG.x + DIG.w + 26; byr = DIG.y + per - DIG.w; rot = Math.PI / 2; } else if (per < DIG.w * 2 + DIG.h) { bxr = DIG.x + DIG.w - (per - DIG.w - DIG.h); byr = DIG.y + DIG.h + 26; } else { bxr = DIG.x - 26; byr = DIG.y + DIG.h - (per - DIG.w * 2 - DIG.h); rot = Math.PI / 2; }
      if (byr < X0 + 34 || (bxr < DIG.x && Math.abs(byr - DIG.ra.y) < DIG.ra.hw + 40)) continue;
      prop(i % 2 ? 'barrier' : 'cone', bxr, byr, rot);
    }
    [[DIG.x + 90, DIG.y + DIG.h + 74], [DIG.x + 210, DIG.y + DIG.h + 84], [DIG.x - 78, DIG.y + 120]].forEach(function (q) { if (MS.flat(q[0], q[1], 26)) obj('rubble', q[0] - 22, q[1] - 22, 44, 44, 0.8 / FH, { yaw: R() * 6.28, s: 1.35 }); });
    prop('flood', DIG.x + DIG.w - 60, DIG.y + 60, 2.4); prop('flood', DIG.x + 60, DIG.y + DIG.h - 60, -0.8);
    [[1915, -1755], [1915, -1610], [2050, -1615]].forEach(function (c) { loot.chests.push({ x: c[0], y: c[1], why: 'dig' }); });
    [[1712, -1896], [2370, -1896], [2060, -1768], [1724, -1464], [2000, -1464]].forEach(function (c) { loot.pots.push({ x: c[0], y: c[1], why: 'dig' }); });
    // BIG FRANK's RING on the Cleared Lot: eight corner posts round the arena
    for (i = 0; i < 8; i++) { var ga = (i + 0.5) / 8 * Math.PI * 2; obj('ringpost', MS.ARENA.x + Math.cos(ga) * 462 - 10, MS.ARENA.y + Math.sin(ga) * 462 - 10, 20, 20, 2); }
    // cones round the gates
    [[1060, -1340], [1060, -1220], [1060, 180], [1060, 335]].forEach(function (c) { prop('cone', c[0], c[1], 0); });
    // pads are where a chest is seen (P9)
    pads.forEach(function (P, n) { if (n) loot.chests.push({ x: P.x + P.w / 2, y: P.y + P.h / 2, why: 'pad' }); });
    [[-330, -330], [330, -330], [-330, 330], [330, 330]].forEach(function (o) { loot.chests.push({ x: LOTPAD.x + 500 + o[0], y: LOTPAD.y + 500 + o[1], why: 'lot' }); });

    // ---- 3. THE CITY BLOCKS (S4, B3) -----------------------------------------------
    var SHRINE_PLOT = { '-3,-3,0': 1, '-3,1,0': 1, '1,-3,3': 1 };
    for (var cy = -4; cy <= 1; cy++) for (var cx = -4; cx <= 1; cx++) {
      var dist = MS.section(cx, cy);
      if (!CITY[dist]) continue;
      var wx = cx * C, wy = cy * C;
      var vHalf = cx === 0 ? 96 : 64, hHalf = cy === 0 ? 80 : 64;          // the avenue / Market Street are wider
      var qx0 = [14, 256 + vHalf + 14], qx1 = [256 - vHalf - 14, 498], qy0 = [14, 256 + hHalf + 14], qy1 = [256 - hHalf - 14, 498];
      for (var q = 0; q < 4; q++) {
        var ix = q & 1, iy = q >> 1;
        var Q = { x: wx + qx0[ix], y: wy + qy0[iy], w: qx1[ix] - qx0[ix], h: qy1[iy] - qy0[iy], q: q };
        var face = { x: Q.x + Q.w / 2, y: Q.y + Q.h / 2 };
        if (SHRINE_PLOT[cx + ',' + cy + ',' + q]) { pockets.push({ r: Q, shrine: true }); continue; }
        // what goes here (the district's recipe)
        var nearSquare = (dist === 'downtown' && cy === -2 && iy === 1) || (dist === 'market' && cx === -2 && ix === 1);
        var nearEdge = (dist === 'downtown' && cx === 1) || (dist === 'market' && cy === 1) || (dist === 'oldtown' && (cx === -4 || cy === -4));
        var roll = R(), pB = dist === 'downtown' ? 0.84 : dist === 'market' ? 0.72 : 0.62, pPocket = dist === 'oldtown' ? 0.2 : 0.12;
        if (nearSquare) pB = 1;
        if (roll < pB) {
          var floors = dist === 'downtown' ? 4 + Math.floor(R() * 4) : dist === 'market' ? 2 + Math.floor(R() * 3) : 1 + Math.floor(R() * 3);
          if (dist === 'downtown' && Math.abs(cx) + Math.abs(cy + 3) <= 1) floors += 1;      // the very centre of downtown: tallest
          if (nearSquare) floors = 2 + Math.floor(R() * 2);
          if (nearEdge) floors = Math.max(1, floors - 1);
          var arch = nearSquare || dist === 'market' ? (R() < 0.7 ? R() * 0.34 : 0.83 + R() * 0.16) : dist === 'downtown' ? 0.36 + R() * 0.45 : R() * 0.6;
          var inset = 4 + Math.floor(R() * 10), split = dist !== 'downtown' && R() < (dist === 'oldtown' ? 0.4 : 0.25);
          var B0 = { x: Q.x + inset, y: Q.y + inset, w: Q.w - inset * 2, h: Q.h - inset * 2 };
          if (split) {
            var vert = B0.w > B0.h, cut = 0.4 + R() * 0.2;
            var a1 = vert ? { x: B0.x, y: B0.y, w: B0.w * cut - 6, h: B0.h } : { x: B0.x, y: B0.y, w: B0.w, h: B0.h * cut - 6 };
            var a2 = vert ? { x: B0.x + B0.w * cut + 6, y: B0.y, w: B0.w * (1 - cut) - 6, h: B0.h } : { x: B0.x, y: B0.y + B0.h * cut + 6, w: B0.w, h: B0.h * (1 - cut) - 6 };
            [a1, a2].forEach(function (A, n) { A.v = n ? (R() < 0.5 ? R() * 0.34 : 0.36 + R() * 0.24) : arch; A._fl = Math.max(1, floors - (n ? Math.floor(R() * 2) : 0)); A.q = q; A.dist = dist; bldgs.push(A); });
          } else { B0.v = arch; B0._fl = floors; B0.q = q; B0.dist = dist; bldgs.push(B0); }
        } else if (roll < pB + pPocket) pockets.push({ r: Q });
        else parks.push({ r: Q });                                  // a CAR PARK (open asphalt: kiting space, O2)
      }
    }
    // the pocket squares: a tree, benches facing it, a bin (or a shrine and benches)
    pockets.forEach(function (P) {
      var cxp = P.r.x + P.r.w / 2, cyp = P.r.y + P.r.h / 2;
      if (!P.shrine) { tree(cxp, cyp, 0.95); loot.chests.push({ x: cxp + 50, y: cyp + 40, why: 'pocket' }); }
      var bd = P.shrine ? 110 : 52;
      [[0, -1], [0, 1]].forEach(function (o) { var by = cyp + o[1] * bd; prop('bench', cxp, by, o[1] < 0 ? 0 : Math.PI); });
      prop('bin', cxp + 34, cyp - bd, 0);
      loot.pots.push({ x: P.r.x + 18, y: P.r.y + 18, why: 'pocket' });
    });
    parks.forEach(function (P) { loot.chests.push({ x: P.r.x + P.r.w / 2, y: P.r.y + P.r.h / 2, why: 'carpark' }); });
    // alleys between buildings of neighbouring chunks: pots (P9)
    for (i = 0; i < bldgs.length; i++) {
      var b = bldgs[i];
      if (R() < 0.45) loot.pots.push({ x: b.x - 12, y: b.y + b.h * (0.25 + R() * 0.5), why: 'alley' });
      // crates by the shop door: on the sidewalk side of the building
      var dside = [[b.x + b.w * (0.3 + R() * 0.4), b.y + b.h + 20], [b.x + b.w * (0.3 + R() * 0.4), b.y - 20], [b.x + b.w + 20, b.y + b.h / 2], [b.x - 20, b.y + b.h / 2]][Math.floor(R() * 4)];
      loot.pots.push({ x: dside[0], y: dside[1], why: 'door' });
    }

    // ---- 4. THE MARKET SQUARE (S5: the town fountain) ------------------------------
    prop('fountain', FOUNTAIN.x, FOUNTAIN.y, 0, { s: 2.0 });
    for (k = 0; k < 6; k++) {                                         // benches facing the fountain (P3)
      var ang = (-90 + k * 60) * Math.PI / 180;
      if (k === 3) continue;                                          // keep the view south (the start) open
      var bx2 = FOUNTAIN.x + Math.cos(ang) * 150, by2 = FOUNTAIN.y + Math.sin(ang) * 150;
      prop('bench', bx2, by2, Math.atan2(FOUNTAIN.x - bx2, -(FOUNTAIN.y - by2)));
      if (k === 1 || k === 5) prop('bin', bx2 + Math.cos(ang + 1.57) * 34, by2 + Math.sin(ang + 1.57) * 34, 0);
    }
    for (k = 0; k < 8; k++) {                                         // the formal frame of trees (P6)
      var ta = (22.5 + k * 45) * Math.PI / 180;
      tree(256 + Math.cos(ta) * 470, 256 + Math.sin(ta) * 470, 1.05);
    }
    // MARKET STALLS down the west and east sides; the crates behind them are where the pots are
    [-300, 812].forEach(function (sx, side) {
      [-360, -200, -40, 520, 680, 840].forEach(function (sy) {
        obj('stall', sx - 32, sy - 18, 64, 36, 2.0 / FH, { yaw: side ? -Math.PI / 2 : Math.PI / 2 });
        loot.pots.push({ x: sx + (side ? 64 : -64), y: sy - 8, why: 'stall' });
      });
    });
    // decorative lamps flanking the two promenades across the square (P1)
    for (y = -448; y < 1024; y += 256) { if (Math.abs(y - FOUNTAIN.y) < 200 || Math.abs(y - 256) < 120) continue; prop('lamp', 256 - 118, y, 0); prop('lamp', 256 + 118, y, Math.PI); }
    for (x = -448; x < 1024; x += 256) { if (Math.abs(x - 256) < 160) continue; prop('lamp', x, 256 - 112, Math.PI / 2); prop('lamp', x, 256 + 112, -Math.PI / 2); }
    // the pedestrian street mouths: bollards across the old carriageway (B1)
    [[-256, -680, 'h', 80], [768, -680, 'h', 80], [256, -680, 'h', 144], [-680, -256, 'v', 80], [-680, 768, 'v', 80], [-680, 256, 'v', 96]].forEach(function (m) {
      for (var o = -m[3] / 2 + 10; o <= m[3] / 2 - 10; o += 26) prop('bollard', m[2] === 'h' ? m[0] + o : m[0], m[2] === 'h' ? m[1] : m[1] + o, 0);
    });
    // the square's corners: chests in plain sight
    [[-380, -380], [900, -380], [-380, 900], [900, 900]].forEach(function (c) { loot.chests.push({ x: c[0], y: c[1], why: 'square' }); });

    // ---- 5. THE PARK: hedge with gates, woods, the pond, the lawn + hill, the skate park ---
    // the hedge along y = 1024 (B1): gaps where streets and walks come in
    (function () {
      var gaps = [[-1792, 120], [-1280, 120], [-768, 120], [-256, 110], [256, 200], [768, 110]];
      for (var t = X0; t < 1024; t += 64) {
        var mid = t + 32;
        if (gaps.some(function (g) { return Math.abs(mid - g[0]) < g[1] / 2 + 32; })) continue;
        obj('hedgerow', t, 1024 - 12, 64, 24, 1.0 / FH);
      }
    })();
    // woods paths: from each gate, winding down to a loop round the pond, and east to the promenade
    var POND = { x: -1300, y: 1880, r: 130 };
    ponds.push(POND);
    function wobblePath(pts, w, kind) { paths.push({ pts: pts, w: w, kind: kind }); }
    var loopPts = [];
    for (i = 0; i <= 40; i++) { var la = i / 40 * Math.PI * 2, lr = 250 + Math.sin(la * 3 + R()) * 30; loopPts.push({ x: POND.x + Math.cos(la) * lr, y: POND.y + Math.sin(la) * lr * 0.85 }); }
    wobblePath(loopPts, 46, 'dirt');
    [-1792, -1280, -768].forEach(function (gx, n) {
      var pts = [], tx = POND.x + (n - 1) * 230, ty = POND.y - 210;
      for (i = 0; i <= 10; i++) { var t = i / 10; pts.push({ x: gx + (tx - gx) * t + Math.sin(t * 3.1 + n) * 40 * (1 - t), y: 1010 + (ty - 1010) * t }); }
      wobblePath(pts, 46, 'dirt');
    });
    (function () { var pts = []; for (i = 0; i <= 14; i++) { var t = i / 14; pts.push({ x: POND.x + 250 + (200 - POND.x - 250) * t, y: POND.y + 40 + Math.sin(t * 3.14) * 160 + (2300 - POND.y - 40) * t * 0.3 }); } wobblePath(pts, 46, 'dirt'); })();
    // the lawn: a paved walk from the promenade up the hill (to the shrine on top), and one to the skate park
    wobblePath([{ x: 200, y: HILL.y }, { x: HILL.x + 110, y: HILL.y }], 60, 'paved');
    wobblePath([{ x: HILL.x - 110, y: HILL.y }, { x: HILL.x - 420, y: HILL.y }, { x: HILL.x - 560, y: HILL.y + 60 }], 60, 'paved');      // v0.99.84 the west stairs, on to the woods
    wobblePath([{ x: 312, y: 1800 }, { x: 700, y: 1810 }, { x: 1000, y: 1790 }, { x: DECK.x0, y: 1800 }], 56, 'paved');
    wobblePath([{ x: 1792, y: 1024 }, { x: 1792, y: DECK.y0 }], 70, 'paved');
    // TREE CLUSTERS (P6): natural groups of 3-6 at the edges of the woods + lawn, never on the main lawn
    function cluster(cx0, cy0, n, spread, pineP) {
      var put = 0;
      for (var t = 0; t < n * 6 && put < n; t++) {
        var a = R() * 6.28, rr = Math.sqrt(R()) * spread, tx2 = cx0 + Math.cos(a) * rr, ty2 = cy0 + Math.sin(a) * rr;
        if (distToPaths(tx2, ty2) < 34 || !clearOf(tx2, ty2, 16, { objPad: 14 })) continue;
        tree(tx2, ty2, 0.85 + R() * 0.45, R() < pineP); put++;
      }
      return put;
    }
    var woodsBox = { x: -2000, y: 1080, w: 1440, h: 1440 }, made = 0;
    for (i = 0; i < 40 && made < 8; i++) {
      var ccx = woodsBox.x + R() * woodsBox.w, ccy = woodsBox.y + R() * woodsBox.h;
      if (distToPaths(ccx, ccy) < 80 || Math.hypot(ccx - POND.x, ccy - POND.y) < POND.r + 120) continue;
      if (cluster(ccx, ccy, 3 + Math.floor(R() * 4), 90, 0.45)) made++;
    }
    [[-420, 1180], [-400, 2420], [880, 2420], [880, 1200], [600, 2200]].forEach(function (c) { cluster(c[0], c[1], 3 + Math.floor(R() * 2), 70, 0.15); });
    // the terraces' flower gardens: bushes along the walls, benches on the top looking out
    for (i = 0; i < 18; i++) { var ha = i / 18 * 6.283 + 0.17, hr = i % 2 ? 300 : 176; if (Math.abs(Math.sin(ha)) * hr > 66) prop('bush', HILL.x + Math.cos(ha) * hr, HILL.y + Math.sin(ha) * hr, ha); }
    // park lamps along the main paths (P1), benches facing the path / the pond (P3), bins beside (P4)
    paths.forEach(function (Pth, n) {
      if (Pth.kind !== 'dirt' && Pth.kind !== 'paved') return;
      var acc = 0, L = Pth.pts;
      for (i = 1; i < L.length; i++) {
        var sx2 = L[i].x - L[i - 1].x, sy2 = L[i].y - L[i - 1].y, sl = Math.hypot(sx2, sy2);
        acc += sl;
        if (acc < 260) continue;
        acc = 0;
        var nx = -sy2 / sl, ny = sx2 / sl, side = (i & 1) ? 1 : -1, lx = L[i].x + nx * side * (Pth.w / 2 + 18), ly = L[i].y + ny * side * (Pth.w / 2 + 18);
        if (clearOf(lx, ly, 12)) prop('lamp', lx, ly, Math.atan2(-ny * side, -nx * side));
        var bx3 = L[i].x - nx * side * (Pth.w / 2 + 26), by3 = L[i].y - ny * side * (Pth.w / 2 + 26);
        if (R() < 0.5 && clearOf(bx3, by3, 24)) {
          prop('bench', bx3, by3, Math.atan2(nx * side, -ny * side));
          if (R() < 0.6 && clearOf(bx3 + sx2 / sl * 36, by3 + sy2 / sl * 36, 10)) prop('bin', bx3 + sx2 / sl * 36, by3 + sy2 / sl * 36, 0);
          loot.pots.push({ x: bx3 - nx * side * 30, y: by3 - ny * side * 30, why: 'picnic' });
        }
      }
    });
    // bushes at the woods' cluster edges
    for (i = 0, k = 0; i < 80 && k < 10; i++) { var bx4 = woodsBox.x + R() * woodsBox.w, by4 = woodsBox.y + R() * woodsBox.h; if (distToPaths(bx4, by4) > 50 && clearOf(bx4, by4, 18)) { prop('bush', bx4, by4, R() * 6.28); k++; } }
    // the promenade: lamps both sides, benches facing it, the way south to the portal
    for (y = 1120; y < 2300; y += 256) {
      if (MS.flat(256 - 74, y, 14)) prop('lamp', 256 - 74, y, 0);
      if (MS.flat(256 + 74, y + 128, 14)) prop('lamp', 256 + 74, y + 128, Math.PI);
      if ((y / 256 | 0) % 2 === 0 && clearOf(256 + 100, y + 60, 22)) { prop('bench', 256 + 100, y + 60, -Math.PI / 2); }
    }
    // the skate park: ledges + rails on the deck, floodlights, spectator benches (S5: the bowl)
    obj('ledge', 2150 - 48, 1820 - 14, 96, 28, 0.45 / FH, { horiz: true });
    obj('ledge', 1300 - 14, 1900 - 48, 28, 96, 0.45 / FH, { horiz: false });
    obj('rail', 1750 - 55, 1850 - 5, 110, 10, 0.5 / FH, { horiz: true });
    obj('rail', 2330 - 5, 1820 - 55, 10, 110, 0.5 / FH, { horiz: false });
    [[DECK.x0 + 30, DECK.y0 + 30], [DECK.x1 - 30, DECK.y0 + 30], [DECK.x0 + 30, DECK.y1 - 30], [DECK.x1 - 30, DECK.y1 - 30]].forEach(function (c) { prop('flood', c[0], c[1], Math.atan2(1800 - c[1], 1800 - c[0]) - Math.PI / 2); });
    [1500, 1800, 2100].forEach(function (yy) { prop('bench', DECK.x0 - 40, yy, Math.PI / 2); });
    prop('bin', DECK.x0 - 40, 1650, 0);
    loot.chests.push({ x: 1800, y: 1300, why: 'deck' }); loot.chests.push({ x: 1700, y: 2350, why: 'deck' });
    loot.pots.push({ x: DECK.x0 - 60, y: 1560, why: 'deck' }); loot.pots.push({ x: DECK.x0 - 60, y: 2000, why: 'deck' });
    // park clearings for chests (open, visible)
    [[-1700, 1350], [-900, 1500], [-1700, 2350], [500, 1350], [700, 2350], [-380, 1500]].forEach(function (c) { loot.chests.push({ x: c[0], y: c[1], why: 'park' }); });

    // ---- 6. THE STREETS' FURNITURE (P1, P2, P3, P4, P6) ------------------------------
    streets.forEach(function (s) {
      if (s.kind === 'ped' || s.kind === 'site' || s.kind === 'promenade') return;
      var hw = s.w / 2, L = s.v ? s.y1 - s.y0 : s.x1 - s.x0, a0 = s.v ? s.y0 : s.x0;
      for (var t = 112; t < L; t += 224) {
        for (var sd = -1; sd <= 1; sd += 2) {
          var along = a0 + t + (sd > 0 ? 112 : 0);
          if (along > a0 + L - 40) continue;
          var off = sd * (hw - 10), lx = s.v ? s.x0 + off : along, ly = s.v ? along : s.y0 + off;
          if (crossNear(lx, ly, 70)) continue;
          if (lx < X0 + 30 || ly < X0 + 30 || lx > X1 - 30 || ly > X1 - 30) continue;
          var yaw = s.v ? (sd < 0 ? 0 : Math.PI) : (sd < 0 ? Math.PI / 2 : -Math.PI / 2);
          if (clearOf(lx, ly, 10, { laneOk: true, flatOk: true })) prop('lamp', lx, ly, yaw);
        }
      }
      // MAIN STREET's median: double lamps + street trees in a steady rhythm
      if (s.kind === 'avenue') for (var m = s.y0 + 64; m < s.y1 - 40; m += 128) {
        if (crossNear(s.x0, m, 90) || Math.abs(m - MS.PORTALS[0].y) < 190) continue;
        if ((m - s.y0) % 256 === 64) { prop('lamp', s.x0, m, 0); prop('lamp', s.x0, m, Math.PI, { twin: true }); }
        else tree(s.x0, m, 0.7);
      }
      // bus stops on the avenue + Market Street: a bench facing the road and a bin
      if (s.kind === 'avenue' || s.kind === 'market') for (var b2 = 400; b2 < L - 200; b2 += 768) {
        var bsd = (b2 / 768 | 0) % 2 ? 1 : -1, boff = bsd * (hw - 12), bx5 = s.v ? s.x0 + boff : a0 + b2, by5 = s.v ? a0 + b2 : s.y0 + boff;
        if (crossNear(bx5, by5, 90) || !clearOf(bx5, by5, 22, { laneOk: true, flatOk: true })) continue;
        var byaw = s.v ? (bsd < 0 ? Math.PI / 2 : -Math.PI / 2) : (bsd < 0 ? Math.PI : 0);
        prop('bench', bx5, by5, byaw);
        var bin2x = s.v ? bx5 : bx5 + 40, bin2y = s.v ? by5 + 40 : by5;
        if (clearOf(bin2x, bin2y, 10, { laneOk: true, flatOk: true })) prop('bin', bin2x, bin2y, 0);
      }
      // MARKET STREET's shopfronts: planters by the doors
      if (s.kind === 'market') for (var p3 = 96; p3 < L - 60; p3 += 192) for (var sd3 = -1; sd3 <= 1; sd3 += 2) {
        var pxp = a0 + p3 + (sd3 > 0 ? 96 : 0), pyp = s.y0 + sd3 * (hw - 6);
        if (!crossNear(pxp, pyp, 80) && clearOf(pxp, pyp, 16, { laneOk: true, flatOk: true })) prop('planter', pxp, pyp, 0);
      }
    });
    // hydrants: one corner of about half the junctions (P2)
    junctions().forEach(function (J) {
      if (R() > 0.55) return;
      var hx = J.x + (R() < 0.5 ? -1 : 1) * (J.hv - 10), hy = J.y + (R() < 0.5 ? -1 : 1) * (J.hh + 40);
      if (clearOf(hx, hy, 10, { laneOk: true, flatOk: true })) prop('hydrant', hx, hy, 0);
    });
    // a jump pad by the tallest building of about half the city chunks (to the rooftops)
    for (var cy2 = -4; cy2 <= 1; cy2++) for (var cx2 = -4; cx2 <= 1; cx2++) {
      if (!CITY[MS.section(cx2, cy2)] || H(cx2 + (D.seed | 0), cy2, 77) > 0.5) continue;
      var best = null;
      bldgs.forEach(function (bb) { if (Math.floor((bb.x + bb.w / 2) / C) === cx2 && Math.floor((bb.y + bb.h / 2) / C) === cy2 && bb._fl >= 2 && (!best || bb._fl > best._fl)) best = bb; });
      if (!best) continue;
      var cands = [[best.x + best.w / 2, best.y + best.h + 30], [best.x + best.w / 2, best.y - 30], [best.x - 30, best.y + best.h / 2], [best.x + best.w + 30, best.y + best.h / 2]];
      for (k = 0; k < 4; k++) if (clearOf(cands[k][0], cands[k][1], 26, { laneOk: false, flatOk: true })) { jump[cx2 + ',' + cy2] = { x: cands[k][0], y: cands[k][1] }; break; }
    }
    // more chests in the open (P9): clearings in the park, the site and the lot
    [['woods', 4], ['lawn', 3], ['site', 4], ['lot', 2], ['skate', 1]].forEach(function (w) {
      for (var t = 0, put = 0; t < 120 && put < w[1]; t++) {
        var qx = X0 + R() * (X1 - X0), qy = X0 + R() * (X1 - X0);
        if (MS.district(qx, qy) !== w[0] || distToPaths(qx, qy) < 40 || streetAt(qx, qy, 30)) continue;
        if (loot.chests.some(function (c) { return Math.hypot(c.x - qx, c.y - qy) < 300; })) continue;
        if (clearOf(qx, qy, 40, { objPad: 16 })) { loot.chests.push({ x: qx, y: qy, why: 'clearing' }); put++; }
      }
    });
    // every loot spot must be clear (P9) - checked again when the run deals the loot
    loot.pots = loot.pots.filter(function (p) { return !inLane(p.x, p.y, 14) && clearOf(p.x, p.y, 13, { laneOk: true, objPad: 6, bPad: 2 }); });
    loot.chests = loot.chests.filter(function (p) { return clearOf(p.x, p.y, 26, { laneOk: true, objPad: 12, arenaOk: true }); });
    MS.built = D.seed;
  };
  function crossNear(x, y, r) {
    return junctions().some(function (J) { return Math.abs(J.x - x) < J.hv + r && Math.abs(J.y - y) < J.hh + r; });
  }
  var _junc = null, _juncSeed = null;
  function junctions() {
    if (_junc && _juncSeed === streets) return _junc;
    var out = [];
    streets.forEach(function (a) {
      if (!a.v) return;
      streets.forEach(function (b) {
        if (b.v) return;
        if (a.x0 >= b.x0 - 1 && a.x0 <= b.x1 + 1 && b.y0 >= a.y0 - 1 && b.y0 <= a.y1 + 1) out.push({ x: a.x0, y: b.y0, hv: a.w / 2, hh: b.w / 2, a: a, b: b });
      });
    });
    _junc = out; _juncSeed = streets;
    return out;
  }
  MS.junctions = function () { return junctions(); };

  // ======================= SOLIDS (per chunk) ======================================
  MS.solids = function (cx, cy) {
    var out = [], x0 = cx * C, y0 = cy * C;
    if (MS.section(cx, cy) === 'border') {
      // beyond the quarantine field: NOTHING (Mark: "just nothing, like faded,
      // fogged, so we don't have to waste resources") - only the invisible stop
      out.push({ x: x0, y: y0, w: C, h: C, _fl: 12, kind: 'barrier', border: true });
      return out;
    }
    function mine(o) { var mx = o.x + o.w / 2, my = o.y + o.h / 2; return mx >= x0 && mx < x0 + C && my >= y0 && my < y0 + C; }
    bldgs.forEach(function (b) { if (mine(b)) out.push(b); });
    objs.forEach(function (o) { if (mine(o)) out.push(o); });
    ponds.forEach(function (pd) {
      if (Math.floor(pd.x / C) !== cx || Math.floor(pd.y / C) !== cy) return;
      if (PC3.Water && PC3.Water.wade(pd)) return;                         // v0.99.63 you wade into it
      var hs = pd.r * 0.78;
      out.push({ x: pd.x - hs, y: pd.y - hs, w: hs * 2, h: hs * 2, _fl: 0, kind: 'water', pond: pd });
    });
    return out;
  };
  MS.propsIn = function (cx, cy) {
    var x0 = cx * C, y0 = cy * C;
    return props.filter(function (p) { return p.x >= x0 && p.x < x0 + C && p.y >= y0 && p.y < y0 + C; });
  };
  MS.padAt = function (cx, cy) { return jump[cx + ',' + cy] || null; };

  // ======================= PAINT (daylight, world-keyed) ================================
  var PAL = {
    walk: '#c8cbd3', walkSeam: '#b5b9c2', block: '#b7b3ab', blockSeam: '#a6a29a', curb: '#e4e6ea',
    asphalt: '#5f6372', asph1: '#585c6a', asph2: '#686c7a', dash: '#f2d14a', zebra: 'rgba(255,255,255,0.78)',
    ped: '#c49a7e', pedSeam: '#ad8569', median: '#7fb85a',
    pave: ['#d8c7a8', '#cdbb9c', '#e0d2b6'], grout: '#a8957a', ring: '#b89f7c', court: '#e6dbc4',
    grass: '#6fae48', grass2: '#64a142', dirt: '#b48a5a', dirtEdge: '#8f6a42', paved: '#d9d2c2', pavedEdge: '#b9b1a0',
    gravel: '#a89c88', gravel2: '#9a8e7a', gravel3: '#b8ad99', concrete: '#c9c7c0', joint: '#b0aea6', track: '#968a76',
    deck: '#cdd0d4', deckJoint: '#b7bac0', bowl: '#9fb3c8', coping: '#e8e8ea', park: '#5e6271', bay: 'rgba(255,255,255,0.7)',
    water: '#4fa3d8', water2: '#3a86c0', shore: '#c9b078', hedgeSoil: '#5a8a3a',
  };
  function speckle(g, x0, y0, w, h, step, salt, dens, col, sz) {
    g.fillStyle = col;
    var sx = Math.floor(x0 / step) * step, sy = Math.floor(y0 / step) * step;
    for (var y = sy; y < y0 + h; y += step) for (var x = sx; x < x0 + w; x += step) {
      var r = H(x >> 2, y >> 2, salt);
      if (r < dens) g.fillRect(x + ((r * 97) | 0) % step, y + ((r * 53) | 0) % step, sz, sz);
    }
  }
  function slabs(g, x0, y0, w, h, sz, cols, grout, salt) {
    var sx = Math.floor(x0 / sz) * sz, sy = Math.floor(y0 / sz) * sz;
    for (var y = sy; y < y0 + h; y += sz) for (var x = sx; x < x0 + w; x += sz) {
      g.fillStyle = cols[(H(x / sz | 0, y / sz | 0, salt) * cols.length) | 0];
      g.fillRect(x, y, sz, sz);
    }
    g.fillStyle = grout;
    for (y = sy; y < y0 + h; y += sz) g.fillRect(x0, y, w, 1);
    for (x = sx; x < x0 + w; x += sz) g.fillRect(x, y0, 1, h);
  }
  var _roofCv = null, _roofG = null;
  // v0.99.84 which wall is where (mapkit3d makeCliffs paints it in courses): packed earth in the DIG (behind its timber)
  var EARTH = { CLIFF: ['#9c7446', '#8e693e', '#ab8252'], HI: '#c79f68', SEAM: '#5c4126', LIP: ['#a89c88', '#9a8e7a'], TIP: '#6b604e' };
  var RCC = { CLIFF_MIN: -9, cliffAt: function (x, y) {
    if (inRect(x, y, DIG, 6)) { if ((Math.abs(y - DIG.ra.y) < DIG.ra.hw - 4 && x < DIG.x + DIG.ra.len) || (Math.abs(y - DIG.rb.y) < DIG.rb.hw - 4 && x > DIG.ix + DIG.iw - DIG.rb.len && x < DIG.ix + DIG.iw + 4)) return null; return EARTH; }
    return null;                                       // the hill's walls are built (MS.extras)
  } }, _cliffs = null;
  function cliffs(g, wx, wy) { if (!_cliffs && PC3.makeCliffs) _cliffs = PC3.makeCliffs(MS, RCC); if (_cliffs) _cliffs(g, wx, wy); }
  // v0.99.84 BUILT WALLS (district3d hands them to the scene): cut stone round the hill's terraces with real
  // steps up both sides, and timber shoring with steel posts holding back the DIG
  MS.extras = function (sc) {
    if (!PC3.Soup) return [];
    var S = new PC3.Soup(), U = 32, i, r;
    function bx(x, y, w, d, y0, h, col, yaw) { S.box(w / U, h, d / U, col, [x / U, y0 + h / 2, -y / U], yaw === undefined ? undefined : [0, yaw, 0]); }
    var STN = ['#bdb6a6', '#afa797', '#c9c2b3', '#b6ad9b'], CAP = '#e4ddcd', CAP2 = '#d6cebc';
    HILL.steps.forEach(function (sr, si) {
      var lo = HILL.d * si, n = Math.round(6.2832 * sr / 46), da = 6.2832 / n, cw = 2 * (sr + 18) * Math.tan(da / 2);
      for (i = 0; i < n; i++) for (r = 0; r < 2; r++) {                                      // two courses of blocks, staggered
        var a = (i + (r ? 0.5 : 0)) * da; if (Math.abs(Math.sin(a)) * sr < HILL.st.hw + 24) continue;
        bx(HILL.x + Math.cos(a) * (sr + 8), HILL.y + Math.sin(a) * (sr + 8), cw - 2.5, 20, lo - 0.25 + r * 0.86, r ? 0.86 : 0.84, STN[(H(i, r, 101 + si) * 4) | 0], a + Math.PI / 2);
      }
      for (i = 0; i < n; i++) { a = (i + 0.25) * da; if (Math.abs(Math.sin(a)) * sr < HILL.st.hw + 26) continue; bx(HILL.x + Math.cos(a) * (sr - 1), HILL.y + Math.sin(a) * (sr - 1), cw - 1, 44, lo + HILL.d - 0.05, 0.17, i % 2 ? CAP : CAP2, a + Math.PI / 2); }
    });
    var T = HILL.st, nS = 14, run = T.r1 - T.r0, top = HILL.d * HILL.steps.length;
    for (var sd = -1; sd <= 1; sd += 2) for (i = 0; i < nS; i++) {
      var xa = T.r1 - run * i / nS, xb = T.r1 - run * (i + 1) / nS, hT = top * (i + 0.6) / nS, cx = HILL.x + sd * (xa + xb) / 2;
      bx(cx, HILL.y, xa - xb, T.hw * 2 - 4, -0.2, hT + 0.2, i % 2 ? '#d8d1c1' : '#cbc3b1'); bx(HILL.x + sd * (xa - 1.5), HILL.y, 3, T.hw * 2 - 4, hT - 0.02, 0.05, '#f0eadc');
      for (var sy = -1; sy <= 1; sy += 2) { bx(cx, HILL.y + sy * (T.hw + 7), xa - xb - 1, 16, -0.2, top * (i + 1) / nS + 0.5, STN[(i + (sy > 0 ? 1 : 3)) % 4]); bx(cx, HILL.y + sy * (T.hw + 7), xa - xb, 20, top * (i + 1) / nS + 0.3, 0.1, CAP); }
    }
    // the DIG: boards, posts and a cap beam along every wall (nothing across a ramp)
    var WD = ['#a87a45', '#9a6d3b', '#b5864e', '#8f6435'];
    [[DIG.x, DIG.y, DIG.w, DIG.h, 0, 'w', DIG.ra], [DIG.ix, DIG.iy, DIG.iw, DIG.ih, -DIG.d, 'e', DIG.rb]].forEach(function (L, li) {
      var x0 = L[0], y0 = L[1], x1 = x0 + L[2], y1 = y0 + L[3], hi = L[4], lo = hi - DIG.d, off = DIG.e + 1;
      [['n', x0, x1], ['s', x0, x1], ['w', y0, y1], ['e', y0, y1]].forEach(function (sd2, sn) {
        var hz = sn < 2, from = sd2[1] + off, to = sd2[2] - off, at = sn === 0 ? y0 + off : sn === 1 ? y1 - off : sn === 2 ? x0 + off : x1 - off, dir = sn % 2 ? -1 : 1, q, w2, m;
        function gap(p, pad) { return sd2[0] === L[5] && Math.abs(p - L[6].y) < L[6].hw + pad; }
        for (q = from; q < to; q += 15) { w2 = Math.min(15, to - q); m = q + w2 / 2; if (gap(m, 6)) continue; var up = 0.1 + H(q | 0, sn + li * 7, 103) * 0.14; if (hz) bx(m, at, w2 - 1.2, 4, lo - 0.1, DIG.d + up, WD[(H(q | 0, sn, 104) * 4) | 0]); else bx(at, m, 4, w2 - 1.2, lo - 0.1, DIG.d + up, WD[(H(q | 0, sn, 104) * 4) | 0]); }
        for (q = from + 24; q < to; q += 96) { if (gap(q, 10)) continue; if (hz) bx(q, at + dir * 5, 8, 7, lo - 0.1, DIG.d + 0.5, '#5d6480'); else bx(at + dir * 5, q, 7, 8, lo - 0.1, DIG.d + 0.5, '#5d6480'); }
        var parts = sd2[0] === L[5] ? [[from, L[6].y - L[6].hw - 6], [L[6].y + L[6].hw + 6, to]] : [[from, to]];
        parts.forEach(function (P) { var c = (P[0] + P[1]) / 2, ln = P[1] - P[0]; if (hz) { bx(c, at - dir * 8, ln + 30, 24, hi - 0.04, 0.12, '#7d5a34'); bx(c, at + dir * 4, ln, 5, lo + 0.75, 0.16, '#6d7190'); } else { bx(at - dir * 8, c, 24, ln, hi - 0.04, 0.12, '#7d5a34'); bx(at + dir * 4, c, 5, ln, lo + 0.75, 0.16, '#6d7190'); } });
      });
    });
    var M = PC3.gfx && PC3.gfx.models && PC3.gfx.models.mats;
    return [S.mesh('streetWalls', M ? M.lit : null)];
  };
  // two bake steps (one per frame): the ground, then the rooftops (part 'roofs')
  MS.paint = function (g, cx, cy, part) {
    var wx = cx * C, wy = cy * C, sec = MS.section(cx, cy), i, k, x, y;
    if (part === 'roofs') return sec === 'border' ? [] : paintRoofs(g, cx, cy, sec);
    g.save(); g.translate(-wx, -wy);
    g.imageSmoothingEnabled = false;
    // ---- 1. the ground of each district under this chunk ----
    if (sec === 'border') {
      // beyond the field: the ground fades into the fog colour within a few units
      var sky = PC3.scene ? PC3.scene.clearColor : { r: 0.6, g: 0.8, b: 0.95 }, fog = 'rgb(' + ((sky.r * 255) | 0) + ',' + ((sky.g * 255) | 0) + ',' + ((sky.b * 255) | 0) + ')';
      g.fillStyle = fog; g.fillRect(wx, wy, C, C);
      [[X0, 'x', -1], [X1, 'x', 1], [X0, 'y', -1], [X1, 'y', 1]].forEach(function (e) {
        var edge = e[0], ax = e[1], dir = e[2], lo = ax === 'x' ? wx : wy, hi = lo + C;
        if (dir < 0 ? !(edge > lo - 260 && edge <= hi + 1) : !(edge >= lo - 1 && edge < hi + 260)) return;
        var gr = ax === 'x' ? g.createLinearGradient(edge, 0, edge + dir * 260, 0) : g.createLinearGradient(0, edge, 0, edge + dir * 260);
        gr.addColorStop(0, 'rgba(176,182,196,0.85)'); gr.addColorStop(1, fog);
        g.fillStyle = gr;
        if (ax === 'x') g.fillRect(dir < 0 ? edge - 260 : edge, wy, 260, C); else g.fillRect(wx, dir < 0 ? edge - 260 : edge, C, 260);
      });
      g.restore();
      return [];
    } else if (CITY[sec]) {
      slabs(g, wx, wy, C, C, 64, [PAL.block, '#bbb7af', '#b2aea6'], PAL.blockSeam, 11);
    } else if (sec === 'square') {
      slabs(g, wx, wy, C, C, 32, PAL.pave, PAL.grout, 12);
    } else if (sec === 'site' || sec === 'lot') {
      g.fillStyle = PAL.gravel; g.fillRect(wx, wy, C, C);
      speckle(g, wx, wy, C, C, 4, 21, 0.22, PAL.gravel2, 2); speckle(g, wx, wy, C, C, 4, 22, 0.12, PAL.gravel3, 1);
    } else {
      g.fillStyle = PAL.grass; g.fillRect(wx, wy, C, C);
      for (i = 0; i < 22; i++) { var gx = wx + H(cx, cy, 10 + i) * C, gy = wy + H(cx, cy, 40 + i) * C; g.fillStyle = H(cx, cy, 90 + i) < 0.5 ? 'rgba(255,255,220,0.07)' : 'rgba(20,60,20,0.08)'; g.beginPath(); g.arc(gx, gy, 20 + H(cx, cy, 70 + i) * 50, 0, 6.29); g.fill(); }
      for (i = 0; i < 220; i++) { g.fillStyle = i % 3 ? 'rgba(30,80,30,0.35)' : 'rgba(200,240,140,0.35)'; g.fillRect(wx + ((H(cx, cy, 1000 + i) * C) | 0), wy + ((H(cx, cy, 2000 + i) * C) | 0), 2, 4); }
    }
    var inBorder = sec === 'border';
    // ---- 2. city: pocket squares, car parks ----
    pockets.forEach(function (P) { if (!overl(P.r, wx, wy)) return; slabs(g, P.r.x, P.r.y, P.r.w, P.r.h, 32, PAL.pave, PAL.grout, 13); if (!P.shrine) { g.fillStyle = PAL.hedgeSoil; g.beginPath(); g.arc(P.r.x + P.r.w / 2, P.r.y + P.r.h / 2, 30, 0, 6.29); g.fill(); } });
    parks.forEach(function (P) {
      if (!overl(P.r, wx, wy)) return;
      g.fillStyle = PAL.park; g.fillRect(P.r.x, P.r.y, P.r.w, P.r.h); speckle(g, P.r.x, P.r.y, P.r.w, P.r.h, 4, 31, 0.1, PAL.asph1, 1);
      g.fillStyle = PAL.bay;
      for (var bx = P.r.x + 14; bx < P.r.x + P.r.w - 20; bx += 34) { g.fillRect(bx, P.r.y + 10, 2, 46); g.fillRect(bx, P.r.y + P.r.h - 56, 2, 46); }
    });
    // ---- 4. the SQUARE's design: the fountain court, the ring, the two promenades ----
    if (sec === 'square' || nearDist(wx, wy, 'square')) {
      g.save(); g.beginPath(); g.rect(Math.max(wx, -512), Math.max(wy, -512), Math.min(wx + C, 1024) - Math.max(wx, -512), Math.min(wy + C, 1024) - Math.max(wy, -512)); g.clip();
      g.fillStyle = PAL.court; g.fillRect(256 - 96, -512, 192, 1536); g.fillRect(-512, 256 - 80, 1536, 160);
      g.strokeStyle = PAL.ring; g.lineWidth = 26; g.beginPath(); g.arc(256, 256, 470, 0, 6.29); g.stroke();
      g.fillStyle = PAL.court; g.beginPath(); g.arc(FOUNTAIN.x, FOUNTAIN.y, 210, 0, 6.29); g.fill();
      g.strokeStyle = PAL.ring; g.lineWidth = 10; g.beginPath(); g.arc(FOUNTAIN.x, FOUNTAIN.y, 210, 0, 6.29); g.stroke();
      g.lineWidth = 6; g.beginPath(); g.arc(256, 256, 120, 0, 6.29); g.stroke();            // the compass rose at the crossing
      for (k = 0; k < 8; k++) { var ca = k * Math.PI / 4; g.beginPath(); g.moveTo(256 + Math.cos(ca) * 40, 256 + Math.sin(ca) * 40); g.lineTo(256 + Math.cos(ca) * (k % 2 ? 80 : 112), 256 + Math.sin(ca) * (k % 2 ? 80 : 112)); g.stroke(); }
      for (k = 0; k < 8; k++) { var ta = (22.5 + k * 45) * Math.PI / 180; g.fillStyle = '#7a6448'; g.beginPath(); g.arc(256 + Math.cos(ta) * 470, 256 + Math.sin(ta) * 470, 30, 0, 6.29); g.fill(); g.fillStyle = PAL.hedgeSoil; g.beginPath(); g.arc(256 + Math.cos(ta) * 470, 256 + Math.sin(ta) * 470, 24, 0, 6.29); g.fill(); }
      g.restore();
    }
    // ---- 5. STREETS: sidewalks, asphalt, the median, kerbs, markings ----
    streets.forEach(function (s) {
      if (!bandOver(s, wx, wy)) return;
      var hw = s.w / 2, r = s.v ? { x: s.x0 - hw, y: s.y0, w: s.w, h: s.y1 - s.y0 } : { x: s.x0, y: s.y0 - hw, w: s.x1 - s.x0, h: s.w };
      if (s.kind === 'ped') { slabs(g, Math.max(r.x, wx), Math.max(r.y, wy), Math.min(r.x + r.w, wx + C) - Math.max(r.x, wx), Math.min(r.y + r.h, wy + C) - Math.max(r.y, wy), 16, [PAL.ped, '#c8a084', '#bf9579'], PAL.pedSeam, 14); return; }
      if (s.kind === 'promenade') { slabs(g, Math.max(r.x, wx), Math.max(r.y, wy), Math.min(r.x + r.w, wx + C) - Math.max(r.x, wx), Math.min(r.y + r.h, wy + C) - Math.max(r.y, wy), 28, [PAL.paved, '#e2dccd', '#d2cbba'], PAL.pavedEdge, 15); return; }
      if (s.kind === 'site') { g.fillStyle = PAL.track; g.fillRect(r.x, r.y, r.w, r.h); speckle(g, Math.max(r.x, wx), Math.max(r.y, wy), Math.min(r.x + r.w, wx + C) - Math.max(r.x, wx), Math.min(r.y + r.h, wy + C) - Math.max(r.y, wy), 4, 41, 0.25, '#8a7e6a', 2); return; }
      g.fillStyle = PAL.walk; g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle = PAL.walkSeam;
      if (s.v) { for (y = Math.max(r.y, wy) - (Math.max(r.y, wy) % 24); y < Math.min(r.y + r.h, wy + C); y += 24) { g.fillRect(r.x, y, s.side, 1); g.fillRect(r.x + r.w - s.side, y, s.side, 1); } }
      else { for (x = Math.max(r.x, wx) - (Math.max(r.x, wx) % 24); x < Math.min(r.x + r.w, wx + C); x += 24) { g.fillRect(x, r.y, 1, s.side); g.fillRect(x, r.y + r.h - s.side, 1, s.side); } }
      var a = s.v ? { x: r.x + s.side, y: r.y, w: r.w - s.side * 2, h: r.h } : { x: r.x, y: r.y + s.side, w: r.w, h: r.h - s.side * 2 };
      g.fillStyle = PAL.asphalt; g.fillRect(a.x, a.y, a.w, a.h);
      speckle(g, Math.max(a.x, wx), Math.max(a.y, wy), Math.min(a.x + a.w, wx + C) - Math.max(a.x, wx), Math.min(a.y + a.h, wy + C) - Math.max(a.y, wy), 4, 33, 0.1, PAL.asph1, 1);
      speckle(g, Math.max(a.x, wx), Math.max(a.y, wy), Math.min(a.x + a.w, wx + C) - Math.max(a.x, wx), Math.min(a.y + a.h, wy + C) - Math.max(a.y, wy), 4, 34, 0.06, PAL.asph2, 2);
      g.fillStyle = PAL.curb;
      if (s.v) { g.fillRect(a.x - 2, a.y, 2, a.h); g.fillRect(a.x + a.w, a.y, 2, a.h); } else { g.fillRect(a.x, a.y - 2, a.w, 2); g.fillRect(a.x, a.y + a.h, a.w, 2); }
      if (s.med) {
        g.fillStyle = PAL.curb; if (s.v) g.fillRect(s.x0 - s.med / 2 - 2, a.y, s.med + 4, a.h); else g.fillRect(a.x, s.y0 - s.med / 2 - 2, a.w, s.med + 4);
        g.fillStyle = PAL.median; if (s.v) g.fillRect(s.x0 - s.med / 2, a.y, s.med, a.h); else g.fillRect(a.x, s.y0 - s.med / 2, a.w, s.med);
      }
      // lane dashes (a centre line, or one per carriageway on the avenue)
      g.fillStyle = PAL.dash;
      var lines = s.med ? [-(s.med / 2 + (s.w / 2 - s.side - s.med / 2) / 2), (s.med / 2 + (s.w / 2 - s.side - s.med / 2) / 2)] : [0];
      lines.forEach(function (lo) {
        if (s.v) for (y = Math.floor(Math.max(r.y, wy) / 40) * 40; y < Math.min(r.y + r.h, wy + C); y += 40) { if (!crossNear(s.x0, y + 9, 6)) g.fillRect(s.x0 + lo - 2, y, 4, 18); }
        else for (x = Math.floor(Math.max(r.x, wx) / 40) * 40; x < Math.min(r.x + r.w, wx + C); x += 40) { if (!crossNear(x + 9, s.y0, 6)) g.fillRect(x, s.y0 + lo - 2, 18, 4); }
      });
    });
    // junctions: clear the crossing, zebra crossings on every approach (P: it is a real crossroads)
    junctions().forEach(function (J) {
      if (J.x + J.hv + 40 < wx || J.x - J.hv - 40 > wx + C || J.y + J.hh + 40 < wy || J.y - J.hh - 40 > wy + C) return;
      var av = J.hv - J.a.side, ah = J.hh - J.b.side;
      g.fillStyle = PAL.asphalt; g.fillRect(J.x - av, J.y - ah, av * 2, ah * 2);
      g.fillStyle = PAL.zebra;
      for (var z = -av + 6; z < av - 4; z += 12) { g.fillRect(J.x + z, J.y - ah - 20, 8, 14); g.fillRect(J.x + z, J.y + ah + 6, 8, 14); }
      for (z = -ah + 6; z < ah - 4; z += 12) { g.fillRect(J.x - av - 20, J.y + z, 14, 8); g.fillRect(J.x + av + 6, J.y + z, 14, 8); }
    });
    // ---- 6. THE SITE: pads, the rubble patch, the haul tracks ----
    if (overl({ x: DIG.x - 60, y: DIG.y - 60, w: DIG.w + 120, h: DIG.h + 120 }, wx, wy)) {        // v0.99.84 THE DIG: darker earth each level, bucket tooth marks, tyre tracks down the ramps
      g.fillStyle = 'rgba(120,92,58,0.45)'; g.fillRect(DIG.x - 34, DIG.y - 34, DIG.w + 68, DIG.h + 68);
      g.fillStyle = '#a8834f'; g.fillRect(DIG.x, DIG.y, DIG.w, DIG.h); speckle(g, Math.max(DIG.x, wx), Math.max(DIG.y, wy), Math.min(DIG.x + DIG.w, wx + C) - Math.max(DIG.x, wx), Math.min(DIG.y + DIG.h, wy + C) - Math.max(DIG.y, wy), 6, 57, 0.2, '#95723f', 3);
      g.fillStyle = '#8c6a3c'; g.fillRect(DIG.ix, DIG.iy, DIG.iw, DIG.ih); speckle(g, Math.max(DIG.ix, wx), Math.max(DIG.iy, wy), Math.max(0, Math.min(DIG.ix + DIG.iw, wx + C) - Math.max(DIG.ix, wx)), Math.max(0, Math.min(DIG.iy + DIG.ih, wy + C) - Math.max(DIG.iy, wy)), 6, 58, 0.22, '#785830', 3);
      g.fillStyle = 'rgba(70,46,22,0.28)';
      for (k = 0; k < 26; k++) { var bmx = DIG.x + 30 + H(k, 7, 91) * (DIG.w - 90), bmy = DIG.y + 24 + H(k, 8, 91) * (DIG.h - 60); for (i = 0; i < 4; i++) g.fillRect(bmx + i * 9, bmy, 4, 20 + H(k, 9, 91) * 12); }
      [[DIG.x - 90, DIG.ra.y, DIG.x + 330], [DIG.ix + 130, DIG.rb.y, DIG.x + DIG.w - 60]].forEach(function (T) { for (var tl = -1; tl <= 1; tl += 2) for (var tq = T[0]; tq < T[2]; tq += 9) { g.fillStyle = (tq / 9 | 0) % 2 ? 'rgba(74,50,26,0.55)' : 'rgba(98,70,38,0.45)'; g.fillRect(tq, T[1] + tl * 24 - 7, 6, 14); } });
    }
    pads.forEach(function (P) {
      if (!overl(P, wx, wy)) return;
      g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(P.x + 4, P.y + 6, P.w, P.h);
      g.fillStyle = PAL.concrete; g.fillRect(P.x, P.y, P.w, P.h);
      g.fillStyle = PAL.joint;
      for (x = P.x + 64; x < P.x + P.w; x += 64) g.fillRect(x, P.y, 2, P.h);
      for (y = P.y + 64; y < P.y + P.h; y += 64) g.fillRect(P.x, y, P.w, 2);
      speckle(g, Math.max(P.x, wx), Math.max(P.y, wy), Math.min(P.x + P.w, wx + C) - Math.max(P.x, wx), Math.min(P.y + P.h, wy + C) - Math.max(P.y, wy), 4, 51, 0.04, '#b4b2ab', 3);
      g.fillStyle = '#e8e6df'; g.fillRect(P.x, P.y, P.w, 3); g.fillRect(P.x, P.y, 3, P.h);
    });
    // v0.99.84 BIG FRANK's RING: an eight-sided mat painted on the lot (his arena when the portal takes you there)
    if (Math.abs(MS.ARENA.x - wx - 256) < 800 && Math.abs(MS.ARENA.y - wy - 256) < 800) {
      var oct = function (r) { g.beginPath(); for (var o8 = 0; o8 < 8; o8++) { var oa = (o8 + 0.5) / 8 * 6.2832; g.lineTo(MS.ARENA.x + Math.cos(oa) * r, MS.ARENA.y + Math.sin(oa) * r); } g.closePath(); };
      g.fillStyle = '#24468f'; oct(474); g.fill(); g.fillStyle = '#2f62c8'; oct(462); g.fill(); g.fillStyle = '#d5dae6'; oct(420); g.fill(); g.strokeStyle = '#e2283c'; g.lineWidth = 14; oct(404); g.stroke();
      g.strokeStyle = 'rgba(120,130,160,0.35)'; g.lineWidth = 2; for (k = -6; k <= 6; k++) { g.beginPath(); g.moveTo(MS.ARENA.x + k * 60, MS.ARENA.y - 380); g.lineTo(MS.ARENA.x + k * 60, MS.ARENA.y + 380); g.stroke(); }
      g.fillStyle = '#e2283c'; g.beginPath(); g.arc(MS.ARENA.x, MS.ARENA.y, 178, 0, 6.29); g.fill(); g.fillStyle = '#f7f4ef'; g.beginPath(); g.arc(MS.ARENA.x, MS.ARENA.y, 160, 0, 6.29); g.fill();
      // the badge: a hot dog in its bun with a mustard squiggle, his name round it
      g.lineCap = 'round'; g.strokeStyle = '#c98236'; g.lineWidth = 78; g.beginPath(); g.moveTo(MS.ARENA.x - 78, MS.ARENA.y - 4); g.lineTo(MS.ARENA.x + 78, MS.ARENA.y - 4); g.stroke(); g.strokeStyle = '#e8b464'; g.lineWidth = 62; g.stroke();
      g.strokeStyle = '#b5402c'; g.lineWidth = 34; g.beginPath(); g.moveTo(MS.ARENA.x - 98, MS.ARENA.y - 4); g.lineTo(MS.ARENA.x + 98, MS.ARENA.y - 4); g.stroke();
      g.strokeStyle = '#ffd23c'; g.lineWidth = 8; g.beginPath(); for (k = 0; k <= 12; k++) g.lineTo(MS.ARENA.x - 84 + k * 14, MS.ARENA.y - 4 + (k % 2 ? 8 : -8)); g.stroke();
      g.fillStyle = '#24468f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 46px sans-serif'; g.fillText('BIG', MS.ARENA.x, MS.ARENA.y - 88); g.fillText('FRANK', MS.ARENA.x, MS.ARENA.y + 88);
      for (k = 0; k < 8; k++) { var sa = k / 8 * 6.2832; g.fillStyle = k % 2 ? '#e2283c' : '#2f62c8'; g.beginPath(); for (i = 0; i < 10; i++) { var sr = i % 2 ? 13 : 30, st = i / 10 * 6.2832 - 1.571; g.lineTo(MS.ARENA.x + Math.cos(sa) * 290 + Math.cos(st) * sr, MS.ARENA.y + Math.sin(sa) * 290 + Math.sin(st) * sr); } g.closePath(); g.fill(); }
      g.lineCap = 'butt';
    }
    if (MS.rubble) {
      var RB = MS.rubble;
      if (RB.x + RB.rx > wx && RB.x - RB.rx < wx + C && RB.y + RB.ry > wy && RB.y - RB.ry < wy + C) {
        g.fillStyle = '#8c8272'; g.beginPath(); g.ellipse(RB.x, RB.y, RB.rx, RB.ry, 0.3, 0, 6.29); g.fill();
        for (k = 0; k < 90; k++) { g.fillStyle = k % 3 ? '#a39d92' : '#b5674a'; g.fillRect(RB.x + (H(k, 3, 61) - 0.5) * RB.rx * 1.7, RB.y + (H(k, 4, 61) - 0.5) * RB.ry * 1.7, 3 + (k % 4), 2 + (k % 3)); }
      }
    }
    // ---- 7. THE PARK: paths, the pond, the skate deck ----
    if (sec === 'woods' || sec === 'lawn' || sec === 'skate' || sec === 'square' || sec === 'lot') {
      g.lineCap = 'round'; g.lineJoin = 'round';
      paths.forEach(function (P) {
        for (var pass = 0; pass < 2; pass++) {
          g.strokeStyle = P.kind === 'dirt' ? (pass ? PAL.dirt : PAL.dirtEdge) : (pass ? PAL.paved : PAL.pavedEdge);
          g.lineWidth = P.w + (pass ? 0 : 10);
          g.beginPath(); g.moveTo(P.pts[0].x, P.pts[0].y);
          for (var j = 1; j < P.pts.length; j++) g.lineTo(P.pts[j].x, P.pts[j].y);
          g.stroke();
        }
      });
      ponds.forEach(function (pd) {
        g.fillStyle = PAL.shore; g.beginPath(); g.arc(pd.x, pd.y, pd.r + 14, 0, 6.29); g.fill();
        g.fillStyle = PAL.water; g.beginPath(); g.arc(pd.x, pd.y, pd.r, 0, 6.29); g.fill();
        g.fillStyle = PAL.water2; g.beginPath(); g.arc(pd.x + 8, pd.y + 10, pd.r * 0.7, 0, 6.29); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(pd.x - pd.r * 0.4, pd.y - pd.r * 0.45, pd.r * 0.3, 4);
      });
      // the skate deck: smooth concrete, joints, the bowl's paint + coping, graffiti
      if (overl({ x: DECK.x0, y: DECK.y0, w: DECK.x1 - DECK.x0, h: DECK.y1 - DECK.y0 }, wx, wy)) {
        g.fillStyle = '#a7aab0'; g.fillRect(DECK.x0 - 6, DECK.y0 - 6, DECK.x1 - DECK.x0 + 12, DECK.y1 - DECK.y0 + 12);
        g.fillStyle = PAL.deck; g.fillRect(DECK.x0, DECK.y0, DECK.x1 - DECK.x0, DECK.y1 - DECK.y0);
        g.fillStyle = PAL.deckJoint;
        for (x = DECK.x0 + 128; x < DECK.x1; x += 128) g.fillRect(x, DECK.y0, 2, DECK.y1 - DECK.y0);
        for (y = DECK.y0 + 128; y < DECK.y1; y += 128) g.fillRect(DECK.x0, y, DECK.x1 - DECK.x0, 2);
        g.fillStyle = PAL.bowl; g.beginPath(); g.arc(BOWL.x, BOWL.y, BOWL.r1, 0, 6.29); g.fill();
        g.fillStyle = '#8aa0b8'; g.beginPath(); g.arc(BOWL.x, BOWL.y, BOWL.r0 + 30, 0, 6.29); g.fill();
        g.strokeStyle = PAL.coping; g.lineWidth = 8; g.beginPath(); g.arc(BOWL.x, BOWL.y, BOWL.r1, 0, 6.29); g.stroke();
        g.fillStyle = '#b9bdc4'; g.fillRect(FUNBOX.x - FUNBOX.hx, FUNBOX.y - FUNBOX.hy, FUNBOX.hx * 2, FUNBOX.hy * 2);
        g.fillStyle = PAL.coping; g.fillRect(FUNBOX.x - FUNBOX.hx, FUNBOX.y - FUNBOX.hy, FUNBOX.hx * 2, 4); g.fillRect(FUNBOX.x - FUNBOX.hx, FUNBOX.y + FUNBOX.hy - 4, FUNBOX.hx * 2, 4);
        g.fillStyle = PAL.coping; g.fillRect(SPINE.x0, SPINE.y - 3, SPINE.x1 - SPINE.x0, 6);
        var TAG = ['#ff6fb5', '#35d0ff', '#f2c33c', '#a8e04a', '#b45ce8'];
        for (k = 0; k < 14; k++) {
          var tx = DECK.x0 + 60 + H(k, 1, 71) * (DECK.x1 - DECK.x0 - 120), ty = DECK.y0 + 60 + H(k, 2, 71) * (DECK.y1 - DECK.y0 - 120);
          if (Math.hypot(tx - BOWL.x, ty - BOWL.y) < BOWL.r1 + 30) continue;
          g.strokeStyle = TAG[k % 5]; g.lineWidth = 5; g.beginPath(); g.moveTo(tx, ty);
          for (var s2 = 1; s2 < 5; s2++) g.lineTo(tx + s2 * 14, ty + (H(k, s2, 72) - 0.5) * 30);
          g.stroke();
        }
      }
      // the hill: a lighter crown of grass (it reads as higher), a ring of flowers
      if (Math.hypot(HILL.x - (wx + 256), HILL.y - (wy + 256)) < HILL.r1 + 400) {
        // v0.99.84 TERRACE HILL: each terrace a lighter lawn, a flower bed along the top of every wall, stone treads on the stairs
        HILL.steps.forEach(function (sr, si) {
          g.fillStyle = si ? 'rgba(255,255,190,0.16)' : 'rgba(255,255,190,0.09)'; g.beginPath(); g.arc(HILL.x, HILL.y, sr, 0, 6.29); g.fill();
          g.strokeStyle = '#6a4a30'; g.lineWidth = 15; g.beginPath(); g.arc(HILL.x, HILL.y, sr - 38, 0, 6.29); g.stroke();
          for (k = 0; k < sr * 0.62; k++) { var fb = k / (sr * 0.62) * 6.2832, fq = sr - 38 + (H(k, si, 83) - 0.5) * 11; g.fillStyle = k % 4 === 0 ? '#4f9a3a' : ['#ff6fb5', '#f2e66a', '#ffffff', '#ff9d3b', '#b98cf0'][(H(k, si, 84) * 5) | 0]; g.fillRect(HILL.x + Math.cos(fb) * fq - 2, HILL.y + Math.sin(fb) * fq - 2, 5, 5); }
        });
        for (var sw = -1; sw <= 1; sw += 2) for (var tr = HILL.st.r0; tr < HILL.st.r1; tr += 11) {
          var tx0 = sw > 0 ? HILL.x + tr : HILL.x - tr - 11; g.fillStyle = '#cfc8b8'; g.fillRect(tx0, HILL.y - HILL.st.hw, 11, HILL.st.hw * 2); g.fillStyle = '#e8e2d4'; g.fillRect(sw > 0 ? tx0 : tx0 + 8, HILL.y - HILL.st.hw, 3, HILL.st.hw * 2); g.fillStyle = '#9a9282'; g.fillRect(sw > 0 ? tx0 + 8 : tx0, HILL.y - HILL.st.hw, 3, HILL.st.hw * 2);
        }
        for (k = 0; k < 60; k++) { var fa = H(k, 5, 81) * 6.29, fr = 40 + H(k, 6, 81) * 120; g.fillStyle = ['#ff6fb5', '#f2e66a', '#ffffff', '#ff9d3b'][k % 4]; g.fillRect(HILL.x + Math.cos(fa) * fr, HILL.y + Math.sin(fa) * fr, 4, 4); }
      }
    }
    if (sec === 'site' || sec === 'lawn' || sec === 'woods') cliffs(g, wx, wy);          // v0.99.84 dirt walls in the dig, garden walls on the hill
    // the hedge's soil line + the site fence's foot (painted under the models)
    objs.forEach(function (o) {
      if (!overl(o, wx, wy)) return;
      if (o.kind === 'hedgerow') { g.fillStyle = PAL.hedgeSoil; g.fillRect(o.x - 4, o.y - 4, o.w + 8, o.h + 8); }
      else if (o.kind === 'tree') { g.fillStyle = 'rgba(20,50,20,0.16)'; g.beginPath(); g.arc(o.x + o.w / 2 + 6, o.y + o.h / 2 + 8, 34 * (o.s || 1), 0, 6.29); g.fill(); }
      else if (o.kind === 'stall') { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(o.x - 6, o.y - 6, o.w + 12, o.h + 12); }
    });
    // ---- 8. BUILDINGS: a daylight shadow (the rooftops are the next bake step) ----
    var sol = MS.solids(cx, cy), blds = sol.filter(function (b) { return !b.kind; });
    blds.forEach(function (b) { g.fillStyle = 'rgba(20,24,40,0.22)'; g.fillRect(b.x + 6, b.y + 10, b.w + 4, b.h + 4); });
    g.restore();
    if (part === 'ground') return null;
    return paintRoofs(g, cx, cy, sec);
  };
  // the old rooftops (shared with the 2D painter), graded to daylight, building by building
  function paintRoofs(g, cx, cy, sec) {
    var wx = cx * C, wy = cy * C, blds = MS.solids(cx, cy).filter(function (b) { return !b.kind; });
    var rec = [];
    if (blds.length && PC.paintBuildingD1) {
      var ts = g.getTransform ? g.getTransform().a : 1, TW = Math.round(C * ts);
      if (!_roofCv || _roofCv.width !== TW) { _roofCv = document.createElement('canvas'); _roofCv.width = _roofCv.height = TW; _roofG = _roofCv.getContext('2d', { willReadFrequently: true }); }
      _roofG.setTransform(1, 0, 0, 1, 0, 0); _roofG.clearRect(0, 0, TW, TW); _roofG.setTransform(ts, 0, 0, ts, 0, 0); _roofG.imageSmoothingEnabled = false;
      blds.forEach(function (b, bi) {
        PC.paintBuildingD1(_roofG, b, bi, cx, cy, function (k2, x2, y2, extra) { var o = { k: k2, x: wx + x2, y: wy + y2, rot: 0 }; for (var f in extra) o[f] = extra[f]; rec.push(o); }, { noShadow: true });
      });
      _roofG.setTransform(1, 0, 0, 1, 0, 0);
      if (PC3.dayGrade) blds.forEach(function (b) {
        var rx = Math.max(0, Math.floor((b.x - wx - 4) * ts)), ry = Math.max(0, Math.floor((b.y - wy - 4) * ts));
        var rw = Math.min(TW - rx, Math.ceil((b.w + 8) * ts)), rh = Math.min(TW - ry, Math.ceil((b.h + 8) * ts));
        if (rw <= 0 || rh <= 0) return;
        var id = _roofG.getImageData(rx, ry, rw, rh);
        PC3.dayGrade(_roofG, rw, rh, id); _roofG.putImageData(id, rx, ry);
      });
      var tr = g.getTransform ? g.getTransform() : null;
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(_roofCv, 0, 0);
      if (tr) g.setTransform(tr);
    }
    // the props of this chunk (the rooftop gear the roof painter recorded, then ours)
    return rec.concat(sec === 'border' ? [] : MS.propsIn(cx, cy));
  }
  function overl(r, wx, wy) { return r.x < wx + C && r.x + r.w > wx && r.y < wy + C && r.y + r.h > wy; }
  function bandOver(s, wx, wy) {
    var hw = s.w / 2;
    return s.v ? (s.x0 + hw > wx && s.x0 - hw < wx + C && s.y1 > wy && s.y0 < wy + C) : (s.y0 + hw > wy && s.y0 - hw < wy + C && s.x1 > wx && s.x0 < wx + C);
  }
  function nearDist(wx, wy, id) { return MS.district(wx - 1, wy + 256) === id || MS.district(wx + C, wy + 256) === id || MS.district(wx + 256, wy - 1) === id || MS.district(wx + 256, wy + C) === id; }

  // ======================= LOOT (P9) ==========================================
  // the run deals pots + chests from the candidate spots, never inside a thing
  MS.dealLoot = function (run, nPots, nChests) {
    var R = Math.random, pots = {}, paid = [];
    function pick(list, n) {
      var a = list.slice(), out = [];
      while (a.length && out.length < n) { var i = Math.floor(R() * a.length); out.push(a[i]); a.splice(i, 1); }
      return out;
    }
    pick(loot.pots, nPots).forEach(function (p) {
      var k = Math.floor(p.x / C) + ',' + Math.floor(p.y / C);
      (pots[k] = pots[k] || []).push({ x: p.x, y: p.y, yaw: R() * 6 });
    });
    pick(loot.chests, nChests).forEach(function (p) { paid.push({ x: p.x, y: p.y, yaw: R() * 6, used: false }); });
    return { pots: pots, paid: paid };
  };

  // ======================= THE QUARANTINE FIELD (X1) ===================================
  var holo = null;
  function holoTexture(scene) {
    var W = 2048, Ht = 256, tex = new BABYLON.DynamicTexture('holoTex', { width: W, height: Ht }, scene, true);
    var g = tex.getContext();
    g.clearRect(0, 0, W, Ht);
    // a faint hex-grid field, brighter bands top + bottom
    var grd = g.createLinearGradient(0, 0, 0, Ht);
    grd.addColorStop(0, 'rgba(53,208,255,0.55)'); grd.addColorStop(0.12, 'rgba(53,208,255,0.12)'); grd.addColorStop(0.5, 'rgba(53,208,255,0.06)');
    grd.addColorStop(0.88, 'rgba(53,208,255,0.12)'); grd.addColorStop(1, 'rgba(53,208,255,0.6)');
    g.fillStyle = grd; g.fillRect(0, 0, W, Ht);
    g.strokeStyle = 'rgba(160,240,255,0.22)'; g.lineWidth = 2;
    for (var y = 0; y < Ht; y += 24) for (var x = (y / 24 % 2) * 21; x < W; x += 42) { g.beginPath(); for (var a = 0; a < 6; a++) { var an = a * Math.PI / 3; g.lineTo(x + Math.cos(an) * 12, y + Math.sin(an) * 12); } g.closePath(); g.stroke(); }
    // the messages (kid-friendly): measured, then spread evenly round the strip
    var MSG = ['QUARANTINE ZONE', 'PLEASE STAY INSIDE', 'SNACK CONTAINMENT FIELD', 'STAY SAFE, STAY INSIDE'];
    var fs = 64; g.font = 'bold ' + fs + 'px monospace';
    var tot = 0; MSG.forEach(function (m) { tot += g.measureText(m).width; });
    var gap = 110; fs = Math.floor(fs * Math.min(1, (W - gap * MSG.length) / tot)); g.font = 'bold ' + fs + 'px monospace';
    tot = 0; MSG.forEach(function (m) { tot += g.measureText(m).width; });
    gap = (W - tot) / MSG.length;
    g.textBaseline = 'middle'; g.textAlign = 'left';
    var xx = gap / 2;
    MSG.forEach(function (m) {
      var mw = g.measureText(m).width;
      g.fillStyle = 'rgba(10,40,70,0.55)'; g.fillText(m, xx + 3, Ht / 2 + 3);
      g.fillStyle = 'rgba(220,250,255,0.95)'; g.fillText(m, xx, Ht / 2);
      var wx2 = xx + mw + gap / 2;                                  // a little warning sign between messages
      g.fillStyle = 'rgba(242,195,60,0.95)'; g.beginPath(); g.moveTo(wx2, Ht / 2 - 24); g.lineTo(wx2 + 22, Ht / 2 + 16); g.lineTo(wx2 - 22, Ht / 2 + 16); g.closePath(); g.fill();
      g.fillStyle = '#191627'; g.fillRect(wx2 - 3, Ht / 2 - 10, 6, 14); g.fillRect(wx2 - 3, Ht / 2 + 7, 6, 5);
      xx += mw + gap;
    });
    tex.update(true);
    tex.hasAlpha = true;
    tex.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
    return tex;
  }
  MS.barrier = function (show) {
    var sc = PC3.scene;
    if (!sc) return;
    if (!holo && show) {
      var tex = holoTexture(sc), mat = new BABYLON.StandardMaterial('holoMat', sc);
      mat.diffuseTexture = tex; mat.emissiveTexture = tex; mat.opacityTexture = tex; mat.disableLighting = true;
      mat.backFaceCulling = false; mat.useAlphaFromDiffuseTexture = true; mat.alpha = 0.9; mat.disableDepthWrite = true;
      var HT = 7.2, U = 32, len = (X1 - X0) / U, mid = (X0 + X1) / 2 / U, meshes = [];
      [[mid, -X0 / U, 0], [mid, -X1 / U, Math.PI], [X0 / U, -(X0 + X1) / 2 / U, -Math.PI / 2], [X1 / U, -(X0 + X1) / 2 / U, Math.PI / 2]].forEach(function (e, i) {   // each wall's readable side faces IN
        var m = BABYLON.MeshBuilder.CreatePlane('holo' + i, { width: len, height: HT, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, sc);
        m.position.set(e[0], HT / 2, e[1]); m.rotation.y = e[2]; m.material = mat; m.isPickable = false; m.alphaIndex = 1000;
        m.renderingGroupId = 1;
        meshes.push(m);
      });
      tex.uScale = len / (HT * 8);                 // the strip's aspect: 2048 x 256 = 8 : 1
      holo = { meshes: meshes, tex: tex, mat: mat, t: 0 };
      sc.onBeforeRenderObservable.add(function () {
        if (!holo.meshes[0].isEnabled()) return;
        var dt = Math.min(0.05, sc.getEngine().getDeltaTime() / 1000);
        holo.t += dt; tex.uOffset = (tex.uOffset + dt * 0.012) % 1;
        mat.alpha = 0.78 + Math.sin(holo.t * 2.3) * 0.07 + (Math.sin(holo.t * 31) > 0.97 ? 0.15 : 0);
      });
    }
    if (holo) holo.meshes.forEach(function (m) { m.setEnabled(!!show); });
    // the field's posts (static thin instances), every 8 units
    var S = PC3.gfx && PC3.gfx.models && PC3.gfx.models.set;
    if (S && S.holoPost) {
      S.holoPost.begin(); S.holoGlow.begin();
      if (show) for (var t = X0; t <= X1; t += 256) {
        [[t, X0], [t, X1], [X0, t], [X1, t]].forEach(function (p) { S.holoPost.add(p[0] / 32, 0, -p[1] / 32, 0, 0, 0, 1); S.holoGlow.add(p[0] / 32, 0, -p[1] / 32, 0, 0, 0, 1); });
      }
      S.holoPost.end(); S.holoGlow.end();
    }
  };
  // touching the field: a ripple and (now and then) a friendly reminder
  var _touchT = -99;
  MS.edgeReset = function () { _touchT = -99; };                         // tests: forget the last touch
  MS.edgeTouch = function (run) {
    var m = 40, x = run.px, y = run.py, near = x < X0 + m || x > X1 - m || y < X0 + m || y > X1 - m;
    if (!near || !holo || !holo.meshes[0].isEnabled()) return;           // v0.99.60 no field round an island (the sea is its edge)
    var now = PC3.now || 0;
    if (now - _touchT < 1.2) return;
    var ex = Math.max(X0, Math.min(X1, x)), ey = Math.max(X0, Math.min(X1, y));
    if (x < X0 + m) ex = X0; else if (x > X1 - m) ex = X1;
    if (y < X0 + m) ey = X0; else if (y > X1 - m) ey = X1;
    run.gfx.glow.burst(ex / 32, 1.4, -ey / 32, 0.6, 3.2, 0.5, PC3.GLOW.ring, PC3.COL.cyan);
    if (now - _touchT > 12) run.hud.toast('THE QUARANTINE FIELD KEEPS THE SNACKS IN. STAY INSIDE!', '#35d0ff');
    _touchT = now;
  };

  // ======================= THE MAP (minimap + MAP window) ==============================
  MS.paintMap = function (g, k, x0, y0) {
    var GR = { oldtown: '#4a5070', downtown: '#3d4560', market: '#52506a', square: '#8a7e66', site: '#7a6e5c', lot: '#7a6e5c', woods: '#355a3a', lawn: '#43704a', skate: '#43704a', border: '#0b0d18' };
    for (var cy = -4; cy <= 4; cy++) for (var cx = -4; cx <= 4; cx++) { g.fillStyle = GR[MS.section(cx, cy)]; g.fillRect((cx * C - x0) * k, (cy * C - y0) * k, C * k + 1, C * k + 1); }
    function R2(r, col) { g.fillStyle = col; g.fillRect((r.x - x0) * k, (r.y - y0) * k, Math.max(1, r.w * k), Math.max(1, r.h * k)); }
    pads.forEach(function (P) { R2(P, '#a8a49a'); });
    R2({ x: DECK.x0, y: DECK.y0, w: DECK.x1 - DECK.x0, h: DECK.y1 - DECK.y0 }, '#9a9ea6');
    R2(DIG, '#6e5232'); R2({ x: DIG.ix, y: DIG.iy, w: DIG.iw, h: DIG.ih }, '#4e3820'); R2({ x: DIG.x, y: DIG.ra.y - DIG.ra.hw, w: DIG.ra.len, h: DIG.ra.hw * 2 }, '#8a6a42');      // v0.99.84 the dig (darker = deeper)
    g.fillStyle = '#2f62c8'; g.beginPath(); g.arc((MS.ARENA.x - x0) * k, (MS.ARENA.y - y0) * k, 462 * k, 0, 6.29); g.fill(); g.fillStyle = '#d5dae6'; g.beginPath(); g.arc((MS.ARENA.x - x0) * k, (MS.ARENA.y - y0) * k, 415 * k, 0, 6.29); g.fill(); g.fillStyle = '#e2283c'; g.beginPath(); g.arc((MS.ARENA.x - x0) * k, (MS.ARENA.y - y0) * k, 170 * k, 0, 6.29); g.fill();
    streets.forEach(function (s) {
      var hw = s.w / 2, col = s.kind === 'ped' ? '#b0866a' : s.kind === 'promenade' ? '#c8c0ae' : s.kind === 'site' ? '#8a7e6a' : '#262838';
      R2(s.v ? { x: s.x0 - hw, y: s.y0, w: s.w, h: s.y1 - s.y0 } : { x: s.x0, y: s.y0 - hw, w: s.x1 - s.x0, h: s.w }, col);
    });
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    paths.forEach(function (P) { g.strokeStyle = P.kind === 'dirt' ? '#a07a4a' : '#c8c0ae'; g.lineWidth = Math.max(2, P.w * k); g.beginPath(); g.moveTo((P.pts[0].x - x0) * k, (P.pts[0].y - y0) * k); for (var j = 1; j < P.pts.length; j++) g.lineTo((P.pts[j].x - x0) * k, (P.pts[j].y - y0) * k); g.stroke(); });
    g.restore();
    ponds.forEach(function (pd) { g.fillStyle = '#3a86c0'; g.beginPath(); g.arc((pd.x - x0) * k, (pd.y - y0) * k, pd.r * k, 0, 6.29); g.fill(); });
    HILL.steps.forEach(function (sr) { g.fillStyle = 'rgba(205,220,255,0.24)'; g.beginPath(); g.arc((HILL.x - x0) * k, (HILL.y - y0) * k, sr * k, 0, 6.29); g.fill(); g.strokeStyle = '#c9c2b3'; g.lineWidth = 1; g.stroke(); });
    g.fillStyle = '#4a5a78'; g.beginPath(); g.arc((BOWL.x - x0) * k, (BOWL.y - y0) * k, BOWL.r1 * k, 0, 6.29); g.fill();
    bldgs.forEach(function (b) { var L = Math.min(86, 52 + b._fl * 6); R2(b, 'hsl(222, 22%, ' + L + '%)'); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect((b.x - x0) * k, (b.y + b.h - y0) * k, Math.max(1, b.w * k), Math.max(1, 24 * k)); });
    objs.forEach(function (o) {
      var col = { tree: '#1c3f20', stall: '#d96b4a', container: '#c9cdd6', crane: '#f2c33c', girder: '#d9622b', rubble: '#8a877d', ledge: '#dfe2e8', rail: '#dfe2e8', sitefence: '#5a5678', hedgerow: '#2a5a2a', frame: '#d9622b' }[o.kind];
      if (!col) return;
      if (o.kind === 'tree') { g.fillStyle = col; g.beginPath(); g.arc((o.x + o.w / 2 - x0) * k, (o.y + o.h / 2 - y0) * k, Math.max(1.5, 22 * k * (o.s || 1)), 0, 6.29); g.fill(); }
      else R2(o, col);
    });
    g.fillStyle = '#7fd4f4'; g.beginPath(); g.arc((FOUNTAIN.x - x0) * k, (FOUNTAIN.y - y0) * k, Math.max(2, 60 * k), 0, 6.29); g.fill();
    g.strokeStyle = '#35d0ff'; g.lineWidth = 2; g.strokeRect((X0 - x0) * k, (X0 - y0) * k, (X1 - X0) * k, (X1 - X0) * k);
  };
})();
