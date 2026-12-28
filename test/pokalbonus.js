// Kontrollerar pokalbonusen på fångstkortet (prototyp/pokalbonus.js): priset räknas från vad fisken är värd utan pokalerna till hela värdet, lappen visar
// rätt procent, även med världspokaler och tillsammans med regn, knapparna ger alltid hela värdet när man än trycker, inget extra sparas i spelet, och
// allt ryms på alla skärmar. Kör: node test/pokalbonus.js (behöver Playwright, cirka 1 min).
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna(o = {}, kartan) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 760 }, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));      // fisket och kortet är desamma utan 3D-vyn, men går mycket fortare här
    await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; });
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Pokalbonus && window.__bat && window.__bat.redo, null, { timeout: 30000 });
    await s.evaluate(() => {
      for (const a of window.ARTER) SPEL.S.idx[a.id] = { antal: 1, tyngst: 1e6, bast: 1, forst: 1, storlek: {}, look: {}, orig: {} };
      Fiske.procentFran = 0; window.sparat = () => { const d = JSON.parse(localStorage['fiske-prototyp-v1']); return [d.hink.map(f => f.pris).join(), d.pengar]; };
      window.regn = r => { VADER.prova = { regn: r }; }; regn(0);
      window.pokaler = (n, varldar = 0) => { SPEL.S.pokaler = Object.fromEntries(Samlingar.SJOAR.slice(0, n).map((o, i) => [o.id, i + 1])); SPEL.S.varldspokaler = Object.fromEntries(VARLD.LISTA.slice(0, varldar).map(v => [v.id, 1])); };
      window.visa = (pris, utan, mer) => { window.klar = false; SPEL.S.hink.length = 0; SPEL.S.pengar = 0; SPEL.spara(); const f = { uid: Date.now(), sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, t: 1, pris, pokal: { utan, lista: Samlingar.bonusar() }, ...mer }; Summabonus.ge([f]); Fiske.visaFangst(f).then(() => { window.klar = true; }); return f.pris; };
    });
    if (!kartan) await s.click('#flikar [data-v=hinken]');
    return s;
  }
  const kortet = s => s.waitForFunction(() => document.querySelector('#lager [data-a=behall]')?.onclick, null, { timeout: 20000, polling: 'raf' });
  const lapparna = s => s.evaluate(() => [...document.querySelectorAll('.rb-lapp')].map(l => l.textContent.replace(/\u00a0/g, ' ')));
  const framme = (s, pris) => s.waitForFunction(p => +document.querySelector('.vtal')?.dataset.varde === p && document.querySelector('.rb-lapp:last-child.rb-klar') && !document.querySelector('.vtal').style.transform, pris, { timeout: 25000 });
  const stang = async s => { await s.evaluate(() => document.querySelector('#lager [data-a=behall]').click()); await s.waitForFunction(() => klar, null, { timeout: 15000 }); };

  async function fiskarna() {     // bonusen på fisken: samma pris som förut, aldrig mindre än en krona mer, och ingenting utan pokaler
    const s = await oppna();
    const r = await s.evaluate(() => {
      const R = Math.random, fiska = () => { Math.random = () => .4; const f = Fiske.rollCatch(null, 'legend', 'mask'); Math.random = R; return f; }, ut = {}; pokaler(0); const utan = fiska().pris;
      ut.inga = [fiska().pokal, Fiske.bossFisk(Boss.BOSSAR.storgadda, 'prov', 2).pokal, Fiske.sagoFisk(Saga.FISKAR[0], 'prov').pokal]; ut.par = [];
      for (const [n, v] of [[1, 0], [3, 0], [8, 0], [8, 2], [0, 1]]) { pokaler(n, v); const f = fiska(), b = Fiske.bossFisk(Boss.BOSSAR.storgadda, 'prov', 2), g = Fiske.sagoFisk(Saga.FISKAR[0], 'prov'); ut.par.push([(1 + .05 * n) * (1 + .1 * v), utan, f.pris, f.pokal.utan, f.pokal.lista.length === n + v, b.pris / b.pokal.utan, g.pris / g.pokal.utan]); }
      pokaler(1); Math.random = () => 0; let billig = null; for (let i = 0; i < 400 && !billig; i++) { Math.random = () => (i * .618) % 1; const f = Fiske.rollCatch({ id: 'hemsjon', varde: .01 }, 'start', 'mask'); if (f.pokal.utan < 10) billig = [f.pokal.utan, f.pris]; } Math.random = R; ut.billig = billig;
      return ut;
    });
    assert.deepStrictEqual(r.inga, Array(3).fill(await s.evaluate(() => undefined)));
    for (const [x, utan, pris, grund, antal, boss, saga] of r.par) { assert.strictEqual(pris, Math.max(utan + 1, Math.round(utan * x))); assert.strictEqual(grund, utan); assert(antal); assert(Math.abs(boss - x) < .03 && Math.abs(saga - x) < .03, `${x}: ${boss} ${saga}`); }
    assert(r.billig && r.billig[1] === r.billig[0] + 1, 'minst en krona mer: ' + r.billig);
    // lappen slutar på rätt procent, pokalerna är lika många som man har, och de äldsta fiskarna utan bonus får inget av det
    for (const [n, v, text] of [[1, 0, '+5 %'], [3, 0, '+15 %'], [8, 0, '+40 %'], [8, 1, '+54 %'], [0, 1, '+10 %']]) {
      const x = (1 + .05 * n) * (1 + .1 * v), pris = Math.round(340 * x); await s.evaluate(([n, v, pris]) => { pokaler(n, v); window.flest = 0; new MutationObserver(() => { flest = Math.max(flest, document.querySelectorAll('.pb-pokal').length); }).observe(document.querySelector('#lager'), { childList: true, subtree: true }); visa(pris, 340); }, [n, v, pris]); await kortet(s);
      await framme(s, pris); assert.deepStrictEqual(await lapparna(s), [text]); assert.strictEqual(await s.evaluate(() => flest), n + v); assert.strictEqual(await s.evaluate(() => document.querySelectorAll('.pb-pokal').length), 0, 'alla har slagit ner'); await stang(s);
      assert.deepStrictEqual(await s.evaluate(() => [SPEL.S.hink[0].pokal, localStorage['fiske-prototyp-v1'].includes('"pokal":')]), [await s.evaluate(() => undefined), false], 'sparas inte');
    }
    await s.evaluate(() => visa(340, 340)); await kortet(s); assert.strictEqual(await s.evaluate(() => document.querySelectorAll('[class*=pb-],[class*=rb-]').length), 0); await stang(s);
  }

  async function kasten() {      // riktiga kast från båten, i regn och med två fiskar: först pokalerna, sedan regnet
    const s = await oppna({ viewport: { width: 240, height: 400 } }, true);
    await s.evaluate(() => { Fiske.vantetid = () => .3; Haj.slump = () => ''; Saga.slump = () => null; Fiske.niva = () => 0; Fiske.antalFiskar = () => 2; pokaler(2); regn(1); SPEL.S.hink.length = 0; const ihop = Summabonus.ge; window.innan = {}; Summabonus.ge = l => { for (const f of l) innan[f.uid] = [f.pokal.utan, f.pris]; ihop(l); }; });      // innan = priset utan bonusar, och det innan de har slagits ihop
    await s.waitForFunction(() => { if (__bat.fiske.fas === 'sitter') document.getElementById('batKasta').click(); return __bat.fiske.fas === 'siktar'; }, null, { timeout: 15000, polling: 50 });
    await s.waitForFunction(() => __bat.fiske.fas === 'napp', null, { timeout: 15000, polling: 'raf' }); await s.evaluate(() => document.getElementById('batKasta').click());
    for (let i = 0; i < 2; i++) {
      await kortet(s); const v = await s.evaluate(async () => { const kort = document.querySelector('.fangst'), sett = []; while (!document.querySelector('.rb-lapp:last-child.rb-klar')) { const pa = [...document.querySelectorAll('.rb-pa')].pop(), t = pa ? pa.textContent.replace(/\u00a0/g, ' ') : ''; if (sett.at(-1) !== t) sett.push(t); await new Promise(requestAnimationFrame); } document.querySelector('#lager [data-a=behall]').click(); while (kort.isConnected) await new Promise(requestAnimationFrame); return { sett, f: SPEL.S.hink[0], innan: innan[SPEL.S.hink[0].uid] }; });
      assert.deepStrictEqual(v.sett.filter(t => t && t !== '+20 %'), ['+5 %', '+10 %', '+5 %', '+10 %', '+15 %'], 'pokalerna och sedan dropparna: ' + v.sett); assert.strictEqual(v.innan[1], Math.max(v.f.regn + 1, Math.round(v.f.regn * 1.2))); assert.strictEqual(v.f.pris, Math.max(v.innan[1] + 1, Math.round(v.innan[1] + v.innan[0] * .02)), 'två procent till för två bonusar'); assert(!('pokal' in v.f) && !('ihop' in v.f));
    }
  }

  async function trycken(del) {  // när man än trycker sparas och betalas hela värdet, och hela priset och procenten syns innan kortet försvinner
    const s = await oppna(); let fore = 0, mitt = 0, efter = 0; await s.evaluate(() => pokaler(3));
    for (const [i, ms, regnet] of [[0, 0], [1, 700], [0, 1500, 1], [1, 1750], [0, 2000], [1, 2250, 1], [0, 2500], [1, 2800], [0, 3300, 1], [1, 5200]].filter((_, j) => j % 2 === del)) {
      const pris = regnet ? 476 : 391, knapp = i ? 'salj' : 'behall'; await s.evaluate(r => r ? visa(469, 340, { regn: 391 }) : visa(391, 340), regnet);      // 469 + 2 % av 340
      await kortet(s);
      const r = await s.evaluate(async ([knapp, ms]) => {
        const bild = () => new Promise(requestAnimationFrame), t0 = performance.now(); while (performance.now() - t0 < ms) await bild();
        const kort = document.querySelector('.fangst'), bredd = kort.getBoundingClientRect().width, v = document.querySelector('.vtal'), varde = +v.dataset.varde, pa = !!document.querySelector('.rb-pa,.pb-pokal');
        document.querySelector(`#lager [data-a=${knapp}]`).click(); const direkt = sparat(); let hela = '';
        while (kort.isConnected && kort.getBoundingClientRect().width > bredd * .97) { hela = v.dataset.varde + [...document.querySelectorAll('.rb-pa')].map(l => l.textContent).join('') + document.querySelectorAll('.pb-pokal').length; await bild(); }
        while (!klar) await bild(); return { varde, pa, direkt, sedan: sparat(), hela: hela.replace(/\u00a0/g, ' ') };
      }, [knapp, ms]), ratt = knapp === 'behall' ? [String(pris), 0] : ['', pris];
      assert.deepStrictEqual(r.direkt, ratt, `${knapp} efter ${ms} ms`); assert.deepStrictEqual(r.sedan, ratt); assert.strictEqual(r.hela, `${pris}${regnet ? '+40 %' : '+15 %'}0`, `${knapp} efter ${ms} ms`); r.varde >= pris ? efter++ : r.pa ? mitt++ : fore++;
      assert.strictEqual(await s.evaluate(() => document.querySelectorAll('[class*=pb-],[class*=rb-]').length), 0, 'inget blir kvar');
    }
    return [fore, mitt, efter];
  }

  async function skarmar() {     // lapparna täcker varken ordet eller siffran, och pokalerna står på skärmen
    await Promise.all([[390, 760], [320, 568], [844, 390], [568, 260], [1024, 768]].map(async ([width, height]) => {
      const s = await oppna({ viewport: { width, height } });
      for (const [n, innan, utan, regn] of [[1, 6, 5, 0], [8, 17283949, 12345678, 0], [8, 1729, 1029, 1441]]) {
        const pris = await s.evaluate(([n, pris, utan, regn]) => { pokaler(n); return visa(pris, utan, { sp: 'svartmunnad_smorbult', ...(regn ? { regn } : {}) }); }, [n, innan, utan, regn]);
        await s.waitForFunction(n => document.querySelectorAll('.pb-pokal').length === n, n, { timeout: 20000, polling: 'raf' });
        const u = await s.evaluate(() => [...document.querySelectorAll('.pb-pokal')].map(p => [p.offsetLeft, p.offsetTop, p.offsetLeft + p.offsetWidth, p.offsetTop + p.offsetHeight])); for (const [x, y, x2, y2] of u) assert(x >= 0 && y >= -height * .05 && x2 <= width + 1 && y2 <= height, `pokalen ryms ${width}x${height}: ${[x, y, x2, y2]}`);
        await framme(s, pris); await s.waitForTimeout(700);
        const r = await s.evaluate(() => { const b = e => e.getBoundingClientRect().toJSON(), q = x => document.querySelector(x), l = [...document.querySelectorAll('.rb-pa:not(.rb-bort) .rb-plats')]; return { ruta: b(q('.varde')), ord: b(q('.rb-ord')), l: l.map(b), tal: b(q('.vtal')) }; }), vad = `${width}x${height}, ${n} pokaler, ${pris} kr: ${JSON.stringify(r)}`, sist = r.l[r.l.length - 1];
        r.l.forEach((l, i) => assert(l.left >= (i ? r.l[i - 1] : r.ord).right + .8, 'lapparna bredvid varandra ' + vad)); assert(r.ord.left >= r.ruta.left + 2 && sist.right <= r.ruta.right - 2 && sist.top >= r.ruta.top, 'i rutan ' + vad); assert(sist.bottom <= r.tal.top + r.tal.height * .2, 'ovanför siffran ' + vad);
        assert(Math.abs((r.ord.left + sist.right) - (r.ruta.left + r.ruta.right)) < 3, 'mitt i rutan ' + vad); assert.strictEqual(r.l.length, 1, 'en enda lapp till slut, även när det regnar (summabonus.js) ' + vad); await stang(s);
      }
    }));
  }

  async function lugnt() {       // mindre rörelse i telefonens inställningar: hela priset och lappen direkt
    const s = await oppna({ reducedMotion: 'reduce' }); await s.evaluate(() => { pokaler(3); visa(391, 340); }); await kortet(s);
    await s.waitForFunction(() => +document.querySelector('.vtal').dataset.varde === 391, null, { timeout: 4000 }); assert.deepStrictEqual([await lapparna(s), await s.evaluate(() => [!!document.querySelector('.rb-pa'), document.querySelectorAll('.pb-pokal').length])], [['+15 %'], [true, 0]]);
  }

  const vilka = process.argv[2], kor = f => !vilka || vilka === f.name;
  await Promise.all([fiskarna, kasten, lugnt].filter(kor).map(f => f()).concat(kor(trycken) ? Promise.all([trycken(0), trycken(1)]).then(([a, b]) => { const [fore, mitt, efter] = a.map((x, i) => x + b[i]); assert(fore > 1 && mitt > 1 && efter > 0, `${fore} tryck före pokalerna, ${mitt} under och ${efter} efter`); }) : []));
  if (kor(skarmar)) await skarmar();
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Pokalbonusen: alla prov går igenom');
})().catch(e => { console.error(e); process.exit(1); });
