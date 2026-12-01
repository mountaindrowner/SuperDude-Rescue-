"""PIXEL-SKINNED low-poly bodies (Megabonk look): a lofted polygon body that
matches a character's FRONT and SIDE silhouettes row by row, textured by
projecting its 8 pixel views onto the faces by normal (each octagon face
looks squarely along one view). Inputs: PixelLab v3 zips (rotations). Outputs per key:
assets/art3d/skin_<key>.png (4-cell atlas) + entries in skin3d.js
(positions normalised to height 1, uvs, triangle list).
  python skin3d.py key=zipname ...
"""
import sys, os, io, json, zipfile, math
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ZIPS = os.environ.get('PC_ZIPS') or os.path.join(HERE, 'zips')   # the PixelLab character zips
OUT = '/home/user/SuperDude-Rescue-/assets/art3d/'
# 8 views, in face-normal order: angle k*45 deg from the front (+Z).
# NVIEW = 4 (default) projects only S / E / N / W onto a chamfered-box body:
# cleanest. NVIEW = 8 (env PC_VIEWS=8) uses the diagonals too, but on the
# test (v0.84.4) the 3/4 faces smeared more than they helped.
VIEWS = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west']
NVIEW = int(os.environ.get('PC_VIEWS') or 4)
ROW = 3          # source pixel rows per ring
SIDES = 8

def load(zipname, frame=None):
    z = zipfile.ZipFile(os.path.join(ZIPS, 'pc3d_%s.zip' % zipname))
    meta = json.loads(z.read([n for n in z.namelist() if n.endswith('metadata.json')][0]))
    st = meta['states'][0]['frames']
    rot = st['rotations']
    walk = {}
    for ak, ad in st.get('animations', {}).items():
        if ak.startswith('walk'):
            for d, lst in ad.items(): walk.setdefault(d, lst)
    ims = {}
    for v in VIEWS:
        src = rot[v] if frame is None or v not in walk else walk[v][frame % len(walk[v])]
        im = Image.open(io.BytesIO(z.read(src))).convert('RGBA')
        a = np.array(im); a[..., 3] = np.where(a[..., 3] >= 128, 255, 0)
        ims[v] = Image.fromarray(a)
    return ims

def build(key, zipname, frame=None):
    ims = load(zipname, frame)
    W, H = ims['south'].size
    cx = W / 2.0
    A = {v: np.array(ims[v])[..., 3] > 0 for v in VIEWS}
    # common vertical extent
    rows = np.where(A['south'].any(1) | A['east'].any(1))[0]
    top, bot = rows.min(), rows.max() + 1
    hpx = bot - top
    side = A['east']
    # rings bottom -> top
    rings = []
    y = bot
    while y > top:
        y0 = max(top, y - ROW)
        f = A['south'][y0:y].any(0); s = side[y0:y].any(0)
        if f.any() and s.any():
            fx = np.where(f)[0]; sx = np.where(s)[0]
            xl, xr = -(fx.max() + 1 - cx), -(fx.min() - cx)     # S view: image right = -X
            zl, zr = sx.min() - cx, sx.max() + 1 - cx            # E view: image right = +Z
            rings.append(((y + y0) / 2.0, (xl + xr) / 2, (xr - xl) / 2, (zl + zr) / 2, (zr - zl) / 2))
        y = y0
    if len(rings) < 2: raise SystemExit('no body for ' + key)
    # close the bottom and top exactly at the silhouette ends
    pts = []
    for (yc, mx, rx, mz, rz) in rings:
        ring = []
        for k in range(SIDES):
            # octagon turned so each FACE looks along one of the 8 views
            if NVIEW == 8:
                a = (k + 0.5) / SIDES * 2 * math.pi
                c, s = math.cos(a), math.sin(a)
                g = 1 / math.cos(math.pi / SIDES)
                ring.append((mx + s * rx * g, bot - yc, mz + c * rz * g))
            else:
                # chamfered-box octagon: flat front / back / sides for the 4 views
                a = k / SIDES * 2 * math.pi
                c, s = math.cos(a), math.sin(a)
                ex = math.copysign(min(1.0, abs(s) * 1.41), s); ez = math.copysign(min(1.0, abs(c) * 1.41), c)
                ring.append((mx + ex * rx, bot - yc, mz + ez * rz))
        pts.append(ring)
    # first/last ring centres for caps
    tris = []
    for i in range(len(pts) - 1):
        for k in range(SIDES):
            a0, a1 = pts[i][k], pts[i][(k + 1) % SIDES]
            b0, b1 = pts[i + 1][k], pts[i + 1][(k + 1) % SIDES]
            tris += [(a0, b0, a1), (a1, b0, b1)]
    for ring, up in ((pts[0], False), (pts[-1], True)):
        c = tuple(np.mean(ring, 0))
        for k in range(SIDES):
            p, q = ring[k], ring[(k + 1) % SIDES]
            tris.append((c, q, p) if up else (c, p, q))
    # atlas: 4 cells (S, N, E, W) each W x H
    atlas = Image.new('RGBA', (W * 8, H))
    for i, v in enumerate(VIEWS): atlas.paste(ims[v], (i * W, 0))
    atlas = atlas.crop((0, top, W * 8, bot))
    # uv by face normal: pick the view that sees the face most squarely
    P, UV = [], []
    for t in tris:
        p = [np.array(v, float) for v in t]
        n = np.cross(p[1] - p[0], p[2] - p[0]); ln = np.linalg.norm(n)
        n = n / ln if ln > 1e-9 else np.array([0, 0, 1.0])
        n = -n                                   # the ring winding faces inward: outward = -cross
        # the view whose direction is closest to this face's outward normal
        th = math.atan2(n[0], n[2])                       # 0 = front (+Z), +90 = +X
        view = int(round(th / (math.pi / 4))) % 8
        if NVIEW == 4: view = (int(round(th / (math.pi / 2))) % 4) * 2   # S / E / N / W only
        if abs(n[1]) > 0.8: view = 0                      # caps: the front view
        tv = view * math.pi / 4
        rgt = (-math.cos(tv), math.sin(tv))               # image right in model (x, z)
        for v in p:
            x, yy, z = v
            px = cx + x * rgt[0] + z * rgt[1]
            px = min(W - 0.5, max(0.5, px))
            u = (view * W + px) / (W * 8.0)
            vv = 1 - ((bot - yy) - top) / float(hpx)          # yy is height above the bottom
            P += [round(x / hpx, 4), round(yy / hpx, 4), round(z / hpx, 4)]
            UV += [round(u, 5), round(vv, 5)]
    atlas.save(OUT + 'skin_%s.png' % key, optimize=True)
    return {'file': 'assets/art3d/skin_%s.png' % key, 'p': P, 'uv': UV, 'tris': len(tris),
            'w': round(max(r[2] for r in rings) * 2 / hpx, 3), 'd': round(max(r[4] for r in rings) * 2 / hpx, 3)}

if __name__ == '__main__':
    # key=zip builds the rotations; key=zip@6 also builds walk frames key_w0..w5
    try:
        old = open(OUT + 'skin3d.js').read(); man = json.loads(old[old.index('PC.SKIN3D = ') + 12:old.rindex(';')])
    except Exception:
        man = {}
    for arg in sys.argv[1:]:
        k, zn = arg.split('=') if '=' in arg else (arg, arg)
        nfr = 0
        if '@' in zn: zn, nfr = zn.split('@'); nfr = int(nfr)
        man[k] = build(k, zn); print(k, man[k]['tris'], 'tris', 'w', man[k]['w'], 'd', man[k]['d'])
        for f in range(nfr):
            man['%s_w%d' % (k, f)] = build('%s_w%d' % (k, f), zn, f)
    js = ('// skin3d.js - GENERATED by the scratch skin3d.py: PIXEL-SKINNED low-poly\n'
          '// bodies (lofted from the front + side silhouettes, textured with the\n'
          '// 4 pixel views). Height = 1; p = xyz per vertex, uv per vertex.\n'
          'window.PC = window.PC || {};\nPC.SKIN3D = ' + json.dumps(man, separators=(',', ':')) + ';\n')
    open(OUT + 'skin3d.js', 'w').write(js)
