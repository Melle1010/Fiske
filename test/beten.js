// Kontrollerar att varje bete i butiken har en modell (butik/beten.js, butik/beten-<värld>.js) och en bild. Kör: node test/beten.js [värld]
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert'), P = path.join(__dirname, '../prototyp'), B = path.join(__dirname, '../butik');
for (const v of ['', ...fs.readdirSync(P + '/varldar').filter(v => fs.existsSync(`${B}/beten-${v}.js`))].filter(v => !process.argv[2] || v === process.argv[2])) {
  const w = { addEventListener() { }, console }; w.window = w; vm.createContext(w); const las = (f, k = t => t) => vm.runInContext(k(fs.readFileSync(path.join(P, f), 'utf8')), w, { filename: f });
  las('varld.js', t => t.replace('const nu = hitta(', `const nu = '${v}' ? hitta('${v}') : hitta(`)); if (v) las(`varldar/${v}/utrustning.js`); las('utrustning.js');
  const beten = [...w.UTRUSTNING.beten].map(b => b.id), fil = v ? `beten-${v}.js` : 'beten.js', mapp = v ? `img/varldar/${v}/beten` : 'img/beten', kod = fs.readFileSync(path.join(B, fil), 'utf8');
  const modeller = kod.match(/const MODELLER = \{([^}]*)\}/)[1].split(',').map(x => x.trim());
  for (const id of beten) {
    assert(modeller.includes(id), `betet ${id} saknar modell i butik/${fil}`);
    const bild = path.join(P, mapp, id + '.webp'); assert(fs.existsSync(bild), `${mapp}/${id}.webp saknas: kör node butik/bilder.cjs ${v} ${id}`);
    assert(fs.statSync(bild).size < 60e3, `${id}: bilden är onödigt stor`);
  }
  assert.deepStrictEqual(fs.readdirSync(path.join(P, mapp)).sort(), beten.map(id => id + '.webp').sort(), `${v || 'norden'}: inga bilder utan bete`);
  console.log(`${v || 'norden'}: ${beten.length} beten har modell och bild`);
}
