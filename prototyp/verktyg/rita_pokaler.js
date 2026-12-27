// Ritar bilderna av pokalerna (img/pokal/<sjö>.webp) med samma 3D-pokal som i spelet (pokal3d.js och listan POKAL i samlingar.js).
// och världspokalen (img/pokal/varld.webp), en för alla världar. De andra världarnas ligger i img/varldar/<värld>/pokal/ (listan pokaler i världens bossar.js).
// På engelska står sjöns namn på engelska på skylten: SPRAK=en ritar dem till mappen en/ bredvid (sprak.js).
// Kör om när en sjö, dess färg eller dess fisk ändras: node prototyp/verktyg/rita_pokaler.js [värld] [sjö|varld ...]   (behöver Playwright)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..'), VARLD = process.argv[2] && fs.existsSync(path.join(rot, 'varldar', process.argv[2])) ? process.argv[2] : '', bara = process.argv.slice(VARLD ? 3 : 2);
const ut = path.join(rot, 'img', ...(VARLD ? ['varldar', VARLD] : []), 'pokal', ...(process.env.SPRAK === 'en' ? ['en'] : [])), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
(async () => {
  await new Promise(r => server.listen(0, r)); fs.mkdirSync(ut, { recursive: true });
  const wb = await chromium.launch(), s = await (await wb.newContext({ serviceWorkers: 'block' })).newPage();
  await s.routeWebSocket(/.*/, () => {}); await s.addInitScript(sprak => { localStorage['fiske-sprak'] = sprak; }, process.env.SPRAK || 'sv');
  if (process.env.TYPSNITT) {               // utan nät till Google Fonts, som i spelsida.js
    await s.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', body: [600, 700, 800, 900].map(v => `@font-face{font-family:Nunito;font-weight:${v};src:url(https://fonts.gstatic.com/${v}.woff2) format('woff2')}`).join('') }));
    await s.route(/fonts\.gstatic\.com/, r => r.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(process.env.TYPSNITT, `nunito-latin-${r.request().url().match(/(\d+)\.woff2/)[1]}-normal.woff2`)) }));
  }
  await s.goto(`http://localhost:${server.address().port}/${VARLD ? '?varld=' + VARLD : ''}`); await s.waitForFunction(() => window.Pokal3D && window.Samlingar);
  await s.click('#flikar [data-v=hinken]');      // kartan ritas inte där, så det går fortare
  if (!await s.evaluate(async () => { await document.fonts.load('900 40px Nunito'); return document.fonts.check('900 40px Nunito') && [...document.fonts].some(f => f.family.includes('Nunito') && f.status === 'loaded'); })) console.warn('Typsnittet Nunito gick inte att hämta: skyltarna får fel bokstäver');
  for (const id of (await s.evaluate(varld => [...Samlingar.SJOAR.map(o => o.id), ...(varld ? [] : ['varld'])], VARLD || process.env.SPRAK === 'en')).filter(id => !bara.length || bara.includes(id))) {
    const url = await s.evaluate(async id => {
      const o = Samlingar.SJOAR.find(o => o.id === id) || { namn: '', farg: '#1d5f96', fisk: Samlingar.SJOAR[0].fisk, jord: true }, c = document.createElement('canvas'); c.width = 360; c.height = 440;
      const p = await Pokal3D.visa(c, { namn: o.namn, farg: o.farg, bild: o.fisk.img, jord: o.jord }, 2); p.rita(0, 0);
      const l = document.createElement('canvas'); l.width = 360; l.height = 440; const x = l.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, 360, 440); p.stoppa(); return l.toDataURL('image/webp', .9);
    }, id);
    fs.writeFileSync(path.join(ut, id + '.webp'), Buffer.from(url.split(',')[1], 'base64')); console.log(id, Math.round(url.length * .75 / 1024) + ' kB');
  }
  await wb.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
