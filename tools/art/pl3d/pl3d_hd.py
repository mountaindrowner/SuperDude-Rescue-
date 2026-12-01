"""REJECTED APPROACH - DO NOT RERUN AS IS (2026-12-01).
Mark on the results: "Kevin looks ridiculous and they're not at all the same as
the original... what are you prompting". /resize from the tiny (~18x45) 3D
front frames to 100x150 makes the model INVENT the hero from the text prompt:
identity drifts (new faces, builds, hair, grins). ~35 generations spent, none
shipped. Next: an approval gate (candidate front images from the original 2D
sprite + portrait, Mark picks, THEN rotations + walk) - see HANDOVER.md.

HD heroes for the 3D build (v1.0 HD pass, Mark: "Go for the sprites").
The v0.93.0 crew sprites are ~30-42 x 50 px a frame, tiny at 1080p. Per hero:
  1. REFERENCE: the hero's front (south) frame from the current 3D atlas,
     redrawn ~3x by PixelLab /resize (pixel-art aware: adds detail instead
     of fat pixels). Saved to refs/<hero>_ref.png (resumable).
  2. ROTATIONS: /create-character-v3 with that south reference -> 8 views.
  3. WALK: /animate-character template 'walk' for all 8 directions.
  4. ZIP: /characters/{id}/zip -> zips/pc3dhd_<hero>.zip (pack with pack3d.py --hd)
Resumable through state3d_hd.json. Needs a Python with Pillow:
  python pl3d_hd.py danny            python pl3d_hd.py   (all six)
"""
import sys, os, io, json, base64
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
os.environ.setdefault('PL_STATE', os.path.join(HERE, 'state3d_hd.json'))
import pl3d2 as P
from PIL import Image
ATLAS = '/home/user/SuperDude-Rescue-/assets/art3d/'
REFS = os.path.join(HERE, 'refs'); os.makedirs(REFS, exist_ok=True)
os.makedirs(os.path.join(HERE, 'zips'), exist_ok=True)
REF_H = 150                                   # reference height (px); the v3 model keeps about this size
STYLE = ', 16-bit SNES era pixel art hero, clean dark outline, friendly confident look, kid friendly'
HEROES = {
    'danny':    'SUPER DUDE DANNY, a young scientist hero in a long WHITE lab coat over a black t-shirt, a navy blue cap, dark goggles with cyan lenses, blue jeans, brown shoes, holding a small cyan shrink ray gadget',
    'victoria': 'VICTORIA, a slim smart teen girl, front view, both arms relaxed at her sides, long red-brown hair in a high ponytail with a purple ribbon headband, light blue shirt with a dark navy vest, blue jeans, brown boots, a small green gadget clipped onto her belt',
    'josh':     'JOSH, a friendly young zookeeper, brown safari hat, khaki shirt with rolled sleeves, khaki pants, brown boots, a coiled rope lasso at his hip',
    'kevin':    'KEVIN, a calm young rescue captain with dark brown skin, short black hair, navy blue uniform jacket with a red shoulder patch, dark pants, black boots',
    'carlos':   'CARLOS, a cheerful young galaxy guide, orange-yellow hoodie with the hood up, blue jumpsuit, white sneakers, a big tan hiking backpack with a blue bedroll on top',
    'nayah':    'NAYAH, a slim kind young nature expert, front view, arms relaxed at her sides, long brown hair in a ponytail hanging down her back, blue denim overalls over a light shirt, brown boots, a brown canvas backpack worn on her back with straps over her shoulders',
}
DIRS8 = P.DIRS8

def b64(im):
    buf = io.BytesIO(); im.save(buf, 'PNG')
    return {'type': 'base64', 'base64': base64.b64encode(buf.getvalue()).decode()}

def south_frame(key):
    m = json.load(open(ATLAS + 'manifest3d.json'))[key]
    at = Image.open(ATLAS + key + '.png').convert('RGBA')
    fr = at.crop((0, 0, m['cw'], m['ch']))          # row 0 = south, col 0
    return fr.crop(fr.getbbox())

def make_ref(key, s, st):
    out = os.path.join(REFS, key + '_ref.png')
    if os.path.exists(out): return Image.open(out).convert('RGBA')
    src = south_frame(key)
    # a roomy canvas (a narrow one makes the model draw a tiny figure); /resize
    # keeps both sizes within 200x200. Reroll until the hero fills the height.
    best = None
    for attempt in range(int(os.environ.get('PL_TRIES', 4))):
        w = 100
        r = P.call('POST', '/resize', {
            'description': 'ONE full-body character standing upright, filling the whole frame from head to feet, facing the viewer, ' + HEROES[key] + ' (any bag or backpack is worn on the back)' + STYLE,
            'reference_image': b64(src), 'reference_image_size': {'width': src.width, 'height': src.height},
            'target_size': {'width': w, 'height': REF_H}, 'view': 'low top-down', 'direction': 'south', 'no_background': True})
        img = r.get('image') or (r.get('images') or [None])[0]
        if not img and r.get('background_job_id'):
            j = P.wait_job(r['background_job_id'], key + ' resize')
            res = j.get('last_response') or j.get('result') or j
            img = res.get('image') or (res.get('images') or [None])[0]
        cand = Image.open(io.BytesIO(base64.b64decode(img['base64']))).convert('RGBA')
        bb = cand.getbbox(); hgt = bb[3] - bb[1] if bb else 0
        P.log(key, 'resize attempt', attempt, 'figure height', hgt)
        if not best or hgt > best[0]: best = (hgt, cand)
        if hgt >= REF_H * 0.82: break
    im = best[1]
    # clean alpha halos, then pad to a square with a little floor margin
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            if p[3] < 90: px[x, y] = (0, 0, 0, 0)
            elif p[3] < 255: px[x, y] = (p[0], p[1], p[2], 255)
    im = im.crop(im.getbbox())
    side = max(im.width, im.height) + 12
    can = Image.new('RGBA', (side, side)); can.alpha_composite(im, ((side - im.width) // 2, side - im.height - 6))
    can.save(out)
    P.log(key, 'reference', im.size, '->', out)
    return can

def do_hero(key, st):
    s = st.setdefault(key, {})
    ref = make_ref(key, s, st)
    name = 'pc3dhd_' + key
    if not s.get('char'):
        cid = P.find_by_name(name)
        if cid: P.log(key, 'found existing', cid)
        else:
            r = P.call('POST', '/create-character-v3', {
                'description': HEROES[key] + STYLE, 'reference_image': b64(ref), 'n_directions': 8,
                'view': 'low top-down', 'name': name, 'no_background': True, 'template_id': 'mannequin'})
            cid = r['character_id']; s['create_job'] = r.get('background_job_id'); P.save(st)
            P.log(key, 'creating', cid)
            if s.get('create_job'): P.wait_job(s['create_job'], key + ' create')
        s['char'] = cid; P.save(st)
    P.animate(key, s['char'], DIRS8, s, st)
    # pl3d2.fetch_zip writes pc3d_<key>.zip: rename to the HD name
    src = os.path.join(HERE, 'zips', 'pc3d_%s.zip' % key)
    if os.path.exists(src): os.replace(src, os.path.join(HERE, 'zips', 'pc3dhd_%s.zip' % key))

if __name__ == '__main__':
    import threading
    want = sys.argv[1:] or list(HEROES)
    st = P.load()
    P.log('balance', P.call('GET', '/balance').get('subscription'))
    lock = threading.Lock(); save0 = P.save
    P.save = lambda s: (lock.acquire(), save0(s), lock.release())
    def one(k):
        try: do_hero(k, st)
        except Exception as e: P.log('FAILED', k, e)
    th = [threading.Thread(target=one, args=(k,)) for k in want]
    for t in th: t.start()
    for t in th: t.join()
    P.log('balance', P.call('GET', '/balance').get('subscription'))
    P.log('ALL DONE')
