// post3d.js - THE FINISHING PASS (v0.99.66, the PokéBonk homage, docs/PB_MASTER_TEMPLATE.md 2.3).
// Step 1 starts it with the ZONE GRADE: one full-screen pass that tints the whole frame for the
// zone's time of day (morning, golden afternoon, sunset) and adds a soft vignette. The ground and
// the hero are painted, not lit, so lights alone could never turn a stage golden; a grade on the
// finished picture can. T1 adds the depth outline, the toon grade and bloom to this same module.
//   PC3.Post.init(scene, camera)      PC3.Post.grade({ tint:[r,g,b], lift:[r,g,b], sat, vig }, sec)
// ?post=0 turns it off.
window.PC3 = window.PC3 || {};
(function () {
  var FRAG = [
    'precision highp float;',
    'varying vec2 vUV;',
    'uniform sampler2D textureSampler;',
    'uniform vec3 tint;',
    'uniform vec3 lift;',
    'uniform float sat;',
    'uniform float vig;',
    'void main(void) {',
    '  vec4 c = texture2D(textureSampler, vUV);',
    '  vec3 col = c.rgb * tint + lift;',
    '  float l = dot(col, vec3(0.299, 0.587, 0.114));',
    '  col = mix(vec3(l), col, sat);',
    '  vec2 d = vUV - 0.5;',
    '  float v = 1.0 - vig * smoothstep(0.32, 0.86, length(d * vec2(1.15, 1.0)) * 1.25);',
    '  gl_FragColor = vec4(col * v, c.a);',
    '}'
  ].join('\n');
  // THE INK OUTLINE (Step 1 part 2, PokéBonk's depth-edge pass): a pixel whose neighbour is
  // much FARTHER away is a silhouette edge, so it gets a dark plum line; it fades out in the fog.
  // The depth map skips the sprite snacks (their PixelLab art carries its own black outline).
  // v0.99.69 PERF (Mark: "it runs a little laggy"): the outline and the zone grade are ONE pass
  // (pcFinish; a full-screen pass less a frame), and the depth map follows the render size, at
  // HALF size past 800 px tall (it was stuck at the boot size: auto resolution never shrank it).
  var GRADE = [
    '  vec3 col = c.rgb * tint + lift;',
    '  float l = dot(col, vec3(0.299, 0.587, 0.114));',
    '  col = mix(vec3(l), col, sat);',
    '  vec2 dv = vUV - 0.5;',
    '  col *= 1.0 - vig * smoothstep(0.32, 0.86, length(dv * vec2(1.15, 1.0)) * 1.25);',
  ].join('\n');
  var FINISH = [
    'precision highp float;',
    'varying vec2 vUV;',
    'uniform sampler2D textureSampler;',
    'uniform sampler2D depthSampler;',
    'uniform vec2 px;',
    'uniform vec2 zr;',
    'uniform vec2 fogSE;',
    'uniform vec3 ink;',
    'uniform float amt;',
    'uniform vec3 tint;',
    'uniform vec3 lift;',
    'uniform float sat;',
    'uniform float vig;',
    'float dw(vec2 uv) { return texture2D(depthSampler, uv).r * zr.y - zr.x; }',
    'void main(void) {',
    '  vec4 c = texture2D(textureSampler, vUV);',
    '  float d = dw(vUV);',
    '  float n = max(max(dw(vUV + vec2(px.x, 0.0)), dw(vUV - vec2(px.x, 0.0))), max(dw(vUV + vec2(0.0, px.y)), dw(vUV - vec2(0.0, px.y))));',
    '  float edge = step(1.0 + 0.12 * d, n - d);',
    '  float fog = 1.0 - clamp((d - fogSE.x) / max(0.001, fogSE.y - fogSE.x), 0.0, 1.0);',
    '  c.rgb = mix(c.rgb, ink, edge * amt * fog);',
    GRADE,
    '  gl_FragColor = vec4(col, c.a);',
    '}'
  ].join('\n');
  var NEUTRAL = { tint: [1, 1, 1], lift: [0, 0, 0], sat: 1, vig: 0 };
  function copy(g) { return { tint: g.tint.slice(), lift: g.lift.slice(), sat: g.sat, vig: g.vig }; }
  PC3.Post = {
    on: false, pp: null, ink: null, depth: null, inkAmt: 0.85, cur: copy(NEUTRAL), from: copy(NEUTRAL), to: copy(NEUTRAL), k: 1, dur: 0,
    init: function (scene, camera) {
      if (this.pp || /[?&]post=0/.test(location.search) || !window.BABYLON) return;
      try {
        BABYLON.Effect.ShadersStore.pcZoneGradeFragmentShader = FRAG;
        BABYLON.Effect.ShadersStore.pcFinishFragmentShader = FINISH;
        var self = this;
        this.scene = scene; this.camera = camera;
        // the INK OUTLINE in the same pass as the grade (so the grade tints the lines too); ?outline=0 turns it off
        if (!/[?&]outline=0/.test(location.search)) this.inkOn(); else this.gradeOnly();
        this.on = true;
        scene.onBeforeRenderObservable.add(function () { self.step(scene.getEngine().getDeltaTime() / 1000); });
      } catch (e) { this.pp = null; this.on = false; if (window.console) console.warn('post', e); }
    },
    setGrade: function (fx) {
      var c = this.cur;
      fx.setFloat3('tint', c.tint[0], c.tint[1], c.tint[2]);
      fx.setFloat3('lift', c.lift[0], c.lift[1], c.lift[2]);
      fx.setFloat('sat', c.sat); fx.setFloat('vig', c.vig);
    },
    // the depth map's size: the render size, halved past 800 px tall (a 2 px line at 1080)
    depthSize: function () {
      var e = this.scene.getEngine(), w = e.getRenderWidth(), h = e.getRenderHeight(), k = h > 800 ? 0.5 : 1;
      return { width: Math.max(16, Math.round(w * k)), height: Math.max(16, Math.round(h * k)) };
    },
    inkOn: function () {
      var self = this, scene = this.scene, camera = this.camera;
      if (this.pp) { this.pp.dispose(camera); this.pp = null; }
      var dr = this.depth = scene.enableDepthRenderer(camera, false);
      var dm = dr.getDepthMap(), want = this.depthSize();
      dm.resize(want);
      // The depth pass draws what the camera has in view (the engine's own list for this frame), minus the flat
      // things that must not get an ink line (the sky + horizon ring are far anyway, v0.99.69).
      // v1.0.8: it used to be handed EVERY mesh of the game each frame (about 670, in view or not, so it drew
      // more triangles than the picture itself), and a list that starts from empty makes the engine check the
      // lighting of every mesh again: 700 checks a frame, for nothing.
      var NO_INK = /^snackSprites_|^shadow|^beamQuad|^decal|^holo|^w(Pond|River|Sea)|^pcSky|^pcRing|^peak_snowfall/, inked = [];
      dm.getCustomRenderList = function (layer, meshes, n) {
        inked.length = 0;
        for (var i = 0; i < n; i++) { var m = meshes[i]; if (m._pcInk === undefined) m._pcInk = !NO_INK.test(m.name); if (m._pcInk) inked.push(m); }
        return inked;
      };
      var pp = this.pp = this.ink = new BABYLON.PostProcess('pcFinish', 'pcFinish', ['px', 'zr', 'fogSE', 'ink', 'amt', 'tint', 'lift', 'sat', 'vig'], ['depthSampler'], 1.0, camera);
      pp.onApply = function (fx) {
        var sz = dm.getSize(), w = self.depthSize();
        if (sz.width !== w.width || sz.height !== w.height) dm.resize(w);    // auto resolution / a turned phone
        fx.setTexture('depthSampler', dm);
        fx.setFloat2('px', 1 / Math.max(1, w.width), 1 / Math.max(1, w.height));
        fx.setFloat2('zr', camera.minZ, camera.minZ + camera.maxZ);
        fx.setFloat2('fogSE', scene.fogStart || 24, scene.fogEnd || 56);
        fx.setFloat3('ink', 0.102, 0.063, 0.157);                 // #1A1028
        fx.setFloat('amt', self.inkAmt);
        self.setGrade(fx);
      };
      this.outline = true;
    },
    gradeOnly: function () {
      var self = this, camera = this.camera;
      if (this.pp) { this.pp.dispose(camera); this.pp = null; this.ink = null; }
      if (this.depth) { this.scene.disableDepthRenderer(camera); this.depth = null; }
      var pp = this.pp = new BABYLON.PostProcess('pcZoneGrade', 'pcZoneGrade', ['tint', 'lift', 'sat', 'vig'], null, 1.0, camera);
      pp.onApply = function (fx) { self.setGrade(fx); };
      this.outline = false;
    },
    // the GOVERNOR (PokéBonk's quality step): a device already at the smallest auto resolution
    // that still cannot hold 40 fps loses the outline for the rest of the visit
    dropInk: function () {
      if (!this.on || !this.outline) return false;
      try { this.gradeOnly(); } catch (e) { return false; }
      return true;
    },
    // ease to a new grade over `sec` seconds (0 = at once)
    grade: function (g, sec) {
      g = g || NEUTRAL;
      this.from = copy(this.cur);
      this.to = { tint: (g.tint || NEUTRAL.tint).slice(), lift: (g.lift || NEUTRAL.lift).slice(), sat: g.sat === undefined ? 1 : g.sat, vig: g.vig || 0 };
      this.dur = sec || 0; this.k = this.dur > 0 ? 0 : 1;
      if (this.k >= 1) this.cur = copy(this.to);
    },
    step: function (dt) {
      if (this.k >= 1) return;
      this.k = Math.min(1, this.k + dt / this.dur);
      var e = this.k * this.k * (3 - 2 * this.k), a = this.from, b = this.to, c = this.cur;
      for (var i = 0; i < 3; i++) { c.tint[i] = a.tint[i] + (b.tint[i] - a.tint[i]) * e; c.lift[i] = a.lift[i] + (b.lift[i] - a.lift[i]) * e; }
      c.sat = a.sat + (b.sat - a.sat) * e; c.vig = a.vig + (b.vig - a.vig) * e;
    },
  };
})();
