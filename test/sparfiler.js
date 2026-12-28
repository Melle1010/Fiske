// Kontrollerar att gamla sparade spel fungerar med den nuvarande koden. Körs innan spelet läggs ut (pages.yml).
//   node test/sparfiler.js
// Går testet sönder: ändra INTE test/sparade-id.json för att få det grönt. Ändringen skulle förstöra spelares sparade spel.
// Nya arter, spön, områden m.m. läggs till i sparade-id.json med: node test/sparfiler.js --lagg-till
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const rot = path.join(__dirname, '..'), fil = path.join(__dirname, 'sparade-id.json');
const las = f => fs.readFileSync(path.join(rot, 'prototyp', f), 'utf8');

const lager = {};
const localStorage = { getItem: k => k in lager ? lager[k] : null, setItem: (k, v) => { lager[k] = String(v); }, removeItem: k => { delete lager[k]; } };
let omladdningar = 0;
const window = {}, ctx = vm.createContext({ window, localStorage, console, addEventListener() {}, location: { reload() { omladdningar++; } } });
for (const f of ['data.js', 'utrustning.js', 'sparning.js', 'saga.js', 'batvarldar.js', 'batstil.js']) vm.runInContext(las(f), ctx);

const app = las('app.js'), U = window.UTRUSTNING, P = window.SPARNING;
const idn = (text, namn) => {
  const m = new RegExp(`const ${namn} = \\[([\\s\\S]*?)\\n\\];`).exec(text);
  assert(m, `Hittar inte listan ${namn}`);
  return [...m[1].matchAll(/\bid: '([^']+)'/g)].map(x => x[1]);
};
const nu = {
  nyckel: [P.NYCKEL],
  arter: window.ARTER.map(a => a.id),
  storlek: idn(app, 'STORLEK'), look: idn(app, 'UTSEENDE'), orig: idn(app, 'URSPRUNG'),
  spo: U.spon.map(x => x.id), bete: U.beten.map(x => x.id), bat: U.batar.map(x => x.id),
  omraden: idn(las('omraden.js'), 'OMR'), saga: window.Saga.FISKAR.map(f => f.id),
  batstil: Object.entries(window.BATSTIL.LISTOR).flatMap(([typ, L]) => L.map(x => typ + '-' + x.id)),
};
// de andra världarna: från den dag en värld släpps (klar: true i varld.js) finns dess fiskar, saker och områden också i sparade spel
for (const [, id] of las('varld.js').matchAll(/\{ id: '(\w+)'[^}]*?klar: true, fran:/g)) {
  const D = {}, c = vm.createContext({ VARLD: { lagg: (_, x) => Object.assign(D, x) }, window: {} }); for (const f of ['arter', 'karta', 'utrustning', 'batar']) vm.runInContext(las(`varldar/${id}/${f}.js`), c);
  nu[id] = [D.arter, D.saga, D.spon, D.beten, D.batar, D.omraden].flatMap(l => l.map(x => x.id));
}

// 1. Allt som någonsin kan finnas i ett sparat spel ska finnas kvar
const forr = fs.existsSync(fil) ? JSON.parse(fs.readFileSync(fil, 'utf8')) : {};
for (const [k, ids] of Object.entries(forr)) {
  const borta = ids.filter(id => !(nu[k] || []).includes(id));
  assert(!borta.length, `Borttaget ur ${k}: ${borta.join(', ')}. Det finns i spelares sparade spel och får inte försvinna.`);
}
if (process.argv.includes('--lagg-till')) fs.writeFileSync(fil, JSON.stringify(nu, null, 1) + '\n');
else for (const k in nu) {
  const nya = nu[k].filter(id => !(forr[k] || []).includes(id));
  assert(!nya.length, `Nytt i ${k}: ${nya.join(', ')}. Kör: node test/sparfiler.js --lagg-till`);
}

// 2. Sparade spel läses rätt
const kand = f => [...nu.arter, ...nu.saga].includes(f.sp) && nu.storlek.includes(f.storlek) && nu.look.includes(f.look) && nu.orig.includes(f.orig);
const start = () => ({ pengar: 0, hink: [], idx: {}, kombo: {}, ljud: true, tur: false, uid: 1 });
const ladda = text => { for (const k in lager) delete lager[k]; if (text !== null) lager[P.NYCKEL] = text; return JSON.parse(JSON.stringify(P.ladda(start(), kand))); };
const fisk = (uid, o) => ({ uid, sp: nu.arter[0], storlek: 'stor', look: 'mork', orig: 'vild', kg: 1.2, pris: 80, t: 1, ...o });
const post = { antal: 1, tyngst: 1.2, bast: 80, forst: 1, storlek: { stor: 1 }, look: { mork: 1 }, orig: { vild: 1 }, bastF: null };

assert.deepStrictEqual(ladda(null), start(), 'nytt spel');
const helt = { ...start(), pengar: 12345, hink: [fisk(3), fisk(4)], idx: { [nu.arter[0]]: post }, kombo: { a: 1 }, uid: 9, ljud: false,
  utr: { ager: ['bambu', 'glasfiber', 'mask', 'majs', 'traeka', 'plast'], spo: 'glasfiber', bete: 'majs', bat: 'plast' },
  omraden: { skogstjarnen: 1 }, akv: [fisk(5)], akvKassa: 12.5, akvTjanat: 7, akvTid: 1000, totKg: 44, batPlats: { x: 12000, y: 14000, h: 1.5 }, profil: { namn: 'SnabbGädda482', tid: 3600.5, start: 1000, id: 'a1b2c3d4e5f6g7h8i9j0' }, fatt: ['gabc123'], egnaEvent: [{ id: 'gabc123', typ: 'tur', procent: 50, till: 5000 }], pokaler: { hemsjon: 1000 }, framtida: { x: 1 } };
assert.deepStrictEqual(ladda(JSON.stringify(helt)), helt, 'ett helt sparat spel ska vara orört');
assert.strictEqual(lager[P.KOPIA], JSON.stringify(helt), 'säkerhetskopia');

let s = ladda(JSON.stringify({ pengar: 50, hink: [fisk(1), { sp: nu.arter[1], pris: 5 }] }));
assert.strictEqual(s.pengar, 50); assert.strictEqual(s.hink.length, 2); assert.strictEqual(s.uid, 3);

s = ladda(JSON.stringify({ ...helt, hink: [fisk(1, { sp: 'okand' }), fisk(2)] }));
assert.strictEqual(s.hink.length, 1); assert.strictEqual(s.undanlagda.length, 1);
s.undanlagda[0].sp = nu.arter[0]; s = ladda(JSON.stringify(s));
assert.strictEqual(s.hink.length, 2, 'undanlagd fisk kommer tillbaka'); assert.strictEqual(s.undanlagda, undefined);

// båtens plats: saknas i gamla spel, och en trasig plats får inte stoppa spelet
s = ladda(JSON.stringify({ ...helt, batPlats: undefined }));
assert.strictEqual(s.batPlats, undefined); assert.strictEqual(s.pengar, 12345);
for (const trasig of [null, 5, 'x', [], {}, { x: 'a', y: 1 }, { x: null, y: null, h: null }]) {
  s = ladda(JSON.stringify({ ...helt, batPlats: trasig }));
  assert.strictEqual(s.batPlats, undefined, 'trasig plats: ' + JSON.stringify(trasig)); assert.strictEqual(s.pengar, 12345);
}
assert.deepStrictEqual(ladda(JSON.stringify({ ...helt, batPlats: { x: 1, y: 2 } })).batPlats, { x: 1, y: 2, h: 0 });

// profilen: saknas i gamla spel, och en trasig profil får inte stoppa spelet
assert.strictEqual(ladda(JSON.stringify({ ...helt, profil: undefined })).profil, undefined);
for (const trasig of [null, 5, 'x', []]) assert.strictEqual(ladda(JSON.stringify({ ...helt, profil: trasig })).profil, undefined, 'trasig profil: ' + JSON.stringify(trasig));
assert.deepStrictEqual(ladda(JSON.stringify({ ...helt, profil: { namn: 7, tid: 'x', start: null } })).profil, {});
assert.deepStrictEqual(ladda(JSON.stringify({ ...helt, profil: { namn: 'Bo', tid: -1, start: 5 } })).profil, { namn: 'Bo', start: 5 });

// sagofiskarna (saga.js): saknas i gamla spel, de fångade och en påbörjad kamp är orörda, och trasigt får inte stoppa spelet
const sagor = { ...helt, hink: [fisk(1, { sp: nu.saga[0], storlek: 'normal', look: 'vanlig', orig: 'vanlig' })], saga: { [nu.saga[0]]: { antal: 1, tyngst: 500, bast: 9000, forst: 5 } }, sagaNu: { id: nu.saga[1], kraft: 2, fro: 'abc' } };
assert.deepStrictEqual(ladda(JSON.stringify(sagor)), sagor); assert(!nu.saga.some(id => nu.arter.includes(id)), 'sagofiskarna har egna id');
for (const trasig of [null, 5, 'x', []]) { s = ladda(JSON.stringify({ ...sagor, saga: trasig, sagaNu: trasig })); assert.deepStrictEqual([s.saga, s.sagaNu, s.pengar], [{}, undefined, 12345], 'trasig saga: ' + JSON.stringify(trasig)); }
assert.deepStrictEqual(ladda(JSON.stringify({ ...sagor, saga: { [nu.saga[0]]: { antal: 'x' }, [nu.saga[1]]: 3 } })).saga, { [nu.saga[0]]: { antal: 0, tyngst: 0, bast: 0, forst: 0 } });

// pokalerna: saknas i gamla spel, och räknas ut från indexet om de är trasiga
assert.strictEqual(ladda(JSON.stringify({ ...helt, pokaler: undefined })).pokaler, undefined);
for (const trasig of [null, 5, 'x', []]) assert.strictEqual(ladda(JSON.stringify({ ...helt, pokaler: trasig })).pokaler, undefined, 'trasiga pokaler: ' + JSON.stringify(trasig));

// båtens utseende (batstil.js): saknas i gamla spel, är orört när det är helt, och trasigt får inte stoppa spelet
const BS = window.BATSTIL, stil = { farg: 'rod', monster: 'rand', flagga: 'sverige', trofeer: ['haj', null, 'rekord'], prylar: ['lykta', 'livboj'] }, malat = { ...helt, batstil: stil, batUpp: { 'trofe-haj': 1, 'flagga-pirat': 0 }, batMott: { haj: 1 } };
assert.deepStrictEqual(ladda(JSON.stringify(malat)), malat); assert.strictEqual(ladda(JSON.stringify(helt)).batstil, undefined);
for (const trasig of [null, 5, 'x', []]) { s = ladda(JSON.stringify({ ...malat, batstil: trasig, batUpp: trasig, batMott: trasig })); assert.deepStrictEqual([s.batstil, s.batUpp, s.batMott, s.pengar], [undefined, undefined, undefined, 12345], 'trasigt utseende: ' + JSON.stringify(trasig)); }
const lika = (a, b, text) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b, text), vanlig = { farg: 'original', monster: 'inget', flagga: 'ingen', flote: 'rodvit', trofeer: [null, null, null], prylar: [] };
for (const trasig of [undefined, null, 5, 'x', [], {}, { farg: 7, monster: 'finnsinte', flagga: null, trofeer: 'haj', prylar: { a: 1 } }, { trofeer: [1, {}, 'xyz'], prylar: [null, 'xyz'] }]) lika(BS.rena(trasig), vanlig, 'trasig stil: ' + JSON.stringify(trasig));
lika(BS.rena(stil), { ...stil, flote: 'rodvit' }, 'en stil från före flötena'); lika(BS.rena({ ...stil, flote: 'gulbla' }), { ...stil, flote: 'gulbla' }); lika(BS.rena({ ...stil, flote: 'finnsinte' }).flote, 'rodvit'); lika(BS.rena({ trofeer: ['haj', 'haj', 'mal', 'stor'] }).trofeer, ['haj', null, 'mal'], 'en trofé kan bara stå på ett ställe'); assert.strictEqual(BS.kod({}), '');
const text = BS.kod(stil, 'karp'); assert.strictEqual(text, 'rod/rand/sverige/haj,,rekord/lykta,livboj/karp'); lika(BS.tolka(text), { ...stil, flote: 'rodvit', art: 'karp' });
const langst = L => L.map(x => x.id).sort((a, b) => b.length - a.length), max = BS.kod({ farg: langst(BS.FARGER)[0], monster: langst(BS.MONSTER)[0], flagga: langst(BS.FLAGGOR)[0], trofeer: ['rekord', ...langst(BS.TROFEER)], prylar: Object.values(BS.PRYLAR.reduce((m, p) => { const k = BS.platsen(p.id); if (!m[k] || p.id.length > m[k].length) m[k] = p.id; return m; }, {})) }, langst([...window.ARTER, ...fs.readdirSync(path.join(rot, 'prototyp/varldar')).filter(v => fs.existsSync(path.join(rot, `prototyp/varldar/${v}/arter.js`))).flatMap(v => [...las(`varldar/${v}/arter.js`).matchAll(/"id": ?"([^"]+)"/g)].map(m => ({ id: m[1] })))])[0]);      // rekordfisken kan vara från vilken värld som helst, och två prylar på samma plats kan inte vara med samtidigt
assert(max.length <= 240 && /^[a-z0-9_,/-]+$/.test(max), 'servern släpper bara igenom stilar på högst 240 tecken (STIL i server/src/register.js): ' + max);
for (const k in malat) for (const L of Object.values(BS.LISTOR)) assert.strictEqual(new Set(L.map(x => x.id)).size, L.length, 'två likadana id');

for (const k in lager) delete lager[k];
lager[P.KOPIA] = JSON.stringify(helt); lager[P.NYCKEL] = '{"pengar":12';
assert.strictEqual(P.ladda(start(), kand).pengar, 12345, 'trasigt spel ersätts av kopian');
assert.strictEqual(lager[P.TRASIG], '{"pengar":12');

// börja om från noll (dashboarden): bara numret, namnet och de mottagna gåvorna följer med, och det gamla spelet går att ta tillbaka precis som det var
{ const start0 = () => { vm.runInContext(las('sparning.js'), ctx); const S = window.SPARNING.ladda(start(), kand); return [window.SPARNING, S]; }, plan = x => JSON.parse(JSON.stringify(x));      // som när spelet laddas om
  for (const k in lager) delete lager[k]; lager[P.NYCKEL] = JSON.stringify(malat); lager['fiske-boss'] = '{"a":1}'; lager['fiske-dagbok'] = '{"ko":[]}';
  let [N, S] = start0(); assert.strictEqual(N.undanlagt(), null); assert.strictEqual(N.taTillbaka(S), true); assert.strictEqual(omladdningar, 0, 'inget att ta tillbaka'); S.fatt = [...S.fatt, 'gnoll01'];
  assert.strictEqual(N.borjaOm(S, true), true); assert.deepStrictEqual([omladdningar, N.last], [1, true]); N.spara(S); assert.deepStrictEqual(JSON.parse(lager[P.NYCKEL]), { fatt: ['gabc123', 'gnoll01'], profil: { id: helt.profil.id, namn: helt.profil.namn } }, 'det gamla skrivs aldrig över det nya'); assert(!('fiske-boss' in lager) && 'fiske-dagbok' in lager);
  [N, S] = start0(); assert.deepStrictEqual(plan(S), { ...start(), fatt: ['gabc123', 'gnoll01'], profil: { id: helt.profil.id, namn: helt.profil.namn } }); assert.strictEqual(JSON.parse(lager[P.KOPIA]).pengar, undefined, 'kopian är också ny'); assert(N.undanlagt().t > 1e12);
  S.pengar = 7; S.fatt = [...S.fatt, 'gater01']; assert.strictEqual(N.taTillbaka(S), true); [N, S] = start0(); assert.deepStrictEqual(plan(S), { ...malat, fatt: ['gabc123', 'gnoll01', 'gater01'] }, 'allt är tillbaka'); assert.strictEqual(lager['fiske-boss'], '{"a":1}'); assert.strictEqual(JSON.parse(N.undanlagt().delar[P.NYCKEL]).pengar, 7);
  assert.strictEqual(N.borjaOm(S, false), true); [N, S] = start0(); assert.deepStrictEqual(plan(S.profil), { id: helt.profil.id });
  // får det inte plats ändras inget
  const fore = { ...lager }, satt = localStorage.setItem; localStorage.setItem = (k, v) => { if (k === N.FORE) throw new Error('fullt'); satt(k, v); }; assert.strictEqual(N.borjaOm(S, true), false); localStorage.setItem = satt; delete fore[P.KOPIA]; assert.deepStrictEqual({ ...lager }, fore); assert.strictEqual(N.last, false);
  // ett annat fönster har spelat vidare: då laddas det spelet först
  lager[P.NYCKEL] = JSON.stringify(helt); const n = omladdningar; assert.strictEqual(N.borjaOm(S, true), false); assert.deepStrictEqual([omladdningar, lager[P.NYCKEL]], [n + 1, JSON.stringify(helt)]); }

console.log('Gamla sparade spel fungerar.', Object.entries(nu).map(([k, v]) => `${k}: ${v.length}`).join(', '));
