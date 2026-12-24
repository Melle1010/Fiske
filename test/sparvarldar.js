// Slumpprov av det sparade spelet när det finns flera världar (prototyp/sparning.js), utan webbläsare. Spelar, åker mellan världarna, laddar om, kör en gammal
// version av spelet som inte känner till världarna, stänger av och slår på världar, fyller lagringen, börjar om och tar tillbaka, i slumpad ordning. Bredvid
// förs ett facit, och efter varje steg ska varje värld ha exakt det man gjorde där.
//   node test/sparvarldar.js [frö]      (några sekunder)
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const kod = fs.readFileSync(path.join(__dirname, '..', 'prototyp', 'sparning.js'), 'utf8'), NYCKEL = 'fiske-prototyp-v1', SPEL = 200, STEG = 60;
const TECKEN = { norden: '', nordamerika: 'na_', amazonas: 'am_', afrika: 'af_', korallhavet: 'ko_', urtiden: 'ur_' }, V = Object.keys(TECKEN);
let fro = +process.argv[2] || 1;
const slump = () => (fro = (fro * 1103515245 + 12345) % 2147483648) / 2147483648, heltal = n => Math.floor(slump() * n), ren = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
const FALT = ['pengar', 'hink', 'idx', 'utr', 'pokaler', 'omraden', 'akv', 'torka', 'saga', 'handlare'], TOMT = { pengar: 0, hink: [], idx: {} };

function spela() {
  // webbläsarens lagring. max = så mycket som ryms
  const lager = {}, stor = l => Object.entries(l).reduce((n, [k, v]) => n + k.length + v.length, 0); let max = Infinity;
  const metod = { getItem: k => k in lager ? lager[k] : null, setItem(k, v) { if (stor({ ...lager, [k]: String(v) }) > max) throw new Error('fullt'); lager[k] = String(v); }, removeItem: k => { delete lager[k]; } };
  const localStorage = new Proxy(metod, { ownKeys: () => Object.keys(lager), getOwnPropertyDescriptor: (_, k) => k in lager ? { enumerable: true, configurable: true, value: lager[k] } : undefined });
  const klara = new Set(V), delat = o => ({ fatt: [], profil: { id: 'x'.repeat(20), ...o } });
  // startar spelet. gammalt = som det var innan världarna fanns: allt läses rakt av och skrivs rakt av
  const start = gammalt => {
    const window = {}, ctx = vm.createContext({ window, localStorage, console, addEventListener() {}, location: { reload() {} } }); vm.runInContext(kod, ctx);
    const P = window.SPARNING, nytt = { pengar: 0, hink: [], idx: {}, kombo: {}, ljud: true, tur: false, uid: 1 }, id = gammalt || !klara.has(P.varldNu()) ? 'norden' : P.varldNu(), kand = f => V.find(v => v !== 'norden' && f.sp.startsWith(TECKEN[v])) === (id === 'norden' ? undefined : id);
    window.VARLD = { id }; if (!gammalt) return { P, id, S: P.ladda(nytt, kand) };
    return { P: { spara: S => localStorage.setItem(NYCKEL, JSON.stringify(S)) }, id, gammalt, S: P.reparera(Object.assign(nytt, P.tolka(lager[NYCKEL])), kand) };
  };
  let facit = { v: {}, delat: delat({ namn: 'A', tid: 1, start: 5 }) }, undan = null, nu; localStorage.setItem(NYCKEL, JSON.stringify(facit.delat)); nu = start();
  const kolla = () => {
    const S = ren(nu.S), har = facit.v[nu.id] || {}; for (const k of FALT) assert.deepStrictEqual(S[k], ren(har[k] ?? TOMT[k]), `${k} i ${nu.id}`);
    for (const k of ['biljetter', 'batstil']) assert.deepStrictEqual(S[k], facit.delat[k], `${k}, som gäller överallt`); assert.strictEqual(S.profil.namn, facit.delat.profil.namn);
    if (!nu.gammalt) for (const id of V) if (id !== nu.id) for (const [k, x] of Object.entries(facit.v[id] || {})) assert.deepStrictEqual(((S.varldar || {})[id] || {})[k], ren(x), `${k} i ${id}, medan man är i ${nu.id}`);
    const sparat = JSON.parse(lager[NYCKEL]); assert(!(sparat.varldar || {}).norden, 'Norden ska alltid ligga överst i det som sparas'); assert.deepStrictEqual(sparat.idx || {}, ren((facit.v.norden || {}).idx || {}), 'en gammal version ska hitta Nordens fiskar');
  };
  for (let n = 0; n < STEG; n++) {
    const val = heltal(13), { S, P } = nu, f = facit.v[nu.id] = facit.v[nu.id] || {}, t = TECKEN[nu.id];
    if (val < 4) {                                  // en fångst
      S.pengar = f.pengar = heltal(1e6); const fisk = { uid: S.uid++, sp: t + 'fisk' + heltal(9), storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, pris: heltal(99), t: 1 }; S.hink = [fisk, ...S.hink].slice(0, 5); f.hink = ren(S.hink);
      S.idx[fisk.sp] = { antal: heltal(9), tyngst: 1, bast: 1, storlek: {}, look: {}, orig: {} }; f.idx = ren(S.idx); P.spara(S);
    } else if (val === 4) { Object.assign(S, { utr: { ager: [t + 'spo' + heltal(9)] }, pokaler: { a: heltal(9) }, omraden: { b: heltal(9) }, akv: [], torka: heltal(100), saga: {}, handlare: { poang: heltal(300), niva: heltal(5), sedd: 0 } }); for (const k of ['utr', 'pokaler', 'omraden', 'akv', 'torka', 'saga', 'handlare']) f[k] = ren(S[k]); P.spara(S); }
    else if (val === 5) { S.batstil = { farg: 'f' + heltal(9) }; S.profil.namn = 'N' + heltal(99); facit.delat.batstil = ren(S.batstil); facit.delat.profil.namn = S.profil.namn; P.spara(S); }
    else if (val < 9 && !nu.gammalt) {              // en resa, ibland med full lagring: då stannar man kvar
      const till = V[heltal(5)]; if (till === nu.id || !klara.has(till)) continue;
      S.biljetter = { ...S.biljetter, [till]: 1 }; facit.delat.biljetter = ren(S.biljetter); P.spara(S); if (slump() < .15) max = stor(lager) + 3;
      const gick = P.bytVarld(S, till, { xp: 5 }); P.spara(S); max = Infinity; if (gick) { nu = start(); assert.strictEqual(nu.id, till); }
    } else if (val === 9) nu = start(slump() < .3);
    else if (val === 10) { const v = V[1 + heltal(4)]; if (!klara.delete(v)) klara.add(v); nu = start(); }
    else if (val === 11 && !nu.gammalt) { assert(P.borjaOm(S, true)); undan = facit; facit = { v: {}, delat: delat({ namn: undan.delat.profil.namn }) }; nu = start(); }
    else if (val === 12 && !nu.gammalt && undan) { assert(P.taTillbaka(S)); [facit, undan] = [undan, facit]; nu = start(); }
    kolla();
  }
}
// fiskhandlarens nivå var gemensam för alla världar till 2026-12-23. Den som var ute och reste då ska ha kvar den i Norden, och börja om i de andra
{
  const lager = { [NYCKEL]: JSON.stringify({ pengar: 5, hink: [], idx: {}, handlare: { poang: 97, niva: 2, sedd: 2 }, varld: 'amazonas', varldar: { amazonas: { pengar: 7, hink: [], idx: {} }, afrika: { pengar: 9, hink: [], idx: {} } } }) };
  const start = () => { const window = {}, localStorage = { getItem: k => lager[k] ?? null, setItem(k, v) { lager[k] = String(v); }, removeItem(k) { delete lager[k]; } }; vm.runInContext(kod, vm.createContext({ window, localStorage, console, addEventListener() {}, location: { reload() {} } })); const P = window.SPARNING; window.VARLD = { id: P.varldNu() }; return { P, S: P.ladda({ pengar: 0, hink: [], idx: {}, kombo: {}, uid: 1 }, () => true) }; };
  let { P, S } = start(); assert.deepStrictEqual([S.pengar, S.handlare, ren(S.varldar.norden.handlare)], [7, undefined, { poang: 97, niva: 2, sedd: 2 }]); S.handlare = { poang: 1, niva: 0, sedd: 0 }; P.spara(S); assert.deepStrictEqual(JSON.parse(lager[NYCKEL]).handlare.niva, 2);
  P.bytVarld(S, 'afrika', {}); ({ P, S } = start()); assert.deepStrictEqual([S.pengar, S.handlare], [9, undefined]); P.bytVarld(S, 'norden', {}); ({ P, S } = start()); assert.deepStrictEqual([S.pengar, ren(S.handlare), ren(S.varldar.amazonas.handlare)], [5, { poang: 97, niva: 2, sedd: 2 }, { poang: 1, niva: 0, sedd: 0 }]);
}
for (let i = 0; i < SPEL; i++) { const f = fro; try { spela(); } catch (e) { console.error(`Går sönder med: node test/sparvarldar.js ${f}\n`, e); process.exit(1); } }
console.log(`Det sparade spelet: ${SPEL} slumpade spel med ${STEG} steg var, och varje värld har kvar allt.`);
