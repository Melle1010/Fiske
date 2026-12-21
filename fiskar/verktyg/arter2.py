# Fler svenska arter (nr 55 och framåt). Många utgår från en befintlig art via like().
import copy
from arter import ARTER as BAS, RED_FIN, GOLD_IRIS, RED_IRIS, SILVER_IRIS, DARK_IRIS

_by = {a["id"]: a for a in BAS}


def like(base, **kw):
    d = copy.deepcopy(_by[base])
    d.update(kw)
    return d


def fin(base, idx, side="belly_fins", **kw):
    f = copy.deepcopy(_by[base][side][idx])
    f.update(kw)
    return f


SILVER = [(0, "#2e3a40"), (0.25, "#5a6a70"), (0.5, "#b8c0c0"), (0.75, "#e4e8e6"), (1, "#f4f4f2")]
SAND = [(0, "#5a4a30"), (0.3, "#8a7650"), (0.6, "#b8a47a"), (0.85, "#ddd0b0"), (1, "#ece4d0")]
GREYFIN = ("#5a6066", "#b9c0c6")
PALEFIN = ("#a8aca8", "#e2e4e0")


def goby(id, namn, latin, vatten, body, pattern, fincol, **kw):
    d = dict(id=id, namn=namn, latin=latin, vatten=vatten,
             ped_x=300, top=80, bot=72, tm=0.25, blunt=0.6, ped=30, taper=0.65, nose_off=6,
             body=body, pattern=pattern, scales=(14, 0.3), mottle_blur=4,
             back_fins=[dict(t=(0.33, 0.47), n=6, h=60, prof="round", lean=0.3, col=fincol),
                        dict(t=(0.52, 0.8), n=12, h=55, prof="round", lean=0.3, col=fincol)],
             belly_fins=[dict(t=(0.56, 0.8), n=10, h=45, prof="round", lean=0.3, col=fincol),
                         dict(t=(0.24, 0.3), n=6, h=48, prof="round", lean=0.5, col=fincol, front=True)],
             tail=dict(type="rounded", len=115, h=75, col=(fincol[0], fincol[0], fincol[1])),
             pec=dict(t=0.2, v=0.2, size=80, ang=10, spread=1.2, col=fincol),
             eye=dict(t=0.1, v=0.72, r=15, iris=GOLD_IRIS), gill=0.2, gill_bow=0.1,
             mouth=dict(len=0.07, slope=0.1, lips="#8a7a5a"), hl_v=0.6)
    d.update(kw)
    return d


def shark(id, namn, latin, vatten, body, **kw):
    d = dict(id=id, namn=namn, latin=latin, vatten=vatten,
             ped_x=280, top=95, bot=85, tm=0.33, blunt=1.05, ped=22, taper=0.85, nose_off=-6, nose_cap=0.8, nose_r=0.03,
             body=body, scales=(6, 0.0), gill=0, slits=(5, 0.2, 0.9), sheen=0.4,
             back_fins=[dict(t=(0.34, 0.44), n=8, h=95, prof="tri", lean=0.55, col=("#3a4048", "#6a7078"), op=(0.97, 0.9), norays=True),
                        dict(t=(0.7, 0.78), n=6, h=60, prof="tri", lean=0.55, col=("#3a4048", "#6a7078"), op=(0.97, 0.9), norays=True)],
             belly_fins=[dict(t=(0.6, 0.67), n=6, h=50, prof="tri", lean=0.6, col=("#6a7078", "#9aa0a8"), op=(0.97, 0.9), norays=True)],
             tail=dict(type="hetero", len=210, h=150, lower=0.45, col=("#3a4048", "#4a5058", "#5a6068"), op=0.97, ray="rgba(0,0,0,0)"),
             pec=dict(t=0.27, v=0.75, size=130, ang=35, spread=0.35, col=("#3a4048", "#6a7078"), op=(0.97, 0.9), ray="rgba(0,0,0,0)"),
             eye=dict(t=0.1, v=0.35, r=13, iris=("#c8d0b0", "#6a7a50", "#1a2010"), pupil=0.7),
             mouth=dict(len=0.08, slope=0.25, drop=36, back=0.06))
    d.update(kw)
    return d


def ray(id, namn, latin, vatten, cols, **kw):
    d = dict(id=id, namn=namn, latin=latin, vatten=vatten, kind="ray", cols=cols)
    d.update(kw)
    return d


NYA = [
# ================= SÖTVATTEN / BRÄCKT =================
like("braxen", id="bjorkna", namn="Björkna", latin="Blicca bjoerkna", vatten="söt & bräckt",
     top=185, bot=170, body=SILVER,
     belly_fins=[fin("braxen", 0, col=("#7a8084", "#c0c6c8")), fin("braxen", 1, col=("#c8603a", "#eaa080"))],
     pec=dict(t=0.21, v=0.65, size=105, ang=25, col=("#c8603a", "#eaa080")),
     eye=dict(t=0.11, v=0.32, r=26, iris=SILVER_IRIS), mouth=dict(len=0.05, slope=0.25, drop=6)),

like("id", id="stam", namn="Stäm", latin="Leuciscus leuciscus", vatten="söt & bräckt",
     top=108, bot=98, body=[(0, "#26343c"), (0.25, "#4e626c"), (0.48, "#bcc6c8"), (0.72, "#e8ecec"), (1, "#f7f8f8")],
     belly_fins=[fin("id", 0, col=("#c8b890", "#ece4cc")), fin("id", 1, col=("#d0b880", "#f0e4c0"))],
     pec=dict(t=0.2, v=0.65, size=85, ang=20, col=("#c8b080", "#ece0c0")),
     eye=dict(t=0.1, v=0.35, r=21, iris=("#f0e070", "#b89a30", "#4a3a10")), mouth=dict(len=0.05, slope=0.2, drop=4)),

like("mort", id="vimma", namn="Vimma", latin="Vimba vimba", vatten="söt & bräckt",
     top=130, bot=118, nose_off=16, body=[(0, "#1e2a36"), (0.25, "#3e4e5e"), (0.48, "#a8b4ba"), (0.72, "#e4e8e8"), (1, "#f6f4f0")],
     belly_fins=[fin("mort", 0, t=(0.6, 0.85), n=16, col=("#b0aa90", "#e8e4d4")), fin("mort", 1, col=("#d0b060", "#f0d898"))],
     pec=dict(t=0.2, v=0.65, size=90, ang=20, col=("#d0b060", "#f0d898")),
     eye=dict(t=0.11, v=0.35, r=19, iris=SILVER_IRIS), mouth=dict(len=0.05, slope=0.25, drop=16, back=0.01)),

like("braxen", id="faren", namn="Faren", latin="Ballerus ballerus", vatten="söt & bräckt",
     top=165, bot=150, nose_off=0, body=[(0, "#22303a"), (0.25, "#485a66"), (0.5, "#b4bec2"), (0.75, "#e6eaea"), (1, "#f6f6f4")],
     belly_fins=[fin("braxen", 0, t=(0.48, 0.93), col=("#7a8288", "#c8ccd0")), fin("braxen", 1, col=("#8a9094", "#d0d4d6"))],
     eye=dict(t=0.11, v=0.33, r=24, iris=SILVER_IRIS), mouth=dict(len=0.05, slope=-0.3)),

like("ruda", id="silverruda", namn="Silverruda", latin="Carassius gibelio", vatten="söt & bräckt",
     top=180, bot=160, body=[(0, "#2a3236"), (0.25, "#566064"), (0.5, "#a8acaa"), (0.75, "#dcdcd6"), (1, "#f0eee8")],
     back_fins=[dict(t=(0.4, 0.8), n=18, h=100, prof="tri", lean=0.3, col=("#3a4246", "#8a9294"))],
     belly_fins=[fin("ruda", 0, col=GREYFIN), fin("ruda", 1, col=GREYFIN)],
     tail=dict(type="forked", len=170, h=150, fork=0.4, col=("#3a4246", "#4a5256", "#5a6266")),
     pec=dict(t=0.2, v=0.65, size=100, ang=22, col=GREYFIN), eye=dict(t=0.11, v=0.35, r=20, iris=SILVER_IRIS)),

like("gronling", id="nissoga", namn="Nissöga", latin="Cobitis taenia", vatten="söt & bräckt",
     top=55, bot=50, body=[(0, "#6a5a3a"), (0.3, "#a8946a"), (0.6, "#d8caa4"), (0.85, "#eee6d0"), (1, "#f4efe2")],
     pattern=[("spots", 15, "#2a2010", (9, 13), (0.15, 0.97), (-0.05, 0.12), None, 0.85),
              ("spots", 60, "#4a3a20", (3, 6), (0.05, 1.0), (-1, -0.4), None, 0.7), ("stripe", -0.15, 4, "#3a2a14", 0.5, (0.02, 0.12))],
     barbels=[("snout", 10, 2.5, "#7a6a44"), ("corner", 12, 2.5, "#7a6a44")]),

like("storspigg", id="smaspigg", namn="Småspigg", latin="Pungitius pungitius", vatten="söt, bräckt & salt",
     top=95, bot=95, ped=10, body=[(0, "#2a301a"), (0.3, "#4e5a30"), (0.55, "#8a8a58"), (0.8, "#c8c4a0"), (1, "#e4e0cc")],
     pattern=[("mottle", 20, "#1e2410", (10, 18), (-1, 0.3), 0.45)],
     back_fins=[dict(t=(0.3, 0.55), n=9, h=30, prof="spines", lean=0.2, col=("#4a5030", "#b8b890"), op=(0.95, 0.9), norays=True),
                dict(t=(0.6, 0.86), n=10, h=50, prof="round", lean=0.3, col=("#4a5030", "#b8b890"), op=(0.6, 0.3))],
     belly_fins=[fin("storspigg", 0), fin("storspigg", 1, h=40)],
     eye=dict(t=0.11, v=0.4, r=24, iris=GOLD_IRIS)),

like("stensimpa", id="bergsimpa", namn="Bergsimpa", latin="Cottus poecilopus", vatten="söt",
     body=[(0, "#26241a"), (0.3, "#4a4430"), (0.6, "#857854"), (0.85, "#c8bc9a"), (1, "#e0d8c0")],
     pattern=[("bars", [(0.35 + 0.15 * i, 28, 0.6) for i in range(4)], "#14120a", 0.6), ("mottle", 30, "#1a160e", (10, 20), (-1, 0.4), 0.5)],
     belly_fins=[fin("stensimpa", 0), fin("stensimpa", 1, h=75, col=("#8a6a4a", "#d8b090"), spots=("#2a1a0e", 6, 4))]),

like("rotsimpa", id="hornsimpa", namn="Hornsimpa", latin="Myoxocephalus quadricornis", vatten="bräckt & söt",
     top=110, bot=85, body=[(0, "#2a2a24"), (0.3, "#4e4c40"), (0.55, "#7e7a66"), (0.75, "#b8b09a"), (1, "#e0dccc")],
     pattern=[("mottle", 45, "#1a1a14", (14, 26), (-1, 0.4), 0.55),
              ("tubercles", 4, "#3a3a2c", (-0.95, -0.85), 8)],
     pec=dict(t=0.22, v=0.15, size=130, ang=10, spread=1.35, col=("#4e4c40", "#a8a490"), op=(0.85, 0.5), spots=("#1a1a14", 12, 5)),
     eye=dict(t=0.1, v=0.8, r=15, iris=GOLD_IRIS)),

like("roding", id="kanadaroding", namn="Kanadaröding", latin="Salvelinus namaycush", vatten="söt (inplanterad)",
     top=110, bot=105, body=[(0, "#1e2a2a"), (0.25, "#3e5250"), (0.5, "#7a8a80"), (0.75, "#c8ccc0"), (1, "#eeeee6")],
     pattern=[("spots", 140, "#e8e8d0", (4, 7), (0.0, 1.0), (-1, 0.4), None, 0.75)],
     belly_fins=[fin("roding", 0, col=("#a88a60", "#d8c0a0")), fin("roding", 1, col=("#a88a60", "#d8c0a0"))],
     tail=dict(type="forked", len=170, h=130, fork=0.55, col=("#2e3e3a", "#3e4e4a", "#5a5a50"), spots=("#e8e8d0", 30, 4)),
     pec=dict(t=0.2, v=0.6, size=90, ang=15, col=("#a88a60", "#d8c0a0"))),

dict(id="stor", namn="Stör", latin="Acipenser oxyrinchus", vatten="salt, bräckt & söt (mycket sällsynt)",
     ped_x=250, top=92, bot=82, tm=0.42, blunt=1.25, ped=26, taper=0.8, nose_off=-14, nose_cap=0.4,
     body=[(0, "#2a2e2a"), (0.3, "#545a50"), (0.55, "#8a8c7c"), (0.78, "#c8c8b8"), (1, "#eeeee6")],
     pattern=[("scutes", [-0.9, -0.1, 0.7], 13, "#dcd8c4", 17)], scales=(6, 0.0),
     back_fins=[dict(t=(0.8, 0.9), n=8, h=65, prof="tri", lean=0.5, col=("#3a3e38", "#7a7e70"))],
     belly_fins=[dict(t=(0.82, 0.91), n=7, h=55, prof="tri", lean=0.5, col=("#5a5e54", "#a8aa9a")),
                 dict(t=(0.68, 0.73), n=6, h=50, prof="tri", lean=0.6, col=("#5a5e54", "#a8aa9a"))],
     tail=dict(type="hetero", len=200, h=110, lower=0.5, col=("#3a3e38", "#4a4e46", "#5a5e54")),
     pec=dict(t=0.24, v=0.7, size=95, ang=25, spread=0.6, col=("#4a4e46", "#9a9c8c")),
     eye=dict(t=0.15, v=0.45, r=10, iris=DARK_IRIS), gill=0.21, gill_bow=0.1,
     mouth=dict(len=0.06, slope=0.0, drop=55, back=0.15),
     barbels=[("snout", 20, 3, "#8a8c7c")]),

dict(id="backnejonoga", namn="Bäcknejonöga", latin="Lampetra planeri", vatten="söt",
     ped_x=120, top=48, bot=45, tm=0.4, blunt=0.6, ped=10, taper=0.7, nose_off=4,
     body=[(0, "#3a3424"), (0.3, "#6a5e40"), (0.6, "#9a8e6a"), (0.85, "#d0c8aa"), (1, "#e8e2cc")],
     scales=(8, 0.0), gill=0, pores=(7, 0.11), sheen=0.4,
     back_fins=[dict(t=(0.55, 0.72), n=10, h=26, prof="round", lean=0.2, col=("#5a5038", "#a89a70"), norays=True),
                dict(t=(0.76, 1.0), n=14, h=32, prof="rear", lean=0.2, col=("#5a5038", "#a89a70"), norays=True)],
     belly_fins=[dict(t=(0.85, 1.0), n=8, h=20, prof="round", lean=0.2, col=("#7a6e50", "#b8ac88"), norays=True)],
     tail=dict(type="rounded", len=50, h=34, col=("#5a5038", "#6a5e40", "#7a6e50")),
     eye=dict(t=0.06, v=0.5, r=8, iris=DARK_IRIS), mouth=dict(sucker=26)),

dict(id="flodnejonoga", namn="Flodnejonöga", latin="Lampetra fluviatilis", vatten="bräckt & söt",
     ped_x=120, top=55, bot=52, tm=0.4, blunt=0.6, ped=10, taper=0.7, nose_off=4,
     body=[(0, "#2a3440"), (0.3, "#56667a"), (0.6, "#a8b2bc"), (0.85, "#e0e4e8"), (1, "#f2f4f6")],
     scales=(8, 0.0), gill=0, pores=(7, 0.11), sheen=0.5,
     back_fins=[dict(t=(0.55, 0.72), n=10, h=30, prof="round", lean=0.2, col=("#3a4654", "#8a96a2"), norays=True),
                dict(t=(0.76, 1.0), n=14, h=36, prof="rear", lean=0.2, col=("#3a4654", "#8a96a2"), norays=True)],
     belly_fins=[dict(t=(0.85, 1.0), n=8, h=22, prof="round", lean=0.2, col=("#6a7684", "#b8c0c8"), norays=True)],
     tail=dict(type="rounded", len=55, h=36, col=("#3a4654", "#4a5664", "#5a6674")),
     eye=dict(t=0.06, v=0.5, r=9, iris=SILVER_IRIS), mouth=dict(sucker=30)),

dict(id="havsnejonoga", namn="Havsnejonöga", latin="Petromyzon marinus", vatten="salt, bräckt & söt",
     ped_x=110, top=62, bot=58, tm=0.4, blunt=0.6, ped=12, taper=0.7, nose_off=4,
     body=[(0, "#2a2a1e"), (0.3, "#5a5438"), (0.6, "#8a8460"), (0.85, "#c8c4a8"), (1, "#e6e2d2")],
     pattern=[("mottle", 60, "#1a180e", (12, 22), (-1, 0.4), 0.6)], scales=(8, 0.0), gill=0, pores=(7, 0.11),
     back_fins=[dict(t=(0.52, 0.7), n=10, h=34, prof="round", lean=0.2, col=("#4a4430", "#8a8460"), norays=True),
                dict(t=(0.74, 1.0), n=14, h=42, prof="rear", lean=0.2, col=("#4a4430", "#8a8460"), norays=True)],
     belly_fins=[dict(t=(0.85, 1.0), n=8, h=24, prof="round", lean=0.2, col=("#6a6448", "#a8a280"), norays=True)],
     tail=dict(type="rounded", len=60, h=40, col=("#4a4430", "#5a5438", "#6a6448")),
     eye=dict(t=0.06, v=0.5, r=10, iris=GOLD_IRIS), mouth=dict(sucker=36)),

# ================= TORSKFISKAR =================
like("vitling", id="glyskolja", namn="Glyskolja", latin="Trisopterus esmarkii", vatten="salt",
     top=95, bot=95, body=[(0, "#4a4436"), (0.25, "#7a705a"), (0.5, "#c0bca8"), (0.72, "#e8e6de"), (1, "#f8f8f4")],
     pattern=[("blotch", 0.26, -0.05, 10, "#141414", 0.8)],
     eye=dict(t=0.11, v=0.45, r=27, iris=SILVER_IRIS), mouth=dict(len=0.08, slope=-0.05), barbels=[("chin", 8, 2, "#8a8470")]),

like("torsk", id="skaggtorsk", namn="Skäggtorsk", latin="Trisopterus luscus", vatten="salt",
     top=145, bot=140, body=[(0, "#4a2e18"), (0.3, "#9a6438"), (0.55, "#cc9a66"), (0.8, "#ecd8bc"), (1, "#f6eee0")],
     pattern=[("bars", [(0.32 + 0.16 * i, 46, 0.7) for i in range(4)], "#5a3018", 0.4), ("blotch", 0.27, 0.15, 12, "#141010", 0.8)],
     barbels=[("chin", 46, 4.5, "#9a6438")], eye=dict(t=0.1, v=0.45, r=24, iris=("#e0c890", "#8a6a3a", "#2a1a0a"))),

like("torsk", id="smatorsk", namn="Småtorsk", latin="Trisopterus minutus", vatten="salt",
     top=105, bot=100, body=[(0, "#4a3420"), (0.3, "#8a6a44"), (0.55, "#c8b090"), (0.8, "#ece2d0"), (1, "#f8f4ec")],
     pattern=[("blotch", 0.27, 0.12, 9, "#141010", 0.7)], barbels=[("chin", 24, 3, "#8a6a44")],
     eye=dict(t=0.1, v=0.45, r=23, iris=SILVER_IRIS)),

like("langa", id="brosme", namn="Brosme", latin="Brosme brosme", vatten="salt",
     ped_x=240, top=95, bot=88, body=[(0, "#3a2a1a"), (0.3, "#6a5030"), (0.6, "#a08458"), (0.85, "#d8c8a4"), (1, "#ece4d0")],
     pattern=[("mottle", 20, "#2a1e10", (12, 20), (-1, 0.2), 0.3)],
     back_fins=[dict(t=(0.28, 0.98), n=34, h=50, prof="long", lean=0.25, col=("#4a3820", "#8a7048"), edge="rgba(20,15,10,0.8)")],
     belly_fins=[dict(t=(0.45, 0.98), n=26, h=46, prof="long", lean=0.25, col=("#6a5434", "#a8906a"), edge="rgba(20,15,10,0.8)"),
                 dict(t=(0.2, 0.23), n=4, h=40, prof="tri", lean=0.6, col=("#8a7650", "#c8b890"), front=True)],
     tail=dict(type="rounded", len=100, h=85, col=("#4a3820", "#5a4428", "#6a5030"), edge="rgba(240,235,220,0.8)")),

like("sej", id="kummel", namn="Kummel", latin="Merluccius merluccius", vatten="salt",
     ped_x=260, top=90, bot=84, body=[(0, "#2a3238"), (0.25, "#566068"), (0.5, "#a8b0b4"), (0.75, "#e0e4e4"), (1, "#f6f6f4")],
     pattern=[("line", -0.1, "#2a3238", 3, 0.5, None)],
     back_fins=[dict(t=(0.3, 0.38), n=7, h=70, prof="tri", lean=0.35, col=("#2e363c", "#7a8288")),
                dict(t=(0.42, 0.95), n=26, h=50, prof="long", lean=0.25, col=("#2e363c", "#7a8288"))],
     belly_fins=[dict(t=(0.44, 0.95), n=24, h=46, prof="long", lean=0.25, col=("#7a8288", "#c8ccd0")),
                 dict(t=(0.22, 0.26), n=5, h=45, prof="tri", lean=0.6, col=("#9aa0a4", "#dcdee0"), front=True)],
     tail=dict(type="truncate", len=125, h=95, col=("#2e363c", "#3e464c", "#4e565c")),
     eye=dict(t=0.11, v=0.45, r=20, iris=("#e0e8e8", "#8a9a9a", "#2a3434")), mouth=dict(len=0.13, slope=-0.05)),

like("langa", id="blalanga", namn="Blålånga", latin="Molva dypterygia", vatten="salt",
     top=70, bot=66, body=[(0, "#262c30"), (0.3, "#4a545a"), (0.6, "#7e888c"), (0.85, "#bcc2c4"), (1, "#dcdfe0")],
     pattern=[], barbels=[("chin", 10, 2.5, "#7e888c")], mouth=dict(len=0.09, slope=-0.04),
     eye=dict(t=0.075, v=0.5, r=15, iris=SILVER_IRIS)),

dict(id="paddtorsk", namn="Paddtorsk", latin="Raniceps raninus", vatten="salt",
     ped_x=280, top=105, bot=95, tm=0.2, blunt=0.5, ped=24, taper=0.75, nose_off=10,
     body=[(0, "#1a1612"), (0.3, "#3a3024"), (0.6, "#5a4a38"), (0.85, "#8a7a64"), (1, "#a89a84")],
     scales=(6, 0.0), sheen=0.3,
     back_fins=[dict(t=(0.24, 0.27), n=3, h=18, prof="round", lean=0.3, col=("#1a1612", "#3a3024")),
                dict(t=(0.32, 0.96), n=28, h=52, prof="long", lean=0.25, col=("#1a1612", "#4a3e30"), edge="rgba(230,220,200,0.6)")],
     belly_fins=[dict(t=(0.45, 0.96), n=22, h=46, prof="long", lean=0.25, col=("#1a1612", "#4a3e30"), edge="rgba(230,220,200,0.6)"),
                 dict(t=(0.17, 0.19), n=3, h=70, prof="tri", lean=0.5, col=("#e8e0d0", "#f4f0e8"), front=True)],
     tail=dict(type="rounded", len=105, h=80, col=("#1a1612", "#2a241c", "#3a3024"), edge="rgba(230,220,200,0.7)"),
     pec=dict(t=0.2, v=0.25, size=70, ang=10, col=("#2a241c", "#5a4a38")),
     eye=dict(t=0.09, v=0.6, r=13, iris=GOLD_IRIS), gill=0.18, gill_bow=0.1,
     mouth=dict(len=0.11, slope=0.08, lips="#e8e0d0"), barbels=[("chin", 14, 3, "#5a4a38")]),

like("vitling", id="kolmule", namn="Kolmule", latin="Micromesistius poutassou", vatten="salt",
     top=82, bot=80, body=[(0, "#2a3440"), (0.25, "#56687a"), (0.5, "#b4bec8"), (0.75, "#e6eaee"), (1, "#f8f8fa")],
     pattern=[],
     back_fins=[dict(t=(0.36, 0.44), n=7, h=55, prof="tri", lean=0.3, col=("#3a4654", "#8a96a2")),
                dict(t=(0.52, 0.64), n=9, h=45, prof="round", lean=0.3, col=("#3a4654", "#8a96a2")),
                dict(t=(0.74, 0.86), n=9, h=42, prof="round", lean=0.3, col=("#3a4654", "#8a96a2"))],
     tail=dict(type="forked", len=135, h=100, fork=0.3, col=("#3a4654", "#4a5664", "#5a6674")),
     eye=dict(t=0.11, v=0.45, r=23, iris=SILVER_IRIS), mouth=dict(len=0.08, slope=-0.12)),

like("langa", id="fyrtommad_skarlanga", namn="Fyrtömmad skärlånga", latin="Enchelyopus cimbrius", vatten="salt",
     top=62, bot=58, body=[(0, "#3a2a1e"), (0.3, "#6a4e36"), (0.6, "#a08060"), (0.85, "#d4c0a4"), (1, "#ece0d0")],
     pattern=[("mottle", 20, "#2a1a10", (10, 16), (-1, 0.2), 0.3)],
     back_fins=[dict(t=(0.22, 0.34), n=14, h=14, prof="long", lean=0.1, col=("#4a3828", "#8a7058"), rw=1.2),
                dict(t=(0.36, 0.97), n=28, h=40, prof="long", lean=0.25, col=("#4a3828", "#8a7058"))],
     barbels=[("chin", 26, 3, "#6a4e36"), ("snout", 20, 3, "#6a4e36"), ("snout", 14, 2.5, "#6a4e36")],
     eye=dict(t=0.075, v=0.5, r=12, iris=GOLD_IRIS)),

# ================= PLATTFISKAR =================
like("piggvar", id="slatvar", namn="Slätvar", latin="Scophthalmus rhombus", vatten="salt",
     top=215, bot=205, body=[(0, "#4a4232"), (0.3, "#6e644c"), (0.6, "#887c60"), (1, "#7a7056")],
     pattern=[("mottle", 50, "#2e281a", (10, 20), (-1, 1), 0.4), ("spots", 70, "#2a2418", (3, 6), (0.12, 0.95), (-0.9, 0.9), None, 0.6),
              ("spots", 25, "#d8ccaa", (3, 6), (0.12, 0.95), (-0.9, 0.9), None, 0.5)]),

like("rodspatta", id="bergskadda", namn="Bergskädda", latin="Microstomus kitt", vatten="salt",
     top=190, bot=180, body=[(0, "#6a4a2a"), (0.3, "#8e6a40"), (0.6, "#a8845a"), (1, "#987650")],
     pattern=[("mottle", 50, "#4a2e18", (12, 24), (-1, 1), 0.45), ("spots", 30, "#e8c880", (4, 8), (0.12, 0.95), (-0.85, 0.85), None, 0.6)],
     eye=dict(t=0.09, v=0.35, r=14, iris=GOLD_IRIS, second=(0.12, 0.0)), mouth=dict(len=0.03, slope=0.3, drop=-6)),

like("sjotunga", id="rodtunga", namn="Rödtunga", latin="Glyptocephalus cynoglossus", vatten="salt",
     top=135, bot=130, body=[(0, "#5a4a3a"), (0.3, "#7e6a54"), (0.6, "#968066"), (1, "#88745c")],
     pattern=[("mottle", 20, "#4a382a", (12, 20), (-1, 1), 0.25)],
     back_fins=[dict(t=(0.06, 0.97), n=46, h=42, prof="long", lean=0.15, col=("#5a4a3a", "#9a8670"), rw=1.3)],
     belly_fins=[dict(t=(0.2, 0.97), n=38, h=40, prof="long", lean=0.15, col=("#5a4a3a", "#9a8670"), rw=1.3)],
     pec=dict(t=0.2, v=-0.2, size=50, ang=0, col=("#2a2018", "#4a3a2a"), op=(0.9, 0.8)),
     tail=dict(type="rounded", len=100, h=70, col=("#5a4a3a", "#6e5c48", "#7e6a54")),
     eye=dict(t=0.075, v=0.45, r=15, iris=GOLD_IRIS, second=(0.11, 0.1)), mouth=dict(len=0.04, slope=0.2, drop=4)),

like("skrubbskadda", id="lerskadda", namn="Lerskädda", latin="Hippoglossoides platessoides", vatten="salt",
     top=165, bot=158, body=[(0, "#5a4a36"), (0.3, "#7e6a50"), (0.6, "#987e60"), (1, "#8a7456")],
     pattern=[("spots", 90, "#4a3624", (2, 4), (0.08, 0.97), (-0.95, 0.95), None, 0.6)],
     eye=dict(t=0.09, v=0.4, r=17, iris=GOLD_IRIS, second=(0.13, 0.05)), mouth=dict(len=0.1, slope=0.15, drop=-2)),

like("skrubbskadda", id="sandskadda", namn="Sandskädda", latin="Limanda limanda", vatten="salt",
     top=180, bot=172, body=[(0, "#6a5a3e"), (0.3, "#8e7a58"), (0.6, "#a89270"), (1, "#9a8464")],
     pattern=[("spots", 60, "#5a4630", (3, 6), (0.08, 0.97), (-0.95, 0.95), None, 0.5), ("spots", 15, "#e8b070", (4, 7), (0.1, 0.95), (-0.8, 0.8), None, 0.6),
              ("stripe", -0.28, 4, "#3a2a1a", 0.45, (0.18, 0.4)), ("stripe", -0.02, 4, "#3a2a1a", 0.45, (0.4, 1.0))],
     eye=dict(t=0.09, v=0.4, r=15, iris=GOLD_IRIS, second=(0.13, 0.05))),

like("piggvar", id="glasvar", namn="Glasvar", latin="Lepidorhombus whiffiagonis", vatten="salt",
     top=165, bot=160, body=[(0, "#7a6a4e"), (0.3, "#a08e6e"), (0.6, "#b8a888"), (1, "#ac9c7e")],
     pattern=[("spots", 30, "#5a4a32", (5, 9), (0.12, 0.95), (-0.9, 0.9), None, 0.45)],
     eye=dict(t=0.1, v=0.25, r=20, iris=GOLD_IRIS, second=(0.13, 0.55)), mouth=dict(len=0.12, slope=0.15, drop=-4)),

# ================= SILLFISKAR / MAKRILLER =================
like("sill", id="majfisk", namn="Majfisk", latin="Alosa alosa", vatten="salt & bräckt (sällsynt)",
     top=125, bot=135, pattern=[("band", -0.35, 30, "#d8b860", 0.3), ("blotch", 0.27, -0.3, 20, "#141820", 0.9)]),

like("sill", id="staksill", namn="Staksill", latin="Alosa fallax", vatten="salt & bräckt",
     top=115, bot=125, pattern=[("band", -0.35, 30, "#d8b860", 0.3)] + [("blotch", 0.27 + 0.09 * i, -0.35, 15, "#141820", 0.85) for i in range(6)]),

like("skarpsill", id="ansjovis", namn="Ansjovis", latin="Engraulis encrasicolus", vatten="salt",
     top=72, bot=72, nose_off=-10, body=[(0, "#1e3e4a"), (0.25, "#3e6a74"), (0.42, "#a8c0c0"), (0.55, "#dfe8e6"), (1, "#f8f8f6")],
     pattern=[("stripe", 0.0, 12, "#c8d8dc", 0.8, (0.15, 1.0))],
     eye=dict(t=0.1, v=0.2, r=20, iris=SILVER_IRIS), mouth=dict(len=0.15, slope=0.06, drop=14, back=0.02)),

like("sill", id="sardin", namn="Sardin", latin="Sardina pilchardus", vatten="salt (sällsynt)",
     top=105, bot=110, body=[(0, "#1e4a52"), (0.2, "#3c7078"), (0.36, "#9abcbc"), (0.5, "#dde8e6"), (0.75, "#f2f4f2"), (1, "#fafafa")],
     pattern=[("dots", -0.35, 8, "#14262c", 6, (0.25, 0.85)), ("dots", -0.05, 6, "#14262c", 5, (0.35, 0.8))]),

like("makrill", id="taggmakrill", namn="Taggmakrill", latin="Trachurus trachurus", vatten="salt",
     top=100, bot=96, ped=14, body=[(0, "#1e2e36"), (0.25, "#3e5a64"), (0.45, "#9ab0b4"), (0.6, "#dce4e4"), (1, "#f8f8f6")],
     pattern=[("scutes", [-0.05], 26, "#8a9a9c", 12), ("blotch", 0.21, -0.45, 8, "#141818", 0.7)],
     finlets=None, eye=dict(t=0.1, v=0.35, r=24, iris=SILVER_IRIS),
     back_fins=[dict(t=(0.33, 0.45), n=8, h=60, prof="spiny", lean=0.25, col=("#2e3e46", "#8aa0a6"), op=(0.85, 0.4)),
                dict(t=(0.48, 0.95), n=22, h=40, prof="long", lean=0.3, col=("#2e3e46", "#8aa0a6"))],
     belly_fins=[dict(t=(0.55, 0.95), n=18, h=36, prof="long", lean=0.3, col=("#a8b4b8", "#e8ecec")),
                 dict(t=(0.33, 0.37), n=5, h=40, prof="tri", lean=0.7, col=("#a8b4b8", "#e8ecec"), front=True)]),

# ================= LÄPPFISKAR =================
like("berggylta", id="stensnultra", namn="Stensnultra", latin="Ctenolabrus rupestris", vatten="salt",
     top=105, bot=92, body=[(0, "#5a3a20"), (0.3, "#9a6a3a"), (0.6, "#c8985a"), (0.85, "#e8d0a4"), (1, "#f2e6d0")],
     pattern=[("blotch", 0.97, -0.75, 13, "#141010", 0.85), ("mottle", 20, "#6a4024", (12, 20), (-1, 0.3), 0.3)],
     back_fins=[dict(t=(0.25, 0.9), n=24, h=55, prof="long", lean=0.25, scallop=0.15, col=("#6a4424", "#b8885a"), blotch=(0.08, "rgba(15,10,8,0.85)"))]),

like("berggylta", id="skarsnultra", namn="Skärsnultra", latin="Symphodus melops", vatten="salt",
     top=125, bot=110, body=[(0, "#2e3a24"), (0.3, "#5a6a38"), (0.6, "#9a8a4a"), (0.85, "#d0b47a"), (1, "#e8d8b0")],
     pattern=[("blotch", 0.93, 0.0, 15, "#141410", 0.85), ("stripe", 0.15, 4, "#4a90b0", 0.6, (0.04, 0.2)), ("stripe", 0.35, 4, "#4a90b0", 0.6, (0.04, 0.2)),
              ("mottle", 30, "#2a3418", (12, 20), (-1, 0.3), 0.35)],
     tail=dict(type="truncate", len=125, h=100, col=("#3a4a28", "#4e6a38", "#6a7a3a"))),

like("berggylta", id="grassnultra", namn="Grässnultra", latin="Centrolabrus exoletus", vatten="salt",
     top=100, bot=88, body=[(0, "#4a2e1e"), (0.3, "#8a5030"), (0.6, "#b87a4a"), (0.85, "#e0c0a0"), (1, "#f0e2d0")],
     pattern=[("stripe", 0.25, 5, "#5a9ab8", 0.5, (0.03, 0.18))],
     tail=dict(type="truncate", len=120, h=90, col=("#8a5030", "#5a2e1a", "#b87a4a"), edge="rgba(30,20,15,0.7)")),

like("berggylta", id="blagylta", namn="Blågylta", latin="Labrus mixtus", vatten="salt",
     ped_x=300, top=110, bot=98, body=[(0, "#1e3a78"), (0.25, "#3a6ab0"), (0.42, "#e8902a"), (0.7, "#f0b050"), (1, "#f4d090")],
     pattern=[("stripe", -0.35, 10, "#3a70c8", 0.8, (0.03, 0.6)), ("stripe", 0.3, 8, "#3a70c8", 0.7, (0.03, 0.3))],
     back_fins=[dict(t=(0.25, 0.9), n=24, h=60, prof="long", lean=0.25, scallop=0.15, col=("#2a5aa8", "#e8902a"), op=(0.9, 0.7))],
     belly_fins=[fin("berggylta", 0, col=("#e8902a", "#3a70c8")), fin("berggylta", 1, col=("#e8902a", "#3a70c8"))],
     tail=dict(type="rounded", len=130, h=95, col=("#e8902a", "#3a70c8", "#e8902a")),
     pec=dict(t=0.22, v=0.15, size=85, ang=10, col=("#e8a040", "#f8d090"))),

# ================= SMÖRBULTAR =================
goby("sandstubb", "Sandstubb", "Pomatoschistus minutus", "salt & bräckt",
     [(0, "#8a7a5a"), (0.3, "#b8a682"), (0.6, "#dccca8"), (0.85, "#eee4cc"), (1, "#f6f0e2")],
     [("spots", 60, "#5a4a30", (2, 4), (0.05, 1.0), (-1, 0.2), None, 0.7), ("dots", 0.05, 4, "#4a3a24", 6, (0.35, 0.92))],
     ("#a89a78", "#e8dec8"), back_fins=[dict(t=(0.33, 0.47), n=6, h=55, prof="round", lean=0.3, col=("#a89a78", "#e8dec8"), blotch=(0.95, "rgba(20,20,40,0.85)")),
                                        dict(t=(0.52, 0.8), n=12, h=50, prof="round", lean=0.3, col=("#a89a78", "#e8dec8"))]),
goby("lerstubb", "Lerstubb", "Pomatoschistus microps", "salt & bräckt",
     [(0, "#6a5a40"), (0.3, "#9a8664"), (0.6, "#c8b894"), (0.85, "#e8dec8"), (1, "#f2ece0")],
     [("bars", [(0.35 + 0.1 * i, 14, 0.75) for i in range(7)], "#3a2c18", 0.5), ("spots", 40, "#4a3a24", (2, 4), (0.05, 1.0), (-1, 0.2), None, 0.6)],
     ("#8a7a5a", "#d8ccb0")),
goby("svart_smorbult", "Svart smörbult", "Gobius niger", "salt & bräckt",
     [(0, "#1a1612"), (0.3, "#3a3024"), (0.6, "#5e5040"), (0.85, "#8a7c68"), (1, "#a89a88")],
     [("mottle", 20, "#0e0c08", (10, 18), (-1, 0.4), 0.5)], ("#2a2420", "#6a5e50"), top=92, bot=82,
     back_fins=[dict(t=(0.33, 0.47), n=6, h=70, prof="round", lean=0.3, col=("#2a2420", "#6a5e50"), blotch=(0.1, "rgba(5,5,5,0.85)")),
                dict(t=(0.52, 0.8), n=12, h=60, prof="round", lean=0.3, col=("#2a2420", "#6a5e50"))]),
goby("svartmunnad_smorbult", "Svartmunnad smörbult", "Neogobius melanostomus", "bräckt & salt (invasiv)",
     [(0, "#3a3426"), (0.3, "#6a6046"), (0.6, "#9a9070"), (0.85, "#ccc4a8"), (1, "#e4dece")],
     [("mottle", 35, "#1e1a10", (10, 18), (-1, 0.4), 0.55)], ("#4a4230", "#9a9070"), top=100, bot=90, tm=0.2,
     back_fins=[dict(t=(0.3, 0.45), n=6, h=65, prof="round", lean=0.3, col=("#4a4230", "#9a9070"), blotch=(0.95, "rgba(5,5,5,0.9)")),
                dict(t=(0.5, 0.82), n=13, h=58, prof="round", lean=0.3, col=("#4a4230", "#9a9070"))],
     mouth=dict(len=0.08, slope=0.1, lips="#4a4230")),
goby("sjustralig_smorbult", "Sjustrålig smörbult", "Gobiusculus flavescens", "salt",
     [(0, "#5a3a24"), (0.3, "#9a6440"), (0.6, "#c8946a"), (0.85, "#e8ccb0"), (1, "#f4e8dc")],
     [("blotch", 0.97, 0.0, 12, "#141010", 0.85), ("dots", -0.3, 8, "#7ac0e0", 4, (0.3, 0.9)), ("mottle", 18, "#5a3420", (8, 14), (-1, 0.2), 0.4)],
     ("#a87a54", "#e8c8a8"), top=68, bot=62, tm=0.3, ped_x=280),

# ================= ÖVRIGA KUSTFISKAR =================
like("tanglake", id="tejstefisk", namn="Tejstefisk", latin="Pholis gunnellus", vatten="salt & bräckt",
     ped_x=170, top=60, bot=56, tm=0.3, blunt=0.7, ped=18,
     body=[(0, "#5a3a20"), (0.3, "#8a5a30"), (0.6, "#b8864e"), (0.85, "#dcc090"), (1, "#ecdcbc")],
     pattern=[("mottle", 30, "#4a2e18", (10, 18), (-1, 0.4), 0.45), ("ocelli", 11, "#140e08", "#f0e8d0", (0.12, 0.96), -0.85, 10),
              ("stripe", -0.2, 6, "#2a1a10", 0.6, (0.04, 0.12))],
     back_fins=[dict(t=(0.1, 1.0), n=50, h=26, prof="long", lean=0.15, col=("#6a4428", "#b08050"), rw=1.2)],
     belly_fins=[dict(t=(0.48, 1.0), n=26, h=24, prof="long", lean=0.15, col=("#8a5a30", "#c89a64"), rw=1.2)],
     tail=dict(type="rounded", len=70, h=50, col=("#6a4428", "#7a4e2c", "#8a5a30")),
     pec=dict(t=0.15, v=0.25, size=40, ang=10, col=("#8a5a30", "#c89a64")),
     eye=dict(t=0.06, v=0.6, r=10, iris=GOLD_IRIS), gill=0.13, mouth=dict(len=0.04, slope=0.15)),

dict(id="tobis", namn="Tobis", latin="Ammodytes tobianus", vatten="salt & bräckt",
     ped_x=220, top=50, bot=48, tm=0.45, blunt=1.2, ped=16, nose_off=-4, nose_cap=0.35,
     body=[(0, "#4a6a5a"), (0.25, "#7a9a8a"), (0.45, "#c8d8d0"), (0.7, "#eef2f0"), (1, "#fafafa")],
     scales=(6, 0.0), sheen=0.6, inner=0.45,
     back_fins=[dict(t=(0.38, 0.92), n=28, h=26, prof="long", lean=0.25, col=("#6a8a7a", "#c8d8d0"), op=(0.8, 0.4), rw=1.3)],
     belly_fins=[dict(t=(0.65, 0.92), n=14, h=22, prof="long", lean=0.25, col=("#c8d0cc", "#eef2f0"), op=(0.7, 0.3), rw=1.3)],
     tail=dict(type="forked", len=95, h=62, fork=0.6, col=("#6a8a7a", "#8aa89a", "#a8c0b4")),
     pec=dict(t=0.2, v=0.4, size=45, ang=10, col=("#a8c0b4", "#e8f0ec")),
     eye=dict(t=0.09, v=0.35, r=10, iris=SILVER_IRIS), gill=0.18, gill_bow=0.08,
     mouth=dict(len=0.07, slope=-0.2, drop=6)),

dict(id="tobiskung", namn="Tobiskung", latin="Hyperoplus lanceolatus", vatten="salt",
     ped_x=200, top=58, bot=55, tm=0.45, blunt=1.2, ped=17, nose_off=-4, nose_cap=0.35,
     body=[(0, "#2e5a5a"), (0.25, "#5a8a88"), (0.45, "#c0d4d2"), (0.7, "#eaf0f0"), (1, "#fafafa")],
     pattern=[("blotch", 0.03, -0.2, 9, "#142020", 0.8)], scales=(6, 0.0), sheen=0.6, inner=0.45,
     back_fins=[dict(t=(0.36, 0.92), n=28, h=28, prof="long", lean=0.25, col=("#4a7a78", "#c0d4d2"), op=(0.8, 0.4), rw=1.3)],
     belly_fins=[dict(t=(0.62, 0.92), n=14, h=24, prof="long", lean=0.25, col=("#c8d0cc", "#eef2f0"), op=(0.7, 0.3), rw=1.3)],
     tail=dict(type="forked", len=105, h=70, fork=0.6, col=("#4a7a78", "#6a9a98", "#9ab8b6")),
     pec=dict(t=0.2, v=0.4, size=50, ang=10, col=("#a8c0be", "#e8f0f0")),
     eye=dict(t=0.09, v=0.35, r=11, iris=SILVER_IRIS), gill=0.18, gill_bow=0.08,
     mouth=dict(len=0.08, slope=-0.2, drop=6)),

like("rotsimpa", id="oxsimpa", namn="Oxsimpa", latin="Taurulus bubalis", vatten="salt",
     top=105, bot=85, body=[(0, "#3a2a1a"), (0.3, "#6a4a2a"), (0.55, "#9a6a3a"), (0.75, "#c89a64"), (1, "#e8d0b0")],
     pattern=[("mottle", 50, "#2a3a1a", (12, 22), (-1, 0.5), 0.5), ("mottle", 20, "#a8401e", (10, 18), (-0.5, 0.5), 0.35)]),

like("knot", id="rodknot", namn="Rödknot", latin="Chelidonichthys lucerna", vatten="salt",
     body=[(0, "#8a2a1a"), (0.3, "#c84a2a"), (0.55, "#e07a4a"), (0.8, "#f0c0a0"), (1, "#f8e8dc")],
     pattern=[("line", -0.25, "#f0d0b0", 4, 0.5, "8 4")],
     back_fins=[dict(t=(0.24, 0.4), n=9, h=70, prof="spiny", lean=0.2, col=("#a83a22", "#e8906a"), op=(0.85, 0.5)),
                dict(t=(0.43, 0.88), n=18, h=50, prof="long", lean=0.3, col=("#b84a2a", "#f0a07a"))],
     belly_fins=[fin("knot", 0, col=("#e8b8a0", "#f8e4d8")), fin("knot", 1, col=("#e8b8a0", "#f8e4d8"))],
     tail=dict(type="truncate", len=125, h=90, col=("#a83a22", "#b84a2a", "#c85a34")),
     pec=dict(t=0.22, v=0.35, size=150, ang=12, spread=1.3, col=("#2a6a5a", "#4ab0e0"), op=(0.9, 0.7), spots=("#6ad0f0", 18, 6))),

dict(id="tangsnalla", namn="Tångsnälla", latin="Syngnathus typhle", vatten="salt & bräckt",
     ped_x=140, top=34, bot=32, tm=0.3, blunt=0.6, ped=9, taper=0.6, nose_off=0, nose_cap=0.3,
     body=[(0, "#2e3a1e"), (0.3, "#566a36"), (0.6, "#8a9a5a"), (0.85, "#c0c890"), (1, "#dcdcb4")],
     pattern=[("plates", 40, "rgba(30,40,15,0.6)", 0.5), ("mottle", 30, "#1e2812", (6, 10), (-1, 0.4), 0.4)],
     scales=(6, 0.0), gill=0.06, gill_bow=0.05,
     back_fins=[dict(t=(0.45, 0.6), n=14, h=20, prof="round", lean=0.1, col=("#566a36", "#a8b880"), op=(0.7, 0.4), rw=1.2)],
     belly_fins=[], tail=dict(type="rounded", len=36, h=22, col=("#566a36", "#6a7a40", "#7a8a4a")),
     pec=dict(t=0.08, v=0.1, size=18, ang=5, col=("#8a9a5a", "#c0c890")),
     beak=(70, 18, "#566a36", "tube"),
     eye=dict(t=0.03, v=0.4, r=8, iris=GOLD_IRIS), mouth=dict(len=0.0, slope=0.0)),

dict(id="storre_havsnal", namn="Större havsnål", latin="Syngnathus acus", vatten="salt",
     ped_x=110, top=30, bot=28, tm=0.3, blunt=0.6, ped=8, taper=0.6, nose_off=0, nose_cap=0.3,
     body=[(0, "#3a3020"), (0.3, "#6a5838"), (0.6, "#9a8a64"), (0.85, "#cac0a0"), (1, "#e2dcc4")],
     pattern=[("bars", [(0.05 + 0.06 * i, 9, 1.0) for i in range(16)], "#2a2014", 0.55), ("plates", 50, "rgba(30,25,15,0.5)", 0.5)],
     scales=(6, 0.0), gill=0.05, gill_bow=0.05,
     back_fins=[dict(t=(0.42, 0.56), n=14, h=18, prof="round", lean=0.1, col=("#6a5838", "#b8a880"), op=(0.7, 0.4), rw=1.2)],
     belly_fins=[], tail=dict(type="rounded", len=30, h=18, col=("#6a5838", "#7a6844", "#8a784e")),
     pec=dict(t=0.07, v=0.1, size=16, ang=5, col=("#9a8a64", "#cac0a0")),
     beak=(55, 13, "#6a5838", "tube"),
     eye=dict(t=0.025, v=0.4, r=7, iris=GOLD_IRIS), mouth=dict(len=0.0, slope=0.0)),

dict(id="mindre_havsnal", namn="Mindre havsnål", latin="Nerophis ophidion", vatten="salt & bräckt",
     ped_x=80, top=18, bot=17, tm=0.3, blunt=0.6, ped=3, taper=0.7, nose_off=0, nose_cap=0.3,
     body=[(0, "#2a3a1a"), (0.3, "#4e6a2e"), (0.6, "#7a9a48"), (0.85, "#b0c47a"), (1, "#d0dca8")],
     pattern=[("stripe", 0.0, 3, "#4aa0d0", 0.7, (0.01, 0.3)), ("stripe", -0.6, 3, "#4aa0d0", 0.5, (0.01, 0.2))],
     scales=(6, 0.0), gill=0.04, gill_bow=0.04, inner=0.4,
     back_fins=[dict(t=(0.3, 0.42), n=12, h=12, prof="round", lean=0.1, col=("#4e6a2e", "#a8c07a"), op=(0.7, 0.4), rw=1.0)],
     belly_fins=[], tail=dict(type="point", len=20, h=4, col=("#4e6a2e", "#4e6a2e", "#4e6a2e")),
     beak=(35, 8, "#4e6a2e", "tube"),
     eye=dict(t=0.02, v=0.4, r=5, iris=GOLD_IRIS), mouth=dict(len=0.0, slope=0.0)),

dict(id="ringbuk", namn="Ringbuk", latin="Liparis liparis", vatten="salt & bräckt",
     ped_x=250, top=88, bot=82, tm=0.22, blunt=0.45, ped=22, taper=0.6, nose_off=6,
     body=[(0, "#5a3a24"), (0.3, "#8a6040"), (0.6, "#b8906a"), (0.85, "#e0c8a8"), (1, "#f0e2d0")],
     pattern=[("stripe", -0.4, 10, "#5a3420", 0.4, (0.2, 1.0)), ("stripe", 0.2, 10, "#5a3420", 0.35, (0.2, 1.0))], scales=(6, 0.0), sheen=0.5,
     back_fins=[dict(t=(0.3, 0.99), n=34, h=48, prof="long", lean=0.2, col=("#6a4630", "#b89070"), op=(0.75, 0.4), rw=1.2)],
     belly_fins=[dict(t=(0.45, 0.99), n=26, h=42, prof="long", lean=0.2, col=("#8a6040", "#c8a888"), op=(0.75, 0.4), rw=1.2)],
     tail=dict(type="rounded", len=90, h=60, col=("#6a4630", "#7a5238", "#8a6040"), op=0.8),
     pec=dict(t=0.16, v=0.4, size=70, ang=20, spread=1.3, col=("#8a6040", "#d0b090"), op=(0.75, 0.4)),
     eye=dict(t=0.08, v=0.5, r=11, iris=DARK_IRIS), gill=0.13, gill_bow=0.06, mouth=dict(len=0.05, slope=0.1)),

dict(id="marulk", namn="Marulk", latin="Lophius piscatorius", vatten="salt",
     ped_x=330, top=110, bot=140, tm=0.2, blunt=0.42, ped=30, taper=0.55, nose_off=20, nose_cap=0.25,
     body=[(0, "#3a2e22"), (0.3, "#5e4c38"), (0.55, "#8a7458"), (0.8, "#b8a488"), (1, "#d8ccb8")],
     pattern=[("mottle", 50, "#2a1e14", (14, 28), (-1, 0.6), 0.5)], scales=(6, 0.0),
     back_fins=[dict(t=(0.18, 0.2), n=2, h=60, prof="spines", lean=0.2, col=("#5e4c38", "#8a7458"), op=(0.95, 0.9), norays=True),
                dict(t=(0.5, 0.68), n=12, h=60, prof="round", lean=0.3, col=("#3a2e22", "#7a6650"))],
     belly_fins=[dict(t=(0.6, 0.76), n=10, h=48, prof="round", lean=0.3, col=("#5e4c38", "#a89478"))],
     tail=dict(type="truncate", len=115, h=80, col=("#3a2e22", "#4a3c2c", "#5e4c38"), edge="rgba(20,15,10,0.8)"),
     pec=dict(t=0.36, v=0.6, size=110, ang=25, spread=1.2, col=("#5e4c38", "#a89478"), edge=None),
     lure=(110, "#7a6650"),
     eye=dict(t=0.15, v=0.85, r=13, iris=GOLD_IRIS), gill=0, mouth=dict(len=0.2, slope=-0.25, drop=12, lips="#d8c8a8")),

# ================= HAJAR, ROCKOR, HAVSMUS =================
shark("pigghaj", "Pigghaj", "Squalus acanthias", "salt",
      [(0, "#3a4048"), (0.3, "#5a6068"), (0.55, "#8a9098"), (0.75, "#d8dce0"), (1, "#f2f4f6")],
      pattern=[("spots", 22, "#e8ecf0", (5, 8), (0.25, 0.9), (-0.9, -0.3), None, 0.75)],
      back_fins=[dict(t=(0.36, 0.44), n=7, h=70, prof="tri", lean=0.55, col=("#3a4048", "#6a7078"), op=(0.97, 0.9), norays=True),
                 dict(t=(0.68, 0.75), n=6, h=55, prof="tri", lean=0.55, col=("#3a4048", "#6a7078"), op=(0.97, 0.9), norays=True),
                 dict(t=(0.35, 0.35), n=1, h=40, prof="spines", lean=0.3, col=("#c8ccd0", "#eef0f2"), op=(0.95, 0.9), norays=True),
                 dict(t=(0.67, 0.67), n=1, h=32, prof="spines", lean=0.3, col=("#c8ccd0", "#eef0f2"), op=(0.95, 0.9), norays=True)]),

shark("hagal", "Hågäl", "Galeus melastomus", "salt",
      [(0, "#5a4434"), (0.3, "#8a6a54"), (0.55, "#b09078"), (0.75, "#e0d0c0"), (1, "#f4ece4")],
      ped_x=240, top=70, bot=62, tm=0.3, ped=18,
      pattern=[("mottle", 26, "#2a1a10", (18, 30), (-1, 0.2), 0.55), ("spots", 20, "#f0e4d4", (4, 6), (0.2, 0.95), (-0.9, 0.1), None, 0.6)],
      back_fins=[dict(t=(0.6, 0.68), n=6, h=45, prof="tri", lean=0.5, col=("#5a4434", "#8a6a54"), op=(0.97, 0.9), norays=True, edge="rgba(250,245,240,0.8)"),
                 dict(t=(0.76, 0.83), n=6, h=40, prof="tri", lean=0.5, col=("#5a4434", "#8a6a54"), op=(0.97, 0.9), norays=True, edge="rgba(250,245,240,0.8)")],
      belly_fins=[dict(t=(0.72, 0.9), n=10, h=36, prof="round", lean=0.4, col=("#8a6a54", "#c0a890"), op=(0.97, 0.9), norays=True)],
      tail=dict(type="hetero", len=170, h=75, lower=0.55, col=("#5a4434", "#6a5040", "#8a6a54"), op=0.97, ray="rgba(0,0,0,0)", edge="rgba(250,245,240,0.8)"),
      pec=dict(t=0.24, v=0.75, size=85, ang=35, spread=0.4, col=("#5a4434", "#8a6a54"), op=(0.97, 0.9), ray="rgba(0,0,0,0)"),
      eye=dict(t=0.09, v=0.35, r=15, iris=("#c8d8a0", "#6a8a40", "#1a2a10"), pupil=0.75)),

shark("smafl_rodhaj", "Småfläckig rödhaj", "Scyliorhinus canicula", "salt",
      [(0, "#6a5638"), (0.3, "#9a8058"), (0.55, "#c0a87e"), (0.75, "#e4d8c0"), (1, "#f4eee2")],
      ped_x=240, top=68, bot=60, tm=0.3, ped=18,
      pattern=[("spots", 200, "#3a2a18", (2.5, 5), (0.0, 1.0), (-1, 0.3), None, 0.8)],
      back_fins=[dict(t=(0.6, 0.68), n=6, h=45, prof="tri", lean=0.5, col=("#6a5638", "#9a8058"), op=(0.97, 0.9), norays=True),
                 dict(t=(0.76, 0.83), n=6, h=38, prof="tri", lean=0.5, col=("#6a5638", "#9a8058"), op=(0.97, 0.9), norays=True)],
      belly_fins=[dict(t=(0.7, 0.85), n=8, h=36, prof="round", lean=0.4, col=("#9a8058", "#c8b490"), op=(0.97, 0.9), norays=True)],
      tail=dict(type="hetero", len=170, h=72, lower=0.55, col=("#6a5638", "#7a6444", "#9a8058"), op=0.97, ray="rgba(0,0,0,0)", spots=("#3a2a18", 30, 3)),
      pec=dict(t=0.24, v=0.75, size=85, ang=35, spread=0.4, col=("#6a5638", "#9a8058"), op=(0.97, 0.9), ray="rgba(0,0,0,0)"),
      eye=dict(t=0.09, v=0.35, r=13, iris=("#e0d090", "#9a8040", "#2a2010"), pupil=0.75)),

shark("habrand", "Håbrand", "Lamna nasus", "salt",
      [(0, "#1e2838"), (0.3, "#3a4a60"), (0.52, "#6a7a90"), (0.6, "#e0e4e8"), (1, "#f6f8fa")],
      top=150, bot=135, tm=0.4, ped=14, taper=0.75,
      back_fins=[dict(t=(0.36, 0.48), n=8, h=140, prof="tri", lean=0.45, col=("#1e2838", "#3a4a60"), op=(0.97, 0.95), norays=True),
                 dict(t=(0.8, 0.83), n=3, h=22, prof="tri", lean=0.5, col=("#1e2838", "#3a4a60"), op=(0.97, 0.95), norays=True)],
      belly_fins=[dict(t=(0.62, 0.68), n=6, h=45, prof="tri", lean=0.6, col=("#8a96a8", "#c8d0d8"), op=(0.97, 0.9), norays=True)],
      tail=dict(type="hetero", len=200, h=200, lower=0.85, col=("#1e2838", "#2a3848", "#3a4a60"), op=0.97, ray="rgba(0,0,0,0)"),
      pec=dict(t=0.27, v=0.6, size=170, ang=38, spread=0.3, col=("#1e2838", "#3a4a60"), op=(0.97, 0.9), ray="rgba(0,0,0,0)"),
      eye=dict(t=0.1, v=0.3, r=16, iris=("#1a1a1a", "#0a0a0a", "#000000"), pupil=0.8)),

shark("brugd", "Brugd", "Cetorhinus maximus", "salt",
      [(0, "#2e3030"), (0.3, "#4e5050"), (0.55, "#787a78"), (0.78, "#a8aaa6"), (1, "#c8cac6")],
      top=120, bot=112, tm=0.38, ped=14, taper=0.75, slits=(5, 0.15, 1.7),
      pattern=[("mottle", 40, "#1e2020", (16, 30), (-1, 0.6), 0.35)],
      back_fins=[dict(t=(0.38, 0.5), n=8, h=120, prof="tri", lean=0.45, col=("#2e3030", "#4e5050"), op=(0.97, 0.95), norays=True),
                 dict(t=(0.78, 0.82), n=3, h=25, prof="tri", lean=0.5, col=("#2e3030", "#4e5050"), op=(0.97, 0.95), norays=True)],
      tail=dict(type="hetero", len=210, h=170, lower=0.75, col=("#2e3030", "#3e4040", "#4e5050"), op=0.97, ray="rgba(0,0,0,0)"),
      pec=dict(t=0.3, v=0.75, size=150, ang=38, spread=0.3, col=("#2e3030", "#4e5050"), op=(0.97, 0.9), ray="rgba(0,0,0,0)"),
      eye=dict(t=0.07, v=0.3, r=9, iris=DARK_IRIS, pupil=0.8), mouth=dict(len=0.11, slope=0.1, drop=30, back=0.04)),

ray("klorocka", "Klorocka", "Raja clavata", "salt", ("#5a4630", "#8a7250", "#b8a07a"),
    spots=[(40, "#e8dcb8", (5, 9), 0.6), (30, "#3a2a18", (6, 12), 0.45)], thorns=(14, "#e8dcc0"), scatter=26),

ray("knaggrocka", "Knaggrocka", "Amblyraja radiata", "salt", ("#4a3e30", "#7a6a50", "#a08e70"),
    span=270, spots=[(50, "#3a2c1c", (5, 10), 0.4), (20, "#d8c8a8", (3, 6), 0.5)], thorns=(16, "#e0d4bc"), scatter=34),

dict(id="havsmus", namn="Havsmus", latin="Chimaera monstrosa", vatten="salt",
     ped_x=120, top=100, bot=92, tm=0.22, blunt=0.55, ped=5, taper=0.55, nose_off=10,
     body=[(0, "#6a4a30"), (0.3, "#a07a54"), (0.55, "#c8a880"), (0.8, "#e8dccc"), (1, "#f4eee6")],
     pattern=[("spots", 40, "#f0e8dc", (5, 9), (0.15, 0.9), (-0.9, 0.3), None, 0.6), ("mottle", 20, "#5a3a20", (12, 22), (-1, 0.2), 0.35),
              ("line", -0.1, "#f4ece0", 3, 0.6, None)], scales=(6, 0.0), sheen=0.5, gill=0.18, gill_bow=0.08,
     back_fins=[dict(t=(0.24, 0.32), n=6, h=110, prof="tri", lean=0.35, col=("#3a2a1c", "#7a5a40"), op=(0.95, 0.75)),
                dict(t=(0.36, 0.95), n=30, h=32, prof="long", lean=0.2, col=("#5a3e28", "#9a7a5a"), op=(0.85, 0.6), rw=1.2)],
     belly_fins=[dict(t=(0.7, 0.95), n=12, h=26, prof="long", lean=0.2, col=("#7a5a40", "#b89a7a"), op=(0.85, 0.6), rw=1.2),
                 dict(t=(0.45, 0.5), n=5, h=45, prof="round", lean=0.5, col=("#8a6a4a", "#c8a888"), front=True)],
     tail=dict(type="point", len=150, h=10, col=("#6a4a30", "#7a5a40", "#8a6a4a")),
     pec=dict(t=0.2, v=0.4, size=190, ang=18, spread=0.9, col=("#5a3e28", "#b89878"), op=(0.85, 0.55)),
     eye=dict(t=0.1, v=0.45, r=28, iris=("#8ae0a0", "#2a8a50", "#0a2a14"), pupil=0.6), mouth=dict(len=0.03, slope=0.2, drop=20, back=0.01)),

# ================= SÄLLSYNTARE GÄSTER =================
like("gos", id="havsabborre", namn="Havsabborre", latin="Dicentrarchus labrax", vatten="salt",
     body=[(0, "#2a343e"), (0.25, "#566470"), (0.5, "#b0bac0"), (0.72, "#e6eaec"), (1, "#f8f8f8")],
     pattern=[("blotch", 0.2, -0.3, 12, "#1a1e22", 0.7), ("line", -0.12, "#2a343e", 3, 0.5, None)], scales=(20, 0.5), sheen=0.5,
     back_fins=[dict(t=(0.3, 0.48), n=9, h=85, prof="spiny", lean=0.2, col=("#3a444c", "#a0a8ae"), op=(0.85, 0.45)),
                dict(t=(0.53, 0.75), n=11, h=65, prof="round", lean=0.35, col=("#3a444c", "#a0a8ae"))],
     tail=dict(type="forked", len=165, h=130, fork=0.3, col=("#3a444c", "#5a646c", "#7a848c")),
     eye=dict(t=0.11, v=0.42, r=20, iris=SILVER_IRIS)),

like("mort", id="multe", namn="Tjockläppad multe", latin="Chelon labrosus", vatten="salt",
     top=110, bot=100, blunt=0.6, ped=34, body=[(0, "#26303a"), (0.25, "#4e5c68"), (0.5, "#a8b0b6"), (0.75, "#e2e6e8"), (1, "#f6f8f8")],
     pattern=[("stripe", -0.6, 7, "#2a343e", 0.5, (0.15, 0.95)), ("stripe", -0.3, 7, "#2a343e", 0.5, (0.15, 0.95)), ("stripe", 0.0, 7, "#2a343e", 0.45, (0.15, 0.95)),
              ("stripe", 0.3, 7, "#2a343e", 0.35, (0.15, 0.95))], scales=(28, 0.5),
     back_fins=[dict(t=(0.38, 0.45), n=4, h=60, prof="spines", lean=0.3, col=("#3a444c", "#8a949a"), op=(0.9, 0.8), norays=True),
                dict(t=(0.6, 0.7), n=8, h=60, prof="tri", lean=0.4, col=("#3a444c", "#8a949a"))],
     belly_fins=[fin("mort", 0, col=PALEFIN), fin("mort", 1, col=PALEFIN)],
     tail=dict(type="forked", len=165, h=125, fork=0.4, col=("#3a444c", "#4a545c", "#5a646c")),
     pec=dict(t=0.2, v=0.0, size=85, ang=5, col=PALEFIN),
     eye=dict(t=0.09, v=0.4, r=17, iris=SILVER_IRIS), mouth=dict(len=0.05, slope=0.1, lips="#d0d4d6")),

dict(id="sankt_persfisk", namn="Sankt Persfisk", latin="Zeus faber", vatten="salt (sällsynt)",
     top=230, bot=215, tm=0.45, blunt=0.75, ped=26, taper=0.8, nose_off=20,
     body=[(0, "#4a4430"), (0.3, "#7a7050"), (0.55, "#b0a274"), (0.8, "#d8cca4"), (1, "#ece4cc")],
     pattern=[("blotch", 0.48, 0.0, 28, "#141410", 0.85), ("mottle", 30, "#5a5030", (14, 26), (-1, 0.8), 0.3)], scales=(6, 0.0), pat_flat=True,
     back_fins=[dict(t=(0.3, 0.55), n=10, h=180, prof="spiny", lean=0.35, scallop=0.55, col=("#4a4430", "#8a8060"), op=(0.85, 0.45)),
                dict(t=(0.6, 0.88), n=14, h=60, prof="round", lean=0.3, col=("#5a5438", "#a09470"))],
     belly_fins=[dict(t=(0.6, 0.88), n=14, h=55, prof="round", lean=0.3, col=("#5a5438", "#a09470")),
                 dict(t=(0.32, 0.37), n=5, h=120, prof="tri", lean=0.5, col=("#3a3424", "#6a6048"), front=True)],
     tail=dict(type="rounded", len=125, h=95, col=("#5a5438", "#6a6244", "#7a7050")),
     pec=dict(t=0.27, v=0.15, size=80, ang=10, col=("#7a7050", "#c8bc98")),
     eye=dict(t=0.13, v=0.5, r=18, iris=GOLD_IRIS), gill=0.26, mouth=dict(len=0.13, slope=0.4, lips="#a09470")),

like("gos", id="kungsfisk", namn="Kungsfisk", latin="Sebastes norvegicus", vatten="salt",
     top=135, bot=120, tm=0.32, blunt=0.75, ped=36,
     body=[(0, "#8a1e14"), (0.3, "#c03a24"), (0.55, "#e06a40"), (0.8, "#f0a880"), (1, "#f8d8c4")],
     pattern=[("mottle", 20, "#7a1a10", (14, 24), (-1, 0.2), 0.35)], scales=(14, 0.35),
     back_fins=[dict(t=(0.27, 0.6), n=14, h=80, prof="spiny", scallop=0.3, lean=0.2, col=("#a82a1a", "#e8704a"), op=(0.9, 0.55)),
                dict(t=(0.62, 0.84), n=12, h=70, prof="round", lean=0.35, col=("#a82a1a", "#e8704a"))],
     belly_fins=[fin("gos", 0, col=("#c03a24", "#f0906a")), fin("gos", 1, col=("#c03a24", "#f0906a"))],
     tail=dict(type="truncate", len=145, h=115, col=("#a82a1a", "#c03a24", "#d04a30")),
     pec=dict(t=0.22, v=0.2, size=110, ang=12, spread=1.2, col=("#c03a24", "#f0906a")),
     eye=dict(t=0.12, v=0.55, r=30, iris=("#f0d0a0", "#c08050", "#3a1a08")), mouth=dict(len=0.12, slope=-0.12)),

like("sik", id="silverfisk", namn="Silverfisk", latin="Argentina silus", vatten="salt",
     top=95, bot=88, hump=0, nose_off=0, body=[(0, "#4a5a5a"), (0.25, "#8a9a98"), (0.45, "#d0d8d6"), (0.7, "#eef2f0"), (1, "#fafafa")],
     pattern=[("stripe", 0.0, 14, "#e8f0f0", 0.8, (0.15, 1.0))],
     eye=dict(t=0.1, v=0.4, r=27, iris=SILVER_IRIS), mouth=dict(len=0.04, slope=0.0)),

like("skarpsill", id="parlemorfisk", namn="Pärlemorfisk", latin="Maurolicus muelleri", vatten="salt",
     top=85, bot=95, body=[(0, "#1e2a36"), (0.25, "#3a4a5a"), (0.45, "#a8b8c4"), (0.65, "#e0e8ee"), (1, "#f4f6f8")],
     pattern=[("dots", 0.55, 18, "#4a4a5a", 4, (0.1, 0.95)), ("dots", 0.85, 14, "#4a4a5a", 4, (0.2, 0.9))],
     eye=dict(t=0.1, v=0.3, r=26, iris=SILVER_IRIS), mouth=dict(len=0.1, slope=-0.35)),

goby("sjokock", "Sjökock", "Callionymus lyra", "salt",
     [(0, "#7a5a2a"), (0.3, "#b0843a"), (0.55, "#d8a850"), (0.8, "#ecd09a"), (1, "#f6ead0")],
     [("stripe", -0.5, 6, "#3a90d8", 0.8, (0.1, 0.95)), ("stripe", -0.1, 6, "#3a90d8", 0.7, (0.15, 0.95)), ("dots", 0.3, 10, "#3a90d8", 5, (0.2, 0.9))],
     ("#c8903a", "#3a90d8"), ped_x=260, top=62, bot=56, tm=0.25, blunt=0.8,
     back_fins=[dict(t=(0.3, 0.38), n=4, h=170, prof="tri", lean=0.6, col=("#c8903a", "#3a90d8"), op=(0.9, 0.7)),
                dict(t=(0.45, 0.82), n=10, h=65, prof="round", lean=0.3, col=("#c8903a", "#3a90d8"), op=(0.9, 0.7))],
     tail=dict(type="rounded", len=130, h=70, col=("#c8903a", "#3a90d8", "#c8903a")),
     eye=dict(t=0.11, v=0.85, r=13, iris=GOLD_IRIS), mouth=dict(len=0.05, slope=0.2, drop=6)),

dict(id="klumpfisk", namn="Klumpfisk", latin="Mola mola", vatten="salt (sällsynt)",
     ped_x=520, top=230, bot=225, tm=0.45, blunt=0.6, ped=150, taper=0.8, nose_off=0,
     body=[(0, "#4a545c"), (0.3, "#7a8690"), (0.55, "#a8b2b8"), (0.8, "#d0d6da"), (1, "#e8ecee")],
     pattern=[("mottle", 25, "#5a646c", (20, 34), (-1, 1), 0.3)], scales=(6, 0.0), pat_flat=True,
     back_fins=[dict(t=(0.72, 0.9), n=8, h=240, prof="tri", lean=0.35, col=("#4a545c", "#7a8690"), op=(0.97, 0.9), norays=True)],
     belly_fins=[dict(t=(0.72, 0.9), n=8, h=230, prof="tri", lean=0.35, col=("#5a646c", "#8a969e"), op=(0.97, 0.9), norays=True)],
     tail=dict(type="rounded", len=70, h=160, col=("#5a646c", "#6a747c", "#7a868e"), ray="rgba(40,50,55,0.4)"),
     pec=dict(t=0.3, v=-0.05, size=60, ang=0, col=("#5a646c", "#9aa4aa")),
     eye=dict(t=0.12, v=0.3, r=16, iris=SILVER_IRIS), gill=0, mouth=dict(len=0.03, slope=0.0)),

like("storspigg", id="tangspigg", namn="Tångspigg", latin="Spinachia spinachia", vatten="salt & bräckt",
     ped_x=180, top=48, bot=48, tm=0.38, ped=8, taper=0.6, nose_cap=0.4,
     body=[(0, "#3a3a1e"), (0.3, "#6a6a36"), (0.55, "#9a9a5a"), (0.8, "#d0cc9a"), (1, "#e6e2c4")],
     pattern=[("mottle", 20, "#2a2a12", (8, 14), (-1, 0.3), 0.4)],
     back_fins=[dict(t=(0.3, 0.68), n=15, h=18, prof="spines", lean=0.2, col=("#5a5a30", "#c0c090"), op=(0.95, 0.9), norays=True),
                dict(t=(0.72, 0.9), n=9, h=34, prof="round", lean=0.3, col=("#5a5a30", "#c0c090"), op=(0.6, 0.3))],
     belly_fins=[dict(t=(0.72, 0.9), n=9, h=30, prof="round", lean=0.3, col=("#8a8a5a", "#d0d0a8"), op=(0.6, 0.3))],
     tail=dict(type="rounded", len=70, h=40, col=("#5a5a30", "#8a8a5a", "#a8a878"), op=0.75),
     pec=dict(t=0.2, v=0.2, size=45, ang=5, col=("#a8a878", "#e0e0c0"), op=(0.6, 0.2)),
     eye=dict(t=0.09, v=0.4, r=14, iris=GOLD_IRIS), gill=0.18, mouth=dict(len=0.04, slope=-0.2)),
]

ARTER = BAS + NYA
