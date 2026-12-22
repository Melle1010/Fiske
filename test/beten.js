// Kontrollerar att varje bete i butiken har en modell (butik/beten.js) och en bild. Kör: node test/beten.js
const fs = require('fs'), path = require('path'), assert = require('assert'), P = path.join(__dirname, '../prototyp');
global.window = global; global.addEventListener = () => {};
require(P + '/utrustning.js');
const beten = window.UTRUSTNING.beten.map(b => b.id), kod = fs.readFileSync(path.join(__dirname, '../butik/beten.js'), 'utf8');
const modeller = kod.match(/const MODELLER = \{([^}]*)\}/)[1].split(',').map(x => x.trim());
for (const id of beten) {
  assert(modeller.includes(id), `betet ${id} saknar modell i butik/beten.js`);
  const fil = path.join(P, `img/beten/${id}.webp`); assert(fs.existsSync(fil), `img/beten/${id}.webp saknas: kör node butik/bilder.cjs ${id}`);
  assert(fs.statSync(fil).size < 60e3, `${id}: bilden är onödigt stor`);
}
assert.deepStrictEqual(fs.readdirSync(P + '/img/beten').sort(), beten.map(id => id + '.webp').sort(), 'inga bilder utan bete');
console.log(`${beten.length} beten har modell och bild`);
