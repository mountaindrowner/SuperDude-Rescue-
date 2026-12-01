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
  D.section = function (cx, cy) {
    if (Math.abs(cx) > R || Math.abs(cy) > R) return 'border';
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
  D.solids = function (cx, cy) {
    var k = cx + ',' + cy;
    if (cache[k]) return cache[k];
    if (D.stage === 'park') return (cache[k] = parkSolids(cx, cy));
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
    if (D.stage !== 'street' || D.section(cx, cy) !== 'construction') return [];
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
  function terrainWeight(sec) {
    if (D.stage === 'park') return sec === 'gates' ? 0.25 : 1;          // the whole park rolls, the gates stay gentle
    return sec === 'park' || sec === 'plaza' || sec === 'border' ? 1 : 0;
  }
  var PARK_LEVELS = { hills: 3, woods: 2, playground: 1, pond: 1, gates: 1, border: 2 };
  D.buildTerrain = function (seed) {
    var f1 = rnd2(seed), f2 = rnd2(seed + 9.3), n = gn + 1;
    grid = new Float32Array(n * n);
    // per-chunk weight (0 next to streets with buildings), blurred so edges taper
    for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) {
      var x = gx0 + i * G.cell, y = gx0 + j * G.cell, w = 0, L = 0, cnt = 0;
      for (var oy = -1; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) {
        var sec = D.sectionAt(x + ox * 170, y + oy * 170);
        w += terrainWeight(sec); cnt++;
        L = Math.max(L, (D.stage === 'park' ? PARK_LEVELS : G.levels)[sec] || 0);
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
    if (D.stage === 'park') { flatten(D.ARENA.x, D.ARENA.y, 380); flatten(256, 330, 160); PARK.ponds.forEach(function (pd) { flatten(pd.x, pd.y, pd.r + 40); }); }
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

  D.install = function (stage) {
    D.stage = stage || D.stage || 'street';
    D.SECTIONS = D.stage === 'park' ? PARK_SECTIONS : STREET_SECTIONS;
    D.seed = Math.floor(Math.random() * 1000);
    cache = {};
    if (D.stage === 'park') buildPark();
    PC.chunkSolids = D.solids;
    D.buildTerrain(Math.random() * 1000);
    // render units in, units out (X = x / 32, Z = -y / 32)
    PC3.groundU = function (X, Z) { return D.groundAt(X * 32, -Z * 32); };
  };
})();
