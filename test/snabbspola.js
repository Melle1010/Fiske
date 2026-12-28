// Kontrollerar att ett tryck någonstans på skärmen spelar uppräkningen på fångstkortet 3,5 gånger så fort (prototyp/kortklocka.js): alla hopp och bonusar
// spelas fortfarande, priset, vikten och procenten blir rätt, kortet ligger kvar, inget sparas eller säljs, och sedan går det att välja Behåll eller Sälj som
// vanligt. Ett tryck till medan det går fort hoppar över resten: allt är framme i samma ögonblick. När hela priset är framme, och på nästa kort, är farten
// vanlig igen. Trycken innan kortet har landat (det som drog upp fisken, eller som stängde kortet före) räknas inte.
// Kör: node test/snabbspola.js (behöver Playwright, cirka 3 min), eller en del i taget: node test/snabbspola.js bonusar (delar: priset, bonusar, skippa, tidigt, kastet, knappen, lugnt).
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [], wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna(o = {}, kartan) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; });      // annars går spelet till helskärm vid första trycket (helskarm.js)
    await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));      // kortet är detsamma utan 3D-vyn, men går mycket fortare här
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Summabonus && window.__bat && window.__bat.redo, null, { timeout: 30000 });
    if (!kartan) await s.click('#flikar [data-v=hinken]');      // kartan ritas inte i den här fliken, så proven går fortare
    await s.evaluate(() => {
      for (const a of window.ARTER) SPEL.S.idx[a.id] = { antal: 1, tyngst: 1e6, bast: 1, forst: 1, storlek: {}, look: {}, orig: {} };
      VADER.prova = { regn: 0 }; window.q = x => document.querySelector(x); window.bild = () => new Promise(requestAnimationFrame);
      Fiske.procentFran = 0; window.sparat = () => { const d = JSON.parse(localStorage['fiske-prototyp-v1']); return [d.hink.map(f => f.pris).join(), d.pengar]; };
      window.visat = vad => { const h = [...document.querySelectorAll(vad + ' .siffra')].map(x => +x.style.getPropertyValue('--y')); return h.length && h.every(y => Math.abs(y - Math.round(y)) < .001) ? +h.map(y => Math.round(y) % 10).join('') : null; };      // bara när hjulen står stilla
      window.lappar = () => [...document.querySelectorAll('.fakta .rb-pa')].map(l => l.textContent.replace(/\u00a0/g, ' ')).join();
      window.losa = () => document.querySelectorAll('.su-los,.su-sken,.pb-pokal,.ub-duk,.ab-kort,.ab-stjarna,.ab-sken,.pt-droppe,.ly-tarning,.rb-droppe,.bb-stor,.bb-duk').length;      // det som flyger på väg till prisrutan
      // en fisk med bonusar: utan = priset utan dem, p = antal pokaler, u = antal köpta saker (delbart med 3, högst 15), a = ny art, o = områdets sort, l = Lyckopriser i procent, r = regn, b = bossbonusen i procent. Svaret är priset
      window.visa = (utan, { p, u, a, o, l, r, b } = {}, mer) => {
        const f = { uid: Date.now(), sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 3.4, t: 1, pris: utan, ...mer }, upp = x => { f.pris = Math.max(f.pris + 1, Math.round(f.pris * x)); };
        if (p) { SPEL.S.pokaler = Object.fromEntries(Samlingar.SJOAR.slice(0, p).map((o, i) => [o.id, i + 1])); f.pokal = { utan, lista: Samlingar.bonusar() }; SPEL.S.pokaler = {}; upp(1 + .05 * p); } if (u) { const U = UTRUSTNING; SPEL.S.utr.ager = [U.spon, U.beten, U.batar].flatMap(l => l.slice(0, u / 3 + 1)).map(x => x.id); f.utrustning = { utan: f.pris, lista: Utrustningsbonus.lista() }; upp(1 + .005 * u); } if (a) { f.forsta = { utan: f.pris }; upp(1 + Artbonus.BONUS); } if (o) { f.vatten = { utan: f.pris, sort: o }; upp(1.05); } if (l) { f.lycka = f.pris; upp(1 + l / 100); } if (r) { f.regn = f.pris; upp(1.2); } if (b) { f.bossbonus = { utan: f.pris, procent: b }; upp(1 + b / 100); } Summabonus.ge([f]);
        SPEL.S.hink.length = 0; SPEL.S.pengar = 0; SPEL.spara(); window.klar = false; Fiske.visaFangst(f).then(() => { window.klar = true; }); return f.pris;
      };
    });
    return s;
  }
  const landat = s => s.waitForFunction(() => q('#lager [data-a=behall]')?.onclick, null, { timeout: 20000, polling: 'raf' });
  // följer kortet tills hela priset är framme, och en stund till: hur länge det dröjde, vilka tal och animationer som syntes på vägen, och hur det ser ut till slut
  const folj = (s, pris, efter = 1100) => s.evaluate(async ([pris, efter]) => {
    const t0 = performance.now(), tal = [], sett = new Set(), v = q('.vtal'); let framme = null, sjonk = false;
    while (framme === null || performance.now() - t0 - framme < efter) {
      await bild(); const n = +v.dataset.varde; if (n !== tal.at(-1)) { if (n < tal.at(-1)) sjonk = true; tal.push(n); }
      for (const k of ['pb-pokal', 'ub-duk', 'ab-kort', 'pt-droppe', 'ly-tarning', 'rb-droppe', 'bb-stor', 'su-los', 'su-summa']) if (q('.' + k)) sett.add(k); if (framme === null && visat('.vtal') === pris) framme = performance.now() - t0; if (performance.now() - t0 > 20000) break;
    }
    const ur = [KORTKLOCKA.performance.now(), performance.now()]; await new Promise(r => setTimeout(r, 200)); const fart = (KORTKLOCKA.performance.now() - ur[0]) / (performance.now() - ur[1]);
    return { framme, antal: tal.length, sjonk, sett: [...sett], sist: [visat('.vtal'), visat('.vikttal'), lappar(), losa(), v.style.transform], vanlig: Math.abs(fart - 1) < .05 && q('.fangst-skym').getAnimations({ subtree: true }).every(a => a.playbackRate === 1), sparat: sparat(), kvar: !!q('.fangst') && !klar };
  }, [pris, efter]);
  async function valj(s, knapp, pris) {      // knapparna fungerar som vanligt efteråt, och kortet väntar inte i onödan
    const r = await s.evaluate(async knapp => { const kort = q('.fangst'), bredd = kort.getBoundingClientRect().width, t0 = performance.now(); q(`#lager [data-a=${knapp}]`).click(); const direkt = sparat(); while (kort.isConnected && kort.getBoundingClientRect().width > bredd * .97) await bild(); const lamnar = performance.now() - t0; while (!klar) await bild(); return { direkt, lamnar, rester: document.querySelectorAll('#lager > *').length }; }, knapp);
    assert.deepStrictEqual([r.direkt, r.rester], [knapp === 'behall' ? [String(pris), 0] : ['', pris], 0]); return r.lamnar;
  }
  // rutorna att trycka på: bredvid kortet, på fisken, på priset och på namnet
  const STALLEN = { bredvid: s => s.touchscreen.tap(6, 6), fisken: s => s.tap('.fangst .fv'), priset: s => s.tap('.fangst .varde', { force: true }), namnet: s => s.tap('.fangst h3') };

  async function priset() {      // när man än trycker, och var man än trycker
    await Promise.all([['bredvid', 'fisken'], ['priset', 'namnet']].map(async stallen => {
      const s = await oppna(); let nr = 0;
      for (const pris of [2300, 64000]) {
        await s.evaluate(p => visa(p), pris); await landat(s); const hela = (await folj(s, pris)).framme; await valj(s, 'behall', pris);      // så lång tid tar det utan tryck
        for (const stalle of stallen) for (const ms of [30, 700, 1400]) {
          const knapp = nr++ % 2 ? 'salj' : 'behall', vad = `${pris} kr, ${stalle} efter ${ms} ms`; await s.evaluate(p => visa(p), pris); await landat(s); await s.waitForTimeout(ms); assert.notStrictEqual(await s.evaluate(() => visat('.vtal')), pris, vad + ': räknas fortfarande upp');
          await STALLEN[stalle](s); const r = await folj(s, pris), allt = `${vad} (${Math.round(hela)} ms utan tryck): ${JSON.stringify(r)}`, vantat = (hela - ms) / 3.5;
          assert(r.framme < vantat + 260, 'fortare ' + allt); assert(r.framme > vantat * .4 && r.antal > 3 && !r.sjonk, 'men det syns att det räknas upp ' + allt); assert.deepStrictEqual([r.sist, r.vanlig, r.sparat, r.kvar], [[pris, 34, '', 0, ''], true, ['', 0], true], allt);
          await STALLEN[stalle](s); await s.waitForTimeout(100); assert.deepStrictEqual(await s.evaluate(() => [visat('.vtal'), q('.vtal').style.transform, klar, sparat(), q('.fangst-skym').getAnimations({ subtree: true }).every(a => a.playbackRate === 1)]), [pris, '', false, ['', 0], true], vad + ': ett tryck till gör ingenting');
          const lamnar = await valj(s, knapp, pris); assert(lamnar < 400, `${vad}: ${knapp} väntade ${Math.round(lamnar)} ms i onödan`);
        }
        await s.evaluate(p => visa(p), pris); await landat(s); const igen = (await folj(s, pris)).framme; await valj(s, 'behall', pris); assert(Math.abs(igen - hela) < 350, `nästa kort går i vanlig fart: ${igen} ms och ${hela} ms`);
      } await s.context().close();
    }));
  }
  // mitt i vilken animation man trycker: bonusarna, det som just då syns, procenten till slut och det som är kvar att spela
  const P = 'pb-pokal', U = 'ub-duk', A = 'ab-kort', O = 'pt-droppe', L = 'ly-tarning', R = 'rb-droppe', B = 'bb-stor', S = ['su-los', 'su-summa'], tre = { p: 2, l: 9, r: 1 }, fem = { p: 2, a: 1, o: 'guld', l: 36, r: 1 };
  const fall = [[{ p: 2 }, P, '+10 %', []], [{ r: 1 }, R, '+20 %', []], [{ o: 'guld' }, O, '+5 %', []], [{ l: 50 }, L, '+50 %', []], [{ a: 1 }, A, '+100 %', []], [{ b: 47 }, B, '+47 %', []], [{ u: 15 }, U, '+7,5 %', []], [{ p: 2, u: 15, r: 1 }, U, '+45 %', [R, ...S]], [{ p: 2, r: 1, b: 47 }, 'vtal', '+97 %', [P, R, B, ...S]], [{ p: 2, r: 1, b: 47 }, B, '+97 %', S],
      [tre, 'vtal', '+47 %', [P, L, R, ...S]], [tre, P, '+47 %', [L, R, ...S]], [tre, L, '+47 %', [R, ...S]], [tre, R, '+47 %', S], [tre, 'su-los', '+47 %', ['su-summa']], [fem, 'vtal', '+282 %', [P, A, O, L, R, ...S]], [fem, A, '+282 %', [O, L, R, ...S]]];
  async function bonusar() {     // mitt i vilken animation man än trycker: allt som är kvar spelas, men fort, och slutar med rätt procent och pris
    await Promise.all([0, 1].map(async del => {
      const s = await oppna(); for (const [i, [b, nar, ska, kvar]] of fall.entries()) if (i % 2 === del) {
        const pris = await s.evaluate(b => visa(1000, b), b), vad = `${JSON.stringify(b)}, tryck vid ${nar}`; await landat(s); await s.waitForFunction(x => q('#lager .' + x), nar, { timeout: 20000, polling: 'raf' }); await STALLEN.bredvid(s);
        const r = await folj(s, pris, 1700), allt = `${vad}: ${JSON.stringify(r)}`; for (const k of kvar) assert(r.sett.includes(k), `${k} syns fortfarande ${allt}`);
        assert(r.framme < 1200 + Object.keys(b).length * 1000, 'fort ' + allt); assert.deepStrictEqual([r.sjonk, r.sist, r.vanlig, r.sparat, r.kvar], [false, [pris, 34, ska, 0, ''], true, ['', 0], true], allt); await valj(s, i % 4 < 2 ? 'behall' : 'salj', pris);
      } await s.context().close();
    }));
  }
  async function skippa() {      // ett tryck till medan det går fort: pris, vikt och procent är framme i samma ögonblick, inget mer flyger, knapparna kommer direkt och inget är valt
    const utan = [[{}, 'vtal', '', []], [{}, 'vtal', '', []]], alla = [...utan, ...fall].flatMap((f, i) => [[...f, [0, 60, 200][i % 3]], ...(i < 2 ? [[...f, 120]] : [])]);
    await Promise.all([0, 1].map(async del => {
      const s = await oppna(); for (const [i, [b, nar, ska, , mellan]] of alla.entries()) if (i % 2 === del) {
        const grund = [46, 2300, 64000, 1000][i < 4 ? i : 3], pris = await s.evaluate(([g, b]) => visa(g, b), [grund, b]), vad = `${grund} kr ${JSON.stringify(b)}, två tryck vid ${nar} med ${mellan} ms mellan`; await landat(s); await s.waitForFunction(x => q('#lager .' + x), nar, { timeout: 20000, polling: 'raf' });
        const r = await s.evaluate(async ([pris, mellan]) => {      // trycken görs inne i sidan, så att de kommer precis så tätt som de ska
          const tryck = () => document.elementFromPoint(6, 6).click(); tryck(); const t0 = performance.now(); while (performance.now() - t0 < mellan) await bild(); const innan = +q('.vtal').dataset.varde < pris, fart = KORTKLOCKA.performance.now(); tryck(); const t1 = performance.now();
          const direkt = [visat('.vtal'), visat('.vikttal'), lappar(), losa(), sparat()]; let syntes = 0, tar = 0, flog = 0, storst = 0, andrat = false; while (performance.now() - t1 < 1700) { await bild(); const t = performance.now() - t1, rad = q('.fangst .knappar').classList; if (!syntes && !rad.contains('vk-gomd')) syntes = t; if (!tar && !rad.contains('vk-last')) tar = t; flog = Math.max(flog, losa()); storst = Math.max(storst, +(q('.vtal').style.transform.match(/[\d.]+/) || [1])[0]); if (visat('.vtal') !== pris) andrat = true; }
          return { innan, direkt, syntes, tar, flog, storst, andrat };
        }, [pris, mellan]), sedan = await folj(s, pris, 100), allt = `${vad}: ${JSON.stringify(r)} ${JSON.stringify(sedan)}`;
        assert.deepStrictEqual([r.innan, r.direkt, r.flog, r.andrat], [true, [pris, 34, ska, 0, ['', 0]], 0, false], allt); assert(r.syntes > 0 && r.syntes < 150 && r.tar > 300 && r.tar < 800 && r.storst > 1.02, allt); assert.deepStrictEqual([sedan.sist, sedan.vanlig, sedan.sparat, sedan.kvar], [[pris, 34, ska, 0, ''], true, ['', 0], true], allt);
        const lamnar = await valj(s, i % 4 < 2 ? 'behall' : 'salj', pris); assert(lamnar < 400, allt);
      }
      const p = await s.evaluate(() => visa(2300)); await landat(s); await STALLEN.fisken(s); const r = await folj(s, p); assert(r.framme > 150 && r.antal > 3, `nästa kort: det första trycket snabbar bara på ${JSON.stringify(r)}`); await valj(s, 'behall', p); await s.context().close();
    }));
  }
  async function tidigt() {      // trycken innan kortet har landat räknas inte: varken på vägen upp ur vattnet eller medan kortet flyger in
    const s = await oppna();
    for (const n of [0, 2, 6]) {
      const pris = await s.evaluate(n => visa(2300, {}, [{}, {}, { look: 'albino' }, {}, {}, {}, { look: 'diamant', orig: 'kunglig' }][n]), n), innan = await s.evaluate(async () => { let n = 0; while (!q('#lager [data-a=behall]')?.onclick) { const el = q('#lager .fangst-skym'); if (el) { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); n++; } await bild(); } return n; });
      assert(innan > 5, 'det trycktes medan kortet flög in'); const r = await folj(s, pris); assert(r.framme > 1500, `nivå ${n}: priset räknas upp som vanligt ${JSON.stringify(r)}`); await valj(s, 'behall', pris);
    } await s.context().close();
  }
  async function kastet() {      // ett riktigt kast med två fiskar: man trycker om och om igen på den gula knappen tills kortet kommer, och dubbeltrycker på Behåll på det första kortet.
    // Kartan tar inte emot trycken, precis som när 3D-vyn är framme i spelet
    const s = await oppna({ viewport: { width: 240, height: 400 } }, true);
    await s.evaluate(() => { Fiske.vantetid = () => .3; Haj.slump = () => ''; Saga.slump = () => null; Fiske.niva = () => 0; Fiske.antalFiskar = () => 2; q('#batCanvas').style.pointerEvents = 'none'; Kuster.fast = true; Kuster.nu.length = Platser.ringar.length = 0; Fiske.exaktVarde = l => { for (const f of l) { for (const k of ['pokal', 'vatten', 'lycka', 'regn', 'ihop']) delete f[k]; f.pris = 2300; } }; });
    await s.waitForFunction(() => { if (__bat.fiske.fas === 'sitter') q('#batKasta').click(); return __bat.fiske.fas === 'siktar'; }, null, { timeout: 20000, polling: 50 }); await s.waitForFunction(() => __bat.fiske.fas === 'napp', null, { timeout: 20000, polling: 'raf' });
    const { x, y } = await s.evaluate(() => { const r = q('#batKasta').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); let tryck = 0; do { await s.touchscreen.tap(x, y); tryck++; await s.waitForTimeout(60); } while (!await s.evaluate(() => !!q('.fangst'))); assert(tryck > 5, 'många tryck');
    const uppat = async vad => { await landat(s); const forst = await s.evaluate(() => +q('.vtal').dataset.varde), r = await s.evaluate(async () => { const t0 = performance.now(); while (+q('.vtal').dataset.varde < 2300) await bild(); return performance.now() - t0; }); assert(forst < 800 && r > 900, `${vad}: räknas upp som vanligt (${forst} kr, ${r} ms)`); };
    await uppat('efter den gula knappen'); await s.evaluate(() => { window.forsta = q('.fangst'); }); await s.waitForFunction(() => !q('.vk-last'), null, { timeout: 5000, polling: 'raf' }); const b = await s.evaluate(() => { const r = q('#lager [data-a=behall]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await s.touchscreen.tap(...b); await s.waitForTimeout(90); await s.touchscreen.tap(...b);
    await s.waitForFunction(() => !forsta.isConnected && q('.fangst'), null, { timeout: 8000, polling: 'raf' }); await uppat('nästa fisk efter ett dubbeltryck på Behåll'); await s.context().close();
  }
  async function knappen() {     // tryck på skärmen och sedan på en knapp: hela priset hinner synas. Och väljer man när det syns försvinner kortet direkt
    const s = await oppna(); for (const [ms, knapp] of [[0, 'behall'], [100, 'salj'], [250, 'behall'], [500, 'salj'], [900, 'behall'], [2200, 'salj'], [2200, 'behall']]) {
      const pris = await s.evaluate(() => visa(2300, { p: 1, r: 1 })); await landat(s); await s.waitForTimeout(500); const r = await s.evaluate(async ([ms, knapp, pris]) => {
        const kort = q('.fangst'), bredd = kort.getBoundingClientRect().width, klick = () => q('.fangst h3').click(); klick(); const t0 = performance.now(); while (performance.now() - t0 < ms) await bild(); const syntes = visat('.vtal') === pris;
        q(`#lager [data-a=${knapp}]`).click(); const direkt = sparat(), t1 = performance.now(); klick(); let forra = t1, sett = 0; while (kort.isConnected && kort.getBoundingClientRect().width > bredd * .97) { await bild(); const t = performance.now(); if (kort.isConnected && visat('.vtal') === pris) sett += t - forra; forra = t; }
        const lamnar = performance.now() - t1; while (!klar) await bild(); const ur = [KORTKLOCKA.performance.now(), performance.now()]; await new Promise(r => setTimeout(r, 200)); return { syntes, direkt, sett, lamnar, sedan: sparat(), fart: Math.round((KORTKLOCKA.performance.now() - ur[0]) / (performance.now() - ur[1])) };
      }, [ms, knapp, pris]), ratt = knapp === 'behall' ? [String(pris), 0] : ['', pris], vad = `${knapp} ${ms} ms efter trycket: ${JSON.stringify(r)}`;
      assert.deepStrictEqual([r.direkt, r.sedan, r.fart], [ratt, ratt, 1], vad); if (r.syntes) assert(r.lamnar < 400, vad); else assert(r.sett > 350 && r.lamnar < 1500, vad);
    } await s.context().close();
  }
  async function lugnt() {       // mindre rörelse i telefonens inställningar, och på datorn med musen
    const s = await oppna({ reducedMotion: 'reduce' }), pris = await s.evaluate(() => visa(2300, { p: 2, r: 1 })); await landat(s); await STALLEN.bredvid(s); const r = await folj(s, pris); assert.deepStrictEqual(r.sist, [pris, 34, '+34 %', 0, '']); await valj(s, 'salj', pris);
    const tva = await s.evaluate(() => visa(2300, {})); await landat(s); assert.deepStrictEqual(await s.evaluate(() => { for (let i = 0; i < 2; i++) q('.fangst h3').click(); return [visat('.vtal'), visat('.vikttal')]; }), [tva, 34], 'två tryck med mindre rörelse'); await valj(s, 'behall', tva); await s.context().close();
    const m = await oppna({ viewport: { width: 1280, height: 800 }, hasTouch: false, isMobile: false }), p = await m.evaluate(() => visa(24600)); await landat(m); await m.mouse.click(1200, 60); const d = await folj(m, p); assert(d.framme < 1300, JSON.stringify(d)); assert.deepStrictEqual([d.sist, d.vanlig, d.kvar], [[p, 34, '', 0, ''], true, true]); await valj(m, 'behall', p); await m.context().close();
  }

  const vilka = process.argv[2]; for (const d of [[priset], [bonusar], [skippa], [tidigt, knappen], [kastet, lugnt]]) await Promise.all(d.filter(f => !vilka || vilka === f.name).map(f => f()));
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Tryck för att snabba på uppräkningen: alla prov går igenom');
})().catch(e => { console.error(e); process.exit(1); });
