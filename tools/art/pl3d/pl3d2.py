"""PixelLab pipeline for the 3D Main Street: 8-direction characters + walk cycles.
Resumable: state.json keeps character ids and job ids; reruns skip finished steps.
  python pl3d.py            (all)      python pl3d.py fry pretzel   (some)
"""
import os, sys, json, time, base64, io, urllib.request, urllib.error
from PIL import Image
K = os.environ['PIXELLAB_API_KEY']
API = 'https://api.pixellab.ai/v2'
HERE = os.path.dirname(os.path.abspath(__file__))
STATE = os.environ.get('PL_STATE') or os.path.join(HERE, 'state3d.json')
ART = '/home/user/SuperDude-Rescue-/assets/art/'
DIRS8 = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west']

def log(*a): print(time.strftime('%H:%M:%S'), *a, flush=True)
def load():
    try: return json.load(open(STATE))
    except Exception: return {}
def save(s): json.dump(s, open(STATE, 'w'), indent=1)

def call(method, path, body=None, timeout=120):
    for i in range(8):
        try:
            data = json.dumps(body).encode() if body is not None else None
            r = urllib.request.Request(API + path, data=data, method=method,
                headers={'Authorization': 'Bearer ' + K, 'Content-Type': 'application/json'})
            raw = urllib.request.urlopen(r, timeout=timeout).read()
            return json.loads(raw) if raw[:1] in (b'{', b'[') else raw
        except urllib.error.HTTPError as e:
            msg = e.read()[:400]
            if e.code in (400, 401, 402, 403, 404, 422): raise RuntimeError('%s %s %s' % (e.code, path, msg))
            log('retry', path, e.code, msg[:120]); time.sleep(4 * (i + 1))
        except Exception as e:
            log('retry', path, e); time.sleep(4 * (i + 1))
    raise RuntimeError('gave up ' + path)

def wait_job(jid, label):
    t0 = time.time()
    while True:
        j = call('GET', '/background-jobs/' + jid)
        st = j.get('status')
        if st in ('completed', 'succeeded', 'done', 'success'): return j
        if st in ('failed', 'error', 'cancelled'): raise RuntimeError('job failed %s %s' % (label, json.dumps(j)[:300]))
        if time.time() - t0 > 1800: raise RuntimeError('job timeout ' + label)
        time.sleep(8)

def b64img(path, scale):
    im = Image.open(path).convert('RGBA')
    if scale != 1: im = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
    # pad to square with a little margin
    side = max(im.width, im.height) + 8
    can = Image.new('RGBA', (side, side)); can.alpha_composite(im, ((side - im.width) // 2, side - im.height - 4))
    buf = io.BytesIO(); can.save(buf, 'PNG')
    return {'type': 'base64', 'base64': base64.b64encode(buf.getvalue()).decode()}

def find_by_name(name):
    off = 0
    while True:
        d = call('GET', '/characters?limit=100&offset=%d' % off)
        for c in d.get('characters', []):
            if c.get('name') == name: return c['id']
        if len(d.get('characters', [])) < 100: return None
        off += 100

# ---- the jobs --------------------------------------------------------
SUBJECTS2 = {
    'hotdog2':  ('enemy_d1_hotdog_walk_1.png', 3, 'a hot dog in a soft bun lying sideways, red sausage with a yellow mustard zigzag, walking on two short stubby legs under the bun, small angry cartoon eyes and a hungry grin on the front end of the sausage, goofy cute slightly menacing, kid friendly, chunky pixel art with dark outline'),
    'pretzel2': ('enemy_d1_pretzel_walk_1.png', 2, 'a big golden-brown twisted pretzel standing upright like a brute, white salt crystals, two short thick stubby legs at the bottom, mean cartoon eyes and a grumpy grin in the middle knot, goofy cute slightly menacing, kid friendly, chunky pixel art with dark outline'),
}
SUBJECTS = {
    # key: (reference sprite, nearest upscale, description)
    'fry':     ('enemy_d1_fry_walk_1.png', 3, 'a red french fries carton monster with golden fries sticking up like spiky hair, angry hungry face on the carton, two little legs, goofy cute slightly menacing, kid friendly, chunky pixel art'),
    'popcorn': ('enemy_d1_popcorn_walk_1.png', 3, 'a red and white striped popcorn bucket monster overflowing with fluffy popcorn, mischievous face on the bucket, two little legs, goofy cute slightly menacing, kid friendly, chunky pixel art'),
    'hotdog':  ('enemy_d1_hotdog_walk_1.png', 2, 'a hot dog in a bun monster with a mustard squiggle, hungry grin, two little running legs, goofy cute slightly menacing, kid friendly, chunky pixel art'),
    'toast':   ('enemy_d1_toast_walk_1.png', 2, 'a silver pop-up toaster monster with two slices of toast sticking out of the slots, angry face, two little legs, goofy cute slightly menacing, kid friendly, chunky pixel art'),
    'pretzel': ('enemy_d1_pretzel_walk_1.png', 1, 'a big golden-brown twisted pretzel brute monster with salt crystals, mean grin, stubby legs, goofy cute slightly menacing, kid friendly, chunky pixel art'),
    'frank':   ('boss_d1_frank_walk_1.png', 1, 'BIG FRANK, a giant angry hot dog boss in a bun with mustard, big toothy grin, stomping legs, goofy cute menacing, kid friendly, chunky pixel art'),
}

def do_subject(key, st):
    s = st.setdefault(key, {})
    name = 'pc3d_' + key
    if not s.get('char'):
        cid = find_by_name(name)
        if cid:
            log(key, 'found existing', cid)
        else:
            ref, sc, desc = (SUBJECTS2.get(key) or SUBJECTS[key])
            r = call('POST', '/create-character-v3', {
                'description': desc, 'reference_image': b64img(ART + ref, sc), 'n_directions': 8,
                'view': 'low top-down', 'name': name, 'no_background': True})
            cid = r['character_id']; s['create_job'] = r.get('background_job_id'); save(st)
            log(key, 'creating', cid)
            if s.get('create_job'): wait_job(s['create_job'], key + ' create')
        s['char'] = cid; save(st)
        log(key, 'character ready')
    animate(key, s['char'], DIRS8, s, st)

def animate(key, cid, dirs, s, st):
    if s.get('walk_done'): return
    if not s.get('walk_jobs'):
        body = {'character_id': cid, 'mode': 'template', 'template_animation_id': 'walk', 'frame_count': 4, 'directions': dirs}
        if key in SUBJECTS2:
            body = {'character_id': cid, 'mode': 'skeleton-v3', 'template_animation_id': 'walk', 'directions': dirs}
        try:
            r = call('POST', '/animate-character', body)
        except RuntimeError as e:
            if key not in SUBJECTS2: raise
            log(key, 'skeleton-v3 template refused, trying action_description', str(e)[:200])
            r = call('POST', '/animate-character', {'character_id': cid, 'mode': 'skeleton-v3',
                'action_description': 'waddling walk forward on its two stubby legs, small bounce each step', 'frame_count': 6, 'directions': dirs})
        s['walk_jobs'] = r.get('background_job_ids') or ([r['background_job_id']] if r.get('background_job_id') else [])
        save(st); log(key, 'walk jobs', len(s['walk_jobs']))
    for j in s['walk_jobs']: wait_job(j, key + ' walk')
    s['walk_done'] = True; save(st); log(key, 'walk done')
    fetch_zip(key, cid)

def fetch_zip(key, cid):
    out = os.path.join(HERE, 'zips', 'pc3d_%s.zip' % key)
    raw = call('GET', '/characters/%s/zip' % cid, timeout=300)
    open(out, 'wb').write(raw if isinstance(raw, (bytes, bytearray)) else json.dumps(raw).encode())
    log(key, 'zip saved', len(raw))

def do_danny(st):
    s = st.setdefault('danny', {})
    animate('danny', 'd5116851-3c3f-4fe7-9aaa-8898df1ea28a',
            ['south', 'south-east', 'north-east', 'north', 'north-west', 'west', 'south-west'], s, st)

if __name__ == '__main__':
    want = sys.argv[1:] or ['danny'] + list(SUBJECTS)
    SUBJECTS.update(SUBJECTS2)
    st = load()
    log('balance', call('GET', '/balance').get('subscription'))
    for k in want:
        try:
            if k == 'danny': do_danny(st)
            else: do_subject(k, st)
        except Exception as e:
            log('FAILED', k, e)
    log('balance', call('GET', '/balance').get('subscription'))
    log('ALL DONE')
