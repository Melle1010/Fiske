// Kontrollerar att spelet laddar om till en ny version i lugna lägen och aldrig annars, och att inget sparat försvinner (prototyp/uppdatering.js).
// Kör: node test/uppdatering.js (behöver Playwright, tar ungefär två minuter). Väntetiderna är kortade här, reglerna är de riktiga.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { execFileSync } = require('child_process');
const rot = path.join(__dirname, '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fiske-version-')), vanta = ms => new Promise(r => setTimeout(r, ms));
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', webmanifest: 'application/json' };

// två versioner av spelet, gjorda precis som vid utläggningen
const V = [1, 2].map(n => {
  const mapp = path.join(tmp, 'v' + n); fs.cpSync(path.join(rot, 'prototyp'), mapp, { recursive: true });
  if (n === 2) fs.appendFileSync(path.join(mapp, 'app.js'), '\nwindow.__ny = true;\n');
  execFileSync('node', [path.join(__dirname, 'version.js'), mapp]); return { mapp, v: JSON.parse(fs.readFileSync(path.join(mapp, 'version.json'))).v };
});
assert.notStrictEqual(V[0].v, V[1].v);
{ // live.json och integritetspolicyn ger ingen ny version
  const m = path.join(tmp, 'v3'); fs.cpSync(path.join(rot, 'prototyp'), m, { recursive: true }); fs.appendFileSync(path.join(m, 'live.json'), '\n'); fs.appendFileSync(path.join(m, 'integritetspolicy.html'), '\n');
  execFileSync('node', [path.join(__dirname, 'version.js'), m]); assert.strictEqual(JSON.parse(fs.readFileSync(path.join(m, 'version.json'))).v, V[0].v);
}

// varje prov har en egen adress (/prov/...), en egen version och egna väntetider
const prov = {};
const server = http.createServer((q, s) => {
  const [, namn, ...resten] = q.url.split('?')[0].split('/'), P = prov[namn], fil = resten.join('/') || 'index.html'; if (!P) { s.writeHead(404); s.end(); return; }
  const navigering = q.headers['sec-fetch-dest'] === 'document' || q.headers['sec-fetch-mode'] === 'navigate';
  const n = fil === 'version.json' ? P.version : fil === 'index.html' && (navigering ? P.sidaVidStart : P.sida) || P.filer;
  let data; try { data = fs.readFileSync(path.join(V[n].mapp, fil)); } catch (e) { s.writeHead(404); s.end(); return; }
  if (fil === 'uppdatering.js') { data = String(data); for (const [k, ms] of Object.entries(P.tider)) { const nytt = data.replace(new RegExp(`\\b(${k} = )[\\d* e]+`), `$1${ms}`); assert.notStrictEqual(nytt, data, k); data = nytt; } }
  s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream', 'cache-control': 'max-age=600' }); s.end(data);
});

(async () => {
  await new Promise(r => server.listen(0, r)); const bas = `http://localhost:${server.address().port}/`;
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] }), fel = [];
  async function oppna(namn, tider = {}) {
    const P = prov[namn] = { version: 0, filer: 0, tider: { KOLLA: 700, LUGN: 1500, DOLD: 400, BORTA: 600, NYSS: 1500, ...tider }, lagg(n = 1) { P.version = P.filer = n; } };
    const c = await wb.newContext({ viewport: { width: 300, height: 480 } }), s = await c.newPage(); await require('./utan-slump.js')(s); P.s = s; P.laddat = 0;
    s.on('pageerror', e => fel.push(namn + ': ' + e.stack)); s.on('load', () => P.laddat++);
    await s.addInitScript(() => {
      let dold = sessionStorage.getItem('prov-dold') === '1'; Object.defineProperty(document, 'hidden', { get: () => dold });
      window.__dolj = d => { sessionStorage.setItem('prov-dold', d ? '1' : '0'); dold = d; document.dispatchEvent(new Event('visibilitychange')); };
      Element.prototype.requestFullscreen = async () => {};
      window.__tryck = () => { for (const t of ['pointerdown', 'pointerup']) dispatchEvent(new PointerEvent(t)); };
      document.addEventListener('DOMContentLoaded', () => { window.__bild = document.getElementById('omladdBild')?.src.length || 0; window.__pengar = document.getElementById('pengarTal').textContent; });
      window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 60);      // färre bilder per sekund, så att proven hinner med
    });
    await s.goto(bas + namn + '/'); await redo(s);
    await s.evaluate(() => { const S = window.SPEL.S; S.pengar = 4321; window.SPEL.geFisk({ sp: 'gadda', storlek: 'stor', look: 'guldig', orig: 'vild' }); window.SPEL.spara(); window.Platser.ringar.length = 0; });
    return P;
  }
  const redo = s => s.waitForFunction(() => window.__bat && window.__bat.redo && window.Uppdatering && window.POV3D && navigator.serviceWorker.controller, null, { timeout: 30000 });
  const ny = (P, langst = 15000) => P.s.waitForFunction(() => window.__ny && window.__bat && window.__bat.redo && window.Uppdatering, null, { timeout: langst });
  const inte = async (P, varfor, ms = 3500) => { const n = P.laddat; await vanta(ms); assert.strictEqual(P.laddat, n, 'laddade om ' + varfor); };
  const kvar = async P => { const S = await P.s.evaluate(() => { const S = window.SPEL.S; return [S.pengar, S.hink.length, S.hink[0].look, S.idx.gadda.antal]; }); assert.deepStrictEqual(S, [4321, 1, 'guldig', 1], 'det sparade spelet är detsamma'); };

  // åker båten vidare dit den var på väg, därifrån den var?
  const vidare = async (P, fore) => {
    await P.s.waitForFunction(() => window.__bat.mal, null, { timeout: 15000 }); const e = await P.s.evaluate(() => ({ mal: { ...window.__bat.mal }, x: window.__bat.bat.x, y: window.__bat.bat.y }));
    assert(Math.hypot(e.mal.x - fore.mal.x, e.mal.y - fore.mal.y) < 60, 'samma mål: ' + JSON.stringify([fore, e])); assert(Math.hypot(e.x - fore.mal.x, e.y - fore.mal.y) < Math.hypot(fore.x - fore.mal.x, fore.y - fore.mal.y) + 60, 'båten är inte längre bort än förut');
    await P.s.waitForFunction(p => Math.hypot(window.__bat.bat.x - p.x, window.__bat.bat.y - p.y) > 100, e, { timeout: 15000 });
  };
  const resa = P => P.s.evaluate(() => ({ mal: { ...window.__bat.mal }, x: window.__bat.bat.x, y: window.__bat.bat.y }));

  const PROV = {
    async stilla() {                               // båten ligger still
      const P = await oppna('stilla'), fore = await P.s.evaluate(() => ({ ...window.__bat.bat })); await inte(P, 'utan ny version', 2500);
      P.lagg(); await ny(P); await kvar(P); const efter = await P.s.evaluate(() => ({ ...window.__bat.bat })); assert(Math.hypot(fore.x - efter.x, fore.y - efter.y) < 2 && Math.abs(fore.h - efter.h) < .01, 'båten ligger kvar');
      assert.strictEqual(await P.s.evaluate(() => window.Uppdatering.version), V[1].v); await inte(P, 'igen fast versionen redan är den nya');
    },
    async ror() {                                  // spelaren styr med fingret, trycker, tittar på kort eller är i en annan flik
      const P = await oppna('ror'), s = P.s; await s.mouse.move(200, 200); await s.mouse.down(); await vanta(400); P.lagg(); await inte(P, 'medan fingret är nere'); await s.mouse.up();
      const klocka = setInterval(() => s.evaluate(() => window.__tryck()).catch(() => {}), 300); await inte(P, 'medan spelaren trycker');
      await s.click('#flikar [data-v=index]'); clearInterval(klocka); await inte(P, 'i en annan flik');
      await s.click('.profil-kort'); await s.waitForSelector('.profil'); await s.evaluate(() => document.querySelector('#flikar [data-v=bat]').click()); await inte(P, 'med profilen öppen', 2500);
      await s.evaluate(() => { const k = document.createElement('div'); k.className = 'omr-kort'; document.querySelector('.bat-scen').append(k); document.querySelector('.profil .stang').click(); }); await inte(P, 'med fiskekortet vid en bom öppet', 2500);
      await s.evaluate(() => document.querySelector('.omr-kort').remove()); await ny(P); await kvar(P);
    },
    async batfard() {                              // ute med båten: laddar om medan den åker, och den fortsätter till samma mål
      const P = await oppna('batfard'), s = P.s; await s.evaluate(() => { const B = window.__bat; B.akTill(B.bat.x + (B.bat.x > 7000 ? -5000 : 5000), B.bat.y); }); await s.waitForFunction(() => window.__bat.bat.v > 60); await s.evaluate(() => window.__tryck());
      const mal = await resa(P); assert(mal.mal.x, 'båten är på väg'); P.lagg(); let fore = mal; while (P.laddat < 2) { const nu = await resa(P).catch(() => null); if (nu && nu.mal.x) fore = nu; await vanta(100); if (!nu) break; }
      await ny(P, 30000); await vidare(P, fore); await kvar(P);
      const [bild, pengar] = await s.evaluate(() => [window.__bild, window.__pengar]); assert(bild > 5000, 'bilden från före omladdningen visades: ' + bild); assert.strictEqual(pengar.replace(/\D/g, ''), '4321');
      await s.waitForFunction(() => !document.getElementById('omladdBild')); assert.strictEqual(await s.evaluate(() => sessionStorage.getItem('fiske-bild') || sessionStorage.getItem('fiske-resa')), null); await inte(P, 'igen fast versionen redan är den nya', 2500);
    },
    async kastaSen() {                             // har man tryckt på Kasta medan båten åker ska gubben kasta, inte spelet laddas om
      const P = await oppna('kastaSen', { LUGN: 100, KOLLA: 200 }), s = P.s; await s.evaluate(() => { window.Haj.chans = window.Haj.morkChans = window.Haj.guldChans = 0; const B = window.__bat; B.akTill(B.bat.x + (B.bat.x > 7000 ? -5000 : 5000), B.bat.y); }); await s.waitForFunction(() => window.__bat.bat.v > 60);
      await s.evaluate(() => { document.getElementById('batKasta').click(); }); assert(await s.evaluate(() => window.__bat.kastarSnart)); P.lagg(); await s.waitForFunction(() => window.__bat.fiske.fas === 'vantar', null, { timeout: 30000 }); assert.strictEqual(P.laddat, 1);
    },
    async guldplats() {
      const P = await oppna('guldplats'); await P.s.evaluate(() => { const b = window.__bat.bat, q = window.Platser.prova('guld', 5); [b.x, b.y] = window.Kuster.punkt(q.S, q.c, 280); }); P.lagg(); await inte(P, 'på en guldplats'); await P.s.evaluate(() => { window.Platser.ringar.length = 0; }); await ny(P);
    },
    async fiske() {                                // hela kastet, från att gubben siktar till att kortet stängs och kameran har åkt ut
      const P = await oppna('fiske', { LUGN: 300, DOLD: 100 }), s = P.s; await s.evaluate(() => { window.Haj.chans = window.Haj.morkChans = window.Haj.guldChans = 0; window.__bat.kasta(); }); assert.notStrictEqual(await s.evaluate(() => window.__bat.fiske.fas), 'sitter'); P.lagg();
      await inte(P, 'medan flötet ligger i', 2500); await s.evaluate(() => window.__dolj(true)); await inte(P, 'i en annan app mitt i fisket', 1500); await s.evaluate(() => window.__dolj(false));
      await s.waitForFunction(() => { window.__bat.hugg(); return document.querySelector('#lager .fangst, #lager .skym [data-a]') || window.Fiske.upptagen; }, null, { timeout: 60000, polling: 100 });
      await inte(P, 'med fångstkortet öppet', 2500); await s.evaluate(() => window.__dolj(true)); await inte(P, 'i en annan app med fångstkortet öppet', 1500); await s.evaluate(() => window.__dolj(false));
      const n = await s.evaluate(() => window.SPEL.S.hink.length); assert.strictEqual(n, 1, 'fisken är inte sparad än, så här får spelet inte laddas om');
      const behall = '#lager [data-a=behall]'; await s.waitForFunction(b => document.querySelector(b)?.onclick, behall, { timeout: 30000 }); await s.evaluate(b => document.querySelector(b).click(), behall);
      await s.waitForFunction(() => !window.Fiske.upptagen && window.SPEL.S.hink.length === 2, null, { timeout: 30000 });
      await inte(P, 'medan gubben sitter kvar i 3D-vyn efter fångsten', 2000); await s.evaluate(() => window.__bat.avbrytVanta()); await ny(P, 40000); assert.strictEqual(await s.evaluate(() => window.SPEL.S.hink.length), 2, 'fångsten är kvar');
    },
    async dold() {                                 // en annan app: laddar om i bakgrunden, och man är kvar i samma flik
      const P = await oppna('dold', { LUGN: 6e5 }), s = P.s; await s.click('#flikar [data-v=hinken]'); P.lagg(); await inte(P, 'medan man tittar i hinken', 2000); await s.evaluate(() => window.__dolj(true)); await ny(P); await kvar(P);
      assert.strictEqual(await s.evaluate(() => document.querySelector('.vy.aktiv').id), 'vy-hinken'); await s.evaluate(() => window.__dolj(false)); await inte(P, 'igen när man kommer tillbaka');
    },
    async tillbaka() {                             // telefonen stoppade spelet i bakgrunden: laddar om när man kommer tillbaka
      const P = await oppna('tillbaka', { LUGN: 6e5, DOLD: 6e5 }), s = P.s; await s.evaluate(() => window.__dolj(true)); await vanta(900); P.lagg(); await s.evaluate(() => window.__dolj(false)); await ny(P); await kvar(P);
      const Q = await oppna('tillbaka2', { LUGN: 6e5, DOLD: 6e5 }); await Q.s.evaluate(() => window.__dolj(true)); await vanta(900); await Q.s.evaluate(() => { window.__dolj(false); window.__tryck(); }); await vanta(20); Q.lagg(); await inte(Q, 'fast spelaren hann trycka', 2500);
    },
    async halvvags() {                             // sidan är inte utlagd överallt än, och en omladdning som inte hjälper görs bara en gång
      const P = await oppna('halvvags'); P.version = 1; await inte(P, 'innan sidan är ny'); P.lagg(); await ny(P);
      const Q = await oppna('trasig'); Q.version = 1; Q.sida = 1; Q.sidaVidStart = 0; const n = Q.laddat; await vanta(9000); assert.strictEqual(Q.laddat, n + 1, 'bara ett försök'); await kvar(Q);
    },
    async utanNat() {
      const P = await oppna('utanNat', { LUGN: 2500 }); await P.s.evaluate(() => window.__tryck()); await vanta(100); P.lagg(); await vanta(1200); await P.s.context().setOffline(true); await inte(P, 'utan nät', 4000); await P.s.context().setOffline(false); await ny(P); await kvar(P);
    },
    async annatFonster() {                         // samma spel är öppet i två fönster: det nyaste sparade vinner alltid
      const P = await oppna('annatFonster', { LUGN: 6e5 }), s = P.s; await s.evaluate(() => { window.__dolj(true); const n = window.SPARNING.NYCKEL, S = JSON.parse(localStorage.getItem(n)); S.pengar = 99999; localStorage.setItem(n, JSON.stringify(S)); });
      P.lagg(); await ny(P); assert.strictEqual(await s.evaluate(() => window.SPEL.S.pengar), 99999);
    },
    async dashboarden() {                          // Melvin trycker på "Ladda om": samma lugna lägen, och bara en gång
      const P = await oppna('dashboarden'), s = P.s, ge = () => s.evaluate(() => window.Gavor.taEmot([{ id: 'gomladda1', t: Date.now(), typ: 'omladdning' }]));
      const klocka = setInterval(() => s.evaluate(() => window.__tryck()).catch(() => {}), 300); await ge(); await inte(P, 'medan spelaren rör spelet', 3000); clearInterval(klocka);
      const n = P.laddat; for (let i = 0; i < 40 && P.laddat === n; i++) await vanta(200); assert.strictEqual(P.laddat, n + 1); await redo(s); await kvar(P); await ge(); await inte(P, 'en gång till för samma knapptryck', 4000);
      assert.deepStrictEqual(await s.evaluate(() => window.SPEL.S.fatt), ['gomladda1']);
    },
  };
  const ko = Object.keys(PROV).filter(n => !process.argv[2] || process.argv.slice(2).includes(n)); let gick = true;
  await Promise.all([1, 2].map(async () => { for (let n; (n = ko.shift());) try { await PROV[n](); console.log('✓ ' + n); for (const k in prov) if (k.startsWith(n)) await prov[k].s.context().close(); } catch (e) {
    gick = false; const P = prov[n], lage = () => { const B = window.__bat; return JSON.stringify({ ny: window.__ny, version: window.Uppdatering?.version, provad: sessionStorage.getItem('fiske-omladdad'), mal: B?.mal, v: B?.bat.v, fas: B?.fiske.fas, zoomKvar: B?.zoomKvar, dold: document.hidden, hink: window.SPEL?.S.hink.length, pov: window.POV3D?.aktiv, kort: document.getElementById('lager')?.innerText, plats: B && window.Platser?.vid(B.bat.x, B.bat.y).niva }); };
    console.error('✗ ' + n + '\n', e, P && [P.laddat, await P.s.evaluate(lage).catch(e => e.message)]);
  } }));
  await wb.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true }); assert.deepStrictEqual(fel, []);
  if (!gick) process.exit(1); console.log('Spelet laddar om bara i lugna lägen.');
})();
