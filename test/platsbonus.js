// Kontrollerar områdesbonusen (prototyp/platsbonus.js): riktiga kast i ett kustområde och på en guldplats ger 5 % mer värda fiskar, även flera på samma
// kast och en sagofisk, men inte i vanligt vatten eller från en boss. Kortet visar bonusen, även tillsammans med pokalerna, Lyckopriser och regn och en ny art (i alla 32 kombinationer, i tur och ordning), knapparna ger
// alltid hela värdet när man än trycker, och inget extra sparas. Alla världarnas områden har egna färger på dropparna.
// Kör: node test/platsbonus.js (behöver Playwright, cirka 3 min), eller bara en del, till exempel node test/platsbonus.js skarmar.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna(o = {}, { kartan, varld = '' } = {}) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 760 }, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));      // fisket och kortet är desamma utan 3D-vyn, men går mycket fortare här
    await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; });
    await s.goto(`http://localhost:${server.address().port}/${varld && '?varld=' + varld}`); await s.waitForFunction(() => window.Platsbonus && window.__bat && window.__bat.redo, null, { timeout: 30000 });
    await s.evaluate(() => {
      for (const a of window.ARTER) SPEL.S.idx[a.id] = { antal: 1, tyngst: 1e6, bast: 1, forst: 1, storlek: {}, look: {}, orig: {} }; SPEL.S.saga = Object.fromEntries(Saga.FISKAR.map(b => [b.id, { antal: 1, tyngst: 1e6, bast: 1, forst: 1 }]));      // inget är nytt (artbonus.js)
      Fiske.procentFran = 0; window.sparat = () => { const d = JSON.parse(localStorage['fiske-prototyp-v1']); return [d.hink.map(f => f.pris).join(), d.pengar]; };
      window.regn = r => { VADER.prova = { regn: r }; }; regn(0);
      window.visa = (pris, utan, mer) => { window.klar = false; SPEL.S.hink.length = 0; SPEL.S.pengar = 0; SPEL.spara(); const f = { uid: Date.now(), sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, t: 1, pris, vatten: { utan, sort: 'glodande' }, ...mer }; Summabonus.ge([f]); Fiske.visaFangst(f).then(() => { window.klar = true; }); return f.pris; };
    });
    if (!kartan) await s.click('#flikar [data-v=hinken]');
    return s;
  }
  const kortet = s => s.waitForFunction(() => document.querySelector('#lager [data-a=behall]')?.onclick, null, { timeout: 45000, polling: 'raf' });
  const framme = (s, pris) => s.waitForFunction(p => +document.querySelector('.vtal')?.dataset.varde === p && document.querySelector('.rb-lapp:last-child.rb-klar') && !document.querySelector('.vtal').style.transform, pris, { timeout: 25000 });
  const femMer = p => Math.max(p + 1, Math.round(p * 1.05));

  async function kasten() {      // riktiga kast från båten, med priset som fisken hade innan bonusen lades på
    const s = await oppna({ viewport: { width: 240, height: 400 } }, { kartan: true });
    await s.evaluate(() => {
      Fiske.vantetid = () => .3; Haj.slump = () => ''; Saga.slump = () => null; Fiske.niva = () => 0;
      Kuster.fast = true; for (const o of UPPLASNING.lista) (SPEL.S.omraden ||= {})[o.id] = 1;      // inget kommer av sig självt, och alla sjöar är öppna
      window.fore = []; const ge = Platsbonus.ge; Platsbonus.ge = (fiskar, plats) => { fore = fiskar.map(f => f.pris); ge(fiskar, plats); };
      window.sort = () => [...document.querySelectorAll('.pt-lapp')].map(l => [...l.classList].find(k => k.startsWith('plats-'))).join();
    });
    const kasta = async (antal = 1) => {
      await s.evaluate(n => { SPEL.S.hink.length = 0; SPEL.S.pengar = 0; Fiske.antalFiskar = () => n; }, antal);
      await s.waitForFunction(() => { if (__bat.fiske.fas === 'sitter') document.getElementById('batKasta').click(); return __bat.fiske.fas === 'siktar'; }, null, { timeout: 15000, polling: 50 });
      await s.waitForFunction(() => __bat.fiske.fas === 'napp', null, { timeout: 15000, polling: 'raf' }); await s.evaluate(() => document.getElementById('batKasta').click());
      const fiskar = [];
      for (let i = 0; i < antal; i++) { await kortet(s); const l = await s.evaluate(() => sort()); await s.evaluate(() => { window.kort = document.querySelector('.fangst'); document.querySelector('#lager [data-a=behall]').click(); }); await s.waitForFunction(() => !kort.isConnected, null, { timeout: 15000 }); fiskar.push({ ...await s.evaluate(i => ({ pris: SPEL.S.hink[0].pris, fore: fore[i], vatten: 'vatten' in SPEL.S.hink[0] }), i), lapp: l }); }
      return fiskar;
    };
    const vanlig = f => assert.deepStrictEqual([f.pris, f.lapp, f.vatten], [f.fore, '', false], 'ingen bonus i vanligt vatten'), mer = sort => f => assert.deepStrictEqual([f.pris, f.lapp, f.vatten], [femMer(f.fore), 'plats-' + sort, false], sort);
    // båten ligger i vanligt vatten. Inga andra områden får växa fram under provet
    const ligg = typ => s.evaluate(typ => {
      const b = __bat, K = Kuster; K.nu.length = Platser.ringar.length = 0; if (!typ) return true;
      const q = K.SORTER[typ] ? K.laggTill({ id: '5-' + typ, sort: typ, o: 'storsjon', str: 3, antal: 5, fran: 0, till: 9e15 }) : Platser.prova(typ, 7); q.syn = 1; b.bat.v = 0; const [x, y] = [b.bat.x, b.bat.y];
      for (const d of [280, 220, 340, 180, 400]) { [b.bat.x, b.bat.y] = [b.kam.x, b.kam.y] = K.punkt(q.S, q.c ?? q.S.mitt, d); const p = Platser.vid(b.bat.x, b.bat.y); if ((p.niva === typ || p.kust && p.kust.sort === typ) && b.kastSida() !== null) return true; } [b.bat.x, b.bat.y] = [x, y]; return false;
    }, typ);
    await ligg(''); (await kasta(2)).forEach(vanlig);
    for (const [typ, antal] of [['frusen', 3], ['guld', 1], ['diamant', 2], ['regnbage', 1]]) { assert(await ligg(typ), 'båten kan fiska i ' + typ); (await kasta(antal)).forEach(mer(typ)); }
    // en sagofisk som nappar i området får bonusen när den är uppe, men inte bossen som är på besök, fast båten ligger i området (bossbonusen är avstängd här, de provas ihop i test/bossbonus.js)
    await s.evaluate(() => { Bossbonus.ge = () => {}; });
    for (const saga of [true, false]) {
      await s.evaluate(saga => {
        SPEL.S.hink.length = 0; const nu = saga ? { saga: true, gast: true, boss: Saga.FISKAR[0] } : { boss: Boss.BOSSAR.storgadda, id: 'prov', niva: 1 };
        const steg = Boss.steg, tagen = Boss.tagen, visa = Object.getOwnPropertyDescriptor(Boss, 'nu'); Object.defineProperty(Boss, 'nu', { get: () => nu, configurable: true }); Boss.steg = () => true; Boss.tagen = () => { Object.defineProperty(Boss, 'nu', visa); Boss.steg = steg; Boss.tagen = tagen; };
        const p = Platser.vid(__bat.bat.x, __bat.bat.y); __bat.fiske.plats = saga ? p : { niva: 'boss', boss: true, tur: 1, storlek: 1, napp: 2.2 }; __bat.fiske.kast = { plats: 'boss', vantade: 0, tryckte: 0 }; __bat.fiske.fas = 'boss'; __bat.fiske.t = 0;
      }, saga);
      await kortet(s); const l = await s.evaluate(() => sort()); await s.evaluate(() => document.querySelector('#lager [data-a=behall]').click()); await s.waitForFunction(() => !document.querySelector('.fangst'), null, { timeout: 15000 });
      const [f, fore] = await s.evaluate(() => [SPEL.S.hink[0], window.fore[0]]); assert.deepStrictEqual([f.pris, l, f.vatten], [saga ? femMer(fore) : fore, saga ? 'plats-regnbage' : '', undefined], saga ? 'sagofisk' : 'boss');
    }
  }

  async function kort() {        // alla steg på lappen i tur och ordning, även med Lyckopriser och regn efteråt (då blir de en enda lapp till slut, summabonus.js), och en krona mer på den billigaste fisken
    const s = await oppna();
    assert.deepStrictEqual(await s.evaluate(() => [1, 3, 20, 340].map(pris => { const f = { pris }; Platsbonus.ge([f], { niva: 'guld' }); return f.pris; })), [2, 4, 21, 357]);
    assert.deepStrictEqual(await s.evaluate(() => [null, { niva: 'vanlig' }, { niva: 'event', tur: 3 }, { niva: 'boss', boss: true, kust: { sort: 'mork' } }, { niva: 'vanlig', kust: { sort: 'mork' } }, { niva: 'guld', kust: { sort: 'mork' } }].map(Platsbonus.vattnet)), ['', '', '', '', 'mork', 'guld']);
    for (const [innan, mer, sist, extra] of [[357, {}, ['+5 %'], 0], [514, { regn: 428, lycka: 357 }, ['+54 %'], 10]]) {
      const pris = await s.evaluate(([pris, mer]) => visa(pris, 340, mer), [innan, mer]); assert.strictEqual(pris, innan + extra); await kortet(s);
      const sett = await s.evaluate(async () => { const tal = document.querySelector('.pt-lapp .rb-tal'), sett = []; new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) sett.push(n.textContent.replace(/\u00a0/g, ' ')); }).observe(tal, { childList: true }); while (!document.querySelector('.rb-lapp:last-child.rb-klar')) await new Promise(requestAnimationFrame); return sett; });
      assert.deepStrictEqual(sett, ['+1 %', '+2 %', '+3 %', '+4 %', '+5 %'], 'en procent per droppe'); await framme(s, pris);
      assert.deepStrictEqual(await s.evaluate(() => [...document.querySelectorAll('.rb-lapp')].map(l => l.textContent.replace(/\u00a0/g, ' '))), sist);
      await s.waitForTimeout(1700); assert(await s.evaluate(() => { const r = document.querySelector('.varde').getBoundingClientRect(), v = document.querySelector('.pt-vatten>i').getBoundingClientRect(); return v.top > r.top + r.height * .8 && !document.querySelector('.pt-droppe,.pt-vata,.pt-skvatt') && !Platsbonus.igang; }), 'vattnet lägger sig i botten av rutan');
      await s.evaluate(() => document.querySelector('#lager [data-a=salj]').click()); await s.waitForFunction(() => klar, null, { timeout: 15000 }); assert(await s.evaluate(() => !/"vatten":/.test(localStorage['fiske-prototyp-v1'])), 'sparas inte');
    }
    await s.evaluate(() => visa(340, 340)); await kortet(s); assert.strictEqual(await s.evaluate(() => document.querySelectorAll('[class*=pt-],[class*=rb-]').length), 0, 'inget av det utan bonus');
  }

  async function trycken(del) {  // när man än trycker sparas och betalas hela värdet, och hela priset och +5 % syns innan kortet försvinner
    const s = await oppna(); let fore = 0, mitt = 0, efter = 0;
    for (const [i, ms, regnet] of [[0, 0], [1, 500, 1], [0, 1300], [1, 1800, 1], [0, 2050], [1, 2200], [0, 2400, 1], [1, 2650], [0, 3200], [1, 5000]].filter((_, j) => j % 2 === del)) {
      const pris = regnet ? 435 : 357, knapp = i ? 'salj' : 'behall'; await s.evaluate(r => r ? visa(428, 340, { regn: 357 }) : visa(357, 340), regnet);      // 428 + 2 % av 340
      await kortet(s);
      const r = await s.evaluate(async ([knapp, ms]) => {
        const bild = () => new Promise(requestAnimationFrame), t0 = performance.now(); while (performance.now() - t0 < ms) await bild();
        const kort = document.querySelector('.fangst'), bredd = kort.getBoundingClientRect().width, v = document.querySelector('.vtal'), varde = +v.dataset.varde, pa = !!document.querySelector('.rb-pa,.pt-droppe');
        document.querySelector(`#lager [data-a=${knapp}]`).click(); const direkt = sparat(); let hela = '';
        while (kort.isConnected && kort.getBoundingClientRect().width > bredd * .97) { hela = v.dataset.varde + [...document.querySelectorAll('.rb-pa')].map(l => l.textContent).join('') + document.querySelectorAll('.pt-droppe').length; await bild(); }
        while (!klar) await bild(); return { varde, pa, direkt, sedan: sparat(), hela: hela.replace(/\u00a0/g, ' ') };
      }, [knapp, ms]), ratt = knapp === 'behall' ? [String(pris), 0] : ['', pris];
      assert.deepStrictEqual(r.direkt, ratt, `${knapp} efter ${ms} ms`); assert.deepStrictEqual(r.sedan, ratt); assert.strictEqual(r.hela, `${pris}${regnet ? '+28 %' : '+5 %'}0`, `${knapp} efter ${ms} ms`); r.varde >= pris ? efter++ : r.pa ? mitt++ : fore++;
      assert.strictEqual(await s.evaluate(() => document.querySelectorAll('[class*=pt-],[class*=rb-]').length), 0, 'inget blir kvar');
    }
    return [fore, mitt, efter];
  }

  async function ihop() {        // alla 32 sätt som pokalerna, en ny art, området, Lyckopriser och regn kan gälla på samma fisk: var och en räknas på värdet efter de förra, i den ordningen, och två eller fler ger en procent till var
    await Promise.all([0, 1, 2, 3].map(async del => {
      const s = await oppna(); await s.evaluate(() => {
        const mer = LIVE.mer; window.lycka = false; LIVE.mer = k => k === 'lycka' && lycka ? 1.2 : mer(k);
        // en fisk från kroken till hinken, som i bat.js: rollCatch, området, Lyckopriser, regnet, och sist det extra för flera
        window.fanga = ([pokal, art, vatten, tur, blott]) => {
          SPEL.S.pokaler = pokal ? { [Samlingar.SJOAR[0].id]: 1, [Samlingar.SJOAR[1].id]: 2 } : {}; lycka = tur; regn(+blott); const f = Fiske.rollCatch(), steg = [f.pokal ? f.pokal.utan : f.pris]; if (pokal) steg.push(f.pris);
          for (const ge of [() => { if (!art) return; const e = SPEL.S.idx[f.sp]; delete SPEL.S.idx[f.sp]; Artbonus.ge([f]); SPEL.S.idx[f.sp] = e; }, () => Platsbonus.ge([f], vatten ? { niva: 'guld' } : null), () => Lycka.ge([f]), () => Regnbonus.ge([f], {})]) { const fore = f.pris; ge(); if (f.pris !== fore) steg.push(f.pris); } Summabonus.ge([f]); return { f, steg };
        };
      });
      for (let i = del; i < 32; i += 4) {
        const val = [1, 2, 4, 8, 16].map(b => !!(i & b)), namn = ['pokal', 'art', 'område', 'tärning', 'regn'].filter((_, j) => val[j]);
        const n = namn.length, medExtra = steg => n > 1 ? Math.max(steg.at(-1) + 1, Math.round(steg.at(-1) + steg[0] * .01 * n)) : steg.at(-1);
        const tal = await s.evaluate(val => Array.from({ length: 400 }, () => { const { f, steg } = fanga(val); return { steg, pris: f.pris }; }), val);
        for (const { steg, pris } of tal) {
          assert.strictEqual(steg.length, namn.length + 1, `${namn}: ${steg}`); assert.strictEqual(pris, medExtra(steg), `${namn}: ${steg} ${pris}`);
          namn.forEach((n, j) => { const [a, b] = [steg[j], steg[j + 1]], ggr = { pokal: 1.1, art: 2, område: 1.05, regn: 1.2 }[n]; assert(ggr ? b === Math.max(a + 1, Math.round(a * ggr)) : b > a && b >= Math.round(a * 1.05), `${namn}, ${n}: ${steg}`); });
        }
        const { steg } = await s.evaluate(val => { let x; do x = fanga(val); while (x.steg[0] < 100); SPEL.S.hink.length = 0; window.klar = false; Fiske.visaFangst(x.f).then(() => { window.klar = true; }); return { steg: x.steg }; }, val); await kortet(s);
        const r = await s.evaluate(async ([n, pris]) => {
          const bild = () => new Promise(requestAnimationFrame), v = document.querySelector('.vtal'), ordning = [], procent = () => [...document.querySelectorAll('.fakta .rb-tal')].map(t => parseInt(t.textContent.slice(1))); let fore = 0, sjonk = false, tal = [];
          while (n ? !document.querySelector('.rb-lapp:last-child.rb-klar') || v.style.transform || +v.dataset.varde !== pris : +v.dataset.varde !== pris) {
            const nu = +v.dataset.varde, sist = [...document.querySelectorAll('.rb-pa')].at(-1), vem = sist && !sist.matches('.su-lapp') && (sist.matches('.pb-lapp') ? 'pokal' : sist.matches('.ab-lapp') ? 'art' : sist.matches('.pt-lapp') ? 'område' : sist.matches('.ly-lapp') ? 'tärning' : 'regn');
            if (vem && ordning.at(-1) !== vem) ordning.push(vem); sjonk ||= nu < fore; fore = nu; if (vem) tal = procent(); await bild();      // .su-lapp = de har smält ihop till en enda (summabonus.js)
          }
          const summan = procent(); document.querySelector('#lager [data-a=behall]').click(); while (!klar) await bild(); const f = SPEL.S.hink[0];
          return { ordning, sjonk, tal, summan, pris: f.pris, extra: ['pokal', 'forsta', 'vatten', 'ihop'].filter(k => k in f) };
        }, [n, medExtra(steg)]), vad = `${namn}: ${steg} ${JSON.stringify(r)}`;
        assert.deepStrictEqual([r.ordning, r.sjonk, r.pris, r.extra], [namn, false, medExtra(steg), []], vad); assert.deepStrictEqual(r.tal, namn.map((n, j) => ({ pokal: 10, art: 100, område: 5, regn: 20 }[n] ?? Math.round((steg[j + 1] / steg[j] - 1) * 100))), vad); assert.deepStrictEqual(r.summan, n ? [Math.round((r.tal.reduce((x, p) => x * (1 + p / 100), 1) - 1) * 100) + (n > 1 ? n : 0)] : [], 'en enda procent till slut ' + vad);
      } await s.context().close();
    }));
  }

  async function allaFem() {    // ett riktigt kast i ett område i regn, med två pokaler, en ny art och Lyckopriser: pokalerna, samlarkortet, dropparna, tärningen och sist regnet, en i taget
    for (const tva of [[[390, 760], [320, 568]], [[430, 900], [844, 390]]]) await Promise.all(tva.map(async ([width, height]) => {      // två i taget: kartan i regn är tung att rita utan grafikkort
      const s = await oppna({ viewport: { width, height } }, { kartan: true });
      assert(await s.evaluate(() => {
        const mer = LIVE.mer; LIVE.mer = k => k === 'lycka' ? 1.2 : mer(k); Fiske.vantetid = () => .3; Haj.slump = () => ''; Saga.slump = () => null; Fiske.niva = () => 0; Fiske.antalFiskar = () => 1; Kuster.fast = true;
        SPEL.S.pokaler = Object.fromEntries(Samlingar.SJOAR.slice(0, 2).map((o, i) => [o.id, i + 1])); for (const o of UPPLASNING.lista) (SPEL.S.omraden ||= {})[o.id] = 1; regn(1); SPEL.S.hink.length = 0; SPEL.S.idx = {};
        const ihop = Summabonus.ge; window.innan = {}; Summabonus.ge = l => { for (const f of l) innan[f.uid] = [f.pokal.utan, f.pris]; ihop(l); };      // priset utan bonusar, och det innan de har slagits ihop
        const b = __bat, K = Kuster; K.nu.length = Platser.ringar.length = 0; const q = K.laggTill({ id: '5-frusen', sort: 'frusen', o: 'storsjon', str: 3, antal: 5, fran: 0, till: 9e15 }); q.syn = 1; b.bat.v = 0;
        return [280, 220, 340, 180, 400].some(d => { [b.bat.x, b.bat.y] = [b.kam.x, b.kam.y] = K.punkt(q.S, q.c ?? q.S.mitt, d); const p = Platser.vid(b.bat.x, b.bat.y); return p.kust && p.kust.sort === 'frusen' && b.kastSida() !== null; });
      }), 'båten kan fiska i området');
      await s.waitForFunction(() => { if (__bat.fiske.fas === 'sitter') document.getElementById('batKasta').click(); return __bat.fiske.fas === 'siktar'; }, null, { timeout: 15000, polling: 50 });
      await s.waitForFunction(() => __bat.fiske.fas === 'napp', null, { timeout: 15000, polling: 'raf' }); await s.evaluate(() => document.getElementById('batKasta').click()); await kortet(s);
      const r = await s.evaluate(async () => {
        const bild = () => new Promise(requestAnimationFrame), q = x => document.querySelector(x), ordning = [], ikoner = {}, fel = []; let fore = 0;
        const flyger = { pokal: '.pb-pokal', art: '.ab-kort,.ab-stjarna', område: '.pt-droppe', tärning: '.ly-tarning' }, namn = Object.keys(flyger);
        while (!q('.rb-lapp:last-child.rb-klar')) {
          const nu = +q('.vtal').dataset.varde, sist = [...document.querySelectorAll('.rb-pa')].at(-1), vem = !sist ? '' : sist.matches('.pb-lapp') ? 'pokal' : sist.matches('.ab-lapp') ? 'art' : sist.matches('.pt-lapp') ? 'område' : sist.matches('.ly-lapp') ? 'tärning' : 'regn';
          if (nu < fore) fel.push(`priset sjönk från ${fore} till ${nu}`); fore = nu;
          if (vem) {
            if (ordning.at(-1) !== vem) ordning.push(vem); (ikoner[vem] ||= new Set()).add(document.querySelectorAll('.rb-liten:not(.rb-bort)').length);
            for (const n of namn.slice(0, vem === 'regn' ? 4 : namn.indexOf(vem))) if (q(flyger[n])) fel.push(`${n} flyger när ${vem} har börjat`);
          }
          await bild();
        }
        const tal = () => [...document.querySelectorAll('.fakta .rb-tal')].map(t => parseInt(t.textContent.slice(1))), procent = tal(); while (!q('.su-lapp.rb-klar') || q('.vtal').style.transform) await bild(); const visas = +q('.vtal').dataset.varde, summan = tal();      // till sist smälter de ihop (summabonus.js)
        document.querySelector('#lager [data-a=behall]').click(); return { ordning, ikoner: Object.values(ikoner).map(i => i.size), fel, visas, f: SPEL.S.hink[0], innan: innan[SPEL.S.hink[0].uid], procent, summan };
      }), vad = `${width}x${height}: ${JSON.stringify(r)}`;
      assert.deepStrictEqual([r.ordning, r.fel], [['pokal', 'art', 'område', 'tärning', 'regn'], []], vad); assert.deepStrictEqual(r.ikoner, [1, 1, 1, 1, 1], 'ikonerna bredvid lappen kommer och går inte ' + vad); assert.strictEqual(r.visas, r.f.pris, vad);
      assert.strictEqual(r.innan[1], Math.max(r.f.regn + 1, Math.round(r.f.regn * 1.2)), vad); assert.strictEqual(r.f.pris, Math.max(r.innan[1] + 1, Math.round(r.innan[1] + r.innan[0] * .05)), 'en procent till för varje bonus ' + vad); assert(r.f.regn > r.f.lycka && !['pokal', 'forsta', 'vatten', 'ihop'].some(k => k in r.f), vad); assert.deepStrictEqual(r.procent, [10, 100, 5, Math.round((r.f.regn / r.f.lycka - 1) * 100), 20], vad); assert.deepStrictEqual(r.summan, [Math.round((1.1 * 2 * 1.05 * (1 + r.procent[3] / 100) * 1.2 - 1) * 100) + 5], vad); await s.context().close();
    }));
  }

  async function trycktAllaFem() {      // man trycker på knappen under pokalerna, samlarkortet, dropparna, tärningen, regnet eller efteråt: alltid hela värdet, och inget blir kvar
    await Promise.all([0, 1].map(async del => {
      const s = await oppna(), lista = await s.evaluate(() => { SPEL.S.pokaler = { [Samlingar.SJOAR[0].id]: 1, [Samlingar.SJOAR[1].id]: 2 }; const l = Samlingar.bonusar(); SPEL.S.pokaler = {}; return l; });
      for (const [i, ms] of [600, 1900, 2500, 3100, 3700, 4300, 4900, 5500, 6100, 6900, 7700, 9500].entries()) if (i % 2 === del) {
        await s.evaluate(lista => visa(998, 660, { regn: 832, lycka: 693, forsta: { utan: 330 }, pokal: { utan: 300, lista } }), lista); await kortet(s);
        const hela = await s.evaluate(async ms => {
          const bild = () => new Promise(requestAnimationFrame), t0 = performance.now(); while (performance.now() - t0 < ms) await bild(); const kort = document.querySelector('.fangst'), bredd = kort.getBoundingClientRect().width; document.querySelector('#lager [data-a=behall]').click(); const direkt = sparat().join(); let sist = '';
          while (kort.isConnected && kort.getBoundingClientRect().width > bredd * .97) { sist = document.querySelector('.vtal').dataset.varde + [...document.querySelectorAll('.rb-pa')].map(l => l.textContent).join('') + document.querySelectorAll('.pb-pokal,.ab-kort,.ab-stjarna,.pt-droppe,.ly-tarning,.rb-droppe').length; await bild(); } while (!klar) await bild(); return (direkt + ' ' + sist).replace(/\u00a0/g, ' ');
        }, ms); assert.strictEqual(hela, '1013,0 1013+238 %0', `tryck efter ${ms} ms`); assert.strictEqual(await s.evaluate(() => document.querySelectorAll('[class*=pt-],[class*=ab-],[class*=ly-],[class*=pb-],[class*=rb-]').length), 0, 'inget blir kvar');
      } await s.context().close();
    }));
  }

  async function skarmar() {     // lappen täcker varken ordet eller siffran, och dropparna faller från fisken till prisrutan utan att lämna skärmen
    await Promise.all([[390, 760], [320, 568], [844, 390], [568, 260], [1024, 768]].map(async ([width, height]) => {
      const s = await oppna({ viewport: { width, height } });
      for (const [pris, utan] of [[6, 5], [12962963, 12345678]]) {
        await s.evaluate(([pris, utan]) => visa(pris, utan, { sp: 'svartmunnad_smorbult' }), [pris, utan]); await s.waitForFunction(() => document.querySelector('.pt-droppe'), null, { timeout: 20000, polling: 'raf' });
        const spar = await s.evaluate(async () => { const ut = []; while (document.querySelector('.pt-droppe')) { for (const d of document.querySelectorAll('.pt-droppe')) { const r = d.getBoundingClientRect(); if (getComputedStyle(d).opacity > .5) ut.push([r.left + r.width / 2, r.top + r.height / 2].map(Math.round)); } await new Promise(requestAnimationFrame); } return ut; });
        assert(spar.length); for (const [x, y] of spar) assert(x > 0 && y > -20 && x < width && y < height, `droppen är på skärmen ${width}x${height}: ${x}, ${y}`);
        await framme(s, pris); await s.waitForTimeout(700);
        const r = await s.evaluate(() => { const b = q => document.querySelector(q).getBoundingClientRect().toJSON(); return { ruta: b('.varde'), ord: b('.rb-ord'), lapp: b('.rb-plats'), tal: b('.vtal') }; }), vad = `${width}x${height}, ${pris} kr: ${JSON.stringify(r)}`;
        assert(r.lapp.left >= r.ord.right + 1, 'lappen bredvid ordet ' + vad); assert(r.ord.left >= r.ruta.left + 2 && r.lapp.right <= r.ruta.right - 2 && r.lapp.top >= r.ruta.top, 'i rutan ' + vad); assert(r.lapp.bottom <= r.tal.top + r.tal.height * .2, 'ovanför siffran ' + vad);
        await s.evaluate(() => document.querySelector('#lager [data-a=behall]').click()); await s.waitForFunction(() => klar, null, { timeout: 15000 });
      }
    }));
  }

  async function varldar() {     // alla sorters vatten har egna färger i alla världar, och texten på lappen går att läsa
    await Promise.all(['', 'nordamerika', 'amazonas', 'afrika', 'korallhavet', 'urtiden'].map(async varld => {
      const s = await oppna({}, { varld }), r = await s.evaluate(() => [...Object.keys(Kuster.SORTER), 'guld', 'diamant'].map(sort => {
        const e = document.createElement('i'); e.className = 'plats-' + sort; document.body.append(e); const c = getComputedStyle(e), v = k => c.getPropertyValue(k).trim(), ut = [sort, ...['--kf', '--km', '--kt', '--kg', '--ks', '--kb'].map(v)];
        const lapp = document.createElement('span'); lapp.className = 'pt-lapp plats-' + sort + (Platsbonus.svag(e) ? ' pt-mork' : ''); lapp.innerHTML = '<span class="rb-plats"></span>'; document.body.append(lapp);
        const p = getComputedStyle(lapp.firstChild), ljus = f => { const [r, g, b] = f.match(/[\d.]+/g).map(x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b + .05; }, [a, b] = [ljus(p.color), ljus(p.backgroundColor)]; e.remove(); lapp.remove(); return [...ut, Math.max(a, b) / Math.min(a, b)];
      }));
      assert.strictEqual(r.length, 20); for (const x of r) { assert(x.slice(0, 7).every(Boolean), `${varld} ${x}`); assert(x[7] >= 3.6, `texten syns på lappen från ${x[0]} i ${varld || 'norden'}: ${x[7]}`); } assert.strictEqual(new Set(r.map(x => x[1] + x[6])).size, 20, 'alla ser olika ut i ' + varld);
    }));
  }

  async function lugnt() {       // mindre rörelse i telefonens inställningar: hela priset och lappen direkt
    const s = await oppna({ reducedMotion: 'reduce' }); await s.evaluate(() => visa(24, 22)); await kortet(s);
    await s.waitForFunction(() => +document.querySelector('.vtal').dataset.varde === 24, null, { timeout: 4000 }); assert.deepStrictEqual(await s.evaluate(() => [document.querySelector('.pt-lapp.rb-pa')?.textContent.replace(/\u00a0/g, ' '), document.querySelectorAll('.pt-droppe,.pt-vata').length]), ['+5 %', 0]);
  }

  const DELAR = { kasten, kort, trycken: async () => { const [a, b] = await Promise.all([trycken(0), trycken(1)]), [fore, mitt, efter] = a.map((x, i) => x + b[i]); assert(fore > 1 && mitt > 1 && efter > 0, `${fore} tryck före dropparna, ${mitt} under och ${efter} efter`); }, lugnt, skarmar, varldar, ihop, allaFem, trycktAllaFem }, bara = process.argv[2];
  if (bara) await DELAR[bara](); else { await Promise.all([kasten(), kort(), DELAR.trycken(), lugnt()]); await ihop(); await allaFem(); await Promise.all([trycktAllaFem(), skarmar()]); await varldar(); }
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Områdesbonusen: alla prov går igenom');
})().catch(e => { console.error(e); process.exit(1); });
