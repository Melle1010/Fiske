// ================= VÄRLDARNA =================
// Varje värld i spelet (prototyp/varld.js) är sin egen server: ett eget Durable Object av samma klass, med egna båtar, bottar och platser. Man ser bara
// dem som är i samma värld. Norden är det första objektet, varld-1, och där ligger också registret över alla spelare (register.js).
//
// Kartan, bossarna, båtarna och hur fort man kommer framåt är olika i varje värld. Allt sådant skapas av verktygen ur spelets egna filer
// (node verktyg/varld.mjs amazonas) och samlas här i ett objekt per värld, som i resten av koden heter V:
//   id, namn, tecken (början på allt som hör till världen: af_), klar (finns för spelarna), B och H (kartans storlek), OMR (områdenas id i ordning),
//   PLATSER, RUTTER, VAGAR (bottarnas vägar), ZONER, OMRADE, TAKT (guld och diamant), SORTER, TIDER, STRACKOR (kusterna),
//   BOSSAR, STALLEN, SAGOR, SAGA (bossarna), XP, XP_SEN, KLART, BATAR, OPPNA och FORE (hur långt man har kommit efter så många timmar)
// Funktionerna i de andra filerna tar V sist, och utan V menas Norden.
import * as norden from './varldar/norden.js';
import * as nordamerika from './varldar/nordamerika.js';
import * as amazonas from './varldar/amazonas.js';
import * as afrika from './varldar/afrika.js';
import * as korallhavet from './varldar/korallhavet.js';
import * as urtiden from './varldar/urtiden.js';
import { LISTA } from './varldar/lista.js';

const DELAR = { norden, nordamerika, amazonas, afrika, korallhavet, urtiden };
export const VARLDAR = Object.fromEntries(LISTA.map((v, nr) => [v.id, Object.freeze({ ...DELAR[v.id], ...v, nr })]));
export const NORDEN = VARLDAR.norden, ALLA = Object.values(VARLDAR);
export const finns = id => typeof id === 'string' && Object.hasOwn(VARLDAR, id);
// Durable Objectets namn. Nordens får aldrig bytas: där ligger allt som är sparat.
export const objekt = id => id === 'norden' ? 'varld-1' : 'varld-' + id;
// vilken värld en art, sak, boss eller sagofisk hör till: af_spo3 -> afrika. Nordens har inget tecken.
export const varldFor = id => (ALLA.find(v => v.tecken && String(id).startsWith(v.tecken)) || NORDEN).id;
// och ett område. null = finns inte
export const omradetsVarld = id => (ALLA.find(v => v.OMR.includes(id)) || { id: null }).id;
// Världen som en gåva hör till: den som Melvin har valt, annars den som saken, området, fisken eller bossen finns i. null = går att få var man än är.
const ALLMANT = ['slump', 'alla', 'ingen', '*'];
export const gavansVarld = g => g.varld || (g.sak && g.typ !== 'batsak' ? varldFor(g.sak) : g.omrade && g.typ !== 'event' ? omradetsVarld(g.omrade) : g.sp ? varldFor(g.sp) : g.fisk ? varldFor(g.fisk[0]) : g.boss ? varldFor(g.boss) : g.saga && !ALLMANT.includes(g.saga) ? varldFor(g.saga) : null);
// något som räknas ut en gång för varje värld, första gången det behövs
export const perVarld = fn => { const klara = new Map(); return V => { if (!klara.has(V.id)) klara.set(V.id, fn(V)); return klara.get(V.id); }; };
