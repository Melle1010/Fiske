// Testar dashboarden mot servern på den egna datorn: "npx wrangler dev --var VERSION_JSON:http://127.0.0.1:8799/version.json" i server/, sedan node test.cjs [mapp för skärmbilder]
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
  hink: [f('abborre', 'stor', 'mork', 'vild', 1.2, 80)], akv: [], idx: [['abborre', 7, 1.2, 80, nu - 2 * 864e5], ['gadda', 3, 4, 90, nu - 864e5]], nya: [f('abborre', 'stor', 'mork', 'vild', 1.2, 80, 5)], event: [], kan: 6, ...o });
// plats = [x, y, h, v, f, båt], rapport = det spelet berättar (null = en äldre version av spelet)
const spelare = (namn, level, plats, rapport) => new Promise(ok => {
  const s = { stangd: 0, platser: new Map(), namn: new Map(), gavor: [], ta: true, rapport }, koppla = () => { const ws = s.ws = new WebSocket('ws://127.0.0.1:8787/v1', { headers: { origin: 'https://melle1010.github.io' } });
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (Array.isArray(m)) for (const b of m[1] || []) if (b[7]) s.namn.set(b[0], b[7]); if (m.event) s.event = m.event; if (m.platser) { if (m.allt) s.platser.clear(); for (const p of m.platser) s.platser.set(p[0], p); } if (m.gava && s.ta) { s.gavor.push(...m.gava); ws.send(JSON.stringify({ fatt: m.gava.map(g => g.id) })); } };
    ws.onopen = () => { ws.send(JSON.stringify([namn, level])); ws.send(JSON.stringify(plats)); if (rapport) ws.send(JSON.stringify({ jag: s.rapport })); ok(s); }; ws.onclose = () => s.stangd++; ws.onerror = () => {}; };
  s.koppla = koppla; koppla();
});
(async () => {
  // spelets senaste version, som servern annars hämtar från GitHub Pages
  require('http').createServer((_, svar) => svar.end(JSON.stringify({ v: 'nyaste1234', commit: 'abc', nr: 68, t: Math.round(nu / 1000) }))).listen(8799).unref();
  await kor(`async () => { for (const k of [{ gor: 'inne', antal: 10 }, { gor: 'pass', min: 12, max: 40 }, { gor: 'dygn', timmar: 3 }]) await cloudflare.request({ method: 'POST', path: '/accounts/x/workflows/fiske-skotsel/instances', body: { params: JSON.stringify(k) } }); }`);
  for (const [n, namn, o] of [[3, 'Snabbmört 41', { level: 3, xp: 180, pengar: 210, tid: 900 }], [4, 'Farfar Bo', { level: 22, xp: 12000, pengar: 48200, tid: 41000, bat: 'alu', spo: 'kastspo', omr: ['hemsjon', 'skogstjarnen', 'storsjon', 'myrtjarnen'] }], [5, 'Lugngös88', { level: 11, xp: 2900, pengar: 5400, tid: 9100, bat: 'plast' }]]) { const p = await spelare(namn, o.level, [6500 + n * 700, 15000, 0, 0, 0, o.bat || 'traeka'], jag(n, namn, o)); await vanta(150); p.ws.close(); }
  const eva = await spelare('Gammelgäddan', 14, [11500, 13000, .4, 0, 1, 'plast'], jag(1, 'Gammelgäddan', { version: ['nyaste1234', 68, Math.round(nu / 1000)], level: 14, xp: 4700, pengar: 18450, tid: 22300, bat: 'plast', spo: 'kastspo', omr: ['hemsjon', 'skogstjarnen', 'storsjon'], kg: 612.4, kombo: 88, kassa: 340, tjanat: 5100, hinkN: 3, hinkV: 2410,
    hink: [f('gadda', 'gigantisk', 'guldig', 'vild', 14.2, 2100), f('abborre', 'normal', 'vanlig', 'vanlig', .4, 30), f('lax', 'stor', 'silvrig', 'djuphavs', 6.1, 280)], akv: [f('gadda', 'kolossal', 'diamant', 'kunglig', 19.8, 9200)],
    idx: [['abborre', 120, 1.9, 210, nu - 3 * 864e5], ['gadda', 41, 19.8, 9200, nu - 2 * 864e5], ['lax', 6, 7.2, 410, nu - 864e5]], nya: [f('gadda', 'gigantisk', 'guldig', 'vild', 14.2, 2100, 4), f('abborre', 'normal', 'vanlig', 'vanlig', .4, 30, 9), f('lax', 'stor', 'silvrig', 'djuphavs', 6.1, 280, 31)] }));
  const kalle = await spelare('Elak Kalle', 6, [9400, 13800, 2, 190, 0, 'traeka'], jag(2, 'Elak Kalle', { level: 6, version: ['gammal1234', 66, Math.round(nu / 1000) - 7200] })), gammal = await spelare('Gammal Version', 9, [8000, 14500, 1, 0, 0, 'traeka']);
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
  const rad = n => s.locator('#vy table:not(.evt) tbody tr', { hasText: n }), faltrad = n => s.locator('.rad', { has: s.locator(`:scope > b:text-is("${n}"), :scope > label:text-is("${n}")`) }), uppg = async n => s.locator('.uppg tr', { has: s.locator(`th:text-is("${n}")`) }).locator('td').innerText();
  const evt = (p, id) => s.locator('.evt tr', { has: s.locator('#' + p + id) }), tryckAlla = async () => { await s.getByRole('button', { name: 'Avsluta alla' }).click(); await s.getByRole('button', { name: 'Ja', exact: true }).click(); }, tryck = (n, k) => faltrad(n).getByRole('button', { name: k, exact: true }).click(), ga = async h => { await s.evaluate(h => { location.hash = h; }, h); };

  // ---------- listan över spelare ----------
  await text('3 inne nu.'); await rad('Farfar Bo').waitFor(); await vanta(300); await bild(s, 'spelare', { fullPage: true });
  assert.match(await rad('Gammelgäddan').innerText(), /Väntar på napp\s+14\s+18\s450 kr\s+Plastbåt\s+Storsjön/); assert.match(await rad('Farfar Bo').innerText(), /Utloggad/); assert(await rad('Gammal Version').locator('input').isDisabled(), 'en äldre version går inte att ge något');
  await s.locator('th button', { hasText: 'Pengar' }).click(); assert.match(await s.locator('#vy table:not(.evt) tbody tr').first().innerText(), /Farfar Bo/); await s.locator('th button', { hasText: 'Pengar' }).click(); assert.strictEqual(await s.locator('th[aria-sort=ascending]').innerText(), 'Pengar');
  await s.fill('#sok', 'farfar'); await s.keyboard.press('Enter'); await s.waitForFunction(() => document.querySelectorAll('#vy table:not(.evt) tbody tr').length === 1); await s.getByRole('button', { name: 'Visa alla' }).click(); await rad('Lugngös88').waitFor();
  // ge till flera
  await tryck('Pengar', 'Ge'); await svar('Markera minst en');
  await rad('Farfar Bo').locator('input').check(); await rad('Lugngös88').locator('input').check(); await text('2 markerade'); await s.fill('#mKr', '500'); await tryck('Pengar', 'Ge'); await svar('Skickat till 2 spelare');
  await rad('Farfar Bo').locator('a').click(); await text('Väntar på att komma fram'); assert.match(await s.locator('table', { hasText: 'Väntar på' }).last().innerText(), /500 kr/);
  await s.getByRole('button', { name: 'Ångra' }).first().click(); await svar('Ångrat'); await vanta(100); await bild(s, 'utloggad');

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
  await s.selectOption('#gArt', 'gadda'); await s.selectOption('#gLo', 'guldig'); await tryck('Fisk', 'Ge'); await svar('Skickat'); await s.fill('#gEvextraturP', '75'); await evt('gEv', 'extratur').getByRole('button').click(); await svar('Skickat');
  await s.fill('#gEvbatreaT', '2'); await s.selectOption('#gEvbatreaU', '60'); await s.uncheck('#gEvbatreaV'); await evt('gEv', 'batrea').getByRole('button').click(); await s.fill('#sNamn', 'Nya Evert'); await tryck('Byt namn', 'Byt'); await svar('Namnet byts'); await s.waitForFunction(() => document.getElementById('sNamn').value === '');
  await s.locator('.kan').click({ position: { x: 150, y: 200 } }); await s.click('#gFlytta'); await svar('Båten flyttas'); for (let i = 0; i < 30 && eva.gavor.length < 8; i++) await vanta(200);
  assert.deepStrictEqual(eva.gavor.map(g => g.typ), ['pengar', 'sak', 'omrade', 'fisk', 'event', 'event', 'namn', 'flytta']); assert.deepStrictEqual([eva.gavor[3].sp, eva.gavor[3].look], ['gadda', 'guldig']); assert.deepStrictEqual(eva.gavor.slice(4, 6).map(g => [g.event, g.procent, g.minuter, g.visa]), [['extratur', 75, 60, true], ['batrea', 20, 120, false]]);
  // ladda om spelet: bara den som är inne
  await tryck('Ladda om spelet', 'Ladda om'); await svar('nästa lugna stund'); for (let i = 0; i < 30 && eva.gavor.length < 9; i++) await vanta(200); assert.strictEqual(eva.gavor[8].typ, 'omladdning'); await text('Omladdning av spelet');
  // nästa fångst, slumpad fisk och allt på en gång (med en fråga först)
  await s.selectOption('#gHur', 'nasta'); await s.fill('#gAnt', '3'); await tryck('Fisk', 'Slumpa'); await s.selectOption('#gArt', 'lax'); await tryck('Fisk', 'Ge'); await svar('Skickat'); await s.getByRole('button', { name: 'Bästa båten, spöet och betet' }).click(); await s.getByRole('button', { name: 'Ja', exact: true }).click(); await svar('Skickat');
  for (let i = 0; i < 30 && eva.gavor.length < 13; i++) await vanta(200); assert.deepStrictEqual([eva.gavor[9].typ, eva.gavor[9].sp, eva.gavor[9].antal, ...eva.gavor.slice(10).map(g => g.sak)], ['nasta', 'lax', 3, 'lyx', 'legend', 'lysbete']); await text('Nästa 3 fångster');
  // event som pågår hos spelaren syns och går att avsluta
  eva.rapport.event = [{ id: eva.gavor[4].id, typ: 'extratur', start: new Date().toISOString(), timmar: 1, procent: 75 }]; eva.ws.send(JSON.stringify({ jag: { ...eva.rapport, tid: 22400 } })); await text('Liveevent just nu'); await bild(s, 'spelaren-event', { fullPage: true });
  await s.locator('table', { hasText: 'Liveevent just nu' }).last().getByRole('button', { name: 'Avsluta' }).click(); await svar('Eventet avslutas'); for (let i = 0; i < 30 && eva.gavor.length < 14; i++) await vanta(200); assert.deepStrictEqual([eva.gavor[13].typ, eva.gavor[13].event], ['avsluta', eva.gavor[4].id]);
  // ta bort saker: frågar alltid först, och går att ge tillbaka. Hajen på nästa kast.
  const ja = () => s.getByRole('button', { name: 'Ja', exact: true }).click(), fram = async n => { for (let i = 0; i < 40 && eva.gavor.length < n; i++) await vanta(200); assert.strictEqual(eva.gavor.length, n); return eva.gavor.at(-1); }, utanId = ({ id, t, ...g }) => g;
  await s.fill('#tKr', '700'); await tryck('Pengar', 'Ta bort'); await text('700 kr tas bort. Säker?'); await vanta(1200); assert.strictEqual(eva.gavor.length, 14, 'inget händer före Ja'); await ja(); await svar('Skickat till'); assert.deepStrictEqual(utanId(await fram(15)), { typ: 'ta', vad: 'pengar', antal: 700 }); await text('Bort: 700 kr');
  await s.locator('tr', { hasText: 'Bort: 700 kr' }).getByRole('button', { name: 'Ge tillbaka' }).click(); await svar('Skickat till'); assert.deepStrictEqual(utanId(await fram(16)), { typ: 'lamna', av: eva.gavor[14].id }); await text('Tillbaka det som togs bort'); assert.strictEqual(await s.getByRole('button', { name: 'Ge tillbaka' }).count(), 0);
  await s.locator('#tSak').locator('xpath=..').getByRole('button').click(); await ja(); await svar('Skickat till'); { const g = await fram(17); assert.deepStrictEqual([g.vad, g.sak], ['sak', eva.rapport.bat]); }
  await s.locator('summary', { hasText: 'Hinken' }).click(); await s.locator('details', { hasText: 'Hinken' }).locator('tbody tr').first().getByRole('button').click(); await ja(); await svar('Skickat till'); { const g = await fram(18); assert.strictEqual(g.vad, 'hink'); assert(eva.rapport.hink.some(f => f.join() === g.fisk.join())); }
  await s.selectOption('#gHaj', 'mork'); await tryck('Haj på nästa kast', 'Lägg ut'); await svar('Skickat till'); assert.deepStrictEqual(utanId(await fram(19)), { typ: 'haj', haj: 'mork' }); await text('Mörk haj på nästa kast'); await s.fill('#gKr', '1000'); await s.evaluate(() => scrollTo(0, document.getElementById('gKr').getBoundingClientRect().top + scrollY - 60)); await bild(s, 'spelaren-ta');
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
  await s.locator('#vy table:not(.evt) tbody tr a').nth(1).click(); await s.waitForSelector('#bNamn'); const bott = await s.evaluate(() => location.hash); await s.fill('#bNamn', 'Provbotten'); await s.fill('#bLevel', '30'); await s.selectOption('#bBat', 'snabb'); await s.fill('#bKast1', '2'); await s.fill('#bKast2', '9'); await s.fill('#bPaus', '10');
  await vanta(5600); assert.strictEqual(await s.inputValue('#bNamn'), 'Provbotten', 'formuläret ändras inte när läget hämtas'); await bild(s, 'botten', { fullPage: true });
  await tryck_spara(); await svar('Sparat'); await s.waitForSelector('h2:has-text("Provbotten")'); assert.match(await uppg('Level'), /^30 /); assert.strictEqual(await uppg('Båt'), 'Snabbåt'); await tryck_spara(); await svar('Inget är ändrat');
  await s.fill('#bLevel', '1000'); await tryck_spara(); await svar('mellan 1 och 999'); await s.fill('#bLevel', '90'); await s.check('#bSjo7'); await s.fill('#bHogst', '95'); await tryck_spara(); await svar('Sparat');
  assert.match(await uppg('Level'), /^90 /); assert.match(await uppg('Öppna områden'), /Fjällsjön, Skärgården, Havet/); assert.strictEqual(await uppg('Klarat av spelet'), '100 %'); assert.strictEqual(await s.inputValue('#bHogst'), '95'); await bild(s, 'botten-klar', { fullPage: true });
  await s.fill('#bHogst', ''); await tryck_spara(); await svar('Sparat'); assert.strictEqual(await s.inputValue('#bHogst'), '');
  await tryck('På eller av', 'Slå av'); await svar('avstängd'); await tryck('På eller av', 'Slå på'); await svar('är på'); await text('Inne. '); await tryck('Logga in eller ut nu', 'Logga ut'); await svar('utloggad'); await tryck('Logga in eller ut nu', 'Logga in'); await svar('inloggad');
  await s.locator('.kan').click({ position: { x: 120, y: 215 } }); await s.click('#bFlytta'); await svar('närmaste fiskeställe'); await tryck('Återställ', 'Ta bort alla ändringar'); await tryck('Återställ', 'Ja'); await svar('återställd'); await s.waitForFunction(() => document.getElementById('bNamn').value !== 'Provbotten');
  await s.locator('.kan').waitFor(); assert.strictEqual(await s.evaluate(() => location.hash), bott);
  // ny bott, ta bort, ta tillbaka
  await ga('nybott'); await s.getByRole('button', { name: 'Föreslå' }).click(); assert.match(await s.inputValue('#bNamn'), /^\S+\d+$/); await s.fill('#bNamn', '<b>Nisse' + NR); await s.getByRole('button', { name: 'Lägg till' }).click(); await s.waitForSelector(`h2:has-text("bNisse${NR}")`);
  await tryck('Ta bort', 'Ta bort botten'); await svar('borttagen'); await text('Borttagna bottar'); assert.strictEqual(await rad('bNisse' + NR).count(), 0); await s.locator('.rad', { hasText: 'bNisse' + NR }).getByRole('button').click(); await svar('är tillbaka'); await rad('bNisse' + NR).waitFor();
  await s.getByRole('button', { name: 'Slå av' }).click(); await svar('Markera minst en bott'); await rad('bNisse' + NR).locator('input').check(); await s.getByRole('button', { name: 'Slå av' }).click(); await svar('avstängda'); assert.match(await rad('bNisse' + NR).innerText(), /Avstängd/); await text('0 markerade');
  await rad('bNisse' + NR).locator('input').check(); await s.getByRole('button', { name: 'Ta bort', exact: true }).click(); await svar('borttagna');
  await s.fill('#bInne', '8'); await tryck('Inne samtidigt', 'Spara'); await svar('Sparat'); await text('8 inne nu'); await s.fill('#bInne', '10'); await tryck('Inne samtidigt', 'Spara'); await text('10 inne nu'); await s.fill('#bMin', '50'); await tryck('Loggar ut efter', 'Spara'); await svar('det minsta först'); await s.fill('#bDygn', '2.5'); await tryck('När ingen spelar', 'Spara'); await svar('Sparat');

  // ---------- liveevent för alla ----------
  await ga('event'); await text('Inget event pågår'); await s.selectOption('#evPaket', 'Fiskefest'); assert.deepStrictEqual(await s.locator('.evt tr:has(td:first-child input:checked) td.namn').allInnerTexts().then(l => l.map(t => t.split('\n')[0])), ['Extra tur', 'Snabbare napp', 'Flera fiskar per kast']);
  await s.uncheck('#evnappV'); await s.fill('#evPaketN', 'Kvällsfiske'); await s.getByRole('button', { name: 'Spara paket' }).click(); await svar('Paketet är sparat'); await s.waitForFunction(() => [...document.querySelectorAll('#evPaket option')].some(o => o.text === 'Kvällsfiske'));
  await s.getByRole('button', { name: 'Starta ikryssade' }).click(); await svar('Startat för alla'); await text('3 event pågår'); await s.fill('#evmedvindP', '101'); await evt('ev', 'medvind').getByRole('button').click(); await svar('mellan 1 och 100 %');
  await s.selectOption('#evhajfriU', ''); await evt('ev', 'hajfri').getByRole('button').click(); await svar('Startat'); await text('Tills vidare'); await s.selectOption('#evBorjar', 'tid'); await evt('ev', 'allrea').getByRole('button').click(); await svar('Välj när'); await s.fill('#evNar', new Date(Date.now() + 864e5 - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16)); await evt('ev', 'allrea').getByRole('button').click(); await svar('Startat'); await text('1 är planerat');
  for (let i = 0; i < 20 && (eva.event || []).length < 5; i++) await vanta(100); assert.deepStrictEqual(eva.event.map(e => [e[1], e[2], e[3], e[5] === null]), [['extratur', 50, 1, false], ['napp', 50, 0, false], ['flerfisk', 50, 1, false], ['hajfri', 100, 1, true], ['allrea', 20, 1, false]]); assert(eva.event[4][4] > 86000); await bild(s, 'event', { fullPage: true });
  const pag = n => s.locator('#vy .rull').first().locator('tbody tr', { hasText: n }); await pag('Snabbare napp').getByRole('button', { name: 'Visa' }).click(); await svar('Spelarna ser'); await pag('Snabbare napp').getByRole('button', { name: '1 h till' }).click(); await svar('en timme längre'); assert.match(await pag('Snabbare napp').innerText(), /Ja\s+Pågår\s+1 h 59/); await pag('Ingen haj').getByRole('button', { name: 'Avsluta' }).click(); await svar('Eventet är avslutat'); await vanta(400); assert.deepStrictEqual(eva.event.map(e => e[3]), [1, 1, 1, 1]);
  await vanta(5600); assert.strictEqual(await s.inputValue('#evmedvindP'), '101', 'formuläret ändras inte när läget hämtas'); await s.selectOption('#evBorjar', ''); await s.selectOption('#evVem', 'inne'); const forE = kalle.gavor.length; await s.selectOption('#evPaket', 'Kvällsfiske'); assert(!(await s.isChecked('#evnappV'))); await s.getByRole('button', { name: 'Starta ikryssade' }).click(); await svar('Skickat till dem'); await vanta(400); assert.deepStrictEqual(kalle.gavor.slice(forE).map(g => g.event), ['extratur', 'napp', 'flerfisk']);
  // bossar: för alla, med område och tid, och till en enda spelare. De som kommer av sig själva står i en egen tabell
  await s.selectOption('#evVem', 'alla'); await s.selectOption('#evbossB', 'jattemal'); await s.selectOption('#evbossN', '3'); await s.selectOption('#evbossO', 'myrtjarnen'); assert.deepStrictEqual([await s.inputValue('#evbossT'), await s.inputValue('#evbossU')], ['90', '1']); await evt('ev', 'boss').getByRole('button').click(); await svar('Startat för alla'); await text('Boss: Jättemalen nivå 3, Myrtjärnen'); await vanta(400);
  assert.deepStrictEqual(eva.event.filter(e => e[1] === 'boss').map(e => [e[2], e[3], e[6]]), [[100, 1, { boss: 'jattemal', niva: 3, omrade: 'myrtjarnen' }]]); assert.strictEqual(await s.locator('#vy .rull', { hasText: 'Försvinner' }).locator('tbody tr').count(), 4); await bild(s, 'event-boss', { fullPage: true });
  await s.selectOption('#evVem', 'inne'); await s.selectOption('#evbossB', 'urstor'); await s.selectOption('#evbossN', '2'); await s.selectOption('#evbossO', ''); const forB = kalle.gavor.length; await evt('ev', 'boss').getByRole('button').click(); await svar('Skickat till dem'); await vanta(400); assert.deepStrictEqual(kalle.gavor.slice(forB).map(g => [g.event, g.boss, g.niva, g.omrade, g.minuter]), [['boss', 'urstor', 2, undefined, 90]]);
  await s.selectOption('#evPaket', 'Kvällsfiske'); await s.getByRole('button', { name: 'Ta bort paketet' }).click(); await svar('Paketet är borttaget'); await tryckAlla(); await svar('Alla event är avslutade'); await text('Inget event pågår'); await vanta(400); assert.deepStrictEqual(eva.event, []);
  await ga('statistik'); await text('Dag för dag'); await text('Gigantisk guldig vild gädda'); await s.locator('summary', { hasText: 'Alla arter' }).click(); await text('Ingen har fångat'); assert.match(await s.locator('.spalter > div', { hasText: 'Mest pengar' }).innerText(), /1\s+Farfar Bo\s+48\s200 kr/); await bild(s, 'statistik', { fullPage: true });

  // ---------- versionerna ----------
  await ga('spelare'); await s.waitForFunction(() => /^Spelet är på version 68, utlagd .*\. 1 av 2 som är inne har den\.$/.test(document.getElementById('app').textContent), null, { timeout: 15000 }); const ver = async n => (await rad(n).innerText()).split('\t'); assert((await ver('Gammelgäddan')).includes('68')); assert((await ver('Elak Kalle')).includes('66 (äldre)')); assert((await ver('Farfar Bo')).includes('Äldre')); await bild(s, 'versioner');
  await rad('Elak Kalle').locator('a').click(); assert.match(await uppg('Version'), /^66 från .*Laddas om/); await ga('statistik'); await text('66 (äldre)'); await bild(s, 'statistik-version', { fullPage: true });
  // ---------- kartan och loggen ----------
  await ga('karta'); await s.waitForSelector('.bat.spelare'); await vanta(400); await bild(s, 'karta'); assert.strictEqual(await s.locator('.bat.spelare').count(), 2); assert.strictEqual(await s.locator('.bat.bott').count(), 10); await s.locator('.bat.spelare').first().click({ force: true }); await s.waitForSelector('h2:has-text("Spelare nr")');
  // guld- och diamantplatserna: egna hamnar på vattnet, kommer fram till spelarna och går att ta bort
  await ga('karta'); await s.waitForSelector('.bat.guld');  await ga('platser'); await text('Inga av dem är dina egna'); const antalP = await s.locator('#vy table:not(.evt) tbody tr').count(); assert.strictEqual(await s.locator('.kan .guld, .kan .diamant').count(), antalP); assert(await s.getByRole('button', { name: 'Lägg ut' }).isDisabled());
  // rutorna för vad som syns på kartan
  assert.strictEqual(await s.locator('.kan .spelare').count(), 0); await s.check('#pVisaspelare'); assert.strictEqual(await s.locator('.kan .spelare').count(), 2); await bild(s, 'platser-spelare'); await s.uncheck('#pVisaguld'); assert.strictEqual(await s.locator('.kan .guld').count(), 0); await s.check('#pVisaguld');
  await ga('karta'); await s.uncheck('#kVisabottar'); assert.strictEqual(await s.locator('.bat.bott').count(), 0); await s.check('#kVisabottar'); await ga('platser'); assert(await s.isChecked('#pVisaspelare')); await s.uncheck('#pVisaspelare');
  eva.platser.clear(); await s.selectOption('#pTyp', 'diamant'); await s.fill('#pAntal', '7'); await s.fill('#pMin', '90'); await s.locator('.kan').click({ position: { x: 225, y: 490 } }); await text('Vald plats: Hemsjön'); await bild(s, 'platser', { fullPage: true });
  await s.getByRole('button', { name: 'Lägg ut' }).click(); await svar('Diamantplatsen är utlagd'); await text('1 av dem är din egen'); assert.match(await rad('Ta bort').innerText(), /Diamant\s+Hemsjön\s+7\s+1 h (29|30) min/); await bild(s, 'platser-egen', { fullPage: true });
  for (let i = 0; i < 20 && !eva.platser.size; i++) await vanta(100); { const p = [...eva.platser.values()].find(p => p[0][0] === 'm'); assert(eva.platser.size > 5 && p && p[1] === 'diamant' && p[4] === 7 && p[5] > 5300, 'spelarna får den nya platsen'); }
  await vanta(5600); assert.strictEqual(await s.inputValue('#pAntal'), '7'); await s.fill('#pMin', '0'); await s.locator('.kan').click({ position: { x: 500, y: 100 } }); await s.getByRole('button', { name: 'Lägg ut' }).click(); await svar('mellan 1 minut och 7 dygn'); assert(!(await s.getByRole('button', { name: 'Lägg ut' }).isDisabled()));
  await rad('Ta bort').getByRole('button').click(); await svar('Diamantplatsen är borttagen'); await text('Inga av dem är dina egna'); await vanta(500); assert(![...eva.platser.keys()].some(id => id[0] === 'm'), 'och den försvinner för spelarna');
  await ga('logg'); await text('Loggade in botten'); await text('La ut en diamantplats: 7 fångster, 90 minuter'); await text('Startade för alla: extratur 50 % i 60 min'); await bild(s, 'logg');
  // fel: det senaste läget ligger kvar, och sidan frågar inte igen av sig själv
  await ga('bottar'); await text('10 inne nu'); await vanta(1500); felkod = 'approval_required'; await s.click('#live'); await s.click('#live'); await s.waitForSelector('#fel:not([hidden])'); const a0 = anrop; await vanta(6000); assert.strictEqual(anrop, a0, 'frågar inte igen av sig själv'); assert((await s.locator('#vy table:not(.evt) tbody tr').count()) > 10); await bild(s, 'fel'); felkod = null; await s.click('#igen'); await s.waitForSelector('#fel', { state: 'hidden' });
  // alla sidor på mobil och på en smal skärm
  const evas = (await kor(`async () => { const { result: { id } } = await cloudflare.request({ method: 'POST', path: '/accounts/x/workflows/fiske-skotsel/instances', body: { params: JSON.stringify({ gor: 'lage' }) } }); for (;;) { const r = (await cloudflare.request({ method: 'GET', path: '/accounts/x/workflows/fiske-skotsel/instances/' + id })).result; if (r.status === 'complete') return r.output; } }`)).payload.spelare.find(p => p.namn === 'Gammelgäddan').nr;
  for (const [n, o] of [['mobil', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }], ['smal', { viewport: { width: 340, height: 700 } }], ['liggande', { viewport: { width: 844, height: 390 } }]]) {
    const m = await oppna(o);
    for (const h of ['spelare', 'spelare-' + evas, 'bottar', bott.slice(1), 'nybott', 'karta', 'platser', 'event', 'statistik', 'logg']) {
      await m.evaluate(h => { location.hash = h; }, h); await m.waitForFunction(h => document.querySelector('#vy h2') && (!/^spelare/.test(h) && !['logg', 'platser', 'statistik'].includes(h) || document.querySelectorAll('#vy table:not(.evt) tbody tr').length > 2), h, { timeout: 15000 }); await vanta(h === 'spelare-' + evas ? 1500 : 300);
      const bred = await m.evaluate(() => [document.documentElement.scrollWidth, document.body.scrollWidth, innerWidth]); assert(Math.max(bred[0], bred[1]) <= bred[2], `${n} ${h} är för bred: ${bred}`); if (n !== 'liggande') await bild(m, n + '-' + h.replace(/-.*/, 'n'), { fullPage: true });
    }
    await m.context().close();
  }
  await ga('bottar'); eva.ws.close(); kalle.ws.close(); await text('De vilar tills'); await ga('spelare'); await text('0 inne nu.');
  assert.deepStrictEqual(fel, []); await wb.close(); console.log('Dashboarden fungerar.', anrop, 'anrop'); process.exit(0);
  async function tryck_spara() { await s.locator('fieldset', { hasText: 'Favoritsjöar' }).getByRole('button', { name: 'Spara' }).click(); }
})().catch(async e => { console.error(e); if (MAPP && global.sidan) { console.error(await global.sidan.evaluate(() => [location.hash, document.getElementById('svar').textContent, document.getElementById('felText').textContent, document.getElementById('app').textContent])); await global.sidan.screenshot({ path: path.join(MAPP, 'trasig.png'), fullPage: true }); } process.exit(1); });
