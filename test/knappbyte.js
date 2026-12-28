// Övergångarna mellan Kasta, Vänta och den gula fiskknappen (prototyp/knappbyte.js): varje byte börjar precis där den gamla knappen syntes och slutar
// där den nya ligger, den riktiga knappen går att trycka på hela tiden, ingen kopia blir kvar, och ett nytt byte mitt i det förra fungerar.
// Kör: node test/knappbyte.js   (behöver Playwright, cirka en minut; en del i taget: node test/knappbyte.js skarmar avbrott)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', png: 'image/png' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; if (fil === 'live.json') d = '{"event":[]}'; else try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
const SKARMAR = [[320, 568], [360, 640], [390, 844], [667, 375], [844, 390], [820, 1180], [1180, 820], [1440, 900]], fel = [];
const SPAR = { pengar: 7480, hand: 1, hink: [], idx: { gadda: { antal: 1, tyngst: 2, bast: 5, forst: 1, storlek: { normal: 1 }, look: { vanlig: 1 }, orig: { vanlig: 1 }, bastF: null } }, kombo: {}, uid: 5, utr: { ager: ['bambu', 'mask', 'traeka'], spo: 'bambu', bete: 'mask', bat: 'traeka' } };
(async () => {
  await new Promise(r => server.listen(0, r)); const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function oppna(o) {
    const s = await (await wb.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(spar => { Element.prototype.requestFullscreen = async () => {}; localStorage.setItem('fiske-prototyp-v1', JSON.stringify(spar)); }, SPAR);
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.__bat && window.__bat.redo && window.LIVE && window.POV3D && window.UPPLASNING && window.UPPLASNING.sparrar.length, null, { timeout: 60000 });
    await s.evaluate(() => {
      Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); Haj.slump = () => ''; Saga.slump = () => null; Fiske.niva = () => 0; Fiske.vantetid = () => 1e6; __bat.bat.x -= 700; __bat.bat.v = 0;
      const k = window.k = document.getElementById('batKasta'), f = __bat.fiske, bild = () => new Promise(requestAnimationFrame), rekt = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; };
      window.lage = () => ['kasta', 'vantar', 'napp', 'dold'].find(l => k.classList.contains(l)); window.spoken = () => document.querySelectorAll('.knapp-spok').length;
      window.nasta = { kasta: () => k.click(), napp: () => { f.t = 1e7; }, slapp: () => { f.t = 1e7; }, dra: () => k.click(), sluta: () => __bat.slutaFiska() };
      window.till = async (l, n = 900) => { while (lage() !== l || KNAPPBYTE.pagar) { if (!n--) throw new Error('kom aldrig till ' + l + ', står på ' + lage()); await bild(); } };
      // gör bytet, frys det och mät: hur det gamla såg ut, hur bytet börjar, och hur det slutar
      window.mat = async vad => {
        await bild(); for (const a of k.getAnimations()) if (a.animationName) a.pause(); const fore = rekt(k), ut = { fore }; nasta[vad](); let n = 0; while (!KNAPPBYTE.pagar) { if (n++ > 300) throw new Error(vad + ': inget byte'); await bild(); }
        const spok = document.querySelector('.knapp-spok'), alla = [...k.getAnimations({ subtree: true }), ...spok.getAnimations({ subtree: true })].filter(a => !a.animationName && !a.transitionProperty); for (const a of alla) a.pause();
        const vid = t => { for (const a of alla) a.currentTime = t; }; ut.antal = spoken(); vid(0); ut.borjan = rekt(spok); ut.alfa = +getComputedStyle(spok).opacity;
        ut.traff = [0, 120, 240, 400].map(t => { vid(t); const [x, y] = rekt(k), e = document.elementFromPoint(x, y); return lage() === 'dold' || e === k || k.contains(e) || t < 400 && !!e.closest('.flikar'); }); ut.varst = Math.max(...[40, 120, 200, 300].map(t => { vid(t); const [x, y, d] = rekt(k), [X, Y, D] = rekt(spok); return Math.hypot(x - X, y - Y) / Math.max(d, D); }));
        vid(1e4); ut.slut = rekt(k); for (const a of alla) a.finish(); n = 0; while (KNAPPBYTE.pagar && n++ < 60) await bild(); ut.kvar = spoken(); const puls = k.getAnimations().find(a => a.animationName); if (puls) puls.currentTime = 0; const s = getComputedStyle(k), d = parseFloat(s.width); ut.plats = [parseFloat(s.left) + d / 2, parseFloat(s.top) + d / 2, d]; ut.sedan = rekt(k); ut.lage = lage(); return ut;
      };
    });
    await s.evaluate(() => till('kasta')); return s;
  }
  const nara = (a, b, g, vad) => a.forEach((x, i) => assert(Math.abs(x - b[i]) <= g, `${vad}: ${a.map(Math.round)} och ${b.map(Math.round)}`));
  const koll = (r, lage, vad) => {
    assert.strictEqual(r.lage, lage, vad); assert.strictEqual(r.antal, 1, vad); assert.strictEqual(r.kvar, 0, vad + ': kopian är kvar'); assert.strictEqual(r.alfa, 1, vad);
    nara(r.borjan, r.fore, 4, vad + ' börjar inte där den gamla syntes'); if (lage !== 'dold') { nara(r.sedan, r.plats, 1.5, vad + ' hamnar inte rätt'); assert(r.varst < .35, vad + ': knapparna glider isär ' + r.varst); } assert.deepStrictEqual(r.traff, [true, true, true, true], vad + ' går inte att trycka på');
  };
  const byt = (s, vad, lage, mer = '') => s.evaluate(v => mat(v), vad).then(r => koll(r, lage, `${vad} ${mer}`));
  async function varv(s, mer) {      // hela varvet: Kasta, napp, för sent, napp igen, sluta fiska
    await byt(s, 'kasta', 'vantar', mer); await s.waitForFunction(() => __bat.fiske.fas === 'vantar', null, { timeout: 30000 });
    await byt(s, 'napp', 'napp', mer); await byt(s, 'slapp', 'vantar', mer); await byt(s, 'napp', 'napp', mer);
  }
  const kor = {
    ...Object.fromEntries([0, 1].map(del => ['skarmar' + (del + 1), async () => {
      for (const [w, h] of SKARMAR.filter((_, i) => i % 2 === del)) { const s = await oppna({ viewport: { width: w, height: h } }), m = w + 'x' + h; await varv(s, m); await byt(s, 'sluta', 'kasta', m); await s.context().close(); }
    }])),
    // dra upp fisken: knappen försvinner utan någon vit cirkel, och Kasta kommer tillbaka efter fångstkortet
    async dra() {
      const s = await oppna(); await varv(s, ''); await byt(s, 'dra', 'dold'); assert.strictEqual(await s.evaluate(() => getComputedStyle(k).backgroundColor), 'rgba(0, 0, 0, 0)');
      await s.waitForFunction(() => document.querySelector('#lager [data-a=behall]')?.onclick, null, { timeout: 40000 }); await s.evaluate(() => document.querySelector('#lager [data-a=behall]').click()); await s.evaluate(() => till('kasta')); assert.strictEqual(await s.evaluate(() => spoken()), 0);
    },
    // ett nytt byte mitt i det förra: aldrig mer än en kopia, och inget hopp
    async avbrott() {
      const s = await oppna(); await s.evaluate(() => k.click()); await s.waitForFunction(() => __bat.fiske.fas === 'vantar' && !KNAPPBYTE.pagar, null, { timeout: 30000 });
      const r = await s.evaluate(async () => {
        const f = __bat.fiske, bild = () => new Promise(requestAnimationFrame), ut = { flest: 0, hopp: 0 };
        for (let i = 0; i < 12; i++) {
          f.t = 1e7; const l = lage(); while (lage() === l) await bild(); const n = i % 4; for (let j = 0; j < n; j++) await bild();
          for (const a of k.getAnimations({ subtree: true })) a.pause();
          const fore = k.getBoundingClientRect().width; f.t = 1e7; const m = lage(); while (lage() === m) await bild(); ut.flest = Math.max(ut.flest, spoken());
          const spok = document.querySelector('.knapp-spok'); for (const a of spok.getAnimations()) { a.pause(); a.currentTime = 0; } ut.hopp = Math.max(ut.hopp, Math.abs(spok.getBoundingClientRect().width - fore)); for (const a of spok.getAnimations()) a.play();
        }
        await till(lage()); ut.kvar = spoken(); return ut;
      });
      assert.strictEqual(r.flest, 1); assert.strictEqual(r.kvar, 0); assert(r.hopp < 3, 'hoppar ' + r.hopp);
    },
    // guld, diamant och kustområde: kopian ser likadan ut som knappen gjorde
    async platser() {
      const s = await oppna();
      for (const niva of ['guld', 'diamant', 'frusen']) {
        await s.evaluate(n => { const p = { niva: n, tur: 2, kust: n === 'frusen' ? { sort: n } : null }; Platser.vid = () => p; }, niva); await s.waitForFunction(n => k.classList.contains('plats-' + n), niva); await s.waitForTimeout(300);
        const r = await s.evaluate(async () => { const las = e => { const c = getComputedStyle(e), f = getComputedStyle(e, '::before'); return [c.backgroundImage, c.backgroundColor, c.boxShadow, c.color, c.fontSize, c.borderTopWidth, f.backgroundImage, f.top]; }, a = las(k); Fiske.vantetid = () => 1e6; k.click(); while (!KNAPPBYTE.pagar) await new Promise(requestAnimationFrame); return [a, las(document.querySelector('.knapp-spok'))]; });
        assert.deepStrictEqual(r[1], r[0], niva); await s.evaluate(async () => { await till('vantar'); __bat.slutaFiska(); await till('kasta'); });
      }
    },
    // mindre rörelse: ingenting flyttar sig, det gamla tonas bara bort
    async lugnt() {
      const s = await oppna({ reducedMotion: 'reduce' });
      const r = await s.evaluate(async () => { k.click(); while (!KNAPPBYTE.pagar) await new Promise(requestAnimationFrame); return [k.getAnimations({ subtree: true }).filter(a => !a.transitionProperty).length, document.querySelector('.knapp-spok').getAnimations().length]; }); assert.deepStrictEqual(r, [0, 1]);
      await s.evaluate(() => till('vantar')); assert.strictEqual(await s.evaluate(() => spoken()), 0);
    },
  };
  const vilka = process.argv.slice(2), valda = Object.keys(kor).filter(k => !vilka.length || vilka.some(v => k.startsWith(v)));
  await Promise.all(valda.map(k => kor[k]().catch(e => { throw Object.assign(e, { message: k + ': ' + e.message }); })));
  await wb.close(); server.close(); assert.deepStrictEqual(fel, []); console.log('Övergångarna mellan knapparna fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
