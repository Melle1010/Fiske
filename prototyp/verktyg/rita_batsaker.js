// Ritar bilderna av flaggorna, troféerna och prylarna (img/batstil/saker/<id>.webp) med samma 3D-saker som på båten (batsaker.js), och
// matt.json: hur stor varje bild är i meter [bredd, höjd, mitten över foten]. De används på knapparna i vyn Ändra utseende (batvy.js) och på andra
// spelares båtar i 3D-vyn (pov3d.js). Kör om när något läggs till eller ändras: node prototyp/verktyg/rita_batsaker.js [bara de här id:na]   (behöver Playwright)
const fs = require('fs'), path = require('path');
(async () => {
  const { s, rot, stang } = await require('./spelsida.js')(), ut = path.join(rot, 'img', 'batstil', 'saker'); fs.mkdirSync(ut, { recursive: true });
  await s.evaluate(() => BATVY._test.start('plast', 'karp'));
  const ids = await s.evaluate(() => [...BATSTIL.FLAGGOR.filter(f => f.id !== 'ingen').map(f => 'flagga-' + f.id), ...BATSTIL.TROFEER.map(t => t.id), ...BATSTIL.PRYLAR.map(p => p.id)]), bara = process.argv.slice(2), matt = bara.length ? JSON.parse(fs.readFileSync(path.join(ut, 'matt.json'), 'utf8')) : {};
  for (const id of bara) if (!ids.includes(id)) throw new Error('finns inte: ' + id);
  for (const id of bara.length ? bara : ids) {
    const [url, ...m] = await s.evaluate(async id => { const f = await BATVY._test.sakfoto(id); return [f.bild.toDataURL('image/webp', .9), f.b, f.h, f.y]; }, id);
    matt[id] = m.map(x => Math.round(x * 1000) / 1000); fs.writeFileSync(path.join(ut, id + '.webp'), Buffer.from(url.split(',')[1], 'base64')); console.log(id, (url.length * .75 / 1024).toFixed(1) + ' kB', matt[id].join(' '));
  }
  fs.writeFileSync(path.join(ut, 'matt.json'), JSON.stringify(matt) + '\n');
  await stang();
})().catch(e => { console.error(e); process.exit(1); });
