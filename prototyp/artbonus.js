// ================= NYA ARTER-BONUSEN: första gången man fångar en art är fisken värd mer =================
// Melvin 2026-12-23: fångar man en art för första gången är fisken värd mer, och det ska synas med en snygg animation. Sedan 2026-12-26 är den värd dubbelt
// så mycket (+100 %, förut +5 %). Det gäller precis när kortet
// säger "Ny i indexet!": vanliga fiskar, sagofiskar och bossar, i varje värld för sig. Är det två av samma nya art på kroken får den första bonusen.
// En ny art från fiskhandlaren räknas också (Melvin 2026-12-24, byte.js).
//
//   ge(fiskar)     lägger på bonusen när fiskarna är uppe (bat.js) eller bytta (byte.js), efter pokalerna men före de andra. f.forsta = priset utan den. Det är bara till
//                  animationen: visaFangst tar bort det igen, så det sparas aldrig
//   folj(el, f)    animationen på fångstkortet: ett samlarkort far ut ur "Ny i indexet!" med frågetecknet från siluetten på baksidan. Det vänds, och där är
//                  fisken. Fem stjärnor lyser upp runt kortet: fyra faller ner i priset, och den femte följer med när kortet slår ner. 20 % var
//   BONUS          balans/simulera.js läser den
(() => {
const { performance, setTimeout, clearTimeout } = window.KORTKLOCKA || window;      // går fortare när man trycker på skärmen (kortklocka.js)
const BONUS = 1;
function ge(fiskar) {
  const { S, SP } = window.SPEL, nyss = new Set();
  for (const f of fiskar) {
    const e = ((SP[f.sp].saga ? S.saga : S.idx) || {})[f.sp]; if (e && e.antal > 0 || nyss.has(f.sp)) continue;
    nyss.add(f.sp); f.forsta = { utan: f.pris }; f.pris = Math.max(f.pris + 1, Math.round(f.pris * (1 + BONUS)));      // minst en krona, även för den billigaste fisken
  }
}

// ---------------- på fångstkortet ----------------
const FRAMME = 400, VANDS = 500, VANT = 760, SYNS = 610;       // ms från det att priset utan bonusen är uppräknat: kortet har flugit fram, börjar vändas och är vänt. SYNS = fisken kommer fram
const LANDAR = [930, 1040, 1140, 1230, 1480], FALL = 210;      // när varje stjärna slår ner, och hur länge den är i luften. Sist kommer kortet
const VINKLAR = [-66, 66, -34, 34];                            // stjärnornas plats i bågen över kortet, i grader. De faller utifrån och in, och den femte sitter högst upp på kortet
const GULD = ['#ffffff', '#fff1a8', '#f7c948', '#e5a910'], LILA = ['#ffffff', '#e6ccff', '#b57cf0', '#ffd75e'], sist = LANDAR.length - 1;
const reducera = matchMedia('(prefers-reduced-motion: reduce)');
const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), ut = u => 1 - (1 - u) ** 3, over = u => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;      // over = lite för långt och tillbaka
const procent = i => `+${SPRAK.procent(Math.round(BONUS * 100 * (i + 1) / LANDAR.length))}`;
const ny = (klass, stil = '', inuti = '') => { const e = document.createElement('i'); e.className = klass; e.style.cssText = stil; e.innerHTML = inuti; e.setAttribute('aria-hidden', 'true'); return e; };
let slutar = 0;

function folj(el, f) {
  if (!f.forsta || !(f.forsta.utan > 0) || f.forsta.utan >= f.pris) return null;
  const lugn = reducera.matches, ruta = el.querySelector('.varde'), fisk = el.querySelector('.fv-fish');
  const L = window.Regnbonus.lapp(el, procent(sist), TXT`${Math.round(BONUS * 100)} procent mer för en ny art`, 'ab-lapp'), { lapp: lappen, plats, tal } = L;
  const folie = ny('ab-folie', '', '<i><i></i></i>'), skimmer = folie.firstChild; ruta.prepend(folie); ruta.classList.add('rb-ruta');
  let nar = null, klar = false, styrka = 0; const flyger = [];

  function skimra(till, ms) { skimmer.animate([{ opacity: styrka }, { opacity: till }], { duration: ms, easing: 'ease-out', fill: 'forwards' }); styrka = till; }
  // stjärna i slår ner i lappen: en femtedel av bonusen till, och prisrutan skimrar mer. Den sista är kortet
  function landa(i) {
    const stor = i === sist;
    tal.textContent = procent(i); L.visa();
    if (!i) plats.animate([{ transform: 'scale(0) rotate(-20deg)' }, { transform: 'scale(1.16) rotate(-3deg)', offset: .55 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
    else plats.animate([{ transform: `scale(${stor ? .7 : .88})` }, { transform: `scale(${stor ? 1.36 : 1.13}) rotate(${stor ? -5 : i % 2 ? 2 : -2}deg)`, offset: .3 }, { transform: 'none' }], { duration: stor ? 620 : 200, easing: 'ease-out' });
    skimra((i + 1) / LANDAR.length, stor ? 120 : 180);
    const r = plats.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    window.SPEL.burst(x, y, stor ? 18 : 5, { farger: stor ? LILA : GULD, form: 'gnista', fart: stor ? 9 : 5, upp: 2, g: .2, st: 5.5, liv: stor ? 42 : 24 });
    window.SPEL.burst(x, y, stor ? 20 : 3, { farger: GULD, form: 'stjarna', fart: stor ? 9 : 5, upp: stor ? 2.5 : 1.5, g: .1, st: stor ? 10 : 7, liv: stor ? 62 : 30 });
    window.SPEL.LJ.artkort(stor ? 'slar' : 'stjarna', i);
    if (!stor) return;
    klar = true; slutar = performance.now() + 500; L.klar(); for (const d of flyger) d.remove();
    ruta.animate([{ transform: 'none' }, { transform: 'translateY(4px) scale(.98)', offset: .25 }, { transform: 'translateY(-1px)', offset: .65 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });      // slaget känns i hela rutan
    setTimeout(() => { if (el.isConnected) skimra(0, 1100); }, 480);
  }

  function starta() {
    const e = el.getBoundingClientRect(), r = ruta.getBoundingClientRect(), l = lappen.getBoundingClientRect(), tagg = el.querySelector('.tagg.ny-art'), t = (tagg || fisk || ruta).getBoundingClientRect();
    const stl = klamp(Math.min(e.width, e.height) / 390, .72, 1.45), b = 120 * stl, h = 88 * stl, rx = b * .7, ry = h * .82, halv = rx * Math.sin(VINKLAR[1] * Math.PI / 180) + 16 * stl;
    const T = LANDAR[sist], x0 = t.left + t.width / 2, y0 = t.top + t.height / 2, x = klamp(r.left + r.width / 2, e.left + halv + 4, e.right - halv - 4), y = Math.max(e.top + ry + 20 * stl, r.top - h * .46), tx = l.left + l.height * .6, ty = l.top + l.height * .45;
    slutar = performance.now() + T + 400;
    const sen = (ms, fn) => setTimeout(() => { if (!klar && el.isConnected) fn(); }, ms), lagg = (d, px, py) => { d.style.left = px - e.left + 'px'; d.style.top = py - e.top + 'px'; el.append(d); flyger.push(d); return d; };
    window.SPEL.LJ.artkort('ut');
    if (tagg) { tagg.animate([{ transform: 'rotate(-3deg)' }, { transform: 'rotate(-6deg) scale(.88)', offset: .22 }, { transform: 'rotate(-1deg) scale(1.2)', offset: .5 }, { transform: 'rotate(-3deg)' }], { duration: 380, easing: 'ease-out' }); window.SPEL.burst(x0, y0, 10, { farger: GULD, form: 'gnista', fart: 6, upp: 1, g: .1, st: 5.5, liv: 30 }); }

    // skenet bakom kortet när fisken kommer fram
    const sken = lagg(ny('ab-sken', `--b:${b}px`, '<i></i>'), x, y);
    sken.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.15)', offset: .22 }, { opacity: 1, transform: 'scale(1)', offset: .66 }, { opacity: 0, transform: 'scale(.6)' }], { duration: T - SYNS + 40, delay: SYNS - 40, fill: 'both' });

    // samlarkortet. Hela resan är en enda animation: kastas ut ur lappen "Ny i indexet!" i en båge, snurrar ett varv med baksidan fram, vänds, svävar, tar sats och slår ner
    const kort = lagg(ny('ab-kort', `--b:${b}px;--h:${h}px`, '<i class="ab-sida ab-bak"><svg viewBox="-34 -56 68 112"><path d="M-21-21A21 21 0 1 1 16.2-7.6Q0 2 0 14"/><circle cy="39" r="11"/></svg></i><i class="ab-sida ab-fram"><i class="ab-bild"></i><i class="ab-glans"></i><i class="ab-blixt"></i></i><i class="ab-stjarna ab-topp"></i>'), x, y);
    const bild = new Image(); bild.src = window.SPEL.SP[f.sp].img; bild.alt = ''; bild.draggable = false; kort.querySelector('.ab-bild').append(bild);
    const ram = [], lage = (ms, dx, dy, k, ry, rz = 0, easing = 'linear') => ram.push({ transform: `translate(${dx}px,${dy}px) perspective(${b * 5}px) rotate(${rz}deg) rotateY(${ry}deg) scale(${k})`, offset: Math.min(1, ms / T), easing });
    for (let i = 0; i <= 12; i++) { const u = i / 12, g = ut(u), kvar = 1 - g; lage(FRAMME * u, (x0 - x) * kvar, (y0 - y) * kvar - Math.sin(Math.PI * g) * 34 * stl, .16 + .84 * over(u), -180 - 62 * Math.sin(Math.PI * g), -360 * kvar); }
    lage(FRAMME + 34, 0, 0, .97, -180, -5); lage(FRAMME + 68, 0, 0, .95, -180, 5); lage(VANDS, 0, 0, .92, -184, 0, 'cubic-bezier(.45,0,.7,.6)');      // darrar till innan det vänds
    lage(SYNS, 0, -9 * stl, 1.22, -90, 3, 'cubic-bezier(.2,.5,.4,1)'); lage(VANT - 60, 0, -4 * stl, 1.16, 16, -2, 'ease-in-out'); lage(VANT + 40, 0, 0, 1, -7, 0, 'ease-in-out'); lage(LANDAR[1], 0, -2 * stl, 1.02, 7, 1, 'ease-in-out');
    const sats = T - 260; lage(sats, 0, 0, 1, -4, 0, 'cubic-bezier(.3,0,.5,1)'); lage(T - 115, (x - tx) * .16, -17 * stl, 1.2, 0, 7, 'cubic-bezier(.6,0,.95,.6)'); lage(T, tx - x, ty - y, l.height * .7 / h, 0, -6);
    const slaget = kort.animate(ram, { duration: T, fill: 'both' });
    kort.querySelector('.ab-blixt').animate([{ opacity: 1 }, { opacity: .85, offset: .3 }, { opacity: 0 }], { duration: 270, delay: SYNS, fill: 'both' }); kort.querySelector('.ab-glans').animate([{ transform: 'translateX(-130%)' }, { transform: 'translateX(130%)' }], { duration: 520, delay: VANT - 40, fill: 'both', easing: 'ease-in-out' });
    kort.querySelector('.ab-topp').animate([{ transform: 'translate3d(0,60%,1px) scale(0) rotate(-120deg)' }, { transform: 'translate3d(0,0,1px) scale(1.3) rotate(8deg)', offset: .7 }, { transform: 'translate3d(0,0,1px)' }], { duration: 230, delay: SYNS + 160, fill: 'both', easing: 'ease-out' });
    sen(SYNS - 20, () => {
      window.SPEL.LJ.artkort('vands'); if (fisk) fisk.animate([{ scale: 1 }, { scale: 1.08, offset: .35 }, { scale: 1 }], { duration: 420, easing: 'ease-out' });
      for (let i = 0; i < 14; i++) { const v = Math.PI * 2 * i / 14; window.SPEL.burst(x + Math.cos(v) * b * .5, y + Math.sin(v) * h * .5, 1, { farger: i % 2 ? LILA : GULD, form: i % 3 ? 'gnista' : 'stjarna', vinkel: v, spridning: .5, fart: 8, upp: .8, g: .08, st: 7, liv: 46 }); }
    });

    // de fyra stjärnorna: ut ur kortet till sin plats i bågen, och sedan ner i lappen
    nar = VINKLAR.map((v, i) => {
      const a = v * Math.PI / 180, sx = x + Math.sin(a) * rx, sy = y - Math.cos(a) * ry, start = SYNS + 60 + i * 28, D = LANDAR[i] - start, p = ms => (D - FALL + ms) / D, dx = tx - sx, dy = ty - sy;
      return lagg(ny('ab-stjarna', `--st:${25 * stl}px`), sx, sy).animate([
        { transform: `translate(${(x - sx) * .7}px,${(y - sy) * .7}px) scale(0) rotate(-200deg)`, offset: 0, easing: 'ease-out' }, { transform: `scale(1.25) rotate(${v * .3 + 12}deg)`, offset: Math.min(.8 * p(0), 150 / D) }, { transform: `rotate(${v * .3}deg)`, offset: Math.min(.95 * p(0), 220 / D) },
        { transform: `rotate(${v * .3}deg)`, offset: p(0), easing: 'cubic-bezier(.3,0,.5,1)' }, { transform: `translate(${Math.sin(a) * 9 * stl}px,${-10 * stl}px) scale(1.2) rotate(${v * .5}deg)`, offset: p(85), easing: 'cubic-bezier(.6,0,.95,.6)' }, { transform: `translate(${dx}px,${dy}px) scale(.6) rotate(${v < 0 ? 200 : -200}deg)`, offset: 1 },
      ], { duration: D, delay: start, fill: 'both' });
    }).concat(slaget).map((a, i) => a.finished.then(() => { a.effect.target.remove(); if (!klar && el.isConnected) landa(i); }).catch(() => {}));
  }
  return {
    grund: f.forsta.utan, antal: LANDAR.length, ms: i => i === sist ? 320 : 85,
    // väntar tills stjärna i har slagit ner. Den första gången far kortet ut
    droppe(i) { if (!nar) starta(); return nar[i]; },
    // man har tryckt på Behåll eller Sälj, eller vill ha mindre rörelse: hela bonusen direkt
    klar() {
      if (klar) return;
      if (lugn) { klar = true; tal.textContent = procent(sist); L.visa(); L.klar(); return; }
      landa(sist);
    },
  };
}

window.Artbonus = { BONUS, ge, folj, get igang() { return performance.now() < slutar; } };      // igang: kortet flyger just nu (bakomKort i bat.js)
})();
