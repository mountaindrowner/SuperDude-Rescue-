"""Hero-select portraits for the 3D menu, cut from each hero's HD sprite
(v0.99.31; Danny's first one was v0.99.18). Head + chest from the front-facing
idle frame (row 0, col 0 of assets/art3d/<hero>.png), on a night-sky panel
with a soft glow in the hero's colour and a few pixel stars, 64 px -> 128 px.
Writes assets/art3d/portrait_<hero>.png (front3d.js heroArt() uses it).
  python portrait3d.py danny kevin carlos     (needs a Python with Pillow)
"""
import sys, json, random
from PIL import Image, ImageDraw
REPO = '/home/user/SuperDude-Rescue-/'
GLOW = {'danny': (53, 208, 255), 'kevin': (255, 157, 59), 'carlos': (180, 92, 232), 'mark': (255, 166, 60)}   # science cyan, rescue orange, galaxy purple
SKY = (28, 40, 92)

def portrait(key):
    m = json.load(open(REPO + 'assets/art3d/manifest3d.json'))[key]
    at = Image.open(REPO + 'assets/art3d/%s.png' % key).convert('RGBA')
    fr = at.crop((0, 0, m['cw'], m['ch'])); fr = fr.crop(fr.getbbox())
    W = 64
    # centre on the HEAD (the top band), not the whole figure: packs and props stick out sideways
    band = fr.crop((0, 0, fr.width, min(fr.height, 22))).getbbox()
    cx = (band[0] + band[2]) // 2 if band else fr.width // 2
    crop = Image.new('RGBA', (W, W)); crop.alpha_composite(fr.crop((max(0, cx - W // 2), 0, min(fr.width, cx + W // 2), W)), (max(0, W // 2 - cx), 0))
    g = GLOW.get(key.split('_')[0], (53, 208, 255))
    bg = Image.new('RGBA', (W, W), SKY + (255,)); d = ImageDraw.Draw(bg)
    for r in range(30, 0, -3):                       # the glow behind the head, stepped (pixel look)
        k = 1 - r / 30.0
        col = tuple(int(SKY[i] + (g[i] - SKY[i]) * (0.25 + 0.55 * k)) for i in range(3))
        d.ellipse((W // 2 - r, W // 2 - r + 6, W // 2 + r, W // 2 + r + 6), fill=col + (255,))
    rnd = random.Random(7 + len(key))
    for i in range(18):
        d.point((rnd.randrange(W), rnd.randrange(W // 2)), fill=(220, 240, 255, 255))
    bg.alpha_composite(crop)
    if '_s' in key:                                  # v0.99.95 a suit's portrait: an icon packed by pack_icons.py, not one more file
        bg.save(REPO + 'tools/art/pl3d/fusion_icons/port_%s.png' % key); return bg
    out = bg.resize((128, 128), Image.NEAREST)
    out.save(REPO + 'assets/art3d/portrait_%s.png' % key)
    return out

if __name__ == '__main__':
    for k in sys.argv[1:] or ['danny', 'kevin', 'carlos']:
        portrait(k); print('portrait', k)
