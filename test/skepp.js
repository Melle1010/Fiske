// Vykortet som pekar på skeppet till de andra världarna (prototyp/resa.js): vad det står, att det är litet på håll och stort nära, att det alltid ryms på skärmen, och att det går att trycka på.
//   node test/skepp.js      (behöver Playwright, tar ungefär en halv minut)
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert'), { chromium } = require('playwright');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png' };
const SKARMAR = [[390, 844], [320, 568], [667, 375], [820, 1180], [1440, 900]];
(async () => {
  const server = http.createServer((q, s) => { let d; try { const f = decodeURIComponent(q.url.split('?')[0].slice(1)) || 'index.html'; d = fs.readFileSync(path.join(rot, f)); s.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); } catch (e) { s.writeHead(404); } s.end(d); }); await new Promise(r => server.listen(0, r));
  const wb = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), fel = [];
  const starta = async (varld, w, h) => {
    const s = await (await wb.newContext({ serviceWorkers: 'block', viewport: { width: w, height: h } })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack)); await s.routeWebSocket(/.*/, () => {}); await s.route(/^https:/, r => r.abort());
    const klar = () => s.waitForFunction(() => window.RESA && window.__bat && __bat.klar && window.UPPLASNING && UPPLASNING.sparrar.length, null, { timeout: 60000 }); await s.goto(`http://localhost:${server.address().port}/?varld=${varld}`); await klar();
    await s.evaluate(() => { SPEL.S.omraden = Object.fromEntries(OMRADEN.slice(1).map(o => [o.id, 1])); SPEL.spara(); location.reload(); }); await s.waitForTimeout(300); await klar();      // alla områden öppna
    await s.evaluate(() => { window.flytta = (i, dx, dy) => { const b = RESA.BRYGGOR[i], B = __bat; B.bat.x = B.kam.x = b.sx + dx; B.bat.y = B.kam.y = b.sy + dy; B.bat.v = 0; }; window.rita = () => { const c = document.createElement('canvas').getContext('2d'); c.canvas.width = B_W(); c.canvas.height = __bat.H; RESA.ritaVart(c); }; window.B_W = () => __bat.W; }); return s;
  };
  // vad det står: en biljett man inte har, en eller två världar, och många
  const texter = async () => { const s = await starta('nordamerika', 390, 844), T = (i, biljetter) => s.evaluate(([i, b]) => { SPEL.S.biljetter = b; const v = RESA.vart(RESA.BRYGGOR[i]); return `${v.namn}: ${v.text}`; }, [i, biljetter]);
    assert.strictEqual(await T(0, { nordamerika: 1 }), 'Norden: Åk tillbaka'); assert.strictEqual(await T(1, { nordamerika: 1 }), 'Amazonas: Åk hit');
    assert.strictEqual(await T(1, { nordamerika: 1, amazonas: 1 }), 'Norden och Amazonas: Åk hit'); assert.strictEqual(await T(0, { nordamerika: 1, amazonas: 1, afrika: 1 }), '3 andra världar: Åk hit'); await s.context().close(); };
  // varje skepp på varje skärm, från alla håll: syns skeppets mitt ryms hela vykortet på skärmen, ovanför flikarna
  const platser = async varld => { const s = await starta(varld, 390, 844);
    for (const [w, h] of SKARMAR) { await s.setViewportSize({ width: w, height: h }); await s.waitForFunction(([w, h]) => __bat.W === w && __bat.H === h, [w, h]); await s.waitForTimeout(150);
      const ut = await s.evaluate(biljetter => { const B = __bat, ut = []; for (const bil of biljetter) { SPEL.S.biljetter = bil; RESA.BRYGGOR.forEach((b, i) => { for (const fx of [-.95, -.5, 0, .5, .95]) for (const fy of [-.95, -.5, 0, .5, .95]) { flytta(i, 0, 0); B.kam.x = b.sx + fx * B.W / 2 / B.skala; B.kam.y = b.sy + fy * (B.CY - 10) / B.skala; rita(); const k = b.vykort, ned = 2 * (B.CY - 10); if (B.W / 2 + (b.sx - B.kam.x) * B.skala < B.vkant) continue; if (!k || k.x < B.vkant || k.x + k.w > B.W || k.y < 0 || k.y + 8 > ned || k.y + k.h > ned) ut.push([i, fx, fy, k]); } }); } return ut; }, [{}, { nordamerika: 1, amazonas: 1 }, { nordamerika: 1, amazonas: 1, afrika: 1, korallhavet: 1 }]);
      assert.deepStrictEqual(ut, [], `${varld} ${w}x${h}`); } await s.context().close(); };
  // litet och halvt genomskinligt på håll, stort nära, och aldrig ett hopp däremellan. Ytan man trycker på är alltid minst 52 px
  const storlek = async () => { const s = await starta('norden', 390, 844), M = await s.evaluate(() => [2400, 1700, 1600, 1500, 1400, 1300, 1200, 1100, 1000, 950, 600].map(d => { const B = __bat, b = RESA.BRYGGOR[0]; flytta(0, -d, 0); B.kam.x = b.sx - 700; rita(); return [d, b.vykort.n, b.vykort.w, b.vykort.h]; }));
    assert.deepStrictEqual(M.filter(m => m[0] >= 1600).map(m => m[1]), [0, 0, 0]); assert.deepStrictEqual(M.filter(m => m[0] <= 950).map(m => m[1]), [1, 1]); for (let i = 1; i < M.length; i++) assert.ok(M[i][1] >= M[i - 1][1] && M[i][1] - M[i - 1][1] < .25, JSON.stringify(M)); assert.ok(M.every(m => m[2] >= 52 && m[3] >= 52) && M[0][2] < M[9][2] * .55, JSON.stringify(M)); await s.context().close(); };
  // ett tryck mitt på vykortet, långt från skeppet, räknas som ett tryck på skeppet: båten åker dit och kortet visas
  const tryck = async () => { const s = await starta('norden', 390, 844), avstand = () => s.evaluate(() => Math.hypot(__bat.bat.x - RESA.BRYGGOR[0].sx, __bat.bat.y - RESA.BRYGGOR[0].sy));
    await s.evaluate(() => { const b = RESA.BRYGGOR[0]; for (let dy = 1500; dy < 2600; dy += 100) for (let dx = -1200; dx < 0; dx += 100) if (__bat.strand(b.sx + dx, b.sy + dy) > 250) return flytta(0, dx, dy); throw new Error('inget vatten'); }); await s.waitForFunction(() => RESA.BRYGGOR[0].vykort, null, { timeout: 20000 }); await s.waitForTimeout(300); assert.strictEqual(await s.evaluate(() => RESA.oppet), false, 'inget kort på håll');
    const d0 = await avstand(); await s.mouse.click(...await s.evaluate(() => { const k = RESA.BRYGGOR[0].vykort; return [k.x + k.w / 2, k.y + k.h / 2]; })); await s.waitForTimeout(300);
    await s.evaluate(() => { for (let i = 0; i < 1500; i++) __bat.steg(1 / 60, performance.now() / 1000 + i / 60); }); assert.ok(await avstand() < 700, `båten är framme, ${await avstand()} från skeppet i stället för ${d0}`);
    await s.waitForFunction(() => RESA.oppet, null, { timeout: 10000 }); assert.ok(/Nordamerika/.test(await s.textContent('.resa-kort')));
    await s.context().close(); };
  const L = [texter(), storlek(), tryck(), ...['norden', 'nordamerika', 'amazonas', 'afrika', 'korallhavet'].map(platser)]; await Promise.all(L); await wb.close(); server.close(); assert.deepStrictEqual(fel, []); console.log('Vykortet vid skeppet fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
