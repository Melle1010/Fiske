// Testar kustområdena utan webbläsare: node kusttest.mjs [timmar] [--varld nordamerika]
// Kollar att de ligger rätt på kartan, att alla får samma och att uppfiskade områden minns, och låter en påhittad spelare fiska med
// spelets riktiga kod (prototyp/kuster.js och platser.js) för att mäta hur många kast som hamnar i dem. MATT=1 skriver bara siffrorna.
// Själva fångsten (att ett område aldrig gör en fisk sämre) testas i test/kuster.js.
import assert from 'node:assert';
import fs from 'node:fs';
import vm from 'node:vm';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { kusterNu, kustmitt, narmasteKust } from './src/kuster.js';
import { strandfalt, omradesfalt, nabart, oppnaFor, kravKarta, iTradar, OMR, VARLD, VARLDEN, HEMMA } from './verktyg/karta.mjs';
import { VARLDAR } from './src/varldar.js';
if (isMainThread) kravKarta();
const { fritt, bredd, hojd } = strandfalt(), omrade = omradesfalt(), TIM = +process.argv[2] || 40, start = 1.8e12, ID = OMR, V = VARLDAR[VARLD], HEM = ID[0], SIST = ID.at(-1);
const las = f => fs.readFileSync(new URL('../prototyp/' + f, import.meta.url), 'utf8'), KOD = ['kustdata.js', 'platser.js', 'kuster.js'].map(las);
let klocka = start;
function nyttSpel({ lagring = {}, oppna = ID } = {}) {
  const c = { window: { ...(VARLDEN && { VARLD: VARLDEN }), UPPLASNING: { upplast: o => oppna.includes(o) } }, Math, JSON, Object, Array, Set, Date: { now: () => klocka }, performance: { now: () => klocka - start }, localStorage: { getItem: k => lagring[k] ?? null, setItem: (k, v) => { lagring[k] = v; } } };
  vm.createContext(c); for (const k of KOD) vm.runInContext(k, c); return c.window;
}

// ---------- sträckorna: i rätt sjö, utmed stranden och med plats för båten ----------
if (isMainThread) {
  const { Kuster: K, KUSTDATA: D } = nyttSpel(); assert.deepStrictEqual(Object.keys(D), ID);
  for (const [o, id] of ID.entries()) {
    const nar = nabart(o, fritt, omrade), GB = bredd / 50;
    for (let i = 0; i < D[id].length; i++) {
      const S = K.stracka(id, i); let n = 0, vatten = 0; assert(S.halv * 2 >= (HEMMA ? 1000 : 850), 'lång nog');      // mellan små öar i en annan värld får de vara lite kortare och ha lite mer land mitt emot (verktyg/kuster.mjs)
      for (let s = S.mitt - S.halv; s <= S.mitt + S.halv; s += 100) {
        const [x, y] = K.punkt(S, s, 0), f = fritt(x, y); assert(Math.abs(f) < 130, `${id} ${i}: linjen följer stranden (${Math.round(f)})`);
        const [u, v] = K.punkt(S, s, 300); n++; vatten += fritt(u, v) > 0; assert.strictEqual(omrade(u, v), o, `${id} ${i}: rätt område`);
      }
      assert(vatten / n > (HEMMA ? .8 : .6), `${id} ${i}: vatten utanför (${vatten} av ${n})`);      // i en trång vik kan det vara land mitt emot
      // mellan öarna i en annan värld räcker det att båten kommer fram någonstans nära mitten
      assert((HEMMA ? [0] : [0, -100, 100, -200, 200]).some(ds => (HEMMA ? [300] : [300, 240, 180, 360]).some(d => { const [x, y] = K.punkt(S, S.mitt + ds, d); return nar[Math.floor(y / 50) * GB + Math.floor(x / 50)]; })), `${id} ${i}: båten kommer dit`);
    }
  }
}
// ---------- när och var: samma för alla, aldrig två på samma sträcka, alla sorter kommer ----------
if (isMainThread) {
  const a = nyttSpel().Kuster, b = nyttSpel().Kuster, sorter = {}, sedda = new Map(); let antal = 0, n = 0;
  assert.strictEqual(JSON.stringify(a.finnsNu(start)), JSON.stringify(b.finnsNu(start)), 'samma för alla');
  for (let i = 0; i < 3000; i++) { const t = start + Math.random() * 1e10; assert.strictEqual(JSON.stringify(kusterNu(t, [], V)), JSON.stringify(a.finnsNu(t)), 'servern och spelet är överens (kör node verktyg/kuster.mjs)'); }
  for (const o of ID) for (let str = 0; str < Math.min(4, V.STRACKOR[o].length); str++) { const S = a.stracka(o, str), [x, y] = kustmitt({ o, str }, V), [u, v] = a.punkt(S, S.mitt, 280); assert(Math.hypot(x - u, y - v) < 12); assert.deepStrictEqual(narmasteKust(x, y, V), { o, str }); }
  for (let t = start; t < start + 14 * 864e5; t += 60e3, n++) { const nu = a.finnsNu(t); antal += nu.length; assert.strictEqual(new Set(nu.map(x => x.o + x.str)).size, nu.length, 'olika sträckor'); for (const x of nu) sedda.set(x.id, x); }
  for (const x of sedda.values()) { sorter[x.sort] = (sorter[x.sort] || 0) + 1; const l = (x.till - x.fran) / 1000; assert(l >= 360 && l <= 540 && x.antal >= 3 && x.antal <= 6); }
  assert.strictEqual(Object.keys(sorter).length, Object.keys(a.SORTER).length, 'alla sorter kommer inom två veckor');
  console.log(`I snitt ${(antal / n).toFixed(1)} områden åt gången på hela kartan. Så ofta kommer sorterna: ` + Object.entries(sorter).sort((p, q) => q[1] - p[1]).map(([s, k]) => `${s} ${(k / sedda.size * 100).toFixed(1)} %`).join(', '));
}
// ---------- en spelare ----------
const mellan = (a, b) => a + Math.random() * (b - a), snitt = l => l.reduce((a, b) => a + b) / l.length;
function spela(o, fart) {
  const oppna = oppnaFor(o), W = nyttSpel({ oppna: [...oppna].map(i => ID[i]) }), K = W.Kuster, P = W.Platser, nar = nabart(o, fritt, omrade), GB = bredd / 50, sett = new Set();
  const B = W.__bat = { redo: true, bat: { x: 0, y: 0 }, fritt: (x, y) => oppna.has(omrade(x, y)) ? fritt(x, y) : -100, fiske: { fas: 'sitter' } }, b = B.bat;
  const vatten = nara => { for (let i = 0; ; i++) { if (i > 300) nara = false; const x = nara ? b.x + mellan(-3000, 3000) : mellan(800, bredd - 800), y = nara ? b.y + mellan(-3000, 3000) : mellan(800, hojd - 800); if (omrade(x, y) === o && fritt(x, y) > 150 && nar[Math.floor(y / 50) * GB + Math.floor(x / 50)]) return { x, y }; } };
  Object.assign(b, vatten()); klocka = start + mellan(0, 1e10); let s = 0, kast = 0, kust = 0, flytt = 6; const sort = {};
  const steg = dt => { P.uppdatera(dt, B); K.uppdatera(dt, B); klocka += dt * 1000; s += dt; };
  const aka = m => { const t = Math.hypot(m.x - b.x, m.y - b.y) * 1.25 / fart, x = b.x, y = b.y; for (let i = 1; i <= t; i++) { b.x = x + (m.x - x) * i / t; b.y = y + (m.y - y) * i / t; steg(1); } b.x = m.x; b.y = m.y; steg(1); };
  while (s < TIM * 3600) {
    // det som syns på skärmen: guld och diamant går före
    const iBild = (x, y) => Math.abs(x - b.x) < 1655 && Math.abs(y - b.y) < 3268;
    const ring = P.ringar.find(q => !q.borta && iBild(q.x, q.y) && B.fritt(q.x, q.y) > 150);
    if (ring && Math.hypot(ring.x - b.x, ring.y - b.y) > 280) { aka(ring); continue; }
    if (!ring && !P.vid(b.x, b.y).kust) {
      const q = K.nu.filter(q => !q.borta && ID.indexOf(q.o) === o).map(q => { const [x, y] = K.punkt(q.S, q.c, 280); return { q, x, y }; }).find(m => iBild(m.x, m.y));
      if (q) { sett.add(q.q.id); aka(q); if (P.vid(b.x, b.y).kust) continue; }
    }
    if (!ring && !P.vid(b.x, b.y).kust && --flytt < 0) { flytt = mellan(4, 12); aka(vatten(true)); }
    const plats = P.vid(b.x, b.y); for (let t = (4.75 / 1.3 / plats.napp + 8.8) * 1.15; t > 0; t -= 1.5) steg(1.5);
    if (plats.kust) { kust++; sort[plats.kust.sort] = (sort[plats.kust.sort] || 0) + 1; }
    P.fangat(plats); K.fangat(plats); kast++; steg(.1);
  }
  return { andel: kust / kast, min: s / 60 / Math.max(1, sett.size), sort };
}
// varje område mäts i en egen tråd, med en långsam och en snabb båt
if (!isMainThread) { parentPort.postMessage([190, 500].map(f => spela(workerData, f))); process.exit(); }
const matt = await iTradar(OMR.map((_, o) => o), o => new Worker(new URL(import.meta.url), { workerData: o, argv: [TIM, '--varld', VARLD] }));
const andel = matt.map(m => snitt(m.map(x => x.andel))), minut = matt.map(m => snitt(m.map(x => x.min)));
if (process.env.MATT === 'json') { console.log(JSON.stringify(andel)); process.exit(); }      // till verktyg/kusttakt.mjs
console.log('Andel av kasten i ett kustområde, och minuter mellan nya områden på skärmen');
OMR.forEach((n, o) => console.log(n.padEnd(24), (andel[o] * 100).toFixed(1).padStart(5) + ' %', minut[o].toFixed(1).padStart(6)));
console.log('Alla'.padEnd(24), (snitt(andel) * 100).toFixed(1).padStart(5) + ' %', snitt(minut).toFixed(1).padStart(6));
if (process.env.MATT) process.exit();                    // bara siffrorna
// ungefär lika ofta i alla sjöar, och ungefär lika ofta som guldplatserna (server/platstest.mjs)
const [LAGST, HOGST, FRAN, TILL] = HEMMA ? [.023, .067, .036, .053] : [.013, .094, .03, .067];      // i de andra världarna är sjöarna mer olika stora
OMR.forEach((n, o) => assert(andel[o] > LAGST && andel[o] < HOGST, `${n}: ${(andel[o] * 100).toFixed(1)} % av kasten`)); assert(snitt(andel) > FRAN && snitt(andel) < TILL);

// ---------- uppfiskade områden, låsta sjöar och trasiga minnen ----------
{
  const lagring = {}, till = t => ({ id: '3-7', sort: 'frusen', o: HEM, str: 2, antal: 4, fran: 0, till: klocka + t * 1000 });
  const nytt = (l = lagring) => { const W = nyttSpel({ lagring: l }), K = W.Kuster; K.fast = true; const q = K.laggTill(till(600)), B = W.__bat = { redo: true, bat: { x: 0, y: 0 }, fiske: { fas: 'sitter' } }; if (q) [B.bat.x, B.bat.y] = K.punkt(q.S, q.S.mitt + q.S.halv * .8, 280);
    return { W, K, q, B, vanta: s => { for (let t = 0; t < s; t += .1) { klocka += 100; K.uppdatera(.1, B); } }, vid: () => W.Platser.vid(B.bat.x, B.bat.y) }; };
  let S = nytt(); S.vanta(3); assert.strictEqual(S.vid().niva, 'frusen'); assert.strictEqual(S.vid().tur, 1, 'samma tur som i vanligt vatten');
  const hel = S.q.del; for (let k = 3; k > 0; k--) { S.K.fangat(S.vid()); S.vanta(6); assert.strictEqual(S.q.kvar, k); assert.strictEqual(S.vid().niva, 'frusen', 'området drar ihop sig runt båten, så båten ligger kvar i det'); }
  assert(S.q.del < hel * .6, 'och är mindre');
  S = nytt(); S.vanta(3); assert.strictEqual(S.q.kvar, 1, 'minns efter omstart'); S.K.fangat(S.vid()); assert.strictEqual(S.vid().niva, 'vanlig', 'slut'); S.vanta(3); assert.strictEqual(S.K.nu.length, 0, 'och borta');
  assert.strictEqual(nytt().q, null, 'kommer inte tillbaka efter omstart');
  for (const trasig of ['x', 'null', '[]', '5', '{"3-7":4}', '{"3-7":["a",null]}']) { const s = nytt({ 'fiske-kuster': trasig }); if (s.q) { s.vanta(3); s.K.fangat(s.vid()); s.vanta(1); } }
  // tiden går ut: kvar så länge båten ligger där
  S = nytt({}); S.vanta(3); klocka += 700e3; S.vanta(3); assert.strictEqual(S.vid().niva, 'frusen', 'försvinner aldrig medan båten ligger där'); S.B.bat.x += 3000; S.vanta(3); assert.strictEqual(S.K.nu.length, 0);
  // Melvins egna, utlagda från dashboarden: går före det som ligger på samma strand, och försvinner när de tas bort
  {
    const W = nyttSpel(), K = W.Kuster, B = W.__bat = { redo: true, bat: { x: 0, y: 0 }, fiske: { fas: 'sitter' } }, vanta = s => { for (let t = 0; t < s; t += .1) { klocka += 100; K.uppdatera(.1, B); } };
    klocka = start; while (K.finnsNu(klocka).length < 2) klocka += 60e3; vanta(4); const [en] = K.nu, rad = (id, sort) => [id, sort, en.o, en.str, 9, 900]; assert(en);
    K.egna([rad('mabcdef1', 'kunglig'), ['mfel', 'finnsinte', SIST, 0, 3, 900], ['mfel2', 'frusen', SIST, 99, 3, 900], null]); vanta(6);
    const har = K.nu.filter(q => q.o === en.o && q.str === en.str); assert.deepStrictEqual([...har].map(q => [q.id, q.sort, q.kvar]), [['mabcdef1', 'kunglig', 9]]); assert(!K.nu.some(q => q.id.startsWith('mfel')));
    assert(K.nu.length > 1, 'de andra ligger kvar'); K.egna([]); vanta(3); assert(!K.nu.some(q => q.id === 'mabcdef1'), 'borttaget');
  }
  // låsta sjöar har inga
  const L = nyttSpel({ oppna: [HEM] }).Kuster; assert.strictEqual(L.laggTill({ ...till(600), o: SIST }), null); assert(L.laggTill(till(600)));
}
console.log('Allt stämmer.');
