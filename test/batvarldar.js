// Kontrollerar världarnas saker till båten (prototyp/batvarldar.js) mot världarna själva, utan webbläsare: att varje värld har egna saker av alla sorter,
// att det som krävs finns i just den världen, att pokalerna, bossarna och sagofiskarna heter som där, och att varje sak har sin bild.
// Hur de låses upp i spelet provas i test/batstil.js (node test/batstil.js saker). Kör: node test/batvarldar.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const P = path.join(__dirname, '..', 'prototyp'), las = f => fs.readFileSync(path.join(P, f), 'utf8'), plan = x => JSON.parse(JSON.stringify(x));
const window = {}, ctx = vm.createContext({ window, console }); for (const f of ['batvarldar.js', 'batstil.js']) vm.runInContext(las(f), ctx, { filename: f });
const B = window.BATSTIL, V = window.BATVARLDAR, LOOK = [.../const UTSEENDE = \[([\s\S]*?)\n\];/.exec(las('app.js'))[1].matchAll(/\bid: '(\w+)'/g)].map(m => m[1]);
const alla = Object.entries(B.LISTOR).flatMap(([typ, l]) => l.map(x => ({ typ, ...x }))), matt = JSON.parse(las('img/batstil/saker/matt.json'));
for (const [typ, l] of Object.entries(B.LISTOR)) assert.strictEqual(new Set(l.map(x => x.id)).size, l.length, 'två likadana id bland ' + typ);

const varldar = [...las('varld.js').matchAll(/\{ id: '(\w+)'[^}]*?tecken: '(\w+)'/g)].filter(m => m[1] !== 'norden'); assert.deepStrictEqual(Object.keys(V.VARLDAR), varldar.map(m => m[1]), 'varje värld i varld.js utom Norden har egna saker');
const antal = {};
for (const [, id, tecken] of varldar) {
  const D = {}, c = vm.createContext({ VARLD: { lagg: (_, x) => Object.assign(D, x) }, window: {} }), mina = alla.filter(x => x.varld === id), v = V.VARLDAR[id]; antal[id] = mina.length;
  for (const f of ['arter', 'karta', 'utrustning', 'batar', 'bossar']) vm.runInContext(las(`varldar/${id}/${f}.js`), c);
  assert.strictEqual(v.tecken, tecken); for (const typ in B.LISTOR) if (typ !== 'flote') assert(mina.filter(x => x.typ === typ).length >= (typ === 'monster' ? 2 : 3), `${id}: för få av sorten ${typ}`);
  // namnen och pokalerna är desamma som i världens egna filer
  assert.deepStrictEqual(plan(v.pokaler), Object.fromEntries(D.omraden.map(o => [o.id, [...D.pokaler[o.id], o.namn]])), id + ': pokalerna'); assert.deepStrictEqual(plan(v.bossar), Object.fromEntries(Object.entries(D.bossar).map(([b, x]) => [b, x.namn])), id + ': bossarna');
  for (const [f, namn] of Object.entries(v.saga)) assert.strictEqual(namn, (D.saga.find(x => x.id === f) || {}).namn, `${id}: sagofisken ${f}`);
  // kraven: det som ska fångas eller låsas upp finns i världen, och går att räkna
  const arter = new Set(D.arter.map(a => a.id)), saga = new Set(D.saga.map(a => a.id)), start = D.omraden[0].id;
  for (const x of mina) {
    const [k, a] = x.krav, namn = `${id}: ${x.typ}-${x.id}`; assert(new RegExp(`^(${tecken}_|pokal-|s_${tecken}_|varld-${id}$)`).test(x.id), namn + ': id:t börjar på världens tecken');
    if (k === 'fisk') assert(arter.has(a), namn); if (k === 'saga') assert(saga.has(a), namn); if (k === 'boss') assert(a in D.bossar, namn); if (k === 'look') assert(LOOK.includes(a), namn); if (k === 'omrade') assert(D.omraden.some(o => o.id === a) && a !== start, namn + ': området är öppet från början'); if (k === 'sjo') assert(D.omraden.some(o => o.id === a), namn);
    const text = B.sakText(x); assert(text && !/undefined|NaN|\[object/.test(text), `${namn}: ${text}`); if (k !== 'kop') { const [nu, mal] = B.framsteg(x.krav, { antal: 0, arter: 0, vikt: 0, kg: 0, level: 1, kuster: 0, mott: () => 0, fisk: () => 0, saga: () => 0, med: () => 0, omrade: () => false, sjo: () => [0, 9], pokaler: () => [0, 9], allt: () => [0, 1], varld: () => [0, arter.size] }); assert(nu === 0 && mal > 0, namn + ' är låst från början'); }
    // bilden (verktyg/rita_batsaker.js), och platsen på båten
    if (['flagga', 'trofe', 'pryl'].includes(x.typ)) { const b = (x.typ === 'flagga' ? 'flagga-' : '') + x.id; assert(fs.existsSync(path.join(P, `img/batstil/saker/${b}.webp`)), `${namn}: bilden saknas, kör verktyg/rita_batsaker.js`); if (x.typ !== 'flagga') assert(matt[x.id], `${namn}: saknas i matt.json, kör verktyg/rita_batsaker.js`); }
    if (x.typ === 'pryl' && x.plats) assert(B.PRYLAR.some(p => p.id === x.plats && !p.varld), `${namn}: platsen ${x.plats} finns inte`); if (x.typ === 'monster') assert.strictEqual(typeof V.MONSTER[x.id], 'function', namn);
  }
  assert.strictEqual(new Set(mina.filter(x => x.typ === 'pryl').map(x => B.platsen(x.id))).size, mina.filter(x => x.typ === 'pryl').length, `${id}: världens egna prylar ska kunna sitta på båten samtidigt`);
}
// två prylar på samma plats: den som valdes sist är med, och en gammal båt är orörd
assert.deepStrictEqual(plan(B.rena({ prylar: ['fika', 'na_tina', 'burk'] }).prylar), ['burk', 'na_tina']); assert.deepStrictEqual(plan(B.rena({ prylar: ['na_tina', 'fika'] }).prylar), ['fika']);
const nordens = B.PRYLAR.filter(p => !p.varld).map(p => p.id); assert.deepStrictEqual(plan(B.rena({ prylar: nordens }).prylar), plan(nordens));
assert.strictEqual(alla.filter(x => x.krav && !x.varld).length, 64, 'Nordens saker är desamma som förut');
console.log('Världarnas saker till båten stämmer:', Object.entries(antal).map(([v, n]) => `${v} ${n}`).join(', '));
