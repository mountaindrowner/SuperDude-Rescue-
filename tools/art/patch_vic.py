# patch_vic.py - VICTORIA's name label read NASA (a protected name): it now reads SDL (Super Dude Labs). Run once; keeps every other pixel.
import sys
from PIL import Image
L = {'S': ['.###', '#...', '.##.', '...#', '###.'], 'D': ['###.', '#..#', '#..#', '#..#', '###.'], 'L': ['#...', '#...', '#...', '#...', '####']}
for f, x0, y0 in (('portrait_victoria', 62, 98), ('portrait_victoria_ko', 62, 96)):
    p = sys.argv[1] + '/' + f + '.png'; im = Image.open(p); mode = im.mode; im = im.convert('RGBA'); px = im.load()
    cream = (255, 232, 184, 255); box = [(x, y) for y in range(y0, y0 + 21) for x in range(x0 - 1, x0 + 33)]
    red = [q for q in box if px[q][0] > 120 and px[q][0] - px[q][1] > 40 and px[q][0] - px[q][2] > 25]
    if len(red) < 60: raise SystemExit('no label to paint in ' + f + ' (%d)' % len(red))
    xs = [q[0] for q in red]; ys = [q[1] for q in red]; ref = max(((px[q], 1) for q in box if sum(px[q][:3]) > 640), key=lambda t: sum(t[0][:3]))[0]
    for q in red: px[q] = ref
    for q in box:                                      # and the pale edge the old letters left
        c = px[q]
        if c[0] > 190 and c[1] > 150 and c[2] > 95: px[q] = ref
    cx = (min(xs) + max(xs)) / 2.0; left = int(round(cx - 10)); mid = (min(ys) + max(ys)) / 2.0; navy = (22, 44, 120, 255)
    for i, c in enumerate('SDL'):                      # 2 x 2 dots, on the label's slope
        for r, row in enumerate(L[c]):
            for k, d in enumerate(row):
                if d == '#':
                    for a in (0, 1):
                        x = left + i * 7 + k * 1 + (a if False else 0); y = int(round(mid - 5 + r * 2 + a + (x - cx) * 0.17))
                        for w in (0, 1) if k in (0,) else (0,): px[x + w, y] = navy
    im.convert(mode).save(p); print(f, min(xs), max(xs), min(ys), max(ys), len(red), mode)
