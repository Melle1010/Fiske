// Kontrollerar pengahögen runt fångstkortet (prototyp/varde.js): att den bara beror på priset, att den följer talet på kortet,
// att knapparna alltid går att trycka på direkt och att inget blir kvar efteråt. Kör: node test/varde.js (behöver Playwright, cirka 20 s).
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna(o = {}) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 760 }, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; });      // annars går spelet till helskärm vid första trycket (helskarm.js)
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Varde && window.__bat && window.__bat.redo, null, { timeout: 30000 });
    await s.click('#flikar [data-v=hinken]');      // kartan ritas inte i den här fliken, så proven går fortare
    await s.evaluate(() => { for (const a of window.ARTER) SPEL.S.idx[a.id] = { antal: 1, tyngst: 1, bast: 1, forst: 1, storlek: {}, look: {}, orig: {} }; });
    return s;
  }
  const visa = (s, f) => s.evaluate(f => { window.__klar = false; Fiske.visaFangst({ uid: Math.random(), sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, t: 1, ...f }).then(() => { window.__klar = true; }); }, f);
  const tryck = async (s, a) => { await s.evaluate(a => document.querySelector(`#lager [data-a=${a}]`).click(), a); await s.waitForFunction(() => window.__klar, null, { timeout: 5000 }); };
  const slut = (s, kr) => s.waitForFunction(kr => { const t = document.querySelector('.vtal'); return t && +t.textContent.replace(/\D/g, '') === kr; }, kr, { timeout: 15000 });
  const lage = s => s.evaluate(() => { const l = document.querySelector('.vd-lager'), k = document.querySelector('.fangst'); return { lager: !!l, klass: l && (l.className.match(/vd-n(\d)/) || [])[1], ruta: (document.querySelector('.varde').className.match(/vd-p(\d)/) || [])[1], sallsynt: k.className.match(/ n(\d)/)[1] }; });

  { // gränserna
    const s = await oppna(), n = await s.evaluate(() => [0, 99, 100, 499, 500, 1999, 2000, 9999, 10000, 49999, 50000, 1e7].map(Varde.niva)); assert.deepStrictEqual(n, [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
    // en legendarisk fisk som är värd 96 kr får sin gamla animation, men ingen pengahög
    await visa(s, { look: 'diamant', pris: 96 }); await slut(s, 96); let L = await lage(s); assert.deepStrictEqual([L.lager, L.sallsynt], [false, '5']); await tryck(s, 'behall');
    // en vanlig fisk som är värd mycket får en stor hög
    await visa(s, { pris: 12000 }); await s.waitForSelector('.vd-lager', { state: 'attached' }); L = await lage(s); assert.strictEqual(L.klass, undefined, 'finalen väntar tills siffran är framme');
    await slut(s, 12000); await s.waitForSelector('.vd-n4', { state: 'attached' }); L = await lage(s); assert.deepStrictEqual(L, { lager: true, klass: '4', ruta: '4', sallsynt: '0' });
    await s.waitForFunction(() => !document.querySelector('.vk-last'), null, { timeout: 5000 });      // knapparna kommer fram när priset är framme (valknappar.js)
    assert.strictEqual(await s.evaluate(() => { const b = document.querySelector('#lager [data-a=salj]').getBoundingClientRect(); return document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2).closest('[data-a]')?.dataset.a; }), 'salj', 'högen täcker inte knapparna');
    // skärmen vrids medan kortet är framme
    await s.setViewportSize({ width: 760, height: 390 }); await s.waitForTimeout(300); assert(await s.evaluate(() => { const c = document.querySelector('.vd-hog canvas').getBoundingClientRect(); return Math.abs(c.width - innerWidth) < 2 && c.top < innerHeight; }), 'högen följer med när skärmen vrids');
    const fore = await s.evaluate(() => SPEL.S.pengar); await tryck(s, 'salj'); assert.strictEqual(await s.evaluate(() => SPEL.S.pengar), fore + 12000); assert.strictEqual(await s.evaluate(() => document.querySelectorAll('[class*=vd-]').length), 0, 'inget blir kvar');
    // snabba tryck: innan kortet har landat, och direkt när siffran börjar räkna
    const hink = await s.evaluate(() => SPEL.S.hink.length); await visa(s, { pris: 60000 }); await s.waitForSelector('#lager [data-a=behall]', { state: 'attached' });
    await s.evaluate(() => document.querySelector('#lager [data-a=behall]').click()); assert.strictEqual(await s.evaluate(() => document.querySelector('.vd-lager').getAnimations().length), 0, 'ett tryck medan kortet flyger in tar inte bort högen');
    await s.waitForFunction(() => document.querySelector('#lager [data-a=behall]').onclick, null, { timeout: 5000 }); await tryck(s, 'behall'); assert.strictEqual(await s.evaluate(() => SPEL.S.hink.length), hink + 1); assert.strictEqual(await s.evaluate(() => document.querySelectorAll('[class*=vd-]').length), 0);
  }
  { // telefonen ska orka: 3D-vyn bakom ett suddigt kort ritas inte om, varken medan mynten faller eller efteråt
    const s = await oppna(), bakom = (nu, senast) => s.evaluate(([nu, senast]) => __bat.bakomKort(nu, senast), [nu, senast]);
    assert.strictEqual(await s.evaluate(() => Varde.igang || SPEL.sprakar), false); await visa(s, { pris: 60000 }); await s.waitForFunction(() => Varde.igang);
    await bakom(1000, 0); assert.strictEqual(await bakom(2000, 0), true, 'bakgrunden vilar medan mynten faller');
    await slut(s, 60000); await s.waitForFunction(() => !Varde.igang && !SPEL.sprakar, null, { timeout: 15000 }); assert.deepStrictEqual([await bakom(3000, 0), await bakom(3000, 2990)], [true, true], 'och står still sedan också, för allt bakom kortet är suddigt');
    assert(await s.evaluate(() => { const c = document.querySelector('.vd-regn'); return getComputedStyle(c).display === 'none' || c.getBoundingClientRect().height < innerHeight / 3; }), 'bilden över hela skärmen är borta när inget faller');
    // skärmen vrids efteråt, och kortet stängs
    await s.setViewportSize({ width: 760, height: 390 }); await s.waitForTimeout(300); assert.strictEqual(await s.evaluate(() => document.querySelector('.vd-regn').getBoundingClientRect().height), 390);
    // vrids telefonen kan bilden vara tom: då ritas den om en stund. Är världen bakom inte suddig (sagofiskarna) ritas den ungefär 20 gånger per sekund
    assert.deepStrictEqual([await bakom(3100, 0), await bakom(3450, 3440), await bakom(3600, 0)], [false, false, true]);
    await s.evaluate(() => document.querySelector('.skym').classList.add('saga-in')); assert.deepStrictEqual([await bakom(3700, 0), await bakom(3700, 3690)], [false, true]); await s.evaluate(() => document.querySelector('.skym').classList.remove('saga-in'));
    await tryck(s, 'salj');
    assert.strictEqual(await bakom(4000, 0), false, 'utan kort ritas allt som vanligt');
  }
  { // mindre rörelse i telefonens inställningar: högen finns, men inget regn
    const s = await oppna({ reducedMotion: 'reduce' }); await visa(s, { pris: 3000 }); await slut(s, 3000); await s.waitForSelector('.vd-n3', { state: 'attached' });
    assert.strictEqual(await s.evaluate(() => { const c = document.querySelector('.vd-regn'); return c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(x => x); }), false); await tryck(s, 'salj');
  }
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Pengahögen: alla prov går igenom');
})().catch(e => { console.error(e); process.exit(1); });
