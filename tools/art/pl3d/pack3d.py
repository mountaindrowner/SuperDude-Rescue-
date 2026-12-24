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

# ---- HD animation SETS (v0.99.19): walk / run / jump rows, groups picked by id
BASE = {'walk': 'walking', 'walk2': 'walking', 'run': 'running', 'jump': 'jumping', 'jump2': 'jumping', 'slide': 'running_slide', 'slide2': 'running_slide'}
JUMP_PICK = [2, 4, 5, 5, 6, 7]          # of the 9-frame template: crouch, rise, rise, apex, fall, land (skips the smeared take-off frame)
# v0.99.92 PixelLab sometimes sends a frame back with bits EATEN AWAY (holes, broken arms). ragged() = outline length per
# body pixel: a clean figure is ~0.13-0.2, an eaten one much more. A redone direction ('jump2' / 'slide2' groups) is used
# only when its worst frame is cleaner, and a frame that is still eaten gives way to its cleanest neighbour (HEAL: frame -> stand-ins).
def ragged(im):
    a = im.getchannel('A').point(lambda v: 1 if v >= 128 else 0); w, h = a.size; p = a.tobytes(); n = sum(p); e = 0
    if not n: return 9.0
    for y in range(1, h - 1):
        r = y * w
        for x in range(1, w - 1):
            if p[r + x]: e += 4 - p[r + x - 1] - p[r + x + 1] - p[r + x - w] - p[r + x + w]
    return e / float(n)
SUIT_KEYS = tuple(h + n for h in ('danny', 'mark', 'kevin', 'carlos') for n in ('_s1', '_s2'))      # v0.99.95 suits with real parts
HEALED = ('mark',) + SUIT_KEYS                        # the other heroes' sheets were approved as they are
EATEN = 1.22                              # this many times raggeder than the direction's middle frame = eaten
HEAL = {'jump': {4: (3,), 5: (4, 3, 6), 6: (7,), 7: (6,), 2: (7,)}, 'slide': {1: (0,), 2: (3,), 3: (2,), 4: (1, 5), 5: (0, 4)}}
# frames swapped by hand, for a pose that looks wrong (DECISIONS F51), e.g. ('mark', 'slide', 'south'): {4: 1, 5: 0}
SWAP = {('mark', 'slide', 'south'): {4: 1, 5: 0}}
# a whole direction borrowed from its neighbour (F51: the white coat bunched up round, seen from behind)
ALIAS = {('danny_s1', 'slide', 'north'): 'north-west', ('danny_s2', 'slide', 'north'): 'north-west'}
def heal(key, name, d, lst):
    R = [ragged(im) for im in lst]; mid = sorted(R)[len(R) // 2]; out = list(lst)
    for i, subs in HEAL[name].items():
        if i < len(lst) and R[i] > mid * EATEN:
            best = min([j for j in subs if j < len(lst)] or [i], key=lambda j: R[j])
            if R[best] < R[i] * 0.92: out[i] = lst[best]; print('  healed', key, name, d, 'frame', i, '<-', best, '%.2f -> %.2f' % (R[i], R[best]))
    for i, j in SWAP.get((key, name, d), {}).items(): out[i] = lst[j]
    return out
def cleaner(a, b):                        # two takes of one direction: the one whose worst frame is cleaner
    if not b: return a
    return b if max(ragged(i) for i in b) < max(ragged(i) for i in a) else a
def hd_sets(z, key):
    try: A = json.load(open(os.path.join(HERE, 'state_hd2.json'))).get(key, {}).get('anims', {})
    except Exception: A = {}
    if not A: return None
    names = z.namelist()
    meta = json.loads(z.read([n for n in names if n.endswith('metadata.json')][0]))
    st = meta['states'][0]['frames']; an = st.get('animations', {}); rot = st['rotations']
    def group(purpose):
        g = A.get(purpose)
        if not g: return None
        base, gid = BASE[purpose], g['group'] or ''
        k = base + '-' + gid[:8]
        if k in an: return an[k]
        # PixelLab leaves ONE group of a name unsuffixed: it is ours when our
        # suffix is absent (every other group of that name carries its own)
        return an.get(base)
    def img(p): return Image.open(io.BytesIO(z.read(p))).convert('RGBA')
    out = {}
    if key in SUIT_KEYS:                    # a direction PixelLab never drew used to fall back to a frozen, shifted picture, silently
        gone = [(q, d) for q in ('walk', 'run', 'jump', 'slide') for d in DIRS8 if d not in (group(q) or {})]
        if gone: raise RuntimeError('missing: %s' % gone)
    walk = group('walk2') or group('walk')
    legacy = frames_raw(z, key)
    out['walk'] = {d: ([img(p) for p in walk[d][:NF]] if walk and d in walk else legacy[d]) for d in DIRS8}
    run = group('run')
    if run: out['run'] = {d: ([img(p) for p in run[d][:NF]] if d in run else out['walk'][d]) for d in DIRS8}
    jump = group('jump')
    if jump:
        # feet on the walk's ground line: the game's hop physics sets the height
        base_y = max(im.getbbox()[3] for d in DIRS8 for im in out['walk'][d] if im.getbbox())
        out['jump'] = {}
        for d in DIRS8:
            lst = [img(p) for p in jump[d]] if d in jump else [img(rot[d])] * 9
            if key in HEALED: lst = heal(key, 'jump', d, cleaner(lst, [img(p) for p in (group('jump2') or {}).get(d, [])]))
            pick = [lst[min(i, len(lst) - 1)] for i in JUMP_PICK]
            fr = []
            for im in pick:
                bb = im.getbbox(); c = Image.new('RGBA', im.size)
                if bb: c.alpha_composite(im, (0, base_y - bb[3]))
                fr.append(c)
            out['jump'][d] = fr
    slide = group('slide')
    if slide and all(d in slide for d in DIRS8):
        base_y = max(im.getbbox()[3] for d in DIRS8 for im in out['walk'][d] if im.getbbox())
        out['slide'] = {}
        for d in DIRS8:
            fr = []
            sl = [img(p) for p in slide[d][:NF]]
            if key in HEALED: sl = heal(key, 'slide', d, cleaner(sl, [img(p) for p in (group('slide2') or {}).get(d, [])[:NF]]))
            for im in sl:
                bb = im.getbbox(); c = Image.new('RGBA', im.size)
                if bb: c.alpha_composite(im, (0, base_y - bb[3]))      # on the ground line
                fr.append(c)
            out['slide'][d] = fr
    for (kk, q, d), src in ALIAS.items():
        if kk == key and q in out: out[q][d] = list(out[q][src])
    for k in out:
        for d in DIRS8:
            while len(out[k][d]) < NF: out[k][d].append(out[k][d][len(out[k][d]) % len(out[k][d])])
    return out

def tall(path, m):
    # a hero's own height, head to feet, in px: the middle columns of the 12 walk frames seen from the front and the back, so
    # wings, coils and jetpack tubes do not count (v0.99.95)
    at = Image.open(path).convert('RGBA'); PW = at.width // m['cw']; hs = []
    for r in (0, 4):
        for c in range(NF):
            kk = r * NF + c; x, y = (kk % PW) * m['cw'], (kk // PW) * m['ch']; mid = x + m['cw'] // 2
            hd = at.crop((mid - 8, y, mid + 8, y + m['ch'])).getbbox(); al = at.crop((x, y, x + m['cw'], y + m['ch'])).getbbox()
            if hd and al: hs.append(al[3] - hd[1])
    return sum(hs) / float(len(hs))
def suit_fig(key, out, man):
    # the suit's `fig`, so that the hero is exactly as tall in it as in plain clothes
    b = key.split('_')[0]; B = man[b]
    return round(B['fig'] * (tall(OUT + key + '.png', out) / out['ch']) / (tall(OUT + b + '.png', B) / B['ch']), 4)

def alpha_clean(im):
    a = im.getchannel('A').point(lambda v: 255 if v >= 128 else 0)
    im.putalpha(a); return im

def pack(key, src=None):
    # 'danny=hd': the HD hero (hero_hd.py, option D): zips/pc3dhd_<key>.zip,
    # true-south views (no crew remap), no size cap
    hd = src == 'hd'
    z = zipfile.ZipFile(os.path.join(HERE, 'zips', ('pc3dhd_%s.zip' % key) if hd else ('pc3d_%s.zip' % (src or key))))
    sets = hd_sets(z, key) if hd else None
    if sets:
        order = [k for k in ('walk', 'run', 'jump', 'slide') if k in sets]
        fr = {}
        for i, k in enumerate(order):
            for d in DIRS8: fr[(i, d)] = sets[k][d]
    else:
        order = ['walk']
        base_fr = frames_for(z, key if not src else src)
        fr = {(0, d): base_fr[d] for d in DIRS8}
    W, H = fr[(0, 'south')][0].size
    x0, y0, x1, y1 = W, H, 0, 0
    for kd in fr:
        for im in fr[kd]:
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
    # v0.99.21: a sheet over ~4000 px tall breaks on GPUs with a 4096 texture
    # limit - lay the cells out WIDE (12 a row). The sprite manager numbers cells
    # left-to-right, top-to-bottom, so logical index (row * 6 + col) still works.
    total = 8 * len(order) * NF
    PW = NF if oh * 8 * len(order) <= 2048 else NF * 2
    sheet = Image.new('RGBA', (ow * PW, oh * ((total + PW - 1) // PW)))
    for i in range(len(order)):
        for r, d in enumerate(DIRS8):
            for c, im in enumerate(fr[(i, d)]):
                cell = alpha_clean(im.crop((x0, y0, x1, y1)))
                if sc < 1: cell = cell.resize((ow, oh), Image.NEAREST)
                kk = (i * 8 + r) * NF + c
                sheet.alpha_composite(cell, ((kk % PW) * ow, (kk // PW) * oh))
    os.makedirs(OUT, exist_ok=True)
    sheet.save(OUT + key + '.png', optimize=True)
    out = {'file': 'assets/art3d/%s.png' % key, 'cw': ow, 'ch': oh, 'cols': NF, 'rows': 8 * len(order)}
    if len(order) > 1: out['anims'] = {k: {'row': i * 8, 'n': NF} for i, k in enumerate(order)}
    # cyc (v0.99.23): how far one walk / run cycle carries the hero, as a share of
    # the cell height - from the side views: 2 x (widest feet gap - feet together)
    for k in ('walk', 'run'):
        if k not in order: continue
        i = order.index(k); steps = []
        for r in (2, 6):                       # E + W rows
            spreads = []
            for c in range(NF):
                kk = (i * 8 + r) * NF + c
                ce = sheet.crop(((kk % PW) * ow, (kk // PW) * oh, (kk % PW + 1) * ow, (kk // PW + 1) * oh))
                bb = ce.getbbox()
                if not bb: continue
                fh = bb[3] - bb[1]
                band = ce.crop((0, bb[3] - max(4, int(fh * 0.08)), ow, bb[3])).getbbox()
                if band: spreads.append(band[2] - band[0])
            if spreads: steps.append(max(spreads) - min(spreads))
        if steps and 'anims' in out: out['anims'][k]['cyc'] = round(2 * sum(steps) / len(steps) / float(oh), 3)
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
            man[k] = pack(k, src)
            if k in SUIT_KEYS: man[k]['fig'] = suit_fig(k, man[k], man)
            print(k, man[k])
        except Exception as e:
            print('FAILED', k, e)
    json.dump(man, open(mpath, 'w'), indent=1, sort_keys=True)
    js = ('// manifest3d.js - GENERATED by the scratch packer (pack3d.py). 8-direction\n'
          '// walk atlases for the 3D build: rows S,SE,E,NE,N,NW,W,SW; cols = frames.\n'
          'window.PC = window.PC || {};\nPC.ART3D = ' + json.dumps(man, indent=1, sort_keys=True) + ';\n')
    open(OUT + 'manifest3d.js', 'w').write(js)
