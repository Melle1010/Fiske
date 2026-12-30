// Webbsidan där man tar bort sitt konto (prototyp/ta-bort-konto.html), mot kontona på servern (server/src/konton.js, som körs här i node). Google Play kräver att den fungerar.
// Kör: node test/ta-bort-konto.js [mapp för skärmbilder]. Behöver Playwright.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http'), crypto = require('crypto');
const rot = path.join(__dirname, '..', 'prototyp'), ut = process.argv[2], MIME = { html: 'text/html', css: 'text/css', png: 'image/png', woff2: 'font/woff2' };
(async () => {
  const { starta } = await import('../server/verktyg/kontoserver.mjs'), K = await starta();
  const server = http.createServer((q, s) => { const u = q.url.split('?')[0]; if (u === '/konto') return K.svara(q, s); try { const d = fs.readFileSync(path.join(rot, u)); s.writeHead(200, { 'content-type': MIME[u.split('.').pop()] || 'text/plain' }); s.end(d); } catch (e) { s.writeHead(404); s.end(); } });
  await new Promise(r => server.listen(0, r)); const bas = `http://localhost:${server.address().port}/`;
  const nytt = async (namn, losen) => { const salt = 'ab'.repeat(16), varv = 100000, nyckel = crypto.pbkdf2Sync(losen.normalize('NFC'), salt, varv, 32, 'sha256').toString('hex'); const r = await K.konton.svara({ gor: 'ny', namn, salt, varv, nyckel, losenord: losen, enhet: 'prov', ver: 'v0123456789abcdef', meta: { id: 'x', namn }, data: 'j{}' }); assert(r.token, JSON.stringify(r)); };
  await nytt('Farmor', 'abbörre'); await nytt('Morfar', 'gädda');
  const namnen = () => K.konton.oversikt().konton.map(k => k.namn).sort(), wb = await chromium.launch({ args: ['--no-proxy-server'] }), fel = [];
  for (const [sprak, namn, losen] of [['sv', 'farmor', 'abbörre'], ['en', 'Morfar', 'gädda']]) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: sprak === 'en' ? 'en-US' : 'sv-SE' })).newPage(); s.on('pageerror', e => fel.push(e.message));
    await s.goto(bas + 'ta-bort-konto.html'); assert.strictEqual(await s.evaluate(() => document.documentElement.lang), sprak); assert(new RegExp(sprak === 'en' ? 'Delete your Fiske account' : 'Ta bort ditt konto i Fiske').test(await s.innerText('h1'))); assert(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'får plats på bredden');
    if (ut) await s.screenshot({ path: path.join(ut, `ta-bort-${sprak}.png`), fullPage: true });
    const fore = namnen(), svar = async re => { await s.waitForFunction(r => new RegExp(r).test(document.getElementById('svar').textContent), re.source, { timeout: 20000 }); };
    await s.fill('[name=namn]', namn); await s.fill('[name=losen]', losen); await s.click('button'); await new Promise(r => setTimeout(r, 500)); assert.deepStrictEqual(namnen(), fore, 'inget händer utan krysset');
    await s.check('[name=ja]'); await s.fill('[name=losen]', 'fel'); await s.click('button'); await svar(/Fel lösenord|Wrong password/); assert.deepStrictEqual(namnen(), fore, 'fel lösenord');
    await s.fill('[name=namn]', 'Finns Inte'); await s.click('button'); await svar(/inget konto|no account/);
    await s.fill('[name=namn]', namn); await s.fill('[name=losen]', losen); await s.click('button'); await svar(/är borttaget|has been deleted/); assert.strictEqual(namnen().length, fore.length - 1); assert(!(await s.isVisible('button')));
    if (ut) await s.screenshot({ path: path.join(ut, `ta-bort-${sprak}-klar.png`) });
  }
  assert.deepStrictEqual(namnen(), []); for (const t of ['spel', 'enheter', 'kopior', 'historik', 'losenord']) assert.strictEqual(K.konton.alla(`SELECT COUNT(*) AS n FROM ${t}`)[0].n, 0, t); assert.deepStrictEqual(fel, []);
  await wb.close(); server.close(); console.log('Det går att ta bort kontot på webben.'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
