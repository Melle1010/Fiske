"""Floridakusten och Golfen."""
from familjer import *

SILVERB = [(0, '#2a4a5c'), (.2, '#5e8698'), (.38, '#b4c6cc'), (.56, '#e6ecec'), (.8, '#f6f7f6'), (1, '#fcfcfb')]


def snapp(farger, fena, buk, **kw):      # snapprar: sluttande panna, en lång taggig ryggfena, spetsiga bröstfenor
    d = bas(farger, fena, ped_x=340, profil=[(0, 9, 13), (.03, 34, 32), (.07, 66, 52), (.13, 114, 80), (.22, 158, 106), (.34, 174, 124), (.48, 158, 126), (.64, 116, 106), (.8, 70, 66), (.92, 44, 42), (1, 40, 39)], scales=(19, .5), sheen=.45,
            back_fins=[F(.29, .56, 82, 'spiny', .28, fena, n=11), F(.55, .78, 82, [.8, 1, .98, .82, .55], .5, fena)], belly_fins=[F(.62, .75, 84, [.7, 1, .92, .5], .55, buk, n=9), F(.285, .335, 88, 'tri', .7, buk, front=True)],
            tail=dict(kant='gaffel', len=164, h=142), pec=dict(t=.26, v=.4, size=158, spread=.62, ang=14, col=buk, op=(.8, .4)), eye=dict(t=.125, v=.4, r=23, iris=ROD), gill=.24, mouth=dict(len=.115, slope=.18))
    return mix(d, **kw)


def grouper(farger, fena, buk, **kw):      # havsabborrar (grouprar): stor mun med underbett, rund stjärt
    d = bas(farger, fena, ped_x=336, profil=[(0, 10, 22), (.03, 36, 50), (.08, 70, 80), (.17, 118, 112), (.31, 154, 138), (.46, 152, 140), (.62, 122, 118), (.78, 84, 82), (.91, 58, 56), (1, 52, 51)], scales=(14, .4), sheen=.32,
            back_fins=[F(.3, .58, 74, 'spiny', .3, fena, n=11), F(.57, .82, 92, [.8, .96, 1, .92, .68], .45, fena)], belly_fins=[F(.63, .78, 82, [.6, .95, 1, .7], .45, buk), F(.29, .34, 86, 'round', .6, buk, front=True)],
            tail=dict(kant='rund', len=140, h=112), pec=dict(t=.265, v=.4, size=142, spread=1.05, ang=16, col=buk, op=(.88, .6)), eye=dict(t=.12, v=.5, r=20), gill=.25, mouth=dict(len=.155, slope=.22, drop=-8, lips='#c8a080'))
    return mix(d, **kw)


def makt(farger, fena, buk, h=1, b=None, **kw):      # taggmakrillfiskar: höga, smal stjärtrot, djupt kluven stjärt
    d = dict(ped_x=322, profil=pr([(0, 18, 18), (.025, 54, 40), (.07, 98, 68), (.15, 142, 102), (.28, 168, 132), (.43, 164, 138), (.6, 118, 108), (.76, 62, 58), (.9, 26, 25), (1, 20, 20)], h, b), body=farger, scales=(10, .22), sheen=.6,
             back_fins=[F(.31, .42, 46, 'spiny', .3, fena, n=7), F(.44, .95, 122, [1, .55, .3, .22, .2, .18, .15], .85, fena, n=24)], belly_fins=[F(.5, .95, 112, [1, .52, .28, .2, .18, .16, .14], .85, buk, n=22), F(.29, .33, 66, 'tri', .7, buk, front=True)],
             tail=dict(type='form', kant='mane', len=196, h=182, col=fena, op=(.96, .92)), eye=dict(t=.115, v=.22, r=23, iris=SILVER), gill=.235, mouth=dict(len=.075, slope=.28, drop=8), slut=.7)
    return mix(d, **kw)


def haj(farger, fena, h=1, b=None, **kw):      # hajar: fasta fenor utan strålar, gälspringor, stjärtens övre flik längst
    d = dict(ped_x=250, profil=pr([(0, 10, 12), (.025, 24, 22), (.07, 42, 36), (.15, 68, 56), (.27, 92, 76), (.4, 98, 80), (.55, 82, 70), (.72, 50, 44), (.88, 26, 24), (1, 19, 18)], h, b), body=farger, scales=(6, 0), sheen=.42, gill=0, slits=(5, .205, .8), slut=1.3, pat_flat=True,
             tail=dict(type='form', kant=[(1.24, -1), (.86, -.72), (.42, -.2), (.4, .1), (.58, .56)], len=196, h=168, col=(fena[0], fena[1]), op=(.97, .96), buk=.1, ray='rgba(0,0,0,0)'), eye=dict(t=.1, v=.2, r=10, iris=('#d8dcc0', '#8a9080', '#20241c'), pupil=.7), mouth=dict(len=.07, slope=.1, drop=34, back=.075))
    return mix(d, **kw)


# ================= FLORIDAKUSTEN =================
A('taggbraxen', 'Taggbraxen', 'Lagodon rhomboides', 'salt', .05, 1.5, 'dag', 'C:v G:v', sol(
    [(0, '#4a5e54'), (.2, '#8a9e8c'), (.4, '#c8d4c0'), (.6, '#e8eee4'), (1, '#f8faf6')], ('#a8a45a', '#dcd68e'), ('#c8b85a', '#ece08e'), ped_x=352,
    profil=[(0, 10, 14), (.03, 42, 38), (.08, 88, 66), (.16, 142, 104), (.29, 176, 138), (.44, 168, 142), (.61, 122, 112), (.78, 68, 62), (.91, 40, 38), (1, 35, 34)], scales=(17, .35), pat_flat=True, sheen=.55,
    pattern=[('tvar', [(.28 + i * .12, 14, -1.05, .7) for i in range(6)], '#3e5248', .4, 'b8'), ('strimmor', [-.72, -.54, -.36, -.18, 0, .18, .36, .54], 7, '#d8b83a', .8, .235, .97), ('strimmor', [-.63, -.45, -.27, -.09, .09, .27], 4, '#4a9ad0', .7, .235, .95)],
    over=[('sken', .262, -.32, 19, '#1a1c20', .9)], back_fins=[F(.29, .8, 72, [.55, .95, 1, .92, .85, .85, .8, .6], .4, ('#a8a45a', '#dcd68e'), n=22)], belly_fins=[F(.6, .8, 56, [.8, 1, .95, .8, .6], .45, ('#c8b85a', '#ece08e'), n=13), F(.31, .355, 84, 'tri', .7, ('#c8b85a', '#ece08e'), front=True)],
    tail=dict(kant='gaffel', len=160, h=134), pec=dict(size=150, spread=.6), eye=dict(r=25, iris=SILVER), mouth=dict(len=.05, slope=.2)))

A('hardhuvadhavsmal', 'Hårdhuvad havsmal', 'Ariopsis felis', 'salt & bräckt', .2, 5.5, 'natt', 'C:o G:o', mal(
    [(0, '#3a4438'), (.24, '#68745e'), (.44, '#a2a890'), (.6, '#dcdccc'), (1, '#f8f6ee')], ('#4a5046', '#8a8e7e'), ('#3a3c34', '#e8e4d4'), .9, .86, 1, ped_x=280, sheen=.5,
    profil=[(0, 16, 20), (.02, 32, 32), (.06, 52, 46), (.13, 80, 66), (.23, 106, 84), (.36, 106, 92), (.52, 88, 84), (.7, 60, 58), (.87, 36, 34), (1, 29, 28)], over=[('stank', 34, '#23281e', 2, 4, .4, .06, .2, -.9, -.2, 'b1', 1, False)],
    back_fins=[F(.28, .35, 118, [1, .84, .62, .4], .4, ('#3a4038', '#8a8e7e'), n=7, lead='#4a4a3c'), fett(.72, ('#2c302a', '#4a5046'), 36)], belly_fins=[F(.64, .8, 74, [.7, 1, .92, .7, .5], .5, ('#8a8c7c', '#ccccbc'), n=12), F(.48, .53, 58, 'tri', .6, ('#8a8c7c', '#ccccbc'), front=True, n=6)],
    tail=dict(kant=[(1.12, -1), (.66, -.5), (.4, 0), (.64, .5), (1, .92)], len=182, h=150), eye=dict(t=.09, v=.3, r=12, iris=GULD), skagg_bak=[]))

A('prickighavsgos', 'Prickig havsgös', 'Cynoscion nebulosus', 'salt', .3, 7.9, 'skymning', 'C:o G:s', gos(
    [(0, '#4a5c5e'), (.2, '#8a9ea2'), (.38, '#c6d2d2'), (.56, '#eaeeec'), (1, '#fbfbfa')], ('#8a8a5a', '#c8c48a'), ('#c8b058', '#ecdc94'), .96, .96, ped_x=276, scales=(11, .3), sheen=.56,
    pattern=[('sken', .4, -.4, 60, '#b89ac8', .3), ('stank', 44, '#14181a', 5.5, 8.5, .9, .26, 1, -.95, -.1, 'b1', 1, False)], back_fins=[F(.28, .45, 90, 'spiny', .28, ('#8a8a5a', '#c8c48a'), n=10), F(.47, .88, 62, [1, 1, .95, .9, .85, .8, .6], .4, ('#8a8a5a', '#c8c48a'), n=24, spots=('#14181a', 34, 6))],
    belly_fins=[F(.66, .75, 62, [.8, 1, .85, .5], .5, ('#c8b058', '#ecdc94'), n=8), F(.27, .32, 70, 'tri', .7, ('#c8b058', '#ecdc94'), front=True, n=7)], tail=dict(kant='rak', h=112, len=150, spots=('#14181a', 16, 7)), eye=dict(r=19, iris=GULD), mouth=dict(len=.135, slope=.13, drop=-6, lips='#e8c050'),
    fram=lambda b: tander(b, [(.014, .02), (.028, .06)], 17)))

A('halvnabb', 'Halvnäbb', 'Hemiramphus brasiliensis', 'salt', .05, .3, 'skymning', 'C:v G:v', mort(
    [(0, '#1c5a5c'), (.2, '#4a969a'), (.36, '#a8d0d0'), (.52, '#e6f0ee'), (1, '#fbfcfb')], ('#6a7c84', '#b8c4c8'), ('#a8b4b4', '#dce4e2'), ped_x=232,
    profil=[(0, 9, 12), (.03, 20, 24), (.08, 32, 36), (.18, 44, 46), (.36, 50, 50), (.56, 48, 48), (.74, 38, 39), (.9, 24, 25), (1, 20, 20)], scales=(16, .4), sheen=.6, pattern=[('strimmor', [-.12], 5, '#1e4e6a', .6, .19, .98)],
    back_fins=[F(.76, .87, 52, [1, .8, .5, .35], .5, ('#6a7c84', '#b8c4c8'), n=10)], belly_fins=[F(.79, .88, 38, [1, .75, .5, .35], .5, ('#a8b4b4', '#dce4e2'), n=8), F(.6, .635, 46, 'tri', .6, ('#a8b4b4', '#dce4e2'), front=True, n=5)],
    tail=dict(kant=[(.86, -.84), (.5, -.3), (.36, .04), (.62, .52), (1.18, 1.14)], len=150, h=92, col=('#e8a04a', '#c8b888', '#9aa8ac')), pec=dict(t=.2, v=-.1, size=112, ang=-8, spread=.5), eye=dict(t=.105, v=.12, r=16), gill=.185, mouth=dict(len=.012, slope=.2),
    fram=lambda b: (b.extra_pts.append((W.NOSE + 208, b.F.cap_cy + 6)) or '') + f'<path d="M {W.NOSE-46} {b.F.cap_cy-1:.1f} C {W.NOSE} {b.F.cap_cy-3:.1f}, {W.NOSE+90} {b.F.cap_cy+1:.1f}, {W.NOSE+206} {b.F.cap_cy+4:.1f} C {W.NOSE+110} {b.F.cap_cy+13:.1f}, {W.NOSE+20} {b.F.cap_cy+16:.1f}, {W.NOSE-46} {b.F.cap_cy+22:.1f} Z" fill="{lin(b, W.NOSE - 46, 0, W.NOSE + 206, 0, [(0, "#dfeae8", 0), (.16, "#c4d6d6"), (.72, "#5e7c84"), (.84, "#e8502e"), (1, "#f0742e")])}"/><path d="M {W.NOSE-20} {b.F.cap_cy+2:.1f} L {W.NOSE+190} {b.F.cap_cy+5:.1f}" stroke="rgba(255,255,255,.5)" stroke-width="2.4" fill="none"/>'))

A('gulloppare', 'Gullöpare', 'Caranx hippos', 'salt', .5, 26.7, 'skymning', 'C:o G:v', makt(
    [(0, '#24404a'), (.2, '#5a7c80'), (.38, '#a8bcb4'), (.56, '#e2e6d4'), (.76, '#f2e29a'), (1, '#f6eec8')], ('#9a8a34', '#e0c84a'), ('#d8b83a', '#f2dc6a'), .92, .86, ped_x=316, over=[('sken', .243, -.12, 17, '#14181a', .95)],
    pattern=[('rader', [0], 26, '#8a9a8a', 7, .5, .6, .99, .05)], back_fins=[F(.31, .41, 48, 'spiny', .3, ('#5a6a5a', '#9aa488'), n=7), F(.43, .95, 118, [1, .52, .28, .21, .19, .17, .15], .85, ('#5a6a54', '#b8b070'), n=24)],
    tail=dict(col=('#c0a030', '#eac83e')), bak=None, fram=lambda b: W.brost(b, .255, .3, 232, 44, 22, ('#c8b058', '#ecdc94'), 8, .35), eye=dict(r=27, v=.18, iris=GULD), mouth=dict(len=.09, slope=.3, drop=14)))

A('rodhavsgos', 'Röd havsgös', 'Sciaenops ocellatus', 'salt & bräckt', 1, 42.7, 'skymning', 'C:o G:o', gos(
    [(0, '#6a3418'), (.2, '#a85c30'), (.4, '#d8946a'), (.6, '#f0c8a8'), (.8, '#f8e8d8'), (1, '#fdf8f2')], ('#8a4a2a', '#c88a64'), ('#d88a5c', '#f0bc98'), 1.08, 1.0, ped_x=292, scales=(18, .6), sheen=.5,
    profil=[(0, 16, 12), (.02, 38, 26), (.06, 70, 46), (.13, 106, 72), (.25, 128, 92), (.4, 126, 96), (.58, 98, 86), (.76, 62, 60), (.9, 44, 43), (1, 41, 40)], pattern=[('fjall', '#7a3a18', 2, 25, .35), ('ring', .955, -.36, 20, '#120a06', '#f8e2c8', .28, 1.15)],
    back_fins=[F(.27, .46, 88, 'spiny', .28, ('#8a4a2a', '#c88a64'), n=10), F(.48, .86, 66, [.9, 1, .98, .94, .9, .8, .6], .42, ('#8a4a2a', '#c88a64'), n=22)], belly_fins=[F(.65, .74, 70, [.8, 1, .85, .5], .5, ('#d88a5c', '#f0bc98'), n=8), F(.265, .315, 78, 'tri', .7, ('#d88a5c', '#f0bc98'), front=True, n=7)],
    tail=dict(kant='rak', h=116, len=146), eye=dict(t=.11, v=.42, r=18, iris=GULD), mouth=dict(len=.085, slope=.1, drop=18, back=.012)))

A('farhuvudbraxen', 'Fårhuvudbraxen', 'Archosargus probatocephalus', 'salt & bräckt', .3, 9.6, 'dag', 'C:o G:s', sol(
    [(0, '#6a706a'), (.24, '#a4aaa0'), (.5, '#d2d6cc'), (.75, '#eceee6'), (1, '#f8f8f4')], ('#3e4240', '#8a908a'), ('#34383a', '#7a8080'), ped_x=348,
    profil=[(0, 22, 20), (.025, 60, 42), (.07, 112, 72), (.14, 168, 108), (.27, 200, 140), (.43, 188, 146), (.6, 136, 120), (.77, 78, 70), (.91, 46, 43), (1, 41, 39)], scales=(20, .5), pat_flat=True,
    pattern=[('tvar', [(.275 + i * .128, 24 - i * 1.2, -1.05, .95) for i in range(6)], '#16191a', .85, 'b4', -1.05, .9, .1)], over=[('svep', [(.17, -1.08), (.175, -.4), (.19, .2), (.21, .7)], 44, '#16191a', .8, 'b4')],
    back_fins=[F(.29, .8, 72, [.6, .95, 1, .95, .9, .9, .85, .6], .4, ('#3e4240', '#8a908a'), n=22)], belly_fins=[F(.6, .79, 58, [.9, 1, .9, .8, .6], .45, ('#34383a', '#7a8080'), n=12), F(.31, .36, 96, 'tri', .6, ('#2a2e30', '#6a7070'), front=True)],
    tail=dict(kant='svag', h=128), pec=dict(size=170, spread=.55, col=('#a8aca0', '#dcded4')), eye=dict(t=.115, v=.46, r=23), mouth=dict(len=.055, slope=.12, drop=12, lips='#d8d4c8'), fram=lambda b: ''.join(f'<rect x="{W.NOSE+b.F.cap_rx*.7-i*8.5:.0f}" y="{b.F.cap_cy+6+i*.8:.0f}" width="7.4" height="10" rx="2.4" fill="#fffaea" stroke="rgba(60,50,40,.6)" stroke-width="1"/>' for i in range(5))))

A('gulstjartsnapper', 'Gulstjärtsnapper', 'Ocyurus chrysurus', 'salt', .2, 4.9, 'skymning', 'C:s G:o', snapp(
    [(0, '#4a6aa8'), (.24, '#86a4d0'), (.44, '#c0cce4'), (.6, '#f0d8dc'), (.8, '#fbf0f0'), (1, '#fefafa')], ('#e8c020', '#f8e25a'), ('#e8d070', '#f8ecb0'), ped_x=290,
    profil=[(0, 9, 12), (.03, 30, 28), (.08, 58, 48), (.17, 96, 76), (.31, 120, 100), (.46, 114, 100), (.63, 84, 78), (.8, 50, 47), (.92, 32, 31), (1, 29, 28)], scales=(16, .4), pat_flat=True,
    pattern=[('stank', 34, '#f4d228', 5, 9, .9, .24, .8, -.92, -.35), ('svep', [(.2, -.06), (.5, -.04), (.8, -.03), (1.0, 0)], 26, '#f6cc14', .95, 'b1'), ('strimmor', [.24, .4, .56], 4, '#f0c84a', .5, .23, .9)], over=[('svep', [(.02, -.0), (.12, .0), (.225, -.06)], 17, '#f6cc14', .92)],
    back_fins=[F(.3, .82, 72, [.7, 1, .98, .9, .82, .8, .76, .5], .4, ('#e8c020', '#f8e25a'), n=22)], belly_fins=[F(.62, .77, 58, [.8, 1, .9, .7], .5, ('#e8d070', '#f8ecb0'), n=10), F(.29, .335, 68, 'tri', .7, ('#e8d070', '#f8ecb0'), front=True, n=6)],
    tail=dict(kant=[(1.1, -1), (.62, -.42), (.36, 0), (.62, .42), (1.04, .96)], len=206, h=152, col=('#f0c818', '#f8dc3a')), eye=dict(r=20, iris=ROD), mouth=dict(len=.07, slope=.14)))

A('atlantiskspadfisk', 'Atlantisk spadfisk', 'Chaetodipterus faber', 'salt', .3, 6.6, 'dag', 'C:s G:o', sol(
    [(0, '#6a7c86'), (.24, '#a2b2b8'), (.5, '#ccd6d8'), (.75, '#e8eeee'), (1, '#f6f8f8')], ('#4a5660', '#9aa8b0'), ('#4a5660', '#9aa8b0'), ped_x=404,
    profil=[(0, 26, 22), (.025, 78, 60), (.07, 140, 112), (.15, 202, 172), (.3, 236, 214), (.47, 224, 210), (.64, 162, 156), (.8, 84, 82), (.92, 46, 45), (1, 40, 39)], scales=(12, .3), pat_flat=True, sheen=.5,
    pattern=[('tvar', [(.285, 27, -1.05, 1), (.46, 25, -1.05, 1), (.66, 23, -1.05, 1), (.94, 20, -1.05, 1)], '#1c242a', .82, 'b4', -1.05, 1, .08)], over=[('svep', [(.13, -1.1), (.125, -.3), (.13, .3), (.17, 1.1)], 38, '#1c242a', .75, 'b4')], 
    back_fins=[F(.3, .52, 56, 'spiny', .3, ('#4a5660', '#9aa8b0'), n=9)], belly_fins=[F(.3, .35, 96, 'tri', .55, ('#3a464e', '#8a98a0'), front=True)], bak=lambda b: W.skara(b, .5, .88, 176, 76, ('#4a5660', '#7a8890', '#9aa8b0'), True, 15, kurv=.62) + W.skara(b, .52, .88, 166, 70, ('#4a5660', '#7a8890', '#9aa8b0'), False, 15, kurv=.62),
    tail=dict(kant='gaffel', len=150, h=136), pec=dict(size=112, col=('#8a989e', '#c8d2d6')), eye=dict(t=.13, v=.16, r=22), gill=.24, mouth=dict(len=.034, slope=.2, drop=8)))

A('skyffelhaj', 'Skyffelhaj', 'Sphyrna tiburo', 'salt', 1, 14, 'skymning', 'C:s G:s', haj(
    [(0, '#4e5a56'), (.26, '#7e8c84'), (.48, '#aab4aa'), (.6, '#e0e4dc'), (1, '#f8f8f4')], ('#5e6a64', '#8e9a92'), 1, 1, ped_x=262, eye=dict(r=0, t=.1), mouth=dict(len=.05, slope=0, drop=38, back=.08), pattern=[('stank', 24, '#23302a', 3, 5, .45, .2, .95, -.8, 0, 'b1', 1, False)],
    bak=lambda b: W.skara(b, .33, .445, 116, 6, ('#5e6a64', '#7e8a82', '#98a49c'), flik=.24) + W.skara(b, .73, .8, 52, 10, ('#5e6a64', '#8e9a92'), flik=.3) + W.skara(b, .73, .81, 42, 10, ('#8e9a92', '#c0c8c0'), False, flik=.3) + W.skara(b, .56, .62, 38, 8, ('#8e9a92', '#c0c8c0'), False),
    fram=lambda b: W.brost(b, .25, .55, 168, 62, 50, ('#6e7a74', '#9aa69e')) + W.hammare(b, 88, 92, ('#4e5a56', '#8a968e', '#c4ccc2'), '#f4f4ee', .55, 8)))

A('sydligstingrocka', 'Sydlig stingrocka', 'Hypanus americanus', 'salt', 3, 112, 'natt', 'C:s G:s', dict(rita=W.rocka, farg=('#4a4030', '#7e7056', '#a49678'), ogon=(944, 46),
    halv=[(1100, 0), (1068, 34), (1010, 92), (930, 180), (850, 266), (780, 326), (728, 340), (682, 318), (636, 250), (600, 170), (572, 84), (560, 40), (556, 14)], svans=[(570, 450, 24), (480, 449, 16), (380, 446, 11), (240, 438, 8), (90, 432, 6), (-70, 440, 4), (-230, 458, 2)], tagg=[(372, 446, 62), (340, 445, 48)],
    prickar=lambda b, L: ''.join(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{b.F.rng.uniform(10, 26):.0f}" ry="{b.F.rng.uniform(8, 20):.0f}" fill="{b.F.rng.choice(("#3a3020", "#c0b290"))}" opacity=".2" filter="url(#b8)"/>' for x, y in W.spridda(b, L, 0, 44, 16)) + ''.join(f'<circle cx="{1000-i*27}" cy="450" r="{5.4-i*.1:.1f}" fill="#e8dcc0" stroke="#3a3020" stroke-width="1.6"/>' for i in range(17))))

A('bonefish', 'Bonefish', 'Albula vulpes', 'salt', .5, 8.6, 'dag', 'C:s', mort(
    [(0, '#5a7a74'), (.18, '#94b0a8'), (.34, '#cadad4'), (.54, '#eef3f0'), (1, '#fcfdfc')], ('#5e6a68', '#a8b4b0'), ('#b8c0bc', '#e4e8e6'), ped_x=262,
    profil=[(0, 13, 9), (.03, 26, 20), (.08, 46, 36), (.16, 72, 58), (.3, 98, 82), (.45, 98, 86), (.62, 76, 70), (.79, 46, 44), (.92, 29, 28), (1, 26, 25)], scales=(18, .55), sheen=.72, pattern=[('strimmor', [-.82, -.66, -.5, -.34], 5, '#3e5a56', .42, .21, .98), ('tvar', [(.3 + i * .1, 14, -1.05, -.2) for i in range(6)], '#3e5a56', .3, 'b8')],
    back_fins=[F(.42, .55, 106, [1, .78, .5, .32], .45, ('#5e6a68', '#a8b4b0'), n=11)], belly_fins=[F(.76, .81, 44, [1, .8, .5], .5, ('#b8c0bc', '#e4e8e6'), n=6), F(.5, .54, 58, 'tri', .7, ('#b8c0bc', '#e4e8e6'), front=True, n=6)],
    tail=dict(kant='djup', len=196, h=152), pec=dict(v=.7, size=90), eye=dict(t=.105, v=.2, r=20, iris=SILVER), gill=.205, mouth=dict(len=.05, slope=.18, drop=15, back=.02)))

A('permit', 'Permit', 'Trachinotus falcatus', 'salt', 1, 27, 'dag', 'C:s G:s', makt(
    [(0, '#3a5668'), (.2, '#7a98a6'), (.38, '#bccad0'), (.58, '#e6ecec'), (.8, '#f4f4ec'), (1, '#f6ecc4')], ('#2a3840', '#54646c'), ('#c89a2a', '#4a5860'), 1.14, 1.12, ped_x=356, pattern=[('sken', .42, .74, 74, '#f0b832', .6), ('stank', 0, '#fff', 1, 2)],
    profil=[(0, 34, 26), (.02, 80, 52), (.06, 138, 88), (.14, 190, 134), (.28, 214, 174), (.44, 204, 180), (.61, 146, 138), (.77, 74, 72), (.9, 30, 29), (1, 22, 22)], back_fins=[F(.5, .94, 58, [1, .7, .5, .4, .34, .3, .24], .8, ('#2a3840', '#54646c'), n=20)], belly_fins=[F(.53, .94, 54, [1, .7, .5, .4, .34, .3, .24], .8, ('#c89a2a', '#6a6a50'), n=18), F(.29, .33, 56, 'tri', .7, ('#c8a85a', '#e8d49a'), front=True)],
    bak=lambda b: W.skara(b, .42, .56, 172, 96, ('#22303a', '#3e4e58', '#5a6a74'), True, 7) + W.skara(b, .46, .59, 156, 84, ('#e0a02e', '#7a7a5a', '#4a5860'), False, 7) + ''.join(f'<path d="M {b.F.x(t)+5:.0f} {b.F.yt(t)+6:.0f} L {b.F.x(t)-14:.0f} {b.F.yt(t)-16:.0f} L {b.F.x(t)-6:.0f} {b.F.yt(t)+6:.0f} Z" fill="#54646c"/>' for t in (.3, .325, .35, .375, .4)),
    tail=dict(kant=[(1.12, -1), (.56, -.5), (.24, 0), (.56, .5), (1.12, 1)], len=216, h=206, col=('#2a3840', '#46565e')), eye=dict(t=.125, v=.1, r=24), gill=.24, mouth=dict(len=.05, slope=.2, drop=22, back=.01)))

A('jattebarracuda', 'Jättebarracuda', 'Sphyraena barracuda', 'salt', 1, 46, 'dag', 'C:s G:s', gadda(
    [(0, '#26404a'), (.24, '#5e7e86'), (.42, '#a4b8ba'), (.58, '#dce4e2'), (1, '#fafbfa')], ('#2c363c', '#6e7c82'), ('#4a565c', '#8e9ca2'), .84, ped_x=200, scales=(11, .3), sheen=.62, pat_flat=True,
    profil=[(0, 9, 15), (.03, 17, 23), (.08, 27, 32), (.14, 40, 42), (.2, 54, 51), (.32, 66, 60), (.48, 68, 64), (.66, 58, 56), (.82, 40, 39), (.93, 28, 27), (1, 26, 25)],
    pattern=[('tvar', [(.25 + i * .042, 8, -1.05, -.05) for i in range(18)], '#1c343e', .55, 'b1'), ('stank', 15, '#0e1214', 8, 15, .88, .42, .98, .1, .75)], back_fins=[F(.36, .43, 72, 'spiny', .3, ('#2c363c', '#6e7c82'), n=6), F(.7, .79, 84, [1, .82, .5, .34], .55, ('#2c363c', '#6e7c82'), n=9)],
    belly_fins=[F(.7, .79, 80, [1, .8, .5, .34], .55, ('#2c363c', '#6e7c82'), n=9), F(.38, .42, 50, 'tri', .7, ('#6e7c82', '#a8b4b8'), front=True, n=6)], tail=dict(kant=[(1.04, -1), (.74, -.5), (.6, -.16), (.68, 0), (.6, .16), (.74, .5), (1.04, 1)], len=180, h=146, col=('#2c363c', '#5e6c72')),
    pec=dict(t=.25, v=.3, size=88, ang=14), eye=dict(t=.135, v=.4, r=17, iris=SILVER), gill=.235, mouth=dict(len=.135, slope=.07, drop=-5), fram=lambda b: tander(b, [(.004 + i * .013, -.1 + i * .03) for i in range(9)], 17) + tander(b, [(.012 + i * .015, .22 + i * .02) for i in range(7)], 15, upp=True)))

A('nedattittare', 'Nedåttittare', 'Selene vomer', 'salt', .1, 2.1, 'natt', 'C:s G:s', makt(
    [(0, '#5a7a94'), (.2, '#a8bcca'), (.42, '#dce5ea'), (.65, '#f2f5f7'), (1, '#fbfcfd')], ('#5e7282', '#a8b8c4'), ('#8a9aa6', '#ccd6dc'), ped_x=430,
    profil=[(0, -78, 118), (.012, -26, 136), (.03, 58, 150), (.06, 152, 164), (.1, 212, 175), (.155, 236, 184), (.23, 230, 190), (.32, 206, 190), (.46, 160, 170), (.62, 106, 118), (.77, 54, 60), (.9, 25, 26), (1, 19, 19)], scales=(6, 0), sheen=.75, inner=.42,
    pattern=[('tvar', [(.36 + i * .14, 18, -1.05, .5) for i in range(4)], '#8aa0b4', .35, 'b8'), ('svep', [(.24, -.66), (.34, -.52), (.46, -.18), (.6, 0), (1, 0)], 3.4, '#5a7284', .6)], back_fins=[F(.5, .95, 40, [.6, .5, .42, .36, .3], .7, ('#5e7282', '#a8b8c4'), n=18)], belly_fins=[F(.52, .95, 38, [.6, .5, .42, .36, .3], .7, ('#8a9aa6', '#ccd6dc'), n=18), F(.33, .35, 26, 'tri', .7, ('#8a9aa6', '#ccd6dc'), front=True, n=4)],
    bak=lambda b: W.skara(b, .44, .54, 150, 196, ('#5e7282', '#8a9cac', '#b4c2cc'), True, 4) + W.skara(b, .47, .57, 132, 150, ('#8a9aa6', '#a4b2bc', '#ccd6dc'), False, 4),
    fram=lambda b: W.brost(b, .3, .06, 172, 38, 24, ('#a8b6c0', '#dce4e8'), 7, .3), tail=dict(kant='djup', len=176, h=158), eye=dict(t=.125, v=.12, r=27), gill=.265, gill_bow=.1, mouth=dict(len=.05, slope=-.35, drop=0)))

A('drottningkejsarfisk', 'Drottningkejsarfisk', 'Holacanthus ciliaris', 'salt', .2, 1.6, 'dag', 'C:s G:s', sol(
    [(0, '#1c5ac8'), (.24, '#2a86d8'), (.5, '#38aac8'), (.75, '#5cc4b0'), (1, '#8ad8a8')], ('#1e58c4', '#f0a424'), ('#1e58c4', '#f0a424'), ped_x=432,
    profil=[(0, 24, 20), (.025, 66, 56), (.07, 118, 106), (.15, 176, 164), (.3, 212, 204), (.48, 206, 202), (.66, 158, 158), (.82, 96, 96), (.93, 60, 60), (1, 54, 54)], scales=(24, .5), pat_flat=True, gill_col='#f0d020',
    pattern=[('fjall', '#f4d030', 4.6, 30, .85, .24, .98, -.95, .95)], over=[('yta', [(-.02, 0), (.04, -.5), (.1, -.3), (.2, .1), (.22, .6), (.12, .96), (.03, .7)], '#f6d21e', .9, 'b4'), ('ring', .155, -.92, 24, '#142a7a', '#4ab8f0', .4), ('svep', [(.02, .1), (.06, .04), (.1, .08)], 7, '#1e6ad8', .8), ('svep', [(.216, -.75), (.196, -.1), (.21, .7)], 9, '#1e6ad8', .85), ('yta', [(.225, .02), (.25, -.1), (.27, .05), (.255, .26), (.228, .2)], '#142a9a', .7, 'b4')],
    back_fins=[F(.24, .5, 60, [.35, .6, .8, 1], .4, ('#1e58c4', '#3a9ae0'), n=14, edge='#f0a424')], belly_fins=[F(.3, .345, 104, 'tri', .55, ('#f0c020', '#f8e060'), front=True)],
    bak=lambda b: W.skara(b, .45, .93, 150, 150, ('#1e58c4', '#2a86d8', '#f0a424'), True, 18, kurv=.7) + W.skara(b, .5, .93, 144, 140, ('#1e58c4', '#2a86d8', '#f0a424'), False, 16, kurv=.7),
    tail=dict(kant='rund', len=150, h=126, col=('#f6d020', '#fae050')), pec=dict(size=128, col=('#f0c020', '#f8e060'), op=(.9, .6)), eye=dict(t=.12, v=.2, r=23, iris=('#f8d84a', '#d88a1c', '#1c2a5a')), gill=.23, mouth=dict(len=.036, slope=.1, lips='#1e6ad8')))

A('papegojfisk', 'Stoppljuspapegojfisk', 'Sparisoma viride', 'salt', .3, 2, 'dag', 'C:s', bas(
    [(0, '#1c6a6c'), (.26, '#22a098'), (.5, '#34c0aa'), (.75, '#5cd4b8'), (1, '#92e4cc')], ('#e8624a', '#3ab8c8'), ped_x=332,
    profil=[(0, 34, 30), (.02, 62, 52), (.06, 96, 78), (.14, 134, 108), (.28, 160, 132), (.44, 154, 134), (.6, 124, 114), (.76, 84, 80), (.9, 58, 56), (1, 54, 53)], scales=(30, .8), pat_flat=True, gill_col='#f08a6a', sheen=.4,
    pattern=[('fjall', '#0e5a66', 4, 38, .6), ('yta', [(.88, -.6), (1.03, -.9), (1.03, .9), (.92, .5)], '#f4d22e', .85, 'b4')], over=[('ring', .232, -.42, 12, '#fae03a', '#fae03a', .1), ('svep', [(.0, .3), (.08, .16), (.2, .1)], 13, '#f08a72', .85), ('svep', [(.015, .72), (.1, .5), (.215, .46)], 12, '#f08a72', .8), ('svep', [(.09, -.5), (.16, -.36), (.23, -.16)], 10, '#f08a72', .75)],
    back_fins=[F(.27, .86, 62, [.7, .95, 1, 1, 1, .98, .9, .7], .35, ('#e8624a', '#38b4cc'), n=26, op=(.95, .8))], belly_fins=[F(.56, .84, 54, [.7, 1, 1, .95, .7], .4, ('#e8624a', '#38b4cc'), n=16, op=(.95, .8)), F(.29, .335, 76, 'tri', .6, ('#38b4cc', '#7ad8dc'), front=True)],
    tail=dict(kant=[(1.12, -1), (.8, -.62), (.68, 0), (.8, .62), (1.12, 1)], len=158, h=136, col=('#f4d22e', '#28a8b0', '#2a7ac8'), falt=[([(.42, -.5), (.62, 0), (.42, .5), (.5, 0)], '#f07a5a', .8)], op=(.96, .92)), pec=dict(size=130, spread=1, col=('#e87a5a', '#6ad0d0'), op=(.9, .5)), eye=dict(t=.12, v=.5, r=17, iris=('#f8d060', '#d8803a', '#3a2a14')), gill=.24, mouth=dict(len=.03, slope=.1, lips='#f0f0e0'),
    fram=lambda b: f'<path d="M {W.NOSE-20} {b.F.cap_cy-10:.0f} q 24 -8 {b.F.cap_rx+16:.0f} 8 q -6 8 -18 6 Z M {W.NOSE-18} {b.F.cap_cy+4:.0f} q 14 6 {b.F.cap_rx+8:.0f} 0 q -4 14 -22 14 Z" fill="#f4f6e4" stroke="rgba(30,60,60,.6)" stroke-width="1.8"/>'))

A('galtlappfisk', 'Galtläppfisk', 'Lachnolaimus maximus', 'salt', .4, 10, 'dag', 'C:s G:s', sol(
    [(0, '#8a2a24'), (.2, '#d0644a'), (.44, '#ec9c7e'), (.7, '#f6c8b0'), (1, '#fbe6da')], ('#b8402e', '#ec8a64'), ('#c85a3e', '#f0a080'), ped_x=360,
    profil=[(0, 8, 16), (.025, 28, 36), (.06, 52, 58), (.11, 92, 84), (.18, 152, 116), (.28, 190, 142), (.42, 184, 150), (.59, 138, 128), (.76, 84, 80), (.9, 54, 52), (1, 49, 48)], scales=(20, .5), pat_flat=True,
    pattern=[('sken', .92, -.5, 26, '#2a1014', .9)], over=[('yta', [(-.01, .15), (.05, .02), (.12, -.1), (.2, -.72), (.22, -1.1), (.1, -1.1), (.02, -.8)], '#6a1a1e', .78, 'b8')],
    back_fins=[F(.36, .62, 50, [.8, .9, .9, 1], .4, ('#b8402e', '#ec8a64'), n=13), F(.61, .84, 96, [.6, .85, 1, .8, .4], .75, ('#b8402e', '#ec8a64'), n=11)], belly_fins=[F(.58, .84, 86, [.6, .75, .9, 1, .6], .65, ('#c85a3e', '#f0a080'), n=13), F(.31, .355, 90, 'tri', .6, ('#b8402e', '#ec8a64'), front=True)],
    bak=lambda b: ''.join(W.skara(b, t, t + .022, h, dr, ('#8a2a24', '#d8644a', '#f0946a')) for t, h, dr in ((.26, 176, 112), (.29, 160, 104), (.32, 138, 92))),
    tail=dict(kant=[(1.2, -1), (.8, -.7), (.76, 0), (.8, .7), (1.2, 1)], len=152, h=132, col=('#c85a3e', '#a83426')), eye=dict(t=.135, v=.48, r=19, iris=ROD), gill=.255, mouth=dict(len=.085, slope=.16, drop=4, lips='#f4d8c8'), fram=lambda b: tander(b, [(.008, .04), (.02, .1)], 15)))

A('koffertfisk', 'Blåklottrad koffertfisk', 'Acanthostracion quadricornis', 'salt', .1, 1.5, 'dag', 'C:s', dict(
    ped_x=372, profil=[(0, 24, 22), (.02, 48, 44), (.06, 76, 74), (.13, 116, 118), (.22, 146, 150), (.38, 152, 160), (.55, 136, 150), (.7, 104, 122), (.78, 74, 88), (.83, 48, 50), (.9, 32, 31), (1, 29, 28)],
    body=[(0, '#8a8a3a'), (.26, '#c8b84e'), (.5, '#e6d678'), (.76, '#f4ecc0'), (1, '#fbf8e8')], scales=(6, 0), pat_flat=True, sheen=.42, gill=.0, slut=.8, pattern=[('rutnat', '#a89a42', 38, 3, .5, .24, .86), ('rader', [-.86, -.62, -.38, -.14, .1, .34, .58], 11, '#2a8ae0', 9.5, .9, .24, .97, .22, 'b1', 1.6), ('stank', 34, '#2a8ae0', 4, 7, .9, .22, .98, -.95, .8)],
    over=[('svep', [(.01, -.3), (.07, -.1), (.13, .0), (.2, .02)], 9, '#2a8ae0', .9), ('svep', [(.015, .3), (.08, .34), (.15, .36), (.22, .3)], 9, '#2a8ae0', .9), ('svep', [(.03, .75), (.09, .68), (.17, .66)], 9, '#2a8ae0', .85), ('svep', [(.1, -.62), (.16, -.4), (.22, -.36)], 9, '#2a8ae0', .9), ('svep', [(.2, -.12), (.206, .08), (.2, .26)], 13, 'rgba(60,40,10,.6)', .8)],
    bak=lambda b: W.horn(b, b.F.x(.105), b.F.yt(.105) + 14, 34, 78, 26, ('#f4e6a8', '#c8b450', '#8a7a30'), boj=-20) + W.horn(b, b.F.x(.745), b.F.yb(.745) - 16, 198, 76, 26, ('#f4e6a8', '#c8b450', '#8a7a30'), boj=14), back_fins=[F(.7, .775, 86, 'round', .55, ('#c8b84e', '#ece09a'), n=9)], belly_fins=[F(.76, .815, 72, 'round', .5, ('#c8b84e', '#ece09a'), n=8)],
    tail=dict(type='form', kant='rund', len=168, h=84, col=('#c8b84e', '#e0cc6a'), spots=('#2a8ae0', 14, 7)), pec=dict(t=.235, v=.14, size=92, ang=6, spread=1.3, col=('#d8c868', '#f0e8b0')), eye=dict(t=.125, v=.52, r=25, iris=('#f6e07a', '#c89a2c', '#1c4a7a')), mouth=dict(len=.03, slope=.1, drop=6, lips='#e8c878'),
    fram=lambda b: W.horn(b, b.F.x(.09), b.F.yt(.09) + 22, 22, 82, 28, ('#faf0be', '#d8c460', '#9a8a38'), boj=-18)))

A('sjohast', 'Amerikansk sjöhäst', 'Hippocampus erectus', 'salt', .003, .03, 'skymning', 'C:s', dict(rita=W.sjohast, farg=('#8a4a1c', '#d08a34', '#f4d088', '#5a2c10')))

A('muranagron', 'Grön muräna', 'Gymnothorax funebris', 'salt', 1, 29, 'natt', 'C:s G:s', dict(
    ped_x=70, profil=[(0, 16, 18), (.015, 28, 28), (.045, 42, 38), (.085, 62, 48), (.13, 78, 58), (.2, 80, 64), (.34, 72, 66), (.52, 62, 60), (.7, 48, 46), (.86, 30, 28), (1, 9, 9)], boj=[(0, -10), (.13, -4), (.3, 44), (.5, 6), (.7, -46), (.87, -8), (1, 26)],
    body=[(0, '#3a5c14'), (.35, '#5e8a1e'), (.62, '#86ac34'), (1, '#b0c85a')], scales=(6, 0), sheen=.4, gill=0, slut=1.6, pat_flat=True, inner=.6, pattern=[('strimmor', [.86], 4, '#3a5410', .5, .22, .96), ('mottle', 40, '#3a5c14', (8, 18), (-1, .8), .25)], over=[('sken', .168, .1, 9, '#141c06', .95), ('svep', [(.1, .2), (.12, .4), (.1, .7)], 3, '#2a4010', .5), ('svep', [(.12, .3), (.14, .5), (.12, .8)], 3, '#2a4010', .4)],
    back_fins=[F(.1, 1, 44, [.3, .8, 1, 1, 1, 1, .9, .6], .3, ('#54801c', '#88ac3a'), n=70, op=(.96, .9), ray='rgba(30,50,10,.3)')], belly_fins=[F(.46, 1, 28, [.5, 1, 1, .9, .6], .3, ('#6a9024', '#9ab84a'), n=40, op=(.96, .9), ray='rgba(30,50,10,.3)')],
    tail=dict(type='form', kant='rund', len=34, h=24, col=('#54801c', '#88ac3a'), n=5), eye=dict(t=.05, v=.62, r=11, iris=('#e8e8a0', '#8a9a2a', '#1c2a0a')), mouth=dict(len=.088, slope=.12, drop=6, lips='#c8d470'),
    fram=lambda b: tander(b, [(.004 + i * .0095, .1 + i * .035) for i in range(8)], 11) + tander(b, [(.009 + i * .0105, .42 + i * .03) for i in range(6)], 10, upp=True) + ''.join(W.horn(b, *b.F.pkt(t, v), a, l, 8, ('#d8d850', '#a8b830', '#5a7010')) for t, v, a, l in ((.004, -.5, 42, 20),))))


def ringar(b, L):      # örnrockans vita ringar och prickar
    s = ''
    for x, y in W.spridda(b, L, 0, 39, 13):
        k = max(.45, 1 - abs(y - 450) / 560) * b.F.rng.uniform(.8, 1.15) * (1 if x < 960 else .55); q = 12.5 * k; s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{q*1.12:.1f}" ry="{q:.1f}" fill="{"#f4f8f8" if q < 9 or b.F.rng.random() < .35 else "none"}" stroke="#f4f8f8" stroke-width="{max(2.4, q*.42):.1f}" opacity=".93" filter="url(#b1)"/>'
    return s


A('prickigornrocka', 'Prickig örnrocka', 'Aetobatus narinari', 'salt', 5, 230, 'skymning', 'C:s G:s', dict(rita=W.rocka, farg=('#0e2236', '#1e4260', '#3a6a88'), ogon=(1002, 62), huvud=990, prickar=ringar,
    halv=[(1156, 0), (1144, 24), (1096, 44), (1040, 58), (984, 66), (944, 92), (906, 170), (858, 290), (806, 398), (762, 456), (742, 446), (738, 372), (716, 250), (672, 140), (622, 66), (592, 32), (584, 12)], svans=[(600, 450, 17), (520, 451, 12), (400, 456, 8), (240, 462, 6), (60, 458, 4.6), (-130, 444, 3.4), (-320, 436, 1.6)], tagg=[(548, 450, 56), (526, 450, 44)],
    fram=lambda b: f'<path d="M 634 440 C 606 420, 578 418, 556 430 L 570 450 Z" fill="#2a5070" stroke="rgba(10,20,30,.5)" stroke-width="1.5" opacity=".95"/><path d="M 1066 412 C 1110 418, 1144 432, 1152 450 C 1144 468, 1110 482, 1066 488" fill="none" stroke="rgba(10,20,30,.45)" stroke-width="3" filter="url(#b1)"/>'))

A('cobia', 'Cobia', 'Rachycentron canadum', 'salt', 3, 61.5, 'dag', 'C:s G:s', dict(
    ped_x=230, profil=[(0, 14, 18), (.02, 28, 30), (.06, 42, 42), (.13, 58, 58), (.24, 76, 76), (.4, 86, 86), (.57, 76, 76), (.75, 50, 50), (.9, 28, 28), (1, 22, 22)], body=[(0, '#22201c'), (.3, '#4a4438'), (.46, '#6a6250'), (.58, '#b8b09c'), (.75, '#e8e4d8'), (1, '#f8f7f2')], scales=(6, .15), sheen=.45, slut=.9, pat_flat=True,
    pattern=[('svep', [(.2, .02), (.5, -.02), (.8, .0), (1, 0)], 24, '#1c1a16', .85, 'b4'), ('svep', [(.2, .32), (.5, .3), (.92, .3)], 13, '#f4f2ea', .85, 'b4'), ('svep', [(.22, -.36), (.55, -.4), (.94, -.36)], 12, '#d8d2c2', .7, 'b4')], over=[('svep', [(.02, .0), (.1, .06), (.215, .02)], 20, '#1c1a16', .75, 'b4')], gill=.21, gill_col='#8a7a6a',
    back_fins=[F(.5, .92, 104, [1, .8, .52, .38, .3, .26, .2], .8, ('#22201c', '#5a5444'), n=24, op=(.96, .94))], belly_fins=[F(.58, .92, 84, [1, .72, .48, .36, .28, .2], .75, ('#4a4438', '#8a8270'), n=20, op=(.96, .94)), F(.255, .29, 54, 'tri', .7, ('#4a4438', '#8a8270'), front=True, n=6)],
    bak=lambda b: ''.join(f'<path d="M {b.F.x(t)+7:.0f} {b.F.yt(t)+6:.0f} L {b.F.x(t)-20:.0f} {b.F.yt(t)-15:.0f} L {b.F.x(t)-9:.0f} {b.F.yt(t)+6:.0f} Z" fill="#2c2a24"/>' for t in (.27, .3, .33, .36, .39, .42, .45)), fram=lambda b: W.brost(b, .235, .42, 176, 44, 24, ('#2c2a24', '#4a463a'), 7, .3),
    tail=dict(type='form', kant=[(1.16, -1), (.6, -.5), (.34, 0), (.56, .46), (.98, .88)], len=194, h=158, col=('#22201c', '#4a4438'), op=(.97, .95)), eye=dict(t=.095, v=.02, r=14, iris=MORK), mouth=dict(len=.085, slope=.03, drop=-6)))

A('kungsmakrill', 'Kungsmakrill', 'Scomberomorus cavalla', 'salt', 2, 42.2, 'dag', 'C:s G:o', mort(
    [(0, '#1c4258'), (.2, '#4a7a90'), (.36, '#9ebcc6'), (.54, '#dfe8ea'), (1, '#fafbfb')], ('#2c4450', '#5e7a86'), ('#8a9aa2', '#c4ced2'), ped_x=212,
    profil=[(0, 8, 9), (.03, 20, 21), (.08, 36, 36), (.17, 56, 55), (.32, 74, 74), (.48, 72, 74), (.65, 53, 55), (.81, 30, 31), (.92, 17, 17), (1, 14, 14)], scales=(6, .1), sheen=.75, slut=.9, pattern=[('svep', [(.2, -.44), (.4, -.42), (.52, -.1), (.6, .16), (.8, .06), (1, .0)], 3, '#2c5264', .65)], finlets=(9, '#3a5a68'),
    back_fins=[F(.26, .52, 50, [1, .96, .8, .62, .5, .4], .35, ('#3a5260', '#8aa0aa'), n=14, scallop=.12), F(.56, .68, 78, [1, .72, .42, .24], .7, ('#2c4450', '#5e7a86'), n=11)], belly_fins=[F(.58, .7, 74, [1, .72, .42, .24], .7, ('#8a9aa2', '#c4ced2'), n=11), F(.255, .285, 34, 'tri', .7, ('#8a9aa2', '#c4ced2'), front=True, n=5)],
    tail=dict(kant=[(1.02, -1), (.46, -.48), (.2, 0), (.46, .48), (1.02, 1)], len=186, h=164, col=('#2c4450', '#4a6674'), op=(.97, .94)), pec=dict(t=.22, v=.0, size=92, ang=12, col=('#3a5260', '#7a929e'), op=(.95, .8)), eye=dict(t=.1, v=.12, r=15), gill=.215, mouth=dict(len=.095, slope=.06), fram=lambda b: tander(b, [(.012 + i * .012, .05 + i * .02) for i in range(7)], 10)))

A('tarpon', 'Tarpon', 'Megalops atlanticus', 'salt & bräckt', 10, 130, 'natt', 'C:m G:m T:m', mort(
    [(0, '#1e3c50'), (.16, '#4a7288'), (.32, '#9ab6c2'), (.5, '#dce6e8'), (.76, '#f2f5f5'), (1, '#fcfdfd')], ('#34464e', '#7a8c94'), ('#6a7c84', '#b0bec4'), ped_x=272, sheen=.72,
    profil=[(0, 8, 26), (.02, 24, 48), (.06, 46, 72), (.13, 74, 98), (.26, 106, 128), (.42, 112, 134), (.59, 90, 104), (.76, 54, 58), (.9, 33, 34), (1, 29, 29)], scales=(8, 0), pattern=[('fjall', '#3a5868', 3.6, 46, .8), ('rader', [-.7, -.4, -.1, .2, .5], 15, '#ffffff', 8, .5, .24, .95, .1, 'b4', 1)],
    back_fins=[], belly_fins=[F(.68, .85, 92, [1, .62, .36, .24, .2], .7, ('#6a7c84', '#b0bec4'), n=15), F(.43, .475, 66, 'tri', .7, ('#6a7c84', '#b0bec4'), front=True, n=7)], bak=lambda b: W.skara(b, .43, .545, 118, 20, ('#34464e', '#5a6c76', '#7a8c94'), True, 9) + W.horn(b, b.F.x(.54), b.F.yt(.54) + 3, 176, 176, 11, ('#7a8c94', '#4a5c66', '#2c3c44'), boj=18),
    tail=dict(kant=[(1.08, -1), (.58, -.46), (.3, 0), (.58, .46), (1.08, 1)], len=214, h=192, col=('#34464e', '#5e707a')), pec=dict(v=.72, size=108, t=.225), eye=dict(t=.09, v=-.02, r=26), gill=.215, mouth=dict(len=.085, slope=.72, drop=-14, lips='#c8d2d4')))

A('storhammarhaj', 'Stor hammarhaj', 'Sphyrna mokarran', 'salt', 60, 580, 'skymning', 'G:m', haj(
    [(0, '#3c4644'), (.26, '#6a7874'), (.48, '#9aa6a0'), (.6, '#dce0da'), (1, '#f8f8f5')], ('#4a5552', '#76837e'), 1.02, 1.02, ped_x=232, eye=dict(r=0, t=.1), mouth=dict(len=.055, slope=0, drop=40, back=.075),
    bak=lambda b: W.skara(b, .29, .41, 226, 44, ('#4a5552', '#66736e', '#808d88'), flik=.2, kurv=.9) + W.skara(b, .72, .8, 74, 18, ('#4a5552', '#76837e'), flik=.4) + W.skara(b, .7, .79, 62, 20, ('#7c8984', '#aeb8b2'), False, flik=.4) + W.skara(b, .53, .6, 58, 16, ('#7c8984', '#aeb8b2'), False, flik=.2),
    tail=dict(kant=[(1.3, -1), (.84, -.68), (.4, -.18), (.38, .1), (.6, .56)], len=214, h=216), fram=lambda b: W.brost(b, .235, .6, 196, 74, 52, ('#5a6662', '#8a9690')) + W.hammare(b, 146, 82, ('#3c4644', '#7a8883', '#b4beb8'), '#f4f4ee', 0, 11)))


def sagtander(b):
    s = ''
    for i in range(23):
        t = .012 + i * .0117; k = 13 + i * .32
        for sg in (-1, 1): x, y = b.F.pkt(t, sg); b.extra_pts.append((x + 3, y + sg * k)); s += f'<path d="M {x-6:.1f} {y-sg*3:.1f} Q {x-1:.1f} {y+sg*k*.6:.1f} {x+4:.1f} {y+sg*k:.1f} Q {x+5:.1f} {y+sg*k*.5:.1f} {x+6:.1f} {y-sg*3:.1f} Z" fill="#f6f0da" stroke="rgba(60,50,35,.6)" stroke-width="1.1"/>'
    return s


A('sagfisk', 'Småtandad sågfisk', 'Pristis pectinata', 'salt & bräckt', 20, 350, 'natt', 'C:l G:l', haj(
    [(0, '#4a4834'), (.26, '#7c7858'), (.5, '#a8a282'), (.64, '#dcd8c4'), (1, '#f8f6ee')], ('#5a563e', '#8e8a6a'), ped_x=150, slits=None,
    profil=[(0, 9, 9), (.02, 13, 13), (.1, 15, 15), (.2, 18, 18), (.275, 22, 22), (.31, 36, 32), (.36, 52, 42), (.43, 66, 50), (.52, 68, 52), (.64, 54, 44), (.78, 34, 29), (.91, 20, 18), (1, 15, 14)], pattern=[('stank', 30, '#3a3826', 5, 10, .3, .42, .95, -.9, .1, 'b4')], over=[('svep', [(.0, 0), (.15, 0), (.29, 0)], 5, '#4a4834', .4), ('svep', [(.01, -.55), (.15, -.55), (.29, -.5)], 4, '#f0ecd8', .5), ('sken', .345, -.32, 8, '#17160e', .9)],
    bak=lambda b: sagtander(b) + W.skara(b, .53, .62, 126, 26, ('#5a563e', '#7a7658', '#968f70'), flik=.2) + W.skara(b, .75, .835, 112, 26, ('#5a563e', '#7a7658', '#968f70'), flik=.2) + W.skara(b, .6, .67, 40, 16, ('#8e8a6a', '#bab596'), False, flik=.2),
    fram=lambda b: W.brost(b, .415, .5, 176, 108, 30, ('#6e6a4e', '#98936f'), buk=.6), tail=dict(kant=[(1.24, -1), (.86, -.66), (.44, -.14), (.4, .16), (.5, .5)], len=170, h=136), eye=dict(t=.322, v=.42, r=9, iris=('#e8dc9a', '#a8984a', '#2a2612')), mouth=dict(len=.012, slope=0, drop=300)))

# ================= GOLFEN =================
A('rodsnapper', 'Röd snapper', 'Lutjanus campechanus', 'salt', .5, 22.8, 'natt', 'G:o', snapp(
    [(0, '#a01c1c'), (.24, '#d8403a'), (.46, '#ee7a6a'), (.66, '#f8b4a4'), (.84, '#fcdcd2'), (1, '#fef2ec')], ('#b8241e', '#f0746a'), ('#d84a3a', '#f8a090'), ped_x=352, profil=[(0, 10, 14), (.03, 40, 34), (.07, 80, 54), (.13, 136, 84), (.22, 184, 114), (.34, 198, 134), (.48, 178, 136), (.64, 128, 114), (.8, 74, 70), (.92, 46, 44), (1, 42, 41)],
    pattern=[('sken', .62, -.72, 22, '#6a0e12', .55)], tail=dict(kant='gaffel', edge='#7a1010', kw=12), eye=dict(r=25), fram=lambda b: tander(b, [(.014, .1), (.03, .14)], 11)))

A('rodgrouper', 'Röd grouper', 'Epinephelus morio', 'salt', 1, 19.2, 'dag', 'G:o', grouper(
    [(0, '#6a2e1c'), (.26, '#9a4c30'), (.5, '#c07252'), (.72, '#dca080'), (1, '#f0ccb4')], ('#7a3a24', '#b87050'), ('#9a4c30', '#cc8464'), ped_x=336, pattern=[('stank', 26, '#f0d4c0', 10, 24, .55, .24, .97, -.85, .6, 'b4'), ('stank', 34, '#5a2414', 12, 24, .35, .22, .97, -.95, .5, 'b8')], over=[('stank', 26, '#3a140c', 2, 3.4, .6, .06, .2, -.3, .5, 'b1', 1, False)],
    back_fins=[F(.29, .84, 82, [.8, 1, .97, .94, .92, .94, .9, .6], .35, ('#7a3a24', '#b87050'), n=26, edge='rgba(40,16,10,.7)')], tail=dict(kant='rak', len=144, h=118, edge='rgba(40,16,10,.8)'), eye=dict(r=20, iris=('#8ae0a0', '#3a8a5a', '#123020'))))

A('tunnina', 'Tunnina', 'Euthynnus alletteratus', 'salt', 1, 16.3, 'dag', 'G:s', mort(
    [(0, '#142c50'), (.2, '#2e5888'), (.36, '#7a9cc0'), (.5, '#ccd8e2'), (.72, '#f0f3f6'), (1, '#fcfcfd')], ('#1c2c44', '#46607e'), ('#8a96a4', '#c4ccd4'), ped_x=272,
    profil=[(0, 9, 10), (.03, 32, 32), (.08, 60, 58), (.17, 96, 92), (.31, 122, 116), (.46, 118, 114), (.62, 82, 82), (.78, 40, 40), (.9, 18, 18), (1, 14, 14)], scales=(6, .1), sheen=.7, slut=.9, pat_flat=True, finlets=(8, '#2c4464'),
    pattern=[('svep', [(.45 + i * .068, -1.0), (.485 + i * .068, -.72), (.47 + i * .068, -.5), (.51 + i * .068, -.28)], 11 - i, '#0c1c38', .85) for i in range(7)] + [('svep', [(.42, -.5), (.6, -.34), (.8, -.24), (.96, -.2)], 7, '#0c1c38', .7)] + [('stank', 0, '#000', 1, 2)], over=[],
    back_fins=[F(.27, .5, 88, [1, .78, .5, .3, .2, .14], .3, ('#1c2c44', '#5e7894'), n=13, scallop=.14), F(.55, .64, 48, [1, .6, .3], .7, ('#1c2c44', '#46607e'), n=8)], belly_fins=[F(.6, .68, 48, [1, .6, .3], .7, ('#8a96a4', '#c4ccd4'), n=8), F(.27, .31, 46, 'tri', .7, ('#5e6e80', '#a4b0bc'), front=True, n=6)],
    tail=dict(kant=[(.94, -1), (.42, -.52), (.18, 0), (.42, .52), (.94, 1)], len=178, h=176, col=('#1c2c44', '#34506e'), op=(.97, .94)), pec=dict(t=.23, v=.05, size=104, ang=16, spread=.7, col=('#1c2c44', '#5e7894'), op=(.95, .8)), eye=dict(t=.1, v=.08, r=17), gill=.215, mouth=dict(len=.08, slope=.1),
    fram=lambda b: ''.join(f'<ellipse cx="{(q := b.F.pkt(t, v))[0]:.0f}" cy="{q[1]:.0f}" rx="7" ry="6" fill="#1c2c44" opacity=".8" filter="url(#b1)"/>' for t, v in ((.275, .52), (.305, .6), (.29, .74), (.335, .54), (.325, .74)))))

A('drottningtryckarfisk', 'Drottningtryckarfisk', 'Balistes vetula', 'salt', .3, 6.4, 'dag', 'G:s', sol(
    [(0, '#2a6a86'), (.24, '#3f9aa8'), (.48, '#6ab8a0'), (.68, '#c8c878'), (.86, '#f0cc5c'), (1, '#f6dc84')], ('#2a86b8', '#6ac0dc'), ('#2a86b8', '#6ac0dc'), ped_x=392,
    profil=[(0, 24, 20), (.025, 56, 48), (.07, 94, 90), (.15, 146, 144), (.28, 192, 196), (.43, 206, 204), (.58, 178, 172), (.73, 114, 110), (.86, 60, 58), (.94, 44, 43), (1, 46, 45)], scales=(24, .1), pat_flat=True, gill=0, sheen=.4,
    pattern=[('rutnat', '#1c5a6c', 21, 2.6, .6, .27, .98), ('yta', [(.86, -1.1), (.9, -1.1), (.92, 1.1), (.88, 1.1)], '#2a9ad8', .6, 'b4')], over=[('svep', [(.0, .1), (.08, .2), (.16, .42), (.235, .5)], 13, '#2a9ae0', .95), ('svep', [(.03, .55), (.1, .6), (.17, .78), (.22, .84)], 13, '#2a9ae0', .95)] + [('svep', [(.158, -.28), (.158 + .055 * math_c, -.28 + .3 * math_s)], 6, '#143a6a', .85) for math_c, math_s in ((-1, -.8), (-.5, -1.5), (.3, -1.7), (1, -1), (1.2, -.1), (1, .8), (.2, 1.0))] + [('svep', [(.235, -.2), (.238, .06), (.232, .3)], 9, '#143a6a', .7)],
    back_fins=[F(.27, .41, 96, 'spiny', .35, ('#2a6a86', '#5ab0c8'), n=5, scallop=.35, edge='#1c4a8a')], belly_fins=[F(.44, .47, 40, 'tri', .8, ('#c8a84a', '#e8cc7a'), n=4, front=True)], bak=lambda b: W.skara(b, .5, .82, 176, 92, ('#2a86b8', '#4ab0d8', '#8ad4e4'), True, 17, kurv=.8) + W.skara(b, .53, .82, 134, 34, ('#2a86b8', '#4ab0d8', '#8ad4e4'), False, 15, kurv=.8),
    tail=dict(kant=[(1.5, -1), (.86, -.62), (.68, -.2), (.68, .2), (.86, .62), (1.5, 1)], len=132, h=146, col=('#e0c050', '#2a9ad8', '#1c6ab8'), op=(.96, .94)), pec=dict(t=.262, v=.1, size=76, ang=6, spread=1.2, col=('#d8c060', '#f0e0a0')), eye=dict(t=.158, v=.44, r=22, iris=('#f8c850', '#d07a24', '#1c2a4a')), mouth=dict(len=.03, slope=.1, lips='#f0d8a0'), fram=lambda b: tander(b, [(-.004, .02), (.006, .04)], 11)))

A('storseriola', 'Bärnstensfisk', 'Seriola dumerili', 'salt', 3, 70.6, 'dag', 'G:s', makt(
    [(0, '#4a5a5a'), (.2, '#8a8f84'), (.38, '#bcb8a4'), (.56, '#e6e2d4'), (1, '#fbfaf6')], ('#5a5a44', '#a89c5c'), ('#8a8258', '#ccc08a'), ped_x=268,
    profil=[(0, 12, 13), (.025, 34, 30), (.07, 62, 52), (.15, 94, 80), (.28, 116, 106), (.43, 112, 110), (.6, 84, 86), (.77, 46, 47), (.9, 24, 24), (1, 19, 19)], pat_flat=True, pattern=[('svep', [(.21, -.18), (.5, -.12), (.8, -.06), (1, 0)], 26, '#eab83a', .85, 'b4')], over=[('svep', [(.02, -.1), (.08, -.3), (.14, -.62), (.2, -.95)], 20, '#4a4a30', .75, 'b4'), ('svep', [(.14, -.12), (.225, -.18)], 20, '#eab83a', .7, 'b4')],
    back_fins=[F(.3, .4, 42, 'spiny', .3, ('#5a5a44', '#a89c5c'), n=7), F(.42, .95, 84, [1, .62, .44, .36, .3, .26, .2], .7, ('#5a5a44', '#a89c5c'), n=26)], belly_fins=[F(.58, .95, 70, [1, .6, .42, .34, .28, .2], .7, ('#8a8258', '#ccc08a'), n=18), F(.28, .325, 70, 'tri', .7, ('#8a8258', '#ccc08a'), front=True)],
    tail=dict(len=202, h=170, col=('#6a6240', '#a89850')), pec=dict(t=.235, v=.35, size=100, ang=16, col=('#8a8258', '#ccc08a')), eye=dict(t=.105, v=.24, r=20, iris=GULD), mouth=dict(len=.09, slope=.12, drop=4)))

A('tegelfisk', 'Tegelfisk', 'Lopholatilus chamaeleonticeps', 'salt', 1, 30, 'natt', 'G:s', bas(
    [(0, '#1c5a7a'), (.22, '#4a96b0'), (.42, '#a4c8cc'), (.6, '#f0dcc8'), (.8, '#fae4d8'), (1, '#fdf4ee')], ('#a8904a', '#e8cc62'), ped_x=296,
    profil=[(0, 22, 20), (.02, 52, 40), (.06, 90, 62), (.12, 120, 84), (.24, 132, 102), (.4, 126, 106), (.58, 102, 92), (.76, 68, 64), (.9, 44, 42), (1, 39, 38)], scales=(11, .3), sheen=.5, pat_flat=True, pattern=[('stank', 90, '#f2cc26', 5, 9.5, .95, .23, .99, -.95, .15, 'b1', 1.1, False)], over=[('sken', .09, .4, 34, '#f09a8a', .5)],
    back_fins=[F(.27, .88, 72, [.62, .85, .95, 1, 1, 1, .98, .8], .4, ('#8a8a5a', '#ecd46a'), n=28, spots=('#f2cc26', 44, 6))], belly_fins=[F(.5, .86, 56, [.7, .95, 1, 1, .8], .4, ('#c8b8b0', '#ece0da'), n=20), F(.27, .315, 74, 'tri', .7, ('#c8b8b0', '#ece0da'), front=True)],
    bak=lambda b: W.skara(b, .15, .245, 72, 26, ('#c8a02a', '#f0cc30', '#f8e06a')), tail=dict(kant='gaffel', len=158, h=134, col=('#6a8a92', '#d8c46a'), spots=('#f2cc26', 24, 7)), pec=dict(size=140, spread=.6, col=('#d8c088', '#f4e8c0')), eye=dict(t=.115, v=.54, r=22), gill=.225, mouth=dict(len=.075, slope=.18, drop=10)))

A('cuberasnapper', 'Cuberasnapper', 'Lutjanus cyanopterus', 'salt', 5, 56.6, 'natt', 'G:m', snapp(
    [(0, '#3e2a2a'), (.24, '#6e4c4a'), (.48, '#9c7270'), (.7, '#c49c98'), (1, '#e4ccc6')], ('#5a3a3a', '#96706e'), ('#8a4a46', '#bc7e78'), ped_x=304, profil=[(0, 11, 16), (.03, 36, 38), (.07, 62, 60), (.14, 96, 84), (.25, 130, 108), (.38, 140, 120), (.52, 130, 118), (.67, 100, 96), (.82, 66, 63), (.93, 48, 47), (1, 45, 44)],
    pattern=[('tvar', [(.27 + i * .09, 14, -1.05, .3) for i in range(7)], '#2c1c1c', .38, 'b8'), ('fjall', '#2c1c1c', 2.2, 27, .4)], tail=dict(kant='rak', len=152, h=130), eye=dict(t=.12, v=.44, r=20, iris=ROD), mouth=dict(len=.145, slope=.14, lips='#c89088'),
    fram=lambda b: tander(b, [(.004, .06), (.018, .12), (.034, .16), (.052, .22), (.072, .3)], 21) + tander(b, [(.012, .4), (.03, .46)], 17, upp=True)))

A('warsawgrouper', 'Warsawgrouper', 'Hyporthodus nigritus', 'salt', 15, 198, 'natt', 'G:m', grouper(
    [(0, '#221c1c'), (.26, '#403434'), (.5, '#62504e'), (.74, '#86706a'), (1, '#b09a90')], ('#2c2424', '#5c4a48'), ('#2c2424', '#5c4a48'), ped_x=354, profil=[(0, 14, 28), (.03, 46, 60), (.08, 90, 94), (.17, 146, 132), (.31, 186, 164), (.46, 182, 166), (.62, 144, 138), (.78, 98, 94), (.91, 66, 63), (1, 60, 58)],
    pattern=[('mottle', 30, '#120e0e', (14, 34), (-1, .5), .35), ('stank', 28, '#b8a49a', 4, 7, .45, .24, .97, -.8, .5)], back_fins=[F(.3, .56, 102, [.42, 1, .82, .7, .62, .58, .56, .56], .32, ('#2c2424', '#5c4a48'), n=10, scallop=.28), F(.55, .84, 98, [.7, .9, 1, .95, .7], .45, ('#2c2424', '#5c4a48'))],
    tail=dict(kant='rak', len=138, h=122), eye=dict(r=19, v=.52, iris=MORK), mouth=dict(lips='#8a7068')))

A('vitmarlin', 'Vit marlin', 'Kajikia albida', 'salt', 20, 82.5, 'dag', 'G:m', dict(
    ped_x=236, profil=[(0, 4, 4), (.03, 6, 6), (.12, 9, 9), (.2, 15, 16), (.24, 28, 28), (.29, 52, 48), (.36, 74, 66), (.46, 78, 74), (.6, 66, 66), (.76, 42, 44), (.9, 23, 23), (1, 17, 17)],
    body=[(0, '#0e2450'), (.26, '#1e4a8c'), (.44, '#4a82bc'), (.56, '#c4d6e2'), (.75, '#eef2f5'), (1, '#fcfcfd')], scales=(6, 0), sheen=.62, slut=.9, pat_flat=True, pattern=[('tvar', [(.37 + i * .058, 9, -1.05, .1) for i in range(10)], '#7ac4ec', .45, 'b4'), ('svep', [(.33, .1), (.6, .08), (1, .04)], 5, '#2a5a96', .5, 'b4')], over=[('svep', [(.0, -.2), (.1, -.2), (.2, -.2)], 4, '#8ab0d8', .5)],
    back_fins=[F(.31, .8, 158, [1, .98, .74, .46, .32, .26, .24, .22, .2], .5, ('#14305e', '#3a74bc'), n=34, op=(.96, .92), spots=('#0a1a3a', 60, 6), ray='rgba(8,18,44,.45)'), F(.865, .905, 24, [1, .7, .4], .8, ('#14305e', '#3a74bc'), n=5)], belly_fins=[F(.64, .74, 74, [1, .72, .4, .2], .6, ('#14305e', '#4a82bc'), n=9, op=(.96, .92)), F(.87, .905, 22, [1, .7, .4], .8, ('#14305e', '#3a74bc'), n=5)],
    fram=lambda b: W.brost(b, .355, .62, 178, 30, 26, ('#14305e', '#3a6aa4'), 6, .2) + W.horn(b, *b.F.pkt(.365, .96), 210, 128, 9, ('#5a86b8', '#1e3e70', '#0e2450'), boj=-14), tail=dict(type='form', kant=[(1.06, -1), (.4, -.5), (.14, 0), (.4, .5), (1.06, 1)], len=182, h=206, col=('#0e2450', '#1e4680'), op=(.97, .95)),
    pec=None, eye=dict(t=.258, v=.1, r=16, iris=('#e8eef4', '#7a9ac0', '#14305e')), gill=.325, gill_bow=.12, mouth=dict(len=.115, slope=.0, drop=7, back=.15)))

A('goliatgrouper', 'Goliatgrouper', 'Epinephelus itajara', 'salt', 30, 310, 'skymning', 'G:l C:l', grouper(
    [(0, '#4a4224'), (.24, '#7a6c38'), (.48, '#a8965a'), (.72, '#ccba84'), (1, '#e6d8b0')], ('#6a5c34', '#a89458'), ('#8a7640', '#c0aa6a'), ped_x=332, profil=[(0, 18, 34), (.025, 44, 62), (.07, 76, 92), (.14, 116, 122), (.27, 160, 154), (.42, 170, 162), (.58, 146, 142), (.74, 106, 104), (.89, 72, 70), (1, 64, 62)],
    pattern=[('tvar', [(.3, 40, -1.05, .7), (.47, 38, -1.05, .7), (.64, 34, -1.05, .7), (.81, 28, -1.05, .7), (.96, 18, -1.05, .7)], '#2e2812', .42, 'b16'), ('stank', 120, '#1c180a', 3, 6.4, .85, .22, 1, -1, .6, 'b1', 1, False)], over=[('stank', 60, '#1c180a', 2.6, 5, .85, .03, .24, -.9, .7, 'b1', 1, False)],
    back_fins=[F(.31, .56, 48, 'spiny', .35, ('#6a5c34', '#a89458'), n=11), F(.55, .84, 92, [.62, .88, 1, .98, .72], .4, ('#6a5c34', '#a89458'), spots=('#1c180a', 44, 5))], belly_fins=[F(.64, .8, 84, [.6, .95, 1, .72], .4, ('#8a7640', '#c0aa6a'), spots=('#1c180a', 28, 5)), F(.29, .335, 72, 'round', .6, ('#8a7640', '#c0aa6a'), front=True)],
    tail=dict(kant='rund', len=142, h=118, spots=('#1c180a', 40, 6)), pec=dict(size=158, spread=1.2, v=.36, spots=('#1c180a', 20, 5)), eye=dict(t=.105, v=.56, r=14, iris=GULD), mouth=dict(len=.165, slope=.16, drop=-12, lips='#c8b080')))
