// ================= NY VERSION =================
// Laddar om spelet av sig självt när en ny version har lagts ut, så att ingen behöver stänga och öppna det. Ingen ruta och ingen text:
// det sker bara i ett lugnt läge (Melvin 2026-12-22), aldrig mitt i en fångst, en båttur eller ett öppet kort. Lugna lägen är:
//   * när man har gått till en annan app eller släckt skärmen
//   * precis när man kommer tillbaka, innan man har hunnit trycka på något
//   * när spelet har legat stilla i båtvyn en stund utan att någon rört det
// Allt sparas först, och spelet startar i samma flik med båten där den låg.
// Versionen (?v=... på filerna) och version.json skrivs vid utläggningen av test/version.js. Finns de inte, som på den egna datorn, görs inget.
// Dashboarden kan också be om en omladdning (gavor.js). Den väntar på samma lugna lägen.
(() => {
const EGEN = new URL(document.currentScript.src).searchParams.get('v');
const [NR, UTLAGD] = (document.querySelector('meta[name=version]')?.content || '0 0').split(' ').map(Number);      // versionens nummer och när den lades ut (s)
const KOLLA = 5 * 60e3;          // så ofta kollas om det finns en ny version
const STILLA = 30e3;             // så länge ska spelet ha varit orört när det syns
const STILLA_HEL = 180e3;        // i helskärm: längre, för en omladdning avslutar helskärmen (den kommer tillbaka vid nästa tryck, helskarm.js)
const STILLA_BEDD = 8e3;         // när Melvin har bett om det i dashboarden
const DOLD = 2e3;                // så länge ska man ha varit i en annan app
const BORTA = 30e3, NYSS = 15e3; // har man varit borta minst BORTA räknas de första NYSS efter att man kom tillbaka som lugna
const OM_IGEN = 60 * 60e3;       // hjälpte inte omladdningen väntar nästa försök så här länge, så att spelet aldrig laddar om gång på gång
const PROVAD = 'fiske-omladdad', FLIK = 'fiske-flik';      // sessionStorage, rör inte det sparade spelet

let ny = null, bedd = false;     // den nya versionen, och om dashboarden har bett om en omladdning
let rord = Date.now();           // senast någon tryckte eller något hände i spelet
let dold = document.hidden ? Date.now() : 0, tillbaka = 0, kollad = 0, pagar = false, vanta = 0;

// tillbaka till fliken man var i före omladdningen
try {
  const flik = sessionStorage.getItem(FLIK); sessionStorage.removeItem(FLIK);
  const b = flik && [...document.querySelectorAll('#flikar button')].find(b => b.dataset.v === flik);
  if (b && !b.classList.contains('vald')) b.click();
} catch (e) {}

// händer det inget i spelet? På en guld- eller diamantplats väntar vi: platsen finns bara kvar så länge båten ligger där.
function lugnt() {
  const B = window.__bat, P = window.POV3D;
  return !!B && B.redo && !window.Fiske.upptagen && !document.getElementById('lager').firstElementChild && !B.kortOppet && B.fiske.fas === 'sitter' && !(B.zoomKvar > 0)
    && !(P && P.aktiv) && !B.mal && !B.hall && B.bat.v < 8 && !window.Platser.vid(B.bat.x, B.bat.y).ring
    && !(window.Boss && window.Boss.vid(B.bat.x, B.bat.y));          // och inte vid en boss (boss.js), som annars glömmer hur trött den är
}
function ratt() {
  const nu = Date.now();
  if (!lugnt()) return false;
  if (document.hidden) return nu - dold >= DOLD;
  if (nu - tillbaka < NYSS && rord < tillbaka) return true;
  return document.getElementById('vy-bat').classList.contains('aktiv') && nu - rord >= (bedd ? STILLA_BEDD : document.fullscreenElement || document.webkitFullscreenElement ? STILLA_HEL : STILLA);
}
function redanProvad(v) {
  const [forra, t] = JSON.parse(sessionStorage.getItem(PROVAD) || '[]');
  return forra === v && Date.now() - t < OM_IGEN;
}
async function hamta(adress) {
  const av = new AbortController(), klocka = setTimeout(() => av.abort(), 4e3);      // svarar nätet långsamt väntar vi hellre än att visa en tom sida
  try { const svar = await fetch(adress, { cache: 'no-store', signal: av.signal }); if (!svar.ok) throw new Error(svar.status); return await svar.text(); }
  finally { clearTimeout(klocka); }
}
const utlagd = async () => JSON.parse(await hamta('version.json?' + Date.now())).v;      // aldrig från en kopia (sw.js), så svaret visar också att nätet fungerar

async function kolla() {
  kollad = Date.now();
  try { const v = await utlagd(); ny = v && v !== EGEN ? v : null; } catch (e) {}          // inget nät: prova igen nästa gång
  steg();
}
async function laddaOm() {
  const v = await utlagd(); if (!v) return;
  if (!bedd && (v === EGEN || redanProvad(v))) return;
  // Sidan kan ligga kvar i den gamla versionen någon minut efter en utläggning. Vänta tills den är ny, annars vore omladdningen i onödan.
  if (!(await hamta(location.pathname)).includes('?v=' + v + '"') || !ratt()) return;
  const flik = document.querySelector('#flikar .vald');
  sessionStorage.setItem(PROVAD, JSON.stringify([v, Date.now()]));                         // går det inte att minnas görs ingen omladdning
  sessionStorage.setItem(FLIK, flik ? flik.dataset.v : '');
  window.SPARNING.laddaOm(window.SPEL.S);
}
function steg() {
  const nu = Date.now();
  if (!document.hidden && !lugnt()) rord = nu;
  if (nu - kollad > KOLLA) { kolla(); return; }
  if (pagar || nu < vanta || !(ny || bedd) || !ratt()) return;
  try { if (!bedd && redanProvad(ny)) return; } catch (e) { return; }
  pagar = true;
  laddaOm().catch(() => {}).finally(() => { pagar = false; vanta = Date.now() + 10e3; });
}

window.Uppdatering = { bedd() { bedd = true; }, get version() { return EGEN; }, get egen() { return EGEN ? [EGEN, NR || 0, UTLAGD || 0] : null; } };
if (!EGEN) return;
for (const typ of ['pointerdown', 'pointermove', 'keydown', 'wheel']) addEventListener(typ, () => { rord = Date.now(); }, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => {
  const nu = Date.now();
  if (document.hidden) dold = nu; else { tillbaka = nu - dold >= BORTA ? nu : 0; if (!tillbaka) rord = nu; }
  vanta = 0; kolla();
});
setInterval(steg, 1000);
})();
