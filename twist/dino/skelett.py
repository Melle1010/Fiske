"""Skelettet: lederna, hur mycket varje punkt på huden följer varje ben, och hur djuret går, står och dricker.

Ett skelett är ryggraden (en kedja av leder från svansspetsen till nosen) och ett eller två par ben med tre leder. Allt byggs för vänster sida (y >= 0).
En ställning är en 4x4-matris per ben i skelettet, som flyttar en punkt från viloläget dit den ska.
"""
from form import *


class Skelett:
    """fram, bak = ryggradens leder från höften mot huvudet och mot svansspetsen: [(namn, punkt)]. Den första i fram är roten (höften)
    par = benen: [dict(namn, fast = ryggleden det sitter i, led = [höft, knä, häl, tårot, tåspets], falt = formen, mjuk = hur mjukt det går över i kroppen)]"""
    def __init__(s, fram, bak, par, kake=None, stel=None):
        s.namn, s.led, s.far = [], [], []; s.fram, s.bak, s.par, s.stel = fram, bak, par, stel
        def ny(n, p, far): s.namn.append(n); s.led.append(A(p)); s.far.append(far); return len(s.namn) - 1
        f = -1
        for n, p in fram: f = ny(n, p, f)
        s.huvud = f; s.kake = ny('kake', kake, f) if kake is not None else None; f = 0
        for n, p in bak[:-1]: f = ny(n, p, f)
        s.svans = [s.namn.index(n) for n, _ in bak[:-1]]; s.slut = A(bak[-1][1])
        for b in par:
            b['ben'] = {}
            for sida, t in (('V', 1), ('H', -1)): f = s.namn.index(b['fast']); b['ben'][sida] = []; [b['ben'][sida].append(f := ny(f"{b['namn']}{i}{sida}", A(p) * (1, t, 1), f)) for i, p in enumerate(b['led'][:-1])]
        s.led = np.array(s.led); s.n = len(s.namn); s.spegel = [s.namn.index(n[:-1] + dict(V='H', H='V')[n[-1]]) if n[-1] in 'VH' and n[:-1] + 'H' in s.namn else i for i, n in enumerate(s.namn)]

    def _kedja(s, X, J, mjukt):
        """hur mycket punkterna följer varje led i en kedja: ett plan mitt i varje led, och en mjuk övergång"""
        J = np.asarray(J, float); D = norm(np.diff(J, axis=0)); W = np.zeros((len(X), len(D))); kvar = np.ones(len(X))
        for i in range(1, len(D)): b = trappa(-mjukt[i], mjukt[i], (X - J[i]) @ norm(D[i - 1] + D[i])); W[:, i - 1] = kvar * (1 - b); kvar = kvar * b
        W[:, -1] = kvar; return W

    def vikter(s, X, kake=False):
        """en rad per punkt (y >= 0) och en kolumn per ben. kake = punkterna hör till underkäken"""
        X = np.asarray(X, float); W = np.zeros((len(X), s.n))
        if kake: W[:, s.kake] = 1; return W
        f = [p for _, p in s.fram]; J = np.array([p for _, p in s.bak][::-1] + f + [A(f[-1]) + norm(A(f[-1]) - A(f[-2]))], float); n = len(s.bak) - 1; L = np.linalg.norm(np.diff(J, axis=0), axis=1); mj = [min(L[max(0, i - 1)], L[i]) * .55 for i in range(len(L))]; B = s._kedja(X, J, mj); kol = [s.svans[n - 1 - i] if i < n else max(0, i - n - 1) for i in range(len(L))]
        # svansspetsen till första leden är sista svansbenet, och leden närmast höften är det första
        for i, k in enumerate(kol): W[:, k] += B[:, i]
        for b in s.par:
            L = np.linalg.norm(np.diff(np.array(b['led'], float), axis=0), axis=1); d = b['falt'](X); e = b['utan'](X); a = (trappa(-b['mjuk'], b['mjuk'], e - d) * (d < 1))[:, None]; q = s._kedja(X, b['led'], [min(L[max(0, i - 1)], L[i]) * b.get('led_mjuk', .30) for i in range(len(L))]); Q = np.zeros_like(W); Q[:, b['ben']['V']] = q; W = W * (1 - a) + Q * a
        if s.stel: falt, m = s.stel; a = trappa(m, 0, falt(X))[:, None]; W = W * (1 - a); W[:, s.huvud] += a[:, 0]      # huvudet är stelt: krage, kam och horn följer det helt
        return W

    # ---------------- ställningar ----------------
    def stall(s, rot=(0, 0, 0), vrid=(0, 0, 0), leder={}, fotter={}):
        """rot = hur höften flyttas, vrid = hur den lutar (rulla, nicka, gira i grader), leder = {namn: (rulla, nicka, gira)}, fotter = {(par, sida): (dx, dy, dz, häl, tå)}: var foten är i förhållande till vilan, hur mycket hälen är uppe och hur tårna är böjda"""
        M = np.zeros((s.n, 4, 4)); T = lambda p: np.block([[np.eye(3), A(p)[:, None]], [np.zeros((1, 3)), np.ones((1, 1))]])
        def V(g): x, y, z = np.radians(g); c, q = np.cos, np.sin; Rx = np.array([[1, 0, 0], [0, c(x), -q(x)], [0, q(x), c(x)]]); Ry = np.array([[c(y), 0, q(y)], [0, 1, 0], [-q(y), 0, c(y)]]); Rz = np.array([[c(z), -q(z), 0], [q(z), c(z), 0], [0, 0, 1]]); R = np.eye(4); R[:3, :3] = Rz @ Ry @ Rx; return R
        benen = {i for b in s.par for q in b['ben'].values() for i in q}
        for i in range(s.n):
            if i in benen: continue
            L = T(s.led[i]) @ V(vrid if i == 0 else leder.get(s.namn[i], (0, 0, 0))) @ T(-s.led[i]); M[i] = (T(rot) @ L) if i == 0 else M[s.far[i]] @ L
        for b in s.par:
            for sida, t in (('V', 1), ('H', -1)):
                if b.get('arm'):      # armarna hänger fritt i bröstet
                    f = M[s.far[b['ben'][sida][0]]]
                    for i in b['ben'][sida]: v = A(leder.get(s.namn[i][:-1], (0, 0, 0))) * (t, 1, t); f = f @ T(s.led[i]) @ V(v) @ T(-s.led[i]); M[i] = f
                    continue
                I = b['ben'][sida]; J = [A(p) * (1, t, 1) for p in b['led']]; f = M[s.far[I[0]]]; h = f[:3, :3] @ J[0] + f[:3, 3]; dx, dy, dz, hal, ta = fotter.get((b['namn'], sida), (0, 0, 0, 0, 0)); tr = J[3] + A(dx, dy, dz); m0 = J[2] - J[3]; l1, l2 = np.linalg.norm(J[1] - J[0]), np.linalg.norm(J[2] - J[1])
                for k in range(60):      # hälen lyfts tills benet räcker ner
                    a = np.radians(hal + k); m = A(m0[0] * np.cos(a) + m0[2] * np.sin(a), m0[1], -m0[0] * np.sin(a) + m0[2] * np.cos(a)); an = tr + m; d = np.linalg.norm(an - h)
                    if d < (l1 + l2) * .998: break
                d = min(d, (l1 + l2) * .9985); u = norm(an - h); c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d); ax = J[1] - (J[0] + J[2]) / 2; pol = A(np.sign(ax[0]) or 1, 0, 0); pol = norm(pol - u * (pol @ u)); kn = h + u * l1 * c + pol * l1 * np.sqrt(max(0, 1 - c * c)); an2 = h + u * d
                P = [h, kn, an2, an2 - m, None]; tk = np.radians(ta); td = J[4] - J[3]; P[4] = P[3] + A(td[0] * np.cos(tk) + td[2] * np.sin(tk), td[1], -td[0] * np.sin(tk) + td[2] * np.cos(tk))
                for j in range(4):
                    def bas(d, y): d = norm(d); y = norm(y - d * (y @ d)); return np.stack([d, y, np.cross(d, y)], 1)
                    yv = A(0, 1, 0); q = np.eye(4); q[:3, :3] = bas(P[j + 1] - P[j], yv) @ bas(J[j + 1] - J[j], yv).T; q[:3, 3] = P[j] - q[:3, :3] @ J[j]; M[I[j]] = q
        return M


def fot(fas, steg, kvar, lyft, hal_upp=35, fram=0., ta_upp=28):
    """var en fot är i steget. fas 0-1: från 0 till kvar står den på marken och glider bakåt lika fort som djuret går, sedan svingas den fram"""
    f = fas % 1.
    if f < kvar: u = f / kvar; return (fram + steg * kvar * (.5 - u), 0, 0, hal_upp * float(trappa(.55, 1.05, u)) - 6 * float(1 - trappa(0, .3, u)), 0.)
    u = (f - kvar) / (1 - kvar); e = float(trappa(0, 1, u)) * .75 + u * .25; b = np.sin(np.pi * u); return (fram + steg * kvar * (-.5 + e), 0, lyft * b ** .9 * (1 - .25 * u), hal_upp * (1 - float(trappa(.0, .75, u))) + 14 * b - 6 * float(trappa(.75, 1, u)), ta_upp * np.sin(np.pi * min(1, u * 1.15)) - 14 * float(trappa(.7, 1., u)) * (1 - float(trappa(.94, 1., u))))


def hud_(P, W, M):
    """punkterna P med vikterna W i ställningen M"""
    ut = np.zeros_like(P)
    for i in range(W.shape[1]):
        j = np.flatnonzero(W[:, i] > 1e-4)
        if len(j): ut[j] += W[j, i, None] * (P[j] @ M[i, :3, :3].T + M[i, :3, 3])
    return ut
