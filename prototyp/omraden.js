// ================= OMRÅDEN: man börjar i Hemsjön och låser upp resten med fiskekort =================
// Varje område utom Hemsjön har en spärr i ån dit (en timmerbom, och ute till havs en bojlinje).
// Spärren blockerar båten tills man har köpt fiskekortet. Kravet är alltid samma två saker:
// ett visst antal olika arter i fiskeindexet och en kostnad i kronor.
// Framstegen sparas i spelets sparade läge (S.omraden), så "Nollställ allt" låser alla områden igen.
(() => {
const B = window.__bat, SPEL = window.SPEL;
const scen = document.querySelector('#vy-bat .bat-scen'), cv = document.getElementById('batCanvas');
if (!B || !SPEL || !scen || !cv) return;

// fran = området man kommer ifrån; spärren ritas där gränsen mellan områdena går över vattnet.
const OMR = [
  { id: 'hemsjon', namn: 'Hemsjön' },
  { id: 'skogstjarnen', fran: 'hemsjon', namn: 'Skogstjärnen', arter: 5, kr: 200 },
  { id: 'storsjon', fran: 'hemsjon', namn: 'Storsjön', arter: 10, kr: 1400 },
  { id: 'myrtjarnen', fran: 'storsjon', namn: 'Myrtjärnen', arter: 18, kr: 5500 },
  { id: 'langsjon', fran: 'storsjon', namn: 'Långsjön', arter: 24, kr: 14000, bat: 'plast' },
  { id: 'fjallsjon', fran: 'langsjon', namn: 'Fjällsjön', arter: 32, kr: 42000, bat: 'alu' },
  { id: 'skargarden', fran: 'storsjon', namn: 'Skärgården', arter: 38, kr: 90000, bat: 'alu' },
  { id: 'havet', fran: 'skargarden', namn: 'Havet', boj: true, arter: 55, kr: 300000, bat: 'snabb' },
];
if (window.SPRAK) window.SPRAK.lista(OMR, 'namn');
if (window.VARLD && window.VARLD.data.omraden) OMR.splice(0, OMR.length, ...window.VARLD.data.omraden.map(o => ({ id: o.id, namn: o.namn, ...o.lasUpp })));      // en annan värld (varld.js)
const NARA = 430;         // så nära spärren båten ska vara för att kortet ska visas av sig självt

// ---------------- sparat läge ----------------
const S = () => SPEL.S;
const upplast = o => !o.arter || !!(S().omraden && S().omraden[o.id]);
const antalArter = () => Object.keys(S().idx || {}).length;
const pengar = () => S().pengar || 0;
const kr = n => Math.round(n).toLocaleString(SPRAK.lokal) + ' kr';
const pris = o => Math.round(o.kr * (1 - (window.LIVE ? window.LIVE.rea('kort') : 0) / 100));      // fiskekortet, lägre under en rea (live.js)
// vissa områden kräver en tillräckligt stark båt (forsar, strömmar och vågor). Båtarna är rangordnade i utrustning.js.
const batNamn = id => { const U = window.UTRUSTNING; const b = U && U.hitta('bat', id); return b ? b.namn : id; };
const batOk = o => {
  if (!o.bat || !window.UTRUSTNING || !window.utrustning) return true;
  const L = window.UTRUSTNING.batar, har = L.findIndex(b => b.id === window.utrustning.bat().id);
  return har >= L.findIndex(b => b.id === o.bat);
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------------- spärrarna i världen ----------------
// Kartan (karta.js) delar in världen i områden: window.omradeVid(x, y). Ett låst område är som land för båten:
// båten kommer inte närmare än KANT till gränsen. Bommen ritas där gränsen går över ån.
const C = 40;              // rutnätets ruta (världsenheter), samma som kartans områdesbild
let GW = 0, GH = 0, omrGrid = null, vatGrid = null, las = null;   // las = avstånd (världsenheter) till närmaste låsta ruta
let sparrar = [];          // { o, ax, ay, bx, by, nx, ny, L, oppen (0..1), boj: [...] }
const nr = o => OMR.indexOf(o) + 1;
function byggGrid() {
  const [VW, VH] = B.varld;
  GW = Math.ceil(VW / C); GH = Math.ceil(VH / C);
  omrGrid = new Uint8Array(GW * GH); vatGrid = new Uint8Array(GW * GH);
  const idTillNr = {}; OMR.forEach((o, i) => idTillNr[o.namn] = i + 1);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const wx = (x + .5) * C, wy = (y + .5) * C, o = window.omradeVid(wx, wy);
    omrGrid[y * GW + x] = (o && idTillNr[o.namn]) || 1;
    vatGrid[y * GW + x] = B.strand(wx, wy) > 0 ? 1 : 0;
  }
}
function byggLas() {        // avståndsfält (chamfer 3-4) till alla rutor i låsta områden
  const n = GW * GH, d = new Float32Array(n), INF = 1e9;
  const last = OMR.map(o => !upplast(o) && !(sparrar.find(s => s.o === o && s.oppen >= .35)));
  for (let i = 0; i < n; i++) d[i] = last[omrGrid[i] - 1] ? 0 : INF;
  const a = 1, b = 1.4142;
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const i = y * GW + x; let v = d[i];
    if (x > 0) v = Math.min(v, d[i - 1] + a);
    if (y > 0) { v = Math.min(v, d[i - GW] + a); if (x > 0) v = Math.min(v, d[i - GW - 1] + b); if (x < GW - 1) v = Math.min(v, d[i - GW + 1] + b); }
    d[i] = v;
  }
  for (let y = GH - 1; y >= 0; y--) for (let x = GW - 1; x >= 0; x--) {
    const i = y * GW + x; let v = d[i];
    if (x < GW - 1) v = Math.min(v, d[i + 1] + a);
    if (y < GH - 1) { v = Math.min(v, d[i + GW] + a); if (x < GW - 1) v = Math.min(v, d[i + GW + 1] + b); if (x > 0) v = Math.min(v, d[i + GW - 1] + b); }
    d[i] = v;
  }
  for (let i = 0; i < n; i++) d[i] = d[i] >= INF ? 1e9 : (d[i] - .5) * C;
  las = d;
  window.dispatchEvent(new CustomEvent('spärrar-ändrade'));
}
// var gränsen mellan området och området man kommer ifrån går över vattnet
function grans(o) {
  const fran = nr(OMR.find(x => x.id === o.fran)), till = nr(o), pts = [];
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) {
    const i = y * GW + x;
    if (omrGrid[i] !== till || !vatGrid[i]) continue;
    for (const j of [i - 1, i + 1, i - GW, i + GW]) if (omrGrid[j] === fran && vatGrid[j]) { pts.push([(x + .5) * C, (y + .5) * C, ((x + .5) * C + ((j % GW) + .5) * C) / 2, ((y + .5) * C + (((j / GW) | 0) + .5) * C) / 2]); break; }
  }
  return pts.map(p => [p[2], p[3]]);   // mitt emellan rutorna
}
function byggSparrar() {
  byggGrid();
  sparrar = [];
  for (const o of OMR) {
    if (!o.arter) continue;
    const g = grans(o);
    if (!g.length) continue;
    let s;
    if (o.boj) {
      // bojar längs gränsen, ungefär var 420:e enhet, i ordning norr till söder (eller väster till öster, om linjen går mest åt det hållet)
      const spann = k => g.reduce((m, p) => Math.max(m, p[k]), 0) - g.reduce((m, p) => Math.min(m, p[k]), 1e9), led = spann(0) > spann(1) ? 0 : 1;
      g.sort((a, b) => a[led] - b[led] || a[1 - led] - b[1 - led]);
      const boj = [];
      for (const [x, y] of g) if (!boj.some(b => Math.hypot(b.x - x, b.y - y) < 420)) boj.push({ x, y, f: boj.length });
      boj.sort((a, b) => led ? a.y - b.y : a.x - b.x);
      const m = boj[boj.length >> 1];
      s = { boj, led, ax: m.x, ay: m.y, bx: m.x + 1 - led, by: m.y + led };
    } else {
      // rak linje genom gränspunkterna (huvudriktning), som går en bit upp på land på båda sidor
      let mx = 0, my = 0; for (const [x, y] of g) { mx += x; my += y; } mx /= g.length; my /= g.length;
      let sxx = 0, syy = 0, sxy = 0; for (const [x, y] of g) { sxx += (x - mx) ** 2; syy += (y - my) ** 2; sxy += (x - mx) * (y - my); }
      const ang = .5 * Math.atan2(2 * sxy, sxx - syy), c = Math.cos(ang), sn = Math.sin(ang);
      let lo = 0, hi = 0; for (const [x, y] of g) { const t = (x - mx) * c + (y - my) * sn; lo = Math.min(lo, t); hi = Math.max(hi, t); }
      lo -= 130; hi += 130;
      s = { ax: mx + c * lo, ay: my + sn * lo, bx: mx + c * hi, by: my + sn * hi };
    }
    const L = Math.hypot(s.bx - s.ax, s.by - s.ay);
    Object.assign(s, { o, L, nx: -(s.by - s.ay) / L, ny: (s.bx - s.ax) / L, mx: (s.ax + s.bx) / 2, my: (s.ay + s.by) / 2, oppen: upplast(o) ? 1 : 0 });
    sparrar.push(s);
  }
  byggLas();
}
// låsta områden stoppar båten (bat.js frågar via fritt())
window.batHinder = (x, y) => {
  if (!las) return 1e9;
  const gx = Math.max(0, Math.min(GW - 1.001, x / C - .5)), gy = Math.max(0, Math.min(GH - 1.001, y / C - .5));
  const ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, i = iy * GW + ix;
  return (las[i] * (1 - fx) + las[i + 1] * fx) * (1 - fy) + (las[i + GW] * (1 - fx) + las[i + GW + 1] * fx) * fy;
};
let bygger = false;
function starta() {
  if (bygger || sparrar.length || !B.redo || !window.omradeVid) return;
  bygger = true;
  Promise.resolve(window.kartaKlar).then(() => { byggSparrar(); bygger = false; });
}

// ---------------- rita spärrarna ----------------
let stockFarg = null;       // alla stockar är lika breda, så samma toning passar alla
function ritaStock(ctx, x, y, a, L, w, rand, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = 'rgba(0,18,35,.28)'; ctx.beginPath(); ctx.roundRect(-L / 2 + 12, -w / 2 + 16, L, w, w / 2); ctx.fill();
  if (!stockFarg) {
    stockFarg = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
    stockFarg.addColorStop(0, '#b0814f'); stockFarg.addColorStop(.35, '#8a5a32'); stockFarg.addColorStop(1, '#4e311a');
  }
  ctx.fillStyle = stockFarg; ctx.beginPath(); ctx.roundRect(-L / 2, -w / 2, L, w, w / 2); ctx.fill();
  if (rand) {   // röda och vita ränder så att bommen syns tydligt
    ctx.save(); ctx.beginPath(); ctx.roundRect(-L / 2, -w / 2, L, w, w / 2); ctx.clip();
    for (let i = -3; i < 4; i++) { ctx.fillStyle = i & 1 ? 'rgba(245,242,235,.95)' : 'rgba(214,48,40,.95)'; ctx.fillRect(i * L / 7 - L / 14, -w / 2, L / 7, w); }
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-L / 2, w * .1, L, w * .4);
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(255,240,215,.35)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-L / 2 + w / 2, -w * .22); ctx.lineTo(L / 2 - w / 2, -w * .22); ctx.stroke();
  ctx.fillStyle = '#c9a274'; ctx.beginPath(); ctx.ellipse(L / 2 - 5, 0, 7, w / 2 - 3, 0, 0, 6.3); ctx.fill();
  ctx.restore();
}
function ritaPale(ctx, x, y) {
  ctx.fillStyle = 'rgba(0,18,35,.3)'; ctx.beginPath(); ctx.arc(x + 14, y + 18, 40, 0, 6.3); ctx.fill();
  const g = ctx.createRadialGradient(x - 10, y - 10, 3, x, y, 40);
  g.addColorStop(0, '#9a7048'); g.addColorStop(1, '#4a2f18');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 40, 0, 6.3); ctx.fill();
  ctx.strokeStyle = 'rgba(40,25,10,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 24, 0, 6.3); ctx.stroke();
}
function ritaBom(ctx, s, t) {
  const a = Math.atan2(s.by - s.ay, s.bx - s.ax);
  const ang = s.oppen * 1.35;            // halvorna svänger upp mot stranden när bommen öppnas
  const halv = s.L / 2, n = Math.max(2, Math.round(halv / 170)), l = halv / n;
  for (const sida of [0, 1]) {
    const px = sida ? s.bx : s.ax, py = sida ? s.by : s.ay;
    const r = sida ? a + Math.PI - ang : a + ang;
    const c = Math.cos(r), sn = Math.sin(r);
    for (let i = 0; i < n; i++) {
      const d = (i + .5) * l, gung = Math.sin(t * 1.6 + i * 1.3 + sida * 2) * 2.5;
      ritaStock(ctx, px + c * d - sn * gung, py + sn * d + c * gung, r + Math.sin(t * 1.1 + i) * .02, l - 12, 56, i === n - 1, t);
    }
    // kedjan mellan stockarna
    ctx.strokeStyle = 'rgba(40,40,45,.75)'; ctx.lineWidth = 6;
    for (let i = 1; i < n; i++) { const d = i * l; ctx.beginPath(); ctx.arc(px + c * d, py + sn * d, 11, 0, 6.3); ctx.stroke(); }
    ritaPale(ctx, px, py);
  }
}
function ritaBojlinje(ctx, s, t) {
  const k = 1 - s.oppen;
  if (k <= 0) return;
  const kx = B.kam.x, ky = B.kam.y, mx = B.W / B.skala, my = B.H / B.skala;
  const syns = b => Math.abs(b.x - kx) < mx && Math.abs(b.y - ky) < my;
  ctx.globalAlpha = k;
  ctx.strokeStyle = 'rgba(250,245,230,.8)'; ctx.lineWidth = 6;
  for (let i = 0; i + 1 < s.boj.length; i++) {
    const a = s.boj[i], b = s.boj[i + 1];
    if (Math.hypot(b.x - a.x, b.y - a.y) > 640 || !(syns(a) || syns(b))) continue;
    ctx.beginPath(); ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo((s.led ? a.x : (a.x + b.x) / 2) + Math.sin(t * .8 + a.f) * 16, (a.y + b.y) / 2, b.x, b.y); ctx.stroke();
  }
  for (const b of s.boj) {
    if (!syns(b)) continue;
    const g = Math.sin(t * 2 + b.f * 1.3) * 3, r = 44 * (.4 + .6 * k);
    ctx.fillStyle = 'rgba(0,20,40,.3)'; ctx.beginPath(); ctx.arc(b.x + 14, b.y + 17, r, 0, 6.3); ctx.fill();
    const gr = ctx.createRadialGradient(b.x - 8, b.y + g - 8, 3, b.x, b.y + g, r);
    gr.addColorStop(0, '#ffe98a'); gr.addColorStop(1, '#e0a400');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(b.x, b.y + g, r, 0, 6.3); ctx.fill();
    ctx.strokeStyle = 'rgba(20,36,61,.55)'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(b.x - r * .7, b.y + g); ctx.lineTo(b.x + r * .7, b.y + g); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
// ---------------- skyltarna med områdets namn ----------------
// En liten träskylt som står på land bredvid bommen, så att båten aldrig åker över den. Hänglåset är stängt tills man har allt
// som krävs för fiskekortet, då blir det grönt och öppet. Trycker man på skylten visas fiskekortet.
const SKYLT_H = 28, SKYLT_RAND = 14, STOLPE = 10;   // brädans höjd, luft runt den i bilden (lås och skugga) och stolparna under, i px på en vanlig telefon
const SKYLT_TEXT = '900 16px Nunito, system-ui, sans-serif';
const BOJ_SKYLT = 3000;     // ute till havs är bojlinjen lång: flera skyltar med minst så långt emellan (världsenheter)
let skyltar = [];           // skärmrutor för skyltarna (för tryck)
let skyltBilder = {};       // färdigritade skyltar, så att träet och texten bara ritas en gång
let bredder = {};           // textens bredd mäts en gång per namn (och igen när typsnittet har laddats)
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { bredder = {}; skyltBilder = {}; });
const matt = document.createElement('canvas').getContext('2d');
function skyltBredd(o) {
  if (!(o.id in bredder)) { matt.font = SKYLT_TEXT; bredder[o.id] = Math.ceil(matt.measureText(o.namn).width) + 34; }
  return bredder[o.id];
}
function ritaLas(c, x, y, oppet) {
  c.fillStyle = 'rgba(20,12,4,.35)'; c.beginPath(); c.arc(x + 1, y + 2, 11, 0, 6.3); c.fill();
  c.fillStyle = oppet ? '#2a8f48' : '#fff6e2'; c.beginPath(); c.arc(x, y, 11, 0, 6.3); c.fill();
  c.strokeStyle = oppet ? '#fff' : '#5a3a1e'; c.lineWidth = 1.6; c.stroke();
  const f = oppet ? '#fff' : '#5a3a1e';
  c.strokeStyle = f; c.lineWidth = 2; c.lineCap = 'round';
  c.beginPath();
  if (oppet) { c.moveTo(x - 3, y - .5); c.lineTo(x - 3, y - 3.5); c.arc(x, y - 3.5, 3, Math.PI, -.35); }   // bygeln har släppt på ena sidan
  else { c.moveTo(x - 3, y - .5); c.lineTo(x - 3, y - 2.5); c.arc(x, y - 2.5, 3, Math.PI, 0); c.lineTo(x + 3, y - .5); }
  c.stroke();
  c.fillStyle = f; c.beginPath(); c.roundRect(x - 5, y - 1, 10, 7.5, 2); c.fill();
}
function skyltBild(o, ok, skala) {
  const nyckel = o.id + ok + skala.toFixed(2);
  if (skyltBilder[nyckel]) return skyltBilder[nyckel];
  const w = skyltBredd(o), h = SKYLT_H, R = SKYLT_RAND, duk = document.createElement('canvas'), c = duk.getContext('2d');
  duk.width = Math.ceil((w + 2 * R) * skala); duk.height = Math.ceil((h + 2 * R) * skala);
  c.scale(skala, skala); c.translate(R, R);
  const stolpe = x => {
    c.fillStyle = 'rgba(10,20,10,.28)'; c.beginPath(); c.ellipse(x + 5, h + STOLPE - 1, 8, 3, 0, 0, 6.3); c.fill();
    const g = c.createLinearGradient(x - 3.5, 0, x + 3.5, 0); g.addColorStop(0, '#9a7048'); g.addColorStop(1, '#4a2f18');
    c.fillStyle = g; c.beginPath(); c.roundRect(x - 3.5, h - 6, 7, STOLPE + 6, 2); c.fill();
  };
  stolpe(w * .24); stolpe(w * .76);
  c.fillStyle = 'rgba(10,20,10,.3)'; c.beginPath(); c.roundRect(2, 4, w, h, 7); c.fill();
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8f5f36'); g.addColorStop(.5, '#7a4d2a'); g.addColorStop(1, '#623b1e');
  c.fillStyle = g; c.beginPath(); c.roundRect(0, 0, w, h, 7); c.fill();
  c.save(); c.clip();
  let slump = 7 + nr(o) * 13; const r = () => (slump = slump * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 9; i++) {      // ådring
    const y = (i + .3 + r() * .5) * h / 9, x = r() * w * .5, l = w * (.3 + r() * .6), b = (r() - .5) * 5;
    c.strokeStyle = r() < .6 ? 'rgba(50,28,10,.32)' : 'rgba(235,190,130,.22)'; c.lineWidth = .7 + r() * .7;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + b, x + l, y); c.stroke();
  }
  c.fillStyle = 'rgba(255,232,190,.45)'; c.fillRect(0, 0, w, 1.4);
  c.fillStyle = 'rgba(40,20,6,.45)'; c.fillRect(0, h - 2.2, w, 2.2);
  c.restore();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = SKYLT_TEXT;
  c.fillStyle = 'rgba(40,20,6,.8)'; c.fillText(o.namn, w / 2 + 3, h / 2 + 2.2);
  c.fillStyle = '#fff6e2'; c.fillText(o.namn, w / 2 + 3, h / 2 + 1);
  ritaLas(c, 2, h / 2, ok);
  return (skyltBilder[nyckel] = duk);
}
// Var skylten ska stå: så nära bommens ände det går där hela skylten är på land. Går inte det får den stå i det låsta området,
// dit båten ändå inte kommer. (hw, hh) är halva skylten i världsenheter.
function hittaPlats(s, x0, y0, hw, hh) {
  const till = nr(s.o), M = 45;         // luft mellan skylten och vattnet
  // båten kommer från andra sidan bommen, så där är skärmens mitt
  const sida = window.omradeVid(s.mx + s.nx * 300, s.my + s.ny * 300).namn === s.o.namn ? -1 : 1, mitt = s.mx + s.nx * 350 * sida;
  let bast = null;
  for (let iy = -8; iy <= 8; iy++) for (let ix = -8; ix <= 8; ix++) {
    const x = x0 + ix / 8 * (hw + 420), y = y0 + iy / 8 * (hh + 620);
    const dx = Math.max(0, Math.abs(x - x0) - hw), dy = Math.max(0, Math.abs(y - y0) - hh), d = Math.hypot(dx, dy);
    if (d < 70) continue;               // täck inte bommens påle eller bojen
    let vatten = 0, ok = true;
    for (let j = -1; j <= 1 && ok; j++) for (let i = -3; i <= 3; i++) {
      const px = x + i / 3 * (hw + M), py = y + j * (hh + M);
      if (B.strand(px, py) < 0) continue;
      const g = omrGrid[Math.max(0, Math.min(GH - 1, py / C | 0)) * GW + Math.max(0, Math.min(GW - 1, px / C | 0))];
      if (g !== till) { ok = false; break; }
      vatten++;
    }
    if (!ok) continue;
    // nära bommens ände, helst helt på land och inte så långt ut åt sidan att den hamnar utanför en stående telefon
    const pris = d + Math.hypot(x - x0, y - y0) * .25 + vatten * 200 + Math.max(0, Math.abs(x - mitt) + hw - 1000) * .7;
    if (!bast || pris < bast.pris) bast = { x, y, pris };
  }
  return bast;
}
// skyltarnas platser räknas ut en gång per storlek (bara när skärmen byter storlek)
function skyltPlatser(s, hw, hh) {
  const nyckel = Math.round(hw) + 'x' + Math.round(hh);
  if (s.skyltNyckel === nyckel) return s.skyltPlatser;
  s.skyltNyckel = nyckel;
  if (!s.o.boj) {
    const p = [[s.ax, s.ay], [s.bx, s.by]].map(([x, y]) => hittaPlats(s, x, y, hw, hh)).filter(Boolean).sort((a, b) => a.pris - b.pris)[0];
    return (s.skyltPlatser = [p || { x: s.mx, y: s.my }]);
  }
  // bojlinjen: helst på skären, och minst BOJ_SKYLT emellan
  const ut = [], alla = s.boj.map(b => hittaPlats(s, b.x, b.y, hw, hh)).filter(p => p && p.y > 900 && p.y < GH * C - 900 && p.x > 900 && p.x < GW * C - 900).sort((a, b) => a.pris - b.pris);
  for (const p of alla) if (!ut.some(q => Math.abs(s.led ? q.y - p.y : q.x - p.x) < BOJ_SKYLT)) ut.push(p);
  return (s.skyltPlatser = ut);
}
function ritaSkylt(ctx, s) {
  const syns = 1 - (B.zoom - 1) / 1.2;           // tonas bort när kameran zoomar in för att fiska
  if (syns <= 0) return;
  const S0 = B.skala / B.zoom, k = Math.max(.92, Math.min(1.5, S0 / .117)), v = k / S0;   // v = världsenheter per px i skylten
  const w = skyltBredd(s.o), h = SKYLT_H, dpr = Math.min(2, devicePixelRatio || 1);
  const ok = antalArter() >= s.o.arter && pengar() >= pris(s.o) && batOk(s.o);
  let bild = null;
  for (const p of skyltPlatser(s, (w / 2 + 9) * v, (h / 2 + 5) * v)) {
    const sx = B.W / 2 + (p.x - B.kam.x) * B.skala, sy = B.CY + (p.y - B.kam.y) * B.skala;
    if (sx < -150 || sy < -60 || sx > B.W + 150 || sy > B.H + 60) continue;
    bild = bild || skyltBild(s.o, ok, k * dpr);
    const R = SKYLT_RAND, x = p.x - (w / 2 - 4) * v, y = p.y - (h / 2 + 4) * v;   // brädans övre vänstra hörn
    ctx.globalAlpha = Math.min(1, syns);
    ctx.drawImage(bild, x - R * v, y - R * v, (w + 2 * R) * v, (h + 2 * R) * v);
    ctx.globalAlpha = 1;
    const tw = (w + 24) * k, th = Math.max(52, (h + 16) * k);      // lite större tryckyta än skylten
    skyltar.push({ s, p, x: sx - tw / 2, y: sy - th / 2, w: tw, h: th });
  }
}
window.batRita = (ctx, t) => {
  if (!sparrar.length) { starta(); return; }
  skyltar = [];
  const mx = B.W / 2 / B.skala, my = B.H / B.skala;
  for (const s of sparrar) {
    if (s.oppen > 0 && s.oppen < 1) { const f = s.oppen; if (!s.t0) s.t0 = t; s.oppen = Math.max(.001, Math.min(1, (t - s.t0) / 1.6)); if (f < .35 && s.oppen >= .35) byggLas(); }   // öppnas på ungefär 1,5 sekund; båten släpps igenom när den är halvöppen
    if (!upplast(s.o) && s.oppen) { s.oppen = 0; lastOm(); }                   // efter "Nollställ allt"
    if (s.o.boj) ritaBojlinje(ctx, s, t);
    else if (Math.abs(s.mx - B.kam.x) < mx + s.L + 100 && Math.abs(s.my - B.kam.y) < my + s.L + 100) ritaBom(ctx, s, t);   // bara bommar som syns
  }
  for (const s of sparrar) if (s.oppen === 0) ritaSkylt(ctx, s);
  kollaNarhet(t);
};

// ---------------- kortet vid spärren ----------------
const el = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; };
let kort = null, kortFor = null, kortTryckt = null;   // kortTryckt = spärren vars skylt man tryckte på senast
const KORT_TID = 10;            // sekunder innan kortet försvinner av sig själv (Melvin 2026-12-22)
let kortVisat = 0, forraT = 0;  // hur länge kortet har synts; tiden står still i andra flikar och när spelet är i bakgrunden
const avvisad = {};   // spärrar man har stängt kortet för; visas igen när båten har åkt en bit bort
function flikHojd() { const f = document.getElementById('flikar'), r = f && f.getBoundingClientRect(); return r && r.width > r.height ? Math.max(0, innerHeight - r.top) : 0; }   // 0 i liggande läge, då står flikarna till vänster
const kravRad = (ok, text) => `<div class="omr-krav ${ok ? 'ok' : ''}"><i aria-hidden="true"></i><span>${text}</span></div>`;
// arterna i sjön (karta.js) som spelaren inte har fångat än, de vanligaste först, och om fisken är värd mer där än i alla sjöar man redan har
const sjoFor = o => (window.OMRADEN || []).find(x => x.id === o.id) || { arter: {} };
const nyaArter = o => { const A = sjoFor(o).arter; return Object.keys(A).filter(id => SPEL.SP[id] && !(S().idx || {})[id]).sort((a, b) => 'vosml'.indexOf(A[a]) - 'vosml'.indexOf(A[b])); };
const vardMer = o => (sjoFor(o).varde || 1) > Math.max(...OMR.filter(upplast).map(x => sjoFor(x).varde || 1));
function visaKort(s) {
  stangKort(); if (window.RESA && window.RESA.oppet) window.RESA.stang();      // skeppets kort (resa.js) ligger på samma ställe
  const o = s.o, a = antalArter(), p = pengar();
  const okA = a >= o.arter, okP = p >= pris(o), okB = batOk(o), ok = okA && okP && okB;
  const vad = !o.boj ? TXT`Bommen till ${o.namn}` : window.VARLD.hemma ? TXT('Bojlinjen ut mot havet') : TXT`Bojlinjen till ${o.namn}`;
  let tips = '';
  if (!okA) tips = o.arter - a === 1 ? TXT('Fånga 1 art till som du inte har fått förut.') : TXT`Fånga ${o.arter - a} arter till som du inte har fått förut.`;
  else if (!okB) tips = TXT`Köp en ${batNamn(o.bat)} eller bättre i Butiken.`;
  else if (!okP) tips = TXT`Sälj fisk i Hinken så att du får ${kr(pris(o) - p)} till.`;
  const nya = nyaArter(o), n = nya.length, plats = innerHeight < 720 ? 4 : 8, visa = nya.slice(0, n > plats ? plats - 1 : plats);
  kort = el(`<div class="omr-kort" role="dialog" aria-label="${TXT`${esc(vad)} är stängd. Fiskekort för ${esc(o.namn)}`}">
    <div class="omr-sjo">
      <div class="omr-bild" style="background-image:url(${window.VARLD.bild('sjo/' + o.id + '.webp')})"><b>${esc(o.namn)}</b>${n || vardMer(o) ? `<span>${[n > 1 ? TXT`${n} nya arter` : n ? TXT('1 ny art') : '', vardMer(o) ? TXT(n ? 'fisken är värd mer' : 'Fisken är värd mer') : ''].filter(Boolean).join(TXT(', och '))}</span>` : ''}</div>
      ${n ? `<div class="omr-nya" style="--k:${Math.min(4, n)}">${visa.map(id => `<i><img src="${SPEL.SP[id].img}" alt=""></i>`).join('')}${n > plats ? `<i>+${n - visa.length}</i>` : ''}</div>` : ''}
    </div>
    <div class="omr-kop">
      <div class="omr-kraven">${kravRad(okA, okA ? TXT`${o.arter} arter` : TXT`${a} av ${o.arter} arter`)}${o.bat ? kravRad(okB, esc(batNamn(o.bat))) : ''}</div>
      ${tips ? `<p class="omr-tips">${tips}</p>` : ''}
      ${okP ? `<button class="knapp gron" data-a="kop" ${ok ? '' : 'disabled'}><span>${TXT`Köp fiskekort ${kr(pris(o))}`}</span></button>`
        : `<div class="spar"><i style="width:${(Math.max(0, p) / pris(o) * 100).toFixed(1)}%"></i><b>${TXT`${Math.floor(p).toLocaleString(SPRAK.lokal)} av ${kr(pris(o))}`}</b></div>`}
      <button class="knapp vit-bla" data-a="stang"><span>${TXT('Inte nu')}</span></button>
    </div>
  </div>`);
  kort.style.bottom = (flikHojd() + 14) + 'px';
  kort.querySelector('[data-a=stang]').onclick = avvisaKort;
  if (okP) kort.querySelector('[data-a=kop]').onclick = () => kop(s);
  scen.appendChild(kort); kortFor = s; kortVisat = 0;
}
function stangKort() { if (kort) kort.remove(); kort = null; kortFor = null; }
// "Inte nu", eller när tiden har gått: kortet tonas bort och kommer tillbaka först när båten har varit en bit bort (eller vid tryck på skylten)
function avvisaKort() {
  if (!kort) return;
  const k = kort;
  avvisad[kortFor.o.id] = 1; kort = null; kortFor = null;
  k.classList.add('borta'); setTimeout(() => k.remove(), 300);
}
function seg(x, y, s) {    // avstånd från (x, y) till bommens linje
  const dx = s.bx - s.ax, dy = s.by - s.ay, l2 = dx * dx + dy * dy;
  const k = Math.max(0, Math.min(1, ((x - s.ax) * dx + (y - s.ay) * dy) / l2));
  return Math.hypot(x - s.ax - dx * k, y - s.ay - dy * k);
}
function avstand(s) {
  if (!s.o.boj) return seg(B.bat.x, B.bat.y, s);
  let m = 1e9; for (const b of s.boj) m = Math.min(m, Math.hypot(b.x - B.bat.x, b.y - B.bat.y)); return m;
}
// ett område har låsts igen (Testa-fliken eller Nollställ allt): bygg om, och flytta hem båten om den står i ett låst område
function lastOm() {
  byggLas();
  if (window.batHinder(B.bat.x, B.bat.y) < 60) { B.bat.x = B.start.x; B.bat.y = B.start.y; B.kam.x = B.bat.x; B.kam.y = B.bat.y; B.bat.v = 0; }
}
let senast = '';
function kollaNarhet(t) {
  if (!document.getElementById('vy-bat').classList.contains('aktiv')) return;
  const dt = Math.min(.5, Math.max(0, t - forraT)); forraT = t;
  for (const s of sparrar) {
    if (s.oppen) continue;
    const d = avstand(s);
    if (d > 950) delete avvisad[s.o.id];
    if (d < NARA && !avvisad[s.o.id] && kortFor !== s && !(window.RESA && window.RESA.oppet)) { kortTryckt = null; visaKort(s); }
  }
  if (kortFor && kortFor !== kortTryckt && avstand(kortFor) > 900) stangKort();   // (tryckte man på skylten på håll får kortet vara kvar)
  // håll kortets siffror aktuella (pengar, arter och priset kan ändras medan det är öppet)
  if (kortFor) { const k = antalArter() + '|' + pengar() + '|' + pris(kortFor.o); if (k !== senast) { senast = k; const s = kortFor; visaKort(s); } }
  if (kortFor && (kortVisat += dt) >= KORT_TID) avvisaKort();
}
// tryck på en skylt öppnar kortet, och båten åker till bommen (bat.js frågar via skyltMal, för skylten står på land)
const skyltVid = (x, y) => skyltar.find(k => x > k.x && x < k.x + k.w && y > k.y && y < k.y + k.h);
function skyltMal(x, y) {
  const t = skyltVid(x, y);
  if (!t) return null;
  if (!t.s.o.boj) return { x: t.s.mx, y: t.s.my };
  return t.s.boj.reduce((a, b) => Math.hypot(b.x - t.p.x, b.y - t.p.y) < Math.hypot(a.x - t.p.x, a.y - t.p.y) ? b : a);
}
// Åk dit på trofén för en sjö som är låst (samlingar.js): båten åker till bommen eller bojlinjen, och där öppnas fiskekortet av sig självt.
// port() ger spärren, eller null om sjön är öppen eller om båten inte kan komma fram (sjön framför bommen är också låst)
function port(id) {
  const s = sparrar.find(s => s.o.id === id), fran = s && OMR.find(o => o.id === s.o.fran);
  return fran && !upplast(s.o) && upplast(fran) ? s : null;
}
// Bojlinjen är lång och går delvis bakom öar: båten åker till den närmaste bojen som det går att komma intill
function akTillPort(id) {
  const s = port(id); if (!s) return;
  const langt = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), intill = b => { const n = window.Vagsok.nabar(B.bat, b); return n === undefined ? B.strand(b.x, b.y) > 300 : !n || langt(n, b) < 300; };
  const bojar = s.o.boj ? [...s.boj].sort((a, b) => langt(a, B.bat) - langt(b, B.bat)) : [], p = bojar.find(intill) || bojar[0] || { x: s.mx, y: s.my };
  delete avvisad[id]; B.akTill(p.x, p.y);
}
let ner = null;
cv.addEventListener('pointerdown', e => { ner = { x: e.clientX, y: e.clientY }; });
cv.addEventListener('pointerup', e => {
  if (!ner || Math.hypot(e.clientX - ner.x, e.clientY - ner.y) > 14) return;
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  const t = skyltVid(x, y);
  if (t) { delete avvisad[t.s.o.id]; kortTryckt = t.s; visaKort(t.s); }
});

// ---------------- köpa fiskekort och fira ----------------
function kop(s) {
  const o = s.o, St = S();
  if (antalArter() < o.arter || pengar() < pris(o) || !batOk(o)) return;
  const betalt = pris(o); St.pengar -= betalt;
  St.omraden = St.omraden || {};
  St.omraden[o.id] = Date.now();
  SPEL.spara(); SPEL.ritaPengar(); if (window.Dagbok) window.Dagbok.skriv('kort', o.id, betalt);
  stangKort();
  s.oppen = .001; s.t0 = 0;
  window.dispatchEvent(new CustomEvent('omrade-upplast', { detail: { id: o.id, namn: o.namn } }));
  fira(o);
  ritaKnapp();
}
function fanfar() {               // ljudet byggs i ljud.js
  if (!window.LJUD) return;
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => LJUD.not(f, .05 + (i < 4 ? i * .13 : .52 + (i - 4) * .2), i === 5 ? 1.1 : .35, .15));
}
function fira(o) {
  const f = el(`<div class="omr-fest" role="status">
    <div class="omr-konfetti"></div>
    <div class="omr-fest-kort">
      <p class="omr-liten">${TXT('Nytt område!')}</p>
      <h2>${esc(o.namn)}</h2>
      <p>${!o.boj ? TXT`Bommen är öppen. Nu kan du åka till ${esc(o.namn)}!` : window.VARLD.hemma ? TXT('Bojlinjen är borta. Nu kan du åka ut på havet!') : TXT`Bojlinjen är borta. Nu kan du åka till ${esc(o.namn)}!`}</p>
      <button class="knapp gron"><span>${TXT('Härligt!')}</span></button>
    </div>
  </div>`);
  const k = f.querySelector('.omr-konfetti');
  const farg = ['#d6302a', '#f2b630', '#2a8f48', '#1f5f99', '#13808f', '#ffffff', '#ff8fb1'];
  for (let i = 0; i < 70; i++) {
    const b = document.createElement('i');
    b.style.left = Math.random() * 100 + '%';
    b.style.background = farg[i % farg.length];
    b.style.animationDelay = (Math.random() * .9).toFixed(2) + 's';
    b.style.animationDuration = (2.2 + Math.random() * 1.6).toFixed(2) + 's';
    b.style.setProperty('--x', ((Math.random() - .5) * 160).toFixed(0) + 'px');
    b.style.setProperty('--r', ((Math.random() - .5) * 1440).toFixed(0) + 'deg');
    k.appendChild(b);
  }
  const bort = () => { f.classList.add('borta'); setTimeout(() => f.remove(), 400); };
  f.querySelector('button').onclick = bort;
  scen.appendChild(f);
  fanfar();
  setTimeout(bort, 6000);
}

// (knappen "Områden" uppe i hörnet är borttagen, Melvin 2026-12-21)
function ritaKnapp() {}

// ---------------- Testa-fliken: snabbknappar för områdena ----------------
const testa = document.getElementById('vy-testa');
if (testa) {
  const k = el(`<div class="kort">
    <h2>Områden</h2>
    <p class="sub">Lås upp alla områden direkt, eller lås dem igen. Pengar och index påverkas inte.</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap">
      <button class="knapp gron" data-a="alla" style="flex:1"><span>Lås upp alla</span></button>
      <button class="knapp vit-bla" data-a="las" style="flex:1"><span>Lås alla igen</span></button>
    </div>
  </div>`);
  k.querySelector('[data-a=alla]').onclick = () => { const St = S(); St.omraden = {}; OMR.forEach(o => { if (o.arter) St.omraden[o.id] = Date.now(); }); SPEL.spara(); sparrar.forEach(s => s.oppen = 1); byggLas(); ritaKnapp(); };
  k.querySelector('[data-a=las]').onclick = () => { S().omraden = {}; SPEL.spara(); sparrar.forEach(s => s.oppen = 0); lastOm(); ritaKnapp(); };
  const sista = testa.lastElementChild;
  testa.insertBefore(k, sista);
}

// ---------------- namnet på området man är i (från kartans window.omradeVid) ----------------
const namnEl = el(`<p class="omr-namn borta" aria-live="polite"></p>`);
scen.appendChild(namnEl);
// Namnet visas BARA när båten åker in i ett annat område än det den var i (Melvin 2026-12-21),
// alltså inte när spelet startar eller när man byter till Båt-fliken.
let iOmrade = null, harAkt = false, kartaInne = false, namnTimer = 0;
if (window.kartaKlar) window.kartaKlar.then(() => { kartaInne = true; });   // innan dess svarar omradeVid alltid Hemsjön
const gomNamn = () => { clearTimeout(namnTimer); namnEl.classList.add('borta'); };
setInterval(() => {
  if (!kartaInne || !B.redo) return;
  if (!document.getElementById('vy-bat').classList.contains('aktiv')) { gomNamn(); return; }
  if (B.bat.v > 0) harAkt = true;
  const o = window.omradeVid(B.bat.x, B.bat.y), n = o && o.namn;
  if (!n || n === iOmrade) return;
  const visa = iOmrade !== null && harAkt;   // vid start kan båten flyttas till en säker plats (kollaPlats i bat.js), det räknas inte
  if (visa && window.Dagbok) window.Dagbok.skriv('omrade', o.id);
  iOmrade = n;
  if (!visa) return;
  namnEl.textContent = n; namnEl.classList.remove('borta');
  if (window.Samlingar) window.Samlingar.skylt(namnEl, o.id);      // namnet i guld när man har sjöns pokal
  clearTimeout(namnTimer); namnTimer = setTimeout(gomNamn, 3500);
}, 400);

// Öppnar ett område utan fiskekort (gavor.js), och områdena man måste åka igenom för att komma dit
function ge(id) {
  for (let o = OMR.find(x => x.id === id); o && o.arter; o = OMR.find(x => x.id === o.fran)) {
    if (upplast(o)) continue;
    (S().omraden = S().omraden || {})[o.id] = Date.now();
    const s = sparrar.find(x => x.o === o); if (s) { s.oppen = .001; s.t0 = 0; if (kortFor === s) stangKort(); }
    window.dispatchEvent(new CustomEvent('omrade-upplast', { detail: { id: o.id, namn: o.namn } }));
  }
  SPEL.spara();
}
// Låser ett område igen (gavor.js), och områdena bakom det. Ger tillbaka vilka som låstes. Bommen fälls när kartan ritas (batRita),
// och ligger båten där hamnar den i Hemsjön (lastOm).
function lasIgen(id) {
  const bakom = o => o && (o.id === id || bakom(OMR.find(x => x.id === o.fran))), bort = OMR.filter(o => o.arter && S().omraden && S().omraden[o.id] && bakom(o)).map(o => o.id);
  for (const x of bort) delete S().omraden[x];
  return bort;
}
window.UPPLASNING = { lista: OMR, ge, lasIgen, upplast: id => { const o = OMR.find(x => x.id === id || x.namn === id); return o ? upplast(o) : false; }, get sparrar() { return sparrar; }, skyltMal, port, akTillPort, byggOm: byggSparrar, visaKort: id => { const s = sparrar.find(x => x.o.id === id); if (s) visaKort(s); } };
})();
