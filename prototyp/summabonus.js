// ================= EN ENDA PROCENT: flera bonusar på samma fisk smälter ihop på fångstkortet =================
// Melvin 2026-12-23: är fisken mer värd av flera skäl (pokaler, ny art, område, Lyckopriser, regn) ska alla lapparna, när var och en har spelat klart,
// förvandlas till en enda som visar den totala procenten, med en snygg animation. Det händer så fort det är två eller fler.
// Melvin samma kväll: hur många olika saker det är ska ge lika många procent till. Blir tre saker 44 % ska det bli 47 %, och det hoppet ska komma
// precis när de slås ihop. Fisken blir värd det på riktigt. Alla pokaler räknas som en sak.
//
// Lapparna lyfter ur prisrutan och ställer sig i en ring ovanför den, så att man hinner läsa alla. Ringen snurrar fortare och fortare och dras ihop
// tills de smälter ihop i ett sken. Ur skenet kommer en grön lapp med totalen, och den hoppar upp en procent för varje bonus, i bonusens färg. Sedan
// slår den ner bredvid ordet Värd och lyfter priset det sista. Kanten på den har en färg från varje bonus.
//
//   ge(fiskar)   lägger på det extra när fiskarna är uppe, sist av bonusarna (bat.js, byte.js). f.ihop = { utan } är priset utan det. Det är bara till
//                animationen: visaFangst tar bort det igen, så det sparas aldrig
//   folj(el, f)  till raknaPris i app.js, sist i listan, när de andra bonusarna har lagt sina lappar (Regnbonus.lapp)
//   PER          så mycket mer för varje bonus, som andel av priset utan bonusar. balans/simulera.js läser den
// Totalen räknas ut från procenten på lapparna. Bonusarna läggs på varandra, så +10 %, +20 % och +20 % blir +58 %, och med tre bonusar +61 %. Det är
// precis så mycket som priset stiger. En ny bonus behöver använda Regnbonus.lapp(), och läggas till i priserna() här nedanför.
(() => {
const { performance, setTimeout, clearTimeout } = window.KORTKLOCKA || window;      // går fortare när man trycker på skärmen (kortklocka.js)
const LYFT = 340, STEG = 45, LAS = 170, SNURR = 500;       // ms: en lapp flyger till sin plats i ringen, tiden till nästa, ringen står still så att man hinner läsa, och snurren
const PER = .01, VANTA = 450;                              // ms: den sista bonusens lapp får studsa klart innan de lyfter
const FORST = 260, HOPP = 105, HALL = 300, DYK = 230, VARV = 1.4;      // ms: totalen visas, tiden mellan hoppen, sedan står den still och slår ner. Hur många varv ringen snurrar
const reducera = matchMedia('(prefers-reduced-motion: reduce)');
const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), mjuk = u => u * u * (3 - 2 * u), over = u => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;      // over = lite för långt och tillbaka
const text = p => `+${p.toLocaleString('sv-SE')}\u00a0%`, tal = t => +t.replace(/\D/g, '');
const ny = (klass, inuti = '') => { const e = document.createElement('div'); e.className = klass; e.setAttribute('aria-hidden', 'true'); e.innerHTML = inuti; return e; };

// priset innan var och en av fiskens bonusar, i den ordning de har lagts på. Det första är alltså priset utan bonusar
const priserna = f => [f.pokal && f.pokal.utan, f.forsta && f.forsta.utan, f.vatten && f.vatten.utan, f.lycka, f.regn].filter(x => x > 0);
function ge(fiskar) {
  for (const f of fiskar) { const p = priserna(f), utan = f.pris; if (p.length > 1) { f.ihop = { utan }; f.pris = Math.max(utan + 1, Math.round(utan + p[0] * PER * p.length)); } }      // minst en krona, även för den billigaste fisken
}

// ---------------- på fångstkortet ----------------
// lappens tydligaste färg: den som är både mättad och ljus av alla färger den är ritad med
function farg(plats) {
  const s = getComputedStyle(plats); let bast = '#ffd75e', mest = 0;
  for (const c of `${s.backgroundColor} ${s.backgroundImage} ${s.boxShadow}`.match(/rgba?\([^)]+\)/g) || []) {
    const [r, g, b, a = 1] = c.match(/[\d.]+/g).map(Number), m = a < .6 ? 0 : (Math.max(r, g, b) - Math.min(r, g, b)) / 255; if (m > mest) { mest = m; bast = `rgb(${r},${g},${b})`; }
  }
  return bast;
}

function folj(el, f) {
  const rad = el.querySelector('.rb-rad'), delar = rad ? [...rad.lappar] : []; if (delar.length < 2 || !f.ihop || f.ihop.utan >= f.pris) return null;
  const forst = Math.round((delar.reduce((x, l) => x * (1 + tal(l.hela) / 100), 1) - 1) * 100), total = forst + Math.round(delar.length * PER * 100);      // först = innan hoppen
  const ruta = el.querySelector('.varde'), farger = delar.map(l => farg(l.firstChild));
  let L = null, klar = false, slut = null, vantar = 0; const flyger = [];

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
    const fran = delar.map(mitten), synlig = fran.find(Boolean), bitar = delar.map((l, i) => { const d = los(l, l.hela); return { d, b: d.offsetWidth, h: d.offsetHeight, fran: fran[i] || [synlig[0], synlig[1], 0] }; });
    byt(); const mal = mitten(L.lapp), summan = los(L.lapp, text(total), 'su-summa'), siffran = summan.querySelector('.rb-tal'), sb = summan.offsetWidth, sh = summan.offsetHeight; kant(summan.querySelector('.rb-plats')); siffran.style.minWidth = siffran.offsetWidth + 'px'; summan.style.visibility = 'hidden';
    // ringen: en liggande ellips ovanför prisrutan, stor nog för att lapparna ska få plats bredvid varandra, och inflyttad om den inte ryms på skärmen
    const stor = 30 * stl / bitar[0].h, bredast = Math.max(...bitar.map(x => x.b)) * stor, rx = Math.max(56 * stl, (bredast + 8 * stl) / [2, 1.73, 1.41, 1.18][Math.min(n, 5) - 2]), ry = [26, 34, 34, 54][Math.min(n, 5) - 2] * stl;
    const cx = klamp(r.left + r.width / 2 - e.left, rx + bredast / 2 + 4, e.width - rx - bredast / 2 - 4), cy = Math.max(ry + 20 * stl, r.top - e.top - (n > 2 ? ry * .75 : 8 * stl) - 20 * stl), start = Math.PI * (.5 + 1 / n);
    const sken = ny('su-sken'); sken.style.cssText = `left:${cx}px;top:${cy}px;--s:${stl}`; el.append(sken); flyger.push(sken);
    const SNURRAR = LYFT + STEG * (n - 1) + LAS, SMALTER = SNURRAR + SNURR, HOPPAR = SMALTER + FORST, DYKER = HOPPAR + HOPP * (n - 1) + HALL, SLUT = DYKER + DYK;
    const LJ = window.SPEL.LJ, gnistor = (x, y, antal, o) => window.SPEL.burst(e.left + x, e.top + y, antal, o); let lyfta = 0, spar = 0, snurrat = false, smalt = false, hoppat = 0, t0 = 0;
    const lagg = (d, b, h, x, y, k, vrid = 0) => { d.style.transform = `translate(${x - b / 2}px,${y - h / 2}px) rotate(${vrid}deg) scale(${k})`; };
    function smalta() {
      smalt = true; for (const x of bitar) x.d.remove(); summan.style.visibility = ''; siffran.textContent = text(forst); LJ.summa('smalter');
      sken.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(2.5)', opacity: 1, offset: .25 }, { transform: 'scale(3)', opacity: 0 }], { duration: 480, easing: 'ease-out', fill: 'forwards' });
      // gnistorna börjar runt om och far utåt, så att de aldrig täcker siffrorna
      for (let i = 0, antal = 10 + 2 * n; i < antal; i++) {
        const v = Math.PI * 2 * (i + Math.random() * .6) / antal, x = cx + Math.cos(v) * 52 * stl, y = cy + Math.sin(v) * 28 * stl, o = { farger: [farger[i % n], farger[i % n], '#ffffff'], vinkel: v, spridning: .5 };
        gnistor(x, y, 2, { ...o, form: 'gnista', fart: 9, upp: .8, g: .12, st: 6.5, liv: 44 }); gnistor(x, y, 1, { ...o, form: 'stjarna', fart: 8, upp: .8, g: .05, st: 9, liv: 58 });
      }
    }
    // hopp i: en procent till för bonus i. Siffran trycks upp av den nya, och det sprutar i bonusens färg åt sidorna
    function hoppa(i) {
      const sista = i === n - 1; siffran.textContent = text(forst + Math.round((i + 1) * PER * 100)); LJ.summa('hoppar', i, n);
      siffran.animate([{ transform: 'translateY(.4em) scale(.85)', opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 95, easing: 'ease-out' });
      for (const v of [Math.PI, 0]) { gnistor(cx + Math.cos(v) * 48 * stl, cy, sista ? 7 : 5, { farger: [farger[i], farger[i], '#ffffff'], form: 'gnista', vinkel: v, spridning: 1.5, fart: 7 + i, upp: 1.2, g: .12, st: 6.5, liv: 34 }); if (sista) gnistor(cx + Math.cos(v) * 48 * stl, cy, 3 + n, { farger: [...farger, '#ffffff'], form: 'stjarna', vinkel: v, spridning: 2, fart: 8, upp: 1.5, g: .06, st: 9, liv: 54 }); }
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
        if (hoppat < n && t >= HOPPAR + HOPP * hoppat) hoppa(hoppat++);      // högst ett hopp per bildruta, så att alla syns även på en långsam telefon
        const d = klamp((t - DYKER) / DYK, 0, 1), s = 44 * stl / sh, in_ = over(klamp((t - SMALTER) / 190, 0, 1)), ner = d * d, sen = hoppat ? t - HOPPAR - HOPP * (hoppat - 1) : 1e3, stot = Math.exp(-sen / 70) * (hoppat === n ? .34 : .2);      // stöt = lappen slår ut i varje hopp, mest i det sista
        lagg(summan, sb, sh, cx + (mal[0] - cx) * ner, cy + (mal[1] - cy) * ner - Math.sin(Math.PI * d) * 12 * stl - stot * 16 * stl, s * (.25 + .75 * in_) * (1 + .05 * hoppat / n + stot + .1 * Math.sin(Math.PI * Math.min(1, d * 2))) * (1 - ner) + mal[2] / sh * ner, -5 * Math.sin(Math.PI * d) + stot * (hoppat % 2 ? -14 : 14));
      } else { landa(); return; }
      requestAnimationFrame(rita);
    }
    function landa() {
      framme(); LJ.summa('landar');
      L.plats.animate([{ transform: 'scale(1.24,.62)' }, { transform: 'scale(.94,1.18) rotate(-2deg)', offset: .3 }, { transform: 'scale(1.05,.96)', offset: .6 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
      for (const v of [Math.PI, 0]) gnistor(mal[0] + Math.cos(v) * sb * .4, mal[1], 7, { farger: [...farger, '#ffffff'], form: 'stjarna', vinkel: v, spridning: 1.6, fart: 6, upp: 1.5, g: .12, st: 7, liv: 40 });
      slut();
    }
    t0 = performance.now(); rita();
  }

  return {
    grund: f.ihop.utan, antal: 1,
    droppe: () => new Promise(res => { slut = res; vantar = setTimeout(() => { if (klar || !el.isConnected) res(); else spela(); }, VANTA); }),
    // man har tryckt på Behåll eller Sälj, eller vill ha mindre rörelse: totalen direkt
    klar() {
      if (klar) return; clearTimeout(vantar); if (!L) byt(); framme(); if (slut) slut();
      if (!reducera.matches) L.plats.animate([{ transform: 'scale(.5)' }, { transform: 'scale(1.22) rotate(-3deg)', offset: .45 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
    },
  };
}

window.Summabonus = { PER, ge, folj };
})();
