// ================= UTRUSTNING (data) =================
// Allt som går att köpa i Butik-fliken (butik.js), med tydliga effekter.
// Spelarens ägodelar sparas i det vanliga sparade läget (S.utr), se window.utrustning nedan.
//
// Effekter, så att fiske-koden vet vad den ska göra:
//   spö:  storlek  – gånger högre chans till Stor fisk och större (1 = som vanligt)
//         sallsynt – gånger högre chans till ovanligt utseende och ursprung (1 = som vanligt)
//         napp     – väntetiden på napp gångras med detta (0,7 = 30 % snabbare napp)
//   bete: samma som spö (sallsynt, storlek, napp) och fler = extra chans till flera fiskar (läggs till spöets)
//   båt:  fart     – båtens fart gånger detta (1 = träekan)
//         broms    – hur snabbt båten stannar (t.ex. när man trycker Kasta medan den åker), 1 = träekan
// Ordningen i listorna är också ordningen man låser upp sakerna i: bara nästa sak går att köpa.
(() => {
// spö: fler = { max, chans } – ibland nappar flera fiskar samtidigt (upp till max). Varje extra fisk kommer med chansen
//       chans, så det blir oftast en fisk; flera är sällsynt och kräver de bättre spöna.
const SPON = [
  { id: 'bambu', namn: 'Bambuspö', pris: 0, storlek: 1, sallsynt: 1, napp: 1, farg: '#c9a25a',
    text: 'Ett enkelt spö att börja med.' },
  { id: 'glasfiber', namn: 'Glasfiberspö', pris: 300, storlek: 1.15, sallsynt: 1.1, napp: .92, farg: '#2a8f48',
    text: 'Lite större fiskar och lite snabbare napp.' },
  { id: 'kastspo', namn: 'Kastspö med rulle', pris: 1000, storlek: 1.3, sallsynt: 1.25, napp: .86, farg: '#1f5f99',
    text: 'Kastar längre. Större fiskar och fler ovanliga.' },
  { id: 'haspel', namn: 'Haspelspö', pris: 3000, storlek: 1.45, sallsynt: 1.4, napp: .8, farg: '#0f7c80',
    text: 'Smidig rulle som aldrig trasslar. Snabbare napp.' },
  { id: 'kolfiber', namn: 'Kolfiberspö', pris: 8000, storlek: 1.6, sallsynt: 1.6, napp: .76, farg: '#2b2f38',
    text: 'Lätt och känsligt. Mycket fler sällsynta fiskar.' },
  { id: 'havsspo', namn: 'Havsspö', pris: 20000, storlek: 1.85, sallsynt: 1.8, napp: .72, fler: { max: 2, chans: .06 }, farg: '#c9302c',
    text: 'Grovt och starkt. Någon gång får du två fiskar på en gång.' },
  { id: 'trolling', namn: 'Trollingspö', pris: 40000, storlek: 2.05, sallsynt: 2.1, napp: .68, fler: { max: 2, chans: .1 }, farg: '#d0611b',
    text: 'Två krokar på samma lina. Ibland två fiskar åt gången.' },
  { id: 'mastare', namn: 'Mästarspöet', pris: 95000, storlek: 2.3, sallsynt: 2.5, napp: .64, fler: { max: 3, chans: .13 }, farg: '#7a3fb0',
    text: 'Byggt för proffs. Fler sällsynta fiskar och ibland flera på kroken.' },
  { id: 'storm', namn: 'Stormspöet', pris: 260000, storlek: 2.6, sallsynt: 3, napp: .6, fler: { max: 3, chans: .17 }, farg: '#3d5a80',
    text: 'Klarar vilka fiskar som helst. Ibland tre fiskar åt gången.' },
  { id: 'guldspo', namn: 'Guldspöet', pris: 650000, storlek: 2.9, sallsynt: 3.6, napp: .56, fler: { max: 4, chans: .21 }, farg: '#e5a910',
    text: 'Ett spö av rent guld. Allt blir lite magiskt.' },
  { id: 'legend', namn: 'Legendspöet', pris: 1500000, storlek: 3.2, sallsynt: 4.3, napp: .52, fler: { max: 5, chans: .26 }, farg: '#e0457b',
    text: 'Det bästa spöet som finns. Med tur upp till fem fiskar på en gång!' },
];
// Beten fungerar som spön (Melvin): varje bättre bete ger lite högre chans till sällsynta och större fiskar, snabbare napp
// och (fler) högre chans till flera fiskar på en gång (läggs till spöets chans). Det bästa betet man äger används alltid.
const BETEN = [
  { id: 'mask', namn: 'Mask', pris: 0, sallsynt: 1, storlek: 1, napp: 1, farg: '#c96d6d',
    text: 'En vanlig mask. Fungerar på det mesta.' },
  { id: 'majs', namn: 'Majs', pris: 100, sallsynt: 1.04, storlek: 1.03, napp: .97, farg: '#f2c230',
    text: 'Lite bättre än mask. Fiskarna nappar lite fortare.' },
  { id: 'larver', namn: 'Fluglarver', pris: 400, sallsynt: 1.08, storlek: 1.06, napp: .95, farg: '#e9dcc0',
    text: 'Små larver som fiskarna älskar.' },
  { id: 'spinnare', namn: 'Spinnare', pris: 1200, sallsynt: 1.12, storlek: 1.1, napp: .93, farg: '#c0c7cf',
    text: 'Blänker i vattnet och lockar fler fiskar.' },
  { id: 'fluga', namn: 'Fluga', pris: 3200, sallsynt: 1.17, storlek: 1.13, napp: .91, farg: '#7a3fb0',
    text: 'Lätt och fin. Fler ovanliga fiskar.' },
  { id: 'nattkrypare', namn: 'Nattkrypare', pris: 6000, sallsynt: 1.22, storlek: 1.17, napp: .89, farg: '#8a4a3a',
    text: 'Stor och saftig daggmask. Lockar större fiskar.' },
  { id: 'rakor', namn: 'Räkor', pris: 11000, sallsynt: 1.28, storlek: 1.2, napp: .87, fler: .02, farg: '#f08a6c',
    text: 'Doftar gott. Ibland nappar två fiskar samtidigt.' },
  { id: 'wobbler', namn: 'Wobbler', pris: 28000, sallsynt: 1.34, storlek: 1.24, napp: .85, fler: .03, farg: '#2a8f48',
    text: 'Simmar som en riktig fisk.' },
  { id: 'pirk', namn: 'Pirk', pris: 50000, sallsynt: 1.4, storlek: 1.28, napp: .83, fler: .04, farg: '#9fb7c9',
    text: 'Tung blank metallbit som syns långt.' },
  { id: 'sillbit', namn: 'Sillbit', pris: 125000, sallsynt: 1.47, storlek: 1.32, napp: .81, fler: .05, farg: '#5f7f9a',
    text: 'Doftar starkt. Lockar de riktigt stora fiskarna.' },
  { id: 'blackfisk', namn: 'Bläckfisk', pris: 280000, sallsynt: 1.55, storlek: 1.36, napp: .79, fler: .06, farg: '#b56a9a',
    text: 'Lockar konstiga och vackra fiskar från djupet.' },
  { id: 'lysbete', namn: 'Lysande bete', pris: 780000, sallsynt: 1.65, storlek: 1.4, napp: .76, fler: .08, farg: '#5fe0c8',
    text: 'Det bästa betet som finns. Lyser i mörkret.' },
];
// bild: bilden ovanifrån, fören åt höger. lang/mitt i cm (båtens längd och var den vrider sig).
const BATAR = [
  { id: 'traeka', namn: 'Träeka', pris: 0, fart: 1, broms: 1, motor: false, bild: 'img/bat.png', ror: 'img/bat-ror.png', lang: 510, mitt: 272,
    text: 'En stadig roddbåt. Lugn och tyst.' },
  { id: 'plast', namn: 'Plastbåt', pris: 4000, fart: 1.5, broms: 1.4, motor: true, bild: 'img/bat-plast.png', lang: 510, mitt: 272,
    text: 'Liten motor. Klarar forsen upp till Långsjön.' },
  { id: 'alu', namn: 'Aluminiumbåt', pris: 17000, fart: 2, broms: 1.8, motor: true, bild: 'img/bat-alu.png', lang: 538, mitt: 300,
    text: 'Stor motor. Klarar strömmarna ut mot skärgården.' },
  { id: 'snabb', namn: 'Snabbåt', pris: 50000, fart: 2.6, broms: 2.3, motor: true, bild: 'img/bat-snabb.png', lang: 538, mitt: 300,
    text: 'Snabb och stadig. Tål vågorna ute på havet.' },
  { id: 'fiskebat', namn: 'Fiskebåt', pris: 180000, fart: 3.2, broms: 2.8, motor: true, bild: 'img/bat-fiskebat.png', lang: 538, mitt: 300,
    text: 'En riktig arbetsbåt för långa dagar på sjön.' },
  { id: 'lyx', namn: 'Mahognybåten', pris: 880000, fart: 4, broms: 3.4, motor: true, bild: 'img/bat-lyx.png', lang: 538, mitt: 300,
    text: 'Blank mahogny och stor motor. Den finaste båten som finns.' },
];

if (window.SPRAK) for (const l of [SPON, BETEN, BATAR]) window.SPRAK.lista(l, 'namn', 'text');      // på engelska om spelet är det (sprak.js)
// Nordens saker i ordning, och deras båtbilder. De behövs även när man är i en annan värld (steg och bild)
const NORDEN = { spo: SPON.map(s => s.id), bete: BETEN.map(s => s.id), bat: BATAR.map(s => s.id) }, NORDENS_BATBILD = Object.fromEntries(BATAR.map(b => [b.id, b.bild]));
// en annan värld har egna saker, och den första i varje lista har man från början (varld.js)
if (window.VARLD) { window.VARLD.byt(SPON, 'spon'); window.VARLD.byt(BETEN, 'beten'); window.VARLD.byt(BATAR, 'batar'); }

const typer = { spo: SPON, bete: BETEN, bat: BATAR };
const hitta = (typ, id) => typer[typ].find(x => x.id === id);
const typAv = id => Object.keys(typer).find(t => hitta(t, id));
// Vilken sak det är i ordningen, i vilken värld som helst: { typ, steg }, där saken man börjar med är 0. I de andra världarna står det i id:t (am_spo7 är den sjunde),
// för bara den värld man är i är laddad. test/utrustningsbonus.js kontrollerar att det stämmer i alla världar
function steg(id) {
  for (const typ in NORDEN) { const i = NORDEN[typ].indexOf(id); if (i >= 0) return { typ, steg: i }; }
  const m = /^[a-z]+_(spo|bete|bat)(\d+)$/.exec(id); return m ? { typ: m[1], steg: m[2] - 1 } : null;
}
// bilden på en sak i vilken värld som helst
function bild(id, varld) {
  const { typ } = steg(id), mapp = varld === 'norden' ? 'img/' : `img/varldar/${varld}/`;
  return typ === 'bat' ? NORDENS_BATBILD[id] || `${mapp}bat/${id}.webp` : `${mapp}${typ === 'spo' ? 'spon' : 'beten'}/${id}.webp`;
}
window.UTRUSTNING = { spon: SPON, beten: BETEN, batar: BATAR, hitta, typAv, steg, bild };

// ---------- spelarens ägodelar (sparas i S.utr av app.js) ----------
// spön, beten och båtar: dyrare = bättre i allt, och det bästa man äger används alltid.
const RANGORDNAT = ['spo', 'bete', 'bat'];   // allt är rangordnat: det bästa man äger används alltid
const basta = (typ, ager) => typer[typ].filter(x => ager.includes(x.id)).sort((a, b) => b.pris - a.pris)[0] || typer[typ][0];
const START = () => ({ ager: [SPON[0].id, BETEN[0].id, BATAR[0].id], spo: SPON[0].id, bete: BETEN[0].id, bat: BATAR[0].id });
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
  // priset just nu: lägre under en rea (live.js). Rangordningen räknas alltid på det vanliga priset.
  pris: s => Math.round(s.pris * (1 - (window.LIVE ? window.LIVE.rea(typAv(s.id)) : 0) / 100)),
  // finns det något bättre kvar att köpa i kategorin?
  kvar(typ) { return typer[typ].some(s => this.bättreAn(typ, s)); },
  foregaende: (typ, s) => typer[typ][typer[typ].indexOf(s) - 1] || null,
  kop(id) {
    const typ = typAv(id), sak = hitta(typ, id), S = window.SPEL.S, u = lage(), pris = this.pris(sak);
    if (u.ager.includes(id) || S.pengar < pris || !this.bättreAn(typ, sak) || !this.upplast(typ, sak)) return false;
    S.pengar -= pris; u.ager.push(id); u[typ] = id; if (window.Dagbok) window.Dagbok.skriv('kop', id, pris, sak.pris);
    window.SPEL.spara(); window.SPEL.ritaPengar(); this.meddela();
    return true;
  },
  anvand(id) {
    const typ = typAv(id), u = lage();
    if (!u.ager.includes(id) || RANGORDNAT.includes(typ)) return false;
    u[typ] = id; window.SPEL.spara(); this.meddela(); return true;
  },
  // tar bort en sak (från dashboarden, gavor.js). Startsakerna går inte att ta bort, och det bästa som är kvar används.
  taBort(id) {
    const u = lage(); if (!u.ager.includes(id) || START().ager.includes(id)) return false;
    u.ager = u.ager.filter(x => x !== id); lage(); this.meddela(); return true;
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
  for (const b of BETEN) F.BETEN[b.id] = { namn: b.namn, tur: b.sallsynt, storlek: b.storlek, napp: 1 / b.napp, fler: b.fler || 0, arter: null };
});
})();
