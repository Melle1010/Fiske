// Ritar bottarnas fiskeplatser och rutterna mellan dem, och skriver src/rutter.js.
// Använder spelets egen vägsökning och mjuka kurvor (prototyp/vag.js), så rutterna går där en riktig båt kan åka.
// Kör när kartan har ändrats: node verktyg/rutter.mjs   och sedan node botttest.mjs. En annan värld: --varld amazonas (se karta.mjs)
import fs from 'node:fs';
import vm from 'node:vm';
import { strandfalt, omradesfalt, las, serverfil, OMR, FRAN, START, KANT, HEMMA } from './karta.mjs';
const { bredd, hojd, fritt } = strandfalt(), omrade = omradesfalt();
const ctx = { window: { addEventListener() {} }, performance: { now: () => 0 }, console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../../prototyp/vag.js', import.meta.url), 'utf8'), ctx);
const V = ctx.window.Vagsok;
// alla områden som finns inom r från en plats: båten ska aldrig råka sticka in i ett låst område
const runt = (x, y, r) => [0, 1, 2, 3, 4, 5, 6, 7].map(k => omrade(x + Math.cos(k * .785) * r, y + Math.sin(k * .785) * r));

// Områden som låses upp senare än de två platserna räknas som land, så att ingen rutt behöver gå genom dem
const sparrad = OMR.map((_, o) => (x, y) => { const f = fritt(x, y); return f > 0 && runt(x, y, 150).some(q => q > o) ? -20 : f; });
// platsen ska gå att nå från starten i Hemsjön utan att passera ett område som låses upp senare
const nas = (x, y, o) => { const v = V.hitta(sparrad[o], bredd, hojd, START, { x, y }, KANT), m = v && v[v.length - 1]; return !!m && Math.hypot(m.x - x, m.y - y) < 30; };

let fro = 7; const slump = () => { fro = (fro * 48271) % 2147483647; return fro / 2147483647; };
//             antal platser, minsta avstånd mellan dem, längst från land
const VILL = !HEMMA ? ytan() : [[12, 800, 700], [5, 600, 520], [16, 900, 900], [5, 600, 520], [10, 800, 700], [8, 800, 700], [14, 1100, 900], [12, 1600, 2500]];
// i en annan värld: fler platser ju mer vatten området har, och längre ut från land där det är stort
function ytan() {
  const { w, h, px } = las('karta.png'), n = OMR.map(() => 0), VE = bredd / w; for (let y = 1; y < h; y += 4) for (let x = 1; x < w; x += 4) if (px[y * w + x]) n[omrade(x * VE, y * VE)] += 16 * VE * VE / 1e6;
  return n.map(a => [Math.max(5, Math.min(16, Math.round(1.7 * Math.sqrt(a)))), a < 12 ? 600 : a < 60 ? 800 : a < 130 ? 1100 : 1600, a < 12 ? 520 : a < 60 ? 700 : a < 130 ? 1000 : 2500]);
}
const platser = [];                                // [x, y, område]
VILL.forEach(([antal, isar, langst], o) => {
  const har = [];
  for (let forsok = 0, d = isar; har.length < antal && forsok < 400000; forsok++) {
    if (forsok % 40000 === 39999) d *= .85;        // trångt: låt platserna ligga tätare
    const x = Math.round(slump() * bredd / 10) * 10, y = Math.round(slump() * hojd / 10) * 10;
    if (omrade(x, y) !== o) continue;
    const f = fritt(x, y); if (f < 300 || f > langst || runt(x, y, 280).some(q => q !== o)) continue;
    if (har.some(p => Math.hypot(p[0] - x, p[1] - y) < d)) continue;
    if (nas(x, y, o)) har.push([x, y, o]);
  }
  console.log(OMR[o], har.length, 'platser');
  platser.push(...har);
});

// vägen mellan två platser: { langd, pts, omr } (omr = alla områden den går genom)
// Går det håller den sig lite längre från land än spelarnas båtar måste, så att bottarna får plats att svänga.
const rymligt = sparrad.map(f => (x, y) => f(x, y));      // egna funktioner: vägsökningen sparar sitt rutnät per funktion och avstånd
const vag = (a, b) => prova(a, b, KANT + 45, rymligt) || prova(a, b, KANT, sparrad);
const prova = (a, b, kant, falt) => {
  const fritt = falt[Math.max(a[2], b[2])];
  const v = V.hitta(fritt, bredd, hojd, { x: a[0], y: a[1] }, { x: b[0], y: b[1] }, kant); if (!v || !v.length) return null;
  const k = V.kurva(fritt, { x: a[0], y: a[1], h: Math.atan2(v[0].y - a[1], v[0].x - a[0]) }, v, kant, { radie: 200, mjuk: 350 });
  const p = Array.from(k.x, (x, i) => [x, k.y[i]]), omr = new Set(p.flatMap(q => runt(...q, 130)));
  return Math.hypot(p[p.length - 1][0] - b[0], p[p.length - 1][1] - b[1]) > 30 ? null : { langd: k.langd, pts: glesa(p, 9), omr };
};
// ta bort punkter som inte behövs: kurvan får ändras högst tol världsenheter
function glesa(p, tol) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p[p.length - 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let i = 0, d = tol;
  for (let k = 1; k < p.length - 1; k++) {
    const t = Math.max(0, Math.min(1, ((p[k][0] - a[0]) * (b[0] - a[0]) + (p[k][1] - a[1]) * (b[1] - a[1])) / (l * l)));
    const e = Math.hypot(p[k][0] - a[0] - (b[0] - a[0]) * t, p[k][1] - a[1] - (b[1] - a[1]) * t); if (e > d) { d = e; i = k; }
  }
  return i ? glesa(p.slice(0, i + 1), tol).concat(glesa(p.slice(i), tol).slice(1)) : [a, b];
}

// Rutter prövas inom varje område och till området det låses upp från (fran i prototyp/omraden.js)
const alla = [];
platser.forEach((a, i) => {
  const till = o => platser.map((p, j) => [Math.hypot(p[0] - a[0], p[1] - a[1]), j]).filter(([, j]) => platser[j][2] === o && (o !== a[2] || j > i)).sort((x, y) => x[0] - y[0]);
  for (const [, j] of [...till(a[2]).slice(0, 6), ...(a[2] ? till(FRAN[a[2]]).slice(0, 3) : [])]) { const v = vag(a, platser[j]); if (v) alla.push({ i, j, ...v }); }
});
// Först de rutter som behövs för att allt ska hänga ihop. Områdena tas i den ordning de låses upp, så att en bott alltid kan
// åka mellan alla områden den har öppnat utan att gå genom ett låst. Sedan läggs rutter till de närmaste grannarna till.
const grad = platser.map(() => 0), valda = [], grupp = platser.map((_, i) => i), rot = i => grupp[i] === i ? i : (grupp[i] = rot(grupp[i]));
const ta = r => { grad[r.i]++; grad[r.j]++; valda.push(r); };
alla.sort((a, b) => a.langd - b.langd);
for (let o = 0; o < OMR.length; o++) {
  for (const r of alla) if (Math.max(...r.omr) === o && rot(r.i) !== rot(r.j)) { grupp[rot(r.i)] = rot(r.j); ta(r); }
  if (new Set(platser.map((p, i) => p[2] <= o ? rot(i) : -1).filter(i => i >= 0)).size > 1) throw new Error('allt hänger inte ihop när ' + OMR[o] + ' har öppnats');
}
for (const r of alla) if (!valda.includes(r) && r.omr.size === 1 && grad[r.i] < 4 && grad[r.j] < 4) ta(r);
const t = n => Math.round(n / 5);
const ut = `// Skapad av verktyg/rutter.mjs, ändra inte för hand. Mått i femtal världsenheter.
// PLATSER: x,y,område. RUTTER: plats a, plats b, områden som passeras (bitar), och punkterna mellan dem.
export const PLATSER = '${platser.map(p => [t(p[0]), t(p[1]), p[2]].join()).join(' ')}';
export const RUTTER = [
${valda.map(r => `  '${[r.i, r.j, [...r.omr].reduce((s, o) => s | 1 << o, 0)].join()} ${r.pts.slice(1, -1).map(p => t(p[0]) + ',' + t(p[1])).join(' ')}',`).join('\n')}
];
`;
fs.mkdirSync(new URL('.', serverfil('rutter.js')), { recursive: true });
fs.writeFileSync(serverfil('rutter.js'), ut);
console.log(platser.length, 'platser,', valda.length, 'rutter,', ut.length, 'tecken, längsta', Math.round(Math.max(...valda.map(r => r.langd))));
