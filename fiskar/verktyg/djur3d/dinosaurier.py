"""Urtidens landdjur, byggda som djuren i former3d.py men i verklig skala: ett mått är tio meter, marken är z = 0 och nosen pekar åt +x.

De står och går på stränderna (twist/urtiden_rita.py: bilder uppifrån till kartan och former till 3D-vyn), och de finns i bakgrunderna (bakgrunder/urtiden.py).
fas = var i steget djuret är (0 till 2 pi, None = står still), ner = 0 till 1 hur långt huvudet är nere för att äta eller dricka, vrid = huvudet åt sidan.
gles(.4) ger färre punkter tills gles(1) (3D-vyn), och ben() i ett skelett är en annan funktion än ben i verktyg.py."""
import math
import numpy as np
import bpy
import verktyg as V_, former3d as F3
from verktyg import *
from verktyg import _mat, PchipInterpolator
from former3d import L_, monsterband, flackig, morkna, ljusna, kaftar, _oga
from sagodjur import pals, yta
_ror, _kula = V_.ror, V_.kula


def gles(k):
    """k = hur stor del av punkterna som blir kvar. Samma k ger alltid samma nät, så att två lägen av ett djur går att blanda (3D-vyn)"""
    def r(*a, n=160, m=56, **o): return _ror(*a, n=max(3 if n < 30 else 6, round(n * k)), m=max(4 if m < 24 else 7, round(m * k)), **o)
    def q(p, rad, farg, mat=None, n=28, m=40, skal=(1, 1, 1)): return _kula(p, rad, farg, mat, max(4, round(n * k)), max(5, round(m * k)), skal)
    for M in (V_, F3, globals()):
        for namn, f in (('ror', _ror if k == 1 else r), ('kula', _kula if k == 1 else q)): (M.__setitem__ if isinstance(M, dict) else lambda a, b, M=M: setattr(M, a, b))(namn, f)
def nytt(fore): return [o for o in bpy.context.collection.objects if o not in fore]
def flytta(ob, f):
    """varje punkt i objekten flyttas av f(P)"""
    for o in ob: c = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', c); o.data.vertices.foreach_set('co', np.asarray(f(c.reshape(-1, 3).astype(float)), np.float32).reshape(-1)); o.data.update()
def vand(till, lut=0., sid=0., k=1., fran=(0, 0, 0)):
    """en flytt för flytta(): runt punkten fran, lut = nicka neråt, sid = åt sidan, k = storlek, och sedan till punkten till"""
    c, s, a, b = math.cos(lut), math.sin(lut), math.cos(sid), math.sin(sid)
    def f(P): P = (P - A(fran)) * k; P = np.stack([P[:, 0] * c + P[:, 2] * s, P[:, 1], -P[:, 0] * s + P[:, 2] * c], 1); return np.stack([P[:, 0] * a - P[:, 1] * b, P[:, 0] * b + P[:, 1] * a, P[:, 2]], 1) + A(till)
    return f


def lem(hoft, led, fot, r, F, m, fas=None, steg=.1, lyft=.05, tar=3, klo='#4a4034', tl=.05, vik=.5, bred=1.):
    """ett ben: höften, lederna och foten, som tar ett steg fram och tillbaka med fasen"""
    P = [A(hoft, float), *[A(q, float) for q in led], A(fot, float)]
    if fas is not None:
        dx, dz = -steg * math.cos(fas), lyft * max(0, math.sin(fas)); n = len(P) - 1
        for i in range(1, n + 1): q = i / n; P[i] = P[i] + A((dx * q ** 1.2 + (vik * dz * (1 if i < n else 0)), 0, dz * q ** (1 if i == n else .8)))
    e = P[-1]; ror(P, r, F, m, upp=(1, .05, .1), n=44, m=24, rund=(.6, .4))
    for i in range(tar): a = (i / max(1, tar - 1) - .5) * 1.25 if tar > 1 else 0; d = norm((math.cos(a), math.sin(a) * bred, -.10)); q = e + d * tl; q[2] = max(q[2], .006); ror([e, e + (q - e) * .6, q], [r[-1] * .62, r[-1] * .50, r[-1] * .30], F, m, n=12, m=12, rund=(.2, .6)); kon(q, d, tl * .45, r[-1] * .24, klo)
def fyra(F, m, bak, fram, sid, r1, r2, fas, steg, lyft, tar=3, tl=.03, k1=.02, k2=-.02, utat=.2):
    """fyra ben: bak och fram = (x, höjd), diagonala par går i takt"""
    for s in (-1, 1):
        for (x, h), r, kn, f0 in ((bak, r1, k1, 0 if s > 0 else math.pi), (fram, r2, k2, math.pi if s > 0 else 0)): y = s * sid; lem((x, y * .86, h), [(x + kn, y * (1 + utat * .6), h * .52)], (x - kn * .4, y * (1 + utat), r[-1] * .30), r, F, m, None if fas is None else fas + f0 + (.35 if x > 0 else 0), steg, lyft, tar, tl=tl)


def langhals(f, fas=None, ner=0., vrid=0., taggar=1, band=0, m=None):
    """Brachiosaurus och Diplodocus i ett: 22 meter lång"""
    m = m or hud('dino', fjall=.45, blank=.6, knottra=.45, skala=46, coat=.08); F = motfarg(f, lambda P, t, s, w: flackig(f[0], .55, .12, .1)(P, t, s, w) + (monsterband(band, morkna(f[0], .55), .5, .55)(P, t, s, w) if band else [])); g = 0 if fas is None else fas; sv = lambda x: (.055 * math.sin(g + x * 3.2) * (-x) if fas is not None else .035 * (-x) ** 2)
    H = lambda a, b: A(a) * (1 - ner) + A(b) * ner; v = vrid; hals = [H((.52, v * .03, .755), (.54, v * .05, .575)), H((.68, v * .08, .945), (.74, v * .15, .42)), H((.83, v * .16, 1.085), (.92, v * .30, .235)), H((.945, v * .27, 1.135), (1.03, v * .42, .125))]
    P = [(-1.28, sv(-1.28), .21), (-.98, sv(-.98), .285), (-.66, sv(-.66), .385), (-.38, sv(-.38), .465), (-.12, 0, .505), (.13, 0, .525), (.34, 0, .585), *hals]; R = [.003, .013, .034, (.076, .08, .078), (.132, .125, .150), (.140, .128, .158), (.100, .105, .118), (.060, .062, .066), .043, .034, (.030, .031, .030)]; ror(P, R, F, m, n=210, m=60)
    e, d = A(hals[-1]), norm(H((.92, v * .7, -.34), (.55, v * .5, -.78))); o = norm(np.cross((0, 0, 1), d)); u = np.cross(d, o); ror([e - d * .015, e + d * .030, e + d * .075, e + d * .118], [(.031, .031, .030), (.040, .043, .034), (.033, .026, .028), (.027, .016, .018)], F, m, upp=u, n=40, m=28, rund=(.5, .6)); ror([e + d * .028 + u * .034, e + d * .052 + u * .054, e + d * .075 + u * .030], [.013, .017, .011], F, m, n=18, m=14)
    for s in (-1, 1): _oga(e + d * .034 + o * s * .0385 + u * .012, .0072, f, blick=o * s + d * .2, iris=('#f0c860', '#8a4a10', '#201004'))
    fyra(F, m, (-.20, .45), (.25, .47), .092, [.074, .052, .046], [.060, .043, .041], fas, .085, .055, 4, .024, .018, -.022)
    if taggar: xs = L_(-1.0, .30, 34); pz = np.interp(xs, [q[0] for q in P], [q[2] for q in P]); rz = np.interp(xs, [q[0] for q in P], [q[1] if np.ndim(q) else q for q in R]) * .84; [kon((x, sv(x) if x < -.12 else 0, z + r), (-.4, 0, 1), .034, .008, morkna(f[0], .6), m) for x, z, r in zip(xs, pz, rz)]


def rex(f, fas=None, ner=0., vrid=0., gap=14, m=None):
    """Tyrannosaurus rex: 12 meter lång"""
    m = m or hud('dino', fjall=.7, blank=.5, knottra=.35, skala=64, coat=.12); F = motfarg(f, lambda P, t, s, w: monsterband(13, morkna(f[0], .45), .85, .6)(P, t, s, w)); g = 0 if fas is None else fas; sv = lambda x: (.05 * math.sin(g * 1. + x * 4) * -x if fas is not None else 0); lyf = 0 if fas is None else .008 * math.cos(2 * g)
    nz = lambda a, b: a + (b - a) * ner; ror([(-.76, sv(-.76), .425), (-.52, sv(-.52), .395), (-.27, sv(-.27), .375), (-.06, 0, .37 + lyf), (.12, 0, .372 + lyf), (.25, vrid * .02, nz(.402, .37)), (.335, vrid * .05, nz(.462, .36)), (.39, vrid * .08, nz(.512, .345))], [.003, (.024, .027, .026), (.056, .062, .06), (.092, .098, .106), (.096, .094, .120), (.076, .078, .096), (.061, .067, .072), (.055, .058, .055)], F, m, n=170, m=56)
    fore = list(bpy.context.collection.objects); ror([(-.055, 0, -.004), (-.005, 0, .006), (.05, 0, .008), (.09, 0, .006)], [(.050, .052, .058), (.062, .062, .066), (.058, .056, .05), (.050, .048, .03)], F, m, n=36, m=40, rund=(.4, .3)); kaftar(.055, .0, .195, .054, .070, F, motfarg((f[1], f[2], f[2])), gap=gap, tand=11, tl=.031, mat=m, spets=.72, tjock=1.25, inne='#7a2420', bred=1)
    for s in (-1, 1): ror([(.03, s * .040, .056), (.066, s * .043, .066), (.105, s * .034, .056)], [.0085, .0115, .006], motfarg((morkna(f[0], .5), f[0], f[1])), m, n=16, m=12); kula((.232, s * .026, .030), .0055, '#140a06', m, 8, 10); _oga((.062, s * .0535, .043), .0105, f, blick=(.35, s, .1), iris=('#ffe27a', '#e08a14', '#5a1c04'), slits=1)
    flytta(nytt(fore), vand((.40, vrid * .09, nz(.527, .345)), nz(.06, .55), vrid * .55))
    for s in (-1, 1):
        lem((-.01, s * .070, .345 + lyf), [(.075, s * .098, .235), (-.055, s * .100, .120)], (.020, s * .100, .017), [(.064, .078, .078), .048, .026, .023], F, m, None if fas is None else g + (0 if s > 0 else math.pi), .125, .075, 3, tl=.074, vik=.7, bred=1.15); kon((-.075, s * .1, .10), (-1, 0, -.4), .02, .006, '#3a3226')
        ror([(.225, s * .062, .335), (.250, s * .082, .290), (.288, s * .078, .300)], [.017, .012, .008], F, m, n=16, m=12); [kon((.288, s * .078, .300), (1, j * .35, -.35), .020, .0045, '#3a3226') for j in (-1, 1)]


def _krage(f):
    """triceratopsens krage: punkter och färger i huvudets egna mått (samma som trehornsfisken i sagodjur.py)"""
    a = L_(-2.15, 2.15, 44); r = L_(0, 1, 22); K = lambda u, q: A((-.02 - .19 * q ** 1.2 - .02 * math.cos(u * 2), math.sin(u) * (.055 + .17 * q), .045 + math.cos(u) * (.05 + .20 * q))); return a, r, K
def trehorning(f, fas=None, ner=0., vrid=0., m=None):
    """Triceratops: 8 meter lång"""
    m = m or hud('dino', fjall=.6, blank=.6, knottra=.4, skala=60, coat=.08); F = motfarg(f, flackig(f[0], .5, .07, .1)); hm = hud('horn', blank=.4, knottra=.2, skala=60, coat=.3); hf = lambda P, t, s, w: mix('#7a5c3a', '#f8ead0', trappa(.0, .6, t)); g = 0 if fas is None else fas
    ror([(-.50, .02 * math.sin(g), .135), (-.36, .01 * math.sin(g), .195), (-.20, 0, .245), (0, 0, .272), (.15, 0, .262), (.27, vrid * .01, .235 - .03 * ner)], [.004, (.028, .032, .032), (.088, .098, .092), (.118, .118, .122), (.106, .102, .108), (.070, .070, .072)], F, m, n=130, m=52); fyra(F, m, (-.18, .235), (.17, .215), .082, [(.056, .062, .062), .040, .036], [.044, .033, .031], fas, .055, .034, 3, .020, .016, -.014)
    fore = list(bpy.context.collection.objects); a, r, K = _krage(f); W = A([[K(u, q) for u in a] for q in r]); q_ = np.broadcast_to(r[:, None], W.shape[:2]); u_ = np.broadcast_to(a[None], W.shape[:2]); c = mix(f[0], f[1], trappa(.1, .6, q_)); c = c + (lin('#c8502c') - c) * (trappa(.45, .55, q_) * trappa(.90, .80, q_) * trappa(.0, .5, np.cos(u_ * 5)))[..., None] * .85; c = c + (lin('#f0dcae') - c) * trappa(.93, .98, q_)[..., None]
    nat(W, c, m, sluten=False); B = W.copy(); B[..., 0] -= .014; nat(B[:, ::-1], (c * .55)[:, ::-1], m, sluten=False); [kon(K(u, .99), K(u, 1.1) - K(u, .9) + A((-.02, 0, 0)), .034, .011, hf, hm) for u in L_(-2.05, 2.05, 13)]
    ror([(-.09, 0, .0), (0, 0, .022), (.09, 0, .006), (.17, 0, -.034)], [(.062, .066, .066), (.068, .064, .070), (.050, .050, .050), (.022, .026, .030)], F, m, n=46, m=40); ror([(.13, 0, .002), (.185, 0, -.022), (.215, 0, -.075)], [(.040, .038, .030), (.028, .028, .020), (.004, .010, .006)], hf, hm, upp=[(0, 0, 1), (.4, 0, .9), (.9, 0, .4)], n=26, m=20); ror([(.05, 0, -.062), (.15, 0, -.070), (.178, 0, -.056)], [(.040, .018, .026), (.024, .012, .018), .007], hf, hm, n=16, m=16)
    [ror([(.015, s * .040, .070), (.075, s * .060, .135), (.155, s * .068, .185), (.245, s * .062, .205)], [.0185, .0165, .011, .0012], hf, hm, n=36, m=16) for s in (-1, 1)]; ror([(.135, 0, .035), (.165, 0, .070), (.200, 0, .094)], [.016, .013, .0012], hf, hm, n=18, m=14)
    for s in (-1, 1): _oga((.045, s * .0625, .030), .0088, f, blick=(.3, s, .1), iris=('#f0c860', '#a0601c', '#2a1606'))
    flytta(nytt(fore), vand((.315, vrid * .03, .245 - .075 * ner), .18 + .42 * ner, vrid * .55, .92))


def plattodla(f, fas=None, ner=0., vrid=0., m=None):
    """Stegosaurus: 8,5 meter lång"""
    m = m or hud('dino', fjall=.6, blank=.6, knottra=.4, skala=60, coat=.08); F = motfarg(f, flackig(f[0], .5, .06, .1)); g = 0 if fas is None else fas; sv = lambda x: .06 * math.sin(g + x * 5) * max(0, -x - .1) if fas is not None else 0; X = [(-.60, sv(-.60), .285), (-.42, sv(-.42), .300), (-.25, sv(-.25), .335), (-.08, 0, .355), (.08, 0, .310), (.21, vrid * .01, .220), (.31, vrid * .03, .165 - .05 * ner), (.385, vrid * .06, .150 - .09 * ner)]; r = [.005, (.026, .028, .028), (.064, .070, .068), (.100, .100, .120), (.092, .090, .108), (.052, .056, .056), (.032, .034, .034), (.028, .028, .028)]; ror(X, r, F, m, n=150, m=52)
    e = A(X[-1]); d = norm((.9, vrid * .5, -.12 - .5 * ner)); ror([e - d * .01, e + d * .035, e + d * .085], [(.028, .029, .028), (.027, .028, .026), (.013, .012, .013)], F, m, n=26, m=24); [_oga(e + d * .030 + A((0, s * .0265, .008)), .006, f, blick=(.2, s, .1)) for s in (-1, 1)]; fyra(F, m, (-.13, .29), (.13, .215), .080, [(.052, .062, .062), .036, .032], [.040, .030, .029], fas, .055, .034, 3, .018, .018, -.016)
    pm = hud('platta', blank=.5, knottra=.4, skala=50, coat=.2); pf = lambda P, t, s, w: mix('#d8a050', '#b03c1c', trappa(.15, .75, t + .12 * abs(w))) * (.82 + .18 * np.cos(w * 30 + t * 9))[..., None]; xs = [q[0] for q in X]
    for i in range(8):
        for s in (-1, 1): q = (i + (.5 if s > 0 else 0)) / 8; x = .27 - .74 * q; h = .055 + .125 * math.sin(math.pi * (q * .92 + .08)) ** 1.1; z = float(np.interp(x, xs, [q[2] for q in X]) + np.interp(x, xs, [np.max(q) if np.ndim(q) else q for q in r])); y0 = float(np.interp(x, xs, [q[1] for q in X])); paddel((x, y0 + s * .017, z - .012), (-.22, s * .2, 1), h, h * .74, pf, pm, normal=(.15, 1, 0), svep=.05, tjock=.05, profil=[(0, .42), (.25, .95), (.45, 1), (.72, .58), (1, .05)], n=26)
    hf = lambda P, t, s, w: mix('#7a5c3a', '#f8ead0', trappa(.0, .5, t)); [kon((x, sv(x) + s * .012, .30), (-.5, s * .7, .8), .115, .011, hf, hud('horn', blank=.4, knottra=.2, skala=60, coat=.3), boj=(-.2, 0, 0)) for x in (-.50, -.57) for s in (-1, 1)]


def hornkam(f, fas=None, ner=0., vrid=0., m=None):
    """Parasaurolophus: 9,5 meter lång, med en lång kam bakåt på huvudet"""
    m = m or hud('dino', fjall=.45, blank=.6, knottra=.35, skala=64, coat=.08); F = motfarg(f, lambda P, t, s, w: monsterband(12, morkna(f[0], .6), .55, .5)(P, t, s, w)); g = 0 if fas is None else fas; sv = lambda x: .05 * math.sin(g + x * 4) * max(0, -x - .05) if fas is not None else 0; Z = lambda a, b: a + (b - a) * ner
    X = [(-.62, sv(-.62), .285), (-.42, sv(-.42), .285), (-.22, sv(-.22), .295), (-.04, 0, .300), (.12, 0, .285), (.24, vrid * .01, Z(.300, .250)), (.33, vrid * .04, Z(.375, .195)), (.385, vrid * .08, Z(.440, .125))]; ror(X, [.004, (.020, .032, .028), (.048, .066, .058), (.082, .092, .096), (.076, .078, .088), (.050, .054, .058), (.034, .036, .037), (.029, .030, .029)], F, m, n=140, m=48)
    fore = list(bpy.context.collection.objects); ror([(-.02, 0, 0), (.025, 0, .008), (.07, 0, -.006), (.115, 0, -.020), (.135, 0, -.022)], [(.029, .030, .029), (.033, .034, .034), (.024, .022, .024), (.028, .010, .012), (.024, .006, .007)], F, m, n=40, m=30); ror([(.045, 0, .022), (-.02, 0, .058), (-.10, 0, .092), (-.185, 0, .098)], [(.013, .018, .015), (.014, .020, .018), (.012, .017, .016), (.008, .010, .010)], motfarg(('#8a2c1c', '#d8622c', '#f0b060')), m, n=40, m=20)
    for s in (-1, 1): _oga((.030, s * .0315, .014), .0075, f, blick=(.2, s, .1))
    flytta(nytt(fore), vand((.395, vrid * .09, Z(.450, .112)), Z(.12, .85), vrid * .55, 1.12)); fyra(F, m, (-.06, .27), (.17, .235), .066, [(.050, .062, .062), .034, .028], [.026, .018, .016], fas, .07, .04, 3, .030, .024, -.020)


def mammut(f=('#2e1c10', '#6a4424', '#8a5e38'), fas=None, ner=0., vrid=0., stran=0, m=None):
    """Ullhårig mammut: 5,5 meter lång. stran = antal hårstrån (bara i bakgrunderna)"""
    m = m or hud('mammut', blank=.85, knottra=.7, skala=70, coat=0); F = motfarg(f); g = 0 if fas is None else fas; bas = list(bpy.context.collection.objects)
    ror([(-.225, 0, .185), (-.19, 0, .215), (-.10, 0, .240), (0, 0, .260), (.075, 0, .285), (.125, 0, .270)], [(.040, .05, .06), (.078, .085, .095), (.092, .092, .115), (.094, .098, .120), (.078, .088, .105), (.055, .065, .080)], F, m, n=90, m=48); [ror([(-.232, 0, .23), (-.25, .01 * math.sin(g), .17), (-.245, .015 * math.sin(g), .11)], [.012, .009, .012], F, m, n=16, m=12)]
    fyra(F, m, (-.145, .20), (.075, .20), .056, [(.050, .058, .058), .040, .037], [.044, .036, .035], fas, .040, .022, 3, .014, .006, -.004); fore = list(bpy.context.collection.objects); hu = motfarg((morkna(f[0], 1.1), f[1], f[1]))
    ror([(-.06, 0, .0), (-.005, 0, .030), (.045, 0, .010), (.075, 0, -.025)], [(.055, .060, .065), (.060, .068, .068), (.048, .055, .056), (.032, .036, .040)], F, m, n=50, m=44); ror([(-.01, 0, .085), (.012, 0, .098), (.035, 0, .075)], [.030, .038, .026], F, m, n=20, m=20)
    ror([(.070, 0, -.020), (.100, 0, -.050), (.112, 0, -.105), (.108, 0, -.165), (.120, 0, -.205), (.148, 0, -.215)], [.031, .026, .020, .016, .0135, .011], lambda P, t, s, w: hu(P, t, s, w) * (.82 + .18 * np.cos(t * 150))[..., None], m, n=110, m=24)
    tk = lambda P, t, s, w: mix('#b89058', '#fff4d8', trappa(.0, .35, t)); tm = hud('bete', blank=.3, knottra=.15, coat=.5); [ror([(.060, s * .030, -.045), (.090, s * .052, -.100), (.145, s * .088, -.150), (.215, s * .098, -.145), (.262, s * .072, -.090), (.262, s * .040, -.035)], [.0135, .0135, .0125, .0105, .0072, .0012], tk, tm, n=60, m=18) for s in (-1, 1)]
    for s in (-1, 1): paddel((-.015, s * .058, .010), (-.55, s * .6, -.35), .062, .062, F, m, normal=(.5, s * .8, .1), svep=.1, tjock=.08, n=20); _oga((.042, s * .044, .018), .0062, f, blick=(.35, s, .05), iris=('#c89a5c', '#6a3c18', '#140a04'))
    huv = nytt(fore); flytta(huv, vand((.165, vrid * .02, .285 - .055 * ner), .10 + .30 * ner, vrid * .5))
    if stran:
        kropp = [o for o in nytt(bas) if len(o.data.vertices) > 2500][:1] + [huv[0]]
        for i, o in enumerate(kropp): P, N = yta(o, stran // (1 + 2 * i), 2 + i); pals(P, N, lambda P: mix(morkna(f[0], .9), '#a8703c', trappa(.10, .36, P[..., 2] + .03 * brus(P, .05, 3))), .055 if not i else .034, .0011, (-.35, 0, -.95), 3 + i)


def skelett_rex(f=('#cfe0f4', '#eef6ff', '#ffffff'), fas=None, glod=0., m=None):
    """skelettet av en tyrannosaurie: kotor, revben, ben och en skalle med hål. glod = hur starkt benen lyser"""
    m = m or hud('ben', blank=.5, knottra=.35, skala=60, coat=.1, glod=glod); F = (lambda P, t, s, w: lys(mix(f[0], f[1], trappa(-.6, .5, s)), np.full(P.shape[:-1], 1.))) if glod else motfarg(f); g = 0 if fas is None else fas
    sp = PchipInterpolator([0, .30, .52, .68, .80, .90, 1], A([(-.76, 0, .425), (-.44, 0, .405), (-.18, 0, .415), (.02, 0, .430), (.18, 0, .445), (.30, 0, .490), (.385, 0, .535)])); T = L_(0, 1, 50)
    for i, t in enumerate(T):
        p, q = sp(t), sp(min(1, t + .01)); d = norm(q - p) if t < 1 else A((1., 0, .5)); r = .0065 + .0165 * trappa(0, .5, t) - .005 * trappa(.8, 1, t); ror([p - d * r * .62, p, p + d * r * .62], [r, r * .72, r], F, m, n=8, m=12, rund=(.2, .2)); kon(p + A((0, 0, r * .6)), (-.45, 0, 1), r * (3.2 if .45 < t < .8 else 2.2), r * .36, F, m); (t < .46) and kon(p - A((0, 0, r * .6)), (-.5, 0, -1), r * 1.9, r * .3, F, m)
    for i, t in enumerate(L_(.60, .84, 12)):
        p = sp(t); b = .078 * math.sin(math.pi * (.25 + .62 * i / 11)); h = .165 * math.sin(math.pi * (.30 + .50 * i / 11)); [ror([p, p + A((-.012, s * b * .8, -h * .18)), p + A((-.022, s * b * 1.1, -h * .55)), p + A((-.004, s * b * .55, -h))], [.0062, .0058, .0052, .0035], F, m, n=16, m=8) for s in (-1, 1)]
    for s in (-1, 1):
        ror([(-.03, s * .035, .42), (.0, s * .05, .375), (.05, s * .03, .27)], [.024, .030, .012], F, m, n=14, m=10); ror([(-.03, s * .035, .42), (-.09, s * .04, .30), (-.13, s * .03, .26)], [.02, .012, .012], F, m, n=12, m=10); fa = None if fas is None else g + (0 if s > 0 else math.pi); dx, dz = (0, 0) if fa is None else (-.12 * math.cos(fa), .07 * max(0, math.sin(fa))); K = [A((0, s * .062, .375)), A((.080 + dx * .4 + dz * .6, s * .085, .235 + dz * .5)), A((-.055 + dx * .8, s * .090, .120 + dz * .8)), A((.015 + dx, s * .092, .018 + dz))]
        for a, b, r in ((0, 1, .019), (1, 2, .014), (2, 3, .013)): v = K[b] - K[a]; ror([K[a], K[a] + v * .12, K[a] + v * .5, K[a] + v * .88, K[b]], [r * 1.3, r * 1.05, r * .72, r * 1.0, r * 1.25], F, m, upp=(1, .1, .1), n=16, m=12)
        for j in (-1, 0, 1): e = K[3]; d = norm((1, j * .55, -.02)); [ror([e + d * q, e + d * (q + .024)], [.0085 - q * .05, .0070 - q * .05], F, m, n=5, m=8) for q in (.0, .028, .054)]; kon(e + d * .082, d + A((0, 0, -.25)), .024, .0055, F, m)
        ror([(.20, s * .055, .355), (.225, s * .07, .315)], [.0065, .005], F, m, n=6, m=8); ror([(.225, s * .07, .315), (.260, s * .066, .322)], [.0048, .004], F, m, n=6, m=8); [kon((.260, s * .066, .322), (1, j * .4, -.3), .018, .003, F, m) for j in (-1, 1)]
    fore = list(bpy.context.collection.objects); ror([(-.045, 0, .010), (0, 0, .020), (.06, 0, .022), (.13, 0, .012), (.20, 0, .002), (.235, 0, -.006)], [(.042, .036, .030), (.056, .048, .036), (.050, .046, .034), (.038, .040, .028), (.031, .030, .022), (.018, .016, .014)], F, m, n=60, m=36)
    ror([(-.05, 0, -.035), (.02, 0, -.068), (.10, 0, -.084), (.18, 0, -.090), (.222, 0, -.086)], [(.042, .012, .020), (.045, .013, .022), (.036, .012, .019), (.028, .012, .017), (.016, .010, .012)], F, m, n=46, m=24)
    for i in range(11): q = i / 10; x = .055 + .165 * q; l = .030 * (1.1 - .5 * abs(q - .55)); [kon((x, s * (.040 - .016 * q), -.010 - .004 * q), (.05, s * .06, -1), l, .0058, F, m) for s in (-1, 1)]; [kon((x - .004, s * (.034 - .014 * q), -.076 - .006 * q), (.05, 0, 1), l * .72, .005, F, m) for s in (-1, 1)]
    ho = hud('hal', blank=1., knottra=0, coat=0); [kula((x, s * y, z), r, '#05070d', ho, 12, 16, k) for s in (-1, 1) for x, y, z, r, k in ((.022, .052, .036, .017, (1, .35, 1.15)), (-.022, .050, .012, .016, (.7, .35, 1.4)), (.080, .043, .024, .020, (1.3, .35, .75)), (.200, .026, .014, .009, (1.3, .4, .7)))]
    if glod: [kula((.024, s * .058, .036), .0055, lambda N: np.broadcast_to(np.r_[lin('#9fe8ff'), 1.], (*N.shape[:-1], 4)), hud('blick', glod=9), 8, 10) for s in (-1, 1)]
    flytta(nytt(fore), vand((.435, 0, .555), .05))


FARGER = dict(langhals=('#46543c', '#7c8a62', '#c8c49c'), langhals2=('#4a4a52', '#80808a', '#c4beb4'), rex=('#4a2c1c', '#96603c', '#d8b88a'), trehorning=('#5a4630', '#93764e', '#d0b98c'), plattodla=('#4a5a30', '#87924e', '#d2cb94'), hornkam=('#3c5a50', '#74977c', '#dcd2a4'))
DJUR = dict(langhals=lambda **k: langhals(FARGER['langhals'], **k), rex=lambda **k: rex(FARGER['rex'], **k), trehorning=lambda **k: trehorning(FARGER['trehorning'], **k), plattodla=lambda **k: plattodla(FARGER['plattodla'], **k), hornkam=lambda **k: hornkam(FARGER['hornkam'], **k), mammut=lambda **k: mammut(**k))
if __name__ == '__main__':      # python fiskar/verktyg/djur3d/dinosaurier.py ut.png djur [fas] [ner]     en bild från sidan
    import sys; rensa(); a = sys.argv; k = {}
    if len(a) > 3 and a[3] != '-': k['fas'] = float(a[3])
    if len(a) > 4: k['ner'] = float(a[4])
    (skelett_rex(glod=.6) if a[2] == 'skelett' else DJUR[a[2]](**k)); print(a[2], foto(a[1], bredd=760, hojd=12, vrid=28, prover=24))
