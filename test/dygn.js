// Kontrollerar dag och natt (prototyp/dygn.js) utan webbläsare: att varje art har en tid på dygnet, att den går att få hela tiden och är lika
// vanlig som förut räknat över ett helt dygn, och att dagen ser ut precis som före dygnet. Kör: node test/dygn.js (tar en sekund).
const vm = require('vm'), fs = require('fs'), path = require('path'), assert = require('assert');
const las = f => fs.readFileSync(path.join(__dirname, '..', 'prototyp', f), 'utf8');
const window = {}, ctx = vm.createContext({ window, console });
for (const f of ['data.js', 'dygn.js']) vm.runInContext(las(f), ctx);
const karta = las('karta.js'), a = karta.indexOf('const VIKT'), b = karta.indexOf('// gör om', a), K = vm.runInContext(`(() => { ${karta.slice(a, b)}; return { VIKT, OMRADEN }; })()`, ctx);
const D = window.DYGN, SP = Object.fromEntries(window.ARTER.map(x => [x.id, x])), TIMMAR = Array.from({ length: 240 }, (_, i) => D.tidVid((i + .5) / 240 * D.MINUTER * 6e4));

assert.strictEqual(window.ARTER.filter(x => !D.ARTTID[x.id]).map(x => x.id).join(), '', 'arter utan tid: skriv in dem i TIDER i dygn.js');
assert.strictEqual(Object.keys(D.ARTTID).filter(id => !SP[id]).join(), '', 'arter som inte finns i spelet');
for (const o of K.OMRADEN) {
  const lista = Object.entries(o.arter).filter(([id]) => SP[id]).map(([id, r]) => ({ art: SP[id], vikt: K.VIKT[r] })), hela = lista.reduce((s, x) => s + x.vikt, 0), snitt = {};
  for (const h of TIMMAR) {
    const v = D.vikt(lista, h), summa = lista.reduce((s, x) => s + x.vikt * v(x.art.id), 0);
    for (const x of lista) {
      const andel = x.vikt * v(x.art.id) / summa, mot = andel / (x.vikt / hela); snitt[x.art.id] = (snitt[x.art.id] || 0) + andel / TIMMAR.length;
      assert(mot > .2 && mot < 3, `${o.id}: ${x.art.id} är ${mot.toFixed(2)} gånger så vanlig som vanligt klockan ${h}`);
    }
  }
  for (const x of lista) assert(Math.abs(snitt[x.art.id] / (x.vikt / hela) - 1) < .001, `${o.id}: ${x.art.id} är inte lika vanlig som förut över ett helt dygn`);
}
// dagen är oförändrad, natten mörkare men går att se i
for (const h of [8.1, 13, 17.9]) { D.prova = h; assert.deepStrictEqual([D.morker, D.skymning, ...D.ton, ...D.lyft, D.hinna[3]], [0, 0, 1, 1, 1, 0, 0, 0, 0], 'dagen ska se ut som förut, klockan ' + h); }
D.prova = 0; assert(D.morker === 1 && Math.min(...D.ton) > .35, 'natten är för mörk');
// serverns klocka: en telefon som går fel får ändå samma tid som alla andra, ljuset glider dit och spelet minns det till nästa gång
{
  const minne = {}, Riktig = Date; let nu = 1.8e12 + 12345;
  const spel = fel => { const w = {}, D8 = class extends Riktig { static now() { return nu + fel; } }; vm.runInContext(las('dygn.js'), vm.createContext({ window: w, Date: D8, localStorage: { getItem: k => minne[k] ?? null, setItem: (k, v) => { minne[k] = String(v); } } })); return w.DYGN; };
  const nara = (a, b) => Math.abs((a - b + 36) % 24 - 12) < .05, ratt = spel(0);
  for (const fel of [7 * 6e4, -11 * 6e4, 3 * 36e5 + 14e5, -4e9]) {
    delete minne['fiske-klocka']; const D = spel(fel); assert(!nara(D.tid, ratt.tid), 'utan servern gäller telefonens klocka'); const fore = D.tid;
    D.synka(nu); assert(nara(D.tid, fore), 'inget hopp'); nu += 2500; const mitt = D.tid; assert(!nara(mitt, fore) && !nara(mitt, ratt.tid), 'glider'); nu += 3000; assert(nara(D.tid, ratt.tid), 'rätt tid efter en stund');
    D.synka(nu + 400); assert(nara(D.tid, ratt.tid)); assert(nara(spel(fel).tid, ratt.tid), 'rätt från början nästa gång, även utan servern');
  }
  delete minne['fiske-klocka']; ratt.synka(NaN); ratt.synka(undefined); assert(nara(ratt.tid, spel(0).tid));
}
D.prova = null; assert(D.tid >= 0 && D.tid < 24 );
// 24 minuter dag och 12 minuter natt, och klockan går framåt hela tiden
{
  let natt = 0, forra = D.tidVid(0); for (let s = 1; s <= D.MINUTER * 60; s++) { const h = D.tidVid(s * 1000), steg = (h - forra + 24) % 24; assert(steg > 0 && steg < .02, 'klockan hoppar'); forra = h; if (h < D.SOLUPP || h >= D.SOLNER) natt++; }
  assert(D.MINUTER === 36 && Math.abs(natt - 720) <= 1, `natten är ${natt} sekunder`); assert(Math.abs(D.minuterTill(D.SOLNER, 5.5) - 24) < 1e-9 && Math.abs(D.minuterTill(D.SOLUPP, 20.5) - 12) < 1e-9 && Math.abs(D.minuterTill(5.5, 5.4) - .1 / 9 * 12) < 1e-9);
}
console.log('Dag och natt fungerar.', window.ARTER.length, 'arter,', K.OMRADEN.length, 'områden');
process.exit(0);
