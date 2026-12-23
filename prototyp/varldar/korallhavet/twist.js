// ================= KORALLHAVETS PÅHITT: djuphavet som lyser =================
// Långt nere i vattnet syns svaga ljus: prickar som blinkar till, maneter, stim av lanternfiskar, långa lysande band och, där det är riktigt djupt, hela silhuetter.
// De syns bäst på natten och där det är djupast. Bättre spön når djupare av sig själva: då syns fler och större ljus, och arter som lever djupt nappar oftare där det är djupt.
// I början, på grunt vatten, är det mareld på natten: båtens svall och flötets plask lyser blått, och korallerna glöder svagt.
// Var allt är räknas ur serverns klocka (DYGN), så att alla ser samma djur. Bilderna är räknade fram i twist/korall_ljus.py.
// Prova i konsolen: TWIST.prova('djup') flyttar båten till närmaste djupa vatten, och TWIST.prova('djup', 10) räknar som om man hade spö nummer 10.
(() => {
const ARK = {"prick":[32,32,[352,1400]],"lykta":[75,30,[922,1400],[999,1400],[1076,1400],[1153,1400],[1230,1400],[1307,1400],[1384,1400],[0,1502]],"yxfisk":[65,32,[386,1400],[453,1400],[520,1400],[587,1400],[654,1400],[721,1400],[788,1400],[855,1400]],"manet":[215,165,[846,192],[1063,192],[1280,192],[0,384],[217,384],[434,384],[651,384],[868,384],[1085,384],[0,551],[217,551],[434,551]],"blackfisk":[280,125,[651,551],[933,551],[1215,551],[0,718],[282,718],[564,718],[846,718],[1128,718]],"huggorm":[350,100,[422,1186],[774,1186],[1126,1186],[0,1298],[352,1298],[704,1298],[1056,1298],[0,1400]],"drakfisk":[420,110,[936,845],[0,962],[422,962],[844,962],[0,1074],[422,1074],[844,1074],[0,1186]],"marulk":[280,190,[0,0],[282,0],[564,0],[846,0],[1128,0],[0,192],[282,192],[564,192]],"korall":[115,115,[0,845],[117,845],[234,845],[351,845],[468,845],[585,845],[702,845],[819,845]]};
const { PI, cos, sin, hypot, min, max, floor, abs, atan2 } = Math, TAU = PI * 2;
const klamp = (x, a, b) => max(a, min(b, x)), sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, mod = (a, n) => ((a % n) + n) % n;
const slump = (...tal) => { let h = 0x9e3779b9; for (const n of tal) { h = Math.imul(h ^ (n | 0), 0x85ebca6b); h = Math.imul(h ^ h >>> 13, 0xc2b2ae35); h ^= h >>> 16; } h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); return ((h ^ h >>> 13) >>> 0) / 4294967296; };      // samma tal ger alltid samma slump
const lugnt = matchMedia('(prefers-reduced-motion:reduce)').matches, morker = () => window.DYGN ? window.DYGN.morker : 0;
const nara = b => klamp(2 - b.zoom, 0, 1);      // allt tonas bort när kameran zoomar in för att fiska
const syns = (b, x, y, m) => abs(x - b.kam.x) < b.W / 2 / b.skala + m && y > b.kam.y - b.CY / b.skala - m && y < b.kam.y + (b.H - b.CY) / b.skala + m;

// ---------------- klockan: sekunder, samma för alla spelare (som i Afrikas twist.js) ----------------
let fel = 0, felVid = -1e9, flytt = 0;
function klocka() {
  const D = window.DYGN, t = Date.now(); if (abs(t - felVid) > 4000) { felVid = t; try { fel = +localStorage.getItem('fiske-klocka') || 0; } catch (e) {} }
  if (D.prova !== null && D.prova !== undefined) return t / 1000 + flytt;      // fryst klockslag när man provar: djuren ska röra sig ändå
  const m = D.minuterTill(D.tid, D.SOLUPP); return (Math.round(((t + fel) / 6e4 - m) / D.MINUTER) * D.MINUTER + m) * 60 + flytt;
}

// ================= HUR DJUPT DET ÄR, OCH VAD SOM LEVER DÄR =================
// Djupt räknas i förhållande till området: även lagunen har hålor där det är djupare än runt omkring. [så djupt (djupVid) börjar det, så djupt är det som djupast, arterna som
// lever djupt eller lyser]. Alla arter finns i områdets egen lista på kartan, och alla går att få utan djup också
const DJUPT = Object.fromEntries(Object.entries({
  lagunen: [.26, .36, 'gulmullus rodaxlad epaletthaj stenfisk'],
  sandrevlan: [.12, .19, 'flundra leopardvar tradgardsal maskrocka gitarrocka zebrahaj'],
  mangroven: [.20, .32, 'glasfisk mangrovesnapper tarpon tjurhaj sagrocka'],
  clownrevet: [.27, .38, 'neonfroken korallmal pyjamas banggai clowngrodfisk'],
  sjograsangen: [.24, .31, 'natkantnal trumpetare korallmal alligatornal kohorn'],
  atollen: [.34, .48, 'blasnapper puckelsnapper storogbrax svartfenshaj ornrocka jattetrevally'],
  koralltorget: [.29, .40, 'vagabond pincettfisk vimpelfisk kejsarfisk slangkaft mandarinfisk'],
  vulkanon: [.48, .70, 'kronhusar soldatfisk juvelabborre djavulsfisk zebramurana eldhok'],
  skeppsvraket: [.53, .64, 'strimkardinal soldatfisk svepare storoga jattemurana bandmurana potatis jatteabborre'],
  yttrerevet: [.68, .90, 'pyramid purpurfan jobfisk manabborre segelsnapper grarevhaj hundtand'],
  hajpasset: [.70, .87, 'storogtrevally grarevhaj silverspets hammarhaj skoterskehaj tjurhaj tigerhaj'],
  storabarriaren: [.68, .82, 'guldsnapper monokel rainford sapabborre sexband panter jatteabborre'],
  blahalet: [.30, .95, 'blixtfisk soldatfisk blodhusar svepare brotula kometfisk pilspets flamsnapper djupsnapper tjurhuvudhaj ravhaj'],
  oppnahavet: [.72, .97, 'havstagg havstryckar sugfisk cigarrhaj glansfisk svardfisk storogtonfisk valhaj'],
  djuphavsbranten: [.75, .98, 'yxfisk lanternfisk borstmun stralkastare lykthaj kardinal huggorm svartdrake stoppljus piskmarulk trippelmarulk cigarrhaj'],
  djuphavsgraven: [.80, .99, 'yxfisk lanternfisk borstmun stralkastare huggorm svartdrake trippelmarulk stoppljus piskmarulk cigarrhaj djupmarulk fotbollsfisk pelikanal'],
}).map(([id, [a, b, arter]], i) => [id, { a, b, i, arter: arter.split(' ').map(x => 'ko_' + x) }]));
const omr = (x, y) => { const o = window.omradeVid(x, y); return o && DJUPT[o.id] || null; };
const djupet = (x, y, o = omr(x, y)) => o ? klamp((window.djupVid(x, y) - o.a) / (o.b - o.a), 0, 1) : 0;      // 0 = inte djupt, 1 = så djupt det blir i området
// hur långt ner man når: 0 med det första spöet, 1 med det bästa
let provspo = 0; function racker() { if (provspo) return klamp((provspo - 1) / 15, 0, 1); const u = window.Fiske && window.Fiske.utrustning ? window.Fiske.utrustning().spo : '', m = /^ko_spo(\d+)$/.exec(u); return m ? klamp((m[1] - 1) / 15, 0, 1) : 0; }
// Fisket: de djupa arterna blir vanligare ju djupare det är och ju längre ner spöet når, mest på natten. Varje sällsynthet för sig hålls minst lika vanlig som förut, så att
// de vanliga djupa arterna aldrig tränger undan de fina. Inget tal är under 1
const LYFT = { v: 1, o: 1.15, s: 1.32, m: 1.32, l: 1.32 }, NAPP = .09;
function vikterna(om, d, q, natt) {
  const D = DJUPT[om.id]; if (!D || !(d > 0)) return () => 1; const djup = 1 + d * (.45 + 1.0 * q) * mix(.7, 1, natt), kraft = d * (.55 + .45 * q), S = {}, N = {}, dygn = window.DYGN ? window.DYGN.vikt(om.lista) : () => 1, F = window.Fiske, bete = F && F.utrustning && (F.BETEN[F.utrustning().bete] || {}).arter || {};
  for (const x of om.lista) { const f = D.arter.includes(x.art.id) ? djup : 1, p = x.vikt * dygn(x.art.id) * (bete[x.art.id] || 1); S[x.r] = (S[x.r] || 0) + p; N[x.r] = (N[x.r] || 0) + p * f; }
  const rad = 'vosml'.split('').filter(r => S[r] > 0), hojd = r => N[r] / S[r], bas = max(...rad.map(r => hojd(r) / (1 + (LYFT[r] - 1) * kraft))), ut = {}; for (const x of om.lista) ut[x.art.id] = (D.arter.includes(x.art.id) ? djup : 1) * bas * (1 + (LYFT[x.r] - 1) * kraft) / hojd(x.r); return id => max(1, ut[id] || 1);
}

// ================= DJUREN I DJUPET =================
// Havet är delat i rutor med tre platser i varje. På varje plats simmar ett djur runt i några minuter och tonas sedan bort, och ett nytt kommer. krav = så långt ner måste
// spöet nå för att man ska se det (annars syns bara några prickar), plats = så långt bort i världen måste man vara (områdets nummer, 0-15)
const SORT = [
  { n: 'moln', krav: 0, omr: 0, antal: 3 }, { n: 'stim', krav: 0, omr: 0, antal: 3, bild: 'lykta', av: 10 }, { n: 'manet', krav: 0, omr: 0, antal: 3, k: 1 }, { n: 'band', krav: .05, omr: 0, antal: 2, av: 30 }, { n: 'stim', krav: .12, omr: 4, antal: 2, bild: 'yxfisk', av: 11 },
  { n: 'manet', krav: .2, omr: 5, antal: 1, k: 1.9 }, { n: 'fisk', krav: .2, omr: 3, antal: 2, bild: 'blackfisk', k: .85 }, { n: 'fisk', krav: .4, omr: 8, antal: 2, bild: 'huggorm', k: 1 }, { n: 'fisk', krav: .5, omr: 9, antal: 2, bild: 'drakfisk', k: 1.05 },
  { n: 'fisk', krav: .55, omr: 11, antal: 2, bild: 'marulk', k: .95 }, { n: 'band', krav: .6, omr: 9, antal: 2, av: 46 }, { n: 'fisk', krav: .8, omr: 12, antal: 1, bild: 'blackfisk', k: 2.1 },
];
const RUTA = 1350, LIV = 210, djuren = new Map();
const valj = SORT.map((_, i) => i).flatMap(i => Array(SORT[i].antal).fill(i));      // vanligare djur ligger flera gånger i listan
function djuret(cx, cy, k, T) {      // djuret på plats k i ruta (cx, cy) just nu, eller null. Räknas ut en gång och sparas
  const u = T / LIV + slump(cx, cy, k, 1), n = floor(u), id = cx + ',' + cy + ',' + k; let q = djuren.get(id); if (q && q.nr === n) return q.finns ? q : null;
  if (djuren.size > 900) djuren.clear(); const s = i => slump(cx, cy, k, n, i), x = (cx + s(2)) * RUTA, y = (cy + s(3)) * RUTA, o = omr(x, y), d = djupet(x, y, o); q = { nr: n, finns: false, x, y, d }; djuren.set(id, q); if (d < .12 || window.__bat.strand(x, y) < 200) return null;
  const kan = valj.filter(i => SORT[i].omr <= o.i), sort = SORT[kan[floor(s(4) * kan.length)]], langsam = sort.n === 'manet' ? .35 : sort.n === 'band' ? .5 : sort.n === 'moln' ? .3 : 1, r = mix(170, 420, s(5)) * (sort.n === 'manet' || sort.n === 'moln' ? .5 : 1);
  return Object.assign(q, { finns: true, sort, fro: floor(s(6) * 1e6), rx: r, ry: r * mix(.45, .9, s(7)), v: s(8) * TAU, w: (s(9) < .5 ? -1 : 1) * mix(34, 58, s(10)) * langsam / r, fas: s(11) * TAU, rang: s(12), djup: s(13), ljus: 0, nu: d, sett: -1e9 });
}
const plats = (q, t) => { const a = q.fas + q.w * t, c = cos(q.v), s = sin(q.v), u = q.rx * cos(a), v = q.ry * sin(a); return [q.x + c * u - s * v, q.y + s * u + c * v]; };      // en lång oval
const rikt = (q, t) => { const [a, b] = plats(q, t - .1), [c, d] = plats(q, t + .1); return atan2(d - b, c - a); };

// ---------------- bilderna ----------------
let ark = null, redo = false, sken = null, svart = null, bla = null; const duk = (farg, styrka, f) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (let k = 0; k <= 10; k++) g.addColorStop(k / 10, `rgba(${farg},${(styrka * (1 - sstep(f, 1, k / 10))).toFixed(3)})`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; };
function framme() { if (!ark) { ark = new Image(); ark.onload = () => { sken = duk('60,190,255', .5, 0); svart = duk('2,10,34', .62, .1); bla = duk('120,240,255', .85, 0); redo = true; }; ark.onerror = () => setTimeout(() => { ark = null; }, 5000); ark.src = window.VARLD.bild('twist/ljus.webp'); } return redo; }
let K = 1, ME = 0, MF = 0;      // skärmen: skala och var kartans nollpunkt är. Att sätta matrisen själv är snabbare än save och restore för varje prick
const skarm = ctx => { const m = ctx.getTransform(); K = m.a; ME = m.e; MF = m.f; return m; };
function bild(ctx, namn, i, x, y, h, k, a) { if (a < .012) return; const A = ARK[namn], w = A[0], v = A[1], [sx, sy] = A[2 + i], c = cos(h) * k * 2 * K, s = sin(h) * k * 2 * K; ctx.setTransform(c, s, -s, c, K * x + ME, K * y + MF); ctx.globalAlpha = min(1, a); ctx.drawImage(ark, sx, sy, w, v, -w / 2, -v / 2, w, v); }      // arket har en halv bildpunkt per världsenhet
function prick(ctx, x, y, r, a) { if (a < .015) return; const [sx, sy] = ARK.prick[2]; ctx.globalAlpha = min(1, a); ctx.drawImage(ark, sx, sy, 32, 32, x - r, y - r, r * 2, r * 2); }      // r = hela skenets radie
const blink = (t, fart, f) => { const u = mod(t * fart + f, 1); return u < .08 ? u / .08 : Math.exp(-(u - .08) * 7); };      // tänds snabbt och slocknar långsamt, som mareld

const tal = q => q.tal || (q.tal = Float32Array.from({ length: 200 }, (_, i) => slump(q.fro, i / 10 | 0, i % 10)));      // djurets egna slumptal, tio för varje prick eller fisk
function ritaMoln(ctx, q, x, y, t, a, n) { const L = tal(q); for (let i = 0; i < n; i++) { const s = k => L[i * 10 + k], b = .16 + .84 * blink(t, .10 + .16 * s(1), s(2)), v = s(3) * TAU + t * .03, r = 210 * Math.sqrt(s(4)); prick(ctx, x + cos(v) * r * 1.3, y + sin(v) * r, 13 + 17 * s(5), a * b); } }
function ritaBand(ctx, q, x, y, t, a, n) {      // en kolonimanet: ett långt band av ljus som slingrar sig, med en ljus klocka främst. Ljuset vandrar längs bandet
  const h = rikt(q, t), steg = 21, lat = q.fro % 7; let px = x, py = y, v = h + PI; ctx.setTransform(K, 0, 0, K, ME, MF); ctx.globalAlpha = a * .5; ctx.drawImage(sken, x - 60, y - 60, 120, 120); for (const i of [0, 1, 2]) prick(ctx, x + cos(h + i * 2.1) * 15, y + sin(h + i * 2.1) * 15, 30, a * .9);
  for (let i = 1; i < n; i++) { v = h + PI + .75 * sin(i * .16 - t * .42 + lat) + .35 * sin(i * .37 - t * .3); px += cos(v) * steg; py += sin(v) * steg; const g = .34 + .66 * sstep(.55, 1, .5 + .5 * sin(i * .33 - t * 1.5 + lat)), sida = (i % 2 ? 1 : -1) * 6; prick(ctx, px - sin(v) * sida, py + cos(v) * sida, i % 5 ? 19 : 30, a * g * (1 - .55 * i / n)); }
}
function ritaStim(ctx, q, x, y, t, a, sort, n) { const L = tal(q), h = rikt(q, t), c = cos(h), s = sin(h); for (let i = 0; i < n; i++) { const r = k => L[i * 10 + k], u = (r(1) - .5) * 330 + 22 * sin(t * .5 + r(2) * TAU), v = (r(3) - .5) * 190 + 16 * cos(t * .6 + r(4) * TAU), ll = .55 + .45 * blink(t, .16, r(5)); bild(ctx, sort.bild, floor(mod(t * (1.5 + r(6)) + r(7) * 8, 1) * 8), x + c * u - s * v, y + s * u + c * v, h + .12 * sin(t * .7 + r(8) * 9), .72 + .4 * r(9), a * ll); } }
const HALO = { moln: [0, 0, 0], stim: [250, .34, 1.45], manet: [190, .55, 1], band: [0, 0, 0], fisk: [300, .42, 1.3] };      // skenet runt djuret: [radie, styrka, hur långsträckt]
function halo(ctx, q, t, a, r, lang, bild) { const [x, y] = plats(q, t), h = rikt(q, t), c = cos(h), s = sin(h); ctx.setTransform(c * K * lang, s * K * lang, -s * K, c * K, K * x + ME, K * y + MF); ctx.globalAlpha = min(1, a); ctx.drawImage(bild, -r, -r, r * 2, r * 2); }
function ritaDjur(ctx, q, t, a, full) {      // full: når spöet ner till det? Annars syns bara några svaga prickar där det är
  const [x, y] = plats(q, t), { sort } = q; if (!full || sort.n === 'moln') { ctx.setTransform(K, 0, 0, K, ME, MF); ritaMoln(ctx, q, x, y, t, a * (full ? .9 : .55), full ? 20 : 8); return; }
  if (sort.n === 'band') ritaBand(ctx, q, x, y, t, a, sort.av); else if (sort.n === 'stim') ritaStim(ctx, q, x, y, t, a, sort, sort.av); else if (sort.n === 'manet') bild(ctx, 'manet', floor(mod(t * .34 + q.fas, 1) * 12), x, y, q.v + .5 * sin(t * .08 + q.fas), sort.k * mix(.75, 1.05, q.djup), a); else bild(ctx, sort.bild, floor(mod(t * (sort.k > 2 ? .32 : .62) + q.fas, 1) * 8), x, y, rikt(q, t), sort.k * mix(.85, 1.1, q.djup), a);
}

// ---------------- mareld och koraller ----------------
function mareld(ctx, b, t, a) {      // vattnet lyser blått där det rörs: i svallet efter båten, längs skrovet och där flötet landar
  ctx.setTransform(K, 0, 0, K, ME, MF);
  for (const q of b.spar) {
    const alder = t - q.t0; if (alder > 3.2 || alder < 0) continue; const f = floor(q.t0 * 50), v = a * Math.exp(-alder * .9) * min(1, .25 + q.s * 1.4), h = q.h === undefined ? q.h = b.bat.h : q.h, nx = -sin(h), ny = cos(h), ut = 22 + 58 * alder, r = 30 + 26 * alder;
    ctx.globalAlpha = min(1, v * .45); ctx.drawImage(bla, q.x - r * 1.3, q.y - r * 1.3, r * 2.6, r * 2.6); for (const sid of [1, -1]) { ctx.globalAlpha = min(1, v * .75); ctx.drawImage(bla, q.x + nx * sid * ut - r * .7, q.y + ny * sid * ut - r * .7, r * 1.4, r * 1.4); }      // mitten av svallet, och de två armarna som går utåt
    if (!lugnt) for (let i = 0; i < 5; i++) { const s = k => slump(f, i, k), d = (s(1) - .5) * 2.2 * ut, l = (s(2) - .5) * 70; prick(ctx, q.x + nx * d + cos(h) * l, q.y + ny * d + sin(h) * l, 20 + 26 * s(3), v * 1.5 * (.25 + .75 * blink(t, 1.2, s(4)))); }
  }
  const { x, y, h, v } = b.bat, c = cos(h), s = sin(h), fart = klamp(v / 260, 0, 1); for (let i = 0; i < 26; i++) { const r = k => slump(i, k, 3), sid = i % 2 ? 1 : -1, u = 150 - 280 * mod(r(1) + t * .5 * fart, 1), bred = 58 - 34 * sstep(50, 150, u) + 14 * r(2); prick(ctx, x + c * u - s * sid * bred, y + s * u + c * sid * bred, 18 + 20 * r(3), a * mix(.55, 1.3, fart) * blink(t, .35 + .7 * fart, r(4))); }      // längs skrovet
  if (window.Online) for (const o of window.Online.andra.values()) { const p = o.plats || o; if (o.borta || !(o.v > 40) || !syns(b, p.x, p.y, 500)) continue; for (let i = 0; i < 7; i++) { const u = 110 + i * 62, r = 46 + i * 11; ctx.globalAlpha = a * .5 * (1 - i / 7); ctx.drawImage(bla, p.x - cos(p.h) * u - r, p.y - sin(p.h) * u - r, r * 2, r * 2); } }
}
const KR = 430, korallerna = new Map();
function korallen(cx, cy) { const id = cx * 4099 + cy; let q = korallerna.get(id); if (q !== undefined) return q; if (korallerna.size > 3000) korallerna.clear(); const s = i => slump(cx, cy, i, 91), x = (cx + s(1)) * KR, y = (cy + s(2)) * KR, e = window.__bat.strand(x, y), o = e > 70 && e < 620 && omr(x, y); q = null; if (o && djupet(x, y, o) < .3 && window.djupVid(x, y) < .34 && s(3) < (o.i === 2 || o.i === 4 ? .22 : .62)) q = { x, y, v: s(4) * TAU, i: floor(s(5) * 8), k: mix(.8, 1.5, s(6)), f: s(7) * 9, a: mix(.4, 1, s(8)) * sstep(70, 150, e) }; korallerna.set(id, q); return q; }

// ---------------- varje bild ----------------
let fore = 0, dt = 0, bildnr = 0, T = 0;
const ljusnar = (d, abs1, natt) => mix((.05 + .25 * sstep(.75, 1, abs1)) * sstep(.3, 1, d), 1, natt);      // på dagen anar man bara ljusen där det är som djupast
const TWIST = window.TWIST = {
  rita(ctx, t, b) {      // ovanpå nattens mörker, men under båten
    const a = nara(b); if (a < .01 || !framme()) return; dt = klamp(t - fore, 0, .1); fore = t; T = klocka(); bildnr++; const natt = morker(), nar = racker(), tid = lugnt ? 1000 : T % 1e6, m = skarm(ctx), marginal = 750; ctx.save(); const fram = [];
    ctx.globalCompositeOperation = 'lighter';
    const x0 = b.kam.x - b.W / 2 / b.skala, x1 = b.kam.x + b.W / 2 / b.skala, y0 = b.kam.y - b.CY / b.skala, y1 = b.kam.y + (b.H - b.CY) / b.skala;
    if (natt > .05) for (let cx = floor((x0 - 150) / KR); cx <= (x1 + 150) / KR; cx++) for (let cy = floor((y0 - 150) / KR); cy <= (y1 + 150) / KR; cy++) { const q = korallen(cx, cy); if (q) bild(ctx, 'korall', q.i, q.x, q.y, q.v, q.k, a * natt * q.a * (.78 + .20 * sin(tid * .5 + q.f))); }
    for (let cx = floor((x0 - marginal) / RUTA); cx <= (x1 + marginal) / RUTA; cx++) for (let cy = floor((y0 - marginal) / RUTA); cy <= (y1 + marginal) / RUTA; cy++) for (let k = 0; k < 3; k++) {
      const q = djuret(cx, cy, k, T); if (!q) continue; const s = (T / LIV + slump(cx, cy, k, 1) - q.nr) * LIV, [x, y] = plats(q, tid); if (!syns(b, x, y, q.sort.n === 'band' ? 900 : 420)) { q.sett = -1e9; continue; }
      const ny = bildnr - q.sett > 20; if (ny || (bildnr + q.fro) % 9 === 0) { q.mal = sstep(.02, .45, djupet(x, y)) * sstep(120, 320, b.strand(x, y)); q.abs = window.djupVid(x, y); } q.sett = bildnr; q.nu += (q.mal - q.nu) * (ny ? 1 : min(1, dt * 2)); const syn = sstep(0, .2, .38 + .52 * nar - q.rang); if (syn < .02) continue;      // bättre spön: fler ljus
      fram.push([q, a * q.nu * syn * sstep(0, 9, s) * (1 - sstep(LIV - 9, LIV, s)) * ljusnar(q.nu, q.abs, natt) * mix(.65, 1, q.djup), nar >= q.sort.krav - .001]);
    }
    // mörkret runt djuren gör djupet djupare, så att ljusen syns. Sedan skenet, och sist djuren själva
    ctx.globalCompositeOperation = 'source-over'; if (natt > .05) for (const [q, st, full] of fram) if (full && q.sort.n !== 'moln') halo(ctx, q, tid, st * natt * mix(.25, .85, q.abs), q.sort.n === 'band' ? 470 : 400, 1.15, svart); ctx.globalCompositeOperation = 'lighter';
    for (const [q, st, full] of fram) { const [r, g, l] = HALO[q.sort.n]; if (r && full) halo(ctx, q, tid, st * g, r * (q.sort.k > 1.5 ? q.sort.k * .8 : 1), l, sken); }
    for (const [q, st, full] of fram) ritaDjur(ctx, q, tid, st * 1.25, full);
    if (natt > .05) mareld(ctx, b, t, a * natt); ctx.restore(); ctx.setTransform(m);
  },
  // djupt vatten: lite snabbare napp, och platsen kommer ihåg hur djupt det är till vikt()
  plats(p, x, y) { const d = djupet(x, y); return d > .02 ? { niva: 'vanlig', namn: 'Vanlig plats', ...p, napp: (p && p.napp || 1) * (1 + NAPP * d * (.5 + .5 * racker())), djup: d } : p; },
  vikt: (om, pl) => om && om.lista && pl && pl.djup ? vikterna(om, pl.djup, racker(), morker()) : () => 1,
  // i 3D-vyn: ljusen simmar långt under en i det mörka vattnet och stiger upp mot flötet strax innan det nappar. På natten blixtrar mareld där flötet landar och runt båten.
  // Vattnet är inte genomskinligt, så varje ljus ritas på vattenytan där man ser det: på linjen mellan ögat och djuret (räknas i grafikkortet)
  bygg3D(THREE, w) {
    const { scene, U } = w, MAX = 190, geo = new THREE.InstancedBufferGeometry(), lage = new Float32Array(MAX * 3), form = new Float32Array(MAX * 4), ruta = new Float32Array(MAX * 4), farg = new Float32Array(MAX * 4), attr = (n, a, k) => { const q = new THREE.InstancedBufferAttribute(a, k); geo.setAttribute(n, q); return q; };
    geo.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, -.5, .5, 0, -.5, .5, 0, .5, -.5, 0, .5], 3)); geo.setIndex([0, 2, 1, 0, 3, 2]); const A = [attr('iLage', lage, 3), attr('iForm', form, 4), attr('iRuta', ruta, 4), attr('iFarg', farg, 4)]; geo.instanceCount = 0;
    let AW = 1, AH = 1; const tex = new THREE.TextureLoader().load(window.VARLD.bild('twist/ljus.webp'), t => { AW = t.image.width; AH = t.image.height; klar = true; }); tex.flipY = false; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; let klar = false;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uB: { value: tex }, uT: { value: 0 } },
      vertexShader: `attribute vec3 iLage;attribute vec4 iForm,iRuta,iFarg;uniform float uT;varying vec2 vU;varying vec4 vF;
void main(){vec2 q=position.xz*iForm.zw;vec3 v=iLage+vec3(q.x*iForm.x-q.y*iForm.y,0.,q.x*iForm.y+q.y*iForm.x),c=cameraPosition;float k=(c.y-.02)/max(c.y-v.y,.05);vec3 y=c+(v-c)*k;
 float d=min(1.,-iLage.y);y.x+=d*.035*sin(y.z*2.3+uT*1.7);y.z+=d*.05*sin(y.x*1.9-uT*1.4);
 float sned=(c.y)/max(length(y-c),.01);vU=iRuta.xy+(position.xz+.5)*iRuta.zw;vF=vec4(iFarg.rgb,iFarg.a*smoothstep(.015,.16,sned+(1.-d)*.12));
 gl_Position=modelMatrix[1][1]<0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(y,1.);}`,      // syns inte i spegelbilden, och svagare när man tittar snett längs ytan
      fragmentShader: `uniform sampler2D uB;varying vec2 vU;varying vec4 vF;void main(){vec4 t=texture2D(uB,vU);gl_FragColor=vec4(t.rgb*vF.rgb,t.a*vF.a);}` });
    const nat = new THREE.Mesh(geo, m); nat.frustumCulled = false; nat.renderOrder = 2; nat.visible = false; scene.add(nat);
    let n = 0, vid = null, forFas = '', plask = 99, napp = 99, stig = 0, fx = 0, fz = 0, d0 = 0, D0 = 0, omr0 = 0, forT = 0, slut = 0; const VITT = [1, 1, 1], BLATT = [.45, .85, 1], NARA = [.75, 1, 1];
    const lagg = (namn, i, x, y, z, h, k, a, f = VITT) => { if (n >= MAX || a < .01) return; const q = ARK[namn], r = q[2 + i], j = n * 4; lage[n * 3] = x; lage[n * 3 + 1] = y; lage[n * 3 + 2] = z; form[j] = cos(h); form[j + 1] = sin(h); form[j + 2] = q[0] * k; form[j + 3] = q[1] * k; ruta[j] = r[0] / AW; ruta[j + 1] = r[1] / AH; ruta[j + 2] = q[0] / AW; ruta[j + 3] = q[1] / AH; farg[j] = f[0]; farg[j + 1] = f[1]; farg[j + 2] = f[2]; farg[j + 3] = a; n++; };      // k = meter per bildpunkt i arket
    return { nat, get antal() { return n; }, uppdatera(t, { p, stod, fas }) {
      const natt = morker(); nat.visible = klar && p > .55 && !!stod; if (!nat.visible) { vid = null; forFas = ''; return; } const dt = klamp(t - forT, 0, .1), b = window.__bat, f = b.fiske, ca = cos(stod.a), sa = sin(stod.a), T = lugnt ? 1000 : klocka() % 1e6, nar = racker(); forT = t; n = 0;
      if (vid !== stod) { vid = stod; let av = 9; while (av > 3 && b.strand((stod.x + ca * av) / U, (stod.y + sa * av) / U) * U < 1.2) av--; fx = stod.x + ca * av; fz = stod.y + sa * av; const o = omr(b.bat.x, b.bat.y); d0 = djupet(b.bat.x, b.bat.y, o); D0 = window.djupVid(b.bat.x, b.bat.y); omr0 = o ? o.i : 0; }      // flötet landar på samma ställe som i pov3d.js
      if (fas !== forFas) { if (fas === 'vantar' && (forFas === 'kastar' || forFas === 'siktar')) plask = 0; if (fas === 'napp') napp = 0; if (fas === 'upp') slut = 1; if (fas === 'vantar') slut = 0; forFas = fas; } plask += dt; napp += dt;
      const in3 = sstep(.6, 1, p), djupljus = ljusnar(d0, D0, natt) * d0 * in3, W = (fram, sid) => [stod.x + ca * fram - sa * sid, stod.y + sa * fram + ca * sid];
      if (djupljus > .015) {
        // prickar på olika djup, som blinkar till
        for (let i = 0; i < 26 + 34 * nar; i++) { const s = k => slump(i, k, 21), dj = 1 + 7 * s(1), fram = 1.5 + 21 * s(2) ** 1.3, sid = (s(3) - .5) * (6 + fram * 1.3), [x, z] = W(fram + .6 * sin(T * .11 + i), sid + .7 * sin(T * .09 + i * 2)); lagg('prick', 0, x, -dj, z, 0, .016 + .012 * s(4), djupljus * (.25 + .75 * blink(T, .08 + .14 * s(5), s(6))) * Math.exp(-dj * .09) * 1.3, i % 3 ? BLATT : NARA); }
        // djuren: fler och större ju längre ner spöet når
        const kan = SORT.filter(q => (q.n === 'fisk' || q.n === 'manet' || q.n === 'stim') && q.omr <= omr0 && q.krav <= nar + .001), antal = Math.round(4 + 6 * nar); for (let i = 0; i < antal; i++) {
          const nr = floor(T / 46 + i * .37), u = (T / 46 + i * .37 - nr), s = k => slump(i, nr, k, 33), q = kan[floor(s(1) * kan.length)], dj = (q.n === 'fisk' ? 2.4 : 1.5) + 3 * s(2), tona = sstep(0, .12, u) * (1 - sstep(.88, 1, u)) * djupljus * Math.exp(-dj * .07) * 1.6, hall = s(3) < .5 ? 1 : -1;
          if (q.n === 'manet') { const [x, z] = W(4 + 13 * s(4), (s(5) - .5) * 11 + (u - .5) * 3 * hall); lagg('manet', floor(mod(T * .34 + s(6), 1) * 12), x, -dj + .8 * u, z, s(7) * TAU, .0115 * q.k, tona); continue; }
          const fram = 5 + 13 * s(4), sid = (u - .5) * hall * (q.n === 'fisk' ? 26 : 20), h = stod.a + hall * PI / 2 + .3 * cos(u * 7 + i), [x, z] = W(fram + 1.6 * sin(u * 7 + i), sid); if (q.n === 'fisk') lagg(q.bild, floor(mod(T * .62 + s(6), 1) * 8), x, -dj, z, h, .0125 * q.k, tona); else for (let j = 0; j < 7; j++) { const r = k => slump(i, nr, j, k), [x, z] = W(fram + (r(1) - .5) * 2.6 + .25 * sin(T * .5 + j), sid + (r(2) - .5) * 4.4); lagg(q.bild, floor(mod(T * 1.6 + r(3), 1) * 8), x, -dj + (r(4) - .5), z, h, .0098, tona * (.55 + .45 * blink(T, .16, r(5)))); }
        }
      }
      // strax innan det nappar stiger ljus upp kring linan. De finns där det är djupt, och överallt på natten
      const kraft = max(djupljus, natt * .55 * in3), vill = fas === 'vantar' && f.langd ? sstep(f.langd - 3.4, f.langd - .1, f.t) : fas === 'napp' ? 1 : fas === 'drillar' ? .55 : 0; stig += (vill - stig) * min(1, dt * (vill > stig ? 9 : 1.6)); if (stig > .01 && kraft > .02) for (let i = 0; i < 20; i++) {
        const s = k => slump(i, k, 55), egen = klamp(stig * 1.5 - s(1) * .5, 0, 1), dj = mix(7.5, .25 + .5 * s(2), egen), r = mix(2.6, .28 + .75 * s(3), egen), v = s(4) * TAU + T * (.5 + .5 * s(5)) * (i % 2 ? 1 : -1) * 1.3, x = fx + cos(v) * r, z = fz + sin(v) * r, a = kraft * egen * (1 - .6 * slut); if (i < 5 && d0 > .15) lagg('lykta', floor(mod(T * 2 + s(6), 1) * 8), x, -dj, z, v + (i % 2 ? PI / 2 : -PI / 2), .0066, a * 1.1); else lagg('prick', 0, x, -dj, z, 0, .012 + .014 * s(7), a * (.5 + .5 * blink(T, .9, s(8))), i % 3 ? NARA : BLATT); }
      // mareld: vattnet lyser där det rörs. Flötets plask, varje ryck när det nappar, och små glimtar längs båtens sida
      if (natt > .05) { const m0 = natt * in3; if (plask < 2.6) for (let i = 0; i < 34; i++) { const s = k => slump(i, k, 71), v = s(1) * TAU, r = (.12 + 1.5 * s(2)) * (1 - Math.exp(-plask * 2.1)) + .05; lagg('prick', 0, fx + cos(v) * r, -.02, fz + sin(v) * r, 0, .010 + .016 * s(3), m0 * 1.3 * Math.exp(-plask * (1 + s(4) * 1.2)), NARA); } if (plask < 2) lagg('prick', 0, fx, -.02, fz, 0, .05 + .07 * plask, m0 * Math.exp(-plask * 2.2), NARA);
        if (fas === 'napp' || fas === 'drillar') { const g = fas === 'napp' ? .5 + .5 * abs(sin(napp * 11)) : .8, r0 = fas === 'napp' ? .32 : 1.1; lagg('prick', 0, fx, -.02, fz, 0, .034 + .02 * g, m0 * g * .8, NARA); for (let i = 0; i < 16; i++) { const s = k => slump(i, k, floor(T * 3), 72), v = s(1) * TAU, r = r0 * (.3 + s(2)); lagg('prick', 0, fx + cos(v) * r, -.02, fz + sin(v) * r, 0, .009 + .012 * s(3), m0 * g * s(4), NARA); } }
        for (let i = 0; i < 22; i++) { const s = k => slump(i, k, 73), [x, z] = W(.95 + 1.7 * s(1) ** 1.5, (s(2) - .5) * 4.6); lagg('prick', 0, x, -.02, z, 0, .007 + .008 * s(3), m0 * .9 * blink(T, .22 + .3 * s(4), s(5)), BLATT); } }
      m.uniforms.uT.value = T % 1000; geo.instanceCount = n; for (const q of A) q.needsUpdate = true; nat.visible = n > 0;
    } };
  },
  // i konsolen: prova('djup') flyttar båten till närmaste djupa vatten, prova('grund') till närmaste korallrev och
  // prova('djuphavsgraven') till det området. spo = räkna som om man hade det spöet (1-16, 0 = det riktiga)
  prova(vad = 'djup', spo = 0) {
    provspo = spo; const b = window.__bat, hit = (x, y) => { b.bat.x = b.kam.x = x; b.bat.y = b.kam.y = y; b.bat.v = 0; return [Math.round(x), Math.round(y)]; }; if (DJUPT[vad]) { const L = []; for (let x = 150; x < b.varld[0]; x += 300) for (let y = 150; y < b.varld[1]; y += 300) if (omr(x, y) === DJUPT[vad] && djupet(x, y) > .9 && b.strand(x, y) > 350) L.push([x, y]); return L.length ? hit(...L[L.length >> 1]) : null; }
    const vill = vad === 'grund' ? (x, y) => { const e = b.strand(x, y); return e > 260 && e < 420 && djupet(x, y) < .1; } : (x, y) => djupet(x, y) > .9 && b.strand(x, y) > 350; for (let r = 0; r < 12000; r += 150) for (let i = 0; i < 40; i++) { const x = b.bat.x + cos(i / 40 * TAU) * r, y = b.bat.y + sin(i / 40 * TAU) * r; if (vill(x, y)) return hit(x, y); } return null;
  },
  DJUPT, SORT, ARK, LYFT, klocka, djupet, omr, racker, vikterna, djuret, plats2: plats, set flytt(s) { flytt = s; }, set spo(n) { provspo = n; },
};
})();
