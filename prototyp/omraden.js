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
  { id: 'skogstjarnen', fran: 'hemsjon', namn: 'Skogstjärnen', arter: 5, kr: 250 },
  { id: 'storsjon', fran: 'hemsjon', namn: 'Storsjön', arter: 10, kr: 2000 },
  { id: 'myrtjarnen', fran: 'storsjon', namn: 'Myrtjärnen', arter: 18, kr: 8000 },
  { id: 'langsjon', fran: 'storsjon', namn: 'Långsjön', arter: 24, kr: 20000, bat: 'plast' },
  { id: 'fjallsjon', fran: 'langsjon', namn: 'Fjällsjön', arter: 32, kr: 60000, bat: 'alu' },
  { id: 'skargarden', fran: 'storsjon', namn: 'Skärgården', arter: 38, kr: 120000, bat: 'alu' },
  { id: 'havet', fran: 'skargarden', namn: 'Havet', boj: true, arter: 55, kr: 390000, bat: 'snabb' },
];
const NARA = 430;         // så nära spärren båten ska vara för att kortet ska visas av sig självt

// ---------------- sparat läge ----------------
const S = () => SPEL.S;
const upplast = o => !o.arter || !!(S().omraden && S().omraden[o.id]);
const antalArter = () => Object.keys(S().idx || {}).length;
const pengar = () => S().pengar || 0;
const kr = n => Math.round(n).toLocaleString('sv-SE') + ' kr';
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
      // bojar längs gränsen, ungefär var 420:e enhet, i ordning norr till söder
      g.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      const boj = [];
      for (const [x, y] of g) if (!boj.some(b => Math.hypot(b.x - x, b.y - y) < 420)) boj.push({ x, y, f: boj.length });
      boj.sort((a, b) => a.y - b.y);
      const m = boj[boj.length >> 1];
      s = { boj, ax: m.x, ay: m.y, bx: m.x, by: m.y + 1 };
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
    ctx.quadraticCurveTo(a.x + Math.sin(t * .8 + a.f) * 16, (a.y + b.y) / 2, b.x, b.y); ctx.stroke();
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
// var skylten med områdets namn ska stå (i världen)
function skyltPunkt(s) {
  if (!s.o.boj) return { x: s.mx, y: s.my };
  let bast = null;
  for (const b of s.boj) if (!bast || Math.abs(b.y - B.bat.y) < Math.abs(bast.y - B.bat.y)) bast = b;
  return bast ? { x: bast.x, y: bast.y } : { x: s.mx, y: B.bat.y };
}
let skyltar = [];   // skärmrutor för skyltarna (för tryck)
// textens bredd mäts en gång per text (och igen när typsnittet har laddats)
let bredder = {};
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { bredder = {}; });
function textBredd(ctx, font, text) {
  const k = font + text;
  if (!(k in bredder)) { ctx.font = font; bredder[k] = ctx.measureText(text).width; }
  return bredder[k];
}
function ritaSkylt(ctx, s) {
  const p = skyltPunkt(s), dpr = Math.min(2, devicePixelRatio || 1);
  const sx = B.W / 2 + (p.x - B.kam.x) * B.skala, sy = B.CY + (p.y - B.kam.y) * B.skala - 52;
  if (sx < -200 || sy < -100 || sx > B.W + 200 || sy > B.H + 100) return;
  const ok = antalArter() >= s.o.arter && pengar() >= s.o.kr && batOk(s.o);
  ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const t1 = s.o.namn, t2 = ok ? 'Tryck för att låsa upp' : 'Låst område';
  const w1 = textBredd(ctx, '900 21px Nunito, system-ui, sans-serif', t1), w2 = textBredd(ctx, '800 15px Nunito, system-ui, sans-serif', t2);
  const w = Math.max(w1, w2) + 34, h = 58, x = sx - w / 2, y = sy - h / 2;
  ctx.fillStyle = 'rgba(20,36,61,.22)'; ctx.beginPath(); ctx.roundRect(x, y + 4, w, h, 18); ctx.fill();
  ctx.fillStyle = ok ? '#2a8f48' : '#fff'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();
  ctx.beginPath(); ctx.moveTo(sx - 9, y + h - 1); ctx.lineTo(sx, y + h + 10); ctx.lineTo(sx + 9, y + h - 1); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = ok ? '#fff' : '#14243d'; ctx.font = '900 21px Nunito, system-ui, sans-serif'; ctx.fillText(t1, sx, y + 21);
  ctx.fillStyle = ok ? 'rgba(255,255,255,.9)' : '#4a5d78'; ctx.font = '800 15px Nunito, system-ui, sans-serif'; ctx.fillText(t2, sx, y + 42);
  ctx.restore();
  skyltar.push({ s, x, y, w, h: h + 10 });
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
let kort = null, kortFor = null;
const KORT_TID = 10;            // sekunder innan kortet försvinner av sig själv (Melvin 2026-12-22)
let kortVisat = 0, forraT = 0;  // hur länge kortet har synts; tiden står still i andra flikar och när spelet är i bakgrunden
const avvisad = {};   // spärrar man har stängt kortet för; visas igen när båten har åkt en bit bort
function flikHojd() { const f = document.getElementById('flikar'); return f ? Math.max(0, innerHeight - f.getBoundingClientRect().top) : 0; }
function kravRad(ok, text, status) {
  return `<div class="omr-krav ${ok ? 'ok' : ''}"><i aria-hidden="true"></i><span>${text}</span><em>${status}</em></div>`;
}
function visaKort(s) {
  stangKort();
  const o = s.o, a = antalArter(), p = pengar();
  const okA = a >= o.arter, okP = p >= o.kr, okB = batOk(o), ok = okA && okP && okB;
  const vad = o.boj ? 'Bojlinjen ut mot havet' : 'Bommen till ' + o.namn;
  let tips = '';
  if (!okA) tips = `Fånga ${o.arter - a} ${o.arter - a === 1 ? 'art' : 'arter'} till som du inte har fått förut.`;
  else if (!okB) tips = `Köp en ${batNamn(o.bat)} eller bättre i Butiken.`;
  else if (!okP) tips = `Sälj fisk i Hinken så att du får ${kr(o.kr - p)} till.`;
  kort = el(`<div class="omr-kort" role="dialog" aria-label="${esc(vad)}">
    <p class="omr-liten">${esc(vad)} är stängd</p>
    <h3>Fiskekort för ${esc(o.namn)}</h3>
    ${kravRad(okA, `Fånga ${o.arter} olika arter`, `${Math.min(a, o.arter)} av ${o.arter}`)}
    ${o.bat ? kravRad(okB, `Du behöver ${batNamn(o.bat)} eller bättre`, okB ? 'Klart' : 'Saknas') : ''}
    ${kravRad(okP, `Fiskekortet kostar ${kr(o.kr)}`, `Du har ${kr(p)}`)}
    ${tips ? `<p class="omr-tips">${tips}</p>` : ''}
    <button class="knapp gron" data-a="kop" ${ok ? '' : 'disabled'}><span>Köp fiskekort för ${kr(o.kr)}</span></button>
    <button class="knapp vit-bla" data-a="stang"><span>Inte nu</span></button>
  </div>`);
  kort.style.bottom = (flikHojd() + 14) + 'px';
  kort.querySelector('[data-a=stang]').onclick = avvisaKort;
  kort.querySelector('[data-a=kop]').onclick = () => kop(s);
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
  if (window.batHinder(B.bat.x, B.bat.y) < 60) { B.bat.x = 7000; B.bat.y = 15600; B.kam.x = B.bat.x; B.kam.y = B.bat.y; B.bat.v = 0; }
}
let senast = '';
function kollaNarhet(t) {
  if (!document.getElementById('vy-bat').classList.contains('aktiv')) return;
  const dt = Math.min(.5, Math.max(0, t - forraT)); forraT = t;
  for (const s of sparrar) {
    if (s.oppen) continue;
    const d = avstand(s);
    if (d > 950) delete avvisad[s.o.id];
    if (d < NARA && !avvisad[s.o.id] && kortFor !== s) visaKort(s);
  }
  if (kortFor && avstand(kortFor) > 900) stangKort();
  // håll kortets siffror aktuella (pengar och arter kan ändras medan det är öppet)
  if (kortFor) { const k = antalArter() + '|' + pengar(); if (k !== senast) { senast = k; const s = kortFor; visaKort(s); } }
  if (kortFor && (kortVisat += dt) >= KORT_TID) avvisaKort();
}
// tryck på en skylt öppnar kortet
let ner = null;
cv.addEventListener('pointerdown', e => { ner = { x: e.clientX, y: e.clientY }; });
cv.addEventListener('pointerup', e => {
  if (!ner || Math.hypot(e.clientX - ner.x, e.clientY - ner.y) > 14) return;
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  const t = skyltar.find(k => x > k.x && x < k.x + k.w && y > k.y && y < k.y + k.h);
  if (t) { delete avvisad[t.s.o.id]; visaKort(t.s); }
});

// ---------------- köpa fiskekort och fira ----------------
function kop(s) {
  const o = s.o, St = S();
  if (antalArter() < o.arter || pengar() < o.kr || !batOk(o)) return;
  St.pengar -= o.kr;
  St.omraden = St.omraden || {};
  St.omraden[o.id] = Date.now();
  SPEL.spara(); SPEL.ritaPengar();
  stangKort();
  s.oppen = .001; s.t0 = 0;
  window.dispatchEvent(new CustomEvent('omrade-upplast', { detail: { id: o.id, namn: o.namn } }));
  fira(o);
  ritaKnapp();
}
function fanfar() {               // ljudet byggs i ljud.js
  if (!S().ljud || !window.LJUD) return;
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => LJUD.not(f, .05 + (i < 4 ? i * .13 : .52 + (i - 4) * .2), i === 5 ? 1.1 : .35, .15));
}
function fira(o) {
  const f = el(`<div class="omr-fest" role="status">
    <div class="omr-konfetti"></div>
    <div class="omr-fest-kort">
      <p class="omr-liten">Nytt område!</p>
      <h2>${esc(o.namn)}</h2>
      <p>${o.boj ? 'Bojlinjen är borta. Nu kan du åka ut på havet!' : 'Bommen är öppen. Nu kan du åka till ' + esc(o.namn) + '!'}</p>
      <button class="knapp gron"><span>Härligt!</span></button>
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
  iOmrade = n;
  if (!visa) return;
  namnEl.textContent = n; namnEl.classList.remove('borta');
  clearTimeout(namnTimer); namnTimer = setTimeout(gomNamn, 3500);
}, 400);

window.UPPLASNING = { lista: OMR, upplast: id => { const o = OMR.find(x => x.id === id || x.namn === id); return o ? upplast(o) : false; }, get sparrar() { return sparrar; }, byggOm: byggSparrar, visaKort: id => { const s = sparrar.find(x => x.o.id === id); if (s) visaKort(s); } };
})();
