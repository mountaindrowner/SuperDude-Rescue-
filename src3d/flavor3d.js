// flavor3d.js - SNACK FLAVORS + COMBOS (v0.99.82, docs/POWERS.md "next" 1; Mark: "keep going").
// The method is PokéBonk's statuses + reactions; the flavors, combos, words and looks are ours.
//   SIZZLY burns (key 'spicy'; not called SPICY: that is the red-hot snack RANK) - STICKY slows - FROSTY chills, 3 = frozen solid - FIZZY tingles (little
//   stops) - CRUNCHY cracks (takes more)
// The right second flavor on a flavored snack sets off a COMBO:
//   frozen + crunchy   BRAIN FREEZE!  it shatters over everyone near it
//   sticky + fizzy     SUGAR RUSH!    sparks jump between all the sticky snacks
//   sizzly + frosty    STEAM!         a cloud that stops everyone near it
//   sizzly + sticky    CARAMEL!       hot goo spreads to everyone near it
//   sizzly + fizzy     FIZZ BOOM!     a burst that throws them back
//   sticky + frosty    ICE CREAM!     frozen at once
// run._fw = the weapon a hit comes from ('' = none: combos, big moves and items carry no flavor).
// Every number: PC.SNACK.FLAVOR3D (src/snack/tuning.js).
window.PC3 = window.PC3 || {};
(function () {
  var S = PC.SNACK, X = S.FLAVOR3D, U = 32, Run = PC3.Run.prototype, W = PC3.WEAPONS;
  if (!X) return;
  var FL = PC3.FLAVORS = {
    spicy:   { name: 'SIZZLY',  col: '#ff7a3c', rgb: [1, 0.42, 0.12], say: 'Snacks keep getting hurt' },
    sticky:  { name: 'STICKY',  col: '#ff8fcd', rgb: [1, 0.45, 0.8],  say: 'Snacks get slow' },
    frosty:  { name: 'FROSTY',  col: '#7fdcff', rgb: [0.5, 0.9, 1],   say: '3 chills freeze a snack' },
    fizzy:   { name: 'FIZZY',   col: '#ffe14d', rgb: [1, 0.92, 0.3],  say: 'Snacks stop and jitter' },
    crunchy: { name: 'CRUNCHY', col: '#d9b38a', rgb: [0.9, 0.72, 0.5], say: 'Snacks crack and get hurt more' },
  };
  var OF = PC3.FLAVOR_OF = {
    ketchup: 'spicy', espresso: 'spicy', microwave: 'spicy', grease: 'spicy', strike: 'spicy',
    grower: 'sticky', pudding: 'sticky', gumdrop: 'sticky', sprinkle: 'sticky', mines: 'sticky', seeds: 'sticky',
    freeze: 'frosty', fridge: 'frosty', straw: 'frosty', beam: 'frosty',
    resizer: 'fizzy', zap: 'fizzy', drone: 'fizzy', sentry: 'fizzy', vortex: 'fizzy',
    blaster: 'crunchy', popper: 'crunchy', jaw: 'crunchy', cutter: 'crunchy', whisk: 'crunchy', salt: 'crunchy', pineapple: 'crunchy', skillet: 'crunchy', pin: 'crunchy', lasso: 'crunchy',
  };
  var CB = PC3.COMBOS = {
    shatter:  { name: 'BRAIN FREEZE!', a: 'frosty', b: 'crunchy', col: '#9fe8ff', rate: 1.3 },
    sugar:    { name: 'SUGAR RUSH!',   a: 'sticky', b: 'fizzy',   col: '#ff8fe0', rate: 1.12 },
    steam:    { name: 'STEAM!',        a: 'spicy',  b: 'frosty',  col: '#eaf6ff', rate: 0.84 },
    caramel:  { name: 'CARAMEL!',      a: 'spicy',  b: 'sticky',  col: '#ffb04a', rate: 0.94 },
    boom:     { name: 'FIZZ BOOM!',    a: 'spicy',  b: 'fizzy',   col: '#ffd84a', rate: 0.75 },
    icecream: { name: 'ICE CREAM!',    a: 'sticky', b: 'frosty',  col: '#ffc7ec', rate: 1.5 },
  };
  function pair(f, g) { for (var k in CB) if ((CB[k].a === f && CB[k].b === g) || (CB[k].a === g && CB[k].b === f)) return k; return null; }
  PC3.comboOf = pair;
  function big(e) { return e.boss || e.mini || e.giant; }
  function lasts(R, e, sec) { return sec * (R.stats.durMult || 1) * (e.boss ? X.BOSS_TIME : big(e) ? X.BIG_TIME : 1); }
  function sfx(n, o) { if (PC3.SFX) PC3.SFX.play(n, o); }

  // ---- leaving a flavor --------------------------------------------------------------
  Run.flavorSet = function (e, f, dmg) {
    if (e.dead) return;
    e.fl = true;
    if (f === 'spicy') { e.hotT = Math.max(e.hotT || 0, lasts(this, e, X.SPICY)); e.hotD = Math.max(e.hotT > 0 ? e.hotD || 0 : 0, dmg * X.BURN); }
    else if (f === 'sticky') { e.gooT = Math.max(e.gooT || 0, lasts(this, e, X.STICKY)); e.slowT = Math.max(e.slowT || 0, e.gooT); }
    else if (f === 'frosty') {
      e.chill = (e.chillT > 0 ? e.chill || 0 : 0) + 1; e.chillT = lasts(this, e, X.FROSTY); e.slowT = Math.max(e.slowT || 0, Math.min(1.2, e.chillT));
      if (e.chill >= X.CHILLS) this.freezeSnack(e);
    }
    else if (f === 'fizzy') e.fizT = Math.max(e.fizT || 0, lasts(this, e, X.FIZZY));
    else e.crkT = Math.max(e.crkT || 0, lasts(this, e, X.CRUNCHY));
  };
  Run.freezeSnack = function (e) {
    e.chill = 0; e.chillT = 0;
    if (big(e)) { e.slowT = Math.max(e.slowT || 0, 1.5); e.frzT = 0; e.icyT = 1.2; return; }       // too big to freeze: it just slows (but it can still shatter a layer of ice)
    e.frzT = lasts(this, e, X.FREEZE); e.holdT = Math.max(e.holdT || 0, e.frzT); e.kx = e.ky = 0;
    this.gfx.glow.burst(e.x / U, e.hU * 0.5, -e.y / U, 0.5, e.hU * 1.5, 0.25, PC3.GLOW.star, PC3.COL.white);
  };
  // ---- every hit from a weapon passes here first: what it is worth on THIS snack --------
  Run.flavorHit = function (e, dmg) {
    var key = this._fw, f = OF[key], k = 1; if (!f) return dmg;
    if (e.frzT > 0) k *= X.FROZEN_X; if (e.crkT > 0) k *= X.CRACK_X;
    var c = null, icy = e.frzT > 0 || e.icyT > 0;
    if (!(e.cbT > this.t) && (this._cbN || 0) < X.PER_FRAME) {
      if (f === 'crunchy') { if (icy) c = 'shatter'; }
      else if (f === 'fizzy') c = e.gooT > 0 ? 'sugar' : e.hotT > 0 ? 'boom' : null;
      else if (f === 'sticky') c = e.fizT > 0 ? 'sugar' : e.hotT > 0 ? 'caramel' : e.chillT > 0 ? 'icecream' : null;
      else if (f === 'spicy') c = e.gooT > 0 ? 'caramel' : icy || e.chillT > 0 ? 'steam' : e.fizT > 0 ? 'boom' : null;
      else if (f === 'frosty') c = e.hotT > 0 ? 'steam' : e.gooT > 0 && !icy ? 'icecream' : null;
    }
    if (c) { k *= X.COMBO[c].x; this.combo(c, e, dmg); }
    var w = X.CHANCE[key] === undefined ? X.CHANCE_OTHER : X.CHANCE[key];
    if (Math.random() < w * (1 + (this.stats.flavP || 0))) this.flavorSet(e, f, dmg * k);
    return dmg * k;
  };
  // ---- the combos ------------------------------------------------------------------------
  Run.combo = function (c, e, dmg) {
    var C = X.COMBO[c], D = CB[c], self = this, x = e.x, y = e.y, gl = this.gfx.glow, n = 0, fw = this._fw, wc = this._wc;
    e.cbT = this.t + X.REST; this._cbN = (this._cbN || 0) + 1; this.combos = (this.combos || 0) + 1;
    this._fw = ''; this._wc = -9;                                                // what a combo does carries no flavor and never doubles
    function around(r, fn) { self.near(x, y, r, function (o) { if (o === e || o.dead) return; var dx = o.x - x, dy = o.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1; if (d < r + o.r) fn(o, dx / d, dy / d, d); }); }
    if (c === 'shatter') {
      e.frzT = e.icyT = 0; e.holdT = 0; e.chill = 0; e.chillT = 0;
      around(C.r, function (o, nx, ny) { self.hit(o, dmg * C.splash * C.x * 0.5, nx, ny); });
      for (n = 0; n < 9; n++) { var a = n / 9 * 6.283; this.sparks.push({ kind: 'crumb', X: x / U, Y: e.hU * 0.6, Z: -y / U, vx: Math.cos(a) * 6, vy: 3 + Math.random() * 3, vz: Math.sin(a) * 6, t: 0.5, sz: 1.3, col: [0.7, 1.3, 1.6] }); }
    } else if (c === 'sugar') {
      e.gooT = e.fizT = 0; this.jolts = this.jolts || [];
      var L = []; around(C.r, function (o, nx, ny, d) { L.push([o.gooT > 0 ? d - 1000 : d, o]); }); L.sort(function (p, q) { return p[0] - q[0]; });   // the sticky ones first
      for (n = 0; n < Math.min(C.n, L.length); n++) { var o = L[n][1]; if (!(o.gooT > 0) && n >= 3) break; this.jolts.push({ a: [x / U, e.hU * 0.6, -y / U], b: [o.x / U, o.hU * 0.6, -o.y / U], t: 0.28, s: Math.random() * 99 }); o.shockT = 0.3; o.gooT = 0; this.hit(o, dmg * C.splash, 0, 0); }
    } else if (c === 'steam') {
      e.hotT = e.chillT = e.frzT = e.icyT = 0; e.chill = 0;
      around(C.r, function (o) { if (!big(o)) o.holdT = Math.max(o.holdT || 0, C.stun); o.slowT = Math.max(o.slowT || 0, 1.5); });
      for (n = 0; n < (this._cbN > 1 ? 2 : 6); n++) { var b = Math.random() * 6.283, q = Math.random() * C.r / U; gl.burst(x / U + Math.cos(b) * q, 0.5 + Math.random() * 0.8, -y / U + Math.sin(b) * q, 0.8, 2.4, 0.6, PC3.GLOW.dot, [0.42, 0.48, 0.55]); }
    } else if (c === 'caramel') {
      around(C.r, function (o) { self.flavorSet(o, 'spicy', dmg); self.flavorSet(o, 'sticky', dmg); o.cbT = self.t + X.REST; });
    } else if (c === 'boom') {
      e.fizT = 0; around(C.r, function (o, nx, ny) { self.hit(o, dmg * C.splash * C.x, nx * 1.8, ny * 1.8); });
    } else { e.gooT = 0; this.freezeSnack(e); }
    this._fw = fw; this._wc = wc;
    var rgb = [parseInt(D.col.substr(1, 2), 16) / 255, parseInt(D.col.substr(3, 2), 16) / 255, parseInt(D.col.substr(5, 2), 16) / 255];
    gl.burst(x / U, 0.3, -y / U, 0.5, (C.r || 50) * 2 / U, 0.32, PC3.GLOW.ring, rgb); gl.burst(x / U, e.hU * 0.6, -y / U, 0.6, 2.4, 0.2, PC3.GLOW.star, rgb);
    sfx(c === 'shatter' ? 'shatter' : 'combo', { x: x, y: y, rate: D.rate, exact: true });
    this._cbS = this._cbS || {};
    if (!(this._cbS[c] > this.t)) { this._cbS[c] = this.t + X.SAY_GAP; this.hud.combo(x, y, e.hU + 0.7, D.name, D.col); }
    this.comboFound(c);
  };
  // the COMBO BOOK: each one you ever find is kept (and pays a little the first time)
  Run.comboFound = function (c) {
    var d; try { d = PC3.Rec.get(); } catch (e) { return; }
    d.combos = d.combos || {}; if (d.combos[c]) return;
    d.combos[c] = 1; try { PC3.Rec.save(); } catch (e2) {}
    var n = 0; for (var k in CB) if (d.combos[k]) n++;
    this.hud.toast('NEW COMBO: ' + CB[c].name.replace('!', '') + ' (' + n + ' OF 6)', CB[c].col); this.addGold(X.NEW_GOLD);
  };

  // ---- every frame -------------------------------------------------------------------------
  Run.flavorTick = function (dt) {
    this._cbN = 0;
    var L = this.enemies, i;
    for (i = L.length - 1; i >= 0; i--) if (L[i].fl && !L[i].dead) this.flavorStep(L[i], dt);
    if (this.boss && this.boss.fl && !this.boss.dead) this.flavorStep(this.boss, dt);
    if (this.jolts) for (i = this.jolts.length - 1; i >= 0; i--) if ((this.jolts[i].t -= dt) <= 0) this.jolts.splice(i, 1);
  };
  Run.flavorStep = function (e, dt) {
    if (e.gooT > 0) e.gooT -= dt; if (e.chillT > 0) e.chillT -= dt; if (e.frzT > 0) e.frzT -= dt; if (e.icyT > 0) e.icyT -= dt; if (e.crkT > 0) e.crkT -= dt;
    if (e.fizT > 0) {
      e.fizT -= dt; e.fzN = (e.fzN === undefined ? Math.random() * X.STUN_EVERY : e.fzN) - dt;
      if (e.fzN <= 0) { e.fzN = X.STUN_EVERY; if (!big(e)) e.holdT = Math.max(e.holdT || 0, X.STUN); e.shockT = Math.max(e.shockT || 0, 0.25); }
    }
    if (e.hotT > 0) {
      e.hotT -= dt; e.hotN = (e.hotN === undefined ? X.BURN_TICK : e.hotN) - dt;
      if (e.hotN <= 0) { e.hotN = X.BURN_TICK; this.sizzle(e, (e.hotD || 0) * X.BURN_TICK); }
    }
    if (!(e.gooT > 0 || e.chillT > 0 || e.frzT > 0 || e.icyT > 0 || e.fizT > 0 || e.hotT > 0 || e.crkT > 0)) { e.fl = false; e.hotD = 0; }
  };
  // burn damage: quiet (no pop, no push), but a boss's fair-fight rules still hold
  Run.sizzle = function (e, d) {
    if (!(d > 0) || e.dead || (e.boss && (e.phaseT > 0 || e.under))) return;
    this.dpsMark(e, d); if (e.fsec) d = this.fairDmg(e, d);
    e.hp -= d;
    if (Math.random() < 0.3) { if (!(e.nT > 0)) { e.nT = 0.1; e.nAcc = 0; e.nCrit = false; (this.numQ || (this.numQ = [])).push(e); } e.nAcc += d; e.nHot = true; }
    if (e.hp <= 0) { this.numFlush(e); this.kill(e); }
  };

  // ---- the look: what is on a snack shows on it ---------------------------------------------
  var TINT = { frz: [0.55, 1.05, 1.7], hot: [1.4, 0.78, 0.55], goo: [1.25, 0.75, 1.1], chill: [0.75, 1.0, 1.35], crk: [0.86, 0.76, 0.66] };
  Run.flavorTint = function (e) { return e.frzT > 0 ? TINT.frz : e.hotT > 0 ? TINT.hot : e.gooT > 0 ? TINT.goo : e.chillT > 0 ? TINT.chill : e.crkT > 0 ? TINT.crk : null; };
  Run.drawFlavors = function (t) {
    var G = this.gfx.glow, M = this.models, n = 0, L = this.enemies, i;
    var self = this, F = PC3.camFwd || { x: 0, z: 1 }, fl = Math.sqrt(F.x * F.x + F.z * F.z) || 1, fx = F.x / fl, fz = F.z / fl, rx = fz, rz = -fx;
    function one(e) {
      var X0 = e.x / U, Z0 = -e.y / U, h = e.hU, p = e.id * 1.7, w = e.r / U;
      if (Math.abs(e.x - self.px) > 640 || Math.abs(e.y - self.py) > 640) return; n++;
      // solid little bits in FRONT of the snack (a glow is lost in daylight, and inside the sprite)
      var XF = X0 - fx * (w + 0.25), ZF = Z0 - fz * (w + 0.25), k, q;
      if (e.hotT > 0) for (k = 0; k < 3; k++) {
        var fs = (0.34 + 0.12 * Math.sin(t * 14 + p + k * 2)) * (0.8 + h * 0.25), sx = (k - 1) * w * 0.85;
        M.draw('flame', XF + rx * sx, h * [0.12, 0.02, 0.2][k], ZF + rz * sx, t * 3 + k, 0, 0, [fs, fs * 1.7, fs], null);
        G.add(XF + rx * sx, h * 0.3, ZF + rz * sx, 0.8, PC3.GLOW.dot, [1, 0.5, 0.12], 0.45);
      }
      if (e.gooT > 0) for (k = 0; k < 4; k++) {
        q = (t * 0.7 + p + k * 0.27) % 1; var gx = (k - 1.5) * w * 0.55, gs = 1.5 * (0.6 + 0.4 * Math.sin(q * Math.PI));
        M.draw('spark', XF + rx * gx, h * 0.72 * (1 - q) + 0.05, ZF + rz * gx, p, 0, 0, [gs, gs * 1.7, gs], [1.5, 0.45, 1.1]);
      }
      if (e.frzT > 0 || e.icyT > 0) {
        M.draw('iceblock', X0, 0, Z0, p, 0, 0, [w * 2.9, h * 0.95, w * 2.9], null);
        if (Math.sin(t * 6 + p) > 0.2) G.add(XF + rx * w * 0.6 * Math.cos(p), h * 0.75, ZF + rz * w * 0.6 * Math.cos(p), 0.9, PC3.GLOW.star, PC3.COL.white, 1);
      } else if (e.chillT > 0) for (k = 0; k < 3; k++) {
        q = (t * 0.5 + p + k * 0.33) % 1; var cx = Math.sin(t * 2 + p + k * 2.1) * w;
        M.draw('spark', XF + rx * cx, h * (1 - q), ZF + rz * cx, t * 2 + k, t, 0, 1.1, [1.3, 1.8, 2.2]);
      }
      if (e.fizT > 0) { var f = Math.floor(t * 9 + p); for (k = 0; k < 2; k++) { var fk = f + k * 5; if (fk % 3) G.add(XF + rx * Math.sin(fk * 2.4) * w, h * (0.3 + (fk % 5) * 0.16), ZF + rz * Math.sin(fk * 2.4) * w, 0.85, PC3.GLOW.star, FL.fizzy.rgb, 1); } }
      if (e.crkT > 0) for (k = 0; k < 2; k++) {
        q = (t * 1.3 + p + k * 0.5) % 1; var bx = (k ? 1 : -1) * w * (0.4 + q * 0.8);
        M.draw('spark', XF + rx * bx, h * (0.55 + q * 0.5 - q * q * 1.0), ZF + rz * bx, t * 6, t * 5, 0, 1.2, [0.95, 0.7, 0.45]);
      }
    }
    for (i = 0; i < L.length && n < 70; i++) if (L[i].fl && !L[i].dead && !(L[i].spawnT > 0)) one(L[i]);
    if (this.boss && this.boss.fl && !this.boss.dead) one(this.boss);
    if (this.jolts) for (i = 0; i < this.jolts.length; i++) { var j = this.jolts[i]; this.boltLine(j.a, j.b, j.s + Math.floor(t * 15), 1, 0.09, j.col || FL.sticky.rgb, 1.0, 1); }
  };

  // ---- words for the cards ---------------------------------------------------------------------
  // the combos this weapon would make with what you hold
  Run.comboLine = function (key) {
    var f = OF[key], got = {}, L = [], FU = PC3.FUSIONS || {};
    this.weapons.forEach(function (w) { if (w.key === key) return; var c = pair(f, OF[w.key]) || (FU[w.key] && (pair(f, FU[w.key].fls[0]) || pair(f, FU[w.key].fls[1]))); if (c && !got[c]) { got[c] = 1; L.push(CB[c].name.replace('!', '')); } });
    return L.length ? 'Combo: ' + L.slice(0, 2).join(', ') : '';
  };
  PC3.combosFound = function () { var d = {}, n = 0; try { d = PC3.Rec.get().combos || {}; } catch (e) {} for (var k in CB) if (d[k]) n++; return n; };
  // the COMBO BOOK for the HOW TO PLAY page: the flavors, then the combos you have found (the rest stay a secret)
  PC3.comboBook = function () {
    var d = {}, h = '<div class="f-book"><div class="bt">FLAVORS AND COMBOS</div>', k;
    try { d = PC3.Rec.get().combos || {}; } catch (e) {}
    for (k in FL) h += '<div class="bf"><span class="fv" style="--fv:' + FL[k].col + '">' + FL[k].name + '</span> ' + FL[k].say + '</div>';
    h += '<div class="bs">Hit a flavored snack with the right second flavor to set off a COMBO. Found ' + PC3.combosFound() + ' of 6:</div>';
    for (k in CB) h += '<div class="bf">' + (d[k] ? '<span class="fv" style="--fv:' + FL[CB[k].a].col + '">' + (k === 'shatter' ? 'FROZEN' : FL[CB[k].a].name) + '</span> + <span class="fv" style="--fv:' + FL[CB[k].b].col + '">' + FL[CB[k].b].name + '</span> = <b>' + CB[k].name + '</b>' : '<i>? ? ? &nbsp; keep mixing!</i>') + '</div>';
    return h + '</div>';
  };
  if (W) for (var k in W) if (!OF[k]) OF[k] = 'crunchy';
})();
