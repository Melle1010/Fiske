// ================= VÄRLDARNA =================
// Spelet har flera världar. Norden är den första, och allt som hör till den ligger kvar i de vanliga filerna (data.js, karta.js, utrustning.js ...).
// De andra ligger i var sin mapp, varldar/<id>/, med egna arter, områden, spön, beten, båtar, bossar och bilder. Bara den värld man är i laddas.
//
// Så fungerar det:
//   * Den här filen körs före allt annat innehåll. Den läser i det sparade spelet vilken värld man är i och laddar den världens filer.
//   * De vanliga filerna har kvar Nordens listor, och byter ut dem med VARLD.byt(lista, 'namn') om världen har en egen lista med det namnet.
//     I Norden gör byt() ingenting, så där är allt exakt som förut.
//   * Pengar, utrustning, hink, akvarium, index och fiskekort är egna för varje värld. Namn, level, speltid och båtens utseende följer med överallt.
//     sparning.js sköter det: resten av spelet läser S.pengar, S.idx och så vidare precis som förut, och får alltid världen man är i.
//   * Man byter värld med res(id), då sparas allt och sidan laddas om. Biljetten och bryggan finns i resa.js.
//   * En värld med klar: false finns inte för spelarna. Går bara att prova på den egna datorn: index.html?varld=amazonas
//
// Hur en världs filer ska se ut står i varldar/LASMIG.md. Testas av test/varldar.js.
(() => {
// biljett = vad som krävs för att åka hit första gången: antal arter i världen man kommer från, och vad det kostar där. Alla områden där måste också vara öppna.
// arter = hur många som finns här (indexet visar det utan att ladda världen), i = "i Norden", tecken = så börjar världens alla id (na_kungslax)
const LISTA = [
  { id: 'norden', namn: 'Norden', i: 'i Norden', arter: 124, klar: true },

  { id: 'nordamerika', tecken: 'na', namn: 'Nordamerika', i: 'i Nordamerika', arter: 156, klar: false, fran: 'norden', biljett: { arter: 100, kr: 1000000 } },

  { id: 'amazonas', tecken: 'am', namn: 'Amazonas', i: 'i Amazonas', arter: 200, klar: false, fran: 'nordamerika', biljett: { arter: 125, kr: 1000000 } },

  { id: 'afrika', tecken: 'af', namn: 'Afrika', i: 'i Afrika', arter: 240, klar: false, fran: 'amazonas', biljett: { arter: 160, kr: 1000000 } },

  { id: 'korallhavet', tecken: 'ko', namn: 'Korallhavet', i: 'i Korallhavet', arter: 280, klar: false, fran: 'afrika', biljett: { arter: 192, kr: 1000000 } },
];
const FILER = ['arter', 'karta', 'kustdata', 'utrustning', 'spon', 'batar', 'varianter', 'bossar', 'naturatlas', 'natur', 'faglar'];      // laddas före spelets egna filer, i den här ordningen
const POKALBONUS = .1;          // har man fångat alla arter i en värld är alla fiskar i alla världar värda så här mycket mer

const hitta = id => LISTA.find(v => v.id === id), dok = typeof document !== 'undefined', lokal = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const prov = lokal ? new URLSearchParams(location.search).get('varld') : null;
const finns = id => !!hitta(id) && (hitta(id).klar || id === prov);
const sparad = window.SPARNING ? window.SPARNING.varldNu() : 'norden';
const FORSOK = 'fiske-varldsforsok', minns = n => { try { if (n) sessionStorage.setItem(FORSOK, n); else sessionStorage.removeItem(FORSOK); } catch (e) {} };      // så många gånger världens filer inte har kommit fram, se V.klar
let forsok = 0; try { forsok = +sessionStorage.getItem(FORSOK) || 0; } catch (e) {}
const nu = hitta(prov && finns(prov) ? prov : finns(sparad) && forsok < 3 ? sparad : 'norden'), hemma = nu.id === 'norden';
if (hemma) minns(0);

const data = {}, andras = {};      // data = världen man är i, tomt i Norden. andras = arterna och varianterna i världar som har visats i indexet
const V = window.VARLD = {
  LISTA, POKALBONUS, id: nu.id, nu, hemma, data, finns, hitta,
  // finns det mer än Norden? Innan dess syns inget av det här i spelet
  get flera() { return LISTA.some(v => v.id !== 'norden' && finns(v.id)); },
  // en världs fil lägger in sitt innehåll: VARLD.lagg('amazonas', { arter: [...] })
  lagg(id, d) { if (id === nu.id) Object.assign(data, d); (andras[id] = andras[id] || {}); if (d.arter) andras[id].arter = d.arter; if (d.saga) andras[id].saga = d.saga; if (d.varianter) andras[id].varianter = d.varianter; },
  // byter innehållet i en lista eller ett objekt mot världens eget, på plats. Finns inget eget är det kvar som det var
  byt(x, namn) {
    const ny = data[namn]; if (!ny) return x;
    if (Array.isArray(x)) x.splice(0, x.length, ...ny); else { for (const k in x) delete x[k]; Object.assign(x, ny); }
    return x;
  },
  // var en bild ligger: bild('karta.png') är img/karta.png i Norden och img/varldar/amazonas/karta.png i Amazonas
  bild: fil => (hemma ? 'img/' : `img/varldar/${nu.id}/`) + fil,
  // webbläsarens lager för sådant som inte ligger i det sparade spelet (uppfiskade platser, fångade bossar): ett för varje värld
  nyckel: namn => hemma ? namn : `${namn}-${nu.id}`,
  // världspokalerna: så mycket mer är alla fiskar värda (samlingar.js delar ut dem)
  bonus: () => V.flera && window.SPEL ? 1 + POKALBONUS * Object.keys(window.SPEL.S.varldspokaler || {}).filter(id => hitta(id)).length : 1,
  get hem() { return (data.omraden && data.omraden[0] || { id: 'hemsjon' }).id; },      // området man börjar i
  // hämtar världens filer innan man åker dit (resa.js), så att de ligger i telefonen när sidan laddas om. Går det inte stannar man kvar
  forbered: id => id === 'norden' ? Promise.resolve() : Promise.race([Promise.all(FILER.map(f => fetch(`varldar/${id}/${f}.js${version}`).then(r => r.ok ? r.blob() : Promise.reject(new Error(f))))), new Promise((_, fel) => setTimeout(fel, 40e3, new Error('långsamt')))]),
  // arterna i en annan värld och hur varianterna heter och ser ut där, till indexet. Ger { arter, saga, varianter }. Världens stil.css hämtas också:
  // därför får inget i den ändra något utanför världen (allt börjar på världens tecken, .look-am-smaragd, eller på [data-varld=amazonas])
  hamta(id) {
    if (id === 'norden') return Promise.resolve({ arter: window.NORDENS_ARTER || window.ARTER, saga: V.NORDENS_SAGA });
    if (andras[id] && andras[id].arter && andras[id].varianter) return Promise.resolve(andras[id]);
    const ladda = (typ, egenskaper) => new Promise((ok, fel) => { const s = Object.assign(document.createElement(typ), egenskaper); s.onload = ok; s.onerror = () => { s.remove(); fel(new Error(id)); }; document.head.appendChild(s); }), fil = f => `varldar/${id}/${f}${version}`;
    return Promise.all([ladda('script', { src: fil('arter.js') }), ladda('script', { src: fil('varianter.js') }), ladda('link', { rel: 'stylesheet', href: fil('stil.css') }).catch(() => {})]).then(() => andras[id].arter ? andras[id] : Promise.reject(new Error(id)));
  },
};

// världens egna filer. document.write gör att de körs direkt efter den här, före nästa skript i index.html. Versionen är den som den här filen har (test/version.js)
const version = dok && document.currentScript ? new URL(document.currentScript.src).search : '';
if (!hemma && dok) document.write(`<link rel="stylesheet" href="varldar/${nu.id}/stil.css${version}">` + FILER.map(f => `<script src="varldar/${nu.id}/${f}.js${version}" onerror="VARLD.fattas=1"><\/script>`).join('') + '<script>VARLD.klar()<\/script>');
// Kom en av filerna inte fram (dåligt nät) får spelet inte starta: då hade Nordens lista gällt i stället, och man hade fått världens alla pokaler på en gång,
// fångat Nordens fiskar här eller köpt Nordens saker. Skeppet visas medan vi försöker igen, och går det inte efter tre gånger är man hemma i Norden, som finns i
// telefonen. <plaintext> gör att resten av index.html inte körs.
function igen() {
  minns(forsok + 1); setTimeout(() => location.reload(), 2500);
  if (!document.getElementById('resaTacke')) document.write(`<div class="resa-tacke redan"><div class="resa-hav"><img src="img/resa/skepp-sida.webp" alt=""></div><b>${nu.namn}</b></div>`);
  document.write('<plaintext style="display:none">');
}
// alla filer är inne: lägg ihop områdena (karta.js) med vilka arter som finns i dem (arter.js), och lås ändringar
V.klar = () => {
  if (dok) { if (V.fattas || !data.arter || !data.omraden) return igen(); minns(0); }
  for (const o of data.omraden || []) o.arter = (data.fiskar || {})[o.id] || {};
  window.dispatchEvent(new Event('varld-klar'));
};
// världens egna påhitt (twist.js) laddas sist, när kartan och 3D-vyn finns. index.html anropar den
// och före dem vattenfallen (data.fall), vraken och vulkanen (data.vrak, data.vulkan), som lägger sig i MARKEN och ritas av bat.js och pov3d.js
V.laddaTwist = () => { if (!hemma) document.write([...(data.fall ? ['fall'] : []), ...(data.vrak || data.vulkan ? ['vrak'] : []), nu.id + '/twist'].map(f => `<script src="varldar/${f}.js${version}"><\/script>`).join('')); };
if (dok) document.documentElement.dataset.varld = nu.id;      // så att css kan se skillnad
})();
