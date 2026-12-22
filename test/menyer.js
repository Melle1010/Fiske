// Handen för nya spelare, fiskekortet, butiken, Index och den fria vyn när man fiskar. Kör: node test/menyer.js   (behöver Playwright)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; if (fil === 'live.json') d = '{"event":[]}'; else try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
const SPAR = { pengar: 7480, hink: [], idx: {}, kombo: {}, uid: 5, omraden: { skogstjarnen: 1, storsjon: 1 }, utr: { ager: ['bambu', 'glasfiber', 'mask', 'traeka'], spo: 'glasfiber', bete: 'mask', bat: 'traeka' } };
const fel = [];
(async () => {
  await new Promise(r => server.listen(0, r)); const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function oppna(spar, w = 390, h = 844) {
    const s = await (await wb.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, serviceWorkers: 'block' })).newPage(); s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(spar => { Element.prototype.requestFullscreen = async () => {}; if (spar && !localStorage.getItem('fiske-prototyp-v1')) localStorage.setItem('fiske-prototyp-v1', JSON.stringify(spar)); }, spar);
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.__bat && window.__bat.redo && window.LIVE && window.UPPLASNING && window.UPPLASNING.sparrar.length, null, { timeout: 60000 });
    await s.evaluate(() => { Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); DYGN.prova = 13; }); return s;
  }
  const kor = {
    // handen: bara i ett nytt spel, går inte att trycka på, och borta för alltid efter första kastet
    async hand() {
      const s = await oppna(null); await s.waitForSelector('.visahand.syns', { state: 'attached' }); assert.strictEqual(await s.evaluate(() => { const r = document.querySelector('.visahand').getBoundingClientRect(), p = __bat.tillVarld(r.x, r.y); return __bat.strand(p.x, p.y) > 100 && document.elementFromPoint(r.x, r.y).id; }), 'batCanvas');
      assert(!await s.evaluate(() => 'hand' in SPEL.S)); await s.click('#flikar [data-v=butik]'); await s.waitForSelector('.visahand:not(.syns)', { state: 'attached' }); await s.click('#flikar [data-v=bat]'); await s.waitForSelector('.visahand.syns', { state: 'attached' });
      await s.evaluate(() => __bat.kasta()); await s.waitForSelector('.visahand', { state: 'detached' }); assert.strictEqual(await s.evaluate(() => SPEL.S.hand), 1); await s.reload(); await s.waitForFunction(() => window.UPPLASNING); assert.strictEqual(await s.locator('.visahand').count(), 0);
      const g = await oppna({ ...SPAR, idx: { gadda: { antal: 1, tyngst: 2, bast: 5, forst: 1, storlek: { normal: 1 }, look: { vanlig: 1 }, orig: { vanlig: 1 }, bastF: null } } }); assert.strictEqual(await g.locator('.visahand').count(), 0, 'inte i ett gammalt spel'); assert(!await g.evaluate(() => 'hand' in SPEL.S));
    },
    // fiskekortet ryms på alla skärmar, och visar hur mycket man har sparat
    async kort() {
      for (const [w, h] of [[390, 844], [360, 640], [568, 260], [667, 330], [844, 390], [1180, 820]]) {
        const s = await oppna(SPAR, w, h);
        for (const id of ['myrtjarnen', 'skargarden']) for (const pengar of [7480, 2e6]) {
          await s.evaluate(([id, pengar]) => { SPEL.S.pengar = pengar; const q = UPPLASNING.sparrar.find(q => q.o.id === id), b = __bat; b.bat.x = b.kam.x = q.mx; b.bat.y = b.kam.y = q.my; b.bat.v = 0; }, [id, pengar]);
          await s.waitForFunction(([id, rik]) => { const k = document.querySelector('.omr-kort:not(.borta)'); return k && k.querySelector('.omr-bild').style.backgroundImage.includes(id) && !!k.querySelector('.spar') !== rik; }, [id, pengar > 1e6]);
          const m = await s.evaluate(async () => { const k = document.querySelector('.omr-kort:not(.borta)'); await Promise.all(k.getAnimations().map(a => a.finished)); const r = k.getBoundingClientRect(), f = document.getElementById('flikar').getBoundingClientRect(); return { inne: r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= (f.width > f.height ? f.top : innerHeight), ut: [...k.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.right > r.right + 1 || q.bottom > r.bottom + 1 || e.matches('.omr-krav,.knapp,.spar') && e.scrollWidth > e.clientWidth + 1; }).map(e => e.className || e.tagName), plats: [r.top, r.bottom, f.top, innerHeight].map(Math.round), nya: k.querySelectorAll('.omr-nya i').length }; });
          assert(m.inne && !m.ut.length && m.nya >= 4, `${w}x${h} ${id} ${pengar}: ${JSON.stringify(m)}`);
        }
        await s.context().close();
      }
    },
    // butiken: det man har är en smal rad, nästa sak har staplar där det nya alltid är längre, och en mätare tills man har råd
    async butik() {
      const s = await oppna(SPAR); await s.click('#flikar [data-v=butik]'); await s.waitForTimeout(300);
      const las = f => s.evaluate(f => { const L = document.querySelector(`#butikLista [data-f=${f}]`), n = L.querySelector('.sak.stor'); return { smal: !!L.querySelector('.sak.anv.smal'), spar: (n.querySelector('.spar b') || {}).textContent, kop: !!n.querySelector('[data-kop]'), staplar: [...n.querySelectorAll('.stapel>div')].map(d => [...d.children].map(i => parseFloat(i.style.width))) }; }, f);
      for (const f of ['spo', 'bete', 'bat']) { const m = await las(f); assert(m.smal, f); assert(m.staplar.length >= 2 && m.staplar.every(([b, n]) => b > n + 1 && b <= 100 && n >= 5), f + JSON.stringify(m.staplar)); }
      assert.strictEqual((await las('spo')).kop, true); await s.evaluate(() => { SPEL.S.pengar = 1000; }); await s.click('#flikar [data-v=bat]'); await s.click('#flikar [data-v=butik]'); const m = await las('spo'); assert(!m.kop && /^1.000 av 1.500 kr$/.test(m.spar), m.spar);
      await s.evaluate(() => { SPEL.S.pengar = 5000; }); await s.click('#flikar [data-v=bat]'); await s.click('#flikar [data-v=butik]'); await s.click('#butikLista [data-f=spo] [data-kop]'); assert.strictEqual(await s.evaluate(() => utrustning.spo().id), 'kastspo');
    },
    // Index: tre fiskar i bredd, statistiken i ett eget blad, och var en fisk som saknas finns
    async index() {
      const s = await oppna({ ...SPAR, idx: { gadda: { antal: 1, tyngst: 2, bast: 5, forst: 1, storlek: { normal: 1 }, look: { vanlig: 1 }, orig: { vanlig: 1 }, bastF: null } }, kombo: { 'gadda|normal|vanlig|vanlig': 1 } }, 360, 640); await s.click('#flikar [data-v=index]'); await s.waitForTimeout(300);
      assert.strictEqual(await s.evaluate(() => getComputedStyle(document.getElementById('idxGrid')).gridTemplateColumns.split(' ').length), 3); await s.click('#idxStatistik'); await s.waitForSelector('.stat-blad .chip'); await s.click('.stat-blad .stang');
      await s.evaluate(() => SPEL.visaArt('torsk')); const m = await s.evaluate(() => [...document.querySelectorAll('.finns')].map(e => [e.querySelector('b').textContent, !!e.querySelector('em')])); assert(m.length && m.every(q => q[1]), 'torsken finns bara i låsta vatten'); await s.click('.skym .stang');
      await s.evaluate(() => SPEL.visaArt('abborre')); assert(await s.evaluate(() => { const las = [...document.querySelectorAll('.finns')].map(e => !!e.querySelector('em')); return !las[0] && las.join() === [...las].sort().join(); }), 'de öppna sjöarna först'); await s.waitForFunction(() => [...document.querySelectorAll('.finns img')].every(i => i.complete && i.naturalWidth));
      for (const id of await s.evaluate(() => OMRADEN.map(o => o.id))) assert(fs.existsSync(path.join(rot, 'img/sjo', id + '.webp')), `img/sjo/${id}.webp saknas: kör node prototyp/verktyg/rita_sjobilder.js`);
    },
    // medan man fiskar är flikarna och pengarna undan, och de är tillbaka när man slutar
    async vy() {
      const s = await oppna(SPAR);
      await s.waitForFunction(() => window.POV3D && POV3D.lage().varm === 3, null, { timeout: 120000 }); await s.evaluate(() => __bat.kasta()); await s.waitForFunction(() => __bat.fiske.fas === 'vantar' && POV3D.lage().lage === 'inne', null, { timeout: 120000 }); await s.evaluate(() => { __bat.fiske.t = -1e6; }); 
      const vanta = undan => s.waitForFunction(undan => (document.getElementById('flikar').getBoundingClientRect().top >= innerHeight) === undan && getComputedStyle(document.getElementById('pengar')).opacity === (undan ? '0' : '1'), undan, { timeout: 60000 });
      await vanta(true); assert(await s.evaluate(() => document.getElementById('batKasta').getBoundingClientRect().bottom < innerHeight)); await s.evaluate(() => document.querySelector('.pov-sluta').click()); await vanta(false); assert.strictEqual(await s.evaluate(() => document.body.classList.contains('fritt')), false);
    },
    // liggande telefon: Kasta sitter i hörnet på kartan men i mitten så länge man är i 3D-vyn, och flötet syns ovanför knappen när det nappar
    async liggande() {
      const s = await oppna(SPAR, 667, 375), knapp = () => s.evaluate(() => { const r = document.getElementById('batKasta').getBoundingClientRect(); return { mitt: Math.round(r.left + r.width / 2 - innerWidth / 2), hoger: Math.round(innerWidth - r.right), topp: r.top / innerHeight }; });
      const vid = mitt => s.waitForFunction(mitt => { const r = document.getElementById('batKasta').getBoundingClientRect(), m = r.left + r.width / 2 - innerWidth / 2; return mitt ? Math.abs(m) < 2 : Math.abs(innerWidth - r.right - 26) < 2; }, mitt, { timeout: 60000 });
      await s.waitForFunction(() => window.POV3D && POV3D.lage().varm === 3, null, { timeout: 120000 }); assert.strictEqual((await knapp()).hoger, 26); await s.evaluate(() => __bat.kasta()); await vid(true);
      await s.waitForFunction(() => __bat.fiske.fas === 'vantar' && POV3D.lage().lage === 'inne', null, { timeout: 120000 }); await s.evaluate(() => { __bat.fiske.t = 99; }); await s.waitForFunction(() => document.querySelector('#batKasta.napp'), null, { timeout: 60000 }); const k = await knapp(); assert(Math.abs(k.mitt) < 2 && k.topp > .49, JSON.stringify(k));
      await s.evaluate(() => document.querySelector('.pov-sluta').click()); await vid(false);
    },
  };
  const vilka = process.argv.slice(2); await Promise.all(Object.keys(kor).filter(k => !vilka.length || vilka.includes(k)).map(k => kor[k]().catch(e => { throw Object.assign(e, { message: k + ': ' + e.message }); })));
  await wb.close(); server.close(); assert.deepStrictEqual(fel, []); console.log('Menyerna, handen och den fria vyn fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
