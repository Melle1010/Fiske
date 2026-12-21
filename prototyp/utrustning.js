// ================= UTRUSTNING (data) =================
// Allt som går att köpa i Butik-fliken (butik.js), med tydliga effekter.
// Spelarens ägodelar sparas i det vanliga sparade läget (S.utr), se window.utrustning nedan.
//
// Effekter, så att fiske-koden vet vad den ska göra:
//   spö:  storlek  – gånger högre chans till Stor fisk och större (1 = som vanligt)
//         sallsynt – gånger högre chans till ovanligt utseende och ursprung (1 = som vanligt)
//         napp     – väntetiden på napp gångras med detta (0,7 = 30 % snabbare napp)
//   bete: lockar   – arter (id) som blir lockar gånger vanligare med betet
//         faktor   – hur mycket vanligare de lockade arterna blir
//   båt:  fart     – båtens fart gånger detta (1 = träekan)
(() => {
const SPON = [
  { id: 'bambu', namn: 'Bambuspö', pris: 0, storlek: 1, sallsynt: 1, napp: 1, farg: '#c9a25a',
    text: 'Ett enkelt spö att börja med.' },
  { id: 'glasfiber', namn: 'Glasfiberspö', pris: 300, storlek: 1.3, sallsynt: 1.2, napp: .9, farg: '#2a8f48',
    text: 'Lite större fiskar och lite snabbare napp.' },
  { id: 'kastspo', namn: 'Kastspö med rulle', pris: 900, storlek: 1.6, sallsynt: 1.5, napp: .8, farg: '#1f5f99',
    text: 'Kastar längre. Större fiskar och fler ovanliga.' },
  { id: 'kolfiber', namn: 'Kolfiberspö', pris: 2500, storlek: 2, sallsynt: 2, napp: .7, farg: '#2b2f38',
    text: 'Lätt och känsligt. Mycket fler sällsynta fiskar.' },
  { id: 'havsspo', namn: 'Havsspö', pris: 6000, storlek: 3, sallsynt: 2, napp: .7, farg: '#c9302c',
    text: 'Grovt och starkt. För de riktigt stora fiskarna.' },
  { id: 'guldspo', namn: 'Guldspöet', pris: 25000, storlek: 3, sallsynt: 4, napp: .6, farg: '#e5a910',
    text: 'Det bästa spöet som finns. Allt blir lite magiskt.' },
];
const BETEN = [
  { id: 'mask', namn: 'Mask', pris: 0, faktor: 1, lockar: [], farg: '#c96d6d',
    text: 'Fungerar på det mesta, men lockar inget särskilt.' },
  { id: 'majs', namn: 'Majs', pris: 80, faktor: 5, farg: '#f2c230', grupp: 'Karpfiskar',
    lockar: ['mort', 'braxen', 'karp', 'ruda', 'sutare', 'id', 'sarv', 'bjorkna', 'faren', 'silverruda', 'vimma', 'farna'],
    text: 'Lockar karp, braxen, mort och andra karpfiskar.' },
  { id: 'spinnare', namn: 'Spinnare', pris: 250, faktor: 5, farg: '#c0c7cf', grupp: 'Rovfiskar',
    lockar: ['abborre', 'gadda', 'gos', 'asp', 'mal', 'lake', 'oring'],
    text: 'Blänker i vattnet. Lockar abborre, gädda och gös.' },
  { id: 'fluga', namn: 'Fluga', pris: 400, faktor: 5, farg: '#7a3fb0', grupp: 'Laxfiskar',
    lockar: ['oring', 'roding', 'harr', 'lax', 'regnbage', 'backroding', 'kanadaroding', 'sik', 'sikloja'],
    text: 'Lockar öring, röding, harr och lax.' },
  { id: 'rakor', namn: 'Räkor', pris: 300, faktor: 5, farg: '#f08a6c', grupp: 'Bottenfiskar i havet',
    lockar: ['torsk', 'kolja', 'vitling', 'skrubbskadda', 'rodspatta', 'sjotunga', 'piggvar', 'havskatt', 'tanglake', 'rotsimpa'],
    text: 'Lockar torsk, kolja och plattfiskar i havet.' },
  { id: 'pirk', namn: 'Pirk', pris: 900, faktor: 5, farg: '#9fb7c9', grupp: 'Stora havsfiskar',
    lockar: ['torsk', 'sej', 'makrill', 'langa', 'lyrtorsk', 'kummel', 'blalanga', 'halleflundra', 'havsabborre', 'taggmakrill'],
    text: 'Tung blank metallbit. Lockar sej, makrill och långa.' },
  { id: 'sillbit', namn: 'Sillbit', pris: 2000, faktor: 6, farg: '#5f7f9a', grupp: 'Hajar och jättar',
    lockar: ['pigghaj', 'habrand', 'brugd', 'hagal', 'smafl_rodhaj', 'tonfisk', 'marulk', 'klumpfisk'],
    text: 'Doftar starkt. Lockar hajar och havets jättar.' },
];
// bild: bilden ovanifrån, fören åt höger. lang/mitt i cm (båtens längd och var den vrider sig).
const BATAR = [
  { id: 'traeka', namn: 'Träeka', pris: 0, fart: 1, motor: false, bild: 'img/bat.png', ror: 'img/bat-ror.png', lang: 510, mitt: 272,
    text: 'En stadig roddbåt. Lugn och tyst.' },
  { id: 'plast', namn: 'Plastbåt', pris: 3000, fart: 1.6, motor: true, bild: 'img/bat-plast.png', lang: 510, mitt: 272,
    text: 'Liten motor. Åker mycket fortare än att ro.' },
  { id: 'alu', namn: 'Aluminiumbåt', pris: 12000, fart: 2.4, motor: true, bild: 'img/bat-alu.png', lang: 538, mitt: 300,
    text: 'Stor motor. Snabb även på långa sträckor.' },
];

const typer = { spo: SPON, bete: BETEN, bat: BATAR };
const hitta = (typ, id) => typer[typ].find(x => x.id === id);
const typAv = id => Object.keys(typer).find(t => hitta(t, id));
window.UTRUSTNING = { spon: SPON, beten: BETEN, batar: BATAR, hitta, typAv };

// ---------- spelarens ägodelar (sparas i S.utr av app.js) ----------
// spön och båtar: dyrare = bättre i allt. Beten lockar olika arter och väljs fritt.
const RANGORDNAT = ['spo', 'bat'];
const basta = (typ, ager) => typer[typ].filter(x => ager.includes(x.id)).sort((a, b) => b.pris - a.pris)[0] || typer[typ][0];
const START = () => ({ ager: ['bambu', 'mask', 'traeka'], spo: 'bambu', bete: 'mask', bat: 'traeka' });
const lage = () => {
  const S = window.SPEL && window.SPEL.S;
  if (!S) return START();
  if (!S.utr || !Array.isArray(S.utr.ager)) S.utr = START();
  // Inga dåliga val (Melvin): spön och båtar är rangordnade efter pris, man använder alltid det bästa man äger
  for (const typ of RANGORDNAT) S.utr[typ] = basta(typ, S.utr.ager).id;
  return S.utr;
};
const lyssnare = [];
window.utrustning = {
  // det spelaren använder just nu (hela objekten ovan)
  spo: () => hitta('spo', lage().spo) || SPON[0],
  bete: () => hitta('bete', lage().bete) || BETEN[0],
  bat: () => hitta('bat', lage().bat) || BATAR[0],
  ager: id => lage().ager.includes(id),
  rangordnat: typ => RANGORDNAT.includes(typ),
  // kan köpas = bättre än det bästa man redan har (för spön och båtar)
  bättreAn: (typ, s) => !RANGORDNAT.includes(typ) || s.pris > basta(typ, lage().ager).pris,
  // hur mycket vanligare en art blir med betet som används (för att vikta valet av art)
  artVikt: artId => { const b = window.utrustning.bete(); return b.lockar.includes(artId) ? b.faktor : 1; },
  kop(id) {
    const typ = typAv(id), sak = hitta(typ, id), S = window.SPEL.S, u = lage();
    if (u.ager.includes(id) || S.pengar < sak.pris || !this.bättreAn(typ, sak)) return false;
    S.pengar -= sak.pris; u.ager.push(id); u[typ] = id;
    window.SPEL.spara(); window.SPEL.ritaPengar(); this.meddela();
    return true;
  },
  anvand(id) {
    const typ = typAv(id), u = lage();
    if (!u.ager.includes(id) || RANGORDNAT.includes(typ)) return false;
    u[typ] = id; window.SPEL.spara(); this.meddela(); return true;
  },
  // anropas när något ändras (t.ex. ny båt) – bat.js och fiske-koden kan lyssna
  vidAndring: fn => lyssnare.push(fn),
  meddela: () => lyssnare.forEach(fn => { try { fn(); } catch (e) { console.error(e); } }),
};

// Koppla in spön och beten i fångst-API:t i app.js (window.Fiske.SPON / BETEN, se rollCatch).
// Där är napp = "så många gånger snabbare", här är napp = väntetiden gånger detta.
addEventListener('DOMContentLoaded', () => {
  const F = window.Fiske; if (!F || !F.SPON) return;
  for (const s of SPON) F.SPON[s.id] = { namn: s.namn, tur: s.sallsynt, storlek: s.storlek, napp: 1 / s.napp };
  for (const b of BETEN) F.BETEN[b.id] = { namn: b.namn, tur: 1, napp: 1, arter: b.lockar.length ? Object.fromEntries(b.lockar.map(id => [id, b.faktor])) : null };
});
})();
