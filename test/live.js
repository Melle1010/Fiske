// Kontrollerar liveeventen: att schemat i live.json är rätt skrivet och att rea och tur gäller precis så länge de ska.
// Körs innan spelet läggs ut (pages.yml):  node test/live.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const las = f => fs.readFileSync(path.join(__dirname, '..', 'prototyp', f), 'utf8');
const window = {}, ctx = vm.createContext({ window, console, addEventListener() {} });
for (const f of ['utrustning.js', 'live.js']) vm.runInContext(las(f), ctx);
const { LIVE, utrustning, UTRUSTNING } = window;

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
const kl = t => LIVE.uppdatera(Date.parse('2026-12-27T' + t));
kl('17:59:59'); assert.deepStrictEqual([utrustning.pris(bat), LIVE.tur()], [6000, 1]);
assert.strictEqual(utrustning.kop('plast'), false, '5 000 kr räcker inte utan rea');
kl('18:00:00'); assert.deepStrictEqual([utrustning.pris(bat), utrustning.pris(spo), LIVE.tur()], [4800, 400, 1], 'bara båtarna blir billigare');
kl('19:30:00'); assert.deepStrictEqual([utrustning.pris(bat), LIVE.tur()], [4800, 1.5], 'två event samtidigt');
assert.strictEqual(utrustning.kop('plast'), true); assert.strictEqual(spara.pengar, 200, 'köpet kostar reapriset');
assert.strictEqual(utrustning.bat().id, 'plast');
kl('20:00:00'); assert.deepStrictEqual([utrustning.pris(bat), LIVE.tur()], [6000, 1.5]);
kl('21:00:00'); assert.deepStrictEqual([LIVE.aktiva.length, LIVE.tur()], [0, 1]);

// 3. Den som redan har den bästa båten ser ingen båtrea
spara.utr.ager = UTRUSTNING.batar.map(b => b.id).concat('bambu', 'mask');
kl('18:30:00'); assert.strictEqual(LIVE.aktiva.length, 0);

// 4. Dolda event gäller men syns inte, och av två likadana gäller det bästa
spara.utr.ager = ['bambu', 'mask', 'traeka']; window.UPPLASNING = { lista: [{ id: 'hemsjon' }, { id: 'storsjon' }], upplast: id => id === 'hemsjon' };
const dag = (typ, procent, egen = {}) => ({ typ, start: '2026-12-27T18:00', timmar: 2, procent, ...egen });
LIVE.schema = { event: [dag('batrea', 50, { visa: false }), dag('napp', 40), dag('napp', 80), dag('sporea', 90), dag('allrea', 10)] }; kl('18:30');
assert.deepStrictEqual([utrustning.pris(bat), LIVE.lapp('bat'), LIVE.rea('spo'), LIVE.rea('bete'), LIVE.rea('kort')], [3000, 50, 90, 10, 10], 'lappen visar alltid det riktiga priset');
assert.strictEqual(LIVE.mer('napp'), 1.8); assert.deepStrictEqual(Array.from(LIVE.synliga, e => e.typ.id).sort(), ['allrea', 'napp', 'sporea']);
LIVE.schema = { event: [dag('batrea', 50, { visa: false }), dag('extratur', 50, { visa: false }), dag('hajfri', 100)] }; kl('18:30');
assert.deepStrictEqual([utrustning.pris(bat), LIVE.lapp('bat'), LIVE.tur(), LIVE.har('hajfri'), LIVE.synliga.length], [3000, 0, 1.5, true, 1], 'ett dolt event har ingen lapp');
// akvariets tid medan spelet var stängt: hälften av tiden med 100 % mer ger 50 % mer
LIVE.schema = { event: [dag('akvarium', 100), dag('akvarium', 40)] };
const vid = t => Date.parse('2026-12-27T' + t); assert.deepStrictEqual([LIVE.snitt('akvarium', vid('17:00'), vid('19:00')), LIVE.snitt('akvarium', vid('21:00'), vid('22:00')), LIVE.snitt('akvarium', vid('18:00'), vid('18:30'))], [1.5, 1, 2]);
// serverns lista: tiderna är sekunder från nu, null = tills vidare, och okända sorter hoppas över
LIVE.schema = null; LIVE.franServern([['e1', 'medvind', 900, 1, -60, 600], ['e2', 'fiskpris', 20, 1, 0, null], ['e3', 'finnsinte', 5, 1, 0, 9], ['e4', 'merxp', 50, 1, 500, 900]]);
assert.deepStrictEqual([LIVE.mer('fart'), LIVE.mer('pris'), LIVE.mer('xp'), LIVE.aktiva[1].vidare], [2, 1.2, 1, true]);
LIVE.franServern([]); assert.strictEqual(LIVE.aktiva.length, 0);

// 5. Spelet, servern och dashboarden känner till samma event med samma gränser, och varje event går att visa
const text = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ut = (f, re) => vm.runInNewContext('(' + re.exec(text(f))[1] + ')');
const iSpelet = Object.fromEntries(Object.values(LIVE.TYPER).map(t => [t.id, t.hogst]));
assert.deepStrictEqual({ ...ut('server/src/register.js', /const EVENT = (\{[\s\S]*?\});/) }, iSpelet, 'EVENT i server/src/register.js');
assert.deepStrictEqual(Array.from(ut('dashboard/sida.html', /const EVENT = (\[[\s\S]*?\n\]);/).filter(e => e.length > 1), e => e[0]).sort(), Object.keys(iSpelet).sort(), 'EVENT i dashboard/sida.html');
for (const t of Object.values(LIVE.TYPER)) for (const p of [1, 50, t.hogst]) for (const x of [t.namn, t.marke(p), t.text(p), t.knapp, t.bild, t.vy, t.klass]) assert(typeof x === 'string' && x && !/undefined|NaN/.test(x), t.id);

console.log(`Liveeventen fungerar. Event i schemat: ${schema.event.length}`);
