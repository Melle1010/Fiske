// ================= KONTONA: namn, lösenord och det sparade spelet =================
// Ett konto är ett namn och ett lösenord, och det sparade spelet ligger här så att spelaren kan fortsätta på en annan telefon eller dator. Spelets del är
// prototyp/konto.js. Alla konton ligger i ett eget Durable Object ('alla'), skilt från världarna: går något fel här syns båtarna ändå, och tvärtom.
//
// LÖSENORDET: spelet gör om det till en nyckel (PBKDF2, VARV gånger, med kontots eget salt), och här sparas en kontrollsumma av nyckeln. Det är den som inloggningen
// använder. Melvin vill också kunna läsa lösenorden i dashboarden, för den som har glömt sitt (2026-12-23). Därför skickas även lösenordet, och det sparas krypterat i
// en egen tabell (minns). Det går bara att läsa från dashboarden, och får aldrig skrivas i en logg. Den som är inloggad har en slumpad nyckel per enhet.
//
// DET SPARADE SPELET får aldrig försvinna:
//   * Varje uppladdning har ett eget nummer (ver) och säger vilket den bygger på (fran). Bygger den på något annat än det som ligger här sägs det nej, och då
//     får spelet hämta det nya eller fråga spelaren. En gammal telefon kan alltså inte skriva över det som har spelats på datorn.
//   * Bara enheten som spelar just nu (aktiv) får ladda upp. Den som öppnar spelet tar över.
//   * Är spelet öppet på två enheter samtidigt har den som spelar en länk hit (webSocketMessage). När någon öppnar spelet på en annan enhet får den första veta det
//     direkt, laddar upp det allra sista och pausar, och först då kommer spelet till den andra (slapp). Då börjar de aldrig gå åt var sitt håll.
//   * Har de ändå gjort det, för att en av dem var utan nät, slår spelet ihop dem (prototyp/slaihop.js). Till det behövs spelet som båda bygger på. Därför sparas
//     varje spel som en enhet har kvar när en annan skriver över det (baser).
//   * Säkerhetskopior: en om dagen, och varje gång något skrivs över med flit eller spelaren plötsligt har kommit kortare. Går att lägga tillbaka i dashboarden.
// Servern tittar aldrig i själva spelet (data), som är packat av spelet. meta är det som behövs för att visa vilket spel det är: level, pengar och så vidare.
//
// Anrop från spelet: POST /konto med { gor, ... } som JSON-text. Svaret har fel: '…' när det inte gick. Se svara().
import { DurableObject } from 'cloudflare:workers';
import { rentNamn, RESERV } from './namn.js';

const VARV = [100000, 5000000];             // så många gånger får lösenordet ha räknats om
const STORST = 1.5e6;                       // tecken i ett sparat spel (en rad i databasen får vara 2 MB). Packat är det några tiotal kB
const DAGLIGA = 7, UNDAN = 10;              // så många säkerhetskopior av varje sort sparas för varje konto
const DAG = 864e5, GLOM = 730 * DAG;        // ett konto som ingen har använt på två år tas bort
const ENHETER = 15;                         // så många enheter kan vara inloggade på ett konto. Den som inte har använts på längst åker ut
const NYA_PER_NAT = 15, FORSOK_PER_NAT = 60;      // nya konton och inloggningar per nätadress och timme
const FEL_FORE = [[50, DAG], [20, 36e5], [10, 9e5]];      // så många fel lösenord i rad, och hur länge man sedan får vänta
const HISTORIK = 3000, HISTORIK_TID = 180 * DAG;
const FRAN_MAX = 8;
const BASER = 24;                           // så många gamla spel sparas som mest för ett konto, så att spel från två enheter går att slå ihop
const SLAPPER = 4000;                       // så länge (ms) väntar vi på att enheten som spelade laddar upp det sista
const LIV = 100e3;                          // så länge sedan får länken ha hörts av för att enheten ska räknas som öppen (spelet säger p var fyrtionde sekund)

const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const slump = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const summa = async text => hex(await crypto.subtle.digest('SHA-256', enc.encode(text)));
const lika = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length && i < b.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const arHex = (x, n) => typeof x === 'string' && x.length === n && /^[0-9a-f]+$/.test(x);
const arVer = x => typeof x === 'string' && /^[a-z0-9]{8,24}$/.test(x);
const hel = (x, max) => Number.isFinite(x) ? Math.round(Math.max(0, Math.min(max, x))) : 0;
const text = (x, n) => typeof x === 'string' ? x.replace(/[^\p{L}\p{N} .,()+/-]/gu, '').slice(0, n) : '';
// så här jämförs namn: stora och små bokstäver är samma sak
export const kontonyckel = namn => rentNamn(namn).toLocaleLowerCase('sv-SE');
export const giltigt = namn => typeof namn === 'string' && rentNamn(namn) !== RESERV;
const metan = m => { m = m && typeof m === 'object' ? m : {}; return { id: /^[a-z0-9]{20}$/.test(m.id) ? m.id : '', namn: giltigt(m.namn) ? rentNamn(m.namn) : '', level: hel(m.level, 999), xp: hel(m.xp, 1e12), pengar: hel(m.pengar, 1e15), fiskar: hel(m.fiskar, 1e9), arter: hel(m.arter, 1e4), tid: hel(m.tid, 1e10), start: hel(m.start, 9e15), varld: text(m.varld, 20) }; };

// det packade spelet ('g' + gzip i base64) som vanlig text ('j' + JSON), som i prototyp/konto.js
const packaUpp = async data => 'j' + await new Response(new Blob([Uint8Array.from(atob(data.slice(1)), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();

const sag = (ws, m) => { try { ws.send(JSON.stringify(m)); return true; } catch (e) { return false; } };

const bytes = h => Uint8Array.from(h.match(/../g) || [], x => parseInt(x, 16));

class Fel extends Error {}
const krav = (ok, vad) => { if (!ok) throw new Fel(vad); };

export class Konton extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); const sql = this.sql = ctx.storage.sql; this.nat = new Map(); this.stadat = 0; this.vantar = new Map();      // vantar: enhetens nr -> det som ska hända när den har laddat upp det sista
    if (ctx.setWebSocketAutoResponse) ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'o'));      // livstecken svaras utan att objektet vaknar
    sql.exec(`CREATE TABLE IF NOT EXISTS konton (nr INTEGER PRIMARY KEY AUTOINCREMENT, nyckel TEXT UNIQUE NOT NULL, namn TEXT NOT NULL, salt TEXT NOT NULL, varv INTEGER NOT NULL, eget TEXT NOT NULL, las TEXT NOT NULL,
      skapad INTEGER NOT NULL, senast INTEGER NOT NULL, aktiv INTEGER NOT NULL, fel INTEGER NOT NULL DEFAULT 0, felT INTEGER NOT NULL DEFAULT 0)`);
    // det sparade spelet, en rad per konto. Ligger för sig, så att en uppladdning bara skriver en enda rad (gratisnivån räknar dem)
    sql.exec('CREATE TABLE IF NOT EXISTS spel (konto INTEGER PRIMARY KEY, ver TEXT NOT NULL, t INTEGER NOT NULL, enhet INTEGER NOT NULL, tvang INTEGER NOT NULL, kopiaT INTEGER NOT NULL, meta TEXT NOT NULL, data TEXT NOT NULL)');
    sql.exec('CREATE TABLE IF NOT EXISTS enheter (nr INTEGER PRIMARY KEY AUTOINCREMENT, konto INTEGER NOT NULL, nyckel TEXT UNIQUE NOT NULL, namn TEXT NOT NULL, skapad INTEGER NOT NULL, senast INTEGER NOT NULL)');
    sql.exec('CREATE TABLE IF NOT EXISTS kopior (nr INTEGER PRIMARY KEY AUTOINCREMENT, konto INTEGER NOT NULL, t INTEGER NOT NULL, sort TEXT NOT NULL, varfor TEXT NOT NULL, meta TEXT NOT NULL, data TEXT NOT NULL)');
    sql.exec('CREATE INDEX IF NOT EXISTS kopior_konto ON kopior (konto)');
    // baser = spel som någon enhet bygger på men som en annan har skrivit över. bygger.har = versionerna som enheten har hämtat (det den själv laddade upp senast står i spel.enhet)
    sql.exec('CREATE TABLE IF NOT EXISTS baser (nr INTEGER PRIMARY KEY, konto INTEGER NOT NULL, ver TEXT NOT NULL, data TEXT NOT NULL)');
    sql.exec("CREATE TABLE IF NOT EXISTS bygger (enhet INTEGER PRIMARY KEY, konto INTEGER NOT NULL, har TEXT NOT NULL)");
    // lösenorden som Melvin kan läsa, krypterade. Nyckeln till dem ligger i ett annat objekt
    sql.exec('CREATE TABLE IF NOT EXISTS losenord (konto INTEGER PRIMARY KEY, dolt TEXT NOT NULL)');
    sql.exec('CREATE TABLE IF NOT EXISTS historik (nr INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, konto INTEGER NOT NULL, namn TEXT NOT NULL, sort TEXT NOT NULL, enhet TEXT NOT NULL)');
  }
  alla(fraga, ...v) { return this.sql.exec(fraga, ...v).toArray(); }
  en(fraga, ...v) { return this.alla(fraga, ...v)[0] || null; }

  // ---------------- från spelet ----------------
  // ip används bara för att räkna, i minnet, och sparas aldrig
  async svara(k, ip = '') {
    const nu = Date.now();
    try {
      krav(k && typeof k === 'object' && typeof k.gor === 'string', 'okänt');
      switch (k.gor) {
        case 'hej': return { hej: 1 };
        case 'salt': { const a = this.konto(k.namn); return a ? { salt: a.salt, varv: a.varv } : { fel: 'finnsinte' }; }
        case 'ny': return await this.ny(k, ip, nu);
        case 'in': return await this.in(k, ip, nu);
      }
      krav(['las', 'spara', 'undan', 'namn', 'losen', 'ut', 'bort'].includes(k.gor), 'okänt');
      const e = arHex(k.token, 64) ? this.en('SELECT * FROM enheter WHERE nyckel = ?', await summa(k.token)) : null, a = e && this.en('SELECT * FROM konton WHERE nr = ?', e.konto);
      krav(a, 'utloggad'); return await this[k.gor](a, e, k, nu);
    } catch (e) { if (!(e instanceof Fel)) throw e; return { fel: e.message }; }
  }
  konto(namn) { return typeof namn === 'string' ? this.en('SELECT * FROM konton WHERE nyckel = ?', kontonyckel(namn)) : null; }
  raknaNat(vad, ip, hogst, nu) {
    const n = vad + ip, [antal, sedan] = this.nat.get(n) || [0, nu], samma = nu - sedan < 36e5; krav(!samma || antal < hogst, 'vanta');
    if (this.nat.size > 2000) this.nat.clear(); this.nat.set(n, samma ? [antal + 1, sedan] : [1, nu]);
  }
  skriv(a, sort, enhet, nu) {
    this.sql.exec('INSERT INTO historik (t, konto, namn, sort, enhet) VALUES (?, ?, ?, ?, ?)', nu, a.nr, a.namn, sort, enhet || '');
    if (nu - this.stadat > DAG / 4) { this.stadat = nu; this.sql.exec('DELETE FROM historik WHERE t < ? OR nr <= (SELECT MAX(nr) FROM historik) - ?', nu - HISTORIK_TID, HISTORIK); for (const { nr } of this.alla('SELECT nr FROM konton WHERE senast < ?', nu - GLOM)) this.taBort(nr); }
  }
  taBort(nr) { for (const t of ['spel', 'enheter', 'kopior', 'historik', 'baser', 'bygger', 'losenord']) this.sql.exec(`DELETE FROM ${t} WHERE konto = ?`, nr); this.sql.exec('DELETE FROM konton WHERE nr = ?', nr); }
  // en inloggad enhet. Ger nyckeln som spelet sparar; här finns bara kontrollsumman
  async enhet(nr, namn, nu) {
    const token = slump(32), nyckel = await summa(token), e = this.en('INSERT INTO enheter (konto, nyckel, namn, skapad, senast) VALUES (?, ?, ?, ?, ?) RETURNING nr', nr, nyckel, text(namn, 40), nu, nu).nr;
    this.sql.exec('DELETE FROM enheter WHERE konto = ? AND nr NOT IN (SELECT nr FROM enheter WHERE konto = ? ORDER BY senast DESC, nr DESC LIMIT ?)', nr, nr, ENHETER);
    this.sql.exec('UPDATE konton SET aktiv = ?, senast = ?, fel = 0, felT = 0 WHERE nr = ?', e, nu, nr); return { token, e };
  }
  kollaLas(k) { krav(arHex(k.salt, 32) && Number.isInteger(k.varv) && k.varv >= VARV[0] && k.varv <= VARV[1] && arHex(k.nyckel, 64), 'okänt'); }
  kollaSpel(k) { krav(arVer(k.ver) && typeof k.data === 'string' && k.data.length > 1, 'okänt'); krav(k.data.length <= STORST, 'stort'); }

  // ---------------- lösenorden som Melvin kan läsa ----------------
  // Nyckeln som de krypteras med ligger i ett eget objekt av samma klass ('nyckel') och lämnar det aldrig, så den som ser tabellen här ser inga lösenord. Svarar det
  // inte fungerar inloggningen ändå, och lösenordet sparas nästa gång spelaren loggar in.
  gommet() { return this.env.KONTON.getByName('nyckel', { locationHint: 'weur' }); }
  // nytt = lösenordet är bytt: då gäller inte det gamla längre, även om det nya inte följde med (ett spel från före 2026-12-23)
  async minns(konto, losenord, nytt) {
    if (nytt) this.sql.exec('DELETE FROM losenord WHERE konto = ?', konto); if (typeof losenord !== 'string' || !losenord || losenord.length > 200) return;
    const las = () => (this.en('SELECT las FROM konton WHERE nr = ?', konto) || {}).las, forr = las();
    try { const dolt = await this.gommet().gom(losenord); if (forr && las() === forr) this.sql.exec('INSERT OR REPLACE INTO losenord (konto, dolt) VALUES (?, ?)', konto, dolt); }      // det kan ha bytts, eller kontot tagits bort, medan vi väntade
    catch (e) { console.error('lösenordet gick inte att spara'); }
  }
  // Melvin vill se dem: [[konto, lösenord]], för ett konto eller alla
  async losenorden(konto = null) { return this.gommet().oppna(this.alla('SELECT konto, dolt FROM losenord WHERE ? IS NULL OR konto = ?', konto, konto).map(r => [r.konto, r.dolt])); }
  // de här tre körs i objektet 'nyckel'
  krypto() {
    this.sql.exec('CREATE TABLE IF NOT EXISTS hemlig (nr INTEGER PRIMARY KEY, nyckel TEXT NOT NULL)'); this.sql.exec('INSERT OR IGNORE INTO hemlig (nr, nyckel) VALUES (1, ?)', slump(32));
    return crypto.subtle.importKey('raw', bytes(this.en('SELECT nyckel FROM hemlig').nyckel), 'AES-GCM', false, ['encrypt', 'decrypt']);
  }
  async gom(t) { const iv = crypto.getRandomValues(new Uint8Array(12)); return hex(iv) + hex(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await this.krypto(), enc.encode(t))); }
  async oppna(lista) {
    const k = await this.krypto(); return (await Promise.all(lista.map(async ([nr, dolt]) => { const b = bytes(dolt); try { return [nr, new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12)))]; } catch (e) { return null; } }))).filter(Boolean);
  }

  // { namn, salt, varv, nyckel, losenord, enhet, ver, meta, data }: nytt konto med spelet som finns på enheten
  async ny(k, ip, nu) {
    krav(giltigt(k.namn), 'namnet'); this.kollaLas(k); this.kollaSpel(k);
    const upptaget = () => { const a = this.konto(k.namn); if (a) return { fel: 'upptaget', salt: a.salt, varv: a.varv }; }, fore = upptaget(); if (fore) return fore;
    this.raknaNat('ny ', ip, NYA_PER_NAT, nu);
    const eget = slump(16), las = await summa(eget + k.nyckel), mitt = upptaget(); if (mitt) return mitt;      // någon annan kan ha hunnit före medan summan räknades
    const namn = rentNamn(k.namn), { nr } = this.en('INSERT INTO konton (nyckel, namn, salt, varv, eget, las, skapad, senast, aktiv) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0) RETURNING nr', kontonyckel(namn), namn, k.salt, k.varv, eget, las, nu, nu);
    const { token, e } = await this.enhet(nr, k.enhet, nu);
    this.sql.exec('INSERT INTO spel (konto, ver, t, enhet, tvang, kopiaT, meta, data) VALUES (?, ?, ?, ?, 0, ?, ?, ?)', nr, k.ver, nu, e, nu, JSON.stringify(metan(k.meta)), k.data);
    this.skriv({ nr, namn }, 'ny', text(k.enhet, 40), nu); await this.minns(nr, k.losenord); return { token, namn, ver: k.ver };
  }
  // { namn, nyckel, losenord, enhet }: loggar in och ger spelet
  async in(k, ip, nu) {
    krav(arHex(k.nyckel, 64), 'okänt'); this.raknaNat('in ', ip, FORSOK_PER_NAT, nu);
    const a = this.konto(k.namn); krav(a, 'finnsinte');
    const spar = FEL_FORE.find(([n]) => a.fel >= n); krav(!spar || nu - a.felT > spar[1], 'vanta');
    if (!lika(await summa(a.eget + k.nyckel), a.las)) { this.sql.exec('UPDATE konton SET fel = fel + 1, felT = ? WHERE nr = ?', nu, a.nr); this.skriv(a, 'fel', text(k.enhet, 40), nu); krav(false, 'losenordet'); }
    await this.minns(a.nr, k.losenord);
    await this.slapp(a, 0, text(k.enhet, 40)); const { token, e } = await this.enhet(a.nr, k.enhet, nu); this.skriv(a, 'in', text(k.enhet, 40), nu); this.pausa(a.nr, e, text(k.enhet, 40));
    return { token, namn: a.namn, ...await this.spelet(a.nr, k.platt, e, k.ver) };
  }

  // ---------------- två enheter samtidigt ----------------
  // Länken: spelet som är öppet håller en WebSocket hit. Den kostar nästan inget, för objektet sover (hibernation) tills något händer.
  //   från spelet: { token } först, { klar: 1 } = det sista är uppladdat, eller det fanns inget nytt.   till spelet: { slapp: enhet } = ladda upp det sista och pausa,
  //   { paus: enhet } = pausa, någon annan spelar redan, { med: 1 } = det är du som spelar, { ut: 1 } = du är utloggad: ladda upp det sista och visa inloggningen
  fetch() { const { 0: klient, 1: ws } = new WebSocketPair(); this.ctx.acceptWebSocket(ws); return new Response(null, { status: 101, webSocket: klient }); }
  async webSocketMessage(ws, t) {
    let m = null; try { m = typeof t === 'string' && t.length < 500 ? JSON.parse(t) : null; } catch (e) {} const vem = ws.deserializeAttachment();
    if (m && m.klar && vem) return this.slappt(vem.enhet);
    const e = m && arHex(m.token, 64) ? this.en('SELECT nr, konto FROM enheter WHERE nyckel = ?', await summa(m.token)) : null, a = e && this.en('SELECT aktiv FROM konton WHERE nr = ?', e.konto); if (!a) { ws.close(1008, 'okänd'); return; }
    ws.serializeAttachment({ enhet: e.nr, konto: e.konto, t: Date.now() }); sag(ws, a.aktiv === e.nr ? { med: 1 } : { paus: this.namnet(a.aktiv) });
  }
  webSocketClose(ws) { const vem = ws.deserializeAttachment(); try { ws.close(1000); } catch (e) {} if (vem) this.slappt(vem.enhet); }
  webSocketError(ws) { this.webSocketClose(ws); }
  namnet(enhet) { return (this.en('SELECT namn FROM enheter WHERE nr = ?', enhet) || {}).namn || ''; }
  lankar(konto) { return this.ctx.getWebSockets().map(ws => [ws, ws.deserializeAttachment()]).filter(([, v]) => v && v.konto === konto); }
  // länken till enheten som spelar, om den är öppen just nu
  oppen(a) {
    const nu = Date.now(), [l] = this.lankar(a.nr).filter(([ws, v]) => { if (v.enhet !== a.aktiv) return false; const t = this.ctx.getWebSocketAutoResponseTimestamp(ws); return nu - Math.max(v.t, t ? t.getTime() : 0) < LIV; }); return l ? l[0] : null;
  }
  slappt(enhet) { const L = this.vantar.get(enhet); this.vantar.delete(enhet); for (const f of L || []) f(); }
  // ber enheten som spelar att ladda upp det sista och pausa, och väntar på det. e = den som vill ta över. m = det som sägs till den
  async slapp(a, e, namn, m = { slapp: namn }) {
    const ws = a.aktiv !== e && this.oppen(a); if (!ws) return; const enhet = a.aktiv;
    await new Promise(klart => { const klocka = setTimeout(() => this.slappt(enhet), SLAPPER); this.vantar.set(enhet, [...(this.vantar.get(enhet) || []), () => { clearTimeout(klocka); klart(); }]); if (!sag(ws, m)) this.slappt(enhet); });
  }
  // alla andra som har spelet öppet pausar
  pausa(konto, e, namn) { for (const [ws, v] of this.lankar(konto)) if (v.enhet !== e) sag(ws, { paus: namn }); }
  // Spelet till enheten e. bygger = versionerna som spelet på enheten bygger på: då kommer också det senaste av dem med (bas), så att de går att slå ihop.
  // platt = webbläsaren är för gammal för att packa upp själv (före Safari 16.4), så det görs här
  async spelet(nr, platt, e, bygger) {
    const s = this.en('SELECT s.ver, s.t, s.tvang, s.meta, s.data, e.namn AS enhet FROM spel s LEFT JOIN enheter e ON e.nr = s.enhet WHERE s.konto = ?', nr); if (!s) return {};
    this.harNu(nr, e, s.ver); const lista = Array.isArray(bygger) ? bygger.slice(-FRAN_MAX).filter(arVer) : []; let bas = null; for (const v of lista) bas = this.en('SELECT ver, data FROM baser WHERE konto = ? AND ver = ?', nr, v) || bas;
    const upp = async d => platt && d[0] === 'g' ? await packaUpp(d) : d;
    return { ver: s.ver, t: s.t, tvang: s.tvang, meta: JSON.parse(s.meta), data: await upp(s.data), enhet: s.enhet || '', ...(bas && !lista.includes(s.ver) && { bas: await upp(bas.data) }) };
  }
  // enheten har hämtat versionen. De två senaste räcker: den kan ha stängts innan den hann byta
  harNu(konto, e, ver, bara = false) {
    const r = this.en('SELECT har FROM bygger WHERE enhet = ?', e), forr = r ? r.har : '', ny = bara ? ver : [...forr.split(' ').filter(v => v && v !== ver), ver].slice(-3).join(' ');
    if (ny !== forr) this.sql.exec('INSERT OR REPLACE INTO bygger (enhet, konto, har) VALUES (?, ?, ?)', e, konto, ny);
  }
  // Spelet s ska skrivas över av enheten e. Bygger någon annan enhet på det sparas det
  basen(konto, s, e) {
    if (s.enhet !== e) { this.harNu(konto, s.enhet, s.ver, true); this.harNu(konto, e, '', true); } if (this.en("SELECT enhet FROM bygger WHERE konto = ? AND enhet <> ? AND ' ' || har || ' ' LIKE ?", konto, e, `% ${s.ver} %`)) this.sparaBas(konto);
  }
  sparaBas(konto) {
    this.sql.exec('INSERT INTO baser (konto, ver, data) SELECT konto, ver, data FROM spel WHERE konto = ?', konto);
    // de som ingen enhet bygger på längre behövs inte. Några av de senaste är ändå kvar, för den som har blivit utloggad
    const anvands = new Set(this.alla('SELECT har FROM bygger WHERE konto = ?', konto).flatMap(r => r.har.split(' '))), L = this.alla('SELECT nr, ver FROM baser WHERE konto = ? ORDER BY nr DESC', konto); for (const [i, b] of L.entries()) if (i >= BASER || (i >= 5 && !anvands.has(b.ver))) this.sql.exec('DELETE FROM baser WHERE nr = ?', b.nr);
  }
  // { ver: [de versioner som enhetens spel bygger på], vill? }: spelet öppnas. Är det samma som här svaras bara lika, annars kommer det nya. Enheten är den som spelar nu.
  // vill = det är spelaren som har öppnat det. Annars, till exempel när nätet kommer tillbaka på en telefon som ingen rör, tar den inte över från den som spelar
  async las(a, e, k, nu) {
    if (a.aktiv !== e.nr) {
      if (k.vill === 0 && this.oppen(a)) return { annan: this.namnet(a.aktiv) };
      await this.slapp(a, e.nr, e.namn);
    }
    if (a.aktiv !== e.nr || nu - a.senast > 36e5) this.sql.exec('UPDATE konton SET aktiv = ?, senast = ? WHERE nr = ?', e.nr, nu, a.nr); this.pausa(a.nr, e.nr, e.namn);
    if (nu - e.senast > 36e5) this.sql.exec('UPDATE enheter SET senast = ? WHERE nr = ?', nu, e.nr);
    const s = this.en('SELECT ver, enhet FROM spel WHERE konto = ?', a.nr), har = Array.isArray(k.ver) ? k.ver.slice(0, FRAN_MAX) : []; if (!s) return { tomt: 1, namn: a.namn };
    if (har.includes(s.ver)) { if (s.enhet !== e.nr) this.harNu(a.nr, e.nr, s.ver, true); return { lika: s.ver, namn: a.namn }; }
    return { namn: a.namn, ...await this.spelet(a.nr, k.platt, e.nr, har) };
  }
  // { fran: [versioner], ver, meta, data, tvinga?, ihop? }: laddar upp spelet. tvinga = spelaren har valt det här spelet framför det som ligger här, ihop = det är
  // ihopslaget av det som ligger här och det som fanns på enheten
  spara(a, e, k, nu) {
    this.kollaSpel(k); const s = this.en('SELECT ver, t, kopiaT, meta, enhet FROM spel WHERE konto = ?', a.nr), meta = metan(k.meta); if (s && s.ver === k.ver) return { ok: k.ver };      // samma en gång till: svaret kom inte fram
    if (!k.tvinga) {
      if (a.aktiv !== e.nr) return { annan: this.namnet(a.aktiv) };
      if (s && !(Array.isArray(k.fran) && k.fran.slice(0, FRAN_MAX).includes(s.ver))) return { nyare: 1 };
    } else if (a.aktiv !== e.nr) this.sql.exec('UPDATE konton SET aktiv = ? WHERE nr = ?', e.nr, a.nr);
    let kopiaT = s ? s.kopiaT : nu;
    if (s) {
      const f = JSON.parse(s.meta), bakat = meta.xp < f.xp - Math.max(100, f.xp * .02) || (f.id && meta.id !== f.id) || (f.start && meta.start !== f.start);
      if (k.tvinga || bakat || k.ihop) this.kopiera(a.nr, 'undan', k.tvinga ? 'valde det andra spelet' : bakat ? 'började om' : 'före ihopslagningen', nu);
      else if (nu - s.kopiaT > DAG * .8) { this.kopiera(a.nr, 'dag', '', nu); kopiaT = nu; }
    }
    if (s) this.basen(a.nr, s, e.nr);
    if (s) this.sql.exec('UPDATE spel SET ver = ?, t = ?, enhet = ?, tvang = 0, kopiaT = ?, meta = ?, data = ? WHERE konto = ?', k.ver, nu, e.nr, kopiaT, JSON.stringify(meta), k.data, a.nr);
    else this.sql.exec('INSERT INTO spel (konto, ver, t, enhet, tvang, kopiaT, meta, data) VALUES (?, ?, ?, ?, 0, ?, ?, ?)', a.nr, k.ver, nu, e.nr, kopiaT, JSON.stringify(meta), k.data);
    if (s && !k.tvinga && meta.namn && meta.namn !== JSON.parse(s.meta).namn && kontonyckel(meta.namn) !== a.nyckel && !this.konto(meta.namn)) { this.slappt(e.nr); return { ok: k.ver, namn: this.byt(a, meta.namn, nu) }; }      // namnet har ändrats i spelet: Melvin har gett spelaren ett nytt namn, och då är det det man loggar in med
    this.slappt(e.nr); return { ok: k.ver };
  }
  // lägger en kopia av spelet som ligger här åt sidan
  kopiera(nr, sort, varfor, nu) { this.sql.exec('INSERT INTO kopior (konto, t, sort, varfor, meta, data) SELECT konto, t, ?, ?, meta, data FROM spel WHERE konto = ?', sort, varfor, nr); this.gallra(nr, sort); }
  gallra(nr, sort) { this.sql.exec('DELETE FROM kopior WHERE konto = ? AND sort = ? AND nr NOT IN (SELECT nr FROM kopior WHERE konto = ? AND sort = ? ORDER BY nr DESC LIMIT ?)', nr, sort, nr, sort, sort === 'dag' ? DAGLIGA : UNDAN); }
  // { meta, data }: spelet på enheten som spelaren inte valde. Läggs bara undan
  undan(a, e, k, nu) {
    krav(typeof k.data === 'string' && k.data.length > 1, 'okänt'); krav(k.data.length <= STORST, 'stort');
    this.sql.exec('INSERT INTO kopior (konto, t, sort, varfor, meta, data) VALUES (?, ?, ?, ?, ?, ?)', a.nr, nu, 'undan', 'låg på ' + (e.namn || 'enheten'), JSON.stringify(metan(k.meta)), k.data); this.gallra(a.nr, 'undan'); return { ok: 1 };
  }
  byt(a, namn, nu) { namn = rentNamn(namn); this.sql.exec('UPDATE konton SET nyckel = ?, namn = ? WHERE nr = ?', kontonyckel(namn), namn, a.nr); a.namn = namn; this.skriv(a, 'namn', '', nu); return namn; }
  namn(a, e, k, nu) {
    krav(giltigt(k.namn), 'namnet'); const b = this.konto(k.namn); if (b && b.nr !== a.nr) return { fel: 'upptaget' };
    return { namn: rentNamn(k.namn) === a.namn ? a.namn : this.byt(a, k.namn, nu) };
  }
  // nytt lösenord. De andra enheterna loggas ut
  async losen(a, e, k, nu) {
    this.kollaLas(k); const eget = slump(16), las = await summa(eget + k.nyckel);
    this.sql.exec('UPDATE konton SET salt = ?, varv = ?, eget = ?, las = ?, fel = 0, felT = 0 WHERE nr = ?', k.salt, k.varv, eget, las, a.nr); this.loggaUt(a.nr, e.nr); this.skriv(a, 'losen', e.namn, nu); await this.minns(a.nr, k.losenord, true); return { ok: 1 };
  }
  // loggar ut alla utom enheten e, och de som är öppna får veta det direkt ({ ut: 1 }). Spelet som ligger här sparas som bas, för de kan ha spelat vidare på det när de loggar in igen
  loggaUt(konto, e) { this.sparaBas(konto); for (const [ws, v] of this.lankar(konto)) if (v.enhet !== e) { sag(ws, { ut: 1 }); try { ws.close(1000); } catch (x) {} } this.sql.exec('UPDATE konton SET aktiv = ? WHERE nr = ?', e, konto); this.sql.exec('DELETE FROM enheter WHERE konto = ? AND nr <> ?', konto, e); this.sql.exec('DELETE FROM bygger WHERE konto = ? AND enhet <> ?', konto, e); }
  ut(a, e, k, nu) { this.sql.exec('DELETE FROM enheter WHERE nr = ?', e.nr); this.sql.exec('DELETE FROM bygger WHERE enhet = ?', e.nr); this.skriv(a, 'ut', e.namn, nu); return { ok: 1 }; }
  bort(a) { this.taBort(a.nr); return { ok: 1 }; }

  // ---------------- från Melvins dashboard (skotsel.js) ----------------
  // Alla konton, det senast använda först, och de senaste inloggningarna. spelare = bara kontot för spelaren med det hemliga numret (meta.id). Nordens objekt byter
  // numret mot spelarens nr innan det lämnar servern
  oversikt(spelare = null) {
    const vilka = spelare ? "WHERE json_extract(s.meta, '$.id') = ?" : '', varden = spelare ? [spelare] : [], enheter = Map.groupBy(this.alla('SELECT konto, nr, namn, skapad, senast FROM enheter ORDER BY senast DESC'), e => e.konto), kopior = new Map(this.alla('SELECT konto, COUNT(*) AS n FROM kopior GROUP BY konto').map(r => [r.konto, r.n]));
    return {
      konton: this.alla('SELECT k.nr, k.namn, k.skapad, k.senast, k.aktiv, k.fel, s.t, s.meta, LENGTH(s.data) AS storlek, l.konto IS NOT NULL AS losen FROM konton k LEFT JOIN spel s ON s.konto = k.nr LEFT JOIN losenord l ON l.konto = k.nr ' + vilka + ' ORDER BY MAX(k.senast, COALESCE(s.t, 0)) DESC LIMIT 500', ...varden).map(({ meta, aktiv, ...r }) => ({
        ...r, senast: Math.max(r.senast, r.t || 0), meta: meta ? JSON.parse(meta) : null, kopior: kopior.get(r.nr) || 0, enheter: (enheter.get(r.nr) || []).map(e => ({ nr: e.nr, namn: e.namn, skapad: e.skapad, senast: e.nr === aktiv ? Math.max(e.senast, r.t || 0) : e.senast, aktiv: e.nr === aktiv })) })),
      historik: spelare ? [] : this.alla('SELECT t, konto, namn, sort, enhet FROM historik ORDER BY nr DESC LIMIT 200'),
    };
  }
  kopiorna(nr) { return this.alla('SELECT nr, t, sort, varfor, meta, LENGTH(data) AS storlek FROM kopior WHERE konto = ? ORDER BY nr DESC', nr).map(r => ({ ...r, meta: JSON.parse(r.meta) })); }
  // är namnet ledigt för spelaren med det hemliga numret id? (dashboarden ger ett nytt namn)
  ledigt(namn, id) { const a = this.konto(namn); return !a || metan(JSON.parse((this.en('SELECT meta FROM spel WHERE konto = ?', a.nr) || { meta: '{}' }).meta)).id === id; }
  // { gor: 'kontolosen', konto, salt, varv, nyckel } | { gor: 'kontout', konto } | { gor: 'kontobort', konto } | { gor: 'kontokopia', konto, kopia }. Ger { fel } eller { logg, id }
  async skotsel(k) {
    const nu = Date.now(), a = this.en('SELECT * FROM konton WHERE nr = ?', Number.isInteger(k.konto) ? k.konto : 0), s = a && this.en('SELECT meta FROM spel WHERE konto = ?', a.nr), id = s ? JSON.parse(s.meta).id : '';
    if (!a) return { fel: 'Kontot finns inte längre.' };
    switch (k.gor) {
      case 'kontolosen': {
        try { this.kollaLas(k); } catch (e) { return { fel: 'Det nya lösenordet gick inte att läsa.' }; }
        const eget = slump(16), las = await summa(eget + k.nyckel); this.sql.exec('UPDATE konton SET salt = ?, varv = ?, eget = ?, las = ?, fel = 0, felT = 0 WHERE nr = ?', k.salt, k.varv, eget, las, a.nr);
        this.skriv(a, 'nytt', '', nu); await this.minns(a.nr, k.losenord, true); return { logg: 'Satte ett nytt lösenord på kontot ' + a.namn, id };
      }
      case 'kontout': await this.slapp(a, 0, '', { ut: 1 }); this.loggaUt(a.nr, 0);      // den som spelar hinner ladda upp det sista
        this.skriv(a, 'utalla', '', nu); return { logg: `Loggade ut kontot ${a.namn} överallt`, id };
      case 'kontobort': this.loggaUt(a.nr, 0); this.taBort(a.nr); return { logg: 'Tog bort kontot ' + a.namn, id };
      case 'kontokopia': {
        const c = this.en('SELECT nr, t FROM kopior WHERE konto = ? AND nr = ?', a.nr, Number.isInteger(k.kopia) ? k.kopia : 0); if (!c) return { fel: 'Den kopian finns inte längre.' };
        // det som ligger här nu blir en kopia, så att det går att ångra. tvang: enheten som spelar tar det nya utan att fråga
        this.sql.exec('INSERT INTO kopior (konto, t, sort, varfor, meta, data) SELECT konto, t, ?, ?, meta, data FROM spel WHERE konto = ?', 'undan', 'byttes mot en äldre', a.nr);
        this.sql.exec('INSERT OR REPLACE INTO spel (konto, ver, t, enhet, tvang, kopiaT, meta, data) SELECT konto, ?, ?, 0, 1, ?, meta, data FROM kopior WHERE nr = ?', 'k' + slump(8).slice(0, 15), nu, nu, c.nr); this.gallra(a.nr, 'undan');
        this.skriv(a, 'kopia', '', nu); return { logg: `La tillbaka en äldre kopia av spelet på kontot ${a.namn}`, id };
      }
    }
    return { fel: 'Okänt kommando.' };
  }
}
