// Räknar ut hur bottarna tar sig till guld- och diamantplatserna: från vilka av bottarnas fiskeställen (src/rutter.js) det går att
// åka rakt till varje ställe där en plats kan dyka upp (src/platsdata.js). Skriver src/platsvagar.js.
// Kör efter rutter.mjs och platser.mjs: node verktyg/platsvagar.mjs   och sedan node botttest.mjs
import fs from 'node:fs';
import { strandfalt, omradesfalt, OMR, KANT } from './karta.mjs';
import { PLATSER } from '../src/rutter.js';
import { ZONER } from '../src/platsdata.js';
const { fritt } = strandfalt(), omrade = omradesfalt();
const LANGST = 3500, FLEST = 5;                    // längsta vägen, och så många vägar som mest till varje ställe
const nod = PLATSER.split(' ').map(t => { const [x, y, o] = t.split(',').map(Number); return [x * 5, y * 5, o]; });
// hela båten håller sig i området: en bott ska aldrig sticka in i ett låst
const inne = (x, y, o) => [0, 1, 2, 3, 4, 5, 6, 7].every(k => omrade(x + Math.cos(k * .785) * 130, y + Math.sin(k * .785) * 130) === o);
// Går det att åka rakt från a till b, lika långt från land som på bottarnas andra rutter? Botten stannar högst BREDD från mitten av
// platsen (tillPlats i src/bottar.js) och åker rakt tillbaka därifrån, så det behövs mer rum ju närmare b man kommer.
const BREDD = 200;
function rakt(a, b, o) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let s = 0; s <= d; s += 20) { const x = a[0] + (b[0] - a[0]) * s / d, y = a[1] + (b[1] - a[1]) * s / d; if (fritt(x, y) < KANT + 45 + BREDD * s / d || !inne(x, y, o)) return false; }
  return true;
}
const stat = OMR.map(() => [0, 0]);
const rader = ZONER.map(z => z.split(' ').map(q => {
  const b = q.split(',').map(n => n * 50), o = omrade(...b), avst = i => Math.hypot(nod[i][0] - b[0], nod[i][1] - b[1]);
  const ord = nod.map((_, i) => i).filter(i => nod[i][2] === o && avst(i) < LANGST && rakt(nod[i], b, o)).sort((i, j) => avst(i) - avst(j)).slice(0, FLEST);
  stat[o][0]++; if (ord.length) stat[o][1]++;
  return ord.join('/') || '-';
}).join(' '));
OMR.forEach((n, o) => console.log(n.padEnd(13), stat[o][0], 'ställen,', stat[o][1], 'som bottarna kan åka till'));
fs.writeFileSync(new URL('../src/platsvagar.js', import.meta.url), `// Skapad av verktyg/platsvagar.mjs, ändra inte för hand. En rad per zon och ett ord per ställe, i samma ordning som i platsdata.js:
// numren på bottarnas fiskeställen (rutter.js) som det går att åka rakt från, det närmaste först. - = inget.
export const VAGAR = [
${rader.map(z => `  '${z}',`).join('\n')}
];
`);
