"""Bygger och fotar de arter i en värld som har tre=('form', mått) i sin rad.

    python3 fiskar/verktyg/djur3d/rita.py urtiden [id ...] [--utkast]      till $FISKUT eller /tmp/fiskljus/<värld> (samma ställe som ../ljus/rita.py), sedan ../ljus/spel.py
"""
import fcntl, importlib, importlib.util, json, os, subprocess, sys, time
HAR = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.abspath(os.path.join(HAR, '..', '..', '..')); sys.path[:0] = [HAR]


def arter(varld):
    mapp = os.path.join(ROT, 'fiskar', 'varldar', varld); sys.path[:0] = [mapp, os.path.join(ROT, 'fiskar', 'verktyg')]; s = importlib.util.spec_from_file_location('varldens_arter', os.path.join(mapp, 'arter.py')); M = importlib.util.module_from_spec(s); s.loader.exec_module(M); return {p['id']: p['tre'] for p in M.ARTER + M.SAGA + bossar(mapp) if p.get('tre')}
def bossar(mapp):
    """BOSSAR3D i världens bossar.py: bossar som byggs i 3D, id 'boss/...'"""
    f = os.path.join(mapp, 'bossar.py'); s = importlib.util.spec_from_file_location('varldens_bossar', f); M = importlib.util.module_from_spec(s); s.loader.exec_module(M) if os.path.exists(f) else None; return getattr(M, 'BOSSAR3D', [])


def bygg(form, matt, ut, utkast=False):
    import verktyg, former3d
    for m in ('dinosaurier', 'sagodjur'):
        if os.path.exists(os.path.join(HAR, m + '.py')) and not hasattr(former3d, form): former3d.__dict__.update({k: v for k, v in vars(importlib.import_module(m)).items() if k == form})
    verktyg.rensa(); f = getattr(former3d, form)(**matt); os.makedirs(os.path.dirname(ut), exist_ok=True); return verktyg.foto(ut, 600 if utkast else 1200, prover=16 if utkast else 40, **f)


def main():
    A = [a for a in sys.argv[1:] if not a.startswith('--')]; varld, *vill = A; utkast = '--utkast' in sys.argv; ut = os.environ.get('FISKUT', f'/tmp/fiskljus/{varld}'); os.makedirs(ut, exist_ok=True); T = arter(varld); ids = [i for i in T if not vill or i in vill or i[3:] in vill]
    if '--del' in sys.argv: pass
    elif len(ids) > 3:      # två Blender samtidigt, med två trådar var
        d = [subprocess.Popen([sys.executable, __file__, varld, *ids[k::2], '--del', *(['--utkast'] if utkast else [])]) for k in (0, 1)]; sys.exit(max(p.wait() for p in d))
    import bpy, traceback
    for i in ids:
        t = time.time()
        try:
            W, H, oga = bygg(*T[i], f'{ut}/{i}.png', utkast); print(i, W, H, oga, f'{time.time() - t:.1f} s', flush=True)
            if oga:      # ögats plats, samma fil som ../ljus/rita.py skriver
                with open(f'{ut}/ogon.json', 'a+') as f: fcntl.flock(f, fcntl.LOCK_EX); f.seek(0); s = f.read(); G = json.loads(s) if s.strip() else {}; G[i] = oga; f.seek(0); f.truncate(); json.dump(G, f)
        except Exception: print('FEL', i, traceback.format_exc()[-700:], flush=True)


if __name__ == '__main__': main()
