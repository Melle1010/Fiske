// Kontrollerar att kampen med fisken är längre ju mer den är värd (kamptid i prototyp/app.js), med riktiga kast i webbläsaren.
// Kör: node test/kamp.js   (behöver Playwright, ungefär en halv minut; en del i taget: node test/kamp.js kast tryck)   3D-vyn är avstängd
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = decodeURIComponent(q.url.split('?')[0].slice(1)) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

// ---------- kurvan, utan webbläsare ----------
const app = fs.readFileSync(path.join(rot, 'app.js'), 'utf8'), { kamptid, KAMP } = vm.runInNewContext(`(()=>{${app.slice(app.indexOf('const KAMP'), app.indexOf('// ---------- vad en boss'))}; return { kamptid, KAMP }; })()`, { Math });
let forra = 0; for (let kr = 1; kr < 1e7; kr = Math.ceil(kr * 1.1)) { const t = kamptid(kr, .5); assert(t >= forra && t >= KAMP.minst && t <= KAMP.mest, `${kr} kr: ${t} s`); forra = t; }
for (const [a, b] of [[10, 100], [100, 1000], [1000, 10000], [10000, 70000]]) assert(kamptid(b, 0) > kamptid(a, 1), `${b} kr ska alltid ta längre tid än ${a} kr, hur slumpen än faller`);
// telefonen vibrerar under hela den längsta kampen, fast Android bara tar 99 delar
let monster; const w = {}; vm.runInNewContext(fs.readFileSync(path.join(rot, 'vibration.js'), 'utf8'), { window: w, navigator: { userAgent: 'Android', vibrate: m => { if (m) monster = [].concat(m); return true; } }, setTimeout, clearTimeout, Math });
for (let i = 0; i < 500; i++) { const t = kamptid(1e6, i / 499); w.VIBRATION.drill(t, i % 7); const s = monster.reduce((a, b) => a + b, 0) / 1000; assert(s > t - .6, `vibrationerna slutar efter ${s} s av ${t}`); }

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna() {
    const s = await (await wb.newContext({ viewport: { width: 300, height: 560 }, serviceWorkers: 'block', hasTouch: true, isMobile: true })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : o.call(this, t, ...a); }; });      // utan vattnet går det mycket fortare
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Fiske && window.Haj && window.Saga && window.__bat && __bat.redo && UPPLASNING.sparrar.length && __bat.kastSida() !== null, null, { timeout: 60000 });
    await s.evaluate(() => {
      Fiske.vantetid = () => .1; Haj.slump = () => window.haj || ''; Saga.slump = () => null; window.haj = ''; window.kort = []; Fiske.visaFangst = async f => { kort.push(f.pris); }; Haj.visaKort = async () => { kort.push('haj'); };
      window.fas = () => __bat.fiske.fas; window.tills = async k => { const t0 = performance.now(); while (!k()) { if (performance.now() - t0 > 20000) throw new Error('hände aldrig: ' + k + ' ' + fas()); await new Promise(r => requestAnimationFrame(r)); } };
      // ett kast med fiskar som är värda precis det här. Svaret är hur lång kampen blev på klockan
      window.kast = async (...kr) => {
        await tills(() => fas() === 'sitter' && !__bat.kortOppet); kort.length = 0; Fiske.antalFiskar = () => Math.max(1, kr.length); SPEL.S.nasta = kr.map(pris => ({ sp: 'abborre', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, pris }));
        __bat.kasta(); await tills(() => fas() === 'napp'); __bat.hugg(); if (fas() !== 'drillar') throw new Error('ingen kamp: ' + fas()); const t0 = performance.now(); await tills(() => fas() !== 'drillar'); return (performance.now() - t0) / 1000;
      };
      window.klart = () => tills(() => fas() === 'sitter' && !__bat.kortOppet && kort.length);
    });
    return s;
  }
  const nara = (t, kr, vad = kr + ' kr') => assert(t > kamptid(kr, 0) - .1 && t < kamptid(kr, 1) + .35, `${vad}: ${t.toFixed(2)} s, ska vara ${kamptid(kr, .5).toFixed(2)}`);

  const kor = {
    async kast() {      // en billig, en vanlig och en dyr fisk
      const s = await oppna(), tider = []; for (const kr of [6, 400, 20000]) { const t = await s.evaluate(async kr => { const t = await kast(kr); await klart(); return t; }, kr); assert.deepStrictEqual(await s.evaluate(() => kort), [kr]); nara(t, kr); tider.push(t.toFixed(1) + ' s'); } console.log('  6, 400 och 20 000 kr:', tider.join(', '));
    },
    async flera() {      // flera fiskar på kroken: det är vad de är värda ihop som räknas
      const s = await oppna(); nara(await s.evaluate(async () => { const t = await kast(3000, 2500, 3500); await klart(); return t; }), 9000, 'tre fiskar'); assert.strictEqual(await s.evaluate(() => kort.length), 3);
    },
    async haj() {      // en haj är inte värd något. Kampen är som förut, så den avslöjar inget
      const s = await oppna(); const t = await s.evaluate(async () => { haj = 'vit'; const t = await kast(); haj = ''; return t; }); assert(t > 1.95 && t < 2.9, `hajen: ${t}`);
    },
    async tryck() {      // på kartan: trycker man på vattnet mitt i en lång kamp ligger båten kvar, och fisken är inte borta
      const s = await oppna(); await s.evaluate(() => { window.svar = kast(20000); }); await s.waitForFunction(() => fas() === 'drillar'); const [x, y] = await s.evaluate(() => [__bat.bat.x, __bat.bat.y]);
      await s.waitForTimeout(400); await s.touchscreen.tap(60, 200); await s.waitForTimeout(300); await s.touchscreen.tap(240, 120); await s.waitForTimeout(300); assert.strictEqual(await s.evaluate(() => fas()), 'drillar');
      nara(await s.evaluate(() => svar), 20000); await s.evaluate(() => klart()); assert.deepStrictEqual(await s.evaluate(() => kort), [20000]); const [x2, y2] = await s.evaluate(() => [__bat.bat.x, __bat.bat.y]); assert(Math.hypot(x2 - x, y2 - y) < 5, 'båten åkte iväg');
      await s.waitForTimeout(300); await s.evaluate(() => __bat.avbrytVanta()); await s.waitForTimeout(1500); await s.touchscreen.tap(60, 200); await s.waitForFunction(() => fas() === 'ror', null, { timeout: 5000 });      // och efteråt går det att åka som vanligt
    },
  };
  const delar = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(kor);
  const svar = await Promise.allSettled(delar.map(async d => { await kor[d](); console.log('✓', d); }));
  svar.forEach((r, i) => { if (r.status === 'rejected') { console.error('✗', delar[i], r.reason.message); process.exitCode = 1; } });
  if (fel.length) { console.error(fel); process.exitCode = 1; }
  await wb.close(); server.close();
  if (!process.exitCode) console.log('Kampen följer vad fisken är värd.');
})();
