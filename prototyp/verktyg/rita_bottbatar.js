// Ritar bilderna av bottarnas båtar i förväg (img/batstil/fardiga/), så att telefonerna slipper göra det (fardig() i batstil.js). Alla utseenden kommer från
// server/src/bottstil.js. Kör om när något ändras där eller när båtarna och sakerna ser annorlunda ut: node prototyp/verktyg/rita_bottbatar.js
const fs = require('fs'), path = require('path');
(async () => {
  const { allaStilar } = await import('../../server/src/bottstil.js'), alla = allaStilar(), sidor = await Promise.all([1, 2, 3].map(() => require('./spelsida.js')())), ut = path.join(__dirname, '..', 'img', 'batstil', 'fardiga'), lista = {}; let kb = 0;
  fs.rmSync(ut, { recursive: true, force: true }); fs.mkdirSync(ut, { recursive: true });
  for (const [, kod] of alla) if (await sidor[0].s.evaluate(kod => BATSTIL.kodAv(BATSTIL.tolka(kod)) !== kod, kod)) throw new Error('Fel i bottstil.js, spelet förstår inte: ' + kod);
  const kvar = [...alla];
  await Promise.all(sidor.map(async ({ s }) => { for (let b; b = kvar.shift();) {
    const [bat, kod] = b, [fil, bilder] = await s.evaluate(async ([bat, kod]) => {
      const c = await BATVY.fota(bat, BATSTIL.tolka(kod), false), ut = {}; for (const del in c) ut[del] = c[del].toDataURL('image/webp', .86);
      return [BATSTIL.filnamn(bat + '|' + kod), ut];
    }, [bat, kod]);
    if (lista[fil]) throw new Error('Två utseenden fick samma filnamn');
    lista[fil] = Object.keys(bilder); for (const del in bilder) { const b = Buffer.from(bilder[del].split(',')[1], 'base64'); kb += b.length / 1024; fs.writeFileSync(path.join(ut, `${fil}-${del}.webp`), b); }
    console.log(Object.keys(lista).length + '/' + alla.length, bat, kod);
  } }));
  fs.writeFileSync(path.join(ut, 'lista.json'), JSON.stringify(lista) + '\n'); console.log(Math.round(kb) + ' kB');
  for (const x of sidor) await x.stang();
})().catch(e => { console.error(e); process.exit(1); });
