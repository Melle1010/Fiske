// Kontrollerar Lyckopriser (prototyp/lycka.js): bonusen är så stor i snitt som eventet säger, tärningen studsar fler gånger ju större bonusen är, procenten
// och priset stiger för varje studs, knapparna ger alltid hela värdet när man än trycker, och pokalerna, tärningen och regnet spelas i tur och ordning. Var lappen hamnar på olika skärmar kollas i test/regnbonus.js.
// Kör: node test/lycka.js (behöver Playwright, cirka 1 min), eller en del i taget: node test/lycka.js allaTre
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [], wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna(o = {}, kartan) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 760 }, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack)); await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; });
    await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));      // fisket och kortet är desamma utan 3D-vyn, men går mycket fortare här
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Lycka && window.__bat && window.__bat.redo, null, { timeout: 30000 });
    await s.evaluate(() => {
      for (const a of window.ARTER) SPEL.S.idx[a.id] = { antal: 1, tyngst: 1e6, bast: 1, forst: 1, storlek: {}, look: {}, orig: {} };
      VADER.prova = { regn: 0 }; Fiske.procentFran = 0; window.sparat = () => { const d = JSON.parse(localStorage['fiske-prototyp-v1']); return [d.hink.map(f => f.pris).join(), d.pengar]; };
      window.visa = f => { window.klar = false; f = { uid: Date.now(), sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, t: 1, ...f }; Summabonus.ge([f]); Fiske.visaFangst(f).then(() => { window.klar = true; }); };
      window.lappen = () => (document.querySelector('.ly-lapp') || {}).textContent?.replace(/[\u00a0\s]/g, ' '); window.syns = () => !!document.querySelector('.ly-lapp.rb-pa');
    });
    if (!kartan) await s.click('#flikar [data-v=hinken]'); return s;
  }
  const kortet = s => s.waitForFunction(() => document.querySelector('#lager [data-a=behall]')?.onclick, null, { timeout: 20000, polling: 'raf' }), rester = s => s.evaluate(() => document.querySelectorAll('[class*=ly-]').length);

  async function snittet() {     // i snitt lika mycket som eventet säger, minst 5 % och högst tio gånger det som lottas ovanpå
    const s = await oppna(), r = await s.evaluate(() => [.1, .25, .8].map(m => { let n = 0, a = 9, b = 0; for (let i = 0; i < 4e5; i++) { const x = Lycka.bonus(m); n += x; a = Math.min(a, x); b = Math.max(b, x); } return [m, n / 4e5, a, b]; }));
    for (const [m, snitt, minst, hogst] of r) assert(Math.abs(snitt / m - 1) < .04 && minst >= .05 && hogst <= .05 + (m - .05) * 10 + 1e-9, JSON.stringify(r));
    assert.deepStrictEqual(await s.evaluate(() => { const f = [{ pris: 1 }, { pris: 1000 }]; Lycka.ge(f); return f; }), [{ pris: 1 }, { pris: 1000 }], 'inget event, ingen bonus');
    await s.context().close();
  }
  async function studsar() {     // större bonus = fler studsar. Procenten stiger varje gång, och till slut stämmer både den och priset
    await Promise.all([[108, 100, 2], [120, 100, 3], [150, 100, 4], [290, 100, 5], [2, 1, 5]].map(async ([pris, lycka, antal]) => {
      const s = await oppna(); await s.evaluate(f => visa(f), { pris, lycka });
      const r = await s.evaluate(async () => { const steg = [], bild = () => new Promise(requestAnimationFrame); let tarning = false; while (!document.querySelector('.ly-inne')) { if (syns() && steg.at(-1) !== parseInt(lappen().slice(1))) steg.push(parseInt(lappen().slice(1))); tarning ||= !!document.querySelector('.ly-tarning'); await bild(); } return { steg, tarning }; });
      assert(r.tarning && r.steg.length === antal && r.steg.every((x, i) => !i || x > r.steg[i - 1]), `${pris} kr: ${JSON.stringify(r)}`); assert.strictEqual(r.steg.at(-1), Math.round((pris / lycka - 1) * 100));
      await s.waitForFunction(p => +document.querySelector('.vtal').dataset.varde === p, pris, { timeout: 5000 }); assert(!await s.$('.ly-tarning'), 'tärningen är kvar'); await s.context().close();
    }));
  }
  async function trycken() {     // när man än trycker sparas och betalas hela värdet, och hela priset och procenten syns innan kortet försvinner
    const s = await oppna(); let fore = 0, mitt = 0, efter = 0;
    for (const [i, ms] of [0, 700, 1900, 2300, 2700, 3000, 3400, 6000].entries()) {
      const pris = 408, knapp = i % 2 ? 'salj' : 'behall'; await s.evaluate(f => { SPEL.S.hink.length = 0; SPEL.S.pengar = 0; SPEL.spara(); visa(f); }, { pris, lycka: 300 }); await kortet(s);
      const r = await s.evaluate(async ([knapp, ms]) => {
        const bild = () => new Promise(requestAnimationFrame), t0 = performance.now(); while (performance.now() - t0 < ms) await bild();
        const kort = document.querySelector('.fangst'), bredd = kort.getBoundingClientRect().width, v = document.querySelector('.vtal'), varde = +v.dataset.varde, pa = syns();
        document.querySelector(`#lager [data-a=${knapp}]`).click(); const direkt = sparat(); let hela = ''; while (kort.isConnected && kort.getBoundingClientRect().width > bredd * .97) { hela = v.dataset.varde + lappen() + (syns() ? ' syns' : '') + (document.querySelector('.ly-tarning') ? ' tärning' : ''); await bild(); }
        while (!klar) await bild(); return { varde, pa, direkt, sedan: sparat(), hela };
      }, [knapp, ms]), ratt = knapp === 'behall' ? [String(pris), 0] : ['', pris];
      assert.deepStrictEqual([r.direkt, r.sedan, r.hela], [ratt, ratt, pris + '+36 % syns'], `${knapp} efter ${ms} ms`); r.varde >= pris ? efter++ : r.pa ? mitt++ : fore++; assert.strictEqual(await rester(s), 0, 'inget blir kvar');
    }
    assert(fore > 1 && mitt > 0 && efter > 0, `${fore} tryck före tärningen, ${mitt} under och ${efter} efter`);
    await s.evaluate(() => visa({ pris: 408 })); await kortet(s); assert.strictEqual(await rester(s), 0, 'en vanlig fisk har inget av det'); await s.context().close();
  }
  async function medRegn() {     // regnar det också kommer tärningen först och dropparna sedan, och bara regnet fyller rutan
    const s = await oppna(); await s.evaluate(() => visa({ pris: 180, regn: 150, lycka: 100 })); await s.waitForFunction(() => document.querySelector('.ly-inne') && document.querySelector('.rb-klar:not(.ly-lapp)') && +document.querySelector('.vtal').dataset.varde === 180, null, { timeout: 15000 });
    assert.deepStrictEqual(await s.evaluate(() => [lappen(), !!document.querySelector('.ly-guld'), !!document.querySelector('.ly-lager'), !!document.querySelector('.rb-vatten')]), ['+50 %', false, false, true]); await s.context().close();
  }
  async function allaTre() {    // ett riktigt kast i regn, med två pokaler och Lyckopriser: pokalerna, sedan tärningen och sist dropparna, en i taget
    await Promise.all([[390, 760], [430, 900], [320, 568]].map(async ([width, height]) => {
      const s = await oppna({ viewport: { width, height } }, true);
      await s.evaluate(() => {
        const mer = LIVE.mer; LIVE.mer = k => k === 'lycka' ? 1.2 : mer(k); Fiske.vantetid = () => .3; Haj.slump = () => ''; Saga.slump = () => null; Fiske.niva = () => 0; Fiske.antalFiskar = () => 1;
        SPEL.S.pokaler = Object.fromEntries(Samlingar.SJOAR.slice(0, 2).map((o, i) => [o.id, i + 1])); VADER.prova = { regn: 1 }; SPEL.S.hink.length = 0;
        const ihop = Summabonus.ge; window.innan = {}; Summabonus.ge = l => { for (const f of l) innan[f.uid] = [f.pokal.utan, f.pris]; ihop(l); };      // priset utan bonusar, och det innan de har slagits ihop
      });
      await s.waitForFunction(() => { if (__bat.fiske.fas === 'sitter') document.getElementById('batKasta').click(); return __bat.fiske.fas === 'siktar'; }, null, { timeout: 15000, polling: 50 });
      await s.waitForFunction(() => __bat.fiske.fas === 'napp', null, { timeout: 15000, polling: 'raf' }); await s.evaluate(() => document.getElementById('batKasta').click()); await kortet(s);
      const r = await s.evaluate(async () => {
        const bild = () => new Promise(requestAnimationFrame), q = x => document.querySelector(x), ordning = [], ikoner = new Set(), fel = []; let fore = 0;
        while (!q('.rb-lapp:last-child.rb-klar')) {
          const nu = +q('.vtal').dataset.varde, pa = [...document.querySelectorAll('.rb-pa')], sist = pa.at(-1), vem = !sist ? '' : sist.matches('.pb-lapp') ? 'pokal' : sist.matches('.ly-lapp') ? 'tärning' : 'regn';
          if (vem && ordning.at(-1) !== vem) ordning.push(vem); if (nu < fore) fel.push(`priset sjönk från ${fore} till ${nu}`); fore = nu;
          if (vem === 'regn') { ikoner.add(document.querySelectorAll('.rb-liten:not(.rb-bort)').length); if (q('.ly-tarning')) fel.push('tärningen flyger när regnet har börjat'); if (!q('.ly-inne')) fel.push('tärningen hann inte in i lappen'); }
          if (vem === 'tärning' && q('.pb-pokal')) fel.push('en pokal flyger när tärningen har landat');
          await bild();
        }
        const tal = () => [...document.querySelectorAll('.fakta .rb-tal')].map(t => parseInt(t.textContent.slice(1))), procent = tal(); while (!q('.su-lapp.rb-klar') || q('.vtal').style.transform) await bild();      // till sist smälter de ihop till en enda (summabonus.js)
        const summan = tal(); document.querySelector('#lager [data-a=behall]').click(); const f = SPEL.S.hink[0], rad = Dagbok.ko.filter(r => r[1] === 'fangst').at(-1)[2]; return { ordning, ikoner: [...ikoner], fel, visas: +q('.vtal').dataset.varde, f, procent, summan, innan: innan[f.uid], loggat: rad.slice(6) };
      }), vad = `${width}x${height}: ${JSON.stringify(r)}`;
      assert.deepStrictEqual([r.ordning, r.fel], [['pokal', 'tärning', 'regn'], []], vad); assert.strictEqual(r.visas, r.f.pris, vad); assert.strictEqual(r.innan[1], Math.max(r.f.regn + 1, Math.round(r.f.regn * 1.2)), vad); assert.strictEqual(r.f.pris, Math.max(r.innan[1] + 1, Math.round(r.innan[1] + r.innan[0] * .03)), 'en procent till för varje bonus ' + vad);
      assert(r.f.regn > r.f.lycka && !('pokal' in r.f) && !('ihop' in r.f), vad); assert.deepStrictEqual(r.loggat, [1, r.procent[1]], 'loggen har det som Lyckopriser gav ' + vad); assert.deepStrictEqual([r.procent[0], r.procent[1], r.procent[2]], [10, Math.round((r.f.regn / r.f.lycka - 1) * 100), 20], vad); assert.deepStrictEqual(r.summan, [Math.round((1.1 * (1 + r.procent[1] / 100) * 1.2 - 1) * 100) + 3], vad);
      assert.deepStrictEqual(r.ikoner, [{ 390: 1, 430: 2, 320: 0 }[width]], 'ikonerna bredvid regnets lapp är lika många hela tiden ' + vad); await s.context().close();
    }));
  }
  async function trycktAllaTre() {      // man trycker på knappen under pokalerna, tärningen, regnet eller efteråt: alltid hela värdet, och inget blir kvar
    await Promise.all([0, 1].map(async del => {
      const s = await oppna(), lista = await s.evaluate(() => { SPEL.S.pokaler = { [Samlingar.SJOAR[0].id]: 1, [Samlingar.SJOAR[1].id]: 2 }; const l = Samlingar.bonusar(); SPEL.S.pokaler = {}; return l; });
      for (const [i, ms] of [600, 1900, 2300, 2900, 3500, 4100, 4600, 5200].entries()) if (i % 2 === del) {
        await s.evaluate(f => { SPEL.S.hink.length = 0; SPEL.S.pengar = 0; SPEL.spara(); visa(f); }, { pris: 475, regn: 396, lycka: 330, pokal: { utan: 300, lista } }); await kortet(s);
        const hela = await s.evaluate(async ms => {
          const bild = () => new Promise(requestAnimationFrame), t0 = performance.now(); while (performance.now() - t0 < ms) await bild(); const kort = document.querySelector('.fangst'), bredd = kort.getBoundingClientRect().width; document.querySelector('#lager [data-a=behall]').click(); let hela = sparat().join() + ' ';
          let sist = ''; while (kort.isConnected && kort.getBoundingClientRect().width > bredd * .97) { sist = document.querySelector('.vtal').dataset.varde + [...document.querySelectorAll('.rb-pa')].map(l => l.textContent).join('') + document.querySelectorAll('.pb-pokal,.ly-tarning,.rb-droppe').length; await bild(); } while (!klar) await bild(); return (hela + sist).replace(/\u00a0/g, ' ');
        }, ms); assert.strictEqual(hela, '484,0 484+61 %0', `tryck efter ${ms} ms`); assert.strictEqual(await s.evaluate(() => document.querySelectorAll('[class*=ly-],[class*=pb-],[class*=rb-]').length), 0, 'inget blir kvar');
      } await s.context().close();
    }));
  }
  async function lugnt() {       // mindre rörelse i telefonens inställningar: hela priset och lappen direkt, utan tärning
    const s = await oppna({ reducedMotion: 'reduce' }); await s.evaluate(() => visa({ pris: 24, lycka: 20 })); await kortet(s); await s.waitForFunction(() => +document.querySelector('.vtal').dataset.varde === 24, null, { timeout: 4000 });
    assert.deepStrictEqual(await s.evaluate(() => [lappen(), syns(), !!document.querySelector('.ly-inne'), !!document.querySelector('.ly-tarning')]), ['+20 %', true, true, false]); await s.context().close();
  }

  const vilka = process.argv[2], delar = [[snittet, trycken], [medRegn, lugnt, trycktAllaTre], [allaTre], [studsar]];
  for (const d of delar) await Promise.all(d.filter(f => !vilka || vilka === f.name).map(f => f()));
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Lyckopriser: alla prov går igenom');
})().catch(e => { console.error(e); process.exit(1); });
