// Kontrollerar att blicken i 3D-vyn följer telefonen rätt (prototyp/gyro.js): riktningarna, små skakningar och de 3 sekunderna.
// Kör: node test/gyro.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const kod = fs.readFileSync(path.join(__dirname, '..', 'prototyp', 'gyro.js'), 'utf8');
const G = Math.PI / 180, DT = 1 / 60;
let nu = 0, vinkel = 0, lyssnare = null;
function nytt(extra = {}) {
  const lager = {}, window = { screen: { orientation: { get angle() { return vinkel; } } }, ...extra };
  const ctx = vm.createContext({ window, get screen() { return window.screen; }, performance: { now: () => nu * 1000 }, Date, Math, console,
    localStorage: { getItem: k => lager[k] ?? null, setItem: (k, v) => { lager[k] = String(v); } },
    addEventListener: (n, f) => { lyssnare = f; }, removeEventListener: () => { lyssnare = null; } });
  nu = 0; vinkel = 0; lyssnare = null; vm.runInContext(kod, ctx); return Object.assign(window.GYRO, { lager });
}
// telefonens läge som en matris (kolumner = telefonens x, y, z i rummet, z = upp), och de tre vinklarna som webbläsaren skickar
const mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const rot = (axel, v) => { const c = Math.cos(v), s = Math.sin(v); return { x: [[1, 0, 0], [0, c, -s], [0, s, c]], y: [[c, 0, s], [0, 1, 0], [-s, 0, c]], z: [[c, -s, 0], [s, c, 0], [0, 0, 1]] }[axel]; };
function vinklar(R) {
  const b = Math.asin(Math.max(-1, Math.min(1, R[2][1]))), ner = R[2][2] < 0;       // R = Rz(alpha) Rx(beta) Ry(gamma)
  let alpha = Math.atan2(-R[0][1], R[1][1]), beta = b, gamma = Math.atan2(-R[2][0], R[2][2]);
  if (ner) { alpha += Math.PI; beta = Math.PI - b; gamma = Math.atan2(R[2][0], -R[2][2]); }
  const run = x => Math.round(x / G * 10) / 10;                                     // webbläsaren avrundar till 0,1 grader
  return { alpha: (run(alpha) + 360) % 360, beta: run(beta), gamma: run(gamma) };
}
// kör t sekunder: hall(u) ger telefonens läge, u går 0 -> 1
function kor(g, t, hall, var60) { const n = Math.round(t / DT); let vred = 0; for (let i = 1; i <= n; i++) { nu += DT; lyssnare(vinklar(hall(i / n, nu))); if (g.steg(DT)) vred++; if (var60) var60(g); } return vred; }
const luta = v => rot('x', v * G);                                                  // 90 = telefonen rakt upp, 0 = platt på bordet
const nara = (a, b, tol, vad) => assert(Math.abs(a / G - b) <= tol, `${vad}: ${(a / G).toFixed(1)}°, skulle vara ${b}°`);

// 1. Vrider man telefonen 40° åt vänster ser man 60° åt vänster, oavsett hur den hålls. Även rakt upp, där sensorns vinklar hoppar.
for (const l of [15, 40, 60, 85, 90, 95]) for (const at of [1, -1]) {
  const g = nytt(); g.pa(true); kor(g, .1, () => luta(l));
  kor(g, .8, u => mul(rot('z', at * 40 * G * u), luta(l))); kor(g, .4, () => mul(rot('z', at * 40 * G), luta(l)));
  nara(g.sida, at * 60, 5, `vriden ${at * 40}° med lutning ${l}°`); nara(g.upp, 0, 2, 'höjden');
}
// 2. Lutar man telefonen uppåt eller neråt följer blicken med, och den stannar vid gränserna
for (const v of [25, -25]) { const g = nytt(); g.pa(true); kor(g, .1, () => luta(60)); kor(g, .6, u => luta(60 + v * u)); kor(g, .3, () => luta(60 + v)); nara(g.upp, v * 1.2, 4, 'upp/ner'); nara(g.sida, 0, 1, 'sidan'); }
{ const g = nytt(); g.pa(true); kor(g, .1, () => luta(80)); kor(g, .8, u => luta(80 - 79 * u)); kor(g, .3, () => luta(1)); nara(g.upp, -62, 1, 'längst ner'); }
// 3. Liggande skärm (telefonen vriden ett kvarts varv åt vardera hållet): samma riktningar
for (const v of [90, 270]) {
  const g = nytt(); vinkel = v; g.pa(true); const H = l => mul(luta(l), rot('z', v * G));
  kor(g, .1, () => H(60)); kor(g, .8, u => mul(rot('z', 40 * G * u), H(60))); kor(g, .3, () => mul(rot('z', 40 * G), H(60)));
  nara(g.sida, 60, 5, 'liggande ' + v); nara(g.upp, 0, 2, 'liggande, höjden');
  const f = nytt(); vinkel = v; f.pa(true); kor(f, .1, () => H(60)); kor(f, .6, u => H(60 + 25 * u)); kor(f, .3, () => H(85)); nara(f.upp, 30, 4, 'liggande uppåt');
}
// 4. Lutar man en upprätt telefon som en ratt händer (nästan) ingenting
{ const g = nytt(); g.pa(true); kor(g, .1, () => luta(90)); kor(g, .8, u => mul(luta(90), rot('z', 40 * G * u))); nara(g.sida, 0, 3, 'ratt'); }
// 5. Skakiga händer (upp till 2,5° hit och dit) och en hand som sakta sjunker räknas aldrig som att vrida, och bilden rör sig bara lite
{
  const g = nytt(); let mest = 0; g.pa(true);
  const vred = kor(g, 30, (u, t) => mul(rot('z', (1.5 * Math.sin(t * 9) + Math.sin(t * 2.1)) * G), luta(60 - 20 * u + 1.5 * Math.sin(t * 7.3))), g => { mest = Math.max(mest, Math.hypot(g.sida, g.upp)); });
  assert.strictEqual(vred, 0, 'skakningar räknades som vridning'); assert(mest < 5 * G, 'bilden rör sig ' + (mest / G).toFixed(1) + '° av skakningar');
}
// 6. Efter 3 sekunder utan tydlig vridning går blicken hem, mjukt, och en ny vridning börjar om tiden
{
  const g = nytt(), skak = t => rot('z', Math.sin(t * 8) * G), hall = (v, t) => mul(rot('z', v * G), mul(skak(t), luta(65))); g.pa(true);
  kor(g, .1, (u, t) => hall(0, t)); assert(kor(g, .8, (u, t) => hall(60 * u, t)) > 0);
  kor(g, 2.8, (u, t) => hall(60, t)); nara(g.sida, 90, 6, 'kvar efter 2,8 s'); assert(g.fri);
  assert(kor(g, .5, (u, t) => hall(60 - 25 * u, t)) > 0, 'en tydlig vridning ska märkas');
  kor(g, 2.7, (u, t) => hall(35, t)); assert(g.fri, 'tiden ska ha börjat om'); nara(g.sida, 52, 6, 'efter andra vridningen');
  let fart = 0, f = g.sida; kor(g, 3, (u, t) => hall(35, t), g => { fart = Math.max(fart, Math.abs(g.sida - f) / DT); f = g.sida; });
  assert(!g.fri); nara(g.sida, 0, 3, 'hemma'); assert(fart < 130 * G, 'hemvägen är ryckig: ' + (fart / G).toFixed(0) + '°/s');
}
// 7. Vrider man sig mer än ett halvt varv går blicken hem närmaste vägen, och kortast() ändrar aldrig riktningen
{
  const g = nytt(); g.vrid(150 * G, 0); g.steg(DT); for (let i = 0; i < 60; i++) g.steg(DT); nara(g.sida, 225, 1, 'mer än ett halvt varv');
  const fore = g.sida; g.kortast(30 * G); assert(Math.abs(Math.sin((g.sida - fore) / 2)) < 1e-9 && Math.abs(g.sida + 30 * G) <= Math.PI);
  for (let i = 0; i < 600; i++) g.steg(DT); assert(Math.abs(Math.sin(g.sida / 2)) < .01, 'hemma igen');
}
// 8. Telefoner utan sensor, och hopp i sensorn, ändrar ingenting
{ const g = nytt(); g.pa(true); lyssnare({ alpha: null, beta: null, gamma: null }); lyssnare({ alpha: 0, beta: 60, gamma: 0 }); nu += DT; lyssnare({ alpha: 140, beta: 60, gamma: 0 }); g.steg(DT); assert.strictEqual(g.sida, 0); g.pa(false); assert.strictEqual(lyssnare, null); }
// 9. Lov: frågar en gång. Säger man nej frågas inte igen på 30 dagar. Går frågan inte att ställa får man den vid nästa kast.
(async () => {
  const vanta = () => new Promise(r => setTimeout(r, 0));
  for (const [svar, gissa] of [['granted', 0], ['denied', 1], [null, 0]]) {
    let n = 0; const D = { requestPermission: () => { n++; return svar ? Promise.resolve(svar) : Promise.reject(new Error('inget tryck')); } }, g = nytt({ DeviceOrientationEvent: D });
    g.fraga(); await vanta(); g.fraga(); await vanta();
    assert.strictEqual(n, svar ? 1 : 2); assert.strictEqual(Object.keys(g.lager).length, gissa);
  }
  nytt().fraga();
  console.log('Blicken följer telefonen som den ska');
})();
