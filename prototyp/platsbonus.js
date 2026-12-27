// ================= OMRÅDESBONUSEN: fiskar som fångas i ett område med eget vatten är värda mer =================
// Melvin 2026-12-23: varje gång man fiskar i något av de speciella områdena, alla som har annorlunda vatten, är fisken värd 5 % mer, och det ska
// synas med en snygg animation med droppar. Det gäller kustområdena (kuster.js) och guld- och diamantplatserna (platser.js). Ligger båten i båda är
// det ändå en bonus. Bossar får den inte, för de har inget eget vatten.
//
//   ge(fiskar, plats)  lägger på bonusen när fiskarna är uppe (bat.js), efter pokalerna och en ny art men före Lyckopriser och regn. f.vatten = priset utan den och
//                      vilket vatten det var. Det är bara till animationen: visaFangst tar bort det igen, så det sparas aldrig
//   folj(el, f)        animationen på fångstkortet: fisken är blöt av områdets vatten. En våg sköljer över den, den skakar av sig, och fem droppar faller
//                      från magen ner i prisrutan. Varje droppe höjer lappen med 1 %, och rutan fylls av områdets vatten (raknaPris i app.js)
//   BONUS              balans/simulera.js läser den
// Vattnets färger och mönster är Kasta-knappens (--kf, --kb och de andra i kuster.css och världarnas stil.css), så en ny sort får sin animation av sig själv.
(() => {
const { performance, setTimeout, clearTimeout } = window.KORTKLOCKA || window;      // går fortare när man trycker på skärmen (kortklocka.js)
const BONUS = .05;
// vilket vatten det är på platsen (platsHar i bat.js): 'guld', 'diamant', en sort i kuster.js, eller '' = vanligt vatten
const vattnet = p => !p || p.boss ? '' : p.niva === 'guld' || p.niva === 'diamant' ? p.niva : p.kust ? p.kust.sort : '';
function ge(fiskar, plats) {
  const sort = vattnet(plats); if (!sort) return;
  for (const f of fiskar) { f.vatten = { utan: f.pris, sort }; f.pris = Math.max(f.pris + 1, Math.round(f.pris * (1 + BONUS))); }      // minst en krona, även för den billigaste fisken
}

// ---------------- på fångstkortet ----------------
const LANDAR = [640, 800, 950, 1090, 1370], FALL = 400;      // ms från det att priset utan bonusen är uppräknat tills varje droppe landar, och hur länge den är i luften. Den sista är störst
const NIVA = [.2, .3, .4, .5, .74], VILA = .13;              // hur högt vattnet står i prisrutan efter varje droppe, och när det har lagt sig
const SKIMRAR = ['guld', 'diamant', 'glittrig', 'silvrig', 'kristall', 'regnbage', 'manfisk', 'mytisk', 'kunglig'];      // den sista droppen slår upp stjärnor ur vattnet
const slump = (a, b) => a + Math.random() * (b - a), sist = LANDAR.length - 1;
const reducera = matchMedia('(prefers-reduced-motion: reduce)');
const procent = i => `+${SPRAK.procent(Math.round(BONUS * 100 * (i + 1) / LANDAR.length))}`;
const ny = (klass, stil = '', inuti = '') => { const e = document.createElement('i'); e.className = klass; e.style.cssText = stil; e.innerHTML = inuti; return e; };
let slutar = 0;
// färgerna i vattnets mönster, till stänket
function farger(el) {
  const s = getComputedStyle(el), v = k => s.getPropertyValue(k).trim(), egna = (v('--kb').replace(/url\(.*?\)\s/g, '').match(/#[0-9a-f]{3,6}\b/gi) || []).slice(0, 12);
  return ['#ffffff', v('--kf'), v('--kf'), v('--ks').replace(/[\d.]+\)$/, '1)'), ...egna].filter(Boolean);
}
// syns texten dåligt mot områdets färg (vit text på ljust vatten) får lappen vattnets mörka kantfärg i stället
const ljus = farg => { const [r, g, b] = farg.match(/../g).map(x => (x = parseInt(x, 16) / 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b + .05; };
function svag(el) {
  const s = getComputedStyle(el), [a, b] = ['--kt', '--kf'].map(k => s.getPropertyValue(k).trim().slice(1)).map(f => ljus(f.length < 6 ? f.replace(/./g, '$&$&') : f));
  return Math.max(a, b) / Math.min(a, b) < 3.6;
}
// fiskens mage: var på skärmen den nedersta kanten är, så långt fram på fisken (0–1). Läses en gång ur bilden, i litet format
function magen(img) {
  const B = 40, H = 24, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = B; c.height = H; let kant = null;
  try { const s = Math.min(B / img.naturalWidth, H / img.naturalHeight), b = img.naturalWidth * s, h = img.naturalHeight * s; x.drawImage(img, (B - b) / 2, (H - h) / 2, b, h); const d = x.getImageData(0, 0, B, H).data; kant = Array.from({ length: B }, (_, i) => { for (let y = H - 1; y >= 0; y--) if (d[(y * B + i) * 4 + 3] > 120) return (y + 1) / H; return 0; }); } catch (e) {}
  return u => {
    const r = img.getBoundingClientRect(), s = Math.min(r.width / B, r.height / H), i = Math.max(0, Math.min(B - 1, Math.round(u * B))), y = kant && kant[i] || .7;
    return [r.left + r.width / 2 + ((i + .5) / B - .5) * B * s, r.top + r.height / 2 + (y - .5) * H * s];
  };
}
const DROPPE = '<i class="pt-kant"></i><i class="pt-fyll"></i><i class="pt-glans"></i>';
function folj(el, f) {
  if (!f.vatten || !(f.vatten.utan > 0) || f.vatten.utan >= f.pris) return null;
  const lugn = reducera.matches, sort = f.vatten.sort, klass = 'plats-' + sort, ruta = el.querySelector('.varde'), fisk = el.querySelector('.fv-fish'), bild = fisk && fisk.querySelector('img');
  const L = window.Regnbonus.lapp(el, procent(sist), TXT`${Math.round(BONUS * 100)} procent mer för vattnet den fångades i`, 'pt-lapp ' + klass), { lapp: lappen, plats, tal } = L;
  // vattnet i prisrutan. Det syns inte förrän den första droppen har landat
  const vatten = ny('pt-vatten ' + klass, '', '<i><i class="pt-vag"></i></i>'), yta = vatten.firstChild; ruta.prepend(vatten); ruta.classList.add('rb-ruta');
  const FARG = farger(lappen); lappen.classList.toggle('pt-mork', svag(lappen));
  let nar = null, niva = 0, klar = false; const flyger = [];
  function vattna(till, ms, mjuk) { yta.animate([{ transform: `translateY(${100 - niva * 100}%)` }, { transform: `translateY(${100 - till * 100}%)` }], { duration: ms, easing: mjuk, fill: 'forwards' }); niva = till; }
  // områdets vatten sköljer upp över fisken och rinner av den igen, och fisken skakar av sig
  function skolj() {
    if (!fisk) return;
    const v = ny('pt-vata ' + klass, '', '<i class="pt-vag"></i>'); fisk.append(v);
    v.firstChild.animate([{ transform: 'translateY(112%)', easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: 'translateY(0)', offset: .24, easing: 'cubic-bezier(.5,0,.7,.6)' }, { transform: 'translateY(112%)' }], { duration: 1350, fill: 'forwards' }).finished.then(() => v.remove()).catch(() => {});
    fisk.animate([0, 0, -2.6, 2.6, -2.2, 1.8, -1, 0].map(g => ({ rotate: g + 'deg' })), { duration: 760, easing: 'ease-in-out' });
  }
  // droppe i landar: skvätt, lite högre vatten och 1 % till på lappen
  function landa(i, x, y) {
    const stor = i === sist;
    tal.textContent = procent(i); L.visa();
    if (!i) plats.animate([{ transform: 'scale(0) rotate(-20deg)' }, { transform: 'scale(1.16) rotate(-3deg)', offset: .55 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
    else plats.animate([{ transform: `scale(${stor ? .8 : .9})` }, { transform: `scale(${stor ? 1.3 : 1.12}) rotate(${stor ? -4 : i % 2 ? 2 : -2}deg)`, offset: .3 }, { transform: 'none' }], { duration: stor ? 620 : 220, easing: 'ease-out' });
    vattna(NIVA[i], stor ? 260 : 200, 'cubic-bezier(.2,1.5,.5,1)');
    const e = el.getBoundingClientRect(), k = ny('pt-skvatt ' + klass, `left:${x - e.left}px;top:${y - e.top}px;--s:${stor ? 1.7 : .95}`); el.append(k); setTimeout(() => k.remove(), 600);
    window.SPEL.burst(x, y, stor ? 24 : 8, { farger: FARG, form: 'droppe', fart: stor ? 9 : 5.5, upp: stor ? 4.5 : 3, g: .34, st: stor ? 7.5 : 5.5, liv: stor ? 52 : 32 });
    if (stor && SKIMRAR.includes(sort)) window.SPEL.burst(x, y, 12, { farger: FARG, form: 'stjarna', fart: 7, upp: 2, g: .08, st: 8, liv: 60 });
    window.SPEL.LJ.platsdroppe(i, stor);
    if (stor) slut();
  }
  function slut() {
    klar = true; slutar = performance.now() + 500; L.klar();
    if (!lugn) setTimeout(() => { if (el.isConnected) vattna(VILA, 1100, 'cubic-bezier(.4,0,.2,1)'); }, 380);
  }
  // var droppe i ska slå ner: den första och den sista på lappen, de andra i vattnet på var sin sida om siffrorna
  function mal(i) {
    const r = ruta.getBoundingClientRect(), l = lappen.getBoundingClientRect();
    return i && i < sist ? [r.left + r.width * [0, .12, .88, .2][i], r.top + r.height * (1 - NIVA[i - 1])] : [l.left + l.width / 2, l.top + l.height * .3];
  }
  function starta() {
    const e = el.getBoundingClientRect(), r = ruta.getBoundingClientRect(), mage = bild && bild.naturalWidth ? magen(bild) : () => [r.left + r.width / 2, r.top - 200];
    slutar = performance.now() + LANDAR[sist] + 300; skolj();
    nar = LANDAR.map((t, i) => {
      const [x, y] = mal(i), [x0, y0] = mage([.56, .42, .66, .5, .58][i]), stl = i === sist ? 1.5 : slump(.82, .98), vaxer = i === sist ? 300 : 180, langd = vaxer + FALL;
      const d = ny('pt-droppe ' + klass, `left:${-e.left}px;top:${-e.top}px`, DROPPE); el.append(d); flyger.push(d);
      // den växer fram på magen och släpper. Ligger prisrutan under fisken faller den dit, och annars (liggande telefon) kastas den dit i en båge som är
      // upp pixlar hög. bana = hur långt ner den har kommit och farten nedåt, u = 0 till 1. Spetsen pekar bakåt, åt det håll den kommer ifrån
      const y1 = y0 + 12, dx = x - x0, dy = y - y1, upp = Math.max(24, 70 - dy), g = dy + 2 * upp + 2 * Math.sqrt(upp * (upp + dy));
      const bana = dy > 50 ? u => [dy * u * u * (.55 + .45 * u), dy * (1.1 * u + 1.35 * u * u) + 1] : u => [(dy - g) * u + g * u * u, dy - g + 2 * g * u];
      const ram = [{ transform: `translate(${x0}px,${y0 + 4}px) scale(.1,.05)`, opacity: 1, offset: 0 }, { transform: `translate(${x0}px,${y1}px) scale(${stl * .8},${stl * .95})`, opacity: 1, offset: vaxer / langd * .8 }];
      for (let k = 0; k <= 10; k++) {
        const u = k / 10, [ner, fart] = bana(u), vrid = -Math.atan2(dx, fart) * 180 / Math.PI * Math.min(1, u * 5);
        ram.push({ transform: `translate(${x0 + dx * u}px,${y1 + ner}px) rotate(${vrid}deg) scale(${stl * (1 - .1 * u)},${stl * (1 + .16 * u)})`, opacity: 1, offset: (vaxer + FALL * u) / langd });
      }
      return d.animate(ram, { duration: langd, delay: Math.max(0, t - langd), easing: 'linear', fill: 'forwards' })
        .finished.then(() => { d.remove(); if (!klar && el.isConnected) landa(i, x, y); }).catch(() => {});
    });
  }
  return {
    grund: f.vatten.utan, antal: LANDAR.length, ms: () => 130,
    // väntar tills droppe i har landat. Den första gången börjar de falla
    droppe(i) { if (!nar) starta(); return nar[i]; },
    // man har tryckt på Behåll eller Sälj, eller vill ha mindre rörelse: hela bonusen direkt
    klar() {
      if (klar) return; for (const d of flyger) d.remove();
      if (lugn) { tal.textContent = procent(sist); L.visa(); niva = VILA; yta.style.transform = `translateY(${100 - VILA * 100}%)`; slut(); return; }
      landa(sist, ...mal(sist));
    },
  };
}

window.Platsbonus = { BONUS, vattnet, ge, folj, svag, get igang() { return performance.now() < slutar; } };      // igang: dropparna faller just nu (bakomKort i bat.js)
})();
