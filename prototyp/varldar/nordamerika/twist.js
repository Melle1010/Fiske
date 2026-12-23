// ================= NORDAMERIKAS EGET PÅHITT: VANDRINGARNA =================
// Någonstans vandrar det alltid fiskar: ett långt stim som följer vattnets väg genom ett av områdena. De största är laxarna, som fyller hela Laxfloden
// på väg uppströms. Ligger båten i stimmet nappar de arterna mycket oftare, och nappen kommer lite snabbare. Inget behöver förklaras: man ser fiskarna.
//   * En vandring i taget bland sjöarna och bergen, och en i taget bland de stora floderna och havet (HALVOR), så att det finns något att möta hur långt man än har kommit.
//     Varje vandring håller på i ungefär åtta minuter, och sedan är det paus. Var och när räknas ur serverns klocka (dygn.js), så alla ser samma stim på samma ställe.
//   * Var varje fisk är räknas också ur klockan. Inget sparas och inget skickas. Bara att de viker undan för båtarna är eget för varje spelare.
//   * Vikten är aldrig under 1, rovfiskarna följer med stimmet, och de sällsynta arterna som inte gör det kommer lika ofta som annars (skydd i sallsynt.js), så det lönar sig
//     alltid lite att fiska där men behövs aldrig (twist/balans.mjs räknar).
// Vägarna är uträknade ur kartan med twist/vagar.py och fiskarna är 3D-modeller fotograferade uppifrån (twist/rita_fiskar.py). Testas av test/twist.js.
// Prova: TWIST.prova('laxfloden') eller TWIST.prova('laxfloden', .2) (0 = de första kommer, 1 = de sista går), och TWIST.prova() för att sluta. TWIST.nu() berättar var det är nu och härnäst.
(() => {
const { PI, sin, cos, hypot, min, max, floor, ceil, round, abs, tanh, atan2, sqrt, exp } = Math, TAU = PI * 2;
const klamp = (x, a, b) => max(a, min(b, x)), sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const slump = (n, k) => { let h = Math.imul(n ^ 0x2545f491, 374761393) + Math.imul(k + 1, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };      // samma slump för alla
const lugnt = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------------- vilka som vandrar var ----------------
// fisk: [bilden, hur stor del av stimmet, längd i världsenheter]. bred = hur långt ut åt sidorna, tat = fiskar per världsenhet, fart i världsenheter per sekund.
// arter: hur många gånger oftare de nappar i stimmet. napp: hur mycket snabbare det nappar där. ofta = hur många gånger på ett varv (VARV pass, 20 i varje halva)
const VANDRINGAR = {
  lonnsjon:       { ofta: 6, fart: 54, bred: 290, tat: .052, fisk: [['gos', .88, 100], ['gadda', .12, 128]], arter: { na_vitsugkarp: 4, na_kedjegadda: 6, na_amerikanskal: 5, na_oringabborre: 3 }, napp: 1.6 },
  baverdammen:    { ofta: 4, fart: 48, bred: 250, tat: .058, fisk: [['silver', .86, 76], ['gadda', .14, 118]], arter: { na_backfarna: 1.6, na_rodfenadgadda: 5, na_kedjegadda: 4, na_amerikanskal: 3.5 }, napp: 1.6 },
  storasjoarna:   { ofta: 4, fart: 58, bred: 330, tat: .046, fisk: [['gos', .8, 108], ['silver', .2, 116]], arter: { na_glasogongos: 3, na_kanadagos: 5, na_silverlax: 4, na_langnosadsugkarp: 3, na_sjostor: 2.5 }, napp: 1.6 },
  fallen:         { ofta: 3, fart: 62, bred: 280, tat: .05, fisk: [['silver', .74, 82], ['gos', .26, 118]], arter: { na_vitstaksill: 6, na_strimmighavsabborre: 6, na_sjostor: 2.5 }, napp: 1.6 },
  klippigabergen: { ofta: 3, fart: 60, bred: 300, tat: .05, fisk: [['rodlax', .66, 104], ['lax', .34, 104]], arter: { na_rodlax: 7, na_tjurroding: 6, na_guldoring: 3 }, napp: 1.6 },
  laxfloden:      { ofta: 5, fart: 84, bred: 860, tat: .105, fisk: [['rodlax', .62, 122], ['lax', .38, 126]], arter: { na_rodlax: 2.6, na_hundlax: 2.4, na_silverlax: 2.4, na_puckellax: 1.6, na_kungslax: 8, na_nelma: 3.5, na_gronstor: 3 }, napp: 1.8 },
  mississippi:    { ofta: 3, fart: 56, bred: 250, tat: .017, fisk: [['skedstor', 1, 178]], arter: { na_skedstor: 6, na_skovelstor: 8, na_blekskovelstor: 5 }, napp: 1.6 },
  trasket:        { ofta: 4, fart: 58, bred: 270, tat: .044, fisk: [['silver', .84, 80], ['silver', .16, 158]], arter: { na_gramulte: 1.3, na_snook: 7, na_tarpon: 10 }, napp: 1.6 },
  floridakusten:  { ofta: 3, fart: 66, bred: 300, tat: .028, fisk: [['silver', .62, 80], ['lax', .38, 178]], arter: { na_tarpon: 7, na_gramulte: 1.3, na_bonefish: 5, na_jattebarracuda: 5 }, napp: 1.6 },
  golfen:         { ofta: 5, fart: 62, bred: 340, tat: .014, fisk: [['rocka', .8, 150], ['lax', .2, 150]], arter: { na_prickigornrocka: 9, na_cobia: 8, na_kungsmakrill: 1.3 }, napp: 1.7 },
};
// vägarna: x, y, x, y ... i tiotal världsenheter, från där de kommer in till där de försvinner (twist/vagar.py)
const VAGAR = {
  lonnsjon: [1177, 1325, 1207, 1297, 1245, 1278, 1287, 1271, 1328, 1264, 1365, 1243, 1394, 1213, 1425, 1184, 1463, 1165, 1505, 1167, 1544, 1181, 1585, 1190, 1626, 1182, 1660, 1157, 1690, 1127, 1713, 1092, 1725, 1051, 1736, 1011, 1754, 972, 1775, 936, 1796, 899, 1819, 864],
  baverdammen: [1110, 1400, 1075, 1424, 1036, 1441, 998, 1460, 959, 1477, 917, 1484, 874, 1483, 832, 1479, 790, 1474, 748, 1467],
  storasjoarna: [3060, 1241, 3019, 1235, 2977, 1230, 2936, 1218, 2901, 1195, 2869, 1166, 2841, 1135, 2817, 1100, 2799, 1062, 2785, 1022, 2771, 982, 2746, 948, 2714, 921, 2686, 890, 2659, 857, 2627, 829, 2588, 812, 2547, 802, 2508, 785, 2482, 753, 2474, 712, 2466, 670, 2446, 633, 2412, 608, 2371, 597, 2330, 588, 2288, 580, 2247, 573, 2205, 567, 2163, 564, 2120, 565, 2078, 569, 2036, 576, 1995, 586, 1954, 594, 1912, 598, 1870, 607, 1835, 630, 1819, 668, 1816, 710, 1819, 752],
  fallen: [3339, 1120, 3351, 1081, 3356, 1040, 3359, 999, 3363, 958, 3376, 918, 3398, 883, 3429, 856, 3465, 835, 3487, 802, 3493, 761, 3500, 720, 3510, 680, 3524, 641, 3538, 602, 3553, 564, 3524, 533, 3482, 501, 3456, 468, 3428, 437, 3396, 411, 3361, 389, 3326, 368],
  klippigabergen: [610, 1160, 626, 1123, 641, 1084, 656, 1046, 672, 1008, 684, 969, 678, 928, 664, 890, 657, 849, 668, 810, 684, 772, 694, 732, 712, 695, 743, 669, 777, 646, 793, 609, 791, 568, 784, 527, 774, 487, 761, 448, 750, 408, 743, 368, 734, 328],
  laxfloden: [291, 2208, 318, 2177, 341, 2142, 361, 2105, 377, 2066, 385, 2025, 383, 1984, 375, 1943, 368, 1901, 373, 1860, 386, 1820, 399, 1780, 413, 1741, 428, 1702, 448, 1665, 471, 1630, 492, 1593, 509, 1555, 519, 1515, 511, 1474, 492, 1437, 476, 1398, 483, 1358, 507, 1324, 534, 1292, 560, 1259, 585, 1226],
  mississippi: [2309, 1691, 2331, 1657, 2320, 1618, 2288, 1591, 2249, 1577, 2208, 1580, 2168, 1590, 2126, 1594, 2085, 1590, 2044, 1582, 2003, 1576, 1961, 1572, 1920, 1565, 1879, 1557, 1841, 1542, 1828, 1506, 1842, 1466, 1854, 1426, 1877, 1393, 1915, 1376, 1955, 1365, 1996, 1355, 2037, 1353, 2079, 1356, 2120, 1358, 2162, 1354, 2202, 1344, 2243, 1336, 2285, 1331, 2325, 1323, 2362, 1304],
  trasket: [2568, 1969, 2527, 1976, 2486, 1985, 2445, 1996, 2404, 2004, 2362, 2003, 2323, 1987, 2291, 1960, 2261, 1931, 2225, 1910, 2184, 1914, 2153, 1942, 2124, 1973, 2091, 1999, 2056, 2022, 2021, 2046, 1984, 2066, 1944, 2080, 1903, 2083, 1862, 2072, 1825, 2053, 1787, 2035, 1747, 2022, 1706, 2010, 1669, 1991, 1637, 1964],
  floridakusten: [3323, 1730, 3358, 1754, 3387, 1785, 3406, 1822, 3411, 1863, 3401, 1904, 3385, 1943, 3369, 1981, 3349, 2018, 3324, 2052, 3309, 2091, 3296, 2131, 3283, 2171, 3279, 2212, 3278, 2254, 3262, 2292, 3223, 2303, 3181, 2298, 3139, 2298, 3097, 2302, 3056, 2303, 3014, 2298, 2972, 2293, 2930, 2290, 2888, 2288, 2847, 2281, 2808, 2267, 2768, 2252, 2727, 2246, 2686, 2252, 2648, 2269],
  golfen: [2428, 2306, 2387, 2309, 2345, 2310, 2303, 2310, 2261, 2310, 2219, 2310, 2178, 2309, 2136, 2304, 2095, 2297, 2053, 2292, 2011, 2290, 1970, 2290, 1928, 2290, 1886, 2290, 1844, 2289, 1802, 2287, 1761, 2280, 1720, 2274, 1678, 2271, 1636, 2270, 1594, 2268, 1553, 2262, 1514, 2248, 1477, 2228, 1441, 2206, 1406, 2184, 1371, 2160, 1338, 2135, 1307, 2106, 1277, 2077, 1248, 2048],
};

// ---------------- klockan och turordningen ----------------
// Serverns tid i millisekunder. DYGN ger bara hur mycket klockan är på dygnet, så dagen räknas ur telefonens egen klocka. Skillnaden får bara ändras i hela steg, annars hoppar fiskarna
let skillnad = 0;
function tidNu() {
  const D = window.DYGN, nu = Date.now(); if (!D || D.prova !== null) return nu + skillnad;
  const varv = D.MINUTER * 6e4, m = D.minuterTill(D.tid, D.SOLUPP) * 6e4, s = round((nu - m) / varv) * varv + m - nu; if (abs(s - skillnad) > 400) skillnad = s; return nu + skillnad;
}
const HALVOR = [['lonnsjon', 'baverdammen', 'storasjoarna', 'fallen', 'klippigabergen'], ['laxfloden', 'mississippi', 'trasket', 'floridakusten', 'golfen']], PASS = 10 * 6e4, VARV = 20;
// Ett varv har en plats för varje pass. Halvans första område, Lönnsjön eller Laxfloden, är jämnt utspritt så att det aldrig är långt till nästa. De andra blandas om varje varv
const ordningar = new Map();
function ordning(c, halva) {
  const nyckel = c * 2 + halva; if (ordningar.has(nyckel)) return ordningar.get(nyckel); const [forst, ...andra] = HALVOR[halva], L = Array(VARV).fill(''), m = VANDRINGAR[forst].ofta; for (let i = 0; i < m; i++) L[floor(i * VARV / m)] = forst;
  let kvar = andra.flatMap(o => Array(VANDRINGAR[o].ofta).fill(o)); const tomma = L.map((o, i) => o ? -1 : i).filter(i => i >= 0);
  for (let f = 0; f < 60; f++) { kvar = kvar.map((o, i) => [slump(nyckel * 131 + f, i), o]).sort((a, b) => a[0] - b[0]).map(q => q[1]); tomma.forEach((i, j) => L[i] = kvar[j]); if (L.every((o, i) => !i || o !== L[i - 1])) break; }      // aldrig samma område två gånger i rad
  if (ordningar.size > 8) ordningar.clear(); ordningar.set(nyckel, L); return L;
}
// pass nummer n i en halva: var, när, hur lång vägen är, och hur långt stimmet är. Det första går in vid 0 och det sista är framme när tiden är slut. Halvorna går ett halvt pass i otakt
function passet(n, halva) {
  const c = floor(n / VARV), o = ordning(c, halva)[n - c * VARV], V = VANDRINGAR[o], L = vag(o).L, id = n * 2 + halva, tid = mix(7.6, 8.2, slump(id, 5)) * 60; return { n: id, o, V, t0: (n + halva / 2) * PASS + slump(id, 6) * 40e3, tid, L, stim: V.fart * tid - L };
}
let provar = null; const senast = [null, null], pagar = [];
function nuPassen(T) {      // vandringarna som pågår just nu: ingen, en eller två
  pagar.length = 0; if (provar) { pagar.push(provar); return pagar; }
  for (let k = 0; k < 2; k++) { const n = floor(T / PASS - k / 2); let q = senast[k]; if (!q || q.n !== n * 2 + k) q = senast[k] = passet(n, k); const t = (T - q.t0) / 1000; if (t >= 0 && t <= q.tid) pagar.push(q); } return pagar;
}

// ---------------- vägen ----------------
const vagarna = {};
function vag(o) {
  if (vagarna[o]) return vagarna[o]; const A = VAGAR[o], n = A.length / 2, x = [], y = [], s = [0], tx = [], ty = []; for (let i = 0; i < n; i++) { x.push(A[i * 2] * 10); y.push(A[i * 2 + 1] * 10); if (i) s.push(s[i - 1] + hypot(x[i] - x[i - 1], y[i] - y[i - 1])); }
  for (let i = 0; i < n; i++) { const a = max(0, i - 1), b = min(n - 1, i + 1), l = hypot(x[b] - x[a], y[b] - y[a]); tx.push((x[b] - x[a]) / l); ty.push((y[b] - y[a]) / l); } return vagarna[o] = { n, x, y, tx, ty, s, L: s[n - 1], b: null };
}
// hur långt ut åt sidorna fiskarna går på varje ställe: så långt att de aldrig kommer upp på land
function bredd(W, V) { const B = window.__bat; if (W.b) return W.b; if (!B || !B.redo) return Array(W.n).fill(V.bred); const b = W.x.map((x, i) => klamp(B.strand(x, W.y[i]) - 75, 45, V.bred)); return W.b = b.map((q, i) => (b[max(0, i - 1)] + 2 * q + b[min(W.n - 1, i + 1)]) / 4); }
const PK = { x: 0, y: 0, tx: 0, ty: 0, b: 0, db: 0 };
function punkt(W, b, s) {      // en punkt på vägen
  const f = klamp(s / W.L * (W.n - 1), 0, W.n - 1.0001), i = f | 0, k = f - i, j = i + 1; PK.x = mix(W.x[i], W.x[j], k); PK.y = mix(W.y[i], W.y[j], k); PK.tx = mix(W.tx[i], W.tx[j], k); PK.ty = mix(W.ty[i], W.ty[j], k); PK.b = mix(b[i], b[j], k); PK.db = (b[j] - b[i]) / (W.L / (W.n - 1)); return PK;
}
function narmast(W, x, y) {      // var på vägen (x, y) är: [sträckan dit, hur långt åt sidan]
  let bi = 0, bd = 1e18; for (let i = 0; i < W.n; i++) { const d = (W.x[i] - x) ** 2 + (W.y[i] - y) ** 2; if (d < bd) { bd = d; bi = i; } }
  const k = (x - W.x[bi]) * W.tx[bi] + (y - W.y[bi]) * W.ty[bi]; return [bi / (W.n - 1) * W.L + k, (y - W.y[bi]) * W.tx[bi] - (x - W.x[bi]) * W.ty[bi], bi];
}
const huvud = (Q, T) => Q.V.fart * (T - Q.t0) / 1000;      // så långt har de första kommit

// ---------------- fisket ----------------
let kollad = -1, kollX = 0, kollY = 0, iStim = null;
function vandringVid(x, y) {      // vandringen, om (x, y) är mitt i den
  const T = tidNu(); if (abs(T - kollad) < 250 && abs(x - kollX) + abs(y - kollY) < 20) return iStim; kollad = T; kollX = x; kollY = y; iStim = null;
  for (const Q of nuPassen(T)) { const W = vag(Q.o), [s, d, i] = narmast(W, x, y), h = huvud(Q, T); if (s > -150 && s < W.L + 150 && s < h - 250 && s > h - Q.stim + 100 && abs(d) < bredd(W, Q.V)[i] + 130) iStim = Q; } return iStim;
}
function vikt(om, pl) {      // gäller om båten låg i stimmet när man kastade, eller när det nappar
  const B = window.__bat; let Q = pl && pl.vandring; if (!Q && B && B.bat) { const q = vandringVid(B.bat.x, B.bat.y); Q = q && q.o; }
  const A = Q && om && (om.id || om) === Q ? VANDRINGAR[Q].arter : null; return A ? id => A[id] || 1 : () => 1;
}
const plats = (p, x, y) => { const Q = vandringVid(x, y); return Q ? { ...p, napp: (p.napp || 1) * Q.V.napp, vandring: Q.o } : p; };

// ---------------- fiskarna på kartan ----------------
const ARK = { rodlax: [0, 51, 1.12], lax: [51, 51, 1.12], gos: [102, 51, 1.12], silver: [153, 51, 1.12], gadda: [204, 51, 1.12], skedstor: [255, 51, 1.12], rocka: [306, 90, 1.62] }, RUTA = 128, BILDER = 12;      // fiskar.webp: var raden börjar, hur hög den är, och bildens bredd i fisklängder
const DJUP = [[.10, .96], [.36, .84], [.60, .62]];      // hur mycket av vattnets färg en fisk har, och hur mycket den syns: strax under ytan, lite djupare, och djupt
const VATTEN = '16,52,56'; let ark = null, redo = false, blad = null;
const framme = () => { if (!ark) { ark = new Image(); ark.onload = () => redo = true; ark.onerror = () => setTimeout(() => { ark = null; }, 5000); ark.src = window.VARLD.bild('twist/fiskar.webp'); } return redo; };      // hämtas först när ett stim ska visas, och en gång till om det inte gick
// bilderna i precis den storlek de får på skärmen, färgade av vattnet på tre djup: skarpt, och billigt att rita hundratals av
function bladet(V, k) {
  if (blad && blad.V === V && abs(blad.k / k - 1) < .06) return blad; const R = V.fisk.map(([namn, , l]) => { const [y, h, br] = ARK[namn], w = l * br * k; return { y, h, w: ceil(w) + 2, hh: ceil(w * h / RUTA) + 2, sk: w / RUTA }; });
  const c = document.createElement('canvas'); c.width = max(...R.map(r => r.w)) * BILDER; c.height = R.reduce((s, r) => s + r.hh, 0) * 3; const x = c.getContext('2d'); let y = 0; x.imageSmoothingQuality = 'high'; const rader = [];
  for (let d = 0; d < 3; d++) for (const [i, r] of R.entries()) {
    for (let b = 0; b < BILDER; b++) x.drawImage(ark, b * RUTA, r.y, RUTA, r.h, b * r.w + 1, y + 1, r.w - 2, r.hh - 2); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(${VATTEN},${DJUP[d][0]})`; x.fillRect(0, y, c.width, r.hh); x.globalCompositeOperation = 'source-over';
    (rader[i] = rader[i] || [])[d] = y; y += r.hh;
  }
  return blad = { V, k, c, R, rader };
}
let moln = null, vag2 = null, ringen = null;
function smatt() {      // mörkret där det är tätt med fisk, plogen efter en rygg vid ytan, och en liten ring
  const C = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }; let x; [moln, x] = C(128, 128); let g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(8,26,30,.85)'); g.addColorStop(.5, 'rgba(8,26,30,.42)'); g.addColorStop(1, 'rgba(8,26,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  [vag2, x] = C(160, 96); for (const [farg, bort, tjock, a] of [['4,30,40', 5, 7, .30], ['236,250,255', 0, 5, .55], ['236,250,255', -.5, 2, .5]]) for (const s of [-1, 1]) for (let i = 0; i < 46; i++) { const p = i / 46, q = 2 + tjock * (.7 + 1.1 * p), X = 146 - p * 112, Y = 48 + s * (1.5 + 30 * p ** .74 - bort * min(1, p * 4) + sin(p * 17) * 1.1 * p); const g = x.createRadialGradient(X, Y, 0, X, Y, q); g.addColorStop(0, `rgba(${farg},${a * (1 - p) ** 1.5 * min(1, p * 7) * .5})`); g.addColorStop(1, `rgba(${farg},0)`); x.fillStyle = g; x.fillRect(X - q, Y - q, q * 2, q * 2); }
  [ringen, x] = C(64, 64); g = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [k, f] of [[0, '236,250,255,0'], [.40, '4,30,40,0'], [.60, '4,30,40,.30'], [.76, '236,250,255,.65'], [.86, '236,250,255,.25'], [1, '236,250,255,0']]) g.addColorStop(k, `rgba(${f})`); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
}
// det som är bestämt för varje fisk (åtta slumptal), och hur mycket den just nu viker undan för båten
const MINNE = 4096, eget = new Float32Array(MINNE * 8), vem = new Int32Array(MINNE).fill(-1), vik = new Float32Array(MINNE); let vemPass = -1, vikT = 0, pulsA = -1, puls0 = 0, puls1 = 0;
function egna(Q, i) { const j = i & MINNE - 1; if (vem[j] !== i) { vem[j] = i; vik[j] = 0; for (let k = 0; k < 8; k++) eget[j * 8 + k] = slump(i * 8 + k, Q.n + 40); } return j; }
function finns(Q, i, r6, r7) {      // stimmet går i pulser, och det är glest först och sist
  const g = i / Q.V.tat, p = g / 900, a = floor(p); if (a !== pulsA) { pulsA = a; puls0 = slump(a, Q.n + 7); puls1 = slump(a + 1, Q.n + 7) - puls0; } return r6 < .5 + .7 * (puls0 + puls1 * (p - a)) && r7 < min(1, .06 + g / 1500, .06 + (Q.stim - g) / 1500);
}
const djupet = r => r < .42 ? 0 : r < .78 ? 1 : 2, vagor = [], tre = [[], [], []];
function stimmet(ctx, t, b, Q, T, a) {
  // hur stor del av vägen syns?
  const V = Q.V, W = vag(Q.o), B = bredd(W, V), sk = b.skala, M = V.bred + 260, x0 = b.kam.x - b.W / 2 / sk - M, x1 = b.kam.x + b.W / 2 / sk + M, y0 = b.kam.y - b.CY / sk - M, y1 = b.kam.y + (b.H - b.CY) / sk + M; let i0 = -1, i1 = -1;
  for (let i = 0; i < W.n; i++) if (W.x[i] > x0 && W.x[i] < x1 && W.y[i] > y0 && W.y[i] < y1) { if (i0 < 0) i0 = i; i1 = i; } if (i0 < 0) return;
  const h = huvud(Q, T), seg = W.L / (W.n - 1), sa = max(0, i0 * seg - seg, h - Q.stim), sb = min(W.L, i1 * seg + seg, h); if (sb <= sa || !framme()) return; if (!moln) smatt(); if (vemPass !== Q.n) { vemPass = Q.n; vem.fill(-1); pulsA = -1; }
  const m = ctx.getTransform(), kd = m.a, A = bladet(V, kd / b.zoom), ks = kd / A.k, sek = (T - Q.t0) / 1000, dt = klamp(sek - vikT, 0, .1); vikT = sek; const mjuk = 1 - exp(-dt * 3.2);
  const bx0 = x0 + M - 90, bx1 = x1 - M + 90, by0 = y0 + M - 90, by1 = y1 - M + 90;
  ctx.save();
  // mörkret under stimmet: på håll ser man först att vattnet är mörkt av fisk
  for (let j = floor((h - sb) / 230); j <= (h - sa) / 230; j++) {
    const s = h - (j + slump(j, Q.n + 3)) * 230; if (s < 0 || s > W.L || j < 0) continue; const q = punkt(W, B, s), e = sstep(0, 500, s) * sstep(0, 600, W.L - s) * sstep(0, 1500, h - s) * sstep(0, 1500, s - h + Q.stim), o = (slump(j, Q.n + 4) - .5) * q.b, r = 190 + q.b * .75; ctx.globalAlpha = a * e * .34 * mix(.5, 1, slump(j, Q.n + 5)); ctx.drawImage(moln, q.x - q.ty * o - r, q.y + q.tx * o - r, r * 2, r * 2);
  }
  // båtarna de viker undan för: den egna, och de andras som är i närheten
  const batar = []; const lagg = (x, y, v) => { const [s, d, i] = narmast(W, x, y); if (abs(d) > V.bred + 500 || s < sa - 500 || s > sb + 500) return; const vr = v - atan2(W.ty[i], W.tx[i]); batar.push([s, d, 95 + 135 * abs(sin(vr)), 300 + 150 * abs(cos(vr))]); };
  lagg(b.bat.x, b.bat.y, b.bat.h); if (window.Online && window.Online.andra) for (const o of window.Online.andra.values()) if (batar.length < 5 && o.x > x0 && o.x < x1 && o.y > y0 && o.y < y1) lagg(o.x, o.y, o.h || 0);
  const N = floor(Q.stim * V.tat), f0 = max(0, ceil((h - sb - 90) * V.tat)), f1 = min(N - 1, floor((h - sa + 90) * V.tat)); for (const q of tre) q.length = 0; vagor.length = 0; const delar = V.fisk;
  for (let i = f0; i <= f1; i++) {
    const j = egna(Q, i), R = j * 8, r0 = eget[R], r1 = eget[R + 1], r2 = eget[R + 2], r3 = eget[R + 3], r4 = eget[R + 4], r5 = eget[R + 5], r6 = eget[R + 6], r7 = eget[R + 7]; if (!finns(Q, i, r6, r7)) continue;
    const w1 = .16 + .13 * r1, w2 = .22 + .2 * r4, f = r2 * TAU, f2 = r5 * TAU, s = h - (i + r0) / V.tat + 75 * sin(sek * w1 + f), e = sstep(10, 420, s) * sstep(10, 420, W.L - s); if (e <= .01) continue; const q = punkt(W, B, s), o = (r3 * 2 - 1) * .86 + .14 * sin(sek * w2 + f2); let d = o * q.b, mal = 0;
    for (const c of batar) { const du = (s - c[0]) / c[3], dv = d - c[1]; if (abs(du) < 1 && abs(dv) < 440) { const w = (1 - du * du) ** 2; mal += tanh(dv / 42) * c[2] * w * (1 - abs(dv) / 440); } }
    const fore = vik[j]; if (mal || fore) vik[j] = abs(mal) + abs(fore) < .2 ? 0 : fore + (mal - fore) * mjuk; d = klamp(d + vik[j], -q.b - 45, q.b + 45);
    const x = q.x - q.ty * d, y = q.y + q.tx * d; if (x < bx0 || x > bx1 || y < by0 || y > by1) continue;
    const du = V.fart + 75 * w1 * cos(sek * w1 + f), dd = .14 * q.b * w2 * cos(sek * w2 + f2) + o * q.db * V.fart + (dt ? (vik[j] - fore) / dt : 0), fr = max(30, du), sd = klamp(dd, -160, 160), l = 1 / sqrt((fr * fr + sd * sd) * (q.tx * q.tx + q.ty * q.ty)), co = (q.tx * fr - q.ty * sd) * l, si = (q.ty * fr + q.tx * sd) * l; let sort = 0, u = r6 * 7.13 % 1; while (sort < delar.length - 1 && u >= delar[sort][1]) u -= delar[sort++][1];
    const dj = djupet(r7 * 5.37 % 1); tre[dj].push(x, y, co, si, sort, lugnt ? i % BILDER : floor((sek * (delar[sort][0] === 'rocka' ? .55 : 1.25 + .5 * r4) * (1 + abs(vik[j] - fore) * .06) + r0) * BILDER) % BILDER, e, i);
  }
  const { c, R, rader } = A;
  for (let dj = 2; dj >= 0; dj--) for (let L = tre[dj], n = 0; n < L.length; n += 8) {
    const sort = L[n + 4], r = R[sort], co = L[n + 2] * ks, si = L[n + 3] * ks, w = r.w, hh = r.hh, X = m.a * L[n] + m.e, Y = m.d * L[n + 1] + m.f; ctx.globalAlpha = a * L[n + 6] * DJUP[dj][1]; ctx.setTransform(co, si, -si, co, X, Y); ctx.drawImage(c, L[n + 5] * w, rader[sort][dj], w, hh, -w / 2, -hh / 2, w, hh);
    if (dj === 0 && !lugnt && L[n + 7] % 5 === 0) { const i = L[n + 7], p = (sek * .11 + slump(i, 71)) % 1; if (p < .42) vagor.push(L[n], L[n + 1], L[n + 2], L[n + 3], delar[sort][2] * 1.5 / 160 * kd, sin(p / .42 * PI) * L[n + 6]); }
  }
  // de som går närmast ytan gör små plogar, och här och där blir det en ring efter en stjärt
  for (let n = 0; n < vagor.length; n += 6) { const l = vagor[n + 4], co = vagor[n + 2] * l, si = vagor[n + 3] * l; ctx.globalAlpha = a * .55 * vagor[n + 5]; ctx.setTransform(co, si, -si, co, m.a * vagor[n] + m.e, m.d * vagor[n + 1] + m.f); ctx.drawImage(vag2, -118, -48); }
  ctx.setTransform(m);
  if (!lugnt) for (let i = f0 - f0 % 7; i <= f1; i += 7) {
    const p = (sek / 6.5 + slump(i, 81)), nr = floor(p), l = (p - nr) * 6.5 / 1.7; if (l > 1) continue; const j = egna(Q, max(0, i)), R = j * 8, r7 = eget[R + 7]; if (!finns(Q, i, eget[R + 6], r7) || djupet(r7 * 5.37 % 1)) continue;
    const s0 = (nr - slump(i, 81)) * 6.5, s = V.fart * s0 - (i + eget[R]) / V.tat + 75 * sin(s0 * (.16 + .13 * eget[R + 1]) + eget[R + 2] * TAU), e = sstep(100, 500, s) * sstep(100, 500, W.L - s); if (e < .02) continue; const q = punkt(W, B, s), d = ((eget[R + 3] * 2 - 1) * .86 + .14 * sin(s0 * (.22 + .2 * eget[R + 4]) + eget[R + 5] * TAU)) * q.b, r = mix(16, 78, 1 - (1 - l) ** 1.7);
    ctx.globalAlpha = a * e * .6 * sstep(0, .15, l) * (1 - l) ** 1.5; ctx.drawImage(ringen, q.x - q.ty * d - r, q.y + q.tx * d - r, r * 2, r * 2);
  }
  ctx.restore();
}

// ---------------- björnarna ----------------
// När laxarna vandrar kommer björnarna ner till Laxfloden och ställer sig i vattenbrynet. De tittar efter fisk, sticker ner huvudet och får ibland upp en lax. Kommer en båt för nära går
// de in i skogen, och de kommer tillbaka när den har åkt. bjorn.webp (twist/rita_bjorn.py): åtta bilder när den går, nio när den tittar från höger till vänster, och sju när den tar en lax
const BJORNAR = [[2820, 20560, -.39, .125], [4713, 20943, -3.05, .154], [4227, 19687, -2.14, .24], [2985, 18822, -.03, .327], [3878, 16719, .55, .51], [5577, 16705, -2.92, .587], [5338, 13914, 3.03, .808], [3823, 13891, -.07, .827], [4525, 12687, 1.24, .894]]      // x, y, åt vilket håll vattnet är, och hur långt fram på vägen (twist/bjornplatser.js)
  .map(([x, y, h, s], nr) => ({ nr, x, y, h, s, r: h, u: 0, mal: 0, gang: 0, sist: -1, kom: 0 }));
const BJORN = 212, BW = 160, BH = 90, GANG = 165, SKRAMD = 640; let bjornbild = null, bjornredo = false;      // hur bred bilden är, hur långt de går upp ur skogen, och hur nära en båt får komma, i världsenheter
function bjornarna(ctx, t, b, Q, T, a) {
  if (!bjornbild) { bjornbild = new Image(); bjornbild.onload = () => bjornredo = true; bjornbild.onerror = () => setTimeout(() => { bjornbild = null; }, 5000); bjornbild.src = window.VARLD.bild('twist/bjorn.webp'); } if (!bjornredo || !window.KartNatur.klar) return; if (!moln) smatt();
  const fram = huvud(Q, T), sk = b.skala, x0 = b.kam.x - b.W / 2 / sk - 200, x1 = b.kam.x + b.W / 2 / sk + 200, y0 = b.kam.y - b.CY / sk - 200, y1 = b.kam.y + (b.H - b.CY) / sk + 200, LJ = window.KartNatur.LJ; ctx.save(); ctx.imageSmoothingQuality = 'high';
  for (const q of BJORNAR) {
    if (q.x < x0 || q.x > x1 || q.y < y0 || q.y > y1) continue; const s = q.s * Q.L, har = slump(q.nr * 13 + 5, Q.n) < .6 && fram > s + 300 + 900 * slump(q.nr, Q.n + 1) && fram - Q.stim < s - 500, mal = har && hypot(b.bat.x - q.x, b.bat.y - q.y) > SKRAMD + (q.mal ? 0 : 160) ? 1 : 0, dt = q.sist < 0 || t < q.sist || t - q.sist > 2 ? 99 : min(t - q.sist, .1); q.sist = t; q.mal = mal; let gar = false;
    if (dt > 1) { q.u = mal; q.r = q.h; q.kom = -99; }      // var den redan där när man kom står den där
    else if (lugnt) q.u = klamp(q.u + (mal ? dt : -dt) * .7, 0, 1);
    else if (mal !== q.u) {      // den vänder sig åt rätt håll och går dit
      const vill = mal ? q.h : q.h + PI, dv = atan2(sin(vill - q.r), cos(vill - q.r)), v = klamp(dv, -1.5 * dt, 1.5 * dt), fart = 62 * max(0, 1 - abs(dv) * 1.1); q.r += v; q.kom = t; gar = true; q.u = klamp(q.u + (mal ? 1 : -1) * fart * dt / GANG, 0, 1); q.gang = (q.gang + (fart * dt + abs(v) * 34) / 84) % 1;
    } else if (!mal) q.r = q.h;
    const syn = sstep(.06, .42, q.u); if (syn < .01) continue; const ut = (q.u - 1) * GANG - 34, x = q.x + cos(q.h) * ut, y = q.y + sin(q.h) * ut, c = cos(q.r), si = sin(q.r), tt = T / 1000 + slump(q.nr, 3) * 60, nr = floor(tt / 17), k = min(tt - nr * 17, t - q.kom) - 10, tar = slump(nr * 7 + q.nr, 9) < .55; let i0, i1, f = 0, plums = -1;      // var sjuttonde sekund försöker den ta en lax
    if (gar) { const g = q.gang * 8; i0 = floor(g) % 8; i1 = (i0 + 1) % 8; f = g % 1; }      // mellan två bilder tonas de ihop
    else if (lugnt || k < 0) { const g = lugnt ? 4 : klamp(4 + 3.9 * sin(tt * .42 + q.nr) * sstep(0, 1.6, k + 10) * sstep(0, 1.6, -k), 0, 7.99); i0 = 8 + floor(g); i1 = i0 + 1; f = g % 1; }
    else { const g = k < .7 ? k / .7 * 3 : k < 2 ? 3 : tar ? min(6, 3 + (k - 2) / .3) * sstep(7, 6.4, k) : max(0, 3 - (k - 2) / .25), n = min(5, floor(g)); i0 = 17 + n; i1 = i0 + 1; f = g - n; if (tar && k > 6.4 || !tar && g <= 0) { i0 = i1 = 12; f = 0; } if (k > .45 && k < 2.6) plums = (k - .45) / 2.15; }
    const hh = BJORN * BH / BW, bild = i => ctx.drawImage(bjornbild, i % 8 * BW, (i >> 3) * BH, BW, BH, -BJORN / 2, -hh / 2, BJORN, hh), ring = (fr, sida, r, al) => { ctx.globalAlpha = a * al; ctx.drawImage(ringen, x + c * fr - si * sida - r, y + si * fr + c * sida - r, r * 2, r * 2); };
    ctx.save(); ctx.globalAlpha = a * syn * .8 * min(1, .3 + LJ.styrka * .7); ctx.translate(x + LJ.skd[0] * 1.5, y + LJ.skd[1] * 1.5); ctx.rotate(q.r); ctx.drawImage(moln, -BJORN * .54, -hh * .5, BJORN * 1.04, hh); ctx.restore();
    if (!gar && !lugnt) for (let n = 0; n < 2; n++) { const l = (tt / 3.4 + n * .5) % 1; ring(50, n ? 36 : -36, mix(18, 58, l), .4 * sin(l * PI)); }      // vattnet rör sig runt framtassarna
    if (plums >= 0) for (const n of [0, .3]) { const l = (plums - n) / .7; if (l > 0 && l < 1) ring(80, 0, mix(14, 95, 1 - (1 - l) ** 1.8), .85 * (1 - l)); }
    ctx.translate(x, y); ctx.rotate(q.r); ctx.globalAlpha = a * syn; bild(i0); if (f > .02) { ctx.globalAlpha = a * syn * f; bild(i1); } ctx.rotate(-q.r); ctx.translate(-x, -y);
  }
  ctx.restore();
}
function under(ctx, t, b) {
  const a = klamp(2 - b.zoom, 0, 1); if (a <= 0 || !b.redo) return; const T = tidNu(); let Q = null, bast = 1e9; for (const q of nuPassen(T)) { const W = vag(q.o), i = narmast(W, b.kam.x, b.kam.y)[2], d = hypot(W.x[i] - b.kam.x, W.y[i] - b.kam.y); if (d < bast) { bast = d; Q = q; } } if (!Q) return;      // den som är närmast
  stimmet(ctx, t, b, Q, T, a); if (Q.o === 'laxfloden') bjornarna(ctx, t, b, Q, T, a);
}

// ---------------- fiskarna i 3D-vyn ----------------
// Vattnet i 3D-vyn är ogenomskinligt. Fiskarna ritas därför på ytan, precis där blicken ner till fisken går genom den, brutna av vattnet och skymda av himlens
// spegling ju flackare man ser. Då skyms de också rätt av båten och flötet. Modellerna är samma former som i twist/rita_fiskar.py, men med få hörn.
const SMAL = [[0, .003, .005], [.03, .021, .025], [.1, .043, .052], [.2, .056, .078], [.34, .064, .094], [.5, .06, .088], [.66, .046, .066], [.8, .028, .042], [.91, .016, .03], [1, .01, .03]];
const FORM3 = {      // form, färger (rygg, sida, huvud, fena), var huvudet slutar, längd i meter, stjärtens höjd
  rodlax: [SMAL, [.62, .10, .06], [.90, .20, .13], [.24, .33, .19], [.50, .13, .09], .2, .86, .115], lax: [SMAL, [.13, .19, .18], [.50, .57, .57], [.12, .17, .16], [.17, .22, .21], .2, .92, .12],
  gos: [SMAL, [.27, .25, .13], [.58, .50, .27], [.25, .23, .12], [.52, .42, .22], .2, .76, .105], silver: [SMAL.map(([a, b, c]) => [a, b * .95, c * 1.1]), [.20, .29, .29], [.66, .73, .73], [.20, .28, .28], [.36, .42, .41], .2, .44, .135],
  gadda: [[[0, .008, .006], [.05, .022, .016], [.14, .034, .028], [.28, .046, .049], [.55, .047, .052], [.75, .036, .042], [.88, .02, .028], [1, .01, .026]], [.18, .24, .10], [.46, .47, .26], [.18, .24, .10], [.44, .34, .18], .2, .86, .1],
  skedstor: [[[0, .018, .005], [.03, .032, .007], [.12, .036, .008], [.27, .026, .013], [.33, .044, .04], [.42, .062, .066], [.55, .06, .07], [.72, .04, .05], [.88, .02, .03], [1, .01, .028]], [.26, .29, .30], [.50, .53, .53], [.32, .34, .33], [.30, .32, .32], .3, 1.5, .15],
  rocka: [null, [.17, .20, .23], [.17, .20, .23], [.2, .23, .26], [.2, .2, .2], 0, 1.35, 0],
};
function modell(THREE, [prof, , , , , , , stj]) {
  const P = [], A = [], I = [], hornet = (x, y, z, s, upp, fena) => { P.push(x, y, z); A.push(s, upp, fena); return P.length / 3 - 1; }, L = .86;
  const nat = (rad, kol, f) => { const o = P.length / 3; for (let i = 0; i < rad; i++) for (let j = 0; j < kol; j++) hornet(...f(i / (rad - 1), j / (kol - 1))); for (let i = 0; i < rad - 1; i++) for (let j = 0; j < kol - 1; j++) { const a = o + i * kol + j; I.push(a, a + 1, a + kol, a + 1, a + kol + 1, a + kol); } };
  if (!prof) {      // örnrockan: ett tunt skrov med vingar, och en lång svans
    const ip = (t, B) => { const X = [0, .12, .28, .6, 1]; let k = 0; while (k < 3 && t > X[k + 1]) k++; return mix(B[k], B[k + 1], (t - X[k]) / (X[k + 1] - X[k])); };
    nat(29, 9, (u, k) => { const v = u * 2 - 1, t = abs(v), a = ip(t, [.33, .25, .17, .06, -.13]), b = ip(t, [-.22, -.2, -.15, -.125, -.155]); return [mix(a, b, k), .07 * (1 - t) ** 1.4 * sin(PI * k) + .003, v * .5, k, 1, t]; });
    nat(10, 2, (i, j) => [-.2 - .55 * i, .015, (j - .5) * .014 * (1.1 - i), 1, .4, 0]);
  } else {
    const ip = (s, k) => { let i = 0; while (i < prof.length - 2 && s > prof[i + 1][0]) i++; return mix(prof[i][k], prof[i + 1][k], (s - prof[i][0]) / (prof[i + 1][0] - prof[i][0])); };
    nat(15, 8, (s, q) => { const v = q * TAU; return [.5 - s * L, ip(s, 2) * sin(v), ip(s, 1) * cos(v), s, sin(v), 0]; });
    nat(4, 7, (t, k) => { const v = k * 2 - 1; return [.5 - L - .15 * t * (.62 + .38 * abs(v) ** 1.3), stj * v * (.22 + .78 * sstep(0, .75, t)), stj * v * .3 * t, 1 + t * .15, .4, 1]; });      // stjärten, lite vriden så att den syns uppifrån
    nat(3, 5, (t, k) => [.5 - L * (.42 + .2 * k + .05 * t), ip(.42 + .2 * k, 2) * .95 + stj * .6 * t * (1 - .55 * k), .02 * t, .42 + .2 * k, .7, 1]);
    for (const g of [1, -1]) nat(3, 4, (t, k) => [.5 - L * .235 - t * (.05 + .035 * k) - .045 * (k - .15) * (.35 + .65 * t), -.02 - .02 * t, g * (ip(.235, 1) * .85 + .075 * t * (1 - .45 * k * k)), .235, .5, 1]);
  }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(A), 3)); g.setIndex(I); return g;
}
const FISK_V = `attribute vec3 aA;attribute vec4 iA,iB;uniform vec3 uKam;uniform float uT;varying vec3 vA;varying vec4 vB;varying vec2 vP,vQ;
void main(){
 vec3 p=position;float s=.5-p.x;
 #ifdef ROCKA
 float t=abs(p.z)*2.;p.y+=sin(iB.y-1.5*t)*.20*pow(t,1.5);if(p.x<-.2)p.z+=.03*sin(iB.y-6.*s)*(s-.7);
 #else
 p.z+=.09*(.10-.28*s+1.18*s*s)*sin(iB.y-5.6*s);
 #endif
 vP=p.xz;p*=iB.x;float c=cos(iA.z),q=sin(iA.z);vec3 w=vec3(iA.x+p.x*c-p.z*q,p.y-iA.w,iA.y+p.x*q+p.z*c);w.y=min(w.y,-.01);
 // där blicken ner till punkten går genom ytan. Vattnet bryter ljuset, så allt ser grundare ut än det är. Krusningarna får det att dallra
 float h=.013+max(w.y,-1.2)*.005,e=max(uKam.y,.15),d=w.y*.62;vec2 o=uKam.xz+(w.xz-uKam.xz)*((e-h)/(e-d));
 o+=vec2(sin(uT*1.9+o.y*4.1+o.x*1.3),cos(uT*1.6+o.x*3.7))*(.008-.02*w.y);
 vec3 v=uKam-vec3(o.x,0.,o.y);float l=length(v),n=1.-v.y/l;vB=vec4(-w.y,iB.z*(1.-min(1.,.02+1.05*n*n*n*n*n))*smoothstep(12.5,8.5,distance(o,uKam.xz)),l,0.);vA=aA;vQ=o;
 gl_Position=projectionMatrix*viewMatrix*vec4(o.x,h,o.y,1.);
 if(modelMatrix[1][1]<0.)gl_Position=vec4(0.,0.,-2.,1.);      // syns inte i spegelbilden: där är man under ytan
}`;
const FISK_F = `uniform vec3 uRygg,uSida,uHuvud,uFena,uSolF,uHimF,uDjupF;uniform float uGrans,uT;varying vec3 vA;varying vec4 vB;varying vec2 vP,vQ;
float br(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x*37.);}
void main(){
 vec3 f=mix(uSida,uRygg,smoothstep(-.1,.75,vA.y));
 #ifdef ROCKA
 vec2 g=vP*17.,k=floor(g);float a=br(k);vec2 m=fract(g)-.5-(vec2(br(k+7.),br(k+13.))-.5)*.5;f=mix(f,vec3(.80,.84,.82),step(.35,a)*smoothstep(.21,.12,length(m))*smoothstep(.27,.2,vP.x));
 #else
 f=mix(uHuvud,f,smoothstep(uGrans-.025,uGrans+.025,vA.x+.02*vA.y));f*=.88+.24*br(floor(vec2(vA.x*70.,vA.y*9.)));f=mix(f,uFena,vA.z);
 #endif
 vec3 ljus=sqrt(uSolF*.40*(.30+.70*max(vA.y,0.))+uHimF*.62),c=f*ljus;
 float dj=1.-exp(-vB.x*1.1);c=mix(c,uDjupF*.75*ljus,dj*.85);
 float kr=sin(vQ.x*9.+uT*1.7+sin(vQ.y*6.))*sin(vQ.y*11.-uT*1.3+sin(vQ.x*5.));      // blänket på ytan går över dem
 gl_FragColor=vec4(c,vB.y*(1.-dj*.45)*(.90+.10*kr)*mix(1.,.8,vA.z));
}`;
function bygg3D(THREE, h) {
  const G = h.natur.G, djupF = h.vatten.material.uniforms.uDjupF || { value: new THREE.Color(.12, .25, .26) }, MAX = 160, V3 = c => ({ value: new THREE.Vector3(...c) }), delat = { uKam: G.uKam, uSolF: G.uSolF, uHimF: G.uHimF, uDjupF: djupF, uT: { value: 0 } }, modeller = {}, grupp = new THREE.Group(); h.scene.add(grupp);
  const hamta = sort => {
    if (modeller[sort]) return modeller[sort]; const F = FORM3[sort], g = modell(THREE, F), A = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); A.setUsage(35048); B.setUsage(35048);      // DYNAMIC_DRAW
    g.setAttribute('iA', A); g.setAttribute('iB', B); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ vertexShader: FISK_V, fragmentShader: FISK_F, transparent: true, depthWrite: true, side: THREE.DoubleSide, fog: false, defines: sort === 'rocka' ? { ROCKA: 1 } : {}, uniforms: { ...delat, uRygg: V3(F[1]), uSida: V3(F[2]), uHuvud: V3(F[3]), uFena: V3(F[4]), uGrans: { value: F[5] } } });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 1; grupp.add(o); return modeller[sort] = { o, g, A, B, F };
  };
  let styrka = 0, sist = 0, Q = null, a = 0;
  return { uppdatera(t, { p, stod }) {
    const dt = klamp(t - sist, 0, .1); sist = t; if (!stod || p < .02) { styrka = 0; grupp.visible = false; return; }
    const N = vandringVid(stod.x / h.U, stod.y / h.U); if (N) { if (!styrka) styrka = .001; Q = N; const W = vag(N.o), i = narmast(W, stod.x / h.U, stod.y / h.U)[2]; a = atan2(W.ty[i], W.tx[i]); } styrka = klamp(styrka + (N ? dt / 1.2 : -dt / 2.5), 0, 1); grupp.visible = styrka > 0 && !!Q; if (!grupp.visible) return;
    for (const s in modeller) modeller[s].g.instanceCount = 0; delat.uT.value = t; const T = (tidNu() - Q.t0) / 1000, antal = Q.V.bred > 500 ? 150 : round(klamp(Q.V.tat * 1800, 24, 96)), R = 7, ca = cos(a), sa = sin(a), fx = cos(stod.a), fy = sin(stod.a), mx = stod.x + fx * 5, my = stod.y + fy * 5, bb = -5 * cos(stod.a - a), bc = -5 * sin(stod.a - a);      // rutan de simmar i ligger framför båten, där man tittar. bb, bc = båten i den
    for (let i = 0; i < antal; i++) {
      const r = k => slump(i * 8 + k, Q.n + 900), r2 = r(2), fart = mix(.62, .92, r(1)) * (Q.V.bred > 500 ? 1.25 : 1), l0 = r(0) * 2 * R + (lugnt ? .3 : 1) * fart * T, varvet = floor(l0 / (2 * R)), b = l0 - varvet * 2 * R - R; let c = (slump(i * 97 + varvet, 5) * 2 - 1) * R * .96 + .35 * sin(T * .4 + r2 * TAU), vr = .35 * .4 * cos(T * .4 + r2 * TAU) / fart;
      // de går runt båten, som ligger på tvären eller längs med strömmen
      const vb = abs(sin(stod.a - a)), rad = 1.5 + 1.6 * vb, lang = 5.4 - 1.6 * vb, u = (b - bb) / lang, cv = c - bc; if (abs(u) < 1 && abs(cv) < 5.5) { const w = (1 - u * u) ** 2, s = tanh(cv / .5) * rad * (1 - abs(cv) / 5.5); c += s * w; vr += s * -4 * u * (1 - u * u) / lang; }
      const x = mx + ca * b - sa * c, z = my + sa * b + ca * c, e = sstep(R, R - 2, abs(b)) * styrka * sstep(.1, .6, p); if (e < .01 || (x - stod.x) * fx + (z - stod.y) * fy < -1.5) continue;      // de bakom ryggen räknas inte
      const land = window.__bat.strand(x / h.U, z / h.U); if (land < 15) continue; let k = 0, q = r(3); while (k < Q.V.fisk.length - 1 && q >= Q.V.fisk[k][1]) q -= Q.V.fisk[k++][1]; const M = hamta(Q.V.fisk[k][0]), n = M.g.instanceCount; if (n >= MAX) continue; M.g.instanceCount = n + 1;
      const L = M.F[6] * mix(.85, 1.15, r(4)) * (Q.V.fisk[k][2] > 145 && M.F[6] < 1.2 ? 1.5 : 1), dj = mix(.07, .75, r(5) ** 1.5) + L * .06; M.A.setXYZW(n, x, z, a + vr, dj); M.B.setXYZW(n, L, lugnt ? r2 * TAU : (T * TAU * (Q.V.fisk[k][0] === 'rocka' ? .5 : mix(1.1, 1.6, r(6))) + r2 * TAU) % TAU, e * sstep(0, 60, land), 0);
    }
    for (const s in modeller) { const M = modeller[s]; M.o.visible = M.g.instanceCount > 0; M.A.needsUpdate = M.B.needsUpdate = true; }
  } };
}
// ---------------- prova ----------------
function prova(o, del = .5) {
  kollad = -1; if (!o) { provar = null; return 'som vanligt'; } if (!VANDRINGAR[o]) return 'finns: ' + Object.keys(VANDRINGAR).join(', ');
  const V = VANDRINGAR[o], L = vag(o).L, tid = 480; provar = { n: 1000 + Object.keys(VANDRINGAR).indexOf(o), o, V, tid, L, stim: V.fart * tid - L, t0: tidNu() - del * tid * 1000 }; return `${o}, från (${VAGAR[o][0] * 10}, ${VAGAR[o][1] * 10})`;
}
function nu() {
  const T = tidNu(), kort = q => ({ omrade: q.o, omMinuter: +((q.t0 - T) / 6e4).toFixed(1), minuterKvar: +((q.t0 - T) / 6e4 + q.tid / 60).toFixed(1) }), sedan = []; for (let k = 0; k < 2; k++) for (let i = 1; i < 4; i++) sedan.push(kort(passet(floor(T / PASS - k / 2) + i, k)));
  return { nu: nuPassen(T).map(kort), sedan: sedan.sort((a, b) => a.omMinuter - b.omMinuter) };
}

window.TWIST = { vikt, plats, under, bygg3D, prova, nu, VANDRINGAR, VAGAR, HALVOR, passet, tidNu, vandringVid, PASS, VARV, BJORNAR };
})();
