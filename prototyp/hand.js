// ================= HANDEN som visar en helt ny spelare hur man gör (Melvin 2026-12-22) =================
// Utan text, i tre steg: tryck på vattnet, tryck på Kasta, och tryck på den gula knappen när det nappar. När man har dragit upp sin första
// fisk kommer den aldrig mer (S.hand). Den som redan har fångat något ser den aldrig, så gamla sparade spel påverkas inte.
// Handen är en bild i 3D med skuggan för sig (verktyg/rita_hand.js). Den väljer själv sida och lutning, så att den inte täcker båten, flikarna
// eller texten på knappen, och så att den alltid ryms på skärmen. Knappen den visar trycks ner i samma ögonblick som fingret når den.
(() => {
const knapp = document.getElementById('batKasta'), vy = document.getElementById('vy-bat'), lager = document.getElementById('lager'), lugn = matchMedia('(prefers-reduced-motion:reduce)');
const ny = () => { const S = window.SPEL && window.SPEL.S; return !!S && !S.hand && !(S.hink || []).length && !Object.keys(S.idx || {}).length; };
if (!knapp || !vy || !ny()) return;
const TOPP = [.3368, .0766], FORM = 242 / 440, MARGINAL = 40 / 440;      // fingertoppen i bilden, bildens form, och luften runt skuggan
const el = document.createElement('div'); el.className = 'visahand'; el.setAttribute('aria-hidden', 'true');
el.innerHTML = '<i></i><i></i><img class="sk" src="img/hand-skugga.webp" alt=""><img src="img/hand.webp" alt="">';
document.body.appendChild(el);      // ovanför flikarna
const [ring1, ring2, skugga, hand] = el.children, B = () => window.__bat;

// ---------------- var handen får plats ----------------
// punkter längs handens kant, räknat från fingertoppen (1 = handens hela höjd): knogarna, tummen, handflatan och ärmen
const PUNKTER = [[.09, .2], [.24, .2], [.35, .26], [.34, .42], [-.18, .28], [-.17, .38], [-.11, .5], [.1, .5], [-.03, .7], [.28, .7], [0, .92], [.13, .92], [.26, .92]];
const LYFT = .155, STORRE = .07;      // så långt bakåt handen är när den är lyft, och så mycket större den är då (närmare den som tittar)
const hojd = b => Math.max(92, Math.min(150, Math.min(b.W, b.H) * .31));
// handen i läget (x, y) med lutningen v, på höger (1) eller vänster (-1) sida: så många av punkterna hamnar utanför skärmen eller på något
function iVagen(b, x, y, sida, v, hinder) {
  const h = hojd(b), c = Math.cos(v * Math.PI / 180), s = Math.sin(v * Math.PI / 180); let n = 0;
  for (const [px, py] of PUNKTER) {
    const lx = px * (1 + STORRE), ly = py * (1 + STORRE) + LYFT, qx = x + sida * (lx * c - ly * s) * h, qy = y + (lx * s + ly * c) * h;      // när den är lyft, för då når den längst
    if (qx < 6 || qx > b.W - 6 || qy < 6 || qy > b.H - 6) n += 3; else if (hinder.some(r => qx > r.left - 6 && qx < r.right + 6 && qy > r.top - 6 && qy < r.bottom + 6)) n++;
  }
  return n;
}
// bästa sidan och lutningen. punkt(sida) ger platsen för fingret, forst är sidan som väljs när båda är lika bra
function stallning(b, punkt, hinder, forst) {
  let bast = null;
  for (const v of [-28, -42, -56, -70, -82]) for (const sida of [forst, -forst]) { const [x, y] = punkt(sida), n = iVagen(b, x, y, sida, v, hinder); if (!bast || n < bast.n) bast = { x, y, sida, v, n }; }
  return bast;
}
const rutor = (...vad) => vad.map(q => document.querySelector(q)).filter(Boolean).map(e => e.getBoundingClientRect()).filter(r => r.width);
const annanBat = (x, y) => { try { return !!window.Online.vid(x, y); } catch (e) { return false; } };      // trycker man på någon annans båt åker man inte dit
// en plats med öppet vatten en bit från båten, mitt i bild
function vatten(b) {
  const bx = b.W / 2 + (b.bat.x - b.kam.x) * b.skala, by = b.CY + (b.bat.y - b.kam.y) * b.skala, r = 160 * b.skala, hinder = [...rutor('#batKasta', '#flikar', '#pengar', '#liveIkoner'), { left: bx - r, right: bx + r, top: by - r, bottom: by + r }];
  let bast = null;
  for (let i = 0; i < 48; i++) {
    const v = i * 2.4, r = 700 + i % 6 * 150, x = b.bat.x + Math.cos(v) * r, y = b.bat.y + Math.sin(v) * r, sx = b.W / 2 + (x - b.kam.x) * b.skala, sy = b.CY + (y - b.kam.y) * b.skala;
    if (sx < b.W * .2 || sx > b.W * .8 || sy < b.H * .2 || sy > b.H * .62 || annanBat(sx, sy)) continue;
    let d = 1e9; for (let k = 1; k <= 5; k++) d = Math.min(d, b.strand(b.bat.x + (x - b.bat.x) * k / 5, b.bat.y + (y - b.bat.y) * k / 5));
    if (d <= 160) continue;
    const p = stallning(b, () => [sx, sy], hinder, 1), k = Math.min(d, 420) + (sy < b.CY ? 60 : 0) - p.n * 200; if (!bast || k > bast.k) bast = { ...p, k };
  }
  return bast;
}
// på knappen: snett under texten eller fisken, så att den fortfarande syns
function paKnappen(b, napp) {
  const w = knapp.offsetWidth, x = knapp.offsetLeft + w / 2, y = knapp.offsetTop + w / 2, mitt = { left: x - w * .33, right: x + w * .33, top: y - w * .17, bottom: y + w * .13 };      // (offset: knappen pulserar)
  return stallning(b, sida => [x + sida * w * .32, y + w * .3], [...rutor('#flikar'), mitt], napp ? -1 : 1);      // i 3D-vyn är spöet och gubbens hand till höger
}

// ---------------- rörelsen ----------------
let rorelser = [], knappRor = null;
function slappKnappen() { if (knappRor) knappRor.cancel(); knappRor = null; }
function stopp() { for (const a of rorelser) a.cancel(); rorelser = []; slappKnappen(); }
function starta(b, p, napp) {
  stopp();
  const h = hojd(b), w = h * FORM, m = h * MARGINAL, k = h / 110, rad = p.v * Math.PI / 180, langs = [-Math.sin(rad) * p.sida, Math.cos(rad)], s = el.style;
  for (const [e, luft] of [[hand, 0], [skugga, m]]) Object.assign(e.style, { width: w + luft * 2 + 'px', height: h + luft * 2 + 'px', left: -TOPP[0] * w - luft + 'px', top: -TOPP[1] * h - luft + 'px', transformOrigin: `${TOPP[0] * w + luft}px ${TOPP[1] * h + luft}px` });
  s.setProperty('--ring', h * .92 + 'px');
  // upp = hur högt handen är lyft (0 = fingret trycker). Skuggan faller snett neråt och är längre bort ju högre handen är
  const lage = (upp, dx = 0, dy = 0) => `translate(${langs[0] * LYFT * h * upp + dx}px,${langs[1] * LYFT * h * upp + dy}px) scaleX(${p.sida}) rotate(${p.v}deg) scale(${1 + STORRE * upp})`;
  const uppe = { transform: lage(1), easing: 'cubic-bezier(.5,0,.3,1)' }, nere = { transform: lage(0) }, sUppe = { transform: lage(1, 7 * k, 15 * k), opacity: .3, easing: uppe.easing }, sNere = { transform: lage(0, 2 * k, 4 * k), opacity: .5 };
  if (lugn.matches || !hand.animate) { hand.style.transform = nere.transform; Object.assign(skugga.style, sNere); return; }
  const tid = { duration: napp ? 1150 : 1900, iterations: Infinity }, NER = napp ? .3 : .36, SLUT = NER + .1, UPP = SLUT + .24, fran = napp ? .06 : .16;
  const gor = (e, a, c) => e.animate([{ ...a, offset: 0 }, { ...a, offset: fran }, { ...c, offset: NER }, { ...c, easing: 'cubic-bezier(.4,0,.2,1)', offset: SLUT }, { ...a, offset: UPP }, { ...a, offset: 1 }], tid);
  const vag = (e, fran, till) => e.animate([{ transform: 'scale(.12)', opacity: 0, offset: 0 }, { transform: 'scale(.12)', opacity: 0, offset: fran }, { transform: 'scale(.2)', opacity: .95, offset: fran + .01, easing: 'cubic-bezier(.15,.6,.4,1)' }, { transform: 'scale(1)', opacity: 0, offset: till }, { transform: 'scale(1)', opacity: 0, offset: 1 }], tid);
  rorelser = [gor(hand, uppe, nere), gor(skugga, sUppe, sNere), vag(ring1, NER - .02, .86), vag(ring2, NER + .08, .97)];
  if (p.knapp) knappRor = knapp.animate([{ translate: '0 0', offset: 0 }, { translate: '0 0', offset: NER - .05 }, { translate: '0 5px', offset: NER + .01 }, { translate: '0 5px', offset: SLUT }, { translate: '0 0', offset: SLUT + .1 }, { translate: '0 0', offset: 1 }], tid);
}

// ---------------- vad den visar ----------------
let start = null, kastat = false, mal = null, visar = '', kx = 0, ky = 0, knappFore = '';      // start = var båten låg från början, mal = platsen på vattnet, visar = det handen visar just nu
function steg() {
  const b = B(); if (!b || !b.redo) return;
  const fas = b.fiske.fas, nykomling = ny(), vantar = fas === 'siktar' || fas === 'kastar' || fas === 'vantar', borjan = fas === 'sitter' || fas === 'ror';
  if (!nykomling || !borjan && !vantar && fas !== 'napp') {      // fisken är på väg upp: klart för alltid. (Fick man en fisk på annat sätt behöver inget sparas)
    if (nykomling) { window.SPEL.S.hand = 1; window.SPEL.spara(); }
    clearInterval(klocka); slappKnappen(); el.classList.remove('syns'); setTimeout(() => { stopp(); el.remove(); }, 400); return;
  }
  if (!start) start = { x: b.bat.x, y: b.bat.y };
  if (vantar) kastat = true;
  const still = Math.hypot(b.kam.x - kx, b.kam.y - ky) * b.skala < .5; kx = b.kam.x; ky = b.kam.y;      // kameran hinner ikapp först, annars glider handen
  const knappNu = [knapp.offsetLeft, knapp.offsetTop, knapp.offsetWidth].join(), star = knappNu === knappFore && !(window.KNAPPBYTE && window.KNAPPBYTE.pagar); knappFore = knappNu;      // i liggande läge glider knappen till mitten i 3D-vyn och tillbaka: vänta tills den är framme, och tills bytet mellan två knappar är klart (knappbyte.js)
  const fritt = hand.complete && b.klar && vy.classList.contains('aktiv') && !(lager && lager.firstElementChild) && !b.kortOppet && !document.querySelector('.omr-kort,.omr-fest,.omr-lista-bakgrund');
  let nytt = '', p = null;
  if (fritt && star && fas === 'napp') nytt = 'napp';
  else if (fritt && fas === 'sitter' && still && star && !knapp.classList.contains('dold')) nytt = (kastat || Math.hypot(b.bat.x - start.x, b.bat.y - start.y) > 120) && b.kastSida() !== null ? 'kasta' : 'vatten';      // för nära land går det inte att kasta: då visar den vattnet igen
  if (nytt === 'vatten' && window.POV3D && window.POV3D.aktiv) nytt = '';
  if (nytt === 'vatten') {
    if (mal && (mal.W !== b.W || mal.H !== b.H || Math.hypot(mal.bx - b.bat.x, mal.by - b.bat.y) > 20 || annanBat(mal.x, mal.y))) mal = null;      // båten har flyttat sig eller telefonen vridits
    if (!mal && (mal = vatten(b))) Object.assign(mal, { W: b.W, H: b.H, bx: b.bat.x, by: b.bat.y });
    p = mal; if (!p) nytt = '';
  } else { mal = null; if (nytt) { p = paKnappen(b, nytt === 'napp'); p.knapp = true; } }
  const nyckel = p ? [nytt, p.sida, p.v, Math.round(p.x), Math.round(p.y), b.W, b.H].join() : '';
  if (nyckel === visar) return;
  visar = nyckel; el.classList.toggle('syns', !!p);
  if (p) { el.style.transform = `translate(${Math.round(p.x)}px,${Math.round(p.y)}px)`; starta(b, p, nytt === 'napp'); } else slappKnappen();
}
const klocka = setInterval(steg, 120);
})();
