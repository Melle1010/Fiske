// Testar kontona (src/konton.js): inloggningen, det sparade spelet, säkerhetskopiorna och kommandona från dashboarden. Kör hela servern i node: node kontotest.mjs
import assert from 'node:assert';
import { server } from './verktyg/lokalt.mjs';
const { kontonyckel, giltigt } = await import('./src/konton.js');      // efter lokalt.mjs, som ger den en låtsas-Cloudflare

const hex = (c, n) => c.repeat(n).slice(0, n), id = n => String(n).padStart(20, 'k'), MIN = 60e3, TIM = 36e5, DAG = 864e5;
let vnr = 0; const ver = () => 'v' + String(++vnr).padStart(9, '0');
const nyckel = t => hex([...t].map(c => c.charCodeAt(0).toString(16)).join('') || 'a', 64), las = t => ({ salt: hex('ab', 32), varv: 600000, nyckel: nyckel(t) });
const meta = (n, o = {}) => ({ id: id(n), namn: 'Kalle ' + n, level: 5, xp: 1000, pengar: 500, fiskar: 30, arter: 12, tid: 3600, start: 1000, ...o });

for (const somna of [false, true]) {
  const S = await server({ somna }), nytt = (namn, n, o = {}) => S.konto({ gor: 'ny', namn, ...las('hemligt' + n), losenord: 'Hemligt Å' + n, enhet: 'iPhone', ver: ver(), meta: meta(n, { namn }), data: 'j{"a":1}', ...o });
  assert.deepStrictEqual(await S.konto({ gor: 'hej' }), { hej: 1 });
  for (const k of [null, 5, {}, { gor: 'x' }, { gor: 'constructor' }, { gor: 'taBort' }]) assert.strictEqual((await S.konto(k)).fel, 'okänt');

  // nytt konto. Samma namn med andra bokstäver är upptaget, och då får spelet kontots salt så att det kan prova att logga in
  const v1 = ver(), a = await nytt('Farmor Åsa', 1, { ver: v1 }); assert(/^[0-9a-f]{64}$/.test(a.token), JSON.stringify(a)); assert.strictEqual(a.namn, 'Farmor Åsa');
  assert.deepStrictEqual(await nytt(' FARMOR  åsa', 2), { fel: 'upptaget', salt: hex('ab', 32), varv: 600000 }); assert.deepStrictEqual(await S.konto({ gor: 'salt', namn: 'farmor åsa' }), { salt: hex('ab', 32), varv: 600000 }); assert.strictEqual((await S.konto({ gor: 'salt', namn: 'Ingen' })).fel, 'finnsinte');
  for (const n of ['', '  ', 'Kuk', 'Fiskare', '!!!', 5]) assert.strictEqual((await nytt(n, 3)).fel, 'namnet', String(n));
  for (const o of [{ nyckel: 'kort' }, { salt: 'x' }, { varv: 5 }, { ver: 'A' }, { data: '' }, { data: 5 }]) assert.strictEqual((await nytt('Fel ' + Object.keys(o), 4, o)).fel, 'okänt'); assert.strictEqual((await nytt('Stor', 4, { data: 'j'.repeat(1.6e6) })).fel, 'stort');
  assert(!JSON.stringify(S.lage()).includes('Hemligt Å1'), 'lösenordet ligger aldrig i klartext'); assert(!JSON.stringify(S.lage().alla).includes(nyckel('hemligt1')) && !JSON.stringify(S.lage().alla).includes(a.token), 'varken nyckeln eller enhetens kod går att läsa i databasen');

  // lösenorden: Melvin kan läsa dem när han ber om det, annars följer de aldrig med. Spelet kan inte fråga efter dem
  const losen = async (visa = true) => { const l = await S.dashboard({ gor: 'lage', visa: { losen: visa } }); assert(!l.fel, l.fel); return l.losen; }; assert.deepStrictEqual(await losen(), [[1, 'Hemligt Å1']]); assert.deepStrictEqual(await losen(1), [[1, 'Hemligt Å1']]); assert.deepStrictEqual(await losen(2), []);
  { const l = await S.dashboard({ gor: 'lage', visa: { konton: 1, logg: 1 } }); assert.strictEqual(l.konton.konton[0].losen, 1); assert(!JSON.stringify(l).includes('Hemligt')); } for (const gor of ['losenorden', 'oppna', 'gom', 'minns', 'krypto']) assert.strictEqual((await S.konto({ gor, token: a.token })).fel, 'okänt');
  // logga in på datorn: rätt lösenord ger hela spelet, fel ger inget
  assert.deepStrictEqual(await S.konto({ gor: 'in', namn: 'farmor åsa', nyckel: nyckel('fel'), losenord: 'gissat', enhet: 'Dator' }), { fel: 'losenordet' }); assert.deepStrictEqual(await losen(), [[1, 'Hemligt Å1']], 'ett fel lösenord sparas inte'); assert.strictEqual((await S.konto({ gor: 'in', namn: 'Ingen', nyckel: nyckel('x') })).fel, 'finnsinte');
  const d = await S.konto({ gor: 'in', namn: 'farmor åsa', nyckel: nyckel('hemligt1'), enhet: 'Windows-dator' }); assert.deepStrictEqual([d.namn, d.ver, d.data, d.meta.xp, d.enhet, d.tvang], ['Farmor Åsa', v1, 'j{"a":1}', 1000, 'iPhone', 0]); assert.notStrictEqual(d.token, a.token);

  // datorn spelar nu: telefonen får inte skriva över, förrän den har hämtat det nya
  const spara = (s, fran, o = {}) => S.konto({ gor: 'spara', token: s.token, fran, ver: ver(), meta: meta(1, { namn: 'Farmor Åsa', ...o.meta }), data: 'j{"a":2}', ...o, ...(o.meta && { meta: meta(1, { namn: 'Farmor Åsa', ...o.meta }) }) });
  assert.deepStrictEqual(await spara(a, [v1]), { annan: 'Windows-dator' });
  const v2 = ver(); assert.deepStrictEqual(await spara(d, ['vfinnsinte', v1], { ver: v2, data: 'j{"dator":1}', meta: { xp: 1500, tid: 5000 } }), { ok: v2 }); assert.deepStrictEqual(await spara(d, [v1], { ver: v2 }), { ok: v2 }, 'samma en gång till');
  const h = await S.konto({ gor: 'las', token: a.token, ver: [v1] }); assert.deepStrictEqual([h.ver, h.data, h.meta.xp, h.enhet], [v2, 'j{"dator":1}', 1500, 'Windows-dator']);
  assert.deepStrictEqual(await spara(a, [v1]), { nyare: 1 }, 'telefonen är den som spelar, men dess spel är äldre'); assert.deepStrictEqual(await S.konto({ gor: 'las', token: a.token, ver: [v1, v2] }), { lika: v2, namn: 'Farmor Åsa' });
  const v3 = ver(); assert.deepStrictEqual(await spara(a, [v2], { ver: v3, meta: { xp: 1600 } }), { ok: v3 }); assert.deepStrictEqual(await spara(d, [v2]), { annan: 'iPhone' });
  let o = await S.dashboard({ gor: 'lage', visa: { konton: 1 } }); assert.strictEqual(o.konton.konton[0].kopior, 0, 'inget har skrivits över');

  // spelaren väljer spelet på datorn i stället: det andra blir en säkerhetskopia. Börjar man om från noll sparas också en kopia
  const v4 = ver(); assert.deepStrictEqual(await spara(d, [v2], { ver: v4, tvinga: 1, data: 'j{"valt":1}', meta: { xp: 900 } }), { ok: v4 }); const v5 = ver(); assert.deepStrictEqual(await spara(d, [v4], { ver: v5, data: 'j{"noll":1}', meta: { xp: 0, start: 2000 } }), { ok: v5 });
  assert.deepStrictEqual(await S.konto({ gor: 'undan', token: d.token, meta: meta(9, { xp: 77 }), data: 'j{"undan":1}' }), { ok: 1 });
  o = await S.dashboard({ gor: 'lage', visa: { konton: 1, kopior: 1 } }); assert(!o.fel, o.fel); assert.deepStrictEqual(o.kopior.rader.map(r => [r.sort, r.meta.xp]), [['undan', 77], ['undan', 900], ['undan', 1600]]);
  assert(!JSON.stringify(o).includes(id(1)), 'spelarens hemliga nummer lämnar aldrig servern'); assert.deepStrictEqual(o.konton.konton[0].enheter.map(e => [e.namn, e.aktiv]).sort(), [['Windows-dator', true], ['iPhone', false]]); assert.deepStrictEqual(o.konton.historik.map(r => r.sort), ['in', 'fel', 'ny']);

  // Melvin lägger tillbaka den bästa kopian: enheten som spelar tar den utan att fråga, och det som låg där är en ny kopia
  let l = await S.dashboard({ gor: 'kontokopia', konto: 1, kopia: o.kopior.rader[2].nr, visa: { kopior: 1 } }); assert(!l.fel, l.fel); assert.deepStrictEqual(l.kopior.rader.map(r => r.meta.xp), [0, 77, 900, 1600]);
  assert.deepStrictEqual(await spara(d, [v5]), { nyare: 1 }); const t = await S.konto({ gor: 'las', token: d.token, ver: [v5] }); assert.deepStrictEqual([t.tvang, t.meta.xp], [1, 1600]); assert.deepStrictEqual(await spara(d, [t.ver], { ver: 'vtillbaka1', meta: { xp: 1600 } }), { ok: 'vtillbaka1' });
  assert((await S.dashboard({ gor: 'kontokopia', konto: 1, kopia: 999 })).fel);

  // en kopia om dagen, de sju senaste, och högst tio undanlagda
  let fran = 'vtillbaka1'; for (let i = 0; i < 12; i++) { await S.ga(DAG); for (let j = 0; j < 3; j++) { const v = ver(); assert.deepStrictEqual(await spara(d, [fran], { ver: v, meta: { xp: 2000 + i * 100 + j } }), { ok: v }); fran = v; await S.ga(MIN); } }
  o = await S.dashboard({ gor: 'lage', visa: { kopior: 1 } }); assert.deepStrictEqual(o.kopior.rader.filter(r => r.sort === 'dag').map(r => r.meta.xp), [3002, 2902, 2802, 2702, 2602, 2502, 2402]);
  for (let i = 0; i < 12; i++) await S.konto({ gor: 'undan', token: d.token, meta: meta(9), data: 'j{}' }); o = await S.dashboard({ gor: 'lage', visa: { kopior: 1 } }); assert.strictEqual(o.kopior.rader.filter(r => r.sort === 'undan').length, 10); assert.strictEqual(o.kopior.rader.filter(r => r.sort === 'dag').length, 7);

  // namnet: byte från spelet, upptaget, och ett namn som Melvin har gett följer med spelet
  const b = await nytt('Bertil', 2); assert.strictEqual((await S.konto({ gor: 'namn', token: b.token, namn: 'farmor åsa' })).fel, 'upptaget'); assert.strictEqual((await S.konto({ gor: 'namn', token: b.token, namn: '<>' })).fel, 'namnet'); assert.deepStrictEqual(await S.konto({ gor: 'namn', token: b.token, namn: "Bertil!" }), { namn: 'Bertil!' });
  assert.strictEqual((await S.konto({ gor: 'salt', namn: 'Bertil' })).fel, 'finnsinte'); const vb = (await S.konto({ gor: 'las', token: b.token, ver: [] })).ver, vb2 = ver();
  await S.konto({ gor: 'spara', token: b.token, fran: [vb], ver: vb2, meta: meta(2, { namn: 'Bertil!' }), data: 'j{}' }); assert((await S.konto({ gor: 'salt', namn: 'Bertil!' })).salt, 'tecknen i namnet är kvar'); const vb3 = ver();
  await S.konto({ gor: 'spara', token: b.token, fran: [vb2], ver: vb3, meta: meta(2, { namn: 'Nytt Namn' }), data: 'j{}' }); assert((await S.konto({ gor: 'salt', namn: 'nytt namn' })).salt); await S.konto({ gor: 'spara', token: b.token, fran: [vb3], ver: ver(), meta: meta(2, { namn: 'Farmor Åsa' }), data: 'j{}' }); assert.strictEqual((await S.konto({ gor: 'in', namn: 'nytt namn', nyckel: nyckel('hemligt2') })).namn, 'Nytt Namn', 'ett upptaget namn tas inte');

  // många fel lösenord: man får vänta, och Melvins nya lösenord släpper in direkt. De som är inloggade är det fortfarande
  for (let i = 0; i < 10; i++) assert.strictEqual((await S.konto({ gor: 'in', namn: 'Nytt Namn', nyckel: nyckel('gissning' + i) }, '9.9.9.' + i)).fel, 'losenordet'); const ratt = () => S.konto({ gor: 'in', namn: 'Nytt Namn', nyckel: nyckel('hemligt2') }, '8.8.8.8'); assert.strictEqual((await ratt()).fel, 'vanta'); await S.ga(16 * MIN); assert((await ratt()).token);
  for (let i = 0; i < 10; i++) await S.konto({ gor: 'in', namn: 'Nytt Namn', nyckel: nyckel('gissning' + i) }, '9.9.9.' + i); l = await S.dashboard({ gor: 'kontolosen', konto: 2, salt: hex('cd', 32), varv: 600000, nyckel: nyckel('fraanmelvin'), losenord: 'från Melvin' }); assert.deepStrictEqual(await losen(2), [[2, 'från Melvin']]); assert(!l.fel, l.fel); assert.strictEqual((await ratt()).fel, 'losenordet');
  const m = await S.konto({ gor: 'in', namn: 'Nytt Namn', nyckel: nyckel('fraanmelvin') }, '8.8.8.8'); assert(m.token); assert.strictEqual((await S.konto({ gor: 'las', token: b.token, ver: [] })).namn, 'Nytt Namn'); assert((await S.dashboard({ gor: 'kontolosen', konto: 2, salt: 'x' })).fel);

  // eget nytt lösenord loggar ut de andra. Logga ut, och ta bort kontot
  assert.deepStrictEqual(await S.konto({ gor: 'losen', token: m.token, ...las('nytt') }), { ok: 1 }); assert.deepStrictEqual(await losen(2), [], 'det gamla gäller inte längre'); assert.deepStrictEqual(await S.konto({ gor: 'losen', token: m.token, ...las('nytt'), losenord: 'nytt' }), { ok: 1 }); assert.deepStrictEqual(await losen(2), [[2, 'nytt']]); assert.strictEqual((await S.konto({ gor: 'las', token: b.token, ver: [] })).fel, 'utloggad'); assert((await S.konto({ gor: 'in', namn: 'nytt namn', nyckel: nyckel('nytt') }, '7.7.7.7')).token);
  assert.deepStrictEqual(await S.konto({ gor: 'ut', token: m.token }), { ok: 1 }); assert.strictEqual((await S.konto({ gor: 'las', token: m.token, ver: [] })).fel, 'utloggad'); for (const x of [undefined, '', 5, hex('a', 64)]) assert.strictEqual((await S.konto({ gor: 'las', token: x })).fel, 'utloggad');
  l = await S.dashboard({ gor: 'kontout', konto: 1 }); assert(!l.fel, l.fel); assert.strictEqual((await S.konto({ gor: 'las', token: d.token, ver: [] })).fel, 'utloggad'); l = await S.dashboard({ gor: 'kontobort', konto: 2, visa: { konton: 1, logg: 1 } }); assert.deepStrictEqual(l.konton.konton.map(k => k.namn), ['Farmor Åsa']); assert(l.logg[0].text.includes('Tog bort kontot')); assert.deepStrictEqual((await losen()).map(([nr]) => nr), [1], 'lösenordet försvinner med kontot'); assert((await S.dashboard({ gor: 'kontobort', konto: 2 })).fel);

  // spelaren i registret har kontot på sin sida, och Melvin kan inte ge någon annans namn
  const s = await S.anslut({ v: 2, ip: '5.5.5.5' }), jag = (n, namn) => ({ id: id(n), namn, level: 20, xp: 700, start: 1000, pengar: 10, tid: 3600, spo: 'bambu', bete: 'mask', bat: 'traeka', omr: ['hemsjon'], kan: 18, idx: [] }); await s.sag([7000, 15000, 0, 0, 0, 'traeka']); await s.sag({ jag: jag(1, 'Farmor Åsa') }); const s2 = await S.anslut({ v: 2, ip: '5.5.5.6' }); await s2.sag([7000, 15000, 0, 0, 0, 'traeka']); await s2.sag({ jag: jag(7, 'Utan konto') });
  l = await S.dashboard({ gor: 'lage', visa: { nr: 1 } }); assert.deepStrictEqual([l.spelaren.namn, l.spelaren.konto.namn, l.spelaren.konto.spelare], ['Farmor Åsa', 'Farmor Åsa', 1]); assert(!JSON.stringify(l).includes(id(1))); assert.strictEqual((await S.dashboard({ gor: 'lage', visa: { nr: 2 } })).spelaren.konto, null);
  const ge = (nr, namn) => S.dashboard({ gor: 'ge', nr: [nr], id: 'gnamn' + ++vnr, gava: { typ: 'namn', namn } }); assert((await ge(2, 'farmor åsa')).fel); assert(!(await ge(1, 'Farmor ÅSA')).fel); assert(!(await ge(2, 'Ledigt')).fel); await s.stang(); await s2.stang();

  // högst femton nya konton i timmen från samma nät, och femton enheter på ett konto
  let antal = 0; for (let i = 0; i < 20; i++) if ((await nytt('Massa ' + String.fromCharCode(65 + i), 40 + i, {})).token) antal++; if (!somna) assert(antal <= 15, antal + ' nya');
  for (let i = 0; i < 17; i++) { await S.ga(MIN); assert((await S.konto({ gor: 'in', namn: 'Farmor Åsa', nyckel: nyckel('hemligt1'), enhet: 'nr ' + i }, '6.6.' + i + '.1')).token); } l = await S.dashboard({ gor: 'lage', visa: { konton: 1 } }); assert.strictEqual(l.konton.konton.find(k => k.namn === 'Farmor Åsa').enheter.length, 15);
  // två år utan att spela
  await S.ga(800 * DAG); await nytt('Efteråt', 90); l = await S.dashboard({ gor: 'lage', visa: { konton: 1 } }); assert.deepStrictEqual(l.konton.konton.map(k => k.namn), ['Efteråt']); assert.deepStrictEqual(S.lage().alla.tabeller.filter(t => t.namn !== 'sqlite_sequence').map(t => [t.namn, t.rader.length]), [['konton', 1], ['spel', 1], ['enheter', 1], ['kopior', 0], ['baser', 0], ['bygger', 0], ['losenord', 1], ['historik', 1]]);
  assert.deepStrictEqual(S.fel, []); S.slut();
}

// ---------------- två enheter samtidigt: länken, och det som behövs för att slå ihop två spel ----------------
{
  const S = await server({}), v = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => 'version' + String(i).padStart(3, '0')), m = meta(1, { namn: 'Farmor' }), gor = (s, gor, o) => ({ gor, token: s.token, ...o }), spara = (s, fran, ver, o = {}) => S.konto(gor(s, 'spara', { fran, ver, meta: m, data: 'j"' + ver + '"', ...o }));
  const t = await S.konto({ gor: 'ny', namn: 'Farmor', ...las('hemligt'), enhet: 'iPhone, Safari', ver: v[0], meta: m, data: 'j"' + v[0] + '"' }), in_ = (o = {}) => ({ gor: 'in', namn: 'Farmor', nyckel: nyckel('hemligt'), enhet: 'Windows-dator, Edge', ...o }), dator = await S.konto(in_());
  // datorn spelar. Telefonen öppnas: datorn får veta det, laddar upp det sista, och det är det spelet som telefonen får
  const ld = await S.lank(dator.token); assert.deepStrictEqual(ld.hort, [{ med: 1 }]); await spara(dator, [v[0]], v[1]); let f = await S.fraga(gor(t, 'las', { ver: [v[0]] })); assert.deepStrictEqual(ld.hort.at(-1), { slapp: 'iPhone, Safari' });
  assert.deepStrictEqual(await spara(dator, [v[1]], v[2]), { ok: v[2] }, 'det sista får komma med'); let r = await f.svar; assert.deepStrictEqual([r.ver, r.data, r.bas], [v[2], 'j"' + v[2] + '"', 'j"' + v[0] + '"'], 'det nya spelet, och det som telefonen bygger på'); assert.deepStrictEqual(ld.hort.at(-1), { paus: 'iPhone, Safari' });
  assert.deepStrictEqual(await spara(dator, [v[2]], v[9]), { annan: 'iPhone, Safari' }); await ld.stang();
  // telefonen har inget nytt och säger det, och datorn loggar in på nytt
  const lt = await S.lank(t.token); assert.deepStrictEqual(await S.konto(gor(t, 'las', { ver: [v[2]] })), { lika: v[2], namn: 'Farmor' }); f = await S.fraga(in_({ ver: [v[2]] })); assert.deepStrictEqual(lt.hort.at(-1), { slapp: 'Windows-dator, Edge' }); await lt.sag({ klar: 1 }); const d2 = await f.svar; assert.deepStrictEqual([d2.ver, d2.bas], [v[2], undefined]);
  // en länk från en enhet som inte spelar får veta det direkt, och en okänd stängs
  const lt2 = await S.lank(t.token); assert.deepStrictEqual(lt2.hort, [{ paus: 'Windows-dator, Edge' }]); const fel = await S.lank(hex('f', 64)); assert(!fel.oppen);
  // nätet kommer tillbaka på telefonen som ingen rör: den tar inte över så länge datorn är öppen
  const l2 = await S.lank(d2.token); assert.deepStrictEqual(await S.konto(gor(t, 'las', { ver: [v[2]], vill: 0 })), { annan: 'Windows-dator, Edge' }); assert.deepStrictEqual(await spara(d2, [v[2]], v[3]), { ok: v[3] });
  // datorn svarar inte: telefonen får vänta några sekunder och tar sedan över. Datorns spel som inte kom med har v3 som bas
  f = await S.fraga(gor(t, 'las', { ver: [v[2]] })); await S.ga(5000); r = await f.svar; assert.deepStrictEqual([r.ver, r.bas], [v[3], 'j"' + v[2] + '"']); assert.deepStrictEqual(await spara(t, [v[3]], v[4]), { ok: v[4] }); await S.ga(200e3);
  // datorns länk har inte hörts av (nätet är borta): då räknas den inte som öppen
  for (const s of S.spelare) s.pling = Infinity; await S.ga(200e3); assert.strictEqual((await S.konto(gor(d2, 'las', { ver: [v[3]] }))).bas, 'j"' + v[3] + '"'); await l2.stang();
  // det ihopslagna laddas upp, och det som låg där är en säkerhetskopia. Telefonen kan sedan bygga på v4
  assert.deepStrictEqual(await spara(d2, [v[4]], v[5], { ihop: 1 }), { ok: v[5] }); let o = await S.dashboard({ gor: 'lage', visa: { kopior: 1 } }); assert.deepStrictEqual(o.kopior.rader.map(k => [k.sort, k.varfor]), [['undan', 'före ihopslagningen']]); r = await S.konto(gor(t, 'las', { ver: [v[3], v[4]] })); assert.deepStrictEqual([r.ver, r.bas], [v[5], 'j"' + v[4] + '"'], 'det senaste som båda har');
  // telefonen hämtade v5 men hann inte börja. Datorn skriver över sitt eget v5: det sparas ändå, för telefonen har det
  await S.konto(gor(d2, 'las', { ver: [v[5]] })); await spara(d2, [v[5]], v[6]); await spara(d2, [v[6]], v[7]); r = await S.konto(gor(t, 'las', { ver: [v[5]] })); assert.deepStrictEqual([r.ver, r.bas], [v[7], 'j"' + v[5] + '"']); r = await S.konto(gor(t, 'las', { ver: ['okand0000'] })); assert.deepStrictEqual([r.ver, r.bas], [v[7], undefined], 'ingen bas: då får man välja');
  // den som blir utloggad av ett nytt lösenord kan också slå ihop
  await S.konto(gor(t, 'losen', las('nytt'))); await spara(t, [v[7]], v[8]); r = await S.konto({ ...in_({ ver: [v[7]] }), nyckel: nyckel('nytt') }); assert.deepStrictEqual([r.ver, r.bas], [v[8], 'j"' + v[7] + '"']);
  // en ensam enhet: en skriven rad per uppladdning, som förut. Och de gamla spelen blir aldrig fler än att det går att spara dem
  let fran = v[8]; const d3 = r; S.nolla(); await S.konto(gor(d3, 'las', { ver: [fran] })); await spara(d3, [fran], 'ensam0000'); S.nolla(); fran = 'ensam0000'; for (let i = 0; i < 10; i++) { const ny = 'ensam' + (1000 + i); await spara(d3, [fran], ny); fran = ny; } assert.strictEqual(S.objekt.get('alla').kostar.rader, 10);
  for (let i = 0; i < 60; i++) { const s = i % 2 ? d3 : t, ny = 'pingis' + (1000 + i); r = await S.konto(gor(s, 'las', { ver: [fran] })); assert(r.lika); assert.deepStrictEqual(await spara(s, [fran], ny), { ok: ny }); fran = ny; } const baser = S.lage().alla.tabeller.find(x => x.namn === 'baser').rader; assert(baser.length <= 7, baser.length + ' baser'); assert.deepStrictEqual(S.fel, []);
  // Melvin loggar ut den som spelar: den får veta det, laddar upp det sista och är sedan utloggad. Svarar den inte loggas den ut ändå
  await S.konto(gor(t, 'las', { ver: [fran] })); let l = await S.lank(t.token), ut = await S.fraga({ gor: 'kontout', konto: 1 }, '', 'skotsel'); assert.deepStrictEqual(l.hort.at(-1), { ut: 1 }); assert.deepStrictEqual(await spara(t, [fran], 'sista00000'), { ok: 'sista00000' }); assert(!(await ut.svar).fel); assert.strictEqual((await spara(t, ['sista00000'], 'sent000000')).fel, 'utloggad');
  const nyin = await S.konto({ ...in_({ ver: ['sista00000'] }), nyckel: nyckel('nytt') }); assert.strictEqual(nyin.ver, 'sista00000'); l = await S.lank(nyin.token); ut = await S.fraga({ gor: 'kontout', konto: 1 }, '', 'skotsel'); await S.ga(5000); assert(!(await ut.svar).fel); assert.strictEqual((await S.konto(gor(nyin, 'las', { ver: [] }))).fel, 'utloggad');
  assert.deepStrictEqual(S.fel, []); S.slut();
}
assert.strictEqual(kontonyckel(' ÅSA  B '), 'åsa b'); assert(giltigt('Åsa') && !giltigt('   ') && !giltigt(null));
console.log('Kontona fungerar.');
