// Autofiske (prototyp/autofiske.js): ett enda tryck på Kasta ger fisk efter fisk, allt hamnar i hinken och inget säljs, och det slutar när eventet är slut,
// när man trycker på Sluta autofiska eller när hinken är full. Inget kort får stoppa det: ny art, haj, sagofisk eller en klar sjö. Utan eventet är spelet som vanligt.
// Kör: node test/autofiske.js   (behöver Playwright, ungefär två minuter; en del i taget: node test/autofiske.js slump haj)   3D-vyn är avstängd utom i delen vyn
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', png: 'image/png' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; if (fil === 'live.json') d = '{"event":[]}'; else try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
const fel = [], SPAR = { pengar: 500, hand: 1, hink: [], idx: { gadda: { antal: 1, tyngst: 2, bast: 5, forst: 1, storlek: { normal: 1 }, look: { vanlig: 1 }, orig: { vanlig: 1 }, bastF: null } }, kombo: {}, uid: 5, utr: { ager: ['bambu', 'mask', 'traeka'], spo: 'bambu', bete: 'mask', bat: 'traeka' } };
(async () => {
  await new Promise(r => server.listen(0, r)); const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function oppna({ minuter = 60, vyn = false, spar = SPAR, ...o } = {}) {
    const s = await (await wb.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    if (!vyn) await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await s.addInitScript(spar => { Element.prototype.requestFullscreen = async () => {}; window.las = []; Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { const l = { slappt: false, release: async () => { l.slappt = true; } }; las.push(l); return l; } } }); if (!localStorage.getItem('fiske-prototyp-v1')) localStorage.setItem('fiske-prototyp-v1', JSON.stringify(spar)); }, spar);
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.__bat && window.__bat.redo && window.Autofiske && window.UPPLASNING.sparrar.length && document.getElementById('batKasta').classList.contains('kasta'), null, { timeout: 60000 });
    await s.evaluate(m => {
      Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); window.sagor = Saga.slump; Saga.slump = () => null; Fiske.niva = () => 0; Fiske.vantetid = () => .4; Fiske.antalFiskar = () => 1; __bat.bat.x -= 700; if (m) Autofiske.prova(m);
      window.fas = () => __bat.fiske.fas; window.kortet = () => document.getElementById('lager').lastElementChild; window.logg = () => Dagbok.ko.filter(r => r[1] === 'auto').map(r => r[2]); window.tryck = () => document.getElementById('batKasta').click();
    }, minuter);
    return s;
  }
  const lage = s => s.evaluate(() => JSON.stringify({ fas: __bat.fiske.fas, pa: Autofiske.pa, har: LIVE.har('autofiske'), kort: (document.getElementById('lager').lastElementChild || {}).className, oppet: __bat.kortOppet, fart: Math.round(__bat.bat.v), knapp: document.getElementById('batKasta').className, logg: Dagbok.ko.slice(-4) }));
  const till = (s, f, ms = 70000) => s.waitForFunction(f, null, { timeout: ms, polling: 50 }).catch(async e => { throw new Error(`kom aldrig till ${f}\n${await lage(s)}`, { cause: e }); }), slut = s => s.context().close();
  const kor = {
    async auto() {      // ett tryck ger flera fiskar, alla i hinken, och det slutar av sig självt med eventet
      const s = await oppna(); assert(await s.evaluate(() => document.documentElement.classList.contains('auto-kan') && !Autofiske.pa), 'Kasta säger auto, men inget börjar av sig självt');
      await s.evaluate(() => tryck()); await till(s, () => Autofiske.pa); assert.strictEqual(await s.evaluate(() => las.length && !las.at(-1).slappt), true, 'skärmen hålls tänd');
      await till(s, () => SPEL.S.hink.length >= 2 && fas() === 'siktar'); assert.match(await s.textContent('.auto-rad span'), /^\d+ fiskar$/);
      await s.evaluate(() => { const e = SPEL.S.egnaEvent[0]; e.timmar = (Date.now() - Date.parse(e.start) + 1000) / 36e5; LIVE.egna = SPEL.S.egnaEvent; });      // eventet är slut om en sekund: fisken som är på väg kommer med
      await till(s, () => !Autofiske.pa); await till(s, () => !kortet() && ['sitter', 'ror'].includes(fas()));
      const r = await s.evaluate(() => ({ hink: SPEL.S.hink.length, pengar: SPEL.S.pengar, logg: logg(), slappt: las.every(l => l.slappt) })), antal = await s.evaluate(() => Object.values(SPEL.S.idx).reduce((n, x) => n + x.antal, 0) - 1);
      assert(r.hink === antal && antal >= 2, `alla ${antal} fiskar ska ligga i hinken, där ligger ${r.hink}`); assert.strictEqual(r.pengar, 500, 'inget är sålt'); assert.deepStrictEqual([r.logg.length, r.logg[0][0], r.logg[1][0], r.logg[1][2], r.logg[1][3]], [2, 1, 0, antal, 'tid']);
      assert(r.slappt, 'skärmen får slockna igen'); await till(s, () => !/auto-/.test(document.documentElement.className), 2000); await s.waitForTimeout(2500); assert(await s.evaluate(() => ['sitter', 'ror'].includes(fas())), 'inga fler kast'); await slut(s);
    },
    async slump() {      // när det kommer av sig självt (schema.js): samma sak för alla, tills de fem minuterna är slut. Den som är helt ny får något annat
      const s = await oppna({ minuter: 0 }); await s.evaluate(() => {
        let p; for (let t = Date.now(); !p; t += 18e5) { const q = SCHEMA.event(t); if (q.event.some(e => e.typ === 'autofiske')) p = q; }
        const start = Date.now() - 275e3; SCHEMA.event = () => ({ ...p, start, slut: start + p.slut - p.start }); LIVE.slump = true; LIVE.uppdatera(); });
      assert.deepStrictEqual(await s.evaluate(() => [PROFIL.level, LIVE.har('autofiske'), LIVE.aktiva.length, document.documentElement.classList.contains('auto-kan')]), [2, false, 1, false], 'level 2 får ett annat event');
      await s.evaluate(() => { SPEL.S.profil.bonusXp = 200; LIVE.uppdatera(); }); assert.deepStrictEqual(await s.evaluate(() => [LIVE.har('autofiske'), LIVE.aktiva.length, document.documentElement.classList.contains('auto-kan')]), [true, 1, true]);
      await s.evaluate(() => tryck()); await till(s, () => Autofiske.pa); await till(s, () => !Autofiske.pa); await till(s, () => !kortet() && ['sitter', 'ror'].includes(fas()));
      const r = await s.evaluate(() => [logg().at(-1)[3], SPEL.S.hink.length > 0, LIVE.har('autofiske')]); assert.deepStrictEqual(r, ['tid', true, false]); await slut(s);
    },
    async utan() {      // utan eventet: ett kast är ett kast, och kortet väntar på spelaren
      const s = await oppna({ minuter: 0 }); await s.evaluate(() => tryck()); await till(s, () => fas() === 'napp'); await s.evaluate(() => tryck()); await till(s, () => kortet() && kortet().querySelector('[data-a=behall]')); await s.waitForTimeout(6000);
      assert(await s.evaluate(() => !!kortet() && !Autofiske.pa && !document.querySelector('.auto-ljus') && !/auto-/.test(document.documentElement.className) && getComputedStyle(document.querySelector('.auto-rad')).visibility === 'hidden' && !logg().length && !las.length)); await slut(s);
    },
    async sluta() {      // knappen: medan flötet ligger i, och medan ett kort är uppe
      const s = await oppna(); await s.evaluate(() => { Fiske.vantetid = () => 1e6; tryck(); }); await till(s, () => fas() === 'vantar'); await s.waitForTimeout(600); await s.click('.auto-sluta'); await till(s, () => ['sitter', 'ror'].includes(fas())); await s.waitForTimeout(2500);
      assert(await s.evaluate(() => !Autofiske.pa && ['sitter', 'ror'].includes(fas()) && logg().at(-1)[3] === 'knapp'), 'stannar');
      await s.evaluate(() => { Fiske.vantetid = () => .4; tryck(); }); await till(s, () => document.querySelector('.auto-ljus')); assert(await s.evaluate(() => !document.querySelector('.vk-last')), 'Behåll har kommit fram innan den börjar fyllas med ljus'); await s.click('.auto-sluta'); await s.waitForTimeout(3500);
      assert(await s.evaluate(() => !!kortet() && !Autofiske.pa && !document.querySelector('.auto-ljus') && !SPEL.S.hink.length), 'kortet väntar på spelaren'); await s.evaluate(() => kortet().querySelector('[data-a=behall]').click()); await till(s, () => !kortet()); assert.strictEqual(await s.evaluate(() => SPEL.S.hink.length), 1); await slut(s);
    },
    async salj() {      // spelaren får välja själv medan det pågår, och sedan fortsätter det
      const s = await oppna(); await s.evaluate(() => tryck()); await till(s, () => document.querySelector('.auto-ljus')); await s.evaluate(() => kortet().querySelector('[data-a=salj]').click()); await till(s, () => fas() === 'vantar');
      const r = await s.evaluate(() => [SPEL.S.hink.length, SPEL.S.pengar > 500, Autofiske.pa]); assert.deepStrictEqual(r, [0, true, true]); await till(s, () => SPEL.S.hink.length === 1); await slut(s);
    },
    async haj() {      // slumpens hajar håller sig borta. En haj från dashboarden kommer, och kortet går vidare av sig självt
      const s = await oppna(); await s.evaluate(() => { SPEL.S.akv = [SPEL.likadanFisk(['gadda', 'normal', 'vanlig', 'vanlig', 2, 20])]; Haj.chans = 1; tryck(); });
      await till(s, () => SPEL.S.hink.length >= 1 && fas() === 'siktar'); assert.strictEqual(await s.evaluate(() => logg().length), 1); await s.evaluate(() => { Haj.nasta = 'guld'; }); await till(s, () => document.querySelector('.haj-ok .auto-ljus'), 60000); const n = await s.evaluate(() => SPEL.S.hink.length);
      await s.evaluate(n => { window.fore = n; }, n); await till(s, () => SPEL.S.hink.length > window.fore && Autofiske.pa); await slut(s);
    },
    async saga() {      // en sagofisk: kampen vinns, och kortet går vidare
      const s = await oppna(); await s.evaluate(() => { Saga.slump = sagor; Saga.bestam('slump', 1); tryck(); }); await till(s, () => fas() === 'boss', 30000); await till(s, () => document.querySelector('#lager [data-a=behall] .auto-ljus'), 60000); await till(s, () => fas() === 'vantar' && Autofiske.pa);
      assert.deepStrictEqual(await s.evaluate(() => [Object.keys(SPEL.S.saga || {}).length, SPEL.S.hink.length]), [1, 1]); await slut(s);
    },
    async sjo() {      // sjöns sista art: firandet stänger sig självt
      const s = await oppna(); await s.evaluate(() => { const o = Samlingar.SJOAR.find(x => x.id === 'hemsjon') || Samlingar.SJOAR[0]; tryck(); window.sjon = o.id; }); await till(s, () => fas() === 'vantar'); await s.evaluate(() => { __bat.kortOppet = true; Samlingar.fest(sjon); }); await till(s, () => document.querySelector('.saml-fest.fram .auto-ljus'), 20000); await till(s, () => !document.querySelector('.saml-fest'), 15000); await slut(s);
    },
    async full() {      // hinken har plats för 4 000 fiskar. Den sista får plats, sedan slutar det, och ett nytt tryck på Kasta är ett vanligt kast
      const s = await oppna(); await s.evaluate(() => { SPEL.geFisk({ sp: 'gadda', storlek: 'normal', look: 'vanlig', orig: 'vanlig' }); const f = SPEL.S.hink[0]; SPEL.S.hink = Array.from({ length: Autofiske.FULLT - 1 }, (_, i) => ({ ...f, id: 'x' + i })); tryck(); }); await till(s, () => !Autofiske.pa && logg().length === 2);
      assert.deepStrictEqual(await s.evaluate(() => [SPEL.S.hink.length, logg()[1][3], JSON.stringify(SPEL.S).length < 1.4e6]), [4000, 'full', true]); await s.evaluate(() => tryck()); await till(s, () => fas() === 'vantar'); assert.strictEqual(await s.evaluate(() => Autofiske.pa), false); await slut(s);
    },
    async gava() {      // som från dashboarden: eventet kommer som en gåva, överlever en omladdning, och går att avsluta mellan två kast
      const s = await oppna({ minuter: 0 }); await s.evaluate(() => Gavor.taEmot([{ id: 'autogava1', t: Date.now(), typ: 'event', event: 'autofiske', procent: 100, minuter: 60, visa: true }])); await till(s, () => LIVE.har('autofiske') && document.documentElement.classList.contains('auto-kan'));
      assert.deepStrictEqual(await s.evaluate(() => { SPEL.spara(); return [SPEL.S.egnaEvent.length, SPEL.S.fatt.includes('autogava1')]; }), [1, true]); await s.reload(); await s.waitForFunction(() => window.__bat && window.__bat.redo && window.Autofiske && LIVE.har('autofiske'), null, { timeout: 60000 }); assert.strictEqual(await s.evaluate(() => Autofiske.pa), false, 'börjar inte av sig självt');
      await s.evaluate(() => { window.logg = () => Dagbok.ko.filter(r => r[1] === 'auto').map(r => r[2]); window.fas = () => __bat.fiske.fas; Saga.slump = () => null; Fiske.vantetid = () => .4; Fiske.antalFiskar = () => 1; }); await till(s, () => document.getElementById('batKasta').classList.contains('kasta') && UPPLASNING.sparrar.length); await s.evaluate(() => document.getElementById('batKasta').click()); await till(s, () => Autofiske.pa);
      await s.evaluate(() => Gavor.taEmot([{ id: 'autogava2', t: Date.now(), typ: 'avsluta', event: 'autogava1' }])); await till(s, () => !Autofiske.pa); assert.strictEqual(await s.evaluate(() => logg().at(-1)[3]), 'tid'); await s.waitForTimeout(1500); assert(await s.evaluate(() => ['sitter', 'ror'].includes(fas()) && SPEL.S.hink.length >= 1)); await slut(s);
    },
    async vyn() {      // med 3D-vyn: knappen ligger framme hela tiden, flikarna är borta även mellan kasten, och kortet börjar nedanför knappen
      const s = await oppna({ vyn: true }); await s.evaluate(() => tryck()); await till(s, () => fas() === 'vantar'); await till(s, () => getComputedStyle(document.querySelector('.auto-rad')).opacity === '1'); assert.strictEqual(await s.locator('.pov-sluta.syns').count(), 0);
      await till(s, () => document.querySelector('.auto-ljus')); await s.waitForTimeout(900); const r = await s.evaluate(() => [document.querySelector('.auto-sluta').getBoundingClientRect().bottom, document.querySelector('.fangst').getBoundingClientRect().top]); assert(r[0] <= r[1], 'kortet ligger över knappen: ' + r);
      await till(s, () => fas() === 'sitter' && !kortet() && Autofiske.pa); assert(await s.evaluate(() => document.body.classList.contains('fritt'))); await s.click('.auto-sluta'); await till(s, () => fas() === 'ror' || !document.body.classList.contains('fritt')); await slut(s);
    },
  };
  const val = process.argv.slice(2), delar = val.length ? val : Object.keys(kor); let i = 0, trasigt = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { while (i < delar.length) { const d = delar[i++], t = Date.now(); try { await kor[d](); console.log(`${d}: ok (${Math.round((Date.now() - t) / 1000)} s)`); } catch (e) { trasigt++; console.error(`${d}: FEL`, e.stack); } } }));
  await wb.close(); server.close(); assert.deepStrictEqual([...new Set(fel)], [], 'fel på sidan'); if (trasigt) process.exit(1); console.log('Autofisket fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
