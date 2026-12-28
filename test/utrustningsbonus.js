// Kontrollerar utrustningsbonusen (prototyp/utrustningsbonus.js): varje spö, bete och båt man har köpt gör alla fiskar värda 0,5 % mer, i alla världar, även i gamla sparade spel, och inget
// nytt sparas. På fångstkortet slår spöet, betet och båten i priset, knapparna ger alltid hela värdet när man än trycker, och allt ryms på alla skärmar. I Butiken ökar procenten när man köper.
// Kör: node test/utrustningsbonus.js (behöver Playwright, cirka 1 min), eller en del i taget: node test/utrustningsbonus.js butiken (delar: varldarna, reglerna, resan, kasten, trycken, lugnt, butiken, skarmar).
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna(o = {}, { flik = 'hinken', spel } = {}) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 760 }, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));      // fisket och kortet är desamma utan 3D-vyn, men går mycket fortare här
    await s.addInitScript(spel => { Element.prototype.requestFullscreen = async () => {}; if (spel && !localStorage['fiske-prototyp-v1']) localStorage['fiske-prototyp-v1'] = JSON.stringify(spel); }, spel);
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Utrustningsbonus && window.__bat && window.__bat.redo, null, { timeout: 30000 });
    await s.evaluate(() => {
      for (const a of window.ARTER) SPEL.S.idx[a.id] = { antal: 1, tyngst: 1e6, bast: 1, forst: 1, storlek: {}, look: {}, orig: {} };
      Fiske.procentFran = 0; window.sparat = () => { const d = JSON.parse(localStorage['fiske-prototyp-v1']); return [d.hink.map(f => f.pris).join(), d.pengar]; };
      window.regn = r => { VADER.prova = { regn: r }; }; regn(0); Samlingar.kolla = () => {};
      // man äger de n första av varje sort utöver den man börjar med, i världen man är i
      window.ager = (spo, bete, bat) => { const U = UTRUSTNING; SPEL.S.utr.ager = [...U.spon.slice(0, spo + 1), ...U.beten.slice(0, bete + 1), ...U.batar.slice(0, bat + 1)].map(x => x.id); };
      window.pokaler = n => { SPEL.S.pokaler = Object.fromEntries(Samlingar.SJOAR.slice(0, n).map((o, i) => [o.id, i + 1])); };
      window.visa = (utan, mer) => { window.klar = false; SPEL.S.hink.length = 0; SPEL.S.pengar = 0; SPEL.spara(); const B = Utrustningsbonus.bonus(), f = { uid: Date.now(), sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, t: 1, pris: B > 1 ? Math.max(utan + 1, Math.round(utan * B)) : utan, ...(B > 1 && { utrustning: { utan, lista: Utrustningsbonus.lista() } }), ...mer }; Summabonus.ge([f]); Fiske.visaFangst(f).then(() => { window.klar = true; }); return f.pris; };
      const R = Math.random; window.lika = fn => { Math.random = () => .4; try { return fn(); } finally { Math.random = R; } };      // samma fisk varje gång
    });
    if (flik) await s.click(`#flikar [data-v=${flik}]`);
    return s;
  }
  const kortet = s => s.waitForFunction(() => document.querySelector('#lager [data-a=behall]')?.onclick, null, { timeout: 20000, polling: 'raf' });
  const lapparna = s => s.evaluate(() => [...document.querySelectorAll('.rb-lapp')].map(l => l.textContent.replace(/\u00a0/g, ' ')));
  const framme = (s, pris) => s.waitForFunction(p => +document.querySelector('.vtal')?.dataset.varde === p && document.querySelector('.rb-lapp:last-child.rb-klar') && !document.querySelector('.vtal').style.transform, pris, { timeout: 25000 });
  const stang = async s => { await s.evaluate(() => document.querySelector('#lager [data-a=behall]').click()); await s.waitForFunction(() => klar, null, { timeout: 15000 }); };
  const rester = s => s.evaluate(() => document.querySelectorAll('[class*=ub-],[class*=rb-]').length);

  async function varldarna() {   // id:na i alla världar står i den ordning man köper dem, sett från vilken värld som helst, och bilderna finns. Annars räknas det fel när man är i en annan värld
    const { starta, LISTA } = await import('../server/verktyg/spelet.mjs'), alla = Object.fromEntries(LISTA.map(v => [v.id, starta(v.id).kor('data.js', 'utrustning.js').UTRUSTNING])); let antal = 0;
    for (const [id, U] of Object.entries(alla)) for (const [typ, l] of [['spo', U.spon], ['bete', U.beten], ['bat', U.batar]]) l.forEach((x, i) => {
      antal += !!i; assert(!i || x.pris > l[i - 1].pris, `${id}: ${x.id} kostar mer än den före`);
      for (const fran in alla) { assert.deepStrictEqual({ ...alla[fran].steg(x.id) }, { typ, steg: i }, `${x.id} från ${fran}`); assert(fs.existsSync(path.join(rot, alla[fran].bild(x.id, id))), `${x.id} från ${fran}: ${alla[fran].bild(x.id, id)}`); }
    });
    assert.strictEqual(antal, 195, 'så många saker finns att köpa. Har det kommit fler: ändra här och i README.md, avsnittet Utrustningsbonusen'); assert.strictEqual(alla.norden.steg('okand'), null);
  }

  async function reglerna() {    // så mycket mer är fisken värd, för alla sorters fiskar, och vad som räknas
    const s = await oppna();
    const r = await s.evaluate(() => {
      const U = UTRUSTNING, S = SPEL.S, ut = {}, boss = () => lika(() => Fiske.bossFisk(Boss.BOSSAR.storgadda, 'prov', 2)), saga = () => lika(() => Fiske.sagoFisk(Saga.FISKAR[0], 'prov')), fisk = () => lika(() => Fiske.rollCatch({ id: 'hemsjon', varde: 500 }, 'start', 'mask')), par = f => [f.pris, f.utrustning && f.utrustning.utan, f.utrustning && f.utrustning.lista.map(x => [x.typ, +x.mer.toFixed(4)])];
      ager(0, 0, 0); ut.inget = [Utrustningsbonus.bonus(), par(fisk()), 'utrustning' in fisk(), 'utrustning' in boss(), 'utrustning' in saga()]; const b0 = boss().pris, s0 = saga().pris;
      ager(1, 0, 0); ut.ett = [Utrustningsbonus.bonus(), par(fisk())]; ager(3, 2, 1); ut.sex = [Utrustningsbonus.bonus(), par(fisk())]; ager(99, 99, 99); ut.allt = [Utrustningsbonus.bonus(), par(fisk()), boss().pris / b0, saga().pris / s0];
      // tillsammans med pokalerna: på varandra, och pokalerna ser likadana ut som förut
      pokaler(2); const f = fisk(); ut.pokaler = [f.pokal.utan, f.utrustning.utan, f.pris]; pokaler(0);
      // gamla spel kan ha hoppat över saker, och en gåva kan göra det. De går inte att köpa längre, så de räknas. Saker som inte finns räknas inte, och trasiga listor gör ingenting
      S.utr.ager = [U.spon[0].id, U.beten[0].id, U.batar[0].id, U.spon[7].id, U.batar[2].id, 'finns-inte', 7, null]; ut.luckor = [Utrustningsbonus.bonus(), Utrustningsbonus.lista().map(x => x.typ)]; const hel = S.utr; S.utr = {}; ut.trasig = [Utrustningsbonus.bonus()]; S.utr = hel;
      // andra världar: allt läggs ihop, och bilden är från världen man är i om man har köpt något där, annars från den senaste
      S.varldar = { nordamerika: { utr: { ager: ['na_spo1', 'na_bete1', 'na_bat1', 'na_spo4', 'na_bete3'] } }, afrika: { utr: { ager: ['af_spo1', 'af_spo2', 'af_bete1', 'af_bat1'] } }, urtiden: {} }; ager(1, 0, 0); const l = Utrustningsbonus.lista();
      ut.spo2 = `img/spon/${U.spon[1].id}.webp`; ut.varldar = [+Utrustningsbonus.bonus().toFixed(4), l.map(x => [x.typ, +x.mer.toFixed(4), x.bild])]; ager(0, 0, 0); ut.borta = [+Utrustningsbonus.bonus().toFixed(4), Utrustningsbonus.lista().map(x => x.bild)]; S.varldar = undefined; ager(0, 0, 0);
      // minst en krona mer, även för den billigaste fisken
      ager(1, 0, 0); const R = Math.random; for (let i = 0; i < 400 && !ut.billig; i++) { Math.random = () => (i * .618) % 1; const f = Fiske.rollCatch({ id: 'hemsjon', varde: .01 }, 'start', 'mask'); if (f.utrustning.utan < 10) ut.billig = [f.utrustning.utan, f.pris]; } Math.random = R;
      // fiskhandlarens fisk: priset är detsamma, och kortet visar hur mycket av det som är pokalernas och utrustningens
      ager(10, 11, 5); pokaler(2); const h = { pris: 10000 }; Fiske.medBonusarnaI(h); const igen = { ...h }; Fiske.medBonusarnaI(igen); const h1 = { pris: 1 }; Fiske.medBonusarnaI(h1); ut.byte = [h.pokal.utan, h.utrustning.utan, h.pris, igen.pris, h1.pokal.utan, h1.utrustning.utan, h1.pris]; pokaler(0);
      return ut;
    }), x = (p, b) => Math.max(p + 1, Math.round(p * b)), [p0] = r.inget[1];
    assert.deepStrictEqual(r.inget, [1, [p0, undefined, undefined], false, false, false]); assert.deepStrictEqual(r.ett, [1.005, [x(p0, 1.005), p0, [['spo', .005]]]]); assert.deepStrictEqual(r.sex, [1.03, [x(p0, 1.03), p0, [['spo', .015], ['bete', .01], ['bat', .005]]]]);
    assert.deepStrictEqual(r.allt.slice(0, 2), [1.13, [x(p0, 1.13), p0, [['spo', .05], ['bete', .055], ['bat', .025]]]], 'hela Norden ger 13 %'); assert(Math.abs(r.allt[2] - 1.13) < .01 && Math.abs(r.allt[3] - 1.13) < .01, 'bossar och sagofiskar: ' + r.allt);
    assert.strictEqual(r.pokaler[0], p0); assert.strictEqual(r.pokaler[1], x(p0, 1.1)); assert(Math.abs(r.pokaler[2] - p0 * 1.1 * 1.13) <= 1.5, r.pokaler.join()); assert.deepStrictEqual(r.luckor, [1.045, ['spo', 'bat']]); assert.deepStrictEqual(r.trasig, [1]);
    assert.deepStrictEqual(r.varldar, [1.035, [['spo', .025, r.spo2], ['bete', .01, 'img/varldar/nordamerika/beten/na_bete3.webp']]]);
    assert.deepStrictEqual(r.borta, [1.03, ['img/varldar/afrika/spon/af_spo2.webp', 'img/varldar/nordamerika/beten/na_bete3.webp']]); assert(r.billig && r.billig[1] === r.billig[0] + 1, 'minst en krona: ' + r.billig);
    assert.deepStrictEqual(r.byte, [Math.round(Math.round(10000 / 1.13) / 1.1), Math.round(10000 / 1.13), 10000, 10000, 1, 2, 3]);
    // lappen slutar på rätt procent, priset stiger en gång för varje sort, och inget extra sparas. Utan köpta saker är kortet som förut
    for (const [a, text, steg] of [[[1, 0, 0], '+0,5 %', 1], [[0, 3, 0], '+1,5 %', 1], [[0, 0, 5], '+2,5 %', 1], [[4, 0, 2], '+3 %', 2], [[10, 11, 5], '+13 %', 3]]) {
      const pris = await s.evaluate(a => { ager(...a); window.sett = []; const m = new MutationObserver(() => { const t = document.querySelector('.ub-lapp.rb-pa'); if (t && sett.at(-1) !== t.textContent) sett.push(t.textContent); }); m.observe(document.querySelector('#lager'), { childList: true, subtree: true, characterData: true, attributes: true }); return visa(20000); }, a); await framme(s, pris);
      assert.deepStrictEqual(await lapparna(s), [text]); assert.strictEqual(await s.evaluate(() => sett.length), steg, `${text}: ett steg för varje sort`); await s.waitForSelector('.ub-duk', { state: 'detached' }); await stang(s); assert.strictEqual(pris, Math.round(20000 * (1 + .005 * (a[0] + a[1] + a[2]))));
      assert.deepStrictEqual(await s.evaluate(() => ['utrustning' in SPEL.S.hink[0], localStorage['fiske-prototyp-v1'].includes('"utrustning":')]), [false, false], 'sparas inte');
    }
    await s.evaluate(() => { ager(0, 0, 0); visa(340); }); await kortet(s); assert.strictEqual(await rester(s), 0); await stang(s);
  }

  async function resan() {       // ett gammalt sparat spel får bonusen direkt, och den följer med på riktigt till en annan värld och tillbaka
    const s0 = await oppna(), spel = await s0.evaluate(() => { ager(10, 11, 5); SPEL.S.pengar = 5e6; SPEL.S.biljetter = { nordamerika: 1 }; SPEL.spara(); const d = JSON.parse(localStorage['fiske-prototyp-v1']); delete d.varldar; return d; }); await s0.close();
    const s = await oppna({}, { spel }), bonus = () => s.evaluate(() => [VARLD.id, +Utrustningsbonus.bonus().toFixed(4)]), till = async id => { await s.evaluate(id => { RESA.res(id); }, id); await s.waitForFunction(id => window.VARLD && VARLD.id === id && window.Utrustningsbonus && window.RESA && window.PROFIL && window.__bat && __bat.klar, id, { timeout: 40000 }); };      // sidan laddas om i den nya världen
    assert.deepStrictEqual(await bonus(), ['norden', 1.13]); await till('nordamerika'); assert.deepStrictEqual(await bonus(), ['nordamerika', 1.13]);
    assert.deepStrictEqual(await s.evaluate(() => { SPEL.S.pengar = 1e9; const U = UTRUSTNING; for (const l of [U.spon, U.beten, U.batar]) utrustning.kop(l[1].id); return [+Utrustningsbonus.bonus().toFixed(4), Utrustningsbonus.lista().map(x => [x.bild, +x.mer.toFixed(4)])]; }), [1.145, [['img/varldar/nordamerika/spon/na_spo2.webp', .055], ['img/varldar/nordamerika/beten/na_bete2.webp', .06], ['img/varldar/nordamerika/bat/na_bat2.webp', .03]]]);
    // har man gjort om båten är det den som kommer på kortet
    await s.evaluate(() => { BATSTIL.satt({ farg: BATSTIL.FARGER[1].id }); }); await s.waitForFunction(() => BATSTIL.min()?.bild && Utrustningsbonus.lista()[2].bild === BATSTIL.min().bild.src, null, { timeout: 10000 });
    await s.evaluate(() => SPEL.spara()); await till('norden'); assert.deepStrictEqual(await bonus(), ['norden', 1.145]);
  }

  async function kasten() {      // riktiga kast från båten, med två fiskar: bara utrustningen, sedan med regn (smälter inte ihop), och sist med både pokaler och regn (en enda procent till slut)
    const s = await oppna({ viewport: { width: 240, height: 400 } }, { flik: '' });
    await s.evaluate(() => { Fiske.vantetid = () => .3; Haj.slump = () => ''; Saga.slump = () => null; Fiske.niva = () => 0; Fiske.antalFiskar = () => 2; Boss.auto = Boss.autoSaga = () => null; ager(10, 11, 5); const ihop = Summabonus.ge; window.innan = {}; Summabonus.ge = l => { for (const f of l) innan[f.uid] = [f.pokal ? f.pokal.utan : f.utrustning.utan, f.utrustning.utan, f.pris]; ihop(l); }; });
    for (const [pok, blott] of [[0, 0], [0, 1], [2, 1]]) {
      await s.evaluate(([p, r]) => { pokaler(p); regn(r); SPEL.S.hink.length = 0; }, [pok, blott]);
      await s.waitForFunction(() => { if (__bat.fiske.fas === 'sitter') document.getElementById('batKasta').click(); return __bat.fiske.fas === 'siktar'; }, null, { timeout: 25000, polling: 50 });
      await s.waitForFunction(() => __bat.fiske.fas === 'napp', null, { timeout: 15000, polling: 'raf' }); await s.evaluate(() => document.getElementById('batKasta').click());
      for (let i = 0; i < 2; i++) {
        await kortet(s); const v = await s.evaluate(async () => { const kort = document.querySelector('.fangst'), sett = [], bild = () => new Promise(requestAnimationFrame); while (!document.querySelector('.rb-lapp:last-child.rb-klar')) { const pa = [...document.querySelectorAll('.rb-pa')].pop(), vem = pa && ['pb', 'ub', 'rb', 'su'].find(k => pa.classList.contains(k + '-lapp')); if (vem && sett.at(-1) !== vem) sett.push(vem); await bild(); } while (document.querySelector('.fangst .knappar').matches('.vk-gomd,.vk-last')) await bild(); document.querySelector('#lager [data-a=behall]').click(); while (kort.isConnected) await bild(); const f = SPEL.S.hink.at(-1); return { sett: [...new Set(sett)], innan: innan[f.uid], f }; });
        const [grund, utr, fore] = v.innan, vad = JSON.stringify([pok, blott, v]); assert.strictEqual(utr, pok ? Math.max(grund + 1, Math.round(grund * 1.1)) : grund, vad); const ska = Math.max(utr + 1, Math.round(grund * (pok ? 1.1 : 1) * 1.13)); assert(Math.abs((blott ? v.f.regn : v.f.pris) - ska) <= 1, vad);
        if (!pok) assert.strictEqual(v.f.pris, fore, 'utrustningen får dem inte att smälta ihop ' + vad); else assert.strictEqual(v.f.pris, Math.max(fore + 1, Math.round(fore + grund * .03)), 'men räknas med när de gör det: en procent var ' + vad); assert(!('utrustning' in v.f), vad);
      }
    }
  }

  async function trycken(del) {  // när man än trycker sparas och betalas hela värdet, och hela priset och procenten syns innan kortet försvinner
    const s = await oppna(); let fore = 0, mitt = 0, efter = 0; await s.evaluate(() => ager(10, 11, 5));
    for (const [i, ms] of [[0, 0], [1, 600], [0, 900], [1, 1150], [0, 1400], [1, 1650], [0, 1900], [1, 2150], [0, 2600], [1, 4500]].filter((_, j) => j % 2 === del)) {
      const knapp = i ? 'salj' : 'behall', pris = await s.evaluate(() => visa(340)); assert.strictEqual(pris, 384); await kortet(s);
      const r = await s.evaluate(async ([knapp, ms]) => {
        const bild = () => new Promise(requestAnimationFrame), t0 = performance.now(); while (performance.now() - t0 < ms) await bild();
        const kort = document.querySelector('.fangst'), bredd = kort.getBoundingClientRect().width, v = document.querySelector('.vtal'), varde = +v.dataset.varde, pa = !!document.querySelector('.rb-pa,.ub-duk');
        document.querySelector(`#lager [data-a=${knapp}]`).click(); const direkt = sparat(); let hela = '';
        while (kort.isConnected && kort.getBoundingClientRect().width > bredd * .97) { hela = v.dataset.varde + [...document.querySelectorAll('.rb-pa')].map(l => l.textContent).join('') + document.querySelectorAll('.ub-duk').length; await bild(); }
        while (!klar) await bild(); return { varde, pa, direkt, sedan: sparat(), hela: hela.replace(/\u00a0/g, ' ') };
      }, [knapp, ms]), ratt = knapp === 'behall' ? [String(pris), 0] : ['', pris], vad = `${knapp} efter ${ms} ms`;
      assert.deepStrictEqual(r.direkt, ratt, vad); assert.deepStrictEqual(r.sedan, ratt, vad); assert(r.hela === '384+13 %0' || r.varde >= pris && r.hela.startsWith('384+13 %'), vad + ': ' + r.hela); r.varde >= pris ? efter++ : r.pa ? mitt++ : fore++; assert.strictEqual(await rester(s), 0, 'inget blir kvar');
    }
    return [fore, mitt, efter];
  }

  async function lugnt() {       // mindre rörelse i telefonens inställningar: hela priset och lappen direkt, på kortet och i Butiken
    const s = await oppna({ reducedMotion: 'reduce' }), pris = await s.evaluate(() => { ager(10, 11, 5); return visa(340); }); await kortet(s);
    await s.waitForFunction(p => +document.querySelector('.vtal').dataset.varde === p, pris, { timeout: 4000 }); assert.deepStrictEqual([await lapparna(s), await s.evaluate(() => [!!document.querySelector('.rb-pa'), document.querySelectorAll('.ub-duk').length])], [['+13 %'], [true, 0]]); await stang(s);
    await s.evaluate(() => { ager(1, 0, 0); SPEL.S.pengar = 1e6; }); await s.click('#flikar [data-v=butik]'); await s.evaluate(() => document.querySelector('[data-kop]').click()); assert.deepStrictEqual(await s.evaluate(() => [document.querySelector('.ub-kopt').textContent.replace(/\u00a0/g, ' '), !!document.querySelector('.ub-flyg')]), ['All fisk är värd 1 % mer', false]);
  }

  async function butiken() {     // raden om bonusen står på nästa sak men inte på den man har, och när man köper något flyger lappen upp och ökar procenten
    for (const [width, height] of [[390, 760], [320, 568], [844, 390]]) {
      const s = await oppna({ viewport: { width, height } }), vad = `${width}x${height}`; await s.evaluate(() => { ager(3, 0, 0); SPEL.S.pengar = 1e7; }); await s.click('#flikar [data-v=butik]'); await s.waitForTimeout(500);
      for (const [flik, text] of [['spo', ['1,5 %', '2 %']], ['bete', ['2 %', '2,5 %']], ['bat', ['2,5 %', '3 %']]]) {
        await s.evaluate(f => document.querySelector(`[data-f=${f}]`).click(), flik); await s.waitForTimeout(500);
        const rader = await s.evaluate(() => [...document.querySelectorAll('.sak:not(.last)')].filter(x => x.checkVisibility()).map(x => [x.classList.contains('anv'), (x.innerText.match(/All fisk värd\s+(.*)/) || [])[1]?.replace(/\u00a0/g, ' ')])); assert(rader.some(r => !r[0]), vad); for (const [anv, rad] of rader) assert.strictEqual(rad, anv ? undefined : '+0,5 % i alla världar', `${vad} ${flik}`);
        const r = await s.evaluate(async () => {
          const bild = () => new Promise(requestAnimationFrame), text = e => e.textContent.replace(/\u00a0/g, ' '), knapp = [...document.querySelectorAll('[data-kop]')].find(x => x.checkVisibility()); knapp.scrollIntoView({ block: 'center' }); await bild(); knapp.click(); const rad = document.querySelector('.toast'), tal = rad.querySelector('.ub-tal'), sett = [], utanfor = []; let flog = false;
          while (rad.isConnected) { if (sett.at(-1) !== text(tal)) sett.push(text(tal)); const f = document.querySelector('.ub-flyg'); if (f) { flog = true; const r = f.firstChild.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) utanfor.push([r.left, r.top]); } const r = rad.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth) utanfor.push('raden'); await bild(); }
          return { sett, flog, utanfor, kvar: document.querySelectorAll('.ub-flyg,.ub-kopt').length };
        }); assert.deepStrictEqual(r, { sett: text, flog: true, utanfor: [], kvar: 0 }, `${vad} ${flik}`);
      }
      // köper man två i rad räknas båda, och den första lappen försvinner
      assert.deepStrictEqual(await s.evaluate(async () => { const kop = () => [...document.querySelectorAll('[data-kop]')].find(x => x.checkVisibility()).click(); kop(); await new Promise(r => setTimeout(r, 150)); kop(); while (document.querySelector('.ub-flyg')) await new Promise(requestAnimationFrame); return document.querySelector('.ub-tal').textContent.replace(/\u00a0/g, ' '); }), '4 %'); await s.close();
    }
  }

  async function skarmar() {     // lappen täcker varken ordet eller siffran, spöet och båten håller sig på duken, och duken på skärmen
    await Promise.all([[390, 760], [320, 568], [844, 390], [568, 260], [1024, 768]].map(async ([width, height]) => {
      const s = await oppna({ viewport: { width, height } });
      for (const [utan, regnet, pok] of [[5, 0, 0], [12345678, 0, 0], [1029, 1, 2]]) {
        const pris = await s.evaluate(([utan, regnet, pok]) => { ager(9, 11, 5); const mer = { sp: 'svartmunnad_smorbult' }; if (regnet) { mer.regn = Math.round(utan * 1.125); mer.pris = Math.round(mer.regn * 1.2); } if (pok) { pokaler(pok); mer.pokal = { utan: Math.round(utan / 1.1), lista: Samlingar.bonusar() }; pokaler(0); } return visa(utan, mer); }, [utan, regnet, pok]);
        const d = await (await s.waitForSelector('.ub-duk', { timeout: 20000 })).evaluate(d => d.getBoundingClientRect().toJSON()); assert(d.left >= -1 && d.top >= -1 && d.right <= width + 1 && d.bottom <= height + 1, `duken ${width}x${height}: ${JSON.stringify(d)}`);
        await framme(s, pris); await s.waitForTimeout(700);
        const r = await s.evaluate(() => { const b = e => e.getBoundingClientRect().toJSON(), q = x => document.querySelector(x), l = [...document.querySelectorAll('.rb-pa:not(.rb-bort) .rb-plats')]; return { ruta: b(q('.varde')), ord: b(q('.rb-ord')), l: l.map(b), text: l.map(x => x.textContent), tal: b(q('.vtal')) }; }), vad = `${width}x${height}, ${pris} kr: ${JSON.stringify(r)}`, sist = r.l[r.l.length - 1];
        r.l.forEach((l, i) => assert(l.left >= (i ? r.l[i - 1] : r.ord).right + .8, 'lapparna bredvid varandra ' + vad)); assert(r.ord.left >= r.ruta.left + 2 && sist.right <= r.ruta.right - 2 && sist.top >= r.ruta.top, 'i rutan ' + vad); assert(sist.bottom <= r.tal.top + r.tal.height * .2, 'ovanför siffran ' + vad);
        assert(Math.abs((r.ord.left + sist.right) - (r.ruta.left + r.ruta.right)) < 3, 'mitt i rutan ' + vad); assert.strictEqual(r.l.length, 1, 'en enda lapp till slut ' + vad); if (!pok) assert.strictEqual(r.text[0], '+12,5\u00a0%'); await stang(s);
      }
    }));
  }

  const vilka = process.argv[2], kor = f => !vilka || vilka === f.name;
  await Promise.all([varldarna, reglerna, kasten, lugnt].filter(kor).map(f => f()).concat(kor(trycken) ? Promise.all([trycken(0), trycken(1)]).then(([a, b]) => { const [fore, mitt, efter] = a.map((x, i) => x + b[i]); assert(fore > 1 && mitt > 1 && efter > 0, `${fore} tryck före utrustningen, ${mitt} under och ${efter} efter`); }) : []));
  for (const f of [resan, butiken, skarmar]) if (kor(f)) await f();
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Utrustningsbonusen: alla prov går igenom');
})().catch(e => { console.error(e); process.exit(1); });
