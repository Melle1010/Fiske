// Ritar bottarnas fiskeplatser och rutterna mellan dem, och skriver src/rutter.js.
// Använder spelets egen vägsökning och mjuka kurvor (prototyp/vag.js), så rutterna går där en riktig båt kan åka.
// Kör när kartan har ändrats: node verktyg/rutter.mjs   och sedan node botttest.mjs. En annan värld: --varld amazonas (se karta.mjs)
import fs from 'node:fs';
import vm from 'node:vm';
import { strandfalt, omradesfalt, las, serverfil, OMR, FRAN, START, KANT, VE, VARLD, HEMMA } from './karta.mjs';
const { bredd, hojd, fritt } = strandfalt(), omrade = omradesfalt();
// Vägsökningen sparar bara sitt senaste rutnät, så varje avstånd till land får en egen
const vagsok = () => { const ctx = { window: { addEventListener() {} }, performance: { now: () => 0 }, console }; vm.runInNewContext(fs.readFileSync(new URL('../../prototyp/vag.js', import.meta.url), 'utf8'), ctx); return ctx.window.Vagsok; };
// alla områden som finns inom r från en plats: båten ska aldrig råka sticka in i ett låst område
const runt = (x, y, r) => [0, 1, 2, 3, 4, 5, 6, 7].map(k => omrade(x + Math.cos(k * .785) * r, y + Math.sin(k * .785) * r));

// Områden som låses upp senare än de två platserna räknas som land, så att ingen rutt behöver gå genom dem
const spar = (o, x, y) => { const f = fritt(x, y); return f > 0 && runt(x, y, 150).some(q => q > o) ? -20 : f; };
// Mitten av varje ruta räknas ut en gång och minns, för där frågar vägsökningen (samma rutor som i vag.js). HOGST = det område intill som låses upp senast
const GB = Math.ceil(bredd / VE), GH = Math.ceil(hojd / VE), N = GB * GH, mitt = i => [(i % GB + .5) * VE, ((i / GB | 0) + .5) * VE]; let rutor = null;
const LAND = new Float32Array(N), HOGST = new Uint8Array(N); for (let i = 0; i < N; i++) { const [x, y] = mitt(i); LAND[i] = fritt(x, y); if (LAND[i] > 0) HOGST[i] = Math.max(...runt(x, y, 150)); }
const ruta = o => { if (!rutor || rutor.o !== o) rutor = { o, F: LAND.map((f, i) => f > 0 && HOGST[i] > o ? -20 : f), nas: null }; return rutor; };
const sparrad = OMR.map((_, o) => (x, y) => { const a = x / VE - .5, b = y / VE - .5; return Number.isInteger(a) && Number.isInteger(b) && a >= 0 && b >= 0 && a < GB && b < GH ? ruta(o).F[b * GB + a] : spar(o, x, y); });
// platsen ska gå att nå från starten utan att passera ett område som låses upp senare. nas[i] = 1: båten kommer till rutan
function nas(x, y, o) {
  const r = ruta(o), s = Math.floor(START.y / VE) * GB + Math.floor(START.x / VE);
  if (!r.nas) { r.nas = new Uint8Array(N); const ko = [s]; r.nas[s] = 1; while (ko.length) { const i = ko.pop(), a = i % GB; for (const j of [a ? i - 1 : -1, a < GB - 1 ? i + 1 : -1, i - GB, i + GB]) if (j >= 0 && j < N && !r.nas[j] && r.F[j] >= KANT) { r.nas[j] = 1; ko.push(j); } } }
  return !!r.nas[Math.floor(y / VE) * GB + Math.floor(x / VE)];
}

let fro = 7; const slump = () => { fro = (fro * 48271) % 2147483647; return fro / 2147483647; };
//             antal platser, minsta avstånd mellan dem, längst från land
const VILL = !HEMMA ? ytan() : [[12, 800, 700], [5, 600, 520], [16, 900, 900], [5, 600, 520], [10, 800, 700], [8, 800, 700], [14, 1100, 900], [12, 1600, 2500]];
// i en annan värld: fler platser ju mer vatten området har, och längre ut från land där det är stort
function ytan() {
  const { w, h, px } = las('karta.png'), n = OMR.map(() => 0); for (let y = 1; y < h; y += 4) for (let x = 1; x < w; x += 4) if (px[y * w + x]) n[omrade(x * VE, y * VE)] += 16 * VE * VE / 1e6;
  return n.map(a => [Math.max(5, Math.min(16, Math.round(1.7 * Math.sqrt(a)))), a < 12 ? 600 : a < 60 ? 800 : a < 130 ? 1100 : 1600, a < 12 ? 520 : a < 60 ? 700 : a < 130 ? 1000 : 2500]);
}
// Var tar det stopp? Den väg till området som har störst minsta avstånd till land, och platsen där den är som smalast
function trangast(o) {
  const F = ruta(o).F.map(f => Math.min(400, f)), bast = new Float32Array(N).fill(-1), fran = new Int32Array(N).fill(-1), hink = Array.from({ length: 401 }, () => []);
  const s = Math.floor(START.y / VE) * GB + Math.floor(START.x / VE); bast[s] = F[s]; hink[Math.floor(F[s])].push(s);
  for (let v = 400; v > 0; v--) while (hink[v].length) { const i = hink[v].pop(); if (Math.floor(bast[i]) === v) for (const j of [i + 1, i - 1, i + GB, i - GB]) { const m = Math.min(bast[i], F[j] ?? -1); if (m > 0 && m > bast[j]) { bast[j] = m; fran[j] = i; hink[Math.floor(m)].push(j); } } }
  let b = -1; for (let i = 0; i < N; i++) if (F[i] >= 300 && (b < 0 || bast[i] > bast[b]) && omrade(...mitt(i)) === o) b = i; if (b < 0 || bast[b] < 0) return 'Det finns inget vatten hela vägen dit.';
  let t = b; for (let i = b; i >= 0; i = fran[i]) if (F[i] <= F[t]) t = i; return `Smalast är det vid ${mitt(t).join()} (${OMR[omrade(...mitt(t))]}): ${Math.round(F[t])} från land, och båten behöver ${KANT}.`;
}
const platser = [];                                // [x, y, område]
VILL.forEach(([antal, isar, langst], o) => {
  const har = []; let gar = false; for (let i = 0; i < N && !gar; i++) gar = nas(...mitt(i), o) && ruta(o).F[i] >= 300 && omrade(...mitt(i)) === o;
  if (!gar) throw new Error(`${OMR[o]} går inte att nå med båten från starten. ${trangast(o)} Gör det bredare där i karta/varldar/${VARLD}.py och rita om kartan.`);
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
const LUFT = vagsok(), TRANGT = vagsok(), vag = (a, b) => prova(a, b, KANT + 45, LUFT) || prova(a, b, KANT, TRANGT);
const prova = (a, b, kant, V) => {
  const fritt = sparrad[Math.max(a[2], b[2])];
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
