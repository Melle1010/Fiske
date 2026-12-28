// ================= BÅTENS UTSEENDE: vad man kan välja, vad som är valt och bilderna av båtarna =================
// Spelaren kan ändra färg, mönster, flagga, troféer och prylar på sin båt (Butik, Båtar, "Ändra utseende"). Allt är ren dekoration: inget här
// ändrar fart, tur eller något annat. Allt utom den vanliga båten låses upp (Melvin 2026-12-22): några saker kommer i början, och resten är något
// att samla på långt efter att allt annat i spelet är klart. Det man har låst upp kan aldrig försvinna. Utseendet följer med till nästa båt.
//
//   batstil.js    den här filen: listorna, det sparade, och bilderna av båtarna ovanifrån till kartan och butiken (även andra spelares)
//   batvy.js      vyn där man väljer. Den ritar också bilderna        batscen.js  vattnet, himlen och ljuset i vyn
//   bat3d.js      båten i 3D (ytorna i img/batstil/)                  batsaker.js flaggor, troféer och prylar i 3D, även i 3D-vyn när man fiskar
//   batvarldar.js det som hör till de andra världarna: varje ny värld man reser till har egna saker, som låses upp av det man gör där (Melvin 2026-12-23)
//   batsaker-varldar.js   de sakerna i 3D
//
// I det sparade spelet (allt får saknas): S.batstil = { farg, monster, flagga, flote, trofeer: [id|null x 3], prylar: [id] }
//   S.batUpp = { 'flagga-pirat': 1 | 0 }   det man har låst upp. 0 = nytt, man har inte öppnat vyn sedan dess
//   S.batMott = { haj: 3, mork: 1, guldhaj: 2, storgadda: 1, natt: 40, 'kust-jatte': 2 }   så många gånger man har mött hajarna (haj = alla sorter) och fångat bossarna, och
//                                          fiskar fångade på natten, och gånger man har fångat något i varje sorts kustområde. Det finns inte någon annanstans i det sparade spelet
//                                          I en annan värld skrivs samma sak också upp för bara den: { natt: 40, na_natt: 12, 'na_kust-jatte': 1 }. Bossarnas id börjar redan på världens tecken
// Till servern och de andra spelarna skickas stilen som en kort text, se kod(). Tom text = båten ser ut som vanligt.
//
// Lägg till något: se batdesign/LASMIG.md. Byt aldrig namn på ett id.
//
// krav = så låser man upp saken (saknas = finns från början). Vad varje sort räknar står i MATT, och texten i kravtext(). Hur lång tid allt tar räknas
// ut av BATSAK=300 node balans/simulera.js 12. Kör den när ett krav ändras: listan nedan är ungefär i den ordning som sakerna kommer.
//   ['kop', kr]     köps för pengar. ['kop', kr, 'allt'] = först när alla spön, beten och båtar är köpta, så att ingen råkar lägga pengar på färg
//                   som skulle ha räckt till ett bättre spö
(() => {
const TXT = window.TXT || ((s, ...v) => s.raw ? String.raw({ raw: s }, ...v) : s);      // engelska om spelet är det (sprak.js). Utanför spelet är det alltid svenska
// ---------- listorna ----------
const FARGER = [
  { id: 'original', namn: 'Original' },
  { id: 'himmel', namn: 'Ljusblå', hex: '#58a8dc', m: '#ffffff', krav: ['antal', 20] },
  { id: 'vit', namn: 'Vit', hex: '#f1f0ea', m: '#1d4e86', krav: ['kop', 500] },
  { id: 'gron', namn: 'Grön', hex: '#26774a', m: '#f6eec9', krav: ['fisk', 'gadda', 15] },
  { id: 'orange', namn: 'Orange', hex: '#e8641c', m: '#ffffff', krav: ['level', 20] },
  { id: 'turkos', namn: 'Turkos', hex: '#129a9c', m: '#ffffff', krav: ['kust', 6] },
  { id: 'gul', namn: 'Solgul', hex: '#f4b71c', m: '#17335e', krav: ['kop', 8000] },
  { id: 'rod', namn: 'Röd', hex: '#c4202a', m: '#ffffff', krav: ['fisk', 'roding', 50] },
  { id: 'svart', namn: 'Svart', hex: '#1a1d23', m: '#ffcc47', krav: ['kop', 60000] },
  { id: 'rosa', namn: 'Rosa', hex: '#e8659a', m: '#ffffff', krav: ['fisk', 'lax', 25] },
  { id: 'lila', namn: 'Lila', hex: '#6d3bb0', m: '#ffe08a', krav: ['natt', 1500] },
  { id: 'silver', namn: 'Silver', hex: '#e9edf1', m: '#1b3f78', yta: [1, .24, 0], krav: ['kop', 2e6, 'allt'] },
  { id: 'guld', namn: 'Guld', hex: '#ffcb62', m: '#7d1420', yta: [1, .22, 0], krav: ['kop', 5e6, 'allt'] },
  { id: 'marin', namn: 'Marinblå', hex: '#1b3f78', m: '#ffffff', krav: ['kust', 17] },
  { id: 'parlemor', namn: 'Pärlemor', hex: '#ece6ee', m: '#6d3bb0', yta: [.15, .2, 1], krav: ['look', 'diamant', 40] },
  { id: 'norrsken', namn: 'Norrsken', hex: '#0f8f7a', m: '#ffffff', yta: [.35, .24, 2], krav: ['look', 'norrsken', 1] },
];
// mönstrets färg när båten har sin vanliga färg
const ORIGINAL_M = { traeka: '#f7f1e2', plast: '#1d4e86', alu: '#1b3f78', snabb: '#ffffff', fiskebat: '#f6eec9', lyx: '#f4dca0' };
if (window.VARLD) for (const b of window.VARLD.data.batar || []) if (b.bygg) ORIGINAL_M[b.id] = b.bygg.monster || '#ffffff';      // båtarna i de andra världarna (varldar/<värld>/batar.js)

const MONSTER = [
  { id: 'inget', namn: 'Inget' },
  { id: 'dubbel', namn: 'Två ränder', krav: ['level', 10] },
  { id: 'vagor', namn: 'Vågor', krav: ['antal', 300] },
  { id: 'rand', namn: 'Rand', krav: ['kop', 1500] },
  { id: 'rutor', namn: 'Rutor', krav: ['kop', 30000] },
  { id: 'fjall', namn: 'Fiskfjäll', krav: ['arter', 100] },
  { id: 'blixt', namn: 'Blixt', krav: ['orig', 'stormfodd', 50] },
  { id: 'lagor', namn: 'Lågor', krav: ['look', 'glodande', 100] },
  { id: 'hajgap', namn: 'Hajgap', krav: ['haj', 48] },
];
const FLAGGOR = [
  { id: 'ingen', namn: 'Ingen' },
  { id: 'sverige', namn: 'Sverige', krav: ['antal', 5] },
  { id: 'skane', namn: 'Skåne', krav: ['kop', 3000] },
  { id: 'norge', namn: 'Norge', krav: ['omrade', 'fjallsjon'] },
  { id: 'finland', namn: 'Finland', krav: ['fisk', 'gos', 25] },
  { id: 'pirat', namn: 'Pirat', krav: ['mork', 2] },
  { id: 'mal', namn: 'Målflagga', krav: ['allt'] },
  { id: 'regnbage', namn: 'Norrland', krav: ['fisk', 'harr', 40] },      // var regnbågen förut, se batsaker.js. Id:t får aldrig ändras
  { id: 'fiske', namn: 'Fiskeflaggan', krav: ['antal', 10000] },
  { id: 'danmark', namn: 'Danmark', krav: ['fisk', 'rodspatta', 100] },
  { id: 'guld', namn: 'Guldflagga', krav: ['pokaler'] },
];
// Tre får plats: fören och de två hörnen på akterbänken. Pokalerna är de man har fått för alla arter i en sjö (samlingar.js, pokal3d.js).
const SJO = { skogstjarnen: 'Skogstjärnen', hemsjon: 'Hemsjön', storsjon: 'Storsjön', myrtjarnen: 'Myrtjärnen', langsjon: 'Långsjön', fjallsjon: 'Fjällsjön', skargarden: 'Skärgården', havet: 'Havet' };
const pokal = sjo => ({ id: 'pokal-' + sjo, namn: TXT`${TXT(SJO[sjo])}s pokal`, krav: ['sjo', sjo] });
const TROFEER = [
  pokal('skogstjarnen'), pokal('hemsjon'), pokal('storsjon'), pokal('myrtjarnen'),
  pokal('langsjon'), pokal('fjallsjon'), pokal('skargarden'), pokal('havet'),
  { id: 'rekord', namn: 'Din tyngsta fisk', krav: ['kg', 25] },
  { id: 'haj', namn: 'Hajkäften', krav: ['haj', 1] },
  { id: 'gadda', namn: 'Storgäddan', krav: ['boss', 'storgadda'] },
  { id: 'mal', namn: 'Jättemalen', krav: ['boss', 'jattemal'] },
  { id: 'stor', namn: 'Urstören', krav: ['boss', 'urstor'] },
  { id: 'svartkaft', namn: 'Svarta käften', krav: ['mork', 5] },
  { id: 'guldkaft', namn: 'Guldkäften', krav: ['guldhaj', 16] },
  { id: 'drake', namn: 'Drakgäddan', krav: ['saga', 'drakgaddan'] },
  { id: 'kung', namn: 'Sjökungen', krav: ['saga', 'sjokungen'] },
];
// Varje pryl har en egen plats, så alla får vara med samtidigt.
const PRYLAR = [
  { id: 'burk', namn: 'Ljusburk', ljus: true },
  { id: 'lykta', namn: 'Lykta', ljus: true, krav: ['natt', 40] },
  { id: 'fotogen', namn: 'Stormlykta', ljus: true, krav: ['kop', 1200] },
  { id: 'krafta', namn: 'Kräftlykta', ljus: true, krav: ['kop', 6000] },
  { id: 'lanternor', namn: 'Lanternor', ljus: true, krav: ['kop', 15000] },
  { id: 'stralk', namn: 'Strålkastare', ljus: true, krav: ['kop', 40000] },
  { id: 'slinga', namn: 'Ljusslinga', ljus: true, krav: ['kop', 120000] },
  { id: 'vatten', namn: 'Vattenljus', ljus: true, krav: ['kop', 250000] },
  { id: 'fyr', namn: 'Fyrtorn', ljus: true, krav: ['kop', 500000] },
  { id: 'blommor', namn: 'Blomlåda', krav: ['omrade', 'skogstjarnen'] },
  { id: 'fika', namn: 'Fikakorg', krav: ['antal', 100] },
  { id: 'livboj', namn: 'Livboj', krav: ['kop', 800] },
  { id: 'hav', namn: 'Håv', krav: ['arter', 30] },
  { id: 'mas', namn: 'Fiskmås', krav: ['omrade', 'havet'] },
  { id: 'ankare', namn: 'Ankare', krav: ['vikt', 25000] },
];
// Flötet på linan. Alla fungerar likadant och finns från början (Melvin 2026-12-28). Det syns bara för en själv, så det är inte med i kod()
const FLOTEN = [
  { id: 'rodvit', namn: 'Röd och vit', topp: '#d8312a', botten: '#f6f3ea' },
  { id: 'gulbla', namn: 'Gul och blå', topp: '#f2b630', botten: '#1d5f9c' },
  { id: 'gronvit', namn: 'Grön och vit', topp: '#2f9a4c', botten: '#fff2c8' },
  { id: 'rosavit', namn: 'Rosa och vit', topp: '#e76fa6', botten: '#ffffff' },
  { id: 'lilagul', namn: 'Lila och gul', topp: '#7a3fb0', botten: '#f3d44a' },
  { id: 'svartvit', namn: 'Svart och vit', topp: '#14243d', botten: '#e8edf3' },
];
const PLATSER = 3;

const LISTOR = { farg: FARGER, monster: MONSTER, flagga: FLAGGOR, flote: FLOTEN, trofe: TROFEER, pryl: PRYLAR };
// sist kommer de andra världarnas saker (batvarldar.js). Alla finns alltid i listorna, så att en båt ser likadan ut i alla världar och för alla andra. Vilka som syns i vyn: se synlig()
const VB = window.BATVARLDAR, VARLDAR = VB ? VB.VARLDAR : {}; if (VB) for (const typ in LISTOR) LISTOR[typ].push(...VB.lista(typ));
if (window.SPRAK) for (const typ in LISTOR) window.SPRAK.lista(LISTOR[typ], 'namn');
const finns = (typ, id) => LISTOR[typ].some(x => x.id === id);
// platsen på båten: några av världarnas prylar sitter på samma ställe som en av Nordens, och då får bara en av dem vara med
const platsen = id => (PRYLAR.find(p => p.id === id) || {}).plats || id, PRYLPLATSER = new Set(PRYLAR.map(p => p.plats || p.id)).size;

// ---------- stilen ----------
const STANDARD = () => ({ farg: 'original', monster: 'inget', flagga: 'ingen', flote: 'rodvit', trofeer: Array(PLATSER).fill(null), prylar: [] });
// en stil som alltid går att rita, även om den sparade saknas, är trasig eller kommer från en nyare version av spelet
function rena(s) {
  const ut = STANDARD(); if (!s || typeof s !== 'object') return ut;
  for (const typ of ['farg', 'monster', 'flagga', 'flote']) if (finns(typ, s[typ])) ut[typ] = s[typ];
  if (Array.isArray(s.trofeer)) s.trofeer.slice(0, PLATSER).forEach((id, i) => { if (finns('trofe', id) && !ut.trofeer.includes(id)) ut.trofeer[i] = id; });
  if (Array.isArray(s.prylar)) { const sist = {}; for (const id of s.prylar) if (finns('pryl', id)) sist[platsen(id)] = id; ut.prylar = PRYLAR.map(p => p.id).filter(id => sist[platsen(id)] === id); }      // två på samma plats: den som valdes sist
  return ut;
}
// Stilen som text: farg/monster/flagga/trofé,trofé,trofé/pryl,pryl/fisken på rekordtavlan. '' = som vanligt. Servern släpper bara igenom text som ser ut så.
function kod(stil, art = '') {
  const s = rena(stil), t = s.trofeer.map(x => x || '').join(',');
  if (s.farg === 'original' && s.monster === 'inget' && s.flagga === 'ingen' && t === ',,' && !s.prylar.length) return '';
  return [s.farg, s.monster, s.flagga, t, s.prylar.join(','), s.trofeer.includes('rekord') ? art : ''].join('/');
}
function tolka(text) {                      // -> { ...stil, art }
  const [farg, monster, flagga, t = '', p = '', art = ''] = String(text || '').split('/');
  return { ...rena({ farg, monster, flagga, trofeer: t.split(','), prylar: p.split(',') }), art };
}
const flote = () => FLOTEN.find(f => f.id === (window.SPEL.S.batstil || {}).flote) || FLOTEN[0];      // spelarens flöte: { topp, botten } är färgerna (bat.js och pov3d.js)
const malad = s => s.farg !== 'original';   // är insidan också målad, så att 3D-vyn behöver en egen bild av skrovet?

// ---------- mönstren, ritade på båtens sida ----------
// Bilden är 2048 x 250: vänster = aktern, höger = fören, överkanten = relingen, nederkanten = under vattnet.
// grund = det som är målat på sidan från början (bygg.malning i en annan världs batar.js), när båten har sin vanliga färg
function ritaSida(x, W, H, farg, monster, original, grund) {
  x.clearRect(0, 0, W, H);
  if (farg.rita) { x.save(); farg.rita(x, W, H); x.restore(); } else if (farg.hex) { x.fillStyle = farg.hex; x.fillRect(0, 0, W, H); } else if (grund) { x.save(); grund(x, W, H); x.restore(); }
  const m = farg.m || original; x.fillStyle = x.strokeStyle = m; x.lineJoin = x.lineCap = 'round';
  const band = (y, h) => x.fillRect(0, y, W, h);
  if (VB && VB.MONSTER[monster]) { x.save(); VB.MONSTER[monster](x, W, H); x.restore(); }
  switch (monster) {
    case 'rand': band(H * .24, H * .17); break;
    case 'dubbel': band(H * .2, H * .12); band(H * .39, H * .055); break;
    case 'vagor': {
      const vag = (y, a, l, f) => { x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W; i += 6) x.lineTo(i, y - a * (Math.sin(i / l + f) + .35 * Math.sin(i / l * 2 + f * 2))); x.lineTo(W, H); x.fill(); };
      x.globalAlpha = .45; vag(H * .42, 19, 34, 1.2); x.globalAlpha = 1; vag(H * .6, 17, 34, 0); break;
    }
    case 'rutor': { const s = H * .125; for (let i = 0; i * s < W; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) x.fillRect(i * s, H * .18 + j * s, s + .5, s + .5); band(H * .18 - 5, 5); band(H * .18 + 2 * s, 5); break; }
    case 'fjall': {
      const r = 34; x.lineWidth = 5.5;
      for (let j = -1; j * r * .78 < H + r; j++) for (let i = -1; i * r * 1.9 < W + r; i++) { const cx = i * r * 1.9 + (j % 2 ? r * .95 : 0), cy = j * r * .78, t = Math.max(0, Math.min(1, (cx / W - .12) / .5)); if (t <= 0) continue; x.globalAlpha = .16 * t; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI); x.fill(); x.globalAlpha = .85 * t; x.beginPath(); x.arc(cx, cy, r, .12, Math.PI - .12); x.stroke(); }
      x.globalAlpha = 1; break;
    }
    case 'blixt': {
      x.beginPath(); const p = [[.97, .30], [.70, .20], [.73, .38], [.46, .24], [.49, .43], [.2, .27], [.23, .45], [.02, .34]], q = [[.02, .39], [.27, .62], [.24, .44], [.54, .60], [.51, .42], [.79, .54], [.76, .37], [.97, .30]];
      [...p, ...q].forEach(([u, v], i) => i ? x.lineTo(u * W, v * H) : x.moveTo(u * W, v * H)); x.fill(); break;
    }
    case 'lagor': {                          // tungor från fören, tre färger ovanpå varandra
      const spets = [[.46, .1], [.27, .37], [.5, .6], [.34, .88]], hak = [[.76, .25], [.68, .5], [.74, .75]];
      for (const [f, k] of [['#b3140f', 1], ['#f0641a', .8], ['#ffd34a', .56]]) {
        const X = u => W * (1 - (1 - u) * k), Y = v => H * (.5 + (v - .5) * (.4 + .6 * k)), kurva = (a, b, c, d, e, g) => x.bezierCurveTo(X(a), Y(b), X(c), Y(d), X(e), Y(g));
        x.fillStyle = f; x.beginPath(); x.moveTo(W, Y(-.06)); let [pu, pv] = [1, -.06];
        spets.forEach(([u, v], i) => {
          kurva(i ? pu - .005 : .9, i ? pv + .12 : -.02, u + .2, v + (i % 2 ? .1 : -.06), u, v);
          const [hu, hv] = hak[i] || [1, 1.06]; kurva(u + .12, v + (i % 2 ? -.02 : .06), hak[i] ? hu - .01 : .85, hv - .11, hu, hv); [pu, pv] = [hu, hv];
        }); x.lineTo(W, Y(1.06)); x.fill();
      }
      break;
    }
    case 'hajgap': {
      const X = u => W * u, Y = v => H * v; x.fillStyle = '#7d1018'; x.strokeStyle = '#14161a'; x.lineWidth = 7;
      const gap = () => { x.beginPath(); x.moveTo(X(1), Y(.44)); x.quadraticCurveTo(X(.86), Y(.46), X(.68), Y(.36)); x.quadraticCurveTo(X(.7), Y(.6), X(.8), Y(.76)); x.quadraticCurveTo(X(.9), Y(.86), X(1), Y(.84)); }; gap(); x.fill();
      x.save(); gap(); x.lineTo(X(1), Y(.44)); x.clip(); x.fillStyle = '#ffffff';
      for (let i = 0; i < 12; i++) { const u = .7 + i * .0262, y = .37 + .085 * Math.min(1, i / 7); x.beginPath(); x.moveTo(X(u - .014), Y(y - .06)); x.lineTo(X(u + .014), Y(y - .04)); x.lineTo(X(u + .002), Y(y + .15)); x.fill(); }
      for (let i = 0; i < 10; i++) { const u = .745 + i * .0262, y = .70 + .15 * Math.sin(Math.min(1, i / 6) * 1.5); x.beginPath(); x.moveTo(X(u - .013), Y(y + .06)); x.lineTo(X(u + .013), Y(y + .08)); x.lineTo(X(u + .001), Y(y - .12)); x.fill(); }
      x.restore(); gap(); x.stroke();
      x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(X(.80), Y(.2), 34, 21, .12, 0, 7); x.fill(); x.lineWidth = 6; x.stroke(); x.fillStyle = '#14161a'; x.beginPath(); x.arc(X(.804), Y(.205), 12, 0, 7); x.fill();
      x.lineWidth = 6; x.strokeStyle = m; for (const k of [0, 1, 2]) { x.beginPath(); x.moveTo(X(.60 - k * .018), Y(.24)); x.quadraticCurveTo(X(.588 - k * .018), Y(.42), X(.60 - k * .018), Y(.6)); x.stroke(); }
      break;
    }
  }
  x.globalAlpha = 1;
}

// ---------- kraven ----------
// Så långt har man kommit: [nu, mål]. D = spelarens siffror, från det sparade spelet (siffror() nedan) eller den simulerade spelaren (balans/simulera.js).
const MATT = {
  antal: (D, n) => [D.antal, n], arter: (D, n) => [D.arter, n], vikt: (D, n) => [D.vikt, n], kg: (D, n) => [D.kg, n], level: (D, n) => [D.level, n],
  natt: (D, n) => [D.mott('natt'), n], haj: (D, n) => [D.mott('haj'), n], mork: (D, n) => [D.mott('mork'), n], guldhaj: (D, n) => [D.mott('guldhaj'), n], boss: (D, id) => [D.mott(id), 1],
  kust: (D, n) => [D.kuster, n],      // så många av kustområdenas sorter (kuster.js) har man fångat något i
  fisk: (D, id, n) => [D.fisk(id), n], saga: (D, id) => [D.saga(id), 1],
  look: (D, id, n) => [D.med('look', id), n], orig: (D, id, n) => [D.med('orig', id), n],      // så många olika arter har man fångat med det utseendet eller ursprunget
  omrade: (D, id) => [D.omrade(id) ? 1 : 0, 1], sjo: (D, id) => D.sjo(id), pokaler: D => D.pokaler(), allt: D => D.allt(), varld: D => D.varld(),
};
const framsteg = (k, D) => k[0] === 'kop' ? null : MATT[k[0]](D, ...k.slice(1));
const FISK = { harr: ['en harr', 'harrar'], gadda: ['en gädda', 'gäddor'], gos: ['en gös', 'gösar'], roding: ['en röding', 'rödingar'], lax: ['en lax', 'laxar'], rodspatta: ['en rödspätta', 'rödspättor'] };
const LOOK = { glodande: ['en glödande fisk', 'glödande fiskar'], diamant: ['en diamantfisk', 'diamantfiskar'], regnbage: ['en regnbågsfisk', 'regnbågsfiskar'], norrsken: ['en norrskensfisk', 'norrskensfiskar'], stormfodd: ['en stormfödd fisk', 'stormfödda fiskar'] };
// i en annan värld heter några av dem något annat (fisk: ['en smaragdfisk', 'smaragdfiskar'] i varianter.js), men de räknas ihop från alla världar
for (const g of Object.values(window.VARLD && window.VARLD.data.varianter || {})) for (const id in g) if (LOOK[id] && g[id].fisk) LOOK[id] = g[id].fisk;
const BOSS = { storgadda: 'Storgäddan', jattemal: 'Jättemalen', urstor: 'Urstören' }, SAGA = { drakgaddan: 'Drakgäddan', sjokungen: 'Sjökungen' };
const tusen = n => Math.round(n).toLocaleString(window.SPRAK ? window.SPRAK.lokal : 'sv-SE'), ganger = n => n > 1 ? TXT` ${tusen(n)} gånger` : '';
const TEXT = {
  antal: n => TXT`Fånga ${tusen(n)} fiskar`, arter: n => TXT`Fånga ${n} olika arter`, vikt: n => TXT`Fånga ${tusen(n)} kg fisk`, kg: n => TXT`Fånga en fisk på minst ${n} kg`, level: n => TXT`Nå nivå ${n}`,
  natt: n => TXT`Fånga ${tusen(n)} fiskar på natten`, haj: n => TXT('Möt en haj') + ganger(n), mork: n => TXT('Möt den mörka hajen') + ganger(n), guldhaj: n => TXT('Möt guldhajen') + ganger(n), boss: id => TXT`Fånga ${TXT(BOSS[id])}`, kust: n => TXT`Fiska i ${n} olika färgade områden vid stranden`,
  fisk: (id, n) => TXT`Fånga ${n > 1 ? n + ' ' + TXT(FISK[id][1]) : TXT(FISK[id][0])}`, saga: id => TXT`Fånga ${TXT(SAGA[id])}`,
  look: (id, n) => n > 1 ? TXT`Fånga ${TXT(LOOK[id][1])} av ${n} olika arter` : TXT`Fånga ${TXT(LOOK[id][0])}`, orig: (id, n) => TEXT.look(id, n),
  omrade: id => TXT`Lås upp ${TXT(SJO[id])}`, sjo: id => TXT`Fånga alla arter i ${TXT(SJO[id])}`, pokaler: () => TXT('Få pokalen i varje sjö'), allt: () => TXT('Köp alla spön, beten och båtar'),
  kop: (n, forst) => forst ? TXT('Går att köpa när du har alla spön, beten och båtar') : TXT`Kostar ${tusen(n)} kr`,
};
const kravtext = k => TEXT[k[0]](...k.slice(1));
// världarnas saker: samma texter, och vilken värld det gäller. Det som bara finns i en värld (områden, bossar, fiskar) behöver inte säga det
const VID = /(kusten|fallen|bergen|forsarna|udden|branten|revlan|revet|rev|torget|barriären|vraket|motet|mötet|ön|byn|atollen|zanzibar)$/i;
function sakText(sak) {
  const k = sak.krav, v = VARLDAR[sak.varld]; if (!v) return kravtext(k); if (sak.text) return TXT(sak.text);
  const namn = k[0] === 'omrade' || k[0] === 'sjo' ? v.pokaler[k[1]][2] : '';
  return k[0] === 'omrade' ? TXT`Lås upp ${TXT(namn)}` : k[0] === 'sjo' ? VID.test(namn) ? TXT`Fånga alla arter vid ${TXT(namn)}` : TXT`Fånga alla arter i ${TXT(namn)}` : k[0] === 'boss' ? TXT`Fånga ${TXT(v.bossar[k[1]])}` : k[0] === 'varld' ? TXT`Fånga alla arter ${TXT(v.i)}` : `${kravtext(k)} ${TXT(v.i)}`;
}

const B = window.BATSTIL = { FARGER, MONSTER, FLAGGOR, FLOTEN, flote, TROFEER, PRYLAR, PLATSER, ORIGINAL_M, LISTOR, SJO, VARLDAR, PRYLPLATSER, platsen, STANDARD, rena, kod, tolka, malad, ritaSida, framsteg, kravtext, sakText, oppen: false };
if (!window.SPEL) return;                   // dashboarden och testerna behöver bara listorna

// ---------- det man har låst upp ----------
const S = () => window.SPEL.S, arObjekt = x => !!x && typeof x === 'object' && !Array.isArray(x);
const upp = () => arObjekt(S().batUpp) ? S().batUpp : (S().batUpp = {});
const mott = () => arObjekt(S().batMott) ? S().batMott : (S().batMott = {});
const tal = x => typeof x === 'number' && isFinite(x) ? x : 0;
// Båtens utseende följer med till alla världar, så allt man har gjort räknas ihop. Nordens sjöar och pokaler ligger i S.varldar.norden medan man är borta (varld.js)
function siffror() {
  const s = S(), hemma = !window.VARLD || window.VARLD.hemma, V = [s, ...Object.values(s.varldar || {})], N = hemma ? s : (s.varldar || {}).norden || {}, NP = N.pokaler || {};
  const D = varldens(s), varlden = nyVarldsraknare(), idx = V.flatMap(v => Object.values(v.idx || {})), saga = V.flatMap(v => Object.values(v.saga || {})), sum = (l, f) => l.reduce((n, x) => n + tal(f(x)), 0);
  if (V.length === 1) return { ...D, varlden };
  return { ...D, varlden, antal: sum([...idx, ...saga], e => e && e.antal), arter: idx.length, vikt: sum(V, v => v.totKg), kg: Math.max(0, ...[...idx, ...saga].map(e => tal(e && e.tyngst))),
    fisk: id => sum(V, v => ((v.idx || {})[id] || {}).antal), saga: id => sum(V, v => ((v.saga || {})[id] || {}).antal), med: (typ, id) => idx.filter(e => e && e[typ] && e[typ][id]).length,
    ...(hemma ? {} : { omrade: id => id === 'hemsjon' || !!(N.omraden && N.omraden[id]), sjo: id => [NP[id] ? 1 : 0, 1], pokaler: () => [Object.keys(NP).length, Object.keys(SJO).length] }) };
}
function varldens(s) {
  const idx = Object.values(s.idx || {}), saga = s.saga || {}, summa = l => l.reduce((n, e) => n + tal(e && e.antal), 0), P = window.Samlingar, U = window.UTRUSTNING;
  return {
    antal: summa(idx) + summa(Object.values(saga)), arter: idx.length, vikt: tal(s.totKg), kg: Math.max(0, ...idx.concat(Object.values(saga)).map(e => tal(e && e.tyngst))), level: window.PROFIL ? window.PROFIL.level : 1,
    mott: id => tal(mott()[id]), varld: () => [0, 1], kuster: Object.keys(mott()).filter(k => k.startsWith('kust-')).length, fisk: id => tal(((s.idx || {})[id] || {}).antal), saga: id => tal((saga[id] || {}).antal), med: (typ, id) => idx.filter(e => e && e[typ] && e[typ][id]).length,
    omrade: id => !!(window.UPPLASNING && window.UPPLASNING.upplast(id)),
    sjo(id) { const o = P && P.SJOAR.find(x => x.id === id); return !o ? [0, 1] : P.klar(id) ? [o.arter.length, o.arter.length] : [Math.min(P.antal(id), o.arter.length - 1), o.arter.length]; },
    pokaler: () => P ? [P.SJOAR.filter(o => P.klar(o.id)).length, P.SJOAR.length] : [0, 1],
    allt() { const alla = [...U.spon, ...U.beten, ...U.batar].map(x => x.id), kvar = [[U.spon, 'spo'], [U.beten, 'bete'], [U.batar, 'bat']].reduce((n, [l, typ]) => n + l.length - 1 - l.indexOf(window.utrustning[typ]()), 0); return [alla.length - kvar, alla.length]; },
  };
}
// Siffrorna i bara en av de andra världarna, för sakerna som hör dit. Är man någon annanstans räknas det man har gjort där. -> varlden('amazonas')
function nyVarldsraknare() {
  const klara = {};
  return id => klara[id] || (klara[id] = (() => {
    const s = S(), har = window.VARLD.id === id, v = har ? s : (s.varldar || {})[id] || {}, t = VARLDAR[id].tecken + '_', D = varldens(v), vp = s.varldspokaler || {};
    return { ...D, mott: k => tal(mott()[k.startsWith(t) ? k : t + k]), kuster: Object.keys(mott()).filter(k => k.startsWith(t + 'kust-')).length, varld: () => vp[id] ? [1, 1] : [D.arter, window.VARLD.hitta(id).arter],
      ...(har ? {} : { omrade: o => !!(v.omraden && v.omraden[o]), sjo: o => [v.pokaler && v.pokaler[o] ? 1 : 0, 1], allt: () => [0, 1] }) };
  })());
}
const iVarlden = id => window.VARLD && window.VARLD.id === id;
// Världarnas saker syns från den dag man har en biljett dit. Innan dess finns de inte, och de räknas inte heller i "x av y upplåsta". Har man fått en sak av Melvin syns den alltid
const besokt = id => iVarlden(id) || !!((S().varldar || {})[id] || (S().biljetter || {})[id]);
const synlig = (typ, sak) => !sak.varld || besokt(sak.varld) || typ + '-' + sak.id in upp();
const allt = () => { const [n, m] = siffror().allt(); return n >= m; };
// { klar, text, nu, mal, pris, salu } för en sak. text = vad man ska göra, nu och mal = hur långt man har kommit. pris = den köps, salu = den går att köpa nu
function krav(typ, sak, D = siffror()) {
  const k = sak.krav; if (!k || typ + '-' + sak.id in upp()) return { klar: true };      // det man har fått en gång har man alltid kvar
  if (sak.varld) {                          // det som hör till en annan värld köps där, med pengarna man tjänar där
    if (k[0] === 'kop') { const salu = iVarlden(sak.varld); return { klar: false, text: salu ? TXT`Kostar ${tusen(k[1])} kr` : TXT`Går att köpa när du är ${TXT(VARLDAR[sak.varld].i)}`, pris: k[1], salu }; }
    const [nu, mal] = besokt(sak.varld) ? framsteg(k, D.varlden(sak.varld)) : [0, 1]; return { klar: nu >= mal, text: sakText(sak), nu: Math.min(Math.floor(nu), mal), mal: mal > 1 ? mal : 0 };
  }
  if (k[0] === 'kop') { const salu = !k[2] || allt(); return { klar: false, text: salu ? TXT`Kostar ${tusen(k[1])} kr` : kravtext(k), pris: k[1], salu }; }
  const [nu, mal] = framsteg(k, D); return { klar: nu >= mal, text: kravtext(k), nu: Math.min(Math.floor(nu), mal), mal: mal > 1 ? mal : 0 };
}
// så många saker har man låst upp, av alla som går att låsa upp
function samlat() { const D = siffror(); let nu = 0, mal = 0; for (const typ in LISTOR) for (const x of LISTOR[typ]) if (x.krav && synlig(typ, x)) { mal++; if (krav(typ, x, D).klar) nu++; } return [nu, mal]; }
function kop(typ, id) {
  const x = LISTOR[typ].find(x => x.id === id), k = x && krav(typ, x); if (!k || k.klar || !k.salu || S().pengar < k.pris) return false;
  S().pengar -= k.pris; upp()[typ + '-' + id] = 1; if (window.Dagbok) window.Dagbok.skriv('batsak', typ + '-' + id, k.pris); window.SPEL.spara(); window.SPEL.ritaPengar(); return true;
}
// Skriver upp det som är nytt sedan sist. Första gången räknas allt som redan sett, annars vore allt "nytt" för den som har spelat länge.
function kolla() {
  try {
    const forsta = !arObjekt(S().batUpp), u = upp(), D = siffror(); let nytt = false;
    for (const f of [...(S().hink || []), ...(S().akv || [])]) if (f && f.boss && BOSS[f.boss] && !mott()[f.boss]) { mott()[f.boss] = 1; nytt = true; }      // bossar från innan det här fanns
    for (const typ in LISTOR) for (const x of LISTOR[typ]) if (x.krav && !(typ + '-' + x.id in u) && synlig(typ, x) && krav(typ, x, D).klar) { u[typ + '-' + x.id] = forsta ? 1 : 0; nytt = true; if (!forsta && window.Dagbok) window.Dagbok.skriv('batsak', typ + '-' + x.id); }
    if (nytt || forsta) window.SPEL.spara();
  } catch (e) { console.error(e); }
}
// från dashboarden (gavor.js): lås upp en sak ('flagga-pirat') eller allt ('*'). Allt = allt som spelaren kan se, så att världarna man inte har varit i är kvar att upptäcka
function lasUpp(id) {
  for (const typ in LISTOR) for (const x of LISTOR[typ]) { const n = typ + '-' + x.id; if (x.krav && (id === '*' && synlig(typ, x) || id === n) && !(n in upp())) upp()[n] = 0; }
}
const nagotNytt = () => Object.values(upp()).includes(0);      // något som man inte har sett i vyn än
const arNy = (typ, id) => upp()[typ + '-' + id] === 0;
// den tyngsta fisken man har fångat, i alla världar, till rekordtavlan. Ett id som inte finns längre räknas inte
function rekord() {
  const V = window.VARLD, SP = window.SPEL.SP, finns = (v, id) => v === V.id ? SP[id] : v === 'norden' ? [...(window.NORDENS_ARTER || []), ...(V.NORDENS_SAGA || [])].some(a => a.id === id) : id.startsWith((V.hitta(v) || {}).tecken + '_');
  let bast = '', kg = 0; for (const [v, s] of [[V.id, S()], ...Object.entries(S().varldar || {})]) for (const lista of [s.idx, s.saga]) for (const id in lista || {}) if (lista[id] && lista[id].tyngst > kg && finns(v, id)) { kg = lista[id].tyngst; bast = id; }
  return bast;
}
const minKod = () => kod(S().batstil, rekord());

// ---------- bilderna av båtarna ovanifrån ----------
// En båt som har ett eget utseende ritas av batvy.js första gången den syns: en bild med allt på, en utan åror till träekan när gubben ror, och
// en av bara det målade skrovet till 3D-vyn. Bilderna sparas i webbläsarens lager, så att de finns direkt nästa gång. Tills de är klara, och om
// telefonen inte klarar 3D, används båtens vanliga bild. De ritas en i taget och bara när inget händer, så att spelet inte hackar.
const LAGER = 'fiske-batar-3', I_LAGRET = 240, I_MINNET = 40;      // nytt nummer på LAGER = alla ritas om. Byt när båtarna eller sakerna ser annorlunda ut
const DELAR = ['bild', 'ror', 'skrov'], bilder = new Map(), ko = [], lyssnare = [];
let jobbar = false;
const adress = (k, del) => location.origin + '/batstil/' + encodeURIComponent(k) + '/' + del;
const somBild = async (blob, egen) => { const i = new Image(), url = URL.createObjectURL(blob); i.src = url; await i.decode(); if (!egen) URL.revokeObjectURL(url); return i; };      // bara butiken behöver adressen igen
async function urLagret(k, egen) {
  try {
    const L = await caches.open(LAGER), ut = {}; let nagot = false;
    for (const del of DELAR) { const r = await L.match(adress(k, del)); if (r) { ut[del] = await somBild(await r.blob(), egen); nagot = true; } }
    return nagot && ut.bild ? ut : null;
  } catch (e) { return null; }
}
// Bottarnas båtar är ritade i förväg (verktyg/rita_bottbatar.js), i img/batstil/fardiga/, och i de andra världarna i världens egen bildmapp (varld.js). lista.json: filnamn -> vilka av DELAR som finns
const filnamn = k => { let h = 2166136261; for (const c of LAGER + '|' + k) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h.toString(36); };
const FARDIGA = window.VARLD ? window.VARLD.bild('batstil/fardiga/') : 'img/batstil/fardiga/';
let listan = null; const fardigaLista = () => listan || (listan = fetch(FARDIGA + 'lista.json').then(r => r.json()).catch(() => { listan = null; return {}; }));
async function fardig(k) {
  const namn = filnamn(k), delar = (await fardigaLista())[namn]; if (!delar) return null;
  try { const ut = {}; for (const del of delar) { const i = new Image(); i.src = `${FARDIGA}${namn}-${del}.webp`; await i.decode(); ut[del] = i; } return ut; } catch (e) { return null; }
}
async function tillLagret(k, blobbar) {
  try {
    const L = await caches.open(LAGER); for (const del in blobbar) await L.put(adress(k, del), new Response(blobbar[del]));
    const alla = await L.keys(); for (const r of alla.slice(0, Math.max(0, alla.length - I_LAGRET))) await L.delete(r);
  } catch (e) {}
}
const vantaMs = ms => new Promise(r => setTimeout(r, ms));
// inget händer just nu som skulle hacka om en båt ritas. Efter en stund ritas den ändå om båten bara åker, men aldrig mitt i ett kast.
function ledigt(sedan) {
  const A = window.__bat, P = window.POV3D; if (document.hidden || B.oppen) return false;
  if (P && P.aktiv || A && !['sitter', 'ror'].includes(A.fiske.fas)) return false;
  return !A || !document.getElementById('vy-bat').classList.contains('aktiv') || A.bat.v < 8 || Date.now() - sedan > 20000;
}
const tillBlob = c => new Promise((ok, fel) => c.toBlob(b => b ? ok(b) : fel(new Error('ingen bild')), 'image/webp', .92));
async function arbeta() {
  if (jobbar) return; jobbar = true;
  while (ko.length) {
    ko.sort((a, b) => b.egen - a.egen); const b = ko.shift();
    try {
      let d = !b.egen && await fardig(b.k) || await urLagret(b.k, b.egen);
      if (!d) {
        const sedan = Date.now(); while (!window.BATVY || (!b.egen && !ledigt(sedan)) || B.oppen) await vantaMs(300);
        const c = await window.BATVY.fota(b.bat, tolka(b.kod), b.egen), blobbar = {}; d = {};
        for (const del in c) { blobbar[del] = await tillBlob(c[del]); d[del] = await somBild(blobbar[del], b.egen); }
        tillLagret(b.k, blobbar);
      }
      Object.assign(b, d, { klar: true }); for (const f of lyssnare) f(b);
    } catch (e) { b.fel = true; console.warn('Båten kunde inte ritas', e); }
    if (!b.egen) await vantaMs(250);
  }
  jobbar = false;
}
// { bild, ror, skrov } för en båt med ett utseende, eller null om den ser ut som vanligt eller inte är ritad än. egen = spelarens egen (skarpare)
function bilden(bat, text, egen = false) {
  if (!text) return null;
  const k = bat + '|' + text + (egen ? '|e' : ''); let b = bilder.get(k);
  if (!b) {
    bilder.set(k, b = { k, bat, kod: text, egen, klar: false }); ko.push(b); arbeta();
    if (bilder.size > I_MINNET) for (const [n, g] of bilder) if (g.klar && !g.egen && g !== b) { bilder.delete(n); break; }
  } else if (!egen && bilder.size > 1) { bilder.delete(k); bilder.set(k, b); }      // den som senast användes ligger sist
  return b.klar ? b : null;
}
let egenKod = null, egenBat = '';
// spelarens egen båt. Medan en ny bild ritas visas den förra, om det är samma båt
let forra = null;
function min() {
  if (egenKod === null) egenKod = minKod();
  const bat = window.utrustning.bat().id, b = bilden(bat, egenKod, true);
  if (b) forra = b; else if (!egenKod || !forra || forra.bat !== bat) return null;
  egenBat = bat; return b || forra;
}
// ny stil från vyn. Bilden ritas direkt, medan man tittar på butiken.
function satt(stil) {
  const innan = egenKod, flot = flote().id; S().batstil = rena(stil); egenKod = minKod(); window.SPEL.spara();
  if (egenKod !== innan && window.Dagbok) window.Dagbok.skriv('utseende', egenKod);
  if (flote().id !== flot && window.Dagbok) window.Dagbok.skriv('flote', flote().id);
  min(); if (!egenKod) for (const f of lyssnare) f(null);
}
const sedda = () => { for (const n in upp()) upp()[n] = 1; };

// ---------- lamporna när det är mörkt ----------
// Samma ljus som i 3D (batsaker.js), sett uppifrån på kartan. DYGN (dygn.js) säger hur mörkt det är. Alla mått är i cm från båtens mitt, x = framåt.
const morker = () => window.DYGN ? Math.max(0, Math.min(1, window.DYGN.morker || 0)) : 0;
const KANT = [[190, 33], [150, 54], [110, 69], [70, 77], [30, 81], [-10, 82], [-50, 82], [-90, 80], [-130, 77], [-170, 72]], LAMPOR = ['255,211,107', '255,107,94', '127,214,255', '155,227,125', '255,154,208'];
// Var lamporna sitter, i cm. I de andra världarna räknas det ut av båtens kontur (form.json), på samma sätt som i 3D (stallSak i batsaker.js)
const NORDEN = { lykta: [214, 0], burk: [0, 79], fotogen: [138, -57], krafta: [-75, -88], vanster: [188, -32], hoger: [188, 32], stralk: [56, -75], fyr: [-102, 32], slinga: KANT.flatMap(([x, y], i) => [[x, y, i], [x, -y, i + 2]]) };
const lagen = {}; let formerna = null;
function lampLage(bat) {
  if (!bat || !bat.bygg) return NORDEN; if (lagen[bat.id]) return lagen[bat.id];
  formerna = formerna || fetch(window.VARLD.bild('bat/form.json')).then(r => r.json()).then(F => { for (const id in F) {
    const K = F[id].kontur, n = K.length, P = ((window.UTRUSTNING.hitta('bat', id) || {}).bygg || {}).plats || {}, pa = (id, t, dx = 0, dy = 0, inn = 3) => { if (P[id] !== undefined) t = P[id]; if (Array.isArray(t)) return [t[0] * 100 + dx, t[t.length > 2 ? 2 : 1] * 100 + dy]; const p = K[Math.round(t * n) % n], l = Math.hypot(p[0], p[1]); return [p[0] * (1 - inn / l) + dx, p[1] * (1 - inn / l) + dy]; };
    lagen[id] = { lykta: pa('lykta', .5, 0, 0, 7), burk: pa('burk', .74), fotogen: pa('fotogen', .4), krafta: pa('krafta', .165, 17, -13), vanster: pa('', .455), hoger: pa('', .545), stralk: pa('stralk', .31), fyr: pa('fyr', [-1.02, .32]), slinga: Array.from({ length: 20 }, (_, i) => [...pa('', (i + .5) / 20, 0, 0, 0), i]), kontur: K };
  } }).catch(() => { formerna = null; });
  return NORDEN;
}
const skenbilder = {}, duk = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return [c, c.getContext('2d')]; };
const skenbild = farg => skenbilder[farg] || (skenbilder[farg] = (() => {
  const [c, x] = duk(128, 128), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [p, a] of [[0, 1], [.08, .75], [.2, .34], [.45, .12], [1, 0]]) g.addColorStop(p, `rgba(${farg},${a})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c;
})());
// en ljuskägla åt höger, starkast till vänster där lampan är
const kagla = () => skenbilder.kagla || (skenbilder.kagla = (() => {
  const [c, x] = duk(256, 128), g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,238,196,.9)'); g.addColorStop(.35, 'rgba(255,238,196,.4)'); g.addColorStop(1, 'rgba(255,238,196,0)');
  x.fillStyle = g; for (let k = 0; k < 6; k++) { x.globalAlpha = .28; const b = 60 - k * 8; x.beginPath(); x.moveTo(0, 64 - 5); x.lineTo(256, 64 - b); x.lineTo(256, 64 + b); x.lineTo(0, 64 + 5); x.fill(); } return c;
})());
// det blå skenet i vattnet runt båten: 640 x 480 cm, med hål där båten är
const runtBaten = (L = NORDEN) => L.runt || (L.runt = (() => {
  const [c, x] = duk(320, 240), form = m => { x.beginPath(); (L.kontur || [[212, 0], ...KANT, [-205, 60], [-205, -60], ...[...KANT].reverse().map(([a, b]) => [a, -b])]).forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](160 + a * m / 2, 120 + b * m / 2)); x.closePath(); };
  // (många tunna lager i stället för ett suddfilter, som saknas i Safari)
  for (let k = 0; k < 24; k++) { const u = k / 23; form(1); x.lineJoin = 'round'; x.lineWidth = 6 + u * 92; x.strokeStyle = `rgba(${Math.round(20 + 80 * (1 - u) ** 3)},${Math.round(150 + 80 * (1 - u) ** 3)},255,${.022 + .05 * (1 - u) ** 2})`; x.stroke(); }
  x.globalCompositeOperation = 'destination-out'; form(.97); x.fill(); return c;
})());
// Vad varje lampa ritar. p = prick(färg, x, y, radie, styrka), s = kagla(x, y, vinkel, längd, bredd, styrka), fl = lågans fladder, t = sekunder
const LJUS = {       // L = var lamporna sitter på just den här båten
  vatten: ({ r }) => r(.95),
  lykta: ({ p, fl, L }) => { p('255,176,84', ...L.lykta, 330, .42 * fl); p('255,214,150', ...L.lykta, 46, .95); },
  slinga: ({ p, L }) => { p('255,196,130', 0, 0, 330, .24); for (const [x, y, i] of L.slinga) p(LAMPOR[i % 5], x, y, 26, .9); },
  burk: ({ p, fl, L }) => { p('255,166,72', ...L.burk, 170, .4 * fl); p('255,214,150', ...L.burk, 30, .95); },
  fotogen: ({ p, fl, L }) => { p('255,160,70', ...L.fotogen, 230, .42 * fl); p('255,206,140', ...L.fotogen, 38, .95); },
  krafta: ({ p, L }) => { p('255,176,66', ...L.krafta, 260, .42); p('255,214,110', ...L.krafta, 48, .95); },
  lanternor: ({ p, L }) => { p('255,60,48', ...L.vanster, 90, .75); p('48,240,138', ...L.hoger, 90, .75); },
  stralk: ({ p, s, L }) => { s(...L.stralk, .3, 420, 170, .8); p('255,240,205', ...L.stralk, 40, .95); },
  na_pumpa: ({ p, fl, L }) => { p('255,150,48', ...L.burk, 180, .42 * fl); p('255,196,110', ...L.burk, 34, .95); },
  am_fluga: ({ p, t, L }) => { p('190,255,96', ...L.burk, 170, .26 + .06 * Math.sin(t * 1.7)); p('228,255,160', ...L.burk, 32, .75 + .2 * Math.sin(t * 2.6)); },
  af_lykta: ({ p, fl, L }) => { p('255,158,70', ...L.fotogen, 230, .42 * fl); p('255,206,140', ...L.fotogen, 38, .95); },
  ko_tiki: ({ p, fl, t, L }) => { p('255,140,48', ...L.krafta, 280, .44 * fl); p('255,206,110', ...L.krafta, 46 + 4 * Math.sin(t * 11), .95); },
  ur_lykta: ({ p, t, L }) => { p('255,160,48', ...L.burk, 185, .36 + .03 * Math.sin(t * 1.3)); p('255,214,120', ...L.burk, 36, .95); },
  ur_meteor: ({ p, fl, L }) => { p('255,104,32', ...L.krafta, 290, .44 * fl); p('255,190,96', ...L.krafta, 46, .95); },
  fyr: ({ p, s, t, L }) => { for (const v of [0, Math.PI]) s(...L.fyr, t * .85 + v, 300, 110, .6); p('255,220,150', ...L.fyr, 170, .34); p('255,236,190', ...L.fyr, 40, .95); },
};
const harLjus = s => s.prylar.some(id => LJUS[id]);
// hur mycket varje lampa lyser upp själva båten i 3D-vyn när man fiskar (pov3d.js): [r, g, b]. Lyktan i fören räknas för sig där.
const GLANS = { slinga: [.34, .27, .2], burk: [.13, .085, .04], fotogen: [.18, .115, .055], krafta: [.24, .165, .07], stralk: [.05, .047, .04], vatten: [.02, .07, .12], fyr: [.17, .14, .08], na_pumpa: [.14, .08, .03], am_fluga: [.08, .11, .035], af_lykta: [.18, .115, .055], ko_tiki: [.25, .15, .055], ur_lykta: [.16, .1, .035], ur_meteor: [.25, .11, .04] };
const glans = s => s.glans || (s.glans = (() => { const v = [0, 0, 0]; for (const id of s.prylar) if (GLANS[id]) GLANS[id].forEach((x, i) => { v[i] += x; }); const m = Math.max(...v); return m > .5 ? v.map(x => x / m * (.5 + (m - .5) * .35)) : v; })());      // många lampor bländar inte
const stilar = new Map();                   // text -> stil, så att texten bara tolkas en gång
const stilAv = text => { let s = stilar.get(text); if (!s) { if (stilar.size > 200) stilar.clear(); stilar.set(text, s = tolka(text)); } return s; };
function lysBat(ctx, t, plats, text, alfa, k, bat) {
  const st = stilAv(text), egna = bat && bat.bygg && bat.bygg.ljus; if (!harLjus(st) && !egna) return;      // egna = lampor som alltid sitter på båten
  const L = lampLage(bat), CM = window.__bat.CM, rita = (bild, x, y, b, h, a) => { ctx.globalAlpha = Math.min(1, a * alfa * k); ctx.drawImage(bild, x * CM, y * CM, b * CM, h * CM); };
  ctx.save(); ctx.translate(plats.x, plats.y); ctx.rotate(plats.h + Math.sin(t * 1.9) * .018); ctx.globalCompositeOperation = 'lighter';
  const med = { t, L, fl: 1 + .03 * Math.sin(t * 9 + plats.x) + .02 * Math.sin(t * 23), p: (farg, x, y, r, a) => rita(skenbild(farg), x - r, y - r, r * 2, r * 2, a), r: a => rita(runtBaten(L), -320, -240, 640, 480, a),
    s(x, y, v, langd, bredd, a) { ctx.save(); ctx.translate(x * CM, y * CM); ctx.rotate(v); rita(kagla(), 0, -bredd / 2, langd, bredd, a); ctx.restore(); } };
  if (egna) egna(med); for (const id in LJUS) if (st.prylar.includes(id)) LJUS[id](med);
  ctx.restore();
}
// ritas sist i bat.js ritaOverlay, ovanpå allt
function ritaLjus(ctx, t) {
  const k = morker(); if (k < .02) return;
  const O = window.Online, A = window.__bat; if (O) for (const o of O.andra.values()) if ((o.stil || o.typ.bygg) && o.plats) lysBat(ctx, t, o.plats, o.stil || '', Math.max(0, o.alfa), k, o.typ);
  const min = window.utrustning.bat(); if (egenKod || min.bygg) lysBat(ctx, t, A.bat, egenKod || '', 1, k, min);
  ctx.globalAlpha = 1;
}

// ---------- vyn ----------
async function oppna() {
  if (B.oppen || !window.BATVY) return;
  kolla(); const bat = window.utrustning.bat().id; B.oppen = true;
  try { await window.BATVY.oppna({ bat, stil: rena(S().batstil), art: rekord(), klar(stil) { B.oppen = false; sedda(); satt(stil); } }); }
  catch (e) { B.oppen = false; console.warn('Vyn kunde inte öppnas', e); }
}
// det man möter räknas överallt, och i en annan värld också för bara den (bossarna finns bara i sin egen värld)
const raknaMott = x => { const v = !window.VARLD || window.VARLD.hemma ? null : VARLDAR[window.VARLD.id]; for (const k of v && !x.startsWith(v.tecken + '_') ? [x, v.tecken + '_' + x] : [x]) mott()[k] = tal(mott()[k]) + 1; };
Object.assign(B, { krav, kolla, lasUpp, arNy, nagotNytt, rekord, kop, samlat, synlig, mott(...id) { for (const x of id) raknaMott(x); if (id.length) window.SPEL.spara(); kolla(); }, bilden, min, satt, oppna, ritaLjus, stilAv, harLjus, glans, morker, vidBild: f => lyssnare.push(f), filnamn, kodAv: s => kod(s, s.art) });
Object.defineProperty(B, 'kod', { get: () => egenKod === null ? egenKod = minKod() : egenKod });      // spelarens egen stil som text
addEventListener('DOMContentLoaded', () => { kolla(); min(); });
})();
