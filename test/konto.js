// Inloggningen (prototyp/konto.js) i en riktig webbläsare mot kontona på servern (server/src/konton.js, som körs här i node).
// Det viktigaste: inget sparat spel får försvinna, vad som än händer.
// Kör: node test/konto.js (alla prov, flera samtidigt, ungefär en och en halv minut) eller node test/konto.js ny flytt (bara några). Behöver Playwright.
const { wsServer: WebSocketServer } = require(require.resolve('playwright-core/lib/utilsBundle', { paths: [require.resolve('playwright')] }));
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), vanta = ms => new Promise(r => setTimeout(r, ms));
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', webmanifest: 'application/json' };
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
  K.koppla(server, WebSocketServer); await new Promise(r => server.listen(0, r)); const bas = `http://localhost:${server.address().port}/`, med = bas + `?server=ws://localhost:${server.address().port}/v1`, oppna = [];
  const M = { K, bas, med,
    // en telefon eller dator. forst = körs innan spelet laddas
    async enhet({ dator = false, forst = null, fonster = null } = {}) {      // fonster = ett till fönster i samma webbläsare som den här sidan
      const c = fonster ? fonster.context() : await wb.newContext(dator ? { viewport: { width: 900, height: 560 } } : { viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' }), s = await c.newPage(); if (!fonster) oppna.push(c);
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
    const sparat = await s.evaluate(() => Object.keys(localStorage).map(k => k + localStorage[k]).join()); assert(!sparat.includes('ab c1'), 'lösenordet finns inte i webbläsaren'); assert.deepStrictEqual(await M.K.konton.losenorden(), [[1, 'ab c1']], 'Melvin kan läsa det i dashboarden'); assert(await s.evaluate(() => !JSON.stringify(window.Dagbok || '').includes('ab c1')));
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
    await rutan(d, 'Du spelar på din iPhone'); await spela(d, 1); await spela(t, 2); await vantaPa(() => uppe(M, 'Farmor').pengar === 1100, 'telefonens spel'); const sist = await spelet(t);
    await laddasOm(d, () => tryck(d)); await klar(d); assert.deepStrictEqual(await spelet(d), sist, 'datorn fortsätter där telefonen slutade');
  },
  // båda är öppna samtidigt. Telefonen har precis fångat något som inte är uppladdat: det kommer med till datorn, och telefonen pausar direkt
  async samtidigt(M) {
    const t = await M.enhet(), d = await M.enhet({ dator: true }); await konto(M, t); await loggaIn(M, d); await klar(d); await rutan(t, 'Du spelar på din Linux-dator'); await laddasOm(t, () => tryck(t)); await klar(t); await rutan(d, 'Du spelar på din iPhone'); await t.waitForFunction(() => KONTO.lank);
    const snabbt = (s, n) => s.evaluate(n => { for (let i = 0; i < n; i++) SPEL.geFisk({ sp: 'gadda', storlek: 'stor', look: 'guldig', orig: 'vild' }); SPEL.S.pengar += n * 100; SPEL.spara(); }, n);      // utan att spelet vet att det ska laddas upp
    for (let i = 0; i < 3; i++) for (const [har, dit, text] of [[t, d, 'Du spelar på din Linux-dator'], [d, t, 'Du spelar på din iPhone']]) { await snabbt(har, 2); const fore = await spelet(har); await laddasOm(dit, () => tryck(dit)); await klar(dit); assert.deepStrictEqual(await spelet(dit), fore, 'det allra sista kom med'); await rutan(har, text); await snabbt(har, 1); await dit.waitForFunction(() => KONTO.lank); }
    assert.strictEqual(uppe(M, 'Farmor').pengar, 1200, 'det som händer bakom kortet räknas inte'); await t.waitForFunction(() => KONTO.klar); await vanta(2500); assert.strictEqual(uppe(M, 'Farmor').pengar, 1200); assert.strictEqual(M.K.lankar.size, 1, 'bara den som spelar har en länk');
    // telefonen är mitt i ett kast: den börjar om bakom kortet. Laddas sidan om är kortet kvar, och ingen tar över av sig själv
    await t.evaluate(() => { window.__gammal = 1; __bat.fiske.fas = 'vantar'; __bat.fiske.langd = 99; }); await Promise.all([t.waitForNavigation({ timeout: 40000 }), laddasOm(d, () => tryck(d))]); await rutan(t, 'Du spelar på din Linux-dator'); await klar(d); await t.reload(); await rutan(t, 'Du spelar på din Linux-dator'); await vanta(1500); assert(await d.evaluate(() => KONTO.klar && !KONTO.pausad));
    // telefonen läggs undan och tas fram igen: då är det där man vill spela
    await snabbt(d, 3); const sist = await spelet(d); await t.evaluate(() => __dolj(true)); await laddasOm(t, () => t.evaluate(() => __dolj(false))); await klar(t); assert.deepStrictEqual(await spelet(t), sist); await rutan(d, 'Du spelar på din iPhone'); assert.deepStrictEqual(await t.evaluate(() => Dagbok.ko.filter(r => r[1] === 'konto' && r[2][0] === 'ihop')), [], 'inget behövde slås ihop');
  },
  // spelat på båda när den ena var utan nät: allt från båda finns kvar, en gång, och ingen behöver välja
  async bada(M) {
    const t = await M.enhet(), d = await M.enhet({ dator: true }), p = await M.enhet(); await konto(M, t); await spela(t, 1); await vantaPa(() => uppe(M, 'Farmor').pengar === 100, 'uppladdat'); await t.evaluate(() => __dolj(true)); await loggaIn(M, d); await klar(d); await d.evaluate(() => __dolj(true)); await loggaIn(M, p); await klar(p); await p.evaluate(() => __dolj(true));
    M.K.nere = true; M.K.bryt(); await t.evaluate(() => __dolj(false)); await spela(t, 8, 900); await inteRuta(t, 1500); await t.evaluate(() => __dolj(true)); await p.evaluate(() => __dolj(false)); await vanta(300); await spela(p, 2, 50); await p.evaluate(() => { const S = SPEL.S; S.pengar -= 40; S.utr.ager.push('glasfiber'); SPEL.spara(); }); await p.evaluate(() => __dolj(true)); M.K.nere = false;
    await vanta(1200); await d.evaluate(() => __dolj(false)); await klar(d); await spela(d, 3, 900); await vantaPa(() => uppe(M, 'Farmor').pengar === 400, 'datorns spel'); const uid = s => s.evaluate(() => SPEL.S.hink.map(f => f.uid)), bas = await uid(d);
    await laddasOm(t, () => t.evaluate(() => __dolj(false))); await klar(t); assert.strictEqual(await pengar(t), 1200, '100 + 800 från telefonen + 300 från datorn'); assert.strictEqual(await t.evaluate(() => Object.values(SPEL.S.idx).reduce((n, e) => n + e.antal, 0)), 12); let u = await uid(t); assert.deepStrictEqual([u.length, new Set(u).size], [12, 12]); assert(bas.length === 4);
    await vantaPa(() => uppe(M, 'Farmor').pengar === 1200, 'det ihopslagna laddas upp'); await rutan(d, 'Du spelar på din iPhone'); const kop = M.K.konton.kopiorna(1); assert.deepStrictEqual(kop.map(k => k.meta.pengar).sort(), [400, 900], 'båda finns kvar som säkerhetskopior');
    await t.evaluate(() => __dolj(true)); await laddasOm(p, () => p.evaluate(() => __dolj(false))); await klar(p); assert.strictEqual(await pengar(p), 1360, 'en tredje enhet också'); assert(await p.evaluate(() => SPEL.S.utr.ager.includes('glasfiber')) && (await uid(p)).length === 14); await vantaPa(() => uppe(M, 'Farmor').pengar === 1360, 'uppladdat'); const alla = await spelet(p);
    await laddasOm(d, () => tryck(d)); await klar(d); assert.deepStrictEqual(await spelet(d), alla); await p.reload(); await rutan(p, 'Du spelar på din Linux-dator'); await laddasOm(p, () => tryck(p)); await klar(p); assert.deepStrictEqual(await spelet(p), alla, 'inget räknas en gång till');
  },
  // nätet kommer tillbaka på en telefon som ligger på bordet: den tar inte över från datorn. Och utan nät går det att fortsätta från kortet
  async bordet(M) {
    const t = await M.enhet(), d = await M.enhet({ dator: true }); await konto(M, t); await spela(t, 1); await vantaPa(() => uppe(M, 'Farmor').pengar === 100, 'uppladdat'); await t.evaluate(() => { const f = performance.now.bind(performance); performance.now = () => f() + 90e3; });      // ingen har rört den på länge
    M.K.nere = true; M.K.bryt(); await spela(t, 2); await vantaPa(() => t.evaluate(() => !KONTO.lank), 'länken bryts'); await vanta(2500); M.K.nere = false; const loggar = loggaIn(M, d, 'Farmor', 'abborre'); await loggar; await klar(d); await d.waitForFunction(() => KONTO.lank);
    await rutan(t, 'Du spelar på din Linux-dator'); assert(await d.evaluate(() => KONTO.klar && !KONTO.pausad), 'datorn fortsätter'); await spela(d, 4); M.K.nere = true; M.K.bryt(); await laddasOm(t, () => tryck(t)); await igang(t); await inteRuta(t, 500); const p = await pengar(t); assert([300, 100].includes(p), String(p)); await spela(t, 5); assert.strictEqual(await pengar(t), p + 500);
    await t.evaluate(() => dispatchEvent(new PointerEvent('pointerdown'))); await vanta(2500); M.K.nere = false; await d.evaluate(() => __dolj(true)); await Promise.all([t.waitForNavigation({ timeout: 40000 }), t.evaluate(() => dispatchEvent(new Event('online')))]); await klar(t); assert.strictEqual(await pengar(t), uppe(M, 'Farmor').pengar === 1200 ? 1200 : await pengar(t)); await vantaPa(() => uppe(M, 'Farmor').pengar >= 1000, 'allt är med');
  },
  // två fönster i samma webbläsare: bara det senaste spelar, och en gammal flik skriver aldrig över
  async fonster(M) {
    const a = await M.enhet({ dator: true }); await konto(M, a); await spela(a, 2); const b = await M.enhet({ dator: true, fonster: a }); await b.goto(M.med); await rutan(a, 'Spelet är öppet i ett annat fönster'); await klar(b); assert.strictEqual(await pengar(b), 200); await spela(b, 3); await spela(a, 9); await a.evaluate(() => { SPEL.spara(); dispatchEvent(new Event('pagehide')); }); const nytt = await spelet(b);
    assert.strictEqual(await b.evaluate(() => JSON.parse(localStorage[SPARNING.NYCKEL]).pengar), 500, 'det gamla fönstret skriver inte över'); await laddasOm(a, () => tryck(a)); await klar(a); assert.deepStrictEqual(await spelet(a), nytt); await rutan(b, 'Spelet är öppet i ett annat fönster'); await vantaPa(() => uppe(M, 'Farmor').pengar === 500, 'uppladdat');
    // en flik som ligger dold och kommer fram: den hämtar det nya. Den andra pausar
    await b.evaluate(() => __dolj(true)); await spela(a, 1); await laddasOm(b, () => b.evaluate(() => __dolj(false))); await klar(b); assert.strictEqual(await pengar(b), 600); await rutan(a, 'Spelet är öppet i ett annat fönster');
    // en version av spelet som inte säger till: det sparade är ändrat, och då skriver det här fönstret inte över det
    await b.evaluate(() => { const s = JSON.parse(localStorage[SPARNING.NYCKEL]); s.pengar = 7777; localStorage[SPARNING.NYCKEL] = JSON.stringify(s); SPEL.S.pengar = 1; SPEL.spara(); }); await rutan(b, 'Spelet är öppet i ett annat fönster'); assert.strictEqual(await b.evaluate(() => JSON.parse(localStorage[SPARNING.NYCKEL]).pengar), 7777); await laddasOm(b, () => tryck(b)); await klar(b); assert.strictEqual(await pengar(b), 7777);
    // utan konto, som på en sida utan server
    const c = await M.enhet({ dator: true }), e = await M.enhet({ dator: true, fonster: c }); await c.goto(M.bas); await igang(c); await spela(c, 1); await e.goto(M.bas); await igang(e); await rutan(c, 'Spelet är öppet i ett annat fönster'); await spela(e, 1); await laddasOm(c, () => tryck(c)); await igang(c); assert.strictEqual(await pengar(c), 200);
  },
  // går spelen inte att slå ihop (servern har inte kvar det som båda bygger på) får man välja, och det andra finns kvar
  async valj(M) {
    const t = await M.enhet(), d = await M.enhet({ dator: true }), glom = () => M.K.konton.sql.exec('DELETE FROM baser'); await konto(M, t); await spela(t, 1); await vantaPa(() => uppe(M, 'Farmor').pengar === 100, 'uppladdat'); await t.evaluate(() => __dolj(true)); await loggaIn(M, d); await klar(d);
    M.K.nere = true; await t.evaluate(() => __dolj(false)); await spela(t, 8, 900); await inteRuta(t, 1500); await t.evaluate(() => __dolj(true)); M.K.nere = false; await spela(d, 3, 900); await vantaPa(() => uppe(M, 'Farmor').pengar === 400, 'datorns spel'); glom(); const iT = await spelet(t);
    await vanta(1200); await t.evaluate(() => __dolj(false)); await rutan(t, 'Välj spel'); assert.deepStrictEqual(await spelet(t), iT); const text = await t.textContent('.konto-val'); assert(/400/.test(text) && /900/.test(text), text);
    await t.click('[data-v=har]'); await klar(t); assert.deepStrictEqual(await spelet(t), iT, 'telefonens spel valdes'); await vantaPa(() => uppe(M, 'Farmor').pengar === 900, 'det valda laddades upp'); let kop = M.K.konton.kopiorna(1); assert.strictEqual(kop[0].meta.pengar, 400, 'datorns finns kvar som kopia');
    // och tvärtom: den här gången väljer man det på kontot
    M.K.nere = true; await d.evaluate(() => __dolj(true)); await vanta(1200); await laddasOm(d, () => d.evaluate(() => __dolj(false))); await igang(d); await spela(d, 20, 900); const iD2 = await pengar(d); await vanta(1500); glom(); M.K.nere = false; await d.evaluate(() => { dispatchEvent(new PointerEvent('pointerdown')); dispatchEvent(new Event('online')); }); await rutan(d, 'Välj spel'); await laddasOm(d, () => d.click('[data-v=konto]')); await klar(d); assert.deepStrictEqual(await spelet(d), iT);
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
    const s = await M.enhet(); await s.goto(M.bas); await igang(s); await spela(s, 2); await s.evaluate(() => sessionStorage.setItem('fiske-omladdad', JSON.stringify(['x', Date.now(), 1]))); await s.goto(M.med); await rutan(s, 'Välj ett lösenord');      // också när spelet just har laddat om sig självt
  },
  // profilen: byta namn, byta lösenord och ta bort kontot
  async profil(M) {
    const a = await M.enhet(), b = await M.enhet({ dator: true }), c = await M.enhet(); await konto(M, c, 'Morfar', 'makrill'); await konto(M, a); await spela(a, 2); await vantaPa(() => uppe(M, 'Farmor').pengar === 200, 'uppladdat'); await loggaIn(M, b); await klar(b); await b.evaluate(() => __dolj(true)); await rutan(a, 'Du spelar på din Linux-dator'); await laddasOm(a, () => tryck(a)); await klar(a);
    M.K.nere = true; await b.evaluate(() => __dolj(false)); const fore = await spelet(b); await spela(b, 1, 600); await b.evaluate(() => __dolj(true)); M.K.nere = false;      // datorn har spelat vidare utan nät
    await a.evaluate(() => { document.getElementById('idxProfil').click(); document.querySelector('.profil-byt').click(); document.querySelector('.profil-topp input').value = 'morfar'; document.querySelector('.profil-topp .profil-byt').click(); }); await a.waitForFunction(() => /upptaget/.test(document.querySelector('.profil-topp small').textContent));
    await a.evaluate(() => { document.querySelector('.profil-topp input').value = 'Farmor B'; document.querySelector('.profil-topp .profil-byt').click(); }); await a.waitForFunction(() => document.querySelector('.profil-topp h3') && SPEL.S.profil.namn === 'Farmor B'); await a.evaluate(() => document.querySelector('.profil .stang').click()); assert(uppe(M, 'Farmor B'));
    await a.evaluate(() => KONTO.kontot()); await a.click('[data-a=losen]'); await rutan(a, 'Byt lösenord'); await skriv(a, null, 'abc'); await tryck(a); await felet(a, /minst 4/); await skriv(a, null, 'nytt lösen'); await tryck(a); await a.waitForSelector(DORR, { state: 'detached' }); assert.deepStrictEqual((await M.K.konton.losenorden()).map(([, l]) => l), ['makrill', 'nytt lösen']);
    await vanta(1200); await b.evaluate(() => __dolj(false)); await rutan(b, 'Logga in'); assert.strictEqual(await pengar(b), fore.pengar + 100, 'spelet är kvar på den utloggade datorn'); assert.strictEqual(await b.inputValue('[name=namn]'), 'Farmor'); await skriv(b, 'Farmor B', 'abborre'); await tryck(b); await felet(b, /Fel/); await skriv(b, null, 'nytt lösen'); await tryck(b); await b.waitForFunction(() => window.KONTO && KONTO.klar && !document.querySelector('.konto'), null, { timeout: 40000 }); assert.strictEqual(await pengar(b), fore.pengar + 100, 'och det som spelades följer med'); assert.strictEqual(await b.evaluate(() => SPEL.S.profil.namn), 'Farmor B');
    await b.evaluate(() => KONTO.kontot()); await b.click('[data-a=bort]'); await rutan(b, 'Ta bort kontot?'); const kvar = await spelet(b); await tryck(b); await rutan(b, 'Välj ett lösenord'); assert.deepStrictEqual(M.K.konton.oversikt().konton.map(k => k.namn), ['Morfar']); assert.deepStrictEqual(await spelet(b), kvar, 'spelet är kvar'); await b.reload(); await rutan(b, 'Välj ett lösenord'); assert.deepStrictEqual(await spelet(b), kvar);
  },
  // Melvin loggar ut någon som spelar: det sista laddas upp, och inloggningen kommer direkt men inte mitt i ett kast. Den går inte att komma förbi, och inget försvinner
  async utkastad(M) {
    const s = await M.enhet(), k = M.K.konton, last = () => s.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); const m = document.elementFromPoint(innerWidth / 2, innerHeight - 30); return !!m.closest('.konto-skym'); }); await konto(M, s); await spela(s, 2); await vantaPa(() => uppe(M, 'Farmor').pengar === 200, 'uppladdat'); await vantaPa(() => s.evaluate(() => KONTO.lank), 'länken är öppen');
    await s.evaluate(() => { SPEL.S.pengar = 777; SPEL.spara(); __bat.fiske.fas = 'drillar'; __bat.fiske.t = 0; __bat.fiske.langd = 1e6; sessionStorage.setItem('fiske-omladdad', JSON.stringify(['x', Date.now(), 1])); }); const T = Date.now(); await k.skotsel({ gor: 'kontout', konto: 1 }); assert(Date.now() - T < 3000, 'servern väntar inte i onödan'); assert.strictEqual(uppe(M, 'Farmor').pengar, 777, 'det sista kom med');
    await vantaPa(() => s.evaluate(() => !KONTO.inloggad), 'spelet vet det'); await inteRuta(s, 1200); await spela(s, 1); const fore = await spelet(s); await s.evaluate(() => { __bat.fiske.fas = 'sitter'; }); await rutan(s, 'Logga in'); assert(await last()); assert(await s.evaluate(() => KONTO.vantar)); assert.strictEqual(await s.inputValue('[name=namn]'), 'Farmor');
    // omladdning, utan nät och en ny flik: fortfarande utloggad
    await s.reload(); await rutan(s, 'Logga in'); M.K.nere = true; await s.reload(); await rutan(s, 'Logga in'); await igang(s); await vanta(7000); assert(await last(), 'rutan är kvar när servern är nere'); await skriv(s, null, 'abborre'); await tryck(s); await felet(s, /nå servern/); assert.deepStrictEqual(await spelet(s), fore);
    M.K.nere = false; await skriv(s, null, 'abborre'); await tryck(s); await klar(s); assert.deepStrictEqual(await spelet(s), fore, 'allt är kvar'); await vantaPa(() => uppe(M, 'Farmor').pengar === 877, 'och det som hände efter utloggningen kommer med'); assert(!await s.evaluate(() => KONTO.vantar));
    // kontot tas bort i dashboarden: spelet är kvar, och man gör ett nytt
    await vantaPa(() => s.evaluate(() => KONTO.lank), 'länken är öppen igen'); await k.skotsel({ gor: 'kontobort', konto: 1 }); await rutan(s, 'Logga in'); await skriv(s, null, 'abborre'); await tryck(s); await felet(s, /inget konto som heter Farmor/); await fran(s); await skriv(s, 'Farmor', 'gösen'); await tryck(s); await klar(s); assert.strictEqual(uppe(M, 'Farmor').pengar, 877);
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
