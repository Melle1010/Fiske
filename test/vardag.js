// Kontrollerar det lilla som gör spelet lättare (december 2026): Ångra efter Sälj alla, det lilla kortet för vanliga fiskar, pricken på Butik, Åk dit från en fisk,
// maten i akvariet, flötet och titeln. Utgår från ett gammalt sparat spel utan något av det nya. Kör: node test/vardag.js (Playwright, cirka 30 s).
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; if (fil === 'live.json') d = '{"event":[]}'; else try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
const art = (antal, mer = {}) => ({ antal, tyngst: 9, bast: 50, forst: 1, storlek: { normal: antal }, look: { vanlig: antal }, orig: { vanlig: antal }, bastF: null, ...mer });
const SPAR = { pengar: 500, hink: [], idx: { mort: art(30), abborre: art(10), gadda: art(30) }, kombo: { 'mort|normal|vanlig|vanlig': 1, 'abborre|normal|vanlig|vanlig': 1, 'gadda|normal|vanlig|vanlig': 1 }, uid: 5, omraden: { skogstjarnen: 1 }, utr: { ager: ['bambu', 'mask', 'traeka'], spo: 'bambu', bete: 'mask', bat: 'traeka' } };
(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [], wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'] });
  async function oppna(spar = SPAR) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(spar => { Element.prototype.requestFullscreen = async () => {}; if (!localStorage.getItem('fiske-prototyp-v1')) localStorage.setItem('fiske-prototyp-v1', JSON.stringify(spar)); }, spar);
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.__bat && __bat.redo && window.Samlingar && window.BATSTIL && window.BUTIK && window.Dagbok, null, { timeout: 60000 });
    await s.evaluate(() => { Boss.auto = Boss.autoSaga = () => null; DYGN.prova = 13; }); return s;
  }
  const flik = (s, f) => s.click(`#flikar [data-v=${f}]`);
  const PROV = {
    // Ångra: fiskarna och pengarna är exakt som före, men bara så länge pengarna finns kvar och högst i tio sekunder
    async angra() {
      const s = await oppna(), laget = () => s.evaluate(() => JSON.stringify([SPEL.S.pengar, SPEL.S.hink])), knapp = () => s.locator('#saljAlla').innerText();
      await s.evaluate(() => { for (const sp of ['gadda', 'mort', 'abborre']) SPEL.geFisk({ sp, storlek: 'stor', look: 'guldig', orig: 'vild' }); }); await flik(s, 'hinken'); const fore = await laget();
      await s.evaluate(() => { const b = document.getElementById('saljAlla'); b.click(); b.click(); }); await s.waitForTimeout(800); assert.strictEqual(await knapp(), 'Ångra', 'ett dubbeltryck säljer bara'); assert.notStrictEqual(await laget(), fore); assert.strictEqual(await s.evaluate(() => SPEL.S.hink.length), 0);
      await s.click('#saljAlla'); assert.strictEqual(await laget(), fore, 'allt är som före'); assert.strictEqual(await knapp(), 'Sälj alla'); assert.strictEqual(await s.locator('#hinkLista .post').count(), 3);
      assert.deepStrictEqual(await s.evaluate(() => Dagbok.ko.map(r => r[1]).filter(x => ['saljalla', 'angra', 'lager'].includes(x)).slice(-3)), ['saljalla', 'angra', 'lager'], 'loggen får veta vad som finns i hinken');
      await s.click('#saljAlla'); await s.waitForTimeout(400); await s.evaluate(() => { SPEL.S.pengar = 10; }); await s.waitForFunction(() => document.getElementById('saljAlla').hidden || document.getElementById('saljAlla').disabled || !/Ångra/.test(document.getElementById('saljAlla').innerText), null, { timeout: 3000 });
      assert.deepStrictEqual(await s.evaluate(() => [SPEL.S.pengar, SPEL.S.hink.length]), [10, 0], 'handlar man för pengarna går det inte att ångra');
      await s.click('[data-ut]'); assert(await s.evaluate(() => document.getElementById('vy-bat').classList.contains('aktiv')), 'Ut och fiska');
    },
    // det lilla kortet: bara en vanlig fisk som man har fångat många av, aldrig något nytt, sällsynt eller ett rekord
    async litet() {
      const s = await oppna(), fanga = async (...a) => { await s.evaluate(a => { const [sp, storlek, look, kg] = a, f = Fiske.skapaFisk(sp, storlek, look, 'vanlig'); if (kg) f.kg = kg; window.KLAR = false; Fiske.visaFangst(f).then(() => { window.KLAR = true; }); }, a); await s.waitForSelector('#lager [data-a=behall]', { state: 'attached', timeout: 30000 }); return s.evaluate(() => !!document.querySelector('.fangst-liten')); };
      const bort = async (a = 'behall') => { await s.waitForTimeout(450); await s.waitForFunction(() => document.querySelector('#lager [data-a=behall]').onclick, null, { timeout: 30000 }); await s.evaluate(a => document.querySelector(`#lager [data-a=${a}]`).click(), a); await s.waitForFunction(() => window.KLAR, null, { timeout: 30000 }); };
      assert.strictEqual(await fanga('mort', 'normal', 'vanlig', .1), true); await bort(); assert.strictEqual(await s.evaluate(() => SPEL.S.hink.length), 1); assert.strictEqual(await s.evaluate(() => document.body.classList.contains('litet-kort')), false);
      assert.strictEqual(await fanga('mort', 'normal', 'vanlig', .1), true); const p = await s.evaluate(() => SPEL.S.pengar); await bort('salj'); assert.deepStrictEqual(await s.evaluate(p => [SPEL.S.pengar > p, SPEL.S.hink.length], p), [true, 1]);
      assert.strictEqual(await fanga('mort', 'normal', 'guldig', .1), false, 'ny kombination'); await bort(); assert.strictEqual(await fanga('mort', 'normal', 'vanlig', 50), false, 'rekord'); await bort(); assert.strictEqual(await fanga('ruda', 'normal', 'vanlig', .1), false, 'ny art'); await bort();
      await s.evaluate(() => { Fiske.alltidStort = true; }); assert.strictEqual(await fanga('mort', 'normal', 'vanlig', .1), false); await bort();
    },
    // pricken: syns när man har råd, försvinner när man har tittat, och kommer inte tillbaka för samma sak
    async prick() {
      const s = await oppna(), prick = () => s.evaluate(() => document.querySelector('#flikar [data-v=butik]').classList.contains('prick')), pengar = n => s.evaluate(n => { SPEL.S.pengar = n; SPEL.spara(); }, n);
      await pengar(0); assert.strictEqual(await prick(), false); await pengar(1e5); assert.strictEqual(await prick(), true); await flik(s, 'butik'); assert.strictEqual(await prick(), false); assert.strictEqual(await s.locator('#sidan').innerText(), 'Butik');
      assert(await s.locator('#butikLista [data-kop]:visible').count() > 0, 'fliken med det man har råd med visas'); await flik(s, 'bat'); await pengar(1e5 + 1); assert.strictEqual(await prick(), false, 'samma saker en gång till');
      await s.evaluate(() => { SPEL.S.pengar = 1e5; }); await flik(s, 'butik'); await s.click('#butikLista [data-kop]:visible'); assert(await s.evaluate(() => SPEL.S.utr.ager.length) > 3);
    },
    // en fisk som saknas: Åk dit tar båten till en öppen sjö. Och namnen på arterna som saknas i sjön
    async dit() {
      const s = await oppna(); await flik(s, 'index'); await s.evaluate(() => { const o = OMRADEN.find(o => o.id === 'skogstjarnen'), a = o.lista.map(x => x.art).find(a => !SPEL.S.idx[a.id]); window.ART = a.id; SPEL.visaArt(a.id); }); await s.click('[data-dit=skogstjarnen]');
      assert.strictEqual(await s.locator('.blad').count(), 0); await s.waitForFunction(() => { const b = __bat.bat, o = omradeVid(b.x, b.y); return o && o.id === 'skogstjarnen' || Math.hypot(b.v || 0, b.vx || 0, b.vy || 0) > 0 || __bat.mal; }, null, { timeout: 15000 });
      const text = await s.evaluate(() => { const b = __bat.bat, d = document.createElement('div'); d.innerHTML = Samlingar.saknas(b.x, b.y); return d.textContent.trim(); }); assert(/^\d+ kvar$/.test(text), text);
    },
    // akvariet: maten är bara för nöjes skull och ändrar inget sparat. Flötet: ett okänt eller inget blir det röda
    async resten() {
      const s = await oppna(); await flik(s, 'akvarium'); const fore = await s.evaluate(() => JSON.stringify([SPEL.S.pengar, SPEL.S.akv, SPEL.S.hink])), b = await s.locator('#vy-akvarium canvas').first().boundingBox(); await s.mouse.click(b.x + b.width * .3, b.y + b.height * .3);
      await s.waitForTimeout(600); assert.strictEqual(await s.evaluate(() => JSON.stringify([SPEL.S.pengar, SPEL.S.akv, SPEL.S.hink])), fore);
      assert.deepStrictEqual(await s.evaluate(() => { const ut = [BATSTIL.flote().id]; SPEL.S.batstil = { flote: 'finnsinte' }; ut.push(BATSTIL.flote().id); SPEL.S.batstil = { flote: 'gulbla' }; ut.push(BATSTIL.flote().id); return ut; }), ['rodvit', 'rodvit', 'gulbla']);
      await flik(s, 'index'); await s.click('#idxProfil'); assert.strictEqual(await s.locator('.profil-titel').innerText(), 'Hobbyfiskare');
    },
  };
  const vilka = process.argv.slice(2), ko = Object.keys(PROV).filter(k => !vilka.length || vilka.includes(k));
  await Promise.all([1, 2].map(async () => { for (let k; k = ko.shift();) { await PROV[k]().catch(e => { throw Object.assign(e, { stack: k + ': ' + e.stack }); }); console.log('  ok', k); } }));
  assert.deepStrictEqual(fel, []); console.log('Vardagen i spelet fungerar.'); await wb.close(); server.close();
})().catch(e => { console.error(e.stack || e); process.exit(1); });
