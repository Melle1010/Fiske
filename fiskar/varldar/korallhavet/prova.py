"""python3 prova.py <omgång> [id utan ko_ ...]: ritar några fiskar till en kontaktkarta i UT (utan att röra spelets bilder)"""
import sys, os, json, subprocess, importlib, time; sys.dont_write_bytecode = True
from concurrent.futures import ProcessPoolExecutor
UT = os.environ.get('FISKUT', '/tmp/fiskar-korallhavet'); os.makedirs(UT, exist_ok=True)
from tabell import tabell
import former
from PIL import Image, ImageDraw, ImageFont
NODE = '''const{chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),L=JSON.parse(fs.readFileSync(0)),s=await b.newPage();for(const[f,ut,w,h]of L){await s.setViewportSize({width:w,height:h});
await s.setContent('<style>*{margin:0}svg{display:block}</style>'+fs.readFileSync(f,'utf8'));await s.screenshot({path:ut,omitBackground:true})}await b.close()})()'''
T = {p['id']: p for p in tabell()}
def en(a):
    try: return _en(a)
    except Exception as e:
        import traceback; tb = traceback.extract_tb(e.__traceback__)[-1]; print('FEL', a[1], type(e).__name__, str(e)[:120], os.path.basename(tb.filename), tb.lineno, flush=True)
def _en(a):
    mod, i = a; M = importlib.import_module(mod); p = {**T[i], **M.F[i]} if i in T else dict(M.F[i]); s, (w, h) = p['rita'](p) if p.get('rita') else former.rita(p); f = f'{UT}/{i}.svg'; open(f, 'w').write(s); return [f, f'{UT}/{i}.png', w, h]
if __name__ == '__main__':
    mod, *vill = sys.argv[1:]; mod = mod if mod.startswith('omg') or mod == 'sagor' else 'omg' + mod; ark = f'{UT}/prova.jpg'; M = importlib.import_module(mod); B = int(os.environ.get('B', 430)); H = int(B * .72); K = int(os.environ.get('K', 4))
    ids = ['ko_' + v for v in vill] or list(M.F); t = time.time()
    with ProcessPoolExecutor(2) as ex: jobb = list(ex.map(en, [(mod, i) for i in ids])); ids = [i for i, j in zip(ids, jobb) if j]; jobb = [j for j in jobb if j]
    subprocess.run(['node', '-e', NODE], input=json.dumps(jobb), text=True, check=True); typ = ImageFont.truetype('DejaVuSans.ttf', 15)
    duk = Image.new('RGB', (B * min(K, len(ids)), H * -(-len(ids) // K)), '#dfe9f2'); d = ImageDraw.Draw(duk)
    for n, (i, (f, png, _, _)) in enumerate(zip(ids, jobb)):
        im = Image.open(png).convert('RGBA'); im.thumbnail((B - 14, H - 34)); x, y = n % K * B, n // K * H; duk.paste(im, (x + (B - im.width) // 2, y + (H - 24 - im.height) // 2), im); d.text((x + 8, y + H - 22), f"{T[i]['namn']} – {T[i]['latin']}" if i in T else i, '#14243d', typ); os.remove(f)
    duk.save(ark, quality=90); print(ark, duk.size, round(time.time() - t, 1), 's')
