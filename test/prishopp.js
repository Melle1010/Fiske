// Kontrollerar priset på fångstkortet (raknaPris i prototyp/app.js): när man än trycker på Behåll eller Sälj ska fisken sparas och
// betalas med hela sitt pris, och hela priset ska synas en stund på kortet innan det försvinner. Vikten bredvid (raknaVikt) räknas upp
// rakt från noll och ska också vara framme innan kortet försvinner.
// Kör: node test/prishopp.js (behöver Playwright, cirka 4 min), eller en del i taget: node test/prishopp.js vikten (delar: trycken, lugnt, vikten).
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna(o = {}) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; });      // annars går spelet till helskärm vid första trycket (helskarm.js)
    await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));      // kortet är detsamma utan 3D-vyn, men går mycket fortare här
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Varde && window.__bat && window.__bat.redo, null, { timeout: 30000 });
    await s.click('#flikar [data-v=hinken]');      // kartan ritas inte i den här fliken, så proven går fortare
    await s.evaluate(() => {
      for (const a of window.ARTER) SPEL.S.idx[a.id] = { antal: 1, tyngst: 1, bast: 1, forst: 1, storlek: {}, look: {}, orig: {} };
      // talet som hjulen visar just nu, och hela tal bara när alla hjul står stilla
      window.visat = (vad = '.vtal') => { const h = [...document.querySelectorAll(vad + ' .siffra')].map(x => +x.style.getPropertyValue('--y')); return h.length && h.every(y => Math.abs(y - Math.round(y)) < .001) ? +h.map(y => Math.round(y) % 10).join('') : null; };
      Fiske.procentFran = 0; window.sparat = () => { const d = JSON.parse(localStorage['fiske-prototyp-v1']); return [d.hink.map(f => f.pris).join(), d.pengar]; };
    });
    return s;
  }
  // visar kortet, trycker på knappen `ms` efter att priset har börjat räknas och följer kortet tills det är borta
  async function prova(s, pris, knapp, ms, extra = '') {
    await s.evaluate(pris => { SPEL.S.hink.length = 0; SPEL.S.pengar = 0; SPEL.spara(); window.klar = false; Fiske.visaFangst({ uid: Date.now(), sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 3.4, t: 1, pris }).then(() => { window.klar = true; }); }, pris);
    await s.waitForFunction(() => document.querySelector('#lager [data-a=behall]')?.onclick, null, { timeout: 8000, polling: 'raf' });
    const r = await s.evaluate(async ([knapp, ms, extra, pris]) => {
      const bild = () => new Promise(requestAnimationFrame), t0 = performance.now(); while (performance.now() - t0 < ms) await bild();
      const kort = document.querySelector('.fangst'), bredd = kort.getBoundingClientRect().width, varde = +document.querySelector('.vtal').dataset.varde;
      document.querySelector(`#lager [data-a=${knapp}]`).click(); const direkt = sparat(), t1 = performance.now(); let syntes = 0, forra = t1, vikten = visat('.vikttal');      // kortet krymper när det flyger till hinken
      if (extra) document.querySelector(`#lager [data-a=${extra}]`).click();
      while (kort.isConnected && kort.getBoundingClientRect().width > bredd * .97) { await bild(); const t = performance.now(); if (visat() === pris && kort.isConnected) syntes += t - forra; forra = t; if (kort.isConnected) vikten = visat('.vikttal'); }
      const lamnar = performance.now() - t1; while (!klar) await bild();
      return { varde, vikten, direkt, syntes, lamnar, sedan: sparat(), pengar: SPEL.S.pengar };
    }, [knapp, ms, extra, pris]);
    const ratt = knapp === 'behall' ? [String(pris), 0] : ['', pris], vad = `${pris} kr, ${knapp} efter ${ms} ms (kortet visade ${r.varde})`;
    assert.deepStrictEqual(r.direkt, ratt, vad + ': sparas med hela priset i samma ögonblick'); assert.deepStrictEqual(r.sedan, ratt, vad + ': rätt även efteråt');
    if (r.varde < pris) assert(r.syntes > 350, `${vad}: hela priset syntes bara ${Math.round(r.syntes)} ms`); else if (knapp === 'salj') assert(r.lamnar < 400, `${vad}: kortet väntade ${Math.round(r.lamnar)} ms i onödan`);
    assert.strictEqual(r.vikten, 34, vad + ': hela vikten syns när kortet försvinner');
    assert(r.lamnar < 1500, `${vad}: kortet låg kvar ${Math.round(r.lamnar)} ms`);
    return r;
  }

  let mitt = 0, efter = 0; const med = d => !process.argv[2] || process.argv[2] === d;
  const priser = async par => { for (const [pris, forst] of par) {
    const s = await oppna(), andra = forst === 'behall' ? 'salj' : 'behall';
    for (const ms of [0, 300, 600, 1000, 1500, 2100, 2800, 4200]) for (const k of [forst, andra]) { const r = await prova(s, pris, k, ms); r.varde < pris ? mitt++ : efter++; }
    // bara det första trycket räknas, även medan kortet väntar på att priset ska bli klart
    await prova(s, pris, 'behall', 600, 'behall'); await prova(s, pris, 'behall', 600, 'salj'); await prova(s, pris, 'salj', 600, 'behall'); await prova(s, pris, 'salj', 600, 'salj');
    // pengabrickan och hinken visar samma sak
    await s.waitForFunction(p => +document.querySelector('#pengarTal').textContent.replace(/\D/g, '') === p, pris, { timeout: 6000 });
    await prova(s, pris, 'behall', 600); assert.strictEqual(await s.evaluate(() => +document.querySelector('#hinkLista .post strong').textContent.replace(/\D/g, '')), pris, 'hinken visar hela priset'); await s.context().close();
  } };
  if (med('trycken')) { await Promise.all([priser([[340, 'behall'], [24600, 'behall']]), priser([[2000, 'salj'], [640000, 'salj']])]);      // två åt gången: är datorn överlastad ligger kortet kvar för länge
  assert(mitt > 30 && efter > 8, `${mitt} tryck medan priset räknades och ${efter} efteråt`); }
  if (med('lugnt')) { // riktiga tryck med fingret, billig fisk och mindre rörelse i telefonens inställningar
    const s = await oppna({ reducedMotion: 'reduce' }); for (const k of ['behall', 'salj']) { await prova(s, 9, k, 0); await prova(s, 24600, k, 700); }
    const m = await oppna(); await prova(m, 9, 'behall', 0);
    for (const [k, hink, pengar] of [['behall', '7300', 0], ['salj', '7300', 7300]]) {
      await m.evaluate(() => { window.klar = false; SPEL.S.pengar = 0; if (SPEL.S.hink[0]?.pris !== 7300) SPEL.S.hink.length = 0; Fiske.visaFangst({ uid: Date.now(), sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, t: 1, pris: 7300 }).then(() => { window.klar = true; }); });
      await m.waitForFunction(() => { const v = document.querySelector('.vtal'); return v && +v.dataset.varde > 300; }, null, { polling: 'raf' }); await m.tap(`#lager [data-a=${k}]`); await m.waitForFunction(() => klar, null, { timeout: 5000 });
      assert.deepStrictEqual(await m.evaluate(() => sparat()), [hink, pengar]);
    }
  }
  // vikten räknas från noll till rätt text i gram, kilo och ton, sjunker aldrig och är framme senast när priset är det
  if (med('vikten')) await Promise.all([undefined, 'reduce'].map(async reducedMotion => {
    const s = await oppna({ reducedMotion }); for (const [kg, pris, text] of [[.043, 9, '43 g'], [.42, 60, '420 g'], [3.4, 2300, '3,4 kg'], [7, 340, '7 kg'], [241, 24600, '241 kg'], [1250, 640000, '1,25 ton'], [12000, 99, '12 ton']]) {
      const r = await s.evaluate(async ([kg, pris]) => {
        window.klar = false; Fiske.visaFangst({ uid: Date.now(), sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg, t: 1, pris }).then(() => { window.klar = true; });
        const v = document.querySelector('.vikttal'), forst = visat('.vikttal'), tal = []; let sen = false;
        while (visat() !== pris || !document.querySelector('#lager [data-a=behall]').onclick) { await new Promise(requestAnimationFrame); const n = +v.dataset.varde; if (n !== tal[tal.length - 1]) tal.push(n); sen = visat() === pris && visat('.vikttal') === null; }
        const ut = { forst, tal, sen, sist: visat('.vikttal'), text: v.textContent, skal: v.getAttribute('aria-label') }; document.querySelector('#lager [data-a=behall]').click(); while (!klar) await new Promise(requestAnimationFrame); return ut;
      }, [kg, pris]), vad = `${text}, ${pris} kr${reducedMotion ? ', mindre rörelse' : ''}: ${JSON.stringify(r)}`;
      assert.deepStrictEqual([r.forst, r.sen, r.sist, r.text, r.skal], [0, false, +text.replace(/\D/g, ''), text, text], vad); assert(r.tal.every((n, i) => !i || n > r.tal[i - 1]), vad); assert(reducedMotion || r.tal.length > 3, vad);
    }
  }));
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log(`Priset och vikten på fångstkortet: alla prov går igenom (${mitt} tryck medan det räknades, ${efter} efteråt)`);
})().catch(e => { console.error(e); process.exit(1); });
