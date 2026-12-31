// press3d.js - the itch page's pictures, taken from the real 3D game (v1.0). Never dev mode: no fps text on them.
//   node tools/press3d.js <outdir> <scene> [port]          one scene -> <scene>_0.png, _1.png ... (1920 x 1080: 1280 x 720 at 1.5x)
//   GIF=1 node tools/press3d.js <outdir> <scene>           90 frames, 15 a second -> <outdir>/gif_<scene>/000.png ...
// Needs the repo served (python3 -m http.server 8765). A scene = stage, hero, a build, a time of the zone, what happens.
const { chromium } = require('playwright'), fs = require('fs');
const [, , OUT, NAME, PORT] = process.argv, GIF = !!process.env.GIF;
const SC = {
  swarm:   { stage: 'street', hero: 'danny', lv: 14, w: { resizer: 5, sprinkle: 4, popper: 3, ketchup: 3, pin: 3 }, t: 60, warm: 0.9, crowd: 60, shots: 5 },
  jungle:  { stage: 'jungle', hero: 'mark', lv: 12, w: { grower: 7, drone: 4, straw: 4, pin: 3, sprinkle: 3 }, t: 60, warm: 1.2, crowd: 60, shots: 5 },
  park:    { stage: 'park', hero: 'kevin', lv: 21, w: { strike: 7, sprinkle: 6, pin: 6, drone: 5, blaster: 6 }, t: 90, warm: 2, king: true, suit: 2, moves: ['roots', 'pollen', 'summon'], shots: 6 },
  suburbs: { stage: 'suburbs', hero: 'mark', lv: 22, w: { grower: 7, gumdrop: 6, drone: 6, sprinkle: 6, pin: 5 }, t: 90, warm: 2, king: true, suit: 2, moves: ['slices', 'barrage', 'summon'], shots: 6 },
  labs:    { stage: 'labs', hero: 'carlos', lv: 13, w: { beam: 4, seeds: 3, sprinkle: 3, pin: 3, drone: 3 }, t: 60, warm: 1.2, crowd: 60, suit: 1, ult: true, shots: 7 },
  under:   { stage: 'under', hero: 'danny', lv: 21, w: { resizer: 5, zap: 5, blaster: 4, drone: 4, sprinkle: 4 }, t: 60, warm: 1.2, crowd: 60, suit: 2, shots: 5 },
  peak:    { stage: 'peak', hero: 'mark', lv: 13, w: { grower: 6, drone: 4, sprinkle: 4, pin: 3 }, t: 60, warm: 1.2, crowd: 60, shots: 5 },
  yeti:    { stage: 'peak', hero: 'kevin', lv: 22, w: { strike: 7, sprinkle: 6, pin: 6, drone: 5 }, t: 90, warm: 2, king: true, suit: 2, moves: ['avalanche', 'bellyslide', 'icicles'], shots: 6 },
  cards:   { stage: 'jungle', hero: 'danny', lv: 9, w: { resizer: 5, sprinkle: 4, lasso: 3 }, t: 60, warm: 1.2, crowd: 40, cards: true, shots: 1 },
  menus:   { menus: true },
  slam:    { stage: 'street', hero: 'kevin', lv: 8, w: { strike: 3, pin: 4 }, t: 60, warm: 1.2, crowd: 64, slam: true, shots: 5 },
};
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const c = await b.newContext(GIF ? { viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.goto('http://localhost:' + (PORT || 8765) + '/play3d.html?autores=0'); await p.waitForFunction(() => window.PC3 && PC3.front && PC3.front.screen, null, { timeout: 90000 });
  const X = SC[NAME];
  if (X.menus) {      // the title, the hero picker, the stage picker, Danny's Lab (with some machines built)
    await p.evaluate(() => { const d = PC.SnackProfile.get(), seen = {}; d.gold = 1240; PC.SNACK.POWERUPS.forEach((q, i) => { if (i % 5 !== 4) { d.powerups[q.id] = seen[q.id] = Math.max(1, Math.min(q.max || 3, 2 + i % 3)); } }); try { localStorage.setItem('pc3d.labSeen', JSON.stringify(seen)); } catch (e) {} PC3.front.main(); }); await p.waitForTimeout(6000);
    let i = 0; for (const f of ['main', 'heroes', 'stages', 'lab']) { await p.evaluate(f => PC3.front[f](), f); await p.waitForTimeout(1600); await p.screenshot({ path: `${OUT}/menus_${i++}.png` }); }
    console.log(NAME, 'errs', errs); await b.close(); return;
  }
  await p.evaluate(X => { const d = PC3.Rec.get(); d.hero = X.hero; d.stage = X.stage; d.tipsOff = true; PC3.front.go(); }, X);
  await p.waitForFunction(() => PC3.game && PC3.game.state === 'intro', null, { timeout: 60000 });
  const info = await p.evaluate(async X => {
    const R = PC3.game; R.noTips = R.noDare = R.noCity = R.noSuit = true; R.skipIntro(); let g = 0; while (R.state !== 'play' && g++ < 400) R.update(0.03);
    R.openLevelUp = function () { this.pending = 0; }; R.chestWindow = () => {}; R.blenderTick = () => {}; R.blender = null; const h0 = R.hurt; R.hurt = function (d) { if (this.hp > this.maxHp * 0.5) h0.call(this, d); };
    R.level = X.lv; R.weapons = []; for (const k in X.w) { const w = R.addWeapon(k); while (w && w.level < X.w[k]) R.rankWeapon(w); }
    if (X.suit) R.suitBody(X.suit);
    ['battery', 'fan', 'servo', 'hawkeye', 'duplicator'].forEach((k, i) => { for (let j = 0; j < 2 + (i % 2) && R.rankPassive; j++) R.rankPassive(k, 1); }); R.stats.extraProj = 0;
    R.spawnMini = R.spawnMech = () => {}; R.stageScript = () => {}; R.hud.banner = () => {}; R.hud.toast = () => {}; R.gold = 184; Object.assign(PC3.camState.user, X.king ? { dist: 6.2, pitch: 0.3, auto: false } : { dist: 6.6, pitch: 0.5, auto: false });
    window.pressCrowd = n => { for (let i = R.enemies.length; i < n; i++) { const a = PC3.camState.yaw - Math.PI / 2 + (Math.random() - 0.5) * 3.6, r = 170 + Math.random() * 330, e = R.addEnemy(R.makeDef(Math.floor(Math.random() * 5), false, true), R.px + Math.cos(a) * r, R.py + Math.sin(a) * r); if (e) e.spawnT = 0; } };
    // a player who keeps moving: away from the crowd, round the King, toward gems
    window.pressAI = () => { let ax = 0, ay = 0; R.enemies.forEach(e => { const dx = R.px - e.x, dy = R.py - e.y, d = Math.hypot(dx, dy) || 1; if (d < 120) { ax += dx / d * 1.6; ay += dy / d * 1.6; } }); const B = R.boss, q = R.gems[0]; if (B) { const dx = R.px - B.x, dy = R.py - B.y, d = Math.hypot(dx, dy) || 1; ax += dx / d * (230 - d) / 70 - dy / d; ay += dy / d * (230 - d) / 70 + dx / d; if (R.arena) { const x = R.px - R.arena.x, y = R.py - R.arena.y, r = Math.hypot(x, y) || 1; if (r > R.arena.R - 110) { ax -= x / r * 3; ay -= y / r * 3; } } } else if (q) { const dx = q.x - R.px, dy = q.y - R.py, d = Math.hypot(dx, dy) || 1; ax += dx / d; ay += dy / d; } const l = Math.hypot(ax, ay) || 1, F = PC3.camFwd, Q = PC3.camRight, wx = ax / l, wz = -ay / l; PC3.botStick = { x: wx * Q.x + wz * Q.z, y: wx * F.x + wz * F.z }; };
    R._u = R.update; window.pressStep = (sec, dt) => { dt = dt || 1 / 30; for (let t = 0; t < sec; t += dt) { if (R.state !== 'play') { if (R.state === 'over') break; } if (X.crowd) pressCrowd(X.crowd); if (X.slam || X.king) PC3.botStick = { x: 0, y: 0 }; else pressAI(); if (X.king && R.boss) { R.px = R.arena.x; R.py = R.arena.y + 230; R.boss.kiteT = 0; if (!(R.boss.alt > 0.3)) { R.boss.x += (R.arena.x - 130 - R.boss.x) * 0.2; R.boss.y += (R.arena.y - 10 - R.boss.y) * 0.2; } } R.miniE = null; R._u.call(R, dt); } }; R.update = function () { R._u.call(R, 0.00001); };
    R.t = X.t; if (PC.SNACK.EVENTS) while (R._ev < PC.SNACK.EVENTS.length && PC.SNACK.EVENTS[R._ev].at < X.t * 1.7) R._ev++;
    if (X.king) { R.spawnBoss(false, true); const B = R.boss; let q = 0; const A = PC3.District.ARENA; if (A) { R.arena = { x: A.x, y: A.y, R: 430 }; R.finalFight = true; R.px = A.x; R.py = A.y + 200; B.x = A.x; B.y = A.y - 40; } while (R.state !== 'play' && q++ < 300) R._u.call(R, 0.03); B.hp = B.maxHp * 0.7; }
    if (X.moves) window.pressMove = i => { try { R.clearMarks(); R.clearShocks(); R.bossDo(R.boss, X.moves[i % X.moves.length]); } catch (e) { return e.message; } }; if (X.suit) { await new Promise(r => setTimeout(r, 1500)); for (let n = 1; n <= X.suit; n++) { R.suit = n - 1; R.suitStart(n); let q = 0; while (R.state === 'suit' && q++ < 600) R._u.call(R, 0.03); } } pressStep(X.warm); return { stage: R.stageId || 'street', state: R.state, n: R.enemies.length, lv: R.level, boss: R.boss && R.boss.name };
  }, X); console.log(NAME, JSON.stringify(info));
  const face = () => p.evaluate(() => { const R = PC3.game, B = R.boss; if (B) { const dx = (B.x - R.px), dy = -(B.y - R.py); PC3.camState.yaw = 0; R.stageI = 2; if (R.nums) R.nums.length = 0; } });
  if (GIF) {
    const d = OUT + '/gif_' + NAME; fs.mkdirSync(d, { recursive: true }); if (X.king) await face();
    for (let i = 0; i < 90; i++) {
      await p.evaluate(([i, X]) => { const R = PC3.game; if (X.slam) { const m = i % 45; if (m === 8 || m === 14) PC3.input.jump = true; if (m === 19) { R.slamCd = 0; PC3.input.slide = true; } } if (X.ult && i === 20) { R.ult = 1; R.castUlt(); } pressStep(1 / 15 - 0.001, 1 / 30); }, [i, X]);
      await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); await p.screenshot({ path: d + '/' + String(i).padStart(3, '0') + '.png' });
    }
  } else for (let i = 0; i < X.shots; i++) {
    await p.evaluate(([i, X]) => { const R = PC3.game; if (X.ult && i === 1) { R.ult = 1; R.castUlt(); } if (X.slam) { let g = 0; R.slamCd = 0; PC3.input.jump = true; pressStep(0.2); PC3.input.jump = true; pressStep(0.3); PC3.input.slide = true; pressStep(0.034); while (R.slamA && g++ < 60) pressStep(0.016, 0.016); if (i % 2) pressStep(0.05, 0.016); } }, [i, X]);
    if (X.cards) await p.evaluate(() => { delete PC3.game.openLevelUp; PC3.game.state = 'play'; PC3.game.pending = 1; PC3.game.openLevelUp(); });
    if (X.king) { console.log(await p.evaluate(i => { const m = i % 2 ? null : pressMove(i / 2); pressStep(i % 2 ? 0.5 : 0.55); PC3.game.boss.flash = 0; return m; }, i)); await face(); } await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/${NAME}_${i}.png` }); await p.evaluate(X => pressStep(X.king ? 0.1 : X.ult ? 0.75 : 1.1), X);
  }
  console.log(NAME, 'errs', errs); await b.close();
})();
