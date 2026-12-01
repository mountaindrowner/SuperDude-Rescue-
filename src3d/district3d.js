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
  D.SECTIONS = {
    downtown:     { name: 'DOWNTOWN',              col: '#f2c33c' },
    construction: { name: 'THE CONSTRUCTION YARD', col: '#ff9d3b' },
    park:         { name: 'GREEN BELT PARK',       col: '#a8e04a' },
    plaza:        { name: 'MARKET PLAZA',          col: '#35d0ff' },
    oldtown:      { name: 'OLD TOWN',              col: '#ff9ecb' },
  };
  D.section = function (cx, cy) {
    if (Math.abs(cx) > R || Math.abs(cy) > R) return 'border';
    if (Math.abs(cx) <= 1 && Math.abs(cy) <= 1) return 'downtown';
    if (cy <= -2) return 'construction';
    if (cy >= 2) return 'park';
    if (cx <= -2) return 'plaza';
    return 'oldtown';
  };
  D.sectionAt = function (x, y) { return D.section(Math.floor(x / C), Math.floor(y / C)); };

  var cache = {};
  D.solids = function (cx, cy) {
    var k = cx + ',' + cy;
    if (cache[k]) return cache[k];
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
  };
  // ramps: { x, y, w, h (px rect), h1 (top height, units), up: 'n' } - the
  // floor rises toward the north edge of the rect
  D.ramps = function (cx, cy) {
    if (D.section(cx, cy) !== 'construction') return [];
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
  D.makeShrines = function () {
    return D.SHRINES.map(function (s, i) {
      return { id: i, type: s.type, x: s.cx * C + 256, y: s.cy * C + 256, used: false, charge: 0,
        gold: s.type === 'charge' && Math.random() < 0.2, left: 0 };
    });
  };
  // BOSS PORTAL spots (v0.90.0): one is picked per run, on the district edge
  D.PORTALS = [{ cx: -4, cy: 0 }, { cx: 4, cy: 0 }, { cx: 0, cy: 4 }, { cx: 0, cy: -4 }];
  // the KING FRANK arena: the middle of MARKET PLAZA (wide open)
  D.ARENA = { x: -3 * C + 128, y: 256 };       // all plaza: 430 px each way stays open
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
  function terrainWeight(sec) { return sec === 'park' || sec === 'plaza' || sec === 'border' ? 1 : 0; }
  D.buildTerrain = function (seed) {
    var f1 = rnd2(seed), f2 = rnd2(seed + 9.3), n = gn + 1;
    grid = new Float32Array(n * n);
    // per-chunk weight (0 next to streets with buildings), blurred so edges taper
    for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) {
      var x = gx0 + i * G.cell, y = gx0 + j * G.cell, w = 0, L = 0, cnt = 0;
      for (var oy = -1; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) {
        var sec = D.sectionAt(x + ox * 170, y + oy * 170);
        w += terrainWeight(sec); cnt++;
        L = Math.max(L, G.levels[sec] || 0);
      }
      w = smooth(Math.max(0, Math.min(1, (w / cnt - 0.34) / 0.66)));
      if (!w) continue;
      // big plateaus: two octaves of value noise, then TERRACED
      var nz = vnoise(f1, x / 900, y / 900) * 0.72 + vnoise(f2, x / 330, y / 330) * 0.28;
      var t = Math.max(0, Math.min(0.999, (nz - 0.2) / 0.62)) * (L || 2);
      var lv = Math.floor(t), fr = t - lv;
      var h = lv + smooth(Math.max(0, (fr - 0.84) / 0.16));       // flat tops, short steep sides
      grid[j * n + i] = h * G.levelH * w;
    }
    // keep the shrine pads, the boss portal spots and the arena centre level
    function flatten(px, py, r) {
      var i0 = Math.floor((px - r - gx0) / G.cell), i1 = Math.ceil((px + r - gx0) / G.cell);
      var j0 = Math.floor((py - r - gx0) / G.cell), j1 = Math.ceil((py + r - gx0) / G.cell);
      var hc = D.groundAt(px, py);
      for (var jj = Math.max(0, j0); jj <= Math.min(n - 1, j1); jj++) for (var ii = Math.max(0, i0); ii <= Math.min(n - 1, i1); ii++) {
        var dx = gx0 + ii * G.cell - px, dy = gx0 + jj * G.cell - py, d = Math.sqrt(dx * dx + dy * dy);
        if (d > r) continue;
        var k = smooth(Math.min(1, Math.max(0, (r - d) / (r * 0.45))));
        grid[jj * n + ii] = grid[jj * n + ii] * (1 - k) + hc * k;
      }
    }
    for (var s2 = 0; s2 < D.SHRINES.length; s2++) flatten(D.SHRINES[s2].cx * C + 256, D.SHRINES[s2].cy * C + 256, 110);
    for (var p2 = 0; p2 < D.PORTALS.length; p2++) flatten(D.PORTALS[p2].cx * C + 256, D.PORTALS[p2].cy * C + 256, 110);
  };
  // ground height (units) under a world-px point, bilinear
  D.groundAt = function (x, y) {
    if (!grid) return 0;
    var fx = (x - gx0) / G.cell, fy = (y - gx0) / G.cell, i = Math.floor(fx), j = Math.floor(fy), n = gn + 1;
    if (i < 0 || j < 0 || i >= gn || j >= gn) return 0;
    var tx = fx - i, ty = fy - j, a = grid[j * n + i], b = grid[j * n + i + 1], c = grid[(j + 1) * n + i], d = grid[(j + 1) * n + i + 1];
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  };
  D.install = function () {
    PC.chunkSolids = D.solids;
    D.buildTerrain(Math.random() * 1000);
    // render units in, units out (X = x / 32, Z = -y / 32)
    PC3.groundU = function (X, Z) { return D.groundAt(X * 32, -Z * 32); };
  };
})();
