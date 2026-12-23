// Delar in stränderna i zoner för guld- och diamantplatserna. Skriver src/platsdata.js.
// Sträckorna de kan ligga på står i GULDDATA i ../prototyp/kustdata.js, skapad av kuster.mjs. Kör efter kuster.mjs när kartan har ändrats:
// node verktyg/platser.mjs   och sedan node verktyg/platsvagar.mjs och node platstest.mjs. En annan värld: --varld amazonas (se karta.mjs)
import fs from 'node:fs';
import { strandfalt, omradesfalt, nabart, spelKuster, serverfil, perOmrade, OMR, KANT, HEMMA, VARLDEN } from './karta.mjs';
const { bredd, fritt } = strandfalt(), omrade = omradesfalt();
const { K, KUSTDATA, GULDDATA } = spelKuster();

// Antal zoner i varje område. En zon har högst en guldplats och en diamantplats åt gången. Hur ofta de dyker upp i varje område
// finjusteras med TAKT i src/platser.js, så att man hittar lika många i alla områden (node platstest.mjs visar det).
//            Hemsjön, Skogstj., Storsjön, Myrtj., Långsjön, Fjällsjön, Skärgården, Havet
// (i en annan värld: fler där sjön är så stor att den också behöver fler kustområden, se kusttakt.mjs)
const ZONER = perOmrade([2, 2, 4, 2, 3, 2, 2, 2], [2, 3, 4]).map((n, o) => HEMMA ? n : n + Math.max(0, ((VARLDEN.data.samtidigt || {})[OMR[o]] || 0) - 2));
const BREDVID = 140;                               // så långt från mitten lägger sig en bott, åt endera hållet längs stranden (tillPlats i src/bottar.js)

let fro = 11; const slump = () => { fro = (fro * 48271) % 2147483647; return fro / 2147483647; };
const avst = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const kust = OMR.flatMap(o => KUSTDATA[o].map((_, str) => ({ o, str, S: K.stracka(o, str) })));

const zoner = [], omr = [];
// Stränder i två sjöar som ligger rygg mot rygg på en smal ö får inte vara med båda två. I en annan värld förlorar den sjö som har flest kvar en (i Norden den som kommer sist)
const BORTA = new Set(); if (!HEMMA) {
  const L = OMR.flatMap(o => GULDDATA[o].map((_, str) => ({ o, id: o + '.' + str, S: K.stracka(o, str, true) }))), kvar = Object.fromEntries(OMR.map(o => [o, GULDDATA[o].length])), krock = L.flatMap((a, i) => L.slice(i + 1).filter(b => b.o !== a.o && K.krockar(a.S, b.S)).map(b => [a, b]));
  for (;;) { const k = krock.filter(([a, b]) => !BORTA.has(a.id) && !BORTA.has(b.id)); if (!k.length) break; const n = q => k.filter(p => p.includes(q)).length, [q] = [...new Set(k.flat())].sort((a, b) => kvar[b.o] - kvar[a.o] || n(b) - n(a)); BORTA.add(q.id); kvar[q.o]--; }
}
OMR.forEach((namn, o) => {
  const nar = nabart(o, fritt, omrade), alla = GULDDATA[namn].map((_, str) => {
    // mitten: ute i vattnet där en båt får plats, med rum på båda sidor längs stranden
    const S = K.stracka(namn, str, true); let bast = null;
    for (let d = 200; d <= 440; d += 10) for (let ds = -120; ds <= 120; ds += 40) {
      const [x, y, v] = K.punkt(S, S.mitt + ds, d), rum = Math.min(...[-1, -.5, 0, .5, 1].map(k => fritt(x + Math.cos(v) * k * BREDVID, y + Math.sin(v) * k * BREDVID))); if (!nar[Math.floor(y / 50) * bredd / 50 + Math.floor(x / 50)]) continue;
      if (!HEMMA && !(K.innanfor({ S, c: S.mitt, del: .34, fro: 0 }, x, y) > 0)) continue;       // på en krokig strand kan mitten hamna utanför platsen
      const bra = Math.min(rum, KANT + 60) - Math.abs(d - 280) * .2 - Math.abs(ds) * .1; if (!bast || bra > bast.bra) bast = { bra, rum, x: Math.round(x), y: Math.round(y), v: Math.round(v * 100) / 100 };
    }
    if (!bast) throw new Error(`${namn} ${str}: båten kommer inte dit`);
    return { ...bast, str, S, kust: kust.filter(k => K.krockar(S, k.S)) };
  }).filter(q => !BORTA.has(namn + '.' + q.str) && !zoner.flat().some(a => K.krockar(a.S, q.S)));       // inte heller in i en strand i sjön intill
  if (!HEMMA) ZONER[o] = Math.max(1, Math.min(ZONER[o], Math.floor(alla.length / 2.5)));      // några stränder i varje
  // k-means: ungefär lika stora zoner av stränder som ligger nära varandra. Den bästa av många försök, räknat på hur många stränder som blir över
  let bast = null;
  for (let forsok = 0; forsok < 400; forsok++) {
    let m = [...alla].map(q => [slump(), q]).sort((a, b) => a[0] - b[0]).slice(0, ZONER[o]).map(q => q[1]), z;
    for (let v = 0; v < 15; v++) { z = m.map(() => []); for (const q of alla) z[m.reduce((b, a, i) => avst(a, q) < avst(m[b], q) ? i : b, 0)].push(q); m = z.map((l, i) => l.length ? { x: l.reduce((s, q) => s + q.x, 0) / l.length, y: l.reduce((s, q) => s + q.y, 0) / l.length } : m[i]); }
    // stränder i olika zoner får inte gå in i varandra: ta bort den som krockar mest tills ingen gör det
    for (;;) { const k = z.flatMap((l, i) => l.map(q => ({ q, i, n: z.flat().filter(a => !l.includes(a) && K.krockar(a.S, q.S)).length }))).sort((a, b) => b.n - a.n || z[b.i].length - z[a.i].length)[0]; if (!k || !k.n) break; z[k.i] = z[k.i].filter(a => a !== k.q); }
    const minst = Math.min(...z.map(l => l.length)), bra = z.flat().length + minst * 2 - (minst ? 0 : 1e3); if (!bast || bra > bast.bra) bast = { bra, z };
  }
  for (const l of bast.z.filter(l => l.length)) { zoner.push(l.sort((a, b) => a.str - b.str)); omr.push(o); }
  console.log(namn.padEnd(13), 'zoner med', bast.z.map(l => l.length).join(', '), 'stränder av', alla.length, ' minst till land', Math.round(Math.min(...alla.map(q => q.rum))));
});
const rad = (q, _, z) => [q.str, q.x, q.y, q.v, q.kust.map(k => OMR.indexOf(k.o) + '.' + k.str).join('/'), z.filter(a => a !== q && K.krockar(a.S, q.S)).map(a => a.str).join('/')].join();
fs.mkdirSync(new URL('.', serverfil('platsdata.js')), { recursive: true });
fs.writeFileSync(serverfil('platsdata.js'), `// Skapad av verktyg/platser.mjs, ändra inte för hand. En rad per zon: stränderna där guld- och diamantplatser kan dyka upp. För varje strand:
// numret i GULDDATA (../prototyp/kustdata.js), mitten x,y ute i vattnet, åt vilket håll stranden går, kustområdenas stränder (område.nummer) som
// ligger på samma ställe, och de andra stränderna i zonen som går in i den här.
export const ZONER = [
${zoner.map(z => `  '${z.map(rad).join(' ')}',`).join('\n')}
];
// zonernas områden, i samma ordning som OMR i verktyg/karta.mjs
export const OMRADE = [${omr.join(', ')}];
`);
