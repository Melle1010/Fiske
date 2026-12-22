// Testar att servern och spelet alltid är överens om vilken boss som är framme och var den ligger: node bosstest.mjs
// (att bottarna hittar dit testas i botttest.mjs)
import assert from 'node:assert';
import { framme as framme_, auto, autoSaga, kommande, platsFor } from './src/bossar.js';
import { BOSSAR, STALLEN, SAGOR, SAGA } from './src/bossdata.js';
import { bossarna } from './verktyg/spelets-bossar.mjs';
import { strandfalt, omradesfalt, OMR } from './verktyg/karta.mjs';
const Boss = bossarna(), { strand } = strandfalt(), omrade = omradesfalt(), T0 = Date.UTC(2026, 11, 22), KOR = 'node verktyg/bossar.mjs behöver köras';

assert.deepStrictEqual(BOSSAR.map(b => [b.id, b.namn, b.omraden.join()]), Object.values(Boss.BOSSAR).map(b => [b.id, b.namn, [b.omrade, ...b.fler].join()]), KOR);
assert.deepStrictEqual(Object.keys(STALLEN), OMR, KOR); assert.deepStrictEqual([SAGOR.map(f => [f.id, f.namn].join()), SAGA], [Array.from(Boss.SAGOR, f => [f.id, f.namn].join()), { ...Boss.SAGA }], KOR);

// ett helt år, var tionde minut
let framme = 0, n = 0; const nivaer = {}, treor = {}, stallen = new Set(), utan = new Set();
for (let t = T0; t < T0 + 365 * 864e5; t += 6e5, n++) {
  const s = auto(t), g = Boss.auto(t); assert.strictEqual(!s, !g); if (!s) continue; framme++;
  assert.deepStrictEqual([s.boss, s.niva, s.omrade, s.start, s.slut, s.fro], [g.boss, g.niva, g.omrade, Date.parse(g.start), Date.parse(g.start) + g.timmar * 36e5, g.boss + g.start]);
  nivaer[s.niva] = (nivaer[s.niva] || 0) + 1 / 9; if (s.niva === 3) treor[Math.floor(s.start / 864e5)] = new Date(s.start).getUTCHours();
  const i = OMR.indexOf(s.omrade);
  for (const [ok, omr] of [[255, s.omrade], [1, 'hemsjon']]) {          // allt öppet, och bara Hemsjön
    const p = platsFor(s, ok), q = Boss.platsFor(s.fro, omr); assert.deepStrictEqual([p.x, p.y], [q.x, q.y], 'samma ställe');
    assert.strictEqual(omrade(p.x, p.y), ok === 1 ? 0 : i, 'i rätt område'); assert(strand(p.x, p.y) > 500, 'långt från land'); if (!p.noder.length) utan.add(omr + p.x + ',' + p.y);
    stallen.add(omr + p.x + ',' + p.y);
  }
}
assert.strictEqual(framme / n, .5, 'framme halva tiden'); assert(utan.size <= 3, 'bottarna hittar dit nästan alltid');
// nivå 3 kommer en gång varje dygn, aldrig på natten, och nivå 1 och 2 lika ofta
assert.strictEqual(Object.keys(treor).length, 365); assert(Object.values(treor).every(h => h >= 9 && h <= 18)); assert.strictEqual(Math.round(nivaer[3]), 365); assert(Math.abs(nivaer[1] - nivaer[2]) < 40, 'nivå 1 och 2 varannan gång');
// kartan i dashboarden: den automatiska, en inlagd före den, och en som bara en spelare har
{ const t = T0 + 6e5, r = framme_(t, [], []), g = auto(t); assert.deepStrictEqual([r.length, r[0].boss, r[0].lagd, r[0].slut], [1, g.boss, false, g.slut]); assert.deepStrictEqual([r[0].x, r[0].y], [platsFor(g, 255).x, platsFor(g, 255).y]);
  const e = { id: 'eprov', typ: 'boss', boss: 'urstor', niva: 3, omrade: 'havet', start: t - 1e3, slut: null }, l = framme_(t, [e], [{ nr: 7, namn: 'Eva', id: 'gprov', typ: 'boss', boss: 'jattemal', omrade: 'hemsjon', fran: t - 1e3, till: t + 1e6 }, { nr: 8, namn: 'Bo', id: 'gsen', boss: 'jattemal', fran: t - 1e6, till: t - 1e3 }]);
  assert.deepStrictEqual(l.map(b => [b.boss, b.niva, b.lagd, b.nr, !!b.hem]), [['urstor', 3, true, undefined, true], [g.boss, g.niva, false, undefined, g.omrade !== 'hemsjon'], ['jattemal', 2, true, 7, false]]); assert.strictEqual(l[0].slut, null);
  const p = Boss.platsFor('eprov', 'havet'), h = Boss.platsFor('eprov', 'hemsjon'); assert.deepStrictEqual([l[0].x, l[0].y, l[0].hem.x, l[0].hem.y], [p.x, p.y, h.x, h.y], 'samma ställe som i spelet'); }
// sagofisken som boss: 1 % varje hel timme, kvar i tio minuter, alla tio och alla områden kommer, och samma i spelet. Hundra år, timme för timme
{ const H = 100 * 365 * 24, sedda = {}, sjoar = {}; let antal = 0;
  for (let i = 0; i < H; i++) {
    const t = T0 + i * 36e5, s = autoSaga(t), g = Boss.autoSaga(t); assert.strictEqual(!s, !g); if (!s) continue; antal++; sedda[s.boss] = (sedda[s.boss] || 0) + 1; sjoar[s.omrade] = (sjoar[s.omrade] || 0) + 1;
    assert.deepStrictEqual([s.boss, s.niva, s.omrade, s.start, s.slut, s.fro, s.slut - s.start], [g.boss, 0, g.omrade, t, t + g.timmar * 36e5, g.boss + g.start, 6e5]); assert(autoSaga(t + 6e5 - 1) && Boss.autoSaga(t + 6e5 - 1)); assert(!autoSaga(t + 6e5) && !Boss.autoSaga(t + 6e5) && !autoSaga(t - 1));
  }
  assert(Math.abs(antal / H - .01) < .0005, 'chansen: ' + antal / H); for (const [L, n] of [[sedda, 10], [sjoar, 8]]) assert(Object.keys(L).length === n && Object.values(L).every(x => Math.abs(x * n / antal - 1) < .2), JSON.stringify(L));
  // den går före den vanliga bossen, syns i listan över dem som kommer, och är inte inlagd av någon
  let t = T0; while (!(autoSaga(t) && auto(t))) t += 36e5; const r = framme_(t, [], []), k = kommande(t, 4); assert.deepStrictEqual(r.map(b => [b.boss, b.niva, b.lagd]), [[autoSaga(t).boss, 0, false], [auto(t).boss, auto(t).niva, false]]);
  assert.strictEqual(k.length, 6); assert(k.every((b, i) => b.slut > t && (!i || b.start >= k[i - 1].start))); assert.deepStrictEqual(k.filter(b => !b.niva).map(b => b.slut - b.start), [6e5, 6e5]);
  assert.deepStrictEqual(framme_(t, [{ id: 'e1', typ: 'boss', boss: 'urstor', start: t - 1, slut: null }, { id: 'e2', typ: 'boss', boss: 'trollmalen', start: t - 1, slut: null }]).map(b => [b.boss, b.lagd]), [['trollmalen', true], [autoSaga(t).boss, false], ['urstor', true], [auto(t).boss, false]], 'sagofiskarna går före alla');
  // inlagd utan område: samma slumpade sjö i spelet och på servern, olika för olika event
  const sjo = new Set(); for (let i = 0; i < 60; i++) { const id = 'esaga' + i, b = framme_(t, [{ id, typ: 'boss', boss: 'mankarpen', start: t - 1, slut: null }])[0]; assert.deepStrictEqual([b.boss, b.niva, b.omrade, b.lagd], ['mankarpen', 0, Boss.slumpOmrade(id), true]); const p = Boss.platsFor(id, b.omrade); assert.deepStrictEqual([b.x, b.y], [p.x, p.y]); sjo.add(b.omrade); } assert.strictEqual(sjo.size, 8); }
console.log(`Spelet och servern är överens. Bossen har varit på ${stallen.size} olika ställen på ett år.`);
