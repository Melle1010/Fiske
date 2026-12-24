// ================= BEHÅLL OCH SÄLJ: kommer fram först när värdet är klart =================
// Melvin 2026-12-24: knapparna på fångstkortet ska inte ens synas förrän värdeanimationen har blivit klar, och de ska komma fram med en snygg animation.
//
// De är två skyltar som sitter fast under rutorna Vikt och Värd. När priset har landat släpps de: Behåll fälls ner, gungar till och hänger stilla, och Sälj
// kommer strax efter. Rutan ovanför rycker till av tyngden, ett ljus sveper över båda, och det skvätter lite vatten från Behåll och några mynt från Sälj.
// Knapparna har sin plats på kortet hela tiden, så kortet är lika högt innan de syns och inget hoppar.
//
//   gom(el)   gömmer knapparna på ett nytt fångstkort (visaFangst i app.js) och ger tillbaka funktionen som släpper dem. raknaPris anropar den när hela
//             priset syns, och VILA senare faller de. Skulle det aldrig hända, för att något har gått fel, kommer de efter SENAST så att ingen fastnar
// Den som trycker fort för att snabba på uppräkningen ska inte råka träffa en knapp i samma ögonblick som den dyker upp. Knapparna tar därför emot tryck först
// när de har fallit ner (TRYGG), och trycker man om och om igen väntar de på en liten paus (LUGN), men aldrig längre än LANGST.
(() => {
const VILA = 250, STEG = 110, TID = 900;           // ms: priset får landa för sig, tiden från Behåll till Sälj, och hur länge en skylt gungar
const TRYGG = 360, LUGN = 280, LANGST = 2000;      // ms från att de börjar synas
const UPP = 104, PERIOD = 640, DAMP = 225;         // grader från start, ms per gungning och hur fort den lugnar sig
const reducera = matchMedia('(prefers-reduced-motion: reduce)');

// Skylten hänger i överkanten och gungar som en pendel. Plus = nederkanten är närmare den som tittar
const vinkel = t => UPP * Math.exp(-t / DAMP) * Math.cos(2 * Math.PI * t / PERIOD);
const BILDER = 45, bilder = fn => Array.from({ length: BILDER + 1 }, (_, i) => fn(i === BILDER ? 0 : vinkel(TID * i / BILDER), i / BILDER));
const GUNGA = bilder(v => ({ transform: `perspective(560px) rotateX(${v.toFixed(2)}deg)` }));
const SKUGGA = bilder(v => ({ opacity: Math.max(0, Math.sin(v * Math.PI / 180) * .62).toFixed(3) })), LJUS = bilder(v => ({ opacity: Math.max(0, -Math.sin(v * Math.PI / 180) * .45).toFixed(3) }));      // framsidan lutar neråt: mörkare. Uppåt: ljusare
const RYCK = [{ transform: 'none' }, { transform: 'translateY(4px)', offset: .3 }, { transform: 'translateY(-1.5px)', offset: .65 }, { transform: 'none' }];

function gom(el) {
  const rad = el.querySelector('.knappar'), knappar = [...rad.children], rutor = el.querySelectorAll('.fakta > div'); let slappt = false, nere = false, senast = 0;
  rad.classList.add('vk-gomd', 'vk-last');
  for (const typ of ['pointerdown', 'pointerup', 'pointercancel']) el.addEventListener(typ, () => { nere = typ === 'pointerdown'; senast = performance.now(); }, true);

  function slapp() {
    if (!el.isConnected) return; const start = performance.now(), lugn = reducera.matches || !rad.animate; rad.classList.remove('vk-gomd');
    if (lugn) { if (rad.animate) rad.animate([{ opacity: 0 }, { opacity: 1 }], 200); } else knappar.forEach((k, i) => fall(k, i, rutor[i]));
    const oppna = () => { const nu = performance.now(), kvar = Math.min(nere ? LUGN : senast + LUGN - nu, start + LANGST - nu); if (kvar > 0) setTimeout(oppna, kvar); else rad.classList.remove('vk-last'); }; setTimeout(oppna, TRYGG);
  }
  function fall(k, i, ruta) {
    const o = { duration: TID, delay: STEG * i, fill: 'backwards' }, lager = ['ljus', 'svep', 'skugga'].map(namn => { const e = document.createElement('i'); e.className = 'vk-' + namn; return e; }), [ljus, svep, skugga] = lager;
    k.prepend(ljus, svep); k.append(skugga); k.classList.add('vk-faller');      // ljuset ligger bakom ordet, så att det alltid går att läsa
    const gunga = k.animate(GUNGA, o); k.animate([{ opacity: 0 }, { opacity: 1 }], { ...o, duration: 50 }); skugga.animate(SKUGGA, o); ljus.animate(LJUS, o);
    svep.animate([{ transform: 'translateX(-100%)' }, { transform: 'translateX(100%)' }], { ...o, duration: 520, delay: 250 + STEG * 2 * i, easing: 'ease-out' });
    if (ruta) ruta.animate(RYCK, { duration: 380, delay: STEG * i + 60, easing: 'ease-out' });
    setTimeout(() => { if (el.isConnected) { stank(k, i); window.SPEL.LJ.skylt(i); } }, STEG * i + PERIOD / 4);
    const klar = () => { for (const e of lager) e.remove(); k.classList.remove('vk-faller'); }; gunga.onfinish = gunga.oncancel = klar; k.addEventListener('pointerdown', () => gunga.cancel(), { once: true });      // trycker man medan den gungar ska den tryckas ner som vanligt
  }
  // när skylten har fallit ner: från nederkanten och utåt, så att inget täcker texten
  function stank(k, i) {
    const r = k.getBoundingClientRect(), y = r.bottom, o = i ? { farger: ['#f7c948'], form: 'mynt', st: 6, g: .3, liv: 46 } : { farger: ['#7fd6ff', '#d8f3ff', '#ffffff'], form: 'gnista', st: 6, g: .26, liv: 40 };
    for (const [x, v] of [[r.left + r.width * .12, Math.PI * .8], [r.left + r.width * .5, Math.PI * .5], [r.left + r.width * .88, Math.PI * .2]]) window.SPEL.burst(x, y, i ? 2 : 4, { ...o, vinkel: v, spridning: .9, fart: 5, upp: 1.5 });
  }

  const visa = () => { if (slappt) return; slappt = true; clearTimeout(vakt); setTimeout(slapp, VILA); }, vakt = setTimeout(visa, window.Valknappar.SENAST); return visa;
}

window.Valknappar = { gom, SENAST: 45000 };      // den längsta uppräkningen tar ungefär en tredjedel så lång tid
})();
