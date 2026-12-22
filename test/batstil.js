// Kontrollerar båtens utseende (prototyp/batstil.js, batvy.js och batsaker.js) i det riktiga spelet: vyn i butiken, att det sparas och låses upp,
// att 3D-vyn fungerar med det egna utseendet och när andra båtar är i närheten, och att en båt utan eget utseende är orörd.
// Kör: node test/batstil.js (behöver Playwright, tar ungefär en minut). Ingen riktig server används.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', webmanifest: 'application/json' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
const spel = (o = {}) => ({ pengar: 41250, hink: [], idx: {}, kombo: {}, ljud: false, uid: 1, utr: { ager: ['bambu', 'mask', 'traeka', 'plast'], spo: 'bambu', bete: 'mask', bat: 'plast' }, ...o });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna(save) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 760 }, serviceWorkers: 'block' })).newPage(); s.on('pageerror', e => fel.push(String(e.stack)));
    await s.routeWebSocket(/.*/, () => {});
    // klockan stegas för hand, så att testet inte beror på hur snabb datorn är
    await s.addInitScript(save => { localStorage.setItem('fiske-prototyp-v1', JSON.stringify(save)); let ko = [], id = 0, t = performance.now(); window.requestAnimationFrame = f => { ko.push([++id, f]); return id; }; window.cancelAnimationFrame = i => { ko = ko.filter(x => x[0] !== i); }; performance.now = () => t; window.__steg = ms => { t += ms; const k = ko; ko = []; for (const [, f] of k) f(t); }; }, save);
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.BATVY && window.Pokal3D && window.__bat && window.POV3D && window.Online && window.Samlingar);
    const steg = (n, ms = 33) => s.evaluate(([n, ms]) => { for (let i = 0; i < n; i++) window.__steg(ms); }, [n, ms]);
    const tills = async (fn, vad) => { for (let i = 0; i < 400; i++) { await steg(1); if (await s.evaluate(fn)) return; await s.waitForTimeout(40); } throw new Error('Väntade förgäves på: ' + vad); };
    return { s, steg, tills };
  }
  const andra = s => s.evaluate(() => { const b = __bat.bat, a = b.h - __bat.fiskPos.r, q = (d, v) => [Math.round(b.x + Math.cos(a) * d - Math.sin(a) * v), Math.round(b.y + Math.sin(a) * d + Math.cos(a) * v)]; Online.taEmot([1, [['a1', ...q(420, -150), a + 1.2, 0, 0, 'plast', 'Kalle', 12], ['b2', ...q(480, 130), a + 1.9, 0, 1, 'snabb', 'Bo', 40, 1, 'guld/lagor/pirat/gadda,,/slinga,mas/']], []]); });
  const fiska = async ({ s, steg }) => { await s.evaluate(() => __bat.kasta()); await steg(20, 50); await steg(30, 60); const l = await s.evaluate(() => POV3D.lage()); assert.strictEqual(l.lage, 'inne', '3D-vyn ska vara igång'); assert(l.trianglar > 5e4, 'och rita något'); };

  // ---------- en båt utan eget utseende, med andra båtar i närheten ----------
  {
    const t = await oppna(spel()), { s, tills } = t; assert.strictEqual(await s.evaluate(() => BATSTIL.kod), ''); await andra(s);
    await tills(() => POV3D.lage().varm === 3 && [...Online.andra.values()].every(o => !o.stil || o.utseende), '3D-vyn och de andra båtarna'); await fiska(t);
    assert.deepStrictEqual(await s.evaluate(() => [...Online.andra.values()].map(o => [o.stil, !!o.utseende])), [['', false], ['guld/lagor/pirat/gadda,,/slinga,mas/', true]]);
    assert.strictEqual(await s.evaluate(() => BATSTIL.min()), null); assert(!('batstil' in await s.evaluate(() => JSON.parse(localStorage.getItem('fiske-prototyp-v1')))), 'inget sparas om utseendet förrän man har ändrat det');
    await s.context().close();
  }
  // ---------- vyn i butiken ----------
  const t = await oppna(spel({ idx: { karp: { antal: 3, tyngst: 12.4, bast: 300, forst: 1, storlek: { stor: 1 }, look: { guldig: 1 }, orig: { vild: 1 }, bastF: null } } })), { s, steg, tills } = t;
  await s.click('#flikar [data-v=butik]'); await s.click('#butikFlikar [data-f=bat]'); await s.click('[data-utseende]'); await tills(() => BATVY.redo, 'vyn'); await steg(30);
  assert(!await s.evaluate(() => Uppdatering.lugnt && Uppdatering.lugnt()), 'spelet laddar inte om medan vyn är öppen');
  await s.click('.bd-rutor [data-id=rod]'); await s.click('.bd-rutor [data-id=guld]');      // guld är upplåst, eftersom en guldig fisk är fångad
  await s.click('.bd-flikar [data-f=flagga]'); await steg(10); await s.click('.bd-rutor [data-id=sverige]'); await s.click('.bd-rutor [data-id=pirat]'); await steg(10);      // pirat är låst: inget händer med båten
  await s.click('.bd-flikar [data-f=trofe]'); await steg(10); await s.click('.bd-rutor [data-id=rekord]'); await steg(40); await s.click('.bd-klar');
  await tills(() => BATSTIL.min() && BATSTIL.min().kod === BATSTIL.kod, 'bilden av båten');
  const sparat = await s.evaluate(() => JSON.parse(localStorage.getItem('fiske-prototyp-v1')));
  assert.deepStrictEqual(sparat.batstil, { farg: 'guld', monster: 'inget', flagga: 'sverige', trofeer: ['rekord', null, null], prylar: [] }); assert('farg-guld' in sparat.batUpp && !('flagga-pirat' in sparat.batUpp)); assert.strictEqual(sparat.pengar, 41250, 'det kostar inget');
  assert(await s.evaluate(() => document.querySelector('.sak-bat[src^=blob]')), 'butiken visar den egna båten');
  // hajen och gåvor från dashboarden låser upp
  await s.evaluate(() => BATSTIL.mott('haj')); assert.strictEqual(await s.evaluate(() => SPEL.S.batUpp['flagga-pirat']), 0, 'ny, inte sedd än');
  await s.evaluate(() => BATSTIL.lasUpp('*')); assert(await s.evaluate(() => Object.entries(BATSTIL.LISTOR).every(([typ, l]) => l.every(x => BATSTIL.krav(typ, x).klar))));
  // ---------- 3D-vyn med det egna utseendet, dag och natt ----------
  await s.click('#flikar [data-v=bat]'); await andra(s); await s.evaluate(() => { DYGN.prova = 0; }); await tills(() => POV3D.lage().varm === 3 && [...Online.andra.values()].every(o => !o.stil || o.utseende), '3D-vyn'); await fiska(t);
  await s.evaluate(() => { DYGN.prova = 12; }); await steg(3);
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Båtens utseende fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
