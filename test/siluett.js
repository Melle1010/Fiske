// Kontrollerar vilka fiskar som flyger upp som svarta siluetter med ett frågetecken (bat.js, pov3d.js): de som inte finns i indexet i världen man är i.
// Riktiga kast, med ett index per värld. Kör: node test/siluett.js (behöver Playwright, cirka en halv minut).
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  const s = await (await wb.newContext({ viewport: { width: 240, height: 400 }, serviceWorkers: 'block' })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
  await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));      // fisket är detsamma utan 3D-vyn, men går mycket fortare här
  await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; });
  const starta = async varld => {
    await s.goto(`http://localhost:${server.address().port}/${varld ? '?varld=' + varld : ''}`); await s.waitForFunction(() => window.Fiske && window.Haj && window.Saga && window.__bat && window.__bat.redo, null, { timeout: 30000 });
    await s.evaluate(() => {
      Fiske.vantetid = () => .2; Haj.slump = () => ''; Saga.slump = () => null; const slumpa = Fiske.rollCatch; Fiske.antalFiskar = () => window.arter.length;
      Fiske.rollCatch = (...a) => { const x = slumpa(...a); x.sp = window.arter[window.nr++]; return x; };
      Fiske.visaFangst = async f => { const e = SPEL.S.idx[f.sp] || (SPEL.S.idx[f.sp] = { antal: 0, tyngst: 0, bast: 0, forst: 1, storlek: {}, look: {}, orig: {}, bastF: null }); e.antal++; };      // räknas i indexet som på fångstkortet
    });
  };
  // ett kast med de här arterna på kroken -> vilka som är svarta
  const kast = arter => s.evaluate(async arter => {
    const b = window.__bat, f = b.fiske, tills = async k => { const t0 = Date.now(); while (!k()) { if (Date.now() - t0 > 15000) throw new Error('hände aldrig: ' + k + ' ' + f.fas); await new Promise(r => setTimeout(r, 10)); } };
    window.arter = arter; window.nr = 0; await tills(() => f.fas === 'sitter' || f.fas === 'ror'); b.kasta(); await tills(() => f.fas === 'napp'); b.hugg(); f.langd = .1;
    await tills(() => f.fas === 'upp'); const svar = Object.fromEntries(f.fangster.map(x => [x.f.sp, x.okand])); await tills(() => f.fas === 'sitter' && !f.fangst); return svar;
  }, arter);

  await starta(); const [a, b, c] = await s.evaluate(() => ARTER.slice(0, 3).map(x => x.id));
  assert.deepStrictEqual(await kast([a]), { [a]: true }, 'en ny art är svart');
  assert.deepStrictEqual(await kast([a]), { [a]: false }, 'när den finns i indexet har den nivåns färg');
  assert.deepStrictEqual(await kast([a, b, c]), { [a]: false, [b]: true, [c]: true }, 'flera på en gång: bara de nya är svarta');
  assert.deepStrictEqual(await kast([c, b]), { [c]: false, [b]: false });
  await starta('amazonas'); const [d] = await s.evaluate(() => ARTER.slice(0, 1).map(x => x.id));
  assert.deepStrictEqual(await kast([d]), { [d]: true }, 'varje värld har sitt eget index'); assert.deepStrictEqual(await kast([d]), { [d]: false });
  await wb.close(); server.close(); assert.deepStrictEqual(fel, []);
  console.log('Nya arter är svarta med ett frågetecken, resten har nivåns färg');
})().catch(e => { console.error(e); process.exit(1); });
