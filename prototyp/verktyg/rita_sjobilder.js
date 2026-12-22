// Ritar bilderna av sjöarna (img/sjo/<sjö>.webp) som syns på fiskekortet och i Index, ur spelets egen karta.
// Kör om när kartan ritas om eller en sjö läggs till: node prototyp/verktyg/rita_sjobilder.js   (behöver Playwright)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..'), ut = path.join(rot, 'img', 'sjo'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png' };
// mitten och bredden av varje bild på kartan (bilden är 23:15)
const SJO = { hemsjon: [7100, 15700, 5200], skogstjarnen: [4200, 9400, 4200], storsjon: [14500, 12600, 9000], myrtjarnen: [15100, 18800, 4600], langsjon: [13200, 5200, 10500], fjallsjon: [5900, 3100, 5600], skargarden: [25800, 10800, 5200], havet: [29700, 9200, 4600] };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; }
  if (fil === 'bat.js') { if (!String(d).includes('const SYN = 4923;')) throw Error('SYN i bat.js har ändrats'); d = String(d).replace('const SYN = 4923;', 'const SYN = 27000;'); }   // hela världen i bild
  s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
(async () => {
  await new Promise(r => server.listen(0, r)); fs.mkdirSync(ut, { recursive: true });
  const wb = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await (await wb.newContext({ serviceWorkers: 'block', viewport: { width: 1600, height: 1100 }, deviceScaleFactor: 2 })).newPage();
  await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.__bat && window.__bat.redo);
  await s.addStyleTag({ content: 'body *{visibility:hidden!important}#batGL,#vy-bat canvas:not(#batCanvas){visibility:visible!important}' });
  await s.evaluate(() => { DYGN.prova = 13; const b = __bat; b.bat.x = b.kam.x = 16000; b.bat.y = b.kam.y = 11000; }); await s.waitForTimeout(9000);
  const [x0, y0, x1] = await s.evaluate(() => { const a = __bat.tillVarld(0, 0), b = __bat.tillVarld(1600, 0); return [a.x ?? a[0], a.y ?? a[1], b.x ?? b[0]]; }), k = 1600 / (x1 - x0);
  for (const [id, [x, y, b]] of Object.entries(SJO)) {
    const h = b * 15 / 23, png = (await s.screenshot({ clip: { x: (x - b / 2 - x0) * k, y: (y - h / 2 - y0) * k, width: b * k, height: h * k }, timeout: 90000 })).toString('base64');
    const url = await s.evaluate(async png => { const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode(); const c = document.createElement('canvas'); c.width = 460; c.height = 300; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, 460, 300); return c.toDataURL('image/webp', .82); }, png);
    fs.writeFileSync(path.join(ut, id + '.webp'), Buffer.from(url.split(',')[1], 'base64')); console.log(id, Math.round(url.length * .75 / 1024) + ' kB');
  }
  await wb.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
