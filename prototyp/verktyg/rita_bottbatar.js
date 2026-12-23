// Ritar bilderna av bottarnas båtar i förväg, så att telefonerna slipper göra det (fardig() i batstil.js): img/batstil/fardiga/ för Norden och
// img/varldar/<id>/batstil/fardiga/ för de andra världarna. Alla utseenden kommer från server/src/bottstil.js. Kör om när något ändras där eller när båtarna och
// sakerna ser annorlunda ut:
//   node prototyp/verktyg/rita_bottbatar.js [värld]           ingen värld = Norden
//   node prototyp/verktyg/rita_bottbatar.js afrika 100        ritar högst 100 till och slutar, för att dela upp en lång körning. Kör samma igen tills det är klart
// SIDOR=3 ritar i tre webbläsare samtidigt. De nya bilderna byter ut de gamla först när alla är ritade.
const fs = require('fs'), path = require('path');
const [varld = 'norden', hogst = Infinity] = process.argv.slice(2), hemma = varld === 'norden';
// [bredd, kvalitet]. De andra världarna har fler båtar och bottar, så där är bilderna lite mindre, för att allt ska rymmas i cirka 6 MB per värld. På kartan är
// båten ändå mycket mindre än så. Genomskinligheten packas alltid utan förluster, så i de små bilderna avrundas den lite: det syns inte och tar en femtedel mindre plats
const PACKA = hemma ? { bild: [720, .86], ror: [720, .86], skrov: [720, .86] } : { bild: [560, .76], ror: [560, .76], skrov: [560, .72] };
(async () => {
  const { allaStilar } = await import('../../server/src/bottstil.js'), { VARLDAR } = await import('../../server/src/varldar.js'); if (!VARLDAR[varld]) throw new Error('Det finns ingen värld som heter ' + varld);
  const alla = allaStilar(VARLDAR[varld]), sidor = await Promise.all(Array.from({ length: +process.env.SIDOR || 1 }, () => require('./spelsida.js')(hemma ? '' : varld)));
  const ut = path.join(__dirname, '..', 'img', ...(hemma ? [] : ['varldar', varld]), 'batstil', 'fardiga'), nya = ut + '-nya', listfil = path.join(nya, 'lista.json'); fs.mkdirSync(nya, { recursive: true });
  const lista = fs.existsSync(listfil) ? JSON.parse(fs.readFileSync(listfil)) : {}, namn = await sidor[0].s.evaluate(alla => alla.map(([bat, kod]) => { if (BATSTIL.kodAv(BATSTIL.tolka(kod)) !== kod) throw new Error('Fel i bottstil.js, spelet förstår inte: ' + kod); return BATSTIL.filnamn(bat + '|' + kod); }), alla);
  if (new Set(namn).size !== alla.length) throw new Error('Två utseenden är likadana eller fick samma filnamn');
  const kvar = alla.map((b, i) => [...b, namn[i]]).filter(b => !lista[b[3]]).slice(0, +hogst);
  await Promise.all(sidor.map(async ({ s }) => { for (let b; b = kvar.shift();) {
    const [bat, kod, , fil] = b, bilder = await s.evaluate(async ([bat, kod, PACKA]) => {
      const c = await BATVY.fota(bat, BATSTIL.tolka(kod), false), ut = {};
      for (const del in c) {
        const [bredd, q] = PACKA[del]; let d = c[del];
        if (d.width > bredd) {
          const l = d; d = document.createElement('canvas'); d.width = bredd; d.height = Math.round(l.height * bredd / l.width); const k = d.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(l, 0, 0, d.width, d.height);
          const im = k.getImageData(0, 0, d.width, d.height), D = im.data; for (let i = 3; i < D.length; i += 4) { const n = D[i] < 40 ? 4 : 8; D[i] = D[i] > 250 ? 255 : Math.round(D[i] / n) * n; } k.putImageData(im, 0, 0);
        }
        ut[del] = d.toDataURL('image/webp', q);
      }
      return ut;
    }, [bat, kod, PACKA]);
    for (const del in bilder) fs.writeFileSync(path.join(nya, `${fil}-${del}.webp`), Buffer.from(bilder[del].split(',')[1], 'base64'));
    lista[fil] = Object.keys(bilder); fs.writeFileSync(listfil, JSON.stringify(lista) + '\n');
  } }));
  for (const x of sidor) await x.stang();
  console.log(varld, Object.keys(lista).length + '/' + alla.length, Math.round(fs.readdirSync(nya).reduce((a, f) => a + fs.statSync(path.join(nya, f)).size, 0) / 1024) + ' kB');
  if (Object.keys(lista).length === alla.length) { fs.rmSync(ut, { recursive: true, force: true }); fs.renameSync(nya, ut); console.log('klart: ' + ut); }
})().catch(e => { console.error(e); process.exit(1); });
