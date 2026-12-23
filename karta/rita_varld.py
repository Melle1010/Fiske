# Ritar kartan till en av de andra världarna (Norden ritas av rita_karta.py). Kör:
#   python3 karta/rita_varld.py nordamerika            alla fem bilderna och en översikt
#   python3 karta/rita_varld.py nordamerika --prova    bara översikten, med mått på områden och passager (ändrar inget i spelet)
#
# Formen på varje värld står i karta/varldar/<id>.py. Här finns verktygen de använder. Områdenas ordning och vattnets färg (nyans) läses ur
# prototyp/varldar/<id>/karta.js, så att de bara står på ett ställe. Vad kanalerna i bilderna betyder står i karta/LASMIG.md.
#
# Allt räknas i karta.png:s upplösning (1 px = 20 världsenheter). Alla mått som skickas in är i TUSENTAL världsenheter: (14.5, 11.2) är x 14500, y 11200.
# Vattnet är ett fält F: ungefär hur långt det är till stranden, plus i vattnet och minus på land. Sjöar, floder och hav läggs ihop i fältet, öar tas bort
# ur det, och bruset som läggs på flyttar strandlinjen så att den får uddar och vikar. Kartan är vatten där F > 0.
import heapq, importlib.util, json, math, os, random, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
VE = 20                       # världsenheter per bildpunkt
KANT, BARR = 150, 800         # båtens avstånd till land, och bojarna runt hela kartan (bat.js)
VISA = "/mnt/project-files/varldar/bygge/kartor"


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def hexf(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)


def varldsdata(id):
    """Områdena, startplatsen och bryggorna ur prototyp/varldar/<id>/karta.js."""
    js = "const d={};global.VARLD={lagg:(i,x)=>Object.assign(d,x)};require(process.argv[1]);console.log(JSON.stringify(d))"
    return json.loads(subprocess.check_output(["node", "-e", js, os.path.abspath(os.path.join(ROT, "prototyp", "varldar", id, "karta.js"))]))


class Varld:
    def __init__(s, id, bredd, hojd, fro):
        s.id, s.data = id, varldsdata(id)
        s.OMR = [o["id"] for o in s.data["omraden"]]
        s.BRED, s.HOJD, s.W, s.H, s.fro = bredd, hojd, bredd // VE, hojd // VE, fro
        s.yy, s.xx = np.mgrid[0:s.H, 0:s.W].astype(np.float32)
        s.xx, s.yy = (s.xx + .5) * VE, (s.yy + .5) * VE          # världsenheter
        s.F = np.full((s.H, s.W), -4000, np.float32)
        s.snitt = {}                     # områdets id -> passagen dit
        # inga öar där båten startar och där skeppen ligger: (x, y, radie) i tusental
        s.fritt = [(s.data["start"]["x"] / 1000, s.data["start"]["y"] / 1000, .7)] + [(b["x"] / 1000 + math.cos(b["v"]) * .75, b["y"] / 1000 + math.sin(b["v"]) * .75, 1.15) for b in s.data["bryggor"]]
        s.fel, s.namnplats = [], {}      # namnplats: var namnet ska stå i översikten, om det inte blir bra av sig självt

    # ---------------- former: fält med ungefärligt avstånd till kanten, plus innanför ----------------
    def brus(s, skala, fro, oktaver=4, fint=.5):
        """Mjukt brus, ungefär -1..1. skala = de största bulornas storlek i världsenheter. fint = hur starkt varje finare lager är mot det förra."""
        g, acc, amp, tot = np.random.default_rng(s.fro * 1000 + fro), 0, 1.0, 0.0
        for o in range(oktaver):
            n = skala / 2 ** o / VE
            gw, gh = int(s.W / n) + 4, int(s.H / n) + 4
            b = Image.fromarray(g.random((gh, gw)).astype(np.float32))
            acc = acc + np.asarray(b.resize((s.W, s.H), Image.BICUBIC, box=(1, 1, 1 + s.W / n, 1 + s.H / n)), np.float32) * amp
            tot += amp
            amp *= fint
        return (acc / tot - .5) * 3.2

    def ellips(s, cx, cy, rx, ry, v=0):
        cx, cy, rx, ry = cx * 1000, cy * 1000, rx * 1000, ry * 1000
        c, q = math.cos(v), math.sin(v)
        dx, dy = s.xx - cx, s.yy - cy
        u, w = dx * c + dy * q, -dx * q + dy * c
        k0 = np.sqrt((u / rx) ** 2 + (w / ry) ** 2)
        k1 = np.sqrt((u / rx ** 2) ** 2 + (w / ry ** 2) ** 2) + 1e-9
        return np.where(k0 < .02, min(rx, ry), k0 * (1 - k0) / k1).astype(np.float32)

    def linje(s, pts, slinga=(0, 1), fro=0):
        """En mjuk kurva genom punkterna, tät som bildpunkterna: [x, y, del] där del är 0 vid första punkten, 1 vid andra och så vidare.
        slinga = (hur långt åt sidorna, hur långa bågar) i tusental, så att en flod inte går rakt."""
        P = [(x * 1000, y * 1000) for x, y in pts]
        P = [(2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1])] + P + [(2 * P[-1][0] - P[-2][0], 2 * P[-1][1] - P[-2][1])]
        ut = []
        for i in range(1, len(P) - 2):
            a, b, c, d = (np.array(P[k], float) for k in (i - 1, i, i + 1, i + 2))
            n = max(4, int(np.hypot(*(c - b)) / 12))
            t = np.arange(n)[:, None] / n
            q = .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3)
            ut.append(np.hstack([q, i - 1 + t]))
        ut.append(np.array([[*P[-2], len(P) - 3]]))
        L = np.vstack(ut)
        if slinga[0]:
            r = random.Random(s.fro * 77 + fro)
            d = np.gradient(L[:, :2], axis=0)
            d /= np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-9
            m = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(L[:, :2], axis=0).T))])
            vagor = [(1, r.uniform(0, 6.3)), (1.7, r.uniform(0, 6.3)), (.6, r.uniform(0, 6.3))]
            g = sum(math.sqrt(1 / k) * np.sin(m * 6.283 / slinga[1] / 1000 * k + f) for k, f in vagor) / 1.8 * slinga[0] * 1000
            g *= np.clip(np.minimum(m, m[-1] - m) / (slinga[1] * 350), 0, 1)      # rakt i ändarna, så att floden träffar det den ska
            L[:, 0] += -d[:, 1] * g
            L[:, 1] += d[:, 0] * g
        return L

    def flod(s, pts, bredd, slinga=(0, 1), fro=0, varierar=0):
        """En flod längs punkterna. bredd = ett tal, eller ett för varje punkt (tusental). varierar = så mycket bredden växlar (0..1)."""
        return s.floder([(pts, bredd, slinga, fro, varierar)])

    def floder(s, lista):
        """Många floder (eller rev) i samma fält, snabbare än en i taget. lista = [(pts, bredd, slinga, fro, varierar), ...] som i flod."""
        R = 2                                          # i halva upplösningen, det räcker
        gh, gw = s.H // R, s.W // R
        prick, vid = np.ones((gh, gw), bool), np.zeros((gh, gw), np.float32)
        for pts, bredd, slinga, fro, varierar in lista:
            L = s.linje(pts, slinga, fro)
            b = np.full(len(pts), bredd, float) if np.isscalar(bredd) else np.array(bredd, float)
            w = np.interp(L[:, 2], np.arange(len(pts)), b) * 500
            if varierar:
                m = np.linspace(0, 1, len(L)) * np.hypot(*np.diff(L[:, :2], axis=0).T).sum()
                r = random.Random(s.fro * 91 + fro)
                w *= 1 + varierar * (np.sin(m / 610 + r.uniform(0, 6)) * .5 + np.sin(m / 1370 + r.uniform(0, 6)) * .5)
            ix, iy = (L[:, 0] / VE / R).astype(int), (L[:, 1] / VE / R).astype(int)
            ok = (ix >= 0) & (iy >= 0) & (ix < gw) & (iy < gh)
            prick[iy[ok], ix[ok]] = False
            vid[iy[ok], ix[ok]] = w[ok]
        d, idx = ndimage.distance_transform_edt(prick, return_indices=True)
        f = (ndimage.gaussian_filter(vid[idx[0], idx[1]], 3) - d * VE * R).astype(np.float32)
        return np.asarray(Image.fromarray(f).resize((s.W, s.H), Image.BILINEAR), np.float32)

    def yta(s, pts, mjuk=True):
        """En yta med kanten genom punkterna (tusental), mjuk kurva eller raka streck."""
        p = [tuple(q[:2] / VE) for q in s.linje(list(pts) + [pts[0]])[::4]] if mjuk else [(x * 1000 / VE, y * 1000 / VE) for x, y in pts]
        im = Image.new("L", (s.W, s.H))
        ImageDraw.Draw(im).polygon(p, fill=255)
        return s.avst(np.asarray(im) > 127)

    @staticmethod
    def avst(m):
        """Avstånd till kanten av en mask i världsenheter, plus innanför. Kartans egen kant räknas inte."""
        a = ndimage.distance_transform_edt(m) if m.any() and not m.all() else np.where(m, 1e4, 0)
        b = ndimage.distance_transform_edt(~m) if m.any() and not m.all() else np.where(m, 0, 1e4)
        return ((np.where(m, a - .5, .5 - b)) * VE).astype(np.float32)

    @staticmethod
    def ihop(a, b, k=350):
        """Lägger ihop två fält. k = hur mjukt de går ihop (som där en å rinner ut i en sjö)."""
        h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
        return a + (b - a) * h + k * h * (1 - h)

    def vatten(s, f, ojamn=0, skala=1800, fro=0, k=350, oktaver=6, fint=.62):
        """Lägger till vatten. ojamn = så långt bruset flyttar stranden (världsenheter)."""
        if ojamn:
            f = f + s.brus(skala, 100 + fro, oktaver, fint) * ojamn
        s.F = s.ihop(s.F, f, k)

    def land(s, f, ojamn=0, skala=900, fro=0, oktaver=5, fint=.62):
        if ojamn:
            f = f + s.brus(skala, 200 + fro, oktaver, fint) * ojamn
        s.F = np.minimum(s.F, -f)

    # ---------------- öar ----------------
    def o(s, x, y, rx, ry=None, v=0, fro=0, ojamn=.4):
        """En ö. Ger tillbaka rutan runt ön och öns fält, så att den kan få berg eller skog."""
        ry = ry or rx * .8
        R = max(rx, ry) * 1.8
        X, Y, R = x * 1000, y * 1000, R * 1000
        x0, x1 = max(0, int((X - R) / VE)), min(s.W, int((X + R) / VE) + 1)
        y0, y1 = max(0, int((Y - R) / VE)), min(s.H, int((Y + R) / VE) + 1)
        if x1 <= x0 or y1 <= y0:
            return None
        if not hasattr(s, "obrus"):
            s.obrus = s.brus(420, 501, 4, .6)
        ruta = (slice(y0, y1), slice(x0, x1))
        dx, dy = s.xx[ruta] - X, s.yy[ruta] - Y
        c, q = math.cos(v), math.sin(v)
        u, w = (dx * c + dy * q) / rx / 1000, (-dx * q + dy * c) / ry / 1000
        th, d, r = np.arctan2(w, u), np.sqrt(u * u + w * w), random.Random(s.fro * 7919 + fro + int(X) * 3 + int(Y) * 7)
        k = 1 + s.obrus[ruta] * ojamn
        for n in range(2, 5):
            k = k + r.uniform(-ojamn, ojamn) * .55 * np.cos(n * th + r.uniform(0, 6.28)) / (n / 2)
        f = (k - d) * min(rx, ry) * 1000
        s.F[ruta] = np.minimum(s.F[ruta], -f)
        return ruta, f

    def sprid(s, var, antal, r, mellan=.42, tillland=.36, fro=0, platt=(.45, 1), forsok=60, ojamn=.4, berg=None, rikt=None, klungor=0, intill=.3):
        """Strör ut öar där var är sant. r = (minst, störst) radie i tusental, mellan = fritt vatten mellan öarna, tillland = fritt vatten till stranden,
        rikt = åt vilket håll de är avlånga (annars hur som helst), eller "langs": längs floden. klungor 0..1 = samlade på några ställen i stället för jämnt. intill = så stor del som får
        ligga tätt intill stranden, där båten ändå inte åker emellan. Alltid så att båten kommer runt dem."""
        g = np.random.default_rng(s.fro * 31 + fro)
        ys, xs = np.nonzero(var & (s.F > 0))
        if not len(xs):
            return []
        D, klara = s.avst(s.F > 0), []
        gy, gx = np.gradient(ndimage.gaussian_filter(D, 4))
        tat = s.brus(1900, 600 + fro, 2) if klungor else None
        if rikt == "langs":                             # åt vilket håll stränderna runt om går
            Jxx, Jyy, Jxy = (ndimage.gaussian_filter(q, 22) for q in (gx * gx, gy * gy, gx * gy))
            langs = .5 * np.arctan2(2 * Jxy, Jxx - Jyy) + math.pi / 2
        for _ in range(antal * forsok):
            if len(klara) >= antal:
                break
            i = g.integers(len(xs))
            iy, ix = ys[i], xs[i]
            x, y, d = xs[i] * VE / 1000, ys[i] * VE / 1000, D[iy, ix] / 1000
            if klungor and tat[iy, ix] < .3 * klungor - (1 - klungor) + g.normal() * .12:
                continue
            rad = r[0] + (r[1] - r[0]) * g.random() ** 2.2
            if any(math.hypot(x - a, y - b) < rad + c + mellan for a, b, c in klara) or any(math.hypot(x - a, y - b) < rad + c for a, b, c in s.fritt):
                continue
            if d < rad + tillland:                          # för nära land, om den inte ligger tätt intill och det är öppet vatten utanför
                if d > rad + .06 or g.random() > intill:
                    continue
                n = math.hypot(gx[iy, ix], gy[iy, ix]) + 1e-9
                ut = (rad + max(mellan, tillland) + .25) * 1000 / VE
                jy, jx = int(iy + gy[iy, ix] / n * ut), int(ix + gx[iy, ix] / n * ut)
                if not (0 <= jy < s.H and 0 <= jx < s.W) or D[jy, jx] < 420 or D[jy, jx] / 1000 < d + rad * .6 + .3:
                    continue
            klara.append((x, y, rad))
        for x, y, rad in klara:
            q = s.o(x, y, rad, rad * g.uniform(*platt), g.uniform(0, 3.14) if rikt is None else (langs[int(y * 1000 / VE), int(x * 1000 / VE)] if rikt == "langs" else rikt) + g.normal() * (.12 if rikt == "langs" else .22), int(g.integers(1 << 20)), ojamn)
            if berg is not None and q:
                berg[q[0]] = np.maximum(berg[q[0]], (q[1] > -60) * 1.0)
        return klara

    # ---------------- områdena ----------------
    def passage(s, id, x, y, v, langst=2.6):
        """Bommen till området id: ett streck genom (x, y) i vinkeln v (radianer), från land till land."""
        s.snitt[id] = dict(typ="bom", mitt=(x, y), v=v, langst=langst)

    def bojar(s, id, pts, mitt=None, ojamn=0):
        """Bojlinjen till området id: en kurva över öppet vatten, från land till land (eller kartans kant). mitt = passagen."""
        s.snitt[id] = dict(typ="boj", pts=pts, mitt=mitt, ojamn=ojamn)

    def dela(s, fron):
        """Delar vattnet i områden. fron = { id: (x, y) } en punkt i varje. Gränserna är bommarna och bojlinjerna, så ett område som går att nå en annan
        väg hänger ihop med något annat och ger ett fel här. Vatten som båten inte når blir land. Där öarna ligger så tätt att båten inte kommer fram till
        en del av ett område öppnas en farled mellan dem."""
        for _ in range(5):
            s.fel = []
            s._dela(fron)
            if s.fel or not s._farleder():
                break

    def _farleder(s):
        """Öppnar smala ställen (i fältet F) så att båten når allt vatten i varje område. Ger hur många ställen det blev."""
        R, bred, antal, punkter = 2, KANT + 45, 0, np.ones((s.H, s.W), bool)
        for i in range(1, len(s.OMR) + 1):
            mitt = (s.omr == i) & s.vatten_
            ys, xs = np.nonzero(mitt)
            if not len(ys):
                continue
            y0, y1, x0, x1 = max(0, ys.min() - 20), min(s.H, ys.max() + 20), max(0, xs.min() - 20), min(s.W, xs.max() + 20)
            q = (slice(y0, y1), slice(x0, x1))
            D, andra = s.D[q], (s.omr[q] != i) & s.vatten_[q]
            lab, n = ndimage.label((s.omr[q] == i) & (D >= KANT + 15))
            if n < 2:
                continue
            nrs = np.arange(1, n + 1)
            stor, djup = ndimage.sum(lab > 0, lab, nrs), ndimage.maximum(D, lab, nrs)
            hem = int(np.argmax(stor)) + 1
            olasta = [k for k in nrs if k != hem and (stor[k - 1] > 260 or djup[k - 1] > 230)]
            if not olasta:
                continue
            # billigaste vägen från det stora vattnet: hellre genom smala sund än över öar, och aldrig nära ett annat område
            forbjudet = ((s.omr[q] != i) | (ndimage.distance_transform_edt(~andra) * VE < 260 if andra.any() else False))[::R, ::R]
            d, dst = D[::R, ::R], s.Dstor[q][::R, ::R]
            kost = np.where(d >= KANT + 15, .15, np.where(d > 0, 1 + (KANT - d) / 90, 5 - d / 40)) + np.where((dst < 40), 12, 0)
            h, w = d.shape
            avst, fran, ko = np.full(h * w, 1e18), np.full(h * w, -1, np.int64), []
            kl, fl, lb = kost.ravel(), forbjudet.ravel(), lab[::R, ::R].ravel()
            for a in np.nonzero(lb == hem)[0]:
                avst[a] = 0
            kant = np.nonzero((lb == hem) & (ndimage.minimum_filter((lab[::R, ::R] == hem).astype(np.uint8), 3).ravel() == 0))[0]
            ko = [(0.0, int(a)) for a in kant]
            kvar = set(olasta)
            traff = {}
            while ko and kvar:
                a, c = heapq.heappop(ko)
                if a > avst[c]:
                    continue
                if lb[c] in kvar:
                    kvar.discard(lb[c])
                    traff[lb[c]] = c
                y, x = divmod(c, w)
                for dy, dx, l in ((0, 1, 1), (0, -1, 1), (1, 0, 1), (-1, 0, 1), (1, 1, 1.42), (1, -1, 1.42), (-1, 1, 1.42), (-1, -1, 1.42)):
                    if 0 <= y + dy < h and 0 <= x + dx < w:
                        e = c + dy * w + dx
                        if not fl[e] and a + kl[e] * l < avst[e]:
                            avst[e], fran[e] = a + kl[e] * l, c
                            heapq.heappush(ko, (avst[e], e))
            for c in traff.values():
                antal += 1
                while c >= 0:
                    y, x = divmod(int(c), w)
                    if d[y, x] < bred:
                        punkter[y0 + y * R, x0 + x * R] = False
                    c = fran[c]
        if antal:
            print(f"öppnade {antal} farleder")
            s.F = np.maximum(s.F, (bred + 25 + s.brus(500, 777, 3) * 18 - ndimage.distance_transform_edt(punkter) * VE).astype(np.float32))
        return antal

    def _dela(s, fron):
        vatten = ndimage.gaussian_filter((s.F > 0).astype(np.float32), 1.1) > .5
        d0, nr = ndimage.distance_transform_edt(vatten), 600 // VE

        def nara(p):                                   # det bredaste vattnet intill punkten
            x, y = int(p[0] * 1000 / VE), int(p[1] * 1000 / VE)
            ruta = d0[max(0, y - nr):y + nr, max(0, x - nr):x + nr]
            j, i = np.unravel_index(np.argmax(ruta), ruta.shape)
            return i + max(0, x - nr), j + max(0, y - nr)
        spar = np.zeros((s.H, s.W), bool)
        for id, q in s.snitt.items():
            im = Image.new("L", (s.W, s.H))
            d = ImageDraw.Draw(im)
            if q["typ"] == "bom":
                X, Y = q["mitt"][0] * 1000, q["mitt"][1] * 1000
                c, si, andar = math.cos(q["v"]), math.sin(q["v"]), []
                for r in (-1, 1):
                    t = 0
                    while t < q["langst"] * 1000 and s._vid(vatten, X + c * t * r, Y + si * t * r):
                        t += VE
                    if t >= q["langst"] * 1000:
                        s.fel.append(f"bommen till {id} når inte land")
                    andar.append((X + c * (t + 40) * r, Y + si * (t + 40) * r))
                q["andar"], q["bredd"] = andar, math.dist(*andar) - 80
                d.line([(a / VE, b / VE) for a, b in andar], fill=255, width=3)
            else:
                L = s.linje(q["pts"], (q["ojamn"], 3.1) if q["ojamn"] else (0, 1), sum(map(ord, id)))
                d.line([tuple(p[:2] / VE) for p in L[::3]] + [tuple(L[-1][:2] / VE)], fill=255, width=3)
            spar |= np.asarray(im) > 127
        # delarna, efter att vatten som båten inte når har fyllts igen
        fri = ndimage.distance_transform_edt(vatten) * VE >= KANT
        lab, _ = ndimage.label(fri)
        x, y = nara(fron[s.OMR[0]])
        hem = lab[y, x]
        assert hem, "startpunkten ligger inte i vattnet"
        nar = ndimage.distance_transform_edt(lab != hem) * VE <= KANT + 60
        vl, n = ndimage.label(vatten)
        kvar = np.zeros(n + 1, bool)
        kvar[np.unique(vl[nar & vatten])] = True
        kvar[0] = False
        s.vatten_ = kvar[vl]
        delar, n = ndimage.label(s.vatten_ & ~spar)
        s.omr = np.zeros((s.H, s.W), np.uint8)
        tagna = {}
        for i, id in enumerate(s.OMR):
            if id not in fron:
                continue
            x, y = nara(fron[id])
            k = delar[y, x]
            if not k:
                s.fel.append(f"{id}: punkten {fron[id]} ligger inte i vatten som går att nå")
                continue
            if k in tagna:
                s.fel.append(f"{id} hänger ihop med {tagna[k]} utan bom mellan dem")
                continue
            tagna[k] = id
            s.omr[delar == k] = i + 1
        for id in s.OMR:
            if id not in fron:
                s.fel.append(f"{id} saknas")
        # små bitar vatten vid bommarna, och allt land, får närmaste område
        idx = ndimage.distance_transform_edt(s.omr == 0, return_distances=False, return_indices=True)
        s.omr = s.omr[idx[0], idx[1]]
        s.D = s.avst(s.vatten_)                                    # avståndet till stranden, som strand() i spelet
        # avståndet till det stora landet: små öar reser sig brant ur djupet och ska inte göra stora ringar av grunt vatten runt sig
        ll, n = ndimage.label(~s.vatten_)
        yta = np.bincount(ll.ravel()) * VE * VE / 1e6
        s.Dstor = s.avst(~((yta > 1.2) & (np.arange(n + 1) > 0))[ll])
        for id, q in s.snitt.items():
            s._matt(id, q)

    def _vid(s, m, x, y):
        i, j = int(y / VE), int(x / VE)
        return 0 <= i < s.H and 0 <= j < s.W and m[i, j]

    def _matt(s, id, q):
        """Hur brett det fria vattnet är i en passage, och att gränsen bara går dit den ska."""
        nr, fran = s.OMR.index(id) + 1, next(o["lasUpp"]["fran"] for o in s.data["omraden"] if o["id"] == id)
        fnr = s.OMR.index(fran) + 1
        a, v = s.omr, s.vatten_
        granne = np.zeros_like(v)
        for ax in (0, 1):
            f, b = np.roll(a, 1, ax), np.roll(v, 1, ax)
            k = v & b & (((a == nr) & (f == fnr)) | ((a == fnr) & (f == nr)))
            granne |= k
        granne[0], granne[:, 0] = False, False                     # np.roll går runt kanten
        n = ndimage.label(ndimage.binary_dilation(granne, iterations=3))[1]
        q["fri"] = float(s.D[granne].max() * 2) if granne.any() else 0
        q["bitar"] = n

    def lackor(s):
        """Gränser över vatten mellan två områden där det inte ena låses upp från det andra."""
        ratt = {(s.OMR.index(o["lasUpp"]["fran"]) + 1, o["nr"]) for o in s.data["omraden"] if o.get("lasUpp")}
        ut = {}
        for dy, dx in ((0, 1), (1, 0)):
            a, b = s.omr[:s.H - dy, :s.W - dx], s.omr[dy:, dx:]
            va, vb = s.vatten_[:s.H - dy, :s.W - dx], s.vatten_[dy:, dx:]
            for y, x in np.argwhere((a != b) & va & vb):
                par = tuple(sorted((int(a[y, x]), int(b[y, x]))))
                if par not in ratt:
                    ut.setdefault(par, (int(x * VE), int(y * VE)))
        return ut

    def per(s, tabell, standard=0, mjuk=220):
        """Ett tal för varje område ({ id: tal }) som ett fält, med mjuka övergångar vid gränserna."""
        t = np.array([0] + [tabell.get(o, standard) for o in s.OMR], np.float32)[s.omr]
        return s.mjuk(t, mjuk) if mjuk else t

    def mjuk(s, f, r, ned=4):
        """Suddar ut. r i världsenheter."""
        if r / VE < ned * 1.5:
            return ndimage.gaussian_filter(f.astype(np.float32), r / VE)
        sm = np.asarray(Image.fromarray(f.astype(np.float32)).resize((s.W // ned, s.H // ned), Image.BOX))
        sm = ndimage.gaussian_filter(sm, r / VE / ned, mode="nearest")
        return np.asarray(Image.fromarray(sm).resize((s.W, s.H), Image.BILINEAR), np.float32)

    # ---------------- djup, vass och färg ----------------
    def djup(s, maxdjup, skala, oro=.5, fro=31):
        """maxdjup 0..1 och skala (hur långt ut det blir djupt, världsenheter) för varje område. oro = hur mycket det växlar."""
        k = s.per(skala, 800)
        d = s.per(maxdjup) * (1 - np.exp(-np.maximum(s.Dstor, 0) / k)) * (1 - np.exp(-np.maximum(s.D, 0) / k * 3.2))
        return d * (1 - oro / 2 + oro * (.5 + .31 * s.brus(1300, fro, 3)))

    def flack(s, x, y, rx, ry=None, v=0, fro=0, mjuk=160):
        """En mjuk fläck 0..1 (en grynna, en djup håla, ett sjögräsfält)."""
        r = max(rx, ry or rx)
        f = s.ellips(x, y, rx, ry or rx * .75, v) + s.brus(r * 900, 300 + fro, 3) * min(rx, ry or rx * .75) * 220
        return smoothstep(-mjuk, mjuk, f)

    def vassband(s, mangd, bredd=130, utbredd=110, skala=1000, fro=41, gles=.5):
        """Vass längs stränderna, i ruggar. mangd 0..1 för varje område."""
        band = np.clip(1.3 - np.abs(s.D - bredd) / utbredd, 0, 1)
        n = .5 + .31 * (s.brus(skala, fro, 3) * .85 + s.brus(330, fro + 1, 2) * .5)
        n -= .16 * smoothstep(250, 600, s.Dstor - s.D)                    # små öar får bara några ruggar, annars blir det en ring runt varje
        return band * np.clip((n - gles) * 6, 0, 1) * s.per(mangd, mjuk=60) * s.vatten_

    def nyans(s, mjuk=240):
        """Vattnets färg på djupet i varje område, ur karta.js, med mjuka övergångar. [H, W, 3] 0..1"""
        f = np.array([[0, 0, 0]] + [hexf(o["nyans"]) / 255 for o in s.data["omraden"]], np.float32)
        return np.dstack([s.mjuk(f[:, k][s.omr], mjuk) for k in range(3)])

    # ---------------- land ----------------
    def skogar(s, mangd, skala=2600, fro=51, kant=(50, 300)):
        """Skog 0..1. mangd = hur stor del av landet som är skog (ett tal eller ett fält). kant = så långt från stranden den börjar och är tät."""
        t = .5 + .34 * (s.brus(skala, fro, 3) * .75 + s.brus(520, fro + 1, 3) * .55)
        return np.clip((t - 1 + mangd) * 4 + .15, 0, 1) * smoothstep(*kant, -s.D) * (np.asarray(mangd) > .02)

    def bergen(s, hojd, fro=61, oro=.45):
        """Berg 0..1 ur ett fält som säger ungefär hur högt det är: över 0,3 syns berget, över 0,75 ligger snö. Lägre närmast stranden."""
        t = hojd * (1 + oro * (s.brus(1500, fro, 5) * .6 + s.brus(420, fro + 1, 3) * .35))
        return np.clip(t, 0, 1) * (.45 + .55 * smoothstep(80, 750, -s.D))

    def klippor(s, mangd, djup=170, fro=71):
        """Klippstrand: berghällar längs stränderna. mangd 0..1 = hur stor del av stranden (ett fält)."""
        n = .5 + .34 * s.brus(1100, fro, 3)
        return .52 * np.clip((n - 1 + mangd) * 6, 0, 1) * smoothstep(djup * 1.4, djup * .5, -s.D + s.brus(300, fro + 1, 3) * 90)

    # ---------------- bilderna ----------------
    def spara(s, skog, berg, myr, vass, djup, salt, nyans):
        ut = os.path.join(ROT, "prototyp", "img", "varldar", s.id)
        os.makedirs(ut, exist_ok=True)
        w, h = s.W // 2, s.H // 2
        steg = 6                                       # så många olika värden hoppas över i kanalerna: mindre filer, och ingen ser det

        def ned(f, q=steg):
            a = np.asarray(Image.fromarray(np.clip(f, 0, 1).astype(np.float32)).resize((w, h), Image.BOX)) * 255
            return np.clip(np.round(a / q) * q, 0, 255).astype(np.uint8)
        Image.fromarray((s.vatten_ * 255).astype(np.uint8)).convert("1").save(os.path.join(ut, "karta.png"), optimize=True)
        for namn, kan in [("terrang", (skog, berg, myr)), ("vatten", (vass, djup * s.vatten_, salt))]:
            Image.fromarray(np.dstack([ned(k) for k in kan])).save(os.path.join(ut, namn + ".png"), optimize=True)
        Image.fromarray(np.dstack([ned(nyans[..., k], 2) for k in range(3)])).save(os.path.join(ut, "nyans.png"), optimize=True)
        # området läses i mitten av rutan. En ruta som är halv vatten får vattnets område
        o = s.omr[1::2, 1::2][:h, :w]
        Image.fromarray((o * 15).astype(np.uint8)).save(os.path.join(ut, "omraden.png"), optimize=True)
        storlek = {f: os.path.getsize(os.path.join(ut, f + ".png")) for f in ("karta", "terrang", "vatten", "nyans", "omraden")}
        print("filer:", ", ".join(f"{k} {v // 1024} kB" for k, v in storlek.items()), "tillsammans", sum(storlek.values()) // 1024, "kB")

    def brygga(s, x, y, v):
        """Får bryggan och skeppet plats (resa.js)? Ger (fritt runt skeppet, fritt utanför det, minst längs bryggan, strandens läge vid (x, y))."""
        def d(a, b):
            j, i = int(np.clip(b / VE, 0, s.H - 1)), int(np.clip(a / VE, 0, s.W - 1))
            return min(s.D[j, i], a - BARR, b - BARR, s.BRED - BARR - a, s.HOJD - BARR - b)
        c, q = math.cos(v), math.sin(v)
        ut = lambda a, e: (x + c * a - q * e, y + q * a + c * e)
        return (min(d(*ut(a, e)) for a in (440, 605, 770) for e in range(-625, 626, 125)), min(d(*ut(1150, e)) for e in (-500, 0, 500)),
                min(d(*ut(a, 0)) for a in range(100, 431, 30)), s.D[int(y / VE), int(x / VE)])

    def hitta_brygga(s, x, y, r=1800):
        """Letar upp det bästa stället för en brygga nära (x, y): [x, y, v]."""
        bast, g = None, ndimage.gaussian_filter(s.D, 6)
        gy, gx = np.gradient(g)
        for j, i in np.argwhere((np.abs(s.D) < 12) & (np.hypot(s.xx - x, s.yy - y) < r))[::3]:
            v = math.atan2(gy[j, i], gx[j, i])
            for dv in (-.3, 0, .3):
                m = s.brygga(s.xx[j, i], s.yy[j, i], v + dv)
                b = min(m[0], 420) + min(m[1], 700) * .6 + min(m[2], 60) - math.hypot(s.xx[j, i] - x, s.yy[j, i] - y) * .12
                if not bast or b > bast[0]:
                    bast = (b, int(s.xx[j, i]), int(s.yy[j, i]), round(v + dv, 2), [int(k) for k in m])
        return bast

    def rapport(s):
        for o in s.data["omraden"]:
            m = (s.omr == o["nr"]) & s.vatten_
            q = s.snitt.get(o["id"])
            print(f"{o['nr']:2} {o['id']:16} {m.sum() * VE * VE / 1e6:7.1f} M  bredast {s.D[m].max() * 2 if m.any() else 0:5.0f}" + (
                f"   {q['typ']} från {o['lasUpp']['fran']}: fritt {q['fri']:.0f}, {q['bitar']} bit" + (f", bom {q['bredd']:.0f}" if q['typ'] == 'bom' else "") if q else ""))
        for b in s.data["bryggor"]:
            m = s.brygga(b["x"], b["y"], b["v"])
            print("brygga", b["x"], b["y"], "runt skeppet %d, utanför %d, längs bryggan %d, stranden %d" % m)
            if m[0] < 90 or m[1] < 300 or m[2] < 20 or abs(m[3]) > 45:
                h = s.hitta_brygga(b["x"], b["y"])
                s.fel.append(f"bryggan vid {b['x']}, {b['y']} får inte plats. Förslag: {h and h[1:]}")
        st = s.data["start"]
        if s.D[int(st["y"] / VE), int(st["x"] / VE)] < 450 or s.omr[int(st["y"] / VE), int(st["x"] / VE)] != 1:
            s.fel.append("startplatsen är för nära land, eller i fel område")
        for (a, b), p in s.lackor().items():
            s.fel.append(f"gräns utan bom mellan {s.OMR[a - 1]} och {s.OMR[b - 1]} vid {p}")
        for f in s.fel:
            print("FEL:", f)
        return not s.fel

    # ---------------- översikten som Melvin tittar på ----------------
    def oversikt(s, pal, skog, berg, myr, vass, djup, nyans, fil, bredd=1840, namn=True, extra=None):
        mix = lambda a, b, t: a + (b - a) * np.clip(t, 0, 1)[..., None]
        P = {k: np.broadcast_to(hexf(v), (s.H, s.W, 3)) for k, v in pal.items() if isinstance(v, str)}
        n1, n2, n3 = (.5 + .31 * s.brus(k, 900 + i, 4) for i, k in enumerate((2600, 600, 160)))
        dl = np.maximum(-s.D, 0)
        h = n1 * 300 + n2 * 90 + np.maximum(berg - .4, 0) * 1500 * (.6 + .6 * n2) + berg * n2 * 260 + skog * n3 * 90
        gy, gx = np.gradient(ndimage.gaussian_filter(h, 1.2))
        lj = np.clip(1 + (-gx - gy) * .016, .6, 1.45)[..., None]
        L = mix(P["gras"], P["gras2"], (n1 - .35) * 2.6)
        L = mix(L, mix(P["skog"], P["skog2"], (n3 - .3) * 2), skog)
        L = mix(L, P["myr"], myr * .8)
        L = mix(L, P["berg"], smoothstep(.15, .4, berg))
        if "sno" in pal:
            L = mix(L, P["sno"], smoothstep(.62, .82, berg + (n2 - .5) * .25))
        L = mix(L * lj, P["sand"], 1.2 - dl / pal.get("strand", 60))
        ny = nyans * 255 * 1.25
        V = mix(P["grund"], ny, np.clip(djup * 1.25, 0, 1) ** .65)
        V = mix(V, P["vass"] if "vass" in pal else hexf("#8a9a3c"), vass * .75)
        V = mix(V * (1 + (n2 - .5) * .10)[..., None], P["sand"], (1.4 - s.D / 26) * .5)
        if extra:
            L, V = extra(L, V)
        bild = np.where(s.vatten_[..., None], V, L)
        im = Image.fromarray(np.clip(bild, 0, 255).astype(np.uint8)).resize((bredd, round(bredd * s.H / s.W)), Image.LANCZOS).convert("RGBA")
        k = bredd / s.BRED * 1000
        lager = Image.new("RGBA", im.size)
        d = ImageDraw.Draw(lager)
        for id, q in s.snitt.items():                       # bommarna röda, bojlinjerna gula
            if q["typ"] == "bom":
                d.line([(a / 1000 * k, b / 1000 * k) for a, b in q["andar"]], fill=(214, 48, 40, 255), width=5)
            else:
                nr, m = s.OMR.index(id) + 1, s.vatten_
                gr = m & np.roll(m, 1, 1) & (s.omr != np.roll(s.omr, 1, 1)) & ((s.omr == nr) | (np.roll(s.omr, 1, 1) == nr))
                gr |= m & np.roll(m, 1, 0) & (s.omr != np.roll(s.omr, 1, 0)) & ((s.omr == nr) | (np.roll(s.omr, 1, 0) == nr))
                gr[0], gr[:, 0] = False, False
                fr = s.OMR.index(next(o["lasUpp"]["fran"] for o in s.data["omraden"] if o["id"] == id)) + 1
                gr &= np.isin(ndimage.minimum_filter(s.omr, 3), (nr, fr)) & np.isin(ndimage.maximum_filter(s.omr, 3), (nr, fr))
                val = []
                for y, x in np.argwhere(gr):
                    p = (x * VE / 1000, y * VE / 1000)
                    if all(math.dist(p, w) > .6 for w in val):
                        val.append(p)
                for x, y in val:
                    d.ellipse([x * k - 3.5, y * k - 3.5, x * k + 3.5, y * k + 3.5], fill=(255, 205, 40, 255), outline=(60, 40, 0, 200))
        st = s.data["start"]
        x, y = st["x"] / 1000 * k, st["y"] / 1000 * k
        d.polygon([(x, y - 11), (x + 8, y + 9), (x - 8, y + 9)], fill=(255, 255, 255, 255), outline=(20, 36, 61, 255))
        for b in s.data["bryggor"]:                         # bryggan och skeppet i rätt storlek
            X, Y, c, q = b["x"] / 1000, b["y"] / 1000, math.cos(b["v"]), math.sin(b["v"])
            d.line([(X * k, Y * k), ((X + c * .43) * k, (Y + q * .43) * k)], fill=(120, 80, 45, 255), width=4)
            mx, my = X + c * .605, Y + q * .605
            d.polygon([((mx + c * a - q * e) * k, (my + q * a + c * e) * k) for a, e in ((-.165, -.6), (.165, -.6), (.165, .6), (-.165, .6))], fill=(250, 250, 250, 255), outline=(150, 40, 40, 255))
        if namn:
            f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 21)
            for o in s.data["omraden"]:
                m = (s.omr == o["nr"]) & s.vatten_
                t = s.namnplats.get(o["id"])
                if not t:                                   # mitt i det bredaste vattnet, en bit in från kanten
                    i = np.argmax(np.where(m, np.minimum(s.D, np.minimum(np.minimum(s.xx, s.BRED - s.xx) * .5, np.minimum(s.yy, s.HOJD - s.yy))), -1))
                    t = (i % s.W * VE / 1000, i // s.W * VE / 1000)
                d.text((t[0] * k, t[1] * k), f"{o['nr']} {o['namn']}", font=f, anchor="mm", fill=(255, 255, 255, 255), stroke_width=4, stroke_fill=(16, 34, 60, 235))
        im.alpha_composite(lager)
        os.makedirs(os.path.dirname(fil), exist_ok=True)
        im.convert("RGB").save(fil, quality=88, method=6)
        print("översikt:", fil)


if __name__ == "__main__":
    id, prova = sys.argv[1], "--prova" in sys.argv
    spec = importlib.util.spec_from_file_location(id, os.path.join(ROT, "karta", "varldar", id + ".py"))
    modul = importlib.util.module_from_spec(spec)
    sys.modules["rita_varld"] = sys.modules["__main__"]
    spec.loader.exec_module(modul)
    v, L = modul.rita()
    if v.rapport() and not prova:
        v.spara(L["skog"], L["berg"], L["myr"], L["vass"], L["djup"], L["salt"], L["nyans"])
    v.oversikt(L["palett"], L["skog"], L["berg"], L["myr"], L["vass"], L["djup"], L["nyans"], f"/tmp/kart/{id}.webp" if prova else f"{VISA}/{id}.webp", extra=L.get("extra"))
    if v.fel:
        sys.exit(1)
