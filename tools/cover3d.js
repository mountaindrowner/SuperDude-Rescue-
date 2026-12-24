// cover3d.js - the itch cover (630 x 500, made at 2x) from the real game: node tools/cover3d.js <outdir> <a|b|c> [port]
//   a = DANNY in front, the whole crowd behind him      b = the four heroes, the crowd behind them      c = the four heroes in their full suits, on Jungle Island
const { chromium } = require('playwright'); const [, , OUT, V, PORT] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), c = await b.newContext({ viewport: { width: 630, height: 500 }, deviceScaleFactor: 2 }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.goto('http://localhost:' + (PORT || 8765) + '/play3d.html?autores=0'); await p.waitForFunction(() => window.PC3 && PC3.front && PC3.front.screen, null, { timeout: 90000 });
  await p.evaluate(V => { const d = PC3.Rec.get(); d.hero = 'danny'; d.stage = V === 'c' ? 'jungle' : 'street'; PC3.front.go(); }, V); await p.waitForFunction(() => PC3.game.state === 'intro', null, { timeout: 60000 });
  await p.evaluate(async V => {
    const R = PC3.game; R.noTips = R.noDare = R.noCity = R.noSuit = true; R.skipIntro(); let g = 0; while (R.state !== 'play' && g++ < 400) R.update(0.03); R.director = () => {}; R.stageScript = () => {}; R.hurt = () => {}; R.weapons = []; R.enemies.length = 0; R.blender = null;
    // the camera stands in front of the hero and looks at his face: the crowd comes from behind him
    const y0 = PC3.camState.yaw = 0; Object.assign(PC3.camState.user, V !== 'a' ? { dist: 5.2, pitch: 0.16, auto: false } : { dist: 3.6, pitch: 0.2, auto: false });
    const KEYS = [0, 1, 2, 3, 4], put = (x, y, i) => { const D = R.makeDef(KEYS[i % 5], false, true); D.spd = 0.01; const e = R.addEnemy(D, R.px + x, R.py - y); if (e) { e.spawnT = 0; e.rank = 0; e.elite = false; } };
    { let n = 0; for (let r = 0; r < 6; r++) for (let i = 0; i < 9 + r * 2; i++) { const w = (i - (8 + r * 2) / 2); put(w * (V === 'a' ? 40 + r * 6 : 44 + r * 6) + ((n * 37) % 17 - 8), (V === 'a' ? 8 + r * 40 : 87 + r * 46) + ((n * 23) % 19), (n * 7 + r) % 5); n++; } }
    R._u = R.update; const hold = () => { PC3.camState.yaw = y0; R.face = Math.PI / 2; R.moveAmt = 0; }; for (let i = 0; i < 30; i++) { hold(); R._u.call(R, 0.02); } hold(); R.update = function () { hold(); R._u.call(R, 0.00001); };
    const st = document.createElement('style'); st.textContent = '#hud { display: none !important } .ui-glint, .ui-logo [class*=glint] { display: none !important } #cvr { position: absolute; inset: 0; z-index: 90; pointer-events: none; display: flex; flex-direction: column; align-items: center; background: linear-gradient(180deg, rgba(10,14,40,0.72) 0%, rgba(10,14,40,0.28) 34%, rgba(10,14,40,0) 48%, rgba(10,14,40,0) 82%, rgba(10,14,40,0.45) 100%) } #cvr .lg { margin-top: ' + 6 + 'px; zoom: ' + 0.95 + ' } #cvr canvas.h { position: absolute; bottom: 6px; image-rendering: pixelated; filter: drop-shadow(0 6px 0 rgba(10,12,30,0.35)) }'; document.head.appendChild(st);
    const o = document.createElement('div'); o.id = 'cvr'; o.className = 'f-classic'; document.body.appendChild(o); const lg = document.createElement('div'); lg.className = 'lg f-classic'; o.appendChild(lg); PC3.UI.logo(lg);
    // the heroes are drawn big in front, from their own sheets (standing, facing you)
    { const d0 = R.draw; R.draw = function () { d0.apply(this, arguments); this.hero.sp.isVisible = false; }; const row = PC3.dirRow(Math.PI / 2), L = V === 'a' ? [['danny', 315, 300]] : [['kevin', 105, 262], ['carlos', 525, 262], ['danny', 245, 285], ['mark', 385, 285]].map(q => V === 'c' ? [q[0] + '_s2', q[1], q[2]] : q);
      for (const [h, x, H] of L) { const A = PC.ART3D[h], im = new Image(); im.src = A.file; await im.decode(); const cv = document.createElement('canvas'); cv.width = A.cw; cv.height = A.ch; cv.getContext('2d').drawImage(im, 0, row * A.ch, A.cw, A.ch, 0, 0, A.cw, A.ch); cv.className = 'h'; const k = H / A.ch; cv.style.width = A.cw * k + 'px'; cv.style.height = H + 'px'; cv.style.left = x - A.cw * k / 2 + 'px'; o.appendChild(cv); } }
  }, V);
  await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}/cover_${V}.png` }); console.log(V, 'errs', errs, await p.evaluate(() => [PC3.dirRow(Math.PI / 2), PC3.game.hero.row, PC3.game.enemies.length])); await b.close();
})();
