// sound3d.js - MAIN STREET 3D's own MUSIC + extra SFX (v0.99.0, Mark's
// Megabonk notes: "driving rock / synth, drums, Castlevania-like energy" and
// "lots of sound on everything"). All synthesized live with WebAudio on the
// shared context + volumes (PC.audio.context / musicBus / sfxBus), so it
// costs no downloads. An ORIGINAL score: A-minor city theme, D-minor boss
// theme; drums, bass, distorted power chords and a lead melody that layer
// in with the action (intensity 0-2), speed up for the final swarm, and
// sag + muffle at low health. SETTINGS > MUSIC: ROCK SYNTH or CLASSIC
// TRACKS (Mark's own soundtrack), saved as pc3d.music.
window.PC3 = window.PC3 || {};
(function () {
  var ctx = null, bus = null, sfxBus = null, mGain = null, mLow = null, dist = null, echo = null, noiseBuf = null;
  function A() {
    if (ctx) return true;
    if (!PC.audio || !PC.audio.context) return false;
    ctx = PC.audio.context();
    if (!ctx) return false;
    bus = PC.audio.musicBus(); sfxBus = PC.audio.sfxBus();
    mGain = ctx.createGain(); mGain.gain.value = 2.2;            // the synth score is quieter than the mp3s at the same slider
    mLow = ctx.createBiquadFilter(); mLow.type = 'lowpass'; mLow.frequency.value = 18000;
    mGain.connect(mLow); mLow.connect(bus);
    // guitar distortion
    dist = ctx.createWaveShaper();
    var n = 1024, curve = new Float32Array(n);
    for (var i = 0; i < n; i++) { var x = i / (n - 1) * 2 - 1; curve[i] = Math.tanh(x * 6) * 0.8; }
    dist.curve = curve; dist.oversample = '2x';
    var gl = ctx.createBiquadFilter(); gl.type = 'lowpass'; gl.frequency.value = 2600;
    var gg = ctx.createGain(); gg.gain.value = 0.5;
    dist.connect(gl); gl.connect(gg); gg.connect(mGain);
    // a short echo for the lead
    echo = ctx.createDelay(0.6); echo.delayTime.value = 0.3;
    var fb = ctx.createGain(), ew = ctx.createGain(); fb.gain.value = 0.28; ew.gain.value = 0.25;
    echo.connect(fb); fb.connect(echo); echo.connect(ew); ew.connect(mGain);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
    return true;
  }
  function midi(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  // ---- instruments (scheduled at time t) ------------------------------------
  function env(g, t, peak, dur, att) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + (att || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function osc(type, f, t, dur, peak, dest, f1, att, det) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6);
    if (det) o.detune.value = det;
    env(g, t, peak, dur, att);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function hiss(t, dur, peak, type, freq, dest, q) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; if (q) f.Q.value = q;
    env(g, t, peak, dur, 0.002);
    s.connect(f); f.connect(g); g.connect(dest);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  var I = {
    kick: function (t) { osc('sine', 150, t, 0.24, 0.95, mGain, 42); },
    snare: function (t) { hiss(t, 0.17, 0.5, 'bandpass', 1900, mGain, 0.8); osc('triangle', 200, t, 0.1, 0.25, mGain, 150); },
    hat: function (t, open) { hiss(t, open ? 0.14 : 0.035, open ? 0.12 : 0.09, 'highpass', 7500, mGain); },
    crash: function (t) { hiss(t, 1.1, 0.16, 'highpass', 5200, mGain); },
    bass: function (t, f, dur) {
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 650; lp.connect(mGain);
      osc('sawtooth', f, t, dur, 0.26, lp); osc('square', f / 2, t, dur, 0.12, lp);
    },
    chord: function (t, f, dur, mute) {
      var g = ctx.createGain(); g.gain.value = mute ? 0.55 : 1; g.connect(dist);
      [1, 1.5, 2].forEach(function (m, i) { osc('sawtooth', f * m, t, dur, 0.22, g, 0, 0.003, (i - 1) * 7); });
    },
    lead: function (t, f, dur) {
      var g = ctx.createGain(); g.gain.value = 1; g.connect(mGain); g.connect(echo);
      osc('square', f, t, dur, 0.07, g, 0, 0.01, 5); osc('sawtooth', f, t, dur, 0.05, g, 0, 0.01, -6);
    },
  };

  // ---- the score (original): chord roots per bar (midi), chord kinds, lead in 8ths ----
  // lead values = semitones above the key's lead root; null = hold, -1 = rest
  var SONGS = {
    city: { bpm: 152, lead: 69, roots: [45, 41, 43, 40, 45, 41, 43, 40],
      melody: [
        [12, null, 7, 12, 15, 14, 12, 7], [8, null, 12, 15, 17, null, 15, 12],
        [10, null, 14, 17, 19, null, 17, 14], [14, 11, 7, 11, 14, null, 19, null],
        [19, null, 15, 12, 19, 20, 19, 15], [17, null, 20, 24, 20, 17, 15, 12],
        [14, 15, 17, 19, 22, null, 19, 17], [23, null, 19, -1, 14, 11, 7, -1]] },
    // ADVENTURE PARK (v0.99.3): brighter, G major, a skipping bounce
    park: { bpm: 144, lead: 67, roots: [43, 36, 38, 40, 43, 36, 38, 38],
      melody: [
        [12, null, 16, 19, 16, 14, 12, -1], [9, null, 12, 16, 17, null, 16, 12],
        [14, null, 11, 14, 18, null, 16, 14], [16, 14, 12, 11, 12, null, 7, -1],
        [19, null, 21, 19, 16, 14, 16, 19], [21, null, 24, 21, 17, 16, 12, 9],
        [14, 16, 18, 19, 21, null, 18, 14], [19, null, 18, -1, 14, 11, 7, null]] },
    // SWEET SUBURBS (v0.99.6): a sugary bounce in F major
    suburb: { bpm: 140, lead: 65, roots: [41, 46, 48, 41, 38, 46, 48, 48],
      melody: [
        [12, 14, 16, 19, 16, null, 14, 12], [10, null, 14, 17, 21, null, 19, 17],
        [16, null, 19, 22, 19, 16, 14, -1], [12, null, 16, 12, 9, null, 7, -1],
        [21, null, 19, 17, 16, 14, 12, 14], [17, null, 22, 21, 19, null, 17, 14],
        [16, 17, 19, 21, 22, null, 19, 16], [17, null, 16, -1, 12, 7, 12, null]] },
    // SUPER DUDE LABS (v0.99.7): a bleepy lab arpeggio in E minor
    labs: { bpm: 148, lead: 64, roots: [40, 36, 38, 35, 40, 36, 43, 35],
      melody: [
        [0, 7, 12, 7, 15, null, 12, 7], [0, 8, 12, 15, 17, null, 15, 12],
        [2, 9, 14, 9, 17, null, 14, 10], [11, null, 14, 15, 14, 11, 7, -1],
        [12, null, 15, 19, 22, 19, 15, 12], [20, null, 19, 17, 15, null, 12, 8],
        [19, 17, 15, 14, 15, null, 19, 22], [23, null, 19, -1, 15, 11, 7, null]] },
    // THE UNDERGROUND (v0.99.8): a sneaky, bouncy cave tune in D minor
    under: { bpm: 136, lead: 62, roots: [38, 34, 36, 33, 38, 41, 36, 33],
      melody: [
        [12, null, 15, null, 12, 10, 12, -1], [10, null, 13, 15, 17, null, 15, 13],
        [7, 10, 12, null, 15, 12, 10, -1], [9, null, 13, 16, 13, null, 9, -1],
        [17, null, 15, 13, 12, null, 15, 17], [20, null, 17, 15, 13, 12, 10, 8],
        [12, 13, 15, 17, 19, null, 17, 15], [21, null, 16, -1, 13, 9, 14, null]] },
    // SNOW CONE PEAK (v1.1.0): a bright, skating tune in G major, with little bell runs
    peak: { bpm: 144, lead: 67, roots: [43, 47, 48, 50, 40, 48, 45, 50],
      melody: [
        [12, null, 16, 19, 24, null, 19, 16], [11, 14, 19, null, 23, 19, 14, -1],
        [17, null, 21, 24, 21, 17, 12, null], [14, 18, 21, null, 26, 24, 21, -1],
        [16, 19, 21, 23, 24, null, 21, 19], [24, null, 21, 19, 17, null, 16, 14],
        [12, 14, 16, 17, 21, null, 19, 17], [18, null, 21, -1, 26, 21, 19, null]] },
    boss: { bpm: 166, lead: 62, roots: [38, 34, 36, 33, 38, 34, 31, 33],
      melody: [
        [12, null, null, 10, 12, 15, 13, 12], [10, null, 8, 10, 13, null, 10, 8],
        [7, null, 10, 12, 15, null, 12, 10], [13, null, 12, 11, 9, null, 7, -1],
        [12, 15, 17, 15, 12, 15, 17, 20], [22, null, 20, 17, 15, null, 13, 12],
        [10, 12, 13, 15, 17, null, 15, 13], [16, null, 13, -1, 9, 13, 16, null]] },
  };

  var M = PC3.music = {
    mode: null, intensity: 0, rate: 1, step: 0, next: 0, timer: null, speed: 1,
    play: function (set) {
      if (!A()) return;
      var mode = set === 'boss' ? 'boss' : (set === 'results' || set === 'gameover') ? 'off' : PC3.stageId === 'park' ? 'park' : PC3.stageId === 'suburbs' ? 'suburb' : PC3.stageId === 'labs' ? 'labs' : PC3.stageId === 'under' ? 'under' : PC3.stageId === 'peak' ? 'peak' : 'city';
      if (mode === 'off') { this.stop(); return; }
      if (this.mode === mode && this.timer) return;
      var was = !!this.timer;
      this.mode = mode; this.step = 0;
      this.next = ctx.currentTime + (was ? 0.05 : 0.12);
      if (!was) I.crash(this.next);
      if (!this.timer) { var self = this; this.timer = setInterval(function () { self.tick(); }, 25); }
    },
    stop: function () { if (this.timer) { clearInterval(this.timer); this.timer = null; } this.mode = null; },
    setRate: function (r) {
      this.rate = Math.max(0.6, Math.min(1.2, r));
      if (mLow) mLow.frequency.setTargetAtTime(this.rate < 0.95 ? 900 + (this.rate - 0.6) * 4000 : 18000, ctx.currentTime, 0.2);
    },
    tick: function () {
      if (!ctx || ctx.state !== 'running') return;
      var S = SONGS[this.mode] || SONGS.city;
      var spb = 60 / (S.bpm * this.speed * this.rate) / 4;          // seconds per 16th
      if (this.next < ctx.currentTime - 0.2) this.next = ctx.currentTime + 0.02;   // after a pause: no burst
      while (this.next < ctx.currentTime + 0.12) { this.play16(S, this.step, this.next, spb); this.next += spb; this.step++; }
    },
    play16: function (S, st, t, spb) {
      var s16 = st % 16, bar = Math.floor(st / 16) % 8, inten = this.intensity, boss = this.mode === 'boss';
      var pr = this.rate, root = midi(S.roots[bar]) * pr;
      // drums
      var kicks = inten >= 2 || boss ? [0, 3, 6, 8, 10, 14] : inten >= 1 ? [0, 6, 8, 11] : [0, 8];
      if (kicks.indexOf(s16) >= 0) I.kick(t);
      if (inten >= 1 && (s16 === 4 || s16 === 12)) I.snare(t);
      if (inten >= 2 && s16 === 15 && bar % 2) I.snare(t);
      if (inten >= 1 || s16 % 2 === 0) I.hat(t, s16 === 14 && inten >= 1);
      if (s16 === 0 && bar % 4 === 0 && inten >= 1) I.crash(t);
      // bass: driving 8ths (16ths in battle), the octave on the off-beats
      if (s16 % 2 === 0 || inten >= 2 || boss) I.bass(t, (s16 === 6 || s16 === 14) ? root * 2 : root, spb * (inten >= 2 || boss ? 0.9 : 1.8));
      // power chords: palm-muted chugs, open hits on the 1 and the "and of 2"
      if (inten >= 1 || boss) {
        if (s16 === 0 || s16 === 6) I.chord(t, root * 2, spb * 5, false);
        else if (s16 % 2 === 0 || boss) I.chord(t, root * 2, spb * 0.8, true);
      }
      // the lead melody (8ths), only when the action is up
      if ((inten >= 2 || boss) && s16 % 2 === 0) {
        var row = S.melody[bar], i8 = s16 / 2, v = row[i8];
        if (v !== null && v !== -1) {
          var len = 1;
          while (i8 + len < 8 && row[i8 + len] === null) len++;
          I.lead(t, midi(S.lead + v + (this.speed > 1.01 ? 12 : 0)) * pr, spb * 2 * len * 0.92);
        }
      }
    },
    // per frame from main3d: intensity from what is happening
    follow: function (R) {
      if (!this.timer || !R) return;
      var inten = 0;
      if (R.state === 'title') inten = 0;
      else if (R.overtime || R.swarmEv || R.miniE || R.boss || R.enemies.length > 130) inten = 2;
      else if (R.enemies.length > 45 || R.t > 60) inten = 1;
      this.intensity = inten;
      this.speed = R.overtime ? 1.08 : 1;
    },
  };

  // dev (?dev=1): render the score offline to a WAV (base64) to listen to it
  // outside the game. plan = [[atSec, intensity, mode, speed], ...]
  M.demo = function (sec, plan) {
    if (!PC3.DEV) return null;
    var live = [ctx, bus, mGain, mLow, dist, echo, noiseBuf], sr = 32000;
    var off = new OfflineAudioContext(1, Math.ceil(sr * sec), sr);
    ctx = null; PC.audio = PC.audio || {};
    var keep = { context: PC.audio.context, musicBus: PC.audio.musicBus, sfxBus: PC.audio.sfxBus };
    var g = off.createGain(); g.gain.value = 0.35; g.connect(off.destination);
    PC.audio.context = function () { return off; }; PC.audio.musicBus = function () { return g; }; PC.audio.sfxBus = function () { return g; };
    A();
    var self = this, t = 0.05, step = 0, oldMode = this.mode, oldI = this.intensity, oldS = this.speed, oldR = this.rate;
    this.rate = 1;
    while (t < sec - 0.5) {
      for (var i = 0; i < plan.length; i++) if (t >= plan[i][0]) { this.intensity = plan[i][1]; this.mode = plan[i][2]; this.speed = plan[i][3] || 1; }
      var S = SONGS[this.mode] || SONGS.city, spb = 60 / (S.bpm * this.speed) / 4;
      this.play16(S, step, t, spb); t += spb; step++;
    }
    return off.startRendering().then(function (buf) {
      ctx = live[0]; bus = live[1]; mGain = live[2]; mLow = live[3]; dist = live[4]; echo = live[5]; noiseBuf = live[6];
      PC.audio.context = keep.context; PC.audio.musicBus = keep.musicBus; PC.audio.sfxBus = keep.sfxBus;
      self.mode = oldMode; self.intensity = oldI; self.speed = oldS; self.rate = oldR;
      var d = buf.getChannelData(0), n = d.length, ab = new ArrayBuffer(44 + n * 2), v = new DataView(ab), k;
      function str(o, s2) { for (k = 0; k < s2.length; k++) v.setUint8(o + k, s2.charCodeAt(k)); }
      str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
      var peak = 0; for (k = 0; k < n; k++) peak = Math.max(peak, Math.abs(d[k]));
      var gain = peak > 0.95 ? 0.95 / peak : 1;
      for (k = 0; k < n; k++) v.setInt16(44 + k * 2, Math.max(-1, Math.min(1, d[k] * gain)) * 32767, true);
      var bin = '', u8 = new Uint8Array(ab);
      for (k = 0; k < u8.length; k += 8192) bin += String.fromCharCode.apply(null, u8.subarray(k, k + 8192));
      return { b64: btoa(bin), peak: peak };
    });
  };

  // ---- extra SFX (stereo-panned by where it happens on screen) -------------
  var vox = 0, lastHit = 0;
  function pan(x, y) {
    if (x === undefined || !PC3.game) return 0;
    var R = PC3.game, dx = (x - R.px) / 32, dz = -(y - R.py) / 32;
    return Math.max(-0.8, Math.min(0.8, (dx * PC3.camRight.x + dz * PC3.camRight.z) / 10));
  }
  function out(p) {
    if (!ctx.createStereoPanner || !p) return sfxBus;
    var sp = ctx.createStereoPanner(); sp.pan.value = p; sp.connect(sfxBus); return sp;
  }
  function voice(fn) {
    if (!A() || ctx.state !== 'running' || vox > 14) return;
    vox++; setTimeout(function () { vox--; }, 400);
    fn(ctx.currentTime);
  }
  PC3.sfx = {
    hop: function () { voice(function (t) { osc('square', 300, t, 0.09, 0.08, sfxBus, 720); }); },
    hop2: function () { voice(function (t) { osc('square', 520, t, 0.1, 0.08, sfxBus, 1250); hiss(t, 0.14, 0.06, 'bandpass', 2600, sfxBus, 1); }); },
    gem: function () {
      var R = PC3.game, now = R ? R.t : 0;
      this._streak = now - (this._gemT || -9) < 0.45 ? Math.min(24, (this._streak || 0) + 1) : 0;
      this._gemT = now;
      var f = 1175 * Math.pow(2, this._streak / 24);
      voice(function (t) { osc('sine', f, t, 0.08, 0.1, sfxBus, f * 1.33); osc('triangle', f * 2, t, 0.05, 0.03, sfxBus); });
    },
    pot: function (x, y) { voice(function (t) { var o = out(pan(x, y)); hiss(t, 0.09, 0.22, 'highpass', 3200, o); osc('triangle', 900, t, 0.12, 0.12, o, 300); osc('square', 1600, t + 0.04, 0.03, 0.05, o); }); },
    pay: function () { voice(function (t) { for (var i = 0; i < 5; i++) osc('square', 988 * Math.pow(1.12, i), t + i * 0.05, 0.07, 0.07, sfxBus, 1319 * Math.pow(1.12, i)); }); },
    charge: function (p) { voice(function (t) { osc('sine', 330 + p * 660, t, 0.09, 0.07, sfxBus); }); },
    shrine: function () { voice(function (t) { [523, 659, 784, 1047].forEach(function (f, i) { osc('triangle', f, t + i * 0.07, 0.35, 0.1, sfxBus); }); }); },
    challenge: function () { voice(function (t) { osc('sawtooth', 110, t, 0.7, 0.16, sfxBus, 55); osc('sawtooth', 116, t, 0.7, 0.1, sfxBus, 58); hiss(t, 0.6, 0.1, 'lowpass', 600, sfxBus); }); },
    portal: function () { voice(function (t) { osc('sine', 220, t, 1.2, 0.14, sfxBus, 880, 0.2); osc('triangle', 330, t + 0.1, 1.1, 0.08, sfxBus, 1320, 0.2); hiss(t, 1.2, 0.05, 'bandpass', 3000, sfxBus, 3); }); },
    whoosh: function () { voice(function (t) { var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(5000, t + 0.5); env(g, t, 0.25, 0.6, 0.15); s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t); s.stop(t + 0.65); }); },
    horn: function () { voice(function (t) { [45, 40].forEach(function (m, i) { var f = midi(m); osc('sawtooth', f, t + i * 0.32, 0.5, 0.16, sfxBus); osc('sawtooth', f * 1.5, t + i * 0.32, 0.5, 0.09, sfxBus); }); }); },
    stage: function () { voice(function (t) { [523, 659, 784, 1047, 1319].forEach(function (f, i) { osc('square', f, t + i * 0.09, 0.3, 0.07, sfxBus); osc('triangle', f / 2, t + i * 0.09, 0.3, 0.07, sfxBus); }); }); },
    heart: function () { voice(function (t) { osc('sine', 70, t, 0.12, 0.3, sfxBus, 45); osc('sine', 62, t + 0.17, 0.12, 0.22, sfxBus, 40); }); },
    hit: function (x, y) {
      var now = PC3.now || 0;
      if (now - lastHit < 0.05) return;
      lastHit = now;
      voice(function (t) { var o = out(pan(x, y)); hiss(t, 0.035, 0.08, 'bandpass', 2200 + Math.random() * 800, o, 2); osc('square', 420 + Math.random() * 120, t, 0.03, 0.025, o, 200); });
    },
  };

  // MUSIC STYLE setting
  PC3.musicStyle = function () { var v = null; try { v = localStorage.getItem('pc3d.music'); } catch (e) {} return v === 'classic' ? 'classic' : 'rock'; };
  PC3.setMusicStyle = function (v) { try { localStorage.setItem('pc3d.music', v); } catch (e) {} };
  // v1.0.9 THE SOUND KEY (the pause screen): ON > NO MUSIC > OFF > ON. Your own volumes come back when it is ON again
  // ('pc3d.vol' = what they were; the sliders in SETTINGS are the same two numbers).
  PC3.soundMode = function () { var v = PC.audio.getVols(), m = v.music > 0.004, s = v.sfx > 0.004; return m && s ? 'on' : s ? 'nomusic' : m ? 'music' : 'off'; };
  PC3.soundLabel = function () { return 'SOUND: ' + { on: 'ON', nomusic: 'NO MUSIC', music: 'MUSIC ONLY', off: 'OFF' }[PC3.soundMode()]; };
  PC3.soundFlip = function () {
    var A = PC.audio, v = A.getVols(), at = PC3.soundMode(), K = null;
    try { K = JSON.parse(localStorage.getItem('pc3d.vol') || 'null'); } catch (e) {}
    K = K && typeof K === 'object' ? K : {};
    if (v.music > 0.004) K.m = v.music; if (v.sfx > 0.004) K.s = v.sfx;
    try { localStorage.setItem('pc3d.vol', JSON.stringify(K)); } catch (e2) {}
    if (at === 'on') A.setMusicVol(0);
    else if (at === 'nomusic') A.setSfxVol(0);
    else { A.setMusicVol(K.m > 0.004 ? Math.min(1, K.m) : 0.1); A.setSfxVol(K.s > 0.004 ? Math.min(1, K.s) : 0.85); }
    return PC3.soundMode();
  };
  // route the game's music calls: ROCK SYNTH (this file) or CLASSIC (the mp3 sets)
  PC3.installMusic = function () {
    if (!PC.audio || PC.audio._pc3) return;
    var A0 = PC.audio, start0 = A0.startMusic, stop0 = A0.stopMusic, rate0 = A0.setMusicRate;
    A0._pc3 = true;
    A0.startMusic = function (set) {
      M.want = set || M.want || 'city';
      if (PC3.musicStyle() === 'rock') { stop0.call(A0); M.play(M.want); }
      else { M.stop(); start0.call(A0, M.want); }
    };
    A0.stopMusic = function () { M.stop(); stop0.call(A0); };
    A0.setMusicRate = function (r) { if (PC3.musicStyle() === 'rock') M.setRate(r); else rate0.call(A0, r); };
  };
})();
