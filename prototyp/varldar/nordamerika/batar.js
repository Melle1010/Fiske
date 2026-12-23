// Båtarna i Nordamerika. Det som ligger nere i båten (durk, toftar, däck) är ritat i bat/varldsbatar.py. Skrovet och relingen byggs i bat3d.js av fälten i bygg,
// och delar(D) bygger allt som sticker upp, med verktygen i varldar/batdelar.js. Bilderna tas sedan av verktyg/rita_batar.js nordamerika.
(() => {
const B = 'img/varldar/nordamerika/bat/', TRALIST = [[3.6, 58.5], [3.4, 61.4], [2.2, 63], [.6, 62.6], [-.5, 60.6], [-.7, 57.4], [0, 55]];
const PLASTLIST = [[2.7, 60.5], [2.4, 61.4], [1.2, 61.8], [-.5, 60.6], [-1, 57.6], [-.5, 54.6], [1, 53.6]], PLATLIST = [[5.4, 58], [5, 61.4], [2.6, 63], [.4, 61.8], [-.6, 59], [-.3, 56], [1, 55]];
const D0 = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };      // ett slumptal som alltid blir detsamma
VARLD.lagg('nordamerika', { batar: [
  { id: 'na_bat1', namn: 'Björkkanot', pris: 0, fart: 1, broms: 1, motor: false, paddel: true, bild: B + 'na_bat1.webp', ror: B + 'na_bat1-ror.webp', lang: 510, mitt: 255,
    text: 'Sydd av björknäver. Lätt och alldeles tyst.',
    bygg: { virke: 'virke/bark', grund: .7, plank: true, list: TRALIST, listFarg: 0x9a6a40, lack: { rough: .7, coat: .1 }, sida: 'slat', form: { smal: [.02, .34], bak: [.02, .09], fram: [.02, .09] },
      plats: { trofe: [[1.2, 0, .5], [-1.3, .1, .25], [-1.6, -.05, .1]], fyr: [-1.22, -.17], fika: [-.55, -.16], hav: [.3, .2, -.02, .14], burk: .72, livboj: .82, blommor: .67, ankare: .59 },
      delar(D) {
        D.aror(() => D.paddel([-84, 57.5, -22], [74, 57, -27], D.mat('tra', 0xc48a50), [15, 52]));
        // en ihoprullad filt och en flätad korg bakom sitsen
        const filt = D.mat('duk', 0xb03a2e); D.skiva(-128, 48, 0, 8, 40, filt, 'z'); for (const z of [-12, 12]) D.ring(-128, 48, z, 8.1, .9, D.mat('matt', 0x4a2f1c), 'z');
      } } },
  { id: 'na_bat2', namn: 'Driftbåt', pris: 3700, fart: 1.5, broms: 1.4, motor: true, bild: B + 'na_bat2.webp', lang: 520, mitt: 260,
    text: 'Hög i båda ändar, så att den gungar mjukt över forsarna.',
    bygg: { farg: 0x2f5a44, list: TRALIST, listFarg: 0xb8794a, lack: { rough: .34, coat: .9 }, sida: 'bord', monster: '#f0e4c4', form: { smal: [.05, .2], bak: [.04, .08], fram: [.05, .16] }, motor: { l: 48, b: 33, x: -200, h: 40, kapa: 0x24332c, metall: 0 },
      malning(x, W, H) { x.fillStyle = '#2f5a44'; x.fillRect(0, 0, W, H); x.fillStyle = '#efe2c2'; x.fillRect(0, H * .1, W, H * .2); x.fillStyle = '#c9963c'; x.fillRect(0, H * .335, W, H * .035); },
      plats: { trofe: [[1.93, 0, .5], [-1.62, .24, .3], [-1.62, -.24, .2]], fyr: [-1.84, -.12], fika: [-1.3, -.3], ankare: .585, livboj: .8 },
      delar(D) {
        const tra = D.mat('tra', 0xb98048), svart = D.mat('jarn'), massing = D.mat('guld', 0xd9b066);
        // långa åror längs sidorna, i klykor på relingen
        for (const s of [-1, 1]) { D.paddel([-160, 56, s * 31], [120, 60, s * 43], tra, [15, 66]); D.ror([18, 55, s * 79], [18, 69, s * 78], 1.5, undefined, massing, 8); D.ring(18, 74, s * 78, 5, 1.1, massing, 'x'); }
        // knästödet i fören, som man lutar sig mot när man kastar
        const dyna = D.mat('duk', 0x365c4a); D.slang([[128, 88, -44], [146, 91, -39], [156, 93, -22], [158, 94, 0], [156, 93, 22], [146, 91, 39], [128, 88, 44]], 4.6, dyna, 50); for (const s of [-1, 1]) { D.ror([146, 48, s * 38], [146, 88, s * 39], 1.8, undefined, svart); D.ror([170, 66, s * 20], [157, 91, s * 14], 1.6, undefined, svart); }
        // kylväskan och en håv
        D.lada(-96, -58, 17, 42, -30, 24, D.mat('malat', 0xe9e2cc), 4); D.lada(-97, -57, 42, 48, -31, 25, D.mat('malat', 0x3d6b54), 3); for (const z of [-20, 14]) D.lada(-57, -55.4, 36, 45, z - 3, z + 3, svart, .6);
        D.ror([30, 20, 40], [84, 26, 46], 1.5, undefined, tra); D.ring(104, 28, 49, 21, 1.2, massing); D.grupp(() => D.M(D.natet(20, 6, (u, v) => { const a = u * 6.2832, r = 20.6 * Math.cos(v * 1.45); return [Math.cos(a) * r, 10 - 9 * Math.sin(v * 1.5), Math.sin(a) * r]; }), D.mat('korg', 0x6d8f7c)).material.side = 2, { x: 104, h: 28, z: 49 });
        D.tross(68, 18, -26, 13, 3);
      } } },
  { id: 'na_bat3', namn: 'Bassbåt', pris: 34000, fart: 2, broms: 1.8, motor: true, styr: [-86, 36], bild: B + 'na_bat3.webp', lang: 560, mitt: 296,
    text: 'Glittrar i solen och ligger lågt. Gott om plats att kasta från.',
    bygg: { farg: 0xa51420, list: PLASTLIST, listFarg: 0x1b1d22, listMatt: 1, lack: { rough: .22, coat: 1 }, monster: '#f4f4f0', form: { smal: [.05, .26], bak: [.02, .03], fram: [.06, .24] }, motor: { l: 72, b: 48, x: -203, h: 60, kapa: 0x15171b, metall: .2, lyft: -8 },
      malning(x, W, H) { const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#7c0d18'); g.addColorStop(1, '#c81a28'); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(255,${190 + i % 60},${150 + i % 90},${.1 + .5 * D0(i)})`; x.fillRect(D0(i + .3) * W, D0(i + .7) * H, 1.5, 1.5); } x.fillStyle = '#17191e'; x.beginPath(); x.moveTo(0, H * .3); x.lineTo(W * .62, H * .3); x.quadraticCurveTo(W * .86, H * .28, W, H * .02); x.lineTo(W, H * .2); x.quadraticCurveTo(W * .84, H * .52, W * .6, H * .56); x.lineTo(0, H * .6); x.fill(); x.fillStyle = '#d8dce0'; x.beginPath(); x.moveTo(0, H * .63); x.lineTo(W * .62, H * .6); x.quadraticCurveTo(W * .85, H * .55, W, H * .27); x.quadraticCurveTo(W * .85, H * .58, W * .62, H * .63); x.lineTo(0, H * .665); x.fill(); },
      plats: { trofe: [[1.66, .27, .6], [-1.78, .54, .3], [-1.78, -.54, .2]], fyr: [-1.88, -.02], fika: [.42, -.38], hav: [1.0, .02, .3, .3], blommor: .67, burk: .73 },
      delar(D) {
        const svart = D.mat('malat', 0x1a1c20), rod = D.mat('farg', 0xa51420), gra = D.mat('duk', 0xc4c8ce), stal = D.mat('krom'), skarm = D.mat('ruta', 0x1d5a78);
        // styrpulpeten med ratt, ekolod och en låg vindruta
        D.vagg([[-52, 17], [-26, 17], [-20, 56], [-30, 62], [-54, 53]], 20, 64, rod, 5); D.ratt(-58, 57, 40, 13, .95, svart, stal); D.lada(-34, -29, 62, 78, 45, 62, svart, 1.5); D.lada(-35.2, -33.6, 64, 76, 47, 60, skarm, .6);
        D.M(D.natet(18, 4, (u, v) => { const a = (u - .5) * 2.5; return [-26 + 12 * Math.cos(a) - 7 * v, 58 + 20 * v, 42 + 23 * Math.sin(a) * (1 - .08 * v)]; }), D.mat('glas', 0x34505e)); D.slang([-1, -.6, 0, .6, 1].map(k => [-33 + 12 * Math.cos(k * 1.25), 78, 42 + 21.2 * Math.sin(k * 1.25)]), .9, svart, 20);
        // ryggstöd till sätena
        for (const s of [-1, 1]) { D.lada(-116, -106, 38, 74, s * 36 - 21, s * 36 + 21, gra, 4); D.lada(-117.5, -115, 40, 72, s * 36 - 19, s * 36 + 19, svart, 1); D.lada(-107, -105, 44, 68, s * 36 - 4, s * 36 + 4, rod, .8); }
        // elmotorn ligger fälld i fören
        D.ror([128, 60, -20], [240, 67, -20], 1.9, undefined, stal); D.klot(124, 61, -20, 8, svart, 1.5, .8, .9); D.lada(162, 200, 57, 63, -26, -14, svart, 1.5); D.klot(244, 67, -20, 5.5, svart, 2, 1, 1); D.propeller(257, 67, -20, 14, 3, svart, .34); D.lada(134, 156, 57, 60, -8, 10, svart, 1);
        // stolen att fiska från i fören, och två spön under en rem
        D.ror([102, 56, 0], [102, 84, 0], 3, undefined, stal); D.skiva(102, 57, 0, 11, 1.6, stal); D.lada(86, 118, 83, 91, -19, 19, gra, 4); D.lada(82, 90, 88, 112, -18, 18, gra, 4);
        for (const [z, m] of [[-52, 0x2f77ad], [-57, 0xd9b13c]]) { D.ror([66, 60, z], [92, 60, z], 1.5, undefined, D.mat('matt', 0x9a7048), 7); D.ror([92, 60, z], [196, 60, z * .74], .9, .4, D.mat('malat', m), 6); D.skiva(82, 62.5, z, 3.6, 3, stal, 'z'); } D.lada(112, 117, 57.4, 61.8, -58, -44, svart, .8);
        D.lada(-160, -157, 52, 53.6, -14, 14, stal, .6);
        for (const s of [-1, 1]) D.klot(212, 61, s * 24, 2.6, D.mat('lampa', s > 0 ? 0x44e07a : 0xff4a3a), 1.4, .8, 1);
      } } },
  { id: 'na_bat4', namn: 'Träskbåt', pris: 100000, fart: 2.6, broms: 2.3, motor: true, styr: [-94, 0], bild: B + 'na_bat4.webp', lang: 520, mitt: 260,
    text: 'Propellern sitter i luften, så den glider fram över näckrosor och gräs.',
    bygg: { farg: 0xb9bec2, metall: .85, list: PLATLIST, listFarg: 0xc6cbd0, listMetall: .9, lack: { rough: .44, coat: 0 }, monster: '#55683a', bucklor: 3, form: { smal: [.02, .06], bak: [.01, .02], fram: [.1, .42] },
      plats: { trofe: [[1.68, 0, .5], [-1.32, .62, .3], [-1.32, -.62, .2]], fyr: [1.2, -.62], fika: [.75, .4], hav: [.55, .16, -.68, .05], ankare: .6, livboj: .7, burk: .65, blommor: .36, flagga: [-1.08, .66] },
      delar(D) {
        const stal = D.mat('metall', 0xbfc5ca), gron = D.mat('farg', 0x55683a), svart = D.mat('malat', 0x23262a), motor = D.mat('jarn', 0x4a5058), rod = D.mat('malat', 0xb5342a), duk = D.mat('duk', 0x3a3e42), krom = D.mat('krom');
        // buren runt propellern: två stora ringar med galler, och tvärstag mellan dem
        const cx = [-176, -142], H = 116, R = 72; for (const x of cx) { D.ring(x, H, 0, R, 2.2, stal, 'x'); for (const q of [.76, .52, .28]) D.ring(x, H, 0, R * q, .8, stal, 'x'); for (let i = 0; i < 16; i++) { const v = i / 16 * 6.2832; D.ror([x, H + Math.cos(v) * R * .1, Math.sin(v) * R * .1], [x, H + Math.cos(v) * R, Math.sin(v) * R], .7, undefined, stal, 5); } }
        for (let i = 0; i < 12; i++) { const v = (i + .5) / 12 * 6.2832; D.ror([cx[0], H + Math.cos(v) * R, Math.sin(v) * R], [cx[1], H + Math.cos(v) * R, Math.sin(v) * R], 1.3, undefined, stal, 6); }
        D.propeller(-159, H, 0, 65, 3, D.mat('tra', 0xc98a4a), .2); for (const s of [-1, 1]) { D.ror([-176, 36, s * 66], [-176, 84, s * 64], 2.4, undefined, stal); D.ror([-142, 36, s * 66], [-142, 84, s * 64], 2.4, undefined, stal); D.ror([-104, 20, s * 40], [-142, H + 30, s * 62], 1.8, undefined, stal); }
        // motorn på sitt stativ, med avgasrör
        D.lada(-140, -104, H - 24, H + 14, -17, 17, motor, 4); D.lada(-136, -106, H + 13, H + 24, -13, 13, rod, 4); D.skiva(-122, H + 28, 0, 14, 8, krom); D.ror([-158, H, 0], [-138, H, 0], 5, undefined, svart); for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) D.ror([-132 + i * 10, H - 4, s * 16], [-132 + i * 10, H - 10, s * 25], 2.2, undefined, krom, 8); D.slang([[-108, H - 10, s * 25], [-134, H - 10, s * 25], [-142, H - 16, s * 34], [-190, H - 20, s * 38]], 3.2, krom, 26); D.vagg([[-142, 18], [-136, 18], [-106, H - 24], [-140, H - 24]], s * 16 - 2, s * 16 + 2, stal, .6); D.vagg([[-96, 18], [-102, 18], [-128, H - 24], [-118, H - 24]], s * 16 - 2, s * 16 + 2, stal, .6); }
        // rodren bakom propellern
        for (const s of [-1, 1]) { D.lada(-214, -184, 56, 176, s * 26 - 1.2, s * 26 + 1.2, gron, 1); D.ror([-184, 48, s * 26], [-184, 186, s * 26], 1.6, undefined, stal); } D.ror([-184, 186, -40], [-184, 186, 40], 1.8, undefined, stal); D.ror([-184, 48, -40], [-184, 48, 40], 1.8, undefined, stal); for (const s of [-1, 1]) { D.ror([-184, 48, s * 40], [-176, 54, s * 38], 1.6, undefined, stal); D.ror([-184, 186, s * 34], [-176, 178, s * 36], 1.6, undefined, stal); }
        // den höga stolen där man styr, med spaken på vänster sida
        for (const s of [-1, 1]) { D.ror([-112, 18, s * 24], [-104, 88, s * 18], 1.8, undefined, stal); D.ror([-70, 18, s * 24], [-80, 88, s * 18], 1.8, undefined, stal); D.ror([-108, 52, s * 21], [-75, 52, s * 21], 1.2, undefined, stal, 7); } D.ror([-68, 46, -23], [-68, 46, 23], 1.6, undefined, stal);
        D.lada(-108, -76, 87, 95, -21, 21, duk, 4); D.lada(-116, -107, 94, 132, -20, 20, duk, 4); D.lada(-117.5, -115.5, 96, 130, -18, 18, gron, 1); D.ror([-86, 48, -30], [-72, 118, -29], 1.5, undefined, stal); D.ror([-73, 112, -29], [-71, 124, -29], 2.6, undefined, svart);
        // strålkastare på buren
        for (const s of [-1, 1]) { D.skiva(-134, H + R - 2, s * 22, 8, 7, svart, 'x'); D.skiva(-130, H + R - 2, s * 22, 6.8, 1.6, D.mat('lampa', 0xfff1c4), 'x'); D.ror([-142, H + R - 6, s * 22], [-136, H + R - 3, s * 22], 1.6, undefined, stal); }
        D.racke([[92, -66], [168, -62]], x => 40 + 20 * Math.max(0, (x - 96) / 90), x => 62 + 20 * Math.max(0, (x - 96) / 90), stal, { mellan: 38, rader: 1 }); D.racke([[92, 66], [168, 62]], x => 40 + 20 * Math.max(0, (x - 96) / 90), x => 62 + 20 * Math.max(0, (x - 96) / 90), stal, { mellan: 38, rader: 1 });
      } } },
  { id: 'na_bat5', namn: 'Laxtrålare', pris: 460000, fart: 3.2, broms: 2.8, motor: true, inne: true, styr: [100, 0], bild: B + 'na_bat5.webp', lang: 520, mitt: 260,
    text: 'En stadig arbetsbåt från Alaska, med varm styrhytt och plats för hela fångsten.',
    bygg: { farg: 0xf1efe6, list: TRALIST, listFarg: 0xb8794a, lack: { rough: .4, coat: .5 }, monster: '#26618f', klink: 0, form: { smal: [.03, .2], bak: [.03, .06], fram: [.06, .3] },
      malning(x, W, H) { x.fillStyle = '#f1efe6'; x.fillRect(0, 0, W, H); x.fillStyle = '#26618f'; x.fillRect(0, H * .02, W, H * .2); x.fillStyle = '#b8372c'; x.fillRect(0, H * .84, W, H * .16); x.fillStyle = '#1b2a36'; x.fillRect(0, H * .8, W, H * .04); },
      plats: { trofe: [[2.02, 0, .5], [-1.9, .5, .3], [-1.9, -.5, .2]], fyr: [-1.86, .02], fika: [-.44, .5], hav: [-.6, .5, -.66, .1], toft: [-.4, -.42], burk: .66, livboj: .8, blommor: .7, ankare: .585 },
      delar(D) {
        const vit = D.mat('malat', 0xf4f2ea), bla = D.mat('farg', 0x26618f), ek = D.mat('tra', 0xa4693a), stal = D.mat('metall'), svart = D.mat('jarn'), orange = D.mat('malat', 0xf0762a), tak = D.mat('malat', 0x26618f), rep = D.mat('rep');
        // styrhytten: lutande framrutor, tak med kant och en list i båtens färg
        const hy = D.rundad(66, 156, -45, 45, [5, 24]); D.platta(hy, 186, 172 - 54, vit, 2); D.platta(D.rundad(65, 157, -46, 46, [5, 25]), 112, 7, bla, 1.5); const ram = { ram: ek, mellan: 7, karm: 2.6 };
        for (const s of [-1, 1]) { D.fonster(s > 0 ? [70, 45] : [132, -45], s > 0 ? [132, 45] : [70, -45], 132, 168, 2, ram); D.fonster(s > 0 ? [139, 41] : [154, -26], s > 0 ? [154, 26] : [139, -41], 132, 168, 1, { ...ram, mellan: 3 }); } D.fonster([156, 21], [156, -21], 132, 168, 1, { ...ram, mellan: 4 }); D.fonster([66, -38], [66, -4], 134, 166, 1, ram);
        D.lada(63.6, 66.5, 62, 168, 2, 34, ek, 1.5); D.lada(63, 65, 130, 158, 8, 28, D.mat('ruta'), 1); D.klot(62.4, 108, 7, 2, D.mat('guld')); D.platta(D.rundad(54, 170, -53, 53, [8, 30]), 194, 9, tak, 3); D.platta(D.rundad(58, 165, -49, 49, [8, 28]), 196, 3, vit, 1);
        // på taket: radar, strålkastare, tuta och en livflotte
        D.skiva(128, 208, 0, 4, 24, vit); D.lada(122, 134, 219, 226, -26, 26, vit, 3); D.skiva(150, 204, 24, 6.5, 9, svart, 'x'); D.skiva(155, 204, 24, 5.6, 1.4, D.mat('lampa', 0xfff1c4), 'x'); D.ror([148, 195, 24], [148, 200, 24], 2, undefined, svart); D.skiva(94, 205, -28, 11, 34, vit, 'x'); for (const x of [84, 104]) D.ring(x, 205, -28, 11.3, 1, svart, 'x'); D.luftror(92, 195, 26, 8, 22, vit, undefined, 0);
        // masten med trålbommarna uppfällda
        D.ror([58, 18, 0], [58, 292, 0], 4.6, 3, ek); D.klot(58, 294, 0, 4, vit); D.ror([58, 236, -26], [58, 236, 26], 2, undefined, ek); D.klot(58, 278, 7, 4, D.mat('lampa', 0xfff1c4)); for (const s of [-1, 1]) { D.ror([54, 58, s * 74], [44, 318, s * 86], 3, 1.6, D.mat('tra', 0xcf9a5e)); D.ror([58, 236, s * 26], [46, 262, s * 83], .7, undefined, svart, 5); D.lada(48, 60, 56, 66, s * 74 - 5, s * 74 + 5, svart, 1.5); for (const k of [.35, .6, .85]) D.klot(D.lerp(54, 44, k), D.lerp(58, 318, k), s * (D.lerp(74, 86, k) - 3), 2, orange); }
        D.ror([58, 288, 0], [196, 100, 0], .7, undefined, svart, 5); D.ror([58, 286, 0], [-196, 66, 0], .7, undefined, svart, 5); D.ror([56, 92, 0], [-52, 214, 0], 3, 2, ek); D.ror([-50, 212, 0], [58, 282, 0], .7, undefined, svart, 5); D.ror([-50, 210, 0], [-50, 176, 0], .6, undefined, svart, 5); D.klot(-50, 172, 0, 4, D.mat('malat', 0xe0b23a)); D.ring(-50, 164, 0, 3.4, .9, stal, 'x', 4.6);
        // nättrumman: grönt nät på en rulle, med korkflöten
        D.skiva(-147, 62, 0, 7, 104, stal, 'z'); D.M(D.natet(D.sidor(28), 26, (u, v) => { const a = -u * 6.2832, r = 17 + 1.8 * Math.sin(v * 40) + 1.2 * Math.sin(a * 5 + v * 30); return [-147 + Math.cos(a) * r, 62 + Math.sin(a) * r, (v - .5) * 82]; }), D.mat('korg', 0x3f7d62)); for (let i = 0; i < 9; i++) { const a = i * 1.9; D.klot(-147 + Math.cos(a) * 18.5, 62 + Math.abs(Math.sin(a)) * 18.5, -36 + i * 9, 3.6, orange, 1, 1, 1.5); }
        for (const s of [-1, 1]) { D.skiva(-147, 62, s * 44, 25, 3, bla, 'z'); D.vagg([[-162, 18], [-132, 18], [-140, 64], [-154, 64]], s * 52 - 2.5, s * 52 + 2.5, stal, 1); }
        // bojar, tross och fiskelådor
        for (const [x, z, r] of [[-184, 58, 9], [-188, -56, 9], [-178, -42, 7]]) D.boj(x, 44, z, r, orange); D.tross(-100, 41.5, 22, 13, 3); D.lada(-118, -84, 40.4, 53, -40, -8, D.mat('malat', 0xe8e4d6), 2); D.lada(-117, -85, 53, 57, -39, -9, D.mat('malat', 0x3a7fae), 1.5);
        D.racke([[172, -58], [206, -36], [226, -9], [226, 9], [206, 36], [172, 58]], x => 62 + 38 * ((x - 20) / 216) ** 1.8, x => 88 + 38 * ((x - 20) / 216) ** 1.8, stal, { mellan: 34, rader: 2, r: 1.3 }); D.lada(188, 206, 78, 88, -7, 7, svart, 2);
        for (const s of [-1, 1]) D.klot(120, 176, s * 47, 3, D.mat('lampa', s > 0 ? 0x44e07a : 0xff4a3a), 1.3, 1, .8);
      } } },
  { id: 'na_bat6', namn: 'Mississippiångaren', pris: 2200000, fart: 4, broms: 3.4, motor: true, inne: true, styr: [-104, 0], bild: B + 'na_bat6.webp', lang: 524, mitt: 262,
    text: 'Skovelhjulet dunkar och ångvisslan ekar över floden. Hela Södern vinkar.',
    bygg: { farg: 0xf6f3ea, list: TRALIST, listFarg: 0xf6f3ea, listMatt: 0, lack: { rough: .4, coat: .5 }, monster: '#b23329', form: { smal: [.02, .06], bak: [.01, .02], fram: [.05, .24] },
      malning(x, W, H) { x.fillStyle = '#f6f3ea'; x.fillRect(0, 0, W, H); x.fillStyle = '#a92f27'; x.fillRect(0, H * .5, W, H * .5); x.fillStyle = '#d9a441'; x.fillRect(0, H * .44, W, H * .04); },
      plats: { trofe: [[2.02, 0, .5], [-.4, .7, .5], [-.4, -.7, .4]], fyr: [1.86, -.36], fika: [.42, .34], hav: [.9, .32, .5, .4], toft: [1.0, -.02], burk: .66, livboj: .62, blommor: .71, ankare: .585, flagga: [-1.42, .4], mas: [-.6, .6] },
      delar(D) {
        const vit = D.mat('malat', 0xf6f3ea), rod = D.mat('farg', 0xb23329), rott = D.mat('malat', 0xb23329), guld = D.mat('guld', 0xe8b45a), svart = D.mat('malat', 0x1c1f24), ek = D.mat('lack', 0x8a4a22), ruta = D.mat('ruta', 0x4a6a7a), dack = D.mat('plank', 0xd2a474), lampa = D.mat('lampa', 0xffdf9a), ram = { ram: ek, glas: ruta, mellan: 9, karm: 2.4 };
        // två våningar med rundade hörn, och ett däck som skjuter ut runt varje
        const vaning = (x0, x1, b, h0, h1, ut) => { D.platta(D.rundad(x0, x1, -b, b, [6, 14]), h1, h1 - h0, vit, 1.5); D.platta(D.rundad(x0 - ut, x1 + ut * 1.7, -b - ut, b + ut, [10, 20]), h1 + 5, 6, vit, 2); D.platta(D.rundad(x0 - ut + 2, x1 + ut * 1.7 - 2, -b - ut + 2, b + ut - 2, [9, 19]), h1 + 5.8, 1.6, dack, .4); D.slang([...D.rundad(x0 - ut, x1 + ut * 1.7, -b - ut, b + ut, [10, 20]), [x1 + ut * 1.7, -b]].map(([x, z]) => [x, h1 + 1.6, z]), 1.1, guld, 120, true); };
        vaning(-146, -70, 62, 37, 108, 12); vaning(-138, -82, 48, 113, 170, 11);
        for (const s of [-1, 1]) { D.fonster(s > 0 ? [-142, 62] : [-74, -62], s > 0 ? [-74, 62] : [-142, -62], 66, 96, 3, ram); D.fonster(s > 0 ? [-134, 48] : [-86, -48], s > 0 ? [-86, 48] : [-134, -48], 132, 160, 2, ram); D.fonster(s > 0 ? [-70, 50] : [-70, -16], s > 0 ? [-70, 16] : [-70, -50], 66, 96, 1, ram); D.fonster(s > 0 ? [-82, 40] : [-82, -14], s > 0 ? [-82, 14] : [-82, -40], 132, 160, 1, ram); }
        D.lada(-70.5, -67.6, 38, 96, -13, 13, ek, 1.5); D.lada(-68, -66.6, 62, 90, -8, 8, ruta, 1); D.klot(-66.4, 58, 9, 1.6, guld);
        // räcket på övre däcket, stolpar med snickarglädje, och trappan
        D.racke([[-146, -58], [-70, -58], [-64, -48], [-64, 48], [-70, 58], [-146, 58]], 113, 136, vit, { mellan: 13, r: 1, rader: 2, topp: rott, rt: 1.8 });
        for (const s of [-1, 1]) for (const x of [-56, -154]) { D.ror([x + 2, 36, s * 70], [x + 2, 106, s * 70], 2.3, undefined, vit, 10); for (const k of [x > -100 ? -1 : 1]) D.slang([[x + 2, 84, s * 70], [x + 2 + k * 3, 97, s * 70], [x + 2 + k * 14, 105, s * 70]], 1.3, vit, 10); }
        // styrhytten högst upp, med spetsigt tak
        D.platta(D.rundad(-126, -92, -20, 20, 6), 212, 37, vit, 1.5); for (const s of [-1, 1]) D.fonster(s > 0 ? [-124, 20] : [-94, -20], s > 0 ? [-94, 20] : [-124, -20], 188, 206, 2, { ...ram, mellan: 4, karm: 1.6 }); D.fonster([-92, 17], [-92, -17], 188, 206, 2, { ...ram, mellan: 4, karm: 1.6 });
        D.svarv(-109, 212, 0, [[29, 0], [29, 3], [22, 7], [11, 15], [3, 24], [0, 25]], rod, 8); D.klot(-109, 239, 0, 3.4, guld);
        // de två skorstenarna med krona, och ett guldband emellan
        for (const s of [-1, 1]) { D.svarv(-58, 60, s * 30, [[9.5, 0], [8, 6], [7.4, 214], [9, 216], [14, 232], [12.6, 233], [7, 218], [6, 150]], svart, 28); for (const h of [210, 252]) D.ring(-58, h, s * 30, 8, 1, guld); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; D.ror([-58 + Math.cos(a) * 13.4, 290, s * 30 + Math.sin(a) * 13.4], [-58 + Math.cos(a) * 16.4, 301, s * 30 + Math.sin(a) * 16.4], 1.7, .4, svart, 5); } D.skiva(-58, 40, s * 30, 14, 40, svart); D.ror([-66, 230, s * 30], [-108, 212, s * 14], .6, undefined, svart, 4); }
        D.ror([-58, 238, -23], [-58, 238, 23], 1.5, undefined, guld, 8); D.klot(-58, 238, 0, 6, guld); D.klot(-58, 246, 0, 3, guld);
        // skovelhjulet mellan två armar
        D.skovelhjul(-196, 52, 50, 122, 12, rod, rott); for (const s of [-1, 1]) { D.vagg([[-150, 26], [-150, 48], [-200, 60], [-204, 48], [-196, 42]], s * 66 - 3, s * 66 + 3, vit, 1.2); D.skiva(-197, 52, s * 70.5, 6, 3, guld, 'z'); D.ror([-196, 56, s * 72], [-142, 74, s * 66], 1.8, undefined, guld, 8); } D.M(D.natet(20, 1, (u, v) => { const a = 2.1 - u * 1.75; return [-196 + Math.cos(a) * 56, 52 + Math.sin(a) * 56, (v - .5) * 140]; }), vit).material.side = 2; for (const s of [-1, 1]) D.slang(Array.from({ length: 12 }, (_, i) => { const a = .35 + i / 11 * 1.75; return [-196 + Math.cos(a) * 56, 52 + Math.sin(a) * 56, s * 70]; }), 2, rott, 30);
        // fördäcket: räcke, lyktstolpar, klocka, bommar till landgången och en bänk
        const kant = x => D.klamp(84 * Math.max(0, 1 - (Math.max(0, x - 96) / 138) ** 2.2) ** .7 - 4, 0, 82), sida = s => [60, 90, 120, 150, 175, 195, 212].map(x => [x, s * kant(x)]); for (const s of [-1, 1]) D.racke(sida(s), 40, 66, vit, { mellan: 17, r: 1, rader: 2, topp: rott, rt: 1.8 });
        for (const s of [-1, 1]) { D.ror([176, 38, s * 34], [176, 116, s * 34], 2, 1.5, svart, 8); D.klot(176, 122, s * 34, 6.4, lampa); D.svarv(176, 128, s * 34, [[6, 0], [2, 4], [0, 8]], guld, 12); D.skiva(176, 40, s * 34, 5, 4, guld); }
        D.ror([204, 40, -9], [204, 76, -9], 1.6, undefined, ek); D.ror([204, 40, 9], [204, 76, 9], 1.6, undefined, ek); D.ror([204, 76, -12], [204, 76, 12], 1.8, undefined, ek); D.svarv(204, 60, 0, [[8, 0], [6.6, 3], [5, 10], [2, 13], [0, 13.4]], guld, 20);
        for (const z of [-20, 20]) D.tross(148, 38, z * 1.7, 10, 2); D.skiva(94, 48, 40, 12, 24, D.mat('tra', 0x9a6234)); for (const h of [40, 56]) D.ring(94, h, 40, 12.3, 1, svart); D.skiva(94, 60.4, 40, 11, 1, D.mat('tra', 0xc08a54));
        for (const s of [-1, 1]) for (const x of [-128, -88]) { D.klot(x, 101, s * 70, 3.6, lampa); D.skiva(x, 105.4, s * 70, 2.6, 2.4, guld); }
      } } },
] });
})();
