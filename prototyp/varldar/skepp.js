// ================= SKEPPET OCH BRYGGAN, som man reser med mellan världarna (resa.js) =================
// En vit hjulångare i trä från förr, och en träbrygga. Byggda med samma verktyg som båtarna (batdelar.js), i cm: x = framåt, h = höjd (10 = vattenytan), z = åt höger.
// Bilderna till kartan och resan (img/resa/) tas härifrån av verktyg/rita_resa.js, och 3D-vyn (pov3d.js) visar samma skepp när man fiskar i närheten.
// Skeppet är 1250 x 330 världsenheter, det är 3188 x 842 cm. Bryggan är 500 x 130, det är 1275 x 332 cm, och börjar 178 cm in på land.
import { verkstad, enkel } from './batdelar.js';

const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, mjuk = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function skepp(o = {}) {
  const D = verkstad(o), { mat, M, natet, V } = D, dubbel = m => { m.side = D.THREE.DoubleSide; return m; };
  const gles = o.fin < .5 ? .5 : 1, vit = dubbel(mat('malat', 0xf6f3ea)), rod = dubbel(mat('matt', 0x9c3328)), bla = dubbel(mat('malat', 0x1f4a63)), guld = mat('guld'), ek = mat('lack', 0x9a5426), teak = mat('tra', 0xa8622e), dack = mat('plank', 0xd9ae7c), svart = mat('malat', 0x20242a), massing = mat('guld', 0xe8b45a), duk = mat('duk', 0xf7f3e6), rep = mat('rep', 0xc8b48a), glas = mat('ruta', 0x54788a);
  glas.userData.lyser = true;      // det lyser i fönstren på natten (pov3d.js)
  // ---------- skrovet: hb = halva bredden vid däcket, dh = däckets höjd (det höjer sig mot stävarna), topp = brädgången ----------
  const hb = x => x > 330 ? 278 * (1 - ((x - 330) / 1100) ** 1.95) : x < -880 ? 278 * Math.sqrt(Math.max(0, 1 - ((-x - 880) / 560) ** 2.5)) : 278;
  const dh = x => 158 + 88 * mjuk(100, 1500, x) ** 1.4 + 46 * mjuk(-300, -1500, x) ** 1.4, topp = x => dh(x) + 66 + 26 * mjuk(900, 1430, x);
  const AK = -1440, FO = 1430, xs = u => AK + (FO - AK) * (.5 - .5 * Math.cos(Math.PI * u));      // tätare med punkter i stävarna
  const sida = (u, h, s) => {               // en punkt på skrovets sida. Fören är insvängd som på en klipper, aktern går in under
    const x = xs(u), T = topp(x), k = klamp((h + 60) / (T + 60), 0, 1), f = mjuk(500, 1430, x), a = mjuk(-900, -1440, x), smal = 1 - (.07 + .62 * f + .5 * a) * (1 - k) ** (1.25 + .5 * f);
    return [x - 190 * f * f * (1 - k) ** 1.25 + 330 * a * a * (1 - k) ** 1.15, h, s * hb(x) * smal];
  };
  const band = (h0, h1, m, n = 6) => { for (const s of [-1, 1]) M(natet(120 * gles, Math.ceil(n * gles), (w, v) => { const u = s > 0 ? 1 - w : w, a = typeof h0 === 'function' ? h0(xs(u)) : h0, b = typeof h1 === 'function' ? h1(xs(u)) : h1; return sida(u, lerp(a, b, v), s); }), m); };
  band(-60, 34, rod, 5); band(34, 46, bla, 1); band(46, topp, vit, 12);
  const kantlinje = (f, r, m, inn = 0) => { for (const s of [-1, 1]) { const p = []; for (let i = 0; i <= 60; i++) { const q = sida(i / 60, f(xs(i / 60)), s); q[2] -= s * inn; p.push(q); } D.slang(p, r, m, 180 * gles); } };
  kantlinje(topp, 8, ek); kantlinje(x => topp(x) - 26, 2.6, guld); kantlinje(dh, 4.5, vit);
  // brädgångens insida och däcket
  for (const s of [-1, 1]) M(natet(120 * gles, 1, (w, v) => { const u = s > 0 ? w : 1 - w, x = xs(u), q = sida(u, lerp(dh(x) - 4, topp(x), v), s); q[2] = s * Math.max(0, Math.abs(q[2]) - 9); return q; }), vit);
  M(natet(120 * gles, 16 * gles, (u, v) => { const x = xs(u), q = sida(u, dh(x), 1), z = Math.max(0, q[2] - 5) * (v * 2 - 1); return [q[0], dh(x) + 6 * (1 - (v * 2 - 1) ** 2), z]; }), dack).material.side = D.THREE.DoubleSide;
  for (const s of [-1, 1]) for (let i = 0; i < 17; i++) { const x = -1180 + i * 142; if (x > -330 && x < 420) continue; const u = Math.acos(1 - 2 * (x - AK) / (FO - AK)) / Math.PI, q = sida(u, 104 + 30 * mjuk(300, 1400, x), s); D.ventil(q[0], q[1], q[2] + s * 1.5, 13, massing, glas); }
  // ---------- hjulhusen på sidorna ----------
  const HX = 40, HR = 216, HH = 138;
  for (const s of [-1, 1]) {
    const inn = s * 262, ut = s * 409, rad = natet(44, 1, (u, v) => { const a = u * Math.PI; return [HX + Math.cos(a) * HR, HH + Math.sin(a) * HR, s > 0 ? lerp(ut, inn, v) : lerp(inn, ut, v)]; });
    M(rad, vit); for (let i = 1; i < 12; i++) { const a = i / 12 * Math.PI; D.ror([HX + Math.cos(a) * HR, HH + Math.sin(a) * HR, inn], [HX + Math.cos(a) * HR, HH + Math.sin(a) * HR, ut - s * 4], i % 3 ? 2.6 : 4.2, undefined, i % 3 ? vit : ek, 7); } const halv = (R, h = 0) => Array.from({ length: 41 }, (_, i) => [HX + Math.cos(i / 40 * Math.PI) * R, HH + h + Math.sin(i / 40 * Math.PI) * R]);
    D.vagg([...halv(HR), [HX - HR, HH - 34], [HX + HR, HH - 34]], Math.min(ut - s * 6, ut), Math.max(ut - s * 6, ut), vit, 1);
    for (const [R, r, m] of [[HR, 7, ek], [HR * .84, 2.6, guld]]) D.slang(halv(R).map(([x, h]) => [x, h, ut + s * 2]), r, m, 60);
    D.lada(HX - HR - 6, HX + HR + 6, HH - 40, HH - 26, Math.min(inn, ut + s * 5), Math.max(inn, ut + s * 5), ek, 2);
    // solfjädern på hjulhuset: gyllene strålar runt en halv sol
    for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI, c = Math.cos(a), q = Math.sin(a); D.ror([HX + c * 66, HH - 14 + q * 66, ut + s * 2], [HX + c * HR * .8, HH + q * HR * .8, ut + s * 2], 6.5, 3, i % 2 ? guld : bla, 7); }
    D.vagg([...halv(56, -14), [HX - 56, HH - 24], [HX + 56, HH - 24]], Math.min(ut + s * 6, ut), Math.max(ut + s * 6, ut), guld, 2);
    // hjulet: syns nedanför huset
    D.grupp(() => { for (let i = 0; i < 12; i++) D.grupp(() => { D.lada(150, 196, 6, 14, -52, 52, rod, 1); for (const z of [-40, 40]) D.ror([0, 10, z], [190, 10, z], 3.4, undefined, rod, 6); }, { rz: i / 12 * 6.2832 }); }, { x: HX, h: HH, z: s * 335 });
    // plattformarna framför och bakom hjulhusen
    for (const f of [-1, 1]) { const a = HX + f * HR, b = a + f * 250; D.platta([[a, s * 262], [a, s * 400], [lerp(a, b, .3), s * 385], [lerp(a, b, .72), s * 318], [b, s * 274]].concat([[b, s * 262]]), 176, 13, ek, 2); D.platta([[a, s * 262], [a, s * 398], [lerp(a, b, .3), s * 382], [lerp(a, b, .72), s * 313], [b - f * 8, s * 272], [b - f * 8, s * 262]], 177.5, 3, dack, .4);
      D.racke([[a + f * 6, s * 396], [lerp(a, b, .3), s * 380], [lerp(a, b, .72), s * 311], [b - f * 8, s * 272]], 177, 246, vit, { mellan: 64, r: 1.8, topp: ek, rt: 3 }); }
  }
  // ---------- långa däckshuset med salongen, och promenaddäcket ovanpå ----------
  const HUS = D.rundad(-770, 700, -176, 176, [60, 110], 8), PH = 392; D.platta(HUS, PH - 8, PH - 8 - 150, vit, 2);
  for (const s of [-1, 1]) { D.fonster([-690, s * 176], [-190, s * 176], 262, 336, 6, { ram: teak, glas, mellan: 24 }); D.fonster([270, s * 176], [580, s * 176], 262, 336, 4, { ram: teak, glas, mellan: 24 }); D.lada(-690, 580, 236, 242, Math.min(s * 176, s * 179), Math.max(s * 176, s * 179), guld, 1); }
  D.fonster([700, 60], [700, -60], 262, 336, 2, { ram: teak, glas, mellan: 14 }); D.fonster([-770, -100], [-770, 100], 262, 336, 2, { ram: teak, glas, mellan: 20 });
  const PROM = D.rundad(-870, 770, -266, 266, [120, 190], 10); D.platta(PROM, PH, 13, vit, 3); D.platta(D.rundad(-862, 762, -258, 258, [114, 184], 10), PH + 1.6, 3, dack, .4); D.slang([...PROM, PROM[0]].map(([x, z]) => [x, PH - 6, z]), 3, guld, 260, true);
  for (const s of [-1, 1]) for (const x of [-800, -600, -400, 400, 560, 690]) D.ror([x, dh(x), s * (x > 600 ? 232 : 250)], [x, PH - 10, s * (x > 600 ? 232 : 250)], 5, undefined, vit, 10);
  D.racke([...D.rundad(-856, 756, -252, 252, [108, 178], 6), [756, 74]].filter(([x, z]) => !(Math.abs(z) > 250 && x > -190 && x < 270)), PH + 1, PH + 74, vit, { mellan: 58, r: 1.7, rader: 3, topp: ek, rt: 3.4 });
  // bänkar på promenaddäcket
  const bank = (x0, x1, z, rygg) => { D.lada(x0, x1, PH + 36, PH + 41, z - 20, z + 20, teak, 1.5); D.lada(x0, x1, PH + 52, PH + 78, z + rygg * 20 - 2, z + rygg * 20 + 2, teak, 1.5); for (const x of [x0 + 12, x1 - 12]) D.lada(x - 2, x + 2, PH, PH + 60, z + rygg * 18 - 2, z + rygg * 18 + 2, svart, .8), D.lada(x - 2, x + 2, PH, PH + 36, z - rygg * 16 - 2, z - rygg * 16 + 2, svart, .8); };
  for (const x of [-790, -640]) { bank(x, x + 120, 26, -1); bank(x, x + 120, -26, 1); } bank(300, 400, 215, 1); bank(300, 400, -215, -1);
  // styrhytten i lackat trä, med vitt tak
  const HY = D.rundad(470, 640, -92, 92, [14, 60], 8); D.platta(HY, 612, 612 - PH - 1, ek, 2); D.fonster([486, 92], [588, 92], 500, 572, 3, { ram: vit, glas, mellan: 9, karm: 3 }); D.fonster([588, -92], [486, -92], 500, 572, 3, { ram: vit, glas, mellan: 9, karm: 3 }); D.fonster([640, 42], [640, -42], 500, 572, 2, { ram: vit, glas, mellan: 8, karm: 3 });
  for (const s of [-1, 1]) D.fonster([606, s * 88], [636, s * 58], 500, 572, 1, { ram: vit, glas, mellan: 5, karm: 3 });
  D.platta(D.rundad(452, 662, -108, 108, [24, 74], 8), 626, 14, vit, 5); D.slang([...D.rundad(452, 662, -108, 108, [24, 74], 8), [662, 34]].map(([x, z]) => [x, 619, z]), 2.4, guld, 120, true); D.svarv(550, 624, 0, [[0, 30], [7, 27], [12, 16], [13, 0]], massing); D.klot(640, 646, 0, 11, mat('lampa', 0xffe2a0)); D.svarv(640, 624, 0, [[0, 12], [9, 11], [10, 0]], massing);
  // ångvisslan, skorstenen med blått band och guldringar, och stagen som håller den
  const SX = 150; D.svarv(SX, PH, 0, [[92, 0], [92, 22], [84, 30], [72, 40]], mat('malat', 0xc8392b), 48); D.svarv(SX, PH, 0, [[70, 20], [66, 470]], mat('malat', 0xc8392b), 48); D.svarv(SX, PH, 0, [[67.4, 330], [67, 396]], vit, 48); D.svarv(SX, PH, 0, [[66.5, 470], [70, 474], [72, 560], [77, 566], [77, 578], [66, 580], [60, 560], [57, 380]], svart, 48); D.skiva(SX, PH + 420, 0, 60, 4, mat('matt', 0x0c0d0f));
  for (const h of [328, 398]) D.ring(SX, PH + h, 0, 68, 2.6, guld); D.ror([SX - 82, PH, 0], [SX - 82, PH + 380, 0], 6, undefined, massing, 10); D.svarv(SX - 82, PH + 380, 0, [[6, 0], [10, 4], [10, 30], [0, 36]], massing);
  for (const [x, z] of [[-40, 190], [-40, -190], [330, 190], [330, -190]]) D.ror([SX, PH + 440, 0], [x, PH + 4, z], 1.1, undefined, svart, 5);
  // luftintag, takfönster av glas och livbåtar
  for (const [x, z] of [[20, 118], [20, -118], [288, 112], [288, -112]]) D.luftror(x, PH, z, 25, 118, vit);
  D.lada(-330, -130, PH, PH + 34, -62, 62, ek, 2); for (const s of [-1, 1]) M(natet(1, 1, (u, v) => [lerp(-326, -134, u), lerp(PH + 34, PH + 66, v), s * lerp(60, 0, v)]), dubbel(Object.assign(mat('ruta', 0x5b8496), { userData: { ...mat('ruta', 0x5b8496).userData, lyser: true } }))); D.ror([-330, PH + 67, 0], [-130, PH + 67, 0], 3.4, undefined, ek, 8); for (let i = 0; i <= 5; i++) for (const s of [-1, 1]) D.ror([-328 + i * 39.2, PH + 35, s * 60], [-328 + i * 39.2, PH + 67, 0], 1.8, undefined, ek, 6);
  for (const s of [-1, 1]) for (const x of [-420, -90]) { D.livbat(x, PH + 58, s * 208, 220, 80, vit, mat('duk', 0xd9c69a)); for (const k of [-86, 86]) D.slang([[x + k, PH, s * 240], [x + k, PH + 112, s * 244], [x + k, PH + 146, s * 226], [x + k, PH + 142, s * 208]], 2.8, vit, 16); }
  // ---------- master, tackel och hoprullade segel ----------
  const M1 = 930, M2 = -1010, mast = (x, h, lut) => { D.ror([x, dh(x), 0], [x - lut, h, 0], 13, 7, teak, 14); D.klot(x - lut, h + 6, 0, 9, guld); D.ring(x - lut * .7, lerp(dh(x), h, .7), 0, 11, 3, vit); };
  mast(M1, 1270, 46); mast(M2, 1180, 42);
  const segel = (a, b, r, n = 7) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); M(natet(18 * gles, 40 * gles, (u, v) => { const w = u * 6.2832, q = r * (.78 + .22 * Math.abs(Math.sin(v * n * Math.PI))) * (1 + .12 * Math.sin(w * 3 + v * 40)) * Math.min(1, 6 * v + .25, 6 * (1 - v) + .25); const tvars = Math.abs(b[2] - a[2]) > L * .7; const p = [lerp(a[0], b[0], v), lerp(a[1], b[1], v), lerp(a[2], b[2], v)]; return tvars ? [p[0] + Math.cos(w) * q, p[1] + Math.sin(w) * q, p[2]] : [p[0], p[1] + Math.sin(w) * q, p[2] + Math.cos(w) * q]; }), dubbel(duk)); for (let i = 1; i < n; i++) { const k = i / n, tv = Math.abs(b[2] - a[2]) > L * .7; D.ring(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), r * .84, 1.8, rep, tv ? 'z' : 'x'); } };
  // storseglet på sin bom, och råseglet på förmasten
  D.ror([M2 - 8, 392, 0], [-1425, 430, 0], 7, 5, teak); D.ror([M2 - 10, 440, 0], [-1380, 500, 0], 5.5, 4, teak); segel([M2 - 34, 416, 0], [-1385, 456, 0], 23, 8); D.ror([-1405, 432, 0], [M2 - 40, 1130, 0], 1, undefined, svart, 5);
  D.ror([M1 - 22, 860, -252], [M1 - 22, 860, 252], 6, undefined, teak); D.klot(M1 - 22, 860, 255, 7, guld); D.klot(M1 - 22, 860, -255, 7, guld); segel([M1 - 12, 842, -236], [M1 - 12, 842, 236], 19, 8);
  for (const s of [-1, 1]) { for (const x of [-70, -20, 30]) for (const [m, h] of [[M1, 1000], [M2, 950]]) D.ror([m + x - 20, topp(m + x) + 4, s * (hb(m + x) - 6)], [m - 32, h, s * 6], 1.2, undefined, svart, 5); for (let k = 1; k < 7; k += o.fin < .5 ? 2 : 1) for (const [m, h] of [[M1, 1000], [M2, 950]]) { const z = q => { const x = m + q; return [lerp(m + q - 20, m - 32, k / 8), lerp(topp(x) + 4, h, k / 8), s * lerp(hb(x) - 6, 6, k / 8)]; }; D.ror(z(-70), z(30), .9, undefined, rep, 4); } }
  // bogsprötet med stag, förseglet hoprullat på det, och stagen mellan masterna med vimplar
  D.ror([1290, 316, 0], [1586, 404, 0], 11, 6, teak, 12); D.klot(1588, 405, 0, 7, guld); segel([1395, 366, 0], [1560, 415, 0], 11, 5); for (const [a, b] of [[[1580, 408, 0], [M1 - 44, 1240, 0]], [[1440, 372, 0], [M1 - 40, 1050, 0]], [[M1 - 45, 1262, 0], [M2 - 42, 1172, 0]], [[M2 - 42, 1165, 0], [-1436, 260, 0]]]) D.ror(a, b, 1.2, undefined, svart, 5);
  const FL = [0xd23b30, 0xf3c53c, 0x2f77ad, 0xf6f3ea, 0x3b8d56]; for (let i = 0; i < 19; i++) { const k = (i + 1) / 20, x = lerp(M1 - 45, M2 - 42, k), h = lerp(1262, 1172, k); M(natet(3, 3, (u, v) => [x + (u - .5) * 44 * (1 - v), h - v * 46, 5 * Math.sin(v * 3 + i)]), dubbel(mat('matt', FL[i % 5]))); }
  // ---------- fördäck och akterdäck ----------
  D.lada(770, 860, dh(800), dh(800) + 30, -70, 70, ek, 3); for (const z of [-46, 0, 46]) D.lada(772, 858, dh(800) + 30, dh(800) + 34, z - 21, z + 21, teak, 1);
  D.grupp(() => { for (const z of [-34, 34]) D.lada(-22, 22, 10, 62, z - 6, z + 6, svart, 4); D.skiva(0, 46, 0, 19, 60, teak, 'z'); D.skiva(0, 46, 0, 26, 8, svart, 'z'); for (const z of [-48, 48]) D.skiva(0, 46, z, 17, 18, massing, 'z'); }, { x: 1080, h: dh(1080) });      // ankarspelet
  for (const s of [-1, 1]) { D.ring(1000, dh(1000) + 5, s * 96, 26, 5, rep); D.ring(1000, dh(1000) + 12, s * 96, 22, 5, rep); for (const x of [1190, -1290, 470]) { const z = s * (hb(x) - 34); for (const k of [-12, 12]) D.svarv(x + k, dh(x), z, [[7, 0], [6, 20], [9, 24], [9, 30], [0, 32]], svart, 14); }
    const q = sida(.9, 230, s); D.ror([q[0], q[1] + 10, q[2] + s * 8], [q[0] - 20, q[1] - 84, q[2] + s * 2], 5, undefined, svart, 8); D.slang([[q[0] - 52, q[1] - 52, q[2] - s * 4], [q[0] - 40, q[1] - 84, q[2] + s * 2], [q[0] - 20, q[1] - 94, q[2] + s * 3], [q[0] + 4, q[1] - 86, q[2] + s * 4], [q[0] + 16, q[1] - 56, q[2] + s * 6]], 5, svart, 20); D.slang([[1100, dh(1100) + 30, s * 48], [1160, dh(1160) + 5, s * 46], [1230, dh(1230) + 5, s * 42], [1278, dh(1278) + 24, s * 44]], 3.4, svart, 20); }
  D.lada(-1170, -1080, dh(-1100), dh(-1100) + 62, -52, 52, ek, 3); D.platta(D.rundad(-1180, -1070, -60, 60, 8), dh(-1100) + 68, 6, teak, 2);      // nedgången
  const RUND = []; for (let i = -8; i <= 8; i++) { const a = i / 8 * 1.25; RUND.push([-1130 - Math.cos(a) * 236, Math.sin(a) * 210]); } D.platta([...RUND, ...RUND.slice().reverse().map(([x, z]) => [x + 40, z * .82])], dh(-1300) + 42, 6, teak, 2);
  // flaggan i aktern: vit med en blå fisk, och stången lutar bakåt
  D.ror([-1424, 270, 0], [-1530, 520, 0], 4.5, 3, ek, 8); D.klot(-1531, 524, 0, 7, guld); const flagga = natet(16, 8, (u, v) => [-1465 - v * 0 - u * 118 - (1 - v) * 42, 385 + (1 - v) * 105 - u * 26, 13 * Math.sin(u * 7 + v) * u]); const fm = dubbel(mat('duk', 0x2b6ea6)); M(flagga, fm);
  D.grupp(() => { M(natet(16, 4, (u, v) => [-1465 - (.22 + u * .5) * 118 - 21, 437 - (.22 + u * .5) * 26 + (v - .5) * 34 * Math.sin(Math.min(1, u * 1.12) * Math.PI) ** .8 + (u > .84 ? (v - .5) * 190 * (u - .84) : 0), 13 * Math.sin((.22 + u * .5) * 7 + .5) * (.22 + u * .5) + 1.2]), dubbel(mat('matt', 0xffffff))); M(natet(16, 4, (u, v) => [-1465 - (.22 + u * .5) * 118 - 21, 437 - (.22 + u * .5) * 26 + (v - .5) * 34 * Math.sin(Math.min(1, u * 1.12) * Math.PI) ** .8 + (u > .84 ? (v - .5) * 190 * (u - .84) : 0), 13 * Math.sin((.22 + u * .5) * 7 + .5) * (.22 + u * .5) - 1.2]), dubbel(mat('matt', 0xffffff))); });
  // lanternorna, livbojarna på räcket och en bogflagga
  D.klot(560, 560, 118, 7, mat('lampa', 0x2fd07a)); D.klot(560, 560, -118, 7, mat('lampa', 0xf0483a)); for (const s of [-1, 1]) { D.lada(545, 575, 548, 552, Math.min(s * 92, s * 124), Math.max(s * 92, s * 124), ek, 1); for (const x of [-520, 430]) { D.ring(x, PH + 42, s * 256, 22, 6.5, vit, 'z'); for (let k = 0; k < 4; k++) D.ring(x, PH + 42, s * 256, 22, 7.2, mat('malat', 0xd23b30), 'z', .5).rotation.z = k * Math.PI / 2 + .5; } }
  return D.g;
}

// Bryggan: från land (x = 0 är strandkanten) och ut till skeppet, med stolpar, lyktor och en bänk
export function brygga(o = {}) {
  const D = verkstad(o), { mat, hash } = D, tra = mat('tra', 0xb08656), gra = mat('tra', 0x9a7a56), mork = mat('tra', 0x6a4a30), svart = mat('malat', 0x20242a), rep = mat('rep', 0xcdb98e), L0 = -174, L1 = 1090, H = 126, B = 148;
  // plankorna ligger tvärs över, lite olika långa och olika grå
  const FARG = [0xb68c5c, 0xa98458, 0xbf9768, 0x9e7e58, 0xb2905f, 0xa58a68]; for (let i = 0, x = L0; x < L1 - 20; i++) { const b = 21 + 2.4 * hash(i), a = hash(i, 1) * 7, c = hash(i, 2) * 7, h = H + hash(i, 3) * 1.2; D.lada(x, x + b, h - 7, h, -B - a, B + c, mat('tra', FARG[Math.floor(hash(i, 4) * 6)]), 1.1, 'z'); if (!(o.fin < .5)) for (const z of [-B + 16, B - 16]) for (const k of [.3, .7]) D.skiva(x + b * k, h + .1, z, 1, .8, svart); x += b + 1.7; }
  for (const z of [-B + 14, 0, B - 14]) D.lada(L0 + 8, L1 - 26, H - 26, H - 8, z - 7, z + 7, mork, 1);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = 70 + i * 198, z = s * (B - 2), hog = i % 2 === 1 || i === 5; D.svarv(x, -70, z, [[15, 0], [14, H + (hog ? 100 : 66)], [13, H + (hog ? 108 : 74)], [9, H + (hog ? 113 : 79)], [0, H + (hog ? 115 : 81)]], gra, 16); for (let k = 0; k < 3; k++) D.ring(x, H + 14 + k * 4, z, 15.6, 2.3, rep); if (i < 5) D.slang(Array.from({ length: 9 }, (_, k) => { const u = k / 8; return [x + u * 198, H + 30 + 32 * (2 * u - 1) ** 2 - 14, z]; }), 2.6, rep, 24); }
  // två lyktor, en bänk, några lådor och en livboj
  for (const [x, z] of [[268, B - 2], [664, -B + 2]]) { D.ror([x, H + 20, z], [x, H + 262, z], 4.6, 3.6, svart, 10); D.svarv(x, H + 252, z, [[5, 0], [13, 6], [16, 30], [16, 32]], svart, 6); D.svarv(x, H + 258, z, [[8, 0], [12.5, 1], [15, 26], [0, 27]], mat('lampa', 0xffd98c), 6); D.svarv(x, H + 283, z, [[21, 0], [14, 9], [4, 17], [0, 22]], svart, 6); }
  const BX = 420; D.grupp(() => { for (const z of [0, 13, 26]) D.lada(-70, 70, 50, 54, z - 6, z + 5, tra, 1); for (const h of [70, 84]) D.lada(-70, 70, h, h + 10, 36, 40, tra, 1); for (const x of [-56, 56]) { D.lada(x - 3, x + 3, 10, 50, -4, 28, svart, 1); D.lada(x - 3, x + 3, 50, 96, 32, 36, svart, 1); } }, { x: BX, h: H, z: B - 62 });
  for (const [x, z, b, h, v] of [[880, B - 60, 62, 46, .12], [950, B - 52, 50, 40, -.2], [905, B - 62, 44, 36, .5]]) D.grupp(() => { const o = x === 905 ? 46 : 0; D.lada(-b / 2, b / 2, 10 + o, 10 + h + o, -b * .36, b * .36, tra, 1.2); for (const q of [-1, 1]) for (const k of [.16, .84]) D.lada(-b / 2 - 1, b / 2 + 1, 10 + o + h * k - 3, 10 + o + h * k + 3, q * b * .36 - 1.4, q * b * .36 + 1.4, mork, .6); }, { x, h: H, z, r: v });
  D.svarv(990, H, -B + 60, [[0, 0], [25, 0], [30, 20], [31, 36], [30, 54], [25, 74], [0, 74]], mat('tra', 0x94602f), 22); for (const h of [12, 60]) D.ring(990, H + h, -B + 60, h === 12 ? 28.4 : 28.6, 2, mat('jarn')); D.ring(1000, H + 5, 20, 26, 5, rep); D.ring(1000, H + 13, 20, 22, 5, rep);
  for (let k = 0; k < 1; k++) { const x = 466, z = -B - 12; D.ring(x, H + 44, z, 24, 7, mat('malat', 0xf6f3ea), 'z'); for (let i = 0; i < 4; i++) D.ring(x, H + 44, z, 24, 7.6, mat('malat', 0xd23b30), 'z', .55).rotation.z = i * Math.PI / 2 + .5; }
  // stegen ner till vattnet
  for (const z of [-B - 6]) for (const x of [780, 818]) D.ror([x, -30, z], [x, H + 52, z], 3, undefined, mork, 8); for (let i = 0; i < 6; i++) D.ror([780, 0 + i * 24, -B - 6], [818, 0 + i * 24, -B - 6], 2.4, undefined, mork, 7);
  return D.g;
}
export { enkel };
