// Kontrollerar att bonusarna smälter ihop till en enda procent på fångstkortet (prototyp/summabonus.js) och ger en procent till var: hoppet kommer när de har smält
// ihop, totalen stämmer med priset, det börjar först när den sista bonusen är klar, en ensam bonus rörs inte, knapparna ger alltid hela värdet och visar totalen
// när man än trycker, allt ryms på alla skärmar, och lappen får rätt utseende och effekter efter hur stor procenten är.
// Kör: node test/summabonus.js (behöver Playwright, cirka 2 min), eller en del i taget: node test/summabonus.js trycken
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [], wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna(o = {}) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 760 }, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack)); await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; });
    await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));      // kortet är detsamma utan 3D-vyn, men går mycket fortare här
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Summabonus && window.__bat && window.__bat.redo, null, { timeout: 30000 });
    await s.evaluate(() => {
      for (const a of window.ARTER) SPEL.S.idx[a.id] = { antal: 1, tyngst: 1e6, bast: 1, forst: 1, storlek: {}, look: {}, orig: {} };
      VADER.prova = { regn: 0 }; Fiske.procentFran = 0; window.sparat = () => { const d = JSON.parse(localStorage['fiske-prototyp-v1']); return [d.hink.map(f => f.pris).join(), d.pengar]; };
      // en fisk med bonusar: utan = priset utan dem, p = antal pokaler, u = antal köpta saker (delbart med 3, högst 15), n = ny art, o = områdets sort, l = Lyckopriser i procent, r = regn. Svaret är priset, och priset innan de slås ihop
      window.visa = (utan, { p, u, n, o, l, r } = {}, mer) => {
        const f = { uid: Date.now(), sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, t: 1, pris: utan, ...mer }, upp = x => { f.pris = Math.max(f.pris + 1, Math.round(f.pris * x)); };
        if (p) { SPEL.S.pokaler = Object.fromEntries(Samlingar.SJOAR.slice(0, p).map((o, i) => [o.id, i + 1])); f.pokal = { utan, lista: Samlingar.bonusar() }; SPEL.S.pokaler = {}; upp(1 + .05 * p); } if (u) { const U = UTRUSTNING; SPEL.S.utr.ager = [U.spon, U.beten, U.batar].flatMap(l => l.slice(0, u / 3 + 1)).map(x => x.id); f.utrustning = { utan: f.pris, lista: Utrustningsbonus.lista() }; upp(1 + .005 * u); } if (n) { f.forsta = { utan: f.pris }; upp(1 + Artbonus.BONUS); } if (o) { f.vatten = { utan: f.pris, sort: o }; upp(1.05); } if (l) { f.lycka = f.pris; upp(1 + l / 100); } if (r) { f.regn = f.pris; upp(1.2); } Summabonus.ge([f]); const innan = f.ihop ? f.ihop.utan : f.pris;
        SPEL.S.hink.length = 0; SPEL.S.pengar = 0; SPEL.spara(); window.klar = false; Fiske.visaFangst(f).then(() => { window.klar = true; }); return [f.pris, innan];
      };
      window.bild = () => new Promise(requestAnimationFrame); window.lappar = () => [...document.querySelectorAll('.fakta .rb-pa')].map(l => l.textContent.replace(/\u00a0/g, ' '));
      window.losa = () => document.querySelectorAll('.su-los,.su-sken,.su-stralar,.su-skymning').length;
    });
    await s.click('#flikar [data-v=hinken]'); return s;
  }
  const kortet = s => s.waitForFunction(() => document.querySelector('#lager [data-a=behall]')?.onclick, null, { timeout: 20000, polling: 'raf' }), rester = s => s.evaluate(() => document.querySelectorAll('[class*=su-],[class*=rb-],[class*=pb-],[class*=pt-],[class*=ly-]').length);
  const stang = async s => { await s.evaluate(() => document.querySelector('#lager [data-a=behall]').click()); await s.waitForFunction(() => klar, null, { timeout: 15000 }); assert.strictEqual(await rester(s), 0, 'inget blir kvar'); };

  async function priset() {      // en procent av priset utan bonusar för varje bonus, minst en krona, och bara när de är två eller fler. Alla pokalerna är en bonus
    const s = await oppna(), r = await s.evaluate(() => {
      const u = undefined, ut = [[1000], [1100, { utan: 1000 }], [1200, u, u, 1000], [1320, { utan: 1000 }, u, u, 1100], [1386, { utan: 1000 }, { utan: 1100 }, u, 1155], [1440, u, u, 1000, 1200], [1885, { utan: 1000 }, { utan: 1100 }, 1155, 1571], [3, { utan: 1 }, u, u, 2],
        [1130, u, u, u, u, { utan: 1000 }], [1356, u, u, u, 1130, { utan: 1000 }], [1492, { utan: 1000 }, u, u, 1243, { utan: 1100 }]].map(([pris, pokal, vatten, lycka, regn, utrustning]) => ({ pris, pokal, vatten, lycka, regn, utrustning }));      // utrustningen räknas med men får dem inte att slås ihop
      Summabonus.ge(ut); return ut.map(f => [f.pris, f.ihop && f.ihop.utan]);
    }), inget = await s.evaluate(() => undefined);
    assert.deepStrictEqual(r, [[1000, inget], [1100, inget], [1200, inget], [1340, 1320], [1416, 1386], [1460, 1440], [1925, 1885], [4, 3], [1130, inget], [1356, inget], [1522, 1492]]); await s.context().close();
  }
  async function totalen() {     // två till sex bonusar blir en enda, som hoppar en procent för varje och stämmer med hur mycket priset har stigit. En ensam bonus är som förut
    for (const nu of [[[1000, { p: 2, l: 9, r: 1 }, '+47 %'], [1000, { p: 2, o: 'guld', l: 36, r: 1 }, '+92 %'], [1000, { p: 1, r: 1 }, '+28 %'], [1000, { l: 50, r: 1 }, '+82 %'], [1000, { p: 8, l: 200 }, '+322 %'], [1, { p: 1, r: 1 }, '+28 %']], [[1000, { p: 2, n: 1, o: 'guld', l: 36, r: 1 }, '+282 %'], [1000, { n: 1, r: 1 }, '+142 %'], [1000, { p: 1, n: 1 }, '+112 %'], [1000, { p: 2, u: 9, l: 9, r: 1 }, '+54 %'], [1000, { p: 2, u: 15, n: 1, o: 'guld', l: 36, r: 1 }, '+311 %']]]) await Promise.all(nu.map(async ([utan, b, ska]) => {
      const s = await oppna(), [pris, innan] = await s.evaluate(([u, b]) => visa(u, b), [utan, b]), antal = Object.keys(b).length, vad = `${utan} kr ${JSON.stringify(b)}`; await kortet(s);
      const r = await s.evaluate(async innan => {
        const fel = [], sett = [], hopp = []; let flest = 0, sist = 0; const q = x => document.querySelector(x);
        while (!q('.su-lapp.rb-klar')) {
          const n = document.querySelectorAll('.su-los:not(.su-summa)').length, stor = q('.su-summa');
          if (n && !flest) { if (+q('.vtal').dataset.varde !== innan) fel.push('började innan priset var framme'); if (q('.pb-pokal,.ub-duk,.ab-kort,.pt-droppe,.ly-tarning,.rb-droppe')) fel.push('började innan den sista bonusen var klar'); sett.push(...[...document.querySelectorAll('.su-los:not(.su-summa)')].map(l => l.textContent.replace(/\u00a0/g, ' '))); }
          flest = Math.max(flest, n); if (stor && stor.style.visibility !== 'hidden') { if (n) fel.push('lapparna är kvar bredvid totalen'); const p = parseInt(stor.textContent.replace(/\D/g, '')); if (p !== sist) hopp.push(p); sist = p; if (+q('.vtal').dataset.varde !== innan && !q('.su-lapp.rb-klar')) fel.push('priset steg innan totalen hade slagit ner'); }
          await bild();
        }
        const direkt = [lappar(), losa()]; while (q('.vtal').style.transform) await bild(); return { fel, sett, hopp, flest, direkt, varde: +q('.vtal').dataset.varde, skal: q('.su-lapp').getAttribute('aria-label') };
      }, innan);
      assert.deepStrictEqual([r.fel, r.flest, r.direkt, r.varde], [[], antal, [[ska], 0], pris], `${vad}: ${JSON.stringify(r)}`); assert(r.skal.startsWith(ska.slice(1, -2) + ' procent'), r.skal);
      const forst = Math.round((r.sett.reduce((x, t) => x * (1 + parseFloat(t.slice(1).replace(',', '.')) / 100), 1) - 1) * 100); assert.deepStrictEqual(r.hopp, Array.from({ length: antal + 1 }, (_, i) => forst + i), `${vad}: en procent till för varje bonus, ${r.sett}`); assert.strictEqual(`+${forst + antal} %`, ska); if (utan > 1) assert(Math.abs(pris / utan - 1 - parseInt(ska.slice(1)) / 100) < .006, `${vad}: priset steg ${pris / utan - 1}`);
      await stang(s); await s.context().close();
    }));
    const s = await oppna(); for (const [b, ska] of [[{ r: 1 }, ['+20 %']], [{ p: 2 }, ['+10 %']], [{ u: 15 }, ['+7,5 %']], [{ u: 15, r: 1 }, ['+7,5 %', '+20 %']], [{}, []]]) {
      const [pris] = await s.evaluate(b => visa(100, b), b); await kortet(s); await s.waitForFunction(p => +document.querySelector('.vtal').dataset.varde === p && !document.querySelector('.vtal').style.transform, pris, { timeout: 15000 }); await s.waitForTimeout(500);
      assert.deepStrictEqual(await s.evaluate(() => [lappar(), document.querySelectorAll('[class*=su-]').length]), [ska, 0], 'en ensam bonus rörs inte, och inte en ensam med utrustningen'); await stang(s);
    } await s.context().close();
  }
  async function trycken() {     // ms = så långt in i förvandlingen man trycker, minus = så långt innan den börjar (räknat från att priset är framme)
    await Promise.all([0, 1, 2].map(async del => {
      const s = await oppna();
      for (const [i, ms] of [-1, -200, 0, 200, 500, 800, 1100, 1350, 1560, 1700, 2200, 4200].entries()) if (i % 3 === del) {
        const knapp = i % 2 ? 'salj' : 'behall', [pris, innan] = await s.evaluate(() => visa(300, { p: 1, l: 20, r: 1 })); await kortet(s);
        const r = await s.evaluate(async ([knapp, ms, innan]) => {
          const q = x => document.querySelector(x), v = q('.vtal'), kort = q('.fangst'), bredd = kort.getBoundingClientRect().width; if (ms === -1) while (!q('.pb-lapp.rb-pa')) await bild(); else if (ms < 0) { while (+v.dataset.varde !== innan) await bild(); } else while (!losa()) await bild();
          const t0 = performance.now(); while (performance.now() - t0 < Math.max(0, ms)) await bild();
          q(`#lager [data-a=${knapp}]`).click(); const direkt = sparat(), t1 = performance.now(); let hela = ''; while (kort.isConnected && kort.getBoundingClientRect().width > bredd * .97) { hela = v.dataset.varde + lappar().join('') + ' ' + losa(); await bild(); }
          const stod = performance.now() - t1; while (!klar) await bild(); return { direkt, sedan: sparat(), hela, stod };
        }, [knapp, ms, innan]), ratt = knapp === 'behall' ? [String(pris), 0] : ['', pris];
        assert.deepStrictEqual([r.direkt, r.sedan, r.hela], [ratt, ratt, `${pris}+54 % 0`], `${knapp} efter ${ms} ms`); if (ms < 4200) assert(r.stod > 400, `totalen syns bara ${r.stod} ms (tryck efter ${ms} ms)`); assert.strictEqual(await rester(s), 0, 'inget blir kvar');
      } await s.context().close();
    }));
  }
  async function skarmar() {     // lapparna i ringen är på skärmen och täcker inte varandra, och till slut står ordet och totalen bredvid varandra mitt i rutan
    await Promise.all([[390, 760], [320, 568], [844, 390], [568, 260], [1024, 768]].map(async ([width, height]) => {
      const s = await oppna({ viewport: { width, height } });
      for (const [utan, b] of [[5, { p: 1, r: 1 }], [4123, { p: 3, n: 1, o: 'glodande', l: 20, r: 1 }], [5123456, { p: 8, o: 'frusen', l: 128, r: 1 }], [5123456, { p: 8, n: 1, o: 'frusen', l: 128, r: 1 }], [5123456, { p: 8, u: 15, n: 1, o: 'frusen', l: 128, r: 1 }]]) {
        const [pris] = await s.evaluate(([u, b]) => visa(u, b, { sp: 'svartmunnad_smorbult' }), [utan, b]), n = Object.keys(b).length; await kortet(s);
        const ring = await s.evaluate(async n => { while (!losa()) await bild(); const t0 = performance.now(); while (performance.now() - t0 < 400 + 45 * n) await bild();      // alla har landat och ringen står still
          return [...document.querySelectorAll('.su-los:not(.su-summa) .rb-plats')].map(l => l.getBoundingClientRect().toJSON()); }, n), vad = `${width}x${height}, ${pris} kr: `;
        assert.strictEqual(ring.length, n); ring.forEach((a, i) => { assert(a.left >= 0 && a.right <= width && a.top >= 0 && a.bottom <= height, 'på skärmen ' + vad + JSON.stringify(a)); for (const c of ring.slice(i + 1)) assert(a.right <= c.left || c.right <= a.left || a.bottom <= c.top || c.bottom <= a.top, 'lapparna täcker varandra ' + vad + JSON.stringify([a, c])); });
        await s.waitForFunction(() => document.querySelector('.su-lapp.rb-klar') && !document.querySelector('.vtal').style.transform, null, { timeout: 15000 }); await s.waitForTimeout(500);
        const r = await s.evaluate(() => { const b = q => document.querySelector(q).getBoundingClientRect().toJSON(); return { ruta: b('.varde'), ord: b('.rb-ord'), lapp: b('.su-lapp .rb-plats'), tal: b('.vtal') }; }), allt = vad + JSON.stringify(r);
        assert(r.lapp.left >= r.ord.right + 1, 'bredvid ordet ' + allt); assert(r.ord.left >= r.ruta.left + 2 && r.lapp.right <= r.ruta.right - 2 && r.lapp.top >= r.ruta.top, 'i rutan ' + allt); assert(r.lapp.bottom <= r.tal.top + r.tal.height * .2, 'ovanför siffran ' + allt); assert(Math.abs((r.ord.left + r.lapp.right) - (r.ruta.left + r.ruta.right)) < 3, 'mitt i rutan ' + allt);
        await stang(s);
      } await s.context().close();
    }));
  }
  async function lugnt() {       // mindre rörelse i telefonens inställningar: totalen direkt, inget flyger
    const s = await oppna({ reducedMotion: 'reduce' }), [pris] = await s.evaluate(() => visa(20, { p: 2, r: 1 })); await kortet(s); await s.waitForFunction(p => +document.querySelector('.vtal').dataset.varde === p, pris, { timeout: 4000 });
    assert.deepStrictEqual(await s.evaluate(() => [lappar(), losa()]), [['+34 %'], 0]); await stang(s); await s.context().close();
  }

  async function nivaer() {      // lappen har rätt utseende från början, så den är bara grön när procenten är liten. Ett hopp kan ta den över en gräns, och trycker man mitt i allt städas det bort
    await Promise.all([[{ p: 1, o: 'guld' }, 12, [0], ''], [{ p: 2, l: 9, r: 1 }, 47, [1], ''], [{ p: 7, r: 1 }, 64, [2], ''], [{ p: 8, o: 'guld', r: 1 }, 79, [3], 'stralar'], [{ p: 8, l: 36, r: 1 }, 131, [4], 'stralar skymning'], [{ l: 23, r: 1 }, 50, [1, 2], '']].map(async ([b, ska, nivaer, effekter]) => {
      const s = await oppna(), vad = JSON.stringify(b); if (ska === 12) assert.deepStrictEqual(await s.evaluate(() => [0, 29, 30, 49, 50, 74, 75, 99, 100, 527].map(Summabonus.niva)), [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
      await s.evaluate(b => visa(1000, b), b); await kortet(s);
      const r = await s.evaluate(async () => {
        const q = x => document.querySelector(x), vilken = l => +(l.className.match(/su-n(\d)/) || [])[1], steg = [], sett = new Set();
        while (!q('.su-lapp.rb-klar')) { const l = q('.su-summa .rb-lapp'); if (l && l.parentNode.style.visibility !== 'hidden') { const x = [vilken(l), parseInt(l.textContent.replace(/\D/g, ''))]; if (String(steg.at(-1)) !== String(x)) steg.push(x); } for (const e of ['stralar', 'skymning']) if (q('.su-' + e)) sett.add(e); await bild(); }
        return { steg, sett: ['stralar', 'skymning'].filter(e => sett.has(e)).join(' '), slut: vilken(q('.su-lapp')), kvar: losa(), igang: Summabonus.igang };
      }), utseenden = [...new Set(r.steg.map(x => x[0]))], niva = nivaer.at(-1);
      assert.deepStrictEqual([utseenden, r.sett, r.slut, r.kvar, r.igang], [nivaer, effekter, niva, 0, false], `${vad}: ${JSON.stringify(r)}`); assert.strictEqual(r.steg.at(-1)[1], ska, vad);
      assert.strictEqual(r.steg.length, Object.keys(b).length + 1, `${vad}: varje procent syns`); for (const [n, p] of r.steg) assert.strictEqual(n, await s.evaluate(p => Summabonus.niva(p), p), `${vad}: utseendet stämmer med ${p} %`); await stang(s);
      if (niva === 4) for (const ms of [1300, 1700, 2300, 2900]) {
        const [pris] = await s.evaluate(b => visa(1000, b), b); await kortet(s);
        assert.deepStrictEqual(await s.evaluate(async ms => { while (!losa()) await bild(); const t0 = performance.now(); while (performance.now() - t0 < ms) await bild(); document.querySelector('#lager [data-a=salj]').click(); await bild(); const kvar = losa(), n = document.querySelector('.su-lapp').className.includes('su-n4'); while (!klar) await bild(); return [kvar, n, sparat()[1]]; }, ms), [0, true, pris], `tryck efter ${ms} ms`); assert.strictEqual(await rester(s), 0, 'inget blir kvar');
      }
      await s.context().close();
    }));
  }

  const vilka = process.argv[2]; for (const d of [[totalen, priset], [trycken, lugnt], [skarmar], [nivaer]]) await Promise.all(d.filter(f => !vilka || vilka === f.name).map(f => f()));
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('En enda procent: alla prov går igenom');
})().catch(e => { console.error(e); process.exit(1); });
