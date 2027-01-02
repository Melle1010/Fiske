// Kontrollerar spelets del av Android-appen (prototyp/appen.js): startbilden, skärmen som hålls tänd och telefonens bakåtknapp.
// Kör: node test/appen.js (behöver Playwright, tar ungefär en halv minut). Appen själv (android/) provas i en telefon eller emulator.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const mapp = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => {
  let d; try { d = fs.readFileSync(path.join(mapp, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'))); } catch (e) { s.writeHead(404); s.end(); return; }
  s.writeHead(200, { 'content-type': MIME[q.url.split('?')[0].split('.').pop()] || (q.url.split('?')[0].endsWith('/') ? 'text/html' : 'application/octet-stream') }); s.end(d);
});
(async () => {
  await new Promise(r => server.listen(0, r)); const bas = `http://localhost:${server.address().port}/`, wb = await chromium.launch({ args: ['--no-proxy-server'] }), fel = [];
  const oppna = async (app, minne = {}) => {
    const s = await (await wb.newContext({ viewport: { width: 360, height: 640 } })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(([app, minne]) => { for (const k in minne) localStorage.setItem(k, minne[k] === 'NU' ? Date.now() : minne[k]);
      window.__app = { klar: 0, vaken: [] }; window.__helskarm = 0; Element.prototype.requestFullscreen = async () => { window.__helskarm++; };
      if (app) window.FiskeApp = { klar() { window.__app.klar++; window.__app.kartan = !!window.__bat.klar; }, vaken(pa) { window.__app.vaken.push(pa); } };
      window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 60);
    }, [app, minne]);
    await s.goto(bas); await s.waitForFunction(() => window.__bat && window.__bat.klar && window.POV3D && window.Fiske, null, { timeout: 40000 }); return s;
  };

  // i en vanlig webbläsare gör filen ingenting
  const w = await oppna(false); assert.strictEqual(await w.evaluate(() => typeof window.FISKE_BAK), 'undefined'); await w.close();

  const s = await oppna(true), bak = () => s.evaluate(() => window.FISKE_BAK()), flik = () => s.evaluate(() => document.querySelector('#flikar .vald').dataset.v), antal = () => s.evaluate(() => document.querySelectorAll('#lager > *').length);
  await s.waitForFunction(() => window.__app.klar === 1); assert(await s.evaluate(() => window.__app.kartan), 'startbilden togs bort innan kartan var klar');
  await s.mouse.click(180, 200); assert.strictEqual(await s.evaluate(() => window.__helskarm), 0, 'appen är redan i helskärm');

  // skärmen: tänd tills det sista låset är släppt, och aldrig kvar när man har bytt app
  assert.deepStrictEqual(await s.evaluate(async () => { const v = window.__app.vaken, a = await navigator.wakeLock.request('screen'), b = await navigator.wakeLock.request('screen'); await a.release(); await a.release(); const mitt = [...v]; await b.release(); return [mitt, v]; }), [[true], [true, false]]);
  assert.deepStrictEqual(await s.evaluate(async () => { window.__app.vaken.length = 0; await navigator.wakeLock.request('screen'); Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); return window.__app.vaken; }), [true, false]);

  // bakåt: kortet, sedan fliken, sedan läggs appen undan
  await s.evaluate(() => { document.querySelectorAll('#lager > *').forEach(x => x.remove()); });
  await s.waitForFunction(() => window.__bat.fiske.fas === 'sitter');
  assert.strictEqual(await bak(), false, 'i båten läggs appen undan');
  await s.click('#flikar [data-v=index]'); await s.click('#idxGrid [data-art]'); assert.strictEqual(await antal(), 1);
  assert.strictEqual(await bak(), true); assert.strictEqual(await antal(), 0, 'kortet stängs'); assert.strictEqual(await flik(), 'index');
  assert.strictEqual(await bak(), true); assert.strictEqual(await flik(), 'bat'); assert.strictEqual(await bak(), false);

  // båtens utseende stängs
  await s.evaluate(() => { window.BATSTIL.oppna ? window.BATSTIL.oppna() : 0; }); if (await s.evaluate(() => window.BATSTIL.oppen)) { await s.waitForSelector('.bd.redo', { timeout: 30000 }); assert.strictEqual(await bak(), true); await s.waitForFunction(() => !window.BATSTIL.oppen); } else console.log('(båtens utseende provades inte)');

  // mitt i ett kast: sluta fiska. Fångstkortet: ingenting händer, och fisken är kvar att välja om
  await s.evaluate(() => window.__bat.kasta()); await s.waitForSelector('.pov-sluta.syns', { timeout: 30000 }); assert.strictEqual(await bak(), true); await s.waitForFunction(() => window.__bat.fiske.fas === 'sitter');
  await s.evaluate(() => { const f = window.Fiske.rollCatch ? window.Fiske.rollCatch() : 0; window.Fiske.visaFangst(f); }); await s.waitForSelector('.fangst'); assert.strictEqual(await bak(), true); assert(await s.$('.fangst'), 'fångstkortet är kvar');

  // filmgrafiken (film.js): att svepa bort appen är ingen krasch, men att sidan börjar om direkt är det. Det som räknades fel förut glöms en gång
  const film = async minne => { const s = await oppna(true, minne), l = await s.evaluate(() => [window.Film.tung, window.Film.latt, localStorage.getItem('fiske-film-app')]); await s.close(); return l; }, nu = Date.now();
  assert.deepStrictEqual(await Promise.all([film({ 'fiske-film': 'krasch ' + nu, 'fiske-film-latt': '1' }), film({ 'fiske-film-app': '1', 'fiske-film-igang': String(nu - 30000) }), film({ 'fiske-film-app': '1', 'fiske-film-igang': 'NU' })]), [[false, false, '1'], [false, false, '1'], [false, true, '1']]);

  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Appens del av spelet fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
