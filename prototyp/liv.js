// ================= LIV PÅ KARTAN: svanar, måsar och molnens skuggor (Melvin 2026-12-22, som inte ville ha fiskar som hoppar) =================
// Bara till för att titta på: det påverkar inte fisket, går inte att trycka på och är aldrig i vägen.
// Fåglarna är 3D-modeller fotograferade rakt uppifrån i varje läge av varje rörelse (faglar/rita_faglar.py gör img/faglar.webp och fagelark.js).
// Varje fågel bestämmer själv: den har en plats, en riktning och en fart, svänger dit den ska och rör sig alltid åt det håll den är vänd.
//   svanfamiljer   en förälder leder, den andra simmar bredvid och ungarna efter på rad. De håller undan för båten, och den ena burrar upp sig
//   svanflockar    lyfter när båten kommer: de springer på vattnet, flyger ett varv i formation och landar någon annanstans
//   måsar          kretsar, ligger på vattnet och lyfter när båten kommer, och följer efter båten när man åker långt
// De är sällsynta med flit (Melvin 2026-12-22): de ska inte störa, och är inga nära görs inget arbete alls. Hur ofta de kommer står i OFTA.
// I de andra världarna är det andra fåglar, som rör sig på samma sätt (varldar/<id>/faglar.js): kanadagäss, myskankor och aror, flamingor och ibisar, eller bara
// tärnor och fregattfåglar. Finns inte 'simma' i arket simmar inga fåglar där, och finns inte 'msitta' ligger inga på vattnet. 'k' är en som bara kretsar.
// Svanarna sover på natten. Måsarna i luften är borta på natten och när det regnar (vader.js).
//   under(ctx, t, b)   det som är på vattnet, före nattens hinna (bat.js)
//   over(ctx, t, b)    det som är i luften, ovanför allt
(() => {
const ARK = window.VARLD && window.VARLD.data.fagelark || window.FAGELARK, { stor: SVAN = 11.5, unge: UNGE = 6.8, mas: MAS = 13.5, k: SEGLARE = 17 } = ARK.matt || {};      // världsenheter per mått i modellerna: så stora är fåglarna på kartan
const HOJD = 330;                               // så högt upp flyger de, i världsenheter: så långt bort hamnar skuggan
const { PI, cos, sin, hypot, min, max, floor, random } = Math, TAU = PI * 2;
const klamp = (x, a, b) => max(a, min(b, x)), sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const vinkel = a => { a = (a + PI) % TAU; return (a < 0 ? a + TAU : a) - PI; };      // till mellan -pi och pi
const slump = (n, k) => { let h = Math.imul(n ^ 0x2545f491, 374761393) + Math.imul(k + 1, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const ruta = (i, j) => Math.imul(i, 7919) + Math.imul(j, 104729), mellan = (a, b) => a + random() * (b - a);
// svan, mas: hur stor del av platserna som har svanar och vilande måsar just nu. De byter plats var PASS:e minut
// kretsar, foljer, plog: sekunder mellan gångerna som måsar kommer förbi, måsar följer efter båten och en plog svanar flyger förbi
const OFTA = { svan: .13, mas: .07, kretsar: [280, 640], foljer: [420, 900], plog: [900, 1800] }, PASS = 15;
const passet = () => floor(Date.now() / 6e4 / PASS), haller = (g, del) => window.LIV.alltid || g.tom !== passet() && slump(g.n + passet() * 31, 90) < del;
const lugnt = matchMedia('(prefers-reduced-motion:reduce)').matches;
const natt = () => window.DYGN ? window.DYGN.morker : 0, regn = () => window.VADER ? window.VADER.regn : 0;
const nara = b => klamp(2 - b.zoom, 0, 1);      // allt tonas bort när kameran zoomar in för att fiska
const syns = (b, x, y, m) => Math.abs(x - b.kam.x) < b.W / 2 / b.skala + m && y > b.kam.y - b.CY / b.skala - m && y < b.kam.y + (b.H - b.CY) / b.skala + m;

// ---------------- bilderna ----------------
let ark = null, mork = null, redo = false; const SK = .5;
const framme = () => { if (!ark) ladda(); return redo; };      // bilderna hämtas först när den första fågeln ska visas
function ladda() {
  ark = new Image(); ark.onload = () => {      // skuggorna är samma bilder i en enda mörk färg
    mork = document.createElement('canvas'); mork.width = ark.naturalWidth * SK; mork.height = ark.naturalHeight * SK; const x = mork.getContext('2d');
    x.drawImage(ark, 0, 0, mork.width, mork.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#04142a'; x.fillRect(0, 0, mork.width, mork.height); redo = true;
  }; ark.src = window.VARLD ? window.VARLD.bild('faglar.webp') : 'img/faglar.webp';
}
let ljusX = -.63, ljusY = -.78, lang = .9, styrka = 1;      // åt vilket håll solen står, och hur långa skuggorna är
function ljuset() { const L = window.KartNatur && window.KartNatur.LJ, D = window.DYGN; if (L) { ljusX = L.sol[0]; ljusY = L.sol[1]; styrka = L.styrka; } if (D && D.sol[1] > .02) lang = klamp(hypot(D.sol[0], D.sol[2]) / D.sol[1], .35, 1.5); }
// en bild ur arket. k = världsenheter per mått, spegel = vänd åt andra hållet (huvudet åt höger i stället för vänster)
function rita(ctx, namn, i, x, y, r, k, a, spegel) {
  if (a < .01) return; const A = ARK[namn], q = A.b[i], s = k / A.px, [w, h, dx, dy, vx, vy, hx, hy] = q; ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, spegel ? -s : s);
  const v = .5 + .5 * (ljusX * sin(r) - ljusY * cos(r)) * (spegel ? -1 : 1);      // hur mycket solen kommer från bildens överkant
  if (v < .96) { ctx.globalAlpha = a; ctx.drawImage(ark, hx, hy, w, h, dx, dy, w, h); } if (v > .04) { ctx.globalAlpha = v < .96 ? a * v : a; ctx.drawImage(ark, vx, vy, w, h, dx, dy, w, h); } ctx.restore();
}
function skugga(ctx, namn, i, x, y, r, k, a, spegel) {
  if (a < .01) return; const A = ARK[namn], [w, h, dx, dy, vx, vy] = A.b[i], s = k / A.px; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, spegel ? -s : s); ctx.drawImage(mork, vx * SK, vy * SK, w * SK, h * SK, dx, dy, w, h); ctx.restore();
}

// ---------------- vattnet: ringar, stänk och svallet efter dem som simmar ----------------
let ringar = [], stank = [], ringen = null;
function ringbild() { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'), g = x.createRadialGradient(48, 48, 0, 48, 48, 48); for (const [k, f] of [[0, '6,48,78,0'], [.44, '6,48,78,0'], [.54, '232,248,255,.38'], [.63, '6,48,78,.30'], [.74, '6,48,78,.12'], [.86, '240,251,255,.95'], [.93, '240,251,255,.35'], [1, '240,251,255,0']]) g.addColorStop(k, `rgba(${f})`); x.fillStyle = g; x.fillRect(0, 0, 96, 96); return c; }
const ring = (x, y, r0, r1, liv, a) => { if (ringar.length < 60) ringar.push({ x, y, r0, r1, liv, a, t: 0 }); };
const plask = (x, y, n, kraft, r = 0, vid = TAU) => { for (let i = 0; i < n && stank.length < 140; i++) { const v = r + (random() - .5) * vid, f = kraft * mellan(.35, 1); stank.push({ x, y, vx: cos(v) * f, vy: sin(v) * f, z: 0, vz: kraft * mellan(.7, 1.5), s: mellan(3, 8), t: 0 }); } };
function vattnet(ctx, dt, a) {
  if (!ringen) ringen = ringbild(); ctx.save();
  for (const q of ringar) { q.t += dt; const p = q.t / q.liv; if (p >= 1) continue; const r = mix(q.r0, q.r1, 1 - (1 - p) ** 1.6) * 1.12; ctx.globalAlpha = min(1, a * q.a * (1 - p) ** 1.3); ctx.drawImage(ringen, q.x - r, q.y - r, r * 2, r * 2); }
  ctx.fillStyle = '#fff'; for (const q of stank) { q.t += dt; q.vz -= 620 * dt; q.z += q.vz * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.z < 0) { q.t = 9; continue; } ctx.globalAlpha = a * .9 * (1 - klamp(q.t / .9, 0, 1)); ctx.beginPath(); ctx.arc(q.x, q.y - q.z * .55, q.s, 0, TAU); ctx.fill(); }
  ctx.restore(); ringar = ringar.filter(q => q.t < q.liv); stank = stank.filter(q => q.t < .9);
}
const SPAR_LIV = 2.8, SPAR_DT = .14;
function minns(f, dt) { f.sT += dt; for (const p of f.spar) p.t += dt; while (f.spar.length && f.spar[0].t > SPAR_LIV) f.spar.shift(); if (f.z > .02) f.spar.length = 0; else if (f.sT > SPAR_DT) { f.sT = 0; f.spar.push({ x: f.x, y: f.y, c: cos(f.h), s: sin(f.h), v: f.v, t: 0 }); } }
// svallet: två vågor som går ut åt sidorna i en plog, ljusa framtill och mörka bakom
function svall(ctx, f, k, a) {
  const S = f.spar, n = S.length; if (n < 3) return; const bred = k * 2.4, ut = k * 3.1;
  for (const sida of [-1, 1]) for (let i = n - 1; i > 1; i -= 2) {
    const m = S[i - 1], styrk = a * .62 * klamp(m.v / 85, 0, 1.25) * (1 - .8 * sstep(260, 420, m.v)) * (1 - m.t / SPAR_LIV) ** 1.5; if (styrk < .02) continue;
    for (const [farg, in_, kraft, tjock] of [['#06304e', k, .5, 1.5], ['#e9f8ff', 0, .42, 2.1], ['#f4fcff', 0, .75, .8]]) {
      ctx.globalAlpha = min(1, styrk * kraft); ctx.strokeStyle = farg; ctx.lineWidth = k * tjock * (.62 + .25 * m.t); ctx.beginPath();
      for (let j = i; j >= i - 2; j--) { const p = S[j], w = sida * (bred + ut * p.t - in_), x = p.x - p.s * w - p.c * k * 2, y = p.y + p.c * w - p.s * k * 2; if (j === i) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke();
    }
  }
}

// ---------------- att simma: sväng mot det håll fågeln vill, med en gräns för hur fort den kan svänga, och aldrig upp på land ----------------
const STRAND = 130;
function simma(f, dt, vill, fart, kvick, b) {
  const kolla = (r, d) => b.strand(f.x + cos(r) * d, f.y + sin(r) * d); let h = vill;
  if (kolla(f.h, 230) < STRAND + 60 || kolla(vill, 200) < STRAND + 30) {      // land framför: ta det håll närmast det man vill där det finns vatten
    let bast = -1e9; for (let i = -6; i <= 6; i++) { const r = vill + i * .5, p = min(kolla(r, 120), kolla(r, 260), 320) - Math.abs(i) * 14 - Math.abs(vinkel(r - f.h)) * 16; if (p > bast) { bast = p; h = r; } }
  }
  const d = vinkel(h - f.h), w = klamp(d * 2.4, -kvick, kvick); f.w += (w - f.w) * min(1, dt * 5); f.h += f.w * dt;
  f.v += (fart * mix(1, .45, min(1, Math.abs(d) / 1.6)) - f.v) * min(1, dt * (fart > f.v ? 1.6 : 1.1)); const x = f.x + cos(f.h) * f.v * dt, y = f.y + sin(f.h) * f.v * dt;
  if (b.strand(x, y) > min(70, b.strand(f.x, f.y))) { f.x = x; f.y = y; } else f.v *= 1 - min(1, dt * 4);
}
const nyFagel = (x, y, h, o) => ({ x, y, h, v: 0, w: 0, z: 0, a: 1, spar: [], sT: 0, fas: random() * 12, akt: null, vila: mellan(1, 6), n: random() * 9, ...o });

// det en svan gör på vattnet: namn -> [bilderna, bilder i sekunden, så länge i sista läget]
const AKT = { titta: ['titta', 13, [.8, 2.6]], dopp: ['dopp', 15, [1.1, 2.6]], putsa: ['putsa', 11, [2, 4.5]], arg: ['arg', 11, [1, 1]], sova: ['putsa', 7, [1e9, 1e9]], flaxa: ['flaxa', 12, [1.7, 2.6]], utitta: ['utitta', 11, [.4, 1.6]], udopp: ['udopp', 13, [.6, 1.5]] };
const borja = (f, typ) => { if (!f.akt) f.akt = { typ, t: 0, fram: 0, ut: false, hall: mellan(...AKT[typ][2]), spegel: random() < .5 }; };
const slutaMed = f => { if (f.akt) f.akt.hall = 0; };
function rorelse(f, dt) {      // vilken bild som ska visas: [namn, nummer, spegel]
  const A = f.akt, bas = f.unge ? 'usimma' : 'simma', N = ARK[bas].b.length;
  if (!A) { f.fas = (f.fas + dt * N * (.22 + f.v / 115)) % N; return [bas, floor(f.fas)]; }
  if (!A.pa) { f.fas += dt * N * 1.6; if (f.fas < N) return [bas, floor(f.fas)]; f.fas = 0; A.pa = true; }      // halsen till utgångsläget först
  const [namn, fps] = AKT[A.typ], n = ARK[namn].b.length;
  if (A.typ === 'flaxa') {      // reser sig och slår med vingarna: öppna, slå, fäll ihop
    if (!A.ut) { A.fram += dt * fps; if (A.fram < 3) return ['oppna', floor(A.fram)]; A.ut = true; A.v = 0; }
    if (A.hall > 0 || A.v % 1 > .12) { A.hall -= dt; const v0 = A.v; A.v += dt * 2.7; if (floor(v0 + .6) !== floor(A.v + .6)) { ring(f.x, f.y, 60, 190, 1, .26); for (const s of [1, -1]) plask(f.x - sin(f.h) * s * 90, f.y + cos(f.h) * s * 90, 4, 130, f.h + s * PI / 2, 1.6); } A.fram = 3; return ['flaxa', floor(A.v % 1 * 12)]; }
    A.fram -= dt * fps; if (A.fram <= 0) { f.akt = null; return [bas, 0]; } return ['oppna', floor(A.fram)];
  }
  if (!A.ut) { A.fram += dt * fps; if (A.fram >= n - 1) { A.fram = n - 1; A.ut = true; if (/dopp/.test(A.typ)) { const k = f.unge ? 40 : 95; ring(f.x + cos(f.h) * k, f.y + sin(f.h) * k, 8, f.unge ? 60 : 120, 1.2, .6); } } }
  else if (A.hall > 0) { A.hall -= dt; A.t += dt; if (/dopp|putsa/.test(A.typ)) { A.fram = n - 1 - (A.typ === 'sova' ? 0 : (.5 + .5 * sin(A.t * (A.typ === 'putsa' ? 9 : 5))) * 1.6); if (/dopp/.test(A.typ) && random() < dt * 1.3) { const k = f.unge ? 40 : 100; ring(f.x + cos(f.h) * k, f.y + sin(f.h) * k, 6, f.unge ? 45 : 90, 1, .45); } } }
  else { A.fram -= dt * fps; if (A.fram <= 0) { f.akt = null; f.vila = mellan(1.5, 7); return [bas, 0]; } }
  return [namn, klamp(floor(A.fram), 0, n - 1), A.spegel];
}

// ---------------- svanarna: grupper här och där nära stränderna, alltid på samma ställen ----------------
const SVANRUTA = 5600, grupper = new Map();
function familj(i, j, b) {      // platsen, och om det är en familj eller en flock. Inga fåglar än
  const n = ruta(i, j); if (grupper.has(n)) return grupper.get(n);
  let g = null; if (ARK.simma && slump(n, 0) < .8) for (let k = 0; k < 40 && !g; k++) {
    const x = (i + .15 + .7 * slump(n, k * 2 + 1)) * SVANRUTA, y = (j + .15 + .7 * slump(n, k * 2 + 2)) * SVANRUTA, d = b.strand(x, y);
    if (d > 380 && d < 1000 && [0, 1, 2, 3, 4, 5, 6, 7].every(v => b.strand(x + cos(v * .785) * 420, y + sin(v * .785) * 420) > 170)) g = { n, x, y, x0: x, y0: y, flock: slump(n, 44) < .4, F: null, vila: 0, mal: null, skram: 0 };
  }
  grupper.set(n, g); return g;
}
function fyll(g) {      // fåglarna i gruppen
  const h = slump(g.n, 45) * TAU; if (g.flock) g.F = Array.from({ length: 4 + floor(slump(g.n, 46) * 3) }, (_, i) => nyFagel(g.x + cos(i * 2.4) * 150 * Math.sqrt(i), g.y + sin(i * 2.4) * 150 * Math.sqrt(i), h + (slump(g.n, 60 + i) - .5) * 1.6, { nr: i }));
  else { const s = sin(h), c = cos(h), U = 3 + floor(slump(g.n, 47) * 3), q = slump(g.n, 48) < .5 ? 185 : -185; g.F = [nyFagel(g.x, g.y, h, { nr: 0 }), nyFagel(g.x - c * 40 - s * q, g.y - s * 40 + c * q, h, { nr: 1, sida: q / 185 }), ...Array.from({ length: U }, (_, i) => nyFagel(g.x - c * (150 + i * 75), g.y - s * (150 + i * 75), h, { nr: i, unge: true }))]; }
}
const iVatten = (b, x, y, r) => b.strand(x, y) > r && x > 600 && y > 600;
function hittaVatten(b, x, y, r0, r1, krav) { for (let k = 0; k < 30; k++) { const v = random() * TAU, r = mellan(r0, r1), p = { x: x + cos(v) * r, y: y + sin(v) * r }; if (iVatten(b, p.x, p.y, 240) && krav(p)) return p; } return null; }

function simmarna(g, t, b, dt) {
  const F = g.F, L = F[0], B = b.bat, sover = natt() > .75, dB = f => hypot(f.x - B.x, f.y - B.y), nar = min(...F.map(dB)), storsVid = 620 + B.v * .55, kommer = B.v > 25 && nar < storsVid;
  if (kommer) g.skram = 1.2; else g.skram = max(0, g.skram - dt);
  if (g.flock && kommer && natt() < .35 && regn() < .5 && !lugnt && lyft(g, b)) return;
  // ledaren simmar till ett nytt ställe, vilar en stund och simmar vidare
  if (g.skram) { const bort = Math.atan2(L.y - B.y, L.x - B.x); g.mal = { x: L.x + cos(bort) * 700, y: L.y + sin(bort) * 700 }; g.vila = 0; }
  else if (g.vila > 0) { g.vila -= dt; if (g.vila <= 0 && !sover) g.mal = hittaVatten(b, g.x, g.y, 120, 780, p => hypot(p.x - L.x, p.y - L.y) > 380 && b.strand((p.x + L.x) / 2, (p.y + L.y) / 2) > 200 && hypot(p.x - B.x, p.y - B.y) > 500) || (g.vila = 1, null); }
  else if (!g.mal || hypot(g.mal.x - L.x, g.mal.y - L.y) < 90) { g.mal = null; g.vila = mellan(5, 13); }
  const fort = g.skram ? 215 : 88;
  F.forEach((f, i) => {
    let mx, my, fart; const d = dB(f);
    if (!i) { if (g.mal) { mx = g.mal.x; my = g.mal.y; fart = fort; } }
    else if (f.unge) {      // ungarna: på rad i förälderns spår, och i en klunga runt den när den vilar
      if (g.mal) { let kvar = 150 + f.nr * 74, px = L.x, py = L.y, S = L.spar, k = S.length - 1; for (; k >= 0 && kvar > 0; k--) { kvar -= hypot(S[k].x - px, S[k].y - py); px = S[k].x; py = S[k].y; } if (kvar > 0) { px -= cos(L.h) * kvar; py -= sin(L.h) * kvar; } const s = sin(t * .9 + f.n * 3) * 22; mx = px - sin(L.h) * s; my = py + cos(L.h) * s; }
      else { if ((f.byt = (f.byt || 0) - dt) < 0) { f.byt = mellan(3, 8); f.v0 = random() * TAU; f.r0 = mellan(170, 300); } mx = L.x + cos(f.v0) * f.r0; my = L.y + sin(f.v0) * f.r0; }      // de paddlar runt och letar
      const q = hypot(mx - f.x, my - f.y); fart = q < (g.mal ? 26 : 45) ? 0 : min(g.skram ? 290 : g.mal ? 150 : 62, 26 + q * .95);
    } else if (g.flock) { const v = i * 2.4, r = 150 * Math.sqrt(i); mx = L.x + cos(v) * r - cos(L.h) * 40; my = L.y + sin(v) * r - sin(L.h) * 40; const q = hypot(mx - f.x, my - f.y), nog = g.mal ? 60 : 230; fart = q < nog ? (g.mal ? L.v : 0) : min(fort * 1.35, 20 + q * .7); if (q < nog) { mx = f.x + cos(L.h) * 99; my = f.y + sin(L.h) * 99; } }
    else { const s = f.sida; mx = L.x - cos(L.h) * 45 - sin(L.h) * 185 * s; my = L.y - sin(L.h) * 45 + cos(L.h) * 185 * s; const q = hypot(mx - f.x, my - f.y), nog = g.mal ? 45 : 200; fart = q < nog ? (g.mal ? L.v : 0) : min(fort * 1.4, 20 + q * .8); if (q < nog) { mx = f.x + cos(L.h) * 99; my = f.y + sin(L.h) * 99; } }
    // den ena föräldern lägger sig mellan båten och ungarna, burrar upp vingarna och drar in halsen
    const vakt = i === 1 && !g.flock && !sover && d < 820; if (vakt) { if (!f.akt) borja(f, 'arg'); else if (f.akt.typ === 'arg') f.akt.hall = max(f.akt.hall, .6); else slutaMed(f); if (B.v < 25) { const v = Math.atan2(B.y - f.y, B.x - f.x); mx = f.x + cos(v) * 99; my = f.y + sin(v) * 99; fart = d > 430 ? 46 : 0; f.h += klamp(vinkel(v - f.h), -1, 1) * dt * .9; } }
    if (fart) f.h0 = null; else if (f.h0 == null) f.h0 = f.h; let vill = fart ? Math.atan2(my - f.y, mx - f.x) : f.h0 + sin(t * .21 + f.n) * .35; if (!fart) fart = sover ? 3 : 7;
    if (g.skram && d < 330 && !vakt) { vill = Math.atan2(f.y - B.y, f.x - B.x); fart = 270; }
    // håller avståndet: varje fågel är två ringar efter varandra, en fram och en bak, och de får inte gå in i varandra
    const l = f.unge ? 30 : 62, rf = f.unge ? 27 : 50; for (const o of F) if (o !== f && hypot(f.x - o.x, f.y - o.y) < 240) { const lo = o.unge ? 30 : 62, r = rf + (o.unge ? 27 : 50); for (const p of [1, -1]) for (const q of [1, -1]) { const x = f.x + cos(f.h) * l * p - o.x - cos(o.h) * lo * q, y = f.y + sin(f.h) * l * p - o.y - sin(o.h) * lo * q, e = hypot(x, y) || 1; if (e >= r) continue; const k = (r - e) / e * min(1, dt * 4) * (!f.unge === !o.unge ? .5 : f.unge ? 1 : .1); if (b.strand(f.x + x * k, f.y + y * k) > 60) { f.x += x * k; f.y += y * k; } } }
    for (const o of F) if (o !== f && !(f.unge && g.mal) && (f.unge || !o.unge)) { const x = o.x - f.x, y = o.y - f.y, q = hypot(x, y), v = vinkel(Math.atan2(y, x) - f.h); if (q < 260 && Math.abs(v) < 1.1) { vill -= (v < 0 ? -1 : 1) * .9 * (1 - q / 300); fart *= mix(.35, 1, sstep(130, 260, q)); } }      // en annan rakt fram: sakta in och sväng förbi
    simma(f, dt, vill, fart, g.skram ? 2.4 : f.unge ? 1.9 : 1.1, b); minns(f, dt);
    // vad den gör medan den ligger still
    if (g.skram && f.akt && f.akt.typ !== 'arg' && f.akt.typ !== 'flaxa') slutaMed(f);
    if (sover && !g.skram) { if (!f.unge && !f.akt && (f.vila -= dt) < 0) borja(f, 'sova'); } else if (f.akt && f.akt.typ === 'sova') slutaMed(f);
    else if (!f.akt && !g.skram && (f.vila -= dt) < 0) { const s = random(); if (f.unge) borja(f, s < .5 ? 'utitta' : 'udopp'); else if (f.v > 40) borja(f, 'titta'); else borja(f, s < .30 ? 'dopp' : s < .55 ? 'putsa' : s < .82 || lugnt ? 'titta' : 'flaxa'); }
    f.a += ((d < 165 ? 0 : 1) - f.a) * min(1, dt * 6); f.bild = rorelse(f, dt);
  });
}

// ---------------- en flock som lyfter, flyger och landar ----------------
function lyft(g, b) {
  const B = b.bat, L = g.F[0], bort = Math.atan2(L.y - B.y, L.x - B.x); let bast = -1e9, h = 0;
  for (let i = 0; i < 16; i++) { const r = i / 16 * TAU, fri = min(...[200, 450, 700, 950].map(d => b.strand(L.x + cos(r) * d, L.y + sin(r) * d))), p = min(fri, 260) + 170 * cos(r - bort); if (fri > 40 && p > bast) { bast = p; h = r; } }
  if (bast < 60) return false;      // för trångt: de simmar undan i stället
  const mal = hittaVatten(b, L.x + cos(h) * 1500, L.y + sin(h) * 1500, 600, 4200, p => hypot(p.x - B.x, p.y - B.y) > 2300 && [0, 1, 2, 3, 4, 5, 6, 7].every(v => b.strand(p.x + cos(v * .785) * 480, p.y + sin(v * .785) * 480) > 150)); if (!mal) return false;
  g.flyger = { t: 0, mal, h }; g.F.forEach((f, i) => { f.akt = null; f.vanta = i ? mellan(.1, .8) : 0; f.lage = 'vanta'; f.steg = 0; f.vf = random(); f.fri = 0; }); return true;
}
// håller fåglarna isär: r = hur nära två får vara. Båda flyttar sig lite åt sidan
function isar(F, dt, r, k) { for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const p = F[i], q = F[j], x = p.x - q.x, y = p.y - q.y, d = hypot(x, y) || 1, R = r(p, q); if (d >= R) continue; const m = (R - d) / d * .5 * min(1, dt * k); p.x += x * m; p.y += y * m; q.x -= x * m; q.y -= y * m; } }
// platserna i plogen: varannan åt vänster och höger bakom den första
const plog = i => { const r = (i + 1) >> 1, s = i % 2 ? 1 : -1; return [-r * 215, s * r * 200]; };
function flyg(f, dt, mx, my, fart, kvick) { const d = vinkel(Math.atan2(my - f.y, mx - f.x) - f.h), w = klamp(d * 1.5, -kvick, kvick); f.w += (w - f.w) * min(1, dt * 2.5); f.h += f.w * dt; f.v += (fart - f.v) * min(1, dt * 1.5); f.x += cos(f.h) * f.v * dt; f.y += sin(f.h) * f.v * dt; }
function flygarna(g, t, b, dt) {
  const G = g.flyger, F = g.F, L = F[0]; G.t += dt; let nere = 0;
  F.forEach((f, i) => {
    minns(f, dt); f.vf = (f.vf + dt * (f.lage === 'uppe' ? 2.35 : 3.1)) % 1; const [bak, sid] = plog(i), kvar = hypot(G.mal.x - L.x, G.mal.y - L.y);
    if (f.lage === 'vanta') { f.h += klamp(vinkel(G.h - f.h), -1, 1) * dt * 1.6; simma(f, dt, G.h, 60, 2, b); f.bild = rorelse(f, dt); if ((f.vanta -= dt) < 0) { f.lage = 'springer'; f.lt = 0; } }
    else if (f.lage === 'springer') {      // springer på vattnet och slår med vingarna: ett stänk för varje fot
      f.lt += dt; f.h += klamp(vinkel(G.h - f.h), -1, 1) * dt * 1.8; f.v += (640 - f.v) * min(1, dt * .75); f.x += cos(f.h) * f.v * dt; f.y += sin(f.h) * f.v * dt; f.steg += dt;
      if (f.steg > .115 && f.lt < 1.75) { f.steg = 0; f.fot = -(f.fot || 1); const x = f.x - cos(f.h) * 70 - sin(f.h) * 26 * f.fot, y = f.y - sin(f.h) * 70 + cos(f.h) * 26 * f.fot; ring(x, y, 5, 52, .9, .6); plask(x, y, 3, 120, f.h + PI, 1.6); }
      f.z = .55 * sstep(1.35, 2.9, f.lt); f.bild = f.lt < .22 ? ['oppna', min(2, floor(f.lt / .075))] : f.lt < .62 ? ['flaxa', floor(f.vf * 12)] : ['flyga', floor(f.vf * 16)]; if (f.lt > 2.9 && !(i && L.lage === 'springer')) f.lage = 'uppe';
    } else if (f.lage === 'uppe') {
      f.z += (1 - f.z) * min(1, dt * .8); f.bild = ['flyga', floor(f.vf * 16)];
      if (!i) { flyg(f, dt, G.mal.x, G.mal.y, 700, .75); if (kvar < 1350 && Math.abs(vinkel(Math.atan2(G.mal.y - f.y, G.mal.x - f.x) - f.h)) < .5 || G.t > 40) { f.lage = 'ner'; f.lt = 0; f.z1 = f.z; } }
      else { const s = 1 + .06 * sin(t * .8 + f.n), mx = L.x + (cos(L.h) * bak - sin(L.h) * sid) * s, my = L.y + (sin(L.h) * bak + cos(L.h) * sid) * s, fram = (mx - f.x) * cos(L.h) + (my - f.y) * sin(L.h); flyg(f, dt, mx + cos(L.h) * 520, my + sin(L.h) * 520, klamp(L.v + fram * .9, 420, 1000), 1.2); if (L.lage !== 'uppe') { f.vanta = (f.vanta > 0 ? f.vanta : .15 + i * .16) - dt; if (f.vanta <= 0) { f.lage = 'ner'; f.lt = 0; f.z1 = f.z; } } }
    } else if (f.lage === 'ner') {      // glider ner, sätter fötterna i vattnet och bromsar
      f.lt += dt; const s = [0, sid * .8], mx = G.mal.x + cos(L.h) * 300 - sin(L.h) * s[1], my = G.mal.y + sin(L.h) * 300 + cos(L.h) * s[1]; const nerT = 1.9; f.z = f.z1 * max(0, 1 - f.lt / nerT) ** 1.15;
      if (f.z > 0) { flyg(f, dt, mx, my, mix(330, 700, f.z), .8); f.vf = f.lt > .5 && f.lt < 1.3 ? .02 : f.vf; f.bild = ['flyga', floor(f.vf * 16)]; }
      else { if (!f.fri) { f.fri = 1; plask(f.x, f.y, 16, 210, f.h, 2.2); ring(f.x, f.y, 20, 180, 1.4, .5); f.steg = 0; } f.v *= 1 - min(1, dt * 1.7); f.x += cos(f.h) * f.v * dt; f.y += sin(f.h) * f.v * dt; if ((f.steg += dt) > .07 && f.v > 110) { f.steg = 0; for (const q of [1, -1]) plask(f.x - sin(f.h) * 30 * q, f.y + cos(f.h) * 30 * q, 2, 120, f.h + q * 1.1, .8); if ((f.rt = !f.rt)) ring(f.x - cos(f.h) * 40, f.y - sin(f.h) * 40, 30, 80, .8, .28); }
        f.fri += dt; if (f.v < 95) { f.stang = (f.stang || 0) + dt; f.bild = ['oppna', max(0, 2 - floor(f.stang / .1))]; if (f.stang > .3) { f.lage = 'klar'; f.stang = 0; f.fas = 0; } } else f.bild = ['flaxa', floor(f.vf * 12)]; }
    } else { nere++; f.z = 0; simma(f, dt, f.h + .2 * sin(f.n * 7), 50, .8, b); f.bild = rorelse(f, dt); }
    if (f.lage !== 'uppe' && f.z < .02 && b.strand(f.x, f.y) < 40) f.a = max(0, f.a - dt * 3); else f.a = min(1, f.a + dt * 2);
  });
  isar(F, dt, (p, q) => mix(150, 285, max(p.z, q.z)), 3.6);
  if (nere === F.length || G.t > 60) { g.x = L.x; g.y = L.y; g.flyger = null; g.mal = null; g.vila = mellan(2, 5); for (const f of F) { f.z = 0; f.lage = null; f.vila = mellan(1, 6); } }
}

// ---------------- en plog av svanar som flyger förbi högt upp ----------------
let plogen = null, nastaPlog = mellan(...OFTA.plog) / 2;
function plogar(t, b, dt) {
  if (!plogen) { if (t < nastaPlog || lugnt || !ARK.flyga) return; if (nastaPlog && t > nastaPlog + 20) { nastaPlog = t + mellan(40, 200); return; } if (natt() > .25 || regn() > .3 || !framme()) return; nastaPlog = t + mellan(...OFTA.plog);      // har man varit borta (fiskat, i en meny) väntar den en stund till
    const v = random() * TAU, R = hypot(b.W, b.H) / 2 / b.skala + 700, s = (random() - .5) * R * .7, x = b.kam.x - cos(v) * R - sin(v) * s, y = b.kam.y - sin(v) * R + cos(v) * s; plogen = { t: 0, sv: (random() - .5) * .05, F: Array.from({ length: 4 + floor(random() * 3) }, (_, i) => { const [bak, sid] = plog(i); return nyFagel(x + cos(v) * bak - sin(v) * sid, y + sin(v) * bak + cos(v) * sid, v, { v: 640, z: 1, vf: (i * .37) % 1 }); }) }; }
  const L = plogen.F[0]; plogen.t += dt; plogen.F.forEach((f, i) => {
    f.vf = (f.vf + dt * (2.3 + .12 * sin(i * 5))) % 1; f.bild = ['flyga', floor(f.vf * 16)]; if (!i) { flyg(f, dt, f.x + cos(f.h + plogen.sv) * 900, f.y + sin(f.h + plogen.sv) * 900, 640, .3); return; }
    const [bak, sid] = plog(i), s = 1 + .05 * sin(t * .7 + f.n), mx = L.x + (cos(L.h) * bak - sin(L.h) * sid) * s, my = L.y + (sin(L.h) * bak + cos(L.h) * sid) * s, fram = (mx - f.x) * cos(L.h) + (my - f.y) * sin(L.h); flyg(f, dt, mx + cos(L.h) * 520, my + sin(L.h) * 520, klamp(L.v + fram * .8, 400, 900), .8);
  }); if (plogen.t > 5 && plogen.F.every(f => !syns(b, f.x, f.y, 900)) || plogen.t > 60) plogen = null;
}

// ---------------- måsarna ----------------
// en mås i luften: slår med vingarna eller glider, och lutar när den svänger
function masBild(f, dt) {
  const vill = f.vill > 0; if (f.slar || vill) { const v0 = f.vf; f.vf += dt * (f.v > 520 ? 3.6 : 2.9); if (f.vf >= 1) { f.vf -= 1; if (!vill) { f.vf = 0; f.slar = false; } else f.slar = true; } else f.slar = v0 > 0 || vill; if (f.slar) { f.roll *= 1 - min(1, dt * 8); return [(f.art || 'm') + 'flyga', floor(f.vf * 16)]; } }
  f.roll += (klamp(f.w / 1.15, -1, 1) - f.roll) * min(1, dt * 4); return [(f.art || 'm') + 'glida', min(4, Math.round(Math.abs(f.roll) * 4)), f.roll < 0];
}
const slaIbland = (f, dt) => { f.takt -= dt; if (f.takt < 0) { f.vill = f.vill > 0 ? 0 : 1; f.takt = f.vill ? mellan(.7, 1.8) : mellan(1.2, 3.8) * (f.art ? 3 : 1); } };
const nyMas = (x, y, h, o) => nyFagel(x, y, h, { v: 380, z: 1, vf: 0, vill: 1, takt: mellan(.3, 1.5), roll: 0, slar: true, ...o });
let masar = [], nastaMas = mellan(...OFTA.kretsar) / 2, nastaFolj = mellan(...OFTA.foljer) / 2, foljT = 0;
function luften(t, b, dt, ljust) {
  const B = b.bat, R = hypot(b.W, b.H) / 2 / b.skala + 350, kant = () => { const v = random() * TAU; return [b.kam.x + cos(v) * R, b.kam.y + sin(v) * R, v + PI]; };
  if (nastaMas && t > nastaMas + 20) nastaMas = t + mellan(30, 150);
  if (t > nastaMas && ljust > .6 && !lugnt && !masar.length && framme()) {      // en eller två som kommer in och kretsar en stund
    nastaMas = t + mellan(...OFTA.kretsar); const [x, y, h] = kant(), n = 1 + floor(random() * 2), c = { x: b.kam.x + mellan(-.3, .3) * b.W / b.skala, y: b.kam.y + mellan(-.35, .15) * b.H / b.skala }, hall = random() < .5 ? 1 : -1;
    for (let i = 0; i < n; i++) masar.push(nyMas(x - sin(h) * (i - 1) * 230 - cos(h) * i * 160, y + cos(h) * (i - 1) * 230 - sin(h) * i * 160, h, { typ: 'kretsa', c, r: 430 + i * 170, hall, kvar: mellan(14, 24), art: ARK.kflyga ? 'k' : '' }));
  }
  foljT = B.v > 110 ? foljT + dt : max(0, foljT - dt * 2);
  if (foljT > 5 && t > nastaFolj && ljust > .6 && !lugnt && !masar.length && b.zoom < 1.05 && framme()) { nastaFolj = t + mellan(...OFTA.foljer); const n = 1 + floor(random() * 2); for (let i = 0; i < n; i++) masar.push(nyMas(B.x - cos(B.h) * R * .9 - sin(B.h) * (i - 1) * 420, B.y - sin(B.h) * R * .9 + cos(B.h) * (i - 1) * 420, B.h, { typ: 'folj', v: B.v + 300, i, kvar: mellan(16, 30), still: 0 })); }
  for (const f of masar) {
    f.kvar -= dt; slaIbland(f, dt); let mx, my, fart = 390, kvick = 1.1;
    if (f.typ === 'folj') {      // hänger snett bakom båten och vajar fram och tillbaka
      const s = f.i % 2 ? 1 : -1, bak = -250 - f.i * 130 + 90 * sin(t * .5 + f.n), sid = s * (250 + f.i * 60) + 110 * sin(t * .37 + f.n * 2); mx = B.x + cos(B.h) * bak - sin(B.h) * sid; my = B.y + sin(B.h) * bak + cos(B.h) * sid;
      const fram = (mx - f.x) * cos(B.h) + (my - f.y) * sin(B.h); fart = klamp(B.v + fram * 1.1, 260, B.v + 520); f.still = B.v < 60 ? f.still + dt : 0; if (B.v > 150) { mx += cos(B.h) * 420; my += sin(B.h) * 420; } kvick = 2; if (fart > 620) f.vill = 1;
      if (f.still > 1 || f.kvar < 0) { f.typ = 'kretsa'; f.c = B; f.r = 480 + f.i * 120; f.hall = s; f.kvar = min(max(f.kvar, 0) + 5, 11); }
    } else if (f.typ === 'kretsa') { const v = Math.atan2(f.y - f.c.y, f.x - f.c.x), r = hypot(f.x - f.c.x, f.y - f.c.y), v2 = v + f.hall * klamp(.75 * f.r / max(r, 1), .15, .9), rr = f.r * (1 + .14 * sin(t * .4 + f.n)); mx = f.c.x + cos(v2) * rr; my = f.c.y + sin(v2) * rr; if (Math.abs(r - f.r) < 170) f.takt = f.vill ? min(f.takt, .8) : f.takt; if (f.kvar < 0 || ljust < .4) { if (f.hem && hypot(f.hem.x - B.x, f.hem.y - B.y) > 1000 && hypot(f.hem.x - f.x, f.hem.y - f.y) > 640 && ljust > .4) f.typ = 'landa'; else if (!f.hem || ljust < .4) { f.typ = 'bort'; f.r0 = f.h; } else f.kvar = 1; } }
    else if (f.typ === 'landa') {      // ner till sin plats på vattnet
      mx = f.hem.x; my = f.hem.y; const d = hypot(mx - f.x, my - f.y); f.z = max(f.z - dt * 1.1, min(f.z, sstep(0, 620, d))); fart = 150 + 240 * f.z; kvick = 2.2; if (f.z < .35) f.vill = 1; if (f.z < .03 && b.strand(f.x, f.y) < 90) { f.typ = 'kretsa'; f.kvar = 6; } else if (f.z < .03) { f.z = 0; f.typ = 'sitt'; f.v = 40; ring(f.x, f.y, 10, 80, 1, .6); plask(f.x, f.y, 5, 90); }
    } else { mx = f.x + cos(f.r0) * 900; my = f.y + sin(f.r0) * 900; fart = 430; }
    if (f.typ !== 'landa') f.z = min(1, f.z + dt * .55); if (f.typ !== 'sitt') { flyg(f, dt, mx, my, fart, kvick); f.bild = masBild(f, dt); }
  }
  for (const f of masar) if (f.typ === 'sitt' && f.g) f.g.F.push(Object.assign(f, { z: 0, akt: null, titt: 0, fas: 0, spar: [], sT: 0, h0: null }));
  masar = masar.filter(f => f.typ !== 'sitt' && (f.typ !== 'bort' || syns(b, f.x, f.y, 500)) && hypot(f.x - b.kam.x, f.y - b.kam.y) < R * 3 + 3000);
}
// måsar som ligger och guppar på vattnet nära stränderna, alltid på samma ställen
const MASRUTA = 4300, vilor = new Map();
function vila(i, j, b) {
  const n = ruta(i + 5000, j - 3000); if (vilor.has(n)) return vilor.get(n); let g = null;
  if (ARK.msitta && slump(n, 0) < .62) for (let k = 0; k < 30 && !g; k++) { const x = (i + slump(n, k * 2 + 1)) * MASRUTA, y = (j + slump(n, k * 2 + 2)) * MASRUTA, d = b.strand(x, y); if (d > 230 && d < 700) g = { n, x, y, F: null, borta: 0 }; }
  vilor.set(n, g); return g;
}
function guppa(g, t, b, dt, ljust) {
  const B = b.bat; if (!g.F) g.F = Array.from({ length: 2 + floor(slump(g.n, 46) * 3) }, (_, i) => nyMas(g.x + cos(i * 2.2) * 95 * Math.sqrt(i + .3), g.y + sin(i * 2.2) * 95 * Math.sqrt(i + .3), slump(g.n, 60 + i) * TAU, { v: 6, z: 0, g, titt: 0, vill: 0, slar: false }));
  for (const f of g.F) {
    f.hem = f.hem || { x: f.x, y: f.y }; const d = hypot(f.x - B.x, f.y - B.y), bort = hypot(f.x - f.hem.x, f.y - f.hem.y); if (f.h0 == null || (f.byt = (f.byt || mellan(3, 9)) - dt) < 0) { f.h0 = f.h + mellan(-1.2, 1.2); f.byt = mellan(5, 14); } simma(f, dt, bort > 90 ? Math.atan2(f.hem.y - f.y, f.hem.x - f.x) : f.h0 + sin(t * .4 + f.n) * .15, bort > 90 ? 32 : 11 + 9 * sin(t * .5 + f.n * 2), .45, b); minns(f, dt);
    f.vila -= dt; if (f.vila < 0) { f.vila = f.tittar ? mellan(1.5, 6) : mellan(.8, 2.5); f.tittar = !f.tittar; if (f.tittar && f.titt < .1) f.spegel = random() < .5; } f.titt = klamp(f.titt + (f.tittar ? 1 : -1) * dt * 2.6, 0, 1); f.bild = ['msitta', Math.round(f.titt * 5), f.spegel]; f.a += ((d < 150 ? 0 : 1) - f.a) * min(1, dt * 6);
    if (d < 420 + B.v * .55 && B.v > 25 && ljust > .5 && !lugnt && random() < dt * 5) {      // lyfter
      f.lyfter = true; plask(f.x, f.y, 6, 110); ring(f.x, f.y, 8, 90, 1, .7); const v = Math.atan2(f.y - B.y, f.x - B.x); Object.assign(f, { h: v + mellan(-.7, .7), v: 160, typ: 'kretsa', c: { x: g.x + cos(v) * 420, y: g.y + sin(v) * 420 }, r: mellan(330, 620), hall: random() < .5 ? 1 : -1, kvar: mellan(9, 17), vill: 1, takt: mellan(1.6, 2.6), slar: true, vf: .3, roll: 0, a: 1 }); masar.push(f);
    }
  }
  g.F = g.F.filter(f => !f.lyfter || (f.lyfter = false));
}

// ---------------- molnens skuggor: driver sakta med vinden över hela kartan ----------------
const MOLNRUTA = [4700, 3600], VIND = [46, 17], PX = 7.7; let moln = null;
function molnbild(n) {
  const c = document.createElement('canvas'); c.width = 240; c.height = 120; const x = c.getContext('2d'); x.scale(.8, .8); x.translate(150, 75);
  for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 37 + slump(n, i) * 22, b = (slump(n, i + 9) - .5) * 38, r = (24 + 26 * slump(n, i + 20) * (1 - Math.abs(i - 2.5) / 4)) * 1.5, g = x.createRadialGradient(0, 0, 0, 0, 0, r); for (let k = 0; k <= 8; k++) g.addColorStop(k / 8, `rgba(4,16,34,${(.72 * (1 - sstep(.1, 1, k / 8))).toFixed(3)})`); x.save(); x.translate(a, b); x.scale(1, .72); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2); x.restore(); }
  return c;
}
function molnen(ctx, t, b, a) {
  if (a < .02) return; if (!moln) moln = [1, 2, 3].map(molnbild);
  const ox = t * VIND[0], oy = t * VIND[1], mx = b.W / 2 / b.skala + 1400, y0 = b.kam.y - b.CY / b.skala - 900, y1 = b.kam.y + (b.H - b.CY) / b.skala + 900;
  for (let j = floor((y0 - oy) / MOLNRUTA[1]); j * MOLNRUTA[1] + oy < y1; j++) for (let i = floor((b.kam.x - mx - ox) / MOLNRUTA[0]); i * MOLNRUTA[0] + ox < b.kam.x + mx; i++) {
    const n = ruta(i, j); if (slump(n, 50) > .62) continue; const k = (.85 + .5 * slump(n, 54)) * PX;
    ctx.save(); ctx.globalAlpha = a; ctx.translate((i + .2 + .6 * slump(n, 52)) * MOLNRUTA[0] + ox, (j + .2 + .6 * slump(n, 53)) * MOLNRUTA[1] + oy); ctx.rotate(-.35); ctx.scale(k, k); ctx.drawImage(moln[slump(n, 51) * 3 | 0], -150, -75, 300, 150); ctx.restore();
  }
}

// ---------------- varje bild ----------------
let fore = 0, dt = 0, uppe = [];
const iNarheten = (b, sida, m, f) => { const mx = b.W / 2 / b.skala + m, y0 = b.kam.y - b.CY / b.skala - m, y1 = b.kam.y + (b.H - b.CY) / b.skala + m; for (let j = floor(y0 / sida); j * sida < y1; j++) for (let i = floor((b.kam.x - mx) / sida); i * sida < b.kam.x + mx; i++) f(i, j); };
window.LIV = {
  under(ctx, t, b) {
    dt = klamp(t - fore, 0, .1); fore = t; if (b.zoom >= 2) return; uppe = []; ljuset(); const a = nara(b), ljust = (1 - sstep(.15, .6, natt())) * (1 - .95 * regn()), pa = [];
    iNarheten(b, SVANRUTA, 1500, (i, j) => { const g = familj(i, j, b); if (!g || flyttade.has(g)) return; if (g.borta) { if (syns(b, g.x0, g.y0, 500)) return; g.borta = false; g.tom = passet(); } if (!haller(g, OFTA.svan) || !framme()) return; fyll(g); flyttade.add(g); });      // de som har flugit iväg är tillbaka först när man inte ser det
    for (const g of flyttade) { const L = g.F[0]; if (!syns(b, L.x, L.y, g.flyger ? 5200 : 1500)) { if (g.flyger || g.x !== g.x0) g.borta = true; Object.assign(g, { flyger: null, F: null, mal: null, skram: 0, x: g.x0, y: g.y0 }); flyttade.delete(g); continue; } if (g.flyger) flygarna(g, t, b, dt); else simmarna(g, t, b, dt); for (const f of g.F) (f.z > .02 ? uppe : pa).push(f); }
    const har = new Set(); iNarheten(b, MASRUTA, 700, (i, j) => { const g = vila(i, j, b); if (!g || !g.F && (!haller(g, OFTA.mas) || !framme())) return; har.add(g); guppa(g, t, b, dt, ljust); for (const f of g.F) { f.mas = true; pa.push(f); } });
    for (const g of vilande) if (!har.has(g)) { g.F = null; vilande.delete(g); for (const f of masar) if (f.g === g) { f.g = f.hem = null; f.typ = 'kretsa'; f.kvar = 1; } } for (const g of har) vilande.add(g);
    luften(t, b, dt, ljust); plogar(t, b, dt); if (!pa.length && !ringar.length && !stank.length) return;
    const matt = f => f.mas || f.typ ? MAS : f.unge ? UNGE : SVAN, sy = pa.filter(f => f.bild && syns(b, f.x, f.y, 260));
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const f of sy) if (f.v > 14 && !f.mas) svall(ctx, f, matt(f), a * f.a); ctx.restore(); vattnet(ctx, dt, a);
    for (const f of sy) { const k = matt(f), l = k * 1.5; skugga(ctx, f.bild[0], f.bild[1], f.x - ljusX * l * lang, f.y - ljusY * l * lang, f.h, k * 1.03, .34 * a * f.a, f.bild[2]); }
    for (const f of sy) { const g = 1 + .012 * sin(t * 2.1 + f.n * 3); rita(ctx, f.bild[0], f.bild[1], f.x, f.y, f.h + .035 * sin(t * 1.6 + f.n * 5), matt(f) * g, a * f.a, f.bild[2]); }
  },
  over(ctx, t, b) {
    if (b.zoom >= 2) return; const a = nara(b), ljust = 1 - sstep(.15, .6, natt()); molnen(ctx, t, b, .5 * ljust * a * (1 - regn())); if (!uppe.length && !masar.length && !plogen) return;
    const F = [...uppe, ...(plogen ? plogen.F : []), ...masar].filter(f => f.bild && syns(b, f.x, f.y, 900)), k = f => (f.art ? SEGLARE : f.typ ? MAS : SVAN) * (1 + .22 * f.z), m = f => a * f.a * (f.typ ? ljust * (1 - .9 * regn()) : 1);
    for (const f of F) { const h = f.z * HOJD * lang; skugga(ctx, f.bild[0], f.bild[1], f.x - ljusX * h, f.y - ljusY * h, f.h, k(f) * .94, m(f) * .30 * min(1, styrka) * (1 - .25 * f.z), f.bild[2]); }
    for (const f of F.sort((p, q) => p.z - q.z)) rita(ctx, f.bild[0], f.bild[1], f.x, f.y, f.h, k(f), m(f), f.bild[2]);
  },
  // för test: alltid = true ger fåglar på alla platser. nu() låter måsar och plog komma direkt. familj() är närmaste plats för svanar (flock = true: en som kan lyfta)
  alltid: false, OFTA, PASS, framme, nu() { nastaMas = nastaPlog = nastaFolj = 0; masar = []; plogen = null; },
  familj: (b, x, y, flock) => { let bast = null; for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) { const g = familj(floor(x / SVANRUTA) + i, floor(y / SVANRUTA) + j, b); if (g && (flock === undefined || g.flock === flock) && (!bast || hypot(g.x - x, g.y - y) < hypot(bast.x - x, bast.y - y))) bast = g; } return bast; },
  vilor: (b, x, y) => { let bast = null; for (let i = -3; i < 4; i++) for (let j = -3; j < 4; j++) { const g = vila(floor(x / MASRUTA) + i, floor(y / MASRUTA) + j, b); if (g && (!bast || hypot(g.x - x, g.y - y) < hypot(bast.x - x, bast.y - y))) bast = g; } return bast; },
  borja, get lage() { return { redo, vilande: [...vilande].flatMap(g => g.F || []), grupper: [...flyttade], masar, plogen, ringar: ringar.length, stank: stank.length }; },
};
const vilande = new Set(), flyttade = new Set();      // svangrupperna som rör sig just nu: de nära skärmen
})();
