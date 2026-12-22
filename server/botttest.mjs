// Testar bottarna utan server: node botttest.mjs [timmar] [start]
// start: bara, 12 eller 30 = bottarna som de är från början, eller när alla har spelat så många timmar. Utan start körs alla tre.
// Kör dem många timmar och kollar att de aldrig åker på land, in i låsta områden eller efter varandra, att de åker till guld- och
// diamantplatser i närheten och till bossarna, att tio är inne hela tiden, att tiden räknas rätt och att alla klarar hela spelet till slut.
import assert from 'node:assert';
import { Bottar, bottlista, levelVid, oppnaVid, KLART } from './src/bottar.js';
import { platserNu } from './src/platser.js';
import { auto, platsFor } from './src/bossar.js';
import { rentNamn } from './src/namn.js';
import { allaStilar, bottstil, smaker } from './src/bottstil.js';
import { STIL } from './src/register.js';
import { readFileSync } from 'node:fs';
import { strandfalt, omradesfalt, OMR } from './verktyg/karta.mjs';
const { strand } = strandfalt(), omrade = omradesfalt(), TIM = +process.argv[2] || 60;
const DYGN = 864e5; let nu = 1.8e12, B;
// timmar som en bott måste ha spelat för att komma från a till b
const spelat = (B, a, b) => (b - a) / B.takt;
// bottarnas utseenden är giltiga, olika varandra, och bilderna av dem är ritade (prototyp/verktyg/rita_bottbatar.js)
{ const alla = allaStilar(), ritade = JSON.parse(readFileSync(new URL('../prototyp/img/batstil/fardiga/lista.json', import.meta.url))); assert(alla.every(([, kod]) => kod && STIL.test(kod))); assert.strictEqual(Object.keys(ritade).length, alla.length, 'kör rita_bottbatar.js');
  assert.strictEqual(new Set(alla.map(([bat, kod]) => bat + kod)).size, alla.length, 'två bottar har likadana båtar'); assert(alla.every(([, kod]) => kod.split('/').filter((d, i) => i < 5 && /[a-z]/.test(d) && !['original', 'inget', 'ingen'].includes(d)).length > 1), 'en båt ser nästan ut som vanligt');
  assert.strictEqual(bottstil('bott11', 'plast').split('/')[0], 'gron', 'solgul är inte upplåst än');
  // de tillagda i dashboarden får var sin, och den ändras inte när det kommer fler
  const egna = Array.from({ length: 10 }, (_, i) => ({ id: 'bottx' + (i * 7919 + 1e6).toString(36) })), s = smaker(egna); assert.strictEqual(new Set(Object.values(s)).size, 10); for (let n = 1; n < 10; n++) for (const [id, x] of Object.entries(smaker(egna.slice(0, n)))) assert.strictEqual(x, s[id]); }
for (const s of process.argv[3] ? [process.argv[3]] : ['bara', '12', '30']) prova(+s || 0);
sagofiskar();

// En sagofisk är boss i bara tio minuter: några skyndar sig dit, och alla som åker hinner fånga den och åker vidare
function sagofiskar() {
  let t = nu; const C = new Bottar(null, t, { bottar: Object.fromEntries(bottlista().map((b, i) => [b.id, { start: 12 + i / 10 }])) }), antal = [], nar = [];
  for (let k = 0; k < 14; k++) {
    const boss = { boss: 'mankarpen', niva: 0, omrade: OMR[k % OMR.length], start: t, slut: t + 6e5, fro: 'esaga' + k }, dar = new Map();
    for (let i = 0; i < 40 * 240; i++) { t += 250; C.stega(t, [], boss.slut > t ? [boss] : []); for (const b of C.lista) if (b.sim.plats && b.sim.plats.boss && b.sim.lage !== 'aker') { if (!dar.has(b.id)) dar.set(b.id, (t - boss.start) / 6e4); assert(t < boss.slut + 6e4, 'åker därifrån när den är borta'); } }
    antal.push(dar.size); nar.push(...dar.values());
  }
  console.log('Sagofiskar som boss: bottar per gång', antal.join(' '), ' kom efter', Math.min(...nar).toFixed(1), 'till', Math.max(...nar).toFixed(1), 'min'); assert(antal.filter(Boolean).length > 7, 'någon åker dit för det mesta');
}

function prova(START) {
console.log(START ? `\n--- när alla har spelat ungefär ${START} timmar` : '--- som de är från början');

// start: alla kommit olika långt, ingen har allt
B = new Bottar(null, nu, START ? { bottar: Object.fromEntries(bottlista().map((b, i) => [b.id, { start: START + i / 10 }])) } : {});
assert.strictEqual(B.lista.length, 15); assert.strictEqual(new Set(B.lista.map(b => b.namn)).size, 15);
assert(START || new Set(B.lista.map(b => b.level)).size > 11, 'olika level');
for (const b of B.lista) { assert.strictEqual(rentNamn(b.namn), b.namn); console.log(b.namn.padEnd(16), 'level', b.level, b.bat, 'öppna områden', oppnaVid(b.tim).toString(2).split('1').length - 1); }

// de åker och fiskar
const timFore = B.lista.map(b => b.tim); const stat = B.lista.map(b => ({ minst: 1e9, mitt: 1e9, aker: 0, fiskar: 0, max: 0, omr: new Array(8).fill(0), nod: new Set() })); const byten = []; let innan = new Set(B.lista.filter(b => b.inne)), besked = 0, nara = 0, par = 0, n = 0;
let guld = platserNu(nu); const resor = new Map(); let vidGuld = 0;      // resor: bott och plats -> antal kast där
const bossar = new Map(); let vidBoss = 0;             // boss -> { bott: när den kom fram }
for (let i = 0, forr = null; i < TIM * 14400; i++) {
  nu += 250; if (nu >= guld.nasta) guld = platserNu(nu);
  const fas = B.lista.map(b => b.sim.lage), boss = auto(nu), lista = B.stega(nu, guld.finns, boss ? [boss] : []); n++;
  if (boss && !bossar.has(boss.fro)) bossar.set(boss.fro, {});
  assert.strictEqual(lista.length, 10, 'alltid tio inne'); for (const b of lista) assert.strictEqual(b.stil, bottstil(b.B.smak, b.bat));
  const nya = lista.filter(b => !innan.has(b)); assert(nya.length < 2, 'en i taget'); if (nya.length) { byten.push(nu); innan = new Set(lista); }
  lista.forEach((b, j_) => {
    const k = B.lista.indexOf(b), s = stat[k], v = b.sim; s.n = (s.n || 0) + 1;
    // mitten av båten, och för och akter (de får som mest vara en kartpixel, 20 enheter, in över strandkanten i en sväng)
    s.mitt = Math.min(s.mitt, strand(v.x, v.y));
    for (const d of [-120, 120]) s.minst = Math.min(s.minst, strand(v.x + Math.cos(v.h) * d, v.y + Math.sin(v.h) * d));
    if (forr) { const hopp = Math.hypot(v.x - forr[k][0], v.y - forr[k][1]); s.max = Math.max(s.max, hopp * 4); assert(Math.hypot(b.nx - b.x - Math.cos(b.h) * b.v * (nu - b.t) / 1000, b.ny - b.y - Math.sin(b.h) * b.v * (nu - b.t) / 1000) < 50, 'de andra gissar rätt'); }
    if (v.plats && v.plats.boss && v.lage !== 'aker') {
      const ok = oppnaVid(b.tim), denna = boss || auto(nu - 18e5), q = [ok, ok >> 1].map(o => platsFor(denna, o)).find(q => q.id === v.plats.id), dar = bossar.get(denna.fro); vidBoss++;      // ok >> 1: den kan ha fått ett nytt område på vägen dit
      assert(q && Math.hypot(v.x - q.x, v.y - q.y) < 420, 'stannar vid bossen');
      if (fas[k] === 'aker') { assert(!dar[b.id], 'en gång per boss'); assert(boss && boss.slut > nu + 6e4, 'hinner fånga den'); dar[b.id] = (nu - boss.start) / 6e4; }
      assert(lista.filter(a => a.sim.plats && a.sim.plats.id === q.id).length < 4, 'inte i klunga');
    } else if (v.plats && v.lage !== 'aker') {            // vid en guld- eller diamantplats
      const g = v.plats, id = b.id + g.id, q = guld.finns.find(q => q.id === g.id); vidGuld++;
      if (!resor.has(id)) { assert(q && q.till > nu, 'hinner fram innan den försvinner'); assert(Math.hypot(v.x - q.x, v.y - q.y) < 300, 'stannar i skenet'); resor.set(id, { kast: 0, antal: g.antal }); }
      if (v.lage === 'vantar' && fas[k] !== 'vantar') resor.get(id).kast++;
      assert(lista.filter(a => a.sim.plats && a.sim.plats.id === g.id).length < 3, 'inte i klunga');
    }
    if (v.v > 8) s.aker++; else if (v.f) s.fiskar++;
    s.omr[omrade(v.x, v.y)]++; s.nod.add(v.nod); if (b.andrad) { besked++; b.andrad = false; }
    if (i % 4 === 0) for (let j = 0; j < j_; j++) { par++; if (Math.hypot(v.x - lista[j].sim.x, v.y - lista[j].sim.y) < 600) nara++; }
  });
  forr = B.lista.map(b => [b.sim.x, b.sim.y]);
}
stat.forEach((s, k) => {
  const b = B.lista[k], ok = oppnaVid(b.tim), pr = x => Math.round(x / s.n * 100) + ' %';
  console.log(b.namn.padEnd(16), 'inne', Math.round(s.n / n * 100) + ' %', 'åker', pr(s.aker), 'fiskar', pr(s.fiskar), 'minst till land', Math.round(s.mitt), 'högsta fart', Math.round(s.max), 'platser', s.nod.size, s.omr.map((x, i) => x && OMR[i] + ' ' + pr(x)).filter(Boolean).join(', '));
  assert(s.mitt > 75 && s.minst > -20, 'aldrig på land'); assert(s.max < 800, 'inga hopp'); assert(s.nod.size > 6, 'åker till många ställen');
  assert(s.omr.every((x, i) => !x || ok >> i & 1), 'aldrig i ett låst område'); assert(s.fiskar / s.n > .25 && s.aker / s.n > .05); assert(s.n / n > .4 && s.n / n < .9, 'alla är inne ibland');
});
// de tar sig till alla sjöar som de har öppnat
const totalt = OMR.map((_, i) => stat.reduce((a, s) => a + s.omr[i], 0) / stat.reduce((a, s) => a + s.n, 0));
console.log('Alla tillsammans:', OMR.map((o, i) => o + ' ' + (totalt[i] * 100).toFixed(1) + ' %').join(', '));
if (START) { const oppna = START < KLART ? 7 : 8; assert(totalt.slice(0, oppna).every(x => x > .02), 'alla sjöar'); if (TIM >= 30) stat.forEach(s => assert(s.omr.filter(x => x).length >= oppna - 2, 'var och en åker runt')); }
B.lista.forEach((b, k) => assert(spelat(b.B, timFore[k], b.tim) < 3.2 + TIM / 8, 'går långsamt framåt även om någon alltid är inne'));
console.log('Besked per bott och minut:', (besked / 10 / TIM / 60).toFixed(1), ' två bottar nära varandra:', (nara / par * 100).toFixed(1), '% av tiden');
assert(nara / par < .035, 'de följer inte efter varandra');
console.log('Guld och diamant:', (resor.size / TIM / 10).toFixed(1), 'resor per bott och timme,', (vidGuld / n * 10).toFixed(0) + ' % av tiden där');
assert(resor.size / TIM / 10 > 5, 'åker till platser i närheten'); for (const r of resor.values()) assert(r.kast <= r.antal + 1, 'fiskar inte mer än platsen räcker till');
// några få bossar ligger där bottarna inte hittar fram (verktyg/bossar.mjs)
const besok = [...bossar].slice(1, -1).filter(([fro]) => B.lista.every(b => platsFor(auto(Date.parse(fro.slice(-24))), oppnaVid(b.tim)).noder.length)).map(([, d]) => Object.values(d).sort((a, b) => a - b));
console.log('Bossar:', besok.length, ' bottar per boss:', besok.map(d => d.length).join(' '), ' kom efter så här många minuter:', besok[0].map(Math.round).join(' '), ' ', (vidBoss / n * 10).toFixed(1) + ' % av tiden där');
assert(besok.every(d => d.length > 3), 'åker till bossarna');
const mellanrum = byten.slice(1).map((t, i) => (t - byten[i]) / 6e4).sort((a, b) => a - b);
console.log('Byten per timme:', (byten.length / TIM).toFixed(1), ' minst', (mellanrum[0] * 60).toFixed(0), 's och som mest', mellanrum[mellanrum.length - 1].toFixed(1), 'min mellan dem');

}

// sparas och fortsätter på samma ställe efter ett kort avbrott, men har flyttat sig och spelat ungefär 3 timmar per dygn efter ett långt
const spar = () => JSON.parse(JSON.stringify(B.spara()));
let f = spar(), C = new Bottar(f, nu + 20e3); C.stega(nu + 20e3);
assert.deepStrictEqual(new Bottar(spar(), nu + 20e3).lista.map(b => b.inne), B.lista.map(b => b.inne), 'samma är inne'); assert.strictEqual(new Bottar(spar(), nu + 2 * DYGN).stega(nu + 2 * DYGN).length, 10);
C.lista.forEach((b, k) => assert(Math.hypot(b.sim.x - B.lista[k].sim.x, b.sim.y - B.lista[k].sim.y) < 20 * 800 && Math.abs(b.tim - B.lista[k].tim) < .01));
const pass = []; for (let i = 0; i < 400; i++) { C = new Bottar(f, nu + 10 * DYGN); pass.push(...C.lista.map((b, k) => spelat(b.B, B.lista[k].tim, b.tim) / 10)); }
const snitt = pass.reduce((a, b) => a + b) / pass.length; console.log('Spelad tid när ingen är inne:', snitt.toFixed(2), 'timmar per dygn'); assert(Math.abs(snitt - 3) < .15);
const kort = []; for (let i = 0; i < 4000; i++) kort.push(spelat(B.lista[0].B, B.lista[0].tim, new Bottar(f, nu + 36e5).lista[0].tim) * 60); console.log('Efter en timme utan spelare:', [...new Set(kort.map(Math.round))].sort((a, b) => a - b).join(' eller '), 'minuter');
// De kommer framåt i lagom takt, tappar aldrig något, och till slut har alla klarat hela spelet
const start = new Bottar(null, 0), klara = C => C.lista.filter(b => oppnaVid(b.tim) === 255 && b.bat === 'lyx' && b.tim >= KLART).length; let forra = start.lista.map(b => b.tim);
for (const dygn of [1, 3, 7, 14, 21, 30, 60, 365]) {
  C = new Bottar({ ...start.spara(), t: 0 }, dygn * DYGN);
  console.log('Efter', dygn, 'dygn:', klara(C), 'har klarat spelet.', C.lista.map(b => `level ${b.level} ${b.bat}`).join(', '));
  C.lista.forEach((b, k) => assert(dygn > 1 || b.tim - forra[k] < 4.5, 'inga hopp framåt')); assert(dygn > 7 || klara(C) === 0); assert(dygn < 30 || klara(C) === 15, 'alla klarar hela spelet');
}
C = new Bottar({ ...start.spara(), t: 0 }, 365 * DYGN, { bottar: { bott2: { hogst: 40 }, bott3: { tak: 2 } } }); assert.strictEqual(C.lista[1].level, 40, 'slutar vid den level som är vald'); assert(C.lista[2].level > 90, 'de gamla taken gäller inte');
C = new Bottar({ ...start.spara(), t: 0 }, 365 * DYGN, { bottar: { bott5: { hogst: 3 } } }); assert.strictEqual(C.lista[4].tim, start.lista[4].tim, 'tappar aldrig något');
assert.strictEqual(new Bottar({ ...f, omgang: 1 }, nu).lista[4].tim, bottlista()[4].start, 'ny omgång: börjar om');
for (let h = 0, l = 0; h < 200; h += .05) { assert(levelVid(h) >= l); l = levelVid(h); }
console.log('Sparad storlek', JSON.stringify(f).length, 'tecken. Bottarna fungerar.');
