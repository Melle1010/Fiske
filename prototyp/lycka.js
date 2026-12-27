// ================= LYCKOPRISER: liveeventet där varje fisk får sin egen bonus =================
// Melvin 2026-12-23: det ska vara slump i hur mycket mer fiskarna är värda. Under liveeventet Lyckopriser (live.js) lottas därför bonusen för varje
// fisk: oftast lite och någon gång dubbelt upp. Styrkan på eventet är hur mycket det blir i genomsnitt. Aldrig mindre än +5 %.
// Melvin samma dag: Lyckopriser ska vara mycket mindre bra. Det var 40–100 % i snitt och upp till 2 000 %, nu är det 10–25 % (schema.js) och högst 205 %.
//
//   ge(fiskar, slump)  lägger på bonusen när fiskarna är uppe (bat.js). f.lycka = vad fisken var värd innan. Saknas det var det inget event, så gamla
//                      sparade spel påverkas inte. slump = egen slump (bossarna), så att det inte går att ladda om spelet och få en ny bonus
//   folj(el, f)        animationen på fångstkortet (app.js visaFangst): priset räknas upp till f.lycka, och sedan höjer en tärning det till f.pris
//   bonus(mer, slump)  lottar en bonus. mer = genomsnittet, båda som andel (.2 = 20 %). balans/simulera.js räknar med samma
(() => {
const { performance, setTimeout, clearTimeout } = window.KORTKLOCKA || window;      // går fortare när man trycker på skärmen (kortklocka.js)
const SPRIDNING = 1.6, SNITT = 1.4296, HOGST = 10, MINST = .05;      // SNITT = genomsnittet av (-ln u) ^ 1,6
const bonus = (mer, slump = Math.random) => MINST + Math.max(0, mer - MINST) * Math.min(HOGST, (-Math.log(1 - slump())) ** SPRIDNING / SNITT);
let bilden = null; const hamta = () => { if (!bilden && typeof Image !== 'undefined') { bilden = new Image(); bilden.src = 'img/tarning.webp'; } };      // hämtas när fisken är på väg upp, så att den finns när kortet kommer
function ge(fiskar, slump) {
  const mer = window.LIVE ? window.LIVE.mer('lycka') - 1 : 0; if (!(mer > 0)) return;
  hamta();
  for (const f of fiskar) { f.lycka = f.pris; f.pris = Math.max(f.pris + 1, Math.round(f.pris * (1 + bonus(mer, slump)))); }
}

// ---------------- på fångstkortet: en gyllene tärning studsar på lappen ----------------
// Tärningen faller ner och landar på lappen. Varje studs höjer procenten och lyfter priset en bit. Ju större bonus, desto fler studsar, och den
// sista är högst, så man vet aldrig om det kommer en till. Sedan hoppar tärningen in i lappen och blir dess ikon. Bakom kortet faller guldglitter.
// Bilden (img/tarning.webp, ritad av lycka/rita_tarning.py) är ett varv i 36 rutor. Var nionde ruta står den plant med en ny sida framåt.
const RUTOR = 36, SPALTER = 6, GRADER = 360 / RUTOR, BOTTEN = .865, KROPP = .72;      // BOTTEN och KROPP = tärningens underkant och bredd i en ruta
const FALL = .46, SNURR = 600, TYNGD = 2300, VILAR = 520;                              // sekunder, grader per sekund, bildpunkter per sekund i kvadrat och ms
// under = bonusen i procent. studsar = hur länge varje studs är i luften. del = hur stor del av bonusen som är framme efter varje landning. ruta = sidan den stannar på
const KAST = [
  { under: 10, studsar: [.52], del: [.45, 1], ruta: 0 },                                // en etta
  { under: 25, studsar: [.42, .62], del: [.25, .55, 1], ruta: 9 },                      // en trea
  { under: 60, studsar: [.36, .45, .70], del: [.14, .32, .60, 1], ruta: 27 },           // en fyra
  { under: Infinity, studsar: [.32, .38, .48, .82], del: [.08, .20, .38, .65, 1], ruta: 18 },      // en sexa
];
const GULD = ['#ffffff', '#fff1a8', '#f7c948', '#e5a910'];
const reducera = matchMedia('(prefers-reduced-motion: reduce)');
const ny = (klass, stil = '') => { const e = document.createElement('i'); e.className = klass; e.style.cssText = stil; return e; };
const bildlage = ruta => `${ruta % SPALTER * 100 / (SPALTER - 1)}% ${Math.floor(ruta / SPALTER) * 100 / (SPALTER - 1)}%`;
const procent = p => `+${SPRAK.procent(p.toLocaleString(SPRAK.lokal))}`;
const procenten = f => Math.round(((f.regn || f.ihop && f.ihop.utan || f.pris) / f.lycka - 1) * 100);      // utan det som regnet och summabonus.js har lagt ovanpå
function folj(el, f) {
  if (!(f.lycka > 0) || f.lycka >= f.pris) return null;
  const p = procenten(f), kast = KAST.find(k => p < k.under), antal = kast.del.length, sist = antal - 1;
  const kort = el.querySelector('.fangst'), ruta = el.querySelector('.varde'), ensam = !(f.regn > 0);      // regnar det också är det regnet som faller bakom kortet och fyller rutan
  const L = window.Regnbonus.lapp(el, procent(p), TXT`${p} procent mer för att det är Lyckopriser`, 'ly-lapp'), { lapp: lappen, plats, tal } = L;
  tal.style.minWidth = tal.offsetWidth + 'px'; plats.style.setProperty('--sida', bildlage(kast.ruta));      // lappen är lika bred medan procenten räknas upp
  hamta(); let lager = null, guld = null, niva = 0;
  if (ensam) {
    lager = document.createElement('div'); lager.className = 'ly-lager'; lager.setAttribute('aria-hidden', 'true'); lager.innerHTML = '<i class="ly-glitter"></i><i class="ly-glitter ly-nara"></i>'; el.insertBefore(lager, el.querySelector('.ikonfalt') || kort);
    const v = document.createElement('span'); v.className = 'ly-guld'; v.innerHTML = '<i><i class="ly-stoft"></i><i class="ly-stoft ly-fram"></i></i>'; ruta.prepend(v); ruta.classList.add('rb-ruta'); guld = v.firstChild;
  }
  const fyll = (till, ms, mjuk) => { if (guld) guld.animate([{ transform: `translateY(${100 - niva * 100}%)` }, { transform: `translateY(${100 - till * 100}%)` }], { duration: ms, easing: mjuk, fill: 'forwards' }); niva = till; };

  // tider räknade från starten, i sekunder: landar[i] = när studs i slår ner
  const landar = [FALL]; for (const s of kast.studsar) landar.push(landar.at(-1) + s);
  const slut = landar[sist], IN = slut + .30, INNE = IN + .30, delar = kast.del.map((d, i) => i === sist ? p : Math.max(i + 1, Math.round(p * d)));
  let nar = null, klar = false, tarning = null, bild = null, skugga = null, start = 0, nasta = 0, mal = null, fran = null, spar = 0;
  const losen = [];

  // mitt på lappens överkant, i kortets lager. Mäts om vid varje studs
  function mat() { const e = el.getBoundingClientRect(), l = lappen.getBoundingClientRect(); return { x: l.left + l.width / 2 - e.left, y: l.top - e.top - l.height / lappen.offsetHeight * 3, h: l.height, v: l.left - e.left, ex: e.left, ey: e.top }; }
  function starta() {
    mal = mat(); mal.s = Math.max(38, Math.min(58, mal.h * 2.3)) / KROPP;
    fran = { x: mal.x + Math.min(110, mal.ex + el.clientWidth - mal.x - 30), dx: 0 };
    skugga = ny('ly-skugga'); tarning = ny('ly-tarning', `width:${mal.s}px;height:${mal.s}px`); bild = ny('ly-bild'); tarning.append(bild); el.append(skugga, tarning);
    nar = landar.map((_, i) => new Promise(r => losen.push(r))); start = performance.now(); requestAnimationFrame(rita);
  }
  function rita() {
    if (klar) return; if (!el.isConnected) { stang(); return; }
    const t = (performance.now() - start) / 1000;
    while (nasta < antal && t >= landar[nasta]) landa(nasta++);
    const S = mal.s; let x = mal.x, h = 0, lutar = 0, sx = 1, sy = 1, stl = 1;
    if (t < FALL) { const u = t / FALL; x = fran.x + (mal.x - fran.x) * u; h = (mal.y + S) * (1 - u * u); lutar = 34 * (1 - u); sy = 1 + .1 * u; sx = 1 - .05 * u; }
    else if (t < slut) { const i = nasta - 1, D = kast.studsar[i], u = (t - landar[i]) / D, sida = i % 2 ? -1 : 1; h = TYNGD * D * D / 2 * u * (1 - u); lutar = -sida * 24 * Math.sin(Math.PI * u); x += sida * 11 * Math.sin(Math.PI * u); }
    // trycks ihop när den slår ner, och gungar till när den har stannat
    const sen = nasta ? t - landar[nasta - 1] : 9, tryck = Math.exp(-sen * 17) * Math.cos(sen * 34) * (nasta === antal ? .24 : .17); sy -= tryck; sx += tryck * .7;
    if (t >= slut) lutar = 9 * Math.exp(-(t - slut) * 9) * Math.sin((t - slut) * 32);
    let y = mal.y - S * BOTTEN - h;
    if (t >= IN) {                                       // hoppar in i lappen och blir ikonen
      const u = Math.min(1, (t - IN) / (INNE - IN)), m = u * u * (3 - 2 * u), i = ikon(); stl = 1 + (i.b / S - 1) * m;
      x += (i.x - x) * m; y += (i.y - S / 2 - y) * m - 26 * Math.sin(Math.PI * u); sx = sy = 1;
    }
    tarning.style.transform = `translate(${x - S / 2}px,${y}px) scale(${stl}) rotate(${lutar}deg) scale(${sx},${sy})`;
    bild.style.backgroundPosition = bildlage(((kast.ruta + Math.round(Math.min(0, t - slut) * SNURR / GRADER)) % RUTOR + RUTOR) % RUTOR);
    skugga.style.transform = `translate(${x}px,${mal.y}px) scale(${.5 + .5 / (1 + h / 40)})`; skugga.style.opacity = t >= IN ? 0 : .75 / (1 + h / 26);
    if (h > 14 && performance.now() - spar > 28) { spar = performance.now(); window.SPEL.burst(mal.ex + x + (Math.random() - .5) * S * .4, mal.ey + y + S * .5, 1, { farger: GULD, form: Math.random() < .4 ? 'stjarna' : 'gnista', fart: 1.2, g: .05, st: 5, liv: 30 }); }
    if (t >= INNE) { klar = true; inne(true); stang(); return; }
    requestAnimationFrame(rita);
  }
  // ikonens plats i lappen
  function ikon() { const e = el.getBoundingClientRect(), r = plats.getBoundingClientRect(), k = r.height / plats.offsetHeight, c = getComputedStyle(plats, '::before'), b = parseFloat(c.width) * k; return { x: r.left - e.left + parseFloat(getComputedStyle(plats).paddingLeft) * k + b / 2, y: r.top - e.top + r.height / 2, b }; }
  function landa(i) {
    const stor = i === sist, m = i / 3;
    if (!i) { L.visa(); ruta.classList.add('ly-tat'); } tal.textContent = procent(delar[i]); mal = { ...mat(), s: mal.s };
    // lappen trycks ner och fjädrar tillbaka
    plats.animate([{ transform: `translateY(${stor ? 5 : 3}px) scale(${stor ? 1.16 : 1.1},${stor ? .66 : .78})` }, { transform: `scale(${stor ? .97 : .98},${stor ? 1.08 : 1.05})`, offset: .5 }, { transform: 'none' }], { duration: stor ? 380 : 260, easing: 'ease-out' });
    fyll(stor ? .82 : .2 + .5 * (i + 1) / antal, stor ? 300 : 220, 'cubic-bezier(.2,1.5,.5,1)'); if (stor) setTimeout(() => { if (el.isConnected) fyll(.17, 1200, 'cubic-bezier(.4,0,.2,1)'); }, 520);
    const x = mal.ex + mal.x, y = mal.ey + mal.y;
    for (const v of [Math.PI, 0]) window.SPEL.burst(x + Math.cos(v) * mal.s * .3, y, stor ? 9 + antal * 2 : 4 + i, { farger: GULD, form: 'stjarna', vinkel: v, spridning: 1.5, fart: stor ? 7 + antal * .6 : 4.5 + m, upp: 1.6 + m, g: .16, st: stor ? 7.5 : 5.5, liv: stor ? 48 : 30 });
    if (stor && antal > 3) window.SPEL.burst(x, y - 10, antal * 7, { farger: GULD, form: 'konf', fart: 9, upp: 5, g: .2, st: 7, liv: 80 });
    window.SPEL.LJ.tarning(i, stor);
    losen[i]();
  }
  // tärningen är framme i lappen
  function inne(rorelse) {
    plats.classList.add('ly-inne'); L.klar(); if (!rorelse) return;
    plats.animate([{ transform: 'scale(1)' }, { transform: `scale(${antal > 3 ? 1.24 : 1.13}) rotate(-2deg)`, offset: .35 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
  }
  function stang() { if (tarning) { tarning.remove(); skugga.remove(); } }
  return {
    grund: f.lycka, antal,
    droppe(i) { if (!nar) starta(); return nar[i]; },
    del: i => delar[i] / p,
    ms: i => i === sist ? VILAR : 170,      // kommer regnet efter får tärningen hoppa in i lappen först
    // man har tryckt på Behåll eller Sälj, eller vill ha mindre rörelse: hela bonusen direkt
    klar() {
      if (klar) return; klar = true; stang(); L.visa(); tal.textContent = procent(p); inne(!reducera.matches); niva = Math.max(niva, .17); if (guld) guld.style.transform = `translateY(${100 - niva * 100}%)`;
    },
  };
}
window.Lycka = { bonus, ge, folj, procenten };
})();
