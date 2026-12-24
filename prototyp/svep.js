// ================= SVEP NER FISKEN I BÅTEN =================
// Medan fisken flyger upp ur vattnet som en siluett går det att ta tag i den med fingret, dra runt den och svepa den neråt. Då far den rakt ner i
// båten, och man slipper vänta tills den har flugit klart (Melvin 2026-12-24). Gör man ingenting flyger den precis som förut.
//   * Man kan inte tappa fisken: släpper man den utan att svepa flyger den resten av vägen själv, minst lika fort som annars.
//   * Medan man håller i den står flyktens klocka (fiske.t i bat.js) stilla. Resten av kastet är som vanligt: när klockan är slut kommer fångstkortet.
//   * Det räcker att träffa i närheten av fisken, och ett svep som börjar någon annanstans tar med sig fisken om det går över den.
// Allt räknas i skärmens pixlar, så att det fungerar likadant i 3D-vyn (pov3d.js) och på kartan (bat.js). Vyn talar om var fiskarna är (plats) och
// vart de ska (mal), och får tillbaka var den ska rita dem så länge spelaren har tagit över. Test: node test/svep.js
(() => {
const duk = document.getElementById('batCanvas'); if (!duk || !duk.parentElement) return;
const NARA = 40, MINST = 90;      // så långt utanför fisken går det att ta tag i den, och minst så långt från mitten (px)
const FART = .5, KORT = 34;       // ett svep: minst så fort (px/ms) och så långt (px)
const LANGT = .2;                 // drar man den lugnt räcker det med så stor del av skärmens höjd
const SLAPP = 46;                 // släpper man den när den är på väg ner räcker det med så många px
const NER = .2, EFTER = .035;     // så lång tid tar det ner i båten (s), och så mycket efter kommer nästa fisk på samma krok
const FRI = [.2, .6];             // släpper man fisken utan att svepa är den framme efter så här lång tid (s)

let lage = '', f = null, fiskar = [], mal = null, finger = null, fran = null, t0 = 0, fart0 = [0, 0], hallen = 0;      // lage: '' = flyger själv, 'hall' = man håller i den, 'fri' = man släppte den, 'ner' = på väg ner i båten
const nere = new Map(), mus = { x: -1e4, y: -1e4 };      // fingrarna på skärmen: var de har varit den senaste stunden
const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), mjukt = (dt, k) => 1 - Math.exp(-dt * k);
const vinkel = a => Math.atan2(Math.sin(a), Math.cos(a));
const igang = () => !!f && f.fas === 'upp';
const ljud = (n, ...a) => { const L = window.LJUD; if (L && L[n]) L[n](...a); };
const px = e => { const r = duk.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp }; };

// ---------- fingret ----------
// hur långt b är från a neråt eller mot båten (på kartan kan båten ligga åt vilket håll som helst)
function motBaten(dx, dy) {
  const q = fiskar[0]; if (!q || !mal) return dy;
  const mx = mal.ner.x - q.x, my = mal.ner.y - q.y, l = Math.hypot(mx, my) || 1;
  return Math.max(dy, (dx * mx + dy * my) / l);
}
function farten(spar) {            // px/ms under de senaste 90 ms
  const b = spar[spar.length - 1]; let a = b; for (let i = spar.length - 2; i >= 0 && b.t - spar[i].t <= 90; i--) a = spar[i];
  const dt = b.t - a.t; return dt < 4 ? [0, 0] : [(b.x - a.x) / dt, (b.y - a.y) / dt];
}
// går fingrets väg från a till b över någon av fiskarna?
function traffar(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
  return fiskar.some(q => { if (!q || !q.syns) return false; const k = l2 ? klamp(((q.x - a.x) * dx + (q.y - a.y) * dy) / l2, 0, 1) : 0; return Math.hypot(a.x + dx * k - q.x, a.y + dy * k - q.y) < Math.max(MINST, q.r + NARA); });
}
function ta(id, start) {
  const p = nere.get(id).at(-1), q = fiskar[0]; if (!q || !mal) return;
  finger = { id, dx: q.x - p.x, dy: q.y - p.y }; fran = start; lage = 'hall'; hallen = 0;
  try { duk.setPointerCapture(id); } catch (e) {}      // så att fingret följs även över knapparna
  ljud('grepp'); if (window.VIBRATION && window.VIBRATION.grepp) window.VIBRATION.grepp();
}
function slappt(ner) {
  t0 = f.t; for (const q of fiskar) if (q) { q.x0 = q.x; q.y0 = q.y; q.d0 = q.d; }
  fart0 = ner ? farten(nere.get(finger.id) || [{ x: 0, y: 0, t: 0 }]) : [0, 0]; finger = null; lage = ner ? 'ner' : 'fri';
  f.langd = f.t + (ner ? NER + EFTER * (fiskar.length - 1) : klamp(f.langd - f.t, ...FRI));
  if (ner) { ljud('svep'); if (window.VIBRATION && window.VIBRATION.upp) window.VIBRATION.upp(); }
}
function prova(slut) {             // är det ett svep? slut = fingret lyftes
  const spar = nere.get(finger.id), p = spar.at(-1), v = farten(spar), langt = motBaten(p.x - fran.x, p.y - fran.y), fort = motBaten(...v);
  if (langt < 0) fran = p;         // på väg uppåt: svepet räknas från där det vänder
  if (langt > KORT && fort > FART || langt > klamp(duk.clientHeight * LANGT, 80, 190) || slut && (langt > SLAPP && fort > -.1 || langt > 14 && fort > FART * .6)) slappt(true);
  else if (slut) slappt(false);
}
const scen = duk.parentElement;
scen.addEventListener('pointerdown', e => {      // före bat.js, som annars visar namnet på en båt bakom fisken
  if (e.pointerType === 'mouse' && e.button) return;
  const p = px(e); nere.set(e.pointerId, [p]);
  if (igang() && (lage === '' || lage === 'fri') && traffar(p, p)) { ta(e.pointerId, p); e.preventDefault(); e.stopPropagation(); }
}, true);
const flyttat = e => {
  const p = px(e); if (e.pointerType === 'mouse') Object.assign(mus, p);
  if (e.pointerType === 'mouse' && !e.buttons) return upp(e);      // knappen släpptes utanför fönstret
  const spar = nere.get(e.pointerId); if (!spar) return;
  const forra = spar.at(-1); spar.push(p); while (spar.length > 2 && p.t - spar[0].t > 250) spar.shift();
  if (!igang()) return;
  if (finger) { if (finger.id === e.pointerId) prova(false); }
  else if ((lage === '' || lage === 'fri') && Math.hypot(p.x - spar[0].x, p.y - spar[0].y) > 8 && traffar(forra, p)) { ta(e.pointerId, spar[0]); if (finger) prova(false); }
};
const upp = e => {
  const spar = nere.get(e.pointerId); if (!spar) return;
  if (e.type === 'pointerup') spar.push(px(e));
  if (finger && finger.id === e.pointerId) { if (igang()) prova(e.type === 'pointerup'); if (finger && igang()) slappt(false); finger = null; }
  nere.delete(e.pointerId);
};
addEventListener('pointermove', flyttat); for (const h of ['pointerup', 'pointercancel']) addEventListener(h, upp);
duk.addEventListener('lostpointercapture', upp);
// byter man app medan man håller i fisken är fingret borta när man kommer tillbaka
const borta = () => { if (finger && igang()) slappt(false); finger = null; nere.clear(); };
addEventListener('blur', borta); document.addEventListener('visibilitychange', () => { if (document.hidden) borta(); });

// ---------- rörelsen ----------
function steg(dt) {
  const H = duk.clientHeight, p = finger && nere.get(finger.id).at(-1), N = fiskar.length, T = f.langd - t0;
  if (lage === 'hall') { hallen += dt; const k = Math.exp(-dt * 9), l = Math.hypot(finger.dx, finger.dy), m = l > 26 ? 26 + (l - 26) * k : l; if (l) { finger.dx *= m / l; finger.dy *= m / l; } }      // fisken glider in till fingret om man tog tag bredvid den
  fiskar.forEach((q, j) => {
    if (!q) return; const x1 = q.x, y1 = q.y, sida = j ? (j % 2 ? 1 : -1) : 0; let vill, snabb = 14;
    if (lage === 'hall') {
      // den första sitter i fingret, de andra hänger efter den på samma lina
      const A = fiskar[0], s = A.r * A.dn / A.d, mx = j ? A.x + sida * s * (.7 + .12 * j) : p.x + finger.dx, my = j ? A.y - s * (.35 + .32 * j) : p.y + finger.dy, k = mjukt(dt, j ? 26 / (1 + j * .35) : 60);
      q.x += (mx - q.x) * k; q.y += (my - q.y) * k;
      q.d += (Math.min(q.dn, mal.hall + (mal.ner.d - mal.hall) * klamp((p.y - fran.y) / (H * LANGT), 0, 1) * .6) - q.d) * mjukt(dt, 13);
    } else {
      const ner = lage === 'ner', S = ner ? mal.ner : mal.fri, u = klamp((f.t - t0 - (ner ? EFTER * j : 0)) / (ner ? NER : T), 0, 1);
      // ner: den fortsätter i fingrets fart och går fortare och fortare. fri: en liten båge
      const vag = (a, b, v) => { const s = ner ? klamp(v * NER * 1000, Math.min(0, b - a), Math.max(0, b - a)) : 0; return ner ? a + s * u + (b - a - s) * u * u : a + (b - a) * u * u * (3 - 2 * u); };
      q.x = vag(q.x0, ner ? S.x + (q.x0 - S.x) * S.kvar : S.x, fart0[0]); q.y = vag(q.y0, S.y, fart0[1]) - (ner ? 0 : Math.sin(u * Math.PI) * H * .05); q.d = q.d0 + (S.d - q.d0) * u;
      if (ner) snabb = 24;
    }
    // nosen åt det håll den rör sig, annars hänger den och sprattlar
    const k = mjukt(dt, 20), ms = Math.max(1, dt * 1000); q.vx += ((q.x - x1) / ms - q.vx) * k; q.vy += ((q.y - y1) / ms - q.vy) * k; q.fart = Math.hypot(q.vx, q.vy);
    vill = lage === 'fri' ? .2 : q.fart > .22 ? Math.atan2(-q.vy, q.vx) : lage === 'ner' ? -1.5 : .45;
    q.lut = vinkel(q.lut + vinkel(vill - q.lut) * mjukt(dt, snabb));
  });
}

window.Svep = {
  get lage() { return lage; }, get hallen() { return hallen; },
  borja(fiske) { f = fiske; lage = ''; fiskar = []; mal = null; finger = null; hallen = 0; },
  // hur mycket flyktens klocka ska gå fram (bat.js), och fiskarna flyttas
  tid(dt) {
    const nara = igang() && (lage === '' || lage === 'fri') && !nere.size && traffar(mus, mus); duk.style.cursor = !igang() ? '' : finger ? 'grabbing' : nara ? 'grab' : '';
    if (!igang() || !lage) return dt;
    if (dt > 0) steg(dt);
    return lage === 'hall' ? 0 : dt;
  },
  // vyn talar om var fisk nummer j är när den flyger själv: mitten och halva längden i px, avståndet från ögat, lutningen (moturs, 0 = nosen åt höger)
  // och om den är ovanför ytan. Svaret är var den ska ritas när spelaren har tagit över, annars null
  plats(j, x, y, r, d, lut, syns) {
    if (lage) { const q = fiskar[j]; return q || (fiskar[j] = { x, y, r, d, dn: d, lut, syns: true, vx: 0, vy: 0, fart: 0, x0: x, y0: y, d0: d }); }
    fiskar[j] = { x, y, r, d, dn: d, lut, syns, vx: 0, vy: 0, fart: 0, x0: x, y0: y, d0: d }; return null;
  },
  // vart fisken ska: fri = när man släpper den, ner = i båten { x, y, d, kvar } (kvar = hur mycket av avståndet i sidled som är kvar), hall = avståndet när man håller i den
  mal(m) { mal = m; },
  slut() { duk.style.cursor = ''; finger = null; },
};
})();
