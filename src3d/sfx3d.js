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
  // ---- snacks: hits and pops (the most played: 3-4 variants each) ----------
  def('pop', 4, 0.32, 0.5, 0.04, function (K, v, R) {
    var p = [1, 1.13, 0.9, 1.27][v];
    K.click(0, 0.5, 4000);
    K.tone('sine', 760 * p, 170 * p, 0, 0.13, 0.9, { sweep: 0.09 });              // the "bloop"
    K.tone('triangle', 1500 * p, 380 * p, 0, 0.05, 0.25);
    K.hiss(0.005, 0.12, 0.35, 'bandpass', 2400 * p, 600, 3);                      // the wet squelch
    K.thump(0, 0.55, 120, 55, 0.1);
    K.tone('sine', 1250 * p, 1700 * p, 0.05, 0.06, 0.12);                          // a little sparkle tail
  });
  def('hit', 4, 0.13, 0.3, 0, function (K, v, R) {
    var p = [1, 1.15, 0.88, 1.3][v], dz = K.drive(5, null, 6000);
    K.hiss(0, 0.045, 0.9, 'bandpass', 2800 * p, 1200, 1.4, { to: dz, a: 0.001 });
    K.tone('square', 400 * p, 140, 0, 0.045, 0.3, { to: dz });
    K.thump(0, 0.5, 190 * p, 80, 0.06);
  });
  // ---- pickups --------------------------------------------------------------
  def('gem', 1, 0.42, 0.36, 0.06, function (K) {                    // a crystal tink (pitch climbs with the streak at playback)
    var e = K.echo(0.07, 0.2, 0.3);
    K.bell(1318, 0, 0.28, 0.8, 3, e);
    K.bell(1975, 0.035, 0.22, 0.45, 3, e);
    K.hiss(0, 0.03, 0.1, 'highpass', 8000, 0, 0.7);
  });
  def('coin', 1, 0.6, 0.5, 0.1, function (K) {
    var e = K.echo(0.09, 0.25, 0.3);
    K.click(0, 0.3, 6000);
    K.bell(988, 0, 0.12, 0.7, 3.5, e);
    K.bell(1319, 0.06, 0.4, 0.9, 3.5, e);
    K.hiss(0.06, 0.25, 0.12, 'highpass', 9000, 0, 0.7, { a: 0.01 });
  });
  def('heal', 1, 0.9, 0.5, 0.25, function (K) {
    var e = K.echo(0.11, 0.3, 0.35);
    [72, 76, 79, 84].forEach(function (m, i) {
      K.tone('triangle', midi(m), 0, i * 0.07, 0.4, 0.5, { a: 0.015, vib: [6, 12], to: e });
      K.tone('sine', midi(m) * 2, 0, i * 0.07, 0.3, 0.18, { a: 0.015, det: 7, to: e });
    });
    K.hiss(0, 0.6, 0.12, 'highpass', 6000, 9000, 0.7, { a: 0.2 });
  });
  def('pay', 1, 0.9, 0.5, 0.15, function (K) {                      // a coin cascade
    var e = K.echo(0.08, 0.25, 0.3);
    for (var i = 0; i < 6; i++) K.bell(988 * Math.pow(1.122, i), i * 0.055, 0.25, 0.6, 3.5, e);
    K.hiss(0, 0.5, 0.1, 'highpass', 8000, 0, 0.7, { a: 0.05 });
  });
  // ---- progression ------------------------------------------------------------
  def('levelup', 1, 1.5, 0.75, 0.3, function (K) {
    K.hiss(0, 0.36, 0.3, 'bandpass', 500, 7000, 2, { a: 0.3 });                     // a quick riser
    K.tone('sawtooth', 220, 880, 0, 0.32, 0.12, { a: 0.25, lp: 2400 });
    var e = K.echo(0.12, 0.3, 0.35);
    K.thump(0.3, 0.7, 150, 50, 0.25);
    K.arp([72, 76, 79, 84, 88], 0.3, 0.06, 0.5, 0.55, 2, e);                          // C major up
    K.tone('square', midi(84), 0, 0.6, 0.8, 0.12, { a: 0.02, vib: [5.5, 15], lp: 3000, to: e, hold: 0.25 });
    K.tone('square', midi(91), 0, 0.6, 0.8, 0.08, { a: 0.02, vib: [5.5, 15], lp: 3000, to: e, hold: 0.25 });
    K.hiss(0.3, 0.8, 0.12, 'highpass', 7000, 0, 0.7, { a: 0.02 });
  });
  def('cardSelect', 1, 0.45, 0.55, 0.12, function (K) {
    K.click(0, 0.6, 3000);
    K.thump(0, 0.4, 220, 90, 0.08);
    K.bell(midi(88), 0, 0.14, 0.6, 2);
    K.bell(midi(95), 0.06, 0.32, 0.8, 2);
  });
  def('ui', 1, 0.14, 0.32, 0, function (K) {
    K.click(0, 0.4, 5000);
    K.tone('triangle', 880, 1320, 0, 0.06, 0.6, { sweep: 0.03 });
    K.tone('sine', 1760, 0, 0.02, 0.05, 0.2);
  });
  def('chest', 1, 1.8, 0.7, 0.35, function (K) {
    K.tone('sawtooth', 85, 150, 0, 0.32, 0.25, { lp: 700, vib: [14, 40], a: 0.02 });   // the lid creaks
    K.thump(0.3, 0.9, 140, 55, 0.2);
    K.click(0.3, 0.5, 2000);
    var e = K.echo(0.1, 0.3, 0.35);
    K.arp([81, 85, 88, 93, 97], 0.36, 0.05, 0.6, 0.5, 3, e);                          // A major sparkle
    K.hiss(0.36, 1.1, 0.16, 'highpass', 7000, 11000, 0.7, { a: 0.3 });
    K.tone('triangle', midi(69), 0, 0.36, 1.1, 0.18, { a: 0.2, vib: [5, 10], to: e });
    K.tone('triangle', midi(76), 0, 0.36, 1.1, 0.12, { a: 0.2, vib: [5, 10], to: e });
  });
  def('evolve', 1, 2.6, 0.85, 0.4, function (K, v, R) {
    K.hiss(0, 0.85, 0.35, 'bandpass', 300, 8000, 2.5, { a: 0.8 });                   // the big riser
    K.tone('sawtooth', 110, 440, 0, 0.82, 0.15, { a: 0.7, lp: 3000 });
    K.tone('sawtooth', 165, 660, 0, 0.82, 0.1, { a: 0.7, lp: 3000, det: 8 });
    K.thump(0.82, 1, 160, 40, 0.5);
    K.hiss(0.82, 1.2, 0.3, 'highpass', 3000, 0, 0.7);                                 // crash
    var e = K.echo(0.14, 0.32, 0.35);
    [60, 64, 67, 72].forEach(function (m) { K.brass(midi(m), 0.82, 1.4, 0.35, e); });
    K.arp([84, 88, 91, 96, 100], 0.9, 0.06, 0.6, 0.4, 2, e);
  });
  def('revive', 1, 1.9, 0.7, 0.45, function (K) {
    var e = K.echo(0.15, 0.3, 0.35);
    [67, 71, 74, 79].forEach(function (m, i) {
      K.tone('triangle', midi(m), 0, i * 0.09, 1.2, 0.35, { a: 0.18, vib: [5, 14], to: e, hold: 0.3 });
      K.tone('sine', midi(m + 12), 0, i * 0.09, 1.0, 0.12, { a: 0.18, det: 6, to: e });
    });
    K.hiss(0, 1.2, 0.12, 'highpass', 6000, 10000, 0.7, { a: 0.4 });
    K.arp([91, 95, 98], 0.5, 0.08, 0.6, 0.3, 2, e);
  });
  def('fanfare', 1, 2.4, 0.8, 0.4, function (K) {                     // victory: brass stabs + a timpani + bells
    var e = K.echo(0.13, 0.25, 0.3);
    K.brass(midi(67), 0, 0.16, 0.5, e); K.brass(midi(72), 0.15, 0.16, 0.5, e); K.brass(midi(76), 0.3, 0.16, 0.5, e);
    [72, 76, 79].forEach(function (m) { K.brass(midi(m), 0.45, 1.5, 0.4, e); });
    K.thump(0, 0.7, 98, 70, 0.3); K.thump(0.45, 0.9, 98, 60, 0.5);
    K.arp([84, 88, 91, 96], 0.5, 0.07, 0.8, 0.3, 2, e);
  });
  def('stage', 1, 1.6, 0.7, 0.3, function (K) {                      // stage start jingle
    var e = K.echo(0.12, 0.25, 0.3);
    [72, 76, 79, 84, 88].forEach(function (m, i) {
      K.tone('square', midi(m), 0, i * 0.09, 0.25, 0.25, { a: 0.005, lp: 3200, to: e });
      K.bell(midi(m), i * 0.09, 0.3, 0.3, 2, e);
    });
    [72, 79, 84].forEach(function (m) { K.brass(midi(m), 0.45, 0.9, 0.3, e); });
    K.thump(0.45, 0.6, 130, 50, 0.3);
  });
  def('shrine', 1, 1.8, 0.65, 0.45, function (K) {
    var e = K.echo(0.16, 0.35, 0.4);
    [72, 76, 79, 83].forEach(function (m, i) { K.bell(midi(m), i * 0.08, 1.0, 0.45, 2, e); K.tone('sine', midi(m - 12), 0, i * 0.08, 1.2, 0.15, { a: 0.2, to: e }); });
    K.hiss(0, 1.4, 0.15, 'bandpass', 2000, 9000, 1.5, { a: 0.5 });
  });
  // ---- movement -------------------------------------------------------------
  def('step', 4, 0.09, 0.14, 0, function (K, v, R) {
    var p = [1, 1.2, 0.85, 1.1][v];
    K.hiss(0, 0.05, 0.8, 'lowpass', 1100 * p, 500, 1, { a: 0.002, off: v * 0.3 });
    K.thump(0, 0.4, 130 * p, 70, 0.04);
    K.hiss(0.01, 0.025, 0.2, 'bandpass', 3500 * p, 0, 2);
  });
  def('wade', 3, 0.34, 0.32, 0.04, function (K, v) {                 // v0.99.63 a slosh through water + a bubble
    K.hiss(0, 0.22, 0.75, 'lowpass', 1500 - v * 220, 380, 1.4, { off: v * 0.3 });
    K.tone('sine', 360 + v * 70, 720 + v * 90, 0.04, 0.06, 0.22); K.tone('sine', 520 + v * 40, 900, 0.13, 0.04, 0.12);
  });
  def('hop', 1, 0.22, 0.38, 0, function (K) {
    K.tone('square', 260, 720, 0, 0.11, 0.35, { lp: 2800, sweep: 0.08 });
    K.tone('sine', 130, 300, 0, 0.09, 0.5);
    K.hiss(0, 0.07, 0.2, 'bandpass', 1500, 4500, 1.5);
  });
  def('hop2', 1, 0.4, 0.42, 0.08, function (K) {
    K.tone('square', 420, 1250, 0, 0.13, 0.3, { lp: 3500, sweep: 0.1 });
    K.bell(1568, 0.05, 0.22, 0.4, 3);
    K.hiss(0, 0.22, 0.35, 'bandpass', 1200, 6000, 2, { a: 0.03 });
  });
  def('land', 1, 0.26, 0.4, 0, function (K) {
    K.thump(0, 1, 150, 42, 0.18);
    K.hiss(0, 0.12, 0.55, 'lowpass', 1700, 250, 1);
    K.hiss(0, 0.03, 0.2, 'bandpass', 3200, 0, 1.5);
  });
  def('slide', 1, 0.45, 0.38, 0, function (K) {
    K.hiss(0, 0.4, 0.7, 'bandpass', 3800, 1100, 1.3, { a: 0.03 });
    K.hiss(0, 0.3, 0.12, 'highpass', 4500, 0, 0.7, { a: 0.02 });
    K.thump(0, 0.3, 90, 60, 0.12);
  });
  def('pad', 1, 0.7, 0.55, 0.15, function (K) {                       // a springy BOING (jump pads, teleport)
    K.tone('sine', 200, 900, 0, 0.45, 0.8, { vib: [17, 45], sweep: 0.35 });
    K.tone('square', 100, 450, 0, 0.3, 0.2, { lp: 1600, sweep: 0.3 });
    K.hiss(0, 0.35, 0.3, 'bandpass', 600, 4500, 2, { a: 0.05 });
    K.thump(0, 0.6, 120, 60, 0.1);
  });
  def('whoosh', 1, 0.8, 0.5, 0.2, function (K) {
    K.hiss(0, 0.65, 0.8, 'bandpass', 350, 5200, 2.2, { a: 0.18 });
    K.hiss(0, 0.5, 0.3, 'lowpass', 400, 1800, 1, { a: 0.2 });
  });
  def('portal', 1, 1.8, 0.6, 0.4, function (K) {
    var e = K.echo(0.18, 0.35, 0.35);
    K.tone('sine', 180, 900, 0, 1.3, 0.5, { a: 0.25, vib: [7, 30], to: e });
    K.tone('sawtooth', 90, 450, 0, 1.3, 0.12, { a: 0.3, lp: 1500, det: 10, to: e });
    K.hiss(0, 1.3, 0.25, 'bandpass', 300, 4000, 4, { a: 0.4 });
    K.arp([84, 91, 96], 0.9, 0.1, 0.5, 0.3, 3, e);
  });
  // ---- boss shots (v0.99.36) ---------------------------------------------------
  def('bshot', 3, 0.18, 0.2, 0.02, function (K, v) {                   // one shot of a boss spiral
    var p = [1, 1.12, 0.9][v];
    K.tone('square', 520 * p, 260 * p, 0, 0.09, 0.4, { lp: 2200 });
    K.tone('sine', 260 * p, 130, 0, 0.08, 0.5);
    K.hiss(0, 0.04, 0.2, 'bandpass', 1800, 0, 2);
  });
  def('cannon', 2, 0.45, 0.55, 0.12, function (K, v) {                 // CAN CANNON: a fat THOOMP
    var dz = K.drive(4, null, 3500);
    K.thump(0, 1, 140 - v * 15, 40, 0.25);
    K.hiss(0, 0.18, 0.7, 'lowpass', 2500, 300, 1, { to: dz, a: 0.001 });
    K.tone('square', 300, 90, 0, 0.12, 0.3, { to: dz });
    K.hiss(0.05, 0.2, 0.2, 'bandpass', 3000, 1200, 2);
  });
  // ---- the DROP-IN stage intro (v0.99.34) -------------------------------------
  def('beam', 1, 2.1, 0.45, 0.35, function (K) {                      // the sky beam locking on, then the fall
    K.tone('sawtooth', 70, 140, 0, 1.5, 0.35, { a: 0.6, lp: 900, vib: [6, 18], hold: 0.5 });
    K.tone('sine', 280, 560, 0, 1.5, 0.3, { a: 0.6, vib: [11, 25], hold: 0.5 });
    K.hiss(0, 1.5, 0.25, 'bandpass', 400, 3000, 4, { a: 0.9 });
    K.tone('sine', 2200, 260, 1.45, 0.6, 0.35, { a: 0.05 });                              // the falling whistle
    K.hiss(1.45, 0.6, 0.4, 'bandpass', 4000, 700, 2.5, { a: 0.2 });
  });
  def('slam', 1, 1.2, 0.75, 0.35, function (K, v, R) {              // the stage name SLAMS in
    var dz = K.drive(3, null, 4500);
    K.thump(0, 1, 110, 35, 0.6);
    K.hiss(0, 0.35, 0.7, 'lowpass', 5000, 300, 1, { to: dz, a: 0.001 });
    K.click(0, 0.8, 2500);
    var e = K.echo(0.13, 0.3, 0.3);
    [57, 64, 69].forEach(function (m) { K.brass(midi(m), 0, 0.7, 0.4, e); });
    K.hiss(0, 0.9, 0.18, 'highpass', 5000, 0, 0.7, { a: 0.01 });
  });
  def('impact', 1, 1.6, 0.9, 0.35, function (K, v, R) {              // the landing: a crunchy thud + a shockwave ring
    var dz = K.drive(4, null, 5000);
    K.thump(0, 1, 120, 30, 0.7);
    K.hiss(0, 0.5, 0.8, 'lowpass', 3500, 180, 1, { to: dz, a: 0.001 });
    K.click(0, 0.9, 2000);
    for (var i = 0; i < 8; i++) K.hiss(0.02 + R() * 0.3, 0.03 + R() * 0.05, 0.25, 'bandpass', 1500 + R() * 3000, 0, 3, { off: R() });   // debris
    K.tone('sine', 880, 0, 0.02, 0.9, 0.18, { fm: [2, 2, 0.5] });                         // the ring shimmer
    K.tone('sine', 1320, 0, 0.04, 0.8, 0.1, { fm: [2, 2, 0.5] });
  });
  def('go', 1, 0.9, 0.65, 0.3, function (K) {                        // GO! a bright brass stab
    var e = K.echo(0.11, 0.25, 0.3);
    [72, 76, 79, 84].forEach(function (m) { K.brass(midi(m), 0, 0.55, 0.35, e); });
    K.thump(0, 0.6, 140, 60, 0.2);
    K.hiss(0, 0.5, 0.15, 'highpass', 6000, 0, 0.7);
  });
  // ---- SNACK ATTACKS (v0.99.50, playtest: "the enemies are far too quiet ... when they launch
  // things there should be more sound"): every wind-up and shot has a cue, softer than yours ----
  def('eaim', 2, 0.5, 0.42, 0.06, function (K, v) {                  // a shooter takes aim: a rising, wobbly whine
    K.tone('square', v ? 320 : 280, v ? 900 : 820, 0, 0.45, 0.16, { lp: 2400, vib: [16, 40], a: 0.1 });
    K.tone('sine', 640, 1700, 0, 0.45, 0.12, { a: 0.15 });
  });
  def('eshot', 3, 0.32, 0.5, 0.08, function (K, v, R) {              // it fires: a wet "pew" + a pop
    K.tone('square', 900 + R() * 200, 220, 0, 0.16, 0.3, { lp: 3000, sweep: 0.14 });
    K.thump(0, 0.5, 220, 90, 0.08);
    K.hiss(0, 0.08, 0.35, 'bandpass', 1800, 600, 2, { a: 0.002 });
  });
  def('ewarn', 1, 0.45, 0.45, 0.1, function (K) {                    // a red circle appears: two quick warning pings
    K.tone('square', 1175, 0, 0, 0.09, 0.3, { lp: 4000 }); K.tone('square', 1175, 0, 0.14, 0.09, 0.3, { lp: 4000 });
    K.tone('sine', 2350, 0, 0, 0.2, 0.08);
  });
  def('notify', 1, 0.35, 0.32, 0.08, function (K) {                  // a notification: a friendly two-note chime
    K.bell(midi(88), 0, 0.22, 0.5, 2); K.bell(midi(93), 0.08, 0.3, 0.5, 2);
  });
  def('alert', 1, 0.55, 0.45, 0.1, function (K) {                    // a warning notification (a boss, a swarm, low health)
    K.tone('square', midi(76), 0, 0, 0.1, 0.32, { lp: 3000 }); K.tone('square', midi(81), 0, 0.12, 0.1, 0.32, { lp: 3000 }); K.tone('square', midi(76), 0, 0.24, 0.16, 0.32, { lp: 3000 });
    K.thump(0, 0.4, 160, 70, 0.1);
  });
  // ---- the CONSOLE (v0.99.47, Mark: "sound effects for that, for menus and stuff") ----
  def('uiHover', 2, 0.08, 0.22, 0, function (K, v) {                 // a soft relay blip under the cursor
    K.click(0, 0.25, 6000);
    K.tone('square', v ? 1568 : 1397, 0, 0, 0.04, 0.35, { a: 0.001, lp: 4200 });
  });
  def('uiClick', 1, 0.3, 0.5, 0.08, function (K) {                   // a chunky console key: clack + two-tone chirp
    K.hiss(0, 0.02, 0.8, 'bandpass', 2200, 0, 2, { a: 0.001 });
    K.thump(0, 0.5, 260, 90, 0.06);
    K.tone('square', midi(84), 0, 0.02, 0.06, 0.4, { a: 0.002, lp: 5000 });
    K.tone('square', midi(91), 0, 0.075, 0.1, 0.38, { a: 0.002, lp: 5000 });
    K.tone('sine', midi(103), 0, 0.075, 0.12, 0.12);
  });
  def('uiBack', 1, 0.3, 0.45, 0.06, function (K) {                   // the same key, chirping down
    K.hiss(0, 0.02, 0.7, 'bandpass', 1800, 0, 2, { a: 0.001 });
    K.thump(0, 0.45, 220, 80, 0.06);
    K.tone('square', midi(88), 0, 0.02, 0.06, 0.35, { a: 0.002, lp: 4000 });
    K.tone('square', midi(79), 0, 0.075, 0.12, 0.35, { a: 0.002, lp: 4000 });
  });
  def('uiOpen', 1, 0.55, 0.42, 0.12, function (K, v, R) {            // a panel slides open: servo whir + computer chatter
    K.tone('sawtooth', 180, 420, 0, 0.22, 0.12, { lp: 1400, a: 0.02 });
    K.hiss(0, 0.2, 0.18, 'bandpass', 900, 3500, 2, { a: 0.04 });
    for (var i = 0; i < 6; i++) K.tone('square', midi(84 + Math.floor(R() * 14)), 0, 0.16 + i * 0.045, 0.04, 0.22, { a: 0.001, lp: 5000 });
    K.click(0.2, 0.4, 3000);
  });
  def('uiToggle', 1, 0.2, 0.42, 0.04, function (K) {                 // a toggle switch flips
    K.click(0, 0.8, 2500); K.click(0.03, 0.5, 4500);
    K.thump(0, 0.6, 180, 70, 0.05);
    K.tone('triangle', midi(93), 0, 0.03, 0.07, 0.3);
  });
  def('uiBuy', 1, 1.1, 0.6, 0.2, function (K) {                      // KA-CHING: the register bell, coins, a happy chord
    var e = K.echo(0.09, 0.25, 0.3);
    K.hiss(0, 0.05, 0.6, 'bandpass', 3000, 0, 3, { a: 0.001 });
    K.thump(0, 0.6, 200, 70, 0.08);
    K.bell(midi(96), 0.04, 0.5, 0.7, 3.5, e); K.bell(midi(100), 0.12, 0.6, 0.6, 3.5, e);
    for (var i = 0; i < 5; i++) K.bell(1800 + i * 260, 0.18 + i * 0.04, 0.2, 0.25, 3.2, e);
    K.arp([72, 76, 79, 84], 0.3, 0.06, 0.5, 0.35, 2, e);
  });
  def('uiDeny', 1, 0.4, 0.45, 0, function (K) {                      // a grumpy buzzer (not enough gold, locked)
    K.tone('square', 150, 130, 0, 0.32, 0.5, { lp: 1600, vib: [28, 60] });
    K.tone('sawtooth', 75, 0, 0, 0.32, 0.25, { lp: 900 });
  });
  // ---- THE CHEST (v0.99.47): rattle, charge, burst, roll ticks, the big reveal ----
  def('chestShake', 1, 0.5, 0.42, 0.06, function (K, v, R) {
    for (var i = 0; i < 3; i++) { K.tone('sine', 230 + R() * 60, 0, i * 0.08, 0.16, 0.45, { fm: [2.41, 4, 0.08] }); K.hiss(i * 0.08, 0.03, 0.4, 'bandpass', 1400, 0, 2.5, { a: 0.001 }); }
    K.thump(0, 0.5, 120, 60, 0.1); K.thump(0.16, 0.4, 110, 55, 0.1);
  });
  def('chestCharge', 1, 0.75, 0.6, 0.15, function (K) {              // magic building up behind the lid
    K.tone('sawtooth', 160, 1400, 0, 0.62, 0.18, { lp: 3000, vib: [18, 50], a: 0.05 });
    K.tone('square', 320, 2800, 0, 0.62, 0.06, { lp: 5000, a: 0.1 });
    K.hiss(0, 0.62, 0.3, 'bandpass', 400, 9000, 2.5, { a: 0.5 });
    for (var i = 0; i < 6; i++) K.tone('sine', 190, 0, i * 0.09, 0.08, 0.3, { fm: [2.41, 3, 0.05] });   // the lid rattles
  });
  def('chestOpen', 1, 1.5, 0.85, 0.35, function (K, v, R) {          // the lid BURSTS: a boom, a crash, a bright chord, coins
    var dz = K.drive(3, null, 6000), e = K.echo(0.11, 0.3, 0.35);
    K.thump(0, 1, 150, 35, 0.5);
    K.hiss(0, 0.55, 0.7, 'lowpass', 6000, 400, 0.9, { to: dz, a: 0.001 });
    K.hiss(0.02, 0.9, 0.25, 'highpass', 5000, 0, 0.7);
    [72, 79, 84, 88].forEach(function (m) { K.brass(midi(m), 0.03, 0.5, 0.22, e); });
    for (var i = 0; i < 10; i++) K.bell(1400 + R() * 2200, 0.08 + i * 0.05, 0.18, 0.22, 3.4, e);
  });
  def('chestRiser', 1, 2.4, 0.42, 0.25, function (K) {               // the roll's tension: a riser that climbs under the ticks
    K.hiss(0, 2.3, 0.3, 'bandpass', 300, 6000, 2.5, { a: 2.0 });
    K.tone('sawtooth', 110, 660, 0, 2.3, 0.08, { a: 2.0, lp: 2600, vib: [7, 18] });
    K.tone('sawtooth', 165, 990, 0, 2.3, 0.05, { a: 2.0, lp: 2600, det: 9 });
    for (var i = 0; i < 12; i++) K.thump(i * 0.19 * (1 - i * 0.03), 0.25 + i * 0.03, 90, 50, 0.08);   // a heartbeat that speeds up
  });
  def('rollTick', 2, 0.09, 0.4, 0.05, function (K, v) {              // the item flicks past (played faster as it spins)
    K.click(0, 0.6, 4500);
    K.bell(v ? midi(96) : midi(100), 0, 0.07, 0.5, 3);
  });
  def('reveal', 1, 2.6, 0.9, 0.45, function (K, v, R) {              // THE REVEAL: impact, crash, a brass fanfare, a choir pad, sparkles
    var dz = K.drive(3, null, 6000), e = K.echo(0.13, 0.32, 0.38);
    K.thump(0, 1, 140, 30, 0.6);
    K.hiss(0, 0.4, 0.6, 'lowpass', 5000, 300, 0.9, { to: dz, a: 0.001 });
    K.hiss(0, 1.6, 0.28, 'highpass', 4000, 0, 0.7);                                   // the crash
    K.brass(midi(72), 0.02, 0.18, 0.4, e); K.brass(midi(76), 0.17, 0.18, 0.4, e);
    [72, 76, 79, 84].forEach(function (m) { K.brass(midi(m), 0.32, 1.4, 0.3, e); });
    [60, 67, 72, 76].forEach(function (m, i) { K.tone('sawtooth', midi(m), 0, 0.3, 1.9, 0.06, { a: 0.25, lp: 2200, det: (i % 2 ? 9 : -9), vib: [5, 12] }); });   // the choir pad
    K.arp([84, 88, 91, 96, 100, 103], 0.36, 0.06, 0.7, 0.4, 2.2, e);
    for (var i = 0; i < 12; i++) K.bell(2000 + R() * 3000, 0.5 + R() * 1.2, 0.3, 0.12, 3.5, e);
  });
  def('revealBig', 1, 3.2, 0.95, 0.5, function (K, v, R) {           // a LEGENDARY / evolution / golden chest: bigger still
    var dz = K.drive(4, null, 6000), e = K.echo(0.15, 0.36, 0.4);
    K.hiss(0, 0.3, 0.3, 'bandpass', 600, 9000, 2.5, { a: 0.25 });                     // a snap riser
    K.thump(0.28, 1, 120, 26, 0.8);
    K.hiss(0.28, 0.5, 0.7, 'lowpass', 5000, 250, 0.9, { to: dz, a: 0.001 });
    K.hiss(0.28, 2.2, 0.3, 'highpass', 3500, 0, 0.7);
    [67, 72, 76, 79, 84].forEach(function (m, i) { K.brass(midi(m), 0.3 + i * 0.05, 1.8, 0.28, e); });
    [55, 62, 67, 71, 74].forEach(function (m, i) { K.tone('sawtooth', midi(m), 0, 0.3, 2.6, 0.06, { a: 0.3, lp: 2400, det: (i % 2 ? 11 : -11), vib: [5, 14] }); });
    K.arp([79, 84, 88, 91, 96, 100, 103, 108], 0.4, 0.055, 0.8, 0.38, 2.2, e);
    for (var i = 0; i < 18; i++) K.bell(2000 + R() * 3500, 0.6 + R() * 1.8, 0.3, 0.12, 3.5, e);
  });
  // ---- objects --------------------------------------------------------------
  def('pot', 3, 0.42, 0.55, 0.06, function (K, v, R) {                // ceramic SHATTER
    for (var i = 0; i < 6; i++) K.hiss(R() * 0.07, 0.04 + R() * 0.08, 0.5 + R() * 0.4, 'bandpass', 2500 + R() * 4500, 0, 4, { off: R() });
    K.tone('sine', 2100 + v * 230, 0, 0, 0.22, 0.25, { fm: [1.41, 3, 0.15] });
    K.thump(0, 0.6, 210, 90, 0.08);
    K.click(0, 0.6, 3000);
  });
  def('clank', 1, 0.45, 0.45, 0.1, function (K) {                    // metal (chests rattling, crates)
    K.tone('sine', 190, 0, 0, 0.35, 0.6, { fm: [2.41, 5, 0.12] });
    K.tone('sine', 300, 0, 0, 0.2, 0.25, { fm: [1.53, 3, 0.1] });
    K.hiss(0, 0.06, 0.4, 'bandpass', 1500, 0, 2);
    K.thump(0, 0.6, 110, 50, 0.12);
  });
  def('hiss', 1, 0.3, 0.3, 0, function (K) {
    K.hiss(0, 0.26, 0.7, 'highpass', 4200, 6000, 0.7, { a: 0.03 });
    K.hiss(0, 0.2, 0.3, 'bandpass', 2400, 0, 1.5, { a: 0.03 });
  });
  def('charge', 1, 0.12, 0.3, 0, function (K) {                      // pitch rises with the charge at playback
    K.tone('sine', 440, 520, 0, 0.09, 0.7);
    K.tone('triangle', 880, 1040, 0, 0.06, 0.25);
  });
  // ---- danger -----------------------------------------------------------------
  def('hurt', 1, 0.42, 0.65, 0.05, function (K) {
    var dz = K.drive(6, null, 3500);
    K.tone('sawtooth', 280, 60, 0, 0.3, 0.7, { to: dz });
    K.tone('square', 140, 45, 0, 0.26, 0.5, { to: dz });
    K.hiss(0, 0.2, 0.6, 'lowpass', 2500, 200, 1, { to: dz });
    K.thump(0, 0.9, 110, 40, 0.18);
  });
  def('heart', 1, 0.5, 0.5, 0, function (K) {
    K.thump(0, 1, 78, 42, 0.15); K.hiss(0, 0.07, 0.4, 'lowpass', 220, 0, 1);
    K.thump(0.17, 0.75, 70, 40, 0.15); K.hiss(0.17, 0.07, 0.3, 'lowpass', 200, 0, 1);
  });
  def('telegraph', 1, 0.75, 0.55, 0.2, function (K) {                // a boss winds up
    var o = K.o, T = K.t0, f = o.createBiquadFilter();
    f.type = 'lowpass'; f.Q.value = 6; f.frequency.setValueAtTime(250, T); f.frequency.exponentialRampToValueAtTime(1600, T + 0.45); f.frequency.exponentialRampToValueAtTime(300, T + 0.7);
    f.connect(K.out);
    K.tone('sawtooth', 98, 92, 0, 0.7, 0.6, { to: f, a: 0.05, vib: [9, 25] });
    K.tone('sawtooth', 104, 98, 0, 0.7, 0.45, { to: f, a: 0.05, det: -6 });
    K.thump(0, 0.6, 70, 45, 0.5);
  });
  def('roar', 1, 1.3, 0.8, 0.3, function (K) {
    var o = K.o, T = K.t0, fm = o.createBiquadFilter();                 // formant sweep: "RAAWR"
    fm.type = 'bandpass'; fm.Q.value = 3; fm.frequency.setValueAtTime(600, T); fm.frequency.exponentialRampToValueAtTime(1300, T + 0.15); fm.frequency.exponentialRampToValueAtTime(450, T + 1);
    var dz = K.drive(5, fm);
    fm.connect(K.out);
    K.tone('sawtooth', 170, 70, 0, 1.0, 0.8, { to: dz, vib: [24, 40], a: 0.03 });
    K.tone('sawtooth', 115, 48, 0, 1.0, 0.6, { to: dz, vib: [19, 30], a: 0.03 });
    K.hiss(0, 0.9, 0.5, 'bandpass', 900, 500, 1.5, { to: dz, a: 0.03 });
    K.thump(0, 0.9, 80, 35, 0.7);
  });
  def('horn', 1, 1.3, 0.42, 0.3, function (K) {                       // the danger horn (swarm, night)
    var dz = K.drive(3, null, 1800);
    [45, 40].forEach(function (m, i) {
      for (var d = -1; d <= 1; d++) K.tone('sawtooth', midi(m), 0, i * 0.34, 0.5, 0.3, { to: dz, a: 0.03, det: d * 12, hold: 0.25 });
      K.tone('square', midi(m - 12), 0, i * 0.34, 0.5, 0.25, { to: dz, a: 0.03, hold: 0.25 });
    });
  });
  def('challenge', 1, 1.6, 0.6, 0.45, function (K) {                 // a dark gong
    K.tone('sine', 110, 0, 0, 1.4, 0.8, { fm: [1.4, 4, 1.0], a: 0.004 });
    K.tone('sawtooth', 55, 52, 0, 1.2, 0.2, { lp: 400, a: 0.1 });
    K.hiss(0, 0.8, 0.25, 'lowpass', 900, 200, 1);
    K.thump(0, 0.7, 70, 35, 0.5);
  });
  def('boom', 2, 1.2, 0.8, 0.25, function (K, v, R) { K.boom(0, 1 + v * 0.15, R); });
  // ---- v0.99.57 THE BOSSES' OWN SOUNDS -------------------------------------
  def('bell', 1, 1.6, 0.6, 0.35, function (K) {                       // BIG FRANK: the wrestling ring bell, DING DING
    [0, 0.22].forEach(function (t) { K.bell(midi(88), t, 1.2, 0.8, 3.5); K.bell(midi(76), t, 0.9, 0.35, 2.7); K.click(t, 0.5, 6000); });
  });
  def('whoosh2', 2, 0.6, 0.55, 0.1, function (K, v) {                 // a huge body flying past / up
    K.hiss(0, 0.5, 0.8, 'bandpass', 300 + v * 80, 2400, 1.4, { a: 0.12 });
    K.hiss(0, 0.45, 0.4, 'lowpass', 900, 200, 1, { a: 0.08 });
  });
  def('crash', 2, 1.4, 0.9, 0.3, function (K, v, R) {                 // a boss slamming down: boom + debris
    K.boom(0, 1.25 + v * 0.1, R);
    var dz = K.drive(4, null, 3000);
    K.thump(0, 1, 90, 28, 0.8);
    for (var i = 0; i < 6; i++) K.hiss(0.05 + i * 0.05 + R() * 0.03, 0.08, 0.35 - i * 0.04, 'bandpass', 1200 + R() * 1800, 600, 3, { to: dz });
  });
  def('whip', 2, 0.5, 0.65, 0.12, function (K, v) {                   // BROCCOLISK: the vine whip CRACK
    K.hiss(0, 0.22, 0.6, 'bandpass', 500, 3800, 1.6, { a: 0.15 });
    K.hiss(0.2, 0.05, 1, 'highpass', 3000 + v * 400, 0, 0.8, { a: 0.001 });
    K.click(0.2, 1, 5000); K.thump(0.2, 0.5, 180, 60, 0.12);
  });
  def('creak', 2, 0.8, 0.6, 0.2, function (K, v) {                    // roots tearing up through the ground
    var dz = K.drive(3, null, 1800);
    K.tone('sawtooth', 70 + v * 6, 40, 0, 0.6, 0.6, { to: dz, vib: [31, 60], a: 0.02 });
    K.hiss(0, 0.5, 0.6, 'lowpass', 900, 150, 1.2, { to: dz, a: 0.01 });
    K.thump(0, 0.8, 100, 35, 0.4);
  });
  def('poof', 3, 0.7, 0.45, 0.25, function (K, v) {                   // POLLEN bursting out of a flower
    K.hiss(0, 0.55, 0.6, 'bandpass', 1400 + v * 300, 500, 0.9, { a: 0.01 });
    K.tone('sine', 900 + v * 120, 300, 0, 0.18, 0.25);
  });
  def('partyhorn', 2, 0.9, 0.55, 0.15, function (K, v) {              // CAKE: the PARTY POPPER honk + pop
    K.tone('square', 330 + v * 30, 360, 0, 0.6, 0.35, { lp: 1600, vib: [12, 30], a: 0.02 });
    K.tone('sawtooth', 495 + v * 45, 540, 0, 0.6, 0.18, { lp: 2200, a: 0.02 });
    K.hiss(0.55, 0.12, 1, 'highpass', 2500, 0, 0.8, { a: 0.001 }); K.thump(0.55, 0.7, 200, 60, 0.15);
  });
  def('whistle', 2, 0.6, 0.4, 0.1, function (K, v) {                  // a candle falling from the sky
    K.tone('sine', 1800 - v * 120, 520, 0, 0.55, 0.3, { a: 0.03 });
    K.hiss(0, 0.55, 0.12, 'bandpass', 3000, 900, 3, { a: 0.05 });
  });
  def('lasercharge', 1, 1.1, 0.5, 0.2, function (K) {                 // VENDING: the screen powering up its laser
    K.tone('sawtooth', 110, 880, 0, 1.0, 0.35, { lp: 2400, a: 0.05, vib: [14, 20] });
    K.tone('square', 220, 1760, 0, 1.0, 0.12, { lp: 3200, a: 0.05 });
    K.hiss(0, 1.0, 0.15, 'bandpass', 2000, 6000, 4, { a: 0.3 });
  });
  def('laser', 1, 1.4, 0.55, 0.2, function (K) {                      // ...and the sweep: a buzzing beam
    var dz = K.drive(3, null, 5000);
    K.tone('sawtooth', 220, 196, 0, 1.3, 0.5, { to: dz, vib: [40, 35], a: 0.01, hold: 1.0 });
    K.tone('square', 442, 392, 0, 1.3, 0.2, { to: dz, a: 0.01, hold: 1.0 });
    K.hiss(0, 1.3, 0.2, 'highpass', 4000, 0, 0.8, { a: 0.01, hold: 1.0 });
  });
  def('slurp', 1, 2.4, 0.6, 0.25, function (K) {                      // GLOOP: the long inhale
    var o = K.o, T = K.t0, f = o.createBiquadFilter();
    f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.setValueAtTime(300, T); f.frequency.exponentialRampToValueAtTime(1600, T + 2.2); f.connect(K.out);
    K.hiss(0, 2.3, 0.9, 'lowpass', 3000, 3000, 0.7, { to: f, a: 0.3, hold: 1.6 });
    K.tone('sine', 60, 120, 0, 2.3, 0.4, { a: 0.4, vib: [7, 40], hold: 1.5 });
  });
  def('gulp', 1, 0.6, 0.75, 0.15, function (K) {                      // ...and the CHOMP
    K.thump(0, 1, 160, 40, 0.3); K.tone('sine', 500, 120, 0, 0.2, 0.5); K.hiss(0, 0.15, 0.6, 'lowpass', 1200, 200, 2, { a: 0.002 });
  });
  def('lob', 2, 0.3, 0.35, 0, function (K, v) {
    K.hiss(0, 0.18, 0.5, 'bandpass', 700, 3200, 2, { a: 0.03 });
    K.tone('sine', 640 - v * 60, 300, 0, 0.14, 0.5);
    K.click(0, 0.3, 3000);
  });
  def('splat', 2, 0.38, 0.5, 0.05, function (K, v, R) {
    K.hiss(0, 0.22, 0.9, 'lowpass', 2600, 280, 2, { off: v * 0.4 });
    K.tone('sine', 420 - v * 50, 80, 0, 0.16, 0.6);
    K.tone('sine', 600, 950, 0.06, 0.04, 0.2); K.tone('sine', 520, 820, 0.12, 0.04, 0.15);   // bubbles
    K.thump(0, 0.5, 120, 50, 0.1);
  });
  def('bossHit', 2, 0.55, 0.65, 0.12, function (K, v) {
    var dz = K.drive(4, null, 5000);
    K.thump(0, 1, 150 - v * 15, 42, 0.3);
    K.tone('sine', 330 + v * 40, 0, 0, 0.35, 0.35, { fm: [2.76, 6, 0.25] });                // the CLANG
    K.hiss(0, 0.08, 0.7, 'bandpass', 2000, 900, 1.2, { to: dz });
  });
  def('bossDie', 1, 3.2, 0.9, 0.45, function (K, v, R) {
    K.boom(0, 1.4, R);
    K.boom(0.35, 1.1, R);
    var e = K.echo(0.14, 0.3, 0.35);
    [72, 76, 79].forEach(function (m, i) { K.brass(midi(m), 0.9 + i * 0.12, 0.2, 0.4, e); });
    [72, 76, 79, 84].forEach(function (m) { K.brass(midi(m), 1.3, 1.6, 0.3, e); });
    K.arp([84, 88, 91, 96, 100], 1.35, 0.07, 0.8, 0.3, 2, e);
  });

  // ---- weapons (the gap per key turns every-frame calls into a rhythm) -----
  var WGAP = { resizer: 0.09, blaster: 0.18, beam: 2.0, espresso: 0.4, whisk: 0.25, lasso: 0.33, salt: 0.13, pineapple: 0.3, seeds: 0.2,
    grease: 0.17, ketchup: 0.25, drone: 0.12, sentry: 0.15, sentrybot: 0.14, strike: 0.16, comet: 0.3, cutter: 0.3, jaw: 0.08, zap: 0.1,
    skillet: 0.16, haymaker: 0.11, freeze: 0.18, fridge: 0.2, vortex: 0.3, sprinkle: 0.13, microwave: 0.22 };
  def('w_resizer', 3, 0.28, 0.32, 0.03, function (K, v) {            // a ray-gun PEW with a little echo
    var p = [1, 1.08, 0.93][v], e = K.echo(0.06, 0.2, 0.25);
    K.tone('square', 1500 * p, 420 * p, 0, 0.11, 0.45, { lp: 4200, sweep: 0.09, to: e });
    K.tone('sawtooth', 1520 * p, 430 * p, 0, 0.11, 0.22, { lp: 4200, sweep: 0.09, det: 12, to: e });
    K.tone('sine', 3000 * p, 900, 0, 0.04, 0.15);
  });
  def('w_blaster', 3, 0.3, 0.42, 0.04, function (K, v) {             // a chunky scatter BLAM
    var dz = K.drive(4, null, 5000);
    K.hiss(0, 0.13, 0.9, 'bandpass', 1500 + v * 200, 600, 0.8, { to: dz, a: 0.001 });
    K.thump(0, 0.9, 170, 50, 0.12);
    K.click(0, 0.6, 2500);
  });
  def('w_beam', 1, 1.6, 0.6, 0.3, function (K, v, R) {               // charge hum, then the blast
    K.tone('sawtooth', 120, 640, 0, 0.88, 0.3, { lp: 1800, a: 0.6, vib: [12, 20] });
    K.tone('sine', 240, 1280, 0, 0.88, 0.2, { a: 0.6 });
    var dz = K.drive(4, null, 4000);
    K.tone('sawtooth', 520, 170, 0.9, 0.6, 0.7, { to: dz });
    K.tone('square', 260, 90, 0.9, 0.6, 0.4, { to: dz });
    K.hiss(0.9, 0.55, 0.6, 'bandpass', 1800, 600, 1, { to: dz });
    K.thump(0.9, 0.9, 110, 35, 0.4);
  });
  def('w_espresso', 1, 0.75, 0.42, 0.1, function (K) {               // steam whistle, then the shot
    K.hiss(0, 0.48, 0.35, 'highpass', 3000, 5000, 0.7, { a: 0.2 });
    K.tone('triangle', 320, 980, 0, 0.5, 0.25, { a: 0.3, vib: [9, 20] });
    K.tone('sine', 950, 600, 0.5, 0.1, 0.6); K.click(0.5, 0.5, 3000); K.thump(0.5, 0.6, 160, 60, 0.1);
  });
  def('w_whisk', 2, 0.26, 0.28, 0.04, function (K, v) {               // a metal swish
    K.hiss(0, 0.16, 0.6, 'bandpass', 1800 + v * 300, 4800, 3, { a: 0.03 });
    K.tone('sine', 1040 + v * 120, 0, 0, 0.18, 0.25, { fm: [3.1, 2, 0.1] });
  });
  def('w_lasso', 2, 0.32, 0.38, 0.04, function (K, v) {               // whoosh ... CRACK
    K.hiss(0, 0.2, 0.4, 'bandpass', 600, 3500, 2, { a: 0.1 });
    K.hiss(0.18, 0.025, 1, 'highpass', 2800 + v * 400, 0, 0.7, { a: 0.001 });
    K.tone('square', 1800, 600, 0.18, 0.02, 0.3);
  });
  def('w_salt', 3, 0.15, 0.22, 0, function (K, v, R) {                // a crunchy sprinkle
    for (var i = 0; i < 5; i++) K.hiss(R() * 0.08, 0.012 + R() * 0.012, 0.6 + R() * 0.4, 'bandpass', 5000 + R() * 3500, 0, 3, { off: R() });
  });
  def('w_pineapple', 2, 0.4, 0.42, 0.05, function (K, v) {           // a spiky burst
    var dz = K.drive(5, null, 5000);
    K.tone('square', 420, 780, 0, 0.12, 0.5, { to: dz });
    K.hiss(0, 0.16, 0.6, 'bandpass', 2600 + v * 300, 0, 1.5, { to: dz });
    K.thump(0, 0.6, 150, 60, 0.1);
  });
  def('w_seeds', 3, 0.2, 0.3, 0.03, function (K, v) {                // a plink
    var p = [1, 1.19, 0.89][v];
    K.tone('sine', 720 * p, 500 * p, 0, 0.09, 0.8);
    K.tone('triangle', 1440 * p, 0, 0, 0.03, 0.3);
    K.click(0, 0.25, 4000);
  });
  def('w_grease', 2, 0.3, 0.26, 0, function (K, v, R) {              // a sizzle
    K.hiss(0, 0.26, 0.4, 'highpass', 3000, 0, 0.7, { a: 0.02, off: v });
    for (var i = 0; i < 6; i++) K.hiss(R() * 0.24, 0.01, 0.7, 'highpass', 5000, 0, 0.7, { off: R() });
  });
  def('w_ketchup', 2, 0.36, 0.38, 0.03, function (K, v) {            // a squirt + splut
    K.hiss(0, 0.16, 0.7, 'bandpass', 900, 2600, 5, { a: 0.02 });
    K.tone('sine', 300, 500, 0, 0.12, 0.4);
    K.hiss(0.13, 0.12, 0.6, 'lowpass', 1500, 300, 2);
    K.thump(0.13, 0.4, 130, 60, 0.08);
  });
  def('w_drone', 3, 0.13, 0.24, 0, function (K, v) {
    var p = [1, 1.12, 0.9][v];
    K.tone('square', 2100 * p, 900 * p, 0, 0.06, 0.4, { lp: 5000 });
    K.tone('sine', 4200 * p, 0, 0, 0.02, 0.15);
  });
  def('w_sentry', 3, 0.16, 0.3, 0, function (K, v) {                  // robot turret shot
    var p = [1, 1.1, 0.92][v];
    K.tone('square', 920 * p, 480 * p, 0, 0.07, 0.4, { lp: 4000 });
    K.tone('square', 1840 * p, 0, 0, 0.02, 0.2);
    K.hiss(0, 0.05, 0.4, 'bandpass', 2600, 0, 1.5);
    K.thump(0, 0.3, 160, 70, 0.05);
  });
  def('w_strike', 2, 0.85, 0.55, 0.3, function (K, v, R) {            // lightning crack + rumble
    var dz = K.drive(5, null, 7000);
    K.hiss(0, 0.06, 1, 'highpass', 2500, 0, 0.7, { to: dz, a: 0.001 });
    K.hiss(0.02, 0.45, 0.7, 'bandpass', 3000, 400, 0.9, { to: dz });
    for (var i = 0; i < 5; i++) K.hiss(0.03 + R() * 0.2, 0.02, 0.5, 'highpass', 4000, 0, 0.7, { off: R() });
    K.thump(0, 1, 100, 32, 0.5);
  });
  def('w_comet', 1, 0.85, 0.5, 0.25, function (K, v, R) {            // a falling whistle, then the hit
    K.tone('sine', 1900, 300, 0, 0.34, 0.35, { a: 0.05 });
    K.hiss(0, 0.32, 0.25, 'bandpass', 4000, 800, 3, { a: 0.1 });
    K.boom(0.32, 0.55, R);
  });
  def('w_cutter', 2, 0.32, 0.32, 0.06, function (K, v) {             // a blade SHING
    K.tone('sine', 2400 + v * 200, 0, 0, 0.28, 0.4, { fm: [1.5, 3, 0.15] });
    K.hiss(0, 0.12, 0.22, 'highpass', 5000, 0, 0.7);
    K.hiss(0, 0.15, 0.35, 'bandpass', 1500, 4000, 2, { a: 0.02 });
  });
  def('w_jaw', 3, 0.2, 0.36, 0, function (K, v) {                     // CHOMP
    var p = [1, 1.1, 0.9][v];
    K.hiss(0, 0.02, 0.7, 'bandpass', 1600 * p, 0, 1.5);
    K.hiss(0.07, 0.025, 0.9, 'bandpass', 1300 * p, 0, 1.5);
    K.thump(0.07, 0.8, 230 * p, 100, 0.07);
  });
  def('w_zap', 3, 0.2, 0.32, 0.03, function (K, v, R) {               // an electric crackle
    var o = K.o, T = K.t0, f = o.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2500 + v * 300; f.Q.value = 1.2; f.connect(K.out);
    K.tone('square', 90 + v * 15, 0, 0, 0.14, 0.8, { fm: [0.53, 30, 0.14], to: f });
    for (var i = 0; i < 4; i++) K.hiss(R() * 0.12, 0.012, 0.6, 'highpass', 4500, 0, 0.7, { off: R() });
  });
  def('w_skillet', 2, 0.5, 0.45, 0.08, function (K, v) {             // BONK
    K.tone('sine', 420 + v * 40, 0, 0, 0.45, 0.6, { fm: [2.92, 5, 0.3] });
    K.thump(0, 0.8, 210, 110, 0.1);
    K.click(0, 0.5, 2500);
  });
  def('w_haymaker', 2, 0.3, 0.42, 0, function (K, v) {               // a punch
    K.hiss(0, 0.06, 0.3, 'bandpass', 900, 2500, 2, { a: 0.02 });
    K.thump(0.05, 1, 170 - v * 20, 48, 0.13);
    K.hiss(0.05, 0.1, 0.6, 'lowpass', 2200, 300, 1);
  });
  def('w_freeze', 2, 0.6, 0.4, 0.2, function (K, v, R) {              // ice: a crack and glassy bells
    K.hiss(0, 0.05, 0.8, 'highpass', 4000, 0, 0.7, { a: 0.001 });
    for (var i = 0; i < 3; i++) K.tone('sine', 2637 * (1 + i * 0.27) * (1 + v * 0.05), 0, i * 0.05, 0.35, 0.3, { fm: [1.73, 3, 0.2] });
    K.hiss(0, 0.45, 0.2, 'highpass', 7000, 10000, 0.7, { a: 0.05 });
  });
  def('w_fridge', 1, 0.5, 0.45, 0.1, function (K) {                  // a heavy door THUNK
    K.thump(0, 1, 95, 38, 0.3);
    K.hiss(0, 0.18, 0.5, 'lowpass', 900, 200, 1);
    K.tone('sine', 140, 0, 0, 0.2, 0.3, { fm: [1.6, 3, 0.1] });
  });
  def('w_vortex', 1, 1.0, 0.45, 0.2, function (K) {                  // a swirl
    var o = K.o, T = K.t0, s = o.createBufferSource(), f = o.createBiquadFilter(), g = o.createGain();
    s.buffer = K.noise; f.type = 'bandpass'; f.Q.value = 5;
    f.frequency.setValueAtTime(300, T); f.frequency.exponentialRampToValueAtTime(2400, T + 0.45); f.frequency.exponentialRampToValueAtTime(500, T + 0.95);
    K.env(g, 0, 0.9, 0.95, 0.15); s.connect(f); f.connect(g); g.connect(K.out); s.start(T); s.stop(T + 1);
    K.tone('sine', 200, 520, 0, 0.9, 0.25, { vib: [8, 50], a: 0.1 });
  });
  def('w_sprinkle', 3, 0.32, 0.26, 0.1, function (K, v, R) {           // magic twinkles
    var pent = [84, 86, 88, 91, 93, 96];
    for (var i = 0; i < 3; i++) K.bell(midi(pent[Math.floor(R() * pent.length)]), i * 0.05, 0.2, 0.5, 3);
  });
  def('w_microwave', 1, 0.22, 0.28, 0, function (K) {                // a hum-buzz
    K.tone('sawtooth', 380, 420, 0, 0.17, 0.5, { lp: 900, vib: [30, 30] });
    K.tone('sine', 760, 0, 0, 0.12, 0.2);
  });
  BANK.w_sentrybot = BANK.w_sentry;

  // ---- v0.99.73 COVERAGE (the PokéBonk sound inventory: an event of ours that had no sound) ----
  def('crit', 2, 0.3, 0.5, 0.15, function (K, v) {                   // a CRIT: a bright metal ping over the hit
    var b = v ? 98 : 96;
    K.bell(midi(b), 0, 0.22, 0.6, 3.5);
    K.tone('square', midi(b + 7), 0, 0.012, 0.07, 0.22, { lp: 6500 });
    K.click(0, 0.5, 5000);
  });
  def('shrink', 2, 0.2, 0.4, 0.05, function (K, v) {                 // DANNY'S SHRINK RAY: a zip falling away
    var f = v ? 1500 : 1300;
    K.tone('sine', f, f * 0.22, 0, 0.15, 0.6, { a: 0.002 });
    K.tone('square', f / 2, f * 0.1, 0, 0.12, 0.18, { a: 0.002, lp: 2600 });
  });
  def('power', 1, 0.8, 0.6, 0.3, function (K) {                      // a BUFF switches on: a riser into a bright chord
    K.hiss(0, 0.28, 0.25, 'bandpass', 700, 5200, 2, { a: 0.22 });
    K.tone('triangle', midi(55), midi(67), 0, 0.3, 0.32, { a: 0.03 });
    K.arp([67, 71, 74, 79], 0.08, 0.05, 0.45, 0.45, 2);
  });
  def('equip', 1, 0.65, 0.6, 0.2, function (K) {                     // the prize LANDS in the gear bar: a clunk + a chime
    K.thump(0, 0.9, 170, 60, 0.12);
    K.click(0, 0.6, 4200);
    K.bell(midi(88), 0.04, 0.45, 0.42, 2.76);
    K.bell(midi(95), 0.1, 0.4, 0.3, 2.76);
  });
  // LOOT TIERS by rarity (PokéBonk's rule: the rarer, the longer and louder): 0 common a dull tick,
  // 1 uncommon a two-note, 2 rare a three-note shimmer; 3 epic = reveal, 4 legendary = revealBig
  def('loot0', 1, 0.14, 0.4, 0, function (K) {
    K.tone('triangle', 880, 700, 0, 0.08, 0.5, { a: 0.002 });
    K.hiss(0, 0.05, 0.3, 'highpass', 3500, 0, 0.7, { a: 0.001 });
  });
  def('loot1', 1, 0.36, 0.45, 0.2, function (K) {
    K.bell(midi(83), 0, 0.2, 0.5, 2); K.bell(midi(88), 0.07, 0.26, 0.5, 2);
  });
  def('loot2', 1, 0.6, 0.5, 0.3, function (K) {
    [86, 91, 95].forEach(function (m, i) { K.bell(midi(m), i * 0.07, 0.34, 0.45, 2); });
    K.hiss(0.1, 0.4, 0.12, 'highpass', 7000, 0, 0.7, { a: 0.05 });
  });
  def('defeat', 1, 2.3, 0.6, 0.4, function (K) {                     // GAME OVER: a falling minor phrase over a low sag
    var e = K.echo(0.18, 0.3, 0.3);
    [67, 63, 60, 55].forEach(function (m, i) { K.tone('square', midi(m), 0, i * 0.22, 0.34, 0.24, { lp: 1800, a: 0.01, to: e }); });
    K.tone('sawtooth', midi(43), midi(40), 0.85, 1.3, 0.22, { lp: 800, a: 0.05 });
    K.thump(0.85, 0.6, 90, 35, 0.4);
  });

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
    w_resizer: 50, w_blaster: 50, w_whisk: 50, w_lasso: 50, w_salt: 50, w_pineapple: 50, w_seeds: 50, w_grease: 50,
    w_ketchup: 50, w_drone: 50, w_sentry: 50, w_sentrybot: 50, w_cutter: 50, w_jaw: 50, w_zap: 50, w_sprinkle: 50,
    w_microwave: 50, w_freeze: 50, w_haymaker: 56, w_skillet: 56,
    w_espresso: 100, w_fridge: 120, w_strike: 150, w_comet: 150, w_beam: 150, w_vortex: 150,
  };
  var KIT = { w_resizer: 1, w_blaster: 1, w_whisk: 1, w_lasso: 1, w_salt: 1, w_pineapple: 1, w_seeds: 1, w_grease: 1, w_ketchup: 1,
    w_drone: 1, w_sentry: 1, w_sentrybot: 1, w_cutter: 1, w_jaw: 1, w_zap: 1, w_sprinkle: 1, w_microwave: 1, w_freeze: 1, w_haymaker: 1, w_skillet: 1 };
  // per-sound COOLDOWNS (s): asked again sooner, it is skipped            vs PB hit 35 ms, xp 35, pop 30, coin 50 ...
  var COOL = { hit: 0.035, crit: 0.09, bossHit: 0.035, pop: 0.03, gem: 0.035, coin: 0.05, heal: 0.1, bshot: 0.07, eshot: 0.05, eaim: 0.05,
    boom: 0.06, impact: 0.06, crash: 0.06, slam: 0.15, hurt: 0.1, land: 0.1, hop: 0.05, hop2: 0.05, slide: 0.2, whoosh: 0.08, whoosh2: 0.08,
    charge: 0.22, pot: 0.05, clank: 0.05, splat: 0.05, lob: 0.05, hiss: 0.1, step: 0.06, wade: 0.1, uiHover: 0.04, uiClick: 0.03,
    rollTick: 0.05, notify: 0.1, alert: 0.1, shrink: 0.06, cardSelect: 0.05, power: 0.15, equip: 0.1, telegraph: 0.1, horn: 0.3,
    whip: 0.05, poof: 0.05, loot0: 0.08, loot1: 0.08, loot2: 0.08 };
  // the constant sounds THIN OUT when they stack: x 1 / sqrt(n), n draining 3 a second   vs PB the move kit
  var DENSE = { pop: 1, gem: 1, bshot: 1, eshot: 1, eaim: 1, step: 1, splat: 1 };
  for (var kn in KIT) DENSE[kn] = 1;
  // big moments DIP the music: [depth, seconds]                         vs PB evolution 20% for 4.8 s, shiny 25% 2.2 s
  var DUCK = { evolve: [0.2, 3.5], revealBig: [0.25, 2.2], reveal: [0.5, 1.2], chestOpen: [0.55, 0.6], bossDie: [0.3, 2.0],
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
  function play(name, o) {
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
      var c = buf[n][0].getChannelData(0), lv = BANK[n].level * 1.2;
      list.push([n, +(at / SR).toFixed(2)]);
      for (var j = 0; j < c.length; j++) all[at + j] = c[j] * lv;
      at += c.length + gap;
    });
    var n2 = all.length, ab = new ArrayBuffer(44 + n2 * 2), v = new DataView(ab), k;
    function str(o2, s2) { for (k = 0; k < s2.length; k++) v.setUint8(o2 + k, s2.charCodeAt(k)); }
    str(0, 'RIFF'); v.setUint32(4, 36 + n2 * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n2 * 2, true);
    for (k = 0; k < n2; k++) v.setInt16(44 + k * 2, Math.max(-1, Math.min(1, all[k])) * 32767, true);
    var bin = '', u8 = new Uint8Array(ab);
    for (k = 0; k < u8.length; k += 8192) bin += String.fromCharCode.apply(null, u8.subarray(k, k + 8192));
    return { b64: btoa(bin), list: list };
  };
})();
