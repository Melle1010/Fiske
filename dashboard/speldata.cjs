// Skriver namnen på allt som finns i spelet som JSON, för dashboarden. Körs av bygg.py och läser spelets egna filer.
// { varldar: { norden: { namn, arter, saga, spo, bete, bat, omr, boss, storlek, look, orig, kust, vader }, nordamerika: { ... } ... }, batstil, handlare, utrbonus, bottar }
// node speldata.cjs bilder: skriver i stället var bilderna ligger, i samma ordning som listorna: { fiskar: { norden: [fil …] (arter och sedan saga) … }, saker: { id: fil } }
// Varje värld (prototyp/varld.js) körs för sig, precis som i spelet, så namnen är alltid de som spelarna ser där.
const fs = require('fs'), path = require('path'), vm = require('vm');
const las = f => fs.readFileSync(path.join(__dirname, '../prototyp', f), 'utf8');
(async () => {
  const { starta, omraden, LISTA } = await import('../server/verktyg/spelet.mjs'), { BOTTAR } = await import('../server/src/botterna.js');
  const lista = (fil, namn) => { const m = new RegExp(`const ${namn} = (\\[[\\s\\S]*?\\n\\]);`).exec(las(fil)); if (!m) throw new Error('Hittar inte ' + namn); return vm.runInNewContext(m[1], { NASTAN_ALDRIG: 1 }); };
  const sak = x => [x.id, x.namn, x.pris];
  let batstil = null, handlare = null; const varldar = {}, bilder = { fiskar: {}, saker: {} };
  for (const { id, namn } of LISTA) {
    const { window, kor } = starta(id); kor('data.js', 'dygn.js', 'utrustning.js', 'boss.js', 'saga.js', 'kustdata.js', 'kuster.js');
    const V = window.VARLD.data, U = window.UTRUSTNING, tid = window.DYGN.ARTTID;
    // varianterna: samma id överallt, men några heter något annat i de andra världarna (app.js)
    const [storlek, look, orig] = [['storlek', 'STORLEK'], ['look', 'UTSEENDE'], ['orig', 'URSPRUNG']].map(([grupp, l]) => lista('app.js', l).map(x => [x.id, (((V.varianter || {})[grupp] || {})[x.id] || x).n]));
    const egenskap = Object.fromEntries([...storlek, ...look, ...orig]), ger = x => x.ger.length > 1 ? 'stora fiskar' : egenskap[x.ger[0]];
    varldar[id] = {
      namn, arter: window.ARTER.map(a => [a.id, a.namn, tid[a.id][0] + a.r]).sort((a, b) => a[1].localeCompare(b[1], 'sv')),      // sist: när på dygnet den är som vanligast (natt, skymning eller dag) och hur sällsynt den är
      saga: window.Saga.FISKAR.map(f => [f.id, f.namn]), spo: U.spon.map(sak), bete: U.beten.map(sak), bat: U.batar.map(sak), omr: omraden(id).map(o => [o.id, o.namn]), boss: Object.values(window.Boss.BOSSAR).map(b => [b.id, b.namn, b.art]), storlek, look, orig,
      kust: Object.entries(window.Kuster.SORTER).map(([id, x]) => [id, x.namn, ger(x)]),      // kustområdena: id, namn och vad som är vanligare där. Servern räknar ut resten (server/src/kuster.js)
      ...(V.vader && { vader: V.vader }),
    };
    const fil = new Map([...window.ARTER, ...window.Saga.FISKAR].map(f => [f.id, f.img])); bilder.fiskar[id] = [...varldar[id].arter, ...varldar[id].saga].map(f => fil.get(f[0]));
    if (id === 'norden') for (const [haj, bild] of [['vit', 'vithaj'], ['mork', 'morkhaj'], ['guld', 'guldhaj']]) bilder.saker['haj-' + haj] = `img/${bild}.webp`;
    for (const b of U.batar) bilder.saker[b.id] = b.bild; for (const [l, mapp] of [[U.spon, 'spon'], [U.beten, 'beten']]) for (const x of l) bilder.saker[x.id] = window.VARLD.bild(`${mapp}/${x.id}.webp`);
    // det som är samma i alla världar: båtens utseende [id, namn, låst från början, världen den hör till] och vilka nivåer fiskhandlaren har [namn, poängen som behövs]
    if (id === 'norden') { kor('batvarldar.js', 'batstil.js', 'bytesregler.js'); handlare = window.Bytesregler.NIVAER.map(x => [x.namn, x.fran]); batstil = Object.fromEntries(Object.entries(window.BATSTIL.LISTOR).map(([typ, l]) => [typ, l.map(x => [x.id, x.namn, ...(x.krav ? [1] : []), ...(x.varld ? [x.varld] : [])])])); }
  }
  if (process.argv[2] === 'bilder') return console.log(JSON.stringify(bilder));
  // bottarnas namn, till loggen: läget från servern har bara den valda världens bottar
  console.log(JSON.stringify({ varldar, batstil, handlare, utrbonus: +/const BONUS = ([\d.]+)/.exec(las('utrustningsbonus.js'))[1], bottar: Object.fromEntries(Object.values(BOTTAR).flat().map(b => [b.id, b.namn])) }));
})().catch(e => { console.error(e); process.exit(1); });
