// Kontrollerar regnbonusen (prototyp/regnbonus.js): riktiga kast i regn ger 20 % mer värda fiskar, även flera på samma kast och en sagofisk, kortet
// visar bonusen, och knapparna ger alltid hela värdet när man än trycker. Kör: node test/regnbonus.js (behöver Playwright, cirka 1 min).
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna(o = {}, utan3D) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 760 }, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    if (utan3D) await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));      // fisket är detsamma utan 3D-vyn, men går mycket fortare här
    await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; });
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Regnbonus && window.__bat && window.__bat.redo, null, { timeout: 30000 });
    await s.evaluate(() => {
      for (const a of window.ARTER) SPEL.S.idx[a.id] = { antal: 1, tyngst: 1e6, bast: 1, forst: 1, storlek: {}, look: {}, orig: {} }; SPEL.S.saga = Object.fromEntries(Saga.FISKAR.map(b => [b.id, { antal: 1, tyngst: 1e6, bast: 1, forst: 1 }]));      // inget är nytt (artbonus.js)
      Fiske.procentFran = 0; window.sparat = () => { const d = JSON.parse(localStorage['fiske-prototyp-v1']); return [d.hink.map(f => f.pris).join(), d.pengar]; };
      window.regn = r => { VADER.prova = { regn: r }; }; regn(0);
    });
    return s;
  }
  const kortet = s => s.waitForFunction(() => document.querySelector('#lager [data-a=behall]')?.onclick, null, { timeout: 20000, polling: 'raf' });
  const lappen = s => s.evaluate(() => document.querySelector('.rb-lapp')?.textContent.replace(/\u00a0/g, ' ') ?? null);

  async function kasten() {      // riktiga kast från båten: regnar det när man kastar eller när fisken kommer upp är alla fiskar värda mer
    const s = await oppna({ viewport: { width: 240, height: 400 } }, true);
    await s.evaluate(() => { Fiske.vantetid = () => .3; Haj.slump = () => ''; Saga.slump = () => null; Fiske.niva = () => 0; });
    const kasta = async (vidKast, vidNapp, antal = 1) => {
      await s.evaluate(([r, n]) => { SPEL.S.hink.length = 0; SPEL.S.pengar = 0; regn(r); Fiske.antalFiskar = () => n; }, [vidKast, antal]);
      await s.waitForFunction(() => { if (__bat.fiske.fas === 'sitter') document.getElementById('batKasta').click(); return __bat.fiske.fas === 'siktar'; }, null, { timeout: 15000, polling: 50 });
      await s.evaluate(r => regn(r), vidNapp); await s.waitForFunction(() => __bat.fiske.fas === 'napp', null, { timeout: 15000, polling: 'raf' }); await s.evaluate(() => document.getElementById('batKasta').click());
      const fiskar = [];
      for (let i = 0; i < antal; i++) { await kortet(s); const l = await lappen(s); await s.evaluate(() => { window.kort = document.querySelector('.fangst'); document.querySelector('#lager [data-a=behall]').click(); }); await s.waitForFunction(() => !kort.isConnected, null, { timeout: 15000 }); fiskar.push({ ...await s.evaluate(() => { const { pris, regn } = SPEL.S.hink[0]; return { pris, regn }; }), lapp: l }); }
      return fiskar;
    };
    const torr = f => { assert.deepStrictEqual([f.regn, f.lapp], [undefined, null], 'ingen bonus utan regn'); }, blot = f => { assert.strictEqual(f.pris, Math.max(f.regn + 1, Math.round(f.regn * 1.2))); assert.match(f.lapp, /^\+\d+ %$/); };
    (await kasta(0, 0)).forEach(torr); (await kasta(1, 1)).forEach(blot); (await kasta(.8, 0)).forEach(blot); (await kasta(0, .8)).forEach(blot); const tre = await kasta(1, 1, 3); assert.strictEqual(tre.length, 3); tre.forEach(blot);
    const rader = await s.evaluate(() => Dagbok.ko.filter(r => r[1] === 'fangst').map(r => r[2][6] || 0)); assert.deepStrictEqual(rader, [0, 1, 1, 1, 1, 1, 1], 'loggen vet vilka fiskar som är fångade i regn');
    // regn som är startat från dashboarden (vädret i sig provas i test/vader.js) ger samma bonus
    await s.evaluate(() => { LIVE.franServern([['eregn', 'regn', 100, 0, -60, 300]]); window.regn = () => { VADER.prova = null; }; regn(); }); assert(await s.evaluate(() => Regnbonus.regnar() && !LIVE.synliga.some(e => e.typ.ger === 'regn')));
    (await kasta(0, 0)).forEach(blot); await s.evaluate(() => { LIVE.franServern([]); window.regn = r => { VADER.prova = { regn: r }; }; });
    // en sagofisk och en boss går samma väg när de är uppe (bossbonusen är avstängd här, de provas ihop i test/bossbonus.js)
    await s.evaluate(() => { Bossbonus.ge = () => {}; });
    for (const saga of [true, false]) {
      await s.evaluate(saga => {
        regn(1); SPEL.S.hink.length = 0; const nu = saga ? { saga: true, gast: true, boss: Saga.FISKAR[0] } : { boss: Boss.BOSSAR.storgadda, id: 'prov', niva: 1 };
        const steg = Boss.steg, tagen = Boss.tagen, visa = Object.getOwnPropertyDescriptor(Boss, 'nu'); Object.defineProperty(Boss, 'nu', { get: () => nu, configurable: true }); Boss.steg = () => true; Boss.tagen = () => { Object.defineProperty(Boss, 'nu', visa); Boss.steg = steg; Boss.tagen = tagen; };
        __bat.fiske.kast = { plats: 'boss', vantade: 0, tryckte: 0 }; __bat.fiske.fas = 'boss'; __bat.fiske.t = 0;
      }, saga);
      await kortet(s); assert(await lappen(s)); await s.evaluate(() => document.querySelector('#lager [data-a=behall]').click()); await s.waitForFunction(() => !document.querySelector('.fangst'), null, { timeout: 15000 });
      const f = await s.evaluate(() => SPEL.S.hink[0]); assert(saga ? await s.evaluate(sp => Saga.FISKAR.some(x => x.id === sp), f.sp) : f.boss === 'storgadda'); assert.strictEqual(f.pris, Math.round(f.regn * 1.2), saga ? 'sagofisk' : 'boss');
    }
  }

  async function trycken() {     // när man än trycker sparas och betalas hela värdet, och hela priset och +20 % syns innan kortet försvinner
    const s = await oppna(); await s.click('#flikar [data-v=hinken]'); let fore = 0, mitt = 0, efter = 0;
    for (const [i, ms] of [0, 400, 1700, 2300, 2500, 2700, 2900, 3100, 3500, 5000].entries()) {
      const pris = 408, regn = 340, knapp = i % 2 ? 'salj' : 'behall';
      await s.evaluate(([pris, regn]) => { SPEL.S.hink.length = 0; SPEL.S.pengar = 0; SPEL.spara(); window.klar = false; Fiske.visaFangst({ uid: Date.now(), sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, t: 1, pris, regn }).then(() => { window.klar = true; }); }, [pris, regn]);
      await kortet(s);
      const r = await s.evaluate(async ([knapp, ms]) => {
        const bild = () => new Promise(requestAnimationFrame), t0 = performance.now(); while (performance.now() - t0 < ms) await bild();
        const kort = document.querySelector('.fangst'), bredd = kort.getBoundingClientRect().width, v = document.querySelector('.vtal'), varde = +v.dataset.varde, l = document.querySelector('.rb-lapp').textContent, pa = !!document.querySelector('.rb-pa');
        document.querySelector(`#lager [data-a=${knapp}]`).click(); const direkt = sparat(); let hela = '';
        while (kort.isConnected && kort.getBoundingClientRect().width > bredd * .97) { hela = v.dataset.varde + document.querySelector('.rb-lapp').textContent + (document.querySelector('.rb-pa') ? ' syns' : ''); await bild(); }
        while (!klar) await bild(); return { varde, pa, direkt, sedan: sparat(), hela: hela.replace(/\u00a0/g, ' ') };
      }, [knapp, ms]), ratt = knapp === 'behall' ? [String(pris), 0] : ['', pris];
      assert.deepStrictEqual(r.direkt, ratt, `${knapp} efter ${ms} ms`); assert.deepStrictEqual(r.sedan, ratt); assert.strictEqual(r.hela, pris + '+20 % syns', `${knapp} efter ${ms} ms`); r.varde >= pris ? efter++ : r.pa ? mitt++ : fore++;
      assert.strictEqual(await s.evaluate(() => document.querySelectorAll('[class*=rb-]').length), 0, 'inget blir kvar');
    }
    assert(fore > 1 && mitt > 0 && efter > 0, `${fore} tryck före dropparna, ${mitt} under och ${efter} efter`);
    // samma fisk utan regn har inget av det
    await s.evaluate(() => { Fiske.visaFangst({ uid: 1, sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, t: 1, pris: 408 }); }); await kortet(s); assert.strictEqual(await s.evaluate(() => document.querySelectorAll('[class*=rb-]').length), 0);
  }

  async function skarmar() {     // lappen täcker varken ordet eller siffran, och allt ryms i rutan på alla skärmar. Samma för guldlappen från Lyckopriser (lycka.js)
    await Promise.all([[390, 760], [320, 568], [844, 390], [568, 260], [1024, 768]].map(async ([width, height]) => {
      const s = await oppna({ viewport: { width, height } }); await s.click('#flikar [data-v=hinken]');
      for (const [pris, fore, falt] of [[6, 5, 'regn'], [12345678, 10288065, 'regn'], [12, 7, 'lycka'], [408, 21, 'lycka'], [12345678, 7219695, 'lycka']]) {
        await s.evaluate(([pris, fore, falt]) => { window.klar = false; Fiske.visaFangst({ uid: 1, sp: 'svartmunnad_smorbult', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, t: 1, pris, [falt]: fore }).then(() => { window.klar = true; }); }, [pris, fore, falt]);
        await s.waitForFunction(p => +document.querySelector('.vtal')?.dataset.varde === p && document.querySelector('.rb-klar') && !document.querySelector('.vtal').style.transform, pris, { timeout: 20000 }); await s.waitForTimeout(700);
        const r = await s.evaluate(() => { const b = q => document.querySelector(q).getBoundingClientRect().toJSON(); return { ruta: b('.varde'), ord: b('.rb-ord'), lapp: b('.rb-plats'), tal: b('.vtal') }; }), vad = `${width}x${height}, ${falt} ${pris} kr: ${JSON.stringify(r)}`;
        assert(r.lapp.left >= r.ord.right + 1, 'lappen bredvid ordet ' + vad); assert(r.ord.left >= r.ruta.left + 2 && r.lapp.right <= r.ruta.right - 2 && r.lapp.top >= r.ruta.top, 'i rutan ' + vad); assert(r.lapp.bottom <= r.tal.top + r.tal.height * .2, 'ovanför siffran ' + vad);
        assert(Math.abs((r.ord.left + r.lapp.right) - (r.ruta.left + r.ruta.right)) < 3, 'mitt i rutan ' + vad);
        await s.evaluate(() => document.querySelector('#lager [data-a=salj]').click()); await s.waitForFunction(() => klar);
      }
    }));
  }

  async function lugnt() {       // mindre rörelse i telefonens inställningar: hela priset och lappen direkt
    const s = await oppna({ reducedMotion: 'reduce' }); await s.click('#flikar [data-v=hinken]');
    await s.evaluate(() => { Fiske.visaFangst({ uid: 1, sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, t: 1, pris: 24, regn: 20 }); }); await kortet(s);
    await s.waitForFunction(() => +document.querySelector('.vtal').dataset.varde === 24, null, { timeout: 4000 }); assert.deepStrictEqual([await lappen(s), await s.evaluate(() => [!!document.querySelector('.rb-pa'), document.querySelectorAll('.rb-droppe').length])], ['+20 %', [true, 0]]);
  }

  await Promise.all([kasten(), trycken()]); await Promise.all([skarmar(), lugnt()]);
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Regnbonusen: alla prov går igenom');
})().catch(e => { console.error(e); process.exit(1); });
