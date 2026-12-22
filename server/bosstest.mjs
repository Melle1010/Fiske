// Testar att servern och spelet alltid är överens om vilken boss som är framme och var den ligger: node bosstest.mjs
// (att bottarna hittar dit testas i botttest.mjs)
import assert from 'node:assert';
import { auto, platsFor } from './src/bossar.js';
import { BOSSAR, STALLEN } from './src/bossdata.js';
import { bossarna } from './verktyg/spelets-bossar.mjs';
import { strandfalt, omradesfalt, OMR } from './verktyg/karta.mjs';
const Boss = bossarna(), { strand } = strandfalt(), omrade = omradesfalt(), T0 = Date.UTC(2026, 11, 22), KOR = 'node verktyg/bossar.mjs behöver köras';

assert.deepStrictEqual(BOSSAR.map(b => [b.id, b.namn, b.omraden.join()]), Object.values(Boss.BOSSAR).map(b => [b.id, b.namn, [b.omrade, ...b.fler].join()]), KOR);
assert.deepStrictEqual(Object.keys(STALLEN), OMR, KOR);

// ett helt år, var tionde minut
let framme = 0, n = 0; const stallen = new Set(), utan = new Set();
for (let t = T0; t < T0 + 365 * 864e5; t += 6e5, n++) {
  const s = auto(t), g = Boss.auto(t); assert.strictEqual(!s, !g); if (!s) continue; framme++;
  assert.deepStrictEqual([s.boss, s.omrade, s.start, s.slut, s.fro], [g.boss, g.omrade, Date.parse(g.start), Date.parse(g.start) + g.timmar * 36e5, g.boss + g.start]);
  const i = OMR.indexOf(s.omrade);
  for (const [ok, omr] of [[255, s.omrade], [1, 'hemsjon']]) {          // allt öppet, och bara Hemsjön
    const p = platsFor(s, ok), q = Boss.platsFor(s.fro, omr); assert.deepStrictEqual([p.x, p.y], [q.x, q.y], 'samma ställe');
    assert.strictEqual(omrade(p.x, p.y), ok === 1 ? 0 : i, 'i rätt område'); assert(strand(p.x, p.y) > 500, 'långt från land'); if (!p.noder.length) utan.add(omr + p.x + ',' + p.y);
    stallen.add(omr + p.x + ',' + p.y);
  }
}
assert.strictEqual(framme / n, .5, 'framme halva tiden'); assert(utan.size <= 3, 'bottarna hittar dit nästan alltid');
console.log(`Spelet och servern är överens. Bossen har varit på ${stallen.size} olika ställen på ett år.`);
