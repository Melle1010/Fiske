// Handen som visar en ny spelare hur man gör (prototyp/hand.js): att den pekar rätt, ryms och inte täcker något på alla skärmar, och att den kommer och
// försvinner när den ska. Kör: node test/hand.js   (behöver Playwright, cirka en minut; en del i taget: node test/hand.js skarmar stegen)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', png: 'image/png' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; if (fil === 'live.json') d = '{"event":[]}'; else try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
const SKARMAR = [[320, 568], [360, 640], [390, 844], [568, 260], [667, 375], [844, 390], [820, 1180], [1180, 820], [1280, 650], [1440, 900]];
const SPAR = { pengar: 7480, hink: [], idx: {}, kombo: {}, uid: 5, omraden: { skogstjarnen: 1, storsjon: 1 }, utr: { ager: ['bambu', 'mask', 'traeka'], spo: 'bambu', bete: 'mask', bat: 'traeka' } };
const GADDA = { gadda: { antal: 1, tyngst: 2, bast: 5, forst: 1, storlek: { normal: 1 }, look: { vanlig: 1 }, orig: { vanlig: 1 }, bastF: null } }, fel = [];
(async () => {
  await new Promise(r => server.listen(0, r)); const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function oppna(spar, w = 390, h = 844) {
    const s = await (await wb.newContext({ viewport: { width: w, height: h }, hasTouch: true, serviceWorkers: 'block' })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(spar => { Element.prototype.requestFullscreen = async () => {}; if (spar && !localStorage.getItem('fiske-prototyp-v1')) localStorage.setItem('fiske-prototyp-v1', JSON.stringify(spar)); }, spar);
    await s.goto(`http://localhost:${server.address().port}/`); await redo(s); return s;
  }
  const redo = async s => { await s.waitForFunction(() => window.__bat && window.__bat.redo && window.LIVE && window.UPPLASNING && window.UPPLASNING.sparrar.length, null, { timeout: 60000 }); await s.evaluate(() => { Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); DYGN.prova = 13; }); };
  const syns = (s, ja = true) => s.waitForSelector(ja ? '.visahand.syns' : '.visahand:not(.syns)', { state: 'attached', timeout: 30000 }), borta = s => s.waitForSelector('.visahand', { state: 'detached', timeout: 30000 });
  const flytta = (s, dx, dy = 0) => s.evaluate(([dx, dy]) => { const b = __bat.bat; b.x += dx; b.y += dy; b.v = 0; }, [dx, dy]);
  // handens fingertopp: är den på Kasta-knappen, eller på öppet vatten där båten kan åka?
  const pekar = s => s.evaluate(() => { const p = document.querySelector('.visahand').getBoundingClientRect(), k = document.getElementById('batKasta'), w = k.offsetWidth / 2, v = __bat.tillVarld(p.x, p.y); return Math.hypot(p.x - k.offsetLeft - w, p.y - k.offsetTop - w) < w ? 'knappen' : __bat.strand(v.x, v.y) > 100 && document.elementFromPoint(p.x, p.y).id === 'batCanvas' ? 'vattnet' : 'fel: ' + [p.x, p.y]; });
  const vantaPa = async (s, vad) => { await s.waitForFunction(() => document.querySelector('.visahand.syns')); for (let i = 0; i < 40; i++) { if (await s.locator('.visahand.syns').count() && await pekar(s) === vad) return; await s.waitForTimeout(150); } assert.fail(`handen skulle peka på ${vad}: ` + await pekar(s)); };
  const nappa = s => s.waitForFunction(() => { const f = __bat.fiske; if (f.fas === 'napp') { f.langd = 1e6; f.t = 0; return true; } f.t = f.langd + 1; return false; }, null, { timeout: 30000, polling: 60 });
  const kor = {
    // på varje skärm och i varje steg: hela handen (bildens egna punkter) är på skärmen, och inte på flikarna, båten eller texten på knappen
    async skarmar() {
      const s = await oppna(null);
      for (const steg of ['vattnet', 'kasta', 'napp']) {
        if (steg === 'kasta') await flytta(s, -700); if (steg === 'napp') { await s.evaluate(() => __bat.kasta()); await nappa(s); }
        for (const [w, h] of SKARMAR) {
          await s.setViewportSize({ width: w, height: h }); await s.waitForFunction(([w, h]) => __bat.W === w && __bat.H === h, [w, h]); await s.waitForTimeout(700); await vantaPa(s, steg === 'vattnet' ? 'vattnet' : 'knappen');
          const m = await s.evaluate(async () => {
            const el = document.querySelector('.visahand'), hand = el.querySelector('img:not(.sk)'), p = el.getBoundingClientRect(), b = __bat, k = document.getElementById('batKasta'), F = document.getElementById('flikar').getBoundingClientRect();
            const c = Object.assign(document.createElement('canvas'), { width: 22, height: 40 }), x = c.getContext('2d'); x.drawImage(hand, 0, 0, 22, 40); const d = x.getImageData(0, 0, 22, 40).data, kw = k.offsetWidth, kx = k.offsetLeft + kw / 2, ky = k.offsetTop + kw / 2, bx = b.W / 2 + (b.bat.x - b.kam.x) * b.skala, by = b.CY + (b.bat.y - b.kam.y) * b.skala;
            const ut = { utanfor: 0, flikar: 0, baten: 0, texten: 0 }, spann = k.querySelector('span'), T = { b: spann.firstElementChild ? spann.firstElementChild.clientWidth || kw * .62 : (() => { const r = document.createRange(); r.selectNodeContents(spann); return r.getBoundingClientRect().width; })() };
            for (const a of hand.getAnimations()) a.pause(); const st = getComputedStyle(hand), [ox, oy] = st.transformOrigin.split(' ').map(parseFloat);
            for (const t of [0, .4]) {      // lyft och nere
              for (const a of hand.getAnimations()) a.currentTime = t * a.effect.getTiming().duration; const M = new DOMMatrix(getComputedStyle(hand).transform);
              for (let j = 0; j < 40; j++) for (let i = 0; i < 22; i++) if (d[(j * 22 + i) * 4 + 3] > 200) {
                const q = M.transformPoint(new DOMPoint((i + .5) / 22 * hand.offsetWidth - ox, (j + .5) / 40 * hand.offsetHeight - oy)), X = p.x + hand.offsetLeft + ox + q.x, Y = p.y + hand.offsetTop + oy + q.y;
                if (X < 0 || Y < 0 || X > b.W || Y > b.H) ut.utanfor++; if (X > F.left && X < F.right && Y > F.top && Y < F.bottom) ut.flikar++; if (b.fiske.fas === 'sitter' && Math.hypot(X - bx, Y - by) < 80 * b.skala) ut.baten++; if (t && Math.abs(X - kx) < T.b / 2 && Math.abs(Y - ky) < kw * .11) ut.texten++;
              }
            }
            for (const a of hand.getAnimations()) a.play(); return ut;
          });
          assert.deepStrictEqual(m, { utanfor: 0, flikar: 0, baten: 0, texten: 0 }, `${steg} ${w}x${h}`);
        }
      }
      // rörelsen går runt i lugn och ro, fast den gula knappen pulserar
      const nr = () => s.evaluate(() => { const a = document.querySelector('.visahand img:not(.sk)').getAnimations(); window.__a = window.__a || a[0]; return [a.length, a[0] === window.__a]; }); await nr(); await s.waitForTimeout(1500); assert.deepStrictEqual(await nr(), [1, true], 'rörelsen börjar inte om');
    },
    // vattnet -> Kasta -> sluta fiska -> Kasta igen -> napp -> för sent -> nytt napp -> fisken upp: borta för alltid
    async stegen() {
      const s = await oppna(null); await vantaPa(s, 'vattnet'); assert(!await s.evaluate(() => 'hand' in SPEL.S));
      await s.click('#flikar [data-v=butik]'); await syns(s, false); await s.click('#flikar [data-v=bat]'); await vantaPa(s, 'vattnet');
      const p = await s.evaluate(() => { const r = document.querySelector('.visahand').getBoundingClientRect(); return [r.x, r.y]; }); await s.touchscreen.tap(...p); await s.waitForFunction(() => __bat.fiske.fas === 'ror'); await syns(s, false); await s.waitForFunction(() => __bat.fiske.fas === 'sitter', null, { timeout: 60000 }); await vantaPa(s, 'knappen');
      await s.click('#batKasta'); await syns(s, false); await s.waitForFunction(() => __bat.fiske.fas !== 'sitter'); await s.evaluate(() => __bat.slutaFiska()); await vantaPa(s, 'knappen'); assert(!await s.evaluate(() => 'hand' in SPEL.S));
      await s.waitForFunction(() => { __bat.kasta(); return __bat.fiske.fas !== 'sitter'; }); await nappa(s); await vantaPa(s, 'knappen'); assert.strictEqual(await s.evaluate(() => document.getElementById('batKasta').className.includes('napp')), true);
      await s.evaluate(() => { __bat.fiske.langd = 0; __bat.fiske.t = 1; }); await s.waitForFunction(() => __bat.fiske.fas === 'vantar'); await syns(s, false); await nappa(s); await vantaPa(s, 'knappen');
      await s.evaluate(() => { Haj.slump = () => ''; __bat.hugg(); }); await borta(s); assert.strictEqual(await s.evaluate(() => SPEL.S.hand), 1); assert.strictEqual(await s.evaluate(() => document.getElementById('batKasta').getAnimations().filter(a => !a.animationName && a.effect.getTiming().iterations === Infinity).length), 0, 'knappen trycks inte ner längre');
      await s.reload(); await redo(s); assert.strictEqual(await s.locator('.visahand').count(), 0);
    },
    // båten hamnade nästan på samma plats, eller så nära land att det inte går att kasta: handen visar vattnet igen, från där båten är nu
    async land() {
      const s = await oppna(null); await vantaPa(s, 'vattnet'); const las = () => s.evaluate(() => { const r = document.querySelector('.visahand').getBoundingClientRect(), v = __bat.tillVarld(r.x, r.y); return Math.hypot(v.x - __bat.bat.x, v.y - __bat.bat.y); });
      await flytta(s, -80); await s.waitForTimeout(1200); await vantaPa(s, 'vattnet'); const d = await las(); assert(d > 600, 'för nära båten: ' + d);
      await s.evaluate(() => { window.__kastSida = __bat.kastSida; __bat.kastSida = () => null; }); await flytta(s, -700); await s.waitForTimeout(1500); await vantaPa(s, 'vattnet');
      await s.evaluate(() => { __bat.kastSida = window.__kastSida; }); await vantaPa(s, 'knappen');
    },
    // den som redan har spelat ser aldrig handen
    async gamla() {
      for (const spar of [{ ...SPAR, idx: GADDA }, { ...SPAR, hand: 1 }]) { const g = await oppna(spar); assert.strictEqual(await g.locator('.visahand').count(), 0, 'inte i ett gammalt spel'); assert.strictEqual(await g.evaluate(() => SPEL.S.hand), spar.hand); await g.context().close(); }
    },
  };
  const vilka = process.argv.slice(2); await Promise.all(Object.keys(kor).filter(k => !vilka.length || vilka.includes(k)).map(k => kor[k]().catch(e => { throw Object.assign(e, { message: k + ': ' + e.message }); })));
  await wb.close(); server.close(); assert.deepStrictEqual(fel, []); console.log('Handen för nya spelare fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
