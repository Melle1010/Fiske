// Vädret (prototyp/vader.js): regn och norrsken räknas ut från klockan, lika för alla. Kör: node test/vader.js
const assert = require('assert'); global.window = {}; global.localStorage = { getItem() { return null; }, setItem() {} };
require('../prototyp/dygn.js'); require('../prototyp/vader.js');
const V = window.VADER, D = window.DYGN, DAGAR = 3000, STEG = .1; let regndagar = 0, minuter = 0, natter = 0, hopp = 0;
for (let d = 20600; d < 20600 + DAGAR; d++) {
  let r = 0, n = 0, fore = 0;
  for (let m = 0; m < D.MINUTER; m += STEG) {
    const x = V.regnVid(d, m), y = V.norrVid(d, m); assert(x >= 0 && x <= 1 && y >= 0 && y <= 1);
    if (x > 0) { minuter += STEG; r = 1; assert(m < D.MINUTER - D.NATTEN, 'det regnar inte på natten'); } if (y > .3) { n = 1; assert(D.morkerVid(D.tidVid(m * 6e4)) > .4, 'norrsken bara när det är mörkt'); }
    hopp = Math.max(hopp, Math.abs(x - fore)); fore = x;
  }
  assert.strictEqual(V.regnVid(d, 0), 0); assert.strictEqual(V.regnVid(d, D.MINUTER - .01), 0); regndagar += r; natter += n;
}
assert(Math.abs(regndagar / DAGAR - V.REGNDAGAR) < .03, `regn ${regndagar / DAGAR} av dygnen`); assert(Math.abs(natter / DAGAR - V.NORRNATTER) < .03, `norrsken ${natter / DAGAR} av nätterna`);
assert(Math.abs(minuter / regndagar - V.SKUR) < .25, 'en skur är fyra minuter'); assert(hopp < .25, 'regnet kommer och går mjukt');
// samma väder fast telefonens klocka går några minuter fel, när servern har sagt vad den är
const riktig = Date.now, svar = fel => { Date.now = () => T + fel; D.synka(T); Date.now = () => T + fel + 6000; T += 6000; const s = [V.regn, V.norr]; T -= 6000; return s; }; let T = 0, provade = 0;
for (let i = 0; i < 400; i++) { T = 1.8e12 + i * 47 * 6e4; const a = svar(0), b = svar(7 * 6e4), c = svar(-11 * 6e4); for (const x of [b, c]) x.forEach((v, k) => assert(Math.abs(v - a[k]) < .03, `lika för alla: ${a} ${x}`)); if (a[0] > 0 || a[1] > 0) provade++; }
Date.now = riktig; assert(provade > 40);
// nasta() säger rätt minut när regnet börjar eller slutar (dashboarden)
{ const klocka = Date.now; for (let i = 0; i < 60; i++) { T = 1.8e12 + i * 13 * 6e4; Date.now = () => T; D.synka(T); T += 6000; const nu = V.regnar, [r, min] = V.nasta(); assert.strictEqual(r, nu); T += (min - .1) * 6e4; assert.strictEqual(V.regnar, nu); T += .2 * 6e4; assert.strictEqual(V.regnar, !nu, 'regnet byter när det ska'); } Date.now = klocka; }
// norrskenet syns bara vid Fjällsjön
V.prova = { norr: 1 }; assert.strictEqual(V.norrPa(5900, 3100), 1); assert.strictEqual(V.norrPa(7000, 15600), 0); assert.strictEqual(V.norrPa(29700, 9200), 0);
console.log(`Vädret fungerar. Regn i ${(regndagar / DAGAR * 100).toFixed(0)} % av dygnen, norrsken ${(natter / DAGAR * 100).toFixed(0)} % av nätterna`);
