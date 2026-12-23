// ================= KASTA, VÄNTA och den gula fiskknappen går mjukt över i varandra (Melvin 2026-12-23) =================
// Förr hoppade knappen från det ena utseendet till det andra. Nu ligger en kopia av hur den såg ut kvar och tonas bort, medan både kopian och
// den nya knappen rör sig från den gamla platsen till den nya:
//   Kasta -> Vänta   ordet kastas iväg uppåt, och den gröna knappen sjunker ner och blir till glas i samma takt som flikarna glider undan
//   Vänta -> napp    glaset rycks ner som ett flöte, och den gula knappen slår upp ur det med fisken i ett hopp
//   napp -> Vänta    för sent: fisken dyker och det gula rinner av
//   napp -> borta    man drog: fisken far upp ur knappen
//   Vänta -> Kasta   man slutade fiska: samma väg tillbaka
// Bara translate, scale, rotate och opacity rörs, så grafikkortet sköter allt även när 3D-vyn har mycket att göra. Den riktiga knappen är på plats
// och går att trycka på hela tiden, kopian släpper igenom alla tryck.
// KNAPPBYTE.byt(andra)  kör andra(), som ändrar knappen, och spelar övergången dit (bat.js ritaKnapp och pov3d.js fritt)
// KNAPPBYTE.pagar       sant medan en övergång spelas
(() => {
const knapp = document.getElementById('batKasta'), lugn = matchMedia('(prefers-reduced-motion:reduce)');
if (!knapp || !knapp.animate || !document.timeline) return;
const LIKT = ['left', 'top', 'width', 'height', 'color', 'fontSize', 'textShadow', 'boxShadow', 'border', 'backgroundColor', 'backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat'];      // läses av, för en del kommer från klasser på body
const TILL = 'cubic-bezier(.4,0,.2,1)', UT = 'cubic-bezier(.2,.7,.3,1)', STUDS = 'cubic-bezier(.3,1.5,.5,1)';      // TILL är flikarnas kurva i bat.css
let nu = null;      // övergången som spelas: { tid, fran, rorelser }

const lage = () => ['kasta', 'vantar', 'napp'].find(l => knapp.classList.contains(l)) || '';
// knappens plats utan rörelser: mitten och bredden (null när båtvyn är gömd)
function plats() { const s = getComputedStyle(knapp), d = parseFloat(s.width), x = parseFloat(s.left), y = parseFloat(s.top); return d > 0 && x === x && y === y ? { x: x + d / 2, y: y + d / 2, d } : null; }
// hur knappen ser ut just nu, även mitt i en rörelse
function ta() {
  const l = lage(), p = plats(); if (!l || !p) return null;
  const s = getComputedStyle(knapp), r = knapp.getBoundingClientRect(), el = knapp.cloneNode(true);      // (båtvyn börjar i skärmens hörn, så r går att jämföra med platsen)
  el.removeAttribute('id'); el.setAttribute('aria-hidden', 'true'); el.tabIndex = -1; el.classList.add('knapp-spok');
  for (const e of LIKT) el.style[e] = s[e];
  const ringar = knapp.getAnimations({ subtree: true }).filter(a => a.animationName && a.effect.pseudoElement).map(a => [a.effect.pseudoElement, a.animationName, a.currentTime]);
  return { el, lage: l, p, syns: { x: r.left + r.width / 2, y: r.top + r.height / 2, d: r.width }, alfa: +s.opacity, ringar };
}
function stada() { if (!nu) return; for (const a of nu.rorelser) a.cancel(); if (nu.fran) nu.fran.el.remove(); nu = null; }

// från p, där elementet ligger, till hur det ska synas i q
const flytt = (p, q, k = 1, dy = 0) => ({ translate: `${q.x - p.x}px ${q.y - p.y + dy}px`, scale: String(q.d / p.d * k) });
const ordet = (x, y, v, k, opacity) => ({ translate: `${x}px ${y}px`, rotate: v + 'deg', scale: String(k), opacity });
function spela(f, till, ny) {
  const gammal = f.el, bort = !ny, d = f.p.d, r = [], a = (e, bilder, duration, val) => { const x = e.animate(bilder, { duration, fill: 'both', ...val }); r.push(x); return x; };
  const nyText = knapp.firstElementChild, gText = gammal.firstElementChild, S = f.syns, start = flytt(f.p, S), alfa = f.alfa, slag = f.lage + '>' + till;
  if (slag === 'vantar>napp') knapp.before(gammal); else knapp.after(gammal);      // det gula slår upp framför glaset, annars tonas det gamla bort framför det nya
  for (const x of gammal.getAnimations({ subtree: true })) { const t = f.ringar.find(o => o[0] === x.effect.pseudoElement && o[1] === x.animationName); if (t) x.currentTime = t[2]; }      // strålarna på guldplatsen fortsätter där de var
  if (lugn.matches) { a(gammal, [{ ...start, opacity: alfa }, { ...start, opacity: 0 }], 180); return r; }
  if (bort) {
    if (f.lage !== 'napp') { a(gammal, [{ ...start, opacity: alfa }, { ...start, opacity: 0 }], 220, { easing: 'ease-out' }); return r; }
    a(gammal, [{ ...start, opacity: alfa }, { ...flytt(f.p, S, .92), opacity: 1, offset: .25 }, { ...flytt(f.p, S, 1.05), opacity: 0 }], 380);
    a(gText, [ordet(0, 0, 0, 1, 1), { ...ordet(-d * .02, d * .05, -4, .96, 1), offset: .2, easing: UT }, ordet(d * .05, -d * .6, -34, 1, 1)], 380);
    return r;
  }
  const slut = flytt(f.p, ny), hit = flytt(ny, S), D = ny.d;
  if (slag === 'vantar>napp') {
    a(gammal, [{ ...start, opacity: alfa }, { ...flytt(f.p, S, .88, d * .08), opacity: 1, offset: .3 }, { ...flytt(f.p, { ...ny, d: S.d }, 1.2), opacity: 0 }], 280, { easing: UT });
    a(gText, [{ opacity: 1 }, { opacity: 0 }], 130);
    a(knapp, [flytt(ny, S, .3, d * .07), { translate: '0 0', scale: '1' }], 440, { delay: 50, easing: STUDS });
    a(knapp, [{ opacity: 0 }, { opacity: 1 }], 60, { delay: 50 });
    a(nyText, [ordet(-D * .13, D * .3, -44, .55, 1), { ...ordet(D * .02, -D * .1, 9, 1.08, 1), offset: .48, easing: 'ease-in-out' }, ordet(0, 0, 0, 1, 1)], 560, { delay: 50, easing: UT });
    return r;
  }
  // allt annat: samma väg för båda, och det gamla tonas bort
  const tid = 460, upp = slag === 'vantar>kasta' ? -1 : 1;
  a(gammal, [{ ...start, easing: TILL }, slut], tid); a(gammal, [{ opacity: alfa }, { opacity: 0 }], tid * .8, { easing: 'cubic-bezier(.4,0,.5,1)' });
  a(knapp, [{ ...hit, easing: TILL }, { translate: '0 0', scale: '1' }], tid);
  if (f.lage === till) return r;      // samma ord, bara ett annat utseende
  if (f.lage === 'napp') a(gText, [ordet(0, 0, 0, 1, 1), ordet(d * .12, d * .34, 46, .6, 0)], 240, { easing: 'cubic-bezier(.4,0,.8,.6)' });
  else a(gText, [ordet(0, 0, 0, 1, 1), ordet(0, -d * .34 * upp, -6 * upp, .8, 0)], 210, { easing: UT });
  a(nyText, [ordet(0, D * .2 * upp, 0, .9, 0), ordet(0, 0, 0, 1, 1)], 300, { delay: f.lage === 'napp' ? 220 : 150, easing: UT });
  return r;
}
function byt(andra) {
  // knappen (bat.js) och body.fritt (pov3d.js) ändras var för sig i samma bild: utgå från det som syntes innan, och räkna om vart den ska
  const tid = document.timeline.currentTime, igen = nu && nu.tid === tid, fran = igen ? nu.fran : ta();
  andra();
  stada();
  const till = lage(), ny = till ? plats() : null; nu = { tid, fran, rorelser: [] };
  if (!fran || till && !ny || fran.lage === till && ['x', 'y', 'd'].every(k => Math.abs(fran.p[k] - ny[k]) < .5)) return;      // dyker upp ur intet, eller har inte flyttat sig (t.ex. en annan sorts fiskeplats)
  const denna = nu; nu.rorelser = spela(fran, till, ny);
  Promise.all(nu.rorelser.map(a => a.finished)).then(() => { if (nu === denna) stada(); }, () => {});      // avbruten: nästa övergång har redan tagit över
}
window.KNAPPBYTE = { byt, get pagar() { return !!nu && nu.rorelser.length > 0; } };
})();
