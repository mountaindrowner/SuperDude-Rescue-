"""PixelLab: the SNACKS as 2D pixel sprites (DECISIONS F27, Mark 2026-12-15: "No, 2D with
pixel lab"). PokéBonk-style crowd: each snack an 8-direction character, drawn as a billboard
in the 3D world at 32 texels per world unit (PC3.TPU), so the canvas size sets its size in
the world.

Step A (this file, `looks`): an APPROVAL GATE. Two looks per snack, made from text with
/create-character-v3 (the Pixen model draws the front, v3 rotates it into 8 directions;
cost 1 + ceil(s*s*8/65536) generations, 2 at 64 px). Their zips land in zips/, and a
contact sheet goes to the scratchpad for Mark to pick from.
Step B (`anim`, after Mark picks): template animations (walk, plus a strike and a hit)
for the picked character, all 8 directions.

Never put a character NAME in a prompt (PIXELLAB.md). Resumable through state_snacks.json.
  python snacks_pb.py looks [apple banana ...]      python snacks_pb.py sheet
  python snacks_pb.py anim apple:A banana:B ...
"""
import sys, os, io, json, zipfile
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
os.environ.setdefault('PL_STATE', os.path.join(HERE, 'state_snacks.json'))
import pl3d2 as P
from PIL import Image, ImageDraw

ZIPS = os.path.join(HERE, 'zips'); os.makedirs(ZIPS, exist_ok=True)
SHEET = os.environ.get('SHEET_OUT', '/tmp/snack_looks.png')
STYLE = (', a goofy cute slightly menacing snack monster for a kids video game, standing upright, '
         'chunky 16-bit pixel art, clean dark outline, bright saturated colors, simple readable shapes')
FACE = ('big white cartoon eyes with angry V-shaped eyebrows, a wide mischievous toothy grin, '
        'two short arms with little hands, two short legs with knees and small shoes')
# key: (canvas px = about 1.2x its height in the world at 32 texels a unit, description)
SNACKS = {
    'apple':  (48, 'a cheeky round shiny red apple creature with a small brown stem and one green leaf on top, ' + FACE + ', brown shoes'),
    'peeler': (52, 'a cheeky lumpy tan-brown potato creature with small dark spots and a tiny green sprout on top, ' + FACE + ', brown shoes'),
    'banana': (56, 'a cheeky curved yellow banana creature standing upright, the brown stem tip on top, ' + FACE + ', brown shoes'),
    # v0.99.89 a safer banana (DECISIONS F51: the old one's tip points out between its legs from one side)
    'banana3': (56, 'a cheeky short plump yellow banana creature standing straight up like a bean, a wide smooth round yellow bottom with no tip and no point, the body narrows at the top into a green and brown stem that bends to one side like a little hat, a few small brown freckles, ' + FACE + ' high up on the body, legs wide apart, brown shoes'),
    'tomato': (52, 'a cheeky round plump red tomato creature with a green star-shaped leafy crown on top, ' + FACE + ', green shoes'),
    'melon':  (64, 'a big chunky round watermelon creature with dark and light green stripes, a huge grin showing pink watermelon flesh and black seeds, angry V-shaped eyebrows, big white eyes, two short thick arms with hands, two short thick legs with knees and dark green shoes'),
    # v0.99.84 MAIN STREET's five (phase 6)
    'fry':     (52, 'a cheeky red paper carton of french fries creature, the carton is its body, a bunch of tall golden french fries sticking up out of the top like hair, ' + FACE + ' on the front of the carton, red shoes'),
    'popcorn': (52, 'a cheeky red and white striped popcorn box creature, the striped box is its body, a big fluffy heap of yellow-white popcorn overflowing on top like hair, ' + FACE + ' on the front of the box, white shoes'),
    'hotdog':  (56, 'a cheeky hot dog creature standing upright, a tall reddish brown sausage hugged by a golden bread bun on both sides, a yellow mustard zigzag down its front, ' + FACE + ', brown shoes'),
    'toast':   (52, 'a cheeky thick slice of golden toast bread creature with a brown crust edge, a square yellow pat of melting butter on its head, ' + FACE + ' on the front of the slice, brown shoes'),
    'pretzel': (64, 'a big chunky brown soft pretzel creature, a thick twisted knot shape with white salt crystals on it, angry V-shaped eyebrows, big white eyes, a wide toothy grin, two thick twisted dough arms with fists, two short legs with brown boots, strong and heavy'),
    # v0.99.86 SWEET SUBURBS' five (phase 6)
    'chipbit':  (56, 'a cheeky gingerbread man cookie creature, flat golden brown cookie body with a round head, full long cookie arms and legs, white icing cuffs and icing outline, three colorful gumdrop buttons down its front, big white cartoon eyes with angry V-shaped eyebrows, a wide mischievous toothy grin'),
    'donut':    (52, 'a cheeky pink frosted donut creature, a thick ring shape with a clear round hole in the middle, shiny pink icing with colorful sprinkles, ' + FACE + ' on the icing above the hole, brown shoes'),
    'cupcake':  (56, 'a cheeky cupcake creature, a pink and white striped paper cup is its body, a tall swirl of creamy white frosting with sprinkles and one red cherry on top like hair, ' + FACE + ' on the front of the paper cup, brown shoes'),
    'frosting': (48, 'the round head of a big glossy gummy worm candy creature, one single translucent hot pink jelly ball covered in white sugar crystals, no arms, no legs, no body, big white cartoon eyes with angry V-shaped eyebrows, a very wide mischievous toothy grin'),
    'golemite': (72, 'a big heavy gingerbread house golem creature, a hulking body built of thick brown gingerbread slabs glued with white icing, a small snowy icing roof on its head like a hat, gumdrops and candy buttons on its chest, angry V-shaped eyebrows, big white eyes, a wide toothy grin, two huge thick gingerbread arms with fists, two short thick legs, strong and heavy'),
    # v0.99.87 SUPER DUDE LABS' five (phase 6)
    'zipper':  (48, 'a cheeky clear plastic zipper sandwich bag creature, a flat see-through light blue bag body with a bright blue zipper strip across the top, orange crackers visible inside the bag, ' + FACE + ' on the front of the bag, blue shoes'),
    'sodacan': (52, 'a cheeky green and white soda can creature, a shiny aluminum can body with a big white stripe and a silver top with a pull tab, green soda foam fizzing out of the top, ' + FACE + ' on the front of the can, grey robot boots'),
    'chipbag': (56, 'a cheeky puffy red potato chip bag creature, a shiny crinkled foil bag body torn open at the top with golden potato chips sticking out like hair, ' + FACE + ' on the front of the bag, dark boots'),
    'menace':  (60, 'a cheeky boxy microwave oven robot creature, a dark steel microwave body with a glowing green glass door that is its face, angry glowing green V-shaped eyes and a toothy green grin on the glass door, a row of small buttons on the right side, two mechanical arms with claw hands, two short robot legs'),
    'burger':  (68, 'a big heavy cheeseburger creature, a huge round golden sesame bun, melting yellow cheese, green lettuce and a thick brown patty, angry V-shaped eyebrows, big white eyes, a wide toothy grin in the top bun, two thick strong arms with fists, two short thick legs with brown boots, strong and heavy'),
    # v0.99.88 THE UNDERGROUND's five (phase 6)
    'blob':    (48, 'a cheeky bright green slime blob creature, a wobbly shiny round jelly body with a glossy highlight, small slime drips at the bottom, a bottle cap stuck inside the jelly, ' + FACE + ', green slime feet'),
    'drip':    (44, 'a cheeky teal water drop creature, a shiny teardrop shaped body with a pointed curled tip on top and a glossy highlight, ' + FACE + ', small teal feet'),
    # (Mark, 2026-12-23: "Drip is not a good enemy": real leftovers to take its small, quick place; a fish skeleton was dropped, DECISIONS F51)
    'core':      (48, 'a cheeky eaten apple core creature, red apple skin at the top and bottom, a thin bitten pale yellow middle with brown seeds showing, a brown stem and one wilted leaf, ' + FACE + ', green shoes'),
    'cheese':    (48, 'a cheeky stinky cheese wedge creature, a triangle wedge of yellow orange cheese with round holes and a few fuzzy blue green mold spots, small green stink clouds rising from the top, ' + FACE + ' on the front of the cheese, brown shoes'),
    'drumstick': (48, 'a cheeky gnawed chicken drumstick creature standing upright, a golden brown crispy meat body with a big bite taken out of one side, a white bone knob sticking up out of the top like a hat, ' + FACE + ', red shoes'),
    'eggy':    (56, 'a cheeky cracked old egg creature, a tall off-white egg body with a zigzag crack across the top and a bit of yellow yolk dripping out of the crack, a small chipped eggshell cap on its head, ' + FACE + ', yellow boots'),
    'moldy':   (56, 'a cheeky moldy sandwich creature, a thick square sandwich standing upright made of two slices of brown bread with green lettuce, cheese and tomato between them, fuzzy green mold spots on the bread, ' + FACE + ' on the front slice of bread, brown shoes'),
    'heap':    (68, 'a big heavy garbage heap creature, a huge lumpy pile of old leftovers and trash as its body, a banana peel on its head like hair, a fish bone, a dented tin can, an apple core and a pizza slice sticking out, angry V-shaped eyebrows, big white eyes, a wide toothy grin, two thick strong arms with fists, two short thick legs, strong and heavy'),
    # v1.1.0 SNOW CONE PEAK's five (the seventh stage). No popsicle: DECISIONS F51
    'icecube':  (48, 'a cheeky chunky square ice cube creature, a shiny see-through pale blue block of ice with rounded corners and a bright white highlight, one red cherry frozen inside it, a little cap of white snow on top, ' + FACE + ' on the front of the block, blue boots'),
    'scoop':    (52, 'a cheeky dropped ice cream scoop creature, a big round pink strawberry ice cream ball with a melty wavy rim at the bottom is its body, a crispy tan waffle cone sits upside down on its head like a pointy party hat, colorful sprinkles, ' + FACE + ', pink boots'),
    'waffle':   (56, 'a cheeky thick square frozen toaster waffle creature, a golden brown waffle with deep square holes is its body, white frost on its edges, blue icicles hanging from its top corners, a pat of butter on its head, ' + FACE + ' on the front of the waffle, brown snow boots'),
    'icesand':  (60, 'a cheeky ice cream sandwich creature standing upright, a wide thick block of white vanilla ice cream between two flat dark chocolate wafers with little round holes, a bite taken out of one top corner, ' + FACE + ' on the front wafer, a tiny red knitted scarf, dark boots'),
    'tvdinner': (68, 'a big heavy frozen dinner tray creature, a wide silver foil tray standing upright is its body, its compartments hold green peas, orange carrots, white mashed potato and brown gravy, covered in frost with icicles along the bottom edge, angry V-shaped eyebrows, big white eyes, a wide toothy grin across the middle, two thick strong arms with blue mittens, two short thick legs with snow boots'),
}
SEEDS = {'A': 1201, 'B': 3407}
if os.environ.get('LOOKS'): SEEDS = {k: v for k, v in SEEDS.items() if k in os.environ['LOOKS']}      # LOOKS=A draws one look each

def looks(keys, st):
    for key in keys:
        size, desc = SNACKS[key]
        for v, seed in SEEDS.items():
            tag = key + ':' + v
            s = st.setdefault(tag, {})
            if s.get('zip'): continue
            if not s.get('cid'):
                name = 'pc_snack_%s_%s' % (key, v)
                cid = P.find_by_name(name)                    # a proxy reset after create still billed: reuse it
                if not cid:
                    r = P.call('POST', '/create-character-v3', {
                        'description': desc + STYLE, 'image_size': {'width': size, 'height': size},
                        'view': 'low top-down', 'template_id': 'mannequin', 'name': name,
                        'seed': seed, 'no_background': True, 'outline': 'single color black outline', 'detail': 'medium detail'})
                    cid = r['character_id']; s['job'] = r.get('background_job_id')
                s['cid'] = cid; P.save(st)
                P.log(tag, 'created', cid)
            if s.get('job'):
                P.wait_job(s['job'], tag); s['job'] = None; P.save(st)
            raw = P.call('GET', '/characters/%s/zip' % s['cid'], timeout=300)
            out = os.path.join(ZIPS, 'pc_snack_%s_%s.zip' % (key, v))
            open(out, 'wb').write(raw)
            s['zip'] = out; P.save(st)
            P.log(tag, 'zip', len(raw))

def rotations(zpath):
    """{direction: Image} from a character zip (rotations/<dir>.png)."""
    z = zipfile.ZipFile(zpath); out = {}
    for n in z.namelist():
        low = n.lower()
        if 'rotation' in low and low.endswith('.png'):
            d = os.path.basename(low)[:-4]
            if d in P.DIRS8: out[d] = Image.open(io.BytesIO(z.read(n))).convert('RGBA')
    return out

def sheet(st):
    rows = []
    for key in SNACKS:
        for v in SEEDS:
            s = st.get(key + ':' + v) or {}
            if s.get('zip') and os.path.exists(s['zip']): rows.append((key + ' ' + v, rotations(s['zip'])))
    if not rows: print('nothing to show'); return
    cell, scale, lab = 0, 3, 90
    for _, r in rows:
        for im in r.values(): cell = max(cell, im.width, im.height)
    W, H = lab + 8 * cell * scale, len(rows) * (cell * scale + 6)
    can = Image.new('RGBA', (W, H), (54, 62, 48, 255)); d = ImageDraw.Draw(can)
    for i, (name, r) in enumerate(rows):
        y = i * (cell * scale + 6)
        d.text((6, y + cell * scale // 2 - 6), name.upper(), fill=(255, 240, 200, 255))
        for j, dr in enumerate(P.DIRS8):
            im = r.get(dr)
            if not im: continue
            big = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
            can.alpha_composite(big, (lab + j * cell * scale + (cell * scale - big.width) // 2, y + (cell * scale - big.height)))
    can.save(SHEET); print('sheet', SHEET, can.size)

def anim(tags, st):
    """tags like apple:A - the template WALK in all 8 directions, then a fresh zip."""
    for tag in tags:
        s = st.get(tag) or {}
        if not s.get('cid'): print('no character for', tag); continue
        if not s.get('walk'):
            if not s.get('walk_jobs'):
                r = P.call('POST', '/animate-character', {'character_id': s['cid'], 'template_animation_id': 'walk', 'animation_name': 'walk'})
                s['walk_jobs'] = r.get('background_job_ids') or ([r['background_job_id']] if r.get('background_job_id') else [])
                P.save(st); P.log(tag, 'walk jobs', len(s['walk_jobs']))
            for j in s['walk_jobs']: P.wait_job(j, tag + ' walk')
            s['walk'] = True; P.save(st)
        key, v = tag.split(':')
        raw = P.call('GET', '/characters/%s/zip' % s['cid'], timeout=300)
        out = os.path.join(ZIPS, 'pc_snack_%s_%s.zip' % (key, v)); open(out, 'wb').write(raw)
        s['zip'] = out; P.save(st); P.log(tag, 'zip with walk', len(raw))

if __name__ == '__main__':
    st = P.load()
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'looks'
    if cmd == 'looks': looks(sys.argv[2:] or list(SNACKS), st); sheet(st)
    elif cmd == 'sheet': sheet(st)
    elif cmd == 'anim': anim(sys.argv[2:], st)
    else: print(__doc__)
