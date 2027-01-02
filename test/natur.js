// Kontrollerar naturen i 3D-vyn (prototyp/natur.js) och filmgrafiken (prototyp/film.js): att alla bilder finns, att alla telefoner har filmgrafik med
// så mycket skärpa som de orkar, att bytet sker när 3D-vyn är stängd, och att ett spel som kraschar går att öppna igen. Speglingen i vattnet: test/spegling.js.
// Sist provas en annan värld, som har egna växter: där hämtas bara den världens bilder. Vad som finns i dem: test/karta.js.
// Kör: node test/natur.js (Playwright, cirka en minut). Bilderna ritas inte, bara allt runt om, så provet säger inget om hur det ser ut.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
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
  window.__kor = async (klar, max = 60) => { for (let i = 0; i < max * 30; i++) { if (klar && klar()) return; window.__bild(); if (i % 10 === 0) await new Promise(r => setTimeout(r, window.POV3D && window.POV3D.lage && window.POV3D.lage().varm === 1 ? 50 : 4)); } if (klar) throw new Error('hände aldrig: ' + klar + ' ' + JSON.stringify(window.POV3D.lage())); };
  // provet: __gpu = så många millisekunder som telefonens grafikkort behöver för en bild vid full skärpa
  let tid = 0, klar = 0; const P = WebGL2RenderingContext.prototype, namn = P.getParameter; if (window.__gpu) P.getParameter = function (k) { return k === 37446 || k === this.RENDERER ? 'Adreno (TM) 740' : namn.call(this, k); };
  P.fenceSync = () => { if (window.POV3D.lage().varm !== 1) window.__prov = (window.__prov || 0) + 1; klar = tid + (window.__gpu || 5) * (document.getElementById('pov3d').width / document.getElementById('pov3d').clientWidth / Math.min(2.5, devicePixelRatio)) ** 2; if (window.__prov) window.__skarpast = Math.max(window.__skarpast || 0, document.getElementById('pov3d').width / document.getElementById('pov3d').clientWidth); return {}; }; P.deleteSync = () => {};
  P.clientWaitSync = function () { tid += Math.max(1, (window.__gpu || 5) / 20); return tid < klar ? this.TIMEOUT_EXPIRED : this.CONDITION_SATISFIED; }; document.addEventListener('DOMContentLoaded', () => { Film.tid = () => tid; });
  const g = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (typ, a) { const c = g.call(this, typ, a); if (c && /webgl/.test(typ)) { for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'readPixels', 'blitFramebuffer']) if (c[n]) c[n] = () => {}; if (this.id === 'pov3d' && !window.__gl) { window.__gl = c; window.__ytor = 0; for (const [n, d] of [['createTexture', 1], ['deleteTexture', -1]]) { const o = c[n]; c[n] = function (t) { if (d > 0 || t) window.__ytor += d; return o.call(this, t); }; } } } return c; };
  window.__in = async () => { const b = window.__bat, f = b.fiske; b.kasta(); await window.__kor(() => f.fas === 'vantar' && window.POV3D.lage().lage === 'inne'); f.t = -1e6; };
  window.__ut = async () => { const b = window.__bat; b.slutaFiska(); b.avbrytVanta(); await window.__kor(() => b.fiske.fas === 'sitter' && window.POV3D.lage().lage === 'av'); };
  window.__redo = () => window.__kor(() => window.POV3D.lage().varm === 3 && window.POV3D.lage().natur, 120);
}
(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function oppna(minne = {}, saknas = null, gpu = 0, extra = {}, varld = '', hamtat = []) {
    const s = await (await wb.newContext({ viewport: { width: 300, height: 560 }, ...extra, serviceWorkers: 'block' })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack)); s.on('console', m => { if (/Shader Error|GL_INVALID|INVALID_/.test(m.text()) && !/does not belong to this context/.test(m.text())) fel.push(m.text().slice(0, 1500)); });
    if (saknas) await s.route(saknas, r => r.fulfill({ status: 404, body: '' }));
    await s.addInitScript(m => { if (!sessionStorage.getItem('en-gang')) { sessionStorage.setItem('en-gang', '1'); for (const k in m) localStorage.setItem(k, m[k]); } }, minne); await s.addInitScript(g => { window.__gpu = g; }, gpu); await s.addInitScript(klocka);
    s.on('request', r => hamtat.push(r.url())); await start(s, varld); return s;
  }
  async function start(s, varld) {
    await s.goto(`http://localhost:${server.address().port}/${varld ? '?varld=' + varld : ''}`); await s.waitForFunction(() => { window.__bild(); return window.__bat && window.__bat.redo && window.POV3D && window.Boss && window.LIVE; }, null, { polling: 30, timeout: 60000 });
    await s.evaluate(async () => { Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); await __kor(() => !Boss.nu); });
  }
  const lage = s => s.evaluate(() => ({ film: POV3D.lage().film, pa: Film.pa, tung: Film.tung, sparat: localStorage.getItem('fiske-film'), lapp: localStorage.getItem('fiske-film-igang'), steg: (localStorage.getItem('fiske-film-steg') || '').split(' ')[0], logg: Dagbok.ko.filter(r => r[1] === 'grafik' && r[2][1] !== 'start').map(r => r[2]) })), film = s => s.evaluate(() => __kor(() => POV3D.lage().film && POV3D.lage().varm === 3 && localStorage.getItem('fiske-film-steg'), 120));

  await Promise.all([(async () => {   // en dator utan grafikkort har vanlig grafik. Väljer man filmgrafiken börjar den först när 3D-vyn är stängd
    const s = await oppna({}, null, 0, { deviceScaleFactor: 2.5 }); await s.evaluate(() => __redo()); assert.deepStrictEqual(await lage(s), { film: false, pa: false, tung: false, sparat: null, lapp: null, steg: '', logg: [] });
    const ytor = () => s.evaluate(async () => { await __kor(null, 1); return __ytor; });
    await s.evaluate(() => __in()); assert(await s.evaluate(() => POV3D.lage().vaxter) > 1500, 'det växer runt sjön'); const fore = await ytor();
    await s.evaluate(async () => { Film.satt(true); await __kor(null, 8); }); assert.strictEqual((await lage(s)).film, false, 'inget byte mitt i fisket');
    await s.evaluate(() => __ut()); await film(s); await s.evaluate(() => __in());
    assert.deepStrictEqual(await lage(s), { film: true, pa: true, tung: false, sparat: '1', lapp: '1', steg: '0', logg: [[1, 'klarar', 0]] });
    // mitt i fisket: 60 bilder i sekunden är bra. En telefon som sparar batteri och visar 30 har kvar skärpan, för det hjälper inte att sänka den
    const bredd = () => s.evaluate(() => document.getElementById('pov3d').width), full = await bredd(), kor = (n, ms) => s.evaluate(([n, ms]) => { for (let i = 0; i < n && Film.pa; i++) __bild(ms); }, [n, ms]);
    await kor(400, 17); assert.strictEqual(await bredd(), full); await kor(85, 34); assert(await bredd() < full, 'skärpan sänks'); await kor(600, 34); assert.deepStrictEqual([await bredd(), (await lage(s)).pa, (await lage(s)).steg], [full, true, '0'], 'skärpan är tillbaka');
    // blir telefonen långsam på riktigt sänks skärpan fort, men det är alltid filmgrafik
    await kor(45, 60); assert.deepStrictEqual([(await lage(s)).steg, await bredd() < full], ['2', true]); await kor(300, 60); const l = await lage(s);
    assert.deepStrictEqual([l.film, l.pa, l.tung, l.steg, l.logg.length], [true, true, false, '4', 1]); assert(await bredd() < full * .5);
    await s.evaluate(async () => { await __ut(); await __kor(() => POV3D.lage().skarpa, 120); Film.satt(false); await __kor(() => !POV3D.lage().film && POV3D.lage().varm === 3, 120); await __in(); }); assert.strictEqual((await lage(s)).film, false);
    await s.evaluate(() => __ut()); const efter = await ytor(); assert(efter <= fore, `grafikminnet töms när läget stängs av: ${fore} bilder före, ${efter} efter`);
  })(), (async () => {                // läget är kvar när man öppnar spelet igen, men inte om spelet kraschade
    const s = await oppna({ 'fiske-film': '1' }); await s.evaluate(() => __redo()); await film(s); await s.evaluate(() => __in()); assert.strictEqual((await lage(s)).lapp, '1');
    await start(s); assert.deepStrictEqual([(await lage(s)).pa, (await lage(s)).tung, (await lage(s)).logg], [true, false, [[1, 'klarar', 0]]], 'att stänga spelet är ingen krasch');
    assert.strictEqual(await s.evaluate(async () => { await __redo(); await __kor(() => POV3D.lage().film && POV3D.lage().varm === 3, 120); await __kor(null, 2); return window.__prov || 0; }), 0, 'telefonen provas bara en gång');
    // det går inte att välja grafik i Profil
    await s.evaluate(() => document.querySelector('#flikar [data-v=index]').click()); await s.evaluate(() => document.querySelector('.profil-kort').click());
    assert.deepStrictEqual(await s.evaluate(() => [!!document.querySelector('.profil .idx-stat'), /grafik|vanlig/i.test(document.querySelector('.profil').textContent)]), [true, false]);
    // kraschar spelet blir det lättare bilder, och kraschar det ändå blir det vanlig grafik
    const k = await oppna({ 'fiske-film-igang': '1' }, null, 8); await k.evaluate(() => __redo()); await film(k); await k.evaluate(() => __kor(null, 25)); const l = await lage(k); assert.deepStrictEqual([l.film, l.pa, l.tung, l.steg, l.logg], [true, true, false, '2', [[1, 'latt', 'krasch']]]);
    assert.strictEqual(await k.evaluate(() => POV3D.lage().skarpa), false); await k.evaluate(() => { addEventListener('pagehide', () => localStorage.setItem('fiske-film-igang', '1')); }); await start(k); const m = await lage(k); assert.deepStrictEqual([m.pa, m.tung, /^krasch \d{13}$/.test(m.sparat), m.logg.at(-1)], [false, true, true, [0, 'krasch']]);
    await start(k); await k.evaluate(async () => { await __redo(); await __kor(null, 3); }); assert.deepStrictEqual([(await lage(k)).film, (await lage(k)).pa], [false, false], 'vanlig grafik även nästa gång efter två krascher');
    // efter en månad får telefonen en ny chans, med lägst skärpa
    const n = await oppna({ 'fiske-film': 'krasch ' + (Date.now() - 31 * 864e5), 'fiske-film-latt': '1' }, null, 8); await n.evaluate(async () => { await __redo(); await __kor(() => Dagbok.ko.some(r => r[1] === 'grafik' && r[2][1] !== 'start'), 120); }); const o = await lage(n); assert.deepStrictEqual([o.film, o.pa, o.steg, o.sparat, o.logg], [true, true, '4', null, [[1, 'klarar', 4]]]);
  })(), ...[[8, 0], [55, 2], [130, 4], [400, 4]].map(async ([gpu, steg]) => {      // snabba och långsamma telefoner, även de som hade valt vanlig grafik ('0') när det gick
    const s = await oppna(gpu === 8 ? { 'fiske-film': 'tung' } : gpu === 55 ? { 'fiske-film': '0' } : {}, null, gpu, { deviceScaleFactor: 2.5 }); await s.evaluate(async () => { await __redo(); await __kor(() => Dagbok.ko.some(r => r[1] === 'grafik' && r[2][1] !== 'start'), 120); }); const l = await lage(s);
    assert.deepStrictEqual([l.film, l.pa, l.tung, l.steg, l.logg, l.sparat], [true, true, false, String(steg), [[1, 'klarar', steg]], null], `${gpu} ms per bild`); assert((await s.evaluate(() => __skarpast)) <= (gpu > 100 ? 1.51 : 2.51), 'en långsam telefon provas aldrig med full skärpa, för då hackar kartan'); await s.evaluate(async () => { await __kor(() => POV3D.lage().skarpa, 120); await __in(); }); assert.strictEqual((await lage(s)).film, true);
  }), (async () => {                  // sänkt skärpa prövas om efter en vecka, och telefoner med lite minne hämtar aldrig de skarpa träden
    const s = await oppna({ 'fiske-film-steg': '2 ' + (Date.now() - 8 * 864e5) }, null, 8); await s.evaluate(async () => { await __redo(); await __kor(() => Dagbok.ko.some(r => r[1] === 'grafik' && r[2][1] !== 'start'), 120); }); assert.strictEqual((await lage(s)).steg, '1');
    for (const [userAgent, latt] of [['Mozilla/5.0 (iPhone; CPU iPhone OS 16_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148', true], ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1', false]]) {
      const t = await oppna({}, null, 8, { userAgent }); assert.deepStrictEqual([await t.evaluate(() => Film.latt), (await lage(t)).pa], [latt, true], userAgent); await t.close();
    }
  })(), (async () => {                // en telefon som nästan står still, och ett grafikkort som ger upp mitt i
    const s = await oppna({ 'fiske-film': '1' }); await s.evaluate(async () => { await __redo(); await __kor(() => POV3D.lage().film && POV3D.lage().varm === 3, 120); await __in(); for (let i = 0; i < 9; i++) __bild(900); }); assert.strictEqual((await lage(s)).steg, '4');
    const ge_upp = () => s.evaluate(async () => { await __ut(); await __kor(() => POV3D.lage().film && POV3D.lage().varm === 3, 120); await __in(); const x = __gl.getExtension('WEBGL_lose_context'); x.loseContext(); await __kor(null, 1); await new Promise(r => setTimeout(r, 50)); x.restoreContext(); await new Promise(r => setTimeout(r, 50)); });
    await ge_upp(); assert.deepStrictEqual([(await lage(s)).pa, (await lage(s)).logg.at(-1)], [true, [1, 'latt', 'grafik']]); await ge_upp(); assert.deepStrictEqual([(await lage(s)).pa, (await lage(s)).logg.at(-1)], [false, [0, 'grafik']]);
    await s.evaluate(async () => { await __ut(); await __kor(() => !POV3D.lage().film && POV3D.lage().natur && POV3D.lage().varm === 3, 120); await __in(); });
  })(), (async () => {                // telefonen städar grafikkortet medan spelet ligger i bakgrunden: filmgrafiken kommer tillbaka
    const s = await oppna({}, null, 8); await s.evaluate(() => __redo()); await film(s); await s.evaluate(async () => {
      let dold = true; Object.defineProperty(document, 'hidden', { get: () => dold }); document.dispatchEvent(new Event('visibilitychange')); const x = __gl.getExtension('WEBGL_lose_context'); x.loseContext(); await new Promise(r => setTimeout(r, 50));
      dold = false; document.dispatchEvent(new Event('visibilitychange')); x.restoreContext(); await new Promise(r => setTimeout(r, 50)); await __kor(() => !POV3D.lage().skarpa, 120); await __kor(() => POV3D.lage().skarpa, 120);
    }); await film(s); await s.evaluate(() => __in()); const l = await lage(s); assert.deepStrictEqual([l.film, l.pa, l.tung, l.logg], [true, true, false, [[1, 'klarar', 0]]]);
  })(), (async () => {                // bilder som inte går att hämta: filmgrafik med de vanliga träden, vanlig grafik, och utan naturens bilder går det ändå att fiska
    const [s, m, t] = await Promise.all([oppna({ 'fiske-film': '1' }, '**/img/natur/film-farg*'), oppna({ 'fiske-film': '1' }, '**/img/natur/film-*'), oppna({}, '**/img/natur/*')]);
    await s.evaluate(async () => { await __redo(); await __kor(null, 30); await __in(); }); assert.deepStrictEqual(await s.evaluate(() => [POV3D.lage().film, POV3D.lage().skarpa]), [true, false]);
    await m.evaluate(async () => { await __redo(); await __in(); }); assert.strictEqual((await lage(m)).film, false); await t.evaluate(async () => { await __kor(null, 5); await __in(); await __ut(); });
  })()]);
  for (const [varld, film] of [['amazonas', true], ['korallhavet', false]]) {      // en annan värld, i båda grafiklägena
    const H = [], s = await oppna(film ? { 'fiske-film': '1' } : {}, null, 0, {}, varld, H); await s.evaluate(async film => { await __redo(); if (film) await __kor(() => POV3D.lage().film && POV3D.lage().varm === 3, 120); await __in(); }, film);
    assert(await s.evaluate(() => POV3D.lage().vaxter) > 300, varld); assert.strictEqual(await s.evaluate(() => POV3D.lage().film), film); const N = H.filter(u => /natur\/(vanlig|film|karta)-(farg|tack|ljus)/.test(u));
    assert(N.length >= 8 && N.every(u => u.includes('/varldar/' + varld + '/')), `${varld} hämtade Nordens växter: ${N.join(' ')}`); await s.evaluate(() => __ut()); await s.context().close();
  }
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log(`Naturen och filmgrafiken: alla prov går igenom (${Math.round(vanligt / 1024)} kB bilder i vanligt läge)`);
})().catch(e => { console.error(e); process.exit(1); });
