// Kontrollerar liveeventen: att schemat i live.json är rätt skrivet och att rea och tur gäller precis så länge de ska.
// Körs innan spelet läggs ut (pages.yml):  node test/live.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const las = f => fs.readFileSync(path.join(__dirname, '..', 'prototyp', f), 'utf8');
const window = {}, ctx = vm.createContext({ window, console, addEventListener() {} });
for (const f of ['utrustning.js', 'boss.js', 'live.js']) vm.runInContext(las(f), ctx);
const { LIVE, utrustning, UTRUSTNING, Boss } = window, ID = JSON.parse(fs.readFileSync(path.join(__dirname, 'sparade-id.json'), 'utf8'));
window.OMRADEN = ID.omraden.map(id => ({ id, namn: id }));

// 1. Schemat: varje rad ska gå att förstå
const schema = JSON.parse(las('live.json'));
assert(Array.isArray(schema.event), 'live.json ska ha en lista som heter "event"');
schema.event.forEach((e, i) => assert(LIVE.tolka({ event: [e] }).length, `Rad ${i + 1} i live.json är fel skriven: ${JSON.stringify(e)}`));
for (const fel of [{ typ: 'finnsinte' }, { typ: 'toString' }, { start: 'i morgon' }, { timmar: 0 }, { procent: -5 }, { procent: 100 }])
  assert.strictEqual(LIVE.tolka({ event: [{ typ: 'batrea', start: '2026-12-27T18:00', timmar: 2, procent: 20, ...fel }] }).length, 0, 'ska hoppas över: ' + JSON.stringify(fel));
assert.strictEqual(LIVE.tolka(null).length, 0);

// 2. Rea och tur gäller från start till slut, och bara då
const spara = { pengar: 5000 }, bat = UTRUSTNING.hitta('bat', 'plast'), spo = UTRUSTNING.hitta('spo', 'glasfiber');
window.SPEL = { S: spara, spara() {}, ritaPengar() {} };
LIVE.schema = { event: [{ typ: 'batrea', start: '2026-12-27T18:00', timmar: 2, procent: 20 }, { typ: 'extratur', start: '2026-12-27T19:00', timmar: 2, procent: 50 }] };
const kl = t => LIVE.uppdatera(Date.parse('2026-12-27T' + t)), utanBoss = () => LIVE.aktiva.filter(e => !e.typ.boss);      // en boss kan vara framme av sig själv
kl('17:59:59'); assert.deepStrictEqual([utrustning.pris(bat), LIVE.tur()], [6000, 1]);
assert.strictEqual(utrustning.kop('plast'), false, '5 000 kr räcker inte utan rea');
kl('18:00:00'); assert.deepStrictEqual([utrustning.pris(bat), utrustning.pris(spo), LIVE.tur()], [4800, 400, 1], 'bara båtarna blir billigare');
kl('19:30:00'); assert.deepStrictEqual([utrustning.pris(bat), LIVE.tur()], [4800, 1.5], 'två event samtidigt');
assert.strictEqual(utrustning.kop('plast'), true); assert.strictEqual(spara.pengar, 200, 'köpet kostar reapriset');
assert.strictEqual(utrustning.bat().id, 'plast');
kl('20:00:00'); assert.deepStrictEqual([utrustning.pris(bat), LIVE.tur()], [6000, 1.5]);
kl('21:00:00'); assert.deepStrictEqual([utanBoss().length, LIVE.tur()], [0, 1]);

// 3. Den som redan har den bästa båten ser ingen båtrea
spara.utr.ager = UTRUSTNING.batar.map(b => b.id).concat('bambu', 'mask');
kl('18:30:00'); assert.strictEqual(utanBoss().length, 0);

// 4. Bossar: raden behöver en boss som finns (och ett område som finns), men ingen procent
const boss = o => LIVE.tolka({ event: [{ typ: 'boss', boss: 'storgadda', start: '2026-12-27T18:00', timmar: 2, ...o }] });
assert.strictEqual(boss({}).length, 1); assert.strictEqual(boss({ omrade: 'storsjon' }).length, 1);
for (const fel of [{ boss: undefined }, { boss: 'finnsinte' }, { boss: 'toString' }, { omrade: 'finnsinte' }, { timmar: 0 }]) assert.strictEqual(boss(fel).length, 0, 'ska hoppas över: ' + JSON.stringify(fel));
for (const [id, b] of Object.entries(Boss.BOSSAR)) {
  for (const [tabell, v] of [['arter', b.art], ['storlek', b.storlek], ['look', b.look], ['orig', b.orig], ['omraden', b.omrade]]) assert(ID[tabell].includes(v), `Bossen ${id}: "${v}" finns inte bland ${tabell}`);
  for (const o of b.fler) assert(ID.omraden.includes(o), `Bossen ${id}: området ${o} finns inte`);
  assert(fs.existsSync(path.join(__dirname, '..', 'prototyp', b.bild)), `Bossen ${id}: bilden ${b.bild} saknas`);
}

// 5. En boss kommer av sig själv var tredje timme och finns kvar i 1,5 timme. En inlagd boss går före, och det finns bara en åt gången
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

console.log(`Liveeventen fungerar. Event i schemat: ${schema.event.length}`);
