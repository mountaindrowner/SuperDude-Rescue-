"""HD heroes, OPTION D (Mark approved it on Danny, 2026-12-01).
The ORIGINAL art leads; text is only a plain list of what the sprite shows.
NEVER put a hero's name in the prompt ("Super Dude" made a caped superhero).

  python hero_hd.py fronts victoria      3 front candidates + a pick sheet (~18 gens)
  python hero_hd.py turn victoria 1      Mark's pick -> 8 directions (~2 gens)
  python hero_hd.py walk victoria        template walk, all 8 directions (~8 gens)
  python hero_hd.py zip victoria         zips/pc3dhd_<hero>.zip for pack3d.py

Steps: /create-image-pro-flash (style image = the original front frame at 2x,
usage "This IS the character...") -> /create-character-pro-flash with the
picked source_image_id -> /animate-character template 'walk'.
State: state_hd2.json. Needs a Python with Pillow.
"""
import sys, os, io, json, base64, threading
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
os.environ['PL_STATE'] = os.environ.get('HD_STATE') or os.path.join(HERE, 'state_hd2.json')     # HD_STATE: one file per hero when several run at once
import pl3d2 as P
from PIL import Image, ImageDraw, ImageFont
# several heroes can run at once (separate processes): every save MERGES this
# process's heroes into the file on disk instead of overwriting the others
_save0 = P.save
KEY = None                                   # the one hero this process works on
def _merge_save(st):
    disk = P.load()
    for k, v in st.items():
        if KEY is None or k == KEY: disk[k] = v
    _save0(disk)
P.save = _merge_save
REPO = '/home/user/SuperDude-Rescue-/'
OUT = os.environ.get('HD_OUT') or os.path.join(HERE, 'hd_out')
os.makedirs(OUT, exist_ok=True); os.makedirs(os.path.join(HERE, 'zips'), exist_ok=True)
DIRS8 = P.DIRS8
# what each ORIGINAL sprite visibly shows (no names, no personality words)
LOOK = {
    # SUPER DUDE MARK, from Mark's own picture (2026-12-23; the whole sheet is concepts/mark_concept_sheet.png)
    'mark':     'a friendly Hispanic Latino man in his thirties, light brown tan skin, short dark brown-black hair: a clean skin fade on both sides and back, longer on top with a clear side part line on one side and a slightly messy comb over swept across to the other side, a few loose strands, normal dark eyebrows, black rectangular glasses, a neat simple short mustache, light stubble, warm smile, an open long white lab coat with red and blue pens in the chest pocket, a black t-shirt with a yellow lightning bolt, blue jeans with rolled cuffs, black and white sneakers',
    'danny':    'the same young man as the style image: spiky brown hair under a red baseball cap worn backwards, black rectangular glasses, light stubble, big excited grin, a long white lab coat, black t-shirt with a white atom symbol with a yellow centre, red and blue pens in the chest pocket, cuffed blue jeans, black and white high-top sneakers',
    'josh':     'the same young man as the style image: brown wide-brim hat with a dark band, brown hair, olive-khaki shirt with rolled sleeves, olive-khaki trousers, dark brown belt, brown boots, a coiled brown rope at his hip',
    'kevin':    'the same young man as the style image: tan skin, wavy shoulder-length brown hair, big friendly smile, black t-shirt with a white winged star emblem, olive green harness straps with pouches on the chest, grey belt buckle, olive cargo pants with grey knee pads, black fingerless gloves, grey-brown combat boots, a small orange tag on his belt',
    'carlos':   'the same young man as the style image: tan skin, short dark brown hair, big friendly grin, a blue denim jacket with rolled sleeves over a mustard-yellow hoodie, a brown chest strap with green and yellow carabiners and a purple flashlight clipped on, a black camera hanging at his hip, a brown backpack with a rolled bedroll, a white telescope sticking up over his shoulder, black fingerless gloves, grey-mauve cargo pants, tan work boots',
    'victoria': 'the same girl as the style image: auburn hair in a high ponytail, purple headband, light blue-grey short-sleeve shirt, dark navy vest, a bright green gadget at her waist, purple wristband, blue jeans, dark brown boots',
}
TAIL = '; full body, front view, standing'
# Mark's CONCEPT art: when a hero has one, it leads instead of the old sprite
CONCEPT = {'danny': os.path.join(HERE, 'concepts', 'danny_concept.png'), 'kevin': os.path.join(HERE, 'concepts', 'kevin_concept.png'), 'carlos': os.path.join(HERE, 'concepts', 'carlos_concept.png'), 'mark': os.path.join(HERE, 'concepts', 'mark_concept.png')}
CONCEPT_TAIL = '; a pixel art game sprite with a dark outline, full body, front view, standing naturally with both arms relaxed down at his sides'

# SUIT UPGRADES with real PARTS (Mark, 2026-12-24: "it should change the look of the suit. So not just color ... different parts
# to the asset"). <hero>_s1 = gadgets bolted on (run level 10), <hero>_s2 = the full rig (level 20). The hero's own front is the style image.
SUITS = {
    'danny_s1': 'the same boy as the style image with the same face, glasses, spiky brown hair, red backwards cap, white lab coat, black atom t-shirt and blue jeans, NOW WEARING ADDED GEAR: big chunky metal power gauntlets with glowing cyan lights on both forearms, a brown utility belt with glowing cyan test tubes, bulky silver rocket boots with cyan lights, brass science goggles resting on the front of the cap',
    'danny_s2': 'the same boy as the style image with the same face, glasses, spiky brown hair and red backwards cap, NOW IN A FULL SUPERHERO SCIENCE ARMOR: large rounded white and red metal shoulder armor, a white armored chest plate with a big round glowing cyan atom reactor in the center, huge metal power gauntlets with cyan lights, a silver jetpack with two rocket tubes sticking up behind the shoulders, blue armored leg plates, big heavy red and white rocket boots, the white lab coat tails still showing behind',
    'mark_s1': 'the same man as the style image with the same face, glasses, mustache, faded side part hair, white lab coat, black lightning bolt t-shirt and blue jeans, NOW WEARING ADDED GEAR: two small copper tesla coils mounted on the shoulders with yellow sparks, one oversized brass and copper power glove with a glowing yellow core on his right hand, a brown leather tool belt with batteries, thick copper cables running from the belt to the glove, heavy black boots with yellow lights',
    'mark_s2': 'the same man as the style image with the same face, glasses, mustache and faded side part hair, NOW IN A FULL LIGHTNING POWER ARMOR: big dark navy and gold metal shoulder armor with tall copper tesla coils on both shoulders crackling with yellow electricity, a dark armored chest plate with a large glowing yellow lightning bolt, two huge brass power gauntlets with glowing yellow cores, a generator backpack, armored leg plates, big heavy gold and navy boots, the white lab coat tails still showing behind',
    'kevin_s1': 'the same young man as the style image with the same face, long wavy brown hair, black winged star t-shirt, olive harness and cargo pants, NOW WEARING ADDED GEAR: rounded steel shoulder pads with a small red cross stripe, a pilot headset with a microphone, a compact orange and silver jetpack behind his back, steel forearm guards, heavier steel knee and shin armor',
    'kevin_s2': 'the same young man as the style image with the same face and long wavy brown hair, NOW IN A FULL RESCUE CAPTAIN FLIGHT ARMOR: a thick olive and white armored chest plate with a big white winged star, large shoulder armor, a big jetpack with two short metal airplane wings spreading out behind his shoulders, an open pilot helmet with the visor up, steel gauntlets, full leg armor, big heavy boots with orange thrusters',
    'carlos_s1': 'the same young man as the style image with the same face, short brown hair, blue denim jacket, mustard hoodie, brown backpack and telescope, NOW WEARING ADDED GEAR: a round silver astronaut neck ring collar, a glowing purple star map gauntlet on his left forearm, white padded astronaut shoulder patches on the jacket, a silver belt with a glowing purple star buckle, big white moon boots',
    'carlos_s2': 'the same young man as the style image with the same face and short brown hair, NOW IN A FULL GALAXY EXPLORER SPACE SUIT: a chunky white and denim blue astronaut suit with a round open silver neck ring and no helmet, large rounded shoulder armor with gold stars, a chest panel with a big glowing purple planet, a life support jetpack with purple thrusters and the telescope strapped to it, thick white and gold gauntlets, big moon boots',
}
LOOK.update(SUITS)
# the turnaround needs its own words where the first take went wrong: the cap turned round, the armor too body-hugging (DECISIONS F51)
TURN_LOOK = {
    'danny_s2': SUITS['danny_s2'] + '. The red baseball cap is worn BACKWARDS in every view: the brim always points to the BACK of the head and lies over the neck, brown hair sticks out over the forehead, never a brim over the face. No fire, no flames',
    'kevin_s2': 'the same boy hero in chunky bulky toy-like rescue flight armor: one big FLAT square boxy olive chest plate with a white winged star, a thick straight barrel torso with no waist, long stiff square armor panels hanging from the belt ALL AROUND, front, sides and back, down to the knees, thick straight tube-shaped legs, a big jetpack with two short metal airplane wings with white stars, an open olive and white pilot helmet showing the smiling face, big gauntlets, big heavy boots with small orange lights. No fire, no flames',
}
STYLE_FROM = {k: k.split('_')[0] for k in SUITS}               # a new hero with no picture of his own: another hero's sprite lends only the style + scale

def concept_ref(key):
    im = Image.open(CONCEPT[key]).convert('RGBA'); bg = im.getpixel((10, 10)); px = im.load()
    for y in range(im.height):                       # key out the flat backdrop + its soft shadow
        for x in range(im.width):
            p = px[x, y]
            if abs(p[0] - bg[0]) + abs(p[1] - bg[1]) + abs(p[2] - bg[2]) < 48: px[x, y] = (0, 0, 0, 0)
    im = crop(im)
    k = min(128.0 / im.width, 128.0 / im.height)          # Pro Flash: the style image must fit the 128x128 canvas
    im = im.resize((max(4, int(im.width * k) // 4 * 4), max(4, int(im.height * k) // 4 * 4)), Image.LANCZOS)
    return im

def b64(im):
    buf = io.BytesIO(); im.save(buf, 'PNG')
    return {'type': 'base64', 'base64': base64.b64encode(buf.getvalue()).decode()}
def crop(im): return im.crop(im.getbbox())
def pad(im, w, h, floor=2):
    c = Image.new('RGBA', (w, h)); c.alpha_composite(im, ((w - im.width) // 2, h - im.height - floor)); return c
def front(key):
    m = json.load(open(REPO + 'assets/art3d/manifest3d.json'))[key]
    return crop(Image.open(REPO + 'assets/art3d/%s.png' % key).convert('RGBA').crop((0, 0, m['cw'], m['ch'])))
def first_image(o):
    if isinstance(o, dict):
        if isinstance(o.get('base64'), str) and len(o['base64']) > 200: return o['base64']
        for v in o.values():
            r = first_image(v)
            if r: return r
    elif isinstance(o, list):
        for v in o:
            r = first_image(v)
            if r: return r
    return None

def fronts(key, n=3):
    st = P.load(); s = st.setdefault(key, {}); s.setdefault('fronts', {})
    if key in CONCEPT:
        ref = concept_ref(key); ref.save(os.path.join(OUT, '%s_concept_ref.png' % key))
        usage = 'Keep the OUTFIT, glasses, body, pose, size and pixel art style exactly. CHANGE the head: a NEW haircut (short faded sides, a side part, a messy comb over on top, NOT a tall wavy pompadour) and a Hispanic Latino face, as described.' if key == 'mark' else 'This IS the character design: a 3D model shown in a T-pose. Keep the face, hair, skin tone, outfit, every piece of gear and the colours exactly; redraw him as a pixel art sprite with arms relaxed at his sides.'
        desc = LOOK[key] + CONCEPT_TAIL
    elif key in STYLE_FROM:
        f2 = front(STYLE_FROM[key]); f2 = f2.resize((f2.width, f2.height), Image.NEAREST); ref = pad(f2, (f2.width + 11) // 4 * 4, (f2.height + 9) // 4 * 4)
        usage = 'This IS the character. Keep the SAME person: face, hair, skin tone, head size, height, pose and pixel art style exactly. Only ADD the new armor and gear parts described, clearly visible, changing the silhouette.' if key in SUITS else 'ART STYLE ONLY: match the pixel size, outline, shading, head-to-body proportions and pose. This is a DIFFERENT person: do not copy the face, hair, cap, glasses, skin tone, clothes or colours.'
        desc = LOOK[key] + CONCEPT_TAIL
    else:
        f2 = front(key); f2 = f2.resize((f2.width * 2, f2.height * 2), Image.NEAREST)
        ref = pad(f2, ((f2.width + 8) + 3) // 4 * 4, ((f2.height + 6) + 3) // 4 * 4)
        usage = 'This IS the character. Keep the exact design, face, hair, clothes and colours; only redraw bigger with more detail.'
        desc = LOOK[key] + TAIL
    def one(i):
        if str(i) in s['fronts']: return
        r = P.call('POST', '/create-image-pro-flash', {
            'description': desc, 'image_size': {'width': 128, 'height': 128}, 'no_background': True, 'seed': 301 + i,
            'style_image': {'image': b64(ref), 'size': {'width': ref.width, 'height': ref.height}, 'usage_description': usage}})
        j = P.wait_job(r['background_job_id'], key + ' front %d' % i)
        lr = j.get('last_response') or {}
        im = Image.open(io.BytesIO(base64.b64decode(first_image(lr)))).convert('RGBA')
        p = os.path.join(OUT, '%s_front%d.png' % (key, i)); im.save(p)
        s['fronts'][str(i)] = {'png': p, 'source_image_id': lr.get('source_image_id')}; P.save(st)
        P.log(key, 'front', i, crop(im).size)
    th = [threading.Thread(target=one, args=(i,)) for i in range(n)]
    [t.start() for t in th]; [t.join() for t in th]
    sheet(key, s)

def sheet(key, s):
    F = ImageFont.load_default(size=22)
    first = ('CONCEPT', concept_ref(key)) if key in CONCEPT else ('ORIGINAL', front(STYLE_FROM.get(key, key)))
    ims = [first] + [('#%s' % i, crop(Image.open(v['png']))) for i, v in sorted(s['fronts'].items())]
    k = 3; W = sum(max(i.width, 40) * k + 40 for _, i in ims) + 40; H = max(i.height for n, i in ims if n != 'CONCEPT') * k + 70
    sh = Image.new('RGBA', (W, H), (58, 62, 84, 255)); d = ImageDraw.Draw(sh); x = 30
    for n, im in ims:
        if n == 'CONCEPT': r = im.resize((int(im.width * (H - 80) / im.height), H - 80), Image.LANCZOS)
        else:
            kk = k if n != 'ORIGINAL' else max(1, round(k * 90 / im.height))     # the original at the same on-screen height
            r = im.resize((im.width * kk, im.height * kk), Image.NEAREST)
        sh.alpha_composite(r, (x, H - r.height - 10)); d.text((x, 10), n, fill='white', font=F); x += r.width + 40
    p = os.path.join(OUT, '%s_FRONTS.png' % key); sh.save(p); P.log('sheet', p)

def turn(key, i):
    st = P.load(); s = st[key]; fr = s['fronts'][str(i)]
    body = {'description': TURN_LOOK.get(key, LOOK[key]), 'name': 'pc3dhd2_' + key, 'view': 'low top-down', 'template_id': 'mannequin'}
    if fr.get('source_image_id'): body['source_image_id'] = fr['source_image_id']
    else: body['first_frame'] = b64(Image.open(fr['png']))
    r = P.call('POST', '/create-character-pro-flash', body)
    s['char'] = r['character_id']; s['pick'] = i; P.save(st)
    P.wait_job(r['background_job_id'], key + ' turn'); P.log(key, 'turned', s['char'])

def walk_sk3(key, dirs=None):
    # skeleton-v3 walk (keeps colours + gear closer than template mode; ~3.5 gens a direction)
    st = P.load(); s = st[key]; cid = s['char']
    r = P.call('POST', '/animate-character', {'character_id': cid, 'mode': 'skeleton-v3', 'template_animation_id': 'walk', 'directions': dirs or DIRS8})
    for j in (r.get('background_job_ids') or [r.get('background_job_id')]): P.wait_job(j, key + ' sk3 walk')
    raw = P.call('GET', '/characters/%s/zip' % cid, timeout=300)
    open(os.path.join(HERE, 'zips', 'pc3dhd_%s.zip' % key), 'wb').write(raw)
    P.log(key, 'sk3 walk done + zip', len(raw))

def anim(key, purpose, template, dirs, sliders=None):
    # one skeleton-v3 template animation for <purpose> (walk / run / jump), all
    # its directions in ONE animation group (later directions join the group),
    # group id saved so pack3d.py can pick it by id
    st = P.load(); s = st[key]; cid = s['char']; A = s.setdefault('anims', {})
    body = {'character_id': cid, 'mode': 'skeleton-v3', 'template_animation_id': template, 'directions': dirs}
    if A.get(purpose, {}).get('template') == template and A[purpose].get('group'): body['animation_group_id'] = A[purpose]['group']
    elif sliders: body['motion_adjustments'] = sliders
    r = P.call('POST', '/animate-character', body)
    A[purpose] = {'template': template, 'group': r.get('animation_group_id') or A.get(purpose, {}).get('group'), 'sliders': sliders,
                  'dirs': sorted(set(A.get(purpose, {}).get('dirs', []) + dirs)) if A.get(purpose, {}).get('template') == template else dirs}
    P.save(st)
    for j in (r.get('background_job_ids') or [r.get('background_job_id')]): P.wait_job(j, key + ' ' + purpose)
    raw = P.call('GET', '/characters/%s/zip' % cid, timeout=300)
    open(os.path.join(HERE, 'zips', 'pc3dhd_%s.zip' % key), 'wb').write(raw)
    P.log(key, purpose, template, dirs, 'group', A[purpose]['group'])

def walk(key):
    st = P.load(); s = st[key]
    s.pop('walk_done', None); s.pop('walk_jobs', None)
    P.animate(key, s['char'], DIRS8, s, st)          # template walk + zip (pl3d2)
    zp = os.path.join(HERE, 'zips', 'pc3d_%s.zip' % key)
    if os.path.exists(zp): os.replace(zp, os.path.join(HERE, 'zips', 'pc3dhd_%s.zip' % key))

if __name__ == '__main__':
    cmd, key = sys.argv[1], sys.argv[2]
    KEY = key
    P.log('balance', P.call('GET', '/balance').get('subscription', {}).get('generations'))
    if cmd == 'fronts': fronts(key, int(sys.argv[3]) if len(sys.argv) > 3 else 3)
    elif cmd == 'turn': turn(key, int(sys.argv[3]))
    elif cmd == 'walk': walk(key)
    elif cmd == 'anim':      # anim <hero> <purpose> <template> <dir,dir|all> [sliders json]
        dirs = DIRS8 if sys.argv[5] == 'all' else sys.argv[5].split(',')
        anim(key, sys.argv[3], sys.argv[4], dirs, json.loads(sys.argv[6]) if len(sys.argv) > 6 else None)
    elif cmd == 'walk3': walk_sk3(key, sys.argv[3].split(',') if len(sys.argv) > 3 else None)
    elif cmd == 'adopt':                       # reuse an existing character id (the Danny test)
        st = P.load(); st.setdefault(key, {})['char'] = sys.argv[3]; P.save(st)
    P.log('balance', P.call('GET', '/balance').get('subscription', {}).get('generations'))
