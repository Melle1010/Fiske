// ================= FISKE ONLINE =================
// Skickar vidare var spelarnas båtar är, så att de ser varandra. Inget sparas när man slutar spela. En båt är ett slumpat nummer,
// en plats, en riktning, en fart, en båttyp, om gubben fiskar och spelarens namn och level. Spelet klarar sig utan servern
// (prototyp/online.js), så det värsta som kan hända är att de andra båtarna inte syns.
//
// Alla spelare är i samma Durable Object ("världen"). Det är billigast: ett objekt som är vaket dygnet runt använder
// 10 800 GB-s, och gratisnivån är 13 000 per dag. Delar man upp världen i flera objekt kan den gränsen spräckas.
//
// Meddelanden (JSON):
//   spelet -> servern  [x, y, h, v, f, bat]    plats, riktning, fart, f = 0 åker/sitter, ±1 fiskar, ±2 drillar (tecknet = sida)
//                      [namn, level]            när man ansluter och när något av dem ändras
//   servern -> spelet  [allt, båtar, bort]     allt = 1: listan ersätter allt spelet visste, 0: bara det som ändrats
//                                              båtar = [id, x, y, h, v, f, bat, namn, level], bort = id på båtar som försvann
//                                              (namn och level följer bara med när de är nya för mottagaren)
//   "p" -> "o"                                 livstecken, besvaras av Cloudflare utan att väcka objektet
import { DurableObject } from 'cloudflare:workers';
import { rentNamn } from './namn.js';

const TILLATNA = ['https://melle1010.github.io'];
const LOKALT = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const VARLD_B = 32000, VARLD_H = 22000;
const MAX_SPELARE = 500, MAX_PER_IP = 20;
const MAX_BATAR = 30;             // så många båtar som mest får varje spelare se: de närmaste
const NARA = 5500, BORTA = 6500;  // en båt börjar synas inom NARA och slutar synas utanför BORTA (skärmen visar som mest ungefär 3 800)
const TAKT = 250;                 // ändringar samlas ihop och skickas högst så här ofta (ms)
const TAKT_FARD = 1000;           // åker någon rakt fram räknas det ändå om så här ofta vilka som är nära varandra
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

const heltal = (x, a, b) => Math.round(Math.max(a, Math.min(b, x)));

export class Varld extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'o'));
    // Objektet somnar när ingen rör sig och tappar då sitt minne; båtarna ligger kvar hos sina anslutningar
    this.batar = new Map();       // ws -> { id, ip, sedan, x, y, h, v, f, bat, t, namn, level, andrad, nyttNamn, ser, kvot, kvotT }
    for (const ws of ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a) this.batar.set(ws, { ...a, andrad: false, nyttNamn: false, ser: null, kvot: TAK, kvotT: 0 });
    }
    this.klocka = 0; this.vidT = 0;
  }

  fetch(req) {
    const ip = req.headers.get('CF-Connecting-IP') || '';
    let samma = 0; for (const b of this.batar.values()) if (b.ip === ip) samma++;
    if (this.batar.size >= MAX_SPELARE || samma >= MAX_PER_IP) return new Response('Fullt', { status: 503 });
    const { 0: klient, 1: ws } = new WebSocketPair();
    this.ctx.acceptWebSocket(ws);
    // båten syns först när spelet har berättat var den är (t = 0 tills dess)
    const b = { id: crypto.getRandomValues(new Uint32Array(1))[0].toString(36), ip, sedan: Date.now(), x: 0, y: 0, h: 0, v: 0, f: 0, bat: '', t: 0, namn: '', level: 0, andrad: false, nyttNamn: false, ser: null, kvot: TAK, kvotT: 0 };
    this.batar.set(ws, b); this.minns(ws, b);
    return new Response(null, { status: 101, webSocket: klient });
  }

  minns(ws, b) { ws.serializeAttachment({ id: b.id, ip: b.ip, sedan: b.sedan, x: b.x, y: b.y, h: b.h, v: b.v, f: b.f, bat: b.bat, t: b.t, namn: b.namn, level: b.level }); }

  webSocketMessage(ws, text) {
    const b = this.batar.get(ws), nu = Date.now();
    if (!b) return;
    b.kvot = Math.min(TAK, b.kvot + (nu - b.kvotT) / 1000 * PER_SEK); b.kvotT = nu;
    if (--b.kvot < 0) { if (b.kvot < -100) { this.bort(ws); ws.close(1008, 'För mycket'); } return; }
    let m; try { m = typeof text === 'string' && text.length < 200 ? JSON.parse(text) : null; } catch (e) { m = null; }
    if (Array.isArray(m) && m.length === 2) {
      const namn = rentNamn(m[0]), level = Number.isFinite(m[1]) ? heltal(m[1], 1, 999) : 1;
      if (namn === b.namn && level === b.level) return;
      b.namn = namn; b.level = level; b.nyttNamn = true;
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
  bort(ws) { if (this.batar.delete(ws)) this.snart(TAKT); }

  snart(ms) {
    const vid = Date.now() + ms;
    if (this.klocka) { if (vid >= this.vidT) return; clearTimeout(this.klocka); }
    this.vidT = vid;
    this.klocka = setTimeout(() => { this.klocka = 0; this.skicka(); }, ms);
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
    for (const [ws, jag] of alla) {
      const forr = jag.ser, nara = [];
      for (const [, b] of alla) {
        if (b === jag) continue;
        const d = Math.hypot(b.nx - jag.nx, b.ny - jag.ny);
        if (d < NARA || (d < BORTA && forr && forr.has(b.id))) nara.push([d, b]);
      }
      if (nara.length > MAX_BATAR) { nara.sort((a, b) => a[0] - b[0]); nara.length = MAX_BATAR; }
      const ser = new Set(), nytt = [];
      for (const [, b] of nara) {
        ser.add(b.id);
        const okand = !forr || !forr.has(b.id) || b.nyttNamn;
        if (b.andrad || okand) nytt.push([b.id, b.nx, b.ny, b.h, b.v, b.f, b.bat, ...(okand && b.namn ? [b.namn, b.level] : [])]);
      }
      const borta = forr ? [...forr].filter(id => !ser.has(id)) : [];
      jag.ser = ser;
      if (!forr || nytt.length || borta.length) { try { ws.send(JSON.stringify([forr ? 0 : 1, nytt, borta])); } catch (e) {} }
    }
    for (const [, b] of alla) b.andrad = b.nyttNamn = false;
    if (farMot && alla.length > 1) this.snart(TAKT_FARD);
  }
}
