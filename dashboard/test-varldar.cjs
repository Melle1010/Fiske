// Testar det som har med världarna att göra i dashboarden: node test-varldar.cjs [mapp för skärmbilder] [klara | stangda | gammal]. Utan det sista provas allt, efter varandra
//   klara     alla världar är öppna: en spelare i Afrika som har varit i två andra, en i Korallhavet, bottar i två världar, gåvor och event i en viss värld, loggen
//   stangda   som servern är nu, när bara Norden är klar: inget om världar syns förrän Melvin trycker på Visa världarna
// SERVER=mapp kör en annan kopia av projektets server i de två första.
//   gammal    en server som är äldre än världarna, i mappen GAMMAL (miljövariabel; lägg in lokalt.mjs och lokalserver.mjs där). Hoppas över om den saknas
const assert = require('assert'), path = require('path'), { vanta, nu, servern, f, jag, spelarna, webben } = require('./prov.cjs'), MAPP = process.argv[2], DELAR = process.argv[3] ? [process.argv[3]] : ['klara', 'stangda', 'gammal'];
const SPEL = JSON.parse(require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'speldata.cjs')])).varldar, namnet = (v, k, id) => SPEL[v][k].find(x => x[0] === id)[1];
const VERSION = ['nyaste1234', 68, Math.round(nu / 1000)], utanId = ({ id, t, ...g }) => g;
const plats = async (v, i = 0) => { const { VARLDAR } = await import('../server/src/varldar.js'), rad = Object.values(VARLDAR[v].STALLEN)[0].split(' ')[i].split(':')[0].split(','); return rad.map(n => n * 100); };      // ett fiskeställe i världens första område
let sida = null;

// en server, en webbläsare och det som behövs för att trycka runt. klara = gör som om alla världar var öppna för spelarna
async function borja({ klara, mapp } = {}) {
  const S = await servern(mapp), fel = [], fragor = [];
  const kor = async code => { const k = code.match(/params: ("(?:[^"\\]|\\.)*")/); const ut = await new Function('cloudflare', 'accountId', 'return (' + code + ')()')({ request: async r => { if (r.body) fragor.push(JSON.parse(r.body.params)); const x = await S.cloudflare.request(r); if (klara && x.result.output && x.result.output.varldar) for (const v of x.result.output.varldar) v.klar = true; return x; } }, 'x'); return { payload: ut }; };
  const { wb, oppna } = await webben(kor, fel), fraga = async k => { const { result: { id } } = await S.cloudflare.request({ method: 'POST', body: { params: JSON.stringify(k) } }); return (await S.cloudflare.request({ method: 'GET', path: '/' + id })).result.output; };
  const s = sida = await oppna({ viewport: { width: 1280, height: 900 } }), vy = () => s.locator('#vy').innerText().then(t => t.replace(/\u00a0/g, ' '));
  const H = { S, s, fel, fragor, fraga, wb, oppna, vy, spelare: spelarna(S),
    text: t => s.waitForFunction(t => document.getElementById('vy').innerText.replace(/\u00a0/g, ' ').includes(t), t, { timeout: 15000 }), svar: t => s.waitForFunction(t => document.getElementById('svar').textContent.includes(t), t, { timeout: 8000 }),
    ga: h => s.evaluate(h => { location.hash = h; }, h), rad: n => s.locator('#vy table:not(.evt):not(.kors) tbody tr', { hasText: n }), falt: n => s.locator('.rad', { has: s.locator(`:scope > b:text-is("${n}"), :scope > label:text-is("${n}")`) }), tryck: (n, k) => H.falt(n).getByRole('button', { name: k, exact: true }).click(), ja: () => s.getByRole('button', { name: 'Ja', exact: true }).click(),
    // väljer en värld i den första (eller n:te) raden med världar som syns, och väntar tills den är hämtad
    varld: async (namn, n = 0) => { const b = s.locator('.varldar:visible').nth(n).getByRole('button', { name: new RegExp('^' + namn) }); await b.click(); await s.waitForFunction(([namn, n]) => { const r = [...document.querySelectorAll('.varldar')].filter(r => r.offsetParent)[n], b = r && r.querySelector('[aria-pressed=true]'); return b && b.textContent.startsWith(namn) && !document.getElementById('vy').inert; }, [namn, n], { timeout: 8000 }); },
    varldar: (n = 0) => s.locator('.varldar:visible').nth(n).locator('button').allInnerTexts(), kors: async rad => (await s.locator('.kors tr', { has: s.locator(`th:text-is("${rad}")`) }).locator('td').allInnerTexts()).map(t => t.replace(/\u00a0/g, ' ')),
    bild: (n, o) => MAPP && s.screenshot({ path: path.join(MAPP, 'v-' + n + '.jpg'), type: 'jpeg', quality: 82, ...o }), sista: () => fragor.filter(k => k.gor !== 'lage').at(-1) };
  H.slut = async () => { assert.deepStrictEqual(fel, []); await wb.close(); S.stang(); };
  return H;
}
const fram = async (s, n) => { for (let i = 0; i < 40 && s.gavor.length < n; i++) await vanta(200); assert.strictEqual(s.gavor.length, n); return utanId(s.gavor.at(-1)); };
const byt = async (s, varld, xy, rapport) => { s.ws.close(); await vanta(250); s.varld = varld; s.rapport = rapport; await s.koppla(); await vanta(250); };      // spelaren åker till en annan värld: spelet ansluter till en annan server
const arter = (v, l) => l.map(([i, n], j) => [SPEL[v].arter[i][0], n, 2.5 + j, 120 + 40 * j, nu - (j + 1) * 864e5]);

const DEL = {
  async klara() {
    const H = await borja({ klara: true, mapp: process.env.SERVER }), { s, spelare, text, svar, ga, rad, falt, tryck, ja, varld, varldar, kors, bild, vy, fraga, sista } = H, A = SPEL.afrika, N = SPEL.nordamerika, K = SPEL.korallhavet;
    // Savannfararen har varit i Norden och Nordamerika och är nu i Afrika. Revkollen är i Korallhavet, och två spelar i Norden, varav en med ett spel från före världarna
    const bas = { kan: 16, version: VERSION, tid: 86000, level: 24, xp: 14600, kg: 2210, stil: '', batupp: [] }, [ax, ay] = await plats('afrika'), [nx, ny] = await plats('nordamerika'), [kx, ky] = await plats('korallhavet');
    const iNorden = { ...bas, pengar: 48200, spo: 'mastare', bete: 'larver', bat: 'fiskebat', omr: ['hemsjon', 'skogstjarnen', 'storsjon', 'myrtjarnen', 'langsjon'], kombo: 212, hinkN: 2, hinkV: 410, hink: [f('gadda', 'stor', 'guldig', 'vild', 9.1, 380), f('mort', 'normal', 'vanlig', 'vanlig', .1, 30)], akv: [f('gadda', 'gigantisk', 'diamant', 'kunglig', 18.2, 8200), f('lax', 'stor', 'silvrig', 'djuphavs', 7.1, 940)], kassa: 620, tjanat: 9100, idx: [['abborre', 210, 1.9, 210, nu - 9 * 864e5], ['gadda', 64, 18.2, 8200, nu - 8 * 864e5], ['lax', 12, 7.2, 940, nu - 7 * 864e5]], nya: [] };
    const iNa = { ...bas, pengar: 5150, spo: 'na_spo4', bete: 'na_bete2', bat: 'na_bat2', omr: ['lonnsjon', 'baverdammen', 'storasjoarna'], kombo: 60, hinkN: 0, hinkV: 0, hink: [], akv: [f(N.arter[0][0], 'gigantisk', 'flackig', 'uraldrig', 61, 7100)], kassa: 90, tjanat: 800, idx: arter('nordamerika', [[0, 4], [1, 31], [2, 18], [3, 9]]), nya: [] };
    const fisk = i => A.arter[i][0], iAf = { ...bas, pengar: 1840, spo: 'af_spo3', bete: 'af_bete2', bat: 'af_bat2', omr: ['savannsjon', 'papyruskarret'], kombo: 31, hinkN: 2, hinkV: 530, hink: [f(fisk(0), 'stor', 'silvrig', 'vild', 4.2, 340), f(fisk(2), 'normal', 'flackig', 'vanlig', 2.1, 190)], akv: [f(fisk(5), 'gigantisk', 'norrsken', 'kunglig', 22, 6400)], kassa: 45, tjanat: 310, idx: arter('afrika', [[0, 14], [2, 22], [5, 3]]), nya: [f(fisk(0), 'stor', 'silvrig', 'vild', 4.2, 340, 3), f(fisk(2), 'normal', 'flackig', 'vanlig', 2.1, 190, 8)] };
    const sav = await spelare('Savannfararen', 24, [11500, 13000, 0, 0, 0, 'fiskebat'], jag(1, 'Savannfararen', iNorden)); await vanta(200); sav.platser0 = 1;
    sav.ws.close(); await vanta(200); const sav2 = await spelare('Savannfararen', 24, [nx, ny, 0, 0, 0, 'na_bat2'], jag(1, 'Savannfararen', iNa), 'nordamerika'); await vanta(200); sav2.ws.close(); await vanta(200);
    const vera = await spelare('Savannfararen', 24, [ax, ay, .5, 0, 1, 'af_bat2'], jag(1, 'Savannfararen', iAf), 'afrika');
    const rev = await spelare('Revkollen', 31, [kx, ky, 1, 0, 0, 'ko_bat3'], jag(2, 'Revkollen', { ...bas, level: 31, xp: 23600, pengar: 9120, spo: 'ko_spo5', bete: 'ko_bete3', bat: 'ko_bat3', omr: ['lagunen', 'sandrevlan', 'mangroven'], idx: arter('korallhavet', [[1, 8], [2, 2]]), hink: [], hinkN: 0, hinkV: 0, nya: [f(K.arter[1][0], 'stor', 'flackig', 'vanlig', 1.4, 260, 6)] }), 'korallhavet');
    const bo = await spelare('Bryggpelle', 12, [9400, 13800, 2, 0, 1, 'plast'], jag(3, 'Bryggpelle', { ...bas, level: 12, xp: 3400, pengar: 2300, bat: 'plast', spo: 'kastspo' })), gosta = await spelare('Gös-Gösta', 7, [6500, 15000, 2, 0, 0, 'traeka'], jag(4, 'Gös-Gösta', { level: 7, xp: 1100, version: ['gammal1234', 66, Math.round(nu / 1000) - 7200] }));
    await vanta(600);
    // serverns bossar kommer ur spelets genom verktyg/varld.mjs. Är de inte omgjorda än går det inte att lägga ut dem
    const { VARLDAR } = await import(path.join(process.env.SERVER || path.join(__dirname, '..'), 'server/src/varldar.js')), BOSSEN = VARLDAR.afrika.BOSSAR.some(b => b.id === 'af_isgoliaten'); if (!BOSSEN) console.log('OBS: servern har inte Afrikas bossar än, så de provas inte. Kör node server/verktyg/varld.mjs bossar');

    // ---------- listan över spelare: värld för varje spelare, och en rad per värld ----------
    await s.reload(); await text('4 inne nu.'); await rad('Savannfararen').first().waitFor();
    const lista = s.locator('#vy .rull', { hasText: 'Senast inne' }).last(), iListan = n => lista.locator('tbody tr', { hasText: n });
    assert.match(await iListan('Savannfararen').innerText(), /Afrika\s+24\s+1.840 kr\s+Papyrusbåt\s+Savannsjön/); assert.match(await iListan('Revkollen').innerText(), /Korallhavet[\s\S]*Lagunen/); assert.match(await iListan('Bryggpelle').innerText(), /Norden/);
    { const v = s.locator('#vy .rull', { hasText: 'Bottar inne' }).first(), l = (await v.locator('tbody tr').allInnerTexts()).map(t => t.split(/\s*\t\s*/)); assert.deepStrictEqual(l.map(x => x.slice(0, 2)), [['Norden', '2'], ['Nordamerika', '0'], ['Amazonas', '0'], ['Afrika', '1'], ['Korallhavet', '1']]); assert(+l[0][2] > 0 && +l[3][2] > 0, 'bottar i två världar'); }
    await bild('spelare', { fullPage: true });
    // en gåva till flera: utan vald värld går det bara att ge sådant som finns överallt, med en värld följer den med
    assert(!(await s.locator('#mSak').isVisible())); await iListan('Savannfararen').locator('input').check(); await iListan('Bryggpelle').locator('input').check(); await s.fill('#mKr', '50'); await tryck('Pengar', 'Ge'); await svar('Skickat till 2 spelare'); assert.deepStrictEqual(sista().gava, { typ: 'pengar', antal: 50 });
    assert.deepStrictEqual(await fram(vera, 1), { typ: 'pengar', antal: 50 }); assert.deepStrictEqual(await fram(bo, 1), { typ: 'pengar', antal: 50 });
    await s.selectOption('#mVarld', 'afrika'); assert.match(await s.locator('#mSak').innerText(), /Papyrusbåt/); assert(!/Plastbåt/.test(await s.locator('#mSak').innerText())); await s.selectOption('#mOmr', 'viktoriasjon'); await tryck('Område', 'Öppna'); await svar('när spelaren är i Afrika'); assert.deepStrictEqual(sista().gava, { typ: 'omrade', omrade: 'viktoriasjon', varld: 'afrika' }); await fram(vera, 2); await vanta(600); assert.strictEqual(bo.gavor.length, 1, 'den som är i Norden får den inte där');

    // ---------- spelaren som har varit i tre världar ----------
    await iListan('Savannfararen').locator('a').click(); await s.waitForSelector('h2:has-text("Savannfararen")'); await s.waitForSelector('.kors'); await text('Senaste fångsterna');
    assert.deepStrictEqual(await s.locator('.kors thead th').allInnerTexts(), ['Värld', 'Norden', 'Nordamerika', 'Afrika', 'Alla världar']);
    assert.deepStrictEqual(await kors('Pengar'), ['48 200 kr', '5 150 kr', '1 840 kr', '55 190 kr']); assert.deepStrictEqual(await kors('Arter'), [`3 av ${SPEL.norden.arter.length}`, `4 av ${N.arter.length}`, `3 av ${A.arter.length}`, '10']); assert.deepStrictEqual(await kors('Områden'), ['5 av 8', '3 av 10', '2 av 14', '10']);
    assert.deepStrictEqual(await kors('Spö'), [namnet('norden', 'spo', 'mastare'), namnet('nordamerika', 'spo', 'na_spo4'), namnet('afrika', 'spo', 'af_spo3'), '']); assert.deepStrictEqual(await kors('Bete'), [namnet('norden', 'bete', 'larver'), namnet('nordamerika', 'bete', 'na_bete2'), namnet('afrika', 'bete', 'af_bete2'), '']); assert.deepStrictEqual(await kors('Båt'), ['Fiskebåt', 'Driftbåt', 'Papyrusbåt', '']);
    assert.deepStrictEqual(await kors('Hinken'), ['2 fiskar, 410 kr', '0 fiskar, 0 kr', '2 fiskar, 530 kr', '4 fiskar']); assert.deepStrictEqual(await kors('Akvariet'), ['2 fiskar, 620 kr att hämta', '1 fisk, 90 kr att hämta', '1 fisk, 45 kr att hämta', '4 fiskar']); assert.strictEqual((await kors('Var där senast'))[2], 'Är där nu');
    // leveln där: räknad som i prototyp/profil.js. Norden har det som inte kommer från de andra
    { const FISK = { v: 10, o: 15, s: 25, m: 50, l: 120 }, xp = (v, d) => d.idx.reduce((x, [id, n]) => x + 40 + n * FISK[SPEL[v].arter.find(a => a[0] === id)[2][1]], 0) + d.kombo * 8 + (d.omr.length - 1) * 150, level = x => Math.floor((1 + Math.sqrt(1 + x * 4 / 25)) / 2), a = xp('nordamerika', iNa), b = xp('afrika', iAf); assert.deepStrictEqual(await kors('Level där'), [level(14600 - a - b), level(a), level(b), 24].map(String)); }
    await bild('spelaren', { fullPage: true });
    // listorna och gåvorna gäller den värld som är vald. Från början den som spelaren är i
    assert.deepStrictEqual(await varldar(), ['Norden', 'Nordamerika', 'Amazonas', 'Afrika (är här)', 'Korallhavet']); assert.match(await s.locator('#gSak').innerText(), /Segeldhow/); assert(!/Papyrusbåt|Mokoro/.test(await s.locator('#gSak').innerText()), 'bara bättre båtar'); assert(!/Papyruskärret/.test(await s.locator('#gOmr').innerText()));
    await s.fill('#gKr', '300'); await tryck('Pengar', 'Ge'); await svar('när spelaren är i Afrika'); assert.deepStrictEqual(await fram(vera, 3), { typ: 'pengar', antal: 300, varld: 'afrika' });
    await s.selectOption('#gLo', { label: 'Giraffmönstrad' }); await s.selectOption('#gOr', { label: 'Farao' }); await s.selectOption('#gArt', A.arter[3][0]); await tryck('Fisk', 'Ge'); await svar('Skickat'); { const g = await fram(vera, 4); assert.deepStrictEqual([g.typ, g.sp, g.look, g.orig, g.varld], ['fisk', A.arter[3][0], 'flackig', 'kunglig', 'afrika']); } await text(', i Afrika');
    // en gåva till en annan värld väntar tills spelaren är där
    await varld('Norden'); assert.match(await s.locator('#gSak').innerText(), /Mahognybåten/); await s.fill('#gKr', '777'); await tryck('Pengar', 'Ge'); await svar('när spelaren är i Norden'); assert.deepStrictEqual(sista().gava, { typ: 'pengar', antal: 777, varld: 'norden' }); await text('777 kr, i Norden. Väntar tills spelaren är där.'); await vanta(500); assert.strictEqual(vera.gavor.length, 4);
    await s.locator('summary', { hasText: 'Hinken' }).click(); await s.locator('summary', { hasText: 'Akvariet' }).click(); assert.match(await s.locator('details', { hasText: 'Hinken' }).last().innerText(), /guldig vild gädda/); assert.match(await s.locator('details', { hasText: 'Akvariet' }).last().innerText(), /diamant kunglig gädda/i); await bild('spelaren-norden', { fullPage: true });
    // ta bort i Nordamerika
    await varld('Nordamerika'); assert.match(await s.locator('#tSak').innerText(), /Driftbåt/); await s.fill('#tKr', '100'); await falt('Pengar').nth(1).getByRole('button', { name: 'Ta bort', exact: true }).click(); await ja(); await svar('när spelaren är i Nordamerika'); assert.deepStrictEqual(sista().gava, { typ: 'ta', vad: 'pengar', antal: 100, varld: 'nordamerika' });
    // skeppsbiljetten: kommer fram var spelaren än är
    await s.selectOption('#gBil', 'korallhavet'); await tryck('Skeppsbiljett', 'Ge'); await svar('Skickat till Savannfararen'); assert.deepStrictEqual(await fram(vera, 5), { typ: 'biljett', till: 'korallhavet' }); await text('Skeppsbiljett till Korallhavet');
    // spelaren åker till Norden: sidan följer med, och gåvan kommer fram där
    vera.ws.close(); await vanta(250); const hemma = await spelare('Savannfararen', 24, [11500, 13000, 0, 0, 0, 'fiskebat'], jag(1, 'Savannfararen', iNorden)); assert.deepStrictEqual(await fram(hemma, 1), { typ: 'pengar', antal: 777, varld: 'norden' }); await s.waitForFunction(() => [...document.querySelectorAll('.varldar button')].some(b => b.textContent === 'Norden (är här)'), null, { timeout: 12000 }); assert.strictEqual((await kors('Var där senast'))[0], 'Är där nu'); assert.match(await s.locator('#delkarta').innerText(), /Hemsjön/);
    hemma.ws.close(); await vanta(250); await vera.koppla(); await vanta(300);

    // ---------- kartan: en värld i taget ----------
    await ga('karta'); await s.waitForSelector('.karta .bat'); await text('Afrika (1)'); assert.deepStrictEqual(await varldar(), ['Norden (2)', 'Nordamerika (0)', 'Amazonas (0)', 'Afrika (1)', 'Korallhavet (1)']); assert.strictEqual(await s.locator('.karta .spelare').count(), 2);
    await varld('Afrika'); await s.waitForSelector('.karta .spelare'); assert.match(await vy(), /1 spelare och \d+ bottar är inne i Afrika\./); assert.strictEqual(await s.locator('.karta .spelare').count(), 1); assert.deepStrictEqual(await s.locator('.karta .sjo').allInnerTexts(), A.omr.map(o => o[1])); assert(await s.locator('.karta .bott').count() > 2); assert(await s.locator('.karta .guld').count() > 0); await vanta(300); await bild('karta');
    await varld('Amazonas'); assert.match(await vy(), /Ingen spelare är i Amazonas, så bottarna där vilar\./); assert.strictEqual(await s.locator('.karta .bat.spelare').count(), 0);

    // ---------- bottarna i en annan värld ----------
    await varld('Afrika'); await ga('bottar'); await text('Lejonfiskarn'); assert.deepStrictEqual((await varldar())[3], 'Afrika (1)'); assert.match(await rad('Lejonfiskarn').innerText(), /\S/); await bild('bottar', { fullPage: true });
    await rad('Lejonfiskarn').locator('a').first().click(); await s.waitForSelector('#bNamn'); assert.strictEqual(await s.evaluate(() => location.hash), '#bott-afrika-bottaf4'); assert.match(await s.locator('#bBat').innerText(), /Papyrusbåt/); assert(!/Plastbåt/.test(await s.locator('#bBat').innerText()));
    const spara = () => s.locator('fieldset', { hasText: 'Favoritsjöar' }).getByRole('button', { name: 'Spara' }).click();
    await s.fill('#bNamn', 'Lejonkungen'); await s.selectOption('#bBat', 'af_bat4'); await s.fill('#bLevel', '40'); await spara(); await svar('Sparat'); await s.waitForSelector('h2:has-text("Lejonkungen")'); assert.strictEqual(sista().varld, 'afrika'); { const l = await fraga({ gor: 'lage', varld: 'afrika' }), b = l.bottar.find(b => b.id === 'bottaf4'); assert.deepStrictEqual([b.namn, b.bat], ['Lejonkungen', 'af_bat4']); assert(!(await fraga({ gor: 'lage' })).bottar.some(b => b.namn === 'Lejonkungen'), 'inte i Norden'); }
    await bild('botten', { fullPage: true }); await tryck('På eller av', 'Slå av'); await svar('avstängd'); await tryck('På eller av', 'Slå på'); await svar('är på'); await s.locator('.kan').click({ position: { x: 300, y: 300 } }); await s.click('#bFlytta'); await svar('närmaste fiskeställe'); await tryck('Logga in eller ut nu', 'Logga ut').catch(() => {}); await vanta(300);
    // ny bott i Afrika, bort och tillbaka
    await ga('nybott'); await s.waitForSelector('#bNamn'); await s.fill('#bNamn', 'Zebrafiskarn'); await s.getByRole('button', { name: 'Lägg till' }).click(); await s.waitForSelector('h2:has-text("Zebrafiskarn")'); assert.match(await s.evaluate(() => location.hash), /^#bott-afrika-/); await tryck('Ta bort', 'Ta bort botten'); await svar('borttagen'); await text('Borttagna bottar'); await s.locator('.rad', { hasText: 'Zebrafiskarn' }).getByRole('button').click(); await svar('är tillbaka'); await rad('Zebrafiskarn').waitFor();
    await varld('Norden'); await text('10 inne nu').catch(() => {}); assert.strictEqual(await rad('Zebrafiskarn').count(), 0); assert.strictEqual(await rad('Lejonkungen').count(), 0);

    // ---------- event: i alla världar eller i en ----------
    await ga('event'); await s.waitForSelector('#evVarld'); assert.strictEqual(await s.locator('#evbossB optgroup').count(), 10); await s.locator('.evt tr', { has: s.locator('#evextratur') }).getByRole('button').click(); await svar('Startat för alla spelare'); assert(!('varld' in sista().event[0]));
    assert.match(await vy(), /inte har öppnat området hittar den i det första området/); await s.selectOption('#evVarld', 'afrika'); assert.strictEqual(await s.locator('#evbossB optgroup').count(), 2); assert.match(await vy(), /inte har öppnat området hittar den i Savannsjön/); await s.locator('.evt tr', { has: s.locator('#evnapp') }).getByRole('button').click(); await svar('Startat för alla i Afrika'); assert.strictEqual(sista().event[0].varld, 'afrika'); if (BOSSEN) { await s.selectOption('#evbossB', 'af_isgoliaten'); await s.selectOption('#evbossO', 'nilen'); await s.locator('.evt tr', { has: s.locator('#evboss') }).getByRole('button').click(); await svar('Startat för alla i Afrika'); await text('Boss: Isgoliaten'); } await vanta(500);
    assert.deepStrictEqual(vera.event.map(e => e[1]).sort(), [...(BOSSEN ? ['boss'] : []), 'extratur', 'napp']); assert.deepStrictEqual(bo.event.map(e => e[1]), ['extratur'], 'i Norden bara det som gäller överallt');
    { const t = (await s.locator('#vy .rull').first().locator('tbody tr').allInnerTexts()).map(r => r.split(/\s*\t\s*/).slice(0, 2)); assert.deepStrictEqual(t.sort(), [...(BOSSEN ? [['Boss: Isgoliaten nivå 1, Nilen', 'Afrika']] : []), ['Extra tur 50 %', 'Alla'], ['Snabbare napp 50 %', 'Afrika']].sort()); } await varld('Afrika'); await vanta(300); await bild('event');
    await s.selectOption('#evVem', 'inne'); await s.locator('.evt tr', { has: s.locator('#evmerxp') }).getByRole('button').click(); await svar('Skickat till dem'); assert.strictEqual(sista().nr.length, 1, 'bara den som är i Afrika'); await s.selectOption('#evbossB', 'slump:afrika'); assert(!(await s.isVisible('#evbossN')));
    // bossen syns på kartan i sin värld
    if (BOSSEN) { await ga('karta'); await s.waitForSelector('.karta .boss'); await text('Isgoliaten nivå 1 är i Nilen'); await varld('Norden'); assert(!/Isgoliaten/.test(await vy())); }

    // ---------- platser och kustområden i en annan värld ----------
    await ga('platser'); await varld('Afrika'); await text('finns i Afrika just nu'); assert.match(await s.locator('#pTyp').innerText(), /Zebraviken \(zebrarandig\)/); const xy = async (x, y) => { const r = await s.locator('.kan').boundingBox(), k = await s.evaluate(() => getComputedStyle(document.querySelector('.kan')).aspectRatio.split('/').map(Number)); return { x: x / k[0] * r.width, y: y / k[1] * r.height }; };
    await s.locator('.kan').click({ position: await xy(ax, ay) }); await text('Vald plats: Savannsjön'); await s.getByRole('button', { name: 'Lägg ut' }).click(); await svar('Guldplatsen är utlagd'); assert.strictEqual(sista().varld, 'afrika'); await text('1 av dem är din egen'); await vanta(400); assert([...vera.platser.keys()].some(id => id[0] === 'm')); assert(![...bo.platser.keys()].some(id => id[0] === 'm'), 'inte i Norden');
    await s.selectOption('#pTyp', 'silvrig'); await s.locator('.kan').click({ position: await xy(...await plats('afrika', 3)) }); await s.getByRole('button', { name: 'Lägg ut' }).click(); await svar('Kustområdet är utlagt'); await rad('Zebraviken (zebrarandig)').filter({ hasText: 'Ta bort' }).waitFor(); await bild('platser', { fullPage: true });

    // ---------- loggen ----------
    { const t0 = Date.now() - 30 * 60e3, r = (min, sort, data, pengar = 1840, h = 2, a = 1) => [t0 + min * 60e3, sort, data, pengar, h, a, ax, ay], af = (...x) => [...r(...x), 'afrika'], fA = [fisk(2), 'stor', 'flackig', 'frusen', 3.4, 410, 901];
      vera.ws.send(JSON.stringify({ dagbok: [r(0, 'biljett', ['afrika', 9000]), r(1, 'varld', ['afrika']), af(2, 'fangst', [fA, 'guld', 4, .7, 'art']), af(3, 'fangst', [fA, 'silvrig', 3, .6, '']), af(4, 'platsslut', ['silvrig']), af(5, 'kop', ['af_spo3', 900]), af(6, 'kort', ['papyruskarret', 700]), af(7, 'varldspokal', ['afrika']), af(8, 'haj', ['vit', fA])] })); bo.ws.send(JSON.stringify({ dagbok: [r(9, 'fangst', [['gadda', 'stor', 'flackig', 'vild', 4, 200, 5], '', 2, 1, ''])] })); await vanta(500); }
    await ga('logg'); await text('Fångade Stor fläckig vild gädda'); const L = await vy(); for (const t of ['Startade för alla: Snabbare napp 50 % i Afrika i 60 min', 'Köpte skeppsbiljetten till Afrika för 9 000 kr', 'Åkte från Norden till Afrika', 'Fångade Stor giraffmönstrad ökenfödd', 'i kustområdet Zebraviken', 'Fiskade upp kustområdet Zebraviken (zebrarandig)', 'Köpte ' + namnet('afrika', 'spo', 'af_spo3') + ' för 900 kr', 'Papyruskärret', 'Afrika']) assert(L.includes(t), t + '\n' + L.slice(0, 3000));
    assert.match(await rad('giraffmönstrad ökenfödd').first().innerText(), /Afrika/); assert(!/Norden|Afrika/.test(await rad('fläckig vild gädda').innerText()), 'i Norden står ingen värld'); await bild('logg');
    await s.getByRole('button', { name: 'Bara det viktigaste' }).click(); await text('Fick världspokalen för alla arter i Afrika'); assert.match(await vy(), /Åkte från Norden till Afrika/); await bild('logg-viktigt');

    // ---------- statistiken ----------
    await ga('statistik'); await text('Vad spelarna har'); await s.waitForFunction(() => /Bryggpelle/.test(document.getElementById('vy').innerText)); { const t = s.locator('.spalter > div', { has: s.locator('h3:text-is("Värld")') }); assert.deepStrictEqual((await t.locator('tbody tr').allInnerTexts()).map(r => r.split(/\s*\t\s*/)), [['Norden', '2'], ['Nordamerika', '0'], ['Amazonas', '0'], ['Afrika', '1'], ['Korallhavet', '1']]); }
    await varld('Afrika'); assert.match(await s.locator('.spalter > div', { has: s.locator('h3:text-is("Båt")') }).innerText(), /Papyrusbåt\s+1/); await s.locator('summary', { hasText: 'Alla arter' }).click(); assert.match(await s.locator('details', { hasText: 'Alla arter' }).innerText(), new RegExp(namnet('afrika', 'arter', fisk(2)))); await bild('statistik', { fullPage: true });

    // ---------- alla sidor på mobil ----------
    const nr = (await fraga({ gor: 'lage' })).spelare.find(p => p.namn === 'Savannfararen').nr;
    for (const [n, o] of [['mobil', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }], ['smal', { viewport: { width: 340, height: 700 } }]]) {
      const m = await H.oppna(o, '#karta'); await m.locator('.varldar button', { hasText: 'Afrika' }).click(); await m.waitForSelector('.karta .sjo:text("Savannsjön")');
      for (const h of ['karta', 'platser', 'bottar', 'bott-afrika-bottaf4', 'nybott', 'spelare', 'spelare-' + nr, 'event', 'statistik', 'logg']) {
        await m.evaluate(h => { location.hash = h; }, h); await m.waitForFunction(h => document.querySelector('#vy h2') && !document.getElementById('vy').inert && (!/^spelare|^logg|^stat/.test(h) || document.querySelectorAll('#vy table:not(.evt) tbody tr').length > 2), h, { timeout: 15000 }); await vanta(h === 'spelare-' + nr ? 1200 : 300);
        const bred = await m.evaluate(() => [document.documentElement.scrollWidth, document.body.scrollWidth, innerWidth]); assert(Math.max(bred[0], bred[1]) <= bred[2], `${n} ${h} är för bred: ${bred}`); if (MAPP && n === 'mobil') await m.screenshot({ path: path.join(MAPP, `v-mobil-${h.replace(/-\d+$/, 'n')}.jpg`), type: 'jpeg', quality: 82, fullPage: true });
      }
      await m.context().close();
    }
    await H.slut();
  },

  async stangda() {
    const H = await borja({ mapp: process.env.SERVER }), { s, spelare, text, svar, ga, vy, varld, varldar, bild, fragor } = H; await spelare('Bryggpelle', 12, [9400, 13800, 2, 0, 1, 'plast'], jag(3, 'Bryggpelle', { kan: 16, version: VERSION, level: 12, xp: 3400 })); await vanta(300); await s.reload(); await text('1 inne nu.');
    const inget = async h => { await ga(h); await vanta(500); assert.strictEqual(await s.locator('.varldar:visible').count(), 0, h); assert(!/Amazonas|Afrika|Korallhavet|Nordamerika|Skeppsbiljett|Världar/.test(await vy()), h); };
    for (const h of ['spelare', 'spelare-' + (await H.fraga({ gor: 'lage' })).spelare[0].nr, 'bottar', 'nybott', 'karta', 'platser', 'event', 'statistik', 'logg']) await inget(h);
    // men det går att titta på dem
    await ga('karta'); await s.getByRole('button', { name: 'Visa världarna som inte är klara' }).click(); assert.deepStrictEqual(await varldar(), ['Norden (1)', 'Nordamerika (0)', 'Amazonas (0)', 'Afrika (0)', 'Korallhavet (0)']); await varld('Korallhavet'); await text('Ingen spelare är i Korallhavet'); assert.strictEqual(await s.locator('.karta .sjo').count(), 16); await vanta(200); await bild('korallhavet');
    await ga('bottar'); await text('Bottar'); assert.strictEqual(await s.locator('.varldar:visible').count(), 1); await ga('karta'); await s.getByRole('button', { name: 'Göm världarna' }).click(); await s.waitForFunction(() => !document.getElementById('vy').inert && [...document.querySelectorAll('.sjo')].some(e => e.textContent === 'Hemsjön')); await inget('bottar');
    assert(fragor.filter(k => k.gor !== 'lage').every(k => !k.varld)); await H.slut();
  },

  async gammal() {
    const mapp = process.env.GAMMAL; if (!mapp) return console.log('Den gamla servern provades inte: GAMMAL saknas.');
    const H = await borja({ mapp }), { s, spelare, text, svar, ga, vy, tryck, bild, fragor } = H, bo = await spelare('Bryggpelle', 12, [9400, 13800, 2, 0, 1, 'plast'], jag(3, 'Bryggpelle', { version: VERSION, level: 12, xp: 3400 })); await vanta(300); await s.reload(); await text('1 inne nu.');
    const l = await H.fraga({ gor: 'lage' }); assert(!l.varldar && !l.varld, 'servern vet inget om världar');
    for (const h of ['spelare', 'bottar', 'nybott', 'karta', 'platser', 'event', 'statistik', 'logg', 'spelare-' + l.spelare[0].nr]) { await ga(h); await vanta(700); assert.strictEqual(await s.locator('.varldar:visible').count(), 0, h); assert(!/Amazonas|Afrika|Korallhavet|Nordamerika|Skeppsbiljett|Världar|världarna/.test(await vy()), h); assert(!(await s.locator('#fel').isVisible())); }
    await s.fill('#gKr', '70'); await tryck('Pengar', 'Ge'); await svar('Skickat till Bryggpelle. Kommer fram när spelaren är inne och inte fiskar.'); assert.deepStrictEqual(await fram(bo, 1), { typ: 'pengar', antal: 70 }); await s.selectOption('#gOmr', 'langsjon'); await tryck('Område', 'Öppna'); await svar('Skickat'); assert.deepStrictEqual(await fram(bo, 2), { typ: 'omrade', omrade: 'langsjon' });
    await ga('event'); await s.locator('.evt tr', { has: s.locator('#evnapp') }).getByRole('button').click(); await svar('Startat för alla spelare'); await ga('bottar'); await s.locator('#vy table:not(.evt) tbody tr a').first().click(); await s.waitForSelector('#bNamn'); await s.fill('#bNamn', 'Provbotten'); await s.locator('fieldset', { hasText: 'Favoritsjöar' }).getByRole('button', { name: 'Spara' }).click(); await svar('Sparat');
    assert(!/"(varld|biljett)"/.test(JSON.stringify(fragor)), 'inget om världar skickas till en gammal server'); await bild('gammal'); await H.slut();
  }
};
(async () => { for (const d of DELAR) { await DEL[d](); console.log('Klart: ' + d); } process.exit(0); })().catch(async e => {
  console.error(e); if (MAPP && sida) { console.error(await sida.evaluate(() => [location.hash, document.getElementById('svar').textContent, document.getElementById('felText').textContent]).catch(() => '')); await sida.screenshot({ path: path.join(MAPP, 'v-trasig.png'), fullPage: true }).catch(() => {}); } process.exit(1); });
