// Testar bottarna utan server: node botttest.mjs [timmar]
// Kör dem många timmar och kollar att de aldrig åker på land, in i låsta områden eller efter varandra, och att tiden räknas rätt.
import assert from 'node:assert';
import { Bottar, levelVid, oppnaVid } from './src/bottar.js';
import { strandfalt, omradesfalt, OMR } from './verktyg/karta.mjs';
const { strand } = strandfalt(), omrade = omradesfalt(), TIM = +process.argv[2] || 60;
const DYGN = 864e5; let nu = 1.8e12;

// start: alla kommit olika långt, ingen har allt
let B = new Bottar(null, nu);
assert.strictEqual(B.lista.length, 5);
assert.strictEqual(new Set(B.lista.map(b => b.level)).size, 5, 'olika level');
for (const b of B.lista) { assert(oppnaVid(b.tim) < 255 && b.bat !== 'lyx', 'ingen har allt från början'); console.log(b.namn.padEnd(16), 'level', b.level, b.bat, 'öppna områden', oppnaVid(b.tim).toString(2).split('1').length - 1); }

// de åker och fiskar
const timFore = B.lista.map(b => b.tim); const stat = B.lista.map(b => ({ minst: 1e9, mitt: 1e9, aker: 0, fiskar: 0, max: 0, omr: new Array(8).fill(0), nod: new Set() })); let besked = 0, nara = 0, par = 0, n = 0;
for (let i = 0, forr = null; i < TIM * 14400; i++) {
  nu += 250; const lista = B.stega(nu); n++;
  lista.forEach((b, k) => {
    const s = stat[k], v = b.sim;
    // mitten av båten, och för och akter (de får som mest vara en kartpixel, 20 enheter, in över strandkanten i en sväng)
    s.mitt = Math.min(s.mitt, strand(v.x, v.y));
    for (const d of [-120, 120]) s.minst = Math.min(s.minst, strand(v.x + Math.cos(v.h) * d, v.y + Math.sin(v.h) * d));
    if (forr) { const hopp = Math.hypot(v.x - forr[k][0], v.y - forr[k][1]); s.max = Math.max(s.max, hopp * 4); assert(Math.hypot(b.nx - b.x - Math.cos(b.h) * b.v * (nu - b.t) / 1000, b.ny - b.y - Math.sin(b.h) * b.v * (nu - b.t) / 1000) < 50, 'de andra gissar rätt'); }
    if (v.v > 8) s.aker++; else if (v.f) s.fiskar++;
    s.omr[omrade(v.x, v.y)]++; s.nod.add(v.nod); if (b.andrad) { besked++; b.andrad = false; }
    if (i % 4 === 0) for (let j = 0; j < k; j++) { par++; if (Math.hypot(v.x - lista[j].sim.x, v.y - lista[j].sim.y) < 600) nara++; }
  });
  forr = lista.map(b => [b.sim.x, b.sim.y]);
}
stat.forEach((s, k) => {
  const b = B.lista[k], ok = oppnaVid(b.tim), pr = x => Math.round(x / n * 100) + ' %';
  console.log(b.namn.padEnd(16), 'åker', pr(s.aker), 'fiskar', pr(s.fiskar), 'minst till land', Math.round(s.mitt), 'högsta fart', Math.round(s.max), 'platser', s.nod.size, s.omr.map((x, i) => x && OMR[i] + ' ' + pr(x)).filter(Boolean).join(', '));
  assert(s.mitt > 60 && s.minst > -20, 'aldrig på land'); assert(s.max < 800, 'inga hopp'); assert(s.nod.size > 6, 'åker till många ställen');
  assert(s.omr.every((x, i) => !x || ok >> i & 1), 'aldrig i ett låst område'); assert(s.fiskar / n > .25 && s.aker / n > .05);
});
B.lista.forEach((b, k) => assert(b.tim - timFore[k] < (3.2 + TIM / 8) * b.B.takt, 'går långsamt framåt även om någon alltid är inne'));
console.log('Besked per bott och minut:', (besked / 5 / TIM / 60).toFixed(1), ' två bottar nära varandra:', (nara / par * 100).toFixed(1), '% av tiden');
assert(nara / par < .05, 'de följer inte efter varandra');

// sparas och fortsätter på samma ställe efter ett kort avbrott, men har flyttat sig och spelat ungefär 3 timmar per dygn efter ett långt
const spar = () => JSON.parse(JSON.stringify(B.spara()));
let f = spar(), C = new Bottar(f, nu + 20e3); C.stega(nu + 20e3);
C.lista.forEach((b, k) => assert(Math.hypot(b.sim.x - B.lista[k].sim.x, b.sim.y - B.lista[k].sim.y) < 20 * 800 && Math.abs(b.tim - B.lista[k].tim) < .01));
const pass = []; for (let i = 0; i < 400; i++) { C = new Bottar(f, nu + 10 * DYGN); pass.push(...C.lista.map((b, k) => (b.tim - B.lista[k].tim) / b.B.takt / 10)); }
const snitt = pass.reduce((a, b) => a + b) / pass.length; console.log('Spelad tid när ingen är inne:', snitt.toFixed(2), 'timmar per dygn'); assert(Math.abs(snitt - 3) < .15);
const kort = []; for (let i = 0; i < 4000; i++) kort.push((new Bottar(f, nu + 36e5).lista[0].tim - B.lista[0].tim) / .5 * 60); console.log('Efter en timme utan spelare:', [...new Set(kort.map(Math.round))].sort((a, b) => a - b).join(' eller '), 'minuter');
for (let h = 0, l = 0; h < 200; h += .05) { assert(levelVid(h) >= l); l = levelVid(h); }
console.log('Sparad storlek', JSON.stringify(f).length, 'tecken. Bottarna fungerar.');
