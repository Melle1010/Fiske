// Räknar ut hur fort en vanlig spelare kommer framåt i en värld, så att bottarna gör det också: node verktyg/takt.mjs --varld afrika [antal spelare]
// Skriver src/varldar/<id>/takt.js: kartans storlek, områdena, när varje båt och område är köpt, xp efter så många timmar, och vad man har med sig från
// de tidigare världarna. Kör när arterna, områdena, spöna, betena eller båtarna i världen har ändrats, och för världarna efter den (varld.mjs gör det).
//
// Siffrorna kommer från balans/simulera.js, som låter en påhittad spelare fiska, sälja och köpa med spelets egna tabeller. Här körs samma kod, men med
// världens listor. Så länge en del av världen är en platshållare finns inte allt i den: då används priserna i varldar/stege.json, och det som ändå inte går
// att köpa läggs in jämnt efter det andra. För Norden skrivs inget (den är vald för hand i src/varldar/norden.js), men siffrorna visas, så att de går att jämföra.
import fs from 'node:fs';
import vm from 'node:vm';
import { starta, platshallare, omraden, las, serverfil, LISTA, VARLD, HEMMA, KOMMANDO } from './spelet.mjs';
import * as NORDEN from '../src/varldar/norden.js';
import { las as bild, VE } from './karta.mjs';
const N = +process.argv.slice(2).find(a => /^\d+$/.test(a)) || 9, LANGST = 160;      // så många spelare, och så många timmar som mest
const efter = (T, h) => { for (let i = 1; i < T.XP.length; i++) if (h < T.XP[i][0]) { const [a, x] = T.XP[i - 1], [b, y] = T.XP[i]; return x + (y - x) * (h - a) / (b - a); } return T.XP[T.XP.length - 1][1] + (h - T.XP[T.XP.length - 1][0]) * T.XP_SEN; };
// det man har med sig från världarna före: xp och timmar
const FORE = [0, 0]; for (const v of LISTA.slice(0, LISTA.findIndex(v => v.id === VARLD))) { const T = v.id === 'norden' ? NORDEN : await import(new URL(`../src/varldar/${v.id}/takt.js`, import.meta.url)).catch(() => null); if (!T) throw new Error(`kör först node verktyg/takt.mjs --varld ${v.id}`); FORE[0] += Math.round(efter(T, T.KLART)); FORE[1] += T.KLART; }
// --fore: bara den raden, när en värld före den här har ändrats
if (process.argv.includes('--fore')) { const f = serverfil('takt.js'), t = fs.readFileSync(f, 'utf8'); fs.writeFileSync(f, t.replace(/export const FORE = \[.*?\]/, `export const FORE = [${FORE.join(', ')}]`)); console.log(VARLD, 'har med sig', FORE[0], 'xp från', FORE[1], 'timmar'); process.exit(); }
const ratt = fs.readFileSync(new URL('../../balans/simulera.js', import.meta.url), 'utf8'), r1 = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('balans/simulera.js har ändrats, hittar inte: ' + a); return s.replace(a, () => b); };

// världens listor, och för det som är platshållare: lika många saker som i stege.json, med dess priser
const { window } = starta(VARLD), D = window.VARLD.data, saknas = ['arter', 'karta', 'utrustning', 'batar'].filter(f => platshallare(f));
if (!HEMMA) {
  const stege = JSON.parse(fs.readFileSync(new URL('../../varldar/stege.json', import.meta.url), 'utf8'))[VARLD], fyll = (lista, rader) => rader.map((r, i) => ({ ...lista[0], ...lista[i], id: lista[i] ? lista[i].id : lista[0].id.replace(/\d+$/, i + 1), ...r, namn: lista[0].id + ' nr ' + (i + 1) }));
  // en lista som bara är halvklar räknas som platshållare, annars skulle bottarna aldrig få fler båtar än de som finns i den
  for (const [f, ...listor] of [['utrustning', 'spon', 'beten'], ['batar', 'batar']]) if (!saknas.includes(f) && listor.some(l => D[l].length < stege[l].length)) saknas.push(f);
  if (saknas.includes('utrustning')) { D.spon = fyll(D.spon, stege.spon); D.beten = fyll(D.beten, stege.beten); }
  if (saknas.includes('batar')) D.batar = fyll(D.batar, stege.batar);
  // för få arter: då kostar fiskekorten bara pengar
  if (saknas.includes('arter')) for (const o of D.omraden) { if (o.lasUpp) o.lasUpp = { ...o.lasUpp, arter: 1 }; if (!Object.keys(o.arter || {}).length) o.arter = D.omraden[0].arter; }
}
// simuleringens egen kod, med världen i fönstret, utan utskrifterna och med något som ser hur mycket xp spelaren har fått
let kod = r1(ratt, "const ctx = { window: {}, console };", 'const ctx = { window: __fonster, VARLD: __fonster.VARLD, console };');
kod = kod.slice(0, kod.indexOf('const N = +process.argv[2]')); if (!kod.includes('function spela')) throw new Error('balans/simulera.js har ändrats');
kod = r1(kod, '  while (true) {\n    // köp', '  while (true) { if (__prov(S, XP)) break;\n    // köp');
if (!HEMMA) kod = r1(r1(kod, "new Set(['mask'])", 'new Set([U.BETEN[0].id])'), "new Set(['hemsjon'])", 'new Set([OMR[0].id])');
let fro = 20261222; const slump = () => { fro = fro + 0x6d2b79f5 | 0; let t = Math.imul(fro ^ fro >>> 15, 1 | fro); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };      // samma varje gång
const M = Object.fromEntries(Object.getOwnPropertyNames(Math).map(k => [k, k === 'random' ? slump : Math[k]]));
const TIMMAR = [.5, 1, 2, 3, 5, 7, 9, 11, 13, 15, 17, 20, 23, 26, 29, 33, 37, 42, 47, 53, 60, 68, 77, 87, 98, 110, 125, 140, 160], prov = [];
let nu = null;
const { spela, U, OMR } = new Function('require', '__dirname', 'process', 'Math', '__fonster', '__prov', kod + '\nreturn { spela, U, OMR };')(
  (await import('node:module')).createRequire(import.meta.url), new URL('../../balans', import.meta.url).pathname, { env: { ...process.env, BATSAK: '0' }, argv: [] }, M, { VARLD: window.VARLD, KUSTDATA: {}, GULDDATA: {} },
  (S, XP) => { const h = S.t / 3600; if (nu !== S) { nu = S; prov.push([]); } const p = prov[prov.length - 1]; while (p.length < TIMMAR.length && h >= TIMMAR[p.length]) p.push(S.xp + (S.omr.size - 1) * XP.XP_OMRADE); if (h > LANGST) { S.logg.push([h, 'fastnade']); return true; } return false; });
const mitt = l => { l = [...l].sort((a, b) => a - b); return l[l.length >> 1]; };
const res = Array.from({ length: N }, () => spela()), nar = namn => mitt(res.map(r => (r.logg.find(l => l[1] === namn) || [Infinity])[0])), h1 = x => Math.round(x * 20) / 20;
const omr = omraden(), klart = mitt(res.map(r => r.klart === undefined ? Infinity : r.klart / 3600));
// det som ingen hann köpa: tre timmar mellan varje
const jamna = l => { const ut = l.map(h1); for (let i = 1; i < ut.length; i++) if (!Number.isFinite(ut[i])) { const n = ut.slice(i).findIndex(Number.isFinite); ut[i] = h1(n < 0 ? ut[i - 1] + 3 : ut[i - 1] + (ut[i + n] - ut[i - 1]) / (n + 1)); } return ut.map((x, i) => Math.max(x, ...ut.slice(0, i))); };
const bat = jamna(U.BATAR.map((b, i) => i ? nar(b.namn) : 0)), oppna = omr.map((o, i) => i ? nar('Fiskekort ' + o.namn) : 0), OPPNA = jamna(oppna), KLART = Math.ceil(Math.max(Number.isFinite(klart) ? klart : 0, ...bat, ...OPPNA)), hann = Math.min(...prov.map(p => p.length));
// xp fram till att allt är köpt, sedan samma takt som den sista tiden
const till = TIMMAR.findIndex((h, i) => i >= hann || h >= KLART), xp = TIMMAR.slice(0, till < 0 ? hann : till).map((h, i) => [h, Math.round(mitt(prov.map(p => p[i])) / 100) * 100]);
const XP = [[0, 0], ...xp.filter(([, x], i) => !i || x > xp[i - 1][1])], [a, b] = [XP[XP.length - 4] || XP[0], XP[XP.length - 1]], XP_SEN = Math.round((b[1] - a[1]) / (b[0] - a[0]) / 100) * 100;
const { w, h } = bild('karta.png'), BATAR = U.BATAR.map((b, i) => [b.id, bat[i], b.fart, b.broms]);
console.log(`${VARLD}: allt är köpt efter ${KLART} timmar.${saknas.length ? ' Platshållare: ' + saknas.join(', ') : ''}`);
console.log('Båtar', BATAR.map(b => b[0] + ' ' + b[1]).join(', ')); console.log('Områden', omr.map((o, i) => o.id + ' ' + OPPNA[i]).join(', ')); console.log('XP', JSON.stringify(XP), XP_SEN, 'per timme sedan. Har med sig', FORE[0], 'xp');
const js = x => JSON.stringify(x).replace(/"/g, "'").replace(/,/g, ', ').replace(/([[ ])0\./g, '$1.');
if (!HEMMA) {
  const fil = serverfil('takt.js'); fs.mkdirSync(new URL('.', fil), { recursive: true });
  fs.writeFileSync(fil, `// ${KOMMANDO('takt.mjs')} Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.${saknas.length ? `\n// PLATSHÅLLARE: ${saknas.join(', ')} är inte klara i spelet än, så siffrorna är ungefärliga.` : ''}
export const B = ${w * VE}, H = ${h * VE};      // världsenheter
export const OMR = ${js(omr.map(o => o.id))};
export const XP = ${js(XP)};      // timmar, xp
export const XP_SEN = ${XP_SEN};      // per timme när allt är klart
export const KLART = ${KLART};      // efter så här många timmar är allt köpt
export const BATAR = ${js(BATAR)};      // id, timmar, fart, broms
export const OPPNA = ${js(OPPNA)};      // timmar till varje område, i samma ordning som OMR
export const FORE = [${FORE.join(', ')}];      // xp och timmar från världarna före
`);
}
// listan över världarna, i samma ordning som i spelet
{
  const tecken = { norden: '', nordamerika: 'na_', amazonas: 'am_', afrika: 'af_', korallhavet: 'ko_' };
  fs.writeFileSync(new URL('../src/varldar/lista.js', import.meta.url), `// Skapad av verktyg/takt.mjs ur LISTA i ../prototyp/varld.js, ändra inte för hand. tecken = början på id för allt som hör till världen.
export const LISTA = [
${LISTA.map(v => { if (!(v.id in tecken)) throw new Error('ny värld: skriv dess tecken i verktyg/takt.mjs och lägg till den i src/varldar.js'); return `  { id: '${v.id}', namn: '${v.namn}', tecken: '${tecken[v.id]}', klar: ${!!v.klar} },`; }).join('\n')}
];
`);
}
