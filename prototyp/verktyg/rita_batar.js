// Tar bilderna av båtarna i de andra världarna ur spelets egen 3D (fota() i batvy.js), så att kartan, butiken och 3D-vyn visar samma båt:
//   <id>.webp        båten rakt uppifrån (kartan, butiken och andra spelare), fören åt höger
//   <id>-ror.webp    samma utan paddel, till när gubben paddlar
//   <id>-skrov.webp  bara det som är nere i båten, till 3D-vyn när man fiskar (det som sticker upp byggs där av delar())
// Kör först  python3 batdesign/verktyg/rita_ytor.py <värld> [båt ...]  om något i bat/varldsbatar.py har ändrats, och sedan
//   node prototyp/verktyg/rita_batar.js <värld> [båt ...]     (behöver Playwright)
const fs = require('fs'), path = require('path');
(async () => {
  const [varld, ...bara] = process.argv.slice(2), { s, rot, stang } = await require('./spelsida.js')(varld), ut = path.join(rot, 'img', 'varldar', varld, 'bat'); s.on('pageerror', e => console.error(String(e.stack).slice(0, 600)));
  const ids = await s.evaluate(v => { if (VARLD.id !== v) throw new Error('Världen finns inte: ' + v); return UTRUSTNING.batar.map(b => b.id); }, varld);
  for (const id of ids.filter(i => !bara.length || bara.includes(i))) {
    const bilder = await s.evaluate(async id => { const c = await BATVY.fota(id, BATSTIL.STANDARD(), true, true), ut = {}; for (const k in c) ut[k] = c[k].toDataURL('image/webp', k === 'skrov' ? .84 : .9); return ut; }, id);
    const rad = []; for (const k in bilder) { const b = Buffer.from(bilder[k].split(',')[1], 'base64'), namn = id + (k === 'bild' ? '' : '-' + k) + '.webp'; fs.writeFileSync(path.join(ut, namn), b); rad.push(`${namn} ${Math.round(b.length / 1024)} kB`); }
    console.log(rad.join(', '));
  }
  await stang();
})().catch(e => { console.error(e); process.exit(1); });
