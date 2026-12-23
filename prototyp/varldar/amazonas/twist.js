// ================= AMAZONAS EGET PÅHITT: DEN ÖVERSVÄMMADE SKOGEN OCH FRUKTTRÄDEN =================
// I Översvämmade skogen åker båten mellan träden: kronorna står över vattnet, ovanför båten, med mjuka skuggor. Runt båten tonar de bort så att man alltid ser den.
// Överallt i Amazonas lutar fruktträd ut över stranden. Några i taget har mogen frukt, som plumsar i vattnet då och då. Då kommer en fisk upp som en skugga och tar den,
// och där nappar de fiskar som äter frukt mycket oftare. Inget behöver förklaras: man ser det.
//   * Vilka träd som är mogna och när varje frukt faller räknas ur serverns klocka (dygn.js), så alla ser samma sak samtidigt. Inget sparas och inget skickas.
//   * Vikten är aldrig under 1, och de som äter frukt är sådana som är värda lite mer än de vanligaste, så det lönar sig alltid lite men behövs aldrig (twist/balans.mjs räknar).
//   * I Andersjön och Atlantkusten finns inga fruktträd: där växer ingen regnskog vid vattnet och ingen fisk äter frukt.
// Träden i skogen är kartans egna bilder (natur/karta-*.webp), ljussatta med samma sex ljus som på kartan (kartnatur.js), men här med vanlig JavaScript några rader i taget.
// Fruktträdet och grenarna är gjorda med twist/rita_vaxter.py, fisken med twist/rita_fiskar.py, och platserna är uträknade med twist/vagar.py. Testas av test/twist.js.
// Prova: TWIST.prova('frukt') gör alla träd mogna, TWIST.prova() slutar. TWIST.nu() berättar vilka träd som är mogna.
(() => {
const { PI, sin, cos, hypot, min, max, floor, ceil, round, abs, sqrt, exp, atan2 } = Math, TAU = PI * 2, U = .0255;
const klamp = (x, a, b) => max(a, min(b, x)), sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const slump = (n, k) => { let h = Math.imul(n ^ 0x2545f491, 374761393) + Math.imul(k + 1, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };      // samma slump för alla
const lugnt = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------------- fruktträden ----------------
// x, y (i tiotal världsenheter) och åt vilket håll det lutar ut över vattnet (twist/vagar.py)
const TRAD = {
  flodbyn: [1826, 1558, 0.11, 1366, 1750, -0.98, 2118, 1882, -3.07, 1714, 1970, -1.28, 1582, 1618, 1.59, 2042, 1586, 1.49, 1502, 1918, -0.05, 1922, 1946, -2.12],
  lillalagunen: [1370, 2642, -1.15, 1810, 2446, -2.76, 1142, 2294, 0.14, 1426, 2218, -1.53, 1558, 2466, 1.16, 1678, 2226, 0.38],
  svartafloden: [930, 254, 1.39, 1766, 254, 1.43, 1182, 982, -0.14, 1418, 574, -3.01, 1646, 1102, 1.91, 1286, 258, 1.81, 1366, 1238, -1.16, 1674, 758, 1.74, 1038, 1238, -0.81],
  nackrossjon: [2430, 2562, -2.62, 2350, 2170, -3.07, 2054, 2638, -0.85, 1962, 2214, 0.45, 2218, 2458, -1.7, 2254, 2670, -2.1, 2422, 2346, -1.66, 1986, 2438, -1.07],
  skogen: [2706, 710, -3.08, 2302, 1082, -1.75, 2150, 546, 1.12, 1974, 1030, -0.96, 2438, 494, 0.86, 2358, 802, 0.22, 1994, 730, 1.38, 2618, 918, -2.48, 2662, 514, 2.2],
  vitafloden: [106, 1858, 0.05, 534, 2494, -0.72, 710, 1918, 0.65, 418, 1602, 0.96, 890, 1590, 1.68, 810, 2302, -2.84, 1050, 1870, -2.1, 402, 1950, -2.09, 1158, 1570, 1.74, 646, 1614, 2.08, 634, 2126, 0.0, 266, 1746, 1.22],
  pirayasjon: [3094, 2442, 3.06, 2818, 2034, 2.21, 2798, 2658, -1.88, 2770, 2322, -0.68, 3046, 2166, 3.06, 3030, 2662, -1.63, 2578, 2198, 0.93, 2650, 2526, 1.91, 2874, 2478, -0.74],
  forsarna: [518, 1002, 0.05, 526, 1310, 0.74, 806, 1054, 2.87, 826, 1306, -2.68, 406, 1154, -0.59, 622, 1146, -0.8],
  flodmotet: [3182, 1414, 1.93, 3246, 278, 2.78, 3218, 870, -2.97, 2534, 1562, 0.87, 2886, 1666, -2.33, 2726, 1274, 0.56, 2926, 1030, 0.49, 2962, 446, 0.88, 2982, 734, -0.63, 3158, 1134, -2.72],
  deltat: [3790, 1814, 0.7, 3782, 1182, -0.1, 3446, 1694, -2.9, 3538, 2042, -0.6, 3486, 1054, 0.22, 3726, 866, 0.67, 3766, 1494, -0.41, 3470, 1358, 1.72, 3270, 1582, -0.53, 3578, 1214, -2.23],
};
// de som äter frukt och frön som faller i vattnet, och hur många gånger oftare de nappar under ett moget träd
const FRUKTATARE = { am_tambaqui: 3.5, am_rodbukpacu: 3.5, am_silverpacu: 1.3, am_rodpacu: 1.8, am_silverdollar: 1.7, am_prickdollar: 1.2, am_matrinxa: 2.4, am_jatuarana: 1.8, am_kolbuk: 1.2, am_leporin: 2.4, am_bandleporin: 1.6, am_fyrband: 1.2, am_rodstjart: 3, am_sagmal: 3, am_stenmal: 3.5, am_jattetagg: 2, am_skogsmal: 2.2, am_oscar: 2.2, am_severum: 1.7, am_flaggciklid: 1.7, am_uaru: 3.5, am_xingupacu: 5, am_ornpacu: 3, am_smorpiraya: 3.5, am_strimpiraya: 1.5 };
const NARA = 540, NAPP = 1.12, UT = 330;      // så nära stället där frukten faller ska båten ligga, hur mycket snabbare det nappar där, och hur långt ut från stammen frukten faller
const BYTE = 4 * 6e4, MOGEN = 3;      // var fjärde minut mognar ett nytt träd i varje område, och det har frukt i tre sådana pass

// Serverns tid i millisekunder. DYGN ger bara hur mycket klockan är på dygnet, så dagen räknas ur telefonens egen klocka. Skillnaden får bara ändras i hela steg, annars hoppar frukten
let skillnad = 0;
function tidNu() {
  const D = window.DYGN, nu = Date.now(); if (!D || D.prova !== null) return nu + skillnad;
  const varv = D.MINUTER * 6e4, m = D.minuterTill(D.tid, D.SOLUPP) * 6e4, s = round((nu - m) / varv) * varv + m - nu; if (abs(s - skillnad) > 400) skillnad = s; return nu + skillnad;
}
let trad = null, provar = '';
function traden() {      // alla träd: plats, var frukten faller, och i vilken tur de mognar
  if (trad) return trad; trad = []; Object.entries(TRAD).forEach(([o, L], k) => { const n = L.length / 3, tur = Array.from({ length: n }, (_, i) => [slump(k * 50 + i, 3), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]); for (let i = 0; i < n; i++) { const x = L[i * 3] * 10, y = L[i * 3 + 1] * 10, v = L[i * 3 + 2]; trad.push({ nr: trad.length, o, x, y, v, fx: x + cos(v) * UT, fy: y + sin(v) * UT, n, tur: tur.indexOf(i), fas: slump(k, 9) * BYTE }); } }); return trad;
}
function mognad(q, T) {      // 0 = ingen frukt, 1 = full av mogen frukt
  if (provar === 'frukt') return 1; const j = (T + q.fas) / BYTE, l = (((j - q.tur) % q.n) + q.n) % q.n; return l >= min(MOGEN, q.n) ? 0 : sstep(0, .18, l) * sstep(0, .12, min(MOGEN, q.n) - l);
}
let kollad = -1, kollX = 0, kollY = 0, narmaste = null;
function fruktVid(x, y) {      // det mogna trädet som båten ligger under, eller null
  const T = tidNu(); if (abs(T - kollad) < 250 && abs(x - kollX) + abs(y - kollY) < 20) return narmaste; kollad = T; kollX = x; kollY = y; narmaste = null; let bast = NARA;
  for (const q of traden()) { const d = hypot(q.fx - x, q.fy - y); if (d < bast && mognad(q, T) > .5) { bast = d; narmaste = q; } } return narmaste;
}
function vikt(om, pl) { const B = window.__bat; let o = pl && pl.frukt; if (!o && B && B.bat) { const q = fruktVid(B.bat.x, B.bat.y); o = q && q.o; } return o ? id => FRUKTATARE[id] || 1 : () => 1; }      // gäller om trädet var moget när man kastade, eller när det nappar
const plats = (p, x, y) => { const q = fruktVid(x, y); return q ? { ...p, napp: (p.napp || 1) * NAPP, frukt: q.o } : p; };

// ---------------- frukten som faller ----------------
// Varje träd har rutor på TAKT sekunder. I de flesta faller en frukt. Den flyter en stund, och så kommer en fisk och tar den
const TAKT = 3.7, FALL = .55;
function frukten(q, k, T) {      // frukt nummer k från trädet: { t = sekunder sedan den släppte, x, y, liv = när den tas, tas } eller null
  const n = q.nr * 7919 + k * 31; if (slump(n, 1) > .78) return null; const t0 = (k + slump(n, 2) * .8) * TAKT, t = T / 1000 - q.nr * .77 - t0, liv = mix(4.5, 12, slump(n, 3) ** 1.4), tas = slump(n, 4) < .8; if (t < 0 || t > liv + 2.4) return null;
  const v = q.v + (slump(n, 5) - .5) * 1.5, r = mix(190, 300, slump(n, 6)), x0 = q.x + cos(q.v) * 145 + cos(v) * r, y0 = q.y + sin(q.v) * 145 + sin(v) * r, f = max(0, t - FALL), d = 8 * f, a = q.v + (slump(n, 7) - .5) * 1.4;      // den driver sakta ut från stranden
  return { n, t, liv, tas, x: x0 + cos(a) * d, y: y0 + sin(a) * d, a: slump(n, 8) * TAU, f };
}
const rutor = (T, q) => { const k = floor((T / 1000 - q.nr * .77) / TAKT); return [k - 4, k]; };

// ---------------- ljuset på bladen ----------------
// Samma räkning som på kartan (VAXT_F i kartnatur.js): solen från fyra sidor, rakt uppifrån och himlen, och sist dygnets färger. Några rader i taget, så att det aldrig märks
const TON = [.98, .90, .98], yta = (w, h, las) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: !!las })]; };
let arbetsyta = null;
function lasin(s, n) {      // hämtar bildens lager, vridna som trädet ska stå: färg, ljus och täckning
  if (!arbetsyta || arbetsyta[0].width < n) arbetsyta = yta(n, n, true); const x = arbetsyta[1], ut = [];
  for (const [im, sx, sy, m] of s.lager) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, n, n); x.translate(n / 2, n / 2); x.rotate(s.vrid); x.imageSmoothingQuality = 'high'; x.drawImage(im, sx, sy, m, m, -n / 2, -n / 2, n, n); ut.push(x.getImageData(0, 0, n, n).data); } return ut;
}
let ljusNr = 0, ljusFore = null; const kurva = new Uint8ClampedArray(1025);
function ljuset() {      // har solen flyttat sig så mycket att träden behöver målas om?
  const L = window.KartNatur && window.KartNatur.LJ, D = window.DYGN; if (!L || !D) return null; const nu = [...L.sol, ...L.solF, ...L.himF, L.hog, D.morker, ...D.ton, ...D.lyft];
  if (!ljusFore || nu.some((v, i) => abs(v - ljusFore[i]) > (i < 2 ? .055 : .03))) { ljusFore = nu; ljusNr++; const nt = D.morker, g = .76 + .10 * nt; for (let i = 0; i <= 1024; i++) { const c = min(1, i / 1024 * 1.5 * (1 + .42 * nt)) ** g; kurva[i] = (c * .74 + c * c * (3 - 2 * c) * .26) * .965 * 255; } } return L;
}
function* mala(s, nyckel) {      // målar en bild med ljuset som det är nu, åtta rader i taget
  const n = s.n, L = window.KartNatur.LJ, D = window.DYGN; if (!s.data) { s.data = lasin(s, n); yield; } const [F, A, B, K] = s.data, [cv, x] = yta(n, n), im = x.createImageData(n, n), P = im.data, c = cos(s.vrid), q = sin(s.vrid), sx = L.sol[0] * c + L.sol[1] * q, sy = -L.sol[0] * q + L.sol[1] * c;
  let v = [max(-sx, 0) ** 2, max(sx, 0) ** 2, max(sy, 0) ** 2, max(-sy, 0) ** 2]; const sum = max(v[0] + v[1] + v[2] + v[3], .001), W = 1.69 / 65025; v = v.map(a => a / sum * (1 - L.hog) * W); const [vH, vV, vF, vB] = v, vU = L.hog * W, vA = 1.25 * W, [S0, S1, S2] = L.solF, [H0, H1, H2] = L.himF, nt = D.morker, gra = max(0, .40 * nt - .24), mer = min(0, .40 * nt - .24), T = D.ton, Y = D.lyft, ta = s.tack;
  for (let y = 0; y < n; y++) {
    for (let i = y * n * 4, e = i + n * 4; i < e; i += 4) {
      const a = K[i + ta]; if (a < 56) continue; const h = K[i + 1] / 255, in1 = .607 + .393 * h, sol = (A[i] * A[i] * vH + A[i + 1] * A[i + 1] * vV + A[i + 2] * A[i + 2] * vF + B[i] * B[i] * vB + B[i + 1] * B[i + 1] * vU) * (.55 + .75 * in1), him = B[i + 2] * B[i + 2] * vA * in1;
      const r = F[i] / 255 * s.ton[0] * 1.22 * sqrt(S0 * sol + H0 * him), g = F[i + 1] / 255 * s.ton[1] * 1.22 * sqrt(S1 * sol + H1 * him), b = F[i + 2] / 255 * s.ton[2] * 1.22 * sqrt(S2 * sol + H2 * him), l = r * .3 + g * .59 + b * .11, k = gra + mer;
      P[i] = kurva[klamp(((r + (l - r) * k) * T[0] + Y[0]) * 682.7, 0, 1024) | 0]; P[i + 1] = kurva[klamp(((g + (l - g) * k) * T[1] + Y[1]) * 682.7, 0, 1024) | 0]; P[i + 2] = kurva[klamp(((b + (l - b) * k) * T[2] + Y[2]) * 682.7, 0, 1024) | 0]; const f = min(1, (a - 56) / 117); P[i + 3] = f * f * (3 - 2 * f) * 255;
    }
    if ((y & 7) === 7) yield;
  }
  x.putImageData(im, 0, 0); if (!s.skugga && s.skuggas) { const m = ceil(n / 3) + 12, [sc, q] = yta(m, m); q.filter = 'blur(2px)'; q.drawImage(cv, 6, 6, m - 12, m - 12); q.filter = 'none'; q.globalCompositeOperation = 'source-in'; q.fillStyle = '#041a1a'; q.fillRect(0, 0, m, m); s.skugga = sc; s.skuggK = m / (m - 12); }
  s.cv = cv; s.nyckel = nyckel;
}
let ko = null; const bilder = [];
const nuT = () => performance.now();
function maler(ms) {      // håller alla bilder målade i rätt ljus. ms = så lång tid det får ta i den här bilden
  if (!ljuset()) return; const t0 = nuT(); for (let v = 0; v < 400; v++) { if (!ko) { const s = bilder.find(s => s.nyckel !== ljusNr && !s.cv && s.vill) || bilder.find(s => s.nyckel !== ljusNr && s.vill); if (!s) return; ko = mala(s, ljusNr); } if (ko.next().done) ko = null; if (nuT() - t0 >= ms || ms < .3 && v >= 1) return; }
}

// ---------------- kronorna i skogen ----------------
// [sort, storlek, vridning, höjd i meter]: några utvalda ur kartans träd. Höga träd ritas sist och lutar mest utåt, precis som de på land
const SORTER = [['regn1', .86, .4, 13], ['regn1', .78, 3.6, 12], ['regn2', .84, 1.9, 12], ['regn2', .76, 5.2, 11], ['regn3', 1.05, 2.6, 9], ['regn3', .95, 4.4, 8.4], ['regn3', 1.12, .9, 9.6], ['kapok1', .66, 1.2, 15], ['acai1', 1, .7, 11], ['acai1', .9, 2.8, 10], ['buriti1', 1.05, 1.6, 11], ['ipe1', .72, 3.1, 11.5]];
const VAL = [0, 0, 1, 1, 2, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11];      // hur vanliga de är
let kronor = null, kronK = 0;
const upplosning = b => b.skala / b.zoom * (window.devicePixelRatio > 0 ? min(3, window.devicePixelRatio) : 1);      // skärmens punkter per världsenhet utan inzoomning
function gorKronor(b) {
  const A = window.VARLD.data.naturatlas.karta, I = window.KartNatur.bilder.slice(0, 4), k = upplosning(b), S = I[0].naturalWidth; if (kronor && abs(k / kronK - 1) < .15) return; kronK = k; if (kronor) for (const s of kronor) bilder.splice(bilder.indexOf(s), 1);
  kronor = SORTER.map(([sort, sk, vrid, h]) => { const [u, v, m, sida, , kron] = A[sort], stor = sida * sk / U; return { lager: I.map(im => [im, u * S, v * S, m * S]), tack: 0, ton: TON, vrid, h, stor, r: kron * sk / U, n: klamp(ceil(stor * k), 48, 300), skuggas: true, vill: true, nyckel: -1 }; }); bilder.push(...kronor); ko = null;
}
const G = 285, celler = new Map();
function krona(i, j) {      // står det ett träd i vattnet i den här rutan? Räknas ut en gång. { x, y, s = vilken krona, sk, fas }
  const k = i * 4096 + j; let q = celler.get(k); if (q !== undefined) return q; q = null; const n = i * 7919 + j * 104729, x = (i + .1 + .8 * slump(n, 11)) * G, y = (j + .1 + .8 * slump(n, 12)) * G, B = window.__bat;
  // dungar med öppna rännor emellan, och öppet längs stränderna där guldplatserna och kustområdena ligger
  const d = B.strand(x, y); if (d > 130 && window.omradeVid(x, y).id === 'skogen') { const X = window.Vaxter, dunge = X.brus(x / 1050 + 3.3, y / 1050 + 8.1) * .68 + X.brus(x / 420 + 1.7, y / 420) * .32; if (dunge > mix(.57, .44, sstep(130, 330, d)) && !traden().some(t => hypot(t.fx - x, t.fy - y) < 560)) { const s = VAL[floor(slump(n, 13) * VAL.length)]; q = { x, y, s, sk: mix(.82, 1.12, slump(n, 14)), fas: slump(n, 15) * TAU, h: SORTER[s][3] }; } }
  celler.set(k, q); return q;
}
const synlig = [], nara = b => klamp(2 - b.zoom, 0, 1);
const ruta = (b, m) => [b.kam.x - b.W / 2 / b.skala - m, b.kam.y - b.CY / b.skala - m, b.kam.x + b.W / 2 / b.skala + m, b.kam.y + (b.H - b.CY) / b.skala + m];
const SKOG = [18300, 4300, 27800, 12200];      // där Översvämmade skogen ligger på kartan
function samla(b) {      // kronorna som syns, lägst först
  synlig.length = 0; const [x0, y0, x1, y1] = ruta(b, 330); if (x1 < SKOG[0] || x0 > SKOG[2] || y1 < SKOG[1] || y0 > SKOG[3]) return; for (let j = floor(y0 / G); j <= y1 / G; j++) for (let i = floor(x0 / G); i <= x1 / G; i++) { const q = krona(i, j); if (q) synlig.push(q); } synlig.sort((p, q) => p.h - q.h);
}
const hojd = (b, x, y, h) => { const k = 1 / (1 - h / 520); return [b.kam.x + (x - b.kam.x) * k, b.kam.y + (y - b.kam.y) * k, k]; };      // högre upp är närmare kameran, och hamnar längre ut från mitten (KAMH i kartnatur.js)

// ---------------- fruktträdet och frukten på kartan ----------------
let bild = null, pacu = null, smatt = null; const synTrad = [];
const framme = im => !!im && im.complete && im.naturalWidth > 0;
function hamta() {      // trädet behövs för att något ska ritas, fisken under det kommer när den kommer. Går det inte att hämta en bild blir det ett nytt försök om en stund
  if (!bild) { bild = new Image(); bild.onerror = () => setTimeout(() => { bild = null; }, 5000); bild.src = window.VARLD.bild('twist/frukttrad.webp'); }
  if (!pacu) { pacu = new Image(); pacu.onerror = () => setTimeout(() => { pacu = null; }, 5000); pacu.src = window.VARLD.bild('twist/pacu.webp'); }
  return framme(bild);
}
const STOR = 12.8 / U, UTE = 3.7 / U, TH = 6.4;      // bildens sida i världsenheter, hur långt kronans mitt är från stammen, och hur högt upp den är
function malningar(q, b) {      // trädets egna två bilder, bladen och frukten, vridna åt dess håll
  if (q.blad) return; const n = klamp(ceil(STOR * upplosning(b)), 64, 320), R = bild.naturalWidth / 4, gor = (rad, tack, ton) => { const s = { lager: [[bild, 0, rad * R, R], [bild, R, rad * R, R], [bild, 2 * R, rad * R, R], [bild, 3 * R, 0, R]], tack, ton, vrid: q.v, n, skuggas: !rad, vill: true, nyckel: -1 }; bilder.push(s); return s; };
  q.blad = gor(0, 0, [1.02, .98, .92]); q.frukt = gor(1, 2, [1.12, 1.02, .9]);
}
function rensa(q) { for (const s of [q.blad, q.frukt]) { const i = bilder.indexOf(s); if (i >= 0) bilder.splice(i, 1); } q.blad = q.frukt = null; ko = null; }
function saker() {      // små bilder: frukten, ringen, mörkret under kronorna och skenet kring en eldfluga, och hålet i löven runt båten
  let x; const o = {}; [o.frukt, x] = yta(48, 48); let g = x.createRadialGradient(24, 26, 8, 24, 24, 23); g.addColorStop(0, 'rgba(5,30,30,.5)'); g.addColorStop(1, 'rgba(5,30,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 48, 48); g = x.createRadialGradient(20, 18, 1, 24, 24, 14); g.addColorStop(0, '#ffd27a'); g.addColorStop(.35, '#fb8a22'); g.addColorStop(.8, '#d8430c'); g.addColorStop(1, '#8e2606'); x.fillStyle = g; x.beginPath(); x.arc(24, 24, 13.5, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(19.5, 18, 3.2, 2.2, -.7, 0, TAU); x.fill();
  [o.ring, x] = yta(96, 96); g = x.createRadialGradient(48, 48, 0, 48, 48, 48); for (const [k, f] of [[0, '236,250,248,0'], [.38, '6,40,38,0'], [.52, '236,250,248,.30'], [.60, '6,40,38,.22'], [.74, '6,40,38,.10'], [.85, '238,251,250,.85'], [.93, '238,251,250,.3'], [1, '238,251,250,0']]) g.addColorStop(k, `rgba(${f})`); x.fillStyle = g; x.fillRect(0, 0, 96, 96);
  [o.mork, x] = yta(96, 96); g = x.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, 'rgba(2,22,16,.8)'); g.addColorStop(.55, 'rgba(2,22,16,.42)'); g.addColorStop(1, 'rgba(2,22,16,0)'); x.fillStyle = g; x.fillRect(0, 0, 96, 96);
  [o.hal, x] = yta(64, 64); g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.5, 'rgba(0,0,0,.94)'); g.addColorStop(.75, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  [o.glod, x] = yta(32, 32); g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,190,1)'); g.addColorStop(.18, 'rgba(225,250,120,.8)'); g.addColorStop(.5, 'rgba(170,220,60,.2)'); g.addColorStop(1, 'rgba(150,210,50,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return smatt = o;
}
const ring = (ctx, x, y, r, a) => { if (a < .01) return; ctx.globalAlpha = a; ctx.drawImage(smatt.ring, x - r, y - r, r * 2, r * 2); };
let nasta = 0;
function under(ctx, t, b) {      // det som är i och på vattnet, före nattens hinna
  const a = nara(b); if (a <= 0 || !b.redo || !window.KartNatur.klar) return; const T = tidNu(); if (!smatt) saker(); samla(b);
  if (synlig.length) gorKronor(b);
  ctx.save(); for (const q of synlig) { const r = SORTER[q.s][0] === 'acai1' ? 210 : 330; ctx.globalAlpha = a * .30; ctx.drawImage(smatt.mork, q.x - r, q.y - r, r * 2, r * 2); }      // det är mörkt under träden
  const [x0, y0, x1, y1] = ruta(b, 420); synTrad.length = 0; for (const q of traden()) { const syns = q.x > x0 && q.x < x1 && q.y > y0 && q.y < y1; if (syns) synTrad.push(q); else if (q.blad && (q.x < x0 - 3000 || q.x > x1 + 3000 || q.y < y0 - 3000 || q.y > y1 + 3000)) rensa(q); }
  if (synTrad.length && hamta()) for (const q of synTrad) {
    malningar(q, b); const m = q.m = mognad(q, T); if (m < .3) continue; const [k0, k1] = rutor(T, q);
    for (let k = k0; k <= k1; k++) {
      const f = frukten(q, k, T); if (!f) continue; const till = f.t - f.liv;      // hur långt det är kvar tills fisken kommer
      if (f.tas && till > -2.6 && framme(pacu)) {      // skuggan stiger upp, tar frukten, vänder och går ner igen
        const s = till / 2.6, fram = till < 0 ? -(1 - (1 + s) ** 1.8) * 250 : min(1, till / 2.2) * 190, v = f.a + (till < 0 ? s * .5 : (1 - exp(-till * 1.6)) * 1.3), syn = till < 0 ? sstep(-2.6, -.4, till) : 1 - sstep(.1, 2, till), l = 150 + 60 * slump(f.n, 9), w = l * 1.12, h = w * 51 / 128, X = f.x + cos(f.a) * (fram - 60 * (till < 0 ? 1 : 1)), Y = f.y + sin(f.a) * (fram - 60) + (till > 0 ? sin(v - f.a) * fram * .5 : 0), bi = lugnt ? 0 : floor(t * 15 + f.n) % 12;
        ctx.save(); ctx.globalAlpha = a * .78 * syn; ctx.translate(X, Y); ctx.rotate(v); ctx.drawImage(pacu, (bi + 12) % 12 * 128, 0, 128, 51, -w / 2, -h / 2, w, h); ctx.restore();
        if (till > 0) { ring(ctx, f.x, f.y, mix(20, 125, 1 - (1 - min(1, till / 1.5)) ** 2), a * .8 * max(0, 1 - till / 1.5)); ring(ctx, f.x, f.y, mix(8, 70, min(1, till / 1.1)), a * .6 * max(0, 1 - till / 1.1)); }
      }
      if (f.f > 0 && f.f < 1.7) { ring(ctx, f.x, f.y, mix(12, 105, 1 - (1 - f.f / 1.7) ** 2), a * .7 * (1 - f.f / 1.7)); if (f.f > .22) ring(ctx, f.x, f.y, mix(8, 62, (f.f - .22) / 1.48), a * .6 * (1 - f.f / 1.7)); }
      if (f.f > 0 && till < (f.tas ? 0 : 2.4)) { const g = 1 + .05 * sin(t * 2.4 + f.n), dopp = f.f < .5 ? .45 + 1.1 * f.f : 1, r = 25 * g * dopp; ctx.globalAlpha = a * (f.tas ? 1 : 1 - sstep(0, 2.4, till)); ctx.drawImage(smatt.frukt, f.x - r, f.y - r, r * 2, r * 2); }
    }
  }
  ctx.restore(); if (synlig.length || synTrad.length) maler(synlig.some(q => kronor[q.s].cv === undefined) || synTrad.some(q => q.blad && !q.blad.cv) ? 1.6 : .25);
}
function eldflugor(ctx, t, a) {      // de blinkar kring kronorna på natten
  const n = window.DYGN ? sstep(.45, .9, window.DYGN.morker) : 0; if (n <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const q of synlig) { const s = floor(q.fas * 1000); if (s % 3) continue; for (let k = 0; k < 2; k++) { const f = slump(s, k + 20) * TAU, tt = lugnt ? 0 : t, x = q.x + cos(tt * .13 + f) * 170 + sin(tt * .31 + f * 3) * 60, y = q.y + sin(tt * .11 + f * 2) * 170 + cos(tt * .27 + f) * 60, g = max(0, sin(t * (.7 + .4 * slump(s, k + 30)) + f * 5)) ** 2; if (g < .03) continue; ctx.globalAlpha = a * n * g * .9; ctx.drawImage(smatt.glod, x - 34, y - 34, 68, 68); } }
  ctx.restore();
}
const synFor = (b, x, y, r) => { const d = hypot(x - b.bat.x, y - b.bat.y) - r; return mix(.10, 1, sstep(10, 370, d)); };      // hur mycket en krona syns: nästan inget alls när båten är under den
let glugg = null;
function over(ctx, t, b) {
  const a = nara(b); if (a <= 0 || !b.redo || !smatt || !synlig.length && !synTrad.length) return; const L = window.KartNatur.LJ, T = tidNu(), st = .34 * a * min(1, L.styrka), vind = lugnt ? 0 : 1, bo = window.Boss && window.Boss.nu ? .35 : 1; ctx.save();
  // skuggorna först, på vattnet och på båten
  const skugga = (s, x, y, w, h, f) => { if (!s.skugga || st < .02) return; const q = w * s.skuggK; ctx.globalAlpha = st * f; ctx.drawImage(s.skugga, x + L.skd[0] * h * .75 - q / 2, y + L.skd[1] * h * .75 - q / 2, q, q); };
  for (const q of synTrad) if (q.blad && q.blad.cv) skugga(q.blad, q.x + cos(q.v) * UTE, q.y + sin(q.v) * UTE, STOR, TH, 1); for (const q of synlig) { const s = kronor[q.s]; q.a = synFor(b, q.x, q.y, s.r * q.sk) * bo; skugga(s, q.x, q.y, s.stor * q.sk, q.h, .35 + .65 * q.a); }
  for (const q of synTrad) {
    const s = q.blad; if (!s || !s.cv) continue; const cx = q.x + cos(q.v) * UTE, cy = q.y + sin(q.v) * UTE, [X, Y, k] = hojd(b, cx + vind * sin(t * .9 + q.nr) * 2.5, cy + vind * sin(t * .7 + q.nr * 2) * 2.5, TH), w = STOR * k, dx = b.bat.x - X, dy = b.bat.y - Y; 
    if (hypot(dx, dy) < w / 2 + 260) {      // båten är under kanten av trädet: då blir löven genomskinliga just runt båten
      const n = s.n; if (!glugg || glugg[0].width !== n) glugg = yta(n, n); const B = glugg[1]; B.setTransform(1, 0, 0, 1, 0, 0); B.globalCompositeOperation = 'source-over'; B.globalAlpha = 1; B.clearRect(0, 0, n, n); B.drawImage(s.cv, 0, 0); if (q.m > 0 && q.frukt.cv) { B.globalAlpha = q.m; B.drawImage(q.frukt.cv, 0, 0); }
      B.globalAlpha = .93; B.globalCompositeOperation = 'destination-out'; B.translate((dx / w + .5) * n, (dy / w + .5) * n); B.rotate(b.bat.h); B.scale(n / w, n / w); B.drawImage(smatt.hal, -260, -170, 520, 340); ctx.globalAlpha = a; ctx.drawImage(glugg[0], X - w / 2, Y - w / 2, w, w);
    } else { ctx.globalAlpha = a; ctx.drawImage(s.cv, X - w / 2, Y - w / 2, w, w); if (q.m > 0 && q.frukt.cv) { ctx.globalAlpha = a * q.m; ctx.drawImage(q.frukt.cv, X - w / 2, Y - w / 2, w, w); } }
    if (q.m >= .3) { const [k0, k1] = rutor(T, q); for (let i = k1 - 1; i <= k1; i++) { const p = frukten(q, i, T); if (!p || p.f > 0) continue; const g = p.t / FALL, h = 5 * (1 - g * g), [x, y, z] = hojd(b, p.x, p.y, h), r = 25 * z * mix(1.25, 1, g); ctx.globalAlpha = a; ctx.drawImage(smatt.frukt, x - r, y - r, r * 2, r * 2); } }
  }
  for (const q of synlig) { const s = kronor[q.s]; if (!s.cv) continue; const [X, Y, k] = hojd(b, q.x + vind * sin(t * .9 + q.x * .004 + q.fas) * 3.2, q.y + vind * sin(t * .7 + q.y * .005) * 3.2, q.h), w = s.stor * q.sk * k; ctx.globalAlpha = a * q.a; ctx.drawImage(s.cv, X - w / 2, Y - w / 2, w, w); }
  ctx.restore(); if (synlig.length) eldflugor(ctx, t, a);
}

// ---------------- 3D-vyn ----------------
// Kronorna från kartan blir riktiga träd som står i vattnet (natur.js frågar trad3D), grenar hänger ner över båten, och under ett moget träd plumsar frukten i vid flötet
function trad3D(cx, cy, rad, lagg) {
  for (let j = floor((cy - rad) / U / G); j <= (cy + rad) / U / G; j++) for (let i = floor((cx - rad) / U / G); i <= (cx + rad) / U / G; i++) { const q = krona(i, j); if (!q || hypot(q.x * U - cx, q.y * U - cy) > rad) continue; const v = .9 + .2 * slump(i, j); lagg(SORTER[q.s][0], q.x * U, q.y * U, -.35, SORTER[q.s][1] * q.sk, .25, v * TON[0], v * TON[1], v * TON[2]); }
}
const GREN_V = `uniform vec3 uKam;uniform float uT,uFas;varying vec2 vUv;varying vec2 vD;uniform vec4 uRuta;
void main(){vUv=uRuta.xy+uv*uRuta.zw;vec3 p=position;float n=1.-uv.y;p.x+=(sin(uT*.8+uFas+n*1.8)*.045+sin(uT*2.1+uFas*3.+uv.x*5.)*.010)*n;p.y+=sin(uT*.6+uFas)*.02*uv.x;vec4 w=modelMatrix*vec4(p,1.);vD=vec2(w.y,uv.y);gl_Position=projectionMatrix*viewMatrix*w;}`;
const GREN_F = `uniform sampler2D uFarg,uLjus;uniform vec3 uSolF,uHimF;uniform float uSyn,uSida,uT;varying vec2 vUv;varying vec2 vD;
void main(){vec3 l=texture2D(uLjus,vUv).rgb;float k=mix(1.05,.42,uSyn),a=smoothstep(k-.14,k+.14,l.r);if(a<.06)discard;l*=l*1.69;
 vec3 c=texture2D(uFarg,vUv).rgb;float sol=mix(l.g,l.b,uSida);c*=sqrt(uSolF*(sol*.75+.16*min(1.,(l.g+l.b)*1.5))+uHimF*(.30+.5*min(1.,l.g+l.b)));gl_FragColor=vec4(c*.98,a);}`;
// fisken som tar frukten ritas på vattenytan, där blicken ner till den går genom ytan (samma knep som i nordamerika/twist.js)
const FISK_V = `attribute vec2 aA;uniform vec3 uKam;uniform vec4 uP,uQ;varying vec3 vB;varying vec2 vA;
void main(){
 vec3 p=position;float s=.5-p.x;p.z+=.085*(.10-.28*s+1.18*s*s)*sin(uQ.x-5.6*s);p*=uQ.y;float c=cos(uP.w),q=sin(uP.w);vec3 w=vec3(uP.x+p.x*c-p.z*q,min(p.y+uP.y,-.01),uP.z+p.x*q+p.z*c);
 float h=.012+max(w.y,-1.2)*.005,e=max(uKam.y,.15),d=w.y*.62;vec2 o=uKam.xz+(w.xz-uKam.xz)*((e-h)/(e-d));o+=vec2(sin(uQ.w*1.9+o.y*4.1+o.x*1.3),cos(uQ.w*1.6+o.x*3.7))*(.008-.02*w.y);
 vec3 v=uKam-vec3(o.x,0.,o.y);float l=length(v),n=1.-v.y/l;vB=vec3(-w.y,uQ.z*(1.-min(1.,.02+1.05*n*n*n*n*n)),0.);vA=aA;gl_Position=projectionMatrix*viewMatrix*vec4(o.x,h,o.y,1.);if(modelMatrix[1][1]<0.)gl_Position=vec4(0.,0.,-2.,1.);
}`;
const FISK_F = `uniform vec3 uSolF,uHimF,uDjupF;varying vec3 vB;varying vec2 vA;
void main(){vec3 f=mix(vec3(.42,.36,.26),vec3(.15,.16,.13),smoothstep(-.1,.7,vA.x));f=mix(f,vec3(.40,.17,.09),vA.y);vec3 l=sqrt(uSolF*.4*(.3+.7*max(vA.x,0.))+uHimF*.62);float d=1.-exp(-vB.x*1.5);gl_FragColor=vec4(mix(f*l,uDjupF*.7*l,d*.85),vB.y*(1.-d*.4));}`;
function pacun(THREE) {      // en hög och bred fisk: tambaqui eller pacu
  const S = [[0, .008, .01], [.06, .042, .05], [.18, .078, .13], [.36, .098, .2], [.55, .088, .19], [.74, .052, .11], [.9, .022, .05], [1, .012, .04]], P = [], A = [], I = [], L = .86, ip = (s, k) => { let i = 0; while (i < 6 && s > S[i + 1][0]) i++; return mix(S[i][k], S[i + 1][k], (s - S[i][0]) / (S[i + 1][0] - S[i][0])); };
  const nat = (rad, kol, f) => { const o = P.length / 3; for (let i = 0; i < rad; i++) for (let j = 0; j < kol; j++) { const q = f(i / (rad - 1), j / (kol - 1)); P.push(q[0], q[1], q[2]); A.push(q[3], q[4]); } for (let i = 0; i < rad - 1; i++) for (let j = 0; j < kol - 1; j++) { const a = o + i * kol + j; I.push(a, a + 1, a + kol, a + 1, a + kol + 1, a + kol); } };
  nat(20, 12, (s, q) => { const v = q * TAU; return [.5 - s * L, ip(s, 2) * sin(v), ip(s, 1) * cos(v), sin(v), 0]; }); nat(5, 9, (t, k) => { const v = k * 2 - 1, H = .15 * v * (.25 + .75 * sstep(0, .75, t)); return [.5 - L - .15 * t * (.62 + .38 * abs(v) ** 1.3), H, H * .3 * t, .4, 1]; });
  nat(3, 6, (t, k) => [.5 - L * (.42 + .22 * k + .05 * t), ip(.42 + .22 * k, 2) * .95 + .08 * t * (1 - .5 * k), .02 * t, .7, 1]); for (const g of [1, -1]) nat(3, 5, (t, k) => [.5 - L * .24 - t * (.06 + .04 * k) - .05 * k, -.03 - .03 * t, g * (ip(.24, 1) * .85 + .09 * t * (1 - .45 * k * k)), .5, 1]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(A), 2)); g.setIndex(I); return g;
}
// ringen: två mjuka vågor, ljusare av himlen
const RING_F = 'precision highp float; varying vec2 vQ; uniform float uA; uniform vec3 uHimF,uSolF; void main(){ float d=length(vQ), a=(exp(-pow((d-.92)/.055,2.))+.55*exp(-pow((d-.68)/.05,2.))+.3*exp(-pow((d-.47)/.05,2.)))*uA; if(a<.01)discard; gl_FragColor=vec4(uHimF*.75+uSolF*.18,a); }';
function bygg3D(THREE, h) {
  const N = h.natur.G, V = h.vatten.material.uniforms, grupp = new THREE.Group(), ut = new THREE.Group(); h.scene.add(grupp, ut); grupp.visible = ut.visible = false; const ladda = n => new THREE.TextureLoader().load(window.VARLD.bild('twist/' + n)), farg = { value: null }, ljus = { value: null }, uT = { value: 0 };
  // [bilden, avstånd, sida (-1 vänster), var i sidled (1 = bildens kant), hur långt upp (0 = överkanten mitt för bildens överkant), storlek]. Grenarna är 4 x 2,7 meter, lianerna 2 x 2,7
  const RUTOR = { gren1: [0, .5, .5, .5, 4], gren2: [.5, .5, .5, .5, 4], fruktgren: [0, 0, .5, .5, 4], lian: [.5, 0, .25, .5, 2] };
  const gren = (namn, f, sida, dx, upp, k, vad) => { const [u, v, w, hh, b] = RUTOR[namn], m = new THREE.ShaderMaterial({ vertexShader: GREN_V, fragmentShader: GREN_F, transparent: true, side: THREE.DoubleSide, fog: false, uniforms: { uKam: N.uKam, uSolF: N.uSolF, uHimF: N.uHimF, uFarg: farg, uLjus: ljus, uT, uFas: { value: f * 7 + sida }, uRuta: { value: new THREE.Vector4(u, v, w, hh) }, uSyn: { value: 0 }, uSida: { value: .5 } } }), o = new THREE.Mesh(new THREE.PlaneGeometry(b, 2.7, 6, 6), m); o.frustumCulled = false; o.renderOrder = 3; grupp.add(o); return { o, m, f, sida, dx, upp, k, b: b * k, vad, syn: 0 }; };
  const grenar = [gren('gren1', 3.1, -1, 1.0, .16, .62, 'skog'), gren('gren2', 4.0, 1, 1.02, .22, .70, 'skog'), gren('lian', 5.6, -1, .62, .10, .80, 'skog'), gren('lian', 7.5, 1, .55, .05, .95, 'skog'), gren('gren1', 7.0, 1, .95, .05, 1.0, 'skog'), gren('fruktgren', 3.4, -1, .92, .10, .66, 'frukt'), gren('fruktgren', 5.2, 1, 1.1, .12, .80, 'frukt')];
  // frukten, ringarna och fisken
  const fm = h.tona(new THREE.MeshLambertMaterial({ color: 0xff8424 })), frukter = Array.from({ length: 5 }, () => { const m = h.speglad(new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), fm)); m.visible = false; ut.add(m); return m; });
  const ringar = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4).rotateX(-PI / 2), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vQ; void main(){ vQ=uv*2.4-1.2; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: RING_F, transparent: true, depthWrite: false, fog: false, uniforms: { uA: { value: 0 }, uHimF: N.uHimF, uSolF: N.uSolF } })); m.position.y = .008; m.renderOrder = 1; m.visible = false; ut.add(m); return m; });
  const fu = { uKam: N.uKam, uSolF: N.uSolF, uHimF: N.uHimF, uDjupF: V.uDjupF, uP: { value: new THREE.Vector4() }, uQ: { value: new THREE.Vector4() } }, fisk = new THREE.Mesh(pacun(THREE), new THREE.ShaderMaterial({ vertexShader: FISK_V, fragmentShader: FISK_F, transparent: true, side: THREE.DoubleSide, fog: false, uniforms: fu })); fisk.frustumCulled = false; fisk.renderOrder = 1; fisk.visible = false; ut.add(fisk);
  let sist = 0, stodFore = '', skog = 0, trad = null; const stankt = new Set(), stank = (n, X, Z, hur, fart) => { if (stankt.has(n)) return; if (stankt.size > 40) stankt.clear(); stankt.add(n); h.plaska(X, .02, Z, hur, fart); };      // varje frukt stänker en gång när den faller i och en gång när den tas
  return { uppdatera(t, { p, stod }) {
    const dt = klamp(t - sist, 0, .1); sist = t; uT.value = lugnt ? 0 : t; if (!stod || p < .3) { grupp.visible = ut.visible = false; for (const g of grenar) g.syn = 0; stodFore = ''; return; }
    const x = stod.x / U, y = stod.y / U, nyckel = x.toFixed(0) + y.toFixed(0); if (nyckel !== stodFore) { stodFore = nyckel; let nar = 0; for (let j = floor(y / G) - 4; j <= y / G + 4; j++) for (let i = floor(x / G) - 4; i <= x / G + 4; i++) { const q = krona(i, j); if (q && hypot(q.x - x, q.y - y) < 620) nar++; } skog = nar > 1 ? 1 : 0; }
    trad = fruktVid(x, y); const fx = cos(stod.a), fy = sin(stod.a), K = h.kamera, tv = Math.tan(K.fov * PI / 360), topp = tv - .115, D = window.DYGN, sol = D ? (D.solljus >= D.manljus ? D.sol : D.mane) : [0, 1, 0], framme = sstep(.55, 1, p); let nagon = false;
    for (const g of grenar) {
      const vill = g.vad === 'skog' ? skog : trad ? 1 : 0; g.syn = klamp(g.syn + (vill ? dt : -dt) / 1.6, 0, 1); const s = g.syn * framme; g.o.visible = s > .01; if (!g.o.visible) continue; nagon = true;
      const halv = tv * K.aspect * g.f, si = g.sida * (halv * g.dx - g.b * .22 + (K.aspect > 1 ? -.3 : .12)), yy = h.OGA + topp * g.f * .97 - 2.7 * g.k * (.5 - g.upp); g.o.position.set(stod.x + fx * g.f - fy * si, yy, stod.y + fy * g.f + fx * si); g.o.rotation.y = atan2(-fx, -fy); g.o.scale.set(g.k * -g.sida, g.k, g.k); g.m.uniforms.uSyn.value = s; g.m.uniforms.uSida.value = klamp(.5 + .5 * (sol[0] * -fy + sol[2] * fx) * -g.sida, 0, 1);
    }
    grupp.visible = nagon; if (nagon && !farg.value) { farg.value = ladda('grenar-farg.webp'); ljus.value = ladda('grenar-ljus.webp'); }
    ut.visible = !!trad && p > .8; if (!ut.visible) return;
    // frukten: samma schema som på kartan, men vid flötet
    fm.emissive.setRGB(.34, .12, .015).multiplyScalar(D ? klamp(D.solljus, 0, 1) : 1);      // mogen frukt lyser igenom lite i solen
    const T = tidNu(), [k0, k1] = rutor(T, trad); let nf = 0, nr = 0; fisk.visible = false; const ring = (x, z, r, a) => { if (nr >= ringar.length || a < .02) return; const m = ringar[nr++]; m.visible = true; m.position.x = x; m.position.z = z; m.scale.set(r, 1, r); m.material.uniforms.uA.value = a * framme; };
    for (let k = k0; k <= k1; k++) {
      const f = frukten(trad, k, T); if (!f || nf >= frukter.length) continue; const fr = mix(3.1, 6.6, slump(f.n, 11)), si = (slump(f.n, 12) - .52) * 2 * tv * K.aspect * fr * (K.aspect > 1 ? .6 : .82), X = stod.x + fx * fr - fy * si + cos(f.a) * f.f * .05, Z = stod.y + fy * fr + fx * si + sin(f.a) * f.f * .05, till = f.t - f.liv, m = frukter[nf];
      if (f.f <= 0) { const g = f.t / FALL; m.visible = true; m.position.set(X, 3.4 * (1 - g * g), Z); nf++; continue; }
      if (f.f < .4) stank(f.n, X, Z, 14, .95);
      if (f.f < 2.6) ring(X, Z, .1 + 1.15 * (1 - (1 - f.f / 2.6) ** 2), .62 * (1 - f.f / 2.6) ** 1.3);
      if (f.tas && till > -2.6 && till < 2.2 && !fisk.visible) { const s = till / 2.6, v = f.a + 1.1 + (till > 0 ? (1 - exp(-till * 1.6)) * 1.5 : s * .4), fram = till < 0 ? -(1 - (1 + s) ** 1.8) * 2.2 : till * .8, dj = till < 0 ? mix(.16, 1.1, sstep(0, 1, -s)) : mix(.16, 1.3, sstep(0, 2, till)); fisk.visible = true; fu.uP.value.set(X + cos(v) * (fram - .38), -dj, Z + sin(v) * (fram - .38), v); fu.uQ.value.set((t * (till < 0 ? 7 : 11)) % TAU, .78 + .25 * slump(f.n, 9), till < 0 ? sstep(-2.6, -1, till) : 1 - sstep(.6, 2.2, till), t); }
      if (till > 0 && f.tas) { if (till < .4) stank(-f.n - 1, X, Z, 9, .6); if (till < 2.2) ring(X, Z, .1 + 1.3 * till / 2.2, .7 * (1 - till / 2.2) ** 1.3); continue; }
      m.visible = till < 1.5; m.position.set(X, .012 + .012 * sin(t * 2.6 + f.n) - (till > 0 ? till * .06 : 0) - .09 * exp(-f.f * 3) * cos(f.f * 9), Z); nf++;
    }
    for (; nf < frukter.length; nf++) frukter[nf].visible = false; for (; nr < ringar.length; nr++) ringar[nr].visible = false;
  } };
}
function prova(vad = '') { provar = vad; kollad = -1; return vad === 'frukt' ? 'alla träd har mogen frukt' : 'som vanligt'; }
function nu() { const T = tidNu(); return traden().filter(q => mognad(q, T) > .5).map(q => `${q.o} (${round(q.fx)}, ${round(q.fy)})`); }

window.TWIST = { vikt, plats, under, over, bygg3D, prova, nu, TRAD, FRUKTATARE, traden, mognad, frukten, fruktVid, krona, trad3D, tidNu, NAPP };
})();
