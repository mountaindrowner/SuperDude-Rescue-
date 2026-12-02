"""Pack PixelLab 8-direction character zips into sprite-sheet atlases for the
3D build. One atlas per character: rows = 8 directions (S,SE,E,NE,N,NW,W,SW),
cols = walk frames (6). Uniform cell = union bbox of every frame (+1px pad),
bottom-aligned so the feet stay put. Writes assets/art3d/<key>.png and
assets/art3d/manifest3d.js.
  python pack3d.py danny fry ...
"""
import sys, os, io, json, zipfile
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = '/home/user/SuperDude-Rescue-/assets/art3d/'
DIRS8 = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west']
NF = 6
# max cell edge per key (nearest downscale if the art is bigger) - keeps the
# chunky low-res look and the atlas small
# turntable-only subjects: the walk template turned these into humanoids,
# so they use their clean rotations (and hop in code). Edge-on views of a
# flat pretzel are swapped for the 3/4 view.
STATIC = {'pretzel': {'east': 'south-east', 'west': 'south-west'}, 'hotdog': {}}
CAP = {'danny': 92, 'fry': 48, 'popcorn': 48, 'hotdog': 56, 'toast': 56, 'pretzel': 72, 'frank': 112}

# the crew (v0.93.0): generated from SIDE-VIEW references, PixelLab rotated
# the labels a quarter turn (its 'south' is really east, 'east' is north...)
# and doubled a few views. True direction -> (source label, mirror?).
CREW_MAP = {'south': ('south-west', 0), 'south-west': ('west', 0), 'east': ('south', 0),
            'north-east': ('south-east', 0), 'north': ('east', 0),
            'west': ('south', 1), 'north-west': ('south-east', 1), 'south-east': ('west', 1)}
REMAP = {k: CREW_MAP for k in ('victoria', 'josh', 'kevin', 'carlos', 'nayah')}

def frames_for(z, key=None):
    if key in REMAP:
        raw = frames_raw(z)
        out = {}
        for d in DIRS8:
            src, flip = REMAP[key][d]
            out[d] = [im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im for im in raw[src]]
        return out
    return frames_raw(z, key)

def frames_raw(z, key=None):
    names = z.namelist()
    meta = json.loads(z.read([n for n in names if n.endswith('metadata.json')][0]))
    st = meta['states'][0]['frames']
    rot = st['rotations']
    walk = {}
    # several walk groups (HD heroes: a full template walk + skeleton-v3 FIX
    # groups that redo only the directions that drifted): per direction, the
    # group with the FEWEST directions wins - that is the fix
    groups = [(len(adict), akey, adict) for akey, adict in st.get('animations', {}).items() if akey.startswith('walk')]
    for n, akey, adict in sorted(groups):
        for d, lst in adict.items(): walk.setdefault(d, lst)
    out = {}
    if key in STATIC:
        for d in DIRS8:
            src = STATIC[key].get(d, d)
            out[d] = [Image.open(io.BytesIO(z.read(rot[src]))).convert('RGBA')] * NF
        return out
    for d in DIRS8:
        lst = walk.get(d)
        if lst: out[d] = [Image.open(io.BytesIO(z.read(p))).convert('RGBA') for p in lst[:NF]]
        else: out[d] = [Image.open(io.BytesIO(z.read(rot[d]))).convert('RGBA')] * NF
        while len(out[d]) < NF: out[d].append(out[d][len(out[d]) % len(out[d])])
    return out

def alpha_clean(im):
    a = im.getchannel('A').point(lambda v: 255 if v >= 128 else 0)
    im.putalpha(a); return im

def pack(key, src=None):
    # 'danny=hd': the HD hero (hero_hd.py, option D): zips/pc3dhd_<key>.zip,
    # true-south views (no crew remap), no size cap
    hd = src == 'hd'
    z = zipfile.ZipFile(os.path.join(HERE, 'zips', ('pc3dhd_%s.zip' % key) if hd else ('pc3d_%s.zip' % (src or key))))
    fr = frames_for(z, key if not src else src)
    W, H = fr['south'][0].size
    x0, y0, x1, y1 = W, H, 0, 0
    for d in DIRS8:
        for im in fr[d]:
            bb = alpha_clean(im.copy()).getbbox()
            if not bb: continue
            x0 = min(x0, bb[0]); y0 = min(y0, bb[1]); x1 = max(x1, bb[2]); y1 = max(y1, bb[3])
    # symmetric horizontally around the frame centre so the pivot is the middle
    half = max(W / 2 - x0, x1 - W / 2)
    x0 = int(W / 2 - half) - 1; x1 = int(W / 2 + half) + 1
    y0 = max(0, y0 - 1); y1 = min(H, y1 + 1)
    cw, ch = x1 - x0, y1 - y0
    cap = 512 if hd else CAP.get(key, 96)
    sc = min(1.0, cap / float(max(cw, ch)))
    ow, oh = max(1, int(round(cw * sc))), max(1, int(round(ch * sc)))
    sheet = Image.new('RGBA', (ow * NF, oh * 8))
    for r, d in enumerate(DIRS8):
        for c, im in enumerate(fr[d]):
            cell = alpha_clean(im.crop((x0, y0, x1, y1)))
            if sc < 1: cell = cell.resize((ow, oh), Image.NEAREST)
            sheet.alpha_composite(cell, (c * ow, r * oh))
    os.makedirs(OUT, exist_ok=True)
    sheet.save(OUT + key + '.png', optimize=True)
    out = {'file': 'assets/art3d/%s.png' % key, 'cw': ow, 'ch': oh, 'cols': NF, 'rows': 8}
    # fig: the share of the cell the BODY fills (tallest south frame) - the game
    # sizes every hero by this so they all stand as tall as Danny's 3D model
    hs = []
    for c in range(NF):
        bb = sheet.crop((c * ow, 0, (c + 1) * ow, oh)).getbbox()
        if bb: hs.append(bb[3] - bb[1])
    out['fig'] = round(max(hs) / float(oh), 3) if hs else 1.0
    if key in STATIC and not src: out['hop'] = 1
    if hd: out['hd'] = 1
    return out

if __name__ == '__main__':
    mpath = OUT + 'manifest3d.json'
    try: man = json.load(open(mpath))
    except Exception: man = {}
    for k in sys.argv[1:]:
        src = None
        if '=' in k: k, src = k.split('=')
        try:
            man[k] = pack(k, src); print(k, man[k])
        except Exception as e:
            print('FAILED', k, e)
    json.dump(man, open(mpath, 'w'), indent=1, sort_keys=True)
    js = ('// manifest3d.js - GENERATED by the scratch packer (pack3d.py). 8-direction\n'
          '// walk atlases for the 3D build: rows S,SE,E,NE,N,NW,W,SW; cols = frames.\n'
          'window.PC = window.PC || {};\nPC.ART3D = ' + json.dumps(man, indent=1, sort_keys=True) + ';\n')
    open(OUT + 'manifest3d.js', 'w').write(js)
