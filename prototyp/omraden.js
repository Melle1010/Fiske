// ================= OMRÅDEN: man börjar i Hemsjön och låser upp resten med fiskekort =================
// Varje område utom Hemsjön har en spärr i ån dit (en timmerbom, och ute till havs en bojlinje).
// Spärren blockerar båten tills man har köpt fiskekortet. Kravet är alltid samma två saker:
// ett visst antal olika arter i fiskeindexet och en kostnad i kronor.
// Framstegen sparas i spelets sparade läge (S.omraden), så "Nollställ allt" låser alla områden igen.
(() => {
const B = window.__bat, SPEL = window.SPEL;
const scen = document.querySelector('#vy-bat .bat-scen'), cv = document.getElementById('batCanvas');
if (!B || !SPEL || !scen || !cv) return;

// p = ungefärlig punkt (världsenheter) i passagen dit; spärren läggs på det smalaste stället nära punkten.
// Kartans tråd kan ange egna punkter i window.KARTA_PASSAGER = { Storsjön: [x, y], ... }.
const OMR = [
  { id: 'hemsjon', namn: 'Hemsjön' },
  { id: 'skogstjarnen', namn: 'Skogstjärnen', p: [4800, 12000], arter: 3, kr: 50 },
  { id: 'storsjon', namn: 'Storsjön', p: [9400, 14300], arter: 6, kr: 150 },
  { id: 'myrtjarnen', namn: 'Myrtjärnen', p: [14700, 16500], arter: 12, kr: 400 },
  { id: 'langsjon', namn: 'Långsjön', p: [11500, 8000], arter: 16, kr: 800 },
  { id: 'fjallsjon', namn: 'Fjällsjön', p: [8000, 4000], arter: 22, kr: 1500 },
  { id: 'skargarden', namn: 'Skärgården', p: [21500, 13000], arter: 26, kr: 2500 },
  { id: 'havet', namn: 'Havet', boj: 28000, arter: 34, kr: 5000 },
];
const TJ = 34;            // spärrens halva tjocklek (världsenheter)
const NARA = 430;         // så nära spärren båten ska vara för att kortet ska visas av sig självt

// ---------------- sparat läge ----------------
const S = () => SPEL.S;
const upplast = o => !o.arter || !!(S().omraden && S().omraden[o.id]);
const antalArter = () => Object.keys(S().idx || {}).length;
const pengar = () => S().pengar || 0;
const kr = n => Math.round(n).toLocaleString('sv-SE') + ' kr';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------------- spärrarna i världen ----------------
let sparrar = [];          // { o, ax, ay, bx, by, nx, ny, L, oppen (0..1) }
function seg(x, y, s) {    // avstånd från (x, y) till spärrens linje
  const dx = s.bx - s.ax, dy = s.by - s.ay, l2 = dx * dx + dy * dy;
  const k = Math.max(0, Math.min(1, ((x - s.ax) * dx + (y - s.ay) * dy) / l2));
  return Math.hypot(x - s.ax - dx * k, y - s.ay - dy * k);
}
// hitta smalaste tvärsnittet av ån nära p
function passage(p) {
  const marsch = (x, y, c, s) => { let l = 0; while (l < 2600 && B.strand(x + c * l, y + s * l) > 0) l += 12; return l; };
  let bast = null;
  for (let dy = -450; dy <= 450; dy += 45) for (let dx = -450; dx <= 450; dx += 45) {
    if (dx * dx + dy * dy > 450 * 450) continue;
    const x = p[0] + dx, y = p[1] + dy;
    if (B.strand(x, y) < 30) continue;
    for (let a = 0; a < Math.PI; a += Math.PI / 32) {
      const c = Math.cos(a), s = Math.sin(a);
      const l1 = marsch(x, y, c, s), l2 = marsch(x, y, -c, -s), w = l1 + l2;
      if (!bast || w < bast.w) bast = { w, ax: x - c * l2, ay: y - s * l2, bx: x + c * l1, by: y + s * l1, c, s };
    }
  }
  if (!bast) return null;
  const E = 110;   // spärren går en bit upp på land på båda sidor
  return { ax: bast.ax - bast.c * E, ay: bast.ay - bast.s * E, bx: bast.bx + bast.c * E, by: bast.by + bast.s * E };
}
function byggSparrar() {
  const egna = window.KARTA_PASSAGER || {};
  const [VW, VH] = B.varld;
  sparrar = [];
  for (const o of OMR) {
    if (!o.arter) continue;
    let s;
    if (o.boj) {
      if (egna[o.namn]) o.boj = egna[o.namn][0];   // kartans gräns mellan skärgård och hav (nord-sydlig)
      const M = 800;   // samma marginal som bojlinjen vid kartans kant
      s = { ax: o.boj, ay: M, bx: o.boj, by: VH - M, boj: [] };
      for (let y = M + 250; y < VH - M; y += 420) if (B.strand(o.boj, y) > 70) s.boj.push({ x: o.boj, y, f: s.boj.length });
    } else s = passage(egna[o.namn] || o.p);
    if (!s) continue;
    const L = Math.hypot(s.bx - s.ax, s.by - s.ay);
    Object.assign(s, { o, L, nx: -(s.by - s.ay) / L, ny: (s.bx - s.ax) / L, mx: (s.ax + s.bx) / 2, my: (s.ay + s.by) / 2, oppen: upplast(o) ? 1 : 0 });
    sparrar.push(s);
  }
  window.dispatchEvent(new CustomEvent('spärrar-ändrade'));
}
// låsta spärrar stoppar båten (bat.js frågar via fritt())
window.batHinder = (x, y) => {
  let m = 1e9;
  for (const s of sparrar) if (s.oppen < .35) m = Math.min(m, s.o.boj ? Math.abs(x - s.ax) - TJ : seg(x, y, s) - TJ);
  return m;
};

// ---------------- rita spärrarna ----------------
function ritaStock(ctx, x, y, a, L, w, rand, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = 'rgba(0,18,35,.28)'; ctx.beginPath(); ctx.roundRect(-L / 2 + 8, -w / 2 + 10, L, w, w / 2); ctx.fill();
  const g = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
  g.addColorStop(0, '#b0814f'); g.addColorStop(.35, '#8a5a32'); g.addColorStop(1, '#4e311a');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-L / 2, -w / 2, L, w, w / 2); ctx.fill();
  if (rand) {   // röda och vita ränder så att bommen syns tydligt
    ctx.save(); ctx.beginPath(); ctx.roundRect(-L / 2, -w / 2, L, w, w / 2); ctx.clip();
    for (let i = -3; i < 4; i++) { ctx.fillStyle = i & 1 ? 'rgba(245,242,235,.95)' : 'rgba(214,48,40,.95)'; ctx.fillRect(i * L / 7 - L / 14, -w / 2, L / 7, w); }
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-L / 2, w * .1, L, w * .4);
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(255,240,215,.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-L / 2 + w / 2, -w * .22); ctx.lineTo(L / 2 - w / 2, -w * .22); ctx.stroke();
  ctx.fillStyle = '#c9a274'; ctx.beginPath(); ctx.ellipse(L / 2 - 3, 0, 4, w / 2 - 2, 0, 0, 6.3); ctx.fill();
  ctx.restore();
}
function ritaPale(ctx, x, y) {
  ctx.fillStyle = 'rgba(0,18,35,.3)'; ctx.beginPath(); ctx.arc(x + 10, y + 13, 24, 0, 6.3); ctx.fill();
  const g = ctx.createRadialGradient(x - 6, y - 6, 2, x, y, 24);
  g.addColorStop(0, '#9a7048'); g.addColorStop(1, '#4a2f18');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 24, 0, 6.3); ctx.fill();
  ctx.strokeStyle = 'rgba(40,25,10,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 14, 0, 6.3); ctx.stroke();
}
function ritaBom(ctx, s, t) {
  const a = Math.atan2(s.by - s.ay, s.bx - s.ax);
  const ang = s.oppen * 1.35;            // halvorna svänger upp mot stranden när bommen öppnas
  const halv = s.L / 2, n = Math.max(2, Math.round(halv / 120)), l = halv / n;
  for (const sida of [0, 1]) {
    const px = sida ? s.bx : s.ax, py = sida ? s.by : s.ay;
    const r = sida ? a + Math.PI - ang : a + ang;
    const c = Math.cos(r), sn = Math.sin(r);
    for (let i = 0; i < n; i++) {
      const d = (i + .5) * l, gung = Math.sin(t * 1.6 + i * 1.3 + sida * 2) * 2.5;
      ritaStock(ctx, px + c * d - sn * gung, py + sn * d + c * gung, r + Math.sin(t * 1.1 + i) * .02, l - 10, 30, i === n - 1, t);
    }
    // kedjan mellan stockarna
    ctx.strokeStyle = 'rgba(40,40,45,.7)'; ctx.lineWidth = 3;
    for (let i = 1; i < n; i++) { const d = i * l; ctx.beginPath(); ctx.arc(px + c * d, py + sn * d, 6, 0, 6.3); ctx.stroke(); }
    ritaPale(ctx, px, py);
  }
}
function ritaBojlinje(ctx, s, t) {
  const k = 1 - s.oppen;
  if (k <= 0) return;
  const kx = B.kam.x, ky = B.kam.y, mx = B.W / B.skala, my = B.H / B.skala;
  const syns = b => Math.abs(b.x - kx) < mx && Math.abs(b.y - ky) < my;
  ctx.globalAlpha = k;
  ctx.strokeStyle = 'rgba(250,245,230,.75)'; ctx.lineWidth = 3;
  for (let i = 0; i + 1 < s.boj.length; i++) {
    const a = s.boj[i], b = s.boj[i + 1];
    if (b.y - a.y > 600 || !(syns(a) || syns(b))) continue;
    ctx.beginPath(); ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(a.x + Math.sin(t * .8 + a.f) * 16, (a.y + b.y) / 2, b.x, b.y); ctx.stroke();
  }
  for (const b of s.boj) {
    if (!syns(b)) continue;
    const g = Math.sin(t * 2 + b.f * 1.3) * 2, r = 26 * (.4 + .6 * k);
    ctx.fillStyle = 'rgba(0,20,40,.3)'; ctx.beginPath(); ctx.arc(b.x + 9, b.y + 11, r, 0, 6.3); ctx.fill();
    const gr = ctx.createRadialGradient(b.x - 8, b.y + g - 8, 3, b.x, b.y + g, r);
    gr.addColorStop(0, '#ffe98a'); gr.addColorStop(1, '#e0a400');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(b.x, b.y + g, r, 0, 6.3); ctx.fill();
    ctx.strokeStyle = 'rgba(20,36,61,.55)'; ctx.lineWidth = 5;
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
function ritaSkylt(ctx, s) {
  const p = skyltPunkt(s), m = ctx.getTransform(), dpr = Math.min(2, devicePixelRatio || 1);
  const q = m.transformPoint(new DOMPoint(p.x, p.y));
  const sx = q.x / dpr, sy = q.y / dpr - 52;
  if (sx < -200 || sy < -100 || sx > B.W + 200 || sy > B.H + 100) return;
  const ok = antalArter() >= s.o.arter && pengar() >= s.o.kr;
  ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.font = '900 21px Nunito, system-ui, sans-serif';
  const t1 = s.o.namn, t2 = ok ? 'Tryck för att låsa upp' : 'Låst område';
  ctx.font = '900 21px Nunito, system-ui, sans-serif'; const w1 = ctx.measureText(t1).width;
  ctx.font = '800 15px Nunito, system-ui, sans-serif'; const w2 = ctx.measureText(t2).width;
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
  if (!sparrar.length && B.redo) byggSparrar();
  skyltar = [];
  for (const s of sparrar) {
    if (s.oppen > 0 && s.oppen < 1) s.oppen = Math.min(1, s.oppen + 1 / 90);   // öppnas på ungefär 1,5 sekund
    if (!upplast(s.o) && s.oppen) s.oppen = 0;                                  // efter "Nollställ allt"
    s.o.boj ? ritaBojlinje(ctx, s, t) : ritaBom(ctx, s, t);
  }
  for (const s of sparrar) if (s.oppen === 0) ritaSkylt(ctx, s);
  kollaNarhet();
};

// ---------------- kortet vid spärren ----------------
const el = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; };
let kort = null, kortFor = null;
const avvisad = {};   // spärrar man har stängt kortet för; visas igen när båten har åkt en bit bort
function flikHojd() { const f = document.getElementById('flikar'); return f ? Math.max(0, innerHeight - f.getBoundingClientRect().top) : 0; }
function kravRad(ok, text, status) {
  return `<div class="omr-krav ${ok ? 'ok' : ''}"><i aria-hidden="true"></i><span>${text}</span><em>${status}</em></div>`;
}
function visaKort(s) {
  stangKort();
  const o = s.o, a = antalArter(), p = pengar();
  const okA = a >= o.arter, okP = p >= o.kr, ok = okA && okP;
  const vad = o.boj ? 'Bojlinjen ut mot havet' : 'Bommen till ' + o.namn;
  let tips = '';
  if (!okA) tips = `Fånga ${o.arter - a} ${o.arter - a === 1 ? 'art' : 'arter'} till som du inte har fått förut.`;
  else if (!okP) tips = `Sälj fisk i Hinken så att du får ${kr(o.kr - p)} till.`;
  kort = el(`<div class="omr-kort" role="dialog" aria-label="${esc(vad)}">
    <p class="omr-liten">${esc(vad)} är stängd</p>
    <h3>Fiskekort för ${esc(o.namn)}</h3>
    ${kravRad(okA, `Fånga ${o.arter} olika arter`, `${Math.min(a, o.arter)} av ${o.arter}`)}
    ${kravRad(okP, `Fiskekortet kostar ${kr(o.kr)}`, `Du har ${kr(p)}`)}
    ${tips ? `<p class="omr-tips">${tips}</p>` : ''}
    <button class="knapp gron" data-a="kop" ${ok ? '' : 'disabled'}><span>Köp fiskekort för ${kr(o.kr)}</span></button>
    <button class="omr-stang" data-a="stang">Inte nu</button>
  </div>`);
  kort.style.bottom = (flikHojd() + 14) + 'px';
  kort.querySelector('[data-a=stang]').onclick = () => { avvisad[o.id] = 1; stangKort(); };
  kort.querySelector('[data-a=kop]').onclick = () => kop(s);
  scen.appendChild(kort); kortFor = s;
  document.getElementById('batTips')?.classList.add('borta');
}
function stangKort() { if (kort) kort.remove(); kort = null; kortFor = null; }
function avstand(s) { return s.o.boj ? Math.abs(B.bat.x - s.ax) : seg(B.bat.x, B.bat.y, s); }
let senast = '';
function kollaNarhet() {
  if (!document.getElementById('vy-bat').classList.contains('aktiv')) return;
  for (const s of sparrar) {
    if (s.oppen) continue;
    const d = avstand(s);
    if (d > 950) delete avvisad[s.o.id];
    if (d < NARA && !avvisad[s.o.id] && kortFor !== s) visaKort(s);
  }
  if (kortFor && avstand(kortFor) > 900) stangKort();
  // håll kortets siffror aktuella (pengar och arter kan ändras medan det är öppet)
  if (kortFor) { const k = antalArter() + '|' + pengar(); if (k !== senast) { senast = k; const s = kortFor; visaKort(s); } }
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
  if (antalArter() < o.arter || pengar() < o.kr) return;
  St.pengar -= o.kr;
  St.omraden = St.omraden || {};
  St.omraden[o.id] = Date.now();
  SPEL.spara(); SPEL.ritaPengar();
  stangKort();
  s.oppen = .001;
  window.dispatchEvent(new CustomEvent('spärrar-ändrade'));
  window.dispatchEvent(new CustomEvent('omrade-upplast', { detail: { id: o.id, namn: o.namn } }));
  fira(o);
  ritaKnapp();
}
let AC = null;
function fanfar() {
  if (!S().ljud) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = AC.currentTime + .05;
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain(), st = t0 + (i < 4 ? i * .13 : .52 + (i - 4) * .2), d = i === 5 ? .7 : .2;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(.16, st + .02); g.gain.exponentialRampToValueAtTime(.001, st + d);
      o.connect(g).connect(AC.destination); o.start(st); o.stop(st + d + .05);
    });
  } catch (e) {}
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

// ---------------- knappen "Områden" och listan ----------------
const knapp = el(`<button class="omr-knapp" aria-label="Visa alla områden"><span>Områden</span><b></b></button>`);
scen.appendChild(knapp);
function ritaKnapp() { knapp.querySelector('b').textContent = OMR.filter(upplast).length + ' av ' + OMR.length; }
ritaKnapp();
knapp.addEventListener('click', () => {
  stangKort();
  const a = antalArter(), p = pengar();
  const nasta = OMR.find(o => !upplast(o));
  const rader = OMR.map(o => {
    const u = upplast(o);
    const status = u ? (o.arter ? 'Upplåst' : 'Här börjar du') : `${o.arter} arter och ${kr(o.kr)}`;
    return `<li class="${u ? 'ok' : ''} ${o === nasta ? 'nasta' : ''}"><i aria-hidden="true"></i><span>${esc(o.namn)}${o === nasta ? '<small>Nästa</small>' : ''}</span><em>${status}</em></li>`;
  }).join('');
  const d = el(`<div class="omr-lista-bakgrund"><div class="omr-lista" role="dialog" aria-label="Områden">
    <h3>Områden</h3>
    <p class="omr-text">Köp fiskekort vid bommarna i åarna för att komma till nya sjöar. Du har ${a} ${a === 1 ? 'art' : 'arter'} och ${kr(p)}.</p>
    <ul>${rader}</ul>
    <button class="knapp gron"><span>Stäng</span></button>
  </div></div>`);
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('button')) d.remove(); });
  scen.appendChild(d);
});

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
  k.querySelector('[data-a=alla]').onclick = () => { const St = S(); St.omraden = {}; OMR.forEach(o => { if (o.arter) St.omraden[o.id] = Date.now(); }); SPEL.spara(); sparrar.forEach(s => s.oppen = 1); ritaKnapp(); window.dispatchEvent(new CustomEvent('spärrar-ändrade')); SPEL.toast('Alla områden är upplåsta'); };
  k.querySelector('[data-a=las]').onclick = () => { S().omraden = {}; SPEL.spara(); sparrar.forEach(s => s.oppen = 0); ritaKnapp(); window.dispatchEvent(new CustomEvent('spärrar-ändrade')); SPEL.toast('Alla områden är låsta igen'); };
  const sista = testa.lastElementChild;
  testa.insertBefore(k, sista);
}
// när man byter flik eller nollställer: uppdatera knappen
document.getElementById('flikar')?.addEventListener('click', () => setTimeout(ritaKnapp, 0));

// ---------------- namnet på området man är i (från kartans window.omradeVid) ----------------
const namnEl = el(`<p class="omr-namn borta" aria-live="polite"></p>`);
scen.appendChild(namnEl);
let iOmrade = null, namnTimer = 0;
setInterval(() => {
  if (!window.omradeVid || !B.redo || !document.getElementById('vy-bat').classList.contains('aktiv')) { iOmrade = null; return; }
  const o = window.omradeVid(B.bat.x, B.bat.y), n = o && o.namn;
  if (!n || n === iOmrade) return;
  iOmrade = n;
  namnEl.textContent = n; namnEl.classList.remove('borta');
  clearTimeout(namnTimer); namnTimer = setTimeout(() => namnEl.classList.add('borta'), 3500);
}, 400);

window.UPPLASNING = { lista: OMR, upplast: id => { const o = OMR.find(x => x.id === id || x.namn === id); return o ? upplast(o) : false; }, get sparrar() { return sparrar; }, byggOm: byggSparrar, visaKort: id => { const s = sparrar.find(x => x.o.id === id); if (s) visaKort(s); } };
})();
