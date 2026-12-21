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
//         broms    – hur snabbt båten stannar (t.ex. när man trycker Kasta medan den åker), 1 = träekan
// Ordningen i listorna är också ordningen man låser upp sakerna i: bara nästa sak går att köpa.
(() => {
// spö: fler = { max, chans } – ibland nappar flera fiskar samtidigt (upp till max). Varje extra fisk kommer med chansen
//       chans, så det blir oftast en fisk; flera är sällsynt och kräver de bättre spöna.
const SPON = [
  { id: 'bambu', namn: 'Bambuspö', pris: 0, storlek: 1, sallsynt: 1, napp: 1, farg: '#c9a25a',
    text: 'Ett enkelt spö att börja med.' },
  { id: 'glasfiber', namn: 'Glasfiberspö', pris: 400, storlek: 1.15, sallsynt: 1.1, napp: .92, farg: '#2a8f48',
    text: 'Lite större fiskar och lite snabbare napp.' },
  { id: 'kastspo', namn: 'Kastspö med rulle', pris: 1500, storlek: 1.3, sallsynt: 1.25, napp: .86, farg: '#1f5f99',
    text: 'Kastar längre. Större fiskar och fler ovanliga.' },
  { id: 'haspel', namn: 'Haspelspö', pris: 4500, storlek: 1.45, sallsynt: 1.4, napp: .8, farg: '#0f7c80',
    text: 'Smidig rulle som aldrig trasslar. Snabbare napp.' },
  { id: 'kolfiber', namn: 'Kolfiberspö', pris: 12000, storlek: 1.6, sallsynt: 1.6, napp: .76, farg: '#2b2f38',
    text: 'Lätt och känsligt. Mycket fler sällsynta fiskar.' },
  { id: 'havsspo', namn: 'Havsspö', pris: 30000, storlek: 1.85, sallsynt: 1.8, napp: .72, fler: { max: 2, chans: .06 }, farg: '#c9302c',
    text: 'Grovt och starkt. Någon gång får du två fiskar på en gång.' },
  { id: 'trolling', namn: 'Trollingspö', pris: 60000, storlek: 2.05, sallsynt: 2.1, napp: .68, fler: { max: 2, chans: .1 }, farg: '#d0611b',
    text: 'Två krokar på samma lina. Ibland två fiskar åt gången.' },
  { id: 'mastare', namn: 'Mästarspöet', pris: 140000, storlek: 2.3, sallsynt: 2.5, napp: .64, fler: { max: 3, chans: .13 }, farg: '#7a3fb0',
    text: 'Byggt för proffs. Fler sällsynta fiskar och ibland flera på kroken.' },
  { id: 'storm', namn: 'Stormspöet', pris: 330000, storlek: 2.6, sallsynt: 3, napp: .6, fler: { max: 3, chans: .17 }, farg: '#3d5a80',
    text: 'Klarar vilka fiskar som helst. Ibland tre fiskar åt gången.' },
  { id: 'guldspo', namn: 'Guldspöet', pris: 700000, storlek: 2.9, sallsynt: 3.6, napp: .56, fler: { max: 4, chans: .21 }, farg: '#e5a910',
    text: 'Ett spö av rent guld. Allt blir lite magiskt.' },
  { id: 'legend', namn: 'Legendspöet', pris: 1600000, storlek: 3.2, sallsynt: 4.3, napp: .52, fler: { max: 5, chans: .26 }, farg: '#e0457b',
    text: 'Det bästa spöet som finns. Med tur upp till fem fiskar på en gång!' },
];
const KARPFISK = ['mort', 'braxen', 'karp', 'ruda', 'sutare', 'id', 'sarv', 'bjorkna', 'faren', 'silverruda', 'vimma', 'farna', 'stam', 'gronling'];
const BETEN = [
  { id: 'mask', namn: 'Mask', pris: 0, faktor: 1, lockar: [], farg: '#c96d6d',
    text: 'Fungerar på det mesta, men lockar inget särskilt.' },
  { id: 'majs', namn: 'Majs', pris: 150, faktor: 4, farg: '#f2c230', grupp: 'Karpfiskar', lockar: KARPFISK,
    text: 'Lockar karp, braxen, mort och andra karpfiskar.' },
  { id: 'larver', namn: 'Fluglarver', pris: 600, faktor: 5, farg: '#e9dcc0', grupp: 'Småfisk',
    lockar: ['elritsa', 'gars', 'loja', 'nors', 'storspigg', 'smaspigg', 'tangspigg', 'stensimpa', 'bergsimpa', 'hornsimpa', 'sandkrypare', 'nissoga', 'sandstubb', 'lerstubb', 'svart_smorbult', 'svartmunnad_smorbult', 'sjustralig_smorbult', 'backnejonoga', 'flodnejonoga'],
    text: 'Små fiskar som är lätta att missa. Bra för fiskeindexet.' },
  { id: 'spinnare', namn: 'Spinnare', pris: 1800, faktor: 5, farg: '#c0c7cf', grupp: 'Rovfiskar',
    lockar: ['abborre', 'gadda', 'gos', 'asp', 'lake', 'oring'],
    text: 'Blänker i vattnet. Lockar abborre, gädda och gös.' },
  { id: 'fluga', namn: 'Fluga', pris: 5000, faktor: 5, farg: '#7a3fb0', grupp: 'Laxfiskar',
    lockar: ['oring', 'roding', 'harr', 'lax', 'regnbage', 'backroding', 'kanadaroding', 'sik', 'sikloja'],
    text: 'Lockar öring, röding, harr och lax.' },
  { id: 'nattkrypare', namn: 'Nattkrypare', pris: 9000, faktor: 6, farg: '#8a4a3a', grupp: 'Nattfiskar',
    lockar: ['al', 'lake', 'sutare', 'ruda', 'karp', 'mal', 'havsnejonoga', 'tanglake'],
    text: 'Stor daggmask. Lockar ål, lake, sutare och mal.' },
  { id: 'rakor', namn: 'Räkor', pris: 16000, faktor: 5, farg: '#f08a6c', grupp: 'Bottenfiskar i havet',
    lockar: ['torsk', 'kolja', 'vitling', 'skrubbskadda', 'rodspatta', 'sjotunga', 'piggvar', 'havskatt', 'tanglake', 'rotsimpa', 'slatvar', 'bergskadda', 'rodtunga', 'lerskadda', 'sandskadda', 'glasvar'],
    text: 'Lockar torsk, kolja och plattfiskar.' },
  { id: 'wobbler', namn: 'Wobbler', pris: 40000, faktor: 6, farg: '#2a8f48', grupp: 'Stora rovfiskar',
    lockar: ['gadda', 'gos', 'asp', 'mal', 'lax', 'oring', 'havsabborre', 'berggylta', 'hornfisk'],
    text: 'Simmar som en riktig fisk. Lockar storgädda, gös och lax.' },
  { id: 'pirk', namn: 'Pirk', pris: 70000, faktor: 6, farg: '#9fb7c9', grupp: 'Stora havsfiskar',
    lockar: ['torsk', 'sej', 'makrill', 'langa', 'lyrtorsk', 'kummel', 'blalanga', 'halleflundra', 'havsabborre', 'taggmakrill', 'brosme', 'paddtorsk'],
    text: 'Tung blank metallbit. Lockar sej, makrill och långa.' },
  { id: 'sillbit', namn: 'Sillbit', pris: 160000, faktor: 7, farg: '#5f7f9a', grupp: 'Hajar och jättar',
    lockar: ['pigghaj', 'habrand', 'brugd', 'hagal', 'smafl_rodhaj', 'tonfisk', 'marulk', 'klumpfisk', 'klorocka', 'knaggrocka'],
    text: 'Doftar starkt. Lockar hajar och havets jättar.' },
  { id: 'blackfisk', namn: 'Bläckfisk', pris: 350000, faktor: 8, farg: '#b56a9a', grupp: 'Djuphavets fiskar',
    lockar: ['marulk', 'sankt_persfisk', 'kungsfisk', 'silverfisk', 'parlemorfisk', 'havsmus', 'multe', 'sjokock', 'oxsimpa', 'rodknot', 'tobiskung', 'blalanga', 'fyrtommad_skarlanga'],
    text: 'Lockar konstiga och vackra fiskar från djupet.' },
  { id: 'lysbete', namn: 'Lysande bete', pris: 850000, faktor: 10, farg: '#5fe0c8', grupp: 'Legendariska fiskar',
    lockar: ['stor', 'tonfisk', 'brugd', 'klumpfisk', 'mal', 'halleflundra', 'kanadaroding', 'majfisk', 'habrand'],
    text: 'Lyser i mörkret. Lockar de allra sällsyntaste fiskarna.' },
];
// bild: bilden ovanifrån, fören åt höger. lang/mitt i cm (båtens längd och var den vrider sig).
const BATAR = [
  { id: 'traeka', namn: 'Träeka', pris: 0, fart: 1, broms: 1, motor: false, bild: 'img/bat.png', ror: 'img/bat-ror.png', lang: 510, mitt: 272,
    text: 'En stadig roddbåt. Lugn och tyst.' },
  { id: 'plast', namn: 'Plastbåt', pris: 6000, fart: 1.5, broms: 1.4, motor: true, bild: 'img/bat-plast.png', lang: 510, mitt: 272,
    text: 'Liten motor. Klarar forsen upp till Långsjön.' },
  { id: 'alu', namn: 'Aluminiumbåt', pris: 25000, fart: 2, broms: 1.8, motor: true, bild: 'img/bat-alu.png', lang: 538, mitt: 300,
    text: 'Stor motor. Klarar strömmarna ut mot skärgården.' },
  { id: 'snabb', namn: 'Snabbåt', pris: 70000, fart: 2.6, broms: 2.3, motor: true, bild: 'img/bat-snabb.png', lang: 538, mitt: 300,
    text: 'Snabb och stadig. Tål vågorna ute på havet.' },
  { id: 'fiskebat', namn: 'Fiskebåt', pris: 230000, fart: 3.2, broms: 2.8, motor: true, bild: 'img/bat-fiskebat.png', lang: 538, mitt: 300,
    text: 'En riktig arbetsbåt för långa dagar på sjön.' },
  { id: 'lyx', namn: 'Mahognybåten', pris: 950000, fart: 4, broms: 3.4, motor: true, bild: 'img/bat-lyx.png', lang: 538, mitt: 300,
    text: 'Blank mahogny och stor motor. Den finaste båten som finns.' },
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
  // Allt i butiken är låst utom nästa sak (Melvin): i varje kategori måste man köpa saken före för att låsa upp nästa.
  // (Räknas från det dyraste man äger, så att gamla sparade spel med överhoppade saker inte låser fast något.)
  upplast(typ, s) {
    const L = typer[typ], i = L.indexOf(s), ager = lage().ager;
    const hogsta = L.reduce((m, x, j) => ager.includes(x.id) ? j : m, 0);
    return i <= hogsta + 1;
  },
  foregaende: (typ, s) => typer[typ][typer[typ].indexOf(s) - 1] || null,
  // hur mycket vanligare en art blir med betet som används (för att vikta valet av art)
  artVikt: artId => { const b = window.utrustning.bete(); return b.lockar.includes(artId) ? b.faktor : 1; },
  kop(id) {
    const typ = typAv(id), sak = hitta(typ, id), S = window.SPEL.S, u = lage();
    if (u.ager.includes(id) || S.pengar < sak.pris || !this.bättreAn(typ, sak) || !this.upplast(typ, sak)) return false;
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
  for (const s of SPON) F.SPON[s.id] = { namn: s.namn, tur: s.sallsynt, storlek: s.storlek, napp: 1 / s.napp, fler: s.fler || null };
  for (const b of BETEN) F.BETEN[b.id] = { namn: b.namn, tur: 1, napp: 1, arter: b.lockar.length ? Object.fromEntries(b.lockar.map(id => [id, b.faktor])) : null };
});
})();
