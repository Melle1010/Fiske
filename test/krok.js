// Kontrollerar gåvan "på kroken nästa kast" från dashboarden (prototyp/gavor.js, app.js rollCatch, bat.js) med riktiga kast: fisken läggs inte i hinken
// utan nappar på nästa kast, och har Melvin skrivit exakt vikt och värde är det precis den fisken som kommer, också i regn, under liveevent och efter en
// omladdning. Kör: node test/krok.js (behöver Playwright, drygt en minut).
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  const s = await (await wb.newContext({ viewport: { width: 240, height: 400 }, serviceWorkers: 'block' })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
  await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));      // fisket är detsamma utan 3D-vyn, men går mycket fortare här
  await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; });
  const starta = async () => {
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Gavor && window.Regnbonus && window.__bat && window.__bat.redo, null, { timeout: 30000 });
    await s.evaluate(() => { Fiske.vantetid = () => .3; Haj.slump = () => ''; Saga.slump = () => null; Fiske.niva = () => 0; Fiske.antalFiskar = () => 1; const folj = Pokalbonus.folj; Pokalbonus.folj = (el, f) => { window.utan = f.pokal && f.pokal.utan; return folj(el, f); }; window.regn = r => { VADER.prova = { regn: r }; }; regn(0); });
  };
  let nr = 0;
  const ge = async g => { const id = 'krok' + nr++; await s.evaluate(g => Gavor.taEmot([g]), { id, t: Date.now(), ...g }); await s.waitForFunction(id => (SPEL.S.fatt || []).includes(id), id, { timeout: 15000 }); };
  const ko = () => s.evaluate(() => (SPEL.S.nasta || []).length), hinken = () => s.evaluate(() => SPEL.S.hink.map(f => [f.sp, f.storlek, f.look, f.orig, f.kg, f.pris]));
  const kasta = async () => {
    await s.waitForFunction(() => { if (__bat.fiske.fas === 'sitter') document.getElementById('batKasta').click(); return __bat.fiske.fas === 'napp'; }, null, { timeout: 20000, polling: 'raf' }); await s.evaluate(() => document.getElementById('batKasta').click());
    await s.waitForFunction(() => document.querySelector('#lager [data-a=behall]')?.onclick, null, { timeout: 20000, polling: 'raf' });
    const lapp = await s.evaluate(() => { window.kort = document.querySelector('.fangst'); const l = document.querySelector('.rb-lapp'); document.querySelector('#lager [data-a=behall]').click(); return l && l.textContent; });
    await s.waitForFunction(() => !kort.isConnected && !__bat.kortOppet, null, { timeout: 15000 }); return { ...await s.evaluate(() => SPEL.S.hink[0]), lapp };
  };
  const gava = { typ: 'nasta', sp: 'gadda', storlek: 'astronomisk', look: 'diamant', orig: 'kunglig' }, exakt = { ...gava, kg: 20, pris: 69690 }, ar = f => [f.sp, f.storlek, f.look, f.orig, f.kg, f.pris], ska = ['gadda', 'astronomisk', 'diamant', 'kunglig', 20, 69690];
  await starta();

  // hinken är tom tills man kastar, och då kommer precis den fisken. Kastet efter är ett vanligt kast
  await ge(exakt); assert.deepStrictEqual([await hinken(), await ko()], [[], 1], 'på kroken, inte i hinken');
  let f = await kasta(); assert.deepStrictEqual([ar(f), await ko(), (await hinken()).length], [ska, 0, 1]); assert(await s.evaluate(() => SPEL.S.idx.gadda.antal === 1), 'räknas som fångad');
  f = await kasta(); assert.notStrictEqual(f.pris, 69690);

  // utan vikt och värde slumpas de som förut, och flera i rad kommer en i taget
  await ge({ ...gava, look: 'guldig', orig: 'vild', antal: 2 }); assert.strictEqual(await ko(), 2);
  for (const kvar of [1, 0]) { f = await kasta(); assert.deepStrictEqual([f.sp, f.storlek, f.look, f.orig, await ko()], ['gadda', 'astronomisk', 'guldig', 'vild', kvar]); assert(f.kg > 0 && f.pris > 0 && f.kg !== 20); }

  // värdet är detsamma i regn, med guldpokaler och under liveevent, och bonusen syns ändå på kortet. Den ligger kvar när spelet laddas om
  await ge({ ...exakt, antal: 3 }); await starta(); assert.strictEqual(await ko(), 3);
  await s.evaluate(() => regn(1)); f = await kasta(); assert.deepStrictEqual(ar(f), ska); assert.strictEqual(f.regn, Math.round(69690 / 1.2)); assert.match(f.lapp, /^\+\d+/);
  await s.evaluate(() => { regn(0); LIVE.franServern([['elycka', 'lyckopris', 100, 0, -60, 300], ['epris', 'fiskpris', 100, 0, -60, 300]]); SPEL.S.pokaler = { hemsjon: 1 }; }); assert(await s.evaluate(() => LIVE.mer('pris') > 1 && LIVE.mer('lycka') > 1));
  f = await kasta(); assert.deepStrictEqual(ar(f), ska); assert(f.lycka > 0 && f.lycka < 69690, 'Lyckopriser'); assert(Math.abs(await s.evaluate(() => utan) - f.lycka / 1.05) < 2, 'pokalen lyfter priset 5 % även när värdet är bestämt'); await s.evaluate(() => regn(1)); f = await kasta(); assert.deepStrictEqual([ar(f), await ko()], [ska, 0]); assert(f.lycka < f.regn && f.regn < f.pris);
  await s.evaluate(() => { regn(0); LIVE.franServern([]); }); await ge(exakt); f = await kasta(); assert.deepStrictEqual([ar(f), await s.evaluate(() => utan), f.pokal], [ska, Math.round(69690 / 1.05), undefined], 'bara pokalen');

  // och på en guldplats, där alla fiskar är värda 5 % mer (platsbonus.js)
  await s.evaluate(() => { regn(0); LIVE.franServern([]); window.vid = Platser.vid; Platser.vid = () => Platser.NIVAER.guld; }); await ge(exakt); f = await kasta(); assert.deepStrictEqual([ar(f), f.vatten], [ska, undefined]); assert.match(f.lapp, /^\+5/); await s.evaluate(() => { Platser.vid = vid; });

  // exakt samma fisk direkt i hinken fungerar som förut
  await s.evaluate(() => { SPEL.S.hink.length = 0; }); await ge({ typ: 'ater', fisk: ska, till: 'hink' }); assert.deepStrictEqual([await hinken(), await ko()], [[ska], 0]);

  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Fisken från dashboarden kommer på kroken.');
})().catch(e => { console.error(e); process.exit(1); });
