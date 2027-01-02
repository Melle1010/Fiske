// Kontrollerar båtens turbo (prototyp/turbo.js): 50 % fortare efter 10 sekunder utan stopp, med alla båtar, att den överlever ett nytt mål men inte ett
// stopp, att båten aldrig hamnar på land, att skummet syns och försvinner, även när telefonen har tömt grafikminnet. Kör: node test/turbo.js (Playwright)
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => {
  const fil = q.url.split('?')[0].slice(1) || 'index.html'; if (fil === 'live.json') { s.writeHead(200, { 'content-type': MIME.json }); s.end('{"event":[]}'); return; }
  fs.readFile(path.join(rot, fil), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
});
(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND, MAP *.workers.dev ~NOTFOUND', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const s = await (await wb.newContext({ viewport: { width: 390, height: 700 }, serviceWorkers: 'block' })).newPage(); await require('./utan-slump.js')(s);
  s.on('pageerror', e => fel.push(e.stack)); s.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) fel.push(m.text()); });
  // spelets klocka går bara när testet säger till, och det ritas bara när testet vill titta
  await s.addInitScript(() => {
    const nu = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window); let k = 0, ko = [], fri = true, tyst = false;
    performance.now = () => fri ? nu() : k; window.requestAnimationFrame = f => fri ? raf(f) : ko.push(f);
    for (const K of [WebGLRenderingContext, CanvasRenderingContext2D]) for (const n of ['drawArrays', 'drawElements', 'drawImage', 'fill', 'stroke', 'clear']) { const g = K.prototype[n]; if (g) K.prototype[n] = function (...a) { if (!tyst || !/^bat/.test(this.canvas.id)) return g.apply(this, a); }; }
    window.__stanna = () => { k = nu(); fri = false; };
    window.__kor = (sek, titta) => { tyst = true; for (let i = 0; i < Math.round(sek * 60); i++) { k += 1000 / 60; const q = ko; ko = []; for (const f of q) f(k); if (titta) titta(); } tyst = false; };
    window.__bild = () => { const g = document.getElementById('batGL'), c = document.createElement('canvas'), X = c.getContext('2d'); c.width = g.width; c.height = g.height; __bat.ritaNu(k += .001); X.drawImage(g, 0, 0); return X.getImageData(0, 0, c.width, c.height).data; };
  });
  const redo = () => s.waitForFunction(() => window.__bat && __bat.redo && __bat.klar && window.KartNatur && KartNatur.klar && UPPLASNING.sparrar.length, null, { timeout: 60000 });
  await s.goto(`http://localhost:${server.address().port}/`); await redo();
  // ett spel där alla sjöar är öppna och båten ligger ute till havs
  await s.evaluate(() => { const S = SPEL.S; S.omraden = {}; for (const o of UPPLASNING.lista) S.omraden[o.id] = 1; S.batPlats = { x: 30000, y: 1300, h: 1.5 }; __bat.bat.x = 30000; __bat.bat.y = 1300; SPEL.spara(); });
  await s.reload(); await redo(); await s.evaluate(() => { DYGN.prova = 13; __stanna(); __kor(1); });
  const hem = async () => assert(await s.evaluate(() => { const b = __bat; b.akTill(b.bat.x, b.bat.y); __kor(3); const gick = b.flytta(30000, 1300); __kor(6); return gick && !TURBO.syns && Math.abs(b.bat.y - 1300) < 200; }), 'båten ligger still ute till havs igen');

  // alla båtar: vanlig fart fram till 10 sekunder, sedan 50 % mer, och hela tiden på vatten
  for (const id of await s.evaluate(() => UTRUSTNING.batar.map(b => b.id))) {
    await hem();
    const r = await s.evaluate(id => {
      const b = __bat, S = SPEL.S; if (!S.utr.ager.includes(id)) S.utr.ager.push(id); utrustning.meddela(); b.akTill(30600, 20500); let minst = 1e9, mest = 0; const koll = () => { minst = Math.min(minst, b.fritt(b.bat.x, b.bat.y)); mest = Math.max(mest, b.bat.v); };
      __kor(9.9, koll); const fore = { mest, mer: TURBO.mer, syns: TURBO.syns }; mest = 0; __kor(6, koll); return { fart: 190 * b.batNu().fart, id: b.batNu().id, fore, mest, minst, pa: TURBO.pa, tid: TURBO.tid };
    }, id);
    assert.strictEqual(r.id, id); assert(!r.fore.syns && r.fore.mer === 1 && r.fore.mest <= r.fart + .01, 'ingen turbo före 10 sekunder: ' + JSON.stringify(r));
    assert(r.pa && r.mest > r.fart * 1.47 && r.mest <= r.fart * 1.5 + .01, '50 % fortare: ' + JSON.stringify(r)); assert(r.minst > 50, 'båten är på vatten: ' + JSON.stringify(r));
  }
  { // hur fort kartan går skrivs i loggen, efter tre sekunder på sjön, tolv till och en minut till, aldrig oftare. Hur de första 45 sekunderna gick skrivs en gång
    const f = await s.evaluate(() => Dagbok.ko.filter(r => r[1] === 'grafik' && r[2][1] === 'karta').map(r => r[2])); assert.strictEqual(f.length, 3, JSON.stringify(f));
    const b = await s.evaluate(() => Dagbok.ko.filter(r => r[1] === 'grafik' && r[2][1] === 'start').map(r => r[2])); assert.strictEqual(b.length, 1, JSON.stringify(b)); assert.deepStrictEqual([b[0][2].length, b[0][3].length, b[0][4].length, b[0][5]], [45, 45, 45, ''], JSON.stringify(b)); assert(b[0][2].filter(n => n >= 59 && n <= 61).length > 35 && /x1, Chrome \d+/.test(b[0][7]), JSON.stringify(b)); for (const r of f) { assert.deepStrictEqual(r.slice(0, 7), [1, 'karta', 60, 16.7, 16.7, 0, 0], JSON.stringify(r)); assert(r[8] >= 0 && r[8] < 999, 'grafikkortets tid'); }
  }
  { // ett nytt mål i farten: turbon är kvar. Framme: den tar slut, allt på vattnet försvinner och kameran är tillbaka
    const r = await s.evaluate(() => { const b = __bat; b.akTill(b.bat.x, b.bat.y - 9000); const nytt = TURBO.pa; __kor(4); const efter = TURBO.pa; b.akTill(b.bat.x, b.bat.y - 2500); let n = 0; while (b.mal && n++ < 40) __kor(.5); __kor(.5); const stopp = [TURBO.pa, TURBO.mer, TURBO.tid, b.bat.v]; __kor(8); return { nytt, efter, stopp, syns: TURBO.syns, vy: TURBO.vy, fas: b.fiske.fas, mal: b.mal }; });
    assert(r.nytt && r.efter, 'ett nytt mål stoppar inte turbon: ' + JSON.stringify(r)); assert.deepStrictEqual(r.stopp.slice(0, 3), [false, 1, 0], JSON.stringify(r)); assert(!r.syns && r.vy === 1 && r.fas === 'sitter' && !r.mal, JSON.stringify(r));
  }
  { // korta turer med stopp emellan räknas inte ihop, och båten kan vända tvärt utan att det räknas som ett stopp
    await hem(); const r = await s.evaluate(() => { const b = __bat; let pa = false; for (let i = 0; i < 5; i++) { b.akTill(b.bat.x, b.bat.y + (i % 2 ? -3000 : 3000)); let n = 0; while (b.mal && n++ < 100) { __kor(.1); pa = pa || TURBO.pa; } __kor(1); } return pa; }); assert.strictEqual(r, false, 'stannar man börjar det om');
    await hem(); const v = await s.evaluate(() => { const b = __bat; b.akTill(30600, 20500); __kor(8); const t = TURBO.tid; b.akTill(30000, 1300); __kor(5); return [t, TURBO.tid, TURBO.pa]; }); assert(v[1] > v[0] + 4.9 && v[2], 'en vändning är inget stopp: ' + v);
  }
  { // trycker man på Kasta med turbo stannar båten och gubben kastar som vanligt
    await hem(); const r = await s.evaluate(() => { const b = __bat; b.akTill(30600, 20500); __kor(12); const pa = TURBO.pa, y = b.bat.y; document.getElementById('batKasta').click(); __kor(2.5); return { pa, efter: TURBO.pa, fas: b.fiske.fas, v: b.bat.v, langt: b.bat.y - y }; });
    assert(r.pa && !r.efter && r.v < 8 && r.langt < 700 && ['siktar', 'kastar', 'vantar', 'napp'].includes(r.fas), JSON.stringify(r)); await s.evaluate(() => { __bat.slutaFiska(); __kor(9); });
  }
  { // skummet syns på vattnet bakom båten, också sedan telefonen har tömt grafikminnet, och en omladdning mitt i farten slår inte på turbon en gång till
    await hem(); const r = await s.evaluate(async () => {
      const b = __bat, vita = () => { const f = TURBO.ritaVatten, d = __bild(); TURBO.ritaVatten = () => {}; const u = __bild(); TURBO.ritaVatten = f; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] - u[i] > 60) n++; return n; }, ut = {};      // samma bild med och utan skummet
      b.akTill(30600, 20500); __kor(9.8); ut.utan = vita(); __kor(2.4); vita(); await new Promise(r => setTimeout(r, 400)); ut.med = vita();
      const e = document.getElementById('batGL').getContext('webgl').getExtension('WEBGL_lose_context'); e.loseContext(); await new Promise(r => setTimeout(r, 200)); __kor(.1); e.restoreContext(); await new Promise(r => setTimeout(r, 1500)); vita(); await new Promise(r => setTimeout(r, 600)); __kor(.1); ut.ater = vita();
      TURBO.fortsatt(12); ut.fortsatt = TURBO.pa; TURBO.fortsatt(undefined); ut.gammal = [TURBO.pa, TURBO.tid]; return ut;
    });
    assert(r.utan === 0 && r.med > 300, 'skummet syns: ' + JSON.stringify(r)); assert(r.ater > 300, 'skummet kommer tillbaka: ' + JSON.stringify(r)); assert(r.fortsatt); assert.deepStrictEqual(r.gammal, [false, 0]);
  }
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Turbon fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
