// Kontrollerar pokalerna för hela samlingar (prototyp/samlingar.js): att gamla sparade spel får sina pokaler utan firande, att den sista arten
// ger pokalen och firandet, att alla fiskar sedan är värda mer i alla sjöar (även bossar och sagofiskar), att pokalerna läggs ihop, att en pokal aldrig försvinner, och att Åk dit tar båten till sjön. Kör: node test/samlingar.js (Playwright, cirka 15 s).
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  // ett gammalt sparat spel, utan S.pokaler, där bara arterna i listan är fångade
  async function oppna(arter, mer = {}, o = {}) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 760 }, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(([arter, mer]) => {
      Element.prototype.requestFullscreen = async () => {};
      const post = { antal: 2, tyngst: 1, bast: 9, forst: 1000, storlek: { normal: 1 }, look: { vanlig: 1 }, orig: { vanlig: 1 }, bastF: null };
      if (!localStorage.getItem('fiske-prototyp-v1')) localStorage.setItem('fiske-prototyp-v1', JSON.stringify({ pengar: 777, hink: [], idx: Object.fromEntries(arter.map(a => [a, post])), kombo: {}, uid: 5, ...mer }));
    }, [arter, mer]);
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Samlingar && window.Pokal3D && window.__bat && window.__bat.redo, null, { timeout: 30000 });
    await s.click('#flikar [data-v=hinken]');      // kartan ritas inte i den här fliken, så proven går fortare
    return s;
  }
  const HEM = ['abborre', 'mort', 'gars', 'loja', 'braxen', 'gadda', 'sarv', 'bjorkna', 'sutare', 'ruda', 'id', 'storspigg', 'lake', 'al', 'karp'];
  const snittpris = (s, id) => s.evaluate(id => { const om = { ...Fiske.omradeVid(0, 0), id }; const R = Math.random; Math.random = () => .4; const p = Fiske.rollCatch(om, 'legend', 'mask').pris; Math.random = R; return p; }, id);

  await Promise.all([(async () => {   // alla utom en: ingen pokal. Den sista ger pokal, firande och högre värde
    const s = await oppna(HEM.slice(0, -1)); assert.strictEqual(await s.evaluate(() => Samlingar.klar('hemsjon')), false); assert.strictEqual(await s.evaluate(() => SPEL.S.pengar), 777);
    assert.deepStrictEqual([...await s.evaluate(() => Samlingar.SJOAR.find(o => o.id === 'hemsjon').arter.map(a => a.id))].sort(), [...HEM].sort(), 'listan i testet stämmer med kartan');
    const fore = await snittpris(s, 'hemsjon');
    await s.evaluate(() => { window.__klar = false; Fiske.visaFangst({ uid: 99, sp: 'karp', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 9, pris: 100, t: 1, omrade: 'hemsjon' }).then(() => { window.__klar = true; }); });
    await s.waitForSelector('.saml-rad', { state: 'attached' }); assert.match(await s.textContent('.saml-rad'), /15 av 15 i Hemsjön/);
    await s.waitForFunction(() => document.querySelector('#lager [data-a=behall]')?.onclick, null, { timeout: 10000 }); await s.evaluate(() => document.querySelector('#lager [data-a=behall]').click());
    await s.waitForSelector('.saml-fest', { state: 'attached' }); assert.strictEqual(await s.evaluate(() => Fiske.upptagen), true, 'spelet laddar inte om sig självt under firandet');
    await s.evaluate(() => document.querySelector('.saml-fest').click());      // hoppar över virveln
    await s.waitForSelector('.saml-fest.fram', { state: 'attached', timeout: 15000 }); await s.evaluate(() => document.querySelector('.saml-fest .knapp').click());
    await s.waitForFunction(() => window.__klar, null, { timeout: 5000 }); assert.strictEqual(await s.evaluate(() => document.querySelectorAll('#lager > *').length), 0);
    assert.strictEqual(await snittpris(s, 'hemsjon'), Math.round(fore * 1.05), 'fem procent mer'); assert.strictEqual(await snittpris(s, 'havet'), Math.round(fore * 1.05), 'i alla sjöar');
    const sparat = await s.evaluate(() => JSON.parse(localStorage.getItem('fiske-prototyp-v1'))); assert(sparat.pokaler.hemsjon > 0); assert.strictEqual(sparat.pengar, 777); assert.strictEqual(sparat.hink.length, 1);
    assert.deepStrictEqual(await s.evaluate(() => Dagbok.ko.filter(r => r[1] === 'pokal').map(r => r[2])), [['hemsjon']], 'pokalen skrivs i loggen, en gång');
    await s.reload(); await s.waitForFunction(() => window.Samlingar); assert.strictEqual(await s.evaluate(() => Samlingar.klar('hemsjon') && !document.querySelector('.saml-fest')), true);
  })(), (async () => {                // ett gammalt spel som redan har alla: pokalen finns direkt, inget firande. Index visar den
    const s = await oppna(HEM, {}, { reducedMotion: 'reduce' }); assert.strictEqual(await s.evaluate(() => Samlingar.klar('hemsjon') && !document.querySelector('.saml-fest')), true);
    await s.click('#flikar [data-v=index]'); assert.strictEqual(await s.locator('#idxFlikar button').count(), 2); assert.strictEqual(await s.locator('#idxTrofeer').isVisible(), false);
    await s.click('#idxFlikar [data-f=trofeer]'); assert.strictEqual(await s.locator('#idxFiskar').isVisible(), false); assert.match(await s.textContent('.trof-topp'), /1 av 8 sjöar klara/); assert.strictEqual(await s.locator('.sjo[data-sjo]').count(), 8); assert.strictEqual(await s.locator('.sjo.full').count(), 1);
    assert.match(await s.textContent('.sjo.varlden'), /Hela Norden\d+ av 124 arter/);      // världspokalen, när det finns fler världar att åka till
    await s.click('[data-sjo=hemsjon]'); assert.strictEqual(await s.locator('.sjo-arter .okand').count(), 0); await s.click('.sjo-arter [data-art=karp]'); await s.waitForSelector('.blad:not(.sjo-blad)'); await s.keyboard.press('Escape'); await s.keyboard.press('Escape');
    assert.strictEqual(await s.locator('#lager > *').count(), 0); await s.click('#idxFlikar [data-f=fiskar]'); assert.strictEqual(await s.locator('#idxTrofeer').isVisible(), false); assert.strictEqual(await s.locator('#idxGrid .ruta:visible').count(), 124);
    // mindre rörelse i telefonens inställningar: pokalen kommer direkt
    await s.evaluate(() => { Samlingar.fest('havet'); }); await s.waitForSelector('.saml-fest.fram', { timeout: 15000 });
  })(), (async () => {                // Åk dit: bara utan pokal, och inte i sjön som båten redan är i. Båten hittar till sjön, och stannar på öppet vatten där. Är sjön låst åker den till bommen
    const s = await oppna(['abborre'], { pokaler: { storsjon: 1000 }, omraden: { skogstjarnen: 1, storsjon: 1, skargarden: 1, havet: 1 } }); await s.click('#flikar [data-v=index]'); await s.click('#idxFlikar [data-f=trofeer]');
    for (const [id, text] of [['hemsjon', 'Du är här'], ['storsjon', ''], ['myrtjarnen', 'Åk dit'], ['fjallsjon', ''], ['havet', 'Åk dit']]) { await s.click(`[data-sjo=${id}]`); assert.strictEqual((await s.locator('.sjo-dit').allTextContents()).join(), text, id); await s.click('.sjo-blad .stang'); }
    await s.click('[data-sjo=skogstjarnen]'); await s.click('[data-a=dit]'); await s.waitForFunction(() => __bat.mal, null, { timeout: 15000 });
    assert.deepStrictEqual(await s.evaluate(() => [omradeVid(__bat.mal.x, __bat.mal.y).id, document.querySelector('#vy-bat').classList.contains('aktiv'), document.querySelectorAll('#lager > *').length]), ['skogstjarnen', true, 0]);
    const framme = await s.evaluate(() => { const B = __bat; for (let t = 0; B.mal && t < 300; t += .05) B.steg(.05, t); return [!B.mal, omradeVid(B.bat.x, B.bat.y).id, B.fritt(B.bat.x, B.bat.y) > 400]; }); assert.deepStrictEqual(framme, [true, 'skogstjarnen', true]);
    await s.click('#flikar [data-v=index]');      // och till Havet, där ett av ställena ligger vid färjan
    assert.deepStrictEqual(await s.evaluate(() => { const B = __bat; B.akTillSjo('havet'); return [omradeVid(B.mal.x, B.mal.y).id, B.fritt(B.mal.x, B.mal.y) > 400]; }), ['havet', true]);
    // Myrtjärnen är låst men Storsjön framför den är öppen: båten åker till bommen, och där kommer fiskekortet fram, även om man nyss har stängt det
    await s.click('[data-sjo=myrtjarnen]'); await s.click('[data-a=dit]'); await s.waitForFunction(() => __bat.mal && omradeVid(__bat.mal.x, __bat.mal.y).id === 'storsjon', null, { timeout: 15000 });
    await s.evaluate(() => { const B = __bat; for (let t = 0; B.mal && t < 300; t += .05) B.steg(.05, t); }); await s.waitForSelector('.omr-kort', { timeout: 10000 }); assert.match(await s.textContent('.omr-kort'), /Myrtjärnen/);
    await s.click('.omr-kort [data-a=stang]'); await s.click('#flikar [data-v=index]'); await s.click('[data-sjo=myrtjarnen]'); await s.click('[data-a=dit]'); await s.waitForSelector('.omr-kort:not(.borta)', { timeout: 10000 });
    const boj = await s.evaluate(() => { const B = __bat, U = UPPLASNING; delete SPEL.S.omraden.havet; U.byggOm(); B.akTillSjo('hemsjon'); U.akTillPort('havet'); return Math.min(...U.port('havet').boj.map(b => Math.hypot(b.x - B.mal.x, b.y - B.mal.y))); }); assert(boj < 400, 'intill bojlinjen, så att fiskekortet öppnas: ' + boj);
  })(), (async () => {                // en pokal är för alltid, även om en art skulle saknas, och trasig data stoppar inget
    const s = await oppna(HEM.slice(0, 5), { pokaler: { hemsjon: 1000 } }); assert.strictEqual(await s.evaluate(() => Samlingar.klar('hemsjon')), true);
    const t = await oppna(HEM.slice(0, 5), { pokaler: 'x' }); assert.strictEqual(await t.evaluate(() => Samlingar.klar('hemsjon') || Samlingar.bonus() !== 1), false);
    // pokalerna läggs ihop, och gäller även utan område, för bossar och för sagofiskar. Fiskar man redan har ändras inte
    const v = await s.evaluate(() => {
      const S = SPEL.S, alla = Object.fromEntries(Samlingar.SJOAR.map(o => [o.id, 1])), R = Math.random, ut = {}; S.hink = [{ uid: 1, sp: 'karp', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 9, pris: 100, t: 1 }];
      for (const [n, p] of [['inga', {}], ['tva', { hemsjon: 1, havet: 1 }], ['alla', alla]]) {
        S.pokaler = p; Math.random = () => .4; const vanlig = Fiske.rollCatch(null, 'legend', 'mask').pris; Math.random = R;
        ut[n] = { bonus: Samlingar.bonus(), vanlig, boss: Fiske.bossFisk(Boss.BOSSAR.storgadda, 'prov', 2).pris, saga: Fiske.sagoFisk(Saga.FISKAR[0], 'prov').pris, hink: S.hink[0].pris, text: Samlingar.topp().match(/class="sub">(.*?)</)[1].replace(/\u00a0/g, ' ') };
      }
      return ut;
    });
    for (const [n, x] of [['tva', 1.1], ['alla', 1.4]]) {
      assert(Math.abs(v[n].bonus - x) < 1e-9); assert.strictEqual(v[n].vanlig, Math.round(v.inga.vanlig * x)); assert.strictEqual(v[n].hink, 100);
      for (const k of ['boss', 'saga']) assert(Math.abs(v[n][k] - v.inga[k] * x) <= 12, `${k}: ${v.inga[k]} blev ${v[n][k]}`);
    }
    assert.match(v.inga.text, /alla fiskar du fångar i Norden blir värda 5 % mer/); assert.match(v.tva.text, /är värda 10 % mer. Varje ny pokal ger 5 % till/); assert.match(v.alla.text, /alla troféer! Alla fiskar du fångar i Norden är värda 40 % mer/);
  })()]);
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Samlingarna: alla prov går igenom');
})().catch(e => { console.error(e); process.exit(1); });
