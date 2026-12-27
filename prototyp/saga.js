// ================= SAGOFISKAR =================
// Tio stora fantasifiskar (Melvin 2026-12-22). De finns på kroken: en jätteliten chans varje gång man kastar, var man än är. Och ännu mer sällan
// ligger en av dem som boss på kartan i tio minuter (autoSaga i boss.js). Allt här handlar om dem på kroken.
// Nappar en blir det samma kamp som mot en boss (boss.js), men den orkar bara tre drag. Man kan inte förlora: slutar man mitt i,
// eller stänger spelet, är samma fisk kvar på nästa kast och lika trött.
//
// Utrustning och platser påverkar inte chansen, bara liveeventet Sagofiske (5 gånger så stor, live.js). De man inte har fångat kommer först,
// så att alla tio går att få.
// De räknas för sig (S.saga) och inte bland de 124 arterna, så "Komplett", fiskekorten och gamla sparade spel tappar ingenting.
//   S.saga   = { id: { antal, tyngst, bast, forst } }   de man har fångat
//   S.sagaNu = { id, kraft, fro }                       den man slåss mot just nu. fro bestämmer vikten och värdet
//
// Lägg till en: en rad här och bilderna från fiskar/saga/rita_saga.py, sedan node test/sparfiler.js --lagg-till
//   boss.js    kampen: borja(fisk)          bat.js     frågar slump() när flötet landar
//   app.js     sagoFisk(), fångstkortet och indexet          saga.css   kortens bakgrund
// Testa: Saga.nasta = 'drakgaddan' i konsolen, så nappar den på nästa kast.
(() => {
const CHANS = 1 / 1000;       // per kast, för någon av de tio
const ORK = 3;                // så många drag orkar den (plupparna högst upp)
const VARDE = 3;              // gånger snittet för en boss på samma level (BOSS_SNITT i app.js). En boss på nivå 3 är värd 2,3 (2 gånger BOSS_MER)
// min/max = kilo. langd = meter i 3D-vyn (bossarna är 6,6 till 7, de här ska vara mindre men ändå stora), tjock = kroppens bredd mot höjden, oga = var ögat är i bilden (0–1), som i boss.js
const FISKAR = [
  { id: 'drakgaddan', namn: 'Drakgäddan', latin: 'Esox draconis', min: 400, max: 900, langd: 5.4, tjock: .62, oga: [.87, .59] },
  { id: 'enhorningslaxen', namn: 'Enhörningslaxen', latin: 'Salmo unicornis', min: 250, max: 600, langd: 5, tjock: .62, oga: [.839, .454] },
  { id: 'fenixfisken', namn: 'Fenixfisken', latin: 'Perca phoenix', min: 200, max: 500, langd: 4.9, tjock: .6, oga: [.892, .499] },
  { id: 'isdrottningen', namn: 'Isdrottningen', latin: 'Sander glacialis', min: 300, max: 700, langd: 5, tjock: .62, oga: [.881, .546] },
  { id: 'mankarpen', namn: 'Månkarpen', latin: 'Cyprinus lunaris', min: 400, max: 900, langd: 4.5, tjock: .58, oga: [.883, .529] },
  { id: 'trollmalen', namn: 'Trollmalen', latin: 'Silurus trollus', min: 600, max: 1400, langd: 5.2, tjock: .85, oga: [.867, .47] },
  { id: 'nackrosfisken', namn: 'Näckrosfisken', latin: 'Carassius nymphaeus', min: 250, max: 550, langd: 4.6, tjock: .56, oga: [.893, .479] },
  { id: 'askhajen', namn: 'Åskhajen', latin: 'Lamna tonitrus', min: 900, max: 2000, langd: 5.6, tjock: .75, oga: [.884, .51] },
  { id: 'sjokungen', namn: 'Sjökungen', latin: 'Rex aquarum', min: 800, max: 1800, langd: 5, tjock: .62, oga: [.891, .522] },
  { id: 'storsjoodjuret', namn: 'Storsjöodjuret', latin: 'Serpens storsjoensis', min: 2000, max: 5000, langd: 6.4, tjock: .8, oga: [.93, .42] },
];
if (window.SPRAK) window.SPRAK.lista(FISKAR, 'namn');      // på engelska om spelet är det (sprak.js)
if (window.VARLD) { window.VARLD.NORDENS_SAGA = [...FISKAR]; window.VARLD.byt(FISKAR, 'saga'); }      // varje värld har sina egna sagofiskar (varld.js)
// saga = skiljer dem från arterna i data.js. img = kortet och indexet, bild = 3D-vyn
for (const f of window.VARLD ? new Set([...window.VARLD.NORDENS_SAGA, ...FISKAR]) : FISKAR) Object.assign(f, { saga: true, r: 'l', look: 'vanlig', img: f.img || `img/saga/${f.id}.webp`, bild: f.bild || `img/saga/${f.id}-stor.webp` });
const FISK = Object.fromEntries(FISKAR.map(f => [f.id, f]));
const S = () => window.SPEL.S;

// Vilken sagofisk nappar på det här kastet? Oftast ingen (null). Syns inte för spelaren förrän den har huggit.
function slump() {
  const s = S(), kvar = s.sagaNu && FISK[s.sagaNu.id], bestamd = FISK[Saga.nasta] || FISK[s.nasta && s.nasta[0] && s.nasta[0].sp];      // s.nasta = Melvin har bestämt nästa fångst (gavor.js)
  let f = kvar || bestamd || null;
  if (!f && Math.random() < CHANS * (window.LIVE ? window.LIVE.mer('saga') : 1)) {
    const nya = FISKAR.filter(x => !(s.saga && s.saga[x.id])), lista = nya.length ? nya : FISKAR;
    f = lista[Math.floor(Math.random() * lista.length)];
  }
  if (f) new Image().src = f.bild;              // hämtas medan man väntar på napp
  return f;
}
// fångstkortet är stängt. Var fisken boss på kartan rörs inte den som man kanske har kvar på kroken (S.sagaNu)
function klar() { const b = window.Boss.nu; if (!b || b.gast) delete S().sagaNu; }
// kampen börjar: härifrån är fisken spelarens, även om spelet stängs. Ger hur mycket den orkar
function borja(f) {
  const s = S();
  if (!s.sagaNu || s.sagaNu.id !== f.id) {
    if (Saga.nasta === f.id) Saga.nasta = ''; else if (s.nasta && s.nasta[0] && s.nasta[0].sp === f.id) s.nasta.shift();
    s.sagaNu = { id: f.id, kraft: ORK, fro: Math.random().toString(36).slice(2) }; window.SPEL.spara();
  }
  return s.sagaNu.kraft = Math.max(1, Math.min(ORK, Math.round(s.sagaNu.kraft) || ORK));
}
// Melvin har bestämt de närmaste kasten i dashboarden (gavor.js). vad = en sagofisks id, 'slump' (helst en som saknas), 'alla' (en av varje)
// eller 'ingen' (ångra). De ligger först i S.nasta och märks inte förrän de nappar. En fisk som man redan har börjat dra i rörs inte.
function bestam(vad, antal = 1) {
  const s = S(), ko = s.nasta || [], sagor = ko.filter(n => FISK[n.sp]), andra = ko.filter(n => !FISK[n.sp]), lagg = f => sagor.push({ sp: f.id });
  if (vad === 'ingen') sagor.length = 0;
  else if (vad === 'alla') FISKAR.forEach(lagg);
  else for (let i = 0; i < antal; i++) {
    const nya = FISKAR.filter(x => !(s.saga && s.saga[x.id]) && !(s.sagaNu && s.sagaNu.id === x.id) && !sagor.some(n => n.sp === x.id)), lista = nya.length ? nya : FISKAR;
    const f = vad === 'slump' ? lista[Math.floor(Math.random() * lista.length)] : FISK[vad]; if (f) lagg(f);
  }
  s.nasta = [...sagor, ...andra].slice(0, 50); if (!s.nasta.length) delete s.nasta;
  window.SPEL.spara();
}
// de som är bestämda, i ordning, till dashboarden. Den man har börjat dra i kommer alltid först.
const kommande = () => [S().sagaNu, ...(S().nasta || []).map(n => ({ id: n.sp }))].filter(n => n && FISK[n.id]).map(n => n.id);
function drag(kraft) { if (S().sagaNu) { S().sagaNu.kraft = kraft; window.SPEL.spara(); } }

const Saga = window.Saga = { CHANS, ORK, VARDE, FISKAR, FISK, slump, borja, drag, klar, bestam, kommande, nasta: '' };
})();
