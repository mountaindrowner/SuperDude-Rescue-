// sky3d.js - THE SKY AND THE HORIZON (v0.99.67, Step 1 part 2 of the PokéBonk homage;
// docs/PB_MASTER_TEMPLATE.md 2.3, DECISIONS F27 #2). Two things that are never "out there":
//  - a SKY DOME that follows the camera: a gradient in flat bands with dithered seams (pixel
//    sky), slow cartoon clouds (a lit top, a shaded underside), its horizon the fog colour so the
//    world melts into it. Its colours follow the zone's time of day (run3d zoneLook sets the fog).
//  - a HORIZON RING: a camera-centred band of painted hills and a treeline (made in code, our
//    own art), hazed into the fog at its foot, so a view ends on land, not a pale wall.
//    v0.99.70 (Mark: "if this is supposed to be an island ... just sky and horizon and water"):
//    a map with a SEA edge (M.sea, the Jungle Island) gets an OPEN SEA ring instead: water from
//    the eye-level horizon down, no hills, no trees.
// Nothing is built beyond the edge (W4 / P4 hold): both are pictures around the camera.
// ?sky=0 turns them off.
window.PC3 = window.PC3 || {};
(function () {
  var VS = [
    'precision highp float;',
    'attribute vec3 position;',
    'uniform mat4 worldViewProjection;',
    'varying vec3 vDir;',
    'void main(void) { vDir = position; gl_Position = worldViewProjection * vec4(position, 1.0); }'
  ].join('\n');
  var FS = [
    'precision highp float;',
    'varying vec3 vDir;',
    'uniform vec3 top;', 'uniform vec3 hor;', 'uniform vec3 cloud;', 'uniform float time;', 'uniform float cover;', 'uniform float cave;',
    'float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }',
    'float bayer(vec2 p) { vec2 q = mod(floor(p), 4.0); float a = mod(q.x + q.y * 2.0, 4.0); return (a + mod(q.y, 2.0) * 0.5) / 4.0; }',
    'void main(void) {',
    '  vec3 d = normalize(vDir);',
    '  float e = clamp(d.y, 0.0, 1.0);',
    '  vec2 sp = floor(gl_FragCoord.xy / 3.0);',                       // pixelate in 3x3 screen blocks
    '  float t = pow(e, 0.6) * 7.0;',
    '  float band = floor(t + bayer(sp) * 0.9 - 0.45) / 7.0;',          // 7 flat bands, dithered seams
    '  vec3 col = mix(hor, top, clamp(band, 0.0, 1.0));',
    // v0.99.88 THE UNDERGROUND: rock overhead, no sky: slabs of stone with dark cracks, seams of glowing crystal
    '  if (cave > 0.5) {',
    '    vec2 rp = d.xz / (d.y + 0.32) * 3.0;',
    '    vec2 rq = floor(rp * 9.0) / 9.0;',
    '    float r1 = vn(rq * 1.7) * 0.6 + vn(rq * 4.1) * 0.4, r2 = vn(rq * 1.7 + vec2(0.0, 0.22)) * 0.6 + vn(rq * 4.1 + vec2(0.0, 0.22)) * 0.4;',
    '    float st = floor((r1 + bayer(sp) * 0.05) * 7.0) / 7.0;',
    '    col = mix(hor * 0.86, top, clamp(e * 1.5, 0.0, 1.0)) * (0.72 + st * 0.5);',
    '    if (r1 - r2 > 0.05) col *= 1.16; else if (r2 - r1 > 0.05) col *= 0.78;',
    '    if (abs(fract(r1 * 5.0) - 0.5) < 0.045) col *= 0.62;',
    '    float g = h2(floor(rp * 15.0)); if (g > 0.988 && r1 > 0.45) col = mix(col, g > 0.994 ? vec3(0.5, 0.95, 1.0) : vec3(1.0, 0.6, 0.95), 0.55 + 0.35 * sin(time * 1.6 + g * 900.0));',
    '  } else if (d.y > 0.03) {',
    '    vec2 cp = d.xz / (d.y + 0.25) * 2.2 + vec2(time * 0.012, time * 0.004);',
    '    float n = vn(cp * 1.3) * 0.65 + vn(cp * 2.9) * 0.35;',
    '    float m = n - (1.0 - cover);',
    '    float dith = bayer(sp) * 0.06;',
    '    if (m > 0.02 + dith) {',
    '      float under = vn(cp * 1.3 + vec2(0.0, 0.18)) * 0.65 + vn(cp * 2.9 + vec2(0.0, 0.18)) * 0.35;',
    '      vec3 c = m > 0.12 + dith ? cloud : mix(cloud, top, 0.35);',
    '      if (under - (1.0 - cover) < 0.06) c *= vec3(0.82, 0.84, 0.95);',   // the shaded underside
    '      col = mix(col, c, smoothstep(0.03, 0.25, d.y));',
    '    }',
    '  }',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  var Sky = PC3.Sky = { on: false, dome: null, ring: null, mat: null, cover: 0.36, topTint: '#3f87e8' };

  // the horizon picture: far hills (cool, hazy) + a near treeline (darker), tiling across
  function paintRing(W, H, seed) {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    function rnd(i) { var x = Math.sin(i * 127.1 + seed * 31.7) * 43758.5453; return x - Math.floor(x); }
    function ridge(x, base, amp, f, o) {
      var v = 0, a = amp, ff = f;
      for (var k = 0; k < 4; k++) { var p = x * ff + o * (k + 1), i = Math.floor(p), fr = p - i, s = fr * fr * (3 - 2 * fr);
        v += ((rnd(i + k * 97) * (1 - s) + rnd(i + 1 + k * 97) * s) - 0.5) * a; a *= 0.5; ff *= 2.1; }
      return base - v;
    }
    // far hills: one flat cool tone with a lighter crest line
    for (var x = 0; x < W; x++) {
      var u = x / W * 6, y1 = Math.round(ridge(u, H * 0.42, H * 0.34, 1, 3));
      g.fillStyle = '#8fa3bd'; g.fillRect(x, y1, 1, H - y1);
      g.fillStyle = '#a9bad0'; g.fillRect(x, y1, 1, 2);
      // near treeline: bumpy crowns
      var y2 = Math.round(ridge(u * 2.6, H * 0.66, H * 0.2, 1, 11) - Math.abs(Math.sin(x * 0.21 + rnd(x >> 3) * 6)) * 5);
      g.fillStyle = '#4f7a52'; g.fillRect(x, y2, 1, H - y2);
      g.fillStyle = '#6a9a62'; g.fillRect(x, y2, 1, 2);
    }
    return cv;
  }

  // v0.99.84 A CITY's skyline (M.skyline): three hazy rows of towers with lit windows, standing on the horizon
  function paintCity(W, H, seed) {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d'), n = 0;
    function rnd() { var x = Math.sin((++n) * 127.1 + seed * 31.7) * 43758.5453; return x - Math.floor(x); }
    [['#b3c6dc', '#c3d3e4', 0.16, 0.50, 26, 0], ['#93abc8', '#a9bdd6', 0.36, 0.60, 34, 0.35], ['#728cac', '#8aa2bf', 0.54, 0.70, 44, 0.5]].forEach(function (L, li) {
      for (var x = 0; x < W;) {
        var w = 12 + Math.floor(rnd() * L[4]), top = Math.round(H * (L[2] + rnd() * (L[3] - L[2]))); if (x + w > W - 8) w = W - x;
        g.fillStyle = L[0]; g.fillRect(x, top, w, H - top); g.fillStyle = L[1]; g.fillRect(x, top, w, 2); g.fillRect(x, top, 2, H - top);
        var k = rnd(); g.fillStyle = L[0];
        if (w > 16 && k < 0.22) { g.fillRect(x + 4, top - 5, w - 8, 5); g.fillRect(x + (w >> 1), top - 14, 1, 10); }                       // a stepped top + a mast
        else if (w > 14 && k < 0.4) { g.fillRect(x + (w >> 1) - 4, top - 8, 8, 5); g.fillRect(x + (w >> 1) - 3, top - 3, 1, 3); g.fillRect(x + (w >> 1) + 2, top - 3, 1, 3); }      // a water tower
        else if (k < 0.5) for (var s = 0; s < 6; s++) g.fillRect(x + s, top - s - 1, Math.max(1, w - s * 2), 1);                             // a slanted roof
        if (L[5]) for (var wy = top + 5; wy < H * 0.9; wy += 6) for (var wx = x + 4; wx < x + w - 3; wx += 5) if (rnd() < L[5]) { g.fillStyle = rnd() < 0.18 ? '#ffe9b0' : li === 2 ? '#a3bad4' : '#b6c9de'; g.fillRect(wx, wy, 2, 3); }
        x += w;
      }
    });
    return cv;
  }

  // v0.99.86 A NEIGHBORHOOD on the horizon (recipe skyline 'roofs'): hazy rows of gabled houses, trees, a water tower
  function paintRoofs(W, H, seed) {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var g = cv.getContext('2d'), n = 0;
    function rnd() { var x = Math.sin((++n) * 127.1 + seed * 31.7) * 43758.5453; return x - Math.floor(x); }
    [['#b9c9dd', '#c8d5e5', '#b3c9c4', 0.50, 20], ['#a3b4cf', '#b9a9c6', '#93b3a6', 0.60, 26], ['#8c9dbd', '#a98fb0', '#7ba08e', 0.70, 32]].forEach(function (L, li) {
      var base = H * L[3]; g.fillStyle = L[2]; g.fillRect(0, base + 12, W, H); 
      for (var x = 4; x < W - L[4] - 6;) {
        var w = L[4] * (0.7 + rnd() * 0.6) | 0, k = rnd(), hh = w * 0.45 | 0;
        if (k < 0.32) { g.fillStyle = L[2]; for (var b = 0; b < 3; b++) { g.beginPath(); g.arc(x + w * (0.25 + b * 0.25), base + 6 - (b === 1 ? 7 : 0), w * 0.3, 0, 6.29); g.fill(); } }
        else {
          g.fillStyle = L[0]; g.fillRect(x + 2, base + 12 - hh, w - 4, hh + 4); g.fillStyle = L[1]; for (var s = 0; s < w / 2; s++) g.fillRect(x + s, base + 12 - hh - s * 0.6, w - s * 2, 1); g.fillRect(x + w * 0.68, base + 12 - hh - w * 0.3, 3, w * 0.2);
          if (li) { g.fillStyle = '#ffe9b0'; g.fillRect(x + w * 0.3 | 0, base + 16 - hh, 3, 3); g.fillStyle = '#d3e2f2'; g.fillRect(x + w * 0.6 | 0, base + 16 - hh, 3, 3); }
        }
        x += w + 2 + rnd() * 7;
      }
      if (li === 1) [0.21, 0.68].forEach(function (f) { var tx = W * f; g.fillStyle = L[0]; g.fillRect(tx - 9, base - 30, 18, 12); g.fillStyle = L[1]; g.beginPath(); g.moveTo(tx - 11, base - 30); g.lineTo(tx, base - 38); g.lineTo(tx + 11, base - 30); g.fill(); g.fillStyle = L[0]; g.fillRect(tx - 7, base - 18, 2, 30); g.fillRect(tx + 5, base - 18, 2, 30); });
    });
    return cv;
  }

  // v1.1.0 THE SNOWY MOUNTAINS on the horizon (recipe skyline 'alps'): three ranges with snow caps, pines at the foot
  function paintAlps(W, H, seed) {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var g = cv.getContext('2d'), n = 0;
    function rnd() { var x = Math.sin((++n) * 127.1 + seed * 31.7) * 43758.5453; return x - Math.floor(x); }
    [['#9db9de', '#e6f1fc', '#87a5cf', 0.60, 112, 66], ['#7f9fce', '#f4faff', '#6b8bbd', 0.70, 74, 44], ['#6a8cba', '#ffffff', '#587aa8', 0.80, 46, 26]].forEach(function (L) {
      var base = H * L[3]; g.fillStyle = L[0]; g.fillRect(0, base, W, H);
      for (var x = L[4] * 0.6; x < W - L[4] * 0.6; x += L[4] * (0.55 + rnd() * 0.4)) {      // (nothing crosses the picture's edge: it repeats)
        var h = L[5] * (0.6 + rnd() * 0.5) | 0, hw = L[4] * 0.6, cap = 0.38 + rnd() * 0.14;
        for (var y = 0; y <= h; y++) { var f = y / h, w = hw * f, jag = ((y * 7) % 5) - 2, X0 = x - w, X1 = x + w; g.fillStyle = f < cap + jag * 0.03 ? L[1] : L[0]; g.fillRect(X0 | 0, base - h + y | 0, X1 - X0 | 0, 1); g.fillStyle = f < cap + jag * 0.03 ? '#c4d9f0' : L[2]; g.fillRect(x + w * 0.12 + jag | 0, base - h + y | 0, w * 0.88 | 0, 1); }
      }
    });
    for (var t = 4; t < W - 8; t += 5 + rnd() * 7) { var th = 7 + rnd() * 9 | 0, by = H * 0.86; g.fillStyle = rnd() < 0.5 ? '#3f6f7c' : '#4c7f86'; for (var q = 0; q < th; q++) g.fillRect(t - q * 0.32 | 0, by - th + q | 0, q * 0.64 + 1 | 0, 1); g.fillStyle = '#eaf4ff'; g.fillRect(t - 1 | 0, by - th | 0, 2, 2); }
    g.fillStyle = '#e4effa'; g.fillRect(0, H * 0.86 | 0, W, H);
    return cv;
  }

  // v0.99.87 A RESEARCH CITY on the horizon (recipe skyline 'works'): towers, domes, stacks, dishes
  function paintWorks(W, H, seed) {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var g = cv.getContext('2d'), n = 0;
    function rnd() { var x = Math.sin((++n) * 127.1 + seed * 31.7) * 43758.5453; return x - Math.floor(x); }
    [['#b6c6de', '#c6d4e6', 0.52, 26], ['#97abcc', '#a9bdd8', 0.62, 34], ['#7a90b4', '#8ea4c4', 0.72, 40]].forEach(function (L, li) {
      var base = H * L[2] + 12; g.fillStyle = L[0]; g.fillRect(0, base, W, H);
      for (var x = 2; x < W - L[3] - 12;) {
        var w = L[3] * (0.6 + rnd() * 0.7) | 0, k = rnd(), h = 12 + rnd() * 20 | 0, s; g.fillStyle = L[0];
        if (k < 0.1) { for (s = 0; s < h + 8; s++) { var u = s / (h + 8), ww = w * (0.62 + 0.38 * Math.pow(Math.abs(u - 0.7) / 0.7, 1.4)) * 0.8; g.fillRect(x + (w - ww) / 2, base - s, ww, 1); } g.fillStyle = 'rgba(255,255,255,0.5)'; for (s = 0; s < 4; s++) { g.beginPath(); g.arc(x + w / 2 + s * 4, base - h - 12 - s * 4, 4 + s * 1.5, 0, 6.29); g.fill(); } }
        else if (k < 0.3) { g.beginPath(); g.arc(x + w / 2, base, w / 2, Math.PI, 0); g.fill(); g.fillStyle = L[1]; g.fillRect(x + w / 2, base - w / 2, 1, w / 2); }
        else if (k < 0.55) { for (s = 0; s < 3; s++) g.fillRect(x + s * w / 3 + 2, base - h - 12 + s * 5, w / 5, h + 14); g.fillStyle = '#e88a8a'; for (s = 0; s < 3; s++) g.fillRect(x + s * w / 3 + 2, base - h - 12 + s * 5, w / 5, 2); }
        else if (k < 0.66) { g.fillRect(x + w / 2 - 1, base - h, 3, h); g.beginPath(); g.ellipse(x + w / 2, base - h, w * 0.32, w * 0.16, -0.5, 0, 6.29); g.fill(); }
        else { g.fillRect(x, base - h, w, h); g.fillStyle = L[1]; g.fillRect(x, base - h, w, 2); if (li) for (var wy = base - h + 5; wy < base - 2; wy += 5) for (var wx = x + 3; wx < x + w - 3; wx += 5) if (rnd() < 0.4) { g.fillStyle = rnd() < 0.25 ? '#ffe9b0' : '#cfe2f4'; g.fillRect(wx, wy, 2, 2); } }
        x += w + 1 + rnd() * 5;
      }
    });
    return cv;
  }

  // v0.99.88 THE CAVE's far wall (recipe skyline 'cave'): rock columns up into the dark, arches, the lit windows of
  // the leftovers' kingdom, drain pipes dripping slime
  function paintCave(W, H, seed) {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var g = cv.getContext('2d'), n = 0, x, k;
    function rnd() { var x2 = Math.sin((++n) * 127.1 + seed * 31.7) * 43758.5453; return x2 - Math.floor(x2); }
    [['#8f88b4', '#a29bc6', 0.10, 0.34, 40], ['#6f6896', '#837bab', 0.30, 0.52, 52], ['#544d78', '#686090', 0.52, 0.70, 60]].forEach(function (L, li) {
      for (x = 0; x < W;) { var w = 14 + rnd() * L[4] | 0, t0 = H * (L[2] + rnd() * (L[3] - L[2])) | 0; if (x + w > W - 10) w = W - x; for (k = 0; k < w; k++) { var u = Math.abs(k / w - 0.5) * 2, y = t0 + Math.floor(u * u * 22 + (rnd() - 0.5) * 3); g.fillStyle = L[0]; g.fillRect(x + k, y, 1, H - y); g.fillStyle = L[1]; g.fillRect(x + k, y, 1, 2); } if (li && rnd() < 0.55) { g.fillStyle = L[1]; g.fillRect(x + (w * 0.3 | 0), t0 + 16, 2, H); } x += w; }
      if (li) for (k = 0; k < 26; k++) { var hx = rnd() * (W - 20) | 0, hy = H * (li === 1 ? 0.62 : 0.78) + rnd() * 10 | 0, hw = 8 + rnd() * 9 | 0; g.fillStyle = li === 1 ? '#7d6a86' : '#5f4c6c'; g.fillRect(hx, hy, hw, 16); g.fillStyle = ['#c0566a', '#4f8f9c', '#b98a3c'][k % 3]; for (var s = 0; s < 5; s++) g.fillRect(hx - 1 + s, hy - s, hw + 2 - s * 2, 1); g.fillStyle = '#ffe08a'; g.fillRect(hx + 2, hy + 4, 2, 3); g.fillRect(hx + hw - 4, hy + 4, 2, 3); }
      if (li === 1) for (k = 0; k < 7; k++) { var px = rnd() * (W - 40) | 0, py = H * 0.5 + rnd() * 14 | 0; g.fillStyle = '#4a4468'; g.beginPath(); g.arc(px + 8, py, 9, 0, 6.29); g.fill(); g.fillStyle = '#2c2744'; g.beginPath(); g.arc(px + 8, py, 6, 0, 6.29); g.fill(); g.fillStyle = '#8fe04a'; g.fillRect(px + 4, py + 2, 8, 40); g.fillStyle = '#c4ff7a'; g.fillRect(px + 6, py + 2, 2, 40); }
    });
    return cv;
  }

  // the open sea: flat water from the horizon line (eye level: the ring's y 0) down, a pale
  // haze line at the horizon, darker water and thin pixel wave streaks nearer
  var RING_H = 14, RING_Y = 2.5;
  function paintSea(W, H, seed) {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    function rnd(i) { var x = Math.sin(i * 127.1 + seed * 31.7) * 43758.5453; return x - Math.floor(x); }
    var hy = Math.round(H * (RING_H / 2 + RING_Y) / RING_H), fade = Math.round((H - hy) * 0.55);   // the eye-level horizon; the haze below it
    // the far sea: solid at the horizon line, melting into the haze (alpha) toward the near water,
    // so the real sea, the haze and the horizon read as one view (the ring blends, it is not cut)
    for (var y = hy; y < hy + fade; y++) {
      var k = (y - hy) / fade, a = Math.max(0, 0.9 - k * 0.95);
      g.fillStyle = 'rgba(' + Math.round(104 + 30 * k) + ',' + Math.round(172 + 24 * k) + ',' + Math.round(222 + 12 * k) + ',' + a.toFixed(3) + ')';
      g.fillRect(0, y, W, 1);
    }
    g.fillStyle = 'rgba(52,118,182,1)'; g.fillRect(0, hy, W, 1);            // the crisp line where sea meets sky
    for (var i = 0; i < 180; i++) {                                         // a few glints near the horizon
      var yy = hy + 2 + Math.floor(Math.pow(rnd(i), 1.8) * fade * 0.6), len = 2 + Math.floor(rnd(i + 900) * 6);
      g.fillStyle = rnd(i + 300) > 0.45 ? 'rgba(225,244,252,0.8)' : 'rgba(44,104,166,0.8)';
      g.fillRect(Math.floor(rnd(i + 600) * W), yy, len, 1);
    }
    return cv;
  }

  Sky.init = function (scene) {
    if (this.on || /[?&]sky=0/.test(location.search) || !window.BABYLON) return;
    try {
      BABYLON.Effect.ShadersStore.pcSkyVertexShader = VS;
      BABYLON.Effect.ShadersStore.pcSkyFragmentShader = FS;
      var mat = this.mat = new BABYLON.ShaderMaterial('pcSky', scene, { vertex: 'pcSky', fragment: 'pcSky' },
        { attributes: ['position'], uniforms: ['worldViewProjection', 'top', 'hor', 'cloud', 'time', 'cover', 'cave'] });
      mat.backFaceCulling = false; mat.disableDepthWrite = true;
      var dome = this.dome = BABYLON.MeshBuilder.CreateSphere('pcSkyDome', { diameter: 118, segments: 24, sideOrientation: BABYLON.Mesh.BACKSIDE }, scene);
      dome.material = mat; dome.infiniteDistance = true; dome.isPickable = false; dome.applyFog = false;
      // the horizon ring: an open cylinder around the camera, the picture repeated 3 times
      function ringTex(name, cv) {
        var t = new BABYLON.DynamicTexture(name, cv, scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE);
        t.hasAlpha = true; t.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE; t.uScale = 3; t.update(true);      // v0.99.84 FIXED: every horizon was drawn upside down (hills hung from the sky, a strip of sea floated in the clouds)
        return t;
      }
      // v1.0.8 a horizon is painted when a stage first shows it (all six were painted at start-up: 1 MB each,
      // and a game shows one). A phone lets the last one go when the stage changes; they paint the same again.
      var RINGS = { land: ['pcRingTex', paintRing, 7, 'landTex'], sea: ['pcRingSeaTex', paintSea, 7, 'seaTex'], city: ['pcRingCityTex', paintCity, 5, 'cityTex'],
        roofs: ['pcRingRoofTex', paintRoofs, 9, 'roofTex'], works: ['pcRingWorksTex', paintWorks, 11, 'worksTex'], cave: ['pcRingCaveTex', paintCave, 13, 'caveTex'], alps: ['pcRingAlpsTex', paintAlps, 17, 'alpsTex'] }, made = {}, sky = this;
      this.ringOf = function (kind) { var Q = RINGS[kind] || RINGS.land, k = RINGS[kind] ? kind : 'land'; return made[k] || (made[k] = ringTex(Q[0], Q[1](1024, 128, Q[2]))); };
      this.ringDrop = function (kind) { if (made[kind] && made[kind] !== sky.rm.diffuseTexture) { made[kind].dispose(); delete made[kind]; } };
      Object.keys(RINGS).forEach(function (k) { Object.defineProperty(sky, RINGS[k][3], { configurable: true, get: function () { return sky.ringOf(k); } }); });      // sky.landTex, sky.seaTex ...
      this.kind = null;                                    // the first frame picks the stage's horizon
      var rm = new BABYLON.StandardMaterial('pcRing', scene);
      rm.disableLighting = true; rm.useAlphaFromDiffuseTexture = true;
      rm.backFaceCulling = false; rm.fogEnabled = false; rm.disableDepthWrite = true;
      rm.transparencyMode = BABYLON.Material.MATERIAL_ALPHATEST; rm.alphaCutOff = 0.5;
      var ring = this.ring = BABYLON.MeshBuilder.CreateCylinder('pcRing', { diameter: 112, height: RING_H, tessellation: 64, cap: BABYLON.Mesh.NO_CAP, sideOrientation: BABYLON.Mesh.BACKSIDE }, scene);
      ring.material = rm; ring.infiniteDistance = true; ring.isPickable = false; ring.position.y = RING_Y;
      this.rm = rm;
      var self = this;
      scene.onBeforeRenderObservable.add(function () { self.frame(scene); });
      this.on = true;
    } catch (e) { this.on = false; if (window.console) console.warn('sky', e); }
  };
  // every frame: the horizon is the fog, the top a deeper version of it; the ring hazes into the fog
  Sky.frame = function (scene) {
    if (!this.on) return;
    var f = scene.fogColor || new BABYLON.Color3(0.6, 0.85, 1), tt = BABYLON.Color3.FromHexString(this.topTint);
    var top = BABYLON.Color3.Lerp(f, tt, 0.55);
    this.mat.setColor3('hor', f); this.mat.setColor3('top', top);
    this.mat.setColor3('cloud', BABYLON.Color3.Lerp(new BABYLON.Color3(1, 1, 1), f, 0.12));
    this.mat.setFloat('time', PC3.now || 0); this.mat.setFloat('cover', this.cover);
    // the ring: land hills, or the open sea round an island (the map in play says which)
    var MM = PC3.District && PC3.District.map && PC3.District.map(), kind = MM && MM.sea ? 'sea' : MM && MM.skyline ? 'city' : MM && MM.RC && MM.RC.skyline ? MM.RC.skyline : 'land';
    if (kind !== this.kind) {
      var was = this.kind;
      this.kind = kind; this.rm.diffuseTexture = this.rm.emissiveTexture = this.ringOf(kind);
      if (was && PC3.phone && PC3.phone()) this.ringDrop(was);
      this.rm.transparencyMode = kind === 'sea' ? BABYLON.Material.MATERIAL_ALPHABLEND : BABYLON.Material.MATERIAL_ALPHATEST;   // the sea melts into the haze
    }
    // tinted toward the fog (far hills melt in; the sea only a little, it is already sky-pale)
    this.mat.setFloat('cave', kind === 'cave' ? 1 : 0); if (kind === 'cave') this.mat.setColor3('top', new BABYLON.Color3(0.13, 0.1, 0.21));
    this.rm.emissiveColor = BABYLON.Color3.Lerp(new BABYLON.Color3(1, 1, 1), f, kind === 'sea' ? 0.2 : kind === 'city' || kind === 'roofs' || kind === 'works' ? 0.4 : kind === 'alps' ? 0.22 : kind === 'cave' ? 0.3 : 0.45);
    this.rm.diffuseColor = new BABYLON.Color3(0, 0, 0);
  };
})();
