// Kontrollerar flikbytet i Butik och Index (prototyp/parmflikar.js): att kortet överst står kvar och syns hela tiden, att bara den valda flikens sida
// finns kvar efteråt, att man kan trycka på en ny flik mitt i ett byte och att sidan inte hoppar när man har rullat. Kör: node test/parmflikar.js (Playwright, cirka 10 s).
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna(vy, o = {}) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 720 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(() => {      // den bästa båten är köpt, så fliken Båtar är mycket kortare än Beten
      Element.prototype.requestFullscreen = async () => {};
      localStorage.setItem('fiske-prototyp-v1', JSON.stringify({ pengar: 777, hink: [], idx: {}, kombo: {}, uid: 5, utr: { ager: ['bambu', 'mask', 'traeka', 'lyx'], spo: 'bambu', bete: 'mask', bat: 'lyx' } }));
    });
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Samlingar && window.PARMFLIKAR && window.__bat && window.__bat.redo, null, { timeout: 30000 });
    await s.click(`#flikar [data-v=${vy}]`); await s.waitForTimeout(400); return s;
  }
  // trycker på flikarna i tur och ordning med paus emellan, och mäter kortet överst i varje bild
  const byt = (s, id, flikar, paus) => s.evaluate(async ([id, flikar, paus]) => {
    const kort = document.querySelector(`#${id}~div>.kort`) || document.querySelector(`#${id}~div`), plats = kort.getBoundingClientRect(), matt = { bilder: 0, tona: 0, flytt: 0 }; let igang = true;
    (function mat() {
      if (!igang) return; const r = kort.getBoundingClientRect(); matt.bilder++;
      for (let e = kort; e.id !== 'app'; e = e.parentElement) if (getComputedStyle(e).opacity !== '1') matt.tona++;
      matt.flytt = Math.max(matt.flytt, Math.abs(r.top - plats.top), Math.abs(r.left - plats.left)); requestAnimationFrame(mat);
    })();
    for (const f of flikar) { document.querySelector(`#${id} [data-f=${f}]`).click(); await new Promise(r => setTimeout(r, paus)); }
    await new Promise(r => setTimeout(r, 600)); igang = false; return matt;
  }, [id, flikar, paus]);
  const kvar = s => s.evaluate(() => [...document.querySelectorAll('.vy.aktiv .flikbyte')].map(b => [...b.children].filter(x => !x.hidden).map(x => x.dataset.f || x.id).join()));
  const rorelser = s => s.evaluate(() => [...document.querySelectorAll('.vy.aktiv .flikbyte')].flatMap(b => [b, ...b.children]).reduce((n, e) => n + e.getAnimations().length, 0) + document.querySelectorAll('.lamnar').length);
  const stilla = (m, namn) => { assert(m.bilder > 5, namn + ': för få bilder'); assert.strictEqual(m.tona, 0, namn + ': kortet överst tonas inte'); assert(m.flytt < .5, namn + ': kortet överst står still'); };

  await Promise.all([(async () => {
    const s = await oppna('butik'); assert.deepStrictEqual(await kvar(s), ['spo']);
    stilla(await byt(s, 'butikFlikar', ['bete'], 0), 'Butik'); assert.deepStrictEqual(await kvar(s), ['bete']); assert.strictEqual(await rorelser(s), 0);
    stilla(await byt(s, 'butikFlikar', ['bat', 'spo', 'bete', 'spo', 'bat', 'bete'], 90), 'Butik, snabba tryck'); assert.deepStrictEqual(await kvar(s), ['bete']); assert.strictEqual(await rorelser(s), 0);
    // rullat ner en bit: flikarna är kvar där de var fast den nya sidan är kortare, och det extra utrymmet försvinner när man går till en annan flik
    const y = () => s.evaluate(() => document.querySelector('#butikFlikar').getBoundingClientRect().top); await s.evaluate(() => { document.body.scrollTop = 60; }); const fore = await y();
    await byt(s, 'butikFlikar', ['bat'], 0); assert.strictEqual(await y(), fore, 'sidan hoppar inte'); assert.strictEqual(await s.locator('#butikLista .sak:visible').count(), 1);
    await s.click('#flikar [data-v=hinken]'); await s.click('#flikar [data-v=butik]'); assert.strictEqual(await s.evaluate(() => document.getElementById('vy-butik').style.minHeight), '');
  })(), (async () => {
    const s = await oppna('index'); assert.deepStrictEqual(await kvar(s), ['idxToppFiskar', 'idxFiskar']);
    stilla(await byt(s, 'idxFlikar', ['trofeer'], 0), 'Index'); assert.deepStrictEqual(await kvar(s), ['idxToppTrofeer', 'idxTrofeer']); assert.strictEqual(await rorelser(s), 0);
    stilla(await byt(s, 'idxFlikar', ['fiskar', 'trofeer', 'fiskar'], 90), 'Index, snabba tryck'); assert.deepStrictEqual(await kvar(s), ['idxToppFiskar', 'idxFiskar']); assert.strictEqual(await rorelser(s), 0);
    assert.strictEqual(await s.locator('#idxGrid .ruta:visible').count(), 124);
  })(), (async () => {      // mindre rörelse i telefonens inställningar: den nya sidan kommer direkt
    const s = await oppna('index', { reducedMotion: 'reduce' });
    assert.strictEqual(await s.evaluate(() => { document.querySelector('#idxFlikar [data-f=trofeer]').click(); return document.querySelector('#idxFiskar').hidden && !document.querySelector('#idxTrofeer').hidden; }), true);
  })()]);
  assert.deepStrictEqual(fel, []); console.log('Flikbytet: alla prov går igenom'); await wb.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
