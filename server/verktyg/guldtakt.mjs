// Räknar ut hur ofta guld- och diamantplatserna ska dyka upp i varje område i en värld, så att man stöter på dem lika ofta överallt, och lika ofta som i
// Norden (TAKT, se src/platser.js). Skriver src/varldar/<id>/guldtakt.js: node verktyg/guldtakt.mjs --varld afrika
// En påhittad spelare i platstest.mjs fiskar i varje område, och takten ändras tills andelen stämmer. Kör efter platser.mjs.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { serverfil, VARLD, HEMMA, KOMMANDO } from './spelet.mjs';
const { ZONER, OMRADE } = await import(serverfil('platsdata.js')), { OMR } = await import(serverfil('takt.js')), GULD = .051, DIAMANT = .013, SNITT = .8;
if (HEMMA) throw new Error('Nordens takt är vald för hand i src/varldar/norden.js');
let takt = OMR.map(() => SNITT);
const skriv = () => fs.writeFileSync(serverfil('guldtakt.js'), `// ${KOMMANDO('guldtakt.mjs')} Så många gånger oftare guld- och diamantplatserna dyker upp i varje område, i samma ordning som OMR.
export const TAKT = [${takt.map(t => String(+t.toFixed(2)).replace(/^0/, '')).join(', ')}];
`);
skriv();
if (ZONER.length) for (let varv = 0; varv < 2; varv++) {
  const r = spawnSync(process.execPath, [new URL('../platstest.mjs', import.meta.url).pathname, '24', '--varld', VARLD], { env: { ...process.env, MATT: 'json' }, encoding: 'utf8', maxBuffer: 1e8 });
  if (r.status) throw new Error(r.stderr); const matt = JSON.parse(r.stdout.trim().split('\n').at(-1));      // per område: andelen av kasten på guld och diamant, eller null
  console.log('varv', varv + 1, matt.map((m, o) => m && `${OMR[o]} ${(m[0] * 100).toFixed(1)}/${(m[1] * 100).toFixed(1)} %`).filter(Boolean).join(', '));
  // guld och diamant har samma takt. En zon rymmer en plats åt gången, så det finns en gräns för hur tätt de kan komma
  takt = takt.map((t, o) => matt[o] ? Math.max(.3, Math.min(2.4, t * (.75 * GULD / Math.max(.01, matt[o][0]) + .25 * DIAMANT / Math.max(.003, matt[o][1])))) : t); skriv();
}
console.log(VARLD, 'TAKT', OMR.map((o, i) => o + ' ' + takt[i].toFixed(2) + (OMRADE.includes(i) ? '' : ' (inga platser)')).join(', '));
