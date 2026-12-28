// ================= AUTOFISKE =================
// Liveeventet autofiske (Melvin 2026-12-23): spelaren trycker på Kasta en enda gång, och sedan fiskar spelet av sig självt tills eventet är slut
// eller någon trycker på Sluta autofiska. Allt som fångas hamnar i hinken, inget säljs. Eventet kommer av sig självt ungefär tre gånger om dygnet,
// alltid ensamt och i precis fem minuter (ensam i schema.js, Melvin 2026-12-24). Från dashboarden går det att ge och starta hur länge som helst.
//   * Det är samma kast, napp, kamp och kort som annars. Här trycks bara knapparna, en liten stund efter att de går att trycka på. Knappen på ett
//     kort fylls sakta med ljus medan tiden går, så att man ser vad som är på väg att hända. Spelaren får trycka själv när som helst, även på Sälj.
//   * Hajarna håller sig borta så länge (slump() i haj.js), för spelaren är kanske inte där. En haj som är bestämd i dashboarden kommer ändå.
//   * Skärmen hålls tänd. Släcks den ändå, eller byter man app, står spelet still och fortsätter när man kommer tillbaka.
//   * Mellan två kast vilar det en stund (VILA). Då kommer det fram som väntar från dashboarden (gavor.js), till exempel att eventet ska avslutas.
//   * Hinken har plats för FULLT fiskar. Sedan slutar det, så att det sparade spelet aldrig blir för stort för servern (STORST i konton.js).
// bat.js säger till när flötet kastas: kastade(). Prova utan dashboarden: Autofiske.prova(10) i konsolen ger eventet i tio minuter.
(() => {
const VILA = 1300;               // ms från att kortet är borta till nästa kast. Längre än en sekund, så att gåvorna hinner fram
const FULLT = 4000;              // så många fiskar får ligga i hinken
const TRYCK = 170;               // så länge syns det att knappen trycks ner
const lager = document.getElementById('lager'), knapp = document.getElementById('batKasta'), vy = document.getElementById('vy-bat'), sida = document.documentElement;
if (!lager || !knapp || !window.LIVE) return;
const B = () => window.__bat, S = () => window.SPEL.S, slump = (a, b) => a + Math.random() * (b - a), dagbok = (...x) => { if (window.Dagbok) window.Dagbok.skriv(...x); };
const finns = () => window.LIVE.har('autofiske');

const rad = document.createElement('div'); rad.className = 'auto-rad'; rad.innerHTML = `<button class="knapp auto-sluta" tabindex="-1">${TXT('Sluta autofiska')}</button><span></span>`;
const [sluta, raknare] = rad.children; document.body.appendChild(rad);

let pa = false, borjade = 0, fore = 0;             // fore = så många fiskar spelaren hade fångat när det började
let nu = { vad: '' };                              // det som ska tryckas på härnäst: { vad, el, t, om, ljus }
const fangade = () => [S().idx, S().saga || {}].reduce((n, L) => Object.values(L).reduce((m, e) => m + e.antal, n), 0);
const glom = () => { if (nu.ljus) nu.ljus.remove(); nu = { vad: '' }; };
function rakna() { const n = fangade() - fore; raknare.textContent = n > 1 ? TXT`${n.toLocaleString(SPRAK.lokal)} fiskar` : n ? TXT`${n} fisk` : ''; }

function kastade() {                               // spelaren (eller det här) har kastat
  if (pa || !finns() || full()) return;
  pa = true; borjade = Date.now(); fore = fangade(); rakna(); sluta.tabIndex = 0; sida.classList.add('auto-pa', 'auto-rum'); vaken(); dagbok('auto', 1);
}
const full = () => S().hink.length >= FULLT;
// varfor = 'knapp', 'tid' (eventet är slut), 'full' (hinken), 'akte' (båten åker) eller 'annan' (spelet är öppet på en annan enhet)
function av(varfor) {
  if (!pa) return; pa = false; glom(); somna(); sluta.tabIndex = -1; sida.classList.remove('auto-pa'); dagbok('auto', 0, Math.round((Date.now() - borjade) / 1000), fangade() - fore, varfor);
}
// Knappen: är flötet i vattnet tas det upp. Är en fisk redan på väg upp får spelaren den, och väljer själv på kortet. En kamp fortsätter man själv.
function stoppa() {
  const b = B(), fas = b.fiske.fas; av('knapp'); if (b.kortOppet) return;
  if (['siktar', 'kastar', 'vantar', 'napp'].includes(fas)) b.slutaFiska();
  if (b.fiske.fas === 'sitter') b.avbrytVanta();
}
sluta.addEventListener('click', e => { e.preventDefault(); sluta.blur(); stoppa(); });

// ---------- vad som går att trycka på just nu ----------
// ett kort: knappen, och hur länge kortet ska få synas. null = kortet är inte klart än, eller går vidare av sig självt
const KORT = [
  ['.fangst-liten [data-a=behall]', () => 1100],      // det lilla kortet för vanliga fiskar (app.js)
  ['[data-a=behall]', k => { const v = k.querySelector('.vtal'); return v && !k.querySelector('.vk-last') && v.getAttribute('aria-label') === window.SPEL.kr(+v.dataset.varde) ? 1500 + 300 * (+(/ n(\d)/.exec(k.querySelector('.fangst').className) || [0, 0])[1]) : 0; }],      // först när hela priset är uppräknat och knapparna har kommit fram. En fin fisk får synas längre
  ['.haj-ok', () => 3500],
  ['.saml-fest.fram .knapp', () => 6000],          // en sjö är klar (samlingar.js)
];
const tryckta = new WeakSet();                      // knapparna på korten som redan är tryckta: kortet ligger kvar en stund medan det flyger till hinken
lager.addEventListener('click', e => { const el = e.target.closest('button'); if (el) { tryckta.add(el); if (nu.el === el) glom(); } }, true);
function hitta() {
  const b = B(), fas = b.fiske.fas, kort = lager.lastElementChild;
  if (kort) for (const [q, tid] of KORT) { const el = kort.querySelector(q), om = el && !tryckta.has(el) && tid(kort); if (om) return { vad: 'kort', el, om, gor: () => el.click() }; }
  if (kort || b.kortOppet) return null;
  if (fas === 'sitter') return { vad: 'kasta', el: knapp, om: VILA, gor: () => b.kasta() };
  if (fas === 'napp') return { vad: 'napp', el: knapp, om: slump(450, 1000), gor: () => b.hugg() };
  if (fas === 'boss' && window.Boss.strid.lage === 'trott') return { vad: 'drag', el: knapp, om: slump(500, 1100), gor: () => b.hugg() };
  return null;
}
let nekad = 0;                                     // kast i rad som inte gick
function steg() {
  if (!pa) { if (!lager.firstElementChild) sida.classList.remove('auto-rum'); return; }      // kortet som var uppe behåller sin plats tills det är stängt
  const b = B(), t = performance.now(); if (document.hidden) return;
  if (window.SPARNING.pausad) return av('annan'); if (b.fiske.fas === 'ror' && !b.kortOppet || !vy.classList.contains('aktiv')) return av('akte');
  const ny = hitta(); if (!ny) { if (nu.vad) glom(); return; }
  if (ny.vad !== nu.vad || ny.el !== nu.el) {
    glom(); nu = { ...ny, t }; rakna();
    if (ny.vad === 'kort') { nu.ljus = document.createElement('i'); nu.ljus.className = 'auto-ljus'; nu.ljus.style.animationDuration = ny.om + 'ms'; ny.el.prepend(nu.ljus); }
    if (ny.vad !== 'kasta') nekad = 0;
    return;
  }
  if (t - nu.t < nu.om || nu.trycks) return;
  if (nu.vad === 'kasta') { if (!finns()) return av('tid'); if (full()) return av('full'); if (nekad++ > 2) return av('akte'); }
  const n = nu; n.trycks = true; if (n.el.animate) n.el.animate([{ translate: '0 0' }, { translate: '0 5px', offset: .6 }, { translate: '0 0' }], { duration: TRYCK, easing: 'ease-out' });
  setTimeout(() => { if (pa && nu === n) { const nasta = hitta(); glom(); if (nasta && nasta.vad === n.vad && nasta.el === n.el) n.gor(); } }, TRYCK * .6);      // spelaren kan ha hunnit före
}
setInterval(steg, 100);

// ---------- Kasta-knappen säger att det här kastet blir automatiskt ----------
const visa = () => sida.classList.toggle('auto-kan', window.LIVE.syns('autofiske')); window.LIVE.vidAndring(visa); visa();

// ---------- skärmen hålls tänd ----------
let las = null;
async function vaken() { if (!navigator.wakeLock || document.hidden) return; try { const l = await navigator.wakeLock.request('screen'); if (pa && !las) las = l; else l.release(); } catch (e) {} }      // går inte när batteriet är nästan slut
function somna() { if (las) las.release().catch(() => {}); las = null; }
document.addEventListener('visibilitychange', () => { if (document.hidden) las = null; else if (pa) vaken(); });      // låset försvinner när man byter app

window.Autofiske = {
  FULLT, kastade, stoppa, get pa() { return pa; }, get tand() { return !!las; },
  prova(minuter = 10) { S().egnaEvent = [...(S().egnaEvent || []), { id: 'prov' + Date.now(), typ: 'autofiske', start: new Date().toISOString(), timmar: minuter / 60, procent: 100 }]; window.LIVE.egna = S().egnaEvent; },
};
})();
