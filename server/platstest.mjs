// Testar guld- och diamantplatserna utan server: node platstest.mjs [timmar] [--varld nordamerika]
// Kollar att de ligger rätt längs stränderna, att de inte hamnar på varandra och att alla får samma, och låter en påhittad spelare fiska med
// spelets riktiga kod (prototyp/platser.js), först med egna platser och sedan med de delade. Guld och diamant ska vara lika sällsynta båda
// gångerna. MATT=1 skriver bara siffrorna, MATT=json bara de delade, så att verktyg/guldtakt.mjs kan läsa dem.
import assert from 'node:assert';
import fs from 'node:fs';
import vm from 'node:vm';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import * as Platserna from './src/platser.js';
import { VARLDAR } from './src/varldar.js';
import { strandfalt, omradesfalt, nabart, oppnaFor, kravKarta, iTradar, OMR, VARLD, VARLDEN, HEMMA } from './verktyg/karta.mjs';
if (isMainThread) kravKarta();
const { fritt, bredd, hojd } = strandfalt(), omrade = omradesfalt(), TIM = +process.argv[2] || 60, start = 1.8e12, V = VARLDAR[VARLD], { ZONER } = V, { GULD, DIAMANT } = Platserna, HEM = OMR[0];
// serverns funktioner, i den här världen
const platserNu = (t, egna = [], kuster = []) => Platserna.platserNu(t, egna, kuster, V), narmasteStrand = (x, y, upptagna = [], kuster = []) => Platserna.narmasteStrand(x, y, upptagna, kuster, V), tackta = p => Platserna.tackta(p, V);
const MED = OMR.map((_, o) => o).filter(o => V.OMRADE.includes(o));      // områdena som har guld- och diamantplatser. I Norden alla
const KOD = ['kustdata.js', 'platser.js', 'kuster.js'].map(f => fs.readFileSync(new URL('../prototyp/' + f, import.meta.url), 'utf8'));
let klocka = start;
function nyttSpel(lagring = {}, oppna = OMR, bat = null) {
  const c = { window: { ...(VARLDEN && { VARLD: VARLDEN }), UPPLASNING: { upplast: o => oppna.includes(o) }, __bat: bat }, Math, JSON, Object, Array, Set, Date: { now: () => klocka }, performance: { now: () => klocka - start }, localStorage: { getItem: k => lagring[k] ?? null, setItem: (k, v) => { lagring[k] = v; } } };
  vm.createContext(c); for (const k of KOD) vm.runInContext(k, c); return c.window;
}
const somLista = f => f.map(p => [p.id, p.typ, p.x, p.y, p.antal, Math.round((p.till - klocka) / 1000), p.o, p.str]);

// ---------- var och när ----------
if (isMainThread) {
  const window_ = nyttSpel(), { Kuster: K, GULDDATA: D } = window_, S = p => K.stracka(p.o, p.str, true), sedda = new Map(), NAR = OMR.map((_, o) => nabart(o, fritt, omrade)); let guld = 0, dia = 0, n = 0, paus = 0, kust = 0, pa = 0;
  assert.deepStrictEqual(Object.keys(D), OMR);
  for (let t = start, forra = start; t < start + 96 * 36e5; n++) {
    const { finns, nasta } = platserNu(t); assert(nasta > t); paus = Math.max(paus, nasta - t);
    for (const p of finns) { guld += p.typ === 'guld'; dia += p.typ === 'diamant'; sedda.set(p.id, p); assert(p.fran <= t && p.till > t); }
    assert(finns.every(p => p.fran <= forra || p.fran <= t), 'ingen missas mellan två tider');
    finns.forEach((p, i) => { for (const q of finns.slice(0, i)) assert(!K.krockar(S(p), S(q)), `${p.id} och ${q.id} ligger på varandra`); });
    const nu = K.finnsNu(t); kust += nu.length; pa += nu.filter(k => finns.some(p => K.krockar(K.stracka(k.o, k.str), S(p)))).length;      // de här får flytta på sig (kuster.js)
    forra = t; t = nasta;
  }
  assert.deepStrictEqual(platserNu(start), platserNu(start), 'samma för alla');
  const stallen = new Map([...sedda.values()].map(p => [p.o + p.str, p]));
  for (const p of sedda.values()) { assert(p.antal >= 2 && p.antal <= 7); const l = (p.till - p.fran) / 1000, T = p.typ === 'guld' ? GULD : DIAMANT; assert(l >= T.liv[0] - 1 && l <= T.liv[1] + 1); }
  for (const p of stallen.values()) {
    // (i de andra världarna är stränderna krokigare: där är det platsen själv som båten ska nå)
    const s = S(p), o = OMR.indexOf(p.o), [x, y] = HEMMA ? K.punkt(s, s.mitt, 280) : [p.x, p.y], [langs] = K.narmast(s, p.x, p.y), namn = p.o + ' ' + p.str; assert(K.innanfor({ S: s, c: s.mitt, del: .34, fro: 0 }, p.x, p.y) > 0 && Math.cos(K.punkt(s, langs, 0)[2] - p.v) > (HEMMA ? .7 : .3), namn + ': servern och spelet är överens (kör verktyg/kuster.mjs, platser.mjs och platsvagar.mjs)');
    assert(fritt(x, y) > 150 && NAR[o][Math.floor(y / 50) * bredd / 50 + Math.floor(x / 50)], namn + ': båten kommer dit'); assert.deepStrictEqual(narmasteStrand(p.x, p.y), { o: p.o, str: p.str, x: p.x, y: p.y, v: p.v });
    let n = 0, vatten = 0;
    for (let i = s.mitt - s.halv; i <= s.mitt + s.halv; i += 100, n++) { assert(Math.abs(fritt(...K.punkt(s, i, 0))) < 130, namn + ': följer stranden'); const u = K.punkt(s, i, 300); vatten += fritt(...u) > 0; assert.strictEqual(omrade(...u), o, namn + ': rätt sjö'); }
    assert(vatten / n > (HEMMA ? .8 : .6), namn + ': vatten utanför');
  }
  // Melvins egna: på närmaste lediga strand, och de vanliga viker undan. En som lades ut innan platserna flyttade till stränderna saknar o och str
  const { finns } = platserNu(start), g = finns[0], ny = narmasteStrand(g.x, g.y, finns), [gammal] = platserNu(start, [{ id: 'm1', typ: 'guld', x: g.x, y: g.y, antal: 3, fran: 0, till: 9e15 }]).finns.slice(-1);
  assert(finns.every(p => !K.krockar(S(p), S(ny))), 'ledig strand'); assert.strictEqual(gammal.o + gammal.str, g.o + g.str); assert(platserNu(start, [{ id: 'm1', typ: 'guld', ...ny, antal: 3, fran: 0, till: 9e15 }]).finns.length === finns.length + 1);
  assert(!platserNu(start, [gammal]).finns.some(p => p.id === g.id), 'den vanliga viker undan');
  { // inte heller på Melvins egna kustområden, och servern vet vilka kustområden som en plats täcker
    const p = finns.find(p => tackta([p]).size), [ko, kn] = [...tackta([p])][0].split('.'), k = [{ o: ko, str: +kn, till: 9e15 }]; assert(K.krockar(S(p), K.stracka(ko, +kn))); assert(!platserNu(start, [], k).finns.some(q => q.id === p.id)); assert(!K.krockar(S(narmasteStrand(p.x, p.y, [], k)), K.stracka(ko, +kn)));
    for (const q of stallen.values()) assert.deepStrictEqual([...tackta([q])].sort(), OMR.flatMap(o => window_.KUSTDATA[o].map((_, i) => [o + '.' + i, K.stracka(o, i)])).filter(([, s]) => K.krockar(S(q), s)).map(q => q[0]).sort(), 'servern och spelet är överens om vad som ligger på varandra');
  }
  console.log(`${ZONER.length} zoner med ${stallen.size} stränder, i snitt ${(guld / n).toFixed(1)} guldplatser och ${(dia / n).toFixed(1)} diamantplatser på hela kartan. Längsta tiden utan en ny: ${Math.round(paus / 1000)} s. ${(pa / kust * 100).toFixed(1)} % av kustområdena får vika undan.`);
}

// ---------- en spelare ----------
const mellan = (a, b) => a + Math.random() * (b - a), GB = bredd / 50;
// fiskar där den är, åker till en ny plats då och då, och åker till guld och diamant när den ser dem på skärmen
function spela(delade, o, fart) {
  const oppna = oppnaFor(o), nar = nabart(o, fritt, omrade), sett = new Set(), B = { redo: true, bat: { x: 0, y: 0 }, fritt: (x, y) => oppna.has(omrade(x, y)) ? fritt(x, y) : -100 }, b = B.bat, { Platser: P } = nyttSpel({}, [...oppna].map(i => OMR[i]), B);
  const vatten = nara => { for (let i = 0; ; i++) { if (i > 300) nara = false; const x = nara ? b.x + mellan(-3000, 3000) : mellan(800, bredd - 800), y = nara ? b.y + mellan(-3000, 3000) : mellan(800, hojd - 800); if (omrade(x, y) === o && fritt(x, y) > 200 && nar[Math.floor(y / 50) * GB + Math.floor(x / 50)]) return { x, y }; } };
  Object.assign(b, vatten()); klocka = start + mellan(0, 1e10);
  let s = 0, koll = 0, kast = 0, flytt = 6; const fangst = { vanlig: 0, guld: 0, diamant: 0 };
  const steg = dt => {
    if (delade && klocka >= koll) { const { finns, nasta } = platserNu(klocka); P.delade(somLista(finns), 1); koll = nasta; }
    P.uppdatera(dt, B); klocka += dt * 1000; s += dt;
  };
  const aka = m => { const t = Math.hypot(m.x - b.x, m.y - b.y) * 1.25 / fart, x = b.x, y = b.y; for (let i = 1; i <= t; i++) { b.x = x + (m.x - x) * i / t; b.y = y + (m.y - y) * i / t; steg(1); } b.x = m.x; b.y = m.y; steg(1); };
  while (s < TIM * 3600) {
    const syns = P.synliga().filter(q => !q.borta && Math.abs(q.x - b.x) < 1655 && Math.abs(q.y - b.y) < 3268 && B.fritt(q.x, q.y) > 150);
    for (const q of syns) if (q.typ === 'guld') sett.add(q.id);
    const q = syns.sort((a, c) => (a.typ === 'guld') - (c.typ === 'guld') || Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y))[0], har = P.vid(b.x, b.y);
    if (q && har.ring !== q.id) { aka(q); if (P.vid(b.x, b.y).ring === q.id) continue; }
    if (!q && --flytt < 0) { flytt = mellan(4, 12); aka(vatten(true)); }
    const plats = P.vid(b.x, b.y); for (let t = (4.75 / 1.3 / plats.napp + 8.8) * 1.15; t > 0; t -= 1.5) steg(1.5);
    fangst[plats.niva]++; P.fangat(plats); kast++;
  }
  return [fangst.guld / kast, fangst.diamant / kast, s / 60 / sett.size];
}
// varje område mäts i en egen tråd. Guld och diamant (andel av kasten) och minuter mellan nya guldplatser på skärmen, i snitt för en långsam och en snabb båt
const JS = process.env.MATT === 'json'; if (!isMainThread) { parentPort.postMessage((JS ? [true] : [false, true]).map(d => { const [a, b] = [190, 500].map(f => spela(d, workerData, f)); return a.map((v, i) => (v + b[i]) / 2); })); process.exit(); }
const pr = x => (x * 100).toFixed(1).padStart(5) + ' %', snitt = l => l.reduce((a, b) => a + b) / l.length;
const matt = await iTradar(MED, o => new Worker(new URL(import.meta.url), { workerData: o, argv: [TIM, '--varld', VARLD] }));
if (JS) { console.log(JSON.stringify(OMR.map((_, o) => MED.includes(o) ? matt[MED.indexOf(o)][0].slice(0, 2) : null))); process.exit(); }
const alla = [0, 1].map(d => [0, 1, 2].map(i => snitt(matt.map(m => m[d][i]))));
console.log('Andel av kasten på    guld: egna  delade  diamant: egna  delade   minuter mellan nya guldplatser: egna  delade');
[...matt, alla].forEach((m, o) => console.log((OMR[MED[o]] || 'Alla områden').padEnd(26), pr(m[0][0]), pr(m[1][0]), '        ', pr(m[0][1]), pr(m[1][1]), '                          ', m[0][2].toFixed(1).padStart(5), m[1][2].toFixed(1).padStart(6)));
if (process.env.MATT) process.exit();                    // bara siffrorna
// I de andra världarna är sjöarna olika stora, och några har nästan inga stränder, så där får det skilja mer (takten räknas ut av verktyg/guldtakt.mjs).
// Utan server är det glesare i de stora haven, för då dyker de bara upp på stränderna nära båten.
const [UTAN, SJO] = HEMMA ? [[.8, .75], 1] : [[.5, .5], 1.8];
assert(alla[0][0] / alla[1][0] > UTAN[0] && alla[1][0] / alla[0][0] > .8, 'guld är lika sällsynt som med egna platser'); assert(alla[0][1] / alla[1][1] > UTAN[1] && alla[1][1] / alla[0][1] > .75, 'diamant är lika sällsynt');
// ungefär lika ofta i alla sjöar, och en tredjedel mer sällan än förut (Melvin 2026-12-23: 7,4 % guld och 2,0 % diamant blev 5,1 och 1,3)
matt.forEach((m, o) => { for (const [i, t] of [[0, .2], [1, .35], [2, .2]]) assert(Math.abs(m[1][i] / alla[1][i] - 1) < t * SJO, `${OMR[MED[o]]} har lika många som de andra`); });
assert(Math.abs(alla[1][0] / .051 - 1) < .12, 'andelen guld'); assert(Math.abs(alla[1][1] / .013 - 1) < .2, 'andelen diamant');
// ---------- två spelare på samma plats, och omstart ----------
// fyra stränder som ligger var för sig i samma sjö (Storsjön i Norden). Båten ställs vid kanten av platsen, längst bort från mitten
const W0 = nyttSpel(), isar = o => { const L = []; W0.GULDDATA[o].forEach((_, i) => { const S = W0.Kuster.stracka(o, i, true); if (L.length < 4 && !L.some(j => W0.Kuster.krockar(S, W0.Kuster.stracka(o, j, true)))) L.push(i); }); return L; };
const STOR = HEMMA ? 'storsjon' : OMR.slice(1).find(o => isar(o).length === 4), L = isar(STOR), rad = (id, typ, i, antal, s) => [id, typ, 0, 0, antal, s, STOR, L[i]];
function spel(minne) {
  const bat = { x: 0, y: 0 }, B = { redo: true, bat, fritt }, W = nyttSpel(minne, OMR, B), P = W.Platser, K = W.Kuster;
  const till = (i, u = 0) => { const S = K.stracka(STOR, L[i], true); [bat.x, bat.y] = K.punkt(S, S.mitt + S.halv * u, 280); }, niva = () => P.vid(bat.x, bat.y).niva, vanta = (s = 5) => { for (let i = 0; i < s * 20; i++) P.uppdatera(.05, B); };
  return { P, K, B, till, niva, vanta, fiska: () => P.fangat(P.vid(bat.x, bat.y)), en: id => P.ringar.find(q => q.id === id), ta(i, n) { till(i); for (let k = 0; k < n; k++) { assert.strictEqual(niva(), 'guld'); this.fiska(); } assert.strictEqual(niva(), 'vanlig'); } };
}
klocka = start; assert.strictEqual(L.length, 4); const lista = [rad('g1-1', 'guld', 0, 3, 300), rad('g2-1', 'guld', 1, 4, 300)], minne = {}, a = spel(minne), b = spel(); for (const s of [a, b]) { s.P.delade(lista, 1); s.vanta(); s.till(0); }
a.ta(0, 3); assert.strictEqual(b.niva(), 'guld', 'uppfiskad för a men kvar för b');
const a2 = spel(minne); a2.P.delade(lista, 1); a2.till(0); assert.strictEqual(a2.niva(), 'vanlig', 'fortfarande uppfiskad efter omstart'); a2.ta(1, 1);      // nästa guldplats direkt efter räcker till en fångst
// Melvins egna platser (id på m) räcker alltid till så många fångster som han har valt, och de vanliga platserna påverkas inte
{
  const c = spel(minne), d = spel(), M = [rad('mabcdef1', 'guld', 2, 3, 900)]; c.P.delade(M, 1); c.ta(2, 3); d.P.delade([...M, ...lista], 1); d.ta(2, 3); d.ta(0, 3);
  d.P.delade([lista[1], rad('mabcdef2', 'guld', 3, 3, 900)], 1); d.vanta(); assert.deepStrictEqual([...d.P.ringar].map(q => q.id), ['g2-1', 'mabcdef2'], 'borttagna platser försvinner');
  // en rad från en server som inte känner till stränderna, eller en strand som inte finns, stoppar inte spelet
  d.P.delade([['g9-1', 'guld', 7000, 15000, 3, 300], ['g9-2', 'guld', 0, 0, 3, 300, STOR, 99], ['g9-3', 'platina', 0, 0, 3, 300, STOR, 1]], 1); d.vanta(); assert.strictEqual(d.P.ringar.length, 0);
}
// platsen är så stor som det finns fångster kvar för spelaren, drar ihop sig mot båten, och är liten när man nyss har fiskat upp en likadan
{
  const lager = {}, s = spel(lager), ids = ['g1-1', 'g2-1', 'd2-1', 'mabcdef1'], syns = () => ids.map(id => s.en(id) && Math.round(s.en(id).syns)); s.P.delade([rad('g1-1', 'guld', 0, 7, 900), rad('g2-1', 'guld', 1, 5, 900), rad('d2-1', 'diamant', 2, 6, 900), rad('mabcdef1', 'guld', 3, 7, 900)], 1); s.till(0, .8); s.vanta();
  assert.deepStrictEqual(syns(), [7, 5, 6, 7]); const stor = s.en('g1-1').del; let forr = 2;
  for (let k = 7; k > 0; k--) { const q = s.en('g1-1'); assert.strictEqual(Math.round(q.syns), k); assert(q.del < forr, 'mindre för varje fångst'); forr = q.del; assert.strictEqual(s.niva(), 'guld', 'båten ligger kvar i den'); if (k === 1) assert(q.del < stor * .5); s.fiska(); s.vanta(); }
  assert.deepStrictEqual(syns(), [undefined, 1, 6, 7], 'bara den vanliga guldplatsen krymper'); s.ta(1, 1);
  klocka += 601e3; const e = spel(lager); e.P.delade([rad('g3-1', 'guld', 1, 5, 900)], 1); e.vanta(1); assert.strictEqual(e.P.ringar[0].syns, 5, 'och är stora igen när man har vilat');
}
// låsta sjöar har inga platser för spelaren
{ const W = nyttSpel({}, [HEM]); W.Platser.delade(lista, 1); assert.strictEqual(W.Platser.synliga().length, 0); assert.strictEqual(W.Platser.ringar.length, 2); }
// servern försvinner: egna platser i stället, på en ledig strand
klocka += 301e3; a2.vanta(.1); assert.strictEqual(a2.P.delat, false); a2.till(0);
for (let i = 0; i < 40000 && !a2.P.ringar.some(q => !q.delad); i++) { klocka += 50; a2.P.uppdatera(.05, a2.B); } const eg = a2.P.ringar.find(q => !q.delad); assert(eg, 'egna platser utan server'); assert(a2.P.ringar.every(q => q === eg || !a2.K.krockar(q.S, eg.S)));
// trasigt minne stoppar inte spelet
nyttSpel({ 'fiske-platser': 'x{' }); nyttSpel({ 'fiske-platser': '{"tagna":null}' }); { const s = spel({ 'fiske-platser': '{"tagna":{"g1-1":[2,1],"g2-1":[1,9e15,"x"]}}' }); s.P.delade(lista, 1); s.vanta(); s.ta(1, 1); }
console.log('Platserna fungerar.');
