"""Gör om en dinosaurie i arter.py till det som spelet använder: en lätt modell med skelett, och bilder där skulpturens fjäll, muskler och skuggor är inbakade.

Halvan y >= 0 byggs, och spelet speglar den. Resultatet är (allt i en mapp): <namn>.bin (form, ben i skelettet, rörelser), <namn>.webp (färg) och <namn>-n.webp (normaler och glans)."""
import json, os
import numpy as np, bpy
import form
from form import *
from skelett import hud_

RUTOR = {'oga': (0, 0, 144, 144), 'tand': (150, 0, 64, 144), 'klo': (220, 0, 96, 144), 'horn': (322, 0, 220, 144), 'horn2': (548, 0, 150, 144), 'platta': (322, 0, 220, 144)}; REMSA = 150      # plats för ögon, tänder, klor och horn längst ner i bilden (av 1024)
SMATT = dict(tand=('#b39a68', '#f6eed8', .75), klo=('#241d18', '#6e5d4a', .55), horn=('#6e5a44', '#e6dac0', .45), horn2=('#6e5a44', '#e6dac0', .45), platta=('#5a2a1c', '#d9722e', .3))


def smatt_farg(sort, uv, farg=None):
    """färg och glans på ögon, tänder, klor och horn: uv går från 0 till 1"""
    u, v = uv[..., 0], uv[..., 1]
    if sort == 'oga':
        a, b, c = (farg or {}).get('oga', ('#e8a62c', '#a8440e', '#0a0504')); x, y = u - .5, v - .5; r = np.hypot(x, y) * 2 * 1.9; w = np.arctan2(y, x); f = bl(a, b, trappa(.40, .72, r + .05 * np.sin(w * 13) + .04 * np.sin(w * 29 + 1) + .03 * np.sin(w * 47))); f = f * (1 - .45 * trappa(.1, .5, y / np.maximum(r, .2)))[..., None]; sp = (farg or {}).get('pupill', (1, 1)); f = bl(f, c, trappa(.32, .27, np.hypot(x / sp[0], y / sp[1]) * 3.8)); return bl(f, '#120a06', trappa(.66, .78, r)), np.full(u.shape, 1.)
    if sort == 'platta':      # Stegosaurus plattor: mörkast vid ryggen, glödande mot kanten, med ådror och en ljus rand ytterst
        a, b, g = (farg or {}).get(sort, SMATT[sort]); x = np.abs(u - .5) * 2; rand = np.maximum(x, v ** 1.2); X = np.stack([u * 2.2, v * 1.6, 0 * u], -1); f = bl(a, b, trappa(.15, .85, rand + .22 * brus(X, .22, 3, 3))); f = bl(f, '#3a1a14', .55 * trappa(.10, .5, smatt_hojd(sort, uv) * -16)); f = bl(f, '#f0b860', .75 * trappa(.86, .97, rand)); return f * (1 - .55 * trappa(.16, .0, v))[..., None], np.full(u.shape, g)
    a, b, g = (farg or {}).get(sort, SMATT[sort]); X = np.stack([np.cos(u * 2 * np.pi), np.sin(u * 2 * np.pi), v * (4 if sort != 'tand' else 1.5)], -1); f = bl(a, b, trappa(.0, .75, v) + .16 * brus(X, (.5, .5, 1.6), 3, 3)); f = f * (1 - .35 * trappa(.12, .0, v))[..., None]; return f * (1 + .10 * brus(X, (.18, .18, 2.2), 9, 2))[..., None], np.full(u.shape, g)
def smatt_hojd(sort, uv):
    """räfflorna längs horn och klor, i delar av radien"""
    u, v = uv[..., 0], uv[..., 1]
    if sort in ('oga', 'tand'): return np.zeros(u.shape)
    if sort == 'platta': x = (u - .5) * 2; w = np.arctan2(x * .8, v + .25); q = brus(np.stack([w * 2.6, v * .9, 0 * u], -1), .20, 7, 2); return -.035 * np.maximum(0, 1 - np.abs(q) * 4.5) + .02 * brus(np.stack([u * 3, v * 2, 0 * u], -1), .10, 9, 2)
    X = np.stack([np.cos(u * 2 * np.pi), np.sin(u * 2 * np.pi), v * 5], -1); return (.035 * brus(X, (.22, .22, 2.6), 5, 3) + .03 * brus(X, (.8, .8, .18), 8, 2) * trappa(.7, .1, v)) * trappa(1, .85, v)


def skulptur(d, fin=1.):
    """djuret i full detalj: [(namn, punkter, trianglar, färg, glans, vikter, står för sig själv)], halvan y >= 0"""
    ut = []; sk = d.skelett; g = 1e3
    def bit(X, h, namn, lo=None, hi=None):
        P, F = storst(*yta(X, h * fin, lo, hi), .004); P = jamna(P, F, 2); P, F = form.dela(P, F); P = jamna(P, F, 1); N = normaler(P, F); W = sk.vikter(P, namn == 'kake'); D, C, G = d.hud(P, N, W, namn); m = np.abs(P[:, 1]) < 1e-5; P = P + N * D[:, None]; P[m, 1] = 0; ut.append((namn, P, F, np.clip(C, 0, 1), np.clip(G, 0, 1), W, False))
    (a, _), (h, hh) = d.huv, d.fin; bit(d.hel, h, 'kropp', hi=(a + .02, g, g)); bit(d.hel, hh, 'huvud', lo=(a, -g, -g))
    if d.kake: bit(d.kake, hh, 'kake')
    for sort, f, ben, mitt in d.smatt: P, F, uv = f(True); W = np.zeros((len(P), sk.n)); W[:, sk.namn.index(ben)] = 1; C, G = smatt_farg(sort, uv, d.farg); ut.append((sort, P, F, C, G, W, mitt))
    return ut


# ---------------- Blender ----------------
def natet(P, F, namn='n', C=None, N=None):
    m = bpy.data.meshes.new(namn); m.vertices.add(len(P)); m.vertices.foreach_set('co', np.asarray(P, np.float32).ravel()); m.loops.add(F.size); m.loops.foreach_set('vertex_index', np.asarray(F, np.int32).ravel()); m.polygons.add(len(F)); m.polygons.foreach_set('loop_start', np.arange(0, F.size, 3, dtype=np.int32)); m.update(); m.shade_smooth()
    if C is not None: a = m.color_attributes.new('farg', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[C, np.ones(len(C))].astype(np.float32).ravel())
    if N is not None: m.normals_split_custom_set_from_vertices(np.asarray(N, np.float32).tolist())
    o = bpy.data.objects.new(namn, m); bpy.context.scene.collection.objects.link(o); return o
def tomt(): bpy.ops.wm.read_factory_settings(use_empty=True); return bpy.context.scene
def valj(o, *fler): bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in (o, *fler)]; bpy.context.view_layer.objects.active = o
def ur(o): m = o.data; P = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', P); F = np.empty(len(m.polygons) * 3, np.int32); m.polygons.foreach_get('vertices', F); return P.reshape(-1, 3).astype(float), F.reshape(-1, 3).astype(np.int64)


def gles(P, F, mal, vikt):
    """färre trianglar. vikt = hur viktig varje punkt är (0-1): där blir det fler kvar"""
    o = natet(P, F); g = o.vertex_groups.new(name='v'); q = np.round(np.clip(1 - vikt, 0, 1) * 20).astype(int)
    for k in np.unique(q): g.add(np.flatnonzero(q == k).tolist(), k / 20, 'REPLACE')
    m = o.modifiers.new('d', 'DECIMATE'); m.vertex_group = 'v'; m.vertex_group_factor = 1.; m.ratio = mal / len(F); m.use_collapse_triangulate = True; valj(o); bpy.ops.object.modifier_apply(modifier='d'); P, F = ur(o); bpy.data.objects.remove(o)
    E = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); u, n = np.unique(E, axis=0, return_counts=True); k = np.unique(u[n == 1]); k = k[P[k, 1] < .06]; P[k, 1] = 0; A_ = np.linalg.norm(np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]), axis=1); return P, F[A_ > 1e-7]


def veckla(P, F, L, tat, S=1024):
    """lägger ut ytan platt: L = vilken bit varje triangel hör till, tat = hur skarp varje bit ska vara. Ger uv per hörn på varje triangel"""
    from scipy.sparse import coo_matrix
    # jämna ut gränserna mellan bitarna: varje triangel tar samma bit som de flesta av grannarna
    n = len(F); E = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); k = E[:, 0] * len(P) + E[:, 1]; o = np.argsort(k, kind='stable'); T = np.tile(np.arange(n), 3)[o]; ko = k[o]; i = np.flatnonzero(ko[1:] == ko[:-1]); G = coo_matrix((np.ones(len(i)), (T[i], T[i + 1])), (n, n)).tocsr(); G = G + G.T
    for _ in range(12): R = np.stack([np.asarray(G @ (L == q)).ravel() + 1.1 * (L == q) for q in range(len(tat))], 1); L = R.argmax(1)
    ob = natet(P, F); me = ob.data; somm = {tuple(E[o[j]]) for j in i if L[T[j]] != L[T[j + 1]]}
    for e in me.edges:
        if tuple(sorted(e.vertices)) in somm: e.use_seam = True
    me.uv_layers.new(name='uv'); valj(ob); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.unwrap(method='ANGLE_BASED', margin=0); bpy.ops.uv.minimize_stretch(iterations=60); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
    U = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', U); U = U.reshape(-1, 2); U *= np.repeat(np.array(tat)[L], 3)[:, None]; me.uv_layers[0].data.foreach_set('uv', U.ravel())
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin=5 / S, margin_method='FRACTION', shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT'); me.uv_layers[0].data.foreach_get('uv', V := np.empty(len(me.loops) * 2, np.float32)); bpy.data.objects.remove(ob)
    return V.reshape(-1, 3, 2).astype(float), L


def baka(lag, hog, S, prover=24, avst=.10):
    """lag = (P, F, uv per hörn, normaler), hog = skulpturens delar. Ger färg, normal, skugga och glans som bilder (S x S), rad 0 längst ner"""
    sc = tomt(); sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.bake.margin = 10; sc.render.bake.use_selected_to_active = True; sc.render.bake.cage_extrusion = avst; sc.render.bake.max_ray_distance = avst * 2.4; w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = 1.6
    P, F, UV, N = lag; L = natet(P, F, 'lag', N=N); u = L.data.uv_layers.new(name='uv'); u.data.foreach_set('uv', UV.astype(np.float32).ravel()); m = bpy.data.materials.new('l'); m.use_nodes = True; L.data.materials.append(m); im = bpy.data.images.new('b', S, S, float_buffer=True, is_data=True); t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t; H = []; ut = {}
    def lys(namn):
        m = bpy.data.materials.new(namn); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); a = n.nodes.new('ShaderNodeVertexColor'); a.layer_name = namn; e = n.nodes.new('ShaderNodeEmission'); o = n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(a.outputs[0], e.inputs[0]); n.links.new(e.outputs[0], o.inputs[0]); return m
    M = {q: lys(q) for q in ('farg', 'glans')}
    for namn, p, f, c, g, _, mitt in hog:
        o = natet(p, f, namn, c); a = o.data.color_attributes.new('glans', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.repeat(np.c_[g, g, g, g], 1, 0).astype(np.float32).ravel()); o.data.materials.append(M['farg']); o['sort'] = namn; H.append(o)
        if not mitt: s = natet(p * [1, -1, 1], f[:, ::-1], 'spegel'); s['sort'] = 'spegel'
    delar = [o for o in H if o['sort'] in ('kropp', 'huvud', 'kake')]
    def kor(typ, **k): valj(L, *delar); bpy.ops.object.bake(type=typ, **k); a = np.empty(S * S * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(S, S, 4)[..., :3].copy()
    sc.cycles.samples = 4; ut['farg'] = kor('EMIT'); ut['normal'] = kor('NORMAL', normal_space='TANGENT')
    for o in delar: o.data.materials[0] = M['glans']
    ut['glans'] = kor('EMIT')[..., 0]; sc.cycles.samples = prover; ut['ao'] = kor('AO')[..., 0]; return ut


def bitar(d, X, N, W):
    """vilken bit i bilden varje triangel hör till, och hur skarp den biten ska vara: svansen, bålen, halsen, huvudet, gapet, och benens utsida, insida, tår och fotsulor"""
    sk = d.skelett; w = lambda *n: sum(W[:, i] for i, q in enumerate(sk.namn) if any(q.startswith(x) for x in n)); x = X[:, 0]; L = np.full(len(X), 1); L[x < d.snitt[0]] = 0; L[x > d.snitt[1]] = 2; L[x > d.snitt[2]] = 3; L[(d.gap(X, N) > .5) & (x > d.snitt[2])] = 4
    for i, b in enumerate(sk.par): n = b['namn']; be = w(n) > .5; fo = w(n + '3') > .45; L[be] = 5 + 4 * i; L[be & (N[:, 1] < 0)] = 6 + 4 * i; L[be & fo] = 7 + 4 * i; L[be & fo & (N[:, 2] < -.25)] = 8 + 4 * i
    return (d.bit(X, N, W, L) if hasattr(d, 'bit') else L), d.tat


def latt(d, hog):
    """den lätta modellen: (punkter, normaler, uv, vikter, trianglar) för halvan y >= 0, och vad som ska bakas"""
    from scipy.spatial import cKDTree
    sk = d.skelett; g = 1e3; delar = []
    for namn, falt, mal in [('kropp', d.hel, d.mal[0])] + ([('kake', d.kake, d.mal[1])] if d.kake else []):
        h = d.grov[0] if namn == 'kropp' else d.grov[1]; P, F = storst(*yta(falt, h)); P = jamna(P, F, 2); W = sk.vikter(P, namn == 'kake'); v = d.viktigt(P, W) if namn == 'kropp' else np.full(len(P), .5); P, F = gles(P, F, mal, v)
        # punkterna läggs på skulpturens yta (där fjäll och rynkor är med i medel), och får skulpturens normaler
        H = [q for q in hog if (q[0] == 'kake') == (namn == 'kake') and q[0] in ('kropp', 'huvud', 'kake')]; hp = np.concatenate([q[1] for q in H]); hn = np.concatenate([normaler(q[1], q[2]) for q in H]); T = cKDTree(hp); _, i = T.query(P, 24); D = ((hp[i] - P[:, None]) * hn[i]).sum(-1); N0 = normaler(P, F); bra = (hn[i] * N0[:, None]).sum(-1) > .2; m = np.abs(P[:, 1]) < 1e-5; flytt = (D * bra).sum(1) / np.maximum(bra.sum(1), 1); P = P + N0 * np.clip(flytt, -.05, .05)[:, None]; P[m, 1] = 0
        N = norm((hn[i] * bra[..., None]).sum(1) + N0 * .5); N[m, 1] = 0; N = norm(N); C = P[F].mean(1); FN = norm(np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])); L, tat = bitar(d, C, FN, sk.vikter(C, namn == 'kake')) if namn == 'kropp' else (np.where(d.gap(C, FN, True) > .5, 1, 0) + 20, None); delar.append((P, F, N, L, sk.vikter(P, namn == 'kake')))
    # alla bitarna packas i samma bild
    n = 0; Ps, Fs, Ns, Ls, Ws = [], [], [], [], []
    for P, F, N, L, W in delar: Ps.append(P); Fs.append(F + n); Ns.append(N); Ls.append(L); Ws.append(W); n += len(P)
    P, F, N, L, W = map(np.concatenate, (Ps, Fs, Ns, Ls, Ws)); tat = np.array((d.tat + [1] * 20)[:20] + [d.tat[3], d.tat[4]], float); tomt(); UV, L = veckla(P, F, L, tat); UV[..., 1] = REMSA / 1024 + UV[..., 1] * (1 - REMSA / 1024); return P, F, N, UV, W


def dela_uv(P, F, N, UV, W):
    """en punkt för varje uv: punkter på sömmarna blir flera"""
    q = np.concatenate([F.reshape(-1, 1), np.round(UV.reshape(-1, 2) * 65535).astype(np.int64)], 1); u, inv = np.unique(q, axis=0, return_inverse=True); i = u[:, 0]; return P[i], inv.reshape(-1, 3), N[i], u[:, 1:] / 65535, W[i]


def smatt_latt(d):
    """ögon, tänder, klor och horn i den lätta modellen, med uv i remsan längst ner"""
    ut = []; sk = d.skelett
    for sort, f, ben, mitt in d.smatt: P, F, uv = f(False); x, y, w, h = RUTOR[sort]; W = np.zeros((len(P), sk.n)); W[:, sk.namn.index(ben)] = 1; ut.append((mitt, (P, F, normaler(P, F), (np.array([x + 3, y + 3]) + np.clip(uv, 0, 1) * [w - 6, h - 6]) / 1024, W)))
    return ut


def bilder(d, B, S):
    """de färdiga bilderna: färg (med skuggor inbakade), och normaler med glans i blått. Rad 0 är längst ner"""
    ao = np.clip(B['ao'], 0, 1); farg = np.clip(B['farg'], 0, 1); no = B['normal'] * 2 - 1; gl = np.clip(B['glans'], 0, 1)
    farg = farg * (1 - .62 * (1 - ao) ** .9)[..., None]; gl = gl * (.35 + .65 * ao); k = S / 1024; r = round(REMSA * k); no[:r] = (0, 0, 1); gl[:r] = 0; farg[:r] = 0
    for sort in {q[0] for q in d.smatt}:
        x, y, w, h = [round(v * k) for v in RUTOR[sort]]; v, u = np.mgrid[0:h, 0:w]; m = 3 * k; uv = np.stack([np.clip((u + .5 - m) / (w - 2 * m), 0, 1), np.clip((v + .5 - m) / (h - 2 * m), 0, 1)], -1); c, g = smatt_farg(sort, uv, d.farg); farg[y:y + h, x:x + w] = np.clip(c, 0, 1); gl[y:y + h, x:x + w] = g; H = smatt_hojd(sort, uv); dy, dx = np.gradient(H); q = np.stack([-dx * w / 6.28, -dy * h / 6.28, np.ones_like(H)], -1); no[y:y + h, x:x + w] = norm(q)
    srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055); f8 = lambda q: (np.clip(q, 0, 1) * 255 + .5).astype(np.uint8); return f8(srgb(farg)), f8(np.concatenate([no[..., :2] * .5 + .5, gl[..., None]], -1))


def gor(namn, S=1024, fin=1., prover=24, ut='/tmp/dino-bygge'):
    """allt för en art, sparat i en npz som resten av verktygen läser"""
    import arter, time
    t = time.time(); d = getattr(arter, namn)(); os.makedirs(ut, exist_ok=True); hog = skulptur(d, fin); print(namn, 'skulptur', sum(len(q[1]) for q in hog), round(time.time() - t), flush=True)
    P, F, N, UV, W = latt(d, hog); print('lätt', len(P), len(F), round(time.time() - t), flush=True); B = baka((P, F, UV, N), hog, S, prover); farg, no = bilder(d, B, S); print('bakat', round(time.time() - t), flush=True)
    P, F, N, uv, W = dela_uv(P, F, N, UV, W); sm = smatt_latt(d); par = [(P, F, N, uv, W)] + [q for m, q in sm if not m]; Q = par + [q for m, q in sm if m]; n = np.cumsum([0] + [len(q[0]) for q in Q]); np.savez(f'{ut}/{namn}.npz', P=np.concatenate([q[0] for q in Q]), F=np.concatenate([q[1] + k for q, k in zip(Q, n)]), N=np.concatenate([q[2] for q in Q]), uv=np.concatenate([q[3] for q in Q]), W=np.concatenate([q[4] for q in Q]), farg=farg, normal=no, par=[n[len(par)], 3 * sum(len(q[1]) for q in par)])      # par = så många punkter och hörn som ska speglas, resten står för sig själva
    from PIL import Image
    for q, a in (('', farg), ('-n', no)): Image.fromarray(a[::-1]).save(f'{ut}/{namn}{q}.png')
    print(namn, 'hela djuret:', n[len(par)] + n[-1], 'punkter,', sum(len(q[1]) for q in par) + sum(len(q[1]) for q in Q), 'trianglar', round(time.time() - t), 's', flush=True)


if __name__ == '__main__':
    import sys
    for n in sys.argv[1].split(','): gor(n, *[int(v) for v in sys.argv[2:3]])
