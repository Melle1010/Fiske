// Testar dashboarden mot servern på den egna datorn: "npx wrangler dev" i server/, sedan node test.cjs [mapp för skärmbilder]
// Cloudflare-kopplingen byts mot wranglers lokala API, som svarar på samma sätt. Låtsasspelarna pratar med servern som spelet gör (online.js och gavor.js).
const { chromium } = require('playwright'), assert = require('assert'), path = require('path');
const API = 'http://127.0.0.1:8787/cdn-cgi/local/explorer/api', MAPP = process.argv[2];
const vanta = ms => new Promise(r => setTimeout(r, ms));
const cloudflare = { request: async ({ method, path: p, body }) => {
  const r = await fetch(API + p.replace('/accounts/x', ''), { method, headers: body && { 'content-type': 'application/json' }, body: body && JSON.stringify(body) }), j = await r.json();
  if (!j.success) throw new Error(JSON.stringify(j.errors)); return j;
} };
const NR = String(Date.now() % 1e4);        // servern minns borttagna bottar och spelare från förra gången
let felkod = null, anrop = 0;
async function kor(code) { anrop++; if (felkod) return { fel: { code: felkod, message: 'prov' } }; return { payload: await new Function('cloudflare', 'accountId', 'return (' + code + ')()')(cloudflare, 'x') }; }
const nu = Date.now(), ID = n => String(n).padStart(20, 'dashtest');
const f = (sp, storlek, look, orig, kg, pris, t) => [sp, storlek, look, orig, kg, pris, ...(t ? [nu - t * 60e3] : [])];
const jag = (n, namn, o = {}) => ({ id: ID(n), namn, level: 5, xp: 700, start: nu - 3 * 864e5, pengar: 1234, tid: 3600, spo: 'bambu', bete: 'mask', bat: 'traeka', omr: ['hemsjon'], kg: 12, kombo: 3, kassa: 0, tjanat: 0, hinkN: 1, hinkV: 80,
  hink: [f('abborre', 'stor', 'mork', 'vild', 1.2, 80)], akv: [], idx: [['abborre', 7, 1.2, 80, nu - 2 * 864e5], ['gadda', 3, 4, 90, nu - 864e5]], nya: [f('abborre', 'stor', 'mork', 'vild', 1.2, 80, 5)], event: [], ...o });
// plats = [x, y, h, v, f, båt], rapport = det spelet berättar (null = en äldre version av spelet)
const spelare = (namn, level, plats, rapport) => new Promise(ok => {
  const s = { stangd: 0, platser: new Map(), namn: new Map(), gavor: [], ta: true, rapport }, koppla = () => { const ws = s.ws = new WebSocket('ws://127.0.0.1:8787/v1', { headers: { origin: 'https://melle1010.github.io' } });
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (Array.isArray(m)) for (const b of m[1] || []) if (b[7]) s.namn.set(b[0], b[7]); if (m.platser) { if (m.allt) s.platser.clear(); for (const p of m.platser) s.platser.set(p[0], p); } if (m.gava && s.ta) { s.gavor.push(...m.gava); ws.send(JSON.stringify({ fatt: m.gava.map(g => g.id) })); } };
    ws.onopen = () => { ws.send(JSON.stringify([namn, level])); ws.send(JSON.stringify(plats)); if (rapport) ws.send(JSON.stringify({ jag: s.rapport })); ok(s); }; ws.onclose = () => s.stangd++; ws.onerror = () => {}; };
  s.koppla = koppla; koppla();
});
(async () => {
  await kor(`async () => { for (const k of [{ gor: 'inne', antal: 10 }, { gor: 'pass', min: 12, max: 40 }, { gor: 'dygn', timmar: 3 }]) await cloudflare.request({ method: 'POST', path: '/accounts/x/workflows/fiske-skotsel/instances', body: { params: JSON.stringify(k) } }); }`);
  for (const [n, namn, o] of [[3, 'Snabbmört 41', { level: 3, xp: 180, pengar: 210, tid: 900 }], [4, 'Farfar Bo', { level: 22, xp: 12000, pengar: 48200, tid: 41000, bat: 'alu', spo: 'kastspo', omr: ['hemsjon', 'skogstjarnen', 'storsjon', 'myrtjarnen'] }], [5, 'Lugngös88', { level: 11, xp: 2900, pengar: 5400, tid: 9100, bat: 'plast' }]]) { const p = await spelare(namn, o.level, [6500 + n * 700, 15000, 0, 0, 0, o.bat || 'traeka'], jag(n, namn, o)); await vanta(150); p.ws.close(); }
  const eva = await spelare('Gammelgäddan', 14, [11500, 13000, .4, 0, 1, 'plast'], jag(1, 'Gammelgäddan', { level: 14, xp: 4700, pengar: 18450, tid: 22300, bat: 'plast', spo: 'kastspo', omr: ['hemsjon', 'skogstjarnen', 'storsjon'], kg: 612.4, kombo: 88, kassa: 340, tjanat: 5100, hinkN: 3, hinkV: 2410,
    hink: [f('gadda', 'gigantisk', 'guldig', 'vild', 14.2, 2100), f('abborre', 'normal', 'vanlig', 'vanlig', .4, 30), f('lax', 'stor', 'silvrig', 'djuphavs', 6.1, 280)], akv: [f('gadda', 'kolossal', 'diamant', 'kunglig', 19.8, 9200)],
    idx: [['abborre', 120, 1.9, 210, nu - 3 * 864e5], ['gadda', 41, 19.8, 9200, nu - 2 * 864e5], ['lax', 6, 7.2, 410, nu - 864e5]], nya: [f('gadda', 'gigantisk', 'guldig', 'vild', 14.2, 2100, 4), f('abborre', 'normal', 'vanlig', 'vanlig', .4, 30, 9), f('lax', 'stor', 'silvrig', 'djuphavs', 6.1, 280, 31)] }));
  const kalle = await spelare('Elak Kalle', 6, [9400, 13800, 2, 190, 0, 'traeka'], jag(2, 'Elak Kalle', { level: 6 })), gammal = await spelare('Gammal Version', 9, [8000, 14500, 1, 0, 0, 'traeka']);
  const wb = await chromium.launch(), fel = [];
  const oppna = async (o = {}, hash = '') => {
    const c = await wb.newContext({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2, ...o }), s = await c.newPage();
    s.on('pageerror', e => fel.push(String(e.stack))); s.on('console', m => m.type() === 'error' && !/net::|dashboard/.test(m.text()) && fel.push(m.text()));
    await s.exposeFunction('__kor', kor);
    await s.addInitScript(() => { window.claude = { use: async n => n === 'mcp' ? { callTool: async (a, b, i) => { const r = await window.__kor(i.code); if (r.fel) throw r.fel; return r; } } : null }; });
    await s.goto('file://' + path.join(__dirname, 'index.html') + hash); return s;
  };
  const bild = (s, n, o) => MAPP && s.screenshot({ path: path.join(MAPP, n + '.png'), ...o });
  const s = global.sidan = await oppna();
  const text = t => s.waitForFunction(t => document.getElementById('vy').innerText.includes(t), t, { timeout: 15000 }), svar = t => s.waitForFunction(t => document.getElementById('svar').textContent.includes(t), t, { timeout: 8000 });
  const rad = n => s.locator('#vy tbody tr', { hasText: n }), faltrad = n => s.locator('.rad', { has: s.locator(`:scope > b:text-is("${n}"), :scope > label:text-is("${n}")`) }), uppg = async n => s.locator('.uppg tr', { has: s.locator(`th:text-is("${n}")`) }).locator('td').innerText();
  const tryck = (n, k) => faltrad(n).getByRole('button', { name: k, exact: true }).click(), ga = async h => { await s.evaluate(h => { location.hash = h; }, h); };

  // ---------- listan över spelare ----------
  await text('3 inne nu.'); await rad('Farfar Bo').waitFor(); await vanta(300); await bild(s, 'spelare', { fullPage: true });
  assert.match(await rad('Gammelgäddan').innerText(), /Väntar på napp\s+14\s+18\s450 kr\s+Plastbåt\s+Storsjön/); assert.match(await rad('Farfar Bo').innerText(), /Utloggad/); assert(await rad('Gammal Version').locator('input').isDisabled(), 'en äldre version går inte att ge något');
  await s.locator('th button', { hasText: 'Pengar' }).click(); assert.match(await s.locator('#vy tbody tr').first().innerText(), /Farfar Bo/); await s.locator('th button', { hasText: 'Pengar' }).click(); assert.strictEqual(await s.locator('th[aria-sort=ascending]').innerText(), 'Pengar');
  await s.fill('#sok', 'farfar'); await s.keyboard.press('Enter'); await s.waitForFunction(() => document.querySelectorAll('#vy tbody tr').length === 1); await s.getByRole('button', { name: 'Visa alla' }).click(); await rad('Lugngös88').waitFor();
  // ge till flera
  await tryck('Pengar', 'Ge'); await svar('Markera minst en');
  await rad('Farfar Bo').locator('input').check(); await rad('Lugngös88').locator('input').check(); await text('2 markerade'); await s.fill('#mKr', '500'); await tryck('Pengar', 'Ge'); await svar('Skickat till 2 spelare');
  await rad('Farfar Bo').locator('a').click(); await text('Väntar på att komma fram'); assert.match(await s.locator('table', { hasText: 'Väntar på' }).last().innerText(), /500 kr/);
  await s.getByRole('button', { name: 'Ta tillbaka' }).first().click(); await svar('Tillbakatagen'); await vanta(100); await bild(s, 'utloggad');

  // ---------- en spelare ----------
  await ga('spelare'); await rad('Gammelgäddan').locator('a').click(); await s.waitForSelector('h2:has-text("Gammelgäddan")'); await text('Senaste fångsterna');
  assert.strictEqual((await uppg('Pengar')).replace(/\s/g, ' '), '18 450 kr'); assert.match(await uppg('Level'), /14 \(4\s700 xp, 550 till nästa\)/); assert.strictEqual(await uppg('Spö'), 'Kastspö med rulle'); assert.strictEqual(await uppg('Öppna områden'), 'Hemsjön, Skogstjärnen, Storsjön'); assert.match(await uppg('Arter'), /^3 av \d+$/);
  await text('Gigantisk guldig vild gädda'); assert(!(await s.locator('#gSak').innerText()).includes('Plastbåt'), 'bara bättre båtar'); assert(!(await s.locator('#gOmr').innerText()).includes('Storsjön'), 'bara stängda områden');
  await bild(s, 'spelaren', { fullPage: true });
  eva.ta = false; await s.fill('#gKr', '2500'); await tryck('Pengar', 'Ge'); await svar('Skickat till Gammelgäddan'); await text('Väntar på att komma fram'); assert.strictEqual(await s.inputValue('#gKr'), '2500');
  await vanta(5600); assert.strictEqual(await s.inputValue('#gKr'), '2500', 'formuläret ändras inte när läget hämtas');
  await s.fill('#gKr', '-5'); await tryck('Pengar', 'Ge'); await s.waitForSelector('#svar.rod');
  eva.ta = true; eva.ws.close(); await vanta(200); await eva.koppla(); await text('Har kommit fram'); assert.deepStrictEqual(eva.gavor.map(g => [g.typ, g.antal]), [['pengar', 2500]]);
  await s.selectOption('#gSak', { label: await s.locator('#gSak option').first().innerText() }); await tryck('Utrustning', 'Ge'); await svar('Skickat'); await s.selectOption('#gOmr', 'langsjon'); await tryck('Område', 'Öppna'); await svar('Skickat');
  await s.selectOption('#gArt', 'gadda'); await s.selectOption('#gLo', 'guldig'); await tryck('Fisk', 'Ge'); await svar('Skickat'); await tryck('Extra tur', 'Ge'); await tryck('Rabatt på båtar', 'Ge'); await s.fill('#sNamn', 'Nya Evert'); await tryck('Byt namn', 'Byt'); await svar('Namnet byts'); await s.waitForFunction(() => document.getElementById('sNamn').value === '');
  await s.locator('.kan').click({ position: { x: 150, y: 200 } }); await s.click('#gFlytta'); await svar('Båten flyttas'); for (let i = 0; i < 30 && eva.gavor.length < 8; i++) await vanta(200);
  assert.deepStrictEqual(eva.gavor.map(g => g.typ), ['pengar', 'sak', 'omrade', 'fisk', 'tur', 'rea', 'namn', 'flytta']); assert.deepStrictEqual([eva.gavor[3].sp, eva.gavor[3].look, eva.gavor[4].procent, eva.gavor[5].minuter], ['gadda', 'guldig', 50, 60]);
  // ladda om spelet: bara den som är inne
  await tryck('Ladda om spelet', 'Ladda om'); await svar('nästa lugna stund'); for (let i = 0; i < 30 && eva.gavor.length < 9; i++) await vanta(200); assert.strictEqual(eva.gavor[8].typ, 'omladdning'); await text('Omladdning av spelet');
  await ga('spelare'); await rad('Farfar Bo').locator('a').click(); await text('Går bara när spelaren är inne'); assert(await faltrad('Ladda om spelet').getByRole('button').isDisabled());
  // anteckning, dölj, koppla bort, släpp in
  await ga('spelare'); await rad('Elak Kalle').locator('a').click(); await s.waitForSelector('h2:has-text("Elak Kalle")'); await s.fill('#sAnt', '<b>Håll koll'); await tryck('Anteckning', 'Spara anteckning'); await svar('sparad'); assert.strictEqual(await uppg('Anteckning'), '<b>Håll koll');
  await tryck('Namnet för andra', 'Dölj namnet'); await svar('dolt'); await vanta(600); assert([...eva.namn.values()].includes('Fiskare') && [...eva.namn.values()].filter(n => n === 'Elak Kalle').length === 0, 'andra ser Fiskare');
  await s.selectOption('#sTid', ''); await tryck('Koppla bort', 'Koppla bort'); await svar('bortkopplad'); await text('Bortkopplad tills vidare'); await vanta(300); assert.strictEqual(kalle.stangd, 1); await bild(s, 'bortkopplad', { fullPage: true });
  kalle.koppla(); await vanta(700); assert.strictEqual(kalle.stangd, 2, 'kommer inte in igen'); await tryck('Koppla bort', 'Släpp in'); await svar('komma in igen'); await kalle.koppla(); await text('Inne i'); await tryck('Namnet för andra', 'Visa namnet'); await svar('visas igen');
  // ta bort ur registret, med en fråga först
  await ga('spelare'); await rad('Snabbmört 41').locator('a').click(); await tryck('Ta bort', 'Ta bort ur registret'); await tryck('Ta bort', 'Nej'); await tryck('Ta bort', 'Ta bort ur registret'); await tryck('Ta bort', 'Ja'); await s.waitForFunction(() => location.hash === '#spelare'); await rad('Farfar Bo').waitFor(); await vanta(1500); assert.strictEqual(await rad('Snabbmört 41').count(), 0);
  await ga('spelare-99999'); await text('finns inte i registret');
  // en äldre version av spelet: dölj, koppla bort hela nätet
  await ga('spelare'); await rad('Gammal Version').locator('a').click(); await text('äldre version'); await tryck('Namnet för andra', 'Dölj namnet'); await svar('dolt'); await tryck('Koppla bort', 'Koppla bort'); await svar('bortkopplad'); await text('inte inne längre'); assert.strictEqual(gammal.stangd, 1);
  await ga('spelare'); await text('Bortkopplade nätverk'); await s.locator('.rad', { hasText: 'Gammal Version, till' }).getByRole('button').click(); await svar('komma in igen'); await s.locator('.rad', { hasText: 'Gammal Version' }).getByRole('button', { name: 'Visa igen' }).click(); await svar('visas igen');
  eva.ws.close(); kalle.ws.close(); await vanta(300); eva.stangd = 0; await eva.koppla(); await kalle.koppla();

  // ---------- bottar ----------
  await ga('bottar'); await text('10 inne nu'); await bild(s, 'bottar', { fullPage: true });
  await s.locator('#vy tbody tr a').nth(1).click(); await s.waitForSelector('#bNamn'); const bott = await s.evaluate(() => location.hash); await s.fill('#bNamn', 'Provbotten'); await s.fill('#bLevel', '30'); await s.selectOption('#bBat', 'snabb'); await s.fill('#bKast1', '2'); await s.fill('#bKast2', '9'); await s.fill('#bPaus', '10');
  await vanta(5600); assert.strictEqual(await s.inputValue('#bNamn'), 'Provbotten', 'formuläret ändras inte när läget hämtas'); await bild(s, 'botten', { fullPage: true });
  await tryck_spara(); await svar('Sparat'); await s.waitForSelector('h2:has-text("Provbotten")'); assert.match(await uppg('Level'), /^30 /); assert.strictEqual(await uppg('Båt'), 'Snabbåt'); await tryck_spara(); await svar('Inget är ändrat');
  await s.fill('#bLevel', '99'); await tryck_spara(); await svar('mellan 1 och 33'); await s.fill('#bLevel', '30');
  await tryck('På eller av', 'Slå av'); await svar('avstängd'); await tryck('På eller av', 'Slå på'); await svar('är på'); await text('Inne. '); await tryck('Logga in eller ut nu', 'Logga ut'); await svar('utloggad'); await tryck('Logga in eller ut nu', 'Logga in'); await svar('inloggad');
  await s.locator('.kan').click({ position: { x: 120, y: 215 } }); await s.click('#bFlytta'); await svar('närmaste fiskeställe'); await tryck('Återställ', 'Ta bort alla ändringar'); await tryck('Återställ', 'Ja'); await svar('återställd'); await s.waitForFunction(() => document.getElementById('bNamn').value !== 'Provbotten');
  await s.locator('.kan').waitFor(); assert.strictEqual(await s.evaluate(() => location.hash), bott);
  // ny bott, ta bort, ta tillbaka
  await ga('nybott'); await s.getByRole('button', { name: 'Föreslå' }).click(); assert.match(await s.inputValue('#bNamn'), /^\S+\d+$/); await s.fill('#bNamn', '<b>Nisse' + NR); await s.getByRole('button', { name: 'Lägg till' }).click(); await s.waitForSelector(`h2:has-text("bNisse${NR}")`);
  await tryck('Ta bort', 'Ta bort botten'); await svar('borttagen'); await text('Borttagna bottar'); assert.strictEqual(await rad('bNisse' + NR).count(), 0); await s.locator('.rad', { hasText: 'bNisse' + NR }).getByRole('button').click(); await svar('är tillbaka'); await rad('bNisse' + NR).waitFor();
  await s.getByRole('button', { name: 'Slå av' }).click(); await svar('Markera minst en bott'); await rad('bNisse' + NR).locator('input').check(); await s.getByRole('button', { name: 'Slå av' }).click(); await svar('avstängda'); assert.match(await rad('bNisse' + NR).innerText(), /Avstängd/); await text('0 markerade');
  await rad('bNisse' + NR).locator('input').check(); await s.getByRole('button', { name: 'Ta bort', exact: true }).click(); await svar('borttagna');
  await s.fill('#bInne', '8'); await tryck('Inne samtidigt', 'Spara'); await svar('Sparat'); await text('8 inne nu'); await s.fill('#bInne', '10'); await tryck('Inne samtidigt', 'Spara'); await text('10 inne nu'); await s.fill('#bMin', '50'); await tryck('Loggar ut efter', 'Spara'); await svar('det minsta först'); await s.fill('#bDygn', '2.5'); await tryck('När ingen spelar', 'Spara'); await svar('Sparat');

  // ---------- kartan och loggen ----------
  await ga('karta'); await s.waitForSelector('.bat.spelare'); await vanta(400); await bild(s, 'karta'); assert.strictEqual(await s.locator('.bat.spelare').count(), 2); assert.strictEqual(await s.locator('.bat.bott').count(), 10); await s.locator('.bat.spelare').first().click({ force: true }); await s.waitForSelector('h2:has-text("Spelare nr")');
  // guld- och diamantplatserna: egna hamnar på vattnet, kommer fram till spelarna och går att ta bort
  await ga('karta'); await s.waitForSelector('.bat.guld'); assert(await s.locator('.bat.guld').count() > 5); await ga('platser'); await text('Inga av dem är dina egna'); const antalP = await s.locator('#vy tbody tr').count(); assert.strictEqual(await s.locator('.kan .guld, .kan .diamant').count(), antalP); assert(await s.getByRole('button', { name: 'Lägg ut' }).isDisabled());
  eva.platser.clear(); await s.selectOption('#pTyp', 'diamant'); await s.fill('#pAntal', '7'); await s.fill('#pMin', '90'); await s.locator('.kan').click({ position: { x: 225, y: 490 } }); await text('Vald plats: Hemsjön'); await bild(s, 'platser', { fullPage: true });
  await s.getByRole('button', { name: 'Lägg ut' }).click(); await svar('Diamantplatsen är utlagd'); await text('1 av dem är din egen'); assert.match(await rad('Ta bort').innerText(), /Diamant\s+Hemsjön\s+7\s+1 h (29|30) min/); await bild(s, 'platser-egen', { fullPage: true });
  for (let i = 0; i < 20 && !eva.platser.size; i++) await vanta(100); { const p = [...eva.platser.values()].find(p => p[0][0] === 'm'); assert(eva.platser.size > 5 && p && p[1] === 'diamant' && p[4] === 7 && p[5] > 5300, 'spelarna får den nya platsen'); }
  await vanta(5600); assert.strictEqual(await s.inputValue('#pAntal'), '7'); await s.fill('#pMin', '0'); await s.locator('.kan').click({ position: { x: 500, y: 100 } }); await s.getByRole('button', { name: 'Lägg ut' }).click(); await svar('mellan 1 minut och 7 dygn'); assert(!(await s.getByRole('button', { name: 'Lägg ut' }).isDisabled()));
  await rad('Ta bort').getByRole('button').click(); await svar('Diamantplatsen är borttagen'); await text('Inga av dem är dina egna'); await vanta(500); assert(![...eva.platser.keys()].some(id => id[0] === 'm'), 'och den försvinner för spelarna');
  await ga('logg'); await text('Loggade in botten'); await text('La ut en diamantplats: 7 fångster, 90 minuter'); await text('Gav 2'); await bild(s, 'logg');
  // fel: det senaste läget ligger kvar, och sidan frågar inte igen av sig själv
  await ga('bottar'); await text('10 inne nu'); await vanta(1500); felkod = 'approval_required'; await s.click('#live'); await s.click('#live'); await s.waitForSelector('#fel:not([hidden])'); const a0 = anrop; await vanta(6000); assert.strictEqual(anrop, a0, 'frågar inte igen av sig själv'); assert((await s.locator('#vy tbody tr').count()) > 10); await bild(s, 'fel'); felkod = null; await s.click('#igen'); await s.waitForSelector('#fel', { state: 'hidden' });
  // alla sidor på mobil och på en smal skärm
  const evas = (await kor(`async () => { const { result: { id } } = await cloudflare.request({ method: 'POST', path: '/accounts/x/workflows/fiske-skotsel/instances', body: { params: JSON.stringify({ gor: 'lage' }) } }); for (;;) { const r = (await cloudflare.request({ method: 'GET', path: '/accounts/x/workflows/fiske-skotsel/instances/' + id })).result; if (r.status === 'complete') return r.output; } }`)).payload.spelare.find(p => p.namn === 'Gammelgäddan').nr;
  for (const [n, o] of [['mobil', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }], ['smal', { viewport: { width: 340, height: 700 } }], ['liggande', { viewport: { width: 844, height: 390 } }]]) {
    const m = await oppna(o);
    for (const h of ['spelare', 'spelare-' + evas, 'bottar', bott.slice(1), 'nybott', 'karta', 'platser', 'logg']) {
      await m.evaluate(h => { location.hash = h; }, h); await m.waitForFunction(h => document.querySelector('#vy h2') && (!/^spelare/.test(h) && !['logg', 'platser'].includes(h) || document.querySelectorAll('#vy tbody tr').length > 2), h, { timeout: 15000 }); await vanta(h === 'spelare-' + evas ? 1500 : 300);
      const bred = await m.evaluate(() => [document.documentElement.scrollWidth, document.body.scrollWidth, innerWidth]); assert(Math.max(bred[0], bred[1]) <= bred[2], `${n} ${h} är för bred: ${bred}`); if (n !== 'liggande') await bild(m, n + '-' + h.replace(/-.*/, 'n'), { fullPage: true });
    }
    await m.context().close();
  }
  await ga('bottar'); eva.ws.close(); kalle.ws.close(); await text('De vilar tills'); await ga('spelare'); await text('0 inne nu.');
  assert.deepStrictEqual(fel, []); await wb.close(); console.log('Dashboarden fungerar.', anrop, 'anrop'); process.exit(0);
  async function tryck_spara() { await s.locator('fieldset', { hasText: 'Favoritsjöar' }).getByRole('button', { name: 'Spara' }).click(); }
})().catch(async e => { console.error(e); if (MAPP && global.sidan) { console.error(await global.sidan.evaluate(() => [location.hash, document.getElementById('svar').textContent, document.getElementById('felText').textContent])); await global.sidan.screenshot({ path: path.join(MAPP, 'trasig.png'), fullPage: true }); } process.exit(1); });
