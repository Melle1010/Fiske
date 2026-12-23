// Skriver namnen på allt som finns i spelet som JSON, för dashboarden. Körs av bygg.py och läser spelets egna filer.
const fs = require('fs'), path = require('path'), vm = require('vm');
const las = f => fs.readFileSync(path.join(__dirname, '../prototyp', f), 'utf8');
const window = {}, ctx = vm.createContext({ window, addEventListener() {} });
for (const f of ['data.js', 'utrustning.js', 'boss.js', 'saga.js', 'batstil.js', 'bytesregler.js']) vm.runInContext(las(f), ctx);
const lista = (fil, namn) => { const m = new RegExp(`const ${namn} = (\\[[\\s\\S]*?\\n\\]);`).exec(las(fil)); if (!m) throw new Error('Hittar inte ' + namn); return vm.runInNewContext(m[1], { NASTAN_ALDRIG: 1 }); };
const U = window.UTRUSTNING, sak = x => [x.id, x.namn, x.pris];
// kustområdena: id, namn och vad som är vanligare där. Kuster.js räknar ut resten själv (server/src/kuster.js), så här behövs bara sorterna
vm.runInContext(las('kuster.js'), ctx);
const EGENSKAP = Object.fromEntries(['STORLEK', 'UTSEENDE', 'URSPRUNG'].flatMap(l => lista('app.js', l).map(x => [x.id, x.n]))), ger = x => x.ger.length > 1 ? 'stora fiskar' : EGENSKAP[x.ger[0]];
console.log(JSON.stringify({
  arter: window.ARTER.map(a => [a.id, a.namn]).sort((a, b) => a[1].localeCompare(b[1], 'sv')), spo: U.spon.map(sak), bete: U.beten.map(sak), bat: U.batar.map(sak), omr: lista('omraden.js', 'OMR').map(o => [o.id, o.namn]),
  storlek: lista('app.js', 'STORLEK').map(x => [x.id, x.n]), look: lista('app.js', 'UTSEENDE').map(x => [x.id, x.n]), orig: lista('app.js', 'URSPRUNG').map(x => [x.id, x.n]),
  boss: Object.values(window.Boss.BOSSAR).map(b => [b.id, b.namn]), kust: Object.entries(window.Kuster.SORTER).map(([id, x]) => [id, x.namn, ger(x)]), saga: window.Saga.FISKAR.map(f => [f.id, f.namn]),
  handlare: window.Bytesregler.NIVAER.map(x => [x.namn, x.fran]),      // fiskhandlarens nivåer: [namn, poängen som behövs]
  // båtens utseende: [id, namn, låst från början]
  batstil: Object.fromEntries(Object.entries(window.BATSTIL.LISTOR).map(([typ, l]) => [typ, l.map(x => [x.id, x.namn, ...(x.krav ? [1] : [])])])),
}));
