// Testar registret över spelare (src/register.js) och kommandona för spelare utan server: node registertest.mjs
import assert from 'node:assert';
import { DatabaseSync } from 'node:sqlite';
import { Register, GLOM } from './src/register.js';
import { skotsel, tomt } from './src/skotsel.js';

const db = new DatabaseSync(':memory:'), sql = { exec: (q, ...v) => { const r = db.prepare(q).all(...v); return { toArray: () => r.map(x => ({ ...x })) }; } };
let nu = Date.parse('2026-12-22T10:00:00Z');
const riktig = Date.now; Date.now = () => nu;
const v = { val: tomt(), batar: new Map(), bottar: null, bottarSparade: null, reg: new Register(sql, nu), andrade: [], spelarenAndrad(nr, p) { this.andrade.push([nr, p && { ...p.admin }]); }, async taIBruk({ val }) { this.val = val; } };
const R = v.reg, id = n => String(n).padStart(20, 'a');
const jag = (n, o = {}) => ({ id: id(n), namn: 'Spelare ' + n, level: 5, xp: 700, start: 1000, pengar: 1234.4, tid: 3600, spo: 'bambu', bete: 'mask', bat: 'traeka', omr: ['hemsjon'], kg: 12, kombo: 3, kassa: 4, tjanat: 5, hinkN: 1, hinkV: 80,
  hink: [['abborre', 'stor', 'mork', 'vild', 1.2, 80]], akv: [], idx: [['abborre', 7, 1.2, 80, 5000], ['gadda', 3, 4, 90, 6000]], nya: [['abborre', 'stor', 'mork', 'vild', 1.2, 80, nu - 5000]], event: [], ...o });

const p = R.rapport(jag(1), '1.2.3.4', [7000, 15000], nu); assert.strictEqual(p.nr, 1); assert.strictEqual(p.kort.besok, 1);
nu += 60e3; R.rapport(jag(1, { tid: 3660, idx: [['abborre', 9, 1.2, 80, 5000]], nya: [['abborre', 'stor', 'mork', 'vild', 1.2, 80, nu - 65e3], ['gadda', 'normal', 'vanlig', 'vanlig', 3, 40, nu]] }), '1.2.3.4', [7100, 15000], nu);
let d = R.detalj(1); assert.deepStrictEqual(d.dagar, [['2026-12-22', 60, 0, 5]]); assert.strictEqual(d.fangster.length, 2, 'samma fångst räknas en gång'); assert.strictEqual(d.pengar, 1234); assert(!JSON.stringify(d).includes(id(1)), 'det hemliga numret visas aldrig');
nu += 864e5; R.rapport(jag(1, { tid: 4000, idx: [['abborre', 20, 1.2, 80, 5000]] }), '1.2.3.4', [0, 0], nu); d = R.detalj(1); assert.deepStrictEqual(d.dagar[1], ['2026-12-23', 340, 11, 5]); assert.strictEqual(d.x, 7100);
R.gick(1, [7200, 15100], nu); assert.strictEqual(R.inne.size, 0); assert.strictEqual(R.detalj(1).x, 7200); nu += 36e5; R.rapport(jag(1, { tid: 4000 }), '1.2.3.4', [1, 1], nu); assert.strictEqual(R.detalj(1).besok, 2);

// fel och påhittade rapporter
for (const x of [null, 5, {}, { id: 'kort' }, { id: 5 }, { id: 'A'.repeat(20) }]) assert.strictEqual(R.rapport(x, 'x', [0, 0], nu), null);
const tokig = R.rapport({ id: id(2), namn: '<b>Kuk', level: 1e99, pengar: -5, tid: 'x', spo: '<img>', omr: 'x', hink: [1, [], ['a b'], ['abborre', 1, 2, 3, NaN, Infinity]], idx: [[null], ['gadda', -4, 'x']], nya: [['gadda', 'normal', 'vanlig', 'vanlig', 1, 1, 1e300]], event: [{}, null] }, 'x', [0, 0], nu);
assert.deepStrictEqual([tokig.namn, tokig.kort.level, tokig.kort.pengar, tokig.kort.spo, tokig.kort.omr, tokig.kort.stoppat], ['Fiskare', 999, 0, '', [], true]); assert(!JSON.stringify(R.detalj(2)).includes('<'));
let antal = 0; for (let i = 100; i < 130; i++) if (R.rapport(jag(i), 'samma', [0, 0], nu)) antal++; assert.strictEqual(antal, 15, 'högst 15 nya per timme från samma nät');

// listan: sök på namn, nummer och anteckning, med å ä ö
let l = await skotsel(v, { gor: 'anteckna', nr: 1, text: ' Farmor Åsa ', visa: { lista: 'åsa' } }); assert(!l.fel, l.fel); assert.deepStrictEqual(l.register.rader.map(r => [r.nr, r.anteckning]), [[1, 'Farmor Åsa']]);
l = await skotsel(v, { gor: 'lage', visa: { lista: '2' } }); assert(l.register.rader.some(r => r.nr === 2)); assert.strictEqual(l.register.alla, 17); assert.strictEqual(l.register.idag, 17);

// gåvor: väntar tills spelet har svarat, samma kommando två gånger ger en gåva
const ge = (gava, nr = [1], gid = 'g' + Math.random().toString(36).slice(2, 10)) => skotsel(v, { gor: 'ge', nr, id: gid, gava, visa: { nr: nr[0] } });
l = await ge({ typ: 'pengar', antal: 500 }, [1], 'gprov123'); l = await ge({ typ: 'pengar', antal: 500 }, [1], 'gprov123'); assert.strictEqual(l.spelaren.gavor.length, 1); assert.strictEqual(l.spelaren.gavor[0].antal, 500);
R.fatt(1, ['gprov123', 'finnsinte'], nu); d = R.detalj(1); assert.strictEqual(d.gavor.length, 0); assert.strictEqual(d.fatt[0].fram, nu); l = await ge({ typ: 'pengar', antal: 500 }, [1], 'gprov123'); assert.strictEqual(l.spelaren.gavor.length, 0, 'inte igen när den redan har kommit fram');
for (const g of [{ typ: 'sak', sak: 'plast' }, { typ: 'omrade', omrade: 'storsjon' }, { typ: 'fisk', sp: 'gadda', storlek: 'stor', look: 'guldig', orig: 'vild' }, { typ: 'tur', procent: 50, minuter: 60 }, { typ: 'rea', procent: 20, minuter: 60 }, { typ: 'flytta', x: 7000, y: 15000 }, { typ: 'namn', namn: 'Nya namnet' }]) { l = await ge(g, [1, 2]); assert(!l.fel, l.fel); }
assert.strictEqual(l.spelaren.gavor.length, 7); assert.strictEqual(R.detalj(2).gavor.length, 7); l = await skotsel(v, { gor: 'angragava', nr: 1, id: l.spelaren.gavor[0].id, visa: { nr: 1 } }); assert.strictEqual(l.spelaren.gavor.length, 6);
for (const g of [null, {}, { typ: 'pengar', antal: -5 }, { typ: 'pengar', antal: 1.5 }, { typ: 'pengar', antal: 1e12 }, { typ: 'sak', sak: '<b>' }, { typ: 'rea', procent: 100, minuter: 5 }, { typ: 'tur', procent: 5, minuter: 0 }, { typ: 'flytta', x: -1, y: 5 }, { typ: 'namn', namn: 'Kuk' }, { typ: 'tabort' }]) assert((await ge(g)).fel, JSON.stringify(g));
assert((await ge({ typ: 'omladdning' })).fel, 'bara den som är inne kan ladda om'); v.batar.set({}, { id: 'x', nr: 1, t: 0 }); l = await ge({ typ: 'omladdning', skrap: 1 }); assert(!l.fel, l.fel); assert.deepStrictEqual(Object.keys(l.spelaren.gavor.at(-1)).sort(), ['id', 't', 'typ']); v.batar.clear();
assert((await ge({ typ: 'pengar', antal: 5 }, [999])).fel); assert((await ge({ typ: 'pengar', antal: 5 }, [])).fel);

// flera event på en gång. Spelet får dem först när det har en version som förstår dem (kan).
{ const p = R.hamta(1), forr = p.admin.gavor.length; l = await skotsel(v, { gor: 'ge', nr: [1], id: 'gmanga01', gavor: [{ typ: 'event', event: 'napp', procent: 50, minuter: 60, visa: false }, { typ: 'nasta', sp: 'lax', storlek: 'stor', look: 'guldig', orig: 'vild', antal: 3 }, { typ: 'pengar', antal: 7 }], visa: { nr: 1 } }); assert(!l.fel, l.fel);
  assert.deepStrictEqual(l.spelaren.gavor.slice(forr).map(g => [g.id, g.typ, g.event, g.visa, g.antal]), [['gmanga01', 'event', 'napp', false, undefined], ['gmanga01x1', 'nasta', undefined, undefined, 3], ['gmanga01x2', 'pengar', undefined, undefined, 7]]);
  const far = () => R.attGe(R.hamta(1)).filter(g => g.id.startsWith('gmanga01')).map(g => g.typ); assert.deepStrictEqual(far(), ['pengar']); R.rapport({ ...jag(1), kan: 2, event: [{ id: 'gmanga01', typ: 'napp', start: new Date(nu).toISOString(), timmar: 1, procent: 50, visa: false }] }, 'x', [1, 1], nu); assert.deepStrictEqual(far(), ['event', 'nasta', 'pengar']);
  assert.deepStrictEqual(R.detalj(1).event, [{ id: 'gmanga01', typ: 'napp', procent: 50, fran: nu, till: nu + 36e5, visa: false }]);
  // en boss till en enda spelare, men bara till en version av spelet som har bossar
  l = await ge({ typ: 'event', event: 'boss', procent: 100, minuter: 90, visa: true, boss: 'storgadda', omrade: 'storsjon' }); assert(!l.fel, l.fel); const bossar = () => R.attGe(R.hamta(1)).filter(g => g.event === 'boss').map(g => [g.boss, g.omrade]); assert.deepStrictEqual(bossar(), []);
  // och en boss med nivå bara till en version som känner till nivåerna
  l = await ge({ typ: 'event', event: 'boss', procent: 100, minuter: 90, visa: true, boss: 'urstor', niva: 3 }); assert(!l.fel, l.fel); assert((await ge({ typ: 'event', event: 'boss', procent: 100, minuter: 90, visa: true, boss: 'urstor', niva: 4 })).fel);
  R.rapport({ ...jag(1), kan: 6 }, 'x', [1, 1], nu); assert.deepStrictEqual(R.attGe(R.hamta(1)).filter(g => g.event === 'boss').map(g => g.niva), [undefined, 3]);
  R.rapport({ ...jag(1), kan: 4, event: [{ id: 'gboss1', typ: 'boss', start: new Date(nu).toISOString(), timmar: 1.5, procent: 100, boss: 'storgadda' }] }, 'x', [1, 1], nu); assert.deepStrictEqual(bossar(), [['storgadda', 'storsjon']]); assert.strictEqual(R.detalj(1).event[0].boss, 'storgadda'); R.rapport({ ...jag(1), kan: 2 }, 'x', [1, 1], nu);
  // en sagofisk som boss, bara till spel som känner till dem (KAN 10). Den har ingen nivå
  { const p = R.hamta(1), kan = p.kort.kan, vantar = () => R.attGe(R.hamta(1)).filter(g => g.boss === 'sjokungen').map(g => [g.niva, g.minuter]); l = await ge({ typ: 'event', event: 'boss', procent: 100, minuter: 10, visa: true, boss: 'sjokungen', niva: 3 }); assert(!l.fel, l.fel); p.kort.kan = 9; assert.deepStrictEqual(vantar(), []); p.kort.kan = 10; assert.deepStrictEqual(vantar(), [[undefined, 10]]); p.kort.kan = kan; }
  // negativa event: samma regler, men bara till spel som känner till dem (KAN 8)
  { const p = R.hamta(1), kan = p.kort.kan, vantar = () => R.attGe(R.hamta(1)).filter(g => g.event === 'otur').length; l = await ge({ typ: 'event', event: 'otur', procent: 50, minuter: 30, visa: true }); assert(!l.fel, l.fel); p.kort.kan = 7; assert.strictEqual(vantar(), 0); p.kort.kan = 8; assert.strictEqual(vantar(), 1); p.kort.kan = kan;
    p.admin.gavor = p.admin.gavor.filter(g => g.event !== 'otur'); assert((await ge({ typ: 'event', event: 'otur', procent: 96, minuter: 30, visa: true })).fel); }
  // regn till en enda spelare väntar på ett spel som har det (KAN 13)
  { const p = R.hamta(1), kan = p.kort.kan, vantar = () => R.attGe(R.hamta(1)).filter(g => g.event === 'regn').length; l = await ge({ typ: 'event', event: 'regn', procent: 100, minuter: 6, visa: false }); assert(!l.fel, l.fel); p.kort.kan = 11; assert.strictEqual(vantar(), 0); p.kort.kan = 13; assert.strictEqual(vantar(), 1); p.kort.kan = kan; p.admin.gavor = p.admin.gavor.filter(g => g.event !== 'regn'); }
  for (const g of [{ typ: 'event', event: 'boss', procent: 100, minuter: 5 }, { typ: 'event', event: 'napp', procent: 999, minuter: 5 }, { typ: 'event', event: 'napp', procent: 5, minuter: null }, { typ: 'nasta', sp: 'lax', storlek: 'stor', look: 'guldig', orig: 'vild', antal: 51 }, { typ: 'avsluta' }]) assert((await ge(g)).fel, JSON.stringify(g)); assert(!(await ge({ typ: 'avsluta', event: '*' })).fel);
  const fel = await skotsel(v, { gor: 'ge', nr: [1], id: 'gmanga02', gavor: [{ typ: 'pengar', antal: 7 }, { typ: 'pengar', antal: -7 }] }); assert(fel.fel); assert(!R.hamta(1).admin.gavor.some(g => g.id === 'gmanga02'), 'allt eller inget');
  // båtens utseende: texten sparas om den ser rätt ut, och saker till det går bara till en version som har det (KAN 10)
  { const forr = structuredClone(R.hamta(1).kort), kod = 'rod/rand/pirat/haj,,rekord/livboj,lykta/karp'; R.rapport({ ...jag(1), kan: 9, stil: kod, batupp: ['flagga-pirat', '<b>', 5] }, 'x', [1, 1], nu); assert.deepStrictEqual([R.detalj(1).stil, R.detalj(1).batupp], [kod, ['flagga-pirat']]);
    for (const x of ['<b>', 'R', 'a'.repeat(241), 5, null]) { R.rapport({ ...jag(1), kan: 9, stil: x }, 'x', [1, 1], nu); assert.strictEqual(R.detalj(1).stil, ''); }
    for (const sak of ['*', 'trofe-pokal-skogstjarnen']) assert(!(await ge({ typ: 'batsak', sak })).fel); assert((await ge({ typ: 'batsak', sak: '<b>' })).fel); const n = () => R.attGe(R.hamta(1)).filter(g => g.typ === 'batsak').map(g => g.sak); assert.deepStrictEqual(n(), []);
    R.hamta(1).kort.kan = 10; assert.deepStrictEqual(n(), ['*', 'trofe-pokal-skogstjarnen']); R.hamta(1).admin.gavor = R.hamta(1).admin.gavor.filter(g => g.typ !== 'batsak'); R.hamta(1).kort = forr; }
  // hajen: bara de som finns, och spelet får den först när det förstår den
  assert((await ge({ typ: 'haj', haj: 'blå' })).fel); assert(!(await ge({ typ: 'haj', haj: 'mork' })).fel); const haj = () => R.attGe(R.hamta(1)).filter(g => g.typ === 'haj').map(g => g.haj); assert.deepStrictEqual(haj(), []);
  R.rapport({ ...jag(1), kan: 3, haj: 'mork' }, 'x', [1, 1], nu); assert.deepStrictEqual(haj(), ['mork']); assert.strictEqual(R.detalj(1).haj, 'mork'); assert.deepStrictEqual(bossar(), [], 'hajar men inga bossar');
  assert(!(await ge({ typ: 'haj', haj: 'guld' })).fel); assert.deepStrictEqual(haj(), ['mork'], 'guldhajen väntar på ett spel som har den'); R.rapport({ ...jag(1), kan: 7, haj: 'guld' }, 'x', [1, 1], nu); assert.deepStrictEqual(haj(), ['mork', 'guld']); assert.strictEqual(R.detalj(1).haj, 'guld'); R.rapport({ ...jag(1), kan: 3 }, 'x', [1, 1], nu);
  // fiskhandlarens nivå: 0 till 4, och bara till ett spel som har nivåerna (KAN 15)
  { const forr = structuredClone(R.hamta(1).kort); for (const till of [-1, 5, 1.5, '2', undefined]) assert((await ge({ typ: 'handlare', till })).fel); assert(!(await ge({ typ: 'handlare', till: 3 })).fel);
    const n = () => R.attGe(R.hamta(1)).filter(g => g.typ === 'handlare').map(g => g.till); R.hamta(1).kort.kan = 14; assert.deepStrictEqual(n(), []); assert.strictEqual(R.detalj(1).handlare, null, 'äldre spel säger inget');
    R.rapport({ ...jag(1), kan: 15, handlare: [2, 97, 1, 'x'] }, 'x', [1, 1], nu); assert.deepStrictEqual(n(), [3]); assert.deepStrictEqual(R.detalj(1).handlare, [2, 97, 1]); R.hamta(1).admin.gavor = R.hamta(1).admin.gavor.filter(g => g.typ !== 'handlare'); R.hamta(1).kort = forr; }
  // sagofiskarna: en viss, slumpad, alla eller ingen, och spelet får dem först när det förstår dem (KAN 9)
  for (const g of [{ typ: 'saga' }, { typ: 'saga', saga: '<b>' }, { typ: 'saga', saga: 'slump', antal: 21 }, { typ: 'saga', saga: 'slump', antal: 0 }, { typ: 'saga', saga: 'slump', antal: null }]) assert((await ge(g)).fel, JSON.stringify(g));
  for (const g of [{ typ: 'saga', saga: 'drakgaddan', antal: 1 }, { typ: 'saga', saga: 'slump', antal: 3 }, { typ: 'saga', saga: 'ingen' }]) { const l = await ge(g); assert(!l.fel, l.fel); }
  const saga = () => R.attGe(R.hamta(1)).filter(g => g.typ === 'saga').map(({ id, t, typ, ...g }) => g); R.rapport({ ...jag(1), kan: 8 }, 'x', [1, 1], nu); assert.deepStrictEqual(saga(), []);
  R.rapport({ ...jag(1), kan: 9, saga: [['drakgaddan', 2, 912, 25060, nu], ['<b>', 1, 1, 1, 1], 'x'], sagaNasta: ['sjokungen', 5, 'askhajen'] }, 'x', [1, 1], nu); assert.deepStrictEqual(saga(), [{ saga: 'drakgaddan' }, { saga: 'slump', antal: 3 }, { saga: 'ingen' }]);
  assert.deepStrictEqual([R.detalj(1).saga, R.detalj(1).sagaNasta, R.detalj(1).arter], [[['drakgaddan', 2, 912, 25060, nu]], ['sjokungen', 'askhajen'], jag(1).idx.length], 'för sig, inte bland arterna');
  { const p = R.hamta(1); p.admin.gavor = p.admin.gavor.filter(g => g.typ !== 'saga'); } R.rapport({ ...jag(1), kan: 3 }, 'x', [1, 1], nu); assert.deepStrictEqual([R.detalj(1).saga, R.detalj(1).sagaNasta], [[], []], 'äldre spel säger inget om dem');
  // ta bort: allt kontrolleras, bara en spelare i taget, och tomt belopp blir aldrig "alla pengar"
  const fisk = ['gadda', 'stor', 'vanlig', 'vild', 4.123, 90];
  for (const g of [{ vad: 'pengar', antal: null }, { vad: 'pengar', antal: 0 }, { vad: 'pengar', antal: -5 }, { vad: 'pengar', antal: 1.5 }, { vad: 'sak' }, { vad: 'omrade' }, { vad: 'idx' }, {}, { vad: 'hink', fisk: ['<b>', 'stor', 'vanlig', 'vild', 1, 1] }, { vad: 'akv', fisk: null }]) assert((await ge({ typ: 'ta', ...g })).fel, JSON.stringify(g)); assert((await ge({ typ: 'lamna' })).fel);
  for (const g of [{ vad: 'pengar', antal: 5 }, { vad: 'pengar' }, { vad: 'sak', sak: 'plast' }, { vad: 'omrade', omrade: 'storsjon' }, { vad: 'hink', fisk }, { vad: 'akv' }]) { l = await ge({ typ: 'ta', ...g }); assert(!l.fel, l.fel); const { id, t, ...sist } = l.spelaren.gavor.at(-1); assert.deepStrictEqual(sist, { typ: 'ta', ...g }); assert.match(R.detalj(1).logg[0].text, /^Tog bort /); }
  assert((await ge({ typ: 'ta', vad: 'pengar', antal: 5 }, [1, 2])).fel, 'en i taget'); assert(!(await ge({ typ: 'lamna', av: 'gprov123' })).fel);
  // vilken version av spelet spelaren har. Den som inte berättar det har en äldre.
  const version = x => { R.rapport({ ...jag(1), version: x }, 'x', [1, 1], nu); return R.rad(R.hamta(1)).version; };
  for (const x of [undefined, null, 'abc', ['<b>', 1, 1], [1, 2, 3], {}]) assert.strictEqual(version(x), null); assert.deepStrictEqual(version(['abc123', 67, 1797936000]), { v: 'abc123', nr: 67, t: 1797936000 });
  const s = (await skotsel(v, { gor: 'lage', visa: { statistik: true } })).statistik; assert.strictEqual(s.version['abc123 67'], 1); assert(s.version['-'] > 1); assert(s.antal > 1 && s.topp.level.length <= 10 && s.topp.level[0][2] >= s.topp.level[1][2] && s.dagar.length && s.arter.length && !JSON.stringify(s).includes(jag(1).id)); }

// ---------- dagboken: det som har hänt ----------
{ const D = R.dagbok, t0 = nu - 50e3, gadda = ['gadda', 'stor', 'guldig', 'vild', 4.123, 900, 11], mort = ['mort', 'normal', 'vanlig', 'vanlig', .1, 12, 12], lax = ['lax', 'stor', 'vanlig', 'vild', 6, 300, 13], r = (i, sort, data, pengar = 100, h = 1, a = 0) => [t0 + i * 1000, sort, data, pengar, h, a, 7000, 15600];
  const rader = [r(1, 'start', [75, 0]), r(2, 'lager', [{ hink: [mort], fler: [0, 0], akv: [], utr: ['traeka', 'bambu', 'mask'], omr: ['hemsjon'], kassa: 0, level: 5 }]), r(3, 'fangst', [gadda, 'guld', 5.2, .8, 'art']), r(4, 'behall', [gadda], 100, 2), r(5, 'tillakv', [gadda], 100, 1, 1), r(6, 'fangst', [lax, '', 4, 1, '']), r(7, 'salj', [lax, 'kort'], 400),
    r(8, 'haj', ['mork', gadda, 1], 400, 1, 0), r(9, 'saljalla', [1, 12, [mort]], 412, 0), r(10, 'kop', ['plast', 400, 6000], 12, 0), r(11, 'miss', []), r(12, 'fel', ['x'.repeat(500) + '\u202e'], 12, 0), r(13, 'namn', ['Kalle', 'Fitta'], 12, 0)];
  const n0 = D.block(2).rader.length; assert.strictEqual(R.handelser(2, rader.slice(0, 8), nu), t0 + 8000); assert.strictEqual(R.handelser(2, rader, nu), t0 + 13000); assert.strictEqual(D.block(2).rader.length, n0 + 13, 'samma rad två gånger blir en');
  const d = R.detalj(2), rk = d.rakn; assert.deepStrictEqual([rk.fangst, rk.plats_guld, rk.salt, rk.salj, rk.hajmork, rk.hajfisk, rk.hajvarde, rk.kopt, rk.miss], [2, 1, 312, 2, 1, 1, 900, 400, 1]); assert.deepStrictEqual(d.dagar.at(-1).slice(4), [312, 400, 1]); assert.strictEqual(d.besoken.at(-1)[8], 1); assert.strictEqual(typeof d.besok, 'number');
  const las = f => R.handelserna(f); let h = las({ nr: 2 }); assert.strictEqual(h.namn[2], R.hamta(2).namn); const egna = h.rader.filter(x => x[2] !== 'admin'); assert(egna.every((x, i) => !i || x[1] <= egna[i - 1][1])); assert.deepStrictEqual(egna.find(x => x[2] === 'namn')[3], ['Kalle', 'Fiskare']); assert.strictEqual(egna.find(x => x[2] === 'fel')[3][0].length, 160); assert.deepStrictEqual(egna.find(x => x[2] === 'lager')[3], []);
  assert.deepStrictEqual(las({ nr: 2, sorter: ['haj'] }).rader.map(x => x[3]), [['mork', gadda, 1]]); assert.strictEqual(las({ nr: 1, sorter: ['haj'] }).rader.length, 0); assert.deepStrictEqual(las({ sorter: ['haj', 'kop'] }).rader.map(x => x[2]), ['kop', 'haj']); assert.deepStrictEqual(las({ orden: ['lax'] }).rader.map(x => x[2]), ['salj', 'fangst']); assert.deepStrictEqual(las({ nr: 2, sorter: ['fangst'], efter: t0 + 4000, fore: t0 + 7000 }).rader.map(x => x[3][0][0]), ['lax']); assert(las({ sorter: ['admin'] }).rader.every(x => x[2] === 'admin'));
  // hinken och akvariet vid en viss tid
  const vid = i => { const l = D.vid(2, t0 + i * 1000 + 5); return [l.hink.map(f => f[6]), l.akv.map(f => f[6]), l.pengar, l.utr.length]; }; assert.deepStrictEqual(vid(2), [[12], [], 100, 3]); assert.deepStrictEqual(vid(4), [[12, 11], [], 100, 3]); assert.deepStrictEqual(vid(7), [[12], [11], 400, 3]); assert.deepStrictEqual(vid(8), [[12], [], 400, 3]); assert.deepStrictEqual(vid(10), [[], [], 12, 4]); assert.strictEqual(D.vid(2, 5), null);
  // fiskhandlaren tog två fiskar och gav en: hinken stämmer efteråt, och bytet räknas
  { const ny = ['id', 'stor', 'silvrig', 'vild', 2, 400, 24], annan = ['mort', 'normal', 'vanlig', 'vanlig', .1, 12, 23]; R.handelser(3, [r(-9, 'lager', [{ hink: [mort, lax, annan], fler: [0, 0], akv: [], utr: ['traeka', 'bambu', 'mask'], omr: ['hemsjon'], kassa: 0, level: 5 }]), r(-8, 'byte', [ny, 2, 312, 'kombo', [mort, lax]], 100, 2)], nu);
    assert.deepStrictEqual(D.vid(3, t0 - 7000).hink.map(f => f[6]), [23, 24]); const k = R.detalj(3).rakn; assert.deepStrictEqual([k.byte, k.bytta, k.salt], [1, 2, undefined]); }
  // guldhajen tar pengar i stället för en fisk
  R.handelser(3, [r(1, 'haj', ['guld', null, 0, 5211], 43039), r(2, 'haj', ['guld', null, 1, 0], 5)], nu); { const k = R.detalj(3).rakn; assert.deepStrictEqual([k.hajguld, k.hajpengar, k.hajvit, k.hajfisk], [2, 5211, undefined, undefined]); assert.deepStrictEqual(R.handelserna({ nr: 3, sorter: ['haj'] }).rader.map(x => x[3]), [['guld', null, 1, 0], ['guld', null, 0, 5211]]); }
  // många rader: blocken fylls, sidorna hänger ihop och inget saknas
  for (let k = 0; k < 12; k++) R.handelser(1, Array.from({ length: 100 }, (_, i) => [nu - 4e6 + k * 1e5 + i * 1000, i === 50 && k === 3 ? 'platsslut' : 'fangst', i === 50 && k === 3 ? ['guld'] : [mort, '', 1, 1, ''], k * 100 + i, 0, 0, 1, 1]), nu); assert(D.alla('SELECT COUNT(*) AS n FROM dagbok WHERE nr = 1')[0].n >= 6);
  const alla = []; for (let fore, i = 0; i < 40; i++) { const x = las({ nr: 1, sorter: ['fangst', 'platsslut'], fore, antal: 70 }); alla.push(...x.rader); if (x.fore === null) break; fore = x.fore; } assert.strictEqual(alla.length, 1200); assert.strictEqual(new Set(alla.map(x => x[1])).size, 1200); assert.strictEqual(las({ nr: 1, sorter: ['platsslut'] }).rader.length, 1); assert(alla.every((x, i) => !i || x[1] < alla[i - 1][1]));
  const allaS = []; for (let fore, i = 0; i < 60; i++) { const x = las({ fore, antal: 90 }); allaS.push(...x.rader); if (x.fore === null) break; fore = x.fore; } assert(allaS.length > 1210); assert(allaS.some(x => x[2] === 'admin') && allaS.some(x => x[0] === 2)); assert(allaS.every((x, i) => !i || x[1] <= allaS[i - 1][1]));
  // kommer och går: ett kort avbrott syns inte
  const p = R.hamta(2); R.kom(p, nu); assert.strictEqual(D.block(2).rader.at(-1)[1], 'in'); R.rapport(jag(2), 'x', [1, 1], nu); R.gick(2, [5, 6], nu + 60e3); assert.deepStrictEqual(D.block(2).rader.at(-1).slice(1, 2), ['ut']); R.kom(p, nu + 90e3); assert.strictEqual(D.block(2).rader.at(-1)[1], 'in'); R.rapport(jag(2), 'x', [1, 1], nu);
  for (const fel of [null, 'x', [], [[1]], [['x', 'y', []]], [[nu, '<b>', []]], [[nu, 'haj', 'x']]]) R.handelser(2, fel, nu); assert(!las({ nr: 2 }).rader.some(x => x[2] === '<b>')); R.handelser(2, [[nu + 1e12, 'haj', ['vit', null, 0, { a: { b: { c: { d: { e: 1 } } } } }], 'x', null, 1, 1, 1]], nu); { const x = las({ nr: 2, sorter: ['haj'] }).rader[0]; assert(x[1] <= nu + 100); assert.strictEqual(x[4], 0); }
  // nya gåvor
  for (const g of [{ typ: 'ater', fisk: ['<b>', 'stor', 'guldig', 'vild', 1, 1] }, { typ: 'ater', fisk: ['gadda'] }, { typ: 'ater', fisk: ['gadda', 'stor', 'guldig', 'vild', 0, 5] }, { typ: 'satt', antal: -1 }, { typ: 'satt' }, { typ: 'xp', level: 1 }, { typ: 'xp', antal: 0 }, { typ: 'xp' }]) assert((await ge(g)).fel, JSON.stringify(g));
  R.rapport({ ...jag(1), kan: 4 }, 'x', [1, 1], nu); for (const g of [{ typ: 'ater', fisk: gadda, till: 'akv', boss: 'storgadda' }, { typ: 'satt', antal: 0 }, { typ: 'xp', level: 12 }, { typ: 'xp', antal: 50 }, { typ: 'rensa' }]) { l = await ge(g); assert(!l.fel, l.fel); } const nya = () => R.attGe(R.hamta(1)).filter(g => ['ater', 'satt', 'xp', 'rensa'].includes(g.typ)); assert.strictEqual(nya().length, 0); R.rapport({ ...jag(1), kan: 5 }, 'x', [1, 1], nu); assert.strictEqual(nya().length, 5); assert.deepStrictEqual(nya()[0].fisk, gadda.slice(0, 6));
  // en boss på nivå 3 som lämnas tillbaka väntar på ett spel som förstår nivåer
  l = await ge({ typ: 'ater', fisk: gadda, till: 'akv', boss: 'storgadda', niva: 3 }); assert(!l.fel, l.fel); assert.strictEqual(nya().length, 5); R.rapport({ ...jag(1), kan: 6 }, 'x', [1, 1], nu); assert.deepStrictEqual([nya().length, nya().at(-1).niva], [6, 3]);
  l = await skotsel(v, { gor: 'angragava', nr: 1, id: '*', visa: { nr: 1, handelser: { nr: 1, sorter: ['admin'], antal: 1 }, lager: { nr: 1, t: 5 } } }); assert(!l.fel); assert.strictEqual(l.spelaren.gavor.length, 0); assert.match(l.handelser.rader[0][3][0], /^Ångrade allt/); assert(l.lager.saknas);
  assert(!(await skotsel(v, { gor: 'rensadagbok', nr: 1 })).fel); assert.strictEqual(D.alla('SELECT COUNT(*) AS n FROM dagbok WHERE nr = 1')[0].n, 0); }

// börja om från noll: en spelare i taget, bara till spel som kan det (KAN 11). När spelet har börjat om (en annan starttid) nollställs det sammanräknade, och det gamla kommer tillbaka om spelet gör det
{ const rapp = o => R.rapport({ ...jag(1), kan: 11, ...o }, 'x', [1, 1], nu), ge = (nr, id, gava) => skotsel(v, { gor: 'ge', nr, id, gava, visa: { nr: 1, logg: true } }), d = () => R.detalj(1);
  rapp({ kan: 10, tid: 5000 }); R.handelser(1, [[nu + 7, 'miss', [], 1, 1, 0, 0, 0]], nu); const fore = d(), idag = [...fore.dagar.at(-1)]; assert(fore.fangster.length && fore.rakn.miss);
  assert((await ge([1, 2], 'gnollprov1', { typ: 'nollstall' })).fel, 'en i taget'); l = await ge([1], 'gnollprov2', { typ: 'nollstall', namn: true }); assert(!l.fel, l.fel); assert.match(l.logg[0].text, /^Återställde allt från noll$/);
  assert.strictEqual(R.attGe(R.hamta(1)).some(g => g.typ === 'nollstall'), false, 'en äldre version får vänta'); rapp({}); assert.deepStrictEqual(R.attGe(R.hamta(1)).filter(g => g.typ === 'nollstall').map(({ id, t, ...g }) => g), [{ typ: 'nollstall', namn: true }]);
  rapp({ start: nu, tid: 3, level: 1, pengar: 0, idx: [], nya: [], fore: [nu, 9] }); R.fatt(1, ['gnollprov2'], nu); let x = d(); assert.deepStrictEqual([x.fangster, x.rakn, x.fiskar, x.fore, x.undan, x.gavor.filter(g => g.typ === 'nollstall')], [[], { fran: nu }, 0, [nu, 9], undefined, []]); assert.deepStrictEqual(x.besoken.at(-1).slice(2), [0, 0, 1, 0, 0, 1, 0]);
  rapp({ start: nu, tid: 63, level: 2, pengar: 5, idx: [['mort', 1, 1, 1, 1]], nya: [], fore: [nu, 9] }); assert.deepStrictEqual(d().dagar.at(-1).slice(1, 3), [idag[1] + 60, idag[2] + 1]);
  l = await ge([1], 'gnollprov3', { typ: 'aterta' }); assert(!l.fel, l.fel); rapp({ tid: 5000, fore: [nu, 2] }); x = d(); assert.deepStrictEqual([x.fangster, x.rakn], [fore.fangster, fore.rakn], 'det gamla sammanräknade är tillbaka'); assert.deepStrictEqual(x.dagar.at(-1).slice(1, 3), [idag[1] + 60, idag[2] + 1], 'det gamla spelets tid räknas inte igen');
  rapp({ start: nu + 5, tid: 0, idx: [], nya: [] }); assert.deepStrictEqual(d().rakn, { fran: nu }, 'en ny återställning börjar också från noll'); rapp({ tid: 5000 }); R.fatt(1, ['gnollprov3'], nu); }

// dölja, koppla bort, släppa in, ta bort ur registret
await skotsel(v, { gor: 'doljspelare', nr: 1, pa: true }); assert(R.detalj(1).dold); await skotsel(v, { gor: 'doljspelare', nr: 1, pa: false }); assert(!R.detalj(1).dold);
await skotsel(v, { gor: 'stangspelare', nr: 1, minuter: 60 }); assert.strictEqual(R.detalj(1).stangd, nu + 36e5); await skotsel(v, { gor: 'stangspelare', nr: 1, minuter: null }); assert(R.detalj(1).stangd > nu + 1e12);
await skotsel(v, { gor: 'slappspelare', nr: 1 }); assert.strictEqual(R.detalj(1).stangd, 0); assert((await skotsel(v, { gor: 'stangspelare', nr: 1, minuter: 0 })).fel);
l = await skotsel(v, { gor: 'nyttevent', id: 'esagalogg', event: [{ event: 'boss', procent: 100, minuter: 10, visa: true, boss: 'askhajen' }], visa: { logg: true } }); assert(!l.fel, l.fel); assert(/bossen Åskhajen i 10 min/.test(l.logg[0].text), l.logg[0].text);
l = await skotsel(v, { gor: 'glom', nr: 2, visa: { logg: true } }); assert.strictEqual(R.detalj(2), null); assert(!l.logg.some(x => x.spelare === 2)); assert(l.logg[0].text.includes('nr 2')); assert.strictEqual(v.andrade.at(-1)[1], null);

// den som inte har varit inne på ett halvår tas bort
nu += GLOM - 1000; assert.strictEqual(R.stada(nu) > nu, true); nu += 36e5; R.stada(nu); assert.strictEqual(R.lista('', nu).alla, 0); assert.strictEqual(R.logg().filter(x => x.spelare).length, 0);
v.reg = null; assert((await skotsel(v, { gor: 'glom', nr: 1 })).fel); assert(!(await skotsel(v, { gor: 'lage', visa: { lista: '' } })).fel);
Date.now = riktig; console.log('Registret fungerar.');
