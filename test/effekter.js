// Effekterna på fiskarna och korten (sken, glitter, kanter): telefonen ska kunna flytta dem utan att rita om något. Animeras background-position,
// box-shadow, drop-shadow eller liknande ritas bilden om i varje bildruta, och med många sällsynta fiskar i hinken laggar spelet då.
// Kör: node test/effekter.js (behöver Playwright, cirka 50 s).
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert'), rot = path.join(__dirname, '..', 'prototyp');
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { const fil = decodeURIComponent(q.url.split('?')[0].slice(1)) || 'index.html'; let d; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
const RITAS_OM = 1 << 12 | 1 << 13;      // Chromes koder för en animation som grafikkortet inte kan sköta: ett filter som flyttar bildpunkter (drop-shadow, blur) och andra egenskaper än transform, opacity och filter
(async () => {
  await new Promise(r => server.listen(0, r)); const wb = await chromium.launch({ args: ['--no-proxy-server'] }), fel = [];
  const oppna = async varld => {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', hasTouch: true, isMobile: true })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.message)); await s.routeWebSocket(/.*/, () => {}); await s.route(u => u.hostname !== 'localhost', r => r.abort());
    await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; });      // annars går spelet till helskärm vid första trycket
    await s.goto(`http://localhost:${server.address().port}/?varld=${varld}`); await s.waitForFunction(() => window.SPEL && window.Akvarium && window.__bat && window.__bat.redo, null, { timeout: 60000 }); return s;
  };
  // namnen på de css-animationer som måste ritas om i varje bild, medan kor() pågår (kortets korta inflygning, och när det växer en gång för att ge knapparna plats, är gjorda i js och räknas inte)
  const ritasOm = async (s, kor) => {
    await wb.startTracing(s, { categories: ['blink.animations', 'devtools.timeline', 'benchmark', 'rail'] }); await kor(); const namn = {}, ut = new Set();
    for (const e of JSON.parse(await wb.stopTracing()).traceEvents) if (e.name === 'Animation') { const id = e.id2 ? e.id2.local : e.id, d = e.args.data || {}; if (e.ph === 'b') delete namn[id];      // numret kan ha tillhört en css-animation som är slut
      if (d.displayName) namn[id] = d.displayName; if (namn[id] && d.compositeFailed & RITAS_OM) ut.add(`${namn[id]} (${d.unsupportedProperties || 'filter'})`); }
    return [...ut];
  };
  const flik = (s, v) => s.evaluate(v => document.querySelector(`#flikar [data-v=${v}]`).click(), v), vanta = (s, ms) => s.waitForTimeout(ms);
  // en hink med varje utseende, ursprung och storlek
  const fyll = s => s.evaluate(() => { const t = Fiske.tabeller, L = [], sp = ARTER.filter(a => !a.saga); for (const [g, tab] of [['look', t.UTSEENDE], ['orig', t.URSPRUNG], ['storlek', t.STORLEK]]) for (const x of tab) L.push({ [g]: x.id }); SPEL.S.hink = L.map((v, i) => ({ uid: 1000 + i, sp: sp[i % sp.length].id, storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 2, pris: 9000 - i, t: 1, ...v })); SPEL.ritaAllt(); return L.length; });
  for (const varld of ['norden', 'nordamerika', 'amazonas', 'afrika', 'korallhavet', 'urtiden']) {
    const s = await oppna(varld); await flik(s, 'butik'); const antal = await fyll(s);
    // hela listan på en gång, så att alla kort syns
    const dyra = await ritasOm(s, async () => { await s.setViewportSize({ width: 1500, height: 2400 }); await flik(s, 'hinken'); await vanta(s, 900); });
    assert.strictEqual(await s.evaluate(() => document.querySelectorAll('#hinkLista .post').length), antal); assert.deepStrictEqual(dyra, [], `${varld}: ritas om i varje bild`); console.log('✓', varld); if (varld !== 'norden') { await s.context().close(); continue; }

    // i hinken ska huvudtråden vila helt: inga bilder begärs, och inget målas om
    await s.setViewportSize({ width: 390, height: 844 }); await vanta(s, 1200); await wb.startTracing(s, { categories: ['cc', 'devtools.timeline'] }); await vanta(s, 1000); let ev = JSON.parse(await wb.stopTracing()).traceEvents;
    const bilder = ev.filter(e => e.name === 'ProxyMain::BeginMainFrame').length; assert(bilder < 12, `huvudtråden ritar ${bilder} bilder på en sekund fast inget händer`);
    // korten utanför skärmen står still, de som syns rör sig
    const lage = () => s.evaluate(() => { const ut = { syns: 0, still: 0, nara: 0, utanfor: 0 }; for (const a of document.getAnimations()) { const e = a.effect.target, k = e.closest && e.closest('#hinkLista > *'); if (!k || !k.querySelector('.fv').checkVisibility({ contentVisibilityAuto: true })) continue;      // långt bort hoppar webbläsaren själv över hela kortet (content-visibility)
      const r = k.getBoundingClientRect(), pa = r.bottom > 0 && r.top < innerHeight; if (a.playState === 'running') ut[pa ? 'syns' : r.bottom > -45 && r.top < innerHeight + 45 ? 'nara' : 'utanfor']++; else if (pa) ut.still++; } return ut; });
    let l = await lage(); assert(l.syns > 1 && !l.still && !l.utanfor, JSON.stringify(l)); await s.evaluate(() => { document.body.scrollTop = 2200; }); await vanta(s, 500); l = await lage(); assert(l.syns > 1 && !l.still && !l.utanfor, 'efter rullning ' + JSON.stringify(l));
    // ett kort som säljs försvinner, och hinken stämmer
    await s.evaluate(() => { document.body.scrollTop = 0; document.querySelector('#hinkLista .post-ram [data-salj]').click(); }); await vanta(s, 600); assert.strictEqual(await s.evaluate(() => document.querySelectorAll('#hinkLista [data-uid]').length), antal - 1);
    // bakom ett öppet fångstkort vilar hinken, och kortet självt ritas inte om (en fisk från varje nivå)
    for (const f of [{ look: 'guldig' }, { look: 'diamant' }, { look: 'diamant', storlek: 'kolossal' }, { orig: 'gudomlig' }]) {
      await s.evaluate(() => { for (const a of ARTER) SPEL.S.idx[a.id] = { antal: 1, tyngst: 1, bast: 1, forst: 1, storlek: {}, look: {}, orig: {} }; });
      const r = await ritasOm(s, async () => { await s.evaluate(f => { Fiske.visaFangst({ uid: 5, sp: 'gadda', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 3, t: 1, pris: 90, ...f }); }, f); await s.waitForFunction(() => { const b = document.querySelector('#lager [data-a=salj]'); return b && b.onclick; }, null, { timeout: 20000 }); await vanta(s, 1200); });
      assert.deepStrictEqual(r.filter(x => !/ljusring/.test(x)), [], 'fångstkortet ritas om i varje bild'); assert.strictEqual((await lage()).syns, 0, 'hinken vilar bakom kortet');
      await s.evaluate(() => document.querySelector('#lager [data-a=salj]').click()); await s.waitForFunction(() => !document.querySelector('#lager > *'), null, { timeout: 15000 }); await vanta(s, 300); assert((await lage()).syns > 1, 'och rör sig igen när kortet är borta');
    }
    // flera bonusar som slås ihop till regnbågen (summabonus.js): strålarna, blixtarna och färgerna som rinner genom lappen
    const su = await ritasOm(s, async () => { await s.evaluate(() => { const f = { uid: 5, sp: 'gadda', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 3, t: 1, pris: 270, lycka: 100, regn: 225 }; Summabonus.ge([f]); Fiske.visaFangst(f); }); await s.waitForSelector('.su-n4.rb-klar', { timeout: 20000 }); await vanta(s, 900); });
    assert.deepStrictEqual(su.filter(x => /su-/.test(x)), [], 'den sammanslagna procenten ritas om i varje bild'); await s.evaluate(() => document.querySelector('#lager [data-a=salj]').click()); await s.waitForFunction(() => !document.querySelector('#lager > *'), null, { timeout: 15000 });
    // fiskhandlaren: bilderna av honom är uppackade innan de ritas (packaUpp i byte.js), annars hackar det varje gång han byter pose
    await s.evaluate(() => { window.__ritat = { fardig: 0, bild: 0 }; const D = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (b, ...a) { if (this.canvas.className === 'bs-gubbe') __ritat[b instanceof ImageBitmap ? 'fardig' : 'bild']++; return D.call(this, b, ...a); }; Byte.prova = { in: 'upp', hej: 'Hejsan!', vink: 2 }; document.querySelector('#byteKnapp').click(); });
    await s.waitForSelector('.byte-scen'); await vanta(s, 4200); const ritat = await s.evaluate(() => __ritat); assert(ritat.fardig >= 10 && ritat.bild <= 2, `bilder packas upp mitt i animationen: ${JSON.stringify(ritat)}`);
    await s.evaluate(async () => { while (!document.querySelector('#lager [data-a=salj]')?.onclick) { dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); await new Promise(r => setTimeout(r, 100)); } document.querySelector('#lager [data-a=salj]').click(); }); await s.waitForFunction(() => !document.querySelector('#lager > *') && !document.querySelector('.byte-scen'), null, { timeout: 15000 });
    // båtens slinga sover i de andra flikarna och vaknar igen
    const raknat = () => s.evaluate(async () => { const R = window.requestAnimationFrame; let n = 0; window.requestAnimationFrame = f => { n++; return R.call(window, f); }; await new Promise(r => setTimeout(r, 500)); window.requestAnimationFrame = R; return n; });
    const vilar = async text => { for (let i = 0; i < 40; i++) if (!await raknat()) return; assert.fail(text); };      // konfettin och mynten hinner landa
    await vilar('något räknar i varje bild fast man är i hinken'); await flik(s, 'bat'); await vanta(s, 300); assert(await raknat() > 5, 'båten vaknar'); await flik(s, 'butik'); await vilar('något räknar i varje bild fast man är i butiken'); await flik(s, 'bat'); await vanta(s, 300); assert(await raknat() > 5, 'båten vaknar igen');
    console.log('✓ hinken, fångstkorten och slingorna'); await s.context().close();
  }
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Allt stämmer.');
})().catch(e => { console.error(e); process.exit(1); });
