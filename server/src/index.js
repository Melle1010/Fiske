// ================= FISKE ONLINE =================
// Skickar vidare var spelarnas båtar är, så att de ser varandra, och sparar hur långt varje spelare har kommit till Melvins
// dashboard (register.js). En båt är ett slumpat nummer,
// en plats, en riktning, en fart, en båttyp, om gubben fiskar och spelarens namn och level. Spelet klarar sig utan servern
// (prototyp/online.js), så det värsta som kan hända är att de andra båtarna inte syns.
//
// Alla spelare är i samma Durable Object ("världen"). Det är billigast: ett objekt som är vaket dygnet runt använder
// 10 800 GB-s, och gratisnivån är 13 000 per dag. Delar man upp världen i flera objekt kan den gränsen spräckas.
//
// Guld- och diamantplatserna (platser.js) är samma för alla och räknas ut ur klockan, så de sparas inte heller.
//
// Tio bottar (bottar.js) åker och fiskar medan minst en riktig spelare är inne. De räknas inte som spelare och kostar inga anrop.
//
// Meddelanden (JSON):
//   spelet -> servern  [x, y, h, v, f, bat]    plats, riktning, fart, f = 0 åker/sitter, ±1 fiskar, ±2 drillar (tecknet = sida)
//                      [namn, level, stil]      när man ansluter och när något av dem ändras. stil = båtens utseende (kod() i prototyp/batstil.js),
//                                              '' = den vanliga båten. Äldre versioner av spelet skickar ingen
//                      {jag}                    hur långt man har kommit (gavor.js), visas bara i dashboarden
//                      {fatt: [id]}             gåvor från dashboarden som har kommit fram
//                      {dagbok: [rad]}          det som har hänt i spelet (dagbok.js)
//   servern -> spelet  [allt, båtar, bort]     allt = 1: listan ersätter allt spelet visste, 0: bara det som ändrats
//                                              båtar = [id, x, y, h, v, f, bat, namn, level, bott, stil], bort = id på båtar som försvann
//                                              (namn och resten följer bara med när de är nya för mottagaren, bott = 1 för bottarna. Saknas stil är båten vanlig)
//                      {platser, allt, klocka} guld- och diamantplatserna: [id, typ, x, y, antal, sekunder kvar, sjö, sträcka]. allt = 1: hela kartan (när man
//                                              ansluter), 0: de som just dök upp. Spelet tar själv bort dem när tiden är slut.
//                      {kuster: […]}            kustområdena som Melvin har lagt ut: [id, sort, sjö, sträcka, antal, sekunder kvar], när man ansluter och när
//                                              något har ändrats. De andra räknar spelet ut själv (prototyp/kuster.js).
//                      {event: […]}             liveeventen för alla (eventFor nedan), när man ansluter och när något har ändrats
//                      {gava: [{id, typ, …}]}   gåvor från dashboarden (register.js)
//                      {dagbok: t}              raderna till och med tiden t är sparade
//   "p" -> "o"                                 livstecken, besvaras av Cloudflare utan att väcka objektet
import { DurableObject, WorkflowEntrypoint } from 'cloudflare:workers';
import { rentNamn } from './namn.js';
import { Bottar } from './bottar.js';
import { platserNu } from './platser.js';
import { bossarna } from './bossar.js';
import { Register, bossdel, STIL } from './register.js';
import { skotsel, tomt, visatNamn, natet, arStangd, stada } from './skotsel.js';

const TILLATNA = ['https://melle1010.github.io'];
const LOKALT = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const VARLD_B = 32000, VARLD_H = 22000;
const MAX_SPELARE = 500, MAX_PER_IP = 20;
const MAX_BATAR = 30;             // så många båtar som mest får varje spelare se: de närmaste
const NARA = 5500, BORTA = 6500;  // en båt börjar synas inom NARA och slutar synas utanför BORTA (skärmen visar som mest ungefär 3 800)
const TAKT = 250;                 // ändringar samlas ihop och skickas högst så här ofta (ms)
const TAKT_FARD = 1000;           // åker någon rakt fram räknas det ändå om så här ofta vilka som är nära varandra
const HOR_AV = 120e3;              // så ofta hör spelet minst något om guld- och diamantplatserna. Efter fem tysta minuter gör det egna (platser.js)
const TAKT_BOTTAR = 2000;         // så ofta räknas bottarna fram när ingen är nära dem
const SPARA_BOTTAR = 300000;      // hur långt bottarna har kommit sparas så här ofta, och när den sista spelaren går
const GISSA_MAX = 6;              // sekunder en båt räknas framåt utan nya besked
const TYST_MAX = 90000;           // inga livstecken på så här länge: telefonen är borta
const TAK = 20, PER_SEK = 5;      // högst 20 meddelanden i en klump och 5 per sekund i längden

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get('Origin') || '';
    if (url.pathname !== '/v1') return new Response('Fiske online', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket behövs', { status: 426 });
    if (!TILLATNA.includes(origin) && !LOKALT.test(origin)) return new Response('Nej', { status: 403 });
    // västra Europa, nära spelarna (annars hamnar världen där den som råkade ansluta först var)
    return env.VARLD.getByName('varld-1', { locationHint: 'weur' }).fetch(req);
  },
};

// Vägen in för Melvins dashboard, se skotsel.js. Går bara att starta från hans Cloudflare-konto.
export class Skotsel extends WorkflowEntrypoint {
  run(event, step) {
    const k = typeof event.payload === 'string' ? JSON.parse(event.payload) : event.payload;
    // bara ett försök: hellre ett fel i dashboarden än att något görs två gånger
    return step.do('skotsel', { retries: { limit: 0, delay: 0 }, timeout: '20 seconds' }, () => this.env.VARLD.getByName('varld-1', { locationHint: 'weur' }).skotsel(k));
  }
}

const heltal = (x, a, b) => Math.round(Math.max(a, Math.min(b, x)));

export class Varld extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'o'));
    // Objektet somnar när ingen rör sig och tappar då sitt minne; båtarna ligger kvar hos sina anslutningar
    this.batar = new Map();       // ws -> { id, ip, sedan, x, y, h, v, f, bat, t, namn, eget, level, stil, andrad, nyttNamn, ser, kvot, kvotT, platsT, platsHord, nr, dold }
                                  // nr och dold: spelarens nummer i registret, och om Melvin alltid visar hen som Fiskare. 0 = äldre version av spelet
                                  // eget = spelarens namn, namn = det som visas för andra ("Fiskare" om Melvin har dolt det)
    for (const ws of ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a) this.batar.set(ws, { ...a, andrad: false, nyttNamn: false, ser: null, kvot: TAK, kvotT: 0 });
    }
    this.klocka = 0; this.vidT = 0; this.app = null;      // app: spelets senaste version, se hamtaApp
    this.bottar = null; this.bottarSparade = null; this.sparT = 0;   // bottar: bara medan någon riktig spelare är inne
    this.bottSedda = null; this.bottRader = [];      // till dagboken, se omBottarna
    this.utanBottar = false;
    this.val = tomt(); this.utanVal = false;      // det som är valt i dashboarden (skotsel.js)
    this.platser = null;          // { finns, nasta } från platser.js
    try { this.reg = new Register(ctx.storage.sql); } catch (e) { console.error(e); this.reg = null; }     // båtarna syns även utan registret
    ctx.blockConcurrencyWhile(async () => {
      try { this.bottarSparade = await ctx.storage.get('bottar') || null; }
      catch (e) { console.error(e); this.utanBottar = true; }      // går det inte att läsa ska de inte börja om från början
      try { this.val = { ...tomt(), ...await ctx.storage.get('skotsel') }; }
      catch (e) { console.error(e); this.utanVal = true; }          // och då ska inget heller skrivas över
      for (const b of this.batar.values()) { b.eget ??= b.namn; b.namn = visatNamn(this.val, b.eget, b.dold); }
      this.stallKlockan().catch(e => console.error(e));
    });
  }

  fetch(req) {
    const ip = req.headers.get('CF-Connecting-IP') || '';
    if (arStangd(this.val, ip, Date.now())) return new Response('Stängt', { status: 403 });      // spelet fortsätter som single player
    let samma = 0; for (const b of this.batar.values()) if (b.ip === ip) samma++;
    if (this.batar.size >= MAX_SPELARE || samma >= MAX_PER_IP) return new Response('Fullt', { status: 503 });
    const { 0: klient, 1: ws } = new WebSocketPair();
    this.ctx.acceptWebSocket(ws);
    // båten syns först när spelet har berättat var den är (t = 0 tills dess)
    const b = { id: crypto.getRandomValues(new Uint32Array(1))[0].toString(36), ip, sedan: Date.now(), x: 0, y: 0, h: 0, v: 0, f: 0, bat: '', t: 0, namn: '', eget: '', level: 0, stil: '', nr: 0, dold: false, andrad: false, nyttNamn: false, ser: null, kvot: TAK, kvotT: 0 };
    this.batar.set(ws, b); this.minns(ws, b);
    return new Response(null, { status: 101, webSocket: klient });
  }

  minns(ws, b) { ws.serializeAttachment({ id: b.id, ip: b.ip, sedan: b.sedan, x: b.x, y: b.y, h: b.h, v: b.v, f: b.f, bat: b.bat, t: b.t, namn: b.namn, eget: b.eget, level: b.level, stil: b.stil, nr: b.nr, dold: b.dold }); }

  webSocketMessage(ws, text) {
    const b = this.batar.get(ws), nu = Date.now();
    if (!b) return;
    b.kvot = Math.min(TAK, b.kvot + (nu - b.kvotT) / 1000 * PER_SEK); b.kvotT = nu;
    if (--b.kvot < 0) { if (b.kvot < -100) { this.bort(ws); ws.close(1008, 'För mycket'); } return; }
    let m; try { m = typeof text === 'string' && text.length < (text.startsWith('{') ? 24000 : 400) ? JSON.parse(text) : null; } catch (e) { m = null; }
    if (m && !Array.isArray(m)) { try { this.omSpelaren(ws, b, m, nu); } catch (e) { console.error(e); } return; }
    if (Array.isArray(m) && (m.length === 2 || m.length === 3)) {
      const namn = rentNamn(m[0]), level = Number.isFinite(m[1]) ? heltal(m[1], 1, 999) : 1, stil = typeof m[2] === 'string' && STIL.test(m[2]) ? m[2] : '';
      if (namn === b.eget && level === b.level && stil === (b.stil || '')) return;
      b.eget = namn; b.namn = visatNamn(this.val, namn, b.dold); b.level = level; b.stil = stil; b.nyttNamn = true;
      this.minns(ws, b); this.snart(TAKT);
      return;
    }
    if (!Array.isArray(m) || m.length !== 6 || !m.slice(0, 5).every(Number.isFinite) || typeof m[5] !== 'string' || !/^[a-z0-9_-]{1,16}$/.test(m[5])) return;
    b.x = heltal(m[0], 0, VARLD_B); b.y = heltal(m[1], 0, VARLD_H);
    b.h = Math.round(Math.atan2(Math.sin(m[2]), Math.cos(m[2])) * 100) / 100;
    b.v = heltal(m[3], 0, 1200); b.f = heltal(m[4], -2, 2); b.bat = m[5]; b.t = nu; b.andrad = true;
    this.minns(ws, b);
    this.snart(TAKT);
  }

  webSocketClose(ws, kod) { this.bort(ws); try { ws.close(kod >= 3000 || kod === 1000 ? kod : 1000); } catch (e) {} }
  webSocketError(ws) { this.bort(ws); }
  bort(ws) {
    const b = this.batar.get(ws); if (!b) return;
    this.batar.delete(ws); this.snart(TAKT);
    if (b.nr && this.reg) try { this.reg.gick(b.nr, [b.x, b.y], Date.now()); } catch (e) { console.error(e); }
  }

  // Hur långt spelaren har kommit, och svar på gåvor (prototyp/gavor.js)
  omSpelaren(ws, b, m, nu) {
    if (!this.reg) return;
    if (m.fatt && b.nr) this.reg.fatt(b.nr, m.fatt, nu);
    if (m.dagbok && b.nr) { const t = this.reg.handelser(b.nr, m.dagbok, nu); if (t) try { ws.send(JSON.stringify({ dagbok: t })); } catch (e) {} }
    if (!m.jag) return;
    const p = this.reg.rapport(m.jag, natet(b.ip), [b.x, b.y], nu); if (!p) return;
    if (p.admin.stangd > nu) { this.bort(ws); ws.close(1008, 'Stängt'); return; }       // spelet fortsätter som single player
    const forst = b.nr !== p.nr, dold = !!p.admin.dold;
    if (forst || dold !== b.dold) { b.nr = p.nr; b.dold = dold; const namn = visatNamn(this.val, b.eget, dold); if (namn !== b.namn) { b.namn = namn; b.nyttNamn = true; this.snart(TAKT); } this.minns(ws, b); }
    if (forst) { this.reg.kom(p, nu); this.geTill(p.nr); }
  }
  // skickar gåvorna som väntar, om spelaren är inne. De ligger kvar tills spelet har svarat, och samma gåva två gånger gör inget.
  geTill(nr) {
    const p = this.reg.hamta(nr), [ws] = [...this.batar].filter(([, b]) => b.nr === nr).sort((a, b) => b[1].sedan - a[1].sedan)[0] || [];
    const lista = p && ws ? this.reg.attGe(p) : []; if (lista.length) try { ws.send(JSON.stringify({ gava: lista })); } catch (e) {}
  }

  snart(ms) {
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
  async taIBruk({ val, sparade, forst, sist }, stang, nu) {
    await this.ctx.storage.put(sparade ? { skotsel: val, bottar: sparade } : { skotsel: val });
    // egna guld- eller diamantplatser eller kustområden har lagts ut eller tagits bort: alla får hela listan med platser igen
    const andrad = k => JSON.stringify(val[k]) !== JSON.stringify(this.val[k]);
    if (andrad('egnaPlatser') || andrad('egnaKuster')) { this.platser = null; for (const b of this.batar.values()) b.platsT = 0; }
    if (andrad('event')) for (const b of this.batar.values()) b.eventT = 0;
    if (andrad('egnaKuster')) for (const b of this.batar.values()) b.kustT = 0;
    this.val = val; if (sparade) this.bottarSparade = sparade;
    if (this.bottar) this.bottar = new Bottar(structuredClone(sparade), nu, val, forst, sist);
    await this.stallKlockan();
    for (const [ws, b] of this.batar) {
      if (b.id === stang) { this.batar.delete(ws); try { ws.close(1008, 'Stängt'); } catch (e) {} continue; }
      const namn = visatNamn(val, b.eget, b.dold); if (namn !== b.namn) { b.namn = namn; b.nyttNamn = true; this.minns(ws, b); }
    }
    this.snart(TAKT);
  }
  // Något har ändrats för en spelare i registret: visar rätt namn för de andra, och kopplar bort den som är stängd. p = null: borttagen
  spelarenAndrad(nr, p, nu) {
    for (const [ws, b] of [...this.batar]) {
      if (b.nr !== nr) continue;
      if (p && p.admin.stangd > nu) { this.bort(ws); try { ws.close(1008, 'Stängt'); } catch (e) {} continue; }
      b.dold = !!(p && p.admin.dold); if (!p) b.nr = 0;
      const namn = visatNamn(this.val, b.eget, b.dold); if (namn !== b.namn) { b.namn = namn; b.nyttNamn = true; }
      this.minns(ws, b);
    }
    if (p) this.geTill(nr);
    this.snart(TAKT);
  }
  // Nästa gång något ska tas bort: adressen till någon som är bortkopplad, eller en spelare som inte har varit inne på länge
  async stallKlockan() {
    const nar = this.val.stangda.map(s => s.till + 1000), sista = this.reg ? this.reg.stada(Date.now()) : null; if (sista) nar.push(sista + 6e4);
    if (nar.length) await this.ctx.storage.setAlarm(Math.max(Date.now() + 1000, Math.min(...nar)));
  }
  async alarm() {
    if (stada(this.val, Date.now())) await this.ctx.storage.put('skotsel', this.val);
    await this.stallKlockan();
  }

  // Bottarna fram till nu, eller inga alls när ingen riktig spelare är inne. Går något fel där syns de riktiga spelarna ändå.
  bottarna(nagonInne, nu) {
    try {
      if (this.utanBottar || (!nagonInne && !this.bottar)) return [];
      if (!this.bottar) { this.bottar = new Bottar(this.bottarSparade, nu, this.val); this.sparT = 0; }
      const lista = this.bottar.stega(nu, this.platserna(nu).finns, bossarna(nu, this.val.event)); this.omBottarna(lista, nu, nagonInne);
      if (!nagonInne || nu - this.sparT > SPARA_BOTTAR) {
        this.sparT = nu; this.bottarSparade = structuredClone(this.bottar.spara());
        this.ctx.storage.put('bottar', this.bottarSparade).catch(e => console.error(e));
      }
      if (nagonInne) return lista;
      this.bottar = null;
    } catch (e) { console.error(e); this.bottar = null; this.utanBottar = true; }
    return [];
  }

  // Det som händer bland bottarna skrivs ner i dagboken som spelare 0: vilka som kommer och går, nya levlar och båtar. Sparas några gånger i timmen.
  omBottarna(inne, nu, nagonInne) {
    if (!this.reg) return;
    const nya = new Map(inne.map(b => [b.id, [b.level, b.sim.bat]])), forr = this.bottSedda, skriv = (sort, ...data) => this.bottRader.push([nu, sort, data, 0, 0, 0, 0, 0]);
    if (!forr) { if (nagonInne) skriv('bottvakna', nya.size); }
    else {
      for (const [id, [level, bat]] of nya) { const f = forr.get(id); if (!f) skriv('bottin', id, level); else { if (level > f[0]) skriv('bottlevel', id, level); if (bat !== f[1]) skriv('bottbat', id, bat); } }
      for (const id of forr.keys()) if (!nya.has(id)) skriv('bottut', id);
    }
    this.bottSedda = nagonInne ? nya : null; if (!nagonInne) skriv('bottsomna');
    if (this.bottRader.length && (!nagonInne || nu - (this.bottRaderT || 0) > SPARA_BOTTAR)) {
      this.bottRaderT = nu; const rader = this.bottRader; this.bottRader = [];
      try { let t = 0; for (const r of rader) r[0] = t = Math.max(t + 1, r[0]); this.reg.dagbok.spara(0, rader, nu, nu - 30 * 864e5); } catch (e) { console.error(e); }
    }
  }

  // Guld- och diamantplatserna just nu, och när nästa dyker upp. finns kan ha med någon vars tid nyss har gått ut (till).
  platserna(nu) {
    if (!this.platser || nu >= this.platser.nasta) this.platser = platserNu(nu, this.val.egnaPlatser, this.val.egnaKuster);
    return this.platser;
  }
  // Berättar om guld- och diamantplatserna: alla på hela kartan för den som är ny, sedan bara de som har dykt upp
  skickaPlatser(alla, nu) {
    if (!alla.length) return;
    try {
      const { finns, nasta } = this.platserna(nu);
      for (const [ws, b] of alla) {
        const nya = finns.filter(p => p.till > nu && (!b.platsT || p.fran > b.platsT));
        if (!b.platsT || nya.length || nu - b.platsHord >= HOR_AV) { b.platsHord = nu; try { ws.send(JSON.stringify({ platser: nya.map(p => [p.id, p.typ, p.x, p.y, p.antal, Math.round((p.till - nu) / 1000), p.o, p.str]), allt: b.platsT ? 0 : 1, klocka: nu })); } catch (e) {} }
        b.platsT = nu;
      }
      this.snart(Math.max(TAKT, Math.min(nasta - nu, HOR_AV)));
    } catch (e) { console.error(e); }             // båtarna syns ändå, och spelet gör egna platser när det inte hör något
  }

  // Liveeventen som Melvin har startat för alla: [id, sort, procent, syns (1 | 0), börjar om (s), slutar om (s, null = tills vidare)],
  // och sist { boss, niva, omrade } om det är en boss.
  // Spelet räknar själv ut när de börjar och slutar.
  skickaEvent(alla, nu) {
    for (const [ws, b] of alla) {
      if (b.eventT) continue; b.eventT = nu;
      try { ws.send(JSON.stringify({ event: this.val.event.filter(e => e.slut === null || e.slut > nu).map(e => [e.id, e.typ, e.procent, e.visa ? 1 : 0, Math.round((e.start - nu) / 1000), e.slut === null ? null : Math.round((e.slut - nu) / 1000), ...(e.boss ? [bossdel(e)] : [])]) })); } catch (e) {}
    }
  }

  // Kustområdena som Melvin har lagt ut: hela listan, också när den är tom, så att ett som är borttaget försvinner
  skickaKuster(alla, nu) {
    for (const [ws, b] of alla) {
      if (b.kustT) continue; b.kustT = nu;
      try { ws.send(JSON.stringify({ kuster: this.val.egnaKuster.filter(x => x.till > nu).map(x => [x.id, x.sort, x.o, x.str, x.antal, Math.round((x.till - nu) / 1000)]) })); } catch (e) {}
    }
  }

  // Berättar för varje spelare vad som har ändrats bland de närmaste båtarna
  skicka() {
    const nu = Date.now(), alla = [];
    let farMot = false;
    for (const [ws, b] of this.batar) {
      const liv = this.ctx.getWebSocketAutoResponseTimestamp(ws);
      if (nu - Math.max(b.sedan, b.t, liv ? liv.getTime() : 0) > TYST_MAX) { this.batar.delete(ws); try { ws.close(1001, 'Tyst'); } catch (e) {} continue; }
      if (!b.t) continue;
      // var båten är nu, om den har fortsatt rakt fram
      const s = Math.min(GISSA_MAX, (nu - b.t) / 1000) * b.v;
      b.nx = heltal(b.x + Math.cos(b.h) * s, 0, VARLD_B); b.ny = heltal(b.y + Math.sin(b.h) * s, 0, VARLD_H);
      if (b.v && nu - b.t < GISSA_MAX * 1000) farMot = true;
      alla.push([ws, b]);
    }
    const bottar = this.bottarna(alla.length > 0, nu); let nagonNara = false;
    for (const [ws, jag] of alla) {
      const forr = jag.ser, nara = [];
      const kolla = (b, extra) => {
        const d = Math.hypot(b.nx - jag.nx, b.ny - jag.ny);
        if (d < NARA || (d < BORTA && forr && forr.has(b.id))) nara.push([d + extra, b]);
        return d < BORTA;
      };
      for (const [, b] of alla) if (b !== jag) kolla(b, 0);
      for (const b of bottar) if (kolla(b, 1e6)) nagonNara = true;      // är det trångt går riktiga spelare före
      if (nara.length > MAX_BATAR) { nara.sort((a, b) => a[0] - b[0]); nara.length = MAX_BATAR; }
      const ser = new Set(), nytt = [];
      for (const [, b] of nara) {
        ser.add(b.id);
        const okand = !forr || !forr.has(b.id) || b.nyttNamn;
        if (b.andrad || okand) nytt.push([b.id, b.nx, b.ny, b.h, b.v, b.f, b.bat, ...(okand && b.namn ? [b.namn, b.level, ...(b.bott || b.stil ? [b.bott ? 1 : 0] : []), ...(b.stil ? [b.stil] : [])] : [])]);
      }
      const borta = forr ? [...forr].filter(id => !ser.has(id)) : [];
      jag.ser = ser;
      if (!forr || nytt.length || borta.length) { try { ws.send(JSON.stringify([forr ? 0 : 1, nytt, borta])); } catch (e) {} }
    }
    for (const [, b] of alla) b.andrad = b.nyttNamn = false;
    for (const b of bottar) b.andrad = b.nyttNamn = false;
    this.skickaPlatser(alla, nu); this.skickaEvent(alla, nu); this.skickaKuster(alla, nu);
    if (bottar.length) this.snart(nagonNara ? TAKT : TAKT_BOTTAR);
    if (farMot && alla.length > 1) this.snart(TAKT_FARD);
  }
}
