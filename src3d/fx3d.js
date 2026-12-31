// fx3d.js - the 3D effects kit, part 1 (v0.85.0, build plan Phase 1a).
// Additive GLOWS drawn as camera-facing sprites: one soft-circle texture
// painted in code (stacked rings, the VFX DNA "five-band" idea), one sprite
// manager with ADD blending, refilled every frame from a pool (immediate
// mode, like the instance sets). Used for gem shine, hit flashes, kill
// pops, pickup sparkles, the level-up pillar and spawn puffs.
window.PC3 = window.PC3 || {};
(function () {
  function glowCanvas() {
    // 4 cells (32 px): soft dot, hard ring, star, pillar
    var cv = document.createElement('canvas');
    cv.width = 512; cv.height = 128;            // v0.99.9 HD: 4x cells
    var g = cv.getContext('2d');
    g.scale(4, 4);
    // 0: soft dot from stacked rings (pixel steps, not a smooth gradient)
    for (var r = 15, a = 0.08; r >= 2; r -= 2, a += 0.07) {
      g.fillStyle = 'rgba(255,255,255,' + Math.min(1, a).toFixed(2) + ')';
      g.beginPath(); g.arc(16, 16, r, 0, Math.PI * 2); g.fill();
    }
    // 1: ring
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 3;
    g.beginPath(); g.arc(48, 16, 12, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2;
    g.beginPath(); g.arc(48, 16, 8, 0, Math.PI * 2); g.stroke();
    // 2: four-point star
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.fillRect(64 + 15, 2, 2, 28); g.fillRect(64 + 2, 15, 28, 2);
    g.fillRect(64 + 13, 13, 6, 6);
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.fillRect(64 + 14, 6, 4, 20); g.fillRect(64 + 6, 14, 20, 4);
    // 3: pillar (bright core, soft sides)
    for (var x = 0; x < 16; x++) {
      var d = Math.abs(x - 7.5) / 7.5;
      g.fillStyle = 'rgba(255,255,255,' + (0.9 * (1 - d * d)).toFixed(2) + ')';
      g.fillRect(96 + 8 + x, 0, 1, 32);
    }
    return cv;
  }
  PC3.GLOW = { dot: 0, ring: 1, star: 2, pillar: 3 };

  PC3.Glow = function (scene) {
    var m = new BABYLON.SpriteManager('sm_glow', glowCanvas().toDataURL(), 1400, { width: 128, height: 128 }, scene, 0.01, BABYLON.Texture.BILINEAR_SAMPLINGMODE);
    m.blendMode = BABYLON.Engine.ALPHA_ADD;
    m.disableDepthWrite = true;
    m.isPickable = false;
    this.mgr = m; this.list = []; this.n = 0;
    this.live = [];          // timed glows: { X, Y, Z, s0, s1, t, T, cell, col }
    this.beams = beamSet(scene);
  };
  // v0.99.48 LIGHT PILLARS (Mark: "beams of light on chests are at weird
  // angles"): a sprite always stands upright ON THE SCREEN, so under the wide,
  // tilted camera a pillar leaned away from the chest it marked (real upright
  // things lean with the perspective; the sprite did not). Pillars are now
  // real upright quads in the world, each turned to face the camera around
  // its own vertical axis (like the flat trees): the foot stays on its chest.
  function beamSet(scene) {
    if (!PC3.Inst) return null;
    var cv = document.createElement('canvas'); cv.width = 32; cv.height = 128;
    var g = cv.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, 32, 128);
    for (var y = 0; y < 128; y++) {
      var v = y / 127, fade = v < 0.55 ? Math.pow(v / 0.55, 1.4) : 1;      // top (y = 0) fades out, the foot stays bright
      if (v > 0.94) fade *= 1 - (v - 0.94) / 0.06 * 0.35;
      for (var x = 0; x < 32; x++) {
        var d = Math.abs(x - 15.5) / 15.5, k = (0.9 * (1 - d * d) + (d < 0.22 ? 0.25 : 0)) * fade;
        var c = Math.round(Math.min(1, k) * 255);
        g.fillStyle = 'rgb(' + c + ',' + c + ',' + c + ')'; g.fillRect(x, y, 1, 1);
      }
    }
    var tex = new BABYLON.Texture(cv.toDataURL(), scene, true, true, BABYLON.Texture.BILINEAR_SAMPLINGMODE);
    var mat = new BABYLON.StandardMaterial('beamMat', scene);
    mat.diffuseTexture = tex; mat.disableLighting = true; mat.emissiveColor = new BABYLON.Color3(1, 1, 1);   // unlit: the colour comes from texture x instance tint
    mat.alphaMode = BABYLON.Engine.ALPHA_ADD; mat.alpha = 0.999; mat.disableDepthWrite = true; mat.backFaceCulling = false; mat.fogEnabled = false;
    var mesh = BABYLON.MeshBuilder.CreatePlane('beamQuad', { width: 1, height: 1 }, scene);
    mesh.material = mat; mesh.isPickable = false;
    return new PC3.Inst(mesh, 64);
  }
  PC3.Glow.prototype.begin = function () { this.n = 0; };
  // X, Y, Z units; size units; cell; col [r, g, b] 0..1; alpha 0..1
  PC3.Glow.prototype.add = function (X, Y, Z, size, cell, col, alpha, h) {
    if (cell === 3 && this.beams && PC3.cam) {                // a light pillar: an upright beam in the world
      var cp = PC3.cam.position, a0 = alpha === undefined ? 1 : alpha;
      this.beams.add(X, Y, Z, Math.atan2(cp.x - X, cp.z - Z), 0, 0, [size, h || size, 1], [col[0] * a0, col[1] * a0, col[2] * a0]);
      return;
    }
    if (this.n >= 1400) return;
    if (PC3.Cull && PC3.Cull.planes && !PC3.Cull.sees(X, Y + (PC3.groundU ? PC3.groundU(X, Z) : 0), Z, Math.max(size, h || 0) * 0.6)) return;   // v0.99.41: only in view
    var sp = this.list[this.n];
    if (!sp) { sp = new BABYLON.Sprite('g', this.mgr); sp.isPickable = false; this.list.push(sp); }
    this.n++;
    sp.isVisible = true;
    sp.position.set(X, Y + (PC3.groundU ? PC3.groundU(X, Z) : 0), Z);   // v0.95.0 terrain
    // v0.99.34: these two sat INSIDE the comment above since v0.95.0, so every
    // glow drew as a 1-unit-tall dot: no light pillars, rings or stars
    sp.width = size; sp.height = h || size; sp.cellIndex = cell || 0;
    var a = alpha === undefined ? 1 : alpha;
    sp.color.set(col[0] * a, col[1] * a, col[2] * a, 1);
  };
  // a glow that lives T seconds, growing s0 -> s1 and fading
  PC3.Glow.prototype.burst = function (X, Y, Z, s0, s1, T, cell, col, h) {
    if (this.live.length > 300) this.live.shift();
    this.live.push({ X: X, Y: Y, Z: Z, s0: s0, s1: s1, t: 0, T: T, cell: cell || 0, col: col, h: h || 0 });
  };
  PC3.Glow.prototype.step = function (dt) {
    for (var i = this.live.length - 1; i >= 0; i--) {
      var g = this.live[i];
      g.t += dt;
      var k = g.t / g.T;
      if (k >= 1) { this.live[i] = this.live[this.live.length - 1]; this.live.pop(); continue; }
      var s = g.s0 + (g.s1 - g.s0) * (1 - (1 - k) * (1 - k));
      this.add(g.X, g.Y, g.Z, s, g.cell, g.col, 1 - k * k, g.h ? g.h * (1 - k * 0.3) : 0);
    }
  };
  PC3.Glow.prototype.end = function () { for (var i = this.n; i < this.list.length; i++) this.list[i].isVisible = false; };

  // palette (VFX DNA colours) as 0..1 triples
  function hx(h) { var c = BABYLON.Color3.FromHexString(h); return [c.r, c.g, c.b]; }
  PC3.COL = { gold: hx('#f2c33c'), cyan: hx('#35d0ff'), red: hx('#ff6b6b'), green: hx('#a8e04a'),
    white: hx('#f7f4ef'), pink: hx('#ff9ecb'), ketchup: hx('#d93a3a'), cream: hx('#fff6e0'), purple: hx('#b45ce8') };
  // each snack's crumb colours (kill debris)
  PC3.CRUMB = { hotplate: [hx('#e07a2e'), hx('#3c414e')], fry: [hx('#d7352f'), hx('#f2c33c')], popcorn: [hx('#f2e6d8'), hx('#d7352f')],
    hotdog: [hx('#c4452f'), hx('#e0a458')], toast: [hx('#c9ccd8'), hx('#e8b56a')],
    pretzel: [hx('#b5651d'), hx('#f7f4ef')], frank: [hx('#c4452f'), hx('#f2c33c')],
    pie: [hx('#fff6e0'), hx('#d9a05a')], piggy: [hx('#ff9ec0'), hx('#ffc93c')],
    pot: [hx('#c96b3a'), hx('#8a4424')], crate: [hx('#b07a46'), hx('#6e4a28')],
    apple: [hx('#d93a3a'), hx('#7fd07a')], peeler: [hx('#c08a4e'), hx('#6fc05a')], banana: [hx('#f2e66a'), hx('#8a6a3a')],
    guardian: [hx('#7a5a3e'), hx('#f2c33c')], tomato: [hx('#e0452f'), hx('#57a04f')], melon: [hx('#3f8a3e'), hx('#ff6b6b')], broc: [hx('#3f8a3e'), hx('#a8e04a')],
    chipbit: [hx('#b8682a'), hx('#f7f4ef')], donut: [hx('#ff9ecb'), hx('#d9a05a')], cupcake: [hx('#ffb3d1'), hx('#fff2f6')],
    frosting: [hx('#ff5a8a'), hx('#f2e06a')], jelly: [hx('#e8384a'), hx('#ffffff')], jellylet: [hx('#ff8a2a'), hx('#5ac85a')], slinger: [hx('#f2c33c'), hx('#5a3aa8')], golemite: [hx('#b0703a'), hx('#fff2f6')], cake: [hx('#f2c8a0'), hx('#ff9ecb')],
    zipper: [hx('#8fd0f0'), hx('#cfd4e8')], sodacan: [hx('#3fa858'), hx('#ffffff')], chipbag: [hx('#e0452f'), hx('#f2d24a')],
    menace: [hx('#cfd4e8'), hx('#a8e04a')], burger: [hx('#d9a05a'), hx('#6e3f1e')], vending: [hx('#d93a3a'), hx('#8fd0f0')],
    cola: [hx('#6e3f1e'), hx('#d93a3a')], nuggetbox: [hx('#d93a3a'), hx('#d9a05a')], nugget: [hx('#d9a05a'), hx('#f2c33c')],
    blob: [hx('#7fd04a'), hx('#d8ffb0')], drip: [hx('#c8792a'), hx('#f7f0e0')], stinky: [hx('#f7c24a'), hx('#8fd06a')], core: [hx('#c8302a'), hx('#f4e2a8')], eggy: [hx('#f7efe0'), hx('#f2c33c')],
    moldy: [hx('#e8c890'), hx('#7fb05a')], heap: [hx('#8a7a5a'), hx('#c9803a')], gloop: [hx('#8a4ac0'), hx('#7fd04a')],
    icecube: [hx('#a8e4ff'), hx('#ffffff')], scoop: [hx('#ff8fc0'), hx('#e0a458')], waffle: [hx('#d99a3c'), hx('#dff4ff')], icesand: [hx('#4a2a1e'), hx('#fff6ea')], tvdinner: [hx('#b8c4d8'), hx('#5fae3a')],
    icepop: [hx('#ff5a6a'), hx('#e8c890')], softserve: [hx('#fff6ea'), hx('#e0a458')], snowball: [hx('#ffffff'), hx('#c4dcf4')], yeti: [hx('#ffffff'), hx('#ff8fc0')],
    gloopbat: [hx('#6a4a9a'), hx('#4a3a7a')], slimeball: [hx('#3ab0a0'), hx('#c8fff4')], slimelet: [hx('#3ab0a0'), hx('#c8fff4')] };
})();
