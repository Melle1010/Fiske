// ================= FISKE ONLINE =================
// Skickar vidare var spelarnas båtar är, så att de ser varandra, och sparar hur långt varje spelare har kommit till Melvins
// dashboard (register.js). En båt är ett slumpat nummer,
// en plats, en riktning, en fart, en båttyp, om gubben fiskar och spelarens namn och level. Spelet klarar sig utan servern
// (prototyp/online.js), så det värsta som kan hända är att de andra båtarna inte syns.
//
// Varje värld i spelet är ett eget Durable Object av klassen Varld (varldar.js): Norden, Nordamerika, Amazonas ... Spelet säger vilken i adressen
// (?varld=afrika), utan den är det Norden. Man ser bara dem som är i samma värld, och en värld där ingen är kostar ingenting: då finns inget larm, ingen
// klocka och inga bottar. Registret över spelarna, loggen, gåvorna och inställningarna finns bara i Nordens objekt. De andra världarna skickar dit det som
// spelen berättar (rapporten nedan) och får svaret därifrån.
//
// Gratisnivån räknar hur länge ett objekt är vaket (13 000 GB-s per dygn, ett som är vaket hela dygnet drar 10 800). Därför sover en värld nästan hela tiden
// fast någon spelar: spelen med version 2 av språket nedan får bottarna som en film några minuter i taget (film.js), och servern vaknar bara när någon säger något
// och när nästa film ska göras (alarm). Är någon inne med en äldre version av spelet (bara i Norden) får den allt i små bitar som förut, och då är objektet vaket.
//
// Guld- och diamantplatserna (platser.js) är samma för alla och räknas ut ur klockan, så de sparas inte heller.
//
// Kontona, alltså inloggningen och det sparade spelet, har ett eget objekt och en egen adress (/konto), se konton.js.
//
// Tio bottar (bottar.js) åker och fiskar i varje värld där minst en riktig spelare är inne. De räknas inte som spelare och kostar inga anrop.
//
// Meddelanden (JSON):
//   spelet -> servern  [x, y, h, v, f, bat]    plats, riktning, fart, f = 0 åker/sitter, ±1 fiskar, ±2 drillar (tecknet = sida)
//                      [namn, level, stil]      när man ansluter och när något av dem ändras. stil = båtens utseende (kod() i prototyp/batstil.js),
//                                              '' = den vanliga båten. Äldre versioner av spelet skickar ingen
//                      {jag}                    hur långt man har kommit (gavor.js), visas bara i dashboarden
//                      {fatt: [id]}             gåvor från dashboarden som har kommit fram
//                      {dagbok: [rad]}          det som har hänt i spelet (dagbok.js)
//   servern -> spelet  [allt, båtar, bort]     allt = 1: listan ersätter allt spelet visste, 0: bara det som ändrats
//                                              båtar = [id, x, y, h, v, f, bat, namn, level, 0, stil], bort = id på båtar som försvann
//                                              (namn och resten följer bara med när de är nya för mottagaren. Saknas stil är båten vanlig)
//                      {platser, allt, klocka} guld- och diamantplatserna: [id, typ, x, y, antal, sekunder kvar, sjö, sträcka]. allt = 1: hela kartan (när man
//                                              ansluter), 0: de som just dök upp. Spelet tar själv bort dem när tiden är slut.
//                      {kuster: […]}            kustområdena som Melvin har lagt ut: [id, sort, sjö, sträcka, antal, sekunder kvar], när man ansluter och när
//                                              något har ändrats. De andra räknar spelet ut själv (prototyp/kuster.js).
//                      {event: […]}             liveeventen för alla (eventFor nedan), när man ansluter och när något har ändrats
//                      {gava: [{id, typ, …}]}   gåvor från dashboarden (register.js)
//                      {dagbok: t}              raderna till och med tiden t är sparade
// Version 2 (?v=2, spelen från och med KAN 13 i gavor.js) säger samma saker till servern, men {jag}, {fatt} och {dagbok} kommer i samma meddelande, ungefär
// varannan minut. Tillbaka får den besked om alla riktiga spelare i världen direkt när de kommer (spelet väljer själv vilka som är nära nog att visas), och:
//                      {film, allt, klocka, fran, nya}   bottarna de närmaste minuterna, se packa() i film.js. fran = när filmen börjar (ms från nu), allt = 1: den
//                                              ersätter det spelet hade. nya = guld och diamant som dyker upp under tiden, som i platser, och sist när (ms från nu)
//                      {ofta: s}                Melvin tittar i dashboarden: berätta oftare så här många sekunder
//                      {tatt: 1 | 0}            det är trångt: spelet vet inte om alla som är nära, så det ska alltid säga till när det svänger (1), eller inte längre
//   "p" -> "o"                                 livstecken, besvaras av Cloudflare utan att väcka objektet
import { DurableObject, WorkflowEntrypoint } from 'cloudflare:workers';
import { NORDEN, VARLDAR, finns, objekt } from './varldar.js';
import { rentNamn, RESERV } from './namn.js';
import { bottlista } from './bottar.js';
import { platserNu } from './platser.js';
import { Filmare, packa, FORE } from './film.js';
import { finns as bossFinns } from './bossar.js';
import { Register, bossdel, STIL } from './register.js';
import { skotsel, iVarlden, spelarnaNu, tomt, utanBorttagna, visatNamn, natet, arStangd, stada, gemensamt, eventI, EGET } from './skotsel.js';

export { Konton } from './konton.js';

const TILLATNA = ['https://melle1010.github.io'];
const LOKALT = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const MAX_SPELARE = 500, MAX_PER_IP = 20;
const MAX_BATAR = 30;             // så många båtar som mest får varje spelare se: de närmaste
const NARA = 5500, BORTA = 6500;  // en båt börjar synas inom NARA och slutar synas utanför BORTA (skärmen visar som mest ungefär 3 800)
const TAKT = 250;                 // ändringar samlas ihop och skickas högst så här ofta (ms)
const TAKT_FARD = 1000;           // åker någon rakt fram räknas det ändå om så här ofta vilka som är nära varandra
const HOR_AV = 120e3;              // så ofta hör spelet minst något om guld- och diamantplatserna. Efter fem tysta minuter gör det egna (platser.js)
const TAKT_BOTTAR = 2000;         // så ofta räknas bottarna fram när ingen är nära dem
const SPARA_BOTTAR = 900000;      // det som händer bland bottarna skrivs ner i dagboken så här ofta, när den sista spelaren går och när dashboarden öppnas
const GISSA_MAX = 6;              // sekunder en båt räknas framåt utan nya besked
const TYST_MAX = 90000;           // inga livstecken på så här länge: telefonen är borta
const TAK = 20, PER_SEK = 5;      // högst 20 meddelanden i en klump och 5 per sekund i längden
const TRANGT = 40;                // är fler än så inne i en värld samlas beskeden ihop även för de nya spelen, och bara de närmaste skickas
const OFTA = 90;                  // så många sekunder berättar spelen oftare när Melvin tittar i dashboarden
const HAR = { locationHint: 'weur' };      // västra Europa, nära spelarna (annars hamnar världen där den som råkade ansluta först var)

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get('Origin') || '', varld = url.searchParams.get('varld') ?? 'norden';
    if (url.pathname === '/konto') return konto(req, env, origin);
    if (url.pathname !== '/v1') return new Response('Fiske online', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket behövs', { status: 426 });
    if (!TILLATNA.includes(origin) && !LOKALT.test(origin)) return new Response('Nej', { status: 403 });
    if (!finns(varld)) return new Response('Den världen finns inte', { status: 404 });      // annars skulle vem som helst kunna väcka hur många objekt som helst
    return env.VARLD.getByName(objekt(varld), HAR).fetch(req);
  },
};

// Inloggningen och det sparade spelet (konton.js). Spelet skickar JSON som vanlig text, för då behöver webbläsaren inte fråga om lov först
async function konto(req, env, origin) {
  if (!TILLATNA.includes(origin) && !LOKALT.test(origin)) return new Response('Nej', { status: 403 });
  if (req.headers.get('Upgrade') === 'websocket') return env.KONTON.getByName('alla', HAR).fetch(req);      // länken till spelet som är öppet, så att två enheter inte spelar samtidigt
  const huvud = { 'access-control-allow-origin': origin, vary: 'Origin', 'cache-control': 'no-store', 'content-type': 'application/json; charset=utf-8' };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...huvud, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type' } });
  if (req.method !== 'POST') return new Response('{"fel":"okänt"}', { status: 405, headers: huvud });
  let k = null; try { const text = await req.text(); if (text.length < 2e6) k = JSON.parse(text); } catch (e) {}
  return new Response(JSON.stringify(await env.KONTON.getByName('alla', HAR).svara(k, req.headers.get('CF-Connecting-IP') || '')), { headers: huvud });
}

// Vägen in för Melvins dashboard, se skotsel.js. Går bara att starta från hans Cloudflare-konto.
export class Skotsel extends WorkflowEntrypoint {
  run(event, step) {
    const k = typeof event.payload === 'string' ? JSON.parse(event.payload) : event.payload;
    // bara ett försök: hellre ett fel i dashboarden än att något görs två gånger
    return step.do('skotsel', { retries: { limit: 0, delay: 0 }, timeout: '20 seconds' }, () => this.env.VARLD.getByName(objekt('norden'), HAR).skotsel(k));
  }
}

const heltal = (x, a, b) => Math.round(Math.max(a, Math.min(b, x)));
const sag = (ws, m) => { try { ws.send(JSON.stringify(m)); } catch (e) {} };

export class Varld extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'o'));
    this.V = NORDEN;              // vilken värld det här är (varldar.js). De andra än Norden får veta det av den första som frågar, se bli()
    // Objektet somnar när ingen rör sig och tappar då sitt minne; båtarna ligger kvar hos sina anslutningar
    this.batar = new Map();       // ws -> { id, ip, sedan, x, y, h, v, f, bat, t, namn, eget, level, stil, andrad, nyttNamn, ser, kvot, kvotT, platsT, platsHord, nr, dold, v2 }
                                  // nr och dold: spelarens nummer i registret, och om Melvin alltid visar hen som Fiskare. 0 = äldre version av spelet
                                  // eget = spelarens namn, namn = det som visas för andra ("Fiskare" om Melvin har dolt det). v2 = spelet kan visa filmer
    for (const ws of ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a) this.batar.set(ws, { ...a, andrad: false, nyttNamn: false, ser: null, kvot: TAK, kvotT: 0 });
    }
    this.trangt = this.batar.size > TRANGT; this.klocka = 0; this.vidT = 0; this.larm = null; this.app = null;      // app: spelets senaste version, se hamtaApp
    this.film = null; this.bottarSparade = null; this.utanBottar = false;      // bottarna (film.js): bara medan någon riktig spelare är inne, och det som är sparat om dem
    this.val = tomt(); this.utanVal = false;      // det som är valt i dashboarden (skotsel.js)
    this.platser = null;          // { finns, nasta } från platser.js
    this.andra = new Map(); this.varldarna = {}; this.pagar = new Set(); this.tittar = 0;      // bara i Norden: hur det är i de andra världarna, och när dashboarden var öppen senast
    ctx.blockConcurrencyWhile(async () => {
      const las = async (nyckel, fel) => { try { return await ctx.storage.get(nyckel); } catch (e) { console.error(e); if (fel) this[fel] = true; } };
      const varld = await las('varld'); if (finns(varld)) this.V = VARLDAR[varld];
      this.bottarSparade = await las('bottar', 'utanBottar') || null;      // går det inte att läsa ska de inte börja om från början
      this.val = utanBorttagna({ ...tomt(), ...await las('skotsel', 'utanVal'), ...(this.hemma ? null : await las('gemensamt')) });      // och då ska inget heller skrivas över
      if (this.hemma) this.varldarna = await las('varldarna') || {};
      for (const b of this.batar.values()) { b.eget ??= b.namn; b.namn = this.visat(b); }
    });
  }
  get hemma() { return this.V === NORDEN; }
  // registret finns bara i Nordens objekt. null = någon annanstans, eller trasigt: båtarna syns ändå
  get reg() {
    if (!this.hemma) return null;
    if (this.registret === undefined) try { this.registret = new Register(this.ctx.storage.sql); } catch (e) { console.error(e); this.registret = null; }
    return this.registret;
  }
  // Objektet för en annan värld än Norden vet inte vilken det är förrän någon frågar första gången. Sedan minns det.
  async bli(id) {
    if (this.V.id === id) return; if (!this.hemma || !finns(id) || this.bottarSparade || this.batar.size || (this.ctx.id.name || objekt(id)) !== objekt(id)) throw new Error('fel värld');
    this.V = VARLDAR[id]; await this.ctx.storage.put('varld', id);
  }
  // namnet som de andra ser. Om Melvin har dolt det vet vi inte förrän registret har svarat, och då står det Fiskare så länge (de äldsta spelen svarar aldrig)
  visat(b) { return (!this.hemma || b.v2) && !b.nr && b.eget ? RESERV : visatNamn(this.val, b.eget, b.dold); }

  async fetch(req) {
    const fraga = new URL(req.url).searchParams, id = fraga.get('varld') ?? 'norden';
    if (id !== this.V.id) await this.bli(id);
    if (!this.hemma && !this.batar.size) await this.hamtaGemensamt();      // världen har sovit: vad gäller nu?
    const ip = req.headers.get('CF-Connecting-IP') || '';
    if (arStangd(this.val, ip, Date.now())) return new Response('Stängt', { status: 403 });      // spelet fortsätter som single player
    let samma = 0; for (const b of this.batar.values()) if (b.ip === ip) samma++;
    if (this.batar.size >= MAX_SPELARE || samma >= MAX_PER_IP) return new Response('Fullt', { status: 503 });
    const { 0: klient, 1: ws } = new WebSocketPair();
    this.ctx.acceptWebSocket(ws);
    // båten syns först när spelet har berättat var den är (t = 0 tills dess)
    const b = { id: crypto.getRandomValues(new Uint32Array(1))[0].toString(36), ip, sedan: Date.now(), x: 0, y: 0, h: 0, v: 0, f: 0, bat: '', t: 0, namn: '', eget: '', level: 0, stil: '', nr: 0, dold: false, v2: +fraga.get('v') >= 2, andrad: false, nyttNamn: false, ser: null, kvot: TAK, kvotT: 0 };
    this.batar.set(ws, b); this.minns(ws, b); this.arTrangt(b.sedan);
    return new Response(null, { status: 101, webSocket: klient });
  }

  minns(ws, b) { ws.serializeAttachment({ id: b.id, ip: b.ip, sedan: b.sedan, x: b.x, y: b.y, h: b.h, v: b.v, f: b.f, bat: b.bat, t: b.t, namn: b.namn, eget: b.eget, level: b.level, stil: b.stil, nr: b.nr, dold: b.dold, v2: b.v2 }); }

  webSocketMessage(ws, text) {
    const b = this.batar.get(ws), nu = Date.now();
    if (!b) return;
    b.kvot = Math.min(TAK, b.kvot + (nu - b.kvotT) / 1000 * PER_SEK); b.kvotT = nu;
    if (--b.kvot < 0) { if (b.kvot < -100) { this.bort(ws); ws.close(1008, 'För mycket'); } return; }
    let m; try { m = typeof text === 'string' && text.length < (text.startsWith('{') ? 64000 : 400) ? JSON.parse(text) : null; } catch (e) { m = null; }
    if (m && !Array.isArray(m)) return this.omSpelaren(ws, b, m, nu);
    if (Array.isArray(m) && (m.length === 2 || m.length === 3)) {
      const namn = rentNamn(m[0]), level = Number.isFinite(m[1]) ? heltal(m[1], 1, 999) : 1, stil = typeof m[2] === 'string' && STIL.test(m[2]) ? m[2] : '';
      if (namn === b.eget && level === b.level && stil === (b.stil || '')) return;
      b.eget = namn; b.namn = this.visat(b); b.level = level; b.stil = stil;
      this.minns(ws, b); this.beratta(ws, b, true);
      return;
    }
    if (!Array.isArray(m) || m.length !== 6 || !m.slice(0, 5).every(Number.isFinite) || typeof m[5] !== 'string' || !/^[a-z0-9_-]{1,24}$/.test(m[5])) return;
    const ny = !b.t;
    b.x = heltal(m[0], 0, this.V.B); b.y = heltal(m[1], 0, this.V.H);
    b.h = Math.round(Math.atan2(Math.sin(m[2]), Math.cos(m[2])) * 100) / 100;
    b.v = heltal(m[3], 0, 1200); b.f = heltal(m[4], -2, 2); b.bat = m[5]; b.t = nu; b.andrad = true;
    this.minns(ws, b);
    if (ny) { this.seTill(nu, b); if (b.v2) this.valkommen(ws, b, nu); }
    this.beratta(ws, b, ny);
  }

  webSocketClose(ws, kod) { this.bort(ws); try { ws.close(kod >= 3000 || kod === 1000 ? kod : 1000); } catch (e) {} return this.hunnit(); }
  webSocketError(ws) { this.bort(ws); return this.hunnit(); }
  // Spelaren har gått. Är det den sista i världen sparas bottarna och allt stannar
  bort(ws) {
    const b = this.batar.get(ws), nu = Date.now(); if (!b) return;
    this.batar.delete(ws); for (const [o, till] of this.batar) if (till.t && this.direkt(till)) sag(o, [0, [], [b.id]]);
    this.arTrangt(nu);
    this.snart(TAKT);
    const sist = !this.nagonInne() && this.stanna(nu), samma = [...this.batar.values()].some(o => o.nr === b.nr), jag = b.nr && !samma ? { nr: b.nr, plats: [b.x, b.y], ses: b.id } : null;
    if (sist) this.bakom(this.stallKlockan());
    if (jag || sist) this.bakom(this.tillNorden('gick', this.V.id, jag, sist || null));
  }
  // kör en metod i Nordens objekt, där registret finns. Är vi redan där görs den direkt
  tillNorden(metod, ...v) { return this.hemma ? this[metod](...v) : this.env.VARLD.getByName(objekt('norden'), HAR)[metod](...v); }
  // något som får bli klart för sig självt. hunnit() väntar in det
  bakom(p) { p = Promise.resolve(p).catch(e => console.error(e)).then(() => { this.pagar.delete(p); }); this.pagar.add(p); }
  async hunnit() { while (this.pagar.size) await Promise.all([...this.pagar]); }
  nagonInne() { for (const b of this.batar.values()) if (b.t) return true; return false; }
  // de som inte har hörts av på länge är borta
  gallra(nu) {
    for (const [ws, b] of [...this.batar]) {
      const liv = this.ctx.getWebSocketAutoResponseTimestamp(ws); if (nu - Math.max(b.sedan, b.t, liv ? liv.getTime() : 0) <= TYST_MAX) continue;
      this.bort(ws); try { ws.close(1001, 'Tyst'); } catch (e) {}
    }
  }

  // ---------------- de riktiga spelarna ----------------
  // Får spelet beskeden direkt, eller samlade av klockan (skicka)? De äldre spelen behöver klockan, och är det trångt gäller det alla
  direkt(b) { return b.v2 && this.batar.size <= TRANGT; }
  rad(b, nu, namn) {
    const s = Math.min(GISSA_MAX, (nu - b.t) / 1000) * b.v;
    return [b.id, heltal(b.x + Math.cos(b.h) * s, 0, this.V.B), heltal(b.y + Math.sin(b.h) * s, 0, this.V.H), b.h, b.v, b.f, b.bat, ...(namn ? [b.namn || RESERV, b.level, 0, b.stil || ''] : [])];
  }
  // något är nytt om en båt: ut till de andra
  beratta(ws, b, namn = false) {
    if (namn) b.nyttNamn = true; if (b.t) { const m = [0, [this.rad(b, Date.now(), namn)], []]; for (const [o, till] of this.batar) if (o !== ws && till.t && this.direkt(till)) sag(o, m); }
    this.snart(TAKT);
  }
  // Ett nytt spel (version 2) har sagt var båten är: hela läget
  valkommen(ws, b, nu) {
    if (this.direkt(b)) this.allaBatar(ws, b, nu); else sag(ws, { tatt: 1 });
    this.skickaFilm([[ws, b]], nu); this.skickaPlatser([[ws, b]], nu); this.skickaEvent([[ws, b]], nu); this.skickaKuster([[ws, b]], nu);
  }
  allaBatar(ws, b, nu) { sag(ws, [1, [...this.batar.values()].filter(o => o !== b && o.t).map(o => this.rad(o, nu, true)), []]); }
  nya() { return [...this.batar].filter(([, b]) => b.v2 && b.t); }
  // Har det blivit trångt, eller är det inte det längre? Då får alla de nya spelen veta det. Frågas varje gång någon kommer eller går
  arTrangt(nu) {
    const trangt = this.batar.size > TRANGT; if (trangt === this.trangt) return; this.trangt = trangt;
    for (const [ws, b] of this.nya()) { b.ser = null; sag(ws, { tatt: trangt ? 1 : 0 }); if (!trangt) this.allaBatar(ws, b, nu); }
  }

  // ---------------- registret: rapporterna från spelen, och gåvor ----------------
  // Hur långt spelaren har kommit, det som har hänt, och svar på gåvor (prototyp/gavor.js). I de andra världarna frågas Nordens objekt
  async omSpelaren(ws, b, m, nu) {
    if (!m.jag && !(b.nr && (m.fatt || m.dagbok))) return;
    const r = { nr: b.nr, m, nat: natet(b.ip), plats: [b.x, b.y], ses: b.id, mer: b.v2 };
    let svar; try { svar = this.tillNorden('rapporten', this.V.id, r); if (!this.hemma) svar = await svar; } catch (e) { console.error(e); return; }
    if (!svar || !this.batar.has(ws)) return;
    if (svar.dagbok) sag(ws, { dagbok: svar.dagbok });
    if (svar.stangd) { this.bort(ws); ws.close(1008, 'Stängt'); return; }       // spelet fortsätter som single player
    if (svar.nr && b.nr !== svar.nr) this.sammaSpelare(ws, svar.nr);
    if (svar.nr && (b.nr !== svar.nr || svar.dold !== b.dold)) { b.nr = svar.nr; b.dold = svar.dold; const namn = this.visat(b); if (namn !== b.namn) { b.namn = namn; this.beratta(ws, b, true); } this.minns(ws, b); }
    if (svar.gavor && svar.gavor.length) sag(ws, { gava: svar.gavor });
    if (svar.ofta && b.v2) sag(ws, { ofta: OFTA });
    this.gallra(nu);
  }
  // Tappade spelaren nätet och kom tillbaka kan den gamla anslutningen ligga kvar en stund, och då finns båten två gånger. Den gamla tas bort från kartan direkt.
  // Lever den ändå (spelet är öppet i två fönster) kommer den tillbaka så fort den säger var den är
  sammaSpelare(ws, nr) {
    for (const [gammal, b] of this.batar) if (gammal !== ws && b.nr === nr && b.t) { b.t = 0; this.minns(gammal, b); for (const [o, till] of this.batar) if (till.t && this.direkt(till)) sag(o, [0, [], [b.id]]); this.snart(TAKT); }
  }
  // I Nordens objekt: en rapport från ett spel i en av världarna. Ger { nr, dold, gavor, dagbok, stangd, ofta }
  rapporten(varld, r) {
    const R = this.reg; if (!R || !finns(varld)) return {}; const nu = Date.now();
    if (varld !== 'norden' && !(this.varldarna[varld] || {}).vaken) this.vakna(varld, true);      // den kan ha sagt att den sista gick medan en ny var på väg in
    return r.mer ? R.samlat(() => this.lasRapport(R, varld, r, nu), nu) : this.lasRapport(R, varld, r, nu);
  }
  lasRapport(R, varld, { nr, m, nat, plats, ses, mer }, nu) {
    const svar = {};
    if (m.fatt && nr) R.fatt(nr, m.fatt, nu);      // är anslutningen ny vet vi inte vem det är förrän rapporten är läst
    if (m.dagbok && nr) svar.dagbok = R.handelser(nr, m.dagbok, nu);
    if (!m.jag) return svar;
    const p = R.rapport(m.jag, nat, plats, nu, varld, ses); if (!p) return svar;
    if (p.admin.stangd > nu) return { ...svar, stangd: true };
    Object.assign(svar, { nr: p.nr, dold: !!p.admin.dold, ofta: nu - this.tittar < 60e3 });
    if (nr !== p.nr) { R.kom(p, nu); if (m.fatt && !nr) R.fatt(p.nr, m.fatt, nu); if (m.dagbok && !nr) svar.dagbok = R.handelser(p.nr, m.dagbok, nu); svar.gavor = R.attGe(p); }
    else if (mer) svar.gavor = R.attGe(p);      // om någon inte kom fram förra gången
    if (mer) R.spara(p, nu);
    return svar;
  }
  // I Nordens objekt: någon har gått. varlden = { rader (det som har hänt bland bottarna), antal }, om det var den sista i världen
  gick(varld, jag, varlden) {
    const nu = Date.now(); if (this.reg && jag) try { this.reg.gick(jag.nr, jag.plats, nu, jag.ses); } catch (e) { console.error(e); }
    if (varlden) { this.bottlogg(varlden.rader, nu); if (varld !== 'norden') this.vakna(varld, false, varlden); }
  }
  // skickar gåvorna som väntar, om spelaren är inne. De ligger kvar tills spelet har svarat, och samma gåva två gånger gör inget.
  geTill(nr, gavor) { const [ws] = [...this.batar].filter(([, b]) => b.nr === nr).sort((a, b) => b[1].sedan - a[1].sedan)[0] || []; if (ws && gavor.length) sag(ws, { gava: gavor }); }

  // ---------------- världarna och det som är gemensamt för dem ----------------
  // En annan värld vaknar: hämtar det som är valt i dashboarden. Svarar inte Norden gäller det som gällde förra gången
  async hamtaGemensamt() {
    try { await this.taGemensamt(await this.tillNorden('vakna', this.V.id, true)); } catch (e) { console.error(e); }
  }
  // I Nordens objekt: minns vilka världar som är vakna, så att dashboarden bara frågar dem. Ger inställningarna
  vakna(varld, vaken, { antal } = {}) {
    this.varldarna = { ...this.varldarna, [varld]: { ...this.varldarna[varld], vaken, senast: Date.now(), ...(antal !== undefined && { antal }) } };
    this.ctx.storage.put('varldarna', this.varldarna).catch(e => console.error(e)); return gemensamt(this.val);
  }
  // I en annan värld: nya inställningar från Norden
  async taGemensamt(nytt) {
    const lika = k => JSON.stringify(nytt[k]) === JSON.stringify(this.val[k]); if (Object.keys(nytt).every(lika)) return;
    await this.anvand({ ...this.val, ...nytt }, Date.now(), {}, null, ['inne', 'pass', 'dygn', 'event'].some(k => !lika(k))); await this.ctx.storage.put('gemensamt', nytt);
  }
  // I Nordens objekt: hur det är i de andra världarna, till dashboarden. valt = den som visas (får veta allt även när den sover), k = ett kommando till den
  async fragaVarldarna(valt, k) {
    const nu = Date.now(), vakna = Object.keys(this.varldarna).filter(id => finns(id) && this.varldarna[id].vaken), ofta = nu - this.tittar > 45e3; this.tittar = nu;
    if (ofta) this.bottlogg(this.nagonTittar(nu), nu);
    this.andra = new Map((await Promise.all([...new Set([...vakna, ...(valt ? [valt] : [])])].map(async id => {
      try { const a = await this.env.VARLD.getByName(objekt(id), HAR).laget(id, { k, med: id === valt, ofta, gemensamt: id === valt && !vakna.includes(id) ? gemensamt(this.val) : null }); if (a.vaken !== vakna.includes(id)) this.vakna(id, a.vaken, a); this.bottlogg(a.rader, nu); return [id, a]; }
      catch (e) { console.error(e); return null; }
    }))).filter(Boolean));
  }
  // Dashboarden har öppnats: spelen berättar oftare en stund. Ger det som har hänt bland bottarna, så att loggen är ny
  nagonTittar(nu) { for (const [ws] of this.nya()) sag(ws, { ofta: OFTA }); this.seTill(nu); if (!this.film) return []; const rader = this.film.hamtaRader(nu); this.sparaFilmen(); return rader; }
  // I en annan värld: vilka som är inne, och bottarna och platserna om den är vald i dashboarden (med)
  async laget(id, { k, med, ofta, gemensamt }) {
    await this.bli(id); if (gemensamt) await this.taGemensamt(gemensamt);
    const ut = med ? await iVarlden(this, k) : {}, nu = Date.now(), rader = ofta ? this.nagonTittar(nu) : [];
    return { ...ut, rader, spelare: spelarnaNu(this, nu), vaken: this.nagonInne(), ...this.antalen() };
  }
  // hur många bottar världen har, och hur många av dem som inte är avstängda
  antalen() { const l = bottlista(this.val, this.V); return { antal: l.length, pa: l.filter(B => !B.av).length }; }
  // till de andra världarna som är vakna. Svaren väntas in av hunnit()
  tillVarldarna(fn) { for (const id of Object.keys(this.varldarna)) if (finns(id) && this.varldarna[id].vaken) this.bakom(fn(this.env.VARLD.getByName(objekt(id), HAR))); }

  snart(ms) {
    if (![...this.batar.values()].some(b => b.t && !this.direkt(b))) return;      // ingen behöver klockan: objektet får sova
    const vid = Date.now() + ms;
    if (this.klocka) { if (vid >= this.vidT) return; clearTimeout(this.klocka); }
    this.vidT = vid;
    this.klocka = setTimeout(() => { this.klocka = 0; this.skicka(); }, ms);
  }

  // Anropas av dashboarden (klassen Skotsel), aldrig av spelet
  skotsel(k) { return skotsel(this, k); }
  // vilken version av spelet som är utlagd just nu, till dashboarden. Går det inte att hämta gäller det senaste svaret.
  async hamtaApp() {
    const nu = Date.now(); if (this.app && nu - this.app.hamtad < 30e3) return;
    this.app = { ...this.app, hamtad: nu };
    try {
      const { v, nr, t } = await (await fetch((this.env.VERSION_JSON || 'https://melle1010.github.io/Fiske/version.json') + '?' + nu, { signal: AbortSignal.timeout(2500) })).json();
      if (typeof v === 'string' && /^[a-z0-9]{1,24}$/.test(v)) this.app = { v, nr: Number.isInteger(nr) ? nr : 0, t: Number.isInteger(t) ? t : 0, hamtad: nu };
    } catch (e) {}
  }
  // Tar i bruk det som är ändrat i dashboarden: sparar det, låter bottarna fortsätta där de är och kopplar bort den som är stängd
  async taIBruk(nytt, stang, nu) {
    const { val, sparade } = nytt, eget = this.hemma ? val : Object.fromEntries(EGET.map(k => [k, val[k]]));
    await this.ctx.storage.put(sparade && !this.film ? { skotsel: eget, bottar: sparade } : { skotsel: eget });      // är bottarna igång sparas de i anvand
    if (this.hemma && JSON.stringify(gemensamt(val)) !== JSON.stringify(gemensamt(this.val))) this.tillVarldarna(v => v.taGemensamt(gemensamt(val)));
    await this.anvand(val, nu, nytt, stang);
  }
  // de nya inställningarna gäller från och med nu. film = bottarna påverkas
  async anvand(val, nu, { sparade, forst, sist } = {}, stang = null, film = true) {
    const andrad = k => JSON.stringify(val[k]) !== JSON.stringify(this.val[k]), platser = andrad('egnaPlatser') || andrad('egnaKuster'), event = andrad('event'), kuster = andrad('egnaKuster'), nya = this.nya();
    // egna guld- eller diamantplatser eller kustområden har lagts ut eller tagits bort: alla får hela listan med platser igen
    if (platser) { this.platser = null; for (const b of this.batar.values()) b.platsT = 0; }
    if (event) for (const b of this.batar.values()) b.eventT = 0;
    if (kuster) for (const b of this.batar.values()) b.kustT = 0;
    if (!this.film) this.seTill(nu);      // objektet kan ha sovit: utan filmen skulle larmet för nästa film försvinna, och bottarna stå stilla för alla i världen
    this.val = val; if (sparade) this.bottarSparade = sparade;
    if (film && this.film) { this.film.andra(sparade, nu, val, forst, sist); this.sparaFilmen(); this.skickaFilm(nya, nu); }
    if (platser) this.skickaPlatser(nya, nu); if (event) this.skickaEvent(nya, nu); if (kuster) this.skickaKuster(nya, nu);
    await this.stallKlockan();
    for (const [ws, b] of [...this.batar]) {
      if (b.id === stang) { this.bort(ws); try { ws.close(1008, 'Stängt'); } catch (e) {} continue; }
      const namn = this.visat(b); if (namn !== b.namn) { b.namn = namn; this.minns(ws, b); this.beratta(ws, b, true); }
    }
    this.snart(TAKT);
  }
  // Något har ändrats för en spelare i registret: visar rätt namn för de andra, och kopplar bort den som är stängd. p = null: borttagen.
  // Spelaren kan vara i vilken värld som helst, så de som är vakna får också veta
  spelarenAndrad(nr, p, nu) {
    const a = { borta: !p, stangd: !!(p && p.admin.stangd > nu), dold: !!(p && p.admin.dold), gavor: p ? this.reg.attGe(p) : [] };
    this.tillSpelaren(nr, a); this.tillVarldarna(v => v.tillSpelaren(nr, a));
  }
  tillSpelaren(nr, { borta, stangd, dold, gavor }) {
    for (const [ws, b] of [...this.batar]) {
      if (b.nr !== nr) continue;
      if (stangd) { this.bort(ws); try { ws.close(1008, 'Stängt'); } catch (e) {} continue; }
      b.dold = dold; if (borta) b.nr = 0;
      const namn = this.visat(b); if (namn !== b.namn) { b.namn = namn; this.beratta(ws, b, true); }
      this.minns(ws, b);
    }
    this.geTill(nr, gavor);
  }

  // ---------------- larmet: nästa film, och det som ska tas bort ----------------
  // Nästa gång objektet behöver vakna av sig självt: för nästa film om någon är inne, och i Norden för adressen till någon som är bortkopplad eller en
  // spelare som inte har varit inne på länge. Finns inget sådant finns inget larm, och då kostar världen ingenting.
  async stallKlockan() {
    const nu = Date.now(), nar = []; if (this.film) nar.push(this.film.slut - FORE);
    if (this.hemma) { nar.push(...this.val.stangda.map(s => s.till + 1000)); const sista = this.reg ? this.reg.stada(nu) : null; if (sista) nar.push(sista + 6e4); }
    const nasta = nar.length ? Math.max(nu + 1000, Math.min(...nar)) : 0; if (nasta === this.larm) return;      // varje nytt larm räknas som en skriven rad
    this.larm = nasta; if (nasta) await this.ctx.storage.setAlarm(nasta); else await this.ctx.storage.deleteAlarm();
  }
  async alarm() {
    const nu = Date.now(); this.larm = null;
    if (this.hemma && stada(this.val, nu)) await this.ctx.storage.put('skotsel', this.val);
    this.gallra(nu); this.seTill(nu);
    await this.stallKlockan(); await this.hunnit();
  }

  // ---------------- bottarna ----------------
  // Till dashboarden: bottarna som de är just nu, eller null när ingen riktig spelare är inne
  get bottar() { const nu = Date.now(); this.seTill(nu); return this.film ? this.film.vid(nu) : null; }
  // Ser till att det finns film en stund framåt när någon riktig spelare är inne, och skickar den. ny = spelaren som just kom, som får allt i valkommen().
  // Går något fel med bottarna syns de riktiga spelarna ändå.
  seTill(nu, ny = null) {
    if (this.utanBottar || !this.nagonInne()) return;
    try {
      let nya, hel = false;
      if (this.film) nya = this.film.fortsatt(nu);
      else { const skickat = this.bottarSparade && this.bottarSparade.film ? this.bottarSparade.film.till : 0; this.film = new Filmare(this.bottarSparade, nu, this.val, this.V); hel = !this.film.mitt; nya = this.film.filmer.filter(f => hel || f.till > skickat); }
      if (!nya.length) return;
      const tittar = this.nya().filter(([, b]) => b !== ny); if (hel) this.skickaFilm(tittar, nu); else for (const f of nya) this.skickaFilm(tittar, nu, f);
      if (nu - this.film.radT > SPARA_BOTTAR) this.skrivBottlogg(nu); this.sparaFilmen(); this.bakom(this.stallKlockan());
    } catch (e) { console.error(e); this.film = null; this.utanBottar = true; }
  }
  // det som har hänt bland bottarna, till registret. Läget måste sparas efteråt, annars skrivs samma sak en gång till när objektet har sovit
  skrivBottlogg(nu) { const rader = this.film.hamtaRader(nu); if (rader.length) this.bakom(this.tillNorden('bottlogg', rader, nu)); }
  sparaFilmen() { this.bottarSparade = this.film.spara(); this.bakom(this.ctx.storage.put('bottar', structuredClone(this.bottarSparade))); }
  // Den sista har gått: bottarna sparas där de är. Ger det som Norden ska veta, eller null om de inte var igång
  stanna(nu) {
    if (!this.film && !(this.bottarSparade && this.bottarSparade.film)) return null;
    try {
      const { sparat, rader } = (this.film || new Filmare(this.bottarSparade, nu, this.val, this.V)).sista(nu); this.film = null; this.bottarSparade = sparat;
      this.bakom(this.ctx.storage.put('bottar', structuredClone(sparat))); return { rader, ...this.antalen() };
    } catch (e) { console.error(e); this.film = null; this.utanBottar = true; return { rader: [], ...this.antalen() }; }
  }
  // Det som händer bland bottarna skrivs ner i dagboken som spelare 0: vilka som kommer och går, nya levlar och båtar. Sparas några gånger i timmen.
  bottlogg(rader, nu) {
    if (!this.reg || !rader.length) return;
    try { let t = 0; for (const r of rader) r[0] = t = Math.max(t + 1, r[0]); this.reg.dagbok.spara(0, rader, nu, nu - 30 * 864e5); } catch (e) { console.error(e); }
  }
  // Filmen till de nya spelen. film = nästa del till dem som redan tittar, annars allt från och med nu
  skickaFilm(alla, nu, film = null) {
    if (!this.film || !alla.length) return;
    const { fran, borjan, rader, nya } = film ? { ...film, borjan: [] } : this.film.resten(nu);
    const m = JSON.stringify({ film: packa(borjan, rader, fran), allt: film ? 0 : 1, klocka: nu, fran: fran - nu, nya: nya.map(p => [...platsrad(p, p.fran), Math.round(p.fran - nu)]) });
    for (const [ws] of alla) try { ws.send(m); } catch (e) {}
  }

  // Guld- och diamantplatserna just nu, och när nästa dyker upp. finns kan ha med någon vars tid nyss har gått ut (till).
  platserna(nu) {
    if (!this.platser || nu >= this.platser.nasta) this.platser = platserNu(nu, this.val.egnaPlatser, this.val.egnaKuster, this.V);
    return this.platser;
  }
  // Berättar om guld- och diamantplatserna: alla på hela kartan för den som är ny, sedan bara de som har dykt upp (de nya spelen får dem i filmen)
  skickaPlatser(alla, nu) {
    if (!alla.length) return;
    try {
      const { finns, nasta } = this.platserna(nu);
      for (const [ws, b] of alla) {
        const nya = finns.filter(p => p.till > nu && (!b.platsT || p.fran > b.platsT));
        if (!b.platsT || nya.length || nu - b.platsHord >= HOR_AV) { b.platsHord = nu; sag(ws, { platser: nya.map(p => platsrad(p, nu)), allt: b.platsT ? 0 : 1, klocka: nu }); }
        b.platsT = nu;
      }
      this.snart(Math.max(TAKT, Math.min(nasta - nu, HOR_AV)));
    } catch (e) { console.error(e); }             // båtarna syns ändå, och spelet gör egna platser när det inte hör något
  }

  // Liveeventen som Melvin har startat för alla: [id, sort, procent, syns (1 | 0), börjar om (s), slutar om (s, null = tills vidare)],
  // och sist { boss, niva, omrade } om det är en boss. Bara de som gäller i den här världen.
  // Spelet räknar själv ut när de börjar och slutar.
  skickaEvent(alla, nu) {
    for (const [ws, b] of alla) {
      if (b.eventT) continue; b.eventT = nu;
      sag(ws, { event: eventI(this.val, this.V).filter(e => (e.slut === null || e.slut > nu) && (e.typ !== 'boss' || bossFinns(e.boss, this.V))).map(e => [e.id, e.typ, e.procent, e.visa ? 1 : 0, Math.round((e.start - nu) / 1000), e.slut === null ? null : Math.round((e.slut - nu) / 1000), ...(e.boss ? [bossdel(e)] : [])]) });
    }
  }

  // Kustområdena som Melvin har lagt ut: hela listan, också när den är tom, så att ett som är borttaget försvinner
  skickaKuster(alla, nu) {
    for (const [ws, b] of alla) {
      if (b.kustT) continue; b.kustT = nu;
      sag(ws, { kuster: this.val.egnaKuster.filter(x => x.till > nu).map(x => [x.id, x.sort, x.o, x.str, x.antal, Math.round((x.till - nu) / 1000)]) });
    }
  }

  // Klockan: berättar för varje äldre spel vad som har ändrats bland de närmaste båtarna. Är det trångt får de nya spelen också beskeden om spelarna härifrån
  skicka() {
    const nu = Date.now(), alla = [];
    let farMot = false; this.gallra(nu);
    for (const [ws, b] of this.batar) {
      if (!b.t) continue;
      // var båten är nu, om den har fortsatt rakt fram
      const s = Math.min(GISSA_MAX, (nu - b.t) / 1000) * b.v;
      b.nx = heltal(b.x + Math.cos(b.h) * s, 0, this.V.B); b.ny = heltal(b.y + Math.sin(b.h) * s, 0, this.V.H);
      if (b.v && nu - b.t < GISSA_MAX * 1000) farMot = true;
      alla.push([ws, b]);
    }
    const aldre = alla.filter(([, b]) => !b.v2); this.seTill(nu);
    const bottar = this.film && aldre.length ? this.film.visa(nu) : []; let nagonNara = false;
    for (const [ws, jag] of alla) {
      if (this.direkt(jag)) continue;
      const forr = jag.ser, nara = [];
      const kolla = (b, extra) => {
        const d = Math.hypot(b.nx - jag.nx, b.ny - jag.ny);
        if (d < NARA || (d < BORTA && forr && forr.has(b.id))) nara.push([d + extra, b]);
        return d < BORTA;
      };
      for (const [, b] of alla) if (b !== jag) kolla(b, 0);
      if (!jag.v2) for (const b of bottar) if (kolla(b, 1e6)) nagonNara = true;      // är det trångt går riktiga spelare före
      if (nara.length > MAX_BATAR) { nara.sort((a, b) => a[0] - b[0]); nara.length = MAX_BATAR; }
      const ser = new Set(), nytt = [];
      for (const [, b] of nara) {
        ser.add(b.id);
        const okand = !forr || !forr.has(b.id) || b.nyttNamn;
        if (b.andrad || okand) nytt.push([b.id, b.nx, b.ny, b.h, b.v, b.f, b.bat, ...(okand && b.namn ? [b.namn, b.level, ...(b.stil ? [0, b.stil] : [])] : [])]);
      }
      const borta = forr ? [...forr].filter(id => !ser.has(id)) : [];
      jag.ser = ser;
      if (!forr || nytt.length || borta.length) sag(ws, [forr ? 0 : 1, nytt, borta]);
    }
    for (const [, b] of alla) b.andrad = b.nyttNamn = false;
    for (const b of bottar) b.andrad = b.nyttNamn = false;
    this.skickaPlatser(aldre, nu); this.skickaEvent(aldre, nu); this.skickaKuster(aldre, nu);
    if (bottar.length) this.snart(nagonNara ? TAKT : TAKT_BOTTAR);
    if (farMot && alla.length > 1) this.snart(TAKT_FARD);
  }
}
// en guld- eller diamantplats i ett meddelande. t = tiden som sekunderna räknas från
const platsrad = (p, t) => [p.id, p.typ, p.x, p.y, p.antal, Math.round((p.till - t) / 1000), p.o, p.str];
