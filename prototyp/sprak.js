// ================= SPRÅKET =================
// Spelet finns på svenska och engelska. All text skrivs på svenska i koden, precis som förut, och slås upp i sprak/en.js när spelet är på engelska:
//   TXT('Kasta')                 en färdig text
//   TXT`Hämta ${kr} kr`          en text med något i. Nyckeln i sprak/en.js är 'Hämta {} kr'
// Saknas en text på engelska visas den svenska, så inget går sönder. node test/sprak.js säger till om någon saknas, så att de alltid hänger med.
//
// Namnen i listorna (områden, spön, båtar, varianter ...) byts när spelet startar, med SPRAK.lista(). Arterna är för många för att skrivas med sin svenska
// text och har sina id i stället (sprak/en-arter.js). Dashboarden, servern och testerna läser spelets filer utan den här, och får då alltid svenska.
// Filer som de läser använder därför TXT genom window.TXT, om den finns.
//
// Språket gäller den här telefonen eller datorn och ligger i en egen nyckel, inte i det sparade spelet. Första gången väljs det av sig självt: finns det redan
// ett sparat spel är det svenska, som det alltid har varit. En ny spelare får svenska om webbläsaren är på svenska och man är i Sverige, annars engelska. Var man är
// syns på klockans tidszon, så inget skickas och spelet behöver inte fråga om lov. Man byter i profilen (profil.js) och när man skriver in sig (konto.js).
(() => {
const NYCKEL = 'fiske-sprak', SPELET = 'fiske-prototyp-v1', FINNS = { sv: ['Svenska', 'sv-SE'], en: ['English', 'en-GB'] };
const las = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, skriv = v => { try { localStorage.setItem(NYCKEL, v); return true; } catch (e) { return false; } };
const utomlands = () => { try { const zon = Intl.DateTimeFormat().resolvedOptions().timeZone; return !!zon && zon !== 'Europe/Stockholm'; } catch (e) { return false; } };
let id = las(NYCKEL);
if (!FINNS[id]) { id = las(SPELET) || /^sv\b/i.test(navigator.language || 'sv') && !utomlands() ? 'sv' : 'en'; skriv(id); }      // skrivs direkt, så att den som började på engelska har kvar det när det finns ett sparat spel
// flaggorna på knapparna. De är ritade här, för Windows kan inte visa flaggor som emoji
const FLAGGA = {
  sv: '<path fill="#006aa7" d="M0 0h48v30H0z"/><path fill="#fecc02" d="M15 0h6v30h-6zM0 12h48v6H0z"/>',
  en: '<path fill="#012169" d="M0 0h48v30H0z"/><path stroke="#fff" stroke-width="6" d="M0 0l48 30M48 0L0 30"/><path stroke="#c8102e" stroke-width="2" d="M-.5.8l24 15M48.5 29.2l-24-15M47.5-.8l-24 15M.5 30.8l24-15"/><path stroke="#fff" stroke-width="10" d="M24 0v30M0 15h48"/><path stroke="#c8102e" stroke-width="6" d="M24 0v30M0 15h48"/>',
};
const en = id !== 'sv', ORD = {}, ARTER = {}, GEMEN = {}, stor = s => s.charAt(0).toUpperCase() + s.slice(1);

// {} är värdena i tur och ordning, {1} det andra (när ordningen är en annan på engelska) och {0?fish|fishes} väljer ord efter om det första är 1.
// "The Lagoon" blir "the Lagoon" mitt i en mening.
function fyll(text, v) {
  let i = 0;
  return text.replace(/\{(\d*)(?:\?([^|}]*)\|([^}]*))?\}/g, (_, nr, ett, flera, plats) => {
    if (ett !== undefined) return String(v[nr]) === '1' ? ett : flera;
    const x = String(v[nr === '' ? i++ : nr]); return /[\p{L},] $/u.test(text.slice(0, plats)) ? x.replace(/^((?:<b>)?)The /, '$1the ') : x;
  });
}
function TXT(s, ...v) {
  const mall = Array.isArray(s);
  if (!en) return mall ? s.reduce((a, x, i) => a + v[i - 1] + x) : s;
  const text = ORD[mall ? s.join('{}') : s];
  if (text === undefined && SPRAK.saknas) SPRAK.saknas.add(mall ? s.join('{}') : s);      // test/sprak.js
  if (text === undefined) return mall ? s.reduce((a, x, i) => a + v[i - 1] + x) : s;
  return mall ? fyll(text, v) : text;
}

// Svenska namn (en1 och gemen nedan, provas av test/sprak.js). ETT = det heter "ett", BESTAMT = "gåtfisken" och "käkens urfader", EGET = börjar med ett egennamn
const ETT = /(?:nejon|niss|lys|mån|guld)öga$|(?:platt|drak)huvud$|hjärta$|djur$|horn$|pansar$|fjäll$|segel$/i;
const BESTAMT = /^(?:röda havets|\S+s) |[ea]n$|et$|(?:moder|paddel)n$/i, OBESTAMT = /(?:braxen|galjoen|ormsten|\bfaren|roman|titan)$/i;
const EGET = /^(?:(?:Röda havets|Kem Kem|Hell Creek)(?=[ -])|(?!Kolträskets|Jurajättens|Kritajättens|Käkens|Taggmakrillens|Fallens|Djupens)\S+s )/;

const SPRAK = window.SPRAK = {
  id, en, FINNS, lokal: FINNS[id][1],      // lokal = hur tal och datum skrivs
  // språkets filer lägger in sina ord
  lagg(ord) { Object.assign(ORD, ord); },
  laggArter(namn) { Object.assign(ARTER, namn); for (const a in namn) GEMEN[stor(namn[a])] = namn[a]; },
  // byter namn och texter i en lista, eller i ett objekt { id: { namn } }, på plats
  lista(l, ...falt) { if (en) for (const x of Object.values(l)) for (const f of falt) if (typeof x[f] === 'string') x[f] = TXT(x[f]); return l; },
  arter(l) { if (en) for (const a of l) if (ARTER[a.id]) a.namn = stor(ARTER[a.id]); else if (SPRAK.saknas) SPRAK.saknas.add('arten ' + a.id); return l; },
  // en världs egna listor (varld.js)
  varld(d) {
    if (!en) return;
    SPRAK.arter(d.arter || []); SPRAK.lista(d.saga || [], 'namn'); SPRAK.lista(d.omraden || [], 'namn', 'beskrivning');
    for (const l of [d.spon, d.beten, d.batar]) SPRAK.lista(l || [], 'namn', 'text');
    for (const grupp of Object.values(d.varianter || {})) SPRAK.lista(grupp, 'n');
  },
  // "20 %", på engelska utan mellanrum. Mellanrummet bryts aldrig
  procent: tal => en ? tal + '%' : tal + '\u00a0%',
  // namnet mitt i en mening: "gädda", på engelska "pike" men "Atlantic cod"
  gemen: namn => en ? GEMEN[namn] || namn.replace(/^\p{Lu}(?!\p{Lu})/u, b => b.toLowerCase()) : EGET.test(namn) ? namn : namn.toLowerCase(),
  // "en gädda" och "ett nissöga", på engelska "a pike" eller "an eel". Namn som redan är bestämda får inget framför: "gåtfisken", "Clarks clownfisk"
  en1: namn => en ? (/^the /i.test(namn) ? '' : /^(?:[aio]|e(?!u)|u(?!ni|ta)|hour)/i.test(namn) ? 'an ' : 'a ') + namn : BESTAMT.test(namn) && !OBESTAMT.test(namn) ? namn : (ETT.test(namn) ? 'ett ' : 'en ') + namn,
  // texten som står direkt i index.html
  sidan(rot) {
    if (!en || !rot) return;      // telefon.html har ingen app
    const w = document.createTreeWalker(rot, NodeFilter.SHOW_TEXT), byt = [];
    while (w.nextNode()) byt.push(w.currentNode);
    for (const x of byt) { const t = x.data.trim(); if (t) x.data = x.data.replace(t, () => TXT(t)); }
    for (const x of rot.querySelectorAll('[aria-label]')) x.setAttribute('aria-label', TXT(x.getAttribute('aria-label')));
  },
  // de två språken att välja mellan, i profilen och när man skriver in sig. Namnen står alltid på sitt eget språk, så att man hittar tillbaka
  val() {
    const el = document.createElement('div'); el.className = 'sprakval'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', TXT('Språk'));
    for (const s in FINNS) { const b = document.createElement('button'); b.type = 'button'; b.lang = s; b.innerHTML = `<svg viewBox="0 0 48 30" aria-hidden="true">${FLAGGA[s]}</svg>${FINNS[s][0]}`; b.setAttribute('aria-pressed', s === id); b.onclick = () => SPRAK.valj(s); el.append(b); }
    return el;
  },
  // byter språk. Spelet sparas och laddas om, så att allt ritas på nytt
  valj(ny) { if (ny === id || !FINNS[ny]) return; if (window.SPEL) window.SPEL.spara(); if (skriv(ny)) location.reload(); },
};
window.TXT = TXT;

document.documentElement.lang = id;
// orden på engelska, före nästa skript i index.html. Versionen är den som den här filen har (test/version.js)
if (en) document.write(['en', 'en-varldar', 'en-arter'].map(f => `<script src="sprak/${f}.js${new URL(document.currentScript.src).search}"><\/script>`).join('') + '<script>SPRAK.sidan(document.getElementById("app"))<\/script>');
})();
