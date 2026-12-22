// Kontrollerar kustområdena (prototyp/kuster.js) i webbläsaren: att fångsten aldrig blir sämre av dem, att alla sorter går att rita, att
// Kasta-knappen byter utseende, och att de fungerar ihop med guld och diamant. Var och när de kommer testas i server/kusttest.mjs.
// Kör: node test/kuster.js (behöver Playwright, cirka 20 s).
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

// hur fina egenskaperna är (m), ur tabellerna i app.js
const app = fs.readFileSync(path.join(rot, 'app.js'), 'utf8'), M = {};
for (const namn of ['STORLEK', 'UTSEENDE', 'URSPRUNG']) for (const x of require('vm').runInNewContext(new RegExp(`const ${namn} = (\\[[\\s\\S]*?\\n\\]);`).exec(app)[1], { NASTAN_ALDRIG: 1 })) M[x.id] = x.m;

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND, MAP *.workers.dev ~NOTFOUND', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const s = await (await wb.newContext({ viewport: { width: 390, height: 700 }, serviceWorkers: 'block' })).newPage();
  s.on('pageerror', e => fel.push(e.stack)); s.on('console', m => { if (m.type() === 'error' && !/ERR_NAME|Failed to load/.test(m.text())) fel.push(m.text()); });
  await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; });
  await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.__bat && window.__bat.redo && window.UPPLASNING, null, { timeout: 60000 });
  await s.evaluate(() => {
    Kuster.fast = true; Kuster.nu.length = 0; for (const o of UPPLASNING.lista) (Fiske.S.omraden ||= {})[o.id] = 1;
    // lägger ett område på en strand med båten i det
    window.lagg = (sort, o = 'storsjon', str = 3, id = '5-' + sort) => { const b = __bat; Kuster.nu.length = 0; const q = Kuster.laggTill({ id, sort, o, str, antal: 4, fran: 0, till: 9e15 }); q.syn = 1; const [x, y] = Kuster.punkt(q.S, q.S.mitt, 280); b.bat.x = b.kam.x = x; b.bat.y = b.kam.y = y; b.bat.v = 0; return q; };
  });

  { // fångsten: området ger sin egenskap ibland, och fisken blir aldrig sämre än den som lottades
    const r = await s.evaluate(m => {
      const S = Fiske.S, idx = S.idx, ut = {}, N = 1500, mer = LIVE.mer; S.idx = {}; delete S.nasta; LIVE.mer = () => 1;      // utan liveevent, för de ändrar chanserna
      const kasta = kust => Fiske.rollCatch('storsjon', 'start', 'mask', { niva: 'x', tur: 1, storlek: 1, napp: 1, kust });
      const falt = { storlek: 'storlek', look: 'look', orig: 'orig' };
      for (const [id, x] of Object.entries(Kuster.SORTER)) {
        const f = falt[x.grupp], lagst = Math.min(...x.ger.map(g => m[g])), rakna = kust => { let n = 0, samre = 0; for (let i = 0; i < N; i++) { const v = kasta(kust)[f]; if (x.ger.includes(v)) n++; if (m[v] < lagst) samre++; } return [n / N, samre / N]; }, [vanligt, samre] = rakna(null);
        ut[id] = { vantat: vanligt + x.andel * samre, vanligt, har: rakna({ grupp: x.grupp, ger: x.ger, andel: x.andel })[0] };      // de som är sämre blir områdets, med chansen andel
      }
      // med andel 1 har varje fisk egenskapen eller en finare
      const samst = {}; for (const [id, x] of Object.entries(Kuster.SORTER)) { let l = Infinity; for (let i = 0; i < 400; i++) l = Math.min(l, m[kasta({ grupp: x.grupp, ger: x.ger, andel: 1 })[falt[x.grupp]]]); samst[id] = [l, Math.min(...x.ger.map(g => m[g]))]; }
      // en kunglig per art: har man den får man det som lottades
      const arter = {}; for (const a of ARTER) arter[a.id] = { antal: 1, tyngst: 1, bast: 1, forst: 1, storlek: {}, look: {}, orig: { kunglig: 1 } }; S.idx = arter;
      let kungliga = 0; for (let i = 0; i < 1000; i++) if (kasta({ grupp: 'orig', ger: ['kunglig'], andel: 1 }).orig === 'kunglig') kungliga++;
      S.idx = idx; LIVE.mer = mer; return { ut, samst, kungliga };
    }, M);
    for (const [id, x] of Object.entries(r.ut)) assert(x.har > x.vanligt && Math.abs(x.har - x.vantat) < .07, `${id} ${JSON.stringify(x)}`);
    for (const [id, [lagst, egen]] of Object.entries(r.samst)) assert(lagst >= egen, `${id}: ${lagst} är sämre än ${egen}`);
    assert.strictEqual(r.kungliga, 0);
  }
  { // utseendet: alla sorter går att bygga och syns på vattnet, och Kasta-knappen får sortens färger med läsbar text
    const sorter = await s.evaluate(() => [Object.keys(Kuster.SORTER), KustFarg.SORTER]); assert.deepStrictEqual([...sorter[0]].sort(), [...sorter[1]].sort());
    const looks = new Set();
    for (const sort of sorter[0]) {
      await s.evaluate(x => { lagg(x); }, sort); await s.waitForFunction(x => document.getElementById('batKasta').classList.contains('plats-' + x), sort, { timeout: 15000 });
      const d = await s.evaluate(async () => {      // samma bild med och utan området
        const g = document.getElementById('batGL'), k = document.createElement('canvas'), X = k.getContext('2d', { willReadFrequently: true }), b = __bat; k.width = k.height = 60; const [, y0] = [0, b.CY * g.height / b.H];
        const las = () => { X.drawImage(g, g.width / 2 - 30, y0 - 30, 60, 60, 0, 0, 60, 60); return X.getImageData(0, 0, 60, 60).data; }, q = Kuster.nu[0]; let n = 0;
        for (let forsok = 0; forsok < 60 && n < 300; forsok++) { await new Promise(r => setTimeout(r, 50)); const t = 5e6 + forsok * 2; q.syn = 1; b.ritaNu(t); const med = las(); q.syn = 0; b.ritaNu(t + 1); const utan = las(); q.syn = 1; n = 0; for (let i = 0; i < med.length; i += 4) if (Math.abs(med[i] - utan[i]) + Math.abs(med[i + 1] - utan[i + 1]) + Math.abs(med[i + 2] - utan[i + 2]) > 40) n++; }
        const c = getComputedStyle(document.getElementById('batKasta')); return { n, look: c.backgroundImage + c.backgroundColor, text: document.querySelector('#batKasta span').textContent };
      });
      assert(d.n >= 300, `${sort} syns på vattnet (${d.n})`); assert.strictEqual(d.text, 'Kasta'); looks.add(d.look);
    }
    assert.strictEqual(looks.size, sorter[0].length, 'varje sort har en egen knapp');
  }
  { // telefonen kastar ut grafikminnet: området kommer tillbaka
    await s.evaluate(async () => { lagg('frusen'); const g = document.getElementById('batGL').getContext('webgl').getExtension('WEBGL_lose_context'); g.loseContext(); await new Promise(r => setTimeout(r, 400)); g.restoreContext(); await new Promise(r => setTimeout(r, 800)); });
    const gl = await s.evaluate(async () => { const g = document.getElementById('batGL').getContext('webgl'), q = Kuster.nu[0]; q.syn = 1; for (let i = 0; i < 40 && !(q.S.nat && q.S.nat.gl === g); i++) await new Promise(r => setTimeout(r, 100)); return [g.isContextLost(), g.getError(), !!q.S.nat]; }); assert.deepStrictEqual(gl, [false, 0, true]);
  }
  { // ihop med guld: båda gäller, och knappen visar guld
    const r = await s.evaluate(() => { lagg('vild'); const b = __bat.bat; Platser.ringar.push({ id: 'test', typ: 'guld', x: b.x, y: b.y, kvar: 3, liv: 1e9, t: 2, borta: 0 }); const p = Platser.vid(b.x, b.y); Platser.fangat(p); Kuster.fangat(p); const ut = [p.niva, p.tur > 1, p.kust.sort, Platser.ringar.find(q => q.id === 'test').kvar, Kuster.nu[0].kvar]; Platser.ringar.length = 0; const v = Platser.vid(b.x, b.y); return [...ut, v.niva, v.tur, v.napp, v.storlek]; });
    assert.deepStrictEqual(r, ['guld', true, 'vild', 2, 3, 'vild', 1, 1, 1]);
  }
  { // ett område i en låst sjö finns inte, och det sparade spelet rörs aldrig
    const r = await s.evaluate(() => { delete Fiske.S.omraden.havet; Kuster.nu.length = 0; const last = Kuster.laggTill({ id: '7-1', sort: 'vild', o: 'havet', str: 0, antal: 3, fran: 0, till: 9e15 }); return [last, Object.keys(JSON.parse(localStorage['fiske-prototyp-v1'] || '{}')).filter(k => /kust/i.test(k)), Object.keys(JSON.parse(localStorage['fiske-kuster'])).length]; });
    assert.deepStrictEqual(r, [null, [], 1]);
  }
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Kustområdena fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
