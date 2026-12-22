// Kontrollerar att varje spö i butiken har en egen modell (prototyp/spomodell.js) och alla sina bilder. Kör: node test/spon.js
const fs = require('fs'), path = require('path'), assert = require('assert'), P = path.join(__dirname, '../prototyp');
global.window = global; global.addEventListener = () => {};
require(P + '/utrustning.js'); require(P + '/spomodell.js');
const THREE = { BufferGeometry: class { constructor() { this.a = {}; } setAttribute(n, x) { this.a[n] = x; } }, BufferAttribute: class { constructor(array, n) { this.array = array; this.antal = array.length / n; } } };
const S = window.Spomodell, spon = window.UTRUSTNING.spon.map(s => s.id);
for (const id of spon) {
  assert(S.ID.includes(id), `spöet ${id} saknar modell i spomodell.js`);
  const { geo, lina } = S.bygg(THREE, id), antal = geo.a.position.antal;
  assert(antal > 3000 && antal < 60000 && antal % 3 === 0, `${id}: ${antal} hörn`);
  for (const n in geo.a) { assert.strictEqual(geo.a[n].antal, antal, id + ' ' + n); assert(geo.a[n].array.every(Number.isFinite), `${id}: ${n} har värden som inte är tal`); }
  const s = geo.a.ank.array; assert(Math.abs(Math.max(...lina.a.ank.array) - S.LANG) < 1e-6, id + ': linan slutar i toppen'); assert(s.every(v => v >= -.001 && v <= S.LANG + .01), id + ': allt sitter på spöet');
  for (const fil of [`img/spon/${id}.webp`, ...['siktar', 'kastar', 'vantar', 'drillar'].map(l => `img/gubbe/spo/${id}-${l}.webp`)]) assert(fs.existsSync(path.join(P, fil)), `${fil} saknas: kör node spon/bilder.cjs`);
}
console.log(`${spon.length} spön har modell och bilder`);
