// measure_perf.js - Portion Control 3D: crowd counts, per-phase CPU, draw calls,
// shots/hits per frame, allocation + CPU profiles. Scratch tool (tools/, from the PokéBonk critique).
//   node measure_perf.js [scenario]   scenario: crowd | combat | all (default all)
// Needs the game served at http://localhost:8765 . Uses the preinstalled Playwright.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.join(process.env.OUT_DIR || require('os').tmpdir(), 'perf_results.json');   // results go outside the repo
const URL = 'http://localhost:8765/play3d.html?dev=1&autores=0';
const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--js-flags=--expose-gc'];
const which = process.argv[2] || 'all';

async function boot(browser) {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
  const p = await ctx.newPage();
  p._errs = [];
  p.on('pageerror', e => p._errs.push(e.message.slice(0, 200)));
  await p.goto(URL);
  await p.waitForFunction(() => window.PC3 && PC3.front && PC3.front.screen, null, { timeout: 90000 });
  await p.evaluate(() => { const d = PC3.Rec.get(); d.hero = 'danny'; d.stage = 'street'; PC3.front.go(); });
  await p.waitForFunction(() => PC3.game && PC3.game.state === 'play', null, { timeout: 60000 });
  await p.waitForTimeout(1500);
  // install the harness in the page
  await p.evaluate(() => {
    const R = PC3.game, sc = PC3.scene || R.gfx.scene;
    PC3.engine.stopRenderLoop();
    R.maxHp = R.hp = 1e9;
    R.openLevelUp = function () { this.pending = 0; };
    R.updateChests = R.updateCrates = R.updateLoot = function () {};
    R.shrineBoost = function () {}; R.startChallenge = function () {};
    R.chests = []; R.shrines = [];
    R.hud.toast = function () {}; R.hud.banner = function () {}; R.hud.bossIntro = function () {};
    const H = window.__H = { T: {}, C: {}, frames: 0 };
    function timed(obj, name, label) {
      const f = obj[name];
      obj[name] = function () { const t0 = performance.now(); const r = f.apply(this, arguments); H.T[label] = (H.T[label] || 0) + performance.now() - t0; return r; };
    }
    ['update', 'updateEnemies', 'buildHash', 'buildFlow', 'director', 'updateWeapons', 'updateShots', 'updateLobs', 'updateSparks', 'updateGems', 'draw', 'updateBoss', 'stepZones', 'moons', 'updateEShots', 'updateWorld'].forEach(n => timed(R, n, n));
    timed(PC3.Inst, 'endFrame', 'Inst.endFrame');
    timed(R.hud, 'frame', 'hud.frame');
    const oh = R.hit; R.hit = function () { H.C.hits = (H.C.hits || 0) + 1; return oh.apply(this, arguments); };
    const on = R.hud.num, hud = R.hud; hud.num = function () { H.C.numsReq = (H.C.numsReq || 0) + 1; let free = 0; for (const n of hud.nums) if (n.t <= 0) free++; if (!free) H.C.numsDropped = (H.C.numsDropped || 0) + 1; return on.apply(this, arguments); };
    const G = R.gfx.glow, ob = G.burst; G.burst = function () { H.C.bursts = (H.C.bursts || 0) + 1; return ob.apply(this, arguments); };
    const os = R.shoot; R.shoot = function () { H.C.shotsFired = (H.C.shotsFired || 0) + 1; return os.apply(this, arguments); };
    const ne = PC3.Run.prototype.near, oa = PC3.Inst.prototype.add, orc = PC.resolveCircle;
    H.countOn = function () {
      R.near = function () { H.C.nearCalls = (H.C.nearCalls || 0) + 1; return ne.apply(this, arguments); };
      PC3.Inst.prototype.add = function () { H.C.instAdds = (H.C.instAdds || 0) + 1; return oa.apply(this, arguments); };
      PC.resolveCircle = function () { H.C.resolveCircle = (H.C.resolveCircle || 0) + 1; return orc.apply(this, arguments); };
    };
    H.countOff = function () { delete R.near; PC3.Inst.prototype.add = oa; PC.resolveCircle = orc; };
    H.countOn();
    H.instr = new BABYLON.SceneInstrumentation(sc);
    H.instr.captureFrameTime = true; H.instr.captureActiveMeshesEvaluationTime = true; H.instr.captureRenderTime = true;
    H.sc = sc;
    H.step = function (n, dt, renderEvery) {
      for (let i = 0; i < n; i++) {
        const tt = R.t * 0.35;
        PC3.botStick = { x: Math.cos(tt), y: Math.sin(tt) };      // kite in a slow circle
        if (R.state !== 'play' && R.state !== 'title') { R.state = 'play'; try { PC3.hud.closeCards(); } catch (e) {} }
        R.hitStop = 0;
        R.update(dt);
        if (PC3.Cull && PC3.Cull.update) PC3.Cull.update();      // the frustum normally refreshes on render
        if (PC3.city && PC3.city.update) PC3.city.update(R.px, R.py, false);
        if (renderEvery && i % renderEvery === 0) PC3.scene.render();
        H.frames++;
      }
    };
    H.reset = function () { H.T = {}; H.C = {}; H.frames = 0; };
    H.snap = function () {
      const E = R.enemies, by = {};
      let ranked = 0, elite = 0;
      for (const e of E) { by[e.key] = (by[e.key] || 0) + 1; if (e.rank) ranked++; if (e.elite) elite++; }
      const insts = PC3.Inst.all;
      let liveSets = 0, liveN = 0, staticVis = 0;
      const snackSets = {};
      for (const I of insts) {
        if (!I.static && I.n > 0) { liveSets++; liveN += I.n; const nm = I.mesh.name; if (/^m_/.test(nm)) snackSets[nm] = I.n; }
        if (I.static && I.vis) staticVis++;
      }
      let onScreen = 0; for (const e of E) if (!PC3.Cull.planes || PC3.Cull.sees(e.x / 32, 0.6, -e.y / 32, 0.8)) onScreen++;
      return { onScreen, state: R.state, t: +R.t.toFixed(1), te: +(R.te()).toFixed(0), live: E.length, byKey: by, ranked, elite, shots: R.shots.length, eshots: (R.eshots || []).length,
        sparks: R.sparks.length, corpses: R.corpses.length, gems: R.gems.length, glowLive: R.gfx.glow.live.length, glowSprites: R.gfx.glow.n, shadows: R.gfx.nShadow,
        numsActive: R.hud.nums.filter(n => n.t > 0).length, instSets: insts.length, liveSets, liveInstN: liveN, staticVisSets: staticVis,
        snackSetsTop: Object.entries(snackSets).sort((a, b) => b[1] - a[1]).slice(0, 12) };
    };
    H.render = function () {
      // a few real renders: draw calls + active meshes by kind
      const out = [];
      for (let i = 0; i < 4; i++) {
        const t0 = performance.now(); PC3.scene.render(); const ms = performance.now() - t0;
        const am = PC3.scene.getActiveMeshes(), kinds = {};
        for (let k = 0; k < am.length; k++) {
          const m = am.data[k], nm = m.name;
          const kind = /^m_face/.test(nm) ? 'bossface' : /^m_/.test(nm) ? 'snack/model sets (m_*)' : /^imp/.test(nm) ? 'flat pictures (imp*)' : /shadow/.test(nm) ? 'shadows' : /beam/.test(nm) ? 'beams' :
            /chunk|ground|gnd|terrain/i.test(nm) ? 'ground' : /bld|build|roof|wall/i.test(nm) ? 'buildings' : /water/i.test(nm) ? 'water' : /decal/i.test(nm) ? 'decals' : 'other';
          kinds[kind] = (kinds[kind] || 0) + (m.subMeshes ? m.subMeshes.length : 1);
        }
        out.push({ drawCalls: H.instr.drawCallsCounter.current, activeMeshes: am.length, kinds, renderCpuMs: +ms.toFixed(1),
          activeEvalMs: +H.instr.activeMeshesEvaluationTimeCounter.current.toFixed(2) });
      }
      return out[out.length - 1];
    };
    H.summary = function () {
      const f = H.frames || 1, T = {}, C = {};
      for (const k in H.T) T[k] = +(H.T[k] / f).toFixed(3);
      for (const k in H.C) C[k] = +(H.C[k] / f).toFixed(2);
      return { frames: f, msPerFrame: T, perFrame: C };
    };
  });
  return p;
}

async function crowdScenario(p, label, setup, checkpoints, simSec) {
  const res = [];
  await p.evaluate(setup);
  for (const cp of checkpoints) {
    await p.evaluate((t) => { const R = PC3.game; R.t = t; while (R._ev < PC.SNACK.EVENTS.length && PC.SNACK.EVENTS[R._ev].at < R.te() - 1) R._ev++; R._sc = 0; const sc = PC.SNACK.STAGE3D.SCRIPT[0]; while (R._sc < sc.length && R.t >= sc[R._sc].at * R.stageLen) R._sc++; }, cp);
    // settle: simulate simSec of game time (60 Hz), no rendering
    await p.evaluate((n) => __H.step(n, 1 / 60, 0), Math.round(simSec * 60));
    await p.evaluate(() => { if (window.gc) gc(); __H.reset(); });
    await p.evaluate(() => __H.step(240, 1 / 60, 0));      // 4 s measured, CPU only
    const sum = await p.evaluate(() => __H.summary());
    await p.evaluate(() => { __H.countOff(); if (window.gc) gc(); __H.reset(); });
    await p.evaluate(() => __H.step(240, 1 / 60, 0));
    const clean = await p.evaluate(() => __H.summary());
    await p.evaluate(() => __H.countOn());
    sum.cleanMs = clean.msPerFrame;
    const snap = await p.evaluate(() => __H.snap());
    const rnd = await p.evaluate(() => __H.render());
    res.push({ label, clock: cp, snap, sum, render: rnd });
    console.log(label, 'clock', cp, 'live', snap.live, 'onScreen', snap.onScreen, 'clean update ms', sum.cleanMs.update, 'shots', snap.shots, 'update ms', sum.msPerFrame.update, 'draws', rnd.drawCalls);
  }
  return res;
}

async function profile(p, label, frames) {
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
  await cdp.send('HeapProfiler.enable');
  await p.evaluate(() => { __H.countOff(); if (window.gc) gc(); });
  await cdp.send('Profiler.start');
  await cdp.send('HeapProfiler.startSampling', { samplingInterval: 512, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true }).catch(async () => cdp.send('HeapProfiler.startSampling', { samplingInterval: 512 }));
  const heap0 = await p.evaluate(() => performance.memory ? performance.memory.usedJSHeapSize : 0);
  await p.evaluate((n) => __H.step(n, 1 / 60, 0), frames);
  const heap1 = await p.evaluate(() => performance.memory ? performance.memory.usedJSHeapSize : 0);
  const { profile: prof } = await cdp.send('Profiler.stop');
  const { profile: hp } = await cdp.send('HeapProfiler.stopSampling');
  await p.evaluate(() => __H.countOn());
  // CPU: self time by function
  const self = {}, total = prof.endTime - prof.startTime, dts = prof.timeDeltas, cnt = {};
  for (const s of prof.samples) cnt[s] = (cnt[s] || 0) + 1;
  const per = total / prof.samples.length;
  for (const n of prof.nodes) {
    const cf = n.callFrame, key = (cf.functionName || '(anon)') + ' ' + (cf.url || '').split('/').pop() + ':' + (cf.lineNumber + 1);
    self[key] = (self[key] || 0) + (cnt[n.id] || 0) * per;
  }
  const cpuTop = Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, v]) => [k, +(v / 1000 / frames).toFixed(3) + ' ms/frame', +(v / total * 100).toFixed(1) + '%']);
  // allocations by function
  const alloc = {};
  (function walk(n) {
    const cf = n.callFrame, key = (cf.functionName || '(anon)') + ' ' + (cf.url || '').split('/').pop() + ':' + (cf.lineNumber + 1);
    alloc[key] = (alloc[key] || 0) + n.selfSize;
    (n.children || []).forEach(walk);
  })(hp.head);
  const totalAlloc = Object.values(alloc).reduce((a, b) => a + b, 0);
  const allocTop = Object.entries(alloc).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => [k, Math.round(v / frames) + ' B/frame']);
  console.log(label, 'cpu top', cpuTop.slice(0, 12));
  console.log(label, 'alloc total', Math.round(totalAlloc / frames), 'B/frame');
  return { label, frames, cpuTop, allocTotalPerFrame: Math.round(totalAlloc / frames), allocTop, heapDelta: heap1 - heap0 };
}

(async () => {
  const browser = await chromium.launch({ args: ARGS });
  const all = { crowd: null, crowdMax: null, combat: null, profiles: [] };
  if (which === 'all' || which === 'crowd') {
    const p = await boot(browser);
    // A) the normal crowd: Danny's starting Resizer only (so snacks survive), Normal tier, Main Street
    all.crowd = await crowdScenario(p, 'crowd(start kit)', () => { const R = PC3.game; R.weapons = []; R.addWeapon('resizer'); }, [60, 180, 300, 395], 8);
    // B) the ceiling: no weapons, SUPER tier, stage 3 (crowd x1.5 x1.8): the 300 cap binds
    all.crowdMax = await crowdScenario(p, 'crowd(max: no weapons, SUPER stage 3)', () => { const R = PC3.game; R.weapons = []; PC3.tier = 3; R.stageI = 2; }, [300, 395], 8);
    all.profiles.push(await profile(p, 'profile: max crowd, no weapons', 300));
    console.log('errors', p._errs.slice(0, 5));
    await p.context().close();
  }
  if (which === 'throttle') {
    const p = await boot(browser);
    const cdp = await p.context().newCDPSession(p);
    all.throttle = [];
    const full = process.env.FULL === '1';
    await p.evaluate((full) => { const R = PC3.game; R.weapons = []; if (!full) R.addWeapon('resizer'); else { PC3.tier = 3; R.stageI = 2; } }, full);
    for (const cp of (full ? [395] : [180, 395])) {
      await p.evaluate((t) => { const R = PC3.game; R.t = t; while (R._ev < PC.SNACK.EVENTS.length && PC.SNACK.EVENTS[R._ev].at < R.te() - 1) R._ev++; R._sc = 0; const sc = PC.SNACK.STAGE3D.SCRIPT[0]; while (R._sc < sc.length && R.t >= sc[R._sc].at * R.stageLen) R._sc++; R.swarmEv = null; }, cp - 12);
      await p.evaluate((n) => __H.step(n, 1 / 60, 0), 720);
      for (const rate of [1, 4]) {
        await cdp.send('Emulation.setCPUThrottlingRate', { rate });
        await p.evaluate(() => { __H.countOff(); if (window.gc) gc(); __H.reset(); });
        await p.evaluate(() => __H.step(180, 1 / 60, 0));
        const sum = await p.evaluate(() => __H.summary());
        const t0 = Date.now(); await p.evaluate(() => { for (let i = 0; i < 10; i++) PC3.scene.render(); }); const rms = (Date.now() - t0) / 10;
        const snap = await p.evaluate(() => __H.snap());
        all.throttle.push({ clock: cp, rate, live: snap.live, onScreen: snap.onScreen, ms: sum.msPerFrame, renderMsSwiftshader: rms });
        console.log('throttle', rate, 'clock', cp, 'live', snap.live, 'on', snap.onScreen, 'update', sum.msPerFrame.update, 'enemies', sum.msPerFrame.updateEnemies, 'draw', sum.msPerFrame.draw, 'endFrame', sum.msPerFrame['Inst.endFrame']);
        await p.evaluate(() => __H.countOn());
      }
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    }
    await p.context().close();
  }
  if (which === 'all' || which === 'combat') {
    const p = await boot(browser);
    const builds = {
      shots: ['resizer', 'jaw', 'sprinkle', 'cutter', 'blaster'],
      area: ['salt', 'whisk', 'zap', 'microwave', 'grease'],
    };
    all.combat = {};
    for (const b in builds) {
      const info = await p.evaluate((keys) => {
        const R = PC3.game, S = PC.SNACK, out = [];
        R.weapons = []; R.passives = {}; R.passiveOrder = [];
        for (const k of keys) {
          if (!PC3.WEAPONS[k]) { out.push(k + ':missing'); continue; }
          const w = R.addWeapon(k);
          while (w.level < S.WEAPON_MAX) R.rankWeapon(w);
          const rec = (PC.EVOLUTIONS || []).find(r => r.base === k);
          if (rec) { R.rankPassive(rec.requires); try { R.openChest('boss', true); } catch (e) {} }
          out.push(k + (w.evolved ? '*' : ''));
        }
        R.state = 'play'; try { PC3.hud.closeCards(); } catch (e) {}
        R.stats.extraProj = Math.max(R.stats.extraProj, 2);           // a late build: +2 projectiles
        PC3.tier = 1; R.stageI = 0;
        return out;
      }, builds[b]);
      console.log('build', b, info);
      all.combat[b] = { weapons: info, rows: await crowdScenario(p, 'combat(' + b + ')', () => {}, [180, 395], 8) };
      all.profiles.push(await profile(p, 'profile: combat ' + b + ' at ~6:40', 300));
    }
    console.log('errors', p._errs.slice(0, 5));
    await p.context().close();
  }
  await browser.close();
  fs.writeFileSync(OUT.replace('.json', '_' + which + '.json'), JSON.stringify(all, null, 1));
  console.log('wrote', OUT);
})().catch(e => { console.error(e); process.exit(1); });
