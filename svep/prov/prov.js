// Provsidan för svepet: riktiga spelet, men en ny fisk flyger upp av sig själv hela tiden, så att man bara behöver svepa. Byggs av bygg.py.
(() => {
const P = window.PROV, B = () => window.__bat, F = window.Fiske, vanta = ms => new Promise(r => setTimeout(r, ms));
const val = { fisk: 'blandat', antal: '0', fart: '1', kort: '0' };
const GRUPPER = [
  ['fisk', 'Fisk', [['blandat', 'Blandat'], ['ny', 'Ny art (svart)'], ['0', 'Vanlig'], ['3', 'Lila'], ['5', 'Guld'], ['6', 'Regnbåge']]],
  ['antal', 'Fiskar på kroken', [['0', 'Blandat'], ['1', '1'], ['3', '3'], ['6', '6']]],
  ['fart', 'Fart', [['1', 'Vanlig'], ['0.25', 'Slow motion']]],
  ['kort', 'Fångstkortet', [['0', 'Hoppa över'], ['1', 'Visa']]],
];
const el = document.createElement('div'); el.className = 'prov'; el.innerHTML = `
  <div class="prov-rad"><p class="prov-text" role="status"></p><button type="button" class="prov-val" aria-expanded="false" aria-controls="provRuta">Inställningar</button></div>
  <div class="prov-ruta" id="provRuta" hidden>${GRUPPER.map(([id, namn, alla]) => `<fieldset><legend>${namn}</legend><div>${alla.map(([v, t]) => `<button type="button" data-g="${id}" data-v="${v}" aria-pressed="${val[id] === v}">${t}</button>`).join('')}</div></fieldset>`).join('')}<button type="button" class="prov-klar">Klar</button></div>`;
document.body.appendChild(el);
const text = el.querySelector('.prov-text'), ruta = el.querySelector('.prov-ruta'), knapp = el.querySelector('.prov-val');
const oppna = pa => { ruta.hidden = !pa; knapp.hidden = pa; knapp.setAttribute('aria-expanded', pa); };
knapp.onclick = () => oppna(true); el.querySelector('.prov-klar').onclick = () => oppna(false);
ruta.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; val[b.dataset.g] = b.dataset.v; for (const x of ruta.querySelectorAll(`[data-g=${b.dataset.g}]`)) x.setAttribute('aria-pressed', x === b); if (b.dataset.g === 'fart') P.fart = +b.dataset.v; });

// ---------- fiskarna ----------
const slump = a => a[Math.floor(Math.random() * a.length)], T = F.tabeller, arter = window.PROV_ARTER, av = { STORLEK: T.STORLEK.map(x => x.id), UTSEENDE: T.UTSEENDE.map(x => x.id), URSPRUNG: T.URSPRUNG.map(x => x.id) };
function fisk(n) {      // en fisk på nivå n
  let f; for (let i = 0; i < 4000; i++) { f = F.skapaFisk(slump(arter), slump(av.STORLEK), i % 3 ? slump(av.UTSEENDE) : av.UTSEENDE[0], i % 2 ? slump(av.URSPRUNG) : av.URSPRUNG[0]); if (F.niva(f) === n) break; }
  return f;
}
const kand = () => ({ antal: 1, tyngst: 1e6, bast: 1, forst: 1, storlek: {}, look: {}, orig: {}, bastF: null });
F.rollCatch = () => {
  const ny = val.fisk === 'ny' || val.fisk === 'blandat' && Math.random() < .3, f = fisk(ny ? slump([0, 1, 2]) : val.fisk === 'blandat' ? slump([0, 0, 1, 1, 2, 3, 4, 5, 6]) : +val.fisk), idx = F.S.idx;
  if (ny) delete idx[f.sp]; else idx[f.sp] = idx[f.sp] || kand();
  return f;
};
F.antalFiskar = () => +val.antal || slump([1, 1, 1, 2, 3]);
let forst = true; F.vantetid = () => forst ? 2 : .2;
window.Haj.slump = () => ''; window.Saga.slump = () => null; window.LIVE.slump = false; window.Boss.auto = window.Boss.autoSaga = () => null; window.LIVE.uppdatera(); window.DYGN.prova = 13;
let kortet = 0; const visa = F.visaFangst; F.visaFangst = async f => { kortet++; if (val.kort === '1') await visa(f); else await vanta(60); };

// ---------- kasten ----------
let upp = 0, inne = 0, svepta = 0, tid = 0, forra = 0, antal = 0, fas = '', lage = '', klart = 0;
const skriv = t => { if (text.textContent !== t) text.textContent = t; };
function steg() {
  requestAnimationFrame(steg); const b = B(), f = b.fiske, nu = performance.now(), V = window.POV3D && POV3D.lage(); tid += Math.min(.05, (nu - forra) / 1000); forra = nu;      // samma klocka som i spelet
  if (f.fas !== fas) {
    if (f.fas === 'siktar') f.langd = .5; if (f.fas === 'drillar') f.langd = .55;
    if (f.fas === 'upp') { antal = f.fangster.length; tid = 0; kortet = 0; forst = false; }
    if (fas === 'upp') { const s = lage === 'ner'; if (s) svepta++; klart = nu; P.sist = { s, t: tid }; upp += antal; setTimeout(() => { if (val.kort === '0' && kortet !== antal) P.fel.push(`${antal} fiskar gav ${kortet} kort`); inne += val.kort === '0' ? kortet : antal; }, 500); }
    fas = f.fas;
  }
  if (fas === 'upp') lage = window.Svep.lage;
  if (fas === 'napp') b.hugg();
  const redo = !window.POV3D || V && V.varm >= 2;
  if (fas === 'sitter' && !b.kortOppet && ruta.hidden && redo && nu - klart > 650 && window.UPPLASNING.sparrar.length) b.kasta();
  if (P.fel.length) skriv('Fel: ' + P.fel[0]);
  else if (!redo && forst) skriv('Laddar sjön …');
  else if (!svepta) skriv('Ta tag i fisken och svep neråt');
  else skriv(`${P.sist.s ? 'Svepet' : 'Utan svep'}: ${P.sist.t.toFixed(1).replace('.', ',')} s. ${inne} av ${upp} i båten`);
}
P.lage = () => ({ upp, inne, svepta, fel: P.fel }); requestAnimationFrame(steg);
})();
