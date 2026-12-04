// map3d.js - the MAP (v0.94.0, the Megabonk homage from Mark's screenshot):
// a corner MINIMAP that follows you, and a full-screen MAP window (M, or tap
// the minimap): green title bar, close X, N and S marks. The ground is drawn
// like a height map (lighter = higher: rooftops, scaffolds), tinted by
// section, with the same icon language: chests yellow, pots white, charge
// shrines green, challenge shrines purple, the boss portal pink-red, jump
// pads blue chevrons, you a blue arrow. Plain 2D canvas, redrawn ~10 times a
// second for the minimap.
window.PC3 = window.PC3 || {};
(function () {
  var C = 512;
  function el(tag, cls, parent, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  // section ground tints (dark = low street level)
  var GROUND = { downtown: '#3d4560', oldtown: '#414a64', construction: '#4d4656', park: '#355a48', plaza: '#465a76', border: '#0b0d18',
    // ADVENTURE PARK (v0.99.3)
    gates: '#4f7f42', woods: '#2f5a33', hills: '#5a8a44', pond: '#3f6f52', playground: '#5f7f42',
    // SWEET SUBURBS (v0.99.6)
    culdesac: '#5a8a48', bakery: '#7a6a62', yards: '#4f8a44', candy: '#7a5a72', lanes: '#5f8048',
    // SUPER DUDE LABS (v0.99.7)
    control: '#6a7890', reactor: '#5f7a62', yard: '#7a7462', goo: '#5f5a78', warehouse: '#6e6a62',
    // THE UNDERGROUND (v0.99.8)
    junction: '#6a6488', canals: '#5a6a72', caves: '#62608e', mold: '#6a5a78', subway: '#6e6662' };

  PC3.Map = function (run, hud) {
    var D = PC3.District, R = D ? D.R : 2, self = this;
    this.run = run; this.hud = hud;
    this.x0 = -R * C; this.y0 = -R * C; this.size = (2 * R + 1) * C;      // world px covered
    this.base = this.paintBase(R);
    // the minimap (top right, under the pause / CAM buttons)
    this.mini = el('canvas', 'm-mini', hud.root);
    this.mini.width = this.mini.height = 256;          // v0.99.9 HD
    this.mini.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); self.toggle(); });
    this.miniT = 0;
    this.open = false;
  };
  var M = PC3.Map.prototype;

  // the static ground: section tint + every solid shaded by its height
  M.paintBase = function (R) {
    var N = 1152, k = N / this.size, cv = document.createElement('canvas');
    cv.width = cv.height = N;
    var g = cv.getContext('2d'), D = PC3.District;
    g.fillStyle = GROUND.border; g.fillRect(0, 0, N, N);
    if (D && D.stage === 'street' && PC3.MainStreet) { PC3.MainStreet.paintMap(g, k, this.x0, this.y0); return cv; }   // v0.99.37 Main Street v2
    for (var cy = -R; cy <= R; cy++) for (var cx = -R; cx <= R; cx++) {
      var sec = D ? D.section(cx, cy) : 'downtown';
      g.fillStyle = GROUND[sec] || GROUND.downtown;
      g.fillRect((cx * C - this.x0) * k, (cy * C - this.y0) * k, C * k + 1, C * k + 1);
      var sol = PC.chunkSolids(cx, cy);
      for (var i = 0; i < sol.length; i++) {
        var b = sol[i];
        // the park's things: trees as dark dots, rocks grey, hedges, play sets sandy
        if (b.kind === 'tree' || b.kind === 'rock' || b.kind === 'hedge' || b.kind === 'play' || b.kind === 'pillar' || b.kind === 'ruinwall' || b.kind === 'house' || b.kind === 'candy' || b.kind === 'lab' || b.kind === 'machine' || b.kind === 'subcar' || b.kind === 'cave') {
          g.fillStyle = { tree: '#1c3f20', rock: '#8a877d', hedge: PC3.District.stage === 'labs' ? '#3a4050' : PC3.District.stage === 'under' ? '#2e2840' : '#122a15', play: '#d9c08a', pillar: '#c9c2b0', ruinwall: '#c9c2b0', house: b.house && b.house.bakery ? '#ff9ecb' : '#e8d8c8', candy: '#ff6fb5', lab: '#dfe6ee', machine: b.what === 'reactor' ? '#a8e04a' : '#b0b6c8', subcar: '#cfd4e8', cave: b.what === 'crystal' ? '#9ae8ff' : b.what === 'shroom' ? '#e04a6a' : '#8a80a2' }[b.kind];
          if (b.kind === 'tree') { g.beginPath(); g.arc((b.x + b.w / 2 - this.x0) * k, (b.y + b.h / 2 - this.y0) * k, Math.max(1.5, 22 * k), 0, Math.PI * 2); g.fill(); }
          else g.fillRect((b.x - this.x0) * k, (b.y - this.y0) * k, Math.max(1, b.w * k), Math.max(1, b.h * k));
          continue;
        }
        if (b.kind === 'water' || b.kind === 'prop') continue;
        var fl = b.kind === 'scaffold' ? 2 : PC3.bldgFloors(b);
        var L = Math.min(86, 52 + fl * 7);                       // lighter = higher (a height map)
        g.fillStyle = b.kind === 'scaffold' ? '#b9965a' : 'hsl(222, 22%, ' + L + '%)';
        g.fillRect((b.x - this.x0) * k, (b.y - this.y0) * k, Math.max(1, b.w * k), Math.max(1, b.h * k));
        g.fillStyle = 'rgba(0,0,0,0.35)';                        // a soft drop edge on the south side
        g.fillRect((b.x - this.x0) * k, (b.y + b.h - this.y0) * k, Math.max(1, b.w * k), Math.max(1, 3 * k * 8));
      }
      // terraces: lighter = higher (the Megabonk map's look)
      if (D && D.groundAt) {
        var st = 16;
        for (var ty = 0; ty < C; ty += st) for (var tx = 0; tx < C; tx += st) {
          var hgt = D.groundAt(cx * C + tx + 8, cy * C + ty + 8);
          if (hgt < 0.05) continue;
          g.fillStyle = 'rgba(205,220,255,' + Math.min(0.55, hgt * 0.15).toFixed(3) + ')';
          g.fillRect((cx * C + tx - this.x0) * k, (cy * C + ty - this.y0) * k, st * k + 0.6, st * k + 0.6);
        }
      }
      var rp = D ? D.ramps(cx, cy) : [];
      for (var r = 0; r < rp.length; r++) {
        var q = rp[r], gr = g.createLinearGradient(0, (q.y + q.h - this.y0) * k, 0, (q.y - this.y0) * k);
        gr.addColorStop(0, GROUND.construction); gr.addColorStop(1, '#b9965a');
        g.fillStyle = gr; g.fillRect((q.x - this.x0) * k, (q.y - this.y0) * k, q.w * k, q.h * k);
      }
    }
    if (D && D.stage !== 'street') this.paintParkPaths(g, k);   // paths / roads + ponds / pools (never under a tree or house)
    return cv;
  };

  // the park's dirt paths and ponds, once, after the ground (no tree stands on either)
  M.paintParkPaths = function (g, k) {
    var P = PC3.District.PARK, x0 = this.x0, y0 = this.y0;
    var roads = PC3.District.stage === 'suburbs' || PC3.District.stage === 'labs';
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = roads ? '#8a8a94' : PC3.District.stage === 'under' ? '#9a7a6c' : '#a07a4a'; g.lineWidth = Math.max(2, (roads ? 62 : 46) * k);
    P.paths.forEach(function (L) { g.beginPath(); g.moveTo((L[0].x - x0) * k, (L[0].y - y0) * k); for (var j = 1; j < L.length; j++) g.lineTo((L[j].x - x0) * k, (L[j].y - y0) * k); g.stroke(); });
    P.ponds.forEach(function (pd) { g.fillStyle = pd.goo ? '#9a4fd0' : pd.slime ? '#7fd04a' : '#3a86c0'; g.beginPath(); g.arc((pd.x - x0) * k, (pd.y - y0) * k, pd.r * k, 0, Math.PI * 2); g.fill(); });
    g.restore();
  };
  // ---- icons -------------------------------------------------------------
  function diamond(g, x, y, s, fill, line) {
    g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath();
    g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 1.5; g.stroke(); }
  }
  function chest(g, x, y, s) {
    g.fillStyle = '#191627'; g.fillRect(x - s - 1, y - s * 0.8 - 1, s * 2 + 2, s * 1.6 + 2);
    g.fillStyle = '#f2c33c'; g.fillRect(x - s, y - s * 0.8, s * 2, s * 1.6);
    g.fillStyle = '#a66d16'; g.fillRect(x - s, y - s * 0.1, s * 2, Math.max(1, s * 0.25));
    g.fillStyle = '#191627'; g.fillRect(x - s * 0.18, y - s * 0.2, Math.max(1, s * 0.36), Math.max(1, s * 0.45));
  }
  function arrow(g, x, y, s, ang, col) {
    // a blue arrow pointing along the world heading (world y grows south = screen down)
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.moveTo(s * 1.3, 0); g.lineTo(-s, -s * 0.9); g.lineTo(-s * 0.45, 0); g.lineTo(-s, s * 0.9); g.closePath();
    g.fillStyle = col; g.fill(); g.strokeStyle = '#0b2a4a'; g.lineWidth = 1.5; g.stroke();
    g.restore();
  }
  function chevrons(g, x, y, s) {
    g.strokeStyle = '#35d0ff'; g.lineWidth = Math.max(1.5, s * 0.4);
    for (var i = 0; i < 2; i++) { var o = (i - 0.5) * s * 0.8; g.beginPath(); g.moveTo(x - s * 0.5 + o, y - s * 0.7); g.lineTo(x + s * 0.2 + o, y); g.lineTo(x - s * 0.5 + o, y + s * 0.7); g.stroke(); }
  }

  // draw the world window [wx0, wy0, ws] into a canvas of N px
  M.draw = function (g, N, wx0, wy0, ws, full) {
    var R = this.run, k = N / ws, self = this, i;
    function P(x, y) { return [(x - wx0) * k, (y - wy0) * k]; }
    function inView(x, y, pad) { return x > wx0 - pad && x < wx0 + ws + pad && y > wy0 - pad && y < wy0 + ws + pad; }
    g.imageSmoothingEnabled = false;
    g.fillStyle = GROUND.border; g.fillRect(0, 0, N, N);
    var bk = this.base.width / this.size;
    g.drawImage(this.base, (wx0 - this.x0) * bk, (wy0 - this.y0) * bk, ws * bk, ws * bk, 0, 0, N, N);
    var s = full ? Math.max(5, N / 90) : 4;
    // pots (white dots)
    if (R.pots) for (var key in R.pots) {
      var pl = R.pots[key];
      for (i = 0; i < pl.length; i++) {
        if (!inView(pl[i].x, pl[i].y, 10)) continue;
        var pp = P(pl[i].x, pl[i].y);
        g.fillStyle = '#f7f4ef'; g.fillRect(pp[0] - s * 0.3, pp[1] - s * 0.3, Math.max(2, s * 0.6), Math.max(2, s * 0.6));
      }
    }
    // jump pads (blue chevrons)
    if (full && R.padsOf) {
      var D = PC3.District, RR = D ? D.R : 2;
      for (var cy = -RR; cy <= RR; cy++) for (var cx = -RR; cx <= RR; cx++) {
        var pd = R.padsOf(cx, cy);
        if (pd) { var q = P(pd.x, pd.y); chevrons(g, q[0], q[1], s * 0.9); }
      }
    }
    // treasure chests (yellow) and dropped chests (bigger)
    if (R.paid) for (i = 0; i < R.paid.length; i++) {
      var c = R.paid[i];
      if (c.used || !inView(c.x, c.y, 10)) continue;
      var cp = P(c.x, c.y); chest(g, cp[0], cp[1], s * 0.8);
    }
    for (i = 0; i < R.chests.length; i++) { var dc = P(R.chests[i].x, R.chests[i].y); chest(g, dc[0], dc[1], s * 1.2); }
    // shrines: charge green (golden: gold), challenge purple; used ones grey
    for (i = 0; i < R.shrines.length; i++) {
      var sh = R.shrines[i];
      if (!inView(sh.x, sh.y, 10)) continue;
      var sp = P(sh.x, sh.y);
      var col = sh.used ? '#5a5678' : sh.type === 'challenge' ? '#b45ce8' : sh.gold ? '#f2c33c' : '#4fe06a';
      diamond(g, sp[0], sp[1], s * 1.1, col, sh.used ? null : '#0b1a10');
    }
    // the boss portal (a pink-red square diamond), the arena ring, the boss
    if (R.portal && !R.finalFight) {
      var po = P(R.portal.x, R.portal.y), pulse = 1 + Math.sin(PC3.now * 6) * 0.15;
      g.save(); g.translate(po[0], po[1]); g.rotate(Math.PI / 4);
      g.fillStyle = '#ff3d8a'; g.fillRect(-s * pulse, -s * pulse, s * 2 * pulse, s * 2 * pulse);
      g.strokeStyle = '#2a0614'; g.lineWidth = 1.5; g.strokeRect(-s * pulse, -s * pulse, s * 2 * pulse, s * 2 * pulse);
      g.restore();
    }
    if (R.arena) { var ap = P(R.arena.x, R.arena.y); g.strokeStyle = '#ff6b6b'; g.lineWidth = 2; g.beginPath(); g.arc(ap[0], ap[1], R.arena.R * k, 0, Math.PI * 2); g.stroke(); }
    if (R.boss && !R.boss.dead) { var bp = P(R.boss.x, R.boss.y); g.fillStyle = '#ff3b3b'; g.beginPath(); g.arc(bp[0], bp[1], s * 1.2, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#000'; g.stroke(); }
    // you
    var me = P(R.px, R.py);
    arrow(g, me[0], me[1], full ? s * 1.4 : 6, R.face, '#35b8ff');
    // the camera's look direction on the minimap (a faint wedge)
    if (!full) {
      var fw = PC3.camFwd, la = Math.atan2(-fw.z, fw.x);
      g.fillStyle = 'rgba(255,255,255,0.12)';
      g.beginPath(); g.moveTo(me[0], me[1]); g.arc(me[0], me[1], 40, la - 0.6, la + 0.6); g.closePath(); g.fill();
    }
  };

  // ---- the corner minimap -------------------------------------------------
  M.frame = function (dt) {
    var R = this.run;
    var show = R.state !== 'title' && !this.open;
    this.mini.style.display = show ? 'block' : 'none';
    if (!show) return;
    this.miniT -= dt;
    if (this.miniT > 0) return;
    this.miniT = 0.1;
    var g = this.mini.getContext('2d'), ws = 1400;
    this.draw(g, 256, R.px - ws / 2, R.py - ws / 2, ws, false);
  };

  // ---- the full MAP window ------------------------------------------------
  M.toggle = function () { if (this.open) this.close(); else this.show(); };
  M.show = function () {
    var R = this.run, self = this;
    if (R.state !== 'play') return;
    this.open = true; R.state = 'map';
    var o = this.wrap = el('div', 'm-wrap', document.body);
    var win = el('div', 'm-win', o);
    el('div', 'm-n', win, 'N');
    var bar = el('div', 'm-bar', win, '<span>MAP</span>');
    var x = el('button', 'm-x', bar, 'X');
    x.addEventListener('click', function (e) { e.stopPropagation(); self.close(); });
    var cv = el('canvas', 'm-big', win);
    var uz = PC3.uiZ || 1, N = Math.round(Math.min(window.innerWidth / uz * 0.9, window.innerHeight / uz * 0.72, 640));
    cv.width = cv.height = Math.round(N * 2 * uz); cv.style.width = cv.style.height = N + 'px';
    el('div', 'm-s', win, 'S');
    el('div', 'm-key', win,
      '<span><i style="background:#f2c33c"></i>CHEST</span><span><i style="background:#f7f4ef"></i>POT</span>' +
      '<span><i class="d" style="background:#4fe06a"></i>SHRINE</span><span><i class="d" style="background:#b45ce8"></i>CHALLENGE</span>' +
      '<span><i class="d" style="background:#ff3d8a"></i>BOSS PORTAL</span><span><i style="background:#35b8ff"></i>YOU</span>');
    this.draw(cv.getContext('2d'), cv.width, this.x0, this.y0, this.size, true);
    o.addEventListener('pointerdown', function (e) { if (e.target === o) self.close(); });
    if (PC.audio && PC.audio.ui) PC.audio.ui();
  };
  M.close = function () {
    if (!this.open) return;
    this.open = false;
    if (this.wrap && this.wrap.parentNode) this.wrap.parentNode.removeChild(this.wrap);
    this.wrap = null;
    if (this.run.state === 'map') this.run.state = 'play';
  };
})();
