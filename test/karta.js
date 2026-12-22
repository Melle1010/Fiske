// Kontrollerar kartan uppifrån (prototyp/kartnatur.js, land.js och bat.js): att alla bilder finns och inte är för stora, att träden står på samma ställen
// som i 3D-vyn, att kartan ritas utan fel på dagen och natten, att spelet fungerar utan bilderna, och att allt kommer tillbaka när telefonen har tömt
// grafikminnet. Kör: node test/karta.js (Playwright, cirka 20 sekunder)
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp' };
const server = http.createServer((q, s) => {
  const fil = q.url.split('?')[0].slice(1) || 'index.html'; if (fil === 'live.json') { s.writeHead(200, { 'content-type': MIME.json }); s.end('{"event":[]}'); return; }
  fs.readFile(path.join(rot, fil), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
});

// ---------- bilderna och var träden står ----------
global.window = {}; require(rot + '/kartatlas.js'); require(rot + '/vaxter.js'); const A = window.KARTATLAS, V = window.Vaxter;
const FILER = ['farg', 'ljus1', 'ljus2', 'tack', 'mark', 'form'], vikt = FILER.reduce((a, n) => a + fs.statSync(path.join(rot, 'img/natur', 'karta-' + n + '.webp')).size, 0);
assert(vikt < 1e6, `kartans bilder är ${vikt} byte, alla hämtar dem`);
for (const [namn, v] of Object.entries(A)) assert(v.length === 8 && v[0] >= 0 && v[1] >= 0 && v[0] + v[2] <= 1 && v[1] + v[2] <= 1 && v[3] > 0 && v[4] > 0, namn);
let antal = 0; for (let y = 0; y < 60; y++) for (let x = 0; x < 60; x++) { const T = V.trad(x, y, () => -30, () => [.8, 0, 0]); if (T) { antal++; assert(A[T.sort], T.sort + ' saknar bild uppifrån'); assert.deepStrictEqual(V.trad(x, y, () => -30, () => [.8, 0, 0]), T); } }
assert(antal > 800, 'skogen är tät: ' + antal);

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND, MAP *.workers.dev ~NOTFOUND', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function oppna(utan) {
    const s = await (await wb.newContext({ viewport: { width: 300, height: 560 }, serviceWorkers: 'block' })).newPage(); s.on('pageerror', e => fel.push(e.stack)); s.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load|navigator.vibrate/.test(m.text()) || /GL_INVALID|INVALID_/.test(m.text())) fel.push(m.text()); });
    if (utan) await s.route('**/img/natur/karta-*', r => r.fulfill({ status: 404, body: '' }));
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(u => window.__bat && __bat.redo && window.KartNatur && (u || KartNatur.klar), utan, { timeout: 60000 });
    // rita på begäran, och läs hur stor del av kartan som är grön (skog och gräs), blå (vatten) och hur ljus den är
    await s.evaluate(() => { window.requestAnimationFrame = () => 0; let n = 5e6; window.__rita = (x, y, tid) => {
      DYGN.prova = tid; const b = __bat, g = document.getElementById('batGL'), k = document.createElement('canvas'); b.bat.x = b.kam.x = x; b.bat.y = b.kam.y = y; b.bat.v = 0; b.ritaNu(++n); b.ritaNu(++n);
      k.width = g.width; k.height = g.height; const c = k.getContext('2d'); c.drawImage(g, 0, 0); const d = c.getImageData(0, 0, k.width, k.height).data; let gron = 0, bla = 0, ljus = 0;
      for (let i = 0; i < d.length; i += 4) { ljus += d[i] + d[i + 1] + d[i + 2]; if (d[i + 1] > d[i + 2] + 8) gron++; else if (d[i + 2] > d[i] + 8) bla++; }
      return { gron: gron * 4 / d.length, bla: bla * 4 / d.length, ljus: ljus * 4 / 3 / d.length, trianglar: KartNatur.antal }; }; });
    return s;
  }
  await Promise.all([(async () => {
    const s = await oppna(false), hem = await s.evaluate(() => __rita(7000, 15600, 13)), natt = await s.evaluate(() => __rita(7000, 15600, 1));
    assert(hem.gron > .3 && hem.bla > .3 && hem.trianglar > 3000, JSON.stringify(hem)); assert(natt.ljus < hem.ljus * .9 && natt.ljus > 35, `mörkare på natten, men går att se: ${natt.ljus} mot ${hem.ljus}`);
    for (const [x, y] of [[4300, 9300], [15000, 18900], [5600, 3000], [25500, 9000], [30900, 11000]]) assert((await s.evaluate(p => __rita(...p, 13), [x, y])).ljus > 45, x + ',' + y);
    // telefonen tömmer grafikminnet (man har varit i en annan app): kartan ser likadan ut efteråt
    await s.evaluate(async () => { const e = document.getElementById('batGL').getContext('webgl').getExtension('WEBGL_lose_context'); e.loseContext(); await new Promise(r => setTimeout(r, 200)); __bat.ritaNu(1); e.restoreContext(); await new Promise(r => setTimeout(r, 400)); });
    const ater = await s.evaluate(() => __rita(7000, 15600, 13)); assert(Math.abs(ater.ljus - hem.ljus) < 2 && Math.abs(ater.gron - hem.gron) < .02, 'efter tömt grafikminne: ' + JSON.stringify([hem, ater]));
  })(), (async () => {
    const s = await oppna(true), hem = await s.evaluate(() => __rita(7000, 15600, 13)); assert(hem.bla > .25 && hem.ljus > 40, 'utan bilder syns vatten och land ändå: ' + JSON.stringify(hem));
  })()]);
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Kartan fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
