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
  var NEUTRAL = { tint: [1, 1, 1], lift: [0, 0, 0], sat: 1, vig: 0 };
  function copy(g) { return { tint: g.tint.slice(), lift: g.lift.slice(), sat: g.sat, vig: g.vig }; }
  var Post = PC3.Post = {
    on: false, pp: null, cur: copy(NEUTRAL), from: copy(NEUTRAL), to: copy(NEUTRAL), k: 1, dur: 0,
    init: function (scene, camera) {
      if (this.pp || /[?&]post=0/.test(location.search) || !window.BABYLON) return;
      try {
        BABYLON.Effect.ShadersStore.pcZoneGradeFragmentShader = FRAG;
        var self = this;
        var pp = this.pp = new BABYLON.PostProcess('pcZoneGrade', 'pcZoneGrade', ['tint', 'lift', 'sat', 'vig'], null, 1.0, camera);
        pp.onApply = function (fx) {
          var c = self.cur;
          fx.setFloat3('tint', c.tint[0], c.tint[1], c.tint[2]);
          fx.setFloat3('lift', c.lift[0], c.lift[1], c.lift[2]);
          fx.setFloat('sat', c.sat); fx.setFloat('vig', c.vig);
        };
        this.on = true;
        scene.onBeforeRenderObservable.add(function () { self.step(scene.getEngine().getDeltaTime() / 1000); });
      } catch (e) { this.pp = null; this.on = false; if (window.console) console.warn('post', e); }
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
