// Testar att servern och spelet alltid är överens om vilken boss som är framme och var den ligger: node bosstest.mjs [--varld nordamerika]
// (att bottarna hittar dit testas i botttest.mjs)
import assert from 'node:assert';
import * as Bossarna from './src/bossar.js';
import { VARLDAR } from './src/varldar.js';
import { bossarna } from './verktyg/spelets-bossar.mjs';
import { strandfalt, omradesfalt, kravKarta, OMR, VARLD, HEMMA } from './verktyg/karta.mjs';
kravKarta(); const V = VARLDAR[VARLD], { BOSSAR, STALLEN, SAGOR, SAGA } = V, ALLT = 2 ** OMR.length - 1, HEM = OMR[0], SIST = OMR.at(-1);
// serverns funktioner, i den här världen
const framme_ = (t, event, egna) => Bossarna.framme(t, event, egna, V), auto = t => Bossarna.auto(t, V), passet = t => Bossarna.pass(t, V), autoSaga = t => Bossarna.autoSaga(t, V), kommande = (t, n) => Bossarna.kommande(t, n, 2, V), platsFor = (b, ok) => Bossarna.platsFor(b, ok, V);
const Boss = bossarna(), { strand } = strandfalt(), omrade = omradesfalt(), T0 = Date.UTC(2026, 11, 22), KOR = HEMMA ? 'node verktyg/bossar.mjs behöver köras' : `node verktyg/varld.mjs ${VARLD} bossar behöver köras`;

assert.deepStrictEqual(BOSSAR.map(b => [b.id, b.namn, b.omraden.join()]), Object.values(Boss.BOSSAR).map(b => [b.id, b.namn, [b.omrade, ...b.fler].join()]), KOR);
assert.deepStrictEqual(Object.keys(STALLEN), OMR, KOR); assert.deepStrictEqual([SAGOR.map(f => [f.id, f.namn].join()), SAGA], [Array.from(Boss.SAGOR, f => [f.id, f.namn].join()), { ...Boss.SAGA }], KOR);

// ett helt år, timme för timme
let timmar = 0, framme = 0, tomma = 0, dubbla = 0, antal = 0; const nivaer = { 1: 0, 2: 0, 3: 0 }, vilka = {}, stallen = new Set(), utan = new Set();
for (let t = T0; t < T0 + 365 * 864e5; t += 36e5, timmar++) {
  const S = passet(t), G = Boss.auto(t), kl = t => new Date(t).toISOString(); assert.strictEqual(S.length, G.length); assert(S.length <= 2); tomma += !S.length; dubbla += S.length === 2; if (S.length) framme += S[0].slut - S[0].start;
  S.forEach((s, k) => {
    const g = G[k]; assert.deepStrictEqual([s.boss, s.niva, s.omrade, kl(s.start), s.slut, s.fro, s.par], [g.boss, g.niva, g.omrade, g.start, s.start + Math.round(g.timmar * 36e5), g.boss + g.start, g.par && { ...g.par }]);
    assert(s.start >= t && s.slut <= t + 36e5 && s.slut - s.start >= 18e5 && s.slut - s.start <= 24e5, '30 till 40 minuter'); assert(auto(s.start).some(b => b.fro === s.fro) && auto(s.slut - 1).some(b => b.fro === s.fro) && !auto(s.slut).some(b => b.fro === s.fro) && !auto(s.start - 1).some(b => b.fro === s.fro));
    antal++; nivaer[s.niva]++; vilka[s.boss] = (vilka[s.boss] || 0) + 1; const i = OMR.indexOf(s.omrade);
    for (const [ok, omr] of [[ALLT, s.omrade], [1, HEM]]) {          // allt öppet, och bara det första (Hemsjön)
      const p = platsFor(s, ok), q = Boss.platsFor(s.fro, omr, s.par && { fro: s.par.fro, omrade: ok === 1 ? HEM : s.par.omrade }); assert.deepStrictEqual([p.x, p.y], [q.x, q.y], 'samma ställe');
      assert.strictEqual(omrade(p.x, p.y), ok === 1 ? 0 : i, 'i rätt område'); assert(strand(p.x, p.y) > (HEMMA ? 500 : 400), 'långt från land'); assert(!HEMMA || Math.hypot(p.x - 27935, p.y - 8200) > 1200, 'inte vid färjan (resa.js)'); if (!p.noder.length) utan.add(omr + p.x + ',' + p.y);
      stallen.add(omr + p.x + ',' + p.y);
    }
  });
  // två på en gång: olika bossar i olika sjöar, och långt ifrån varandra även för den som bara har öppnat det första området
  if (S.length === 2) { const [a, b] = S; assert(a.boss !== b.boss && a.omrade !== b.omrade && a.start === b.start && a.slut === b.slut); const [p, q] = S.map(s => platsFor(s, 1)); assert(Math.hypot(p.x - q.x, p.y - q.y) > 2000, 'båda i Hemsjön, men långt ifrån varandra'); }
}
const ungefar = (x, mal, om) => assert(Math.abs(x - mal) < .02, `${om}: ${x}`);
ungefar(tomma / timmar, .095, 'timmar utan boss'); ungefar(dubbla / (timmar - tomma), .1, 'dubbla'); [.6, .3, .1].forEach((p, i) => ungefar(nivaer[i + 1] / antal, p, 'nivå ' + (i + 1))); ungefar(framme / timmar / 36e5, .53, 'framme ungefär halva tiden');
assert.strictEqual(Object.keys(vilka).length, BOSSAR.length); assert(Object.values(vilka).every(x => Math.abs(x * BOSSAR.length / antal - 1) < .1), 'alla bossar kommer lika ofta');
assert(utan.size <= (HEMMA ? 3 : stallen.size / 4), `bottarna hittar dit nästan alltid (inte till ${utan.size} av ${stallen.size})`);
// aldrig tomt två timmar i rad
for (let t = T0; t < T0 + 365 * 864e5; t += 36e5) assert(passet(t).length || passet(t + 36e5).length);
// kartan i dashboarden: den automatiska, en inlagd före den, och en som bara en spelare har
{ let t = T0; while (auto(t).length !== 1 || autoSaga(t)) t += 6e5; const r = framme_(t, [], []), [g] = auto(t); assert.deepStrictEqual([r.length, r[0].boss, r[0].lagd, r[0].slut], [1, g.boss, false, g.slut]); assert.deepStrictEqual([r[0].x, r[0].y], [platsFor(g, ALLT).x, platsFor(g, ALLT).y]);
  const [A, C] = [BOSSAR.at(-1).id, (BOSSAR[1] || BOSSAR[0]).id], e = { id: 'eprov', typ: 'boss', boss: A, niva: 3, omrade: SIST, start: t - 1e3, slut: null }, l = framme_(t, [e], [{ nr: 7, namn: 'Eva', id: 'gprov', typ: 'boss', boss: C, omrade: HEM, fran: t - 1e3, till: t + 1e6 }, { nr: 8, namn: 'Bo', id: 'gsen', boss: C, fran: t - 1e6, till: t - 1e3 }]);
  assert.deepStrictEqual(l.map(b => [b.boss, b.niva, b.lagd, b.nr, !!b.hem]), [[A, 3, true, undefined, true], [g.boss, g.niva, false, undefined, g.omrade !== HEM], [C, 2, true, 7, false]]); assert.strictEqual(l[0].slut, null);
  const p = Boss.platsFor('eprov', SIST), h = Boss.platsFor('eprov', HEM); assert.deepStrictEqual([l[0].x, l[0].y, l[0].hem.x, l[0].hem.y], [p.x, p.y, h.x, h.y], 'samma ställe som i spelet'); }
// sagofisken som boss: 1 % varje hel timme, kvar i tio minuter, alla sagofiskarna och alla områden kommer, och samma i spelet. Hundra år, timme för timme
{ const H = 100 * 365 * 24, sedda = {}, sjoar = {}; let antal = 0;
  for (let i = 0; i < H; i++) {
    const t = T0 + i * 36e5, s = autoSaga(t), g = Boss.autoSaga(t); assert.strictEqual(!s, !g); if (!s) continue; antal++; sedda[s.boss] = (sedda[s.boss] || 0) + 1; sjoar[s.omrade] = (sjoar[s.omrade] || 0) + 1;
    assert.deepStrictEqual([s.boss, s.niva, s.omrade, s.start, s.slut, s.fro, s.slut - s.start], [g.boss, 0, g.omrade, t, t + g.timmar * 36e5, g.boss + g.start, 6e5]); assert(autoSaga(t + 6e5 - 1) && Boss.autoSaga(t + 6e5 - 1)); assert(!autoSaga(t + 6e5) && !Boss.autoSaga(t + 6e5) && !autoSaga(t - 1));
  }
  assert(Math.abs(antal / H - .01) < .0005, 'chansen: ' + antal / H); for (const [L, n] of [[sedda, SAGOR.length], [sjoar, OMR.length]]) assert(Object.keys(L).length === n && Object.values(L).every(x => Math.abs(x * n / antal - 1) < .25), JSON.stringify(L));
  // den går före den vanliga bossen, syns i listan över dem som kommer, och är inte inlagd av någon
  let t = T0; while (!(autoSaga(t) && auto(t).length === 1)) t += 36e5; const r = framme_(t, [], []), k = kommande(t, 4), [g] = auto(t); assert.deepStrictEqual(r.map(b => [b.boss, b.niva, b.lagd]), [[autoSaga(t).boss, 0, false], [g.boss, g.niva, false]]);
  assert(k.length === 6 || k.length === 7 && k.some(b => b.dubbel)); assert(k.every((b, i) => b.slut > t && (!i || b.start >= k[i - 1].start))); assert.deepStrictEqual(k.filter(b => !b.niva).map(b => b.slut - b.start), [6e5, 6e5]);
  assert.deepStrictEqual(framme_(t, [{ id: 'e1', typ: 'boss', boss: BOSSAR.at(-1).id, start: t - 1, slut: null }, { id: 'e2', typ: 'boss', boss: SAGOR[0].id, start: t - 1, slut: null }]).map(b => [b.boss, b.lagd]), [[SAGOR[0].id, true], [autoSaga(t).boss, false], [BOSSAR.at(-1).id, true], [g.boss, false]], 'sagofiskarna går före alla');
  // inlagd utan område: samma slumpade sjö i spelet och på servern, olika för olika event
  const sjo = new Set(); for (let i = 0; i < 150; i++) { const id = 'esaga' + i, b = framme_(t, [{ id, typ: 'boss', boss: SAGOR[0].id, start: t - 1, slut: null }])[0]; assert.deepStrictEqual([b.boss, b.niva, b.omrade, b.lagd], [SAGOR[0].id, 0, Boss.slumpOmrade(id), true]); const p = Boss.platsFor(id, b.omrade); assert.deepStrictEqual([b.x, b.y], [p.x, p.y]); sjo.add(b.omrade); } assert.strictEqual(sjo.size, OMR.length); }
console.log(`Spelet och servern är överens${HEMMA ? '' : ' i ' + V.namn}. ${antal} bossar på ett år, på ${stallen.size} olika ställen.`);
