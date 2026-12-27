// ================= FISKHANDLARENS REGLER =================
// Vad han vill ha, hur han väljer och vad man får tillbaka. Scenen och knappen finns i byte.js. Simuleringen (balans/simulera.js) läser samma fil.
//
// Melvin 2026-12-23: han ska kännas spontan och göra sina egna val, och ett byte ska IBLAND GE EN FISK SOM ÄR VÄRD MINDRE. Det är meningen, så "rätta" det
// inte: det är ett undantag från principen att spelaren aldrig kan göra dåliga val.
//   * I snitt är fisken värd lite mer än allt han tog, och mer ju fler fiskar han har att välja bland (PASLAG): nästan lika mycket med två, 13 % mer med åtta
//     och 22 % mer med en full hink. Så lönar det sig att spara ihop fiskar, men att byta hela tiden går inte fortare än att sälja.
//   * Turen (TUR, Melvin 2026-12-23): ungefär vart tionde byte är ett FYND, och ungefär vart hundrade är en SKATT, lite som när man fiskar. De räknas in i
//     snittet, så de andra bytena är värda lite mindre.
//   * Humöret lottas för varje byte. Det styr vad han säger, hur han helst väljer och hur mycket utfallet kan svänga, men aldrig snittet.
//   * Infallet är sättet han väljer på: alla, bara småfisken, en av varje sort, varannan … Oftast blir det många.
//   * Han tar alla fiskar, även dem han själv har gett (Melvin 2026-12-23: annars är det otydligt vilka som går att byta). Men påslaget och chansen till en
//     finare fisk gäller bara det som är NYTT för honom (farskt), och hans egna fiskar är värda lite mindre andra gången (EGEN). Annars gick det att byta
//     sig uppåt i kedja till hur dyra fiskar som helst och lägga dem i akvariet, där de tjänar pengar hela tiden. Det syns inte för spelaren.
//     Var fisken han gav en ny art är den värd dubbelt för spelaren (artbonus.js), men när han tar tillbaka den räknar han med vad den var värd utan det
//     (f.handlarpris, se varde). Annars dubblades värdet för varje ny art i kedjan: en fisk för 100 kr blev 2,5 miljoner på 40 byten.
//   * Han tar bara en legendarisk eller finare åt gången (FINA), och två om det inte finns annat.
//   * Tar han en legendarisk får man oftast en legendarisk tillbaka, ibland något ännu finare. Då svänger utfallet mindre (VARSAMT).
//   * Bossar och sagofiskar är minnen och tas aldrig.
//   * Efter ett byte vilar han mellan 20 sekunder och 2 minuter (VILA). Ju mer det han tog är värt jämfört med vad spelaren brukar fånga, desto längre.
//     S.bytesTid är när det senaste bytet gjordes och S.bytesVila hur länge han vilar. Bara då är knappen grå, och den visar hur lång tid det är kvar.
//   * Efter många byten går han upp i nivå, och då gör han bättre byten (NIVAER). Det är hemligt, det bara händer.
//   * Går det inte att byta av något annat skäl går knappen ändå att trycka på, och han säger varför (nej).
(() => {
const TXT = window.TXT || ((s, ...v) => s.raw ? String.raw({ raw: s }, ...v) : s);      // engelska om spelet är det (sprak.js). Utanför spelet är det alltid svenska
const MINST = 2, MAX = 24;                       // så många fiskar behövs, och så många ryms i lådan
const LEGEND = 5, HOGST = 6;                     // nivåerna LEGENDARISK! och JACKPOTT!!! (NIVAER i app.js)
const FINA = { chans: .5, antal: 1 };            // så ofta vill han ha en legendarisk när det finns någon, och så många åt gången
const PASLAG = [[2, .04], [8, .13], [24, .22]];     // [så många fiskar hade han att välja bland, så mycket mer är den nya fisken värd i snitt]. Däremellan räknas det jämnt
const EGEN = .9;                                 // så mycket är hans egna fiskar (f.byte) värda i snitt när han tar tillbaka dem
const VILA = { minst: 20e3, mest: 120e3, full: 1.5 };      // full = tog han fisk för så här många minuters fiske eller mer vilar han så länge han kan

const slump = (a, b) => a + Math.random() * (b - a), heltal = (a, b) => Math.floor(slump(a, b + 1)), en = l => l[Math.random() * l.length | 0];
function lotta(lista, vikt) { let r = Math.random() * lista.reduce((s, x) => s + vikt(x), 0); for (const x of lista) if ((r -= vikt(x)) <= 0) return x; return lista[lista.length - 1]; }
const blanda = lista => { const l = [...lista]; for (let i = l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };

// ---------------- utfallet ----------------
// Turen: chans = så ofta kommer den, och ggr = så många gånger mer är fisken värd än allt han tog. Ett fynd är minst en nivå finare än den finaste han tog,
// och en skatt är den finaste fisk som finns för det värdet. Båda har en egen animation (byte.js). Först i listan prövas först
const TUR = [{ id: 'skatt', chans: .01, ggr: [5, 10] }, { id: 'fynd', chans: .10, ggr: [1.7, 2.6] }];
const turen = (antal, niva) => (.5 + .5 * Math.min(1, (antal - 2) / 4)) * (1 + (NIVAER[niva].tur - 1) * andel(antal));      // gånger chansen: hela från sex fiskar, hälften med två, så att ett litet byte är ungefär jämnt
// Alla andra byten: rader = [hur ofta, från, till], så många gånger mer eller mindre fisken är värd. De räknas om så att snittet, med turen, blir precis det
// som PASLAG säger. tur = gånger chansen till ett fynd eller en skatt. Den första raden är de dåliga bytena
const VANLIGT = { tur: 1, rader: [[.32, .5, .9], [.55, .98, 1.14], [.13, 1.14, 1.5]] };
const VILT = { tur: 1.25, rader: [[.40, .4, .85], [.40, .98, 1.16], [.20, 1.16, 1.65]] };
const JAMNT = { tur: .7, rader: [[.24, .75, .97], [.66, 1, 1.14], [.10, 1.14, 1.4]] };
const VARSAMT = { tur: 1, rader: [[.28, .75, .97], [.62, 1, 1.14], [.10, 1.14, 1.4]], ggr: { fynd: [1.5, 2.2], skatt: [3, 5] } };
const medel = tabell => tabell.reduce((s, [p, a, b]) => s + p * (a + b) / 2, 0) / tabell.reduce((s, x) => s + x[0], 0);
// antal = så många fiskar han hade att välja bland
const andel = antal => Math.min(1, (antal - 1) / 7);      // så mycket av det som nivån ger gäller: hela med åtta fiskar, nästan inget med två
const paslag = (antal, niva = 0) => grund(antal) + NIVAER[niva].mer * andel(antal);
const grund = antal => { let [n0, p0] = PASLAG[0]; for (const [n, p] of PASLAG) { if (antal <= n) return n === n0 ? p : p0 + (p - p0) * (antal - n0) / (n - n0); [n0, p0] = [n, p]; } return p0; };
// vad han räknar med att en fisk är värd: priset, men utan bonusen för en ny art om han själv har gett den (handlarpris sätts i byte.js)
const varde = f => f.handlarpris > 0 ? Math.min(f.handlarpris, f.pris) : f.pris;
// så stor del av värdet som är nytt för honom: 1 = inga av fiskarna kommer från honom själv
const farskt = tagna => tagna.reduce((s, f) => s + (f.byte ? 0 : varde(f)), 0) / Math.max(1, tagna.reduce((s, f) => s + varde(f), 0));
// lottar bytet: { kvot = så många gånger mer den nya fisken är värd, tur = 'fynd', 'skatt' eller '' }. Från hans egna fiskar kommer inga fynd (ny = 0), och de
// dåliga bytena blir ovanligare när han har gått upp i nivå
function utfall(tabell, antal, niva = 0, ny = 1) {
  const tur = TUR.map(t => ({ id: t.id, p: t.chans * tabell.tur * turen(antal, niva) * Math.sqrt(ny), ggr: tabell.ggr ? tabell.ggr[t.id] : t.ggr })); let r = Math.random();
  for (const t of tur) if ((r -= t.p) < 0) return { kvot: slump(...t.ggr), tur: t.id };
  const [[p, ...d], ...resten] = tabell.rader, t = [[p * NIVAER[niva].dalig, ...d], ...resten], [, a, b] = lotta(t, x => x[0]), mal = ny * (1 + paslag(antal, niva)) + (1 - ny) * EGEN;
  const kvar = (mal - tur.reduce((s, x) => s + x.p * (x.ggr[0] + x.ggr[1]) / 2, 0)) / (1 - tur.reduce((s, x) => s + x.p, 0));      // snittet för alla byten utan tur
  return { kvot: slump(a, b) / medel(t) * kvar, tur: '' };
}

// ---------------- nivåerna ----------------
// Melvin 2026-12-23: efter väldigt många byten går han upp i nivå, högst fyra gånger, och gör bättre byten. Det är HEMLIGT: ingenting i spelet får visa att det
// finns nivåer eller hur nära det är. Det bara händer när man trycker på Byte, med en egen animation (uppgang i byte.js) och nya kläder.
//   namn   = visas bara i dashboarden, och är det som kläderna föreställer
//   fran   = poängen som behövs. Ett byte ger 0,17 till 1 poäng efter hur länge han vilar efteråt, så det går inte fortare med många små byten
//   mer    = så mycket mer är fisken värd i snitt, utöver PASLAG (hela med åtta fiskar, nästan inget med två)
//   dalig  = gånger så ofta blir det ett dåligt byte
//   finare = gånger chansen att fisken är en nivå finare
//   tur    = gånger chansen till ett fynd eller en skatt (hela med åtta fiskar)
// S.handlare = { poang, niva, sedd }, en egen i varje värld (EGET i sparning.js). sedd = den senaste nivån som spelaren har sett animationen för, så att den aldrig missas om spelet stängs mitt i
const NIVAER = [
  { namn: 'Fiskhandlare', fran: 0, mer: 0, dalig: 1, finare: 1, tur: 1, hej: [] },
  { namn: 'Skeppare', fran: 30, mer: .03, dalig: .85, finare: 1.15, tur: 1.1, hej: ['Skepparen hälsar!', 'Välkommen ombord!'] },
  { namn: 'Kapten', fran: 85, mer: .06, dalig: .7, finare: 1.3, tur: 1.2, hej: ['Kaptenen är här!', 'Alla man på däck!'] },
  { namn: 'Amiral', fran: 170, mer: .10, dalig: .55, finare: 1.45, tur: 1.3, hej: ['Amiralen är här!', 'Giv akt!'] },
  { namn: 'Fiskarnas kung', fran: 300, mer: .15, dalig: .4, finare: 1.6, tur: 1.4, hej: ['Kungen av fisk är här!', 'Välkommen till slottet!'] },
];
const handlare = S => S.handlare || (S.handlare = { poang: 0, niva: 0, sedd: 0 });
const redo = H => H.niva < NIVAER.length - 1 && H.poang >= NIVAER[H.niva + 1].fran, uppgang = H => redo(H) ? ++H.niva : 0;      // görs före bytet, så att det redan är bättre
const poang = vila => vila / VILA.mest;
// från dashboarden (gavor.js): han hamnar precis på den nivån. Höjs den kommer animationen vid nästa byte
const satt = (S, till) => { const n = Math.max(0, Math.min(NIVAER.length - 1, Math.floor(till) || 0)), H = handlare(S); S.handlare = { poang: NIVAER[n].fran, niva: n, sedd: Math.min(H.sedd, n) }; };

// ---------------- humören ----------------
// mer = infall som han hellre får då (gånger vikten)
const HUMOR = [
  { id: 'glad', vikt: 30, utfall: VANLIGT, mer: {}, hej: ['Hej! Ska vi byta?', 'Hej! Vad har du där?', 'Välkommen, välkommen!', 'Vilken fin dag!'] },
  { id: 'hungrig', vikt: 14, utfall: VANLIGT, mer: { alla: 3, manga: 1.6, utomen: 3 }, hej: ['Fisk! Äntligen!', 'Jag är så hungrig!', 'Vad gott det luktar!'] },
  { id: 'petig', vikt: 12, utfall: JAMNT, mer: { finaste: 5, ovanliga: 4, sorter: 3, nagra: 2.5, alla: .2 }, hej: ['Idag är jag petig.', 'Bara det bästa idag!', 'Får jag titta lite?'] },
  { id: 'tokig', vikt: 14, utfall: VILT, mer: { blundar: 5, varannan: 3, tva: 2, art: 2 }, hej: ['Idag är jag tokig!', 'Nu kör vi!', 'Vad som helst kan hända!'] },
  { id: 'hemlig', vikt: 12, utfall: VILT, mer: { blandat: 4, nagra: 2, smafisk: 1.5 }, hej: ['Psst! Kom hit!', 'Jag har något åt dig!', 'Säg inget till någon!'] },
  { id: 'trott', vikt: 10, utfall: VANLIGT, mer: { blundar: 4, farska: 3, tva: 2 }, hej: ['Oj, somnade jag?', 'Jaha, är det du!', 'Är det redan morgon?'] },
  { id: 'jamn', vikt: 8, utfall: JAMNT, mer: { manga: 2, varannan: 2 }, hej: ['Då gör vi affärer!', 'Rejäla byten här!', 'Har du något fint?'] },
];

// ---------------- infallen ----------------
// ta(l, h) väljer ur listan l, som redan är blandad (null = passar inte de här fiskarna), och text är vad han säger. h = hjälp om fiskarna: h.niva och h.namn
const del = (l, a, b) => l.slice(0, Math.max(MINST, Math.round(l.length * slump(a, b))));
const efter = (l, tal) => [...l].sort((a, b) => tal(a) - tal(b));
const grupper = l => { const g = new Map(); for (const f of l) g.has(f.sp) ? g.get(f.sp).push(f) : g.set(f.sp, [f]); return [...g.values()]; };
const INFALL = [
  { id: 'manga', vikt: 30, ta: l => del(l, .55, .92), text: ['De här blir bra!', 'Den, och den, och den!', 'Många ska det vara!'] },
  { id: 'alla', vikt: 15, ta: l => l, text: ['Jag tar allihop!', 'Alla ska med!', 'Hela hinken, tack!'] },
  { id: 'utomen', vikt: 5, ta: l => l.length > 4 ? l.slice(1) : null, text: ['Alla utom en!', 'Den där får du behålla!'] },
  { id: 'smafisk', vikt: 10, ta: l => l.length > 4 ? del(efter(l, f => f.pris), .5, .85) : null, text: ['Bara småfisken!', 'De billiga tar jag!'] },
  { id: 'blandat', vikt: 7, ta: l => { if (l.length < 6) return null; const p = efter(l, f => f.pris); return [p.pop(), ...blanda(p.slice(0, Math.ceil(p.length * .8))).slice(0, heltal(4, 12))]; }, text: ['Den fina, och lite till!', 'En fin och några små!'] },
  { id: 'varannan', vikt: 7, ta: l => l.length > 5 ? l.filter((f, i) => i % 2 === 0) : null, text: ['Varannan!', 'En till mig, en till dig!'] },
  { id: 'sorter', vikt: 6, ta: l => { const g = grupper(l); return g.length > 3 && g.length < l.length ? g.map(en) : null; }, text: ['En av varje sort!', 'Jag samlar på sorter!'] },
  { id: 'art', vikt: 7, ta: l => { const g = grupper(l).filter(x => x.length > 1 && x.length < l.length); return g.length ? lotta(g, x => x.length ** 2) : null; }, text: (l, h) => [TXT`${h.namn(l[0])}! Jag tar alla!`, TXT`Idag vill jag ha ${window.SPRAK ? window.SPRAK.gemen(h.namn(l[0])) : h.namn(l[0]).toLowerCase()}!`] },
  { id: 'tyngsta', vikt: 5, ta: l => l.length > 4 ? del(efter(l, f => -f.kg), .4, .75) : null, text: ['De tyngsta!', 'Stora fiskar, tack!'] },
  { id: 'minsta', vikt: 5, ta: l => l.length > 4 ? del(efter(l, f => f.kg), .4, .75) : null, text: ['De allra minsta!', 'Så små och söta!'] },
  { id: 'farska', vikt: 5, ta: l => l.length > 4 ? del(efter(l, f => -(f.t || 0)), .4, .8) : null, text: ['De färskaste!', 'De här är nyfångade!'] },
  { id: 'vanliga', vikt: 4, ta: (l, h) => { const v = l.filter(f => h.niva(f) < 1); return v.length > 2 && v.length < l.length ? v : null; }, text: ['Bara vanliga fiskar!', 'Vanlig fisk är godast!'] },
  { id: 'ovanliga', vikt: 4, ta: (l, h) => { const v = l.filter(f => h.niva(f) > 0); return v.length > 1 && v.length < l.length ? v : null; }, text: ['De ovanliga!', 'De här ser spännande ut!'] },
  { id: 'finaste', vikt: 5, ta: l => l.length > 4 ? efter(l, f => -f.pris).slice(0, heltal(2, 6)) : null, text: ['De finaste, tack!', 'De där vill jag ha!'] },
  { id: 'blundar', vikt: 5, ta: l => del(l, .1, 1), text: ['Jag blundar och tar!', 'Ole dole doff!'] },
  { id: 'nagra', vikt: 6, ta: l => del(l, .15, .4), text: ['Bara några stycken.', 'Lite lagom!'] },
  { id: 'tva', vikt: 3, ta: l => l.slice(0, 2), text: ['Bara två!', 'De här två!'] },
];

// ---------------- vad han tar, och varför han säger nej ----------------
const tar = (f, h) => !f.boss && !h.saga(f);
// summa = vad fiskarna han tog är värda, perMinut = vad spelaren brukar fånga fisk för på en minut (PER_MINUT i app.js). Hela sekunder
const vila = (summa, perMinut) => Math.round((VILA.minst + (VILA.mest - VILA.minst) * Math.min(1, summa / perMinut / VILA.full)) / 1000) * 1000;
const vilar = (S, nu) => { const hela = S.bytesVila || VILA.mest, k = (S.bytesTid || 0) + hela - nu; return k > 0 && k <= hela ? k : 0; };      // ms kvar. Har klockan ställts tillbaka räknas det inte
// null = det går att byta
function nej(S, h) {
  const l = S.hink, kan = l.filter(f => tar(f, h));
  if (kan.length >= MINST) return null;
  if (!l.length) return { sort: 'tom', text: en(['Hinken är tom! Fånga några fiskar först.', 'Inga fiskar? Då kan vi inte byta!']) };
  if (l.length === 1 && kan.length) return { sort: 'en', text: en(['Bara en fisk? Jag vill ha minst två!', 'Fånga en till, så byter vi!']) };
  if (kan.length) return { sort: 'enkvar', text: 'Jag kan bara ta en av dem. Fånga en till!' };
  return { sort: 'fina', text: en(['Oj! Den är för fin för mig. Behåll den!', 'Så fina fiskar vågar jag inte ta!']) };
}
// väljer humör, infall och fiskar, och lottar utfallet (kvot och tur)
function valj(lista, h, niva = 0) {
  const humor = lotta(HUMOR, x => x.vikt), fina = blanda(lista.filter(f => h.niva(f) >= LEGEND)), vanliga = lista.filter(f => h.niva(f) < LEGEND);
  const l = blanda(vanliga.length < MINST ? [...vanliga, ...fina.slice(0, Math.max(FINA.antal, MINST - vanliga.length))] : Math.random() < FINA.chans ? [...vanliga, ...fina.slice(0, FINA.antal)] : vanliga); let kvar = INFALL.map(x => ({ x, vikt: x.vikt * (humor.mer[x.id] || 1) }));
  for (;;) {
    const v = lotta(kvar, x => x.vikt), f = v.x.ta(l, h);
    if (f && f.length >= MINST) { const tagna = f.slice(0, MAX); return { humor, infall: v.x.id, tagna, ...utfall(tagna.some(f => h.niva(f) >= LEGEND) ? VARSAMT : humor.utfall, lista.length, niva, farskt(tagna)), vill: en(typeof v.x.text === 'function' ? v.x.text(tagna, h) : v.x.text) }; }
    kvar = kvar.filter(x => x !== v);
  }
}

// ---------------- fisken man får ----------------
// chansen att den är en nivå finare än den finaste han tog (index = nivån), när bytet gick bra. Sedan höjs den till en nivå där fiskar brukar vara värda så mycket
const FINARE = [1, .85, .65, .45, .28, .06, 0];
const FYND_FINARE = [1, 1, 1, 1, .5, .15, 0];      // så ofta är ett fynd en nivå finare, och ibland två
const START = .2;      // i nya spel är det sällsynta svårare att få i början (sallsynt.js), och då gäller det här också: så stor del av chansen finns kvar med startutrustningen
// alla fiskar han kan ha: arterna i de öppna sjöarna gånger de vanliga varianterna. Delade efter nivå. T = tabellerna i app.js, niva = niva() i app.js
// ovanlig(r) = så mycket ovanligare de mycket sällsynta arterna är i en annan värld än i Norden (karta.js): det ska inte gå att komma runt genom att byta
function utbud(omraden, SP, T, niva, ovanlig = () => 1) {
  const arter = new Map(), nivaer = Array.from({ length: HOGST + 1 }, () => []), riktiga = l => l.filter(x => !x.chans);
  for (const o of omraden) for (const id in o.arter) if (SP[id] && !(arter.has(id) && arter.get(id).varde >= o.varde)) arter.set(id, o);
  for (const [sp, o] of arter) for (const st of riktiga(T.STORLEK)) for (const ut of riktiga(T.UTSEENDE)) for (const ur of riktiga(T.URSPRUNG)) {
    const n = niva({ sp, storlek: st.id, look: ut.id, orig: ur.id }), varde = T.ART_RAR[SP[sp].r].p * st.m * ut.m * ur.m * o.varde;      // ungefär vad en sådan fisk brukar vara värd
    nivaer[n].push({ sp, o, st, ut, ur, varde, lv: Math.log(varde), p: Math.pow(T.ART_RAR[SP[sp].r].w * st.p * ut.p * ur.p, .6) * ovanlig(o.arter[sp]), smatt: st.m < 1 });
  }
  return nivaer;
}
// tagna = fiskarna han tog, kvot och tur = utfallet, lattare = 0,2–1 (nya spel i början) gånger finare (NIVAER), kung = arter som redan har en kunglig (en per art, som på kroken)
function fisk(tagna, { kvot, tur = '' }, nivaer, h, lattare = 1, kung = () => false) {
  const summa = tagna.reduce((s, f) => s + varde(f), 0), pris = Math.max(1, Math.round(summa * kvot)), finast = Math.max(...tagna.map(h.niva)), chans = lattare * farskt(tagna), lp = Math.log(pris);
  const kan = x => x.varde <= pris * 1.4 && (!x.smatt || kvot < .9) && !(x.ur.id === 'kunglig' && kung(x.sp)), dyrast = n => nivaer[n].reduce((m, x) => x.varde > m && kan(x) ? x.varde : m, 0);      // 0 = ingen sådan fisk passar
  let n = finast;
  if (kvot < .85) { if (n && Math.random() < .55) n--; }
  else if (kvot >= 1) { const c = FINARE[n] * chans * (kvot < 1.2 ? .8 : 1); if (Math.random() < c) n++; if (Math.random() < FINARE[n] * chans * (kvot < 1.7 ? .25 : .7)) n++; }
  if (tur === 'fynd' && Math.random() < FYND_FINARE[finast]) n = Math.max(n, finast + (!finast || finast < 3 && Math.random() < chans ? 2 : 1));
  if (tur === 'skatt') { for (n = Math.random() < .25 ? HOGST : LEGEND; n > finast && !dyrast(n);) n--; }
  for (let d; n < LEGEND && (d = dyrast(n)) && d * 3 < pris;) n++;      // mycket mer värd än nivån brukar vara: då är den finare
  let m = n; while (m > 0 && !dyrast(m)) m--; if (!dyrast(m)) for (m = n; m < HOGST && !dyrast(m);) m++;
  let lista = nivaer[m].filter(kan);
  if (!lista.length) lista = nivaer.flat().sort((a, b) => a.varde - b.varde).slice(0, 12);      // värd mindre än den billigaste fisken brukar vara
  const x = lotta(lista, x => { const l = x.lv - lp; return x.p * Math.exp(-l * l / 2) + 1e-300; });
  return { sp: x.sp, storlek: x.st.id, look: x.ut.id, orig: x.ur.id, omrade: x.o.id, pris, x };
}

window.Bytesregler = { MINST, MAX, LEGEND, FINA, PASLAG, EGEN, TUR, varde, farskt, VILA, START, HUMOR, INFALL, VARSAMT, NIVAER, handlare, redo, uppgang, poang, satt, tar, vila, vilar, nej, valj, paslag, medel, utfall, utbud, fisk };
})();
