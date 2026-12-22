// Ritar bilderna av flaggorna, troféerna och prylarna (img/batstil/saker/<id>.webp) med samma 3D-saker som på båten (batsaker.js), och
// matt.json: hur stor varje bild är i meter [bredd, höjd, mitten över foten]. De används på knapparna i vyn Ändra utseende (batvy.js) och på andra
// spelares båtar i 3D-vyn (pov3d.js). Kör om när något läggs till eller ändras: node prototyp/verktyg/rita_batsaker.js   (behöver Playwright)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..'), ut = path.join(rot, 'img', 'batstil', 'saker'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
(async () => {
  await new Promise(r => server.listen(0, r)); fs.mkdirSync(ut, { recursive: true });
  const wb = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await (await wb.newContext({ serviceWorkers: 'block' })).newPage();
  await s.routeWebSocket(/.*/, () => {});
  if (process.env.TYPSNITT) {               // utan nät till Google Fonts: en mapp med nunito-latin-<vikt>-normal.woff2
    await s.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', body: [600, 700, 800, 900].map(v => `@font-face{font-family:Nunito;font-weight:${v};src:url(https://fonts.gstatic.com/${v}.woff2) format('woff2')}`).join('') }));
    await s.route(/fonts\.gstatic\.com/, r => r.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(process.env.TYPSNITT, `nunito-latin-${r.request().url().match(/(\d+)\.woff2/)[1]}-normal.woff2`)) }));
  }
  await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.BATVY && window.Pokal3D && window.Samlingar);
  await s.click('#flikar [data-v=hinken]');      // kartan ritas inte där, så det går fortare
  if (!await s.evaluate(async () => { await document.fonts.load('900 40px Nunito').catch(() => {}); return [...document.fonts].some(f => f.family.includes('Nunito') && f.status === 'loaded'); })) console.warn('Typsnittet Nunito gick inte att hämta: skyltarna får fel bokstäver');
  await s.evaluate(() => BATVY._test.start('plast', 'karp'));
  const ids = await s.evaluate(() => [...BATSTIL.FLAGGOR.filter(f => f.id !== 'ingen').map(f => 'flagga-' + f.id), ...BATSTIL.TROFEER.map(t => t.id), ...BATSTIL.PRYLAR.map(p => p.id)]), matt = {};
  for (const id of ids) {
    const [url, ...m] = await s.evaluate(async id => { const f = await BATVY._test.sakfoto(id); return [f.bild.toDataURL('image/webp', .9), f.b, f.h, f.y]; }, id);
    matt[id] = m.map(x => Math.round(x * 1000) / 1000); fs.writeFileSync(path.join(ut, id + '.webp'), Buffer.from(url.split(',')[1], 'base64')); console.log(id, (url.length * .75 / 1024).toFixed(1) + ' kB', matt[id].join(' '));
  }
  fs.writeFileSync(path.join(ut, 'matt.json'), JSON.stringify(matt) + '\n');
  await wb.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
