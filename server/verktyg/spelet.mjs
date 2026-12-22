// Läser spelets egna filer utan webbläsare, så att verktygen och testerna alltid har samma siffror som spelet. Världen väljs med dess namn på
// kommandoraden (node verktyg/rutter.mjs afrika) eller i miljön (VARLD=afrika). Utan namn är det Norden.
import fs from 'node:fs';
import vm from 'node:vm';
export const PROTOTYP = new URL('../../prototyp/', import.meta.url), las = f => fs.readFileSync(new URL(f, PROTOTYP), 'utf8');
const FILER = ['arter', 'karta', 'kustdata', 'utrustning', 'batar', 'varianter', 'bossar'];      // samma ordning som i varld.js

// ett låtsasfönster där varld.js och världens filer har körts, som i spelet: { window, kor(...filer) }
export function starta(varld = 'norden', mer = {}) {
  const window = { ...mer.window }, ctx = vm.createContext({ window, console, Math, performance: { now: () => 0 }, addEventListener() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, Event: class {}, ...mer, window });
  window.dispatchEvent = window.addEventListener = () => {};
  const kor = (...filer) => { for (const f of filer) vm.runInContext(las(f), ctx, { filename: f }); return window; };
  vm.runInContext(las('varld.js').replace('const nu = hitta(', `const nu = hitta('${varld}') || hitta(`), ctx, { filename: 'varld.js' }); ctx.VARLD = window.VARLD;
  if (varld !== 'norden') { kor(...FILER.map(f => `varldar/${varld}/${f}.js`)); window.VARLD.klar(); }
  return { window, ctx, kor };
}
export const LISTA = starta().window.VARLD.LISTA;
export const VARLD = process.env.VARLD || process.argv.slice(2).find(a => LISTA.some(v => v.id === a)) || 'norden', HEMMA = VARLD === 'norden';
export const EGET = starta(VARLD).window.VARLD.data;      // världens egna listor, tomt i Norden
// är delen gjord på riktigt? Annars är det en platshållare (varldar/LASMIG.md)
export const platshallare = (fil, varld = VARLD) => varld !== 'norden' && las(`varldar/${varld}/${fil}.js`).startsWith('// PLATSHÅLLARE');
// områdena i den ordning man låser upp dem: { id, namn, fran, arter, kr, bat, … }, från omraden.js
export function omraden(varld = VARLD) { const { ctx } = starta(varld), t = las('omraden.js'), a = t.indexOf('const OMR = ['), b = t.indexOf('const NARA', a); return vm.runInContext(`(()=>{${t.slice(a, b)}; return OMR; })()`, ctx); }
// serverns fil för världen: Nordens ligger direkt i src/
export const serverfil = fil => new URL(HEMMA ? '../src/' + fil : `../src/varldar/${VARLD}/${fil}`, import.meta.url);
export const KOMMANDO = fil => `Skapad av verktyg/${fil}, ändra inte för hand.${HEMMA ? '' : ` Kör node verktyg/varld.mjs ${VARLD}.`}`;
