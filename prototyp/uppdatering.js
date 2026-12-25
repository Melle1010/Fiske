// ================= NY VERSION =================
// Laddar om spelet av sig självt när en ny version har lagts ut, så att ingen behöver stänga och öppna det. Ingen ruta och ingen text:
// det sker bara i ett lugnt läge (Melvin 2026-12-22), aldrig mitt i en fångst eller ett öppet kort. Lugna lägen är:
//   * ute med båten, även medan den åker, så fort ingen trycker eller håller på skärmen
//   * när man har gått till en annan app eller släckt skärmen
//   * precis när man kommer tillbaka, innan man har hunnit trycka på något
// Allt sparas först, och spelet startar i samma flik med båten där den låg. Var båten på väg någonstans fortsätter den dit.
// Medan spelet startar visas en bild av hur det såg ut precis innan, så att skärmen inte blinkar (index.html, omladdBild).
// Versionen (?v=... på filerna) och version.json skrivs vid utläggningen av test/version.js. Finns de inte, som på den egna datorn, görs inget.
// Dashboarden kan också be om en omladdning (gavor.js). Den väntar på samma lugna lägen.
(() => {
const EGEN = new URL(document.currentScript.src).searchParams.get('v');
const [NR, UTLAGD] = (document.querySelector('meta[name=version]')?.content || '0 0').split(' ').map(Number);      // versionens nummer och när den lades ut (s)
const KOLLA = 30e3;              // så ofta kollas om det finns en ny version
const LUGN = 2e3;                // så lång tid ska ha gått sedan senaste trycket (eller sedan kortet stängdes) när spelet syns
const DOLD = 2e3;                // så länge ska man ha varit i en annan app
const BORTA = 30e3, NYSS = 15e3; // har man varit borta minst BORTA räknas de första NYSS efter att man kom tillbaka som lugna
const OM_IGEN = 60 * 60e3;       // hjälpte inte omladdningen väntar nästa försök så här länge, så att spelet aldrig laddar om gång på gång
const PROVAD = 'fiske-omladdad', FLIK = 'fiske-flik', RESA = 'fiske-resa', BILD = 'fiske-bild';      // sessionStorage, rör inte det sparade spelet

let ny = null, bedd = false;     // den nya versionen, och om dashboarden har bett om en omladdning
let rord = Date.now();           // senast någon tryckte eller något hände i spelet
const fingrar = new Set();       // de som är nere på skärmen just nu
let dold = document.hidden ? Date.now() : 0, tillbaka = 0, kollad = 0, pagar = false, vanta = 0;

// tillbaka till fliken man var i före omladdningen
try {
  const flik = sessionStorage.getItem(FLIK); sessionStorage.removeItem(FLIK);
  const b = flik && [...document.querySelectorAll('#flikar button')].find(b => b.dataset.v === flik);
  if (b && !b.classList.contains('vald')) b.click();
} catch (e) {}
// båten fortsätter dit den var på väg, om den ligger kvar där den var och ingen har hunnit trycka. Sedan tas bilden bort.
let resa = null;
try { resa = JSON.parse(sessionStorage.getItem(RESA)); sessionStorage.removeItem(RESA); } catch (e) {}
(function fortsatt() {
  const bild = document.getElementById('omladdBild'), B = window.__bat; if (!bild && !resa) return;
  if (!B || !B.klar) { setTimeout(fortsatt, 50); return; }
  if (resa && !fingrar.size && !B.mal && Math.hypot(B.bat.x - resa.x, B.bat.y - resa.y) < 60) { B.akTill(resa.mal.x, resa.mal.y); if (B.mal) { B.bat.v = resa.v; if (window.TURBO) window.TURBO.fortsatt(resa.akt); } }
  resa = null; if (bild) { bild.classList.add('borta'); setTimeout(() => bild.remove(), 300); }
})();

// Händer det inget i spelet som en omladdning skulle avbryta? På en guld- eller diamantplats, eller i ett kustområde, väntar vi: platsen finns bara kvar så länge
// båten ligger där. Och vid en boss (boss.js), som annars glömmer hur trött den är.
function lugnt() {
  const B = window.__bat, P = window.POV3D, pl = B && B.redo ? window.Platser.vid(B.bat.x, B.bat.y) : {};
  return !!B && B.redo && !window.Fiske.upptagen && !(window.BATSTIL && window.BATSTIL.oppen) && !document.querySelector('#lager > *, .omr-kort, .omr-fest') && !B.kortOppet && ['sitter', 'ror'].includes(B.fiske.fas) && !B.kastarSnart
    && !(B.zoomKvar > 0) && B.zoom < 1.05 && !(P && P.aktiv) && !B.hall && !(pl.ring || pl.kust) && !(window.Boss && window.Boss.vid(B.bat.x, B.bat.y));
}
function ratt() {
  const nu = Date.now();
  if (!lugnt() || fingrar.size) return false;
  if (document.hidden) return nu - dold >= DOLD;
  if (nu - tillbaka < NYSS && rord < tillbaka) return true;
  return document.getElementById('vy-bat').classList.contains('aktiv') && nu - rord >= LUGN;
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

// det som bara behövs fram till att spelet har startat igen: vart båten var på väg och hur det såg ut
function minns() {
  const B = window.__bat, flik = document.querySelector('#flikar .vald');
  sessionStorage.setItem(FLIK, flik ? flik.dataset.v : '');
  const dit = B.mal ? { x: B.bat.x, y: B.bat.y, v: B.bat.v, akt: window.TURBO ? window.TURBO.tid : 0, mal: { x: B.mal.x, y: B.mal.y } } : resa;
  if (dit) sessionStorage.setItem(RESA, JSON.stringify(dit));
  if (document.hidden || !document.getElementById('vy-bat').classList.contains('aktiv')) return;
  const vatten = document.getElementById('batGL'), duk = document.createElement('canvas'), x = duk.getContext('2d'); duk.width = vatten.width; duk.height = vatten.height;
  B.ritaNu(performance.now());                               // vattnet går bara att kopiera precis när det har ritats
  for (const c of [vatten, document.getElementById('batCanvas')]) x.drawImage(c, 0, 0, duk.width, duk.height);
  sessionStorage.setItem(BILD, JSON.stringify([duk.toDataURL('image/jpeg', .85), document.getElementById('pengarTal').textContent]));
}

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
  sessionStorage.setItem(PROVAD, JSON.stringify([v, Date.now(), document.hidden || rord < tillbaka ? 0 : 1]));                         // går det inte att minnas görs ingen omladdning. 1 sist = mitt i spelet: då väntar konto.js med inloggningen
  try { minns(); } catch (e) {}
  if (window.Dagbok) window.Dagbok.skriv('laddarom');
  window.SPARNING.laddaOm(window.SPEL.S);
}
function steg() {
  const nu = Date.now();
  if (!document.hidden && !lugnt()) rord = nu;
  if (nu - kollad > KOLLA) { kolla(); return; }
  if (pagar || nu < vanta || !(ny || bedd) || !ratt()) return;
  try { if (!bedd && redanProvad(ny)) return; } catch (e) { return; }
  pagar = true;
  laddaOm().catch(() => {}).finally(() => { pagar = false; vanta = Date.now() + 5e3; });
}

window.Uppdatering = { bedd() { bedd = true; }, get version() { return EGEN; }, get egen() { return EGEN ? [EGEN, NR || 0, UTLAGD || 0] : null; } };
if (!EGEN) return;
for (const typ of ['pointerdown', 'pointerup', 'pointercancel', 'keydown', 'wheel']) addEventListener(typ, e => {
  rord = Date.now(); if (typ === 'pointerdown') fingrar.add(e.pointerId); else if (e.pointerId !== undefined) fingrar.delete(e.pointerId);
}, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => {
  const nu = Date.now();
  if (document.hidden) dold = nu; else { tillbaka = nu - dold >= BORTA ? nu : 0; if (!tillbaka) rord = nu; }
  fingrar.clear(); vanta = 0; kolla();
});
setInterval(steg, 1000);
})();
