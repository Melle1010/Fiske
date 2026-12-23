// Räknar ut hur många kustområden som ska kunna finnas på en gång i varje område i en värld, så att man hittar dem ungefär lika ofta överallt och lika
// ofta som i Norden, hur stort området än är: node verktyg/kusttakt.mjs --varld afrika. Skriver samtidigt i ../prototyp/varldar/<id>/kustdata.js och
// samma tal i src/varldar/<id>/kustdata.js. En påhittad spelare i kusttest.mjs fiskar i varje område. Kör efter kuster.mjs.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { OMR, VARLD, VARLDEN, HEMMA, serverfil, skrivKustdata } from './karta.mjs';
if (HEMMA) throw new Error('Nordens tal är valda för hand i ../prototyp/kuster.js');
const MAL = .045, fil = serverfil('kustdata.js'), { kustdata, omraden } = VARLDEN.data, mest = o => Math.min(9, Math.floor(kustdata[OMR[o]].length / 2));      // minst två sträckor att välja mellan på varje plats, och numren i kuster.js räcker till 9
let antal = omraden.map((x, o) => Math.min(mest(o), x.kuster || 1));
const skriv = () => {
  const samtidigt = Object.fromEntries(OMR.map((n, o) => [n, antal[o]])); skrivKustdata({ samtidigt });
  fs.writeFileSync(fil, fs.readFileSync(fil, 'utf8').replace(/"SAMTIDIGT":\{.*?\}/, `"SAMTIDIGT":${JSON.stringify(samtidigt)}`));
};
skriv();
for (let varv = 0; varv < 2; varv++) {
  const r = spawnSync(process.execPath, [new URL('../kusttest.mjs', import.meta.url).pathname, '12', '--varld', VARLD], { env: { ...process.env, MATT: 'json' }, encoding: 'utf8', maxBuffer: 1e8 });
  if (r.status) throw new Error(r.stderr); const andel = JSON.parse(r.stdout.trim().split('\n').at(-1));
  console.log('varv', varv + 1, OMR.map((n, o) => `${n} ${antal[o]} st ${(andel[o] * 100).toFixed(1)} %`).join(', '));
  antal = antal.map((n, o) => varv && andel[o] > .03 && andel[o] < .067 ? n : Math.max(1, Math.min(mest(o), Math.round(n * MAL / Math.max(.004, andel[o]))))); skriv();
}
console.log(VARLD, 'SAMTIDIGT', OMR.map((n, o) => n + ' ' + antal[o]).join(', '));
