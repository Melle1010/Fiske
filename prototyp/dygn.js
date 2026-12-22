// ================= DAG OCH NATT =================
// Ett dygn i spelet tar en timme, 40 minuter dag och 20 minuter natt (Melvin 2026-12-22), och följer serverns klocka, så att det är samma tid för alla spelare även om en telefon går fel (Melvin
// 2026-12-22). Spelet minns hur fel telefonen går. Går servern inte att nå gäller det, och annars telefonens egen klocka.
// Inget i spelet säger vad klockan är (Melvin 2026-12-22): det syns bara på ljuset, och på vilka fiskar som nappar.
//
// Det här finns för resten av spelet (window.DYGN):
//   tid        klockan i spelet, 0-24
//   morker     0 = full dag, 1 = mörkast, mjukt däremellan (båtens lampor följer det)
//   skymning   0-1, som mest när solen går upp eller ner
//   ton        [r, g, b] som saker utan eget ljus gångras med. [1, 1, 1] på dagen. Listan ändras på plats, så den kan vara en uniform
//   lyft       [r, g, b] som läggs till efteråt på kartan: himlens röda sken i skymningen, [0, 0, 0] på dagen
//   hinna      [r, g, b, a] samma sak som en färg att lägga ovanpå en bild (båtarna på kartan)
//   sol, mane  [x, y, z] åt det håll solen och månen står (y = uppåt), och solljus och manljus: hur starkt de lyser, 0-1
//   vikt(lista)  hur vanlig varje art är just nu: en funktion id -> tal (se fiskarna nedan)
//   synka(ms)  serverns klocka, från online.js
//   prova      sätt till ett klockslag (0-24) för att frysa tiden i ett test, null = vanlig tid
(() => {
const MINUTER = 60, NATTEN = 20;          // så lång tid tar ett dygn, och så mycket av det är solen nere. Klockan går lite fortare på natten än på dagen
const SOLUPP = 5.5, SOLNER = 20.5;                 // klockslag i spelet
const GRYNING = [4.5, 7], KVALL = [19, 21.5];      // då ljusnar det och då mörknar det
const UPP = 30;                           // solen går upp så här många minuter över varje hel timme, och alltså ner tio över. Eventen (live.js) börjar på hela
                                          // timmar och håller på en kvart, så i varje event hinner det vara dag, skymning och natt

const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const morkerVid = h => h < 12 ? 1 - sstep(...GRYNING, h) : sstep(...KVALL, h);
const skymningVid = h => h < 12 ? sstep(4.4, 5.7, h) * (1 - sstep(6, 8, h)) : sstep(18, 19.7, h) * (1 - sstep(20.2, 21.8, h));

// ---------------- ljuset ----------------
const NATT = [.42, .52, .76], ROD = [1.16, .88, .72];      // ton mitt i natten och när solen står lägst. Ljusare än en riktig natt: allt ska gå att se
const GLOD = [.085, .03, .012];                            // himlens röda sken på allt när solen står lägst (läggs till)
const MIDDAG = [-.42, .74, -.52].map(v => v / Math.hypot(.42, .74, .52));      // solen mitt på dagen, samma som i shadern i bat.js
const HOJD = Math.asin(MIDDAG[1]), RIKTNING = Math.atan2(MIDDAG[2], MIDDAG[0]);
const pa = (ut, h, r) => { ut[0] = Math.cos(h) * Math.cos(r); ut[1] = Math.sin(h); ut[2] = Math.cos(h) * Math.sin(r); };
// en båge över himlen: q = 0 upp, 1 ner. Under horisonten fortsätter den neråt
const bage = q => q > 0 && q < 1 ? Math.pow(Math.sin(q * Math.PI), .7) : -Math.min(1, Math.abs(q < .5 ? q : q - 1) * 3);
const MANUPP = 21, MANNER = 29.2;      // 29,2 = 5.12 på morgonen

// m = minuter sedan solen gick upp, h = klockslag
const DAGEN = MINUTER - NATTEN, LJUST = SOLNER - SOLUPP, MORKT = 24 - LJUST;
const klockslag = m => m < DAGEN ? SOLUPP + m / DAGEN * LJUST : (SOLNER + (m - DAGEN) / NATTEN * MORKT) % 24;
const minut = h => h >= SOLUPP && h < SOLNER ? (h - SOLUPP) / LJUST * DAGEN : DAGEN + (h - SOLNER + 24) % 24 / MORKT * NATTEN;

const D = {
  MINUTER, NATTEN, SOLUPP, SOLNER, GRYNING, KVALL, prova: null, ton: [1, 1, 1], lyft: [0, 0, 0], hinna: [0, 0, 0, 0], sol: [...MIDDAG], mane: [0, -1, 0],
  tidVid: ms => klockslag(((ms / 6e4 - UPP) % MINUTER + MINUTER) % MINUTER), minuterTill: (h, fran = D.tid) => (minut(h) - minut(fran) + MINUTER) % MINUTER, morkerVid, skymningVid,
};

// ---------------- serverns klocka ----------------
// till = så mycket (ms) som ska läggas till telefonens klocka, bara det som märks på dygnet (inom ett halvt dygn åt endera hållet).
// Kommer ett nytt besked glider ljuset dit på några sekunder i stället för att hoppa.
const NYCKEL = 'fiske-klocka', VARV = MINUTER * 6e4, GLID = 5000, NOGA = 1500, inom = x => ((x + VARV / 2) % VARV + VARV) % VARV - VARV / 2;
let fran = 0, till = 0, bytt = 0;
try { fran = till = inom(+localStorage.getItem(NYCKEL) || 0); } catch (e) {}
const fel = nu => till === fran ? till : fran + (till - fran) * sstep(0, GLID, Math.abs(nu - bytt));
D.synka = server => {
  const nu = Date.now(), d = Number.isFinite(server) ? inom(server - nu) : till; if (Math.abs(inom(d - till)) < NOGA) return;
  fran = inom(fel(nu)); till = fran + inom(d - fran); bytt = nu;
  try { localStorage.setItem(NYCKEL, Math.round(till)); } catch (e) {}
};

let raknat = -1, tid = 13, morker = 0, skymning = 0, solljus = 1, manljus = 0;
function rakna() {
  const nu = D.prova === null ? Date.now() : -2 - D.prova;
  if (nu === raknat) return;
  raknat = nu; tid = D.prova === null ? D.tidVid(nu + fel(nu)) : D.prova; morker = morkerVid(tid); skymning = skymningVid(tid);
  const r = skymning * (1 - morker * .7);
  for (let i = 0; i < 3; i++) { D.ton[i] = lerp(1, NATT[i], morker) * lerp(1, ROD[i], r); D.lyft[i] = GLOD[i] * r; }
  // hinnan ger nästan samma färger som ton: så mycket som behövs av en mörkblå (natt) eller brandgul (skymning) färg
  D.hinna[0] = .02 + .55 * r; D.hinna[1] = .06 + .16 * r; D.hinna[2] = .24 - .16 * r; D.hinna[3] = .58 * morker + .16 * r * (1 - morker);
  const q = (tid - SOLUPP) / (SOLNER - SOLUPP), h = tid < 12 ? tid + 24 : tid, m = (h - MANUPP) / (MANNER - MANUPP);
  pa(D.sol, bage(q) * HOJD, RIKTNING - (q - .5) * 2.1); pa(D.mane, bage(m) * .33, -.35 - m * 2.4);
  if (Math.abs(q - .5) < .0005) D.sol.splice(0, 3, ...MIDDAG);
  solljus = sstep(0, .22, D.sol[1]); manljus = morker * sstep(.02, .16, D.mane[1]);
}

// ---------------- fiskarna ----------------
// Varje art har en tid på dygnet då den är som mest i farten, ungefär som i verkligheten. Mitt i sin tid är den ungefär dubbelt så
// vanlig som annars, och andra tider ovanligare, men den går alltid att få. Över ett helt dygn är varje art precis lika vanlig som
// den alltid har varit i sjön (se utjamna), så dygnet ändrar varken vad fisket ger i längden eller hur lång tid det tar att få alla arter.
const TIDER = {
  natt: 'al lake mal stor nissoga gronling stensimpa bergsimpa hornsimpa rotsimpa oxsimpa backnejonoga flodnejonoga havsnejonoga tanglake ringbuk langa blalanga brosme paddtorsk fyrtommad_skarlanga skaggtorsk smatorsk sjotunga piggvar slatvar glasvar skrubbskadda fjarsing marulk havskatt kungsfisk pigghaj hagal smafl_rodhaj klorocka knaggrocka havsmus silverfisk parlemorfisk',
  skymning: 'gos gars braxen sutare karp asp vimma faren oring backroding roding kanadaroding regnbage lax sik sikloja nors sill skarpsill majfisk staksill ansjovis sardin torsk vitling kummel lyrtorsk sej kolmule glyskolja halleflundra habrand havsabborre sankt_persfisk',
  dag: 'abborre gadda mort loja sarv ruda silverruda id farna stam bjorkna elritsa sandkrypare harr storspigg smaspigg tangspigg makrill taggmakrill tonfisk hornfisk berggylta stensnultra skarsnultra grassnultra blagylta multe tobis tobiskung kolja knot rodknot rodspatta bergskadda rodtunga lerskadda sandskadda sandstubb lerstubb svart_smorbult svartmunnad_smorbult sjustralig_smorbult tejstefisk tangsnalla storre_havsnal mindre_havsnal stenbit sjokock klumpfisk brugd',
};
const ARTTID = {}; for (const t in TIDER) for (const id of TIDER[t].split(' ')) ARTTID[id] = t;
const MITT = Array.from({ length: 120 }, (_, i) => klockslag((i + .5) / 120 * MINUTER)), snitt = f => MITT.reduce((s, h) => s + f(h), 0) / MITT.length;
const MM = snitt(morkerVid), SM = snitt(skymningVid);
const KURVA = {                           // 1 i snitt över dygnet
  natt: h => 1 + 1.4 * (morkerVid(h) - MM), skymning: h => 1 + 1.3 * (skymningVid(h) - SM), dag: h => 1 - .7 * (morkerVid(h) - MM),
};
const kurva = id => KURVA[ARTTID[id]] || (() => 1);
// Nattens fiskar hade i snitt blivit vanligare än förut, eftersom det är färre andra fiskar i farten då. Därför får varje art ett tal som
// rättar till det: med det är artens andel av fångsterna, räknat över hela dygnet, densamma som utan dygn. (Några varv räcker gott.)
const rattat = new WeakMap();
function utjamna(lista) {
  let k = rattat.get(lista); if (k) return k;
  const n = lista.length, vikt = lista.map(x => x.vikt), hela = vikt.reduce((a, b) => a + b, 0), K = lista.map(x => MITT.map(kurva(x.art.id))), tal = new Float64Array(n).fill(1);
  for (let varv = 0; varv < 12; varv++) {
    const andel = new Float64Array(n);
    for (let t = 0; t < MITT.length; t++) {
      let summa = 0; for (let i = 0; i < n; i++) summa += vikt[i] * tal[i] * K[i][t];
      for (let i = 0; i < n; i++) andel[i] += vikt[i] * tal[i] * K[i][t] / summa / MITT.length;
    }
    for (let i = 0; i < n; i++) if (andel[i] > 0) tal[i] *= vikt[i] / hela / andel[i];
  }
  rattat.set(lista, k = Object.fromEntries(lista.map((x, i) => [x.art.id, tal[i]]))); return k;
}
// lista = arterna på ett ställe, [{ art, vikt }] (karta.js). h = klockslaget, annars det som är nu
function vikt(lista, h) {
  if (h === undefined) { rakna(); h = tid; }
  const k = utjamna(lista); return id => (k[id] || 1) * kurva(id)(h);
}
// ursprunget Månfisk är vanligare på natten. Också det 1 i snitt
const ursprung = (id, h) => { if (h === undefined) { rakna(); h = tid; } return id === 'manfisk' ? KURVA.natt(h) : 1; };

Object.assign(D, { vikt, ursprung, ARTTID, KURVA });
const las = (namn, f) => Object.defineProperty(D, namn, { get: () => { rakna(); return f(); } });
las('tid', () => tid); las('morker', () => morker); las('skymning', () => skymning); las('solljus', () => solljus); las('manljus', () => manljus);
rakna();
window.DYGN = D;
})();
