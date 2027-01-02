// Webbplatsen är stängd på Android-telefoner (prototyp/bara-appen.js och telefon.html). Provas på spelets riktiga adress, men filerna och kontona kommer härifrån
// (server/src/konton.js körs i node), och inget släpps ut på nätet. Det viktigaste: inget sparat spel får försvinna, och appen får aldrig stängas.
// Kör: node test/bara-appen.js (alla, ungefär en minut) eller node test/bara-appen.js vilka utankonto (bara några). SKARM=mapp sparar skärmbilder. Behöver Playwright.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path');
const rot = path.join(__dirname, '..', 'prototyp'), BAS = 'https://melle1010.github.io/Fiske/', SKARM = process.env.SKARM;
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', webmanifest: 'application/json' };
const KROM = 'AppleWebKit/537.36 (KHTML, like Gecko)', PIXEL = `Mozilla/5.0 (Linux; Android 10; K) ${KROM} Chrome/143.0.0.0 Mobile Safari/537.36`, WEBVY = `Mozilla/5.0 (Linux; Android 16; Pixel 9 Build/BP1A; wv) ${KROM} Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36`;
let wb; const fel = [];

async function miljo(starta) {
  const K = await starta(), oppna = [];
  return { K, async enhet({ ua = PIXEL, matt = [360, 740], pek = true, app = false, minne = {}, forst = null, sprak = 'sv-SE' } = {}) {
    const c = await wb.newContext({ viewport: { width: matt[0], height: matt[1] }, screen: { width: matt[0], height: matt[1] }, deviceScaleFactor: SKARM ? 2 : 1, hasTouch: pek, isMobile: pek, userAgent: ua, serviceWorkers: 'block', locale: sprak, timezoneId: sprak === 'sv-SE' ? 'Europe/Stockholm' : 'Europe/London' }); oppna.push(c);
    await c.routeWebSocket(/.*/, () => {});
    await c.route('**/*', async r => {
      const u = new URL(r.request().url()); if (u.pathname === '/konto') { if (K.nere) return r.abort(); const s = await K.konton.svara(JSON.parse(r.request().postData()), '127.0.0.1'); return r.fulfill({ json: s, headers: { 'access-control-allow-origin': '*' } }); }
      if (!u.href.startsWith(BAS)) return r.abort(); const f = decodeURIComponent(u.pathname.slice('/Fiske/'.length)) || 'index.html';
      if (f === 'live.json') return r.fulfill({ json: { event: [] } });
      try { let d = fs.readFileSync(path.join(rot, f)); if (f === 'konto.js') d = String(d).replace('VARV = 600000', 'VARV = 100000'); if (f === 'bara-appen.js') d = String(d).replace('SPARA = 20', 'SPARA = 5'); return await r.fulfill({ body: d, contentType: MIME[f.split('.').pop()] }); } catch (e) { return r.fulfill({ status: 404, body: '' }).catch(() => {}); }
    });
    const s = await c.newPage(); if (sprak === 'sv-SE') await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(([app, minne]) => {
      if (app) window.FiskeApp = { klar() {}, vaken() {} }; if (!localStorage.getItem('prov')) { localStorage.setItem('prov', '1'); for (const k in minne) localStorage.setItem(k, minne[k]); }
      window.__starter = +(sessionStorage.getItem('starter') || 0) + 1; sessionStorage.setItem('starter', window.__starter); window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 100);
    }, [app, minne]);
    if (forst) await s.addInitScript(forst); return s;
  }, async stang() { for (const c of oppna) await c.close(); } };
}
const SPEL = (mer = {}) => ({ 'fiske-prototyp-v1': JSON.stringify({ pengar: 1234, uid: 3, idx: { gadda: { antal: 4, tyngst: 5, bast: 90 }, mort: { antal: 1, tyngst: .2, bast: 9 } }, hink: [{ sp: 'gadda', kg: 3, pris: 80, uid: 1 }, { sp: 'mort', kg: .1, pris: 5, uid: 2 }], profil: { id: 'provett0000000000001', namn: 'Farmor', tid: 7200, start: 1766000000000 }, ...mer }) });
const sidan = (s, text) => s.waitForFunction(t => /telefon\.html/.test(location.pathname) && document.getElementById('kort') && document.getElementById('kort').textContent.includes(t), text, { timeout: 60000 });
const spelet = s => s.waitForFunction(() => window.SPEL && window.PROFIL && window.PROFIL.namn && window.__bat && window.__bat.redo, null, { timeout: 60000 });
const sparat = s => s.evaluate(() => { const x = JSON.parse(localStorage.getItem('fiske-prototyp-v1')); return { pengar: x.pengar, fiskar: Object.values(x.idx).reduce((n, e) => n + e.antal, 0), hink: x.hink.length, id: x.profil.id, tid: x.profil.tid }; });
const uppe = (M, namn = 'Farmor') => { const k = M.K.konton.oversikt().konton.find(k => k.namn === namn); return k && k.meta; };
const bild = async (s, namn) => { if (SKARM) { await s.waitForTimeout(400); await s.screenshot({ path: path.join(SKARM, namn + '.png') }); } };
const fyll = async (s, losen, namn) => { if (namn) await s.fill('[name=namn]', namn); await s.fill('[name=losen]', losen); await s.evaluate(() => document.querySelector('.konto .gron').click()); };
const spelaHar = (s, kr, tid) => s.evaluate(([kr, tid]) => { const k = 'fiske-prototyp-v1', x = JSON.parse(localStorage.getItem(k)); x.pengar += kr; x.profil.tid += tid; localStorage.setItem(k, JSON.stringify(x)); }, [kr, tid]);      // spelat i webbläsaren utan att det kom upp på servern
async function medKonto(M, s, losen = 'abborre') { await s.goto(BAS); await sidan(s, 'Spara ditt spel först'); await s.click('text=Spara mitt spel'); await s.waitForSelector('.konto', { timeout: 60000 }); await fyll(s, losen); await sidan(s, 'Ditt spel är sparat'); }

const PROV = {
  // vilka som får spelet och vilka som får sidan
  async vilka(M) {
    const ALLA = [
      ['Chrome på en Android-telefon', {}, true], ['Samsungs webbläsare', { ua: `Mozilla/5.0 (Linux; Android 15; SAMSUNG SM-S921B) ${KROM} SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36` }, true], ['Firefox på Android', { ua: 'Mozilla/5.0 (Android 15; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0' }, true],
      ['en länk öppnad inne i en annan app', { ua: WEBVY }, true], ['telefon som ber om datorversionen', { ua: `Mozilla/5.0 (X11; Linux x86_64) ${KROM} Chrome/143.0.0.0 Safari/537.36` }, true],
      ['Fiske-appen', { ua: WEBVY + ' FiskeApp/1.1', app: true }, false], ['Fiske-appen, om bara namnet syns', { ua: WEBVY + ' FiskeApp/1.0' }, false], ['Android-platta', { ua: `Mozilla/5.0 (Linux; Android 10; K) ${KROM} Chrome/143.0.0.0 Safari/537.36`, matt: [800, 1280] }, false],
      ['iPhone', { ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1' }, false], ['iPad', { ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15', matt: [820, 1180] }, false],
      ['Windows', { ua: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${KROM} Chrome/143.0.0.0 Safari/537.36`, matt: [1280, 720], pek: false }, false], ['Linux-dator med pekskärm', { ua: `Mozilla/5.0 (X11; Linux x86_64) ${KROM} Chrome/143.0.0.0 Safari/537.36`, matt: [1280, 800] }, false],
    ];
    for (const [namn, o, stangt] of ALLA) for (const fran of ['', 'telefon.html']) {      // den som inte är stängd men öppnar sidan kommer till spelet
      const s = await M.enhet(o); await s.goto(BAS + fran, { waitUntil: 'commit' }); await s.waitForFunction(() => window.BARA_APPEN && document.readyState !== 'loading', null, { timeout: 60000 }); if (fran && !stangt) await s.waitForURL(BAS, { waitUntil: 'commit' }); if (!fran && stangt) await s.waitForURL(BAS + 'telefon.html', { waitUntil: 'commit' });
      await s.waitForFunction(() => document.readyState !== 'loading' && window.SPRAK, null, { timeout: 60000 }); assert.strictEqual(new URL(s.url()).pathname, stangt ? '/Fiske/telefon.html' : '/Fiske/', namn + ' ' + fran); assert.strictEqual(await s.evaluate(() => !!window.SPEL), !stangt, namn + ': spelet'); await s.context().close();
    }
  },
  // en ny spelare: bara vägen till appen
  async ny(M) {
    const s = await M.enhet(); await s.goto(BAS); await sidan(s, 'Spela i appen'); assert.strictEqual(await s.locator('.spelet').count(), 0); assert(/play\.google\.com\/.*com\.molfie\.fiske/.test(await s.getAttribute('a.knapp', 'href'))); await bild(s, 'ny');
    for (const matt of [[320, 568], [740, 360]]) { await s.setViewportSize({ width: matt[0], height: matt[1] }); assert(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'bredden ' + matt); if (matt[0] > 700) await bild(s, 'ny-liggande'); }
    await s.click('text=English'); await sidan(s, 'Play in the app'); await s.goto(BAS + 'integritetspolicy.html'); assert(/integritetspolicy/.test(s.url()), 'policyn går att läsa');
    const e = await M.enhet({ sprak: 'en-GB' }); await e.goto(BAS); await sidan(e, 'Get the app'); await bild(e, 'ny-engelska');
  },
  // spelet finns bara i webbläsaren: det sparas på ett nytt konto och finns sedan i appen
  async utankonto(M) {
    const s = await M.enhet({ minne: SPEL() }), fore = await (async () => { await s.goto(BAS); await sidan(s, 'Spara ditt spel först'); return sparat(s); })(); await bild(s, 'spara'); assert.strictEqual(fore.pengar, 1234);
    await s.click('text=Spara mitt spel'); await s.waitForSelector('.spartext', { timeout: 60000 }); await s.waitForSelector('.konto', { timeout: 60000 }); assert.strictEqual(await s.inputValue('[name=namn]'), 'Farmor'); await bild(s, 'valj-losenord');
    assert.strictEqual(await s.evaluate(() => { const e = document.elementFromPoint(5, innerHeight - 5); return !!e.closest('.konto-skym, .spartext') || e === document.body; }), true, 'spelet går inte att trycka på bakom'); await fyll(s, 'abborre'); await sidan(s, 'med namnet Farmor'); await bild(s, 'sparat');
    const efter = await sparat(s); assert.deepStrictEqual({ ...efter, tid: 0 }, { ...fore, tid: 0 }, 'spelet är kvar i webbläsaren'); assert.strictEqual(uppe(M).pengar, 1234); assert.strictEqual(uppe(M).fiskar, 5);
    const starter = await s.evaluate(() => __starter); await s.goto(BAS); await sidan(s, 'Ditt spel är sparat'); assert(await s.evaluate(() => __starter) - starter <= 2, 'sparas inte en gång till');
    const a = await M.enhet({ ua: WEBVY + ' FiskeApp/1.1', app: true }); await a.goto(BAS); await a.waitForSelector('.konto', { timeout: 60000 }); await spelet(a); await a.evaluate(() => document.querySelector('.konto-byt').click()); await Promise.all([a.waitForNavigation({ timeout: 60000 }), fyll(a, 'abborre', 'Farmor')]); await spelet(a);
    await a.waitForFunction(() => KONTO.klar, null, { timeout: 30000 }); assert.deepStrictEqual(await a.evaluate(() => [SPEL.S.pengar, SPEL.S.hink.length, SPEL.S.profil.id]), [1234, 2, 'provett0000000000001'], 'allt finns i appen');
  },
  // inloggad, men det sista kom aldrig upp: det sparas av sig självt. Har man hunnit spela i appen slås spelen ihop
  async osparat(M) {
    const s = await M.enhet({ minne: SPEL() }); await medKonto(M, s); await spelaHar(s, 500, 300); await s.goto(BAS); await sidan(s, 'Ditt spel är sparat'); assert.strictEqual(uppe(M).pengar, 1734, 'det sista kom med');
    const a = await M.enhet({ ua: WEBVY + ' FiskeApp/1.1', app: true }); await a.goto(BAS); await a.waitForSelector('.konto', { timeout: 60000 }); await spelet(a); await a.evaluate(() => document.querySelector('.konto-byt').click()); await Promise.all([a.waitForNavigation({ timeout: 60000 }), fyll(a, 'abborre', 'Farmor')]); await spelet(a);
    await a.waitForFunction(() => KONTO.klar, null, { timeout: 30000 }); await a.evaluate(async () => { SPEL.S.pengar += 100; SPEL.S.profil.tid += 400; SPEL.spara(); await KONTO.skicka(); }); assert.strictEqual(uppe(M).pengar, 1834);
    await spelaHar(s, 1000, 300); await s.goto(BAS); await sidan(s, 'Ditt spel är sparat'); assert.strictEqual(uppe(M).pengar, 2834, 'båda finns med');
  },
  // servern går inte att nå: inget försvinner, sidan säger som det är och det går att försöka igen
  async natet(M) {
    const s = await M.enhet({ minne: SPEL() }); await medKonto(M, s); await spelaHar(s, 500, 300); M.K.nere = true; const fore = await sparat(s); await s.goto(BAS); await sidan(s, 'Det gick inte att spara spelet'); await bild(s, 'gick-inte'); const n = await s.evaluate(() => __starter); await s.waitForTimeout(1500); assert.strictEqual(await s.evaluate(() => __starter), n, 'laddar inte om i all evighet');
    const nu = await sparat(s); assert.deepStrictEqual([nu.pengar, nu.id, nu.hink], [fore.pengar, fore.id, fore.hink]); M.K.nere = false; await s.click('a.knapp:has-text("Försök igen")'); await sidan(s, 'Ditt spel är sparat'); assert.strictEqual(uppe(M).pengar, 1734);
  },
  // telefonen är full och kan inte minnas att spelet är sparat: då får sidan inte hoppa fram och tillbaka
  async fullt(M) {
    const s = await M.enhet({ minne: SPEL(), forst: () => { const f = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'fiske-app-klar') throw new Error('fullt'); return f.call(this, k, v); }; } }); await medKonto(M, s); const n = await s.evaluate(() => __starter); await s.waitForTimeout(1500); assert.strictEqual(await s.evaluate(() => __starter), n);
  },
  // har man glömt lösenordet kan man välja ett nytt, för här är man fortfarande inloggad
  async losen(M) {
    const s = await M.enhet({ minne: SPEL() }); await medKonto(M, s); await s.click('text=Jag har glömt lösenordet'); await s.waitForFunction(() => { const h = document.querySelector('.konto h3'); return h && h.textContent === 'Byt lösenord'; }, null, { timeout: 60000 }); await fyll(s, 'nyttord'); await sidan(s, 'Ditt spel är sparat'); assert.deepStrictEqual(await M.K.konton.losenorden(), [[1, 'nyttord']]); assert.strictEqual(uppe(M).pengar, 1234);
  },
};

(async () => {
  const { starta } = await import('../server/verktyg/kontoserver.mjs'), vilka = process.argv.slice(2); wb = await chromium.launch({ args: ['--no-proxy-server'] }); if (SKARM) fs.mkdirSync(SKARM, { recursive: true });
  for (const namn of vilka.length ? vilka : Object.keys(PROV)) { const t = Date.now(), M = await miljo(starta); await PROV[namn](M); await M.stang(); assert.deepStrictEqual(fel, [], namn); console.log(`✓ ${namn} (${Math.round((Date.now() - t) / 1000)} s)`); }
  await wb.close(); process.exit(0);
})().catch(e => { console.error(e, fel); process.exit(1); });
