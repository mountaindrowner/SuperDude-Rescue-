"""The Main Street 3D crew: 8-direction PixelLab characters + walk cycles
made FROM each hero's shipped 2D sprite (v0.93.0). Reuses pl3d2.py."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('PL_STATE', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'state3d_heroes.json'))
import pl3d2 as P, threading, json
_lock = threading.Lock()
_save = P.save
def _locked(s):
    with _lock: _save(s)
P.save = _locked
STYLE = ', normal human proportions, friendly confident look, 90s SNES Konami style'
P.SUBJECTS.clear(); P.SUBJECTS2.clear()
P.SUBJECTS.update({
    'victoria': ('char_victoria_idle.png', 1, 'VICTORIA, a smart teen girl time tech, long brown hair in a high ponytail with a purple ribbon headband, light blue shirt with a dark navy vest, blue jeans, brown boots, a gadget belt with a small green device' + STYLE),
    'josh':     ('char_josh_idle.png', 1, 'JOSH, a friendly young zookeeper, brown safari hat, khaki shirt with rolled sleeves, khaki pants, brown boots, a coiled rope lasso at his hip' + STYLE),
    'kevin':    ('char_kevin_idle.png', 1, 'KEVIN, a calm young rescue captain, short dark hair, navy blue uniform jacket with a red shoulder patch, dark pants, black boots' + STYLE),
    'carlos':   ('char_carlos_idle.png', 1, 'CARLOS, a cheerful young galaxy guide, orange-yellow hoodie with the hood up, blue jumpsuit, white sneakers, a big tan hiking backpack with a blue bedroll on top' + STYLE),
    'nayah':    ('char_nayah_idle.png', 1, 'NAYAH, a kind young nature expert, long brown hair in a ponytail, blue denim overalls, brown boots, a big brown canvas sack backpack' + STYLE),
})
if __name__ == '__main__':
    want = sys.argv[1:] or list(P.SUBJECTS)
    st = P.load()
    P.log('balance', P.call('GET', '/balance').get('subscription'))
    import threading
    def one(k):
        try: P.do_subject(k, st)
        except Exception as e: P.log('FAILED', k, e)
    th = [threading.Thread(target=one, args=(k,)) for k in want]
    for t in th: t.start()
    for t in th: t.join()
    P.log('balance', P.call('GET', '/balance').get('subscription'))
    P.log('ALL DONE')
