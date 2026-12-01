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
        // one scaffold platform (quadrant 0) with a ramp up its south side
        out.push({ x: cx * C + 30, y: cy * C + 30, w: 120, h: 120, v: 0.5, q: 0, _fl: 2, kind: 'scaffold' });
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
    return [{ x: cx * C + 60, y: cy * C + 150, w: 60, h: 140, h1: 2 * PC3.FLOOR_H }];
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
  D.install = function () { PC.chunkSolids = D.solids; };
})();
