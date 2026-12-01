"""One SUPER DUDE DANNY per PixelLab option, for Mark to compare.
Art leads, text stays minimal. Outputs land in OUT/<opt>_*.png.
  python danny_options.py B C D      (A and E need no generation)
"""
import sys, os, io, json, base64, time, zipfile, threading
sys.path.insert(0, '/home/user/SuperDude-Rescue-/tools/art/pl3d')
import pl3d2 as P
from PIL import Image
OUT = os.path.dirname(os.path.abspath(__file__)) + '/opts'
os.makedirs(OUT, exist_ok=True)
REPO = '/home/user/SuperDude-Rescue-/'

def b64(im):
    buf = io.BytesIO(); im.save(buf, 'PNG')
    return {'type': 'base64', 'base64': base64.b64encode(buf.getvalue()).decode()}
def crop(im): return im.crop(im.getbbox())
def pad(im, w, h, floor=2):
    c = Image.new('RGBA', (w, h)); c.alpha_composite(im, ((w - im.width) // 2, h - im.height - floor)); return c

# the ORIGINAL Danny art
M = json.load(open(REPO + 'assets/art3d/manifest3d.json'))['danny']
FRONT = crop(Image.open(REPO + 'assets/art3d/danny.png').convert('RGBA').crop((0, 0, M['cw'], M['ch'])))   # 3D front frame
SIDE = crop(Image.open(REPO + 'assets/art/char_danny_idle.png').convert('RGBA'))                          # 2D game sprite
PORT = Image.open(REPO + 'assets/art/portrait_danny.png').convert('RGBA')                                 # 128 portrait

def images_in(o, acc):
    """every base64 image anywhere in a response"""
    if isinstance(o, dict):
        if o.get('type') == 'base64' and o.get('base64'): acc.append(o['base64'])
        elif isinstance(o.get('base64'), str) and len(o['base64']) > 200: acc.append(o['base64'])
        for v in o.values(): images_in(v, acc)
    elif isinstance(o, list):
        for v in o: images_in(v, acc)
    return acc
def save_imgs(tag, resp):
    out = []
    for i, s in enumerate(images_in(resp, [])):
        im = Image.open(io.BytesIO(base64.b64decode(s))).convert('RGBA'); p = '%s/%s_%d.png' % (OUT, tag, i); im.save(p); out.append(p)
    P.log(tag, 'saved', len(out)); return out
def job(r, label):
    if r.get('background_job_id'):
        j = P.wait_job(r['background_job_id'], label)
        return j
    return r
def zip_rot(tag, cid):
    raw = P.call('GET', '/characters/%s/zip' % cid, timeout=300)
    z = zipfile.ZipFile(io.BytesIO(raw)); n = 0
    for name in z.namelist():
        if name.endswith('.png') and '/rotations/' in name:
            d = name.split('/')[-1][:-4]
            Image.open(io.BytesIO(z.read(name))).convert('RGBA').save('%s/%s_rot_%s.png' % (OUT, tag, d)); n += 1
    P.log(tag, 'rotations from zip', n)

# ---- B: v3 rotations of the ORIGINAL front frame (no redraw) -------------
def opt_B():
    r = P.call('POST', '/generate-8-rotations-v3', {'first_frame': b64(pad(FRONT, 48, 48)), 'first_frame_direction': 'south',
        'description': 'Super Dude Danny', 'no_background': True})
    j = job(r, 'B'); json.dump(j, open(OUT + '/B_job.json', 'w'))
    save_imgs('B', j.get('last_response') or j)

# ---- C: Pro create_from_concept (concept board + the original sprite as style) --
def opt_C():
    board = Image.new('RGBA', (1024, 1024), (255, 255, 255, 255))
    board.alpha_composite(PORT.resize((512, 512), Image.NEAREST), (0, 256))
    f6 = FRONT.resize((FRONT.width * 9, FRONT.height * 9), Image.NEAREST)
    board.alpha_composite(f6, (520 + (500 - f6.width) // 2, 1024 - f6.height - 40))
    board.save(OUT + '/C_concept_board.png')
    r = P.call('POST', '/create-character-pro', {'method': 'create_from_concept',
        'description': 'Super Dude Danny, the boy in the concept image, drawn exactly as shown there',
        'image_size': {'width': 128, 'height': 128}, 'view': 'low top-down', 'template_id': 'mannequin',
        'concept_image': b64(board), 'reference_image': b64(pad(SIDE, 92, 92)), 'no_background': True})
    json.dump({k: v for k, v in r.items() if k != 'images'}, open(OUT + '/C_resp.json', 'w'))
    j = job(r, 'C')
    if r.get('character_id'): zip_rot('C', r['character_id'])
    else: save_imgs('C', j.get('last_response') or j)

# ---- D: Pro Flash front image from the original sprite, then rotations ----
def opt_D(n=3, tag='D'):
    ref = pad(FRONT.resize((FRONT.width * 2, FRONT.height * 2), Image.NEAREST), 64, 96)
    ids = []
    def one(i):
        r = P.call('POST', '/create-image-pro-flash', {
            'description': 'the same boy as the style image: white lab coat, navy cap, dark goggles with cyan lenses, black shirt, blue jeans, brown shoes, a small cyan ray gun in his right hand; full body, front view, standing',
            'image_size': {'width': 128, 'height': 128}, 'no_background': True, 'seed': 201 + i,
            'style_image': {'image': b64(ref), 'size': {'width': 64, 'height': 96},
                            'usage_description': 'This IS the character. Keep his exact design, face, cap, goggles, coat and colours; only redraw him bigger with more detail.'}})
        j = job(r, tag + '%d' % i); lr = j.get('last_response') or j
        json.dump({k: (v if k not in ('images', 'image') else '...') for k, v in lr.items()} if isinstance(lr, dict) else {}, open(OUT + '/' + tag + '%d_job.json' % i, 'w'))
        save_imgs(tag + '%d' % i, lr)
        ids.append((i, lr.get('source_image_id') if isinstance(lr, dict) else None))
    th = [threading.Thread(target=one, args=(i,)) for i in range(n)]
    [t.start() for t in th]; [t.join() for t in th]
    json.dump(ids, open(OUT + '/' + tag + '_ids.json', 'w'))

def opt_D_rotate(i, tag='DD'):
    ids = dict((a, b) for a, b in json.load(open(OUT + '/' + tag + '_ids.json')))
    body = {'description': 'Super Dude Danny', 'name': 'pc3d_opts_DD_danny', 'view': 'low top-down', 'template_id': 'mannequin'}
    if ids.get(i): body['source_image_id'] = ids[i]
    else: body['first_frame'] = b64(Image.open('%s/%s%d_0.png' % (OUT, tag, i)))
    r = P.call('POST', '/create-character-pro-flash', body)
    j = job(r, 'Drot'); json.dump({'r': r}, open(OUT + '/Drot_resp.json', 'w'))
    if r.get('character_id'): zip_rot('Drot', r['character_id'])

if __name__ == '__main__':
    P.log('balance', P.call('GET', '/balance').get('subscription'))
    want = sys.argv[1:]
    if want and want[0] == 'Drot': opt_D_rotate(int(want[1]))
    else:
        th = []
        for k in want:
            f = {'B': opt_B, 'C': opt_C, 'D': opt_D, 'DD': lambda: opt_D(3, 'DD')}[k]
            def run(f=f, k=k):
                try: f()
                except Exception as e: P.log('FAILED', k, e)
            th.append(threading.Thread(target=run))
        [t.start() for t in th]; [t.join() for t in th]
    P.log('balance', P.call('GET', '/balance').get('subscription'))
