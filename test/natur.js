// Kontrollerar naturen i 3D-vyn (prototyp/natur.js) och filmgrafiken (prototyp/film.js): att alla bilder finns, att filmgrafiken är avstängd från början,
// att bytet sker först när 3D-vyn är stängd, och att en telefon som inte orkar alltid kommer tillbaka till vanlig grafik av sig själv.
// Kör: node test/natur.js (Playwright, cirka en minut). Bilderna ritas inte, bara allt runt om, så provet säger inget om hur det ser ut.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp' };
const server = http.createServer((q, s) => {
  const fil = q.url.split('?')[0].slice(1) || 'index.html'; if (fil === 'live.json') { s.writeHead(200, { 'content-type': MIME.json }); s.end('{"event":[]}'); return; }
  fs.readFile(path.join(rot, fil), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
});

// ---------- bilderna ----------
global.window = {}; require(rot + '/naturatlas.js'); const A = window.NATURATLAS;
assert.deepStrictEqual(Object.keys(A).sort(), ['film', 'vanlig']); assert.deepStrictEqual(Object.keys(A.film).sort(), Object.keys(A.vanlig).sort(), 'samma växter i båda lägena');
for (const [lage, l] of Object.entries(A)) for (const [namn, v] of Object.entries(l)) assert(v.slice(0, 4).every(x => x >= 0 && x <= 1) && v[0] < v[2] && v[1] < v[3] && v[4] > 0 && v[5] > 0 && v[7].length === 16 && v[7].every(x => x >= 0 && x <= 255), `${lage} ${namn} ${v}`);
const storlek = n => fs.statSync(path.join(rot, 'img/natur', n + '.webp')).size, SORT = ['farg', 'tack', 'ljus1', 'ljus2', 'moln', 'molntack'];
const vanligt = [...SORT.map(n => 'vanlig-' + n), 'mark', 'vagor'].reduce((a, n) => a + storlek(n), 0); assert(vanligt < 1.7e6, `naturens bilder är ${vanligt} byte, alla hämtar dem`);
for (const n of [...SORT.map(n => 'film-' + n), ...['gras', 'skog', 'grus', 'berg'].map(n => 'film-mark-' + n)]) assert(storlek(n) > 1000, n);

// spelets klocka stegas härifrån, och grafikkortet slipper rita (utom att bygga sina program)
function klocka() {
  let ko = [], T = performance.now(); window.requestAnimationFrame = f => { ko.push(f); return ko.length; };
  window.__bild = (ms = 33) => { const k = ko; ko = []; T += ms; for (const f of k) f(T); };
  window.__kor = async (klar, max = 60) => { for (let i = 0; i < max * 30; i++) { if (klar && klar()) return; window.__bild(); if (i % 10 === 0) await new Promise(r => setTimeout(r)); } if (klar) throw new Error('hände aldrig: ' + klar + ' ' + JSON.stringify(window.POV3D.lage())); };
  const g = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (typ, a) { const c = g.call(this, typ, a); if (c && /webgl/.test(typ)) { for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'readPixels', 'blitFramebuffer']) if (c[n]) c[n] = () => {}; if (this.id === 'pov3d' && !window.__gl) { window.__gl = c; window.__ytor = 0; for (const [n, d] of [['createTexture', 1], ['deleteTexture', -1]]) { const o = c[n]; c[n] = function (t) { if (d > 0 || t) window.__ytor += d; return o.call(this, t); }; } } } return c; };
  window.__in = async () => { const b = window.__bat, f = b.fiske; b.kasta(); await window.__kor(() => f.fas === 'vantar' && window.POV3D.lage().lage === 'inne'); f.t = -1e6; };
  window.__ut = async () => { const b = window.__bat; b.slutaFiska(); b.avbrytVanta(); await window.__kor(() => b.fiske.fas === 'sitter' && window.POV3D.lage().lage === 'av'); };
  window.__redo = () => window.__kor(() => window.POV3D.lage().varm === 3 && window.POV3D.lage().natur, 120);
}
(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function oppna(minne = {}, saknas = null) {
    const s = await (await wb.newContext({ viewport: { width: 300, height: 560 }, serviceWorkers: 'block' })).newPage(); s.on('pageerror', e => fel.push(e.stack)); s.on('console', m => { if (/Shader Error|GL_INVALID|INVALID_/.test(m.text()) && !/does not belong to this context/.test(m.text())) fel.push(m.text().slice(0, 1500)); });
    if (saknas) await s.route(saknas, r => r.fulfill({ status: 404, body: '' }));
    await s.addInitScript(m => { if (!sessionStorage.getItem('en-gang')) { sessionStorage.setItem('en-gang', '1'); for (const k in m) localStorage.setItem(k, m[k]); } }, minne); await s.addInitScript(klocka);
    await start(s); return s;
  }
  async function start(s) {
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => { window.__bild(); return window.__bat && window.__bat.redo && window.POV3D && window.Boss && window.LIVE; }, null, { polling: 30, timeout: 60000 });
    await s.evaluate(async () => { Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); await __kor(() => !Boss.nu); });
  }
  const lage = s => s.evaluate(() => ({ film: POV3D.lage().film, pa: Film.pa, tung: Film.tung, sparat: localStorage.getItem('fiske-film'), lapp: localStorage.getItem('fiske-film-igang'), logg: Dagbok.ko.filter(r => r[1] === 'grafik').map(r => r[2]) }));

  await Promise.all([(async () => {   // vanlig grafik från början. Filmgrafiken slås på i Profil och börjar först när 3D-vyn är stängd
    const s = await oppna(); await s.evaluate(() => __redo()); assert.deepStrictEqual(await lage(s), { film: false, pa: false, tung: false, sparat: null, lapp: null, logg: [] });
    const ytor = () => s.evaluate(async () => { await __kor(null, 1); return __ytor; });
    await s.evaluate(() => __in()); assert(await s.evaluate(() => POV3D.lage().vaxter) > 1500, 'det växer runt sjön'); const fore = await ytor();
    await s.evaluate(async () => { Film.satt(true); await __kor(null, 8); }); assert.strictEqual((await lage(s)).film, false, 'inget byte mitt i fisket');
    await s.evaluate(async () => { await __ut(); await __kor(() => POV3D.lage().film && POV3D.lage().varm === 3, 120); await __in(); });
    assert.deepStrictEqual(await lage(s), { film: true, pa: true, tung: false, sparat: '1', lapp: '1', logg: [[1]] });
    // telefonen är lite för långsam: upplösningen sänks men läget är kvar. Fortfarande för långsam: tillbaka till vanlig grafik
    const bredd = () => s.evaluate(() => document.getElementById('pov3d').width), full = await bredd();
    await s.evaluate(() => { for (let i = 0; i < 1200; i++) { __bild(33); } }); assert.strictEqual((await lage(s)).pa, true); assert.strictEqual(await bredd(), full, '30 bilder i sekunden räcker');
    await s.evaluate(() => { for (let i = 0; i < 700 && Film.pa; i++) __bild(80); }); const l = await lage(s); assert.deepStrictEqual([l.film, l.pa, l.tung, l.logg], [true, false, true, [[1], [0, 'langsam']]]);
    await s.evaluate(async () => { await __ut(); await __kor(() => !POV3D.lage().film && POV3D.lage().varm === 3, 120); await __in(); }); assert.strictEqual((await lage(s)).film, false);
    await s.evaluate(() => __ut()); const efter = await ytor(); assert(efter <= fore, `grafikminnet töms när läget stängs av: ${fore} bilder före, ${efter} efter`);
  })(), (async () => {                // läget är kvar när man öppnar spelet igen, men inte om spelet kraschade
    const s = await oppna({ 'fiske-film': '1' }); await s.evaluate(async () => { await __redo(); await __kor(() => POV3D.lage().film, 120); await __in(); }); assert.strictEqual((await lage(s)).lapp, '1');
    await start(s); assert.deepStrictEqual([(await lage(s)).pa, (await lage(s)).lapp], [true, null]);
    // knappen i Profil
    await s.evaluate(() => document.querySelector('#flikar [data-v=index]').click()); await s.evaluate(() => document.querySelector('.profil-kort').click()); assert.strictEqual(await s.getAttribute('.profil .vaxel', 'aria-checked'), 'true');
    await s.evaluate(() => document.querySelector('.profil .vaxel').click()); assert.strictEqual(await s.getAttribute('.profil .vaxel', 'aria-checked'), 'false'); assert.strictEqual((await lage(s)).sparat, '0');
    const k = await oppna({ 'fiske-film': '1', 'fiske-film-igang': '1' }), l = await lage(k); assert.deepStrictEqual([l.pa, l.tung, l.lapp, l.logg], [false, true, null, [[0, 'krasch']]]);
  })(), (async () => {                // grafikkortet ger upp mitt i, och en telefon som nästan står still
    const s = await oppna({ 'fiske-film': '1' }); await s.evaluate(async () => { await __redo(); await __kor(() => POV3D.lage().film && POV3D.lage().varm === 3, 120); await __in(); for (let i = 0; i < 9; i++) __bild(900); });
    assert.deepStrictEqual((await lage(s)).logg, [[0, 'langsam']]); await s.evaluate(async () => { Film.satt(true); await __kor(null, 1); const x = __gl.getExtension('WEBGL_lose_context'); x.loseContext(); await __kor(null, 1); await new Promise(r => setTimeout(r, 50)); x.restoreContext(); await new Promise(r => setTimeout(r, 50)); });
    assert.strictEqual((await lage(s)).pa, false); await s.evaluate(async () => { await __ut(); await __kor(() => !POV3D.lage().film && POV3D.lage().natur && POV3D.lage().varm === 3, 120); await __in(); });
  })(), (async () => {                // bilder som inte går att hämta: filmgrafiken väntar, och utan naturens bilder går det ändå att fiska
    const [s, t] = await Promise.all([oppna({ 'fiske-film': '1' }, '**/img/natur/film-*'), oppna({}, '**/img/natur/*')]);
    await s.evaluate(async () => { await __redo(); await __in(); }); assert.strictEqual((await lage(s)).film, false); await t.evaluate(async () => { await __kor(null, 5); await __in(); await __ut(); });
  })()]);
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log(`Naturen och filmgrafiken: alla prov går igenom (${Math.round(vanligt / 1024)} kB bilder i vanligt läge)`);
})().catch(e => { console.error(e); process.exit(1); });
