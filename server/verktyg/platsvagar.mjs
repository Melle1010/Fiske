// Räknar ut hur bottarna tar sig till guld- och diamantplatserna: från vilka av bottarnas fiskeställen (src/rutter.js) det går att
// åka rakt till varje ställe där en plats kan dyka upp (src/platsdata.js). Skriver src/platsvagar.js.
// Kör efter rutter.mjs och platser.mjs: node verktyg/platsvagar.mjs   och sedan node botttest.mjs. En annan värld: --varld amazonas (se karta.mjs)
import fs from 'node:fs';
import { strandfalt, omradesfalt, serverfil, OMR, KANT } from './karta.mjs';
const { PLATSER } = await import(serverfil('rutter.js')), { ZONER } = await import(serverfil('platsdata.js'));
const { fritt } = strandfalt(), omrade = omradesfalt();
const LANGST = 3500, FLEST = 5;                    // längsta vägen, och så många vägar som mest till varje ställe
const nod = PLATSER.split(' ').map(t => { const [x, y, o] = t.split(',').map(Number); return [x * 5, y * 5, o]; });
// hela båten håller sig i området: en bott ska aldrig sticka in i ett låst
const inne = (x, y, o) => [0, 1, 2, 3, 4, 5, 6, 7].every(k => omrade(x + Math.cos(k * .785) * 130, y + Math.sin(k * .785) * 130) === o);
// Går det att åka rakt från a till mitten av platsen b, lägga sig bredvid den åt båda hållen längs stranden (BREDVID i src/bottar.js) och åka
// rakt tillbaka därifrån? Botten viker av den sista biten, som i ivag().
const BREDVID = 140, MARGINAL = 30;
function rakt(a, b, v, o) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = 1 - Math.min(.5, 400 / d), m = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const fri = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let s = 0; s <= l; s += 20) { const x = p[0] + (q[0] - p[0]) * s / l, y = p[1] + (q[1] - p[1]) * s / l; if (fritt(x, y) < KANT + MARGINAL || !inne(x, y, o)) return false; } return true; };
  return fri(a, m) && [-1, 1].every(r => { const mal = [b[0] + Math.cos(v) * BREDVID * r, b[1] + Math.sin(v) * BREDVID * r]; return fri(m, mal) && fri(mal, a); });
}
const stat = OMR.map(() => [0, 0]);
const rader = ZONER.map(z => z.split(' ').map(q => {
  const [, x, y, v] = q.split(',').map(Number), b = [x, y], o = omrade(...b), avst = i => Math.hypot(nod[i][0] - b[0], nod[i][1] - b[1]);
  const ord = nod.map((_, i) => i).filter(i => nod[i][2] === o && avst(i) < LANGST && rakt(nod[i], b, v, o)).sort((i, j) => avst(i) - avst(j)).slice(0, FLEST);
  stat[o][0]++; if (ord.length) stat[o][1]++;
  return ord.join('/') || '-';
}).join(' '));
OMR.forEach((n, o) => console.log(n.padEnd(13), stat[o][0], 'ställen,', stat[o][1], 'som bottarna kan åka till'));
fs.writeFileSync(serverfil('platsvagar.js'), `// Skapad av verktyg/platsvagar.mjs, ändra inte för hand. En rad per zon och ett ord per ställe, i samma ordning som i platsdata.js:
// numren på bottarnas fiskeställen (rutter.js) som det går att åka rakt från, det närmaste först. - = inget.
export const VAGAR = [
${rader.map(z => `  '${z}',`).join('\n')}
];
`);
