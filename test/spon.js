// Kontrollerar att varje spö i butiken har en egen modell (prototyp/spomodell.js, varldar/<värld>/spon.js) och alla sina bilder. Kör: node test/spon.js [värld]
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert'), P = path.join(__dirname, '../prototyp');
const THREE = { BufferGeometry: class { constructor() { this.a = {}; } setAttribute(n, x) { this.a[n] = x; } }, BufferAttribute: class { constructor(array, n) { this.array = array; this.antal = array.length / n; } }, ShaderMaterial: class { constructor(o) { Object.assign(this, o); } } };
THREE.Vector2 = THREE.Vector3 = class { normalize() { return this; } };
// en egen låtsassida per värld, med filerna i samma ordning som i spelet: varld.js, världens egna och sedan spelets
function ladda(varld) {
  const w = { addEventListener() { }, console }; w.window = w; vm.createContext(w); const las = (f, k = t => t) => vm.runInContext(k(fs.readFileSync(path.join(P, f), 'utf8')), w, { filename: f });
  las('varld.js', t => t.replace('const nu = hitta(', `const nu = '${varld}' ? hitta('${varld}') : hitta(`)); if (varld) for (const f of ['utrustning', 'spon']) las(`varldar/${varld}/${f}.js`); las('utrustning.js'); las('spomodell.js'); return w;
}
const VARLDAR = ['', ...fs.readdirSync(P + '/varldar').filter(v => fs.existsSync(`${P}/varldar/${v}/spon.js`))], mest = 16000 * 3; let norden;
for (const v of process.argv[2] ? VARLDAR.filter(v => v === process.argv[2]) : VARLDAR) {
  const w = ladda(v), S = w.Spomodell, spon = w.UTRUSTNING.spon.map(s => s.id), mapp = v ? `img/varldar/${v}/` : 'img/', gora = `kör node spon/bilder.cjs ${v}`; let max = 0;
  assert.deepStrictEqual([...S.ID].sort(), [...spon].sort(), `${v || 'Norden'}: modellerna är precis de spön som finns i butiken`);
  for (const id of spon) {
    const { geo, lina } = S.bygg(THREE, id), antal = geo.a.position.antal; max = Math.max(max, antal);
    assert(antal > 3000 && antal < mest && antal % 3 === 0, `${id}: ${antal} hörn`);
    for (const n in geo.a) { assert.strictEqual(geo.a[n].antal, antal, id + ' ' + n); assert(geo.a[n].array.every(Number.isFinite), `${id}: ${n} har värden som inte är tal`); }
    const s = geo.a.ank.array; assert(Math.abs(Math.max(...lina.a.ank.array) - S.LANG) < 1e-6, id + ': linan slutar i toppen'); assert(s.every(v => v >= -.001 && v <= S.LANG + .01), id + ': allt sitter på spöet');
    for (const fil of [`${mapp}spon/${id}.webp`, ...['siktar', 'kastar', 'vantar', 'drillar'].map(l => `${mapp}gubbe/spo/${id}-${l}.webp`)]) assert(fs.existsSync(path.join(P, fil)), `${fil} saknas: ${gora}`);
  }
  if (v) assert.strictEqual(fs.readdirSync(P + `/${mapp}spon`).length + fs.readdirSync(P + `/${mapp}gubbe/spo`).length, spon.length * 5, `${v}: inga bilder utan spö`);
  // Nordens material får inte växa för att de andra världarna finns, och varje mönster som ett spö använder ska finnas i världens material
  const kod = S.material(THREE).fragmentShader, typer = new Set(kod.match(/typ==\d+\./g).map(x => +x.slice(5, -1)).concat(0)); if (!v) norden = Math.max(...typer);
  for (const id of spon) { const m = S.bygg(THREE, id).geo.a.mat.array; for (let i = 2; i < m.length; i += 4) assert(typer.has(m[i]), `${id}: mönster ${m[i]} finns inte i materialet`); }
  if (!v) assert.strictEqual(norden, 13, 'Nordens material har bara sina egna mönster');
  console.log(`${v || 'norden'}: ${spon.length} spön har modell och bilder, som mest ${max / 3} trianglar`);
}
