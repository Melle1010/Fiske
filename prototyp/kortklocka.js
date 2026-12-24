// ================= FÅNGSTKORTETS KLOCKA: ett tryck på skärmen spelar värdeanimationen 3,5 gånger så fort =================
// Melvin 2026-12-24: trycker man på skärmen medan värdet räknas upp ska animationen inte hoppas över, utan gå 250 % fortare. Då syns alla
// bonusarna fortfarande, och sedan ser man vad fisken är värd och kan välja Behåll eller Sälj. Trycker man en gång till medan det går fort hoppas resten
// över (visaFangst och raknaPris i app.js).
//
// Allt som visar värdet (raknaPris och raknaVikt i app.js, och bonusarna) går efter den här klockan i stället för den riktiga. Den går som vanligt tills
// snabba() anropas. En ny bonus behöver bara den här raden först i sin fil, och sedan kan den skrivas precis som vanligt:
//   const { performance, setTimeout, clearTimeout } = window.KORTKLOCKA || window;
// Animationerna i css och element.animate() inne i kortets lager snabbas på av sig själva. Det som går runt i all evighet (regnet, glittret) gör det inte.
//
//   snabba(el)   FORT gånger så fort i kortets lager el, tills vanlig() anropas eller kortet är borta
//   vanlig()     vanlig fart igen: hela priset är framme, eller så har man tryckt en gång till eller på en knapp
//   anim(ms, fn), vanta(ms)   som i app.js, men efter den här klockan
(() => {
const FORT = 3.5;
const riktig = window.performance, ko = new Map();
let fart = 1, bas = riktig.now(), sedan = bas, id = 0, kort = null;
const nu = () => bas + (riktig.now() - sedan) * fart;
const boka = x => { x.h = window.setTimeout(() => { ko.delete(x.id); x.fn(); }, Math.max(0, x.t - nu()) / fart); };
function byt(ny) { if (ny === fart) return; bas = nu(); sedan = riktig.now(); fart = ny; for (const x of ko.values()) { window.clearTimeout(x.h); boka(x); } }
// animationerna som redan är igång i kortet, och i varje bildruta även de som har kommit till sedan dess
function ratta(ny) { if (kort.getAnimations) for (const a of kort.getAnimations({ subtree: true })) if (a.playbackRate === (ny === 1 ? FORT : 1) && a.effect.getComputedTiming().endTime < Infinity) a.playbackRate = ny; }
function folj() { if (!kort) return; if (!kort.isConnected) { vanlig(); return; } ratta(FORT); requestAnimationFrame(folj); }
function snabba(el) { if (kort) return; kort = el; byt(FORT); folj(); }
function vanlig() { if (!kort) return; ratta(1); kort = null; byt(1); }

window.KORTKLOCKA = {
  FORT, snabba, vanlig, performance: { now: nu },
  setTimeout(fn, ms = 0) { const x = { id: ++id, fn, t: nu() + ms }; ko.set(x.id, x); boka(x); return x.id; },
  clearTimeout(i) { const x = ko.get(i); if (x) { window.clearTimeout(x.h); ko.delete(i); } },
  anim: (ms, fn) => new Promise(klar => { const t0 = nu(), steg = () => { const k = Math.max(0, Math.min(1, (nu() - t0) / ms)); fn(k); k < 1 ? requestAnimationFrame(steg) : klar(); }; requestAnimationFrame(steg); }),
  vanta: ms => new Promise(klar => window.KORTKLOCKA.setTimeout(klar, ms)),
};
})();
