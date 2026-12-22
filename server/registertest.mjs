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
  for (const g of [{ typ: 'event', event: 'boss', procent: 100, minuter: 5 }, { typ: 'event', event: 'napp', procent: 999, minuter: 5 }, { typ: 'event', event: 'napp', procent: 5, minuter: null }, { typ: 'nasta', sp: 'lax', storlek: 'stor', look: 'guldig', orig: 'vild', antal: 51 }, { typ: 'avsluta' }]) assert((await ge(g)).fel, JSON.stringify(g)); assert(!(await ge({ typ: 'avsluta', event: '*' })).fel);
  const fel = await skotsel(v, { gor: 'ge', nr: [1], id: 'gmanga02', gavor: [{ typ: 'pengar', antal: 7 }, { typ: 'pengar', antal: -7 }] }); assert(fel.fel); assert(!R.hamta(1).admin.gavor.some(g => g.id === 'gmanga02'), 'allt eller inget');
  // hajen: bara de som finns, och spelet får den först när det förstår den
  assert((await ge({ typ: 'haj', haj: 'blå' })).fel); assert(!(await ge({ typ: 'haj', haj: 'mork' })).fel); const haj = () => R.attGe(R.hamta(1)).filter(g => g.typ === 'haj').map(g => g.haj); assert.deepStrictEqual(haj(), []);
  R.rapport({ ...jag(1), kan: 3, haj: 'mork' }, 'x', [1, 1], nu); assert.deepStrictEqual(haj(), ['mork']); assert.strictEqual(R.detalj(1).haj, 'mork'); assert.deepStrictEqual(bossar(), [], 'hajar men inga bossar');
  // ta bort: allt kontrolleras, bara en spelare i taget, och tomt belopp blir aldrig "alla pengar"
  const fisk = ['gadda', 'stor', 'vanlig', 'vild', 4.123, 90];
  for (const g of [{ vad: 'pengar', antal: null }, { vad: 'pengar', antal: 0 }, { vad: 'pengar', antal: -5 }, { vad: 'pengar', antal: 1.5 }, { vad: 'sak' }, { vad: 'omrade' }, { vad: 'idx' }, {}, { vad: 'hink', fisk: ['<b>', 'stor', 'vanlig', 'vild', 1, 1] }, { vad: 'akv', fisk: null }]) assert((await ge({ typ: 'ta', ...g })).fel, JSON.stringify(g)); assert((await ge({ typ: 'lamna' })).fel);
  for (const g of [{ vad: 'pengar', antal: 5 }, { vad: 'pengar' }, { vad: 'sak', sak: 'plast' }, { vad: 'omrade', omrade: 'storsjon' }, { vad: 'hink', fisk }, { vad: 'akv' }]) { l = await ge({ typ: 'ta', ...g }); assert(!l.fel, l.fel); const { id, t, ...sist } = l.spelaren.gavor.at(-1); assert.deepStrictEqual(sist, { typ: 'ta', ...g }); assert.match(R.detalj(1).logg[0].text, /^Tog bort /); }
  assert((await ge({ typ: 'ta', vad: 'pengar', antal: 5 }, [1, 2])).fel, 'en i taget'); assert(!(await ge({ typ: 'lamna', av: 'gprov123' })).fel);
  // vilken version av spelet spelaren har. Den som inte berättar det har en äldre.
  const version = x => { R.rapport({ ...jag(1), version: x }, 'x', [1, 1], nu); return R.rad(R.hamta(1)).version; };
  for (const x of [undefined, null, 'abc', ['<b>', 1, 1], [1, 2, 3], {}]) assert.strictEqual(version(x), null); assert.deepStrictEqual(version(['abc123', 67, 1797936000]), { v: 'abc123', nr: 67, t: 1797936000 });
  const s = (await skotsel(v, { gor: 'lage', visa: { statistik: true } })).statistik; assert.strictEqual(s.version['abc123 67'], 1); assert(s.version['-'] > 1); assert(s.antal > 1 && s.topp.level.length <= 10 && s.topp.level[0][2] >= s.topp.level[1][2] && s.dagar.length && s.arter.length && !JSON.stringify(s).includes(jag(1).id)); }

// dölja, koppla bort, släppa in, ta bort ur registret
await skotsel(v, { gor: 'doljspelare', nr: 1, pa: true }); assert(R.detalj(1).dold); await skotsel(v, { gor: 'doljspelare', nr: 1, pa: false }); assert(!R.detalj(1).dold);
await skotsel(v, { gor: 'stangspelare', nr: 1, minuter: 60 }); assert.strictEqual(R.detalj(1).stangd, nu + 36e5); await skotsel(v, { gor: 'stangspelare', nr: 1, minuter: null }); assert(R.detalj(1).stangd > nu + 1e12);
await skotsel(v, { gor: 'slappspelare', nr: 1 }); assert.strictEqual(R.detalj(1).stangd, 0); assert((await skotsel(v, { gor: 'stangspelare', nr: 1, minuter: 0 })).fel);
l = await skotsel(v, { gor: 'glom', nr: 2, visa: { logg: true } }); assert.strictEqual(R.detalj(2), null); assert(!l.logg.some(x => x.spelare === 2)); assert(l.logg[0].text.includes('nr 2')); assert.strictEqual(v.andrade.at(-1)[1], null);

// den som inte har varit inne på ett halvår tas bort
nu += GLOM - 1000; assert.strictEqual(R.stada(nu) > nu, true); nu += 36e5; R.stada(nu); assert.strictEqual(R.lista('', nu).alla, 0); assert.strictEqual(R.logg().filter(x => x.spelare).length, 0);
v.reg = null; assert((await skotsel(v, { gor: 'glom', nr: 1 })).fel); assert(!(await skotsel(v, { gor: 'lage', visa: { lista: '' } })).fel);
Date.now = riktig; console.log('Registret fungerar.');
