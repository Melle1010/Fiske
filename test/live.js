// Kontrollerar liveeventen: att schemat i live.json är rätt skrivet och att rea och tur gäller precis så länge de ska.
// Körs innan spelet läggs ut (pages.yml):  node test/live.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const las = f => fs.readFileSync(path.join(__dirname, '..', 'prototyp', f), 'utf8');
const window = {}, ctx = vm.createContext({ window, console, addEventListener() {} });
for (const f of ['utrustning.js', 'boss.js', 'live.js']) vm.runInContext(las(f), ctx);
const { LIVE, utrustning, UTRUSTNING, Boss } = window, ID = JSON.parse(fs.readFileSync(path.join(__dirname, 'sparade-id.json'), 'utf8'));
window.OMRADEN = ID.omraden.map(id => ({ id, namn: id }));
const KVART = LIVE.AUTO.minuter; LIVE.AUTO.minuter = 0;      // de slumpade eventen är avstängda tills de testas i del 8

// 1. Schemat: varje rad ska gå att förstå
const schema = JSON.parse(las('live.json'));
assert(Array.isArray(schema.event), 'live.json ska ha en lista som heter "event"');
schema.event.forEach((e, i) => assert(LIVE.tolka({ event: [e] }).length, `Rad ${i + 1} i live.json är fel skriven: ${JSON.stringify(e)}`));
for (const fel of [{ typ: 'finnsinte' }, { typ: 'toString' }, { start: 'i morgon' }, { timmar: 0 }, { procent: -5 }, { procent: 100 }])
  assert.strictEqual(LIVE.tolka({ event: [{ typ: 'batrea', start: '2026-12-27T18:00', timmar: 2, procent: 20, ...fel }] }).length, 0, 'ska hoppas över: ' + JSON.stringify(fel));
assert.strictEqual(LIVE.tolka(null).length, 0);

// 2. Rea och tur gäller från start till slut, och bara då
const spara = { pengar: 3500 }, bat = UTRUSTNING.hitta('bat', 'plast'), spo = UTRUSTNING.hitta('spo', 'glasfiber');
window.SPEL = { lookKlass: l => l, S: spara, spara() {}, ritaPengar() {} };
LIVE.schema = { event: [{ typ: 'batrea', start: '2026-12-27T18:00', timmar: 2, procent: 20 }, { typ: 'extratur', start: '2026-12-27T19:00', timmar: 2, procent: 50 }] };
const kl = t => LIVE.uppdatera(Date.parse('2026-12-27T' + t)), utanBoss = () => LIVE.aktiva.filter(e => !e.typ.boss);      // en boss kan vara framme av sig själv
kl('17:59:59'); assert.deepStrictEqual([utrustning.pris(bat), LIVE.tur()], [4000, 1]);
assert.strictEqual(utrustning.kop('plast'), false, '3 500 kr räcker inte utan rea');
kl('18:00:00'); assert.deepStrictEqual([utrustning.pris(bat), utrustning.pris(spo), LIVE.tur()], [3200, 300, 1], 'bara båtarna blir billigare');
kl('19:30:00'); assert.deepStrictEqual([utrustning.pris(bat), LIVE.tur()], [3200, 1.5], 'två event samtidigt');
assert.strictEqual(utrustning.kop('plast'), true); assert.strictEqual(spara.pengar, 300, 'köpet kostar reapriset');
assert.strictEqual(utrustning.bat().id, 'plast');
kl('20:00:00'); assert.deepStrictEqual([utrustning.pris(bat), LIVE.tur()], [4000, 1.5]);
kl('21:00:00'); assert.deepStrictEqual([utanBoss().length, LIVE.tur()], [0, 1]);

// 3. Den som redan har den bästa båten ser ingen båtrea
spara.utr.ager = UTRUSTNING.batar.map(b => b.id).concat('bambu', 'mask');
kl('18:30:00'); assert.strictEqual(utanBoss().length, 0);

// 4. Dolda event gäller men syns inte, och av två likadana gäller det bästa
spara.utr.ager = ['bambu', 'mask', 'traeka']; window.UPPLASNING = { lista: [{ id: 'hemsjon' }, { id: 'storsjon' }], upplast: id => id === 'hemsjon' };
const dag = (typ, procent, egen = {}) => ({ typ, start: '2026-12-27T18:00', timmar: 2, procent, ...egen });
LIVE.schema = { event: [dag('batrea', 50, { visa: false }), dag('napp', 40), dag('napp', 80), dag('sporea', 90), dag('allrea', 10)] }; kl('18:30');
assert.deepStrictEqual([utrustning.pris(bat), LIVE.lapp('bat'), LIVE.rea('spo'), LIVE.rea('bete'), LIVE.rea('kort')], [2000, 50, 90, 10, 10], 'lappen visar alltid det riktiga priset');
assert.strictEqual(LIVE.mer('napp'), 1.8); assert.deepStrictEqual(Array.from(LIVE.synliga, e => e.typ.id).filter(t => t !== 'boss').sort(), ['allrea', 'napp', 'sporea']);
LIVE.schema = { event: [dag('batrea', 50, { visa: false }), dag('extratur', 50, { visa: false }), dag('hajfri', 100)] }; kl('18:30');
assert.deepStrictEqual([utrustning.pris(bat), LIVE.lapp('bat'), LIVE.tur(), LIVE.har('hajfri'), LIVE.synliga.filter(e => !e.typ.boss).length], [2000, 0, 1.5, true, 1], 'ett dolt event har ingen lapp');
// akvariets tid medan spelet var stängt: hälften av tiden med 100 % mer ger 50 % mer
LIVE.schema = { event: [dag('akvarium', 100), dag('akvarium', 40)] };
const vid = t => Date.parse('2026-12-27T' + t); assert.deepStrictEqual([LIVE.snitt('akvarium', vid('17:00'), vid('19:00')), LIVE.snitt('akvarium', vid('21:00'), vid('22:00')), LIVE.snitt('akvarium', vid('18:00'), vid('18:30'))], [1.5, 1, 2]);
// serverns lista: tiderna är sekunder från nu, null = tills vidare, och okända sorter hoppas över
LIVE.schema = null; LIVE.franServern([['e1', 'medvind', 900, 1, -60, 600], ['e2', 'fiskpris', 20, 1, 0, null], ['e3', 'finnsinte', 5, 1, 0, 9], ['e4', 'merxp', 50, 1, 500, 900]]);
assert.deepStrictEqual([LIVE.mer('fart'), LIVE.mer('pris'), LIVE.mer('xp'), LIVE.aktiva[1].vidare], [2, 1.2, 1, true]);
LIVE.franServern([]); assert.strictEqual(utanBoss().length, 0);

// negativa event: motsatserna. Bra och dåliga räknas ihop, och av två dåliga av samma sort gäller det starkaste
spara.utr.ager = ['bambu', 'mask', 'traeka']; const nara = (a, b) => assert(Math.abs(a - b) < 1e-9, a + ' ska vara ' + b);
LIVE.schema = { event: [dag('otur', 50), dag('otur', 20), dag('trogt', 100), dag('hajvarning', 1000), dag('motvind', 30), dag('dyrabatar', 20), dag('alltdyrare', 50, { visa: false }), dag('enfisk'), dag('grumligt')] }; kl('18:30');
nara(LIVE.tur(), .5); nara(LIVE.mer('napp'), .5); nara(LIVE.mer('haj'), 11); nara(LIVE.mer('fart'), .7);
assert.deepStrictEqual([utrustning.pris(bat), utrustning.pris(spo), LIVE.lapp('bat'), LIVE.lapp('spo'), LIVE.har('enfisk'), LIVE.har('grumligt'), LIVE.syns('tur')], [6000, 450, -50, 0, true, true, false], 'dyrare, och ett dolt event har ingen lapp');
LIVE.schema = { event: [dag('otur', 50), dag('extratur', 100), dag('batrea', 50), dag('dyrabatar', 50), dag('akvarietrott', 100), dag('smafisk', 95), dag('langsamlevel', 100)] }; kl('18:30');
nara(LIVE.tur(), 1); assert.strictEqual(utrustning.pris(bat), 3000); nara(LIVE.snitt('akvarium', vid('17:00'), vid('19:00')), .5); nara(LIVE.mer('storlek'), .05); nara(LIVE.mer('xp'), 0);
LIVE.schema = null;

// 5. Spelet, servern och dashboarden känner till samma event med samma gränser, och varje event går att visa
const text = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ut = (f, re) => vm.runInNewContext('(' + re.exec(text(f))[1] + ')');
const iSpelet = Object.fromEntries(Object.values(LIVE.TYPER).map(t => [t.id, t.hogst]));
assert.deepStrictEqual({ ...ut('server/src/register.js', /const EVENT = (\{[\s\S]*?\});/) }, iSpelet, 'EVENT i server/src/register.js');
assert.deepStrictEqual(Array.from(ut('server/src/register.js', /export const NEGATIVA = (\[[\s\S]*?\]);/)).sort(), Object.values(LIVE.TYPER).filter(t => t.negativ).map(t => t.id).sort(), 'NEGATIVA i server/src/register.js');
assert.deepStrictEqual(Array.from(ut('dashboard/sida.html', /const EVENT = (\[[\s\S]*?\n\]);/).filter(e => e.length > 1), e => e[0]).sort(), Object.keys(iSpelet).sort(), 'EVENT i dashboard/sida.html');
for (const t of Object.values(LIVE.TYPER)) if (t.id !== 'boss') for (const p of [1, 50, t.hogst]) for (const x of [t.namn, t.marke(p), t.text(p), t.knapp, t.bild, t.vy, t.klass]) assert(typeof x === 'string' && x && !/undefined|NaN/.test(x), t.id);

assert(LIVE.TYPER.regn.marke() === `+${+/const BONUS = ([\d.]+)/.exec(las('regnbonus.js'))[1] * 100} %` && LIVE.TYPER.regn.text().includes(LIVE.TYPER.regn.marke().slice(1)) && !LIVE.AUTO.sorter.regn, 'regnet säger rätt bonus, och startas bara från dashboarden');

// Sagofiske: 400 % är 5 gånger så stor chans, och kortet säger samma sak som gäller. Det kommer också av sig själv, med den styrkan
{ const t = LIVE.TYPER.sagofiske; LIVE.schema = { event: [dag('sagofiske', 400)] }; kl('18:30'); assert.deepStrictEqual([LIVE.mer('saga'), LIVE.tur(), t.marke(400), t.text(400), t.marke(57), LIVE.AUTO.sorter.sagofiske], [5, 1, '5 gånger', 'Det är 5 gånger så stor chans att en sagofisk nappar.', '1,57 gånger', 400]); kl('20:00'); assert.strictEqual(LIVE.mer('saga'), 1); LIVE.schema = null; }

// 6. Bossar: raden behöver en boss som finns (och ett område som finns), men ingen procent
const boss = o => LIVE.tolka({ event: [{ typ: 'boss', boss: 'storgadda', start: '2026-12-27T18:00', timmar: 2, ...o }] });
assert.strictEqual(boss({}).length, 1); assert.strictEqual(boss({ omrade: 'storsjon' }).length, 1);
for (const fel of [{ boss: undefined }, { boss: 'finnsinte' }, { boss: 'toString' }, { omrade: 'finnsinte' }, { timmar: 0 }, { niva: 0 }, { niva: 4 }, { niva: '2' }, { niva: null }]) assert.strictEqual(boss(fel).length, 0, 'ska hoppas över: ' + JSON.stringify(fel));
for (const [id, b] of Object.entries(Boss.BOSSAR)) {
  assert.strictEqual(boss({ boss: id })[0].typ.niva, 2, 'utan nivå gäller nivå 2');
  for (const niva of [1, 2, 3]) {
    const t = boss({ boss: id, niva })[0].typ; assert.strictEqual(t.niva, niva); for (const x of [t.namn, t.text(), t.knapp, t.bild, t.topp, t.klass]) assert(typeof x === 'string' && x && !/undefined|NaN/.test(x), id);
    assert(t.topp.includes('Nivå ' + niva)); assert(fs.existsSync(path.join(__dirname, '..', 'prototyp', Boss.bildFor(b, niva))), `Bossen ${id}: bilden på nivå ${niva} saknas (node boss/bilder.cjs)`);
  }
  for (const [tabell, v] of [['arter', b.art], ['look', b.look], ['omraden', b.omrade]]) assert(ID[tabell].includes(v), `Bossen ${id}: "${v}" finns inte bland ${tabell}`);
  for (const o of b.fler) assert(ID.omraden.includes(o), `Bossen ${id}: området ${o} finns inte`);
}

// 7. En boss kommer av sig själv var tredje timme och finns kvar i 1,5 timme. En inlagd boss går före, och det finns bara en åt gången
LIVE.schema = { event: [] };
const T0 = Date.UTC(2026, 11, 27), MIN = 60e3, bossar = t => { LIVE.uppdatera(t); return LIVE.aktiva.filter(e => e.typ.boss); };
const sedda = new Set(), platser = new Set();
for (let m = 0; m < 9 * 24 * 60; m += 5) {
  const L = bossar(T0 + m * MIN), pass = Math.floor(m / 180);
  assert.strictEqual(L.length, m % 180 < 90 ? 1 : 0, `fel antal bossar efter ${m} minuter`);
  if (L.length) { assert.deepStrictEqual([L[0].start, L[0].slut], [T0 + pass * 180 * MIN, T0 + (pass * 180 + 90) * MIN]); sedda.add(L[0].id); platser.add(L[0].typ.boss.id + ' ' + L[0].typ.omrade); }
}
assert.strictEqual(sedda.size, 9 * 8, 'varje boss har ett eget id, så att den som är fångad inte blandas ihop med nästa');
assert.strictEqual(platser.size, Object.values(Boss.BOSSAR).reduce((n, b) => n + 1 + b.fler.length, 0), 'alla bossar kommer till alla sina områden');
const fran = T0 + 30 * MIN, inlagd = { typ: 'boss', boss: 'urstor', start: new Date(fran).toISOString(), timmar: 2 };
assert.notStrictEqual(bossar(fran)[0].typ.boss.id, 'urstor'); LIVE.schema = { event: [inlagd] };
for (const m of [0, 45, 90, 119]) { const L = bossar(fran + m * MIN); assert.deepStrictEqual([L.length, L[0].typ.boss.id, L[0].slut], [1, 'urstor', fran + 120 * MIN]); }
assert.strictEqual(bossar(fran + 121 * MIN).length, 0); LIVE.schema = { event: [] };
// från dashboarden: bossen ligger på samma ställe för alla, hur deras klockor än går, för stället väljs av eventets id
LIVE.franServern([['ebossx0', 'boss', 100, 1, -60, 600, { boss: 'jattemal', omrade: 'langsjon' }], ['ebossx1', 'boss', 100, 1, 0, 600, { boss: 'finnsinte' }], ['ebossx2', 'boss', 100, 1, 0, 600]]);
{ const L = LIVE.aktiva.filter(e => e.typ.boss); assert.deepStrictEqual([L.length, L[0].typ.boss.id, L[0].typ.omrade, L[0].typ.fro, L[0].id], [1, 'jattemal', 'langsjon', 'ebossx0', 'ebossx0']); } LIVE.franServern([]);
// En sagofisk kommer som boss med 1 procents chans varje hel timme, är kvar i tio minuter och går före alla andra bossar, även de som är inlagda
for (const f of ['saga.js', 'bossplatser.js']) vm.runInContext(las(f), ctx);
{ const TIM = 60 * MIN, sagor = []; for (let i = 0; i < 24 * 365 * 5; i++) if (Boss.autoSaga(T0 + i * TIM)) sagor.push(T0 + i * TIM); assert(Math.abs(sagor.length / (24 * 365 * 5) - .01) < .002, 'chansen: ' + sagor.length);
  const med = sagor.find(t => Boss.auto(t)), utan = sagor.find(t => !Boss.auto(t)); for (const t of [med, utan]) {
    const [e, ...fler] = bossar(t), v = t === med ? 1 : 0; assert.strictEqual(fler.length, 0); assert(e.typ.boss.saga && e.start === t && e.slut === t + 10 * MIN); assert.strictEqual(bossar(t + 10 * MIN - 1)[0].id, e.id); assert.deepStrictEqual(Array.from(bossar(t + 10 * MIN), x => !!x.typ.boss.saga), v ? [false] : [], 'sedan är den vanliga tillbaka');
    for (const x of [e.typ.namn, e.typ.text(), e.typ.knapp, e.typ.bild, e.typ.topp, e.typ.klass]) assert(typeof x === 'string' && x && !/undefined|NaN|Nivå|×/.test(x), x); assert(ID.omraden.includes(e.typ.omrade)); assert.strictEqual(e.typ.niva, 0);
  }
  LIVE.schema = { event: [{ ...inlagd, start: new Date(med - MIN).toISOString() }] }; assert.strictEqual(bossar(med - 1)[0].typ.boss.id, 'urstor'); assert(bossar(med)[0].typ.boss.saga); assert.strictEqual(bossar(med + 10 * MIN)[0].typ.boss.id, 'urstor');
  LIVE.schema = { event: [inlagd, { ...inlagd, boss: 'fenixfisken' }] }; assert.strictEqual(bossar(fran)[0].typ.boss.id, 'fenixfisken'); LIVE.schema = { event: [] };
  for (const f of window.Saga.FISKAR) { const [e] = boss({ boss: f.id, niva: 3 }); assert.deepStrictEqual([e.typ.namn, e.typ.niva], [f.namn, 0]); assert(fs.existsSync(path.join(__dirname, '..', 'prototyp', f.img))); } assert.strictEqual(boss({ boss: 'drakgaddan', omrade: 'finnsinte' }).length, 0); }
// event utan styrka behöver ingen procent i live.json
assert.strictEqual(LIVE.tolka({ event: [{ typ: 'hajfri', start: '2026-12-27T18:00', timmar: 2 }] }).length, 1); assert.strictEqual(LIVE.tolka({ event: [{ typ: 'napp', start: '2026-12-27T18:00', timmar: 2 }] }).length, 0);

// 8. Varannan timme kommer ett slumpat event som varar i en kvart. Alla sorter kommer en gång innan någon kommer igen
LIVE.AUTO.minuter = KVART; assert.deepStrictEqual([LIVE.AUTO.var, KVART], [2, 15]);
const SORTER = Object.keys(LIVE.AUTO.sorter), slumpade = t => { LIVE.uppdatera(t); return LIVE.aktiva.filter(e => e.auto); }, PASS = 120 * MIN;
let F0 = Date.UTC(2026, 11, 26, 23); assert.strictEqual(slumpade(F0).length, 1, 'de börjar 00, 02, 04 … svensk vintertid'); while (((F0 / MIN / 60 - 1) / 2) % SORTER.length) F0 += PASS;      // början av en ny omgång
for (const [id, p] of Object.entries(LIVE.AUTO.sorter)) assert(LIVE.TYPER[id] && id !== 'boss' && p > 0 && p <= LIVE.TYPER[id].hogst, 'AUTO i live.js: ' + id);
spara.utr.ager = ['bambu', 'mask', 'traeka']; const vanlig = [];
for (let m = 0; m < 5 * SORTER.length * 120; m++) {
  const L = slumpade(F0 + m * MIN); assert.strictEqual(L.length, m % 120 < 15 ? 1 : 0, `fel antal slumpade event efter ${m} minuter`);
  if (L.length) { assert.deepStrictEqual([L[0].start, L[0].slut, L[0].visa], [F0 + (m - m % 120) * MIN, F0 + (m - m % 120 + 15) * MIN, true]); if (m % 120) assert.strictEqual(L[0].typ.id, vanlig[vanlig.length - 1]); else vanlig.push(L[0].typ.id); }
}
assert.deepStrictEqual(SORTER.map(id => vanlig.filter(x => x === id).length), SORTER.map(() => 5), 'alla sorter kommer lika ofta');
vanlig.forEach((id, i) => assert.notStrictEqual(id, vanlig[i + 1], 'aldrig samma två gånger i rad'));
// den som har köpt allt får samma event som alla andra, och något annat i stället för rea
const reor = id => !!LIVE.TYPER[id].rea, vid2 = i => slumpade(F0 + i * PASS)[0].typ.id;
spara.utr.ager = [...UTRUSTNING.batar, ...UTRUSTNING.spon, ...UTRUSTNING.beten].map(x => x.id); window.UPPLASNING.upplast = () => true;
vanlig.forEach((id, i) => { const har = vid2(i); assert(reor(id) ? !reor(har) : har === id, `${id} blev ${har}`); });
spara.utr.ager = ['bambu', 'mask', 'traeka']; window.UPPLASNING.upplast = id => id === 'hemsjon';
// Melvins eget event går före ett slumpat som ändrar samma sak, även när hans är svagare. Annars gäller båda
const eget = (i, typ, procent, o) => { LIVE.schema = { event: [{ typ, procent, start: F0 + i * PASS - 60 * MIN, timmar: 2, ...o }] }; return vid2(i); };
{ const i = vanlig.indexOf('extratur'), a = eget(i, 'extratur', 10); assert.notStrictEqual(a, 'extratur'); assert.deepStrictEqual([LIVE.tur(), LIVE.aktiva.filter(e => e.auto).length], [1.1, 1]);
  assert.notStrictEqual(eget(i, 'extratur', 10, { visa: false }), 'extratur'); assert.strictEqual(eget(i, 'napp', 10), 'extratur'); assert.deepStrictEqual([LIVE.tur(), LIVE.mer('napp')], [1.5, 1.1]); }
{ const a = eget(vanlig.indexOf('allrea'), 'batrea', 10); assert(!LIVE.TYPER[a].rea || !LIVE.TYPER[a].rea.includes('bat')); assert.strictEqual(LIVE.rea('bat'), 10); }
LIVE.schema = { event: [] }; for (const t of [0, -5e12]) assert(slumpade(t).length <= 1);      // en telefon med helt fel klocka får inte stanna spelet
// akvariet räknar med dem även när spelet har varit stängt: en kvart med 100 % mer på en timme ger 25 % mer
LIVE.schema = { event: [] }; { const t = F0 + vanlig.indexOf('akvarium') * PASS; assert.deepStrictEqual([LIVE.snitt('akvarium', t, t + 60 * MIN), LIVE.snitt('akvarium', t + 15 * MIN, t + 60 * MIN)], [1.25, 1]); }

console.log(`Liveeventen fungerar. Event i schemat: ${schema.event.length}`);
