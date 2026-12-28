// Kontrollerar att fisken som flyger upp går att ta tag i, dra och svepa ner i båten (prototyp/svep.js), med riktiga fingrar och mus i webbläsaren.
// Kör: node test/svep.js   (behöver Playwright, ungefär en minut; en del i taget: node test/svep.js finger mus)   3D-vyn är avstängd utom i delen vyn
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = decodeURIComponent(q.url.split('?')[0].slice(1)) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND', '--enable-unsafe-swiftshader'] });
  // spelet med snabba napp. kast(n) = ett kast med n fiskar fram till att de är på väg upp. kort = så många fångstkort som har visats
  async function oppna({ pek = true, vyn = false, w = 300, h = 560, stumt = true } = {}) {
    const s = await (await wb.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', hasTouch: pek, isMobile: pek })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    if (!vyn) await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await s.addInitScript(vyn => { Element.prototype.requestFullscreen = async () => {}; if (!vyn) { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : o.call(this, t, ...a); }; } }, vyn);      // utan vattnet går det mycket fortare
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(v => window.Fiske && window.Haj && window.Saga && window.__bat && __bat.redo && UPPLASNING.sparrar.length && __bat.kastSida() !== null && (!v || window.POV3D && POV3D.lage().varm >= 2), vyn, { timeout: 60000 });
    await s.evaluate(stumt => {
      Fiske.vantetid = () => .1; Haj.slump = () => ''; Saga.slump = () => null; window.kort = []; if (stumt) Fiske.visaFangst = async f => { kort.push(f.sp); };
      window.fas = () => __bat.fiske.fas; const plats = Svep.plats; window.fisk = null; Svep.plats = (j, x, y, r, d, lut, syns) => { const q = plats(j, x, y, r, d, lut, syns); if (!j) window.fisk = { x: q ? q.x : x, y: q ? q.y : y, syns, ner: !!q }; return q; };
      window.tills = async k => { const t0 = performance.now(); while (!k()) { if (performance.now() - t0 > 20000) throw new Error('hände aldrig: ' + k + ' ' + fas() + ' ' + Svep.lage); await new Promise(r => requestAnimationFrame(r)); } };
      window.kast = async n => { await tills(() => fas() === 'sitter' && !__bat.kortOppet); kort.length = 0; window.fisk = null; Fiske.antalFiskar = () => n; __bat.kasta(); await tills(() => fas() === 'napp'); __bat.hugg(); __bat.fiske.langd = .1; await tills(() => fas() === 'upp' && window.fisk && fisk.syns && __bat.fiske.t > .3); return fisk; };
    }, stumt);
    const cdp = await s.context().newCDPSession(s), peka = (type, ...p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y, id = 1]) => ({ x, y, id })) });
    return Object.assign(s, { peka, vanta: ms => s.waitForTimeout(ms), lage: () => s.evaluate(() => [fas(), Svep.lage, +__bat.fiske.t.toFixed(3)]), landat: n => s.evaluate(async n => { await tills(() => kort.length === n && fas() === 'sitter'); await new Promise(r => setTimeout(r, 150)); return kort.length; }, n) });
  }
  // ett svep på ungefär en tiondels sekund från (x, y)
  const svep = async (s, x, y, dx = 6, dy = 150, steg = 6) => { await s.peka('touchStart', [x, y]); for (let i = 1; i <= steg; i++) { await s.vanta(14); await s.peka('touchMove', [x + dx * i / steg, y + dy * i / steg]); } await s.peka('touchEnd'); };

  const kor = {
    async finger() {      // ett snabbt svep neråt: i båten direkt. Och utan fingret flyger den som förut
      const s = await oppna(); let f = await s.evaluate(() => kast(1)); await svep(s, f.x + 15, f.y - 10); assert.strictEqual((await s.lage())[1], 'ner'); const [, , t] = await s.lage(), langd = await s.evaluate(() => __bat.fiske.langd);
      assert(langd < 1.2, `framme efter ${langd} s i stället för 1,6`); assert.strictEqual(await s.landat(1), 1);
      await s.evaluate(() => kast(1)); await s.evaluate(async () => { window.sist = 0; while (fas() === 'upp') { sist = __bat.fiske.t; await new Promise(r => requestAnimationFrame(r)); } }); assert(await s.evaluate(() => sist > 1.5 && Svep.lage === ''), 'utan svep tar det 1,6 s'); assert.strictEqual(await s.landat(1), 1);
    },
    async hall() {      // man kan hålla i fisken hur länge som helst och dra runt den, och släpper man den flyger den i båten själv
      const s = await oppna(), f = await s.evaluate(() => kast(1)); await s.peka('touchStart', [f.x, f.y]); await s.vanta(80); const [, , t0] = await s.lage();
      for (let i = 0; i < 25; i++) { await s.peka('touchMove', [150 + Math.sin(i / 4) * 90, f.y + 20 - i * 2]); await s.vanta(60); }
      assert.deepStrictEqual(await s.lage(), ['upp', 'hall', t0]); const d = await s.evaluate(() => [fisk.x, fisk.y]); const m = [150 + Math.sin(6) * 90, f.y - 28]; assert(Math.hypot(d[0] - m[0], d[1] - m[1]) < 40, `fisken följer inte fingret: ${d} ${m}`);
      await s.peka('touchEnd'); assert.strictEqual((await s.lage())[1], 'fri'); assert(await s.evaluate(t => __bat.fiske.langd - t < .65, t0)); assert.strictEqual(await s.landat(1), 1);
    },
    async lugnt() {      // ett långsamt drag neråt räcker också, utan att släppa
      const s = await oppna(), f = await s.evaluate(() => kast(1)); await s.peka('touchStart', [f.x, f.y]); for (let i = 1; i < 60 && (await s.lage())[1] === 'hall'; i++) { await s.peka('touchMove', [f.x, f.y + i * 4]); await s.vanta(25); }
      assert.strictEqual((await s.lage())[1], 'ner'); assert.strictEqual(await s.landat(1), 1); await s.peka('touchEnd');
      // och ett nytt kast fungerar som vanligt efteråt
      const g = await s.evaluate(() => kast(1)); await svep(s, g.x, g.y); assert.strictEqual(await s.landat(1), 1);
    },
    async bredvid() {      // långt ifrån fisken händer inget. Går svepet över fisken följer den med, även om det började ovanför
      const s = await oppna(), f = await s.evaluate(() => kast(1)); await svep(s, f.x < 150 ? 290 : 10, 520, 0, 30); assert.strictEqual((await s.lage())[1], ''); assert.strictEqual(await s.landat(1), 1);
      const g = await s.evaluate(() => kast(1)); await svep(s, g.x, Math.max(4, g.y - 130), 0, 330, 5); assert.strictEqual((await s.lage())[1], 'ner'); assert.strictEqual(await s.landat(1), 1);
    },
    async flera() {      // flera fiskar på kroken: alla kommer med
      const s = await oppna(), f = await s.evaluate(() => kast(4)); await svep(s, f.x, f.y); assert.strictEqual(await s.landat(4), 4);
      const g = await s.evaluate(() => kast(3)); await s.peka('touchStart', [g.x, g.y]); await s.vanta(100); await s.peka('touchEnd'); assert.strictEqual(await s.landat(3), 3);
    },
    async avbrott() {      // telefonen tar över fingret, eller man byter app mitt i: fisken kommer ändå
      const s = await oppna(), f = await s.evaluate(() => kast(1)); await s.peka('touchStart', [f.x, f.y]); await s.vanta(60); assert.strictEqual((await s.lage())[1], 'hall'); await s.peka('touchCancel'); await s.vanta(60); assert.strictEqual(await s.landat(1), 1);
      const g = await s.evaluate(() => kast(1)); await s.peka('touchStart', [g.x, g.y]); await s.vanta(60); assert.strictEqual((await s.lage())[1], 'hall'); await s.evaluate(() => dispatchEvent(new Event('blur'))); assert.strictEqual((await s.lage())[1], 'fri'); assert.strictEqual(await s.landat(1), 1); await s.peka('touchEnd');
      const h = await s.evaluate(() => kast(1)); await s.peka('touchStart', [h.x, h.y]); await s.vanta(60); await s.peka('touchStart', [h.x, h.y], [40, 500, 2]); await s.vanta(60); assert.strictEqual((await s.lage())[1], 'hall'); await s.peka('touchEnd'); assert.strictEqual(await s.landat(1), 1);      // två fingrar
    },
    async kortet() {      // svepet får inte råka trycka på fångstkortet: priset räknas upp i vanlig fart och fisken ligger inte i hinken förrän man har valt
      const s = await oppna({ stumt: false }); await s.evaluate(() => { for (const a of ARTER) SPEL.S.idx[a.id] = { antal: 1, tyngst: 1e6, bast: 1, forst: 1, storlek: {}, look: {}, orig: {}, bastF: null }; window.fort = 0; const o = KORTKLOCKA.snabba; KORTKLOCKA.snabba = (...a) => { fort++; return o(...a); }; });
      const f = await s.evaluate(() => kast(1)); await s.peka('touchStart', [f.x, f.y]); for (let i = 1; i <= 24; i++) { await s.vanta(25); await s.peka('touchMove', [150, f.y + (510 - f.y) * i / 24]); }      // fingret är kvar på skärmen när kortet kommer
      await s.waitForSelector('.fangst'); await s.vanta(300); await s.peka('touchEnd'); await s.waitForFunction(() => document.querySelector('.fangst .knappar') && !document.querySelector('.fangst .vk-last, .fangst .vk-gomd'), null, { timeout: 20000 });
      assert.deepStrictEqual(await s.evaluate(() => [SPEL.S.hink.length, SPEL.S.pengar, fort]), [0, await s.evaluate(() => SPEL.S.pengar), 0]); await s.tap('[data-a=behall]'); await s.waitForFunction(() => SPEL.S.hink.length === 1 && fas() === 'sitter');
    },
    async mus() {      // på datorn: dra med musen. Högerknappen gör inget, och pekaren blir en hand vid fisken
      const s = await oppna({ pek: false }), f = await s.evaluate(() => kast(1)); await s.mouse.move(f.x + 5, f.y); await s.vanta(50); assert.strictEqual(await s.evaluate(() => batCanvas.style.cursor), 'grab');
      await s.mouse.down({ button: 'right' }); assert.strictEqual((await s.lage())[1], ''); await s.mouse.up({ button: 'right' }); await s.mouse.down(); await s.vanta(30); assert.strictEqual((await s.lage())[1], 'hall'); await s.mouse.move(f.x, f.y + 200, { steps: 6 }); await s.mouse.up(); assert.strictEqual(await s.landat(1), 1); assert.strictEqual(await s.evaluate(() => batCanvas.style.cursor), '');
    },
    async slumpat() {      // 150 kast med slumpade fingrar, i spelets egen takt: varje fisk ger precis ett kort, och flykten tar aldrig slut utan den
      const s = await oppna(); const r = await s.evaluate(async () => {
        Element.prototype.setPointerCapture = () => {};      // fingrarna är påhittade
        await tills(() => fas() === 'sitter'); const rAF = requestAnimationFrame, pn = performance.now.bind(performance); let nu = pn(), ko = []; performance.now = () => nu; window.requestAnimationFrame = k => ko.push(k); await new Promise(r => rAF(() => rAF(r)));
        const duk = document.getElementById('batCanvas'), P = Math.random, tick = () => { nu += 1000 / 60; const k = ko; ko = []; k.forEach(f => f(nu)); }, skicka = (typ, id, x, y) => { const e = new PointerEvent('pointer' + typ, { pointerId: id, pointerType: 'touch', bubbles: true, cancelable: true, clientX: x, clientY: y }); Object.defineProperty(e, 'timeStamp', { value: nu }); duk.dispatchEvent(e); };
        const svar = { kast: 0, fel: [], lagen: {}, langst: 0 };
        for (let i = 0; i < 150; i++) {
          let n = 0; while (fas() !== 'sitter' || __bat.kortOppet) { tick(); if (++n % 20 === 0) await new Promise(r => setTimeout(r)); if (n > 5000) throw new Error('fast'); } const antal = 1 + Math.floor(P() * 4); kort.length = 0; Fiske.antalFiskar = () => antal; __bat.kasta(); while (fas() !== 'napp') tick(); __bat.hugg(); __bat.fiske.langd = .05; while (fas() !== 'upp') tick();
          const fingrar = {}; let t = 0; for (let k = 0; fas() === 'upp'; k++) {
            t += 1 / 60; for (const id of [11, 12]) { const q = fingrar[id];
              if (!q) { if (P() < .06) { const nara = fisk && P() < .7; fingrar[id] = { x: nara ? fisk.x + P() * 40 - 20 : P() * 300, y: nara ? fisk.y + P() * 40 - 20 : P() * 560, vx: (P() - .5) * 20, vy: (P() - .3) * 26 }; skicka('down', id, fingrar[id].x, fingrar[id].y); } }
              else if (P() < .05) { skicka(P() < .2 ? 'cancel' : 'up', id, q.x, q.y); delete fingrar[id]; } else { q.x += q.vx; q.y += q.vy; if (P() < .1) { q.vx = (P() - .5) * 20; q.vy = (P() - .5) * 26; } skicka('move', id, q.x, q.y); } }
            tick(); svar.lagen[Svep.lage] = (svar.lagen[Svep.lage] || 0) + 1; if (fisk && ![fisk.x, fisk.y].every(Number.isFinite)) svar.fel.push('NaN'); if (k > 3000) { svar.fel.push('kom aldrig fram ' + Svep.lage); break; }
          }
          for (const id in fingrar) skicka('up', +id, fingrar[id].x, fingrar[id].y); svar.langst = Math.max(svar.langst, t); for (let k = 0; k < 6; k++) { tick(); await 0; } if (kort.length !== antal) svar.fel.push(`${kort.length} kort för ${antal} fiskar`); svar.kast++;
        }
        return svar;
      });
      assert.deepStrictEqual(r.fel, []); assert.strictEqual(r.kast, 150); assert(['', 'hall', 'fri', 'ner'].every(k => r.lagen[k] > 5), JSON.stringify(r.lagen));
    },
    async vyn() {      // i 3D-vyn, stående och liggande
      for (const [w, h] of [[260, 480], [480, 260]]) {
        const s = await oppna({ vyn: true, w, h }); await s.evaluate(() => { Fiske.vantetid = () => 1.4; }); const f = await s.evaluate(() => kast(2)); assert(await s.evaluate(() => POV3D.lage().lage === 'inne')); assert(f.x > 0 && f.x < w && f.y > 0 && f.y < h, 'fisken är i bild'); await s.peka('touchStart', [f.x, f.y]); await s.vanta(400); await s.peka('touchMove', [w * .3, h * .3]); await s.vanta(900);
        const d = await s.evaluate(() => [fisk.x, fisk.y]); assert(Math.hypot(d[0] - w * .3, d[1] - h * .3) < 45, 'fisken följer fingret: ' + d); assert.strictEqual((await s.lage())[1], 'hall'); await s.peka('touchEnd'); await s.landat(2); const g = await s.evaluate(() => kast(1)); await svep(s, g.x, g.y, 0, h * .4); assert.strictEqual(await s.landat(1), 1); await s.context().close();
      }
    },
  };
  const val = process.argv.slice(2), delar = val.length ? val : Object.keys(kor); let i = 0, trasigt = 0;
  delar.sort((a, b) => (a === 'vyn') - (b === 'vyn'));      // 3D-vyn är tung: den får köra ensam sist
  for (const antal of [4, 1]) await Promise.all(Array.from({ length: antal }, async () => { while (i < delar.length && (antal === 1 || delar[i] !== 'vyn')) { const d = delar[i++], t = Date.now(); try { await kor[d](); console.log(`${d}: ok (${Math.round((Date.now() - t) / 1000)} s)`); } catch (e) { trasigt++; console.error(`${d}: FEL`, e.stack); } } }));
  await wb.close(); server.close(); assert.deepStrictEqual([...new Set(fel)], [], 'fel på sidan'); if (trasigt) process.exit(1); console.log('Fisken går att svepa ner i båten.');
})().catch(e => { console.error(e); process.exit(1); });
