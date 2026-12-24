// Skriver in priserna och egenskaperna ur stege.json i världarnas utrustning.js och batar.js. Varje sak står på en egen rad där,
// och bara talen byts: namn, färger och texter rörs inte.   node varldar/satt-priser.mjs [värld ...]
import fs from 'node:fs';
const rot = new URL('..', import.meta.url), stege = JSON.parse(fs.readFileSync(new URL('varldar/stege.json', rot))), PREFIX = { nordamerika: 'na_', amazonas: 'am_', afrika: 'af_', korallhavet: 'ko_', urtiden: 'ur_' };
const TYP = { spon: ['utrustning', 'spo', ['pris', 'storlek', 'sallsynt', 'napp', 'fler']], beten: ['utrustning', 'bete', ['pris', 'sallsynt', 'storlek', 'napp', 'fler']], batar: ['batar', 'bat', ['pris', 'fart', 'broms']] };
const tal = v => typeof v === 'object' ? `{ max: ${v.max}, chans: ${String(v.chans).replace(/^0/, '')} }` : v === 0 ? '0' : String(v).replace(/^0/, '');
const valda = process.argv.slice(2);
for (const varld of valda.length ? valda : Object.keys(stege)) for (const typ in TYP) {
  const [fil, ord, falt] = TYP[typ], url = new URL(`prototyp/varldar/${varld}/${fil}.js`, rot); let kod = fs.readFileSync(url, 'utf8'); if (kod.startsWith('// PLATSHÅLLARE')) { console.log(`${varld} ${typ}: platshållare, hoppas över`); continue; }
  let antal = 0;
  stege[varld][typ].forEach((s, i) => {
    const id = PREFIX[varld] + ord + (i + 1), rad = kod.split('\n').find(r => r.includes(`id: '${id}'`)); if (!rad) return console.log(`${id} finns inte i ${fil}.js`);
    let ny = rad.replace(/ fler: (\{[^}]*\}|[\d.]+),/, '');      // fler finns bara på de finare sakerna
    for (const f of falt) { const re = new RegExp(`\\b${f}: [\\d.]+`); if (f === 'fler') { if (s.fler) ny = ny.replace(/(\bnapp: [\d.]+,)/, `$1 fler: ${tal(s.fler)},`); } else if (re.test(ny)) ny = ny.replace(re, `${f}: ${tal(s[f])}`); else throw Error(`${id} saknar ${f}`); }
    if (ny !== rad) { kod = kod.replace(rad, () => ny); antal++; }
  });
  fs.writeFileSync(url, kod); console.log(`${varld} ${typ}: ${antal} ändrade`);
}
