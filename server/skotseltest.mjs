// Testar dashboardens del av servern (src/skotsel.js) utan server: node skotseltest.mjs
import assert from 'node:assert';
import { skotsel, tomt, utanBorttagna, arStangd, natet, stada, visatNamn } from './src/skotsel.js';
import { Bottar, bottlista, levelVid, timVid, oppnaVid, LEVEL_MAX, BATTYPER, KLART } from './src/bottar.js';
import { narmasteStrand } from './src/platser.js';
import { bossarna } from './src/bossar.js';
import { EVENT, NEGATIVA } from './src/register.js';
import { strandfalt, omradesfalt } from './verktyg/karta.mjs';

// en låtsasvärld med samma delar som Varld i src/index.js
const varld = (vaken = true) => {
  const v = { val: tomt(), utanVal: false, batar: new Map(), bottar: vaken ? new Bottar(null, Date.now()) : null, bottarSparade: null, bort: [] };
  v.taIBruk = async ({ val, sparade, forst, sist }, stang, nu) => {
    v.val = JSON.parse(JSON.stringify(val)); if (sparade) v.bottarSparade = JSON.parse(JSON.stringify(sparade));
    if (v.bottar) v.bottar = new Bottar(structuredClone(v.bottarSparade), nu, v.val, forst, sist); if (stang) v.bort.push(stang);
  };
  return v;
};
const spelare = (id, namn, ip) => ({ id, ip, eget: namn, namn, sedan: Date.now() - 60e3, x: 5000, y: 5000, h: 0, v: 0, f: 1, bat: 'alu', t: Date.now(), level: 7 });
const bott = (l, id) => l.bottar.find(b => b.id === id), inne = l => l.bottar.filter(b => b.inne).length;

let v = varld(), l = await skotsel(v, { gor: 'lage' });
assert.strictEqual(l.bottar.length, 15); assert.strictEqual(inne(l), 10); assert(l.vaken); assert(!l.fel);
assert(!JSON.stringify(l).includes('nat')); 

// namn, level och båt
const fore = Object.fromEntries(l.bottar.map(b => [b.id, [b.x, b.y, b.inne]]));
l = await skotsel(v, { gor: 'bott', id: 'bott1', namn: ' Gäddkalle ', level: 22, bat: 'alu' });
assert(!l.fel, l.fel); assert.strictEqual(bott(l, 'bott1').namn, 'Gäddkalle'); assert.strictEqual(bott(l, 'bott1').level, 22); assert.strictEqual(bott(l, 'bott1').bat, 'alu'); assert(bott(l, 'bott1').egenBat);
for (const b of l.bottar) assert.deepStrictEqual([b.x, b.y, b.inne], fore[b.id], 'alla fortsätter där de var');
l = await skotsel(v, { gor: 'bott', id: 'bott1', bat: null }); assert.strictEqual(bott(l, 'bott1').bat, 'plast', 'båten följer leveln igen'); assert.strictEqual(bott(l, 'bott1').namn, 'Gäddkalle');
for (let i = 1; i <= LEVEL_MAX; i += i < 100 ? 1 : 29) { l = await skotsel(v, { gor: 'bott', id: 'bott5', level: i }); assert.strictEqual(bott(l, 'bott5').level, i); }
l = await skotsel(v, { gor: 'bott', id: 'bott5', level: LEVEL_MAX }); assert.deepStrictEqual([bott(l, 'bott5').level, bott(l, 'bott5').oppna, bott(l, 'bott5').klart], [LEVEL_MAX, 255, 1], 'hela spelet');
// lägre level: den får inte bli kvar i ett område som är låst för den
for (let i = 0; i < 40; i++) {
  const w = varld(); await skotsel(w, { gor: 'bott', id: 'bott5', level: 1 }); const b = w.bottar.lista[4];
  for (let t = Date.now(), n = 0; n < 1200; n++) w.bottar.stega(t += 1000);
  assert(oppnaVid(b.tim) >> omradesfaltet(b.sim.x, b.sim.y) & 1);
}
function omradesfaltet(x, y) { return (omradesfaltet.f ??= omradesfalt())(x, y); }

// det som inte går
for (const [k, text] of [[{ namn: 'Kuk' }, 'Det namnet'], [{ namn: 'a' }, 'minst två'], [{ namn: 'storgäddan' }, 'redan'], [{ level: 0 }, 'level'], [{ level: LEVEL_MAX + 1 }, 'level'], [{ level: 2.5 }, 'level'], [{ bat: 'ubåt' }, 'båten'], [{ gillar: [] }, 'område'], [{ gillar: [8] }, 'område'], [{ namn: 5 }, 'namn']]) {
  const innan = JSON.stringify(v.val); l = await skotsel(v, { gor: 'bott', id: 'bott1', ...k });
  assert(l.fel && l.fel.includes(text), JSON.stringify(k) + ' ' + l.fel); assert.strictEqual(JSON.stringify(v.val), innan);
}
for (const k of [null, 'x', {}, { gor: 'radera' }, { gor: 'bott', id: 'bott99' }, { gor: 'tabort' }, { gor: 'inne', antal: -1 }, { gor: 'inne', antal: 1000 }, { gor: 'stang', id: 'finnsinte', minuter: 5 }, { gor: 'nybott', id: 'bott1', namn: 'Nisse' }, { gor: 'aterstall', id: 'bott1' }]) assert((await skotsel(v, k)).fel, JSON.stringify(k));

// av och på, antal, ny, ta bort och ångra
l = await skotsel(v, { gor: 'bott', id: 'bott3', av: true }); assert(bott(l, 'bott3').av && !bott(l, 'bott3').inne); assert.strictEqual(inne(l), 10);
l = await skotsel(v, { gor: 'bott', id: 'bott3', av: false }); assert(bott(l, 'bott3').inne, 'syns direkt'); assert.strictEqual(inne(l), 10);
for (const antal of [0, 3, 20, 10]) { l = await skotsel(v, { gor: 'inne', antal }); assert.strictEqual(inne(l), Math.min(antal, 15)); for (let t = Date.now(), n = 0; n < 300; n++) assert.strictEqual(v.bottar.stega(t += 30e3).length, Math.min(antal, 15)); }
const ny = { gor: 'nybott', id: 'bottxabc123', namn: 'Nya Nisse', level: 12, gillar: [1, 2] };
await skotsel(v, ny); l = await skotsel(v, ny); assert(!l.fel, l.fel); assert.strictEqual(l.bottar.length, 16, 'två likadana kommandon ger en bott'); assert(bott(l, ny.id).inne && bott(l, ny.id).level === 12); assert.strictEqual(inne(l), 10);
l = await skotsel(v, { gor: 'tabort', id: ny.id }); assert.strictEqual(l.bottar.length, 15); assert.strictEqual(l.borttagna[0].namn, 'Nya Nisse');
l = await skotsel(v, { gor: 'aterstall', id: ny.id }); assert.strictEqual(l.bottar.length, 16); assert.strictEqual(bott(l, ny.id).level, 12); assert.strictEqual(l.borttagna.length, 0);
for (const b of bottlista(v.val)) await skotsel(v, { gor: 'tabort', id: b.id });
l = await skotsel(v, { gor: 'lage' }); assert.strictEqual(l.bottar.length, 0); assert.strictEqual(v.bottar.stega(Date.now() + 1000).length, 0); assert.strictEqual(l.borttagna.length, 16);

// när ingen är inne ändras det sparade, och gäller när någon kommer in
v = varld(false); v.bottarSparade = new Bottar(null, Date.now()).spara();
l = await skotsel(v, { gor: 'bott', id: 'bott2', level: 20, namn: 'Natthunden' }); assert(!l.vaken); assert.strictEqual(inne(l), 0); assert.strictEqual(bott(l, 'bott2').level, 20);
assert.strictEqual(new Bottar(v.bottarSparade, Date.now(), v.val).lista[1].level, 20);
v = varld(false); l = await skotsel(v, { gor: 'bott', id: 'bott2', level: 20 }); assert.strictEqual(bott(l, 'bott2').level, 20, 'även om inget är sparat än');

// spelare: dölja namn och koppla bort
v = varld(); v.batar.set({}, spelare('p1', 'Elak Kalle', '1.2.3.4')); v.batar.set({}, spelare('p2', 'Snälla Eva', '2A00:801:0:12::9')); v.batar.set({}, { ...spelare('p3', '', '9.9.9.9'), t: 0 });
l = await skotsel(v, { gor: 'dolj', namn: 'Elak Kalle' }); assert.strictEqual(l.spelare.length, 2, 'bara de som har en plats'); assert.deepStrictEqual(l.spelare.map(s => [s.namn, s.dold]), [['Elak Kalle', true], ['Snälla Eva', false]]);
assert.strictEqual(visatNamn(v.val, 'ELAK KALLE'), 'Fiskare'); assert.strictEqual(visatNamn(v.val, 'Snälla Eva'), 'Snälla Eva'); assert.strictEqual(visatNamn(v.val, ''), '');
l = await skotsel(v, { gor: 'visa', namn: 'Elak Kalle' }); assert(!l.spelare[0].dold); assert.strictEqual(l.dolda.length, 0);
l = await skotsel(v, { gor: 'stang', id: 'p2', minuter: 60 }); assert.deepStrictEqual(v.bort, ['p2']); assert.strictEqual(l.stangda[0].namn, 'Snälla Eva');
assert(!/2a00|1\.2\.3\.4/i.test(JSON.stringify(l)), 'adressen visas aldrig');
const nu = Date.now(); assert(arStangd(v.val, '2a00:0801:0000:0012:ffff::1', nu), 'samma hem'); assert(!arStangd(v.val, '2a00:801:0:13::9', nu)); assert(!arStangd(v.val, '1.2.3.4', nu)); assert(!arStangd(v.val, '2a00:801:0:12::9', nu + 61 * 60e3));
assert((await skotsel(v, { gor: 'stang', id: 'p1', minuter: 1e6 })).fel, 'högst ett dygn'); assert.strictEqual(natet('::1'), '0:0:0:0');
assert(!stada(v.val, nu)); assert(stada(v.val, nu + 61 * 60e3)); assert.strictEqual(v.val.stangda.length, 0, 'adressen tas bort');
await skotsel(v, { gor: 'stang', id: 'p1', minuter: 5 }); l = await skotsel(v, { gor: 'slapp', id: 'p1' }); assert.strictEqual(l.stangda.length, 0);
v.utanVal = true; assert((await skotsel(v, { gor: 'inne', antal: 2 })).fel); assert(!(await skotsel(v, { gor: 'lage' })).fel);

// bottarnas vanor, flera på en gång, in och ut, flytta
v = varld(); l = await skotsel(v, { gor: 'bott', id: 'bott2', hogst: 25, takt: .5, kast: [2, 9], lugn: 2, paus: .5, langt: 0 }); assert(!l.fel, l.fel);
{ const b = bott(l, 'bott2'); assert.deepStrictEqual([b.hogst, b.takt, b.kast, b.lugn, b.paus, b.langt, b.andrad], [25, .5, [2, 9], 2, .5, 0, true]); }
l = await skotsel(v, { gor: 'bott', id: 'bott2', hogst: null }); assert(!l.fel && bott(l, 'bott2').hogst === null, 'inget tak');
for (const k of [{ hogst: 1000 }, { hogst: 0 }, { takt: -1 }, { kast: [5, 2] }, { kast: [1] }, { lugn: 0 }, { paus: 2 }, { langt: 'x' }]) assert((await skotsel(v, { gor: 'bott', id: 'bott2', ...k })).fel, JSON.stringify(k));
l = await skotsel(v, { gor: 'bottoriginal', id: 'bott2' }); assert.deepStrictEqual([bott(l, 'bott2').takt, bott(l, 'bott2').andrad], [.9, false]);
l = await skotsel(v, { gor: 'bottgrupp', ids: ['bott1', 'bott2', 'bott3'], vad: 'av' }); assert.strictEqual(l.bottar.filter(b => b.av).length, 3); assert.strictEqual(inne(l), 10);
l = await skotsel(v, { gor: 'bottgrupp', ids: ['bott1', 'bott2'], vad: 'tabort' }); assert.strictEqual(l.bottar.length, 13); assert.strictEqual(l.borttagna.length, 2);
l = await skotsel(v, { gor: 'bottgrupp', ids: ['bott3'], vad: 'pa' }); assert(!bott(l, 'bott3').av); assert((await skotsel(v, { gor: 'bottgrupp', ids: [], vad: 'av' })).fel);
for (let i = 0; i < 30; i++) {
  const ute = l.bottar.find(b => !b.inne).id; l = await skotsel(v, { gor: 'bottin', id: ute }); assert(bott(l, ute).inne && inne(l) === 10);
  l = await skotsel(v, { gor: 'bottut', id: ute }); assert(!bott(l, ute).inne && inne(l) === 10, l.fel);
}
l = await skotsel(v, { gor: 'bottflytta', id: 'bott5', x: 14000, y: 12000 }); assert(!l.fel, l.fel); assert(Math.hypot(bott(l, 'bott5').x - 14000, bott(l, 'bott5').y - 12000) < 2500);
l = await skotsel(v, { gor: 'bottflytta', id: 'bott6', x: 30000, y: 11000 }); assert.strictEqual(omradesfaltet(bott(l, 'bott6').x, bott(l, 'bott6').y), 0, 'bara i områden den har öppnat');
l = await skotsel(v, { gor: 'pass', min: 5, max: 9 }); assert.deepStrictEqual(l.pass, [5, 9]); l = await skotsel(v, { gor: 'dygn', timmar: 0 }); assert.strictEqual(l.dygn, 0); assert((await skotsel(v, { gor: 'pass', min: 9, max: 5 })).fel);
{ const innan = v.bottar.spara(), sen = new Bottar(structuredClone(innan), Date.now() + 5 * 864e5, v.val); assert.deepStrictEqual(sen.lista.map(b => b.tim.toFixed(9)), v.bottar.lista.map(b => b.tim.toFixed(9)), 'noll timmar per dygn: ingen utveckling när ingen är inne'); }
v = varld(false); assert((await skotsel(v, { gor: 'bottin', id: 'bott1' })).fel.includes('vilar'));

// egna guld- och diamantplatser
v = varld(false); l = await skotsel(v, { gor: 'lage' }); assert(l.platser.length > 1 && l.platser.every(p => !p.egen));
const NY = { gor: 'nyplats', id: 'mabcdef1', typ: 'diamant', x: 7000, y: 15600, antal: 7, minuter: 90 }; l = await skotsel(v, NY); assert(!l.fel, l.fel); l = await skotsel(v, NY);
{ const egna = l.platser.filter(p => p.egen), p = egna[0]; assert.strictEqual(egna.length, 1, 'samma kommando två gånger ger en plats'); assert.deepStrictEqual([p.typ, p.antal, p.till - p.fran], ['diamant', 7, 90 * 60e3]); assert(Math.hypot(p.x - 7000, p.y - 15600) < 2500, 'en strand i närheten'); }
for (const k of [{ typ: 'silver' }, { x: null }, { y: 'x' }, { antal: 0 }, { antal: 51 }, { antal: 1.5 }, { minuter: 0 }, { minuter: 10081 }, { id: 'g1-1' }]) assert((await skotsel(v, { ...NY, id: 'mabcdef2', ...k })).fel, JSON.stringify(k));
{ const { fritt } = strandfalt(), upptagna = l.platser.map(p => narmasteStrand(p.x, p.y)); for (let i = 0; i < 300; i++) { const q = narmasteStrand(Math.random() * 32000, Math.random() * 22000, upptagna); assert(fritt(q.x, q.y) > 150, 'båten kommer dit'); assert(!upptagna.some(p => p.x === q.x && p.y === q.y), 'inte där det redan ligger en'); } }
v.val.egnaPlatser[0].till = Date.now() - 1; l = await skotsel(v, { gor: 'lage' }); assert(!l.platser.some(p => p.egen), 'slut'); assert((await skotsel(v, { gor: 'tabortplats', id: NY.id })).fel);
for (let i = 0; i < 30; i++) l = await skotsel(v, { ...NY, id: 'mnummer' + i }); assert.strictEqual(l.platser.filter(p => p.egen).length, 30, l.fel); assert((await skotsel(v, { ...NY, id: 'mnummer30' })).fel);
l = await skotsel(v, { gor: 'tabortplats', id: 'mnummer3' }); assert(!l.fel); assert.strictEqual(l.platser.filter(p => p.egen).length, 29);

// egna kustområden
{
  v = varld(false); l = await skotsel(v, { gor: 'lage' }); assert(l.kuster.length > 0 && l.kuster.every(p => !p.egen && p.till > l.nu)); const NYK = { gor: 'nykust', id: 'mabcdef1', sort: 'frusen', x: 6000, y: 17000, antal: 7, minuter: 90 };
  l = await skotsel(v, NYK); assert(!l.fel, l.fel); l = await skotsel(v, NYK); const egna = l.kuster.filter(p => p.egen), p = egna[0]; assert.strictEqual(egna.length, 1, 'samma kommando två gånger ger ett'); assert.deepStrictEqual([p.sort, p.antal, p.till - p.fran], ['frusen', 7, 90 * 60e3]); assert(Math.hypot(p.x - 6000, p.y - 17000) < 1500);
  assert((await skotsel(v, { ...NYK, id: 'mabcdef2', sort: 'albino' })).fel.includes('redan'), 'samma strand');
  for (const k of [{ sort: 'guldig' }, { sort: 'toString' }, { x: null }, { y: 'x' }, { antal: 0 }, { antal: 51 }, { minuter: 0 }, { minuter: 10081 }, { id: '3-7' }]) assert((await skotsel(v, { ...NYK, id: 'mabcdef3', x: 20000, ...k })).fel, JSON.stringify(k));
  // hans område och hans guldplats hamnar aldrig på varandra, åt vilket håll han än gör det
  l = await skotsel(v, { ...NY, id: 'mguld1a', x: p.x, y: p.y }); assert(!l.fel && l.kuster.some(q => q.id === NYK.id), 'området syns fortfarande'); const g = l.platser.find(q => q.id === 'mguld1a'); assert((await skotsel(v, { ...NYK, id: 'mabcdef4', x: g.x, y: g.y })).fel.includes('redan'), 'där hans guldplats ligger');
  l = await skotsel(v, { gor: 'tabortkust', id: NYK.id }); assert(!l.fel && !l.kuster.some(p => p.egen)); assert((await skotsel(v, { gor: 'tabortkust', id: NYK.id })).fel);
}

// liveevent för alla
v = varld(false); const EV = { gor: 'nyttevent', id: 'eabcdef1', event: [{ event: 'napp', procent: 50, minuter: 60, visa: true }, { event: 'allrea', procent: 20, minuter: 90, visa: false, start: Date.now() + 36e5 }, { event: 'hajfri', procent: 100, minuter: null }] };
l = await skotsel(v, EV); assert(!l.fel, l.fel); l = await skotsel(v, EV); assert.deepStrictEqual(l.event.map(e => [e.typ, e.procent, e.visa, e.slut === null ? null : Math.round((e.slut - e.start) / 6e4)]), [['napp', 50, true, 60], ['allrea', 20, false, 90], ['hajfri', 100, true, null]], 'samma kommando två gånger ger ett av varje');
assert(l.event[1].start > Date.now() + 35e5 && l.event[0].start <= Date.now()); const [nappE, reaE, hajE] = l.event;
l = await skotsel(v, { gor: 'andraevent', id: nappE.id, forlang: 30, visa: false, procent: 80 }); assert.deepStrictEqual([l.event[0].slut - nappE.slut, l.event[0].visa, l.event[0].procent], [18e5, false, 80]);
// autofiske går bara att ge till valda spelare, aldrig till alla på en gång
{ const w = varld(false), AUTO = { event: 'autofiske', procent: 100, minuter: 60, visa: true }; for (const event of [[AUTO], [EV.event[0], AUTO]]) { const r = await skotsel(w, { gor: 'nyttevent', id: 'eauto001', event }); assert.match(r.fel, /bara att ge till valda spelare/); } assert.strictEqual((await skotsel(w, { visa: {} })).event.length, 0); }
for (const k of [{ procent: 501 }, { forlang: 0 }, { id: 'finnsinte' }]) assert((await skotsel(v, { gor: 'andraevent', id: nappE.id, ...k })).fel, JSON.stringify(k)); assert((await skotsel(v, { gor: 'andraevent', id: hajE.id, forlang: 5 })).fel);
for (const e of [{ event: 'finnsinte' }, { event: 'toString' }, { procent: 0 }, { procent: 501 }, { procent: 1.5 }, { minuter: 0 }, { minuter: 43201 }, { start: 'nu' }, { start: 5 }, { event: 'batrea', procent: 91 }, { event: 'medvind', procent: 101 }]) assert((await skotsel(v, { ...EV, id: 'eabcdef2', event: [{ ...EV.event[0], ...e }] })).fel, JSON.stringify(e));
assert((await skotsel(v, { ...EV, id: 'eabcdef2', event: [] })).fel); assert.strictEqual(v.val.event.length, 3, 'inget halvt sparas');
v.val.event[0].slut = Date.now() - 1; l = await skotsel(v, { gor: 'lage' }); assert.strictEqual(l.event.length, 2, 'slut'); l = await skotsel(v, { gor: 'avslutaevent', id: reaE.id }); assert.deepStrictEqual(l.event.map(e => e.typ), ['hajfri']); assert((await skotsel(v, { gor: 'avslutaevent', id: reaE.id })).fel); l = await skotsel(v, { gor: 'avslutaevent', id: '*' }); assert.strictEqual(l.event.length, 0);
// en boss: vilken och var, och den syns bland eventen. Den som kommer av sig själv går aldrig att missa i listan bossar
v = varld(false); const BO = { event: 'boss', procent: 100, minuter: 90, visa: true, boss: 'urstor', omrade: 'storsjon' };
l = await skotsel(v, { gor: 'nyttevent', id: 'ebossar1', event: [BO, { ...BO, boss: 'jattemal', niva: 3, omrade: '' }] }); assert(!l.fel, l.fel); assert.deepStrictEqual(l.event.map(e => [e.niva, e.id, e.typ, e.boss, e.omrade, Math.round((e.slut - e.start) / 6e4)]), [[undefined, 'ebossar1x0', 'boss', 'urstor', 'storsjon', 90], [3, 'ebossar1x1', 'boss', 'jattemal', undefined, 90]]);
for (const e of [{ boss: undefined }, { boss: 'finnsinte' }, { boss: '__proto__' }, { omrade: 'finnsinte' }, { omrade: 'toString' }, { niva: 0 }, { niva: 4 }, { niva: '2' }, { niva: 1.5 }]) assert((await skotsel(v, { gor: 'nyttevent', id: 'ebossar2', event: [{ ...BO, ...e }] })).fel, JSON.stringify(e));
l = await skotsel(v, { gor: 'andraevent', id: 'ebossar1x0', forlang: 30, procent: 50 }); assert(!l.fel, l.fel); assert.deepStrictEqual([l.event[0].boss, l.event[0].omrade], ['urstor', 'storsjon']);
{ const B = l.bossar.filter(b => b.niva), F = l.bossar.filter(b => !b.niva); assert([6, 7].includes(B.length)); assert(B.every((b, i) => b.boss && [1, 2, 3].includes(b.niva) && b.omrade && b.slut > l.nu && b.slut - b.start >= 18e5 && b.slut - b.start <= 24e5 && (!i || b.start >= B[i - 1].start && b.start - B[i - 1].start < 108e5))); assert.strictEqual(F.length, 2, 'de två närmaste sagofiskarna'); assert(F.every(b => b.slut > l.nu && b.slut - b.start === 6e5)); }
// eventen som kommer av sig själva: de närmaste, i ordning, bara sådana som finns och aldrig ett negativt
assert.strictEqual(l.automatiska.length, 8); assert(l.automatiska.every((p, i) => p.slut > l.nu && p.slut - p.start >= 48e4 && p.slut - p.start <= 12e5 && (!i || p.start >= l.automatiska[i - 1].slut) && p.event.length && p.event.length <= 5 && p.event.every(([typ, procent]) => procent > 0 && procent <= EVENT[typ] && !NEGATIVA.includes(typ))));
// sorter som har tagits bort ur spelet städas ur det som är sparat, och paketen går att starta ändå
{ const val = utanBorttagna({ ...tomt(), event: [{ id: 'e1', typ: 'guldfiske' }, { id: 'e2', typ: 'napp' }], paket: [{ namn: 'A', event: [{ event: 'diamantfiske' }, { event: 'napp' }] }, { namn: 'B', event: [{ event: 'guldfiske' }] }] }); assert.deepStrictEqual([val.event.map(e => e.typ), val.paket], [['napp'], [{ namn: 'A', event: [{ event: 'napp' }] }]]); assert.deepStrictEqual(utanBorttagna(tomt()), tomt()); }
{ const [a, b, c] = bossarna(l.nu + 1000, l.event).filter(b => b.niva), auto = bossarna(l.nu + 1000).find(b => b.niva); assert.deepStrictEqual([a.niva, b.niva, a.boss, a.omrade, a.fro, b.boss, b.omrade, c && c.fro], [2, 3, 'urstor', 'storsjon', 'ebossar1x0', 'jattemal', 'storsjon', auto && auto.fro], 'bottarna får de inlagda först'); }
// en sagofisk som boss har ingen nivå. Utan område ligger den i en slumpad sjö
{ const w = varld(false), SB = { ...BO, boss: 'askhajen', minuter: 10, omrade: '' }; let r = await skotsel(w, { gor: 'nyttevent', id: 'esagabo1', event: [{ ...SB, niva: 3 }, { ...SB, boss: 'fenixfisken', omrade: 'havet' }] }); assert(!r.fel, r.fel);
  assert.deepStrictEqual(r.event.map(e => [e.boss, e.niva, e.omrade, e.slut - e.start]), [['askhajen', undefined, undefined, 6e5], ['fenixfisken', undefined, 'havet', 6e5]]); r = await skotsel(w, { gor: 'lage' }); assert.deepStrictEqual(r.framme.slice(0, 2).map(b => [b.boss, b.niva, b.lagd]), [['askhajen', 0, true], ['fenixfisken', 0, true]]); assert(r.framme[0].x && r.framme[0].omrade && r.framme[1].hem); }
l = await skotsel(v, { gor: 'sparapaket', namn: 'Bossdag', event: [BO] }); assert.deepStrictEqual(l.paket, [{ namn: 'Bossdag', event: [BO] }]);
v = varld(false); l = await skotsel(v, { gor: 'sparapaket', namn: ' Min  fest ', event: EV.event }); assert(!l.fel, l.fel); assert.deepStrictEqual(l.paket, [{ namn: 'Min fest', event: [{ event: 'napp', procent: 50, minuter: 60, visa: true }, { event: 'allrea', procent: 20, minuter: 90, visa: false }, { event: 'hajfri', procent: 100, minuter: null, visa: true }] }]);
l = await skotsel(v, { gor: 'sparapaket', namn: 'min fest', event: EV.event.slice(0, 1) }); assert.strictEqual(l.paket.length, 1, 'samma namn skriver över'); for (const k of [{ namn: ' ' }, { event: [] }, { event: [{}] }]) assert((await skotsel(v, { gor: 'sparapaket', namn: 'x', event: EV.event, ...k })).fel); l = await skotsel(v, { gor: 'tabortpaket', namn: 'min fest' }); assert.strictEqual(l.paket.length, 0);

// alla båtar klarar rutterna utan att åka upp på land, även de som bara går att välja i dashboarden
const { strand } = strandfalt();
for (const bat of BATTYPER) {
  v = varld(); v.val.bottar = Object.fromEntries(bottlista().map((b, i) => [b.id, { bat, start: i % 2 ? KLART : 11 }])); v.val.inne = 20; const b = new Bottar(null, 0, v.val); let mitt = 1e9, minst = 1e9;
  for (let t = 0; t < 4 * 36e5;) for (const a of b.stega(t += 250)) { const s = a.sim; assert.strictEqual(s.bat, bat); mitt = Math.min(mitt, strand(s.x, s.y)); for (const d of [-120, 120]) minst = Math.min(minst, strand(s.x + Math.cos(s.h) * d, s.y + Math.sin(s.h) * d)); }
  console.log(bat.padEnd(9), 'närmast land:', Math.round(mitt), 'fören:', Math.round(minst)); assert(mitt > 75 && minst > -20, 'aldrig på land');
}
console.log('Skötseln fungerar. Högsta level för en bott:', LEVEL_MAX);
