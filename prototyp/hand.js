// ================= HANDEN som visar en helt ny spelare hur man gör (Melvin 2026-12-22) =================
// Utan text: en hand trycker på vattnet en bit från båten. När båten har åkt dit och stannat trycker den på Kasta. Efter första kastet
// kommer den aldrig mer (S.hand). Den som redan har fångat något ser den aldrig, så gamla sparade spel påverkas inte.
(() => {
const scen = document.querySelector('.bat-scen'), knapp = document.getElementById('batKasta'), vy = document.getElementById('vy-bat'), lager = document.getElementById('lager');
const ny = () => { const S = window.SPEL && window.SPEL.S; return !!S && !S.hand && !(S.hink || []).length && !Object.keys(S.idx || {}).length; };
if (!scen || !knapp || !ny()) return;
const FORM = 'M20 10c7-4 14 0 16 7l9 30c1-6 13-8 16 1 3-6 13-5 15 3 4-4 12-2 14 6l5 24c3 16-2 29-14 37-14 9-31 7-42-5L13 85c-5-6-3-14 4-17 5-2 9 0 13 4L16 24c-2-6 0-12 4-14z';
const el = document.createElement('div'); el.className = 'visahand'; el.setAttribute('aria-hidden', 'true');
el.innerHTML = `<i></i><i></i><svg viewBox="0 0 110 134"><path d="${FORM}" transform="translate(7 9)" fill="rgba(0,20,40,.28)"/><path d="${FORM}" fill="#fff" stroke="#14243d" stroke-width="5" stroke-linejoin="round"/><path d="M45 47l5 18M61 48l4 16M76 52l4 14" stroke="#14243d" stroke-width="4.5" stroke-linecap="round"/></svg>`;
document.body.appendChild(el);      // ovanför flikarna, för handen räcker ner över dem när den trycker på Kasta

let mal = null, start = null;      // var på vattnet handen trycker, och var båten låg från början
const B = () => window.__bat;
// en plats med öppet vatten en bit från båten, mitt i bild så att inget täcker den
function plats(b) {
  let bast = null;
  for (let i = 0; i < 48; i++) {
    const v = i * 2.4, r = 700 + i % 6 * 150, x = b.bat.x + Math.cos(v) * r, y = b.bat.y + Math.sin(v) * r, sx = b.W / 2 + (x - b.kam.x) * b.skala, sy = b.CY + (y - b.kam.y) * b.skala;
    if (sx < b.W * .2 || sx > b.W * .72 || sy < b.H * .2 || sy > b.H * .58) continue;
    let d = 1e9; for (let k = 1; k <= 5; k++) d = Math.min(d, b.strand(b.bat.x + (x - b.bat.x) * k / 5, b.bat.y + (y - b.bat.y) * k / 5));
    const k = Math.min(d, 420) + (sy < b.CY ? 60 : 0); if (d > 160 && (!bast || k > bast.k)) bast = { x, y, k };
  }
  return bast;
}
function steg() {
  const b = B(); if (!b || !b.redo) return;
  const fas = b.fiske.fas;
  const nykomling = ny();
  if (!nykomling || fas !== 'sitter' && fas !== 'ror') {      // första kastet: klart för alltid. (Fick man en fisk på annat sätt behöver inget sparas)
    if (nykomling) { window.SPEL.S.hand = 1; window.SPEL.spara(); }
    clearInterval(klocka); el.classList.remove('syns'); setTimeout(() => el.remove(), 400); return;
  }
  if (!start) start = { x: b.bat.x, y: b.bat.y };
  const fritt = vy.classList.contains('aktiv') && !(lager && lager.firstElementChild) && !b.kortOppet && !document.querySelector('.omr-kort,.omr-fest'), akt = Math.hypot(b.bat.x - start.x, b.bat.y - start.y) > 260;
  let x, y;
  if (fas === 'sitter' && fritt) {
    if (akt) { const r = knapp.getBoundingClientRect(); x = r.left + r.width * .66; y = r.top + r.height * (b.H < 500 ? .6 : .68); }
    else if (mal = mal || plats(b)) { x = b.W / 2 + (mal.x - b.kam.x) * b.skala; y = b.CY + (mal.y - b.kam.y) * b.skala; }
  }
  el.classList.toggle('syns', x !== undefined); if (x === undefined) return;
  el.classList.toggle('lag', b.H < 500); el.classList.toggle('vand', x > b.W - 110); el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
}
const klocka = setInterval(steg, 150);
})();
