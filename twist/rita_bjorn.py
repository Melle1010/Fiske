# Björnarna vid Laxfloden (prototyp/varldar/nordamerika/twist.js): en grizzlybjörn byggd av runda former som smälts ihop, med päls av tunna strån, fotograferad rakt uppifrån.
# Huvudet pekar åt höger. 24 bilder: 8 när den går, 9 när den tittar från höger till vänster, och 7 när den sticker ner huvudet i vattnet och tar en lax.
# Kör:  python twist/rita_bjorn.py [bild ...]   och sedan  python twist/rita_bjorn.py packa      (cirka fyra minuter, behöver bpy, numpy, scipy och Pillow)
import math, os, sys, tempfile, numpy as np
HAR = os.path.dirname(os.path.abspath(__file__)); TMP = os.path.join(tempfile.gettempdir(), 'twistbjorn'); os.makedirs(TMP, exist_ok=True)
V = lambda *a: np.array(a, float); mix = lambda a, b, t: a + (b - a) * t; sstep = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
SIDA = 2.9      # bildens bredd i meter
def pose(b):      # (gångens fas eller None, huvudets vridning, huvudet ner 0-1, lax i munnen)
    if b < 8: return 2 * math.pi * b / 8, .10 * math.sin(2 * math.pi * b / 8), .25, False
    if b < 17: return None, mix(-.75, .75, (b - 8) / 8), .12, False
    k = b - 17; return None, .10, [.35, .65, .95, 1.0, .85, .5, .2][k], k > 3
def kropp(b):      # klumpar: (mitt, radier, vridning runt z, del) och benen som kedjor av kulor
    fas, vr, ner, lax = pose(b); K = []; L = lambda *a, r, v=0., d='k': K.append((V(*a), V(*r), v, d)); sv = 0 if fas is None else .035 * math.sin(fas)
    L(-.62, sv, .80, r=(.38, .37, .37)); L(-.80, sv, .72, r=(.24, .28, .30)); L(-.22, sv * .4, .74, r=(.52, .33, .35)); L(.20, -sv * .4, .82, r=(.36, .36, .36)); L(.28, -sv, 1.06, r=(.25, .19, .22)); L(-1.04, sv, .80, r=(.07, .055, .07))
    n0 = V(.46, -sv, .90); ut = lambda l, v, z: n0 + V(l * math.cos(v), l * math.sin(v), z)      # halsen och huvudet vrids runt bogen
    z1, z2, z3 = mix(.0, -.30, ner), mix(.02, -.60, ner), mix(-.08, -.84, ner); q1 = ut(.16, vr * .5, z1); q2 = ut(.56, vr * .9, z2); q3 = ut(.82, vr, z3); K.append((n0, V(.26, .25, .27), 0, 'k')); K.append((q1, V(.24, .20, .21), vr * .5, 'k')); K.append((ut(.36, vr * .7, (z1 + z2) / 2), V(.18, .155, .17), vr * .7, 'k'))
    K.append((q2, V(.175, .165, .15), vr, 'h')); K.append((ut(.49, vr * .85, z2 + .0), V(.13, .205, .13), vr, 'h')); K.append((q3, V(.150, .070, .066), vr, 'n')); K.append((ut(.71, vr, mix(z2, z3, .5)), V(.13, .095, .09), vr, 'n')); K.append((ut(.955, vr, z3 - .01), V(.034, .040, .030), vr, 'svart'))
    for s in (1, -1):
        c, d = math.cos(vr), math.sin(vr); e = q2 + V(-.115 * c - s * .185 * d, -.115 * d + s * .185 * c, .115); K.append((e, V(.045, .082, .075), vr + s * .45, 'ora'))
        f1, f2 = (.5 * s, -.45 * s) if fas is None else (math.sin(fas + (0 if s > 0 else math.pi)), math.sin(fas + (math.pi if s > 0 else 0) + .5))
        for t in np.linspace(0, 1, 7): K.append((V(.34 + .26 * f1 * t + .12 * t, s * mix(.25, .37, t), mix(.72, .10, t)), V(*[mix(.17, .115, t)] * 3), 0, 'ben')); K.append((V(-.66 + .26 * f2 * t + .04 * t, s * mix(.24, .38, t), mix(.70, .10, t)), V(*[mix(.21, .12, t)] * 3), 0, 'ben'))
        K.append((V(.34 + .26 * f1 + .26, s * .38, .075), V(.17, .115, .075), s * .1, 'ben')); K.append((V(-.66 + .26 * f2 + .17, s * .39, .07), V(.19, .11, .07), s * .15, 'ben'))
    return K, (q3, vr, lax)
def yta(K, steg=.026):      # ett avståndsfält där klumparna smälts ihop, och punkter på ytan med riktning ut
    lo, hi = V(-1.35, -.95, -.05), V(1.6, .95, 1.42); G = np.stack(np.meshgrid(*[np.arange(a, b, steg) for a, b in zip(lo, hi)], indexing='ij'), -1); f = np.full(G.shape[:3], 9.0); k = .075
    for m, r, v, d in K:
        P = G - m; c, s = math.cos(v), math.sin(v); X = np.stack([(P[..., 0] * c + P[..., 1] * s) / r[0], (-P[..., 0] * s + P[..., 1] * c) / r[1], P[..., 2] / r[2]], -1); n = np.linalg.norm(X, axis=-1); e = (n - 1) * r.min() if d in ('ora', 'svart') else (n - 1) * n / np.maximum(np.linalg.norm(X / r, axis=-1), 1e-6); kk = .02 if d in ('ora', 'svart') else k; h = np.clip(.5 + .5 * (f - e) / kk, 0, 1); f = f * (1 - h) + e * h - kk * h * (1 - h)
    return lo, steg, f
def rendera(b):
    import bpy; from scipy.ndimage import map_coordinates, gaussian_filter
    K, (nos, vr, lax) = kropp(b); lo, st, f = yta(K); f = gaussian_filter(f, .6); g = np.stack(np.gradient(f, st), -1); rng = np.random.default_rng(3); las = lambda A, P: map_coordinates(A, ((P - lo) / st).T, order=1, mode='nearest')
    norm = lambda P: (lambda n: n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6))(np.stack([las(g[..., i], P) for i in range(3)], 1))
    N = 150000; P = rng.uniform(V(-1.3, -.9, .0), V(1.55, .9, 1.4), (N * 14, 3)); d = las(f, P); P = P[np.abs(d) < .045]; P = P[:N]
    for _ in range(4): P = P - norm(P) * las(f, P)[:, None]
    n = norm(P); dist = np.stack([np.linalg.norm((P - m) / r, axis=1) for m, r, v, q in K], 1); D = np.array([q for *_, q in K])[dist.argmin(1)]
    # pälsen: ljusare toppar, mörka ben och öron, ljus nos och en ljus krage över bogen
    langd = np.select([D == 'svart', D == 'n', D == 'h', D == 'ora', D == 'ben'], [.004, .022, .045, .030, .050], .085) * rng.uniform(.7, 1.25, len(P)); klump = lambda P, s: np.sin(P[:, 0] * s + 2 * np.sin(P[:, 1] * s * .7)) * np.sin(P[:, 1] * s * 1.1 + P[:, 2] * s)
    bas = np.where((D == 'ben')[:, None], V(.026, .012, .006), V(.070, .031, .012)); bas = np.where((D == 'n')[:, None], V(.17, .095, .045), bas); bas = np.where((D == 'h')[:, None], V(.092, .044, .018), bas); bas = np.where((D == 'ora')[:, None], V(.034, .017, .009), bas); bas = np.where((D == 'svart')[:, None], V(.006, .005, .005), bas)
    ljus = np.exp(-((P[:, 0] - .24) / .26) ** 2) * sstep(.75, 1.1, P[:, 2]) * (D == 'k'); topp = bas * 1.7 + V(.15, .092, .040) * (.10 + 1.25 * ljus)[:, None]; topp = np.where((D == 'svart')[:, None], bas, topp); skift = (1 + .28 * klump(P, 19) + rng.uniform(-.22, .22, len(P)))[:, None]; bas, topp = bas * skift, topp * skift; blot = 1 - .5 * sstep(.42, .16, P[:, 2])[:, None]; bas, topp = bas * blot, topp * blot
    bak = V(-1, 0, 0) + np.stack([0 * P[:, 0], .5 * P[:, 1], -.35 * np.abs(P[:, 1])], 1); bak -= n * (bak * n).sum(1, keepdims=True); bak /= np.maximum(np.linalg.norm(bak, axis=1, keepdims=True), 1e-6); rik = n * .55 + bak * .8 + rng.normal(0, .16, P.shape) + V(0, 0, -.12); rik /= np.linalg.norm(rik, axis=1, keepdims=True); boj = bak * .35 + V(0, 0, -.30)
    si = np.cross(rik, n); si /= np.maximum(np.linalg.norm(si, axis=1, keepdims=True), 1e-6); br = .0052; T = [0, .4, .75, 1]; vs, cs = [], []
    for t, w in zip(T, (1, .85, .5, .06)):
        m = P + rik * (langd * t)[:, None] + boj * (langd * t * t)[:, None]; c = bas + (topp - bas) * t ** 1.3; vs += [m - si * br * w, m + si * br * w]; cs += [c, c]
    n0 = len(P); X = np.concatenate(vs); C = np.concatenate(cs); q = np.arange(n0); Y = np.concatenate([np.stack([q + 2 * i * n0, q + (2 * i + 1) * n0, q + (2 * i + 3) * n0, q + (2 * i + 2) * n0], 1) for i in range(3)])
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    def nat(X, Y, C, rough, namn):
        m = bpy.data.meshes.new(namn); m.from_pydata(X, [], Y); a = m.color_attributes.new('farg', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([C, np.ones((len(C), 1))], 1).astype(np.float32).ravel()); m.polygons.foreach_set('use_smooth', [True] * len(Y)); o = bpy.data.objects.new(namn, m); sc.collection.objects.link(o)
        mt = bpy.data.materials.new(namn); mt.use_nodes = True; nd = mt.node_tree.nodes; p = nd['Principled BSDF']; at = nd.new('ShaderNodeAttribute'); at.attribute_name = 'farg'; mt.node_tree.links.new(at.outputs[0], p.inputs[0]); p.inputs['Roughness'].default_value = rough; p.inputs['Specular IOR Level'].default_value = .25; m.materials.append(mt); return o
    nat(X, Y, C, .55, 'pals')
    # huden under pälsen: en tät skärva i varje punkt, så att det aldrig syns igenom
    a1 = np.cross(n, V(.3, .5, .8)); a1 /= np.linalg.norm(a1, axis=1, keepdims=True); a2 = np.cross(n, a1); r = .014; S = P - n * .008; nat(np.concatenate([S - a1 * r - a2 * r, S + a1 * r - a2 * r, S + a1 * r + a2 * r, S - a1 * r + a2 * r]), np.stack([q, q + n0, q + 2 * n0, q + 3 * n0], 1), np.concatenate([bas * .55] * 4), .8, 'hud')
    if lax:      # laxen tvärs över munnen
        t = np.linspace(-1, 1, 25); w = .056 * np.sqrt(np.clip(1 - np.abs(t) ** 2.2, 0, 1)) + .004; w[-3:] = [.022, .045, .066]; m = nos + V(math.cos(vr) * .05, math.sin(vr) * .05, -.02); u = V(-math.sin(vr), math.cos(vr), 0); fr = V(math.cos(vr), math.sin(vr), 0); v = np.linspace(0, 2 * math.pi, 12, endpoint=False)
        X = np.array([m + u * .33 * s + fr * (.05 * s * s) + fr * a * math.cos(h) + V(0, 0, a * .8 * math.sin(h)) for s, a in zip(t, w) for h in v]); Y = np.array([(i * 12 + j, i * 12 + (j + 1) % 12, (i + 1) * 12 + (j + 1) % 12, (i + 1) * 12 + j) for i in range(24) for j in range(12)]); C = np.array([(.05, .07, .035) if s < -.62 else (.30, .030, .016) for s in t for h in v]); nat(X, Y, C, .35, 'lax')
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.80, .90, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .80
    s = bpy.data.lights.new('s', 'SUN'); s.energy = 5.2; s.angle = .12; so = bpy.data.objects.new('s', s); so.rotation_euler = (.55, .55, 0); sc.collection.objects.link(so)
    k = bpy.data.cameras.new('k'); k.type = 'ORTHO'; k.ortho_scale = SIDA; ko = bpy.data.objects.new('k', k); ko.location = (.10, 0, 5); sc.collection.objects.link(ko); sc.camera = ko
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 40; sc.cycles.use_denoising = False; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.resolution_x = 512; sc.render.resolution_y = 288; sc.render.threads_mode = 'FIXED'; sc.render.threads = 3; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = f'{TMP}/{b:02d}.png'; bpy.ops.render.render(write_still=True); print('KLAR', b, flush=True)
def packa(ut):
    from PIL import Image
    A = Image.new('RGBA', (160 * 8, 90 * 3))
    for b in range(24): A.paste(Image.open(f'{TMP}/{b:02d}.png').resize((160, 90), Image.LANCZOS), (b % 8 * 160, b // 8 * 90))
    A.save(ut, quality=86, method=6, alpha_quality=92); print(ut, A.size, os.path.getsize(ut) // 1024, 'kB')
if __name__ == '__main__':
    if 'packa' in sys.argv: packa(f'{HAR}/../prototyp/img/varldar/nordamerika/twist/bjorn.webp'); sys.exit()
    for b in map(int, sys.argv[1:] or range(24)): rendera(b)
