// mapkit3d.js - the MAP KIT (v0.99.43): the pieces Main Street v2 was built
// from (docs/MAP_DESIGN.md), made shareable so every stage is built by the
// same design language. A stage is a RECIPE (src3d/stages3d.js): its 3 x 3
// districts, its fixed spots (shrines, portals, the arena, the start), its
// heights (every one a THING: a hill, a bowl, a deck, a slab) and a build()
// that lays out ways, objects and props by their hosts. The kit turns a
// recipe into a map module with the same interface as PC3.MainStreet:
//   section / district / SHRINES / PORTALS / ARENA / START / SECTIONS
//   h / flat / build / solids / propsIn / padAt / paint / dealLoot / paintMap
// PC3.District.map() returns the module of the stage in play.
window.PC3 = window.PC3 || {};
(function () {
  var C = 512, X0 = -2048, X1 = 2560;
  PC3.Maps = PC3.Maps || {};
  var K = PC3.MapKit = {};
  K.C = C; K.X0 = X0; K.X1 = X1;

  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function H(a, b, c) { return PC.hash01(a, b, c); }
  function inRect(x, y, r, pad) { pad = pad || 0; return x >= r.x - pad && x < r.x + r.w + pad && y >= r.y - pad && y < r.y + r.h + pad; }
  function overl(r, wx, wy) { return r.x < wx + C && r.x + r.w > wx && r.y < wy + C && r.y + r.h > wy; }
  K.rng = rng; K.smooth = smooth; K.inRect = inRect;

  // ---- paint helpers (world px, pixel-crisp) ----------------------------------------
  function speckle(g, x0, y0, w, h, step, salt, dens, col, sz) {
    if (w <= 0 || h <= 0) return;
    g.fillStyle = col;
    var sx = Math.floor(x0 / step) * step, sy = Math.floor(y0 / step) * step;
    for (var y = sy; y < y0 + h; y += step) for (var x = sx; x < x0 + w; x += step) {
      var r = H(x >> 2, y >> 2, salt);
      if (r < dens) g.fillRect(x + ((r * 97) | 0) % step, y + ((r * 53) | 0) % step, sz, sz);
    }
  }
  function slabs(g, x0, y0, w, h, sz, cols, grout, salt) {
    if (w <= 0 || h <= 0) return;
    var sx = Math.floor(x0 / sz) * sz, sy = Math.floor(y0 / sz) * sz, x, y;
    for (y = sy; y < y0 + h; y += sz) for (x = sx; x < x0 + w; x += sz) {
      g.fillStyle = cols[(H(x / sz | 0, y / sz | 0, salt) * cols.length) | 0];
      g.fillRect(Math.max(x, x0), Math.max(y, y0), Math.min(x + sz, x0 + w) - Math.max(x, x0), Math.min(y + sz, y0 + h) - Math.max(y, y0));
    }
    if (!grout) return;
    g.fillStyle = grout;
    for (y = sy; y < y0 + h; y += sz) if (y >= y0) g.fillRect(x0, y, w, 1);
    for (x = sx; x < x0 + w; x += sz) if (x >= x0) g.fillRect(x, y0, 1, h);
  }
  function blobs(g, cx, cy, salt, n, x0, y0, w, h, r0, r1, cols) {
    for (var i = 0; i < n; i++) {
      g.fillStyle = cols[i % cols.length];
      g.beginPath(); g.arc(x0 + H(cx, cy, salt + i) * w, y0 + H(cx, cy, salt + 40 + i) * h, r0 + H(cx, cy, salt + 80 + i) * (r1 - r0), 0, 6.29); g.fill();
    }
  }
  function tufts(g, cx, cy, wx, wy, n, salt, cols) {
    for (var i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(wx + ((H(cx, cy, salt + i) * C) | 0), wy + ((H(cx, cy, salt + 5000 + i) * C) | 0), 2, 4); }
  }
  K.fx = { speckle: speckle, slabs: slabs, blobs: blobs, tufts: tufts };

  // ways: how each style paints (layers from the outside in: extra width, colour)
  var STY = {
    paved:   { layers: [[10, '#b9b1a0'], [0, '#d9d2c2']], ticks: { every: 28, col: 'rgba(150,140,120,0.45)' } },
    dirt:    { layers: [[10, '#8f6a42'], [0, '#b48a5a']], grit: '#9a7448' },
    gravel:  { layers: [[8, '#8a8070'], [0, '#b4aa96']], grit: '#958a76' },
    sand:    { layers: [[8, '#c9b078'], [0, '#e2cf9a']] },
    road:    { road: true, layers: [[0, '#d9d4c8'], [-1, '#e8e4dc'], [-2, '#6e6f7a']], dash: '#f2e6a0' },       // [-1]/[-2]: kerb / asphalt (see side)
    service: { layers: [[6, '#191627'], [0, '#4a4e5c']], seam: '#35d0ff' },    // hazard stripes along both edges (paintWay)
    brick:   { layers: [[10, '#5a4a5a'], [0, '#9a7a6c']], ticks: { every: 18, col: 'rgba(70,50,60,0.4)' }, worn: 'rgba(255,230,200,0.10)' },
    metal:   { layers: [[8, '#3a3550'], [0, '#8e96a6']], ticks: { every: 32, col: 'rgba(40,46,60,0.5)' } },
    frost:   { layers: [[10, '#f0b8d4'], [0, '#fff2f6']], grit: '#ff6fb5' },
  };
  K.STY = STY;

  // ======================= A MAP MODULE FROM A RECIPE =====================================
  // v0.99.84 THE CLIFF PAINTER for any map: M.h gives the height; RC = the colours (or RC.cliffAt(x, y) = the
  // colours of the wall there, null = leave the ground alone); RC.CLIFF_MIN = how low a wall may start (pits)
  PC3.makeCliffs = function (M, RC) {
    var CMIN = RC.CLIFF_MIN === undefined ? 0.2 : RC.CLIFF_MIN;
    var CL = RC.CLIFF || ['#8a7a66', '#7e6f5c', '#968672'], CL_HI = RC.CLIFF_HI || '#b3a28a', CL_SEAM = RC.CLIFF_SEAM || '#4a3f34',
      LIP = RC.LIP || ['#5f9f4a', '#6aab51'], LIP_TIP = RC.LIP_TIP || '#2f5a2c';
    function ch01(a, b, s) { var h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(s | 0, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
    // v0.99.69 PERF (Mark: "it runs a little laggy"): a chunk used to read the height 67,000 times
    // (every 2 px) for its cliffs, 40 ms a chunk on the island. Now a 16 px look first: only the
    // blocks where the ground climbs (plus the 32 px the wall search reaches) are read at 2 px, on
    // demand. A chunk with no wall in it costs ~1,200 reads.
    var CS = 16, CN = C / CS + 1;
    M.CLIFF_HOT = 0.06;                                  // the 16 px height change that wakes the 2 px painter (-1: every block, the old full scan)
    function paintCliffs(g, wx, wy) {
      var i, j, HC = new Float32Array((CN + 2) * (CN + 2)), CW = CN + 2, hot = new Uint8Array(CW * CW), any = false, CHOT = M.CLIFF_HOT;
      for (j = 0; j < CW; j++) for (i = 0; i < CW; i++) HC[j * CW + i] = M.h(wx + (i - 1) * CS, wy + (j - 1) * CS);
      for (j = 0; j < CW; j++) for (i = 0; i < CW; i++) {
        var oc = j * CW + i, hc = HC[oc];
        if ((i + 1 < CW && Math.abs(HC[oc + 1] - hc) >= CHOT) || (j + 1 < CW && Math.abs(HC[oc + CW] - hc) >= CHOT)) {
          for (var bj = Math.max(0, j - 2); bj <= Math.min(CW - 1, j + 3); bj++) for (var bi = Math.max(0, i - 2); bi <= Math.min(CW - 1, i + 3); bi++) hot[bj * CW + bi] = 1;
          any = true;
        }
      }
      if (!any) return;
      var ST = 2, N = C / ST + 1, W2 = N + 2, H = new Float32Array(W2 * W2), HAS = new Uint8Array(W2 * W2), RS = CS / ST;
      function hAt(o) { if (!HAS[o]) { HAS[o] = 1; H[o] = M.h(wx + (o % W2 - 1) * ST, wy + (((o / W2) | 0) - 1) * ST); } return H[o]; }
      var COURSE = 0.75, U = 32;
      for (j = 1; j <= N; j++) for (i = 1; i <= N; i++) {
        if (!hot[(((j - 1) / RS | 0) + 1) * CW + ((i - 1) / RS | 0) + 1]) continue;
        var o = j * W2 + i, h = hAt(o), gx = (hAt(o + 1) - hAt(o - 1)) / (2 * ST) * U, gy = (hAt(o + W2) - hAt(o - W2)) / (2 * ST) * U, gs = Math.sqrt(gx * gx + gy * gy);
        if (gs < (RC.CLIFF_SLOPE || 0.55) || h < CMIN) continue;   // flat enough (under ~30 deg): the painted ground stays
        // the top of this wall: the highest ground a few cells uphill
        var ux = gx / gs, uy = gy / gs, top = h, bot = h;
        for (var k = 1; k <= 14; k++) {
          var si = Math.round(i + ux * k), sj = Math.round(j + uy * k), di = Math.round(i - ux * k), dj = Math.round(j - uy * k);
          if (si >= 0 && sj >= 0 && si < W2 && sj < W2) top = Math.max(top, hAt(sj * W2 + si));
          if (di >= 0 && dj >= 0 && di < W2 && dj < W2) bot = Math.min(bot, hAt(dj * W2 + di));
        }
        var x = wx + (i - 1) * ST, y = wy + (j - 1) * ST, col;
        if (RC.cliffAt) { var CA = RC.cliffAt(x, y); if (!CA) continue; CL = CA.CLIFF; CL_HI = CA.HI; CL_SEAM = CA.SEAM; LIP = CA.LIP; LIP_TIP = CA.TIP; }      // v0.99.84 a different wall in each place
        if (top - h < 0.28 + ch01(x >> 2, 0, 61) * 0.18) {
          col = top - h > 0.2 + ch01(x >> 2, 0, 61) * 0.18 ? LIP_TIP : LIP[(ch01(x >> 2, y >> 2, 62) * 2) | 0];     // the grass lip, a dark tip at its edge
        } else {
          var band = Math.floor((h + ch01(x >> 5, y >> 5, 63) * 0.08) / COURSE), f = (h / COURSE) - Math.floor(h / COURSE);
          var along = Math.floor(((-uy) * x + ux * y) / (18 + ch01(band, 0, 64) * 16)), seam = ch01(along, band, 65) > 0.86;
          col = f > 0.84 ? CL_HI : (f < 0.1 || seam) ? CL_SEAM : CL[(ch01(along, band, 66) * 3) | 0];
          if (h - bot < 0.4) col = CL_SEAM;                                               // the dark foot of every wall
        }
        g.fillStyle = col; g.fillRect(x, y, ST, ST);
      }
    }
    return paintCliffs;
  };
  K.make = function (id, RC) {
    // v0.99.60 a recipe may set its own play area (RC.X0 / RC.X1): the JUNGLE ISLAND is
    // double Main Street's (Mark: "each section double the size"). The 3 x 3 district
    // bands are its thirds; M.R is the chunk reach the frame, terrain and map use.
    var X0 = RC.X0 !== undefined ? RC.X0 : K.X0, X1 = RC.X1 !== undefined ? RC.X1 : K.X1, BW = (X1 - X0) / 3, B1 = X0 + BW, B2 = X0 + BW * 2;
    var M = PC3.Maps[id] = { id: id, kit: true, SECTIONS: RC.SECTIONS, SHRINES: RC.SHRINES, PORTALS: RC.PORTALS, ARENA: RC.ARENA, START: RC.START || { x: 256, y: 330 },
      X0: X0, X1: X1, BW: BW, R: Math.max(-Math.floor(X0 / C), Math.floor((X1 - 1) / C)), sea: !!RC.sea, RC: RC };
    [M.SHRINES, M.PORTALS].forEach(function (L) { L.forEach(function (s) { s.cx = Math.floor(s.x / C); s.cy = Math.floor(s.y / C); }); });
    function band(v) { return v < B1 ? 0 : v < B2 ? 1 : 2; }
    M.district = function (x, y) {
      if (x < X0 || y < X0 || x >= X1 || y >= X1) return 'border';
      return RC.GRID[band(y)][band(x)];
    };
    M.section = function (cx, cy) { return M.district(cx * C + 256, cy * C + 256); };

    // ---- the layout ----------------------------------------------------------------
    var S = { ways: [], objs: [], props: [], ponds: [], pads: [], hills: [], boxes: [], loot: { pots: [], chests: [] }, jump: {}, marks: [], reserves: [] };
    M.S = S;
    M.layout = function () { return { streets: [], paths: S.ways, buildings: [], objects: S.objs, props: S.props, pads: S.pads, loot: S.loot, ponds: S.ponds }; };

    // ---- HEIGHT: every height is a THING (E1). hills / bowls: round or oval
    // slopes; boxes: a raised deck with sloped sides all round (a frustum); pads:
    // a slab whose lip is a step (E5) -------------------------------------------------
    M.h = function (x, y) {
      var h = 0, i, d;
      for (i = 0; i < S.hills.length; i++) {
        var q = S.hills[i], dx = (x - q.x) / (q.sx || 1), dy = (y - q.y) / (q.sy || 1);
        if (Math.abs(dx) > q.r1 || Math.abs(dy) > q.r1) continue;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < q.r1) h += q.h * (1 - smooth((d - q.r0) / (q.r1 - q.r0)));
      }
      for (i = 0; i < S.boxes.length; i++) {
        var b = S.boxes[i], ox = Math.max(0, Math.abs(x - b.x) - b.hx), oy = Math.max(0, Math.abs(y - b.y) - b.hy), k = Math.max(ox, oy);
        if (k < b.s) h = Math.max(h, b.h * (1 - smooth(k / b.s)));
      }
      for (i = 0; i < S.pads.length; i++) if (inRect(x, y, S.pads[i])) { h = Math.max(h, S.pads[i].ph || 0.2); break; }
      if (TG) h = Math.max(h, terrAt(x, y));                      // v0.99.68 the TERRACES (PokéBonk's stepped land)
      if (RC.hMax) h = Math.max(h, RC.hMax(x, y));                // v0.99.63 a built flight of stairs (the temple's)
      if (RC.hExtra) h += RC.hExtra(x, y);                       // v0.99.60 the island's beach sloping into the sea
      if (PC3.Water) for (i = 0; i < S.ponds.length; i++) h += PC3.Water.basin(S.ponds[i], x, y);   // v0.99.63 a pond's bed is dug out: you sink in
      return h;
    };
    // ---- TERRACES (v0.99.68, Mark: "can we do the map?" -> the world itself, PokéBonk's way;
    // docs/pb_compare/01_map.md MAP-3.02 / 3.03 / 3.06). A recipe with RC.TERRACE gets stepped land:
    // a smooth noise field cut into LEVELS of STEP units; each step's softness comes from another
    // noise, so one map has sheer cliffs (the cliff check blocks you: hop, or find a ramp) and grassy
    // slopes. Near the paths the steps melt into the raw slope (RAMPS), RC.TERRACE.mask fades them out
    // (beaches, water, the start, the temple...), and a fill from START carves a ramp into any plateau
    // you could not reach. A 32 px grid (one unit), read bilinear; re-rolled with every zone's seed.
    var TR = RC.TERRACE || null, TG = null, TGn = 0, TCELL = 32;
    function vn(x, y, s) {
      var i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
      var a = H(i, j, s), b = H(i + 1, j, s), c = H(i, j + 1, s), d = H(i + 1, j + 1, s);
      return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
    }
    function fbm(x, y, s) { var v = 0, a = 0.5, f = 1, n = 0; for (var o = 0; o < 4; o++) { v += vn(x * f, y * f, s + o * 17) * a; n += a; a *= 0.5; f *= 2.03; } return v / n; }
    function terrAt(x, y) {
      var gx = (x - X0) / TCELL, gy = (y - X0) / TCELL, i = Math.floor(gx), j = Math.floor(gy);
      if (i < 0 || j < 0 || i >= TGn - 1 || j >= TGn - 1) return 0;
      var fx = gx - i, fy = gy - j, o = j * TGn + i;
      return TG[o] * (1 - fx) * (1 - fy) + TG[o + 1] * fx * (1 - fy) + TG[o + TGn] * (1 - fx) * fy + TG[o + TGn + 1] * fx * fy;
    }
    M.terrAt = function (x, y) { return TG ? terrAt(x, y) : 0; };
    // the steepest climb around a spot (units per unit), for keeping trees off cliff faces
    M.terrSlope = function (x, y) { if (!TG) return 0; var c = terrAt(x, y), m = 0; for (var a = 0; a < 4; a++) m = Math.max(m, Math.abs(terrAt(x + [24, -24, 0, 0][a], y + [0, 0, 24, -24][a]) - c) / 0.75); return m; };
    // BUILT THINGS keep their level ground: the terraces fade out round every deck, bridge, hut ...
    // keep (optional): marks the cells right round a built thing, where a carved ramp may not raise the ground
    function flattenBuilt(G, n, keep) {
      S.objs.forEach(function (ob) {
        if (ob.root || ob.kind === 'tree') return;
        var PADW = 280, i0 = Math.max(0, Math.floor((ob.x - PADW - X0) / TCELL)), i1 = Math.min(n - 1, Math.ceil((ob.x + ob.w + PADW - X0) / TCELL));
        var j0 = Math.max(0, Math.floor((ob.y - PADW - X0) / TCELL)), j1 = Math.min(n - 1, Math.ceil((ob.y + ob.h + PADW - X0) / TCELL));
        for (var jj = j0; jj <= j1; jj++) for (var ii = i0; ii <= i1; ii++) {
          var px2 = X0 + ii * TCELL, py2 = X0 + jj * TCELL, dx2 = Math.max(0, ob.x - px2, px2 - ob.x - ob.w), dy2 = Math.max(0, ob.y - py2, py2 - ob.y - ob.h);
          var dd = Math.max(dx2, dy2);
          G[jj * n + ii] *= smooth((dd - 100) / (PADW - 100));
          if (keep && dd < 140) keep[jj * n + ii] = 1;
        }
      });
    }
    function buildTerrace(seed) {
      TG = null;
      if (!TR) return;
      var n = TGn = Math.ceil((X1 - X0) / TCELL) + 1, G = new Float32Array(n * n), i, j, o;
      var STEP = TR.STEP || 3, LV = TR.LEVELS || 4, F = TR.FREQ || 1 / 2600, SF = TR.SOFT || [0.05, 0.45], R0 = (TR.RAMP || [40, 150])[0], R1 = (TR.RAMP || [40, 150])[1];
      for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
        var x = X0 + i * TCELL, y = X0 + j * TCELL, m = TR.mask ? TR.mask(x, y) : 1;
        if (m <= 0) continue;
        var f = Math.max(0, Math.min(1, (fbm(x * F, y * F, seed) - 0.28) / 0.46)), t = f * LV, q = Math.floor(t), fr = t - q;
        var sv = vn(x * F * 2.3, y * F * 2.3, seed + 91), w = SF[0] + (SF[1] - SF[0]) * sv * sv * sv, st = q + smooth((fr - (1 - w)) / w);   // mostly sheer, sometimes a grassy slope
        var h = st * STEP, dw = distToWays(x, y);
        if (dw < R1) h += (t * STEP - h) * smooth((R1 - dw) / (R1 - R0));      // a path: the step melts into a RAMP
        G[j * n + i] = h * m;
      }
      flattenBuilt(G, n);
      // one 3 x 3 binomial blur (PokéBonk's final field): bolder walls 2-3 cells deep, no 1-cell cracks
      var B = new Float32Array(n * n);
      for (j = 1; j < n - 1; j++) for (i = 1; i < n - 1; i++) {
        o = j * n + i;
        B[o] = (4 * G[o] + 2 * (G[o - 1] + G[o + 1] + G[o - n] + G[o + n]) + G[o - n - 1] + G[o - n + 1] + G[o + n - 1] + G[o + n + 1]) / 16;
      }
      G = B; TG = G;
      // v0.99.71: built things are levelled BEFORE the ramps are carved (levelling after them cut
      // ramps off at the foot: 15 of 30 rolls left a plateau you could not climb), and a ramp
      // never raises the ground right round a built thing (KEEP)
      var KEEP = new Uint8Array(n * n), tried = new Uint8Array(n * n);
      flattenBuilt(G, n, KEEP);
      // REACHABILITY: flood from START; a plateau you cannot reach gets a ramp carved up to it
      var maxRise = (TR.WALK || 0.9) * TCELL / 32, slope = (TR.RAMP_SLOPE || 0.4) * TCELL / 32, S0 = Math.round((M.START.y - X0) / TCELL) * n + Math.round((M.START.x - X0) / TCELL);
      var Hc = new Float32Array(n * n);
      for (j = 0; j < n; j++) for (i = 0; i < n; i++) Hc[j * n + i] = M.h(X0 + i * TCELL, X0 + j * TCELL);
      for (var pass = 0; pass < (TR.CARVES || 80); pass++) {
        var seen = new Uint8Array(n * n), Q = [S0]; seen[S0] = 1;
        while (Q.length) {
          o = Q.pop(); var oi = o % n, oj = (o / n) | 0;
          for (var k = 0; k < 4; k++) {
            var ni = oi + [1, -1, 0, 0][k], nj = oj + [0, 0, 1, -1][k];
            if (ni < 0 || nj < 0 || ni >= n || nj >= n) continue;
            var no = nj * n + ni;
            if (seen[no] || Math.abs(Hc[no] - Hc[o]) > maxRise || (TR.mask && TR.mask(X0 + ni * TCELL, X0 + nj * TCELL) < -0.5)) continue;
            seen[no] = 1; Q.push(no);
          }
        }
        // the biggest unreached raised piece: its lowest edge next to reached ground
        var best = null;
        for (o = 0; o < n * n; o++) {
          if (seen[o] || tried[o] || G[o] < STEP * 0.5) continue;
          var bi = o % n, bj = (o / n) | 0;
          for (var k2 = 0; k2 < 4; k2++) {
            var ri = bi + [1, -1, 0, 0][k2], rj = bj + [0, 0, 1, -1][k2];
            if (ri < 0 || rj < 0 || ri >= n || rj >= n) continue;
            var ro = rj * n + ri;
            if (!seen[ro]) continue;
            var dh = Hc[o] - Hc[ro];
            if (dh > 0 && (!best || dh < best.dh)) best = { o: o, i: bi, j: bj, di: ri - bi, dj: rj - bj, dh: dh };
          }
        }
        if (!best) break;
        tried[best.o] = 1;                                  // an edge whose ramp cannot land is not tried again
        // carve: from the plateau's edge outward, a 3-cell-wide ramp falling at RAMP_SLOPE
        var top = Hc[best.o];
        for (var s2 = 1; s2 < 200; s2++) {
          var target = top - s2 * slope, any = false;
          for (var wdt = -1; wdt <= 1; wdt++) {
            var ci = best.i + best.di * s2 + (best.dj ? wdt : 0), cj = best.j + best.dj * s2 + (best.di ? wdt : 0);
            if (ci < 0 || cj < 0 || ci >= n || cj >= n) continue;
            var co = cj * n + ci;
            if (KEEP[co]) continue;
            if (Hc[co] < target) { G[co] = Math.max(G[co], target); Hc[co] = Math.max(Hc[co], target); any = true; }
          }
          if (!any) break;
        }
      }
      M.terraceCarves = pass;
    }
    M.flat = function (x, y, r) {
      var h0 = M.h(x, y);
      for (var a = 0; a < 8; a++) if (Math.abs(M.h(x + Math.cos(a * 0.785) * r, y + Math.sin(a * 0.785) * r) - h0) > 0.04) return false;
      return true;
    };

    // ---- ways (streets, roads, paths), as polylines ------------------------------------
    // side: the sidewalk width of a road (props may stand there, never in the lane)
    function way(style, pts, w, opt) {
      var o = { style: style, pts: pts, w: w, side: 0 }, f;
      if (opt) for (f in opt) o[f] = opt[f];
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      pts.forEach(function (p) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
      o.bb = { x: x0 - w, y: y0 - w, w: x1 - x0 + w * 2, h: y1 - y0 + w * 2 };
      S.ways.push(o); return o;
    }
    function line(style, x0, y0, x1, y1, w, opt) { return way(style, [{ x: x0, y: y0 }, { x: x1, y: y1 }], w, opt); }
    function wobble(style, a, b, w, n, amp, salt, opt) {
      var pts = [], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      for (var i = 0; i <= n; i++) { var t = i / n, wv = Math.sin(t * Math.PI) * Math.sin(t * 6.3 + salt) * amp; pts.push({ x: a.x + dx * t + nx * wv, y: a.y + dy * t + ny * wv }); }
      return way(style, pts, w, opt);
    }
    function loop(style, cx, cy, rx, ry, w, n, wob, salt, opt) {
      var pts = [];
      for (var i = 0; i <= n; i++) { var a = i / n * Math.PI * 2, r = 1 + Math.sin(a * 3 + salt) * (wob || 0); pts.push({ x: cx + Math.cos(a) * rx * r, y: cy + Math.sin(a) * ry * r }); }
      return way(style, pts, w, opt);
    }
    // distance from a point to a way's EDGE (negative inside it)
    function wayDist(Wy, x, y) {
      var L = Wy.pts, best = 1e9;
      if (!inRect(x, y, Wy.bb, 400)) return 1e9;
      for (var i = 0; i < L.length - 1; i++) {
        var a = L[i], b = L[i + 1], ex = b.x - a.x, ey = b.y - a.y, t = ((x - a.x) * ex + (y - a.y) * ey) / (ex * ex + ey * ey || 1);
        t = Math.max(0, Math.min(1, t));
        var dx = a.x + ex * t - x, dy = a.y + ey * t - y, d = dx * dx + dy * dy;
        if (d < best) best = d;
      }
      return Math.sqrt(best) - Wy.w / 2;
    }
    function distToWays(x, y, f) {
      var best = 1e9;
      for (var i = 0; i < S.ways.length; i++) { if (f && !f(S.ways[i])) continue; var d = wayDist(S.ways[i], x, y); if (d < best) best = d; }
      return best;
    }
    M.distToPaths = function (x, y) { return distToWays(x, y); };
    // the lane: a road's carriageway, or the whole width of a path (O3)
    function inLane(x, y, pad) {
      for (var i = 0; i < S.ways.length; i++) { var Wy = S.ways[i]; if (wayDist(Wy, x, y) < -(Wy.side || 0) + (pad || 0)) return true; }
      return false;
    }

    // ---- objects (solids drawn as models) and props ---------------------------------
    var PROP_R = { lamp: 10, bench: 22, bin: 10, hydrant: 9, planter: 16, bush: 16, bollard: 7, cone: 8, barrier: 24, flood: 12, fountain: 64, lantern: 10, fence: 10, pipes: 16 };
    function prop(k, x, y, rot, extra) { var o = { k: k, x: x, y: y, rot: rot || 0, ms: true }; if (extra) for (var f in extra) o[f] = extra[f]; S.props.push(o); return o; }
    function obj(kind, x, y, w, h, fl, extra) {
      // v0.99.85 a rope bridge over a chunk border is laid in two pieces: floors are looked up one chunk at a time,
      // so you used to fall through the half that lay in the next one
      if (kind === 'bridge' && extra && extra.float) {
        var hzB = w >= h, a0 = hzB ? x : y, a1 = a0 + (hzB ? w : h), cut = (Math.floor(a0 / C) + 1) * C;
        if (extra.hz === undefined) extra.hz = hzB;
        hzB = extra.hz; a0 = hzB ? x : y; a1 = a0 + (hzB ? w : h); cut = (Math.floor(a0 / C) + 1) * C;
        if (cut < a1 - 1) { if (hzB) { obj(kind, x, y, cut - x, h, fl, extra); return obj(kind, cut, y, a1 - cut, h, fl, extra); } obj(kind, x, y, w, cut - y, fl, extra); return obj(kind, x, cut, w, a1 - cut, fl, extra); }
      }
      var o = { kind: kind, x: x, y: y, w: w, h: h, _fl: fl };
      if (extra) for (var f in extra) o[f] = extra[f];
      if (o.root) sink(o);
      S.objs.push(o); return o;
    }
    function tree(x, y, s, pine, what, v) { if (!what && RC.treeOf) { var tk = RC.treeOf(x, y, s, pine, M.district(x, y)); if (tk) { what = tk.what; v = tk.v; s = tk.s || s; pine = false; } } var r = what ? ({ giant: 26, jtree: 18, banana: 12 }[what] || 16) : 14; return obj('tree', x - r, y - r, r * 2, r * 2, 2, { s: s, pine: !!pine, what: what || null, root: !!what, v: v || 0 }); }   // v0.99.62 v: the variant
    // v0.99.60 a ROOTED thing (a jungle tree, a boulder, a wreck) may stand on a slope:
    // it is sunk by the ground's drop round its footprint, so no edge ever floats
    function sink(o) {
      var cx = o.x + o.w / 2, cy = o.y + o.h / 2, r = Math.min(Math.max(o.w, o.h) / 2, 60), h0 = M.h(cx, cy), lo = h0;
      for (var a = 0; a < 8; a++) lo = Math.min(lo, M.h(cx + Math.cos(a * 0.785) * r, cy + Math.sin(a * 0.785) * r));
      o.y0 = lo - h0;
    }
    function nearSpecial(x, y, r) {
      var i;
      for (i = 0; i < M.SHRINES.length; i++) if (Math.hypot(M.SHRINES[i].x - x, M.SHRINES[i].y - y) < 130 + r) return true;
      for (i = 0; i < M.PORTALS.length; i++) if (Math.hypot(M.PORTALS[i].x - x, M.PORTALS[i].y - y) < 120 + r) return true;
      if (Math.hypot(M.START.x - x, M.START.y - y) < 150 + r) return true;
      return false;
    }
    // is a circle clear of objects, props, ponds, lanes and the special spots (and flat)?
    function clearOf(x, y, r, opt) {
      opt = opt || {};
      var i, jk;
      for (jk in S.jump) if (Math.abs(S.jump[jk].x - x) < r + 34 && Math.abs(S.jump[jk].y - y) < r + 34) return false;      // v0.99.88 never on top of a jump pad
      if (x < X0 + 40 + r || y < X0 + 40 + r || x > X1 - 40 - r || y > X1 - 40 - r) return false;
      for (i = 0; i < S.objs.length; i++) { var o = S.objs[i]; if (o.kind === 'post') { if (inRect(x, y, o, r + 4)) return false; continue; } if (inRect(x, y, o, r + (opt.objPad === undefined ? 10 : opt.objPad))) return false; }
      for (i = 0; i < S.props.length; i++) { var p = S.props[i], pr = PROP_R[p.k] || 10; if (p.k === 'fence') { if (fenceHit(p, x, y, r + 6)) return false; continue; } if (Math.hypot(p.x - x, p.y - y) < r + pr + (opt.propPad || 4)) return false; }
      if (!opt.special) {
        if (nearSpecial(x, y, r)) return false;
        if (!opt.arenaOk && Math.hypot(M.ARENA.x - x, M.ARENA.y - y) < 470 + r) return false;
      }
      for (i = 0; i < S.ponds.length; i++) { var pd = S.ponds[i]; if (pd.rect ? inRect(x, y, pd.rect, r + 16) : Math.hypot(pd.x - x, pd.y - y) < pd.r + r + 20) return false; }
      if (!opt.laneOk && inLane(x, y, r)) return false;
      if (!opt.flatOk && !M.flat(x, y, r + 24)) return false;
      return true;
    }
    // a picket fence prop: a segment of length len, centred, turned by rot
    function fenceHit(p, x, y, r) {
      var c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0), lx = (x - p.x) * c + (y - p.y) * s, ly = -(x - p.x) * s + (y - p.y) * c;
      return Math.abs(lx) < p.len / 2 + r && Math.abs(ly) < r;
    }
    M.clearOf = clearOf;
    function cluster(cx0, cy0, n, spread, pineP, R, opt) {
      var put = 0;
      for (var t = 0; t < n * 6 && put < n; t++) {
        var a = R() * 6.28, rr = Math.sqrt(R()) * spread, tx = cx0 + Math.cos(a) * rr, ty = cy0 + Math.sin(a) * rr;
        if (distToWays(tx, ty) < 30 || !clearOf(tx, ty, 16, opt || { objPad: 14 })) continue;
        tree(tx, ty, 0.85 + R() * 0.45, R() < pineP); put++;
      }
      return put;
    }
    // lamps beside a way (P1): every `every` px, alternating sides, facing the way
    function lampsAlong(Wy, every, kind, opt) {
      var L = Wy.pts, acc = every * 0.5, side = 1, put = 0;
      kind = kind || 'lamp';
      for (var i = 1; i < L.length; i++) {
        var sx = L[i].x - L[i - 1].x, sy = L[i].y - L[i - 1].y, sl = Math.hypot(sx, sy);
        if (sl < 1) continue;
        var nx = -sy / sl, ny = sx / sl;
        for (var t = 0; t < sl; t += 8) {
          acc += 8;
          if (acc < every) continue;
          var px = L[i - 1].x + sx * t / sl, py = L[i - 1].y + sy * t / sl;
          var off = Wy.side ? Wy.w / 2 - Wy.side / 2 : Wy.w / 2 + 16, lx = px + nx * side * off, ly = py + ny * side * off;
          if (!opt || !opt.skip || !opt.skip(lx, ly)) {
            if (clearOf(lx, ly, 10, { laneOk: !!Wy.side, objPad: 8 })) { prop(kind, lx, ly, Math.atan2(-ny * side, -nx * side) + (kind === 'lantern' ? 0 : 0)); put++; acc = 0; side = -side; }
          }
        }
      }
      return put;
    }
    // benches beside a way facing it (P3), a bin next to some (P4), a picnic pot behind (P9)
    function benchesAlong(Wy, every, R, chance) {
      var L = Wy.pts, acc = every * 0.3, side = -1;
      for (var i = 1; i < L.length; i++) {
        var sx = L[i].x - L[i - 1].x, sy = L[i].y - L[i - 1].y, sl = Math.hypot(sx, sy);
        if (sl < 1) continue;
        var nx = -sy / sl, ny = sx / sl;
        for (var t = 0; t < sl; t += 10) {
          acc += 10;
          if (acc < every) continue;
          acc = 0; side = -side;
          if (R() > (chance === undefined ? 0.6 : chance)) continue;
          var px = L[i - 1].x + sx * t / sl, py = L[i - 1].y + sy * t / sl, off = Wy.side ? Wy.w / 2 - Wy.side / 2 : Wy.w / 2 + 24;
          var bx = px + nx * side * off, by = py + ny * side * off;
          if (!clearOf(bx, by, 22, { laneOk: !!Wy.side })) continue;
          prop('bench', bx, by, Math.atan2(nx * side, -ny * side));
          var ux = sx / sl, uy = sy / sl;
          if (R() < 0.6 && clearOf(bx + ux * 36, by + uy * 36, 10, { laneOk: !!Wy.side })) prop('bin', bx + ux * 36, by + uy * 36, 0);
          S.loot.pots.push({ x: bx + nx * side * 46, y: by + ny * side * 46, why: 'picnic' });
        }
      }
    }
    // a ring of props round a centre (benches facing in, lamps, standing stones)
    function ring(k, cx0, cy0, r, n, a0, extra, faceIn) {
      for (var i = 0; i < n; i++) {
        var a = a0 + i / n * Math.PI * 2, x = cx0 + Math.cos(a) * r, y = cy0 + Math.sin(a) * r;
        var o = prop(k, x, y, faceIn ? Math.atan2(cx0 - x, -(cy0 - y)) : 0, extra);
        o.ring = true;
      }
    }
    // a random open spot inside a box (for clusters, chests, rocks)
    function spot(box, r, R, opt, tries) {
      for (var t = 0; t < (tries || 60); t++) {
        var x = box.x + r + R() * (box.w - r * 2), y = box.y + r + R() * (box.h - r * 2);
        if (opt && opt.wayPad !== undefined && distToWays(x, y) < opt.wayPad + r) continue;
        if (opt && opt.inDist && M.district(x, y) !== opt.inDist) continue;
        if (clearOf(x, y, r, opt)) return { x: x, y: y };
      }
      return null;
    }
    function dbox(id) {                          // a district's box (px)
      for (var j = 0; j < 3; j++) for (var i = 0; i < 3; i++) if (RC.GRID[j][i] === id) {
        var bx = [X0, B1, B2][i], by = [X0, B1, B2][j];
        return { x: bx, y: by, w: BW, h: BW };
      }
      return null;
    }
    // chests in open clearings of a district, spaced out (P9)
    function chestsIn(dist, n, R, opt) {
      var B = dbox(dist), put = 0;
      for (var t = 0; t < 160 * Math.max(1, n / 9) && put < n; t++) {          // v0.99.60 a bigger district gets more tries
        var x = B.x + 60 + R() * (B.w - 120), y = B.y + 60 + R() * (B.h - 120);
        if (distToWays(x, y) < 30) continue;
        if (S.loot.chests.some(function (c) { return Math.hypot(c.x - x, c.y - y) < 280; })) continue;
        if (clearOf(x, y, 40, opt || { objPad: 16 })) { S.loot.chests.push({ x: x, y: y, why: 'clearing' }); put++; }
      }
    }
    // a rectangle (a house lot) clear of objects, props, ponds, lanes and the specials, and flat
    function rectClear(r, pad) {
      var i;
      pad = pad === undefined ? 12 : pad;
      if (r.x < X0 + 50 || r.y < X0 + 50 || r.x + r.w > X1 - 50 || r.y + r.h > X1 - 50) return false;
      for (i = 0; i < S.objs.length; i++) { var o = S.objs[i]; if (r.x < o.x + o.w + pad && r.x + r.w + pad > o.x && r.y < o.y + o.h + pad && r.y + r.h + pad > o.y) return false; }
      for (var jk2 in S.jump) { var jp = S.jump[jk2]; if (jp.x > r.x - 34 && jp.x < r.x + r.w + 34 && jp.y > r.y - 34 && jp.y < r.y + r.h + 34) return false; }      // v0.99.88 nor a building on one
      for (i = 0; i < S.reserves.length; i++) { var q = S.reserves[i]; if (r.x < q.x + q.w && r.x + r.w > q.x && r.y < q.y + q.h && r.y + r.h > q.y) return false; }   // kept open (a square, a pocket park)
      for (i = 0; i < S.props.length; i++) { var p = S.props[i]; if (inRect(p.x, p.y, r, (PROP_R[p.k] || 10) + 4)) return false; }
      for (i = 0; i < S.ponds.length; i++) { var pd = S.ponds[i]; if (pd.rect ? (r.x < pd.rect.x + pd.rect.w + pad && r.x + r.w + pad > pd.rect.x && r.y < pd.rect.y + pd.rect.h + pad && r.y + r.h + pad > pd.rect.y) : inRect(pd.x, pd.y, r, pd.r + pad)) return false; }
      var cx = r.x + r.w / 2, cy = r.y + r.h / 2, rad = Math.hypot(r.w, r.h) / 2;
      if (nearSpecial(cx, cy, rad - 30)) return false;
      if (Math.hypot(M.ARENA.x - cx, M.ARENA.y - cy) < 470 + rad - 20) return false;
      for (var a = 0; a <= 2; a++) for (var b = 0; b <= 2; b++) if (inLane(r.x + r.w * a / 2, r.y + r.h * b / 2, 6)) return false;
      // flat (P8): the lot and a 20 px margin all at one height (sampled on a grid, so a long thin lot is not tested as a big circle)
      var h0 = M.h(cx, cy);
      for (a = 0; a <= 4; a++) for (b = 0; b <= 4; b++) if (Math.abs(M.h(r.x - 20 + (r.w + 40) * a / 4, r.y - 20 + (r.h + 40) * b / 4) - h0) > 0.04) return false;
      return true;
    }
    var api = { way: way, rectClear: rectClear, line: line, wobble: wobble, loop: loop, distToWays: distToWays, inLane: inLane, prop: prop, obj: obj, tree: tree, cluster: cluster,
      lampsAlong: lampsAlong, benchesAlong: benchesAlong, ring: ring, spot: spot, dbox: dbox, chestsIn: chestsIn, clearOf: clearOf, nearSpecial: nearSpecial,
      S: S, M: M, FH: 1.5, pot: function (x, y, why) { S.loot.pots.push({ x: x, y: y, why: why || 'spot' }); }, chest: function (x, y, why) { S.loot.chests.push({ x: x, y: y, why: why || 'spot' }); },
      hill: function (o) { S.hills.push(o); return o; }, reserve: function (r) { S.reserves.push(r); return r; }, deck: function (o) { S.boxes.push(o); return o; }, pad: function (o) { S.pads.push(o); return o; },
      pond: function (o) { S.ponds.push(o); return o; }, jump: function (x, y) { S.jump[Math.floor(x / C) + ',' + Math.floor(y / C)] = { x: x, y: y }; } };

    // ======================= BUILD ===================================================
    M.build = function () {
      var D = PC3.District, R = rng((D.seed || 1) * 7919 + 29 + id.length * 101);
      S.ways.length = 0; S.objs.length = 0; S.props.length = 0; S.ponds.length = 0; S.pads.length = 0; S.hills.length = 0; S.boxes.length = 0; S.marks.length = 0; S.reserves.length = 0;
      S.loot = { pots: [], chests: [] }; S.jump = {};
      api.R = R;
      RC.build(api, R);
      if (TR) {
        buildTerrace(((D.seed || 1) * 131 + 7) | 0);
        var CLF = TR.TREE_SLOPE || 0.9;
        S.objs = S.objs.filter(function (o) { if (o.kind !== 'tree' && !o.root) return true; return M.terrSlope(o.x + o.w / 2, o.y + o.h / 2) < CLF; });
        S.objs.forEach(function (o) { if (o.root) sink(o); });
        S.props = S.props.filter(function (p) { return p.k === 'fence' || M.flat(p.x, p.y, PROP_R[p.k] || 10); });   // props stand only on flat ground (P3)
        S.loot.pots = S.loot.pots.filter(function (p) { return M.terrSlope(p.x, p.y) < 0.4; });
        S.loot.chests = S.loot.chests.filter(function (p) { return M.terrSlope(p.x, p.y) < 0.4; });
      }
      // every loot spot must be clear (P9); checked again here after every prop is down
      S.loot.pots = S.loot.pots.filter(function (p) { return !inLane(p.x, p.y, 14) && clearOf(p.x, p.y, 13, { laneOk: true, objPad: 6 }); });
      S.loot.chests = S.loot.chests.filter(function (p) { return !inLane(p.x, p.y, 20) && clearOf(p.x, p.y, 26, { laneOk: true, objPad: 12, arenaOk: true }); });
      M.built = D.seed;
    };

    // ======================= SOLIDS (per chunk) ==========================================
    M.solids = function (cx, cy) {
      var out = [], x0 = cx * C, y0 = cy * C;
      if (M.section(cx, cy) === 'border') { out.push({ x: x0, y: y0, w: C, h: C, _fl: 12, kind: 'barrier', border: true }); return out; }
      function mine(o) { var mx = o.x + o.w / 2, my = o.y + o.h / 2; return mx >= x0 && mx < x0 + C && my >= y0 && my < y0 + C; }
      S.objs.forEach(function (o) { if (mine(o)) out.push(o); });
      S.ponds.forEach(function (pd) {
        if (Math.floor(pd.x / C) !== cx || Math.floor(pd.y / C) !== cy) return;
        if (PC3.Water && PC3.Water.wade(pd)) return;                     // v0.99.63 water you wade into (no wall)
        if (pd.rect) { out.push({ x: pd.rect.x, y: pd.rect.y, w: pd.rect.w, h: pd.rect.h, _fl: 0, kind: 'water', pond: pd }); return; }
        var hs = pd.r * 0.78;
        out.push({ x: pd.x - hs, y: pd.y - hs, w: hs * 2, h: hs * 2, _fl: 0, kind: 'water', pond: pd });
      });
      return out;
    };
    M.propsIn = function (cx, cy) {
      var x0 = cx * C, y0 = cy * C;
      return S.props.filter(function (p) { return p.x >= x0 && p.x < x0 + C && p.y >= y0 && p.y < y0 + C; });
    };
    M.padAt = function (cx, cy) { return S.jump[cx + ',' + cy] || null; };
    // v0.99.60 GROUND RULES: wading water slows you (0..1), hot ground hurts, and
    // past the shore the surf pushes you back (RC.slowAt / hurtAt / shore)
    M.extras = function (sc) { return RC.meshes ? RC.meshes(sc, api) || [] : []; };   // v0.99.63 a stage's own built meshes (the temple's blocks)
    M.slowAt = function (x, y) {
      var k = RC.slowAt ? RC.slowAt(x, y, api) : 1;
      if (PC3.Water) for (var i = 0; i < S.ponds.length; i++) if (PC3.Water.inPond(S.ponds[i], x, y, 0.9)) k = Math.min(k, 0.62);   // v0.99.63 wading
      return k;
    };
    // v0.99.63 the animated water surfaces (water3d.js): every 'water' pond + the recipe's own (a river, the sea)
    M.water = function () {
      var out = [];
      S.ponds.forEach(function (pd) { if (PC3.Water && PC3.Water.wade(pd)) out.push({ kind: 'disc', x: pd.x, y: pd.y, r: pd.r, ry: pd.ry, level: M.h(pd.x + pd.r + 8, pd.y) - 0.12 }); });
      return out.concat(RC.water ? RC.water(api) : []);
    };
    M.hurtAt = function (x, y) { return RC.hurtAt ? RC.hurtAt(x, y, api) : 0; };
    M.shore = RC.shore || null;

    // ======================= PAINT ======================================================
    function paintWay(g, Wy) {
      var st = STY[Wy.style] || STY.paved, L = Wy.pts, j;
      g.lineCap = Wy.cap || 'round'; g.lineJoin = 'round';
      st.layers.forEach(function (ly) {
        var w = ly[0] === -1 ? Wy.w - Wy.side * 2 + 4 : ly[0] === -2 ? Wy.w - Wy.side * 2 : Wy.w + ly[0];
        if (w <= 0) return;
        g.strokeStyle = ly[1]; g.lineWidth = w;
        g.beginPath(); g.moveTo(L[0].x, L[0].y); for (j = 1; j < L.length; j++) g.lineTo(L[j].x, L[j].y); g.stroke();
      });
      // cross ticks (slab joints / bricks), a worn middle, lane dashes, a glowing seam
      var inner = st.road ? Wy.w - Wy.side * 2 : Wy.w;
      for (j = 1; j < L.length; j++) {
        var a = L[j - 1], b = L[j], dx = b.x - a.x, dy = b.y - a.y, sl = Math.hypot(dx, dy);
        if (sl < 1) continue;
        var ux = dx / sl, uy = dy / sl, nx = -uy, ny = ux, t;
        if (st.ticks) { g.fillStyle = st.ticks.col; for (t = (Wy.tick0 || 0); t < sl; t += st.ticks.every) { var px = a.x + ux * t, py = a.y + uy * t; g.save(); g.translate(px, py); g.rotate(Math.atan2(uy, ux)); g.fillRect(0, -inner / 2, 2, inner); g.restore(); } }
        if (st.grit) { g.fillStyle = st.grit; for (t = 0; t < sl; t += 9) { var r = H((a.x + t) | 0, (a.y + t) | 0, 7); if (r < 0.5) g.fillRect((a.x + ux * t + nx * (r - 0.25) * inner * 1.6) | 0, (a.y + uy * t + ny * (r - 0.25) * inner * 1.6) | 0, 3, 2); } }
        if (st.dash && Wy.w >= 96) { g.fillStyle = st.dash; for (t = 10; t < sl - 10; t += 40) { g.save(); g.translate(a.x + ux * t, a.y + uy * t); g.rotate(Math.atan2(uy, ux)); g.fillRect(0, -2, 18, 4); g.restore(); } }
      }
      if (st.worn) { g.strokeStyle = st.worn; g.lineWidth = Wy.w * 0.35; g.beginPath(); g.moveTo(L[0].x, L[0].y); for (j = 1; j < L.length; j++) g.lineTo(L[j].x, L[j].y); g.stroke(); }
      if (st.seam) {
        g.strokeStyle = 'rgba(53,208,255,0.25)'; g.lineWidth = 12; g.beginPath(); g.moveTo(L[0].x, L[0].y); for (j = 1; j < L.length; j++) g.lineTo(L[j].x, L[j].y); g.stroke();
        g.strokeStyle = st.seam; g.lineWidth = 4; g.stroke();
      }
      if (Wy.style === 'service') {                // hazard stripes along both edges (axis-aligned service roads)
        for (j = 1; j < L.length; j++) {
          var A = L[j - 1], B = L[j], hz = A.y === B.y, lo = hz ? Math.min(A.x, B.x) : Math.min(A.y, B.y), hi = hz ? Math.max(A.x, B.x) : Math.max(A.y, B.y), hw = Wy.w / 2;
          for (var s2 = Math.floor(lo / 32) * 32; s2 < hi; s2 += 32) {
            g.fillStyle = (Math.floor(s2 / 32) & 1) ? '#f2c33c' : '#191627';
            if (hz) { g.fillRect(s2, A.y - hw, 32, 8); g.fillRect(s2, A.y + hw - 8, 32, 8); } else { g.fillRect(A.x - hw, s2, 8, 32); g.fillRect(A.x + hw - 8, s2, 8, 32); }
          }
          g.fillStyle = 'rgba(255,255,255,0.5)';                                // lane dashes either side of the seam
          if (Wy.w >= 96) for (var d2 = Math.floor(lo / 48) * 48; d2 < hi; d2 += 48) { if (hz) { g.fillRect(d2, A.y - Wy.w / 4 - 1, 20, 3); g.fillRect(d2, A.y + Wy.w / 4 - 1, 20, 3); } else { g.fillRect(A.x - Wy.w / 4 - 1, d2, 3, 20); g.fillRect(A.x + Wy.w / 4 - 1, d2, 3, 20); } }
        }
      }
    }
    function paintPond(g, pd) {
      var look = pd.look || 'water';
      if (pd.rect) {
        var r = pd.rect, rim = look === 'pool' ? '#f2f0ea' : look === 'goo' ? '#3a3550' : look === 'slime' ? '#5a5470' : '#c9b078';
        var deep = { water: '#4fa3d8', pool: '#4fb8e8', goo: '#8a3ac0', slime: '#5fb03a' }[look], lite = { water: '#7fc4ea', pool: '#7fd4f4', goo: '#b45ce8', slime: '#8fe04a' }[look];
        g.fillStyle = rim; g.fillRect(r.x - 12, r.y - 12, r.w + 24, r.h + 24);
        g.fillStyle = deep; g.fillRect(r.x, r.y, r.w, r.h);
        g.fillStyle = lite; if (r.w > r.h) g.fillRect(r.x, r.y, r.w, r.h * 0.3); else g.fillRect(r.x, r.y, r.w * 0.3, r.h);
        g.fillStyle = 'rgba(255,255,255,0.35)';
        for (var k = 0; k < 6; k++) g.fillRect(r.x + H(k, r.x | 0, 3) * (r.w - 30), r.y + H(k, r.y | 0, 4) * (r.h - 6), 22, 3);
        return;
      }
      if (look === 'pool') {
        g.fillStyle = '#f2f0ea'; g.fillRect(pd.x - pd.r - 10, pd.y - pd.r - 10, pd.r * 2 + 20, pd.r * 2 + 20);
        g.fillStyle = '#4fb8e8'; g.fillRect(pd.x - pd.r, pd.y - pd.r, pd.r * 2, pd.r * 2);
        g.fillStyle = '#7fd4f4'; g.fillRect(pd.x - pd.r, pd.y - pd.r, pd.r * 0.7, pd.r * 2);
        g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(pd.x - pd.r * 0.3, pd.y - pd.r * 0.5, pd.r * 0.5, 4);
        return;
      }
      var COL = { water: ['#c9b078', '#4fa3d8', '#3a86c0', 'rgba(255,255,255,0.35)'], goo: ['#3a3550', '#8a3ac0', '#b45ce8', 'rgba(230,190,255,0.7)'], slime: ['#5a5470', '#5fb03a', '#8fe04a', 'rgba(220,255,180,0.7)'] }[look];
      g.fillStyle = COL[0]; g.beginPath(); g.ellipse(pd.x, pd.y, pd.r + 14, (pd.ry || pd.r) + 14, 0, 0, 6.29); g.fill();
      g.fillStyle = COL[1]; g.beginPath(); g.ellipse(pd.x, pd.y, pd.r, pd.ry || pd.r, 0, 0, 6.29); g.fill();
      g.fillStyle = COL[2]; g.beginPath(); g.ellipse(pd.x + (look === 'water' ? 8 : -8), pd.y + (look === 'water' ? 10 : -6), pd.r * 0.68, (pd.ry || pd.r) * 0.68, 0, 0, 6.29); g.fill();
      g.fillStyle = COL[3];
      if (look === 'water') g.fillRect(pd.x - pd.r * 0.4, pd.y - (pd.ry || pd.r) * 0.45, pd.r * 0.3, 4);
      else for (var bb = 0; bb < 7; bb++) { g.beginPath(); g.arc(pd.x + Math.cos(bb * 1.3) * pd.r * 0.55, pd.y + Math.sin(bb * 1.7) * (pd.ry || pd.r) * 0.55, 4 + (bb % 3) * 2, 0, 6.29); g.fill(); }
    }
    function paintPad(g, P, wx, wy) {
      var look = P.look || 'concrete', x, y;
      g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(P.x + 4, P.y + 6, P.w, P.h);
      var base = { concrete: '#c9c7c0', metal: '#a9b2c0', platform: '#bdb6ae', stone: '#b8ad9a', court: '#5fa0c8' }[look] || '#c9c7c0';
      g.fillStyle = base; g.fillRect(P.x, P.y, P.w, P.h);
      var step = look === 'metal' ? 48 : 64;
      g.fillStyle = look === 'metal' ? 'rgba(40,46,60,0.4)' : 'rgba(0,0,0,0.12)';
      for (x = P.x + step; x < P.x + P.w; x += step) g.fillRect(x, P.y, 2, P.h);
      for (y = P.y + step; y < P.y + P.h; y += step) g.fillRect(P.x, y, P.w, 2);
      speckle(g, Math.max(P.x, wx), Math.max(P.y, wy), Math.min(P.x + P.w, wx + C) - Math.max(P.x, wx), Math.min(P.y + P.h, wy + C) - Math.max(P.y, wy), 4, 51, 0.04, 'rgba(255,255,255,0.25)', 3);
      g.fillStyle = look === 'platform' ? '#f2c33c' : 'rgba(255,255,255,0.55)';
      var e = look === 'platform' ? 10 : 3;
      g.fillRect(P.x, P.y, P.w, e); g.fillRect(P.x, P.y + P.h - e, P.w, e); g.fillRect(P.x, P.y, e, P.h); g.fillRect(P.x + P.w - e, P.y, e, P.h);
    }
    // ---- CLIFFS (v0.99.67, Step 1 part 2; PokéBonk's walls, our own painter) --------------
    // The ground is painted from above and stretched down a slope, so a cliff used to be a
    // smear. Here every 4 px cell whose ground climbs steeper than ~45 deg is repainted BY
    // HEIGHT: stone COURSES (one row of blocks per 0.55 units, each block a lit top edge and dark
    // seams), dark at the FOOT, and a GRASS LIP hanging over the TOP with a dark tip. On the
    // wall the height bands become horizontal rows. Colours: RC.CLIFF / RC.LIP, else stone + grass.
    var paintCliffs = PC3.makeCliffs(M, RC);              // v0.99.84 shared with Main Street
    // two bake steps: 'ground' then 'roofs' (here: no rooftops, just the props)
    M.paint = function (g, cx, cy, part) {
      var wx = cx * C, wy = cy * C, sec = M.section(cx, cy);
      if (part === 'roofs') return sec === 'border' ? [] : M.propsIn(cx, cy);
      g.save(); g.translate(-wx, -wy); g.imageSmoothingEnabled = false;
      if (sec === 'border' && RC.borderPaint) { RC.borderPaint(g, wx, wy, cx, cy, api); g.restore(); return part === 'ground' ? null : []; }   // v0.99.60 the sea
      if (sec === 'border') {
        // beyond the quarantine field: nothing, the ground fades into the fog (X1)
        var sky = PC3.scene ? PC3.scene.clearColor : { r: 0.6, g: 0.8, b: 0.95 }, fog = 'rgb(' + ((sky.r * 255) | 0) + ',' + ((sky.g * 255) | 0) + ',' + ((sky.b * 255) | 0) + ')';
        g.fillStyle = fog; g.fillRect(wx, wy, C, C);
        var edgeCol = RC.EDGE || 'rgba(176,182,196,0.85)';
        [[X0, 'x', -1], [X1, 'x', 1], [X0, 'y', -1], [X1, 'y', 1]].forEach(function (e) {
          var edge = e[0], ax = e[1], dir = e[2], lo = ax === 'x' ? wx : wy, hi = lo + C;
          if (dir < 0 ? !(edge > lo - 260 && edge <= hi + 1) : !(edge >= lo - 1 && edge < hi + 260)) return;
          var gr = ax === 'x' ? g.createLinearGradient(edge, 0, edge + dir * 260, 0) : g.createLinearGradient(0, edge, 0, edge + dir * 260);
          gr.addColorStop(0, edgeCol); gr.addColorStop(1, fog);
          g.fillStyle = gr;
          if (ax === 'x') g.fillRect(dir < 0 ? edge - 260 : edge, wy, 260, C); else g.fillRect(wx, dir < 0 ? edge - 260 : edge, C, 260);
        });
        g.restore();
        return part === 'ground' ? null : [];
      }
      RC.ground(g, wx, wy, sec, cx, cy, api);
      if (RC.under) RC.under(g, wx, wy, sec, cx, cy, api);
      S.pads.forEach(function (P) { if (overl(P, wx, wy)) paintPad(g, P, wx, wy); });
      S.ways.forEach(function (Wy) { if (Wy.under) return; if (overl(Wy.bb, wx, wy)) paintWay(g, Wy); });
      S.ponds.forEach(function (pd) {
        var r = pd.rect || { x: pd.x - pd.r - 20, y: pd.y - (pd.ry || pd.r) - 20, w: pd.r * 2 + 40, h: (pd.ry || pd.r) * 2 + 40 };
        if (overl({ x: r.x - 20, y: r.y - 20, w: r.w + 40, h: r.h + 40 }, wx, wy)) paintPond(g, pd);
      });
      if (RC.over) RC.over(g, wx, wy, sec, cx, cy, api);
      if (RC.CLIFFS !== false) paintCliffs(g, wx, wy);      // v0.99.67 stone courses + a grass lip on every steep wall
      // soft shadows under the big things (painted under the models)
      S.objs.forEach(function (o) {
        if (!overl({ x: o.x - 40, y: o.y - 40, w: o.w + 80, h: o.h + 80 }, wx, wy)) return;
        if (o.kind === 'tree') { g.fillStyle = 'rgba(20,50,20,0.16)'; g.beginPath(); g.arc(o.x + o.w / 2 + 6, o.y + o.h / 2 + 8, 34 * (o.s || 1), 0, 6.29); g.fill(); }
        else if (o.kind === 'hedgerow') { g.fillStyle = 'rgba(40,70,30,0.5)'; g.fillRect(o.x - 4, o.y - 4, o.w + 8, o.h + 8); }
        else if (o.kind === 'house' || o.kind === 'lab' || o.kind === 'subcar' || o.kind === 'stall' || o.kind === 'container') { g.fillStyle = 'rgba(20,24,40,0.2)'; g.fillRect(o.x + 6, o.y + 8, o.w + 4, o.h + 4); }
      });
      g.restore();
      if (part === 'ground') return null;
      return M.propsIn(cx, cy);
    };

    // ======================= LOOT (P9) ==================================================
    M.dealLoot = function (run, nPots, nChests) {
      var R = Math.random, pots = {}, paid = [];
      function pick(list, n) { var a = list.slice(), out = []; while (a.length && out.length < n) { var i = Math.floor(R() * a.length); out.push(a[i]); a.splice(i, 1); } return out; }
      pick(S.loot.pots, nPots).forEach(function (p) { var k = Math.floor(p.x / C) + ',' + Math.floor(p.y / C); (pots[k] = pots[k] || []).push({ x: p.x, y: p.y, yaw: R() * 6 }); });
      pick(S.loot.chests, nChests).forEach(function (p) { paid.push({ x: p.x, y: p.y, yaw: R() * 6, used: false }); });
      return { pots: pots, paid: paid };
    };

    // ======================= THE MAP (minimap + MAP window) =================================
    var OBJ_COL = { tree: '#1c3f20', rock: '#8a877d', play: '#e0c070', pillar: '#c9c2b0', ruinwall: '#c9c2b0', house: '#e8d8c8', candy: '#ff6fb5', lab: '#dfe6ee',
      machine: '#b0b6c8', model: '#e0e0f0', subcar: '#cfd4e8', cave: '#8a80a2', hedgerow: '#2a5a2a', stall: '#d96b4a', container: '#c9cdd6', girder: '#d9622b', rubble: '#8a877d', crane: '#f2c33c', ledge: '#dfe2e8', rail: '#dfe2e8', sitefence: '#5a5678' };
    M.paintMap = function (g, k, x0, y0) {
      var GR = RC.MAPCOL;
      for (var cy = -M.R; cy <= M.R; cy++) for (var cx = -M.R; cx <= M.R; cx++) { g.fillStyle = GR[M.section(cx, cy)] || '#0b0d18'; g.fillRect((cx * C - x0) * k, (cy * C - y0) * k, C * k + 1, C * k + 1); }
      if (RC.mapUnder) RC.mapUnder(g, k, x0, y0, api);
      function R2(r, col) { g.fillStyle = col; g.fillRect((r.x - x0) * k, (r.y - y0) * k, Math.max(1, r.w * k), Math.max(1, r.h * k)); }
      S.hills.forEach(function (q) { if (q.h <= 0) return; g.fillStyle = 'rgba(225,235,255,' + Math.min(0.45, 0.12 + q.h * 0.18) + ')'; g.beginPath(); g.ellipse((q.x - x0) * k, (q.y - y0) * k, q.r1 * 0.8 * k * (q.sx || 1), q.r1 * 0.8 * k * (q.sy || 1), 0, 0, 6.29); g.fill(); });
      S.boxes.forEach(function (b) { R2({ x: b.x - b.hx, y: b.y - b.hy, w: b.hx * 2, h: b.hy * 2 }, 'rgba(225,235,255,0.4)'); });
      S.pads.forEach(function (P) { R2(P, RC.PADCOL || '#a8a49a'); });
      g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
      S.ways.forEach(function (Wy) {
        var col = (RC.WAYCOL && RC.WAYCOL[Wy.style]) || { paved: '#c8c0ae', dirt: '#a07a4a', gravel: '#a89c88', sand: '#d9c08a', road: '#262838', service: '#3a3e4c', brick: '#9a7a6c', metal: '#8e96a6' }[Wy.style] || '#c8c0ae';
        g.strokeStyle = col; g.lineWidth = Math.max(2, Wy.w * k);
        g.beginPath(); g.moveTo((Wy.pts[0].x - x0) * k, (Wy.pts[0].y - y0) * k);
        for (var j = 1; j < Wy.pts.length; j++) g.lineTo((Wy.pts[j].x - x0) * k, (Wy.pts[j].y - y0) * k);
        g.stroke();
      });
      g.restore();
      S.ponds.forEach(function (pd) {
        g.fillStyle = { water: '#3a86c0', pool: '#4fb8e8', goo: '#8a3ac0', slime: '#5fb03a' }[pd.look || 'water'];
        if (pd.rect) R2(pd.rect, g.fillStyle);
        else { g.beginPath(); g.ellipse((pd.x - x0) * k, (pd.y - y0) * k, pd.r * k, (pd.ry || pd.r) * k, 0, 0, 6.29); g.fill(); }
      });
      S.objs.forEach(function (o) {
        var col = (RC.OBJCOL && RC.OBJCOL(o)) || OBJ_COL[o.kind];
        if (!col) return;
        if (o.kind === 'tree') { g.fillStyle = col; g.beginPath(); g.arc((o.x + o.w / 2 - x0) * k, (o.y + o.h / 2 - y0) * k, Math.max(1.5, 22 * k * (o.s || 1)), 0, 6.29); g.fill(); }
        else R2(o, col);
      });
      if (RC.mapExtra) RC.mapExtra(g, k, x0, y0, api);
      S.props.forEach(function (p) { if (p.k === 'fountain') { g.fillStyle = '#7fd4f4'; g.beginPath(); g.arc((p.x - x0) * k, (p.y - y0) * k, Math.max(2, 50 * (p.s || 1) * k), 0, 6.29); g.fill(); } });
      if (!RC.sea) { g.strokeStyle = '#35d0ff'; g.lineWidth = 2; g.strokeRect((X0 - x0) * k, (X0 - y0) * k, (X1 - X0) * k, (X1 - X0) * k); }
    };
    return M;
  };
})();
