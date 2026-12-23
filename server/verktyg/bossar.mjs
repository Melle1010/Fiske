// Väljer var i varje område bossarna kan vara, och räknar ut hur bottarna tar sig dit. Skriver ../prototyp/bossplatser.js (spelet) och
// src/bossdata.js (servern), så att spelarna och bottarna alltid menar samma ställe.
// Kör när kartan har ändrats, efter rutter.mjs, och när BOSSAR i ../prototyp/boss.js har fått en ny boss: node verktyg/bossar.mjs
// och sedan node bosstest.mjs. En annan värld: --varld amazonas (se karta.mjs). Har den inga rutter än väljs ställen som båten når, utan bottarnas vägar.
import fs from 'node:fs';
import { strandfalt, omradesfalt, nabart, serverfil, skrivKustdata, OMR, KANT, HEMMA, MED_SERVER } from './karta.mjs';
const PLATSER = HEMMA || fs.existsSync(serverfil('rutter.js')) ? (await import(serverfil('rutter.js'))).PLATSER : '';
import { bossarna } from './spelets-bossar.mjs';
const { bredd, hojd, strand, fritt } = strandfalt(), omrade = omradesfalt();
const FLEST = 10;                                  // så många ställen att välja mellan i varje område
const OPPET = 520;                                 // så långt till land och till andra områden, så att det finns plats för allas båtar runt bossen
const KARTKANT = 2600;                             // inte närmare kartans kant än så här, så att det är hav åt alla håll i 3D-vyn
const MED_VAG = 5;                                 // i de fem första områdena väljs bara ställen som bottarna kan åka till. I de tre sista valdes de innan
                                                   // bottarna kom dit och får ligga kvar. Tre av dem saknar väg, och till dem åker bottarna inte.
const FARJAN = [27935, 8200], FRI = 1200;           // färjan i Havet (sx, sy i ../prototyp/resa.js). Närmare än så öppnas resans kort medan man fiskar på bossen
const BREDD = 340, LANGST = 3500, VAGAR = 6;       // botten stannar högst BREDD från mitten (tillBoss i src/bottar.js)
const nod = PLATSER.split(' ').filter(Boolean).map(t => { const [x, y, o] = t.split(',').map(Number); return [x * 5, y * 5, o]; });
const avst = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const inne = (x, y, r, o) => [0, 1, 2, 3, 4, 5, 6, 7].every(k => omrade(x + Math.cos(k * .785) * r, y + Math.sin(k * .785) * r) === o);
// går det att åka rakt från a till b, med mer rum ju närmare b man kommer? (samma som i platsvagar.mjs)
function rakt(a, b, o) {
  const d = avst(a, b);
  for (let s = 0; s <= d; s += 20) { const x = a[0] + (b[0] - a[0]) * s / d, y = a[1] + (b[1] - a[1]) * s / d; if (fritt(x, y) < KANT + 45 + BREDD * s / d || !inne(x, y, 130, o)) return false; }
  return true;
}
const vagar = (q, o) => nod.map((_, i) => i).filter(i => nod[i][2] === o && avst(nod[i], q) < LANGST && rakt(nod[i], q, o)).sort((i, j) => avst(nod[i], q) - avst(nod[j], q)).slice(0, VAGAR);

let fro = 5; const slump = () => { fro = (fro * 48271) % 2147483647; return fro / 2147483647; };
const platser = OMR.map((namn, o) => {
  const nar = HEMMA ? null : nabart(o, fritt, omrade), kand = letaStallen(HEMMA ? OPPET : 520, true);
  // trångt i en annan värld: nöj dig med lite mindre plats, och sist utan bottarnas vägar
  if (!HEMMA) for (const [oppet, vag] of [[470, true], [420, true], [520, false], [470, false], [420, false]]) if (kand.length < 12) for (const q of letaStallen(oppet, vag)) if (!kand.some(k => k[0] === q[0] && k[1] === q[1])) kand.push(q);
  function letaStallen(OPPET, vag) {
    const kand = [];
    for (let y = KARTKANT; y <= hojd - KARTKANT; y += 100) for (let x = KARTKANT; x <= bredd - KARTKANT; x += 100) {
      if (omrade(x, y) !== o || !(strand(x, y) > OPPET) || !HEMMA && fritt(x, y) < OPPET || !inne(x, y, OPPET, o)) continue;
      if (HEMMA ? o >= MED_VAG || vagar([x, y], o).length : nar[Math.floor(y / 50) * bredd / 50 + Math.floor(x / 50)] && (!vag || !nod.length || vagar([x, y], o).length)) kand.push([x, y]);
    }
    return kand;
  }
  // utspridda: så långt ifrån varandra som det går om alla ska få rum
  let val = [];
  for (let isar = 2000; val.length < FLEST && isar >= 300; isar *= .85) for (let forsok = 0; forsok < 30 && val.length < FLEST; forsok++) {
    const v = []; for (const q of kand.map(q => [slump(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1])) if (v.length < FLEST && v.every(a => avst(a, q) >= isar)) v.push(q);
    if (v.length > val.length) val = v;
  }
  // ett ställe vid färjan byts mot det lediga som är längst bort från de andra. De andra ligger kvar, för platsen väljs av ordningen i listan
  if (HEMMA) {
    const ledig = kand.filter(q => avst(q, FARJAN) > FRI && vagar(q, o).length);
    val = val.map(q => { const andra = val.filter(a => a !== q), rum = k => Math.min(...andra.map(a => avst(a, k))); return avst(q, FARJAN) > FRI ? q : ledig.reduce((a, k) => rum(k) > rum(a) ? k : a); });
  }
  console.log(namn.padEnd(13), val.length, 'ställen av', kand.length, 'minst', Math.round(Math.min(...val.map(q => strand(...q)))), 'till land och ', Math.round(Math.min(...val.flatMap((a, i) => val.slice(i + 1).map(b => avst(a, b))))), 'mellan dem');
  if (!val.length) throw new Error('inget ställe i ' + namn);
  return val;
});
const ord = p => p.map(q => q.map(v => v / 100).join()).join(' ');
if (!HEMMA) skrivKustdata({ bossplatser: Object.fromEntries(OMR.map((n, o) => [n, ord(platser[o])])) });
else fs.writeFileSync(new URL('../../prototyp/bossplatser.js', import.meta.url), `// Skapad av server/verktyg/bossar.mjs, ändra inte för hand. Var bossarna kan vara i varje område (boss.js), x,y i hundratal världsenheter.
window.BOSSPLATSER = {
${OMR.map((n, o) => `  ${n}: '${ord(platser[o])}',`).join('\n')}
};
if (window.VARLD && window.VARLD.data.bossplatser) window.BOSSPLATSER = window.VARLD.data.bossplatser;      // en annan värld (varld.js)
`);
if (!MED_SERVER) process.exit();
const { BOSSAR, SAGA, SAGOR } = bossarna();
fs.writeFileSync(serverfil('bossdata.js'), `// Skapad av verktyg/bossar.mjs, ändra inte för hand. Bossarna i ../prototyp/boss.js: id, namn och områdena där den kan dyka upp.
export const BOSSAR = [
${Object.values(BOSSAR).map(b => `  { id: '${b.id}', namn: '${b.namn}', omraden: ${JSON.stringify([b.omrade, ...b.fler]).replace(/"/g, "'").replace(/,/g, ', ')} },`).join('\n')}
];
// Sagofiskarna (../prototyp/saga.js) kan också vara boss: chansen varje hel timme, och hur länge den är kvar
export const SAGOR = [
${SAGOR.map(f => `  { id: '${f.id}', namn: '${f.namn}' },`).join('\n')}
];
export const SAGA = { chans: ${SAGA.chans}, minuter: ${SAGA.minuter} };
// Ställena i varje område: x,y i hundratal världsenheter, och efter kolonet numren på bottarnas fiskeställen (rutter.js) som det går att åka
// rakt från, det närmaste först
export const STALLEN = {
${OMR.map((n, o) => `  ${n}: '${platser[o].map(q => [q.map(v => v / 100).join(), vagar(q, o).join('/')].filter(Boolean).join(':')).join(' ')}',`).join('\n')}
};
`);
