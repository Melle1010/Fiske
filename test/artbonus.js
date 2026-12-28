// Kontrollerar nya arter-bonusen (prototyp/artbonus.js): första gången man fångar en art är fisken värd dubbelt så mycket (+100 %), precis när kortet säger "Ny i indexet!".
// Riktiga kast, två av samma nya art på kroken, en sagofisk och en boss, men inte en art man redan har. Kortet och stjärnorna
// håller sig på skärmen, knapparna ger alltid hela värdet när man än trycker, och inget extra sparas.
// Fiskhandlarens fisk (nya arter räknas där också) provas i test/byte.js bonusar. Tillsammans med de andra bonusarna provas den i test/platsbonus.js (ihop, allaFem) och test/summabonus.js.
// Kör: node test/artbonus.js (behöver Playwright, cirka 2 min), eller bara en del, till exempel node test/artbonus.js skarmar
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
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Artbonus && window.__bat && window.__bat.redo, null, { timeout: 30000 });
    await s.evaluate(() => {
      Boss.auto = Boss.autoSaga = () => null; Samlingar.kolla = () => {};      // ingen pokal firas efter kortet
      VADER.prova = { regn: 0 }; window.har = () => ({ antal: 1, tyngst: 1e6, bast: 1, forst: 1, storlek: {}, look: {}, orig: {} });
      window.alla = () => { for (const a of ARTER) SPEL.S.idx[a.id] = har(); }; window.bild = () => new Promise(requestAnimationFrame);
      Fiske.procentFran = 0; window.sparat = () => { const d = JSON.parse(localStorage['fiske-prototyp-v1']); return [d.hink.map(f => f.pris).join(), d.pengar]; };
      // en mört med bonusen, i ett spel där arten saknas (ny) eller redan finns.
      window.visa = (utan, mer, ny = true) => { window.klar = false; alla(); if (ny) delete SPEL.S.idx[mer && mer.sp || 'mort']; SPEL.S.hink.length = 0; SPEL.S.pengar = 0; SPEL.spara(); const f = { uid: Date.now(), sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, t: 1, pris: utan, ...mer }; Artbonus.ge([f]); Fiske.visaFangst(f).then(() => { window.klar = true; }); return f.pris; };
    });
    if (!kartan) await s.click('#flikar [data-v=hinken]');
    return s;
  }
  // skärmen "NY ART!" kommer före kortet: tryck förbi den
  const kortet = s => s.waitForFunction(() => { const n = document.querySelector('.nyart.avslojd'); if (n) n.parentElement.click(); return document.querySelector('#lager [data-a=behall]')?.onclick; }, null, { timeout: 45000, polling: 'raf' });
  const framme = (s, pris) => s.waitForFunction(p => +document.querySelector('.vtal')?.dataset.varde === p && document.querySelector('.ab-lapp.rb-klar') && !document.querySelector('.vtal').style.transform, pris, { timeout: 25000 });
  const dubbelt = p => p * 2, rester = s => s.evaluate(() => document.querySelectorAll('[class*=ab-],[class*=rb-]').length);

  async function regler() {      // vilka fiskar som får bonusen, och hur mycket
    const s = await oppna(), r = await s.evaluate(() => {
      const S = SPEL.S, ge = l => { l = l.map(([sp, pris = 100]) => ({ sp, pris })); Artbonus.ge(l); return l.map(f => f.forsta ? [f.pris, f.forsta.utan] : f.pris); }, saga = Saga.FISKAR[0].id; S.idx = {}; delete S.saga;
      const ut = { priser: ge([['mort', 1], ['gadda', 3], ['abborre', 20], ['gos', 340]]), samma: ge([['mort'], ['gadda'], ['mort'], ['mort']]), saga: ge([[saga]]) };
      S.idx.mort = har(); S.saga = { [saga]: { antal: 1, tyngst: 1, bast: 1, forst: 1 } }; ut.finns = ge([['mort'], [saga], ['gadda']]); return ut;
    });
    assert.deepStrictEqual(r, { priser: [[2, 1], [6, 3], [40, 20], [680, 340]], samma: [[200, 100], [200, 100], 100, 100], saga: [[200, 100]], finns: [100, 100, [200, 100]] }); await s.context().close();
  }

  async function kasten() {      // riktiga kast från båten: bonusen finns precis på de kort som säger "Ny i indexet!"
    const s = await oppna({ viewport: { width: 240, height: 400 } }, true);
    await s.evaluate(() => {
      Fiske.vantetid = () => .3; Haj.slump = () => ''; Saga.slump = () => null; Fiske.niva = () => 0; Kuster.fast = true; Kuster.nu.length = Platser.ringar.length = 0; Platser.vid = () => Platser.NIVAER.vanlig;
      Bossbonus.ge = () => {}; const ge = Artbonus.ge; window.fore = {}; Artbonus.ge = l => { for (const f of l) fore[f.uid] = f.pris; ge(l); };
      window.sorter = []; const roll = Fiske.rollCatch; Fiske.rollCatch = (...a) => { const f = roll(...a), sp = sorter.shift(); if (sp) f.sp = sp; return f; };
    });
    const korten = async antal => { const ut = []; for (let i = 0; i < antal; i++) { await kortet(s); ut.push(await s.evaluate(async () => { const kort = document.querySelector('.fangst'), svar = [!!kort.querySelector('.ny-art'), !!kort.querySelector('.ab-lapp')]; document.querySelector('#lager [data-a=behall]').click(); while (kort.isConnected) await bild(); const f = SPEL.S.hink[0]; return [...svar, f.pris, fore[f.uid], 'forsta' in f || 'ihop' in f]; })); } return ut; };
    const kasta = async sorter => {
      await s.evaluate(l => { SPEL.S.hink.length = 0; Fiske.antalFiskar = () => l.length; window.sorter = [...l]; }, sorter);
      await s.waitForFunction(() => { if (__bat.fiske.fas === 'sitter' && !__bat.kortOppet) document.getElementById('batKasta').click(); return __bat.fiske.fas === 'siktar'; }, null, { timeout: 15000, polling: 50 });
      await s.waitForFunction(() => __bat.fiske.fas === 'napp', null, { timeout: 15000, polling: 'raf' }); await s.evaluate(() => document.getElementById('batKasta').click()); return korten(sorter.length);
    };
    const kolla = (kort, nya, vad) => { assert.deepStrictEqual(kort.map(k => k[0]), nya, vad); for (const [ny, lapp, pris, fore, kvar] of kort) assert.deepStrictEqual([lapp, pris, kvar], [ny, ny ? dubbelt(fore) : fore, false], vad); };
    kolla(await kasta(['mort']), [true], 'en ny art'); kolla(await kasta(['mort']), [false], 'andra gången');
    kolla(await kasta(['gadda', 'gadda', 'gadda']), [true, false, false], 'tre av samma nya art'); const blandat = await kasta(['mort', 'abborre', 'gadda']); assert.strictEqual(blandat.filter(k => k[0]).length, 1); kolla(blandat, blandat.map(k => k[0]), 'en ny av tre');
    // en sagofisk och en boss, första och andra gången
    for (const [saga, ny] of [[true, true], [true, false], [false, true], [false, false]]) {
      await s.evaluate(saga => {
        SPEL.S.hink.length = 0; const nu = saga ? { saga: true, gast: true, boss: Saga.FISKAR[0] } : { boss: Boss.BOSSAR.storlaxen || Object.values(Boss.BOSSAR).find(b => !SPEL.S.idx[b.art] || b.provad), id: 'prov', niva: 1 }; nu.boss.provad = true;
        const steg = Boss.steg, tagen = Boss.tagen, visa = Object.getOwnPropertyDescriptor(Boss, 'nu'); Object.defineProperty(Boss, 'nu', { get: () => nu, configurable: true }); Boss.steg = () => true; Boss.tagen = () => { Object.defineProperty(Boss, 'nu', visa); Boss.steg = steg; Boss.tagen = tagen; };
        __bat.fiske.plats = { niva: 'boss', boss: true, tur: 1, storlek: 1, napp: 2.2 }; __bat.fiske.kast = { plats: 'boss', vantade: 0, tryckte: 0 }; __bat.fiske.fas = 'boss'; __bat.fiske.t = 0;
      }, saga);
      kolla(await korten(1), [ny], `${saga ? 'sagofisk' : 'boss'} ${ny ? 'första' : 'andra'} gången`); await s.waitForFunction(() => !__bat.kortOppet);
    }
    // bestämt värde från dashboarden: precis det, fast arten är ny
    const pris = await s.evaluate(() => { SPEL.S.idx = {}; SPEL.S.nasta = [{ sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, pris: 500 }]; return 500; }), [k] = await kasta(['']); assert.deepStrictEqual([k[0], k[1], k[2]], [true, true, pris], 'bestämt värde'); await s.context().close();
  }

  async function byte() {        // bytt lägger bara på det som byte.js har räknat ut: utan det finns inga lappar
    const s = await oppna(); await s.evaluate(() => { alla(); delete SPEL.S.idx.mort; const f = Fiske.skapaFisk('mort', 'normal', 'vanlig', 'vanlig'); f.pris = 200; SPEL.S.hink.unshift(f); Fiske.bytt(f, Fiske.registrera(f, 'byte'), async () => {}); }); await kortet(s);
    await s.waitForFunction(() => +document.querySelector('.vtal').dataset.varde === 200, null, { timeout: 15000 }); await s.waitForTimeout(900); assert.deepStrictEqual(await s.evaluate(() => [!!document.querySelector('.ny-art'), SPEL.S.hink[0].pris]), [true, 200]); assert.strictEqual(await rester(s), 0); await s.context().close();
  }

  async function kort() {        // samlarkortet visar rätt fisk, varje stjärna ger 20 %, priset sjunker aldrig, och efteråt är bara lappen kvar
    const s = await oppna();
    for (const [utan, mer] of [[5, {}], [340, {}], [12400, { sp: 'gadda', storlek: 'kolossal', orig: 'mytisk' }], [900, { sp: await s.evaluate(() => Saga.FISKAR[1].id) }]]) {
      const pris = await s.evaluate(([u, m]) => { SPEL.S.saga = {}; return visa(u, m); }, [utan, mer]), vad = `${utan} kr ${mer.sp || ''}`; assert.strictEqual(pris, dubbelt(utan)); await kortet(s);
      const r = await s.evaluate(async sp => {
        const v = document.querySelector('.vtal'), tal = document.querySelector('.ab-lapp .rb-tal'), sett = [], fel = []; let fore = 0, flest = 0, borjade = 0, bilden = '', forsta = -1, igang = false;
        new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) sett.push(n.textContent.replace(/\u00a0/g, ' ')); }).observe(tal, { childList: true });
        while (!document.querySelector('.ab-lapp.rb-klar')) { const nu = +v.dataset.varde, k = document.querySelector('.ab-kort'); if (nu < fore) fel.push(`priset sjönk ${fore} ${nu}`); fore = nu; if (k) { if (forsta < 0) { forsta = nu; borjade = performance.now(); igang = Artbonus.igang; } bilden = k.querySelector('img').src; } flest = Math.max(flest, document.querySelectorAll('.ab-stjarna').length); await bild(); }
        return { sett, fel, flest, forsta, igang, ratt: bilden.endsWith(SPEL.SP[sp].img), tid: performance.now() - borjade };
      }, mer.sp || 'mort'); assert.deepStrictEqual([r.sett, r.fel, r.flest, r.forsta, r.igang, r.ratt], [['+20 %', '+40 %', '+60 %', '+80 %', '+100 %'], [], 5, utan, true, true], vad + JSON.stringify(r)); assert(r.tid > 1200 && r.tid < 2600, `${vad}: tog ${r.tid} ms`);
      await framme(s, pris); await s.waitForTimeout(1300); assert.deepStrictEqual(await s.evaluate(() => [document.querySelectorAll('.ab-kort,.ab-stjarna,.ab-sken').length, getComputedStyle(document.querySelector('.ab-folie>i')).opacity, Artbonus.igang, document.querySelector('.ab-lapp').getAttribute('aria-label')]), [0, '0', false, '100 procent mer för en ny art'], vad);
      await s.evaluate(() => document.querySelector('#lager [data-a=salj]').click()); await s.waitForFunction(() => klar, null, { timeout: 15000 }); assert.strictEqual(await rester(s), 0, 'inget blir kvar'); assert(await s.evaluate(() => !/"(forsta|ihop)":/.test(localStorage['fiske-prototyp-v1'])), 'sparas inte');
    }
    await s.evaluate(() => visa(340, {}, false)); await kortet(s); assert.strictEqual(await rester(s), 0, 'inget av det när arten redan finns'); await s.context().close();
  }

  async function trycken() {     // ms räknas från att samlarkortet far ut, minus = innan
    await Promise.all([0, 1, 2].map(async del => {
      const s = await oppna();
      for (const [i, ms] of [-1, 0, 150, 450, 640, 900, 1000, 1200, 1400, 1550, 2500].entries()) if (i % 3 === del) {
        const knapp = i % 2 ? 'salj' : 'behall', pris = await s.evaluate(() => visa(340)); await kortet(s);
        const r = await s.evaluate(async ([knapp, ms]) => {
          const v = document.querySelector('.vtal'), kort = document.querySelector('.fangst'), bredd = kort.getBoundingClientRect().width; if (ms >= 0) while (!document.querySelector('.ab-kort')) await bild(); const t0 = performance.now(); while (performance.now() - t0 < ms) await bild();
          document.querySelector(`#lager [data-a=${knapp}]`).click(); const direkt = sparat(), t1 = performance.now(); let hela = ''; while (kort.isConnected && kort.getBoundingClientRect().width > bredd * .97) { hela = `${v.dataset.varde} ${[...document.querySelectorAll('.rb-pa')].map(l => l.textContent)} ${document.querySelectorAll('.ab-kort,.ab-stjarna,.ab-sken').length}`; await bild(); }
          const stod = performance.now() - t1; while (!klar) await bild(); return { direkt, sedan: sparat(), hela: hela.replace(/\u00a0/g, ' '), stod };
        }, [knapp, ms]), ratt = knapp === 'behall' ? [String(pris), 0] : ['', pris];
        assert.deepStrictEqual([r.direkt, r.sedan, r.hela], [ratt, ratt, `${pris} +100 % 0`], `${knapp} efter ${ms} ms`); if (ms < 1500) assert(r.stod > 400, `priset syns bara ${r.stod} ms`); assert.strictEqual(await rester(s), 0, 'inget blir kvar');
      } await s.context().close();
    }));
  }

  async function skarmar() {     // kortet och stjärnorna är på skärmen, skenet täcker aldrig priset, och lappen täcker varken ordet eller siffran
    await Promise.all([[390, 760], [320, 568], [844, 390], [568, 260], [1024, 768]].map(async ([width, height]) => {
      const s = await oppna({ viewport: { width, height } });
      for (const utan of [5, 12345678]) {
        const pris = await s.evaluate(u => visa(u, { sp: 'svartmunnad_smorbult', ...(u > 5 && { storlek: 'gigantisk', orig: 'frusen' }) }), utan); await kortet(s); await s.waitForFunction(() => document.querySelector('.ab-kort'), null, { timeout: 20000, polling: 'raf' });
        const r0 = await s.evaluate(async () => { const ut = []; while (document.querySelector('.ab-kort')) { for (const d of document.querySelectorAll('.ab-kort,.ab-stjarna')) { const r = d.getBoundingClientRect(); if (r.width > 3) ut.push([r.left, r.top, r.right, r.bottom].map(Math.round).concat(d.className)); } await bild(); } return ut; });
        assert(r0.length > 10); for (const [l, t, r, b, k] of r0) assert(l >= -8 && t >= -8 && r <= width + 8 && b <= height + 8, `${k} är på skärmen ${width}x${height}: ${[l, t, r, b]}`);
        await framme(s, pris); await s.waitForTimeout(700);
        const r = await s.evaluate(() => { const b = q => document.querySelector(q).getBoundingClientRect().toJSON(); return { ruta: b('.varde'), ord: b('.rb-ord'), lapp: b('.rb-plats'), tal: b('.vtal') }; }), vad = `${width}x${height}, ${pris} kr: ${JSON.stringify(r)}`;
        assert(r.lapp.left >= r.ord.right + 1, 'lappen bredvid ordet ' + vad); assert(r.ord.left >= r.ruta.left + 2 && r.lapp.right <= r.ruta.right - 2 && r.lapp.top >= r.ruta.top, 'i rutan ' + vad); assert(r.lapp.bottom <= r.tal.top + r.tal.height * .2, 'ovanför siffran ' + vad);
        await s.evaluate(() => document.querySelector('#lager [data-a=behall]').click()); await s.waitForFunction(() => klar, null, { timeout: 15000 });
      } await s.context().close();
    }));
  }

  async function lugnt() {       // mindre rörelse i telefonens inställningar: hela priset och lappen direkt
    const s = await oppna({ reducedMotion: 'reduce' }); await s.evaluate(() => visa(22)); await kortet(s); await s.waitForFunction(() => +document.querySelector('.vtal').dataset.varde === 44, null, { timeout: 4000 });
    assert.deepStrictEqual(await s.evaluate(() => [document.querySelector('.ab-lapp.rb-pa')?.textContent.replace(/\u00a0/g, ' '), document.querySelectorAll('.ab-kort,.ab-stjarna,.ab-sken').length]), ['+100 %', 0]); await s.context().close();
  }

  const DELAR = { regler, kasten, byte, kort, trycken, skarmar, lugnt }, bara = process.argv[2];
  if (bara) await DELAR[bara](); else { await Promise.all([regler(), kasten()]); await Promise.all([byte(), lugnt(), trycken()]); await kort(); await skarmar(); }
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Nya arter-bonusen: alla prov går igenom');
})().catch(e => { console.error(e); process.exit(1); });
