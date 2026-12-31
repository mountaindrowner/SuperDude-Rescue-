// city3d.js - MAIN STREET in 3D. The SAME endless street fabric the 2D
// game paints (systems/world.js PC.paintChunkD1) is painted into chunk
// textures and laid on the ground; the SAME building footprints
// (PC.defaultChunkSolids) are extruded into blocks whose roofs show the
// painted rooftops (AC units, water towers, gardens, the diner sign).
// Collision is the 2D game's own: PC.resolveCircle against those rects.
window.PC3 = window.PC3 || {};
(function () {
  var U = 32, C = 512, CU = C / U;          // chunk = 16 units
  var FH = 1.75, BAY = 4;                   // floor height, wall texture width (units)
  var FACE = 16;                            // painted storefront strip (px) cut from the roof
  function arch(v) { return v < 0.35 ? 0 : v < 0.60 ? 1 : v < 0.82 ? 2 : 3; }

  // building height in units, deterministic per footprint
  PC3.bldgFloors = function (b) {
    if (b._fl) return b._fl;
    var r = PC.hash01(b.x, b.y, 777), a = arch(b.v);
    var f = a === 0 ? 2 + (r > 0.6 ? 1 : 0)
      : a === 1 ? 3 + Math.floor(r * 2)
      : a === 2 ? 4 + Math.floor(r * 3)
      : 1 + (r > 0.5 ? 1 : 0);
    b._fl = f;
    return f;
  };
  PC3.FLOOR_H = FH;

  // tallest roof under a world-px point (0 on the street)
  PC3.heightAt = function (x, y) {
    var s = (PC.chunkHits || PC.chunkSolids)(Math.floor(x / C), Math.floor(y / C));   // v0.89.0: the district's solids (was the default grid)
    for (var i = 0; i < s.length; i++) {
      var b = s[i];
      if (b.kind === 'tree' || b.kind === 'rock' || b.kind === 'water' || b.kind === 'play' || b.kind === 'prop' || b.float) continue;   // shots fly over / past park things + props (+ under decks)
      if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) return PC3.bldgFloors(b) * FH + 0.15;
    }
    return 0;
  };

  // ---- the wall atlas: 4 archetypes x (upper floor, ground floor) ----
  // ---- SURFACE TEXTURES (v0.96.0, Mark: "a little bit more texture... so
  // it's not just one blank boring colour... fine if it looks pixelated") ----
  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
    function c(v) { return Math.max(0, Math.min(255, Math.round(v * k))); }
    return 'rgb(' + c(r) + ',' + c(gg) + ',' + c(b) + ')';
  }
  // the wall atlas: 0 brick, 1 stucco, 2 clapboard siding, 3 big stone blocks
  function wallSurface(g, a, y0, base, trim) {
    var x, y, i;
    if (a === 0 || a === 3) {
      var bw = a === 0 ? 8 : 16, bh = a === 0 ? 4 : 8;
      for (y = 0; y < 32; y += bh) for (x = -bw; x < 64; x += bw) {
        var off = ((y / bh) % 2) * (bw / 2), k = 0.9 + PC.hash01(x + off, y + y0, 61 + a) * 0.18;
        g.fillStyle = shade(base, k); g.fillRect(x + off, y0 + y, bw - 0.5, bh - 0.5);
        g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + off, y0 + y, bw - 0.5, 0.5);     // HD: a lit top edge per brick
      }
      g.fillStyle = shade(trim, a === 0 ? 1.15 : 1.05);                     // mortar lines (HD: half as thick)
      for (y = bh - 0.5; y < 32; y += bh) g.fillRect(0, y0 + y, 64, 0.5);
      for (y = 0; y < 32; y += bh) for (x = ((y / bh) % 2) * (bw / 2) + bw - 0.5; x < 64; x += bw) g.fillRect(x, y0 + y, 0.5, bh);
    } else if (a === 1) {
      for (i = 0; i < 140; i++) {                                            // stucco: soft blotches
        x = (PC.hash01(i, 7, 71) * 64) | 0; y = (PC.hash01(i, 9, 72) * 32) | 0;
        g.fillStyle = shade(base, 0.9 + PC.hash01(i, 3, 73) * 0.16); g.fillRect(x, y0 + y, 2, 2);
      }
    } else {
      for (y = 0; y < 32; y += 3) {                                          // clapboard siding
        g.fillStyle = shade(base, 1.06); g.fillRect(0, y0 + y, 64, 1);
        g.fillStyle = shade(trim, 1.1); g.fillRect(0, y0 + y + 2.25, 64, 0.75);
      }
      for (i = 0; i < 6; i++) { g.fillStyle = shade(trim, 1.05); g.fillRect((PC.hash01(i, a, 74) * 64) | 0, y0 + ((PC.hash01(i, a, 75) * 30) | 0), 1, 3); }
    }
  }

  // the GROUND: every baked chunk gets pixel texture by what it is (asphalt,
  // pavement, grass, roofs) and by section: park paths are dirt, the plaza is
  // paving stones, the yard is gravel; the terraces get grassy or stone tops
  // and rocky layered sides. Integer hashes of WORLD pixels, so it is
  // seamless across chunks; 2x2 pixel blocks for a chunky look.
  function ih(x, y, s) {
    var h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 2246822519);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function hexRGB(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  var DIRT = hexRGB('#a57c52'), DIRT2 = hexRGB('#9a7349'), GRAVEL = hexRGB('#a19582'), GRAVEL2 = hexRGB('#978b78');   // v0.96.1: softer
  var PAVE = [hexRGB('#cdbb9c'), hexRGB('#bba68a'), hexRGB('#d6c7aa')], GROUT = hexRGB('#94816a');
  var GRASS = [hexRGB('#6cab47'), hexRGB('#67a544'), hexRGB('#71b04b'), hexRGB('#64a142')];   // v0.96.1: closer shades
  var ROCK = [hexRGB('#8f816e'), hexRGB('#867865'), hexRGB('#968873')], STONE = [hexRGB('#b7b0a4'), hexRGB('#a59e92'), hexRGB('#c4bdb1')];
  PC3.texturize = function (g, cx, cy, ts, idIn) {
    if (!PC3.DAY) return;
    ts = ts || 1;
    var D = PC3.District, sec = D ? D.section(cx, cy) : 'downtown', TW = C * ts;
    var id = idIn || g.getImageData(0, 0, TW, TW), px = id.data, wx = cx * C, wy = cy * C;
    // v0.99.21 PERF: whole pixels at a time (the HD bake is 4x the pixels);
    // a Uint8ClampedArray keeps the exact same rounding as before
    var d32 = new Uint32Array(px.buffer), cl = new Uint8ClampedArray(3), lastIn = -1, lastK = -1, lastOut = 0, BS = 2 * ts;
    // terrain heights at 8 px (for tops vs sides)
    var hasT = sec === 'park' || sec === 'plaza', HN = C / 8 + 1, HG = null;
    if (hasT && D.groundAt) {
      HG = new Float32Array(HN * HN);
      for (var hj = 0; hj < HN; hj++) for (var hi = 0; hi < HN; hi++) HG[hj * HN + hi] = D.groundAt(wx + hi * 8, wy + hj * 8);
    }
    for (var by = 0; by < C; by += 2) for (var bx = 0; bx < C; bx += 2) {
      var o = (by * ts * TW + bx * ts) * 4, r = px[o], gr = px[o + 1], b = px[o + 2];
      var X = wx + bx, Y = wy + by, n = ih(X >> 1, Y >> 1, 1), out = null, k = 1;
      var mx = Math.max(r, gr, b), mn = Math.min(r, gr, b), grey = mx - mn < 26, green = gr > r + 14 && gr > b + 4;
      // terraces first: grassy (park) or stone (plaza) tops, rocky sides
      var h = 0, slope = 0;
      if (HG) {
        var ci = bx >> 3, cj = by >> 3, a0 = HG[cj * HN + ci], a1 = HG[cj * HN + ci + 1], a2 = HG[(cj + 1) * HN + ci];
        h = a0; slope = Math.abs(a1 - a0) + Math.abs(a2 - a0);
      }
      if (h > 0.15 && slope > 0.18) {
        // a cliff side: layered rock in bands that follow the height
        var band = Math.floor(h * 3 + ih(X >> 3, Y >> 3, 15) * 0.3) % 3; out = ROCK[band]; k = 0.97 + n * 0.05;   // v0.96.1: softer
      } else if (h > 0.15) {
        if (sec === 'park') {
          out = GRASS[(ih(X >> 4, Y >> 4, 8) * 4) | 0];                    // grass in 16 px patches
          if (ih(X >> 1, Y >> 1, 9) > 0.996) out = ih(X >> 1, Y >> 1, 4) > 0.5 ? [235, 214, 90] : [240, 240, 230];   // a rare flower
          k = 0.985 + n * 0.03;
        } else {
          out = STONE[(ih(X >> 5, Y >> 5, 10) * 3) | 0]; k = 0.98 + n * 0.04;   // one colour per stone
          if ((X & 31) < 2 || (Y & 31) < 2) out = GROUT;
        }
      } else if ((sec === 'park' || sec === 'plaza') && r > 165 && gr > 125 && b < 175 && r - b > 55 && r >= gr) {
        // no yellow road paint on park paths or plaza paving
        out = sec === 'park' ? DIRT : PAVE[(ih(X >> 5, Y >> 5, 12) * 3) | 0]; k = 0.98 + n * 0.03;
        if (sec === 'plaza' && ((X & 31) < 2 || (Y & 31) < 2)) out = GROUT;
      } else if (green) {
        out = null; k = 0.97 + ih(X >> 4, Y >> 4, 14) * 0.05 + n * 0.02;      // painted grass: soft patches + a few tufts
        if (ih(X >> 1, Y >> 1, 3) > 0.975) k = 0.9;
      } else if (grey && mx < 150) {
        // asphalt / dark ground, by section
        if (sec === 'park') { out = ih(X >> 3, Y >> 3, 11) > 0.5 ? DIRT : DIRT2; k = 0.975 + n * 0.04; if (ih(X >> 1, Y >> 1, 5) > 0.985) out = GRAVEL; }
        else if (sec === 'plaza') {
          out = PAVE[(ih(X >> 5, Y >> 5, 12) * 3) | 0]; k = 0.98 + n * 0.03;   // one colour per paving slab (32 px: 4x fewer)
          if ((X & 31) < 2 || (Y & 31) < 2) out = GROUT;
        } else if (sec === 'construction') { out = ih(X >> 3, Y >> 3, 13) > 0.5 ? GRAVEL : GRAVEL2; k = 0.98 + n * 0.035; }
        else { k = 0.93 + n * 0.12; if (ih(X >> 3, Y >> 1, 6) > 0.985) k = 0.72; }  // asphalt grit + little cracks
      } else if (grey) {
        // pavements and roofs: slab lines every 32 px + speckle
        k = 0.95 + n * 0.08;
        if ((X & 31) < 1 || (Y & 31) < 1) k = 0.84;
      } else k = 0.96 + n * 0.07;                                             // anything coloured: a light grain
      var q0 = by * ts * TW + bx * ts, dy, dx, q, v;
      if (out) {
        cl[0] = out[0] * k; cl[1] = out[1] * k; cl[2] = out[2] * k;
        var rgb = cl[0] | (cl[1] << 8) | (cl[2] << 16);
        for (dy = 0; dy < BS; dy++) for (dx = 0, q = q0 + dy * TW; dx < BS; dx++, q++) {
          v = d32[q];
          if (v >>> 24) d32[q] = ((v & 0xff000000) | rgb) >>> 0;
        }
      } else {
        for (dy = 0; dy < BS; dy++) for (dx = 0, q = q0 + dy * TW; dx < BS; dx++, q++) {
          v = d32[q];
          if (!(v >>> 24)) continue;
          if (v !== lastIn || k !== lastK) {
            cl[0] = (v & 255) * k; cl[1] = ((v >>> 8) & 255) * k; cl[2] = ((v >>> 16) & 255) * k;
            lastOut = ((v & 0xff000000) | cl[0] | (cl[1] << 8) | (cl[2] << 16)) >>> 0; lastIn = v; lastK = k;
          }
          d32[q] = lastOut;
        }
      }
    }
    if (!idIn) g.putImageData(id, 0, 0);
  };

  function wallCanvas() {
    var cv = document.createElement('canvas');
    cv.width = 64 * WS; cv.height = 256 * WS;
    var g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.scale(WS, WS);
    var day = PC3.DAY;
    // v0.91.0 daylight: brick red, cream, teal, mustard (night: the old purples)
    var WALL = day ? ['#c8574a', '#f0dcb4', '#4fa3a5', '#e0a93e'] : ['#3e3a5e', '#5a4652', '#36496a', '#4c4262'];
    var TRIM = day ? ['#8e3a33', '#b89c78', '#33706f', '#a67426'] : ['#2a2742', '#3c2f38', '#25324a', '#332b45'];
    var FRAME = day ? '#f7f4ef' : '#191627', GLASS = day ? '#7fc8f0' : '#c9a032', SHINE = day ? '#e8fbff' : '#e8c463', DIM = day ? '#5aa6d6' : '#2c2840';
    for (var a = 0; a < 4; a++) {
      for (var gnd = 0; gnd < 2; gnd++) {
        var y0 = (a * 2 + gnd) * 32;
        g.fillStyle = WALL[a]; g.fillRect(0, y0, 64, 32);
        if (day) wallSurface(g, a, y0, WALL[a], TRIM[a]);       // v0.96.0: real brick / stucco / siding / stone
        else for (var k = 0; k < 40; k++) {                       // night: the old brick-ish speckle
          var r = PC.hash01(a * 7 + gnd, k, 31);
          g.fillStyle = TRIM[a];
          g.fillRect((r * 64) | 0, y0 + ((PC.hash01(k, a, 33) * 32) | 0), 2, 1);
        }
        g.fillStyle = TRIM[a];
        g.fillRect(0, y0, 64, 2);                          // floor ledge
        if (!gnd) {
          for (var w = 0; w < 4; w++) {
            var lit = PC.hash01(a, w, 41) > 0.4;
            var wx = 4 + w * 16;
            g.fillStyle = FRAME; g.fillRect(wx - 1, y0 + 8, 10, 14);
            g.fillStyle = lit ? GLASS : DIM; g.fillRect(wx, y0 + 9, 8, 12);
            if (lit || day) { g.fillStyle = SHINE; g.fillRect(wx + 1, y0 + 10, 2, 3); }
            g.fillStyle = FRAME; g.fillRect(wx + 3.75, y0 + 9, 0.5, 12); g.fillRect(wx, y0 + 14.75, 8, 0.5);   // HD mullions
            g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(wx, y0 + 9, 8, 0.5); g.fillRect(wx, y0 + 9, 0.5, 12);    // frame shadow
            g.fillStyle = TRIM[a]; g.fillRect(wx - 1, y0 + 22, 10, 2);   // sill
          }
        } else {
          // the ground floor: a lit shop window + a door
          g.fillStyle = FRAME; g.fillRect(4, y0 + 8, 38, 22);
          g.fillStyle = GLASS; g.fillRect(5, y0 + 9, 36, 20);
          g.fillStyle = SHINE; g.fillRect(6, y0 + 10, 10, 3);
          g.fillStyle = day ? 'rgba(40,90,130,0.35)' : 'rgba(25,22,39,0.5)'; g.fillRect(5, y0 + 21, 36, 8);
          if (a === 0) {                                                  // striped awning
            for (var s = 0; s < 44; s += 8) { g.fillStyle = (s / 8) % 2 ? (day ? '#e04848' : '#8f2626') : (day ? '#ffffff' : '#cfd4e8'); g.fillRect(s, y0 + 3, 8, 5); }
          } else if (a === 3) {                                           // diner checker band
            for (var c2 = 0; c2 < 44; c2 += 4) { g.fillStyle = (c2 / 4) % 2 ? (day ? '#e04848' : '#8f2626') : '#f2e6d8'; g.fillRect(c2, y0 + 3, 4, 4); }
          }
          // a DANNY-SIZED door (v0.82.2): 28 of the 32 px = ~1.5 units, a
          // touch taller than Danny (1.45), with a lit transom over it
          g.fillStyle = TRIM[a]; g.fillRect(46, y0 + 2, 16, 30);
          g.fillStyle = FRAME; g.fillRect(48, y0 + 4, 12, 28);
          g.fillStyle = GLASS; g.fillRect(49, y0 + 5, 10, 3);
          g.fillStyle = day ? '#6e4a2e' : '#2c2840'; g.fillRect(49, y0 + 10, 10, 21);
          g.fillStyle = '#8b879f'; g.fillRect(57, y0 + 20, 2, 2);
          g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(50, y0 + 12, 8, 0.5); g.fillRect(50, y0 + 20, 6, 0.5); g.fillRect(50, y0 + 12, 0.5, 18); g.fillRect(53.75, y0 + 12, 0.5, 18);   // HD door panels
          g.fillStyle = FRAME; for (var mu = 1; mu < 4; mu++) g.fillRect(5 + mu * 9, y0 + 9, 0.5, 20);   // shop window mullions
        }
      }
    }
    return cv;
  }

  // ---- DAYLIGHT (v0.91.0, Mark: "too dark and dull, I want it daylight") ----
  // The 2D street painter is shared with the 2D game and painted for night,
  // so the 3D city GRADES its pixels: purple greys turn into sunny concrete
  // and asphalt, everything is lifted, real colours get punchier. A small
  // cache keeps it fast (the painter uses a few dozen colours). ?night=1
  // keeps the old look.
  PC3.DAY = !/[?&]night=1/.test(location.search);
  var gradeCache = {};
  function grade(r, g, b) {
    var k = (r << 16) | (g << 8) | b, c = gradeCache[k];
    if (c) return c;
    var R = r / 255, G = g / 255, B = b / 255, mx = Math.max(R, G, B), mn = Math.min(R, G, B);
    var L = (mx + mn) / 2, d = mx - mn, S = d ? d / (1 - Math.abs(2 * L - 1)) : 0, H = 0;
    if (d) H = mx === R ? ((G - B) / d + 6) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4;
    H *= 60;
    if (H > 225 && H < 300 && S < 0.45) { H = 215 + (H - 225) * 0.15; S *= 0.45; }   // night purple-grey -> cool daylight grey
    else S = Math.min(1, S * 1.25);                                                  // real colours: punchier
    L = Math.min(0.97, 0.2 + L * 1.05);
    var C2 = (1 - Math.abs(2 * L - 1)) * S, X = C2 * (1 - Math.abs((H / 60) % 2 - 1)), m = L - C2 / 2, o;
    o = H < 60 ? [C2, X, 0] : H < 120 ? [X, C2, 0] : H < 180 ? [0, C2, X] : H < 240 ? [0, X, C2] : H < 300 ? [X, 0, C2] : [C2, 0, X];
    c = [((o[0] + m) * 255) | 0, ((o[1] + m) * 255) | 0, ((o[2] + m) * 255) | 0];
    gradeCache[k] = c;
    return c;
  }
  // models: only their night purple-greys (benches, bins, stone, metal) move to daylight
  PC3.dayModelRGB = function (r, g, b) {
    if (!PC3.DAY) return null;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, L = (mx + mn) / 2;
    if (!d) return null;
    var S = d / (1 - Math.abs(2 * L - 1)), H = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    H *= 60;
    if (!(H > 225 && H < 300 && S < 0.45)) return null;
    var c = grade((r * 255) | 0, (g * 255) | 0, (b * 255) | 0);
    return [c[0] / 255, c[1] / 255, c[2] / 255];
  };
  PC3.dayGrade = function (g, w, h, idIn) {
    if (!PC3.DAY) return;
    var id = idIn || g.getImageData(0, 0, w, h), d32 = new Uint32Array(id.data.buffer), n = d32.length, lastIn = -1, lastOut = 0;
    // v0.99.21 PERF: whole pixels + reuse along runs of one colour (painted
    // ground is mostly flat runs) - the same output, ~5x faster
    for (var i = 0; i < n; i++) {
      var v = d32[i];
      if (!(v >>> 24)) continue;
      if (v !== lastIn) {
        var c = grade(v & 255, (v >>> 8) & 255, (v >>> 16) & 255);
        lastOut = ((v & 0xff000000) | c[0] | (c[1] << 8) | (c[2] << 16)) >>> 0; lastIn = v;
      }
      d32[i] = lastOut;
    }
    if (!idIn) g.putImageData(id, 0, 0);
  };

  function unlitMat(name, scene) {
    var m = new BABYLON.StandardMaterial(name, scene);
    m.disableLighting = true;
    m.emissiveColor = new BABYLON.Color3(1, 1, 1);
    m.specularColor = new BABYLON.Color3(0, 0, 0);
    m.backFaceCulling = false;
    return m;
  }
  PC3.unlitMat = unlitMat;

  var SAMPLE = BABYLON.Texture.NEAREST_LINEAR_MIPLINEAR || BABYLON.Texture.NEAREST_SAMPLINGMODE;
  // v0.99.9 HD: ground textures bake at 2x (1024 px a chunk) and the wall
  // atlas at 4x, so 1080p shows real detail instead of stretched texels
  function TS() { return PC3.quality && PC3.quality() === 'hd' && !PC3.phone() ? 2 : 1; }      // v1.0.5 a phone: 32 texels a unit, the game's own pixel size, 100 MB less
  //    // v0.99.21: 2x ground only on HD (MEDIUM keeps memory low)
  var WS = 4;

  PC3.City = function (scene) {
    this.scene = scene;
    this.R = 2;
    this.live = {};
    this.slots = [];
    var wt = new BABYLON.DynamicTexture('wallTex', { width: 64 * WS, height: 256 * WS }, scene, true, SAMPLE);
    wt.anisotropicFilteringLevel = 4;
    wt.getContext().drawImage(wallCanvas(), 0, 0);
    wt.update(true);
    wt.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE; wt.wrapV = BABYLON.Texture.CLAMP_ADDRESSMODE;
    this.wallMat = unlitMat('wallMat', scene);
    this.wallMat.diffuseTexture = wt;
    // NOT frozen: a fading chunk recompiles it with vertex alpha (v0.82.2)
    var n = (this.R * 2 + 1) * (this.R * 2 + 1);
    for (var i = 0; i < n; i++) this.slots.push(this._slot(i));
  };

  PC3.City.prototype._slot = function (i) {
    var scene = this.scene;
    this.ts = TS();
    // v1.0.4 all 25 tiles are painted on ONE hidden canvas (each had its own copy: 100 MB that phones count against you)
    if (!this._scr) { this._scr = document.createElement('canvas'); this._scr.width = this._scr.height = C * this.ts; this._sg = this._scr.getContext('2d', { willReadFrequently: true }); }
    var tex = new BABYLON.DynamicTexture('chunk' + i, this._scr, scene, true, SAMPLE);
    tex.wrapU = tex.wrapV = BABYLON.Texture.CLAMP_ADDRESSMODE;
    tex.anisotropicFilteringLevel = 4;
    var mat = unlitMat('chunkMat' + i, scene);
    mat.diffuseTexture = tex;
    // v0.95.0: a GRID (not one quad) so the ground can take the terrain's
    // hills; flat chunks just keep every height at 0
    var ground = new BABYLON.Mesh('ground' + i, scene);
    var vd = new BABYLON.VertexData(), GN = GRID_N, pos = [], uv = [], ind = [], col = [];
    for (var gj = 0; gj <= GN; gj++) for (var gi = 0; gi <= GN; gi++) {
      pos.push(gi / GN * CU, 0, -gj / GN * CU); uv.push(gi / GN, 1 - gj / GN); col.push(1, 1, 1, 1);
    }
    for (gj = 0; gj < GN; gj++) for (gi = 0; gi < GN; gi++) {
      var a = gj * (GN + 1) + gi;
      ind.push(a, a + 1, a + GN + 2, a, a + GN + 2, a + GN + 1);
    }
    vd.positions = pos; vd.uvs = uv; vd.indices = ind; vd.colors = col;
    vd.normals = []; BABYLON.VertexData.ComputeNormals(pos, ind, vd.normals);
    vd.applyToMesh(ground, true);
    // v0.99.40: a FLAT chunk draws as one quad (2 triangles), a hilly one as the full grid
    var flatIdx = [];
    for (var fi = 0; fi < 6; fi++) { var v = ind[fi], vr = Math.floor(v / (GN + 1)), vc = v % (GN + 1); flatIdx.push(vr * GN * (GN + 1) + vc * GN); }
    ground.material = mat;
    ground.isPickable = false;
    ground.setEnabled(false);
    ground.setIndices(flatIdx);
    return { tex: tex, mat: mat, ground: ground, roof: null, walls: null, key: null, pos: new Float32Array(pos), col: new Float32Array(col), hilly: false, fullIdx: ind.slice(), flatIdx: flatIdx };
  };

  // a new stage (v0.98.0): forget every baked chunk so the new terrain bakes in
  PC3.City.prototype.reset = function () {
    if (this._job) { this._job.slot.key = null; this._job.slot.ground.setEnabled(false); this._job = null; }
    for (var k in this.live) {
      var s = this.live[k];
      s.key = null; s.ground.setEnabled(false);
      if (s.roof) { s.roof.dispose(); s.roof = null; }
      if (s.walls) { s.walls.dispose(); s.walls = null; }
      s.props = null;
    }
    this.live = {};
    this.propsDirty = true;
  };
  PC3.City.prototype.update = function (px, py, all) {
    var ccx = Math.floor(px / C), ccy = Math.floor(py / C), R = this.R, want = {}, k, i, n9;
    this._cc = [ccx, ccy];
    for (var dy = -R; dy <= R; dy++) for (var dx = -R; dx <= R; dx++) want[(ccx + dx) + ',' + (ccy + dy)] = true;
    for (k in this.live) {
      if (want[k]) continue;
      var s = this.live[k];
      s.key = null; s.ground.setEnabled(false);
      if (s.roof) { s.roof.dispose(); s.roof = null; }
      if (s.walls) { s.walls.dispose(); s.walls = null; }
      s.props = null;
      delete this.live[k];
      this.propsDirty = true;
    }
    // bake the nearest missing chunks first, a couple per frame
    var todo = [];
    for (k in want) if (!this.live[k]) todo.push(k);
    todo.sort(function (a, b) {
      var pa = a.split(','), pb = b.split(',');
      return (Math.abs(pa[0] - ccx) + Math.abs(pa[1] - ccy)) - (Math.abs(pb[0] - ccx) + Math.abs(pb[1] - ccy));
    });
    if (all && this._job) { this._job.slot.key = null; this._job.slot.ground.setEnabled(false); this._job = null; }      // v1.0.7 the tiles share one canvas: a half-done one starts again
    var J = this._job, j, free, p;
    if (J && !want[J.key]) { J.slot.key = null; this._job = J = null; }       // walked away mid-bake: drop it
    if (all) {
      // the first frame of a run: the nearest 3x3 at once (the rest follow, a step a frame)
      for (i = 0, n9 = 0; i < todo.length && n9 < 9; i++) {
        if (J && todo[i] === J.key) continue;
        free = null;
        for (j = 0; j < this.slots.length; j++) if (!this.slots[j].key) { free = this.slots[j]; break; }
        if (!free) break;
        p = todo[i].split(',');
        free.key = todo[i];
        this._bake(free, parseInt(p[0], 10), parseInt(p[1], 10));
        this.live[todo[i]] = free; this.propsDirty = true; n9++;
      }
    } else {
      // v0.99.22: ONE bake STEP a frame (a few ms each), one chunk in flight
      if (!J) for (i = 0; i < todo.length; i++) {
        free = null;
        for (j = 0; j < this.slots.length; j++) if (!this.slots[j].key) { free = this.slots[j]; break; }
        if (!free) break;
        p = todo[i].split(',');
        free.key = todo[i];
        J = this._job = { key: todo[i], slot: free, steps: this._bakeSteps(free, parseInt(p[0], 10), parseInt(p[1], 10)), i: 0 };
        break;
      }
      if (J) {
        J.steps[J.i++]();
        if (J.i >= J.steps.length) { this.live[J.key] = J.slot; this.propsDirty = true; this._job = null; }
      }
    }
    if (this.propsDirty && PC3.gfx) { this.propsDirty = false; this.buildProps(); }
  };

  // the low-poly street furniture of every live chunk, refilled only when
  // the set of chunks changes (they never move)
  // house + candy tints (multipliers on the near-white models)
  var HOUSE_TINT = [[1, 0.86, 0.9], [0.86, 0.95, 1], [1, 0.97, 0.82], [0.88, 1, 0.9], [1, 0.9, 0.8], [1, 0.8, 0.9]];
  var ROOF_TINT = [[0.95, 0.45, 0.6], [0.45, 0.55, 0.85], [0.75, 0.45, 0.35], [0.45, 0.7, 0.5]];
  var CANDY_TINT = [null, [0.7, 0.85, 1.1], [1.1, 1, 0.6], [0.8, 1.1, 0.8]];
  var CRYSTAL_TINT = [null, [1.0, 0.75, 1.1], [0.75, 1.05, 0.8]], SHROOM_TINT = [null, [0.5, 0.8, 1.6], [1.2, 0.9, 0.4]], SUBCAR_TINT = [null, [1.05, 0.95, 0.8], [0.85, 1, 0.9]];
  var LAB_TINT = [null, [0.8, 0.95, 1.05], [1.05, 1, 0.8], [0.85, 1.05, 0.92]];
  var CONT_TINT = [[0.85, 0.32, 0.22], [0.25, 0.52, 0.85], [0.95, 0.78, 0.25], [0.35, 0.7, 0.45]];   // containers: rust red, blue, yellow, green
  // ---- SOLID COLLISION FROM THE MESH (v0.99.9 HD pass, Mark: "every asset
  // ... solid mesh, solid collision") --------------------------------------
  // A model's footprint = its triangles clipped to the slab from the ground
  // up to body height, rotated + scaled like the instance. Kind solids are
  // refit to it once; standing props get a new 'prop' solid from it. The box
  // is as tall as the model, so low things can be hopped onto or over.
  var FOOT = {};
  function footPts(key, hl) {
    var ck = key + '|' + hl.toFixed(2);
    if (FOOT[ck]) return FOOT[ck];
    var I = PC3.gfx.models.set[key], pos = I.mesh.getVerticesData(BABYLON.VertexBuffer.PositionKind), pts = [], seen = {}, top = 0, t, e;
    function push(x, z) { var kk = Math.round(x * 40) + ',' + Math.round(z * 40); if (seen[kk]) return; seen[kk] = 1; pts.push(x, z); }
    for (t = 0; t < pos.length; t += 9) {
      for (e = 0; e < 3; e++) {
        var a = t + e * 3, b = t + ((e + 1) % 3) * 3, ay = pos[a + 1], by = pos[b + 1];
        if (ay > top) top = ay;
        if (ay >= -0.02 && ay <= hl) push(pos[a], pos[a + 2]);
        for (var pl = 0; pl < 2; pl++) {
          var Y = pl ? hl : 0;
          if ((ay - Y) * (by - Y) < 0) { var f = (Y - ay) / (by - ay); push(pos[a] + (pos[b] - pos[a]) * f, pos[a + 2] + (pos[b + 2] - pos[a + 2]) * f); }
        }
      }
    }
    return (FOOT[ck] = { pts: pts, top: top });
  }
  PC3.footprint = function (key, X, Z, yaw, s, H) {
    var sx = typeof s === 'number' ? s : s[0], sy = typeof s === 'number' ? s : s[1], sz = typeof s === 'number' ? s : s[2];
    var F = footPts(key, H / sy), P = F.pts;
    if (!P.length) return null;
    var c = Math.cos(yaw || 0), sn = Math.sin(yaw || 0), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (var i = 0; i < P.length; i += 2) {
      var lx = P[i] * sx, lz = P[i + 1] * sz, wx = (X + lx * c + lz * sn) * U, wy = -(Z - lx * sn + lz * c) * U;
      if (wx < x0) x0 = wx; if (wx > x1) x1 = wx; if (wy < y0) y0 = wy; if (wy > y1) y1 = wy;
    }
    return { x: x0, y: y0, w: Math.max(4, x1 - x0), h: Math.max(4, y1 - y0), top: F.top * sy };
  };
  var BODY_H = 1.4, TRUNK_H = 0.9;
  // v0.99.62 a tree's model key (its species + variant) and its own look: a little tint + width (jungle species only)
  function treeKey(sf) {
    var sk = sf.what || (sf.pine ? 'pine' : 'tree');
    if (sf.v && PC3.gfx && PC3.gfx.models.set[sk + sf.v]) sk += sf.v;
    return sk;
  }
  function treeLook(sf) {
    if (!sf.what || !(PC3.TREE_VARIANTS || {})[sf.what]) return null;
    var h1 = PC.hash01(sf.x | 0, sf.y | 0, 71), h2 = PC.hash01(sf.x | 0, sf.y | 0, 72), h3 = PC.hash01(sf.x | 0, sf.y | 0, 73);
    return [0.86 + h1 * 0.16, 0.88 + h2 * 0.14, 0.82 + h1 * 0.12, 0.88 + h3 * 0.26];   // r, g, b, width
  }
  function fitTo(sf, key, X, Z, yaw, s, H) {
    if (sf._fit) return;
    var f = PC3.footprint(key, X, Z, yaw, s, H || BODY_H);
    sf._fit = true; PC3.solidVer++;
    if (!f) return;
    sf.x = f.x; sf.y = f.y; sf.w = f.w; sf.h = f.h; sf._fl = Math.max(0.12, f.top / FH);
    // v0.99.62 (Mark: "the boundary box is pretty tight to their shape ... a few pixels smaller
    // ... so that it's got a little give"): a tree's solid sits 4 px inside its trunk + roots
    if (sf.kind === 'tree') { var g = Math.min(4, (sf.w - 8) / 2, (sf.h - 8) / 2); if (g > 0) { sf.x += g; sf.y += g; sf.w -= g * 2; sf.h -= g * 2; } }
  }
  // standing props that get collision (pots are breakable, rooftop gear is up high)
  var SOLID_PROP = { lamp: 1, hydrant: 1, bin: 1, bench: 1, planter: 1, tree: TRUNK_H, fountain: 1, lantern: 1,   /* v0.99.63 (Mark: "only trees ... not bushes"): bushes are walk-through */ fence: 1, bollard: 1, barrier: 1, flood: 1, cone: 1 };
  function propSolid(p, key, X, Z, yaw, s) {
    if (p._sol) return;
    p._sol = true;
    var arr = PC.chunkSolids(Math.floor(p.x / C), Math.floor(p.y / C)), id = key + '@' + Math.round(p.x) + ',' + Math.round(p.y);
    arr._ids = arr._ids || {};
    if (arr._ids[id]) return;
    arr._ids[id] = 1; arr._props = true; PC3.solidVer++;
    if (key === 'pipes') {                       // the pipe bridge: just its two posts
      var c = Math.cos(yaw || 0), sn = Math.sin(yaw || 0);
      for (var sd = -1; sd <= 1; sd += 2) {
        var px = (X + sd * 1.5 * c) * U, py = -(Z - sd * 1.5 * sn) * U;
        arr.push({ x: px - 5, y: py - 5, w: 10, h: 10, _fl: 2.6 / FH, kind: 'prop', what: key });
      }
      return;
    }
    var f = PC3.footprint(key, X, Z, yaw, s, SOLID_PROP[key] === TRUNK_H ? TRUNK_H : BODY_H);
    if (f) arr.push({ x: f.x, y: f.y, w: f.w, h: f.h, _fl: Math.max(0.12, f.top / FH), kind: 'prop', what: key });
  }
  PC3.City.prototype.buildProps = function () {
    var M = PC3.gfx.models, S = M.set, k, i;
    var KEYS = ['lamp', 'lampBulb', 'hydrant', 'bin', 'bench', 'planter', 'tree', 'fountain', 'water', 'tower', 'ac', 'scaffold', 'ramp',
      'pine', 'rock', 'bush', 'hedge', 'slide', 'swings', 'pillar', 'pillarB', 'ruinwall', 'houseBody', 'houseRoof', 'bakeryTop', 'lollipop', 'candycane', 'fence', 'labBlock', 'labRoof', 'tank', 'crates', 'reactor', 'coil', 'pipes', 'labwall', 'crystal', 'stalag', 'shroom', 'subcar', 'sewerpipe', 'lantern', 'lanternGlow', 'cavewall',
      'girder', 'frame', 'crane', 'rubble', 'cone', 'barrier', 'flood', 'floodGlow', 'stall', 'container', 'ledge', 'rail', 'bollard', 'sitefence',
      'snowpine', 'chalet', 'icepops', 'icecubes', 'scoopman', 'snowbank', 'sugarigloo', 'wafer', 'skirack', 'peabag',      // v1.1.0 SNOW CONE PEAK
      'cans', 'bottles', 'binbag', 'fishbone', 'cfork', 'cknife', 'cspoon', 'greenhouse', 'globe0', 'globe1', 'globe2', 'barrels', 'forklift', 'pallet', 'genset', 'bumper', 'oak', 'fruit', 'sprout', 'strut', 'houseIcing', 'shopFront', 'donutTop', 'cakeTop', 'gcandle', 'digger', 'ringpost', 'giant', 'banana', 'fern', 'jtree', 'palm', 'cacao', 'tent', 'campfire', 'fireGlow', 'radio', 'idolhead', 'brazier', 'totem', 'wreck', 'treedeck', 'bridge', 'hut', 'ballring', 'arch', 'vrock'];   // v0.99.60 the jungle island
    var TV = PC3.TREE_VARIANTS || {};
    Object.keys(TV).forEach(function (sp) { for (var vv = 1; vv < TV[sp]; vv++) KEYS.push(sp + vv); });   // v0.99.62 the tree variants
    KEYS.forEach(function (n) { S[n].begin(); });
    // the Construction Yard: scaffold platforms + their ramps (district3d)
    if (PC3.District) for (k in this.live) {
      var pc = k.split(','), cxi = +pc[0], cyi = +pc[1], sol = PC.chunkSolids(cxi, cyi);
      for (i = 0; i < sol.length; i++) {
        var sf = sol[i];
        // ADVENTURE PARK solids drawn as models (v0.99.3)
        // every model below refits its solid to its mesh once (fitTo, v0.99.9)
        if (!sf._cx) { sf._cx = (sf.x + sf.w / 2) / U; sf._cz = -(sf.y + sf.h / 2) / U; }
        var SX = sf._cx, SZ = sf._cz, sk, syaw, ss;
        if (sf.kind === 'tree') {
          sk = treeKey(sf); syaw = PC.hash01(sf.x | 0, sf.y | 0, 93) * 6.3; ss = (sf.s || 1) * (sf.what ? 1 : 1.25);   // v0.99.60 a palm / jungle tree / cacao (v0.99.62 + its variant)
          if (!sf._fit) { sf._yaw = syaw; sf._sc = ss; sf._look = treeLook(sf); }
          S[sk].add(SX, sf.y0 || 0, SZ, sf._yaw, 0, 0, sf._look ? [sf._sc * sf._look[3], sf._sc, sf._sc * sf._look[3]] : sf._sc, sf._look); fitTo(sf, sk, SX, SZ, sf._yaw, sf._sc, TRUNK_H); continue;
        }
        // MAIN STREET v2 (v0.99.37): the site, the market, the skate park, the hedges
        if (sf.kind === 'crane') { S.crane.add(SX, 0, SZ, sf.yaw || 0, 0, 0, 1); continue; }
        if (sf.kind === 'digger') { S.digger.add(SX, 0, SZ, sf.yaw || 0, 0, 0, sf.s || 1); fitTo(sf, 'digger', SX, SZ, sf.yaw || 0, sf.s || 1); continue; }      // v0.99.84 the DIG
        if (sf.kind === 'cutlery') { S[sf.what].add(SX, 0, SZ, sf.yaw || 0, 0, 0, 1.1); continue; }                    // v0.99.88 the GLOOP KING's table
        if (sf.kind === 'bumper') { S.bumper.add(SX, 0, SZ, 0, 0, 0, 1); continue; }                                   // v0.99.87 the pinball bumpers round the loading yard
        if (sf.kind === 'gcandle') { S.gcandle.add(SX, 0, SZ, sf.yaw || 0, 0, 0, 1); continue; }                     // v0.99.86 the birthday candles round the school field
        if (sf.kind === 'strut') { var sy0 = sf.y0 || 0; S.strut.add(SX, sy0, SZ, 0, 0, 0, [1, PC3.bldgFloors(sf) * FH - sy0, 1]); continue; }      // v0.99.85 the coaster's legs
        if (sf.kind === 'sprout') { S.sprout.add(SX, 0, SZ, sf.yaw || 0, 0, 0, 1.25); continue; }                    // the VEGGIE PATCH (v0.99.85)
        if (sf.kind === 'ringpost') { S.ringpost.add(SX, 0, SZ, 0, 0, 0, 1.25); continue; }                          // BIG FRANK's ring
        if (sf.kind === 'container') { S.container.add(SX, 0, SZ, sf.horiz ? 0 : Math.PI / 2, 0, 0, [3.6, 1.4, 1.3], CONT_TINT[sf.tint || 0]); continue; }
        if (sf.kind === 'stall') { S.stall.add(SX, 0, SZ, sf.yaw || 0, 0, 0, 1); continue; }
        if (sf.kind === 'girder') { S.girder.add(SX, 0, SZ, sf.horiz ? 0 : Math.PI / 2, 0, 0, [(sf.horiz ? sf.w : sf.h) / U, 1, 1]); continue; }
        if (sf.kind === 'rubble') { S.rubble.add(SX, 0, SZ, sf.yaw || 0, 0, 0, sf.s || 1); continue; }
        if (sf.kind === 'ledge') { S.ledge.add(SX, 0, SZ, 0, 0, 0, [sf.w / U, 1, sf.h / U]); continue; }
        if (sf.kind === 'rail') { S.rail.add(SX, 0, SZ, sf.horiz ? 0 : Math.PI / 2, 0, 0, [(sf.horiz ? sf.w : sf.h) / U, 1, 1]); continue; }
        if (sf.kind === 'sitefence') { S.sitefence.add(SX, 0, SZ, sf.v ? Math.PI / 2 : 0, 0, 0, [(sf.v ? sf.h : sf.w) / U, 1, 1]); continue; }
        if (sf.kind === 'hedgerow') { S.hedge.add(SX, 0, SZ, 0, 0, 0, [sf.w / U, 1.0, sf.h / U]); continue; }
        if (sf.kind === 'rock') {
          if (!sf._fit) { sf._yaw = PC.hash01(sf.x | 0, sf.y | 0, 94) * 6.3; sf._sc = [sf.w / U, 0.9, sf.h / U]; }
          S.rock.add(SX, 0, SZ, sf._yaw, 0, 0, sf._sc); fitTo(sf, 'rock', SX, SZ, sf._yaw, sf._sc); continue;
        }
        if (sf.kind === 'subcar') {
          var sh2 = sf.house;
          S.subcar.add((sf.x + sf.w / 2) / U, 0, -(sf.y + sf.h / 2) / U, 0, 0, 0, [sf.w / U, 2.2, sf.h / U], SUBCAR_TINT[sh2.tint || 0]);
          continue;
        }
        if (sf.kind === 'cave') {
          if (!sf._fit) sf._yaw = sf.yaw !== undefined ? sf.yaw : sf.what === 'sewerpipe' ? Math.floor(PC.hash01(sf.x | 0, sf.y | 0, 99) * 4) * Math.PI / 2 : PC.hash01(sf.x | 0, sf.y | 0, 99) * 6.3;
          var csc = sf.s || { crystal: 1.5, stalag: 1.6, shroom: 1.5, sewerpipe: 1.2 }[sf.what] || 1, cyaw = sf._yaw;
          S[sf.what].add(SX, 0, SZ, cyaw, 0, 0, csc, sf.what === 'crystal' ? CRYSTAL_TINT[sf.tint || 0] : sf.what === 'shroom' ? SHROOM_TINT[sf.tint || 0] : null);
          fitTo(sf, sf.what, SX, SZ, cyaw, csc, sf.what === 'shroom' || sf.what === 'stalag' ? TRUNK_H : BODY_H);
          continue;
        }
        if (sf.kind === 'lab') {
          // SUPER DUDE LABS buildings: tinted metal blocks with a hazard band + roof gear
          var lh = sf.house, LX = (sf.x + sf.w / 2) / U, LZ = -(sf.y + sf.h / 2) / U, lhh = (lh.tall || 1) * FH + 0.6;
          if (lh.tint === 3) { S.greenhouse.add(LX, 0, LZ, 0, 0, 0, [sf.w / U, 2.7, sf.h / U]); continue; }      // v0.99.87 the GROW LABS are glass
          S.labBlock.add(LX, 0, LZ, 0, 0, 0, [sf.w / U, lhh, sf.h / U], LAB_TINT[lh.tint || 0]);
          S.labRoof.add(LX, lhh, LZ, 0, 0, 0, [sf.w / U, 1, sf.h / U]);
          continue;
        }
        if (sf.kind === 'machine') {
          if (!sf._fit) sf._yaw = sf.yaw !== undefined ? sf.yaw : PC.hash01(sf.x | 0, sf.y | 0, 99) * 6.3;
          var msc = sf.s || { tank: 1.8, crates: 1.35, reactor: 1.7, coil: 1.8 }[sf.what] || 1, myaw = sf._yaw;
          S[sf.what].add(SX, 0, SZ, myaw, 0, 0, msc); fitTo(sf, sf.what, SX, SZ, myaw, msc);
          continue;
        }
        if (sf.kind === 'house') {
          // SWEET SUBURBS houses: pastel walls, a contrasting roof, door to the road
          var hs = sf.house, HX = (sf.x + sf.w / 2) / U, HZ = -(sf.y + sf.h / 2) / U, yawH = PC3.yawOf(hs.face || 0);
          var side = Math.abs(Math.sin(hs.face || 0)) < 0.5,       /* v0.99.44: facing east or west (no exact-float test) */ dW = (side ? sf.h : sf.w) / U, dD = (side ? sf.w : sf.h) / U, hgt = hs.bakery || hs.tall ? 2.85 : 2.4;      // v0.99.86 shops + the school stay under the camera (3.0): at 3.4 your view ended up inside them
          if (hs.built) continue;                                  // v0.99.86 THE GIANT CUPCAKE is its own mesh (builds3d.js)
          S.houseBody.add(HX, 0, HZ, yawH, 0, 0, [dW, hgt, dD], HOUSE_TINT[hs.bakery ? 5 : hs.tint]);
          S.houseRoof.add(HX, 0, HZ, yawH, 0, 0, [dW, hgt, dD], ROOF_TINT[hs.bakery ? 0 : hs.roof]);
          if (hs.ice) S.houseIcing.add(HX, 0, HZ, yawH, 0, 0, [dW, hgt, dD]);
          if (hs.bakery) { S.shopFront.add(HX, 0, HZ, yawH, 0, 0, [dW, hgt, dD]); S[['bakeryTop', 'donutTop', 'cakeTop'][(hs.kind || 0) % 3]].add(HX, hgt * 0.98, HZ, yawH, 0, 0, hs.top || 2.4); }
          continue;
        }
        // v0.99.43 the map kit: any model by key (a landmark at any size), refit to its mesh
        if (sf.kind === 'model') { if (!sf._fit) sf._yaw = sf.yaw !== undefined ? sf.yaw : PC.hash01(sf.x | 0, sf.y | 0, 98) * 6.3; S[sf.what].add(SX, sf.y0 || 0, SZ, sf._yaw, 0, 0, sf.s || 1, sf.tint || null); if (!sf.noFit) fitTo(sf, sf.what, SX, SZ, sf._yaw, sf.s || 1); continue; }
        if (sf.kind === 'candy') { if (!sf._fit) sf._yaw = PC.hash01(sf.x | 0, sf.y | 0, 98) * 6.3; S[sf.what].add(SX, 0, SZ, sf._yaw, 0, 0, sf.s || 1.5, CANDY_TINT[sf.tint || 0]); fitTo(sf, sf.what, SX, SZ, sf._yaw, sf.s || 1.5); continue; }
        if (sf.kind === 'pillar') { if (!sf._fit) sf._yaw = PC.hash01(sf.x | 0, sf.y | 0, 97) * 6.3; sk = sf.broken ? 'pillarB' : 'pillar'; S[sk].add(SX, 0, SZ, sf._yaw, 0, 0, sf.s || 1.0); fitTo(sf, sk, SX, SZ, sf._yaw, sf.s || 1.0); continue; }
        if (sf.kind === 'ruinwall') { S.ruinwall.add((sf.x + sf.w / 2) / U, 0, -(sf.y + sf.h / 2) / U, sf.horiz ? Math.PI / 2 : 0, 0, 0, [0.7, 1.9, Math.max(sf.w, sf.h) / U]); continue; }
        if (sf.kind === 'play') { S[sf.what].add(SX, 0, SZ, sf.yaw || 0, 0, 0, sf.s || 1.3); fitTo(sf, sf.what, SX, SZ, sf.yaw || 0, sf.s || 1.3); continue; }
        // v0.99.60 THE TREETOP VILLAGE: decks on stilts + rope bridges (you walk under them; floorAt puts you on top from above)
        if (sf.kind === 'deck') { var dt2 = PC3.bldgFloors(sf) * FH; S.treedeck.add(SX, 0, SZ, 0, 0, 0, [sf.w / U, dt2, sf.h / U]); if (sf.hut) S.hut.add(SX + sf.w / U * 0.27, dt2 + 0.08, SZ + sf.h / U * 0.27, sf.hutYaw || 0, 0, 0, Math.min(1.1, Math.min(sf.w, sf.h) / U / 2.2)); continue; }
        if (sf.kind === 'bridge') { var bt = PC3.bldgFloors(sf) * FH, bh = sf.hz === undefined ? sf.w >= sf.h : sf.hz; S.bridge.add(SX, bt - 0.04, SZ, bh ? 0 : Math.PI / 2, 0, 0, [(bh ? sf.w : sf.h) / U, 1, (bh ? sf.h : sf.w) / U]); continue; }
        if (sf.kind !== 'scaffold') continue;
        var hh = PC3.bldgFloors(sf) * FH;
        S.scaffold.add((sf.x + sf.w / 2) / U, 0, -(sf.y + sf.h / 2) / U, 0, 0, 0, [sf.w / U, hh, sf.h / U]);
      }
      var rp = PC3.District.ramps(cxi, cyi);
      for (i = 0; i < rp.length; i++) {
        var r = rp[i], L2 = r.h / U, rise = r.h1, hyp = Math.sqrt(L2 * L2 + rise * rise);
        S.ramp.add((r.x + r.w / 2) / U, rise / 2, -(r.y + r.h / 2) / U, 0, -Math.atan2(rise, L2), 0, [r.w / U, 1, hyp]);
      }
    }
    for (k in this.live) {
      var L = this.live[k].props;
      if (!L) continue;
      for (i = 0; i < L.length; i++) {
        var p = L[i], X = p.x / U, Z = -p.y / U, spin = PC.hash01(p.x | 0, p.y | 0, 91) * Math.PI * 2;
        if (p.k === 'lamp') {
          // arm reaches over the street (toward the crossroads)
          var C0 = Math.floor(p.x / C) * C + 256, C1 = Math.floor(p.y / C) * C + 256;
          var yaw = p.rot !== undefined && p.ms ? p.rot : Math.atan2(C1 - p.y, C0 - p.x);
          S.lamp.add(X, 0, Z, yaw, 0, 0, 1); S.lampBulb.add(X, 0, Z, yaw, 0, 0, 1); propSolid(p, 'lamp', X, Z, yaw, 1);
        } else if (p.k === 'bench') { S.bench.add(X, 0, Z, p.rot, 0, 0, 1); propSolid(p, 'bench', X, Z, p.rot, 1); }
        else if (p.k === 'lantern') { S.lantern.add(X, 0, Z, spin, 0, 0, 1.2); S.lanternGlow.add(X, 0, Z, spin, 0, 0, 1.2); propSolid(p, 'lantern', X, Z, spin, 1.2); }
        else if (p.k === 'pipes') { S.pipes.add(X, 0, Z, p.rot || 0, 0, 0, [1, 1, 1]); propSolid(p, 'pipes', X, Z, p.rot || 0, 1); }
        else if (p.k === 'fence') { S.fence.add(X, 0, Z, p.rot || 0, 0, 0, [p.len / U, 1.2, 1]); propSolid(p, 'fence', X, Z, p.rot || 0, [p.len / U, 1.2, 1]); }
        else if ((p.k === 'tower' || p.k === 'ac') && p.b._gone) continue;
        else if (p.k === 'tower' || p.k === 'ac') S[p.k].add(X, PC3.bldgFloors(p.b) * FH, Z, spin, 0, 0, 1);
        else if (p.k === 'fountain') { var fsc = p.s || 1; S.fountain.add(X, 0, Z, 0, 0, 0, fsc); S.water.add(X, 0, Z, 0, 0, 0, fsc); propSolid(p, 'fountain', X, Z, 0, fsc); }
        else if (p.k === 'flood') { S.flood.add(X, 0, Z, p.rot || 0, 0, 0, 1); S.floodGlow.add(X, 0, Z, p.rot || 0, 0, 0, 1); propSolid(p, 'flood', X, Z, p.rot || 0, 1); }
        else if (p._gone) continue;
        else if (S[p.k]) {
          var psc = p.s || (p.k === 'tree' ? 0.9 + PC.hash01(p.x | 0, p.y | 0, 92) * 0.35 : 1), pyaw = p.rot !== undefined && p.ms ? p.rot : spin;
          S[p.k].add(X, p.y0 || 0, Z, pyaw, 0, 0, psc);                 // v0.99.60 a prop may sit up high (a brazier's flame)
          if (SOLID_PROP[p.k]) propSolid(p, p.k, X, Z, pyaw, psc);
        }
      }
    }
    // v0.99.61 FAR TREES (Mark: "the trees didn't load"): the live chunks reach ~1000 px but the fog
    // ~1800, so the ring past them gets its tree pictures straight from the map's layout (2 triangles
    // each, no collision out there): no bare land on the horizon, nothing popping in
    var MMf = PC3.District && PC3.District.map && PC3.District.map();
    if (MMf && MMf.kit && MMf.layout && this._cc) {
      var idx = this._treeIdx;
      if (!idx || idx.map !== MMf || idx.seed !== PC3.District.seed) {
        idx = this._treeIdx = { map: MMf, seed: PC3.District.seed, bins: {} };
        MMf.layout().objects.forEach(function (o) { if (o.kind !== 'tree') return; var kk = Math.floor((o.x + o.w / 2) / C) + ',' + Math.floor((o.y + o.h / 2) / C); (idx.bins[kk] = idx.bins[kk] || []).push(o); });
      }
      var FR = this.R + 2;
      for (var fy2 = -FR; fy2 <= FR; fy2++) for (var fx2 = -FR; fx2 <= FR; fx2++) {
        var fk = (this._cc[0] + fx2) + ',' + (this._cc[1] + fy2), FL = idx.bins[fk];
        if (this.live[fk] || !FL) continue;
        for (i = 0; i < FL.length; i++) {
          var fo = FL[i], fkk = treeKey(fo), fsc = (fo.s || 1) * (fo.what ? 1 : 1.25), flk = fo._look || (fo._look = treeLook(fo));
          if (!(S[fkk] instanceof PC3.Imp)) continue;
          S[fkk].add((fo.x + fo.w / 2) / U, fo.y0 || 0, -(fo.y + fo.h / 2) / U, 0, 0, 0, flk ? [fsc * flk[3], fsc, fsc * flk[3]] : fsc, flk);
        }
      }
    }
    KEYS.forEach(function (n) { S[n].end(); });
  };

  // lift the ground grid onto the terrain + shade it (sun from the south-east;
  // a touch lighter the higher it is, like the map)
  var GRID_N = 32;
  PC3.City.prototype._shapeGround = function (s, cx, cy) {
    var D = PC3.District, GN = GRID_N, P = s.pos, K = s.col, any = false, j, i;
    var step = C / GN, gx = cx * C, gy = cy * C;
    // v0.99.37: on Main Street v2 flat ground shades to exactly 1 (a block with a
    // slab or a hill in it no longer reads 7% darker than its neighbours)
    var flat0 = D && D.map && D.map() ? 0.074 : 0;
    for (j = 0; j <= GN; j++) for (i = 0; i <= GN; i++) {
      var h = D && D.groundAt ? D.groundAt(gx + i * step, gy + j * step) : 0, o = (j * (GN + 1) + i);
      P[o * 3 + 1] = h;
      if (h) any = true;
      var sh = 1;
      if (h || any) {
        var hx = D.groundAt(gx + i * step + 8, gy + j * step) - D.groundAt(gx + i * step - 8, gy + j * step);
        var hy = D.groundAt(gx + i * step, gy + j * step + 8) - D.groundAt(gx + i * step, gy + j * step - 8);
        // gradient per unit (16 px = 0.5 units): slopes facing the SE sun stay bright
        var gxU = hx / 0.5, gyU = hy / 0.5, nl = 1 / Math.sqrt(1 + gxU * gxU + gyU * gyU);
        var lam = (0.45 * -gxU + 1.2 + 0.55 * gyU) * nl / 1.36;
        sh = Math.max(0.42, Math.min(1.12, 0.22 + 0.8 * lam + h * 0.045 + flat0));
      }
      K[o * 4] = K[o * 4 + 1] = K[o * 4 + 2] = sh;
    }
    if (!any && !s.hilly) return;                     // flat chunk, already flat
    s.hilly = any;
    s.ground.unfreezeWorldMatrix();
    s.ground.setIndices(any ? s.fullIdx : s.flatIdx);  // v0.99.40: the full grid only where the ground bends
    s.ground.updateVerticesData(BABYLON.VertexBuffer.PositionKind, P);
    s.ground.updateVerticesData(BABYLON.VertexBuffer.ColorKind, K);
    s.ground.refreshBoundingInfo();
  };

  PC3.City.prototype._bake = function (s, cx, cy) {
    var steps = this._bakeSteps(s, cx, cy);
    for (var i = 0; i < steps.length; i++) steps[i]();
  };
  // v0.99.22 PERF (Mark: "a stutter when walking and running sometimes"): a
  // bake is a few small STEPS so the game can spread one over several frames
  // (paint / daylight grade / surface texture / upload / terrain + buildings).
  // v0.99.21: painting goes to a CPU-side scratch canvas (willReadFrequently,
  // cheap read-backs), then one blit to the texture.
  PC3.City.prototype._bakeSteps = function (s, cx, cy) {
    var self = this, ts = this.ts || 1, TWp = C * ts, J = { id: null };
    var g = this._sg, street = !(PC3.District && PC3.District.stage !== 'street') && !PC3.MainStreet;   // v0.99.37: Main Street v2 paints in daylight
    var MS2 = PC3.District && PC3.District.map && PC3.District.map();      // v0.99.43: any map module (Main Street v2, the kit stages)
    var steps = [function () {
      if (PC3.District) PC3.District._painting = true;     // painters see no prop solids
      try { if (MS2) self._paint(s, g, ts, cx, cy, 'ground'); else self._paint(s, g, ts, cx, cy); } finally { if (PC3.District) PC3.District._painting = false; }
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (street && PC3.DAY) J.id = g.getImageData(0, 0, TWp, TWp);   // ONE read for both pixel passes
    }];
    if (MS2) steps.push(function () {                       // v0.99.37: Main Street v2's rooftops, a step of their own
      PC3.District._painting = true;
      try { g.setTransform(ts, 0, 0, ts, 0, 0); s.props = MS2.paint(g, cx, cy, 'roofs'); } finally { PC3.District._painting = false; g.setTransform(1, 0, 0, 1, 0, 0); }
    });
    if (street && PC3.DAY) {
      steps.push(function () { PC3.dayGrade(g, TWp, TWp, J.id); });
      steps.push(function () { PC3.texturize(g, cx, cy, ts, J.id); g.putImageData(J.id, 0, 0); J.id = null; });
    }
    steps.push(function () {
      g.setTransform(1, 0, 0, 1, 0, 0);
      s.tex.update(true);                                 // v1.0.4 straight from the shared canvas
    });
    steps.push(function () {
      s.ground.position.set(cx * CU, 0, -cy * CU);
      self._shapeGround(s, cx, cy);
      s.ground.setEnabled(true);
      s.ground.freezeWorldMatrix();
      self._afterBake(s, cx, cy);
    });
    return steps;
  };
  PC3.City.prototype._paint = function (s, g, ts, cx, cy, part) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, C * ts, C * ts);
    g.setTransform(ts, 0, 0, ts, 0, 0);          // painters draw in world px; HD bakes at 2x
    var MM = PC3.District && PC3.District.map && PC3.District.map();
    if (MM) {
      s.props = MM.paint(g, cx, cy, part);                // v0.99.37 MAIN STREET v2, v0.99.43 every kit stage (docs/MAP_DESIGN.md)
    } else {
      PC.paintRecord = [];
      try { PC.paintChunkD1(null, g, cx, cy); } finally { s.props = PC.paintRecord; PC.paintRecord = null; }
      // daylight grade + v0.96.0 surface textures: separate bake steps (_bakeSteps)
    }
  };
  // the building blocks of a freshly painted chunk (walls + roofs)
  PC3.City.prototype._afterBake = function (s, cx, cy) {
    var wx = cx * C, wy = cy * C;
    var rp = [], ru = [], ri = [], wp = [], wu = [], wi = [], wc = [], rc = [];
    s.blds = [];
    var solids = PC.chunkSolids(cx, cy);                 // v0.89.0 fix: the district's solids, not the default grid
    for (var n = 0; n < solids.length; n++) {
      var b = solids[n];
      if (b.kind) continue;                               // scaffolds + park trees / rocks / water / hedges / play sets: models (props), not blocks
      var a = arch(b.v), fl = PC3.bldgFloors(b), h = fl * FH;
      var x0 = b.x / U, x1 = (b.x + b.w) / U, zN = -b.y / U, zS = -(b.y + b.h) / U;
      // roof: the painted rooftop, minus the painted storefront strip
      var u0 = (b.x - wx) / C, u1 = (b.x + b.w - wx) / C;
      var vT = 1 - (b.y - wy) / C, vB = 1 - (b.y + b.h - FACE - wy) / C;
      var bi = rp.length / 3;
      rp.push(x0, h, zN, x1, h, zN, x1, h, zS, x0, h, zS);
      ru.push(u0, vT, u1, vT, u1, vB, u0, vB);
      ri.push(bi, bi + 1, bi + 2, bi, bi + 2, bi + 3);
      rc.push(1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1);
      var w0 = wp.length / 3;
      // walls: south (lit), east, west, north (darkest) - sun from the SE
      quadWalls(wp, wu, wi, wc, x0, zS, x1, zS, fl, a, 1.0);     // south
      quadWalls(wp, wu, wi, wc, x1, zS, x1, zN, fl, a, PC3.DAY ? 0.88 : 0.78);    // east
      quadWalls(wp, wu, wi, wc, x0, zN, x0, zS, fl, a, PC3.DAY ? 0.8 : 0.66);    // west
      quadWalls(wp, wu, wi, wc, x1, zN, x0, zN, fl, a, PC3.DAY ? 0.72 : 0.52);    // north
      s.blds.push({ b: b, r0: bi, w0: w0, w1: wp.length / 3, x0: x0, x1: x1, z0: zS, z1: zN, h: h, a: b._fade || 1 });
    }
    if (rp.length) {
      var roof = new BABYLON.Mesh('roof', this.scene), rv = new BABYLON.VertexData();
      rv.positions = rp; rv.uvs = ru; rv.indices = ri; rv.colors = rc;
      rv.normals = []; BABYLON.VertexData.ComputeNormals(rp, ri, rv.normals);
      rv.applyToMesh(roof, true); roof.material = s.mat; roof.isPickable = false; roof.freezeWorldMatrix();
      s.roof = roof;
      var walls = new BABYLON.Mesh('walls', this.scene), wv = new BABYLON.VertexData();
      wv.positions = wp; wv.uvs = wu; wv.indices = wi; wv.colors = wc;
      wv.normals = []; BABYLON.VertexData.ComputeNormals(wp, wi, wv.normals);
      wv.applyToMesh(walls, true); walls.material = this.wallMat; walls.isPickable = false; walls.freezeWorldMatrix();
      s.walls = walls;
      s.rc = new Float32Array(rc); s.wc = new Float32Array(wc);
      walls.hasVertexAlpha = false; roof.hasVertexAlpha = false;
      var pre = false;
      for (var q = 0; q < s.blds.length; q++) if (s.blds[q].a < 1) { this._setAlpha(s, s.blds[q]); pre = true; }
      if (pre) this._pushAlpha(s);
    }
  };

  // ---- SEE-THROUGH (v0.82.2, Mark: "a way for the player to see past or
  // through a building if Danny is behind it... make it completely
  // transparent"). Any building between the camera and Danny, or around
  // the camera, fades out fully (its painted footprint stays on the street,
  // so you still know it is there) and fades back once he is clear.
  var FADE_TO = 0, FADE_RATE = 7;
  // does the segment p -> q cross the box (slab test)
  function segBox(px, py, pz, qx, qy, qz, B, pad) {
    var t0 = 0, t1 = 1, P = [px, py, pz], D = [qx - px, qy - py, qz - pz];
    var lo = [B.x0 - pad, -1, B.z0 - pad], hi = [B.x1 + pad, B.h + 0.2, B.z1 + pad];
    for (var k = 0; k < 3; k++) {
      if (Math.abs(D[k]) < 1e-6) { if (P[k] < lo[k] || P[k] > hi[k]) return false; continue; }
      var a = (lo[k] - P[k]) / D[k], b = (hi[k] - P[k]) / D[k];
      if (a > b) { var tt = a; a = b; b = tt; }
      if (a > t0) t0 = a; if (b < t1) t1 = b;
      if (t0 > t1) return false;
    }
    return true;
  }
  PC3.City.prototype.fade = function (cam, hx, hy, hz, hH, dt) {
    var cx = cam.x, cy = cam.y, cz = cam.z, propFlip = false;
    for (var k in this.live) {
      var s = this.live[k];
      if (!s.blds) continue;
      var dirty = false;
      for (var i = 0; i < s.blds.length; i++) {
        var B = s.blds[i];
        // only bother with buildings near the camera-hero line
        var hide = segBox(cx, cy, cz, hx, hy + 0.25, hz, B, 0.15) || segBox(cx, cy, cz, hx, hy + hH, hz, B, 0.15) ||
          (cx > B.x0 - 0.6 && cx < B.x1 + 0.6 && cz > B.z0 - 0.6 && cz < B.z1 + 0.6 && cy < B.h + 0.6);
        var want = hide ? FADE_TO : 1;
        if (B.a === want) continue;
        B.a = want > B.a ? Math.min(want, B.a + dt * FADE_RATE) : Math.max(want, B.a - dt * FADE_RATE);
        var gone = B.a < 0.5;
        if (gone !== !!B.b._gone) { B.b._gone = gone; propFlip = true; }
        B.b._fade = B.a;
        this._setAlpha(s, B);
        dirty = true;
      }
      if (dirty) this._pushAlpha(s);
      // park trees hide the same way (they are tall enough to bury him)
      if (s.props) for (var j = 0; j < s.props.length; j++) {
        var P = s.props[j];
        if (P.k !== 'tree') continue;
        var TX = P.x / U, TZ = -P.y / U;
        var TB = P._box || (P._box = { x0: TX - 0.75, x1: TX + 0.75, z0: TZ - 0.75, z1: TZ + 0.75, h: 2.6 });
        var tg = segBox(cx, cy, cz, hx, hy + 0.25, hz, TB, 0) || segBox(cx, cy, cz, hx, hy + hH, hz, TB, 0);
        if (tg !== !!P._gone) { P._gone = tg; propFlip = true; }
      }
    }
    if (propFlip) this.buildProps();
  };
  PC3.City.prototype._setAlpha = function (s, B) {
    for (var v = B.w0; v < B.w1; v++) s.wc[v * 4 + 3] = B.a;
    for (var r = B.r0; r < B.r0 + 4; r++) s.rc[r * 4 + 3] = B.a;
  };
  PC3.City.prototype._pushAlpha = function (s) {
    if (!s.walls) return;
    var any = false;
    for (var i = 0; i < s.blds.length; i++) if (s.blds[i].a < 0.999) { any = true; break; }
    s.walls.updateVerticesData(BABYLON.VertexBuffer.ColorKind, s.wc);
    s.roof.updateVerticesData(BABYLON.VertexBuffer.ColorKind, s.rc);
    // only a chunk with a fading building pays for the transparent pass
    s.walls.hasVertexAlpha = any; s.roof.hasVertexAlpha = any;
  };

  // one wall face, a quad per floor so the window rows tile cleanly
  function quadWalls(P, UV, IX, CO, ax, az, bx, bz, floors, a, shade) {
    var len = Math.sqrt((bx - ax) * (bx - ax) + (bz - az) * (bz - az));
    var uEnd = len / BAY;
    for (var f = 0; f < floors; f++) {
      var y0 = f * FH, y1 = y0 + FH, row = a * 2 + (f === 0 ? 1 : 0);
      var vb = 1 - (row + 1) / 8 + 0.5 / 256, vt = 1 - row / 8 - 0.5 / 256;
      var i = P.length / 3;
      P.push(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y1, az);
      UV.push(0, vb, uEnd, vb, uEnd, vt, 0, vt);
      IX.push(i, i + 1, i + 2, i, i + 2, i + 3);
      var s = shade * (f === 0 ? 1 : 0.92 + 0.08 * (f / floors));
      for (var k = 0; k < 4; k++) CO.push(s, s, s * 1.02, 1);
    }
  }
})();
