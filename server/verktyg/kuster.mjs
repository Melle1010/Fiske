// Letar upp kuststräckor där kustområdena (../prototyp/kuster.js) och guld- och diamantplatserna (../prototyp/platser.js) kan dyka upp, och skriver
// ../prototyp/kustdata.js och src/kustdata.js (servern).
// Kör när kartan, sorterna eller tiderna i kuster.js har ändrats: node verktyg/kuster.mjs   och sedan node kusttest.mjs. Har sträckorna för guld och
// diamant ändrats behövs också platser.mjs, platsvagar.mjs och platstest.mjs. En annan värld: node verktyg/kuster.mjs --varld amazonas (se karta.mjs)
// En sträcka är en mjuk linje längs stranden med vattnet på vänster sida (när man går framåt längs linjen är normalen (dy, -dx) ute i vattnet).
import fs from 'node:fs';
import { strandfalt, omradesfalt, sparrar, spelKuster, skrivKustdata, serverfil, perOmrade, OMR, FRAN, START, KANT, SKEPPEN, HEMMA, MED_SERVER } from './karta.mjs';
const { bredd, hojd, strand, fritt } = strandfalt(), omrade = omradesfalt();

//               Hemsjön, Skogstj., Storsjön, Myrtj., Långsjön, Fjällsjön, Skärgården, Havet
const KUST = { antal: perOmrade([10, 6, 12, 6, 10, 8, 12, 12], [7, 10, 13]), langd: [1500, 2500], isar: 900, prova: 3 };      // kustområdena: så många sträckor att välja mellan (om de får plats), hur långa de är, minsta avståndet mellan dem och var hur många punkter en ny provas
const GULD = { antal: perOmrade([14, 12, 20, 12, 17, 12, 16, 16], [12, 16, 20]), langd: [1200, 2100], isar: 800, prova: 1 };   // guld- och diamantplatserna har egna sträckor: fler och lite kortare, så att de inte alltid ligger på samma ställen
const BRED = 520;                                  // så långt ut från stranden når området (samma som i kuster.js)
const STEG = 100;                                  // avstånd mellan punkterna i linjen
const EXTRA = 6;                                   // så många punkter till i varje ände, så att mönstren följer stranden även där området rundas av
// bommarna och bojlinjen mellan områdena, som spelet räknar ut dem (UPPLASNING.sparrar i prototyp/omraden.js)
const SPARRAR = !HEMMA ? sparrar(strand, omrade).flatMap(s => s.bitar).concat(SKEPPEN) : [[4593, 12247, 5267, 12094], [9221, 13934, 10036, 14847], [14414, 16207, 15024, 16359], [11331, 7700, 12229, 7780], [7595, 4684, 8513, 3831], [20198, 11100, 20366, 13073], [28240, 60, 27760, 21860]];
const FRITT_FRAN_SPARR = 800;

let fro = 17; const slump = () => { fro = (fro * 48271) % 2147483647; return fro / 2147483647; };
const avst = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const tillLinje = ([ax, ay, bx, by], [x, y]) => { const u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(x - ax - (bx - ax) * u, y - ay - (by - ay) * u); };

// ---------- strandlinjen: nivåkurvor i ett utjämnat avståndsfält ----------
const R = 40, GB = Math.floor(bredd / R), GH = Math.floor(hojd / R);
let F = new Float32Array(GB * GH); for (let y = 0; y < GH; y++) for (let x = 0; x < GB; x++) F[y * GB + x] = Math.max(-300, Math.min(300, strand(x * R, y * R)));
for (let v = 0; v < 3; v++) { const N = Float32Array.from(F); for (let y = 2; y < GH - 2; y++) for (let x = 2; x < GB - 2; x++) { let s = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) s += F[(y + b) * GB + x + a]; N[y * GB + x] = s / 25; } F = N; }
const NIVA = 20, kant = new Map();                 // bitarna av kurvan: från en rutkant till nästa, med vattnet till vänster
for (let y = 0; y < GH - 1; y++) for (let x = 0; x < GB - 1; x++) {
  const h = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], f = h.map(([a, b]) => F[b * GB + a] - NIVA), in_ = [], ut = [];
  for (let k = 0; k < 4; k++) {
    const a = f[k], b = f[(k + 1) % 4]; if ((a > 0) === (b > 0)) continue;
    const q = a / (a - b), [p0, p1] = [h[k], h[(k + 1) % 4]], id = [p0, p1].map(p => p[1] * GB + p[0]).sort((m, n) => m - n).join('-');
    (a > 0 ? ut : in_).push({ id, p: [(p0[0] + (p1[0] - p0[0]) * q) * R, (p0[1] + (p1[1] - p0[1]) * q) * R] });
  }
  for (let k = 0; k < Math.min(in_.length, ut.length); k++) kant.set(in_[k].id, { till: ut[k].id, p: in_[k].p });
}
const kurvor = []; { const tagna = new Set(); for (const start of kant.keys()) { if (tagna.has(start)) continue; const k = []; let i = start; while (kant.has(i) && !tagna.has(i)) { tagna.add(i); k.push(kant.get(i).p); i = kant.get(i).till; } if (k.length > 20) kurvor.push({ p: k, sluten: i === start }); } }
// jämna steg och mjukare linje
for (const k of kurvor) {
  let p = k.p; for (let v = 0; v < 6; v++) p = p.map((q, i) => { const a = p[i ? i - 1 : k.sluten ? p.length - 1 : 0], b = p[i < p.length - 1 ? i + 1 : k.sluten ? 0 : i]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; });
  const ut = [p[0]]; let kvar = STEG; for (let i = 1; i < p.length; i++) { let a = p[i - 1]; const b = p[i]; let d = avst(a, b); while (d >= kvar) { a = [a[0] + (b[0] - a[0]) * kvar / d, a[1] + (b[1] - a[1]) * kvar / d]; ut.push(a); d = avst(a, b); kvar = STEG; } kvar -= d; }
  k.p = ut;
}

// Går det att åka båt dit från starten, bara genom områden som måste vara öppna?
function nabart(o) {
  const ok = new Set([o]); for (let k = o; k; k = FRAN[k]) ok.add(FRAN[k]);
  const r = 50, w = bredd / r, h = hojd / r, nar = new Uint8Array(w * h), ko = [Math.floor(START.y / r) * w + Math.floor(START.x / r)]; nar[ko[0]] = 1;
  while (ko.length) { const i = ko.pop(), x = i % w, y = (i / w) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, j = b * w + a; if (a < 0 || b < 0 || a >= w || b >= h || nar[j]) continue; const wx = (a + .5) * r, wy = (b + .5) * r; if (fritt(wx, wy) < (HEMMA ? 60 : KANT) || !ok.has(omrade(wx, wy))) continue; nar[j] = 1; ko.push(j); } }
  return (x, y) => nar[Math.floor(y / r) * w + Math.floor(x / r)];
}

const NAR = OMR.map((_, o) => nabart(o)), leta = ({ antal, langd, isar: minst, prova }) => OMR.map((namn, o) => {
  const nar = NAR[o]; let kand = letaStrander(langd, .9, .72);
  // trångt mellan öarna i en annan värld: kortare sträckor, och lite mindre öppet utanför
  if (!HEMMA) for (const [k, bat, oppet] of [[.75, .88, .66], [.6, .85, .55]]) if (kand.length < antal[o] * 3) kand = kand.concat(letaStrander(langd.map(l => l * k), bat, oppet));
  // ett träsk med bara smala vatten (Kolträsket i Urtiden): ännu kortare, och ännu mindre öppet
  if (!HEMMA && kand.length < 10) kand = kand.concat(letaStrander(langd.map(l => l * .58), .8, .3));
  function letaStrander(langd, bat, oppet) { const kand = [];
  for (const k of kurvor) for (let i = 0; i < k.p.length; i += prova) {
    const n = Math.round((langd[0] + slump() * (langd[1] - langd[0])) / STEG), N = k.p.length; if (n + 2 * EXTRA + 4 > N || (!k.sluten && (i < EXTRA || i + n + EXTRA >= N))) continue;
    const p = Array.from({ length: n + 1 }, (_, j) => k.p[(i + j) % N]); let ok = 0, fel = false, ryms = 0, ute = 0;
    for (let j = 0; j <= n && !fel; j++) {
      const a = p[Math.max(0, j - 1)], b = p[Math.min(n, j + 1)], l = avst(a, b), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, [x, y] = p[j];
      const q = d => [x + nx * d, y + ny * d];
      if (omrade(...q(60)) !== o || omrade(...q(BRED)) !== o || SPARRAR.some(m => tillLinje(m, p[j]) < FRITT_FRAN_SPARR)) fel = true;      // inte vid en gräns eller en spärr
      const lagen = [180, 240, 300, 360].filter(d => fritt(...q(d)) >= KANT && nar(...q(d))); if (lagen.length >= 2) ok++;   // båten får plats
      ryms += Math.max(0, Math.min(1, (strand(...q(BRED * .8)) - 200) / 200));                                             // öppet vatten utanför, inte en smal vik
      ute += fritt(...q(300)) > 0; if (Math.min(x, y, bredd - x, hojd - y) < 1500) fel = true;
    }
    if (fel || ok < (n + 1) * bat || ryms < (n + 1) * oppet || ute < (n + 1) * .66) continue;      // ute: kusttest.mjs vill ha vatten utanför på mer än .6
    kand.push({ p: Array.from({ length: n + 1 + 2 * EXTRA }, (_, j) => k.p[(i + j - EXTRA + N) % N]), mitt: p[n >> 1] });
  }
  return kand; }
  // utspridda: så långt ifrån varandra som det går om alla ska få rum
  let val = []; for (let isar = 5000; val.length < antal[o] && isar >= minst; isar *= .88) for (let f = 0; f < 25 && val.length < antal[o]; f++) {
    const v = []; for (const q of kand.map(q => [slump(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1])) if (v.length < antal[o] && v.every(a => avst(a.mitt, q.mitt) >= isar)) v.push(q); if (v.length > val.length) val = v;
  }
  console.log(namn.padEnd(13), val.length, 'sträckor av', kand.length, ' minst', Math.round(Math.min(...val.flatMap((a, i) => val.slice(i + 1).map(b => avst(a.mitt, b.mitt))))), 'mellan dem');
  if (val.length < 3) throw new Error('för få sträckor i ' + namn);
  return val.map(v => v.p.map(q => q.map(t => Math.round(t / 10)).join()).join(' '));
});
const ut = leta(KUST); console.log('Guld och diamant:'); const guld = leta(GULD);
const lista = l => OMR.map((n, o) => `  ${n}: [\n${l[o].map(v => `    '${v}',`).join('\n')}\n  ],`).join('\n');
if (!HEMMA) skrivKustdata({ kustdata: Object.fromEntries(OMR.map((n, o) => [n, ut[o]])), gulddata: Object.fromEntries(OMR.map((n, o) => [n, guld[o]])) });
else fs.writeFileSync(new URL('../../prototyp/kustdata.js', import.meta.url), `// Skapad av server/verktyg/kuster.mjs, ändra inte för hand. Sträckor längs stränderna där kustområdena (kuster.js) kan dyka upp: x,y i tiotal
// världsenheter, ${STEG} enheter mellan punkterna och vattnet till vänster. De ${EXTRA} första och sista punkterna är bara stranden bredvid, dit området inte når.
window.KUSTDATA = {
${lista(ut)}
};
// samma sak för guld- och diamantplatserna (platser.js)
window.GULDDATA = {
${lista(guld)}
};
if (window.VARLD && window.VARLD.data.kustdata) { window.KUSTDATA = window.VARLD.data.kustdata; window.GULDDATA = window.VARLD.data.gulddata; }      // en annan värld (varld.js)
`);

// Serverns del (src/kuster.js): sorterna och tiderna ur kuster.js, och för varje sträcka tre punkter ute i vattnet: ena änden, mitten och andra änden
const { K } = spelKuster(), punkter = (n, i) => { const S = K.stracka(n, i); return [-.7, 0, .7].map(d => K.punkt(S, S.mitt + S.halv * d, 280).slice(0, 2).map(t => Math.round(t / 10)).join()).join(' '); };
if (MED_SERVER) fs.writeFileSync(serverfil('kustdata.js'), `// Skapad av verktyg/kuster.mjs, ändra inte för hand. Sorterna (namn, hur vanliga de är och områdena där de är tre gånger så vanliga) och tiderna i
// ../prototyp/kuster.js, och sträckorna i ../prototyp/kustdata.js: tre punkter ute i vattnet, den mittersta är mitten. x,y i tiotal världsenheter.
export const SORTER = {
${Object.entries(K.SORTER).map(([id, x]) => `  ${id}: ['${x.namn}', ${x.vikt}${x.hem.map(h => `, '${h}'`).join('')}],`).join('\n')}
};
export const TIDER = ${JSON.stringify(K.TIDER)};
export const STRACKOR = {
${OMR.map((n, o) => `  ${n}: [${ut[o].map((_, i) => `'${punkter(n, i)}'`).join(', ')}],`).join('\n')}
};
`);
