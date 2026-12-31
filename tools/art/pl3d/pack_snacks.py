"""Pack the PixelLab snack characters (snacks_pb.py) into the game's sprite sheets.
One atlas per snack: 8 rows (PixelLab order S SE E NE N NW W SW), column 0 = the standing
rotation, then the walk frames when the character has a walk animation. Every pixel is solid or
clear (alpha >= 90 kept), so the game can cut instead of blend. Writes
  snack_sheets/<key>.png (to look at)     src3d/snacksheets3d.js (PC3.SNACK_SHEETS, each with its picture as a data URI)
The picks (which look of each snack) live in snack_picks.json: {"apple": "A", ...}.
  python pack_snacks.py
"""
import os, io, json, zipfile, re, base64
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
OUT = os.path.join(HERE, 'snack_sheets'); os.makedirs(OUT, exist_ok=True)      # v0.99.85 kept here; the game gets them inside the JS (the claude.ai page holds 512 files)
JS = os.path.join(ROOT, 'src3d', 'snacksheets3d.js')
DIRS8 = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west']
PICKS = os.path.join(HERE, 'snack_picks.json')

def clean(im):
    im = im.convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            px[x, y] = (p[0], p[1], p[2], 255) if p[3] >= 90 else (0, 0, 0, 0)
    return im

def read(zpath):
    z = zipfile.ZipFile(zpath); rot, walk = {}, {}
    for n in z.namelist():
        low = n.lower()
        if not low.endswith('.png'): continue
        im = Image.open(io.BytesIO(z.read(n)))
        if '/rotations/' in low:
            d = os.path.basename(low)[:-4]
            if d in DIRS8: rot[d] = clean(im)
        m = re.search(r'animations/([^/]*walk[^/]*)/([a-z-]+)/frame_(\d+)\.png$', low)
        if m and m.group(2) in DIRS8: walk.setdefault(m.group(2), []).append((int(m.group(3)), clean(im)))
    for d in walk: walk[d] = [im for _, im in sorted(walk[d], key=lambda t: t[0])]
    return rot, walk

def round_head(im):
    """the round head only (PixelLab always adds arms and legs): a circle fitted to the top of the drawing"""
    b = im.getbbox(); px = im.load(); best = (0, 0)
    for y in range(b[1], b[1] + int((b[3] - b[1]) * 0.5)):
        xs = [x for x in range(b[0], b[2]) if px[x, y][3]]
        if xs and xs[-1] - xs[0] > best[0]: best = (xs[-1] - xs[0], xs[0])
    r = (best[0] + 1) / 2; cx = best[1] + r - 0.5; cy = b[1] + r - 0.5; o = im.copy(); q = o.load()
    for y in range(im.height):
        for x in range(im.width):
            d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
            if d > r + 0.6: q[x, y] = (0, 0, 0, 0)
            elif d > r - 0.7 and q[x, y][3]: q[x, y] = (24, 8, 20, 255)
    return o.crop(o.getbbox())

# v0.99.87 THE BIG GUMMY WORM (Mark: it slithers): 'frosting' is only its HEAD; the body is this strip of five sugar-dusted
# jelly segments (one colour a column) that run3d draws trailing behind it
SEG = [(255, 122, 74), (255, 180, 58), (242, 224, 106), (90, 208, 122), (74, 168, 240)]
def segments():
    d = 26; at = Image.new('RGBA', (d * 5, d * 8)); px = at.load(); c = (d - 1) / 2
    for k, col in enumerate(SEG):
        for row in range(8):
            for y in range(d):
                for x in range(d):
                    q = ((x - c) ** 2 + (y - c) ** 2) ** 0.5
                    if q > c + 0.3: continue
                    f = 1.32 if ((x - c + 4) ** 2 + (y - c + 5) ** 2) ** 0.5 < 4 else 0.68 if q > c - 3 and y > c else 0.86 if y > c + 3 else 1.0
                    p = tuple(min(255, int(v * f)) for v in col)
                    if q > c - 1.2: p = (24, 8, 20)
                    elif (x * 7 + y * 13 + k * 5) % 29 == 0: p = (255, 255, 255)
                    px[k * d + x, row * d + y] = p + (255,)
    at.save(os.path.join(OUT, 'wormseg.png'), optimize=True)
    data = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(OUT, 'wormseg.png'), 'rb').read()).decode()
    return {'data': data, 'fw': d, 'fh': d, 'foot': 0, 'cols': 5, 'walk': [0, 0], 'fps': 10, 'h': d, 'part': 1}

# v1.1.0 a WALK MADE BY HAND for a snack that only has its eight standing drawings: six frames, the feet (the lowest
# rows, cut in two halves) step in turn, the body bobs and leans over the foot that is down
def step_frames(im, cut=0.17):
    b = im.getbbox(); w, h = im.size; fh = max(4, round((b[3] - b[1]) * cut)); y0 = b[3] - fh
    feet = im.crop((0, y0, w, h)); px = feet.load(); xs = [x for x in range(w) if any(px[x, y][3] for y in range(max(1, fh // 2), feet.height))]
    mid = (xs[0] + xs[-1] + 1) // 2 if xs else w // 2; halves = [(0, mid), (mid, w)]; lift = max(2, round((b[3] - b[1]) * 0.06)); out = []
    for left, right, bob, lean in [(1, 0, 0, 1), (2, 0, 2, 1), (1, 0, 1, 0), (0, 1, 0, -1), (0, 2, 2, -1), (0, 1, 1, 0)]:
        f = Image.new('RGBA', im.size)
        for (a, z), up in zip(halves, (left, right)):
            f.alpha_composite(feet.crop((a, 0, z, feet.height)), (a, y0 - (0, lift // 2 + 1, lift)[up]))
        body = im.crop((0, 0, w, y0)); f.alpha_composite(im.crop((0, y0 - 3, w, y0)), (0, y0 - 3))
        g = Image.new('RGBA', im.size); g.paste(body, (lean, -bob if b[1] >= bob else -b[1])); f.alpha_composite(g); out.append(f)
    return out

def pack(key, zpath):
    rot, walk = read(zpath)
    if not walk and key != 'frosting': walk = {d: step_frames(im) for d, im in rot.items()}
    if key == 'frosting': rot = {d: round_head(im) for d, im in rot.items()}; walk = {}
    nwalk = min([len(walk.get(d, [])) for d in DIRS8]) if walk else 0
    imgs = list(rot.values()) + [im for d in walk for im in walk[d]]
    fw = max(im.width for im in imgs); fh = max(im.height for im in imgs)
    cols = 1 + nwalk
    atlas = Image.new('RGBA', (cols * fw, 8 * fh))
    def put(im, c, r):     # centred across, bottom-aligned: feet stay on the same row in every frame
        atlas.alpha_composite(im, (c * fw + (fw - im.width) // 2, r * fh + (fh - im.height)))
    for r, d in enumerate(DIRS8):
        if d in rot: put(rot[d], 0, r)
        for i in range(nwalk): put(walk[d][i], 1 + i, r)
    # the foot: the lowest solid row of the south rotation, counted up from the cell bottom
    ref = walk['south'][0] if nwalk else rot['south']      # the walk frames are drawn a little bigger: measure those
    s = Image.new('RGBA', (fw, fh)); s.alpha_composite(ref, ((fw - ref.width) // 2, fh - ref.height))
    bb = s.getbbox(); foot = fh - bb[3] if bb else 0
    atlas.quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(OUT, key + '.png'), optimize=True) if len(set(atlas.getdata())) <= 255 else atlas.save(os.path.join(OUT, key + '.png'), optimize=True)
    data = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(OUT, key + '.png'), 'rb').read()).decode()
    return {'data': data, 'fw': fw, 'fh': fh, 'foot': foot, 'cols': cols, 'walk': [1, nwalk] if nwalk else [0, 0], 'fps': 10, 'h': (bb[3] - bb[1]) if bb else fh}

if __name__ == '__main__':
    picks = json.load(open(PICKS)) if os.path.exists(PICKS) else {}
    sheets = {}
    for key, v in sorted(picks.items()):
        src, v = v.split(':') if ':' in v else (key, v)      # 'drumstick:A' = another drawing under this game key
        zp = os.path.join(HERE, 'zips', 'pc_snack_%s_%s.zip' % (src, v))
        if not os.path.exists(zp): print('missing', zp); continue
        sheets[key] = pack(key, zp)
        if key == 'frosting': sheets['wormseg'] = segments()
        print(key, v, {k: x for k, x in sheets[key].items() if k != 'data'}, len(sheets[key]['data']) // 1024, 'KB')
    with open(JS, 'w') as f:
        f.write('// snacksheets3d.js - GENERATED by tools/art/pl3d/pack_snacks.py (do not edit): the PixelLab\n')
        f.write('// snack sprite sheets (8 direction rows, column 0 standing, then the walk frames). sprites3d.js draws them.\n')
        f.write('window.PC3 = window.PC3 || {};\nPC3.SNACK_SHEETS = ' + json.dumps(sheets, indent=1) + ';\n')
    print('wrote', JS)
