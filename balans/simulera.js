// Balans-simulering: hur lång tid tar det att klara hela spelet?
// Läser spelets riktiga tabeller (data.js, app.js, karta.js, utrustning.js, omraden.js, platser.js)
// och låter en "vanlig spelare" fiska, sälja, köpa och låsa upp tills allt är köpt.
// Kör: node balans/simulera.js [antal spelare]   (från repots rot)
//      VARLD=afrika node balans/simulera.js 12   en av de andra världarna, från 0 kronor tills allt är köpt och alla arter fångade (index). BONUS=1.1 = har redan en världspokal
//      BATSAK=300 node balans/simulera.js 12     spelar vidare i 300 timmar och skriver ut när sakerna till båten låses upp (batstil.js)
const fs = require('fs'), path = require('path'), vm = require('vm');
const P = f => fs.readFileSync(path.join(__dirname, '..', 'prototyp', f), 'utf8');
const del = (txt, fran, till) => { const a = txt.indexOf(fran), b = txt.indexOf(till, a); if (a < 0 || b < 0) throw new Error('hittar inte ' + fran); return txt.slice(a, b); };
const ctx = { window: {}, console, matchMedia: () => ({ matches: false }) }; vm.createContext(ctx);
// världen (varld.js). Utan VARLD är det Norden, precis som förut
const VARLD = process.env.VARLD && process.env.VARLD !== 'norden' ? process.env.VARLD : '', TWISTVINST = VARLD ? +(process.env.TWIST || .035) : 0, BONUS = +process.env.BONUS || 1;      // TWISTVINST: så mycket fortare går det i snitt med världens eget påhitt (node twist/balans.mjs, test/twist2.js)
Object.assign(ctx.window, { dispatchEvent() {} }); Object.assign(ctx, { addEventListener() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, Event: class {}, location: { search: '', hostname: '' }, document: { documentElement: { dataset: {} }, write() {}, currentScript: null } });
vm.runInContext(P('varld.js').replace('const nu = hitta(', `const nu = ${JSON.stringify(VARLD)} ? hitta(${JSON.stringify(VARLD)}) : hitta(`), ctx); ctx.VARLD = ctx.window.VARLD;
if (VARLD) { if (ctx.window.VARLD.id !== VARLD) throw new Error('Det finns ingen värld som heter ' + VARLD); for (const f of ['arter', 'karta', 'kustdata', 'utrustning', 'batar', 'varianter', 'bossar']) vm.runInContext(P(`varldar/${VARLD}/${f}.js`), ctx, { filename: f }); ctx.window.VARLD.klar(); }
vm.runInContext(P('data.js'), ctx);
const ARTER = ctx.window.ARTER, SP = Object.fromEntries(ARTER.map(a => [a.id, a]));
const T = vm.runInContext(`(()=>{${del(P('app.js'), 'const ART_RAR', 'const ordinarie')}; return { ART_RAR, STORLEK, UTSEENDE, URSPRUNG, ST, UT, UR }; })()`, ctx);
const K = vm.runInContext(`(()=>{${del(P('karta.js'), 'const VIKT', '// gör om')}; return { VIKT, OMRADEN }; })()`, ctx);
if (process.env.VIKT) Object.assign(K.VIKT, JSON.parse(process.env.VIKT));      // VIKT='{"l":.2}' = prova andra chanser för arterna
ctx.window.OMRADEN = K.OMRADEN; const HEM = K.OMRADEN[0].id;
for (const o of K.OMRADEN) o.lista = Object.entries(o.arter).filter(([id]) => SP[id]).map(([id, r]) => ({ id, r, vikt: K.VIKT[r], art: SP[id] }));
const U = vm.runInContext(`(()=>{${del(P('utrustning.js'), 'const SPON', 'const typer')}; return { SPON, BETEN, BATAR }; })()`, ctx);
const OMR = vm.runInContext(`(()=>{${del(P('omraden.js'), 'const OMR = [', 'const NARA')}; return OMR; })()`, ctx);
// PRISER=fil.json = prova andra priser: { sakens eller områdets id: kr }
if (process.env.PRISER) { const P_ = JSON.parse(fs.readFileSync(process.env.PRISER)); for (const x of [...U.SPON, ...U.BETEN, ...U.BATAR]) if (P_[x.id] !== undefined) x.pris = P_[x.id]; for (const o of OMR) if (P_[o.id] !== undefined) o.kr = P_[o.id]; }
const PL = vm.runInContext(`(()=>{${del(P('platser.js'), 'const NIVAER', 'const TYPER')}; return NIVAER; })()`, ctx);
const AKV = { platser: +(/const PLATSER = (\d+)/.exec(P('akvarium.js'))[1]), ranta: process.env.RANTA ? +process.env.RANTA : +(/const RANTA = ([\d.]+)/.exec(P('akvarium.js'))[1]) };

// vita hajen (haj.js): så ofta kommer den i stället för en fisk och tar en slumpmässig akvariefisk, men aldrig den dyraste. HAJ=0 räknar utan den
const HAJ = process.env.HAJ !== undefined ? +process.env.HAJ : 1 / +(/const CHANS = 1 \/ (\d+)/.exec(P('haj.js'))[1]);
const MORK = process.env.MORK !== undefined ? +process.env.MORK : HAJ && 1 / +(/const MORK_CHANS = 1 \/ (\d+)/.exec(P('haj.js'))[1]);   // den mörka hajen tar alltid den dyraste. MORK=0 räknar utan den
const GULDHAJ = process.env.GULDHAJ !== undefined ? +process.env.GULDHAJ : HAJ && 1 / +(/const GULD_CHANS = 1 \/ (\d+)/.exec(P('haj.js'))[1]);   // guldhajen tar en del av pengarna. GULDHAJ=0 räknar utan den
const GULD_TAR = JSON.parse(/const GULD_TAR = (\[.*?\])/.exec(P('haj.js'))[1].replace(/([[ ])\./g, '$10.'));
const HAJ_TID = 2.7 + 6.9 + 3;   // drillning, hajen och kortet efteråt

// eventen och bossarna kommer av sig själva efter samma schema som i spelet (schema.js). Varje spelare börjar en slumpad dag, och speltiden är klockan
vm.runInContext(P('schema.js'), ctx); vm.runInContext(P('lycka.js'), ctx);
const SCHEMA = ctx.window.SCHEMA, nuI = S => (S.dag * ctx.window.DYGN.MINUTER * 60 + S.t) * 1000;
// bossarna (boss.js): spelaren åker till alla, och de är värda efter leveln och bossens nivå (bossFisk i app.js). BOSS=0 räknar utan dem
const BOSS = process.env.BOSS !== '0';
const BV = vm.runInContext(`(()=>{${del(P('app.js'), 'const BOSS_SNITT', '// etiketterna')}; return { BOSS_SNITT, BOSS_TUR, BOSS_MER, PER_MINUT }; })()`, ctx);
// bossbonusen (bossbonus.js): 20 till 70 % till, alla lika vanliga. BOSSBONUS=0 räknar utan den
const [BB0, BB1] = process.env.BOSSBONUS === '0' ? [0, -1] : /const MINST = (\d+), MEST = (\d+)/.exec(P('bossbonus.js')).slice(1).map(Number), bossbonus = () => 1 + (BB0 + Math.floor(Math.random() * (BB1 - BB0 + 1))) / 100;
const XP = vm.runInContext(`(()=>{${del(P('profil.js'), 'const XP_FISK', 'const omraden')}; return { XP_FISK, XP_ART, XP_KOMBO, XP_OMRADE }; })()`, ctx);
const niva = S => Math.floor((1 + Math.sqrt(1 + (S.xp + (S.omr.size - 1) * XP.XP_OMRADE) * 4 / 25)) / 2);   // leveln, som i profil.js
const kamptid = vm.runInContext(`(()=>{${del(P('app.js'), 'const KAMP', '// ---------- vad en boss')}; return kamptid; })()`, ctx);      // så länge man kämpar med fisken: längre ju mer den är värd
const NIVAER = vm.runInContext('(' + /const NIVAER = (\{.*?\} \})/.exec(P('boss.js'))[1] + ')', ctx);
const BOSSNAMN = VARLD ? Object.keys(ctx.window.VARLD.data.bossar) : ['storgadda', 'jattemal', 'urstor'], BOSSLISTA = BOSSNAMN.map(id => ({ id, omraden: ['a', 'b'] }));      // var de är spelar ingen roll här
const BOSS_TID = n => 60 + 45 * n.ork + 8;    // åka dit, kampen och kortet

// sagofiskarna (saga.js): kommer i stället för en vanlig fisk, värda efter leveln. SAGA=0 räknar utan dem
vm.runInContext(P('saga.js'), ctx);
const SAGOR = ctx.window.Saga, SAGA = process.env.SAGA !== undefined ? +process.env.SAGA : SAGOR.CHANS, SAGA_TID = 26 + 8;    // tre drag och kortet

// kustområdena (kuster.js): så stor del av kasten hamnar i ett (uppmätt med node server/kusttest.mjs), och vad de kan ge. KUST=0 räknar utan dem
ctx.performance = { now: () => 0 }; vm.runInContext(P('kustdata.js'), ctx); vm.runInContext(P('kuster.js'), ctx);
const KUST = process.env.KUST !== undefined ? +process.env.KUST : .043, KUSTER = Object.entries(ctx.window.Kuster.SORTER).map(([id, x]) => ({ id, ...x }));
const kustsort = om => { let r = Math.random() * KUSTER.reduce((s, x) => s + x.vikt * (x.hem.includes(om.id) ? 3 : 1), 0); return KUSTER.find(x => (r -= x.vikt * (x.hem.includes(om.id) ? 3 : 1)) <= 0) || KUSTER[0]; };

// eventen som är framme just nu, som { typ: styrka }: de slumpade och det som en boss lämnade efter sig (slumpat och lamnar i live.js). Har man ingen
// nytta av ett event kommer ett annat i stället. EVENT=0 räknar utan. Medvind räknas inte
const EVENT = process.env.EVENT !== '0', REOR = { batrea: S => S.bat !== U.BATAR.at(-1), sporea: S => S.spo !== U.SPON.at(-1), betesrea: S => S.beten.size < U.BETEN.length, kortrea: S => S.omr.size < K.OMRADEN.length };
REOR.allrea = S => Object.entries(REOR).some(([typ, har]) => typ !== 'allrea' && har(S));
const krockar = (a, b) => a === b || a === 'allrea' && b in REOR || b === 'allrea' && a in REOR;
function handelse(S) {
  if (!EVENT) return {};
  const nu = nuI(S), p = SCHEMA.event(nu), h = {}, gar = r => (!REOR[r.typ] || REOR[r.typ](S)) && !Object.keys(h).some(typ => krockar(typ, r.typ));
  if (nu >= p.start && nu < p.slut) for (const r of p.event) { const v = [r, ...p.reserv].find(gar); if (v) h[v.typ] = v.procent / 100; }
  const l = S.lamnat; if (l && S.t < l.slut) h[l.typ] = Math.max(h[l.typ] || 0, l.procent / 100);
  return h;
}
// på en guldrush ligger det guldplatser vid ungefär var tredje strand (guldrush i platser.js): så stor del av kasten hamnar där, och så många sekunder går åt till att åka mellan dem
const RUSH = { guld: .7, diamant: .1, akning: 2.5 };
const medEvent = (pl, e) => { const r = e.guldrush && pl === PL.vanlig ? Math.random() : 1, p = r < RUSH.diamant ? PL.diamant : r < RUSH.diamant + RUSH.guld ? PL.guld : pl, x = v => 1 + (v || 0);
  return { ...p, eget: p !== PL.vanlig, tur: p.tur * x(e.extratur), storlek: p.storlek * x(e.storfisk), napp: p.napp * x(e.napp), art: x(e.arttur), nyart: x(e.nyaarter), variant: x(e.varianter), bonus: x(e.stjarnfall), pris: x(e.fiskpris) }; };
const lycka = e => e.lyckopris ? 1 + ctx.window.Lycka.bonus(e.lyckopris) : 1;      // varje fisk får sin egen bonus (lycka.js)
const rea = (e, kat) => 1 - (e.allrea || e[kat] || 0);

// dygnet (dygn.js): arterna är olika vanliga olika tider. DYGN=0 räknar utan det
vm.runInContext(P('dygn.js'), ctx);
const DYGN = process.env.DYGN === '0' ? null : ctx.window.DYGN;

// pokalerna (samlingar.js): så mycket mer är alla fiskar värda för varje sjö där alla arter är fångade. POKAL=0 räknar utan dem
const POKAL = process.env.POKAL !== undefined ? +process.env.POKAL : +(/const BONUS = ([\d.]+)/.exec(P('samlingar.js'))[1]);
const pokalbonus = S => (1 + POKAL * Object.keys(S.pokaler).length) * BONUS;
// utrustningen (utrustningsbonus.js): så mycket mer är alla fiskar värda för varje spö, bete och båt man har köpt. UTRBONUS=0 räknar utan det, och UTRFORE=83 = så många saker har man redan köpt i andra världar
const UTRBONUS = process.env.UTRBONUS !== undefined ? +process.env.UTRBONUS : +(/const BONUS = ([\d.]+)/.exec(P('utrustningsbonus.js'))[1]), UTRFORE = +process.env.UTRFORE || 0;
const utrbonus = S => 1 + UTRBONUS * (UTRFORE + U.SPON.indexOf(S.spo) + S.beten.size - 1 + U.BATAR.indexOf(S.bat));
// skyddet mot otur i de andra världarna: har man fiskat länge utan en ny art blir de som saknas vanligare (otur i app.js)
const TORKA = process.env.TORKA ? JSON.parse(process.env.TORKA) : ctx.window.VARLD.data.torka || [160, 26];

// områdena med eget vatten (platsbonus.js): så mycket mer är fiskarna värda på en guld- eller diamantplats och i ett kustområde. PLATSBONUS=0 räknar utan det
const PLATSBONUS = process.env.PLATSBONUS !== undefined ? +process.env.PLATSBONUS : +(/const BONUS = ([\d.]+)/.exec(P('platsbonus.js'))[1]);
// första gången man fångar en art (artbonus.js): så mycket mer är den fisken värd. NYART=0 räknar utan det
const NYART = process.env.NYART !== undefined ? +process.env.NYART : +(/const BONUS = ([\d.]+)/.exec(P('artbonus.js'))[1]);
// flera bonusar på samma fisk (summabonus.js): så mycket mer av grundpriset för varje bonus, när de är två eller fler. IHOP=0 räknar utan det
const IHOP = process.env.IHOP !== undefined ? +process.env.IHOP : +(/const PER = ([\d.]+)/.exec(P('summabonus.js'))[1]);
const sammanlagt = (delar, utr) => { const n = delar.filter(x => x > 1).length; return delar.reduce((a, b) => a * b, utr) + (n > 1 ? (n + (utr > 1)) * IHOP : 0); };      // utr = utrustningen. Den räknas med, men får dem inte att läggas ihop
// regnet (vader.js): så mycket mer är fiskarna värda medan det regnar (regnbonus.js). Speltiden är spelets klocka, från en slumpad dag. REGN=0 räknar utan det
vm.runInContext(P('vader.js'), ctx);
const REGN = process.env.REGN !== undefined ? +process.env.REGN : +(/const BONUS = ([\d.]+)/.exec(P('regnbonus.js'))[1]), SYNS = +(/const SYNS = ([\d.]+)/.exec(P('vader.js'))[1]);
const regnbonus = S => { if (handelse(S).regn) return 1 + REGN; const m = S.t / 60 + S.dag * ctx.window.DYGN.MINUTER, dag = Math.floor(m / ctx.window.DYGN.MINUTER); return 1 + (ctx.window.VADER.regnVid(dag, m - dag * ctx.window.DYGN.MINUTER) > SYNS ? REGN : 0); };

// sakerna till båtens utseende (batstil.js). Den som spelar köper en sak när den kostar högst en femtedel av nästa uppgradering, eller när allt annat är köpt.
// BATSAK=0 räknar utan dem, och BATSAK=timmar spelar vidare så länge
// Varje annan värld har egna saker (batvarldar.js), och de räknas när VARLD är satt
vm.runInContext(P('batvarldar.js'), ctx); vm.runInContext(P('batstil.js'), ctx);
const BATSTIL = process.env.BATSAK === '0' ? null : ctx.window.BATSTIL, VIDARE = +process.env.BATSAK || 0;
const BATSAKER = BATSTIL ? Object.entries(BATSTIL.LISTOR).flatMap(([typ, l]) => l.filter(x => x.krav && (x.varld || '') === VARLD).map(x => ({ id: typ + '-' + x.id, namn: x.namn, krav: x.krav, text: BATSTIL.sakText(x) }))) : [];
const siffror = S => ({
  antal: S.fangade, arter: S.arter.size, vikt: S.vikt, kg: S.kg, level: niva(S), mott: id => S.mott[id] || 0, kuster: Object.keys(S.mott).filter(k => k.startsWith('kust-')).length, fisk: id => S.perArt[id] || 0, saga: id => S.sagoarter[id] || 0,
  med: (typ, id) => (S.med[typ + id] || new Set()).size, omrade: id => S.omr.has(id), sjo: id => { const l = K.OMRADEN.find(o => o.id === id).lista; return [l.filter(x => S.arter.has(x.id)).length, l.length]; },
  pokaler: () => [Object.keys(S.pokaler).length, K.OMRADEN.length], allt: () => [S.klart === undefined ? 0 : 1, 1], varld: () => [S.arter.size, ARTER.length],
});
function batsaker(S, nasta) {
  if (S.batN === S.batsaker.length) return; const D = siffror(S);
  S.batsaker = S.batsaker.filter(x => {
    if (x.krav[0] === 'kop') { if (S.kr < x.krav[1] || x.krav[2] && S.klart === undefined || S.klart === undefined && x.krav[1] > nasta / 5) return true; S.kr -= x.krav[1]; S.batKr = (S.batKr || 0) + x.krav[1]; }
    else { const [nu, mal] = BATSTIL.framsteg(x.krav, D); if (nu < mal) return true; }
    S.batTid[x.id] = S.t / 3600; return false;
  });
}

// så mycket ovanligare är det fina i början (sallsynt.js). GAMMAL=1 räknar med chanserna som gamla sparade spel har
vm.runInContext(P('sallsynt.js'), ctx);
const SALL = ctx.window.Sallsynt, GAMMAL = !!process.env.GAMMAL, SU = { spon: U.SPON, beten: U.BETEN };
if (process.env.BORJAN) Object.assign(SALL.BORJAN, JSON.parse(process.env.BORJAN));      // prova andra tal utan att ändra i filen
if (process.env.OTUR === '0') SALL.OTUR.fran = Infinity;
const chansCache = new Map(), chansFor = (spo, bete) => { const k = spo.id + bete.id; if (!chansCache.has(k)) chansCache.set(k, SALL.chans(spo.sallsynt * (bete.sallsynt || 1), GAMMAL, SU)); return chansCache.get(k); };

// fiskhandlaren (bytesregler.js): spelaren går till honom när han har vilat klart och det ligger så här många fiskar i hinken, eller när fiskarna räcker till
// nästa köp. BYTE=0 räknar utan honom. BYTE_ALLT=1 sparar fiskarna i hinken till nästa byte, i stället för att sälja dem när det är tio och efter ett byte
vm.runInContext(process.env.EGEN ? P('bytesregler.js').replace(/const EGEN = [\d.]+/, 'const EGEN = ' + process.env.EGEN) : P('bytesregler.js'), ctx);      // EGEN=1 provar ett annat värde på hans egna fiskar
if (process.env.BYTE_FINA) Object.assign(ctx.window.Bytesregler.FINA, JSON.parse(process.env.BYTE_FINA));      // {"chans":0} = inga legendariska, {"chans":1,"antal":24} = hur många som helst
if (process.env.NIVAER === '0') for (const x of ctx.window.Bytesregler.NIVAER) x.fran = Infinity;      // NIVAER=0: han går aldrig upp i nivå
if (process.env.PASLAG) ctx.window.Bytesregler.PASLAG.splice(0, 9, ...JSON.parse(process.env.PASLAG));      // prova andra påslag: [[2,0],[8,0.1],[24,0.2]]
const KEDJA = +process.env.KEDJA || 0;      // KEDJA=6: byter sig uppåt i kedja. Fisken från honom ligger kvar i hinken och byts om, tills den är värd sex gånger mer än den billigaste i akvariet
const BYTE = process.env.BYTE !== undefined ? +process.env.BYTE : 10, BYTE_ALLT = !!process.env.BYTE_ALLT, BYTE_TID = +(process.env.BYTE_TID || 9) + 3, BR = ctx.window.Bytesregler;      // animationen (ungefär 15 s utan tryck, 3 till 6 med) och att öppna Hinken
const nivaFor = f => { const st = T.ST[f.storlek], ut = T.UT[f.look], ur = T.UR[f.orig], m = (st.m > 1 ? st.m : 1) * ut.m * ur.m, har = x => st.r === x || ut.r === x || ur.r === x; let n = m < 1.5 ? 0 : m < 3 ? 1 : m < 6 ? 2 : m < 15 ? 3 : m < 60 ? 4 : m < 500 ? 5 : 6; if (har('omojlig')) n = 6; else if (har('legend')) n = Math.max(n, 5); else if (har('episk')) n = Math.max(n, 4); return Math.max(n, SP[f.sp].r === 'l' ? 4 : SP[f.sp].r === 'm' ? 2 : 0); };
const BH = { niva: f => f.n, saga: () => false, namn: f => f.sp }, utbud = new Map();      // utbudet räknas bara ut en gång per uppsättning öppna sjöar
const utbudFor = omr => { const oppna = K.OMRADEN.filter(o => omr.has(o.id)), k = oppna.map(o => o.id).join(); if (!utbud.has(k)) utbud.set(k, BR.utbud(oppna, SP, T, nivaFor, ctx.window.OVANLIG)); return utbud.get(k); };
function byte(hink, omr, lattare, kungar, niva) {
  const val = BR.valj(hink, BH, niva), { tagna } = val, f = BR.fisk(tagna, val, utbudFor(omr), BH, lattare * BR.NIVAER[niva].finare, sp => kungar.has(sp));
  return { tagna, tur: val.tur, ny: { ...f, kombo: [f.sp, f.storlek, f.look, f.orig].join(), kg: (SP[f.sp].min + (SP[f.sp].max - SP[f.sp].min) * Math.pow(Math.random(), 1.6)) * T.ST[f.storlek].m, n: nivaFor(f), byte: 1 } };
}

// ---------- samma fångstlogik som app.js rollCatch/skapaFisk/niva ----------
function valj(lista, nyckel, faktor) {
  const v = lista.map(x => Math.max(0, x[nyckel] * faktor(x))); let r = Math.random() * v.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lista.length; i++) { r -= v[i]; if (r <= 0) return lista[i]; } return lista[lista.length - 1];
}
// bonusvarianterna (chans) lottas för sig, som valjModif i app.js
const modif = (lista, faktor, tur, bonus = 1) => { const b = lista.find(x => x.chans); return b && !process.env.UTAN_BONUS && Math.random() < b.chans * bonus * Math.sqrt(Math.max(1, tur)) ? b : valj(lista, 'p', faktor); };
function fanga(om, spo, bete, plats, arter, tid = DYGN ? DYGN.tidVid(Math.random() * 1e9) : 0, otur = 0) {
  const chans = chansFor(spo, bete), tur = spo.sallsynt * (bete.sallsynt || 1) * (plats.tur || 1) * SALL.otur(otur), sall = x => x.r && x.r !== 'vanlig' ? tur * chans(x.r) : 1;
  const bv = DYGN ? DYGN.vikt(om.lista, tid) : () => 1, urT = id => DYGN ? DYGN.ursprung(id, tid) : 1;
  const kand = om.lista.map(x => ({ id: x.id, p: x.vikt * bv(x.id), r: x.r === 'v' ? 'vanlig' : x.r }));
  const mer = (vad, x) => x.r && x.r !== 'vanlig' ? plats[vad] || 1 : 1, variant = x => sall(x) * mer('variant', x);
  const art = valj(kand, 'p', x => sall(x) * mer('art', x) * (arter && !arter.has(x.id) ? plats.nyart || 1 : 1)), stor = spo.storlek * (bete.storlek || 1) * (plats.storlek || 1);
  // lyft i app.js: i ett kustområde får fisken ibland områdets egenskap, om den är finare
  const kust = Math.random() < KUST && kustsort(om), lyft = (grupp, lista, nu, f) => { if (!kust || kust.grupp !== grupp) return nu; const kan = lista.filter(x => kust.ger.includes(x.id)); if (Math.random() >= kust.andel * Math.sqrt(chans(kan[0].r))) return nu; const ny = valj(kan, 'p', f); return ny.m > nu.m ? ny : nu; };
  const storre = x => sall(x) * (x.m > 1 ? stor : x.m < 1 ? 1 / stor : 1), st = lyft('storlek', T.STORLEK, modif(T.STORLEK, storre, tur, plats.bonus), storre);
  const ut = lyft('look', T.UTSEENDE, modif(T.UTSEENDE, variant, tur, plats.bonus), variant), ur = lyft('orig', T.URSPRUNG, modif(T.URSPRUNG, x => variant(x) * urT(x.id), tur, plats.bonus), variant);
  const sp = SP[art.id], r = Math.pow(Math.random(), 1.6);
  const pris = Math.max(1, Math.round(T.ART_RAR[sp.r].p * (0.6 + 0.8 * r) * st.m * ut.m * ur.m * (om.varde || 1) * (plats.pris || 1)));
  const m = (st.m > 1 ? st.m : 1) * ut.m * ur.m;
  let n = m < 1.5 ? 0 : m < 3 ? 1 : m < 6 ? 2 : m < 15 ? 3 : m < 60 ? 4 : m < 500 ? 5 : 6;
  const har = x => st.r === x || ut.r === x || ur.r === x; if (har('omojlig')) n = 6; else if (har('legend')) n = Math.max(n, 5); else if (har('episk')) n = Math.max(n, 4);
  n = Math.max(n, sp.r === 'l' ? 4 : sp.r === 'm' ? 2 : 0);
  return { sp: art.id, kg: (sp.min + (sp.max - sp.min) * r) * st.m, look: ut.id, orig: ur.id, kust: kust && kust.id, natt: DYGN && (tid >= DYGN.SOLNER || tid < DYGN.SOLUPP), kombo: [art.id, st.id, ut.id, ur.id].join(), pris, n, bonus: !!(st.chans || ut.chans || ur.chans) };
}
const antalFiskar = (spo, bete) => { let n = 1; const f = spo.fler; if (!f) return 1; while (n < f.max && Math.random() < f.chans + (bete.fler || 0)) n++; return n; };
// andel av kasten på guld- och diamantplatser (platser.js): en vanlig spelare åker till ringarna när de dyker upp. node server/platstest.mjs mäter den
const ANDEL = { guld: +(process.env.GULD || .051), diamant: +(process.env.DIAMANT || .013) };
const slumpPlats = () => { const r = Math.random(); return r < ANDEL.diamant ? PL.diamant : r < ANDEL.diamant + ANDEL.guld ? PL.guld : PL.vanlig; };
// sekunder för ett kast: sikta + kasta + vänta + reagera + drill + siluett + kort(en per fisk)
const KORT = [2.6, 2.8, 3.2, 3.6, 5.2, 6.2, 7.5];
function kastTid(spo, plats, fiskar, bete) {
  const vanta = (2.5 + Math.random() * 4.5) / ((1 / spo.napp) * (1 / ((bete && bete.napp) || 1)) * (plats.napp || 1));
  return .7 + .55 + vanta + .9 + kamptid(fiskar.reduce((s, f) => s + f.pris, 0)) + 2 + fiskar.reduce((s, f) => s + KORT[f.n] + (f.n >= 4 ? 1.6 : 0), 0);
}
// väntevärde kr per sekund för en kombination (Monte Carlo, cachat)
const evCache = new Map();
function ev(om, spo, bete) {
  const k = om.id + spo.id + bete.id; if (evCache.has(k)) return evCache.get(k);
  let kr = 0, tid = 0; for (let i = 0; i < (VARLD ? 1500 : 4000); i++) { const pl = slumpPlats(), fs_ = Array.from({ length: antalFiskar(spo, bete) }, () => fanga(om, spo, bete, pl)); kr += fs_.reduce((s, f) => s + f.pris, 0); tid += kastTid(spo, pl, fs_, bete); }
  const v = kr / tid; evCache.set(k, v); return v;
}

const N = +process.argv[2] || 5, FIL = process.env.FIL;      // FIL=namn.json sparar allt som spelarna fångade, köpte och tjänade
function spela(utskrift) {
  const S = { kr: 0, t: 0, arter: new Set(), kombon: new Set(), xp: 0, spo: U.SPON[0], bat: U.BATAR[0], tagna: new Set(), beten: new Set([U.BETEN[0].id]), omr: new Set([HEM]), akv: [], logg: [], pokaler: {}, fangade: 0, vikt: 0, kg: 0, mott: {}, perArt: {}, sagoarter: {}, med: {}, batsaker: BATSAKER, batTid: {}, fisk: [], artTid: [], hink: [], bytLista: [], handlarNiva: [] };
  S.dag = Math.random() * 1e5 | 0;      // dagen i spelets klocka när man börjar, för regnet
  const OMRK = id => K.OMRADEN.find(o => o.id === id);
  const SPILL = 1.15;   // en vanlig spelare är inte perfekt: menyer, åka runt, titta på index
  let plats = slumpPlats(), platsTid = 0, kast = 0;
  const mott = (...l) => { for (const x of l) S.mott[x] = (S.mott[x] || 0) + 1; };
  const kopt = (namn) => { S.logg.push([S.t / 3600, namn]); };
  const register = f => {
    if (!S.arter.has(f.sp)) S.xp += XP.XP_ART; if (!S.kombon.has(f.kombo)) S.xp += XP.XP_KOMBO; S.xp += XP.XP_FISK[SP[f.sp].r]; S.kombon.add(f.kombo);
    S.fangade++; S.vikt += f.kg; S.kg = Math.max(S.kg, f.kg); S.perArt[f.sp] = (S.perArt[f.sp] || 0) + 1; for (const [typ, id] of [['look', f.look], ['orig', f.orig]]) (S.med[typ + id] ||= new Set()).add(f.sp);
    if (!S.arter.has(f.sp)) S.artTid.push(+(S.t / 3600).toFixed(3)); S.arter.add(f.sp); if (f.bonus) S.bonus = (S.bonus || 0) + 1;
  };
  const salj = f => { if (BYTE) S.hink.push({ ...f, t: S.t }); else S.kr += f.pris; };
  // akvariet: behåll de värdefullaste, sälj resten
  const undan = (f, bort) => { if (S.akv.length < AKV.platser) S.akv.push(f.pris); else { const min = Math.min(...S.akv); if (f.pris > 3 * min) { S.akv[S.akv.indexOf(min)] = f.pris; S.kr += min; } else bort(f); } };
  const vilat = () => S.bytt === undefined || (S.t - S.bytt) * 1000 >= S.bytVila;
  function besok() {
    const H = BR.handlare(S); if (BR.uppgang(H)) S.handlarNiva.push(S.t / 3600);
    const { tagna, ny, tur } = byte(S.hink, S.omr, GAMMAL ? 1 : BR.START + (1 - BR.START) * SALL.framsteg(S.spo.sallsynt * (U.BETEN[S.beten.size - 1].sallsynt || 1), SU), S.med.origkunglig || new Set(), H.niva), summa = tagna.reduce((s, f) => s + f.pris, 0), pokal = pokalbonus(S), utr = utrbonus(S);
    if (!S.arter.has(ny.sp)) ny.handlarpris = ny.pris, ny.pris *= sammanlagt([pokal, 1 + NYART], utr) / (pokal * utr);      // pokalerna och utrustningen finns redan i priset, men en ny art gör fisken mer värd (byte.js). handlarpris = det han räknar med om han tar tillbaka den
    S.bytt = S.t; S.bytVila = BR.vila(summa, BV.PER_MINUT(niva(S))); H.poang += BR.poang(BR.vila(summa * BR.farskt(tagna), BV.PER_MINUT(niva(S)))); S.t += (BYTE_TID + KORT[ny.n]) * SPILL; register(ny); S.byten = (S.byten || 0) + 1; S.byteKr = (S.byteKr || 0) + ny.pris - summa; S.bytSumma = (S.bytSumma || 0) + summa; S.bytLista.push([S.t / 3600, Math.max(...tagna.map(f => f.n)), ny.n, tagna.length, ny.pris / summa, S.bytVila / 1000, tur]); if (FIL) S.fisk.push([+(S.t / 3600).toFixed(4), ny.n, U.SPON.indexOf(S.spo), ny.pris, tagna.length, Math.max(...tagna.map(f => f.n))]);
    S.hink = S.hink.filter(f => !tagna.includes(f));
    if (KEDJA && S.akv.length >= AKV.platser && ny.pris <= KEDJA * Math.min(...S.akv)) { if (!BYTE_ALLT) tom(); S.hink.push({ ...ny, t: S.t }); } else { undan(ny, f => S.kr += f.pris); if (!BYTE_ALLT) tom(); }
  }
  const tom = () => { for (const f of S.hink) S.kr += f.pris; S.hink = []; };
  while (true) {
    // köp det billigaste man har råd med (spö, båt, bete, fiskekort)
    const val = [], hand = handelse(S);
    const nSpo = U.SPON[U.SPON.indexOf(S.spo) + 1]; if (nSpo) val.push({ pris: nSpo.pris * rea(hand, 'sporea'), namn: nSpo.namn, gor: () => S.spo = nSpo });
    const nBat = U.BATAR[U.BATAR.indexOf(S.bat) + 1]; if (nBat) val.push({ pris: nBat.pris * rea(hand, 'batrea'), namn: nBat.namn, gor: () => S.bat = nBat });
    const nBete = U.BETEN.find(b => !S.beten.has(b.id)); if (nBete) val.push({ pris: nBete.pris * rea(hand, 'betesrea'), namn: nBete.namn, gor: () => S.beten.add(nBete.id) });   // låst: bara nästa bete
    for (const o of OMR) if (o.arter && !S.omr.has(o.id) && S.omr.has(o.fran) && S.arter.size >= o.arter && (!o.bat || U.BATAR.indexOf(S.bat) >= U.BATAR.findIndex(b => b.id === o.bat)))
      val.push({ pris: o.kr * rea(hand, 'kortrea'), namn: 'Fiskekort ' + o.namn, gor: () => S.omr.add(o.id) });
    if (!val.length && !OMR.some(o => o.arter && !S.omr.has(o.id))) { S.klart ??= S.t; if (S.t >= VIDARE * 3600 && (!VARLD || process.env.BARAKOP || S.arter.size >= ARTER.length || S.t > 900 * 3600)) break; }
    val.sort((a, b) => a.pris - b.pris);
    if (val.length && S.kr >= val[0].pris) { S.kr -= val[0].pris; val[0].gor(); kopt(val[0].namn); continue; }
    if (BYTE && S.hink.length) {
      const racker = val.length && S.kr + S.hink.reduce((s, f) => s + f.pris, 0) >= val[0].pris;
      if (vilat() && S.hink.length >= BR.MINST && (S.hink.length >= BYTE || racker)) { besok(); continue; }
      if (racker || !BYTE_ALLT && S.hink.length >= BYTE) { tom(); continue; }
    }
    if (kast % 20 === 0) batsaker(S, val.length ? val[0].pris : Infinity);
    if (S.klart === undefined && S.t > (VARLD ? 900 : 200) * 3600) { S.logg.push([999, 'fastnade']); break; }
    // fiska där det ger mest, men nya arter lockar också (index-krav): blanda in nya områden
    const blockerad = OMR.some(o => o.arter && !S.omr.has(o.id) && S.omr.has(o.fran) && S.arter.size < o.arter);
    let bast = null;
    for (const id of S.omr) { const om = OMRK(id), nya = om.lista.reduce((n, x) => n + !S.arter.has(x.id), 0); for (const bid of VARLD ? [[...S.beten].pop()] : S.beten) { const b = U.BETEN.find(x => x.id === bid);
      let v = ev(om, S.spo, b); v *= 1 + Math.min(blockerad ? 3 : .6, nya * (blockerad ? .3 : .04)); if (VARLD && nya && S.torka > 500) v *= 1 + (S.torka - 500) / 300;      // har det inte kommit någon ny art på länge åker man dit det finns några kvar
      if (S.klart !== undefined && nya) v *= 100 / nya;      // när allt är köpt fiskar man där det finns arter kvar, först där det är minst kvar

      if (!bast || v > bast.v) bast = { v, om, b }; } }
    if (bast.om.id !== S.omHar) { S.t += 60 / S.bat.fart; S.omHar = bast.om.id; }   // åka dit
    if ((platsTid -= 1) <= 0) { plats = slumpPlats(); platsTid = 25; }
    const nu = nuI(S), framme = BOSS && SCHEMA.bossar(nu, BOSSLISTA).find(b => b.start < nu && !S.tagna.has(b.fro) && nu + BOSS_TID(NIVAER[b.niva]) * 1000 < b.slut);
    if (framme) {
      const n = NIVAER[framme.niva], pris = BV.BOSS_SNITT(niva(S)) * BV.BOSS_TUR(Math.random) * n.varde * BV.BOSS_MER * bossbonus() * pokalbonus(S) * utrbonus(S) * regnbonus(S) * (1 + (hand.fiskpris || 0)) * lycka(hand); S.tagna.add(framme.fro); S.bossar = (S.bossar || 0) + 1; mott(framme.boss); S.fangade++; S.bossKr = (S.bossKr || 0) + pris; S.t += BOSS_TID(n) * SPILL; S.omHar = '';
      const b = SCHEMA.bonus(framme.fro + Math.random()); if (b) { S.lamnat = { ...b.event[0], slut: S.t + b.minuter * 60 }; S.bonusar = (S.bonusar || 0) + 1; }      // den lämnar något efter sig ibland
      if (S.akv.length < AKV.platser) S.akv.push(pris); else { const min = Math.min(...S.akv); if (pris > 3 * min) { S.akv[S.akv.indexOf(min)] = pris; S.kr += min; } else S.kr += pris; }
      continue;
    }
    if (Math.random() < SAGA * (1 + (handelse(S).sagofiske || 0))) {
      const vem = SAGOR.FISKAR[Math.random() * SAGOR.FISKAR.length | 0].id; const pris = BV.BOSS_SNITT(niva(S)) * SAGOR.VARDE * (.7 + .6 * Math.random()) * pokalbonus(S) * utrbonus(S) * regnbonus(S) * (S.sagoarter[vem] ? 1 : 1 + NYART); S.sagor = (S.sagor || 0) + 1; S.fangade++; S.sagoarter[vem] = (S.sagoarter[vem] || 0) + 1; S.sagaKr = (S.sagaKr || 0) + pris; S.xp += XP.XP_FISK.l + (S.sagor <= SAGOR.FISKAR.length ? XP.XP_ART : 0); S.t += (2.5 + Math.random() * 4.5 + 2.2 + SAGA_TID) * SPILL;
      if (S.akv.length < AKV.platser) S.akv.push(pris); else { const min = Math.min(...S.akv); if (pris > 3 * min) { S.akv[S.akv.indexOf(min)] = pris; S.kr += min; } else S.kr += pris; }
      continue;
    }
    const lott = hand.hajfri || hand.autofiske ? 1 : Math.random();
    if (lott < MORK) {
      S.morka = (S.morka || 0) + 1; mott('haj', 'mork'); S.t += (2.5 + Math.random() * 4.5 + 2.2 + HAJ_TID) * SPILL;
      if (S.akv.length) { const [f] = S.akv.splice(S.akv.indexOf(Math.max(...S.akv)), 1); S.morkKr = (S.morkKr || 0) + f; }
      continue;
    }
    if (lott < MORK + HAJ) {
      S.hajar = (S.hajar || 0) + 1; mott('haj'); S.t += (2.5 + Math.random() * 4.5 + 2.2 + HAJ_TID) * SPILL;
      if (S.akv.length > 1) {
        const dyrast = S.akv.indexOf(Math.max(...S.akv)); let i = Math.random() * (S.akv.length - 1) | 0; if (i >= dyrast) i++;
        const [f] = S.akv.splice(i, 1); S.hajKr = (S.hajKr || 0) + f; S.hajMax = Math.max(S.hajMax || 0, f);
      }
      continue;
    }
    if (lott < MORK + HAJ + GULDHAJ) {
      S.guldhajar = (S.guldhajar || 0) + 1; mott('haj', 'guldhaj'); S.t += (2.5 + Math.random() * 4.5 + 2.2 + HAJ_TID) * SPILL;
      const tog = S.kr * (GULD_TAR[0] + Math.random() * (GULD_TAR[1] - GULD_TAR[0])); S.kr -= tog; S.guldKr = (S.guldKr || 0) + tog;
      continue;
    }
    const har = medEvent(plats, hand); if (VARLD) har.nyart = (har.nyart || 1) * (1 + Math.max(0, (S.torka || 0) - TORKA[0]) / TORKA[1]); const antal = antalFiskar(S.spo, bast.b), fiskar = Array.from({ length: hand.flerfisk ? Math.max(antal, Math.min(5, antal + Math.floor(hand.flerfisk + Math.random()))) : antal }, () => fanga(bast.om, S.spo, bast.b, har, S.arter, DYGN ? DYGN.tidVid(S.t * 1000) : 0, S.otur));
    const nyss = new Set(), forsta = f => !S.arter.has(f.sp) && !nyss.has(f.sp) && nyss.add(f.sp) ? 1 + NYART : 1;
    for (const f of fiskar) f.pris = Math.round(f.pris * sammanlagt([pokalbonus(S), forsta(f), f.kust || har.eget ? 1 + PLATSBONUS : 1, lycka(hand), regnbonus(S)], utrbonus(S)));
    const dt = (kastTid(S.spo, har, fiskar, bast.b) + (hand.guldrush ? RUSH.akning : 0)) * SPILL / (1 + TWISTVINST), hade = S.arter.size; S.t += dt; kast++;
    for (const f of fiskar) {
      S.otur = f.n >= 2 ? 0 : (S.otur || 0) + 1; if (FIL) S.fisk.push([+(S.t / 3600).toFixed(4), f.n, U.SPON.indexOf(S.spo), f.pris]);
      register(f); if (f.natt) mott('natt'); if (f.kust && Math.random() < 1 / 4.5) mott('kust-' + f.kust);      // ett område räcker till 3–6 fångster
      undan(f, salj);
      S.salj = (S.salj || 0) + f.pris;
    }
    S.torka = S.arter.size > hade ? 0 : (S.torka || 0) + 1;
    for (const o of K.OMRADEN) if (!S.pokaler[o.id] && o.lista.every(x => S.arter.has(x.id))) S.pokaler[o.id] = S.t / 3600;
    const ak = S.akv.reduce((a, b) => a + b, 0) * AKV.ranta * dt / 60 * (1 + (hand.akvarium || 0)); S.kr += ak; S.akvTot = (S.akvTot || 0) + ak;
  }
  S.kast = kast;
  return S;
}
const res = [];
for (let i = 0; i < N; i++) res.push(spela());
if (FIL) fs.writeFileSync(FIL, JSON.stringify(res.map(r => ({ klart: r.klart === undefined ? null : r.klart / 3600, kop: r.logg, fisk: r.fisk, arter: r.artTid, pokaler: r.pokaler, level: niva(r) }))));
if (BYTE) {
  const sum = f => res.reduce((s, x) => s + f(x), 0), alla = res.flatMap(x => x.bytLista), del = f => Math.round(100 * alla.filter(f).length / alla.length) + ' %';
  console.log('Byten per spelare:', Math.round(sum(x => x.byten || 0) / N), ' gav', Math.round(sum(x => x.byteKr || 0) / N), 'kr mer än fiskarna han tog, i snitt', (alla.reduce((s, x) => s + x[4], 0) / alla.length).toFixed(3), 'gånger värdet');
  for (let i = 0; i < BR.NIVAER.length - 1; i++) { const l = res.map(x => x.handlarNiva[i] || 999).sort((a, b) => a - b); console.log(`  fiskhandlaren nivå ${i + 1}: efter`, l[N >> 1].toFixed(1), 'h i median,', l.filter(x => x < 999).length, 'av', N, 'spelare'); }
  console.log('  poäng när allt är köpt:', Math.round(sum(x => x.handlare ? x.handlare.poang : 0) / N));
  const vilor = alla.map(x => x[5]).sort((a, b) => a - b); console.log('  vila (s): var tionde högst', vilor[vilor.length * .1 | 0], ' median', vilor[vilor.length >> 1], ' hela två minuterna:', del(x => x[5] >= 120));
  console.log('  fynd:', del(x => x[6] === 'fynd'), ' skatter:', (100 * alla.filter(x => x[6] === 'skatt').length / alla.length).toFixed(1) + ' %', ' första skatten efter (h, median):', res.map(x => (x.bytLista.find(b => b[6] === 'skatt') || [999])[0]).sort((a, b) => a - b)[N >> 1].toFixed(1));
  console.log('  värd mindre:', del(x => x[4] < 1), ' finare nivå än den finaste han tog:', del(x => x[2] > x[1]), ' samma:', del(x => x[2] === x[1]), ' legendariska:', del(x => x[2] >= 5), ' första legendariska från honom efter (h, median):', res.map(x => (x.bytLista.find(b => b[2] >= 5) || [999])[0]).sort((a, b) => a - b)[N >> 1].toFixed(1));
}
const tider = res.map(r => (r.klart ?? r.t) / 3600).sort((a, b) => a - b);
console.log('Klart på (timmar):', tider.map(t => t.toFixed(1)).join(', '), ' median', tider[N >> 1].toFixed(1));
if (VARLD) {      // målen i planen: köpa allt, alla arter, högst ungefär fem timmar till nästa köp och utan en ny art
  const med = l => l.sort((a, b) => a - b)[l.length >> 1], gap = l => l.reduce((m, x, i) => Math.max(m, x - (i ? l[i - 1] : 0)), 0), h = x => x.toFixed(1) + ' h';
  console.log(`${VARLD}: allt köpt ${h(med(res.map(r => (r.klart ?? r.t) / 3600)))}, alla arter ${h(med(res.map(r => r.t / 3600)))} (${res.filter(r => r.arter.size >= ARTER.length).length} av ${N} blev klara), arter när allt var köpt ${med(res.map(r => r.artTid.filter(t => t <= (r.klart ?? r.t) / 3600).length))}`);
  console.log(`  första köpet ${med(res.map(r => r.logg[0][0] * 60)).toFixed(0)} min, längst mellan två köp ${h(med(res.map(r => gap(r.logg.map(x => x[0])))))}, längst utan en ny art ${h(med(res.map(r => gap(r.artTid))))} (värst ${h(Math.max(...res.map(r => gap(r.artTid))))}), level ${med(res.map(niva))}`);
}
console.log('Spelare som fick en nästan omöjlig variant:', res.filter(r => r.bonus).length, 'av', N);
const r = res[N >> 1];
if (HAJ) console.log('Vita hajar per spelare:', (res.reduce((s, x) => s + (x.hajar || 0), 0) / N).toFixed(0), ' fiskar för', Math.round(res.reduce((s, x) => s + (x.hajKr || 0), 0) / N), 'kr togs ur akvariet i snitt');
if (BOSS) console.log('Bossar per spelare:', (res.reduce((s, x) => s + (x.bossar || 0), 0) / N).toFixed(1), ' värda', Math.round(res.reduce((s, x) => s + (x.bossKr || 0), 0) / N), 'kr i snitt, och', (res.reduce((s, x) => s + (x.bonusar || 0), 0) / N).toFixed(1), 'lämnade ett event');
if (SAGA) console.log('Sagofiskar per spelare:', (res.reduce((s, x) => s + (x.sagor || 0), 0) / N).toFixed(1), ' värda', Math.round(res.reduce((s, x) => s + (x.sagaKr || 0), 0) / N), 'kr i snitt');
if (MORK) console.log('Mörka hajar per spelare:', (res.reduce((s, x) => s + (x.morka || 0), 0) / N).toFixed(1), ' fiskar för', Math.round(res.reduce((s, x) => s + (x.morkKr || 0), 0) / N), 'kr togs i snitt');
console.log('Pokaler när allt är köpt (andel av spelarna):', K.OMRADEN.map(o => { const t = res.map(x => x.pokaler[o.id]).filter(Boolean).sort((a, b) => a - b); return `${o.namn} ${Math.round(t.length / N * 100)} %${t.length ? ` (efter ${t[t.length >> 1].toFixed(1)} h)` : ''}`; }).join(', '));
if (GULDHAJ) console.log('Guldhajar per spelare:', (res.reduce((s, x) => s + (x.guldhajar || 0), 0) / N).toFixed(0), ' som tog', Math.round(res.reduce((s, x) => s + (x.guldKr || 0), 0) / N), 'kr i snitt');
console.log('Kast:', r.kast, ' arter:', r.arter.size, ' fångat för', Math.round(r.salj), 'kr, akvariet gav', Math.round(r.akvTot), 'kr');
for (const [h, namn] of r.logg) console.log(h.toFixed(2).padStart(6), 'h ', namn);
if (process.env.EV) {
  for (const s of U.SPON) console.log(s.namn.padEnd(20), K.OMRADEN.map(o => (o.id.slice(0, 6) + ' ' + Math.round(ev(o, s, U.BETEN[0]) * 3600 * (o.varde||1))).padEnd(14)).join(''));
}
if (VIDARE) {
  const mitt = id => { const t = res.map(x => x.batTid[id] ?? Infinity).sort((a, b) => a - b); return [t[N >> 1], t[N / 5 | 0], t[N * 4 / 5 | 0]]; }, h = x => x === Infinity ? '  >' + VIDARE : x.toFixed(1).padStart(6);
  console.log('\nSakerna till båten, timmar (hälften har saken, den snabba femtedelen, den långsamma):');
  for (const [x, t] of BATSAKER.map(x => [x, mitt(x.id)]).sort((a, b) => a[1][0] - b[1][0])) console.log(...t.map(h), '', x.id.padEnd(24), x.text, x.krav[0] === 'kop' && x.krav[2] ? x.krav[1] : '');
  console.log('Antal saker efter', [.5, 1, 2, 5, 10, 20, 30, 50, 100, 200, 300, 500].filter(t => t <= VIDARE).map(t => `${t} h: ${(res.reduce((s, x) => s + Object.values(x.batTid).filter(v => v <= t).length, 0) / N).toFixed(0)}`).join(', '), 'av', BATSAKER.length);
}
