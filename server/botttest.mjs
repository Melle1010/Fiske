// Testar bottarna utan server: node botttest.mjs [timmar] [start] [--varld nordamerika]
// start: bara, 12 eller 30 = bottarna som de är från början, eller när alla har spelat så många timmar. Utan start körs alla tre (i en annan värld
// en bit på väg och när allt är klart, för där tar det olika lång tid).
// Kör dem många timmar och kollar att de aldrig åker på land, in i låsta områden eller efter varandra, att de åker till guld- och
// diamantplatser i närheten och till bossarna, att tio är inne hela tiden, att tiden räknas rätt och att alla klarar hela spelet till slut.
import assert from 'node:assert';
import * as Bottarna from './src/bottar.js';
import * as Platserna from './src/platser.js';
import * as Bossarna from './src/bossar.js';
import { VARLDAR } from './src/varldar.js';
import { BOTTAR } from './src/botterna.js';
import { rentNamn } from './src/namn.js';
import { allaStilar, bottstil, smaker } from './src/bottstil.js';
import { STIL } from './src/register.js';
import { readFileSync } from 'node:fs';
import { strandfalt, omradesfalt, kravKarta, OMR, VARLD, HEMMA } from './verktyg/karta.mjs';
kravKarta(); const ORD = process.argv.slice(2).filter((a, i, l) => a !== '--varld' && l[i - 1] !== '--varld'), V = VARLDAR[VARLD], { KLART } = V, ALLT = 2 ** OMR.length - 1, FINAST = V.BATAR.at(-1)[0];
// serverns funktioner, i den här världen
class Bottar extends Bottarna.Bottar { constructor(sparat, nu, val, forst, sist) { super(sparat, nu, val, forst, sist, V); } }
const bottlista = val => Bottarna.bottlista(val, V), levelVid = (h, fore) => Bottarna.levelVid(h, V, fore), oppnaVid = h => Bottarna.oppnaVid(h, V), platserNu = t => Platserna.platserNu(t, [], [], V), auto = t => Bossarna.auto(t, V), platsFor = (b, ok) => Bossarna.platsFor(b, ok, V), hurManga = ok => ok.toString(2).split('1').length - 1;
const { strand } = strandfalt(), omrade = omradesfalt(), TIM = +ORD[0] || 60;
const DYGN = 864e5; let nu = 1.8e12, B;
// timmar som en bott måste ha spelat för att komma från a till b
const spelat = (B, a, b) => (b - a) / B.takt;
// bottarnas utseenden är giltiga, olika varandra, och bilderna av dem är ritade (prototyp/verktyg/rita_bottbatar.js)
if (HEMMA) { const alla = allaStilar(), ritade = JSON.parse(readFileSync(new URL('../prototyp/img/batstil/fardiga/lista.json', import.meta.url))); assert(alla.every(([, kod]) => kod && STIL.test(kod))); assert.strictEqual(Object.keys(ritade).length, alla.length, 'kör rita_bottbatar.js');
  assert.strictEqual(new Set(alla.map(([bat, kod]) => bat + kod)).size, alla.length, 'två bottar har likadana båtar'); assert(alla.every(([, kod]) => kod.split('/').filter((d, i) => i < 5 && /[a-z]/.test(d) && !['original', 'inget', 'ingen'].includes(d)).length > 1), 'en båt ser nästan ut som vanligt');
  assert.strictEqual(bottstil('bott11', 'plast').split('/')[0], 'gron', 'solgul är inte upplåst än');
  // de tillagda i dashboarden får var sin, och den ändras inte när det kommer fler
  const egna = Array.from({ length: 10 }, (_, i) => ({ id: 'bottx' + (i * 7919 + 1e6).toString(36) })), s = smaker(egna); assert.strictEqual(new Set(Object.values(s)).size, 10); for (let n = 1; n < 10; n++) for (const [id, x] of Object.entries(smaker(egna.slice(0, n)))) assert.strictEqual(x, s[id]); }
else { const alla = allaStilar(V), ritade = JSON.parse(readFileSync(new URL(`../prototyp/img/varldar/${V.id}/batstil/fardiga/lista.json`, import.meta.url))); assert.strictEqual(Object.keys(ritade).length, alla.length, `kör rita_bottbatar.js ${V.id}`); assert.strictEqual(new Set(alla.map(([bat, kod]) => bat + kod)).size, alla.length, 'två bottar har likadana båtar'); }
// bottarna i en annan värld: egna namn och nummer, och giltiga utseenden som skiljer sig åt
{ const alla = Object.values(BOTTAR).flat(); assert.strictEqual(new Set(alla.map(b => b.id)).size, alla.length); assert.strictEqual(new Set(alla.map(b => b.namn.toLowerCase())).size, alla.length, 'två bottar heter likadant'); const s = new Bottar(null, nu).lista.map(b => bottstil(b.B.smak, FINAST)); assert(s.every(k => HEMMA && !k || STIL.test(k))); assert.strictEqual(new Set(s).size, 15); }
for (const s of ORD[1] ? [ORD[1]] : HEMMA ? ['bara', '12', '30'] : ['bara', (KLART * .4).toFixed(), Math.ceil(KLART + 1)]) prova(+s || 0);
sagofiskar();

// En sagofisk är boss i bara tio minuter: några skyndar sig dit, och alla som åker hinner fånga den och åker vidare
function sagofiskar() {
  let t = nu; const C = new Bottar(null, t, { bottar: Object.fromEntries(bottlista().map((b, i) => [b.id, { start: KLART * .4 + i / 10 }])) }), antal = [], nar = [];
  for (let k = 0; k < 14; k++) {
    const boss = { boss: V.SAGOR[0].id, niva: 0, omrade: OMR[k % OMR.length], start: t, slut: t + 6e5, fro: 'esaga' + k }, dar = new Map();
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
assert(START || new Set(B.lista.map(b => b.level)).size > (HEMMA ? 11 : 9), 'olika level');
for (const b of B.lista) { assert.strictEqual(rentNamn(b.namn), b.namn); console.log(b.namn.padEnd(16), 'level', b.level, b.bat, 'öppna områden', hurManga(oppnaVid(b.tim))); }

// de åker och fiskar
const timFore = B.lista.map(b => b.tim); const stat = B.lista.map(b => ({ minst: 1e9, mitt: 1e9, aker: 0, fiskar: 0, max: 0, omr: new Array(OMR.length).fill(0), nod: new Set() })); const byten = []; let innan = new Set(B.lista.filter(b => b.inne)), besked = 0, nara = 0, par = 0, n = 0;
let guld = platserNu(nu); const resor = new Map(); let vidGuld = 0;      // resor: bott och plats -> antal kast där
const bossar = new Map(), sedda = new Map(); let vidBoss = 0;             // boss -> { bott: när den kom fram }, och raden från auto()
for (let i = 0, forr = null; i < TIM * 14400; i++) {
  nu += 250; if (nu >= guld.nasta) guld = platserNu(nu);
  const fas = B.lista.map(b => b.sim.lage), framme = auto(nu), lista = B.stega(nu, guld.finns, framme); n++;
  for (const boss of framme) if (!bossar.has(boss.fro)) { bossar.set(boss.fro, {}); sedda.set(boss.fro, boss); }
  assert.strictEqual(lista.length, 10, 'alltid tio inne'); for (const b of lista) assert.strictEqual(b.stil, bottstil(b.B.smak, b.bat));
  const nya = lista.filter(b => !innan.has(b)); assert(nya.length < 2, 'en i taget'); if (nya.length) { byten.push(nu); innan = new Set(lista); }
  lista.forEach((b, j_) => {
    const k = B.lista.indexOf(b), s = stat[k], v = b.sim; s.n = (s.n || 0) + 1;
    // mitten av båten, och för och akter (de får som mest vara en kartpixel, 20 enheter, in över strandkanten i en sväng)
    s.mitt = Math.min(s.mitt, strand(v.x, v.y));
    for (const d of [-120, 120]) s.minst = Math.min(s.minst, strand(v.x + Math.cos(v.h) * d, v.y + Math.sin(v.h) * d));
    if (forr) { const hopp = Math.hypot(v.x - forr[k][0], v.y - forr[k][1]); s.max = Math.max(s.max, hopp * 4); assert(Math.hypot(b.nx - b.x - Math.cos(b.h) * b.v * (nu - b.t) / 1000, b.ny - b.y - Math.sin(b.h) * b.v * (nu - b.t) / 1000) < 50, 'de andra gissar rätt'); }
    if (v.plats && v.plats.boss && v.lage !== 'aker') {
      const ok = oppnaVid(b.tim), nyss = [...sedda.values()].filter(d => d.slut > nu - 36e5), denna = nyss.find(d => [ok, ok >> 1].some(o => platsFor(d, o).id === v.plats.id)), q = [ok, ok >> 1].map(o => platsFor(denna, o)).find(q => q.id === v.plats.id), dar = bossar.get(denna.fro); vidBoss++;      // ok >> 1: den kan ha fått ett nytt område på vägen dit
      assert(q && Math.hypot(v.x - q.x, v.y - q.y) < 420, 'stannar vid bossen');
      if (fas[k] === 'aker') { assert(!dar[b.id], 'en gång per boss'); assert(denna.slut > nu + 6e4, 'hinner fånga den'); dar[b.id] = (nu - denna.start) / 6e4; }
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
if (START) { const oppna = HEMMA ? START < KLART ? 7 : 8 : hurManga(oppnaVid(START)); assert(totalt.slice(0, oppna).every(x => x > (HEMMA ? .02 : .005)), 'alla sjöar'); if (TIM >= 30) stat.forEach(s => assert(s.omr.filter(x => x).length >= oppna - 2, 'var och en åker runt')); }
B.lista.forEach((b, k) => assert(spelat(b.B, timFore[k], b.tim) < 3.2 + TIM / 8, 'går långsamt framåt även om någon alltid är inne'));
console.log('Besked per bott och minut:', (besked / 10 / TIM / 60).toFixed(1), ' två bottar nära varandra:', (nara / par * 100).toFixed(1), '% av tiden');
assert(nara / par < (HEMMA ? .035 : START ? .05 : .15), 'de följer inte efter varandra');
console.log('Guld och diamant:', (resor.size / TIM / 10).toFixed(1), 'resor per bott och timme,', (vidGuld / n * 10).toFixed(0) + ' % av tiden där');
assert(resor.size / TIM / 10 > (HEMMA ? 3.3 : 2), 'åker till platser i närheten'); for (const r of resor.values()) assert(r.kast <= r.antal + 1, 'fiskar inte mer än platsen räcker till');
// några få bossar ligger där bottarna inte hittar fram (verktyg/bossar.mjs)
const besok = [...bossar].slice(1, -1).filter(([fro]) => B.lista.every(b => platsFor(sedda.get(fro), oppnaVid(b.tim)).noder.length)).map(([, d]) => Object.values(d).sort((a, b) => a - b));
console.log('Bossar:', besok.length, ' bottar per boss:', besok.map(d => d.length).join(' '), ' kom efter så här många minuter:', besok[0].map(Math.round).join(' '), ' ', (vidBoss / n * 10).toFixed(1) + ' % av tiden där');
assert(besok.filter(d => d.length > 3).length > besok.length * .8, 'åker till bossarna');      // en boss långt bort hinner bara några till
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
const start = new Bottar(null, 0), klara = C => C.lista.filter(b => oppnaVid(b.tim) === ALLT && b.bat === FINAST && b.tim >= KLART).length; let forra = start.lista.map(b => b.tim);
for (const dygn of [1, 3, 7, 14, 21, 30, 60, 365]) {
  C = new Bottar({ ...start.spara(), t: 0 }, dygn * DYGN);
  console.log('Efter', dygn, 'dygn:', klara(C), 'har klarat spelet.', C.lista.map(b => `level ${b.level} ${b.bat}`).join(', '));
  C.lista.forEach((b, k) => assert(dygn > 1 || b.tim - forra[k] < 4.5, 'inga hopp framåt')); assert(dygn > 7 || klara(C) === 0); assert(dygn < (HEMMA ? 30 : 365) || klara(C) === 15, 'alla klarar hela världen');
}
const ID = start.lista.map(b => b.id), HOGST = HEMMA ? 40 : start.lista[1].level + 6; C = new Bottar({ ...start.spara(), t: 0 }, 365 * DYGN, { bottar: { [ID[1]]: { hogst: HOGST }, [ID[2]]: { tak: 2 } } }); assert.strictEqual(C.lista[1].level, HOGST, 'slutar vid den level som är vald'); assert(C.lista[2].level > HOGST + 5 && oppnaVid(C.lista[2].tim) === ALLT, 'de gamla taken gäller inte');
C = new Bottar({ ...start.spara(), t: 0 }, 365 * DYGN, { bottar: { [ID[4]]: { hogst: 3 } } }); assert.strictEqual(C.lista[4].tim, start.lista[4].tim, 'tappar aldrig något');
assert.strictEqual(new Bottar({ ...f, omgang: f.omgang - 1 }, nu).lista[4].tim, bottlista()[4].start, 'ny omgång: börjar om');
for (let h = 0, l = 0; h < 200; h += .05) { assert(levelVid(h) >= l); l = levelVid(h); }
// i en annan värld har de redan klarat världarna innan: leveln börjar där
if (!HEMMA) { const forr = Object.values(VARLDAR)[V.nr - 1], mitt = l => l.reduce((a, b) => a + b) / l.length, sist = mitt(Bottarna.bottlista({}, forr).map(B => Bottarna.levelVid(forr.KLART, forr, B.fore))), har = mitt(start.lista.map(b => b.level)); console.log(`De är level ${Math.min(...start.lista.map(b => b.level))}–${Math.max(...start.lista.map(b => b.level))} när de kommer hit`); assert(har > sist * .8 && har < sist * 1.6, `level ${har} här och ${sist} när världen innan är klar`); assert(start.lista.every(b => b.bat === V.BATAR[0][0] && hurManga(oppnaVid(b.tim)) === 1), 'de börjar i första området med startbåten'); }
console.log('Sparad storlek', JSON.stringify(f).length, 'tecken. Bottarna fungerar.');
