// Testar guld- och diamantplatserna utan server: node platstest.mjs [timmar]
// Kollar att de hamnar rätt på kartan och att alla får samma, och låter en påhittad spelare fiska med spelets riktiga kod
// (prototyp/platser.js), först med egna platser och sedan med de delade. Guld och diamant ska vara lika sällsynta båda gångerna.
import assert from 'node:assert';
import fs from 'node:fs';
import vm from 'node:vm';
import { platserNu, GULD, DIAMANT } from './src/platser.js';
import { ZONER } from './src/platsdata.js';
import { strandfalt, omradesfalt, nabart, oppnaFor, OMR } from './verktyg/karta.mjs';
const { fritt, bredd } = strandfalt(), omrade = omradesfalt(), TIM = +process.argv[2] || 60;

// ---------- var och när ----------
const start = 1.8e12, sedda = new Map(); let guld = 0, dia = 0, n = 0, paus = 0;
for (let t = start, forra = start; t < start + 48 * 36e5; n++) {
  const { finns, nasta } = platserNu(t); assert(nasta > t); paus = Math.max(paus, nasta - t);
  for (const p of finns) { guld += p.typ === 'guld'; dia += p.typ === 'diamant'; sedda.set(p.id, p); assert(p.fran <= t && p.till > t); }
  assert(finns.every(p => p.fran <= forra || p.fran <= t), 'ingen missas mellan två tider'); forra = t; t = nasta;
}
assert.deepStrictEqual(platserNu(start), platserNu(start), 'samma för alla');
for (const p of sedda.values()) {
  assert(fritt(p.x, p.y) >= 400, 'öppet vatten'); assert(p.antal >= 2 && p.antal <= 7); const l = (p.till - p.fran) / 1000, T = p.typ === 'guld' ? GULD : DIAMANT; assert(l >= T.liv[0] - 1 && l <= T.liv[1] + 1);
  for (let k = 0; k < 8; k++) assert.strictEqual(omrade(p.x + Math.cos(k * .785) * 380, p.y + Math.sin(k * .785) * 380), omrade(p.x, p.y), 'inte vid en spärr');
}
console.log(`${ZONER.length} zoner, i snitt ${(guld / n).toFixed(1)} guldplatser och ${(dia / n).toFixed(1)} diamantplatser på hela kartan. Längsta tiden utan en ny: ${Math.round(paus / 1000)} s.`);

// ---------- en spelare ----------
let klocka = start; const kod = fs.readFileSync(new URL('../prototyp/platser.js', import.meta.url), 'utf8');
function nyttSpel(lagring = {}) {
  const c = { window: {}, Math, JSON, Object, Set, Date: { now: () => klocka }, localStorage: { getItem: k => lagring[k] ?? null, setItem: (k, v) => { lagring[k] = v; } } };
  vm.createContext(c); vm.runInContext(kod, c); return c.window.Platser;
}
const somLista = f => f.map(p => [p.id, p.typ, p.x, p.y, p.antal, Math.round((p.till - klocka) / 1000)]);
const mellan = (a, b) => a + Math.random() * (b - a), NAR = OMR.map((_, o) => nabart(o, fritt, omrade)), GB = bredd / 50;
// fiskar där den är, åker till en ny plats då och då, och åker till guld och diamant när den ser dem på skärmen
function spela(delade, o, fart) {
  const P = nyttSpel(), oppna = oppnaFor(o), sett = new Set();
  const B = { redo: true, bat: { x: 0, y: 0 }, fritt: (x, y) => oppna.has(omrade(x, y)) ? fritt(x, y) : -100 }, b = B.bat;
  const vatten = nara => { for (let i = 0; ; i++) { if (i > 300) nara = false; const x = nara ? b.x + mellan(-3000, 3000) : mellan(800, 31200), y = nara ? b.y + mellan(-3000, 3000) : mellan(800, 21200); if (omrade(x, y) === o && fritt(x, y) > 200 && NAR[o][Math.floor(y / 50) * GB + Math.floor(x / 50)]) return { x, y }; } };
  Object.assign(b, vatten()); klocka = start + mellan(0, 1e10);
  let s = 0, koll = 0, kast = 0, flytt = 6; const fangst = { vanlig: 0, guld: 0, diamant: 0 };
  const steg = dt => {
    if (delade && klocka >= koll) { const { finns, nasta } = platserNu(klocka); P.delade(somLista(finns), 1); koll = nasta; }
    P.uppdatera(dt, B); klocka += dt * 1000; s += dt;
  };
  const aka = m => { const t = Math.hypot(m.x - b.x, m.y - b.y) * 1.25 / fart, x = b.x, y = b.y; for (let i = 1; i <= t; i++) { b.x = x + (m.x - x) * i / t; b.y = y + (m.y - y) * i / t; steg(1); } b.x = m.x; b.y = m.y; steg(1); };
  while (s < TIM * 3600) {
    const syns = P.ringar.filter(q => !q.borta && Math.abs(q.x - b.x) < 1655 && Math.abs(q.y - b.y) < 3268 && B.fritt(q.x, q.y) > 150);
    for (const q of syns) if (q.typ === 'guld') sett.add(q.id);
    const q = syns.sort((a, c) => (a.typ === 'guld') - (c.typ === 'guld') || Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y))[0];
    if (q && Math.hypot(q.x - b.x, q.y - b.y) > 280) { aka(q); continue; }
    if (!q && --flytt < 0) { flytt = mellan(4, 12); aka(vatten(true)); }
    const plats = P.vid(b.x, b.y); for (let t = (4.75 / 1.3 / plats.napp + 8.8) * 1.15; t > 0; t -= 1.5) steg(1.5);
    fangst[plats.niva]++; P.fangat(plats); kast++;
  }
  return [fangst.guld / kast, fangst.diamant / kast, s / 60 / sett.size];
}
// guld och diamant (andel av kasten) och minuter mellan nya guldplatser på skärmen, i snitt för en långsam och en snabb båt
const pr = x => (x * 100).toFixed(1).padStart(5) + ' %', snitt = l => l.reduce((a, b) => a + b) / l.length;
const matt = OMR.map((_, o) => [false, true].map(d => { const [a, b] = [190, 500].map(f => spela(d, o, f)); return a.map((v, i) => (v + b[i]) / 2); }));
const alla = [0, 1].map(d => [0, 1, 2].map(i => snitt(matt.map(m => m[d][i]))));
console.log('Andel av kasten på    guld: egna  delade  diamant: egna  delade   minuter mellan nya guldplatser: egna  delade');
[...matt, alla].forEach((m, o) => console.log((OMR[o] || 'Alla områden').padEnd(26), pr(m[0][0]), pr(m[1][0]), '        ', pr(m[0][1]), pr(m[1][1]), '                          ', m[0][2].toFixed(1).padStart(5), m[1][2].toFixed(1).padStart(6)));
if (process.env.MATT) process.exit();                    // bara siffrorna
assert(Math.abs(alla[1][0] / alla[0][0] - 1) < .2, 'guld är lika sällsynt som med egna platser'); assert(Math.abs(alla[1][1] / alla[0][1] - 1) < .25, 'diamant är lika sällsynt');
// ungefär lika ofta i alla sjöar, och 10 % mer sällan än förut (Melvin 2026-12-22: 9,5 % guld och 2,5 % diamant blev 8,6 och 2,3)
matt.forEach((m, o) => { for (const [i, t] of [[0, .2], [1, .35], [2, .2]]) assert(Math.abs(m[1][i] / alla[1][i] - 1) < t, `${OMR[o]} har lika många som de andra`); });
assert(Math.abs(alla[1][0] / .086 - 1) < .12, 'andelen guld'); assert(Math.abs(alla[1][1] / .023 - 1) < .2, 'andelen diamant');
// ---------- två spelare på samma plats, och omstart ----------
klocka = start; const B = { redo: true, bat: { x: 0, y: 0 }, fritt }, lista = [['g1-1', 'guld', 7000, 15000, 3, 300], ['g2-1', 'guld', 9000, 15000, 4, 300]], minne = {};
const a = nyttSpel(minne), b = nyttSpel(); for (const P of [a, b]) { P.delade(lista, 1); P.uppdatera(.05, B); }
for (let i = 0; i < 3; i++) { assert.strictEqual(a.vid(7000, 15000).niva, 'guld'); a.fangat(a.vid(7000, 15000)); }
assert.strictEqual(a.vid(7000, 15000).niva, 'vanlig', 'uppfiskad för a'); assert.strictEqual(b.vid(7000, 15000).niva, 'guld', 'men kvar för b');
const a2 = nyttSpel(minne); a2.delade(lista, 1);
assert.strictEqual(a2.vid(7000, 15000).niva, 'vanlig', 'fortfarande uppfiskad efter omstart'); a2.fangat(a2.vid(9000, 15000));
assert.strictEqual(a2.vid(9000, 15000).niva, 'vanlig', 'nästa guldplats direkt efter räcker till en fångst');
// Melvins egna platser (id på m) räcker alltid till så många fångster som han har valt, och de vanliga platserna påverkas inte
{
  const c = nyttSpel(minne), d = nyttSpel(), M = [['mabcdef1', 'guld', 12000, 13000, 3, 900]], ta = (P, x, y, n) => { for (let i = 0; i < n; i++) { assert.strictEqual(P.vid(x, y).niva, 'guld'); P.fangat(P.vid(x, y)); } assert.strictEqual(P.vid(x, y).niva, 'vanlig'); };
  c.delade(M, 1); ta(c, 12000, 13000, 3); d.delade([...M, ...lista], 1); ta(d, 12000, 13000, 3); ta(d, 7000, 15000, 3);
  d.delade([lista[1], ['mabcdef2', 'guld', 20000, 13000, 3, 900]], 1); d.uppdatera(.05, B); d.uppdatera(2, B); assert.deepStrictEqual([...d.ringar].map(q => q.id), ['g2-1', 'mabcdef2'], 'borttagna platser försvinner');
}
// skenet följer hur många som är kvar för spelaren, krymper inte ifrån båten, och visar bara en när man nyss har fiskat upp en likadan
{
  const L = {}, P = nyttSpel(L), S = { redo: true, bat: { x: 7340, y: 15000 }, fritt }, en = id => P.ringar.find(q => q.id === id), vanta = () => { for (let i = 0; i < 100; i++) P.uppdatera(.05, S); };
  P.delade([['g1-1', 'guld', 7000, 15000, 7, 900], ['g2-1', 'guld', 9000, 15000, 5, 900], ['d2-1', 'diamant', 9000, 17000, 6, 900], ['mabcdef1', 'guld', 12000, 13000, 7, 900]], 1); vanta();
  const syns = () => ['g1-1', 'g2-1', 'd2-1', 'mabcdef1'].map(id => en(id) && Math.round(en(id).syns)); assert.deepStrictEqual(syns(), [7, 5, 6, 7]);
  for (let k = 7; k > 0; k--) { assert.strictEqual(Math.round(en('g1-1').syns), k); const pl = P.vid(7340, 15000); assert.strictEqual(pl.niva, 'guld', 'båten ligger kvar i skenet'); P.fangat(pl); vanta(); }
  assert.deepStrictEqual(syns(), [undefined, 1, 6, 7], 'bara den vanliga guldplatsen krymper'); S.bat.x = 9000; P.fangat(P.vid(9000, 15000)); assert.strictEqual(P.vid(9000, 15000).niva, 'vanlig', 'och den räcker till en');
  klocka += 401e3; const Q = nyttSpel(L); Q.delade([['g3-1', 'guld', 9000, 15000, 5, 900]], 1); Q.uppdatera(.05, S); assert.strictEqual(Q.ringar[0].syns, 5, 'och är stora igen när man har vilat');
}
// servern försvinner: egna platser i stället
klocka += 301e3; a2.uppdatera(.05, B); assert.strictEqual(a2.delat, false); Object.assign(B.bat, { x: 7000, y: 15600 });
for (let i = 0; i < 20000 && !a2.ringar.some(q => !q.delad); i++) { klocka += 50; a2.uppdatera(.05, B); } assert(a2.ringar.some(q => !q.delad), 'egna platser utan server');
// trasigt minne stoppar inte spelet
nyttSpel({ 'fiske-platser': 'x{' }); nyttSpel({ 'fiske-platser': '{"tagna":null}' });
console.log('Platserna fungerar.');
