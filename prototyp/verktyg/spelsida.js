// Öppnar spelet i en webbläsare utan server och utan nät, för verktygen som ritar bilder med spelets egen 3D (rita_batsaker.js och rita_bottbatar.js).
// -> { s (sidan), rot (mappen prototyp), stang() }   varld = id på en annan värld än Norden, matt = sidans storlek. Behöver Playwright. Utan nät till Google Fonts: TYPSNITT=mappen med nunito-latin-<vikt>-normal.woff2
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png' };
module.exports = async (varld, matt = { width: 1280, height: 720 }) => {
  const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
  await new Promise(r => server.listen(0, r));
  const wb = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await (await wb.newContext({ serviceWorkers: 'block', viewport: matt })).newPage();
  await s.routeWebSocket(/.*/, () => {});
  if (process.env.TYPSNITT) {               // utan nät till Google Fonts: en mapp med nunito-latin-<vikt>-normal.woff2
    await s.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', body: [600, 700, 800, 900].map(v => `@font-face{font-family:Nunito;font-weight:${v};src:url(https://fonts.gstatic.com/${v}.woff2) format('woff2')}`).join('') }));
    await s.route(/fonts\.gstatic\.com/, r => r.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(process.env.TYPSNITT, `nunito-latin-${r.request().url().match(/(\d+)\.woff2/)[1]}-normal.woff2`)) }));
  }
  await s.goto(`http://localhost:${server.address().port}/${varld ? '?varld=' + varld : ''}`); await s.waitForFunction(() => window.BATVY && window.Pokal3D && window.Samlingar);
  await s.click('#flikar [data-v=hinken]');      // kartan ritas inte där, så det går fortare
  if (!await s.evaluate(async () => { await document.fonts.load('900 40px Nunito').catch(() => {}); return [...document.fonts].some(f => f.family.includes('Nunito') && f.status === 'loaded'); })) console.warn('Typsnittet Nunito gick inte att hämta: skyltarna får fel bokstäver');
  return { s, rot, stang: async () => { await wb.close(); server.close(); } };
};
