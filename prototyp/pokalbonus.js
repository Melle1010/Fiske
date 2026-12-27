// ================= POKALBONUSEN PÅ FÅNGSTKORTET: pokalerna slår ner i priset =================
// Varje pokal gör alla fiskar man fångar värda 5 % mer (samlingar.js), och här syns det. Priset räknas först upp till vad fisken är värd utan
// pokalerna. Sedan ställer sig spelarens egna pokaler i en krona ovanför prisrutan och slår ner en i taget: var och en höjer lappen bredvid
// ordet Värd med 5 % och lyfter priset en bit. Världspokalerna (varld.js) kommer sist. Har man inga pokaler händer ingenting.
//
//   folj(el, f)    till raknaPris i app.js. f.pokal = { utan, lista } sätts när fisken nappar (medBonusar i app.js): priset utan pokalerna,
//                  och pokalerna man hade då (Samlingar.bonusar)
//   igang          pokalerna flyger just nu. Under tiden vilar 3D-vyn bakom kortet (bakomKort i bat.js)
(() => {
const { performance, setTimeout, clearTimeout } = window.KORTKLOCKA || window;      // går fortare när man trycker på skärmen (kortklocka.js)
const FART = 1.4, tid = ms => ms / FART;                  // Melvin 2026-12-25: 40 % snabbare. Alla tider här nere är skrivna i den gamla farten och går genom tid()
const UPP = tid(300), STEG = tid(26), VANTA = tid(120), SLAG = tid(210);      // ms: en pokal ställer sig i kronan, tiden till nästa, kronan står still, och en pokal slår ner
const TAKT = tid(170), FORT = .84, MINST = tid(74), SIST = tid(130);          // tiden till nästa slag, som krymper för varje pokal men aldrig under MINST. Den sista låter vänta på sig lite
const GULD = ['#ffffff', '#fff1a8', '#f7c948', '#e5a910'];
const reducera = matchMedia('(prefers-reduced-motion: reduce)');
const klamp = (x, a, b) => Math.max(a, Math.min(b, x));
let slutar = 0;

// platsen i kronan för varje pokal: de slår ner utifrån och in, varannan från vänster och höger, och den sista står högst upp i mitten
const platser = n => Array.from({ length: n }, (_, i) => i % 2 ? n - 1 - (i - 1) / 2 : i / 2);

function folj(el, f) {
  const p = f.pokal, mal = f.lycka || f.regn || f.pris; if (!p || !p.lista.length || p.utan >= mal) return null;
  const n = p.lista.length, sist = n - 1, lugn = reducera.matches, ruta = el.querySelector('.varde'), mork = !!el.querySelector('.fangst.ljus');
  let sjo = 1, varld = 1; const mer = p.lista.map(x => { if (x.varld) varld += x.mer; else sjo += x.mer; return sjo * varld - 1; });      // hur mycket mer efter varje pokal
  const procent = i => `+${SPRAK.procent(Math.round(mer[i] * 100))}`;
  const L = window.Regnbonus.lapp(el, procent(sist), TXT`${Math.round(mer[sist] * 100)} procent mer för dina pokaler`, 'pb-lapp'), { lapp: lappen, plats, tal } = L;
  const ljus = document.createElement('span'); ljus.className = 'pb-ljus'; ljus.setAttribute('aria-hidden', 'true'); ljus.innerHTML = '<i><i></i></i>'; ruta.prepend(ljus); ruta.classList.add('pb-ruta');
  const stralar = ljus.firstChild, bilder = p.lista.map(x => { const b = new Image(); b.src = x.bild; b.alt = ''; b.draggable = false; return b; });      // hämtas medan priset räknas upp

  let nar = null, klar = false, styrka = 0; const krona = [];
  const landar = [UPP + STEG * sist + VANTA + (n === 1 ? tid(90) : 0) + SLAG]; for (let i = 1; i < n; i++) landar.push(landar[i - 1] + Math.max(MINST, TAKT * FORT ** (i - 1)) + (i === sist ? SIST : 0));

  function lys(till, ms) { stralar.animate([{ opacity: styrka, transform: `scale(${.55 + styrka * .45})` }, { opacity: till, transform: `scale(${.55 + till * .45})` }], { duration: ms, easing: 'ease-out', fill: 'forwards' }); styrka = till; }
  // pokal i slår ner: 5 % till på lappen, och strålarna i prisrutan växer
  function landa(i) {
    const stor = i === sist, k = (i + 1) / n;
    tal.textContent = procent(i); L.visa();
    if (!i && !stor) plats.animate([{ transform: 'scale(0) rotate(-16deg)' }, { transform: 'scale(1.16) rotate(-3deg)', offset: .55 }, { transform: 'none' }], { duration: tid(320), easing: 'ease-out' });
    else plats.animate([{ transform: `scale(${stor ? .72 : .86})` }, { transform: `scale(${stor ? 1.34 : 1.14}) rotate(${stor ? -4 : i % 2 ? 2 : -2}deg)`, offset: .3 }, { transform: 'none' }], { duration: tid(stor ? 620 : 220), easing: 'ease-out' });
    if (lugn) { L.klar(); return; }
    lys(.35 + .65 * k, tid(160));
    const r = plats.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    window.SPEL.burst(x, y, stor ? 16 : 5, { farger: GULD, form: 'gnista', fart: stor ? 8 : 5, upp: 2, g: .2, st: 5, liv: stor ? 40 : 24 });
    window.SPEL.burst(x, y, stor ? 14 + n : 2, { farger: GULD, form: 'stjarna', fart: stor ? 8 : 5, upp: 1.5, g: .1, st: stor ? 10 : 7, liv: stor ? 58 : 30 });
    window.SPEL.LJ.pokalslag(i, n);
    if (stor) { klar = true; L.klar(); setTimeout(() => { if (el.isConnected) lys(0, tid(1000)); }, tid(420)); }
  }
  // kronan: pokalerna står i en båge ovanför prisrutan, lutade utåt. Den flyttas inåt om den inte ryms på skärmen
  function starta() {
    const e = el.getBoundingClientRect(), r = ruta.getBoundingClientRect(), stl = klamp(Math.min(e.width, e.height) / 390, .72, 1.45), b = stl * (n === 1 ? 78 : n <= 3 ? 64 : n <= 5 ? 57 : n <= 8 ? 50 : 42), h = b * 440 / 360;
    const vid = Math.min(140, 40 * sist), rx = Math.max(r.width * .5, 74 * stl) + b * .34, ry = r.height * .5 + h * .56 + (n > 5 ? 20 : n > 1 ? 6 : 2) * stl, halv = sist ? rx * Math.sin(Math.min(90, vid / 2) * Math.PI / 180) + b * .5 : b * .5;
    const mx = klamp(r.left + r.width / 2, e.left + halv + 4, e.right - halv - 4), my = r.top + r.height * .5, l = lappen.getBoundingClientRect(), tx = l.left + l.height * .62, ty = l.top + l.height * .45;
    slutar = performance.now() + landar[sist] + tid(400);
    nar = platser(n).map((pl, i) => {
      const v = sist ? -vid / 2 + vid * pl / sist : 0, x = mx + Math.sin(v * Math.PI / 180) * rx, y = Math.max(e.top + h * .55, my - Math.cos(v * Math.PI / 180) * ry), stor = i === sist, d = document.createElement('div');
      d.className = mork ? 'pb-pokal pb-ljusa' : 'pb-pokal'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = `left:${x - e.left}px;top:${y - e.top}px;width:${b}px;height:${h}px;margin:${-h / 2}px 0 0 ${-b / 2}px;z-index:${stor ? 9 : 8};--sken:${n > 5 ? .55 : 1}`; d.append(bilder[i]); el.append(d); krona.push(d);
      const lut = v * .3, ut = `rotate(${lut}deg)`, dx = tx - x, dy = ty - y, sx = Math.sin(v * Math.PI / 180) * b * .16, sy = -Math.cos(v * Math.PI / 180) * b * .2, hopp = stor && sist ? 1.42 : 1.16;
      d.animate([{ transform: `translate(${(mx - x) * .7}px,${r.top - y}px) rotateY(-300deg) scale(.05)`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: `translate(0,${-b * .12}px) ${ut} rotateY(0) scale(1.12)`, opacity: 1, offset: .72 }, { transform: ut, opacity: 1 }], { duration: UPP, delay: STEG * pl, easing: 'ease-out', fill: 'both' });
      const ner = SLAG + (stor && sist ? tid(60) : 0);      // tar sats utåt och slår ner i lappen, där den blir den lilla pokalen
      return d.animate([{ transform: ut, easing: 'cubic-bezier(.3,0,.5,1)' }, { transform: `translate(${sx}px,${sy}px) rotate(${lut * 1.6}deg) scale(${hopp})`, offset: .42, easing: 'cubic-bezier(.6,0,.95,.6)' }, { transform: `translate(${dx}px,${dy}px) rotate(${lut * -.6}deg) scale(${l.height * .75 / h})` }], { duration: ner, delay: landar[i] - ner, fill: 'forwards' })
        .finished.then(() => { d.remove(); if (!klar && el.isConnected) landa(i); }).catch(() => {});
    });
  }
  return {
    grund: p.utan, antal: n, del: i => mer[i] / mer[sist], ms: i => i === sist ? tid(320) : klamp(landar[i + 1] - landar[i] - tid(20), tid(60), tid(160)),
    droppe(i) { if (!nar) starta(); return nar[i]; },
    // man har tryckt på Behåll eller Sälj, eller vill ha mindre rörelse: hela bonusen direkt
    klar() { if (klar) return; klar = true; slutar = 0; for (const d of krona) d.remove(); landa(sist); },
  };
}

window.Pokalbonus = { folj, get igang() { return performance.now() < slutar; } };
})();
