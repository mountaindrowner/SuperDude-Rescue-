// tools/collision_audit.js - v0.99.9 HD pass: does every 3D model have
// collision that matches what you see? For each stage it bakes the whole
// district, reads every static prop instance's real footprint (the mesh's
// vertices up to 1.6 units high = what Danny bumps into), and checks it
// against the collision solids (PC.chunkSolids):
//   GHOST     a model with no solid under it (you walk through it)
//   INVISIBLE a solid with a kind but no model on it (an invisible wall)
//   SIZE      footprint vs solid differs by more than 35% (too big / small)
// Usage: python3 -m http.server 8765 &  node tools/collision_audit.js [stage]
const { chromium } = require('playwright');
(async () => {
  const only = process.argv[2];
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 480, height: 854 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/play3d.html?dev=1&hero3d=0'); await p.waitForTimeout(2500);
  const stages = only ? [only] : ['street', 'jungle', 'park', 'suburbs', 'labs', 'under', 'peak'];
  for (const st of stages) {
    const rep = await p.evaluate(async (st) => {
      const R = PC3.game, city = PC3.city, M = PC3.gfx.models.set, D = PC3.District, C = 512, U = 32;
      R.setStage(st);
      // footprint of each model's low band (local space, before instance scale)
      const low = {};
      for (const k in M) {
        const pos = M[k].mesh.getVerticesData(BABYLON.VertexBuffer.PositionKind), v = [];
        for (let i = 0; i < pos.length; i += 3) v.push([pos[i], pos[i + 1], pos[i + 2]]);
        low[k] = v;
      }
      const SKIP = { lampBulb: 1, water: 1, houseRoof: 1, labRoof: 1, lanternGlow: 1, bakeryTop: 1, ramp: 1, tower: 1, ac: 1, pot: 1, pipes: 1, fireGlow: 1, hut: 1, fern: 1, bush: 1, banana: 1, banana1: 1 };   // + ferns, bushes, banana plants: you walk through them (v0.99.63)   // v0.99.60 a brazier's flame, the hut on its deck
      const TRUNK = { tree: 1, pine: 1, shroom: 1, stalag: 1, jtree: 1, palm: 1, cacao: 1, giant: 1, banana: 1 };   // canopies + caps overhang: you walk under them
      const res = { ghost: {}, invisible: {}, big: {}, small: {}, count: {}, ok: {} };
      const seenSolid = new Set();
      const add = (o, k) => { o[k] = (o[k] || 0) + 1; };
      const q = new BABYLON.Quaternion(), sc = new BABYLON.Vector3(), tr = new BABYLON.Vector3(), m = new BABYLON.Matrix();
      for (let gy = -1; gy <= 1; gy++) for (let gx = -1; gx <= 1; gx++) {
        const K2 = (D.R || 4) / 4, px = 256 + gx * 5 * C * 0.6 * K2, py = 256 + gy * 5 * C * 0.6 * K2;   // v0.99.60 the island is twice as wide
        city.update(px, py, true);
        for (let n = 0; n < 40; n++) city.update(px, py, true);
        city.buildProps();
        for (const k in M) {
          const I = M[k];
          if (!I.static || SKIP[k] || !I.n) continue;
          for (let i = 0; i < I.n; i++) {
            // v0.99.40 flat pictures (PC3.Imp) keep a list, not matrices: round props, so yaw 0 is close enough
            if (I instanceof PC3.Imp) { const L = I.list, o = i * 8; m.copyFrom(BABYLON.Matrix.Compose(new BABYLON.Vector3(L[o + 3], L[o + 4], L[o + 3]), BABYLON.Quaternion.Identity(), new BABYLON.Vector3(L[o], L[o + 1], L[o + 2]))); }
            else m.copyFrom(BABYLON.Matrix.FromArray(I.M, i * 16));
            m.decompose(sc, q, tr);
            const cxW = tr.x * U, cyW = -tr.z * U;
            if (!city.live[Math.floor(cxW / C) + ',' + Math.floor(cyW / C)]) continue;   // v0.99.61 the far ring: pictures only, no collision out there
            const id = k + '@' + Math.round(cxW) + ',' + Math.round(cyW);
            if (res['_' + id]) continue; res['_' + id] = 1;
            add(res.count, k);
            // world footprint of the vertices up to 1.6 units above the base
            let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
            const base = tr.y, band = TRUNK[k] ? 0.9 : 1.4;
            for (const v of low[k]) {
              const w = BABYLON.Vector3.TransformCoordinates(new BABYLON.Vector3(v[0], v[1], v[2]), m);
              if (w.y - base > band || w.y - base < -0.05) continue;
              x0 = Math.min(x0, w.x * U); x1 = Math.max(x1, w.x * U); y0 = Math.min(y0, -w.z * U); y1 = Math.max(y1, -w.z * U);
            }
            if (x0 > x1) continue;                       // nothing at body height (an overhead part)
            const ccx = Math.floor(cxW / C), ccy = Math.floor(cyW / C);
            // pair the model with ITS solid: same model key first, else any solid under it
            let hit = null, any = null;
            for (let oy = -1; oy <= 1 && !hit; oy++) for (let ox = -1; ox <= 1 && !hit; ox++) {
              const sol = PC.chunkSolids(ccx + ox, ccy + oy);
              for (const s of sol) {
                if (s.kind === 'water' || !(cxW >= s.x - 6 && cxW <= s.x + s.w + 6 && cyW >= s.y - 6 && cyW <= s.y + s.h + 6)) continue;
                const mine = s.what === k || (s.kind === 'tree' && (k === 'tree' || k === 'pine')) || (s.kind === 'pillar' && k.indexOf('pillar') === 0) || s.kind === k;
                if (mine) { hit = s; break; }
                if (!any) any = s;
              }
            }
            if (!hit) hit = any;
            if (!hit) { add(res.ghost, k); continue; }
            seenSolid.add(hit);
            if (hit.border || (!hit.kind && k !== 'scaffold')) { add(res.ok, k); continue; }   // inside the border wall / on a building
            const fw = x1 - x0, fh = y1 - y0, rw = fw / hit.w, rh = fh / hit.h;
            if (Math.max(rw, rh) > 1.35) add(res.big, k + ' (' + rw.toFixed(2) + 'x' + rh.toFixed(2) + ')');
            else if (Math.min(rw, rh) < 0.65 && hit.kind) add(res.small, k + ' (' + rw.toFixed(2) + 'x' + rh.toFixed(2) + ')');
            else add(res.ok, k);
          }
        }
        // solids with a kind in the live chunks that no model sat on
        for (const key in city.live) {
          const pc = key.split(',').map(Number);
          for (const s of PC.chunkSolids(pc[0], pc[1])) if (s.kind && s.kind !== 'water' && s.what !== 'pipes' && !s.border && !seenSolid.has(s)) add(res.invisible, s.kind + (s.what ? ':' + s.what : ''));
        }
      }
      for (const k in res) if (k[0] === '_') delete res[k];
      // collapse the size lists to counts per key
      ['big', 'small'].forEach(t => { const o = {}; for (const k in res[t]) { const kk = k.split(' ')[0]; o[kk] = (o[kk] || []); o[kk].push(k.split(' ')[1]); } res[t] = Object.fromEntries(Object.entries(o).map(([a, b]) => [a, b.length + ' e.g. ' + b.slice(0, 2).join(' ')])); });
      return res;
    }, st);
    console.log('==== ' + st.toUpperCase());
    console.log('  models    ', JSON.stringify(rep.count));
    console.log('  GHOST     ', JSON.stringify(rep.ghost));
    console.log('  INVISIBLE ', JSON.stringify(rep.invisible));
    console.log('  TOO BIG   ', JSON.stringify(rep.big));
    console.log('  TOO SMALL ', JSON.stringify(rep.small));
  }
  console.log('errors', errs.length ? errs.slice(0, 5) : 'none');
  await b.close();
})();
