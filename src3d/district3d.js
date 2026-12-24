// district3d.js - the STAGE FRAME (v0.88.0; v0.99.46: every stage is a map module).
// A stage is 9 x 9 chunks (4608 px, 144 units) inside the quarantine field.
// What is IN it comes from the stage's MAP MODULE (docs/MAP_DESIGN.md):
// Main Street v2 (mainstreet3d.js) or a kit recipe (mapkit3d.js +
// stages3d.js). D.map() is the module in play; this file routes sections,
// solids, terrain, shrines, portals and the arena to it, and plugs the solids
// into the 2D painter + collision through PC.chunkSolids. The old v0.88.0
// one-tile Main Street below is only a fallback if mainstreet3d.js is missing
// (the suite's boot test fails if any 3D script did not load).
window.PC3 = window.PC3 || {};
(function () {
  var C = 512, R = 4;
  var D = PC3.District = {};
  D.R = R;
  D.stage = 'street';                 // street / park / suburbs / labs / under
  var STREET_SECTIONS = D.SECTIONS = {
    downtown:     { name: 'DOWNTOWN',              col: '#f2c33c' },
    construction: { name: 'THE CONSTRUCTION YARD', col: '#ff9d3b' },
    park:         { name: 'GREEN BELT PARK',       col: '#a8e04a' },
    plaza:        { name: 'MARKET PLAZA',          col: '#35d0ff' },
    oldtown:      { name: 'OLD TOWN',              col: '#ff9ecb' },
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
  // v1.0.2 WHAT YOU BUMP INTO in a chunk: its own solids + whatever reaches in from the chunks around it. A thing belongs to the chunk of
  // its middle (that one draws it), and collisions only looked there: a house across a chunk's edge was open on its far side.
  PC3.solidVer = 0;                                                 // goes up when a model refits its solid or a prop gets one
  D.hits = function (cx, cy) {
    var own = rawSolids(cx, cy), H = own._hits;
    if (H && H.v === PC3.solidVer && H.n === own.length) return H.l;
    var x0 = cx * C, y0 = cy * C, l = own.slice();
    for (var b = -1; b <= 1; b++) for (var a = -1; a <= 1; a++) {
      if (!a && !b) continue;
      var N = rawSolids(cx + a, cy + b);
      for (var i = 0; i < N.length; i++) { var s = N[i]; if (!s.border && s.x < x0 + C && s.x + s.w > x0 && s.y < y0 + C && s.y + s.h > y0) l.push(s); }
    }
    own._hits = { v: PC3.solidVer, n: own.length, l: l };
    return l;
  };
  function rawSolids(cx, cy) {
    var k = cx + ',' + cy;
    if (cache[k]) return cache[k];
    if (D.map()) return (cache[k] = D.map().solids(cx, cy));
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
  // ---- TERRAIN: every height is a THING (docs/MAP_DESIGN.md E1) -------------
  // The map module's designed heights (hills, bowls, decks, slabs) baked to a
  // 16 px grid; the renderer lifts everything to the ground under it
  // (PC3.groundU). v0.99.46: the v0.95.0 / v1.0 noise terraces and sheer
  // cliffs are gone from every stage (Mark: "no reason why it's raised").
  var G = D.TERRAIN = { cell: 16, levelH: 1.5 };
  var gx0 = -(R + 1) * C, gn = ((2 * R + 3) * C) / G.cell, grid = null;
  D.buildTerrain = function () {
    var MM = D.map(), i, j;
    gx0 = -(R + 1) * C; gn = ((2 * R + 3) * C) / G.cell;               // v0.99.60: the grid follows the map's reach
    var n = gn + 1;
    grid = null;
    if (!MM) return;
    grid = new Float32Array(n * n);
    for (j = 0; j < n; j++) for (i = 0; i < n; i++) grid[j * n + i] = MM.h(gx0 + i * G.cell, gx0 + j * G.cell);
  };
  D.isRamp = function () { return false; };
  // ground height (units) under a world-px point, bilinear
  D.groundAt = function (x, y) {
    if (!grid) return 0;
    var fx = (x - gx0) / G.cell, fy = (y - gx0) / G.cell, i = Math.floor(fx), j = Math.floor(fy), n = gn + 1;
    if (i < 0 || j < 0 || i >= gn || j >= gn) return 0;
    var tx = fx - i, ty = fy - j, a = grid[j * n + i], b = grid[j * n + i + 1], c = grid[(j + 1) * n + i], d = grid[(j + 1) * n + i + 1];
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  };
  // v0.99.63 a map's built meshes (the temple, v0.99.84 Main Street's walls). The very first stage is installed
  // before the models exist, so main3d calls this once more when they do
  D.buildExtras = function () {
    var ms = D.map();
    (D._extra || []).forEach(function (m) { m.dispose(); }); D._extra = ms && ms.extras && PC3.scene && PC3.gfx ? ms.extras(PC3.scene) : [];
  };
  D.install = function (stage) {
    D.stage = stage || D.stage || 'street';
    D.SECTIONS = STREET_SECTIONS;
    D.seed = Math.floor(Math.random() * 1000);
    cache = {};
    var ms = D.map();
    R = D.R = ms && typeof ms.R === 'number' ? ms.R : 4;                                    // v0.99.60: the JUNGLE ISLAND reaches 9 chunks out (double)
    D.SHRINES = ms ? ms.SHRINES : D.SHRINES_DEF;
    D.PORTALS = ms ? ms.PORTALS : D.PORTALS_DEF;
    D.ARENA = ms ? ms.ARENA : D.ARENA_DEF;
    if (ms) { D.SECTIONS = ms.SECTIONS; ms.build(); }
    if (PC3.MainStreet) PC3.MainStreet.barrier(!!ms && !ms.sea);         // the quarantine field (X1) round every map-module stage (an island has the sea)
    PC.chunkSolids = D.solids; PC.chunkHits = D.hits;
    D.buildTerrain();
    if (PC3.Water && PC3.scene) PC3.Water.build(ms || PC3.MainStreet);   // v0.99.63 the stage's animated water
    D.buildExtras();
    // render units in, units out (X = x / 32, Z = -y / 32)
    PC3.groundU = function (X, Z) { return D.groundAt(X * 32, -Z * 32); };
  };
})();
