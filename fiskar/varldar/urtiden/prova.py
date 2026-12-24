"""python3 prova.py ut.jpg [id utan ur_ | område ...]: målar några fiskar i halv storlek till en kontaktkarta, utan att röra spelets bilder"""
import os, sys, traceback; sys.dont_write_bytecode = True
HAR = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(HAR, '..', '..', 'verktyg', 'ljus')]
from concurrent.futures import ProcessPoolExecutor
import rita, ljus
from PIL import Image, ImageDraw, ImageFont
def en(i):
    try: A, S, f, fs, _ = rita.ladda('urtiden'); p = next(x for x in A + S if x['id'] == i); C, _ = rita.en('urtiden', p, f, False, 800); return i, Image.fromarray(ljus.ner(C, 560))
    except Exception as e: tb = traceback.extract_tb(e.__traceback__)[-1]; print('FEL', i, type(e).__name__, str(e)[:160], os.path.basename(tb.filename), tb.lineno, flush=True); return i, None
if __name__ == '__main__':
    ut, *vill = sys.argv[1:]; A, S, *_ = rita.ladda('urtiden'); L = [p for p in A + S if not p.get('tre') and (not vill or p['id'][3:] in vill or set(vill) & set(p.get('omr', {})))]; B, H, K = 400, 250, 5
    if vill and set(vill) & {o for p in A for o in p['omr']}: L = [p for p in L if next(iter(p['omr'])) in vill]
    with ProcessPoolExecutor(4) as ex: R = dict(ex.map(en, [p['id'] for p in L]))
    duk = Image.new('RGB', (B * K, H * -(-len(L) // K)), '#dfe9f2'); d = ImageDraw.Draw(duk); typ = ImageFont.truetype('DejaVuSans.ttf', 15)
    for n, p in enumerate(L):
        im = R[p['id']]; x, y = n % K * B, n // K * H; d.text((x + 6, y + H - 20), f"{p['namn']} – {p['latin']}", '#14243d', typ)
        if im: im.thumbnail((B - 14, H - 30)); duk.paste(im, (x + (B - im.width) // 2, y + (H - 22 - im.height) // 2), im)
    duk.save(ut, quality=88); print(ut, duk.size)
