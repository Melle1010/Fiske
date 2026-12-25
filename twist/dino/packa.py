"""Lägger ihop det som spelet hämtar: prototyp/img/varldar/urtiden/twist/<namn>.bin (form, skelett och rörelser), <namn>.webp (färg) och <namn>-n.jpg (normaler och glans).

Bara halva djuret sparas, spelet speglar det (utom det som sitter mitt på eller bara på ena sidan, som ligger sist i filen). Punkterna står som i three.js: x framåt, y upp och z åt höger."""
import json, os, sys
import numpy as np
import arter, gang
UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'prototyp', 'img', 'varldar', 'urtiden', 'twist')


def latt(P, uv, F, mal):
    """samma djur med få trianglar, till skuggan, spegelbilden och de som är långt borta. Den använder punkterna som redan finns, så det enda som sparas är nya trianglar"""
    import bygg, bpy, itertools
    from scipy.spatial import cKDTree
    egna, F = np.unique(F, return_inverse=True); F = F.reshape(-1, 3); P, uv = P[egna], uv[egna]
    _, forst, till = np.unique(np.round(P, 5), axis=0, return_index=True, return_inverse=True); till = till.ravel(); Q = P[forst]; G = till[F]; G = G[(G[:, 0] != G[:, 1]) & (G[:, 1] != G[:, 2]) & (G[:, 0] != G[:, 2])]
    bygg.tomt(); o = bygg.natet(Q, G, 'latt'); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, mal / len(G)); m.use_collapse_triangulate = True; bygg.valj(o); bpy.ops.object.modifier_apply(modifier='d'); X, H = bygg.ur(o)
    H = cKDTree(Q).query(X)[1][H]; H = H[(H[:, 0] != H[:, 1]) & (H[:, 1] != H[:, 2]) & (H[:, 0] != H[:, 2])]; L = [[] for _ in Q]
    for i, k in enumerate(till): L[k].append(i)
    omkrets = lambda t: sum(np.hypot(*(uv[t[a]] - uv[t[(a + 1) % 3]])) for a in range(3))      # en punkt i en söm finns flera gånger, med var sin plats i bilden: ta dem som ligger närmast varandra
    return egna[np.array([min(itertools.product(*[L[k] for k in h]), key=omkrets) for h in H], int)]


def packa(namn, fran='/tmp/dino-bygge', S=1024):
    from PIL import Image
    d = getattr(arter, namn)(); sk = d.skelett; q = np.load(f'{fran}/{namn}.npz'); P, N, uv, W, F = [q[k] for k in ('P', 'N', 'uv', 'W', 'F')]
    spets = P[:, 0] < P[:, 0].min() + .05      # svansen slutar i en spets, inte i en kant
    if P[spets, 1].max() < .1: P = P.copy(); P[spets, 1] = 0; P[spets, 2] = P[spets, 2].mean()
    i = np.argsort(-W, axis=1)[:, :4]; w = np.take_along_axis(W, i, 1); w = w / w.sum(1, keepdims=True); v = np.round(w * 255).astype(int); v[:, 0] += 255 - v.sum(1); i[v == 0] = 0      # fyra ben per punkt
    # punkterna i den ordning trianglarna använder dem går fortare att rita
    pn, pi = q['par']; ordn = np.full(len(P), -1); n = 0
    for k in F.ravel():
        if ordn[k] < 0: ordn[k] = n; n += 1
    pn = int((ordn[:pn] >= 0).sum())
    kvar = ordn >= 0; b = np.empty(n, int); b[ordn[kvar]] = np.flatnonzero(kvar); F = ordn[F]; P, N, uv, i, v = P[b], N[b], uv[b], i[b], v[b]
    m1 = int(pi) // 3; andel = 1000 / len(F); l1 = latt(P, uv, F[:m1], m1 * andel); l2 = latt(P, uv, F[m1:], (len(F) - m1) * andel) if len(F) > m1 else F[:0]; LF = np.concatenate([l1, l2])
    T = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float); P = P * d.skala; s = float(np.abs(P).max()) / 32700; K = gang.alla(d); K = {k: np.concatenate([m[..., :3], m[..., 3:] * d.skala], -1) for k, m in K.items()}; t = max(np.abs(m[..., 3]).max() for m in K.values()) / 32700
    del_ = [np.round(P @ T.T / s).astype(np.int16), np.round(uv * 65535).astype(np.uint16), np.round(N @ T.T * 127).astype(np.int8), i.astype(np.uint8), v.astype(np.uint8), F.astype(np.uint16), LF.astype(np.uint16)]
    for m in K.values(): R = T @ m[..., :3] @ T.T; o = m[..., 3] @ T.T; del_.append(np.concatenate([np.round(R * 32700), np.round(o / t)[..., None]], -1).astype(np.int16))
    huvud = dict(n=n, i=int(F.size), pn=pn, pi=int(pi), li=int(LF.size), lpi=int(l1.size), ben=sk.n, s=s, t=t, spegel=sk.spegel, brost=[sk.namn.index('brost'), sk.namn.index('rygg')], klipp={k: len(m) for k, m in K.items()}, steg=round(d.gang['steg'] * d.skala, 3), langd=[round(float(P[:, 0].min()), 2), round(float(P[:, 0].max()), 2)], hojd=round(float(P[:, 2].max()), 2), bred=round(float(P[:, 1].max()), 2), lock=[round(float(x), 3) for x in d.farg.get('lock', (.30, .22, .16))])
    D = [x.tobytes() for x in del_]; D = [x + b'\0' * (-len(x) % 4) for x in D]; h = json.dumps(huvud, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); fil = os.path.join(UT, namn + '.bin'); open(fil, 'wb').write(np.uint32(len(h)).tobytes() + h + b''.join(D))
    f, m = Image.fromarray(q['farg'][::-1]), Image.fromarray(q['normal'][::-1]); f, m = [x if x.width == S else x.resize((S, S), Image.LANCZOS) for x in (f, m)]; f.save(os.path.join(UT, namn + '.webp'), quality=82, method=5); m.save(os.path.join(UT, namn + '-n.jpg'), quality=76, subsampling=0, optimize=True)
    print(namn, n, 'punkter', len(F), 'trianglar och', len(LF), 'i den lätta (halva djuret),', sk.n, 'ben,', *[f"{e} {os.path.getsize(os.path.join(UT, namn + e)) // 1024} kB" for e in ('.bin', '.webp', '-n.jpg')])


if __name__ == '__main__':
    for n in sys.argv[1].split(','): packa(n)
