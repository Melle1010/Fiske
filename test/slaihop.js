// Slumpprov av hur spel från två enheter slås ihop (prototyp/slaihop.js), utan webbläsare. Två enheter börjar med samma spel och spelar var för sig: fångar, säljer, köper,
// flyttar fiskar till akvariet, tjänar pengar där, låser upp och reser. Bredvid förs ett facit. Efteråt ska allt från båda finnas, en gång.
//   node test/slaihop.js [frö]      (några sekunder)
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const las = f => fs.readFileSync(path.join(__dirname, '..', 'prototyp', f), 'utf8'), window = {}, lager = {}, localStorage = { getItem: k => lager[k] ?? null, setItem(k, v) { lager[k] = String(v); }, removeItem(k) { delete lager[k]; } };
const ctx = vm.createContext({ window, localStorage, console, addEventListener() {}, location: { reload() {} } }); for (const f of ['sparning.js', 'slaihop.js']) vm.runInContext(las(f), ctx);
const { SPARNING: P, SLAIHOP: X } = window, N = P.NYCKEL, ren = x => JSON.parse(JSON.stringify(x));
let fro = +process.argv[2] || 1; const slump = () => (fro = (fro * 1103515245 + 12345) % 2147483648) / 2147483648, heltal = n => Math.floor(slump() * n);
const PRIS = { spo1: 100, spo2: 400, spo3: 900, bete1: 50, bete2: 200, bat1: 700, sjoA: 300, sjoB: 800 }, SAKER = ['spo1', 'spo2', 'spo3', 'bete1', 'bete2', 'bat1'], VARLDAR = ['norden', 'afrika'];
const pris = id => PRIS[id] || 0, ihop = (b, h, d) => { const r = X.ihop(b, h, d, { pris, platser: 8 }); return r && ren(r); };

// spelet som det ser ut i minnet: världen man är i överst. En enhet har sitt spel och en lista med vad som har hänt
const nyVarld = () => ({ pengar: 0, hink: [], akv: [], idx: {}, kombo: {}, uid: 1, totKg: 0, akvKassa: 0, akvTjanat: 0, akvTid: 1000, utr: { ager: ['mask'], spo: 'x' }, omraden: {}, torka: 0 });
const nytt = () => ({ v: { norden: nyVarld(), afrika: nyVarld() }, delat: { fatt: ['g0'], profil: { id: 'p'.repeat(20), namn: 'A', start: 5, tid: 100 }, batMott: { haj: 1 }, biljetter: {} }, har: 'norden' });
const text = s => { const { norden, ...andra } = s.v; return { [N]: JSON.stringify({ ...norden, ...s.delat, ...(s.har !== 'norden' && { varld: s.har }), varldar: andra }), 'fiske-platser': JSON.stringify(s.platser || { tagna: {}, vila: {} }) }; };
const varlden = (s, id) => id === 'norden' ? s : s.varldar[id];
let fisknr = 0;
function spela(s, L, steg, vem) {
  for (let n = 0; n < steg; n++) {
    const v = s.v[s.har], l = L[s.har] ||= { fangat: [], salt: new Set(), kopt: new Set(), tjanat: 0 }, val = heltal(11);
    if (val < 4) { const f = { uid: v.uid++, sp: 'art' + heltal(6), storlek: 'normal', look: ['vanlig', 'guldig'][heltal(2)], orig: 'vanlig', kg: 1 + heltal(50) / 10, pris: 1 + heltal(200), nr: ++fisknr }; v.hink.unshift(f); l.fangat.push(f); v.totKg += f.kg; const e = v.idx[f.sp] ||= { antal: 0, tyngst: 0, bast: 0, forst: 1000 + fisknr, storlek: {}, look: {}, orig: {} }; e.antal++; e.look[f.look] = 1; v.kombo[f.sp + f.look] = 1; if (f.kg > e.tyngst) { e.tyngst = f.kg; e.tyngstF = { look: f.look, av: vem }; } e.bast = Math.max(e.bast, f.pris); s.delat.profil.tid += 10; v.torka++; }
    else if (val < 6 && v.hink.length) { const f = v.hink.splice(heltal(v.hink.length), 1)[0]; v.pengar += f.pris; l.salt.add(f.nr); }
    else if (val === 6) { const id = SAKER[heltal(SAKER.length)]; if (!v.utr.ager.includes(id) && v.pengar >= PRIS[id]) { v.pengar -= PRIS[id]; v.utr.ager.push(id); l.kopt.add(id); } }
    else if (val === 7) { const o = ['sjoA', 'sjoB'][heltal(2)]; if (!v.omraden[o] && v.pengar >= PRIS[o]) { v.pengar -= PRIS[o]; v.omraden[o] = 2000 + heltal(100); l.kopt.add(o); } }
    else if (val === 8) { if (v.hink.length && v.akv.length < 8) v.akv.push(v.hink.shift()); else if (v.akv.length) v.hink.unshift(v.akv.shift()); }
    else if (val === 9) { const kr = heltal(50); v.akvKassa += kr; l.tjanat += kr; v.akvTid += 1000; if (slump() < .4) { v.pengar += v.akvKassa; v.akvTjanat += v.akvKassa; v.akvKassa = 0; } }
    else if (slump() < .5) s.har = VARLDAR[heltal(2)]; else { s.delat.batMott.haj++; const g = 'g' + vem + n; s.delat.fatt.push(g); }
  }
}
const allaFiskar = v => [...v.hink, ...(v.akv || []), ...(v.undanlagda || [])], varde = v => v.pengar + v.akvKassa + allaFiskar(v).reduce((n, f) => n + f.pris, 0);
let skrapt = 0;
function prov() {
  const s0 = nytt(); spela(s0, {}, heltal(40), 'x'); const a = ren(s0), b = ren(s0), A = {}, B = {}; spela(a, A, heltal(40), 'a'); spela(b, B, heltal(40), 'b'); const [T, Ta, Tb] = [s0, a, b].map(text);
  assert.deepStrictEqual(ihop(T, Ta, T), Ta, 'bara här'); assert.deepStrictEqual({ ...JSON.parse(ihop(T, T, Tb)[N]), varld: 0 }, { ...JSON.parse(Tb[N]), varld: 0 }, 'bara där');
  const ut = JSON.parse(ihop(T, Ta, Tb)[N]); assert.strictEqual(ut.varld || 'norden', a.har, 'man är kvar där man är');
  for (const id of VARLDAR) {
    const v = varlden(ut, id), [x, y, z] = [s0, a, b].map(s => s.v[id]), la = A[id] || { fangat: [], salt: new Set(), kopt: new Set(), tjanat: 0 }, lb = B[id] || { fangat: [], salt: new Set(), kopt: new Set(), tjanat: 0 };
    // fiskarna: alla som har fångats och inte är sålda, en gång var
    const vantade = [...allaFiskar(x), ...la.fangat, ...lb.fangat].map(f => f.nr).filter(nr => !la.salt.has(nr) && !lb.salt.has(nr)); assert.deepStrictEqual(allaFiskar(v).map(f => f.nr).sort((p, q) => p - q), vantade.sort((p, q) => p - q), 'fiskarna i ' + id);
    const nr = allaFiskar(v).map(f => f.uid); assert.strictEqual(new Set(nr).size, nr.length, 'egna nummer'); assert(nr.every(u => u < v.uid)); assert(v.akv.length <= 8, 'akvariet');
    // pengarna: det man hade, plus det som har fångats på båda, minus varje sak som är köpt en gång, plus akvariet en gång
    const kopt = [...new Set([...la.kopt, ...lb.kopt])].reduce((n, k) => n + PRIS[k], 0), ratt = varde(x) + [...la.fangat, ...lb.fangat].reduce((n, f) => n + f.pris, 0) - kopt + Math.max(la.tjanat, lb.tjanat);
    if (v.pengar > 0) assert(Math.abs(varde(v) - ratt) < 1e-6, `pengarna i ${id}: ${varde(v)}, ska vara ${ratt}`); else { skrapt++; assert(varde(v) >= ratt - 1e-6); }
    // indexet, sakerna och områdena
    for (const sp of new Set([...Object.keys(y.idx), ...Object.keys(z.idx)])) { const [e, p, q, r] = [v, x, y, z].map(w => w.idx[sp] || { antal: 0, tyngst: 0, bast: 0, look: {} }); assert.strictEqual(e.antal, q.antal + r.antal - p.antal); assert.strictEqual(e.tyngst, Math.max(q.tyngst, r.tyngst)); assert.strictEqual(e.bast, Math.max(q.bast, r.bast)); assert.deepStrictEqual(Object.keys(e.look).sort(), [...new Set([...Object.keys(q.look), ...Object.keys(r.look)])].sort()); assert(e.forst <= Math.min(q.forst || 9e9, r.forst || 9e9)); }
    assert.deepStrictEqual([...v.utr.ager].sort(), [...new Set([...y.utr.ager, ...z.utr.ager])].sort()); assert.deepStrictEqual(Object.keys(v.omraden).sort(), [...new Set([...Object.keys(y.omraden), ...Object.keys(z.omraden)])].sort()); assert(Math.abs(v.totKg - (y.totKg + z.totKg - x.totKg)) < 1e-6);
  }
  assert.strictEqual(ut.profil.tid, a.delat.profil.tid + b.delat.profil.tid - s0.delat.profil.tid); assert.strictEqual(ut.batMott.haj, a.delat.batMott.haj + b.delat.batMott.haj - s0.delat.batMott.haj); assert.deepStrictEqual([...ut.fatt].sort(), [...new Set([...a.delat.fatt, ...b.delat.fatt])].sort());
  // spelet går att läsa in, och det blir samma sak åt andra hållet
  lager[N] = JSON.stringify(ut); const om = JSON.parse(ihop(T, Tb, Ta)[N]); for (const id of VARLDAR) assert(Math.abs(varde(varlden(om, id)) - varde(varlden(ut, id))) < 1e-6 || !varlden(om, id).pengar || !varlden(ut, id).pengar, 'samma åt båda hållen');
  assert.strictEqual(X.hant(T, T), false);
}
for (let i = 0; i < 4000; i++) { const f = fro; try { prov(); } catch (e) { console.error(`Går sönder med: node test/slaihop.js ${f}\n`, e); process.exit(1); } }

// ---- de särskilda fallen
const spel = o => ({ [N]: JSON.stringify({ pengar: 0, hink: [], idx: {}, kombo: {}, uid: 5, profil: { id: 'p', start: 5, tid: 0 }, ...o }) }), f = (uid, o = {}) => ({ uid, sp: 'gadda', kg: 1, pris: 10, ...o }), ut = (b, h, d) => { const r = ihop(spel(b), spel(h), spel(d)); return r && JSON.parse(r[N]); };
assert.strictEqual(ut({}, {}, { profil: { id: 'p', start: 9 } }), null, 'den ena har börjat om från noll'); assert.strictEqual(ut({}, {}, { profil: { id: 'q', start: 5 } }), null, 'en annan spelare'); assert.strictEqual(ihop({}, spel({}), spel({})), null);
// samma sagofisk låg på kroken, och är uppe på båda
const S0 = { sagaNu: { id: 'drak', kraft: 9, fro: 'a' }, saga: {} }, uppe = uid => ({ saga: { drak: { antal: 1, tyngst: 500, bast: 900, forst: 7 } }, hink: [f(uid, { sp: 'drak', kg: 500, pris: 900 })], totKg: 500 });
let r = ut(S0, uppe(5), uppe(5)); assert.deepStrictEqual([r.saga.drak.antal, r.hink.length, r.totKg, r.sagaNu], [1, 1, 500, undefined]); r = ut(S0, uppe(5), { sagaNu: { ...S0.sagaNu, kraft: 4 }, saga: {} }); assert.deepStrictEqual([r.saga.drak.antal, r.sagaNu], [1, undefined], 'uppe på den ena är inte kvar på kroken');
r = ut(S0, { sagaNu: { ...S0.sagaNu, kraft: 6 } }, { sagaNu: { ...S0.sagaNu, kraft: 3 } }); assert.strictEqual(r.sagaNu.kraft, 3);
// bestämda fångster från dashboarden kommer en gång
r = ut({ nasta: [{ sp: 'a' }, { sp: 'b' }] }, { nasta: [{ sp: 'b' }] }, { nasta: [{ sp: 'a' }, { sp: 'b' }, { sp: 'c' }] }); assert.deepStrictEqual(r.nasta, [{ sp: 'b' }, { sp: 'c' }]); r = ut({ nasta: [{ sp: 'a' }] }, {}, { nasta: [{ sp: 'a' }], pengar: 5 }); assert.strictEqual(r.nasta, undefined);
// akvariet blir för fullt: de dyraste är kvar där, resten hamnar i hinken
r = ut({}, { akv: [1, 2, 3, 4, 5].map(i => f(10 + i, { pris: i })) }, { akv: [6, 7, 8, 9, 10].map(i => f(10 + i, { pris: i })) }); assert.deepStrictEqual([r.akv.map(x => x.pris).sort((a, b) => a - b), r.hink.map(x => x.pris).sort()], [[3, 4, 5, 6, 7, 8, 9, 10], [1, 2]]);
// hajen tog en fisk på den ena, och den såldes på den andra: pengarna är kvar
r = ut({ akv: [f(1)] }, { akv: [] }, { akv: [], pengar: 10 }); assert.deepStrictEqual([r.pengar, r.akv], [10, []]);
// ett okänt fält från framtiden, och samma biljett köpt två gånger
r = ut({ nytt: 1, lista: [1] }, { nytt: 3, lista: [1, 2] }, { nytt: 2, lista: [1, 3] }); assert.deepStrictEqual([r.nytt, r.lista], [3, [1, 3, 2]]); PRIS['biljett:afrika'] = 60; r = ut({ pengar: 100 }, { pengar: 40, biljetter: { afrika: 1 } }, { pengar: 40, biljetter: { afrika: 2 } }); assert.deepStrictEqual([r.pengar, r.biljetter], [40, { afrika: 1 }]);
// platserna på kartan: det minsta som är kvar
r = ihop({ ...spel({}) }, { ...spel({ pengar: 1 }), 'fiske-platser': '{"tagna":{"a":[2,9,1],"b":[1,9,1]},"vila":{"guld":5}}' }, { ...spel({}), 'fiske-platser': '{"tagna":{"a":[0,9,1]},"vila":{"guld":7}}', 'fiske-boss': '{"x":3}' }); assert.deepStrictEqual([JSON.parse(r['fiske-platser']), r['fiske-boss']], [{ tagna: { a: [0, 9, 1], b: [1, 9, 1] }, vila: { guld: 7 } }, '{"x":3}']);
assert.strictEqual(X.hant(spel({ akvKassa: 1 }), spel({ akvKassa: 5, akvTid: 9, batPlats: { x: 1 }, profil: { id: 'p', start: 5, tid: 99 } })), false, 'bara tiden har gått'); assert.strictEqual(X.hant(spel({}), spel({ pengar: 1 })), true);
console.log(`Spelen slås ihop rätt: 4000 slumpade par (${skrapt} där pengarna var slut).`);
