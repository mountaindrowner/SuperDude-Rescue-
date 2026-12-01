import os, json, base64, urllib.request, threading, time, io
from PIL import Image
K = os.environ['PIXELLAB_API_KEY']
OUT = '/home/user/SuperDude-Rescue-/assets/art/'
ITEMS = {
 'penny': 'a shiny copper lucky penny coin with a green four leaf clover on it',
 'socks': 'a pair of striped sporty socks with little white wings',
 'hotsauce': 'a small red hot sauce bottle with a flame label',
 'oatmeal': 'a bowl of warm oatmeal with a wooden spoon',
 'keychain': 'a red horseshoe magnet keychain on a ring',
 'energybar': 'a granola energy bar in a blue wrapper',
 'piggy': 'a pink piggy bank with a gold coin',
 'mug': 'a steaming blue coffee mug',
 'icecube': 'a frosty light blue ice cube with sparkles',
 'cactus': 'a little green potted cactus in a red cup',
 'cookie': 'a fortune cookie with a white paper fortune sticking out',
 'goldtooth': 'a shiny gold tooth with a sparkle',
 'spoon': 'a giant silver soup spoon',
 'bandage': 'a white bandage roll with a red cross',
 'ball': 'a bright rainbow striped bouncy rubber ball',
 'pepper': 'a fiery red chili pepper with a little flame',
 'key': 'an old golden skeleton key',
 'cape': 'a flowing red superhero cape',
 'spatula': 'a shining golden spatula with sparkles',
 'propeller': 'a colorful propeller beanie hat',
 'heart': 'a mechanical clockwork heart with brass gears',
}
def gen(k, desc):
    body = {'description': desc + ', game item icon, centered, cute, kid friendly', 'image_size': {'width': 48, 'height': 48},
            'no_background': True, 'outline': 'single color black outline', 'shading': 'basic shading', 'detail': 'medium detail', 'view': 'side'}
    for i in range(5):
        try:
            r = urllib.request.Request('https://api.pixellab.ai/v1/generate-image-pixflux', data=json.dumps(body).encode(), method='POST',
                headers={'Authorization': 'Bearer ' + K, 'Content-Type': 'application/json'})
            d = json.loads(urllib.request.urlopen(r, timeout=120).read())
            im = Image.open(io.BytesIO(base64.b64decode(d['image']['base64']))).convert('RGBA')
            a = im.getchannel('A').point(lambda v: 255 if v >= 90 else 0); im.putalpha(a)
            im.save(OUT + 'item_' + k + '.png'); print('ok', k, flush=True); return
        except Exception as e:
            print('retry', k, e, flush=True); time.sleep(4 * (i + 1))
    print('FAILED', k, flush=True)
th = []
for k, d in ITEMS.items():
    t = threading.Thread(target=gen, args=(k, d)); t.start(); th.append(t); time.sleep(0.4)
for t in th: t.join()
print('ALL DONE')
