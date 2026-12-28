// Kontrollerar kustområdena (prototyp/kuster.js) i webbläsaren: att fångsten aldrig blir sämre av dem, att alla sorter går att rita, att
// Kasta-knappen byter utseende, och att de fungerar ihop med guld och diamant. Var och när de kommer testas i server/kusttest.mjs.
// Kör: node test/kuster.js (behöver Playwright, cirka 20 s).
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

// hur fina egenskaperna är (m), ur tabellerna i app.js
const app = fs.readFileSync(path.join(rot, 'app.js'), 'utf8'), M = {};
for (const namn of ['STORLEK', 'UTSEENDE', 'URSPRUNG']) for (const x of require('vm').runInNewContext(new RegExp(`const ${namn} = (\\[[\\s\\S]*?\\n\\]);`).exec(app)[1], { NASTAN_ALDRIG: 1 })) M[x.id] = x.m;

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND, MAP *.workers.dev ~NOTFOUND', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const s = await (await wb.newContext({ viewport: { width: 390, height: 700 }, serviceWorkers: 'block' })).newPage(); await require('./utan-slump.js')(s);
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
      const S = Fiske.S, idx = S.idx, ut = {}, N = 1500, mer = LIVE.mer; S.idx = {}; delete S.nasta; LIVE.mer = () => 1; const balans = S.balans; delete S.balans;      // utan liveevent, för de ändrar chanserna, och med chanserna som i tabellen (sallsynt.js)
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
      S.idx = idx; S.balans = balans; LIVE.mer = mer; return { ut, samst, kungliga };
    }, M);
    for (const [id, x] of Object.entries(r.ut)) assert(x.har > x.vanligt && Math.abs(x.har - x.vantat) < .07, `${id} ${JSON.stringify(x)}`);
    for (const [id, [lagst, egen]] of Object.entries(r.samst)) assert(lagst >= egen, `${id}: ${lagst} är sämre än ${egen}`);
    assert.strictEqual(r.kungliga, 0);
  }
  { // utseendet: alla sorter går att bygga och syns på vattnet, och Kasta-knappen får sortens färger med läsbar text
    const sorter = await s.evaluate(() => [Object.keys(Kuster.SORTER), KustFarg.SORTER, Object.keys(Kuster.SKATTER)]); assert.deepStrictEqual([...sorter[0], ...sorter[2]].sort(), [...sorter[1]].sort());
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
  { // guld och diamant ligger längs stranden och syns, få fångster kvar är mindre och blekare, och knappen byter utseende
    for (const typ of ['guld', 'diamant']) {
      const d = await s.evaluate(async typ => {
        Kuster.nu.length = Platser.ringar.length = 0; const b = __bat, till = n => { Platser.ringar.length = 0; const q = Platser.prova(typ, n); q.syn = 1; [b.bat.x, b.bat.y] = [b.kam.x, b.kam.y] = Kuster.punkt(q.S, q.c, 280); Platser.uppdatera(1e-3, b); return q; };
        const g = document.getElementById('batGL'), k = document.createElement('canvas'), X = k.getContext('2d', { willReadFrequently: true }), las = () => { X.drawImage(g, 0, 0, 98, 175); return X.getImageData(0, 0, 98, 175).data; }; k.width = 98; k.height = 175;
        const yta = async n => { let r = [0, 0]; for (let forsok = 0; forsok < 60 && r[0] < 50; forsok++) { await new Promise(r => setTimeout(r, 50)); const q = till(n), t = 6e6; b.ritaNu(t); const med = las(); q.syn = 0; b.ritaNu(t + 1); const utan = las(); q.syn = 1; r = [0, 0]; for (let i = 0; i < med.length; i += 4) { const d = Math.abs(med[i] - utan[i]) + Math.abs(med[i + 1] - utan[i + 1]) + Math.abs(med[i + 2] - utan[i + 2]); if (d > 40) { r[0]++; r[1] += d; } } } return [r[0], r[1] / r[0]]; };
        const ett = await yta(1), sju = await yta(7), p = Platser.vid(b.bat.x, b.bat.y); return { ett, sju, niva: p.niva, tur: p.tur > 3 };
      }, typ);
      assert(d.ett[0] > 90 && d.sju[0] > d.ett[0] * 1.4 && d.sju[1] > d.ett[1] * 1.03, `${typ}: ${JSON.stringify(d)}`); assert.deepStrictEqual([d.niva, d.tur], [typ, true]); await s.waitForFunction(x => document.getElementById('batKasta').classList.contains('plats-' + x), typ, { timeout: 15000 });
    }
  }
  { // guld och kustområden hamnar inte på varandra. Växer en guldplats fram där båten redan ligger i ett område gäller båda, och knappen visar guld
    const r = await s.evaluate(() => {
      const b = __bat, K = Kuster; K.nu.length = Platser.ringar.length = 0; const q = Platser.prova('guld', 3), str = KUSTDATA[q.o].findIndex((_, i) => K.krockar(q.S, K.stracka(q.o, i))); q.syn = 1;
      K.fast = false; for (const o in KUSTDATA) KUSTDATA[o].forEach((_, i) => K.laggTill({ id: '9-' + o + i, sort: 'vild', o, str: i, antal: 3, fran: 0, till: 9e15 })); b.bat.x = b.bat.y = 0; const innan = K.nu.length; Date.now = (d => () => d() + 5000)(Date.now); K.uppdatera(.1, b); for (let i = 0; i < 30; i++) K.uppdatera(.1, b); const krock = K.nu.filter(k => K.krockar(k.S, q.S)).length; K.fast = true; K.nu.length = 0;
      const k = K.laggTill({ id: '5-vild', sort: 'vild', o: q.o, str, antal: 4, fran: 0, till: 9e15 }); k.syn = 1; for (let s = 0; s < q.S.L; s += 20) { const [x, y] = K.punkt(q.S, s, 250); if (K.innanfor(q, x, y) > 40 && K.innanfor(k, x, y) > 40) { b.bat.x = x; b.bat.y = y; } }
      const p = Platser.vid(b.bat.x, b.bat.y); Platser.fangat(p); K.fangat(p); const ut = [innan > 40, krock, p.niva, p.tur > 1, p.kust && p.kust.sort, q.kvar, k.kvar]; Platser.ringar.length = 0; const v = Platser.vid(b.bat.x, b.bat.y); return [...ut, v.niva, v.tur, v.napp, v.storlek];
    });
    assert.deepStrictEqual(r, [true, 0, 'guld', true, 'vild', 2, 3, 'vild', 1, 1, 1]);
  }
  { // ett område i en låst sjö finns inte, och det sparade spelet rörs aldrig
    const r = await s.evaluate(() => { delete Fiske.S.omraden.havet; Kuster.nu.length = 0; const last = Kuster.laggTill({ id: '7-1', sort: 'vild', o: 'havet', str: 0, antal: 3, fran: 0, till: 9e15 }); return [last, Object.keys(JSON.parse(localStorage['fiske-prototyp-v1'] || '{}')).filter(k => /kust/i.test(k)), Object.keys(JSON.parse(localStorage['fiske-kuster'])).length]; });
    assert.deepStrictEqual(r, [null, [], 1]);
  }
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Kustområdena fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
