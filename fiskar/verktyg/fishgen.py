"""Parametrisk fiskgenerator i samma stil som den godkända abborren.
Ger en fristående SVG för en art, beskriven av en dict (se arter.py)."""
import math, random

CY = 400.0
NOSE = 1150.0


def lerp(a, b, t):
    return a + (b - a) * t


def smooth(s):
    s = min(max(s, 0.0), 1.0)
    return s * s * (3 - 2 * s)


class Fish:
    def __init__(self, p):
        self.p = p
        self.ped_x = p.get("ped_x", 330.0)
        self.L = NOSE - self.ped_x
        self.top = p["top"]          # max höjd ovanför axeln (px)
        self.bot = p["bot"]          # max djup under axeln
        self.tm = p.get("tm", 0.42)  # var kroppen är högst (0=nos, 1=stjärtspole)
        self.blunt = p.get("blunt", 0.75)  # 0.5 rund nos, 1.2 spetsig
        self.ped = p.get("ped", 34.0)      # stjärtspolens halva höjd
        self.taper = p.get("taper", 1.0)
        self.nose_off = p.get("nose_off", 0.0)  # nosens y relativt axeln (+ = nedåt)
        self.hump = p.get("hump", 0.0)          # extra puckel på ryggen
        self.rng = random.Random(p.get("seed", hash(p["id"]) & 0xFFFF))
        self.N = 260

    # ---- kroppsprofil ----
    def f(self, t, depth, which):
        tm = self.tm
        pr = min(self.ped / depth, 1.0)
        if t <= tm:
            nr = self.p.get("nose_r", 0.02)
            s = (t + nr) / (tm + nr)
            v = (1 - (1 - s) ** 2) ** self.blunt
            return v
        s = (t - tm) / (1 - tm)
        g = (1 - smooth(s)) ** self.taper
        return pr + (1 - pr) * g

    def axis(self, t):
        # nosen kan sitta högre/lägre; axeln planar ut mot tm
        s = min(t / max(self.tm, 0.05), 1.0)
        return CY + self.nose_off * (1 - s) ** 2

    def x(self, t):
        return NOSE - t * self.L

    def yt(self, t):
        h = self.top * self.f(t, self.top, "top")
        if self.hump:
            h += self.hump * math.sin(math.pi * min(max((t - 0.1) / 0.6, 0), 1)) ** 2
        return self.axis(t) - h

    def yb(self, t):
        return self.axis(t) + self.bot * self.f(t, self.bot, "bot")

    def t_of_x(self, x):
        return (NOSE - x) / self.L

    def body_path(self):
        ts = [(1 - math.cos(math.pi * i / self.N)) / 2 for i in range(self.N + 1)]
        top = [(self.x(t), self.yt(t)) for t in ts]
        bot = [(self.x(t), self.yb(t)) for t in reversed(ts)]
        yt0, yb0 = top[0][1], bot[-1][1]
        ry = (yb0 - yt0) / 2; cyc = (yt0 + yb0) / 2
        self.cap_rx = rx = ry * self.p.get("nose_cap", 0.5)
        self.cap_cy = cyc
        cap = [(NOSE + rx * math.cos(a), cyc + ry * math.sin(a)) for a in [math.pi/2 - math.pi * i / 16 for i in range(1, 16)]]
        pts = top + bot + cap
        d = "M " + " L ".join(f"{x:.1f} {y:.1f}" for x, y in pts) + " Z"
        self.bbox_pts = list(pts)
        return d


def P(pts):
    return " L ".join(f"{x:.1f} {y:.1f}" for x, y in pts)


def catmull(pts):
    d = ""
    for i in range(len(pts) - 1):
        p0 = pts[max(i - 1, 0)]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[min(i + 2, len(pts) - 1)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C {c1[0]:.1f} {c1[1]:.1f}, {c2[0]:.1f} {c2[1]:.1f}, {p2[0]:.1f} {p2[1]:.1f} "
    return d


class Builder:
    def __init__(self, p):
        self.p = p
        self.F = Fish(p)
        self.defs = []
        self.uid = 0
        self.extra_pts = []

    def nid(self, pre):
        self.uid += 1
        return f"{pre}{self.uid}"

    # ---------- fenor ----------
    def fin_heights(self, prof, n, h):
        out = []
        for i in range(n):
            u = i / (n - 1) if n > 1 else 0
            if prof == "spiny":
                v = [0.62, 0.95, 1, 0.97, 0.9, 0.82, 0.73, 0.64, 0.54, 0.43, 0.32, 0.2]
                v = v[int(u * (len(v) - 1))]
            elif prof == "tri":
                v = (1 - u) ** 0.9 * 0.82 + 0.18
                v *= min(1, 0.55 + u * 6)
            elif prof == "round":
                v = math.sin(math.pi * (0.06 + 0.88 * u)) ** 0.7
            elif prof == "long":
                v = 0.55 + 0.45 * math.sin(math.pi * u) ** 0.6
                v *= min(1, 0.3 + u * 8) * min(1, 0.35 + (1 - u) * 6)
            elif prof == "sail":
                v = (0.45 + 0.6 * u) * min(1, (1 - u) * 5 + 0.15)
            elif prof == "rear":
                v = (0.35 + 0.65 * math.sin(math.pi * (0.15 + 0.8 * u)) ** 0.8) * min(1, (1 - u) * 4 + 0.3)
            else:
                v = 1
            out.append(h * v)
        return out

    def fin(self, spec, side):
        F = self.F
        t0, t1 = spec["t"]
        n = spec.get("n", 10)
        h = spec["h"]
        prof = spec.get("prof", "round")
        lean = spec.get("lean", 0.35)
        ts = [lerp(t0, t1, i / (n - 1)) for i in range(n)] if n > 1 else [t0]
        sgn = -1 if side == "back" else 1
        inset = spec.get("inset", 6)
        bases = [(F.x(t), (F.yt(t) + inset) if side == "back" else (F.yb(t) - inset)) for t in ts]
        hs = self.fin_heights(prof, n, h)
        tips = []
        for (bx, by), hh in zip(bases, hs):
            tips.append((bx - lean * hh - 4, by + sgn * hh))
        self.extra_pts += tips
        col = spec.get("col", ("#6f7334", "#b8a768"))
        op = spec.get("op", (0.9, 0.5))
        gid = self.nid("fg")
        ys = [y for _, y in bases + tips]
        y_base, y_tip = (max(ys), min(ys)) if side == "back" else (min(ys), max(ys))
        self.defs.append(
            f'<linearGradient id="{gid}" x1="0" y1="{y_base:.0f}" x2="0" y2="{y_tip:.0f}" gradientUnits="userSpaceOnUse">'
            f'<stop offset="0" stop-color="{col[0]}" stop-opacity="{op[0]}"/>'
            f'<stop offset="1" stop-color="{col[1]}" stop-opacity="{op[1]}"/></linearGradient>')
        if prof == "spiny" or spec.get("scallop"):
            sc = spec.get("scallop", 0.3)
            d = f"M {bases[0][0]:.1f} {bases[0][1]:.1f} L {tips[0][0]:.1f} {tips[0][1]:.1f} "
            for i in range(1, n):
                a, b = tips[i - 1], tips[i]
                ba, bb = bases[i - 1], bases[i]
                mx = (a[0] + b[0]) / 2 * (1 - sc) + (ba[0] + bb[0]) / 2 * sc
                my = (a[1] + b[1]) / 2 * (1 - sc) + (ba[1] + bb[1]) / 2 * sc
                d += f"Q {mx:.1f} {my:.1f} {b[0]:.1f} {b[1]:.1f} "
        elif prof == "spines":
            # fristående taggar (storspigg)
            d = ""
            for (bx, by), (tx, ty) in zip(bases, tips):
                d += f"M {bx+7:.1f} {by:.1f} L {tx:.1f} {ty:.1f} L {bx-7:.1f} {by:.1f} Z "
        else:
            d = f"M {bases[0][0]:.1f} {bases[0][1]:.1f} L {tips[0][0]:.1f} {tips[0][1]:.1f} " + catmull(tips)
        if prof != "spines":
            d += "L " + P(list(reversed(bases))) + " Z"
        rays = "" if spec.get("norays") else "".join(
            f'<path d="M {b[0]:.1f} {b[1]:.1f} Q {(b[0]+t[0])/2+3:.1f} {(b[1]+t[1])/2:.1f} {t[0]*0.97+b[0]*0.03:.1f} {t[1]*0.97+b[1]*0.03:.1f}"/>'
            for b, t in zip(bases, tips))
        raycol = spec.get("ray", "rgba(40,30,10,0.45)")
        cid = self.nid("fc")
        self.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
        s = f'<path d="{d}" fill="url(#{gid})"/>'
        s += self.fin_decor(spec, cid, bases, tips)
        s += f'<g stroke="{raycol}" stroke-width="{spec.get("rw", 2.0)}" fill="none" stroke-linecap="round">{rays}</g>'
        if spec.get("lead"):
            b, t = bases[0], tips[0]
            s += f'<path d="M {b[0]:.1f} {b[1]:.1f} L {t[0]:.1f} {t[1]:.1f}" stroke="{spec["lead"]}" stroke-width="7" stroke-linecap="round" opacity="0.9"/>'
        s += f'<path d="{d}" fill="none" stroke="rgba(30,25,10,0.18)" stroke-width="1.4"/>'
        return s

    def fin_decor(self, spec, cid, bases, tips):
        s = ""
        if spec.get("spots"):
            col, cnt, r = spec["spots"]
            dots = ""
            for _ in range(cnt):
                i = self.F.rng.randrange(len(bases))
                u = self.F.rng.uniform(0.15, 0.85)
                x = lerp(bases[i][0], tips[i][0], u) + self.F.rng.uniform(-8, 8)
                y = lerp(bases[i][1], tips[i][1], u)
                dots += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*self.F.rng.uniform(0.7,1.2):.1f}"/>'
            s += f'<g clip-path="url(#{cid})" fill="{col}" opacity="0.75">{dots}</g>'
        if spec.get("blotch"):
            u0, col = spec["blotch"]
            i = int(u0 * (len(bases) - 1))
            x = lerp(bases[i][0], tips[i][0], 0.45); y = lerp(bases[i][1], tips[i][1], 0.45)
            s += f'<g clip-path="url(#{cid})"><ellipse cx="{x:.1f}" cy="{y:.1f}" rx="36" ry="22" fill="{col}" filter="url(#b4)"/></g>'
        if spec.get("edge"):
            # mörk eller färgad kant längs fenans ytterkant
            col = spec["edge"]
            d = "M " + P(tips)
            s += f'<g clip-path="url(#{cid})"><path d="{d}" fill="none" stroke="{col}" stroke-width="16" opacity="0.75" filter="url(#b4)"/></g>'
        return s

    def tail(self):
        F = self.F
        tp = self.p.get("tail", {})
        typ = tp.get("type", "forked")
        tl = tp.get("len", 170)
        th = tp.get("h", 170)
        fork = tp.get("fork", 0.5)
        px = F.ped_x
        ya = F.yt(1.0); yb = F.yb(1.0)
        cy = (ya + yb) / 2
        ex = px - tl
        up = (ex, cy - th); lo = (ex, cy + th)
        if typ == "forked":
            notch = (ex + tl * fork * 0.75, cy)
            d = (f"M {px+15:.1f} {ya+2:.1f} C {px-tl*0.3:.1f} {ya-th*0.25:.1f}, {ex+tl*0.25:.1f} {up[1]+th*0.15:.1f}, {up[0]+6:.1f} {up[1]:.1f} "
                 f"C {up[0]-8:.1f} {up[1]-4:.1f}, {up[0]-10:.1f} {up[1]+14:.1f}, {up[0]-2:.1f} {up[1]+22:.1f} "
                 f"C {ex+tl*fork*0.35:.1f} {cy-th*0.45:.1f}, {notch[0]:.1f} {cy-th*0.15:.1f}, {notch[0]:.1f} {cy:.1f} "
                 f"C {notch[0]:.1f} {cy+th*0.15:.1f}, {ex+tl*fork*0.35:.1f} {cy+th*0.45:.1f}, {lo[0]-2:.1f} {lo[1]-22:.1f} "
                 f"C {lo[0]-10:.1f} {lo[1]-14:.1f}, {lo[0]-8:.1f} {lo[1]+4:.1f}, {lo[0]+6:.1f} {lo[1]:.1f} "
                 f"C {ex+tl*0.25:.1f} {lo[1]-th*0.15:.1f}, {px-tl*0.3:.1f} {yb+th*0.25:.1f}, {px+15:.1f} {yb-2:.1f} Z")
            edge = [up, (lerp(up[0], notch[0], 0.5), cy - th * 0.5), notch, (lerp(lo[0], notch[0], 0.5), cy + th * 0.5), lo]
        elif typ in ("truncate", "rounded"):
            bulge = -tl * (0.35 if typ == "rounded" else 0.04)
            d = (f"M {px+15:.1f} {ya+2:.1f} C {px-tl*0.4:.1f} {ya-th*0.2:.1f}, {ex+20:.1f} {up[1]:.1f}, {ex+10:.1f} {up[1]+4:.1f} "
                 f"C {ex+bulge*0.6:.1f} {up[1]+th*0.35:.1f}, {ex+bulge:.1f} {cy-th*0.3:.1f}, {ex+bulge:.1f} {cy:.1f} "
                 f"C {ex+bulge:.1f} {cy+th*0.3:.1f}, {ex+bulge*0.6:.1f} {lo[1]-th*0.35:.1f}, {ex+10:.1f} {lo[1]-4:.1f} "
                 f"C {ex+20:.1f} {lo[1]:.1f}, {px-tl*0.4:.1f} {yb+th*0.2:.1f}, {px+15:.1f} {yb-2:.1f} Z")
            edge = [(ex + 10, up[1] + 4), (ex + bulge * 0.75, cy - th * 0.55), (ex + bulge, cy), (ex + bulge * 0.75, cy + th * 0.55), (ex + 10, lo[1] - 4)]
        elif typ == "hetero":
            # hajstjärt: lång övre lob, kort nedre
            lo_f = tp.get("lower", 0.45)
            up = (ex, cy - th)
            lo = (px - tl * lo_f * 0.9, cy + th * lo_f)
            notch = (px - tl * 0.42, cy + th * 0.05)
            d = (f"M {px+15:.1f} {ya:.1f} C {px-tl*0.4:.1f} {ya-th*0.15:.1f}, {ex+tl*0.25:.1f} {up[1]+th*0.25:.1f}, {up[0]:.1f} {up[1]:.1f} "
                 f"C {up[0]+tl*0.1:.1f} {up[1]+th*0.35:.1f}, {ex+tl*0.25:.1f} {cy-th*0.3:.1f}, {ex+tl*0.3:.1f} {cy-th*0.15:.1f} "
                 f"C {ex+tl*0.38:.1f} {cy-th*0.05:.1f}, {notch[0]-10:.1f} {notch[1]:.1f}, {notch[0]:.1f} {notch[1]:.1f} "
                 f"C {notch[0]-tl*0.05:.1f} {cy+th*lo_f*0.5:.1f}, {lo[0]-8:.1f} {lo[1]-6:.1f}, {lo[0]:.1f} {lo[1]:.1f} "
                 f"C {lo[0]+tl*0.25:.1f} {lo[1]-th*0.1:.1f}, {px-tl*0.1:.1f} {yb+th*0.05:.1f}, {px+15:.1f} {yb:.1f} Z")
            edge = [up, (ex + tl * 0.3, cy - th * 0.15), notch, lo]
        elif typ == "point":
            # ål: spetsig stjärt, fenkant runt
            d = (f"M {px+15:.1f} {ya-th*0.6:.1f} C {px-tl*0.5:.1f} {ya-th*0.5:.1f}, {ex+10:.1f} {cy-th*0.3:.1f}, {ex:.1f} {cy:.1f} "
                 f"C {ex+10:.1f} {cy+th*0.3:.1f}, {px-tl*0.5:.1f} {yb+th*0.5:.1f}, {px+15:.1f} {yb+th*0.6:.1f} Z")
            edge = [(px - tl * 0.5, ya - th * 0.45), (ex, cy), (px - tl * 0.5, yb + th * 0.45)]
        self.extra_pts += [up, lo, (ex - 40, cy)]
        # strålar: från stjärtspolen till kanten
        ray_pts = []
        for i in range(11):
            u = i / 10
            # punkt längs kantpolyline
            segs = len(edge) - 1
            k = min(int(u * segs), segs - 1)
            uu = u * segs - k
            ex_, ey_ = lerp(edge[k][0], edge[k + 1][0], uu), lerp(edge[k][1], edge[k + 1][1], uu)
            sy = lerp(ya + 6, yb - 6, u)
            ray_pts.append((px + 10, sy, ex_ + 4, ey_))
        rays = "".join(f'<path d="M {a:.1f} {b:.1f} Q {lerp(a,c,0.5):.1f} {lerp(b,d_,0.45)+(cy-b)*0.08:.1f} {c:.1f} {d_:.1f}"/>' for a, b, c, d_ in ray_pts)
        col = tp.get("col", ("#8a7a3a", "#b0782f", "#e4602a"))
        gid = self.nid("tg"); cid = self.nid("tc"); mid = self.nid("tm")
        stops = "".join(f'<stop offset="{i/(len(col)-1):.2f}" stop-color="{c}" stop-opacity="{tp.get("op",0.9)}"/>' for i, c in enumerate(col))
        self.defs.append(f'<linearGradient id="{gid}" x1="0" y1="{cy-th:.0f}" x2="0" y2="{cy+th:.0f}" gradientUnits="userSpaceOnUse">{stops}</linearGradient>')
        self.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
        self.defs.append(f'<linearGradient id="{mid}g" x1="{px+20:.0f}" y1="0" x2="{ex-20:.0f}" y2="0" gradientUnits="userSpaceOnUse">'
                         f'<stop offset="0" stop-color="#fff"/><stop offset="0.7" stop-color="#fff" stop-opacity="0.85"/><stop offset="1" stop-color="#fff" stop-opacity="0.5"/></linearGradient>'
                         f'<mask id="{mid}"><rect x="{ex-200:.0f}" y="{cy-th-200:.0f}" width="{tl+400:.0f}" height="{2*th+400:.0f}" fill="url(#{mid}g)"/></mask>')
        s = f'<g mask="url(#{mid})"><path d="{d}" fill="url(#{gid})"/>'
        if tp.get("spots"):
            colr, cnt, r = tp["spots"]
            dots = ""
            for _ in range(cnt):
                x = F.rng.uniform(ex, px); y = F.rng.uniform(cy - th, cy + th)
                dots += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*F.rng.uniform(0.7,1.2):.1f}"/>'
            s += f'<g clip-path="url(#{cid})" fill="{colr}" opacity="0.8">{dots}</g>'
        if tp.get("edge"):
            s += f'<g clip-path="url(#{cid})"><path d="M {P(edge)}" fill="none" stroke="{tp["edge"]}" stroke-width="18" opacity="0.7" filter="url(#b4)"/></g>'
        if tp.get("band"):
            # tvärband över stjärten (t.ex. berggylta) – används sparsamt
            pass
        s += f'<g clip-path="url(#{cid})" stroke="{tp.get("ray","rgba(60,30,10,0.45)")}" stroke-width="2.1" fill="none">{rays}</g>'
        s += f'<path d="{d}" fill="none" stroke="rgba(30,20,5,0.15)" stroke-width="1.4"/></g>'
        return s

    def pectoral(self):
        F = self.F
        sp = self.p.get("pec")
        if not sp:
            return ""
        t = sp.get("t", 0.22)
        v = sp.get("v", 0.35)  # 0 = axeln, 1 = buken
        size = sp["size"]
        ang = math.radians(sp.get("ang", 12))  # nedåtlutning
        x0 = F.x(t); y0 = F.axis(t) + v * F.bot * F.f(t, F.bot, "bot")
        n = 8
        bases = [(x0 + 3 - i * 0.6, y0 - 16 + i * 32 / (n - 1)) for i in range(n)]
        tips = []
        for i in range(n):
            u = i / (n - 1)
            a = ang + math.radians(lerp(-24, 30, u)) * sp.get("spread", 1)
            r = size * (0.75 + 0.25 * math.sin(math.pi * (0.25 + 0.6 * u))) * (1 - 0.25 * u)
            tips.append((x0 - r * math.cos(a), y0 + r * math.sin(a)))
        col = sp.get("col", ("#c98a35", "#f0c070"))
        op = sp.get("op", (0.7, 0.2))
        gid = self.nid("pg")
        self.defs.append(f'<linearGradient id="{gid}" x1="{x0:.0f}" y1="0" x2="{x0-size:.0f}" y2="0" gradientUnits="userSpaceOnUse">'
                         f'<stop offset="0" stop-color="{col[0]}" stop-opacity="{op[0]}"/><stop offset="1" stop-color="{col[1]}" stop-opacity="{op[1]}"/></linearGradient>')
        d = f"M {bases[0][0]:.1f} {bases[0][1]:.1f} L {tips[0][0]:.1f} {tips[0][1]:.1f} " + catmull(tips) + "L " + P(list(reversed(bases))) + " Z"
        rays = "".join(f'<path d="M {b[0]:.1f} {b[1]:.1f} L {t_[0]*0.97+b[0]*0.03:.1f} {t_[1]*0.97+b[1]*0.03:.1f}"/>' for b, t_ in zip(bases, tips))
        s = f'<path d="{d}" fill="url(#{gid})"/>'
        if sp.get("spots"):
            cid = self.nid("pc")
            self.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
            c, cnt, r = sp["spots"]
            dots = "".join(f'<circle cx="{lerp(x0, x0-size, F.rng.uniform(0.2,0.9)):.1f}" cy="{y0+F.rng.uniform(-size*0.3,size*0.5):.1f}" r="{r:.1f}"/>' for _ in range(cnt))
            s += f'<g clip-path="url(#{cid})" fill="{c}" opacity="0.7">{dots}</g>'
        s += f'<g stroke="{sp.get("ray","rgba(110,60,10,0.35)")}" stroke-width="1.8" fill="none" stroke-linecap="round">{rays}</g>'
        return s

    # ---------- mönster på kroppen ----------
    def rand_point(self, ta, tb, va, vb):
        F = self.F
        t = F.rng.uniform(ta, tb)
        v = F.rng.uniform(va, vb)
        x = F.x(t)
        if v < 0:
            y = F.axis(t) + v * (F.axis(t) - F.yt(t))
        else:
            y = F.axis(t) + v * (F.yb(t) - F.axis(t))
        return x, y, t

    def patterns(self):
        F = self.F
        out = []
        for pat in self.p.get("pattern", []):
            k = pat[0]
            if k == "bars":
                # ("bars", [(t, bredd, längdandel)], färg, opacitet)
                _, lst, col, op = pat
                s = ""
                for t, w, ln in lst:
                    cx = F.x(t)
                    top = F.yt(t) - 20
                    full = F.yb(t) - F.yt(t) + 20
                    l = full * ln
                    lean = w * 0.3
                    s += (f'<path d="M {cx-w} {top:.1f} L {cx+w} {top:.1f} C {cx+w*0.8} {top+l*0.5:.1f}, {cx+w*0.35-lean} {top+l*0.85:.1f}, {cx-lean} {top+l:.1f} '
                          f'C {cx-w*0.35-lean} {top+l*0.85:.1f}, {cx-w*0.9} {top+l*0.5:.1f}, {cx-w} {top:.1f} Z"/>')
                out.append(f'<g fill="{col}" opacity="{op}" filter="url(#bS)">{s}</g>')
            elif k == "spots":
                # ("spots", antal, färg, (rmin,rmax), (ta,tb), (va,vb), halo|None, opacitet)
                _, cnt, col, (r0, r1), (ta, tb), (va, vb), halo, op = pat
                s = ""
                for _ in range(cnt):
                    x, y, _t = self.rand_point(ta, tb, va, vb)
                    r = F.rng.uniform(r0, r1)
                    if halo:
                        s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*1.75:.1f}" fill="{halo}" opacity="0.55"/>'
                    s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r*1.1:.1f}" ry="{r*0.9:.1f}" fill="{col}"/>'
                out.append(f'<g opacity="{op}" filter="url(#b1)">{s}</g>')
            elif k == "xspots":
                # laxens små x-formade fläckar
                _, cnt, col, (ta, tb), (va, vb), op = pat
                s = ""
                for _ in range(cnt):
                    x, y, _t = self.rand_point(ta, tb, va, vb)
                    r = F.rng.uniform(5, 9)
                    s += f'<path d="M {x-r:.1f} {y-r*0.8:.1f} L {x+r:.1f} {y+r*0.8:.1f} M {x+r:.1f} {y-r*0.8:.1f} L {x-r:.1f} {y+r*0.8:.1f}"/>'
                out.append(f'<g stroke="{col}" stroke-width="4" stroke-linecap="round" opacity="{op}" filter="url(#b1)">{s}</g>')
            elif k == "mottle":
                # ("mottle", antal, färg, (rmin,rmax), (va,vb), opacitet)
                _, cnt, col, (r0, r1), (va, vb), op = pat
                s = ""
                for _ in range(cnt):
                    x, y, _t = self.rand_point(0.0, 1.0, va, vb)
                    r = F.rng.uniform(r0, r1)
                    s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r*F.rng.uniform(0.9,1.6):.1f}" ry="{r:.1f}" transform="rotate({F.rng.uniform(-40,40):.0f} {x:.1f} {y:.1f})"/>'
                out.append(f'<g fill="{col}" opacity="{op}" filter="url(#bM)">{s}</g>')
            elif k == "stripe":
                # ("stripe", v, tjocklek, färg, opacitet, (ta,tb))  v: -1 rygg .. 1 buk
                _, v, th, col, op, (ta, tb) = pat
                pts = []
                for i in range(60):
                    t = lerp(ta, tb, i / 59)
                    y = F.axis(t) + (v * (F.axis(t) - F.yt(t)) if v < 0 else v * (F.yb(t) - F.axis(t)))
                    pts.append((F.x(t), y))
                out.append(f'<path d="M {P(pts)}" fill="none" stroke="{col}" stroke-width="{th}" opacity="{op}" stroke-linecap="round" filter="url(#bS)"/>')
            elif k == "line":
                # sidolinje: ("line", v, färg, bredd, opacitet, dash)
                _, v, col, w, op, dash = pat
                pts = []
                for i in range(60):
                    t = lerp(F.p.get("gill", 0.2) - 0.02, 0.99, i / 59)
                    y = F.axis(t) + v * (F.axis(t) - F.yt(t)) * (1 - 0.15 * math.sin(math.pi * t))
                    pts.append((F.x(t), y))
                da = f'stroke-dasharray="{dash}"' if dash else ""
                out.append(f'<path d="M {P(pts)}" fill="none" stroke="{col}" stroke-width="{w}" opacity="{op}" {da} filter="url(#b1)"/>')
            elif k == "waves":
                # makrillens vågränder: ("waves", antal, färg, opacitet)
                _, cnt, col, op = pat
                s = ""
                for i in range(cnt):
                    t = lerp(0.3, 0.97, i / (cnt - 1))
                    x = F.x(t); y0 = F.yt(t) - 10; y1 = F.axis(t) - 0.15 * (F.axis(t) - F.yt(t))
                    amp = 14
                    s += f'<path d="M {x:.1f} {y0:.1f} C {x+amp:.1f} {lerp(y0,y1,0.3):.1f}, {x-amp:.1f} {lerp(y0,y1,0.6):.1f}, {x+amp*0.6:.1f} {y1:.1f}"/>'
                out.append(f'<g stroke="{col}" stroke-width="9" fill="none" opacity="{op}" stroke-linecap="round" filter="url(#b1)">{s}</g>')
            elif k == "worms":
                # bäckrödingens marmorering
                _, cnt, col, op = pat
                s = ""
                for _ in range(cnt):
                    x, y, _t = self.rand_point(0.2, 1.0, -1.0, -0.15)
                    a = F.rng.uniform(0, math.pi)
                    l = F.rng.uniform(14, 30)
                    s += f'<path d="M {x:.1f} {y:.1f} q {l*math.cos(a)/2:.1f} {l*math.sin(a)/2+8:.1f} {l*math.cos(a):.1f} {l*math.sin(a):.1f}"/>'
                out.append(f'<g stroke="{col}" stroke-width="6" fill="none" opacity="{op}" stroke-linecap="round" filter="url(#b1)">{s}</g>')
            elif k == "band":
                # mjuk färgzon längs sidan: ("band", v, bredd, färg, opacitet)
                _, v, w, col, op = pat
                pts = []
                for i in range(60):
                    t = lerp(0.08, 1.0, i / 59)
                    y = F.axis(t) + (v * (F.axis(t) - F.yt(t)) if v < 0 else v * (F.yb(t) - F.axis(t)))
                    pts.append((F.x(t), y))
                out.append(f'<path d="M {P(pts)}" fill="none" stroke="{col}" stroke-width="{w}" opacity="{op}" filter="url(#b16)"/>')
            elif k == "blotch":
                # ("blotch", t, v, r, färg, opacitet)
                _, t, v, r, col, op = pat
                x = F.x(t); y = F.axis(t) + (v * (F.axis(t) - F.yt(t)) if v < 0 else v * (F.yb(t) - F.axis(t)))
                out.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r*1.2:.1f}" ry="{r:.1f}" fill="{col}" opacity="{op}" filter="url(#b4)"/>')
            elif k == "tubercles":
                # knölar (stenbit, piggvar)
                _, cnt, col, (va, vb), r = pat
                s = ""
                for _ in range(cnt):
                    x, y, _t = self.rand_point(0.1, 0.95, va, vb)
                    rr = F.rng.uniform(r * 0.6, r * 1.1)
                    s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rr:.1f}" fill="{col}" opacity="0.55"/><circle cx="{x-rr*0.3:.1f}" cy="{y-rr*0.35:.1f}" r="{rr*0.4:.1f}" fill="rgba(255,255,240,0.35)"/>'
                out.append(f'<g>{s}</g>')
            elif k == "scutes":
                # benplåtar i rader: ("scutes", [v...], antal, färg, storlek)
                _, vs, cnt, col, r = pat
                s = ""
                for v in vs:
                    for i in range(cnt):
                        t = lerp(0.18, 0.95, i / (cnt - 1))
                        x = F.x(t)
                        y = F.axis(t) + (v * (F.axis(t) - F.yt(t)) if v < 0 else v * (F.yb(t) - F.axis(t)))
                        rr = r * (0.6 + 0.4 * math.sin(math.pi * min(1, t * 1.3)))
                        s += f'<path d="M {x+rr:.1f} {y:.1f} L {x:.1f} {y-rr*0.7:.1f} L {x-rr:.1f} {y:.1f} L {x:.1f} {y+rr*0.7:.1f} Z" fill="{col}" opacity="0.8"/><path d="M {x+rr*0.6:.1f} {y-rr*0.15:.1f} L {x:.1f} {y-rr*0.55:.1f}" stroke="rgba(255,255,240,0.5)" stroke-width="2"/>'
                out.append(f'<g>{s}</g>')
            elif k == "ocelli":
                # ögonfläckar längs ryggen: ("ocelli", antal, färg, ring, (ta,tb), v, r)
                _, cnt, col, ring, (ta, tb), v, r = pat
                s = ""
                for i in range(cnt):
                    t = lerp(ta, tb, i / (cnt - 1))
                    x = F.x(t); y = F.axis(t) + v * (F.axis(t) - F.yt(t))
                    s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r*1.35:.1f}" ry="{r:.1f}" fill="{ring}"/><ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r*0.95:.1f}" ry="{r*0.7:.1f}" fill="{col}"/>'
                out.append(f'<g filter="url(#b1)">{s}</g>')
            elif k == "dots":
                # lysorgan/prickrader: ("dots", v, antal, färg, r, (ta,tb))
                _, v, cnt, col, r, (ta, tb) = pat
                s = ""
                for i in range(cnt):
                    t = lerp(ta, tb, i / (cnt - 1))
                    x = F.x(t); y = F.axis(t) + (v * (F.axis(t) - F.yt(t)) if v < 0 else v * (F.yb(t) - F.axis(t)))
                    s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{col}"/>'
                out.append(f'<g>{s}</g>')
            elif k == "plates":
                # benplåtar (storspigg)
                _, cnt, col, op = pat
                s = ""
                for i in range(cnt):
                    t = lerp(0.3, 0.9, i / (cnt - 1))
                    x = F.x(t); y0 = F.yt(t) + 8; y1 = F.yb(t) - 8
                    s += f'<path d="M {x:.1f} {y0:.1f} Q {x-8:.1f} {(y0+y1)/2:.1f} {x:.1f} {y1:.1f}"/>'
                out.append(f'<g stroke="{col}" stroke-width="2.5" fill="none" opacity="{op}">{s}</g>')
        return "".join(out)

    # ---------- huvud ----------
    def head(self):
        F = self.F
        p = self.p
        s = ""
        tg = p.get("gill", 0.2)
        if tg:
            xg = F.x(tg)
            yt = F.yt(tg); yb = F.yb(tg); ya = F.axis(tg)
            depth = yb - yt
            bow = p.get("gill_bow", 0.17) * depth
            d = f"M {xg+8:.1f} {yt+depth*0.06:.1f} C {xg-bow:.1f} {lerp(yt,yb,0.3):.1f}, {xg-bow:.1f} {lerp(yt,yb,0.7):.1f}, {xg+12:.1f} {yb-depth*0.03:.1f}"
            sw = max(6, depth * 0.045)
            s += f'<ellipse cx="{xg+depth*0.08:.1f}" cy="{lerp(ya,yb,0.25):.1f}" rx="{depth*0.17:.1f}" ry="{depth*0.24:.1f}" fill="url(#gGill)"/>'
            s += f'<path d="{d}" fill="none" stroke="rgba(20,20,5,0.5)" stroke-width="{sw*2:.1f}" filter="url(#b8)" transform="translate(-{sw:.1f} 0)"/>'
            s += f'<path d="{d}" fill="none" stroke="rgba(30,30,10,0.55)" stroke-width="2.4"/>'
            s += f'<path d="{d}" fill="none" stroke="rgba(255,245,210,0.35)" stroke-width="4" filter="url(#b4)" transform="translate({sw*0.8:.1f} 0)"/>'
            # förlock
            xp = xg + depth * 0.13
            s += f'<path d="M {xp:.1f} {lerp(yt,yb,0.15):.1f} C {xp-depth*0.06:.1f} {lerp(yt,yb,0.45):.1f}, {xp-depth*0.03:.1f} {lerp(yt,yb,0.7):.1f}, {xp+depth*0.08:.1f} {lerp(yt,yb,0.88):.1f}" fill="none" stroke="rgba(30,30,10,0.3)" stroke-width="2"/>'
        if p.get("slits"):
            n, ts_, h_ = p["slits"]
            for i in range(n):
                t = ts_ + i * 0.018
                x = F.x(t); ya = F.axis(t); yb_ = F.yb(t)
                y0 = lerp(ya, F.yt(t), h_ * 0.5); y1 = lerp(ya, yb_, h_ * 0.6)
                s += f'<path d="M {x:.1f} {y0:.1f} Q {x-7:.1f} {(y0+y1)/2:.1f} {x:.1f} {y1:.1f}" fill="none" stroke="rgba(20,20,15,0.45)" stroke-width="3" stroke-linecap="round"/>'
                s += f'<path d="M {x+4:.1f} {y0:.1f} Q {x-3:.1f} {(y0+y1)/2:.1f} {x+4:.1f} {y1:.1f}" fill="none" stroke="rgba(255,255,240,0.25)" stroke-width="2"/>'
        if p.get("pores"):
            n, t0_ = p["pores"]
            for i in range(n):
                t = t0_ + i * 0.022
                x = F.x(t); y = F.axis(t) - 0.15 * (F.axis(t) - F.yt(t))
                s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4.5" fill="rgba(20,15,10,0.75)"/><circle cx="{x+1:.1f}" cy="{y+2:.1f}" r="4.5" fill="none" stroke="rgba(255,250,230,0.35)" stroke-width="1.5"/>'
        # mun
        m = p.get("mouth", {})
        if m.get("sucker"):
            r_ = m["sucker"]
            s += f'<ellipse cx="{NOSE+F.cap_rx*0.2:.1f}" cy="{F.cap_cy+r_*0.4:.1f}" rx="{r_*0.45:.1f}" ry="{r_:.1f}" fill="rgba(150,110,90,0.55)" stroke="rgba(40,25,15,0.5)" stroke-width="2"/>'
            return s
        ml = m.get("len", 0.07) * F.L
        drop = m.get("drop", 0.0)  # mun sitter under nosspetsen (underbett)
        slope = m.get("slope", 0.08)  # + = mungipan lägre
        nx = NOSE + F.cap_rx * 0.9 - m.get("back", 0.0) * F.L
        ny = F.cap_cy + drop
        ex = nx - ml; ey = ny + ml * slope
        s += f'<path d="M {nx+1:.1f} {ny:.1f} C {lerp(nx,ex,0.35):.1f} {ny+ml*slope*0.2:.1f}, {lerp(nx,ex,0.7):.1f} {ey:.1f}, {ex:.1f} {ey:.1f}" fill="none" stroke="rgba(25,20,5,0.6)" stroke-width="3.2" stroke-linecap="round"/>'
        s += f'<path d="M {nx-ml*0.25:.1f} {ny+ml*slope*0.4+4:.1f} C {lerp(nx,ex,0.6):.1f} {ey+6:.1f}, {ex+8:.1f} {ey+8:.1f}, {ex+2:.1f} {ey+4:.1f}" fill="rgba(40,35,10,0.12)" stroke="rgba(25,20,5,0.25)" stroke-width="1.4"/>'
        s += f'<path d="M {nx-4:.1f} {ny+8:.1f} C {lerp(nx,ex,0.4):.1f} {ny+ml*slope*0.6+14:.1f}, {lerp(nx,ex,0.8):.1f} {ey+16:.1f}, {ex+6:.1f} {ey+14:.1f}" fill="none" stroke="rgba(255,245,215,0.4)" stroke-width="5" filter="url(#b4)"/>'
        if m.get("lips"):
            s += f'<ellipse cx="{nx-8:.1f}" cy="{ny+2:.1f}" rx="{ml*0.35:.1f}" ry="9" fill="{m["lips"]}" opacity="0.6" filter="url(#b1)"/>'
        # näsborre
        te = p["eye"].get("t", 0.075)
        nxx = lerp(NOSE, F.x(te), 0.5)
        s += f'<ellipse cx="{nxx:.1f}" cy="{F.axis(0.03)-(F.axis(0.03)-F.yt(0.03))*0.55-6:.1f}" rx="4" ry="3" fill="rgba(20,20,5,0.55)"/>'
        return s

    def barbels(self):
        F = self.F
        s = ""
        for b in self.p.get("barbels", []):
            where, ln, w, col = b
            m = self.p.get("mouth", {})
            nx = NOSE + F.cap_rx * 0.9 - m.get("back", 0.0) * F.L
            ny = F.cap_cy + m.get("drop", 0.0)
            ml = m.get("len", 0.07) * F.L
            if where == "chin":
                x0, y0 = nx - ml * 0.8, ny + 22
                d = f"M {x0:.1f} {y0:.1f} q -6 {ln*0.6:.1f} -{ln*0.3:.1f} {ln:.1f}"
            elif where == "corner":
                x0, y0 = nx - ml * 0.95, ny + ml * m.get("slope", 0.08) + 4
                d = f"M {x0:.1f} {y0:.1f} q -{ln*0.15:.1f} {ln*0.55:.1f} -{ln*0.55:.1f} {ln*0.85:.1f}"
            elif where == "snout":
                x0, y0 = nx - 6, ny + 2
                d = f"M {x0:.1f} {y0:.1f} q {ln*0.25:.1f} {ln*0.35:.1f} {ln*0.15:.1f} {ln*0.8:.1f}"
            elif where == "long":
                # malens långa skäggtömmar
                x0, y0 = nx - ml * 0.2, ny - 6
                d = f"M {x0:.1f} {y0:.1f} C {x0-ln*0.3:.1f} {y0+ln*0.05:.1f}, {x0-ln*0.6:.1f} {y0+ln*0.25:.1f}, {x0-ln*0.85:.1f} {y0+ln*0.6:.1f}"
            s += f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round"/>'
            s += f'<path d="{d}" fill="none" stroke="rgba(255,240,210,0.35)" stroke-width="{max(1,w*0.35):.1f}" stroke-linecap="round" transform="translate(-1 -1)"/>'
        return s

    def eye(self, t, v, r, iris):
        F = self.F
        x = F.x(t)
        y = F.axis(t) - v * (F.axis(t) - F.yt(t))
        gid = self.nid("ig")
        c0, c1, c2 = iris
        self.defs.append(f'<radialGradient id="{gid}" cx="0.45" cy="0.45" r="0.6"><stop offset="0.35" stop-color="{c0}"/><stop offset="0.75" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></radialGradient>')
        pr = r * self.p["eye"].get("pupil", 0.55)
        return (f'<circle cx="{x:.1f}" cy="{y+2:.1f}" r="{r*1.25:.1f}" fill="rgba(20,20,5,0.5)" filter="url(#b4)"/>'
                f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="url(#{gid})"/>'
                f'<circle cx="{x+r*0.1:.1f}" cy="{y+r*0.04:.1f}" r="{pr:.1f}" fill="#0d0d08"/>'
                f'<ellipse cx="{x-r*0.3:.1f}" cy="{y-r*0.4:.1f}" rx="{r*0.33:.1f}" ry="{r*0.22:.1f}" fill="rgba(255,255,255,0.9)" transform="rotate(-25 {x-r*0.3:.1f} {y-r*0.4:.1f})"/>'
                f'<circle cx="{x+r*0.45:.1f}" cy="{y+r*0.4:.1f}" r="{max(1.5,r*0.11):.1f}" fill="rgba(255,255,255,0.55)"/>'
                f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="none" stroke="rgba(40,30,5,0.5)" stroke-width="2"/>')

    def beak(self):
        b = self.p.get("beak")
        F = self.F
        out = ""
        if self.p.get("lure"):
            ln, col = self.p["lure"]
            x0 = F.x(0.06); y0 = F.yt(0.06) + 4
            tip = (x0 + ln * 0.5, y0 - ln * 0.75)
            self.extra_pts += [tip]
            out += (f'<path d="M {x0:.1f} {y0:.1f} Q {x0+ln*0.05:.1f} {y0-ln*0.6:.1f} {tip[0]:.1f} {tip[1]:.1f}" fill="none" stroke="{col}" stroke-width="4" stroke-linecap="round"/>'
                    f'<ellipse cx="{tip[0]+6:.1f}" cy="{tip[1]:.1f}" rx="13" ry="9" fill="{col}"/><ellipse cx="{tip[0]+3:.1f}" cy="{tip[1]-3:.1f}" rx="5" ry="3" fill="rgba(255,255,240,0.5)"/>')
        if not b:
            return out
        if len(b) == 4 and b[3] == "tube":
            ln, w, col, _ = b
            ny = F.cap_cy
            self.extra_pts += [(NOSE + ln, ny)]
            return out + (f'<path d="M {NOSE-20:.1f} {ny-w:.1f} C {NOSE+ln*0.3:.1f} {ny-w*0.8:.1f}, {NOSE+ln*0.7:.1f} {ny-w*0.6:.1f}, {NOSE+ln:.1f} {ny-w*0.7:.1f} '
                          f'L {NOSE+ln:.1f} {ny+w*0.7:.1f} C {NOSE+ln*0.7:.1f} {ny+w*0.6:.1f}, {NOSE+ln*0.3:.1f} {ny+w*0.8:.1f}, {NOSE-20:.1f} {ny+w:.1f} Z" fill="{col}"/>'
                          f'<path d="M {NOSE-10:.1f} {ny-w*0.5:.1f} L {NOSE+ln-6:.1f} {ny-w*0.4:.1f}" stroke="rgba(255,255,240,0.35)" stroke-width="{max(2,w*0.35):.1f}" stroke-linecap="round"/>'
                          f'<path d="M {NOSE+ln:.1f} {ny-w*0.7:.1f} L {NOSE+ln:.1f} {ny+w*0.7:.1f}" stroke="rgba(20,20,10,0.6)" stroke-width="3"/>')
        ln, w, col = b[:3]
        ny = F.axis(0)
        self.extra_pts += [(NOSE + ln, ny)]
        x0 = NOSE - 30
        return out + (f'<path d="M {x0:.1f} {ny-w:.1f} L {NOSE+ln:.1f} {ny-2:.1f} L {NOSE+ln-4:.1f} {ny+1:.1f} L {x0:.1f} {ny+2:.1f} Z" fill="{col}"/>'
                f'<path d="M {x0:.1f} {ny+3:.1f} L {NOSE+ln+8:.1f} {ny+3:.1f} L {NOSE+ln:.1f} {ny+7:.1f} L {x0:.1f} {ny+w+2:.1f} Z" fill="{col}" opacity="0.9"/>'
                f'<path d="M {x0:.1f} {ny+2:.1f} L {NOSE+ln:.1f} {ny+2:.1f}" stroke="rgba(20,20,5,0.6)" stroke-width="2"/>'
                f'<path d="M {x0:.1f} {ny-w*0.6:.1f} L {NOSE+ln-20:.1f} {ny-3:.1f}" stroke="rgba(255,255,240,0.4)" stroke-width="2"/>')

    def finlets(self):
        fl = self.p.get("finlets")
        if not fl:
            return ""
        F = self.F
        n, col = fl
        s = ""
        for side in ("back", "belly"):
            for i in range(n):
                t = lerp(0.8, 0.97, i / max(n - 1, 1))
                x = F.x(t)
                y = F.yt(t) + 3 if side == "back" else F.yb(t) - 3
                sg = -1 if side == "back" else 1
                s += f'<path d="M {x+7:.1f} {y:.1f} L {x-9:.1f} {y+sg*15:.1f} L {x-6:.1f} {y:.1f} Z" fill="{col}" opacity="0.9"/>'
                self.extra_pts.append((x - 9, y + sg * 15))
        return s

    # ---------- allt ----------
    def build(self):
        F = self.F
        p = self.p
        body = F.body_path()
        depth = F.top + F.bot
        bs = depth * 0.06  # blur-skala
        cols = p["body"]
        stops = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in cols)
        ytop = CY - F.top - F.hump; ybot = CY + F.bot
        xg = F.x(p.get("gill", 0.2))
        sc = p.get("scales", (22, 0.5))
        sw, sop = sc
        sh = sw * 0.9
        defs0 = f'''
<clipPath id="cBody"><path d="{body}"/></clipPath>
<filter id="b1" filterUnits="userSpaceOnUse" x="-600" y="-600" width="2800" height="2000"><feGaussianBlur stdDeviation="1.2"/></filter>
<filter id="b4" filterUnits="userSpaceOnUse" x="-600" y="-600" width="2800" height="2000"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="b8" filterUnits="userSpaceOnUse" x="-600" y="-600" width="2800" height="2000"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="b16" filterUnits="userSpaceOnUse" x="-600" y="-600" width="2800" height="2000"><feGaussianBlur stdDeviation="{max(6,bs*0.9):.1f}"/></filter>
<filter id="bS" filterUnits="userSpaceOnUse" x="-600" y="-600" width="2800" height="2000"><feGaussianBlur stdDeviation="{p.get('pat_blur', max(3,bs*0.45)):.1f}"/></filter>
<filter id="bM" filterUnits="userSpaceOnUse" x="-600" y="-600" width="2800" height="2000"><feGaussianBlur stdDeviation="{p.get('mottle_blur', 5):.1f}"/></filter>
<linearGradient id="gBody" x1="0" y1="{ytop:.0f}" x2="0" y2="{ybot:.0f}" gradientUnits="userSpaceOnUse">{stops}</linearGradient>
<linearGradient id="gScaleH" x1="{F.ped_x:.0f}" y1="0" x2="{xg:.0f}" y2="0" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#fff" stop-opacity="0.9"/><stop offset="0.88" stop-color="#fff" stop-opacity="0.8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
</linearGradient>
<mask id="mScales"><rect x="0" y="0" width="1600" height="900" fill="url(#gScaleH)"/></mask>
<linearGradient id="gScaleV" x1="0" y1="{ytop:.0f}" x2="0" y2="{ybot:.0f}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="0.6" stop-color="#fff" stop-opacity="0.8"/><stop offset="1" stop-color="#fff" stop-opacity="0.25"/></linearGradient>
<mask id="mScaleV"><rect x="0" y="0" width="1600" height="900" fill="url(#gScaleV)"/></mask>
<linearGradient id="gPatFade" x1="0" y1="{ytop:.0f}" x2="0" y2="{ybot:.0f}" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#fff"/><stop offset="0.6" stop-color="#fff" stop-opacity="0.85"/><stop offset="{p.get('pat_fade',0.92)}" stop-color="#fff" stop-opacity="0"/>
</linearGradient>
<mask id="mPat"><rect x="0" y="0" width="1600" height="900" fill="{'#fff' if p.get('pat_flat') else 'url(#gPatFade)'}"/></mask>
<radialGradient id="gGill" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="{p.get('gill_col','#d0704a')}" stop-opacity="0.4"/><stop offset="1" stop-color="#d0704a" stop-opacity="0"/></radialGradient>
<pattern id="scales" width="{sw}" height="{sh*2:.1f}" patternUnits="userSpaceOnUse" patternTransform="rotate(-4)">
  <path d="M {sw} 0 A {sw/2} {sh} 0 0 0 {sw} {sh*2:.1f}" fill="none" stroke="rgba(20,25,5,0.55)" stroke-width="{max(1,sw*0.075):.2f}"/>
  <path d="M {sw/2} {-sh:.1f} A {sw/2} {sh} 0 0 0 {sw/2} {sh:.1f} M {sw/2} {sh:.1f} A {sw/2} {sh} 0 0 0 {sw/2} {sh*3:.1f}" fill="none" stroke="rgba(20,25,5,0.55)" stroke-width="{max(1,sw*0.075):.2f}"/>
  <path d="M {sw*0.86:.1f} {sh*0.3:.1f} A {sw*0.4:.1f} {sh*0.8:.1f} 0 0 0 {sw*0.86:.1f} {sh*1.7:.1f}" fill="none" stroke="rgba(255,250,210,0.35)" stroke-width="{max(0.8,sw*0.065):.2f}"/>
  <path d="M {sw*0.36:.1f} {-sh*0.7:.1f} A {sw*0.4:.1f} {sh*0.8:.1f} 0 0 0 {sw*0.36:.1f} {sh*0.7:.1f} M {sw*0.36:.1f} {sh*1.3:.1f} A {sw*0.4:.1f} {sh*0.8:.1f} 0 0 0 {sw*0.36:.1f} {sh*2.7:.1f}" fill="none" stroke="rgba(255,250,210,0.35)" stroke-width="{max(0.8,sw*0.065):.2f}"/>
</pattern>'''
        behind = ""
        for spec in p.get("back_fins", []):
            behind += self.fin(spec, "back")
        for spec in p.get("belly_fins", []):
            if not spec.get("front"):
                behind += self.fin(spec, "belly")
        tail = self.tail() if p.get("tail", {}).get("type") != "none" else ""
        finlets = self.finlets()
        # glanslinje längs ryggens rundning
        hl = []
        for i in range(40):
            t = lerp(0.95, p.get("gill", 0.2) + 0.02, i / 39)
            hl.append((F.x(t), F.axis(t) - (F.axis(t) - F.yt(t)) * p.get("hl_v", 0.5)))
        hl_head = []
        for i in range(20):
            t = lerp(p.get("gill", 0.2) - 0.01, 0.025, i / 19)
            hl_head.append((F.x(t), F.axis(t) - (F.axis(t) - F.yt(t)) * 0.45))
        sh_pts = []
        for i in range(40):
            t = lerp(0.95, 0.06, i / 39)
            sh_pts.append((F.x(t), F.axis(t) + (F.yb(t) - F.axis(t)) * 0.85))
        sheen = p.get("sheen", 0.33)
        inner = p.get("inner", 0.55)
        body_svg = f'''
  <path d="{body}" fill="url(#gBody)"/>
  <g clip-path="url(#cBody)">
    <g mask="url(#mPat)">{self.patterns()}</g>
    {'<g mask="url(#mScaleV)"><rect x="0" y="0" width="1600" height="900" fill="url(#scales)" mask="url(#mScales)" opacity="%.2f"/></g>' % sop if sop > 0 else ''}
    {self.p.get("extra_body","")}
    <path d="{body}" fill="none" stroke="rgba(15,20,5,{inner})" stroke-width="{depth*0.13:.1f}" filter="url(#b16)"/>
    <path d="M {P(hl)}" fill="none" stroke="rgba(255,255,240,{sheen})" stroke-width="{depth*0.13:.1f}" filter="url(#b16)" stroke-linecap="round"/>
    <path d="M {P(hl_head)}" fill="none" stroke="rgba(255,255,240,{sheen*1.05:.2f})" stroke-width="{depth*0.07:.1f}" filter="url(#b8)" stroke-linecap="round"/>
    <path d="M {P(sh_pts)}" fill="none" stroke="rgba(80,70,40,{p.get('belly_shade',0.3)})" stroke-width="{depth*0.1:.1f}" filter="url(#b16)"/>
    {self.head()}
  </g>'''
        front = ""
        for spec in p.get("belly_fins", []):
            if spec.get("front"):
                front += self.fin(spec, "belly")
        front += self.pectoral()
        eyes = ""
        e = p["eye"]
        eyes += self.eye(e.get("t", 0.075), e.get("v", 0.45), e["r"], e.get("iris", ("#f2c14e", "#c47d1c", "#5e3a0c")))
        if e.get("second"):
            t2, v2 = e["second"]
            eyes = self.eye(t2, v2, e["r"] * 0.95, e.get("iris", ("#f2c14e", "#c47d1c", "#5e3a0c"))) + eyes
        beak = self.beak()
        barb = self.barbels()
        g = f"{behind}{tail}{finlets}{body_svg}{beak}{front}{barb}{eyes}"
        # bounding box
        pts = F.bbox_pts + self.extra_pts
        x0 = min(x for x, _ in pts) - 30; x1 = max(x for x, _ in pts) + 30
        y0 = min(y for _, y in pts) - 30; y1 = max(y for _, y in pts) + 30
        defs = defs0 + "".join(self.defs)
        return defs, g, (x0, y0, x1 - x0, y1 - y0)


def svg_for(p, width=1200):
    b = Builder(p)
    defs, g, (x, y, w, h) = b.build()
    H = width * h / w
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:.0f} {y:.0f} {w:.0f} {h:.0f}" width="{width}" height="{H:.0f}">'
           f'<defs>{defs}</defs>{g}</svg>')
    return svg, (width, int(round(H)))


def ray_svg(p, width=1200):
    """Rocka sedd ovanifrån, huvudet åt höger."""
    rng = random.Random(p.get("seed", hash(p["id"]) & 0xFFFF))
    W = p.get("span", 300)       # halva vingbredden
    snout = p.get("snout", 1000)
    rear = 470
    cy = CY
    wx = p.get("wing_x", 660)
    body = (f"M {snout} {cy} C {snout-60} {cy-40}, {wx+120} {cy-W*0.75}, {wx} {cy-W} "
            f"C {wx-30} {cy-W*1.02}, {wx-120} {cy-W*0.6}, {rear+30} {cy-70} "
            f"C {rear+10} {cy-60}, {rear-5} {cy-30}, {rear} {cy} "
            f"C {rear-5} {cy+30}, {rear+10} {cy+60}, {rear+30} {cy+70} "
            f"C {wx-120} {cy+W*0.6}, {wx-30} {cy+W*1.02}, {wx} {cy+W} "
            f"C {wx+120} {cy+W*0.75}, {snout-60} {cy+40}, {snout} {cy} Z")
    c0, c1, c2 = p["cols"]
    tail_end = 110
    tail = (f"M {rear+20} {cy-22} C {rear-120} {cy-16}, {tail_end+80} {cy-8}, {tail_end} {cy-3} "
            f"L {tail_end} {cy+3} C {tail_end+80} {cy+8}, {rear-120} {cy+16}, {rear+20} {cy+22} Z")
    pel = (f"M {rear+40} {cy-50} C {rear-10} {cy-95}, {rear-70} {cy-90}, {rear-60} {cy-40} L {rear+10} {cy-25} Z "
           f"M {rear+40} {cy+50} C {rear-10} {cy+95}, {rear-70} {cy+90}, {rear-60} {cy+40} L {rear+10} {cy+25} Z")
    dfins = ""
    for x in (230, 175):
        dfins += f'<path d="M {x+28} {cy-4} C {x+10} {cy-26}, {x-12} {cy-24}, {x-18} {cy-4} Z" fill="{c1}" opacity="0.9"/>'
    spots = ""
    for k in p.get("spots", []):
        cnt, col, (r0, r1), op = k
        for _ in range(cnt):
            while True:
                x = rng.uniform(rear, snout); y = rng.uniform(cy - W, cy + W)
                # innanför ungefärlig rombform
                if abs(y - cy) < W * (1 - abs(x - wx) / (snout - wx if x > wx else wx - rear + 40)) * 0.92:
                    break
            r = rng.uniform(r0, r1)
            spots += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r*1.1:.1f}" ry="{r:.1f}" fill="{col}" opacity="{op}"/>'
    thorns = ""
    if p.get("thorns"):
        n, col = p["thorns"]
        for i in range(n):
            x = lerp(snout - 150, tail_end + 60, i / (n - 1))
            thorns += f'<path d="M {x+7:.1f} {cy:.1f} L {x-9:.1f} {cy-5:.1f} L {x-9:.1f} {cy+5:.1f} Z" fill="{col}"/><circle cx="{x:.1f}" cy="{cy-2:.1f}" r="2" fill="rgba(255,250,230,0.6)"/>'
        for _ in range(p.get("scatter", 0)):
            x = rng.uniform(rear + 40, snout - 120); y = cy + rng.uniform(-W * 0.45, W * 0.45)
            thorns += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rng.uniform(4,7):.1f}" fill="{col}" opacity="0.8"/><circle cx="{x-1.5:.1f}" cy="{y-2:.1f}" r="2" fill="rgba(255,250,230,0.55)"/>'
    ex = snout - 175
    eyes = ""
    for sg in (-1, 1):
        ey = cy + sg * 32
        eyes += (f'<ellipse cx="{ex:.1f}" cy="{ey:.1f}" rx="16" ry="12" fill="rgba(20,15,5,0.5)" filter="url(#b4)"/>'
                 f'<ellipse cx="{ex:.1f}" cy="{ey:.1f}" rx="13" ry="10" fill="#c8a050"/><ellipse cx="{ex+2:.1f}" cy="{ey:.1f}" rx="7" ry="5" fill="#0d0d08"/>'
                 f'<ellipse cx="{ex-3:.1f}" cy="{ey-3:.1f}" rx="4" ry="2.5" fill="rgba(255,255,255,0.85)"/>'
                 f'<ellipse cx="{ex-38:.1f}" cy="{ey+sg*4:.1f}" rx="10" ry="7" fill="rgba(25,20,10,0.6)"/>')
    defs = f'''
<clipPath id="cBody"><path d="{body}"/></clipPath>
<filter id="b4" filterUnits="userSpaceOnUse" x="-600" y="-600" width="2800" height="2000"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="b16" filterUnits="userSpaceOnUse" x="-600" y="-600" width="2800" height="2000"><feGaussianBlur stdDeviation="22"/></filter>
<filter id="bM" filterUnits="userSpaceOnUse" x="-600" y="-600" width="2800" height="2000"><feGaussianBlur stdDeviation="3"/></filter>
<radialGradient id="gR" cx="{(wx+60-rear)/(snout-rear+0):.2f}" cy="0.5" r="0.6"><stop offset="0" stop-color="{c2}"/><stop offset="0.6" stop-color="{c1}"/><stop offset="1" stop-color="{c0}"/></radialGradient>
<linearGradient id="gT" x1="0" y1="{cy-20}" x2="0" y2="{cy+20}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="{c0}"/><stop offset="0.5" stop-color="{c1}"/><stop offset="1" stop-color="{c0}"/></linearGradient>'''
    g = f'''
  <path d="{pel}" fill="{c1}" opacity="0.95"/>
  <path d="{tail}" fill="url(#gT)"/>{dfins}
  <path d="{body}" fill="url(#gR)"/>
  <g clip-path="url(#cBody)">
    <g filter="url(#bM)">{spots}</g>
    <path d="{body}" fill="none" stroke="rgba(20,15,5,0.5)" stroke-width="40" filter="url(#b16)"/>
    <ellipse cx="{wx+60}" cy="{cy-W*0.3}" rx="{W*0.55}" ry="{W*0.25}" fill="rgba(255,255,240,0.18)" filter="url(#b16)"/>
    <path d="M {snout-20} {cy} L {rear+20} {cy}" stroke="rgba(255,255,240,0.18)" stroke-width="40" filter="url(#b16)"/>
  </g>
  {thorns}{eyes}'''
    x0, y0, w, h = tail_end - 30, cy - W - 30, snout - tail_end + 60, 2 * W + 60
    H = width * h / w
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.0f} {y0:.0f} {w:.0f} {h:.0f}" width="{width}" height="{H:.0f}">'
           f'<defs>{defs}</defs>{g}</svg>')
    return svg, (width, int(round(H)))


_svg_for_fish = svg_for


def svg_for(p, width=1200):
    if p.get("kind") == "ray":
        return ray_svg(p, width)
    return _svg_for_fish(p, width)
