// sky3d.js - THE SKY AND THE HORIZON (v0.99.67, Step 1 part 2 of the PokéBonk homage;
// docs/PB_MASTER_TEMPLATE.md 2.3, DECISIONS F27 #2). Two things that are never "out there":
//  - a SKY DOME that follows the camera: a gradient in flat bands with dithered seams (pixel
//    sky), slow cartoon clouds (a lit top, a shaded underside), its horizon the fog colour so the
//    world melts into it. Its colours follow the zone's time of day (run3d zoneLook sets the fog).
//  - a HORIZON RING: a camera-centred band of painted hills and a treeline (made in code, our
//    own art), hazed into the fog at its foot, so a view ends on land, not a pale wall.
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
    'uniform vec3 top;', 'uniform vec3 hor;', 'uniform vec3 cloud;', 'uniform float time;', 'uniform float cover;',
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
    '  if (d.y > 0.03) {',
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

  Sky.init = function (scene) {
    if (this.on || /[?&]sky=0/.test(location.search) || !window.BABYLON) return;
    try {
      BABYLON.Effect.ShadersStore.pcSkyVertexShader = VS;
      BABYLON.Effect.ShadersStore.pcSkyFragmentShader = FS;
      var mat = this.mat = new BABYLON.ShaderMaterial('pcSky', scene, { vertex: 'pcSky', fragment: 'pcSky' },
        { attributes: ['position'], uniforms: ['worldViewProjection', 'top', 'hor', 'cloud', 'time', 'cover'] });
      mat.backFaceCulling = false; mat.disableDepthWrite = true;
      var dome = this.dome = BABYLON.MeshBuilder.CreateSphere('pcSkyDome', { diameter: 118, segments: 24, sideOrientation: BABYLON.Mesh.BACKSIDE }, scene);
      dome.material = mat; dome.infiniteDistance = true; dome.isPickable = false; dome.applyFog = false;
      // the horizon ring: an open cylinder around the camera, the picture repeated 3 times
      var cv = paintRing(1024, 128, 7), tex = new BABYLON.DynamicTexture('pcRingTex', cv, scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE);
      tex.hasAlpha = true; tex.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE; tex.uScale = 3; tex.update(false);
      var rm = new BABYLON.StandardMaterial('pcRing', scene);
      rm.diffuseTexture = tex; rm.emissiveTexture = tex; rm.disableLighting = true; rm.useAlphaFromDiffuseTexture = true;
      rm.backFaceCulling = false; rm.fogEnabled = false; rm.disableDepthWrite = true;
      rm.transparencyMode = BABYLON.Material.MATERIAL_ALPHATEST; rm.alphaCutOff = 0.5;
      var ring = this.ring = BABYLON.MeshBuilder.CreateCylinder('pcRing', { diameter: 112, height: 14, tessellation: 64, cap: BABYLON.Mesh.NO_CAP, sideOrientation: BABYLON.Mesh.BACKSIDE }, scene);
      ring.material = rm; ring.infiniteDistance = true; ring.isPickable = false; ring.position.y = 2.5;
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
    // the ring: tinted toward the fog (far hills melt in)
    this.rm.emissiveColor = BABYLON.Color3.Lerp(new BABYLON.Color3(1, 1, 1), f, 0.45);
    this.rm.diffuseColor = new BABYLON.Color3(0, 0, 0);
  };
})();
