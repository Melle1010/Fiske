// Kontrollerar det lilla som gör spelet lättare (december 2026): Ångra efter Sälj alla, billiga fiskar utan procent, pricken på Butik, Åk dit från en fisk,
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
    // en fisk som är värd mindre än 100 kr får det vanliga kortet, men inga procent och ingen animation för dem. Priset är detsamma. Från 100 kr visas allt
    async billig() {
      const s = await oppna(), BONUSAR = ['Pokalbonus', 'Utrustningsbonus', 'Artbonus', 'Platsbonus', 'Lycka', 'Regnbonus', 'Bossbonus', 'Summabonus'];
      await s.evaluate(B => { window.spelade = []; for (const b of B) { const folj = window[b].folj; window[b].folj = (...a) => { const r = folj(...a); if (r) spelade.push(b); return r; }; } window.visa = f => { spelade.length = 0; window.klar = false; window.t0 = performance.now(); Fiske.visaFangst({ uid: Date.now(), storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: .1, t: 1, ...f }).then(() => { window.klar = true; }); }; }, BONUSAR);
      const kort = async (f, val) => {
        await s.evaluate(f => visa(f), f); await s.waitForFunction(() => { const k = document.querySelector('#lager .fangst [data-a=behall]'), v = document.querySelector('#lager .vtal'); return k && v && k.onclick && !document.querySelector('#lager .vk-last') && v.getAttribute('aria-label') === SPEL.kr(+v.dataset.varde); }, null, { timeout: 30000 });
        const r = await s.evaluate(() => ({ pris: +document.querySelector('#lager .vtal').dataset.varde, procent: /%/.test(document.querySelector('#lager .fangst').innerText), spelade: [...spelade], ms: performance.now() - t0, pengar: SPEL.S.pengar, hink: SPEL.S.hink.length }));
        await s.click(`#lager [data-a=${val}]`); await s.waitForFunction(() => window.klar && !document.querySelector('#lager > *'), null, { timeout: 30000 });
        return { ...r, fick: await s.evaluate(r => [SPEL.S.pengar - r.pengar, SPEL.S.hink.length - r.hink], r), kvar: await s.evaluate(() => Object.keys(SPEL.S.hink[0] || {}).filter(k => ['pokal', 'utrustning', 'forsta', 'vatten', 'bossbonus', 'ihop'].includes(k))) };
      };
      const utrustning = await s.evaluate(() => { SPEL.S.utr.ager.push(...UTRUSTNING.spon.slice(0, 4).map(x => x.id)); return Utrustningsbonus.lista(); }), med = pris => ({ sp: 'mort', pris, regn: Math.round(pris / 1.2), utrustning: { utan: Math.round(pris / 1.3), lista: utrustning } });
      const billig = await kort(med(99), 'salj'); assert.deepStrictEqual([billig.pris, billig.procent, billig.spelade, billig.fick], [99, false, [], [99, 0]], 'under 100 kr: inga procent, men hela priset');
      const behall = await kort(med(24), 'behall'); assert.deepStrictEqual([behall.pris, behall.procent, behall.spelade, behall.fick, behall.kvar], [24, false, [], [0, 1], []]);
      const ny = await kort({ sp: 'ruda', pris: 40, forsta: { utan: 20 } }, 'salj'); assert.deepStrictEqual([ny.pris, ny.procent, ny.spelade], [40, false, []], 'också en ny art');
      const dyr = await kort(med(100), 'salj'); assert.deepStrictEqual([dyr.pris, dyr.procent, dyr.fick], [100, true, [100, 0]]); assert(dyr.spelade.includes('Regnbonus') && dyr.spelade.includes('Utrustningsbonus'), 'från 100 kr spelas bonusarna: ' + dyr.spelade);
      assert(billig.ms < dyr.ms - 1000, `det billiga kortet ska vara klart mycket fortare: ${billig.ms} och ${dyr.ms} ms`); console.log(`  klart efter ${(billig.ms / 1000).toFixed(1)} s i stället för ${(dyr.ms / 1000).toFixed(1)} s`);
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
