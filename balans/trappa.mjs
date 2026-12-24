// Räknar ut priserna i en värld så att köpen kommer lagom tätt: ofta i början och sedan allt glesare, men aldrig mer än ungefär fem timmar emellan (planen).
// Simulerar (simulera.js), jämför med hur lång tid det skulle ta till varje köp, ändrar priserna och börjar om, några varv.
//   node balans/trappa.mjs amazonas            räknar och visar
//   node balans/trappa.mjs amazonas skriv      skriver också in dem i varldar/stege.json, utrustning.js, batar.js och karta.js (fiskekorten)
// SPELARE=12 VARV=4 går att ändra. TIMMAR = när allt ska vara köpt, MEST = längsta tiden mellan två köp på slutet.
import fs from 'node:fs'; import vm from 'node:vm'; import { execFile, execFileSync } from 'node:child_process';
const MAL = { nordamerika: [45, 3], amazonas: [65, 3.4], afrika: [90, 3.7], korallhavet: [130, 4], urtiden: [190, 4.3] }, PREFIX = { nordamerika: 'na_', amazonas: 'am_', afrika: 'af_', korallhavet: 'ko_', urtiden: 'ur_' };
const rot = new URL('..', import.meta.url).pathname, varld = process.argv[2], skriv = process.argv[3] === 'skriv', N = +process.env.SPELARE || 10, VARV = +process.env.VARV || 4; if (!MAL[varld]) throw Error('Skriv en värld: ' + Object.keys(MAL).join(', '));
const [TIMMAR, MEST] = [+process.env.TIMMAR || MAL[varld][0], +process.env.MEST || MAL[varld][1]], P = f => fs.readFileSync(`${rot}prototyp/varldar/${varld}/${f}.js`, 'utf8');
const D = {}, ctx = vm.createContext({ VARLD: { lagg: (id, x) => Object.assign(D, x) }, window: {} }); ctx.window.VARLD = ctx.VARLD; for (const f of ['karta', 'utrustning', 'batar']) vm.runInContext(P(f), ctx);
const saker = [...D.spon, ...D.beten, ...D.batar].filter(x => x.pris).map(x => ({ id: x.id, namn: x.namn, pris: x.pris })), omr = D.omraden.slice(1).map(o => ({ id: o.id, namn: 'Fiskekort ' + o.namn, pris: o.lasUpp.kr })), alla = [...saker, ...omr], pris = Object.fromEntries(alla.map(x => [x.id, x.pris])); if (process.env.FRAN) Object.assign(pris, JSON.parse(fs.readFileSync(process.env.FRAN)));      // FRAN=fil.json fortsätter från andra priser
const rund = x => { const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; }, med = l => { l.sort((a, b) => a - b); const k = l.length >> 2, m = l.slice(k, l.length - k); return m.reduce((s, x) => s + x, 0) / m.length; }, tmp = `/tmp/trappa-${varld}`;
// så långt efter det förra ska köp nummer i komma (timmar): 7 minuter först, MEST sist, och summan TIMMAR
const n = alla.length, G0 = .11, snitt = TIMMAR / n, bojd = Math.max(.6, (MEST - G0) / (snitt - G0) - 1), vill = i => G0 + (MEST - G0) * (i / (n - 1)) ** bojd, summa = alla.reduce((s, _, i) => s + vill(i), 0);
let ordning = null, forra = null;
for (let v = 1; v <= VARV; v++) {
  fs.writeFileSync(tmp + '.json', JSON.stringify(pris));
// några processer samtidigt (SAMTIDIGT=3): i en stor värld tar varje spelare en minut
  const D_ = Math.min(N, +process.env.SAMTIDIGT || 3), ut = await Promise.all(Array.from({ length: D_ }, (_, i) => new Promise((klar, fel) => execFile('node', [rot + 'balans/simulera.js', String(Math.floor((N + i) / D_))], { env: { ...process.env, BARAKOP: '1', VARLD: varld, PRISER: tmp + '.json', FIL: `${tmp}-ut${i}.json` }, maxBuffer: 1e9 }, (e, o) => e ? fel(e) : klar(o)))));
  console.log(`varv ${v}: ` + ut[0].split('\n').filter(r => r.startsWith(varld) || r.startsWith('  första')).join('\n        '));
  const R = ut.flatMap((_, i) => JSON.parse(fs.readFileSync(`${tmp}-ut${i}.json`))).map(r => Object.fromEntries(r.kop.map(([h, namn]) => [namn, h])));
  const nar = Object.fromEntries(alla.map(x => [x.id, med(R.map(r => r[x.namn] ?? 999))])); forra = nar; ordning = [...alla].sort((a, b) => nar[a.id] - nar[b.id]); if (v === VARV) break;
  // allt man har betalat fram till tiden t, utjämnat (viktad linje i log-log), så att slumpen i några få spelare inte syns i priserna
  const Tid = ordning.map(x => nar[x.id]), Sum = []; ordning.reduce((s, x, i) => Sum[i] = s + pris[x.id], 0);
  const betalt = t => { let w = 0, x = 0, y = 0, xx = 0, xy = 0; Tid.forEach((h, i) => { const u = Math.log(h), q = Math.exp(-(((u - Math.log(t)) / .22) ** 2) / 2) + 1e-9, v = Math.log(Sum[i]); w += q; x += q * u; y += q * v; xx += q * u * u; xy += q * u * v; }); const k = (w * xy - x * y) / (w * xx - x * x || 1); return Math.exp((y - k * x) / w + k * Math.log(t)); };
  let t = 0, min = 0; ordning.forEach((x, i) => { const s = t ? betalt(t) : 0; t += vill(i) * TIMMAR / summa; let p = pris[x.id] ** .2 * Math.max(10, betalt(t) - s) ** .8; p = Math.max(p, min * 1.05); min = p; pris[x.id] = rund(p); });
}
console.log(ordning.map(x => `${forra[x.id].toFixed(1).padStart(6)} h  ${String(pris[x.id]).padStart(9)} kr  ${x.namn}`).join('\n'));
if (skriv) {
  const fil = rot + 'varldar/stege.json', S = JSON.parse(fs.readFileSync(fil)); for (const [typ, ord] of [['spon', 'spo'], ['beten', 'bete'], ['batar', 'bat']]) S[varld][typ].forEach((x, i) => { x.pris = pris[PREFIX[varld] + ord + (i + 1)] || 0; });
  fs.writeFileSync(fil, '{\n' + Object.entries(S).map(([v, o]) => ` "${v}": {\n` + Object.entries(o).map(([k, L]) => `  "${k}": [\n` + L.map(x => '   ' + JSON.stringify(x)).join(',\n') + '\n  ]').join(',\n') + '\n }').join(',\n') + '\n}\n');
  let k = P('karta'); for (const o of D.omraden.slice(1)) { const i = k.indexOf(`id: '${o.id}'`), j = k.indexOf('lasUpp:', i); k = k.slice(0, j) + k.slice(j).replace(/kr: \d+/, `kr: ${pris[o.id]}`); } fs.writeFileSync(`${rot}prototyp/varldar/${varld}/karta.js`, k);
  console.log(execFileSync('node', [rot + 'varldar/satt-priser.mjs', varld]).toString());
}
