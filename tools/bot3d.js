// bot3d.js - a measuring bot for Main Street 3D (tools/, from the PokéBonk critique).
// Steps the real run (R.update) directly with the render loop stopped.
// node bot3d.js <hero> <stage> <portalAtSec> <tier> <policy:smart|random>
// MORTAL=1: real HP (and real healing); the run ends when the hero goes down (v0.99.72 balance)
const { chromium } = require('playwright') ;
const hero = process.argv[2] || 'danny', stage = process.argv[3] || 'street';
const portalAt = +(process.argv[4] || 300), tier = +(process.argv[5] || 1), policy = process.argv[6] || 'smart';
const URL = 'http://localhost:' + (process.env.PORT || 8765) + '/play3d.html?dev=1&q=retro&autores=0';
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await browser.newPage({ viewport: { width: 480, height: 854 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
  await p.goto(URL);
  await p.waitForFunction(() => window.PC3 && PC3.front && PC3.front.screen, null, { timeout: 90000 });
  // TUNE='{"DIRECTOR3D":{"HP_K":0.7}}' overrides knobs in PC.SNACK for this run (balance sweeps)
  await p.evaluate(n => { window.__dare = n; }, +(process.env.DARE || 0));
  if (process.env.ENDLESS) await p.evaluate(() => { PC3.Rec.get().endless = true; });      // ENDLESS=1: the tour of every stage
  if (process.env.TUNE) await p.evaluate((tj) => { const T = JSON.parse(tj); for (const k in T) { if (T[k] && typeof T[k] === 'object' && !Array.isArray(T[k])) Object.assign(PC.SNACK[k], T[k]); else PC.SNACK[k] = T[k]; } }, process.env.TUNE);
  await p.evaluate(([h, s, t]) => { const d = PC3.Rec.get(); d.hero = h; d.stage = s; d.tier = t; const c = PC3.Rec.cur(s); c.tierOpen = 3; PC3.front.go(); }, [hero, stage, tier]);
  await p.waitForFunction(() => PC3.game && (PC3.game.state === 'intro' || PC3.game.state === 'play'), null, { timeout: 60000 });
  await p.waitForTimeout(800);
  await p.evaluate(([portalAt, policy, mortal, noUlt, noFuse]) => {
    const R = PC3.game, B = window.BOT = { hands: [], chests: [], minis: [], bosses: [], marks: [], dmgTaken: 0, dmgBoss: 0, hits: [], deaths: 0, stuck: 0, dmgLog: [], portalAt, policy, shrines: 0, paid: 0, lvT: [] };
    PC3.engine.stopRenderLoop();
    if (R.state === 'intro' && R.skipIntro) R.skipIntro();
    R.draw = function () {};
    R.hud.num = function () {};
    B.mortal = mortal;
    if (!mortal) { R.hp = R.maxHp = 1e9; }
    const hurt0 = R.hurt;
    R.hurt = function (d) { const before = this.hp; hurt0.call(this, d); const lost = before - this.hp; if (lost > 0) { B.dmgTaken += lost; B.dmgLog.push([this.t, lost, this.boss ? 1 : this.miniE ? 2 : 0]); if (this.boss || this.miniE) B.dmgBoss += lost; } if (!mortal) this.hp = 1e9; };
    const down0 = R.down;
    R.down = function () { B.deaths++; if (!mortal) { this.hp = 1e9; return; } if (this.revives > 0) return down0.call(this); B.diedAt = (this.runT || 0) + this.t; B.diedZone = this.stageI; B.diedLv = this.level; B.dead = true; };
    B.minHp = 1e9;
    const hit0 = R.hit;
    R.hit = function (e, dmg, nx, ny) { const h0 = e.hp; hit0.call(this, e, dmg, nx, ny); const d = Math.max(0, h0 - Math.max(0, e.hp)); B.hits.push([this.t, d, e.boss ? 1 : e.mini ? 2 : 0]); };
    const SPEC = { lens: ['resizer', 'blaster', 'freeze', 'sprinkle', 'cutter', 'jaw', 'ketchup', 'drone', 'sentry', 'espresso', 'sentrybot'],
      slowcooker: ['freeze', 'ketchup', 'grease', 'fridge', 'vortex', 'seeds', 'sentry', 'pineapple'] };
    function useless(c) {
      if (c.kind === 'p' && SPEC[c.key]) return !R.weapons.some(w => SPEC[c.key].indexOf(w.key) >= 0);
      if (c.kind === 'gold' || c.kind === 'heal') return true;
      return false;
    }
    function partner(k) { return R.weapons.some(w => { const rr = R.partnerOf(w.key); return rr && rr.requires === k && !w.evolved; }); }
    function score(c) {
      let s = 0;
      if (c.kind === 'w') s = 10 + (c.w === R.weapons[0] ? 2 : 0) - c.w.level * 0.2;
      else if (c.kind === 'nw') s = R.weapons.length < 3 ? 11 : 8;
      else if (c.kind === 'p') s = partner(c.key) ? 9 : ({ battery: 7.5, fan: 7, duplicator: 7.5, servo: 6, magnet: 5, leftovers: 4.5, coat: 4, shoes: 4, lens: 3, slowcooker: 3, hawkeye: 7, growth: 5.5, soup: 5, lunchbox: 5, peel: 4.5, juice: 4.5, clover: 4, greed: 2, spicy: 2 }[c.key] || 3);
      if (/^None/.test(c.note || '')) s -= 5;
      else if (c.kind === 'stat') s = { dmg: 8, cd: 7.5, area: 6, xp: 5, hp: 5, mag: 5, arm: 4, spd: 4 }[c.boost.id] || 3;
      if (c.m) s += c.m * 0.6;
      if (useless(c)) s -= 5;
      return s;
    }
    R.noTips = true;
    R.hud.dareWindow = function (ids, king, done) { const D = window.__dare || 0; (R._dares = R._dares || []).push([king ? 'king' : 'zone', ids.slice(0, D)]); done(ids.slice(0, D)); };      // DARE=0..3: how many it takes
    R.hud.cards = function (title, opts, cb) {
      if (/^LEVEL/.test(title)) {
        B.hands.push({ t: R.t, lv: R.level, n: opts.length, w: opts.filter(o => o.kind === 'w' || o.kind === 'nw').length, use: opts.filter(o => !useless(o)).length,
          fb: opts.some(o => o.kind === 'gold' || o.kind === 'heal'), rar: opts.map(o => o.rar ? o.rar.id : 'none'), kinds: opts.map(o => o.kind + ':' + o.key) });
      } else B.shrines++;
      let pick;
      if (B.policy === 'random') pick = opts[(Math.random() * opts.length) | 0];
      else pick = opts.slice().sort((a, b) => score(b) - score(a))[0];
      cb(pick);
    };
    R.hud.closeCards = function () {};
    R.hud.chestWindow = function (kind, pool, openFn, doneFn) { const res = openFn(); B.chests.push({ t: R.t, kind, n: res.got.length, got: res.got.map(g => g.rarName), gold: res.gold }); doneFn(); };
    // minibosses and bosses
    const kill0 = R.kill;
    R.kill = function (e) {
      if ((e.mini || e.boss) && !e.dead) { const m = B.minis.concat(B.bosses).filter(x => x.id === e.id)[0]; if (m) { m.dieT = R.t; m.lvEnd = R.level; } }
      kill0.call(this, e);
    };
    const add0 = R.addEnemy;
    R.addEnemy = function (def, x, y) { const e = add0.call(this, def, x, y); return e; };
    const sb0 = R.spawnBoss;
    R.spawnBoss = function (sup, king) { sb0.call(this, sup, king); const b = this.boss; if (b) B.bosses.push({ id: b.id, name: b.name, hp: b.maxHp, t: R.t, lv: R.level, king: !!king }); };
    const sm0 = R.spawnMini, sx0 = R.spawnMech;
    R.spawnMini = function () { sm0.call(this); const e = this.miniE; if (e && !B.minis.some(m => m.id === e.id)) B.minis.push({ id: e.id, name: e.name, hp: e.maxHp, t: R.t, lv: R.level }); };
    // movement brain
    B.head = Math.random() * 6.28; B.stuckT = 0; B.lastX = R.px; B.lastY = R.py; B.chkT = 0;
    B.dirTo = function (wx, wy) {   // world-px dir -> stick
      const F = PC3.camFwd, Rt = PC3.camRight, WX = wx, WZ = -wy;
      let mx = Rt.x * WX + Rt.z * WZ, my = F.x * WX + F.z * WZ; const l = Math.hypot(mx, my) || 1;
      PC3.botStick = { x: mx / l, y: my / l };
    };
    B.think = function (dt) {
      let ax = 0, ay = 0;
      // portal: a player heads for it at portalAt (stand-in for the walk: a teleport next to it)
      if (R.portal && !R.finalFight && R.t >= B.portalAt && !B.went) { B.went = true; B.portalT = R.t; }
      if (B.stI !== R.stageI) { B.stI = R.stageI; B.went = false; }
      if (R.portal && R.portal.next) { R.px = R.portal.x; R.py = R.portal.y; PC3.botStick = null; return; }
      if (B.went && R.portal && !R.finalFight) { R.px = R.portal.x; R.py = R.portal.y; PC3.botStick = null; return; }
      const tgtB = R.boss || R.miniE;
      R.enemies.forEach(e => { const dx = R.px - e.x, dy = R.py - e.y, d = Math.hypot(dx, dy) || 1; if (d < 170) { ax += dx / d * (170 - d) / 170 * 2.2; ay += dy / d * (170 - d) / 170 * 2.2; } });
      if (tgtB) { const dx = R.px - tgtB.x, dy = R.py - tgtB.y, d = Math.hypot(dx, dy) || 1; const want = 230; ax += dx / d * (want - d) / 80 + (-dy / d) * 0.9; ay += dy / d * (want - d) / 80 + (dx / d) * 0.9; }
      // the King's arena: circle him, turn in before the fence (it used to press into the fence and let him walk onto it)
      if (R.arena && R.boss) { const cx = R.px - R.arena.x, cy = R.py - R.arena.y, c = Math.hypot(cx, cy) || 1, dx = R.px - R.boss.x, dy = R.py - R.boss.y, d = Math.hypot(dx, dy) || 1, side = (B.orb = B.orb || 1); if (c > R.arena.R - 110) { ax -= cx / c * 2.6; ay -= cy / c * 2.6; } const n = d < 170 ? 2.6 : 1; ax += -dy / d * n * side; ay += dx / d * n * side; if (d < R.boss.r + 60 && R.alt < 0.2) PC3.input.slide = true; }
      // zones: step out
      (R.zones || []).forEach(z => { if (!z.noHit && R.inZone(z, R.px, R.py, 20)) { const dx = R.px - z.x, dy = R.py - z.y, d = Math.hypot(dx, dy) || 1; ax += dx / d * 3; ay += dy / d * 3; if (z.jump && z.T - z.t < 0.25) PC3.input.jump = true; } });
      // goals: dropped chests, affordable paid chests, gems
      let goal = null, gd = 1e9;
      R.chests.forEach(c => { const d = Math.hypot(c.x - R.px, c.y - R.py); if (d < 1200 && d < gd) { gd = d; goal = c; } });
      if (!goal) (R.paid || []).forEach(c => { if (c.used || R.gold < R.chestPrice) return; const d = Math.hypot(c.x - R.px, c.y - R.py); if (d < 900 && d < gd) { gd = d; goal = c; } });
      if (!goal) (R.shrines || []).forEach(s => { if (s.used || s.type !== 'charge') return; const d = Math.hypot(s.x - R.px, s.y - R.py); if (d < 700 && d < gd) { gd = d; goal = s; } });
      if (!goal) R.gems.forEach(g => { const d = Math.hypot(g.x - R.px, g.y - R.py); if (d < 600 && d < gd) { gd = d; goal = g; } });
      if (goal && gd > 6) { ax += (goal.x - R.px) / gd * 1.6; ay += (goal.y - R.py) / gd * 1.6; }
      else { B.head += (Math.random() - 0.5) * dt * 1.5; ax += Math.cos(B.head) * 0.8; ay += Math.sin(B.head) * 0.8; }
      // stuck?
      B.chkT += dt;
      if (B.chkT > 0.6 && !R.arena) { const mv = Math.hypot(R.px - B.lastX, R.py - B.lastY); if (mv < 15) { B.head = Math.random() * 6.28; B.stuckT = 1.0; B.stuck++; } B.lastX = R.px; B.lastY = R.py; B.chkT = 0; }
      if (B.stuckT > 0) { B.stuckT -= dt; ax = Math.cos(B.head); ay = Math.sin(B.head); if (Math.random() < 0.05) PC3.input.jump = true; }
      // local steering: of 16 headings, the free one closest to the wish
      const wl = Math.hypot(ax, ay) || 1, wa = Math.atan2(ay, ax);
      let best = null, bs = -9;
      for (let k = 0; k < 16; k++) { const a = wa + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8; const ok = R.validSpot(R.px + Math.cos(a) * 34, R.py + Math.sin(a) * 34, 13) && R.validSpot(R.px + Math.cos(a) * 70, R.py + Math.sin(a) * 70, 13); if (ok) { const sc = Math.cos(a - wa); if (sc > bs) { bs = sc; best = a; } } }
      if (best === null) best = wa;
      B.dirTo(Math.cos(best), Math.sin(best));
    };
    B.marksAt = [30, 60, 120, 180, 210, 240, 300, 360, 420];
    B.step = function (n) {
      const dt = 1 / 30;
      for (let i = 0; i < n; i++) {
        if (R.state === 'over' || B.dead) return 'over';
        if (B.mortal && R.hp < B.minHp) B.minHp = R.hp;
        if (R.t > 470 && !R.finalFight) return 'over';
        if (R.state === 'play') B.think(dt);
        // v0.99.83 THE BLENDER: fuses the best pair a few seconds after one is ready (NOFUSE=1 turns it off)
        if (R.fusePairs && !B.fz) { B.fz = []; R.openBlender = function () { return false; }; }
        if (B.fz && !B.noFuse && R.state === 'play' && i % 20 === 0 && R.blender && !R.blender.used) { const P = R.fusePairs(); if (P.length) { B.fzT = (B.fzT || 0) + 1; if (B.fzT > 6) { B.fzT = 0; const st = P[0].a.key + P[0].a.level + '+' + P[0].b.key + P[0].b.level, w = R.fuse(P[0]); R.blender.used = true; B.fz.push([Math.round((R.runT || 0) + R.t), w.title + ' *' + w.star, st]); } } }
        // v0.99.81 the BIG MOVE: used when full and there is something worth it (NOULT=1 turns it off)
        if (R.castUlt && !B.noUlt && R.ult >= 1 && !R.ultA && i % 10 === 0) { let nr = 0; R.enemies.forEach(e => { if (Math.hypot(e.x - R.px, e.y - R.py) < 260) nr++; }); if (nr >= 14 || R.boss || R.miniE || R.hp < R.maxHp * 0.4) { const k0 = R.kills, sup = R.ult >= 2; if (R.castUlt()) (B.ults = B.ults || []).push([Math.round((R.runT || 0) + R.t), sup ? 1 : 0, nr]); } }
        R.update(dt);
        if (i % 6 === 0 && PC3.city) PC3.city.update(R.px, R.py, false);
        const T = (R.runT || 0) + R.t;
        while (B.marksAt.length && T >= B.marksAt[0]) { const m = B.marksAt.shift(); B.marks.push({ at: m, lv: R.level, kills: R.kills, gold: R.gold, live: R.enemies.length, w: R.weapons.map(w => w.key + w.level + (w.evolved ? '*' + (w.star || '') : '')).join(' '), p: R.passiveOrder.map(k => k + R.passives[k]).join(' '), items: Object.keys(R.items).length }); }
        if (B.lvLast !== R.level) { B.lvLast = R.level; B.lvT.push([Math.round(T * 10) / 10, R.level]); }
      }
      return R.state + ' t=' + R.t.toFixed(1) + ' lv=' + R.level + ' live=' + R.enemies.length;
    };
    window.BOT.noUlt = noUlt; window.BOT.noFuse = noFuse;
  }, [portalAt, policy, !!process.env.MORTAL, !!process.env.NOULT, !!process.env.NOFUSE]);
  const t0 = Date.now();
  let st = '';
  for (let k = 0; k < 400; k++) {
    st = await p.evaluate(() => BOT.step(300));
    if (k % 4 === 0) console.error('[' + Math.round((Date.now() - t0) / 1000) + 's] ' + st);
    if (st === 'over') break;
  }
  const out = await p.evaluate(() => {
    const B = BOT, R = PC3.game;
    // DPS: all damage per 10 s window, and boss-only
    const dps = {}; B.hits.forEach(h => { const k = Math.floor(h[0] / 30) * 30; dps[k] = (dps[k] || 0) + h[1]; });
    for (const k in dps) dps[k] = Math.round(dps[k] / 30);
    const bdmg = {}; B.hits.forEach(h => { if (h[2]) { const k = (h[2] === 1 ? 'b' : 'm') + (Math.floor(h[0] / 30) * 30); bdmg[k] = (bdmg[k] || 0) + h[1]; } });
    for (const k in bdmg) bdmg[k] = Math.round(bdmg[k] / 30);
    return { fuses: B.fz || [], combos: R.combos || 0, ults: B.ults || [], marks: B.marks, hands: B.hands, chests: B.chests, minis: B.minis, bosses: B.bosses, dmgTaken: Math.round(B.dmgTaken), dmgBoss: Math.round(B.dmgBoss),
      dps30: dps, bossDps30: bdmg, minisAll: B.minis, dmgLog: B.dmgLog, maxHpEnd: (PC.PLAYER.HP + (R.stats.bonusHp||0)), armor: R.stats.armor, regen: R.stats.regen, stuck: B.stuck, shrines: B.shrines, portalT: B.portalT, final: { t: R.t, runT: R.runT, level: R.level, kills: R.kills, gold: R.gold, state: R.state, won: R.won, finalFight: R.finalFight, stageI: R.stageI,
      w: R.weapons.map(w => w.key + w.level + (w.evolved ? '*' + (w.star || '') : '')).join(' '), p: R.passiveOrder.map(k => k + R.passives[k]).join(' '), items: R.itemOrder.map(k => k + R.items[k]).join(' ') }, lvT: B.lvT };
  });
  Object.assign(out, await p.evaluate(() => ({ mortal: BOT.mortal, diedAt: BOT.diedAt || null, diedZone: BOT.diedZone, diedLv: BOT.diedLv, minHp: Math.round(BOT.minHp), won: PC3.game.won })));
  out.errs = errs.slice(0, 5);
  out.args = { hero, stage, portalAt, tier, policy };
  const fs = require('fs');
  const fn = (process.env.OUT_DIR || require('os').tmpdir()) + '/run_' + hero + '_' + stage + '_' + portalAt + '_' + tier + '_' + policy + '_' + Date.now() % 100000 + '.json';
  fs.writeFileSync(fn, JSON.stringify(out, null, 1));
  console.log(fn);
  await browser.close();
})();
