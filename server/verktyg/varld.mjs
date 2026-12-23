// Gör allt som servern behöver för en värld, när dess karta, arter, utrustning eller bossar i ../prototyp/varldar/<id>/ är klara eller har ändrats:
//   node server/verktyg/varld.mjs amazonas              allt, och sedan testerna
//   node server/verktyg/varld.mjs amazonas takt         bara den delen (flera går bra: rutter kuster kusttakt platser platsvagar bossar takt guldtakt prov)
// Kartan ändrad: kör allt (några minuter). Bara priser, arter eller båtar ändrade: takt. Bara bossarna: bossar. Utan namn: alla världar utom Norden, i ordning.
// Skriver src/varldar/<id>/ (servern) och kuststräckorna och bossplatserna i ../prototyp/varldar/<id>/kustdata.js (spelet). Nordens filer rörs aldrig.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { LISTA, platshallare } from './spelet.mjs';
const DELAR = ['rutter', 'kuster', 'kusttakt', 'platser', 'platsvagar', 'bossar', 'takt', 'guldtakt', 'prov'], SERVER = new URL('..', import.meta.url).pathname;
const ord = process.argv.slice(2), okand = ord.find(a => !DELAR.includes(a) && !LISTA.some(v => v.id === a)); if (okand || ord.includes('norden')) { console.error(`${okand || 'norden'}: skriv en av världarna ${LISTA.slice(1).map(v => v.id).join(', ')}, och om du vill delarna ${DELAR.join(', ')}. Nordens verktyg körs var för sig.`); process.exit(1); }
const delar = DELAR.filter(d => !ord.some(a => DELAR.includes(a)) || ord.includes(d)), varldar = LISTA.slice(1).map(v => v.id).filter(id => !ord.some(a => LISTA.some(v => v.id === a)) || ord.includes(id));
const kor = (fil, ...arg) => { const t = Date.now(); console.log(`\n== ${fil} ${arg.join(' ')}`); const r = spawnSync(process.execPath, [SERVER + fil, ...arg], { stdio: 'inherit', cwd: SERVER }); if (r.status) { console.error(`${fil} ${arg.join(' ')} gick inte bra.`); process.exit(1); } console.log(`(${Math.round((Date.now() - t) / 1000)} s)`); };
for (const id of varldar) {
  const kvar = ['arter', 'karta', 'kustdata', 'utrustning', 'batar', 'bossar'].filter(f => platshallare(f, id)); if (kvar.length) console.log(`\n${id}: ${kvar.join(', ')} är platshållare än. Kör om när de är klara.`);
  const till = ['--varld', id];
  // Ingen karta än: bottarna får åka på platshållarens (Nordens), och det finns inget guld, inga kustområden och inga bossar
  if (kvar.includes('karta')) {
    if (delar.includes('rutter')) kor('verktyg/rutter.mjs', ...till); if (delar.includes('takt')) kor('verktyg/takt.mjs', ...till);
    const N = await import('../src/varldar/norden.js'), js = x => JSON.stringify(x), { SAMTIDIGT, ...TIDER } = N.TIDER;
    for (const [fil, text] of Object.entries({ kustdata: `export const SORTER = ${js(N.SORTER)};\nexport const TIDER = ${js({ ...TIDER, SAMTIDIGT: {} })};\nexport const STRACKOR = {};`, platsdata: 'export const ZONER = [], OMRADE = [];', platsvagar: 'export const VAGAR = [];', bossdata: `export const BOSSAR = [], SAGOR = [], STALLEN = {}, AUTO = ${js(N.AUTO)}, SAGA = ${js(N.SAGA)};`, guldtakt: 'export const TAKT = [];' }))
      fs.writeFileSync(`${SERVER}src/varldar/${id}/${fil}.js`, `// PLATSHÅLLARE tills världens karta är klar. Kör då node verktyg/varld.mjs ${id}\n${text}\n`);
    continue;
  }
  for (const d of delar) {
    if (d === 'prov') { kor('kusttest.mjs', ...till); kor('platstest.mjs', '40', ...till); kor('bosstest.mjs', ...till); kor('botttest.mjs', '20', ...till); }
    else kor(`verktyg/${d}.mjs`, ...till, ...(d === 'kuster' || d === 'bossar' ? ['--server'] : []));
    // världarna efter den här har med sig det man hann med här
    if (d === 'takt') for (const v of LISTA.slice(LISTA.findIndex(v => v.id === id) + 1)) if (!varldar.includes(v.id) && fs.existsSync(`${SERVER}src/varldar/${v.id}/takt.js`)) kor('verktyg/takt.mjs', '--varld', v.id, '--fore');
  }
}
console.log('\nKlart. Kör också node botttest.mjs, node varldtest.mjs och node ../test/varldar.js innan något läggs ut.');
