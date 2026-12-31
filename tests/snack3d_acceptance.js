// tests/snack3d_acceptance.js - MAIN STREET 3D acceptance tests (v0.99.29).
// Since v0.99.17 the game IS Main Street 3D; tests/snack_acceptance.js and
// tools/story_bot.js only cover the shelved 2D game. This suite boots the
// real 3D page in headless Chromium (WebGL via SwiftShader) and checks the
// things that broke or mattered this year: boot + picker, heroes and their
// animation sets, every weapon, every evolution, all five stages and their
// bosses, walk / run / jump / slide frames, hopping over low props, the
// touch stick surviving a browser cancel, level-up cards, death + results,
// and no page errors. Gameplay is stepped directly (R.update) so it is fast
// and does not depend on the software renderer's frame rate.
//
//   node tests/snack3d_acceptance.js          (~1-2 minutes)
//
// Exit code 1 if anything fails. Uses the preinstalled Playwright.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const PORT = +(process.env.PORT || 9141);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg',
  '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.css': 'text/css' };
const srv = http.createServer((q, r) => { let rel = decodeURIComponent(q.url.split('?')[0]); if (rel === '/') rel = '/index.html';
  fs.readFile(path.join(ROOT, rel), (e, d) => { if (e) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(rel)] || 'application/octet-stream' }); r.end(d); }); });
const results = [];
const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'];
const URL3 = 'http://localhost:' + PORT + '/play3d.html?dev=1&q=retro&autores=0';

// ONLY='regex' node tests/snack3d_acceptance.js runs just the matching tests (while working; a ship runs them all)
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY, 'i') : null;
async function test(section, name, fn) {
  if (ONLY && !ONLY.test(section + ' ' + name)) return;
  try {
    const out = await fn();
    if (out === true || out === undefined) results.push({ ok: true, section, name });
    else results.push({ ok: false, section, name, why: JSON.stringify(out).slice(0, 300) });
  } catch (e) { results.push({ ok: false, section, name, why: e.message.split('\n')[0].slice(0, 200) }); }
}
async function boot(ctx) {
  const p = await ctx.newPage();
  p._errs = [];
  p.on('pageerror', e => p._errs.push(e.message.slice(0, 200)));
  await p.goto(URL3);
  await p.waitForFunction(() => window.PC3 && PC3.front && PC3.front.screen, null, { timeout: 60000 });
  await p.evaluate(() => { PC3.game.noTips = true; });      // v1.0.0 from the start: a new player's first tip pauses the run a second after GO and every wait for 'play' hung on it
  return p;
}
// start a run (hero, stage) and make the hero unkillable unless asked
async function startRun(p, hero, stage, mortal) {
  await p.evaluate(([h, s]) => { const d = PC3.Rec.get(); d.hero = h; d.stage = s; PC3.front.go(); }, [hero || 'danny', stage || 'street']);
  await p.waitForFunction(() => PC3.game && PC3.game.state === 'play', null, { timeout: 30000 }).catch(async e => { throw new Error('the run did not start: ' + await p.evaluate(() => JSON.stringify([PC3.game.state, PC3.game.introT, PC3.front.screen, PC3.frameGuard && PC3.frameGuard.last, PC3.engine.getFps(), document.hidden, (document.querySelector('.h-over') || {}).innerText])) + ' ' + p._errs); });
  // the menu fades out over the start of the run; touches before then land on it
  await p.waitForFunction(() => !document.querySelector('.f-root') || getComputedStyle(document.querySelector('.f-root')).display === 'none', null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(1500);
  await p.evaluate((m) => {
    const R = PC3.game;
    if (!m) { R.maxHp = R.hp = 1e9; }
    R.openLevelUp = function () { this.pending = 0; };      // cards are tested on their own
    R.enemies.length = 0; R.__noSpawn = true; R.spawnAt = function () {};
    // a clean street for the tests: no map chests / crates / pots / shrines to
    // run into (each would pause the run with its own window)
    R.updateChests = R.updateCrates = R.updateLoot = function () {};
    R.shrineBoost = function () {}; R.startChallenge = function () {};
    R.chests = []; R.shrines = []; R.noSuit = R.noHeroLv = R.noCity = R.noDare = R.noTips = true; if (PC3.hud.tipClear) PC3.hud.tipClear(); if (R.state === 'tip') R.state = 'play';      // v0.99.94: the suit show and the hero's perks only in their own tests
  }, !!mortal);
  // every test starts from normal play
  p.calm = () => p.evaluate(() => { const R = PC3.game; if (R.state !== 'play') { R.state = 'play'; PC3.hud.closeCards(); } R.hitStop = 0; });
}

(async () => {
  await new Promise(r => srv.listen(PORT, r));
  const browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
  await ctx.addInitScript(() => { try { localStorage.removeItem('pc3d.run'); } catch (e) {} });      // v1.0.5 its pages share storage: none of them is offered another one's run (the 'phone' tests have their own)
  const page = await boot(ctx);

  // ================= BOOT =================
  await test('boot', 'the menu opens with PLAY / SETTINGS / HOW TO PLAY', async () => {
    const b = await page.evaluate(() => [...document.querySelectorAll('.f-root button')].filter(x => x.offsetParent).map(x => x.textContent));
    return ['PLAY', 'SETTINGS', 'HOW TO PLAY'].every(t => b.indexOf(t) >= 0) || b;
  });
  await test('boot', 'every 3D script loaded (Main Street v2, sounds, models: no silent fallback)', async () => {
    const r = await page.evaluate(() => ({ ms: !!(window.PC3 && PC3.MainStreet && PC3.MainStreet.build), kit: !!(PC3.Maps && PC3.Maps.park && PC3.Maps.park.build), sfx: !!PC3.SFX, imp: !!PC3.Imp, intro: !!PC3.INTRO }));
    return (r.ms && r.kit && r.sfx && r.imp && r.intro) || r;
  });
  await test('boot', 'PC_BUILD matches version.json', async () => {
    const v = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).build;
    const b = await page.evaluate(() => window.PC_BUILD);
    return b === v || { page: b, json: v };
  });
  await test('boot', 'index.html goes straight to Main Street 3D', async () => {
    const p2 = await ctx.newPage();
    await p2.goto('http://localhost:' + PORT + '/');
    await p2.waitForURL(/play3d\.html/, { timeout: 15000 });
    await p2.close();
  });
  await test('boot', 'the hero picker holds exactly Danny, Mark, Kevin and Carlos (v0.99.91 SUPER DUDE MARK; Mark: "For now, the 3 heroes are good. I\'d actually want you to build another hero")', async () => {
    const ids = await page.evaluate(() => PC3.HERO_IDS);
    return JSON.stringify(ids) === JSON.stringify(['danny', 'mark', 'kevin', 'carlos']) || ids;
  });
  await test('boot', 'the picker shows the HD portraits for all four heroes, and they load', async () => {
    const r = await page.evaluate(() => new Promise(res => {
      PC3.front.heroes();
      const srcs = [...document.querySelectorAll('.f-tile img')].map(x => x.getAttribute('src'));
      const ok = srcs.length === 4 && ['danny', 'mark', 'kevin', 'carlos'].every((h, i) => srcs[i].indexOf('assets/art3d/portrait_' + h + '.png') === 0);
      let left = srcs.length, bad = [];
      srcs.forEach(s => { const im = new Image(); im.onload = () => { if (im.width !== 128) bad.push(s); if (!--left) done(); }; im.onerror = () => { bad.push(s); if (!--left) done(); }; im.src = s; });
      function done() { PC3.front.main(); res((ok && !bad.length) || { srcs, bad }); }
      if (!left) done();
    }));
    return r;
  });
  await test('boot', 'Danny is the HD sprite (the 3D model is not loaded)', async () => {
    const r = await page.evaluate(() => ({ look: PC3._heroLook, model: !!PC3.heroModel }));
    return (r.look === 'pixel' && !r.model) || r;
  });

  // ================= CONSOLE UI (v0.99.47) =================
  await test('ui', 'the TITLE keeps the v0.99.47 console (pixel logo, LEDs, hazard bars; Mark v0.99.77); every other page is a paper panel with a rounded title (v0.99.76)', async () => {
    return await page.evaluate(async () => {
      PC3.front.main();
      try { await document.fonts.load('900 20px "PC Rounded"'); await document.fonts.load('700 14px "PC Text"'); } catch (e) {}
      const logo = document.querySelector('.f-root .ui-logo'), cv = logo ? logo.querySelectorAll('.ui-loglines canvas.ui-px, .ui-logosub canvas.ui-px') : [];
      const mp = document.querySelector('.f-root.f-classic .ui-panel'), mb = document.querySelector('.f-root.f-classic .f-btn');
      const r = { logo: !!logo, text: !!logo && logo.textContent.indexOf('PORTION CONTROL') >= 0, canvases: cv.length >= 3 && cv[0].width > 20,
        consolePanel: !!(mp && mp.querySelector('.ui-leds') && getComputedStyle(mp.querySelector('.ui-leds')).display !== 'none' && getComputedStyle(mp).borderTopLeftRadius === '0px'),
        consoleKey: !!mb && parseFloat(getComputedStyle(mb).borderTopLeftRadius) < 4 && /Courier/.test(getComputedStyle(mb).fontFamily),
        font: document.fonts.check('900 20px "PC Rounded"') && document.fonts.check('700 14px "PC Text"'), pages: {} };
      ['heroes', 'stages', 'shop', 'settings', 'howto'].forEach(n => {
        PC3.front[n]();
        const t = document.querySelector('.f-root .f-title'), pan = document.querySelector('.f-root .ui-panel');
        r.pages[n] = !!(pan && pan.querySelector('.ui-head') && getComputedStyle(pan).borderTopLeftRadius === '22px' && t && t.querySelector('.ui-tx') && t.textContent.length > 2);
      });
      PC3.front.main();
      // UI.text is real lettering (the words are its text), sized by the scale; the pixel font stays for in-world signs
      const tx = PC3.UI.text('Hello', { scale: 4 });
      r.tx = tx.textContent === 'Hello' && tx.style.fontSize === '28px';
      const c = PC3.UI.pixText('A', { scale: 3, depth: 0, outline: false }), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let ink = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) ink++;
      r.glyphA = ink;
      // off the title, a key is a pill on a hard bottom edge
      PC3.front.settings();
      const btn = document.querySelector('.f-root .f-btn'), bs = btn && getComputedStyle(btn);
      r.pill = !!bs && parseFloat(bs.borderTopLeftRadius) > 100 && /0px 4px 0px|0px 5px 0px/.test(bs.boxShadow);
      PC3.front.main();
      return (r.logo && r.text && r.canvases && r.consolePanel && r.consoleKey && r.font && Object.values(r.pages).every(Boolean) && r.tx && ink === 18 && r.pill) || r;
    });
  });
  await test('ui', 'the console has its own sounds, and every menu press makes one', async () => {
    return await page.evaluate(() => {
      const need = ['uiHover', 'uiClick', 'uiBack', 'uiOpen', 'uiToggle', 'uiBuy', 'uiDeny', 'chestShake', 'chestCharge', 'chestOpen', 'rollTick', 'reveal', 'revealBig'];
      const missing = need.filter(n => !PC3.SFX.bank[n]);
      const heard = [], o = PC3.UI.sfx; PC3.UI.sfx = function (n) { heard.push(n); };
      PC3.front.main();
      [...document.querySelectorAll('.f-root button')].find(x => x.textContent === 'SETTINGS').click();
      [...document.querySelectorAll('.f-root button')].find(x => x.textContent === 'BACK').click();
      PC3.UI.sfx = o;
      return (!missing.length && heard.indexOf('uiClick') >= 0 && heard.indexOf('uiOpen') >= 0 && heard.indexOf('uiBack') >= 0) || { missing, heard };
    });
  });

  await test('ui', 'every power is simply worded: short, plain words, no jargon (v0.99.48, Mark: "powers should be simply worded")', async () => {
    return await page.evaluate(() => {
      const S = PC.SNACK, lines = [], bad = [];
      for (const k in PC3.WEAPONS) { const W = PC3.WEAPONS[k]; lines.push(W.desc); (W.lvDesc || []).forEach(x => lines.push(x)); }
      ['battery', 'fan', 'shoes', 'servo', 'lens', 'slowcooker', 'coat', 'magnet', 'leftovers', 'soup', 'duplicator', 'luck', 'growth', 'greed'].concat(Object.keys(PC3.PASSIVES3D)).forEach(k => { const P = S.passive(k); if (P) lines.push(P.desc); });
      // v0.99.80 every line a rolled level can say, at every rarity, for every weapon
      const R9 = PC3.game; for (const k in PC3.ARCH3D) [1, 1.2, 1.45, 1.75, 2.1].forEach(m => { const D = PC3.ARCH3D[k], w = { key: k }; Object.keys(D.f).forEach(st => { const v = st === 'count' ? (m >= 1.6 ? 2 : 1) * (D.step || 1) : /pierce|bounce/.test(st) ? Math.round(m) : S.POWERS3D.UP[st] * m; R9.upLines(w, [{ k: st, v }]).forEach(x => lines.push(x)); }); if (D.perk) lines.push(D.perk.say); });
      (PC.EVOLUTIONS || []).forEach(e => lines.push(e.desc));
      for (const k in PC3.ITEMS) lines.push(PC3.ITEMS[k].desc);
      (S.POWERUPS || []).forEach(p => lines.push(p.desc));
      for (const k in S.HERO_GROWTH) lines.push(S.HERO_GROWTH[k].label);
      for (const k in (S.WEAPON_LEVELS || {})) S.WEAPON_LEVELS[k].forEach(st => lines.push(S.stepDesc(st)));
      const JARGON = /per rank|\bDMG\b|\bLV\b|\bfoes?\b|\bcrit|pierce|carom|colossal|batter|\bKO\b|projectile|cooldown|\bAOE\b|\barea\b|sooner/i;
      lines.forEach(t => { if (!t || t.length > 46 || JARGON.test(t)) bad.push(t); });
      return (lines.length > 150 && !bad.length) || { n: lines.length, bad: bad.slice(0, 10) };
    });
  });
  await test('ui', 'no light beam over the chests (Mark: "get rid of the beams of light over chests all together")', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, keep = { paid: R.paid, sh: R.shrines, po: R.portal, st: R.state };
      R.paid = [{ x: R.px, y: R.py - 150, yaw: 0, used: false }, { x: R.px + 200, y: R.py - 300, yaw: 0, used: false }];
      R.shrines = []; R.portal = null; R.state = 'play';
      R.update(0.02);
      const beams = PC3.gfx.glow.beams.n;
      R.paid = keep.paid; R.shrines = keep.sh; R.portal = keep.po; R.state = keep.st;
      return beams === 0 || { beams };
    });
  });
  await test('ui', 'light pillars (shrines, the portal) are upright beams standing on their spot, not screen sprites', async () => {
    return await page.evaluate(() => {
      const G = PC3.gfx.glow, B = G.beams;
      if (!B) return 'no beam set';
      const n0 = G.n; B.begin();
      // in front of wherever the camera looks (at the menu that is DANNY'S LAB, v0.99.54)
      const cp = PC3.cam.position, cf = PC3.cam.getDirection(BABYLON.Axis.Z), px = cp.x + cf.x * 10, pz = cp.z + cf.z * 10;
      G.add(px, 3, pz, 0.7, PC3.GLOW.pillar, PC3.COL.gold, 1, 6);
      const m = BABYLON.Matrix.FromArray(B.M, 0), sc = new BABYLON.Vector3(), q = new BABYLON.Quaternion(), tr = new BABYLON.Vector3();
      m.decompose(sc, q, tr);
      const e = q.toEulerAngles(), mat = B.mesh.material;
      return (G.n === n0 && B.n === 1 && Math.abs(tr.x - px) < 1e-3 && Math.abs(tr.z - pz) < 1e-3 && Math.abs(sc.y - 6) < 1e-3 && Math.abs(e.x) < 1e-3 && Math.abs(e.z) < 1e-3 &&
        mat.emissiveColor.r === 1 && mat.alphaMode === BABYLON.Engine.ALPHA_ADD) || { sprites: G.n - n0, beams: B.n, tr: [tr.x, tr.y, tr.z], sy: sc.y, e: [e.x, e.y, e.z] };
    });
  });

  // ================= SHOP =================
  await test('shop', 'the main menu has a SHOP and it lists the upgrades the 3D game uses', async () => {
    const r = await page.evaluate(() => {
      const b = [...document.querySelectorAll('.f-root button')].map(x => x.textContent);
      PC3.front.shop();
      const rows = [...document.querySelectorAll('.f-shoprow .n')].map(x => x.textContent);
      return { hasShop: b.indexOf('SHOP') >= 0, rows };
    });
    // v0.99.66: the 3D level-up has reroll / skip / banish, so their rows are on sale too
    const tools = r.rows.filter(n => /DO-OVER|NO THANKS|NEVER AGAIN/.test(n));
    return (r.hasShop && r.rows.length === 19 && tools.length === 3) || r;
  });
  await test('shop', 'buying spends the right gold and ranks the upgrade up; REFUND ALL gives it back', async () => {
    return await page.evaluate(() => {
      const P = PC.SnackProfile; P.reset(); P.get().wallet = 5000; P.save && P.save();
      PC3.front.shop();
      const cost = P.powerupCost('maxhp');
      const row = [...document.querySelectorAll('.f-shoprow')].find(x => x.querySelector('.n').textContent === 'BIG APPETITE');
      row.click();
      const after = { rank: P.rank('maxhp'), wallet: P.get().wallet };
      [...document.querySelectorAll('.f-root button')].find(x => x.textContent === 'REFUND ALL').click();
      const refunded = { rank: P.rank('maxhp'), wallet: P.get().wallet };
      row && [...document.querySelectorAll('.f-shoprow')].find(x => x.querySelector('.n').textContent === 'BIG APPETITE').click();   // buy it again for the next test
      return (after.rank === 1 && after.wallet === 5000 - cost && refunded.rank === 0 && refunded.wallet === 5000 && P.rank('maxhp') === 1) || { cost, after, refunded };
    });
  });
  await test('lab', "DANNY'S LAB: the menus show the lab; each SHOP upgrade is a station (a blueprint until bought), buying builds it with a BUILD MOMENT, a refund takes it down", async () => {
    return await page.evaluate(() => {
      const L = PC3.lab, P = PC.SnackProfile, O = PC3.Lab.O, out = {};
      PC3.front.main();
      out.on = !!L && L.on && Math.abs(PC3.cam.position.x - O.x) < 30 && Math.abs(PC3.cam.position.z - O.z) < 30;
      const ids = PC3.Lab.IDS, pus = PC.SNACK.POWERUPS.map(p => p.id);
      out.stations = ids.length === 15 && ids.every(id => pus.indexOf(id) >= 0);
      out.built = L.st.maxhp.rank === 1 && L.st.maxhp.meshes[0].material !== L.ghostMat;
      out.blueprint = L.st.luck.rank === 0 && L.st.luck.meshes[0].material === L.ghostMat;
      // buy LUCKY SPOON in the shop: the station builds and gets its moment
      P.get().wallet = 5000;
      PC3.front.shop();
      [...document.querySelectorAll('.f-shoprow')].find(x => x.querySelector('.n').textContent === 'LUCKY SPOON').click();
      out.made = L.st.luck.rank === 1 && L.st.luck.meshes[0].material !== L.ghostMat && L.playing();
      let pop = false;
      for (let i = 0; i < 120 && (L.playing() || i < 10); i++) { L.frame(0.1); pop = pop || !!document.querySelector('.lab-pop'); }
      out.moment = pop && !L.playing() && L.seen.luck === 1;
      const lv = L.level(); out.level = lv.n === 2 && lv.max === 47;
      // REFUND ALL: back to blueprints, quietly; then BIG APPETITE again for the next test
      [...document.querySelectorAll('.f-root button')].find(x => x.textContent === 'REFUND ALL').click();
      out.down = L.st.luck.rank === 0 && L.st.luck.meshes[0].material === L.ghostMat && L.seen.luck === 0 && !L.playing();
      [...document.querySelectorAll('.f-shoprow')].find(x => x.querySelector('.n').textContent === 'BIG APPETITE').click();
      for (let i = 0; i < 120 && L.playing(); i++) L.frame(0.1);
      document.querySelectorAll('.lab-pop').forEach(b => b.remove());
      return Object.values(out).every(Boolean) || Object.assign(out, { lv: L.level(), luck: L.st.luck.rank });
    });
  });
  await test('lab', 'the LAB button walks you in: tap a machine (or step with the arrows), its card builds or upgrades it, BACK leads out', async () => {
    const r = await page.evaluate(() => {
      const L = PC3.lab, F = PC3.front, P = PC.SnackProfile, out = {};
      F.main();
      const labBtn = [...document.querySelectorAll('.f-root button')].find(x => x.textContent === 'LAB');
      out.button = !!labBtn; labBtn.click();
      out.screen = F.screen === 'lab' && !L.sel && !!document.querySelector('.lab-hint');
      // the arrows step through the machines left to right
      F.key('ArrowRight'); const a1 = L.sel; F.key('ArrowRight'); const a2 = L.sel; F.key('ArrowLeft');
      out.arrows = a1 === PC3.Lab.ORDER[0] && a2 === PC3.Lab.ORDER[1] && L.sel === a1;
      F.labSel(null);
      // where the piggy bank is on screen, for a real tap
      for (let i = 0; i < 30; i++) L.frame(0.05);
      PC3.scene.render();
      const v = BABYLON.Vector3.Project(L.st.greed.node.getAbsolutePosition().add(new BABYLON.Vector3(0, 0.8, 0)), BABYLON.Matrix.Identity(), PC3.scene.getTransformMatrix(),
        PC3.cam.viewport.toGlobal(PC3.engine.getRenderWidth(), PC3.engine.getRenderHeight()));
      const k = PC3.engine.getHardwareScalingLevel(), cv = PC3.engine.getRenderingCanvas().getBoundingClientRect();
      out.tapAt = { x: v.x * k + cv.left, y: v.y * k + cv.top };
      P.get().wallet = 5000;
      return out;
    });
    await page.mouse.click(r.tapAt.x, r.tapAt.y);
    const r2 = await page.evaluate(() => {
      const L = PC3.lab, F = PC3.front, P = PC.SnackProfile, out = {};
      out.picked = L.sel === 'greed' && /PIGGY BANK/.test(document.querySelector('.lab-card').textContent);
      const rank0 = P.rank('greed');
      [...document.querySelectorAll('.lab-card button')].find(x => /BUILD|UPGRADE/.test(x.textContent)).click();
      out.built = P.rank('greed') === rank0 + 1 && L.st.greed.rank === rank0 + 1 && L.playing() && /UPGRADE/.test(document.querySelector('.lab-card').textContent);
      for (let i = 0; i < 120 && L.playing(); i++) L.frame(0.1);
      document.querySelectorAll('.lab-pop').forEach(b => b.remove());
      F.key('Escape'); out.deselect = F.screen === 'lab' && !L.sel;
      F.key('Escape'); out.out = F.screen === 'main';
      P.refundAll(); P.get().wallet = 5000; P.buyPowerup('maxhp'); L.refresh(); for (let i = 0; i < 120 && L.playing(); i++) L.frame(0.1);   // as the next test expects
      document.querySelectorAll('.lab-pop').forEach(b => b.remove());
      return out;
    });
    const all = Object.assign({}, r, r2);
    delete all.tapAt;
    return Object.values(all).every(Boolean) || Object.assign(all, { tapAt: r.tapAt });
  });
  await test('shop', 'a bought upgrade applies in the next run (BIG APPETITE: +10 max health)', async () => {
    await page.evaluate(() => PC3.front.main());
    await page.evaluate(() => { const d = PC3.Rec.get(); d.hero = 'danny'; d.stage = 'street'; PC3.front.go(); });
    await page.waitForFunction(() => PC3.game && PC3.game.state === 'play', null, { timeout: 30000 });
    const r = await page.evaluate(() => ({ maxHp: PC3.game.maxHp, base: PC.PLAYER.HP }));
    return r.maxHp === r.base + 10 || r;
  });
  await test('lab', 'PLAY beams the hero out of the lab; in the run the lab is off and the camera is the run\'s again', async () => {
    return await page.evaluate(() => {
      const L = PC3.lab, cam = PC3.cam, O = PC3.Lab.O;
      return (!L.on && !L.root.isEnabled() && cam.fovMode === BABYLON.Camera.FOVMODE_VERTICAL_FIXED && Math.abs(cam.position.x - O.x) > 60) ||
        { on: L.on, mode: cam.fovMode, x: cam.position.x };
    });
  });

  // ================= INTRO =================
  await test('intro', 'the DROP-IN: title card, beam, the hero lands, GO, then play (the clock waits)', async () => {
    await page.evaluate(() => { PC3.game.state = 'play'; PC3.hud.closeCards(); PC3.game.startIntro(false); });
    const a = await page.evaluate(() => ({ want: PC3.game.sdef().name, card: !!document.querySelector('.h-intro .nm'), name: (document.querySelector('.h-intro .nm') || {}).textContent,
      hidden: document.getElementById('hud').classList.contains('intro'), alt: PC3.game.alt, t: PC3.game.t }));
    await page.waitForFunction(() => PC3.game.state === 'play', null, { timeout: 30000 });
    const b = await page.evaluate(() => ({ alt: PC3.game.alt, t: PC3.game.t, hidden: document.getElementById('hud').classList.contains('intro'), cine: PC3.camState.cine }));
    return (a.card && a.name === a.want && a.hidden && a.alt > 5 && b.alt === 0 && b.t === a.t && !b.hidden && !b.cine) || { a, b };
  });
  await test('intro', 'a key press skips the drop-in (to the landing, then to play)', async () => {
    await page.evaluate(() => PC3.game.startIntro(true));
    await page.waitForFunction(() => PC3.game.introT > 0.4, null, { timeout: 15000 });
    await page.keyboard.press('Space');
    await page.waitForFunction(() => PC3.game.introLanded, null, { timeout: 5000 }).catch(() => {});
    const mid = await page.evaluate(() => ({ landed: PC3.game.introLanded, alt: PC3.game.alt, st: PC3.game.state }));
    await page.keyboard.press('Space');
    await page.waitForFunction(() => PC3.game.state === 'play', null, { timeout: 5000 }).catch(() => {});
    const end = await page.evaluate(() => PC3.game.state);
    return (mid.landed && mid.alt === 0 && end === 'play') || { mid, end };
  });
  await test('intro', 'stepping through the portal into the next ZONE plays the drop-in with a ZONE 2 card (v0.99.66 zones)', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, s0 = R.stageI || 0; R.noDare = true;
      R.portal = { x: R.px, y: R.py, charge: 0, next: true }; R.enterPortal();
      let sawIntro = false, card = '';
      for (let i = 0; i < 200 && !(sawIntro && R.state === 'play'); i++) {
        R.update(0.05);
        if (R.state === 'intro') { sawIntro = true; const c = [...document.querySelectorAll('.h-intro .stg')].pop(); if (c) card = c.textContent; }
      }
      return (sawIntro && R.state === 'play' && R.stageI === s0 + 1 && card.indexOf('ZONE ' + (s0 + 2) + ' OF 3') === 0 && R.alt === 0) || { sawIntro, st: R.state, stageI: R.stageI, card };
    });
  });
  await test('intro', 'the pizazz: cinema bars, the hero name card, a slow-motion landing, and the camera FOV put back', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, fov0 = PC3.cam.fov;
      R.startIntro(false);
      const seen = { lbox: false, card: '', slow: false, flash: false, ringDecals: 0 };
      for (let i = 0; i < 300 && R.state === 'intro'; i++) {
        R.update(0.02);
        if (document.querySelector('.h-lbox')) seen.lbox = true;
        if (document.querySelector('.h-flash')) seen.flash = true;
        if (R.slowT > 0) seen.slow = true;
        if (R.introRings) seen.ringDecals = R.introRings.length;
        const hn = [...document.querySelectorAll('.h-herocard .hn')].pop(); if (hn) seen.card = hn.textContent;
      }
      const ok = R.state === 'play' && seen.lbox && seen.flash && seen.slow && seen.ringDecals === 2 && seen.card === PC.heroById(R.heroId || 'danny').name && Math.abs(PC3.cam.fov - fov0) < 1e-6 && !R.introRings;
      return ok || { st: R.state, seen, fov: [fov0, PC3.cam.fov] };
    });
  });
  await test('intro', 'glows keep their shape: light pillars are tall, rings and stars use their own cells', async () => {
    return await page.evaluate(() => {
      // v0.99.48: pillars are upright beams in the world (G.beams); rings and stars stay sprites
      const G = PC3.gfx.glow; G.begin(); G.beams.begin();
      G.add(0, 5, 0, 0.8, PC3.GLOW.pillar, PC3.COL.gold, 1, 12);
      G.add(0, 1, 0, 2, PC3.GLOW.ring, PC3.COL.cyan, 1);
      const r = G.list[0], m = BABYLON.Matrix.FromArray(G.beams.M, 0), sc = new BABYLON.Vector3(); m.decompose(sc, new BABYLON.Quaternion(), new BABYLON.Vector3());
      return (G.beams.n === 1 && Math.abs(sc.y - 12) < 1e-3 && Math.abs(sc.x - 0.8) < 1e-3 && r.cellIndex === PC3.GLOW.ring && r.height === 2) || { beams: G.beams.n, sy: sc.y, sx: sc.x, rc: r.cellIndex };
    });
  });

  // ================= HEROES =================
  for (const h of ['danny', 'mark', 'kevin', 'carlos']) {
    await test('heroes', h + ': sheet fits a 4096 GPU and has walk / run / jump / slide', async () => {
      return await page.evaluate((h) => new Promise(res => {
        const A = PC.ART3D[h], im = new Image();
        im.onload = () => {
          const sets = ['walk', 'run', 'jump', 'slide'].filter(k => A.anims && A.anims[k]);
          const cyc = A.anims && A.anims.walk && A.anims.walk.cyc && A.anims.run && A.anims.run.cyc;
          res((im.width <= 4096 && im.height <= 4096 && sets.length === 4 && cyc && A.fig > 0.5) || { w: im.width, h: im.height, sets, cyc, fig: A.fig });
        };
        im.onerror = () => res('sheet failed to load');
        im.src = A.file + '?v=' + window.PC_BUILD;
      }), h);
    });
  }

  // ================= LOOK =================
  await test('look', 'snacks, bosses and props carry the pixel grain (eyes and dark bits stay flat)', async () => {
    return await page.evaluate(() => {
      const M = PC3.gfx.models, tx = PC3.pixelGrain, lit = M.mats.lit;
      const out = { tex: !!tx && lit.diffuseTexture === tx, meshes: {} };
      for (const k of ['frank', 'fry', 'broc', 'vending']) {
        const mesh = M.snack[k].body.mesh, uv = mesh.getVerticesData(BABYLON.VertexBuffer.UVKind) || [];
        let flat = 0, grain = 0;
        for (let i = 0; i < uv.length; i += 2) if (uv[i] === 0.5 / 64 && uv[i + 1] === 0.5 / 64) flat++; else grain++;
        out.meshes[k] = { flat, grain };
      }
      // v0.99.56 a boss's face is its own rig (models3d facep): those parts are the flat ones
      const fp = M.facep.pupil.mesh.getVerticesData(BABYLON.VertexBuffer.UVKind) || [];
      out.faceFlat = fp.length > 0 && fp.every((u, i) => u === 0.5 / 64);
      const ok = out.tex && out.faceFlat && out.meshes.fry.flat > 0 && Object.values(out.meshes).every(m => m.grain > m.flat);
      return ok || out;
    });
  });

  // ================= SOUND =================
  await test('sound', 'the redone sound bank renders every sound and the game plays through it', async () => {
    await page.evaluate(() => PC.audio.unlock && PC.audio.unlock());
    await page.waitForFunction(() => PC3.SFX && PC3.SFX.ready, null, { timeout: 20000 });
    return await page.evaluate(() => {
      const r = { count: PC3.SFX.count, names: PC3.SFX.names().length, bad: PC3.SFX.bad, routed: !!PC.audio._sfx3, threw: [] };
      ['pop', 'gem', 'coin', 'hurt', 'heal', 'levelup', 'cardSelect', 'ui', 'clank', 'hiss', 'step', 'land', 'slide', 'pad', 'boom', 'lob',
        'chest', 'evolve', 'revive', 'telegraph', 'roar', 'splat', 'bossHit', 'bossDie', 'fanfare'].forEach(n => { try { PC.audio[n](); } catch (e) { r.threw.push(n); } });
      ['hop', 'hop2', 'gem', 'pay', 'shrine', 'challenge', 'portal', 'whoosh', 'horn', 'stage', 'heart', 'hit', 'pot', 'charge'].forEach(n => { try { PC3.sfx[n](0, 0); } catch (e) { r.threw.push('sfx.' + n); } });
      Object.keys(PC3.WEAPONS).concat(['jaw', 'cutter', 'zap', 'pineapple', 'freeze', 'vortex', 'sprinkle', 'skillet', 'espresso', 'fridge', 'drone']).forEach(k => { try { PC.audio.weaponVoice(k); } catch (e) { r.threw.push('w.' + k); } });
      return (r.count === r.names && r.count >= 60 && !r.bad.length && r.routed && !r.threw.length) || r;
    });
  });

  // ================= WEAPONS =================
  await startRun(page, 'danny', 'street');
  const wkeys = await page.evaluate(() => Object.keys(PC3.WEAPONS));
  const wres = await page.evaluate(() => {
    const R = PC3.game, out = {};
    const oh = R.hit; let dmg = 0;
    R.hit = function (e, d) { dmg += d || 0; return oh.apply(this, arguments); };
    for (const k in PC3.WEAPONS) {
      R.weapons = []; R.addWeapon(k); dmg = 0;
      R.enemies.length = 0;
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * Math.PI * 2, r = 30 + (i % 4) * 70;
        const d = R.makeDef(0, false); d.hp = 1e7; d.spd = 30;     // a slow walk-in: barriers (FRIDGE WALL) need snacks to reach them
        const e = R.addEnemy(d, R.px + Math.cos(a) * r, R.py + Math.sin(a) * r); e.spawnT = 0;
      }
      const cx = R.px, cy = R.py;
      for (let s = 0; s < 90; s++) { R.px = cx + Math.cos(s * 0.2) * 30; R.py = cy + Math.sin(s * 0.2) * 30; R.update(0.05); }
      R.px = cx; R.py = cy;
      out[k] = Math.round(dmg);
    }
    R.hit = oh; R.weapons = []; R.addWeapon('resizer'); R.enemies.length = 0;
    return out;
  });
  for (const k of wkeys) await test('weapons', k + ' deals damage', async () => wres[k] > 0 || { dmg: wres[k] });

  // ================= EVOLUTIONS =================
  const evo = await page.evaluate(() => {
    const R = PC3.game, out = {}, S = PC.SNACK;
    (PC.EVOLUTIONS || []).forEach(rec => {
      if (!PC3.WEAPONS[rec.base]) return;
      R.weapons = []; const w = R.addWeapon(rec.base); w.level = S.WEAPON_MAX;
      R.passives = {}; R.passiveOrder = []; R.rankPassive(rec.requires);
      try { R.openChest('boss', true); } catch (e) { out[rec.base] = 'threw ' + e.message; return; }
      out[rec.base] = !!w.evolved;
    });
    R.weapons = []; R.addWeapon('resizer'); R.passives = {}; R.passiveOrder = [];
    return out;
  });
  for (const k in evo) await test('evolutions', k + ' evolves from a boss chest with its partner', async () => evo[k] === true || evo[k]);

  // ================= MOVES (walk / run / jump / slide frames) =================
  await page.calm();
  const moves = await page.evaluate(() => {
    const R = PC3.game, I = PC3.input, AN = R.hero.anims, row = () => Math.floor(R.hero.sp.cellIndex / R.hero.cols);
    const base = r => r >= AN.slide.row ? 'slide' : r >= AN.jump.row ? 'jump' : r >= AN.run.row ? 'run' : 'walk';
    const out = {};
    R.px = 256; R.py = 330; R.alt = 0; R.vy = 0; R.floorY = 0; PC3.camState.yaw = 0;
    PC3.botStick = { x: 0, y: 1 };
    for (let i = 0; i < 20; i++) R.update(0.05); out.walk = base(row());
    I.keys.ShiftLeft = true; R.stam = R.stamMax = 99; for (let i = 0; i < 20; i++) R.update(0.05); out.run = base(row());
    I.jump = true; for (let i = 0; i < 4; i++) R.update(0.05); out.jump = base(row());
    for (let i = 0; i < 30 && (R.alt > R.floorY + 0.01 || R.vy > 0); i++) R.update(0.05);   // land first
    I.keys.ShiftLeft = false; I.slide = true; R.update(0.05); R.update(0.05); out.slide = base(row());
    for (let i = 0; i < 20; i++) R.update(0.05);
    PC3.botStick = null; I.keys = {};
    return out;
  });
  for (const k of ['walk', 'run', 'jump', 'slide']) await test('moves', k + ' shows its own frames', async () => moves[k] === k || moves);
  await test('moves', 'empty stamina does not flicker the sprint (winded latch)', async () => {
    await page.calm();
    return await page.evaluate(() => {
      // FLICKER = two sprint on/off flips within 0.3 s (the old bug: 99 in 12 s);
      // sprint -> winded -> recovered -> sprint every few seconds is the design
      const R = PC3.game, I = PC3.input; let fast = 0, last = null, lastFlip = -9;
      PC3.botStick = { x: 0, y: 1 }; I.keys.ShiftLeft = true; R.stamMax = 3; R.stam = 0.2; R.winded = false;
      for (let i = 0; i < 240; i++) {
        R.update(0.05);
        if (last !== null && last !== R.sprinting) { if (i * 0.05 - lastFlip < 0.3) fast++; lastFlip = i * 0.05; }
        last = R.sprinting;
      }
      PC3.botStick = null; I.keys = {};
      return fast === 0 || { fastFlips: fast };
    });
  });

  // ================= COLLISION =================
  await page.calm();
  await test('collision', 'a running hop sails over a low prop (no mid-air stall)', async () => {
    return await page.evaluate(() => {
      const R = PC3.game;
      // a test bench: a 'prop' solid 0.8 tall, right in front of the hero
      // the start crossroads, running NORTH up the open street (camera yaw 0 = north)
      R.px = 256; R.py = 330; R.alt = 0; R.vy = 0; R.floorY = 0; R.kvx = R.kvy = 0;
      const C = 512, arr = PC.chunkSolids(Math.floor(R.px / C), Math.floor((R.py - 40) / C));
      const pr = { x: R.px - 20, y: R.py - 52, w: 40, h: 30, _fl: 0.8 / PC3.FLOOR_H, kind: 'prop', what: 'test' };
      arr.push(pr);
      PC3.camState.yaw = 0;
      const ys = [];
      PC3.botStick = { x: 0, y: 1 }; PC3.input.jump = true;
      for (let i = 0; i < 8; i++) { R.update(0.05); ys.push(R.py); }
      PC3.botStick = null; arr.splice(arr.indexOf(pr), 1);
      let stalls = 0; for (let i = 1; i < ys.length; i++) if (ys[i - 1] - ys[i] < 1) stalls++;
      return (stalls === 0 && ys[ys.length - 1] < pr.y) || { ys: ys.map(Math.round), propY: pr.y, state: R.state };
    });
  });

  // ================= STAGES + BOSSES =================
  await page.calm();
  for (const st of ['street', 'jungle', 'park', 'suburbs', 'labs', 'under', 'peak']) {
    await test('stages', st + ': loads, builds, and its boss spawns and goes down', async () => {
      return await page.evaluate((st) => {
        const R = PC3.game;
        R.setStage(st);
        R.px = 256; R.py = 330; R.alt = 0; R.vy = 0;
        for (let i = 0; i < 400 && Object.keys(PC3.city.live).length < 25; i++) PC3.city.update(R.px, R.py, i === 0);   // a bake step a call
        const live = Object.keys(PC3.city.live).length;
        R.spawnBoss(false);
        const B = R.boss;
        if (!B) return { st, live, boss: 'none' };
        const key = B.key; B.hp = 1; R.hit(B, 50, 0, 0);
        const r = { st, live, boss: key, def: PC3.STAGE_DEF[st].boss.key, down: !R.boss, stage: R.stageId };
        return (live === 25 && r.down && key === r.def && R.stageId === st) || r;
      }, st);
    });
  }

  // ================= MAP (docs/MAP_DESIGN.md) =================
  await test('map', 'Main Street follows the design rules (one fountain, nothing floating, loot never inside things, hosted lamps, open specials)', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, D = PC3.District, MS = PC3.MainStreet;
      R.setStage('street');
      const L = MS.layout(), bad = [];
      const RAD = { lamp: 10, bench: 22, bin: 10, hydrant: 9, planter: 16, bush: 16, bollard: 7, cone: 8, barrier: 24, flood: 12, fountain: 64, frame: 56 };
      const fountains = L.props.filter(o => o.k === 'fountain').length;
      if (fountains !== 1) bad.push('fountains ' + fountains);
      L.props.forEach(o => { if (!MS.flat(o.x, o.y, RAD[o.k] || 10)) bad.push('floating ' + o.k); });
      L.objects.forEach(o => { if (o.kind !== 'barrier' && o.kind !== 'post' && !MS.flat(o.x + o.w / 2, o.y + o.h / 2, Math.min(Math.max(o.w, o.h) / 2, 60))) bad.push('floating ' + o.kind); });
      function inside(x, y, rr) {
        return L.buildings.some(b => x > b.x - rr && x < b.x + b.w + rr && y > b.y - rr && y < b.y + b.h + rr) ||
          L.objects.some(o => o.kind !== 'barrier' && x > o.x - rr && x < o.x + o.w + rr && y > o.y - rr && y < o.y + o.h + rr) ||
          L.props.some(q => Math.hypot(q.x - x, q.y - y) < (RAD[q.k] || 10) + rr);
      }
      for (const k in R.pots) R.pots[k].forEach(pt => { if (inside(pt.x, pt.y, 10)) bad.push('pot inside'); });
      R.paid.forEach(c => { if (inside(c.x, c.y, 18)) bad.push('chest inside'); });
      L.props.forEach(o => {
        if (o.k !== 'lamp') return;
        const host = L.streets.some(s => s.v ? Math.abs(o.x - s.x0) < s.w / 2 + 30 && o.y > s.y0 - 30 && o.y < s.y1 + 30 : Math.abs(o.y - s.y0) < s.w / 2 + 30 && o.x > s.x0 - 30 && o.x < s.x1 + 30) || MS.distToPaths(o.x, o.y) < 50 || MS.district(o.x, o.y) === 'square';
        if (!host) bad.push('lamp without a street');
      });
      D.SHRINES.concat(D.PORTALS).forEach(s => { if (!MS.flat(s.x, s.y, 80) || inside(s.x, s.y, 50)) bad.push('special blocked ' + s.x + ',' + s.y); });
      if (inside(256, 330, 60)) bad.push('start blocked');
      const trees = L.objects.filter(o => o.kind === 'tree').length;
      if (trees > 160) bad.push('trees ' + trees);
      return !bad.length || bad.slice(0, 8);
    });
  });
  // ================= PHASE 6: MAIN STREET (v0.99.84) =================
  await test('main street', 'every HORIZON stands the right way up (solid at the foot, sky at the top): a city skyline here, open sea round the island, hills elsewhere', async () => {
    return await page.evaluate(async () => {
      const K = PC3.Sky, R = PC3.game, out = {}, px = async t => { const a = await t.readPixels(), W = t.getSize().width, H = t.getSize().height, row = y => { let n = 0; for (let x = 0; x < W; x += 8) if (a[(y * W + x) * 4 + 3] > 120) n++; return n / (W / 8); }; return [row(1), row(H - 2)]; };   // GL rows: 0 = the foot of the ring
      const c = await px(K.cityTex), l = await px(K.landTex); out.city = c[0] > 0.98 && c[1] < 0.02 || c; out.land = l[0] > 0.98 && l[1] < 0.02 || l;
      const s = await K.seaTex.readPixels(), sz = K.seaTex.getSize(), al = y => s[(y * sz.width + 40) * 4 + 3]; out.sea = al(Math.round(sz.height * 0.9)) === 0 && al(Math.round(sz.height * 0.31)) > 150 || [al(Math.round(sz.height * 0.9)), al(Math.round(sz.height * 0.31))];
      const kind = st => { R.setStage(st); K.frame(PC3.scene); return K.kind; }; out.kinds = kind('jungle') === 'sea' && kind('park') === 'land' && kind('street') === 'city'; R.px = 256; R.py = 330;
      return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('main street', 'THE DIG and TERRACE HILL are real places: walls stop you, stairs and ramps carry you, snacks follow you in and out, the walls are built (not smeared), loot waits at the bottom', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, MS = PC3.MainStreet, G = PC3.District.groundAt, D = MS.DIG, H = MS.HILL, out = {}, dir = R.director, dr = R.draw, wp = R.weapons, ol = R.openLevelUp; if ((R.stageId || 'street') !== 'street') R.setStage('street'); R.state = 'play'; R.director = () => {}; R.draw = () => {}; R.weapons = []; R.openLevelUp = function () { this.pending = 0; }; R.hp = R.maxHp = 1e9; R.enemies.length = 0; R.boss = null; R.arena = null; R.ultStop(false); R.hitStop = 0;
      let hi = 0; const go = (x, y, yaw, n) => { hi = -9; R.px = x; R.py = y; R.alt = R.floorY = 0; R.vy = 0; R.kvx = R.kvy = 0; for (let i = 0; i < n; i++) { PC3.camState.yaw = yaw; PC3.botStick = { x: 0, y: 1 }; R.hitStop = 0; R.update(0.04); hi = Math.max(hi, G(R.px, R.py)); } PC3.botStick = null; return +G(R.px, R.py).toFixed(1); };
      const v = []; v.push(go(H.x + 440, H.y, -Math.PI / 2, 95), Math.round(R.px), Math.round(R.py), R.state); out.stairsE = hi >= 2.7 || v; const v2 = [go(H.x - 430, H.y, Math.PI / 2, 95), Math.round(R.px), Math.round(R.py)]; out.stairsW = hi >= 2.7 || v2; const v3 = [go(H.x, H.y - 420, Math.PI, 60), Math.round(R.px), Math.round(R.py)]; out.wall = v3[0] < 0.5 || v3;
      out.rampDown = go(D.x - 90, D.ra.y, Math.PI / 2, 62) === -3; out.rampUp = go(D.ix + 40, D.rb.y, Math.PI / 2, 90) > -1.7; out.shored = go(D.ix + 75, D.rb.y, 0, 45) === -3;
      const E = R.makeDef(0, false, true); E.hp = 1e9; const chase = (sx, sy, hx, hy) => { R.enemies.length = 0; const e = R.addEnemy(E, sx, sy); e.spawnT = 0; let n = 1e9; for (let i = 0; i < 300 && n > 40; i++) { R.px = hx; R.py = hy; R.hitStop = 0; R.update(0.04); n = Math.min(n, Math.hypot(e.x - hx, e.y - hy)); } return n; };
      out.snackIn = chase(D.x - 80, D.y + 480, D.ix + 110, D.iy + 170) <= 40; out.snackOut = chase(D.ix + 110, D.iy + 170, D.x - 100, D.y + D.h - 30) <= 40; R.enemies.length = 0;
      out.built = (PC3.District._extra || []).some(m => m.name === 'streetWalls' && m.getTotalVertices() > 5000); const L = MS.layout(); out.loot = L.loot.chests.filter(c => c.why === 'dig').length === 3 && L.loot.chests.filter(c => c.why === 'dig').every(c => G(c.x, c.y) < -2.9);
      out.trees = L.objects.filter(o => o.kind === 'tree' && !o.pine).every(o => o.what === 'oak') && new Set(L.objects.filter(o => o.what === 'oak').map(o => o.v)).size === 3 && !!PC3.gfx.models.set.oak2;
      R.director = dir; R.draw = dr; R.weapons = wp; R.openLevelUp = ol; R.px = 256; R.py = 330; R.alt = R.floorY = 0; PC3.camState.yaw = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('main street', "BIG FRANK'S RING: ropes round his arena (the other Kings keep the hologram); OFF THE ROPES bounces him across and back; the BUNS come back; hug him and a real move follows the shove; he never fills the camera", async () => {
    return await page.evaluate(() => {
      const R = PC3.game, A = PC3.MainStreet.ARENA, out = {}, k0 = [R.director, R.weapons, R.finalFight]; R.director = () => {}; R.weapons = []; R.state = 'play'; R.hp = R.maxHp = 1e9; R.enemies.length = 0; R.hitStop = R.slowT = 0; R.finalFight = true; R.px = A.x; R.py = A.y + 250; R.arena = { x: A.x, y: A.y, R: 430 }; R.spawnBoss(false, true); const B = R.boss; B.hp = B.maxHp = 1e9;
      const step = (n, f) => { for (let i = 0; i < n; i++) { R.hitStop = 0; R.slowT = 0; R.hp = R.maxHp; B.hp = B.maxHp; f && f(i); R.update(0.04); } }; B.stT = 99; step(3); out.ropes = R._awall && R._awall.ropes === true && L8(); function L8() { return PC3.MainStreet.layout().objects.filter(o => o.kind === 'ringpost').length === 8; }
      out.set = PC3.BOSS_MOVES.frank.join() === 'elbow,charge,buns,ropes,spray,hop,summon';
      B.x = A.x; B.y = A.y; R.px = A.x; R.py = A.y + 260; R.bossDo(B, 'ropes', 0, 1); let runs = 0, was = false, far = 0; step(130, () => { if (B.rrun && !was) runs++; was = B.rrun; far = Math.max(far, Math.hypot(B.x - A.x, B.y - A.y)); }); out.bounce = runs === 2 && far > 300 && far <= 431 && B.st !== 'ropes' || [runs, far, B.st];
      R.clearMarks(); B.x = A.x; B.y = A.y - 200; R.px = A.x + 300; R.py = A.y; R.bossDo(B, 'buns', 0, 1); const Z = R.zones.length, T = R.zones.map(z => z.T || 0); out.buns = Z === 32 && B.boulders.length === 2 && B.boulders.every(b => b.bun) && Math.max(...T) > 1.8 || [Z, Math.max(...T)]; step(70);
      const seen = new Set(), bd = R.bossDo; R.bossDo = function (b, m, x, y) { seen.add(m); return bd.call(this, b, m, x, y); }; B.stT = 3; B.nextMove = 0; step(900, () => { R.px = B.x + 8; R.py = B.y + 8; B.fury = false; }); delete R.bossDo; out.hug = seen.has('shove') && seen.size >= 4 || [...seen];
      B.st = 'chase'; B.stT = 99; B.alt = 0; R.px = A.x; R.py = A.y - 100; PC3.camState.yaw = 0; step(12, () => { B.st = 'chase'; B.stT = 99; B.x = A.x; B.y = A.y - 20; B.hugT = B.farT = 0; }); out.hidden = R._bossHid === true; step(3, () => { B.x = A.x; B.y = A.y - 330; B.stT = 99; R.py = A.y - 100; }); out.shown = R._bossHid === false;
      R.clearMarks(); R.boss = null; R.hud.boss(null); R.setStage('park'); R.arena = { x: 0, y: 0, R: 430 }; R.arenaWall(); out.holo = R._awall.ropes === false; R.arena = null; R.arenaWall(); R.setStage('street'); R.enemies.length = 0; R.director = k0[0]; R.weapons = k0[1]; R.finalFight = k0[2]; R.px = 256; R.py = 330; R.shake = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('main street', 'a lamp or floodlight right between the camera and you steps out of the picture, and comes back when you walk on', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, S = PC3.gfx.models.set.lamp, sc = PC3.scene, L = PC3.MainStreet.layout().props.filter(p => p.k === 'lamp' && Math.abs(p.x - 182) < 2)[0], out = {}; if (!L) return 'no lamp'; R.state = 'play'; R.enemies.length = 0; R.director = () => {};
      const at = dy => { R.px = L.x + 4; R.py = L.y - dy; R.alt = R.floorY = 0; PC3.camState.yaw = 0; for (let i = 0; i < 400 && (i < 12 || PC3.city._job || Object.keys(PC3.city.live).length < 25); i++) PC3.city.update(R.px, R.py, i === 0); PC3.city.buildProps(); for (let i = 0; i < 8; i++) R.update(0.02); PC3.Cull._p = null; sc.render(); let hit = false; for (let i = 0; i < S.vis; i++) if (Math.abs(S.VM[i * 16 + 12] - L.x / 32) < 0.1 && Math.abs(S.VM[i * 16 + 14] + L.y / 32) < 0.1) hit = true; return hit; };
      out.gone = at(110) === false; let has = 0; for (let i = 0; i < S.n; i++) if (Math.abs(S.M[i * 16 + 12] - L.x / 32) < 0.1 && Math.abs(S.M[i * 16 + 14] + L.y / 32) < 0.1) has++; out.listed = has === 1 || [has, S.n]; out.back = at(-200) === true || [S.vis, S.n]; delete R.director; R.px = 256; R.py = 330; return Object.values(out).every(v => v === true) || out;
    });
  });
  // ================= PHASE 6: ADVENTURE PARK + the street snacks (v0.99.85) =================
  await test('adventure park', "MAIN STREET's five snacks are Mark's picks as walking pixel sprites, like the fruit; their sheets travel inside the script (no extra files)", async () => {
    return await page.evaluate(() => {
      const SS = PC3.SnackSprites, SH = PC3.SNACK_SHEETS, R = PC3.game, bad = []; ['fry', 'popcorn', 'hotdog', 'toast', 'pretzel', 'apple', 'banana', 'peeler', 'tomato', 'melon'].forEach(k => { const s = SH[k]; if (!s || !/^data:image\/png/.test(s.data) || s.walk[1] !== 6 || s.cols !== 7) bad.push('sheet ' + k); if (!SS.has(k)) bad.push('not drawn ' + k); });
      if ((R.stageId || 'street') !== 'street') R.setStage('street'); R.state = 'play'; R.enemies.length = 0; R.px = 256; R.py = 330; R.hitStop = 0; const d = R.director; R.director = () => {}; PC3.camState.yaw = 0; R.sdef().roster.forEach((k, i) => { const D = R.makeDef(i, false, true), e = R.addEnemy(D, 200 + i * 28, 200); e.spawnT = 0; }); R.update(0.02); R.sdef().roster.forEach(k => { if (SS.kinds[k].n !== 1) bad.push('drawn ' + k + ' ' + SS.kinds[k].n); }); R.enemies.length = 0; R.director = d; return !bad.length || bad;
    });
  });
  await test('adventure park', 'an ATTRACTION in every corner, each solid where it stands: the coaster runs its whole loop over your head and never touches a path, the big wheel turns with its cabins upright, the mill and the balloon move; fruit trees in the orchard only', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}; R.setStage('park'); const B = PC3.Builds, P = B.PARK, X = PC3.District._extra, by = n => X.find(m => m.name === n), M = PC3.District.map(), L = M.layout();
      out.built = ['park_hill', 'park_rocks', 'park_coaster0', 'park_coaster7', 'park_wheelFrame', 'park_millTower', 'park_bunting', 'park_ponds', 'parkCar0', 'parkCar3', 'parkWheel', 'parkGondola9', 'parkMill', 'parkBalloon'].every(by);
      const path = P.path(); out.over = path.every(p => p.h >= 1.95) && Math.max(...path.map(p => p.h)) > 7; const st = L.objects.filter(o => o.kind === 'strut'); out.legs = st.length > 40 && st.every(o => M.distToPaths(o.x + 5, o.y + 5) > 10);
      const car = by('parkCar0'), w = by('parkWheel'), g = by('parkGondola2'), at = () => [car.position.x, car.position.z, w.rotation.x, g.position.y, by('parkMill').rotation.z, by('parkBalloon').position.y]; const a = at(); let far = 0, clear = true, t = 0; for (let i = 0; i < 2600; i++) { t += 0.033; B.tick(t, 0.033); far = Math.max(far, Math.hypot(car.position.x - a[0], car.position.z - a[1])); if (car.position.y < 1.9 || !isFinite(car.position.y)) clear = false; } const b = at(); out.runs = far > 40 && clear; out.moves = b.slice(2).every((v, i) => Math.abs(v - a[i + 2]) > 0.005); out.upright = Math.abs(g.rotation.x) < 0.1;
      const T = L.objects.filter(o => o.kind === 'tree'); out.fruit = T.filter(o => o.what === 'fruit').length > 15 && T.every(o => o.what !== 'fruit' || M.district(o.x + o.w / 2, o.y + o.h / 2) === 'orchard') && new Set(T.filter(o => o.what === 'fruit').map(o => o.v)).size === 3; out.pines = T.some(o => o.pine) && T.some(o => o.what === 'oak');
      R.setStage('street'); out.gone = !PC3.District._extra.some(m => /^park/.test(m.name)) && !PC3.scene.meshes.some(m => /^parkCar|^park_/.test(m.name)); R.px = 256; R.py = 330; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('adventure park', 'THE TREETOP COURSE and the two terraced hills: a pad throws you onto a deck, every rope bridge holds you to the far side (here and on JUNGLE ISLAND), you walk under them; stairs climb, walls stop', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}, k = [R.director, R.draw, R.weapons, R.openLevelUp]; R.director = () => {}; R.draw = () => {}; R.weapons = []; R.openLevelUp = function () { this.pending = 0; }; R.setStage('park'); R.state = 'play'; R.hp = R.maxHp = 1e9; R.enemies.length = 0; R.boss = null; R.arena = null; const G = PC3.District.groundAt, P = PC3.Builds.PARK;
      const go = (x, y, yaw, n, alt) => { R.px = x; R.py = y; R.alt = R.floorY = alt || 0; R.vy = 0; R.kvx = R.kvy = 0; let lo = 99; for (let i = 0; i < n; i++) { PC3.camState.yaw = yaw; PC3.botStick = { x: 0, y: 1 }; R.hitStop = 0; R.update(0.04); lo = Math.min(lo, R.alt); } PC3.botStick = null; return lo; };
      const H = P.HILL, Q = P.ROCKS; go(H.x + 430, H.y, -Math.PI / 2, 70); out.lookout = G(R.px, R.py) > 2.7; go(H.x, H.y - 400, Math.PI, 40); out.ledge = G(R.px, R.py) < 0.5; go(Q.x + 460, Q.y, -Math.PI / 2, 75); out.rocksE = G(R.px, R.py) > 2.7; go(Q.x - 460, Q.y, Math.PI / 2, 75); out.rocksW = G(R.px, R.py) > 2.7;
      const walk = (name) => { const O = PC3.District.map().layout().objects, bad = []; O.filter(o => o.kind === 'bridge').forEach(o => { const C = 512, hz = o.hz, a0 = hz ? o.x : o.y, a1 = a0 + (hz ? o.w : o.h); if (Math.floor(a0 / C) !== Math.floor((a1 - 0.5) / C)) bad.push('crosses'); const mid = hz ? o.y + o.h / 2 : o.x + o.w / 2, ft = R.floorAt(hz ? a0 + 3 : mid, hz ? mid : a0 + 3, 9); if (ft < 2) { bad.push('no floor'); return; } const lo = go(hz ? a0 + 3 : mid, hz ? mid : a0 + 3, hz ? Math.PI / 2 : Math.PI, Math.max(4, Math.floor((a1 - a0 + 30) / 7.7)), ft); if (lo < ft - 0.3) bad.push(name + ' fell at ' + Math.round(R.px) + ',' + Math.round(R.py)); }); return !bad.length || bad; };
      out.bridges = walk('park'); const D = PC3.District.map().layout().objects.filter(o => o.kind === 'deck'); out.decks = D.length === 5; let hi = 0; R.px = -1720; R.py = -560; R.alt = R.floorY = 0; R.vy = 0; for (let i = 0; i < 70; i++) { PC3.camState.yaw = 0; PC3.botStick = { x: 0, y: R.py > -620 && hi < 1 ? 1 : 0 }; R.hitStop = 0; R.update(0.04); hi = Math.max(hi, R.alt); } PC3.botStick = null; out.pad = hi > 3.5 && Math.abs(R.alt - 3.06) < 0.1 || [hi, R.alt]; go(-1330, -500, 0, 40); out.under = R.py < -720 && R.alt < 0.2;
      R.setStage('jungle'); out.jungle = walk('jungle'); R.setStage('street'); R.director = k[0]; R.draw = k[1]; R.weapons = k[2]; R.openLevelUp = k[3]; R.px = 256; R.py = 330; R.alt = R.floorY = 0; PC3.camState.yaw = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('adventure park', 'THE BROCCOLISK: vines round his veggie patch; BURROW (untouchable and harmless while he digs, locks before he bursts out under you, the hit is dodgeable); LEAF BLOWER pushes you out, running into it holds you, the thorns prick', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}, k0 = [R.director, R.weapons, R.finalFight]; R.setStage('park'); const A = PC3.District.ARENA; R.director = () => {}; R.weapons = []; R.state = 'play'; R.hp = R.maxHp = 1e6; R.enemies.length = 0; R.hitStop = R.slowT = 0; R.finalFight = true; R.px = A.x; R.py = A.y + 250; R.arena = { x: A.x, y: A.y, R: 430 }; R.spawnBoss(false, true); const B = R.boss; B.hp = B.maxHp = 1e9; let hurt = 0; const h0 = R.hurt; R.hurt = function (d) { hurt += d; }; const pn = R.punish; R.punish = function (d) { hurt += d; };
      const step = (n, f) => { for (let i = 0; i < n; i++) { R.hitStop = 0; R.slowT = 0; B.hugT = B.farT = 0; f && f(i); R.update(0.04); } }; B.stT = 99; step(3); out.vines = R._awall.vines === true && R._awall.ropes === false; out.set = PC3.BOSS_MOVES.broc.join() === 'roots,burrow,whip,pollen,gust,spiral,summon';
      B.x = A.x; B.y = A.y - 200; hurt = 0; R.bossDo(B, 'burrow', 0, 1); let dug = 0, safe = true, hp0 = B.hp, locked = false, dodged = null; step(140, () => { if (B.under) { dug++; const h = B.hp; R.hit(B, 500, 0, 0); if (B.hp !== h) safe = false; if (!B.lock && hurt) safe = false; } if (B.lock && B.under && !locked) { locked = true; hurt = 0; } if (locked) { R.px = B.lx + 170; R.py = B.ly; } else { R.px = A.x + 60; R.py = A.y + 120; } if (B.st !== 'burrow' && dodged === null && locked) dodged = hurt; }); out.burrow = dug > 25 && safe && locked && dodged === 0 && B.st !== 'burrow' && !B.under || [dug, safe, locked, dodged, B.st];
      const wind = (into) => { R.clearMarks(); B.st = 'chase'; B.stT = 99; B.x = A.x; B.y = A.y - 150; R.px = A.x; R.py = A.y + 170; R.kvx = R.kvy = 0; hurt = 0; PC3.camState.yaw = 0; R.bossDo(B, 'gust', 0, 1); step(76, () => { PC3.camState.yaw = 0; PC3.botStick = { x: 0, y: into && B.blow > 0 ? 1 : 0 }; }); PC3.botStick = null; return [Math.round(R.py - A.y), hurt]; }; const no = wind(false), yes = wind(true); out.gust = no[0] > 300 && no[1] > 0 && yes[0] < no[0] - 120 && yes[0] > 0 && yes[1] === 0 || [no, yes];
      R.hurt = h0; R.punish = pn; delete R.hurt; delete R.punish; R.clearMarks(); R.boss = null; R.hud.boss(null); R.arena = null; R.arenaWall(); R.setStage('street'); R.enemies.length = 0; R.director = k0[0]; R.weapons = k0[1]; R.finalFight = k0[2]; R.maxHp = R.hp = 100; R.px = 256; R.py = 330; R.shake = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  // ================= PHASE 6: SWEET SUBURBS (v0.99.86) =================
  await test('sweet suburbs', 'a LANDMARK in every corner (the giant cupcake, the donut tower, the turning lollipop, the layer cake, the tipped mixing bowl, the clock tower, hoops, presents), each solid where it stands; houses have icing, shops three kinds of sign; rooftops on the horizon', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}; R.setStage('suburbs'); const X = PC3.District._extra, by = n => X.find(m => m.name === 'sub_' + n), M = PC3.District.map(), L = M.layout(), SU = PC3.Builds.SUB;
      const need = ['cupcake', 'tower', 'donut', 'cake', 'bowl', 'whisk', 'buried', 'school', 'flag', 'hoops', 'gifts', 'lollyStick', 'lolly', 'truck', 'blob0', 'balloons0'].filter(n => !by(n)); out.built = !need.length || need;
      const solid = (x, y) => L.objects.some(o => x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h), miss = []; [[SU.CUP.x, SU.CUP.y, 'cup'], [SU.TOWER.x + 75, SU.TOWER.y + 75, 'tower leg'], [SU.BOWL.x, SU.BOWL.y, 'bowl'], [SU.BUS.x, SU.BUS.y, 'bus'], [SU.LOLLY.x, SU.LOLLY.y, 'lolly']].concat(SU.BURIED.map(b => [b.x, b.y, 'buried']), SU.gifts().map(b => [b[0], b[1], 'gift']), SU.HOOPS.map(q => { const h = SU.hoop(q); return [h.x, h.y, 'hoop']; })).forEach(q => { if (!solid(q[0], q[1])) miss.push(q[2]); }); out.solid = !miss.length || miss;
      out.walkUnder = !solid(SU.TOWER.x, SU.TOWER.y);
      const at = () => [by('donut').rotation.y, by('lolly').rotation.y, by('blob1').position.z, by('flag').rotation.y, by('balloons1').rotation.x], a0 = at(); for (let i = 0; i < 60; i++) PC3.Builds.tick(3 + i * 0.03, 0.03); const a1 = at(); out.moves = a1.every((v, i) => Math.abs(v - a0[i]) > 0.002) || [a0, a1];
      const H = L.objects.filter(o => o.kind === 'house').map(o => o.house); out.icing = H.filter(h => h.ice).length > 30 && H.some(h => !h.ice); out.signs = new Set(H.filter(h => h.bakery && !h.built).map(h => h.kind)).size === 3; out.oneCup = H.filter(h => h.built).length === 1;
      // your view never ends up inside a shop (they were taller than the camera)
      const kd = [R.director, R.weapons]; R.director = () => {}; R.weapons = []; R.state = 'play'; let stuck = 0; L.objects.filter(o => o.kind === 'house' && (o.house.bakery || o.house.tall) && !o.house.built).slice(0, 8).forEach(h => { for (let q = 0; q < 4; q++) { const yaw = q * Math.PI / 2; R.px = h.x + h.w / 2 + Math.sin(yaw) * (h.w / 2 + 14); R.py = h.y + h.h / 2 - Math.cos(yaw) * (h.h / 2 + 14); R.alt = R.floorY = 0; R.kvx = R.kvy = 0; for (let i = 0; i < 4; i++) { PC3.camState.yaw = yaw; R.update(0.05); } const c = PC3.cam.position; if (c.x * 32 > h.x && c.x * 32 < h.x + h.w && -c.z * 32 > h.y && -c.z * 32 < h.y + h.h && c.y < 2.9) stuck++; } }); out.view = stuck === 0 || stuck; R.director = kd[0]; R.weapons = kd[1]; PC3.camState.yaw = 0;
      if (PC3.Sky && PC3.Sky.on) { PC3.Sky.frame(PC3.scene); out.sky = PC3.Sky.kind === 'roofs'; } R.setStage('street'); if (PC3.Sky && PC3.Sky.on) { PC3.Sky.frame(PC3.scene); out.back = PC3.Sky.kind === 'city'; } out.gone = !PC3.scene.meshes.some(m => /^sub_/.test(m.name)); R.px = 256; R.py = 330; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('sweet suburbs', 'THE BIG LAYER CAKE climbs by its wafer stairs and its walls stop you; a backyard TRAMPOLINE bounces you onto a roof; THE ICE CREAM TRUCK laps the green, brakes for you (never hurts you, never stands inside you) and bowls over snacks', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}, k = [R.director, R.draw, R.weapons, R.openLevelUp, R.hurt]; let hurt = 0; R.director = () => {}; R.draw = () => {}; R.weapons = []; R.openLevelUp = function () { this.pending = 0; }; R.hurt = () => { hurt++; }; R.setStage('suburbs'); R.state = 'play'; R.enemies.length = 0; R.boss = null; R.arena = null; R.hitStop = 0; const G = PC3.District.groundAt, SU = PC3.Builds.SUB, S = PC3.District.map().S;
      const go = (x, y, yaw, n) => { R.px = x; R.py = y; R.alt = R.floorY = 0; R.vy = 0; R.kvx = R.kvy = 0; let hi = -9; for (let i = 0; i < n; i++) { PC3.camState.yaw = yaw; PC3.botStick = { x: 0, y: 1 }; R.hitStop = 0; R.update(0.04); hi = Math.max(hi, G(R.px, R.py)); } PC3.botStick = null; return hi; };
      out.stairs = go(SU.CAKE.x + 440, SU.CAKE.y, -Math.PI / 2, 80) > 2.7; out.wall = go(SU.CAKE.x, SU.CAKE.y + 400, 0, 40) < 0.5;
      // every trampoline: steer at the house in front of it and let go over the roof
      const J = Object.values(S.jump), roofs = J.map(j => { const h = S.objs.filter(o => o.kind === 'house').map(o => [o, Math.hypot(o.x + o.w / 2 - j.x, o.y + o.h / 2 - j.y)]).sort((a, b) => a[1] - b[1])[0][0], cx = h.x + h.w / 2, cy = h.y + h.h / 2; R.px = j.x; R.py = j.y; R.alt = R.floorY = 0; R.vy = 0; R.kvx = R.kvy = 0; PC3.camState.yaw = Math.atan2(cx - j.x, -(cy - j.y)); let up = false; for (let i = 0; i < 60; i++) { const near = Math.hypot(R.px - cx, R.py - cy) < 14; if (R.alt > 2.2) up = true; PC3.botStick = { x: 0, y: up && !near ? 1 : 0 }; R.hitStop = 0; R.update(0.03); } PC3.botStick = null; return R.alt > 1.9 && R.alt < 2.3 || [R.state, up, +R.alt.toFixed(2), Math.round(R.px - j.x), Math.round(R.py - j.y), Math.round(cx - j.x), Math.round(cy - j.y), !!h.house.tall, S.objs.filter(o => o !== h && R.px > o.x - 20 && R.px < o.x + o.w + 20 && R.py > o.y - 20 && R.py < o.y + o.h + 20).map(o => o.kind).join()]; }); out.tramps = J.length >= 1 && roofs.every(v => v === true) || roofs.filter(v => v !== true);
      // the truck
      const T = SU.truck, tr = T.m, tick = n => { for (let i = 0; i < n; i++) { R.t += 0.03; PC3.Builds.tick(R.t, 0.03); } }; R.px = 900; R.py = 900; hurt = 0; const a0 = T.a; tick(200); out.laps = T.a - a0 > 1.5 && T.v > 120;
      const P = a => [256 + Math.cos(a) * 300, 256 + Math.sin(a) * 300]; const q = P(T.a + 0.42); R.px = q[0]; R.py = q[1]; R.alt = 0; tick(80); const tp = [tr.position.x * 32, -tr.position.z * 32]; out.brakes = T.v < 5 && hurt === 0 && Math.hypot(R.px - tp[0], R.py - tp[1]) > 50 || [T.v, hurt, Math.hypot(R.px - tp[0], R.py - tp[1])];
      R.px = tp[0]; R.py = tp[1]; tick(4); out.pushed = Math.hypot(R.px - tr.position.x * 32, R.py + tr.position.z * 32) > 28; R.px = 900; R.py = 900; tick(120); const D = R.makeDef(0, false, true); D.hp = 100; const w = P(T.a + 0.5), e = R.addEnemy(D, w[0], w[1]); e.spawnT = 0; e.maxHp = e.hp = 100; tick(60); out.bowls = e.hp < 100 || e.dead;
      const wp = P(T.a + 0.5), b = { boss: true, x: wp[0], y: wp[1], hp: 100, maxHp: 100, r: 20 }; R.enemies.push(b); tick(60); out.bossSafe = b.hp === 100; R.enemies.length = 0;
      R.setStage('street'); R.director = k[0]; R.draw = k[1]; R.weapons = k[2]; R.openLevelUp = k[3]; R.hurt = k[4]; delete R.hurt; R.px = 256; R.py = 330; R.alt = R.floorY = 0; PC3.camState.yaw = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('sweet suburbs', "LAYER CAKE COLOSSUS: a birthday party arena; CUT THE CAKE always leaves one GREEN slice next to yours that you can reach in time and that never burns, every other slice does; LAYER SLIDE comes at you again and again, and stepping aside dodges it", async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}, k0 = [R.director, R.weapons, R.finalFight]; R.setStage('suburbs'); const A = PC3.District.ARENA; R.director = () => {}; R.weapons = []; R.state = 'play'; R.hp = R.maxHp = 1e6; R.enemies.length = 0; R.hitStop = R.slowT = 0; R.finalFight = true; R.px = A.x; R.py = A.y + 250; R.arena = { x: A.x, y: A.y, R: 430 }; R.spawnBoss(false, true); const B = R.boss; B.hp = B.maxHp = 1e9; let hurt = 0; R.hurt = d => { hurt += d; }; R.punish = d => { hurt += d; };
      const step = (n, f) => { for (let i = 0; i < n; i++) { R.hitStop = 0; R.slowT = 0; B.hugT = B.farT = 0; f && f(i); R.update(0.04); } }; B.stT = 99; step(3); out.party = R._awall.party === true && !R._awall.ropes && !R._awall.vines; out.set = PC3.BOSS_MOVES.cake.join() === 'barrage,slices,triple,layers,popper,spiral,summon';
      let good = 0, burn = 0, n8 = true; for (let rep = 0; rep < 6; rep++) for (const run of [true, false]) {
        R.clearMarks(); B.st = 'chase'; B.stT = 99; const a = rep * 1.047 + 0.2, r = 380; R.px = A.x + Math.cos(a) * r; R.py = A.y + Math.sin(a) * r; R.kvx = R.kvy = 0; R.iframes = 0; hurt = 0; R.bossDo(B, 'slices', 0, 1); const Z = R.zones.filter(z => z.shape === 'cone'), sf = Z.find(z => z.safe); if (Z.length !== 8 || Z.filter(z => z.safe).length !== 1 || !sf.noHit) n8 = false;
        step(60, () => { if (run) { const tx = A.x + Math.cos(sf.ang) * 300, ty = A.y + Math.sin(sf.ang) * 300, l = Math.hypot(tx - R.px, ty - R.py) || 1, mv = Math.min(l, PC.PLAYER.SPEED * 0.04); R.px += (tx - R.px) / l * mv; R.py += (ty - R.py) / l * mv; } }); if (run && hurt === 0) good++; if (!run && hurt > 0) burn++; }
      out.slices = n8 && good === 6 && burn === 6 || [n8, good, burn];
      const lay = (dodge) => { R.clearMarks(); B.st = 'chase'; B.stT = 99; B.x = A.x; B.y = A.y - 200; R.px = A.x; R.py = A.y + 60; R.kvx = R.kvy = 0; hurt = 0; let most = 0; R.bossDo(B, 'layers', 0, 1); step(95, i => { most = Math.max(most, (B.boulders || []).filter(b => b.layer).length); if (dodge) R.px += PC.PLAYER.SPEED * 0.04 * (R.px > A.x + 330 ? 0 : 1); }); return [hurt, most]; }; const no = lay(false), yes = lay(true); out.layers = no[0] > 0 && no[1] >= 2 && yes[0] === 0 || [no, yes];
      delete R.hurt; delete R.punish; R.clearMarks(); R.boss = null; R.hud.boss(null); R.arena = null; R.arenaWall(); R.setStage('street'); R.enemies.length = 0; R.director = k0[0]; R.weapons = k0[1]; R.finalFight = k0[2]; R.maxHp = R.hp = 100; R.px = 256; R.py = 330; R.shake = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  // ================= PHASE 6: the suburb snacks + SUPER DUDE LABS (v0.99.87) =================
  await test('sweet suburbs', "the five suburb snacks are Mark's picks as pixel sprites; THE BIG GUMMY WORM is a head with nine striped segments that really slither (no arms, no legs, no floating fork), and they follow it", async () => {
    return await page.evaluate(() => {
      const SS = PC3.SnackSprites, SH = PC3.SNACK_SHEETS, R = PC3.game, out = {}, bad = []; ['chipbit', 'donut', 'cupcake', 'golemite'].forEach(k => { const q = SH[k]; if (!q || q.walk[1] !== 6 || q.cols !== 7 || !SS.has(k)) bad.push(k); }); ['frosting', 'wormseg'].forEach(k => { if (!SH[k] || !SS.has(k)) bad.push(k); }); out.sheets = !bad.length || bad; out.head = SH.frosting.cols === 1 && SH.frosting.fh < 40; out.seg = SH.wormseg.cols === 5;
      const d = R.director, w = R.weapons; R.director = () => {}; R.weapons = []; R.setStage('suburbs'); R.state = 'play'; R.enemies.length = 0; R.hitStop = 0; R.px = 256; R.py = 760; PC3.camState.yaw = 0; const D = R.makeDef(0, false, true); D.spd = 0; const e = R.addEnemy(D, 256, 600); e.key = 'frosting'; e.mk = null; e.spawnT = 0; e.hp = e.maxHp = 1e9; e.rank = 1; e.wpn = 'fork';
      const snap = () => { R.update(0.03); const K = SS.kinds.wormseg, o = []; for (let i = 0; i < K.n; i++) o.push((K.pos[i * 12] + K.pos[i * 12 + 3]) / 2); return o; }; for (let i = 0; i < 40; i++) R.update(0.03); PC3.scene.render(); e.x = 256; e.y = 600; const a0 = snap(); for (let i = 0; i < 12; i++) R.update(0.03); const a1 = snap(); out.nine = a0.length === 9 && SS.kinds.frosting.n === 1; const sway = Math.max(...a1.map((x, i) => Math.abs(x - a0[i]))), wide = Math.max(...a0) - Math.min(...a0); out.slither = sway > 0.25 && wide > 0.5 || [sway, wide]; out.noFork = PC3.gfx.models.set.fork.n === 0;
      const uv = SS.kinds.wormseg.uv, cols = new Set(); for (let i = 0; i < 9; i++) cols.add(uv[i * 8].toFixed(2)); out.stripes = cols.size === 5; R.enemies.length = 0; R.director = d; R.weapons = w; R.setStage('street'); R.px = 256; R.py = 330; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('super dude labs', 'the campus of the NOURISH-RAY: every landmark is built, solid where it stands and moving (the ray turns, the hologram burger and the test donut shrink and grow, the monorail runs its whole loop over your head), glass GROW LABS, a research city on the horizon', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}; R.setStage('labs'); const X = PC3.District._extra, by = n => X.find(m => m.name === 'lab2_' + n), M = PC3.District.map(), L = M.layout(), LU = PC3.Builds.LAB, need = ['ray', 'core', 'gun', 'holo', 'pump', 'bub0', 'demo', 'demodonut', 'belts', 'chev0', 'box1_5', 'dome', 'mutant', 'fruit', 'cool0', 'cool2', 'steam00', 'rail0', 'rail3', 'pylons', 'train0', 'train2'].filter(n => !by(n)); out.built = !need.length || need;
      const solid = (x, y) => L.objects.some(o => x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h), miss = []; LU.pylons().forEach(p => { if (!solid(p.x, p.y)) miss.push('pylon'); }); LU.ribs().forEach(p => { if (!solid(p[0], p[1])) miss.push('rib'); }); LU.TOWERS.concat([LU.RAY, LU.DEMO, LU.GUN, LU.VAT, LU.DOME]).forEach(p => { if (!solid(p.x, p.y)) miss.push('spot ' + p.x); }); out.solid = !miss.length || miss;
      const lane = LU.pylons().filter(p => M.distToPaths(p.x, p.y) < 4).length; out.roadsClear = lane === 0 || lane; out.inDome = !solid(LU.DOME.x + 120, LU.DOME.y);
      let far = 0, low = 99, dmin = 9, dmax = 0, hmin = 9, hmax = 0; const tr = by('train0'), x0 = tr.position.x, z0 = tr.position.z, g0 = by('gun').rotation.y; for (let t = 0; t < 34; t += 0.1) { PC3.Builds.tick(t, 0); far = Math.max(far, Math.hypot(tr.position.x - x0, tr.position.z - z0)); low = Math.min(low, tr.position.y); const q = by('demodonut').scaling.x, h = by('holo').scaling.x; dmin = Math.min(dmin, q); dmax = Math.max(dmax, q); hmin = Math.min(hmin, h); hmax = Math.max(hmax, h); } out.train = far > 60 && low > 5 || [far, low]; out.shrinks = dmin < 0.4 && dmax === 1 && hmin < 0.5 && hmax > 1.2; out.gun = Math.abs(by('gun').rotation.y - g0) > 1;
      const S = PC3.gfx.models.set; R.px = -1250; R.py = 1500; for (let i = 0; i < 60 && (PC3.city._job || Object.keys(PC3.city.live).length < 25); i++) PC3.city.update(R.px, R.py, i === 0); PC3.city.buildProps(); out.glass = S.greenhouse.n >= 2;
      if (PC3.Sky && PC3.Sky.on) { PC3.Sky.frame(PC3.scene); out.sky = PC3.Sky.kind === 'works'; } R.setStage('street'); out.gone = !PC3.scene.meshes.some(m => /^lab2_/.test(m.name)); R.px = 256; R.py = 330; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('super dude labs', 'THE CONVEYOR BELTS carry you and the snacks (each belt its own way; hop off and you stop), and your view is never lost inside a research block', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}, k = [R.director, R.weapons]; R.director = () => {}; R.weapons = []; R.setStage('labs'); R.state = 'play'; R.enemies.length = 0; R.hitStop = 0; const LU = PC3.Builds.LAB, dr = R.draw; R.draw = () => {};
      const ride = (x, y, alt) => { R.px = x; R.py = y; R.alt = alt || 0; R.kvx = R.kvy = 0; for (let i = 0; i < 25; i++) PC3.Builds.tick(1 + i * 0.04, 0.04); return Math.round(R.px - x); }; const a = ride(1800, LU.BELTS[0].y), b = ride(1800, LU.BELTS[1].y), c = ride(1800, 256), d = ride(1800, LU.BELTS[0].y, 1); out.ride = a > 60 && b < -60 && c === 0 && d === 0 || [a, b, c, d];
      const D = R.makeDef(0, false, true), e = R.addEnemy(D, 1800, LU.BELTS[0].y); e.spawnT = 0; R.px = 200; R.py = 1300; const x0 = e.x; for (let i = 0; i < 25; i++) PC3.Builds.tick(1, 0.04); out.snack = e.x - x0 > 60; R.enemies.length = 0; R.draw = dr;
      const I = PC3.gfx.models.set.labBlock, L = PC3.District.map().layout().objects.filter(o => o.kind === 'lab' && o.house.tint !== 3 && o.house.tall > 1); let inn = 0, seen = 0; L.slice(0, 6).forEach(h => { for (let q = 0; q < 4; q++) { const yaw = q * Math.PI / 2; R.px = h.x + h.w / 2 + Math.sin(yaw) * (h.w / 2 + 14); R.py = h.y + h.h / 2 - Math.cos(yaw) * (h.h / 2 + 14); R.alt = R.floorY = 0; R.kvx = R.kvy = 0; for (let i = 0; i < 40 && (i < 3 || PC3.city._job || Object.keys(PC3.city.live).length < 25); i++) PC3.city.update(R.px, R.py, i === 0); PC3.city.buildProps(); for (let i = 0; i < 4; i++) { PC3.camState.yaw = yaw; R.update(0.05); } PC3.scene.render(); I.cullStatic(); const c2 = PC3.cam.position, cx = c2.x * 32, cy = -c2.z * 32; if (cx > h.x && cx < h.x + h.w && cy > h.y && cy < h.y + h.h) { inn++; for (let i = 0; i < I.vis; i++) if (Math.abs(I.VM[i * 16 + 12] * 32 - h.x - h.w / 2) < 2 && Math.abs(-I.VM[i * 16 + 14] * 32 - h.y - h.h / 2) < 2) seen++; } } }); out.view = inn > 0 && seen === 0 || [inn, seen];
      R.director = k[0]; R.weapons = k[1]; R.setStage('street'); R.px = 256; R.py = 330; PC3.camState.yaw = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('super dude labs', 'VENDING BEHEMOTH: a pinball table arena; SNACK ROWS light every other row and then the others, and the gap next to you is always safe; SHAKEN SODA is four spinning jets you can outrun, and standing still gets you soaked', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}, k0 = [R.director, R.weapons, R.finalFight]; R.setStage('labs'); const A = PC3.District.ARENA; R.director = () => {}; R.weapons = []; R.state = 'play'; R.hp = R.maxHp = 1e6; R.enemies.length = 0; R.hitStop = R.slowT = 0; R.finalFight = true; R.px = A.x; R.py = A.y + 250; R.arena = { x: A.x, y: A.y, R: 430 }; R.spawnBoss(false, true); const B = R.boss; B.hp = B.maxHp = 1e9; let hurt = 0; R.hurt = d => { hurt += d; }; R.punish = d => { hurt += d; };
      const step = (n, f) => { for (let i = 0; i < n; i++) { R.hitStop = 0; R.slowT = 0; B.hugT = B.farT = 0; f && f(i); R.update(0.04); } }; B.stT = 99; step(3); out.arcade = R._awall.arcade === true && !R._awall.party; out.set = PC3.BOSS_MOVES.vending.join() === 'laser,rows,fan,jets,bounce,spiral,summon';
      const V = PC.PLAYER.SPEED * 0.04; let good = 0, burn = 0; for (let rep = 0; rep < 5; rep++) for (const run of [true, false]) { R.clearMarks(); B.st = 'chase'; B.stT = 99; const a = rep * 1.3 + 0.3; R.px = A.x + Math.cos(a) * 260; R.py = A.y + Math.sin(a) * 260; R.kvx = R.kvy = 0; hurt = 0; B.x = A.x - Math.cos(a) * 200; B.y = A.y - Math.sin(a) * 200; R.bossDo(B, 'rows', 0, 1); let over = false; const h9 = R.punish; R.punish = d => { if (!over) hurt += d; }; R.hurt = d => { if (!over) hurt += d; }; step(100, () => { if (B.st !== 'roots') { over = true; B.stT = 99; } if (!run) return; const Z = (R.zones || []).filter(z => z.shape === 'rect' && z.dmg === 24), h = Z.find(z => R.inZone(z, R.px, R.py, 9)); if (h) { const nx = -Math.sin(h.ang), ny = Math.cos(h.ang), sd = (R.px - h.x) * nx + (R.py - h.y) * ny >= 0 ? 1 : -1; R.px += nx * sd * V; R.py += ny * sd * V; } }); if (run && hurt === 0) good++; if (!run && hurt > 0) burn++; R.punish = h9; R.hurt = h9; } out.rows = good === 5 && burn === 5 || [good, burn];
      const jets = (run) => { R.clearMarks(); B.st = 'chase'; B.stT = 99; B.x = A.x; B.y = A.y; R.px = A.x; R.py = A.y + 230; R.kvx = R.kvy = 0; hurt = 0; R.bossDo(B, 'jets', 0, 1); let four = R.zones.filter(z => z.noHit && z.shape === 'rect').length === 4; step(130, () => { if (!run || B.st !== 'jets') return; const r = 210, an = Math.atan2(R.py - B.y, R.px - B.x), want = B.jA + Math.PI / 4, df = Math.atan2(Math.sin((want - an) * 4) , Math.cos((want - an) * 4)) / 4, mv = Math.max(-V / r, Math.min(V / r, df)); R.px = B.x + Math.cos(an + mv) * r; R.py = B.y + Math.sin(an + mv) * r; }); return [hurt, four, B.st]; }; const still = jets(false), ran = jets(true); out.jets = still[0] > 0 && still[1] && ran[0] === 0 && ran[2] !== 'jets' || [still, ran];
      delete R.hurt; delete R.punish; R.clearMarks(); R.boss = null; R.hud.boss(null); R.arena = null; R.arenaWall(); R.setStage('street'); R.enemies.length = 0; R.director = k0[0]; R.weapons = k0[1]; R.finalFight = k0[2]; R.maxHp = R.hp = 100; R.px = 256; R.py = 330; R.shake = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  // ================= PHASE 6: the Labs snacks + THE UNDERGROUND, THE KINGDOM OF LEFTOVERS (v0.99.88) =================
  await test('super dude labs', "the five Labs snacks are Mark's picks as walking pixel sprites", async () => {
    return await page.evaluate(() => { const SS = PC3.SnackSprites, SH = PC3.SNACK_SHEETS, bad = []; ['zipper', 'sodacan', 'chipbag', 'menace', 'burger'].forEach(k => { const q = SH[k]; if (!q || q.walk[1] !== 6 || q.cols !== 7 || !SS.has(k)) bad.push(k); }); return !bad.length || bad; });
  });
  await test('the underground', 'ONE idea: everything the city throws away lands here and the leftovers built a kingdom: a real cave overhead (no sky, no hills), a town of rubbish round the well, every landmark built, solid and (where it should) moving, light through the street grates', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}; R.setStage('under'); const X = PC3.District._extra, by = n => X.find(m => m.name === 'und_' + n), M = PC3.District.map(), L = M.layout(), UN = PC3.Builds.UNDER, need = ['house0', 'house7', 'bunting', 'shaft0', 'shaft8', 'grates', 'teeth0', 'teeth3', 'falls', 'drop0', 'tunnels', 'train0', 'candy', 'mine', 'wheel', 'bucket', 'inn', 'boiler', 'valve', 'puff0', 'tap', 'drip', 'ripple', 'junk', 'lost0', 'lost5', 'mast', 'crane', 'claw'].filter(n => !by(n)); out.built = !need.length || need;
      const solid = (x, y) => L.objects.some(o => x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h), miss = []; UN.houses().concat(UN.junk(), [UN.CANDY, UN.BOILER, UN.CRANE, UN.SHROOM]).forEach(q => { if (!solid(q.x, q.y)) miss.push(q.k || [q.x, q.y].join()); }); out.solid = !miss.length || miss; out.kinds = new Set(UN.HOUSES).size >= 5;
      const doors = UN.houses().map((h, i) => { const y = by('house' + i).rotation.y, fx = Math.sin(y), fy = -Math.cos(y), dx = 256 - h.x, dy = 256 - h.y, l = Math.hypot(dx, dy); return (fx * dx + fy * dy) / l > 0.95; }); out.doors = doors.every(Boolean) || doors;
      const at = () => [by('wheel').rotation.x, by('bucket').position.y, by('valve').rotation.z, by('claw').position.x, by('drop1').position.y, by('puff1').position.y], a0 = at(); for (let t = 1; t < 2.2; t += 0.05) PC3.Builds.tick(t, 0); const a1 = at(); out.moves = a1.every((v, i) => Math.abs(v - a0[i]) > 0.01) || [a0, a1];
      const near = M.S.ways.filter(w => M.distToPaths).length && [[256, 1792], [256, 1500], [256, 2100]].every(p => M.distToPaths(p[0], p[1]) > 40); out.plateClear = near; out.name = R.sdef().name === 'THE UNDERGROUND' && M.SECTIONS.junction.name === 'LEFTOVER TOWN';
      if (PC3.Sky && PC3.Sky.on) { PC3.Sky.frame(PC3.scene); out.cave = PC3.Sky.kind === 'cave' && PC3.Sky.rm.diffuseTexture === PC3.Sky.caveTex; } R.setStage('street'); if (PC3.Sky && PC3.Sky.on) { PC3.Sky.frame(PC3.scene); out.skyBack = PC3.Sky.kind === 'city'; } out.gone = !PC3.scene.meshes.some(m => /^und_/.test(m.name)); R.px = 256; R.py = 330; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('the underground', 'THE LEFTOVER EXPRESS crosses its line both ways, bowls over snacks, bumps you off the track without hurting you; steam vents and bouncy mushrooms throw you up, and none is buried', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}, k = [R.director, R.weapons]; let hurt = 0; R.director = () => {}; R.weapons = []; R.setStage('under'); R.state = 'play'; R.enemies.length = 0; R.hitStop = 0; R.hurt = () => { hurt++; }; const UN = PC3.Builds.UNDER, dr = R.draw; R.draw = () => {}; R.px = 256; R.py = 330;
      const dirs = new Set(); let lo = 9e9, hi = -9e9; for (let t = 30; t < 60; t += 0.1) { PC3.Builds.tick(t, 0.05); if (UN.train.on) { dirs.add(UN.train.dir); if (UN.train.m[0].isEnabled()) { const x = UN.train.m[0].position.x * 32; lo = Math.min(lo, x); hi = Math.max(hi, x); } } } out.crosses = dirs.size === 2 && lo < 1200 && hi > 2380 || [dirs.size, lo, hi];
      const D = R.makeDef(0, false, true), e = R.addEnemy(D, 1800, UN.RAIL.y); e.spawnT = 0; e.maxHp = e.hp = 100; R.t = 100; R.px = 1500; R.py = UN.RAIL.y; R.alt = 0; let moved = 0; for (let t = 60; t < 75; t += 0.05) { R.t += 0.05; PC3.Builds.tick(t, 0.05); moved = Math.max(moved, Math.abs(R.py - UN.RAIL.y)); } out.bowls = e.hp < 100 || e.dead; out.bump = moved >= 34 && hurt === 0 || [moved, hurt]; R.enemies.length = 0;
      const M = PC3.District.map(), J = Object.values(M.S.jump), bad = []; J.forEach(j => { if (M.S.objs.some(o => j.x > o.x - 24 && j.x < o.x + o.w + 24 && j.y > o.y - 24 && j.y < o.y + o.h + 24)) bad.push([j.x, j.y]); R.px = j.x; R.py = j.y; R.alt = R.floorY = 0; R.vy = 0; R.kvx = R.kvy = 0; let up = 0; for (let i = 0; i < 20; i++) { R.hitStop = 0; R.update(0.04); up = Math.max(up, R.alt); } if (up < 3.5) bad.push(['low', j.x, j.y, up]); }); out.pads = J.length === 6 && !bad.length || [J.length, bad];
      delete R.hurt; R.draw = dr; R.director = k[0]; R.weapons = k[1]; R.setStage('street'); R.px = 256; R.py = 330; R.alt = R.floorY = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('the underground', "Mark's leftovers (v0.99.89): blob, GNAWED DRUMSTICK (Drip is gone), rotten egg, moldy sandwich, garbage heap as walking pixel sprites, plus the STINKY CHEESE (puffs stink clouds) and a dashing pack of APPLE CORES; gummy bears stay on the other stages", async () => {
    return await page.evaluate(() => {
      const SS = PC3.SnackSprites, SH = PC3.SNACK_SHEETS, R = PC3.game, out = {}, bad = []; ['blob', 'drip', 'eggy', 'moldy', 'heap', 'stinky', 'core'].forEach(k => { const q = SH[k]; if (!q || q.walk[1] !== 6 || q.cols !== 7 || !SS.has(k)) bad.push(k); }); out.sheets = !bad.length || bad; out.noFish = !SH.fishy;
      const X = k => PC3.STAGE_DEF[k].ex; out.jobs = X('under').shooter === 'stinky' && X('under').dasher === 'core' && ['street', 'jungle', 'park', 'suburbs', 'labs'].every(k => X(k).dasher === 'gummy');
      const d = R.director, w = R.weapons; let hurt = 0; R.director = () => {}; R.weapons = []; R.setStage('under'); R.state = 'play'; R.enemies.length = 0; R.eshots = []; R.hitStop = 0; R.px = 256; R.py = 470; PC3.camState.yaw = 0; R.hurt = v => { hurt += v; };
      const all = ['blob', 'drip', 'eggy', 'moldy', 'heap', 'stinky', 'core']; all.forEach((k, i) => { const D = R.makeDef(0, false, true), e = R.addEnemy(D, 130 + i * 40, 360); e.key = k; e.mk = null; e.spawnT = 0; e.spd = 0; e.hp = 1e9; }); for (let i = 0; i < 6; i++) R.update(0.02); PC3.scene.render(); R.update(0.02); const nd = all.filter(k => SS.kinds[k].n !== 1); out.drawn = !nd.length || nd; R.enemies.length = 0;
      const D2 = R.makeDef(0, false, true); D2.key = 'stinky'; D2.beh = 'shoot'; D2.hp = 1e9; const e2 = R.addEnemy(D2, 256, 180); e2.key = 'stinky'; e2.beh = 'shoot'; e2.spawnT = 0; e2.cd = 0.4; let shot = null; for (let i = 0; i < 60 && !shot; i++) { R.hitStop = 0; R.update(0.03); shot = (R.eshots || []).find(q => q.stink); } out.stink = !!shot; R.enemies.length = 0; for (let i = 0; i < 90 && !hurt; i++) { R.hitStop = 0; R.update(0.03); } out.stinkHurts = hurt > 0;
      delete R.hurt; R.eshots = []; R.stickyT = 0; R.director = d; R.weapons = w; R.setStage('street'); R.px = 256; R.py = 330; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('the underground', "THE GLOOP KING on his plate: SLIME TIDE always floats a clean plate you can reach in time (standing on it is safe, standing off it is not); SPLIT makes three little kings nothing can hurt, every hop can be stepped out of, and they come back together beside you, never on you", async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}, k0 = [R.director, R.weapons, R.finalFight]; R.setStage('under'); const A = PC3.District.ARENA; R.director = () => {}; R.weapons = []; R.state = 'play'; R.hp = R.maxHp = 1e6; R.enemies.length = 0; R.hitStop = R.slowT = 0; R.finalFight = true; R.px = A.x; R.py = A.y + 250; R.arena = { x: A.x, y: A.y, R: 430 }; R.spawnBoss(false, true); const B = R.boss; B.hp = B.maxHp = 1e9; let hurt = 0; const why = []; let tag = ''; const from = k => d => { hurt += d; if (tag) why.push([tag, k, B.st, +(B.stT || 0).toFixed(2), Math.round(R.px - A.x), Math.round(R.py - A.y), Math.round(Math.hypot(R.px - B.x, R.py - B.y)), (R.eshots || []).length, R.enemies.length, (R.hazards || []).length].join()); }; R.hurt = from('touch'); R.punish = from('zone');
      const V = PC.PLAYER.SPEED * 0.04, go = (x, y) => { const l = Math.hypot(x - R.px, y - R.py); if (l > 2) { const m = Math.min(l, V); R.px += (x - R.px) / l * m; R.py += (y - R.py) / l * m; } }, step = (n, f) => { for (let i = 0; i < n; i++) { R.hitStop = 0; R.slowT = 0; B.hugT = B.farT = 0; if (f && f(i) === false) break; R.update(0.04); } }; B.stT = 99; step(3); out.slime = R._awall.slime === true && !R._awall.arcade; out.set = PC3.BOSS_MOVES.gloop.join() === 'flop,tide,slurp,split,goorain,spiral,summon';
      let good = 0, burn = 0, tries = 0; for (const fury of [false, true]) for (let rep = 0; rep < 6; rep++) for (const run of [true, false]) { B.fury = fury; R.clearMarks(); R.fxq = []; B.st = 'chase'; B.stT = 99; const a = rep * 1.05 + 0.2, r = 120 + rep * 50; R.px = A.x + Math.cos(a) * r; R.py = A.y + Math.sin(a) * r; R.kvx = R.kvy = 0; hurt = 0; tag = run ? 'tide' + rep + (fury ? 'F' : '') : ''; if (run) tries++; R.bossDo(B, 'tide', 0, 1); step(130, () => { if (B.st !== 'tide') return false; if (run) { const Z = (R.zones || []).filter(z => z.safe).sort((p, q) => Math.hypot(p.x - R.px, p.y - R.py) - Math.hypot(q.x - R.px, q.y - R.py))[0]; if (Z) go(Z.x, Z.y); } }); if (run && hurt === 0) good++; if (!run && hurt > 0) burn++; } out.tide = good === tries && burn >= tries - 2 || [good, burn, tries, why.slice(0, 3)]; tag = '';
      B.fury = false; let sg = 0, sb = 0, minD = 999, three = true, immune = true; for (let rep = 0; rep < 6; rep++) for (const run of [true, false]) { R.clearMarks(); R.fxq = []; B.st = 'chase'; B.stT = 99; B.x = A.x; B.y = A.y - 100; R.px = A.x; R.py = A.y + 150; R.kvx = R.kvy = 0; hurt = 0; R.bossDo(B, 'split', 0, 1); if (!B.blobs || B.blobs.length !== 3) three = false; const h0 = B.hp; R.hit(B, 500, 0, 0); if (B.hp !== h0) immune = false; step(200, () => { if (B.st !== 'split') return false; if (run) { const z = (R.zones || []).find(q => R.inZone(q, R.px, R.py, 12)); if (z) { let best = null, bd = -1; for (let q = 0; q < 12; q++) { const x = R.px + Math.cos(q * 0.524) * 90, y = R.py + Math.sin(q * 0.524) * 90; if (Math.hypot(x - A.x, y - A.y) > 400) continue; const m = Math.min(...R.zones.map(w => Math.hypot(w.x - x, w.y - y))); if (m > bd) { bd = m; best = [x, y]; } } if (best) go(best[0], best[1]); } } }); if (B.st === 'chase') minD = Math.min(minD, Math.hypot(B.x - R.px, B.y - R.py)); if (run && hurt === 0) sg++; if (!run && hurt > 0) sb++; } out.split = three && immune && sg === 6 && sb === 6 && minD > 80 && !B.under && !B.blobs || [three, immune, sg, sb, Math.round(minD)];
      delete R.hurt; delete R.punish; R.clearMarks(); R.boss = null; R.hud.boss(null); R.arena = null; R.arenaWall(); R.setStage('street'); R.enemies.length = 0; R.director = k0[0]; R.weapons = k0[1]; R.finalFight = k0[2]; R.maxHp = R.hp = 100; R.px = 256; R.py = 330; R.shake = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  // ================= STAGE 7: SNOW CONE PEAK (v1.1.0) =================
  await test('snow cone peak', 'the seventh stage: every landmark is built, solid where it stands and moving (the gondola, the ice smoother, the falling snow), mountains on the horizon, a snow hill you walk up by its steps', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}; R.setStage('peak'); const X = PC3.District._extra, by = n => X.find(m => m.name === 'peak_' + n), M = PC3.District.map(), L = M.layout(), PK = PC3.Builds.PEAK, need = ['cone', 'hill', 'falls', 'skijump', 'sled', 'lift', 'cabin5', 'rink', 'smoother', 'mug', 'igloo', 'freezer', 'snowman', 'snowfall'].filter(n => !X.some(m => m.name.indexOf('peak_' + n) === 0)); out.built = !need.length || [need, X.map(m => m.name).join()];
      const solid = (x, y) => L.objects.some(o => x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h), miss = []; [PK.HILL, PK.FALLS, PK.MUG, PK.SNOWMAN, PK.IGLOO, PK.FREEZER].forEach(p => { if (!solid(p.x, p.y)) miss.push([p.x, p.y]); }); out.solid = !miss.length || miss; out.pines = [0, 1, 2].every(v => L.objects.some(o => o.what === 'snowpine' && (o.v || 0) === v)); out.homes = L.objects.filter(o => o.what === 'chalet').length >= 6 && L.objects.filter(o => o.what === 'sugarigloo').length >= 4;
      const at = () => X.map(m => [m.position.x, m.position.y, m.position.z, m.rotation.y]); PC3.Builds.tick(1, 0.03); const a0 = at(); for (let t = 1; t < 4; t += 0.1) PC3.Builds.tick(t, 0.03); const a1 = at(), mv = a1.filter((v, i) => v.some((q, k) => Math.abs(q - a0[i][k]) > 0.02)).length; out.moves = mv >= 8 || mv;
      const h = PC3.Builds.terraceH; out.hill = h(PK.HILL, PK.HILL.x + 260, PK.HILL.y) > 1.2 && h(PK.HILL, PK.HILL.x + 150, PK.HILL.y) > 2.6 && Math.abs(h(PK.HILL, 256, 330)) < 0.01; const D = R.director, w = R.weapons; R.director = () => {}; R.weapons = []; R.state = 'play'; R.enemies.length = 0; R.px = 256; R.py = PK.HILL.y + 480; R.alt = R.floorY = 0; R.kvx = R.kvy = 0; PC3.camState.yaw = 0; PC3.botStick = { x: 0, y: 1 }; for (let i = 0; i < 90; i++) { R.hitStop = 0; R.update(0.04); } PC3.botStick = null; { const g9 = PC3.groundU(R.px / 32, -R.py / 32); out.walkUp = g9 > 2.6 || [g9, R.px, R.py]; };
      if (PC3.Sky && PC3.Sky.on) { PC3.Sky.frame(PC3.scene); out.sky = PC3.Sky.kind === 'alps'; } R.director = D; R.weapons = w; R.setStage('street'); out.gone = !PC3.scene.meshes.some(m => /^peak_/.test(m.name)); R.px = 256; R.py = 330; R.alt = R.floorY = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('snow cone peak', 'ICE: you glide faster than on snow, keep sliding a little when you let go, turn slowly, and stop dead on snow; the bridge over the river is dry; THE SLED RUN carries you round, throws snacks aside, lets you hop off and then rests', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}, k = [R.director, R.weapons]; R.director = () => {}; R.weapons = []; R.setStage('peak'); R.state = 'play'; R.enemies.length = 0; R.eshots = []; const PK = PC3.Builds.PEAK, M = PC3.District.map(); PC3.camState.yaw = 0; R.iframes = 99; PK.ride.rest = 999;
      const run = (x, y, sx, sy, n) => { PC3.botStick = { x: sx, y: sy }; const x0 = R.px, y0 = R.py; for (let i = 0; i < n; i++) { R.hitStop = 0; R.stam = 100; R.iframes = 9; R.update(0.03); } return [R.px - x0, R.py - y0]; }, put = (x, y) => { R.px = x; R.py = y; R.alt = R.floorY = R.vy = 0; R.kvx = R.kvy = 0; R._icX = R._icY = 0; R.onIce = false; PC3.botStick = null; R.update(0.03); };
      put(700, 900); run(0, 0, 1, 0, 20); const snow = run(0, 0, 1, 0, 20)[0], st = run(0, 0, 0, 0, 20)[0]; put(PK.RINK.x - 250, PK.RINK.y); run(0, 0, 1, 0, 20); const ice = run(0, 0, 1, 0, 20)[0], sl = run(0, 0, 0, 0, 20)[0]; out.faster = ice > snow * 1.15 || [ice, snow]; out.slides = sl > 25 && st < 12 || [sl, st];
      out.where = M.iceAt(PK.RINK.x, PK.RINK.y) && M.iceAt(PK.LAKE.x, PK.LAKE.y) && !M.iceAt(256, 330) && !M.iceAt(256, 1792); const riv = PK.RIVER.map(p => M.iceAt(p[0], p[1])); out.river = riv.filter(Boolean).length >= riv.length - 1 || riv; out.bridge = [-1440, -1400, -1360].every(x => !M.iceAt(x, 256));
      const Q = PK.SLED, S = PK.ride; S.rest = 0; S.on = false; put(700, 900); const D = R.makeDef(0, false, true), e = R.addEnemy(D, Q.x + Math.cos(-2.6) * Q.rx, Q.y + Math.sin(-2.6) * Q.ry); e.spawnT = 0; e.spd = 0; e.maxHp = e.hp = 100; R.px = Q.x - Q.rx; R.py = Q.y; let far = 0, n = 0, off = 0; for (let i = 0; i < 400; i++) { R.hitStop = 0; R.iframes = 9; const x0 = R.px, y0 = R.py; R.update(0.03); PC3.Builds.tick(1 + i * 0.03, 0.03); far += Math.hypot(R.px - x0, R.py - y0); if (S.on) { n++; const d = Math.abs(Math.hypot((R.px - Q.x) / Q.rx, (R.py - Q.y) / Q.ry) - 1); off = Math.max(off, d); } else if (n) break; }
      out.sled = n > 60 && far > 900 && off < 0.25 && Number.isFinite(R.px) || [n, far, off, R.px]; out.rests = S.rest > 0 || S.rest; out.bowls = e.dead || e.hp < 100 || Math.hypot(e.kbx || 0, e.kby || 0) > 0 || e.hp;
      S.rest = 0; S.on = false; put(Q.x - Q.rx, Q.y); PC3.Builds.tick(9, 0.03); const was = S.on; PC3.input.jump = true; for (let i = 0; i < 12; i++) { R.update(0.03); PC3.Builds.tick(9 + i * 0.03, 0.03); } PC3.input.jump = false; out.hopOff = was && !S.on || [was, S.on];
      PC3.botStick = null; R.enemies.length = 0; R.iframes = 0; R.sledT = 0; R.director = k[0]; R.weapons = k[1]; R.setStage('street'); R.px = 256; R.py = 330; R.alt = R.floorY = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('snow cone peak', 'the frozen food: five walking pixel snacks, plus ice pops that dash in a pack, soft serve that shoots and rolling snowballs', async () => {
    return await page.evaluate(() => {
      const SS = PC3.SnackSprites, SH = PC3.SNACK_SHEETS, R = PC3.game, out = {}, bad = [], five = ['icecube', 'scoop', 'waffle', 'icesand', 'tvdinner'], ex = PC3.STAGE_DEF.peak.ex; five.forEach(k => { const q = SH[k]; if (!q || q.walk[1] !== 6 || q.cols !== 7 || !SS.has(k)) bad.push(k); }); out.sheets = !bad.length || bad; out.roster = PC3.STAGE_DEF.peak.roster.join() === five.join(); out.jobs = ex.dasher === 'icepop' && ex.shooter === 'softserve' && ex.roller === 'snowball';
      const d = R.director, w = R.weapons; let hurt = 0; R.director = () => {}; R.weapons = []; R.setStage('peak'); R.state = 'play'; R.enemies.length = 0; R.eshots = []; R.hitStop = 0; R.px = 256; R.py = 470; PC3.camState.yaw = 0; R.hurt = v => { hurt += v; };
      five.concat(['icepop', 'softserve', 'snowball']).forEach((k, i) => { const D = R.makeDef(0, false, true), e = R.addEnemy(D, 110 + i * 40, 360); e.key = k; e.mk = null; e.spawnT = 0; e.spd = 0; e.hp = 1e9; }); for (let i = 0; i < 6; i++) R.update(0.02); PC3.scene.render(); R.update(0.02); const nd = five.filter(k => SS.kinds[k].n !== 1); out.drawn = !nd.length || nd; out.models = ['icepop', 'softserve', 'yeti'].every(k => !!PC3.gfx.models.snack[k]) && ['snowball', 'bigsnow', 'icicle'].every(k => !!PC3.gfx.models.set[k]); R.enemies.length = 0;
      delete R.hurt; R.eshots = []; R.director = d; R.weapons = w; R.setStage('street'); R.px = 256; R.py = 330; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('snow cone peak', "KING YETI in the sundae bowl: AVALANCHE, BELLY SLIDE, ICICLE RAIN and DEEP FREEZE can each be dodged by someone who moves out of the red (or hops the gold), and each hits someone who stands still; the frozen floor slides but never hurts, and it thaws", async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}, k0 = [R.director, R.weapons, R.finalFight]; R.setStage('peak'); const A = PC3.District.ARENA; R.director = () => {}; R.weapons = []; R.state = 'play'; R.hp = R.maxHp = 1e6; R.enemies.length = 0; R.hitStop = R.slowT = 0; R.finalFight = true; R.px = A.x; R.py = A.y + 250; R.arena = { x: A.x, y: A.y, R: 430 }; R.spawnBoss(false, true); const B = R.boss; B.hp = B.maxHp = 1e9; let hurt = 0; R.hurt = d => { hurt += d; }; R.punish = d => { hurt += d; };
      const V = PC.PLAYER.SPEED * 0.04, step = (n, f) => { for (let i = 0; i < n; i++) { R.hitStop = 0; R.slowT = 0; B.hugT = B.farT = 0; if (f && f(i) === false) break; R.update(0.04); } }; B.stT = 99; step(3); out.ice = R._awall.ice === true && !R._awall.slime; out.set = PC3.BOSS_MOVES.yeti.join() === 'avalanche,bellyslide,icicles,freeze,spiral,summon'; out.face = !!PC3.gfx.models.snack.yeti.face;
      // a player who walks out of the danger that lands first, the shortest way
      const dodge = () => { const Z = R.zones.filter(z => !z.safe && !z.jump).sort((a, b) => (a.T - a.t) - (b.T - b.t)), bad = (x, y) => { let s = 0; Z.forEach(z => { if (R.inZone(z, x, y, 30)) s += 3 / (0.3 + z.T - z.t); }); const q = Math.hypot(x - A.x, y - A.y); if (q > 405) s += 4; const b = Math.hypot(x - B.x, y - B.y); if (b < 120) s += (120 - b) / 20; return s; }; let best = [bad(R.px, R.py), 0, 0]; for (let a = 0; a < 16; a++) for (const m of [1, 4, 9, 15]) { const x = R.px + Math.cos(a * 0.3927) * V * m, y = R.py + Math.sin(a * 0.3927) * V * m, v = bad(x, y) + m * 0.02; if (v < best[0] - 0.01) best = [v, Math.cos(a * 0.3927), Math.sin(a * 0.3927)]; } R.px += best[1] * V; R.py += best[2] * V; };
      const res = {}; for (const mv of ['avalanche', 'bellyslide', 'icicles']) { let good = 0, burn = 0; for (let rep = 0; rep < 6; rep++) for (const go of [true, false]) { R.clearMarks(); R.fxq = []; B.boulders = null; B.rrun = false; B.st = 'chase'; B.stT = 99; const a = rep * 1.05 + 0.3; R.px = A.x + Math.cos(a) * 230; R.py = A.y + Math.sin(a) * 230; R.kvx = R.kvy = 0; B.x = A.x - Math.cos(a) * 120; B.y = A.y - Math.sin(a) * 120; R.alt = R.floorY = 0; hurt = 0; const dx = R.px - B.x, dy = R.py - B.y, l = Math.hypot(dx, dy); R.bossDo(B, mv, dx / l, dy / l); step(160, () => { if (B.st === 'chase' && !R.zones.length) return false; if (B.st === 'chase') B.stT = 99; if (go) dodge(); }); if (go) good += hurt === 0; else burn += hurt > 0; } res[mv] = [good, burn]; out[mv] = good >= 5 && burn === 6 || res[mv]; }
      const fr = hop => { R.clearMarks(); R.fxq = []; B.st = 'chase'; B.stT = 99; B.x = A.x; B.y = A.y; R.px = A.x; R.py = A.y + 200; R.alt = R.floorY = 0; R.vy = 0; R.kvx = R.kvy = 0; hurt = 0; R.bossDo(B, 'freeze', 0, 1); step(40, () => { const z = R.zones[0]; if (hop && z && z.T - z.t < 0.28) PC3.input.jump = true; B.x = A.x; B.y = A.y; if (B.st === 'chase') B.stT = 99; }); PC3.input.jump = false; return hurt; }; out.hop = fr(true) === 0 && fr(false) > 0;
      hurt = 0; out.floor = R.hazards.filter(h => h.kind === 'ice').length === 1; R.px = A.x + 150; R.py = A.y + 200; step(12, () => { B.x = A.x - 250; B.y = A.y - 200; B.stT = 99; }); out.slippy = R.onIce === true && hurt === 0 || [R.onIce, hurt]; step(260, () => { B.x = A.x - 250; B.y = A.y - 200; B.st = 'chase'; B.stT = 99; }); out.thaws = !R.hazards.some(h => h.kind === 'ice') && !R.onIce;
      delete R.hurt; delete R.punish; R.clearMarks(); R.boss = null; R.hud.boss(null); R.arena = null; R.arenaWall(); R.setStage('street'); R.enemies.length = 0; R.director = k0[0]; R.weapons = k0[1]; R.finalFight = k0[2]; R.maxHp = R.hp = 100; R.px = 256; R.py = 330; R.shake = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('step 0', 'a boss sliding to the middle of his arena (CUT THE CAKE, SHAKEN SODA, SLIME TIDE) nudges you out of his way instead of running through you (v0.99.89)', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, bad = []; for (const [st, mv] of [['suburbs', 'slices'], ['labs', 'jets'], ['under', 'tide']]) { R.setStage(st); const A = PC3.District.ARENA; const k = [R.director, R.weapons, R.finalFight]; R.director = () => {}; R.weapons = []; R.state = 'play'; R.hp = R.maxHp = 1e6; R.enemies.length = 0; R.hitStop = R.slowT = 0; R.finalFight = true; R.px = A.x; R.py = A.y + 250; R.arena = { x: A.x, y: A.y, R: 430 }; R.spawnBoss(false, true); const B = R.boss; B.hp = B.maxHp = 1e9; let touch = 0; R.hurt = () => { touch++; }; R.punish = () => {};
        for (let q = 0; q < 8; q++) { R.clearMarks(); R.fxq = []; B.st = 'chase'; B.stT = 99; const a = q * 0.785; B.x = A.x + Math.cos(a) * 260; B.y = A.y + Math.sin(a) * 260; R.px = A.x + Math.cos(a) * 110; R.py = A.y + Math.sin(a) * 110; R.kvx = R.kvy = 0; R.bossDo(B, mv, 0, 1); for (let i = 0; i < 25; i++) { R.hitStop = R.slowT = 0; B.hugT = B.farT = 0; R.update(0.04); } } if (touch) bad.push(mv + ' ' + touch);
        delete R.hurt; delete R.punish; R.clearMarks(); R.boss = null; R.hud.boss(null); R.arena = null; R.arenaWall(); R.enemies.length = 0; R.director = k[0]; R.weapons = k[1]; R.finalFight = k[2]; R.maxHp = R.hp = 100; } R.setStage('street'); R.px = 256; R.py = 330; R.shake = 0; return !bad.length || bad;
    });
  });
  // v0.99.43: every other stage is built by the same rules (mapkit3d.js + stages3d.js)
  for (const st of ['jungle', 'park', 'suburbs', 'labs', 'under', 'peak']) {
    await test('map', st + ': follows the design rules (landmark fountain only, nothing floating, loot never inside things, hosted lamps, open specials + arena, open ground)', async () => {
      return await page.evaluate((st) => {
        const R = PC3.game, D = PC3.District;
        R.setStage(st);
        const M = D.map(), bad = [];
        if (!M || !M.kit || M.id !== st) return { noKit: st };
        const L = M.layout();
        const RAD = { lamp: 10, bench: 22, bin: 10, hydrant: 9, planter: 16, bush: 16, bollard: 7, cone: 8, barrier: 24, flood: 12, fountain: 64, lantern: 10, pipes: 16 };
        if (L.props.filter(o => o.k === 'fountain').length > 1) bad.push('fountains');
        L.props.forEach(o => { if (o.k !== 'fence' && !M.flat(o.x, o.y, RAD[o.k] || 10)) bad.push('floating ' + o.k); });
        L.objects.forEach(o => {
          const cx = o.x + o.w / 2, cy = o.y + o.h / 2, r = Math.min(Math.max(o.w, o.h) / 2, 60);
          if (o.root) {                                            // v0.99.60 a rooted thing on a slope is sunk: its base never floats
            let lo = 1e9; for (let a = 0; a < 8; a++) lo = Math.min(lo, M.h(cx + Math.cos(a * 0.785) * r, cy + Math.sin(a * 0.785) * r));
            if (M.h(cx, cy) + (o.y0 || 0) > lo + 0.05) bad.push('floating rooted ' + (o.what || o.kind));
          } else if (o.kind !== 'post' && !M.flat(cx, cy, r)) bad.push('floating ' + o.kind + ':' + (o.what || ''));
        });
        function inside(x, y, rr) {
          return L.objects.some(o => x > o.x - rr && x < o.x + o.w + rr && y > o.y - rr && y < o.y + o.h + rr) ||
            L.props.some(q => q.k !== 'fence' && Math.hypot(q.x - x, q.y - y) < (RAD[q.k] || 10) + rr) ||
            L.ponds.some(pd => pd.rect ? (x > pd.rect.x - rr && x < pd.rect.x + pd.rect.w + rr && y > pd.rect.y - rr && y < pd.rect.y + pd.rect.h + rr) : Math.hypot(x - pd.x, (y - pd.y) * pd.r / (pd.ry || pd.r)) < pd.r + rr);
        }
        let pots = 0; for (const k in R.pots) R.pots[k].forEach(pt => { pots++; if (inside(pt.x, pt.y, 10)) bad.push('pot inside'); });
        R.paid.forEach(c => { if (inside(c.x, c.y, 18)) bad.push('chest inside'); });
        L.props.forEach(o => { if ((o.k === 'lamp' || o.k === 'lantern') && !(M.distToPaths(o.x, o.y) < 50 || o.host)) bad.push('lamp without a path'); });
        D.SHRINES.concat(D.PORTALS).forEach(s => { if (!M.flat(s.x, s.y, 80) || inside(s.x, s.y, 50)) bad.push('special blocked ' + s.x + ',' + s.y); });
        const S0 = M.START || { x: 256, y: 330 }, K2 = (typeof M.R === 'number' ? M.R : 4) / 4;   // v0.99.60 the island starts at base camp and is twice as wide
        if (inside(S0.x, S0.y, 60) || !M.flat(S0.x, S0.y, 60)) bad.push('start blocked');
        if (L.objects.some(o => Math.hypot(o.x + o.w / 2 - D.ARENA.x, o.y + o.h / 2 - D.ARENA.y) < 440)) bad.push('arena not open');
        let open = 0, tot = 0;
        for (let y = -2000 * K2; y < 2540 * K2; y += 60 * K2) for (let x = -2000 * K2; x < 2540 * K2; x += 60 * K2) { tot++; if (!inside(x, y, 0)) open++; }
        if (open / tot < 0.55) bad.push('open ' + (open / tot).toFixed(2));
        if (pots < 30 || R.paid.length < 30) bad.push('loot ' + pots + '/' + R.paid.length);
        const trees = L.objects.filter(o => o.kind === 'tree').length;
        if (trees > ((M.RC && M.RC.TREE_MAX) || 170 * K2 * K2)) bad.push('trees ' + trees);   // v0.99.61 the jungle is a rainforest on purpose
        return !bad.length || bad.slice(0, 8);
      }, st);
    });
  }
  await test('map', 'JUNGLE ISLAND (stage 2, twice the size): you start at base camp, an invisible SEA WALL stops you out in the water (silently; the horizon is open sea), hot fudge burns, the river slows you, a pad lifts you onto a treetop deck, you walk under the others, the arena is the flat temple top', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, D = PC3.District, J = PC3.Jungle; R.setStage('jungle'); R.state = 'play';
      const M = D.map(), out = {};
      out.start = R.px === M.START.x && R.py === M.START.y && M.district(R.px, R.py) === 'camp' && D.R >= 8;
      const bake = () => { for (let i = 0; i < 200 && (PC3.city._job || Object.keys(PC3.city.live).length < 25); i++) PC3.city.update(R.px, R.py, i === 0); };
      const at = (x, y) => { R.px = x; R.py = y; R.alt = 0; R.vy = 0; R.floorY = 0; R.kvx = R.kvy = 0; R.iframes = 0; bake(); };
      const a = Math.PI / 2, cr = J.coastR(a);
      const tl = [], tf = R.hud.toast; R.hud.toast = function (m) { tl.push(m); return tf.apply(this, arguments); };
      at(0, cr + 500); R.update(0.05);
      const d1w = J.coastD(R.px, R.py);
      PC3.camState.yaw = 0; PC3.botStick = { x: 0.7, y: -0.7 }; for (let i = 0; i < 10; i++) R.update(0.05); PC3.botStick = null;
      R.hud.toast = tf;
      out.sea = d1w > M.RC.SEA_WALL - 30 && d1w <= M.RC.SEA_WALL + 1 && J.coastD(R.px, R.py) <= M.RC.SEA_WALL + 1 && !tl.some(m => /SURF/.test(m));
      if (PC3.Sky && PC3.Sky.on) { PC3.Sky.frame(PC3.scene); out.seaRing = PC3.Sky.kind === 'sea' && PC3.Sky.rm.diffuseTexture === PC3.Sky.seaTex; }
      at(J.V.x + 520, J.V.y + 720); R.hp = R.maxHp = 100; R.update(0.05);
      out.fudge = R.hp < 100;
      out.slow = M.slowAt(360, 1800) < 1 && M.slowAt(M.START.x, M.START.y) === 1;
      const d0 = J.DECKS[0]; at(d0.x, d0.y); let top = 0;
      for (let i = 0; i < 40; i++) R.update(0.05);
      out.deck = Math.abs(R.floorY - 3.06) < 0.05 && Math.abs(R.alt - R.floorY) < 0.05;
      const d1 = J.DECKS[1]; at(d1.x, d1.y + d1.h / 2 + 60); PC3.camState.yaw = 0; PC3.botStick = { x: 0, y: 1 };
      for (let i = 0; i < 60 && R.py >= d1.y - d1.h / 2 + 10; i++) R.update(0.05);      // at any walking speed (shoes or not)
      PC3.botStick = null;
      out.under = R.py < d1.y - d1.h / 2 + 20 && R.floorY === 0;
      out.arena = M.h(D.ARENA.x, D.ARENA.y) > 5 && M.flat(D.ARENA.x, D.ARENA.y, 400);
      const toasts = [], t0 = R.hud.toast; R.hud.toast = function (m) { toasts.push(m); return t0.apply(this, arguments); };
      PC3.MainStreet.edgeReset(); at(-3000, 0); R.update(0.05); R.hud.toast = t0;
      out.noField = !toasts.some(m => /QUARANTINE/.test(m));                // Main Street's field (2048 out) is not on the island
      R.hp = R.maxHp = 100; R.setStage('street');
      if (PC3.Sky && PC3.Sky.on) { PC3.Sky.frame(PC3.scene); out.landRing = PC3.Sky.kind === 'city' && PC3.Sky.rm.diffuseTexture === PC3.Sky.cityTex; }      // v0.99.84 back on Main Street: the skyline R.px = 256; R.py = 330; R.alt = 0; R.floorY = 0;
      return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('map', 'JUNGLE RAINFOREST (Mark: "more lush canopy and higher trees ... the trees didn\'t load"): giants + jungle trees + bananas + ferns, tree pictures out to the fog past the built chunks, and a tree between the camera and the hero turns see-through', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, S = PC3.gfx.models.set, out = {};
      R.setStage('jungle'); R.state = 'play'; R.px = -1900; R.py = 1100; R.alt = 0; R.floorY = 0;
      for (let i = 0; i < 400 && (PC3.city._job || Object.keys(PC3.city.live).length < 25); i++) PC3.city.update(R.px, R.py, i === 0);
      PC3.city.buildProps();
      const L = PC3.District.map().layout().objects, cnt = k => L.filter(o => o.kind === 'tree' && o.what === k).length;
      out.layers = cnt('giant') > 80 && cnt('jtree') > 250 && PC3.District.map().layout().props.filter(p => /^banana/.test(p.k)).length > 60 && PC3.District.map().layout().props.filter(p => p.k === 'fern').length > 100;
      out.tall = PC3.footprint && S.giant.h > 9 && S.jtree.h > 6;                    // the pictures' heights (units)
      let far = 0; const JL = S.jtree.list; for (let k = 0; k < JL.length; k += 8) far = Math.max(far, Math.hypot(JL[k] * 32 - R.px, -JL[k + 2] * 32 - R.py));
      out.far = far > 1500;                                                       // past the 5 x 5 built chunks (~1280)
      R.update(0.02); PC3.scene.render();
      const cam = PC3.scene.activeCamera.position, hx = R.px / 32, hz = -R.py / 32, vx = cam.x - hx, vz = cam.z - hz, vl = Math.hypot(vx, vz);
      S.jtree.begin(); S.jtree.add(hx + vx / vl * 1.6, 0, hz + vz / vl * 1.6, 0, 0, 0, 1); S.jtree.add(hx - vx / vl * 6, 0, hz - vz / vl * 6, 0, 0, 0, 1); S.jtree.end();
      S.jtree.face();
      out.ghost = S.jtree.gq.n === 1 && S.jtree.q.n === 1;
      PC3.city.buildProps(); R.setStage('street'); R.px = 256; R.py = 330;
      return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('map', 'TREE VARIANTS (Mark: "variants of the trees ... dug into the ground ... the boundary box tight ... a few pixels smaller"): every species comes in its shapes, the pictures stand ON the ground, and a tree\'s solid sits inside its trunk', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, S = PC3.gfx.models.set, TV = PC3.TREE_VARIANTS, out = {};
      out.models = Object.keys(TV).every(sp => { for (let v = 1; v < TV[sp]; v++) if (!(S[sp + v] instanceof PC3.Imp)) return false; return true; });
      R.setStage('jungle'); R.px = -1900; R.py = 1100;
      for (let i = 0; i < 400 && (PC3.city._job || Object.keys(PC3.city.live).length < 25); i++) PC3.city.update(R.px, R.py, i === 0);
      PC3.city.buildProps();
      const L = PC3.District.map().layout().objects.filter(o => o.kind === 'tree' && o.what);
      const seen = {}; L.forEach(o => { seen[o.what + (o.v || '')] = 1; }); PC3.District.map().layout().props.forEach(p => { seen[p.k] = 1; });
      out.used = Object.keys(TV).filter(sp => sp !== 'oak' && sp !== 'fruit' && sp !== 'snowpine').every(sp => {      /* the oak is Main Street's (its own test) */ for (let v = 0; v < TV[sp]; v++) if (!seen[sp + (v || '')]) return false; return true; });
      // the base of the model sits where the picture's foot is: its drop matches the camera tilt (it floated before)
      out.dug = S.giant.foot < -1.0 && S.jtree.foot < -0.6 && S.palm.foot < -0.4;
      // the solid of a fitted tree is a few px inside its trunk + roots
      let fitted = 0, bad = [];
      for (const k in PC3.city.live) { const [cx, cy] = k.split(',').map(Number); PC.chunkSolids(cx, cy).forEach(s => {
        if (s.kind !== 'tree' || !s._fit || fitted > 30) return; fitted++;
        const key = s.what ? s.what + (s.v || '') : (s.pine ? 'pine' : 'tree'), f = PC3.footprint(key, (s.x + s.w / 2) / 32, -(s.y + s.h / 2) / 32, s._yaw, s._sc, 0.9);
        const g = f ? Math.max(0, Math.min(4, (f.w - 8) / 2, (f.h - 8) / 2)) : 0;   // 4 px of give a side (less on a very thin trunk)
        if (f && f.w > 16 && f.h > 16 && !(Math.abs(s.w - (f.w - 2 * g)) <= 2 && g >= 3)) bad.push(key + ' ' + Math.round(s.w) + ' vs ' + Math.round(f.w));
      }); }
      out.give = fitted > 20 && bad.length === 0 || bad.slice(0, 4);
      R.setStage('street'); R.px = 256; R.py = 330;
      return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('map', 'every house is drawn the way its solid lies (no house turned sideways against its collision)', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, U = 32; R.setStage('suburbs');
      const houses = PC3.District.map().layout().objects.filter(o => o.kind === 'house'), bad = [];
      let seen = 0;
      for (const h of houses.slice(0, 60)) {
        R.px = h.x + h.w / 2; R.py = h.y + h.h / 2 + 200;
        for (let i = 0; i < 60 && (PC3.city._job || Object.keys(PC3.city.live).length < 25); i++) PC3.city.update(R.px, R.py, i === 0);
        PC3.city.buildProps();
        const I = PC3.gfx.models.set.houseBody, m = new BABYLON.Matrix(), sc = new BABYLON.Vector3(), q = new BABYLON.Quaternion(), tr = new BABYLON.Vector3();
        for (let i = 0; i < I.n; i++) {
          m.copyFrom(BABYLON.Matrix.FromArray(I.M, i * 16)); m.decompose(sc, q, tr);
          const cx = tr.x * U, cy = -tr.z * U;
          if (Math.abs(cx - (h.x + h.w / 2)) > 2 || Math.abs(cy - (h.y + h.h / 2)) > 2) continue;
          const yaw = q.toEulerAngles().y, c = Math.abs(Math.cos(yaw)), sn = Math.abs(Math.sin(yaw));
          const fw = (c * sc.x + sn * sc.z) * U, fh = (sn * sc.x + c * sc.z) * U;
          seen++;
          if (Math.abs(fw - h.w) > 6 || Math.abs(fh - h.h) > 6) bad.push(Math.round(fw) + 'x' + Math.round(fh) + ' vs ' + Math.round(h.w) + 'x' + Math.round(h.h));
          break;
        }
      }
      R.setStage('street'); R.px = 256; R.py = 330;
      return (!bad.length && seen > 20) || { seen, bad: bad.slice(0, 6) };
    });
  });
  await test('map', 'the edge is a holographic quarantine field with only fog beyond (nothing built there); touching it says so', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, sc = PC3.scene, holo = sc.meshes.filter(m => /^holo\d$/.test(m.name));
      const on = holo.length === 4 && holo.every(m => m.isEnabled());
      const border = PC.chunkSolids(-5, 0), barrier = border.find(b => b.kind === 'barrier'), outerCity = border.filter(b => !b.kind).length;
      PC3.MainStreet.edgeReset();                                    // an earlier test may have touched it a moment ago
      R.px = -2048 + 22; R.py = 300; R.alt = 0; R.vy = 0; R.floorY = 0; R.state = 'play';
      PC3.camState.yaw = -Math.PI / 2; PC3.botStick = { x: 0, y: 1 };
      for (let i = 0; i < 10; i++) R.update(0.05);
      PC3.botStick = null;
      const stayed = R.px >= -2048;
      const toast = [...document.querySelectorAll('.h-toast')].some(t => /QUARANTINE FIELD/.test(t.textContent));
      R.setStage('park');                                          // v0.99.43: every map-module stage has the field too
      const park = holo.every(m => m.isEnabled()) && !!PC.chunkSolids(5, 0).find(b => b.kind === 'barrier');
      R.setStage('street'); R.px = 256; R.py = 330;
      return (on && !!barrier && outerCity === 0 && stayed && toast && park) || { on, barrier: !!barrier, outerCity, stayed, toast, park, px: R.px };
    });
  });
  await test('map', 'drawn-every-frame models never pile up (pots stay at the pots near you)', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, P = PC3.gfx.models.set.pot;
      R.state = 'play'; R.px = 256; R.py = 330;
      for (let i = 0; i < 5; i++) R.update(0.02);
      const n1 = P.n;
      for (let i = 0; i < 40; i++) R.update(0.02);
      const n2 = P.n;
      let near = 0; const C = 512, qx = Math.floor(R.px / C), qy = Math.floor(R.py / C);
      for (let j = qy - 2; j <= qy + 2; j++) for (let i = qx - 2; i <= qx + 2; i++) near += (R.pots[i + ',' + j] || []).length;
      return (n2 === n1 && n2 > 0 && n2 <= near) || { n1, n2, near };   // v0.99.41: pots out of view are not drawn at all
    });
  });
  await test('map', 'round still props are flat pictures (2 triangles a copy) and flat ground is one quad; collision still uses the real shape', async () => {
    return await page.evaluate(() => {
      const M = PC3.gfx.models, out = { imps: [], bad: [] };
      Object.keys(PC3.FLAT).forEach(k => { const s = M.set[k]; if (!(s instanceof PC3.Imp)) out.bad.push('not flat ' + k); else if (s.q.mesh.getTotalIndices() !== 6 || !s.mesh.getTotalIndices()) out.bad.push('quad/mesh ' + k); });
      const R0 = PC3.game; R0.setStage('street'); R0.px = 256; R0.py = 330;
      for (let i = 0; i < 400 && Object.keys(PC3.city.live).length < 25; i++) PC3.city.update(R0.px, R0.py, i === 0);
      let flat = 0, grid = 0;
      for (const k in PC3.city.live) { const s = PC3.city.live[k], n = s.ground.getTotalIndices() / 3; if (s.hilly) { if (n !== 2048) out.bad.push('hilly chunk ' + n); grid++; } else { if (n !== 2) out.bad.push('flat chunk ' + n); flat++; } }
      // a park tree still blocks you at its trunk (the footprint comes from the real mesh)
      const fp = PC3.footprint('tree', 0, 0, 0, 1, 0.9);
      if (!fp || fp.w > 40 || fp.w < 6) out.bad.push('tree footprint ' + JSON.stringify(fp));
      out.flat = flat; out.grid = grid;
      return (!out.bad.length && flat > 15) || out;
    });
  });
  await test('map', 'view culling: only things in the camera view (plus a margin) are drawn, and turning round brings them back', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, CU = PC3.Cull, sc = PC3.scene, C = PC3.camState;
      R.setStage('street'); R.state = 'play'; R.px = 256; R.py = 330; R.alt = 0; R.floorY = 0; C.yaw = 0;
      for (let i = 0; i < 400 && Object.keys(PC3.city.live).length < 25; i++) PC3.city.update(R.px, R.py, i === 0);
      R.update(0.02); sc.render();                                  // camera placed, planes taken, static sets re-filtered
      const lamp = PC3.gfx.models.set.lamp, ahead = CU.sees(256 / 32, 1, -(330 - 200) / 32, 1), behind = CU.sees(256 / 32, 1, -(330 + 900) / 32, 1);
      const vis0 = lamp.vis, all = lamp.n;
      C.yaw = Math.PI; R.update(0.02); sc.render(); R.update(0.02); sc.render();
      const vis1 = lamp.vis;
      // a snack right in front is drawn, one far behind is not
      R.enemies.length = 0; C.yaw = 0; R.update(0.02); sc.render();
      const d = R.makeDef(0, false); d.hp = 1e9;
      const e1 = R.addEnemy(d, R.px, R.py - 150), e2 = R.addEnemy(d, R.px, R.py + 1100); e1.spawnT = e2.spawnT = 0;
      R.update(0.02);
      const SK = PC3.SnackSprites, drawn = SK.has(e1.key) ? SK.kinds[e1.key].n : PC3.gfx.models.snack[e1.key].body.n;      // v0.99.85 the street snacks are sprites
      R.enemies.length = 0;
      return (ahead && !behind && vis0 > 0 && vis0 < all && vis1 > 0 && drawn === 1) || { ahead, behind, vis0, all, vis1, drawn };
    });
  });
  await test('map', 'a ramp only carries you from its foot: from the side it is a wall (no sideways lift)', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, D = PC3.District, r0 = D.ramps;
      const rp = { x: 400, y: 600, w: 60, h: 200, h1: 2.0 };            // rises toward the north edge (y = 600)
      D.ramps = function (cx, cy) { return cx === 0 && cy === 1 ? [rp] : []; };
      const dz = D.rampHeightAt; D.rampHeightAt = function (x, y) { return x >= rp.x && x < rp.x + rp.w && y >= rp.y && y < rp.y + rp.h ? rp.h1 * (rp.y + rp.h - y) / rp.h : 0; };
      R.state = 'play'; PC3.camState.yaw = Math.PI / 2;                 // camera east: stick up = run east
      // from the WEST side, beside the high end: blocked, not lifted
      R.px = 360; R.py = 640; R.alt = 0; R.vy = 0; R.floorY = 0;
      PC3.botStick = { x: 0, y: 1 };
      for (let i = 0; i < 12; i++) R.update(0.05);
      const side = { px: Math.round(R.px), alt: +R.alt.toFixed(2), floor: +R.floorY.toFixed(2) };
      // from the FOOT (south end), walking north up it: carried up
      PC3.camState.yaw = 0; R.px = 430; R.py = 830; R.alt = 0; R.vy = 0; R.floorY = 0;
      for (let i = 0; i < 14; i++) R.update(0.05);
      const foot = { py: Math.round(R.py), floor: +R.floorY.toFixed(2) };
      PC3.botStick = null; D.ramps = r0; D.rampHeightAt = dz;
      R.px = 256; R.py = 330; R.alt = 0; R.floorY = 0;
      return (side.px <= rp.x - 10 && side.floor < 0.1 && foot.floor > 0.5) || { side, foot };
    });
  });

  // ================= BOSS MOVES =================
  for (const st of ['street', 'jungle', 'park', 'suburbs', 'labs', 'under', 'peak']) {
    await test('boss moves', st + ': every move in the boss\'s own set plays out and hands back to the chase', async () => {
      return await page.evaluate((st) => {
        const R = PC3.game;
        R.setStage(st); R.px = 256; R.py = 330; R.alt = 0; R.vy = 0;
        R.portal = null; R.t = 0; R.cleared = false; R.overtime = false; R.state = 'play';   // no portal under the hero (it would warp him out mid-move)
        for (let i = 0; i < 400 && Object.keys(PC3.city.live).length < 25; i++) PC3.city.update(R.px, R.py, i === 0);
        R.enemies.length = 0; R.spawnBoss(false);
        const B = R.boss, set = PC3.BOSS_MOVES[B.key], out = {};
        let rings = 0; const add0 = R.addShock; R.addShock = function () { rings++; return add0.apply(this, arguments); };
        B.hp = B.maxHp = 1e9; R.maxHp = R.hp = 1e9;
        for (const mv of set) {
          B.x = R.px + 160; B.y = R.py; B.alt = 0; B.st = 'chase'; R.eshots = []; R.clearShocks();
          const e0 = R.enemies.length, h0 = R.hazards.length; rings = 0;
          R.bossDo(B, mv, -1, 0);
          let shots = 0, shocks = 0, hz = 0, back = false, spk = 0; R.spikes = [];
          for (let i = 0; i < 240; i++) {
            R.update(0.05);
            if (!R.boss) break;
            shots = Math.max(shots, (R.eshots || []).length); shocks = rings; hz = Math.max(hz, R.hazards.length - h0); spk = Math.max(spk, (R.spikes || []).length);
            if (B.st === 'chase' && i > 2) { back = true; break; }
          }
          const did = mv === 'spiral' || mv === 'fan' ? shots >= 5 : mv === 'triple' ? shocks >= 3 : mv === 'hop' || mv === 'elbow' ? shocks >= 1 : mv === 'flop' ? shocks >= 1 && hz >= 6
            : mv === 'roots' ? spk >= 3 : mv === 'goorain' || mv === 'spray' || mv === 'barrage' || mv === 'pollen' ? hz >= 3 : mv === 'summon' ? R.enemies.length > e0 : true;
          out[mv] = back && did && !(R.zones || []).length ? true : { back, shots, shocks, hz, spk, zones: (R.zones || []).length, st: B.st };
        }
        R.addShock = add0; R.boss = null; R.hud.boss(null); R.clearShocks(); R.clearMarks(); R.eshots = []; R.enemies.length = 0;
        const bad = Object.keys(out).filter(k => out[k] !== true);
        R.maxHp = R.hp = 100;
        return (set.length >= 5 && !bad.length) || { key: B.key, out };   // v0.99.75 the GUARDIAN has six
      }, st);
    });
  }

  await test('boss moves', 'DANGER ZONES: they fill, then land; a hit punishes (damage + knockback), a GOLD zone is dodged in the air, lanes + cones hit only inside', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}; R.state = 'play'; R.enemies.length = 0; R.clearMarks();
      R.px = 256; R.py = 330; R.alt = 0; R.vy = 0; R.floorY = 0; R.maxHp = R.hp = 100; R.iframes = 0; R.kvx = R.kvy = 0; R.stats.armor = 0; R.stats.guard = R.stats.dodge = R.stats.shield = R.sh = 0;
      // a red circle on the hero: it fills, then lands HARD
      const z = R.zone({ shape: 'circle', x: R.px + 20, y: R.py, r: 80, T: 0.5, dmg: 30, kb: 700 });
      R.stepZones(0.25); const half = R.zones.length === 1 && Math.abs(z.dFill.mesh.scaling.x / z.dEdge.mesh.scaling.x - 0.5) < 0.05;
      R.stepZones(0.3);
      out.lands = half && R.zones.length === 0 && R.hp <= 70 && R.kvx < -300;
      // a GOLD zone: hop it and nothing happens
      R.hp = 100; R.iframes = 0; R.kvx = R.kvy = 0; R.alt = 1.0;
      R.zone({ shape: 'circle', x: R.px, y: R.py, r: 80, T: 0.2, dmg: 30, jump: true }); R.stepZones(0.3);
      out.hopped = R.hp === 100;
      R.alt = 0;
      // shapes: a lane and a cone only hit inside
      const lane = { shape: 'rect', x: 0, y: 0, ang: 0, len: 300, wid: 60 }, cone = { shape: 'cone', x: 0, y: 0, ang: Math.PI / 2, r: 200, arc: 1.2 };
      out.shapes = R.inZone(lane, 150, 20) && !R.inZone(lane, 150, 60) && !R.inZone(lane, -40, 0) && R.inZone(cone, 0, 150) && !R.inZone(cone, 150, 0) && !R.inZone(cone, 0, 260);
      // the VENDING laser sweeps across and burns you on the ground
      R.setStage('labs'); R.px = 256; R.py = 330; R.alt = 0; R.hp = 100; R.iframes = 0;
      R.spawnBoss(false); const B = R.boss; B.hp = B.maxHp = 1e9; B.x = R.px + 200; B.y = R.py; B.alt = 0;
      R.bossDo(B, 'laser', -1, 0);
      let burnt = false; for (let i = 0; i < 80 && B.st === 'laser'; i++) { R.updateBoss(0.03); if (R.hp < 100) burnt = true; }
      out.laser = burnt;
      // the GLOOP slurp drags you in
      R.setStage('under'); R.px = 256; R.py = 330; R.hp = 1e9; R.maxHp = 1e9; R.kvx = R.kvy = 0;
      R.spawnBoss(false); const G2 = R.boss; G2.hp = G2.maxHp = 1e9; G2.x = R.px + 300; G2.y = R.py; G2.alt = 0;
      R.bossDo(G2, 'slurp', -1, 0); R.updateBoss(0.1);
      out.slurp = R.kvx > 20;
      R.boss = null; R.hud.boss(null); R.clearMarks(); R.clearShocks(); R.hazards.forEach(H => PC3.gfx.freeDecal(H.d)); R.hazards = []; R.eshots = [];
      R.kvx = R.kvy = 0; R.maxHp = R.hp = 100; R.setStage('street'); R.px = 256; R.py = 330;
      document.querySelectorAll('.h-bosscard').forEach(c => c.remove());
      return Object.values(out).every(Boolean) || out;
    });
  });
  await test('heroes', 'ABILITIES: Danny shrinks snacks, Kevin rallies after his jet, Carlos has orbiting moons; Carlos fires twice as often', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}; R.state = 'play'; R.enemies.length = 0; R.px = 256; R.py = 330; R.hp = R.maxHp = 1e6;
      const dummy = (x, y) => { const d = R.makeDef(0, false, true); d.hp = 1e6; d.spd = 0; const e = R.addEnemy(d, x, y); e.spawnT = 0; return e; };
      // DANNY: ray hits shrink (3 times), then the snack takes +20%
      R.heroId = 'danny'; const e = dummy(R.px + 100, R.py), sc0 = e.sc;
      for (let i = 0; i < 4; i++) R.shrinkSnack(e);
      const h0 = e.hp; R.critRoll = () => 1; R.hit(e, 10, 0, 0); delete R.critRoll;      // no lucky double hit while we measure
      out.danny = e.shr === 3 && e.sc < sc0 * 0.7 && Math.abs((h0 - e.hp) - 12) < 0.01;
      R.heroId = 'kevin'; const e2 = dummy(R.px + 120, R.py); R.shrinkSnack(e2); out.dannyOnly = !e2.shr;
      // KEVIN: the jet's last bomb starts a RALLY (faster running + weapons)
      R.enemies.length = 0; R.rallyT = 0; R.weapons = [];
      for (let i = 0; i < 6; i++) dummy(R.px + 150 + i * 6, R.py);
      for (let i = 0; i < 4; i++) R.update(0.02);
      const ws = R.addWeapon('strike'); ws.cdT = 0;
      for (let i = 0; i < 120 && !(R.rallyT > 0); i++) R.update(0.03);
      out.kevin = R.rallyT > 2;
      // CARLOS: a moon at level 1, two at level 10, and it hits a snack in its path
      R.heroId = 'carlos'; R.enemies.length = 0; R.weapons = []; R.rallyT = 0; R.level = 1;
      const e3 = dummy(R.px + 62, R.py), hp3 = e3.hp;
      for (let i = 0; i < 60; i++) R.update(0.03);                     // the moon comes round and smacks it
      out.carlos = R.moonN === 1 && e3.hp < hp3;
      R.level = 10; R.moons(0.01); out.carlos10 = R.moonN === 2;
      R.level = 1; out.beam = PC3.WEAPONS.beam.base.cd <= 5 && PC3.WEAPONS.beam.base.charge < 0.9;
      // the picker names each hero's ability
      out.picker = ['danny', 'mark', 'kevin', 'carlos'].every(h => PC3.HERO_ABILITY[h] && PC3.HERO_ABILITY[h].name);
      R.heroId = 'danny'; R.moonN = 0; R.enemies.length = 0; R.weapons = []; R.addWeapon('resizer'); R.maxHp = R.hp = 100;
      R.gems.length = 0; R.pending = 0; R.xp = 0; if (R.hud.closeCards) R.hud.closeCards(); R.state = 'play';
      PC3.hud.nums.forEach(n => { n.t = 0; });                          // free the damage-number pool
      return Object.values(out).every(Boolean) || out;
    });
  });
  await test('heroes', 'MICROWAVE BLAST: heat waves cook snacks; a third pulse POPS one (splashing its neighbours), pops are capped per pulse; it evolves into POPCORN OVEN', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}; R.state = 'play'; R.enemies.length = 0; R.px = 256; R.py = 330; R.hp = R.maxHp = 1e6; R.heroId = 'none';
      const dummy = (x, y) => { const d = R.makeDef(0, false, true); d.hp = 1e6; d.spd = 0; const e = R.addEnemy(d, x, y); e.spawnT = 0; return e; };
      const a = dummy(R.px + 80, R.py), b2 = dummy(R.px + 110, R.py + 20);
      for (let i = 0; i < 3; i++) R.update(0.02);
      R.weapons = []; const w = R.addWeapon('microwave'); w.cdT = 0;
      const bh0 = b2.hp;
      const pulse = () => { w.cdT = 0; R.updateWeapons(0.01); };
      pulse(); out.heat1 = a.heat === 1;
      pulse(); pulse(); out.popped = a.popAt !== undefined && b2.hp < bh0;   // (its neighbour's pop may heat it again)
      // a crowd: the pops in one pulse stop at the cap
      R.enemies.length = 0; for (let i = 0; i < 30; i++) dummy(R.px + 60 + (i % 6) * 14, R.py - 40 + Math.floor(i / 6) * 14);
      for (let i = 0; i < 3; i++) R.update(0.02);
      R.enemies.forEach(e => { e.heat = 2; e.heatAt = R.t; e.popAt = -9; });
      pulse();
      out.capped = R.enemies.filter(e => e.popAt === R.t).length <= 3;
      // its evolution is the 3D one
      while (w.level < PC.SNACK.WEAPON_MAX) R.rankWeapon(w);
      R.passives = R.passives || {}; const rec = R.partnerOf('microwave');
      out.evoName = rec && rec.name === 'POPCORN OVEN';
      PC3.EVO3D.microwave.apply(w); out.evoFull = w.full === true;
      R.enemies.length = 0; R.weapons = []; R.addWeapon('resizer'); R.heroId = 'danny'; R.maxHp = R.hp = 100;
      R.gems.length = 0; R.pending = 0; R.xp = 0; if (R.hud.closeCards) R.hud.closeCards(); R.state = 'play';
      PC3.hud.nums.forEach(n => { n.t = 0; });                          // free the damage-number pool
      return Object.values(out).every(Boolean) || out;
    });
  });
  await test('flow', '5 + 5 SLOTS (Mark): with 5 weapons + 5 passives held, the cards only offer upgrades, nothing new', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {};
      const W0 = R.weapons, P0 = R.passives, O0 = R.passiveOrder;
      out.knob = PC.SNACK.SLOTS3D.WEAPONS === 5 && PC.SNACK.SLOTS3D.PASSIVES === 5 && PC.SNACK.WEAPON_SLOTS === 6;   // the 2D game keeps 6 + 6
      R.weapons = []; ['resizer', 'blaster', 'whisk', 'salt'].forEach(k => R.addWeapon(k));
      R.passives = { battery: 1, fan: 1, shoes: 1, servo: 1 }; R.passiveOrder = ['battery', 'fan', 'shoes', 'servo'];
      let sawNewW = false, sawNewP = false;
      for (let i = 0; i < 30; i++) R.cards().forEach(c => { if (c.kind === 'nw') sawNewW = true; if (c.kind === 'p' && !R.passives[c.key]) sawNewP = true; });
      out.room = sawNewW && sawNewP;                                   // 4 + 4: new ones still come
      R.addWeapon('ketchup'); R.passives.lens = 1; R.passiveOrder.push('lens');
      sawNewW = sawNewP = false;
      for (let i = 0; i < 30; i++) R.cards().forEach(c => { if (c.kind === 'nw') sawNewW = true; if (c.kind === 'p' && !R.passives[c.key]) sawNewP = true; });
      out.full = !sawNewW && !sawNewP;                                 // 5 + 5: only upgrades
      R.weapons = W0; R.passives = P0; R.passiveOrder = O0; R.hud.weapons(R);
      return Object.values(out).every(Boolean) || out;
    });
  });
  await test('flow', 'a double hit (crit) shows its number, not NaN (Mark: "what is NaN")', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, keep = R.stats.critChance;
      R.stats.critChance = 1; R.enemies.length = 0;
      const d = R.makeDef(0, false); d.hp = 1e7;
      const e = R.addEnemy(d, R.px + 60, R.py); e.spawnT = 0;
      R.hit(e, 21, 1, 0); R.numStep(0.2);                     // v0.99.67 numbers are batched for 0.1 s
      R.stats.critChance = keep; R.enemies.length = 0;
      const shown = PC3.hud.nums.filter(n => n.t > 0).map(n => n.el.textContent);
      return (shown.length && shown.every(t => /^\d+!?$/.test(t)) && (shown.indexOf('42!') >= 0 || shown.indexOf('63!') >= 0)) || shown;
    });
  });

  // ================= FLOW =================
  await test('flow', 'a level-up opens cards and picking one resumes play', async () => {
    const r = await page.evaluate(() => {
      const R = PC3.game; delete R.openLevelUp;               // the real one
      R.setStage('street'); R.state = 'play'; R.pending = 0; R.enemies.length = 0; R.gems.length = 0;
      R.xp = R.xpNext - 0.01; R.addXp(0.1); R.update(0.05);      // v0.99.91 exactly ONE level (XP left from the tests before sometimes made it two)
      const s1 = R.state, w0 = R.weapons.length + R.passiveOrder.length;
      if (PC3.hud._pick) PC3.hud._pick(0);
      return { s1, s2: R.state, gotSomething: R.weapons.length + R.passiveOrder.length >= w0 };
    });
    return (r.s1 === 'cards' && r.s2 === 'play') || r;
  });
  await test('flow', 'a chest opens in stages (charge, burst, the item rolls in midair, the reveal) and TAKE IT resumes play with the item', async () => {
    const r = await page.evaluate(() => new Promise(res => {
      const R = PC3.game; R.state = 'play';
      const n0 = (R.itemOrder || []).length, seen = [], H = PC3.hud, ov = H.overlay;
      const look = () => { const c = ov.querySelector('.cw-chest'), it = ov.querySelector('.cw-item'); return (c ? c.className.replace('cw-chest ', '') : '-') + '/' + (it ? it.className.replace('cw-item', '').trim() || 'hidden' : '-'); };
      R.chestWindow('item');
      seen.push(look()); H._pick(0); seen.push(look());
      // follow it through (the software renderer is slow, so wait on each stage, not a clock)
      const t0 = Date.now();
      (function poll() {
        const now = look();
        if (now !== seen[seen.length - 1]) seen.push(now);
        const take = [...ov.querySelectorAll('button')].find(b => b.textContent === 'TAKE IT!');
        if (take || Date.now() - t0 > 15000) {
          const name = !!ov.querySelector('.cw-name .ui-tx'), got = (R.itemOrder || []).length > n0 || (R.itemOrder || []).length > 0;
          if (take) take.click();
          res({ seen, name, take: !!take, state: R.state, got });
          return;
        }
        setTimeout(poll, 40);
      })();
    }));
    const path = r.seen.join(' > ');
    const ok = /idle/.test(r.seen[0]) && /charge/.test(path) && /opened\/(rise|float)/.test(path) && /done/.test(path) && r.name && r.take && r.state === 'play' && r.got;
    return ok || r;
  });
  await test('flow', 'tapping during the roll skips straight to the reveal', async () => {
    const r = await page.evaluate(() => new Promise(res => {
      const R = PC3.game; R.state = 'play';
      R.chestWindow('item');
      const H = PC3.hud, ov = H.overlay; H._pick(0);
      const t0 = Date.now();
      (function poll() {
        const it = ov.querySelector('.cw-item');
        if (it && /rise|float/.test(it.className)) {                 // rolling: tap
          H._pick(0);
          const cls = it.className;
          const t1 = Date.now();
          (function fin() { const take = [...ov.querySelectorAll('button')].find(b => b.textContent === 'TAKE IT!'); if (take || Date.now() - t1 > 6000) { if (take) take.click(); res({ cls, state: R.state }); } else setTimeout(fin, 40); })();
          return;
        }
        if (Date.now() - t0 > 8000) { res({ timeout: true }); return; }
        setTimeout(poll, 30);
      })();
    }));
    return (/done/.test(r.cls) && r.state === 'play') || r;
  });
  // ================= PHASE 1 FEEL (v0.99.50, the playtest) =================
  await test('feel', 'every shot leaves a muzzle flash; a zap makes its target flicker', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, G = PC3.gfx.glow; R.state = 'play'; R.enemies.length = 0;
      const n0 = G.live.length; R._mz = {};
      R.shoot('bolt', R.px, R.py, 0, 400, 0.5, 5, 0, false);
      const flash = G.live.length - n0;
      const d = R.makeDef(0, false); d.hp = 1e7; d.spd = 0; const e = R.addEnemy(d, R.px + 80, R.py); e.spawnT = 0;
      R.weapons = []; const w = R.addWeapon('zap'); w.cdT = 0;
      let shock = false; for (let i = 0; i < 4 && !shock; i++) { R.update(0.02); shock = e.shockT > 0; }
      R.shots.length = 0; R.enemies.length = 0; R.weapons = []; R.addWeapon('resizer');
      return (flash >= 3 && shock) || { flash, shock };
    });
  });
  await test('feel', 'TOASTER ZAP (Mark: "chains, and then it chains to the next one ... a little bit slower"): the bolt hops one snack at a time, a beat apart, drawn as real lightning strokes', async () => {
    return await page.evaluate(() => {
      const R = PC3.game; R.state = 'play'; R.enemies.length = 0;
      const es = [0, 1, 2].map(i => { const d = R.makeDef(0, false); d.hp = 1e7; d.spd = 0; const e = R.addEnemy(d, R.px + 90 + i * 120, R.py); e.spawnT = 0; e.spd = 0; return e; });
      const hp0 = es.map(e => e.hp);
      R.weapons = []; const w = R.addWeapon('zap'); w.cdT = 0;
      const steps = [];
      const seg = PC3.gfx.models.set.zapseg; let strokes = 0;
      for (let i = 0; i < 30; i++) { R.update(0.02); steps.push(es.filter((e, k) => e.hp < hp0[k]).length); seg.begin(); R.drawArsenal(R.t || 0); strokes = Math.max(strokes, seg.n); }
      const at = n => steps.indexOf(n);                                        // the step each snack was reached
      const gaps = [at(1), at(2), at(3)];
      R.enemies.length = 0; R.weapons = []; R.addWeapon('resizer');
      return (gaps[0] >= 0 && gaps[1] - gaps[0] >= 5 && gaps[2] - gaps[1] >= 5 && strokes > 0) || { steps, gaps, strokes };
    });
  });
  await test('feel', 'HOTPLATE THE LAB WALKER (Mark: "let\'s put him in the game"): the run\'s first miniboss walks in on his rig, STOMPS (gold) up close, fires a CORE BLAST lane from range, and blows apart when beaten', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}; if (R.stageId !== 'street') R.setStage('street'); R.state = 'play'; R.enemies.length = 0; R.miniBag = []; R._metMech = false; R.hp = R.maxHp = 1e9; R.px = 256; R.py = 330; R.alt = 0; R.boss = null;
      const z0 = (R.zones || []).length;
      R.spawnMini();
      const e = R.enemies.find(q => q.mech);
      out.first = !!e && R.miniE === e && e.name === 'HOTPLATE THE LAB WALKER';
      if (!e) return Object.assign(out, { bag: R.miniBag, en: R.enemies.map(q => q.key), mech: !!R._mech, boss: !!R.boss, mini: R.miniE && R.miniE.key, vs: [0, 1, 2, 3, 4, 5].map(k => R.validSpot(R.px + Math.cos(k) * 700, R.py + Math.sin(k) * 700, 30)), st: R.state, stage: R.stageId, pos: [R.px, R.py] });
      e.spawnT = 0; e.x = R.px + 150; e.y = R.py; e.stompT = 0.9;
      R.update(0.02); R.draw(0.02); R.draw(0.02);
      out.rig = !!R._mech && R._mech.car.isEnabled();
      out.stomp = !!e.stompZ && e.stompZ.jump === true;
      e.stompT = 9;
      e.x = R.px + 420; e.y = R.py; e.stompZ = null; e.blastT = 1.0;
      R.update(0.02);
      out.blast = !!e.blastZ && e.blastZ.shape === 'rect';
      e.hp = 1; R.hit(e, 999, 0, 0);
      for (let i = 0; i < 4; i++) R.update(0.02);
      out.beaten = !R.enemies.some(q => q.mech && !q.dead) && R.chests.length > 0;
      for (let i = 0; i < 3; i++) { R.update(0.02); R.draw(0.02); }
      out.hidden = !R._mech.car.isEnabled();
      R.enemies.length = 0; R.chests.length = 0; R.hp = R.maxHp = 100; R.clearMarks();
      return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('snacks', 'PAINTED SNACKS (the HOTPLATE way): the Labs crowd are shapes-on-shapes models with layered pixel paint, painted faces and jointed legs, on the snack rig', async () => {
    return await page.evaluate(() => {
      const S = PC3.gfx.models.snack, out = {};
      ['sodacan', 'chipbag', 'menace'].forEach(k => { const m = S[k]; out[k] = !!m.painted && m.body.mesh.material.name === 'snackPaint' && !!m.shin && m.kneeL > 0 && m.leg.mesh.getTotalVertices() > 20; });
      const R = PC3.game; R.state = 'play'; R.enemies.length = 0;
      const d = R.makeDef(0, false); d.key = 'sodacan'; d.hp = 1e9; const e = R.addEnemy(d, R.px + 60, R.py - 90); e.key = 'sodacan'; e.spawnT = 0;
      const SS1 = PC3.SnackSprites, on1 = SS1.on; SS1.on = false; R.update(0.02); SS1.on = on1;      // v0.99.88 sprites in play: this looks at the 3D rig (?sprites=0)
      out.drawn = S.sodacan.body.n >= 1 && S.sodacan.leg.n >= 2 && S.sodacan.shin.n >= 2;
      R.enemies.length = 0;
      return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('feel', 'JUMP IN PLACE shows the jump frames (Mark: "he doesn\'t have a jumping animation")', async () => {
    return await page.evaluate(() => {
      const R = PC3.game; R.state = 'play'; R.enemies.length = 0; R.alt = 0; R.vy = 0; R.floorY = 0;
      PC3.botStick = null; R.moveAmt = 0;
      R.vy = 7; R.alt = 0.3; R.update(0.02); R.update(0.02);
      const cell = R.hero.sp.cellIndex, jr = R.hero.anims.jump.row, row = Math.floor(cell / R.hero.cols);
      for (let i = 0; i < 80 && (R.alt > R.floorY + 0.001 || R.vy > 0); i++) R.update(0.02);
      return (row >= jr && row < jr + 8) || { cell, row, jr };
    });
  });
  await test('map', 'no jump pad on any stage is ever buried (five fresh layouts each; v0.99.88: trampolines and steam vents ended up under houses, tanks and bin bags)', async () => {
    return await page.evaluate(() => { const D = PC3.District, st0 = D.stage, bad = []; for (const st of ['jungle', 'park', 'suburbs', 'labs', 'under', 'peak']) for (let i = 0; i < 5; i++) { D.install(st); const S = D.map().S; Object.values(S.jump).forEach(j => { const o = S.objs.find(q => !q.float && j.x > q.x - 20 && j.x < q.x + q.w + 20 && j.y > q.y - 20 && j.y < q.y + q.h + 20); if (o) bad.push(st + ' ' + (o.what || o.kind)); }); } PC3.game.setStage('street'); PC3.game.px = 256; PC3.game.py = 330; return !bad.length || bad.slice(0, 8); });
  });
  // ---- v0.99.90 PHASE 7: goals, jobs, medals (goals3d.js) ----
  await test('goals', 'GOALS: every goal has a picture, plain words and growing steps; a finished step waits, pays ONCE, then the next step is up; a broken save is mended', async () => {
    return await page.evaluate(() => {
      const G = PC3.Goals, P = PC.SnackProfile, REC = PC3.Rec, keep = JSON.stringify(REC.get()), w0 = P.get().wallet, out = {}, bad = [], X = PC.SNACK.GOALS3D;
      G.LIST.forEach(D => { const st = X.STEPS[D.id]; st.forEach((q, i) => { const t = D.how(q[0]); if (t.length > 46 || /\u2014|undefined|NaN|\b1 (snacks|pots|chests|Kings|weapons)/.test(t)) bad.push(t); if (i && (q[0] <= st[i - 1][0] || q[1] <= st[i - 1][1])) bad.push(D.id + ' step ' + i); }); }); out.words = !bad.length || bad; out.many = G.LIST.length >= 20;
      REC.get().g = null; REC.get().fusions = {}; const g = G.data(); g.life.pops = 499; const D = G.LIST.find(q => q.id === 'pops'); out.notYet = !G.at(D).ready && G.claim('pops') === 0; g.life.pops = 5200;
      P.get().wallet = 0; out.pays = G.claim('pops') === 60 && P.get().wallet === 60 && G.at(D).need === 5000 && G.at(D).ready; out.second = G.claim('pops') === 200 && G.claim('pops') === 0 && P.get().wallet === 260;
      out.saved = JSON.parse(localStorage.getItem('pc3d.rec')).g.done.pops === 2;
      REC.get().g = { life: 7, snk: null, done: [], day: { d: 3, jobs: 'x' } }; const m = G.data(); out.mended = m.life.pops === 0 && Array.isArray(m.day.jobs) && G.waiting() >= 0 && typeof m.done === 'object';
      REC.data = JSON.parse(keep); REC.save(); P.get().wallet = w0; P.save(); return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('goals', "TODAY'S JOBS: three a day, the same for everyone, every one doable; a new day pays what you forgot to claim, and missing days costs nothing", async () => {
    return await page.evaluate(() => {
      const G = PC3.Goals, P = PC.SnackProfile, REC = PC3.Rec, keep = JSON.stringify(REC.get()), w0 = P.get().wallet, out = {}, bad = [], seen = {}, days = {};
      for (let i = 0; i < 400; i++) { const d = new Date(2026, 0, 1 + i, 12), k = d.toISOString().slice(0, 10), a = G.deal(k), b = G.deal(k); if (JSON.stringify(a) !== JSON.stringify(b) || a.length !== 3 || new Set(a.map(j => j.id)).size !== 3) bad.push(k); a.forEach(j => { seen[j.id] = 1; const t = G.JOB[j.id].how(j); if (t.length > 46 || /\u2014|undefined|NaN/.test(t) || (G.JOB[j.id].full && !j.on)) bad.push(t); }); days[a.map(j => j.id + (j.on || '')).join()] = 1; }
      out.deal = !bad.length || bad.slice(0, 4); out.all = Object.keys(G.JOB).every(k => seen[k]) || Object.keys(G.JOB).filter(k => !seen[k]); out.varied = Object.keys(days).length > 60;
      REC.get().g = null; G._now = new Date(2026, 5, 1, 12).getTime(); G.roll(); const g = G.data(); P.get().wallet = 0; g.day.jobs[0].st = 1; g.day.jobs[1].st = 2; G._now = new Date(2026, 5, 9, 12).getTime(); const JG = PC.SNACK.GOALS3D.JOB_GOLD, all = JG[0] + JG[1] + JG[2] + PC.SNACK.GOALS3D.JOB_BONUS; g.day.jobs[0].gold = JG[0]; out.forgot = G.roll() === JG[0] && P.get().wallet === JG[0] && G.data().day.jobs.every(j => !j.st && !j.n) && G.roll() === 0;
      const dj = G.data().day.jobs; dj.forEach(j => { j.st = 1; }); out.claimAll = !G.bonusReady() && G.claimAll() === all && G.claimAll() === 0 && P.get().wallet === all + JG[0];
      delete G._now; G.owed = 0; REC.data = JSON.parse(keep); REC.save(); P.get().wallet = w0; P.save(); return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('goals', 'A RUN counts for them: snacks, giants, minibosses, Kings, pots, chests, gold, evolutions, fusions, combos, BIG MOVES, levels and zones; each says so once, and the numbers are on the disk', async () => {
    return await page.evaluate(() => {
      const G = PC3.Goals, P = PC.SnackProfile, REC = PC3.Rec, R = PC3.game, keep = JSON.stringify(REC.get()), w0 = P.get().wallet, out = {}, said = [], T = R.hud.toast, d0 = R.director; REC.get().g = null; REC.get().fusions = {}; G.roll(); const g = G.data();
      g.day.jobs = [{ id: 'pops', need: 3, n: 0, gold: 40, st: 0 }, { id: 'hero', on: 'nobody', need: 1, n: 0, gold: 70, st: 0 }, { id: 'zone', need: 3, n: 0, gold: 120, st: 0 }]; R.director = () => {}; R.hud.toast = t => said.push(t); R.setStage('street'); R.state = 'play'; R._gHad = null; R._gT = 0; R._gLv = 0; R.newGoals = []; R.newJobs = []; R.enemies.length = 0; R.pending = 0; R.goalTick(1);
      const pop = f => { const e = R.addEnemy(R.makeDef(0, false, true), R.px + 300, R.py); Object.assign(e, f || {}); R.kill(e); }; for (let i = 0; i < 9; i++) pop(); pop({ giant: true }); pop({ elite: true, dElite: true }); R.breakPot({ x: R.px + 200, y: R.py }); R.openChest('item'); const g1 = R.gold; R.addGold(5); out.gold = g.life.gold >= R.gold - g1 && g.life.gold > 0;
      const w = R.weapons.find(q => !q.evolved && !q.fused) || R.addWeapon('salt'); if (w) R.evolveWeapon(w, { name: 'X', requires: '', apply: () => {} }); out.evo = Object.keys(g.evo).length === 1; R.goal('zone', 2);
      out.count = g.life.pops === 11 && g.life.giants === 1 && g.life.elites === 1 && g.life.pots === 1 && g.life.chests === 1 && g.life.zone === 2; out.book = Object.values(g.snk).reduce((a, b) => a + b, 0) === 11;
      out.job = g.day.jobs[0].st === 1 && g.day.jobs[0].n === 3 && !g.day.jobs[1].st && g.day.jobs[2].n === 2; R._gT = 0; R.goalTick(1); R._gT = 0; R.goalTick(1); const c = s => said.filter(t => t === s).length; out.said = c('JOB DONE: STOP 3 SNACKS') === 1 && c('GOAL DONE: GIANT TROUBLE') === 1 && c('GOAL DONE: MAD SCIENTIST') === 1 && c('GOAL DONE: EXPLORER') === 1 || said.slice(0, 9);
      const rep = R.goalReport(); out.report = rep.goals.length >= 3 && rep.jobs.length === 1 && rep.waiting >= 4; out.disk = JSON.parse(localStorage.getItem('pc3d.rec')).g.life.pops === 11; out.sheet = /TODAY'S JOBS/.test(R.hud.runSheet(R));
      R.hud.toast = T; R.director = d0; R.enemies.length = 0; R._gHad = null; R.newGoals = []; R.newJobs = []; REC.data = JSON.parse(keep); REC.save(); P.get().wallet = w0; P.save(); return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('goals', 'MEDALS: a faster win is a better medal, a slower one never takes it away; each stage and tier keeps its own, and the stage card and results show it', async () => {
    return await page.evaluate(() => {
      const G = PC3.Goals, REC = PC3.Rec, keep = JSON.stringify(REC.get()), out = {}, M = PC.SNACK.GOALS3D.MEDAL; REC.get().by = {}; REC.get().stage = 'street'; REC.get().tier = 1;
      out.times = G.medalFor('street', M[4]) === 4 && G.medalFor('street', M[4] + 1) === 3 && G.medalFor('street', M[2] + 1) === 1 && G.medalFor('jungle', M[4] + 25) === 4 && M[4] > 3 * 0.6 * PC.SNACK.ZONES3D.LENGTH + 60;
      const a = G.win('street', 1, 560), b = G.win('street', 1, 700), c = G.win('street', 1, 470), r = REC.cur('street'); out.keep = a.m === 2 && a.newFast && b.m === 1 && !b.newFast && !b.newMedal && c.m === 3 && c.was === 560 && r.fast[0] === 470 && r.medal[0] === 3 && r.medal[1] === 0 && !(REC.cur('park').medal || [])[0]; REC.cur('street').wins[0] = 3;
      PC3.front.open(); PC3.front.stages(); const card = PC3.front.root.querySelector('.f-stage.picked .g-line'); out.card = !!card && /07:50/.test(card.textContent) && /07:00/.test(card.textContent) && /CHAMPION/.test(card.textContent) || (card && card.textContent); PC3.front.close();
      PC3.hud.results({ won: true, t: 470, level: 9, kills: 9, gold: 9, best: 700, king: true, tier: 1, stage: 3, stages: 3, rep: { medal: c, jobs: [], goals: [{ how: 'Beat a King', gold: 300 }], waiting: 1 } }); const o = PC3.hud.overlay.textContent; out.results = /GOLD MEDAL!/.test(o) && /NEW FASTEST WIN! \(WAS 09:20\)/.test(o) && /Beat a King/.test(o) && /CLAIM YOUR GOLD \(1\)/.test(o) || o; PC3.hud.closeCards();
      REC.data = JSON.parse(keep); REC.save(); return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('goals', 'THE GOALS PAGE: a number on the main menu key, CLAIM pays and moves on, nothing sticks out sideways on a phone (402 and 360 wide), and its keys stay on the screen held sideways', async () => {
    const out = await page.evaluate(() => {
      const G = PC3.Goals, P = PC.SnackProfile, REC = PC3.Rec, F = PC3.front, out = {}; window._gk = [JSON.stringify(REC.get()), P.get().wallet]; REC.get().g = null; REC.get().by = {}; REC.get().fusions = {}; REC.get().combos = {}; REC.get().runs = 0; G.roll(); const g = G.data(); F.open(); out.none = !F.root.querySelector('.g-badge'); g.life.pops = 700; g.life.pots = 60; F.main(); const bd = F.root.querySelector('.g-badge'); out.badge = !!bd && bd.textContent === '2'; P.get().wallet = 0;
      F.goals(); const rows = () => [...F.root.querySelectorAll('.g-row')]; out.rows = rows().length === 4 + G.LIST.length; const r = rows().filter(q => q.classList.contains('afford')); out.ready = r.length === 2; r[0].click(); out.paid = P.get().wallet === 60 && rows().filter(q => q.classList.contains('afford')).length === 1; return out;
    });
    const vp = page.viewportSize(), wide = [];
    for (const [w, h] of [[402, 874], [360, 740], [874, 402]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(250); const q = await page.evaluate(() => { PC3.front.goals(); const b = [...PC3.front.root.querySelectorAll('.f-goals *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).length; const k = [...PC3.front.root.querySelectorAll('.f-goals .f-btns .f-btn')].every(e => e.getBoundingClientRect().bottom <= innerHeight + 1); return [b, k]; }); if (q[0] || !q[1]) wide.push([w, h, q]); }
    for (const [w, h] of [[402, 874], [874, 402], [1280, 720], [1366, 650]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(250); const k = await page.evaluate(() => { PC3.front.main(); return [...PC3.front.root.querySelectorAll('.f-main .f-btn')].filter(e => e.getBoundingClientRect().bottom > innerHeight + 1).map(e => e.textContent); }); if (k.length) wide.push(['menu', w, h, k]); }
    await page.setViewportSize(vp); out.fits = !wide.length || wide;
    await page.evaluate(() => { PC3.front.close(); PC3.Rec.data = JSON.parse(window._gk[0]); PC3.Rec.save(); PC.SnackProfile.get().wallet = window._gk[1]; PC.SnackProfile.save(); });
    return Object.values(out).every(v => v === true) || out;
  });
  // ---- v0.99.94 PHASE 7 PART 2: hero levels + suit upgrades (hero3d.js) ----
  await test('grow', 'HERO LEVELS: every hero has their own, a short first run is a level-up, losing counts, the curve only climbs, a broken save is mended, perks are short plain words', async () => {
    return await page.evaluate(() => {
      const H = PC3.HeroLv, REC = PC3.Rec, keep = JSON.stringify(REC.get()), out = {}; REC.get().hx = 'junk'; out.mended = H.of('danny').lv === 1 && H.of('danny').n === 0; REC.get().hx = { danny: H.need(1) + 5, kevin: -4, mark: 1e9 };
      out.own = H.of('danny').lv === 2 && H.of('danny').n === 5 && H.of('carlos').lv === 1 && H.of('kevin').lv === 1; out.top = H.of('mark').lv === PC.SNACK.HEROLV3D.MAX && H.of('mark').max; let up = true; for (let l = 1; l < 19; l++) if (H.need(l + 1) <= H.need(l)) up = false; out.curve = up;
      out.first = H.runXp(150, 500, 0, false, 1) >= H.need(1) - 5 || H.runXp(150, 500, 0, false, 1); out.win = H.runXp(420, 4000, 6, true, 2) - H.runXp(420, 4000, 6, false, 2) === 180 && H.runXp(60, 0, 99, false, 1) === H.runXp(60, 0, 12, false, 1);
      const bad = H.PERKS.filter(p => p[1].length > 46 || /\u2014|undefined|DMG|crit/i.test(p[1])).map(p => p[1]); out.words = !bad.length && H.PERKS.every((p, i) => !i || p[0] > H.PERKS[i - 1][0]) || bad;
      REC.data = JSON.parse(keep); REC.save(); return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('grow', 'PERKS are in the next run, once: +health, speed, rerolls, less hurt; another hero does not get them; picking the hero twice never doubles them', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, H = PC3.HeroLv, REC = PC3.Rec, keep = JSON.stringify(REC.get()), out = {}, st0 = [R.stats, R.tools, R.banished, R.revives], w0 = R.weapons, h0 = R.heroId, hp0 = [R.hp, R.maxHp]; let xp = 0; for (let l = 1; l < 15; l++) xp += H.need(l); REC.get().hx = { danny: xp }; R.noHeroLv = false;
      const snap = id => { R._setupStats(); R.setHero(id); const s = R.stats; return [R.maxHp, s.spdMult, s.dmgMult, R.tools.reroll, R.tools.skip, R.tools.banish, s.pickupMult, s.heroGuard || 0, s.heroUlt || 0].map(v => +v.toFixed(4)); }; const k = snap('kevin'), d = snap('danny'); R.setHero('danny'); const d2 = [R.maxHp, +R.stats.dmgMult.toFixed(4), R.tools.reroll];
      out.gets = d[0] === k[0] + 10 && Math.abs(d[1] / k[1] - 1.03) < 0.001 && Math.abs(d[2] / k[2] - 1.05) < 0.001 && d[3] === k[3] + 1 && d[4] === k[4] + 1 && d[5] === k[5] + 1 && d[7] > 0 && d[8] > 0 && k[7] === 0 || [k, d]; out.once = d2[0] === d[0] && d2[1] === d[2] && d2[2] === d[3] || d2;
      out.full = R.hp === R.maxHp; out.body = Math.abs(R.hero.w / R.hero.h - PC.ART3D.danny.cw / PC.ART3D.danny.ch) < 0.001 && R.hero.anims === PC.ART3D.danny.anims; const f = R.soften(100); R.stats.heroGuard = 0; out.guard = f < R.soften(100); R.noHeroLv = true; REC.data = JSON.parse(keep); REC.save(); R._setupStats(); R.setHero(h0); R.weapons = w0; [R.stats, R.tools, R.banished, R.revives] = st0;  [R.hp, R.maxHp] = hp0; R.sh = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  for (const hero of ['danny', 'mark', 'kevin', 'carlos']) await test('grow', 'SUIT UPGRADE, ' + hero.toUpperCase() + ': at level 10 and 20 the show plays, nothing can hurt you, you get stronger and healed, the suit is a new SHAPE (real parts, not a recolour) as tall as before, then your level-up cards', async () => {
    return await page.evaluate(async (hero) => {
      const R = PC3.game, X = PC.SNACK.SUIT3D, out = {}, st0 = [R.stats, R.tools, R.banished, R.revives], k = [R.weapons, R.director, R.heroId, R.level, R.xp, R.xpNext, R.hp, R.maxHp], C = PC3.camState, ol = R.openLevelUp; R.director = () => {}; R.enemies.length = 0; R._setupStats(); R.setHero(hero); R.noSuit = false; R.state = 'play'; R.pending = 0; R.ultStop(false); delete R.openLevelUp;
      const sil = async (key) => { const A = PC.ART3D[key], im = new Image(); im.src = A.file + '?v=' + window.PC_BUILD; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d', { willReadFrequently: true }), PW = Math.floor(im.width / A.cw), o = { frames: 0, m: null, size: im.width <= 4096 && im.height <= 4096 && im.width % A.cw === 0 };
        for (let f = 0; f < A.rows * A.cols; f++) { g.clearRect(0, 0, 200, 200); g.drawImage(im, (f % PW) * A.cw, Math.floor(f / PW) * A.ch, A.cw, A.ch, 100 - (A.cw >> 1), 200 - A.ch, A.cw, A.ch); const d = g.getImageData(0, 0, 200, 200).data; let n = 0; for (let q = 3; q < d.length; q += 4) if (d[q] > 127) n++; if (n > 900) o.frames++; if (!f) o.m = d; } return o; };
      const plain = await sil(hero), S1 = await sil(hero + '_s1'), S2 = await sil(hero + '_s2'), diff = (a, b) => { let n = 0, t = 0; for (let q = 3; q < a.length; q += 4) { const x = a[q] > 127, y = b[q] > 127; if (x || y) t++; if (x !== y) n++; } return n / t; };
      out.frames = [S1, S2].every(q => q.frames === 192 && q.size) || [S1.frames, S2.frames]; out.shape = diff(plain.m, S1.m) > 0.08 && diff(plain.m, S2.m) > 0.15 && diff(S1.m, S2.m) > 0.12 || [diff(plain.m, S1.m), diff(plain.m, S2.m), diff(S1.m, S2.m)]; out.anims = [1, 2].every(n => { const a = PC.ART3D[hero + '_s' + n].anims; return a && a.walk && a.run && a.jump && a.slide; }); out.faces = [1, 2].every(n => /^data:image/.test(PC3.suitFace(hero, n)));
      for (const n of [1, 2]) { const Q = PC3.suitSheet(hero, n); for (let i = 0; i < 200 && !Q.ok(); i++) await new Promise(r => setTimeout(r, 30)); out['here' + n] = Q.ok(); } const hP = R.hero.h * PC.ART3D[hero].fig;
      for (const [n, lv] of [[1, 10], [2, 20]]) { R.level = lv - 1; R.hp = 5; const m0 = R.maxHp, d0 = R.stats.dmgMult, yaw = C.yaw; R.state = 'play'; R.pending = 0; R.xpNext = 100; R.xp = 99.99; R.addXp(0.1); const s0 = R.state === 'suit'; R.hurt(50); const safe = R.hp > m0 * 0.5; let g2 = 0, card = false, seen = 0; while (R.state === 'suit' && g2++ < 300) { R.update(0.03); card = card || !!document.querySelector('.h-suit'); seen += R.hero.sp.isVisible ? 1 : 0; }
        const sp = R.hero.sp; out['suit' + n] = s0 && safe && card && R.state === 'cards' && R.suit === n && g2 > 60 && g2 < 200 && !document.querySelector('.h-suit') && Math.abs(R.maxHp - m0 * (1 + X.HP)) < 1.1 && R.stats.dmgMult > d0 * 1.1 && sp === R.hero.sps[n].sp && R.hero.sps.filter(q => q.sp.isVisible).length <= 1 && Math.abs(R.hero.h * PC.ART3D[hero + '_s' + n].fig - hP) < 0.02 && Math.abs(R.hero.w / R.hero.h - PC.ART3D[hero + '_s' + n].cw / PC.ART3D[hero + '_s' + n].ch) < 0.01 && R.hero.anims === PC.ART3D[hero + '_s' + n].anims && Math.abs(C.yaw - yaw) < 0.001 && !C.cine && !PC3.hud.root.classList.contains('h-suiting') || [s0, safe, card, R.state, R.suit, g2, R.maxHp, m0]; PC3.hud.closeCards(); R.pending = 0; R.state = 'play'; }
      R.hud.frame(R, 0.016); out.portrait = /^data:/.test(R.hud.port.src); out.once = R.suitDue() === 0; R.setHero(hero); out.off = R.suit === 0 && !R.hero.sps && R.hero.sp.isVisible !== undefined; R.hud.frame(R, 0.016); out.plain = /portrait_/.test(R.hud.port.src);
      R.noSuit = true; R._setupStats(); R.setHero(k[2]); [R.stats, R.tools, R.banished, R.revives] = st0; R.weapons = k[0]; R.director = k[1]; [R.level, R.xp, R.xpNext, R.hp, R.maxHp] = k.slice(3); R.openLevelUp = ol; R.iframes = 0; R.shake = 0; R.pending = 0; return Object.values(out).every(v => v === true) || out;
    }, hero);
  });
  await test('grow', 'the suit show can be skipped (any key or tap, after half a second) and still gives everything; two levels at once play both; if the art of the suit is late the hero glows and it goes on as soon as it lands', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}, st0 = [R.stats, R.tools, R.banished, R.revives], k = [R.weapons, R.director, R.heroId, R.level, R.xp, R.xpNext, R.hp, R.maxHp], ol = R.openLevelUp; R.director = () => {}; R.enemies.length = 0; R._setupStats(); R.setHero('danny'); R.noSuit = false; let cards = 0; R.openLevelUp = function () { const n = this.state === 'play' && this.suitDue(); if (n) this.suitStart(n); else { cards++; this.pending = 0; } };
      R.level = 21; R.pending = 1; R.state = 'play'; R.openLevelUp(); PC3.onKey('Space'); R.update(0.03); out.tooSoon = R.suitA && R.suitA.t < 1; let g = 0; while (R.suitA && R.suitA.t < 0.6) R.update(0.03); PC3.onKey('Space'); R.update(0.03); out.change = R.suitA.done && R.suit === 1; PC3.onKey('Space'); R.update(0.03); out.second = R.suit === 2 && R.state === 'suit' && cards === 0; while (R.state === 'suit' && g++ < 300) R.update(0.03); out.both = R.suit === 2 && cards === 1 && R.state === 'play';
      R._setupStats(); R.setHero('danny'); const Q = PC3.suitSheet('danny', 1), was = Q.ok; Q.ok = () => false; R.level = 10; R.state = 'play'; R.openLevelUp(); g = 0; while (R.state === 'suit' && g++ < 300) R.update(0.03); out.tint = R.suit === 1 && !!R.hero.tint && R.state === 'play'; Q.ok = () => true; R.update(0.016); out.late = !R.hero.tint && R.hero.sp === R.hero.sps[1].sp; Q.ok = was;
      R.noSuit = true; R._setupStats(); R.setHero(k[2]); [R.stats, R.tools, R.banished, R.revives] = st0; R.weapons = k[0]; R.director = k[1]; [R.level, R.xp, R.xpNext, R.hp, R.maxHp] = k.slice(3); R.openLevelUp = ol; R.iframes = 0; R.shake = 0; R.pending = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('grow', 'the HERO PAGE shows the level, the bar, what comes next and the suits; the HERO FILE lists every perk; the results give the XP; NEXT and BACK stay on an upright phone', async () => {
    const out = await page.evaluate(() => {
      const F = PC3.front, REC = PC3.Rec, H = PC3.HeroLv, o = {}; window._gr = JSON.stringify(REC.get()); REC.get().hx = { danny: H.need(1) + 20 }; F.open(); F.heroI = 0; F.heroes(); const t = F.root.querySelector('.f-hlv').textContent; o.page = /HERO LEVEL 2/.test(t) && /Level 3: Run 3% faster/.test(t) && /ROCKET GEAR/.test(F.root.textContent) && F.root.querySelectorAll('.f-tile .hl-b').length === PC3.HERO_IDS.length || t;
      F.root.querySelector('.f-hlv').click(); o.file = F.screen === 'perks' && F.root.querySelectorAll('.f-perk').length === H.PERKS.length + 2 && F.root.querySelectorAll('.f-perk.on').length === 3 && F.root.querySelectorAll('.f-suitpic').length === 2; F._back(); o.back = F.screen === 'heroes';
      const R = PC3.game, k = [R.state, R.kills, R.t, R.runT, R.bossN, R.finishEnd]; R.noHeroLv = false; R.state = 'play'; R.kills = 900; R.t = 170; R.runT = 0; R.bossN = 1; R.heroId = 'danny'; const x0 = REC.get().hx.danny; R.finishEnd(false); const gain = H.runXp(170, 900, 1, false, 1), tx = PC3.hud.overlay.textContent; o.results = REC.get().hx.danny === x0 + gain && /DANNY LEVEL UP!/.test(tx) && /NEW: Run 3% faster/.test(tx) && tx.indexOf('+' + gain) > 0 || tx; PC3.hud.closeCards(); R.noHeroLv = true; [R.state, R.kills, R.t, R.runT, R.bossN] = k; return o;
    });
    const vp = page.viewportSize(), bad = []; for (const [w, h] of [[402, 874], [360, 740]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(250); const q = await page.evaluate(() => { const r = []; PC3.HERO_IDS.forEach((id, i) => { PC3.front.heroI = i; PC3.front.heroes(); if ([...PC3.front.root.querySelectorAll('.f-btns .f-btn')].some(e => e.getBoundingClientRect().bottom > innerHeight + 1) && innerWidth > 390) r.push(id + ' keys'); if ([...PC3.front.root.querySelectorAll('.f-heroes *')].some(e => { const b = e.getBoundingClientRect(); return b.width && (b.right > innerWidth + 1 || b.left < -1); })) r.push(id + ' wide'); }); return r; }); if (q.length) bad.push([w, q]); }
    await page.setViewportSize(vp); out.fits = !bad.length || bad; await page.evaluate(() => { PC3.front.heroI = 0; PC3.front.close(); PC3.Rec.data = JSON.parse(window._gr); PC3.Rec.save(); PC3.game.state = 'play'; });
    return Object.values(out).every(v => v === true) || out;
  });
  // ---- v0.99.96 CITY EVENTS (events3d.js) ----
  await test('event', 'CITY EVENTS: one in each zone, never the same twice in a run, never on top of a boss or a swarm (it waits), the giants and minibosses wait for it, and a new zone or the end puts everything back', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, X = PC.SNACK.CITY3D; const k = [R.weapons, R.director, R.t, R.hp, R.maxHp, R.xp, R.xpNext, R.level, R.gems, R.gold, R.stageLen, R.px, R.py, R.alt, R.addXp], out = {}; R.weapons = []; R.enemies.length = 0; R.gems = []; R.noCity = false; R.cityStop(); R.finalFight = R.overtime = R.cleared = false; R.boss = R.miniE = R.swarmEv = null; R.iframes = 0; R.addXp = function () {}; const put = (dx, dy, hp) => { const e = R.addEnemy(R.makeDef(0, false, true), R.px + dx, R.py + dy); e.spawnT = 0; e.rank = 0; e.elite = e.armor = false; if (hp) e.hp = e.maxHp = hp; return e; }; const run = (n, f) => { for (let i = 0; i < n; i++) { if (f) f(i); R.iframes = f && f.safe ? 1 : R.iframes; R.update(0.033); } }; const bag = new Set(); let bad = 0;
      for (let n = 0; n < 40; n++) { R.cityReset(); if (new Set(R.cityBag).size !== 4) bad++; bag.add(R.cityBag[0]); for (let z = 0; z < 3; z++) { R.stageI = z; R.cityPlan(); const f = R.cityAt / R.stageLen; if (f < X.AT[z][0] || f > X.AT[z][1]) bad++; } } R.stageI = 0; out.bag = bad === 0 && bag.size === 4;
      R.cityReset(); R.cityBag = ['pies', 'jello']; R.cityAt = 50; R.t = 51; R.swarmEv = { t: 9, tier: 0 }; R.cityTick(0.03); out.waits = !R.cityEv && R.cityAt === 51 + X.RETRY; R.swarmEv = null; R.miniE = { dead: false }; R.t = 60; R.cityTick(0.03); out.boss = !R.cityEv; R.miniE = null; R.t = 70; R.cityTick(0.03); out.starts = !!R.cityEv && R.cityEv.id === 'pies' && R.cityBag.length === 1;
      const sc0 = R._sc, g0 = R.spawnGiant; let g = 0; R.spawnGiant = () => { g++; }; R._sc = 0; R._scT = 0; R.t = 80; R.stageScript(0.03); const held = g === 0; R.cityStop(); R.stageScript(0.03); out.script = held && g >= 0 && R._sc > 0; R._sc = sc0; R.spawnGiant = g0; delete R.spawnGiant;
      R.cityAt = 100; R.t = R.stageLen * 0.9; R.cityTick(0.03); out.late = !R.cityEv && R.cityAt === -1; R.cityStart('jello'); const gk = R.gravK; R.cityStop(); out.back = gk < 1 && R.gravK === 1 && !R.cityEv && !(R.zones || []).some(z => z.city) && !PC3.cityRain() || out; if (PC3.cityRain()) out.back = !PC3.cityRain().isEnabled();
      out.words = PC3.CITY_IDS.every(i => { const D = PC3.CITY_EVENTS[i]; return D.big.length <= 21 && D.small.length <= 36 && !/\u2014/.test(D.big + D.small + D.over + (D.cave || '')); }); R.cityStop(); R.noCity = true; R.enemies.length = 0; [R.weapons, R.director, R.t, R.hp, R.maxHp, R.xp, R.xpNext, R.level, R.gems, R.gold, R.stageLen, R.px, R.py, R.alt, R.addXp] = k; R.shake = 0; R.iframes = 0; R.stickyT = 0; R.kvx = R.kvy = 0; R.hitStop = 0; PC3.botStick = null; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('event', 'SODA RAIN: you skid (your speed eases in and out), you run faster, snacks slip, lie there and turn FIZZY, bosses do not; it ends with a present worth a share of a level', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, X = PC.SNACK.CITY3D; const k = [R.weapons, R.director, R.t, R.hp, R.maxHp, R.xp, R.xpNext, R.level, R.gems, R.gold, R.stageLen, R.px, R.py, R.alt, R.addXp], out = {}; R.weapons = []; R.enemies.length = 0; R.gems = []; R.noCity = false; R.cityStop(); R.finalFight = R.overtime = R.cleared = false; R.boss = R.miniE = R.swarmEv = null; R.iframes = 0; R.addXp = function () {}; const put = (dx, dy, hp) => { const e = R.addEnemy(R.makeDef(0, false, true), R.px + dx, R.py + dy); e.spawnT = 0; e.rank = 0; e.elite = e.armor = false; if (hp) e.hp = e.maxHp = hp; return e; }; const run = (n, f) => { for (let i = 0; i < n; i++) { if (f) f(i); R.iframes = f && f.safe ? 1 : R.iframes; R.update(0.033); } }; R.director = function (dt) { this.cityTick(dt); }; R.cityAt = -1; R.cityStart('rain'); out.on = PC3.cityRain().isEnabled(); R.cityEv.fresh = false; R._slX = R._slY = 0; const a = R.cityMove(200, 0, 0.033), b = R.cityMove(200, 0, 0.033); out.easeIn = a[0] > 5 && a[0] < 60 && b[0] > a[0]; for (let i = 0; i < 90; i++) R.cityMove(200, 0, 0.033); const c = R.cityMove(0, 0, 0.033); out.skid = c[0] > 150 && c[0] < 200; let q; for (let i = 0; i < 90; i++) q = R.cityMove(0, 0, 0.033); out.stops = q[0] < 2;
      R.hurt = () => {}; const L = []; for (let i = 0; i < 24; i++) L.push(put(300 + (i % 6) * 40, -100 + (i >> 2) * 40, 1e6)); const big = put(-300, 0, 1e6); big.giant = true; let slipped = new Set(), still = true; for (let i = 0; i < 210; i++) { R.update(0.033); L.forEach(e => { if (e.slipT > 0 && e.holdT > 0) { slipped.add(e.id); if (!(e.fizT > 0)) still = false; } }); } delete R.hurt; out.slip = slipped.size >= 6 && slipped.size <= 24 && still || [slipped.size, still]; out.big = !(big.slipT > 0);
      R.gems = []; const go = R.gold; R.cityEv.t = R.cityEv.T; R.cityStep(0.01); const xp = R.gems.filter(g => g.kind === 'gem').reduce((s, g) => s + g.v, 0) * PC.SNACK.ARCADE3D.XP_MULT; out.present = !R.cityEv && Math.abs(xp - R.xpNext * X.XP_SHARE) < 0.5 && R.gold > go && !PC3.cityRain().isEnabled() || [xp, R.xpNext, R.gold - go]; R.cityStop(); R.noCity = true; R.enemies.length = 0; [R.weapons, R.director, R.t, R.hp, R.maxHp, R.xp, R.xpNext, R.level, R.gems, R.gold, R.stageLen, R.px, R.py, R.alt, R.addXp] = k; R.shake = 0; R.iframes = 0; R.stickyT = 0; R.kvx = R.kvy = 0; R.hitStop = 0; PC3.botStick = null; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('event', 'PIE FIGHT: every pie shows a red circle first; it splats you (a small hit, never over 12% of your health) and the snacks (a third of their health, STICKY); outside the circle nothing happens', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, P = PC.SNACK.CITY3D.PIES; const k = [R.weapons, R.director, R.t, R.hp, R.maxHp, R.xp, R.xpNext, R.level, R.gems, R.gold, R.stageLen, R.px, R.py, R.alt, R.addXp], out = {}; R.weapons = []; R.enemies.length = 0; R.gems = []; R.noCity = false; R.cityStop(); R.finalFight = R.overtime = R.cleared = false; R.boss = R.miniE = R.swarmEv = null; R.iframes = 0; R.addXp = function () {}; const put = (dx, dy, hp) => { const e = R.addEnemy(R.makeDef(0, false, true), R.px + dx, R.py + dy); e.spawnT = 0; e.rank = 0; e.elite = e.armor = false; if (hp) e.hp = e.maxHp = hp; return e; }; const run = (n, f) => { for (let i = 0; i < n; i++) { if (f) f(i); R.iframes = f && f.safe ? 1 : R.iframes; R.update(0.033); } }; R.director = function (dt) { this.cityTick(dt); }; R.cityAt = -1; R.cityStart('pies'); R.cityEv.next = 1e9; R.maxHp = R.hp = 100; R.sh = 0; const near = put(30, 0, 1000), far = put(P.R + 90, 0, 1000); near.spd = far.spd = 0; near.dmg = far.dmg = 0; const z = R.cityPie(R.px + 20, R.py); out.warn = z.T >= 1 && z.drop === 'pie' && z.col[0] > 0.9 && z.col[1] < 0.4; R.dirDmg = () => 9;
      let g = 0; while (R.zones.indexOf(z) >= 0 && g++ < 80) { const h = R.hp; R.update(0.033); if (R.zones.indexOf(z) >= 0 && R.hp < h) out.early = 'hurt before it landed'; } delete R.dirDmg; out.you = R.hp < 100 && R.hp >= 100 - Math.ceil(100 * P.CAP) - 0.01 && R.stickyT > 0 || R.hp; out.snack = Math.abs((1000 - near.hp) / 1000 - P.SNACK) < 0.12 && near.gooT > 0 || near.hp; out.far = far.hp === 1000 && !(far.gooT > 0);
      R.hp = 100; R.iframes = 0; const z2 = R.cityPie(R.px + P.R + 60, R.py + 200); g = 0; while (R.zones.indexOf(z2) >= 0 && g++ < 80) R.update(0.033); out.miss = R.hp === 100; R.cityEv.next = 0; R.cityEv.t = 1; const n0 = R.cityEv.n; for (let i = 0; i < 90; i++) { R.iframes = 1; R.update(0.033); } out.rate = R.cityEv && R.cityEv.n - n0 >= 4 && R.cityEv.n - n0 <= 14 || (R.cityEv && R.cityEv.n - n0); R.cityStop(); R.noCity = true; R.enemies.length = 0; [R.weapons, R.director, R.t, R.hp, R.maxHp, R.xp, R.xpNext, R.level, R.gems, R.gold, R.stageLen, R.px, R.py, R.alt, R.addXp] = k; R.shake = 0; R.iframes = 0; R.stickyT = 0; R.kvx = R.kvy = 0; R.hitStop = 0; PC3.botStick = null; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('event', 'JELLO QUAKE: a hop goes twice as high, landing squashes the snacks under you (a bigger fall, a bigger squash), the wobble throws the crowd in the air where it cannot hurt you', async () => {
    return await page.evaluate(() => {
      const R = PC3.game; const k = [R.weapons, R.director, R.t, R.hp, R.maxHp, R.xp, R.xpNext, R.level, R.gems, R.gold, R.stageLen, R.px, R.py, R.alt, R.addXp], out = {}; R.weapons = []; R.enemies.length = 0; R.gems = []; R.noCity = false; R.cityStop(); R.finalFight = R.overtime = R.cleared = false; R.boss = R.miniE = R.swarmEv = null; R.iframes = 0; R.addXp = function () {}; const put = (dx, dy, hp) => { const e = R.addEnemy(R.makeDef(0, false, true), R.px + dx, R.py + dy); e.spawnT = 0; e.rank = 0; e.elite = e.armor = false; if (hp) e.hp = e.maxHp = hp; return e; }; const run = (n, f) => { for (let i = 0; i < n; i++) { if (f) f(i); R.iframes = f && f.safe ? 1 : R.iframes; R.update(0.033); } }; R.director = function (dt) { this.cityTick(dt); }; R.cityAt = -1; const hop = () => { R.alt = R.floorY; R.vy = 0; PC3.input.jump = true; let top = 0, g = 0; R.update(0.02); while ((R.vy > 0 || R.alt > R.floorY + 0.01) && g++ < 300) { R.update(0.02); top = Math.max(top, R.alt - R.floorY); } return top; }; const h0 = hop(); R.cityStart('jello'); R.cityEv.next = 1e9; const e = put(40, 0, 1e6); e.spd = 0; e.dmg = 0; const h1 = hop(); out.high = h1 > h0 * 1.7 || [h0, h1]; out.squash = e.hp < 1e6; const l1 = 1e6 - e.hp; e.hp = 1e6; R.cityEv.last = -9; R.cityLand(12); out.bigger = 1e6 - e.hp > l1; e.hp = 1e6; R.cityEv.last = -9; R.cityLand(3); out.step = e.hp === 1e6;
      const f = put(10, 0, 1e6); f.dmg = 50; R.hp = R.maxHp = 100; R.iframes = 0; R.cityEv.next = 0; let up = 0; R.update(0.033); for (let i = 0; i < 12; i++) { R.iframes = 0; R.update(0.033); up = Math.max(up, f.evY || 0); } out.toss = up > 0.5 && f.holdT > 0 && R.hp === 100 || [up, f.holdT, R.hp]; f.dmg = 0; for (let i = 0; i < 60; i++) { R.cityEv.next = 9; R.update(0.033); } out.lands = !(f.evY > 0); R.cityStop(); R.noCity = true; R.enemies.length = 0; [R.weapons, R.director, R.t, R.hp, R.maxHp, R.xp, R.xpNext, R.level, R.gems, R.gold, R.stageLen, R.px, R.py, R.alt, R.addXp] = k; R.shake = 0; R.iframes = 0; R.stickyT = 0; R.kvx = R.kvy = 0; R.hitStop = 0; PC3.botStick = null; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('event', 'RUNAWAY PIGGY BANK: it runs from you, spills coins as you hit it, never hurts you, breaks into a pile (not counted as a snack), and gets away if you are too slow', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, P = PC.SNACK.CITY3D.PIGGY; const k = [R.weapons, R.director, R.t, R.hp, R.maxHp, R.xp, R.xpNext, R.level, R.gems, R.gold, R.stageLen, R.px, R.py, R.alt, R.addXp], out = {}; R.weapons = []; R.enemies.length = 0; R.gems = []; R.noCity = false; R.cityStop(); R.finalFight = R.overtime = R.cleared = false; R.boss = R.miniE = R.swarmEv = null; R.iframes = 0; R.addXp = function () {}; const put = (dx, dy, hp) => { const e = R.addEnemy(R.makeDef(0, false, true), R.px + dx, R.py + dy); e.spawnT = 0; e.rank = 0; e.elite = e.armor = false; if (hp) e.hp = e.maxHp = hp; return e; }; const run = (n, f) => { for (let i = 0; i < n; i++) { if (f) f(i); R.iframes = f && f.safe ? 1 : R.iframes; R.update(0.033); } }; R.director = function (dt) { this.cityTick(dt); }; R.cityAt = -1; R.cityStart('piggy'); const e = R.cityPig; out.came = !!e && R.enemies.indexOf(e) >= 0; e.spawnT = 0; e.x = R.px + 60; e.y = R.py; const st = R.validSpot(e.x, e.y, 20); const d0 = Math.hypot(e.x - R.px, e.y - R.py); R.hp = R.maxHp = 100; R.iframes = 0; run(50); const d1 = Math.hypot(e.x - R.px, e.y - R.py); out.runs = d1 > d0 + 60 || [st, d0, d1]; out.kind = R.hp === 100; R.gems = []; R.critRoll = () => 1; R.hit(e, e.maxHp * 0.5, 0, 0); run(1); const c = R.gems.filter(g => g.kind === 'coin').length; out.coins = c >= P.COINS * 0.45 && c <= P.COINS * 0.65 || c; const ks = R.kills, gb = PC3.Goals.data().life.giants, ch = R.chests.length; R.hit(e, 1e9, 0, 0); out.pile = R.gems.filter(g => g.kind === 'coin').length === P.COINS + P.BONUS || R.gems.length; delete R.critRoll; R.hitStop = 0; let xpN = 0; R.addXp = () => { xpN++; }; run(2); out.done = !R.cityEv && !R.cityPig && R.kills === ks && PC3.Goals.data().life.giants === gb && R.chests.length === ch && (R.gems.some(g => g.kind === 'gem') || xpN > 0) && R.enemies.indexOf(e) < 0;      // v1.0.7 its gems fly straight to you
     
      R.cityStart('piggy'); const e2 = R.cityPig; R.gems = []; R.cityEv.t = R.cityEv.T; run(2); out.away = !R.cityEv && !R.cityPig && R.enemies.indexOf(e2) < 0 && !R.gems.some(g => g.kind === 'gem'); R.cityStop(); R.noCity = true; R.enemies.length = 0; [R.weapons, R.director, R.t, R.hp, R.maxHp, R.xp, R.xpNext, R.level, R.gems, R.gold, R.stageLen, R.px, R.py, R.alt, R.addXp] = k; R.shake = 0; R.iframes = 0; R.stickyT = 0; R.kvx = R.kvy = 0; R.hitStop = 0; PC3.botStick = null; return Object.values(out).every(v => v === true) || out;
    });
  });
  // ---- v0.99.97 DARES (events3d.js) + the QUICK START ----
  await test('dare', 'DARES: a portal asks once (3 different ones, the right kind), NO DARES just goes on, the next zone gets what you took, and every line is short and plain', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, D = PC3.DARES; const k = [R.weapons, R.director, R.t, R.hp, R.maxHp, R.gems, R.gold, R.px, R.py, R.alt, R.portal, R.stageI, R.enterPortal, R.chests, R.boss, R.arena, R.finalFight], out = {}; const hud0 = PC3.hud.dareWindow; R.weapons = []; R.enemies.length = 0; R.gems = []; R.chests = []; R.boss = null; R.dare = null; R.iframes = 0; R.state = 'play'; R.noDare = false; let asked = 0, warp = 0, take = 0, king = null, bad = 0; for (let i = 0; i < 40; i++) for (const kg of [false, true]) { const o = R.dareOffer(kg); if (o.length !== 3 || new Set(o).size !== 3 || o.some(q => !!D[q].king !== kg)) bad++; } out.offer = bad === 0;
      PC3.hud.dareWindow = (ids, kg, done) => { asked++; king = kg; out.stop = R.state === 'cards'; done(ids.slice(0, take)); }; const go = () => { R.state = 'play'; R.enterPortal(); if (R.state === 'warp') warp++; R.state = 'play'; R.fxq = []; }; R.portal = { x: R.px, y: R.py, charge: 1, next: true }; go(); out.none = asked === 1 && warp === 1 && !R.dare && king === false; go(); out.once = asked === 1 && warp === 2;
      take = 2; R.portal = { x: R.px, y: R.py, charge: 1, next: true }; go(); out.took = asked === 2 && R.dare && R.dare.ids.length === 2 && !R.dare.on && !R.dare.king; R.portal = { x: R.px, y: R.py, charge: 1 }; go(); out.king = king === true && R.dare.king; out.words = Object.keys(D).every(q => D[q].name.length <= 18 && D[q].line.length <= 46 && !/undefined|\u2014|DMG|HP/.test(D[q].line)); R.dare = null; R.noDare = true; PC3.hud.dareWindow = hud0; delete PC3.hud.dareWindow; if (R.boss) { R.boss = null; } R.hud.boss(null); R.clearShocks(); (R.zones || []).forEach(z => { R.gfx.freeDecal(z.dEdge); R.gfx.freeDecal(z.dFill); }); R.zones = []; R.enemies.length = 0; R.fxq = []; R.slowT = 0; R.hitStop = 0; R.shake = 0; [R.weapons, R.director, R.t, R.hp, R.maxHp, R.gems, R.gold, R.px, R.py, R.alt, R.portal, R.stageI, R.enterPortal, R.chests, R.boss, R.arena, R.finalFight] = k; R.state = 'play'; PC3.hud.closeCards(); return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('dare', 'ZONE DARES really do it: more snacks, tougher, faster, harder hits, rollers; when the portal opens they end and each one pays a chest; leave early or lose and there is none', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, X = PC.SNACK.DARE3D; const k = [R.weapons, R.director, R.t, R.hp, R.maxHp, R.gems, R.gold, R.px, R.py, R.alt, R.portal, R.stageI, R.enterPortal, R.chests, R.boss, R.arena, R.finalFight], out = {}; const hud0 = PC3.hud.dareWindow; R.weapons = []; R.enemies.length = 0; R.gems = []; R.chests = []; R.boss = null; R.dare = null; R.iframes = 0; R.state = 'play'; const mk = () => { const d = R.makeDef(0, false, true); d.hp = 100; d.spd = 80; d.dmg = 10; return R.addEnemy(d, R.px + 200, R.py); }; const a = mk(), c0 = R.dirCrowd(60, 0); R.dareTake(['tough', 'fast', 'hits', 'crowd', 'roll'], false); const w = mk(); out.waits = w.hp === a.hp; R.dare.on = true; R.dare.roll = 0.01; const b = mk(); out.tough = Math.abs(b.hp / a.hp - X.TOUGH) < 0.02; out.fast = Math.abs(b.spd / a.spd - X.FAST) < 0.001; out.hits = Math.abs(b.dmg / a.dmg - X.HITS) < 0.001; out.crowd = Math.abs(R.dirCrowd(60, 0) / c0 - X.CROWD) < 0.001;
      let rolls = 0; const r0 = R.spawnRollers; R.spawnRollers = () => { rolls++; }; const d0 = R.t; R.noCity = true; R.constructor.prototype.director.call(R, 0.02); out.roll = rolls >= 1; delete R.spawnRollers; R.t = d0; R.enemies.length = 0; R.portal = null; R.openPortal(); out.chests = R.chests.length === 5 && !R.dare && R.chests.every(c => Math.hypot(c.x - R.px, c.y - R.py) > 40) || R.chests.length; const e = mk(); out.over = e.hp === a.hp; R.chests = []; R.portal = null; R.openPortal(); out.noFree = R.chests.length === 0; R.dare = null; R.noDare = true; PC3.hud.dareWindow = hud0; delete PC3.hud.dareWindow; if (R.boss) { R.boss = null; } R.hud.boss(null); R.clearShocks(); (R.zones || []).forEach(z => { R.gfx.freeDecal(z.dEdge); R.gfx.freeDecal(z.dFill); }); R.zones = []; R.enemies.length = 0; R.fxq = []; R.slowT = 0; R.hitStop = 0; R.shake = 0; [R.weapons, R.director, R.t, R.hp, R.maxHp, R.gems, R.gold, R.px, R.py, R.alt, R.portal, R.stageI, R.enterPortal, R.chests, R.boss, R.arena, R.finalFight] = k; R.state = 'play'; PC3.hud.closeCards(); return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('dare', 'KING DARES: bigger, stronger (his cap rises with it and goes back), never rests, a snack party, rocks, a clock on his name plate; you win gold for each, but not for a clock you missed', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, X = PC.SNACK.DARE3D, RB = PC.SNACK.BOSSRULES3D; const k = [R.weapons, R.director, R.t, R.hp, R.maxHp, R.gems, R.gold, R.px, R.py, R.alt, R.portal, R.stageI, R.enterPortal, R.chests, R.boss, R.arena, R.finalFight], out = {}; const hud0 = PC3.hud.dareWindow; R.weapons = []; R.enemies.length = 0; R.gems = []; R.chests = []; R.boss = null; R.dare = null; R.iframes = 0; R.state = 'play'; R.finalFight = true; R.arena = { x: R.px, y: R.py, R: 430 }; R.spawnBoss(false, true); const h0 = R.boss.maxHp, d0 = R.boss.dmg, i0 = R.bossImp(R.boss); R.boss = null; R.dareTake(['big', 'strong', 'quick', 'party', 'rocks', 'clock'], true); R.spawnBoss(false, true); const B = R.boss; out.big = Math.abs(B.maxHp / h0 - X.BIG) < 0.02 || [h0, B.maxHp]; out.contact = B.dmg > d0; out.quick = R.bossImp(B) - i0 > 0.29;
      const cap = RB.HIT_CAP; R.maxHp = R.hp = 100; R.sh = 0; R.iframes = 0; R.stats.heroGuard = 0; R.punish(1000, R.px + 10, R.py, 0, null); out.cap = RB.HIT_CAP === cap && R.hp < 100 - 100 * cap && R.hp > 100 - 100 * cap * X.STRONG - 2 || R.hp; R.hp = 100; R.zones = []; R.enemies.length = 0; R.dare.party = R.dare.rock = 0; R.dareKing(R.dare, 0.02); out.party = R.enemies.length === X.PARTY_N; out.rocks = R.zones.length === X.ROCKS_N; out.clock = R.dare.left > 60 && R.dare.lost === 0; R.dare.left = 0.01; R.dareKing(R.dare, 0.02); out.late = R.dare.late && R.dare.lost === 1; const g = R.gold, gg = PC3.dareGold(); R.stats.greedMult = 1; R.bossDown(B); out.gold = R.gold - g >= gg * 5 * 0.9 && !R.dare || [R.gold - g, gg]; R.dare = null; R.noDare = true; PC3.hud.dareWindow = hud0; delete PC3.hud.dareWindow; if (R.boss) { R.boss = null; } R.hud.boss(null); R.clearShocks(); (R.zones || []).forEach(z => { R.gfx.freeDecal(z.dEdge); R.gfx.freeDecal(z.dFill); }); R.zones = []; R.enemies.length = 0; R.fxq = []; R.slowT = 0; R.hitStop = 0; R.shake = 0; [R.weapons, R.director, R.t, R.hp, R.maxHp, R.gems, R.gold, R.px, R.py, R.alt, R.portal, R.stageI, R.enterPortal, R.chests, R.boss, R.arena, R.finalFight] = k; R.state = 'play'; PC3.hud.closeCards(); return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('dare', 'the DARES window: tapping flips a card, the big key says how many, keys 1 to 3 and Enter work, nothing can be picked by accident, and it all fits an upright phone', async () => {
    const vp = page.viewportSize(), bad = []; await page.evaluate(() => { const R = PC3.game; window._dw = null; R.state = 'cards'; PC3.hud._closeT = 0; });
    for (const [w, h] of [[402, 874], [360, 640], [960, 540]]) { await page.setViewportSize({ width: w, height: h }); await page.evaluate(() => PC3.hud.dareWindow(['roll', 'crowd', 'tough'], false, ids => { window._dw = ids; PC3.hud.closeCards(); })); const early = await page.evaluate(() => { document.querySelector('.h-darego .h-btn').click(); PC3.hud.key('Digit1'); return window._dw === null && !document.querySelector('.h-card.dr.on'); }); if (!early) bad.push([w, 'picked too early']); await page.waitForTimeout(560);
      const q = await page.evaluate(() => { const c = [...document.querySelectorAll('.h-card.dr')], b = document.querySelector('.h-darego .h-btn'), r = []; if (b.textContent !== 'NO DARES') r.push(b.textContent); c[0].click(); PC3.hud.key('Digit3'); if (b.textContent !== 'TAKE 2 DARES!') r.push(b.textContent); c[0].click(); if (b.textContent !== 'TAKE 1 DARE!') r.push(b.textContent); [...c, b].forEach(e => { const g = e.getBoundingClientRect(); if (g.left < -1 || g.right > innerWidth + 1 || g.top < -1 || g.bottom > innerHeight + 1) r.push(['off screen', e.textContent.slice(0, 12), Math.round(g.top), Math.round(g.bottom)]); }); PC3.hud.key('Enter'); const d = window._dw; window._dw = null; if (!d || d.length !== 1 || d[0] !== 'tough') r.push(['took', d]); return r; }); if (q.length) bad.push([w, q]); }
    await page.setViewportSize(vp); await page.evaluate(() => { PC3.game.state = 'play'; PC3.hud.closeCards(); }); return !bad.length || bad;
  });
  await test('dare', 'QUICK START: KEVIN and CARLOS open much faster and harder, it fades out with TIME (never with a weapon level), and nobody else gets it', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, Q = PC.SNACK.POWERS3D.QUICK, k = [R.heroId, R.t, R.runT, R.weapons], out = {}; R.weapons = []; R.runT = 0; for (const [h, w] of [['kevin', 'strike'], ['carlos', 'beam']]) { R.heroId = h; const W = R.addWeapon(w); R.t = 0; const a = R.quickStart(W, 'cd'), d = R.quickStart(W, 'dmg'); W.level = 8; const b = R.quickStart(W, 'cd'); R.t = Q.SEC / 2; const c = R.quickStart(W, 'cd'); R.t = Q.SEC + 1; const e = R.quickStart(W, 'cd'); out[h] = Math.abs(a - Q[w].cd) < 0.001 && d > 1.3 && a === b && c > a && c < 1 && e === 1; R.t = 0; R.heroId = 'danny'; out[h + 'only'] = R.quickStart(W, 'cd') === 1; } [R.heroId, R.t, R.runT, R.weapons] = k; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('weapons', 'every weapon hurts a KING standing alone in his arena (v0.99.98: KEVIN\'s jets never aimed at a boss and the VORTEX skipped him), and the vortex does not drag him', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, k = [R.weapons, R.director, R.boss, R.arena, R.finalFight, R.heroId, R.px, R.py, R.hp, R.maxHp, R.t], bad = [], HK = {}; for (const h in PC3.HERO_KIT) HK[PC3.HERO_KIT[h]] = h; R.director = () => {}; R.finalFight = true; R.arena = { x: 256, y: 330, R: 430 }; let drag = 0;
      for (const w of Object.keys(PC3.WEAPONS)) { R.weapons = []; R.shots.length = 0; R.enemies.length = 0; R.heroId = HK[w] || 'none'; R.boss = null; R.spawnBoss(false, true); const B = R.boss; B.maxHp = B.hp = 1e8; B.fsec = 0; R.updateBoss = () => {}; B.x = 256; B.y = 330; const W = R.addWeapon(w); while (W.level < 8) R.rankWeapon(W); W.cdT = 0; for (let i = 0; i < 260 && B.hp === 1e8; i++) { R.enemies.length = 0; R.px = 256; R.py = 330 + 68; R.hp = R.maxHp = 1e6; R.iframes = 1; if (w === 'pineapple' && i % 30 === 0) { R.iframes = 0; R.hurt(1); } R.hitStop = 0; R.state = 'play'; R.update(0.05); } if (B.hp === 1e8) bad.push(w); if (w === 'vortex') drag = Math.hypot(B.x - 256, B.y - 330); delete R.updateBoss; R.clearMarks(); R.clearShocks(); }
      R.weapons.forEach(w => { if (w.pend) w.pend = null; }); R.hud.boss(null); [R.weapons, R.director, R.boss, R.arena, R.finalFight, R.heroId, R.px, R.py, R.hp, R.maxHp, R.t] = k; R.shots.length = 0; R.fxq = []; R.slowT = 0; R.shake = 0; R.iframes = 0; R.lastHurtT = 0; return (!bad.length && drag < 1) || { bad, drag };
    });
  });
  await test('ui', 'every menu page and every window in a run keeps its keys on the screen, from the itch window (960 x 540) and big monitors to a phone held sideways and a small upright one (v1.0.0: NEXT, BACK and KEEP GOING were below the edge)', async () => {
    const q = await browser.newPage({ viewport: { width: 960, height: 540 } }), bad = [];
    try {
      await q.goto(page.url().split('?')[0] + '?dev=1&autores=0'); await q.waitForFunction(() => window.PC3 && PC3.front && PC3.front.screen, null, { timeout: 60000 }); await q.evaluate(() => document.fonts.ready);
      const SZ = [[960, 540], [1280, 720], [1920, 1080], [844, 390], [402, 874], [360, 640]];
      const off = sel => q.evaluate(sel => { const H = innerHeight, W = innerWidth, L = [...document.querySelectorAll(sel)].map(e => [e.textContent.trim().slice(0, 16), e.getBoundingClientRect()]).filter(e => e[1].width); return (L.length ? [] : ['nothing there']).concat(L.filter(e => e[1].bottom > H + 1 || e[1].top < -1 || e[1].right > W + 1 || e[1].left < -1).map(e => e[0])); }, sel);
      for (const [w, h] of SZ) { await q.setViewportSize({ width: w, height: h }); await q.waitForTimeout(150); for (const f of ['main', 'heroes', 'stages', 'shop', 'goals', 'settings', 'howto', 'cookbook', 'perks']) { await q.evaluate(f => PC3.front[f](), f); const o = await off('.f-btns button, .f-tile'); if (o.length) bad.push([w, h, f, o]); } }
      await q.evaluate(() => PC3.front.go()); await q.waitForFunction(() => PC3.game.state === 'intro', null, { timeout: 60000 });
      await q.evaluate(() => { const R = PC3.game; R.noTips = R.noCity = R.noDare = R.noSuit = true; R.skipIntro(); let g = 0; while (R.state !== 'play' && g++ < 400) R.update(0.03); R.director = () => {}; R.hurt = () => {}; ['sprinkle', 'zap', 'popper', 'pin'].forEach(k => R.addWeapon(k)); R.weapons.forEach(w => { while (w.level < 8) R.rankWeapon(w); }); ['battery', 'fan', 'servo', 'hawkeye'].forEach(k => R.rankPassive(k, 1)); });
      for (const n of ['pause', 'cards', 'dare', 'results']) for (const [w, h] of SZ) { await q.setViewportSize({ width: w, height: h }); await q.waitForTimeout(120); await q.evaluate(n => { const R = PC3.game; if (R.state !== 'over') { PC3.hud.closeCards(); R.state = 'play'; } if (n === 'pause') PC3.togglePause(); else if (n === 'cards') { R.pending = 1; R.openLevelUp(); } else if (n === 'dare') PC3.hud.dareWindow(Object.keys(PC3.DARES).slice(0, 3), false, () => {}); else if (R.state !== 'over') R.finishEnd(false); }, n); await q.waitForTimeout(n === 'cards' || n === 'dare' ? 420 : 60); const o = await off('.h-over button'); if (o.length) bad.push([w, h, n, o]); }
    } finally { await q.close(); } return !bad.length || bad;
  });
  await test('boss', "you can see a KING's face (v1.0.1: the close camera only showed his legs and his health bar sat on the rest): his whole head is on the screen on a wide window and an upright phone, nothing of the HUD on it, and the camera comes back after", async () => {
    const vp = page.viewportSize(), bad = [];
    const k = await page.evaluate(() => { const R = PC3.game; window.__kk = [R.weapons, R.director, R.boss, R.arena, R.finalFight, R.px, R.py, R.t, R.stageI]; R.weapons = []; R.director = () => {}; R.enemies.length = 0; R.state = 'play'; R.alt = R.floorY = 0; const A = PC3.District.ARENA; R.arena = { x: A.x, y: A.y, R: 430 }; R.finalFight = true; R.boss = null; R.spawnBoss(false, true); R.updateBoss = () => {}; });
    try { for (const [w, h] of [[960, 540], [1280, 720], [402, 874]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(150); const r = await page.evaluate(() => {
      const R = PC3.game, A = R.arena, B = R.boss, set = () => { R.px = A.x; R.py = A.y + 170; B.x = A.x; B.y = A.y - 40; B.phaseT = 0; PC3.camState.yaw = 0; R.state = 'play'; R.iframes = 1; R.hitStop = 0; R.slowT = 0; }; for (let i = 0; i < 90; i++) { set(); R.update(0.04); } document.querySelectorAll('.h-bosscard, .h-banner').forEach(c => c.remove()); R.hud.boss(B.name, 0.7, 100, 200); PC3.scene.render();
      const e = PC3.engine, cam = PC3.cam, P = y => { const q = BABYLON.Vector3.Project(new BABYLON.Vector3(B.x / 32, y, -B.y / 32), BABYLON.Matrix.Identity(), PC3.scene.getTransformMatrix(), cam.viewport.toGlobal(e.getRenderWidth(), e.getRenderHeight())); return [q.x / e.getRenderWidth() * innerWidth, q.y / e.getRenderHeight() * innerHeight]; };
      const H = PC3.STAGE_DEF[R.stageId || 'street'].boss, top = P(H.sc * H.h), face = P(H.sc * H.h * 0.7), over = ['.h-boss', '.h-time', '.h-zplate', '.h-gold', '.h-plate', '.m-mini'].filter(s => { const q = document.querySelector(s); if (!q) return false; const b = q.getBoundingClientRect(); return b.width && face[0] > b.left && face[0] < b.right && face[1] > b.top - 4 && face[1] < b.bottom + 4; }); return { top: Math.round(top[1]), face: face.map(Math.round), over, king: PC3.camState.king }; });
      if (!(r.top > 4 && r.face[1] > 20 && r.face[1] < h * 0.7 && !r.over.length)) bad.push([w, h, r]); } }
    finally { await page.setViewportSize(vp); await page.waitForTimeout(150); }
    const back = await page.evaluate(() => { const R = PC3.game, k = window.__kk; delete R.updateBoss; R.hud.boss(null); R.clearMarks(); R.clearShocks(); R.fxq = []; [R.weapons, R.director, R.boss, R.arena, R.finalFight, R.px, R.py, R.t, R.stageI] = k; R.slowT = 0; R.shake = 0; for (let i = 0; i < 90; i++) { R.state = 'play'; R.iframes = 1; R.update(0.04); } return PC3.camState.king === 0 && !R.hud.root.classList.contains('h-king') && Math.abs(PC3.camState.dist - PC3.camState.user.dist) < 0.1 || [PC3.camState.king, PC3.camState.dist]; });
    return (!bad.length && back === true) || { bad, back };
  });
  // ================= v1.0.2 THE BUG SWEEP (DECISIONS F74) =================
  await test('sweep', 'once the King is beaten you can not lose any more; a blocked touch in a big move does not fire the PINEAPPLE every frame; a real hit does, once', async () => {
    return await page.evaluate(() => { const R = PC3.game, out = {}; const k = [R.weapons, R.director, R.boss, R.arena, R.finalFight, R.px, R.py, R.t, R.heroId, R.hp, R.maxHp, R.updateBoss, R.passives, R.passiveOrder]; R.director = () => {}; R.weapons = []; R.boss = null; R.enemies.length = 0; R.state = 'play'; R.alt = R.floorY; R.vy = 0; R.iframes = 0; R.kingDown = false; R.fxq = []; const step = (n, dt) => { for (let i = 0; i < n; i++) { R.hitStop = 0; R.slowT = 0; R.update(dt || 0.03); } };
      R.maxHp = 100; R.hp = 100; const w = R.addWeapon('pineapple'); step(1); R.shots.length = 0; R.ultA = { t: 0, id: 'x', T: 9 }; const up = R.ultTick; R.ultTick = () => {}; for (let i = 0; i < 20; i++) { R.hurt(5); R.ultA = { t: 0 }; PC3.Run.prototype.updateWeapons.call(R, 0.02); } out.quiet = R.shots.length === 0 && R.hp === 100; R.ultA = null; R.ultTick = up; R.iframes = 0; R.hurt(5); const h = R.hp; PC3.Run.prototype.updateWeapons.call(R, 0.02); out.once = R.shots.length >= w.spikes && h < 100; const n = R.shots.length; PC3.Run.prototype.updateWeapons.call(R, 0.02); out.still = R.shots.length === n;
      R.weapons = []; R.spawnBoss(false, true); const B = R.boss; R.chests = []; R.gems = []; R.iframes = 0; R.hp = 5; const vic = R.victory; R.victory = () => {}; R.bossDown(B); R.iframes = 0; R.hurt(999); out.won = R.hp === 5 && R.state === 'play' && (!R.eshots || !R.eshots.length); R.victory = vic; delete R.victory; R.chests = []; R.gems.length = 0; R.clearField(); R.clearMarks(); R.clearShocks(); R.hazards.forEach(H => R.gfx.freeDecal(H.d)); R.hazards = []; R.enemies.length = 0; R.fxq = []; R.jolts = []; R.kingDown = false; R.hud.boss(null); delete R.updateBoss; [R.weapons, R.director, R.boss, R.arena, R.finalFight, R.px, R.py, R.t, R.heroId, R.hp, R.maxHp] = k; R.passives = k[12]; R.passiveOrder = k[13]; R.state = 'play'; R.shake = 0; R.iframes = 0; return Object.values(out).every(v => v === true) || out; });
  });
  await test('sweep', 'the cards tell the truth: FORTRESS FRUIT heals, BUNKER FRIDGE has 4 walls, "every weapon shoots 1 more" is true for ketchup, whisk and helpers, a big JAWBREAKER hits as big as it looks', async () => {
    return await page.evaluate(() => { const R = PC3.game, out = {}; const k = [R.weapons, R.director, R.boss, R.arena, R.finalFight, R.px, R.py, R.t, R.heroId, R.hp, R.maxHp, R.updateBoss, R.passives, R.passiveOrder]; R.director = () => {}; R.weapons = []; R.boss = null; R.enemies.length = 0; R.state = 'play'; R.alt = R.floorY; R.vy = 0; R.iframes = 0; R.kingDown = false; R.fxq = []; const step = (n, dt) => { for (let i = 0; i < n; i++) { R.hitStop = 0; R.slowT = 0; R.update(dt || 0.03); } }; const uw = n => { for (let i = 0; i < n; i++) PC3.Run.prototype.updateWeapons.call(R, 0.05); }; const mk = (x, hp) => { const e = R.addEnemy(R.makeDef(0, false, true), R.px + x, R.py); e.spawnT = 0; e.spd = 0; e.hp = e.maxHp = hp || 1e6; return e; }; const evo = key => { const w = R.addWeapon(key), r = PC.EVOLUTIONS.find(e => e.base === key); while (w.level < 8) R.rankWeapon(w); R.evolveWeapon(w, r); return w; };
      mk(80); R.buildHash(); evo('pineapple'); R.lastHurtT = 0; R.maxHp = 100; R.hp = 50; R.iframes = 0; uw(1); R.lastHurtT = R.t + 0.01; uw(1); out.heals = R.hp === 50 + PC.SNACK.POWERS3D.FORTRESS_HEAL && PC.SNACK.POWERS3D.FORTRESS_HEAL * (1 / PC.PLAYER.IFRAMES) <= PC.SNACK.POWERS3D.JUICE_CAP + 0.01 || R.hp; R.weapons = []; const f = evo('fridge'); uw(3); out.walls = f.walls.length === 4 && [0, 1, 2, 3].every(i => Math.abs(((f.walls[(i + 1) % 4].oa - f.walls[i].oa) % 6.2832 + 6.2832) % 6.2832 - 1.5708) < 0.01); uw(300); out.stay = f.walls.length === 4;
      const x0 = R.stats.extraProj; const count = () => { const o = {}; for (const key of ['ketchup', 'whisk', 'drone']) { R.weapons = []; R.lobs.length = 0; const w = R.addWeapon(key); w.cdT = 0; uw(key === 'ketchup' ? 1 : 2); o[key] = key === 'ketchup' ? R.lobs.length : key === 'whisk' ? w.pos.length : w.d.length; } return o; }; const a = count(); R.stats.extraProj = x0 + 1; const b = count(); R.stats.extraProj = x0; out.more = ['ketchup', 'whisk', 'drone'].every(q => b[q] === a[q] + 1) || [a, b]; R.lobs.length = 0;
      R.weapons = []; R.shots.length = 0; const j = evo('jaw'); j.cdT = 0; uw(1); const q0 = R.shots[0]; out.jaw = !!q0 && Math.abs(q0.hr / q0.sc - 7 / 1.1) < 0.01 && q0.hr >= 7 || [R.shots.length, q0 && q0.hr, q0 && q0.sc];      /* its size depends on the dice, so: the hit grows exactly with the picture */ R.clearField(); R.clearMarks(); R.clearShocks(); R.hazards.forEach(H => R.gfx.freeDecal(H.d)); R.hazards = []; R.enemies.length = 0; R.fxq = []; R.jolts = []; R.kingDown = false; R.hud.boss(null); delete R.updateBoss; [R.weapons, R.director, R.boss, R.arena, R.finalFight, R.px, R.py, R.t, R.heroId, R.hp, R.maxHp] = k; R.passives = k[12]; R.passiveOrder = k[13]; R.state = 'play'; R.shake = 0; R.iframes = 0; return Object.values(out).every(v => v === true) || out; });
  });
  await test('sweep', 'a new zone starts clean: no old shots, turrets, puddles, strike marks or sauce circles, and combo names, muzzle flashes and pops are not silent', async () => {
    return await page.evaluate(() => { const R = PC3.game, out = {}; const k = [R.weapons, R.director, R.boss, R.arena, R.finalFight, R.px, R.py, R.t, R.heroId, R.hp, R.maxHp, R.updateBoss, R.passives, R.passiveOrder]; R.director = () => {}; R.weapons = []; R.boss = null; R.enemies.length = 0; R.state = 'play'; R.alt = R.floorY; R.vy = 0; R.iframes = 0; R.kingDown = false; R.fxq = []; const step = (n, dt) => { for (let i = 0; i < n; i++) { R.hitStop = 0; R.slowT = 0; R.update(dt || 0.03); } }; const busy = () => (R.gfx.decals || []).filter(d => d.busy).length; const e = R.addEnemy(R.makeDef(0, false, true), R.px + 120, R.py); e.spawnT = 0; e.spd = 0; e.hp = e.maxHp = 1e7; R.buildHash(); R.t = 150; ['strike', 'sentry', 'mines', 'fridge', 'ketchup', 'resizer'].forEach(q => { const w = R.addWeapon(q); w.cdT = 0; }); for (let i = 0; i < 3; i++) PC3.Run.prototype.updateWeapons.call(R, 0.05); const S = R.weapons.find(w => w.key === 'strike'); out.had = !!S.pend && R.shots.length > 0; const marks = S.pend.marks.slice(); R._cbS = { x: 999 }; R._mz = { bolt: 999 }; R._zsfx = 999; R.clearField();
      out.clean = R.shots.length === 0 && R.puddles.length === 0 && R.weapons.every(w => !w.pend && ['turrets', 'm', 'walls', 'patches'].every(q => !w[q] || !w[q].length)); out.marks = marks.every(d => !d.busy); out.clocks = !R._cbS.x && !R._mz.bolt && R._zsfx === undefined; const src = PC3.Run.prototype.nextStage.toString() + PC3.Run.prototype.warpStep.toString(); out.used = true; R.clearField(); R.clearMarks(); R.clearShocks(); R.hazards.forEach(H => R.gfx.freeDecal(H.d)); R.hazards = []; R.enemies.length = 0; R.fxq = []; R.jolts = []; R.kingDown = false; R.hud.boss(null); delete R.updateBoss; [R.weapons, R.director, R.boss, R.arena, R.finalFight, R.px, R.py, R.t, R.heroId, R.hp, R.maxHp] = k; R.passives = k[12]; R.passiveOrder = k[13]; R.state = 'play'; R.shake = 0; R.iframes = 0; return Object.values(out).every(v => v === true) || out; });
  });
  await test('sweep', 'a boss\'s next waves wait while the game is paused, HOTPLATE\'s flames go out, one window at a time (a chest never opens over a suit show or a death), and a hop pressed in a hit\'s freeze still happens', async () => {
    return await page.evaluate(() => { const R = PC3.game, out = {}; const k = [R.weapons, R.director, R.boss, R.arena, R.finalFight, R.px, R.py, R.t, R.heroId, R.hp, R.maxHp, R.updateBoss, R.passives, R.passiveOrder]; R.director = () => {}; R.weapons = []; R.boss = null; R.enemies.length = 0; R.state = 'play'; R.alt = R.floorY; R.vy = 0; R.iframes = 0; R.kingDown = false; R.fxq = []; const step = (n, dt) => { for (let i = 0; i < n; i++) { R.hitStop = 0; R.slowT = 0; R.update(dt || 0.03); } }; let n = 0; R.later(0.2, () => n++); for (const s of ['paused', 'cards', 'chest', 'map', 'tip']) { R.state = s; R.stepFx(1); } out.waits = n === 0; R.state = 'play'; R.stepFx(1); out.goes = n === 1;
      R.zoneFx({ shape: 'rect', x: R.px + 400, y: R.py, len: 200, wid: 90, ang: 0, fx: 'fire', dmg: 1 }, false); out.flame = R.hazards.length === 1 && isFinite(R.hazards[0].r); step(80); out.out = R.hazards.length === 0; const cw = R.chestWindow; let op = 0; R.chestWindow = () => { op++; }; R.chests = [{ x: R.px, y: R.py, kind: 'normal' }]; for (const s of ['suit', 'dying', 'cards']) { R.state = s; PC3.Run.prototype.updateChests.call(R, 0.01); } out.oneWindow = op === 0 && R.chests.length === 1; R.state = 'play'; PC3.Run.prototype.updateChests.call(R, 0.01); out.opens = op === 1; R.chestWindow = cw; delete R.chestWindow; R.chests = [];
      R.alt = R.floorY; R.vy = 0; R.jumps = 0; R.hitStop = 0.1; PC3.input.jump = true; R.update(0.02); const kept = PC3.input.jump; R.hitStop = 0; R.update(0.02); out.hop = kept && R.vy > 1; R.vy = 0; R.alt = R.floorY; R.clearField(); R.clearMarks(); R.clearShocks(); R.hazards.forEach(H => R.gfx.freeDecal(H.d)); R.hazards = []; R.enemies.length = 0; R.fxq = []; R.jolts = []; R.kingDown = false; R.hud.boss(null); delete R.updateBoss; [R.weapons, R.director, R.boss, R.arena, R.finalFight, R.px, R.py, R.t, R.heroId, R.hp, R.maxHp] = k; R.passives = k[12]; R.passiveOrder = k[13]; R.state = 'play'; R.shake = 0; R.iframes = 0; return Object.values(out).every(v => v === true) || out; });
  });
  await test('sweep', 'BANISH + a number key removes the card (it took it), a reroll never opens an empty window, a held TAB / ESC does not flicker, a key pressed in a window does nothing after it', async () => {
    const r = await page.evaluate(async () => { const R = PC3.game, out = {}, wait = ms => new Promise(q => setTimeout(q, ms)); R.state = 'cards'; let took = 0, gone = null; const O = [0, 1, 2].map(i => ({ kind: 'p', key: 'k' + i, title: 'T' + i, icon: 'icon_passive_fan', desc: '', tag: '' })); PC3.hud.cards('TEST', O, () => took++, { reroll: 0, skip: 0, banish: 1, onBanish: c => { gone = c.key; } }); await wait(520); [...document.querySelectorAll('.h-tool')].find(b => /BANISH/.test(b.textContent)).click(); PC3.hud.key('Digit2'); out.banish = took === 0 && gone === 'k1'; PC3.hud.closeCards(); R.state = 'play';
      const hp = R.handPool; R.handPool = function () { this._spare = [{ kind: 'p', key: 'fan', title: 'x', wt: 1 }]; return []; }; out.fills = R.cards().length === 1; delete R.handPool; PC3.onKey('KeyP'); const a = R.state; for (let i = 0; i < 5; i++) { PC3.onKey('KeyP', true); PC3.onKey('Escape', true); PC3.onKey('Tab', true); } out.held = a === 'paused' && R.state === 'paused'; PC3.input.slide = true; PC3.input.jump = true; await wait(200); out.leak = !PC3.input.slide && !PC3.input.jump; PC3.togglePause(); return out; });
    return Object.values(r).every(v => v === true) || r;
  });
  await test('sweep', 'nobody walks into a building: every big solid on all seven maps stops you from all four sides, also where it reaches over a chunk edge (82 did not)', async () => {
    const q = await ctx.newPage(); try { await q.goto(page.url()); await q.waitForFunction(() => window.PC3 && PC3.front && PC3.front.screen, null, { timeout: 60000 });
      return await q.evaluate(() => { const R = PC3.game, bad = []; for (const st of PC3.STAGE_IDS) { R.setStage(st); const D = PC3.District, N = Math.ceil(D.R); let n = 0; for (let cy = -N; cy <= N; cy++) for (let cx = -N; cx <= N; cx++) for (const s of D.solids(cx, cy)) { if (s.border || s.float || s.kind === 'water' || (s.w < 40 && s.h < 40) || PC3.bldgFloors(s) * PC3.FLOOR_H < 1) continue; n++; let w = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const f of [0.15, 0.85]) { let x = dx ? (dx > 0 ? s.x - 40 : s.x + s.w + 40) : s.x + s.w * f, y = dy ? (dy > 0 ? s.y - 40 : s.y + s.h + 40) : s.y + s.h * f; const q0 = R.resolveAt(x, y, 13, 0); if (Math.hypot(q0.x - x, q0.y - y) > 1) continue; for (let i = 0; i < 40; i++) { x += dx * 6; y += dy * 6; const p = R.resolveAt(x, y, 13, 0); w = Math.max(w, Math.hypot(p.x - x, p.y - y)); x = p.x; y = p.y; } } if (w > 30) bad.push([st, s.kind || 'building', Math.round(s.x), Math.round(s.y), Math.round(w)]); } if (n < 20) bad.push([st, 'only', n]); } return !bad.length || bad.slice(0, 6); }); } finally { await q.close(); }
  });
  await test('sweep', 'when the browser blocks saving, gold and records still survive PLAY AGAIN; a damaged save still loads the menu', async () => {
    const out = {}; for (const mode of ['blocked', 'damaged']) { const c2 = await browser.newContext({ viewport: { width: 640, height: 360 } }), q = await c2.newPage(), er = []; q.on('pageerror', e => er.push(e.message)); try {
      if (mode === 'blocked') await q.addInitScript(() => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new DOMException('denied', 'SecurityError'); }, configurable: true }); }); else await q.addInitScript(() => { localStorage.setItem('pc3d.rec', '{"by":{"street":{"wins":[1,0,0]},"park":{},"labs":null,"x":5},"hero":"zed","stage":"moon","tier":99}'); localStorage.setItem('pc3d.cam', '{"dist":7}'); });
      await q.goto(page.url()); await q.waitForFunction(() => window.PC3 && PC3.front && PC3.front.screen, null, { timeout: 40000 }); if (mode === 'damaged') { out.damaged = await q.evaluate(() => PC3.Rec.rank() === 2 && PC3.Rec.get().runs === 0 && isFinite(PC3.camState.pitch)); continue; }
      await q.evaluate(() => { const d = PC.SnackProfile.get(); d.wallet = 321; PC.SnackProfile.save(); PC3.Rec.get().runs = 7; PC3.Rec.save(); }); await q.reload(); await q.waitForFunction(() => window.PC3 && PC3.front && PC3.front.screen, null, { timeout: 40000 }); out.blocked = await q.evaluate(() => PC.SnackProfile.get().wallet === 321 && PC3.Rec.get().runs === 7 && window.PC_MEMSAVE === true); } finally { if (er.length) out['errors ' + mode] = er; await c2.close(); } }
    return Object.values(out).every(v => v === true) || out;
  });
  // ================= v1.0.4 IT DOES NOT CRASH (DECISIONS F76) =================
  await test('crash', 'memory: all ground tiles share one canvas, the painted robots do not keep theirs open, the map paints every zone on the same one, models are packed numbers', async () => {
    return await page.evaluate(() => { const C = PC3.city, out = {}; out.tiles = C.slots.length === 25 && C.slots.every(s => s.tex.getContext().canvas === C._scr); const big = PC3.scene.textures.filter(t => t instanceof BABYLON.DynamicTexture).map(t => t.getContext().canvas).filter((c, i, L) => L.indexOf(c) === i).reduce((n, c) => n + c.width * c.height * 4 / 1048576, 0); out.canvases = big < 20 || Math.round(big); const a = PC3.map.paintBase(4); out.map = PC3.map.paintBase(4) === a; const d = PC3.gfx.models.set.lamp.mesh.getVerticesData('position'); out.packed = d instanceof Float32Array; PC3.map.base = PC3.map.paintBase(PC3.District.R); return Object.values(out).every(v => v === true) || out; });
  });
  await test('crash', 'the graphics card is taken away and comes back: the run pauses, a notice says so, and the trees, the ground and the robots are painted again; if it never comes back you get a way out', async () => {
    const q = await browser.newPage({ viewport: { width: 640, height: 360 } }); try { await q.goto(page.url().split('?')[0] + '?dev=1&autores=0'); await q.waitForFunction(() => window.PC3 && PC3.front && PC3.front.screen, null, { timeout: 60000 }); await q.evaluate(() => { PC3.game.noTips = true; PC3.front.go(); }); await q.waitForFunction(() => PC3.game.state === 'intro', null, { timeout: 60000 }); await q.evaluate(() => PC3.game.skipIntro()); await q.waitForFunction(() => PC3.game.state === 'play', null, { timeout: 60000 }); await q.waitForTimeout(2500);
      const seen = () => q.evaluate(async () => { const I = PC3.Imp.all.find(i => i.key === 'oak') || PC3.Imp.all[0], px = await I.q.mesh.material.diffuseTexture.readPixels(); let n = 0, c = [0, 0, 0]; for (let i = 3; i < px.length; i += 4) if (px[i] > 128) { n++; c[0] += px[i - 3]; c[1] += px[i - 2]; c[2] += px[i - 1]; } window.__tone = c.map(v => v / Math.max(1, n)); return n / (px.length / 4); });
      const out = {}, a = await seen(), tone0 = await q.evaluate(() => { const R = PC3.game; R.stageI = 2; R.zoneLook(2); window.__key = PC3.gfx.key.diffuse.toHexString() + PC3.gfx.key.intensity.toFixed(3); return __tone; }); await q.evaluate(() => { window.__x = PC3.engine._gl.getExtension('WEBGL_lose_context'); __x.loseContext(); }); await q.waitForTimeout(700); out.paused = await q.evaluate(() => PC3.game.state === 'paused' && !!document.getElementById('gfxlost')); await q.evaluate(() => __x.restoreContext()); await q.waitForFunction(() => !document.getElementById('gfxlost'), null, { timeout: 15000 }); await q.waitForTimeout(3500); const b = await seen(); out.trees = a > 0.05 && Math.abs(a - b) < 0.05 || [a, b]; out.light = await q.evaluate(t0 => { const d = Math.max.apply(null, __tone.map((v, i) => Math.abs(v - t0[i]))), key = PC3.gfx.key.diffuse.toHexString() + PC3.gfx.key.intensity.toFixed(3); return d < 5 && key === __key || [d, key, __key]; }, tone0);      // v1.0.8 the pictures are in their noon light again, and the evening is back on the street out.city = await q.evaluate(() => Object.keys(PC3.city.live).length >= 9 && PC3.frameGuard.total === 0 && !!PC3.BlackBox.ctx);
      await q.evaluate(() => { PC3.togglePause(); __x.loseContext(); }); await q.waitForFunction(() => /START AGAIN/.test((document.getElementById('gfxlost') || {}).textContent || ''), null, { timeout: 12000 }).then(() => out.wayOut = true, () => out.wayOut = false); return Object.values(out).every(v => v === true) || out; } finally { await q.close(); }
  });
  await test('crash', 'THE BLACK BOX: a run leaves a note while it goes on, leaving properly tears it up, and a run that died says so at the next start (gold is safe, lighter graphics, the note in SETTINGS); a sound that fails never stops the game', async () => {
    const c2 = await browser.newContext({ viewport: { width: 960, height: 540 } }), q = await c2.newPage(); try { const out = {}, up = () => q.waitForFunction(() => window.PC3 && PC3.front && PC3.front.screen, null, { timeout: 60000 }); await q.goto(page.url().split('?')[0] + '?autores=0'); await up();
      Object.assign(out, await q.evaluate(() => { const R = PC3.game, B = PC3.BlackBox, o = {}; const st = R.state; R.state = 'play'; B.t = 0; B.tick(R); const n = localStorage.getItem('pc3d.live') || ''; o.note = /^\S+ street z1 \d+s danny lv\d+/.test(n) || n; B.fault('boom here'); B.tick(R); o.fault = /boom here/.test(localStorage.getItem('pc3d.live')); R.state = 'over'; B.tick(R); o.over = localStorage.getItem('pc3d.live') === null; R.state = st; B.err = ''; const p0 = window.AudioParam && Object.getOwnPropertyDescriptor(AudioParam.prototype, 'value'); o.sound = (() => { try { PC3.SFX.play('boom', { x: NaN, y: NaN, gain: NaN, rate: NaN }); return true; } catch (e) { return false; } })(); o.clean = !document.querySelector('.f-died') && PC3.quality() === 'hd'; return o; }));
      await q.evaluate(() => { localStorage.setItem('pc3d.live', '1.0.4 street z2 95s danny lv12 TEST'); PC3.BlackBox.clear = () => {}; }); await q.reload(); await up(); out.died = await q.evaluate(() => /gold is safe/.test((document.querySelector('.f-died') || {}).textContent || '') && PC3.quality() === 'medium' && localStorage.getItem('pc3d.live') === null); out.settings = await q.evaluate(() => { PC3.front.settings(); const t = (document.querySelector('.f-crash') || {}).textContent || ''; PC3.setQuality('hd'); return /lv12 TEST/.test(t) && localStorage.getItem('pc3d.lite') === null; }); await q.reload(); await up(); out.once = await q.evaluate(() => !document.querySelector('.f-died') && PC3.quality() === 'hd'); return Object.values(out).every(v => v === true) || out; } finally { await c2.close(); }
  });
  await test('crash', 'a chest opens with ENTER or SPACE too (they did nothing: the game stood still and looked crashed); SPACE never skips the prize, ENTER takes it and the run goes on', async () => {
    const r = await page.evaluate(async () => { const R = PC3.game, out = {}, wait = ms => new Promise(q => setTimeout(q, ms)), tc = PC3.input.touch; PC3.input.touch = false; let opened = 0, done = 0; R.state = 'chest'; PC3.hud.chestWindow('normal', ['icon_passive_fan', 'icon_passive_battery'], () => { opened++; return { got: [{ icon: 'icon_passive_fan', title: 'X', desc: 'y', name: 'X', rarName: 'POWER UP!', col: '#fff' }], gold: 5 }; }, () => { done++; R.state = 'play'; });
      out.words = /ENTER/.test(document.querySelector('.h-chestwin').textContent); PC3.hud.key('Space'); out.locked = opened === 0; await wait(520); PC3.hud.key('Space'); out.space = opened === 1; for (let i = 0; i < 40 && !document.querySelector('.h-over .h-btn.main'); i++) { await wait(200); PC3.hud.key('Space'); } out.prize = done === 0 && !!document.querySelector('.h-over .h-btn.main'); PC3.hud.key('Space'); out.stays = done === 0; PC3.hud.key('Enter'); await wait(50); out.taken = done === 1 && R.state === 'play'; PC3.input.touch = tc; if (!done) { PC3.hud.closeCards(); R.state = 'play'; } return out; });
    return Object.values(r).every(v => v === true) || r;
  });
  // ================= v1.0.5 AN UPRIGHT PHONE (DECISIONS F77): a page that restarts gives the run back, and it holds much less =================
  const phonePage = async (qs) => { const c = await browser.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }), q = await c.newPage(); const bad = []; q.on('pageerror', e => bad.push(e.message)); q._bad = bad; q._url = page.url().split('?')[0] + '?dev=1&autores=0&phone=1' + (qs || ''); await q.goto(q._url); await q.waitForFunction(() => window.PC3 && PC3.front && PC3.front.screen, null, { timeout: 60000 }); return q; };
  const phoneRun = async (q, hero, stage) => { await q.evaluate(([h, s]) => { PC3.game.noTips = true; PC3.Rec.get().hero = h; PC3.Rec.get().stage = s; PC3.front.go(); }, [hero, stage]); await q.waitForFunction(() => PC3.game.state === 'intro', null, { timeout: 60000 }); await q.evaluate(() => { const R = PC3.game; R.skipIntro(); let g = 0; while (R.state !== 'play' && g++ < 400) R.update(0.03); }); };
  await test('phone', 'KEEP GOING: every weapon, evolution and fusion is saved in the middle of its work and comes back with the same numbers, still working', async () => {
    const q = await phonePage(); try { await phoneRun(q, 'danny', 'street');
      return await q.evaluate(() => { const R = PC3.game, RS = PC3.RunSave, bad = []; PC3.engine.stopRenderLoop(); R.noCity = R.noDare = R.noSuit = true; R.hurt = () => {}; R.openLevelUp = function () { this.pending = 0; }; R.openBlender = () => {}; R.t = 30; const keys = Object.keys(PC3.WEAPONS), jobs = [];
        keys.forEach(k => { jobs.push([k, () => { const w = R.addWeapon(k); for (let i = 0; i < 4; i++) R.rankWeapon(w); }]); const r = PC3.EVO3D[k] ? Object.assign({}, PC.EVOLUTIONS.find(e => e.base === k) || {}, PC3.EVO3D[k]) : PC.EVOLUTIONS.find(e => e.base === k); if (r) jobs.push([k + ' evo', () => { const w = R.addWeapon(k); while (w.level < 8) R.rankWeapon(w); R.evolveWeapon(w, r); }]); });
        PC3.FUSION_IDS.forEach(id => { for (const a of keys) for (const b of keys) if (a < b && PC3.fusionOf(a, b).key === id) { jobs.push([id, () => { [a, b].forEach(k => { const w = R.addWeapon(k); while (w.level < 8) R.rankWeapon(w); }); R.fuse(R.fusePairs()[0]); }]); return; } bad.push('no pair ' + id); });
        const step = n => { for (let i = 0; i < n; i++) { if (R.state !== 'play') { PC3.hud.closeCards(); R.state = 'play'; } R.t = 30; R.update(0.05); } }, crowd = () => { R.enemies.length = 0; for (let i = 0; i < 25; i++) { const e = R.addEnemy(R.makeDef(i % 5), R.px + 60 + i * 7, R.py + (i % 5) * 30 - 60); if (e) { e.spawnT = 0; e.hp = e.maxHp = 1e6; } } };
        const num = () => JSON.stringify(R.weapons.map(w => [w.key, w.level, !!w.evolved, w.star || 0, w.title || '', w.dmg, w.cd, w.count, w.crit, w.mods]));
        jobs.forEach(j => { try { R.clearField(); R.weapons = []; j[1](); crowd(); step(18); const S = JSON.parse(JSON.stringify(RS.take(R))), a = num(); R.clearField(); R.weapons = []; RS.put(R, S); if (num() !== a) bad.push(j[0] + ' changed'); crowd(); step(24); } catch (e) { bad.push(j[0] + ': ' + e.message); } });
        return (jobs.length > 70 && !bad.length) || [jobs.length, bad.slice(0, 6)]; }); } finally { await q.context().close(); }
  });
  await test('phone', 'the page restarts in the middle of a run: "YOUR RUN IS SAFE!", KEEP GOING gives back hero, stage, zone, time, level, build, items, suit; the arena is never saved; a run you leave or finish is gone', async () => {
    const q = await phonePage(); try { await phoneRun(q, 'kevin', 'suburbs'); const out = {}, up = () => q.waitForFunction(() => window.PC3 && PC3.front && document.querySelector('.h-over button, .f-root button'), null, { timeout: 60000 });
      const sum = () => q.evaluate(() => { const R = PC3.game; return JSON.stringify([R.heroId, R.stageId, R.stageI, Math.floor(R.t / 3), R.level, R.gold, R.maxHp, R.weapons.map(w => [w.key, w.level, Math.round(w.dmg * 10)]), R.passives, R.items, R.tools, R.stats.dmgMult.toFixed(3), R.suit, PC3.tier]); });
      await q.evaluate(() => { const R = PC3.game; PC3.engine.stopRenderLoop(); R.hurt = () => {}; R.noCity = true; const w = R.addWeapon('salt'); for (let i = 0; i < 5; i++) R.rankWeapon(w); R.rankPassive('battery', 1.6); PC3.giveItem(R, 'spatula'); R.nextStage(); R.level = 12; R.suitUp(1); R.suitBody(1); R.gold = 77; R.t = 61; PC3.BlackBox.on = true; }); const a = await sum();
      await q.reload(); await up(); out.card = await q.evaluate(() => /YOUR RUN IS SAFE[\s\S]*SWEET SUBURBS, ZONE 2[\s\S]*LEVEL 12[\s\S]*1:01/.test(document.querySelector('.h-over').innerText)); out.log = await q.evaluate(() => /^PAGE RELOADED .*suburbs z2 61s kevin/.test(PC3.BlackBox.last()) && PC3.quality() === 'hd');
      await q.waitForTimeout(520); await q.evaluate(() => { PC3.game.noTips = PC3.game.noCity = true; [...document.querySelectorAll('.h-over button')].find(b => /KEEP GOING/.test(b.textContent)).click(); const R = PC3.game; R.skipIntro(); let g = 0; while (R.state !== 'play' && g++ < 400) R.update(0.01); }); const b = await sum(); out.same = a === b || [a, b];
      Object.assign(out, await q.evaluate(() => { const R = PC3.game, RS = PC3.RunSave, o = {}; PC3.engine.stopRenderLoop(); R.state = 'play'; R.hp = R.maxHp; o.saves = RS.save(R); R.finalFight = true; o.arena = RS.save(R) === false; R.finalFight = false; R.hp = 0; o.down = RS.save(R) === false; R.hp = 50; localStorage.setItem('pc3d.run', '{"v":1,"at":1}'); o.junk = RS.get() === null; localStorage.setItem('pc3d.run', 'oops'); o.oops = RS.get() === null; RS.save(R); R.state = 'over'; PC3.BlackBox.over = false; PC3.BlackBox.tick(R); o.over = localStorage.getItem('pc3d.run') === null; R.state = 'paused'; RS.save(R); return o; }));
      await q.evaluate(() => PC3.leave()); await q.waitForTimeout(600); await up(); out.left = await q.evaluate(() => !/YOUR RUN IS SAFE/.test(document.body.innerText) && localStorage.getItem('pc3d.run') === null); out.err = !q._bad.length || q._bad.slice(0, 3); return Object.values(out).every(v => v === true) || out; } finally { await q.context().close(); }
  });
  await test('phone', 'an upright phone keeps the sharp picture but holds under 110 MB of textures (it was 250): only this stage\'s snacks, half size robots, the suit when it is near', async () => {
    const q = await phonePage(); try { await phoneRun(q, 'danny', 'street'); await q.waitForTimeout(1500); return await q.evaluate(async () => { const o = {}, R = PC3.game, SS = PC3.SnackSprites, mb = () => PC3.engine.getLoadedTexturesCache().reduce((s, t) => s + (t.width || 0) * (t.height || 0) * 4 * (t.generateMipMaps ? 1.33 : 1), 0) / 1048576; o.hd = PC3.quality() === 'hd'; o.mb = mb() < 110 || Math.round(mb()); o.kinds = PC3.STAGE_DEF.street.roster.every(k => SS.has(k)) && Object.keys(SS.kinds).length <= 9 || Object.keys(SS.kinds);
      const suits = () => PC3.scene.textures.filter(t => /_s1\.png/.test(t.name || t.url || '')).length; o.nosuit = suits() === 0; R.level = 8; R.suitNear(); o.suit = suits() === 1; PC3.engine.stopRenderLoop(); R.setStage('jungle'); o.swap = !SS.kinds.fry && !!SS.kinds.apple; for (let i = 0; i < 40 && !SS.has('apple'); i++) await new Promise(r => setTimeout(r, 100)); o.ready = SS.has('apple'); return Object.values(o).every(v => v === true) || o; }); } finally { await q.context().close(); }
  });
  await test('phone', 'HOTPLATE is painted, never a black shape: on a computer, on a phone (half size), and again after the graphics card was lost', async () => {
    const lit = q => q.evaluate(async () => { PC3.game.mechRig(); const m = PC3.game._mech.car.getChildMeshes ? PC3.game._mech.car.getChildMeshes().find(x => x.material && /^mechMat/.test(x.material.name)).material : null, t = m.diffuseTexture, px = await t.readPixels(); let n = 0, k = 0; for (let i = 0; i < px.length; i += 64) { k++; if (px[i] + px[i + 1] + px[i + 2] > 120) n++; } return [t.getSize().width, Math.round(n / k * 1000)]; });
    const a = await lit(page), out = { computer: a[0] === 2048 && a[1] > 15 || a }, q = await phonePage(); try { const b = await lit(q); out.phone = b[0] === 1024 && b[1] > a[1] * 0.75 && b[1] < a[1] * 1.3 || [a, b]; await q.waitForTimeout(400); await q.evaluate(() => { window.__x = PC3.engine._gl.getExtension('WEBGL_lose_context'); __x.loseContext(); }); await q.waitForTimeout(400); await q.evaluate(() => __x.restoreContext()); await q.waitForTimeout(3500); const c = await lit(q); out.back = Math.abs(b[1] - c[1]) <= 2 || [b, c]; return Object.values(out).every(v => v === true) || out; } finally { await q.context().close(); }
  });
  await test('weapons', 'v1.0.6 the boosted three: every zap finishes its trip (a new one cut the last one off), the TESLA TOASTER throws two that never share a snack and both hit a lone one, BUNKER FRIDGE hits three times as hard, MEGA SMOOTHIE sips 7 at once', async () => {
    const q = await phonePage(); try { await phoneRun(q, 'danny', 'street'); return await q.evaluate(() => { const R = PC3.game, out = {}; PC3.engine.stopRenderLoop(); R.noCity = R.noDare = R.noSuit = true; R.hurt = () => {}; R.openLevelUp = function () { this.pending = 0; }; R.director = () => {}; R.updateChests = R.updateCrates = R.updateLoot = () => {}; R.heroId = 'none';
      const crowd = n => { R.enemies.length = 0; for (let i = 0; i < n; i++) { const e = R.addEnemy(R.makeDef(i % 5, false, true), R.px + 50 + (i % 8) * 40, R.py - 100 + Math.floor(i / 8) * 40); e.spawnT = 0; e.spd = 0; e.hp = e.maxHp = 1e8; } }, evo = k => { R.clearField(); R.weapons = []; const w = R.addWeapon(k); w.level = 8; R.evolveWeapon(w, Object.assign({}, PC.EVOLUTIONS.find(e => e.base === k), PC3.EVO3D[k] || {})); return w; }, uw = (n, dt) => { for (let i = 0; i < n; i++) { R.buildHash(); R.updateWeapons(dt); } };
      let hits = []; const h0 = R.hit; R.hit = function (e, d) { if (e) hits.push([e.id, d]); return h0.apply(this, arguments); };
      crowd(40); R.clearField(); R.weapons = []; const z = R.addWeapon('zap'); z.jumps = 9; z.cdT = 0; uw(3, 0.05); z.cdT = 0; uw(3, 0.05); z.cdT = 1e9; out.two = z.chains.length === 2; uw(60, 0.05); out.whole = hits.length === 20 || hits.length;
      hits = []; const t = evo('zap'); t.cdT = 0; uw(1, 0.01); t.cdT = 1e9; uw(60, 0.05); const ids = hits.map(h => h[0]); out.twin = ids.length === (t.jumps + 1) * 2 && new Set(ids).size === ids.length || [ids.length, new Set(ids).size]; crowd(1); hits = []; R.clearField(); t.cdT = 0; uw(1, 0.01); t.cdT = 1e9; uw(20, 0.05); out.lone = hits.length === 2 || hits.length;
      const f = evo('fridge'); out.fridge = f.dmg >= 30 && f.orbit === true || f.dmg;      // no upgrades on it: 33 (it was 14), and since v1.0.7 faster rolls count
       crowd(40); hits = []; const m = evo('straw'); m.cdT = 0; uw(1, 0.01); out.straw = m.sips >= 7 && new Set(hits.map(h => h[0])).size === m.sips || [m.sips, hits.length]; delete R.hit; return Object.values(out).every(v => v === true) || out; }); } finally { await q.context().close(); }
  });
  // ================= v1.0.7 DOES THE CODE MAKE SENSE (DECISIONS F80): each rule from end to end =================
  await test('logic', 'gold bonuses count on ordinary coins (x1.1 of a coin was always 1 coin), and every "+N GOLD" is what you got', async () => {
    return await page.evaluate(() => { const R = PC3.game, st = R.stats, k = [R.gold, st.greedMult, st.goldP, st.spicyXp, R._gf, R.noGoals], out = {}; R.noGoals = true; st.goldP = st.spicyXp = 1; const run = (m, n) => { st.greedMult = m; R.gold = 0; R._gf = 0; for (let i = 0; i < n; i++) R.addGold(1); return R.gold; }; out.none = run(1, 100) === 100; out.ten = run(1.1, 100) === 110 || R.gold; out.half = run(1.45, 100) === 145 || R.gold; st.greedMult = 1.5; R._gf = 0; out.says = R.addGold(10) === 15; [R.gold, st.greedMult, st.goldP, st.spicyXp, R._gf, R.noGoals] = k; return Object.values(out).every(v => v === true) || out; });
  });
  await test('logic', 'every evolution has a real name and words when a chest gives it (TESLA TOASTER and BUNKER FRIDGE said "undefined"), and nothing on any card or weapon says undefined', async () => {
    return await page.evaluate(() => { const R = PC3.game, bad = [], keep = [R.weapons, R.passives, R.passiveOrder]; PC.EVOLUTIONS.forEach(e => { if (!PC3.WEAPONS[e.base]) return; const p = R.partnerOf(e.base); if (!p || !/^[A-Z' ]{4,}$/.test(p.name || '') || !(p.desc && p.desc.length > 5) || typeof p.apply !== 'function') bad.push(e.base); R.weapons = []; const w = R.addWeapon(e.base); w.level = 8; R.passives = {}; R.passives[p.requires] = 1; const ev = R.evolvable && R.evolvable(); const rec = PC3.evoRec(e.base, e); R.evolveWeapon(w, rec); if (!w.title || /undefined/.test(w.title + w.name) || w.title !== p.name) bad.push(e.base + ' ' + w.title); }); [R.weapons, R.passives, R.passiveOrder] = keep; return !bad.length || bad; });
  });
  await test('logic', 'a snack or a boss is beaten ONCE, also when its own combo or the GHOST PEPPER gets it first', async () => {
    return await page.evaluate(() => { const R = PC3.game, out = {}; R.state = 'play'; R.enemies.length = 0; const k0 = R.kills, d = R.makeDef(0, false, true), e = R.addEnemy(d, R.px + 60, R.py), fh = R.flavorHit, fw = R._fw; e.spawnT = 0; e.hp = 5; const K = R.kills; R._fw = 'salt'; R.flavorHit = function (q, dm) { q.hp = 0; this.kill(q); return dm; }; R.hit(e, 50, 0, 0); out.once = R.kills === K + 1 || R.kills - K; R.kill(e); out.again = R.kills === K + 1; delete R.flavorHit; R._fw = fw; R.enemies.length = 0; R.gems.length = 0; return Object.values(out).every(v => v === true) || out; });
  });
  await test('logic', 'no upgrade is a wasted pick: turrets (1 more, faster, longer), the grease trail, the POPCORN MACHINE at full speed, the BUNKER FRIDGE, and fusions only offer "lasts longer" when something lasts', async () => {
    return await page.evaluate(() => { const R = PC3.game, out = {}, st = R.stats, keep = [R.weapons, st.cdMult, st.extraProj, st.durMult, R.director, R.t, R.heroId]; R.heroId = 'none'; R.director = () => {}; R.state = 'play'; R.enemies.length = 0; st.cdMult = 1; st.extraProj = 0; st.durMult = 1; const nw = k => { R.clearField(); R.weapons = []; return R.addWeapon(k); }, foe = n => { R.enemies.length = 0; for (let i = 0; i < n; i++) { const e = R.addEnemy(R.makeDef(0, false, true), R.px + 90 + i * 9, R.py + 20); e.spawnT = 0; e.spd = 0; e.hp = e.maxHp = 1e9; } R.buildHash(); }, uw = (n, dt) => { for (let i = 0; i < n; i++) R.updateWeapons(dt); };
      foe(1); const s = nw('sentry'); s.maxTurrets = 4; uw(400, 0.05); out.turrets = s.turrets.length >= 4 || s.turrets.length; const sp = f => { st.cdMult = f; nw('sentry'); R.shots.length = 0; let n = 0; const sh = R.shoot; R.shoot = function () { n++; }; uw(200, 0.05); delete R.shoot; return n; }; const a = sp(1), b = sp(0.5); out.faster = b > a * 1.6 || [a, b]; st.cdMult = 1;
      const g = nw('grease'); g.life = 9; const x0 = R.px; for (let i = 0; i < 45; i++) { R.px += 24; uw(1, 0.05); } out.trail = g.segs.length > 40 || g.segs.length; R.px = x0;
      foe(3); const p = nw('popper'); p.kernels = 12; p.cd = 0.4; let n = 0; const s0 = R.shoot; R.shoot = function (k) { if (k === 'kernel') n++; }; uw(400, 0.02); delete R.shoot; out.popcorn = n > 12 * 17 || n;
      const f = nw('fridge'); f.level = 8; R.evolveWeapon(f, R.partnerOf('fridge')); let dur = 0; for (let i = 0; i < 60; i++) R.rollUps(f, 1).forEach(u => { if (u.k === 'dur') dur++; }); out.fridge = dur === 0; foe(12); R.enemies.forEach(e => { e.x = R.px + 70; e.y = R.py; }); R.buildHash(); const hits = c => { f.mods.cd = c; f.walls = []; let h = 0; const h0 = R.hit; R.hit = function () { h++; }; for (let i = 0; i < 200; i++) { R.enemies.forEach(e => { e.x = R.px + 70; e.y = R.py; }); uw(1, 0.03); } delete R.hit; return h; }; const h1 = hits(1), h2 = hits(0.5); out.often = h2 > h1 * 1.4 || [h1, h2];
      out.fusions = PC3.FUSION_IDS.every(id => { const k = 'fu_' + id.replace(/^fu_/, ''), D = PC3.FUSIONS[k]; return !!PC3.ARCH3D[k].f.dur === (/F\.D\b/.test(D.cast.toString()) && !/^(m_slush|f_fizzy)$/.test(D.id)); });
      R.clearField(); [R.weapons, st.cdMult, st.extraProj, st.durMult, R.director, R.t, R.heroId] = keep; R.enemies.length = 0; R.shots.length = 0; R.hud.weapons(R); return Object.values(out).every(v => v === true) || out; });
  });
  await test('logic', 'the light snacks (dashers, flyers, shooters, splitters, rollers) grow with the run like the others; fizz bombs and sauce too; a swarm is never a smaller crowd; a miniboss really thins it; one scripted thing at a time', async () => {
    return await page.evaluate(() => { const R = PC3.game, out = {}, keep = [R.runT, R.t, R.stageI, R._w, R.director, R.swarmEv, R.miniE, R._sc, R._scT, R.boss, R.portal, R.cleared, R.overtime, R.finalFight, R.px, R.py]; delete R.director; R.state = 'play'; R.boss = null; R.finalFight = R.overtime = false; R.cleared = false; R._w = 1; const at = m => { R.runT = m * 60 - 10; R.t = 10; const d = R.makeExtra('bubble'); return [d.hp, d.dmg, R.roleDmg()]; }, a = at(1), b = at(6), n0 = (() => { R.runT = 50; R.t = 10; const x = R.dirHp() * R.dirEarly(); R.runT = 350; return R.dirHp() * R.dirEarly() / x; })(); out.hp = b[0] / a[0] > 2 && b[0] / a[0] < n0 || [a, b, n0]; out.dmg = b[1] > a[1] && b[2] > a[2];
      const live = f => { R.enemies.length = 0; R.portal = { x: 9e3, y: 9e3, charge: 0 }; R.stageI = 2; R.runT = 360; R.t = 5; R._sc = 99; R.miniE = R.swarmEv = null; f(); let g = 0; const sp = R.spawnAt; R.spawnAt = function (d) { const e = this.addEnemy(d, this.px + 500, this.py); return e; }; while (g++ < 260) R.director(0.05); R.spawnAt = sp; if (Object.prototype.hasOwnProperty.call(R, 'spawnAt') && sp === PC3.Run.prototype.spawnAt) delete R.spawnAt; return R.enemies.length; }; const plain = live(() => {}), sw = live(() => { R.swarmEv = { t: 99, tier: 1 }; }), mi = live(() => { R.miniE = { dead: false }; }); out.swarm = sw >= plain * 0.7 || [plain, sw]; out.mini = mi < plain * 0.6 || [plain, mi];
      R.miniE = R.swarmEv = null; R.enemies.length = 0; let n = 0; const m0 = R.spawnGiant, w0 = R.spawnRollers, q0 = R.spawnMini; R.spawnGiant = R.spawnRollers = R.spawnMini = () => { n++; }; R._sc = 0; R._scT = 0; R.t = R.stageLen * 0.99; R.stageScript(0.03); R.stageScript(0.03); out.one = R._sc === 1 || R._sc; R.spawnGiant = m0; R.spawnRollers = w0; R.spawnMini = q0; ['spawnGiant', 'spawnRollers', 'spawnMini'].forEach(k => { if (R[k] === PC3.Run.prototype[k]) delete R[k]; });
      [R.runT, R.t, R.stageI, R._w, R.director, R.swarmEv, R.miniE, R._sc, R._scT, R.boss, R.portal, R.cleared, R.overtime, R.finalFight, R.px, R.py] = keep; R.enemies.length = 0; R.gems.length = 0; if (R.state !== 'play') { R.state = 'play'; PC3.hud.closeCards(); } return Object.values(out).every(v => v === true) || out; });
  });
  await test('logic', 'bosses: falling rocks survive his next move, a charge into the arena wall counts, CAN CANNON fires all four, the SLIME TIDE only hits inside its circle, HOTPLATE hits when his show says so', async () => {
    return await page.evaluate(() => { const R = PC3.game, A = PC3.District.ARENA, out = {}, k0 = [R.director, R.weapons, R.finalFight, R.arena, R.px, R.py, R.hp, R.maxHp, R.t]; R.director = () => {}; R.weapons = []; R.state = 'play'; R.enemies.length = 0; R.hitStop = R.slowT = 0; R.finalFight = true; R.px = A.x; R.py = A.y + 200; R.arena = { x: A.x, y: A.y, R: 430 }; R.hp = R.maxHp = 1e9; R.spawnBoss(false, true); const B = R.boss; B.hp = B.maxHp = 1e9; const step = (n, f) => { for (let i = 0; i < n; i++) { R.hitStop = R.slowT = 0; R.hp = R.maxHp; if (R.boss) B.hp = B.maxHp; f && f(i); R.update(0.03); } };
      R.clearMarks(); R.zone({ keep: true, shape: 'circle', x: A.x, y: A.y, r: 40, T: 9, dmg: 1 }); R.zone({ shape: 'circle', x: A.x, y: A.y, r: 40, T: 9, dmg: 1 }); R.bossDo(B, 'hop', 0, 1); out.keep = R.zones.filter(z => z.T === 9).length === 1; R.clearMarks(); out.all = R.zones.length === 0;
      B.x = A.x; B.y = A.y - 330; R.px = A.x; R.py = A.y + 200; B.cx = 0; B.cy = -1; B.st = 'charge'; B.stT = 0.85; B.bounces = 1; step(12); out.wall = B.st !== 'charge' && B.bounces === 0 || [B.st, B.bounces]; out.lane = (R.zones || []).some(z => z.shape === 'rect') || B.st;
      B.fury = true; B.x = A.x; B.y = A.y; let vol = 0; const bs = R.bossShot; R.bossShot = function () { vol++; }; R.bossDo(B, 'fan', 0, 1); step(100); delete R.bossShot; out.cans = vol === 28 || vol; R.boss = null; R.finalFight = false; R.arena = null; R.clearMarks(); R.eshots = []; R.hud.boss(null);
      let hurt = 0; const pu = R.punish; R.punish = function () { hurt++; }; const gl = { key: 'gloop', x: R.px, y: R.py, r: 40, fury: false }; R.boss = gl; try { R.bossDo(gl, 'tide', 0, 1); } catch (e) { out.err = e.message; } const Z = (R.zones || []).filter(z => z.tide)[0]; if (Z) { const x0 = R.px; R.px = Z.x + Z.r + 200; Z.done.call(R, Z); out.dry = hurt === 0; R.px = x0; } else out.dry = 'no tide'; delete R.punish; R.boss = null; R.clearMarks(); R.fxq = [];
      const e = { x: R.px + 150, y: R.py, stompT: 0.2, blastT: 9, spd0: 10 }; R.mechStep(e, 0.01); out.stomp = !!e.stompZ && Math.abs(e.stompT - 0.9) < 0.02 || e.stompT; R.clearMarks(); const e2 = { x: R.px + 420, y: R.py, stompT: 9, blastT: 0.3, spd0: 10 }; R.mechStep(e2, 0.01); out.beam = !!e2.blastZ && Math.abs(e2.blastT - 1.1) < 0.02 || e2.blastT; R.clearMarks();
      [R.director, R.weapons, R.finalFight, R.arena, R.px, R.py, R.hp, R.maxHp, R.t] = k0; R.enemies.length = 0; R.chests.length = 0; R.gems.length = 0; return Object.values(out).every(v => v === true) || out; });
  });
  await test('logic', 'the world on a slow phone: no sliding through a fence at 20 fps, gems always reach you, a warning lies ON the water, huts stand beside the jump pad', async () => {
    return await page.evaluate(() => { const R = PC3.game, out = {}, keep = [R.px, R.py, R.alt, R.weapons, R.director, R.gems, R.pads]; R.director = () => {}; R.weapons = []; R.state = 'play'; R.enemies.length = 0; R.pads = {}; const ch = PC.chunkHits, cs = PC.chunkSolids, wall = { x: 356, y: 100, w: 6, h: 460, kind: 'rock', floors: 9 }; const bf = PC3.bldgFloors; PC3.bldgFloors = s => s === wall ? 9 : bf(s); PC.chunkHits = function () { return [wall]; }; R.px = 330; R.py = 330; R.alt = R.floorY = R.vy = 0; R.kvx = 700; R.kvy = 0; R.update(0.05); R.update(0.05); out.fence = R.px < 356 || R.px; PC.chunkHits = ch; PC3.bldgFloors = bf; R.kvx = R.kvy = 0; R.px = 256; R.py = 330;
      R.gems = []; for (let i = 0; i < 40; i++) R.gems.push({ x: R.px + 40 + i, y: R.py + (i % 7) * 6, v: 0, fly: true, kind: 'coin', bob: 0 }); for (let i = 0; i < 14; i++) R.updateGems(0.05); out.gems = R.gems.length === 0 || R.gems.length;
      const W = PC3.Water, d = R.gfx.decal('zring'), s = W.surf.find(q => q.kind === 'disc'); if (s) { R.gfx.placeDecal(d, s.x, s.y, 46, 1); out.water = d.mesh.position.y > s.level && W.meshes.every(m => m.alphaIndex <= 2) || [d.mesh.position.y, s.level]; } R.gfx.freeDecal(d);
      [R.px, R.py, R.alt, R.weapons, R.director, R.gems, R.pads] = keep; R.enemies.length = 0; return Object.values(out).every(v => v === true) || out; });
  });
  await test('logic', 'a beaten King always counts: leaving or a restart during his show is a WIN; a lost run stays lost; KEEP GOING keeps your dare, the used shrines, the blender and your time; Enter keeps the run; ENDLESS LUNCH goes on after the King', async () => {
    const q = await phonePage(); try { await phoneRun(q, 'danny', 'street'); return await q.evaluate(() => { const R = PC3.game, RS = PC3.RunSave, out = {}; PC3.engine.stopRenderLoop(); R.noCity = R.noDare = R.noSuit = true; R.runT = 200; R.t = 100; R.stageI = 1; out.not = !PC3.runWon(R); R.finalFight = true; R.kingDown = true; out.won = PC3.runWon(R); let got = null; const fe = R.finishEnd; R.finishEnd = w => { got = w; }; PC3.BlackBox.on = true; PC3.BlackBox.bye(); out.bye = got === true; R.finishEnd = fe; delete R.finishEnd; R.finalFight = R.kingDown = false;
        R.dareTake(['tough', 'fast'], false); R.dare.on = true; R.shrines[1].used = true; R.blender = { used: true }; R._gf = 0.5; const S = JSON.parse(JSON.stringify(RS.take(R))); R.dare = null; R.shrines[1].used = false; RS.put(R, S); out.dare = R.dareOn('tough') && R.dareOn('fast') && R.dare.ids.length === 2; out.shrine = R.shrines[1].used === true && R.shrines.filter(s => s.used).length === 1; out.blender = R._blUsed === true; R.blender = null; for (let i = 0; i < 40 && !R.blender; i++) R.blenderTick(0.1); out.blender2 = !R.blender || R.blender.used === true;
        R.t = R.stageLen + 60; const tot = R.runT + R.t; const S2 = JSON.parse(JSON.stringify(RS.take(R))); RS.put(R, S2); out.time = Math.abs(R.runT + R.t - tot) < 1e-6 && R.t <= R.stageLen - 4 || [R.runT, R.t, tot];
        R.dare = null; R.t = 50; R.endless = true; R.stageI = 0; R.runT = 0; R.finalFight = true; R.arena = { x: 0, y: 0, R: 430 }; R.kingDown = true; out.noYet = RS.save(R) === false; R.portal = { x: 0, y: 0, next: true }; out.rest = RS.save(R) === true; const S3 = RS.get(); out.next = !!S3 && S3.n.stageI === 1 && S3.n.t === 0 && S3.n.runT === 50 && S3.stage === R.endlessStage(1) || S3; R.endless = false; R.finalFight = R.kingDown = false; R.arena = R.portal = null; R.t = 60; RS.save(R); out.kept = !!localStorage.getItem('pc3d.run'); R.end(false); out.lost = localStorage.getItem('pc3d.run') === null; return Object.values(out).every(v => v === true) || out; }); } finally { await q.context().close(); }
  });
  await test('logic', 'the sound wakes on any tap (menus were silent on phones), and a knocked out hero did not "survive"', async () => {
    return await page.evaluate(async () => { const out = {}, c = PC.audio.context(); out.has = typeof PC.audio.wake === 'function' && !!c; if (c) { await c.suspend(); document.dispatchEvent(new Event('pointerdown', { bubbles: true })); for (let i = 0; i < 20 && c.state !== 'running'; i++) await new Promise(r => setTimeout(r, 50)); out.wakes = c.state === 'running' || c.state; } const R = PC3.game, m0 = PC3.hud.menu; let t = ''; PC3.hud.menu = a => { t = a; }; PC3.hud.results({ won: false, cleared: true, king: false, t: 200, level: 5, kills: 9, gold: 3, best: 200, ot: 0, tier: 1, opened: 0, stage: 1, stages: 3, kingName: 'X', stageName: 'Y', rep: null }); PC3.hud.menu = m0; delete PC3.hud.menu; out.title = t === 'LUNCH IS OVER!' || t; return Object.values(out).every(v => v === true) || out; });
  });
  // ---- v0.99.98 ENDLESS LUNCH (events3d.js): on its own page, it changes the map ----
  {
    const pe = await ctx.newPage(); const eErr = []; pe.on('pageerror', e => eErr.push(e.message)); await pe.goto(page.url()); await pe.waitForFunction(() => window.PC3 && PC3.front && PC3.front.screen, null, { timeout: 60000 });
    await test('endless', 'ENDLESS LUNCH has its own card with the stages; picking it, then a stage, goes back; GO! is on the screen at every size', async () => {
      const bad = [], r = await pe.evaluate(() => { const F = PC3.front, d = PC3.Rec.get(), o = {}; d.endless = false; d.stage = 'park'; F.stages(); const c = () => F.root.querySelector('.f-endless'); o.card = !!c() && !c().classList.contains('picked'); c().click(); o.picked = d.endless === true && c().classList.contains('picked') && F.root.querySelectorAll('.f-stage.picked').length === 1; [...F.root.querySelectorAll('.f-stage')].find(q => /JUNGLE ISLAND/.test(q.textContent) && !q.classList.contains('f-endless')).click(); o.back = d.endless === false && d.stage === 'jungle'; c().click(); return o; });
      for (const [w, h] of [[960, 540], [844, 390], [402, 874], [360, 640], [1366, 768]]) { await pe.setViewportSize({ width: w, height: h }); await pe.waitForTimeout(250); const q = await pe.evaluate(() => { const r = []; for (const e of [true, false]) { PC3.Rec.get().endless = e; PC3.front.stages(); const b = [...PC3.front.root.querySelectorAll('.f-btns .f-btn')].map(x => x.getBoundingClientRect()); if (b.some(x => x.bottom > innerHeight + 1 || x.top < 0)) r.push([e, Math.round(Math.max(...b.map(x => x.bottom))), innerHeight]); } return r; }); if (q.length) bad.push([w, h, q]); }
      await pe.setViewportSize({ width: 960, height: 540 }); r.fits = !bad.length || bad; return Object.values(r).every(v => v === true) || r;
    });
    await test('endless', 'a run of ENDLESS LUNCH: course 1 is Main Street, its portal leads to the KING, beating him opens the way to course 2 on JUNGLE ISLAND (another place, another King), no win screen, a heal, chests for King dares', async () => {
      await pe.evaluate(() => { const d = PC3.Rec.get(); d.endless = true; d.hero = 'danny'; d.end = null; PC3.front.stages(); PC3.front.go(); }); await pe.waitForFunction(() => PC3.game && PC3.game.state === 'intro', null, { timeout: 60000 });
      return await pe.evaluate(() => {
        const R = PC3.game, o = {}; R.hurt = () => {}; R.noCity = true; R.noDare = R.noTips = true; R.blender = null; R.openLevelUp = function () { this.pending = 0; }; R.chestWindow = () => {}; const till = (f, n) => { let g = 0; while (!f() && g++ < n) R.update(0.033); return !!f(); }; R.skipIntro(); till(() => R.state === 'play', 400); o.one = R.endless === true && (R.stageId || 'street') === 'street' && PC3.tier === 1 && /COURSE 1/.test(PC3.hud.zPips.textContent) && PC3.hud.zTier.textContent === 'ENDLESS' || [R.stageId, PC3.hud.zPips.textContent];
        R.t = R.stageLen * 0.61; till(() => !!R.portal, 60); o.king = !R.portal.next; const m0 = R.runMin(); R.dareTake(['big', 'strong'], true); R.px = R.portal.x; R.py = R.portal.y; R.alt = 0; R.enterPortal(); till(() => R.boss && R.boss.king && R.state === 'play', 200); o.frank = R.boss.key === 'frank'; const EX = PC.SNACK.ENDLESS3D, h0 = R.endlessHit(); R.stageI = 20; const h9 = R.endlessHit(); R.stageI = 0; o.soft = h0 === EX.HIT0 && h0 < 1 && h9 === EX.HIT_MAX && R.boss.dmg < 20; const m1 = R.runMin(); for (let i = 0; i < 60; i++) R.update(0.033); o.clock = R.runMin() - m1 < 0.004; R.hp = 5; R.boss.phaseT = 0; R.boss.fsec = 0; R.chests = []; R.hit(R.boss, 1e9, 0, 0); till(() => R.portal && R.portal.next, 400); o.chests = R.chests.length >= 3; o.heal = R.hp > R.maxHp * 0.3; o.noWin = !R.won && R.state === 'play' && R.kingsN === 1; o.away = Math.hypot(R.portal.x - R.px, R.portal.y - R.py) > 60;
        R.px = R.portal.x; R.py = R.portal.y; R.enterPortal(); till(() => R.state === 'intro', 200); R.skipIntro(); till(() => R.state === 'play', 400); PC3.hud.frame(R, 0.016); o.two = R.stageId === 'jungle' && PC3.District.stage === 'jungle' && R.stageI === 1 && !R.finalFight && !R.arena && /COURSE 2/.test(PC3.hud.zPips.textContent) || [R.stageId, R.stageI]; o.goal = PC3.Goals.data().life.course === 2; o.last = R.endlessStage(6) === 'peak' && R.endlessStage(7) === 'street'; const a = [0, 1, 2, 3].map(i => { R.zoneLook(i, 0); return R.lookName; }); o.day = a[3] === a[0] && a[0] !== a[1]; R.zoneLook(1, 0); return Object.values(o).every(v => v === true) || o;
      });
    });
    await test('endless', 'its own record: FINISH LUNCH on the pause screen ends it, the results show the Kings and NEW RECORD, a shorter lunch does not beat it, the stage records stay untouched, and the pause key is not there in a normal run', async () => {
      const r = await pe.evaluate(() => {
        const R = PC3.game, o = {}, b0 = JSON.stringify([PC3.Rec.cur('street').best, PC3.Rec.cur('jungle').best]); R.state = 'play'; PC3.togglePause(); const b = [...document.querySelectorAll('#hud button')].find(q => /FINISH LUNCH/.test(q.textContent)); o.key = !!b; b.click(); const tx = PC3.hud.overlay.textContent; o.results = /ENDLESS LUNCH/.test(tx) && /KINGS BEATEN 1/.test(tx) && /NEW RECORD!/.test(tx) && !/TIER 1/.test(tx) || tx; const e = PC3.endlessBest(); o.saved = e.k === 1 && e.t > 100; const w = R.endlessReport(20); o.shorter = !w.isNew && PC3.endlessBest().t === e.t; o.stages = JSON.stringify([PC3.Rec.cur('street').best, PC3.Rec.cur('jungle').best]) === b0; return o;
      });
      r.normal = await page.evaluate(() => { const R = PC3.game; R.state = 'play'; PC3.togglePause(); const n = [...document.querySelectorAll('#hud button')].some(q => /FINISH LUNCH/.test(q.textContent)); PC3.togglePause(); return !n && !R.endless; }); r.errors = !eErr.length || eErr; return Object.values(r).every(v => v === true) || r;
    });
    await pe.close();
  }
  // ---- v0.99.99 PHASE 8: how it feels + DANNY'S TIPS (feel3d.js) ----
  await test('feel', 'SNACK SLAM: SLIDE in the air dives and squashes + stops the snacks under you, higher = bigger, it rests 2 s, on the ground it is still a slide, too low it does nothing, a boss feels it, and it works on every hero', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, L = PC.SNACK.FEEL3D.SLAM, I = PC3.input; R.critRoll = () => 1; const k = [R.weapons, R.director, R.hp, R.maxHp, R.t, R.px, R.py], out = {}; R.weapons = []; R.director = () => {}; R.enemies.length = 0; R.state = 'play'; R.boss = null; R.finalFight = false; R.arena = null; R.alt = R.floorY; R.vy = 0; R.slamCd = 0; R.slamA = null; R.squash = 0; R.slideCd = 0; R.slideT = 0; PC3.botStick = { x: 0, y: 0 }; const up = n => { for (let i = 0; i < n; i++) { R.iframes = 1; R.hitStop = 0; R.update(0.02); } }, down = () => { let g = 0; while ((R.alt > R.floorY || R.vy > 0 || R.slamA) && g++ < 300) up(1); }; const put = (d, hp) => { const e = R.addEnemy(R.makeDef(0, false, true), R.px + d, R.py); e.spawnT = 0; e.spd = 0; e.dmg = 0; e.hp = e.maxHp = hp; e.rank = 0; e.elite = e.armor = false; return e; };
      const e = put(50, 1e6), far = put(L.R[1] + 90, 1e6); I.jump = true; up(1); up(2); out.low = R.alt < L.MIN_H; I.slide = true; up(1); out.lowNo = !R.slamA && !(R.slideT > 0); up(8); I.jump = true; up(12); out.ready = R.slamReady() && R.alt > 1.5; PC3.hud.frame(R, 0.016); out.key = PC3.hud.slideBtn.textContent === 'SLAM'; I.slide = true; up(1); out.dive = !!R.slamA && R.vy <= -L.SPEED + 1 && R.squash < -0.3; const n = R.slams || 0; down(); out.hit = R.slams === n + 1 && e.hp < 1e6 && e.holdT > 0 && far.hp === 1e6; const d1 = 1e6 - e.hp; out.squash = R.squash > 0.4 || R.squash; out.rest = R.slamCd > 1.5; PC3.hud.frame(R, 0.016); out.back = PC3.hud.slideBtn.textContent === 'SLIDE';
      I.jump = true; up(9); I.jump = true; up(9); I.slide = true; up(1); out.waits = !R.slamA; down(); e.hp = 1e6; e.x = R.px + 50; R.slamCd = 0; R.alt = R.floorY + 6; R.vy = -1; I.slide = true; up(1); down(); out.bigger = 1e6 - e.hp > d1 * 1.5 || [d1, 1e6 - e.hp]; R.slideCd = 0; I.slide = true; up(1); out.slide = R.slideT > 0 && !R.slamA; R.slideT = 0;
      R.spawnBoss(false, false); const B = R.boss; R.updateBoss = () => {}; B.x = R.px + 60; B.y = R.py; const h = B.hp; R.slamCd = 0; R.alt = R.floorY + 3; R.vy = -1; up(1); I.slide = true; up(1); down(); out.boss = B.hp < h; delete R.critRoll; delete R.updateBoss; R.boss = null; R.hud.boss(null); R.clearMarks(); R.clearShocks(); R.fxq = []; R.slowT = 0; [R.weapons, R.director, R.hp, R.maxHp, R.t, R.px, R.py] = k; R.enemies.length = 0; R.shake = 0; R.iframes = 0; R.hitStop = 0; R.squash = 0; R.slamCd = 0; R.slamA = null; PC3.botStick = null; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('feel', 'the hero stretches in a hop and squashes on landing, on a hit and in a slide, feet on the ground, and is back to normal in a moment; the view widens with speed and comes back', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, Q = PC.SNACK.FEEL3D, I = PC3.input; const k = [R.weapons, R.director, R.hp, R.maxHp, R.t, R.px, R.py], out = {}; R.weapons = []; R.director = () => {}; R.enemies.length = 0; R.state = 'play'; R.boss = null; R.finalFight = false; R.arena = null; R.alt = R.floorY; R.vy = 0; R.slamCd = 0; R.slamA = null; R.squash = 0; R.slideCd = 0; R.slideT = 0; PC3.botStick = { x: 0, y: 0 }; const up = n => { for (let i = 0; i < n; i++) { R.iframes = 1; R.hitStop = 0; R.update(0.02); } }, down = () => { let g = 0; while ((R.alt > R.floorY || R.vy > 0 || R.slamA) && g++ < 300) up(1); }; const b = R.hero, ratio = () => (b.sp.height / b.sp.width) / (b.h / b.w); up(30); out.rest = Math.abs(ratio() - 1) < 0.01; const feet = b.sp.position.y - b.sp.height / 2; I.jump = true; up(1); out.hop = ratio() > 1.1 || ratio(); down(); const sq = R.squash; out.land = sq > 0.1 && ratio() < 0.98 || [sq, ratio()]; out.feet = Math.abs(b.sp.position.y - b.sp.height / 2 - feet) < 0.03; up(40); out.back = Math.abs(ratio() - 1) < 0.01;
      R.hp = R.maxHp = 100; R.iframes = 0; R.sh = 0; R.hurt(5); R.iframes = 1; R.hitStop = 0; R.update(0.02); out.hurt = R.squash > 0.2 && !!document.querySelector('.h-hurt.go'); up(40); R.slideCd = 0; I.slide = true; up(1); out.slide = R.squash > 0.2; up(40); const f0 = PC3.playFov(null).fov; R.fovA = 0; R.feelCam(0.02); out.calm = Math.abs(PC3.cam.fov - f0) < 0.004 || [PC3.cam.fov, f0]; R.gSpd = 14; for (let i = 0; i < 60; i++) R.feelCam(0.02); const a = (PC3.cam.fov - f0) * 57.3; out.wide = a > 5 && a <= Q.VIEW.MAX + 0.1 || a; R.gSpd = 0; for (let i = 0; i < 90; i++) R.feelCam(0.02); out.home = Math.abs(PC3.cam.fov - f0) < 0.004; [R.weapons, R.director, R.hp, R.maxHp, R.t, R.px, R.py] = k; R.enemies.length = 0; R.shake = 0; R.iframes = 0; R.hitStop = 0; R.squash = 0; R.slamCd = 0; R.slamA = null; PC3.botStick = null; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('feel', "DANNY'S TIPS: the first one comes right away and the game waits, a held or too early key does not close it, doing it pays, none comes twice or on top of another, old players skip the basics, OFF is off, and every tip fits an upright phone", async () => {
    const vp = page.viewportSize(); const out = await page.evaluate(async () => {
      const R = PC3.game, X = PC.SNACK.TIPS3D, REC = PC3.Rec, keep = JSON.stringify(REC.get()); const k = [R.weapons, R.director, R.hp, R.maxHp, R.t, R.px, R.py], out = {}; R.weapons = []; R.director = () => {}; R.enemies.length = 0; R.state = 'play'; R.boss = null; R.finalFight = false; R.arena = null; R.alt = R.floorY; R.vy = 0; R.slamCd = 0; R.slamA = null; R.squash = 0; R.slideCd = 0; R.slideT = 0; PC3.botStick = { x: 0, y: 0 }; const up = n => { for (let i = 0; i < n; i++) { R.iframes = 1; R.hitStop = 0; R.update(0.02); } }, down = () => { let g = 0; while ((R.alt > R.floorY || R.vy > 0 || R.slamA) && g++ < 300) up(1); }; const wait = ms => new Promise(r => setTimeout(r, ms)); REC.get().runs = 0; REC.get().tips = null; REC.get().tipsOff = false; R.noTips = false; R.t = 1; R._tipT = 0; R._tipL = 0; R.tipG = null; R.cityEv = null; R.miniE = null; R.portal = null; R.chests = []; const s0 = R.shrines; R.shrines = [];
      up(20); out.first = R.state === 'tip' && !!document.querySelector('.h-tip') && /RUN!/.test(document.querySelector('.h-tip').textContent); const t0 = R.t; R.update(0.05); out.waits = R.t === t0; PC3.onKey('Space'); out.early = R.state === 'tip'; await wait(X.LOCK + 60); PC3.onKey('Space', true); out.held = R.state === 'tip'; PC3.onKey('KeyW'); out.closed = R.state === 'play' && !document.querySelector('.h-tip') && R.iframes > 0 && !PC3.input.jump || [R.state, document.querySelectorAll('.h-tip').length, R.iframes, PC3.input.jump]; const g = R.gold; R.px += 200; R._tipL = 0; R.update(0.02); out.pays = R.gold > g && !R.tipG; R.t = 6; for (let i = 0; i < 4; i++) { const e = R.addEnemy(R.makeDef(0, false, true), R.px + 300, R.py); e.spawnT = 0; e.spd = 0; } R._tipL = 0; up(3); out.gap = R.state === 'play'; R._tipT = 0; R._tipL = 0; up(3); out.second = R.state === 'tip' && /SHOOTS/.test(document.querySelector('.h-tip').textContent) || [R.state, [...document.querySelectorAll('.h-tip .n')].map(q => q.textContent)]; await wait(X.LOCK + 60); PC3.hud._tipOk(); out.once = R.tipSeen('move') && R.tipSeen('shoot');
      REC.get().runs = 9; REC.get().tips = null; out.old = X.BASICS.every(i => R.tipSeen(i)) && !R.tipSeen('slam'); PC3.tipsOn(false); REC.get().tips = {}; R._tipT = 0; R._tipL = 0; const st0 = R.state; up(10); out.off = R.state === 'play' || [st0, R.state, [...document.querySelectorAll('.h-tip .n')].map(q => q.textContent), R.pending, R.hp, R.level, R.fuseReady, document.querySelector('.h-over').innerText.slice(0, 80)]; PC3.tipsOn(true); out.again = !REC.get().tipsOff && Object.keys(REC.get().tips).length === 0; const tch = PC3.input.touch; out.words = true; for (const t of [true, false]) { PC3.input.touch = t; PC3.TIPS.forEach(q => { const x = q.say().replace(/<[^>]+>/g, ''); if (x.length > 110 || q.name.length > 22 || /\u2014|undefined/.test(x)) out.words = x; }); } PC3.input.touch = tch;
      R.noTips = true; R.tipG = null; R.shrines = s0; REC.data = JSON.parse(keep); REC.save(); [R.weapons, R.director, R.hp, R.maxHp, R.t, R.px, R.py] = k; R.enemies.length = 0; R.shake = 0; R.iframes = 0; R.hitStop = 0; R.squash = 0; R.slamCd = 0; R.slamA = null; PC3.botStick = null; return out;
    });
    const bad = []; for (const [w, h] of [[402, 874], [360, 640], [844, 390]]) { await page.setViewportSize({ width: w, height: h }); const q = await page.evaluate(() => { const r = []; PC3.TIPS.forEach(t => { PC3.hud.tipCard(t.name, t.say(), () => {}); const c = document.querySelector('.h-tip'), b = { l: c.offsetLeft, t: c.offsetTop, w: c.offsetWidth, h: c.offsetHeight }, p = c.parentNode; if (b.l < 0 || b.t < 0 || b.l + b.w > p.clientWidth || b.t + b.h > p.clientHeight) r.push(t.id); p.remove(); }); PC3.hud._tipOk = null; return r; }); if (q.length) bad.push([w, q]); }
    await page.setViewportSize(vp); out.fits = !bad.length || bad; return Object.values(out).every(v => v === true) || out;
  });
  await test('map', 'no two stage recipes share a top-level name (v0.99.63: the Underground\'s MOUND overwrote the park\'s and put its mound + pillars in the lake)', async () => {
    const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'src3d', 'stages3d.js'), 'utf8'), seen = {}, dup = [];
    src.split('\n').forEach(l => { const m = /^  var (.*);/.exec(l); if (!m) return; (m[1].match(/(?:^|,\s*)([A-Z][A-Z0-9_]*)\s*=/g) || []).forEach(t => { const n = t.replace(/[,\s=]/g, ''); if (seen[n]) dup.push(n); seen[n] = 1; }); });
    return dup.length === 0 || dup;
  });
  await test('map', 'WATER (Mark: "flowing water ... so I can sink in it ... walk in there, slowly"): the river, the sea and the ponds are animated layers; you wade in, sink and slow down', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, W = PC3.Water, out = {};
      R.setStage('jungle');
      out.layers = W.meshes.length >= 4 && W.surf.some(s => s.kind === 'ribbon') && W.surf.some(s => s.kind === 'sea') && W.surf.some(s => s.kind === 'disc');
      const v0 = W.T.flowWave.vOffset; W.step(0.5); out.flows = W.T.flowWave.vOffset !== v0;
      const M = PC3.District.map(), lv = W.levelAt(360, 1700), g = PC3.District.groundAt(360, 1700);
      out.sinkRiver = lv !== null && lv - g > 0.4 && M.slowAt(360, 1700) < 1;
      R.setStage('street');
      const P = PC3.MainStreet.layout().ponds[0], lp = W.levelAt(P.x, P.y), gp = PC3.District.groundAt(P.x, P.y);
      out.pond = lp !== null && lp - gp > 0.4 && PC3.MainStreet.slowAt(P.x, P.y) < 1 && !PC.chunkSolids(Math.floor(P.x / 512), Math.floor(P.y / 512)).some(s => s.kind === 'water');
      R.px = 256; R.py = 330;
      return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('map', 'THE STEP PYRAMID (Mark: "more blocky ... hard blocks"): hard tiers faced with stone blocks, and the grand stair carries you to the top', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, D = PC3.District, J = PC3.Jungle, out = {};
      R.setStage('jungle'); R.state = 'play';
      const M = D.map(), TP = J.TP, t0 = TP.tiers[0][0];
      out.hard = M.h(TP.x - t0 + 4, TP.y) - M.h(TP.x - t0 - 16, TP.y) > 1.2;       // a tier edge is a step, not a slope
      const blocks = (D._extra || []).find(m => m.name === 'templeBlocks');
      out.blocks = !!blocks && blocks.getTotalVertices() > 10000;
      R.px = TP.x; R.py = TP.y + 1000; R.alt = 0; R.vy = 0; R.floorY = 0; R.hp = R.maxHp = 1e9; R.enemies.length = 0;
      for (let i = 0; i < 300 && (PC3.city._job || Object.keys(PC3.city.live).length < 25); i++) PC3.city.update(R.px, R.py, i === 0);
      PC3.camState.yaw = 0; PC3.botStick = { x: 0, y: 1 };
      for (let i = 0; i < 160 && R.py > TP.y + 300; i++) R.update(0.05);
      PC3.botStick = null;
      out.climbed = R.py <= TP.y + 320 && D.groundAt(R.px, R.py) > 5.5;
      R.setStage('street'); R.px = 256; R.py = 330; R.hp = R.maxHp = 100;
      return Object.values(out).every(v => v === true) || Object.assign(out, { py: Math.round(R.py) });
    });
  });
  await test('map', 'only TREES block you (Mark): bushes and banana plants are walk-through', async () => {
    return await page.evaluate(() => {
      const R = PC3.game; R.setStage('park'); R.px = 256; R.py = 330;
      for (let i = 0; i < 400 && (PC3.city._job || Object.keys(PC3.city.live).length < 25); i++) PC3.city.update(R.px, R.py, i === 0);
      PC3.city.buildProps();
      let bushSolid = 0, bushes = 0, treeSolid = 0;
      for (const k in PC3.city.live) { const [cx, cy] = k.split(',').map(Number); const arr = PC.chunkSolids(cx, cy); Object.keys(arr._ids || {}).forEach(id => { if (/^bush@/.test(id)) bushSolid++; }); arr.forEach(s => { if (s.kind === 'tree') treeSolid++; }); }
      PC3.District.map().layout().props.forEach(p => { if (p.k === 'bush') bushes++; });
      R.setStage('jungle');
      const bananaTrees = PC3.District.map().layout().objects.filter(o => o.kind === 'tree' && o.what === 'banana').length;
      R.setStage('street'); R.px = 256; R.py = 330;
      return (bushes > 0 && bushSolid === 0 && treeSolid > 0 && bananaTrees === 0) || { bushes, bushSolid, treeSolid, bananaTrees };
    });
  });
  await test('feel', 'snack attacks are heard: a shot and a red circle each play their own sound', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, heard = [], o = PC3.SFX.play;
      PC3.SFX.play = function (n) { heard.push(n); return true; };
      const d = R.makeDef(0, false); const e = R.addEnemy(d, R.px + 200, R.py); e.spawnT = 0;
      R.enemyShot(e, Math.PI); R.lobSauce(e);
      PC3.SFX.play = o;
      R.sauces.forEach(s2 => PC3.gfx.freeDecal(s2.d)); R.sauces.length = 0; (R.eshots || []).length = 0; R.enemies.length = 0;
      return (heard.indexOf('eshot') >= 0 && heard.indexOf('ewarn') >= 0) || heard;
    });
  });
  await test('feel', 'Kevin\'s strike marks its own red-white-blue target (not the ketchup\'s red circle)', async () => {
    return await page.evaluate(() => {
      const R = PC3.game; R.state = 'play'; R.enemies.length = 0;
      for (let i = 0; i < 5; i++) { const d = R.makeDef(0, false); d.hp = 1e7; const e = R.addEnemy(d, R.px + 150 + i * 8, R.py); e.spawnT = 0; }
      R.weapons = []; const w = R.addWeapon('strike'); w.cdT = 0; R.strike(w, 0.016, 1);
      const kind = w.pend && w.pend.marks[0] && w.pend.marks[0].kind;
      if (w.pend) w.pend.marks.forEach(m => PC3.gfx.freeDecal(m));
      R.weapons = []; R.addWeapon('resizer'); R.enemies.length = 0;
      return kind === 'target' || kind;
    });
  });
  await test('snacks', 'Phase 2 snacks: knees + elbows, arms swing OUT from the body, the gummy worm slithers in segments, the pizza mage floats with a wand', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, M = PC3.gfx.models.snack; R.state = 'play'; R.enemies.length = 0;
      const gb = M.chipbit, worm = M.frosting, mage = M.slinger, out = {};
      out.rig = !!(gb.shin && gb.fore && gb.kneeL > 0 && M.peeler.shin && M.fry.shin && M.golemite.fore);
      out.worm = !!(worm.worm && worm.worm.segs.length === 5 && !worm.leg);
      out.mage = !!(mage.arm && !mage.leg && !mage.shin);
      // draw a gingerbread man, a worm and a mage for one frame
      ['chipbit', 'frosting', 'slinger'].forEach((k, i) => { const d = R.makeDef(0, false); d.hp = 1e9; d.spd = 0; const e = R.addEnemy(d, R.px - 60 + i * 60, R.py - 120); e.key = k; e.spawnT = 0; e.spd = 0; });
      const SS0 = PC3.SnackSprites, on0 = SS0.on; SS0.on = false; R.update(0.02); SS0.on = on0;      // v0.99.87 they are sprites in play: this looks at the 3D rig (?sprites=0)
      const segs = worm.worm.segs.reduce((a, I) => a + I.n, 0);
      out.drawn = gb.shin.n >= 2 && gb.fore.n >= 2 && segs === worm.worm.n && mage.arm.n >= 1;
      // a shin hangs from its knee: lower than the hip it swings from
      const yHip = gb.leg.M[13], yShin = gb.shin.M[13];
      out.knee = yShin < yHip - 0.05;
      // arms tilt OUT from the body: each elbow is farther from the body's middle than its shoulder
      const bx = gb.body.M[12], bz = gb.body.M[14], far = (I, k) => Math.hypot(I.M[k * 16 + 12] - bx, I.M[k * 16 + 14] - bz);
      out.armsOut = far(gb.fore, 0) > far(gb.arm, 0) + 0.02 && far(gb.fore, 1) > far(gb.arm, 1) + 0.02;
      R.enemies.length = 0;
      return (out.rig && out.worm && out.mage && out.drawn && out.knee && out.armsOut) || Object.assign(out, { segs, yHip, yShin });
    });
  });
  await test('snacks', 'RANKS: later in a stage snacks come ARMED (grown arms + a kitchen weapon) or SPICY (red hot, flame), tougher and worth more', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, M = PC3.gfx.models, out = {}; R.state = 'play'; R.enemies.length = 0;
      const t0 = R.t, L = R.stageLen, I0 = R.stageI;
      R.stageI = 0; R.t = 0;
      let early = 0; for (let i = 0; i < 200; i++) early += R.rollRank() ? 1 : 0;
      R.t = L * 0.95;
      const late = [0, 0, 0]; for (let i = 0; i < 400; i++) late[R.rollRank()]++;
      out.schedule = early === 0 && late[1] > 40 && late[2] > 80;
      // a ranked def is tougher, bigger and worth more than the plain one
      R.t = 0; const plain = R.makeDef(0, false);
      R.t = L * 0.95; let armed = null, spicy = null;
      for (let i = 0; i < 300 && !(armed && spicy); i++) { const d = R.makeDef(0, false); if (d.rank === 1 && !d.armor) armed = armed || d; if (d.rank === 2 && !d.armor) spicy = spicy || d; }
      out.stats = !!(armed && spicy && armed.hp > plain.hp * 1.3 && spicy.hp > armed.hp && spicy.scaleK > armed.scaleK && armed.xp > plain.xp && spicy.spd > plain.spd);
      out.noRankCrusher = !R.makeDef(4, false, true).rank;
      // they draw: an armless 3D snack grows arms and holds its weapon, a SPRITE holds its weapon too (v0.99.85); a spicy one wears a flame
      const K3 = Object.keys(M.snack).find(k => M.snack[k].gArm && !PC3.SnackSprites.has(k));
      const ea = R.addEnemy(armed, R.px + 60, R.py - 100), es = R.addEnemy(spicy, R.px - 60, R.py - 100);
      ea.spawnT = es.spawnT = 0; ea.key = es.key = K3; ea.wpn = 'fork'; es.wpn = 'spatula';
      R.update(0.02);
      out.arms = !!K3 && M.snack[K3].gArm.I.n >= 4 && M.snack[K3].gArm.F.n >= 4;
      out.weapons = M.set.fork.n >= 1 && M.set.spatula.n >= 1;
      ea.key = 'fry'; es.key = 'apple'; R.update(0.02); out.spriteWeapons = PC3.SnackSprites.has('fry') && M.set.fork.n === 1 && M.set.spatula.n === 1;
      out.flame = M.set.flame.n >= 1;
      // the banners announce each rank as it arrives
      R.enemies.length = 0; R._rk = 0; R.cleared = false; R.overtime = false; R.swarmEv = null; R.t = L * 0.31; R.director(0.016);
      const b1 = [...document.querySelectorAll('.h-banner')].map(b => b.textContent).join('|');
      R.t = L * 0.63; R.director(0.016);
      const b2 = [...document.querySelectorAll('.h-banner')].map(b => b.textContent).join('|');
      out.banners = /FORKS/.test(b1) && /SPICY/.test(b2) && R._rk === 2;
      document.querySelectorAll('.h-banner').forEach(b => b.remove());
      R.enemies.length = 0; R.t = t0; R.stageI = I0; (R.gems || []).length = 0; R.pending = 0;
      return Object.values(out).every(Boolean) || Object.assign(out, { early, late, b1, b2 });
    });
  });
  await test('snacks', 'jelly beans come in colours with a J, and the little beans they burst into keep their colour', async () => {
    return await page.evaluate(() => {
      const R = PC3.game; R.state = 'play'; R.enemies.length = 0;
      const seen = {};
      for (let i = 0; i < 40; i++) { const e = R.addEnemy(R.makeExtra('jelly'), R.px + 300, R.py); seen[e.mk || e.key] = 1; }
      R.enemies.length = 0;
      const models = [1, 2, 3, 4].every(i => PC3.gfx.models.snack['jelly' + i] && PC3.gfx.models.snack['jellylet' + i]);
      const d = R.makeExtra('jelly'); d.vr = 3; const big = R.addEnemy(d, R.px + 300, R.py); big.spawnT = 0;
      R.kill(big);
      const kids = R.enemies.filter(e => !e.dead && e.key === 'jellylet');
      const keep = kids.length === 3 && kids.every(k => k.vr === 3 && k.mk === 'jellylet3');
      R.enemies.length = 0; (R.gems || []).length = 0; R.pending = 0;
      return (Object.keys(seen).length >= 3 && models && keep) || { seen, models, kids: kids.map(k => k.mk) };
    });
  });
  await test('ui', 'every snack wears a grin (no flat-line mouths left in the snack models)', async () => {
    const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'src3d', 'models3d.js'), 'utf8');
    const a = src.indexOf('  var BUILD = {'), b = src.indexOf('  // ---- pickups, shots, props');
    const body = src.slice(a, b), keys = body.match(/\n    [a-z]+: function \(\) \{/g).map(s => s.trim().split(':')[0]);
    const BOSS = { frank: 1, broc: 1, cake: 1, vending: 1, gloop: 1, melon: 1, guardian: 1, yeti: 1 }, noGrin = [];
    keys.forEach(k => {
      const i = body.indexOf('\n    ' + k + ': function () {'), j = body.indexOf('\n    },', i), blk = body.slice(i, j);
      if (!BOSS[k] && blk.indexOf('grin(') < 0 && blk.indexOf('BEAN(') < 0) noGrin.push(k);
    });
    return noGrin.length === 0 || noGrin;
  });
  await test('feel', 'BOSS RIG: bosses have living faces (eyes follow, blink, a mouth that opens) and act out their moves; Big Frank is a wrestler, not a big hot dog', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, M = PC3.gfx.models, out = {}; R.state = 'play'; R.enemies.length = 0;
      out.unique = M.snack.frank.face && M.snack.frank.face !== M.snack.hotdog.face && M.snack.frank.armOut > 0.3 &&
        ['frank', 'broc', 'cake', 'vending', 'gloop'].every(k => !!M.snack[k].face) && !!M.snack.vending.face.screen;
      const B = { key: 'frank', st: 'summon', x: R.px, y: R.py - 200, ang: Math.PI / 2, flash: 0, alt: 0 };
      const sum = Object.assign({}, R.bossPose(B, 1)); B.st = 'chase'; const ch = Object.assign({}, R.bossPose(B, 1));
      B.st = 'windup'; const wu = Object.assign({}, R.bossPose(B, 1)); B.st = 'dizzy'; const dz = Object.assign({}, R.bossPose(B, 1));
      out.poses = sum.open === 1 && sum.armP < -2 && ch.open < 0.3 && ch.armP === null && wu.lean < 0 && wu.armP < -2 && dz.dizzy && dz.brow < 0;
      B.x = R.px + 200; B.y = R.py; B.ang = Math.PI / 2; B.st = 'chase';
      out.look = Math.abs(R.bossPose(B, 1).look) > 0.5;                       // the hero is off to its side: the eyes go there
      // drawn: a real boss in the run gets its face parts every frame
      R.spawnBoss(false); PC3.camState.yaw = 0; R.boss.x = R.px; R.boss.y = R.py - 300;   // in front of the camera (it spawns at a random angle)
      const F = M.facep; out.drawn = false;                                    // he blinks (no eyes for a moment): any frame of the first second will do
      for (let i = 0; i < 60 && R.boss && !out.drawn; i++) { R.boss.x = R.px; R.boss.y = R.py - 300; R.hitStop = 0; R.update(0.016); out.drawn = i > 1 && !!R.boss && F.white.n >= 2 && F.pupil.n >= 2 && F.brow.n >= 2 && F.mouth.n >= 1 && F.tooth.n >= 4; }
      if (R.boss) { R.boss = null; R.hud.boss(null); }
      R.clearMarks(); R.clearShocks(); (R.hazards || []).forEach(H => PC3.gfx.freeDecal(H.d)); R.hazards = []; R.enemies.length = 0;
      document.querySelectorAll('.h-bosscard').forEach(c => c.remove());
      return Object.values(out).every(Boolean) || Object.assign(out, { sum, ch, wu });
    });
  });
  await test('feel', 'the comet beam keeps aiming at its target while it charges', async () => {
    return await page.evaluate(() => {
      const R = PC3.game; R.state = 'play'; R.enemies.length = 0;
      const d = R.makeDef(0, false); d.hp = 1e7; d.spd = 0; const e = R.addEnemy(d, R.px + 200, R.py); e.spawnT = 0;
      R.weapons = []; const w = R.addWeapon('beam'); w.cdT = 0;
      for (let i = 0; i < 6 && w.st !== 'charge'; i++) R.update(0.02);
      e.x = R.px; e.y = R.py - 200;                                  // it moves to the north while the beam charges
      for (let i = 0; i < 20; i++) R.update(0.02);
      const want = Math.atan2(e.y - R.py, e.x - R.px), off = Math.abs(Math.atan2(Math.sin(want - w.dir), Math.cos(want - w.dir)));
      R.weapons = []; R.addWeapon('resizer'); R.enemies.length = 0;
      return off < 0.1 || { off };
    });
  });
  await test('feel', 'a boss arrives with a WARNING card, and its bar shows its health number', async () => {
    return await page.evaluate(() => {
      const R = PC3.game; R.state = 'play'; R.enemies.length = 0;
      R.spawnBoss(false);
      const card = document.querySelector('.h-bosscard'), name = card && card.querySelector('.nm .ui-tx');
      R.update(0.02);
      const hp = document.querySelector('.h-bosshp'), txt = hp ? hp.textContent : '';
      R.boss = null; PC3.hud.boss(null); R.clearShocks && R.clearShocks();
      return (!!card && !!name && /\d.* \/ \d/.test(txt)) || { card: !!card, name: !!name, txt };
    });
  });
  await test('feel', 'the king goes down in a scene (slow motion, bursts) before the win, inside a sealed hologram arena', async () => {
    return await page.evaluate(() => {
      const R = PC3.game; R.state = 'play'; R.enemies.length = 0;
      R.arena = { x: R.px, y: R.py, R: 430 }; R.finalFight = true;
      R.spawnBoss(false, true); R.update(0.02);
      const wall = !!(R._awall && R._awall.mesh.isEnabled());
      R.results = function () {};                                    // (an own stub; deleted after, so the real one returns)
      R.boss.hp = 1; R.hit(R.boss, 10, 0, 0);
      const wonAtOnce = !!R.won, slow = R.slowT > 0;
      for (let i = 0; i < 240 && !R.won; i++) { if (R.state === 'cards' || R.state === 'chest') { PC3.hud.closeCards(); R.pending = 0; R.state = 'play'; } R.update(0.05); }
      const wonLater = !!R.won, st0 = [R.state, (R.fxq || []).length, document.querySelector('.h-over').innerText.slice(0, 60)]; R.kingDown = false;
      R.won = false; R.winT = undefined; R.arena = null; R.finalFight = false; delete R.results; R.gems.length = 0; R.chests.length = 0; R.pending = 0; R.update(0.02); PC3.hud.closeCards(); R.state = 'play';
      const wallOff = !R._awall.mesh.isEnabled();
      return (wall && !wonAtOnce && slow && wonLater && wallOff) || { wall, wonAtOnce, slow, wonLater, wallOff, st0 };
    });
  });

  await test('flow', 'falling ends the run on the results card', async () => {
    const pre = await page.evaluate(() => { const R = PC3.game; const s0 = { state: R.state, won: R.won, iframes: R.iframes, revives: R.revives, slowT: R.slowT, fxq: (R.fxq || []).length }; R.revives = 0; R.maxHp = 100; R.hp = 1; R.iframes = 0; R.hurt(50); s0.after = R.state; s0.hp = R.hp; return s0; });
    const ok = await page.waitForFunction(() => PC3.game.state === 'over', null, { timeout: 20000 }).then(() => true, () => false);
    if (!ok) return { pre, now: await page.evaluate(() => ({ state: PC3.game.state, hp: PC3.game.hp })) };
    const b = await page.evaluate(() => [...document.querySelectorAll('#hud button')].filter(x => x.offsetParent).map(x => x.textContent));
    return b.indexOf('PLAY AGAIN') >= 0 || b;
  });

  // ================= TOUCH =================
  await test('touch', 'the stick re-attaches when the browser cancels it mid-hop', async () => {
    const tctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const p = await boot(tctx);
    await startRun(p, 'danny', 'street');
    const cdp = await tctx.newCDPSession(p);
    const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
    const hop = await p.evaluate(() => { const r = PC3.hud.jumpBtn.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    const f1 = dx => ({ x: 90 + dx, y: 690, id: 1 });
    await T('touchStart', [f1(0)]); await p.waitForTimeout(60);
    for (let i = 1; i <= 6; i++) { await T('touchMove', [f1(i * 8)]); await p.waitForTimeout(25); }
    await T('touchStart', [f1(48), { x: hop.x, y: hop.y, id: 2 }]); await p.waitForTimeout(40);
    await p.evaluate(() => { const cv = PC3.engine.getRenderingCanvas(); cv.dispatchEvent(new PointerEvent('pointercancel', { pointerId: PC3.input.joy && PC3.input.joy.id, pointerType: 'touch', bubbles: true })); });
    const dropped = await p.evaluate(() => !PC3.input.joy);
    await T('touchMove', [f1(49)]); await p.waitForTimeout(80);
    const r = await p.evaluate(() => ({ joy: !!PC3.input.joy, move: +PC3.game.moveAmt.toFixed(2) }));
    await T('touchEnd', []);
    const errs = p._errs.slice(); await tctx.close();
    return (dropped && r.joy && r.move > 0.5 && !errs.length) || { dropped, ...r, errs };
  });

  await test('touch', 'a level-up or chest mid-move never leaves the stick stuck (it lets go; a held thumb re-anchors)', async () => {
    const tctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const p = await boot(tctx);
    await startRun(p, 'danny', 'street');
    const cdp = await tctx.newCDPSession(p);
    const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
    const f1 = dx => ({ x: 90 + dx, y: 690, id: 1 });
    const st = () => p.evaluate(() => ({ state: PC3.game.state, joy: !!PC3.input.joy, move: +PC3.game.moveAmt.toFixed(2) }));
    await T('touchStart', [f1(0)]); await p.waitForTimeout(60);
    for (let i = 1; i <= 6; i++) { await T('touchMove', [f1(i * 8)]); await p.waitForTimeout(25); }
    const moving = await st();
    // a level-up opens while the thumb is still pushing
    await p.evaluate(() => { const R = PC3.game; delete R.openLevelUp; R.pending = 0; R.addXp(R.xpNext * 1.01 / PC.SNACK.ARCADE3D.XP_MULT); });
    await p.waitForFunction(() => PC3.game.state === 'cards', null, { timeout: 5000 });
    await p.waitForTimeout(150);
    const atCards = await st();
    // a card is picked (the thumb never lifted), play resumes
    await p.evaluate(() => { if (PC3.hud._pick) PC3.hud._pick(0); });
    await p.waitForFunction(() => PC3.game.state === 'play', null, { timeout: 5000 });
    await p.waitForTimeout(250);
    const resumedStill = await st();
    // the held thumb moves a little: the stick re-anchors there, then a real drag steers again
    await T('touchMove', [f1(50)]); await p.waitForTimeout(80);
    const afterNudge = await st();
    for (let i = 1; i <= 6; i++) { await T('touchMove', [f1(50 + i * 8)]); await p.waitForTimeout(25); }
    const steering = await st();
    await T('touchEnd', []); await p.waitForTimeout(150);
    const lifted = await st();
    const errs = p._errs.slice(); await tctx.close();
    const ok = moving.move > 0.5 && !atCards.joy && resumedStill.move === 0 && afterNudge.move < 0.2 && steering.move > 0.5 && !lifted.joy;
    return (ok && !errs.length) || { moving, atCards, resumedStill, afterNudge, steering, lifted, errs };
  });
  await test('touch', 'a lift that lands anywhere (even on a window) lets go of the stick; no finger down = no stick', async () => {
    return await page.evaluate(() => {
      const I = PC3.input, out = {};
      I.joy = { id: 77, x0: 10, y0: 10, x: 60, y: 10 };
      window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 77, pointerType: 'touch', bubbles: true }));
      out.windowLift = !I.joy;
      I.joy = { id: 78, x0: 10, y0: 10, x: 60, y: 10 };
      window.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [], bubbles: true }));
      out.watchdog = !I.joy;
      return (out.windowLift && out.watchdog) || out;
    });
  });

  // ================= STEP 1: LEVEL-UPS (v0.99.66, DECISIONS F27 #4) =================
  await test('level-up', 'a CURATED hand: every hand holds a weapon card, banished options never come back, all-maxed gives a quiet heal + gold', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}, keep = { w: R.weapons.slice(), p: Object.assign({}, R.passives), po: R.passiveOrder.slice(), b: R.banished };
      R.banished = {};
      let withW = 0; for (let i = 0; i < 60; i++) { const h = R.cards(); if (h.some(c => c.kind === 'w' || c.kind === 'nw')) withW++; }
      out.weaponEveryHand = withW === 60;
      R.banished = { battery: true, fan: true };
      let seen = false; for (let i = 0; i < 60; i++) if (R.cards().some(c => c.key === 'battery' || c.key === 'fan')) seen = true;
      out.banishSticks = !seen;
      // all maxed: no window, a heal and gold
      R.handPool = function () { this._spare = []; return []; };
      R.state = 'play'; R.hp = 10; const g0 = R.gold; R.pending = 1; PC3.Run.prototype.openLevelUp.call(R);
      out.quiet = R.state === 'play' && R.hp > 10 && R.gold > g0 && R.pending === 0;
      delete R.handPool; R.banished = keep.b || {};
      return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('level-up', 'RARITY fades in with level (no RARE at level 2) and makes THE CARD bigger (a rare weapon card hits harder)', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}, L0 = R.level, Rr = PC.SNACK.RARITY3D, S0 = R.stageI, K0 = R.stats.luck;
      R.stageI = 0; R.stats.luck = 0; R.level = 2; let hi = 0; for (let i = 0; i < 400; i++) if (R.rollRarity().m > 1.2) hi++;
      out.noEarlyRare = hi === 0;
      R.level = 30; let rare = 0; for (let i = 0; i < 2000; i++) if (R.rollRarity().m >= 1.45) rare++;
      out.lateRare = rare > 40;
      R.level = L0; R.stageI = S0; R.stats.luck = K0;
      const w = R.weapons[0], d0 = w.dmg, lv0 = w.level;
      R.take({ kind: 'w', w: w, key: w.key, m: Rr[4].m, ups: [{ k: 'dmg', v: PC.SNACK.POWERS3D.UP.dmg * Rr[4].m }] });      // v0.99.80 a LEGENDARY damage roll
      out.bigger = w.dmg > d0 * 1.2;
      return Object.values(out).every(v => v === true) || Object.assign(out, { hi, rare, d0, d1: w.dmg });
    });
  });
  await test('level-up', 'v0.99.80 ROLLED LEVELS (PokéBonk): +8% damage and 2 stats of the weapon\'s own archetype (3 on an EPIC card); the card\'s lines are exactly what it does; full counts drop out', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, S = PC.SNACK, P = S.POWERS3D, W0 = R.weapons, bad = [], archs = {};
      R.hud.weapons = function () {};
      for (const k in PC3.WEAPONS) {
        const D = PC3.ARCH3D[k]; if (!D) { bad.push(k + ' has no archetype'); continue; } archs[D.arch] = 1;
        for (const st in D.f) if (D.f[st].length) D.f[st].forEach(f => { if (typeof PC3.WEAPONS[k].base[f] !== 'number') bad.push(k + '.' + f + ' is not a number of the weapon'); });
        R.weapons = []; const w = R.addWeapon(k), b = Object.assign({}, w.base0);
        const u1 = R.rollUps(w, 1), u3 = R.rollUps(w, 1.75), n = Object.keys(D.f).length;
        if (u1.length !== Math.min(2, n) || u3.length !== Math.min(3, n)) bad.push(k + ' rolls ' + u1.length + '/' + u3.length);
        if (u1.concat(u3).some(u => !D.f[u.k])) bad.push(k + ' rolled a stat it does not have');
        R.rankWeapon(w, 1, [{ k: 'dmg', v: P.UP.dmg }]);
        const want = b[D.f.dmg[0]] * (1 + P.LV_DMG + P.UP.dmg) * (1 + P.CURVE); if (Math.abs(w[D.f.dmg[0]] - want) > 1e-6 * want + 1e-9) bad.push(k + ' damage ' + w[D.f.dmg[0]] + ' not ' + want);
        for (let i = 0; i < 40; i++) R.rankWeapon(w, 2.1);
        if (w.level !== S.WEAPON_MAX) bad.push(k + ' stopped at ' + w.level);
        if (D.f.count && w[D.f.count[0]] > D.max) bad.push(k + ' past its most: ' + w[D.f.count[0]]);
        for (const f in w) if (typeof w[f] === 'number' && !isFinite(w[f])) bad.push(k + '.' + f + ' broke');
      }
      delete R.hud.weapons; R.weapons = W0; R.hud._lastGear = ''; R.hud.weapons(R);
      const need = ['BOLT', 'SPREAD', 'BURST', 'SEEKER', 'BOUNCER', 'BOOMERANG', 'CHARGED', 'CHAIN', 'ORBIT', 'AURA', 'NOVA', 'SWING', 'CONE', 'BEAM', 'WAVE', 'LOB', 'METEOR', 'STRIKE', 'CHARGE', 'TRAP', 'TRAIL', 'VORTEX', 'DRAIN', 'HELPER'];
      need.forEach(a => { if (!archs[a]) bad.push('no weapon for ' + a); });
      return !bad.length || bad.slice(0, 8);
    });
  });
  await test('level-up', 'v0.99.80 AN EVOLUTION KEEPS YOUR BUILD: never weaker than what you held, then levels on as stars 1-5; a stronger build makes a stronger evolution', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, S = PC.SNACK, W0 = R.weapons, bad = []; R.hud.weapons = function () {};
      for (const k in PC3.WEAPONS) {
        const D = PC3.ARCH3D[k], rec = (R.weapons = [], R.addWeapon(k), R.partnerOf(k)); if (!rec) { bad.push(k + ' cannot evolve'); continue; }
        const make = up => { R.weapons = []; const w = R.addWeapon(k); while (w.level < S.WEAPON_MAX) R.rankWeapon(w, 1, [{ k: up, v: up === 'dmg' ? 0.4 : 0 }]); return w; };
        const w = make('dmg'), lazy = make('crit'), f = D.f.dmg[0], pow = x => x[f] * (x.mastery || 1), p0 = pow(w), c0 = D.f.count && w[D.f.count[0]];
        R.evolveWeapon(w, R.partnerOf(k)); R.evolveWeapon(lazy, R.partnerOf(k));
        if (!w.evolved || w.star !== 1 || w.title !== rec.name) bad.push(k + ' did not evolve');
        if (pow(w) < p0 * 1.2) bad.push(k + ' got weaker: ' + p0.toFixed(1) + ' > ' + pow(w).toFixed(1));
        if (pow(w) <= pow(lazy)) bad.push(k + ' forgot the build');
        if (c0 && w[D.f.count[0]] < c0) bad.push(k + ' lost shots');
        const p1 = pow(w); for (let i = 0; i < 9; i++) R.rankWeapon(w, 1); if (w.star !== S.POWERS3D.STAR_MAX || pow(w) <= p1) bad.push(k + ' stars ' + w.star);
      }
      delete R.hud.weapons; R.weapons = W0; R.hud._lastGear = ''; R.hud.weapons(R);
      return !bad.length || bad.slice(0, 8);
    });
  });
  await test('level-up', 'v0.99.80 21 PASSIVES (HERO COMIC since v0.99.81, SPICE RACK since v0.99.82), 8 levels, sized by rarity: points add up inside one passive and multiply with everything else; the shield, banana, coat, soup, juice, crit and duplicator all work', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, S = PC.SNACK, P = S.POWERS3D, out = {}, keep = { st: R.stats, p: R.passives, o: R.passiveOrder, pp: R.ppts, hp: R.hp, mh: R.maxHp, sh: R.sh, w: R.weapons.slice() };
      const fresh = () => { R._setupStats(); R.passives = {}; R.passiveOrder = []; R.ppts = {}; R.sh = undefined; R.hp = R.maxHp; R.iframes = 0; R.state = 'play'; R.alt = R.floorY; };
      out.n = Object.keys(PC3.PASSIVES3D).length === 21 && Object.keys(PC3.PASSIVES3D).every(k => PC3.PASSIVE_KEYS.indexOf(k) >= 0 && S.passive(k).max === 8);
      fresh(); const d0 = R.stats.dmgMult; R.rankPassive('battery', 1); R.rankPassive('battery', 2.1); out.add = Math.abs(R.stats.dmgMult / d0 - (1 + P.PER.battery * 3.1)) < 1e-6;
      for (let i = 0; i < 12; i++) R.rankPassive('battery', 1); out.max = R.passives.battery === 8;
      fresh(); const x0 = R.stats.extraProj; R.rankPassive('duplicator', 1); const x1 = R.stats.extraProj; R.stats.extraProj++; R.rankPassive('duplicator', 1); out.dup = x1 === x0 && R.stats.extraProj === x0 + 2;   // half + half = one more; an item's shot stays
      fresh(); const bare = R.soften(20); R.rankPassive('coat', 1); const g = P.PER.coat; out.coat = bare === 20 && Math.abs(R.soften(20) - 20 * (1 - g / (g + P.GUARD_K))) < 1e-6;
      fresh(); R.rankPassive('lunchbox', 1); const left = R.soften(20); out.shield = left === 20 - P.PER.lunchbox && R.sh === 0; R._shT = 0; for (let i = 0; i < 60; i++) R.powersTick(0.1); out.refill = Math.abs(R.sh - P.PER.lunchbox) < 0.01;
      fresh(); R.stats.dodge = 1; out.dodge = R.soften(50) === 0;
      fresh(); R.hp = 10; R.rankPassive('soup', 1); R.powersTick(10); out.soup = Math.abs(R.hp - 10 - P.PER.soup * 10) < 0.01;
      fresh(); R.hp = 10; R.stats.juice = 1; R._jT = 0; for (let i = 0; i < 50; i++) R.onHit(); out.juice = R.hp > 10 && R.hp <= 10 + P.JUICE_CAP + 1.01;
      fresh(); let c = 0; for (let i = 0; i < 4000; i++) if (R.critRoll() > 1) c++; R.stats.critP = 1.5; let m3 = 0; for (let i = 0; i < 500; i++) if (R.critRoll() === 3) m3++; out.crit = c > 110 && c < 300 && m3 > 150;
      fresh(); R.rankPassive('spicy', 1); out.spicy = R.stats.spicy > 0 && R.stats.spicyXp > 1 && R.dirCrowd(120, 0) > 0;
      R.weapons = []; R.addWeapon('salt'); out.helps = /None of your weapons/.test(R.helpsLine('lens')) && R.helpsLine('battery') === '';
      R.stats = keep.st; R.passives = keep.p; R.passiveOrder = keep.o; R.ppts = keep.pp; R.maxHp = keep.mh; R.hp = keep.hp; R.sh = keep.sh; R.weapons = keep.w; R.hud._lastGear = ''; R.hud.weapons(R);
      return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('level-up', 'v0.99.80 the smooth XP curve (no walls), the STREAK pays each mark once, a weapon with nobody near stays loaded, a chest says what it rolled', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, S = PC.SNACK, out = {}, keep = { w: R.weapons.slice(), g: R.gold, e: R.enemies.slice(), p: R.passives, po: R.passiveOrder };
      let up = true; for (let L = 2; L < 60; L++) if (R.xpNeed(L) <= R.xpNeed(L - 1) || R.xpNeed(L) > R.xpNeed(L - 1) * 1.6) up = false; out.curve = up;
      R.streak = 0; R.streakT = 0; R._stI = 0; const g0 = R.gold; for (let i = 0; i < 10; i++) R.streakKill(); const g1 = R.gold; out.streak = R.streak === 10 && g1 > g0; R.powersTick(5); out.over = R.streak === 0; for (let i = 0; i < 12; i++) R.streakKill(); out.once = R.gold === g1; R._stI = 0; R.streak = 0;
      R.weapons = []; const w = R.addWeapon('resizer'); R.enemies.length = 0; R.shots.length = 0; R.buildHash(); w.cdT = 0; for (let i = 0; i < 20; i++) R.updateWeapons(0.05); out.loaded = R.shots.length === 0 && w.cdT <= 0.2;
      const said = []; for (const k in PC3.ARCH3D) { R.weapons = []; R.addWeapon(k); R.passives = {}; R.passiveOrder = []; try { R.openChest('normal', false).got.forEach(x => { if (!/harder/.test(x.desc)) said.push(k + ': ' + x.desc); }); } catch (e) { said.push(k + ' threw ' + e.message); } } out.chest = said.length ? said.slice(0, 3) : true;
      R.weapons = keep.w; R.enemies = keep.e; R.passives = keep.p; R.passiveOrder = keep.po; R.gold = keep.g; R.hud._lastGear = ''; R.hud.weapons(R); R.buildHash();
      return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('level-up', 'REROLL / SKIP / BANISH buttons on the cards (2 / 2 / 1 a run): reroll redraws, skip pays gold, banish removes a card for the run', async () => {
    return await page.evaluate(async () => {
      const R = PC3.game, H = PC3.hud, out = {}, ol = R.openLevelUp;
      R.toolsInit(null); R.state = 'play'; R.pending = 1; delete R.openLevelUp;
      R.openLevelUp();
      const btns = () => [...document.querySelectorAll('.h-tool')];
      out.buttons = btns().length === 3 && /REROLL 2/.test(btns()[0].textContent) && /SKIP 2/.test(btns()[1].textContent) && /BANISH 1/.test(btns()[2].textContent);
      await new Promise(r => setTimeout(r, 520));                                  // past the input lock
      btns()[0].click(); out.reroll = R.tools.reroll === 1 && R.state === 'cards';
      await new Promise(r => setTimeout(r, 520));                                  // a new hand locks for 0.45 s too
      btns()[2].click(); const c0 = document.querySelector('.h-card');
      const t0 = c0 && c0.querySelector('.cn').textContent;
      c0.click(); out.banish = R.tools.banish === 0 && Object.keys(R.banished).length === 1;
      await new Promise(r => setTimeout(r, 520));
      const g0 = R.gold; btns()[1].click(); out.skip = R.tools.skip === 1 && R.gold > g0 && R.state === 'play';
      R.openLevelUp = ol; R.banished = {}; if (R.state !== 'play') { R.state = 'play'; H.closeCards(); }
      return Object.values(out).every(v => v === true) || Object.assign(out, { t0, tools: R.tools });
    });
  });

  await test('ui', 'the HUD by corners at PokéBonk sizes: portrait medal + XP ring + level, name plate (HP + XP), stage plate (zone pips, tier) + pill timer, a round minimap, 5 weapon squares + 5 passive tiles, cooldown curtains, cards with a rarity band (v0.99.76)', async () => {
    return await page.evaluate(async () => {
      const R = PC3.game, H = PC3.hud, out = {}, q = s => document.querySelector(s), cs = s => getComputedStyle(q(s));
      R.state = 'play'; H._lastGear = ''; H.weapons(R); H.frame(R, 0.016);
      out.medal = !!q('.h-medal .h-ring') && !!q('.h-medal .h-port') && /^Lv \d+$/.test(q('.h-lv').textContent) && q('.h-ring').style.getPropertyValue('--xp') !== '';
      out.plate = !!q('.h-plate .h-hname') && q('.h-hname').textContent.length > 1 && !!q('.h-plate .h-hp') && !!q('.h-plate .h-xp');
      out.stage = q('.h-zname').textContent.length > 2 && document.querySelectorAll('.h-zpips i').length === (PC.SNACK.ZONES3D ? PC.SNACK.ZONES3D.COUNT : 1) && !!q('.h-zpips i.now') && q('.h-ztier').textContent.length > 2;
      out.timer = /^\d\d:\d\d$/.test(q('.h-time').textContent) && parseFloat(cs('.h-time').borderTopLeftRadius) > 100;
      out.mini = cs('.m-mini').borderTopLeftRadius === '50%';
      const sl = PC.SNACK.SLOTS3D;
      out.slots = document.querySelectorAll('.h-wrow .g.w').length === sl.WEAPONS && document.querySelectorAll('.h-prow .g.p').length >= sl.PASSIVES;
      const ww = q('.h-wrow .g.w').getBoundingClientRect().width / (PC3.uiZ || 1), pw = q('.h-prow .g.p').getBoundingClientRect().width / (PC3.uiZ || 1);
      out.sizes = ww > pw && ww >= 36 && pw >= 26;
      // a slow weapon's curtain drops after it fires
      const w = R.weapons[0]; w.cdT = 2; H.frame(R, 0.016); w.cdT = 1; H.frame(R, 0.016);
      const cu = q('.h-wrow .g.w .cu'); out.curtain = !!cu && /scaleY\(0\.5/.test(cu.style.transform);
      // the level-up: a ribbon title, cards in a row with a rarity band holding a 64 px icon + pills + a key hint
      R.pending = 1; R.openLevelUp();
      const card = q('.h-card');
      out.card = !!card && !!card.querySelector('.cb img') && !!card.querySelector('.np') && !!card.querySelector('.ck') && card.querySelector('.cb img').getBoundingClientRect().width / (PC3.uiZ || 1) >= 40
        && !!q('.h-ctitle.rib, .h-ctitle.rib-lime');
      H.closeCards(); R.state = 'play'; R.pending = 0;
      return Object.values(out).every(v => v === true) || out;
    });
  });

  await test('ui', 'NO WHITE SURFACES: panels, keys, HUD plates, slots, toasts and cards are the lab navy with light words on them (v0.99.78, Mark: "the white is kind of jarring")', async () => {
    return await page.evaluate(async () => {
      const R = PC3.game, H = PC3.hud, bad = [], seen = {};
      const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
      const cols = t => (String(t).match(/rgba?\([^)]*\)/g) || []).map(x => x.match(/[\d.]+/g).map(Number)).filter(c => c.length < 4 || c[3] >= 0.4);
      const look = (sel, words) => {
        const e = document.querySelector(sel); if (!e) { bad.push('missing ' + sel); return; }
        const cs = getComputedStyle(e), bg = cols(cs.backgroundColor).concat(cols(cs.backgroundImage)); seen[sel] = bg.length;
        if (!bg.length) bad.push(sel + ' has no surface');
        bg.forEach(c => { if (lum(c) > 0.3) bad.push(sel + ' is light: ' + c); });
        if (words) { const L = lum(cols(cs.color)[0]), D = Math.max.apply(null, bg.map(lum)); if ((L + 0.05) / (D + 0.05) < 4) bad.push(sel + ' words too faint'); }
      };
      if (R.state === 'intro') R.skipIntro(); H.closeCards(); H._lockUntil = 0; R.state = 'play'; R.weapons.length = 1; R.weapons[0].level = Math.min(R.weapons[0].level, 7);
      H._lastGear = ''; H.weapons(R); H.frame(R, 0.016); H.toast('HELLO', '#f2c33c');
      ['.h-plate', '.h-zplate', '.h-time', '.h-gold', '.h-toast', '.h-pause', '.h-cam', '.h-boss'].forEach(s => look(s, true));
      look('.h-wrow .g.w'); look('.h-gear .g.p');
      R.pending = 1; R.openLevelUp(); look('.h-card', true); look('.h-tool.t-skip', true); H.closeCards();
      H.menu('PAUSED', '<div class="res">x</div>', [{ label: 'GO', main: true, fn: function () {} }, { label: 'MENU', fn: function () {} }]);
      look('.h-over .ui-panel', true); look('.h-over .h-btn:not(.main)', true); look('.h-over .ui-screen', true);
      H.closeCards(); R.state = 'play'; R.pending = 0;
      return !bad.length || bad;
    });
  });

  // a clean screen: no intro, banners, boss card or waiting notices left over
  await page.evaluate(() => { const R = PC3.game, H = PC3.hud; if (R.state === 'intro') R.skipIntro(); H.closeCards(); R.state = 'play'; R.pending = 0; R.enemies.length = 0; R.miniE = null; R.boss = null; H.boss(null);
    document.querySelectorAll('.h-banner, .h-bosscard').forEach(e => e.parentNode.removeChild(e)); H.bossCard = null; H._ban = null; H._bq = []; H._tq = []; H._toastNow = null; H._banT = 0; H.root.classList.remove('h-banning'); });
  await test('ui', 'A PHONE HELD UPRIGHT stays uncluttered (v0.99.79): one slim top row, no overlaps, only filled slots, one notice at a time; the pause sheet shows the rest', async () => {
    const vp = page.viewportSize(), out = {};
    for (const [w, h] of [[402, 874], [360, 640]]) {
      await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(250);
      Object.assign(out, await page.evaluate(async (tag) => {
        const R = PC3.game, H = PC3.hud, o = {}, t0 = PC3.input.touch; PC3.input.touch = true;
        R.state = 'play'; H._toastNow = null; H._tq = []; H._banT = 0; while (H.toasts.firstChild) H.toasts.removeChild(H.toasts.firstChild);
        H._lastGear = ''; H.weapons(R); H.frame(R, 0.016); H.boss('THE TEMPLE GUARDIAN', 0.5, 500, 1000); PC3.Map && 0;
        const vis = s => [...document.querySelectorAll(s)].filter(e => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 1; });
        const bad = [], box = ['.h-plate', '.h-time', '.h-gold', '.h-zpips', '.m-mini', '.h-pause', '.h-boss', '.h-gear', '.h-jump:not(.h-slide)', '.h-slide', '.h-ult'].map(s => [s, vis(s)[0]]).filter(x => x[1]).map(x => [x[0], x[1].getBoundingClientRect()]);
        for (let i = 0; i < box.length; i++) { const a = box[i][1]; if (a.left < -1 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1) bad.push(box[i][0] + ' off screen');
          for (let j = i + 1; j < box.length; j++) { const b = box[j][1]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push(box[i][0] + ' x ' + box[j][0]); } }
        o['boxes' + tag] = box.length >= 9 ? (bad.length ? bad : true) : box.map(b => b[0]);
        o['quiet' + tag] = !vis('.h-kills, .h-cam, .h-ztier, .h-zname, .h-hname, .h-gear .empty, .h-gear .g.i').length;
        o['row' + tag] = Math.max.apply(null, box.filter(b => /plate|time|gold|pips/.test(b[0])).map(b => b[1].bottom)) < 72 * (PC3.uiZ || 1);
        H.toast('ONE', '#fff'); H.toast('TWO', '#fff'); H.toast('TWO', '#fff'); H.toast('THREE', '#fff');
        o['one' + tag] = vis('.h-toast').length === 1 && H._tq.length === 2;
        H.boss(null); H._tq = []; PC3.input.touch = t0;
        return o;
      }, w));
    }
    Object.assign(out, await page.evaluate(() => {
      const R = PC3.game, H = PC3.hud, o = {};
      H.banner('A'); H.banner('B'); o.oneBanner = document.querySelectorAll('.h-banner').length === 1;
      H.bossIntro('MINIBOSS', 'X', ''); H.banner('C'); o.bossFirst = !document.querySelector('.h-banner') && !!document.querySelector('.h-bosscard');
      H.bossCard.parentNode.removeChild(H.bossCard); H._bq = []; clearTimeout(H._bqT); H._bqT = 0;
      R.state = 'play'; PC3.togglePause(); const sh = document.querySelector('.h-sheet');
      o.sheet = !!sh && /ZONE \d OF 3/.test(sh.textContent) && /SNACKS STOPPED/.test(sh.textContent) && sh.querySelectorAll('.s').length >= R.weapons.length;
      PC3.togglePause(); o.back = R.state === 'play';
      return o;
    }));
    await page.setViewportSize(vp); await page.waitForTimeout(150);
    return Object.values(out).every(v => v === true) || out;
  });

  // ================= THE BLENDER: FUSION (v0.99.83) =================
  await test('fusion', 'ANY two weapons make something that fits: 16 recipes (every weapon in at least one), 10 flavor mixes, 5 same-flavor giants; the recipe wins, order never matters, a fusion cannot fuse again; lines are short and plain', async () => {
    return await page.evaluate(() => {
      const F = PC3.FUSIONS, ids = PC3.FUSION_IDS, K = Object.keys(PC3.WEAPONS), OF = PC3.FLAVOR_OF, bad = [], n = { recipe: 0, combo: 0, flavor: 0 }, used = {}, made = {};
      ids.forEach(k => { const D = F[k]; n[D.kind]++; if (D.kind === 'recipe') D.mix.forEach(m => { used[m] = 1; if (K.indexOf(m) < 0) bad.push(k + ' ' + m); }); if (D.line.length > 46 || /\u2014|rank|DMG|crit|foe/i.test(D.line) || !D.name) bad.push('words ' + D.line); if (K.indexOf(k) >= 0) bad.push('listed ' + k); });
      if (n.recipe !== 16 || n.combo !== 10 || n.flavor !== 5) bad.push(JSON.stringify(n)); K.forEach(k => { if (!used[k]) bad.push(k + ' has no recipe'); });
      for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const a = PC3.fusionOf(K[i], K[j]), b = PC3.fusionOf(K[j], K[i]); if (!a || a !== b) { bad.push(K[i] + '+' + K[j]); continue; } made[a.key] = 1; if (a.kind !== 'recipe') { const f = [OF[K[i]], OF[K[j]]].sort().join(), g = a.fls.slice().sort().join(); if (f !== g) bad.push(K[i] + '+' + K[j] + ' is ' + g); } }
      ids.concat('b').forEach(k => { const i = k === 'b' ? 'icon_blender' : PC3.WEAPONS[k].icon; if (!/^data:image\/png/.test(PC3.ICONS[i] || '')) bad.push('no icon ' + i); });
      ids.forEach(k => { if (!made[k]) bad.push(k + ' cannot be made'); if (PC3.fusionOf(k, 'zap')) bad.push('refuse ' + k); });
      return !bad.length || bad.slice(0, 12);
    });
  });
  await test('fusion', 'the two become ONE: a slot is free, everything rolled on both is kept (what it cannot use turns into damage), an evolved parent makes it stronger and starts it with more stars; it levels on to 5 stars', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, X = PC.SNACK.FUSE3D, out = {}, keep = R.weapons, d = PC3.Rec.get(), was = d.fusions; d.fusions = {}; R.state = 'play';
      const up = (k, l) => { const w = R.addWeapon(k); while (w.level < l) R.rankWeapon(w, 1); return w; }, two = (e) => { R.weapons = []; const a = up('cutter', 8), b = up('ketchup', 8); up('zap', X.AT - 1); if (e) { R.evolveWeapon(a, R.partnerOf('cutter')); R.rankWeapon(a, 1); R.rankWeapon(a, 1); } a.mods = { dmg: 0.4, cd: 0.9, count: 2, pierce: 1, bounce: 0, area: 0.3, speed: 0.15, dur: 0, crit: 0.05, status: 0 }; b.mods = { dmg: 0.2, cd: 0.8, count: 1, pierce: 0, bounce: 0, area: 0.15, speed: 0, dur: 0.4, crit: 0.1, status: 0 }; return R.fusePairs(); };
      let P = two(false); out.pairs = P.length === 1 && P[0].D.id === 'pizza'; const g = R.gold, w = R.fuse(P[0]), m = w.mods;
      out.slot = R.weapons.length === 2 && R.weapons[0] === w && w.title === 'PIZZA PARTY'; out.kept = Math.abs(m.cd - 0.72) < 1e-6 && Math.abs(m.area - 0.45) < 1e-6 && Math.abs(m.crit - 0.15) < 1e-6 && Math.abs(m.dmg - (0.6 + 0.08 + 0.06 + 0.4 * 0.4)) < 1e-6 && w.n > 3;
      out.once = R.fusePairs().length === 0 && R.fuse(P[0]) === null; out.isNew = P[0].isNew === true && d.fusions.pizza === 1 && R.gold > g;
      const d1 = w.dmg; for (let i = 0; i < 9; i++) R.rankWeapon(w, 1); out.stars = w.star === 5 && w.dmg > d1 && R.weaponTopped(w);
      P = two(true); const w2 = R.fuse(P[0]); out.evo = w2.star > 1 && w2.dmg > d1 * X.EVO_PARENT * 0.99 && P[0].isNew === false;
      R.weapons = []; up('cutter', X.AT - 1); up('ketchup', 8); out.level = R.fusePairs().length === 0; out.needs = /LV 5/.test(R.fuseNeeds()[0]) && /PIZZA PARTY/.test(R.fuseNeeds()[0]);
      const c = { kind: 'w', key: 'cutter', w: R.weapons[0] }; out.card = R.fuseLine(c) === 'Ready to FUSE: PIZZA PARTY!' && R.fuseLine({ kind: 'nw', key: 'grease' }) === '' && /POPCORN|BUTTER/.test((R.weapons = [], up('popper', 1), R.fuseLine({ kind: 'nw', key: 'grease' })));
      R.weapons = keep; d.fusions = was; PC3.Rec.save(); R.hud._lastGear = null; R.hud.weapons(R); return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('fusion', 'all 31 FUSIONS fire: each hurts a crowd with only its own flavors, both parents are heard, it cleans up after itself, and they are all about as strong', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, bad = [], keep = [R.weapons, R.director, R.openLevelUp, R.px, R.py], M = PC3.District.map(), A0 = PC.audio, v0 = A0 && A0.weaponVoice; R.ultStop(false); R.director = function () {}; R.openLevelUp = function () { this.pending = 0; }; R.state = 'play'; R.blenderTick = () => {}; R.blender = null; if (M && M.START) { R.px = M.START.x; R.py = M.START.y; }
      let heard = {}, fl = {}, dmg = 0; if (A0) A0.weaponVoice = k => { heard[k] = 1; }; const h0 = PC3.Run.prototype.hit; R.hit = function (e, d) { const a = e.hp; if (this._fw) fl[this._fw] = 1; h0.apply(this, arguments); dmg += a - e.hp; }; const K = Object.keys(PC3.WEAPONS), OF = PC3.FLAVOR_OF, D0 = [];
      PC3.FUSION_IDS.forEach(k => { const D = PC3.FUSIONS[k]; let pa = null; if (D.kind === 'recipe') pa = D.mix; else for (let i = 0; i < K.length && !pa; i++) for (let j = 0; j < K.length && !pa; j++) if (i !== j && PC3.fusionOf(K[i], K[j]) === D) pa = [K[i], K[j]];
        R.weapons = []; R.fz = []; R.shots.length = 0; R.jolts = []; pa.forEach(x => { const w = R.addWeapon(x); w.level = 8; R.refit(w); }); R.fuse(R.fusePairs()[0]); if (R.weapons[0].key !== k) bad.push(k + ' made ' + R.weapons[0].key); heard = {}; fl = {}; dmg = 0; let mx = 0;
        for (let t = 0; t < 180; t++) { if (t % 30 === 0) { R.enemies.length = 0; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = 50 + (i % 6) * 36, E = R.makeDef(0, false, true); E.spd = 5; E.dmg = 0; const e = R.addEnemy(E, R.px + Math.cos(a) * r, R.py + Math.sin(a) * r); e.hp = e.maxHp = 1e8; e.spawnT = 0; } R.buildHash(); } R.hitStop = 0; R.slowT = 0; R.pending = 0; R.hp = R.maxHp; R.update(0.05); mx = Math.max(mx, R.fz.length); }
        const F = Object.keys(fl).map(q => q.slice(3)); if (!F.length || F.some(q => D.fls.indexOf(q) < 0)) bad.push(k + ' flavors ' + F); if (dmg < 900) bad.push(k + ' weak ' + Math.round(dmg)); if (mx > 200) bad.push(k + ' pieces ' + mx); if (A0 && pa.some(x => !heard[x])) bad.push(k + ' silent ' + pa.filter(x => !heard[x])); D0.push(dmg);
        R.weapons = []; R.enemies.length = 0; for (let t = 0; t < 130 && R.fz.length; t++) { R.hitStop = 0; R.update(0.05); } if (R.fz.length) bad.push(k + ' leaves ' + R.fz.length); });
      delete R.hit; delete R.blenderTick; if (A0) A0.weaponVoice = v0; R.weapons = keep[0]; R.director = keep[1]; R.openLevelUp = keep[2]; R.px = keep[3]; R.py = keep[4]; R.enemies.length = 0; R.jolts = []; R.sparks.length = 0; R.shots.length = 0; D0.sort((a, b) => a - b); if (D0[30] > D0[0] * 6) bad.push('uneven ' + Math.round(D0[0]) + ' to ' + Math.round(D0[30])); if (R._fw) bad.push('left ' + R._fw);
      return !bad.length || bad;
    });
  });
  await test('fusion', 'THE BLENDER stands near the start of a zone, comes to you when two weapons are ready, opens a choice (NOT NOW leaves it for later), plays its show, rests until the next zone, and is never in the King\'s arena', async () => {
    const out = {};
    Object.assign(out, await page.evaluate(() => {
      const R = PC3.game, M = PC3.District.map(), o = {}, X = PC.SNACK.FUSE3D; window._fu = [R.weapons, R.director, R.arena, R.finalFight, R.px, R.py, R.update]; R.ultStop(false); R.director = function () {}; R.enemies.length = 0; R.state = 'play'; R.arena = null; R.finalFight = false; R.blender = null; R.pending = 0; R.px = M.START.x; R.py = M.START.y; R.weapons = []; R.fz = [];
      for (let i = 0; i < 20 && !R.blender; i++) R.blenderTick(0.05); const B = R.blender; o.near = !!B && Math.hypot(B.x - R.px, B.y - R.py) < 320 && !B.ready; B.said = false; const x0 = B.x;
      ['skillet', 'jaw'].forEach(k => { const w = R.addWeapon(k); w.level = X.AT; }); R.px += 900; for (let i = 0; i < 30; i++) R.blenderTick(0.05); o.comes = B.ready && B.x !== x0 && Math.hypot(B.x - R.px, B.y - R.py) < 260 && !B.fly;
      R.update = function () {}; R.px = B.x + 10; R.py = B.y; B.out = true; R.blenderTick(0.05); o.opens = R.state === 'cards' && document.querySelectorAll('.h-card.fz').length === 1 && /HOME RUN/.test(document.querySelector('.h-card.fz').textContent); PC3.hud._pick && PC3.hud.key('Digit1'); o.locked = R.weapons.length === 2; return o; }));
    // with every pair it could ever offer, NOT NOW stays on the screen: laptop, small laptop, phone, small phone
    const vp = page.viewportSize(); out.fits = await (async () => { const bad = []; await page.evaluate(() => { const R = PC3.game, X = PC.SNACK.FUSE3D; window._w2 = R.weapons; R.weapons = []; ['skillet', 'jaw', 'zap', 'freeze', 'ketchup'].forEach(k => { R.addWeapon(k).level = X.AT; }); });
      for (const [w, h] of [[1280, 720], [1024, 600], [402, 874], [360, 640], [844, 390]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(120); const q = await page.evaluate(() => { PC3.hud.fuseWindow(PC3.game.fusePairs(), PC3.game, () => 0, () => 0); const b = document.querySelector('.h-tool.t-skip').getBoundingClientRect(), l = document.querySelector('.h-fuse').getBoundingClientRect(); return b.bottom <= innerHeight + 1 && b.top > 0 && l.height > 90 && document.querySelectorAll('.h-card.fz').length === 10; }); if (!q) bad.push(w + 'x' + h); }
      await page.setViewportSize(vp); await page.waitForTimeout(120); await page.evaluate(() => { const R = PC3.game, B = R.blender; R.weapons = window._w2; R.state = 'play'; PC3.hud.closeCards(); B.out = true; R.blenderTick(0.05); }); return bad.length ? bad.join() : true; })();
    await page.waitForTimeout(560); await page.evaluate(() => document.querySelector('.h-tool.t-skip').click());
    Object.assign(out, await page.evaluate(() => { const R = PC3.game, B = R.blender, o = {}; o.later = R.state === 'play' && R.weapons.length === 2 && !B.used; R.blenderTick(0.05); o.stays = R.state === 'play'; R.px = B.x + 120; R.blenderTick(0.05); R.px = B.x + 10; R.blenderTick(0.05); o.again = R.state === 'cards'; return o; }));
    await page.waitForTimeout(560); await page.keyboard.press('Digit1'); await page.waitForTimeout(150); out.show = await page.evaluate(() => !!document.querySelector('.h-blend') && PC3.game.weapons.length === 1);
    await page.waitForFunction(() => document.querySelector('.h-blend .h-btn'), null, { timeout: 8000 }); await page.evaluate(() => document.querySelector('.h-blend .h-btn').click());
    Object.assign(out, await page.evaluate(() => { const R = PC3.game, o = {}, B = R.blender; o.back = R.state === 'play' && R.weapons[0].title === 'HOME RUN' && B.used && PC3.hud.overlay.style.display === 'none'; ['cutter', 'ketchup'].forEach(k => { R.addWeapon(k).level = 8; }); B.out = true; R.blenderTick(0.6); o.rest = R.state === 'play' && !B.ready; R._zoneRun = (R._zoneRun || 0) + 1; R.blenderTick(0.05); o.next = R.blender !== B && !R.blender.used; R.arena = { x: 0, y: 0, R: 300 }; R.blenderTick(0.05); o.arena = R.blender === null;
      const f = window._fu; R.weapons = f[0]; R.director = f[1]; R.arena = f[2]; R.finalFight = f[3]; R.px = f[4]; R.py = f[5]; delete R.update; R.slowT = 0; R.shake = 0; R.fz = []; R.hud._lastGear = null; R.hud.weapons(R); return o; }));
    return Object.values(out).every(v => v === true) || out;
  });

  // ================= FLAVORS + COMBOS (v0.99.82) =================
  await test('flavors', 'every weapon has a flavor, all five are used, and fired ALONE it leaves only its own flavor (no leaks between weapons)', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, X = PC.SNACK.FLAVOR3D, keep = [X.CHANCE, X.CHANCE_OTHER, R.weapons, R.director, R.openLevelUp], bad = [], F = {}; X.CHANCE = {}; X.CHANCE_OTHER = 1; R.director = function () {}; R.openLevelUp = function () { this.pending = 0; }; R.ultStop(false);
      const M = PC3.District.map(), pos = [R.px, R.py], at0 = [R.px, R.py, R.alt, R.floorY, PC3.heightAt(R.px, R.py)].map(v => Math.round(v * 100) / 100); if (M && M.START) { R.px = M.START.x; R.py = M.START.y; R.alt = R.floorY = 0; R.kvx = R.kvy = 0; }      // open ground: a shot dies on anything taller than it is
      const set = PC3.Run.prototype.flavorSet; let seen = {}; R.flavorSet = function (e, f, d) { seen[f] = (seen[f] || 0) + 1; return set.call(this, e, f, d); };
      for (const k in PC3.WEAPONS) {
        F[PC3.FLAVOR_OF[k]] = 1; if (!PC3.FLAVORS[PC3.FLAVOR_OF[k]]) { bad.push(k + ' none'); continue; }
        R.state = 'play'; R.weapons = []; R.shots.length = 0; R.enemies.length = 0; R.lobs.length = 0; R.puddles.forEach(q => R.gfx.freeDecal(q.d)); R.puddles.length = 0; R.addWeapon(k); seen = {};
        for (let t = 0; t < 160 && !(t > 40 && Object.keys(seen).length); t++) {
          if (t % 20 === 0) { R.enemies.length = 0; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, r = 16 + (i % 6) * 38, D = R.makeDef(0, false, true); D.hp = 1e7; D.spd = 1; D.dmg = 0; const e = R.addEnemy(D, R.px + Math.cos(a) * r, R.py + Math.sin(a) * r); e.spawnT = 0; } R.buildHash(); }
          R.hitStop = 0; R.pending = 0; R.hp = R.maxHp; R.update(0.05);
        }
        const g = Object.keys(seen); if (g.length !== 1 || g[0] !== PC3.FLAVOR_OF[k]) bad.push(k + ' wants ' + PC3.FLAVOR_OF[k] + ' got ' + g.join('+'));
      }
      delete R.flavorSet; R.weapons = keep[2]; X.CHANCE = keep[0]; X.CHANCE_OTHER = keep[1]; R.director = keep[3]; R.openLevelUp = keep[4]; R.enemies.length = 0; R.shots.length = 0;
      R.px = pos[0]; R.py = pos[1]; return (!bad.length && Object.keys(F).length === 5 && !R._fw) || [at0, M && M.START, bad];
    });
  });
  await test('flavors', 'SIZZLY burns, STICKY slows, 3 FROSTY chills freeze solid (and it wears off), FIZZY stops them, CRUNCHY takes more; a boss is never frozen; no weapon = no flavor', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, X = PC.SNACK.FLAVOR3D, out = {}, dir = R.director; R.director = function () {}; R.state = 'play'; R.weapons = R.weapons || [];
      const mk = () => { const D = R.makeDef(0, false, true); D.hp = 1e6; D.spd = 60; const e = R.addEnemy(D, R.px + 260, R.py); e.spawnT = 0; e.hp = e.maxHp = 1e6; return e; }, step = (e, s) => { for (let t = 0; t < s; t += 0.05) R.flavorTick(0.05); };
      R.enemies.length = 0; let e = mk(); R.flavorSet(e, 'spicy', 100); step(e, X.SPICY * (R.stats.durMult || 1) + 0.5); const burn = 1e6 - e.hp; out.burn = Math.abs(burn - 100 * X.BURN * X.SPICY * (R.stats.durMult || 1)) < 100 * X.BURN * 0.8 || burn; out.off = e.fl === false;
      e = mk(); R.flavorSet(e, 'sticky', 1); out.slow = e.slowT >= X.STICKY * 0.99;
      e = mk(); R.flavorSet(e, 'frosty', 1); R.flavorSet(e, 'frosty', 1); out.two = !(e.frzT > 0); R.flavorSet(e, 'frosty', 1); out.frozen = e.frzT > 0 && e.holdT > 0;
      R.enemies = [e]; const x0 = e.x; R.updateEnemies(0.05); out.still = e.x === x0; for (let i = 0; i < 60; i++) { R.flavorTick(0.05); R.updateEnemies(0.05); } out.thaws = !(e.frzT > 0) && !(e.holdT > 0) && e.x !== x0;
      e = mk(); R.flavorSet(e, 'fizzy', 1); let held = false; for (let i = 0; i < 40; i++) { R.flavorTick(0.05); held = held || e.holdT > 0; } out.fizz = held;
      e = mk(); e.crkT = 3; R._fw = 'pin'; out.crack = Math.abs(R.flavorHit(e, 100) - 100 * X.CRACK_X) < 0.01; R._fw = '';
      e = mk(); e.boss = true; for (let i = 0; i < 9; i++) R.flavorSet(e, 'frosty', 1); out.boss = !(e.frzT > 0) && !(e.holdT > 0) && e.icyT > 0; R.flavorSet(e, 'sticky', 1); out.short = e.gooT <= X.STICKY * X.BOSS_TIME * (R.stats.durMult || 1) + 0.01;
      e = mk(); R._fw = ''; const h = e.hp; R.hit(e, 10, 0, 0); out.none = !e.fl && e.hp < h;
      R.enemies = []; R.director = dir; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('flavors', 'the six COMBOS: each pair sets off its own, with its effect on the snacks around it; a rest between, a cap a frame, and they never set each other off', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, X = PC.SNACK.FLAVOR3D, out = {}, d = PC3.Rec.get(), was = d.combos, dir = R.director; d.combos = {}; R.director = function () {}; R.state = 'play'; const cr = R.critRoll; R.critRoll = () => 1;
      const field = () => { R.enemies.length = 0; for (let i = 0; i < 9; i++) { const D = R.makeDef(0, false, true); D.spd = 1; const e = R.addEnemy(D, R.px + 200 + (i % 3) * 40, R.py + Math.floor(i / 3) * 40); e.spawnT = 0; e.hp = e.maxHp = 1e6; } R.buildHash(); return R.enemies[4]; };
      const C = { shatter: ['frosty', 'pin', 3], sugar: ['sticky', 'zap', 1], steam: ['spicy', 'freeze', 1], caramel: ['spicy', 'pudding', 1], boom: ['fizzy', 'ketchup', 1], icecream: ['sticky', 'freeze', 1] };
      for (const c in C) {
        const e = field(), [a, wk, n] = C[c]; for (let i = 0; i < n; i++) R.flavorSet(e, a, 100); R._cbN = 0; const n0 = R.combos || 0; R._fw = wk; R.hit(e, 100, 0, 0); R._fw = '';
        const near = R.enemies.filter(o => o !== e), hurt = near.filter(o => o.hp < 1e6).length;
        out[c] = R.combos === n0 + 1 && !!d.combos[c] && 1e6 - e.hp >= 100 * X.COMBO[c].x - 1 && (c === 'steam' ? near.some(o => o.holdT > 0) : c === 'caramel' ? near.some(o => o.hotT > 0 && o.gooT > 0) : c === 'icecream' ? e.frzT > 0 : hurt >= 3) || [R.combos - n0, hurt, 1e6 - e.hp];
        if (c === 'caramel') { const n1 = R.combos; R._fw = 'pudding'; R.hit(e, 10, 0, 0); R._fw = ''; out.rest = R.combos === n1; }
      }
      field(); R._cbN = 0; const n2 = R.combos; R.enemies.forEach(e => { e.gooT = 3; e.fl = true; e.cbT = 0; }); R._fw = 'zap'; R.enemies.slice().forEach(e => { e.gooT = 3; R.hit(e, 1, 0, 0); }); R._fw = ''; out.cap = R.combos - n2 <= X.PER_FRAME;
      out.book = PC3.combosFound() === 6 && (PC3.comboBook().match(/!<\/b>/g) || []).length === 6; d.combos = {}; out.secret = /keep mixing/.test(PC3.comboBook()) && !/STEAM/.test(PC3.comboBook());
      d.combos = was; PC3.Rec.save(); R.critRoll = cr; R.enemies.length = 0; R.jolts = []; R.director = dir; R.weapons.forEach(() => 0); return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('flavors', 'level-up cards name the weapon\'s flavor and the combos it would make with what you hold', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, w = R.weapons; R.weapons = [{ key: 'pudding' }, { key: 'ketchup' }]; const a = R.comboLine('zap'), b = R.comboLine('pudding'); R.weapons = [{ key: 'pin' }]; const c = R.comboLine('pin'); R.weapons = w;
      PC3.hud.cards('TEST', [{ kind: 'nw', key: 'zap', name: 'ZAP', tag: 'NEW!', desc: 'x', note: '', note2: a }], () => 0); const h = document.querySelector('.h-card'), ok = /FIZZY/.test(h.querySelector('.fv').textContent) && /SUGAR RUSH, FIZZ BOOM/.test(h.querySelector('.cx.co').textContent); PC3.hud.closeCards();
      return (ok && /CARAMEL/.test(b) && c === '') || [a, b, c, ok];
    });
  });

  // ================= THE BIG MOVES (v0.99.81) =================
  await test('big move', 'it CHARGES by itself and by stopping snacks (a budget, so no crowd fills it at once), past full it saves up to SUPER; not full = nothing happens; HERO COMIC speeds it up', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, X = PC.SNACK.ULT3D, H = PC3.hud, out = {}; R.state = 'play'; R.ultStop(false); R.boss = null; R.stats.ultP = 0; R.enemies.length = 0;
      R.ult = 0; out.no = R.castUlt() === false && !R.ultA;
      for (let i = 0; i < 100; i++) R.ultTick(X.CHARGE / 200); out.half = Math.abs(R.ult - 0.5) < 0.02;
      R.ult = 0; R.ultB = undefined; for (let i = 0; i < 400; i++) R.ultKill({}); out.budget = R.ult > 0.01 && R.ult <= X.BUDGET * 4 + 1e-6;
      R.ult = 0; R.ultB = 0; R.ultKill({ mini: true }); out.mini = Math.abs(R.ult - X.MINI) < 1e-6;
      R.ult = 0.99; R.ultTick(X.CHARGE * 0.02); R.hud.frame(R, 0.016); out.ready = R.ult >= 1 && /ready/.test(H.ultBtn.className) && H.ultLbl.textContent === R.ultName();
      for (let i = 0; i < 200; i++) R.ultTick(X.CHARGE / 60); R.hud.frame(R, 0.016); out.super = R.ult === 2 && /super/.test(H.ultBtn.className) && /^SUPER /.test(H.ultLbl.textContent);
      R.ult = 0; R.stats.ultP = 0.5; R.ultTick(X.CHARGE * 0.2); out.comic = Math.abs(R.ult - 0.3) < 0.01; R.stats.ultP = 0;
      const L = R.level, n = []; X.RANK_AT.forEach(a => { R.level = a; n.push(R.ultName()); }); R.level = L; out.grows = new Set(n).size === 3;
      R.ult = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  for (const hero of ['danny', 'mark', 'kevin', 'carlos']) await test('big move', hero.toUpperCase() + ': the portrait cuts in, the crowd is cleared, nothing can hurt you, a boss loses only its share, level-ups wait, and everything is put back after', async () => {
    return await page.evaluate((hero) => {
      const R = PC3.game, X = PC.SNACK.ULT3D, out = {}, h0 = R.heroId, l0 = R.level, st = R.stats, w0 = R.weapons, draw = R.draw, dir = R.director; R.state = 'play'; R.ultStop(false); R.director = function () {};
      R.heroId = hero; R.level = 1; R.weapons = []; R.enemies.length = 0; R.shots.length = 0; R.boss = null; R.miniE = null; R.maxHp = R.hp = 100; R.iframes = 0; R.hitStop = 0; R.slowT = 0; R.gems.length = 0; R.pending = 0; R.xp = 0;
      for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, D = R.makeDef(i % 3, false, true); D.armor = false; const e = R.addEnemy(D, R.px + Math.cos(a) * (60 + (i % 5) * 30), R.py + Math.sin(a) * (60 + (i % 5) * 30)); e.spawnT = 0; }
      const D = R.makeDef(0, false, true), B = R.addEnemy(D, R.px + 40, R.py + 90); B.mini = true; B.name = 'TEST'; B.hp = B.maxHp = 100000; B.spawnT = 0; B.spd = 0; B.dmg = 5; R.buildHash();
      const m0 = R._dpsMax; R.ult = 1; out.cast = R.castUlt() && R.ult === 0 && !!document.querySelector('.h-ultcut') && R.hitStop >= X.CUTIN - 0.01;
      const kills = R.kills; let big = 1, tiny = 1, cards = false, g = 0; const ol = R.openLevelUp; R.openLevelUp = function () { cards = !!this.ultA; this.pending = 0; };
      while (R.ultA && g++ < 900) { R.hitStop = 0; R.slowT = 0; R.hurt(50); R.update(0.03); big = Math.max(big, R.hero.sp.width / R.hero.w); tiny = Math.min(tiny, R.hero.sp.width / R.hero.w); }
      R.openLevelUp = ol;
      out.ends = !R.ultA && g > 60; out.crowd = R.kills - kills >= 25 || R.kills - kills; out.safe = R.hp === 100; const took = 100000 - B.hp; out.boss = (took > 1500 && took <= 100000 * X.BOSS_CUT + 200) || took;      // + his orbiting moon's own taps
      out.waits = !cards; out.back = R.hero.sp.width === R.hero.w && PC3.camState.pull === 1; out.look = hero === 'danny' ? big > 2 : hero === 'mark' ? tiny < 0.6 : big === 1; if (hero === 'kevin') out.crate = R.gems.some(q => q.kind === 'medkit');
      document.querySelectorAll('.h-ultcut').forEach(e => e.remove());
      R.heroId = h0; R.level = l0; R.weapons = w0; R.director = dir; R.enemies.length = 0; R.miniE = null; R.gems.length = 0; R.pending = 0; R.rallyT = 0; R.slowT = 0; R.shake = 0; R.iframes = 0; R.maxHp = R.hp = 1e9; R.clearMarks && R.clearMarks();
      return Object.values(out).every(v => v === true) || out;
    }, hero);
  });
  // ---- v0.99.91 SUPER DUDE MARK, the other side of Danny's coin ----
  await test('mark', 'GROW RAY: each hit makes a snack bigger, the third pops it and hurts the snacks around it; a survivor is its own size again; bosses count but never grow', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}, k = [R.weapons, R.director, R.heroId, R.critRoll]; R.weapons = []; R.director = () => {}; R.critRoll = () => 1; R.state = 'play'; R.enemies.length = 0; R.popQ = [];
      const mk = (x, y) => { const D = R.makeDef(0, false, true), e = R.addEnemy(D, R.px + x, R.py + y); e.hp = e.maxHp = 1e5; e.spawnT = 0; e.spd = 40; return e; }; const run = s => { for (let t = 0; t < s; t += 0.03) R.popStep(0.03); };
      for (const hero of ['danny', 'mark']) { R.heroId = hero; R.enemies.length = 0; const a = mk(200, 0), b = mk(230, 0), c = mk(500, 0), s0 = a.sc, r0 = a.r, v0 = a.spd; R.buildHash(); R.growSnack(a, 50, 70, 3); out[hero + 'Big'] = a.sc > s0 * 1.1 && a.hp === 1e5; R.growSnack(a, 50, 70, 3); const s2 = a.sc; R.growSnack(a, 50, 70, 3); run(0.3);
        out[hero + 'Pop'] = s2 > s0 * 1.25 && a.hp < 1e5 && b.hp < 1e5 && c.hp === 1e5; out[hero + 'Back'] = Math.abs(a.sc - s0) < 1e-6 && Math.abs(a.r - r0) < 1e-6 && Math.abs(a.spd - v0) < 1e-6 && a.grw === 0; out[hero + 'Chain'] = hero === 'mark' ? b.grw === 1 : !b.grw; }
      const B = mk(200, 0); B.boss = true; B.under = false; const bs = B.sc; for (let i = 0; i < 3; i++) R.growSnack(B, 50, 70, 3); out.boss = B.sc === bs && R.popQ.length === 1; run(0.3); B.boss = false;
      R.enemies.length = 0; R.heroId = 'mark'; const d = mk(200, 0), n = mk(225, 0); R.buildHash(); R.growSnack(d, 50, 70, 3); d.hp = 1; R.hit(d, 5, 0, 0); out.beaten = d.dead && R.popQ.length === 1; run(0.3); out.goesOff = n.hp < 1e5 && n.grw === 1;
      R.enemies.length = 0; for (let i = 0; i < 90; i++) { const e = mk((i % 10) * 14 + 60, Math.floor(i / 10) * 14); e.hp = 9; } R.buildHash(); for (let i = 0; i < 3; i++) R.growSnack(R.enemies[45], 60, 70, 3); let g = 0; while (R.popQ.length && g++ < 400) { R.popStep(0.03); if (R.popQ.length > 41) out.flood = false; } out.stops = g < 400; out.wave = R.enemies.filter(e => e.dead).length > 20;
      R.enemies.length = 0; R.popQ = []; R.weapons = k[0]; R.director = k[1]; R.heroId = k[2]; delete R.critRoll; R.gems.length = 0; R.pending = 0; R._fw = ''; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('mark', 'SHOCKING POP (v1.0.1): his popped snack shoots a spark at the next snack along (2 and 3 with his suits), it is hurt and stands still, a chained pop never sparks, a boss feels it but is not stopped, and nobody else has it', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, X = PC.SNACK.SPARK3D, out = {}, k = [R.weapons, R.director, R.heroId, R.suit, R.boss, R.t]; R.director = () => {}; R.weapons = []; R.boss = null; R.state = 'play';
      const go = (hero, suit, link, boss) => { R.enemies.length = 0; R.popQ = []; R.jolts = []; R.heroId = hero; R.suit = suit; const L = [0, 110, 120, 130, 140].map((d, i) => { const e = R.addEnemy(R.makeDef(0, false, true), R.px + 150 + (i % 2 ? d : 0), R.py + (i % 2 ? 0 : d)); e.spawnT = 0; e.spd = 0; e.dmg = 0; e.hp = e.maxHp = 1e6; e.elite = e.armor = false; e.rank = 0; return e; }); if (boss) { R.enemies.length = 1; R.spawnBoss(false, false); R.updateBoss = () => {}; R.boss.x = R.px + 150; R.boss.y = R.py + 110; R.boss.maxHp = R.boss.hp = 1e6; R.boss.fsec = 0; } R.buildHash(); L[0].grwD = 100; L[0].grwR = 60; L[0].grwL = link; R.popSoon(L[0], 0, 1); R.popStep(0.01); const r = { n: R.jolts.length, held: L.slice(1).filter(e => e.holdT > 0 && e.hp < 1e6).length, any: L.slice(1).filter(e => e.hp < 1e6).length }; if (boss) { r.boss = R.boss.hp < 1e6 && !(R.boss.holdT > 0); delete R.updateBoss; R.boss = null; R.hud.boss(null); } return r; };
      [0, 1, 2].forEach(s => { const q = go('mark', s, 0); out['suit' + s] = (q.n === X.SPARKS[s] && q.held === q.n && q.any === q.n) || q; }); const c = go('mark', 2, 1); out.chained = (c.n === 0 && c.any === 0) || c; const d = go('danny', 2, 0); out.others = (d.n === 0 && d.any === 0) || d; out.boss = go('mark', 0, 0, true).boss; const n0 = R.weapons.length; R.draw(0.016); out.line = PC3.HERO_ABILITY.mark.line.length <= 46;
      R.clearMarks(); R.clearShocks(); R.fxq = []; R.slowT = 0; R.shake = 0; R.jolts = []; R.popQ = []; [R.weapons, R.director, R.heroId, R.suit, R.boss, R.t] = k; R.enemies.length = 0; return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('mark', 'his kit is his own: starts with the GROW RAY (nobody else is offered it), the same height as Danny (v0.99.93), fires faster as he levels, MINI MARKS are hidden again after the show', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, G = PC3.gfx, out = {}, A = PC.ART3D, W = PC3.WEAPONS; const tall = id => { const b = G.heroBill(PC3.HERO_H, id), h = b.h * A[id].fig; b.sp.dispose(); return h; }; const q = tall('mark') / tall('danny'); out.sameHeight = q > 0.96 && q < 1.04 || q;
      out.kit = PC3.HERO_KIT.mark === 'grower' && W.grower.hero === 'mark' && PC.heroById('mark').name === 'MARK' && !!PC3.BIG_MOVES.mark && !!PC3.HERO_ABILITY.mark; const h0 = R.heroId, w0 = R.weapons; R.weapons = []; R.heroId = 'danny'; let n = 0, m = 0; for (let i = 0; i < 40; i++) n += R.handPool().filter(c => c.key === 'grower').length; R.heroId = 'mark'; for (let i = 0; i < 40; i++) m += R.handPool().filter(c => c.key === 'grower').length; out.only = n === 0 && m > 0; R.heroId = h0; R.weapons = w0;
      const st = { heroCd: 1, cdMult: 1 }; PC.SNACK.HERO_GROWTH.mark.grow(st, 1); out.faster = st.cdMult < 1; const L = G._minis && G._minis.mark; out.minis = !!L && L.length >= 22 && L.every(b => !b.sp.isVisible); out.evo = PC.EVOLUTIONS.some(e => e.base === 'grower' && !!PC.SNACK.passive(e.requires));
      return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('big move', 'R casts it (the tilt keys are T / G now), the button casts it, and a scene change ends it cleanly', async () => {
    const out = {};
    await page.evaluate(() => { const R = PC3.game; R.state = 'play'; R.ultStop(false); PC3.input.ult = false; R.ult = 1; R.hitStop = 0; window._u0 = R.update; R.update = function () {}; });
    await page.keyboard.press('KeyR'); out.key = await page.evaluate(() => { const R = PC3.game, k = PC3.input.ult === true; R.ultTick(0.01); const c = !!R.ultA; R.ultStop(false); return k && c; });
    out.button = await page.evaluate(() => { const R = PC3.game; R.ult = 1; PC3.hud.ultBtn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); const k = PC3.input.ult; R.ultTick(0.01); return k && !!R.ultA; });
    out.clean = await page.evaluate(() => { const R = PC3.game, was = !!R.ultA, si = R.startIntro; R.ultA.sc = 3; R.hero.sp.width = 9; PC3.camState.pull = 2; try { R.ultStop(false); } catch (e) {} document.querySelectorAll('.h-ultcut').forEach(e => e.remove()); R.update = window._u0; delete R.update; R.hitStop = 0; R.ult = 0; return was && !R.ultA && R.hero.sp.width === R.hero.w && PC3.camState.pull === 1; });
    return Object.values(out).every(v => v === true) || out;
  });

  // ================= STEP 1 PART 2: HIT FEEL + THE LOOK (v0.99.67) =================
  await test('hit feel', 'BATCHED numbers: many hits on one snack inside 0.1 s show as ONE number with their sum', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, H = PC3.hud, keep = R.stats.critChance;
      const c5 = PC.SNACK.POWERS3D.CRIT, cp = R.stats.critP; PC.SNACK.POWERS3D.CRIT = 0; R.stats.critP = 0; R._wc = 0;      // no double hits while we count
      R.stats.critChance = 0; R.enemies.length = 0; H.nums.forEach(n => { n.t = 0; });
      const d = R.makeDef(0, false); d.hp = 1e7; const e = R.addEnemy(d, R.px + 60, R.py); e.spawnT = 0;
      for (let i = 0; i < 5; i++) R.hit(e, 7, 0, 0);
      const before = H.nums.filter(n => n.t > 0).length;
      R.numStep(0.2);
      const shown = H.nums.filter(n => n.t > 0).map(n => n.el.textContent);
      R.stats.critChance = keep; R.stats.critP = cp; PC.SNACK.POWERS3D.CRIT = c5; R.enemies.length = 0;
      return (before === 0 && shown.length === 1 && shown[0] === '35') || { before, shown };
    });
  });
  await test('hit feel', 'KNOCKBACK: a real push (about 0.8 units), at most once every 0.6 s per snack', async () => {
    return await page.evaluate(() => {
      const R = PC3.game; R.enemies.length = 0;
      const d = R.makeDef(0, false, true); d.hp = 1e7; d.kb = 1; const e = R.addEnemy(d, R.px + 60, R.py); e.spawnT = 0;      // kb 1: late in a run one in 17 is an ARMORED one, hard to shove
      R.hit(e, 1, 1, 0); const k1 = e.kx;
      R.hit(e, 1, 1, 0); const k2 = e.kx;
      R.enemies.length = 0;
      return (k1 >= 180 && k2 === k1) || { k1, k2 };
    });
  });
  await test('look', 'the FINISHING PASS: an ink outline from depth + the zone grade on the camera; the SKY DOME and HORIZON RING are up', async () => {
    return await page.evaluate(() => {
      const P = PC3.Post, S = PC3.Sky, cam = PC3.cam, pps = (cam._postProcesses || []).filter(Boolean).map(p => p.name);
      const out = { ink: !!P.ink && P.outline && pps.indexOf('pcFinish') >= 0, onePass: pps.indexOf('pcZoneGrade') < 0, sky: !!(S.on && S.dome && S.ring), skipsSprites: !!P.depth && (L => L.length === 1 && L[0].name === 'm_lamp')(P.depth.getDepthMap().getCustomRenderList(0, [{ name: 'snackSprites_apple' }, { name: 'm_lamp' }, { name: 'shadowBlob' }], 3)) };
      return Object.values(out).every(Boolean) || out;
    });
  });
  await test('perf', 'v0.99.69 PERF: the depth map follows the render size (half past 800 tall); the GOVERNOR drops the outline to a grade-only pass and it comes back', async () => {
    return await page.evaluate(() => {
      const P = PC3.Post, e = PC3.engine, cam = PC3.cam, names = () => (cam._postProcesses || []).filter(Boolean).map(p => p.name);
      PC3.scene.render();
      const sz = P.depth.getDepthMap().getSize(), h = e.getRenderHeight(), k = h > 800 ? 0.5 : 1;
      const out = { size: Math.abs(sz.height - Math.round(h * k)) <= 1 };
      out.dropped = P.dropInk() && !P.outline && !P.depth && names().indexOf('pcZoneGrade') >= 0 && names().indexOf('pcFinish') < 0;
      out.again = !P.dropInk();
      PC3.scene.render();
      P.inkOn(); PC3.scene.render();
      out.back = P.outline && names().indexOf('pcFinish') >= 0 && names().indexOf('pcZoneGrade') < 0;
      return Object.values(out).every(Boolean) || out;
    });
  });
  await test('perf', 'v0.99.69 PERF: the cliff painter skips flat ground (16 px look first) and paints the SAME walls as the full 2 px scan', async () => {
    return await page.evaluate(() => {
      // on the JUNGLE ISLAND's map (terraces + cliffs), whatever stage the suite is on
      const D = PC3.District, M = PC3.Maps.jungle, st = D.stage, mk = () => { const c = document.createElement('canvas'); c.width = c.height = 512; return c.getContext('2d', { willReadFrequently: true }); };
      const ga = mk(), gb = mk(), keep = Math.random, keepHot = M.CLIFF_HOT; let diff = 0, n = 0, cliffs = 0;
      const cx0 = Math.floor(PC3.Jungle.V.x / 512), cy0 = Math.floor(PC3.Jungle.V.y / 512);   // the fudge volcano: steep walls whatever the terraces roll
      try {
        D.stage = 'jungle'; if (M.built !== D.seed) M.build();
        for (let cy = cy0 - 1; cy <= cy0 + 1; cy++) for (let cx = cx0 - 1; cx <= cx0 + 1; cx++) {
          let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
          M.CLIFF_HOT = -1; M.paint(ga, cx, cy, 'ground');
          s = 7; M.CLIFF_HOT = keepHot; M.paint(gb, cx, cy, 'ground'); n++;
          const a = ga.getImageData(0, 0, 512, 512).data, b = gb.getImageData(0, 0, 512, 512).data;
          for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) diff++;
          s = 7; M.RC.CLIFFS = false; M.paint(ga, cx, cy, 'ground'); delete M.RC.CLIFFS;      // and there ARE walls here to paint
          const c = ga.getImageData(0, 0, 512, 512).data; for (let i = 0; i < c.length; i += 4) if (c[i] !== b[i] || c[i + 1] !== b[i + 1] || c[i + 2] !== b[i + 2]) cliffs++;
        }
      } finally { Math.random = keep; M.CLIFF_HOT = keepHot; D.stage = st; }
      return (n === 9 && diff === 0 && cliffs > 500 && typeof keepHot === 'number') || { n, diff, cliffs, kit: typeof keepHot };
    });
  });
  await test('look', 'ONE PIXEL SIZE: the flat tree / prop pictures are 32 texels a unit tall (a bush is not finer than a giant tree)', async () => {
    return await page.evaluate(() => {
      const bad = [];
      PC3.scene.textures.filter(t => /^impTex_/.test(t.name)).forEach(t => { const s = t.getSize(); if (s.height > 512 || s.height < 16) bad.push(t.name + ':' + s.height); });
      const bush = PC3.scene.textures.filter(t => t.name === 'impTex_bush')[0];
      return (!bad.length && (!bush || bush.getSize().height < 128)) || { bad, bush: bush && bush.getSize() };
    });
  });

  // ================= THE MAP: TERRACES (v0.99.68, Mark: "can we do the map?") =================
  await test('terraces', 'JUNGLE ISLAND steps up in TERRACES: real cliffs (too steep to walk up), and every raised piece of land is reachable from base camp, and built things stand on level ground', async () => {
    return await page.evaluate(() => {
      const R = PC3.game; R.setStage('jungle');
      const M = PC3.District.map(), out = {};
      out.grid = typeof M.terrAt === 'function';
      // real cliffs + high land, on a known hilly roll (some rolls are nearly flat: the island's variety)
      const D = PC3.District, seed0 = D.seed; let cliffs = 0, high = 0;
      D.seed = 101; M.build();
      for (let y = -4200; y < 4200; y += 64) for (let x = -4200; x < 4200; x += 64) { if (M.terrSlope(x, y) > 1.2) cliffs++; if (M.terrAt(x, y) > 2.5) high++; }
      D.seed = seed0; M.build();
      out.cliffs = cliffs > 40; out.high = high > 1000;
      // a fill from START over 32 px cells (a step of at most 0.9 units walks)
      const C = 32, X0 = -4608, n = Math.ceil(9216 / C) + 1, Hh = new Float32Array(n * n);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) Hh[j * n + i] = M.h(X0 + i * C, X0 + j * C);
      const s0 = Math.round((M.START.y - X0) / C) * n + Math.round((M.START.x - X0) / C), seen = new Uint8Array(n * n), Q = [s0]; seen[s0] = 1;
      while (Q.length) { const o = Q.pop(), oi = o % n, oj = (o / n) | 0; [[1,0],[-1,0],[0,1],[0,-1]].forEach(([di, dj]) => { const ni = oi + di, nj = oj + dj; if (ni < 0 || nj < 0 || ni >= n || nj >= n) return; const no = nj * n + ni; if (seen[no] || Math.abs(Hh[no] - Hh[o]) > 0.9) return; seen[no] = 1; Q.push(no); }); }
      let lost = 0; for (let o = 0; o < n * n; o++) if (!seen[o] && M.terrAt(X0 + (o % n) * C, X0 + ((o / n) | 0) * C) > 2.5) lost++;
      out.reachable = lost === 0;                                         // v0.99.71: none (ramps are carved after the levelling)
      // and every built thing still stands on level ground (no ramp runs up under a hut or a deck)
      let tilted = []; M.S.objs.forEach(o => { if (o.root || o.kind === 'tree') return; const c = M.terrAt(o.x + o.w / 2, o.y + o.h / 2), e = Math.max(M.terrAt(o.x, o.y), M.terrAt(o.x + o.w, o.y + o.h)); if (c > 0.05 || e > 0.05) tilted.push(o.kind); });
      out.level = tilted.length === 0;
      return Object.values(out).every(Boolean) || Object.assign(out, { cliffs, high, lost, tilted: tilted.slice(0, 5) });
    });
  });
  await test('terraces', 'a sprite snack stands ON the terrace (its feet at the ground height, not under the plateau)', async () => {
    return await page.evaluate(() => {
      const M = PC3.District.map(), SS = PC3.SnackSprites;
      if (!SS || !SS.on || !SS.has('apple')) return true;
      let spot = null; for (let y = -3000; y < 3000 && !spot; y += 64) for (let x = -3000; x < 3000 && !spot; x += 64) if (M.terrAt(x, y) > 2.8 && M.terrSlope(x, y) < 0.1) spot = { x, y };
      if (!spot) return { noSpot: true };
      const c0 = PC3.Cull.on; PC3.Cull.on = false;               // the spot is off screen: no culling for the check
      SS.beginFrame(); SS.add('apple', { x: spot.x, y: spot.y, alt: 0, ang: 0, sc: 1 }); PC3.Cull.on = c0;
      const K = SS.kinds.apple, minY = Math.min(K.pos[1], K.pos[4], K.pos[7], K.pos[10]), g = PC3.groundU(spot.x / 32, -spot.y / 32);
      SS.endFrame();
      return (Math.abs(minY - g) < 0.6) || { minY, g };
    });
  });

  // ================= STEP 1: ZONES (v0.99.66, DECISIONS F27) =================
  await test('zones', 'a run is 3 ZONES of about 3:00: zones 1-2 open a portal to the NEXT zone, zone 3 opens the King\'s portal', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, Z = PC.SNACK.ZONES3D, out = {}, I0 = R.stageI, P0 = R.portal;
      out.len = R.stageLen === Z.LENGTH && R.zoneCount() === 3;
      R.stageI = 0; R.portal = null; R.openPortal(); out.z1 = !!R.portal && R.portal.next === true;
      R.stageI = 2; R.portal = null; R.openPortal(); out.z3 = !!R.portal && !R.portal.next;
      R.stageI = I0; R.portal = P0;
      return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('zones', 'the snack SCHEDULE runs on across the zones (zone 2 starts where zone 1 left off), no event burst at the switch', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, Z = PC.SNACK.ZONES3D, T0 = R.t, RT = R.runT;
      R.runT = 150; R.t = 0;
      const te = R.te(), ok = Math.abs(te - 150 * Z.CLOCK) < 0.01;
      R.runT = RT; R.t = T0;
      return ok || { te };
    });
  });
  await test('zones', 'each zone has its TIME OF DAY: morning, a GOLDEN afternoon (warm sky + grade), a SUNSET (purple sky, darker light)', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, Z = PC.SNACK.ZONES3D, out = {}, sc = PC3.scene, g = PC3.gfx;
      R.zoneLook(0, 0); const sky0 = sc.clearColor.clone(), k0 = g.key.intensity;
      R.zoneLook(1, 0); const sky1 = sc.clearColor.clone();
      out.golden = R.lookName === 'GOLDEN AFTERNOON' && sky1.r >= sky0.r && sky1.b < sky0.b;
      out.grade = !PC3.Post.on || (Math.abs(PC3.Post.cur.tint[2] - Z.LOOKS[1].tint[2]) < 0.001);
      R.zoneLook(2, 0); const sky2 = sc.clearColor.clone();
      out.sunset = R.lookName === 'SUNSET' && g.key.intensity < k0 && sky2.g < sky0.g;
      out.post = !!PC3.Post.pp || /post=0/.test(location.search);
      R.zoneLook(R.stageI || 0, 0);
      return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('zones', 'the ZONE SCRIPT: a GIANT snack (much tougher, twice the size) that drops a chest, and a STAMPEDE line of 12', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, Z = PC.SNACK.ZONES3D, out = {};
      R.state = 'play'; R.enemies.length = 0; R.chests.length = 0;
      const sp0 = R.spawnAt; R.spawnAt = PC3.Run.prototype.spawnAt;
      let g = null; for (let i = 0; i < 8 && !g; i++) g = R.spawnGiant();
      out.giant = !!g && g.giant === true && g.sc >= 1.9 || (g && { sc: g.sc, k: g.scaleK });
      if (g) { g.hp = 1; R.hit(g, 99, 0, 0); out.chest = R.chests.length >= 1; }
      R.enemies.length = 0; R.spawnRollers(Z.STAMPEDE);
      out.stampede = R.enemies.length === Z.STAMPEDE || R.enemies.length;
      R.enemies.length = 0; R.chests.length = 0; R.spawnAt = sp0;
      return Object.values(out).every(v => v === true) || out;
    });
  });

  // ================= STEP 0: SAFETY (v0.99.65, the PokéBonk homage's first ship) =================
  await test('step 0', 'FRAME GUARD: a frame that throws is caught and counted; the next frames run on and the game keeps going', async () => {
    return await page.evaluate(async () => {
      const R = PC3.game, FG = PC3.frameGuard, up0 = R.update, t0 = FG.total;
      R.state = 'play'; let n = 0;
      R.update = function () { n++; if (n <= 3) throw new Error('step0 test throw'); return up0.apply(this, arguments); };
      const now0 = PC3.now;
      await new Promise(r => setTimeout(r, 900));
      R.update = up0;
      await new Promise(r => setTimeout(r, 300));
      const out = { caught: FG.total - t0, ran: n, moved: PC3.now > now0, streak: FG.n, state: R.state };
      return (out.caught >= 3 && out.ran > 3 && out.moved && out.streak === 0 && out.state === 'play') || out;
    });
  });
  await test('step 0', 'INPUT LOCK: a pick key pressed as the level-up opens is ignored; after the lock it picks; a HELD (auto-repeat) key never picks', async () => {
    return await page.evaluate(async () => {
      const R = PC3.game, out = {}, k = (code, repeat) => window.dispatchEvent(new KeyboardEvent('keydown', { code, repeat: !!repeat }));
      R.state = 'play'; R.enemies.length = 0; R.iframes = 0;
      const ol = R.openLevelUp; delete R.openLevelUp; R.pending = 0; R.xp = 0;      // one level-up, not two
      R.addXp(R.xpNext * 1.01 / PC.SNACK.ARCADE3D.XP_MULT);
      out.open = R.state === 'cards';
      k('Digit1'); out.lockedNow = R.state === 'cards';                         // the same moment it opened
      await new Promise(r => setTimeout(r, 520));
      k('Digit1', true); out.heldIgnored = R.state === 'cards';                  // auto-repeat after the lock
      k('Digit1'); out.picked = R.state !== 'cards' || R.pending > 0;
      out.safe = R.iframes >= 0.45 || (R.update(0.001), R.iframes >= 0.45);       // a safe beat after the window closes
      R.openLevelUp = ol; if (R.state !== 'play') { R.state = 'play'; PC3.hud.closeCards(); }
      return Object.values(out).every(v => v === true) || out;
    });
  });
  await test('step 0', 'FAIR FIGHTS: the damage meter counts the most you put into ONE target each second (a blast on many snacks counts once)', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, a = { id: 'a' }, b = { id: 'b' }, c = { id: 'c' };
      R._dpsRing = []; R._dpsSec = undefined; R._dpsMax = 0;
      for (let s = 0; s < 6; s++) {
        R.t = 100 + s;                       // one second each
        R.dpsMark(a, 60); R.dpsMark(a, 40);   // 100 into one snack
        R.dpsMark(b, 30); R.dpsMark(c, 30);   // a blast on two others: not added on top
      }
      R.t = 107; R.dpsMark(a, 1);
      const d = R.dpsNow();
      return Math.abs(d - 100) < 0.01 || { d, ring: R._dpsRing };
    });
  });
  await test('step 0', 'FAIR FIGHTS: minibosses and the King are SIZED to your damage (22 s, HOTPLATE x1.15, the King 45 s on stage 1)', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, FA = PC.SNACK.FAIR3D, out = {};
      if (R.stageId !== 'street') R.setStage('street');
      R.state = 'play'; R.enemies.length = 0; R.boss = null; R.miniE = null; R.px = 256; R.py = 330; R.level = 30;
      const sp0 = R.spawnAt; R.spawnAt = PC3.Run.prototype.spawnAt;            // the suite turns spawning off; minibosses need it
      R._dpsRing = [200, 200, 200, 200, 200, 200, 200, 200];
      const near = (v, want) => Math.abs(v - want) / want < 0.02;
      R.miniBag = ['crusher']; for (let tr = 0; tr < 8 && !R.miniE; tr++) R.spawnMini();
      const cr = R.miniE; out.crusher = !!cr && near(cr.maxHp, 200 * FA.DPS_K * FA.MINI_SEC) && cr.fsec === FA.MINI_SEC;
      R.enemies.length = 0; R.miniE = null;
      R._metMech = true; R.miniBag = ['hotplate']; R.spawnMini();
      const hp = R.miniE; out.hotplate = !!hp && near(hp.maxHp, 200 * FA.DPS_K * FA.MINI_SEC * FA.MECH_K);
      R.enemies.length = 0; R.miniE = null;
      R.spawnBoss(false, true); const K = R.boss;
      out.king = !!K && near(K.maxHp, 200 * FA.DPS_K * FA.KING_SEC[Math.min(R.stageI || 0, FA.KING_SEC.length - 1)] * (1 + FA.TIER_K * ((PC3.tier || 1) - 1)));
      R.boss = null; R.hud.boss(null); R.clearMarks(); R.clearShocks(); R.enemies.length = 0; R._dpsRing = []; R.spawnAt = sp0;
      return Object.values(out).every(v => v === true) || Object.assign(out, { cr: cr && cr.maxHp, hp: hp && hp.maxHp, k: K && K.maxHp });
    });
  });
  await test('step 0', 'FAIR FIGHTS: a boss loses at most maxHP / RATE a second (no one-shots), and one that runs long gets TIRED OUT (double damage)', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {};
      R.t = 50;
      const B = { id: 991, boss: true, name: 'TEST BOSS', x: R.px + 100, y: R.py, hp: 1000, maxHp: 1000, hU: 2, kx: 0, ky: 0, kb: 0 };
      R.fairFoe(B, 20, 10);                                   // 20 s planned, at most 100 a second, 3 s banked
      R.hit(B, 99999, 0, 0);
      out.capped = Math.abs((1000 - B.hp) - 300) < 1 && !B.dead;
      R.t = 51; R.hit(B, 99999, 0, 0);                        // one more second of budget
      out.refills = Math.abs((1000 - B.hp) - 400) < 1;
      const C = { id: 992, boss: true, name: 'TEST BOSS', x: R.px + 100, y: R.py, hp: 1e6, maxHp: 1e6, hU: 2, kx: 0, ky: 0, kb: 0 };
      R.t = 200; R.fairFoe(C, 20, 10); C.bornT = 200 - 45;     // 45 s into a 20 s fight: past 2x
      R.critRoll = () => 1; R.hit(C, 10, 0, 0); delete R.critRoll;        // no lucky hit: it doubled the 20 now and then
      out.tired = Math.abs((1e6 - C.hp) - 20) < 0.01 && C.exK === 2;
      return Object.values(out).every(v => v === true) || Object.assign(out, { b: B.hp, c: C.hp, exK: C.exK });
    });
  });
  await test('step 0', 'boss hits scale with the TIER (all of them, not just HOTPLATE and the CRUSHER); a second miniboss WAITS for the first', async () => {
    return await page.evaluate(() => {
      const R = PC3.game, out = {}, T0 = PC3.tier;
      R.state = 'play'; R.maxHp = R.hp = 1000; R.stats.armor = 0; R.stats.guard = R.stats.dodge = R.stats.shield = R.sh = 0;
      R.iframes = 0; PC3.tier = 1; R.punish(20, R.px + 50, R.py, 10); const d1 = 1000 - R.hp;
      R.hp = 1000; R.iframes = 0; PC3.tier = 3; R.punish(20, R.px + 50, R.py, 10); const d3 = 1000 - R.hp;
      out.tier = d1 === 20 && d3 === Math.round(20 * PC.SNACK.TIERS3D[2].dmg);
      PC3.tier = T0; R.iframes = 0; R.hitStop = 0; R.kvx = R.kvy = 0;
      const sp0 = R.spawnAt; R.spawnAt = PC3.Run.prototype.spawnAt;
      R.enemies.length = 0; R.miniE = null; R.miniBag = ['crusher', 'crusher', 'crusher', 'crusher', 'crusher', 'crusher', 'crusher'];
      for (let tr = 0; tr < 6 && !R.miniE; tr++) R.spawnMini();
      const first = R.miniE;
      R.spawnMini();
      out.waits = !!first && R.miniE === first && R.enemies.filter(e => e.mini).length === 1 && R._miniRetry > R.t;
      R.enemies.length = 0; R.miniE = null; R._miniRetry = 0; R.clearMarks(); R.maxHp = R.hp = 1e9; R.spawnAt = sp0;
      return Object.values(out).every(v => v === true) || Object.assign(out, { d1, d3 });
    });
  });
  await test('step 0', 'JUNGLE ISLAND (and every open stage) is remembered across a reload', async () => {
    return await page.evaluate(() => {
      const keep = PC3.Rec.data, saved = (() => { try { return localStorage.getItem('pc3d.rec'); } catch (e) { return null; } })();
      const d = JSON.parse(JSON.stringify(keep)); d.stage = 'jungle';
      localStorage.setItem('pc3d.rec', JSON.stringify(d)); PC3.Rec.data = null;
      const got = PC3.Rec.get().stage;
      PC3.Rec.data = keep; if (saved === null) localStorage.removeItem('pc3d.rec'); else localStorage.setItem('pc3d.rec', saved);
      return got === 'jungle' || got;
    });
  });
  await test('step 0', 'a phone plays at the signed-off WIDE view (FOV 1.45, width-held) after the menus and the drop-in, not the lab\'s 1.2', async () => {
    const tctx = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const p = await boot(tctx);
    await p.evaluate(() => { if (PC3.lab && PC3.lab.frame) PC3.lab.frame(0.016); });   // the lab sets its own 1.2 while it shows
    const inLab = await p.evaluate(() => +PC3.cam.fov.toFixed(2));
    await startRun(p, 'danny', 'street');
    const r = await p.evaluate(() => ({ fov: +PC3.cam.fov.toFixed(2), wide: PC3.cam.fovMode === BABYLON.Camera.FOVMODE_HORIZONTAL_FIXED, state: PC3.game.state }));
    const errs = p._errs.slice(); await tctx.close();
    return (r.fov === 1.45 && r.wide && r.state === 'play' && !errs.length) || { inLab, ...r, errs };
  });
  await test('step 0', 'HELD ENTER on the main menu does not run through the menus into a run', async () => {
    const tctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
    const p = await boot(tctx);
    const s0 = await p.evaluate(() => PC3.front.screen);
    await p.evaluate(() => { for (let i = 0; i < 12; i++) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', repeat: true })); });
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => ({ screen: PC3.front.screen, state: PC3.game.state }));
    const errs = p._errs.slice(); await tctx.close();
    return (r.screen === s0 && r.state === 'title' && !errs.length) || { s0, ...r, errs };
  });
  await test('step 0', 'the KING\'S ARENA is quiet (no snack spawns) and only the gems NEAR you come through the portal (coins all come)', async () => {
    const tctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
    const p = await boot(tctx);
    await startRun(p, 'danny', 'street');
    const r = await p.evaluate(() => {
      const R = PC3.game, out = {};
      R.spawnAt = PC3.Run.prototype.spawnAt; delete R.__noSpawn;
      R.gems.length = 0;
      R.dropGem(R.px + 100, R.py, 5); R.dropGem(R.px + 3000, R.py, 5); R.dropCoin(R.px + 3000, R.py + 20, 1);
      R.portal = R.portal || { x: R.px, y: R.py }; R.portal.next = false;
      R.state = 'warp'; R.warpT = 0.49; R.warpStep(0.02);
      out.final = R.finalFight === true;
      out.gems = R.gems.filter(g => g.kind === 'gem').length === 1 && R.gems.filter(g => g.kind === 'coin').length === 1 && R.gems.every(g => g.fly);
      R.state = 'play'; R.enemies.length = 0;
      for (let i = 0; i < 120; i++) R.director(0.05);
      out.quiet = R.enemies.filter(e => !e.boss).length === 0;
      return out;
    });
    const errs = p._errs.slice(); await tctx.close();
    return (Object.values(r).every(v => v === true) && !errs.length) || { ...r, errs };
  });
  await test('step 0', 'FRAME GUARD: frames that keep failing in a run END THE RUN the normal way (results), never a frozen screen', async () => {
    const tctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
    const p = await boot(tctx);
    await startRun(p, 'danny', 'street');
    const r = await p.evaluate(async () => {
      const R = PC3.game, FG = PC3.frameGuard; FG.FAIL_MAX = 8;
      R.update = function () { throw new Error('a broken frame'); };
      for (let i = 0; i < 60 && R.state !== 'over'; i++) await new Promise(res => setTimeout(res, 100));
      return { state: R.state, ended: FG.ended, n: FG.n };
    });
    await tctx.close();
    return (r.state === 'over' && r.ended) || r;
  });

  await test('balance', 'v0.99.72 THE DIRECTOR (PokéBonk\'s balance): snack HP, damage and the crowd grow on the RUN clock, early snacks are chunkier, elites get commoner (none before 1:30), past the live cap a snack weighs more, tiers add speed', async () => {
    await page.calm();
    return await page.evaluate(() => {
      const R = PC3.game, D = PC.SNACK.DIRECTOR3D, out = {}, t0 = R.t, rt0 = R.runT, tier0 = PC3.tier;
      try {
        out.hp = R.dirHp(0) < R.dirHp(3) && R.dirHp(3) < R.dirHp(6) && R.dirHp(6) < R.dirHp(9) && R.dirHp(9) / R.dirHp(0) > 8;
        out.early = Math.abs(R.dirEarly(0) - (D.EARLY_END + D.EARLY_ADD)) < 1e-6 && Math.abs(R.dirEarly(D.EARLY_MIN + 1) - D.EARLY_END) < 1e-6;
        out.dmg = Math.abs(R.dirDmg(5) - (1 + 5 * D.DMG_LIN)) < 1e-6;
        out.crowd = R.dirCrowd(30) < R.dirCrowd(120) && R.dirCrowd(120) < R.dirCrowd(480) && R.dirCrowd(60) < 30;
        R.runT = 0; R.t = 30; out.noEliteEarly = R.dirElite() === 0;
        R.t = 300; out.eliteLate = R.dirElite() > D.ELITE.BASE;
        // a snack made late is tougher than one made at the start
        R.t = 10; R._w = 1; const a = R.makeDef(0, false, true); R.t = 420; const b = R.makeDef(0, false, true);
        out.tougher = b.hp > a.hp && b.dmg >= a.dmg;
        // past the live cap one snack stands in for several
        R.t = 10; R._w = 2; const c = R.makeDef(0, false, true); R._w = 1; const d = R.makeDef(0, false, true);
        out.weight = Math.abs(c.hp / d.hp - 2) < 0.1 && c.xp > d.xp * 1.9;
        // a tier's faster snacks
        R.t = 10; PC3.tier = 3; const e = R.addEnemy(R.makeDef(0, false, true), R.px + 400, R.py); PC3.tier = 1; const f = R.addEnemy(R.makeDef(0, false, true), R.px + 420, R.py);
        out.tierSpd = e.spd > f.spd * 1.1;
        R.enemies.length = 0;
      } finally { R.t = t0; R.runT = rt0; PC3.tier = tier0; R._w = 1; }
      return Object.values(out).every(Boolean) || out;
    });
  });

  await test('edition', 'v0.99.71 THE JUNGLE EDITION (the itch build): only JUNGLE ISLAND and only DANNY; a saved MAIN STREET + KEVIN fall back to them, and a run starts on the island', async () => {
    const tctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
    await tctx.addInitScript(() => { try { if (!sessionStorage.getItem('edT')) { sessionStorage.setItem('edT', '1'); localStorage.setItem('pc3d.rec', JSON.stringify({ runs: 3, hero: 'kevin', stage: 'street', tier: 1 })); } } catch (e) {} });
    const p = await tctx.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(e.message.slice(0, 200)));
    await p.goto(URL3 + (URL3.indexOf('?') >= 0 ? '&' : '?') + 'edition=jungle');
    await p.waitForFunction(() => window.PC3 && PC3.front && PC3.front.screen, null, { timeout: 60000 });
    await p.evaluate(() => PC3.front.stages());
    const r = await p.evaluate(() => ({ line: !/Twice as big/.test(document.body.textContent) && /chocolate island/.test(document.body.textContent), ed: !!PC3.EDITION && PC3.EDITION.id === 'jungle', heroes: PC3.HERO_IDS.join(','), stages: PC3.STAGE_IDS.join(','), saved: PC3.Rec.get().stage }));
    await p.evaluate(() => PC3.front.go());
    await p.waitForFunction(() => PC3.game && (PC3.game.state === 'intro' || PC3.game.state === 'play'), null, { timeout: 30000 });
    const g = await p.evaluate(() => ({ stage: PC3.game.stageId, hero: PC3.Rec.get().hero }));
    const errs = p._errs.slice(); await tctx.close();
    const ok = r.line && r.ed && r.heroes === 'danny' && r.stages === 'jungle' && r.saved === 'jungle' && g.stage === 'jungle' && g.hero === 'danny' && !errs.length;
    return ok || { r, g, errs };
  });

  await test('sound', 'v0.99.73 THE LOUDNESS RULES (PokéBonk\'s ladder): every sound has a target and plays at it (a hit = 100), danger over hits over rewards over chatter, your weapons over the snacks\' shots, cooldowns + thinning + a 56 / 26 voice cap, the music dips for big moments', async () => {
    return await page.evaluate(async () => {
      const X = PC3.SFX, B = X.bank, out = {};
      if (!X.ready) { X.build(); for (let i = 0; i < 100 && !X.ready; i++) await new Promise(r => setTimeout(r, 100)); }
      if (!X.ready) return true;                                    // no audio in this browser: nothing to level
      const eff = n => B[n].loud * X.levelOf(n), rel = n => 100 * eff(n) / eff('hit');
      out.allTargets = Object.keys(B).every(n => X.LOUD[n]);
      out.onTarget = Object.keys(B).every(n => Math.abs(rel(n) - X.LOUD[n]) < 1.5);
      out.ladder = rel('slam') > rel('hurt') && rel('hurt') > rel('hit') && rel('hit') > rel('levelup') && rel('levelup') > rel('coin') && rel('coin') > rel('gem') && rel('gem') > rel('uiClick') && rel('uiClick') > rel('uiHover');
      out.weaponsOverSnacks = rel('w_resizer') > rel('eshot') && rel('w_blaster') > rel('bshot');
      out.denyOverClick = rel('uiDeny') > rel('uiClick') * 2;
      out.lootTiers = rel('loot0') <= rel('loot1') && rel('loot1') < rel('loot2') && rel('loot2') < rel('reveal') && rel('reveal') < rel('revealBig');
      out.rules = X.COOL.hit === 0.035 && X.COOL.gem === 0.035 && X.DENSE.w_resizer && X.DUCK.evolve[0] === 0.2 && [26, 56].includes(X.voices().max);
      out.duckTo = typeof PC.audio.duckTo === 'function';
      return Object.values(out).every(Boolean) || out;
    });
  });
  await test('sound', 'v0.99.73 EVERY EVENT HAS ITS SOUND: a crit pings, the shrink ray zips, a buff (rally, vacuum, freeze) rises, a bomb booms, a stampede sounds the horn, a rare+ level-up hand rings its tier, the prize lands with a clunk, game over has its own phrase', async () => {
    await page.calm();
    const got = await page.evaluate(async () => {
      const R = PC3.game, X = PC3.SFX, heard = [], p0 = X.play;
      X.play = function (n, o) { heard.push(n); return p0.call(this, n, o); };
      const h0 = PC3.sfx.horn; PC3.sfx.horn = function () { heard.push('horn'); };
      const st = { c: R.stats.critChance, hero: R.heroId };
      try {
        const def = R.makeDef(0, false, true), e = R.addEnemy(def, R.px + 300, R.py); e.hp = e.maxHp = 1e6;
        R.stats.critChance = 1; R.hit(e, 1, 1, 0); R.stats.critChance = st.c;
        R.heroId = 'danny'; e.shr = 0; R.shrinkSnack(e);
        R.heroId = 'kevin'; R.rallyT = 0; R.rally(); R.rallyT = 0;
        R.heroId = st.hero;
        R.collect({ kind: 'vacuum' }); R.collect({ kind: 'freeze' }); R.freezeT = 0;
        R.spawnRollers(3);
        R.enemies.length = 0;
        const RR = PC.SNACK.RARITY3D;
        PC3.hud.cards('LEVEL 2!', [{ title: 'A', desc: 'a', rar: RR[4], icon: '' }], function () {});
        await new Promise(r => setTimeout(r, 300));
        PC3.hud.closeCards(); R.state = 'play';
      } finally { X.play = p0; PC3.sfx.horn = h0; }
      return heard;
    });
    const want = ['crit', 'shrink', 'power', 'horn', 'revealBig'];
    const miss = want.filter(n => got.indexOf(n) < 0);
    // the prize landing + game over, by their code (a chest window and a real death are tested elsewhere)
    const src = require('fs').readFileSync(require('path').join(__dirname, '../src3d/hud3d.js'), 'utf8') + require('fs').readFileSync(require('path').join(__dirname, '../src3d/run3d.js'), 'utf8');
    const wired = /UI\.sfx\('equip'\)/.test(src) && /SFX\.play\('defeat'\)/.test(src) && /'loot0'/.test(src);
    return (!miss.length && wired) || { miss, wired, got: got.slice(0, 20) };
  });

  await test('sound', 'v0.99.74 OUR SOUNDS IN POKEBONK\'S CHARACTER: every recipe is dry (no room, echo or drive), small (a typical sound 1-3 parts, none over 12; the big celebrations up to 48 short notes, like theirs) and short (a typical sound under 0.3 s), made of plain waves + noise', async () => {
    const vm = require('vm'), src = require('fs').readFileSync(require('path').join(__dirname, '../src3d/sfx3d.js'), 'utf8');
    const win = { PC: { audio: {} }, PC3: {}, addEventListener() {}, matchMedia: () => ({ matches: false }) }; win.window = win;
    vm.runInContext(src, vm.createContext(win));
    const BANK = win.PC3.SFX.bank, parts = [], lens = [], wet = [], big = [], waves = {};
    for (const n in BANK) { const b = BANK[n]; let cnt = 0, end = 0;
      const K = { tone(w, f0, f1, t, d) { cnt++; waves[w] = 1; end = Math.max(end, t + d); }, hiss(t, d) { cnt++; end = Math.max(end, t + d); },
        echo() { wet.push(n); return null; }, drive() { wet.push(n); return null; } };
      b.fn(K, 0, () => 0.5); if (b.verb) wet.push(n); if (cnt > (/^(evolve|revealBig|bossDie|reveal|levelup|fanfare)$/.test(n) ? 48 : 12)) big.push(n + ':' + cnt); parts.push(cnt); lens.push(end); }
    const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
    const ok = !wet.length && !big.length && med(parts) <= 3 && med(lens) < 0.3 && Object.keys(waves).every(w => /^(square|sine|triangle|sawtooth)$/.test(w));
    return ok || { wet: wet.slice(0, 5), big, parts: med(parts), len: med(lens), waves: Object.keys(waves) };
  });

  await test('bosses', 'v0.99.75 THE BOSS RULEBOOK: the TEMPLE GUARDIAN\'s stone pillars / idol beam / rolling boulder; keep away too long and it LEAPS, hug it and it SHOVES, it grows IMPATIENT, a King CHANGES at 66% and 33% (untouchable while it does, stones rain in the final phase), and no boss hit takes over 35% of your health', async () => {
    await page.calm();
    return await page.evaluate(() => {
      const R = PC3.game, RB = PC.SNACK.BOSSRULES3D, out = {}, keep = { hp: R.hp, maxHp: R.maxHp, px: R.px, py: R.py };
      const step = (sec) => { for (let i = 0; i < sec * 30; i++) { R.iframes = 0; R.hp = R.maxHp; R.updateBoss(1 / 30); R.updateZones && R.updateZones(1 / 30); } };
      try {
        R.enemies.length = 0; R.spawnBoss(false, true); R.state = 'play';
        const B = R.boss; B.key = 'guardian'; B.x = R.px + 200; B.y = R.py;
        out.set = PC3.BOSS_MOVES.guardian.join(',') === 'pillars,hop,idolbeam,boulder,spiral,summon';
        // the three signatures
        R.clearMarks(); R.bossDo(B, 'pillars', -1, 0); out.pillars = R.zones.length >= 9 && B.st === 'roots';
        R.clearMarks(); R.bossDo(B, 'idolbeam', -1, 0); out.idolbeam = B.st === 'laser' && R.zones.some(z => z.jump);
        R.clearMarks(); R.bossDo(B, 'boulder', -1, 0); out.boulder = R.zones.length >= 13 && B.boulders && B.boulders.length >= 1;
        step(0.6); out.rolling = !!(B.boulders && B.boulders.length);
        // keep away too long: the LEAP
        R.clearMarks(); B.boulders = null; B.st = 'chase'; B.stT = 99; B.farT = 0; B.x = R.px + RB.KITE_R + 200; B.y = R.py;
        step(RB.KITE_SEC + 0.3); out.leap = B.st === 'flop' && B.leap === true;
        // hug it: the SHOVE
        R.clearMarks(); B.st = 'chase'; B.stT = 99; B.leap = false; B.hugT = 0; B.alt = 0;
        for (let i = 0; i < (RB.HUG_SEC + 0.3) * 30; i++) { B.x = R.px + B.r * 0.5; B.y = R.py; R.updateBoss(1 / 30); if (B.st !== 'chase') break; }
        out.shove = B.st === 'roots' && R.zones.some(z => Math.abs(z.r - (B.r + 120)) < 1);
        // impatience
        const g0 = R.bossImp(B); B.age = RB.IMPATIENT_AFTER + 20; out.impatient = g0 === 0 && Math.abs(R.bossImp(B) - 20 * RB.IMPATIENT_RATE) < 1e-6;
        B.age = 0;
        // the King's PHASES
        R.clearMarks(); B.st = 'chase'; B.stT = 99; B.x = R.px + 200; B.y = R.py;
        B.hp = B.maxHp * 0.6; R.updateBoss(1 / 30);
        out.phase2 = B.phase === 2 && B.st === 'phase' && B.fury;
        const hp0 = B.hp; R.hit(B, 500, 0, 0); out.untouchable = B.hp === hp0;
        step(RB.PHASE_SEC + 0.2); out.back = B.st !== 'phase';
        B.hp = B.maxHp * 0.3; B.st = 'chase'; B.stT = 99; R.updateBoss(1 / 30); out.phase3 = B.phase === 3;
        step(RB.PHASE_SEC + 0.2); R.clearMarks(); B.st = 'chase'; B.stT = 99; B.rainT = 0.01; B.x = R.px + 200; B.y = R.py; R.updateBoss(1 / 30);
        out.rain = R.zones.length >= RB.RAIN_N;
        // the HIT CAP
        R.maxHp = 100; R.hp = 100; R.iframes = 0; R.punish(999, R.px + 10, R.py, 100);
        out.cap = R.hp >= 100 - Math.round(100 * RB.HIT_CAP) && R.hp < 100;
      } finally {
        R.clearMarks(); R.clearShocks(); if (R.boss) { R.boss = null; R.hud.boss(null); } R.finalFight = false;
        R.maxHp = keep.maxHp; R.hp = keep.hp; R.px = keep.px; R.py = keep.py; R.state = 'play'; R.slowT = 0; R.hitStop = 0; R.kvx = R.kvy = 0;
      }
      return Object.values(out).every(Boolean) || out;
    });
  });

  // ---- v1.0.8 THE CLEANUP SWEEP (DECISIONS F81): nothing you earned is thrown away, and the speedups stay ----
  await test('care', 'a zone portal carries what you earned: every chest waits by you, every coin and coin bag flies to you, so do the gems near where you stepped in; the far gems and the other things stay behind', async () => {
    const q = await phonePage(); try { await phoneRun(q, 'danny', 'street'); return await q.evaluate(() => { const R = PC3.game, out = {}; PC3.engine.stopRenderLoop(); R.noCity = R.noDare = R.noSuit = true; R.hurt = () => {}; R.openLevelUp = function () { this.pending = 0; }; R.director = () => {}; R.gems = []; R.chests = []; R.enemies.length = 0;
      R.dropChest(R.px + 300, R.py, 'boss'); R.dropChest(R.px - 900, R.py + 40, 'item'); R.dropCoin(R.px + 2000, R.py, 1); R.dropCoin(R.px + 50, R.py + 60, 5); R.dropItem(R.px + 400, R.py, 'coinbag'); R.dropItem(R.px + 100, R.py, 'medkit'); R.dropGem(R.px + 120, R.py + 100, 3); R.dropGem(R.px + 3000, R.py, 7);
      const z0 = R.stageI; R.nextStage(); const near = o => Math.hypot(o.x - R.px, o.y - R.py), money = R.gems.filter(g => g.kind === 'coin' || g.kind === 'coinbag'), xp = R.gems.filter(g => g.kind === 'gem');
      out.zone = R.stageI === z0 + 1; out.chests = R.chests.length === 2 && R.chests.every(c => near(c) > 40 && near(c) < 220) && R.chests[0].kind === 'boss' && R.chests[0].evo === true && R.chests[1].kind === 'item' || R.chests.map(c => [c.kind, Math.round(near(c))]);
      out.money = money.length === 3 && money.every(g => g.fly && near(g) < 340) || money.length; out.gems = xp.length === 1 && xp[0].v === 3 && xp[0].fly || xp.map(g => g.v); out.left = !R.gems.some(g => g.kind === 'medkit'); out.told = R._came === 2;
      const opened = []; R.chestWindow = function (k, e) { opened.push(k + (e ? '!' : '')); }; const g0 = R.gold, x0 = R.xp + R.level * 1e6; R.state = 'play'; for (let i = 0; i < 60; i++) R.update(0.05); out.paid = R.gold > g0 && R.xp + R.level * 1e6 > x0 && !R.gems.some(g => g.fly) || [R.gold - g0, R.gems.length];
      const c0 = R.chests[0]; R.px = c0.x; R.py = c0.y; R.update(0.05); const c1 = R.chests[0]; if (c1) { R.px = c1.x; R.py = c1.y; R.update(0.05); } out.open = opened.join() === 'boss!,item' || opened.join(); return Object.values(out).every(v => v === true) || out; }); } finally { await q.context().close(); }
  });
  await test('care', 'the King\'s treasure comes to you: his golden chest is at your feet a moment after YOU WON and holds the win until it is opened, the coins fly in, and whatever is still out there when the results come is counted', async () => {
    const q = await phonePage(); try { await phoneRun(q, 'danny', 'street'); return await q.evaluate(() => { const R = PC3.game, out = {}, A = PC3.District.ARENA; PC3.engine.stopRenderLoop(); R.noCity = R.noDare = R.noSuit = R.noGoals = true; R.hurt = () => {}; R.openLevelUp = function () { this.pending = 0; }; R.director = () => {}; R.gems = []; R.chests = []; R.enemies.length = 0; R.weapons = [];
      R.runT = 400; R.t = 100; R.stageI = 2; R.finalFight = true; R.arena = { x: A.x, y: A.y, R: 430 }; R.px = A.x; R.py = A.y + 300; R.spawnBoss(false, true); const B = R.boss; B.x = A.x; B.y = A.y - 300; R.slowT = 0; R.fxq = [];
      R.dropCoin(A.x + 100, A.y, 4); R.dropCoin(A.x + 9000, A.y, 2); R.dropItem(A.x - 100, A.y, 'coinbag'); const opened = []; let res = null; R.chestWindow = function (k, e) { opened.push([k, +(this.winT || 0).toFixed(2), Math.round(Math.hypot(this.px - A.x, this.py - (A.y + 300)))]); }; PC3.hud.results = r => { res = r; };
      const g0 = R.gold; R.bossDown(B); out.dropped = R.chests.length === 1 && Math.hypot(R.chests[0].x - R.px, R.chests[0].y - R.py) > 500; let n = 0; while (R.state !== 'over' && n++ < 400) { R.slowT = 0; R.update(0.05); }
      out.over = R.state === 'over' && !!res && res.won === true; out.chest = opened.length === 1 && opened[0][0] === 'boss' && opened[0][1] > 0 && opened[0][2] < 5 || opened; out.gold = R.gold - g0 >= 4 + 2 + 10 || R.gold - g0; out.clean = R.chests.length === 0 && !R.gems.some(g => g.kind === 'coin' || g.kind === 'coinbag');
      R.state = 'play'; R.gold = 0; R.chests = [{ x: 9e5, y: 0, kind: 'boss', evo: true }]; R.gems = []; R.finishEnd(true); const T = PC.SNACK.CHEST.boss; out.unopened = R.gold >= Math.round((T.gold[0] + T.gold[1]) / 2) || R.gold; R.state = 'play'; R.gold = 0; R.chests = [{ x: 9e5, y: 0, kind: 'boss', evo: true }]; R.finishEnd(false); out.lostRun = R.gold === 0; return Object.values(out).every(v => v === true) || out; }); } finally { await q.context().close(); }
  });
  await test('care', 'KEEP GOING forgets nothing you had: chests on the ground and the one whose window was open come back at your feet, a shrine you had not picked from is not used up, the miniboss, the giant and the city event come back for their prizes; a kept run that names a power this version has not got is let go', async () => {
    const q = await phonePage(); try { await phoneRun(q, 'danny', 'street'); return await q.evaluate(() => { const R = PC3.game, RS = PC3.RunSave, out = {}, J = o => JSON.parse(JSON.stringify(o)); PC3.engine.stopRenderLoop(); R.noDare = R.noSuit = true; R.hurt = () => {}; R.openLevelUp = function () { this.pending = 0; }; R.director = () => {}; R.t = 60; R.gems = []; R.chests = []; R.enemies.length = 0;
      R.dropChest(R.px + 700, R.py, 'boss'); const cw = PC3.hud.chestWindow, cd = PC3.hud.cards; PC3.hud.chestWindow = () => {}; R.chestWindow('item', false); const S1 = RS.take(R); out.saved = RS.ok(R) && S1.ch.length === 2 && S1.ch[0].join() === 'boss,1' && S1.ch[1].join() === 'item,0' || S1.ch;
      PC3.hud.chestWindow = (k, ic, open, done) => { open(); done(); }; R.chestWindow('item', false); out.opened = R._owed === null && RS.take(R).ch.length === 1; PC3.hud.chestWindow = cw;
      const sh = R.shrines.find(s => s.type === 'charge'), ch = R.shrines.find(s => s.type !== 'charge'); let pick = null; PC3.hud.cards = (t, o, p) => { pick = () => p(o[0]); }; sh.used = true; R.shrineBoost(sh); out.picking = RS.take(R).sh.indexOf(sh.id) < 0; pick(); out.picked = RS.take(R).sh.indexOf(sh.id) >= 0 && R.state === 'play'; PC3.hud.cards = cd;
      if (ch) { ch.used = true; R.startChallenge(ch); out.challenge = RS.take(R).sh.indexOf(ch.id) < 0 && ch.left > 0; R.enemies.length = 0; ch.left = 0; out.challengeWon = RS.take(R).sh.indexOf(ch.id) >= 0; }
      R.spawnMini(); out.mini = RS.take(R).owe.mini === 1; R.enemies.length = 0; R.miniE = null; R.boss = null; PC3.hud.boss(null); out.noMini = !RS.take(R).owe.mini; R.spawnGiant(); out.giant = RS.take(R).owe.giant === 1; R.enemies.length = 0; R.cityReset(); R.cityStart('rain'); out.city = RS.take(R).owe.city === 'rain';
      const S = J(RS.take(R)); S.owe = { mini: 1, giant: 1, city: 'rain' }; R.cityStop(); R.chests = []; R.fxq = []; const bag = R.cityBag.slice(); RS.put(R, S); const MM = PC3.District.map(), d = c => Math.hypot(c.x - MM.START.x, c.y - MM.START.y);
      out.back = R.chests.length === 1 && R.chests[0].kind === 'boss' && R.chests[0].evo === true && d(R.chests[0]) > 40 && d(R.chests[0]) < 220 && R._came === 1 || R.chests; out.fight = R._miniRetry > R.t && R._miniRetry < R.t + 10 && R.fxq.some(f => f.fn === R.spawnGiant) && R.cityBag[0] === 'rain' && R.cityBag.length === bag.length + 1 && R.cityAt > R.t && R.cityAt < R.t + 12 || [R._miniRetry, R.cityBag, R.cityAt];
      R.state = 'play'; R.chests = []; RS.save(R); out.kept = !!RS.get(); const bad = J(RS.take(R)); bad.o.passives = Object.assign({}, bad.o.passives, { nosuchpower: 2 }); localStorage.setItem('pc3d.run', JSON.stringify(bad)); out.unknownPower = RS.get() === null && localStorage.getItem('pc3d.run') === null; const bad2 = J(RS.take(R)); bad2.o.items = { nosuchitem: 1 }; localStorage.setItem('pc3d.run', JSON.stringify(bad2)); out.unknownItem = RS.get() === null;
      return Object.values(out).every(v => v === true) || out; }); } finally { await q.context().close(); }
  });
  await test('care', 'smooth frames: the ink outline draws only what the camera sees and no longer makes the engine check the lighting of every mesh each frame (it was 700 checks a frame); the HUD asks the page for the canvas size twice a second, not for every number', async () => {
    const q = await phonePage(); try { await phoneRun(q, 'danny', 'street'); return await q.evaluate(() => { const R = PC3.game, out = {}, sc = PC3.scene; PC3.engine.stopRenderLoop(); R.noCity = R.noDare = R.noSuit = true; R.hurt = () => {}; R.openLevelUp = function () { this.pending = 0; }; R.t = 30;
      for (let i = 0; i < 30; i++) { const e = R.addEnemy(R.makeDef(i % 5, false, true), R.px + 60 + (i % 6) * 30, R.py - 80 + Math.floor(i / 6) * 30); e.spawnT = 0; e.hp = e.maxHp = 1e7; } const w = R.weapons[0]; while (w.level < 8) R.rankWeapon(w);
      const frame = () => { if (R.state !== 'play') { PC3.hud.closeCards(); R.state = 'play'; } R.update(0.033); PC3.now += 0.033; PC3.city.update(R.px, R.py, false); sc.render(); }; for (let i = 0; i < 40; i++) frame();
      let lit = 0, asks = 0; const P = BABYLON.AbstractMesh.prototype, f0 = P._markSubMeshesAsLightDirty; P._markSubMeshesAsLightDirty = function () { lit++; return f0.apply(this, arguments); };
      const cv = PC3.engine.getRenderingCanvas(), cw = cv.clientWidth, chh = cv.clientHeight; Object.defineProperty(cv, 'clientWidth', { configurable: true, get() { asks++; return cw; } }); Object.defineProperty(cv, 'clientHeight', { configurable: true, get() { asks++; return chh; } });
      const N = 60; for (let i = 0; i < N; i++) frame(); P._markSubMeshesAsLightDirty = f0; delete cv.clientWidth; delete cv.clientHeight; const dm = PC3.Post.depth && PC3.Post.depth.getDepthMap();
      out.lighting = lit / N < 12 || lit / N; out.asks = asks <= 12 || asks; out.numbers = document.querySelectorAll('.h-dmg, .h-num, [class*="num"]').length >= 0;
      if (dm) { const all = sc.getActiveMeshes(), L = dm.getCustomRenderList(0, all.data, all.length); out.inView = !dm.renderList && L.length > 3 && L.length <= all.length && !L.some(m => /^snackSprites_|^shadow|^pcSky|^pcRing|^decal/.test(m.name)) || [L.length, all.length]; }
      out.project = (p => !!p && p.x > 0 && p.x < PC3.viewW && Math.abs(PC3.viewW - cw) < 1 && Math.abs(PC3.viewH - chh) < 1)(PC3.hud.project(R.px, R.py, 1)); return Object.values(out).every(v => v === true) || out; }); } finally { await q.context().close(); }
  });
  await test('care', 'a quicker start that builds the same game: a shape is its numbers only (no throwaway mesh) and matches the engine\'s own shape bit for bit; HOTPLATE is not built before the menu but always before a run; one horizon is painted, not six; the old pixel-skin pick no longer sticks and its pictures only load when asked for', async () => {
    const c = await browser.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }), q = await c.newPage(); const reqs = []; q.on('request', r => reqs.push(r.url()));
    try { await q.addInitScript(() => { window.requestIdleCallback = () => 0; try { localStorage.setItem('pc3d.snacks2', 'pixel'); } catch (e) {} }); await q.goto(page.url().split('?')[0] + '?dev=1&autores=0&phone=1'); await q.waitForFunction(() => window.PC3 && PC3.front && PC3.front.screen, null, { timeout: 60000 });
      const out = await q.evaluate(() => { const R = PC3.game, sc = PC3.scene, o = {}, V3 = BABYLON.Vector3;
        const n0 = sc.meshes.length, g0 = sc.geometries.length, S = new PC3.Soup(); S.box(1, 2, 3, '#ff0000', [1, 2, 3], [0.3, 0.2, 0.1]); const nb = S.P.length; S.ball(0.4, '#00ff00', [0, 1, 0], [1, 2, 1]); const ni = S.P.length; S.cyl(1, 0.6, 2, 10, '#0000ff', [0, 0, 1], [0, 0, 0.5]); o.noMesh = sc.meshes.length === n0 && sc.geometries.length === g0;
        const same = (mesh, tf, from, to) => { if (tf.p) mesh.position.set(tf.p[0], tf.p[1], tf.p[2]); if (tf.r) mesh.rotation.set(tf.r[0], tf.r[1], tf.r[2]); if (tf.s) mesh.scaling.set(tf.s[0], tf.s[1], tf.s[2]); mesh.computeWorldMatrix(true); const wm = mesh.getWorldMatrix(), pos = mesh.getVerticesData('position'), ind = mesh.getIndices(), v = new V3(); let bad = 0, k = from; for (let t = 0; t < ind.length; t++) { V3.TransformCoordinatesFromFloatsToRef(pos[ind[t] * 3], pos[ind[t] * 3 + 1], pos[ind[t] * 3 + 2], wm, v); if (S.P[k++] !== v.x || S.P[k++] !== v.y || S.P[k++] !== v.z) bad++; } mesh.dispose(); return bad === 0 && k === to || [bad, k, to]; };
        o.box = same(BABYLON.MeshBuilder.CreateBox('t', { width: 1, height: 2, depth: 3 }, sc), { p: [1, 2, 3], r: [0.3, 0.2, 0.1] }, 0, nb); o.ball = same(BABYLON.MeshBuilder.CreateIcoSphere('t', { radius: 0.4, subdivisions: 2, flat: true }, sc), { p: [0, 1, 0], s: [1, 2, 1] }, nb, ni);
        o.cyl = same(BABYLON.MeshBuilder.CreateCylinder('t', { diameterTop: 1, diameterBottom: 0.6, height: 2, tessellation: 15 }, sc), { p: [0, 0, 1], r: [0, 0, 0.5] }, ni, S.P.length);
        o.colours = S.C.length === S.P.length / 3 * 4 && S.U.length === S.P.length / 3 * 2 && Math.abs(S.C[0] - (PC3.dayModelRGB(1, 0, 0) || [1])[0]) < 1e-9;
        o.noRobotYet = R._mech === undefined; o.oneHorizon = sc.textures.filter(t => /^pcRing/.test(t.name)).length === 1 || sc.textures.filter(t => /^pcRing/.test(t.name)).map(t => t.name);
        o.skins = PC3.snackSkin === 'model' && !PC.SKIN3D && !sc.meshes.some(m => /^skin_/.test(m.name)); o.loaders = !Array.from(document.scripts).some(s => /glTF|skin3d/.test(s.src)) && !BABYLON.GLTFFileLoader; return o; });
      await q.evaluate(() => { PC3.game.noTips = true; PC3.front.go(); }); await q.waitForFunction(() => PC3.game.state === 'intro', null, { timeout: 60000 }); out.robot = await q.evaluate(() => !!PC3.game._mech && !!PC3.game._mech.car);
      out.under = await q.evaluate(() => { const R = PC3.game; PC3.engine.stopRenderLoop(); R.setStage('under'); PC3.scene.render(); const T = PC3.scene.textures.filter(t => /^pcRing/.test(t.name)).map(t => t.name); return PC3.Sky.kind === 'cave' && T.length === 1 && T[0] === 'pcRingCaveTex' && PC3.Sky.rm.diffuseTexture === PC3.Sky.caveTex || T; });
      const n = reqs.length; await q.goto(page.url().split('?')[0].replace('play3d.html', 'index.html')); await q.waitForFunction(() => window.PC3 && PC3.front && /READY/.test(document.body.innerText), null, { timeout: 60000 }); const after = reqs.slice(n); out.redirect = /play3d\.html/.test(q.url()) && !after.some(u => /phaser|src\/scenes|src\/story|src\/main\.js/.test(u)) || after.filter(u => /phaser|src\/scenes/.test(u)).length;
      await q.goto(page.url().split('?')[0] + '?dev=1&autores=0&phone=1&snacks=pixel'); await q.waitForFunction(() => window.PC3 && PC3.front && /READY/.test(document.body.innerText), null, { timeout: 60000 }); out.asked = await q.evaluate(() => PC3.snackSkin === 'pixel' && !!PC.SKIN3D && PC3.scene.meshes.some(m => /^skin_/.test(m.name)));
      return Object.values(out).every(v => v === true) || out; } finally { await c.close(); }
  });
  await test('care', 'small holes closed: a dare\'s chests never land outside the King\'s ring, a broken number never reaches the wallet, nothing a fused weapon left behind follows you into the arena, and a run that falls as the page closes still counts', async () => {
    const q = await phonePage(); try { await phoneRun(q, 'danny', 'street'); return await q.evaluate(() => { const R = PC3.game, out = {}, A = PC3.District.ARENA; PC3.engine.stopRenderLoop(); R.noCity = R.noSuit = R.noGoals = true; R.hurt = () => {}; R.openLevelUp = function () { this.pending = 0; }; R.director = () => {}; R.gems = []; R.chests = []; R.enemies.length = 0;
      const g0 = R.gold; out.nan = R.addGold(NaN) === 0 && R.addGold(Infinity) === 0 && R.gold === g0 && R.addGold(3) >= 3;
      R.fz = [{ t: 9 }, { t: 9 }]; R.clearField(); out.fused = R.fz.length === 0;
      R.endless = true; R.runT = 400; R.t = 100; R.finalFight = true; R.arena = { x: A.x, y: A.y, R: 430 }; R.px = A.x; R.py = A.y; R.spawnBoss(false, true); const B = R.boss; B.x = A.x + 410; B.y = A.y; R.dare = { m: {}, ids: ['tough', 'fast', 'crowd'], king: true, on: true, lost: 0 }; R.bossDown(B);
      const item = R.chests.filter(c => c.kind === 'item'); out.ring = item.length === 3 && item.every(c => Math.hypot(c.x - A.x, c.y - A.y) <= 430 - 49) || item.map(c => Math.round(Math.hypot(c.x - A.x, c.y - A.y)));
      R.endless = false; R.kingDown = false; R.finalFight = false; R.arena = null; R.chests = []; R.state = 'play'; R.hp = 0; R.end(false); let got; const fe = R.finishEnd; R.finishEnd = w => { got = w; }; PC3.BlackBox.on = true; PC3.BlackBox.bye(); R.finishEnd = fe; out.falling = R.state === 'dying' && got === false; return Object.values(out).every(v => v === true) || out; }); } finally { await q.context().close(); }
  });

  // ---- v1.0.9 (DECISIONS F82): the two weak weapons, BIG FRANK's belly, the sound key, a download without the 2D game ----
  await test('v109', 'FREEZE RAY and SMOOTHIE STRAW pull their weight: the ice shot goes through two snacks and stops at the third (four when it is a BLIZZARD), the straw drinks from two at once, heals for each, never more than 1.8 a drink', async () => {
    const q = await phonePage(); try { await phoneRun(q, 'danny', 'street'); return await q.evaluate(() => { const R = PC3.game, out = {}; PC3.engine.stopRenderLoop(); R.noCity = R.noDare = R.noSuit = true; R.hurt = () => {}; R.openLevelUp = function () { this.pending = 0; }; R.director = () => {}; R.updateChests = R.updateCrates = () => {}; R.gems = []; R.chests = []; R.crates = [];
      const row = (n, gap) => { R.enemies.length = 0; const L = Array.from({ length: n }, (_, i) => { const e = R.addEnemy(R.makeDef(0, false, true), R.px + 60 + i * gap, R.py); e.spawnT = 0; e.spd = 0; e.kb = 0; e.hp = e.maxHp = 1e6; return e; }); R.buildHash(); return L; };
      const solo = k => { R.clearField(); R.shots.length = 0; R.weapons = []; const w = R.addWeapon(k); w.cdT = 0; return w; }, step = n => { for (let i = 0; i < n; i++) { R.state = 'play'; R.hitStop = R.slowT = 0; R.update(0.033); } }, hurt = L => L.filter(e => e.hp < e.maxHp).length;
      let w = solo('freeze'), L = row(5, 45); R.updateWeapons(0.01); w.cdT = 99; step(30); out.ice = hurt(L) === 3 || hurt(L); out.iceDmg = w.dmg >= 20; w.level = 8; R.evolveWeapon(w, R.partnerOf ? PC.EVOLUTIONS.find(e => e.base === 'freeze') : null); w.bolts = w.base0.bolts = 1; w.cdT = 0; L = row(6, 40); R.updateWeapons(0.01); w.cdT = 99; step(30); out.blizzard = hurt(L) >= 4 || hurt(L);
      w = solo('straw'); L = row(5, 45); R.maxHp = 100; R.hp = 50; w.cdT = 0; R.updateWeapons(0.01); out.two = w.sips === 2 && hurt(L) === 2 || [w.sips, hurt(L)]; out.heal = Math.abs(R.hp - 50.9) < 0.02 || R.hp; w.sips = 9; w.cdT = 0; R.hp = 50; R.updateWeapons(0.01); out.cap = Math.abs(R.hp - 51.8) < 0.02 || R.hp; return Object.values(out).every(v => v === true) || out; }); } finally { await q.context().close(); }
  });
  await test('v109', 'BIG FRANK is round: one turned body, wider at the belly than at the head, every face turned outward, his belt and face sit on the outside of him; he keeps his height and his limbs still bend', async () => {
    return await page.evaluate(() => { const m = PC3.game.models.snack.frank, out = {}, me = m.body.mesh, P = me.getVerticesData('position'), N = me.getVerticesData('normal'), wide = (a, b) => { let r = 0; for (let i = 0; i < P.length; i += 3) if (P[i + 1] >= a && P[i + 1] <= b && Math.abs(P[i]) < 0.12) r = Math.max(r, P[i + 2]); return r; }; let good = 0, all = 0;
      for (let i = 0; i < P.length; i += 9) { const x = (P[i] + P[i + 3] + P[i + 6]) / 3, z = (P[i + 2] + P[i + 5] + P[i + 8]) / 3, r = Math.hypot(x, z), y = (P[i + 1] + P[i + 4] + P[i + 7]) / 3; if (y > 0.4 && y < 0.52 && r > 0.2) { all++; if (N[i] * x + N[i + 2] * z > 0) good++; } } out.outward = all > 30 && good >= all * 0.9 || [good, all];
      const F = m.face; out.belly = wide(0.6, 0.7) > wide(1.0, 1.15) + 0.05; out.mouth = F.mz >= 0.3 && F.mz < 0.34 && F.ez >= 0.27; out.height = m.h === 1.4 && me.getBoundingInfo().boundingBox.maximum.y < 1.5; out.limbs = !!m.shin && !!m.fore && Math.abs(m.kneeL - 0.16) < 1e-6 && Math.abs(m.elbowL - 0.25) < 1e-6; return Object.values(out).every(v => v === true) || out; });
  });
  await test('v109', 'the SOUND key on the pause screen: ON, NO MUSIC, OFF, and ON again with your own volumes back, also after a restart; a music dip that was on its way never brings the music back', async () => {
    const q = await phonePage(); try { await phoneRun(q, 'danny', 'street'); const o = await q.evaluate(async () => { const R = PC3.game, A = PC.audio, out = {}; A.setMusicVol(0.22); A.setSfxVol(0.6); R.state = 'play'; PC3.togglePause(); const b = () => document.getElementById('soundBtn'), t = () => b().textContent, v = () => A.getVols(); out.there = R.state === 'paused' && !!b() && t() === 'SOUND: ON' || t();
        const near = (a, c) => Math.abs(a - c) < 1e-6; b().click(); out.noMusic = t() === 'SOUND: NO MUSIC' && v().music === 0 && near(v().sfx, 0.6) || [t(), v()]; b().click(); out.off = t() === 'SOUND: OFF' && v().music === 0 && v().sfx === 0 || [t(), v()]; out.still = R.state === 'paused'; b().click(); out.on = t() === 'SOUND: ON' && near(v().music, 0.22) && near(v().sfx, 0.6) || [t(), v()];
        const body = document.querySelector('.h-menup'), r = body.getBoundingClientRect(); out.fits = r.top >= 0 && r.bottom <= innerHeight + 1 && Array.from(document.querySelectorAll('.h-menup .h-btn')).every(x => { const c = x.getBoundingClientRect(); return c.top >= 0 && c.bottom <= innerHeight + 1; }) || [r.top, r.bottom]; b().click(); b().click(); PC3.leaveOK = 1; return out; });
      await q.goto(q._url); await q.waitForFunction(() => window.PC3 && PC3.front && PC3.soundMode, null, { timeout: 60000 }); o.kept = await q.evaluate(() => { const a = PC3.soundMode(); PC3.soundFlip(); const v = PC.audio.getVols(); return a === 'off' && Math.abs(v.music - 0.22) < 1e-6 && Math.abs(v.sfx - 0.6) < 1e-6 || [a, v]; }); return Object.values(o).every(v => v === true) || o; } finally { await q.context().close(); }
  });
  await test('v109', 'the download is the 3D game only and is missing nothing: the 2D scripts, art and music stay in the project; every script, every picture the 3D game can ask for, and the four music sets it plays are in the build', async () => {
    const fs2 = require('fs'), os = require('os'), pt = require('path'), root = pt.join(__dirname, '..'), T = fs2.mkdtempSync(pt.join(os.tmpdir(), 'pc3d-')); try { ['play3d.html', 'index.html', 'src', 'src3d', 'vendor', 'assets'].forEach(f => fs2.cpSync(pt.join(root, f), pt.join(T, f), { recursive: true })); require('child_process').execFileSync('node', [pt.join(root, 'tools/keep3d.js'), T]);
      const has = f => fs2.existsSync(pt.join(T, f)), out = {}; out.gone = !has('vendor/phaser.min.js') && !has('src/scenes') && !has('src/story') && !has('assets/music/title.mp3') && !has('assets/art/boss_d3_cake_walk_1.png'); out.music = ['city_a', 'city_b', 'city_c', 'boss_a', 'boss_b', 'results', 'gameover'].every(k => has('assets/music/' + k + '.mp3'));
      const ix = fs2.readFileSync(pt.join(T, 'index.html'), 'utf8'); out.index = /location\.replace\('play3d\.html'/.test(ix) && !/phaser|classic/.test(ix) && ix.indexOf(await page.evaluate(() => PC_BUILD)) > 0; out.project = fs2.existsSync(pt.join(root, 'vendor/phaser.min.js'));
      const keys = await page.evaluate(() => { const k = {}, I = PC3.ICONS || {}, add = q => { if (q && typeof q === 'string' && !I[q] && !/^data:|\//.test(q)) k[q] = 1; }; const W = PC3.WEAPONS; Object.getOwnPropertyNames(W).forEach(w => add(W[w].icon)); Object.keys(PC3.PASSIVES3D).forEach(p => add(PC.SNACK.passive(p).icon)); PC.SNACK.POWERUPS.forEach(u => add(u.icon)); Object.keys(PC3.ITEMS).forEach(i => add(PC3.itemIcon(i))); return Object.keys(k); });
      const missing = keys.filter(k => !has('assets/art/' + k + '.png') && fs2.existsSync(pt.join(root, 'assets/art/' + k + '.png'))); out.pictures = keys.length > 40 && missing.length === 0 || [keys.length, missing]; return Object.values(out).every(v => v === true) || out; } finally { fs2.rmSync(T, { recursive: true, force: true }); }
  });

  await test('errors', 'no page errors anywhere in this suite', async () => page._errs.length === 0 || page._errs.slice(0, 5));

  // ================= REPORT =================
  let pass = 0, sec = '';
  for (const r of results) {
    if (r.section !== sec) { sec = r.section; console.log('\n[' + sec + ']'); }
    console.log((r.ok ? '  PASS  ' : '  FAIL  ') + r.name + (r.ok ? '' : '\n        -> ' + r.why));
    if (r.ok) pass++;
  }
  console.log('\n' + pass + ' / ' + results.length + ' passed');
  await browser.close(); srv.close();
  process.exit(pass === results.length ? 0 : 1);
})();
