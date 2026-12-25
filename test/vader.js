// Vädret (prototyp/vader.js): regn och norrsken räknas ut från klockan, lika för alla. Kör: node test/vader.js
const assert = require('assert'); global.window = {}; global.localStorage = { getItem() { return null; }, setItem() {} };
require('../prototyp/dygn.js'); require('../prototyp/vader.js');
const V = window.VADER, D = window.DYGN, DAGAR = 3000, STEG = .1, SYNS = .05; let natter = 0, hopp = 0, fore = 0, nu = 0; const regn = [0, 0], tid = [0, 0], skurar = [];      // [dag, natt] i minuter
for (let d = 20600; d < 20600 + DAGAR; d++) {
  let n = 0;
  for (let i = 0; i < Math.round(D.MINUTER / STEG); i++) {
    const m = i * STEG, x = V.regnVid(d, m), y = V.norrVid(d, m), natt = +(m >= D.MINUTER - D.NATTEN); assert(x >= 0 && x <= 1 && y >= 0 && y <= 1);
    tid[natt] += STEG; if (x > SYNS) { regn[natt] += STEG; nu += STEG; } else if (nu) { skurar.push(nu); nu = 0; }
    if (y > .3) { n = 1; assert(D.morkerVid(D.tidVid(m * 6e4)) > .4, 'norrsken bara när det är mörkt'); }
    hopp = Math.max(hopp, Math.abs(x - fore)); fore = x;      // även från ett dygn till nästa
  }
  natter += n;
}
// Melvin 2026-12-23: regn ungefär 15 % av tiden, även på natten, i skurar på ungefär sex minuter. 2026-12-24: 25 % vanligare, alltså 18,75 %
const andel = (regn[0] + regn[1]) / (tid[0] + tid[1]), snitt = skurar.reduce((a, b) => a + b, 0) / skurar.length;
assert(Math.abs(andel - .1875) < .01, `regn ${andel} av tiden`); assert(Math.abs(regn[0] / tid[0] - regn[1] / tid[1]) < .015, 'lika mycket på natten som på dagen'); assert(Math.abs(snitt - 6) < .2, `en skur är ${snitt} minuter`);
assert(skurar.every(x => x > 4.4 && x < 7.6)); assert(Math.abs(natter / DAGAR - V.NORRNATTER) < .03, `norrsken ${natter / DAGAR} av nätterna`); assert(hopp < .25, 'regnet kommer och går mjukt');
// samma väder fast telefonens klocka går några minuter fel, när servern har sagt vad den är
const riktig = Date.now, svar = fel => { Date.now = () => T + fel; D.synka(T); Date.now = () => T + fel + 6000; T += 6000; const s = [V.regn, V.norr]; T -= 6000; return s; }; let T = 0, provade = 0;
for (let i = 0; i < 400; i++) { T = 1.8e12 + i * 47 * 6e4; const a = svar(0), b = svar(7 * 6e4), c = svar(-11 * 6e4); for (const x of [b, c]) x.forEach((v, k) => assert(Math.abs(v - a[k]) < .03, `lika för alla: ${a} ${x}`)); if (a[0] > 0 || a[1] > 0) provade++; }
Date.now = riktig; assert(provade > 40);
// nasta() säger rätt minut när regnet börjar eller slutar (dashboarden)
{ const klocka = Date.now; for (let i = 0; i < 60; i++) { T = 1.8e12 + i * 13 * 6e4; Date.now = () => T; D.synka(T); T += 6000; const nu = V.regnar, [r, min] = V.nasta(); assert.strictEqual(r, nu); T += (min - .1) * 6e4; assert.strictEqual(V.regnar, nu); T += .2 * 6e4; assert.strictEqual(V.regnar, !nu, 'regnet byter när det ska'); } Date.now = klocka; }
// regn från dashboarden (eventet regn i live.js) börjar mjukt, håller på så länge det ska, slutar mjukt även när det avslutas i förtid, och räknas som regn
{ const klocka = Date.now; T = 1.8e12; Date.now = () => T; D.synka(T); T += 6000;
  while ((() => { const [r, min] = V.nasta(); return r || min < 12; })()) T += 6e4;      // tolv minuter utan någon egen skur
  const start = T, e = { typ: { ger: 'regn' }, start, slut: start + 6 * 6e4 }, vid = min => { T = start + min * 6e4; return V.regn; }; window.LIVE = { aktiva: [e] };
  assert.strictEqual(vid(0), 0); assert(vid(.2) > SYNS && V.regnar); assert.strictEqual(vid(1), 1); assert.strictEqual(vid(5), 1); assert(vid(5.7) < .8 && V.regn > 0); assert.strictEqual(vid(6), 0);
  assert.strictEqual(vid(2), 1); window.LIVE.aktiva = []; assert(vid(2.2) > .5 && V.regn < 1, 'slutar mjukt'); assert.strictEqual(vid(3), 0); assert(!V.regnar); assert.deepStrictEqual(V.nasta([[0, 6]]).map(x => +(+x).toFixed(1)), [1, 6]); assert.deepStrictEqual(V.nasta([[2, 8]]).map(x => +(+x).toFixed(1)), [0, 2]); Date.now = klocka; delete window.LIVE; }
// norrskenet syns bara vid Fjällsjön, och inte när det regnar
V.prova = { norr: 1 }; assert.strictEqual(V.norrPa(5900, 3100), 1); assert.strictEqual(V.norrPa(7000, 15600), 0); assert.strictEqual(V.norrPa(29700, 9200), 0); V.prova = { norr: 1, regn: 1 }; assert.strictEqual(V.norrPa(5900, 3100), 0);
// ringarna på vattnet ligger fast i världen när kameran zoomar (turbon, kasta, tillbaka från fisket). Förr mättes rutnätet i pixlar på skärmen, och då gled alla ringar iväg och tillbaka
{ const ringar = [], ctx = new Proxy({ canvas: { width: 824 }, drawImage: (im, x, y, w, h) => ringar.push([x + w / 2, y + h / 2, w]) }, { get: (o, k) => k in o ? o[k] : () => {}, set: () => true }); global.document = { createElement: () => ({ getContext: () => ctx }) }; V.prova = { regn: 1 };
  const vid = (zoom, vy = 1) => { const S0 = .121, b = { S0, zoom, skala: S0 * zoom * vy, W: 412, H: 860, CY: 390, kam: { x: 30000, y: 12000 }, strand: () => 99 }; ringar.length = 0; V.rita(ctx, 1234.5, b); return ringar.map(([x, y, w]) => [b.kam.x + (x - b.W / 2) / b.skala, b.kam.y + (y - b.CY) / b.skala, w / b.skala]); };
  const fore = vid(1); assert(fore.length > 50); for (const nu of [vid(1, .995), vid(1, .91), vid(1.04), vid(1.5), vid(2.5)]) { let lika = 0; for (const [x, y, w] of nu) if (Math.abs(x - 30000) < 600 && Math.abs(y - 12000) < 1100) { lika++; assert(fore.some(q => Math.abs(q[0] - x) < .01 && Math.abs(q[1] - y) < .01 && Math.abs(q[2] - w) < .01), 'ringen ligger kvar i vattnet när kameran zoomar'); } assert(lika > 3); }
  V.prova = null; delete global.document; }
console.log(`Vädret fungerar. Regn ${(andel * 100).toFixed(1)} % av tiden i skurar på ${snitt.toFixed(1)} minuter, norrsken ${(natter / DAGAR * 100).toFixed(0)} % av nätterna`);
