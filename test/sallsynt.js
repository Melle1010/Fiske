// Kontrollerar balansen för sällsynta fiskar (prototyp/sallsynt.js): att det fina är mycket ovanligare i ett nytt spel och blir vanligare för varje
// spö och bete, att gamla sparade spel har kvar exakt sina gamla chanser, att inget i butiken blir dyrare för dem som redan spelar och att
// balans/simulera.js räknar som spelet. Kör: node test/sallsynt.js (Playwright, cirka 20 s). Med --snabb körs bara det som inte behöver en webbläsare.
const assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm');
const rot = path.join(__dirname, '..', 'prototyp'), las = f => fs.readFileSync(path.join(rot, f), 'utf8');
const window = {}, ctx = vm.createContext({ window, addEventListener() {}, console }); for (const f of ['utrustning.js', 'sallsynt.js']) vm.runInContext(las(f), ctx);
const U = window.UTRUSTNING, Sa = window.Sallsynt, sist = l => l[l.length - 1], tur = (s, b) => s.sallsynt * b.sallsynt, KLASSER = Object.keys(Sa.BORJAN);

// kurvan: BORJAN med startutrustningen, som i tabellen med den bästa, och aldrig bakåt på vägen dit
const forst = Sa.chans(tur(U.spon[0], U.beten[0]), false), slut = Sa.chans(tur(sist(U.spon), sist(U.beten)), false);
for (const k of KLASSER) { assert(Math.abs(forst(k) - Sa.BORJAN[k]) < 1e-9); assert(Math.abs(slut(k) - 1) < 1e-9, k + ' ska vara som i tabellen i slutet'); assert(Sa.BORJAN[k] > 0 && Sa.BORJAN[k] < 1); }
for (const okand of ['vanlig', 'omojlig', 'v', null, undefined]) assert.strictEqual(forst(okand), 1, 'det vanliga och det nästan omöjliga ändras inte');
{ const steg = [...U.spon.map(s => tur(s, U.beten[0])), ...U.beten.map(b => tur(sist(U.spon), b))];
  for (const k of KLASSER) steg.reduce((fore, t) => { const nu = t * Sa.chans(t, false)(k); assert(nu >= fore, 'bättre utrustning ger aldrig sämre chans'); return nu; }, 0); }
// en annan värld med egna spön och beten får samma kurva, och en konstig lista stoppar inget
{ const V = { spon: [{ sallsynt: 1 }, { sallsynt: 2 }, { sallsynt: 6 }], beten: [{ sallsynt: 1 }] }; assert.strictEqual(Sa.framsteg(1, V), 0); assert.strictEqual(Sa.framsteg(6, V), 1); assert(Sa.framsteg(2, V) > .3 && Sa.framsteg(2, V) < .5); assert.strictEqual(Sa.framsteg(1, { spon: [{}], beten: [{}] }), 1); }
// oturen: inget händer de första fiskarna, sedan ökar turen, men aldrig hur mycket som helst
assert.deepStrictEqual([undefined, 0, 30].map(Sa.otur), [1, 1, 1]); assert(Sa.otur(40) > 1.5); assert.strictEqual(Sa.otur(1e6), Sa.OTUR.max);

// gamla och nya spel
const spel = S => { Sa.start(S); return Sa.gammal(S); }, abborre = { abborre: { antal: 1 } };
assert.strictEqual(spel({ idx: {} }), false, 'ett nytt spel'); assert.strictEqual(spel({ idx: abborre }), true, 'ett gammalt spel har kvar sina chanser'); assert.strictEqual(spel({ idx: abborre, balans: 2 }), false, 'ett nytt spel är nytt även nästa gång');
{ const S = { idx: abborre }; Sa.start(S); assert.deepStrictEqual(S, { idx: abborre }, 'inget skrivs i ett gammalt spel'); }
assert.deepStrictEqual(KLASSER.map(Sa.chans(1, true)), KLASSER.map(() => 1));

// priserna när balansen kom. Den som redan spelar ska aldrig märka att något blev dyrare
const PRISER = { glasfiber: 400, kastspo: 1500, haspel: 4500, kolfiber: 12000, havsspo: 30000, trolling: 60000, mastare: 140000, storm: 330000, guldspo: 700000, legend: 1600000, majs: 150, larver: 600, spinnare: 1800, fluga: 5000,
  nattkrypare: 9000, rakor: 16000, wobbler: 40000, pirk: 70000, sillbit: 160000, blackfisk: 350000, lysbete: 850000, plast: 6000, alu: 25000, snabb: 70000, fiskebat: 230000, lyx: 950000 };
for (const l of [U.spon, U.beten, U.batar]) l.forEach((x, i) => { assert(x.pris <= (PRISER[x.id] || 0), x.id + ' har blivit dyrare'); assert(!i || x.pris > l[i - 1].pris, x.id + ' ska kosta mer än den före'); });
const KORT = { skogstjarnen: 250, storsjon: 2000, myrtjarnen: 8000, langsjon: 20000, fjallsjon: 60000, skargarden: 120000, havet: 390000 };
for (const [id, kr] of Object.entries(KORT)) assert(+new RegExp(`id: '${id}'.*?kr: (\\d+)`).exec(las('omraden.js'))[1] <= kr, id + ' har blivit dyrare');
if (process.argv.includes('--snabb')) { console.log('Sällsyntheten är som den ska (utan webbläsaren).'); return; }

const { chromium } = require('playwright'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna(spar) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 760 }, serviceWorkers: 'block' })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    if (spar) await s.addInitScript(spar => { if (!localStorage.getItem('fiske-prototyp-v1')) localStorage.setItem('fiske-prototyp-v1', JSON.stringify(spar)); }, spar);
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Samlingar && window.__bat && window.__bat.redo && window.LIVE, null, { timeout: 30000 }); await s.click('#flikar [data-v=hinken]'); return s;
  }
  // andelen "Sällsynt fångst!" eller bättre i Hemsjön, utan event och utan otur
  const andel = (s, spo, bete, plats, n = 20000) => s.evaluate(([spo, bete, plats, n]) => {
    LIVE.mer = () => 1; LIVE.tur = () => 1; const om = { id: 'hemsjon', varde: 1, lista: OMRADEN.find(o => o.id === 'hemsjon').lista }; let k = 0, tur = 0, konstig = 0;
    for (let i = 0; i < n; i++) { Fiske.S.otur = 0; const f = Fiske.rollCatch(om, spo, bete, plats); k += Fiske.niva(f) >= 2; tur += Fiske.SP[f.sp].r !== 'v'; konstig += !(f.pris > 0 && f.kg > 0); } return [k / n, tur / n, konstig]; }, [spo, bete, plats, n]);
  const post = { antal: 2, tyngst: 1, bast: 9, forst: 1000, storlek: { normal: 1 }, look: { vanlig: 1 }, orig: { vanlig: 1 }, bastF: null };
  const gammalt = { pengar: 5000, hink: [{ uid: 1, sp: 'abborre', storlek: 'stor', look: 'guldig', orig: 'vild', kg: 1.4, pris: 95, t: 1 }], idx: { abborre: post, mort: post }, kombo: {}, uid: 5, utr: { ager: ['bambu', 'glasfiber', 'mask', 'traeka'], spo: 'glasfiber', bete: 'mask', bat: 'traeka' } };
  const [ny, gam] = await Promise.all([oppna(), oppna(gammalt)]);

  const [nyB, nyS, nyG, gamB, gamS] = await Promise.all([andel(ny, 'bambu', 'mask'), andel(ny, 'legend', 'lysbete'), andel(ny, 'bambu', 'mask', { niva: 'guld', tur: 3.8, storlek: 2.02, napp: 1.77 }), andel(gam, 'bambu', 'mask'), andel(gam, 'legend', 'lysbete')]);
  for (const x of [nyB, nyS, nyG, gamB, gamS]) assert.strictEqual(x[2], 0);
  assert(nyB[0] > .02 && nyB[0] < .06, 'nytt spel, början: ' + nyB); assert(gamB[0] > .24 && gamB[0] < .31, 'gammalt spel, början: ' + gamB); assert(nyB[1] < gamB[1], 'färre ovanliga arter i början');
  assert(Math.abs(nyS[0] - gamS[0]) < .015, `lika i slutet: ${nyS} och ${gamS}`); assert(nyG[0] > nyB[0] * 3, 'guldplatser är mycket bättre redan i början: ' + nyG);
  // ett kustområde ger sin egenskap mer sällan i ett nytt spel än i ett gammalt, men mycket oftare än vanligt vatten
  { const viken = s => s.evaluate(() => { const x = Kuster.SORTER.glittrig, om = { id: 'hemsjon', varde: 1, lista: OMRADEN.find(o => o.id === 'hemsjon').lista }, del = kust => { let k = 0; for (let i = 0; i < 8000; i++) { Fiske.S.otur = 0; k += Fiske.rollCatch(om, 'bambu', 'mask', { niva: 'x', tur: 1, storlek: 1, napp: 1, kust }).look === 'glittrig'; } return k / 8000; }; return [del({ grupp: x.grupp, ger: x.ger, andel: x.andel }), del(null)]; });
    const [n, g] = await Promise.all([viken(ny), viken(gam)]); assert(n[0] > n[1] * 10 && n[0] > .1 && n[0] < g[0] * .6, `Glitterviken: nytt ${n}, gammalt ${g}`); }
  // spelet och simuleringen räknar lika
  { const kod = fs.readFileSync(path.join(__dirname, '..', 'balans', 'simulera.js'), 'utf8').split('const N = +process.argv')[0], sim = (GAMMAL, spo, bete) => { const f = new Function('require', '__dirname', 'process', 'console', kod + `; let k = 0; const om = K.OMRADEN[0], s = U.SPON.find(x => x.id === '${spo}'), b = U.BETEN.find(x => x.id === '${bete}'); for (let i = 0; i < 20000; i++) k += fanga(om, s, b, PL.vanlig).n >= 2; return k / 20000;`); return f(require, path.join(__dirname, '..', 'balans'), { env: { KUST: '0', ...(GAMMAL && { GAMMAL: '1' }) }, argv: [] }, console); };
    for (const [spo, bete, g, app] of [['bambu', 'mask', false, nyB], ['bambu', 'mask', true, gamB], ['legend', 'lysbete', false, nyS]]) { const x = sim(g, spo, bete); assert(Math.abs(x - app[0]) < .015, `${spo}, gammal ${g}: simuleringen ${x}, spelet ${app[0]}`); } }

  // det gamla spelet är orört: pengar, hinken, värdet på fisken, utrustningen. Och det nya minns att det är nytt
  const g = await gam.evaluate(() => { Fiske.spara(); return JSON.parse(localStorage.getItem('fiske-prototyp-v1')); }); assert.deepStrictEqual([g.pengar, g.hink.length, g.hink[0].pris, g.utr.spo, g.balans, Object.keys(g.idx).length], [5000, 1, 95, 'glasfiber', undefined, 2]);
  const kort = async (s, f) => { await s.evaluate(f => { Fiske.visaFangst({ uid: 99, kg: 1, t: 1, omrade: 'hemsjon', ...f }); }, f); await s.waitForFunction(() => document.querySelector('#lager [data-a=behall]')?.onclick, null, { timeout: 15000 }); await s.evaluate(() => document.querySelector('#lager [data-a=behall]').click()); await s.waitForFunction(() => !Fiske.upptagen, null, { timeout: 8000 }); return s.evaluate(() => Fiske.S.otur); };
  await ny.evaluate(() => { Fiske.S.otur = 30; }); const vanlig = { sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', pris: 8 };
  assert.strictEqual(await kort(ny, vanlig), 31, 'en vanlig fisk räknas'); assert.strictEqual(await kort(ny, { ...vanlig, look: 'guldig', pris: 40 }), 0, 'en sällsynt nollställer');
  await ny.reload(); await ny.waitForFunction(() => window.Fiske); assert.deepStrictEqual(await ny.evaluate(() => [Fiske.S.balans, Object.keys(Fiske.S.idx).length, Fiske.S.otur]), [2, 1, 0], 'nytt spel efter omladdning');
  // Melvin låter en gammal spelare börja om från noll: då är spelet nytt. Tas det gamla spelet tillbaka har det kvar sina gamla chanser
  const lage = () => gam.waitForFunction(() => window.Fiske && window.PROFIL && Fiske.S.profil && Fiske.S.profil.id).then(() => gam.evaluate(() => [Fiske.S.balans, Object.keys(Fiske.S.idx).length])); await lage();
  await Promise.all([gam.waitForNavigation(), gam.evaluate(() => { Fiske.S.fatt = []; SPARNING.borjaOm(Fiske.S, true); })]); assert.deepStrictEqual(await lage(), [2, 0], 'börjar om');
  await Promise.all([gam.waitForNavigation(), gam.evaluate(() => { SPARNING.taTillbaka({ ...Fiske.S, fatt: [] }); })]); assert.deepStrictEqual(await lage(), [undefined, 2], 'det gamla tillbaka');
  assert.deepStrictEqual(fel, []); console.log(`Sällsyntheten är som den ska. Sällsynt eller bättre: nytt spel ${(nyB[0] * 100).toFixed(1)} % i början och ${(nyS[0] * 100).toFixed(0)} % i slutet, gammalt spel ${(gamB[0] * 100).toFixed(0)} % och ${(gamS[0] * 100).toFixed(0)} %.`);
  await wb.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
