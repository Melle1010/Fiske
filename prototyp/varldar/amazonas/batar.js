// Båtarna i Amazonas. Det som ligger nere i båten (durk, toftar, däck) är ritat i bat/varldsbatar.py. Skrovet och relingen byggs i bat3d.js av fälten i bygg,
// och delar(D) bygger allt som sticker upp, med verktygen i varldar/batdelar.js. Bilderna tas sedan av verktyg/rita_batar.js amazonas.
(() => {
const B = 'img/varldar/amazonas/bat/', STOCKLIST = [[6.8, 58.5], [6.5, 61.2], [4.6, 63], [2, 62.8], [.2, 61], [-.5, 58], [0, 55]];
const LIST = [[4.8, 58.5], [4.5, 61.2], [3.2, 63], [1.2, 62.8], [-.5, 60.6], [-.8, 57.6], [0, 55]], PLATLIST = [[5.8, 58], [5.4, 61.4], [2.8, 63], [.4, 61.8], [-.8, 59], [-.5, 56], [1, 55]];
VARLD.lagg('amazonas', { batar: [
  { id: 'am_bat1', namn: 'Stockbåt', pris: 0, fart: 1, broms: 1, motor: false, paddel: true, bild: B + 'am_bat1.webp', ror: B + 'am_bat1-ror.webp', lang: 510, mitt: 255,
    text: 'Huggen ur en enda stor stock. Tung men trygg.',
    bygg: { virke: 'virke/stock', grund: .16, plank: true, list: STOCKLIST, listFarg: 0xffffff, listTex: 'virke/stock', lack: { rough: .75, coat: 0 }, sida: 'slat', form: { smal: [.02, .42], bak: [.03, .16], fram: [.03, .2] },
      plats: { trofe: [[1.84, 0, .5], [-1.22, .15, .25], [-1.22, -.17, .25]], fyr: [-1.82, .02], fika: [-.62, -.12], hav: [.42, .18, 0, .13] },
      delar(D) {
        D.aror(() => D.paddel([-34, 47.5, -21], [118, 46, -13], D.mat('tra', 0x9a5a30), [20, 48]));
        // en kalebass att ösa med, och en rulle rep i fören
        D.svarv(56, 17, 12, [[0, 0], [6, 1], [9, 5], [8.6, 9], [7.8, 9], [8, 5.4], [5.4, 2], [0, 1.4]], D.mat('malat', 0xc08a3e));
        for (let i = 0; i < 3; i++) D.ring(148 - i * .5, 20 + i * 2.3, 2, 8 - i * .4, 1.2, D.mat('rep', 0xc4a878));
      } } },
  { id: 'am_bat2', namn: 'Plankbåt', pris: 6800, fart: 1.42, broms: 1.33, motor: true, styr: [-113, 0], bild: B + 'am_bat2.webp', lang: 550, mitt: 300,
    text: 'Målad i alla färger. Motorn går även där det är grunt.',
    bygg: { farg: 0xc63a2e, list: LIST, listFarg: 0xeab63e, lack: { rough: .5, coat: .25 }, sida: 'bord', monster: '#f3c23c', form: { smal: [.02, .14], bak: [.03, .05], fram: [.04, .16] },
      malning(x, W, H) { for (const [y, h, f] of [[0, .3, '#2a9d9a'], [.3, .04, '#f7efd8'], [.34, .27, '#f0b832'], [.61, .04, '#f7efd8'], [.65, .35, '#c63a2e']]) { x.fillStyle = f; x.fillRect(0, H * y, W, H * h + 1); } for (let i = 0; i < 17; i++) { const u = (i + .5) / 17 * W, r = H * .1; x.fillStyle = i % 2 ? '#c63a2e' : '#235c9e'; x.beginPath(); x.moveTo(u, H * .475 - r); x.lineTo(u + r * 1.7, H * .475); x.lineTo(u, H * .475 + r); x.lineTo(u - r * 1.7, H * .475); x.fill(); } },
      plats: { trofe: [[1.95, 0, .5], [-1.1, .3, .3], [-1.1, -.3, .2]], fyr: [-1.76, -.24], fika: [.98, -.12], hav: [.36, .24, -.06, .13], livboj: .78, blommor: .69, flagga: .92 },
      delar(D) {
        const rod = D.mat('malat', 0xc8402f), svart = D.mat('jarn', 0x2c3036), stal = D.mat('metall'), krom = D.mat('krom'), tra = D.mat('tra', 0x9a6236);
        // den långskaftade motorn: en liten bensinmotor på en tapp, med propellern långt bak
        D.ror([-180, 58, 0], [-180, 74, 0], 3, undefined, stal); D.grupp(() => {
          D.lada(-16, 16, 8, 26, -12, 12, svart, 3); for (let i = 0; i < 5; i++) D.lada(-13 + i * 5, -10.6 + i * 5, 10, 25, -13.4, 13.4, stal, .4); D.lada(-12, 12, 27, 38, -13, 11, rod, 4); D.skiva(0, 39, -1, 4, 3, svart); D.skiva(18, 17, 0, 11, 4, rod, 'x'); D.skiva(20.6, 17, 0, 5, 2, krom, 'x'); D.slang([[-4, 14, 12], [-10, 14, 18], [-24, 15, 19], [-32, 17, 19]], 2.6, krom, 16);
          D.ror([-14, 14, 0], [-108, -42, 0], 2.4, undefined, stal, 10); D.ror([-14, 12, 0], [-60, -20, 0], 3.6, 3, svart, 10); D.propeller(-109, -42, 0, 9, 3, D.mat('guld', 0xd9b066), .5); D.vagg([[-96, -36], [-112, -30], [-114, -54], [-104, -52]], -.5, .5, stal, .3);
          D.ror([14, 14, 4], [58, 26, 10], 1.7, undefined, stal, 8); D.ror([50, 24, 9], [66, 28, 11], 2.5, undefined, svart, 8);
        }, { x: -180, h: 70, r: -.1 });
        // en korg med bananer, en lerkruka och en paddel
        const gul = D.mat('malat', 0xf2cb3a), lera = D.mat('matt', 0xb5633c); D.svarv(44, 17, 18, [[0, 0], [13, 0], [17, 15], [18, 17], [16, 17], [12, 3], [0, 2]], D.mat('korg', 0xc99a56), 24); for (let i = 0; i < 7; i++) { const a = i * .5 - 1.4; D.slang([[38 + i * 1.6, 27, 8 + i * 1.6], [44 + Math.cos(a) * 3, 38, 16 + i], [50, 34 - i * .4, 25 + i * .8]], 2.3, gul, 10); }
        D.svarv(62, 17, -20, [[0, 0], [7, 0], [12, 8], [11, 18], [5, 24], [5, 27], [7.5, 30], [6, 30], [3.6, 26]], lera, 24); D.ring(62, 33, -20, 11.6, .8, D.mat('malat', 0xf0e2c2)); D.paddel([-92, 47.5, -28], [100, 49, -22], tra, [15, 50]);
        for (const s of [-1, 1]) D.klot(190, 68, s * 21.6, 3.4, D.mat('malat', 0xf7efd8), 1.2, 1, .4), D.klot(191, 68, s * 23, 1.7, D.mat('malat', 0x1c1f24), 1.2, 1, .4);
      } } },
  { id: 'am_bat3', namn: 'Flodkanot', pris: 36000, fart: 1.83, broms: 1.67, motor: true, styr: [-194, 0], bild: B + 'am_bat3.webp', lang: 542, mitt: 280,
    text: 'Lång och smidig, med soltak mot den heta solen.',
    bygg: { virke: 'virke/stock', grund: .16, list: LIST, listFarg: 0xf4f0e2, lack: { rough: .5, coat: .4 }, sida: 'bord', monster: '#f7efd8', form: { smal: [.02, .22], bak: [.03, .06], fram: [.03, .16] }, motor: { l: 44, b: 31, x: -212, h: 37, kapa: 0x1d3c5a, metall: 0, lyft: -5 },
      malning(x, W, H) { x.fillStyle = '#f4f0e2'; x.fillRect(0, H * .02, W, H * .13); x.fillStyle = '#e8762c'; x.fillRect(0, H * .19, W, H * .1); },
      plats: { trofe: [[2.02, 0, .5], [-1.88, .22, .3], [-1.88, -.22, .2]], fyr: [1.76, .0], fika: [1.06, -.12], hav: [.42, .3, -.05, .13], flagga: .93, mas: .4, livboj: .72, blommor: .66, burk: .69 },
      delar(D) {
        const bambu = D.mat('bambu'), vit = D.mat('duk', 0xf6f1e2), orange = D.mat('duk', 0xe8762c), rep = D.mat('rep');
        // soltaket: randigt tyg på bambustolpar
        const zb = x => x < -120 ? 50 : 56; for (const s of [-1, 1]) { for (const x of [-158, -110, -64]) { D.ror([x, 40, s * zb(x)], [x, 166, s * 58], 2.4, 2.1, bambu, 10); D.ring(x, 160, s * 57.6, 2.8, 1, rep); } D.ror([-168, 167, s * 58], [-54, 167, s * 58], 2.2, undefined, bambu, 10); } for (const x of [-158, -110, -64]) D.slang([[x, 167, -59], [x, 178, -34], [x, 183, 0], [x, 178, 34], [x, 167, 59]], 1.7, bambu, 24); D.ror([-168, 184, 0], [-54, 184, 0], 1.8, undefined, bambu, 10);
        for (let i = 0; i < 8; i++) D.soltak(-168 + i * 14.4, -168 + (i + 1) * 14.4, -64, 64, 169, 18, i % 2 ? vit : orange, 13, 5);
        // korgar under taket, åra och rep
        D.svarv(-86, 18, 6, [[0, 0], [14, 0], [18, 18], [19, 20], [0, 21]], D.mat('korg', 0xc99a56), 24); D.lada(-150, -118, 18, 38, -16, 14, D.mat('tra', 0xa9713e), 1.5); D.lada(-151, -117, 38, 41, -17, 15, D.mat('tra', 0xc08a54), 1.2);
        D.paddel([-52, 47, 30], [120, 50, 34], D.mat('tra', 0xc08a50), [16, 52]); D.tross(146, 40, -2, 12, 3); D.svarv(66, 18, -30, [[0, 0], [7, 0], [11, 8], [9, 17], [4, 22], [6, 25], [3, 24]], D.mat('matt', 0xb5633c), 20);
        // en lykta under taket
        D.ror([-64, 178, 0], [-64, 162, 0], .5, undefined, rep, 5); D.svarv(-64, 142, 0, [[0, 0], [6, 0], [6, 3], [5, 4], [5, 15], [6, 16], [3, 21], [0, 22]], D.mat('jarn'), 12); D.skiva(-64, 151.5, 0, 5.4, 10, D.mat('lampa', 0xffd58a));
      } } },
  { id: 'am_bat4', namn: 'Forsbåt', pris: 110000, fart: 2.3, broms: 2.05, motor: true, styr: [-150, 0], bild: B + 'am_bat4.webp', lang: 530, mitt: 285,
    text: 'Studsar mellan stenarna i forsen och blir aldrig arg.',
    bygg: { farg: 0xee9a20, list: [[6, 62.4], [3, 63], [0, 62.6], [-3, 61.6], [-6, 59.6], [-9.3, 56]], listFarg: 0xee9a20, listMalad: 1, lack: { rough: .42, coat: .2 }, sida: 'tub', monster: '#1f2a33', form: { smal: [0, .5], bak: [0, .12], fram: [0, .14] }, motor: { l: 46, b: 32, x: -226, h: 39, kapa: 0x20242a, metall: 0, lyft: 2 },
      malning(x, W, H) { x.fillStyle = '#ee9a20'; x.fillRect(0, 0, W, H); x.fillStyle = '#2b3138'; for (const u of [55, 143, 267, 355]) x.fillRect((u - 5.5) / 425 * W, 0, 11 / 425 * W, H * .62); x.fillRect(0, H * .62, W, H * .38); },
      plats: { trofe: [[1.02, 0, .5], [-1.12, .36, .3], [-1.12, -.36, .2]], fyr: [-1.5, .0], fika: [.42, -.26], hav: [.5, .22, -.03, .14], livboj: .76, flagga: .93, blommor: .68, ankare: .6 },
      delar(D) {
        const K = D.bat.K, n = K.length, stal = D.mat('metall'), svart = D.mat('malat', 0x22262b), rep = D.mat('rep', 0xf2ece0), ut = (t, h, o) => { const p = K[((Math.round(t * n) % n) + n) % n]; return [p.x + p.nx * o, h + p.lyft * 100, p.z + p.nz * o]; };
        // livlinan runt tuben, i öglor
        for (const s of [-1, 1]) { const p = []; for (let i = 0; i <= 16; i++) { const t = .5 + s * (.03 + i / 16 * .4); p.push(ut(t, 50, 13.4)); if (i < 16) p.push(ut(t + s * .0125, 41, 15.6)); D.klot(...ut(t, 50, 12.6), 2.4, svart, 1, 1, 1); } D.slang(p, 1.1, rep, 130); }
        // ram av rör med motorn bak, och två åror i klykor
        D.slang([[-150, 66, -50], [-196, 76, -46], [-226, 74, -22], [-226, 74, 22], [-196, 76, 46], [-150, 66, 50]], 2.6, stal, 50); D.lada(-231, -225, 48, 78, -15, 15, D.mat('tra', 0x8a5a34), 1.5); D.ror([-150, 66, -50], [-150, 66, 50], 2.4, undefined, stal);
        for (const s of [-1, 1]) { D.ror([-62, 60, s * 58], [62, 60, s * 58], 2.4, undefined, stal); D.ror([40, 60, s * 58], [40, 74, s * 60], 2, undefined, stal); D.ring(40, 78, s * 60, 4.4, 1.2, svart, 'x'); D.paddel([-92, 66, s * 46], [176, 80, s * 62], D.mat('malat', 0xe9ecef), [18, 56]); }
        // packning i vattentäta säckar, fastspänd bak, och en hjälm
        const sack = (x, z, L, r, f) => { D.skiva(x, 30 + r, z, r, L, D.mat('malat', f), 'z'); for (const q of [-1, 1]) D.klot(x, 30 + r, z + q * L / 2, r * .96, D.mat('malat', f), 1, 1, .35); for (const q of [-.28, .28]) D.ring(x, 30 + r, z + q * L, r + .4, 1, svart, 'z'); }; sack(-140, 0, 58, 11, 0xc8372c); sack(-166, -2, 48, 10, 0x2773a8); D.klot(-82, 30, 30, 11, D.mat('lack', 0xd8402f), 1.15, .85, 1); D.klot(-60, 30, 40, 11, D.mat('lack', 0x2a86b8), 1.15, .85, 1); D.tross(62, 24, 20, 12, 3, rep);
        for (const s of [-1, 1]) D.slang([ut(.5 + s * .02, 60, -6), ut(.5 + s * .035, 70, -4), ut(.5 + s * .05, 60, -6)], 1.6, svart, 12);
      } } },
  { id: 'am_bat5', namn: 'Palmbåten', pris: 360000, fart: 2.8, broms: 2.47, motor: true, inne: true, styr: [-120, 0], bild: B + 'am_bat5.webp', lang: 524, mitt: 262,
    text: 'Hängmattan gungar i skuggan under palmtaket.',
    bygg: { farg: 0x2f7d68, list: LIST, listFarg: 0xa87444, lack: { rough: .55, coat: .2 }, sida: 'bord', monster: '#f2dca4', form: { smal: [.02, .12], bak: [.02, .05], fram: [.05, .24] },
      malning(x, W, H) { x.fillStyle = '#2f7d68'; x.fillRect(0, 0, W, H); x.fillStyle = '#f2dca4'; x.fillRect(0, H * .05, W, H * .12); x.fillStyle = '#c24a32'; x.fillRect(0, H * .19, W, H * .05); x.fillStyle = '#7a3a28'; x.fillRect(0, H * .76, W, H * .24); },
      plats: { trofe: [[1.9, 0, .5], [-1.98, .4, .3], [-1.98, -.4, .2]], fyr: [1.5, .32], fika: [.42, -.4], hav: [.56, .4, -.04, .15], flagga: .955, mas: .37, livboj: .71, blommor: .66, burk: .69, krafta: .36 },
      delar(D) {
        const tra = D.mat('tra', 0x9a6638), bambu = D.mat('bambu'), rep = D.mat('rep'), korg = D.mat('korg', 0xc99a56), lera = D.mat('matt', 0xb5633c);
        // huset: stolpar, låga väggar av flätad bambu och tak av palmblad
        for (const s of [-1, 1]) { for (const x of [-182, -126, -66]) { D.ror([x, 18, s * 68], [x, 152, s * 68], 3.2, 2.8, tra, 10); D.ring(x, 148, s * 68, 3.6, 1.1, rep); } D.ror([-190, 151, s * 68], [-58, 151, s * 68], 3, undefined, bambu, 10); D.lada(-180, -128, 44, 84, s * 68 - 1.4, s * 68 + 1.4, korg, .6); D.ror([-182, 85, s * 68], [-126, 85, s * 68], 2, undefined, bambu, 8); D.ror([-126, 78, s * 68], [-66, 78, s * 68], 1.8, undefined, bambu, 8); } for (const x of [-182, -126, -66]) { D.ror([x, 151, -68], [x, 151, 68], 2.6, undefined, bambu, 8); D.ror([x, 151, 0], [x, 196, 0], 2.4, undefined, bambu, 8); }
        D.palmtak(-194, -54, 80, 146, 202, { m: D.mat('palm', 0xcdac6c) });
        // hängmattan mellan stolparna
        const nat = D.M(D.natet(36, 12, (u, v) => { const k = u * 2 - 1, q = v * 2 - 1, br = 22 * (1 - Math.abs(k) ** 3 * .9); return [-124 + k * 54, 96 - 34 * (1 - k * k) + 9 * q * q * (1 - k * k), 14 + q * br]; }), D.mat('duk', 0xd2563a)); nat.material.side = 2; for (const e of [-1, 1]) for (let i = -2; i <= 2; i++) D.ror([-124 + e * 53, 96, 14 + i * 1.4], [-124 + e * 58, 118, 8], .6, undefined, rep, 5); D.M(D.natet(30, 2, (u, v) => { const k = u * 1.7 - .85; return [-124 + k * 54, 96.6 - 34 * (1 - k * k), 14 + (v - .5) * 15]; }), D.mat('duk', 0xf2dca4)).material.side = 2;
        // tunnor, korgar med frukt och en papegoja på sin pinne
        D.svarv(-168, 18, -38, [[0, 0], [12, 0], [15, 14], [15, 24], [12, 38], [0, 38]], D.mat('tra', 0x8a5630), 24); for (const h of [28, 46]) D.ring(-168, h, -38, 14.6, 1, D.mat('jarn')); D.svarv(-88, 18, -44, [[0, 0], [12, 0], [16, 14], [17, 16], [15, 16], [0, 13]], korg, 24); for (let i = 0; i < 9; i++) D.klot(-88 + Math.cos(i * 2.4) * (3 + i), 34 + (i % 3) * 2, -44 + Math.sin(i * 2.4) * (3 + i), 4.4, D.mat('malat', i % 3 ? 0xf0962c : 0xc6d048));
        D.svarv(-146, 18, -42, [[0, 0], [8, 0], [12, 9], [10, 20], [5, 26], [7, 30], [4, 29]], lera, 22); D.ror([-60, 78, 66], [-46, 88, 66], 1.6, undefined, tra, 7); D.grupp(() => { const r = D.mat('malat', 0xd8322a), g = D.mat('malat', 0xf0b92e), b = D.mat('malat', 0x2a62b8), v = D.mat('malat', 0xf4efe2), k = D.mat('malat', 0x22242a); D.klot(0, 18, 0, 5.4, r, 1, 1.5, .95); D.klot(1.6, 28, 0, 4.4, r); D.klot(4.4, 28, 0, 3, v, .8, .8, .9); D.klot(6.4, 26.6, 0, 2, k, 1, 1.4, .8); for (const s of [-1, 1]) { D.klot(-1.8, 17, s * 4.2, 4, g, .8, 1.5, .5); D.klot(-3, 11, s * 4, 3.4, b, .7, 1.7, .5); D.klot(4.6, 29, s * 2.3, .7, k); } D.ror([-2, 12, 0], [-10, -8, 0], 2.4, .8, r, 8); D.ror([-3, 12, 1.4], [-12, -4, 1.6], 1.4, .5, b, 6); }, { x: -52, h: 86, z: 66, r: -.6 });
        // rodret, ankarrep och en stake i fören
        D.vagg([[-210, 50], [-226, 46], [-232, -8], [-214, -8]], -2, 2, tra, .8); D.ror([-218, 56, 0], [-186, 72, 0], 2, 1.6, tra, 8); D.tross(152, 55, -20, 13, 3); D.ror([28, 54, -76], [226, 66, -16], 1.7, 1.4, bambu, 9);
        for (let i = 0; i < 5; i++) { const x = -176 + i * 28; D.ror([x, 146, 76], [x, 136, 76], .4, undefined, rep, 4); D.svarv(x, 126, 76, [[0, 0], [3.4, 2], [4, 6], [2.4, 10], [0, 11]], D.mat('lampa', [0xffd27a, 0xff9d5a][i % 2]), 12); }
      } } },
  { id: 'am_bat6', namn: 'Regnskogskryssare', pris: 1300000, fart: 3.33, broms: 2.9, motor: true, inne: true, styr: [-108, 0], bild: B + 'am_bat6.webp', lang: 526, mitt: 262,
    text: 'Byggd för dem som vill dit ingen har varit.',
    bygg: { farg: 0x2f4f36, list: PLATLIST, listFarg: 0x2a2f2c, listMatt: 1, lack: { rough: .5, coat: .3 }, monster: '#e4cf9a', bucklor: 3, form: { smal: [.02, .1], bak: [.02, .03], fram: [.07, .34] },
      malning(x, W, H) { x.fillStyle = '#2f4f36'; x.fillRect(0, 0, W, H); x.fillStyle = '#dcc68e'; x.fillRect(0, H * .1, W, H * .13); x.fillStyle = '#1c2420'; x.fillRect(0, H * .8, W, H * .2); },
      plats: { trofe: [[2.06, 0, .5], [-1.94, .5, .3], [-1.94, -.5, .2]], fyr: [1.56, .42], fika: [.62, -.62], hav: [.66, .62, -.03, .15], flagga: .955, mas: .38, livboj: .69, blommor: .645, burk: .67, ankare: .585, krafta: .34 },
      delar(D) {
        const sand = D.mat('malat', 0xe6d8b0), gron = D.mat('farg', 0x2f4f36), svart = D.mat('malat', 0x23282a), stal = D.mat('metall'), ruta = D.mat('ruta'), duk = D.mat('duk', 0x6b7d4c), lampa = D.mat('lampa', 0xfff1c4), dackm = D.mat('jarn', 0x4a524c), gummi = D.mat('matt', 0x1b1d1f);
        // hytten med fönster runt om och en dörr ut mot däcket
        D.platta(D.rundad(-186, -72, -62, 62, [8, 16]), 142, 124, sand, 2); D.platta(D.rundad(-187, -71, -63, 63, [8, 17]), 76, 12, gron, 1.5); const ram = { ram: svart, mellan: 9, karm: 2.4 };
        for (const s of [-1, 1]) D.fonster(s > 0 ? [-180, 62] : [-86, -62], s > 0 ? [-86, 62] : [-180, -62], 92, 126, 4, ram); D.fonster([-72, 50], [-72, 14], 92, 126, 1, ram); D.fonster([-72, -14], [-72, -50], 92, 126, 1, ram); D.lada(-74, -69.6, 20, 130, -12, 12, gron, 1.5); D.lada(-70, -69, 92, 122, -8, 8, ruta, 1); D.klot(-68.6, 74, 9, 1.8, stal); D.fonster([-186, -44], [-186, -12], 92, 126, 1, ram); for (const z of [14, 36]) D.ror([-190, 60, z], [-190, 166, z], 1.6, undefined, svart, 8); for (let i = 0; i < 6; i++) D.ror([-190, 68 + i * 17, 14], [-190, 68 + i * 17, 36], 1.3, undefined, svart, 7);
        // taket är ett lastdäck: räcke, lådor, dunkar, kanot och en rad strålkastare
        D.platta(D.rundad(-194, -56, -70, 70, [10, 20]), 149, 7, gron, 2.5); D.platta(D.rundad(-190, -60, -66, 66, [8, 18]), 150.4, 2, dackm, .5); D.racke([[-60, -40], [-66, -62], [-188, -62], [-188, 62], [-66, 62], [-60, 40]], 150, 168, svart, { mellan: 32, r: 1.2, rader: 2 });
        D.lada(-184, -146, 150, 172, -56, -24, D.mat('tra', 0xa9713e), 1.5); D.lada(-142, -108, 150, 166, -54, -26, D.mat('tra', 0x8f6a40), 1.5); D.lada(-185, -145, 158, 160, -57, -23, svart, .5); D.M(D.natet(14, 10, (u, v) => [D.lerp(-186, -106, 1 - u), 151 + 21 * Math.sin(Math.PI * v) ** .5 * (1 - .12 * Math.sin(u * 9) ** 2), D.lerp(-20, 16, v)]), duk); for (const x of [-168, -146, -124]) D.slang([[x, 151, -21], [x, 170, -12], [x, 174, -2], [x, 170, 8], [x, 151, 17]], .8, D.mat('rep'), 14);
        for (let i = 0; i < 3; i++) { D.lada(-98 + i * 12, -88 + i * 12, 150, 172, -58, -36, D.mat('malat', i === 1 ? 0x3d6b46 : 0xb8372c), 2.5); D.ror([-93 + i * 12, 174, -52], [-93 + i * 12, 174, -42], 1.2, undefined, svart, 6); }
        D.M(D.natet(26, 12, (u, v) => { const k = u * 2 - 1, a = v * Math.PI, b = 14 * Math.max(0, 1 - Math.abs(k) ** 2.4) ** .7; return [-122 + k * 62, 156 + b * 1.15 * Math.sin(a) + 3 * k * k, 40 - Math.cos(a) * b]; }), D.mat('lack', 0xb5522c)).material.side = 2; for (const x of [-148, -98]) D.slang([[x, 151, 24], [x, 170, 32], [x, 173, 40], [x, 170, 48], [x, 151, 56]], .9, gummi, 14);
        for (let i = 0; i < 4; i++) { const z = -39 + i * 26; D.skiva(-57, 158, z, 7, 6, svart, 'x'); D.skiva(-53.6, 158, z, 6, 1.4, lampa, 'x'); D.ror([-60, 150, z], [-58, 154, z], 1.4, undefined, svart, 6); } D.ror([-190, 150, 66], [-196, 262, 66], .9, .3, svart, 6); D.ror([-180, 60, 64], [-180, 178, 64], 3.4, undefined, svart, 10); D.ror([-180, 177, 64], [-188, 184, 64], 3.4, 3.8, svart, 10);
        // däck av gummi som skydd längs sidorna
        for (const s of [-1, 1]) for (const t of [.11, .2, .29, .37]) D.utanpa(.5 + s * (.5 - t), 38, 1.6, () => { D.ring(0, 10, 0, 11, 4.4, gummi, 'z'); D.ror([0, 21, 0], [0, 33, 1], .9, undefined, D.mat('rep'), 5); });
        // vinsch, rejäl båge i fören och en karta på bänken
        D.skiva(196, 78, 0, 8, 22, stal, 'z'); for (const s of [-1, 1]) D.lada(188, 204, 66, 84, s * 13 - 2, s * 13 + 2, svart, 1); D.skiva(196, 78, 0, 6, 18, D.mat('rep', 0xb9b2a0), 'z'); D.slang([[176, 74, -46], [178, 104, -44], [214, 112, -22], [226, 114, 0], [214, 112, 22], [178, 104, 44], [176, 74, 46]], 2.4, svart, 50); for (const s of [-1, 1]) { D.ror([214, 84, s * 20], [214, 112, s * 22], 2, undefined, svart, 8); D.skiva(212, 104, s * 11, 6, 6, svart, 'x'); D.skiva(215.4, 104, s * 11, 5, 1.2, lampa, 'x'); }
        D.lada(56, 84, 43, 44, -76, -58, D.mat('malat', 0xefe2bc), .3);
      } } },
  { id: 'am_bat7', namn: 'El Dorado', pris: 3200000, fart: 4, broms: 3.4, motor: true, inne: true, styr: [-120, 0], bild: B + 'am_bat7.webp', lang: 524, mitt: 262,
    text: 'Guldbåten som alla har letat efter. Nu är den din.',
    bygg: { farg: 0xf2b93c, metall: .9, inneMetall: .55, yta: [.95, .26, 0], list: [[7, 58], [6.6, 61], [5, 63.4], [2.6, 64], [.2, 63.2], [-1.4, 60.6], [-1.6, 57.4], [-.4, 54.6]], listFarg: 0xffcf5e, listMetall: 1, lack: { rough: .25, coat: 0 }, monster: '#17938f', form: { smal: [.03, .3], bak: [.05, .3], fram: [.05, .3] },
      malning(x, W, H) { x.fillStyle = '#f2b93c'; x.fillRect(0, 0, W, H); x.fillStyle = '#15908c'; x.fillRect(0, H * .14, W, H * .34); x.fillStyle = '#f6c54e'; const b = W / 30; for (let i = 0; i < 30; i++) { const u = i * b, s = H * .055; for (let k = 0; k < 4; k++) x.fillRect(u + k * b * .11, H * .43 - (k + 1) * s, b * (.86 - k * .22), s + 1); } x.fillStyle = '#a3161f'; x.fillRect(0, H * .5, W, H * .05); },
      plats: { trofe: [[1.62, 0, .5], [-1.0, .58, .4], [-1.0, -.58, .3]], fyr: [1.3, .28], fika: [.52, -.36], hav: [.72, .3, -.01, .15], flagga: .93, mas: .4, livboj: .7, blommor: .65, burk: .67, lykta: .47, ankare: .59 },
      delar(D) {
        const guld = D.mat('guld', 0xffc64a), ljus = D.mat('guld', 0xffdc84), turk = D.mat('ruta', 0x17a49c), rod = D.mat('farg', 0xb01c2a), gron = D.mat('ruta', 0x1fae5a), F = [0xd4252b, 0xf2b01e, 0x1c62b8, 0x1d9a5c].map(f => D.mat('matt', f));
        // stävarna slutar i spiraler av guld, och i fören sitter solen
        for (const s of [-1, 1]) { const p = []; for (let i = 0; i <= 34; i++) { const a = i / 34 * 9.6, r = 27 * (1 - i / 44); p.push([s * (238 - 25 - r * Math.sin(a - 1.57) * -1 - 2), 146 + 0 - r * Math.cos(a - 1.57) + 0, 0]); } D.slang([[s * 214, 96, 0], [s * 232, 112, 0], ...p.map(([x, h]) => [x, h, 0])], 4.4, guld, 120); D.klot(s * 211, 146, 0, 7, turk); D.ring(s * 211, 146, 0, 7.4, 1.4, ljus, 'z'); }
        D.grupp(() => { D.skiva(0, 10, 0, 17, 3, guld, 'x'); D.ring(2, 10, 0, 17, 1.8, ljus, 'x'); D.ring(2, 10, 0, 11, 1.2, turk, 'x'); D.klot(2, 10, 0, 6, ljus, .5, 1, 1); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832; D.ror([0, 10 + Math.cos(a) * 17, Math.sin(a) * 17], [0, 10 + Math.cos(a) * (i % 2 ? 27 : 33), Math.sin(a) * (i % 2 ? 27 : 33)], 2.6, .4, i % 2 ? turk : guld, 7); } }, { x: 186, h: 112, rz: .5 }); D.ror([184, 74, 0], [184, 106, 0], 3, undefined, guld);
        // tronen med solfjäder av arafjädrar
        D.lada(-166, -158, 46, 112, -32, 32, guld, 3); D.lada(-158, -156.6, 54, 106, -26, 26, rod, 1.5); for (const s of [-1, 1]) { D.lada(-160, -124, 58, 66, s * 34 - 4, s * 34 + 4, guld, 2); D.klot(-124, 70, s * 34, 5, turk); D.lada(-130, -122, 44, 60, s * 34 - 3, s * 34 + 3, guld, 1.5); }
        for (let r = 0; r < 2; r++) for (let i = 0; i < 15 - r * 2; i++) { const v = (i / (14 - r * 2) - .5) * 2.75; D.fjader(-166 - (1 - r) * 3, 98, Math.sin(v) * 14, (r ? 46 : 74) * (1 - .1 * Math.abs(v)), r ? 10 : 12, v, .42, F[(i + r * 2) % 4]); } D.klot(-160, 118, 0, 9, gron, .6, 1, 1); D.ring(-159, 118, 0, 9.6, 1.8, ljus, 'x');
        // baldakinen: fyra gyllene pelare och ett tak som en trappyramid
        for (const s of [-1, 1]) for (const x of [-112, -66]) { D.svarv(x, 20, s * 52, [[5.4, 0], [5.4, 6], [3, 10], [2.8, 118], [5, 124], [5, 128]], guld, 16); for (const h of [60, 100]) D.ring(x, h, s * 52, 3.8, 1.5, turk); } D.lada(-126, -52, 148, 156, -62, 62, guld, 1.5); D.lada(-127, -51, 151, 153.4, -63, 63, turk, .8); D.lada(-116, -62, 156, 164, -50, 50, D.mat('lack', 0x15908c), 1.5); D.lada(-107, -71, 164, 172, -37, 37, guld, 1.5); D.lada(-99, -79, 172, 180, -23, 23, D.mat('lack', 0x15908c), 1.5); D.klot(-89, 186, 0, 9, gron); D.ring(-89, 181, 0, 10, 1.8, guld);
        for (let i = 0; i < 13; i++) { const z = -57 + i * 9.5; D.ror([-52, 149, z], [-52, 143, z], .4, undefined, guld, 4); D.klot(-52, 141, z, 2.4, i % 2 ? turk : guld); } for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const x = -120 + i * 9.3; D.klot(x, 144, s * 62.5, 2.4, i % 2 ? turk : guld); }
        // skatten: mynt i drivor, krukor och en mask
        const mynt = (x, z, h, R, n) => { D.klot(x, h, z, R, guld, 1, .5, 1); for (let i = 0; i < n; i++) { const a = D.hash(i, x) * 6.28, r = R * 1.15 * Math.sqrt(D.hash(i, 2)), y = h + R * .5 * Math.sqrt(Math.max(0, 1 - (r / R) ** 2)); D.grupp(() => D.skiva(0, 10, 0, 2.5, .8, i % 3 ? ljus : guld), { x: x + Math.cos(a) * r, h: y + .6, z: z + Math.sin(a) * r, rx: (D.hash(i, 3) - .5) * 1.2, rz: (D.hash(i, 4) - .5) * 1.2 }); } }; mynt(-76, 66, 20, 12, 34); mynt(104, -26, 26, 15, 46); mynt(128, 22, 30, 12, 34);
        D.svarv(98, 22, 24, [[0, 0], [7, 0], [13, 10], [11, 22], [5, 28], [5, 32], [8, 36], [6, 36], [3, 30]], guld, 26); D.ring(98, 34, 24, 13, 1.4, turk); D.svarv(76, 21, -40, [[0, 0], [6, 0], [10, 8], [8, 17], [4, 21], [6, 26], [3, 24]], turk, 24); for (const [x, z, r, m] of [[92, -8, 4, gron], [112, -44, 3.4, rod], [118, -10, 3, turk], [84, 34, 3, gron], [138, 6, 3.4, rod]]) D.klot(x, 22.4, z, r, m, 1.2, .8, 1);
        // eldskålar på pelare i fören
        for (const s of [-1, 1]) { D.svarv(150, 40, s * 40, [[6, 0], [2.4, 6], [2.4, 34], [9, 42], [10, 47], [8, 47], [0, 43]], guld, 20); D.klot(150, 88, s * 40, 6.4, D.mat('lampa', 0xffa03c), 1, 1.3, 1); D.klot(150, 95, s * 40, 3.6, D.mat('lampa', 0xffd878), 1, 1.7, 1); }
      } } },
] });
})();
