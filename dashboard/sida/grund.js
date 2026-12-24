// Sidan når spelets server genom Melvins egen Cloudflare-koppling: den startar Workflowet "fiske-skotsel" med ett kommando och får läget
// tillbaka (server/src/skotsel.js i repot melle1010/fiske). Här finns inga lösenord, och den som inte har kontot får bara ett felmeddelande.
// Sidan byggs av dashboard/bygg.py: sida.html är skalet, och filerna i sida/ läggs in i den ordning som står i bygg.py. Allt som kommer från servern skrivs ut
// som text, aldrig som HTML.
const KOPPLING = 'Cloudflare', FLODE = 'fiske-skotsel';

// ---------------- världarna ----------------
// Varje värld har egna arter, saker, områden och bossar, och en egen karta (speldata.cjs och bygg.py). Id:n är olika överallt, utom varianternas och kustområdenas:
// de är desamma men kan heta något annat i en annan värld. Läget från servern visar alltid en värld i taget, nuV(). En server från före världarna säger inget om dem
// (lage.varldar saknas). Då finns bara Norden, och inget om världar syns på sidan.
const W = SPEL.varldar, VARLDSID = Object.keys(W), TECKEN = { na_: 'nordamerika', am_: 'amazonas', af_: 'afrika', ko_: 'korallhavet', ur_: 'urtiden' };
const varldFor = id => TECKEN[String(id).slice(0, 3)] || 'norden', omrVarld = id => VARLDSID.find(v => W[v].omr.some(o => o[0] === id)) || 'norden', dV = d => d.varld || 'norden', iV = v => ' i ' + W[v].namn;
let valdVarld = 'norden', visaAlla = false; try { visaAlla = localStorage.getItem('varldar') === 'alla'; } catch (e) {}      // världen som ska hämtas, och om Melvin vill se dem som inte är klara
const nuV = () => lage && lage.varld || 'norden';
// världarna som syns på sidan: de som är klara för spelarna, de där någon är och den som är vald. Finns bara Norden syns inget val alls
const varldarna = () => (lage && lage.varldar || []).filter(v => v.klar || v.spelare || v.id === nuV() || visaAlla), flera = () => varldarna().length > 1;
const medVarld = v => lage && lage.varldar && v !== 'norden' ? { varld: v } : {};
// kartornas områden i ett grovt rutnät: områdets nummer och antalet rutor i rad, i bas 36
for (const v of VARLDSID) { const k = W[v].karta; k.rutor = k.rutor.split(' ').flatMap(r => Array(parseInt(r.slice(1), 36)).fill(parseInt(r[0], 36))); }
const omrade = (x, y, v = nuV()) => { const k = W[v].karta; return x || y ? (W[v].omr[k.rutor[Math.min(k.gh - 1, y / k.h * k.gh | 0) * k.gw + Math.min(k.gw - 1, x / k.b * k.gw | 0)]] || [])[1] || '' : ''; };

const $ = id => document.getElementById(id);
// el('div', {class: 'x', onclick}, barn …)
function el(typ, egen = {}, ...barn) {
  const e = document.createElement(typ);
  for (const [k, v] of Object.entries(egen)) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v); }
  e.append(...barn.flat().filter(b => b != null && b !== false)); return e;
}
const svgNS = 'http://www.w3.org/2000/svg';
const ik = (namn, klass = '') => { const s = document.createElementNS(svgNS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', ('ik ' + klass).trim()); s.setAttribute('aria-hidden', 'true'); s.innerHTML = IKON[namn] || IKON.info; return s; };
// en knapp. egen: ikon, stil (prim, fara, mjuk, tom, liten … se stil.css) och vanliga egenskaper. Utan text blir den en fyrkant med bara ikonen, och då behövs titel
const knapp = (text, onclick, { ikon, stil = '', titel, ...egen } = {}) => el('button', { type: 'button', class: ('kn ' + stil + (text ? '' : ' bara')).trim(), onclick, title: titel, 'aria-label': !text || String(titel).startsWith(text) ? titel : undefined, ...egen }, ikon && ik(ikon), text && el('span', {}, text));
const lank = (href, text, { ikon, stil } = {}) => el('a', { href, class: stil ? 'kn ' + stil : null }, ikon && ik(ikon), stil ? el('span', {}, text) : text);
const minne = { las(k, annars) { try { return JSON.parse(localStorage.getItem('fd-' + k)) ?? annars; } catch (e) { return annars; } }, satt(k, v) { try { localStorage.setItem('fd-' + k, JSON.stringify(v)); } catch (e) {} } };      // Melvins egna val i den här webbläsaren
const NAMN = Object.fromEntries(['arter', 'spo', 'bete', 'bat', 'omr', 'boss', 'saga'].map(k => [k, new Map(VARLDSID.flatMap(v => [...W[v].saga, ...W[v][k]]).map(x => [x[0], x[1]]))]));      // sagofiskarna räknas inte bland arterna
const namnet = (lista, id, v = 'norden') => (NAMN[lista] ? NAMN[lista].get(id) : (W[v][lista].find(x => x[0] === id) || [])[1]) || id || '';      // v = världen, för varianterna (storlek, look, orig)
const tal = n => Math.round(n || 0).toLocaleString('sv-SE'), kr = n => tal(n) + ' kr';
const fiskar = n => tal(n) + (n === 1 ? ' fisk' : ' fiskar');
const vikt = kg => kg >= 1000 ? (kg / 1000).toLocaleString('sv-SE', { maximumFractionDigits: 1 }) + ' ton' : kg >= 1 ? kg.toLocaleString('sv-SE', { maximumFractionDigits: 1 }) + ' kg' : Math.round(kg * 1000) + ' g';
const lang = s => s < 60 ? 'mindre än 1 min' : s < 3600 ? Math.floor(s / 60) + ' min' : Math.floor(s / 3600) + ' h ' + Math.floor(s % 3600 / 60) + ' min';
// spelets version. d = en spelare i registret: { version: { v, nr, t } }, eller null när spelet är från före versionsnumren (22 december 2026)
const senaste = d => !!(lage.app && d.version && d.version.v === lage.app.v);
const versionen = d => senaste(d) ? String(lage.app.nr || 'Senaste') : d.version ? `${d.version.nr || '?'} (äldre)` : 'Äldre';
const apptext = () => { const a = lage.app, har = lage.spelare.filter(senaste).length; return !a ? 'Spelets version gick inte att hämta just nu.' : `Spelet är på version ${a.nr || a.v}${a.t ? ', utlagd ' + nar(a.t * 1000) : ''}.` + (lage.spelare.length ? ` ${har} av ${lage.spelare.length} som är inne har den.` : ''); };
// dygnet och regnet i spelet: spelets egen kod (prototyp/dygn.js och vader.js) ligger överst i sidan. Spelarna ser det bara på ljuset
const DYGN = window.DYGN, dygnet = h => h >= DYGN.GRYNING[0] && h < DYGN.GRYNING[1] ? 'gryning' : h >= DYGN.GRYNING[1] && h < DYGN.KVALL[0] ? 'dag' : h >= DYGN.KVALL[0] && h < DYGN.KVALL[1] ? 'skymning' : 'natt';
const klockslag = h => { const m = Math.floor(h * 60 + 1e-6); return `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`; };
const dygntext = () => { const h = DYGN.tid, uppe = h >= DYGN.SOLUPP && h < DYGN.SOLNER; return `Klockan i spelet är ${klockslag(h)}, ${dygnet(h)}. Solen går ${uppe ? 'ner' : 'upp'} om ${Math.ceil(DYGN.minuterTill(uppe ? DYGN.SOLNER : DYGN.SOLUPP))} min. ${regntext()}`; };
// när det regnar är alla fiskar värda mer (prototyp/regnbonus.js)
const vadret = v => W[v].regn ||= VADERKOD({ DYGN, ...(W[v].vader && { VARLD: { hemma: false, data: { vader: W[v].vader } } }) });
const regnlaget = () => {      // [regnar det nu, minuter tills det slutar eller börjar]
  const v = nuV(), om = t => t === null ? Infinity : (t - lage.nu) / 6e4, slumpat = (lage.automatiska || []).filter(e => e.event.some(x => x[0] === 'regn'));
  return vadret(v).nasta([...lage.event.filter(e => e.typ === 'regn' && (!e.varld || e.varld === v)), ...slumpat].map(e => [om(e.start), om(e.slut)]));
};
const regntext = () => { const [regnar, min] = regnlaget(), har = flera() ? iV(nuV()) : ''; return regnar ? `Det regnar${har} ${min > 1440 ? 'tills vidare' : `i ${Math.ceil(min)} min till`}, och då är fiskarna värda 20 % mer.` : `Nästa regn${har} kommer om ${Math.ceil(min)} min.`; };
const ARTEN = new Map(VARLDSID.flatMap(v => W[v].arter).map(a => [a[0], a[2]])), arttid = id => ({ n: 'Natt', s: 'Gryning och skymning', d: 'Dag' }[(ARTEN.get(id) || '')[0]] || '');      // tiden på dygnet och hur sällsynt arten är, en bokstav för varje
const nar = t => t ? new Date(t).toLocaleString('sv-SE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
const datum = t => t ? new Date(t).toLocaleDateString('sv-SE') : '';
const syssla = b => b.v > 8 ? 'Åker' : Math.abs(b.f) === 2 ? 'Drar upp en fisk' : b.f ? 'Väntar på napp' : 'Ligger still';
const fisknamn = (f, v = varldFor(f[0])) => [f[1] !== 'normal' && namnet('storlek', f[1], v), f[2] !== 'vanlig' && namnet('look', f[2], v), f[3] !== 'vanlig' && namnet('orig', f[3], v), namnet('arter', f[0])].filter(Boolean).map((o, i) => i ? o.toLowerCase() : o).join(' ');
const mintext = m => m === null ? 'tills vidare' : m % 1440 === 0 ? m / 1440 + ' dygn' : m % 60 === 0 ? m / 60 + ' h' : m + ' min';
const slumpid = fore => fore + Array.from(crypto.getRandomValues(new Uint8Array(10)), x => (x % 36).toString(36)).join('');
// hur länge sedan: "nyss", "12 min sedan", "i går 14.05"
const klockan = t => new Date(t).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' });
const dagen = (t, nu = Date.now()) => { const d = x => new Date(x).toLocaleDateString('sv-SE'); return d(t) === d(nu) ? 'I dag' : d(t) === d(nu - 864e5) ? 'I går' : d(t) === d(nu + 864e5) ? 'I morgon' : new Date(t).toLocaleDateString('sv-SE', { weekday: 'short', day: 'numeric', month: 'short', ...(new Date(t).getFullYear() !== new Date(nu).getFullYear() && { year: 'numeric' }) }); };
const sedan = t => { if (!t) return ''; const s = (Date.now() - t) / 1000; return s < 60 ? 'nyss' : s < 3600 ? Math.floor(s / 60) + ' min sedan' : s < 6 * 3600 ? Math.floor(s / 3600) + ' h sedan' : `${dagen(t).toLowerCase()} ${klockan(t)}`; };
const tiden = t => `${dagen(t).toLowerCase()} ${klockan(t)}`.replace(/^i dag /, 'kl. ');
const kortTid = s => s < 60 ? '< 1 min' : lang(s);
const andel = (n, av) => av ? Math.max(0, Math.min(1, n / av)) : 0;

// ---------------- bilderna ----------------
// Små bilder ur spelet på fiskar, båtar, spön och beten (bilder.py). Varje värld har ett ark, och det hämtas först när något på det ska visas.
const BILDPLATS = new Map([...SPEL.bilder.saker.id.map((id, i) => [id, [SPEL.bilder.saker, i, 'sak']]), ...VARLDSID.flatMap(v => [...W[v].arter, ...W[v].saga].map((f, i) => [f[0], [SPEL.bilder.fiskar[v], i, 'fisk']]))]);
const BOSSART = new Map(VARLDSID.flatMap(v => W[v].boss.map(b => [b[0], b[2]])));
function bild(id, klass = '') {
  const p = BILDPLATS.get(id) || BILDPLATS.get(BOSSART.get(id)); if (!p) return el('span', { class: ('bild ' + klass).trim(), 'aria-hidden': 'true' });
  const [{ fil, rad, rader }, i, typ] = p;
  return el('span', { class: `bild ${typ} ${klass}`.trim(), 'aria-hidden': 'true', style: `background-image:url(${fil});background-size:${rad * 100}% ${rader * 100}%;background-position:${rad > 1 ? (i % rad) / (rad - 1) * 100 : 0}% ${rader > 1 ? Math.floor(i / rad) / (rader - 1) * 100 : 0}%` });
}
