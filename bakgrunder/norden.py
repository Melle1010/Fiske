# Nordens bakgrunder. Varje funktion ritar en scen och sparar dess delar (bak = längst bak, fram = framför fisken eller längst ner)
from verktyg import *

def vild():      # en skogssjö i gryningen: dimma över vattnet, granar och björkar, och vass längst fram
    hor = .47; A = tona([(0, hexa('#5f9fc4')), (.28, hexa('#a9cfd2')), (.44, hexa('#ffe9bd')), (.5, hexa('#ffe2a6'))]) * 1.05; A = moln(.52, .62, .20, hexa('#fff3dd') * 1.15, hexa('#c9b9a8'), 1, A, hor, .9); A = sken(A, .30, .40, (1., .72, .36), .5, .8, 1.3); A = skiva(A, .30, .395, .030, (4., 3.4, 2.4), .006)
    s = scen(); luft((.62, .74, .80), .75); sol((-.42, 1, .30), (1, .80, .52), 5.5, .02); sol((.5, -1, .8), (.75, .88, 1), .9, .5); kamera((0, 0, 1.5), (0, 10, 1.5), 35, (0, (hor - .5) * H / B)); fond(A, 900, hor=hor, kz=1.5); vatten((.012, .030, .024), .02, (.8, .16), .035)
    r = R(4); g = [vaxt('norden', n) for n in ('gran1', 'gran2', 'gran3', 'tall1')]; b = [vaxt('norden', n) for n in ('bjork1', 'bjork3', 'al2')]; k = [vaxt('norden', n) for n in ('kant1', 'kant2')]; v = [vaxt('norden', n) for n in ('vass1', 'vass2')]
    strand = lambda x: 105 + 26 * math.sin(x * .021 + .6) + 14 * math.sin(x * .06); m = yta('mark', (.05, .07, .02), 1.)
    falt_mark(lambda x, y: np.clip((y - (105 + 26 * np.sin(x * .021 + .6) + 14 * np.sin(x * .06))) * .06, -.6, 14) - .05, m, (-420, 420), (60, 330), tatt=False)
    for i in range(330):
        x = r.uniform(-190, 190); y = strand(x) + 3 + r.random() ** 1.5 * 120; satt(r.choice(g if r.random() < .84 else b[:1]), x, y, min(13, (y - strand(x)) * .06) - .2, r.uniform(.75, 1.25), r.uniform(0, 6))
    for i in range(70): x = r.uniform(-120, 120); satt(r.choice(k), x, strand(x) + .5, -.1, r.uniform(1.4, 2.4), r.uniform(-.3, .3))
    # udden till höger, nära, med träd som når upp i bildens överkant
    falt_mark(lambda x, y: .9 * sstep(9, 17, x + (y - 26) * -.16) - .25 + .1 * np.sin(x * 2) * np.sin(y), m, (4, 60), (18, 60), tatt=False)
    for n, x, y, q in ((g[0], 15.5, 31, .82), (g[1], 19, 36, .95), (b[0], 12.2, 33, .60), (g[2], 24, 40, 1), (b[2], 14.5, 27.5, .52), (g[1], 17, 44, 1.1)): satt(n, x, y, .45, q, x)
    for i in range(12): satt(r.choice(k), 10.5 + i * .9, 27 + r.uniform(-1, 3), .3, r.uniform(.8, 1.3), r.uniform(-.4, .4))
    for i in range(16): satt(r.choice(v), 7.6 + i * .52 + r.uniform(-.3, .3), 26 + r.uniform(-1.5, 1.5) - i * .12, -.25, r.uniform(.6, .9), i)
    # udden till vänster, längre bort
    for n, x, y, q in ((b[0], -25, 50, .8), (g[0], -29, 54, .9), (g[2], -33, 52, 1), (g[1], -37, 50, 1.05)): satt(n, x, y, .2, q, x)
    b_ = dis(ta(), (1.0, .86, .62), 230, 25, .92, bort=800); A = b_[0]; d = brus((H, B), (5, 2.2), 3)[..., None]; h = np.exp(-((Y - hor - .012) / .050) ** 2)[..., None]; A = mix(A, V(1.05, .93, .74), h * (.25 + .75 * d) * .85 * sstep(20, 70, b_[2])); A = A + V(1., .78, .42) * stralar(.30, .39, 20, 4, .55) * .30; spara(ton(bland(A, .35), 1.0, 1.08, 1.12), 'vild', 'bak')
    s = scen(1060, 330, 48); luft((.62, .74, .80), .8); sol((-.42, 1, .42), (1, .82, .55), 6, .03); sol((.5, -1, .8), (.85, .92, 1), 1.6, .5); kamera((0, 0, 1.0), (0, 10, 1.0), 35); r = R(8); v = [vaxt('norden', n) for n in ('vass1', 'vass2', 'dun', 'starr1')]
    for i in range(34): x = r.uniform(-3.4, 3.4); satt(v[r.choice((0, 1, 2, 3, 3))], x, 5.6 + r.uniform(-.7, .9), -1.42 - .42 * math.exp(-(x / 1.7) ** 2), r.uniform(.72, 1.0), r.uniform(0, 6))
    G, a = skild(ta(), ljus=.9, kontrast=1.1, matt=1.1); spara(G, 'vild', 'fram', 74, a)
SCENER = {'vild': vild}

def djuphavs():      # havsbotten långt nere: ljus från ytan, klippor med koraller, och maneter som lyser
    A = tona([(0, hexa('#2488b0')), (.30, hexa('#0e4c78')), (.65, hexa('#062645')), (1, hexa('#030f20'))]); A = sken(A, .56, -.12, (.16, .55, .70), .60, .8, 1.4); A = A + V(.20, .55, .66) * ovanljus(3, 5, spets=(.58, -.55), ned=1.5) * .55
    scen(); luft((.10, .32, .50), .8); sol((.12, .25, 1), (.35, .85, 1.), 3.2, .3); kamera((0, 0, 2.6), (0, 10, 2.35), 30); r = R(5); m = knott(yta('b', (.10, .13, .15), .9), 3, .8, .1, [(.3, (.03, .045, .05)), (.5, (.10, .13, .14)), (.7, (.24, .27, .26))]); st = L.stensort([(.03, .045, .05), (.10, .13, .15), (.22, .26, .27)], (.05, .10, .09))
    falt_mark(lambda x, y: .5 * np.sin(x * .5 + 1) * np.sin(y * .33) + .18 * np.sin(x * 1.9) * np.sin(y * 1.3 + 2) + .05 * np.abs(x) ** 1.25 * sstep(3, 9, y), m, (-90, 90), (1.5, 60))
    for x, y, q in ((6.4, 13, 2.6), (8.6, 15, 3.6), (4.6, 14, 1.3), (-7.4, 14, 2.4), (-9.6, 17, 3.7), (-5.2, 12, 1.0), (2.0, 24, 1.8), (-2.6, 27, 2.2), (12, 24, 5.4), (-15, 26, 5.6), (1.2, 7.4, .42), (-2.8, 7.0, .5), (3.4, 7.6, .6)): T.sten(r, x, y, q, st, 1.15)
    def korall(H_, farg, fro): fore = set(bpy.context.scene.collection.objects); a, _ = L.klungtrad(R(fro), H_, .46, .94, 60, 60, .5, .022, .30, .7, .36, stammar=4, spret=.5, krok=.8); a.objekt('k', knott(yta('k', farg, .7), 30, .5, .02)); return samla(fore)
    k = [korall(1.5, f, i) for i, f in enumerate(((.62, .10, .05), (.70, .36, .10), (.55, .12, .30), (.75, .62, .50)))]
    for x, y, z, q, i in ((5.0, 10.6, .7, 1.1, 0), (6.6, 10.8, 1.9, 1.0, 3), (4.0, 9.4, .1, .8, 2), (-5.4, 10.4, .8, 1.15, 1), (-7.0, 11.6, 1.8, 1.2, 0), (-3.9, 8.8, .05, .7, 3), (.4, 8.4, -.1, .55, 1), (2.2, 8.0, 0, .5, 0), (-1.6, 7.6, -.1, .5, 2), (8.6, 12, 3.4, 1.1, 1), (-9.5, 13.4, 3.6, 1.1, 2)): satt(k[i], x, y, z, q, x * 3)
    b_ = dis(ta(), A, 13, 5, 1.); A = over(A, b_); A = A + V(.16, .50, .62) * ovanljus(3, 5, spets=(.58, -.55), ned=1.8) * .22; spara(ton(bland(A, .3, (.4, 1.2)), 1.0, 1.14, 1.14), 'djuphavs')
    # en manet som lyser av sig själv
    scen(420, 620, 64); luft((0, 0, 0), 0); kamera((0, -9, -.55), (0, 0, -.62), 92)
    def lys(namn, f1, f2, kant, mitt, tack): m = bpy.data.materials.new(namn); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); u, x, e, t, w, no, mm = [n.new(q) for q in ('ShaderNodeOutputMaterial', 'ShaderNodeMixShader', 'ShaderNodeEmission', 'ShaderNodeBsdfTransparent', 'ShaderNodeLayerWeight', 'ShaderNodeTexNoise', 'ShaderNodeMapRange')]; w.inputs[0].default_value = .35; l.new(T.ramp(n, l, w.outputs[1], [(0, f1), (1, f2)]), e.inputs[0]); e.inputs[1].default_value = kant; l.new(w.outputs[1], mm.inputs[0]); mm.inputs[3].default_value = mitt; mm.inputs[4].default_value = tack; l.new(mm.outputs[0], x.inputs[0]); l.new(t.outputs[0], x.inputs[1]); l.new(e.outputs[0], x.inputs[2]); l.new(x.outputs[0], u.inputs[0]); return m
    kl = lys('kl', (.10, .45, .85), (.75, .95, 1.), 1.5, .16, .85); inre = lys('in', (.95, .35, .75), (1., .70, .95), 1.5, .35, .7); tr = lys('tr', (.25, .65, 1.), (.7, .9, 1.), 1.2, .28, .5); w = np.linspace(0, 1, 40)
    svarv([(.76 * math.sin(a * 1.72) ** .9 + .001, .62 * math.cos(a * 1.66)) for a in w] + [(.70, -.08), (.60, -.02)], kl, 72); svarv([(.60 * math.sin(a * 1.6) + .001, .10 + .40 * math.cos(a * 1.57)) for a in w], kl, 60); r = R(2)
    for i in range(4): a = i * 1.571 + .5; tub([(.20 * math.cos(a) + .13 * math.cos(b), .20 * math.sin(a) + .13 * math.sin(b), .30 + .03 * math.sin(3 * b)) for b in np.linspace(0, 6.283, 14)], [.045] * 14, inre)
    for i in range(4):
        a = i * 1.571 + .2; P = [(.12 * math.cos(a) + .10 * q * math.sin(q * 5 + i), .12 * math.sin(a) + .06 * math.cos(q * 6 + i), .1 - q * 1.75) for q in np.linspace(0, 1, 22)]; tub(P, [.075, .10, .09, .11, .08, .09, .06, .07, .04, .03, .008], inre, 10)
    for i in range(30): a = i * .2094; f = r.uniform(0, 6); l_ = r.uniform(1.0, 1.95); tub([(.72 * math.cos(a) * (1 - .25 * q) + .09 * q * math.sin(q * 7 + f), .72 * math.sin(a) * (1 - .25 * q), -.06 - q * l_) for q in np.linspace(0, 1, 16)], [.011, .008, .004], tr, 6)
    b_ = ta(); g = [np.concatenate([gaussian_filter(b_[0][..., i], s_)[..., None] for i in range(3)], 2) for s_ in (9, 30)]; G = (b_[0] + g[0] * .35 + g[1] * .35) * .62; a = np.clip(np.maximum(b_[1][..., 0], G.max(-1) * 1.15), 0, 1); spara(ton(G / np.maximum(a, .02)[..., None], 1.0, 1.05, 1.25, 0), 'djuphavs', 'manet', 78, a)
SCENER['djuphavs'] = djuphavs

def frusen():      # inne i en isgrotta, med snöfjäll i morgonsol utanför
    hor = .52; A = tona([(0, hexa('#5fa6dd')), (.35, hexa('#b5dcf2')), (.5, hexa('#ffe9d2'))]) * .95; A = moln(.02, .5, .17, (1.3, 1.24, 1.18), (.55, .66, .82), 2, A, hor); r = R(3)
    for i, (hj, f1, f2, tat) in enumerate(((.30, '#dbe9f6', '#8fb2d6', 3), (.17, '#eef6fd', '#9dbfe0', 5))):      # fjällen: ljusa sidor mot solen
        n = brus((1, B), (1, tat), 31 + i, 7)[0]; k = hor - hj * (.12 + 1.05 * np.abs(n - .42) * 1.9); m = sstep(-.002, .002, Y - k[None])[..., None]; q = brus((H, B), (12, 9), 40 + i, 6); s_ = sstep(-.10, .10, np.gradient(gaussian_filter(q, 2), axis=1) * 60 + np.gradient(k)[None] * 260 + .02)[..., None]; A = mix(A, mix(mix(hexa(f2), hexa(f1) * 1.25, s_), hexa('#ffeedd'), .45 * sstep(0, .3, Y - k[None])[..., None]), m)
    scen(prov=36); luft((.35, .62, 1.), .34); sol((-.42, 1, .42), (1, .90, .76), 4., .02); kamera((0, 0, 1.6), (0, 10, 1.75), 24); lampa((0, 9, 3.4), (.75, .90, 1), 260, 2.); lampa((1.5, 2.2, 3.2), (.45, .75, 1), 14, 1.)
    is_ = yta('is', (.42, .74, .93), .16, glans=.7); p = is_.node_tree.nodes['Principled BSDF']; p.inputs['Subsurface Weight'].default_value = .9; p.inputs['Subsurface Radius'].default_value = (.25, .8, 1.4); p.inputs['Subsurface Scale'].default_value = .7; knott(is_, 1.1, .55, .30, detalj=4, tojd=(1, .6, 1)); knott(is_, 9., .25, .03); p.inputs['Emission Color'].default_value = (.05, .28, .55, 1); p.inputs['Emission Strength'].default_value = .16
    n, m = 260, 420; yy = mix(1.0, 15, np.linspace(0, 1, n) ** 1.3)[:, None]; a = np.linspace(-.35, math.pi + .35, m)[None]; ru = brus((n, m), (5, 7), 6, 5) - .5; ru2 = np.abs(brus((n, m), (9, 14), 7, 3) - .5); rad = 1 + ru * .75 - ru2 * .55; vid = mix(4.6, 3.0, sstep(4, 14, yy)); hog = mix(3.5, 2.9, sstep(3, 13, yy)); mitt = .5 * np.sin(yy * .3)
    natform('grotta', np.stack([mitt + np.cos(a) * vid * rad, np.repeat(yy, m, 1), .2 + np.sin(a) * hog * rad], -1).reshape(-1, 3), rutnat(n, m), is_)
    sno = yta('sno', (.90, .94, 1.), .6, glans=.3); knott(sno, 2.5, .3, .1); knott(sno, 90, .25, .01); falt_mark(lambda x, y: -.02 + .22 * np.sin(x * .7 + 1) * np.sin(y * .5) + .10 * np.sin(x * 2.1 + y) + .10 * np.minimum(np.abs(x), 6) ** 1.5 * .5 - .06 * sstep(10, 40, y) * 6, sno, (-160, 160), (.8, 90))
    dg = bpy.context.evaluated_depsgraph_get()
    for i in range(90):      # istappar, bara där taket är plant nog för att hålla dem
        y = r.uniform(2.6, 9.); x = r.uniform(-1, 1) * 3.2; t_, tak, lut, *_ = bpy.context.scene.ray_cast(dg, Vector((x, y, 1.2)), Vector((0, 0, 1)))
        if not t_ or abs(lut.z) < .86: continue
        z = tak.z; l_ = r.uniform(.3, 1.15) * (.6 + .06 * y); q = r.uniform(.05, .11) * (.7 + l_); P = [(x + r.gauss(0, .01), y, z + .3 - (l_ + .3) * t) for t in np.linspace(0, 1, 9)]; tub(P, [q * 1.5, q, q * .8, q * .66, q * .55, q * .4, q * .28, q * .14, .004], is_, 12)
    for i in range(14): x = r.choice((-1, 1)) * r.uniform(1.8, 4.2); T.sten(r, x, r.uniform(3.5, 9), r.uniform(.25, .7), is_, 1.)
    b_ = ta(); A = over(A, dis(b_, (.80, .92, 1.05), 60, 6, .5)); A = A + V(1., .92, .78) * stralar(.30, .28, 14, 2, .5) * .16; A = sken(A, .40, .42, (.9, .92, .95), .30, .12, 1.4); spara(ton(bland(A, .2, (1., 2.2)), .92, 1.14, 1.12, .14), 'frusen')
SCENER['frusen'] = frusen

def spoklik():      # en dimmig skog på natten med döda träd och en blek måne
    hor = .60; A = tona([(0, hexa('#1b1638')), (.35, hexa('#453a72')), (.62, hexa('#8d7fb8')), (1, hexa('#5a4d86'))]); A = sken(A, .66, .20, (.60, .55, .85), .42, .9, 1.2); mane = brus((H, B), (16, 26), 12, 5)[..., None]; A = mix(A, V(1.0, .95, 1.1) * (.55 + .60 * mane), sstep(.106, .098, ring(.66, .20))[..., None]); n = brus((H, B), (3, 2.4), 5)[..., None]; A = mix(A, hexa('#7a6da8'), sstep(.45, .8, n) * .55 * sstep(-.1, .3, Y)[..., None])
    scen(); luft((.42, .36, .70), .45); sol((.20, 1, .52), (.80, .78, 1.), 2.2, .05); sol((-.6, -1, .6), (.45, .40, .80), .5, .5); kamera((0, 0, 1.5), (0, 10, 1.5), 32, (0, (hor - .5) * H / B)); r = R(7); bm = yta('b', (.030, .026, .034), .95); knott(bm, 5, .9, .1, tojd=(1, 1, .3))
    def dott(H_, fro, b=.34, kr=.70): fore = set(bpy.context.scene.collection.objects); a, _ = L.klungtrad(R(fro), H_, b, kr, 46, 46, .5, .030, .22, .75, .42, krok=1.5); a.objekt('t', bm); return samla(fore)
    d = [dott(9, 1), dott(8, 5, .40), dott(10, 9, .30), dott(7, 12, .42, .8)]; falt_mark(lambda x, y: .25 * np.sin(x * .5 + 1) * np.sin(y * .3) + .1 * np.sin(x * 1.7 + y), knott(yta('m', (.035, .035, .040), 1.), 3, .9, .1), (-90, 90), (1.5, 120))
    for x, y, q, i in ((6.2, 11.5, 1.05, 0), (-7.2, 12, 1.10, 1), (9.4, 17, 1.2, 2), (-4.6, 21, .95, 3), (3.4, 25, 1.05, 1), (-12.5, 22, 1.2, 0), (13.5, 26, 1.15, 3), (-1.2, 34, 1.1, 2), (8.0, 36, 1.2, 0), (-9.5, 38, 1.3, 1), (18, 42, 1.3, 2), (-19, 44, 1.4, 3), (2.4, 50, 1.3, 0), (-14, 55, 1.4, 2), (11, 58, 1.4, 1)): satt(d[i], x, y, -.1, q, x * 1.7)
    g = [vaxt('norden', n) for n in ('starr1', 'starr2')]; [satt(r.choice(g), r.uniform(-7, 7) * k / 4, k, -.05, r.uniform(.7, 1.2), i) for i in range(90) for k in [r.uniform(3.2, 11)]]
    sten = L.stensort([(.05, .045, .055), (.13, .12, .14), (.24, .23, .26)], (.05, .07, .05)); [setattr(T.sten(r, x, y, q, sten, 1.), 'scale', (q * .8, q * .28, q * h)) for x, y, q, h in ((-2.9, 6.6, .55, 1.5), (3.1, 7.4, .52, 1.6), (.7, 9.8, .5, 1.4), (-4.9, 9, .5, 1.5))]      # gamla gravstenar
    b_ = ta(); b_ = dis(b_, tona([(0, hexa('#4a3f7a')), (.6, hexa('#a093cc')), (1, hexa('#7f72b0'))]), 17, 6, .97); A = over(A, b_); A = A + V(.55, .5, .85) * stralar(.66, .20, 18, 5, .5) * .16; d_ = brus((H, B), (6, 2.6), 9)[..., None]; A = mix(A, hexa('#b3a8dc'), np.exp(-((Y - .70) / .13) ** 2)[..., None] * d_ * .75); spara(ton(bland(A, .4, (.5, 1.2)), 1.05, 1.1, 1.05), 'spoklik')
    x = np.linspace(0, 1, 1600)[None] * 6.283; h_ = 300; q = np.zeros((h_, 1600)); rng = np.random.default_rng(4)      # dimslöjor som driver förbi, kant i kant
    for i in range(70): k, fy, a = rng.integers(1, 9), rng.uniform(1, 7), rng.uniform(0, 6.3); q += np.sin(x * k + a + 1.6 * np.sin(np.linspace(0, 1, h_)[:, None] * fy + i) + .8 * np.sin(x * rng.integers(1, 5) + i)) / (1 + .28 * k)
    v = np.linspace(0, 1, h_)[:, None]; a = sstep(-2.5, 11, q) * np.sin(v * math.pi) ** 1.3; spara(np.ones((h_, 1600, 3)) * V(.86, .83, .98), 'spoklik', 'dimma', 50, a, (1000, 188))
SCENER['spoklik'] = spoklik

RUNOR = {'f': '0,0,0,10 0,5,4,8 0,2.5,5,5.6', 'u': '0,0,0,10 0,10,4,7 4,7,4,0', 't': '0,0,0,10 0,8,3.4,5.6 3.4,5.6,0,3.2', 'o': '0,0,0,10 -2.4,7.6,2.6,5.6 -2.4,4.6,2.6,2.6', 'r': '0,0,0,10 0,10,4,7.8 4,7.8,0,5 0,5,4,0', 'k': '0,0,0,10 0,4.6,4,8.4', 'h': '0,0,0,10 -3,7,3,3 -3,3,3,7', 'n': '0,0,0,10 -2.6,6.4,2.6,3.6', 'i': '0,0,0,10', 'a': '0,0,0,10 0,6.4,2.8,4.6', 's': '0,0,0,4.6 0,4.6,3,6 3,6,3,10', 'T': '0,0,0,10 0,10,-3,7.4 0,10,3,7.4', 'b': '0,0,0,10 0,10,3.4,7.6 3.4,7.6,0,5 0,5,3.4,2.4 3.4,2.4,0,0', 'm': '0,0,0,10 -3.2,10,-3.2,7.6 -3.2,7.6,3.2,7.6 3.2,7.6,3.2,10', 'l': '0,0,0,10 0,10,3,7.4', 'R': '0,0,0,10 0,2.6,-3,0 0,2.6,3,0'}
def rundjur(P, bredd, h, b, rita_runor='', px=2):      # ett ormdjur som slingrar längs punkterna P (i bildpunkter), med runor i kroppen: ger ristningen 0-1
    from PIL import ImageDraw
    im = Image.new('L', (b * px, h * px)); d = ImageDraw.Draw(im); P = np.array(P, float); u = np.linspace(0, len(P) - 1, 900); i = np.clip(u.astype(int), 0, len(P) - 2); q = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); t = (u - i)[:, None]; a, e, c, f = q[i], q[i + 1], q[i + 2], q[i + 3]; Q = .5 * (2 * e + (c - a) * t + (2 * a - 5 * e + 4 * c - f) * t ** 2 + (3 * e - a - 3 * c + f) * t ** 3)
    G = np.gradient(Q, axis=0); G /= np.linalg.norm(G, axis=1)[:, None]; W = np.stack([G[:, 1], -G[:, 0]], 1); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); v = bredd * np.minimum(1, .35 + 1.6 * (1 - u / u[-1]))[:, None] / 2; tj = max(2, round(bredd * .10 * px))
    for k in (1, -1): d.line([tuple(x) for x in (Q + W * v * k) * px], fill=255, width=tj, joint='curve')
    if rita_runor:
        l_ = s[-1] * .84; n = len(rita_runor)
        for j, r_ in enumerate(rita_runor):
            m = np.searchsorted(s, s[-1] * .10 + l_ * j / n); 
            if r_ == ' ' or r_ not in RUNOR: c0 = Q[m]; d.ellipse([*( (c0 - 1.6) * px), *((c0 + 1.6) * px)], fill=255); continue
            for st in RUNOR[r_].split(): x0, y0, x1, y1 = map(float, st.split(',')); sk = v[m, 0] * 1.62 / 10; p0, p1 = [(Q[m] + G[m] * x * sk + W[m] * (y - 5) * sk) * px for x, y in ((x0, y0), (x1, y1))]; d.line([tuple(p0), tuple(p1)], fill=255, width=tj)
    return np.asarray(im.resize((b, h), Image.LANCZOS), np.float32) / 255
def uraldrig():      # en runsten i en gammal skogsglänta, med ristningen ifylld i rött som förr
    hor = .50; A = tona([(0, hexa('#7f8a55')), (.35, hexa('#d9c27c')), (.55, hexa('#ffe7a6')), (1, hexa('#b9a768'))]) * .9; A = sken(A, .22, .30, (1., .74, .34), .6, .7, 1.3)
    scen(prov=64); luft((.66, .74, .80), .42); sol((-.80, -.22, .50), (1, .82, .52), 8.5, .02); sol((-.2, 1, .5), (1, .80, .45), 3., .1); kamera((0, 0, 1.45), (0, 10, 1.55), 33); r = R(6); g = [vaxt('norden', n) for n in ('gran1', 'gran3', 'tall2', 'bjork2')]; k = [vaxt('norden', n) for n in ('bunke', 'kant1', 'starr1', 'buske2')]
    falt_mark(lambda x, y: .16 * np.sin(x * .8 + 1) * np.sin(y * .5) + .06 * np.sin(x * 2.7) + .02 * np.abs(x) * np.maximum(y - 6, 0) ** .8 * .3, knott(yta('m', (.045, .065, .014), 1.), 7, .8, .06, [(.35, (.030, .045, .008)), (.6, (.075, .105, .022))]), (-70, 70), (1.5, 90))
    for i in range(60): y = r.uniform(11, 60); x = r.uniform(-1, 1) * y * .75; satt(r.choice(g), x if abs(x + y * .20) > 2.5 else x + 6, y, .1, r.uniform(.7, 1.1), i)
    # stenen: 3 m hög och 4,6 m bred, med rundad topp
    m_, n_ = 820, 620; bb, hh = 5.0, 3.5; x, y = np.meshgrid(np.linspace(-1, 1, m_), np.linspace(0, 1, n_)); px = lambda a, b_: (a * m_, b_ * n_); kant = 1 - (np.abs(x + .05 * np.sin(y * 7)) ** 3.2 + np.maximum(0, .86 - y) ** 3.0 * 1.25 * (1 + .25 * x)); kant += (brus((n_, m_), (4, 5), 3, 5) - .5) * .20
    ber = np.array([px(*q) for q in ((.80, .60), (.88, .82), (.70, .93), (.40, .94), (.13, .88), (.085, .62), (.10, .36), (.24, .19), (.46, .125), (.68, .16), (.86, .30), (.80, .46), (.66, .52))]); rist = rundjur(ber[::-1], 62, n_, m_, 'khulfR fauk stain Rina iftiR boRnti salu honum hialbi kub auk muRir'); inner = rundjur([px(*q) for q in ((.30, .84), (.22, .60), (.36, .36), (.60, .34), (.70, .54), (.54, .74), (.38, .62), (.44, .46), (.56, .48))], 30, n_, m_); rist = np.maximum(rist, inner)
    from PIL import ImageDraw
    im = Image.new('L', (m_ * 2, n_ * 2)); d = ImageDraw.Draw(im); hx, hy = ber[-1] * 2; d.line([(hx - 6, hy - 38), (hx - 62, hy - 44), (hx - 112, hy - 14), (hx - 124, hy + 12), (hx - 78, hy + 10), (hx - 112, hy + 34), (hx - 60, hy + 42), (hx - 6, hy + 36)], fill=255, width=11, joint='curve'); d.ellipse([hx - 66, hy - 26, hx - 34, hy + 2], outline=255, width=8); d.line([(hx - 40, hy - 44), (hx - 8, hy - 84), (hx + 30, hy - 60)], fill=255, width=10, joint='curve'); rist = np.maximum(rist, np.asarray(im.resize((m_, n_), Image.LANCZOS), np.float32) / 255)
    n1, n2, n3 = brus((n_, m_), (3, 4), 21, 7), brus((n_, m_), (40, 50), 22, 5), brus((n_, m_), (7, 9), 23, 6); djup = .34 * np.clip(kant, 0, 1) ** .42 + .10 * n1 + .022 * n2 - .050 * gaussian_filter(rist, 1.0); djup = np.where(kant < 0, -.5, djup)
    F = mix(V(.20, .175, .155), V(.46, .41, .36), sstep(.3, .7, n2 * .6 + n1 * .4)[..., None]); F = mix(F, V(.40, .41, .30), sstep(.60, .66, n3)[..., None] * .8); F = mix(F, V(.060, .090, .018), (sstep(.58, .70, n3 * .5 + brus((n_, m_), (5, 6), 27, 7) * .5 + .30 * sstep(.55, 1.05, y) + .22 * sstep(.22, .0, y)))[..., None] * .95); F = mix(F, V(.46, .040, .018) * (.75 + .5 * n2)[..., None], sstep(.25, .7, rist)[..., None] * .92)
    Q = np.stack([x * bb / 2, -djup, (1 - y) * hh - .25], -1).reshape(-1, 3); f = rutnat(n_, m_); f = f[(kant.ravel()[f] > .0).all(1)]; o = natform('sten', Q, f, bild_mat('sten', F, .95), np.stack([x * .5 + .5, 1 - y], -1).reshape(-1, 2)); o.location = (.42, 6.2, 0); o.rotation_euler = (math.radians(-4), 0, math.radians(-7))
    for i in range(30): x_ = r.uniform(-4.6, 5.2); satt(k[r.choice((0, 0, 1, 2))], x_, 5.6 + r.uniform(-.8, .4) + (1.4 if abs(x_ - .4) > 2.6 else 0), -.05, r.uniform(.5, .95), i)
    for i in range(16): x_ = r.uniform(-3, 3); satt(k[r.choice((0, 2, 2))], x_, 3.5 + r.uniform(-.4, .5), -.12, r.uniform(.45, .75), i)
    st = T.stenmat(); [T.sten(r, *q, st) for q in ((-3.6, 6.4, .5), (-4.4, 7.2, .7), (3.9, 5.6, .45))]; satt(g[2], -4.6, 9.5, 0, .9, 1); satt(g[0], 5.6, 10, 0, .85, 2)
    b_ = dis(ta(), (1.0, .82, .44), 26, 8, .9); A = over(A, b_); A = A + V(1., .80, .42) * stralar(.10, -.10, 22, 7, 1.0, riktning=.9, vid=2.2) * .42; spara(ton(bland(A, .3), 1.0, 1.10, 1.10), 'uraldrig')
SCENER['uraldrig'] = uraldrig

def manen(d, fro=3):      # månens yta i ett kvadratiskt fält: hav, kratrar och strålar runt de unga kratrarna, 0-1
    y, x = np.mgrid[-1:1:d * 1j, -1:1:d * 1j]; r = np.hypot(x, y); z = np.sqrt(np.clip(1 - r * r, 0, 1)); lx, ly = np.arcsin(np.clip(x, -1, 1)), np.arcsin(np.clip(y, -1, 1)); hav = brus((d, d), (3, 3), fro, 6) * .75 + brus((d, d), (2, 2), fro + 9, 3) * .25; a = 1 - .46 * sstep(.47, .60, hav + .10 * (-x - y) * .5); h = brus((d, d), (24, 24), fro + 1, 5) * .05; rng = np.random.default_rng(fro)
    for i in range(170):
        q, w = rng.random() ** .5 * .97, rng.uniform(0, 6.3); cx, cy = q * math.cos(w), q * math.sin(w); s = .010 + .055 * rng.random() ** 5; cz = math.sqrt(1 - q * q) * .9 + .1; dx, dy = x - cx, y - cy; rad = (dx * math.cos(w) + dy * math.sin(w)) / cz; tan = -dx * math.sin(w) + dy * math.cos(w); e = np.hypot(rad, tan) / s; h += s * 1.5 * (np.exp(-((e - 1) / .22) ** 2) - .8 * np.exp(-(e / .75) ** 4)); a += .05 * np.exp(-(e / 1.5) ** 2) * (rng.random() < .3)
    for cx, cy, s in ((-.12, .66, .05), (-.40, -.10, .035), (-.55, .22, .02)): e = np.hypot(x - cx, y - cy); v = np.arctan2(y - cy, x - cx); a += .26 * np.exp(-e / (s * 6)) * (.4 + .6 * sstep(.1, 1.4, np.sin(v * 11 + 3 * np.sin(v * 3)) + np.sin(v * 23 + 1))) + .22 * np.exp(-(e / s) ** 2)
    gy, gx = np.gradient(h, 2 / d); return np.clip(a * (.86 + .55 * np.clip(-gx * .7 - gy * .5, -.8, .9)) * (.62 + .38 * z ** .5), 0, 1.4), sstep(1.0, .985, r)
def manfisk():      # fullmåne över en stilla skärgård
    hor = .58; A = tona([(0, hexa('#060d2a')), (.30, hexa('#122454')), (.52, hexa('#35528f')), (.58, hexa('#6f86b8'))]); S = stjarnor(np.zeros((H, B, 3)), 700, 4, .5, .9, 14); A = A + S * (1 - sstep(.15, .5, ring(.735, .235)) * 0)[..., None] * sstep(.50, .2, Y)[..., None] * sstep(.16, .32, ring(.735, .235))[..., None]; A = moln(.40, .55, .22, (.62, .70, .95), (.10, .14, .28), 0, A, hor, .75); A = sken(A, .735, .235, (.42, .55, .95), .36, .85, 1.1); d = 2 * 100; a, t = manen(d); cy, cx = int(.235 * H), int(.735 * B); q = np.s_[cy - d // 2:cy + d // 2, cx - d // 2:cx + d // 2]; A[q] = mix(A[q], (a[..., None] * V(.98, .94, .84)), t[..., None])
    scen(prov=64); luft((.16, .24, .50), .35); sol((.33, 1, .46), (.75, .85, 1.1), 1.4, .03); kamera((0, 0, 1.8), (0, 10, 1.8), 35, (0, (hor - .5) * H / B)); fond(A, 900, hor=hor, kz=1.8); vatten((.004, .010, .026), .10, (.55, .42), .16, djup=.16); r = R(9); g = [vaxt('norden', n) for n in ('gran1', 'gran2', 'tall1', 'tall2')]; m = L.stensort([(.03, .032, .04), (.10, .105, .12), (.22, .225, .25)])
    for x, y, rad, tr in ((-34, 72, 13, 13), (52, 120, 26, 20), (-95, 170, 40, 26), (2, 230, 30, 14), (11.5, 26, 3.0, 2), (-9.5, 17, 1.2, 0)):      # skären
        for i in range(max(3, int(rad))): w = r.uniform(0, 6.3); T.sten(r, x + math.cos(w) * rad * r.uniform(.2, .9), y + math.sin(w) * rad * .3, rad * r.uniform(.16, .34), m, .5)
        for i in range(tr): satt(r.choice(g), x + r.uniform(-.72, .72) * rad, y + r.uniform(-.2, .25) * rad, rad * .05, r.uniform(.5, .9) * min(1, .32 + rad / 24), i)
    b_ = dis(ta(), (.16, .24, .48), 330, 30, .8, bort=800); A = b_[0]; A = sken(A, .735, .235, (.10, .15, .30), .7, .35, 1.2); spara(ton(bland(A, .35, (.7, 1.5)), 1.18, 1.10, 1.12), 'manfisk')
SCENER['manfisk'] = manfisk

def ljungeld(P0, P1, fro, djup=7, spret=.24, grenar=.32):      # en blixt: linjer med tjocklek, i bildens mått 0-1
    r = R(fro); ut = []
    def gren(a, b, t, n, sp):
        P = [a, b]
        for _ in range(n):
            Q = [P[0]]
            for p, q in zip(P, P[1:]): l_ = math.hypot((q[0] - p[0]) * ASP, q[1] - p[1]); m = ((p[0] + q[0]) / 2 + r.gauss(0, sp) * l_ / ASP, (p[1] + q[1]) / 2 + r.gauss(0, sp * .5) * l_); Q += [m, q]
            P = Q
        ut.append((P, t))
        if t > .25:
            for i in range(4, len(P) - 4):
                if r.random() < grenar * 9 / len(P): v = math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]) + r.choice((-1, 1)) * r.uniform(.35, .85); l_ = r.uniform(.10, .30) * (1 - i / len(P)) + .04; gren(P[i], (P[i][0] + math.cos(v) * l_ / ASP * 1.2, P[i][1] + abs(math.sin(v)) * l_), t * .42, 5, sp)
    gren(P0, P1, 1., djup, spret); return ut
def blixtbild(lista, farg=(.72, .82, 1.), px=2, molnljus=None):      # ger (färg, täckning) för blixtarna
    from PIL import ImageDraw
    im = Image.new('L', (B * px, H * px)); d = ImageDraw.Draw(im)
    for P, t in lista:
        n = len(P)
        for i in range(n - 1): d.line([(P[i][0] * B * px, P[i][1] * H * px), (P[i + 1][0] * B * px, P[i + 1][1] * H * px)], fill=int(255 * min(1, .45 + t)), width=max(1, round((1 + 5.0 * t * (1 - .5 * i / n)) * px / 2)))
    k = np.asarray(im.resize((B, H), Image.LANCZOS), np.float32) / 255; g = k * 1.2 + gaussian_filter(k, 3) * 1.5 + gaussian_filter(k, 11) * 2.2 + gaussian_filter(k, 45) * 3.; a = np.clip(g, 0, 1); G = mix(np.array(farg), V(1, 1, 1), np.clip(k * 1.4 + gaussian_filter(k, 2) * .8, 0, 1)[..., None])
    if molnljus is not None: a = np.clip(a + molnljus[..., 0], 0, .97)
    return G, a
def havsyta(x, y, t=3.1, hojd=1., vind=11., fro=2, upp=11, storlek=60, spets=1.3, skum=.05, mat=None, n=1):      # vågor som i ett riktigt hav (Blenders havsmodell). ger objektet, med skummet som färg
    m = bpy.data.meshes.new('hav'); m.from_pydata([(0, 0, 0)], [], []); o = lagg(bpy.data.objects.new('hav', m)); q = o.modifiers.new('hav', 'OCEAN'); q.geometry_mode = 'GENERATE'; q.repeat_x = q.repeat_y = n; q.resolution = q.viewport_resolution = 8 if SNABB else upp; q.spatial_size = storlek; q.wave_scale = hojd; q.wind_velocity = vind; q.choppiness = spets; q.random_seed = fro; q.time = t; q.use_foam = True; q.foam_layer_name = 'skum'; q.foam_coverage = skum; q.wave_alignment = .4; q.wave_direction = .9; q.damping = .3; q.use_normals = False; o.location = (x, y, 0); m.materials.append(mat); return o
def havsmat(djupt, ljust, skumfarg=(.80, .86, .90), grov=.07):
    m = yta('hav', djupt, grov, glans=.6); n, l = m.node_tree.nodes, m.node_tree.links; p = n['Principled BSDF']; g, z, mr, at, mx, m2, no = [n.new(q) for q in ('ShaderNodeNewGeometry', 'ShaderNodeSeparateXYZ', 'ShaderNodeMapRange', 'ShaderNodeAttribute', 'ShaderNodeMix', 'ShaderNodeMix', 'ShaderNodeTexNoise')]; l.new(g.outputs['Position'], z.inputs[0]); l.new(z.outputs[2], mr.inputs[0]); mr.inputs[1].default_value = -.6; mr.inputs[2].default_value = 2.4; mx.data_type = m2.data_type = 'RGBA'; l.new(mr.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = (*djupt, 1); mx.inputs[7].default_value = (*ljust, 1)
    at.attribute_name = 'skum'; tc = n.new('ShaderNodeTexCoord'); l.new(g.outputs['Position'], no.inputs['Vector']); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 10; no.inputs['Roughness'].default_value = .72; ma = n.new('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; l.new(at.outputs['Fac'], ma.inputs[0]); ma.inputs[1].default_value = 1.5; q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; l.new(no.outputs[0], q.inputs[0]); q.inputs[1].default_value = 1.6; q.inputs[2].default_value = -1.0; l.new(q.outputs[0], ma.inputs[2]); mr2 = n.new('ShaderNodeMapRange'); l.new(ma.outputs[0], mr2.inputs[0]); mr2.inputs[1].default_value = .12; mr2.inputs[2].default_value = .55
    l.new(mr2.outputs[0], m2.inputs[0]); l.new(mx.outputs[2], m2.inputs[6]); m2.inputs[7].default_value = (*skumfarg, 1); l.new(m2.outputs[2], p.inputs['Base Color']); mr3 = n.new('ShaderNodeMapRange'); l.new(mr2.outputs[0], mr3.inputs[0]); mr3.inputs[3].default_value = grov; mr3.inputs[4].default_value = .8; l.new(mr3.outputs[0], p.inputs['Roughness']); knott(m, 2.2, .22, .15, detalj=6, plats='Object'); return m
def fyr(x, y, z, h, mat_v, mat_r, lys):      # ett fyrtorn med röda band
    o = [];
    for i in range(5): a, b_ = mix(1, .62, i / 5), mix(1, .62, (i + 1) / 5); o.append(svarv([(a * h * .115, i * h * .15), (b_ * h * .115, (i + 1) * h * .15)], mat_r if i % 2 else mat_v, 40))
    o += [svarv([(.105 * h, .75 * h), (.105 * h, .775 * h)], mat_r, 40), svarv([(.055 * h, .775 * h), (.055 * h, .875 * h)], lys, 24), svarv([(.080 * h, .875 * h), (.055 * h, .925 * h), (.012 * h, .965 * h), (.010 * h, 1.02 * h)], mat_r, 32)]
    for i in range(14): a = i * .4488; o.append(tub([(math.cos(a) * .098 * h, math.sin(a) * .098 * h, .775 * h), (math.cos(a) * .098 * h, math.sin(a) * .098 * h, .815 * h)], [.0035 * h] * 2, mat_v, 6))
    o.append(tub([(math.cos(a) * .098 * h, math.sin(a) * .098 * h, .815 * h) for a in np.linspace(0, 6.2832, 40)], [.0035 * h] * 2, mat_v, 6))
    for q in o: q.location = (x, y, z)
def stormfodd():      # storm till havs: tunga moln, stora vågor och en fyr
    hor = .60; T_, S, A_, D = rok(1, (.11, 2.2, 1.2, 5.), (3, 0, 0, .20, .7, -.02), (.5, 1, .35), 1., 60, 170, .15, (.10, 1.2)); A = tona([(0, hexa('#6b7a8c')), (.55, hexa('#aeb9b8')), (.62, hexa('#c9cbb8'))]) * T_ + S * V(.8, .85, .9) * .4 + A_ * V(.125, .160, .215) * 1.15; A = mix(A, hexa('#8f9ba0') * .8, np.exp(-((Y - .57) / .09) ** 2)[..., None] * .7)
    s = scen(prov=64); luft((.42, .50, .62), .55); sol((.3, 1, .55), (.80, .88, 1.), 1.6, .5); kamera((0, 0, 3.4), (0, 10, 3.4), 35, (0, (hor - .5) * H / B)); fond(A, 900, hor=hor, kz=3.4); hav = havsmat((.004, .014, .020), (.020, .085, .090)); havsyta(0, 50, 3.1, 3.1, 14, 3, 11, 100, 1.35, .16, hav); [havsyta(x, y, 3.1, 3.1, 14, 3, 9, 100, 1.35, .16, hav) for x, y in ((-100, 50), (100, 50), (0, 150), (-100, 150), (100, 150), (-200, 150), (200, 150), (0, 250), (-100, 250), (100, 250), (200, 250), (-200, 250), (300, 250), (-300, 250))]
    r = R(4); m = L.stensort([(.020, .022, .026), (.065, .068, .074), (.15, .155, .16)]); [T.sten(r, *q, m, .8) for q in ((19.5, 44, 7.5), (25, 47, 9), (14.5, 42, 4), (31, 50, 10), (11.6, 40, 2.2), (20, 38, 3.2))]; fyr(20.5, 46, 6.4, 11.8, knott(yta('vit', (.62, .62, .60), .6), 3, .2, .03), yta('rod', (.38, .030, .022), .5), yta('lys', (1, .8, .4), .5, lyser=(1., .78, .38), styrka=22.)); lampa((20.5, 44.5, 16.6), (1, .78, .42), 1300, .5)
    b_ = dis(ta(), (.33, .39, .43), 150, 20, .92, bort=800); A = b_[0]; fx, fy = .5 + 20.5 / 46 * 35 / 36, hor - (6.4 + 11.8 * .825 - 3.4) / 46 * 35 / 36 * ASP; v = np.arctan2(Y - fy, (X - fx) * ASP); q = ring(fx, fy)
    for rk, st in ((math.pi - .16, .55), (.10, .30)): A = A + V(1., .84, .55) * (np.exp(-(((v - rk + math.pi) % (2 * math.pi) - math.pi) / .055) ** 2) * np.exp(-q / .75) * sstep(.0, .03, q) * st)[..., None]
    A = sken(A, fx, fy, (1., .80, .46), .10, .8, 1.); rng = np.random.default_rng(3); st = np.zeros((H, B))      # skumstänk runt klipporna
    for i in range(1500): a, k = rng.normal(0, .5), rng.gamma(2., .030); x_, y_ = .80 + rng.normal(0, .07) + math.sin(a) * k / ASP, .655 - abs(math.cos(a)) * k * 1.3; 0 < int(x_ * B) < B and 0 < int(y_ * H) < H and st.__setitem__((int(y_ * H), int(x_ * B)), 1)
    A = A + V(.8, .86, .9) * (gaussian_filter(st, .8) * 1.1 + gaussian_filter(st, 6) * 2.6)[..., None] * .5; spara(ton(bland(A, .3, (.7, 1.6)), 1.10, 1.12, 1.10), 'stormfodd')
    lj = np.exp(-((ring(.30, .02) / .42) ** 2))[..., None] * np.clip(A_ * .9, 0, 1) * .62; G, a = blixtbild(ljungeld((.27, -.02), (.36, .60), 5) + ljungeld((.56, -.02), (.50, .34), 8, 6), molnljus=lj); spara(G, 'stormfodd', 'blixt', 66, a, (816, 494))
SCENER['stormfodd'] = stormfodd

def kristall(P, d, l_, r_, mat, R_, sidor=6):      # en kristall med slipad topp
    d = np.array(d, float) / np.linalg.norm(d); a = np.cross(d, V(.31, .22, .92)); a /= np.linalg.norm(a); b_ = np.cross(d, a); w = np.arange(sidor) * 2 * math.pi / sidor + R_.random(); k = np.array([R_.uniform(.8, 1.15) for _ in w]); z = [(0, .82), (.72 + R_.uniform(-.05, .05), 1.), (1, .0)]; tp = np.array([R_.gauss(0, .22), R_.gauss(0, .22)]) * r_
    Q = [np.array(P) + d * l_ * t + (a * math.cos(v) + b_ * math.sin(v)) * r_ * s_ * q for t, s_ in z[:2] for v, q in zip(w, k)] + [np.array(P) + d * l_ + a * tp[0] + b_ * tp[1]]; n = sidor
    return form('kr', Q, [(j, (j + 1) % n, n + (j + 1) % n, n + j) for j in range(n)] + [(n + j, n + (j + 1) % n, 2 * n) for j in range(n)], mat, slat=False)
def mytisk():      # en grotta full av lysande ametister
    scen(prov=96, studsar=8); luft((.20, .08, .42), .20); kamera((0, 0, 1.5), (0, 10, 1.5), 27); r = R(12)
    def kri(f1, f2, st): m = yta('kr', f1, .08, glans=.8, lyser=f2, styrka=st * .42); p = m.node_tree.nodes['Principled BSDF']; p.inputs['Subsurface Weight'].default_value = .8; p.inputs['Subsurface Radius'].default_value = (.5, .25, .8); p.inputs['Subsurface Scale'].default_value = .5; n, l = m.node_tree.nodes, m.node_tree.links; g, z = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 2.6; z.inputs['Detail'].default_value = 5; l.new(g.outputs['Object'], z.inputs['Vector']); l.new(T.ramp(n, l, z.outputs[0], [(.35, tuple(np.array(f2) * .10)), (.62, f2)]), p.inputs['Emission Color']); return m
    ms = [kri((.42, .16, .85), (.40, .10, 1.), .62), kri((.70, .24, .90), (.95, .20, .85), .60), kri((.25, .20, .90), (.18, .24, 1.), .60)]; berg = knott(yta('b', (.075, .045, .13), .6, lyser=(.10, .035, .20), styrka=.35), 1.6, 1., .25); knott(berg, 9, .6, .05)
    n, m = 200, 360; yy = np.linspace(.6, 15, n)[:, None]; a = np.linspace(-math.pi, math.pi, m)[None]; ru = brus((n, m), (5, 9), 5, 6) - .5; rad = 1 + ru * .9; natform('g', np.stack([np.cos(a) * 4.9 * rad, np.repeat(yy, m, 1), 1.6 + np.sin(a) * 3.1 * rad], -1).reshape(-1, 3), rutnat(n, m), berg)
    for i in range(230):      # klungor runt hela väggen, flest uppe och nere, med spetsarna inåt mot ljuset
        a, y = r.uniform(-math.pi, math.pi), r.uniform(3.0, 14); a = a if abs(math.sin(a)) > .45 or r.random() < .45 else (1 if r.random() < .5 else -1) * r.uniform(.7, 2.4); c = V(math.cos(a) * 4.7, y, 1.6 + math.sin(a) * 2.95); inn = V(-math.cos(a), r.uniform(-.55, .1), -math.sin(a)); mt = r.choice(ms)
        for j in range(r.randint(3, 7)): d = inn + V(r.gauss(0, .42), r.gauss(0, .35), r.gauss(0, .42)); l_ = r.uniform(.45, 1.25) * (1.25 if j == 0 else .75); kristall(c - inn * .25 + V(r.gauss(0, .22), r.gauss(0, .2), r.gauss(0, .18)), d, l_ + .25, l_ * r.uniform(.12, .19), mt, r)
    vatten((.020, .006, .040), .02, (.9, .5), .05, z=.12, x=(-6, 6), y=(.3, 30))      # en spegelblank underjordisk sjö
    lampa((0, 11.5, 1.7), (1., .45, .95), 170, 1.4); lampa((-2.2, 5, 3.0), (.45, .35, 1.), 42, .5); lampa((2.4, 4.4, .4), (.95, .35, .9), 34, .5); lampa((0, 1.2, 1.6), (.75, .6, 1.), 14, .8)
    b_ = dis(ta(), (.26, .055, .42), 11, 5, .8); A = np.ones((H, B, 3)) * V(.11, .028, .20); A = sken(A, .5, .46, (1.3, .50, 1.25), .17, 1., 1.1); A = over(A, b_); A = sken(A, .5, .46, (.55, .14, .56), .30, .4, 1.3); A = A + V(.70, .35, .95) * stralar(.5, .47, 16, 3, .7) * .16; spara(ton(bland(A, .35, (.7, 1.5)), 1.1, 1.14, 1.10), 'mytisk')
SCENER['mytisk'] = mytisk

def sammet(farg, namn='sammet'): m = yta(namn, farg, .62, glans=.25); p = m.node_tree.nodes['Principled BSDF']; p.inputs['Sheen Weight'].default_value = .9; p.inputs['Sheen Roughness'].default_value = .35; p.inputs['Sheen Tint'].default_value = (1., .35, .30, 1); knott(m, 160, .10, .004, detalj=3); return m
def guld(grov=.22, farg=(1.0, .62, .20), namn='guld', lys=.09): return yta(namn, farg, grov, .85, lyser=(1., .50, .10), styrka=lys)
def draperi(x0, x1, z0, z1, y, veck, djup, mat, vid=lambda v: 1., fro=1, sida=1):      # ett tungt tyg med veck. vid(v) = hur brett det är på varje höjd (0 nere, 1 uppe), räknat från sidan där det hänger
    n, m = 240, 420; v, u = np.linspace(0, 1, n)[:, None], np.linspace(0, 1, m)[None]; r = np.random.default_rng(fro); f = np.cumsum(.7 + .6 * gaussian_filter(r.random(m), 14)); f = ((f - f[0]) / (f[-1] - f[0]))[None]; w = np.broadcast_to(np.array([vid(a) for a in v[:, 0]])[:, None], (n, 1)); b_ = x1 - x0; x = x0 + b_ * u * w if sida > 0 else x1 - b_ * u * w; a = 2 * math.pi * veck * f + .5 * np.sin(v * 3 + f * 9); dj = djup * (.55 + .45 * (1 - v)) * (.75 + .5 * brus((n, m), (1.5, veck), fro + 5, 2)) * (.6 + .4 * w)
    yy = y - dj * (np.sin(a) + .28 * np.sin(2 * a + 1)) - .25 * djup * (1 - w); natform('tyg', np.stack([x + .3 * dj * np.cos(a), yy, np.broadcast_to(z0 + (z1 - z0) * v, (n, m))], -1).reshape(-1, 3), rutnat(n, m), mat); return x, yy
def feston(x0, x1, z, sank, y, mat, fransmat, veck=5, frans=.32, djup=.16, brett=.9):      # en båge av tyg upptill, med guldfransar längs kanten
    n, m = 90, 160; v, u = np.linspace(0, 1, n)[:, None], np.linspace(0, 1, m)[None]; b_ = 4 * u * (1 - u); zz = z - (sank * b_ + brett * (.35 + .65 * b_)) * v ** 1.15 + .0; f = np.sin(v * veck * 2 * math.pi - .8 * np.sin(u * math.pi) * 2) * djup * (.25 + .75 * b_); yy = y - .22 * b_ - f - .12 * np.sin(v * 3.14); natform('feston', np.stack([np.broadcast_to(x0 + (x1 - x0) * u, (n, m)), yy, zz + f * .35], -1).reshape(-1, 3), rutnat(n, m)[:, ::-1], mat)
    k = np.stack([x0 + (x1 - x0) * u[0], yy[-1], (zz + f * .35)[-1]], -1); tub(k, [.045] * 24, fransmat, 10, 120); s = np.linspace(0, 1, int((x1 - x0) * 26)); r = R(int(x0 * 10) + 40)
    for t in s: q = k[min(m - 1, int(t * (m - 1)))]; tub([q, q + V(r.gauss(0, .008), -.01, -frans * .5), q + V(r.gauss(0, .014), 0, -frans)], [.017, .020, .012], fransmat, 5, 5)
def kunglig():      # tronsalen: draperier av röd sammet med guldfransar, i skenet av en strålkastare
    scen(prov=72); luft((.60, .30, .22), .16); kamera((0, 0, 1.9), (0, 10, 2.0), 34); rod = sammet((.42, .006, .012)); mork = sammet((.30, .004, .010), 'mork'); g = guld(.26); lampa((-1.5, -1.5, 4.2), (1, .80, .52), 1500, .4, (0, 8.6, 1.9), .80); lampa((-4.6, 2.2, 4.8), (1, .74, .44), 420, .5); lampa((4.6, 2.2, 4.8), (1, .74, .44), 420, .5); lampa((0, 6.2, .5), (1, .55, .25), 60, .6)
    draperi(-6.5, 6.5, -.6, 6.2, 9.2, 21, .24, mork, fro=3)
    for sida, x0, x1 in ((1, -4.55, -1.0), (-1, 1.0, 4.55)):
        vid = lambda v: 1 - .66 * math.exp(-((v - .40) / .20) ** 2) - .30 * (v < .40) * (.40 - v) / .40; draperi(x0, x1, -.6, 5.6, 7.4, 8, .20, rod, vid, 5 + sida, sida); z = -.6 + 6.2 * .40; xk = x0 if sida > 0 else x1; kv = 3.55 * .34
        for q in (0, .11): tub([(xk + sida * a * kv, 7.4 - .34 - .18 * math.sin(a * 3.1), z + q + .30 - .42 * a + .10 * a * a) for a in np.linspace(-.1, 1.08, 14)], [.055] * 14, g, 10)
        for q in (0, .24): xt = xk + sida * (kv * .72 + q); zt = z - .12 - q * .6; svarv([(.03, .16), (.09, .12), (.12, .02), (.09, -.07), (.10, -.10), (.15, -.16), (.19, -.62), (.17, -.66)], g, 28, (xt, 6.72, zt), raff=20, djup=.10)
    for a, b_ in ((-5.2, -2.6), (-2.75, .05), (-.05, 2.75), (2.6, 5.2)): feston(a, b_, 4.75, .30, 6.5, rod, g, brett=.72, frans=.24)
    tub([(-6, 6.45, 4.78), (6, 6.45, 4.78)], [.10] * 6, g, 14)
    for x in (-2.67, 0, 2.67): svarv([(.02, .22), (.10, .15), (.17, .04), (.17, -.04), (.10, -.15), (.15, -.20), (.12, -.42), (.02, -.5)], g, 32, (x, 6.25, 4.66), raff=10, djup=.12)
    marm = knott(yta('marmor', (.70, .60, .50), .16, glans=.6), 1.4, .0, .0, [(.42, (.55, .42, .32)), (.50, (.86, .78, .68)), (.62, (.92, .86, .78))], detalj=12); matta = sammet((.36, .006, .012), 'matta')
    for i in range(3): lada((0, 7.0 - i * .55 + 2, -.62 + i * .0 - i * .16 + .06), (14, 5, .16), marm, fas=.02); lada((0, 7.0 - i * .55 + 2 - .01, -.60 - i * .16 + .065), (3.6, 5.02, .165), matta, fas=.02)
    lada((0, 4, -1.10), (14, 12, .12), marm); lada((0, 4, -1.085), (3.6, 12, .12), matta)
    for x in (-1.84, 1.84):
        for i in range(3): lada((x, 7.0 - i * .55 + 2 - .012, -.60 - i * .16 + .070), (.09, 5.03, .168), g)
        lada((x, 4, -1.082), (.09, 12, .125), g)
    b_ = ta(); A = b_[0] + V(.020, .003, .003) * (1 - b_[1]); A = A + V(1., .70, .34) * stralar(.5, -.18, 15, 6, 1.2, riktning=math.pi / 2, vid=1.9) * .07; spara(ton(bland(A, .35, (.7, 1.6)), 1.2, 1.10, 1.06), 'kunglig')
SCENER['kunglig'] = kunglig

def gudomlig():      # ovan molnen när solen går upp: ett hav av gyllene moln och ljusstrålar
    hor = .47; A = tona([(0, hexa('#3f7fc4')), (.18, hexa('#9cb9c8')), (.34, hexa('#f2c878')), (.47, hexa('#ffd27a'))]) * .9; A = sken(A, .72, .20, (1.0, .60, .20), .40, .8, 1.2); A = moln(.13, .60, .26, (1.35, 1.05, .66), (.72, .50, .32), 1, A, hor, .85); A = sken(A, .72, .20, (1.2, .85, .4), .13, .8, 1.2); A = skiva(A, .72, .20, .046, (5, 4.2, 2.8), .012)
    T_, S, A_, D = rok(0, (.16, 0, .62, 7.), (0, 0, 1.6, -.10, .62, .03), (.42, 1, .16), .6, 60, 150, .16, (.22, 1.7)); C_ = A * T_ + S * V(1.30, .74, .28) * .95 + A_ * V(.52, .30, .17) * .72; k = (1 - T_) * (1 - np.exp(-D / 34)); C_ = mix(C_, V(1.0, .68, .30), k * .75)
    C_ = C_ + V(1.1, .72, .28) * stralar(.72, .20, 22, 3, .8) * .42; spara(ton(bland(C_, .35, (1., 2.2)), .80, 1.12, 1.10, .12), 'gudomlig')
    T_, S, A_, D = rok(0, (.21, 0, .62, 7.), (14, 9, 1.45, .10, .62, 0), (.42, 1, .16), .6, 30, 150, .16, (.22, 1.7)); a = (1 - T_) * sstep(.78, .96, Y)[..., None]; G = (S * V(1.30, .74, .28) * 1.0 + A_ * V(.52, .30, .17) * .85) / np.maximum(1 - T_, .02); i = np.s_[int(H * .5):]; spara(ton(G, .84, 1.08, 1.08, 0)[i], 'gudomlig', 'fram', 70, a[i])
SCENER['gudomlig'] = gudomlig

def galaktisk():      # en spiralgalax sedd rakt uppifrån (den lutas och snurras i spelet), och stjärnhimlen bakom
    n1, n2 = brus((H, B), (2.2, 3.2), 3, 7)[..., None], brus((H, B), (3.5, 5), 8, 7)[..., None]; A = tona([(0, hexa('#05061a')), (1, hexa('#0b0a2a'))]); A = A + V(.16, .05, .30) * sstep(.42, .85, n1) * 1.1 + V(.02, .12, .24) * sstep(.45, .85, n2) * 1.1; A = A * (1 - .6 * sstep(.5, .7, brus((H, B), (5, 8), 12, 7))[..., None]); A = stjarnor(A, 1900, 2, 1., 1.05, 20); spara(ton(bland(A, .3, (.7, 1.4)), 1.0, 1.05, 1.15), 'galaktisk')
    n = 720; y, x = np.mgrid[-1:1:n * 1j, -1:1:n * 1j]; r = np.hypot(x, y) + 1e-4; v = np.arctan2(y, x); q = brus((1024, 1024), (9, 9), 5, 8); q2 = brus((1024, 1024), (30, 30), 6, 6); lr = np.log(r); vinkel = v - lr / math.tan(math.radians(17)); w = brus((n, n), (3, 3), 9, 5) - .5
    s_ = lambda im, a, b_: map_coordinates(im, [(a * 1024) % 1024, (b_ * 1024) % 1024], order=1, mode='grid-wrap'); fil = s_(q, lr * .55 + w * .16, np.sin(vinkel) * .20 + np.cos(vinkel) * .13 + .5 + w * .12); fin = s_(q2, x * .5 + .5, y * .5 + .5); tackt = s_(q, x * .8 + .5, y * .8 + .5)
    f = vinkel + 1.6 * w; arm = lambda sk, sm: np.exp((np.cos(2 * (f + sk)) - 1) / sm); a1, a2 = arm(0, .75), arm(.9, .50); hl = np.exp(-r / .46) * sstep(1.0, .62, r + w * .25); stofs = np.clip(1 - 1.15 * arm(.62, .22) * sstep(.05, .16, r) * sstep(.30, .60, tackt * .5 + fin * .5) , .04, 1); bla = hl * (a1 * (.10 + 2.6 * fil ** 2.4) + .55 * a2 * fil ** 2 + .10) * 2.0; varmt = np.exp(-r / .17) * .9 + hl * .22; kar = np.exp(-(r / .062) ** 1.3) * 3.2
    G = bla[..., None] * V(.45, .66, 1.25) + varmt[..., None] * V(1.0, .72, .46); G = G * mix(V(.75, .42, .28), V(1, 1, 1), stofs[..., None]) * (stofs * .85 + .15)[..., None] + kar[..., None] * V(1, .88, .68); rng = np.random.default_rng(4); st = np.zeros((n, n, 3))
    ii = rng.integers(0, n, (26000, 2)); p = np.clip(bla[ii[:, 0], ii[:, 1]] * 1.0, 0, 1); ii = ii[rng.random(26000) < p]; np.add.at(st, (ii[:, 0], ii[:, 1]), rng.gamma(1., .5, (len(ii), 1)) * V(.8, .9, 1.2)); ii = rng.integers(0, n, (3000, 2)); p = (a1 * hl * (fil > .5))[ii[:, 0], ii[:, 1]] * 1.4; ii = ii[rng.random(3000) < p][:260]; ro = np.zeros((n, n)); np.add.at(ro, (ii[:, 0], ii[:, 1]), rng.gamma(1.5, .6, len(ii)))
    G = G + gaussian_filter(st, (.6, .6, 0)) * 1.1 + (gaussian_filter(ro, 2.0) * 16 + gaussian_filter(ro, 5) * 30)[..., None] * V(1.1, .22, .48) * .28; a = np.clip(G.max(-1) * 1.25, 0, 1) * sstep(1.0, .80, r); spara(ton(G / np.maximum(a, .03)[..., None], 1.05, 1.02, 1.12, 0), 'galaktisk', 'galax', 74, a)
SCENER['galaktisk'] = galaktisk

def svamp(x, y, z, h, hatt, mat_h, mat_f, lut=(0, 0), prick=None):      # en svamp med rundad hatt och skivor under
    a = svarv([(h * .10, 0), (h * .075, h * .3), (h * .06, h * .7), (h * .07, h * .9)], mat_f, 20); b_ = svarv([(hatt * math.sin(t), h * .82 + hatt * .72 * math.cos(t)) for t in np.linspace(.02, 1.62, 18)] + [(hatt * .94, h * .80), (h * .07, h * .90)], mat_h, 40)
    O = [a, b_]; r = R(int(x * 100))
    for i in range(16 if prick else 0): t, w = r.uniform(.15, 1.35), r.uniform(0, 6.3); p = V(hatt * math.sin(t) * math.cos(w), hatt * math.sin(t) * math.sin(w), h * .82 + hatt * .72 * math.cos(t)); q = hatt * r.uniform(.05, .11); O.append(svarv([(q * math.sin(e), q * .5 * math.cos(e)) for e in (.05, .5, 1., 1.5)], prick, 12, slat=True)); O[-1].data.transform(Vector((math.sin(t) * math.cos(w), math.sin(t) * math.sin(w), math.cos(t) * 1.3)).to_track_quat('Z', 'Y').to_matrix().to_4x4()); O[-1].data.transform(__import__('mathutils').Matrix.Translation(p))
    for o in O: o.location = (x, y, z); o.rotation_euler = (*lut, x * 7)
def saga():      # en förtrollad skog på natten: ett jätteträd med lysande fönster, svampar som lyser och stora ormbunkar
    A = tona([(0, hexa('#1a1a5e')), (.45, hexa('#4a55b8')), (.62, hexa('#8fa0ee')), (1, hexa('#2c2f7c'))]); A = sken(A, .34, .36, (.55, .62, 1.1), .40, .8, 1.2); r = R(5); s = scen(prov=72, studsar=5); luft((.24, .28, .66), .5); sol((-.45, .55, .85), (.62, .72, 1.2), 4.2, .06); sol((-.4, -1, .7), (.45, .45, .85), .9, .5); kamera((0, 0, 1.6), (0, 10, 1.75), 30)
    bark = knott(yta('bark', (.085, .055, .050), .92), 3.2, 1., .16, [(.30, (.028, .018, .020)), (.55, (.10, .066, .058)), (.75, (.19, .135, .11))], (1, 1, .22)); lager(bark, (.050, .105, .035), .55, 1.6, 1.7, .10)
    def stam(x, y, H_, rad, fro, bark_=bark):      # en gammal stam med rötter som breder ut sig
        n, m = 150, 220; v, w = np.linspace(0, 1, n)[:, None], np.linspace(0, 2 * math.pi, m)[None]; q = np.random.default_rng(fro); fl = sum(np.cos(w * k + q.uniform(0, 6)) / k ** .6 for k in (3, 5, 7)); z = v ** 1.3 * H_; ra = rad * (.78 + .30 * v ** 3 + .95 * np.exp(-z / (rad * .75)) * (1 + .42 * fl) + .07 * fl + .16 * (brus((n, m), (9, 5), fro, 5) - .5)); ra[:, -1] = ra[:, 0]; lx = .25 * rad * np.sin(z * .5 + fro)
        natform('stam', np.stack([x + lx + ra * np.cos(w), y + ra * np.sin(w), np.broadcast_to(z - .15, (n, m))], -1).reshape(-1, 3), rutnat(n, m), bark_)
    stam(3.75, 9.0, 8.5, 1.55, 3); tub([(3.4, 8.3, 4.6), (2.2, 7.9, 5.3), (.8, 7.6, 5.55), (-.8, 7.4, 6.2)], [.42, .30, .22, .12], bark, 20); tub([(5.2, 8.0, 3.9), (6.4, 7.4, 4.7), (8, 7, 5.2)], [.42, .30, .2], bark, 20)
    for x, y, ra, f in ((-5.2, 10.5, .62, 5), (-3.0, 16, .7, 6), (.9, 21, .85, 7), (-7.6, 15, .8, 8), (7.8, 14, .8, 9), (-.9, 28, .9, 10), (3.2, 25, .8, 11), (-6, 27, .95, 12), (-11, 24, 1., 13), (10, 26, 1., 14), (6.4, 34, 1.1, 15), (-3.6, 38, 1.1, 16)): stam(x, y, 16, ra, f)
    falt_mark(lambda x, y: .16 * np.sin(x * .8 + 2) * np.sin(y * .5) + .05 * np.sin(x * 2.9 + y), knott(yta('mossa', (.030, .060, .030), 1.), 5, .9, .08, [(.35, (.014, .030, .018)), (.65, (.050, .100, .040))]), (-70, 70), (1.5, 70))
    ram = yta('ram', (.12, .070, .035), .7); lys = yta('fonster', (1, .6, .2), .5, lyser=(1., .52, .13), styrka=5.5); dorr = knott(yta('dorr', (.16, .070, .030), .7), 4, .5, .03, tojd=(4, 1, .4))
    def fonster(x, y, z, ra, v=0.): c = V(x, y, z); d = V(math.sin(v), -math.cos(v), 0); t = V(math.cos(v), math.sin(v), 0); P = lambda a, rr, ut=0.: c + d * ut + (t * math.cos(a) + V(0, 0, 1) * math.sin(a)) * rr; w = np.linspace(0, 6.2832, 41)[:-1]; form('glas', [P(a, ra) for a in w], [tuple(range(40))], lys, False); tub([P(a, ra * 1.05, .05) for a in np.linspace(0, 6.2832, 41)], [ra * .16] * 4, ram, 10); tub([P(0, ra, .05), P(math.pi, ra, .05)], [ra * .055] * 3, ram, 6); tub([P(1.571, ra, .05), P(-1.571, ra, .05)], [ra * .055] * 3, ram, 6); lampa(tuple(c + d * .55), (1, .58, .20), 26 * ra / .3, .2)
    fonster(3.30, 7.45, 3.62, .32, -.32); fonster(4.35, 7.55, 3.15, .24, .35); fonster(2.62, 7.95, 2.55, .20, -.85)
    for ut_, ra, m in ((0, .50, dorr),): c = V(3.55, 6.62, .72); w = np.linspace(0, math.pi, 24); form('dorr', [c + V(math.cos(a) * ra, ut_, math.sin(a) * ra + .22) for a in w] + [c + V(-ra, 0, -.75), c + V(ra, 0, -.75)], [tuple(range(26))], m, False); tub([c + V(ra * 1.05, -.03, -.75)] + [c + V(math.cos(a) * ra * 1.05, -.03, math.sin(a) * ra * 1.05 + .22) for a in w] + [c + V(-ra * 1.05, -.03, -.75)], [.075] * 4, ram, 10); lampa((3.55, 6.1, 1.8), (1, .58, .2), 18, .1)
    hm = yta('hatt', (.10, .50, .55), .35, lyser=(.05, .62, .68), styrka=.42); hl = yta('hatt2', (.45, .20, .75), .35, lyser=(.42, .12, .85), styrka=.42); prick = yta('prick', (.9, .95, 1.), .4, lyser=(.6, .9, 1.), styrka=.7); fot = yta('fot', (.70, .85, .85), .5, lyser=(.20, .55, .55), styrka=.12)
    for x, y, h, q, m in ((-3.3, 6.3, 1.25, .50, hm), (-2.75, 5.9, .75, .32, hm), (-3.95, 6.0, .62, .27, hl), (-2.3, 5.5, .42, .19, hl), (2.0, 6.2, .60, .26, hl), (2.4, 5.7, .40, .18, hm), (3.1, 5.4, .30, .14, hm), (-1.4, 5.3, .30, .14, hm), (.6, 6.2, .34, .15, hl), (-.4, 9, .7, .3, hm), (-6, 8.5, 1.2, .5, hl), (1.6, 11, .8, .34, hm)): svamp(x, y, -.05, h, q, m, fot, (r.gauss(0, .07), r.gauss(0, .07)), prick); lampa((x, y - .2, h * .55), (.3, .85, .95) if m is hm else (.62, .35, 1), 7 * q / .3, .1)
    orm = [vaxt('norden', n) for n in ('bunke', 'starr2')]
    for i in range(46): y = r.uniform(3.6, 13); x = r.uniform(-1, 1) * y * .72; satt(orm[r.random() < .3], x, y, -.08, r.uniform(.6, 1.15), i)
    b_ = dis(ta(), tona([(0, hexa('#3a3f9c')), (.55, hexa('#8794e6')), (1, hexa('#4a50ae'))]), 15, 7, .97); A = over(A, b_); A = A + V(.55, .65, 1.1) * stralar(.26, -.15, 20, 8, 1.1, riktning=1.25, vid=1.8) * .42; d_ = brus((H, B), (7, 2.6), 19)[..., None]; A = mix(A, hexa('#93a2f2'), np.exp(-((Y - .64) / .09) ** 2)[..., None] * d_ * .42); spara(ton(bland(A, .45, (.6, 1.4)), 1.25, 1.10, 1.10), 'saga')
SCENER['saga'] = saga
