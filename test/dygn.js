// Kontrollerar dag och natt (prototyp/dygn.js) utan webbläsare: att varje art har en tid på dygnet, att den går att få hela tiden och är lika
// vanlig som förut räknat över ett helt dygn, och att dagen ser ut precis som före dygnet. Kör: node test/dygn.js (tar en sekund).
const vm = require('vm'), fs = require('fs'), path = require('path'), assert = require('assert');
const las = f => fs.readFileSync(path.join(__dirname, '..', 'prototyp', f), 'utf8');
const window = {}, ctx = vm.createContext({ window, console });
for (const f of ['data.js', 'dygn.js']) vm.runInContext(las(f), ctx);
const karta = las('karta.js'), a = karta.indexOf('const VIKT'), b = karta.indexOf('// gör om', a), K = vm.runInContext(`(() => { ${karta.slice(a, b)}; return { VIKT, OMRADEN }; })()`, ctx);
const D = window.DYGN, SP = Object.fromEntries(window.ARTER.map(x => [x.id, x])), TIMMAR = Array.from({ length: 96 }, (_, i) => (i + .5) / 4);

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
D.prova = null; assert(D.tid >= 0 && D.tid < 24 && D.tidVid(0) === 0 && D.tidVid(D.MINUTER * 6e4 * 1.5) === 12);
console.log('Dag och natt fungerar.', window.ARTER.length, 'arter,', K.OMRADEN.length, 'områden');
process.exit(0);
