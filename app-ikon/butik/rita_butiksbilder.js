// Tar butiksbilderna till Google Play ur det riktiga spelet, med ett påhittat sparat spel och utan server.
//   node app-ikon/butik/rita_butiksbilder.js [sv|en] [telefon|surfplatta] [bild ...]      (Playwright, cirka 7 min för alla åtta telefonbilderna)
// Telefon: 1242 x 2208 (9:16), surfplatta: 1920 x 1080 (16:9). Google vill ha minst fyra bilder med minst 1080 punkter på varje sida.
// Texterna till butiken: butikstext-sv.txt och butikstext-en.txt här bredvid.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', png: 'image/png' };
const [sprak = 'sv', enhet = 'telefon', ...bara] = process.argv.slice(2), YTA = enhet === 'telefon' ? { w: 414, h: 736, dpr: 3 } : { w: 1280, h: 720, dpr: 1.5 };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; if (fil === 'live.json') d = '{"event":[]}'; else try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

// ---------- det sparade spelet på bilderna: en bit in i Norden ----------
let uid = 1; const fisk = (sp, kg, pris, storlek = 'normal', look = 'vanlig') => ({ uid: uid++, sp, storlek, look, orig: 'vanlig', kg, pris });
global.window = {}; require(rot + '/data.js'); const ARTER = window.ARTER.map(a => a.id);
const har = i => ({ antal: 1 + (i * 7) % 9, tyngst: 1.4, bast: 900, forst: Date.now() - 864e5 * (i % 20 + 1), storlek: {}, look: {}, orig: {} });
const SPAR = { pengar: 48250, kombo: {}, idx: Object.fromEntries(ARTER.slice(0, 62).map((a, i) => [a, har(i)])), totKg: 812,
  hink: [fisk('gadda', 11.4, 6200, 'gigantisk', 'guldig'), fisk('abborre', 1.6, 940, 'stor', 'glittrig'), fisk('lax', 8.9, 2350, 'stor', 'silvrig'), fisk('gos', 4.1, 720), fisk('oring', 3.2, 610), fisk('karp', 9.6, 1280, 'stor')],
  akv: [fisk('gadda', 7.2, 2100), fisk('abborre', 1.4, 1500, 'stor', 'guldig'), fisk('karp', 11.2, 2600, 'gigantisk'), fisk('roding', 3.1, 1900), fisk('lax', 9.4, 2400), fisk('regnbage', 3.8, 1700), fisk('mort', .5, 300), fisk('sutare', 2.6, 800)], akvKassa: 1240,
  omraden: { skogstjarnen: 1, storsjon: 1, myrtjarnen: 1, langsjon: 1, fjallsjon: 1 }, utr: { ager: ['bambu', 'glasfiber', 'kastspo', 'haspel', 'kolfiber', 'mask', 'majs', 'larver', 'spinnare', 'fluga', 'nattkrypare', 'traeka', 'plast', 'alu'], spo: 'kolfiber', bete: 'nattkrypare', bat: 'alu' }, uid: 100 };

async function starta(varld = '', klockan = 13) {
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const s = await (await wb.newContext({ viewport: { width: YTA.w, height: YTA.h }, deviceScaleFactor: YTA.dpr, hasTouch: true, isMobile: true, serviceWorkers: 'block', locale: sprak === 'sv' ? 'sv-SE' : 'en-GB' })).newPage(); await require('../../test/utan-slump.js')(s, sprak); s.on('pageerror', e => console.log('FEL', e.message));
  await s.addInitScript(spar => {
    Element.prototype.requestFullscreen = async () => {}; localStorage['fiske-film'] = '1'; localStorage['fiske-film-steg'] = '0 ' + Date.now();      // filmgrafik med full skärpa även utan grafikkort (film.js)
    if (!localStorage['fiske-prototyp-v1']) localStorage['fiske-prototyp-v1'] = JSON.stringify({ ...spar, akvTid: Date.now() });
  }, SPAR);
  await s.goto(`http://localhost:${server.address().port}/${varld ? '?varld=' + varld : ''}`); await s.waitForFunction(() => window.__bat && window.__bat.klar && window.LIVE && window.DYGN && window.Boss, null, { timeout: 120000 });
  await s.evaluate(k => { Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); DYGN.prova = k; VADER.prova = { regn: 0 }; }, klockan);
  return { s, stang: () => wb.close(), tills: f => s.waitForFunction(f, null, { timeout: 240000, polling: 400 }), till: (x, y) => s.evaluate(([x, y]) => { const B = __bat; B.bat.x = B.kam.x = x; B.bat.y = B.kam.y = y; B.bat.v = 0; }, [x, y]) };
}
const ta = async (X, namn) => { const mapp = path.join(__dirname, `${enhet}-${sprak}`); fs.mkdirSync(mapp, { recursive: true }); await X.s.screenshot({ path: path.join(mapp, namn + '.jpg'), type: 'jpeg', quality: 92, timeout: 180000 }); await X.stang(); };
const flik = (f, fore) => async namn => { const X = await starta(); await X.s.click(`#flikar [data-v=${f}]`); await X.s.waitForTimeout(f === 'akvarium' ? 9000 : 2500); if (fore) { await X.s.evaluate(fore); await X.s.waitForTimeout(2500); } await ta(X, namn); };
const karta = (x, y) => async namn => { const X = await starta(); await X.till(x, y); await X.s.waitForTimeout(3500); await ta(X, namn); };
// 3D-vyn: flötet ligger i vattnet, eller med nasta: kortet efter att den fisken har kommit upp
const fiska = ({ varld, klockan, plats, nasta } = {}) => async namn => {
  const X = await starta(varld, klockan), { s, tills } = X; if (plats) await X.till(...plats); await tills(() => { const l = POV3D.lage(); return l.varm === 3 && l.film && l.skarpa; });
  await s.evaluate(n => { if (n) SPEL.S.nasta = [n]; Fiske.vantetid = () => 4; __bat.kasta(); }, nasta || null); await tills(() => __bat.fiske.fas === 'vantar' && POV3D.lage().lage === 'inne' && __bat.fiske.t > 1.2);
  if (nasta) { await tills(() => __bat.fiske.fas === 'napp'); await s.evaluate(() => __bat.hugg()); await tills(() => document.querySelector('.fangst .knappar') && !document.querySelector('.vk-gomd')); await s.waitForTimeout(2500); }
  await ta(X, namn);
};
const batar = flik('butik', () => [...document.querySelectorAll('#vy-butik button')].find(b => /Båtar|Boats/.test(b.textContent)).click());
const BILDER = enhet === 'telefon'
  ? { '1-fiska': fiska(), '2-fangst': fiska({ nasta: { sp: 'lax', storlek: 'stor', look: 'regnbage', orig: 'vild' } }), '3-karta': karta(14450, 12000), '4-akvarium': flik('akvarium'), '5-korallhavet': fiska({ varld: 'korallhavet' }), '6-index': flik('index'), '7-butik': batar, '8-urtiden': fiska({ varld: 'urtiden' }) }
  : { '1-kvall': fiska({ klockan: 19.6, plats: [14500, 12600] }), '2-karta': karta(14450, 12000), '3-akvarium': flik('akvarium'), '4-butik': batar };
(async () => { await new Promise(r => server.listen(0, r)); for (const [n, f] of Object.entries(BILDER)) if (!bara.length || bara.includes(n)) { await f(n); console.log(n); } process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
