// ================= TITTA RUNT I 3D-VYN GENOM ATT VRIDA TELEFONEN =================
// Telefonens rörelsesensor vrider blicken i 3D-vyn (pov3d.js), som om man höll upp ett fönster mot sjön.
//   * Håller man telefonen som vanligt står bilden helt stilla (Melvin 2026-12-22). Skakningar, tryck och en hand som sakta sjunker
//     märks inte. Först när man börjar vrida den på riktigt (DOD) följer blicken med, mjukt från noll.
//   * Hur man håller den från början spelar ingen roll, bara ändringen räknas.
//   * Har man inte vridit särskilt mycket på 3 sekunder glider blicken mjukt tillbaka mot kroken, och så som man håller
//     telefonen då blir det nya "rakt fram".
// Telefoner utan sensor, eller där spelaren säger nej, får 3D-vyn precis som förut.
// iPhone (och nyare Chrome) kräver att spelaren godkänner sensorn, och frågan får bara ställas i samband med ett tryck: se fraga().
(() => {
const GRAD = Math.PI / 180;
const DOD = 12 * GRAD, MJUK = 8 * GRAD;  // så mycket får telefonen vridas utan att något händer, och sedan tar blicken fart under så många grader
const MER = { sida: 1.8, upp: 1.6 };     // därefter vrids blicken mer än telefonen, så att man kan se bakåt i båten utan att vrida sig helt om
const VANTA = 3;                         // sekunder utan tydlig vridning innan blicken går hem till kroken
const TYDLIG = 6 * GRAD, VAND = 10 * GRAD;   // så stor vridning börjar om tiden när man tittar runt / avbryter vägen hem
const GLOM = 1.5;                        // sekunder: långsammare rörelser än så glöms bort (handen som sakta sjunker)
const NER = -62 * GRAD, UPP = 48 * GRAD; // hur långt ner och upp man kan titta, räknat från blicken mot kroken
const FJADER = 2.7;                      // hur snabbt blicken går hem (fjäder utan studs)
const VARV = 2 * Math.PI;
const klamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- blicken ----------
// 'hemma': tittar på kroken, bilden står still. 'fri': spelaren tittar runt. 'hem': blicken är på väg tillbaka till kroken.
let tillstand = 'hemma', stilla = 0;          // stilla: sekunder sedan den senaste tydliga vridningen
let sida = 0, upp = 0, fartS = 0, fartU = 0;     // dit blicken är på väg (radianer från kroken, + = vänster och uppåt)
let bas = 0;                             // hela varv: har man snurrat mer än ett halvt varv ligger kroken närmast åt andra hållet
let vyS = 0, vyU = 0;                    // det som visas: samma sak, utan sensorns små hack
let resaS = 0, resaU = 0;                // hur telefonen har vridits sedan start
let nollS = 0, nollU = 0;                // läget som är "rakt fram"
let ankS = 0, ankU = 0;                  // läget som tydliga vridningar mäts från

// från telefonens vridning till blickens: inget alls inom DOD, sedan mjukt snabbare. bakat() är samma sak baklänges.
function fram(s, u) {
  const r = Math.hypot(s, u), x = r - DOD; if (x <= 0) return [0, 0];
  const k = (x < MJUK ? x * x / (2 * MJUK) : x - MJUK / 2) / r; return [s * k * MER.sida, u * k * MER.upp];
}
function bakat(a, b) {
  const s = a / MER.sida, u = b / MER.upp, y = Math.hypot(s, u); if (y < 1e-6) return [0, 0];
  const k = (DOD + (y < MJUK / 2 ? Math.sqrt(2 * MJUK * y) : y + MJUK / 2)) / y; return [s * k, u * k];
}
function siktaOm() { const [s, u] = bakat(sida - bas, upp); nollS = resaS - s; nollU = resaU - u; }   // "rakt fram" så att blicken inte hoppar

function vrid(s, u) {                    // telefonen vreds s radianer åt vänster och u uppåt
  resaS += s; resaU += u;
  if (tillstand === 'hem') {             // på väg hem följer blicken fortfarande med, men mindre och mindre, så att den landar stilla
    const k = Math.min(1, Math.hypot(sida - bas, upp) / (15 * GRAD)); sida += s * k * MER.sida; upp = klamp(upp + u * k * MER.upp, NER, UPP);
  }
}
function hem() { if (tillstand === 'fri') { tillstand = 'hem'; fartS = fartU = 0; } }
// ett steg framåt i tiden. Svarar true om spelaren just vred telefonen tydligt (då börjar även utzoomningen om, se pov3d.js)
function steg(dt) {
  const glom = 1 - Math.exp(-dt / GLOM); let vred = false;
  if (tillstand === 'hemma') {
    nollS += (resaS - nollS) * glom; nollU += (resaU - nollU) * glom;
    if (Math.hypot(resaS - nollS, resaU - nollU) > DOD) { tillstand = 'fri'; bas = 0; vred = true; }
  } else if (Math.hypot(resaS - ankS, resaU - ankU) > (tillstand === 'fri' ? TYDLIG : VAND)) {
    if (tillstand === 'hem') { tillstand = 'fri'; siktaOm(); }
    vred = true;
  }
  if (vred) { stilla = 0; ankS = resaS; ankU = resaU; }
  else { ankS += (resaS - ankS) * glom; ankU += (resaU - ankU) * glom; stilla += dt; if (stilla >= VANTA) hem(); }
  if (tillstand === 'fri') {
    const [s, u] = fram(resaS - nollS, resaU - nollU); sida = bas + s; upp = klamp(u, NER, UPP);
    if (upp !== u) siktaOm();            // längst upp eller ner: vänder man telefonen följer blicken med direkt
  } else if (tillstand === 'hem') {           // till kroken, närmaste vägen runt
    bas = VARV * Math.round(sida / VARV);
    fartS += (-2 * FJADER * fartS - FJADER * FJADER * (sida - bas)) * dt; sida += fartS * dt;
    fartU += (-2 * FJADER * fartU - FJADER * FJADER * upp) * dt; upp += fartU * dt;
    if (Math.hypot(sida - bas, upp) < .3 * GRAD) { tillstand = 'hemma'; vyS -= bas; sida = upp = bas = 0; nollS = resaS; nollU = resaU; }
  }
  const j = 1 - Math.exp(-dt / .06); vyS += (sida - vyS) * j; vyU += (upp - vyU) * j;
  if (tillstand === 'hemma' && Math.hypot(vyS, vyU) < 1e-4) vyS = vyU = 0;
  return vred;
}
// räkna om blicken till samma riktning men högst ett halvt varv från noll, när den läggs till vinkeln mot
function kortast(mot) { const n = VARV * Math.round((mot + vyS) / VARV); sida -= n; vyS -= n; bas -= n; }
function nolla() { tillstand = 'hemma'; stilla = sida = upp = fartS = fartU = bas = vyS = vyU = 0; nollS = ankS = resaS; nollU = ankU = resaU; }

// ---------- sensorn ----------
// Webbläsaren ger telefonens läge som tre vinklar. De hoppar i vissa lägen (t.ex. när telefonen hålls rakt upp), så läget räknas om
// till en kvaternion, och bara vridningen sedan förra mätningen används.
const gg = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
const konj = q => [q[0], -q[1], -q[2], -q[3]];
function lage(alpha, beta, gamma) {
  const a = alpha * GRAD / 2, b = beta * GRAD / 2, c = gamma * GRAD / 2;
  return gg(gg([Math.cos(a), 0, 0, Math.sin(a)], [Math.cos(b), Math.sin(b), 0, 0]), [Math.cos(c), 0, Math.sin(c), 0]);
}
// vridningen mellan två lägen: [åt vänster, uppåt] så som spelaren ser det. skarm = skärmens vridning i grader (0 stående, 90 liggande)
function skillnad(fran, till, skarm) {
  let d = gg(till, konj(fran)); if (d[0] < 0) d = d.map(x => -x);
  const s = Math.hypot(d[1], d[2], d[3]); if (s < 1e-9) return [0, 0];
  const v = 2 * Math.atan2(s, d[0]); if (v > 1) return null;      // ett hopp i sensorn, inte en hand
  const w = [d[1] / s * v, d[2] / s * v, d[3] / s * v];           // vridningen i rummet, z = rakt upp
  const t = skarm * GRAD, h = gg(gg(till, [0, Math.cos(t), -Math.sin(t), 0]), konj(till));   // skärmens högerriktning i rummet
  const u = w[0] * h[1] + w[1] * h[2] + w[2] * h[3];
  // åt sidan: runt lodlinjen, men man får också vrida telefonen kring sin egen mitt när den hålls lutad. Att luta den som en ratt gör inget.
  const rest = Math.sqrt(Math.max(0, v * v - u * u));
  return [Math.sign(w[2]) * Math.min(Math.abs(w[2]) * 1.41, rest), u];
}
let fore = null, foreSkarm = 0, foreTid = 0, igang = false;
const skarmVinkel = () => (window.screen && screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : window.orientation) || 0;
function matning(e) {
  if (typeof e.alpha !== 'number' || typeof e.beta !== 'number' || typeof e.gamma !== 'number') return;   // ingen sensor
  const q = lage(e.alpha, e.beta, e.gamma), s = skarmVinkel(), nu = performance.now();
  const d = fore && s === foreSkarm && nu - foreTid < 500 ? skillnad(fore, q, s) : null;
  fore = q; foreSkarm = s; foreTid = nu;
  if (d) vrid(d[0], d[1]);
}
// sensorn är bara igång medan man är i 3D-vyn (sparar batteri)
function pa(vill) {
  if (vill === igang) return; igang = vill; fore = null;
  if (vill) addEventListener('deviceorientation', matning); else removeEventListener('deviceorientation', matning);
}

// ---------- lov att använda sensorn ----------
const NEJ = 'fiske-gyro-nej', PAUS = 30 * 864e5;     // sagt nej: fråga inte igen på 30 dagar (egen nyckel, rör inte det sparade spelet)
let fragat = false;
function fraga() {                       // måste anropas direkt i ett tryck
  const D = window.DeviceOrientationEvent;
  if (fragat || !D || typeof D.requestPermission !== 'function') return;
  try { if (Date.now() - (+localStorage.getItem(NEJ) || 0) < PAUS) return; } catch (e) {}
  fragat = true;
  D.requestPermission().then(svar => {
    if (svar !== 'granted') { try { localStorage.setItem(NEJ, Date.now()); } catch (e) {} return; }
    if (igang) { pa(false); pa(true); }  // börja lyssna på nytt nu när det är tillåtet
  }).catch(() => { fragat = false; });
}

window.GYRO = { pa, steg, hem, kortast, nolla, fraga, vrid, matning, lage, skillnad, VANTA, get sida() { return vyS; }, get upp() { return vyU; }, get fri() { return tillstand === 'fri'; }, get kvar() { return tillstand === 'fri' ? VANTA - stilla : 0; } };
})();
