// ================= EN ENDA PROCENT: flera bonusar på samma fisk smälter ihop på fångstkortet =================
// Melvin 2026-12-23: är fisken mer värd av flera skäl (pokaler, område, Lyckopriser, regn) ska alla lapparna, när var och en har spelat klart,
// förvandlas till en enda som visar den totala procenten, med en snygg animation. Det händer så fort det är två eller fler.
//
// Lapparna lyfter ur prisrutan och ställer sig i en ring ovanför den, så att man hinner läsa alla. Ringen snurrar fortare och fortare och dras ihop
// tills de smälter ihop i ett sken. Ur skenet kommer en grön lapp som räknar upp till totalen och slår ner bredvid ordet Värd. Kanten på den har en
// färg från varje bonus.
//
//   folj(el)    till raknaPris i app.js, när alla bonusarna har lagt sina lappar (Regnbonus.lapp). null = färre än två, då händer ingenting
//     spela()   förvandlingen. Löftet är klart när totalen har landat
//     klar()    man har tryckt på Behåll eller Sälj, eller vill ha mindre rörelse: totalen direkt. true = den stod inte redan där
// Totalen räknas ut från procenten på lapparna. Bonusarna läggs på varandra, så +10 %, +20 % och +20 % blir +58 %, precis så mycket som priset har stigit.
// En ny bonus behöver alltså inte göra något mer än att använda Regnbonus.lapp().
(() => {
const LYFT = 340, STEG = 45, LAS = 170, SNURR = 500;       // ms: en lapp flyger till sin plats i ringen, tiden till nästa, ringen står still så att man hinner läsa, och snurren
const RAKNA = 380, HALL = 150, DYK = 230, VARV = 1.4;      // ms: totalen räknas upp, står still och slår ner. Hur många varv ringen snurrar
const reducera = matchMedia('(prefers-reduced-motion: reduce)');
const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), mjuk = u => u * u * (3 - 2 * u), over = u => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;      // over = lite för långt och tillbaka
const text = p => `+${p.toLocaleString('sv-SE')}\u00a0%`, tal = t => +t.replace(/\D/g, '');
const ny = (klass, inuti = '') => { const e = document.createElement('div'); e.className = klass; e.setAttribute('aria-hidden', 'true'); e.innerHTML = inuti; return e; };

// lappens tydligaste färg: den som är både mättad och ljus av alla färger den är ritad med
function farg(plats) {
  const s = getComputedStyle(plats); let bast = '#ffd75e', mest = 0;
  for (const c of `${s.backgroundColor} ${s.backgroundImage} ${s.boxShadow}`.match(/rgba?\([^)]+\)/g) || []) {
    const [r, g, b, a = 1] = c.match(/[\d.]+/g).map(Number), m = a < .6 ? 0 : (Math.max(r, g, b) - Math.min(r, g, b)) / 255; if (m > mest) { mest = m; bast = `rgb(${r},${g},${b})`; }
  }
  return bast;
}

function folj(el) {
  const rad = el.querySelector('.rb-rad'), delar = rad ? [...rad.lappar] : []; if (delar.length < 2) return null;
  const procent = delar.map(l => tal(l.hela)), total = Math.round((procent.reduce((x, p) => x * (1 + p / 100), 1) - 1) * 100);
  const ruta = el.querySelector('.varde'), farger = delar.map(l => farg(l.firstChild));
  let L = null, klar = false, slut = null; const flyger = [];

  // byter ut alla lapparna mot den enda. Den ligger på sin plats direkt men syns inte förrän den har slagit ner
  function byt() {
    for (const l of rad.lappar.splice(0)) l.remove();
    L = window.Regnbonus.lapp(el, text(total), `${total} procent mer sammanlagt`, 'su-lapp su-vantar'); kant(L.plats); L.visa();
  }
  const kant = plats => plats.style.setProperty('--kant', `conic-gradient(from -60deg,${[...farger, farger[0]].join()})`);
  function framme() { klar = true; for (const e of flyger) e.remove(); L.lapp.classList.remove('su-vantar'); L.klar(); }
  // en lös kopia av en lapp, lika stor som lappen är på kortet (som kan vara krympt, se passa i app.js)
  function los(lapp, visar, klass = '') {
    const s = getComputedStyle(lapp), k = ruta.getBoundingClientRect().width / ruta.offsetWidth, d = ny('su-los ' + klass), l = lapp.cloneNode(true);
    l.classList.remove('rb-liten', 'rb-bort', 'rb-klar', 'su-vantar'); l.classList.add('rb-pa'); l.style.cssText = ''; l.querySelector('.rb-tal').textContent = visar;
    d.style.fontSize = parseFloat(s.fontSize) * k + 'px'; d.append(l); el.append(d); flyger.push(d); return d;
  }

  function spela() {
    const e = el.getBoundingClientRect(), r = ruta.getBoundingClientRect(), stl = klamp(Math.min(e.width, e.height) / 390, .72, 1.45), n = delar.length;
    // varje lapp startar där den är nu. De som inte fick plats kommer fram ur den första som syns
    const mitten = l => { const b = l.firstChild.getBoundingClientRect(); return b.width ? [b.left + b.width / 2 - e.left, b.top + b.height / 2 - e.top, b.height] : null; };
    const fran = delar.map(mitten), forst = fran.find(Boolean), bitar = delar.map((l, i) => { const d = los(l, l.hela); return { d, b: d.offsetWidth, h: d.offsetHeight, fran: fran[i] || [forst[0], forst[1], 0] }; });
    byt(); const mal = mitten(L.lapp), summan = los(L.lapp, text(total), 'su-summa'), siffran = summan.querySelector('.rb-tal'), sb = summan.offsetWidth, sh = summan.offsetHeight; kant(summan.querySelector('.rb-plats')); siffran.style.minWidth = siffran.offsetWidth + 'px'; summan.style.visibility = 'hidden';
    // ringen: en liggande ellips ovanför prisrutan, stor nog för att lapparna ska få plats bredvid varandra, och inflyttad om den inte ryms på skärmen
    const stor = 30 * stl / bitar[0].h, bredast = Math.max(...bitar.map(x => x.b)) * stor, rx = Math.max(56 * stl, (bredast + 8 * stl) / [2, 1.73, 1.41][Math.min(n, 4) - 2]), ry = (n > 2 ? 34 : 26) * stl;
    const cx = klamp(r.left + r.width / 2 - e.left, rx + bredast / 2 + 4, e.width - rx - bredast / 2 - 4), cy = Math.max(ry + 20 * stl, r.top - e.top - (n > 2 ? ry * .75 : 8 * stl) - 20 * stl), start = Math.PI * (.5 + 1 / n);
    const sken = ny('su-sken'); sken.style.cssText = `left:${cx}px;top:${cy}px;--s:${stl}`; el.append(sken); flyger.push(sken);
    const SNURRAR = LYFT + STEG * (n - 1) + LAS, SMALTER = SNURRAR + SNURR, DYKER = SMALTER + RAKNA + HALL, SLUT = DYKER + DYK, lagst = Math.max(...procent), stigen = text(lagst);
    const LJ = window.SPEL.LJ, gnistor = (x, y, antal, o) => window.SPEL.burst(e.left + x, e.top + y, antal, o); let lyfta = 0, spar = 0, snurrat = false, smalt = false, visad = stigen, t0 = 0;
    const lagg = (d, b, h, x, y, k, vrid = 0) => { d.style.transform = `translate(${x - b / 2}px,${y - h / 2}px) rotate(${vrid}deg) scale(${k})`; };
    function smalta() {
      smalt = true; for (const x of bitar) x.d.remove(); summan.style.visibility = ''; siffran.textContent = visad; LJ.summa('smalter');
      sken.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(2.5)', opacity: 1, offset: .25 }, { transform: 'scale(3)', opacity: 0 }], { duration: 480, easing: 'ease-out', fill: 'forwards' });
      // gnistorna börjar runt om och far utåt, så att de aldrig täcker siffrorna
      for (let i = 0, antal = 10 + 2 * n; i < antal; i++) {
        const v = Math.PI * 2 * (i + Math.random() * .6) / antal, x = cx + Math.cos(v) * 52 * stl, y = cy + Math.sin(v) * 28 * stl, o = { farger: [farger[i % n], farger[i % n], '#ffffff'], vinkel: v, spridning: .5 };
        gnistor(x, y, 2, { ...o, form: 'gnista', fart: 9, upp: .8, g: .12, st: 6.5, liv: 44 }); gnistor(x, y, 1, { ...o, form: 'stjarna', fart: 8, upp: .8, g: .05, st: 9, liv: 58 });
      }
    }
    function rita() {
      if (klar) return; if (!el.isConnected) { slut(); return; }
      const nu = performance.now(), t = nu - t0;
      if (t < SMALTER) {
        const u = klamp((t - SNURRAR) / SNURR, 0, 1), vinkel = start + Math.PI * 2 * VARV * u ** 2.3, radie = 1 - u ** 3.2;
        if (u > 0 && !snurrat) { snurrat = true; LJ.summa('snurrar'); }
        const gnistrar = u > .12 && nu - spar > 26; if (gnistrar) spar = nu;
        bitar.forEach((x, i) => {
          const v = vinkel + Math.PI * 2 * i / n, px = cx + Math.cos(v) * rx * radie, py = cy - Math.sin(v) * ry * radie, w = klamp((t - STEG * i) / LYFT, 0, 1), f = over(w), g = mjuk(w), nara = 1 - .13 * Math.sin(v) * u * radie;      // nara = större när den är på väg förbi längst fram
          if (w > 0 && lyfta === i) { lyfta++; LJ.summa('lyfter', i); gnistor(x.fran[0], x.fran[1], 4, { farger: [farger[i], '#ffffff'], form: 'gnista', fart: 4, upp: 2, g: .1, st: 5, liv: 24 }); }
          lagg(x.d, x.b, x.h, x.fran[0] + (px - x.fran[0]) * f, x.fran[1] + (py - x.fran[1]) * f, (x.fran[2] / x.h + (stor - x.fran[2] / x.h) * g) * nara * (1 - .4 * u ** 4), Math.sin(w * Math.PI) * (i % 2 ? 7 : -7));
          if (gnistrar) gnistor(px, py, 1, { farger: [farger[i], farger[i], '#ffffff'], form: 'gnista', fart: 1.5, g: .02, st: 6.5, liv: 20 });
        });
        sken.style.opacity = u; sken.style.transform = `scale(${.2 + .8 * u * u})`;
      } else if (t < SLUT) {
        if (!smalt) smalta();
        const u = klamp((t - SMALTER) / RAKNA, 0, 1), d = klamp((t - DYKER) / DYK, 0, 1), s = 44 * stl / sh, in_ = over(klamp(u * 1.5, 0, 1)), ner = d * d;
        const nytt = text(Math.round(lagst + (total - lagst) * (1 - (1 - u) ** 2))); if (nytt !== visad) { visad = nytt; siffran.textContent = nytt; if (nu - spar > 45) { spar = nu; LJ.tick(); } }
        lagg(summan, sb, sh, cx + (mal[0] - cx) * ner, cy + (mal[1] - cy) * ner - Math.sin(Math.PI * d) * 12 * stl, s * (.25 + .75 * in_) * (1 + .1 * Math.sin(Math.PI * Math.min(1, d * 2))) * (1 - ner) + mal[2] / sh * ner, -5 * Math.sin(Math.PI * d));
      } else { landa(); return; }
      requestAnimationFrame(rita);
    }
    function landa() {
      framme(); LJ.summa('landar');
      L.plats.animate([{ transform: 'scale(1.24,.62)' }, { transform: 'scale(.94,1.18) rotate(-2deg)', offset: .3 }, { transform: 'scale(1.05,.96)', offset: .6 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
      for (const v of [Math.PI, 0]) gnistor(mal[0] + Math.cos(v) * sb * .4, mal[1], 7, { farger: [...farger, '#ffffff'], form: 'stjarna', vinkel: v, spridning: 1.6, fart: 6, upp: 1.5, g: .12, st: 7, liv: 40 });
      slut();
    }
    return new Promise(res => { slut = res; t0 = performance.now(); rita(); });
  }

  return {
    spela,
    klar() {
      if (klar) return false; if (!L) byt(); framme(); if (slut) slut();
      if (!reducera.matches) L.plats.animate([{ transform: 'scale(.5)' }, { transform: 'scale(1.22) rotate(-3deg)', offset: .45 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
      return true;
    },
  };
}

window.Summabonus = { folj };
})();
