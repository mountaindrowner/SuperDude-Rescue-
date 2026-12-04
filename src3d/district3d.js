// district3d.js - MAIN STREET as a bounded district with SECTIONS (v0.88.0,
// the Megabonk homage: big open maps with sections, slopes and shrines).
// 9 x 9 chunks (4608 px, 144 units), ringed by a wall of tall buildings:
//   DOWNTOWN (centre)        the dense street grid, as before
//   THE CONSTRUCTION YARD    north: scaffold platforms with RAMPS up to them
//   GREEN BELT PARK          south: no buildings - wide open space, trees
//   MARKET PLAZA             west: open plazas, no buildings
//   OLD TOWN                 east: the same streets, buildings spaced out
// It plugs into the 2D painter + collision through PC.chunkSolids (the same
// hook region.js uses), so paint, collision and the 3D blocks all agree.
window.PC3 = window.PC3 || {};
(function () {
  var C = 512, R = 4;
  var D = PC3.District = {};
  D.R = R;
  D.stage = 'street';                 // v1: 'street' (MAIN STREET) or 'park' (ADVENTURE PARK)
  var STREET_SECTIONS = D.SECTIONS = {
    downtown:     { name: 'DOWNTOWN',              col: '#f2c33c' },
    construction: { name: 'THE CONSTRUCTION YARD', col: '#ff9d3b' },
    park:         { name: 'GREEN BELT PARK',       col: '#a8e04a' },
    plaza:        { name: 'MARKET PLAZA',          col: '#35d0ff' },
    oldtown:      { name: 'OLD TOWN',              col: '#ff9ecb' },
  };
  // ADVENTURE PARK (v0.99.3): the same 9 x 9 frame, its own five sections
  var PARK_SECTIONS = {
    gates:      { name: 'THE PARK GATES',  col: '#f2c33c' },
    woods:      { name: 'THE WILD WOODS',  col: '#7fd07a' },
    hills:      { name: 'ROLLING HILLS',   col: '#c6e06a' },
    pond:       { name: 'THE BIG POND',    col: '#35d0ff' },
    playground: { name: 'THE PLAYGROUND',  col: '#ff9ecb' },
  };
  // SWEET SUBURBS (v0.99.6)
  var SUB_SECTIONS = {
    culdesac: { name: 'THE CUL-DE-SAC',      col: '#f2c33c' },
    bakery:   { name: 'THE BAKERY DISTRICT', col: '#ff9ecb' },
    yards:    { name: 'THE BACKYARDS',       col: '#a8e04a' },
    candy:    { name: 'CANDY LANE',          col: '#ff6fb5' },
    lanes:    { name: 'MAPLE LANES',         col: '#ff9d3b' },
  };
  // SUPER DUDE LABS (v0.99.7)
  var LAB_SECTIONS = {
    control:   { name: 'CENTRAL CONTROL', col: '#35d0ff' },
    reactor:   { name: 'THE REACTOR',     col: '#a8e04a' },
    yard:      { name: 'THE TANK YARD',   col: '#f2c33c' },
    goo:       { name: 'THE GOO WORKS',   col: '#b45ce8' },
    warehouse: { name: 'THE WAREHOUSE',   col: '#ff9d3b' },
  };
  // THE UNDERGROUND (v0.99.8)
  var UNDER_SECTIONS = {
    junction: { name: 'THE JUNCTION',   col: '#f2c33c' },
    canals:   { name: 'SLIME CANALS',   col: '#a8e04a' },
    caves:    { name: 'CRYSTAL CAVES',  col: '#35d0ff' },
    mold:     { name: 'MUSHROOM GROVE', col: '#ff6fb5' },
    subway:   { name: 'THE OLD SUBWAY', col: '#ff9d3b' },
  };
  function MSon() { return D.stage === 'street' && PC3.MainStreet; }       // v0.99.37: Main Street v2 (mainstreet3d.js)
  // v0.99.43: the MAP MODULE of the stage in play, built by docs/MAP_DESIGN.md:
  // Main Street v2 (mainstreet3d.js) or a kit recipe (mapkit3d.js + stages3d.js)
  D.map = function () {
    if (D.stage === 'street') return PC3.MainStreet || null;
    return (PC3.Maps && PC3.Maps[D.stage]) || null;
  };
  D.section = function (cx, cy) {
    if (Math.abs(cx) > R || Math.abs(cy) > R) return 'border';
    var MM = D.map();
    if (MM) return MM.section(cx, cy);
    if (D.stage === 'under') {
      if (Math.abs(cx) <= 1 && Math.abs(cy) <= 1) return 'junction';
      if (cy <= -2) return 'canals';
      if (cy >= 2) return 'caves';
      if (cx <= -2) return 'mold';
      return 'subway';
    }
    if (D.stage === 'labs') {
      if (Math.abs(cx) <= 1 && Math.abs(cy) <= 1) return 'control';
      if (cy <= -2) return 'reactor';
      if (cy >= 2) return 'yard';
      if (cx <= -2) return 'goo';
      return 'warehouse';
    }
    if (D.stage === 'suburbs') {
      if (Math.abs(cx) <= 1 && Math.abs(cy) <= 1) return 'culdesac';
      if (cy <= -2) return 'bakery';
      if (cy >= 2) return 'yards';
      if (cx <= -2) return 'candy';
      return 'lanes';
    }
    if (D.stage === 'park') {
      if (Math.abs(cx) <= 1 && Math.abs(cy) <= 1) return 'gates';
      if (cy <= -2) return 'woods';
      if (cy >= 2) return 'hills';
      if (cx <= -2) return 'pond';
      return 'playground';
    }
    if (Math.abs(cx) <= 1 && Math.abs(cy) <= 1) return 'downtown';
    if (cy <= -2) return 'construction';
    if (cy >= 2) return 'park';
    if (cx <= -2) return 'plaza';
    return 'oldtown';
  };
  D.sectionAt = function (x, y) { return D.section(Math.floor(x / C), Math.floor(y / C)); };

  var cache = {};
  // v0.99.9: props (lamps, benches, bushes...) get collision boxes fitted to
  // their meshes when a chunk bakes (city3d.js), appended as kind 'prop'.
  // The painters never see them (the street painter would draw buildings).
  D.solids = function (cx, cy) {
    var a = rawSolids(cx, cy);
    return D._painting && a._props ? a.filter(function (s) { return s.kind !== 'prop'; }) : a;
  };
  function rawSolids(cx, cy) {
    var k = cx + ',' + cy;
    if (cache[k]) return cache[k];
    if (D.map()) return (cache[k] = D.map().solids(cx, cy));
    if (D.stage === 'park') return (cache[k] = parkSolids(cx, cy));
    if (D.stage === 'suburbs') return (cache[k] = suburbSolids(cx, cy));
    if (D.stage === 'labs') return (cache[k] = labSolids(cx, cy));
    if (D.stage === 'under') return (cache[k] = underSolids(cx, cy));
    if (MSon()) return (cache[k] = PC3.MainStreet.solids(cx, cy));
    var sec = D.section(cx, cy), out = [];
    if (sec === 'border') {
      // the city edge: a solid block, too tall to jump
      out.push({ x: cx * C, y: cy * C, w: C, h: C, v: 0.7, q: 0, _fl: 6, border: true });
    } else {
      var base = PC.defaultChunkSolids(cx, cy), i;
      if (sec === 'downtown') out = base.slice();
      else if (sec === 'oldtown') { for (i = 0; i < base.length; i++) if (PC.hash01(cx, cy, 880 + i) < 0.55) out.push(base[i]); }
      else if (sec === 'construction') {
        // one scaffold platform (quadrant 0) with a ramp up its south side;
        // v0.95.0: every block's is a different size and height
        var sw = 90 + Math.round(PC.hash01(cx, cy, 901) * 80), sh = 90 + Math.round(PC.hash01(cx, cy, 902) * 80);
        var sfl = 1 + Math.floor(PC.hash01(cx, cy, 903) * 3);
        out.push({ x: cx * C + 20 + Math.round(PC.hash01(cx, cy, 904) * (200 - sw)), y: cy * C + 20 + Math.round(PC.hash01(cx, cy, 905) * 40),
          w: sw, h: sh, v: 0.5, q: 0, _fl: sfl, kind: 'scaffold' });
        for (i = 0; i < base.length; i++) if (base[i].q === 3 && PC.hash01(cx, cy, 890) < 0.6) out.push(base[i]);
      }
      // park + plaza: no buildings at all (wide open space)
    }
    cache[k] = out;
    return out;
  }
  // ramps: { x, y, w, h (px rect), h1 (top height, units), up: 'n' } - the
  // floor rises toward the north edge of the rect
  D.ramps = function (cx, cy) {
    if (D.stage !== 'street' || D.map() || D.section(cx, cy) !== 'construction') return [];   // v0.99.37: no scaffold ramps on the new Main Street
    var sf = D.solids(cx, cy)[0], fl = sf._fl, L = 60 + fl * 45;
    return [{ x: sf.x + Math.round((sf.w - 60) / 2), y: sf.y + sf.h, w: 60, h: L, h1: fl * PC3.FLOOR_H }];
  };
  D.rampHeightAt = function (x, y) {
    var r = D.ramps(Math.floor(x / C), Math.floor(y / C));
    for (var i = 0; i < r.length; i++) {
      var q = r[i];
      if (x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) return q.h1 * (q.y + q.h - y) / q.h;
    }
    return 0;
  };

  // SHRINES (fixed spots, in open sections so they are easy to reach)
  D.SHRINES = [
    { type: 'charge', cx: -4, cy: 1 }, { type: 'charge', cx: -4, cy: -1 }, { type: 'charge', cx: 0, cy: 3 },   // v0.90.0: the first two moved clear of the arena
    { type: 'charge', cx: -2, cy: 3 }, { type: 'charge', cx: 3, cy: 0 }, { type: 'charge', cx: 0, cy: -3 },
    { type: 'challenge', cx: -3, cy: 2 }, { type: 'challenge', cx: 3, cy: 3 }, { type: 'challenge', cx: 2, cy: -3 },
    { type: 'challenge', cx: -3, cy: -3 },
  ];
  D.SHRINES_DEF = D.SHRINES;
  D.makeShrines = function () {
    return D.SHRINES.map(function (s, i) {
      return { id: i, type: s.type, x: s.x !== undefined ? s.x : s.cx * C + 256, y: s.y !== undefined ? s.y : s.cy * C + 256, used: false, charge: 0,
        gold: s.type === 'charge' && Math.random() < 0.2, left: 0 };
    });
  };
  // BOSS PORTAL spots (v0.90.0): one is picked per run, on the district edge
  D.PORTALS = [{ cx: -4, cy: 0 }, { cx: 4, cy: 0 }, { cx: 0, cy: 4 }, { cx: 0, cy: -4 }];
  // the KING FRANK arena: the middle of MARKET PLAZA (wide open)
  D.ARENA = { x: -3 * C + 128, y: 256 };       // all plaza: 430 px each way stays open
  D.PORTALS_DEF = D.PORTALS; D.ARENA_DEF = D.ARENA;
  // ---- TERRAIN (v0.95.0, the Megabonk homage: terraced plateaus) ---------
  // The park and the plaza become rolling TERRACES: flat plateaus at a few
  // levels joined by short slopes (lighter = higher on the map, like
  // Megabonk's). A new layout every run. It is a pure HEIGHT OFFSET: the
  // game keeps its flat 2D logic (collision, jumps, contact) and the
  // renderer lifts everything to the ground under it (PC3.groundU), so
  // Danny, the snacks, pickups, props, shadows and effects all ride it.
  var G = D.TERRAIN = { cell: 16, levels: { park: 3, plaza: 3 }, levelH: 1.5 };
  var gx0 = -(R + 1) * C, gn = ((2 * R + 3) * C) / G.cell, grid = null;
  function rnd2(seed) { return function (i, j) { var h = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453; return h - Math.floor(h); }; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function vnoise(f, x, y) {
    var i = Math.floor(x), j = Math.floor(y), fx = smooth(x - i), fy = smooth(y - j);
    var a = f(i, j), b = f(i + 1, j), c = f(i, j + 1), d = f(i + 1, j + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  function terrainWeight(sec) {
    if (D.stage === 'park') return sec === 'gates' ? 0.25 : 1;          // the whole park rolls, the gates stay gentle
    if (D.stage === 'suburbs') return sec === 'culdesac' ? 0.3 : sec === 'lanes' ? 0.6 : 1;
    if (D.stage === 'labs') return sec === 'control' ? 0.3 : 1;
    if (D.stage === 'under') return sec === 'junction' ? 0.3 : sec === 'subway' ? 0.5 : 1;
    return sec === 'park' || sec === 'plaza' || sec === 'border' ? 1 : 0;
  }
  var PARK_LEVELS = { hills: 3, woods: 2, playground: 1, pond: 1, gates: 1, border: 2 };
  var SUB_LEVELS = { yards: 2, candy: 2, bakery: 1, lanes: 1, culdesac: 1, border: 2 };
  var LAB_LEVELS = { yard: 2, reactor: 2, goo: 1, warehouse: 1, control: 1, border: 2 };
  var UNDER_LEVELS = { caves: 3, mold: 2, canals: 1, subway: 1, junction: 1, border: 2 };
  // v1.0: BLOCKY TERRACES (Mark: "study maps from Megabonk and have similar
  // styles"; his Megabonk map shot shows grid-aligned plateaus with sheer
  // cliffs and ramps). The land is a grid of 128 px CELLS, each at a whole
  // LEVEL; neighbours differ by at most one level (so every cliff can be
  // double-hopped), some edges get a RAMP cell, and the spots that must stay
  // level (shrines, portals, the arena, the start, ponds) are locked flat.
  var CELLPX = 128, cellN = Math.round((2 * R + 3) * C / CELLPX), LV = null, RAMP = null;
  D.CELLPX = CELLPX;
  D.buildTerrain = function (seed) {
    var f1 = rnd2(seed), f2 = rnd2(seed + 9.3), n = gn + 1, N = cellN, i, j, k;
    var MM = D.map();
    if (MM) {
      // v0.99.37 MAIN STREET v2 (v0.99.43: every stage): no noise terraces;
      // every height is a THING (a hill, a bowl, a deck, a slab)
      LV = null; RAMP = null;
      grid = new Float32Array(n * n);
      for (j = 0; j < n; j++) for (i = 0; i < n; i++) grid[j * n + i] = MM.h(gx0 + i * G.cell, gx0 + j * G.cell);
      return;
    }
    LV = new Int8Array(N * N); RAMP = new Int8Array(N * N);     // RAMP: 0 none, 1..4 = toward +x, -x, +y, -y
    var lock = new Uint8Array(N * N);
    function cx0(ci) { return gx0 + ci * CELLPX + CELLPX / 2; }
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
      var x = cx0(i), y = cx0(j), sec = D.sectionAt(x, y), w = terrainWeight(sec);
      var L = (D.stage === 'park' ? PARK_LEVELS : D.stage === 'suburbs' ? SUB_LEVELS : D.stage === 'labs' ? LAB_LEVELS : D.stage === 'under' ? UNDER_LEVELS : G.levels)[sec] || 0;
      if (D.stage !== 'street' && sec === 'border') { LV[j * N + i] = 3; continue; }      // the tree ridge round the park / suburbs
      if (!w || !L) continue;
      var nz = vnoise(f1, x / 900, y / 900) * 0.72 + vnoise(f2, x / 330, y / 330) * 0.28;
      LV[j * N + i] = Math.max(0, Math.min(L, Math.floor(Math.max(0, (nz - 0.22) / 0.6) * (L + 0.999) * w)));
    }
    // lock the special spots flat (at the level found at their centre)
    function lockAt(px, py, r) {
      var ci = Math.floor((px - gx0) / CELLPX), cj = Math.floor((py - gx0) / CELLPX), lv = LV[cj * N + ci] || 0, rc = Math.ceil(r / CELLPX);
      for (var jj = cj - rc; jj <= cj + rc; jj++) for (var ii = ci - rc; ii <= ci + rc; ii++) {
        if (ii < 0 || jj < 0 || ii >= N || jj >= N) continue;
        var dx = cx0(ii) - px, dy = cx0(jj) - py;
        if (dx * dx + dy * dy > (r + CELLPX * 0.6) * (r + CELLPX * 0.6)) continue;
        LV[jj * N + ii] = lv; lock[jj * N + ii] = 1;
      }
    }
    for (k = 0; k < D.SHRINES.length; k++) lockAt(D.SHRINES[k].cx * C + 256, D.SHRINES[k].cy * C + 256, 110);
    for (k = 0; k < D.PORTALS.length; k++) lockAt(D.PORTALS[k].cx * C + 256, D.PORTALS[k].cy * C + 256, 110);
    lockAt(D.ARENA.x, D.ARENA.y, 440); lockAt(256, 330, 180);
    if (D.stage !== 'street') PARK.ponds.forEach(function (pd) { lockAt(pd.x, pd.y, pd.r + 30); });
    if (D.stage === 'suburbs' || D.stage === 'labs' || D.stage === 'under') PARK.houses.forEach(function (hs) { lockAt(hs.x + hs.w / 2, hs.y + hs.h / 2, Math.max(hs.w, hs.h) * 0.5); });
    // neighbours never more than one level apart (the unlocked side gives way)
    for (var pass = 0; pass < 8; pass++) {
      var changed = false;
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
        var c = j * N + i, nb = [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]];
        for (k = 0; k < 4; k++) {
          var a = nb[k][0], b = nb[k][1];
          if (a < 0 || b < 0 || a >= N || b >= N) continue;
          var m = b * N + a, d = LV[m] - LV[c];
          if (Math.abs(d) <= 1) continue;
          if (!lock[m]) LV[m] = LV[c] + (d > 0 ? 1 : -1);
          else if (!lock[c]) LV[c] = LV[m] + (d > 0 ? -1 : 1);
          changed = true;
        }
      }
      if (!changed) break;
    }
    // RAMPS: some unlocked cells below a one-level step lean up to it
    for (j = 1; j < N - 1; j++) for (i = 1; i < N - 1; i++) {
      var cc = j * N + i;
      if (lock[cc] || f1(i * 3 + 1, j * 5 + 2) > 0.34) continue;
      var dirs = [[1, 0, 1], [-1, 0, 2], [0, 1, 3], [0, -1, 4]];
      for (k = 0; k < 4; k++) {
        var dd = dirs[(k + ((i + j) & 3)) % 4];
        if (LV[(j + dd[1]) * N + i + dd[0]] === LV[cc] + 1) { RAMP[cc] = dd[2]; break; }
      }
    }
    // bake the 16 px height grid: flat cells, sheer one-step cliffs, ramps
    grid = new Float32Array(n * n);
    for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
      var px = gx0 + i * G.cell, py = gx0 + j * G.cell;
      var ci = Math.min(N - 1, Math.floor((px - gx0) / CELLPX)), cj = Math.min(N - 1, Math.floor((py - gx0) / CELLPX)), ce = cj * N + ci;
      var h = LV[ce], rp = RAMP[ce];
      if (rp) {
        var fx = (px - gx0) / CELLPX - ci, fy = (py - gx0) / CELLPX - cj;
        h += rp === 1 ? fx : rp === 2 ? 1 - fx : rp === 3 ? fy : 1 - fy;
      }
      grid[j * n + i] = h * G.levelH;
    }
  };
  // which cells are ramps (for the map + textures)
  D.isRamp = function (x, y) {
    if (!RAMP) return false;
    var ci = Math.floor((x - gx0) / CELLPX), cj = Math.floor((y - gx0) / CELLPX);
    return ci >= 0 && cj >= 0 && ci < cellN && cj < cellN && RAMP[cj * cellN + ci] > 0;
  };
  // ground height (units) under a world-px point, bilinear
  D.groundAt = function (x, y) {
    if (!grid) return 0;
    var fx = (x - gx0) / G.cell, fy = (y - gx0) / G.cell, i = Math.floor(fx), j = Math.floor(fy), n = gn + 1;
    if (i < 0 || j < 0 || i >= gn || j >= gn) return 0;
    var tx = fx - i, ty = fy - j, a = grid[j * n + i], b = grid[j * n + i + 1], c = grid[(j + 1) * n + i], d = grid[(j + 1) * n + i + 1];
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  };
  // ---- ADVENTURE PARK: a world built for 3D (v0.99.3) ----------------------
  // winding dirt PATHS (a wobbly ring + spokes), PONDS (most in THE BIG POND),
  // TREES as the main mass (dense in THE WILD WOODS), rocks, bushes, flower
  // beds, playground sets, a HEDGE wall round the edge, rolling terraces.
  // A new layout every run (D.seed). Solids carry a `kind` so the 3D city
  // draws them as models: tree / rock / water / hedge / play.
  var PARK = { paths: [], ponds: [] };
  D.PARK = PARK;
  function h01(a, b, c) { return PC.hash01(a + D.seed * 7, b - D.seed * 3, c); }
  function farFromSpecial(x, y, pad) {
    var i;
    for (i = 0; i < D.SHRINES.length; i++) { var sx = D.SHRINES[i].cx * C + 256 - x, sy = D.SHRINES[i].cy * C + 256 - y; if (sx * sx + sy * sy < (130 + pad) * (130 + pad)) return false; }
    for (i = 0; i < D.PORTALS.length; i++) { var px = D.PORTALS[i].cx * C + 256 - x, py = D.PORTALS[i].cy * C + 256 - y; if (px * px + py * py < (120 + pad) * (120 + pad)) return false; }
    var ax = D.ARENA.x - x, ay = D.ARENA.y - y;
    if (ax * ax + ay * ay < (460 + pad) * (460 + pad)) return false;
    var tx = 256 - x, ty = 330 - y;
    if (tx * tx + ty * ty < (200 + pad) * (200 + pad)) return false;
    return true;
  }
  function buildPark() {
    var i, k, rs = D.seed;
    PARK.paths = []; PARK.ponds = [];
    // the ring path and four spokes, each a wobbly polyline
    var ring = [];
    for (i = 0; i <= 48; i++) {
      var a = i / 48 * Math.PI * 2, rr = 1250 + Math.sin(a * 3 + rs) * 160 + Math.sin(a * 7 + rs * 2) * 60;
      ring.push({ x: 256 + Math.cos(a) * rr, y: 256 + Math.sin(a) * rr });
    }
    PARK.paths.push(ring);
    for (k = 0; k < 4; k++) {
      var sp = [], ang = k * Math.PI / 2 + 0.3 * Math.sin(rs + k);
      for (i = 0; i <= 14; i++) {
        var d = i / 14 * 2050, wob = Math.sin(i * 0.9 + rs + k) * 70;
        sp.push({ x: 256 + Math.cos(ang) * d - Math.sin(ang) * wob, y: 256 + Math.sin(ang) * d + Math.cos(ang) * wob });
      }
      PARK.paths.push(sp);
    }
    // ponds: a big one plus a few more in THE BIG POND, a couple elsewhere
    var tries = 0;
    while (PARK.ponds.length < 9 && tries++ < 400) {
      var x = -2000 + Math.random() * 4400, y = -2000 + Math.random() * 4400, sec = D.sectionAt(x, y);
      var want = sec === 'pond' ? 0.9 : sec === 'hills' || sec === 'woods' ? 0.12 : 0.03;
      if (Math.random() > want) continue;
      var r = sec === 'pond' ? 90 + Math.random() * 90 : 60 + Math.random() * 40;
      if (!farFromSpecial(x, y, r) || D.distToPath(x, y) < r + 40) continue;
      if (PARK.ponds.some(function (o) { var dx = o.x - x, dy = o.y - y; return dx * dx + dy * dy < (o.r + r + 80) * (o.r + r + 80); })) continue;
      PARK.ponds.push({ x: x, y: y, r: r });
    }
  }
  D.distToPath = function (x, y) {
    var best = 1e9;
    for (var p = 0; p < PARK.paths.length; p++) {
      var L = PARK.paths[p];
      for (var i = 0; i < L.length - 1; i++) {
        var a = L[i], b = L[i + 1], ex = b.x - a.x, ey = b.y - a.y, t = ((x - a.x) * ex + (y - a.y) * ey) / (ex * ex + ey * ey || 1);
        t = Math.max(0, Math.min(1, t));
        var dx = a.x + ex * t - x, dy = a.y + ey * t - y, d = dx * dx + dy * dy;
        if (d < best) best = d;
      }
    }
    return Math.sqrt(best);
  };
  var TREES = { woods: 11, hills: 4, pond: 3, playground: 2, gates: 2 };
  function parkSolids(cx, cy) {
    var sec = D.section(cx, cy), out = [], i;
    if (sec === 'border') { out.push({ x: cx * C, y: cy * C, w: C, h: C, _fl: 3, kind: 'hedge', border: true }); return out; }
    PARK.ponds.forEach(function (pd) {
      if (Math.floor(pd.x / C) !== cx || Math.floor(pd.y / C) !== cy) return;
      var hs = pd.r * 0.78;                                  // the solid: a square inside the round pond
      out.push({ x: pd.x - hs, y: pd.y - hs, w: hs * 2, h: hs * 2, _fl: 0, kind: 'water', pond: pd });
    });
    function free(x, y, r) {
      if (x < cx * C + 10 || y < cy * C + 10 || x > cx * C + C - 10 || y > cy * C + C - 10) return false;
      if (!farFromSpecial(x, y, r) || D.distToPath(x, y) < 34 + r) return false;
      for (var j = 0; j < out.length; j++) { var o = out[j]; if (x > o.x - r - 14 && x < o.x + o.w + r + 14 && y > o.y - r - 14 && y < o.y + o.h + r + 14) return false; }
      for (var q = 0; q < PARK.ponds.length; q++) { var pd = PARK.ponds[q], dx = pd.x - x, dy = pd.y - y; if (dx * dx + dy * dy < (pd.r + r + 20) * (pd.r + r + 20)) return false; }
      return true;
    }
    var nt = TREES[sec] || 2;
    for (i = 0; i < nt * 3 && out.filter(function (o) { return o.kind === 'tree'; }).length < nt; i++) {
      var x = cx * C + h01(cx, cy, 300 + i) * C, y = cy * C + h01(cx, cy, 400 + i) * C, tr = 14;
      if (!free(x, y, tr)) continue;
      out.push({ x: x - tr, y: y - tr, w: tr * 2, h: tr * 2, _fl: 2, kind: 'tree', pine: sec === 'woods' ? h01(cx, cy, 500 + i) < 0.6 : h01(cx, cy, 500 + i) < 0.2, s: 0.85 + h01(cx, cy, 600 + i) * 0.5 });
    }
    for (i = 0; i < 2; i++) {
      var rx = cx * C + h01(cx, cy, 700 + i) * C, ry = cy * C + h01(cx, cy, 710 + i) * C;
      if (h01(cx, cy, 720 + i) < 0.55 && free(rx, ry, 18)) out.push({ x: rx - 18, y: ry - 14, w: 36, h: 28, _fl: 1, kind: 'rock' });
    }
    // RUINS (Megabonk's "medieval structures" on the plateaus): a broken wall
    // flanked by pillars, in the woods + hills
    if ((sec === 'woods' || sec === 'hills') && h01(cx, cy, 900) < 0.45) {
      var rx0 = cx * C + 120 + h01(cx, cy, 901) * 260, ry0 = cy * C + 120 + h01(cx, cy, 902) * 260, horiz = h01(cx, cy, 903) < 0.5;
      if (free(rx0, ry0, 70)) {
        var ww = horiz ? 92 : 18, wh = horiz ? 18 : 92;
        out.push({ x: rx0 - ww / 2, y: ry0 - wh / 2, w: ww, h: wh, _fl: 1, kind: 'ruinwall', horiz: horiz });
        for (var pp = -1; pp <= 1; pp += 2) {
          var qx = rx0 + (horiz ? pp * 66 : 0), qy = ry0 + (horiz ? 0 : pp * 66);
          out.push({ x: qx - 11, y: qy - 11, w: 22, h: 22, _fl: 1, kind: 'pillar', broken: h01(cx, cy, 910 + pp) < 0.5 });
        }
      }
    }
    if (sec === 'playground') {
      var px = cx * C + 140 + h01(cx, cy, 800) * 220, py = cy * C + 140 + h01(cx, cy, 801) * 220, which = (cx * 7 + cy * 3 + D.seed) & 3;
      if (free(px, py, 40)) out.push({ x: px - 40, y: py - 22, w: 80, h: 44, _fl: 1, kind: 'play', what: ['slide', 'swings', 'slide', 'swings'][which] });
    }
    return out;
  }
  // the PARK ground, painted (grass, dirt paths, ponds, flower beds) + the
  // props list the 3D city draws as models (bushes, benches, lamps, flowers)
  D.paintPark = function (g, cx, cy) {
    var wx = cx * C, wy = cy * C, sec = D.section(cx, cy), props = [], i, k;
    var base = { gates: '#6fae48', woods: '#4f8f3c', hills: '#7cba4e', pond: '#69a845', playground: '#78b04a', border: '#3f7a35' }[sec] || '#6fae48';
    g.fillStyle = base; g.fillRect(0, 0, C, C);
    // grass patches (big soft blobs of two greens) + tufts
    for (i = 0; i < 26; i++) {
      var gx = h01(cx, cy, 10 + i) * C, gy = h01(cx, cy, 40 + i) * C, gr = 20 + h01(cx, cy, 70 + i) * 50;
      g.fillStyle = h01(cx, cy, 90 + i) < 0.5 ? 'rgba(255,255,220,0.07)' : 'rgba(20,60,20,0.08)';
      g.beginPath(); g.arc(gx, gy, gr, 0, Math.PI * 2); g.fill();
    }
    for (i = 0; i < 240; i++) {
      var tx = (h01(cx, cy, 1000 + i) * C) | 0, ty = (h01(cx, cy, 2000 + i) * C) | 0;
      g.fillStyle = i % 3 ? 'rgba(30,80,30,0.35)' : 'rgba(200,240,140,0.35)';
      g.fillRect(tx, ty, 2, 4);
    }
    // flower beds in the gates + playground
    if (sec === 'gates' || sec === 'playground' || sec === 'hills') for (i = 0; i < 3; i++) {
      var fx = h01(cx, cy, 3000 + i) * C, fy = h01(cx, cy, 3100 + i) * C;
      if (D.distToPath(wx + fx, wy + fy) < 60) continue;
      for (k = 0; k < 18; k++) {
        g.fillStyle = ['#ff6fb5', '#f2e66a', '#ffffff', '#ff9d3b'][k % 4];
        g.fillRect((fx + (h01(i, k, 3200) - 0.5) * 50) | 0, (fy + (h01(k, i, 3300) - 0.5) * 34) | 0, 4, 4);
      }
    }
    // dirt paths (a light edge, then the dirt), drawn as thick strokes
    g.save(); g.translate(-wx, -wy); g.lineCap = 'round'; g.lineJoin = 'round';
    PARK.paths.forEach(function (L) {
      for (var pass = 0; pass < 2; pass++) {
        g.strokeStyle = pass ? '#b48a5a' : '#8f6a42'; g.lineWidth = pass ? 46 : 56;
        g.beginPath(); g.moveTo(L[0].x, L[0].y);
        for (var j = 1; j < L.length; j++) g.lineTo(L[j].x, L[j].y);
        g.stroke();
      }
    });
    // ponds: a sandy shore, deep water, a lighter shallow ring, a shine
    PARK.ponds.forEach(function (pd) {
      if (pd.x + pd.r + 40 < wx || pd.x - pd.r - 40 > wx + C || pd.y + pd.r + 40 < wy || pd.y - pd.r - 40 > wy + C) return;
      g.fillStyle = '#c9b078'; g.beginPath(); g.arc(pd.x, pd.y, pd.r + 12, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#4fa3d8'; g.beginPath(); g.arc(pd.x, pd.y, pd.r, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#3a86c0'; g.beginPath(); g.arc(pd.x + 6, pd.y + 8, pd.r * 0.7, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(pd.x - pd.r * 0.4, pd.y - pd.r * 0.45, pd.r * 0.3, 4);
    });
    g.restore();
    // sand under the playground sets
    D.solids(cx, cy).forEach(function (b) {
      if (b.kind === 'play') { g.fillStyle = '#d9c08a'; g.fillRect(b.x - wx - 24, b.y - wy - 20, b.w + 48, b.h + 40); }
    });
    // props: bushes in the grass, benches + lamps along the paths
    for (i = 0; i < 6; i++) {
      var bx = wx + h01(cx, cy, 4000 + i) * C, by = wy + h01(cx, cy, 4100 + i) * C;
      if (farFromSpecial(bx, by, 0) && D.distToPath(bx, by) > 50 && h01(cx, cy, 4200 + i) < (sec === 'woods' ? 0.9 : 0.5)) props.push({ k: 'bush', x: bx, y: by });
    }
    for (i = 0; i < 3; i++) {
      var lx = wx + h01(cx, cy, 5000 + i) * C, ly = wy + h01(cx, cy, 5100 + i) * C, dp = D.distToPath(lx, ly);
      if (dp > 36 && dp < 62 && farFromSpecial(lx, ly, 0)) props.push({ k: i ? 'bench' : 'lamp', x: lx, y: ly });
    }
    return props;
  };

  // ---- SWEET SUBURBS: crescent streets, houses in rows, the dessert flood ----
  // (v0.99.6) ROADS = two wobbly ring streets + four spokes (stored in
  // PARK.paths so distToPath works); HOUSES line the roads (pastel walls,
  // pitched roofs, drawn as models); the BAKERY DISTRICT has big pink
  // bakeries; CANDY LANE giant lollipops + candy canes; BACKYARDS pools +
  // picket fences; FROSTING PUDDLES everywhere (painted).
  PARK.houses = [];
  function buildSuburbs() {
    var i, k, rs = D.seed;
    PARK.paths = []; PARK.ponds = []; PARK.houses = []; PARK.frost = [];
    [900, 1750].forEach(function (rad, ri) {
      var ring = [];
      for (i = 0; i <= 56; i++) {
        var a = i / 56 * Math.PI * 2, rr = rad + Math.sin(a * 2 + rs + ri) * 120 + Math.sin(a * 5 + rs) * 40;
        ring.push({ x: 256 + Math.cos(a) * rr, y: 256 + Math.sin(a) * rr });
      }
      PARK.paths.push(ring);
    });
    for (k = 0; k < 4; k++) {
      var sp = [], ang = k * Math.PI / 2 + Math.PI / 4 + 0.2 * Math.sin(rs + k);
      for (i = 0; i <= 12; i++) { var d = 260 + i / 12 * 1800, wob = Math.sin(i * 0.8 + rs + k) * 60; sp.push({ x: 256 + Math.cos(ang) * d - Math.sin(ang) * wob, y: 256 + Math.sin(ang) * d + Math.cos(ang) * wob }); }
      PARK.paths.push(sp);
    }
    // backyard pools
    var tries = 0;
    while (PARK.ponds.length < 6 && tries++ < 300) {
      var x = -2000 + Math.random() * 4400, y = -2000 + Math.random() * 4400, sec = D.sectionAt(x, y);
      if (sec !== 'yards' && Math.random() > 0.08) continue;
      var r = 55 + Math.random() * 30;
      if (!farFromSpecial(x, y, r) || D.distToPath(x, y) < r + 90) continue;
      if (PARK.ponds.some(function (o) { var dx = o.x - x, dy = o.y - y; return dx * dx + dy * dy < 300 * 300; })) continue;
      PARK.ponds.push({ x: x, y: y, r: r, pool: true });
    }
    // houses along the roads: a lot sits 95-125 px off the road, facing it
    var want = { lanes: 5, culdesac: 3, bakery: 2, yards: 2, candy: 1 };
    for (var cy = -R; cy <= R; cy++) for (var cx = -R; cx <= R; cx++) {
      var sc = D.section(cx, cy), n = want[sc] || 0, placed = 0;
      for (i = 0; i < 40 && placed < n; i++) {
        var hx = cx * C + 60 + Math.random() * (C - 120), hy = cy * C + 60 + Math.random() * (C - 120), dp = D.distToPath(hx, hy);
        if (dp < 95 || dp > 170) continue;
        var big = sc === 'bakery', hw = big ? 150 + Math.random() * 40 : 90 + Math.random() * 30, hh = big ? 120 + Math.random() * 30 : 80 + Math.random() * 20;
        var box = { x: hx - hw / 2, y: hy - hh / 2, w: hw, h: hh };
        if (!farFromSpecial(hx, hy, Math.max(hw, hh) * 0.6) || D.distToPath(box.x, box.y) < 50 || D.distToPath(box.x + box.w, box.y + box.h) < 50 ||
            D.distToPath(box.x + box.w, box.y) < 50 || D.distToPath(box.x, box.y + box.h) < 50) continue;
        if (PARK.houses.some(function (o) { return box.x < o.x + o.w + 40 && box.x + box.w + 40 > o.x && box.y < o.y + o.h + 40 && box.y + box.h + 40 > o.y; })) continue;
        if (PARK.ponds.some(function (o) { var dx = o.x - hx, dy = o.y - hy; return dx * dx + dy * dy < (o.r + 110) * (o.r + 110); })) continue;
        box.bakery = big; box.tint = Math.floor(Math.random() * 6); box.roof = Math.floor(Math.random() * 4);
        // face the nearest road (the door side), snapped to the four axes
        var fb = 0, fd = 1e9;
        for (var fa = 0; fa < 4; fa++) { var ang2 = fa * Math.PI / 2, dd2 = D.distToPath(hx + Math.cos(ang2) * 140, hy + Math.sin(ang2) * 140); if (dd2 < fd) { fd = dd2; fb = ang2; } }
        box.face = fb;
        PARK.houses.push(box); placed++;
      }
    }
  }
  function suburbSolids(cx, cy) {
    var sec = D.section(cx, cy), out = [], i;
    if (sec === 'border') { out.push({ x: cx * C, y: cy * C, w: C, h: C, _fl: 3, kind: 'hedge', border: true }); return out; }
    PARK.houses.forEach(function (hs) {
      if (Math.floor((hs.x + hs.w / 2) / C) !== cx || Math.floor((hs.y + hs.h / 2) / C) !== cy) return;
      out.push({ x: hs.x, y: hs.y, w: hs.w, h: hs.h, _fl: hs.bakery ? 2 : 1, kind: 'house', house: hs });
    });
    PARK.ponds.forEach(function (pd) {
      if (Math.floor(pd.x / C) !== cx || Math.floor(pd.y / C) !== cy) return;
      var hs = pd.r * 0.78;
      out.push({ x: pd.x - hs, y: pd.y - hs, w: hs * 2, h: hs * 2, _fl: 0, kind: 'water', pond: pd });
    });
    function free(x, y, r) {
      if (x < cx * C + 10 || y < cy * C + 10 || x > cx * C + C - 10 || y > cy * C + C - 10) return false;
      if (!farFromSpecial(x, y, r) || D.distToPath(x, y) < 40 + r) return false;
      for (var j = 0; j < out.length; j++) { var o = out[j]; if (x > o.x - r - 16 && x < o.x + o.w + r + 16 && y > o.y - r - 16 && y < o.y + o.h + r + 16) return false; }
      return true;
    }
    // trees (front-yard oaks), and CANDY LANE's giant sweets
    var nt = sec === 'yards' ? 4 : sec === 'candy' ? 1 : 2;
    for (i = 0; i < nt * 3 && out.filter(function (o) { return o.kind === 'tree'; }).length < nt; i++) {
      var x = cx * C + h01(cx, cy, 300 + i) * C, y = cy * C + h01(cx, cy, 400 + i) * C;
      if (!free(x, y, 14)) continue;
      out.push({ x: x - 14, y: y - 14, w: 28, h: 28, _fl: 2, kind: 'tree', pine: false, s: 0.8 + h01(cx, cy, 600 + i) * 0.4 });
    }
    var nc = sec === 'candy' ? 4 : sec === 'bakery' ? 1 : 0;
    for (i = 0; i < nc * 3 && out.filter(function (o) { return o.kind === 'candy'; }).length < nc; i++) {
      var qx = cx * C + h01(cx, cy, 700 + i) * C, qy = cy * C + h01(cx, cy, 710 + i) * C;
      if (!free(qx, qy, 16)) continue;
      out.push({ x: qx - 12, y: qy - 12, w: 24, h: 24, _fl: 2, kind: 'candy', what: h01(cx, cy, 720 + i) < 0.5 ? 'lollipop' : 'candycane', tint: (h01(cx, cy, 730 + i) * 4) | 0 });
    }
    return out;
  }
  D.paintSuburbs = function (g, cx, cy) {
    var wx = cx * C, wy = cy * C, sec = D.section(cx, cy), props = [], i, k;
    var base = { culdesac: '#7cc45a', bakery: '#86c862', yards: '#6fbd52', candy: '#8ccf6a', lanes: '#79c058', border: '#4f9a42' }[sec] || '#7cc45a';
    g.fillStyle = base; g.fillRect(0, 0, C, C);
    // lawn stripes (mowed) + tufts
    for (i = 0; i < C; i += 32) { g.fillStyle = (Math.floor((wx + i) / 32) & 1) ? 'rgba(255,255,255,0.05)' : 'rgba(0,40,0,0.04)'; g.fillRect(i, 0, 32, C); }
    for (i = 0; i < 160; i++) { g.fillStyle = i % 3 ? 'rgba(30,90,30,0.3)' : 'rgba(210,250,160,0.35)'; g.fillRect((h01(cx, cy, 1000 + i) * C) | 0, (h01(cx, cy, 2000 + i) * C) | 0, 2, 4); }
    g.save(); g.translate(-wx, -wy); g.lineCap = 'round'; g.lineJoin = 'round';
    // roads: kerb, sidewalk, asphalt, a dashed centre line
    PARK.paths.forEach(function (L) {
      [[78, '#d9d4c8'], [62, '#9a9aa2'], [56, '#6e6f7a']].forEach(function (st) {
        g.strokeStyle = st[1]; g.lineWidth = st[0]; g.beginPath(); g.moveTo(L[0].x, L[0].y);
        for (var j = 1; j < L.length; j++) g.lineTo(L[j].x, L[j].y);
        g.stroke();
      });
      g.strokeStyle = '#f2e6a0'; g.lineWidth = 3; g.setLineDash([16, 18]); g.beginPath(); g.moveTo(L[0].x, L[0].y);
      for (var q = 1; q < L.length; q++) g.lineTo(L[q].x, L[q].y);
      g.stroke(); g.setLineDash([]);
    });
    // driveways from each house to the road + a paved patio
    PARK.houses.forEach(function (hs) {
      if (hs.x + hs.w + 160 < wx || hs.x - 160 > wx + C || hs.y + hs.h + 160 < wy || hs.y - 160 > wy + C) return;
      var cxh = hs.x + hs.w / 2, cyh = hs.y + hs.h / 2, best = null, bd = 1e9;
      for (var a = 0; a < 8; a++) { var ex = cxh + Math.cos(a * Math.PI / 4) * 150, ey = cyh + Math.sin(a * Math.PI / 4) * 150, dd = D.distToPath(ex, ey); if (dd < bd) { bd = dd; best = { x: ex, y: ey }; } }
      g.strokeStyle = '#c9c2b0'; g.lineWidth = 26; g.lineCap = 'butt';
      g.beginPath(); g.moveTo(cxh, cyh); g.lineTo(best.x, best.y); g.stroke();
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(hs.x + 6, hs.y + hs.h, hs.w, 10);       // a soft shadow line
    });
    // pools: white tile edge, blue water, a lighter shallow end
    PARK.ponds.forEach(function (pd) {
      if (pd.x + pd.r + 30 < wx || pd.x - pd.r - 30 > wx + C || pd.y + pd.r + 30 < wy || pd.y - pd.r - 30 > wy + C) return;
      g.fillStyle = '#f2f0ea'; g.fillRect(pd.x - pd.r - 10, pd.y - pd.r - 10, pd.r * 2 + 20, pd.r * 2 + 20);
      g.fillStyle = '#4fb8e8'; g.fillRect(pd.x - pd.r, pd.y - pd.r, pd.r * 2, pd.r * 2);
      g.fillStyle = '#7fd4f4'; g.fillRect(pd.x - pd.r, pd.y - pd.r, pd.r * 0.7, pd.r * 2);
      g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(pd.x - pd.r * 0.3, pd.y - pd.r * 0.5, pd.r * 0.5, 4);
    });
    g.restore();
    // FROSTING PUDDLES (the dessert flood): pink / white / mint blobs, more near the bakery
    var nf = sec === 'bakery' ? 5 : sec === 'candy' ? 3 : 1;
    for (i = 0; i < nf; i++) {
      var fx = h01(cx, cy, 3000 + i) * C, fy = h01(cx, cy, 3100 + i) * C, fr = 18 + h01(cx, cy, 3200 + i) * 26;
      g.fillStyle = ['#ffb3d1', '#fff2f6', '#b8f0d8'][i % 3];
      for (k = 0; k < 5; k++) { g.beginPath(); g.arc(fx + (h01(i, k, 3300) - 0.5) * fr, fy + (h01(k, i, 3400) - 0.5) * fr, fr * (0.5 + h01(i, k, 3500) * 0.4), 0, Math.PI * 2); g.fill(); }
      g.fillStyle = ['#ff6fb5', '#f2c33c', '#35d0ff', '#a8e04a'][i % 4];
      for (k = 0; k < 6; k++) g.fillRect((fx + (h01(i, k, 3600) - 0.5) * fr * 1.5) | 0, (fy + (h01(k, i, 3700) - 0.5) * fr * 1.5) | 0, 5, 2);
    }
    // props: mailboxes at the driveways, picket fences in the backyards, bushes
    PARK.houses.forEach(function (hs) {
      var mx = hs.x + hs.w / 2, my = hs.y + hs.h / 2;
      if (Math.floor(mx / C) !== cx || Math.floor(my / C) !== cy) return;
      props.push({ k: 'bush', x: hs.x - 14, y: hs.y + hs.h + 14 });
      props.push({ k: 'bush', x: hs.x + hs.w + 14, y: hs.y + hs.h + 14 });
      if (sec === 'yards') props.push({ k: 'fence', x: mx, y: hs.y - 40, rot: 0, len: hs.w + 30 });
    });
    for (i = 0; i < 2; i++) {
      var lx = wx + h01(cx, cy, 5000 + i) * C, ly = wy + h01(cx, cy, 5100 + i) * C, dp = D.distToPath(lx, ly);
      if (dp > 40 && dp < 58 && farFromSpecial(lx, ly, 0)) props.push({ k: 'lamp', x: lx, y: ly });
    }
    return props;
  };

  // ---- SUPER DUDE LABS: order at machine scale (v0.99.7) ---------------------
  // Straight SERVICE ROADS on a grid (hazard-striped edges, a glowing seam),
  // metal floor tiles, WAREHOUSE BLOCKS beside the roads (in PARK.houses, as
  // kind 'lab'), TANKS + CRATE STACKS in the tank yard, REACTOR CORES and
  // TESLA COILS up north, purple GOO POOLS in the goo works, overhead PIPE
  // BRIDGES over the roads, a STEEL WALL round the edge.
  function buildLabs() {
    var i, k;
    PARK.paths = []; PARK.ponds = []; PARK.houses = [];
    [-1280, 256, 1792].forEach(function (v) {
      PARK.paths.push([{ x: -2040, y: v }, { x: 2550, y: v }]);
      PARK.paths.push([{ x: v, y: -2040 }, { x: v, y: 2550 }]);
    });
    var tries = 0;
    while (PARK.ponds.length < 7 && tries++ < 300) {
      var x = -2000 + Math.random() * 4400, y = -2000 + Math.random() * 4400, sec = D.sectionAt(x, y);
      if (sec !== 'goo' && Math.random() > 0.06) continue;
      var r = 60 + Math.random() * 50;
      if (!farFromSpecial(x, y, r) || D.distToPath(x, y) < r + 70) continue;
      if (PARK.ponds.some(function (o) { var dx = o.x - x, dy = o.y - y; return dx * dx + dy * dy < (o.r + r + 90) * (o.r + r + 90); })) continue;
      PARK.ponds.push({ x: x, y: y, r: r, goo: true });
    }
    var want = { warehouse: 3, control: 2, reactor: 1, yard: 1, goo: 1 };
    for (var cy = -R; cy <= R; cy++) for (var cx = -R; cx <= R; cx++) {
      var sc = D.section(cx, cy), n = want[sc] || 0, placed = 0;
      for (i = 0; i < 40 && placed < n; i++) {
        var hx = cx * C + 70 + Math.random() * (C - 140), hy = cy * C + 70 + Math.random() * (C - 140);
        var hw = sc === 'warehouse' ? 150 + Math.random() * 60 : 100 + Math.random() * 50, hh = sc === 'warehouse' ? 110 + Math.random() * 40 : 90 + Math.random() * 30;
        var box = { x: hx - hw / 2, y: hy - hh / 2, w: hw, h: hh };
        if (!farFromSpecial(hx, hy, Math.max(hw, hh) * 0.6)) continue;
        var clear = true;
        for (k = 0; k < 9 && clear; k++) { var sx = box.x + (k % 3) / 2 * box.w, sy = box.y + Math.floor(k / 3) / 2 * box.h; if (D.distToPath(sx, sy) < 56) clear = false; }
        if (!clear) continue;
        if (PARK.houses.some(function (o) { return box.x < o.x + o.w + 50 && box.x + box.w + 50 > o.x && box.y < o.y + o.h + 50 && box.y + box.h + 50 > o.y; })) continue;
        if (PARK.ponds.some(function (o) { var dx = o.x - hx, dy = o.y - hy; return dx * dx + dy * dy < (o.r + 130) * (o.r + 130); })) continue;
        box.lab = true; box.tint = Math.floor(Math.random() * 4); box.tall = sc === 'warehouse' ? 2 : 1 + (Math.random() < 0.4 ? 1 : 0);
        PARK.houses.push(box); placed++;
      }
    }
  }
  function labSolids(cx, cy) {
    var sec = D.section(cx, cy), out = [], i;
    if (sec === 'border') { out.push({ x: cx * C, y: cy * C, w: C, h: C, _fl: 3, kind: 'hedge', border: true }); return out; }
    PARK.houses.forEach(function (hs) {
      if (Math.floor((hs.x + hs.w / 2) / C) !== cx || Math.floor((hs.y + hs.h / 2) / C) !== cy) return;
      out.push({ x: hs.x, y: hs.y, w: hs.w, h: hs.h, _fl: hs.tall, kind: 'lab', house: hs });
    });
    PARK.ponds.forEach(function (pd) {
      if (Math.floor(pd.x / C) !== cx || Math.floor(pd.y / C) !== cy) return;
      var hs = pd.r * 0.78;
      out.push({ x: pd.x - hs, y: pd.y - hs, w: hs * 2, h: hs * 2, _fl: 0, kind: 'water', pond: pd });
    });
    function free(x, y, r) {
      if (x < cx * C + 10 || y < cy * C + 10 || x > cx * C + C - 10 || y > cy * C + C - 10) return false;
      if (!farFromSpecial(x, y, r) || D.distToPath(x, y) < 44 + r) return false;
      for (var j = 0; j < out.length; j++) { var o = out[j]; if (x > o.x - r - 18 && x < o.x + o.w + r + 18 && y > o.y - r - 18 && y < o.y + o.h + r + 18) return false; }
      for (var q = 0; q < PARK.ponds.length; q++) { var pd = PARK.ponds[q], dx = pd.x - x, dy = pd.y - y; if (dx * dx + dy * dy < (pd.r + r + 20) * (pd.r + r + 20)) return false; }
      return true;
    }
    var mach = { yard: [['tank', 4], ['crates', 2]], reactor: [['reactor', 1], ['coil', 2]], goo: [['tank', 1], ['crates', 1]], warehouse: [['crates', 3]], control: [['coil', 1], ['crates', 1]] }[sec] || [];
    mach.forEach(function (m, mi) {
      var placed = 0;
      for (i = 0; i < m[1] * 4 && placed < m[1]; i++) {
        var x = cx * C + h01(cx, cy, 300 + mi * 50 + i) * C, y = cy * C + h01(cx, cy, 400 + mi * 50 + i) * C, r = m[0] === 'reactor' ? 46 : m[0] === 'tank' ? 30 : 20;
        if (!free(x, y, r)) continue;
        out.push({ x: x - r, y: y - r, w: r * 2, h: r * 2, _fl: m[0] === 'crates' ? 1 : m[0] === 'reactor' ? 3 : 2, kind: 'machine', what: m[0] });
        placed++;
      }
    });
    return out;
  }
  D.paintLabs = function (g, cx, cy) {
    var wx = cx * C, wy = cy * C, sec = D.section(cx, cy), props = [], i, k;
    var base = { control: '#9aa6b4', reactor: '#8e9aa8', yard: '#a39c8a', goo: '#8a8aa0', warehouse: '#a0a4ac', border: '#6d7280' }[sec] || '#9aa6b4';
    g.fillStyle = base; g.fillRect(0, 0, C, C);
    // metal floor tiles: 64 px plates with seams + rivets, every few a darker plate
    for (var ty = 0; ty < C; ty += 64) for (var tx = 0; tx < C; tx += 64) {
      var hv = h01(Math.floor((wx + tx) / 64), Math.floor((wy + ty) / 64), 11);
      g.fillStyle = hv < 0.15 ? 'rgba(0,0,0,0.1)' : hv > 0.9 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0)';
      g.fillRect(tx, ty, 64, 64);
      g.fillStyle = 'rgba(40,46,60,0.45)'; g.fillRect(tx, ty, 64, 2); g.fillRect(tx, ty, 2, 64);
      g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(tx + 6, ty + 6, 2, 2); g.fillRect(tx + 56, ty + 6, 2, 2); g.fillRect(tx + 6, ty + 56, 2, 2); g.fillRect(tx + 56, ty + 56, 2, 2);
    }
    g.save(); g.translate(-wx, -wy); g.lineCap = 'butt';
    // service roads: hazard stripes, asphalt, a glowing cyan seam
    PARK.paths.forEach(function (L) {
      var a = L[0], b = L[1], horiz = a.y === b.y;
      g.fillStyle = '#191627';
      if (horiz) g.fillRect(a.x, a.y - 44, b.x - a.x, 88); else g.fillRect(a.x - 44, a.y, 88, b.y - a.y);
      for (var st = horiz ? a.x : a.y; st < (horiz ? b.x : b.y); st += 32) {
        g.fillStyle = (Math.floor(st / 32) & 1) ? '#f2c33c' : '#191627';
        if (horiz) { g.fillRect(st, a.y - 44, 32, 8); g.fillRect(st, a.y + 36, 32, 8); } else { g.fillRect(a.x - 44, st, 8, 32); g.fillRect(a.x + 36, st, 8, 32); }
      }
      g.fillStyle = '#4a4e5c';
      if (horiz) g.fillRect(a.x, a.y - 36, b.x - a.x, 72); else g.fillRect(a.x - 36, a.y, 72, b.y - a.y);
      g.fillStyle = '#35d0ff';
      if (horiz) g.fillRect(a.x, a.y - 2, b.x - a.x, 4); else g.fillRect(a.x - 2, a.y, 4, b.y - a.y);
      g.fillStyle = 'rgba(53,208,255,0.25)';
      if (horiz) g.fillRect(a.x, a.y - 6, b.x - a.x, 12); else g.fillRect(a.x - 6, a.y, 12, b.y - a.y);
    });
    // goo pools: a dark rim, bubbling purple goo, a glow
    PARK.ponds.forEach(function (pd) {
      if (pd.x + pd.r + 30 < wx || pd.x - pd.r - 30 > wx + C || pd.y + pd.r + 30 < wy || pd.y - pd.r - 30 > wy + C) return;
      g.fillStyle = '#3a3550'; g.beginPath(); g.arc(pd.x, pd.y, pd.r + 10, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#8a3ac0'; g.beginPath(); g.arc(pd.x, pd.y, pd.r, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#b45ce8'; g.beginPath(); g.arc(pd.x - 8, pd.y - 6, pd.r * 0.65, 0, Math.PI * 2); g.fill();
      for (var bb = 0; bb < 6; bb++) { g.fillStyle = 'rgba(230,190,255,0.7)'; g.beginPath(); g.arc(pd.x + Math.cos(bb * 1.3) * pd.r * 0.5, pd.y + Math.sin(bb * 1.7) * pd.r * 0.5, 4 + (bb % 3) * 2, 0, Math.PI * 2); g.fill(); }
    });
    g.restore();
    // vents + junk spills (the mutated mess, heaviest near central control)
    for (i = 0; i < 3; i++) {
      var vx = h01(cx, cy, 3000 + i) * C, vy = h01(cx, cy, 3100 + i) * C;
      if (D.distToPath(wx + vx, wy + vy) < 60) continue;
      g.fillStyle = '#3a3550'; g.fillRect(vx - 14, vy - 10, 28, 20);
      g.fillStyle = '#6d6a8e'; for (k = 0; k < 4; k++) g.fillRect(vx - 12, vy - 8 + k * 5, 24, 2);
    }
    // props: overhead PIPE BRIDGES where a road crosses this chunk's middle line
    PARK.paths.forEach(function (L) {
      var a = L[0], horiz = a.y === L[1].y;
      if ((cx + cy) & 1) return;                                  // every other block
      if (horiz && a.y >= wy && a.y < wy + C) props.push({ k: 'pipes', x: wx + 256, y: a.y, rot: Math.PI / 2 });
      else if (!horiz && a.x >= wx && a.x < wx + C) props.push({ k: 'pipes', x: a.x, y: wy + 256, rot: 0 });
    });
    return props;
  };

  // ---- THE UNDERGROUND: a world built for 3D (v0.99.8) ---------------------
  // The tunnels under the city: brick WALKWAYS (a ring + four spokes), SLIME
  // POOLS (most in the canals), glowing CRYSTAL clusters + stalagmites in the
  // caves, giant MUSHROOMS in the grove, old SUBWAY CARS on rails in the east,
  // big sewer PIPES, mine LANTERNS along the walkways, a cave wall round it.
  PARK.rails = [];
  function buildUnder() {
    var i, k, rs = D.seed;
    PARK.paths = []; PARK.ponds = []; PARK.houses = []; PARK.rails = [-200, 700];
    var ring = [];
    for (i = 0; i <= 32; i++) {
      var a = i / 32 * Math.PI * 2, rr = 1200 + Math.sin(a * 2 + rs) * 120;
      ring.push({ x: 256 + Math.cos(a) * rr, y: 256 + Math.sin(a) * rr });
    }
    PARK.paths.push(ring);
    for (k = 0; k < 4; k++) {
      var sp = [], ang = k * Math.PI / 2 + Math.PI / 4 + 0.2 * Math.sin(rs + k);
      for (i = 0; i <= 10; i++) { var d = i / 10 * 2400, wob = Math.sin(i * 0.8 + rs + k) * 40; sp.push({ x: 256 + Math.cos(ang) * d - Math.sin(ang) * wob, y: 256 + Math.sin(ang) * d + Math.cos(ang) * wob }); }
      PARK.paths.push(sp);
    }
    function nearRail(y, pad) { return PARK.rails.some(function (ry) { return Math.abs(ry - y) < pad; }); }
    var tries = 0;
    while (PARK.ponds.length < 9 && tries++ < 400) {
      var x = -2000 + Math.random() * 4400, y = -2000 + Math.random() * 4400, sec = D.sectionAt(x, y);
      var want = sec === 'canals' ? 0.9 : sec === 'mold' ? 0.1 : 0.03;
      if (Math.random() > want) continue;
      var r = sec === 'canals' ? 80 + Math.random() * 70 : 60 + Math.random() * 30;
      if (!farFromSpecial(x, y, r) || D.distToPath(x, y) < r + 50) continue;
      if (sec === 'subway' && nearRail(y, r + 60)) continue;
      if (PARK.ponds.some(function (o) { var dx = o.x - x, dy = o.y - y; return dx * dx + dy * dy < (o.r + r + 80) * (o.r + r + 80); })) continue;
      PARK.ponds.push({ x: x, y: y, r: r, slime: true });
    }
    // subway cars parked along the two rail lines (THE OLD SUBWAY)
    PARK.rails.forEach(function (ry) {
      for (var t = 0; t < 12; t++) {
        var len = 200 + Math.random() * 60, x0 = 1060 + Math.random() * (2520 - 1060 - len), box = { x: x0, y: ry - 30, w: len, h: 60 };
        var clear = true;
        for (var q = 0; q <= 4 && clear; q++) if (D.distToPath(x0 + q / 4 * len, ry) < 80) clear = false;
        if (!clear || !farFromSpecial(x0 + len / 2, ry, len * 0.45)) continue;
        if (PARK.houses.some(function (o) { return box.x < o.x + o.w + 60 && box.x + box.w + 60 > o.x && Math.abs(o.y - box.y) < 10; })) continue;
        box.car = true; box.tint = Math.floor(Math.random() * 3);
        PARK.houses.push(box);
        if (PARK.houses.filter(function (o) { return o.y === box.y; }).length >= 3) break;
      }
    });
  }
  function underSolids(cx, cy) {
    var sec = D.section(cx, cy), out = [], i;
    if (sec === 'border') { out.push({ x: cx * C, y: cy * C, w: C, h: C, _fl: 3, kind: 'hedge', border: true }); return out; }
    PARK.houses.forEach(function (hs) {
      if (Math.floor((hs.x + hs.w / 2) / C) !== cx || Math.floor((hs.y + hs.h / 2) / C) !== cy) return;
      out.push({ x: hs.x, y: hs.y, w: hs.w, h: hs.h, _fl: 1, kind: 'subcar', house: hs });
    });
    PARK.ponds.forEach(function (pd) {
      if (Math.floor(pd.x / C) !== cx || Math.floor(pd.y / C) !== cy) return;
      var hs = pd.r * 0.78;
      out.push({ x: pd.x - hs, y: pd.y - hs, w: hs * 2, h: hs * 2, _fl: 0, kind: 'water', pond: pd });
    });
    function free(x, y, r) {
      if (x < cx * C + 10 || y < cy * C + 10 || x > cx * C + C - 10 || y > cy * C + C - 10) return false;
      if (!farFromSpecial(x, y, r) || D.distToPath(x, y) < 40 + r) return false;
      if (sec === 'subway' && PARK.rails.some(function (ry) { return Math.abs(ry - y) < r + 50; })) return false;
      for (var j = 0; j < out.length; j++) { var o = out[j]; if (x > o.x - r - 18 && x < o.x + o.w + r + 18 && y > o.y - r - 18 && y < o.y + o.h + r + 18) return false; }
      for (var q = 0; q < PARK.ponds.length; q++) { var pd = PARK.ponds[q], dx = pd.x - x, dy = pd.y - y; if (dx * dx + dy * dy < (pd.r + r + 20) * (pd.r + r + 20)) return false; }
      return true;
    }
    var feat = { caves: [['crystal', 4], ['stalag', 2]], mold: [['shroom', 4], ['stalag', 1]], canals: [['sewerpipe', 1], ['stalag', 2]],
      subway: [['stalag', 1], ['crystal', 1]], junction: [['stalag', 1], ['crystal', 1]] }[sec] || [];
    feat.forEach(function (m, mi) {
      var placed = 0;
      for (i = 0; i < m[1] * 4 && placed < m[1]; i++) {
        var x = cx * C + h01(cx, cy, 500 + mi * 50 + i) * C, y = cy * C + h01(cx, cy, 600 + mi * 50 + i) * C, r = { crystal: 22, stalag: 24, shroom: 28, sewerpipe: 34 }[m[0]];
        if (!free(x, y, r)) continue;
        out.push({ x: x - r, y: y - r, w: r * 2, h: r * 2, _fl: m[0] === 'stalag' ? 3 : 2, kind: 'cave', what: m[0], tint: Math.floor(h01(cx, cy, 700 + mi * 50 + i) * 3) });
        placed++;
      }
    });
    return out;
  }
  D.paintUnder = function (g, cx, cy) {
    var wx = cx * C, wy = cy * C, sec = D.section(cx, cy), props = [], i, k;
    var base = { junction: '#8f88a8', canals: '#7f8a98', caves: '#8a84b0', mold: '#8a7f98', subway: '#948a86', border: '#5f5878' }[sec] || '#8f88a8';
    g.fillStyle = base; g.fillRect(0, 0, C, C);
    // cobbled cave floor: big soft stones (subtle), then grit
    for (var ty = 0; ty < C; ty += 48) for (var tx = (ty / 48 & 1) * 24 - 24; tx < C; tx += 48) {
      var hv = h01(Math.floor((wx + tx) / 48), Math.floor((wy + ty) / 48), 21);
      g.fillStyle = hv < 0.3 ? 'rgba(0,0,0,0.07)' : hv > 0.75 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0)';
      g.fillRect(tx + 2, ty + 2, 44, 44);
      g.fillStyle = 'rgba(40,30,60,0.22)'; g.fillRect(tx, ty, 48, 2); g.fillRect(tx, ty, 2, 48);
    }
    for (i = 0; i < 160; i++) {
      g.fillStyle = i % 3 ? 'rgba(40,30,60,0.25)' : 'rgba(255,255,255,0.18)';
      g.fillRect((h01(cx, cy, 1000 + i) * C) | 0, (h01(cx, cy, 2000 + i) * C) | 0, 2, 2);
    }
    // the grove's moss + glowing spores, the caves' crystal glints
    if (sec === 'mold') for (i = 0; i < 14; i++) {
      var mx = h01(cx, cy, 2500 + i) * C, my = h01(cx, cy, 2600 + i) * C;
      g.fillStyle = 'rgba(120,200,90,0.1)'; g.beginPath(); g.arc(mx, my, 14 + h01(cx, cy, 2700 + i) * 30, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,160,220,0.6)'; g.fillRect(mx | 0, my | 0, 3, 3);
    }
    if (sec === 'caves') for (i = 0; i < 30; i++) {
      g.fillStyle = ['rgba(120,240,255,0.7)', 'rgba(200,140,255,0.7)'][i & 1];
      g.fillRect((h01(cx, cy, 2800 + i) * C) | 0, (h01(cx, cy, 2900 + i) * C) | 0, 3, 3);
    }
    g.save(); g.translate(-wx, -wy); g.lineCap = 'round'; g.lineJoin = 'round';
    // brick walkways: a dark edge, warm bricks, a worn middle
    PARK.paths.forEach(function (L) {
      for (var pass = 0; pass < 3; pass++) {
        g.strokeStyle = ['#5a4a5a', '#9a7a6c', 'rgba(255,230,200,0.1)'][pass]; g.lineWidth = [62, 52, 20][pass];
        g.beginPath(); g.moveTo(L[0].x, L[0].y);
        for (var j = 1; j < L.length; j++) g.lineTo(L[j].x, L[j].y);
        g.stroke();
      }
    });
    // rails (THE OLD SUBWAY): gravel bed, sleepers, two steel rails
    PARK.rails.forEach(function (ry) {
      if (ry + 40 < wy || ry - 40 > wy + C || wx + C < 1024) return;
      var x0 = Math.max(wx, 1024), x1 = wx + C;
      g.fillStyle = '#6e6660'; g.fillRect(x0, ry - 36, x1 - x0, 72);
      g.fillStyle = '#7a5a3e'; for (var sx = Math.ceil(x0 / 24) * 24; sx < x1; sx += 24) g.fillRect(sx, ry - 30, 10, 60);
      g.fillStyle = '#cfd4e8'; g.fillRect(x0, ry - 20, x1 - x0, 5); g.fillRect(x0, ry + 15, x1 - x0, 5);
    });
    // slime pools: a stone rim, bubbling green slime
    PARK.ponds.forEach(function (pd) {
      if (pd.x + pd.r + 30 < wx || pd.x - pd.r - 30 > wx + C || pd.y + pd.r + 30 < wy || pd.y - pd.r - 30 > wy + C) return;
      g.fillStyle = '#5a5470'; g.beginPath(); g.arc(pd.x, pd.y, pd.r + 10, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#5fb03a'; g.beginPath(); g.arc(pd.x, pd.y, pd.r, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#8fe04a'; g.beginPath(); g.arc(pd.x - 8, pd.y - 6, pd.r * 0.65, 0, Math.PI * 2); g.fill();
      for (var bb = 0; bb < 6; bb++) { g.fillStyle = 'rgba(220,255,180,0.7)'; g.beginPath(); g.arc(pd.x + Math.cos(bb * 1.3) * pd.r * 0.5, pd.y + Math.sin(bb * 1.7) * pd.r * 0.5, 4 + (bb % 3) * 2, 0, Math.PI * 2); g.fill(); }
    });
    g.restore();
    // drain grates + drip puddles
    for (i = 0; i < 2; i++) {
      var vx = h01(cx, cy, 3000 + i) * C, vy = h01(cx, cy, 3100 + i) * C;
      if (D.distToPath(wx + vx, wy + vy) < 50) continue;
      g.fillStyle = '#3a3550'; g.fillRect(vx - 14, vy - 14, 28, 28);
      g.fillStyle = '#6d6a8e'; for (k = 0; k < 4; k++) g.fillRect(vx - 12 + k * 7, vy - 12, 3, 24);
      g.fillStyle = 'rgba(120,220,90,0.3)'; g.beginPath(); g.arc(vx + 26, vy + 8, 10, 0, Math.PI * 2); g.fill();
    }
    // props: a mine LANTERN beside the walkway in most chunks
    for (i = 0; i < 6; i++) {
      var lx = h01(cx, cy, 3200 + i) * C, ly = h01(cx, cy, 3300 + i) * C, dp = D.distToPath(wx + lx, wy + ly);
      if (dp < 40 || dp > 60 || !farFromSpecial(wx + lx, wy + ly, 10)) continue;
      props.push({ k: 'lantern', x: wx + lx, y: wy + ly });
      break;
    }
    return props;
  };

  D.install = function (stage) {
    D.stage = stage || D.stage || 'street';
    D.SECTIONS = D.stage === 'park' ? PARK_SECTIONS : D.stage === 'suburbs' ? SUB_SECTIONS : D.stage === 'labs' ? LAB_SECTIONS : D.stage === 'under' ? UNDER_SECTIONS : STREET_SECTIONS;
    D.seed = Math.floor(Math.random() * 1000);
    cache = {};
    var ms = D.map();
    D.SHRINES = ms ? ms.SHRINES : D.SHRINES_DEF;
    D.PORTALS = ms ? ms.PORTALS : D.PORTALS_DEF;
    D.ARENA = ms ? ms.ARENA : D.ARENA_DEF;
    if (ms) { D.SECTIONS = ms.SECTIONS; ms.build(); }
    if (PC3.MainStreet) PC3.MainStreet.barrier(!!ms);                    // the quarantine field (X1) round every map-module stage
    if (ms) { /* built above */ }
    else if (D.stage === 'park') buildPark();
    if (D.stage === 'suburbs') buildSuburbs();
    if (D.stage === 'labs') buildLabs();
    if (D.stage === 'under') buildUnder();
    PC.chunkSolids = D.solids;
    D.buildTerrain(Math.random() * 1000);
    // render units in, units out (X = x / 32, Z = -y / 32)
    PC3.groundU = function (X, Z) { return D.groundAt(X * 32, -Z * 32); };
  };
})();
