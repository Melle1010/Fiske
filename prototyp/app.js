{
// ================= DATA =================
const ARTER = window.ARTER;
const SAGOR = window.Saga ? window.Saga.FISKAR : [];      // de tio sagofiskarna (saga.js), räknas inte bland arterna
const SP = Object.fromEntries([...ARTER, ...SAGOR].map(a => [a.id, a]));
const ART_RAR = {
  v: { n: 'Vanlig art', w: 100, p: 8 },
  o: { n: 'Ovanlig art', w: 40, p: 18 },
  s: { n: 'Sällsynt art', w: 14, p: 45 },
  m: { n: 'Mycket sällsynt art', w: 4, p: 120 },
  l: { n: 'Legendarisk art', w: 1, p: 400 },
};
// färg per sällsynthet
const RC = { vanlig: '#6b7c93', ovanlig: '#2a8f48', sallsynt: '#1f5f99', msallsynt: '#7a3fb0', episk: '#d0611b', legend: 'legend', omojlig: 'omojlig' };
const RN = { vanlig: 'vanlig', ovanlig: 'ovanlig', sallsynt: 'sällsynt', msallsynt: 'mycket sällsynt', episk: 'episk', legend: 'legendarisk', omojlig: 'nästan omöjlig' };

// chans = nästan omöjlig bonusvariant: lottas för sig (se valjModif), 1 på 25 000 per fisk med startutrustningen.
// De räknas inte in i "Komplett", "Guldig" eller antalet kombinationer, så att de målen går att nå och gamla sparade spel inte tappar något.
const NASTAN_ALDRIG = 1 / 25000;
const STORLEK = [
  { id: 'liten', n: 'Liten', m: 0.7, r: 'vanlig', p: 22, s: 0.72 },
  { id: 'normal', n: 'Normal', m: 1, r: null, p: 52.6, s: 0.9 },
  { id: 'stor', n: 'Stor', m: 1.5, r: 'ovanlig', p: 16, s: 1 },
  { id: 'gigantisk', n: 'Gigantisk', m: 3, r: 'sallsynt', p: 6, s: 1.08 },
  { id: 'kolossal', n: 'Kolossal', m: 6, r: 'msallsynt', p: 2.6, s: 1.16 },
  { id: 'astronomisk', n: 'Astronomisk', m: 15, r: 'legend', p: 0.8, s: 1.3 },
  { id: 'galaktisk', n: 'Galaktisk', m: 40, r: 'omojlig', p: 0, chans: NASTAN_ALDRIG, s: 1.42 },
];
const UTSEENDE = [
  { id: 'vanlig', n: 'Vanlig', m: 1, r: null, p: 70 },
  { id: 'mork', n: 'Mörk', m: 1.3, r: 'vanlig', p: 10 },
  { id: 'albino', n: 'Albino', m: 1.8, r: 'ovanlig', p: 4 },
  { id: 'silvrig', n: 'Silvrig', m: 2, r: 'ovanlig', p: 4 },
  { id: 'flackig', n: 'Fläckig', m: 2, r: 'ovanlig', p: 4 },
  { id: 'glittrig', n: 'Glittrig', m: 3, r: 'sallsynt', p: 3 },
  { id: 'kristall', n: 'Kristall', m: 4, r: 'sallsynt', p: 2 },
  { id: 'guldig', n: 'Guldig', m: 5, r: 'msallsynt', p: 1.4 },
  { id: 'glodande', n: 'Glödande', m: 6, r: 'msallsynt', p: 1.1 },
  { id: 'regnbage', n: 'Regnbåge', m: 8, r: 'episk', p: 0.4 },
  { id: 'diamant', n: 'Diamant', m: 12, r: 'legend', p: 0.1 },
  { id: 'norrsken', n: 'Norrsken', m: 50, r: 'omojlig', p: 0, chans: NASTAN_ALDRIG },
];
const URSPRUNG = [
  { id: 'vanlig', n: 'Vanlig', m: 1, r: null, p: 80.3 },
  { id: 'vild', n: 'Vild', m: 1.5, r: 'ovanlig', p: 10 },
  { id: 'djuphavs', n: 'Djuphavs', m: 3, r: 'sallsynt', p: 4 },
  { id: 'frusen', n: 'Frusen', m: 4, r: 'sallsynt', p: 3 },
  { id: 'spoklik', n: 'Spöklik', m: 6, r: 'msallsynt', p: 1.4 },
  { id: 'uraldrig', n: 'Uråldrig', m: 10, r: 'episk', p: 0.6 },
  { id: 'manfisk', n: 'Månfisk', m: 12, r: 'episk', p: 0.3 },
  { id: 'stormfodd', n: 'Stormfödd', m: 12, r: 'episk', p: 0.3 },
  { id: 'mytisk', n: 'Mytisk', m: 25, r: 'legend', p: 0.08 },
  { id: 'kunglig', n: 'Kunglig', m: 40, r: 'legend', p: 0.02 },
  { id: 'gudomlig', n: 'Gudomlig', m: 150, r: 'omojlig', p: 0, chans: NASTAN_ALDRIG },
];
// I en annan värld heter några av varianterna något annat och ser annorlunda ut (varld.js). De är lika många, lika ovanliga och lika mycket värda,
// och har kvar sitt id: { look: { norrsken: { n: 'Fjärilsvinge', klass: 'am-fjaril', bak(mini, slump), fram(mini, slump), gnistor: ['#fff', 14] } } }
const VARLD = window.VARLD;
for (const [grupp, lista] of [['storlek', STORLEK], ['look', UTSEENDE], ['orig', URSPRUNG]]) for (const x of lista) {
  const egen = ((VARLD.data.varianter || {})[grupp] || {})[x.id]; if (egen) { x.n = egen.n; x.stil = egen; }
}
const ST = Object.fromEntries(STORLEK.map(x => [x.id, x]));
const UT = Object.fromEntries(UTSEENDE.map(x => [x.id, x]));
const UR = Object.fromEntries(URSPRUNG.map(x => [x.id, x]));
const HAR = { storlek: ST, look: UT, orig: UR };         // varianterna i världen man är i
const ordinarie = lista => lista.filter(x => !x.chans);   // utan de nästan omöjliga bonusvarianterna
const TOTAL_VAR = ordinarie(STORLEK).length + ordinarie(UTSEENDE).length + ordinarie(URSPRUNG).length; // 27 per art
const KOMBO_ART = ordinarie(STORLEK).length * ordinarie(UTSEENDE).length * ordinarie(URSPRUNG).length; // 660 per art
const KOMBO_ALLA = KOMBO_ART * ARTER.length;
const kNyckel = f => `${f.sp}|${f.storlek}|${f.look}|${f.orig}`;
const arBonus = f => !!(ST[f.storlek].chans || UT[f.look].chans || UR[f.orig].chans);
const ordKombos = () => Object.keys(S.kombo).filter(k => { const [, storlek, look, orig] = k.split('|'); return !(ST[storlek]?.chans || UT[look]?.chans || UR[orig]?.chans); });
const kombosFor = id => ordKombos().filter(k => k.startsWith(id + '|')).length;
const NIVAER = [
  { n: 'Vanlig fångst', c: '#6b7c93' },
  { n: 'Ovanlig fångst!', c: '#2a8f48' },
  { n: 'Sällsynt fångst!', c: '#1f5f99' },
  { n: 'Mycket sällsynt!', c: '#7a3fb0' },
  { n: 'EPISK FÅNGST!', c: '#d0611b' },
  { n: 'LEGENDARISK!', c: '#e5a910' },
  { n: 'JACKPOTT!!!', c: '#ff3bd4' },
];
for (const l of [ART_RAR, STORLEK, UTSEENDE, URSPRUNG, NIVAER]) SPRAK.lista(l, 'n');      // på engelska om spelet är det (sprak.js)

// ================= SPARAT LÄGE =================
// Läses och skrivs av sparning.js, som ser till att gamla sparade spel fungerar efter uppdateringar.
const kandFisk = f => !!(SP[f.sp] && ST[f.storlek] && UT[f.look] && UR[f.orig]);
let S = SPARNING.ladda({ pengar: 0, hink: [], idx: {}, kombo: {}, tur: false, uid: 1 }, kandFisk);
if (window.Sallsynt) window.Sallsynt.start(S);   // nya spel har den nya balansen, gamla sparade spel behåller sina chanser (sallsynt.js)
S.tur = false;   // turläget fanns bara i den borttagna Testa-fliken; stäng av det i gamla sparade spel
const spara = () => { SPARNING.spara(S); if (window.BUTIK) window.BUTIK.prick(); };      // räcker pengarna till något nytt i butiken nu? (butik.js)
const dagbok = (sort, ...data) => { if (window.Dagbok) window.Dagbok.skriv(sort, ...data.map(x => x && x.sp ? window.Dagbok.fisk(x) : x)); };      // det som händer skrivs ner (dagbok.js)

// ================= HJÄLP =================
const $ = s => document.querySelector(s);
const vanta = ms => new Promise(r => setTimeout(r, ms));
const kr = n => Math.round(n).toLocaleString(SPRAK.lokal) + ' kr';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const vikt = kg => kg >= 1000 ? TXT`${(kg / 1000).toLocaleString(SPRAK.lokal, { maximumFractionDigits: 2 })} ton`
  : kg >= 1 ? kg.toLocaleString(SPRAK.lokal, { maximumFractionDigits: kg >= 100 ? 0 : 1 }) + ' kg'
  : Math.max(1, Math.round(kg * 1000)) + ' g';
const reducera = matchMedia('(prefers-reduced-motion: reduce)');
function valjVikt(lista, tur, nyckel = 'p') {
  const v = lista.map(x => x[nyckel] * (tur && x.r && x.r !== 'vanlig' ? 20 : 1));
  let r = Math.random() * v.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lista.length; i++) { r -= v[i]; if (r <= 0) return lista[i]; }
  return lista[lista.length - 1];
}

// ================= LJUD =================
// enkla toner till effekterna (går genom samma ljudmotor som resten, se ljud.js)
const ton = (f, start, dur, typ = 'sine', vol = 0.15) => LJUD.ton(f, start, dur, typ, vol);
const glid = (f1, f2, start, dur, typ = 'sine', vol = 0.12) => LJUD.glid(f1, f2, start, dur, typ, vol);
// ljuden byggs i ljud.js (window.LJUD); LJ finns kvar som namn så att andra filer kan använda det
const LJ = window.LJUD || {};

// ================= PARTIKLAR =================
const cv = $('#fx'), cx = cv.getContext('2d');
let P = [], loopar = false, dpr = 1, ritadP = 0;
cv.style.display = 'none';   // syns bara medan det finns partiklar: ett tomt lager över hela skärmen kostar också på mobiler
function anpassa() { dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
anpassa(); addEventListener('resize', anpassa);
const REGN = ['#ff3b3b', '#ff9f1c', '#ffe14d', '#3ddc84', '#2aa7ff', '#8f5bff', '#ff3bd4'];
function burst(x, y, n, o = {}) {
  if (reducera.matches) n = Math.min(n, 12);
  const f = o.farger || ['#ffffff'];
  for (let i = 0; i < n; i++) {
    const a = (o.vinkel ?? Math.random() * Math.PI * 2) + (o.spridning ? (Math.random() - 0.5) * o.spridning : 0);
    const sp = (o.fart || 8) * (0.35 + Math.random() * 0.8);
    P.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.upp || 0), g: o.g ?? 0.22, liv: 0, max: (o.liv || 70) * (0.7 + Math.random() * 0.6),
      c: f[(Math.random() * f.length) | 0], form: o.form || 'konf', st: (o.st || 8) * (0.6 + Math.random() * 0.8), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, drag: o.drag ?? 0.985 });
  }
  if (!loopar) { loopar = true; ritadP = 0; cv.style.display = ''; requestAnimationFrame(rita); }
}
// mynten är tre ellipser. Dem är det tungt att räkna fram för varje mynt i varje bildruta, så de ritas en gång i tre bredder och trycks sedan ihop
const MYNTR = 14, MYNTB = [.22, .5, 1]; let myntB = null;
function myntbild(w, st) {
  if (!myntB || myntB.dpr !== dpr) {
    myntB = MYNTB.map(b => {
      const c = document.createElement('canvas'), x = c.getContext('2d'), r = MYNTR, w = r * b; c.b = 2 * w + 2; c.h = 2 * r + 6; c.width = Math.ceil(c.b * dpr); c.height = Math.ceil(c.h * dpr); c.r = w;
      x.scale(c.width / c.b, c.height / c.h); x.translate(c.b / 2, c.h / 2);
      for (const [f, cx0, cy0, rx, ry] of [['#b9851a', 0, 2.1, w, r], ['#f7c948', 0, 0, w, r], ['#fff1a8', -w * .3, -r * .3, w * .3, r * .25]]) { x.fillStyle = f; x.beginPath(); x.ellipse(cx0, cy0, rx, ry, 0, 0, 7); x.fill(); }
      return c;
    }); myntB.dpr = dpr;
  }
  return myntB[w <= st * MYNTB[0] ? 0 : w <= st * MYNTB[1] ? 1 : 2];
}
function rita(nu) {
  // k = hur många sextiondels sekunder som har gått: tappar telefonen bildrutor går det inte i slow motion
  const k = ritadP ? Math.max(0, Math.min(3, (nu - ritadP) * .06)) : 1; ritadP = nu;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.clearRect(0, 0, innerWidth, innerHeight);
  P = P.filter(p => p.liv < p.max);
  for (const p of P) {
    const d = p.drag ** k; p.liv += k; p.vx *= d; p.vy = p.vy * d + p.g * k; p.x += p.vx * k; p.y += p.vy * k; p.rot += p.vr * k;
    const a = Math.max(0, Math.min(1, (p.max - p.liv) / 20));
    cx.globalAlpha = a; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
    if (p.form === 'konf') { cx.fillStyle = p.c; cx.fillRect(-p.st / 2, -p.st / 4, p.st, p.st / 2 * (0.4 + Math.abs(Math.cos(p.rot * 2)))); }
    else if (p.form === 'gnista') { cx.globalCompositeOperation = 'lighter'; cx.fillStyle = p.c; cx.beginPath(); cx.arc(0, 0, p.st / 2, 0, 7); cx.fill(); }
    else if (p.form === 'stjarna') {
      cx.fillStyle = p.c; cx.beginPath(); const r = p.st;
      for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.28 : r; const aa = i * Math.PI / 4; cx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
      cx.fill();
    } else if (p.form === 'mynt') {
      const w = Math.abs(Math.cos(p.rot * 1.5)) * p.st + 1, b = myntbild(w, p.st), sx = w / b.r, sy = p.st / MYNTR;
      cx.drawImage(b, -b.b / 2 * sx, -b.h / 2 * sy, b.b * sx, b.h * sy);
    } else if (p.form === 'droppe') { cx.fillStyle = p.c; cx.beginPath(); cx.arc(0, 0, p.st / 2, 0, 7); cx.fill(); }
    cx.restore(); cx.globalCompositeOperation = 'source-over';
  }
  cx.globalAlpha = 1;
  if (P.length) requestAnimationFrame(rita); else { loopar = false; cx.clearRect(0, 0, innerWidth, innerHeight); cv.style.display = 'none'; }
}
function blixt(styrka = 0.8, ms = 350) { $('#blixt').animate([{ opacity: styrka }, { opacity: 0 }], { duration: ms, easing: 'ease-out' }); }
// Skakar bara korten i popupen (inte #app/#lager): transform på en förälder gör att
// position:fixed-lager (båtvyn, den suddiga bakgrunden) hoppar och klipps under skakningen.
function skaka(n) {
  const st = [0, 3, 7, 12][n] || 3, vr = [0, 0, .6, 1.1][n] || 0, tid = [0, 400, 600, 900][n] || 400;
  const ram = [];
  for (let i = 0; i <= 8; i++) { const t = i % 2 ? 1 : -1, d = i === 0 || i === 8 ? 0 : 1 - i / 10; ram.push({ translate: `${t * st * d}px ${-t * st * .6 * d}px`, rotate: `${t * vr * d}deg` }); }
  document.querySelectorAll('#lager .skym > *').forEach(el => { if (el.animate) el.animate(ram, { duration: tid, easing: 'linear' }); });
}
function centrum(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }

// ================= FISKBILD =================
const slump = (a, b) => a + Math.random() * (b - a);
// En fyruddig stjärna som glimmar. Den är en liten bild och inte clip-path: klipps något som rör sig får det en mask som är stor som hela skärmen, och det tömmer telefonens grafikminne
const gnista = farg => `<svg class="gnista" viewBox="0 0 10 10" aria-hidden="true" style="left:${slump(8, 90)}%;top:${slump(15, 80)}%;--g:${slump(10, 24)}px;animation-delay:${-slump(0, 1.6)}s;fill:${farg}"><path d="M5 0 6 4 10 5 6 6 5 10 4 6 0 5 4 4Z"/></svg>`;
const klassAv = (tab, id) => (tab[id] && tab[id].stil || {}).klass || id;      // css-klassen look-... och orig-...
function framfor(o, look, mini) {
  const eo = UR[o] && UR[o].stil, el = UT[look] && UT[look].stil; let h = window.Fiskbakgrund.fram(klassAv(UR, o), mini) + (eo && eo.fram ? eo.fram(mini, slump) : '') + (el && el.fram ? el.fram(mini, slump) : '');
  if (el) { if (!mini && el.gnistor) for (let i = 0; i < el.gnistor[1]; i++) h += gnista(el.gnistor[0]); look = ''; }
  if (eo) o = '';
  if (o === 'frusen') h += '<i class="is"></i>';
  if (o === 'kunglig') h += '<svg class="krona" viewBox="0 0 84 56" aria-hidden="true"><path d="M6 50 L2 12 L22 30 L42 4 L62 30 L82 12 L78 50Z" fill="#f7c948"/><rect x="6" y="44" width="72" height="10" rx="3" fill="#e5a910"/><circle cx="42" cy="22" r="5" fill="#c9302c"/><circle cx="22" cy="38" r="4" fill="#1f5f99"/><circle cx="62" cy="38" r="4" fill="#2a8f48"/><circle cx="2" cy="12" r="4" fill="#f7c948"/><circle cx="42" cy="4" r="4" fill="#f7c948"/><circle cx="82" cy="12" r="4" fill="#f7c948"/></svg>';
  if (o === 'gudomlig') h += '<i class="gloria"></i>';
  if (!mini && ['glittrig', 'diamant', 'guldig', 'glodande', 'regnbage', 'kristall', 'norrsken'].includes(look)) {
    const n = look === 'diamant' || look === 'norrsken' ? 14 : look === 'glittrig' ? 12 : 6;
    const col = { guldig: '#ffe27a', glodande: '#9dffe0', regnbage: '#fff', kristall: '#dff6ff', norrsken: '#c8ffe9' }[look] || '#fff';
    for (let i = 0; i < n; i++) h += gnista(col);
  }
  return h;
}
const fiskFil = f => bossen(f) && f.bossNiva > 1 ? window.Boss.bildFor(bossen(f), f.bossNiva) : SP[f.sp].img;      // en boss på nivå 2 eller 3 har sin egen bild
// opt: mini = liten bild
function fiskbild(f, opt = {}) {
  const sp = SP[f.sp], st = ST[f.storlek] || ST.normal, bild = fiskFil(f), orig = sp.saga ? 'saga' : f.orig;      // sagofiskarna har en egen bakgrund
  const [bakstil, bak] = bild === sp.img ? window.Fiskbakgrund.bak(klassAv(UR, orig), klassAv(ST, st.id), opt.mini) : ['', ''];
  return `<div class="fv ${opt.mini ? 'mini' : ''} ${bild !== sp.img ? 'fv-boss ' + window.Boss.klass(bossen(f), f.bossNiva) : ''} look-${klassAv(UT, f.look)} orig-${klassAv(UR, orig)} storlek-${st.id}${st.stil ? ' storlek-' + st.stil.klass : ''}" style="--img:url('${bild}');--s:${sp.saga ? opt.mini ? 1 : 1.12 : opt.mini || bild !== sp.img ? Math.min(st.s, 1.05) : st.s}">
    <div class="fv-back"${bakstil && ` style="${bakstil}"`}>${bak}${st.stil && st.stil.bak ? st.stil.bak(opt.mini, slump) : ''}</div>
    <div class="fv-skugga"><div><i></i><i></i></div></div>
    <div class="fv-fish">${klassAv(UT, f.look) === 'glodande' ? '<i class="glodsken"><i></i></i><i class="glodsken stark"><b><i></i><i></i></b></i>' : ''}<img src="${bild}" alt="${esc(sp.namn)}" draggable="false"><div class="fv-ov"></div><div class="fv-ov2"></div></div>
    <div class="fv-front">${framfor(orig, f.look, opt.mini)}</div></div>`;
}
const chipKlass = x => x.r === 'legend' || x.r === 'omojlig' ? x.r : '';
function chip(x, ny) {
  if (!x || !x.r) return '';
  const c = RC[x.r];
  return `<span class="chip ${chipKlass(x)}" style="--c:${c}">${x.n}${ny ? `<span class="ny">${TXT('NY')}</span>` : ''}</span>`;
}
function chips(f, nya = {}) {
  if (SP[f.sp].saga) return chip({ n: TXT('Sagofisk'), r: 'omojlig' });
  return chip(ST[f.storlek], nya.storlek) + chip(UT[f.look], nya.look) + chip(UR[f.orig], nya.orig);
}

// ================= FÅNGST-LOGIK =================
function multi(f) { return ST[f.storlek].m * UT[f.look].m * UR[f.orig].m; }
const pokalbonus = () => (window.Samlingar ? window.Samlingar.bonus() : 1) * VARLD.bonus();      // varje pokal gör alla fångster värda lite mer, även bossar och sagofiskar (samlingar.js), och världspokalerna ovanpå (varld.js)
const utrustningsbonus = () => window.Utrustningsbonus ? window.Utrustningsbonus.bonus() : 1;      // och varje spö, bete och båt man har köpt, i vilken värld som helst (utrustningsbonus.js)
// Sätter fiskens pris med bonusarna som alltid gäller: pokalerna och utrustningen, minst en krona mer för var och en. jamn = 10 avrundar till tiotal. f.pokal = priset utan
// pokalerna och vilka pokaler det är, och f.utrustning = priset med pokalerna men utan utrustningen, och vad man har köpt. De är till animationerna på fångstkortet
// (pokalbonus.js, utrustningsbonus.js). visaFangst tar bort dem igen, så de sparas aldrig
function medBonusar(f, pris, jamn = 1) {
  const pokal = pokalbonus(), mer = utrustningsbonus(), runt = x => Math.round(x / jamn) * jamn; f.pris = runt(pris * pokal);
  if (pokal > 1) { const utan = Math.max(1, runt(pris)); f.pris = Math.max(utan + 1, f.pris); if (window.Samlingar && window.Samlingar.bonusar) f.pokal = { utan, lista: window.Samlingar.bonusar() }; }
  if (mer > 1) { const utan = Math.max(1, f.pris); f.pris = Math.max(utan + 1, runt(pris * pokal * mer)); f.utrustning = { utan, lista: window.Utrustningsbonus.lista() }; }
}
// Fisken från fiskhandlaren (byte.js), när f.pris är satt. Fiskarna han tog är redan värda mer för pokalerna och utrustningen, så det är hans fisk också: priset är detsamma, och här
// räknas bara ut vad den är värd utan dem, så att de syns på kortet. Lades de på en gång till skulle fisken bli dyrare för varje byte, och då gick det att byta sig uppåt hur långt som helst
function medBonusarnaI(f) {
  const pokal = window.Samlingar && window.Samlingar.bonusar ? pokalbonus() : 1, mer = utrustningsbonus(), utan = (pris, bonus) => Math.max(1, Math.min(pris - 1, Math.round(pris / bonus)));
  delete f.pokal; delete f.utrustning; let grund = f.pris;
  if (mer > 1) f.utrustning = { utan: grund = utan(grund, mer), lista: window.Utrustningsbonus.lista() };
  if (pokal > 1) { f.pokal = { utan: grund = utan(grund, pokal), lista: window.Samlingar.bonusar() }; if (f.utrustning) grund = f.utrustning.utan = Math.max(grund + 1, f.utrustning.utan); }
  if (f.pokal || f.utrustning) f.pris = Math.max(grund + 1, f.pris);      // minst en krona för var och en, även på den billigaste fisken
}
function skapaFisk(spId, storlek, look, orig) {
  const sp = SP[spId];
  const r = Math.pow(Math.random(), 1.6);
  const bas = sp.min + (sp.max - sp.min) * r;
  const snitt = (sp.min + sp.max) / 2;
  const kg = bas * ST[storlek].m;
  const pris = Math.max(1, Math.round(ART_RAR[sp.r].p * (0.6 + 0.8 * (bas - sp.min) / (sp.max - sp.min || 1)) * multi({ storlek, look, orig })));
  return { uid: S.uid++, sp: spId, storlek, look, orig, kg, pris, t: Date.now() };
}
// ================= FÅNGST-API =================
// Ett enda anrop ger en fångst: rollCatch(område, spö, bete). Används av båten (och Fiska-fliken).
// Andra delar av spelet kopplar in sig genom att fylla i tabellerna nedan (window.Fiske.*):
//   OMRADEN[id] = { namn, arter: { artId: vikt, ... } }   vilka arter som finns var (saknas = alla arter)
//   (eller ett område-objekt { id, lista: [{ art, r, vikt }] } direkt från kartan, se karta.js arterVid)
//   SPON[id]    = { namn, tur, storlek, napp }             tur = sällsynta modifieringar ×tur,
//                                                          storlek = stora fiskar ×storlek, napp = napp kommer ×napp snabbare
//   BETEN[id]   = { namn, tur, storlek, napp, fler, arter }   betet gör allt lite bättre (arter: valfritt, lockar arter)
//   omradeVid(x, y) -> område-id där båten är (standard: null = alla arter)
// Spelarens valda utrustning sparas i S.spo och S.bete.
const OMRADEN = {};
const SPON = { start: { namn: 'Enkelt spö', tur: 1, storlek: 1, napp: 1 } };
const BETEN = { mask: { namn: 'Mask', tur: 1, napp: 1, arter: null } };
const hamta = (tab, x, std) => (x && typeof x === 'object') ? x : (tab[x] || tab[std] || {});
function valjVar(lista, nyckel, faktor) {      // viktat val där faktor(x) multiplicerar vikten
  const v = lista.map(x => Math.max(0, x[nyckel] * faktor(x)));
  let r = Math.random() * v.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lista.length; i++) { r -= v[i]; if (r <= 0) return lista[i]; }
  return lista[lista.length - 1];
}
// Bonusvarianterna lottas först och för sig. Bättre utrustning och platser hjälper, men bara lite (roten ur turen),
// annars skulle de bli vanliga för den som har Legendspöet på en diamantplats.
function valjModif(lista, faktor, tur) {
  const bonus = lista.find(x => x.chans);
  if (bonus && Math.random() < bonus.chans * Math.sqrt(Math.max(1, tur)) * (window.LIVE ? window.LIVE.mer('bonus') : 1)) return bonus;
  return valjVar(ordinarie(lista), 'p', faktor);
}
// Kustområden (kuster.js): med chansen andel får fisken områdets egenskap (nu = det som lottades som vanligt), men bara om den är finare.
// Området kan alltså aldrig göra en fisk sämre.
function lyft(kust, grupp, lista, nu, faktor, chans = () => 1) {
  if (!kust || kust.grupp !== grupp) return nu;
  const kan = lista.filter(x => kust.ger.includes(x.id)); if (Math.random() >= kust.andel * Math.sqrt(chans(kan[0].r))) return nu;      // också ovanligare i början, men inte lika mycket
  const ny = valjVar(kan, 'p', faktor); return ny.m > nu.m ? ny : nu;
}
// Skydd mot otur i de nya världarna: har man fiskat länge utan en ny art blir de man saknar vanligare och vanligare, tills en kommer.
// S.torka = så många kast sedan den senaste nya arten. Börjar efter ungefär tre kvarts fiske. Syns inte i spelet. I Norden är det som det alltid har varit.
const TORKA = VARLD.data.torka || [160, 26], otur = () => VARLD.hemma ? 1 : 1 + Math.max(0, (S.torka || 0) - TORKA[0]) / TORKA[1];
// plats (valfri): fiskeplatsens nivå från platser.js, { tur, storlek, napp, kust }
function rollCatch(omrade, spo, bete, plats) {
  const om = omrade && typeof omrade === 'object' ? omrade : OMRADEN[omrade];
  const sp = hamta(SPON, spo, 'start'), bt = hamta(BETEN, bete, 'mask'), pl = plats || {};
  const utr = (sp.tur || 1) * (bt.tur || 1), Sa = window.Sallsynt, chans = Sa ? Sa.chans(utr, Sa.gammal(S)) : () => 1;      // i början är det fina mycket ovanligare (sallsynt.js)
  const tur = (S.tur ? 20 : 1) * utr * (pl.tur || 1) * (window.LIVE ? window.LIVE.tur() : 1) * (Sa ? Sa.otur(S.otur) : 1);   // LIVE = liveevent med extra tur
  const ev = vad => window.LIVE ? window.LIVE.mer(vad) : 1, ovanlig = x => x.r && x.r !== 'vanlig', sallsynt = x => ovanlig(x) ? tur * chans(x.r) : 1;      // ev = övriga liveevent
  // art: områdets arter (eller alla), viktat efter artens sällsynthet, områdets vikt och betet
  const bv = id => bt.arter && bt.arter[id] || 1;
  const dygn = window.DYGN && om && om.lista && om.lista.length ? window.DYGN.vikt(om.lista) : () => 1;      // olika fiskar är vanliga olika tider på dygnet (dygn.js)
  let kandidater;
  if (om && om.lista) kandidater = om.lista.filter(x => x.art && SP[x.art.id])   // från kartan: [{ art, r, vikt }] med chansen just där
    .map(x => ({ id: x.art.id, p: x.vikt * bv(x.art.id) * dygn(x.art.id), r: x.r === 'v' ? 'vanlig' : x.r }));
  else {
    const pool = om && om.arter ? Object.keys(om.arter).filter(id => SP[id]) : ARTER.map(a => a.id);
    kandidater = pool.map(id => ({ id, p: ART_RAR[SP[id].r].w * (om && om.arter ? om.arter[id] : 1) * bv(id), r: SP[id].r === 'v' ? 'vanlig' : SP[id].r }));
  }
  const vald = S.nasta && S.nasta[0] && !SP[S.nasta[0].sp]?.saga && S.nasta.shift(), kommande = vald && kandFisk(vald) ? skapaFisk(vald.sp, vald.storlek, vald.look, vald.orig) : null;      // Melvin har bestämt nästa fångst (gavor.js)
  if (!kandidater.length) kandidater = ARTER.map(a => ({ id: a.id, p: ART_RAR[a.r].w, r: a.r === 'v' ? 'vanlig' : a.r }));
  const tw = window.TWIST && window.TWIST.vikt ? window.TWIST.vikt(om, pl) : () => 1;      // världens eget påhitt, t.ex. laxvandringen (varldar/<id>/twist.js)
  const vanligt = x => sallsynt(x) * (ovanlig(x) ? ev('art') : 1) * (S.idx[x.id] ? 1 : ev('nyart') * otur()), skydd = Sa && window.TWIST ? Sa.skydd(kandidater.map(x => ({ r: x.r, p: x.p * vanligt(x), f: tw(x.id) }))) : 0;
  const art = valjVar(kandidater, 'p', x => { const f = tw(x.id); return vanligt(x) * ('sml'.includes(x.r) ? Math.max(f, skydd) : f); });
  const stor = (sp.storlek || 1) * (bt.storlek || 1) * (pl.storlek || 1) * ev('storlek'), variant = x => sallsynt(x) * (ovanlig(x) ? ev('variant') : 1);
  const storre = x => sallsynt(x) * (x.m > 1 ? stor : x.m < 1 ? 1 / stor : 1), st = lyft(pl.kust, 'storlek', STORLEK, valjModif(STORLEK, storre, tur), storre, chans);
  const ut = lyft(pl.kust, 'look', UTSEENDE, valjModif(UTSEENDE, variant, tur), variant, chans);
  let ur = valjModif(URSPRUNG, x => variant(x) * (window.DYGN ? window.DYGN.ursprung(x.id) : 1), tur);
  const harKunglig = S.idx[art.id]?.orig?.kunglig;
  if (ur.id === 'kunglig' && harKunglig) ur = UR.vanlig; // en kunglig per art
  const lyftUr = lyft(pl.kust, 'orig', URSPRUNG, ur, variant, chans); if (lyftUr.id !== 'kunglig' || !harKunglig) ur = lyftUr;
  const f = kommande || skapaFisk(art.id, st.id, ut.id, ur.id);
  if (om && om.varde && om.varde !== 1) f.pris = Math.max(1, Math.round(f.pris * om.varde));   // fiskar längre bort är värda mer (karta.js varde)
  if (ev('pris') !== 1) f.pris = Math.max(1, Math.round(f.pris * ev('pris')));
  const omId = typeof omrade === 'string' ? omrade : om && om.id;
  medBonusar(f, f.pris);
  if (omId) f.omrade = omId;
  if (kommande && vald.kg > 0 && vald.pris > 0) { f.kg = vald.kg; f.pris = vald.pris; exakta.set(f, vald.pris); medBonusarnaI(f); }
  return f;
}
// Melvin har bestämt exakt vad fisken på kroken är värd (gavor.js). Området, regnet och Lyckopriserna läggs på efter kastet (bat.js), så här får den tillbaka sitt
// värde. Bonusarna syns ändå på kortet som på alla andra fiskar, för värdet utan dem blir lägre i samma mån (också pokalernas och utrustningens).
const exakta = new WeakMap();
function exaktVarde(fiskar) {
  for (const f of fiskar) {
    const v = exakta.get(f); if (!v || f.pris === v) continue; const lika = x => Math.max(1, Math.round(x * v / f.pris));
    for (const k of ['regn', 'lycka']) if (f[k] > 0) f[k] = lika(f[k]);
    for (const k of ['pokal', 'utrustning', 'forsta', 'vatten', 'bossbonus', 'ihop']) if (f[k]) f[k].utan = lika(f[k].utan);
    f.pris = v;
  }
}
// hur många fiskar som nappar på en gång: spöets fler = { max, chans }. Varje extra fisk kommer med chansen,
// så oftast blir det en, ibland två, och bara sällan ända upp till max.
function antalFiskar(spo, bete) {
  if (window.LIVE && window.LIVE.har('enfisk')) return 1;
  const f = hamta(SPON, spo, 'start').fler, extra = hamta(BETEN, bete, 'mask').fler || 0; let n = 1;   // betet ökar spöets chans
  if (f) while (n < f.max && Math.random() < f.chans + extra) n++;
  const till = window.LIVE ? window.LIVE.mer('fler') - 1 : 0;      // liveevent: 1 = alltid en till, 0,5 = varannan gång
  return till ? Math.max(n, Math.min(5, n + Math.floor(till) + (Math.random() < till % 1 ? 1 : 0))) : n;
}
// hur länge man väntar på napp (sekunder)
const vantetid = (spo, bete, plats) => (2.5 + Math.random() * 4.5) / ((hamta(SPON, spo, 'start').napp || 1) * (hamta(BETEN, bete, 'mask').napp || 1) * ((plats && plats.napp) || 1) * (window.LIVE ? window.LIVE.mer('napp') : 1));
// Hur länge man kämpar med det som sitter på kroken (sekunder). Ju mer det är värt, desto längre (Melvin 2026-12-25). Kurvan är flack i början, så att
// vanliga fiskar går fort och bara de riktigt dyra tar lång tid: 10 kr 1,2 s, 100 kr 1,8 s, 1 000 kr 2,9 s, 10 000 kr 4,7 s. Talen är valda så att hela
// spelet tar lika lång tid som när kampen följde sällsyntheten (balans/simulera.js räknar med samma kurva)
const KAMP = { minst: 1.2, mest: 6, fran: 10, rak: .25, krok: .3, slump: .08 };      // fran = så många kronor och mindre ger den kortaste kampen. slump: så mycket längre eller kortare blir den på måfå
const kamptid = (kr, slump = Math.random()) => { const k = Math.log10(Math.max(1, kr / KAMP.fran)); return Math.min(KAMP.mest, KAMP.minst + KAMP.rak * k + KAMP.krok * k * k) * (1 + KAMP.slump * (2 * slump - 1)); };
// ---------- vad en boss är värd (boss.js) ----------
// Melvin 2026-12-22: värdet följer spelarens level, med mycket slump. I snitt mycket mer än en vanlig fisk, men inte så att bossar blir
// bästa sättet att tjäna pengar. Snittet är ungefär nio minuters fiske på samma level (balans/simulera.js räknar med samma siffror).
// Melvin 2026-12-24: bossarna gav för lite, så allt som är boss på kartan är värt 15 % mer än förut (BOSS_MER), på alla levlar och nivåer.
// Leveln är den man har nått i världen man är i (varldslevel i profil.js), annars vore en enda boss värd mer än all utrustning när man börjar om i en ny värld.
const BOSS_SNITT = level => 400 + 40 * level + 6.5 * level * level;
const PER_MINUT = level => BOSS_SNITT(level) / 16;      // ungefär så mycket fångar man fisk för på en minut på den leveln, från början till slut i ett nytt spel (simulerat). Fiskhandlarens vila räknas ut från det
const BOSS_MER = 1.15;                         // läggs på sist, så att en sagofisk på kroken och fiskhandlarens vila (PER_MINUT) är som förut
const BOSS_SPRIDNING = .8;                     // 0 = alltid snittet. 0,8 ger hälften av snittet eller mindre var tredje gång, och minst det dubbla var tionde
const BOSS_TUR = slump => Math.max(.2, Math.min(6, Math.exp(BOSS_SPRIDNING * Math.sqrt(-2 * Math.log(1 - slump())) * Math.cos(2 * Math.PI * slump()) - BOSS_SPRIDNING ** 2 / 2)));   // 1 i snitt
// etiketterna följer värdet: finare ju mer den är värd, och de finaste bara när man har tur (talet är den tur som krävs)
const BOSS_STORLEK = { stor: 0, gigantisk: 0, kolossal: .6, astronomisk: 1.1 }, BOSS_URSPRUNG = { vanlig: 0, vild: 0, djuphavs: 0, frusen: .6, spoklik: .9, uraldrig: 1.5, mytisk: 3 };
// b = bossen, id = eventet, niva = bossens nivå (NIVAER i boss.js): nivå 2 är värd snittet, nivå 1 lite mindre och nivå 3 dubbelt så mycket. Slumpen är bestämd av eventet och spelaren, så det går inte att ladda om spelet och få ett nytt värde
function bossFisk(b, id, niva) {
  const slump = window.Boss.slump(id + (S.profil && (S.profil.id || S.profil.start))), tur = BOSS_TUR(slump) * window.Boss.NIVAER[niva].varde, varde = BOSS_SNITT(window.PROFIL ? window.PROFIL.varldslevel : 1) * tur;
  const vanligt = (st, ur) => ART_RAR[SP[b.art].r].p * multi({ storlek: st, look: b.look, orig: ur });      // vad en vanlig fisk med samma etiketter är värd
  let storlek = 'stor', orig = 'vanlig';
  for (const st in BOSS_STORLEK) for (const ur in BOSS_URSPRUNG)
    if (BOSS_STORLEK[st] <= tur && BOSS_URSPRUNG[ur] <= tur && vanligt(st, ur) <= varde && vanligt(st, ur) > vanligt(storlek, orig)) { storlek = st; orig = ur; }
  const f = skapaFisk(b.art, storlek, b.look, orig);
  f.kg = SP[b.art].max * ST[storlek].m * (.9 + Math.random() * .2);
  medBonusar(f, Math.max(varde, vanligt(storlek, orig) * (.75 + slump() * .5)) * BOSS_MER * (window.LIVE ? window.LIVE.mer('pris') : 1), 10);      // aldrig mindre värd än en vanlig fisk med samma etiketter brukar vara
  f.boss = b.id; if (niva > 1) f.bossNiva = niva;      // saknas = nivå 1, eller fångad innan det fanns nivåer
  return f;
}
// En sagofisk som är uppe (b = raden i saga.js). Den har inga varianter. Vikten och värdet bestämdes när den nappade (S.sagaNu.fro), eller av
// eventet och spelaren om den var boss på kartan (id = eventet), så att det inte går att ladda om spelet och få ett nytt värde
function sagoFisk(b, id) {
  const slump = window.Boss.slump('saga' + (id ? id + (S.profil && (S.profil.id || S.profil.start)) : S.sagaNu && S.sagaNu.fro)), f = skapaFisk(b.id, 'normal', 'vanlig', 'vanlig');
  f.kg = b.min + (b.max - b.min) * slump();
  medBonusar(f, BOSS_SNITT(window.PROFIL ? window.PROFIL.varldslevel : 1) * window.Saga.VARDE * (id ? BOSS_MER : 1) * (.7 + .6 * slump()) * (window.LIVE ? window.LIVE.mer('pris') : 1), 10);
  return f;
}
const bossen = f => f.boss && window.Boss && window.Boss.BOSSAR[f.boss] || null;
const fiskNamn = f => (bossen(f) || SP[f.sp]).namn;      // bossens eget namn, annars artens
function slumpaFisk() { const u = window.Fiske ? window.Fiske.utrustning() : S; return rollCatch(null, u.spo, u.bete); }
function niva(f) {
  if (SP[f.sp].saga) return 6;
  const m = (ST[f.storlek].m > 1 ? ST[f.storlek].m : 1) * UT[f.look].m * UR[f.orig].m;
  let n = m < 1.5 ? 0 : m < 3 ? 1 : m < 6 ? 2 : m < 15 ? 3 : m < 60 ? 4 : m < 500 ? 5 : 6;
  const r = [ST[f.storlek].r, UT[f.look].r, UR[f.orig].r];
  if (r.includes('omojlig')) n = 6;
  if (r.includes('legend')) n = Math.max(n, 5);
  if (r.includes('episk')) n = Math.max(n, 4);
  const ar = SP[f.sp].r;
  if (ar === 'l') n = Math.max(n, 4); else if (ar === 'm') n = Math.max(n, 2);
  return n;
}
function registrera(f, fick) {      // fick = från dashboarden ('byte' = från fiskhandlaren), inte från kroken
  const xpMer = window.LIVE && window.PROFIL ? window.LIVE.mer('xp') - 1 : 0, xpFore = xpMer && window.PROFIL.xp;      // liveevent med mindre xp
  if (SP[f.sp].saga) return registreraSaga(f, xpMer, xpFore, fick);
  const e = S.idx[f.sp] || (S.idx[f.sp] = { antal: 0, tyngst: 0, bast: 0, forst: Date.now(), storlek: {}, look: {}, orig: {}, bastF: null });
  const nya = { art: e.antal === 0, storlek: !e.storlek[f.storlek], look: !e.look[f.look], orig: !e.orig[f.orig], kombo: !S.kombo[kNyckel(f)] };
  S.kombo[kNyckel(f)] = 1; if (window.Gavor) window.Gavor.fangst(f);
  e.antal++; e.storlek[f.storlek] = 1; e.look[f.look] = 1; e.orig[f.orig] = 1;
  if (!nya.art && f.kg > e.tyngst) nya.rekord = e.tyngst;      // den tyngsta av arten hittills: det gamla rekordet visas på fångstkortet
  if (f.kg > e.tyngst) { e.tyngst = f.kg; e.tyngstF = { storlek: f.storlek, look: f.look, orig: f.orig }; }
  S.totKg = (S.totKg || 0) + f.kg;
  if (!fick && !f.boss) S.otur = niva(f) >= 2 ? 0 : (S.otur || 0) + 1;      // så många fiskar i rad utan något sällsynt (sallsynt.js)
  if (f.pris > e.bast) { e.bast = f.pris; e.bastF = { sp: f.sp, storlek: f.storlek, look: f.look, orig: f.orig }; }
  if (nya.art) S.torka = 0;      // kasten räknas i bat.js
  if (nya.art && window.Samlingar) window.Samlingar.kolla();      // var det sjöns sista art? Den firas efter fångstkortet (fanga)
  if (xpMer) S.profil.bonusXp = (S.profil.bonusXp || 0) + Math.round((window.PROFIL.xp - xpFore) * xpMer);
  spara(); if (window.Dagbok) window.Dagbok.fangst(f, nya, fick);
  raknaTillBaten(f, fick);
  return nya;
}
// låste fisken upp något till båtens utseende (batstil.js)?
function raknaTillBaten(f, fick) {
  const B = window.BATSTIL, D = window.DYGN; if (!B) return;
  B.mott(...(f.boss && !fick ? [f.boss] : []), ...(D && !fick && (D.tid >= D.SOLNER || D.tid < D.SOLUPP) ? ['natt'] : []));
}
function registreraSaga(f, xpMer, xpFore, fick) {    // för sig, så att arterna och kombinationerna är desamma som förut
  const alla = S.saga || (S.saga = {}), ny = !alla[f.sp], e = alla[f.sp] || (alla[f.sp] = { antal: 0, tyngst: 0, bast: 0, forst: Date.now() });
  const rekord = !ny && f.kg > e.tyngst ? e.tyngst : 0;
  e.antal++; e.tyngst = Math.max(e.tyngst, f.kg); e.bast = Math.max(e.bast, f.pris); S.totKg = (S.totKg || 0) + f.kg;
  if (window.Gavor) window.Gavor.fangst(f);
  if (xpMer) S.profil.bonusXp = (S.profil.bonusXp || 0) + Math.round((window.PROFIL.xp - xpFore) * xpMer);
  spara(); if (window.Dagbok) window.Dagbok.fangst(f, { art: ny });
  raknaTillBaten(f, fick);
  return { art: ny, rekord };
}
const hittade = e => e ? [[e.storlek, ST], [e.look, UT], [e.orig, UR]].reduce((n, [har, tab]) => n + Object.keys(har).filter(k => !tab[k]?.chans).length, 0) : 0;

// ================= FISKA =================
let upptagen = false;
function anim(ms, fn) { return new Promise(res => { const t0 = performance.now(); const steg = t => { const k = Math.max(0, Math.min(1, (t - t0) / ms)); fn(k); k < 1 ? requestAnimationFrame(steg) : res(); }; requestAnimationFrame(steg); }); }

// visar en fångst: förväntan (episk+), ny art och fångstkortet. Fisket sker i båten (bat.js).
async function fanga(f) {
  if (upptagen) return; upptagen = true;
  try {
    const n = niva(f);
    const nya = registrera(f);
    const saga = SP[f.sp].saga;
    if (n >= 4 && !f.boss && !saga) await forvantan(n);             // efter en boss vet man redan vad som kommer
    if (nya.art && !saga) await nyArt(f);
    if (arVardag(f, n, nya)) await visaLitet(f); else await visaFangst(f, n, nya);
    if (window.Samlingar) await window.Samlingar.fira();
  } finally { upptagen = false; ritaAllt(); }
}

// en fisk från fiskhandlaren (byte.js). Den ligger redan i hinken och är räknad i indexet, så kortet visar den bara. scen = animationen före kortet,
// bonusar = det som visas på värdet, f.pokal och de andra: de läggs på fisken först nu, för den är redan sparad (visaFangst tar bort dem igen)
// f = null: han ville inte byta, och då finns det inget kort att visa
async function bytt(f, nya, scen, bonusar) {
  if (upptagen) return; upptagen = true;
  try {
    await scen(); if (!f) return;
    if (nya.art) await nyArt(f);
    await visaFangst(Object.assign(f, bonusar), niva(f), nya, true);
    if (window.Samlingar) await window.Samlingar.fira();
  } finally { upptagen = false; ritaAllt(); }
}

function forvantan(n) {
  return new Promise(async res => {
    const el = document.createElement('div');
    el.className = 'skym mork';
    const dur = n === 6 ? 2100 : 1400;
    el.innerHTML = `<div class="orb ${n === 6 ? 'regn' : ''}" style="--tc:${NIVAER[n].c}"></div><div class="utrop">${TXT(n === 6 ? 'Något otroligt nappar…' : n === 5 ? 'Något stort nappar…' : 'Något ovanligt nappar…')}</div>`;
    $('#lager').appendChild(el);
    LJ.forvantan(dur / 1000);
    skaka(1);
    const iv = setInterval(() => { const [x, y] = centrum(el.querySelector('.orb')); burst(x, y, 4, { farger: n === 6 ? REGN : ['#fff', NIVAER[n].c], form: 'gnista', fart: 3, g: 0, liv: 40, st: 6, drag: 0.96 }); }, 70);
    await vanta(dur * 0.8);
    clearInterval(iv);
    blixt(1, 600);
    await vanta(dur * 0.2);
    el.remove(); res();
  });
}

// Kortet ska alltid rymmas på skärmen så att man aldrig behöver rulla (Melvin 2026-12-22). Räcker inte höjden blir först
// fiskbilden lägre, och om det inte räcker krymper hela kortet. Ryms det redan ändras ingenting. Görs om när skärmen vrids.
function passa(el, kort, bild, matt = fn => fn()) {
  const px = (s, k) => parseFloat(s[k]) || 0;
  const rakna = () => { if (el.isConnected) matt(passaIn); else removeEventListener('resize', rakna); }, passaIn = () => {
    for (const k of ['scale', 'width', 'margin', 'flex']) kort.style[k] = '';
    bild.style.height = ''; el.style.overflow = '';
    const s = getComputedStyle(el), plats = el.clientHeight - px(s, 'paddingTop') - px(s, 'paddingBottom');
    if (plats <= 0) return;
    const over = kort.offsetHeight - plats, bh = bild.offsetHeight;
    if (over > 0) {
      bild.style.height = Math.max(bh * .6, bh - over) + 'px';
      if (kort.offsetHeight >= plats + over) bild.style.height = '';           // två spalter: det är texten som är för hög, inte bilden
    }
    if (kort.offsetHeight > plats) {
      if (!('scale' in kort.style)) return;                                    // mycket gammal webbläsare: då går det att rulla i stället
      // störst möjliga skala där allt ryms. Kortet ritas bredare i samma mån, så att det blir lika brett på skärmen som annars
      const b = kort.offsetWidth; let k = plats / kort.offsetHeight, max = 1;
      kort.style.flex = 'none';
      for (let i = 0; i < 6; i++) { const m = (k + max) / 2; kort.style.width = b / m + 'px'; if (kort.offsetHeight * m <= plats) k = m; else max = m; }
      kort.style.width = b / k + 'px'; kort.style.scale = k;
      kort.style.margin = `${-kort.offsetHeight * (1 - k) / 2}px ${-b / k * (1 - k) / 2}px`;
    }
    el.style.overflow = 'hidden';
  };
  rakna(); addEventListener('resize', rakna);
}

function nyArt(f) {
  return new Promise(async res => {
    const sp = SP[f.sp];
    const antal = Object.keys(S.idx).length;
    const el = document.createElement('div');
    el.className = 'skym mork';
    el.innerHTML = `<div class="nyart">
      <div class="stralar"></div>
      <div class="stampel">${TXT('NY ART!')}</div>
      <div class="nybild"><img src="${sp.img}" alt=""><span class="fraga">?</span></div>
      <div class="info">
        <h3>${esc(sp.namn)}</h3>
        <p><i>${esc(sp.latin)}</i></p>
        <p>${TXT('Ny art i fiskeindexet!')}</p>
        <div class="prog"><i style="width:${(antal - 1) / ARTER.length * 100}%"></i></div>
        <p>${TXT`${`<b class="idxtal">${antal - 1}</b>`} av ${ARTER.length} arter`}</p>
        ${window.Samlingar ? window.Samlingar.rad(f) : ''}
      </div></div>`;
    $('#lager').appendChild(el);
    passa(el, el.querySelector('.nyart'), el.querySelector('.nybild'));
    ton(220, 0, 0.6, 'triangle', 0.1); ton(330, 0.15, 0.6, 'triangle', 0.08);
    await vanta(1100);
    el.querySelector('.nyart').classList.add('avslojd');
    blixt(0.9, 500); LJ.nyart(); skaka(2);
    const [x, y] = centrum(el.querySelector('.nybild'));
    burst(x, y, 90, { farger: ['#f2b630', '#ffffff', '#8cc4ef', '#2a8f48'], fart: 13, upp: 3, liv: 110 });
    burst(x, y, 30, { farger: ['#fff7c2'], form: 'stjarna', fart: 9, g: 0.05, st: 9, liv: 80 });
    await vanta(500);
    el.querySelector('.prog i').style.width = antal / ARTER.length * 100 + '%';
    el.querySelector('.idxtal').textContent = antal;
    ton(1568, 0, 0.3, 'sine', 0.08);
    // går vidare av sig själv (tryck för att hoppa över)
    let klar = false;
    const vidare = () => { if (klar) return; klar = true; el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250 }).finished.then(() => { el.remove(); res(); }); };
    el.addEventListener('click', vidare);
    setTimeout(vidare, 1900);
  });
}

// "Din största gös hittills!". Artnamn med flera ord (svart smörbult) och sagofiskar går inte att böja, där står bara att det är ett rekord. På engelska går alla arter bra, utom de längsta som inte får plats på en rad
const rekordText = f => SP[f.sp].saga || (SPRAK.en ? SP[f.sp].namn.length > 14 : SP[f.sp].namn.includes(' ')) ? TXT('Din största hittills!') : TXT`Din största ${esc(SPRAK.gemen(SP[f.sp].namn))} hittills!`;
const BYTT = ['Vanligt byte', 'Ovanligt byte!', 'Sällsynt byte!', 'Mycket sällsynt!', 'EPISKT BYTE!', 'LEGENDARISKT!', 'JACKPOTT!!!'];
// En vanlig fisk som man har fångat många gånger får ett litet kort längst ner i stället, så att man snabbt kan kasta igen. Allt som är nytt, sällsynt, ett rekord
// eller värt så mycket att det firas (varde.js) får det stora kortet
const MANGA = 10;      // så många av arten ska man ha fångat innan
const bonusFalt = ['pokal', 'utrustning', 'forsta', 'vatten', 'bossbonus', 'ihop'];      // bara till det som visas på kortet
function arVardag(f, n, nya) {
  const e = S.idx[f.sp], sp = SP[f.sp];
  return !n && !sp.saga && !f.boss && !Object.values(nya).some(Boolean) && 'vo'.includes(sp.r) && e.antal > MANGA && !(window.Varde && window.Varde.niva(f.pris)) && !window.Fiske.alltidStort;      // alltidStort: för testen
}
function visaLitet(f) {
  const el = document.createElement('div'); el.className = 'skym liten-skym'; for (const k of bonusFalt) delete f[k];
  el.innerHTML = `<div class="post fangst-liten ${kortKlass(f)}" role="dialog" aria-label="${TXT('Fångst')}">${fiskbild(f, { mini: true })}<div class="fl-text"><h3>${esc(fiskNamn(f))}</h3><div class="chips">${chips(f)}<span class="kg">${vikt(f.kg)}</span></div></div><strong>${kr(f.pris)}</strong>
    <div class="fl-knappar"><button class="knapp gron monster-gron" data-a="behall"><span>${TXT('Behåll')}</span></button><button class="knapp guld monster-guld" data-a="salj"><span>${TXT('Sälj')}</span></button></div></div>`;
  $('#lager').appendChild(el); LJ.kort(); document.body.classList.add('litet-kort');
  const kort = el.firstElementChild, visad = performance.now();
  return new Promise(klar => {
    const res = () => { document.body.classList.remove('litet-kort'); klar(); };
    let valt = false; const forst = () => { if (valt || performance.now() - visad < 350) return false; return valt = true; };      // trycket som drog upp fisken får inte råka träffa en knapp
    el.querySelector('[data-a=behall]').onclick = () => { if (!forst()) return; LJ.behall(); S.hink.unshift(f); spara(); dagbok('behall', f); tillHinken(el, kort).then(res); };
    el.querySelector('[data-a=salj]').onclick = e => { if (!forst()) return; const mynten = betala(f.pris); dagbok('salj', f, 'kort'); mynten(e.currentTarget); el.remove(); ritaAllt(); res(); };
  });
}
// kortet flyger ner till Hinken. Fram till fliken: överkanten när flikarna ligger längst ner, mitten när de står till vänster. / k = kortet kan vara krympt (passa)
function tillHinken(el, kort) {
  const flik = document.querySelector('[data-v=hinken]'), r1 = kort.getBoundingClientRect(), r2 = flik.getBoundingClientRect(), k = parseFloat(kort.style.scale) || 1, fy = r2.top + (innerWidth > innerHeight ? r2.height / 2 : 0);
  return kort.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${(r2.left + r2.width / 2 - (r1.left + r1.width / 2)) / k}px,${(fy - (r1.top + r1.height / 2)) / k}px) scale(.1)`, opacity: 0.3 }], { duration: 450, easing: 'ease-in', fill: 'forwards' })
    .finished.then(() => { el.remove(); flik.classList.remove('studs'); void flik.offsetWidth; flik.classList.add('studs'); ritaAllt(); });
}
async function visaFangst(f, n, nya, byte) {      // byte = fisken kommer från fiskhandlaren och ligger redan i hinken
  const sp = SP[f.sp], bonus = arBonus(f), niv = byte ? { n: TXT(BYTT[n]), c: NIVAER[n].c } : sp.saga ? { n: TXT('SAGOFISK!'), c: NIVAER[6].c } : bossen(f) ? { n: f.bossNiva > 1 ? TXT`NIVÅ ${f.bossNiva}-BOSS FÅNGAD!` : TXT('BOSSEN ÄR FÅNGAD!'), c: NIVAER[n].c } : bonus ? { n: TXT('NÄSTAN OMÖJLIG!!!'), c: NIVAER[6].c } : NIVAER[n];
  const el = document.createElement('div');
  el.className = 'skym fangst-skym' + (n >= 5 ? ' mork' : '');
  LJ.kort();
  const bandKlass = n === 6 ? 'regn' : n === 5 ? 'gul' : '';
  const sagans = sp.saga && window.SagaEffekter ? window.SagaEffekter.farger(f.sp) : null;      // en sagofisk har egna färger och flyger in i kortet
  if (sagans) { el.classList.add('saga-in'); el.style.setProperty('--sagans', sagans[0]); }
  el.innerHTML = (sagans ? '<div class="stralfalt sagans"></div>' : n >= 4 ? `<div class="stralfalt ${n === 6 ? 'regn' : ''}" style="--sf:${n === 5 ? 'rgba(255,215,90,.32)' : 'rgba(255,150,60,.28)'}"></div>` : '') +
    ((n === 5 || n === 6) && !sagans ? `<div class="ljusstrale ${n === 6 ? 'regn' : ''}"></div>` : '') +
    `<div class="ikonfalt"></div><div class="fangst n${n} ${kortKlass(f)} ${sp.saga ? 'saga' : ''} ${nya.rekord ? 'rekordet' : ''}" style="${window.Fiskbakgrund.yta(kortTema(f))}" role="dialog" aria-label="${TXT('Fångst')}"><i class="kant"><i></i></i><i class="kbotten"><b></b></i>
    <div class="band ${bandKlass}" style="--tc:${niv.c}">${niv.n}</div>
    <div class="fv-hallare">${fiskbild(f)}<div class="taggar">${nya.art ? `<span class="tagg ny-art">${TXT('Ny i indexet!')}</span>` : ''}${nya.kombo ? `<span class="tagg ny-kombo">${TXT('Ny kombination!')}</span>` : ''}</div></div>
    <h3>${TXT`Du fick ${esc(bossen(f) || sp.saga ? fiskNamn(f) : SPRAK.en1(SPRAK.gemen(sp.namn)))}!`}</h3>
    <p class="latin">${esc(sp.latin)}${sp.saga ? '' : ' · ' + SPRAK.gemen(ART_RAR[sp.r].n)}</p>
    <div class="chips">${chips(f, { storlek: nya.storlek && !nya.art, look: nya.look && !nya.art, orig: nya.orig && !nya.art })}</div>
    <div class="fakta"><div><small>${TXT('Vikt')}</small><b class="vikttal">${vikt(f.kg)}</b></div><div class="varde"><small>${TXT('Värd')}</small><b class="vtal ${f.pris >= 1e6 ? 'lang' : ''}">0 kr</b></div></div>
    ${nya.rekord ? `<div class="rekord"><b>${rekordText(f)}</b><span>${TXT`Förra rekordet: ${vikt(nya.rekord)}`}</span></div>` : ''}
    <div class="knappar">
      <button class="knapp gron monster-gron" data-a="behall"><span>${TXT('Behåll')}</span></button>
      <button class="knapp guld monster-guld" data-a="salj"><span>${TXT('Sälj')}</span></button>
    </div></div>`;
  $('#lager').appendChild(el);
  const kort = el.querySelector('.fangst'), viktTal = el.querySelector('.vikttal');
  rakneverk(viktTal, 0, 0, 0, 2, vikt(f.kg));      // står på noll tills kortet har flugit in, precis som priset
  const visaKnappar = window.Valknappar ? window.Valknappar.gom(el) : () => {};      // Behåll och Sälj syns först när hela priset är framme (valknappar.js)
  passa(el, kort, el.querySelector('.fv'), visaKnappar.matt);
  // Bonusarna som visas på värdet, i samma ordning som de har lagts på priset: folj ger null om fisken inte har bonusen, annars det raknaPris behöver
  const bonusar = [window.Pokalbonus, window.Utrustningsbonus, window.Artbonus, window.Platsbonus, window.Lycka, window.Regnbonus, window.Bossbonus, window.Summabonus].map(b => b && b.folj(el, f)).filter(Boolean); for (const k of bonusFalt) delete f[k];      // de sex är bara till animationen
  if (window.Varde) window.Varde.folj(el, f.pris);   // extra animation efter vad fisken är värd (varde.js)
  if (sagans) { await sagaInkomst(kort, el, sagans); firaSaga(el.querySelector('.fv'), sagans); }
  else {
    await inkomst(n, kort, el, f);
    if (n >= 2) ikoner(n, f, kort, el.querySelector('.ikonfalt'));
    firaNiva(n, el.querySelector('.fv'));
  }
  if (nya.art || nya.kombo) setTimeout(() => {
    const t = el.querySelector('.tagg'); if (!t) return;
    const [x, y] = centrum(t);
    if (nya.art) { LJ.nyart(); burst(x, y, 40, { farger: ['#f2b630', '#fff1a8', '#ffffff'], form: 'stjarna', fart: 7, g: 0.05, st: 8, liv: 60 }); }
    else { LJ.nykombo(); burst(x, y, 20, { farger: ['#c9a0ff', '#ffffff'], form: 'stjarna', fart: 5, g: 0.04, st: 6, liv: 50 }); }
  }, 650);
  const visaVikt = raknaVikt(viktTal, f.kg, f.pris < 100 ? 600 : 1000), visaPris = raknaPris(el.querySelector('.vtal'), f.pris, bonusar, visaKnappar);
  if (f.storlek === 'astronomisk' || f.storlek === 'galaktisk') { setTimeout(() => skaka(3), 300); }
  return new Promise(res => {
    let valt = false;      // bara det första trycket räknas: kortet ligger kvar en stund medan det flyger till hinken
    // Fisken sparas eller betalas direkt med sitt riktiga pris (f.pris), aldrig med talet som står på kortet just då. Räknas priset
    // fortfarande upp väntar kortet tills hela priset har visats
    el.querySelector('[data-a=behall]').onclick = async () => {
      if (valt) return; valt = true;
      if (sp.saga) window.Saga.klar();         // nu är den fångad på riktigt
      LJ.behall();
      if (!byte) { S.hink.unshift(f); spara(); dagbok('behall', f); }
      await Promise.all([visaPris(), visaVikt()]);
      tillHinken(el, kort).then(res);
    };
    el.querySelector('[data-a=salj]').onclick = async e => {
      if (valt) return; valt = true;
      if (sp.saga) window.Saga.klar();
      if (byte) S.hink = S.hink.filter(x => x.uid !== f.uid);
      const knapp = e.currentTarget, mynten = betala(f.pris); dagbok('salj', f, byte ? 'byte' : 'kort');
      await Promise.all([visaPris(), visaVikt()]);
      mynten(knapp);
      el.remove(); ritaAllt(); res();
    };
    // Ett tryck någon annanstans på skärmen spelar resten av uppräkningen 3,5 gånger så fort (kortklocka.js), och ett tryck till medan den går fort hoppar
    // över det som är kvar, så att man ser vad fisken är värd och sedan kan välja. Det gäller först när kortet har landat, så trycket som drog upp fisken,
    // eller som stängde kortet före, räknas inte
    let snabbt = false;
    el.addEventListener('click', e => {
      if (valt || e.target.closest('.knapp') || +el.querySelector('.vtal').dataset.varde >= f.pris) return;
      if (snabbt) { visaPris(true); visaVikt(true); } else { snabbt = true; KORTKLOCKA.snabba(el); }
    });
  });
}

// ---- priset på fångstkortet hoppar uppåt i steg ----
// Fisken får ett hopp till för varje siffra i priset: under 100 kr räknas det rakt upp, 100 kr ger två hopp, 1 000 kr tre och så vidare.
// Bara priset styr, så många hopp betyder alltid att fisken är värd mycket. Varje hopp är större än det förra: 2 000 kr blir ungefär
// 400, 700 och 2 000. Stoppen varierar lite, så att man inte kan räkna ut slutpriset efter det första hoppet.
const HOPP = [2.85, 1.75, 1.6, 1.5, 1.45, 1.4];      // hur många gånger större varje hopp är, räknat bakifrån
function prisSteg(pris) {
  const steg = [pris], antal = Math.min(HOPP.length + 1, Math.max(1, String(Math.round(pris)).length - 1));
  for (let i = 0, v = pris; i < antal - 1; i++) {
    v /= HOPP[i] * slump(.95, 1.05);
    const jamn = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1);      // två siffror räcker: 700, inte 702
    steg.unshift(Math.round(v / jamn) * jamn);
  }
  return steg;
}
// Räkneverket: varje siffra är ett hjul som rullar från sin gamla till sin nya siffra, som i en pengaräknare (.siffra i fx.css).
// Hjulen stannar från vänster till höger, och inget snurrar så fort att det bara flimrar. Nya siffror till vänster växer fram.
// data-varde är talet som visas just nu, för den som vill följa med (det går inte att läsa ur hjulen).
// text = hur talet skrivs när det är framme, med lika många siffror som till: 34 och '3,4 kg'. Decimalerna finns med från början (0,0 kg).
// Tusentalen skiljs åt med mellanslag och decimalerna med komma, på engelska med komma och punkt.
function rakneverk(tal, fran, till, ms, mjuk = 2, text = kr(till)) {
  const decimaler = (text.match(SPRAK.en ? /\.(\d+)/ : /,(\d+)/) || ['', ''])[1].length, fanns = Math.max(String(fran).length, decimaler + 1), antal = text.replace(/\D/g, '').length, tak = Math.max(6, ms * .02), hjul = [];
  let p = antal;
  tal.innerHTML = text.replace(SPRAK.en ? /\d|,(?=\d)/g : /\d|\s(?=\d)/g, t => /\d/.test(t) ? `<span class="siffra"><i>${t}</i></span>` : `<span class="mellan">${t}</span>`);
  for (const el of tal.children) {
    if (el.className === 'mellan') { hjul.push({ el, ny: p >= fanns }); continue; }
    p--;
    const a = Math.floor(fran / 10 ** p), b = Math.floor(till / 10 ** p); let n = b - a;
    const max = p ? tak : tak * 1.3; if (n > max) { n = n % 10 || 10; while (n + 10 <= max) n += 10; }
    hjul.push({ el, ny: p >= fanns, start: a % 10, n, klar: 1 - .4 * p / antal });      // klar = när hjulet står stilla (0–1)
  }
  const visa = k => {
    const e = t => 1 - (1 - Math.min(1, t)) ** mjuk;
    for (const h of hjul) {
      if (h.ny) { const v = Math.min(1, k / .35); h.el.style.setProperty('--b', v); h.el.style.opacity = v; }
      if (h.n !== undefined) h.el.style.setProperty('--y', (h.start + h.n * e(k / h.klar)) % 10);
    }
    tal.dataset.varde = Math.round(fran + (till - fran) * e(k));
  };
  visa(0);                                                          // direkt, annars syns nollor i full bredd i en bildruta innan det börjar rulla
  return visa;
}
// Räknar upp priset hopp för hopp. Pauserna mellan hoppen krymper exponentiellt, så det går fortare och fortare. Funktionen som kommer
// tillbaka rusar till hela priset om en knapp trycks innan dess, och är klar när man har hunnit läsa det. Med direkt = true (det andra trycket på
// skärmen) är hela priset framme i samma ögonblick, och kortet ligger kvar.
// vidFramme() anropas när hela priset syns: då kommer Behåll och Sälj fram (valknappar.js).
// bonusar = det som gör fisken mer värd, i tur och ordning (pokalbonus.js, utrustningsbonus.js, artbonus.js, platsbonus.js, lycka.js, regnbonus.js, bossbonus.js, summabonus.js). Hoppen går till vad den hade varit värd utan
// dem, och sedan lyfter bonusarna priset resten av vägen. En bonus är { grund, antal, droppe(i), klar() }:
//   grund      priset innan just den här bonusen      antal      hur många steg den lyfter priset i
//   droppe(i)  ett löfte som är klart när steg i slår ner. Det första anropet startar animationen
//   klar()     man har hoppat över resten, tryckt på en knapp eller vill ha mindre rörelse: visa hela bonusen direkt
//   del(i)     (får saknas) hur stor del av bonusen som är framme efter steg i, annars lika stora steg
//   ms(i)      (får saknas) hur länge siffrorna rullar i steg i
// Allt går efter kortets klocka (kortklocka.js), som går fortare när man trycker på skärmen. Bonusarna har en rad om den först i sina filer.
// Är bonusarna två eller fler är den sista i listan den som smälter ihop lapparna till en enda och ger lite till för det (summabonus.js).
function raknaPris(tal, pris, bonusar = [], vidFramme = () => {}) {
  const { anim, vanta } = KORTKLOCKA, utan = bonusar.length ? bonusar[0].grund : pris, steg = prisSteg(utan), sist = steg.length - 1, lugn = reducera.matches;
  let av = false, tickat = 0, stegen = bonusar.reduce((n, b) => n + b.antal, 0);
  const skala = s => { if (!lugn) tal.style.transform = `scale(${s})`; };
  tal.setAttribute('role', 'img'); tal.setAttribute('aria-label', kr(pris));      // skärmläsare får hela priset i stället för hjulen
  // ju högre pris, desto större blir siffran till slut, men aldrig så stor att den når ordet "Värd" eller går utanför rutan,
  // inte ens i studsen när ett hopp landar. Hjulen syns från 13 till 87 % av radens höjd och växer från 48 % (fx.css).
  // Med en bonus står en lapp bredvid ordet, och den når lite längre ner
  rakneverk(tal, pris, pris, 0);
  const ruta = tal.parentElement.getBoundingClientRect(), bredd = tal.getBoundingClientRect().width;
  if (bredd > ruta.width - 12) tal.style.fontSize = parseFloat(getComputedStyle(tal).fontSize) * (ruta.width - 12) / bredd + 'px';      // miljoner på en smal telefon
  const r = tal.getBoundingClientRect(), ord = tal.parentElement.querySelector('small').getBoundingClientRect();
  rakneverk(tal, 0, 0, 0);
  const y = r.top + r.height * .48, ryms = Math.min((ruta.width - 12) / r.width, (y - ord.bottom + ord.height * (stegen ? .1 : .26) - 3) / (r.height * .35), (ruta.bottom - 3 - y) / (r.height * .39));
  const topp = Math.max(1, Math.min(ryms / 1.14, 1 + Math.min(1.3, Math.max(.08, Math.log10(Math.max(1, pris) / 40) * .38)))), studs = Math.max(0, Math.min(.14, ryms / topp - 1));
  const toppUtan = stegen ? 1 + (topp - 1) * .6 : topp;                // siffran sparar lite till bonusarna
  const spela = (ms, fn) => anim(ms, k => { if (!av && tal.isConnected) fn(k); });
  const krymp = k => { const u = Math.max(0, (k - .3) / .7); skala(1 + (topp * (1 + studs * (1 - k) ** 3) - 1) * (1 - u * u * (3 - 2 * u))); };      // hela priset står stort en stund och går sedan tillbaka
  const rulla = (fran, till, ms, s0, s1, mjuk, studsa = 0) => {
    const visa = rakneverk(tal, fran, till, ms, mjuk);
    return spela(ms, k => {
      if (lugn) k = 1;
      visa(k); skala(s0 + (s1 - s0) * k + s1 * studs * studsa * (1 - k) ** 2 * Math.min(1, k * 8));
      const t = performance.now(); if (t - tickat > 45) { tickat = t; LJ.tick(); }
    });
  };
  (async () => {
    if (sist) await vanta(250);                                     // låt fanfaren börja först
    if (stegen && lugn) { for (const b of bonusar) b.klar(); bonusar = []; stegen = 0; steg[sist] = pris; }
    let fran = 0, s0 = 1;
    for (let i = 0; i <= sist && !av; i++) {
      const s1 = 1 + (toppUtan - 1) * (i + 1) / (sist + 1);
      await rulla(fran, steg[i], !sist ? 600 : i === sist ? stegen ? 600 : 800 : Math.max(160, 420 * .75 ** i), s0, s1, i === sist ? 2.4 : 2);
      if (av || !tal.isConnected) return;
      if (sist) landa(i, i === sist && !stegen);
      if (i < sist) await spela(420 * .62 ** i, k => skala(s1 * (1 + studs * (1 - k) ** 3)));
      fran = steg[i]; s0 = s1;
    }
    let nr = 0;
    for (const [j, b] of bonusar.entries()) for (let i = 0; i < b.antal; i++) {      // ett steg i taget: en pokal, en droppe
      if (!av) await b.droppe(i); if (av || !tal.isConnected) return;      // har man redan tryckt på en knapp ska inget börja flyga
      const mal = j < bonusar.length - 1 ? bonusar[j + 1].grund : pris, framme = i === b.antal - 1, klart = framme && mal === pris;
      const till = framme ? mal : Math.round(b.grund + (mal - b.grund) * (b.del ? b.del(i) : (i + 1) / b.antal)), s1 = toppUtan + (topp - toppUtan) * ++nr / stegen;
      await rulla(fran, till, klart ? 560 : b.ms ? b.ms(i) : 170, s0, s1, 2, klart ? 1 : .6);
      if (av || !tal.isConnected) return;
      if (klart && sist) landa(sist, true);
      fran = till; s0 = s1;
    }
    if (av) return;
    KORTKLOCKA.vanlig(); vidFramme();                               // hela priset är framme: det sista går i vanlig fart, så att man hinner läsa det, och knapparna kommer fram
    await spela(750, krymp);
    tal.style.transform = '';
  })().catch(e => { vidFramme(); throw e; });                       // går något fel ska man ändå kunna välja
  function landa(i, klart) {
    LJ.hopp(i, klart);
    if (lugn) return;
    // gnistorna kommer från rutans båda sidor, så att de inte täcker siffran
    const ruta = tal.parentElement.getBoundingClientRect();
    for (const x of [ruta.left, ruta.right]) burst(x, ruta.top + ruta.height / 2, klart ? 4 + sist * 2 : 3 + i, { farger: ['#f7c948', '#fff1a8', '#e5a910', '#ffffff'], form: klart ? 'stjarna' : 'gnista', fart: klart ? 7 + sist : 5 + i, g: .06, st: klart ? 8 : 6, liv: klart ? 70 : 35 });
    if (klart && sist >= 3) skaka(1);
  }
  return async direkt => {
    const nu = +tal.dataset.varde, s0 = +(tal.style.transform.match(/[\d.]+/) || [1])[0]; av = true; KORTKLOCKA.vanlig();
    if (direkt) { rakneverk(tal, pris, pris, 0); vidFramme(true); }
    for (const b of bonusar) b.klar();
    if (direkt) {
      if (sist) landa(sist, true);
      await anim(90, k => skala(s0 + (topp * (1 + studs) - s0) * k)); await anim(750, krymp);
      tal.style.transform = ''; return;
    }
    if (nu < pris) {
      const visa = rakneverk(tal, nu, pris, 320);
      await anim(lugn ? 1 : 320, k => { visa(k); skala(s0 + (topp - s0) * k); });
      if (sist) landa(sist, true);
      await anim(600, k => skala(topp * (1 + studs * (1 - k) ** 3)));
    }
    rakneverk(tal, pris, pris, 0);
  };
}

// Räknar upp vikten bredvid priset: rakt från noll till hela vikten, utan hopp. Tyst, för priset tickar samtidigt. Den är alltid klar
// senast när priset är det. Funktionen som kommer tillbaka rusar till hela vikten när man trycker på en knapp, eller visar den direkt (direkt = true).
function raknaVikt(tal, kg, ms) {
  const { anim } = KORTKLOCKA, text = vikt(kg), hela = +text.replace(/\D/g, ''), lugn = reducera.matches;
  let av = false;
  tal.setAttribute('role', 'img'); tal.setAttribute('aria-label', text);
  const visa = rakneverk(tal, 0, hela, ms, 2.4, text);
  anim(lugn ? 1 : ms, k => { if (!av) visa(lugn ? 1 : k); });
  return async direkt => {
    const nu = +tal.dataset.varde; av = true;
    if (nu < hela && !direkt) await anim(lugn ? 1 : 320, rakneverk(tal, nu, hela, 320, 2, text));
    rakneverk(tal, hela, hela, 0, 2, text);
  };
}

// ---- ikoner runt kortet ----
const IKON = {
  stjarna: c => `<svg viewBox="0 0 40 40"><path d="M20 2l5 12 13 1-10 8 3 13-11-7-11 7 3-13L2 15l13-1z" fill="${c}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>`,
  mynt: () => '<svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="17" fill="#b9851a"/><circle cx="20" cy="19" r="17" fill="#f7c948"/><circle cx="20" cy="19" r="12" fill="none" stroke="#e5a910" stroke-width="3"/><text x="20" y="25" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="16" fill="#8a5d00">kr</text></svg>',
  krona: () => '<svg viewBox="0 0 44 32"><path d="M3 28L1 6l11 10L22 1l10 15L43 6l-2 22z" fill="#f7c948" stroke="#b9851a" stroke-width="2" stroke-linejoin="round"/><circle cx="22" cy="18" r="3.5" fill="#c9302c"/><circle cx="11" cy="22" r="2.5" fill="#1f5f99"/><circle cx="33" cy="22" r="2.5" fill="#2a8f48"/></svg>',
  diamant: () => '<svg viewBox="0 0 40 36"><path d="M8 2h24l7 10-19 22L1 12z" fill="#bff3ff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M1 12h38M14 2l-3 10 9 22 9-22-3-10" fill="none" stroke="#6fc8e8" stroke-width="1.6"/></svg>',
  flinga: () => '<svg viewBox="0 0 40 40" fill="none" stroke="#e6f6ff" stroke-width="3.2" stroke-linecap="round"><path d="M20 3v34M5 11l30 18M5 29l30-18M15 6l5 5 5-5M15 34l5-5 5 5"/></svg>',
  mane: () => '<svg viewBox="0 0 40 40"><path d="M26 4a16 16 0 1 0 10 26A13 13 0 0 1 26 4z" fill="#fff6cf"/></svg>',
  egen: svg => svg,                                       // en annan världs egna (ikoner i varianter.js)
  blixt: () => '<svg viewBox="0 0 30 44"><path d="M18 1L3 25h10L8 43l19-27H16l6-15z" fill="#fff59d" stroke="#e5a910" stroke-width="2" stroke-linejoin="round"/></svg>',
  hjarta: c => `<svg viewBox="0 0 40 36"><path d="M20 34S2 22 2 11a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 11-18 23-18 23z" fill="${c}" stroke="#fff" stroke-width="2"/></svg>`,
};
function ikoner(n, f, kort, falt) {
  const nivaFarg = ['#fff', '#8fe0a8', '#8cc4ef', '#c9a0ff', '#ffb347', '#f7c948', '#ff6ec7'][n];
  const typer = [['stjarna', nivaFarg]], egna = ['storlek', 'look', 'orig'].map(g => [g, HAR[g][f[g]].stil]).filter(x => x[1]);
  if (egna.length) { f = { ...f }; for (const [g, stil] of egna) { typer.push(...(stil.ikoner || [])); f[g] = ''; } }
  if (n >= 4 || f.look === 'guldig') typer.push(['mynt']);
  if (f.orig === 'kunglig') typer.push(['krona'], ['krona']);
  if (f.orig === 'gudomlig' || f.look === 'norrsken' || f.storlek === 'galaktisk') typer.push(['stjarna', '#fff6cf'], ['stjarna', '#a8ffe0']);
  if (f.look === 'diamant' || f.look === 'kristall') typer.push(['diamant'], ['diamant']);
  if (f.orig === 'frusen') typer.push(['flinga'], ['flinga']);
  if (f.orig === 'manfisk') typer.push(['mane'], ['stjarna', '#fff6cf']);
  if (f.orig === 'stormfodd') typer.push(['blixt'], ['blixt']);
  if (f.look === 'regnbage' || n === 6) REGN.forEach(c => typer.push(['stjarna', c]));
  if (f.orig === 'mytisk') typer.push(['stjarna', '#ff8cf0'], ['hjarta', '#ff8cf0']);
  const antal = [0, 0, 4, 6, 8, 10, 14][n];
  const r = kort.getBoundingClientRect(), hojd = Math.min(r.height + (+kort.dataset.vaxer || 0), innerHeight);      // kortet blir högre när knapparna kommer (valknappar.js)
  const cx0 = r.left + r.width / 2, cy0 = r.top + hojd / 2;
  let h = '';
  for (let i = 0; i < antal; i++) {
    const [t, c] = typer[i % typer.length];
    const a = (i / antal) * Math.PI * 2 + slump(-0.2, 0.2);
    const rx = r.width / 2 + slump(10, 70), ry = hojd / 2 + slump(0, 50);
    const st = slump(30, 54) * (n >= 5 ? 1.15 : 1);
    const x = Math.max(4, Math.min(innerWidth - st - 4, cx0 + Math.cos(a) * rx - st / 2));
    const y = Math.max(4, Math.min(innerHeight - st - 4, cy0 + Math.sin(a) * ry - st / 2));
    h += `<div class="ikon" style="left:${x}px;top:${y}px;--st:${st}px;--t:${slump(2.4, 4)}s;animation-delay:${i * 60}ms,${-slump(0, 3)}s">${IKON[t](c)}</div>`;
  }
  falt.innerHTML = h;
}

// ---- inkomst-animationer per nivå ----
function inkomst(n, kort, el, f) {
  const fv = kort.querySelector('.fv');
  const kl = (k, o) => kort.animate(k, o).finished.catch(() => {});
  if (reducera.matches) return Promise.resolve();
  if (n === 0) {
    kort.animate([{ transform: 'scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 250, easing: 'ease-out' });
    return fv.animate([{ transform: 'translateY(140px) scale(.4) rotate(25deg)', opacity: 0 }, { transform: 'translateY(-50px) scale(1.05) rotate(-12deg)', opacity: 1, offset: 0.6 }, { transform: 'translateY(8px) rotate(3deg)', offset: 0.85 }, { transform: 'none' }], { duration: 750, easing: 'ease-out' }).finished.then(() => {
      const [x, y] = centrum(fv); burst(x, y + 40, 18, { farger: ['#cfe8ff', '#ffffff', '#8cc4ef'], form: 'droppe', fart: 6, upp: 4, st: 7, liv: 45 }); LJ.plask();
    });
  }
  if (n === 1) return kl([{ transform: 'rotate(-220deg) scale(.1)', opacity: 0 }, { transform: 'rotate(12deg) scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.3,1)' });
  if (n === 2) {
    const ring = document.createElement('div'); ring.className = 'ljusring'; ring.style.setProperty('--rc', '#8cc4ef'); el.appendChild(ring); setTimeout(() => ring.remove(), 1000);
    glid(300, 1200, 0, 0.4, 'sine', 0.06);
    return kl([{ transform: 'scale(2.4)', filter: 'blur(14px)', opacity: 0 }, { transform: 'scale(.96)', filter: 'blur(0)', opacity: 1, offset: 0.75 }, { transform: 'none', filter: 'blur(0)' }], { duration: 600, easing: 'ease-out' });
  }
  if (n === 3) {
    fv.classList.add('skuggfas');
    kort.animate([{ transform: 'translateY(80px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 400, easing: 'ease-out' });
    ton(180, 0.3, 0.5, 'triangle', 0.08);
    fv.animate([{ transform: 'none' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 160, iterations: 5, delay: 350 });
    return vanta(1150).then(() => { fv.classList.remove('skuggfas'); blixt(0.9, 450); const ring = document.createElement('div'); ring.className = 'ljusring'; ring.style.setProperty('--rc', '#c9a0ff'); el.appendChild(ring); setTimeout(() => ring.remove(), 1000); });
  }
  if (n === 4) {
    glid(200, 1400, 0, 0.9, 'triangle', 0.05);
    return kl([{ transform: 'rotateY(-720deg) scale(.3)', opacity: 0 }, { transform: 'rotateY(-180deg) scale(.95)', opacity: 1, offset: 0.65 }, { transform: 'rotateY(10deg) scale(1.04)', offset: 0.9 }, { transform: 'none' }], { duration: 1250, easing: 'cubic-bezier(.3,.6,.3,1)' });
  }
  if (n === 5) {
    glid(1600, 300, 0, 0.6, 'sine', 0.06);
    return kl([{ transform: 'translateY(-120vh) scale(.9)' }, { transform: 'translateY(0) scaleY(.88) scaleX(1.06)', offset: 0.62 }, { transform: 'translateY(-22px) scale(1.02)', offset: 0.8 }, { transform: 'none' }], { duration: 1050, easing: 'cubic-bezier(.55,0,.6,1)' })
      .then(() => {});
  }
  // 6: jackpott-explosion
  glid(100, 1800, 0, 0.7, 'sawtooth', 0.04);
  const p = kl([{ transform: 'scale(0) rotate(-40deg)', opacity: 0 }, { transform: 'scale(1.32) rotate(9deg)', opacity: 1, offset: 0.45 }, { transform: 'scale(.9) rotate(-5deg)', offset: 0.7 }, { transform: 'scale(1.05) rotate(2deg)', offset: 0.85 }, { transform: 'none' }], { duration: 1100, easing: 'ease-out' });
  setTimeout(() => blixt(0.8, 300), 450); setTimeout(() => blixt(0.5, 300), 750);
  return p.then(() => fv.animate([{ transform: 'none' }, { transform: 'rotate(-6deg) scale(1.08)' }, { transform: 'rotate(6deg) scale(1.08)' }, { transform: 'none' }], { duration: 500, iterations: 2 }));
}

// En sagofisk poppar inte fram: fisken som hänger i luften i 3D-vyn (Boss.nu.ruta) flyger in på sin plats i kortet, som växer fram runt den
function sagaInkomst(kort, el, farger) {
  const b = window.Boss && window.Boss.nu, klon = b && b.klon, fran = b && b.ruta, img = kort.querySelector('.fv-fish img'), skugga = kort.querySelector('.fv-skugga');
  if (reducera.matches || !klon || !fran || !klon.complete) return kort.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' }).finished.catch(() => {});
  const m = img.getBoundingClientRect(), x = m.left + m.width / 2, y = m.top + m.height / 2, T = 1000;
  klon.className = 'saga-klon'; klon.alt = ''; Object.assign(klon.style, { left: m.left + 'px', top: m.top + 'px', width: m.width + 'px' });
  el.appendChild(klon); img.style.opacity = skugga.style.opacity = 0;
  kort.animate([{ opacity: 0, transform: 'translateY(40px) scale(.9)' }, { opacity: 0, transform: 'translateY(40px) scale(.9)', offset: .22 }, { opacity: 1, transform: 'none' }], { duration: T, easing: 'cubic-bezier(.2,.7,.3,1)' });
  glid(220, 900, 0, T / 1000, 'sine', 0.05);
  const dag = window.DYGN ? window.DYGN.ton.reduce((a, b) => a + b, 0) / 3 * .75 + .25 : 1, ljus = k => `brightness(${k}) drop-shadow(0 6px 10px rgba(10,6,50,.55))`;      // lika mörk som i 3D-vyn först
  return klon.animate([
    { transform: `translate(${fran.x - x}px,${fran.y - y}px) rotate(${fran.v}rad) scale(${fran.b / m.width})`, filter: ljus(.88 * dag), easing: 'cubic-bezier(.45,0,.55,1)' },
    { transform: `translate(${(fran.x - x) * .3}px,${(fran.y - y) * .3 - 26}px) rotate(-5deg) scale(1.16)`, filter: ljus(1.08), offset: .62, easing: 'cubic-bezier(.4,0,.7,1)' },
    { transform: 'none', filter: ljus(1) }], { duration: T }).finished.catch(() => {}).then(() => {
    img.style.opacity = skugga.style.opacity = ''; klon.remove(); LJ.landar();
    const ring = document.createElement('div'), h = el.getBoundingClientRect(); ring.className = 'ljusring'; ring.style.setProperty('--rc', farger[1]); ring.style.left = x - h.left + 'px'; ring.style.top = y - h.top + 'px'; el.appendChild(ring); setTimeout(() => ring.remove(), 1000);
    kort.querySelector('.fv').animate([{ transform: 'none' }, { transform: 'scale(1.05)', offset: .3 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
  });
}
// firandet i fiskens egna färger. Mynten sköter varde.js
function firaSaga(fvEl, farger) {
  const [x, y] = centrum(fvEl), alla = [...farger, '#ffffff'];
  LJ.niva(6); skaka(1);
  burst(x, y, 110, { farger: alla, fart: 17, upp: 5, liv: 130 });
  burst(x, y, 40, { farger: alla, form: 'stjarna', fart: 12, g: 0.02, st: 11, liv: 120 });
  for (let k = 0; k < 5; k++) setTimeout(() => { burst(slump(innerWidth * .12, innerWidth * .88), slump(innerHeight * .08, innerHeight * .34), 54, { farger: [farger[k % farger.length], '#fff'], form: 'gnista', fart: 9, g: 0.08, st: 5, liv: 70, drag: 0.96 }); LJ.fyrverkeri(); }, 600 + k * 430);
}

function firaNiva(n, fvEl) {
  const [x, y] = centrum(fvEl);
  LJ.niva(n);
  const c = NIVAER[n].c;
  if (n === 0) { burst(x, y, 14, { farger: ['#cfe8ff', '#ffffff', '#8cc4ef'], form: 'droppe', fart: 6, upp: 3, st: 6, liv: 40 }); return; }
  if (n === 1) { burst(x, y, 30, { farger: ['#2a8f48', '#8fe0a8', '#ffffff'], fart: 8, upp: 2 }); return; }
  if (n === 2) { burst(x, y, 50, { farger: ['#1f5f99', '#8cc4ef', '#ffffff'], fart: 10, upp: 2 }); burst(x, y, 16, { farger: ['#fff'], form: 'stjarna', fart: 6, g: 0.04, st: 7 }); skaka(1); return; }
  if (n === 3) { blixt(0.5); skaka(1); burst(x, y, 80, { farger: ['#7a3fb0', '#c9a0ff', '#ffffff', '#f2b630'], fart: 12, upp: 3, liv: 90 }); burst(x, y, 24, { farger: ['#e8d4ff'], form: 'stjarna', fart: 8, g: 0.04, st: 8 }); return; }
  if (n === 4) {
    skaka(2); burst(x, y, 130, { farger: ['#d0611b', '#ffb347', '#ffe14d', '#ffffff'], fart: 15, upp: 4, liv: 110 });
    burst(x, y, 30, { farger: ['#fff3c4'], form: 'stjarna', fart: 10, g: 0.03, st: 10, liv: 90 });
    burst(x, y, 20, { form: 'mynt', fart: 11, upp: 6, st: 9, liv: 100 });
    return;
  }
  // 5 och 6: stort firande
  skaka(3);
  const farger = n === 6 ? REGN : ['#f7c948', '#fff1a8', '#e5a910', '#ffffff'];
  burst(x, y, 180, { farger, fart: 18, upp: 5, liv: 140 });
  burst(x, y, 50, { farger: ['#fffbe0'], form: 'stjarna', fart: 12, g: 0.02, st: 12, liv: 120 });
  // myntregn
  let i = 0;
  const iv = setInterval(() => { burst(slump(0, innerWidth), -20, 3, { form: 'mynt', fart: 2, vinkel: Math.PI / 2, spridning: 1, g: 0.25, st: 10, liv: 160, drag: 0.995 }); LJ.mynt(i); if (++i > (n === 6 ? 45 : 25)) clearInterval(iv); }, 90);
  // fyrverkerier
  const antal = n === 6 ? 7 : 3;
  for (let k = 0; k < antal; k++) setTimeout(() => {
    const fx = slump(innerWidth * 0.15, innerWidth * 0.85), fy = slump(innerHeight * 0.12, innerHeight * 0.45);
    burst(fx, fy, 60, { farger: n === 6 ? [REGN[k % REGN.length], '#fff'] : farger, form: 'gnista', fart: 9, g: 0.08, st: 5, liv: 70, drag: 0.96 });
    LJ.fyrverkeri();
    if (n === 6) blixt(0.25, 200);
  }, 500 + k * (n === 6 ? 420 : 550));
}


// Används BARA till "Akvariet är fullt" och "Du köpte …". Utöver dem och områdesnamnet (omraden.js) vill Melvin inte ha några textpopups (2026-12-21).
function toast(t, ms = 2600) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; d.style.animationDuration = ms + 'ms'; document.body.appendChild(d); setTimeout(() => d.remove(), ms + 100); return d; }

// ================= SÄLJA =================
function saljEffekt(fran, belopp) { betala(belopp)(fran); }
// Pengarna sparas direkt. Funktionen som kommer tillbaka visar det: mynten flyger från knappen och pengabrickan räknar upp.
function betala(belopp) {
  // håll kvar det visade värdet tills mynten når fram (annars hoppar siffran upp, ner och upp igen)
  if (pengarVisat === null) pengarVisat = S.pengar;
  pengarRaknar = true; const vant = ++pengarAnim;
  S.pengar += belopp; spara();
  return fran => flygMynt(fran, belopp, vant);
}
function flygMynt(fran, belopp, vant) {
  const [x, y] = centrum(fran), mal = $('#pengar');
  LJ.kaching(belopp);
  const [mx, my] = centrum(mal);
  const antal = Math.min(16, 4 + Math.round(Math.log10(belopp + 1) * 3));
  // mynten flyger raka vägen till pengabrickan (lite utspridda i början, samlas vid målet)
  for (let i = 0; i < antal; i++) {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:0;top:0;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff1a8,#f7c948 45%,#b9851a);z-index:65;pointer-events:none;box-shadow:0 2px 0 #8a5d00';
    document.body.appendChild(d);
    const sx = x + slump(-40, 40), sy = y + slump(-20, 20);
    const vx = sx + (mx - sx) * .35 + slump(-25, 25), vy = sy + (my - sy) * .35 + slump(-25, 25);
    d.animate([{ transform: `translate(${sx - 13}px,${sy - 13}px) scale(.6)`, offset: 0 }, { transform: `translate(${vx - 13}px,${vy - 13}px) scale(1.1)`, offset: .3 }, { transform: `translate(${mx - 13}px,${my - 13}px) scale(.5)`, offset: 1 }],
      { duration: 600 + i * 45, delay: i * 25, easing: 'cubic-bezier(.45,0,.75,1)', fill: 'backwards' }).finished.then(() => { d.remove(); LJ.mynt(i); });
  }
  // räknaren börjar när första myntet når fram och slutar ungefär när det sista gör det
  setTimeout(() => { if (vant === pengarAnim) raknaPengar(Math.max(500, antal * 70), belopp); }, 560);
}

// Tvärtom: mynten flyger ur pengabrickan till x, y och siffran räknar ner. Pengarna är redan dragna och sparade (guldhajen, haj.js)
function tappaEffekt(x, y, belopp) {
  const [sx, sy] = centrum($('#pengar')), antal = Math.min(16, 4 + Math.round(Math.log10(belopp + 1) * 3));
  for (let i = 0; i < antal; i++) {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:0;top:0;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff1a8,#f7c948 45%,#b9851a);z-index:65;pointer-events:none;box-shadow:0 2px 0 #8a5d00';
    document.body.appendChild(d);
    const tx = x + slump(-30, 30), ty = y + slump(-14, 14), vx = sx + (tx - sx) * .35 + slump(-30, 30), vy = sy + (ty - sy) * .35 + slump(-30, 30);
    d.animate([{ transform: `translate(${sx - 13}px,${sy - 13}px) scale(.5)`, offset: 0 }, { transform: `translate(${vx - 13}px,${vy - 13}px) scale(1.1)`, offset: .35 }, { transform: `translate(${tx - 13}px,${ty - 13}px) scale(.7)`, offset: 1 }],
      { duration: 420 + i * 25, delay: i * 22, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'backwards' }).finished.then(() => { d.remove(); LJ.mynt(i); });
  }
  const fran = pengarVisat === null ? S.pengar + belopp : pengarVisat, id = ++pengarAnim, tal = $('#pengarTal'); pengarRaknar = true;
  $('#pengar').style.transform = $('#pengar').style.transition = '';   // om den var mitt i en uppräkning
  anim(700, k => {
    if (id !== pengarAnim) return;
    pengarVisat = k < 1 ? fran + (S.pengar - fran) * (1 - Math.pow(1 - k, 2)) : S.pengar;
    tal.textContent = Math.round(pengarVisat).toLocaleString(SPRAK.lokal);
  }).then(() => { if (id === pengarAnim) pengarRaknar = false; });
}

// Pengabrickan: visat värde räknas mjukt mot S.pengar och växer en stund medan det räknar.
let pengarVisat = null, pengarAnim = 0, pengarRaknar = false;
function raknaPengar(tid, belopp) {
  const p = $('#pengar'), tal = $('#pengarTal');
  if (pengarVisat === null) pengarVisat = S.pengar - belopp;
  const fran = pengarVisat, id = ++pengarAnim;
  const topp = 1 + Math.min(.55, .12 + Math.log10(Math.max(1, belopp)) * .08);
  p.style.transition = 'none'; pengarRaknar = true;
  anim(tid, k => {
    if (id !== pengarAnim) return;   // en nyare uppräkning har tagit över
    const mal = S.pengar;
    pengarVisat = Math.max(fran, fran + (mal - fran) * (1 - Math.pow(1 - k, 2)));
    if (k >= 1) pengarVisat = mal;
    tal.textContent = Math.round(pengarVisat).toLocaleString(SPRAK.lokal);
    p.style.transform = `scale(${1 + (topp - 1) * Math.pow(Math.sin(Math.PI * Math.min(1, k * 1.15)), .5)})`;
  }).then(() => { if (id === pengarAnim) { p.style.transform = ''; p.style.transition = ''; pengarRaknar = false; } });
}

// ================= RITA VYER =================
// sidans namn överst får mindre text när pengarna tar så mycket plats att det inte ryms bredvid dem
let rubrikFor = '';
function passaRubrik() {
  const h = $('#sidan'), nyckel = [h.textContent, kr(S.pengar).length, innerWidth].join(); if (nyckel === rubrikFor) return; rubrikFor = nyckel;
  requestAnimationFrame(() => {
    h.style.fontSize = ''; const b = h.scrollWidth, plats = h.clientWidth, px = plats && b > plats ? Math.floor(parseFloat(getComputedStyle(h).fontSize) * plats / b) : 99;
    if (px < 99) h.style.fontSize = Math.max(16, px) + 'px';
    $('#app').classList.toggle('trang-topp', px < 16);      // mindre än så går inte att läsa: då står namnet i kortet under i stället (.sidnamn)
  });
}
addEventListener('resize', passaRubrik);
function ritaPengar() {
  passaRubrik();
  // under en uppräkning sköter raknaPengar() siffran, annars visas värdet direkt (t.ex. efter köp)
  if (pengarRaknar && pengarVisat < S.pengar) return;
  if (pengarRaknar) { pengarAnim++; pengarRaknar = false; const p = $('#pengar'); p.style.transform = ''; p.style.transition = ''; }
  pengarVisat = S.pengar; $('#pengarTal').textContent = Math.round(S.pengar).toLocaleString(SPRAK.lokal);
}
// kortets tema: bakgrund efter fiskens ursprung och kant efter hur sällsynt den är (fiskkort.css)
const MORKA = ['djuphavs', 'spoklik', 'manfisk', 'stormfodd', 'mytisk', 'kunglig'];
// de allra finaste korten har ett sken som pulserar: det ligger i en ram bakom kortet (fiskkort.css). kort = kortets html
const kortRam = (f, kort) => niva(f) < 5 || SP[f.sp].saga ? kort : `<div class="post-ram n${niva(f)}">${niva(f) > 5 ? '<i></i>' : ''}${kort}</div>`;
// kortets material efter fiskens ursprung (kortyta.css), och ljus = mörkt material med ljus text
const kortTema = f => SP[f.sp].saga ? 'saga' : klassAv(UR, f.orig), kortKlass = f => { const egen = (UR[f.orig] || {}).stil; return `tema-${kortTema(f)}${SP[f.sp].saga || (egen ? egen.mork : MORKA.includes(f.orig)) ? ' ljus' : ''}`; };
const postKlass = f => `${kortKlass(f)} n${SP[f.sp].saga ? 6 : niva(f)}`;
// Flikar som inte syns ritas inte förrän man öppnar dem (annars byggs hundratals kort om efter varje fångst)
const syns = v => $('#vy-' + v).classList.contains('aktiv');
let hinkGammal = true, indexGammalt = true, angra = null;      // angra = det som såldes nyss med Sälj alla
function ritaHink() {
  const n = S.hink.length, tot = S.hink.reduce((a, f) => a + f.pris, 0);
  $('#hinkAntal').textContent = n || '';
  hinkGammal = !syns('hinken'); if (hinkGammal) return;
  $('#hinkInfo').innerHTML = n ? n === 1 ? TXT`${n} fisk ${'<i>·</i>'} ${kr(tot)}` : TXT`${n} fiskar ${'<i>·</i>'} ${kr(tot)}` : TXT('Inga fiskar än');
  const b = $('#saljAlla'); b.disabled = !n && !angra;
  b.classList.toggle('monster-guld', !!n && !angra); b.classList.toggle('guld', !angra); b.classList.toggle('angra', !!angra);
  b.firstElementChild.textContent = angra ? TXT('Ångra') : TXT('Sälj alla');
  if (window.Byte) window.Byte.ritaKnapp();
  const lista = [...S.hink].sort((a, b) => b.pris - a.pris);
  const el = $('#hinkLista');
  if (!n) { el.innerHTML = `<div class="tom"><b>${TXT('Hinken är tom')}</b>${TXT('Här hamnar fiskarna du behåller.')}<br>${TXT('Åk ut med båten och tryck\u00a0på\u00a0Kasta.')}<button class="knapp gron" data-ut><span>${TXT('Ut och fiska')}</span></button></div>`; return; }
  // kort som redan finns återanvänds; bara nya fiskar byggs och bara borttagna tas bort
  const finns = new Map([...el.children].filter(x => x.dataset.uid && !x.classList.contains('ut')).map(x => [x.dataset.uid, x]));
  const korten = lista.map(f => { const u = String(f.uid), x = finns.get(u); finns.delete(u); return x || hinkKort(f); }), kvar = new Set(korten);
  for (const x of [...el.children]) if (!kvar.has(x)) x.remove();
  korten.forEach((x, i) => { if (el.children[i] !== x) el.insertBefore(x, el.children[i] || null); });
  const fullt = !!window.Akvarium && window.Akvarium.fullt();      // då går knappen inte att trycka på, och det står varför
  if (el.dataset.fullt !== String(fullt)) { el.dataset.fullt = fullt; nyaKort.clear(); for (const k of el.querySelectorAll('[data-akv]')) akvKnapp(k, fullt); } else for (const x of nyaKort) akvKnapp(x.querySelector('[data-akv]'), fullt);
  nyaKort.clear();
}
const nyaKort = new Set(), akvKnapp = (b, fullt) => { if (b.disabled !== fullt) { b.disabled = fullt; b.firstElementChild.textContent = fullt ? TXT('Fullt') : TXT('Till akvariet'); } };
function hinkKort(f) {
  const mall = document.createElement('template');
  mall.innerHTML = kortRam(f, `<div class="post ${postKlass(f)}">
      ${fiskbild(f, { mini: true })}
      <div class="post-text">
        <div class="rad">${namnrad(f)}<strong>${kr(f.pris)}</strong></div>
        <div class="chips">${chips(f)}<span class="kg">${vikt(f.kg)}</span></div>
      </div>
      <div class="post-knappar">
        <button class="knapp turkos liten" data-akv="${f.uid}"><span>${TXT('Till akvariet')}</span></button>
        <button class="knapp guld liten monster-guld" data-salj="${f.uid}"><span>${TXT('Sälj')}</span></button>
      </div>
    </div>`);
  const el = mall.content.firstChild; el.dataset.uid = f.uid; nyaKort.add(el); return el;
}
// Långa ord i fiskarnas namn får mindre text i stället för att delas eller sticka ut ur kortet. Varje namn vet hur brett dess längsta ord är (--ord, i em),
// och listan hur mycket plats namnen har (--bredd). Storleken räknas ut i fiskkort.css, så att inget behöver mätas för varje kort
const matare = document.createElement('canvas').getContext('2d'), ordBredd = new Map();
function langstaOrd(namn) {
  let b = ordBredd.get(namn); if (b) return b;
  matare.font = "900 100px Nunito, system-ui, sans-serif"; b = (Math.max(...namn.split(/\s+/).map(o => matare.measureText(o).width)) / 100 * 1.01).toFixed(3); ordBredd.set(namn, b); return b;
}
const namnrad = f => `<h3 style="--ord:${langstaOrd(fiskNamn(f))}">${esc(fiskNamn(f))}</h3>`;
function matNamnen(lista, ruta) {      // ruta = det i kortet som är så brett som namnet får bli
  const mat = () => { const x = lista.querySelector(ruta), b = x && x.clientWidth - parseFloat(getComputedStyle(x).paddingLeft) - parseFloat(getComputedStyle(x).paddingRight); if (b > 0) lista.style.setProperty('--bredd', b + 'px'); };
  if (window.ResizeObserver) new ResizeObserver(mat).observe(lista);
}
matNamnen($('#hinkLista'), '.post-text');
// typsnittet kan komma efter de första korten
if (document.fonts && document.fonts.load) document.fonts.load('900 20px Nunito').then(() => { ordBredd.clear(); document.querySelectorAll('.hink-lista h3').forEach(h => h.style.setProperty('--ord', langstaOrd(h.textContent))); }).catch(() => {});
// ---------- indexet: visar bara världen man är i. De andra världarnas index ser man när man åker dit ----------
// var långa namn får delas i indexets smala rutor. Webbläsarens egen avstavning kan inte alla fiskar (Moçambique-tilapia)
const LEDER = /fröken|fjärils|kejsar|tryckar|kirurg|papegoj|clown|läpp|fish|pansar|havs|dvärg|gädd|fisk|ciklid|abborre|tilapia|tetra|makrill|snapper|braxen|killi|citharin|barb(?!\p{L})|mal(?!\p{L})|haj(?!\p{L})/gu;
const mjuk = t => t.replace(/\p{L}{13,}/gu, o => o.slice(0, 4) + o.slice(4).replace(LEDER, '\u00ad$&'));
let idxFlik = 'fiskar';      // eller 'trofeer' (samlingar.js)
// t.ex. "Kunglig guldig gädda" (Normal/Vanlig hoppas över)
function fullNamn(id, v) {
  const ord = v ? [v.storlek !== 'normal' && ST[v.storlek]?.n, v.look !== 'vanlig' && UT[v.look]?.n, v.orig !== 'vanlig' && URSPRUNG.find(x => x.id === v.orig)?.n].filter(Boolean) : [];
  const t = [...ord, SP[id].namn].map((w, i) => i ? SPRAK.gemen(w) : w).join(' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const fiskPoster = () => [...Object.entries(S.idx), ...Object.entries(S.saga || {}).filter(([id]) => SP[id])];
// statistiken har ett eget blad (knappen Statistik i indexet), så att fiskarna kommer först
function visaStatistik() {
  const poster = fiskPoster(); if (!poster.length) return;
  let tot = 0, tung = null, dyr = null, mest = null;
  for (const [id, e] of poster) {
    tot += e.antal;
    if (!tung || e.tyngst > tung[1].tyngst) tung = [id, e];
    if (!dyr || e.bast > dyr[1].bast) dyr = [id, e];
    if (!mest || e.antal > mest[1].antal) mest = [id, e];
  }
  const kPerArt = {};
  for (const k of ordKombos()) { const id = k.slice(0, k.indexOf('|')); kPerArt[id] = (kPerArt[id] || 0) + 1; }
  const guld = Object.values(kPerArt).filter(n => n >= KOMBO_ART).length;
  const bildAv = (id, v) => fiskbild({ storlek: 'normal', look: 'vanlig', orig: 'vanlig', ...v, sp: id }, { mini: true });
  const storsta = [...poster].sort((a, b) => b[1].tyngst - a[1].tyngst).slice(0, 5);      // de fem tyngsta, en per art
  const ruta = (titel, varde, under = '', bild = '') => `<div>${bild}<small>${titel}</small><b>${varde}</b>${under ? `<span>${esc(under)}</span>` : ''}</div>`;
  const sett = { storlek: new Set(), look: new Set(), orig: new Set() };
  for (const e of Object.values(S.idx)) for (const typ in sett) Object.keys(e[typ]).forEach(k => sett[typ].add(k));
  const vc = (x, har) => har ? chip(x) : `<span class="chip av">${x.chans ? '???' : x.n}</span>`;   // bonusvarianterna är hemliga tills man fångat en
  const varianter = (lista, typ) => lista.filter(x => x.r).map(x => vc(x, sett[typ].has(x.id))).join('');
  const el = document.createElement('div');
  el.className = 'skym';
  el.innerHTML = `<div class="blad stat-blad" role="dialog" aria-label="${TXT('Statistik')}">${STANG}
    <h3>${TXT('Statistik')}</h3>
    <div class="idx-stat">${ruta(TXT('Största fisken'), vikt(tung[1].tyngst), fullNamn(tung[0], tung[1].tyngstF), bildAv(tung[0], tung[1].tyngstF))
    + ruta(TXT('Mest värdefulla'), kr(dyr[1].bast), fullNamn(dyr[0], dyr[1].bastF), bildAv(dyr[0], dyr[1].bastF))
    + ruta(TXT('Fångade fiskar'), tot.toLocaleString(SPRAK.lokal), S.totKg ? TXT`Totalt ${vikt(S.totKg)}` : '')
    + ruta(TXT('Mest fångad'), esc(SP[mest[0]].namn), TXT`${mest[1].antal.toLocaleString(SPRAK.lokal)} st`, bildAv(mest[0]))
    + ruta(TXT('Guldiga arter'), TXT`${guld} av ${ARTER.length}`, TXT('Alla kombinationer'))
    + ruta(TXT('Kombinationer'), ordKombos().length.toLocaleString(SPRAK.lokal), TXT`av ${KOMBO_ALLA.toLocaleString(SPRAK.lokal)}`)}</div>
    ${storsta.length > 1 ? `<h4>${TXT('Dina största')}</h4><ol class="storsta">${storsta.map(([id, e]) => `<li>${bildAv(id, e.tyngstF)}<p>${esc(SP[id].namn)}<small>${vikt(e.tyngst)}</small></p></li>`).join('')}</ol>` : ''}
    <h4>${TXT('Varianter du har hittat')}</h4>
    <div class="chips">${varianter(STORLEK, 'storlek')}${varianter(UTSEENDE, 'look')}${varianter(URSPRUNG, 'orig')}</div>
  </div>`;
  el.addEventListener('click', ev => { if (ev.target === el || ev.target.closest('.stang')) el.remove(); });
  $('#lager').appendChild(el);
}
// byter bara innehållet om det är något nytt, så att bilderna inte laddas om i onödan
const ritat = new WeakMap(), fyll = (el, html) => { if (ritat.get(el) !== html) { ritat.set(el, html); el.innerHTML = html; } };
function ritaTrofeer() { fyll($('#idxToppTrofeer'), window.Samlingar.topp()); fyll($('#idxTrofeer'), window.Samlingar.lista()); }
function ritaIndex() {
  indexGammalt = !syns('index'); if (indexGammalt) return;
  ritaTrofeer();
  const totalt = ARTER.length, antal = Object.keys(S.idx).length;
  if (VARLD.LISTA.some(v => v.id !== VARLD.id && S.varldar && S.varldar[v.id])) { $('#idxNamn').textContent = VARLD.nu.namn; $('#idxNamn').classList.remove('sidnamn'); }      // den som har varit i fler världar ser vilken indexet hör till
  $('#idxTal').textContent = TXT`${antal} av ${totalt} arter`;
  $('#idxPct').textContent = Math.min(antal < totalt ? 99 : 100, Math.round(antal / totalt * 100)) + (SPRAK.en ? '%' : ' %');      // 100 % först när alla är fångade: 199 av 200 blir annars också 100
  $('#idxBar').style.width = antal / totalt * 100 + '%';
  $('#idxStatistik').hidden = !fiskPoster().length;      // inget att visa innan man har fångat något
  const kPerArt = {};
  for (const k of ordKombos()) { const id = k.slice(0, k.indexOf('|')); kPerArt[id] = (kPerArt[id] || 0) + 1; }
  fyll($('#idxGrid'), ARTER.map(a => {
    const e = S.idx[a.id], h = hittade(e), guldig = e && kPerArt[a.id] >= KOMBO_ART;
    return `<button class="ruta ${e ? '' : 'okand'} ${h === TOTAL_VAR && !guldig ? 'komplett' : ''} ${guldig ? 'guldig' : ''}" data-art="${a.id}">
      <span class="bild"><img src="${a.img}" alt="" loading="lazy"></span>
      <span class="namn">${e ? esc(mjuk(a.namn)) : '???'}</span>
      <span class="minibar"><i style="width:${h / TOTAL_VAR * 100}%"></i></span>
    </button>`;
  }).join(''));
  // sagofiskarna längst ner, för sig: hemliga tills man har fångat dem
  const har = id => !!(S.saga && S.saga[id]);
  fyll($('#idxSaga'), !SAGOR.length ? '' : `<h3 class="smal">${TXT('Sagofiskar')} <span>${TXT`${SAGOR.filter(a => har(a.id)).length} av ${SAGOR.length}`}</span></h3><div class="idx-grid">${SAGOR.map(a => `<button class="ruta saga ${har(a.id) ? '' : 'okand'}" data-art="${a.id}">
      <span class="bild"><img src="${a.img}" alt="" loading="lazy"></span>
      <span class="namn">${har(a.id) ? esc(mjuk(a.namn)) : '???'}</span>
    </button>`).join('')}</div>`);
}
function ritaAllt() { ritaPengar(); ritaHink(); ritaIndex(); }

// detaljblad
const STANG = `<button class="rund stang" aria-label="${TXT('Stäng')}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
const datum = t => new Date(t).toLocaleDateString(SPRAK.lokal, { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');      // "27 dec 2026", som i profilen
function visaSaga(id) {
  const a = SP[id], e = S.saga && S.saga[id], el = document.createElement('div');
  el.className = 'skym';
  el.innerHTML = `<div class="blad tva" role="dialog" aria-label="${e ? esc(a.namn) : TXT('Okänd sagofisk')}">${STANG}<div class="blad-v">
      <h3>${e ? esc(a.namn) : '???'}</h3>
      <p class="latin">${e ? esc(a.latin) : TXT('Sagofisk')}</p>
      ${e ? fiskbild({ sp: id, storlek: 'normal', look: 'vanlig', orig: 'vanlig' }) + `</div><div class="blad-h"><div class="stat">
        <div><small>${TXT('Fångade')}</small><b>${e.antal}</b></div>
        <div><small>${TXT('Tyngsta')}</small><b>${vikt(e.tyngst)}</b></div>
        <div><small>${TXT('Bästa värde')}</small><b>${kr(e.bast)}</b></div>
        <div><small>${TXT('Först fångad')}</small><b class="nar">${datum(e.forst)}</b></div></div>`
      : `<div class="fv"><img src="${a.img}" alt="" style="max-width:86%;max-height:86%;filter:brightness(0) opacity(.15)"></div></div><div class="blad-h">
      <p class="sub" style="text-align:center">${TXT('Du har inte fångat den här sagofisken än.')}</p>`}</div>
    </div>`;
  el.addEventListener('click', ev => { if (ev.target === el || ev.target.closest('.stang')) el.remove(); });
  $('#lager').appendChild(el);
}
// Var en art finns: sjöarna där den lever (karta.js), de öppna först och där den är vanligast överst
const HUR = { v: 'Vanlig här', o: 'Ovanlig här', s: 'Sällsynt här', m: 'Mycket sällsynt här', l: 'Legendarisk här' };
function finnsHar(id) {
  const U = window.UPPLASNING, oppen = o => !U || U.upplast(o.id), tal = o => (oppen(o) ? 0 : 10) + 'vosml'.indexOf(o.arter[id]);
  const sjoar = (window.OMRADEN || []).filter(o => o.arter[id]).sort((a, b) => tal(a) - tal(b));
  const fangad = !!S.idx[id], nu = !fangad && window.__bat && window.omradeVid ? window.omradeVid(window.__bat.bat.x, window.__bat.bat.y).id : '';
  if (!sjoar.length) return fangad ? '' : `<p class="sub" style="text-align:center">${TXT('Du har inte fångat den här arten än.')}</p>`;
  // båten kan åka dit direkt för att leta efter en fisk man inte har, som från troféerna (samlingar.js)
  const dit = o => !oppen(o) ? `<em>${TXT('Låst')}</em>` : fangad ? '' : o.id === nu ? `<em class="har">${TXT('Du är här')}</em>` : `<button class="knapp gron liten" data-dit="${o.id}"><span>${TXT('Åk dit')}</span></button>`;
  return `<h4>${TXT('Här finns den')}</h4><div class="finns-lista">${sjoar.map(o => `<div class="finns"><img src="${window.VARLD.bild(`sjo/${o.id}.webp`)}" alt="" style="background:${o.nyans}"><div><b>${esc(o.namn)}</b><span>${TXT(HUR[o.arter[id]])}</span></div>${dit(o)}</div>`).join('')}</div>`;
}
function visaArt(id) {
  const a = SP[id], e = S.idx[id];
  const el = document.createElement('div');
  el.className = 'skym';
  let vy = e ? { sp: id, ...(e.bastF || {}), storlek: e.bastF?.storlek || 'normal', look: e.bastF?.look || 'vanlig', orig: e.bastF?.orig || 'vanlig' } : null;
  const sektion = (titel, lista, typ) => {
    const har = ordinarie(lista).filter(x => e?.[typ]?.[x.id]).length;
    return `<h4>${titel} <span>${TXT`${har} av ${ordinarie(lista).length}`}</span></h4><div class="chips">${lista.filter(x => !x.chans || e?.[typ]?.[x.id]).map(x => e?.[typ]?.[x.id]
      ? `<button class="chip knappchip ${chipKlass(x)} ${vy[typ] === x.id ? 'vald' : ''}" style="--c:${x.r ? RC[x.r] : '#14243d'}" data-typ="${typ}" data-id="${x.id}">${x.n}</button>`
      : `<span class="chip av">${x.n}</span>`).join('')}</div>`;
  };
  const rita = () => {
    const h = hittade(e);
    el.innerHTML = `<div class="blad tva ${e && kombosFor(id) >= KOMBO_ART ? 'guldblad' : ''}" role="dialog" aria-label="${e ? esc(a.namn) : TXT('Okänd fisk')}">
      ${STANG}<div class="blad-v">
      <h3>${e ? esc(a.namn) : '???'}</h3>
      <p class="latin">${TXT`Nr ${a.nr}`}${e ? ' · ' + esc(a.latin) : ''}</p>
      <p class="meta">${ART_RAR[a.r].n} · ${esc(TXT(a.vatten + ' vatten'))}</p>
      ${e ? fiskbild(vy) : `<div class="fv lag"><img src="${a.img}" alt="" style="max-width:86%;max-height:86%;filter:brightness(0) opacity(.15)"></div>`}
      </div><div class="blad-h">
      ${e ? `<div class="stat">
        <div><small>${TXT('Fångade')}</small><b>${e.antal}</b></div>
        <div><small>${TXT('Tyngsta')}</small><b>${vikt(e.tyngst)}</b></div>
        <div><small>${TXT('Bästa värde')}</small><b>${kr(e.bast)}</b></div>
        <div><small>${TXT('Kombinationer')}</small><b>${TXT`${kombosFor(id)} av ${KOMBO_ART}`}</b></div>
        <div><small>${TXT('Varianter')}</small><b>${TXT`${h} av ${TOTAL_VAR}`}</b></div>
        <div><small>${TXT('Först fångad')}</small><b class="nar">${datum(e.forst)}</b></div></div>
        <div class="prog"><i style="width:${h / TOTAL_VAR * 100}%"></i></div>
        ${kombosFor(id) >= KOMBO_ART ? `<div class="klar">${TXT('Guldig! Du har fångat alla kombinationer.')}</div>` : h === TOTAL_VAR ? `<div class="klar">${TXT('Komplett! Du har hittat alla varianter.')}</div>` : ''}
        <p class="meta" style="margin-top:12px">${TXT('Tryck på en variant du har hittat för att se hur den ser ut.')}</p>
        ${sektion(TXT('Storlek'), STORLEK, 'storlek')}${sektion(TXT('Utseende'), UTSEENDE, 'look')}${sektion(TXT('Ursprung'), URSPRUNG, 'orig')}` : ''}
      ${finnsHar(id)}</div>
    </div>`;
    el.querySelector('.stang').onclick = () => el.remove();
    el.querySelectorAll('[data-dit]').forEach(b => b.onclick = () => { $('#lager').querySelectorAll(':scope>.skym').forEach(x => { if (x.querySelector('.blad')) x.remove(); }); window.Samlingar.akDit(b.dataset.dit); });      // även sjöns blad under, om man kom därifrån
    el.querySelectorAll('[data-typ]').forEach(b => b.onclick = () => { vy[b.dataset.typ] = b.dataset.id; const rullar = () => [el.querySelector('.blad'), el.querySelector('.blad-h')], sc = rullar().map(x => x.scrollTop); rita(); rullar().forEach((x, i) => { x.scrollTop = sc[i]; }); });
  };
  rita();
  el.addEventListener('click', ev => { if (ev.target === el) el.remove(); });
  $('#lager').appendChild(el);
}

// ================= HÄNDELSER =================
const SIDOR = { butik: TXT('Butik'), hinken: TXT('Hinken'), akvarium: TXT('Akvarium'), index: TXT('Index') };      // står överst i stället för spelets namn
$('#flikar').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('#flikar button').forEach(x => x.classList.toggle('vald', x === b));
  document.querySelectorAll('.vy').forEach(v => v.classList.toggle('aktiv', v.id === 'vy-' + b.dataset.v));
  $('#sidan').textContent = SIDOR[b.dataset.v] || 'Fiske'; passaRubrik();
  if (b.dataset.v === 'hinken' && hinkGammal) ritaHink();
  if (b.dataset.v === 'index' && indexGammalt) ritaIndex();
  scrollTo({ top: 0 }); document.body.scrollTop = 0; // på pekskärm är det body som rullar, se style.css
};
$('#hinkLista').onclick = e => {
  if (e.target.closest('[data-ut]')) { $('#flikar [data-v=bat]').click(); return; }
  const b = e.target.closest('[data-salj]'); if (!b) return;
  const uid = +b.dataset.salj, f = S.hink.find(x => x.uid === uid); if (!f) return;
  S.hink = S.hink.filter(x => x.uid !== uid);
  saljEffekt(b, f.pris); dagbok('salj', f, 'hink');
  (b.closest('.post-ram') || b.closest('.post')).classList.add('ut');
  setTimeout(ritaHink, 340);
};
// Knappen Sälj alla är Ångra i tio sekunder efteråt: fiskarna kommer tillbaka och pengarna går tillbaka. Har man hunnit handla för dem går det inte längre.
// Inget av det sparas: laddas spelet om är fiskarna sålda
const ANGRA_TID = 10000;
function slutaAngra() { if (!angra) return; clearInterval(angra.klocka); angra = null; ritaHink(); }
function borjaAngra(fiskar, tot) {
  const slut = performance.now() + ANGRA_TID; angra = { fiskar, tot, fran: slut - ANGRA_TID + 700, klocka: setInterval(() => { if (performance.now() > slut || S.pengar < tot) slutaAngra(); }, 250) };
}
function angraSalj() {
  const { fiskar, tot } = angra; if (S.pengar < tot) { slutaAngra(); return; }
  S.pengar -= tot; S.hink = [...S.hink, ...fiskar]; dagbok('angra', fiskar.length, tot, fiskar.slice(0, 100).map(f => window.Dagbok && window.Dagbok.fisk(f))); spara();
  if (window.Dagbok) window.Dagbok.lager();      // hinken skrivs ner i sin helhet, så att dashboarden kan visa den rätt (vid() i server/src/dagbok.js)
  if (pengarRaknar) pengarVisat = Math.max(pengarVisat, S.pengar);      // mynten är på väg: siffran går direkt till det rätta
  ritaPengar(); slutaAngra(); LJ.behall();
}
$('#saljAlla').onclick = e => {
  if (angra) { if (performance.now() > angra.fran) angraSalj(); return; }      // ett dubbeltryck på Sälj alla får inte ångra direkt
  if (!S.hink.length) return;
  const tot = S.hink.reduce((a, f) => a + f.pris, 0), salda = S.hink;
  S.hink = []; borjaAngra(salda, tot);
  saljEffekt(e.currentTarget, tot); dagbok('saljalla', salda.length, tot, [...salda].sort((a, b) => b.pris - a.pris).slice(0, 100).map(f => window.Dagbok && window.Dagbok.fisk(f)));
  if (tot >= 1000) { const [x, y] = centrum(e.currentTarget); burst(x, y, 40, { form: 'mynt', fart: 12, upp: 7, st: 10, liv: 100 }); }
  for (const p of $('#hinkLista').children) p.classList.add('ut');
  setTimeout(ritaHink, 340);
};
$('#idxFlikar').onclick = e => {
  const b = e.target.closest('button'); if (!b || b.dataset.f === idxFlik) return;
  idxFlik = b.dataset.f;
  document.querySelectorAll('#idxFlikar button').forEach(x => { x.classList.toggle('vald', x === b); x.setAttribute('aria-selected', x === b); });
  $('#idxSida').dataset.f = idxFlik;
  if (idxFlik === 'trofeer') { ritaTrofeer(); window.PARMFLIKAR.byt($('#idxToppTrofeer'), $('#idxTrofeer')); }
  else window.PARMFLIKAR.byt($('#idxToppFiskar'), $('#idxFiskar'));
};
$('#idxStatistik').onclick = visaStatistik;
const tryckt = visa => e => { const b = e.target.closest('[data-art]'); if (b) visa(b.dataset.art); };
$('#idxGrid').onclick = tryckt(visaArt); $('#idxSaga').onclick = tryckt(visaSaga);
addEventListener('keydown', e => { if (e.key === 'Escape') { const s = [...document.querySelectorAll('#lager .skym')].pop(); if (s && s.querySelector('.blad') && !s.querySelector('.konto')) s.remove(); } });      // inte inloggningen (konto.js)

// ================= ÖPPET FÖR ANDRA FILER (bat.js m.fl.) =================
window.Fiske = {
  rollCatch, exaktVarde, bossFisk, sagoFisk, vantetid, kamptid, antalFiskar, OMRADEN, SPON, BETEN,
  // området där båten är: från kartan (karta.js) om den finns, annars null = alla arter
  omradeVid: (x, y) => { if (!window.arterVid) return null; const o = window.omradeVid ? window.omradeVid(x, y) || {} : {}; return { id: o.id || null, varde: o.varde || 1, lista: window.arterVid(x, y) }; },
  // spö och bete köps i Butik-fliken (utrustning.js, butik.js); utan den: S.spo / S.bete
  utrustning: () => window.utrustning ? { spo: window.utrustning.spo().id, bete: window.utrustning.bete().id } : { spo: S.spo || 'start', bete: S.bete || 'mask' },
  niva, SP, skapaFisk, registrera, bytt, medBonusarnaI, PER_MINUT, tabeller: { ART_RAR, STORLEK, UTSEENDE, URSPRUNG },      // till fiskhandlaren (byte.js)
  visaFangst: f => fanga(f),                // visar fångstkortet (Behåll / Sälj); löser när kortet stängts
  get upptagen() { return upptagen; },
  get S() { return S; }, spara, ritaAllt, LJ,
};
// för andra filer (utrustning.js, butik.js, omraden.js m.fl.): sparat läge, pengar och små hjälpfunktioner
// en fisk från dashboarden (gavor.js): räknas som fångad och hamnar i hinken
function geFisk({ sp, storlek, look, orig }) {
  if (!kandFisk({ sp, storlek, look, orig }) || SP[sp].saga) return false;      // sagofiskar går bara att få när man fiskar
  const f = skapaFisk(sp, storlek, look, orig); S.hink.unshift(f); registrera(f, true); ritaAllt(); return true;
}
// exakt samma fisk igen, till exempel den som hajen tog: samma vikt och värde, och den räknas inte som fångad en gång till. Ger fisken.
function likadanFisk([sp, storlek, look, orig, kg, pris], boss, niva) {
  if (!kandFisk({ sp, storlek, look, orig }) || !(kg > 0) || !(pris > 0)) return null;
  return { ...skapaFisk(sp, storlek, look, orig), kg, pris, ...(boss && window.Boss && window.Boss.BOSSAR[boss] && { boss, ...(niva > 1 && window.Boss.NIVAER[niva] && { bossNiva: niva }) }) };
}
// fiskarnas bakgrunder hämtas innan de behövs: hela världens en stund efter starten, och den som är på väg upp direkt (bat.js)
const hamtaBakgrund = f => window.Fiskbakgrund.hamta([SP[f.sp].saga ? 'saga' : klassAv(UR, f.orig), klassAv(ST, f.storlek)]);
addEventListener('load', () => setTimeout(() => window.Fiskbakgrund.alla([...URSPRUNG.map(x => klassAv(UR, x.id)), ...STORLEK.map(x => klassAv(ST, x.id)), 'saga']), 7000));
window.SPEL = { get S() { return S; }, spara, geFisk, likadanFisk, saljEffekt, tappaEffekt, fiskbild, hamtaBakgrund, fiskFil, fiskNamn, namnrad, matNamnen, chips, postKlass, kortRam, lookKlass: id => klassAv(UT, id), lookStil: id => (UT[id] || {}).stil, ritaPengar, ritaHink, ritaAllt, visaArt, toast, kr, vikt, datum, esc, SP, LJ, burst, skaka, get sprakar() { return loopar; }, centrum, passa };

ritaAllt();
}
