// ================= LIVEEVENT =================
// Tidsbegränsade event, t.ex. båtrea i 2 timmar eller 50 % mer tur i 2 timmar. De kommer från tre håll, och alla fungerar likadant:
//   * live.json bredvid spelet: ett schema för alla. Starta ett event genom att lägga in en rad där och pusha till main:
//       { "typ": "batrea",   "start": "2026-12-27T18:00", "timmar": 2, "procent": 20 }
//       { "typ": "extratur", "start": "2026-12-28T18:00", "timmar": 2, "procent": 50 }
//     start är svensk tid (telefonens klocka). Öppna spel hämtar schemat var femte minut, så lägg in eventet lite i förväg.
//   * servern: det Melvin har startat för alla i sin dashboard (LIVE.franServern, online.js)
//   * S.egnaEvent: det han har gett just den här spelaren (gavor.js)
// Dessutom kommer event och bossar av sig själva: när, hur många och hur starka lottas i schema.js. Och en fångad boss lämnar ibland ett
// kort event efter sig, bara för den spelaren (S.bossevent, lamnar() nedan).
// "visa": false = eventet gäller, men syns inte: ingen ikon, inget kort och inga realappar.
// Nya sorters event läggs till i TYPER, i EVENT i server/src/register.js och i EVENT i dashboard/sida/ord.js (test/live.js kollar att de är lika).
// De negativa eventen (Melvin 2026-12-22) är motsatserna: mindre tur, långsammare napp, dyrare butik, fler hajar. De startas bara från
// dashboarden (eller live.json) och kommer aldrig av sig själva, gäller bara en tid och tar aldrig bort något som spelaren har. Finns det flera av samma sort gäller det
// starkaste, och är både ett bra och ett dåligt event igång räknas båda.
(() => {
const TXT = window.TXT || ((s, ...v) => s.raw ? String.raw({ raw: s }, ...v) : s);      // engelska om spelet är det (sprak.js). Utanför spelet är det alltid svenska
const SPR = window.SPRAK;
const stig = (d, bredd = 5) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${bredd}" stroke-linecap="round" stroke-linejoin="round"/>`, yta = d => `<path d="${d}" fill="#fff"/>`;
const fisk = (x, y, s, v = 0) => `<g transform="translate(${x} ${y}) rotate(${v}) scale(${s})"><path d="M-27 0 C-16 -17 9 -17 19 -2 L32 -13 C29 -4 29 4 32 13 L19 2 C9 17 -16 17 -27 0Z" fill="#fff"/><circle cx="-15" cy="-3" r="2.8" fill="var(--lc)"/></g>`;
const glans = (x, y, s) => yta(`M${x} ${y - s} L${x + s * .24} ${y - s * .24} L${x + s} ${y} L${x + s * .24} ${y + s * .24} L${x} ${y + s} L${x - s * .24} ${y + s * .24} L${x - s} ${y} L${x - s * .24} ${y - s * .24}Z`);
const FISKA = { knapp: 'Ut och fiska', knappKlass: 'gron', vy: 'bat' }, HANDLA = { klass: 'rea', knapp: 'Till butiken', knappKlass: 'guld', vy: 'butik', marke: p => TXT`−${p} %` }, plus = p => TXT`+${p} %`, gg = p => TXT`${SPR && SPR.en ? (100 + p) / 100 : String((100 + p) / 100).replace('.', ',')} gånger`;
const NEGATIV = { negativ: true, klass: 'minus', knappKlass: 'gron' }, struken = bild => bild + '<path d="M12 12 L68 62" stroke="var(--lc)" stroke-width="13"/>' + stig('M14 10 L68 60', 6);
const MINUS = { ...FISKA, ...NEGATIV, hogst: 95, minus: p => 1 - p / 100, marke: p => TXT`−${p} %` }, DYRT = { ...HANDLA, ...NEGATIV, hogst: 500, minus: p => 1 / (1 + p / 100), marke: plus };      // dyrare = en rea åt andra hållet
// ger = det eventet ändrar: LIVE.mer(ger) är 1,5 vid 50 %. Där det används står i filen inom parentes.
// rea = det som blir billigare: kategorierna i utrustning.js och kort (fiskekorten i omraden.js). hogst = högsta procent (annars 500).
const TYPER = {
  extratur: { namn: 'Extra tur', klass: 'tur', ger: 'tur', ...FISKA, marke: plus,                       // sällsynta fiskar och varianter (app.js)
    text: p => TXT`Du har ${p} % mer tur. Då är det lättare att få sällsynta fiskar.`,
    bild: '<path d="M41 42 Q44 60 54 70" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><g fill="#fff">' + [0, 90, 180, 270].map(v => `<path transform="rotate(${v} 40 38)" d="M40 37 C22 28 24 10 33 10 C37 10 40 13 40 16 C40 13 43 10 47 10 C56 10 58 28 40 37Z"/>`).join('') + '<circle cx="40" cy="37" r="4"/></g>' },
  arttur: { namn: 'Ovanliga arter', klass: 'sjo', ger: 'art', ...FISKA, marke: plus,                    // bara arten (app.js)
    text: () => TXT('Det är lättare att få de ovanliga arterna.'), bild: fisk(36, 48, 1.05) + glans(60, 20, 13) + glans(40, 14, 7) },
  nyaarter: { namn: 'Nya arter', klass: 'sjo', ger: 'nyart', hogst: 1000, ...FISKA, marke: plus,         // arter som inte finns i indexet (app.js)
    text: () => TXT('Det är lättare att få arter som du inte har fångat än.'), bild: fisk(36, 50, 1.05) + stig('M58 10 V32 M47 21 H69', 6) },
  storfisk: { namn: 'Storfiske', klass: 'sjo', ger: 'storlek', ...FISKA, marke: plus,                    // (app.js)
    text: () => TXT('Det är lättare att få riktigt stora fiskar.'), bild: fisk(38, 32, 1.3) + fisk(52, 64, .42) + fisk(24, 62, .42) },
  varianter: { namn: 'Vackra fiskar', klass: 'lila', ger: 'variant', ...FISKA, marke: plus,              // utseende och ursprung (app.js)
    text: () => TXT('Det är lättare att få fiskar som ser ovanliga ut.'), bild: fisk(38, 42, 1.1) + glans(16, 18, 10) + glans(62, 16, 13) + glans(58, 66, 9) },
  stjarnfall: { namn: 'Stjärnfall', klass: 'lila', ger: 'bonus', hogst: 10000, ...FISKA, marke: plus,    // de nästan omöjliga varianterna (app.js)
    text: () => TXT('Det är lättare att få de allra mest sällsynta fiskarna.'), bild: yta('M52 8 L58 22 L73 23 L61 33 L65 48 L52 40 L39 48 L43 33 L31 23 L46 22Z') + stig('M34 46 L10 70 M24 36 L10 50 M46 54 L32 68') },
  sagofiske: { namn: 'Sagofiske', klass: 'saga', ger: 'saga', hogst: 10000, ...FISKA, marke: p => gg(p),       // sagofiskarna på kroken (slump() i saga.js). 400 % = 5 gånger så stor chans. Dem som ligger på kartan ändrar det inte
    text: p => TXT`Det är ${gg(p)} så stor chans att en sagofisk nappar.`, bild: fisk(38, 52, 1.15) + yta('M9 33 L5 11 L16 20 L25 6 L34 20 L45 11 L41 33Z') + glans(63, 20, 12) },
  napp: { namn: 'Snabba napp', klass: 'sjo', ger: 'napp', ...FISKA, marke: plus,                         // väntetiden (app.js)
    text: p => TXT`Fiskarna nappar ${p} % snabbare.`, bild: yta('M46 6 L18 44 H36 L30 74 L62 32 H43Z') },
  flerfisk: { namn: 'Flera på kroken', klass: 'sjo', ger: 'fler', hogst: 300, ...FISKA, marke: p => p >= 200 ? TXT`+${Math.floor(p / 100)} fiskar` : p >= 100 ? TXT('+1 fisk') : plus(p),      // 100 = alltid en fisk till (app.js)
    text: p => p >= 100 ? TXT`Du får alltid minst ${TXT(['två', 'tre', 'fyra'][Math.floor(p / 100) - 1])} fiskar på varje kast.` : TXT('Ibland får du en fisk till på samma kast.'), bild: fisk(38, 18, .8) + fisk(46, 42, .8) + fisk(34, 65, .8) },
  guldrush: { namn: 'Guldrush', klass: 'guld', ger: 'guldrush', utan: true, ...FISKA, marke: () => TXT('Mer guld'),         // guld- och diamantplatser i alla sjöar på en gång (platser.js)
    text: () => TXT('Nu finns det guldplatser längs stränderna i alla sjöar. Leta upp en och fiska där.'), bild: glans(36, 40, 26) + glans(63, 18, 12) + glans(62, 62, 10) },
  autofiske: { namn: 'Autofiske', klass: 'sjo', ger: 'autofiske', utan: true, ...FISKA, marke: () => TXT('Auto'), van: true,         // (autofiske.js). Kommer det av sig självt varar det alltid i fem minuter (schema.js)
    text: () => TXT('Tryck på Kasta en gång, så fortsätter det av sig självt. Alla fiskar hamnar i hinken.'), bild: fisk(40, 41, .72) + stig('M14 34 A28 28 0 0 1 64 25 M66 46 A28 28 0 0 1 16 55') + stig('M65 11 V26 H50 M15 69 V54 H30') },
  hajfri: { namn: 'Lugnt vatten', klass: 'sjo', ger: 'hajfri', utan: true, ...FISKA, marke: () => TXT('Ingen haj'),         // (haj.js)
    text: () => TXT('Hajen kommer inte alls just nu.'), bild: yta('M16 54 C22 30 38 14 58 12 C50 24 50 40 56 54Z') + stig('M6 66 q9 -6 17 0 t17 0 t17 0 t17 0') + '<path d="M12 12 L68 62" stroke="var(--lc)" stroke-width="13"/>' + stig('M14 10 L68 60', 6) },
  fiskpris: { namn: 'Bra betalt', klass: 'guld', ger: 'pris', ...FISKA, marke: plus,                     // fiskar som fångas under tiden, även när de säljs senare (app.js)
    text: p => TXT`Fiskarna du fångar nu är värda ${p} % mer.`, bild: '<circle cx="40" cy="40" r="31" fill="#fff"/><circle cx="40" cy="40" r="24" fill="none" stroke="var(--lc)" stroke-width="3"/><path d="M30 28 V52 M43 28 L31 41 L44 52 M50 52 V37 Q51 34 57 35" fill="none" stroke="var(--lc)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' },
  lyckopris: { namn: 'Lyckopriser', klass: 'guld', ger: 'lycka', ...FISKA, marke: () => TXT('Överraskning'),         // varje fisk får sin egen bonus (lycka.js). Styrkan är hur mycket det blir i snitt
    text: () => TXT('Varje fisk är värd lite extra, olika mycket varje gång.'), bild: '<rect x="10" y="12" width="56" height="56" rx="13" transform="rotate(-9 40 40)" fill="#fff"/><g transform="rotate(-9 40 40)" fill="var(--lc)"><circle cx="26" cy="28" r="6"/><circle cx="50" cy="28" r="6"/><circle cx="38" cy="40" r="6"/><circle cx="26" cy="52" r="6"/><circle cx="50" cy="52" r="6"/></g>' },
  akvarium: { namn: 'Akvariet tjänar mer', klass: 'guld', ger: 'akvarium', hogst: 1000, marke: plus, knapp: 'Till akvariet', knappKlass: 'guld', vy: 'akvarium',      // (akvarium.js)
    text: p => TXT`Fiskarna i akvariet tjänar ${p} % mer.`, bild: stig('M10 16 V62 Q10 68 16 68 H64 Q70 68 70 62 V16') + stig('M10 27 q7.5 -5 15 0 t15 0 t15 0 t15 0', 4) + fisk(40, 48, .72) },
  batrea: { namn: 'Båtrea', rea: ['bat'], ...HANDLA, text: p => TXT`Alla båtar i butiken är ${p} % billigare.`,
    bild: '<path d="M8 38 H72 L62 56 H20 Z" fill="#fff"/><path d="M24 38 V28 M56 38 V28" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M4 66 q9 -6 18 0 t18 0 t18 0 t18 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>' },
  sporea: { namn: 'Spörea', rea: ['spo'], ...HANDLA, text: p => TXT`Alla spön i butiken är ${p} % billigare.`, bild: stig('M8 70 L70 10', 6) + stig('M8 70 L22 56', 11) + stig('M70 10 Q74 34 64 50 v8 a6 6 0 0 1 -12 0', 4) },
  betesrea: { namn: 'Betesrea', rea: ['bete'], ...HANDLA, text: p => TXT`Alla beten i butiken är ${p} % billigare.`, bild: stig('M48 8 V46 a16 16 0 0 1 -32 0 L26 54', 6) + stig('M60 30 q10 8 2 16 t2 16', 8) },
  kortrea: { namn: 'Billiga fiskekort', rea: ['kort'], ...HANDLA, knapp: 'Ut på sjön', knappKlass: 'gron', vy: 'bat', text: p => TXT`Fiskekorten till nya områden är ${p} % billigare.`,
    bild: '<rect x="8" y="16" width="64" height="48" rx="8" fill="#fff"/><path d="M42 30 H62 M42 41 H62 M42 52 H54" stroke="var(--lc)" stroke-width="4" stroke-linecap="round"/><path d="M15 40 C20 32 30 32 34 39 L39 34 V46 L34 41 C30 48 20 48 15 40Z" fill="var(--lc)"/>' },
  allrea: { namn: 'Rea på allt', rea: ['spo', 'bete', 'bat', 'kort'], ...HANDLA, text: p => TXT`Allt i butiken och alla fiskekort är ${p} % billigare.`,
    bild: yta('M8 12 H40 L74 46 L46 74 L8 40Z') + '<circle cx="22" cy="26" r="5.5" fill="var(--lc)"/><path d="M37 53 L51 37" stroke="var(--lc)" stroke-width="4.5" stroke-linecap="round"/><circle cx="37" cy="40" r="4.5" fill="var(--lc)"/><circle cx="51" cy="51" r="4.5" fill="var(--lc)"/>' },
  regn: { namn: 'Regn', klass: 'sjo', ger: 'regn', utan: true, ...FISKA, marke: () => TXT('+20 %'),             // det börjar regna (vader.js), och då är fiskarna värda mer (BONUS i regnbonus.js). Av sig själv bara i paketet Skyfall, vanliga skurar kommer ändå
    text: () => TXT('Alla fiskar som du fångar i regnet är värda 20 % mer.'), bild: yta('M22 46 a14 14 0 0 1 1 -28 a18 18 0 0 1 34 3 a12.5 12.5 0 0 1 2 25Z') + stig('M26 55 L21 70 M42 55 L37 70 M58 55 L53 70', 6) },
  medvind: { namn: 'Medvind', klass: 'sjo', ger: 'fart', hogst: 100, marke: plus, knapp: 'Ut på sjön', knappKlass: 'gron', vy: 'bat',      // (bat.js)
    text: p => TXT`Båten åker ${p} % snabbare.`, bild: stig('M8 28 H46 a10 10 0 1 0 -10 -10') + stig('M8 42 H62 a10 10 0 1 1 -10 10') + stig('M8 56 H32 a8 8 0 1 1 -8 8') },
  // ---------- negativa event: minus = vad det som eventet ändrar gångras med ----------
  otur: { namn: 'Otur', ger: 'tur', ...MINUS, text: p => TXT`Du har ${p} % mindre tur. Då är det svårare att få sällsynta fiskar.`, bild: () => struken(TYPER.extratur.bild) },
  vanligaarter: { namn: 'Bara vanliga arter', ger: 'art', ...MINUS, text: () => TXT('Det är svårare att få de ovanliga arterna.'), bild: () => struken(TYPER.arttur.bild) },
  sammaarter: { namn: 'Samma arter igen', ger: 'nyart', ...MINUS, text: () => TXT('Det är svårare att få arter som du inte har fångat än.'), bild: () => struken(TYPER.nyaarter.bild) },
  smafisk: { namn: 'Småfisk', ger: 'storlek', ...MINUS, text: () => TXT('Fiskarna är mindre än vanligt.'), bild: fisk(24, 24, .42) + fisk(54, 38, .42) + fisk(26, 56, .42) },
  graafiskar: { namn: 'Grå fiskar', ger: 'variant', ...MINUS, text: () => TXT('Det är svårare att få fiskar som ser ovanliga ut.'), bild: () => struken(TYPER.varianter.bild) },
  trogt: { namn: 'Trögt fiske', ger: 'napp', ...MINUS, hogst: 500, minus: p => 1 / (1 + p / 100), marke: p => TXT`+${p} % väntan`, text: p => TXT`Det tar ${p} % längre tid innan det nappar.`,
    bild: '<circle cx="40" cy="40" r="30" fill="none" stroke="#fff" stroke-width="7"/>' + stig('M40 22 V41 L53 49', 6) },
  snabbfisk: { namn: 'Fisken släpper fort', ger: 'tryck', ...MINUS, hogst: 70, marke: p => TXT`−${p} % tid`, text: () => TXT('Fisken släpper snabbare. Tryck fort när det nappar.'), bild: fisk(44, 40, 1) + stig('M4 26 H20 M2 40 H12 M4 54 H20') },      // tiden att trycka (bat.js)
  enfisk: { namn: 'En fisk i taget', ger: 'enfisk', ...MINUS, minus: null, utan: true, hogst: 500, marke: () => TXT('Högst 1'), text: () => TXT('Du får bara en fisk på varje kast.'), bild: () => struken(TYPER.flerfisk.bild) },      // (app.js)
  grumligt: { namn: 'Grumligt vatten', ger: 'grumligt', ...MINUS, minus: null, utan: true, hogst: 500, marke: () => TXT('Inget guld'), text: () => TXT('Guldplatserna och diamantplatserna är borta just nu.'), bild: () => struken(TYPER.guldrush.bild) },      // (platser.js)
  hajvarning: { namn: 'Hajvarning', ger: 'haj', ...MINUS, minus: null, hogst: 5000, marke: () => TXT('Fler hajar'), text: () => TXT('Det är gott om hajar i vattnet. De biter oftare än vanligt.'), bild: yta('M16 54 C22 30 38 14 58 12 C50 24 50 40 56 54Z') + stig('M6 66 q9 -6 17 0 t17 0 t17 0 t17 0') },      // (haj.js)
  lagtpris: { namn: 'Dåligt betalt', ger: 'pris', ...MINUS, hogst: 90, text: p => TXT`Fiskarna du fångar nu är värda ${p} % mindre.`, bild: () => struken(TYPER.fiskpris.bild) },
  akvarietrott: { namn: 'Akvariet tjänar mindre', ger: 'akvarium', ...MINUS, hogst: 100, knapp: 'Till akvariet', vy: 'akvarium', text: p => TXT`Fiskarna i akvariet tjänar ${p} % mindre.`, bild: () => struken(TYPER.akvarium.bild) },
  langsamlevel: { namn: 'Långsammare nivåer', ger: 'xp', ...MINUS, hogst: 100, text: p => TXT`Allt du fångar höjer din nivå ${p} % mindre.`, bild: struken(stig('M14 40 L40 16 L66 40 M14 66 L40 42 L66 66', 9)) },      // sparas i S.profil.bonusXp (app.js, profil.js)
  motvind: { namn: 'Motvind', ger: 'fart', ...MINUS, hogst: 80, knapp: 'Ut på sjön', text: p => TXT`Båten åker ${p} % långsammare.`, bild: () => `<g transform="matrix(-1 0 0 1 80 0)">${TYPER.medvind.bild}</g>` },
  dyrabatar: { namn: 'Dyra båtar', rea: ['bat'], ...DYRT, text: p => TXT`Alla båtar i butiken är ${p} % dyrare.`, bild: () => TYPER.batrea.bild },
  dyraspon: { namn: 'Dyra spön', rea: ['spo'], ...DYRT, text: p => TXT`Alla spön i butiken är ${p} % dyrare.`, bild: () => TYPER.sporea.bild },
  dyrabeten: { namn: 'Dyra beten', rea: ['bete'], ...DYRT, text: p => TXT`Alla beten i butiken är ${p} % dyrare.`, bild: () => TYPER.betesrea.bild },
  dyrakort: { namn: 'Dyra fiskekort', rea: ['kort'], ...DYRT, knapp: 'Ut på sjön', vy: 'bat', text: p => TXT`Fiskekorten till nya områden är ${p} % dyrare.`, bild: () => TYPER.kortrea.bild },
  alltdyrare: { namn: 'Allt är dyrare', rea: ['spo', 'bete', 'bat', 'kort'], ...DYRT, text: p => TXT`Allt i butiken och alla fiskekort är ${p} % dyrare.`, bild: () => TYPER.allrea.bild },
  // en jättefisk på kartan. Raden har också boss (vilken), niva (1–3) och ibland omrade (var) och par (den andra, när två kommer samtidigt), och namn, text och bild kommer från den bossen (typ i boss.js)
  boss: { namn: 'Boss', klass: 'boss', utan: true, knapp: 'Åk dit', knappKlass: 'boss-knapp', vy: 'bat', av: e => window.Boss ? window.Boss.typ(e) : null },
};
for (const id in TYPER) { if (typeof TYPER[id].bild === 'function') TYPER[id].bild = TYPER[id].bild(); TYPER[id].id = id; TYPER[id].hogst ||= TYPER[id].rea ? 90 : 500; }
if (SPR) SPR.lista(TYPER, 'namn', 'knapp');
const TILLSVIDARE = 1e6;                     // timmar
// gör om raderna till event som spelet förstår; rader med fel hoppas över (test/live.js varnar för dem innan spelet läggs ut)
function tolka(json) {
  return (json && Array.isArray(json.event) ? json.event : []).map(e => {
    if (!e || typeof e !== 'object') return null;
    const start = typeof e.start === 'number' ? e.start : Date.parse(e.start), timmar = +e.timmar;
    let typ = Object.keys(TYPER).includes(e.typ) && TYPER[e.typ]; if (typ && typ.av) { const mer = typ.av(e); typ = mer && { ...typ, ...mer }; }
    const procent = Math.round(e.procent === undefined && typ && typ.utan ? 100 : +e.procent);      // utan = eventet har ingen styrka
    if (!typ || !start || !(timmar > 0) || !(procent > 0) || (typ.rea && !typ.minus && procent > 90)) return null;
    return { id: typeof e.id === 'string' && /^[a-z0-9]{1,30}$/i.test(e.id) ? e.id : e.typ + (e.boss || '') + start, typ, start, slut: start + timmar * 3600e3, procent: Math.min(procent, typ.hogst), visa: e.visa !== false, vidare: timmar >= TILLSVIDARE };
  }).filter(Boolean);
}
let schema = [], egna = [], server = [], lamnat = [], aktiva = [], synliga = [];     // lamnat = det som en boss har lämnat efter sig. aktiva = alla som gäller nu, synliga = de som visas, ett av varje sort
const lyssnare = [], alla = () => [...schema, ...egna, ...server, ...lamnat];
const bast = (kollar, lista = aktiva) => lista.filter(e => !e.typ.minus && kollar(e.typ)).reduce((m, e) => Math.max(m, e.procent), 0);   // flera samtidigt: det starkaste gäller
const minst = (kollar, lista = aktiva) => lista.filter(e => e.typ.minus && kollar(e.typ)).reduce((m, e) => Math.min(m, e.typ.minus(e.procent)), 1);      // och det starkaste av de negativa
const ganger = (vad, lista) => (1 + bast(t => t.ger === vad, lista) / 100) * minst(t => t.ger === vad, lista);
// en rea finns bara om det finns något kvar att köpa, och en boss bara tills man har fångat den
const kvar = kat => kat === 'kort' ? !!window.UPPLASNING && window.UPPLASNING.lista.some(o => !window.UPPLASNING.upplast(o.id)) : !window.utrustning || window.utrustning.kvar(kat);
const nyttigt = e => e.typ.nyttigt ? e.typ.nyttigt(e.id) : !e.typ.rea || e.typ.rea.some(kvar);
function uppdatera(nu = Date.now()) {
  const auto = window.Boss ? tolka({ event: [].concat(window.Boss.autoSaga(nu) || [], window.Boss.auto(nu) || []) }) : [];
  const nya = [...alla(), ...auto, ...slumpat(nu)].filter(e => nu >= e.start && nu < e.slut && nyttigt(e));
  const id = L => L.map(e => e.id + e.slut + e.procent + e.visa).join();
  const andrat = id(nya) !== id(aktiva);
  aktiva = nya;
  if (!andrat) return;
  synliga = Object.values(aktiva.filter(e => e.visa).sort((a, b) => a.procent - b.procent || a.slut - b.slut).reduce((m, e) => ({ ...m, [e.typ.boss ? e.id : e.typ.id]: e }), {})).sort((a, b) => a.start - b.start);
  lyssnare.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
}

// ---------- eventen som kommer av sig själva ----------
// Passen kommer från schema.js: samma tid, sorter och styrka för alla spelare. Här byts bara det som inte passar den här spelaren.
// ändrar två sorter samma sak? Då gäller Melvins event och inte det slumpade, även om hans är svagare. ('haj' = fler hajar)
const samma = (a, b) => !!a.ger && a.ger === b.ger || a.ger === 'hajfri' && b.ger === 'haj' || a.ger === 'guldrush' && b.ger === 'grumligt' || !!a.rea && !!b.rea && a.rea.some(k => b.rea.includes(k));
// Eventen i passet som t ligger i. Har spelaren ingen nytta av ett av dem (rea på båtar när man har alla), eller har Melvin startat ett av samma
// sort, kommer ett annat i stället (reserv). Det gör det också för den som är helt ny och får ett event som kräver att man är van: autofisket
// skulle trycka på knapparna innan handen (hand.js) har hunnit visa hur man gör.
const van = () => !window.PROFIL || window.PROFIL.level > 2;      // har fångat några fiskar
function slumpat(t) {
  if (!LIVE.slump || !window.SCHEMA) return [];
  const pass = window.SCHEMA.event(t), andra = alla().filter(e => e.start < pass.slut && e.slut > pass.start).map(e => e.typ), valda = [];
  const gar = r => nyttigt({ typ: TYPER[r.typ] }) && (!TYPER[r.typ].van || van()) && ![...andra, ...valda.map(v => TYPER[v.typ])].some(typ => samma(TYPER[r.typ], typ));
  for (const r of pass.event) { const v = [r, ...pass.reserv].find(gar); if (v) valda.push(v); }
  return tolka({ event: valda.map(r => ({ ...r, start: pass.start, timmar: (pass.slut - pass.start) / 3600e3 })) }).map(e => ({ ...e, auto: true, paket: valda.length > 1 ? pass.paket : '', fest: pass.fest }));
}
// ---------- det som en fångad boss lämnar efter sig ----------
// Anropas av boss.js när fångstkortet är stängt. id = bossens event. Ligger i det sparade spelet, så att det är kvar om man laddar om.
const lasLamnat = rad => { const s = window.SPEL && window.SPEL.S.bossevent; lamnat = tolka({ event: rad || s ? [rad || s] : [] }).map(e => ({ ...e, fran: (rad || s).fran })); };
function lamnar(id, namn) {
  const S = window.SPEL.S, b = window.SCHEMA && window.SCHEMA.bonus(id + (S.profil && (S.profil.id || S.profil.start))); if (!b) return;
  const v = b.event.find(r => !aktiva.some(e => samma(TYPER[r.typ], e.typ))); if (!v) return;
  S.bossevent = { id: 'lamnat' + Date.now(), ...v, start: Date.now(), timmar: b.minuter / 60, fran: namn }; lasLamnat(); window.SPEL.spara();
  visaNytt = Date.now() + 9000; uppdatera();
}
let visaNytt = 0;      // så länge syns ikonen även i 3D-vyn, så att man märker att bossen lämnade något

const NYCKEL = 'fiske-event', minns = typeof localStorage === 'undefined' ? null : localStorage;     // serverns lista ligger kvar till nästa start, skilt från det sparade spelet
window.LIVE = {
  TYPER, tolka, uppdatera, lamnar, slump: true,      // slump: false = inga event kommer av sig själva (testen)
  get aktiva() { return aktiva; }, get synliga() { return synliga; }, set schema(json) { schema = tolka(json); uppdatera(); }, set egna(lista) { egna = tolka({ event: lista }); uppdatera(); },
  // serverns event för alla: [id, typ, procent, visa (1 | 0), börjar om (s), slutar om (s, null = tills vidare), { boss, niva, omrade } för en boss].
  // Listan ersätter den förra.
  franServern(lista) {
    const nu = Date.now(), rader = lista.map(([id, typ, procent, visa, om, slut, mer]) => ({ ...mer, id, typ, procent, visa: !!visa, start: nu + om * 1000, timmar: slut === null ? TILLSVIDARE : (slut - om) / 3600 }));
    server = tolka({ event: rader }); uppdatera();
    try { minns.setItem(NYCKEL, JSON.stringify(rader)); } catch (e) {}
  },
  rea: kategori => { const k = t => t.rea && t.rea.includes(kategori), dyrt = minst(k); return dyrt < 1 ? 100 - (100 - bast(k)) / dyrt : bast(k); },      // procent billigare just nu (0 = ingen rea, mindre än 0 = dyrare)
  lapp: kategori => synliga.some(e => e.typ.rea && e.typ.rea.includes(kategori)) ? Math.round(LIVE.rea(kategori)) : 0,   // procent på lappen i butiken (0 = ingen lapp, priset gäller ändå)
  mer: vad => ganger(vad),                                 // under 1 när ett negativt event är starkast
  har: vad => aktiva.some(e => e.typ.ger === vad && !e.typ.minus), syns: vad => synliga.some(e => e.typ.ger === vad && !e.typ.minus),
  tur: () => LIVE.mer('tur'),                              // turen gånger detta just nu (se rollCatch i app.js)
  // samma som mer(), i genomsnitt under en tid som har varit (akvariet medan spelet var stängt)
  snitt(vad, fran, till) {
    const auto = []; for (let t = fran, P = 30 * 60e3; t < till + P; t += P) auto.push(...slumpat(Math.min(t, till)));
    const L = [...alla(), ...auto].filter(e => e.typ.ger === vad && e.start < till && e.slut > fran), t = [...new Set([fran, till, ...L.flatMap(e => [e.start, e.slut])])].filter(x => x >= fran && x <= till).sort((a, b) => a - b);
    let summa = 0; for (let i = 1; i < t.length; i++) summa += (t[i] - t[i - 1]) * ganger(vad, L.filter(e => e.start <= t[i - 1] && e.slut >= t[i]));
    return till > fran ? summa / (till - fran) : 1;
  },
  vidAndring: fn => lyssnare.push(fn),                     // anropas när ett event börjar eller slutar
};
const LIVE = window.LIVE;
try { server = tolka({ event: JSON.parse(minns.getItem(NYCKEL)) }); } catch (e) {}
if (typeof document === 'undefined') return;
if (window.SPEL) { egna = tolka({ event: window.SPEL.S.egnaEvent }); lasLamnat(); }
uppdatera();

// ---------- visas i spelet: bara en liten rund ikon till vänster om pengarna i båtvyn, och ett kort med tiden och vad eventet
// innebär när man trycker. Eventen ska inte ta över (Melvin 2026-12-22): ingen list i flikarna och inget märke på flikikonerna.
// Är det fler än tre samtidigt (eller fler än som får plats) samlas resten bakom en ikon med "+2", som öppnar en lista. En Fiskefest har en
// enda ikon, som öppnar listan. Det som en boss har lämnat efter sig syns en liten stund även i 3D-vyn (live-nytt). Vid en rea visar butiken lappar på
// underfliken och på sakerna (butik.js). ----------
const FLEST = 3, pengar = document.getElementById('pengar');
let far = FLEST;                                          // så många ikoner som får plats bredvid pengarna
const plats = () => { const r = pengar.getBoundingClientRect(); return r.width ? Math.max(1, Math.min(FLEST, Math.floor((r.left - 14) / 48))) : far; };
const svg = e => `<svg viewBox="0 0 80 80" aria-hidden="true">${e.typ.bild}</svg>`;
const tid = ms => {
  const s = Math.max(1, Math.ceil(ms / 1000)); if (s < 60) return s + ' s';
  const m = Math.ceil(s / 60), h = Math.floor(m / 60), d = Math.floor(h / 24);
  if (d) return TXT`${d} dygn` + (h % 24 ? ' ' + TXT`${h % 24} tim` : '');
  return (h ? TXT`${h} tim` : '') + (h && m % 60 ? ' ' : '') + (m % 60 ? m % 60 + ' min' : '');
};
const FEST = yta('M40 10 L48 29 L69 31 L53 45 L58 66 L40 55 L22 66 L27 45 L11 31 L32 29Z') + '<g fill="#fff"><circle cx="12" cy="12" r="5"/><circle cx="68" cy="12" r="5"/><circle cx="8" cy="54" r="4"/><circle cx="72" cy="54" r="4"/><circle cx="40" cy="74" r="4"/></g>';
const kvartid = e => e.vidare ? TXT('Gäller tills vidare') : TXT`${`<span data-live-slut="${e.slut}"></span>`} kvar`;
const ikoner = document.createElement('div'); ikoner.id = 'liveIkoner';   // sitter på pengabrickan, så att den följer med när beloppet blir längre
pengar.append(ikoner);
let oppet = null;                                          // kortet som visas just nu: { el, id }, id = null för listan

function ritaTid() {
  document.querySelectorAll('[data-live-slut]').forEach(el => { const t = tid(el.dataset.liveSlut - Date.now()); if (el.textContent !== t) el.textContent = t; });
}
function stang() { if (oppet) oppet.el.remove(); oppet = null; }
function rita() {
  far = plats();
  const fest = synliga.filter(e => e.fest).length > 1, en = fest ? synliga.filter(e => !e.fest) : synliga, rum = far - fest, n = en.length > rum ? Math.max(0, rum - 1) : en.length, ny = Date.now() < visaNytt;
  const viktig = e => (e.fran && ny ? 2 : 0) + (e.typ.boss ? 1 : 0), valda = [...en].sort((a, b) => viktig(b) - viktig(a)).slice(0, n);      // en boss göms inte bakom +2
  ikoner.innerHTML = (en.length > n && rum ? `<button class="live-ikon live-flera" data-live="" aria-label="${TXT('Alla event just nu')}">+${en.length - n}</button>` : '')
    + (fest ? `<button class="live-ikon live-fest" data-live="" aria-label="${TXT(window.SCHEMA.EVENT.fest.namn)}"><svg viewBox="0 0 80 80" aria-hidden="true">${FEST}</svg></button>` : '')
    + en.filter(e => valda.includes(e)).map(e => `<button class="live-ikon live-${e.typ.klass}${e.fran && ny ? ' live-ny' : ''}" data-live="${e.id}" aria-label="${e.typ.namn}${e.typ.marke ? ': ' + e.typ.marke(e.procent) : ''}">${svg(e)}</button>`).join('');
  document.body.classList.toggle('live-nytt', ny && !!ikoner.querySelector('.live-ny'));
  document.body.classList.toggle('live-turtid', LIVE.syns('tur'));
  if (oppet && (oppet.id === null ? synliga.length < 2 : !synliga.some(e => e.id === oppet.id))) stang(); else if (oppet && oppet.id === null) visaLista();
  ritaTid();
}
const kryss = `<button class="rund stang" aria-label="${TXT('Stäng')}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
function oppna(id, innehall, tryck) {
  stang();
  const el = document.createElement('div'); el.className = 'skym';
  el.innerHTML = innehall;
  el.addEventListener('click', ev => { if (tryck(ev) || ev.target === el || ev.target.closest('.stang')) { if (oppet && oppet.el === el) stang(); } });
  document.getElementById('lager').appendChild(el);
  oppet = { el, id };
  ritaTid();
}
function visa(e) {
  oppna(e.id, `<div class="blad live-blad live-${e.typ.klass}" role="dialog" aria-label="${e.typ.namn}">${kryss}
    <div class="live-topp">${e.typ.topp || svg(e)}${e.typ.marke ? `<b>${e.typ.marke(e.procent)}</b>` : ''}</div>
    ${e.fran || e.paket ? `<small class="live-varfran">${e.fran ? TXT`Gåva från ${TXT(e.fran)}` : TXT(e.paket)}</small>` : ''}<h3>${e.typ.namn}!</h3>
    <p>${e.typ.text(e.procent).replace(/ %/g, '\u00a0%')}</p>
    <div class="live-slut"><b>${kvartid(e)}</b></div>
    <button class="knapp ${e.typ.knappKlass}" data-a="ga"><span>${e.typ.knapp}</span></button></div>`, ev => {
    if (!ev.target.closest('[data-a=ga]')) return false;
    if (e.typ.ga) { stang(); e.typ.ga(); return true; }
    document.querySelector(`#flikar [data-v=${e.typ.vy}]`).click();
    if (e.typ.vy === 'butik') document.querySelector(`#butikFlikar [data-f=${e.typ.rea.find(kvar) || 'bat'}]`).click();
    return true;
  });
}
function visaLista() {
  oppna(null, `<div class="blad live-lista" role="dialog" aria-label="${TXT('Just nu')}">${kryss}<h3>${synliga.some(e => e.fest) ? TXT(window.SCHEMA.EVENT.fest.namn) + '!' : TXT('Just nu')}</h3>${synliga.map(e => `<button class="live-rad live-${e.typ.klass}" data-rad="${e.id}"><i>${svg(e)}</i><span><b>${e.typ.namn}</b><small>${kvartid(e)}</small></span></button>`).join('')}</div>`, ev => {
    const b = ev.target.closest('[data-rad]'), e = b && synliga.find(x => x.id === b.dataset.rad);
    if (e) visa(e);
    return false;
  });
}
ikoner.addEventListener('click', ev => {
  const b = ev.target.closest('[data-live]'), e = b && synliga.find(x => x.id === b.dataset.live);
  if (e) visa(e); else if (b) visaLista();
});
LIVE.vidAndring(rita); rita();

// schemat hämtas vid start, var femte minut och när man kommer tillbaka till spelet. Utan nät gäller det senast hämtade.
async function hamta() {
  try { const svar = await fetch('live.json', { cache: 'no-store' }); if (svar.ok) LIVE.schema = await svar.json(); } catch (e) {}
}
hamta(); setInterval(hamta, 5 * 60e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden) hamta(); });
setInterval(() => { uppdatera(); if (visaNytt && Date.now() > visaNytt) { visaNytt = 0; rita(); } else if (synliga.length && far !== plats()) rita(); ritaTid(); }, 1000);
})();
