// lab3d.js - DANNY'S LAB (v0.99.54), the entry screen's backdrop.
//
// Mark: "whenever you're done ... you're building up the lab, and so your
// character's building up more and more of the lab as you upgrade ... that's
// in the entry screen". Every SHOP upgrade (snack/data.js POWERUPS) is a
// STATION in the lab: a hologram blueprint until you buy it, then a machine
// that grows with each level you buy. New builds play a BUILD MOMENT (the
// camera flies over, the machine springs up in sparks, a pixel banner).
//
// The lab stands in the same Babylon scene, far off the map (LAB.O), and the
// menu camera looks at it instead of the street. Stations face -Z (the camera).
(function () {
  window.PC3 = window.PC3 || {};
  var U = 32, PI = Math.PI;
  var O = { x: 300, z: 300 };                    // the lab's origin, in world units (far off every map)

  // ---- the STATIONS: one per SHOP upgrade (data.js POWERUPS ids) -----------
  // slot = [x, z] in the room, yaw = which way it faces, name = what it is
  var SLOTS = {
    might:    { at: [-6.6, 4.3], yaw: 0, name: 'MUSCLE GYM' },
    recovery: { at: [-4.4, 4.3], yaw: 0, name: 'BREAD OVEN' },
    maxhp:    { at: [-2.2, 4.3], yaw: 0, name: 'SNACK FRIDGE' },
    curse:    { at: [0, 4.6], yaw: 0, name: 'SNACK CONTAINMENT' },
    growth:   { at: [2.2, 4.3], yaw: 0, name: 'STAR BOARD' },
    luck:     { at: [4.4, 4.3], yaw: 0, name: 'LUCKY SPOON' },
    greed:    { at: [6.6, 4.3], yaw: 0, name: 'PIGGY BANK' },
    move:     { at: [-7.1, 1.6], yaw: -0.75, name: 'TREADMILL' },
    cooldown: { at: [-7.1, -1.0], yaw: -0.75, name: 'TURBO FAN' },
    speed:    { at: [-7.1, -3.6], yaw: -0.75, name: 'SNACK CANNON' },
    magnet:   { at: [7.1, 1.6], yaw: 0.75, name: 'SNACK RADAR' },
    area:     { at: [7.1, -1.0], yaw: 0.75, name: 'ROBOT ARM' },
    duration: { at: [7.1, -3.6], yaw: 0.75, name: 'SLOW COOKER' },
    armor:    { at: [-3.7, 0.9], yaw: -0.3, name: 'ARMOR STAND' },
    amount:   { at: [3.7, 0.9], yaw: 0.3, name: 'DUPLICATOR' },
  };
  var IDS = Object.keys(SLOTS);

  var METAL = '#8b879f', DARK = '#2c2840', STEEL = '#cfd4e8', GOLD = '#f2c33c', CYAN = '#35d0ff';
  // each builder: (S = the station's soup, r = its level, X = extras) where
  // X.spin(soup, [x, y, z], axis, speed) adds a turning part and X.glow(soup)
  // a glowing one. Local space: the floor is y = 0, the front faces -Z.
  var BUILD = {
    might: function (S, r) {
      S.box(0.5, 0.12, 1.3, '#d93a3a', [0, 0.5, -0.1]); S.box(0.14, 0.44, 0.14, DARK, [0, 0.22, -0.6]); S.box(0.14, 0.44, 0.14, DARK, [0, 0.22, 0.4]);
      for (var sd = -1; sd <= 1; sd += 2) S.box(0.12, 1.3, 0.12, METAL, [sd * 0.75, 0.65, 0.5]);
      S.cyl(0.07, 0.07, 1.9, 6, STEEL, [0, 1.2, 0.5], [0, 0, PI / 2]);
      for (var i = 0; i < Math.min(4, r); i++) for (var s2 = -1; s2 <= 1; s2 += 2) S.cyl(0.56 - i * 0.06, 0.56 - i * 0.06, 0.08, 10, i % 2 ? '#3a3550' : '#191627', [s2 * (0.86 + i * 0.09), 1.2, 0.5], [0, 0, PI / 2]);
      if (r >= 2) { S.box(0.9, 0.08, 0.3, METAL, [-0.2, 0.3, -0.75]); for (var d = 0; d < 3; d++) S.box(0.22, 0.12, 0.12, '#191627', [-0.5 + d * 0.3, 0.4, -0.75]); }
      if (r >= 3) { S.box(0.1, 1.9, 0.1, METAL, [1.25, 0.95, -0.4]); S.box(0.5, 0.08, 0.08, METAL, [1.05, 1.86, -0.4]); S.cyl(0.42, 0.42, 0.9, 8, '#c0352a', [0.82, 1.2, -0.4]); }
      if (r >= 5) { S.box(0.4, 0.5, 0.4, STEEL, [-1.1, 0.25, -0.6]); S.cyl(0.36, 0.12, 0.34, 8, GOLD, [-1.1, 0.72, -0.6]); S.box(0.1, 0.16, 0.1, GOLD, [-1.1, 0.5, -0.6]); }
    },
    armor: function (S, r) {
      S.cyl(0.8, 0.9, 0.12, 10, METAL, [0, 0.06, 0]); S.box(0.1, 1.5, 0.1, DARK, [0, 0.8, 0]);
      S.box(0.72, 0.76, 0.36, STEEL, [0, 1.25, 0]); S.box(0.5, 0.06, 0.38, GOLD, [0, 1.5, 0]);       // breastplate
      S.box(0.74, 0.12, 0.38, '#b08a4e', [0, 0.86, 0]); S.box(0.14, 0.12, 0.4, GOLD, [0, 0.86, 0]);   // belt
      if (r >= 2) { S.cyl(0.46, 0.52, 0.42, 8, STEEL, [0, 1.92, 0]); S.box(0.08, 0.22, 0.5, '#d93a3a', [0, 2.2, 0]); S.box(0.36, 0.08, 0.04, DARK, [0, 1.9, -0.25]); }   // helmet
      if (r >= 3) { S.cyl(0.9, 0.9, 0.1, 10, '#3f6ad0', [0.75, 0.75, -0.25], [PI / 2 - 0.2, 0, 0.15]); S.box(0.1, 0.56, 0.04, GOLD, [0.75, 0.8, -0.32], [-0.2, 0, 0.15]); S.box(0.36, 0.1, 0.04, GOLD, [0.75, 0.88, -0.32], [-0.2, 0, 0.15]); }   // the shield of faith
    },
    maxhp: function (S, r) {
      var w = r >= 2 ? 1.5 : 1.0;
      S.box(w, 1.9, 0.8, '#e8f4ff', [0, 0.95, 0.1]); S.box(w + 0.02, 0.05, 0.82, '#9fb8cf', [0, 1.3, 0.1]);
      S.box(0.06, 0.4, 0.06, METAL, [w / 2 - 0.15, 1.65, -0.33]); S.box(0.06, 0.3, 0.06, METAL, [w / 2 - 0.15, 0.95, -0.33]);
      if (r >= 2) { S.box(0.04, 1.86, 0.04, '#9fb8cf', [0, 0.95, -0.31]); S.box(0.06, 0.4, 0.06, METAL, [-0.6, 1.65, -0.33]); }
      S.box(0.4, 0.3, 0.04, '#a8e04a', [-w / 2 + 0.3, 1.6, -0.31]);                        // a healthy-eating sticker
      if (r >= 3) {
        S.box(1.1, 0.08, 0.7, '#b07a46', [0.1, 0.72, -1.05]); for (var l = -1; l <= 1; l += 2) S.box(0.08, 0.7, 0.08, '#8a5a2e', [0.1 + l * 0.45, 0.36, -1.05]);
        S.cyl(0.5, 0.36, 0.14, 10, STEEL, [0.1, 0.83, -1.05]);
        var fr = ['#d93a3a', '#a8e04a', '#f2c33c', '#ff8a2a'];
        for (var k = 0; k < 4; k++) S.ball(0.11, fr[k], [0.1 + Math.cos(k * 1.6) * 0.13, 0.95, -1.05 + Math.sin(k * 1.6) * 0.13]);
      }
    },
    recovery: function (S, r, X) {
      S.box(1.6, 0.8, 1.2, '#a0522d', [0, 0.4, 0.1]); S.ball(0.78, '#b5651d', [0, 0.8, 0.15], [1, 0.75, 0.75]);
      S.box(0.6, 0.42, 0.1, '#2a1a12', [0, 0.95, -0.46]);
      var G = new PC3.Soup(); G.box(0.5, 0.3, 0.06, '#ff9d3b', [0, 0.92, -0.42]); X.glow(G);       // the fire inside
      S.box(1.6, 0.06, 0.5, '#8a5a2e', [0, 0.82, -0.75]);
      for (var i = 0; i < r; i++) S.ball(0.16, '#d9a05a', [-0.6 + i * 0.3, 0.92, -0.75], [1.4, 0.8, 0.9]);
    },
    cooldown: function (S, r, X) {
      var big = r >= 2 ? 1.25 : 1;
      S.cyl(0.6, 0.7, 0.1, 10, METAL, [0, 0.05, 0]); S.box(0.12, 1.2 * big, 0.12, DARK, [0, 0.6 * big, 0]);
      S.torus(1.2 * big, 0.06, 14, STEEL, [0, 1.3 * big, -0.1], [PI / 2, 0, 0]); S.cyl(0.2, 0.2, 0.2, 8, DARK, [0, 1.3 * big, 0.05], [PI / 2, 0, 0]);
      var B = new PC3.Soup(); for (var b = 0; b < 4; b++) B.box(0.14 * big, 0.5 * big, 0.03, CYAN, [Math.cos(b * PI / 2) * 0.27 * big, Math.sin(b * PI / 2) * 0.27 * big, 0], [0, 0.4, b * PI / 2 + PI / 2]);
      X.spin(B, [0, 1.3 * big, -0.12], 'z', 9);
      if (r >= 2) { S.box(0.5, 0.5, 0.5, '#3f6ad0', [0.85, 0.25, 0.1]); S.box(0.3, 0.12, 0.02, '#a8e04a', [0.85, 0.36, -0.16]); }
    },
    area: function (S, r, X) {
      S.cyl(0.9, 1.0, 0.24, 10, '#f2c33c', [0, 0.12, 0]); S.box(0.9, 0.04, 0.04, DARK, [0, 0.25, -0.45]);
      var A = new PC3.Soup(), L1 = r >= 2 ? 1.2 : 0.9;
      A.cyl(0.5, 0.5, 0.3, 8, METAL, [0, 0.15, 0]); A.box(0.18, L1, 0.18, '#f2c33c', [0, 0.3 + L1 / 2, 0], [0, 0, 0.35]);
      var ex = -Math.sin(0.35) * L1, ey = 0.3 + Math.cos(0.35) * L1;
      A.ball(0.14, DARK, [ex, ey, 0]); A.box(0.14, 0.8, 0.14, '#f2c33c', [ex - 0.3, ey - 0.1, 0], [0, 0, 1.6]);
      A.box(0.08, 0.26, 0.08, STEEL, [ex - 0.72, ey - 0.2, 0.07], [0, 0, 0.3]); A.box(0.08, 0.26, 0.08, STEEL, [ex - 0.72, ey - 0.2, -0.07], [0, 0, 0.3]);
      if (r >= 2) A.ball(0.08, CYAN, [ex - 0.7, ey - 0.06, 0]);
      X.spin(A, [0, 0.24, 0], 'y', 0.5);
    },
    speed: function (S, r) {
      S.box(0.9, 0.5, 0.8, METAL, [0, 0.25, 0.1]); S.cyl(0.36, 0.44, 1.3, 8, '#3f6ad0', [0, 0.85, -0.25], [-1.1, 0, 0]);
      S.torus(0.46, 0.08, 10, GOLD, [0, 1.02, -0.62], [0.47, 0, 0]);
      S.box(0.5, 0.06, 0.5, '#d93a3a', [0, 0.53, 0.1]);
      if (r >= 2) { S.cyl(0.3, 0.36, 1.1, 8, '#3f6ad0', [0.5, 0.78, -0.2], [-1.1, 0, 0]); S.cyl(0.9, 0.9, 0.06, 12, '#f7f4ef', [-0.9, 1.4, 0.6], [PI / 2, 0, 0]); S.cyl(0.6, 0.6, 0.07, 12, '#d93a3a', [-0.9, 1.4, 0.58], [PI / 2, 0, 0]); S.cyl(0.26, 0.26, 0.08, 12, '#f7f4ef', [-0.9, 1.4, 0.56], [PI / 2, 0, 0]); }
    },
    duration: function (S, r, X) {
      var k = r >= 2 ? 1.25 : 1;
      S.box(1.1, 0.5, 0.9, DARK, [0, 0.25, 0]); S.cyl(0.5, 0.5, 0.04, 10, '#d93a3a', [0, 0.52, 0]);
      S.cyl(0.9 * k, 0.8 * k, 0.6 * k, 12, '#8a4a2e', [0, 0.54 + 0.3 * k, 0]); S.cyl(0.94 * k, 0.94 * k, 0.08, 12, '#6e3f1e', [0, 0.56 + 0.6 * k, 0]);
      S.ball(0.08, DARK, [0, 0.66 + 0.6 * k, 0]); for (var s = -1; s <= 1; s += 2) S.box(0.14, 0.08, 0.14, DARK, [s * 0.5 * k, 0.6 + 0.45 * k, 0]);
      var G = new PC3.Soup(); for (var i = 0; i < 3; i++) G.ball(0.1 + i * 0.03, '#e8f4ff', [(i - 1) * 0.15, 0.85 + 0.6 * k + i * 0.18, 0]); X.glow(G);   // steam
      if (r >= 2) S.box(0.3, 0.2, 0.04, '#a8e04a', [0.3, 0.3, -0.46]);
    },
    amount: function (S, r) {
      for (var p = -1; p <= 1; p += 2) {
        S.cyl(0.8, 0.9, 0.2, 10, METAL, [p * 0.55, 0.1, 0]); S.cyl(0.8, 0.8, 0.12, 10, METAL, [p * 0.55, 1.7, 0]);
        for (var q = 0; q < 4; q++) S.box(0.05, 1.5, 0.05, STEEL, [p * 0.55 + Math.cos(q * PI / 2 + 0.78) * 0.33, 0.95, Math.sin(q * PI / 2 + 0.78) * 0.33]);
        S.cyl(0.32, 0.4, 0.3, 8, '#d9a05a', [p * 0.55, 0.42, 0]); S.cyl(0.42, 0.42, 0.08, 10, '#6e3f1e', [p * 0.55, 0.6, 0]); S.ball(0.22, '#d9a05a', [p * 0.55, 0.7, 0], [1, 0.5, 1]);   // a burger in each pod
      }
      S.box(0.36, 0.2, 0.2, CYAN, [0, 1.72, 0]); S.box(0.5, 0.06, 0.06, DARK, [0, 1.72, 0]);
    },
    move: function (S, r) {
      var n = r >= 2 ? 2 : 1;
      for (var t = 0; t < n; t++) {
        var x = (t - (n - 1) / 2) * 1.1;
        S.box(0.8, 0.18, 1.7, DARK, [x, 0.09, 0]); S.box(0.66, 0.04, 1.5, '#191627', [x, 0.2, 0]);
        for (var s = -1; s <= 1; s += 2) S.box(0.06, 1.0, 0.06, METAL, [x + s * 0.36, 0.6, -0.65]);
        S.box(0.8, 0.06, 0.06, METAL, [x, 1.1, -0.65]); S.box(0.4, 0.26, 0.08, CYAN, [x, 1.2, -0.72], [-0.4, 0, 0]);
      }
    },
    magnet: function (S, r, X) {
      var k = r >= 2 ? 1.3 : 1;
      S.cyl(0.7, 0.8, 0.14, 10, METAL, [0, 0.07, 0]); S.box(0.14, 1.2, 0.14, DARK, [0, 0.66, 0]);
      var D = new PC3.Soup();
      D.cyl(1.3 * k, 0.3, 0.3, 12, STEEL, [0, 0.15, 0], [-0.9, 0, 0]); D.box(0.04, 0.5 * k, 0.04, METAL, [0, 0.3, -0.25 * k], [-0.9, 0, 0]); D.ball(0.07, '#d93a3a', [0, 0.45, -0.45 * k]);
      X.spin(D, [0, 1.3, 0], 'y', 1.2);
      if (r >= 2) { S.box(0.8, 0.6, 0.12, DARK, [0.9, 0.7, 0.2]); var G = new PC3.Soup(); G.box(0.66, 0.46, 0.02, '#2f7a33', [0.9, 0.7, 0.13]); G.ball(0.05, '#a8e04a', [0.95, 0.74, 0.12]); X.glow(G); }
    },
    luck: function (S, r) {
      S.box(0.7, 0.6, 0.7, STEEL, [0, 0.3, 0.2]); S.box(0.8, 0.08, 0.8, GOLD, [0, 0.62, 0.2]);
      S.box(0.12, 1.1, 0.06, GOLD, [0, 1.15, 0.2], [0, 0, 0.25]); S.ball(0.26, GOLD, [-0.18, 1.78, 0.2], [1, 1.3, 0.45]);   // the giant spoon
      if (r >= 2) { S.cyl(0.4, 0.3, 0.34, 8, '#c96b3a', [0.85, 0.17, -0.3]); for (var l = 0; l < 4; l++) S.ball(0.12, '#5ac85a', [0.85 + Math.cos(l * PI / 2) * 0.12, 0.52, -0.3 + Math.sin(l * PI / 2) * 0.12]); S.box(0.03, 0.2, 0.03, '#2f7a33', [0.85, 0.4, -0.3]); }
      if (r >= 3) { var RB = ['#d93a3a', '#ff8a2a', '#f2c33c', '#5ac85a', '#3f6ad0']; for (var b = 0; b < 5; b++) S.torus(2.4 - b * 0.18, 0.09, 18, RB[b], [0, 0, 0.55], [PI / 2, 0, 0]); }
    },
    growth: function (S, r) {
      S.box(1.6, 1.4, 0.1, '#3a3550', [0, 1.4, 0.4]); S.box(1.7, 0.08, 0.14, STEEL, [0, 2.12, 0.4]); S.box(1.7, 0.08, 0.14, STEEL, [0, 0.68, 0.4]);
      for (var i = 0; i < r; i++) S.gem(0.2, GOLD, [-0.6 + (i % 3) * 0.6, 1.75 - Math.floor(i / 3) * 0.6, 0.3], [1, 1, 0.45]);
      S.box(0.1, 0.7, 0.1, DARK, [0, 0.35, 0.4]);
    },
    greed: function (S, r) {
      var k = 0.75 + 0.1 * r;
      S.ball(0.6 * k, '#ff9ecb', [0, 0.72 * k, 0], [1.2, 1, 1]); S.cyl(0.32 * k, 0.32 * k, 0.16 * k, 10, '#ff7ab0', [0, 0.72 * k, -0.68 * k], [PI / 2, 0, 0]);
      S.box(0.05 * k, 0.08 * k, 0.03, '#b02a70', [-0.06 * k, 0.72 * k, -0.77 * k]); S.box(0.05 * k, 0.08 * k, 0.03, '#b02a70', [0.06 * k, 0.72 * k, -0.77 * k]);
      for (var s = -1; s <= 1; s += 2) {
        S.box(0.16 * k, 0.2 * k, 0.06, '#ff7ab0', [s * 0.3 * k, 1.28 * k, -0.2 * k], [0, 0, s * -0.3]);
        S.box(0.1 * k, 0.1 * k, 0.03, '#191627', [s * 0.18 * k, 0.95 * k, -0.6 * k]);
        for (var f = -1; f <= 1; f += 2) S.cyl(0.18 * k, 0.18 * k, 0.3 * k, 8, '#ff7ab0', [s * 0.36 * k, 0.15 * k, f * 0.3 * k]);
      }
      S.box(0.3 * k, 0.04, 0.06, '#191627', [0, 1.32 * k, 0]);                                 // the coin slot
      for (var c = 0; c < r; c++) for (var h = 0; h < 2 + c; h++) S.cyl(0.24, 0.24, 0.06, 10, GOLD, [-1.0 + (c % 3) * 0.3, 0.03 + h * 0.07, -0.7 + Math.floor(c / 3) * 0.3]);
    },
    curse: function (S, r, X) {
      var n = r >= 3 ? 3 : 1;
      for (var t = 0; t < n; t++) {
        var x = (t - (n - 1) / 2) * 1.25, h = t === (n - 1) / 2 ? 2.2 : 1.7;
        S.cyl(1.0, 1.1, 0.24, 10, DARK, [x, 0.12, 0]); S.cyl(1.0, 1.0, 0.2, 10, DARK, [x, h, 0]);
        for (var p = 0; p < 6; p++) S.box(0.04, h - 0.2, 0.04, STEEL, [x + Math.cos(p * PI / 3) * 0.46, h / 2 + 0.05, Math.sin(p * PI / 3) * 0.46]);
        for (var st = 0; st < 5; st++) S.box(0.2, 0.08, 0.04, st % 2 ? '#191627' : GOLD, [x - 0.4 + st * 0.2, 0.18, -0.53]);   // hazard stripes
        var G = new PC3.Soup(); G.torus(0.98, 0.05, 14, r >= 2 ? '#ff3a3a' : CYAN, [x, 0.3, 0]); G.torus(0.98, 0.05, 14, r >= 2 ? '#ff3a3a' : CYAN, [x, h - 0.12, 0]); X.glow(G);
      }
      for (var w = 0; w < Math.min(r, 5); w++) { var L = new PC3.Soup(); L.ball(0.08, '#ff3a3a', [-1.0 + w * 0.5, 2.5, 0.2]); X.glow(L); }
    },
  };

  // ---- the ROOM ------------------------------------------------------------
  function buildRoom(S, G) {
    var W = 8.8, Z0 = -5.6, Z1 = 6.0, H = 13;
    for (var x = -W; x < W; x += 1.1) for (var z = Z0; z < Z1; z += 1.1) {
      var odd = (Math.round((x + W) / 1.1) + Math.round((z - Z0) / 1.1)) % 2;
      S.box(1.08, 0.1, 1.08, odd ? '#3c4158' : '#30344a', [x + 0.55, -0.05, z + 0.55]);
    }
    S.box(40, 0.1, 22, '#202336', [0, -0.12, Z0 - 11]);                 // the floor runs on toward the camera (no sky below)
    for (var sd0 = -1; sd0 <= 1; sd0 += 2) S.box(0.3, H, 22, '#262a40', [sd0 * (W + 0.15), H / 2, Z0 - 11]);
    // back wall: panels, a hazard skirting, a pipe, monitors
    S.box(W * 2 + 0.4, H, 0.3, '#2a2f48', [0, H / 2, Z1 + 0.15]);
    for (var px = -W + 1.1; px < W; px += 2.2) S.box(0.08, H, 0.06, '#20243a', [px, H / 2, Z1 - 0.02]);
    for (var hz = -W; hz < W; hz += 0.6) S.box(0.3, 0.3, 0.05, Math.round((hz + W) / 0.6) % 2 ? '#191627' : GOLD, [hz + 0.15, 0.15, Z1 - 0.03], [0, 0, 0.6]);
    S.cyl(0.3, 0.3, W * 2, 8, METAL, [0, 6.7, Z1 - 0.3], [0, 0, PI / 2]); S.cyl(0.2, 0.2, W * 2, 8, '#6d6a8e', [0, 6.3, Z1 - 0.25], [0, 0, PI / 2]);
    for (var lt = -1; lt <= 1; lt++) G.box(2.6, 0.12, 0.5, '#e8fbff', [lt * 5.5, 9.7, 1.5]);   // ceiling light strips
    S.box(W * 2 + 0.6, 0.3, Z1 - Z0 + 22, '#1c1f30', [0, 10.0, (Z0 + Z1) / 2 - 11]);            // the ceiling (no sky over the walls)
    for (var bm = -2; bm <= 2; bm++) S.box(W * 2, 0.3, 0.3, '#262a40', [0, 9.8, 1.5 + bm * 2.6]);
    // side walls with shelves of glowing beakers
    for (var sd = -1; sd <= 1; sd += 2) {
      S.box(0.3, H, Z1 - Z0, '#262a40', [sd * (W + 0.15), H / 2, (Z0 + Z1) / 2]);
      for (var hz2 = Z0; hz2 < Z1; hz2 += 0.6) S.box(0.05, 0.3, 0.3, Math.round((hz2 - Z0) / 0.6) % 2 ? '#191627' : GOLD, [sd * (W - 0.02), 0.15, hz2 + 0.15], [0.6, 0, 0]);
      for (var sh = 0; sh < 2; sh++) {
        S.box(0.5, 0.06, 3.2, METAL, [sd * (W - 0.25), 2.8 + sh * 1.1, 3.2]);
        for (var bk = 0; bk < 5; bk++) {
          var bc = ['#a8e04a', '#ff6fb5', CYAN, '#f2c33c', '#b45ce8'][(bk + sh * 2) % 5];
          S.cyl(0.08, 0.26, 0.34, 6, '#e8fbff', [sd * (W - 0.25), 3.0 + sh * 1.1, 1.9 + bk * 0.65]);
          G.ball(0.12, bc, [sd * (W - 0.25), 2.98 + sh * 1.1, 1.9 + bk * 0.65]);
        }
      }
    }
    // monitors on the back wall
    for (var m = -1; m <= 1; m++) {
      S.box(2.2, 1.3, 0.12, DARK, [m * 4.4, 4.3, Z1 - 0.06]);
      G.box(1.96, 1.06, 0.02, ['#2f7a33', '#123a6a', '#5a1a40'][m + 1], [m * 4.4, 4.3, Z1 - 0.13]);
      for (var ln = 0; ln < 4; ln++) G.box(0.4 + ((ln * 37 + m * 11) % 7) * 0.18, 0.08, 0.02, ['#a8e04a', CYAN, '#ff9ecb'][m + 1], [m * 4.4 - 0.5, 4.6 - ln * 0.22, Z1 - 0.15]);
    }
    // THE TELEPORTER PAD (always here: PLAY beams you out from it)
    S.cyl(2.8, 3.0, 0.24, 16, METAL, [0, 0.12, 0.4]); S.cyl(2.2, 2.2, 0.06, 16, '#3a3f5c', [0, 0.26, 0.4]);
    G.torus(2.3, 0.08, 20, CYAN, [0, 0.3, 0.4]); G.torus(1.3, 0.06, 16, CYAN, [0, 0.3, 0.4]);
    for (var a = 0; a < 6; a++) S.box(0.2, 0.5, 0.2, DARK, [Math.cos(a * PI / 3) * 1.45, 0.3, 0.4 + Math.sin(a * PI / 3) * 1.45]);
  }

  // ---- the lab -------------------------------------------------------------
  var LAB = PC3.Lab = function (gfx) {
    this.gfx = gfx;
    var sc = this.sc = PC3.scene, M = gfx.models.mats;
    this.mats = M;
    this.root = new BABYLON.TransformNode('lab', sc);
    this.root.position.set(O.x, 0, O.z);
    var R = new PC3.Soup(), RG = new PC3.Soup();
    buildRoom(R, RG);
    this.room = [R.mesh('lab_room', M.lit), RG.mesh('lab_roomGlow', M.glow)];
    var self = this;
    this.room.forEach(function (m) { m.parent = self.root; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; });
    var gh = this.ghostMat = new BABYLON.StandardMaterial('labGhost', sc);
    gh.disableLighting = true; gh.emissiveColor = new BABYLON.Color3(0.35, 0.85, 1); gh.alpha = 0.32; gh.wireframe = true; gh.backFaceCulling = false;
    this.sign();
    this.st = {};
    IDS.forEach(function (id) {
      var S2 = SLOTS[id], node = new BABYLON.TransformNode('st_' + id, sc);
      node.parent = self.root; node.position.set(S2.at[0], 0, S2.at[1]); node.rotation.y = S2.yaw;
      self.st[id] = { id: id, node: node, meshes: [], spins: [], rank: -1, max: maxOf(id), pop: 0 };
    });
    this.seen = loadSeen();
    this.queue = []; this.on = false; this.t = 0; this.cam = null; this.focus = null;
    this.refresh(true);
    this.hero = gfx.heroBill(1.9, 'danny');
    this.heroId = 'danny';
    this.hero.sp.isVisible = false;
    this.beamT = 0;
  };
  function maxOf(id) { var pu = (PC.SNACK.POWERUPS || []).filter(function (p) { return p.id === id; })[0]; return pu ? pu.max : 1; }
  function rankOf(id) { try { return PC.SnackProfile.rank(id) | 0; } catch (e) { return 0; } }
  function loadSeen() { try { var j = JSON.parse(localStorage.getItem('pc3d.labSeen') || 'null'); return j && typeof j === 'object' ? j : null; } catch (e) { return null; } }
  LAB.prototype.saveSeen = function () { try { localStorage.setItem('pc3d.labSeen', JSON.stringify(this.seen)); } catch (e) {} };
  LAB.IDS = IDS; LAB.SLOTS = SLOTS; LAB.O = O;
  // v0.99.55 the walk-in LAB's left-to-right order (the arrows step through it)
  LAB.ORDER = ['speed', 'cooldown', 'move', 'might', 'recovery', 'maxhp', 'armor', 'curse', 'amount', 'growth', 'luck', 'greed', 'magnet', 'area', 'duration'];

  // "DANNY'S LAB" in the pixel font, on a plate over the monitors
  LAB.prototype.sign = function () {
    if (!PC3.UI || !PC3.UI.pixText) return;
    var cv = PC3.UI.pixText("DANNY'S LAB", { col: 'gold', scale: 4, depth: 2 });   // v0.99.76 a sign IN the pixel world keeps the pixel font
    var tx = new BABYLON.DynamicTexture('labSignTx', { width: cv.width, height: cv.height }, this.sc, false, BABYLON.Texture.NEAREST_SAMPLINGMODE);
    tx.getContext().drawImage(cv, 0, 0); tx.update(); tx.hasAlpha = true;
    var mat = new BABYLON.StandardMaterial('labSign', this.sc);
    mat.diffuseTexture = tx; mat.emissiveTexture = tx; mat.disableLighting = true; mat.useAlphaFromDiffuseTexture = true; mat.backFaceCulling = false;
    var w = 6, h = w * cv.height / cv.width;
    var pl = BABYLON.MeshBuilder.CreatePlane('labSignPl', { width: w, height: h }, this.sc);
    pl.material = mat; pl.parent = this.root; pl.position.set(0, 5.55, 5.8); pl.isPickable = false;   // a plane faces -Z: the camera
  };

  // (re)build every station whose level changed; first=true on load
  LAB.prototype.refresh = function (first) {
    var self = this, news = [];
    if (!this.seen) { this.seen = {}; IDS.forEach(function (id) { self.seen[id] = rankOf(id); }); this.saveSeen(); }   // a first look: no fanfare for what you had
    IDS.forEach(function (id) {
      var s = self.st[id], r = rankOf(id);
      if (r !== s.rank) self.make(s, r);
      if (r > (self.seen[id] | 0)) news.push({ id: id, from: self.seen[id] | 0, to: r });
      else if (r < (self.seen[id] | 0)) { self.seen[id] = r; self.saveSeen(); }      // a refund: quietly take it down
    });
    news.forEach(function (n) { if (!self.queue.some(function (q) { return q.id === n.id; })) self.queue.push(n); });
    // a queued build that a refund took back is dropped; one bought further shows its newest level
    this.queue = this.queue.filter(function (q) { var r = rankOf(q.id); q.to = r; return r > (self.seen[q.id] | 0); });
    if (this.cur && rankOf(this.cur.id) < this.cur.to) { this.cur = null; this.hold = 0.1; }
    return news;
  };
  LAB.prototype.make = function (s, r) {
    s.meshes.forEach(function (m) { m.dispose(); }); s.meshes = []; s.spins = [];
    s.rank = r;
    var self = this, M = this.mats, S = new PC3.Soup(), glows = [], parts = [];
    var X = { spin: function (P, at, axis, speed) { parts.push({ P: P, at: at, axis: axis, speed: speed }); }, glow: function (P) { glows.push(P); } };
    BUILD[s.id](S, Math.max(1, r), X);
    var ghost = r <= 0, mat = ghost ? this.ghostMat : M.lit, gmat = ghost ? this.ghostMat : M.glow;
    function add(m) { m.parent = s.node; m.isPickable = true; m.metadata = { lab: s.id }; if (ghost) m.useVertexColors = false; s.meshes.push(m); return m; }
    add(S.mesh('st_' + s.id + '_b', mat));
    glows.forEach(function (P, i) { add(P.mesh('st_' + s.id + '_g' + i, gmat)); });
    parts.forEach(function (p, i) {
      var pv = new BABYLON.TransformNode('st_' + s.id + '_pv' + i, self.sc);
      pv.parent = s.node; pv.position.set(p.at[0], p.at[1], p.at[2]);
      var m = p.P.mesh('st_' + s.id + '_s' + i, mat); m.parent = pv; m.isPickable = true; m.metadata = { lab: s.id }; if (ghost) m.useVertexColors = false;
      s.meshes.push(m, pv); s.spins.push({ n: pv, axis: p.axis, speed: p.speed });
    });
    if (ghost) {                                             // the blueprint's floor pad
      var F = new PC3.Soup(); F.box(1.9, 0.02, 1.9, '#35d0ff', [0, 0.02, 0]);
      add(F.mesh('st_' + s.id + '_pad', this.ghostMat));
    }
  };
  LAB.prototype.level = function () { var n = 0, mx = 0, self = this; IDS.forEach(function (id) { n += Math.max(0, self.st[id].rank); mx += self.st[id].max; }); return { n: n, max: mx }; };

  // ---- showing it ------------------------------------------------------------
  LAB.prototype.show = function (on) {
    this.on = !!on;
    if (!on) { this.sel = null; this.focus = null; }
    if (!on && PC3.cam) { if (PC3.playFov) PC3.playFov(PC3.cam); else if (this._fov !== undefined) { PC3.cam.fov = this._fov; PC3.cam.fovMode = this._fovMode; } }   // v0.99.65 the play FOV for this screen shape
    this.root.setEnabled(this.on);
    this.hero.sp.isVisible = this.on;
    if (on) { this.refresh(); this.setHero(PC3.Rec ? PC3.Rec.get().hero : 'danny'); }
  };
  LAB.prototype.setHero = function (id) {
    if (!id || id === this.heroId || !PC.ART3D[id]) return;
    this.hero.sp.dispose();
    this.hero = this.gfx.heroBill(1.9, id); this.heroId = id;
    this.hero.sp.isVisible = this.on;
  };
  // where the camera sits: the whole lab, shifted so it shows beside a docked
  // menu (landscape) or above it (portrait)
  LAB.prototype.view = function () {
    var w = window.innerWidth || 800, h = window.innerHeight || 600, asp = w / h, dock = PC3.front && PC3.front.docked;
    if (asp >= 1.2) {
      var sx = dock ? -3.9 : 0, back = dock ? 1.3 : 1;
      return { p: [sx + Math.sin(this.t * 0.12) * 1.0, 6.2 * back, -11.2 * back], t: [sx, 1.4, 1.4] };
    }
    // a tall screen: the logo is at the top, the console at the bottom, and the
    // lab fills the band between (frame() fixes the camera's WIDTH there)
    return { p: [Math.sin(this.t * 0.12) * 1.0, 6.6, -10.6], t: [0, dock ? -1.4 : 0.6, 1.6] };
  };
  // a build close-up beside a docked menu: slide the shot so the station sits right of it
  LAB.prototype.shiftFocus = function (f) {
    var w = window.innerWidth || 800, h = window.innerHeight || 600, dock = PC3.front && PC3.front.docked;
    if (!dock || w / h < 1.2) return f;
    var dx = f.t[0] - f.p[0], dz = f.t[2] - f.p[2], l = Math.sqrt(dx * dx + dz * dz) || 1, rx = dz / l, rz = -dx / l, k = -2.1;
    this._sf = this._sf || { p: [0, 0, 0], t: [0, 0, 0] };
    var o = this._sf;
    o.p[0] = f.p[0] + rx * k; o.p[1] = f.p[1]; o.p[2] = f.p[2] + rz * k;
    o.t[0] = f.t[0] + rx * k; o.t[1] = f.t[1]; o.t[2] = f.t[2] + rz * k;
    return o;
  };
  // one frame (main3d calls it after run.update while the menus are up)
  LAB.prototype.frame = function (dt) {
    if (!this.on) return;
    this.t += dt;
    var self = this;
    IDS.forEach(function (id) {
      var s = self.st[id];
      s.spins.forEach(function (sp) { sp.n.rotation[sp.axis] += sp.speed * dt; });
      if (s.pop > 0) {                                        // the BUILD spring: up from nothing, overshoot, settle
        s.pop = Math.max(0, s.pop - dt);
        var k = 1 - s.pop / 0.9, e = k < 1 ? 1 + Math.sin(k * PI * 2.5) * (1 - k) * 0.35 - (1 - k) * (1 - k) * 0.9 : 1;
        s.node.scaling.set(Math.max(0.01, e), Math.max(0.01, e), Math.max(0.01, e));
      } else s.node.scaling.set(1, 1, 1);
    });
    this.step(dt);
    if (this.sel) {
      var SP = this.st[this.sel].node.position;
      this.gfx.glow.add(O.x + SP.x, 0.12, O.z + SP.z, 2.6 + Math.sin(this.t * 5) * 0.25, PC3.GLOW.ring, PC3.COL.cyan, 0.9);
    }
    // Danny on the pad: a little breathing, the snack in the tube bobbing
    var H = this.hero, sp = H.sp, X = O.x, Z = O.z + 0.4;
    sp.cellIndex = 0;
    var vanish = this.beamT > 0 ? Math.max(0, 1 - this.beamT / 0.6) : 1;
    sp.width = H.w * vanish; sp.height = H.h * (1 + Math.sin(this.t * 2.2) * 0.012) * (vanish < 1 ? 1 + (1 - vanish) * 0.6 : 1);
    sp.position.set(X, 0.3 + sp.height / 2, Z);
    if (this.beamT > 0) {
      this.beamT += dt;
      if (Math.floor(this.beamT * 20) % 2 === 0) this.gfx.glow.add(X, 2.5, Z, 3.2, PC3.GLOW.pillar || PC3.GLOW.dot, PC3.COL.cyan, 1, 6);
    }
    var cu = this.st.curse;
    if (cu.rank > 0 && this.gfx.models.snackDraw) {
      var n = cu.rank >= 3 ? 3 : 1;
      for (var i = 0; i < n; i++) {
        var lx = cu.node.position.x + (i - (n - 1) / 2) * 1.25, lz = cu.node.position.z;
        PC3._gLock = 0;
        this.gfx.models._snackDraw(i === (n - 1) / 2 ? 'fry' : i ? 'popcorn' : 'hotdog', (O.x + lx) * U, -(O.z + lz) * U, 0.35 + Math.sin(this.t * 2 + i) * 0.06, PI + Math.sin(this.t * 0.7 + i) * 0.6, 0.8, this.t * 6 + i, 0.6, cu.rank >= 2 ? [1.2, 0.62, 0.5] : null, 0, null);
        PC3._gLock = null;
      }
    }
    // the camera
    var v = this.focus ? this.shiftFocus(this.focus) : this.view();
    if (this.focus && PC3.front && PC3.front.screen === 'lab') {          // the walk-in LAB: lift the machine above its card
      this._lf = this._lf || { p: [0, 0, 0], t: [0, 0, 0] };
      for (var q = 0; q < 3; q++) { this._lf.p[q] = v.p[q]; this._lf.t[q] = v.t[q]; }
      this._lf.p[1] += 0.8; this._lf.t[1] -= 1.5; v = this._lf;
    }
    var C =this.cam || (this.cam = { p: v.p.slice(), t: v.t.slice() }), kk = Math.min(1, dt * (this.focus ? 3.2 : 2.2));
    for (var a = 0; a < 3; a++) { C.p[a] += (v.p[a] - C.p[a]) * kk; C.t[a] += (v.t[a] - C.t[a]) * kk; }
    var cam = PC3.cam, tall = (window.innerWidth || 800) / (window.innerHeight || 600) < 1.2;
    if (this._fov === undefined) { this._fov = cam.fov; this._fovMode = cam.fovMode; }
    if (tall) { cam.fovMode = BABYLON.Camera.FOVMODE_HORIZONTAL_FIXED; cam.fov = 1.2; }   // the whole room fits a phone's width
    else if (PC3.playFov) PC3.playFov(cam); else { cam.fovMode = this._fovMode; cam.fov = this._fov; }
    cam.position.set(O.x + C.p[0], C.p[1], O.z + C.p[2]);
    this._tg = this._tg || new BABYLON.Vector3();
    this._tg.set(O.x + C.t[0], C.t[1], O.z + C.t[2]);
    cam.setTarget(this._tg);
    if (this.sc) { this.sc.fogStart = 60; this.sc.fogEnd = 140; cam.maxZ = 160; }
  };

  // ---- the BUILD MOMENT: fly over, spring it up in sparks, say what it is ----
  // the camera in front of a station (its front faces -Z, turned by its yaw)
  LAB.prototype.closeUp = function (id) {
    var s0 = this.st[id], P = s0.node.position, yw = s0.node.rotation.y, fx = -Math.sin(yw), fz = -Math.cos(yw);
    return { p: [P.x + fx * 6.0, 4.4, P.z + fz * 6.0], t: [P.x, 0.9, P.z] };
  };
  // ---- the WALK-IN LAB (v0.99.55, Mark: "another button on the main menu
  // that's a real place ... you click on, you could see it and you build it")
  // the station under a tap (client px), or null
  LAB.prototype.pick = function (cx, cy) {
    if (!this.on) return null;
    var cv = PC3.engine && PC3.engine.getRenderingCanvas(), r = cv ? cv.getBoundingClientRect() : { left: 0, top: 0 };
    var hit = this.sc.pick(cx - r.left, cy - r.top, function (m) { return !!(m.metadata && m.metadata.lab) && m.isEnabled(); });
    return hit && hit.hit && hit.pickedMesh ? hit.pickedMesh.metadata.lab : null;
  };
  LAB.prototype.select = function (id) {
    this.sel = id && this.st[id] ? id : null;
    if (!this.cur && !this.queue.length) this.focus = this.sel ? this.closeUp(this.sel) : null;
  };
  LAB.prototype.playing = function () { return !!this.cur || this.queue.length > 0; };
  LAB.prototype.step = function (dt) {
    if (!this.cur) {
      if (!this.queue.length || this.hold > 0) { this.hold = Math.max(0, (this.hold || 0) - dt); if (!this.queue.length && this.hold <= 0) this.focus = this.sel ? this.closeUp(this.sel) : null; return; }
      this.cur = this.queue.shift(); this.curT = 0;
      this.focus = this.closeUp(this.cur.id);
    }
    var c = this.cur, s = this.st[c.id];
    this.curT += dt;
    if (!c.popped && this.curT > 0.55) {
      c.popped = true; s.pop = 0.9;
      var W = s.node.position, X = O.x + W.x, Z = O.z + W.z, G = this.gfx.glow;
      G.burst(X, 0.6, Z, 0.5, 4.2, 0.5, PC3.GLOW.star || PC3.GLOW.dot, PC3.COL.gold);
      G.burst(X, 0.3, Z, 0.7, 3.0, 0.45, PC3.GLOW.ring || PC3.GLOW.dot, PC3.COL.cyan);
      if (PC3.UI) PC3.UI.sfx(c.from === 0 ? 'revealBig' : 'reveal');
      this.label(SLOTS[c.id].name, c.from === 0 ? 'BUILT!' : 'UPGRADED TO LEVEL ' + c.to + '!');
      this.seen[c.id] = c.to; this.saveSeen();
    }
    if (this.curT > 2.0) { this.cur = null; this.hold = 0.25; }
  };
  LAB.prototype.label = function (big, small) {
    var host = (PC3.front && PC3.front.root) || document.body;
    var old = document.querySelector('.lab-pop'); if (old) old.parentNode.removeChild(old);
    var b = document.createElement('div'); b.className = 'lab-pop'; host.appendChild(b);
    var t = document.createElement('div'); t.className = 'big'; b.appendChild(t);
    var s2 = document.createElement('div'); s2.className = 'small'; s2.textContent = small; b.appendChild(s2);
    if (PC3.UI) PC3.UI.title(t, big, { col: 'gold', scale: 5, depth: 2, max: Math.min(520, (window.innerWidth || 600) / (PC3.uiZ || 1) - 30) }); else t.textContent = big;
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 1500);
  };
  // PLAY: the hero beams out from the pad
  LAB.prototype.teleport = function () {
    this.beamT = 0.0001; this.focus = { p: [0, 3.4, -6.5], t: [0, 1.3, 0.4] };
    if (PC3.UI) PC3.UI.sfx('chestCharge');
  };
})();
