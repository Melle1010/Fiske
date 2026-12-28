// Fångstkortet blinkar inte till när Behåll och Sälj fälls ner (Melvin 2026-12-24: efter ett byte försvann kortet i slutet av värdeanimationen och kom tillbaka).
// Kortet växer då. Målas kantens och bottnens stora bilder om i varje bildruta tar telefonens grafikminne slut, och då hoppar den över dem en bildruta eller två.
// Efter ett byte händer det lättast, för då ligger hela Hinken bakom kortet. Därför ska bilderna vara målade i sin slutliga storlek från början (--kh i fx.css och
// valknappar.js), Hinken ska vara ett enda lager bakom kortet (platt i akvarium.js), och inget som rör sig får klippas med clip-path.
// Provet visar kort efter kort ovanpå en full hink med lite grafikminne, filmar skärmen och letar bildrutor där kortet saknas. Sätt UT=mapp för att spara bildrutorna.
// Kör: node test/kortblink.js   (behöver Playwright, cirka 1 min), eller en del: node test/kortblink.js still|platt|masker|blink
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', png: 'image/png' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; if (fil === 'live.json') d = '{"event":[]}'; else try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
const MINNE = 40, KORT = 6;      // MB grafikminne. Med koden från före 2026-12-24 saknades kortet i 4 till 12 bildrutor
const LOOKS = ['guldig', 'diamant', 'regnbage', 'kristall', 'glodande', 'silvrig', 'glittrig', 'albino'], ORIG = ['kunglig', 'mytisk', 'uraldrig', 'frusen', 'manfisk', 'stormfodd', 'vild', 'djuphavs'], ARTER = ['gadda', 'abborre', 'mort', 'gos', 'braxen', 'id', 'lake'];
const HINK = Array.from({ length: 14 }, (_, i) => ({ uid: i + 1, sp: ARTER[i % 7], storlek: 'stor', look: LOOKS[i % 8], orig: ORIG[i % 8], kg: 2, pris: 5000 - i }));
const SPAR = { pengar: 500, hink: HINK, idx: Object.fromEntries(ARTER.map(a => [a, { antal: 1, tyngst: 1e6, bast: 1e12, forst: 1, storlek: {}, look: {}, orig: {} }])), kombo: {}, uid: 500, utr: { ager: ['bambu', 'mask', 'traeka'], spo: 'bambu', bete: 'mask', bat: 'traeka' } };
const FLAGGOR = ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  async function oppna(wb, o) {
    const s = await (await wb.newContext({ viewport: { width: 443, height: 986 }, deviceScaleFactor: 2.4375, hasTouch: true, isMobile: true, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(spar => { Element.prototype.requestFullscreen = async () => {}; if (!localStorage.getItem('fiske-prototyp-v1')) localStorage.setItem('fiske-prototyp-v1', JSON.stringify(spar)); }, SPAR);
    await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Valknappar && window.__bat && window.__bat.redo, null, { timeout: 60000 });
    await s.evaluate(() => {
      Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); DYGN.prova = 13; Samlingar.fira = async () => {}; window.q = x => document.querySelector(x);
      // ett kort precis som efter ett byte (bytt i app.js), men utan fiskhandlarens scen före
      window.visa = (storlek, look, orig, pris) => { const f = Object.assign(Fiske.skapaFisk('gadda', storlek, look, orig), { pris, kg: 8 }); Fiske.bytt(f, { art: false }, async () => {}, {}); };
    });
    await s.click('#flikar [data-v=hinken]'); return s;
  }
  const framme = s => s.waitForFunction(() => q('.fangst .knappar') && !q('.vk-gomd'), null, { timeout: 30000, polling: 'raf' }), bort = async s => { await s.waitForFunction(() => !q('.vk-last'), null, { timeout: 10000 }); await s.evaluate(() => q('[data-a=behall]').click()); await s.waitForFunction(() => !q('.fangst'), null, { timeout: 10000 }); };

  // det som är målat i kortets kant och botten har sin slutliga storlek från första stund, och ändras inte medan kortet växer
  async function still(wb) {
    for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }, { width: 320, height: 568 }]) {
      const s = await oppna(wb, { viewport, deviceScaleFactor: 1 });
      for (const f of [['normal', 'vanlig', 'vanlig', 60], ['gigantisk', 'vanlig', 'vanlig', 90], ['stor', 'guldig', 'vanlig', 300], ['kolossal', 'diamant', 'kunglig', 300]]) {
        await s.evaluate(f => visa(...f), f); await s.waitForSelector('.fangst');
        const m = await s.evaluate(async () => {
          const stl = () => [...document.querySelectorAll('.fangst>.kant>*,.fangst>.kbotten>*')].map(e => e.offsetWidth + 'x' + e.offsetHeight + ' ' + e.offsetTop).join(), alla = new Set(), hojder = new Set(); let slut = 0;
          while (!slut || performance.now() - slut < 1000) { alla.add(stl()); hojder.add(q('.fangst').offsetHeight); if (!slut && !q('.vk-gomd')) slut = performance.now(); await new Promise(requestAnimationFrame); }
          const k = q('.fangst'), b = q('.kbotten>b'), p = q('.kbotten'); return { alla: [...alla], vaxte: hojder.size, tacker: Math.abs(b.offsetHeight - p.clientHeight) <= 1 && b.offsetWidth === p.clientWidth, kant: Math.abs(q('.kant').offsetHeight - k.offsetHeight) <= 1 };
        }); assert.strictEqual(m.alla.length, 1, `${viewport.width}: ${f} ändrar storlek: ${m.alla}`); assert(m.vaxte > 3 && m.tacker && m.kant, JSON.stringify([viewport.width, f, m])); await bort(s);
      }
      // vrids telefonen räknas de om efter den nya höjden
      await s.evaluate(() => visa('normal', 'vanlig', 'vanlig', 60)); await framme(s); await s.waitForTimeout(900); await s.setViewportSize({ width: viewport.height, height: viewport.width }); await s.waitForTimeout(300);
      assert(await s.evaluate(() => Math.abs(q('.kbotten>b').offsetHeight - q('.kbotten').clientHeight) <= 1 && Math.abs(q('.kant>i').offsetHeight - q('.kant').clientHeight) <= 1), 'efter att telefonen har vridits'); await s.context().close();
    }
  }
  // inget i kortet klipps med clip-path: är det något som rör sig får det en mask som är stor som hela skärmen, och de glimmande stjärnorna är upp till fjorton
  async function masker(wb) {
    const s = await oppna(wb, { deviceScaleFactor: 1 }); for (const look of ['diamant', 'guldig', 'glittrig']) {
      await s.evaluate(look => visa('stor', look, 'vanlig', 300), look); await s.waitForSelector('.fangst .gnista'); assert.deepStrictEqual(await s.evaluate(() => [...document.querySelectorAll('.fangst-skym, .fangst-skym *')].filter(e => getComputedStyle(e).clipPath !== 'none').map(e => e.className.baseVal || e.className)), [], look); await framme(s); await bort(s);
    } await s.context().close();
  }
  // Hinken bakom kortet är ett enda lager när suddet har tonats fram, och effekterna är tillbaka när kortet är borta
  async function platt(wb) {
    const s = await oppna(wb, { deviceScaleFactor: 1 }), igang = () => s.evaluate(() => q('#hinkLista').getAnimations({ subtree: true }).length); await s.waitForTimeout(300); assert(await igang() > 20, 'fiskarna i Hinken har effekter');
    await s.evaluate(() => visa('normal', 'vanlig', 'vanlig', 60)); await s.waitForSelector('.fangst'); await s.waitForTimeout(700); assert.strictEqual(await igang(), 0, 'bakom kortet'); assert.strictEqual(await s.evaluate(() => getComputedStyle(q('#hinkLista .fv')).willChange), 'auto');
    await framme(s); await bort(s); await s.waitForTimeout(100); assert(await igang() > 20, 'effekterna är tillbaka'); await s.context().close();
  }
  // och på riktigt: inget kort saknas i någon bildruta
  async function blink(wb, viewport) {
    const s = await oppna(wb, { viewport }), c = await s.context().newCDPSession(s), rutor = [], faser = [], ligg = viewport.width > viewport.height; await s.waitForTimeout(500);
    c.on('Page.screencastFrame', e => { c.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); rutor.push([e.metadata.timestamp * 1000, e.data]); }); await c.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: ligg ? 493 : 222, maxHeight: ligg ? 222 : 493 });
    for (let i = 0; i < KORT; i++) {
      await s.evaluate(() => visa('stor', 'guldig', 'vanlig', 2300)); await s.waitForFunction(() => +q('.vtal')?.dataset.varde > 0, null, { timeout: 20000 }); await s.waitForTimeout(700); await s.evaluate(() => { q('.fangst-skym').click(); q('.fangst-skym').click(); });      // två tryck: värdet är framme direkt
      await framme(s); const t = await s.evaluate(() => Date.now()); await s.waitForTimeout(1300); faser.push([t, t + 1300]); await bort(s);
    }
    await c.send('Page.stopScreencast');
    // varje bildruta jämförs med hur kortet ser ut när allt har landat, och med rutan före och efter: en bit som är borta i en enda ruta skiljer sig från båda.
    // Mynten, konfettin och glansen som sveper över fisken täcker bara en liten del av kortet
    const dalig = []; let antal = 0; for (const f of faser) { const [a, b] = f;
      const l = rutor.filter(r => r[0] >= a && r[0] <= b).map(r => r[1]); antal += l.length;
      const andel = await s.evaluate(async ([l, ligg]) => {
        const pixlar = []; for (const d of l) { const i = new Image(); i.src = 'data:image/jpeg;base64,' + d; await i.decode(); const k = new OffscreenCanvas(i.width, i.height), x = k.getContext('2d'); x.drawImage(i, 0, 0); const [B, H] = [i.width, i.height]; pixlar.push(x.getImageData(B * .05 | 0, H * (ligg ? .2 : .22) | 0, B * .9 | 0, H * (ligg ? .42 : .44) | 0).data); }
        const skild = (a, b, i) => Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 40, facit = pixlar.at(-1), andel = (p, fn) => { let n = 0; for (let i = 0; i < p.length; i += 4) if (fn(i)) n++; return n / (p.length / 4); };
        return pixlar.map((p, k) => { const [f, e] = [pixlar[k - 1], pixlar[k + 1]]; return [andel(p, i => skild(p, facit, i)), f && e ? andel(p, i => skild(p, f, i) && skild(p, e, i) && !skild(f, e, i)) : 0]; });
      }, [l, ligg]); if (process.env.UT) console.log(ligg ? 'liggande' : 'stående', faser.indexOf(f), andel.map(x => x.map(y => Math.round(y * 100)).join('/')).join(' ')); dalig.push(...andel.filter(x => x[0] > .5 || x[1] > .1));
    }
    if (process.env.UT) { fs.mkdirSync(process.env.UT, { recursive: true }); faser.forEach(([a, b], k) => rutor.filter(r => r[0] >= a && r[0] <= b).forEach((r, i) => fs.writeFileSync(path.join(process.env.UT, `${ligg ? 'l' : 's'}${k}-${String(i).padStart(2, '0')}.jpg`), Buffer.from(r[1], 'base64')))); }
    await s.context().close(); assert(antal > KORT * 5, `bara ${antal} bildrutor filmades`); assert(!dalig.length, `${viewport.width}x${viewport.height}: hela eller delar av kortet saknas i ${dalig.length} av ${antal} bildrutor`);
  }

  const vilka = process.argv.slice(2), ska = x => !vilka.length || vilka.includes(x), wb = await chromium.launch({ args: FLAGGOR }), snalt = await chromium.launch({ args: [...FLAGGOR, '--force-gpu-mem-available-mb=' + MINNE] });
  if (ska('blink')) { await Promise.all([[443, 986], [986, 443]].map(([width, height]) => blink(snalt, { width, height }))); console.log('✓ blink'); }
  await Promise.all([ska('still') && still(wb).then(() => console.log('✓ still')), ska('platt') && platt(wb).then(() => console.log('✓ platt')), ska('masker') && masker(wb).then(() => console.log('✓ masker'))]);
  assert.deepStrictEqual(fel, []); await wb.close(); await snalt.close(); server.close(); console.log('Kortet blinkar inte.');
})().catch(e => { console.error(e); process.exit(1); });
