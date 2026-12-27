// ================= REGNBONUSEN: fiskar som fångas i regn är värda mer =================
// Melvin 2026-12-23: regnar det när man får upp en fisk är den värd 20 % mer, och det ska synas på värdet när det räknas upp.
// Det gäller alla fiskar: vanliga, flera på samma kast, bossar och sagofiskar. När det regnar står i vader.js (lika för alla spelare).
//
//   ge(fiskar, kast)   lägger på bonusen när fiskarna är uppe (bat.js). f.regn = vad fisken hade varit värd utan regnet. Saknas det
//                      är fisken inte fångad i regn, så gamla sparade spel påverkas inte
//   folj(el, f)        regnet på fångstkortet (app.js visaFangst). Först räknas priset upp som vanligt till f.regn, och sedan faller fyra
//                      droppar ner i prisrutan. Varje droppe höjer lappen med 5 % och lyfter priset en bit (raknaPris i app.js)
//   regnar, BONUS      balans/simulera.js läser också BONUS
(() => {
const { performance, setTimeout, clearTimeout } = window.KORTKLOCKA || window;      // går fortare när man trycker på skärmen (kortklocka.js)
const BONUS = .2;
const regnar = () => !!window.VADER && window.VADER.regnar;
// Skuren kan ta slut medan man väntar på napp. Därför räcker det att det regnade när man kastade (kast.regn, bat.js) eller när fisken kom upp.
function ge(fiskar, kast) {
  if (!(kast && kast.regn) && !regnar()) return;
  for (const f of fiskar) { f.regn = f.pris; f.pris = Math.max(f.pris + 1, Math.round(f.pris * (1 + BONUS))); }      // minst en krona, även för den billigaste fisken
}

// ---------------- på fångstkortet ----------------
const FART = 1.25, tid = ms => ms / FART;              // Melvin 2026-12-25: 25 % snabbare. Alla tider här nere är skrivna i den gamla farten och går genom tid(). Stänket går i samma fart i css
const LANDAR = [430, 700, 920, 1260].map(tid), FALL = tid(390);      // ms från det att priset utan regn är uppräknat tills varje droppe landar. Den sista är störst och låter vänta på sig lite
const NIVA = [.24, .40, .56, .80], VILA = .15;         // hur högt vattnet står i prisrutan efter varje droppe, och när det har lagt sig
const slump = (a, b) => a + Math.random() * (b - a);
const reducera = matchMedia('(prefers-reduced-motion: reduce)');
const BLA = ['#ffffff', '#d8f0ff', '#9fd8ff', '#5bb8f5'];
const procent = i => `+${SPRAK.procent(Math.round(BONUS * 100 * (i + 1) / LANDAR.length))}`;
const ny = (klass, stil = '') => { const e = document.createElement('i'); e.className = klass; e.style.cssText = stil; return e; };

// Lapparna bredvid ordet Värd i prisrutan. De ligger där från början men syns inte förrän visa(). Är fisken mer värd av flera skäl (pokalbonus.js,
// lycka.js) kallas lapp() en gång för varje, i den ordning de ska spelas: när nästa lapp visas krymper den förra till bara sin ikon, så att allt ryms.
//   visa()  tar fram lappen      klar()  ljuset som sveper över den när hela bonusen är framme
// text = hela bonusen, som +20 %. När alla är framme byts lapparna ut mot en enda med summan av dem (summabonus.js), som läser det i lappen.hela.
const LUFT = 7, TATT = 4, MINST = .8;      // luften efter ordet och mellan lapparna, och hur mycket lappen får krympa innan ikonerna får ge plats
function lapp(el, text, beskrivning, klass = '') {
  const rad = el.querySelector('.varde small');
  if (!rad.lappar) { rad.lappar = []; rad.classList.add('rb-rad'); rad.innerHTML = `<span class="rb-ord">${rad.textContent}</span>`; }
  rad.insertAdjacentHTML('beforeend', `<span class="rb-lapp ${klass}" role="img" aria-label="${beskrivning}"><span class="rb-plats"><span class="rb-tal">${text}</span></span></span>`);
  const L = rad.lappar, ord = rad.firstChild, lappen = rad.lastChild, plats = lappen.firstChild, nr = L.push(lappen) - 1; lappen.hela = text;
  let bredast = 0, vid = 0;      // lappens största bredd så länge skärmen är lika bred. Procenten räknas upp, och ikonerna bredvid ska inte komma och gå för att en siffra är smalare
  // Ordet glider åt vänster så att det och lapparna tillsammans står mitt i rutan. Bara flyttat, inget läggs om, så priset under står still
  const mat = () => {
    if (!lappen.isConnected) { removeEventListener('resize', mat); return; }
    const sist = L.filter(l => l.classList.contains('rb-pa')).length - 1; if (sist > nr) return;      // en senare lapp har tagit över
    const o = ord.offsetWidth, ryms = rad.clientWidth - o - LUFT, b = lappen.offsetWidth; if (vid !== rad.clientWidth) { vid = rad.clientWidth; bredast = 0; } bredast = Math.max(bredast, b);
    const fore = L.slice(0, nr), bredd = () => fore.reduce((s, l) => s + (l.smal ||= smalna(l)) + TATT, 0); while (fore.length && ryms < (bredd() + bredast) * MINST) fore.shift();      // den äldsta får ge plats först
    const smala = bredd();
    const k = Math.min(1, ryms / (smala + bredast)), hela = o + LUFT + (smala + b) * k, lagg = (l, x, br) => { l.style.setProperty('--lapp', x + br * k / 2 - hela / 2 + 'px'); l.style.setProperty('--k', k); };
    lagg(lappen, o + LUFT + smala * k, b);
    if (sist < nr) return;
    ord.style.setProperty('--ord', (o - hela) / 2 + 'px'); let x = o + LUFT;
    L.slice(0, nr).forEach(l => { l.classList.add('rb-liten'); l.classList.toggle('rb-bort', !fore.includes(l)); if (fore.includes(l)) { lagg(l, x, l.smal); x += (l.smal + TATT) * k; } });
  };
  mat(); addEventListener('resize', mat);
  return { rad, lapp: lappen, plats, tal: plats.firstChild, visa() { lappen.classList.add('rb-pa'); mat(); }, klar() { lappen.classList.add('rb-klar'); } };
}
const smalna = l => { const liten = l.classList.contains('rb-liten'); l.classList.add('rb-liten'); const b = l.offsetWidth; l.classList.toggle('rb-liten', liten); return b; };      // lappens bredd när bara ikonen syns
function folj(el, f) {
  if (!(f.regn > 0) || f.regn >= f.pris) return null;
  const lugn = reducera.matches, kort = el.querySelector('.fangst'), ruta = el.querySelector('.varde'), sist = LANDAR.length - 1;
  // regnet faller bakom kortet och slår ner på dess överkant
  const lager = document.createElement('div'); lager.className = 'rb-lager'; lager.setAttribute('aria-hidden', 'true'); lager.innerHTML = '<i class="rb-regn"></i><i class="rb-regn rb-nara"></i>';
  el.insertBefore(lager, el.querySelector('.ikonfalt') || kort);
  const kant = document.createElement('span'); kant.className = 'rb-kant'; kant.setAttribute('aria-hidden', 'true');
  for (let i = 0, n = Math.round(kort.offsetWidth / 34); i < n; i++) kant.append(ny('', `left:${(i + slump(.15, .85)) / n * 100}%;--t:${slump(.7, 1.5).toFixed(2)}s;--s:${slump(.6, 1.1).toFixed(2)};animation-delay:${-slump(0, 1.5).toFixed(2)}s`));
  kort.append(kant);
  // vattnet i prisrutan, och lappen bredvid ordet Värd. Ingen av dem syns förrän den första droppen har landat
  const vatten = document.createElement('span'); vatten.className = 'rb-vatten'; vatten.innerHTML = '<i><i class="rb-vag rb-bak"></i><i class="rb-vag"></i></i>'; ruta.prepend(vatten); ruta.classList.add('rb-ruta');
  const yta = vatten.firstChild;
  const L = lapp(el, procent(sist), TXT`${Math.round(BONUS * 100)} procent mer för att det regnade`), { lapp: lappen, plats, tal } = L;

  let nar = null, niva = 0, klar = false; const flyger = [];
  function vattna(till, ms, mjuk) { yta.animate([{ transform: `translateY(${100 - niva * 100}%)` }, { transform: `translateY(${100 - till * 100}%)` }], { duration: tid(ms), easing: mjuk, fill: 'forwards' }); niva = till; }
  // droppe i landar: skvätt, lite högre vatten och 5 % till på lappen
  function landa(i, x, y) {
    const stor = i === sist;
    tal.textContent = procent(i); L.visa();
    if (!i) plats.animate([{ transform: 'scale(0) rotate(-20deg)' }, { transform: 'scale(1.16) rotate(-3deg)', offset: .55 }, { transform: 'none' }], { duration: tid(380), easing: 'ease-out' });
    else plats.animate([{ transform: `scale(${stor ? .8 : .88})` }, { transform: `scale(${stor ? 1.3 : 1.14}) rotate(${stor ? -4 : -2}deg)`, offset: .3 }, { transform: 'none' }], { duration: tid(stor ? 620 : 240), easing: 'ease-out' });
    vattna(NIVA[i], stor ? 260 : 220, 'cubic-bezier(.2,1.5,.5,1)');
    const e = el.getBoundingClientRect(), k = ny('rb-skvatt', `left:${x - e.left}px;top:${y - e.top}px;--s:${stor ? 1.7 : 1}`); el.append(k); setTimeout(() => k.remove(), tid(600));
    window.SPEL.burst(x, y, stor ? 26 : 9, { farger: BLA, form: 'droppe', fart: stor ? 9 : 5.5, upp: stor ? 4.5 : 3, g: .34, st: stor ? 7 : 5.5, liv: stor ? 52 : 34 });
    window.SPEL.LJ.regndroppe(i, stor);
    if (stor) slut();
  }
  function slut() {
    klar = true; L.klar(); lager.classList.add('rb-ros');
    if (!lugn) setTimeout(() => { if (el.isConnected) vattna(VILA, 1100, 'cubic-bezier(.4,0,.2,1)'); }, tid(420));
  }
  // var droppe i ska slå ner: den första och den sista på lappen, de andra i vattnet på var sin sida om siffrorna
  function mal(i) {
    const r = ruta.getBoundingClientRect(), l = lappen.getBoundingClientRect();
    return i && i < sist ? [r.left + r.width * (i % 2 ? .1 : .9), r.top + r.height * (1 - NIVA[i - 1])] : [l.left + l.width / 2, l.top + l.height * .3];
  }
  function starta() {
    const e = el.getBoundingClientRect();
    nar = LANDAR.map((t, i) => {
      const [x, y] = mal(i), stl = i === sist ? 1.55 : 1, d = ny('rb-droppe', `left:${x - e.left}px;top:${y - e.top}px`); el.append(d); flyger.push(d);
      const hojd = Math.max(260, y - e.top + 60);
      return d.animate([{ transform: `translate(${hojd * .05}px,${-hojd}px) scale(${stl * .9},${stl * 1.15})`, opacity: 1 }, { transform: `translate(0,0) scale(${stl * .92},${stl * 1.12})`, opacity: 1 }], { duration: FALL, delay: t - FALL, easing: 'cubic-bezier(.45,.1,.85,.75)', fill: 'forwards' })
        .finished.then(() => { d.remove(); if (!klar && el.isConnected) landa(i, x, y); }).catch(() => {});
    });
  }
  return {
    grund: f.regn, antal: LANDAR.length, ms: () => tid(170),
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

window.Regnbonus = { BONUS, regnar, ge, folj, lapp };
})();
