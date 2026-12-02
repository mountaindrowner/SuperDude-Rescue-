// heromodel3d.js - DANNY AS A RIGGED 3D MODEL (v0.97.0 test, Mark's own
// Tripo model). assets/models/danny.glb = his Tripo scientist, simplified
// to ~12k triangles and rigged in Blender (tools/art/rig3d/rig.py: a
// 15-bone humanoid skeleton, bone-heat weights, idle / walk / run loops).
// The three loops play at once and BLEND by speed; the walk and run speed
// up with Danny. Choice: settings DANNY LOOK (3D MODEL / PIXEL), saved as
// pc3d.hero3d; ?hero3d=0|1 wins. The pixel sprite shows until it loads.
window.PC3 = window.PC3 || {};
(function () {
  var U = 32;
  // v0.99.18 (Mark: "use this new Super Dude Danny artwork... not the 3D
  // model"): Danny is ALWAYS the HD pixel sprite from Mark's concept. The 3D
  // model stays in the code for ?hero3d=1 only (and is not even loaded
  // otherwise); the old saved DANNY LOOK choice is ignored.
  PC3.heroLook = function () {
    return /[?&]hero3d=1\b/.test(location.search) ? '3d' : 'pixel';
  };
  PC3.setHeroLook = function (v) { try { localStorage.setItem('pc3d.hero3d', v); } catch (e) {} };

  PC3.HeroModel = function (scene) {
    var self = this;
    this.ready = false; this.scene = scene;
    if (!BABYLON.SceneLoader || !BABYLON.SceneLoader.ImportMeshAsync) return;
    // danny.glb; some web hosts will not serve .glb, so a renamed copy
    // (danny.glb.wasm, the same bytes) is tried second. Loaded as glTF either way.
    var files = ['danny.glb', 'danny.glb.wasm'];
    function load(i) {
      return BABYLON.SceneLoader.ImportMeshAsync(null, 'assets/models/', files[i] + '?v=' + (window.PC_BUILD || 'dev'), scene, null, '.glb')
        .catch(function (e) { if (i + 1 < files.length) return load(i + 1); throw e; });
    }
    load(0).then(function (res) {
      var root = self.root = res.meshes[0];
      // the hero's PBR texture onto a plain lit material (like the low-poly
      // world: bright, no shiny metal; no environment map needed)
      res.meshes.forEach(function (m) {
        m.isPickable = false; m.alwaysSelectAsActiveMesh = true;
        var pm = m.material;
        if (!pm) return;
        var sm = new BABYLON.StandardMaterial('dannyMat', scene);
        sm.diffuseTexture = pm.albedoTexture || pm.diffuseTexture || null;
        sm.specularColor = new BABYLON.Color3(0, 0, 0);
        sm.emissiveColor = new BABYLON.Color3(0.22, 0.22, 0.22);
        m.material = sm; self.mat = sm;
      });
      self.groups = {};
      res.animationGroups.forEach(function (g) { g.stop(); self.groups[g.name] = g; });
      ['idle', 'walk', 'run'].forEach(function (n) {
        var g = self.groups[n];
        if (!g) return;
        g.start(true, 1.0);
        g.setWeightForAllAnimatables(n === 'idle' ? 1 : 0);
      });
      self.w = { idle: 1, walk: 0, run: 0 };
      root.scaling.set(PC3.HERO_H * 1.02, PC3.HERO_H * 1.02, -PC3.HERO_H * 1.02);   // glTF is right-handed
      self.ready = true;
    }).catch(function (e) { try { console.warn('danny.glb', e); } catch (er) {} });
  };

  // per frame from Run.draw: place, face, blend the loops, flash, fall over
  PC3.HeroModel.prototype.place = function (R, dt) {
    var root = this.root, gy = PC3.groundU ? PC3.groundU(R.px / U, -R.py / U) : 0;
    root.setEnabled(true);
    root.position.set(R.px / U, gy + R.alt, -R.py / U);
    // face the heading (smoothly)
    var want = PC3.yawOf(R.face) + Math.PI;
    var cur = this.yaw === undefined ? want : this.yaw, d = want - cur;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    this.yaw = cur + d * Math.min(1, dt * 14);
    root.rotationQuaternion = null;
    root.rotation.set(0, this.yaw, 0);
    // blend idle / walk / run by how fast he moves
    var mv = R.state === 'play' ? R.moveAmt : 0, air = R.alt - R.floorY > 0.3;
    var tw = { idle: mv < 0.08 ? 1 : 0, walk: mv >= 0.08 && !R.sprinting ? 1 : 0, run: mv >= 0.08 && R.sprinting ? 1 : 0 };
    if (air && mv < 0.08) { tw.idle = 1; tw.walk = 0; tw.run = 0; }
    for (var n in this.w) {
      this.w[n] += (tw[n] - this.w[n]) * Math.min(1, dt * 10);
      var g = this.groups[n];
      if (!g) continue;
      g.setWeightForAllAnimatables(this.w[n]);
      g.speedRatio = n === 'walk' ? 0.7 + mv * 0.9 : n === 'run' ? 1.1 : 1;
      if (R.state !== 'play' && R.state !== 'title') g.speedRatio = n === 'idle' ? 1 : 0;   // paused / cards: hold the pose
    }
    // hurt flash + i-frame blink
    if (this.mat) {
      var h = R.hurtFlash > 0;
      this.mat.emissiveColor.set(h ? 0.7 : 0.22, h ? 0.15 : 0.22, h ? 0.15 : 0.22);
    }
    root.setEnabled(!(R.iframes > 0 && Math.floor(R.t * 20) % 2 === 0) || R.state !== 'play');
    // teleport pop (front3d) and the death topple
    var s = PC3.HERO_H * 1.02;
    if (R.popT !== undefined) {
      var pk = R.popT > 0 ? 1 - R.popT / 0.45 : 1;
      s *= pk < 0.6 ? pk / 0.6 * 1.25 : 1.25 - (pk - 0.6) / 0.4 * 0.25;
    }
    root.scaling.set(s, s, -s);
    if (R.state === 'dying') root.rotation.x = -Math.min(1, R.dieT / 0.45) * Math.PI / 2;
  };
  PC3.HeroModel.prototype.hide = function () { if (this.root) this.root.setEnabled(false); };
})();
