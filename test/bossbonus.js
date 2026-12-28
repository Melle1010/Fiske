// Kontrollerar bossbonusen (prototyp/bossbonus.js): allt som är boss på kartan får 20 till 70 % till, alla procent är lika vanliga, och samma boss ger alltid samma
// procent hur många gånger man än laddar om. Sagofisken på kroken får ingen. På kortet räknas en procent upp i taget och priset står still tills lappen slår ner,
// allt håller sig på skärmen, knapparna ger alltid hela värdet när man än trycker, bilden på kortet är tillbaka efteråt, och inget extra sparas.
// Också grundvärdet: BOSS_MER i app.js ger 15 % mer, och bara på det som är boss på kartan. Tillsammans med snabbspolningen provas den i test/snabbspola.js.
// Kör: node test/bossbonus.js (behöver Playwright, cirka 1 min), eller bara en del, till exempel node test/bossbonus.js skarmar
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna(o = {}, kartan) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 760 }, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));      // kortet är detsamma utan 3D-vyn, men går mycket fortare här
    await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; });
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Bossbonus && window.__bat && window.__bat.redo, null, { timeout: 30000 });
    await s.evaluate(() => {
      Boss.auto = Boss.autoSaga = () => null; Samlingar.kolla = () => {}; VADER.prova = { regn: 0 }; window.q = x => document.querySelector(x); window.bild = () => new Promise(requestAnimationFrame);
      const har = () => ({ antal: 1, tyngst: 1e6, bast: 1, forst: 1, storlek: {}, look: {}, orig: {} }); for (const a of ARTER) SPEL.S.idx[a.id] = har(); SPEL.S.saga = Object.fromEntries(Saga.FISKAR.map(f => [f.id, har()]));
      Fiske.procentFran = 0; window.sparat = () => { const d = JSON.parse(localStorage['fiske-prototyp-v1']); return [d.hink.map(f => f.pris).join(), d.pengar]; };
      window.losa = () => document.querySelectorAll('.bb-duk,.bb-stor,.bb-gloria').length; window.synlig = () => +getComputedStyle(q('.fangst .fv-fish')).opacity;
      window.bestam = (f, procent) => { const s = Boss.slump; Boss.slump = () => () => (procent - 20 + .5) / 51; Bossbonus.ge(f, 'prov'); Boss.slump = s; };
      // en boss på kortet: utan = priset innan bonusen
      window.visa = (utan, procent, niva = 1, mer = {}) => { window.klar = false; SPEL.S.hink.length = 0; SPEL.S.pengar = 0; SPEL.spara(); const b = Object.values(Boss.BOSSAR)[niva - 1], f = { uid: Date.now(), sp: b.art, storlek: 'stor', look: b.look, orig: 'vanlig', kg: 34, t: 1, pris: utan, boss: b.id, ...(niva > 1 && { bossNiva: niva }), ...mer }; bestam(f, procent); Fiske.visaFangst(f).then(() => { window.klar = true; }); return f.pris; };
    });
    if (!kartan) await s.click('#flikar [data-v=hinken]');
    return s;
  }
  const kortet = s => s.waitForFunction(() => q('#lager [data-a=behall]')?.onclick, null, { timeout: 30000, polling: 'raf' });
  const framme = (s, pris) => s.waitForFunction(p => +q('.vtal')?.dataset.varde === p && q('.bb-lapp.rb-klar') && !q('.vtal').style.transform, pris, { timeout: 25000 });
  const mer = (pris, p) => Math.max(pris + 1, Math.round(pris * (1 + p / 100)));

  async function regler() {      // hur mycket, hur ofta, och att det inte går att ladda om sig till en bättre procent
    const s = await oppna(), r = await s.evaluate(() => {
      const ge = (fro, pris = 1000) => { const f = { pris }; Bossbonus.ge(f, fro); return [f.bossbonus.procent, f.pris, f.bossbonus.utan]; }, antal = {}, sla = Array.from({ length: 20400 }, (_, i) => ge('e' + i)); for (const [p] of sla) antal[p] = (antal[p] || 0) + 1;
      const id = SPEL.S.profil && SPEL.S.profil.id, samma = [ge('x'), ge('x')]; SPEL.S.profil = { ...SPEL.S.profil, id: 'annan' }; const andra = Array.from({ length: 40 }, (_, i) => ge('e' + i)[0]).join(); SPEL.S.profil.id = id;
      return { antal, fel: sla.filter(([p, pris, utan]) => utan !== 1000 || pris !== Math.round(1000 * (1 + p / 100))).length, snitt: sla.reduce((n, [p]) => n + p, 0) / sla.length, samma, andra: andra !== sla.slice(0, 40).map(x => x[0]).join(), billig: ge('y', 1) };
    });
    const p = Object.keys(r.antal).map(Number); assert.deepStrictEqual([Math.min(...p), Math.max(...p), p.length, r.fel, r.andra], [20, 70, 51, 0, true]); for (const k in r.antal) assert(r.antal[k] > 300 && r.antal[k] < 500, `${k} %: ${r.antal[k]} av 20 400`); assert(Math.abs(r.snitt - 45) < .5, `i snitt ${r.snitt}`); assert.deepStrictEqual(r.samma[0], r.samma[1]); assert(r.billig[1] >= 2);
    // grundvärdet: 15 % mer för det som är boss på kartan, men inte för sagofisken på kroken
    const v = await s.evaluate(async () => {
      const kalla = await (await fetch('app.js')).text(), fn = n => { const i = kalla.indexOf(`function ${n}(`); return kalla.slice(i, kalla.indexOf('\n}\n', i) + 2); }; const b = Object.values(Boss.BOSSAR)[0], sa = Saga.FISKAR[0]; SPEL.S.sagaNu = { id: sa.id, kraft: 1, fro: 'prov' };
      const kvar = SPEL.S.sagaNu.fro + (SPEL.S.profil && (SPEL.S.profil.id || SPEL.S.profil.start)), krok = Fiske.sagoFisk(sa).pris, slump = Boss.slump; Boss.slump = t => slump('saga' + SPEL.S.sagaNu.fro); const karta = Fiske.sagoFisk(sa, 'prov').pris; Boss.slump = slump; return { mer: +/const BOSS_MER = ([\d.]+)/.exec(kalla)[1], iBoss: /\* BOSS_MER \*/.test(fn('bossFisk')), krok, karta };
    });
    assert.deepStrictEqual([v.mer, v.iBoss], [1.15, true]); assert(Math.abs(v.karta / v.krok - 1.15) < .02, `sagofisken: ${v.krok} på kroken, ${v.karta} på kartan`); await s.context().close();
  }

  async function kampen() {      // vägen från kampen till hinken, som i bat.js: en boss, en sagofisk på kartan och en på kroken
    const s = await oppna({ viewport: { width: 240, height: 400 } }, true); await s.evaluate(() => { const ge = Bossbonus.ge; Bossbonus.ge = (f, fro) => { ge(f, fro); window.fick = { ...f.bossbonus, fro }; }; });
    for (const [vad, ska] of [['boss', true], ['karta', true], ['krok', false]]) {
      await s.evaluate(vad => {
        SPEL.S.hink.length = 0; window.fick = null; const nu = vad === 'boss' ? { boss: Object.values(Boss.BOSSAR)[1], id: 'prov', niva: 2 } : { saga: true, gast: vad === 'krok', id: 'prov', boss: Saga.FISKAR[0] };
        const steg = Boss.steg, tagen = Boss.tagen, visa = Object.getOwnPropertyDescriptor(Boss, 'nu'); Object.defineProperty(Boss, 'nu', { get: () => nu, configurable: true }); Boss.steg = () => true; Boss.tagen = () => { Object.defineProperty(Boss, 'nu', visa); Boss.steg = steg; Boss.tagen = tagen; };
        __bat.fiske.plats = { niva: 'boss', boss: true, tur: 1, storlek: 1, napp: 2.2 }; __bat.fiske.kast = { plats: 'boss', vantade: 0, tryckte: 0 }; __bat.fiske.fas = 'boss'; __bat.fiske.t = 0;
      }, vad);
      await kortet(s); const r = await s.evaluate(async () => { const kort = q('.fangst'), lapp = kort.querySelector('.bb-lapp')?.textContent.replace(/\u00a0/g, ' ') || ''; q('#lager [data-a=behall]').click(); while (kort.isConnected) await bild(); const f = SPEL.S.hink[0]; return { fick, lapp, pris: f.pris, kvar: ['bossbonus', 'ihop'].filter(k => k in f), sparat: /bossbonus/.test(localStorage['fiske-prototyp-v1']) }; });
      assert.deepStrictEqual([r.kvar, r.sparat], [[], false], vad); if (ska) assert.deepStrictEqual([r.lapp, r.pris, r.fick.fro], [`+${r.fick.procent} %`, mer(r.fick.utan, r.fick.procent), 'prov'], vad); else assert.deepStrictEqual([r.fick, r.lapp], [null, ''], vad);
      await s.waitForFunction(() => !__bat.kortOppet);
    } await s.context().close();
  }

  async function kort() {        // en procent i taget, priset står still tills lappen slår ner, och efteråt är bara lappen kvar
    await Promise.all([[[90, 20, 1], [64000, 70, 3]], [[2300, 47, 2], [5, 33, 1]]].map(async lista => {
      const s = await oppna();
      for (const [utan, p, niva] of lista) {
        const pris = await s.evaluate(a => visa(...a), [utan, p, niva]), vad = `${utan} kr, ${p} %, nivå ${niva}`; assert.strictEqual(pris, mer(utan, p)); await kortet(s);
        const r = await s.evaluate(async () => {
          const v = q('.vtal'), sett = [], fel = []; let fore = 0, borjade = 0, vid = 0, tom = false; while (!Bossbonus.igang) { const nu = +v.dataset.varde; if (nu < fore) fel.push(`sjönk ${fore} ${nu}`); fore = nu; await bild(); } borjade = performance.now(); vid = +v.dataset.varde;
          while (q('.bb-stor')) { const t = parseInt(q('.bb-stor .rb-tal').textContent.slice(1)); if (q('.bb-stor').style.visibility !== 'hidden' && t !== sett.at(-1)) sett.push(t); if (+v.dataset.varde !== vid) fel.push(`priset rörde sig: ${v.dataset.varde}`); tom ||= synlig() < .01; await bild(); } const slog = performance.now() - borjade; while (Bossbonus.igang) await bild(); return { sett, fel, vid, tom, slog };
        });
        assert.deepStrictEqual([r.fel, r.vid, r.tom, r.sett.at(-1)], [[], utan, true, p], vad + JSON.stringify(r)); assert(r.sett.every((x, i) => !i || x > r.sett[i - 1]) && r.sett.length > p * .2, `${vad}: räknas upp ${r.sett}`); assert(r.slog > 1900 && r.slog < 3600, `${vad}: tog ${r.slog} ms`);
        await framme(s, pris); await s.waitForTimeout(700); assert.deepStrictEqual(await s.evaluate(() => [losa(), Bossbonus.igang, synlig(), q('.bb-lapp').textContent.replace(/\u00a0/g, ' '), q('.bb-lapp').getAttribute('aria-label')]), [0, false, 1, `+${p} %`, `${p} procent mer för en boss`], vad);
        await s.evaluate(() => q('#lager [data-a=salj]').click()); await s.waitForFunction(() => klar, null, { timeout: 15000 }); assert.deepStrictEqual(await s.evaluate(() => [document.querySelectorAll('[class*=bb-],[class*=rb-]').length, sparat()]), [0, ['', pris]], vad);
      } await s.context().close();
    }));
  }

  async function trycken() {     // ms räknas från att bossen hoppar ut, minus = innan
    await Promise.all([0, 1, 2].map(async del => {
      const s = await oppna();
      for (const [i, ms] of [-1, 0, 120, 400, 600, 1100, 1700, 2100, 2350, 2550, 2700, 3600].entries()) if (i % 3 === del) {
        const knapp = i % 2 ? 'salj' : 'behall', pris = await s.evaluate(() => visa(340, 47, 2)); await kortet(s);
        const r = await s.evaluate(async ([knapp, ms]) => {
          const v = q('.vtal'), kort = q('.fangst'), bredd = kort.getBoundingClientRect().width; if (ms >= 0) while (!Bossbonus.igang) await bild(); const t0 = performance.now(); while (performance.now() - t0 < ms) await bild();
          q(`#lager [data-a=${knapp}]`).click(); const direkt = sparat(); let hela = ''; while (kort.isConnected && kort.getBoundingClientRect().width > bredd * .97) { hela = `${v.dataset.varde} ${[...document.querySelectorAll('.rb-pa')].map(l => l.textContent)} ${losa()} ${Math.round(synlig())}`; await bild(); } while (!klar) await bild(); return { direkt, sedan: sparat(), hela: hela.replace(/\u00a0/g, ' ') };
        }, [knapp, ms]), ratt = knapp === 'behall' ? [String(pris), 0] : ['', pris];
        assert.deepStrictEqual([r.direkt, r.sedan, r.hela], [ratt, ratt, `${pris} +47 % 0 1`], `${knapp} efter ${ms} ms`); assert.strictEqual(await s.evaluate(() => document.querySelectorAll('[class*=bb-],[class*=rb-]').length), 0, 'inget blir kvar');
      } await s.context().close();
    }));
  }

  async function skarmar() {     // den stora lappen är på skärmen och täcker aldrig priset, och den lilla täcker varken ordet eller siffran
    await Promise.all([[390, 760], [320, 568], [844, 390], [568, 260], [1024, 768]].map(async ([width, height]) => {
      const s = await oppna({ viewport: { width, height } });
      for (const [utan, niva] of [[5, 1], [12345678, 3]]) {
        const pris = await s.evaluate(([u, n]) => visa(u, 70, n), [utan, niva]); await kortet(s); await s.waitForFunction(() => q('.bb-stor'), null, { timeout: 20000, polling: 'raf' });
        const r0 = await s.evaluate(async () => { const ut = []; while (q('.bb-stor')) { const l = q('.bb-stor .rb-plats').getBoundingClientRect(), t = q('.vtal').getBoundingClientRect(); if (q('.bb-stor').style.visibility !== 'hidden') ut.push([l.left, l.top, l.right, l.bottom, t.top + t.height * .2].map(Math.round)); await bild(); } return ut; });
        assert(r0.length > 10); for (const [l, t, r, b, tal] of r0) { assert(l >= -4 && t >= 0 && r <= width + 4 && b <= height, `lappen är på skärmen ${width}x${height}: ${[l, t, r, b]}`); assert(b <= tal + 14, `lappen täcker inte priset ${width}x${height}: ${b} ${tal}`); }
        await framme(s, pris); await s.waitForTimeout(700);
        const r = await s.evaluate(() => { const b = x => q(x).getBoundingClientRect().toJSON(); return { ruta: b('.varde'), ord: b('.rb-ord'), lapp: b('.fakta .rb-plats'), tal: b('.vtal') }; }), vad = `${width}x${height}, ${pris} kr: ${JSON.stringify(r)}`;
        assert(r.lapp.left >= r.ord.right + 1, 'lappen bredvid ordet ' + vad); assert(r.ord.left >= r.ruta.left + 2 && r.lapp.right <= r.ruta.right - 2 && r.lapp.top >= r.ruta.top, 'i rutan ' + vad); assert(r.lapp.bottom <= r.tal.top + r.tal.height * .2, 'ovanför siffran ' + vad);
        await s.evaluate(() => q('#lager [data-a=behall]').click()); await s.waitForFunction(() => klar, null, { timeout: 15000 });
      } await s.context().close();
    }));
  }

  async function ihop() {        // tillsammans med de andra: bossen kommer sist av dem, och sedan smälter de ihop till en procent
    const s = await oppna();
    for (const [p, l] of [[0, 0], [2, 0], [2, 20]]) {      // pokaler och Lyckopriser i procent. Det regnar alla gånger
      const steg = await s.evaluate(([p, l]) => {
        window.klar = false; SPEL.S.hink.length = 0; SPEL.spara(); const b = Object.values(Boss.BOSSAR)[0], f = { uid: Date.now(), sp: b.art, storlek: 'stor', look: b.look, orig: 'vanlig', kg: 34, t: 1, pris: 1000, boss: b.id }, upp = x => { f.pris = Math.round(f.pris * x); };
        if (p) { SPEL.S.pokaler = Object.fromEntries(Samlingar.SJOAR.slice(0, p).map((o, i) => [o.id, i + 1])); f.pokal = { utan: 1000, lista: Samlingar.bonusar() }; SPEL.S.pokaler = {}; upp(1 + .05 * p); } if (l) { f.lycka = f.pris; upp(1 + l / 100); } f.regn = f.pris; upp(1.2);
        bestam(f, 47); const fore = f.pris; Summabonus.ge([f]); Fiske.visaFangst(f).then(() => { window.klar = true; }); return [fore, f.pris];
      }, [p, l]), antal = !!p + !!l + 2; assert.strictEqual(steg[1], steg[0] + 10 * antal); await kortet(s);
      const sett = await s.evaluate(async pris => { const ordning = [], v = q('.vtal'); while (+v.dataset.varde !== pris || !q('.su-lapp.rb-klar') || v.style.transform) { const l = [...document.querySelectorAll('.fakta .rb-pa')].at(-1), k = l && l.className.match(/\b(pb|ly|bb|su)-lapp/)?.[1] || l && 'rb'; if (k && ordning.at(-1) !== k) ordning.push(k); await bild(); } return [ordning.join(), q('.su-lapp').textContent.replace(/\u00a0/g, ' '), losa(), synlig()]; }, steg[1]);
      assert.deepStrictEqual(sett, [[...(p ? ['pb'] : []), ...(l ? ['ly'] : []), 'rb', 'bb', 'su'].join(), `+${Math.round(((1 + .05 * p) * (1 + l / 100) * 1.2 * 1.47 - 1) * 100) + antal} %`, 0, 1], JSON.stringify([p, l]));
      await s.evaluate(() => q('#lager [data-a=behall]').click()); await s.waitForFunction(() => klar, null, { timeout: 15000 }); assert.strictEqual(await s.evaluate(() => SPEL.S.hink[0].pris), steg[1]);
    } await s.context().close();
  }

  async function lugnt() {       // mindre rörelse i telefonens inställningar: hela priset och lappen direkt
    const s = await oppna({ reducedMotion: 'reduce' }), pris = await s.evaluate(() => visa(90, 47)); await kortet(s); await s.waitForFunction(p => +q('.vtal').dataset.varde === p, pris, { timeout: 4000 });
    assert.deepStrictEqual(await s.evaluate(() => [q('.bb-lapp.rb-pa')?.textContent.replace(/\u00a0/g, ' '), losa(), synlig(), Bossbonus.igang]), ['+47 %', 0, 1, false]); await s.context().close();
  }

  const DELAR = { regler, kampen, kort, trycken, skarmar, ihop, lugnt }, bara = process.argv[2];
  if (bara) await DELAR[bara](); else { await Promise.all([regler(), lugnt(), kort()]); await Promise.all([kampen(), ihop(), trycken()]); await skarmar(); }
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Bossbonusen: alla prov går igenom');
})().catch(e => { console.error(e); process.exit(1); });
