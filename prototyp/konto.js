// ================= KONTOT: ett namn och ett lösenord, samma spel på telefonen och datorn (Melvin 2026-12-23) =================
// Första gången väljer man ett namn och ett lösenord. Den som redan har ett sparat spel får sitt namn ifyllt och väljer bara ett lösenord. På en annan telefon eller
// dator loggar man in med samma namn och lösenord, och då kommer spelet dit. Servern är server/src/konton.js, där det sparade spelet ligger.
//
// REGLER, så att inget sparat spel någonsin försvinner:
//   * Spelet i webbläsaren är alltid det som gäller medan man spelar. Går servern inte att nå märks ingenting: ingen ruta, och det laddas upp nästa gång.
//   * Varje uppladdning har ett nummer. Servern tar bara emot ett spel som bygger på det den redan har, så en gammal enhet kan inte skriva över ett nyare spel.
//   * Man spelar på en enhet i taget. Öppnar man spelet på datorn laddar telefonen direkt upp det allra sista och pausar, och först då kommer spelet till datorn
//     (länken nedan). Telefonen visar ett litet kort där man kan fortsätta där i stället. Två fönster i samma webbläsare fungerar likadant.
//   * Har man ändå spelat på två ställen, för att den ena var utan nät, slås spelen ihop (slaihop.js): allt från båda räknas, en gång. Ingen behöver välja.
//   * Går de inte att slå ihop, eller loggar man in där det redan finns ett annat spel som har kommit längre, får man välja. Det andra läggs undan, både här
//     (ENHET och UNDAN i sparning.js) och på servern, där Melvin kan lägga tillbaka det från dashboarden.
//   * Loggar man in där någon annan har ett spel utan konto kommer det spelet tillbaka när man loggar ut.
//
// MAN MÅSTE VARA INLOGGAD FÖR ATT SPELA (Melvin 2026-12-23). Den som är utloggad, till exempel från dashboarden, får inloggningen på skärmen så fort kastet är klart, och den
// går inte att stänga. Spelet i webbläsaren är kvar och följer med när man loggar in igen. Den som är inloggad men saknar internet märker ingenting, och den som aldrig
// har haft ett konto får spela så länge servern inte går att nå.
// LÖSENORDET görs om till en nyckel (PBKDF2), och det är den man loggar in med. Lösenordet skickas också, så att Melvin kan läsa det i dashboarden när någon har glömt
// sitt (2026-12-23). Det står i rutan (SYNS) och i integritetspolicyn. Det sparas aldrig i webbläsaren och får aldrig skrivas i loggen.
//
// localStorage fiske-konto = { namn, token (finns bara när man är inloggad), ver (det spelet här bygger på), tid (speltiden då), skickade: [[ver, tid]] (på väg), ihop (spelet är just ihopslaget) }
// Laddas direkt efter sparning.js: då hinner frågan till servern ofta få svar innan spelet har startat.
(() => {
const lokal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), egen = lokal && new URLSearchParams(location.search).get('server');      // som i online.js
const ADRESS = location.hostname === 'melle1010.github.io' ? 'https://fiske-online.fiskespelet.workers.dev/konto' : egen ? egen.replace(/^ws/, 'http').replace(/\/v1.*$/, '/konto') : null;
const FINNS = !!(ADRESS && window.crypto && crypto.subtle), NYCKEL = 'fiske-konto', BYTT = 'fiske-konto-bytt', NYSS = 'fiske-konto-in', PAUS = 'fiske-konto-paus', VILL = 'fiske-konto-vill', FONSTER = 'fiske-fonster';
const VARV = 600000;                    // så många gånger räknas lösenordet om (OWASP:s råd)
const MINST = 4;                        // tecken i lösenordet
const TAKT = 60, SNART = 10, GLEST = 300;      // sekunder mellan uppladdningarna: när något har hänt, när något viktigt har hänt, och när bara tiden har gått
const SPELAT = 120;                     // har man spelat så här många sekunder som servern inte vet om får man välja, annars gäller det nyare spelet
const RORD = 60;                         // har man tryckt på något så nyss (s) är det här man spelar
const BORTA = 10;                       // var man borta så här länge (s) kan man ha spelat på en annan enhet
const SP = window.SPARNING, SI = window.SLAIHOP, PLATT = !(window.CompressionStream && window.DecompressionStream);

let minne = null;                       // om webbläsaren inte kan spara
const las = () => { try { const k = JSON.parse(localStorage.getItem(NYCKEL)); return k && typeof k === 'object' ? k : {}; } catch (e) { return minne || {}; } };
const spar = k => { minne = k; localStorage.setItem(NYCKEL, JSON.stringify(k)); };
const andra = o => { const k = { ...las(), ...o }; try { spar(k); } catch (e) {} return k; };
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), slump = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const vanta = ms => new Promise(r => setTimeout(r, ms)), nuS = () => performance.now() / 1000, S = () => window.SPEL.S;

// ---------------- servern ----------------
async function fraga(k, { ms = 15000, keepalive = false, stangs = false } = {}) {
  if (stangs && keepalive) try { navigator.sendBeacon(ADRESS, JSON.stringify(k)); } catch (e) {}      // en vanlig fråga försvinner ibland när sidan stängs. Kommer båda fram gör det inget, det är samma nummer
  const av = new AbortController(), klocka = setTimeout(() => av.abort(), ms);
  try { const r = await fetch(ADRESS, { method: 'POST', body: JSON.stringify(k), signal: av.signal, keepalive, credentials: 'omit', cache: 'no-store' }); if (!r.ok) throw new Error('konto ' + r.status); return await r.json(); }      // bara text: då behöver webbläsaren inte fråga servern om lov först
  finally { clearTimeout(klocka); }
}
async function nyckeln(losen, salt, varv) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(losen.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: varv }, k, 256));
}
const nyttLas = async losen => { const salt = slump(16); return { salt, varv: VARV, losenord: losen, nyckel: await nyckeln(losen, salt, VARV) }; };
// spelet som text till servern: 'g' = packat med gzip, 'j' = som det är
async function packa(text) {
  if (PLATT) return 'j' + text;
  const b = new Uint8Array(await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let t = '';
  for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return 'g' + btoa(t);
}
async function packaUpp(data) {
  return JSON.parse(data[0] === 'j' ? data.slice(1) : await new Response(new Blob([Uint8Array.from(atob(data.slice(1)), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
}
// vad det är för enhet, till listan i dashboarden
const enhet = (() => {
  const u = navigator.userAgent, i = /iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1);
  const vad = i ? 'iPad' : /iPhone|iPod/.test(u) ? 'iPhone' : /Android/.test(u) ? /Mobile/.test(u) ? 'Android-telefon' : 'Android-platta' : /Windows/.test(u) ? 'Windows-dator' : /CrOS/.test(u) ? 'Chromebook' : /Macintosh/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux-dator' : 'okänd enhet';
  const i_ = window.FiskeApp || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone ? 'appen' : /Edg/.test(u) ? 'Edge' : /SamsungBrowser/.test(u) ? 'Samsung' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /Chrome|CriOS/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : '';
  return vad + (i_ ? ', ' + i_ : '');
})();
const HAR = TXT(/iPhone|telefon/.test(enhet) ? 'den här telefonen' : /iPad|platta/.test(enhet) ? 'den här plattan' : 'den här datorn');      // enhet är alltid på svenska: den syns i dashboarden
// det som visar vilket spel det är
function meta() {
  const s = S(), P = window.PROFIL, idx = Object.values(s.idx);
  return { id: s.profil.id, namn: s.profil.namn, level: P.level, xp: Math.round(P.xp), pengar: Math.round(s.pengar), fiskar: idx.reduce((n, e) => n + e.antal, 0), arter: idx.length, tid: Math.round(s.profil.tid), start: s.profil.start, varld: window.VARLD ? window.VARLD.id : 'norden' };
}
// ett helt nytt spel, där inget har hänt
const tomt = () => { const s = S(); return !Object.keys(s.idx).length && !Object.keys(s.saga || {}).length && !s.hink.length && !(s.akv || []).length && !s.pengar && !s.varldsinfo && !SP.undanlagt(); };
const redo = () => !!(window.SPEL && window.PROFIL && window.PROFIL.namn && S().profil.id && window.Gavor);

// ---------------- laddar upp spelet ----------------
let klar = false;                       // servern vet att det är här man spelar, och att spelet här bygger på det som ligger där
let hande = false, viktigt = false, skickatT = -1e9, skickat = '', skickar = null, forsokT = 0, forsok = 5, oppnar = null, stopp = false;
const fran = k => [...new Set([k.ver, ...(k.skickade || []).map(x => x[0])].filter(Boolean))].slice(-8);
// servern har versionen ver: den, och det som skickades efter den, är det som spelet här bygger på
function bekrafta(ver) {
  const k = las(), L = k.skickade || [], i = L.findIndex(x => x[0] === ver); if (i < 0) return;
  andra({ ver, tid: L[i][1], skickade: L.slice(i + 1) });
}
// Namnet på kontot är namnet i spelet. fore = byt bara om spelet hade det namnet (ett nytt namn från dashboarden får vara kvar, och då byter kontot namn)
async function sammaNamn(fore) { while (!redo()) await vanta(200); const p = S().profil, n = las().namn; if (n && !SP.last && p.namn !== n && (!fore || p.namn === fore)) { p.namn = n; window.SPEL.spara(); } }
// sist = spelet stängs (stangs) eller läggs undan. tvinga = spelaren har valt det här spelet. Ger svaret, eller null om det inte gick
async function skicka({ sist = false, tvinga = false, stangs = false } = {}) {      // läser av spelet direkt när sist är satt, innan den väntar på något
  if (skickar && !sist) await skickar; if ((!klar && !tvinga) || !redo() || SP.last || !las().token) return null; if (tvinga) await sammaNamn();
  const text = JSON.stringify(SP.allt(S())), m = meta(), ver = 'v' + slump(8); if (sist && text === skickat) return null;
  const k = andra({ skickade: [...(las().skickade || []), [ver, m.tid]].slice(-6) }), kropp = data => ({ gor: 'spara', token: k.token, fran: fran(k).filter(v => v !== ver), ver, meta: m, data, ...(tvinga && { tvinga: 1 }), ...(k.ihop && { ihop: 1 }) });
  hande = viktigt = false; skickatT = nuS();
  const jobb = (async () => {
    let b = sist ? kropp('j' + text) : null; if (!b || JSON.stringify(b).length > 60000) b = kropp(await packa(text));      // när sidan stängs hinner den kanske inte packa, och då får det vara högst 64 kB
    const svar = await fraga(b, { ms: 30000, stangs, keepalive: sist && JSON.stringify(b).length < 60000 });
    if (svar.ok) { skickat = text; bekrafta(svar.ok); if (k.ihop) andra({ ihop: undefined }); if (svar.namn) andra({ namn: svar.namn }); }
    else if (!pausad) { klar = false; if (svar.fel === 'utloggad') utloggad(); else if (svar.fel) stopp = true; else if (svar.nyare) oppna(); else if (svar.annan !== undefined && !document.hidden) pausa('enhet', svar.annan); }
    return svar;
  })().catch(() => { hande = true; return null; });
  if (!sist) { skickar = jobb; jobb.finally(() => { if (skickar === jobb) skickar = null; }); }
  return jobb;
}

// ---------------- när spelet öppnas ----------------
// Frågar om någon annan enhet har spelat vidare. Då kommer det spelet hit innan man fortsätter. vill = 0: ingen har tryckt här, så spelar man på en annan enhet
// just nu tar den här inte över, utan pausar
function oppna(vill = 1) {
  if (oppnar || (SP.last && !pausad) || !FINNS) return oppnar; const k = las(); if (!k.token || document.hidden) return null;
  oppnar = (async () => {
    let svar; try { svar = await fraga({ gor: 'las', token: k.token, ver: fran(k), vill, ...(PLATT && { platt: 1 }) }); } catch (e) { forsokT = nuS() + forsok; forsok = Math.min(300, forsok * 2); return; }
    forsok = 5; if (svar.fel === 'utloggad') return pausad ? omigen() : utloggad(); if (svar.fel) { forsokT = nuS() + 300; return; }
    if (svar.annan !== undefined) { pausa('enhet', svar.annan); return; }
    if (svar.namn && svar.namn !== k.namn) { andra({ namn: svar.namn }); if (!pausad) sammaNamn(k.namn); }
    if (pausad && (svar.lika || svar.tomt)) { if (svar.lika) bekrafta(svar.lika); return omigen(); }
    if (svar.lika) { bekrafta(svar.lika); klar = true; if (redo() && S().profil.tid !== las().tid) hande = true; return; }
    if (svar.tomt) { while (!redo()) await vanta(200); await skicka({ tvinga: true }); klar = true; return; }
    await nyare(svar);
  })().catch(e => console.error(e)).finally(() => { oppnar = null; });
  return oppnar;
}
const spelNu = () => redo() && !pausad ? S() : null;      // är spelet pausat är det det sparade som gäller, inte det som har hänt bakom kortet
const profilen = () => { try { return (spelNu() || SP.tolka(localStorage.getItem(SP.NYCKEL))).profil || {}; } catch (e) { return {}; } };
// spelet på servern är ett annat än det här. svar.bas = det senaste som båda har: då går de att slå ihop
async function nyare(svar) {
  if (svar.bas && !svar.tvang) { while (!redo()) await vanta(100); return hamta(svar, SP.UNDAN, { bas: await packaUpp(svar.bas) }); }
  return svar.tvang ? hamta(svar, SP.UNDAN) : utanBas(svar);
}
async function utanBas(svar) {
  if (!((profilen().tid || 0) - (las().tid || 0) > SPELAT)) return hamta(svar, SP.UNDAN);
  if (pausad) return omigen(); while (!redo()) await vanta(200); await lugn(); if (SP.last) return;
  valj(svar, TXT('Du har spelat på två ställen. Vilket spel vill du fortsätta med?'));
}
const laggUndan = delar => packa(JSON.stringify(delar)).then(data => fraga({ gor: 'undan', token: las().token, meta: meta(), data }, { ms: 8000 })).catch(() => null);
// vad något kostar, så att det som är köpt på båda enheterna bara betalas en gång (slaihop.js). Bara det som finns i världen man är i
function pris(id) {
  const [vad, vart] = id.split(':'), V = window.VARLD, U = window.UTRUSTNING, O = window.UPPLASNING; if (vad === 'biljett') { const v = V && V.hitta(vart); return v && v.biljett ? v.biljett.kr : 0; }
  const typ = U && U.typAv(id), o = !typ && O && O.lista.find(o => o.id === id); return typ ? U.hitta(typ, id).pris : o && o.kr || 0;
}
// Spelet från servern tar över här. undan = var det som finns här läggs (null = inget att spara), maste = det får inte tappas bort. bas = slå ihop det med det som har
// hänt här sedan dess. Sidan laddas om.
async function hamta(svar, undan, { maste = false, bas = null } = {}) {
  let delar = await packaUpp(svar.data), nytt = SP.tolka(delar[SP.NYCKEL]); if (!nytt) { stopp = true; return false; }
  try { if (sessionStorage.getItem(BYTT) === svar.ver) { stopp = true; return false; } } catch (e) {}      // gick det inte förra gången heller spelar vi vidare med det som finns här, i stället för att ladda om för alltid
  if (bas && SI.hant(bas, SP.allt(spelNu()))) await laggUndan(SP.allt(spelNu()));      // en säkerhetskopia av det som fanns här
  if (redo() && !pausad) await lugn(true); if (SP.last && !pausad) return false;
  // härifrån väntar vi inte på något, så inget kan hända i spelet emellan
  const tid = (nytt.profil && nytt.profil.tid) || 0, nu = spelNu(), ihop = !!bas && SI.hant(bas, SP.allt(nu));
  if (ihop) { const alla = SI.ihop(bas, SP.allt(nu), delar, { pris, platser: window.Akvarium ? window.Akvarium.PLATSER : 8 }); if (!alla) return utanBas(svar); delar = alla; nytt = SP.tolka(delar[SP.NYCKEL]); }
  const samma = !!nytt.profil && nytt.profil.id === profilen().id, namn = las().namn; if (nytt.profil && namn && nytt.profil.namn !== namn) { nytt.profil.namn = namn; delar[SP.NYCKEL] = JSON.stringify(nytt); }      // bytte man namn på en annan enhet, eller är det en äldre kopia, är det ändå kontots namn som gäller
  const var_ = pausad; if (var_) SP.pausa(false); if (ihop && window.Dagbok) window.Dagbok.skriv('konto', 'ihop', svar.enhet || '');
  const ok = SP.bytAllt(delar, { S: nu, undan, maste, efter: () => spar({ ...las(), ver: svar.ver, tid, skickade: [], ...(ihop && { ihop: 1 }) }) });
  if (!ok) { if (var_) SP.pausa(); stopp = true; return false; }
  try { sessionStorage.setItem(BYTT, svar.ver); sessionStorage.removeItem(PAUS); } catch (e) {}
  if (window.Dagbok && !samma) window.Dagbok.tom();
  location.reload(); return true;
}
// inte mitt i ett kast, och inget annat kort på skärmen än inloggningens egna. snart = vänta högst två minuter, och inte alls om spelet inte syns
const stilla = () => { const B = window.__bat; if (window.BARA_APPEN && window.BARA_APPEN.sparar) return true; return !(window.Fiske && window.Fiske.upptagen) && !(window.BATSTIL && window.BATSTIL.oppen) && !document.querySelector('#lager > :not(.konto-skym), .omr-kort, .omr-fest, #resaTacke') && (!B || !B.redo || (!B.kortOppet && ['sitter', 'ror'].includes(B.fiske.fas))); };
async function lugn(snart) { const t = nuS(); while (!stilla() && !(snart && document.hidden)) { await vanta(300); if (snart && nuS() - t > 120) return; } }

// ---------------- två enheter, eller två fönster, samtidigt ----------------
// pausad = 'enhet' eller 'fonster': man spelar någon annanstans. Inget sparas härifrån, och kortet säger var man spelar. Det ligger kvar om sidan laddas om.
let pausad = '', rord = -1e9;
function pausa(sort, namn = '') {
  if (pausad || (SP.last && !SP.pausad)) return; pausad = sort; klar = false; SP.pausa(); try { sessionStorage.setItem(PAUS, JSON.stringify([sort, namn])); } catch (e) {}
  if (window.Online) window.Online.koppla(); if (sort === 'fonster') slackLank();
  (async () => { while (!redo()) await vanta(100); if (!document.hidden) pausruta(namn); else pausnamn = namn; })();
}
let pausnamn = '';
// börjar om från det som är sparat, som den som spelar
function omigen() { try { sessionStorage.removeItem(PAUS); sessionStorage.setItem(VILL, '1'); } catch (e) {} location.reload(); }
// Fortsätt här: hämtar spelet från enheten man spelade på. Går servern inte att nå fortsätter man med det som finns här, och det slås ihop sedan
async function fortsatt() { if (pausad === 'fonster' || !las().token) return omigen(); stopp = false; try { sessionStorage.removeItem(BYTT); } catch (e) {} await oppna(); if (SP.pausad) omigen(); }

// Länken till servern medan man spelar: så får den här enheten veta direkt när man öppnar spelet på en annan (server/src/konton.js)
let lank = null, lankT = 0, lankVila = 5, pling = 0, hordes = 0;
function slackLank() { const w = lank; lank = null; if (w) { w.onclose = w.onerror = w.onmessage = null; try { w.close(1000); } catch (e) {} } }
function lanka() {
  const n = nuS(); if (lank) { if (n - pling > 40 && lank.readyState === 1) { pling = n; lank.send('p'); } if (n - hordes > 100) slackLank(); return; } if (n < lankT || pausad || document.hidden) return;
  let w; try { w = new WebSocket(ADRESS.replace(/^http/, 'ws')); } catch (e) { lankT = n + 300; return; } lank = w; pling = hordes = n;
  w.onopen = () => w.send(JSON.stringify({ token: las().token })); w.onclose = w.onerror = () => { if (lank !== w) return; lank = null; lankT = nuS() + lankVila; lankVila = Math.min(300, lankVila * 2); };
  w.onmessage = e => { hordes = nuS(); if (e.data === 'o') return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.med) lankVila = 5; else if (m.ut) utkastad(w); else if (m.slapp !== undefined) slapp(m.slapp, w); else if (m.paus !== undefined) { pausa('enhet', m.paus); slackLank(); } };
}
// någon öppnar spelet på en annan enhet, som väntar på det allra sista härifrån
async function slapp(namn, w) {
  if (pausad || !redo()) return; const mitt = !stilla(); window.SPEL.spara(); const jobb = klar ? skicka({ sist: true }) : null; pausa('enhet', namn);
  const r = await jobb; if (!(r && r.ok)) try { w.send('{"klar":1}'); } catch (e) {} slackLank(); if (mitt && !document.hidden) location.reload();      // mitt i ett kast eller med ett kort öppet: börja om bakom kortet, så att inget låter eller rör sig
}
// utloggad från dashboarden, eller med ett nytt lösenord på en annan enhet: det allra sista laddas upp, och sedan kommer inloggningen
async function utkastad(w) { if (pausad || !las().token) return; if (redo()) window.SPEL.spara(); const r = klar && redo() ? await skicka({ sist: true }) : null; if (!(r && r.ok)) try { w.send('{"klar":1}'); } catch (e) {} if (las().token) utloggad(); }
for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { rord = nuS(); }, { capture: true, passive: true });
// Bara ett fönster i taget i samma webbläsare: det som öppnades eller kom fram senast. De andra har samma sparade spel och får inte skriva över det
const JAG = Math.random().toString(36).slice(2), minFonster = () => { try { localStorage.setItem(FONSTER, JAG); } catch (e) {} };
addEventListener('storage', e => { if (e.key === FONSTER && e.newValue && e.newValue !== JAG) pausa('fonster'); });
addEventListener('fiske-annat', () => pausa('fonster'));
{
  let forr = null, vill = 1; try { forr = JSON.parse(sessionStorage.getItem(PAUS)); const n = performance.getEntriesByType('navigation')[0]; vill = sessionStorage.getItem(VILL) || !(n && n.type === 'reload') ? 1 : 0; sessionStorage.removeItem(VILL); } catch (e) {}
  if (forr && !document.hidden) pausa(forr[0], forr[1]); else { if (!document.hidden) minFonster(); if (FINNS) oppna(vill); }
}
// det som händer i spelet (dagbok.js)
const TYST = new Set(['start', 'lager', 'flik', 'borta', 'tillbaka', 'event', 'fel', 'lucka', 'laddarom', 'grafik', 'miss', 'avbrot', 'konto', 'akvhelt', 'mata']), STORT = new Set(['kop', 'kort', 'biljett', 'gava', 'byte', 'saljalla', 'angra', 'level', 'pokal', 'varldspokal', 'varld', 'boss', 'haj', 'handlare', 'batsak', 'utseende']);
function hant(sort) { if (TYST.has(sort)) return; hande = true; if (STORT.has(sort)) viktigt = true; }
let dold = document.hidden ? nuS() : 0;
if (FINNS) {
  setInterval(() => {
    if (document.hidden || SP.last || document.querySelector('.konto-skym')) return; const n = nuS(), sedan = n - skickatT;
    if (!las().token) { if (n > dorrT) { dorrT = n + 30; dorren(); } return; } if (stopp) return;
    if (!klar) { if (n > forsokT) oppna(n - rord < RORD ? 1 : 0); return; } lanka();
    if (!skickar && (viktigt ? sedan > SNART : hande ? sedan > TAKT : sedan > GLEST)) skicka();
  }, 2000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { dold = nuS(); if (klar) skicka({ sist: true }); slackLank(); lankT = 0; }
    else if (pausad) return;
    else { const borta = nuS() - dold; if (las().token) { if (borta > BORTA || !klar) { klar = false; forsokT = 0; oppna(); } } else dorren(); }
  });
  addEventListener('pagehide', () => { if (klar) skicka({ sist: true, stangs: true }); slackLank(); });
  addEventListener('online', () => { forsokT = 0; if (!las().token) dorren(); });
}

// kommer man tillbaka till ett pausat spel är det här man vill spela
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (!pausad) { minFonster(); return; } if (pausad === 'fonster') { omigen(); return; } pausruta(pausnamn); if (ruta) ruta.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true })); });

// ================= RUTORNA =================
const esc = t => window.SPEL.esc(t), lager = () => document.getElementById('lager');
let ruta = null, vantar = false;      // vantar = inloggningen är på skärmen: då är online.js inte ansluten
function oppnaRuta(html, namn, sort = '') {
  if (ruta) ruta.remove(); ruta = document.createElement('div'); ruta.className = 'skym konto-skym'; ruta.dataset.sort = sort; ruta.innerHTML = `<form class="blad konto" role="dialog" aria-label="${namn}" novalidate>${html}</form>`; lager().appendChild(ruta); passa();
  const f = ruta.firstElementChild; f.addEventListener('submit', e => e.preventDefault()); return f;
}
// tangentbordet täcker halva skärmen på en telefon: rutan håller sig i det som syns
function passa() { const v = window.visualViewport; if (ruta && v) Object.assign(ruta.style, v.height < innerHeight - 60 ? { top: v.offsetTop + 'px', height: v.height + 'px', bottom: 'auto' } : { top: '', height: '', bottom: '' }); }
if (window.visualViewport) for (const t of ['resize', 'scroll']) window.visualViewport.addEventListener(t, passa);
function stang() { if (ruta) ruta.remove(); ruta = null; if (vantar) { vantar = false; if (window.Online) window.Online.anslut(); } }
const falt = (typ, text, egen) => `<label><span>${text}</span><input ${egen} maxlength="${typ === 'namn' ? 16 : 100}" autocapitalize="${typ === 'namn' ? 'words' : 'none'}" autocorrect="off" spellcheck="false" name="${typ}"></label>`;
const losenfalt = (text, nytt) => `<div class="konto-los">${falt('losen', text, `type="${nytt ? 'text' : 'password'}" autocomplete="${nytt ? 'new' : 'current'}-password"`)}<button type="button" class="konto-visa">${nytt ? TXT('Dölj') : TXT('Visa')}</button></div>`;      // ett nytt lösenord syns medan man skriver, så att det blir rätt
function visaKnapp(f) { const b = f.querySelector('.konto-visa'), i = f.losen; if (b) b.onclick = () => { const syns = i.type === 'text'; i.type = syns ? 'password' : 'text'; b.textContent = syns ? TXT('Visa') : TXT('Dölj'); }; }
const FEL = { losenordet: TXT('Fel lösenord. Försök igen.'), vanta: TXT('Det blev fel för många gånger. Vänta en stund och försök igen.'), upptaget: TXT('Namnet är upptaget. Välj ett annat, eller logga in om det är ditt.'), namnet: TXT('Det namnet går inte att ha. Välj ett annat.'), nat: TXT('Det går inte att nå servern just nu. Försök igen om en stund.') };
// Google Play kräver att policyn går att öppna inne i appen. Android-appen öppnar den i webbläsaren (MainActivity.java)
const POLICY = `<a class="konto-policy" href="${SPRAK.en ? 'integritetspolicy-en.html' : 'integritetspolicy.html'}" target="_blank" rel="noopener">${TXT('Integritetspolicy')}</a>`;
const SYNS = nytt => `<p class="konto-not konto-syns">${TXT(nytt ? 'Vi som gör spelet kan se lösenordet. Välj ett som du bara har här.' : 'Vi som gör spelet kan se lösenordet om du glömmer det.')} ${POLICY}</p>`;
const FULLT = TXT`Det får inte plats på ${HAR}. Ta bort något annat och försök igen.`;
const feltext = (f, t) => { const p = f.querySelector('.konto-fel'); p.textContent = t || ''; };
const NATFEL = Symbol('nat');
// kör något när man trycker på den gröna knappen, och visar att det pågår
function vidKlar(f, fn, vantetext) {
  const b = f.querySelector('.knapp.gron,.knapp.rod'), t = b.firstElementChild, text = t.textContent;
  f.addEventListener('submit', async () => {
    if (b.disabled) return; feltext(f); let fel = null; for (const x of f.querySelectorAll('button,input')) x.disabled = true; t.textContent = vantetext; await vanta(30);
    try { fel = await fn(); } catch (e) { console.error(e); fel = FEL.nat; }
    if (!fel) return; for (const x of f.querySelectorAll('button,input')) x.disabled = false; t.textContent = text; feltext(f, fel);
  });
}

// ---------------- dörren: välj namn och lösenord, eller logga in ----------------
// Visas när man kommer in i spelet eller har blivit utloggad, men aldrig mitt i ett kast. Har man aldrig haft ett konto och servern inte går att nå får man spela så länge.
let dorrPagar = false, dorrT = 5, nyVer = '';      // nyVer = spelet som skickades med när kontot skapades
async function dorren() {
  const ut = !!las().namn; if (!FINNS || dorrPagar || ruta || las().token || SP.last || (!ut && navigator.onLine === false)) return; dorrPagar = true;      // ut = man har ett konto men är utloggad
  try {
    while (!redo()) await vanta(100); if (ut) { await lugn(); if (!las().token && !SP.last && !ruta) visaDorr('in'); return; }
    const ny = tomt(), svarar = fraga({ gor: 'hej' }, { ms: 6000 }).then(r => !!r.hej, () => false);
    if (ny) { visaDorr('ny'); if (!(await svarar) && ruta && ![...ruta.querySelectorAll('input')].some(i => i.value)) stang(); return; }
    if (!(await svarar)) return; await lugn(); if (!las().token && !SP.last && !ruta) visaDorr('valj');
  } finally { dorrPagar = false; }
}
const FISK = '<img class="konto-fisk" src="img/01_abborre.webp" alt="">';
function visaDorr(sort) {
  vantar = true; if (window.Online) window.Online.koppla();      // båten är inte kvar hos de andra
  const k = las(), in_ = sort === 'in', ny = tomt();
  const f = oppnaRuta(`${FISK}<h3>${TXT(in_ ? 'Logga in' : ny ? 'Välkommen!' : 'Välj ett lösenord')}</h3>
    <p>${TXT(in_ ? 'Skriv namnet och lösenordet som du har valt.' : ny ? 'Välj ett namn och ett lösenord. Då kan du spela på både telefonen och datorn.' : 'Då kan du spela vidare på en annan telefon eller dator. Allt du har fångat är kvar.')}</p>
    ${falt('namn', TXT('Namn'), 'type="text" autocomplete="username"')}${losenfalt(TXT('Lösenord'), !in_)}${SYNS(!in_)}<p class="konto-fel" role="alert"></p>
    <button class="knapp gron monster-gron"><span>${TXT(in_ ? 'Logga in' : ny ? 'Börja fiska' : 'Klar')}</span></button><button type="button" class="knapp vit-bla konto-byt"><span>${TXT(in_ ? 'Jag har inget konto' : 'Jag har redan ett konto')}</span></button>`, TXT(in_ ? 'Logga in' : 'Välj namn och lösenord'));
  if (in_ || ny) f.append(SPRAK.val()); f.namn.value = in_ ? k.namn || '' : ny ? '' : S().profil.namn; visaKnapp(f);
  if (matchMedia('(pointer:fine)').matches) (f.namn.value ? f.losen : f.namn).focus();
  f.querySelector('.konto-byt').onclick = () => { const namn = f.namn.value; visaDorr(in_ ? 'valj' : 'in'); if (namn && !in_ && !ny && namn !== S().profil.namn) ruta.querySelector('form').namn.value = namn; };
  vidKlar(f, async () => {
    const namn = window.PROFIL.stada(f.namn.value), losen = f.losen.value; if (!namn) return TXT('Skriv ett namn.'); if (!losen) return TXT('Skriv ett lösenord.');
    if (!in_ && [...losen].length < MINST) return TXT`Lösenordet måste ha minst ${MINST} tecken.`; f.losen.type = 'password';      // då frågar webbläsaren om den ska komma ihåg det
    return in_ ? loggaIn(namn, losen) : skapa(namn, losen);
  }, TXT(in_ ? 'Loggar in …' : 'Ett ögonblick …'));
}
async function skapa(namn, losen) {
  const p = S().profil, forr = p.namn, l = await nyttLas(losen), ver = nyVer = nyVer || 'v' + slump(8); p.namn = namn; let svar;      // det nya namnet ska vara med i spelet som laddas upp
  try { svar = await fraga({ gor: 'ny', namn, ...l, enhet, ver, meta: meta(), data: await packa(JSON.stringify(SP.allt(S()))) }, { ms: 30000 }); } catch (e) { p.namn = forr; return FEL.nat; }
  if (svar.fel === 'upptaget') {      // är det spelarens eget namn, med rätt lösenord, loggar vi in i stället
    p.namn = forr; const in_ = await fraga({ gor: 'in', namn, nyckel: await nyckeln(losen, svar.salt, svar.varv), losenord: losen, enhet, ver: fran(las()), ...(PLATT && { platt: 1 }) }).catch(() => null);
    return in_ && in_.token ? inloggad(in_) : in_ && in_.fel === 'vanta' ? FEL.vanta : FEL.upptaget;
  }
  if (!svar.token) { p.namn = forr; return FEL[svar.fel] || FEL.nat; }
  p.namn = svar.namn; window.SPEL.spara(); try { spar({ namn: svar.namn, token: svar.token, ver, tid: Math.round(p.tid), skickade: [] }); } catch (e) { return FEL.nat; }
  klar = true; skickatT = nuS(); if (window.Dagbok) window.Dagbok.skriv('konto', 'ny', enhet); stang(); return null;
}
async function loggaIn(namn, losen) {
  const s = await fraga({ gor: 'salt', namn }).catch(() => NATFEL); if (s === NATFEL) return FEL.nat; if (s.fel) return TXT`Det finns inget konto som heter ${namn}. Är det du? Tryck på "Jag har inget konto" och gör ett.`;
  const svar = await fraga({ gor: 'in', namn, nyckel: await nyckeln(losen, s.salt, s.varv), losenord: losen, enhet, ver: fran(las()), ...(PLATT && { platt: 1 }) }, { ms: 30000 }).catch(() => NATFEL);
  return svar === NATFEL ? FEL.nat : svar.token ? inloggad(svar) : FEL[svar.fel] || FEL.nat;
}
// Rätt lösenord. Vilket spel gäller: det på kontot eller det som finns här?
async function inloggad(svar) {
  const forr = las(), samma = !!forr.ver && (fran(forr).includes(svar.ver) || (forr.namn || '').toLowerCase() === svar.namn.toLowerCase() || (!!svar.meta && !!svar.meta.id && svar.meta.id === S().profil.id)), k = { namn: svar.namn, token: svar.token, ...(samma && { ver: forr.ver, tid: forr.tid, skickade: forr.skickade }) };
  try { spar(k); sessionStorage.setItem(NYSS, enhet); sessionStorage.removeItem(BYTT); } catch (e) { return FULLT; }
  if (samma && fran(k).includes(svar.ver)) { bekrafta(svar.ver); if (forr.namn !== svar.namn) await sammaNamn(forr.namn); klar = hande = true; nyss(); stang(); return null; }      // man var utloggad, men spelet här är detsamma
  if (svar.ver === nyVer) { andra({ ver: nyVer, tid: 0 }); await sammaNamn(); klar = hande = true; stang(); return null; }      // kontot skapades förra gången, men svaret kom aldrig fram
  if (!svar.data) { stang(); await skicka({ tvinga: true }); klar = true; return null; }
  if (samma) { stang(); await nyare(svar); return null; }
  let undan = null; if (!tomt()) { try { undan = localStorage.getItem(SP.ENHET) || svar.meta.id === S().profil.id ? SP.UNDAN : SP.ENHET; } catch (e) {} if (window.PROFIL.xp > (svar.meta.xp || 0)) { valj(svar, TXT('Det finns redan ett spel här. Vilket vill du fortsätta med?'), undan); return null; } }
  return await hamta(svar, undan, { maste: !!undan }) ? null : FULLT;
}
// skriver upp inloggningen i loggen, efter omladdningen
function nyss() { try { const e = sessionStorage.getItem(NYSS); sessionStorage.removeItem(NYSS); if (e && window.Dagbok) window.Dagbok.skriv('konto', 'in', e); } catch (e) {} }

// ---------------- två spel: välj ett ----------------
function valj(svar, text, undan = SP.UNDAN) {
  const har = meta(), rad = (m, namn, nar, typ) => `<button type="button" class="konto-spel" data-v="${typ}"><b>${namn}</b><span>${TXT`${esc(m.namn || TXT('Ditt spel'))}, nivå ${m.level}`}</span><small>${window.SPEL.kr(m.pengar)}, ${m.fiskar === 1 ? TXT`${1} fisk` : TXT`${m.fiskar.toLocaleString(SPRAK.lokal)} fiskar`}${nar ? '<br>' + nar : ''}</small></button>`;
  const nar = t => { const d = new Date(t), idag = d.toDateString() === new Date().toDateString(); return TXT`Spelades ${idag ? TXT('i dag') : d.toLocaleDateString(SPRAK.lokal, { day: 'numeric', month: 'long' })} ${d.toLocaleTimeString(SPRAK.lokal, { hour: '2-digit', minute: '2-digit' })}`; };
  const f = oppnaRuta(`<h3>${TXT('Välj spel')}</h3><p>${text}</p><div class="konto-val">${rad(svar.meta, TXT('Ditt konto'), nar(svar.t), 'konto')}${rad(har, HAR[0].toUpperCase() + HAR.slice(1), '', 'har')}</div><p class="konto-fel" role="alert"></p><p class="konto-not">${TXT('Det andra spelet läggs undan. Det försvinner inte.')}</p>`, TXT('Välj spel'));
  f.querySelector('.konto-val').onclick = async e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const las_ = p => { for (const x of f.querySelectorAll('button')) x.disabled = p; }; las_(true); feltext(f); b.classList.add('vald');
    let ok = false;
    try {
      if (b.dataset.v === 'har') { const r = await skicka({ tvinga: true }); ok = !!(r && r.ok); if (ok) { klar = true; nyss(); stang(); } }
      else { const u = await fraga({ gor: 'undan', token: las().token, meta: har, data: await packa(JSON.stringify(SP.allt(S()))) }, { ms: 30000 }).catch(() => null); ok = await hamta(svar, undan, { maste: !(u && u.ok) }); }
    } catch (x) { console.error(x); }
    if (!ok && ruta) { b.classList.remove('vald'); las_(false); feltext(f, FEL.nat); }
  };
}

// ---------------- man spelar någon annanstans, eller har loggats ut ----------------
function pausruta(namn) {
  pausnamn = namn; if (!pausad || (ruta && ruta.dataset.sort === 'paus')) return; const vad = String(namn).split(',')[0], annan = vad && vad !== 'okänd enhet' && vad !== enhet.split(',')[0], titel = pausad === 'fonster' ? TXT('Spelet är öppet i ett annat fönster') : annan ? TXT`Du spelar på din ${esc(TXT(vad))}` : TXT('Spelet är öppet på ett annat ställe');      // två likadana enheter, eller två webbläsare i samma dator
  const f = oppnaRuta(`<h3>${titel}</h3><p>${TXT('Allt är sparat. Vill du fortsätta här i stället?')}</p><p class="konto-fel" role="alert"></p><button class="knapp gron monster-gron"><span>${TXT('Fortsätt här')}</span></button>`, titel, 'paus'); f.classList.add('konto-paus');
  vidKlar(f, async () => { await fortsatt(); return null; }, TXT('Hämtar spelet …'));
}
// Nyckeln gäller inte längre: lösenordet är bytt på en annan enhet, eller Melvin har loggat ut kontot. Spelet här är kvar.
function utloggad() { klar = false; slackLank(); const { token, ...k } = las(); try { spar(k); } catch (e) {} dorren(); }

// ---------------- kontot i profilen (profil.js): Logga ut och Konto ----------------
// Byter namnet man loggar in med. Ger { namn } eller { fel }. Utan konto är det bara att byta
async function bytNamn(namn) {
  const k = las(); if (!FINNS || !k.token) return { namn }; let svar; try { svar = await fraga({ gor: 'namn', token: k.token, namn }); } catch (e) { return { fel: TXT('Det går inte att byta namn utan internet.') }; }
  if (svar.fel) return { fel: svar.fel === 'upptaget' ? TXT('Namnet är upptaget. Välj ett annat.') : FEL[svar.fel] || FEL.nat }; andra({ namn: svar.namn }); hande = viktigt = true; return svar;
}
const KRYSS = `<button type="button" class="rund stang" aria-label="${TXT('Stäng')}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
function kontot() {
  const f = oppnaRuta(`${KRYSS}<h3>${TXT('Konto')}</h3><p>${TXT`Du loggar in med namnet ${`<b>${esc(las().namn)}</b>`}.`}</p><p class="konto-fel" role="alert"></p>
    <button type="button" class="knapp vit-bla" data-a="losen"><span>${TXT('Byt lösenord')}</span></button><button type="button" class="knapp vit-bla konto-bort" data-a="bort"><span>${TXT('Ta bort kontot')}</span></button><p class="konto-not konto-syns konto-sist">${POLICY}</p>`, TXT('Konto'));
  f.querySelector('.stang').onclick = stang;
  f.querySelector('[data-a=losen]').onclick = nyttLosen; f.querySelector('[data-a=bort]').onclick = taBort;
}
function loggaUtRuta() {
  const f = oppnaRuta(`${KRYSS}<h3>${TXT('Logga ut?')}</h3><p>${TXT`Allt är sparat på kontot ${`<b>${esc(las().namn)}</b>`}. Du behöver lösenordet för att logga in igen.`}</p><p class="konto-fel" role="alert"></p><button class="knapp rod"><span>${TXT('Logga ut')}</span></button><button type="button" class="knapp vit-bla" data-a="nej"><span>${TXT('Fortsätt spela')}</span></button>`, TXT('Logga ut'));
  f.querySelector('.stang').onclick = f.querySelector('[data-a=nej]').onclick = stang;
  vidKlar(f, async () => await loggaUt() ? null : TXT('Det går inte att logga ut just nu. Spelet måste sparas på servern först.'), TXT('Loggar ut …'));
}
function nyttLosen() {
  const f = oppnaRuta(`${KRYSS}<h3>${TXT('Byt lösenord')}</h3><p>${TXT('Andra telefoner och datorer behöver sedan det nya lösenordet.')}</p><input type="text" name="namn" autocomplete="username" value="${esc(las().namn)}" hidden>${losenfalt(TXT('Nytt lösenord'), true)}${SYNS(true)}<p class="konto-fel" role="alert"></p><button class="knapp gron monster-gron"><span>${TXT('Spara')}</span></button>`, TXT('Byt lösenord'));
  f.querySelector('.stang').onclick = stang; visaKnapp(f); if (matchMedia('(pointer:fine)').matches) f.losen.focus();
  vidKlar(f, async () => { const l = f.losen.value; if ([...l].length < MINST) return TXT`Lösenordet måste ha minst ${MINST} tecken.`; const r = await fraga({ gor: 'losen', token: las().token, ...await nyttLas(l) }).catch(() => null); if (!r || !r.ok) return FEL.nat; if (window.Dagbok) window.Dagbok.skriv('konto', 'losen'); stang(); return null; }, TXT('Sparar …'));
}
function taBort() {
  const f = oppnaRuta(`${KRYSS}<h3>${TXT('Ta bort kontot?')}</h3><p>${TXT`Då går det inte att logga in med ${`<b>${esc(las().namn)}</b>`} längre. Spelet på ${HAR} är kvar, men du behöver ett nytt konto för att spela vidare.`}</p><p class="konto-fel" role="alert"></p><button class="knapp rod"><span>${TXT('Ta bort')}</span></button><button type="button" class="knapp vit-bla" data-a="nej"><span>${TXT('Behåll kontot')}</span></button>`, TXT('Ta bort kontot'));
  f.querySelector('.stang').onclick = stang; f.querySelector('[data-a=nej]').onclick = kontot;
  vidKlar(f, async () => { const r = await fraga({ gor: 'bort', token: las().token }).catch(() => null); if (!r || !(r.ok || r.fel === 'utloggad')) return FEL.nat; klar = false; slackLank(); try { localStorage.removeItem(NYCKEL); minne = null; } catch (e) {} if (window.Dagbok) window.Dagbok.skriv('konto', 'bort'); stang(); dorren(); return null; }, TXT('Tar bort …'));
}
// Loggar ut: allt måste ligga på servern först. Spelet som fanns här innan man loggade in kommer tillbaka, annars börjar nästa spelare från noll
async function loggaUt() {
  if (!klar) { forsokT = 0; await oppna(); } let r = await skicka(); if (!r || !r.ok) return false;
  if (window.Dagbok) { window.Dagbok.skriv('konto', 'ut'); await window.Dagbok.hinn(2500); } r = await skicka(); if (!r || !r.ok) return false;      // det som hände medan loggen skickades
  const k = las(); await fraga({ gor: 'ut', token: k.token }).catch(() => {}); klar = false; slackLank();
  let delar = {}, fanns = false; try { const e = SP.tolka(localStorage.getItem(SP.ENHET)); if (e && e.delar && SP.tolka(e.delar[SP.NYCKEL])) { delar = e.delar; fanns = true; } } catch (e) {}
  const ok = SP.bytAllt(delar, { S: S(), undan: SP.UNDAN, efter: () => { localStorage.removeItem(SP.ENHET); if (fanns) localStorage.removeItem(NYCKEL); else spar({ namn: k.namn, ut: 1 }); } });
  if (!ok) { utloggad(); return true; }
  if (window.Dagbok) window.Dagbok.tom(); location.reload(); return true;
}

// ---------------- start ----------------
function borja() { if (!FINNS) return; if (las().token) nyss(); else dorren(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', borja); else borja();

window.KONTO = { hant, bytNamn, kontot, nyttLosen, loggaUt: loggaUtRuta, skicka, dorren, get vantar() { return vantar || (FINNS && !las().token && !!window.SPEL && dorrPagar && (!!las().namn || (navigator.onLine !== false && tomt()))); }, get inloggad() { return FINNS && !!las().token; }, get namn() { return las().namn || ''; }, get klar() { return klar; }, get pausad() { return pausad; }, get lank() { return !!lank && lank.readyState === 1; } };
})();
