// sfx3d.js - MAIN STREET 3D's SOUND EFFECTS, redone (v0.99.33). Mark: "I'm
// not a big fan of the sound effects... make them a little more cool, a
// little less basic." The old ones were single beeps made live (one
// oscillator + a noise puff each). These are DESIGNED sounds: every one is
// layered (a click / transient, a body, a sub thump, sparkle, drive, echo),
// rendered ONCE into a sample at load (OfflineAudioContext, one pass for the
// whole bank), then played back as a cheap buffer with a little pitch and
// level variation, stereo pan by where it happened, a shared room reverb on
// the big ones and a limiter so a 300-snack fight never clips.
// Only the 3D page loads this file: it re-routes PC.audio's SFX (and
// PC3.sfx) there, so the shelved 2D game keeps its own sounds. Until the
// bank is rendered (a fraction of a second after the first tap) the old
// sounds play. Dev: PC3.SFX.board() renders every sound to one WAV.
window.PC3 = window.PC3 || {};
(function () {
  var SR = 32000;
  // ---- the bank: name -> [variants, seconds, level, reverb send, recipe] ----
  // recipe(K, v, R): K = the synth kit for this slot, v = variant, R = seeded rnd
  var BANK = {};
  function def(name, vars, dur, level, verb, fn) { BANK[name] = { vars: vars, dur: dur, level: level, verb: verb, fn: fn }; }
  function midi(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  // ---- the synth kit (offline) ---------------------------------------------
  function Kit(o, out, t0, noise) { this.o = o; this.out = out; this.t0 = t0; this.noise = noise; }
  // gain envelope: fast attack, exponential decay
  Kit.prototype.env = function (g, t, peak, dur, att, hold) {
    var T = this.t0 + t, a = att || 0.003;
    g.gain.setValueAtTime(0.0001, T);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), T + a);
    if (hold) g.gain.setValueAtTime(Math.max(0.0002, peak), T + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, T + Math.max(dur, a + (hold || 0) + 0.005));
  };
  // oscillator: type, f0 -> f1 (exp sweep over the note or o.sweep secs),
  // o = { a: attack, hold, det: cents, vib: [rate, cents], fm: [ratio, index, decay], to: node, lp: Hz }
  Kit.prototype.tone = function (type, f0, f1, t, dur, peak, op) {
    op = op || {};
    var o = this.o, T = this.t0 + t, osc = o.createOscillator(), g = o.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, T);
    if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, T + (op.sweep || dur));
    if (op.det) osc.detune.value = op.det;
    if (op.vib) {
      var lfo = o.createOscillator(), lg = o.createGain();
      lfo.frequency.value = op.vib[0]; lg.gain.value = op.vib[1];
      lfo.connect(lg); lg.connect(osc.detune); lfo.start(T); lfo.stop(T + dur + 0.05);
    }
    if (op.fm) {                                   // FM: bells, metal, growl
      var m = o.createOscillator(), mg = o.createGain(), idx = op.fm[1] * f0 * op.fm[0];
      m.frequency.setValueAtTime(f0 * op.fm[0], T);
      if (f1 && f1 !== f0) m.frequency.exponentialRampToValueAtTime(f1 * op.fm[0], T + (op.sweep || dur));
      mg.gain.setValueAtTime(idx, T);
      mg.gain.exponentialRampToValueAtTime(Math.max(1, idx * 0.02), T + (op.fm[2] || dur));
      m.connect(mg); mg.connect(osc.frequency); m.start(T); m.stop(T + dur + 0.05);
    }
    var dest = op.to || this.out;
    if (op.lp) { var f = o.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = op.lp; f.Q.value = op.q || 0.7; f.connect(dest); dest = f; }
    this.env(g, t, peak, dur, op.a, op.hold);
    osc.connect(g); g.connect(dest);
    osc.start(T); osc.stop(T + dur + 0.05);
    return g;
  };
  // filtered noise: type, f0 -> f1 sweep, Q
  Kit.prototype.hiss = function (t, dur, peak, type, f0, f1, q, op) {
    op = op || {};
    var o = this.o, T = this.t0 + t, s = o.createBufferSource(), f = o.createBiquadFilter(), g = o.createGain();
    s.buffer = this.noise; s.loop = true; f.type = type; f.Q.value = q || 0.8;
    f.frequency.setValueAtTime(f0, T);
    if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, T + (op.sweep || dur));
    this.env(g, t, peak, dur, op.a, op.hold);
    s.connect(f); f.connect(g); g.connect(op.to || this.out);
    s.start(T, (op.off || 0) % 1.5); s.stop(T + dur + 0.05);
    return g;
  };
  // a tanh drive stage into the slot (or `to`)
  Kit.prototype.drive = function (amt, to, lp) {
    var o = this.o, w = o.createWaveShaper(), n = 512, c = new Float32Array(n), k = amt || 4;
    for (var i = 0; i < n; i++) { var x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(x * k) / Math.tanh(k); }
    w.curve = c;
    var dest = to || this.out;
    if (lp) { var f = o.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.connect(dest); dest = f; }
    w.connect(dest);
    return w;
  };
  // a short echo bus inside the slot
  Kit.prototype.echo = function (time, fb, wet) {
    var o = this.o, d = o.createDelay(1), f = o.createGain(), w = o.createGain(), inp = o.createGain();
    d.delayTime.value = time; f.gain.value = fb; w.gain.value = wet;
    inp.connect(this.out); inp.connect(d); d.connect(f); f.connect(d); d.connect(w); w.connect(this.out);
    return inp;
  };
  // building blocks
  Kit.prototype.click = function (t, peak, hz) { this.hiss(t, 0.012, peak, 'highpass', hz || 3500, 0, 0.7, { a: 0.001 }); };
  Kit.prototype.thump = function (t, peak, f0, f1, dur) { this.tone('sine', f0 || 130, f1 || 45, t, dur || 0.14, peak, { a: 0.002 }); };
  Kit.prototype.bell = function (f, t, dur, peak, ratio, to) {       // FM bell + a soft octave partial
    this.tone('sine', f, 0, t, dur, peak, { a: 0.002, fm: [ratio || 2, 1.6, dur * 0.5], to: to });
    this.tone('sine', f * 2, 0, t, dur * 0.5, peak * 0.22, { a: 0.002, to: to });
  };
  Kit.prototype.brass = function (f, t, dur, peak, to) {             // three detuned saws, filter opening then closing
    var o = this.o, T = this.t0 + t, fl = o.createBiquadFilter();
    fl.type = 'lowpass'; fl.Q.value = 2;
    fl.frequency.setValueAtTime(500, T); fl.frequency.exponentialRampToValueAtTime(3200, T + 0.05); fl.frequency.exponentialRampToValueAtTime(900, T + dur);
    fl.connect(to || this.out);
    for (var i = -1; i <= 1; i++) this.tone('sawtooth', f, 0, t, dur, peak * 0.4, { a: 0.012, det: i * 9, to: fl, hold: dur * 0.3 });
    this.tone('square', f / 2, 0, t, dur, peak * 0.25, { a: 0.012, to: fl, hold: dur * 0.3 });
  };
  Kit.prototype.arp = function (notes, t, step, dur, peak, ratio, to) {
    for (var i = 0; i < notes.length; i++) this.bell(midi(notes[i]), t + i * step, dur, peak, ratio, to);
  };
  Kit.prototype.boom = function (t, size, R) {                       // explosion core
    var dz = this.drive(3, null, 5000);
    this.tone('sine', 95 * size, 26, t, 0.9 * size, 1, { a: 0.003 });
    this.hiss(t, 0.85 * size, 0.9, 'lowpass', 4200, 160, 0.9, { a: 0.002, to: dz });
    this.tone('sawtooth', 150, 38, t, 0.4 * size, 0.35, { lp: 900, to: dz });
    for (var i = 0; i < 7; i++) this.hiss(t + 0.04 + R() * 0.35 * size, 0.03 + R() * 0.04, 0.25 * (1 - i / 9), 'highpass', 2500 + R() * 3000, 0, 1);
  };

  // ======================= THE SOUNDS =======================================
  // v0.99.74 (Mark: "make sure our sound effects are similar to the pokebonk but our own"): the whole
  // bank rewritten in PokéBonk's CHARACTER (docs/pokebonk_study/sound_inventory.md): small and short
  // (1-3 parts, ~0.2 s), plain square / sine / triangle waves with a 4 ms attack and a decay to
  // silence, pitch SLIDES, filtered NOISE bursts, quick ARPEGGIOS over a soft chord for the happy
  // moments, and DRY (no room, echo or drive). The notes, motifs and every recipe are our own:
  // bubbly slides for snacks and gems, crunchy bites, our jingles in C. Loudness is not set here:
  // every sound is levelled to its place on the ladder (LOUD below).
  function B(K, t, w, f0, f1, d, pk, lp) { K.tone(w, f0, f1 && f1 !== f0 ? f1 : 0, t, d, pk, { a: 0.004, lp: lp }); }   // a note (with a slide)
  function N(K, t, d, pk, ft, f0, f1, q) { K.hiss(t, d, pk, ft, f0, f1 || 0, q || 0.9, { a: 0.004 }); }                  // a noise burst
  function ARP(K, t, ns, st, d, w, pk, lp) { ns.forEach(function (m, i) { B(K, t + i * st, w, midi(m), 0, d, pk, lp); }); }
  function CH(K, t, ns, d, w, pk, lp) { ns.forEach(function (m) { B(K, t, w, midi(m), 0, d, pk, lp); }); }
  // ---- snacks: hits, pops, crits ----
  def('pop', 4, 0.14, 0.5, 0, function (K, v) {                       // a snack POPS: a bubbly bloop + a crunch
    var f = [520, 600, 470, 680][v];
    B(K, 0, 'sine', f, f * 2.3, 0.09, 0.8);
    N(K, 0, 0.045, 0.35, 'bandpass', 2600 + v * 300, 1300);
  });
  def('hit', 4, 0.11, 0.3, 0, function (K, v) {                       // a HIT: a square tick falling + a bright snap
    var f = [340, 380, 310, 420][v];
    B(K, 0, 'square', f, f * 0.5, 0.07, 0.5);
    N(K, 0, 0.05, 0.6, 'highpass', 3000);
  });
  def('crit', 2, 0.18, 0.5, 0, function (K, v) {                      // a CRIT: a ping up high
    B(K, 0, 'triangle', midi(v ? 98 : 96), midi(v ? 99 : 97), 0.13, 0.7);
    B(K, 0.02, 'sine', midi(v ? 110 : 108), 0, 0.09, 0.25);
  });
  def('bossHit', 2, 0.16, 0.55, 0, function (K, v) {                  // a hit on a BOSS: heavier
    B(K, 0, 'square', v ? 200 : 180, 90, 0.09, 0.55);
    B(K, 0, 'sine', 95, 50, 0.12, 0.7);
    N(K, 0, 0.07, 0.5, 'lowpass', 1800);
  });
  def('shrink', 2, 0.2, 0.4, 0, function (K, v) {                     // DANNY'S SHRINK RAY: a zip falling away
    var f = v ? 1500 : 1300;
    B(K, 0, 'sine', f, f * 0.24, 0.15, 0.7);
    B(K, 0, 'square', f / 2, f * 0.1, 0.12, 0.2);
  });
  // ---- pickups ----
  def('gem', 1, 0.1, 0.42, 0, function (K) {                          // an XP GEM: a bubble (the chain climbs a scale)
    B(K, 0, 'sine', midi(84), midi(86), 0.07, 0.7);
    B(K, 0.012, 'triangle', midi(96), 0, 0.05, 0.22);
  });
  def('coin', 1, 0.24, 0.6, 0, function (K) {                         // GOLD: cha-ching
    B(K, 0, 'square', midi(84), 0, 0.04, 0.35);
    B(K, 0.04, 'square', midi(88), 0, 0.04, 0.35);
    B(K, 0.08, 'square', midi(91), 0, 0.15, 0.35);
  });
  def('heal', 1, 0.42, 0.9, 0, function (K) {                         // HEALTH: a warm climb
    ARP(K, 0, [64, 67, 72, 76], 0.055, 0.2, 'triangle', 0.5);
    B(K, 0.16, 'sine', midi(88), 0, 0.22, 0.15);
  });
  def('pay', 1, 0.36, 0.9, 0, function (K) {                          // gold SPENT: coins falling into a slot
    for (var i = 0; i < 5; i++) B(K, i * 0.045, 'square', 2600 - i * 180, 0, 0.04, 0.25);
    B(K, 0.22, 'sine', 160, 90, 0.1, 0.6);
  });
  def('power', 1, 0.55, 0.6, 0, function (K) {                        // a BUFF switches on
    B(K, 0, 'triangle', midi(55), midi(67), 0.24, 0.4);
    N(K, 0, 0.22, 0.15, 'bandpass', 800, 5000);
    ARP(K, 0.12, [67, 71, 74, 79], 0.05, 0.18, 'square', 0.25, 6000);
  });
  // ---- growing stronger ----
  def('levelup', 1, 0.95, 0.75, 0, function (K) {                     // LEVEL UP: a square run up over a chord
    ARP(K, 0, [60, 64, 67, 72, 76, 79], 0.06, 0.2, 'square', 0.3, 7000);
    CH(K, 0.36, [48, 55, 60, 64], 0.55, 'triangle', 0.3);
  });
  def('cardSelect', 1, 0.2, 0.55, 0, function (K) {                   // a card PICKED
    B(K, 0, 'square', midi(79), midi(84), 0.09, 0.4);
    B(K, 0.05, 'triangle', midi(91), 0, 0.12, 0.35);
  });
  def('evolve', 1, 2.3, 0.85, 0, function (K) {                       // an EVOLUTION: a run that speeds up, then the fanfare
    var t = 0, m = 60, st = 0.14;
    while (t < 1.25) { B(K, t, 'triangle', midi(m), 0, 0.12, 0.25 + t * 0.15); m += 2; t += st; st = Math.max(0.045, st * 0.86); }
    N(K, 0, 1.3, 0.08, 'bandpass', 400, 6000);
    ARP(K, 1.3, [72, 76, 79, 84], 0.06, 0.22, 'square', 0.35, 7000);
    CH(K, 1.5, [60, 64, 67, 72, 76], 0.8, 'triangle', 0.22);
    for (var i = 0; i < 6; i++) B(K, 1.55 + i * 0.07, 'sine', midi(96 + (i % 3) * 3), 0, 0.07, 0.12);
  });
  def('revive', 1, 1.2, 0.7, 0, function (K) {                        // BACK ON YOUR FEET
    B(K, 0, 'triangle', 180, 900, 0.5, 0.4);
    N(K, 0, 0.5, 0.15, 'bandpass', 500, 4000);
    ARP(K, 0.45, [67, 72, 76, 79], 0.06, 0.2, 'square', 0.3, 6500);
    CH(K, 0.65, [55, 60, 64], 0.5, 'triangle', 0.25);
  });
  // ---- the run: wins, clears, gates ----
  def('fanfare', 1, 1.4, 0.8, 0, function (K) {                       // OUR VICTORY JINGLE (C: G G C, B C E!)
    var mel = [[67, 0, 0.1], [67, 0.12, 0.1], [72, 0.24, 0.2], [71, 0.48, 0.1], [72, 0.6, 0.1], [76, 0.72, 0.55]];
    mel.forEach(function (n) { B(K, n[1], 'square', midi(n[0]), 0, n[2] + 0.06, 0.35, 6500); });
    [[48, 0], [43, 0.24], [48, 0.48], [48, 0.72]].forEach(function (n) { B(K, n[1], 'triangle', midi(n[0]), 0, 0.22, 0.4); });
  });
  def('stage', 1, 0.8, 0.7, 0, function (K) {                         // A ZONE / STAGE CLEAR
    ARP(K, 0, [72, 76, 79], 0.08, 0.16, 'square', 0.35, 6500);
    B(K, 0.24, 'square', midi(84), 0, 0.45, 0.35, 6500);
    B(K, 0.24, 'triangle', midi(48), 0, 0.5, 0.4);
  });
  def('go', 1, 0.32, 0.65, 0, function (K) {                          // GO!
    B(K, 0, 'square', midi(79), 0, 0.07, 0.4);
    B(K, 0.08, 'square', midi(84), midi(86), 0.2, 0.45);
    N(K, 0.08, 0.1, 0.35, 'highpass', 3000);
  });
  def('portal', 1, 0.95, 0.6, 0, function (K) {                       // a PORTAL opens / takes you
    B(K, 0, 'triangle', 200, 1200, 0.6, 0.45);
    N(K, 0, 0.6, 0.25, 'bandpass', 400, 3000);
    ARP(K, 0.55, [79, 84, 88], 0.06, 0.25, 'sine', 0.35);
  });
  def('shrine', 1, 0.8, 0.65, 0, function (K) {                       // a SHRINE boost
    ARP(K, 0, [72, 76, 79, 83], 0.07, 0.3, 'triangle', 0.4);
    B(K, 0.05, 'sine', midi(60), midi(67), 0.6, 0.25);
  });
  def('challenge', 1, 0.6, 0.6, 0, function (K) {                     // a CHALLENGE called
    for (var i = 0; i < 2; i++) { B(K, i * 0.16, 'square', midi(69), 0, 0.08, 0.35); B(K, i * 0.16 + 0.08, 'square', midi(76), 0, 0.08, 0.35); }
    B(K, 0.32, 'square', midi(81), 0, 0.25, 0.35, 6000);
  });
  def('horn', 1, 0.6, 0.42, 0, function (K) {                         // a BANNER (swarm, stampede, giant, ranks)
    B(K, 0, 'square', midi(65), 0, 0.2, 0.4, 3500);
    B(K, 0.22, 'square', midi(70), 0, 0.32, 0.4, 3500);
    B(K, 0, 'triangle', midi(41), 0, 0.5, 0.35);
  });
  def('defeat', 1, 1.6, 0.6, 0, function (K) {                        // GAME OVER: a falling minor phrase
    [67, 63, 60, 55].forEach(function (m, i) { B(K, i * 0.2, 'square', midi(m), 0, 0.26, 0.3, 4000); });
    B(K, 0.8, 'triangle', midi(43), midi(40), 0.8, 0.45);
  });
  // ---- you: moving ----
  def('step', 4, 0.06, 0.14, 0, function (K, v) { N(K, 0, 0.04, 0.6, 'lowpass', [380, 450, 330, 420][v]); });
  def('wade', 3, 0.28, 0.32, 0, function (K, v) {                     // a SLOSH in water
    N(K, 0, 0.22, 0.6, 'bandpass', 600 + v * 120, 1600);
    B(K, 0.02, 'sine', 320 + v * 40, 150, 0.12, 0.4);
  });
  def('hop', 1, 0.14, 0.38, 0, function (K) { B(K, 0, 'square', 280, 620, 0.12, 0.5); });
  def('hop2', 1, 0.16, 0.42, 0, function (K) {                        // the DOUBLE HOP: higher, with a sparkle
    B(K, 0, 'square', 420, 920, 0.12, 0.5);
    B(K, 0.03, 'triangle', 840, 1700, 0.1, 0.3);
  });
  def('land', 1, 0.1, 0.4, 0, function (K) {
    N(K, 0, 0.08, 0.6, 'lowpass', 600);
    B(K, 0, 'sine', 120, 60, 0.08, 0.4);
  });
  def('slide', 1, 0.28, 0.38, 0, function (K) { N(K, 0, 0.25, 0.6, 'bandpass', 1600, 650); });
  def('pad', 1, 0.26, 0.55, 0, function (K) {                         // a JUMP PAD: boing
    B(K, 0, 'square', 150, 750, 0.2, 0.5);
    B(K, 0, 'triangle', 300, 1200, 0.2, 0.3);
  });
  def('whoosh', 1, 0.28, 0.5, 0, function (K) { N(K, 0, 0.25, 0.6, 'bandpass', 600, 2400); });
  def('whoosh2', 2, 0.24, 0.55, 0, function (K, v) { N(K, 0, 0.2, 0.6, 'bandpass', v ? 700 : 900, v ? 2500 : 3100); });
  def('charge', 1, 0.22, 0.3, 0, function (K) {                       // a CHARGE (the game raises its pitch as it fills)
    B(K, 0, 'sine', 330, 346, 0.2, 0.5);
    B(K, 0.03, 'triangle', 495, 0, 0.14, 0.2);
  });
  // ---- you: hurt ----
  def('hurt', 1, 0.22, 0.65, 0, function (K) {
    B(K, 0, 'square', 220, 90, 0.2, 0.55);
    N(K, 0, 0.12, 0.7, 'lowpass', 1500);
    B(K, 0, 'sine', 110, 55, 0.15, 0.5);
  });
  def('heart', 1, 0.32, 0.5, 0, function (K) {                        // LOW HEALTH: lub-dub
    B(K, 0, 'sine', 62, 48, 0.1, 0.8);
    B(K, 0.18, 'sine', 56, 44, 0.1, 0.6);
  });
  // ---- objects ----
  def('pot', 3, 0.16, 0.42, 0, function (K, v) {                      // a POT smashes: a crunchy bite
    N(K, 0, 0.12, 0.7, 'bandpass', [1800, 2200, 1500][v], 700);
    B(K, 0, 'triangle', 420, 210, 0.08, 0.4);
  });
  def('clank', 1, 0.16, 0.45, 0, function (K) {
    B(K, 0, 'square', 900, 720, 0.06, 0.4);
    B(K, 0.01, 'triangle', 1420, 0, 0.12, 0.3);
    N(K, 0, 0.04, 0.4, 'highpass', 4000);
  });
  def('hiss', 1, 0.28, 0.3, 0, function (K) { N(K, 0, 0.25, 0.5, 'highpass', 3000, 3900); });
  def('bell', 1, 0.9, 0.6, 0, function (K) {
    B(K, 0, 'triangle', midi(84), 0, 0.85, 0.5);
    B(K, 0, 'sine', midi(96), 0, 0.5, 0.2);
  });
  // ---- danger and the bosses ----
  def('telegraph', 1, 0.66, 0.55, 0, function (K) {                   // a BIG MOVE is coming: three two-tone beeps
    for (var i = 0; i < 3; i++) { B(K, i * 0.2, 'square', 700, 0, 0.1, 0.4); B(K, i * 0.2 + 0.1, 'square', 470, 0, 0.1, 0.4); }
  });
  def('roar', 1, 1.3, 0.8, 0, function (K) {                          // a BOSS ARRIVES: a growl and a falling call
    B(K, 0, 'sawtooth', 58, 46, 1.2, 0.5, 900);
    N(K, 0, 1.0, 0.45, 'lowpass', 420, 140);
    B(K, 0.15, 'square', midi(58), 0, 0.35, 0.3, 2500);
    B(K, 0.5, 'square', midi(52), midi(51), 0.6, 0.3, 2500);
  });
  def('boom', 2, 0.55, 0.8, 0, function (K, v) {
    N(K, 0, 0.5, 0.9, 'lowpass', v ? 1100 : 1300, 150);
    B(K, 0, 'sine', v ? 95 : 105, 35, 0.45, 0.9);
  });
  def('impact', 1, 0.7, 0.9, 0, function (K) {                        // a big LANDING / a meteor / a bomb
    N(K, 0, 0.6, 0.9, 'lowpass', 1400, 140);
    B(K, 0, 'sine', 72, 30, 0.6, 1);
    B(K, 0, 'square', 200, 60, 0.15, 0.4);
  });
  def('slam', 1, 0.62, 0.75, 0, function (K) {                        // a BOSS SLAM
    B(K, 0, 'sine', 82, 36, 0.5, 1);
    B(K, 0, 'square', 150, 75, 0.12, 0.4);
    N(K, 0, 0.5, 0.8, 'lowpass', 900, 180);
    N(K, 0.03, 0.12, 0.5, 'highpass', 3500);
  });
  def('crash', 2, 0.65, 0.9, 0, function (K, v) {
    N(K, 0, 0.6, 0.7, 'highpass', v ? 2600 : 3200, 1500);
    N(K, 0, 0.3, 0.8, 'lowpass', 800);
    B(K, 0, 'square', 150, 60, 0.1, 0.4);
  });
  def('cannon', 2, 0.35, 0.55, 0, function (K, v) {
    N(K, 0, 0.3, 0.8, 'lowpass', 1200, 180);
    B(K, 0, 'sine', v ? 120 : 110, 40, 0.3, 0.8);
  });
  def('bshot', 3, 0.1, 0.2, 0, function (K, v) {                      // a BOSS SHOT
    var f = [700, 640, 760][v];
    B(K, 0, 'square', f, f * 0.55, 0.08, 0.5);
    N(K, 0, 0.05, 0.3, 'bandpass', 2500);
  });
  def('beam', 1, 1.2, 0.45, 0, function (K) {                         // a BOSS BEAM
    B(K, 0, 'sawtooth', 300, 480, 1.1, 0.4, 2000);
    N(K, 0, 1.1, 0.3, 'bandpass', 2000, 2600);
  });
  def('lasercharge', 1, 1.0, 0.5, 0, function (K) { B(K, 0, 'sawtooth', 200, 1200, 0.95, 0.45, 3000); B(K, 0, 'sine', 400, 2400, 0.95, 0.2); });
  def('laser', 1, 1.2, 0.55, 0, function (K) {
    B(K, 0, 'square', 1400, 700, 1.1, 0.4, 5000);
    N(K, 0, 1.1, 0.3, 'bandpass', 2500, 1800);
  });
  def('whip', 2, 0.14, 0.65, 0, function (K, v) {
    N(K, 0, 0.1, 0.7, 'highpass', v ? 2300 : 2700, 4600);
    B(K, 0, 'square', 1200, 480, 0.06, 0.3);
  });
  def('creak', 2, 0.45, 0.6, 0, function (K, v) { B(K, 0, 'sawtooth', v ? 150 : 170, v ? 112 : 128, 0.42, 0.45, 1200); });
  def('poof', 3, 0.3, 0.45, 0, function (K, v) { N(K, 0, 0.26, 0.7, 'bandpass', [1200, 1400, 1000][v], 420); });
  def('partyhorn', 2, 0.4, 0.55, 0, function (K, v) {
    B(K, 0, 'sawtooth', v ? 466 : 440, v ? 494 : 466, 0.36, 0.4, 2500);
    B(K, 0, 'square', v ? 932 : 880, 0, 0.3, 0.12, 3000);
  });
  def('whistle', 2, 0.36, 0.4, 0, function (K, v) { B(K, 0, 'sine', v ? 1600 : 1800, v ? 2300 : 2500, 0.32, 0.6); });
  def('slurp', 1, 1.2, 0.6, 0, function (K) {
    B(K, 0, 'sine', 300, 900, 1.1, 0.6);
    N(K, 0, 1.1, 0.4, 'bandpass', 800, 2400);
  });
  def('gulp', 1, 0.28, 0.75, 0, function (K) { B(K, 0, 'sine', 420, 170, 0.15, 0.7); B(K, 0.13, 'sine', 210, 120, 0.12, 0.5); });
  def('lob', 2, 0.18, 0.35, 0, function (K, v) { B(K, 0, 'triangle', v ? 460 : 520, v ? 740 : 830, 0.15, 0.5); });
  def('splat', 2, 0.18, 0.38, 0, function (K, v) {
    N(K, 0, 0.15, 0.7, 'lowpass', v ? 2200 : 2600, 500);
    B(K, 0, 'sine', 210, 85, 0.1, 0.5);
  });
  def('bossDie', 1, 1.8, 0.9, 0, function (K) {                       // a BOSS goes down: a blast + a falling cry + a sparkle
    N(K, 0, 0.7, 0.9, 'lowpass', 1400, 120);
    B(K, 0, 'sine', 70, 28, 0.7, 1);
    [64, 60, 57, 52].forEach(function (m, i) { B(K, 0.25 + i * 0.16, 'square', midi(m), 0, 0.22, 0.3, 4000); });
    for (var i = 0; i < 6; i++) B(K, 1.0 + i * 0.08, 'sine', midi(91 + (i % 3) * 4), 0, 0.08, 0.15);
  });
  // ---- the snacks' attacks ----
  def('eaim', 2, 0.12, 0.42, 0, function (K, v) { B(K, 0, 'square', v ? 560 : 600, v ? 900 : 980, 0.1, 0.4); });
  def('eshot', 3, 0.1, 0.5, 0, function (K, v) {
    var f = [520, 470, 580][v];
    B(K, 0, 'triangle', f, f * 0.6, 0.08, 0.5);
    N(K, 0, 0.05, 0.25, 'bandpass', 1800);
  });
  def('ewarn', 1, 0.26, 0.45, 0, function (K) { B(K, 0, 'square', 880, 0, 0.08, 0.4); B(K, 0.12, 'square', 660, 0, 0.1, 0.4); });
  // ---- notices ----
  def('notify', 1, 0.24, 0.32, 0, function (K) { B(K, 0, 'triangle', midi(88), 0, 0.08, 0.4); B(K, 0.07, 'triangle', midi(93), 0, 0.15, 0.4); });
  def('alert', 1, 0.32, 0.45, 0, function (K) { B(K, 0, 'square', midi(81), 0, 0.09, 0.4); B(K, 0.12, 'square', midi(76), 0, 0.16, 0.4); });
  // ---- the console (menus) ----
  def('ui', 1, 0.05, 0.32, 0, function (K) { B(K, 0, 'square', 1100, 0, 0.035, 0.4); });
  def('uiHover', 2, 0.04, 0.22, 0, function (K, v) { B(K, 0, 'sine', v ? 1500 : 1400, 0, 0.025, 0.4); });
  def('uiClick', 1, 0.05, 0.5, 0, function (K) { B(K, 0, 'square', 950, 0, 0.035, 0.4); });
  def('uiBack', 1, 0.07, 0.45, 0, function (K) { B(K, 0, 'square', 700, 490, 0.05, 0.4); });
  def('uiOpen', 1, 0.14, 0.42, 0, function (K) { B(K, 0, 'triangle', 500, 1000, 0.1, 0.4); N(K, 0, 0.08, 0.15, 'bandpass', 2000, 4000); });
  def('uiToggle', 1, 0.08, 0.42, 0, function (K) { B(K, 0, 'square', 800, 0, 0.03, 0.35); B(K, 0.04, 'square', 1200, 0, 0.03, 0.3); });
  def('uiBuy', 1, 0.36, 0.6, 0, function (K) {                        // BOUGHT: coins + a bright note
    for (var i = 0; i < 4; i++) B(K, i * 0.05, 'square', 1700 + i * 220, 0, 0.04, 0.25);
    B(K, 0.18, 'triangle', midi(84), 0, 0.18, 0.4);
  });
  def('uiDeny', 1, 0.3, 0.45, 0, function (K) { B(K, 0, 'square', 220, 0, 0.12, 0.45); B(K, 0.11, 'square', 165, 0, 0.17, 0.45); });
  // ---- THE CHEST (the window keeps its beats) ----
  def('chest', 1, 0.5, 0.7, 0, function (K) {                         // a CHEST (and the chest chime under a reveal)
    ARP(K, 0, [72, 76, 79, 84], 0.065, 0.18, 'triangle', 0.45);
    N(K, 0.2, 0.3, 0.08, 'highpass', 6000);
  });
  def('chestShake', 1, 0.18, 0.42, 0, function (K) {
    B(K, 0, 'square', 260, 235, 0.06, 0.45); B(K, 0.08, 'square', 220, 200, 0.07, 0.4);
    N(K, 0, 0.04, 0.3, 'bandpass', 1400);
  });
  def('chestCharge', 1, 0.75, 0.6, 0, function (K) { B(K, 0, 'triangle', 300, 900, 0.7, 0.4); N(K, 0, 0.7, 0.2, 'bandpass', 500, 3000); });
  def('chestOpen', 1, 0.45, 0.85, 0, function (K) {
    N(K, 0, 0.12, 0.8, 'highpass', 3000);
    B(K, 0, 'square', 180, 90, 0.1, 0.6);
    ARP(K, 0.05, [79, 84, 88], 0.05, 0.25, 'triangle', 0.4);
  });
  def('chestRiser', 1, 2.4, 0.42, 0, function (K) { B(K, 0, 'triangle', 150, 1200, 2.3, 0.4); N(K, 0, 2.3, 0.15, 'bandpass', 400, 4000); });
  def('rollTick', 2, 0.04, 0.4, 0, function (K, v) { B(K, 0, 'square', v ? 1650 : 1500, 0, 0.025, 0.4); });
  // LOOT by rarity: common a dull tick, uncommon two notes, rare a three-note shimmer, epic the
  // fanfare (reveal), legendary the big one (revealBig)
  def('loot0', 1, 0.1, 0.4, 0, function (K) { B(K, 0, 'triangle', 880, 700, 0.07, 0.5); N(K, 0, 0.05, 0.3, 'highpass', 3500); });
  def('loot1', 1, 0.24, 0.45, 0, function (K) { B(K, 0, 'triangle', midi(83), 0, 0.12, 0.5); B(K, 0.06, 'triangle', midi(88), 0, 0.16, 0.5); });
  def('loot2', 1, 0.45, 0.5, 0, function (K) {
    ARP(K, 0, [86, 91, 95], 0.07, 0.2, 'sine', 0.5);
    N(K, 0.1, 0.3, 0.08, 'highpass', 7000);
  });
  def('reveal', 1, 1.1, 0.9, 0, function (K) {                        // EPIC
    ARP(K, 0, [72, 76, 79, 84, 88], 0.05, 0.22, 'square', 0.3, 7000);
    CH(K, 0.25, [60, 67, 72, 76], 0.8, 'triangle', 0.25);
    N(K, 0.1, 0.5, 0.06, 'highpass', 8000);
  });
  def('revealBig', 1, 2.0, 0.95, 0, function (K) {                    // LEGENDARY / EVOLVED: a boom, a run, a held chord, sparkles
    B(K, 0, 'sine', 66, 40, 0.9, 1);
    N(K, 0, 0.5, 0.6, 'lowpass', 520, 200);
    ARP(K, 0.1, [72, 76, 79, 84, 88, 91], 0.05, 0.3, 'square', 0.28, 7000);
    CH(K, 0.42, [60, 64, 67, 72, 76], 1.5, 'triangle', 0.2);
    for (var i = 0; i < 8; i++) B(K, 0.45 + i * 0.09, 'sine', midi([96, 100, 103, 108][i % 4]), 0, 0.08, 0.12);
  });
  def('equip', 1, 0.3, 0.6, 0, function (K) {                         // the prize LANDS in the gear bar: a clunk + a chime
    B(K, 0, 'sine', 140, 80, 0.12, 0.8);
    N(K, 0, 0.04, 0.6, 'highpass', 6000);
    B(K, 0.03, 'square', midi(93), 0, 0.12, 0.2); B(K, 0.08, 'square', midi(100), 0, 0.16, 0.2);
  });
  // ---- weapons (the gap per key turns every-frame calls into a rhythm) -----
    var WGAP = { grower: 0.1, resizer: 0.09, blaster: 0.18, beam: 2.0, espresso: 0.4, whisk: 0.25, lasso: 0.33, salt: 0.13, pineapple: 0.3, seeds: 0.2,
    grease: 0.17, ketchup: 0.25, drone: 0.12, sentry: 0.15, sentrybot: 0.14, strike: 0.16, comet: 0.3, cutter: 0.3, jaw: 0.08, zap: 0.1,
    skillet: 0.16, haymaker: 0.11, freeze: 0.18, fridge: 0.2, vortex: 0.3, sprinkle: 0.13, microwave: 0.22 };
  def('w_resizer', 3, 0.12, 0.32, 0, function (K, v) {                // the RESIZER RAY: pew
    var p = [1, 1.08, 0.93][v];
    B(K, 0, 'sine', 1600 * p, 640 * p, 0.09, 0.6); B(K, 0, 'triangle', 800 * p, 400 * p, 0.08, 0.3);
  });
  def('w_grower', 3, 0.14, 0.32, 0, function (K, v) {                 // the GROW RAY: Danny's pew turned around, it swells UP
    var p = [1, 1.08, 0.93][v];
    B(K, 0, 'sine', 420 * p, 1250 * p, 0.12, 0.6); B(K, 0.02, 'triangle', 210 * p, 620 * p, 0.1, 0.3);
  });
  def('gpop', 3, 0.14, 0.3, 0, function (K, v) {                      // a grown snack goes POP: a balloon
    var p = [1, 1.12, 0.9][v];
    N(K, 0, 0.035, 0.8, 'highpass', 2600); B(K, 0, 'sine', 320 * p, 980 * p, 0.06, 0.7); B(K, 0.03, 'triangle', 700 * p, 260 * p, 0.09, 0.3);
  });
  def('w_blaster', 3, 0.1, 0.3, 0, function (K, v) {
    var p = [1, 1.06, 0.94][v];
    B(K, 0, 'square', 900 * p, 315 * p, 0.08, 0.45); N(K, 0, 0.04, 0.3, 'highpass', 4000);
  });
  def('w_beam', 1, 1.6, 0.6, 0, function (K) { B(K, 0, 'sawtooth', 300, 420, 1.5, 0.4, 1800); N(K, 0, 1.5, 0.25, 'bandpass', 1500, 2400); B(K, 0, 'sine', 600, 840, 1.5, 0.2); });
  def('w_espresso', 1, 0.4, 0.42, 0, function (K) {                   // the ESPRESSO CANNON: a charged blast
    B(K, 0, 'square', 200, 600, 0.12, 0.5); N(K, 0.1, 0.25, 0.7, 'lowpass', 1500, 200); B(K, 0.1, 'sine', 110, 45, 0.25, 0.8);
  });
  def('w_whisk', 2, 0.2, 0.28, 0, function (K, v) { N(K, 0, 0.17, 0.6, 'bandpass', v ? 1800 : 2100, 900); B(K, 0, 'triangle', 900, 630, 0.1, 0.25); });
  def('w_lasso', 2, 0.26, 0.38, 0, function (K, v) { N(K, 0, 0.24, 0.6, 'bandpass', 700, v ? 2000 : 2300); B(K, 0, 'sine', 400, 600, 0.2, 0.3); });
  def('w_salt', 3, 0.1, 0.22, 0, function (K) { for (var i = 0; i < 3; i++) N(K, i * 0.025, 0.03, 0.6, 'highpass', 5000 + i * 600); });
  def('w_pineapple', 2, 0.22, 0.42, 0, function (K, v) { B(K, 0, 'triangle', v ? 330 : 300, 180, 0.18, 0.6); N(K, 0, 0.1, 0.4, 'lowpass', 900); });
  // v0.99.83 THE BLENDER: it whirrs up, then a bright stack of notes
  def('blend', 1, 1.0, 0.5, 0, function (K) { B(K, 0, 'sawtooth', 90, 260, 0.9, 0.3, 1400); N(K, 0, 0.9, 0.35, 'bandpass', 700, 2400, 1.2); });
  // v0.99.96 CITY EVENTS: the city's two-tone call, a soft fizz for the rain, a jello boing, an oink
  def('cityon', 1, 0.75, 0.6, 0, function (K) { ARP(K, 0, [64, 71, 64, 71, 76], 0.11, 0.16, 'square', 0.32, 4200); CH(K, 0.55, [64, 71, 76], 0.18, 'triangle', 0.3); });
  def('sodarain', 2, 0.9, 0.3, 0, function (K, v) { N(K, 0, 0.88, 0.3, 'bandpass', v ? 5200 : 4600, v ? 4400 : 5400, 0.7); });
  def('boing', 2, 0.26, 0.5, 0, function (K, v) { B(K, 0, 'sine', v ? 170 : 190, 460, 0.09, 0.55); B(K, 0.08, 'sine', 440, 210, 0.16, 0.45); });
  def('oink', 2, 0.24, 0.45, 0, function (K, v) { B(K, 0, 'sawtooth', v ? 240 : 270, 330, 0.08, 0.4, 1500); B(K, 0.1, 'sawtooth', 310, v ? 190 : 210, 0.12, 0.45, 1300); });
  def('fused', 1, 0.7, 0.6, 0, function (K) { B(K, 0, 'sine', 180, 60, 0.2, 0.7); N(K, 0, 0.12, 0.4, 'highpass', 3000); ARP(K, 0.04, [67, 71, 74, 79, 83, 86], 0.05, 0.16, 'square', 0.3, 5000); CH(K, 0.36, [79, 83, 86], 0.3, 'triangle', 0.3); });
  // v0.99.82 COMBOS: a bright two-note sparkle (pitched per combo); BRAIN FREEZE is breaking ice
  def('combo', 1, 0.24, 0.5, 0, function (K) { B(K, 0, 'triangle', midi(76), midi(79), 0.07, 0.45); B(K, 0.06, 'triangle', midi(83), midi(88), 0.15, 0.45); N(K, 0, 0.05, 0.25, 'highpass', 5000); });
  def('shatter', 2, 0.26, 0.55, 0, function (K, v) { N(K, 0, 0.16, 0.7, 'highpass', v ? 3600 : 4200, 6500); ARP(K, 0, [96, 91, 98], 0.035, 0.08, 'triangle', 0.35); });
  // v0.99.81 the BIG MOVES
  def('ultReady', 1, 0.5, 0.5, 0, function (K) { ARP(K, 0, [67, 71, 74, 79], 0.06, 0.12, 'square', 0.35); B(K, 0.24, 'triangle', midi(83), 0, 0.22, 0.4); });      // it is full
  def('ultGo', 1, 0.7, 0.8, 0, function (K) { B(K, 0, 'sawtooth', 110, 660, 0.42, 0.45, 2600); N(K, 0, 0.42, 0.4, 'bandpass', 400, 3200); CH(K, 0.42, [55, 62, 67, 71], 0.26, 'square', 0.3); });   // the wind-up, then TA-DAA
  def('ultGrow', 1, 0.5, 0.6, 0, function (K) { B(K, 0, 'square', 90, 360, 0.42, 0.45, 1500); B(K, 0, 'sine', 60, 180, 0.45, 0.7); });                       // growing
  def('stomp', 3, 0.22, 0.8, 0, function (K, v) { B(K, 0, 'sine', [120, 132, 112][v], 38, 0.2, 0.95); N(K, 0, 0.09, 0.6, 'lowpass', 900, 200); });          // a giant foot
  // v0.99.80 the six new weapons
  def('w_popper', 4, 0.07, 0.3, 0, function (K, v) { B(K, 0, 'square', [620, 700, 560, 780][v], 260, 0.04, 0.4); N(K, 0, 0.025, 0.5, 'highpass', 3600); });      // POP
  def('w_pudding', 2, 0.34, 0.4, 0, function (K, v) { N(K, 0, 0.32, 0.5, 'lowpass', 300, v ? 1000 : 1150); B(K, 0, 'sine', 170, v ? 90 : 80, 0.26, 0.5); });       // a gloopy swell
  def('w_mines', 2, 0.16, 0.32, 0, function (K, v) { B(K, 0, 'sine', v ? 330 : 300, 520, 0.07, 0.5); B(K, 0.06, 'sine', 520, 300, 0.09, 0.4); });                    // a jello wobble
  def('w_straw', 2, 0.18, 0.34, 0, function (K, v) { N(K, 0, 0.16, 0.5, 'bandpass', 500, v ? 1600 : 1800, 3); B(K, 0.02, 'sine', 300, 640, 0.13, 0.3); });          // a slurp
  def('w_pin', 2, 0.26, 0.4, 0, function (K, v) { N(K, 0, 0.24, 0.6, 'lowpass', v ? 420 : 480, 240); B(K, 0, 'triangle', 130, 90, 0.2, 0.4); });                     // a wooden rumble
  def('w_gumdrop', 2, 0.3, 0.5, 0, function (K, v) { B(K, 0, 'sine', v ? 190 : 210, 55, 0.24, 0.8); N(K, 0, 0.12, 0.6, 'lowpass', 1400, 300); B(K, 0.03, 'square', 420, 180, 0.08, 0.2); });   // a bouncy boom
  def('w_seeds', 3, 0.08, 0.3, 0, function (K, v) { B(K, 0, 'sine', [900, 980, 840][v], 540, 0.06, 0.6); N(K, 0, 0.02, 0.3, 'highpass', 4500); });
  def('w_grease', 2, 0.3, 0.26, 0, function (K, v) { N(K, 0, 0.28, 0.5, 'highpass', v ? 2800 : 3200, 2400); B(K, 0, 'sine', 180, 120, 0.12, 0.3); });
  def('w_ketchup', 2, 0.16, 0.38, 0, function (K, v) { B(K, 0, 'sine', v ? 260 : 240, 120, 0.12, 0.6); N(K, 0.02, 0.1, 0.5, 'bandpass', 900, 400); });
  def('w_drone', 3, 0.1, 0.24, 0, function (K, v) { B(K, 0, 'square', 1200 + v * 60, 0, 0.035, 0.4); B(K, 0.05, 'square', 1000 + v * 60, 0, 0.035, 0.4); });
  def('w_sentry', 3, 0.07, 0.3, 0, function (K, v) { B(K, 0, 'square', 1000 + v * 50, 600, 0.05, 0.45); });
  def('w_strike', 2, 0.85, 0.55, 0, function (K, v) {                 // KEVIN'S STRIKE: a jet pass, then the hit
    N(K, 0, 0.5, 0.5, 'bandpass', 400, 2400); B(K, 0, 'sawtooth', 220, 440, 0.45, 0.2, 2000);
    N(K, 0.48, 0.35, 0.8, 'lowpass', 1100, 140); B(K, 0.48, 'sine', 85 + v * 8, 32, 0.35, 0.9);
  });
  def('w_comet', 1, 0.85, 0.5, 0, function (K) {                      // CARLOS'S COMET: a falling star + a hit
    B(K, 0, 'triangle', 2000, 300, 0.5, 0.45); N(K, 0, 0.5, 0.25, 'highpass', 5000, 1500);
    N(K, 0.48, 0.35, 0.8, 'lowpass', 1200, 160); B(K, 0.48, 'sine', 95, 35, 0.35, 0.9);
  });
  def('w_cutter', 2, 0.14, 0.32, 0, function (K, v) { B(K, 0, 'square', v ? 700 : 760, 1100, 0.1, 0.35); N(K, 0, 0.06, 0.35, 'highpass', 4200); });
  def('w_jaw', 3, 0.1, 0.36, 0, function (K, v) { N(K, 0, 0.06, 0.7, 'bandpass', [1200, 1350, 1100][v], 600); B(K, 0, 'square', 220, 130, 0.06, 0.35); });
  def('w_zap', 3, 0.12, 0.32, 0, function (K, v) { B(K, 0, 'sawtooth', [2000, 2200, 1850][v], 600, 0.1, 0.45, 5000); N(K, 0, 0.08, 0.5, 'highpass', 6000); });
  def('w_skillet', 2, 0.18, 0.45, 0, function (K, v) {                // a SKILLET bonk
    B(K, 0, 'triangle', v ? 620 : 580, 470, 0.15, 0.6); B(K, 0, 'square', 1250, 0, 0.05, 0.2); N(K, 0, 0.05, 0.4, 'bandpass', 2400);
  });
  def('w_haymaker', 2, 0.14, 0.42, 0, function (K, v) { N(K, 0, 0.12, 0.7, 'bandpass', v ? 750 : 850, 320); B(K, 0, 'sine', 150, 70, 0.1, 0.6); });
  def('w_freeze', 2, 0.18, 0.4, 0, function (K, v) { B(K, 0, 'triangle', v ? 1700 : 1850, 1050, 0.15, 0.5); N(K, 0, 0.15, 0.3, 'highpass', 7000); });
  def('w_fridge', 1, 0.36, 0.45, 0, function (K) { B(K, 0, 'sine', 92, 45, 0.3, 0.9); B(K, 0, 'square', 160, 80, 0.1, 0.4); N(K, 0, 0.25, 0.6, 'lowpass', 900, 200); });
  def('w_vortex', 1, 1.0, 0.45, 0, function (K) { N(K, 0, 0.95, 0.6, 'bandpass', 300, 1500); B(K, 0, 'sine', 200, 600, 0.95, 0.4); });
  def('w_sprinkle', 3, 0.08, 0.26, 0, function (K, v) { B(K, 0, 'sine', [2000, 2240, 2520][v], [2400, 2700, 3000][v], 0.05, 0.5); });
  def('w_microwave', 1, 0.22, 0.28, 0, function (K) { B(K, 0, 'square', 380, 400, 0.17, 0.35, 900); B(K, 0, 'sine', 760, 0, 0.12, 0.25); });
  BANK.w_sentrybot = BANK.w_sentry;

  // ======================= RENDER + PLAY ======================================
  var ctx = null, inBus = null, verbIn = null, buf = {}, ready = false, building = false, vox = 0;
  function seeded(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  // Each sound renders in its OWN short offline context (a shared timeline
  // made every filter run for the whole bank: ~7 s; this is a fraction of
  // that), a few at a time, in bank order so the busiest sounds (pop, hit,
  // gem) are ready first. Each one is live as soon as it lands.
  var CHAIN = null, todo = 0;
  var kitBus = null;
  function chain() {
    // v0.99.73 (the PokéBonk loudness rules, docs/pokebonk_study/sound_inventory.md): a gentle
    // COMPRESSOR (-14 dB, 4:1) then a hard LIMITER (-4 dB, 20:1): big moments squash, never clip
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 6; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    var lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08;
    comp.connect(lim); lim.connect(PC.audio.sfxBus());
    inBus = ctx.createGain(); inBus.gain.value = 1.15; inBus.connect(comp);
    // the KIT bus: the rapid weapons (heard hundreds of times a minute) a little darker, never shrill
    var shelf = ctx.createBiquadFilter(); shelf.type = 'highshelf'; shelf.frequency.value = 2600; shelf.gain.value = -6;
    var klp = ctx.createBiquadFilter(); klp.type = 'lowpass'; klp.frequency.value = 5200; klp.Q.value = 0.5;
    kitBus = ctx.createGain(); kitBus.connect(shelf); shelf.connect(klp); klp.connect(inBus);
    var cv = ctx.createConvolver(), ir = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.1), ctx.sampleRate), r2 = seeded(77), j;
    for (var ch = 0; ch < 2; ch++) { var q = ir.getChannelData(ch); for (j = 0; j < q.length; j++) q[j] = (r2() * 2 - 1) * Math.pow(1 - j / q.length, 3.2); }
    cv.buffer = ir; verbIn = ctx.createGain(); verbIn.gain.value = 0.9;
    var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 300;
    verbIn.connect(hp); hp.connect(cv); cv.connect(comp);
    return true;
  }
  function build() {
    if (building || ready) return;
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC || !PC.audio || !PC.audio.context) return;
    ctx = PC.audio.context();
    if (!ctx) return;
    building = true;
    var t0 = Date.now(), slots = [], k, i;
    for (k in BANK) { if (k === 'w_sentrybot') continue; for (i = 0; i < BANK[k].vars; i++) slots.push({ k: k, v: i, n: slots.length }); }
    try { CHAIN = CHAIN || chain(); } catch (e) { building = false; return; }
    var noise = ctx.createBuffer(1, SR * 2, SR), nd = noise.getChannelData(0), rnd = seeded(9001);
    for (i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;
    todo = slots.length;
    var next = 0, bad = [];
    function finish() {
      if (--todo > 0) { go(); return; }
      buf.w_sentrybot = buf.w_sentry;
      ready = true; building = false;
      PC3.SFX.ready = true; PC3.SFX.count = Object.keys(buf).length; PC3.SFX.bad = bad; PC3.SFX.ms = Date.now() - t0;
    }
    function land(s, d) {
      var n = d.length, peak = 0, j;
      for (j = 0; j < n; j++) { var x = Math.abs(d[j]); if (x > peak) peak = x; }
      if (!peak) { bad.push(s.k + ': silent'); return; }
      var last = n; while (last > 64 && Math.abs(d[last - 1]) < peak * 0.001) last--;      // trim the silent tail
      var ab = ctx.createBuffer(1, last, SR), c = ab.getChannelData(0), fade = Math.min(160, last);
      for (j = 0; j < last; j++) c[j] = d[j] / peak * 0.98 * (j > last - fade ? (last - j) / fade : 1);
      (buf[s.k] = buf[s.k] || [])[s.v] = ab;
      // v0.99.73 its LOUDNESS: the loudest 50 ms (RMS) of the normalised sound, the same measure as
      // the PokéBonk study's ladder; every play is levelled from it (LOUD below)
      var w = Math.floor(SR * 0.05), acc = 0, best = 0;
      for (j = 0; j < last; j++) { acc += c[j] * c[j]; if (j >= w) acc -= c[j - w] * c[j - w]; if (j >= w - 1 || j === last - 1) best = Math.max(best, Math.sqrt(Math.max(0, acc) / Math.min(w, j + 1))); }
      var B = BANK[s.k]; B._ls = (B._ls || []); B._ls[s.v] = best; B.loud = B._ls.reduce(function (a, x) { return a + (x || 0); }, 0) / B._ls.filter(Boolean).length;
    }
    function go() {
      if (next >= slots.length) return;
      var s = slots[next++], b = BANK[s.k], o;
      try { o = new OAC(1, Math.ceil((b.dur + 0.01) * SR), SR); } catch (e) { bad.push(s.k + ': ' + e); finish(); return; }
      var out = o.createGain(); out.gain.value = 0.5; out.connect(o.destination);
      try { b.fn(new Kit(o, out, 0.005, noise), s.v, seeded(1234 + s.n * 77)); } catch (e) { bad.push(s.k + ': ' + e); finish(); return; }
      var ok = function (rb) { land(s, rb.getChannelData(0)); finish(); };
      var p = o.startRendering();
      if (p && p.then) p.then(ok, function (e) { bad.push(s.k + ': ' + e); finish(); });
      else o.oncomplete = function (ev) { ok(ev.renderedBuffer); };
    }
    for (i = 0; i < 6; i++) go();
  }
  function pan(x, y) {
    if (x === undefined || !PC3.game || !PC3.camRight) return 0;
    var R = PC3.game, dx = (x - R.px) / 32, dz = -(y - R.py) / 32;
    return Math.max(-0.75, Math.min(0.75, (dx * PC3.camRight.x + dz * PC3.camRight.z) / 10));
  }
  // ---- v0.99.73 THE LOUDNESS RULES (Mark: "apply loudness rules"; PokéBonk's ladder, our numbers) ----
  // Every sound is LEVELLED to a target on one ladder (a normal hit = 100), from its measured
  // loudness (land: the loudest 50 ms). Danger and impact on top, the feedback of fighting in the
  // middle, rewards soft, the constant stuff a whisper; your weapons stay above the snacks' attacks.
  var REF = 0.13;                    // the loudness of a hit (100)
  var LOUD = {
    // combat
    hit: 100, crit: 70, bossHit: 100, pop: 66, shrink: 35,
    bshot: 35, eshot: 35, eaim: 30, ewarn: 45, cannon: 100, beam: 53, laser: 100, lasercharge: 60,
    slam: 315, impact: 258, boom: 200, crash: 200, telegraph: 81, roar: 167, horn: 81,
    whoosh: 30, whoosh2: 30, whip: 56, creak: 60, poof: 66, partyhorn: 60, whistle: 60, slurp: 90, gulp: 70,
    lob: 40, splat: 50, hiss: 30, bell: 80, bossDie: 230,
    // you
    hurt: 165, heart: 45, hop: 49, hop2: 55, land: 43, slide: 46, pad: 92, step: 12, wade: 25, charge: 29, revive: 91, power: 51,
    // pickups, growing stronger, the run
    gem: 41, coin: 49, heal: 49, pay: 49, levelup: 95, cardSelect: 45, evolve: 91, fanfare: 75, stage: 75, go: 65,
    shrine: 51, challenge: 81, portal: 67, notify: 40, alert: 60, defeat: 60, pot: 60, clank: 60,
    // loot: 5 tiers by rarity (common 28 ... legendary 235), the chest moment, the gear bar
    loot0: 28, loot1: 28, loot2: 41, reveal: 60, revealBig: 235, chest: 52, equip: 114,
    chestShake: 60, chestCharge: 50, chestOpen: 90, chestRiser: 40, rollTick: 16,
    // menus: the more often, the quieter; a "no" is louder than a click on purpose
    ui: 36, uiClick: 36, uiBack: 36, uiToggle: 30, uiOpen: 40, uiHover: 14, uiBuy: 80, uiDeny: 82,
    // YOUR weapons: the rapid ones at 50 (over the snacks' shots at 35), the big ones like an impact
    w_grower: 50, gpop: 60, w_resizer: 50, w_blaster: 50, w_whisk: 50, w_lasso: 50, w_salt: 50, w_pineapple: 50, w_seeds: 50, w_grease: 50,
    w_ketchup: 50, w_drone: 50, w_sentry: 50, w_sentrybot: 50, w_cutter: 50, w_jaw: 50, w_zap: 50, w_sprinkle: 50,
    cityon: 110, sodarain: 15, boing: 49, oink: 45,
    blend: 80, fused: 160, combo: 70, shatter: 95, ultReady: 95, ultGo: 190, ultGrow: 130, stomp: 150,
    w_popper: 45, w_pudding: 56, w_mines: 45, w_straw: 45, w_pin: 56, w_gumdrop: 150,
    w_microwave: 50, w_freeze: 50, w_haymaker: 56, w_skillet: 56,
    w_espresso: 100, w_fridge: 120, w_strike: 150, w_comet: 150, w_beam: 150, w_vortex: 150,
  };
  var KIT = { w_grower: 1, w_resizer: 1, w_blaster: 1, w_whisk: 1, w_lasso: 1, w_salt: 1, w_pineapple: 1, w_seeds: 1, w_grease: 1, w_ketchup: 1,
    w_drone: 1, w_sentry: 1, w_sentrybot: 1, w_cutter: 1, w_jaw: 1, w_zap: 1, w_sprinkle: 1, w_microwave: 1, w_freeze: 1, w_haymaker: 1, w_skillet: 1, w_popper: 1, w_pudding: 1, w_mines: 1, w_straw: 1, w_pin: 1 };
  // per-sound COOLDOWNS (s): asked again sooner, it is skipped            vs PB hit 35 ms, xp 35, pop 30, coin 50 ...
  var COOL = { gpop: 0.045, hit: 0.035, crit: 0.09, bossHit: 0.035, pop: 0.03, gem: 0.035, coin: 0.05, heal: 0.1, bshot: 0.07, eshot: 0.05, eaim: 0.05,
    boom: 0.06, impact: 0.06, crash: 0.06, slam: 0.15, combo: 0.12, shatter: 0.08, hurt: 0.1, land: 0.1, hop: 0.05, hop2: 0.05, slide: 0.2, whoosh: 0.08, whoosh2: 0.08,
    charge: 0.22, pot: 0.05, clank: 0.05, splat: 0.05, lob: 0.05, hiss: 0.1, step: 0.06, wade: 0.1, uiHover: 0.04, uiClick: 0.03,
    rollTick: 0.05, notify: 0.1, alert: 0.1, shrink: 0.06, cardSelect: 0.05, power: 0.15, equip: 0.1, telegraph: 0.1, horn: 0.3,
    whip: 0.05, poof: 0.05, loot0: 0.08, loot1: 0.08, loot2: 0.08 };
  // the constant sounds THIN OUT when they stack: x 1 / sqrt(n), n draining 3 a second   vs PB the move kit
  var DENSE = { pop: 1, gem: 1, bshot: 1, eshot: 1, eaim: 1, step: 1, splat: 1 };
  for (var kn in KIT) DENSE[kn] = 1;
  // big moments DIP the music: [depth, seconds]                         vs PB evolution 20% for 4.8 s, shiny 25% 2.2 s
  var DUCK = { ultGo: [0.25, 1.6], evolve: [0.2, 3.5], revealBig: [0.25, 2.2], reveal: [0.5, 1.2], chestOpen: [0.55, 0.6], bossDie: [0.3, 2.0],
    defeat: [0.3, 2.5], levelup: [0.7, 0.6], fanfare: [0.5, 1.5], revive: [0.4, 1.2], roar: [0.6, 1.0], chest: [0.7, 0.4] };
  var lastT = {}, dens = {};
  var TOUCH = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches), VMAX = TOUCH ? 26 : 56;   // vs PB 26 / 56 (+16 short)
  // the gain a sound plays at (its target over its measured loudness), x the caller's own tweak
  function levelOf(name, o) {
    var b = BANK[name], t = LOUD[name];
    if (t && b && b.loud) return t / 100 * REF / b.loud * (o && o.gain !== undefined ? o.gain : 1);
    return (b ? b.level : 0.5) * (o && o.gain !== undefined ? o.gain : 1) * 0.8;      // a sound without a target: its old level
  }
  // play a bank sound: o = { rate, gain, x, y, low (droppable when busy) }
  // v1.0.4 a sound must never be able to stop the game: whatever goes wrong in here, the frame goes on
  function play(name, o) { try { return play0(name, o); } catch (e) { if (PC3.BlackBox) PC3.BlackBox.err = 'sound ' + name; return false; } }
  function play0(name, o) {
    var set = buf[name];
    if (!set || !inBus) { if (!ready) build(); return false; }
    if (!ctx || ctx.state !== 'running') return true;
    o = o || {};
    var b = BANK[name], now = ctx.currentTime;
    if (COOL[name] && now - (lastT[name] === undefined ? -9 : lastT[name]) < COOL[name]) return true;
    var cap = VMAX + (b.dur <= 0.25 ? 16 : 0);
    if (vox > (o.low ? cap * 0.7 : cap)) return true;
    lastT[name] = now;
    var ab = set[Math.floor(Math.random() * set.length)] || set[0];
    var s = ctx.createBufferSource(), g = ctx.createGain(), dest = KIT[name] && kitBus ? kitBus : inBus;
    s.buffer = ab;
    s.playbackRate.value = (o.rate || 1) * (o.exact ? 1 : 1 + (Math.random() - 0.5) * (KIT[name] ? 0.1 : 0.06));
    var lv = levelOf(name, o);
    if (DENSE[name]) { var d = dens[name]; var n = d ? Math.max(0, d.n - (now - d.t) * 3) + 1 : 1; dens[name] = { n: n, t: now }; lv /= Math.sqrt(n); }
    g.gain.value = lv;
    var p = pan(o.x, o.y);
    if (p && ctx.createStereoPanner) { var sp = ctx.createStereoPanner(); sp.pan.value = p; sp.connect(dest); dest = sp; }
    s.connect(g); g.connect(dest);
    if (b.verb && verbIn) { var vs = ctx.createGain(); vs.gain.value = b.verb; g.connect(vs); vs.connect(verbIn); }
    vox++; s.onended = function () { vox--; };
    s.start();
    if (DUCK[name]) duck(DUCK[name][0], DUCK[name][1]);
    return true;
  }
  // big moments push the music down: depth (x the music volume) for sec seconds, then back over 0.8 s
  function duck(depth, sec) {
    try {
      if (PC.audio.duckTo) { PC.audio.duckTo(depth, sec); return; }
      var mb = PC.audio.musicBus(), v = PC.audio.getVols().music, t = ctx.currentTime;
      mb.gain.cancelScheduledValues(t); mb.gain.setValueAtTime(v * depth, t); mb.gain.linearRampToValueAtTime(v, t + sec + 0.8);
    } catch (e) {}
  }

  PC3.SFX = { ready: false, count: 0, bank: BANK, play: function (n, o) { return play(n, o); }, build: build, names: function () { return Object.keys(BANK); },
    LOUD: LOUD, COOL: COOL, DENSE: DENSE, DUCK: DUCK, REF: REF, levelOf: levelOf, voices: function () { return { now: vox, max: VMAX }; } };

  // ---- route the game's sound calls here (3D page only) ----------------------
  var popN = 0, popT = 0, hitT = 0, wLast = {};
  var GEM_STEPS = [0, 2, 4, 7, 9, 12, 14, 16];             // v0.99.73 a chain of gems climbs a major pentatonic (vs PB: 5 notes x 3 octaves)
  PC3.installSfx = function () {
    var A0 = PC.audio;
    if (!A0 || A0._sfx3) return;
    A0._sfx3 = true;
    var orig = {};
    function route(name, bankName, opts, duckMs) {
      orig[name] = A0[name];
      A0[name] = function () {
        if (play(bankName, opts)) return;                      // v0.99.73: ducks come from the DUCK table
        if (orig[name]) return orig[name].apply(A0, arguments);
      };
    }
    ['coin', 'hurt', 'heal', 'cardSelect', 'ui', 'clank', 'hiss', 'step', 'land', 'slide', 'pad', 'boom', 'lob', 'chest', 'evolve', 'revive',
      'telegraph', 'roar', 'splat', 'bossHit', 'bossDie', 'fanfare', 'levelup'].forEach(function (n) {
      var D = { levelup: 300, chest: 250, evolve: 600, revive: 400, roar: 350, bossDie: 800, fanfare: 700 };
      route(n, n, n === 'step' ? { low: true } : null, D[n]);
    });
    orig.pop = A0.pop;
    A0.pop = function () {
      var now = (performance && performance.now ? performance.now() : Date.now()) / 1000;
      if (now - popT > 1) { popN = 0; popT = now; }
      if (popN++ > 7) return;                                     // v0.99.50: at most 8 kill pops a second
      if (!play('pop', { low: true })) orig.pop.apply(A0, arguments);
    };
    orig.gem = A0.gem;
    A0.gem = function () { if (!play('gem', { low: true })) orig.gem.apply(A0, arguments); };
    orig.weaponVoice = A0.weaponVoice;
    A0.weaponVoice = function (key) {
      var name = 'w_' + key;
      if (!BANK[name]) name = 'w_resizer';
      if (!buf[name]) { build(); return orig.weaponVoice.call(A0, key); }
      var t = ctx.currentTime, gap = WGAP[key] !== undefined ? WGAP[key] : 0.12;
      if (wLast[key] && t - wLast[key] < gap) return;
      wLast[key] = t;
      play(name, { low: true });   // v0.99.50 YOUR weapons over the snacks' attacks: now in LOUD (50 vs 35), thinning when they stack
    };
    // unlocking the audio (the first tap) starts the render
    var un = A0.unlock;
    A0.unlock = function () { var r = un ? un.apply(A0, arguments) : undefined; setTimeout(build, 0); return r; };
    // PC3.sfx (sound3d.js): the same names, now from the bank
    var S = PC3.sfx || {}, old = {};
    ['hop', 'hop2', 'pay', 'shrine', 'challenge', 'portal', 'whoosh', 'horn', 'stage', 'heart'].forEach(function (n) {
      old[n] = S[n];
      S[n] = function () { if (!play(n, null) && old[n]) old[n].apply(S, arguments); };
    });
    S.beam = function () { if (!play('beam', null) && S.portal) S.portal(); };
    S.impact = function () { if (!play('impact', null) && PC.audio.boom) PC.audio.boom(); };
    S.slam = function () { if (!play('slam', null) && PC.audio.boom) PC.audio.boom(); };
    var bsT = 0;
    S.bshot = function (x, y) { var n = PC3.now || 0; if (n - bsT < 0.07) return; bsT = n; play('bshot', { x: x, y: y, low: true }); };
    S.cannon = function (x, y) { if (!play('cannon', { x: x, y: y }) && PC.audio.boom) PC.audio.boom(); };
    S.go = function () { if (!play('go', null) && S.stage) S.stage(); };
    old.pot = S.pot; S.pot = function (x, y) { if (!play('pot', { x: x, y: y }) && old.pot) old.pot.apply(S, arguments); };
    old.charge = S.charge; S.charge = function (p) { if (!play('charge', { rate: 1 + (p || 0) * 1.5, exact: true }) && old.charge) old.charge.apply(S, arguments); };
    old.hit = S.hit;
    S.hit = function (x, y) {
      var now = PC3.now || 0;
      if (now - hitT < 0.035) return;                                // v0.99.73 PokéBonk's hit gap
      hitT = now;
      if (!play('hit', { x: x, y: y, low: true }) && old.hit) old.hit.apply(S, arguments);
    };
    old.gem = S.gem;
    S.gem = function () {                                               // the pickup streak climbs a scale
      var R = PC3.game, now = R ? R.t : 0;
      this._streak = now - (this._gemT || -9) < 0.45 ? Math.min(GEM_STEPS.length - 1, (this._streak || 0) + 1) : 0;
      this._gemT = now;
      if (!play('gem', { rate: Math.pow(2, GEM_STEPS[this._streak] / 12), exact: true, low: true }) && old.gem) { this._streak = Math.max(0, this._streak - 1); old.gem.apply(S, arguments); }
    };
    PC3.sfx = S;
    if (ctx || (PC.audio.context && PC.audio.context())) setTimeout(build, 0);
  };

  // dev: every sound, end to end, as one WAV (base64) to listen to outside the game
  PC3.SFX.board = function (gapSec) {
    if (!ready) return null;
    var names = Object.keys(buf).filter(function (n) { return n !== 'w_sentrybot'; }), gap = Math.floor(SR * (gapSec || 0.35)), total = 0, list = [];
    names.forEach(function (n) { total += buf[n][0].length + gap; });
    var all = new Float32Array(total), at = 0;
    names.forEach(function (n) {
      var c = buf[n][0].getChannelData(0), lv = levelOf(n, null) * 1.5;      // v0.99.74 at its place on the ladder
      list.push([n, +(at / SR).toFixed(2)]);
      for (var j = 0; j < c.length; j++) all[at + j] = c[j] * lv;
      at += c.length + gap;
    });
    var n2 = all.length, ab = new ArrayBuffer(44 + n2 * 2), v = new DataView(ab), k;
    function str(o2, s2) { for (k = 0; k < s2.length; k++) v.setUint8(o2 + k, s2.charCodeAt(k)); }
    str(0, 'RIFF'); v.setUint32(4, 36 + n2 * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n2 * 2, true);
    var pk = 0; for (k = 0; k < n2; k++) pk = Math.max(pk, Math.abs(all[k]));
    var nk = pk > 0.98 ? 0.98 / pk : 1;                                         // the loudest moment just under full scale, the ratios kept
    for (k = 0; k < n2; k++) v.setInt16(44 + k * 2, Math.max(-1, Math.min(1, all[k] * nk)) * 32767, true);
    var bin = '', u8 = new Uint8Array(ab);
    for (k = 0; k < u8.length; k += 8192) bin += String.fromCharCode.apply(null, u8.subarray(k, k + 8192));
    return { b64: btoa(bin), list: list };
  };
})();
