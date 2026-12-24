// ================= AKVARIET I HELSKÄRM NÄR MAN VILAR =================
// Har man varit på Akvarium-fliken i 15 sekunder utan att röra något växer akvariet ut över hela skärmen, så att man kan ha det framme som en
// levande bakgrund (Melvin 2026-12-23). Minsta tryck, klick, rullning eller tangent tar en tillbaka. Det första trycket väcker bara: det trycker
// aldrig på något som råkar ligga under. Att bara röra musen räknas inte, varken innan eller i helskärm (Melvin 2026-12-23).
//   * Akvariets duk (#akvDuk) flyttas till ett lager över hela skärmen och tillbaka. Samma tank ritas hela tiden, så fiskarna simmar vidare
//     medan glaset växer. Varje bild ger steg() rutan som tanken ska fylla (akvarium.js, lana), och akvarietank.js ställer om sakerna efter den.
//   * Lampan åker upp med glasets överkant och ut ur bild, rummet släcks ner, och flikarna och knapparna tonas bort.
//   * Framme täcker akvariet allt. Då göms fiskkorten (akv-hel), så att telefonen får tillbaka grafikminnet, och de ritas på nytt på vägen tillbaka.
//   * Skärmen hålls tänd så länge akvariet är i helskärm, men högst VAKEN, så att en bortglömd telefon inte laddar ur sig.
// Händer inte medan ett kort är öppet, om akvariet är tomt, eller i en annan flik. Kommer ett kort upp går akvariet tillbaka av sig självt.
(() => {
const EFTER = 15e3;              // så länge ska man ha låtit bli att röra något
const IN = 2, UT = .8;           // sekunder för vägen dit och tillbaka
const TONA = 350;                // knapparna tonas bort först (ms)
const VAKEN = 2 * 3600e3;        // så länge hålls skärmen tänd
const MUS = 2e3;                 // muspekaren syns så länge efter att man har rört den i helskärm (ms), sedan göms den igen
const A = window.Akvarium, vy = document.getElementById('vy-akvarium'), tank = document.getElementById('akvTank'), duk = document.getElementById('akvDuk'), lager = document.getElementById('lager');
if (!A || !tank) return;
const html = document.documentElement, lugn = matchMedia('(prefers-reduced-motion: reduce)'), lerp = (a, b, k) => a + (b - a) * k, klamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mjukt = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(2 - 2 * p, 3) / 2, snabbt = p => 1 - Math.pow(1 - p, 3);      // in: lugnt i början och slutet. ut: svarar direkt på trycket

let el = null, delar = null;     // lagret över skärmen
let lage = '';                   // '' = vanlig vy, 'tona' = knapparna tonas bort, 'in', 'hel' eller 'ut'
let e = 0, fran = 0, p = 0;      // e = hur långt det har kommit (0 = i rummet, 1 = hela skärmen), fran = där rörelsen började, p = hur mycket av rörelsen som är gjord
let rutan = null, skarm = null, efter = EFTER, rord = performance.now(), borjade = 0, tona = 0, sval = false;

// ---------- in och ut ----------
const kan = () => vy.classList.contains('aktiv') && !document.hidden && !nere.size && !!A.tank && A.tank.redo && A.antal() > 0 && !document.querySelector('#lager > *, #resaTacke, .toast');
function starta() {
  if (lage || !kan()) return; lage = 'tona'; html.classList.add('akv-vila', 'akv-lanad');
  tona = setTimeout(() => { if (kan()) vaxa(); else slut(); }, TONA);
}
function vaxa() {
  if (!el) {
    el = document.createElement('div'); el.id = 'akvVila'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<div class="av-morker"></div><div class="av-sken"></div><div class="av-ruta"></div><div class="akv-glas"></div><div class="akv-lampa"><i></i></div>';
    delar = Object.fromEntries(['av-morker', 'av-sken', 'av-ruta', 'akv-glas', 'akv-lampa'].map((k, i) => [k.slice(k.indexOf('-') + 1), el.children[i]]));
  }
  document.body.appendChild(el); matt(); delar.ruta.appendChild(duk); lage = 'in'; e = fran = p = 0; rutan = null; borjade = performance.now(); html.classList.add('akv-ute'); vaken(); A.lana(steg);
}
function vackas() {
  if (lage === 'tona') { clearTimeout(tona); slut(); return; }
  if (lage !== 'in' && lage !== 'hel') return;
  lage = 'ut'; fran = e; p = 0; html.classList.remove('akv-vila', 'akv-hel'); el.classList.remove('framme'); somna();
  if (window.Dagbok) window.Dagbok.skriv('akvhelt', Math.round((performance.now() - borjade) / 1000));
}
function slut() {                                // tillbaka i rummet
  lage = ''; rord = performance.now(); html.classList.remove('akv-vila', 'akv-lanad', 'akv-ute', 'akv-hel');
  if (duk.parentNode !== tank) { tank.prepend(duk); el.remove(); }
}
// Skärmens storlek, och hur mycket större fiskarna är där: lika stora mot växterna som i rummet, men inte så att de trängs på en smal skärm
function matt() { skarm = { B: el.clientWidth, H: el.clientHeight }; rutan = null; }
addEventListener('resize', () => { if (el && el.isConnected) matt(); });

function steg(dt) {
  if (!vy.classList.contains('aktiv')) { if (lage !== 'ut') vackas(); slut(); return null; }      // något i spelet bytte flik
  if (lage === 'in' || lage === 'ut') {
    p = Math.min(1, p + dt / (lage === 'in' ? IN : UT * klamp(fran, .45, 1))); e = lage === 'in' ? mjukt(p) : fran * (1 - snabbt(p));
    if (p === 1) { if (lage === 'ut') { slut(); return null; } lage = 'hel'; e = 1; el.classList.add('framme'); html.classList.add('akv-hel'); }
    rutan = null;
  }
  if (rutan) return rutan;                       // framme: inget att räkna om
  const r = tank.getBoundingClientRect(), { B, H } = skarm, k = lugn.matches ? 1 : e, x = r.left * (1 - k), y = r.top * (1 - k), b = lerp(r.width, B, k), h = lerp(r.height, H, k);
  const D = delar, forh = r.width / r.height, stor = Math.max(1, Math.min(Math.sqrt(B * H / (r.width * r.height)), H / r.height));
  if (lugn.matches) el.style.opacity = e;        // den som har valt mindre rörelse får en mjuk toning
  D.ruta.style.clipPath = D.ruta.style.webkitClipPath = k === 1 ? 'none' : `inset(${y}px ${B - x - b}px ${H - y - h}px ${x}px)`;
  D.morker.style.opacity = Math.min(1, k * 1.8); D.sken.style.opacity = Math.sin(Math.PI * Math.min(1, k * 1.25)) * .9; D.sken.style.transform = `translate(${x + b / 2}px,${y + h / 2}px) scale(${b / 500 * 1.9},${h / 500 * 1.7})`;
  D.glas.style.width = r.width + 'px'; D.glas.style.height = r.height + 'px'; D.glas.style.opacity = klamp(1 - k * 1.7, 0, 1); D.glas.style.transform = `translate(${x}px,${y}px) scale(${b / r.width},${h / r.height})`;
  const L = D.lampa; L.style.width = b + 8 + 'px'; L.style.transform = `translate(${x - 4}px,calc(${y - 30 * Math.pow(k, 10)}px - 100%))`; L.style.opacity = klamp((1 - k) * 12, 0, 1);      // den sitter fast på glaset, och lyfts ur bild precis i slutet
  return rutan = { x, y, b, h, B, H, k, forh, fisk: lerp(1, stor, k) };
}

// ---------- skärmen hålls tänd ----------
let las = null, lasT = 0;
async function vaken() {
  if (!navigator.wakeLock || document.hidden) return; clearTimeout(lasT); lasT = setTimeout(somna, Math.max(0, borjade + VAKEN - performance.now()));
  try { const l = await navigator.wakeLock.request('screen'); if (lage === 'in' || lage === 'hel') las = l; else l.release(); } catch (x) {}      // t.ex. när batteriet är nästan slut
}
function somna() { clearTimeout(lasT); if (las) las.release().catch(() => {}); las = null; }

// ---------- när någon rör något ----------
const nere = new Set(); let musT = 0;            // fingrarna som är på skärmen just nu, och när pekaren ska gömmas
const ror = () => { rord = performance.now(); if (lage && lage !== 'ut') { sval = lage !== 'tona'; vackas(); } };
addEventListener('pointerdown', x => { if (x.isPrimary) nere.clear(); nere.add(x.pointerId); sval = lage === 'ut'; ror(); }, { capture: true, passive: true });
for (const typ of ['pointerup', 'pointercancel']) addEventListener(typ, x => { nere.delete(x.pointerId); rord = performance.now(); }, { capture: true, passive: true });
addEventListener('pointermove', () => {          // musen får röra sig fritt: den visar bara var pekaren är
  if (lage !== 'hel') return; el.classList.add('mus'); clearTimeout(musT); musT = setTimeout(() => el.classList.remove('mus'), MUS);
}, { capture: true, passive: true });
addEventListener('keydown', x => { const vilar = lage === 'in' || lage === 'hel'; ror(); sval = false; if (vilar && !x.ctrlKey && !x.metaKey && !x.altKey && !/^F\d/.test(x.key)) { x.preventDefault(); x.stopPropagation(); } }, true);
addEventListener('wheel', x => { if (lage && lage !== 'tona') x.preventDefault(); ror(); sval = false; }, { capture: true, passive: false });
addEventListener('scroll', () => { rord = performance.now(); }, { capture: true, passive: true });
addEventListener('click', x => { if (sval) { sval = false; x.preventDefault(); x.stopPropagation(); } }, true);
document.addEventListener('visibilitychange', () => { nere.clear(); rord = performance.now(); if (!document.hidden && (lage === 'in' || lage === 'hel')) vaken(); });      // skärmlåset försvinner när man byter app
new MutationObserver(() => { if (lager.firstElementChild) { rord = performance.now(); if (lage) vackas(); } }).observe(lager, { childList: true });
setInterval(() => { if (!lage && performance.now() - rord >= efter) starta(); }, 500);

window.AkvarieVila = { starta, vackas, get lage() { return lage; }, get tand() { return !!las; }, get efter() { return efter; }, set efter(ms) { efter = ms; } };      // efter: för prov
})();
