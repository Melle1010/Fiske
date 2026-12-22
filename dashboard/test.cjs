// Testar dashboarden mot servern på den egna datorn: "npx wrangler dev" i server/, sedan node test.cjs [mapp för skärmbilder]
// Cloudflare-kopplingen byts mot wranglers lokala API, som svarar på samma sätt. Två låtsasspelare är inne.
const { chromium } = require('playwright'), assert = require('assert'), path = require('path');
const API = 'http://127.0.0.1:8787/cdn-cgi/local/explorer/api', MAPP = process.argv[2];
const vanta = ms => new Promise(r => setTimeout(r, ms));
const cloudflare = { request: async ({ method, path: p, body }) => {
  const r = await fetch(API + p.replace('/accounts/x', ''), { method, headers: body && { 'content-type': 'application/json' }, body: body && JSON.stringify(body) }), j = await r.json();
  if (!j.success) throw new Error(JSON.stringify(j.errors)); return j;
} };
const NR = String(Date.now() % 1e4);        // servern minns borttagna bottar från förra gången
let felkod = null, anrop = 0;
async function kor(code) { anrop++; if (felkod) return { fel: { code: felkod, message: 'prov' } }; return { payload: await new Function('cloudflare', 'accountId', 'return (' + code + ')()')(cloudflare, 'x') }; }
const spelare = (namn, level, ...plats) => new Promise(ok => {
  const s = { stangd: 0, namn: new Map() }, koppla = () => { const ws = s.ws = new WebSocket('ws://127.0.0.1:8787/v1', { headers: { origin: 'https://melle1010.github.io' } });
    ws.onmessage = e => { try { const m = JSON.parse(e.data); if (Array.isArray(m)) for (const b of m[1]) if (b[7]) s.namn.set(b[0], b[7]); } catch (x) {} };
    ws.onopen = () => { ws.send(JSON.stringify([namn, level])); ws.send(JSON.stringify(plats)); ok(s); }; ws.onclose = () => s.stangd++; ws.onerror = () => {}; };
  s.koppla = koppla; koppla();
});
(async () => {
  await kor(`async () => { for (const k of [{ gor: 'inne', antal: 10 }]) await cloudflare.request({ method: 'POST', path: '/accounts/x/workflows/fiske-skotsel/instances', body: { params: JSON.stringify(k) } }); }`);
  const eva = await spelare('Gammelgäddan', 14, 11500, 13000, .4, 0, 1, 'plast'), kalle = await spelare('Elak Kalle', 6, 7000, 15500, 2, 190, 0, 'traeka');
  const wb = await chromium.launch(), fel = [];
  const oppna = async (o = {}) => {
    const c = await wb.newContext({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2, ...o }), s = await c.newPage();
    s.on('pageerror', e => fel.push(String(e))); s.on('console', m => m.type() === 'error' && !/net::|dashboard/.test(m.text()) && fel.push(m.text()));
    await s.exposeFunction('__kor', kor);
    await s.addInitScript(() => { window.claude = { use: async n => n === 'mcp' ? { callTool: async (a, b, i) => { const r = await window.__kor(i.code); if (r.fel) throw r.fel; return r; } } : null }; });
    await s.goto('file://' + path.join(__dirname, 'index.html')); return s;
  };
  const bild = (s, n, o) => MAPP && s.screenshot({ path: path.join(MAPP, n + '.png'), ...o });
  const s = global.sidan = await oppna(), summa = t => s.waitForFunction(t => document.getElementById('summa').textContent.includes(t), t, { timeout: 12000 });
  await summa('2 spelare och 10 bottar'); await vanta(1200); await bild(s, 'dator', { fullPage: true });
  const rad = n => s.locator('.rad', { hasText: n }), toast = async t => { await s.waitForFunction(t => { const e = document.getElementById('toast'); return !e.hidden && e.textContent.includes(t); }, t, { timeout: 8000 }); };
  assert.match(await rad('Gammelgäddan').innerText(), /Level 14 · Plastbåt · Storsjön/); assert.match(await rad('Elak Kalle').innerText(), /Hemsjön/);
  // en bott: byt namn, level, båt och sjöar
  await s.locator('#bottar .oppna').first().click(); await s.fill('#fNamn', 'Provbotten'); await s.fill('#fLevel', '30'); await s.selectOption('#fBat', 'snabb'); await bild(s, 'formular');
  await vanta(5600); assert.strictEqual(await s.inputValue('#fNamn'), 'Provbotten', 'formuläret ändras inte när läget hämtas');
  await s.click('.panel .knapp:has-text("Spara")'); await toast('Provbotten är sparad'); assert.match(await rad('Provbotten').innerText(), /Level 30 · Snabbåt/);
  await rad('Provbotten').locator('.oppna').click(); await s.fill('#fLevel', '99'); await s.click('.panel .knapp:has-text("Spara")'); await s.waitForSelector('.felet:has-text("mellan 1 och 33")'); await s.click('.panel .knapp:has-text("Avbryt")');
  await rad('Provbotten').locator('.vax input').click({ force: true }); await toast('Provbotten är avstängd'); assert.match(await rad('Provbotten').innerText(), /Avstängd/); await summa('10 bottar');
  await rad('Provbotten').locator('.vax input').click({ force: true }); await toast('Provbotten är på');
  // ny bott, ta bort, ångra
  await s.click('#ny'); await s.fill('#fNamn', '<b>Nisse' + NR); await s.click('.panel .knapp:has-text("Lägg till")'); await toast('är inne'); const n0 = await s.locator('#bottar .rad').count();
  await rad('bNisse' + NR).locator('.oppna').click(); await s.click('.panel .rod'); await toast('är borttagen'); assert.strictEqual(await s.locator('#bottar .rad').count(), n0 - 1); assert.strictEqual(await s.locator('.post:has-text("bNisse' + NR + '")').count(), 1);
  await s.click('#toast button'); await toast('Ångrat'); assert.strictEqual(await s.locator('#bottar .rad').count(), n0);
  await rad('bNisse' + NR).locator('.oppna').click(); await s.click('.panel .rod'); await toast('är borttagen');
  await s.click('#farre'); await s.click('#farre'); await toast('8 bottar'); await summa('8 bottar'); await s.click('#fler'); await s.click('#fler'); await toast('10 bottar');
  // en spelare: dölj namnet, visa igen, koppla bort, släpp in
  await rad('Elak Kalle').locator('.oppna').click(); await bild(s, 'spelare'); await s.click('.panel .knapp:has-text("Dölj namnet")'); await toast('dolt'); assert.match(await rad('Elak Kalle').innerText(), /Visas som Fiskare/);
  await vanta(600); assert([...eva.namn.values()].includes('Fiskare'), 'Gammelgäddan ser Fiskare');
  await rad('Elak Kalle').locator('.oppna').click(); await s.click('.panel .rod >> nth=0'); await toast('bortkopplad'); await summa('1 spelare och'); await vanta(400); assert.strictEqual(kalle.stangd, 1);
  await bild(s, 'ovrigt', { fullPage: true });
  await rad('Gammelgäddan').waitFor(); kalle.koppla(); await vanta(700); assert.strictEqual(kalle.stangd, 2, 'kommer inte in igen');
  await s.click('.post:has-text("Elak Kalle, till") button'); await toast('komma in igen'); await kalle.koppla(); await summa('2 spelare');
  await s.click('.post:has-text("Elak Kalle") button'); await toast('visas igen');
  // kartan öppnar raden
  await s.locator('.bat.spelare').first().click({ force: true }); assert.strictEqual(await s.locator('#spelare .panel').count(), 1);
  // fel: det senaste läget ligger kvar
  felkod = 'approval_required'; await s.click('#live', { force: true }); await s.click('#live', { force: true }); await s.waitForSelector('#fel:not([hidden])'); const a0 = anrop; await vanta(6000); assert.strictEqual(anrop, a0, 'frågar inte igen av sig själv'); assert((await s.locator('.rad').count()) > 10); await bild(s, 'fel');
  felkod = null; await s.click('#igen'); await s.waitForSelector('#fel', { state: 'hidden' });
  // mobil och mörkt
  for (const [n, o] of [['mobil', { viewport: { width: 390, height: 844 } }], ['mobil-morkt', { viewport: { width: 390, height: 844 }, colorScheme: 'dark' }], ['morkt', { colorScheme: 'dark' }], ['smal', { viewport: { width: 340, height: 700 } }]]) {
    const m = await oppna(o); await m.waitForFunction(() => document.querySelectorAll('.rad').length > 10, null, { timeout: 12000 }); await vanta(1200);
    if (n === 'mobil') { await m.locator('#bottar .oppna').first().click(); await vanta(300); }
    assert(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ' är för bred'); await bild(m, n, { fullPage: true }); await m.context().close();
  }
  eva.ws.close(); kalle.ws.close(); await summa('0 spelare och 0 bottar'); assert.match(await s.locator('.tomkarta').innerText(), /vilar/); await bild(s, 'tomt');
  assert.deepStrictEqual(fel, []); await wb.close(); console.log('Dashboarden fungerar.', anrop, 'anrop'); process.exit(0);
})().catch(async e => { console.error(e); if (MAPP && global.sidan) { console.error(await global.sidan.evaluate(() => [document.getElementById('toast').outerHTML, document.getElementById('felText').textContent, [...document.querySelectorAll('.felet')].map(x => x.textContent)])); await global.sidan.screenshot({ path: path.join(MAPP, 'trasig.png') }); } process.exit(1); });
