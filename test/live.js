// Kontrollerar liveeventen: att schemat i live.json är rätt skrivet och att rea och tur gäller precis så länge de ska.
// Körs innan spelet läggs ut (pages.yml):  node test/live.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const las = f => fs.readFileSync(path.join(__dirname, '..', 'prototyp', f), 'utf8');
const window = {}, ctx = vm.createContext({ window, console, addEventListener() {} });
for (const f of ['utrustning.js', 'schema.js', 'bossplatser.js', 'boss.js', 'live.js']) vm.runInContext(las(f), ctx);
const { LIVE, SCHEMA, utrustning, UTRUSTNING, Boss } = window, ID = JSON.parse(fs.readFileSync(path.join(__dirname, 'sparade-id.json'), 'utf8'));
window.OMRADEN = ID.omraden.map(id => ({ id, namn: id }));
LIVE.slump = false;      // de slumpade eventen är avstängda tills de testas i del 8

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
LIVE.schema = null; LIVE.franServern([['e1', 'medvind', 900, 1, -60, 600], ['e2', 'fiskpris', 20, 1, 0, null], ['e3', 'finnsinte', 5, 1, 0, 9], ['e4', 'napp', 50, 1, 500, 900]]);
assert.deepStrictEqual([LIVE.mer('fart'), LIVE.mer('pris'), LIVE.mer('napp'), LIVE.aktiva[1].vidare], [2, 1.2, 1, true]);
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
assert.deepStrictEqual(Array.from(ut('dashboard/sida/ord.js', /const EVENT = (\[[\s\S]*?\n\]);/).filter(e => e.length > 1), e => e[0]).sort(), Object.keys(iSpelet).sort(), 'EVENT i dashboard/sida/ord.js');
for (const t of Object.values(LIVE.TYPER)) if (t.id !== 'boss') for (const p of [1, 50, t.hogst]) for (const x of [t.namn, t.marke(p), t.text(p), t.knapp, t.bild, t.vy, t.klass]) assert(typeof x === 'string' && x && !/undefined|NaN/.test(x), t.id);

assert(LIVE.TYPER.regn.marke() === `+${+/const BONUS = ([\d.]+)/.exec(las('regnbonus.js'))[1] * 100} %` && LIVE.TYPER.regn.text().includes(LIVE.TYPER.regn.marke().slice(1)), 'regnet säger rätt bonus');

// Sagofiske: 400 % är 5 gånger så stor chans, och kortet säger samma sak som gäller
{ const t = LIVE.TYPER.sagofiske; LIVE.schema = { event: [dag('sagofiske', 400)] }; kl('18:30'); assert.deepStrictEqual([LIVE.mer('saga'), LIVE.tur(), t.marke(400), t.text(400), t.marke(57)], [5, 1, '5 gånger', 'Det är 5 gånger så stor chans att en sagofisk nappar.', '1,57 gånger']); kl('20:00'); assert.strictEqual(LIVE.mer('saga'), 1); LIVE.schema = null; }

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

// 7. Bossarna kommer av sig själva ungefär en gång i timmen (schema.js, tiderna och chanserna kollas i server/bosstest.mjs), och en inlagd boss visas samtidigt
LIVE.schema = { event: [] };
const T0 = Date.UTC(2026, 11, 27), MIN = 60e3, bossar = t => { LIVE.uppdatera(t); return LIVE.aktiva.filter(e => e.typ.boss); }, saga = e => e.typ.boss.saga;
const sedda = new Set(), platser = new Set(); let dubbel = 0;
for (let m = 0; m < 60 * 24 * 60; m += 5) {
  const L = bossar(T0 + m * MIN).filter(e => !saga(e)), rader = Boss.auto(T0 + m * MIN).filter(b => Date.parse(b.start) <= T0 + m * MIN && Date.parse(b.start) + b.timmar * 3600e3 > T0 + m * MIN);
  assert.strictEqual(L.length, rader.length); assert.strictEqual(LIVE.synliga.filter(e => e.typ.boss && !saga(e)).length, L.length, 'båda syns'); L.forEach(e => { sedda.add(e.id); platser.add(e.typ.boss.id + ' ' + e.typ.omrade); });
  if (L.length === 2) { dubbel ||= T0 + m * MIN; assert(L[0].id !== L[1].id && L[0].typ.omrade !== L[1].typ.omrade); }
}
assert(sedda.size > 60 * 24 * .9 && sedda.size < 60 * 24 * 1.1, 'ungefär en i timmen, och varje boss har ett eget id så att den som är fångad inte blandas ihop med nästa: ' + sedda.size);
assert.strictEqual(platser.size, Object.values(Boss.BOSSAR).reduce((n, b) => n + 1 + b.fler.length, 0), 'alla bossar kommer till alla sina områden');
const fran = dubbel, inlagd = { typ: 'boss', boss: 'urstor', start: new Date(fran).toISOString(), timmar: 2 }, forut = Array.from(bossar(fran), e => e.id);
LIVE.schema = { event: [inlagd] }; assert.deepStrictEqual(Array.from(bossar(fran), e => e.id).sort(), [...forut, 'bossurstor' + fran].sort(), 'den inlagda och de som kom av sig själva är framme samtidigt'); LIVE.schema = { event: [] };
// från dashboarden: bossen ligger på samma ställe för alla, hur deras klockor än går, för stället väljs av eventets id
LIVE.franServern([['ebossx0', 'boss', 100, 1, -60, 600, { boss: 'jattemal', omrade: 'langsjon' }], ['ebossx1', 'boss', 100, 1, 0, 600, { boss: 'finnsinte' }], ['ebossx2', 'boss', 100, 1, 0, 600]]);
{ const L = LIVE.aktiva.filter(e => e.typ.boss && e.id[0] === 'e'); assert.deepStrictEqual([L.length, L[0].typ.boss.id, L[0].typ.omrade, L[0].typ.fro, L[0].id], [1, 'jattemal', 'langsjon', 'ebossx0', 'ebossx0']); } LIVE.franServern([]);
// En sagofisk kommer som boss med 1 procents chans varje hel timme och är kvar i tio minuter
vm.runInContext(las('saga.js'), ctx);
{ const TIM = 60 * MIN, sagor = []; for (let i = 0; i < 24 * 365 * 5; i++) if (Boss.autoSaga(T0 + i * TIM)) sagor.push(T0 + i * TIM); assert(Math.abs(sagor.length / (24 * 365 * 5) - .01) < .002, 'chansen: ' + sagor.length);
  for (const t of sagor.slice(0, 5)) {
    const [e, ...fler] = bossar(t).filter(saga); assert.strictEqual(fler.length, 0); assert(e.start === t && e.slut === t + 10 * MIN); assert.strictEqual(bossar(t + 10 * MIN - 1).filter(saga)[0].id, e.id); assert(!bossar(t + 10 * MIN).some(saga));
    for (const x of [e.typ.namn, e.typ.text(), e.typ.knapp, e.typ.bild, e.typ.topp, e.typ.klass]) assert(typeof x === 'string' && x && !/undefined|NaN|Nivå|×/.test(x), x); assert(ID.omraden.includes(e.typ.omrade)); assert.strictEqual(e.typ.niva, 0);
  }
  for (const f of window.Saga.FISKAR) { const [e] = boss({ boss: f.id, niva: 3 }); assert.deepStrictEqual([e.typ.namn, e.typ.niva], [f.namn, 0]); assert(fs.existsSync(path.join(__dirname, '..', 'prototyp', f.img))); } assert.strictEqual(boss({ boss: 'drakgaddan', omrade: 'finnsinte' }).length, 0); }
// event utan styrka behöver ingen procent i live.json
assert.strictEqual(LIVE.tolka({ event: [{ typ: 'hajfri', start: '2026-12-27T18:00', timmar: 2 }] }).length, 1); assert.strictEqual(LIVE.tolka({ event: [{ typ: 'napp', start: '2026-12-27T18:00', timmar: 2 }] }).length, 0);

// 8. Varje halvtimme lottas eventen (schema.js). Servern har en exakt kopia av filen
LIVE.slump = true; assert.strictEqual(text('prototyp/schema.js'), text('server/src/schema.js'), 'kopiera prototyp/schema.js till server/src/schema.js');
const E = SCHEMA.EVENT, PASS = E.pass * MIN, VECKA = 7 * 24 * 60 * MIN, slumpade = t => { LIVE.uppdatera(t); return LIVE.aktiva.filter(e => e.auto); }, ihop = L => Array.from(L, e => e.typ.id || e.typ).sort().join();
// bara event som finns och aldrig ett negativt, med styrkor inom gränserna
for (const typ of [...Object.keys(E.sorter), ...Object.values(E.paket).flat(), ...E.fest.sorter, ...SCHEMA.BOSS.bonus.sorter]) { const t = LIVE.TYPER[typ], [fran, till] = E.sorter[typ].styrka || [1, 1]; assert(t && typ !== 'boss' && !t.negativ && !t.minus && fran > 0 && till >= fran && till <= t.hogst, 'schema.js: ' + typ); }
const ANTAL = 20 * VECKA / PASS, hur = [0, 0, 0, 0, 0, 0], kom = {}, styrkor = {}; let forra = null, F0 = Math.ceil(T0 / VECKA) * VECKA, sammaIgen = 0; const fester = [];
for (let i = 0; i < ANTAL; i++) {
  const p = SCHEMA.event(F0 + i * PASS), langd = (p.slut - p.start) / MIN; hur[p.event.length]++; assert(p.start >= F0 + i * PASS && p.slut <= F0 + (i + 1) * PASS && (p.event.some(e => e.typ === 'autofiske') ? langd === 5 && p.event.length === 1 && !p.paket : langd >= 8 && langd <= 20), 'tiden: ' + langd); assert(!p.reserv.some(e => e.typ === 'autofiske'), 'autofiske får inte ersätta ett längre event');
  assert(p.event.length || !forra || forra.event.length, 'aldrig tomt två gånger i rad'); assert.strictEqual(p.fest, p.event.length === 5); assert.strictEqual(new Set(p.event.map(e => e.typ)).size, p.event.length); if (p.fest) { assert(p.paket === 'Fiskefest' && langd === 20); fester.push(p.start); const h = new Date(p.start).getUTCHours(); assert(h >= 7 && h < 20, 'fest på natten'); }
  for (const e of p.event) { kom[e.typ] = (kom[e.typ] || 0) + 1; (styrkor[e.typ] ||= new Set()).add(e.procent); if (forra && forra.event.some(f => f.typ === e.typ)) sammaIgen++; } if (p.event.length) forra = p; else forra = { event: [] };
}
const del = n => hur[n] / ANTAL; { const dygn = kom.autofiske / ANTAL * 48; assert(dygn > 2.5 && dygn < 3.7, 'autofiske per dygn: ' + dygn); } assert(Math.abs(del(0) - .29) < .03 && Math.abs(del(1) - .48) < .04 && Math.abs(del(2) - .17) < .03 && Math.abs(del(3) - .05) < .02 && del(5) > .005 && del(5) < .02 && !hur[4], 'hur många på en gång: ' + hur);
assert.strictEqual(fester.length, 80, 'fyra fester i veckan'); assert(fester.every((t, i) => !i || t - fester[i - 1] < 84 * 60 * MIN), 'aldrig långt mellan festerna'); assert(new Set(fester.map(t => new Date(t).getUTCHours())).size > 8, 'festerna kommer på olika tider');
assert(Object.keys(E.sorter).every(typ => kom[typ]) && kom.regn, 'alla sorter kommer'); assert(['extratur', 'fiskpris', 'lyckopris', 'storfisk', 'flerfisk'].every(typ => styrkor[typ].size > 3), 'styrkan är olika varje gång'); assert(sammaIgen < ANTAL * .02, 'nästan aldrig samma två gånger i rad: ' + sammaIgen);
// spelet visar just det som schemat säger, från start till slut. Den som har köpt allt får något annat i stället för rea
const ny = () => { spara.utr.ager = ['bambu', 'mask', 'traeka']; window.UPPLASNING.upplast = id => id === 'hemsjon'; }, rik = () => { spara.utr.ager = [...UTRUSTNING.batar, ...UTRUSTNING.spon, ...UTRUSTNING.beten].map(x => x.id); window.UPPLASNING.upplast = () => true; }, reor = typ => !!LIVE.TYPER[typ].rea;
for (let i = 0; i < 1500; i++) {
  const p = SCHEMA.event(F0 + i * PASS); ny(); assert.strictEqual(slumpade(p.start - 1).filter(e => e.start === p.start).length, 0); const L = slumpade(p.start); assert.strictEqual(ihop(L), ihop(p.event)); assert.strictEqual(ihop(slumpade(p.slut - 1)), ihop(L)); assert.strictEqual(slumpade(p.slut).filter(e => e.start === p.start).length, 0);
  for (const e of L) { assert.deepStrictEqual([e.start, e.slut, e.visa, e.procent, e.fest], [p.start, p.slut, true, p.event.find(x => x.typ === e.typ.id).procent || 100, p.fest]); assert(!e.typ.negativ); }
  rik(); const R = Array.from(slumpade(p.start), e => e.typ.id); assert.strictEqual(R.length, p.event.length, 'lika många'); assert(!R.some(reor)); assert(p.event.every(e => reor(e.typ) || R.includes(e.typ)));
}
ny();
// autofiske: precis fem minuter, Melvins eget fortsätter efteråt, och den som är helt ny får något annat tills handen har visat hur man gör (level 3)
{ let p; for (let i = 0; ; i++) if ((p = SCHEMA.event(F0 + i * PASS)).event.some(e => e.typ === 'autofiske')) break;
  slumpade(p.start); assert(LIVE.har('autofiske') && LIVE.syns('autofiske')); slumpade(p.start + 5 * MIN - 1); assert(LIVE.har('autofiske')); slumpade(p.start + 5 * MIN); assert(!LIVE.har('autofiske'));
  for (const [level, far] of [[1, false], [2, false], [3, true]]) { window.PROFIL = { level }; const L = ihop(slumpade(p.start)); assert.strictEqual(L === 'autofiske', far, 'level ' + level); assert(L); } window.PROFIL = { level: 1 };
  LIVE.schema = { event: [{ typ: 'autofiske', start: p.start - 60 * MIN, timmar: 2 }] }; assert.notStrictEqual(ihop(slumpade(p.start)), 'autofiske', 'inte två på en gång'); slumpade(p.start + 5 * MIN); assert(LIVE.har('autofiske'), 'Melvins eget fortsätter, även för en ny'); LIVE.schema = { event: [] }; delete window.PROFIL; }
// Melvins eget event går före ett slumpat som ändrar samma sak, även när hans är svagare. Annars gäller båda
{ const hitta = typ => { for (let i = 0; ; i++) { const p = SCHEMA.event(F0 + i * PASS); if (p.event.length === 1 && p.event[0].typ === typ) return p; } }, eget = (p, typ, procent, o) => { LIVE.schema = { event: [{ typ, procent, start: p.start - 60 * MIN, timmar: 2, ...o }] }; return ihop(slumpade(p.start)); }, p = hitta('extratur');
  assert.notStrictEqual(eget(p, 'extratur', 5), 'extratur'); assert.deepStrictEqual([LIVE.tur(), LIVE.aktiva.filter(e => e.auto).length], [1.05, 1]); assert.notStrictEqual(eget(p, 'extratur', 5, { visa: false }), 'extratur');
  assert.strictEqual(eget(p, 'napp', 5), 'extratur'); assert.deepStrictEqual([LIVE.tur(), LIVE.mer('napp')], [1 + p.event[0].procent / 100, 1.05]); assert.notStrictEqual(eget(hitta('guldrush'), 'grumligt', 100), 'guldrush');
  const a = eget(hitta('allrea'), 'batrea', 5); assert(!LIVE.TYPER[a].rea || !LIVE.TYPER[a].rea.includes('bat')); assert.strictEqual(LIVE.rea('bat'), 5); LIVE.schema = { event: [] };
  // akvariet räknar med dem även när spelet har varit stängt
  const k = hitta('akvarium'), timme = LIVE.snitt('akvarium', k.start - 5 * MIN, k.start + 25 * MIN); nara(timme, 1 + k.event[0].procent / 100 * (k.slut - k.start) / MIN / 30); }
for (const t of [0, -5e12]) assert(slumpade(t).length <= 5);      // en telefon med helt fel klocka får inte stanna spelet

// 9. En fångad boss lämnar ibland ett eget event i fem minuter: en gång av fyra, aldrig ett negativt, och det ligger kvar i det sparade spelet
{ let fick = 0; const N = 4000, kom = new Set(); LIVE.slump = false; spara.profil = { id: 'prov' };
  for (let i = 0; i < N; i++) { delete spara.bossevent; LIVE.lamnar('bossprov' + i, 'Storgäddan'); if (!spara.bossevent) continue; fick++; const b = spara.bossevent; kom.add(b.typ); assert(!LIVE.TYPER[b.typ].negativ && !LIVE.TYPER[b.typ].rea && b.timmar === 5 / 60 && b.fran === 'Storgäddan' && LIVE.tolka({ event: [b] }).length === 1, JSON.stringify(b)); }
  assert(Math.abs(fick / N - .25) < .025, 'chansen: ' + fick / N); assert.strictEqual(kom.size, new Set(SCHEMA.BOSS.bonus.sorter).size);
  const i = Array.from({ length: 99 }, (_, i) => i).find(i => { delete spara.bossevent; LIVE.lamnar('igen' + i, 'Urstören'); return spara.bossevent; }), forst = { ...spara.bossevent }; LIVE.uppdatera(); assert.deepStrictEqual(Array.from(LIVE.aktiva.filter(e => e.fran), e => [e.typ.id, e.fran, e.visa]), [[forst.typ, 'Urstören', true]]);
  LIVE.uppdatera(Date.now() + 5 * MIN + 1); LIVE.lamnar('igen' + i, 'Urstören'); assert.deepStrictEqual([spara.bossevent.typ, spara.bossevent.procent], [forst.typ, forst.procent], 'samma svar om spelet laddas om'); LIVE.uppdatera(Date.now() + 5 * MIN + 1); assert(!LIVE.aktiva.some(e => e.fran)); LIVE.slump = true; }

console.log(`Liveeventen fungerar. Event i schemat: ${schema.event.length}`);
