// ================= AFRIKAS PÅHITT: fiskörnarna och flodhästarna =================
// En fiskörn seglar i långsamma cirklar över den plats i området där det biter bäst just nu. Under den syns stimmet som mörka skuggor. Då och då dyker örnen och tar en fisk.
// Efter några minuter glider den till nästa plats. Ligger båten under örnen nappar det snabbare, och lite finare. På natten sover örnen, men stimmet är kvar för den som hittar det.
// Flodhästarna ligger i grupper med ögon, öron och rygg över ytan. De är bara till för att titta på: båten tar vägen runt dem, och kommer någon för nära dyker de undan och
// kommer upp en bit bort. De kan aldrig stoppa, knuffa eller låsa fast en båt.
// Var allt är räknas ur serverns klocka (DYGN), så att alla ser samma sak. Djuren är 3D-modeller fotograferade uppifrån (twist/afrika_rita.py), och platserna är uträknade
// ur kartan (twist/afrika_platser.py). Prova i konsolen: TWIST.prova('orn') och TWIST.prova('flodhast'), och TWIST.prova('orn', 120) är två minuter senare.
(() => {
const ARK = {"oglida":{"px":11.7647,"b":[[91,196,-45.4,-98.0,93,0,0,0],[91,194,-45.4,-98.0,465,0,372,0],[91,188,-45.4,-96.0,186,198,93,198],[92,178,-46.4,-92.0,652,392,558,392],[92,166,-46.4,-87.0,745,572,651,572]]},"oflyga":{"px":11.7647,"b":[[91,174,-45.4,-87.0,1027,392,934,392],[91,178,-45.4,-89.0,1302,198,1209,198],[91,173,-45.4,-86.0,0,572,1306,392],[91,158,-45.4,-79.0,279,747,186,747],[91,141,-45.4,-71.0,372,913,279,913],[91,132,-45.4,-66.0,1306,913,1213,913],[91,136,-45.4,-68.0,934,913,841,913],[91,156,-45.4,-78.0,651,747,558,747],[91,178,-45.4,-89.0,93,392,0,392],[91,192,-45.4,-96.0,837,0,744,0],[91,192,-45.4,-96.0,1023,0,930,0],[91,180,-45.4,-90.0,744,198,651,198],[91,166,-45.4,-83.0,372,572,279,572],[91,156,-45.4,-78.0,837,747,744,747],[91,156,-45.4,-78.0,1023,747,930,747],[91,164,-45.4,-82.0,1306,572,1213,572]]},"odyk":{"px":11.7647,"b":[[91,182,-45.4,-91.0,558,198,465,198],[93,136,-47.4,-68.0,746,913,651,913],[104,102,-58.4,-51.0,490,1071,384,1071],[105,88,-59.4,-44.0,703,1071,596,1071]]},"otar":{"px":11.7647,"b":[[105,88,-59.4,-44.0,917,1071,810,1071],[97,118,-51.4,-59.0,285,1071,186,1071],[91,166,-45.4,-83.0,1120,572,1027,572],[91,180,-45.4,-90.0,1116,198,1023,198]]},"oglidf":{"px":11.7647,"b":[[91,196,-45.4,-98.0,279,0,186,0],[91,194,-45.4,-98.0,651,0,558,0],[91,188,-45.4,-96.0,372,198,279,198],[92,178,-46.4,-92.0,840,392,746,392],[92,166,-46.4,-87.0,933,572,839,572]]},"oflygaf":{"px":11.7647,"b":[[91,174,-45.4,-87.0,1213,392,1120,392],[91,178,-45.4,-89.0,279,392,186,392],[91,173,-45.4,-86.0,186,572,93,572],[91,158,-45.4,-79.0,465,747,372,747],[91,141,-45.4,-71.0,558,913,465,913],[91,132,-45.4,-66.0,93,1071,0,1071],[91,136,-45.4,-68.0,1120,913,1027,913],[91,156,-45.4,-78.0,1209,747,1116,747],[91,178,-45.4,-89.0,465,392,372,392],[91,192,-45.4,-96.0,1209,0,1116,0],[91,192,-45.4,-96.0,0,198,1302,0],[91,180,-45.4,-90.0,930,198,837,198],[91,166,-45.4,-83.0,558,572,465,572],[91,156,-45.4,-78.0,0,913,1302,747],[91,156,-45.4,-78.0,186,913,93,913],[91,164,-45.4,-82.0,93,747,0,747]]},"hvila":{"px":6.8182,"b":[[135,48,-55.9,-24.0,274,1316,137,1316],[135,47,-55.9,-23.0,548,1316,411,1316],[135,47,-55.9,-23.0,822,1316,685,1316],[135,47,-55.9,-24.0,1096,1316,959,1316]]},"hsving":{"px":6.8182,"b":[[135,48,-55.9,-26.0,0,1316,1162,1266],[135,54,-55.9,-33.0,273,1205,136,1205],[134,59,-55.9,-40.0,0,1205,1175,1071]]},"hsjunk":{"px":6.8182,"b":[[132,48,-52.9,-24.0,274,1266,140,1266],[127,48,-47.9,-24.0,537,1266,408,1266],[117,48,-37.9,-24.0,785,1266,666,1266],[62,48,17.1,-24.0,968,1266,904,1266],[63,48,16.1,-24.0,1097,1266,1032,1266]]},"hgap":{"px":6.8333,"b":[[139,48,-56.1,-24.0,551,1205,410,1205],[138,48,-56.1,-24.0,832,1205,692,1205],[135,48,-56.1,-24.0,1109,1205,972,1205],[138,48,-56.1,-24.0,0,1266,1246,1205],[138,46,-56.1,-23.0,0,1366,1233,1316],[138,46,-56.1,-23.0,280,1366,140,1366],[138,46,-56.1,-23.0,560,1366,420,1366]]},"hskugga":{"px":6.8333,"b":[[149,60,-64.1,-30.0,1024,1071]]}};
// ett revir i taget: [området, platserna örnen byter mellan]. Stora vatten har flera örnar
const ORNAR = [["savannsjon",[[23410,12170],[18850,13510],[21390,15290],[20890,12050],[20570,13750],[22110,12950],[19490,12250]]],["papyruskarret",[[14370,8810],[15950,12790],[17670,9250],[12710,10870],[13750,12790],[16150,10690],[16030,8990],[13430,9750]]],["viktoriasjon",[[30970,11210],[26690,15210],[30830,15370],[26690,11070],[29150,13230],[28850,10610],[31610,13330],[26290,13150]]],["nilen",[[20570,4490],[25750,8230],[25290,3410],[22010,7950],[22650,2750],[20050,6750],[23930,7130],[23730,4010]]],["nilen",[[34750,9010],[31510,3750],[28510,1510],[28970,6410],[32210,6990],[28010,4030],[32810,8830],[26390,5070]]],["flodhastsjon",[[19610,18190],[22450,18170],[18550,19730],[20590,19590],[21130,17150],[21030,18290],[20350,17670]]],["okavango",[[12970,23650],[16930,20910],[9770,20630],[13730,20670],[10070,23510],[15190,24210],[14670,22410],[11550,22470]]],["zambezi",[[24730,21110],[18730,24750],[21770,23330],[23970,23130],[19990,23510],[25550,22690],[23350,20470]]],["victoriafallen",[[29770,26090],[27790,21050],[32710,23710],[27630,23990],[32810,25930],[30550,24050],[28570,22570]]],["malawisjon",[[36870,22170],[34350,15450],[34550,19190],[35750,25590],[36690,19890],[35690,17250],[37090,24110],[35330,20990]]],["tanganyikasjon",[[30190,19450],[28550,17230],[31650,21750],[28310,19130],[31830,19350],[30470,20870],[29550,18210]]],["kongofloden",[[8050,15830],[16470,16310],[1610,19970],[3750,12290],[12350,14870],[5730,19170],[3170,16910],[13810,17470]]],["kongofloden",[[16150,3570],[9410,7210],[12530,4870],[11050,9510],[10550,5470],[14530,4830],[9710,8750],[13570,5810]]],["kongofloden",[[2330,3750],[6430,4290],[5650,8710],[4230,5130],[5550,10930],[7670,9390],[5710,6610],[4750,3250]]],["rodahavet",[[45650,10490],[38510,8450],[41710,10770],[43510,8490],[41010,7830],[43730,11210],[45430,8630],[39970,9610]]],["rodahavet",[[34610,1550],[38130,4090],[34810,4810],[37590,1530],[36710,6590],[39190,6230],[36110,2870],[36530,4730]]],["zanzibar",[[43570,24210],[41170,18510],[45690,19530],[41190,21830],[40690,24590],[45610,22430],[43170,20150],[45690,24590]]],["zanzibar",[[44810,12430],[44090,16130],[41730,15330],[45650,14530],[43430,14050],[43290,18030],[44990,17990],[41930,17010]]],["godahoppsudden",[[1770,24890],[7250,31210],[1570,30730],[5690,27110],[2750,27930],[4450,30550],[7770,28610],[3830,25810]]],["godahoppsudden",[[45610,24650],[37010,30890],[43850,31270],[39990,25790],[40510,29690],[45650,27970],[42650,27310],[38250,28030]]],["godahoppsudden",[[22290,31070],[15450,28390],[18430,31010],[25650,30730],[18470,28050],[15790,30870],[20390,29470],[17190,29490]]],["godahoppsudden",[[11510,30770],[10670,27930],[13070,28910],[9210,30270],[13670,31290],[14510,29830],[10570,29470],[9290,28530]]],["godahoppsudden",[[31390,28850],[28890,31030],[33910,30710],[35650,29370],[30910,30710],[29690,29510],[27310,30410],[33050,29270]]]];
// flodhästgrupperna: [x, y, gruppens radie, hur många, åt vilket håll de ligger]. Det går alltid att åka runt en grupp åt båda hållen
const HASTAR = [[23110,13030,250,2,0.9],[15370,10410,330,4,3.7],[13070,12030,285,3,1.16],[23250,3310,330,4,4.2],[26630,7830,375,5,1.91],[29470,3810,285,3,4.74],[21290,7330,330,4,2.52],[20290,18650,390,6,5.56],[22490,19010,330,4,2.86],[21350,19070,375,5,2.33],[19150,18930,285,3,6.05],[9830,21570,330,4,0.38],[15510,22430,285,3,6.21],[11270,24310,285,3,5.2],[24570,23770,330,4,4.16],[22510,22970,285,3,4.54],[25990,23410,330,4,3.55]];
const { PI, cos, sin, hypot, min, max, floor, round, abs, atan2 } = Math, TAU = PI * 2;
const klamp = (x, a, b) => max(a, min(b, x)), sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, mod = (a, n) => ((a % n) + n) % n, vinkel = a => mod(a + PI, TAU) - PI;
const slump = (...tal) => { let h = 0x9e3779b9; for (const n of tal) { h = Math.imul(h ^ (n | 0), 0x85ebca6b); h = Math.imul(h ^ h >>> 13, 0xc2b2ae35); h ^= h >>> 16; } h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); return ((h ^ h >>> 13) >>> 0) / 4294967296; };      // samma tal ger alltid samma slump
const lugnt = matchMedia('(prefers-reduced-motion:reduce)').matches, morker = () => window.DYGN ? window.DYGN.morker : 0;
const nara = b => klamp(2 - b.zoom, 0, 1);      // allt tonas bort när kameran zoomar in för att fiska
const syns = (b, x, y, m) => abs(x - b.kam.x) < b.W / 2 / b.skala + m && y > b.kam.y - b.CY / b.skala - m && y < b.kam.y + (b.H - b.CY) / b.skala + m;
const oppet = o => { const U = window.UPPLASNING; return o === window.VARLD.hem || !U || U.upplast(o); };

// ---------------- klockan: sekunder, samma för alla spelare ----------------
// Dygnet följer serverns klocka på sekunden, men bara inom dygnet. Vilket dygn det är räknas ut av hur fel telefonen går (sparat av dygn.js)
let fel = 0, felVid = -1e9, flytt = 0;
function klocka() {
  const D = window.DYGN, t = Date.now(); if (abs(t - felVid) > 4000) { felVid = t; try { fel = +localStorage.getItem('fiske-klocka') || 0; } catch (e) {} }
  if (D.prova !== null && D.prova !== undefined) return t / 1000 + flytt;      // fryst klockslag när man provar: djuren ska röra sig ändå
  const m = D.minuterTill(D.tid, D.SOLUPP); return (round(((t + fel) / 6e4 - m) / D.MINUTER) * D.MINUTER + m) * 60 + flytt;
}

// ================= FISKÖRNARNA =================
const PASS = 280, R = 470, FART = 262, STORLEK = 21, HOJD = 330;      // sekunder på varje plats, cirkelns radie, fart, världsenheter per mått i modellen, och hur högt den flyger
const NARA = 560;                // så nära mitten av stimmet ska båten ligga
const BONUS = { napp: 1.5, storlek: 1.12, art: { v: 1, o: 1.12, s: 1.22, m: 1.22, l: 1.22 } };      // snabbare napp, lite större och lite ovanligare fisk. Aldrig under 1
const DYK = 5, MOTT = ORNAR.map(([o, L], i) => ({ o, L, i, hall: i % 2 ? 1 : -1, fas: slump(i, 77) }));      // DYK = så lång tid tar ett dyk, hall = åt vilket håll den cirklar
const ordningar = new Map();
function ordning(r, varv) {      // platserna i ny ordning varje varv, aldrig samma två gånger i rad
  const id = r.i + '|' + varv; let o = ordningar.get(id); if (o) return o; if (ordningar.size > 200) ordningar.clear();
  const blanda = v => { const a = r.L.map((_, k) => k); for (let k = a.length - 1; k > 0; k--) { const j = floor(slump(r.i, v, k) * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  o = blanda(varv); if (o[0] === blanda(varv - 1)[r.L.length - 1]) [o[0], o[1]] = [o[1], o[0]]; ordningar.set(id, o); return o;
}
const platsen = (r, n) => { const K = r.L.length, v = floor(n / K); return r.L[ordning(r, v)[n - v * K]]; };
// Ett pass: örnen lämnar den förra cirkeln, glider i en mjuk båge till den nya och kretsar där. Allt är en enda jämn kurva: den lämnar cirkeln när den är vänd rakt mot nästa plats
const passen = new Map();
function passet(r, n) {
  const id = r.i + '|' + n; let q = passen.get(id); if (q) return q; if (passen.size > 300) passen.clear();
  const A = platsen(r, n - 1), B = platsen(r, n), C = platsen(r, n + 1), D = hypot(B[0] - A[0], B[1] - A[1]), f1 = atan2(B[1] - A[1], B[0] - A[0]), f2 = atan2(C[1] - B[1], C[0] - B[0]), w = r.hall, s = k => slump(r.i, n, k);
  const resa = max(8, D / 420), kvar = PASS - resa, m = 4 + floor(s(1) * 2), extra = 2.5, dyk = Array.from({ length: m }, (_, k) => 17 + (kvar - 34) * (k + .5 + (s(10 + k) - .5) * .5) / m);
  const vrid = mod(w * (f2 - f1), TAU), varv = round((kvar * FART / R + m * extra - vrid) / TAU), slag = []; for (let t = 5 + s(3) * 5, k = 0; t < kvar - 4; k++) { const n = 2 + floor(s(40 + k) * 3); if (!dyk.some(d => t + n / 2.1 > d - 4 && t < d + 5)) slag.push([t, n]); t += n / 2.1 + 6 + s(70 + k) * 9; }
  q = { A, B, D, resa, kvar, w, a: f1 - w * PI / 2, rikt: f1, boj: (s(2) < .5 ? -1 : 1) * min(620, D * .15), dyk, extra, fart: (vrid + TAU * varv - m * extra) / kvar, slag }; passen.set(id, q); return q;
}
const lagetNu = (r, T) => { const u = T / PASS + r.fas, n = floor(u); return [n, (u - n) * PASS]; };
function banan(r, n, s) {      // örnens plats s sekunder in i pass n
  const q = passet(r, n), p = q.resa; if (s < p) {
    const u = s / p, v0 = passet(r, n - 1).fart * R * p / q.D, v1 = q.fart * R * p / q.D, k = (u * u * u - 2 * u * u + u) * v0 + (3 - 2 * u) * u * u + (u * u * u - u * u) * v1, b = sin(PI * u) ** 2 * q.boj, c = cos(q.rikt), d = sin(q.rikt);
    return [q.A[0] + R * cos(q.a) + c * q.D * k - d * b, q.A[1] + R * sin(q.a) + d * q.D * k + c * b];
  }
  let t = s - p, a = q.fart * t, rad = 1; for (const d of q.dyk) { a += q.extra * sstep(-DYK / 2, DYK / 2, t - d); const x = (t - d) / 3.3; if (x > -1 && x < 1) rad -= .72 * cos(PI / 2 * x) ** 2; } a = q.a + q.w * a; return [q.B[0] + R * rad * cos(a), q.B[1] + R * rad * sin(a)];
}
function flyger(r, T) {      // allt om örnen just nu: { x, y, h, z, bild, spegel, sedan (sekunder sedan den tog fisken) }
  const [n, s] = lagetNu(r, T), q = passet(r, n), P = d => { const t = s + d; return t < 0 ? banan(r, n - 1, t + PASS) : t >= PASS ? banan(r, n + 1, t - PASS) : banan(r, n, t); }, [x, y] = P(0), rikt = d => { const a = P(d - .04), b = P(d + .04); return atan2(b[1] - a[1], b[0] - a[0]); }, h = rikt(0), w = vinkel(rikt(.3) - rikt(-.3)) / .6;
  const t = s - q.resa; let z = 1, sedan = 99, lut = klamp(w / .16, -4, 4), bild = [t < 0 ? 'oglida' : 'oglida', min(4, round(abs(lut)))];
  const slar = (fran, antal, fart, namn = 'oflyga') => { const f = (t - fran) * fart; if (f >= 0 && f < antal) bild = [namn, floor(f % 1 * 16)]; };
  if (t < 0) { slar(-q.resa + .4, 5, 2.1); slar(-q.resa * .45, 3, 2.1); } else for (const [a, n] of q.slag) slar(a, n, 2.1);
  if (!lugnt) for (const d of q.dyk) {
    const u = t - d; if (u < -2.8 || u > 17) continue; if (u >= 0) sedan = u; z = u < 0 ? 1 - sstep(-2.8, -.05, u) ** .8 : sstep(0, 5.2, u);
    if (u < -.55) bild = ['odyk', u < -2.3 ? 0 : u < -1.9 ? 1 : u < -1.5 ? 2 : 3]; else if (u < .22) bild = ['otar', min(3, floor((u + .55) * 5.2))]; else { bild = ['oglidf', bild[0] === 'oglida' ? bild[1] : 0]; slar(d + .22, 13, 2.7, 'oflygaf'); }
  }
  return { x, y, h, z, bild, spegel: w < 0, sedan, lut: lut / 4 * .56, slag: /flyga/.test(bild[0]) ? bild[1] / 16 : -1, fisk: bild[0].slice(-1) === 'f', vikt: bild[0] === 'odyk' ? (bild[1] + 1) / 4 : 0 };
}
// stimmet: mitten, hur tydligt det är, och var örnen senast tog en fisk ur det
function stimmet(r, T) {
  const [n, s] = lagetNu(r, T), q = passet(r, n), ut = []; if (s < 4) ut.push({ n: n - 1, x: q.A[0], y: q.A[1], a: 1 - s / 4, tog: null }); if (s > q.resa * .55) { const t = s - q.resa; let tog = null; if (!lugnt) for (const d of q.dyk) if (t > d - .4 && t < d + 6) { const [x, y] = banan(r, n, q.resa + d); tog = { x, y, t: t - d }; } ut.push({ n, x: q.B[0], y: q.B[1], a: sstep(q.resa * .55, q.resa * .55 + 5, s), tog }); } return ut;
}
const vaken = () => 1 - sstep(.45, .85, morker());      // på natten sover örnarna
// platsen där båten ligger, om den ligger under en örn
function under_orn(x, y, T = klocka()) {
  for (const r of MOTT) if (r.L.some(p => hypot(p[0] - x, p[1] - y) < NARA) && oppet(r.o)) for (const s of stimmet(r, T)) if (s.a > .5 && hypot(s.x - x, s.y - y) < NARA) return { r, s }; return null;
}

// ================= FLODHÄSTARNA =================
// En grupp ligger i rader, med några tomma platser emellan. Var nittonde sekund dyker en av dem, simmar till en tom plats och kommer upp där (samma för alla). Dessutom
// har varje spelare sin egen del: kommer en båt för nära dyker de, simmar undan och kommer upp först när det är fritt
const KNAPP = 17.5, TAKT = 19, UNDER = 6;      // världsenheter per mått, sekunder mellan förflyttningarna, och UNDER = helt under vattnet (0 = ryggen och hela huvudet syns, 1-5 = bilderna hsjunk)
const LANG = 100;      // så långt från mitten räknas huvudet och rumpan
const RADER = { 3: [3], 4: [4], 5: [5], 6: [3, 3], 7: [3, 4] };
const grupper = HASTAR.map(([x, y, r, n, h], i) => {
  const rader = RADER[n + 1], P = rader.flatMap((m, j) => Array.from({ length: m }, (_, k) => { const s = c => slump(i, j * 10 + k, c), bak = s(3) < .3, fram = (rader.length > 1 ? (j ? -205 : 205) : 0) + (k % 2 ? 48 : -48) + (s(1) - .5) * 80, sid = (k - (m - 1) / 2) * 150 + (s(4) - .5) * 24; return { x: x + cos(h) * fram - sin(h) * sid, y: y + sin(h) * fram + cos(h) * sid, h: h + (s(2) - .5) * .8 + (bak ? PI : 0) }; }));
  // ligger två för nära varandra flyttas de isär, och ingen ligger utanför gruppens cirkel
  for (let v = 0; v < 60; v++) for (const a of P) { for (const b of P) if (a !== b) for (const i of [LANG, -LANG]) for (const j of [LANG, -LANG]) { const dx = a.x + cos(a.h) * i - b.x - cos(b.h) * j, dy = a.y + sin(a.h) * i - b.y - sin(b.h) * j, d = hypot(dx, dy) || 1, k = max(0, 136 - d) * .25 / d; a.x += dx * k; a.y += dy * k; b.x -= dx * k; b.y -= dy * k; } for (const i of [LANG, -LANG]) { const dx = a.x + cos(a.h) * i - x, dy = a.y + sin(a.h) * i - y, d = hypot(dx, dy), k = max(0, d - r) / d; a.x -= dx * k; a.y -= dy * k; } }
  return { i, x, y, r, n, h, P, F: null, varv: -1 };
});
function laget(g, k) {      // vilken plats varje flodhäst ligger på i steg k, och vem som flyttar sig: { pa: [platsen], vem, fran }. Börjar om från början var fyrtionde steg
  if (g.steg === k) return g.nu; const varv = floor(k / 40), pa = Array.from({ length: g.n }, (_, i) => i); let tom = [...g.P.keys()].slice(g.n), vem = 0, fran = 0;
  const ga = (v, j) => { vem = floor(slump(g.i, v, j) * g.n); const t = floor(slump(g.i, v, j, 5) * tom.length); fran = pa[vem]; pa[vem] = tom[t]; tom[t] = fran; }; if (k % 40 === 0) { for (let j = 1; j < 40; j++) ga(varv - 1, j); const sist = [...pa]; for (let i = 0; i < g.n; i++) pa[i] = i; g.byte = sist; } else { g.byte = null; for (let j = 1; j <= mod(k, 40); j++) ga(varv, j); }
  g.steg = k; return g.nu = { pa, vem, fran, byte: g.byte };
}
// en flodhäst enligt klockan: { x, y, h, niva, gap, andas (sekunder sedan den frustade, kraft), ora }
function enligt(g, i, T) {
  const u = T / TAKT + slump(g.i, 9), k = floor(u), s = (u - k) * TAKT, L = laget(g, k), rad = c => slump(g.i, i, c), till = g.P[L.pa[i]], fran = L.byte ? g.P[L.byte[i]] : L.vem === i ? g.P[L.fran] : till, djup = slump(g.i, i, L.pa[i], 4), vila = djup < .45 ? 0 : djup < .75 ? 1 : 2.4;
  let x = till.x, y = till.y, h = till.h, niva = vila, sedan = 99, kraft = 1;
  if (fran !== till) { const p = sstep(1.1, 7.6, s), v = atan2(till.y - fran.y, till.x - fran.x); niva = s < 1.1 ? mix(vila, UNDER, s / 1.1) : s < 7.4 ? UNDER : mix(UNDER, vila, sstep(7.4, 8.8, s)); x = mix(fran.x, till.x, p); y = mix(fran.y, till.y, p); h = s < 4.3 ? fran.h + vinkel(v - fran.h) * sstep(.9, 2.6, s) : v + vinkel(till.h - v) * sstep(4.6, 7.2, s); if (s > 7.9) { sedan = s - 7.9; kraft = 1.7; } }
  const andtag = 10 + rad(5) * 7, a = mod(T + rad(6) * 50, andtag); if (sedan > 2 && a < 2 && niva < 3) { sedan = a; kraft = .7 + .5 * rad(7); }
  // gäspar: en i taget, ungefär en gång i minuten
  const gk = floor(T / 47 + slump(g.i, 3)), gt = (T / 47 + slump(g.i, 3) - gk) * 47 - 6; let gap = 0; if (floor(slump(g.i, gk, 8) * g.n) === i && fran === till && gt > 0 && gt < 4.2) { gap = sstep(0, 1.2, gt) * (1 - sstep(3, 4.2, gt)); niva *= 1 - min(1, gap * 3); }
  const v = T * .9 + rad(8) * 20, vf = v - floor(v / 5.3) * 5.3, ora = vf < .5 ? 1 + floor(vf * 9) % 3 : 0;      // öronen viftar till då och då
  return { x: x + sin(T * .23 + rad(1) * 9) * 7, y: y + cos(T * .19 + rad(2) * 9) * 7, h: h + sin(T * .17 + rad(3) * 9) * .05, niva, gap, sedan, kraft, ora };
}
const batar = b => { const ut = [{ x: b.bat.x, y: b.bat.y, v: b.bat.v, h: b.bat.h, min: true }], f = b.fiske; if (f && f.fas !== 'sitter' && f.fas !== 'ror') { const a = b.bat.h + b.fiskPos.r; for (const d of [170, 350]) ut.push({ x: b.bat.x + cos(a) * d, y: b.bat.y + sin(a) * d, v: 0, h: 0 }); }      // och de håller sig borta från flötet
  if (window.Online) for (const o of window.Online.andra.values()) { const p = o.plats || o; if (!o.borta && Number.isFinite(p.x)) ut.push({ x: p.x, y: p.y, v: o.v || 0, h: p.h || 0 }); } return ut; };
const narmast = (q, x, y, tid) => { const c = cos(q.h), s = sin(q.h), t = klamp((x - q.x) * c + (y - q.y) * s, 0, q.v * tid); return hypot(x - q.x - c * t, y - q.y - s * t); };      // så nära (x, y) kommer båten den närmaste tiden om den fortsätter rakt fram
const SKRAM = 178, FRITT = 400;      // så nära huvudet eller rumpan får en båt komma innan de dyker, och så långt bort ska den vara innan de kommer upp
const avstand = (q, x, y, h, tid) => min(narmast(q, x + LANG * cos(h), y + LANG * sin(h), tid), narmast(q, x - LANG * cos(h), y - LANG * sin(h), tid));
function fritt_har(x, y, B, b) {      // får en flodhäst komma upp här? Inte nära en båt, och inte där min båt är på väg
  if (B.some(q => narmast(q, x, y, 2.4) < FRITT)) return false; const v = b.vag; if (!v || !b.mal) return true;
  for (let i = v.i, d = v.pa + b.bat.v * 5 + 500; i < v.n && v.s[i] < d; i++) if (hypot(v.x[i] - x, v.y[i] - y) < 330) return false; return true;
}
let stank = [];      // ringar och plask från dem som skräms: { x, y, t, typ }
function uppdateraGrupp(g, T, dt, b, B) {
  if (!g.F) g.F = Array.from({ length: g.n }, () => ({ sk: 0, dx: 0, dy: 0, dh: 0, vx: 0, vy: 0, lugn: 0, mal: null, blick: 0 }));
  const ny = !g.F[0].plats;
  const nar = B.filter(q => hypot(q.x - g.x, q.y - g.y) < g.r + 1500 + q.v * 2);
  g.F.forEach((f, i) => {
    const e = enligt(g, i, T), hemma = e.niva >= UNDER && !f.mal; let x = e.x + f.dx, y = e.y + f.dy;
    const hot = nar.reduce((m, q) => { const d = avstand(q, x, y, e.h + f.dh, 1.7); return !m || d < m.d ? { d, q } : m; }, null);
    if (ny && hot && hot.d < 300) Object.assign(f, { sk: UNDER, flyr: true, lugn: 1 });      // ligger båten redan här när gruppen kommer i bild är de under vattnet från början
    if (hot && hot.d < SKRAM) { if (!f.flyr) { f.flyr = true; f.lugn = 1.2 + slump(i, floor(T)) * 1.4; if (e.niva < 4 && f.sk < 3) stank.push({ x, y, t: 0, typ: 'dyk', h: e.h + f.dh }); } f.lugn = max(f.lugn, 1); }
    if (f.flyr) {      // dyker, simmar undan åt sidan och väntar tills det är fritt
      f.sk = min(UNDER, f.sk + dt * 7); if (f.sk > 3.5 && (!f.mal || hot && min(...nar.map(q => narmast(q, f.mal.x, f.mal.y, 1.5))) < 330 && !(f.letat > 0))) {
        f.letat = .8; let bast = null; const q = hot ? hot.q : { x: g.x, y: g.y }, bort = atan2(y - q.y, x - q.x); for (let k = 0; k < 14; k++) { const v = bort + (k % 2 ? 1 : -1) * ceil2(k) * .45, r = 300 + 90 * (k % 3), p = { x: x + cos(v) * r, y: y + sin(v) * r }, d = b.strand(p.x, p.y); if (d < 260 || hypot(p.x - g.x, p.y - g.y) > g.r + 520) continue; const u = min(500, ...nar.map(o => narmast(o, p.x, p.y, 2))) - k * 12 - (g.F.some((o, j) => j !== i && o.plats && hypot(o.plats.x - p.x, o.plats.y - p.y) < 210) ? 160 : 0); if (!bast || u > bast.u) bast = { ...p, u }; }
        f.mal = bast || { x, y };
      } f.letat = (f.letat || 0) - dt;
      if (f.mal && f.sk > 3) { const mx = f.mal.x - x, my = f.mal.y - y, d = hypot(mx, my), v = min(250, d * 1.6); if (d > 6) { x += mx / d * v * dt; y += my / d * v * dt; f.dh += vinkel(atan2(my, mx) - e.h - f.dh) * min(1, dt * 2.6); } }
      f.lugn -= dt; if (f.lugn <= 0 && f.sk >= UNDER && (!f.mal || hypot(f.mal.x - x, f.mal.y - y) < 60)) { if (fritt_har(x, y, B, b)) { f.flyr = false; f.upp = 0; } else { f.lugn = 1; if (hot && hot.d < FRITT) f.mal = null; } }
      f.dx = x - e.x; f.dy = y - e.y;
    } else { const fore = f.sk; f.sk = max(0, f.sk - dt * 4.6); if (fore > 3.4 && f.sk <= 3.4) f.upp = .001; if (f.mal && e.niva >= UNDER - .1 && hypot(f.dx, f.dy) > 1) { const k = min(1, dt * 1.6); f.dx -= f.dx * k; f.dy -= f.dy * k; f.dh -= vinkel(f.dh) * k; if (hypot(f.dx, f.dy) < 14) { f.dx = f.dy = f.dh = 0; f.mal = null; } } }      // nästa gång den dyker av sig själv simmar den tillbaka till gruppen
    if (!f.flyr && !f.mal && f.sk < .1 && e.niva > UNDER - .2 && !fritt_har(x, y, B, b)) { f.flyr = true; f.sk = UNDER; f.lugn = 1; }      // den är på väg upp, men där är en båt: stannar under vattnet och simmar en bit till
    if (f.upp) { f.upp += dt; if (f.upp > 2) f.upp = 0; } const niva = min(UNDER, max(e.niva, f.sk)), mig = B[0], tittar = niva < 1.5 && !e.gap && hypot(mig.x - x, mig.y - y) < 1150 ? klamp(vinkel(atan2(mig.y - y, mig.x - x) - e.h - f.dh), -.5, .5) : 0; f.blick += (tittar - f.blick) * min(1, dt * 1.8);
    f.plats = { x, y, h: e.h + f.dh, niva, gap: f.sk > .2 ? 0 : e.gap, ora: e.ora, blick: f.blick, sedan: f.upp ? f.upp : f.sk > .2 ? 99 : e.sedan, kraft: f.upp ? 1.7 : e.kraft, k: KNAPP * (g.n > 3 && i === g.n - 1 ? .66 : .94 + .1 * slump(g.i, i, 12)) };      // den sista i en stor grupp är en unge
  });
}
const ceil2 = k => (k + 1) >> 1;

// ---------------- båtens väg går runt grupperna ----------------
// vag.js söker vägen bland öar och uddar i ett färdigt rutnät. Flodhästarna får inte vara med där, för då hade de legat kvar i det för alltid. I stället läggs en båge till runt
// varje grupp som vägen går igenom, och bara medan den mjuka kurvan räknas ut är grupperna ett hinder (batHinder). Annars är de aldrig i vägen för båten
let iVagen = [], raknar = false;
const RUNT = 176;      // så långt utanför gruppen går vägen (båten behöver 150)
function runtGrupper(start, pts, fritt, kant) {
  const forsta = pts, vidStart = min(kant, fritt(start.x, start.y)) - 2; iVagen = [];
  const rent = L => { for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], n = max(1, Math.ceil(hypot(b.x - a.x, b.y - a.y) / 10)); for (let k = 1; k <= n; k++) { const x = a.x + (b.x - a.x) * k / n, y = a.y + (b.y - a.y) * k / n; if (fritt(x, y) < (hypot(x - start.x, y - start.y) < 220 ? vidStart : kant - 2)) return false; } } return true; };      // går hela omvägen i vatten? Båten får starta nära land
  for (let varv = 0; varv < 6; varv++) {
    let andrad = false; const P = [start, ...pts];
    ute: for (let i = 1; i < P.length; i++) for (const g of grupper) {
      const a = P[i - 1], b = P[i], rr = g.r + RUNT, slut = pts[pts.length - 1]; if (hypot(start.x - g.x, start.y - g.y) < rr || hypot(slut.x - g.x, slut.y - g.y) < rr || !oppen(g)) continue;      // börjar eller slutar man bland dem dyker de undan i stället
      const dx = b.x - a.x, dy = b.y - a.y, l = hypot(dx, dy) || 1, t = klamp(((g.x - a.x) * dx + (g.y - a.y) * dy) / (l * l), 0, 1); if (hypot(a.x + dx * t - g.x, a.y + dy * t - g.y) > rr - 4) continue;
      if (!iVagen.includes(g)) iVagen.push(g);
      // hela biten av vägen som är innanför byts mot en båge runt gruppen, åt det kortaste hållet där det finns vatten
      let i0 = i - 1, i1 = i; while (i0 > 0 && hypot(P[i0].x - g.x, P[i0].y - g.y) < rr) i0--; while (i1 < P.length - 1 && hypot(P[i1].x - g.x, P[i1].y - g.y) < rr) i1++;
      const A = P[i0], B = P[i1], va = atan2(A.y - g.y, A.x - g.x), vb = atan2(B.y - g.y, B.x - g.x), ta = Math.acos(min(1, rr / hypot(A.x - g.x, A.y - g.y))), tb = Math.acos(min(1, rr / hypot(B.x - g.x, B.y - g.y))); let bast = null;
      for (const w of [1, -1]) { const v0 = va + w * ta, sv = mod(w * (vb - w * tb - v0), TAU), m = max(1, Math.ceil(sv / .3)), Q = []; if (sv > 5.6) { const v = v0 + w * mod(sv, TAU) / 2; Q.push({ x: g.x + cos(v) * rr * 1.03, y: g.y + sin(v) * rr * 1.03 }); } else for (let k = 0; k <= m; k++) { const v = v0 + w * sv * k / m; Q.push({ x: g.x + cos(v) * rr * 1.02, y: g.y + sin(v) * rr * 1.02 }); } const pris = (sv > 5.6 ? 0 : sv) + (rent([A, ...Q, B]) ? 0 : 100); if (!bast || pris < bast.pris) bast = { pris, Q }; }
      if (bast.pris > 90) return forsta;      // går inte: då dyker de
      pts = [...P.slice(1, i0 + 1), ...bast.Q, ...P.slice(i1)]; andrad = true; break ute;
    }
    if (!andrad) return pts;
  }
  return pts;
}
const oppen = g => { const o = window.omradeVid && window.omradeVid(g.x, g.y); return !o || oppet(o.id); };
if (window.Vagsok) {
  const V = window.Vagsok, hitta = V.hitta, kurva = V.kurva, forra = window.batHinder; let raka = null, runt = null;      // den senaste vägen, som den var från början och med bågarna
  V.hitta = (fritt, w, h, start, mal, kant) => { raka = runt = hitta(fritt, w, h, start, mal, kant); if (raka && raka.length) runt = runtGrupper(start, raka, fritt, kant); return runt; };
  if (kurva) V.kurva = (...a) => { raknar = true; try { const k = kurva(...a); if (k.niva < 2 || !iVagen.length) return k; raknar = false; const [f, start, pts, ...mer] = a; return kurva(f, start, pts === runt ? raka : pts, ...mer); } finally { raknar = false; } };
  window.batHinder = (x, y) => { let m = forra ? forra(x, y) : 1e9; if (raknar) for (const g of iVagen) m = min(m, hypot(x - g.x, y - g.y) - g.r); return m; };
}

// ================= BILDERNA =================
let ark = null, mork = null, redo = false; const SK = .5;
function framme() {
  if (!ark) { ark = new Image(); ark.onload = () => { mork = document.createElement('canvas'); mork.width = ark.naturalWidth * SK; mork.height = ark.naturalHeight * SK; const x = mork.getContext('2d'); x.drawImage(ark, 0, 0, mork.width, mork.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#04142a'; x.fillRect(0, 0, mork.width, mork.height); redo = true; }; ark.onerror = () => setTimeout(() => { ark = null; }, 5000); ark.src = window.VARLD.bild('twist/djur.webp'); }      // dålig uppkoppling: ett nytt försök om en stund
  return redo;
}
let ljusX = -.63, ljusY = -.78, lang = .9, styrka = 1;
function ljuset() { const L = window.KartNatur && window.KartNatur.LJ, D = window.DYGN; if (L) { ljusX = L.sol[0]; ljusY = L.sol[1]; styrka = L.styrka; } if (D && D.sol[1] > .02) lang = klamp(hypot(D.sol[0], D.sol[2]) / D.sol[1], .35, 1.5); }
function rita(ctx, namn, i, x, y, r, k, a, spegel) {      // en bild ur arket: de två ljusen blandas efter hur djuret är vänt mot solen (som i liv.js)
  if (a < .01) return; const A = ARK[namn], q = A.b[i], s = k / A.px, [w, h, dx, dy, vx, vy, hx, hy] = q; ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, spegel ? -s : s); if (hx === undefined) { ctx.globalAlpha = a; ctx.drawImage(ark, vx, vy, w, h, dx, dy, w, h); ctx.restore(); return; }
  const v = .5 + .5 * (ljusX * sin(r) - ljusY * cos(r)) * (spegel ? -1 : 1); if (v < .96) { ctx.globalAlpha = a; ctx.drawImage(ark, hx, hy, w, h, dx, dy, w, h); } if (v > .04) { ctx.globalAlpha = v < .96 ? a * v : a; ctx.drawImage(ark, vx, vy, w, h, dx, dy, w, h); } ctx.restore();
}
function skugga(ctx, namn, i, x, y, r, k, a, spegel) { if (a < .01) return; const A = ARK[namn], [w, h, dx, dy, vx, vy] = A.b[i], s = k / A.px; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, spegel ? -s : s); ctx.drawImage(mork, vx * SK, vy * SK, w * SK, h * SK, dx, dy, w, h); ctx.restore(); }
const duk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
let ringen = null, dis = null, fiskar = null, moln = null;
function smabilder() {
  ringen = duk(96, 96, x => { const g = x.createRadialGradient(48, 48, 0, 48, 48, 48); for (const [k, f] of [[0, '6,48,58,0'], [.44, '6,48,58,0'], [.54, '232,248,245,.38'], [.63, '6,48,58,.30'], [.74, '6,48,58,.12'], [.86, '240,251,250,.95'], [.93, '240,251,250,.35'], [1, '240,251,250,0']]) g.addColorStop(k, `rgba(${f})`); x.fillStyle = g; x.fillRect(0, 0, 96, 96); });
  dis = duk(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (let k = 0; k <= 8; k++) g.addColorStop(k / 8, `rgba(255,255,255,${(.8 * (1 - sstep(0, 1, k / 8))).toFixed(3)})`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  moln = duk(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let k = 0; k <= 10; k++) g.addColorStop(k / 10, `rgba(4,26,30,${(.9 * (1 - sstep(.15, 1, k / 10))).toFixed(3)})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  // en fisk uppifrån i åtta lägen av ett stjärtslag. Raden under är samma fisk i silver, som blixtrar till när den vänder sidan upp
  fiskar = duk(8 * 72, 2 * 30, x => { for (let i = 0; i < 16; i++) { const f = i % 8, v = sin(f / 8 * TAU); x.save(); x.translate(f * 72 + 36, (i >> 3) * 30 + 15); const mitt = u => v * 5.5 * (1 - u) ** 2 - v * 1.2 * u, bredd = u => 6.4 * (u < .3 ? .10 + .25 * u / .3 : u < .72 ? mix(.35, 1, sstep(.3, .72, u)) : Math.sqrt(max(0, 1 - ((u - .72) / .28) ** 2)));
    const lager = i > 7 ? [['rgba(225,240,236,.95)', .8]] : [['rgba(6,30,34,.34)', 1.5], ['rgba(5,24,28,.92)', .95]]; for (const [farg, t] of lager) { x.fillStyle = farg; x.beginPath(); for (let k = 0; k <= 16; k++) { const u = k / 16; x[k ? 'lineTo' : 'moveTo'](-27 + 57 * u, mitt(u) - bredd(u) * t); } for (let k = 16; k >= 0; k--) { const u = k / 16; x.lineTo(-27 + 57 * u, mitt(u) + bredd(u) * t); } x.closePath(); x.fill(); x.beginPath(); x.moveTo(-24, mitt(.06)); x.quadraticCurveTo(-30, mitt(-.05) - 3 * t, -35, mitt(-.16) - 5.5 * t); x.quadraticCurveTo(-31.5, mitt(-.1), -35, mitt(-.16) + 5.5 * t); x.quadraticCurveTo(-30, mitt(-.05) + 3 * t, -24, mitt(.06)); x.fill(); if (i < 8) { x.beginPath(); x.moveTo(12, mitt(.7) - 5 * t); x.lineTo(2, mitt(.55) - 10.5 * t); x.lineTo(4, mitt(.55) - 4 * t); x.moveTo(12, mitt(.7) + 5 * t); x.lineTo(2, mitt(.55) + 10.5 * t); x.lineTo(4, mitt(.55) + 4 * t); x.fill(); } } x.restore(); } });
}
const ring = (ctx, x, y, r, a) => { if (a > .01) { ctx.globalAlpha = min(1, a); ctx.drawImage(ringen, x - r, y - r, r * 2, r * 2); } };
// droppar och dimma ur ett frö: samma varje gång, och inget behöver sparas. t = sekunder sedan plasket, vid = hur brett det sprider sig
function plask(ctx, x, y, h, t, n, kraft, vid, fro, a, dim, stor = 1) {
  if (lugnt || t < 0) return; ctx.fillStyle = '#fff';
  for (let i = 0; i < n; i++) { const s = k => slump(fro, i, k), v = h + (s(1) - .5) * vid, f = kraft * mix(.35, 1, s(2)), vz = kraft * mix(.7, 1.5, s(3)), z = vz * t - 310 * t * t; if (z < 0) continue; ctx.globalAlpha = a * .9 * (1 - klamp(t / .9, 0, 1)); ctx.beginPath(); ctx.arc(x + cos(v) * f * t, y + sin(v) * f * t - z * .55, mix(3, 8, s(4)) * stor, 0, TAU); ctx.fill(); }
  if (dim) for (let i = 0; i < 6; i++) { const s = k => slump(fro, i, k + 20), v = h + (s(1) - .5) * vid * .7, d = kraft * (.15 + .5 * s(2)) * (1 - Math.exp(-t * 2.6)), r = (22 + 60 * s(3) * (.4 + t)) * stor; ctx.globalAlpha = a * dim * (1 - klamp(t / 1.6, 0, 1)) ** 1.5; ctx.drawImage(dis, x + cos(v) * d - r, y + sin(v) * d - r, r * 2, r * 2); }
}

// ---------------- stimmet ----------------
const ANTAL = 44;
const stimtal = new Map(); let fx = 0, fy = 0;
function slumpen(r, n) {      // varje fisks egna tal: banans radie, fart, vinkel och hur den vinglar. Räknas ut en gång för varje plats
  const id = r.i + '|' + n; let t = stimtal.get(id); if (t) return t; if (stimtal.size > 40) stimtal.clear();
  t = Array.from({ length: ANTAL }, (_, i) => { const s = k => slump(r.i, n, i, k), rad = 34 + 215 * Math.sqrt(s(1)); return { rad, w: (.62 - .30 * rad / 250) * r.hall, a: s(2) * TAU, b: s(3) * TAU, c: s(4) * TAU, d: s(5) * TAU, djup: s(6), f: s(9) }; }); stimtal.set(id, t); return t;
}
function fisken(q, o, T, cv, sv) {      // var en fisk är (fx, fy). De simmar runt varandra i en kvarn, några innanför och några utanför
  const a = o.a + o.w * T, u = o.rad * (1 + .16 * sin(T * .43 + o.b)), px = cos(a) * u, py = sin(a) * u * .74; fx = q.x + cv * px - sv * py + 16 * sin(T * .9 + o.c); fy = q.y + sv * px + cv * py + 16 * cos(T * .8 + o.d);
  if (q.tog && q.tog.t > 0) { const dx = fx - q.tog.x, dy = fy - q.tog.y, d = hypot(dx, dy) || 1, k = 150 * Math.exp(-d / 150) * min(1, q.tog.t * 5) * (1 - sstep(.6, 5, q.tog.t)); fx += dx / d * k; fy += dy / d * k; }
}
function ritaStim(ctx, r, q, T, a, natt, glans) {      // glans = bara blänken, som läggs ovanpå nattens mörker
  const v = T % 1e5 * .05 + r.i, cv = cos(v), sv = sin(v), m = ctx.getTransform(), K = m.a; T = T % 1e5;
  if (!glans) { ctx.save(); ctx.globalAlpha = .30 * a; ctx.translate(q.x, q.y); ctx.rotate(v); ctx.drawImage(moln, -340, -260, 680, 520); ctx.restore(); }
  for (const o of slumpen(r, q.n)) {
    const bl = mod(T * .21 + o.f * 7, 1) * 7, blank = sstep(0, .12, bl) * (1 - sstep(.12, .42, bl)); if (glans && blank < .05) continue;
    fisken(q, o, T, cv, sv); const x = fx, y = fy; fisken(q, o, T + .06, cv, sv); const dx = fx - x, dy = fy - y, k = (.86 + .62 * o.f) * (1 - .22 * o.djup) * K / (hypot(dx, dy) || 1), c = dx * k, s = dy * k, bild = floor(mod(T * (2.1 + o.f) + o.f * 8, 1) * 8); ctx.setTransform(c, s, -s, c, K * x + m.e, K * y + m.f);
    if (!glans) { ctx.globalAlpha = a * (.68 - .38 * o.djup); ctx.drawImage(fiskar, bild * 72, 0, 72, 30, -36, -15, 72, 30); } if (blank > .05 && (glans || natt < .5)) { ctx.globalAlpha = a * blank * (glans ? .55 : .7) * (1 - .6 * o.djup); ctx.drawImage(fiskar, bild * 72, 30, 72, 30, -36, -15, 72, 30); }
  }
  ctx.setTransform(m);
  if (!glans && !lugnt) for (let i = 0; i < 3; i++) { const p = 2.6 + i * .7, n = floor(T / p), t = T / p - n, v = slump(r.i, n, i) * TAU, d = 230 * Math.sqrt(slump(r.i, n, i, 2)); ring(ctx, q.x + cos(v) * d, q.y + sin(v) * d, 8 + 58 * (1 - (1 - t) ** 1.6), a * .5 * (1 - t) ** 1.3); }      // de nosar mot ytan
}
function ritaHast(ctx, p, T, a) {
  const { x, y, h, niva, k } = p, u = niva / UNDER, N = ARK.hskugga; rita(ctx, 'hskugga', 0, x + 3, y + 4, h, k * (1.02 - .06 * u), a * mix(.80, .42, sstep(.2, 1, u)));
  if (niva < UNDER) { const bild = p.gap > .06 ? ['hgap', min(6, floor(p.gap * 6.99))] : niva >= .5 ? ['hsjunk', min(4, round(niva) - 1)] : abs(p.blick) > .1 ? ['hsving', min(2, floor(abs(p.blick) / .5 * 3.2)) , p.blick < 0] : ['hvila', p.ora], tona = niva > 5 ? 6 - niva : 1; rita(ctx, bild[0], bild[1], x, y, h, k, a * tona, bild[2]); }
}

// ---------------- varje bild ----------------
let fore = 0, T = 0, dt = 0, synliga = [], stim = [], ornar = [];
function stega(t, b, nar) {      // nar(g) = är gruppen i närheten?
  if (t === fore) return; dt = klamp(t - fore, 0, .1); fore = t; T = klocka(); synliga = []; const B = batar(b);
  for (const g of grupper) if (nar(g) && oppen(g)) { uppdateraGrupp(g, T, dt, b, B); synliga.push(g); } else g.F = null;
}
const TWIST = window.TWIST = {
  under(ctx, t, b) {
    if (b.zoom >= 2) return; stega(t, b, g => syns(b, g.x, g.y, g.r + 700)); stim = []; ornar = []; const a = nara(b), natt = morker();
    for (const r of MOTT) if (oppet(r.o)) { for (const q of stimmet(r, T)) if (syns(b, q.x, q.y, 420)) stim.push([r, q]); if (vaken() > .01) { const [n, s] = lagetNu(r, T), q = passet(r, n), nar = syns(b, ...(s < q.resa ? [(q.A[0] + q.B[0]) / 2, (q.A[1] + q.B[1]) / 2] : q.B), s < q.resa ? q.D / 2 + 1400 : 1200); if (nar) ornar.push([r, flyger(r, T)]); } }
    if (!synliga.length && !stim.length && !stank.length && !ornar.length || !framme()) return; if (!ringen) smabilder(); ljuset(); ctx.save();
    for (const [r, q] of stim) ritaStim(ctx, r, q, T, a * q.a * (1 - .35 * natt), natt, false);
    for (const g of synliga) for (const f of g.F) { const p = f.plats, t = p.sedan; if (t < 2.4 && p.niva < 5) { const n = p.k * 9.6; ring(ctx, p.x + cos(p.h) * n * .3, p.y + sin(p.h) * n * .3, (60 + 150 * (1 - (1 - t / 2.4) ** 1.6)) * p.k / KNAPP, a * .30 * p.kraft * (1 - t / 2.4) ** 1.3); } }
    for (const q of stank) { q.t += dt; ring(ctx, q.x, q.y, 70 + 190 * (1 - (1 - q.t / 2) ** 1.6), a * .55 * max(0, 1 - q.t / 2) ** 1.3); } stank = stank.filter(q => q.t < 2);
    for (const under of [true, false]) for (const g of synliga) for (const f of g.F) if (f.plats.niva >= UNDER === under && syns(b, f.plats.x, f.plats.y, 260)) ritaHast(ctx, f.plats, T, a);
    for (const g of synliga) g.F.forEach((f, i) => { const p = f.plats; if (p.sedan < 1.7 && p.niva < 4.5 && syns(b, p.x, p.y, 260)) { const n = p.k * 10.6; plask(ctx, p.x + cos(p.h + p.blick) * n, p.y + sin(p.h + p.blick) * n, p.h + p.blick, p.sedan, 12, 118 * p.kraft * p.k / KNAPP, 1.5, g.i * 10 + i, a * min(1, .4 + p.kraft * .4), .34 * p.kraft); } });      // de frustar när de andas ut
    for (const [r, f] of ornar) if (f.sedan < 2.6) { const [n, s] = lagetNu(r, T), q = passet(r, n), d = s - q.resa - f.sedan, [x, y] = banan(r, n, q.resa + d), t = f.sedan; for (const [f0, r1, k] of [[0, 210, .75], [.18, 150, .5], [.4, 260, .3]]) if (t > f0) ring(ctx, x, y, 14 + r1 * (1 - (1 - min(1, (t - f0) / 2)) ** 1.6), a * k * max(0, 1 - (t - f0) / 2) ** 1.2); plask(ctx, x, y, f.h, t, 40, 290, TAU, n, a, .75, 1.35); }      // örnen tog en fisk
    ctx.restore();
  },
  rita(ctx, t, b) {      // ovanpå nattens mörker: stimmets blänk i månljuset, och flodhästarnas ögon som glimmar i båtens ljus
    const natt = morker(), a = nara(b) * sstep(.4, .9, natt); if (a < .02 || b.zoom >= 2 || !redo || !ringen) return; ctx.save();
    for (const [r, q] of stim) ritaStim(ctx, r, q, T, a * q.a, natt, true);
    for (const g of synliga) g.F.forEach((f, i) => { const p = f.plats, d = hypot(p.x - b.bat.x, p.y - b.bat.y), k = a * (1 - sstep(700, 1700, d)); if (k < .02 || p.niva > 4 || p.gap > .3) return; const blink = mod(T + slump(g.i, i, 30) * 9, 6.3) < .16 ? 0 : 1; for (const s of [1, -1]) { const u = 5.5 * p.k, v = s * 1.6 * p.k, h = p.h + p.blick * .8, x = p.x + cos(h) * u - sin(h) * v, y = p.y + sin(h) * u + cos(h) * v; ctx.globalAlpha = k * blink; ctx.fillStyle = 'rgba(255,196,120,.9)'; ctx.beginPath(); ctx.arc(x, y, 5.2, 0, TAU); ctx.fill(); ctx.globalAlpha = k * .4 * blink; ctx.drawImage(dis, x - 20, y - 20, 40, 40); } });
    ctx.restore();
  },
  over(ctx, t, b) {
    const v = vaken(), a = nara(b) * v; if (a < .01 || b.zoom >= 2 || !ornar.length || !redo) return; ctx.save(); const regn = window.VADER ? window.VADER.regn : 0;
    for (const [, f] of ornar) { const h = f.z * HOJD * lang; skugga(ctx, f.bild[0], f.bild[1], f.x - ljusX * h, f.y - ljusY * h, f.h, STORLEK * (1 + .2 * f.z) * .95, a * .34 * min(1, styrka) * (1 - .25 * f.z) * (1 - .7 * regn), f.spegel); }
    for (const [, f] of ornar) if (syns(b, f.x, f.y, 320)) rita(ctx, f.bild[0], f.bild[1], f.x, f.y, f.h, STORLEK * (1 + .22 * f.z), a, f.spegel);
    ctx.restore();
  },
  // under örnen nappar det snabbare och lite finare. Platsen gäller hela kastet, även om örnen flyger vidare
  plats(p, x, y) { return under_orn(x, y) ? { niva: 'vanlig', namn: 'Vanlig plats', ...p, napp: (p && p.napp || 1) * BONUS.napp, storlek: (p && p.storlek || 1) * BONUS.storlek, orn: true } : p; },
  vikt(om, pl) { if (!pl || !pl.orn || !om || !om.lista) return () => 1; const r = Object.fromEntries(om.lista.map(x => [x.art.id, x.r])); return id => BONUS.art[r[id]] || 1; },
  // i 3D-vyn: örnen kretsar framför en och dyker som på kartan, stimmet syns som mörka skuggor runt flötet, och flodhästarna ligger där de ligger på kartan
  bygg3D(THREE, w) {
    const { scene, speglad, plaska, tona, U } = w, grupp = new THREE.Group(); scene.add(grupp); let klart = false, orn = null, fisk = null; const hastar = [], dimma = [], V = Math.exp;
    const puffa = (x, z, v, k) => { const m = dimma.find(m => m.t > 2); if (m) Object.assign(m, { t: 0, x, z, v, k }); };
    const bygg = (lista, hel, data, former) => {      // punkterna i filen är x framåt, y åt sidan och z upp
      const { n, i, vid } = hel, jamn = x => x + 3 & ~3, P = (k) => { const q = new Int16Array(data, lista + vid + k * jamn(n * 6), n * 3), ut = new Float32Array(n * 3); for (let j = 0; j < n * 3; j += 3) { ut[j] = q[j] / 1000; ut[j + 1] = q[j + 2] / 1000; ut[j + 2] = -q[j + 1] / 1000; } return new THREE.BufferAttribute(ut, 3); }, start = lista + vid + former * jamn(n * 6);
      const g = new THREE.BufferGeometry(), f = new Uint8Array(data, start, n * 3), c = new Float32Array(n * 3); for (let j = 0; j < c.length; j++) c[j] = f[j] / 255; g.setAttribute('position', P(0)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(data, start + jamn(n * 3), i), 1)); g.computeVertexNormals(); if (former > 1) g.morphAttributes.position = Array.from({ length: former - 1 }, (_, k) => P(k + 1)); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.5; return g;
    };
    fetch(window.VARLD.bild('twist/djur.bin')).then(r => r.ok ? r.arrayBuffer() : null).then(d => {
      if (!d) return; const n = new Uint32Array(d, 0, 1)[0], L = JSON.parse(new TextDecoder().decode(new Uint8Array(d, 4, n))), mat = f => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, color: new THREE.Color(f, f, f) }), M = [mat(1.35), mat(1.5)], ny = (g, m) => { const o = speglad(new THREE.Mesh(g, m)); o.rotation.order = 'YZX'; o.visible = false; grupp.add(o); return o; };
      orn = ny(bygg(4 + n, L.orn, d, 3), M[0]); orn.scale.setScalar(.17); fisk = speglad(new THREE.Mesh(bygg(4 + n, L.fisk, d, 1), M[0])); orn.add(fisk); const g = bygg(4 + n, L.hast, d, 2); for (let i = 0; i < 8; i++) hastar.push(ny(g, M[1])); klart = true;
    }).catch(() => {});
    const ringTex = new THREE.CanvasTexture((ringen || smabilder(), ringen)), ringar = [], ringa = (x, z, r, a) => { const q = ringar.find(q => q.t > q.lang); if (q) Object.assign(q, { t: 0, x, z, r, a, lang: 2.2 }); };
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), tona(new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, opacity: 0 }))); m.visible = false; m.renderOrder = 1; grupp.add(m); ringar.push({ m, t: 9, lang: 1 }); }
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), tona(new THREE.MeshBasicMaterial({ map: w.prick, transparent: true, depthWrite: false, opacity: 0 }))); m.visible = false; grupp.add(m); dimma.push({ m, t: 9 }); }
    const fiskTex = new THREE.CanvasTexture(duk(72, 30, x => x.drawImage(fiskar, 0, 0, 72, 30, 0, 0, 72, 30))), SKUGGOR = 18, sk = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, .42).rotateX(-PI / 2), tona(new THREE.MeshBasicMaterial({ map: fiskTex, transparent: true, depthWrite: false, opacity: .5 })), SKUGGOR); sk.renderOrder = 1; sk.frustumCulled = false; sk.visible = false; grupp.add(sk); const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), P0 = new THREE.Vector3(), S0 = new THREE.Vector3(), UPP = new THREE.Vector3(0, 1, 0);
    let vidStod = null, mitt = null, bort = 19, nick = 0, vik = 1, z0 = 1, tog = 99, dju = 0;
    return { get orn() { return orn; }, hastar, sk, uppdatera(t, { p, stod, fas }) {
      const b = window.__bat, inne = p > .3 && !!stod; grupp.visible = inne; if (!inne) { vidStod = null; dju = 0; return; } stega(t, b, g => hypot(g.x - b.bat.x, g.y - b.bat.y) < g.r + 2600); const ca = cos(stod.a), sa = sin(stod.a), natt = morker(), pl = b.fiske.plats;
      if (vidStod !== stod) { vidStod = stod; const u = under_orn(b.bat.x, b.bat.y, T); mitt = u && { x: u.s.x, y: u.s.y }; bort = 19; while (bort > 11 && b.strand((stod.x + ca * bort) / U, (stod.y + sa * bort) / U) * U < 4) bort--; }      // ligger man under örnen kretsar den rakt framför, i lite mindre cirklar, så att den syns
      // örnen
      const v = vaken(); if (klart) {
        let bast = null; if (v > .02) for (const r of MOTT) if (oppet(r.o) && r.L.some(q => hypot(q[0] - b.bat.x, q[1] - b.bat.y) < 5000)) { const f = flyger(r, T); f.X = f.x * U; f.Z = f.y * U; if (mitt) { const dx = f.x - mitt.x, dy = f.y - mitt.y, q = U * mix(.52, 1, sstep(R, R * 6, hypot(dx, dy))); f.X = stod.x + ca * bort + dx * q; f.Z = stod.y + sa * bort + dy * q; } const d = hypot(f.X - stod.x, f.Z - stod.y); if (d < 120 && (!bast || d < bast.d)) bast = { f, d }; }
        orn.visible = !!bast; if (bast) {
          const { f } = bast, y = .35 + 5.8 * f.z + (1 - v) * 30 + .25 * sin(T * .7), k = 1 - V(-dt * 7), mot = f.bild[0] === 'otar' ? .35 : klamp((f.z - z0) / max(dt, .008) * .55, -1, .5); if (dt > 0) z0 = f.z; nick += (mot - nick) * k; vik += (1 - .42 * f.vikt - vik) * k; orn.position.set(f.X, y, f.Z); orn.rotation.set(f.lut, -f.h, nick); orn.scale.set(.17, .17, .17 * vik);
          const s = f.slag < 0 ? .12 * sin(T * 1.3) : cos(f.slag * TAU); orn.morphTargetInfluences[0] = max(0, s); orn.morphTargetInfluences[1] = max(0, -s); fisk.visible = f.fisk; if (f.sedan < .4 && tog > 1) { tog = 0; const { x, z } = orn.position; plaska(x, .05, z, 60, 1.5); plaska(x, .05, z, 40, 2.3); puffa(x, z, f.h, 1.1); ringa(x, z, 4.6, .8); ringa(x, z, 2.8, .7); } if (f.sedan > 1) tog = 9;
        }
        // flodhästarna
        let i = 0; for (const g of synliga) for (const [j, q] of g.F.entries()) { const e = q.plats, x = e.x * U, z = e.y * U, d = hypot(x - stod.x, z - stod.y), framfor = (x - stod.x) * ca + (z - stod.y) * sa; if (e.niva > 5.7 || d > 75 || framfor < -6 || i >= hastar.length) continue; const o = hastar[i++], s = .245 * e.k / KNAPP; o.visible = true; o.scale.setScalar(s); o.position.set(x, (.85 - min(e.niva, 5) * .36 - max(0, e.niva - 5) * 3 + .06 * sin(T * 1.1 + j * 2)) * s, z); o.rotation.set(.015 * sin(T * .8 + j), -(e.h + e.blick * .25), .02 * sin(T * .9 + j * 3)); o.morphTargetInfluences[0] = e.gap;
          if (e.sedan < .12 && !(q.frust > T - 1)) { q.frust = T; const nx = x + cos(e.h) * 9.6 * s, nz = z + sin(e.h) * 9.6 * s; plaska(nx, .35, nz, 16, 1.1 * e.kraft); puffa(nx, nz, e.h, e.kraft); ringa(x, z, 6 * s / .245, .35); } }
        for (; i < hastar.length; i++) hastar[i].visible = false;
      }
      for (const q of dimma) { q.t += dt; q.m.visible = q.t < 1.8; if (!q.m.visible) continue; const u = q.t / 1.8, r = (.5 + 1.9 * (1 - (1 - u) ** 2)) * q.k; q.m.position.set(q.x + cos(q.v) * u * .9, .55 + u * .7, q.z + sin(q.v) * u * .9); q.m.scale.set(r, r * .8, 1); q.m.quaternion.copy(w.kamera.quaternion); q.m.material.opacity = .30 * (1 - u) ** 1.4 * sstep(0, .12, u); }
      for (const q of ringar) { q.t += dt; q.m.visible = q.t < q.lang; if (!q.m.visible) continue; const u = q.t / q.lang; q.m.position.set(q.x, .014, q.z); q.m.scale.setScalar(.3 + q.r * (1 - (1 - u) ** 1.8)); q.m.material.opacity = q.a * (1 - u) ** 1.4; }
      // stimmet runt flötet
      const mal = pl && pl.orn && fas !== 'upp' && fas !== 'fangst' ? 1 : 0; dju += (mal - dju) * (1 - V(-dt * 1.4)); sk.visible = dju > .02 && p > .7; if (sk.visible) { sk.material.opacity = .55 * dju * (1 - .3 * natt); const cx = stod.x + ca * 8.6, cz = stod.y + sa * 8.6, Tk = T % 1e5; for (let i = 0; i < SKUGGOR; i++) { const s = k => slump(i, k, 5), r = 1.1 + 4.6 * s(1), v = (.5 - .055 * r) * (s(2) < .85 ? 1 : -1), a = s(3) * TAU + v * Tk, R1 = r * (1 + .18 * sin(Tk * .5 + s(4) * TAU)), l = .62 + .5 * s(5); P0.set(cx + cos(a) * R1, .016 + i * .0006, cz + sin(a) * R1); Q.setFromAxisAngle(UPP, -(a + (v > 0 ? PI / 2 : -PI / 2) + .16 * sin(Tk * 5 + i))); S0.set(l, 1, l * (1 + .1 * sin(Tk * 6 + i))); sk.setMatrixAt(i, Mx.compose(P0, Q, S0)); } sk.instanceMatrix.needsUpdate = true; }
    } };
  },
  // i konsolen: prova('orn') flyttar båten till närmaste örn, prova('flodhast') till närmaste grupp. sekunder = hoppa framåt i tiden
  prova(vad, sekunder = 0) {
    flytt += sekunder; const b = window.__bat, T = klocka(), alla = vad === 'flodhast' ? grupper.map(g => [g.x + g.r + 330, g.y]) : MOTT.filter(r => oppet(r.o)).map(r => { const [n, s] = lagetNu(r, T), q = passet(r, n), L = Array.from({ length: 12 }, (_, k) => [q.B[0] + 330 * cos(k * PI / 6), q.B[1] + 330 * sin(k * PI / 6)]).sort((a, c) => b.strand(...c) - b.strand(...a))[0]; return [...L, q.resa - s]; });
    const p = alla.sort((p, q) => hypot(p[0] - b.bat.x, p[1] - b.bat.y) - hypot(q[0] - b.bat.x, q[1] - b.bat.y))[0]; if (p[2] > 0 && vad !== 'flodhast') flytt += p[2]; if (vad) { b.bat.x = b.kam.x = p[0]; b.bat.y = b.kam.y = p[1]; b.bat.v = 0; } return p;
  },
  BONUS, NARA, PASS, ORNAR, HASTAR, ARK, klocka, MOTT, grupper, flyger, stimmet, enligt, uppdateraGrupp, batar, passet, lagetNu, under_orn, SKRAM, KNAPP, UNDER, get synliga() { return synliga; }, tid(ms) { flytt = ms; },
};
})();
