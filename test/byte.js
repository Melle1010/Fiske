// Fiskhandlaren och knappen Byte: man förlorar aldrig på ett byte, bytet är sparat direkt, animationerna går att hoppa över och allt ryms på alla skärmar. Kör: node test/byte.js   (behöver Playwright, ca 1 min)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; if (fil === 'live.json') d = '{"event":[]}'; else try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
const SPAR = { pengar: 7480, hink: [], idx: {}, kombo: {}, uid: 5, omraden: { skogstjarnen: 1, storsjon: 1 }, utr: { ager: ['bambu', 'glasfiber', 'mask', 'traeka'], spo: 'glasfiber', bete: 'mask', bat: 'traeka' } };
const ARTER = ['gadda', 'abborre', 'mort', 'gos', 'braxen', 'id', 'lake', 'sik', 'nors', 'gars', 'sutare', 'ruda'], fel = [];
(async () => {
  await new Promise(r => server.listen(0, r)); const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function oppna(antal, w = 390, h = 844, spar = SPAR) {
    const s = await (await wb.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, serviceWorkers: 'block' })).newPage(); s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(spar => { Element.prototype.requestFullscreen = async () => {}; if (!localStorage.getItem('fiske-prototyp-v1')) localStorage.setItem('fiske-prototyp-v1', JSON.stringify(spar)); }, spar);
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.__bat && window.__bat.redo && window.LIVE && window.UPPLASNING && window.UPPLASNING.sparrar.length && window.Byte, null, { timeout: 60000 });
    await s.evaluate(([antal, ARTER]) => { Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); DYGN.prova = 13; for (let i = 0; i < antal; i++) SPEL.geFisk({ sp: ARTER[i % 12], storlek: 'normal', look: i % 5 ? 'vanlig' : 'silvrig', orig: 'vanlig' }); }, [antal, ARTER]);
    await s.click('#flikar [data-v=hinken]'); return s;
  }
  const hinken = s => s.evaluate(() => SPEL.S.hink.map(f => ({ uid: f.uid, pris: f.pris, byte: f.byte })));
  const kortet = (s, o) => s.waitForSelector('#lager .knappar', { timeout: 30000, ...o });
  const kor = {
    // tusentals byten: alltid värd mer än det han tog, aldrig sämre nivå, och han rör aldrig det finaste eller det han själv har gett
    async regler() {
      const s = await oppna(0), m = await s.evaluate(() => {
        const F = Fiske, S = SPEL.S, T = F.tabeller, alla = Object.keys(SPEL.SP), fel = [], v = a => a[Math.random() * a.length | 0], hur = { några: 0, många: 0, alla: 0 }, nivaer = [0, 0, 0, 0, 0, 0, 0]; let gjorda = 0, ggr = 0;
        const spara = localStorage.setItem; Storage.prototype.setItem = () => {};      // sparandet provas i sparat()
        for (let k = 0; k < 1500; k++) {
          S.omraden = {}; for (const o of OMRADEN) if (Math.random() < k / 1500) S.omraden[o.id] = 1;
          const oppna = new Set(OMRADEN.filter(o => UPPLASNING.upplast(o.id)).flatMap(o => Object.keys(o.arter)));
          S.hink = Array.from({ length: 1 + Math.random() * 40 | 0 }, () => { const vanlig = Math.random() < .7, f = F.skapaFisk(v(alla), vanlig ? 'normal' : v(T.STORLEK).id, vanlig ? 'vanlig' : v(T.UTSEENDE).id, vanlig ? 'vanlig' : v(T.URSPRUNG).id); if (Math.random() < .05) f.byte = 1; if (Math.random() < .03) f.boss = 1; return f; });
          const fore = S.hink.slice(), far = fore.filter(Byte.tar), byte = Byte.gor();
          if (!byte) { if (far.length >= Byte.MINST || S.hink.length !== fore.length) fel.push('inget byte'); continue; }
          const { tagna, ny } = byte, summa = tagna.reduce((a, f) => a + f.pris, 0), kvar = new Set(S.hink.map(f => f.uid)), n = F.niva(ny); gjorda++; ggr += ny.pris / summa; nivaer[n]++;
          hur[tagna.length === Math.min(far.length, Byte.MAX) ? 'alla' : tagna.length < far.length * .45 ? 'några' : 'många']++;
          if (!(ny.pris > summa)) fel.push(`värd ${ny.pris} mot ${summa}`);
          if (n < Math.max(...tagna.map(F.niva))) fel.push('sämre nivå');
          if (tagna.length < 2 || tagna.length > Byte.MAX || tagna.some(f => f.byte || f.boss || SPEL.SP[f.sp].saga || F.niva(f) >= 5)) fel.push('tog fel fisk');
          if (tagna.some(f => kvar.has(f.uid)) || S.hink.length !== fore.length - tagna.length + 1 || S.hink[0] !== ny || fore.some(f => !tagna.includes(f) && !kvar.has(f.uid))) fel.push('fel i hinken');
          if (!oppna.has(ny.sp) || SPEL.SP[ny.sp].saga) fel.push('arten finns inte i en öppen sjö: ' + ny.sp);
          if (!(ny.kg > 0) || !ny.byte || Byte.tar(ny)) fel.push('konstig fisk ' + JSON.stringify(ny));
        }
        return { fel: [...new Set(fel)].slice(0, 5), gjorda, ggr: ggr / gjorda, hur, nivaer };
      });
      assert.deepStrictEqual(m.fel, []); assert(m.gjorda > 1200 && m.ggr > 1.25 && m.ggr < 1.6, JSON.stringify(m)); assert(m.hur.många > m.hur.alla && m.hur.alla > m.hur.några && m.hur.några > 30, JSON.stringify(m.hur)); console.log('  byten:', JSON.stringify(m));
    },
    // knappen går bara att trycka på när han har något att ta
    async knappen() {
      const s = await oppna(0), av = () => s.evaluate(() => { SPEL.ritaHink(); return document.getElementById('byteKnapp').disabled; }), ge = f => s.evaluate(f => { const x = SPEL.geFisk({ sp: 'abborre', storlek: 'normal', look: 'vanlig', orig: 'vanlig' }); Object.assign(SPEL.S.hink[0], f); }, f || {});
      assert(await av(), 'tom hink'); await ge(); assert(await av(), 'en fisk'); await ge({ byte: 1 }); assert(await av(), 'en fisk som han själv har gett räknas inte'); await ge(); assert(!await av(), 'två fiskar');
    },
    // gör man inget spelas allt i rad, och sist kommer kortet. Bytet är sparat från första stund, och Behåll ändrar inget
    async sjalv() {
      const s = await oppna(9), fore = await hinken(s); await s.waitForTimeout(500); const t0 = Date.now(); await s.click('#byteKnapp'); const efter = await hinken(s); assert(efter.length < fore.length && efter[0].byte);
      const sparat = await s.evaluate(() => JSON.parse(localStorage.getItem('fiske-prototyp-v1')).hink.map(f => f.uid)); assert.deepStrictEqual(sparat, efter.map(f => f.uid), 'sparat direkt');
      // skuggan av den nya fisken: börjar liten, växer mjukt och blir aldrig större än mellan händerna (den hoppade en gång till jättestor)
      await s.evaluate(() => { window.SKUGGA = []; const kolla = () => { const e = document.querySelector('.bs-ny'), l = document.querySelector('.bs-lada'); if (e && getComputedStyle(e).visibility !== 'hidden') SKUGGA.push([performance.now(), e.getBoundingClientRect().width / l.offsetWidth, +getComputedStyle(e).opacity]); requestAnimationFrame(kolla); }; kolla(); });
      await s.waitForSelector('.byte-scen'); assert(await s.evaluate(() => Fiske.upptagen)); await kortet(s);
      const sk = (await s.evaluate(() => SKUGGA)).filter(x => x[2] > .02), hopp = sk.filter((x, i) => i && (x[1] - sk[i - 1][1]) / Math.max(16, x[0] - sk[i - 1][0]) > .004); assert(sk.length > 9 && sk[0][1] < .5 && Math.max(...sk.map(x => x[1])) < 1 && !hopp.length, 'skuggan hoppar: ' + JSON.stringify([sk.length, sk[0], Math.max(...sk.map(x => x[1])), hopp])); const tid = Date.now() - t0; assert(tid > 9000 && tid < 25000, `${tid} ms`); await s.waitForSelector('.byte-scen', { state: 'detached' });
      await s.waitForTimeout(800); const pengar = await s.evaluate(() => SPEL.S.pengar);
      await s.locator('#lager .knappar .knapp', { hasText: 'Behåll' }).click(); await s.waitForFunction(() => !Fiske.upptagen); assert.deepStrictEqual((await hinken(s)).map(f => f.uid), efter.map(f => f.uid)); assert.strictEqual(await s.evaluate(() => SPEL.S.pengar), pengar);
      assert.strictEqual(await s.evaluate(() => document.querySelectorAll('#hinkLista [data-uid]').length), efter.length, 'hinken är omritad');
      const rad = await s.evaluate(() => Dagbok.ko.filter(r => r[1] === 'byte')); assert(rad.length === 1 && rad[0][2][0][6] === efter[0].uid && rad[0][2][1] === fore.length - efter.length + 1 && rad[0][2][4].length === rad[0][2][1], JSON.stringify(rad));
    },
    // trycker man snabbt kommer man fort till fisken, och trycken råkar inte sälja den. Sälj ger exakt vad den är värd
    async snabbt() {
      const s = await oppna(12); await s.waitForTimeout(500); await s.click('#byteKnapp'); const ny = (await hinken(s))[0]; await s.waitForSelector('.byte-scen'); const t0 = Date.now();
      while (!await s.locator('#lager .knappar').count() && Date.now() - t0 < 15000) { await s.mouse.click(290, 700); await s.waitForTimeout(110); } const tid = Date.now() - t0;
      for (let i = 0; i < 4; i++) { await s.mouse.click(290, 700); await s.mouse.click(100, 700); await s.waitForTimeout(60); } assert.strictEqual(await s.locator('#lager .knappar').count(), 1, 'kortet är kvar'); assert(tid < 7000, `${tid} ms`);
      const pengar = await s.evaluate(() => SPEL.S.pengar), n = (await hinken(s)).length; await s.waitForTimeout(900); await s.locator('#lager .knappar .knapp', { hasText: 'Sälj' }).click(); await s.waitForFunction(() => !Fiske.upptagen, null, { timeout: 20000 });
      assert.strictEqual(await s.evaluate(() => SPEL.S.pengar), pengar + ny.pris); const h = await hinken(s); assert(h.length === n - 1 && !h.some(f => f.uid === ny.uid));
    },
    // stängs spelet mitt i animationen är fisken kvar när man kommer tillbaka
    async sparat() {
      const s = await oppna(10); await s.waitForTimeout(500); await s.click('#byteKnapp'); await s.waitForTimeout(1500); const h = await hinken(s); await s.reload(); await s.waitForFunction(() => window.Byte && window.UPPLASNING); const e = await hinken(s); assert.deepStrictEqual(e, h); assert(e[0].byte && e[0].pris > 0);
    },
    // hinken med knapparna, och hela scenen, på alla skärmar
    async skarmar() {
      for (const [w, h] of [[390, 844], [320, 568], [360, 640], [568, 260], [667, 330], [844, 390], [820, 1180], [1180, 820]]) {
        const s = await oppna(24, w, h, { ...SPAR, pengar: 12345678 }); await s.waitForTimeout(400);
        const k = await s.evaluate(() => { const kort = document.querySelector('.hink-topp'), r = kort.getBoundingClientRect(), b = document.getElementById('byteKnapp').getBoundingClientRect(), a = document.getElementById('saljAlla').getBoundingClientRect(), t = kort.querySelector('div').getBoundingClientRect(); return { ut: [...kort.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > r.right + 1 || q.left < r.left - 1); }).map(e => e.className || e.tagName), bredvid: Math.abs(a.top - b.top) < 1 && b.right <= a.left && Math.abs(a.height - b.height) < 1, over: t.right > b.left + 1 && t.bottom > b.top + 1, hog: b.height }; });
        assert(!k.ut.length && k.bredvid && !k.over && k.hog >= 44, `${w}x${h}: ${JSON.stringify(k)}`);
        await s.click('#byteKnapp'); await s.waitForFunction(() => document.querySelector('.bs-bubbla span')?.textContent.startsWith('Hej')); await s.waitForTimeout(450); const inne = q => s.evaluate(q => [...document.querySelectorAll(q)].filter(e => { const r = e.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map(e => e.className + JSON.stringify(e.getBoundingClientRect())), q);
        assert.deepStrictEqual(await inne('.bs-bubbla span,.bs-delar'), [], `${w}x${h}`); await s.mouse.click(w / 2, h / 2); await s.waitForFunction(() => getComputedStyle(document.querySelector('.bs-lada')).visibility === 'visible'); await s.waitForTimeout(1150);
        assert.deepStrictEqual(await inne('.bs-fisk,.bs-lada'), [], `${w}x${h}`); await s.waitForTimeout(500); assert.deepStrictEqual(await inne('.bs-bubbla span'), [], `${w}x${h}`);
        for (let i = 0; i < 40 && !await s.locator('#lager .knappar').count(); i++) { await s.mouse.click(w / 2, h / 2); await s.waitForTimeout(150); } await kortet(s); await s.waitForTimeout(700); assert.deepStrictEqual(await inne('#lager .knappar .knapp'), [], `${w}x${h}`); await s.context().close();
      }
    },
  };
  const vilka = process.argv.slice(2); await Promise.all(Object.keys(kor).filter(k => !vilka.length || vilka.includes(k)).map(k => kor[k]().then(() => console.log('  ok', k), e => { throw Object.assign(e, { message: k + ': ' + e.message }); })));
  await wb.close(); server.close(); assert.deepStrictEqual(fel, []); console.log('Fiskhandlaren fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
