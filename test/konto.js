// Inloggningen (prototyp/konto.js) i en riktig webbläsare mot kontona på servern (server/src/konton.js, som körs här i node).
// Det viktigaste: inget sparat spel får försvinna, vad som än händer.
// Kör: node test/konto.js (alla prov, flera samtidigt, ungefär en och en halv minut) eller node test/konto.js ny flytt (bara några). Behöver Playwright.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), vanta = ms => new Promise(r => setTimeout(r, ms));
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', webmanifest: 'application/json' };
const TIDER = { TAKT: 2, SNART: 1, BORTA: 1, VARV: 100000 };      // kortare väntetider, reglerna är de riktiga
const DORR = '.konto', KORT = '.konto h3';

let wb, starta; const fel = [];
// en egen server med egna konton för varje prov
async function miljo(namn) {
  const K = await starta(), server = http.createServer((q, s) => {
    const u = q.url.split('?')[0]; if (u === '/konto') return K.svara(q, s); let d; try { d = fs.readFileSync(path.join(rot, u === '/' ? 'index.html' : u)); } catch (e) { s.writeHead(404); s.end(); return; }
    if (u === '/konto.js') { d = String(d); for (const [k, v] of Object.entries(TIDER)) { const n = d.replace(new RegExp(`\\b(${k} = )\\d+`), `$1${v}`); assert.notStrictEqual(n, d, k); d = n; } }
    s.writeHead(200, { 'content-type': MIME[u.split('.').pop()] || 'text/html' }); s.end(d);
  });
  await new Promise(r => server.listen(0, r)); const bas = `http://localhost:${server.address().port}/`, med = bas + `?server=ws://localhost:${server.address().port}/v1`, oppna = [];
  const M = { K, bas, med,
    // en telefon eller dator. forst = körs innan spelet laddas
    async enhet({ dator = false, forst = null } = {}) {
      const c = await wb.newContext(dator ? { viewport: { width: 900, height: 560 } } : { viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' }), s = await c.newPage(); oppna.push(c);
      await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(namn + ': ' + e.stack)); s.on('console', m => m.type() === 'error' && !/ERR_|WebSocket|50[23]|404/.test(m.text()) && fel.push(namn + ': ' + m.text()));
      if (forst) await s.addInitScript(forst);
      await s.addInitScript(() => {
        let dold = false; Object.defineProperty(document, 'hidden', { get: () => dold }); window.__dolj = d => { dold = d; document.dispatchEvent(new Event('visibilitychange')); };
        window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 100);      // färre bilder per sekund, så att proven hinner med
      });
      return s;
    },
    async stang() { for (const c of oppna) await c.close(); server.close(); } };
  return M;
}
const igang = s => s.waitForFunction(() => window.SPEL && window.KONTO && window.PROFIL && window.PROFIL.namn && window.Gavor && window.__bat && window.__bat.redo, null, { timeout: 40000 });
const klar = async s => { await igang(s); await s.waitForFunction(() => window.KONTO && KONTO.klar && !document.querySelector('.konto'), null, { timeout: 40000 }); };
const rutan = (s, text) => s.waitForFunction(t => { const h = document.querySelector('.konto h3'); return h && h.textContent === t; }, text, { timeout: 40000 });
const inteRuta = async (s, ms = 2500) => { await vanta(ms); assert.strictEqual(await s.locator(DORR).count(), 0, 'ingen ruta'); };
const skriv = async (s, namn, losen) => { if (namn !== null) await s.fill('[name=namn]', namn); if (losen !== null) await s.fill('[name=losen]', losen); };
const tryck = s => s.evaluate(() => document.querySelector('.konto .gron,.konto .rod').click());
const fran = s => s.evaluate(() => document.querySelector('.konto-byt').click());
const felet = async (s, re) => { await s.waitForFunction(() => { const p = document.querySelector('.konto-fel'); return p && p.textContent; }, null, { timeout: 20000 }); const t = await s.textContent('.konto-fel'); assert(re.test(t), t); };
const laddasOm = (s, gor) => Promise.all([s.waitForNavigation({ timeout: 40000 }), gor()]);
// spela lite: n gäddor, pengar och speltid
const spela = (s, n, tid = 0) => s.evaluate(([n, tid]) => { const S = SPEL.S; for (let i = 0; i < n; i++) SPEL.geFisk({ sp: ['gadda', 'abborre', 'mort'][i % 3], storlek: 'stor', look: 'guldig', orig: 'vild' }); S.pengar += n * 100; S.profil.tid += tid; localStorage['fiske-platser'] = JSON.stringify({ prov: S.pengar }); SPEL.spara(); KONTO.hant('fangst'); }, [n, tid]);
// det i spelet som inte får ändras. Tiden går och båten ligger och guppar, så de räknas inte
const spelet = s => s.evaluate(() => { const { profil: { tid, ...profil }, batPlats, akvKassa, akvTjanat, akvTid, dag, ...r } = JSON.parse(SPARNING.packa(SPEL.S)); return { ...r, profil, platser: localStorage['fiske-platser'] || null }; });
const pengar = s => s.evaluate(() => SPEL.S.pengar);
const uppe = (M, namn) => { const k = M.K.konton.oversikt().konton.find(k => k.namn === namn); return k && k.meta; };
const vantaPa = async (f, vad, ms = 20000) => { for (const t = Date.now(); Date.now() - t < ms; await vanta(100)) if (await f()) return; assert.fail('hände aldrig: ' + vad); };
// ett nytt konto på en enhet
async function konto(M, s, namn = 'Farmor', losen = 'abborre') { await s.goto(M.med); await rutan(s, 'Välkommen!'); await skriv(s, namn, losen); await tryck(s); await klar(s); }
// laddar = spelet från kontot kommer hit, och då laddas sidan om
async function loggaIn(M, s, namn = 'Farmor', losen = 'abborre', laddar = true) { await s.goto(M.med); await s.waitForSelector(DORR); await igang(s); if (await s.textContent(KORT) !== 'Logga in') await fran(s); await skriv(s, namn, losen); await (laddar ? laddasOm(s, () => tryck(s)) : tryck(s)); }

const PROV = {
  // en ny spelare väljer namn och lösenord
  async ny(M) {
    const s = await M.enhet(); await s.goto(M.med); await rutan(s, 'Välkommen!'); assert.strictEqual(await s.inputValue('[name=namn]'), '', 'inget namn ifyllt'); assert(await s.evaluate(() => KONTO.vantar), 'ansluter inte förrän namnet är valt');
    await tryck(s); await felet(s, /Skriv ett namn/); await skriv(s, '  Farmor   Åsa ', 'abc'); await tryck(s); await felet(s, /minst 4/); assert.strictEqual(M.K.konton.oversikt().konton.length, 0);
    await skriv(s, null, 'ab c1'); await tryck(s); await klar(s); assert.strictEqual(await s.evaluate(() => SPEL.S.profil.namn), 'Farmor Åsa'); assert(!await s.evaluate(() => KONTO.vantar));
    await spela(s, 3); await vantaPa(() => (uppe(M, 'Farmor Åsa') || {}).pengar === 300, 'spelet laddas upp'); assert.strictEqual(uppe(M, 'Farmor Åsa').fiskar, 3);
    const fore = await spelet(s); await s.reload(); await klar(s); assert.deepStrictEqual(await spelet(s), fore, 'samma spel efter omladdning'); await inteRuta(s);
    const sparat = await s.evaluate(() => Object.keys(localStorage).map(k => k + localStorage[k]).join()); assert(!sparat.includes('ab c1'), 'lösenordet finns inte i webbläsaren'); assert(!M.K.text.includes('ab c1'), 'lösenordet skickas aldrig');
  },
  // en gammal spelare har sitt namn ifyllt, och spelet är orört
  async gammalt(M) {
    const s = await M.enhet(); await s.goto(M.bas); await igang(s); await inteRuta(s, 500); await spela(s, 7, 5000); await s.evaluate(() => { SPEL.S.profil.namn = 'SnabbGädda482'; SPEL.S.utr = { ...SPEL.S.utr, ager: [...SPEL.S.utr.ager, 'glasfiber'] }; SPEL.spara(); });
    await s.reload(); await igang(s); const fore = await spelet(s); await s.goto(M.med); await rutan(s, 'Välj ett lösenord'); assert.strictEqual(await s.inputValue('[name=namn]'), 'SnabbGädda482', 'namnet är ifyllt'); assert.deepStrictEqual(await spelet(s), fore, 'orört bakom rutan');
    await s.reload(); await rutan(s, 'Välj ett lösenord'); assert.deepStrictEqual(await spelet(s), fore, 'orört när man bara stänger'); await skriv(s, null, 'gädda'); await tryck(s); await klar(s); assert.deepStrictEqual(await spelet(s), fore, 'orört efteråt');
    const d = await M.enhet({ dator: true }); await loggaIn(M, d, 'snabbgädda482', 'gädda'); await klar(d); assert.deepStrictEqual(await spelet(d), fore, 'samma spel på datorn');
  },
  // namnet är upptaget
  async upptaget(M) {
    const a = await M.enhet(), b = await M.enhet(); await konto(M, a); await b.goto(M.bas); await igang(b); await spela(b, 2); await b.evaluate(() => { SPEL.S.profil.namn = 'Farmor'; SPEL.spara(); }); const fore = await spelet(b);
    await b.goto(M.med); await rutan(b, 'Välj ett lösenord'); await skriv(b, null, 'annat'); await tryck(b); await felet(b, /upptaget/); assert.deepStrictEqual(await spelet(b), fore); await skriv(b, 'Farmor 2', 'annat'); await tryck(b); await klar(b);
    assert.deepStrictEqual(await spelet(b), { ...fore, profil: { ...fore.profil, namn: 'Farmor 2' } }); assert.strictEqual(uppe(M, 'Farmor').pengar, 0);
  },
  // telefon till dator och tillbaka
  async flytt(M) {
    const t = await M.enhet(), d = await M.enhet({ dator: true }); await konto(M, t); await spela(t, 5, 600); await vantaPa(() => uppe(M, 'Farmor').pengar === 500, 'uppladdat'); await t.evaluate(() => __dolj(true)); const fore = await spelet(t);
    await loggaIn(M, d, 'Farmor', 'fel', false); await felet(d, /Fel lösenord/); await skriv(d, 'Finns Inte', 'abborre'); await tryck(d); await felet(d, /inget konto/); await skriv(d, 'FARMOR', 'abborre'); await laddasOm(d, () => tryck(d)); await klar(d); assert.deepStrictEqual(await spelet(d), fore, 'allt kom till datorn');
    await spela(d, 4, 600); await vantaPa(() => uppe(M, 'Farmor').pengar === 900, 'datorns spel uppladdat'); const nytt = await spelet(d);
    await vanta(1200); await laddasOm(t, () => t.evaluate(() => __dolj(false))); await klar(t); assert.deepStrictEqual(await spelet(t), nytt, 'telefonen har det från datorn');
    // datorn är fortfarande öppen: den får inte ladda upp, och frågar
    await spela(d, 1); await rutan(d, 'Spelet är öppet på en annan enhet'); assert(/iPhone/.test(await d.textContent('.konto p'))); await spela(t, 2); await vantaPa(() => uppe(M, 'Farmor').pengar === 1100, 'telefonens spel'); const sist = await spelet(t);
    await laddasOm(d, () => tryck(d)); await klar(d); assert.deepStrictEqual(await spelet(d), sist, 'datorn fortsätter där telefonen slutade');
  },
  // spelat på båda utan nät: man får välja, och det andra finns kvar på servern
  async bada(M) {
    const t = await M.enhet(), d = await M.enhet({ dator: true }); await konto(M, t); await spela(t, 1); await vantaPa(() => uppe(M, 'Farmor').pengar === 100, 'uppladdat'); await t.evaluate(() => __dolj(true)); await loggaIn(M, d); await klar(d);
    M.K.nere = true; await t.evaluate(() => __dolj(false)); await spela(t, 8, 900); await inteRuta(t, 1500); await t.evaluate(() => __dolj(true)); M.K.nere = false; await spela(d, 3, 900); await vantaPa(() => uppe(M, 'Farmor').pengar === 400, 'datorns spel'); const iT = await spelet(t), iD = await spelet(d);
    await vanta(1200); await t.evaluate(() => __dolj(false)); await rutan(t, 'Välj spel'); assert.deepStrictEqual(await spelet(t), iT); const text = await t.textContent('.konto-val'); assert(/400/.test(text) && /900/.test(text), text);
    await t.click('[data-v=har]'); await klar(t); assert.deepStrictEqual(await spelet(t), iT, 'telefonens spel valdes'); await vantaPa(() => uppe(M, 'Farmor').pengar === 900, 'det valda laddades upp'); let kop = M.K.konton.kopiorna(1); assert.strictEqual(kop[0].meta.pengar, 400, 'datorns finns kvar som kopia');
    // och tvärtom: den här gången väljer man det på kontot
    M.K.nere = true; await d.evaluate(() => __dolj(true)); await vanta(1200); await d.evaluate(() => __dolj(false)); await spela(d, 20, 900); const iD2 = await pengar(d); M.K.nere = false; await d.evaluate(() => dispatchEvent(new Event('online'))); await rutan(d, 'Välj spel'); await laddasOm(d, () => d.click('[data-v=konto]')); await klar(d); assert.deepStrictEqual(await spelet(d), iT);
    kop = M.K.konton.kopiorna(1); assert.strictEqual(kop[0].meta.pengar, iD2, 'det bortvalda finns på servern'); assert.strictEqual(await d.evaluate(() => JSON.parse(JSON.parse(localStorage[SPARNING.UNDAN]).delar[SPARNING.NYCKEL]).pengar), iD2, 'och i webbläsaren');
  },
  // någon annan har ett spel på datorn: det kommer tillbaka när man loggar ut
  async lana(M) {
    const t = await M.enhet(), d = await M.enhet({ dator: true }); await konto(M, t); await spela(t, 9, 600); await vantaPa(() => uppe(M, 'Farmor').pengar === 900, 'uppladdat'); await t.evaluate(() => __dolj(true)); const mitt = await spelet(t);
    await d.goto(M.bas); await igang(d); await spela(d, 2, 300); const deras = await spelet(d); await loggaIn(M, d); await klar(d); assert.deepStrictEqual(await spelet(d), mitt); await spela(d, 1);
    const knapp = await d.evaluate(() => { document.getElementById('idxProfil').click(); const b = document.querySelector('.profil [data-k=loggaUt]'); b.click(); return b.textContent; }); assert.strictEqual(knapp, 'Logga ut'); await rutan(d, 'Logga ut?'); await d.click('[data-a=nej]'); await inteRuta(d, 300); await d.evaluate(() => KONTO.loggaUt()); M.K.nere = true; await tryck(d); await felet(d, /måste sparas/); assert.strictEqual(await pengar(d), 1000); M.K.nere = false; await laddasOm(d, () => tryck(d)); await rutan(d, 'Välj ett lösenord');
    assert.deepStrictEqual(await spelet(d), deras, 'det andra spelet är tillbaka'); assert.strictEqual(uppe(M, 'Farmor').pengar, 1000, 'och kontots spel är på servern'); assert.strictEqual(M.K.konton.oversikt().konton[0].enheter.length, 1);
    // spelet där är längre än det på kontot: man får välja
    await spela(d, 60, 9000); const langt = await spelet(d); await loggaIn(M, d, 'Farmor', 'abborre', false); await rutan(d, 'Välj spel'); assert.deepStrictEqual(await spelet(d), langt); await laddasOm(d, () => d.click('[data-v=konto]')); await klar(d); assert.strictEqual(await pengar(d), 1000);
    await d.evaluate(() => KONTO.loggaUt()); await laddasOm(d, () => tryck(d)); await rutan(d, 'Välj ett lösenord'); assert.deepStrictEqual(await spelet(d), langt, 'fortfarande kvar');
  },
  // servern går inte att nå: ingen ruta, och spelet går att spela
  async nere(M) {
    M.K.nere = true; const a = await M.enhet(), b = await M.enhet({ dator: true }); await a.goto(M.med); await igang(a); await vantaPa(async () => !await a.locator(DORR).count() && !await a.evaluate(() => KONTO.vantar), 'rutan försvinner'); await spela(a, 1); const fore = await spelet(a);
    await b.goto(M.bas); await igang(b); await spela(b, 3); await b.goto(M.med); await igang(b); await inteRuta(b); M.K.nere = false; await a.evaluate(() => dispatchEvent(new Event('online'))); await rutan(a, 'Välj ett lösenord'); await skriv(a, 'Farfar', 'gösen'); await tryck(a); await klar(a); assert.deepStrictEqual(await spelet(a), { ...fore, profil: { ...fore.profil, namn: 'Farfar' } });
    // inloggad utan nät: man spelar vidare, och det laddas upp sedan, också efter en omladdning
    M.K.nere = true; await spela(a, 4); await vanta(2500); await a.reload(); await igang(a); await inteRuta(a); assert.strictEqual(await pengar(a), 500); await spela(a, 1); const sist = await spelet(a); M.K.nere = false; await vantaPa(() => uppe(M, 'Farfar').pengar === 600, 'laddas upp när servern är tillbaka', 30000); await inteRuta(a, 500); assert.deepStrictEqual(await spelet(a), sist);
  },
  // svaret från servern försvinner på vägen
  async tappat(M) {
    const s = await M.enhet(); await s.goto(M.med); await rutan(s, 'Välkommen!'); M.K.tappa = 'ny'; await skriv(s, 'Farmor', 'abborre'); await tryck(s); await felet(s, /nå servern/); assert(uppe(M, 'Farmor'), 'kontot finns'); await tryck(s); await klar(s); assert.strictEqual(M.K.konton.oversikt().konton.length, 1); assert.strictEqual(await s.evaluate(() => SPEL.S.profil.namn), 'Farmor'); await spela(s, 1); await vantaPa(() => uppe(M, 'Farmor').pengar === 100, 'uppladdat');
    M.K.tappa = 'spara'; const n = M.K.anrop.length; await spela(s, 1); await vantaPa(() => M.K.anrop.slice(n).some(a => a[0] === 'spara'), 'en uppladdning utan svar'); await vantaPa(() => !M.K.tappa, 'tappad'); await spela(s, 1); await vantaPa(() => uppe(M, 'Farmor').pengar === 300, 'nästa går fram'); await s.reload(); await klar(s); assert.strictEqual(await pengar(s), 300); await inteRuta(s, 500);
  },
  // spelet laddade om sig självt mitt i, eller man åkte till en annan värld: rutan väntar till nästa gång man kommer in
  async mitt(M) {
    const s = await M.enhet(); await s.goto(M.bas); await igang(s); await spela(s, 2); await s.evaluate(() => sessionStorage.setItem('fiske-omladdad', JSON.stringify(['x', Date.now(), 1]))); await s.goto(M.med); await igang(s); await inteRuta(s);
    await s.evaluate(() => { __dolj(true); const p = performance.now.bind(performance); performance.now = () => p() + 60e3; __dolj(false); }); await rutan(s, 'Välj ett lösenord');
  },
  // profilen: byta namn, byta lösenord och ta bort kontot
  async profil(M) {
    const a = await M.enhet(), b = await M.enhet({ dator: true }), c = await M.enhet(); await konto(M, c, 'Morfar', 'makrill'); await konto(M, a); await spela(a, 2); await vantaPa(() => uppe(M, 'Farmor').pengar === 200, 'uppladdat'); await loggaIn(M, b); await klar(b);
    await a.evaluate(() => { document.getElementById('idxProfil').click(); document.querySelector('.profil-byt').click(); document.querySelector('.profil-topp input').value = 'morfar'; document.querySelector('.profil-topp .profil-byt').click(); }); await a.waitForFunction(() => /upptaget/.test(document.querySelector('.profil-topp small').textContent));
    await a.evaluate(() => { document.querySelector('.profil-topp input').value = 'Farmor B'; document.querySelector('.profil-topp .profil-byt').click(); }); await a.waitForFunction(() => document.querySelector('.profil-topp h3') && SPEL.S.profil.namn === 'Farmor B'); await a.evaluate(() => document.querySelector('.profil .stang').click()); assert(uppe(M, 'Farmor B'));
    await a.evaluate(() => __dolj(true)); await vanta(1200); await a.evaluate(() => __dolj(false)); await klar(a); await a.evaluate(() => KONTO.kontot()); await a.click('[data-a=losen]'); await rutan(a, 'Byt lösenord'); await skriv(a, null, 'abc'); await tryck(a); await felet(a, /minst 4/); await skriv(a, null, 'nytt lösen'); await tryck(a); await a.waitForSelector(DORR, { state: 'detached' });
    const fore = await spelet(b); await spela(b, 1, 600); await rutan(b, 'Logga in'); assert.strictEqual(await pengar(b), fore.pengar + 100, 'spelet är kvar på den utloggade datorn'); assert.strictEqual(await b.inputValue('[name=namn]'), 'Farmor'); await skriv(b, 'Farmor B', 'abborre'); await tryck(b); await felet(b, /Fel/); await skriv(b, null, 'nytt lösen'); await tryck(b); await rutan(b, 'Välj spel'); await b.click('[data-v=har]'); await klar(b); assert.strictEqual(await pengar(b), fore.pengar + 100, 'och det som spelades följer med'); assert.strictEqual(await b.evaluate(() => SPEL.S.profil.namn), 'Farmor B');
    await b.evaluate(() => KONTO.kontot()); await b.click('[data-a=bort]'); await rutan(b, 'Ta bort kontot?'); const kvar = await spelet(b); await tryck(b); await b.waitForSelector(DORR, { state: 'detached' }); assert.deepStrictEqual(M.K.konton.oversikt().konton.map(k => k.namn), ['Morfar']); assert.deepStrictEqual(await spelet(b), kvar, 'spelet är kvar'); await inteRuta(b); await b.reload(); await rutan(b, 'Välj ett lösenord'); assert.deepStrictEqual(await spelet(b), kvar);
  },
  // Melvin gör något i dashboarden: ett nytt lösenord, loggar ut, eller lägger tillbaka en äldre kopia
  async skotsel(M) {
    const s = await M.enhet(), k = M.K.konton; await konto(M, s); await spela(s, 2, 600); await vantaPa(() => uppe(M, 'Farmor').pengar === 200, 'uppladdat'); k.kopiera(1, 'dag', '', Date.now()); await spela(s, 5, 600); await vantaPa(() => uppe(M, 'Farmor').pengar === 700, 'uppladdat igen');
    await k.skotsel({ gor: 'kontokopia', konto: 1, kopia: k.kopiorna(1)[0].nr }); await laddasOm(s, () => spela(s, 1, 600)); await klar(s); assert.strictEqual(await pengar(s), 200, 'den äldre kopian utan att fråga'); assert.strictEqual(k.kopiorna(1)[0].meta.pengar, 700, 'och det går att ångra');
    await s.evaluate(() => { SPEL.S.profil.namn = 'Nya Farmor'; SPEL.spara(); }); await spela(s, 1); await vantaPa(() => uppe(M, 'Nya Farmor'), 'ett namn från dashboarden är namnet man loggar in med'); await vantaPa(() => s.evaluate(() => KONTO.namn === 'Nya Farmor'), 'spelet vet det nya namnet');
    await k.skotsel({ gor: 'kontout', konto: 1 }); await spela(s, 1); await rutan(s, 'Logga in'); assert.strictEqual(await s.inputValue('[name=namn]'), 'Nya Farmor'); assert.strictEqual(await pengar(s), 400); await skriv(s, null, 'abborre'); await tryck(s); await klar(s); assert.strictEqual(await pengar(s), 400); await vantaPa(() => uppe(M, 'Nya Farmor').pengar === 400, 'uppladdat efter inloggningen');
  },
  // en gammal webbläsare utan gzip, och en där minnet är fullt
  async gammalwebb(M) {
    const t = await M.enhet(), g = await M.enhet({ dator: true, forst: () => { delete window.CompressionStream; delete window.DecompressionStream; } }), f = await M.enhet({ dator: true }); await konto(M, t); await spela(t, 6, 600); await vantaPa(() => uppe(M, 'Farmor').pengar === 600, 'uppladdat'); await t.evaluate(() => __dolj(true)); const fore = await spelet(t);
    await loggaIn(M, g); await klar(g); assert.deepStrictEqual(await spelet(g), fore); await spela(g, 1); await vantaPa(() => uppe(M, 'Farmor').pengar === 700, 'uppladdat utan gzip');
    // helt fullt: inloggningen går inte att spara. Nästan fullt: inloggningen får plats, men inte spelet. Inget får ändras
    await f.goto(M.bas); await igang(f); await spela(f, 3); await f.reload(); await igang(f); const deras = await spelet(f), fyll = n => f.evaluate(n => { let t = 'x'.repeat(1e6), i = 0; localStorage[SPARNING.KOPIA] = '{}'; while (t.length > 0) try { localStorage['full' + i++] = t; } catch (e) { t = t.slice(Math.ceil(t.length / 2)); } if (n) { const k = Object.keys(localStorage).filter(k => k.startsWith('full')).sort((a, b) => localStorage[b].length - localStorage[a].length)[0]; localStorage[k] = localStorage[k].slice(n); } }, n);
    await f.goto(M.med); await rutan(f, 'Välj ett lösenord'); for (const n of [0, 700]) { await fyll(n); if (!n) await fran(f); await skriv(f, 'Farmor', 'abborre'); await tryck(f); await felet(f, /inte plats/); assert.deepStrictEqual(await spelet(f), deras, 'inget ändrat när det är fullt'); assert(await f.evaluate(() => JSON.parse(localStorage[SPARNING.NYCKEL]).pengar === 300 && !localStorage[SPARNING.ENHET])); }
  },
  // sidan stängs mitt i: det sista laddas upp, och det sparade spelet har allt
  async stangs(M) {
    const s = await M.enhet(); await konto(M, s); await spela(s, 1); await vantaPa(() => uppe(M, 'Farmor').pengar === 100, 'uppladdat'); await s.evaluate(() => { SPEL.S.pengar = 5555; SPEL.spara(); }); await s.goto('about:blank'); await vantaPa(() => uppe(M, 'Farmor').pengar === 5555, 'det sista kom med'); await s.goto(M.med); await klar(s); assert.strictEqual(await pengar(s), 5555);
  },
};

(async () => {
  ({ starta } = await import('../server/verktyg/kontoserver.mjs')); wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  const ko = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PROV), miss = [];
  await Promise.all([1, 2, 3].map(async () => { for (let n; (n = ko.shift());) { const t = Date.now(); let M; try { M = await miljo(n); await PROV[n](M); console.log(`${n}: klart (${Math.round((Date.now() - t) / 1000)} s)`); } catch (e) { miss.push(n); console.log(`${n}: FEL ${e.stack.split('\n').slice(0, 12).join('\n')}\n  senast: ${M ? JSON.stringify(M.K.anrop.slice(-8)) : ''}`); } finally { if (M) await M.stang().catch(() => {}); } } }));
  await wb.close(); assert.deepStrictEqual(fel, [], 'fel i spelet'); assert.deepStrictEqual(miss, []); console.log('Inloggningen fungerar.'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
