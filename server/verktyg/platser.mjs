// Delar in vattnet i zoner för guld- och diamantplatserna och väljer var i varje zon de kan dyka upp. Skriver src/platsdata.js.
// Kör när kartan har ändrats: node verktyg/platser.mjs   och sedan node verktyg/platsvagar.mjs och node platstest.mjs
import fs from 'node:fs';
import { strandfalt, omradesfalt, OMR } from './karta.mjs';
const { bredd, hojd, fritt } = strandfalt(), omrade = omradesfalt();

// Antal zoner i varje område. En zon har högst en guldplats och en diamantplats åt gången. Talen är valda så att man hittar
// lika många som när varje spelare hade sina egna platser, i alla områden (node platstest.mjs visar det).
//            Hemsjön, Skogstj., Storsjön, Myrtj., Långsjön, Fjällsjön, Skärgården, Havet
const ZONER = [2, 2, 4, 2, 3, 2, 2, 5];
const OPPET = 420;                                 // hela skenet (radie 300) ligger i öppet vatten
const ISAR = 900;                                  // platser i olika zoner är minst så här långt från varandra
const PER_ZON = 24;                                // så många ställen att välja mellan i varje zon
const R = 50, GB = bredd / R, GH = hojd / R;      // rutnätet som söks igenom

// Går det att åka dit från starten i Hemsjön, bara genom områden som måste vara öppna? (fran i prototyp/omraden.js)
const FRAN = [0, 0, 0, 2, 2, 4, 2, 6];
function nabart(o) {
  const ok = new Set([o]); for (let k = o; k; k = FRAN[k]) ok.add(FRAN[k]);
  const nar = new Uint8Array(GB * GH), ko = [Math.floor(15600 / R) * GB + Math.floor(7000 / R)]; nar[ko[0]] = 1;
  while (ko.length) {
    const i = ko.pop(), x = i % GB, y = (i / GB) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = x + dx, b = y + dy, j = b * GB + a; if (a < 0 || b < 0 || a >= GB || b >= GH || nar[j]) continue;
      const wx = (a + .5) * R, wy = (b + .5) * R; if (fritt(wx, wy) < 60 || !ok.has(omrade(wx, wy))) continue;
      nar[j] = 1; ko.push(j);
    }
  }
  return nar;
}
let fro = 11; const slump = () => { fro = (fro * 48271) % 2147483647; return fro / 2147483647; };
const avst = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const runt = (x, y, r) => [0, 1, 2, 3, 4, 5, 6, 7].map(k => omrade(x + Math.cos(k * .785) * r, y + Math.sin(k * .785) * r));

const mitt = [], kand = [];                        // zonernas mitt [x, y, område] och ställena i dem
OMR.forEach((namn, o) => {
  const nar = nabart(o), p = [];
  for (let i = 0; i < nar.length; i++) {
    if (!nar[i]) continue;
    if (i % GB % 2 || ((i / GB) | 0) % 2) continue;             // var hundrade enhet räcker
    const x = (i % GB) * R, y = ((i / GB) | 0) * R;
    if (omrade(x, y) === o && fritt(x, y) >= OPPET && runt(x, y, OPPET).every(q => q === o)) p.push([x, y]);
  }
  // k-means: jämnstora zoner
  let c = []; const n = ZONER[o];
  while (c.length < n) { let b = null, bd = -1; for (let k = 0; k < 60; k++) { const q = p[Math.floor(slump() * p.length)], d = c.length ? Math.min(...c.map(a => avst(a, q))) : 1; if (d > bd) { bd = d; b = q; } } c.push(b); }
  for (let v = 0; v < 40; v++) {
    const s = c.map(() => [0, 0, 0]);
    for (const q of p) { let b = 0; c.forEach((a, i) => { if (avst(a, q) < avst(c[b], q)) b = i; }); s[b][0] += q[0]; s[b][1] += q[1]; s[b][2]++; }
    c = s.map((a, i) => a[2] ? [a[0] / a[2], a[1] / a[2]] : c[i]);
  }
  for (const a of c) mitt.push([Math.round(a[0]), Math.round(a[1]), o]);
  kand.push(p);
});
const zoner = mitt.map((m, z) => {
  // ställen som hör till zonen, med ett mellanrum till grannzonerna (även i andra områden)
  const egna = kand[m[2]].filter(q => mitt.every((a, i) => i === z || avst(a, q) - avst(m, q) > (a[2] === m[2] ? ISAR : 0)));
  // utspridda: varje nytt ställe är det av några slumpade som ligger längst från de andra
  const val = [];
  while (val.length < Math.min(PER_ZON, egna.length)) {
    let b = null, bd = -1;
    for (let k = 0; k < 25; k++) { const q = egna[Math.floor(slump() * egna.length)], d = val.length ? Math.min(...val.map(a => avst(a, q))) : 1; if (d > bd) { bd = d; b = q; } }
    if (bd <= 0) break; val.push(b);
  }
  console.log(OMR[m[2]].padEnd(13), 'zon', String(z).padStart(2), 'mitt', m[0], m[1], ' ställen', val.length, 'av', egna.length);
  return val.map(q => q.map(v => v / 50).join(',')).join(' ');
});
// allt öppet vatten i ett rutnät med 100 enheter mellan punkterna: växelvis så många som inte går och så många som går, i bas 36
const vatten = new Uint8Array(GB / 2 * GH / 2), langder = []; for (const [x, y] of kand.flat()) vatten[y / 100 * GB / 2 + x / 100] = 1;
for (let i = 0, v = 0; i < vatten.length; v ^= 1) { const fran = i; while (i < vatten.length && vatten[i] === v) i++; langder.push((i - fran).toString(36)); }
fs.writeFileSync(new URL('../src/platsdata.js', import.meta.url), `// Skapad av verktyg/platser.mjs, ändra inte för hand. En rad per zon: ställen där guld- och diamantplatser kan dyka upp (x,y i femtiotal
// världsenheter).
export const ZONER = [
${zoner.map(z => `  '${z}',`).join('\n')}
];
// Allt vatten som är öppet nog för en plats, för Melvins egna platser (narmasteVatten i platser.js)
export const VATTEN = { bredd: ${GB / 2}, langder: '${langder.join(' ')}' };
`);
