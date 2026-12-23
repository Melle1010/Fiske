// Kör hela servern (src/index.js) i node utan Cloudflare, för varldtest.mjs och kostnad.mjs: världarnas objekt, lagringen, larmen, anropen mellan dem och
// spelens anslutningar. Klockan är låtsas, så att en timme går på några sekunder.
//   const S = await server({ somna: true });  const a = await S.anslut({ varld: 'afrika', ip: '1.2.3.4' }); a.sag([x, y, 0, 0, 0, 'traeka']); await S.ga(5000); a.hort
// somna: objekten tappar sitt minne så fort de får, som på riktigt efter några sekunder. Allt måste då gå att läsa tillbaka.
// S.kostar(): vad som skulle ha räknats av gratisnivån. Raderna räknas som Cloudflare gör (jämfört med rowsWritten i wrangler dev): varje ändrad rad, och en till
// för varje index som ändras.
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
registerHooks({
  resolve: (vad, ctx, nasta) => vad === 'cloudflare:workers' ? { url: 'cloudflare:workers', shortCircuit: true } : nasta(vad, ctx),
  load: (url, ctx, nasta) => url === 'cloudflare:workers' ? { format: 'module', shortCircuit: true, source: 'export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }\nexport class WorkflowEntrypoint { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }' } : nasta(url, ctx),
});

// lage = det som S.lage() gav en annan gång: det som då var sparat finns kvar.
export async function server({ somna = false, start = Date.parse('2026-12-23T12:00:00Z'), tyst = false, lage = null } = {}) {
  const riktigt = { nu: Date.now, setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout, Response: globalThis.Response, fetch: globalThis.fetch };
  let nu = start, nr = 0; const klockor = new Map(), objekt = new Map(), igang = new Set(), fel = [];
  Date.now = () => nu;
  globalThis.WebSocketRequestResponsePair = class { constructor(a, b) { this.request = a; this.response = b; } };
  globalThis.Response = class { constructor(text, o = {}) { this.text = text; this.status = o.status || 200; this.webSocket = o.webSocket; } };
  globalThis.fetch = async () => { throw new Error('inget nät'); };
  globalThis.WebSocketPair = class { constructor() { const klient = new Uttag(), server = new Uttag(); klient.andra = server; server.andra = klient; this[0] = klient; this[1] = server; } };
  // ---- en anslutning. Den ena änden är spelets, den andra serverns
  class Uttag {
    oppen = true; bilaga = null; hort = []; tecken = 0; kod = 0;
    send(text) { if (!this.oppen) throw new Error('stängd'); const a = this.andra; a.tecken += text.length; a.hort.push(JSON.parse(text)); if (a.vidText) a.vidText(a.hort.at(-1)); O(this).ut++; O(this).tecken += text.length; }
    serializeAttachment(x) { const t = JSON.stringify(x); if (t.length > 2048) throw new Error('för stor bilaga'); this.bilaga = t; }
    deserializeAttachment() { return this.bilaga && JSON.parse(this.bilaga); }
    close(kod = 1005) { if (!this.oppen) return; this.oppen = this.andra.oppen = false; this.andra.kod = kod; const o = this.objekt; o.uttag.delete(this); }
  }
  const O = ws => ws.objekt.kostar;
  // allt som objektet gör. Det väntas in av lugn(), och tiden som det tar räknas
  const gor = (o, fn) => { const p = (async () => { await o.klar; const t = performance.now(); try { return await fn(o.jag); } finally { o.kostar.ms += performance.now() - t; } })(); igang.add(p); const bort = () => igang.delete(p); p.then(bort, bort); return p; };
  const lugn = async () => { for (let i = 0; i < 3 || igang.size; i++) { await Promise.allSettled([...igang]); await new Promise(r => setImmediate(r)); } if (somna) for (const o of objekt.values()) if (![...klockor.values()].some(k => k.o === o)) o.jag = null; };
  const vakna = o => { if (o.jag) return; o.kostar.vaknat++; o.klar = null; const ctx = o.ctx; nuvarande = o; o.jag = new (['alla', 'nyckel'].includes(o.namn) ? Konton : Varld)(ctx, env); };      // 'alla' = kontona, 'nyckel' = nyckeln till lösenorden (konton.js)
  let nuvarande = null;      // objektet som kör just nu, för klockorna
  globalThis.setTimeout = (fn, ms = 0, ...v) => { const k = { nu: nu + ms, fn: () => fn(...v), o: nuvarande, fran: nu }; klockor.set(++nr, k); return nr; };
  const slack = k => { if (k.o) k.o.kostar.klocka.push([k.fran, Math.min(nu, k.nu)]); };
  globalThis.clearTimeout = id => { const k = klockor.get(id); if (k) { klockor.delete(id); slack(k); } };

  // ---- ett objekt med sin lagring
  function hitta(namn) {
    if (objekt.has(namn)) return objekt.get(namn);
    const o = { namn, kv: new Map(), larm: null, uttag: new Set(), jag: null, klar: null, kostar: { anrop: 0, meddelanden: 0, rader: 0, lasta: 0, ut: 0, tecken: 0, ms: 0, vaknat: 0, klocka: [], larm: 0 } }, db = new DatabaseSync(':memory:');
    const skriv = n => { o.kostar.rader += n; }, index = {}, andrade = () => db.prepare('SELECT total_changes() AS n').get().n; o.db = db;
    const sql = {
      databaseSize: 0, exec(q, ...v) {
        const innan = andrade(), rader = db.prepare(q).all(...v), n = andrade() - innan, tabell = (q.match(/^\s*(?:INSERT(?: OR REPLACE)? INTO|UPDATE|DELETE FROM)\s+(\w+)/i) || [])[1];
        if (tabell && n) { index[tabell] ??= db.prepare('SELECT COUNT(*) AS n FROM pragma_index_list(?) WHERE origin <> \'pk\'').get(tabell).n; skriv(n * (1 + (/^\s*UPDATE/i.test(q) ? Math.min(1, index[tabell]) : index[tabell]))); if (/^\s*INSERT/i.test(q) && ['spelare', 'logg'].includes(tabell)) skriv(n); }      // AUTOINCREMENT räknar i en egen tabell
        o.kostar.lasta += rader.length; const ut = rader.map(r => ({ ...r })); return { toArray: () => ut, one: () => ut[0], [Symbol.iterator]: () => ut[Symbol.iterator]() };
      },
    };
    const storage = {
      sql, get: async k => { o.kostar.lasta++; return o.kv.has(k) ? structuredClone(o.kv.get(k)) : undefined; },
      put: async (k, v) => { for (const [n, x] of typeof k === 'string' ? [[k, v]] : Object.entries(k)) { if (JSON.stringify(x).length > 2e6) throw new Error('för stort'); o.kv.set(n, structuredClone(x)); skriv(1); } },
      delete: async k => { if (o.kv.delete(k)) skriv(1); }, setAlarm: async t => { o.larm = t; skriv(1); }, deleteAlarm: async () => { if (o.larm !== null) skriv(1); o.larm = null; }, getAlarm: async () => o.larm,
    };
    o.ctx = { storage, id: { name: namn }, blockConcurrencyWhile: fn => (o.klar = fn()), setWebSocketAutoResponse() {}, acceptWebSocket: ws => { ws.objekt = ws.andra.objekt = o; o.uttag.add(ws); }, getWebSockets: () => [...o.uttag], getWebSocketAutoResponseTimestamp: ws => ws.livT ? new Date(ws.livT) : null, waitUntil() {} };
    const l = lage && lage[namn]; if (l) { for (const [k, v] of Object.entries(l.kv)) o.kv.set(k, v); o.larm = l.larm; for (const { sql, namn, rader } of l.tabeller) { db.exec(sql); for (const r of rader) db.prepare(`INSERT INTO ${namn} (${Object.keys(r)}) VALUES (${Object.keys(r).map(() => '?')})`).run(...Object.values(r)); } }
    objekt.set(namn, o); return o;
  }
  const kor = (o, fn) => { vakna(o); return gor(o, jag => { nuvarande = o; return fn(jag); }); };
  const kopia = x => x === undefined ? undefined : structuredClone(x);
  const rum = { getByName(namn) { const o = hitta(namn); return new Proxy({}, { get: (_, m) => m === 'then' ? undefined : (...v) => { o.kostar.anrop++; const fran = nuvarande; return kor(o, jag => m === 'fetch' ? jag.fetch(...v) : jag[m](...kopia(v))).then(r => { nuvarande = fran; return m === 'fetch' ? r : kopia(r); }); } }); } }, env = { VARLD: rum, KONTON: rum };
  if (!tyst) { riktigt.fel = console.error; console.error = (...x) => { if (!/ExperimentalWarning|trace-warnings/.test(x[0])) fel.push(x[0]); riktigt.fel(...x); }; }
  const { default: worker, Varld, Skotsel, Konton } = await import('../src/index.js');

  const S = {
    objekt, fel, get nu() { return nu; }, lugn,
    // låter tiden gå: larmen och klockorna går i rätt ordning
    async ga(ms, steg) {
      const till = nu + ms; await lugn();
      for (;;) {
        let vid = till, gor = null;
        for (const [id, k] of klockor) if (k.nu < vid) { vid = k.nu; gor = async () => { klockor.delete(id); slackt(k); await (k.o ? kor(k.o, () => k.fn()) : k.fn()); }; }
        for (const o of objekt.values()) if (o.larm !== null && o.larm < vid) { vid = o.larm; gor = async () => { o.larm = null; o.kostar.larm++; o.kostar.anrop++; await kor(o, jag => jag.alarm()); }; }
        for (const s of S.spelare) if (s.oppen && s.pling <= vid) { vid = s.pling; gor = async () => { s.ws.andra.livT = nu; s.pling = nu + 30e3; }; }      // livstecknet väcker inte objektet
        nu = Math.max(nu, vid); if (!gor) break; await gor(); await lugn(); if (steg) steg(nu);
      }
    },
    spelare: [],
    // ett spel ansluter. varld utan värde = som de gamla spelen, v = 2 för de nya
    async anslut({ varld, v, ip = '10.0.0.1', origin = 'https://melle1010.github.io' } = {}) {
      const url = 'https://server/v1?' + new URLSearchParams({ ...(varld !== undefined && { varld }), ...(v && { v }) }), huvud = { origin, upgrade: 'websocket', 'cf-connecting-ip': ip };
      const r = await worker.fetch({ url, headers: { get: k => huvud[k.toLowerCase()] ?? null } }, env); await lugn(); if (r.status !== 101) return { status: r.status };
      const ws = r.webSocket, s = {
        ws, status: 101, pling: nu + 30e3, get hort() { return ws.hort; }, get oppen() { return ws.oppen; }, get kod() { return ws.kod; }, get id() { return ws.andra.deserializeAttachment().id; },
        async sag(m) { const o = ws.objekt; if (!ws.oppen) throw new Error('stängd'); o.kostar.meddelanden++; await kor(o, jag => jag.webSocketMessage(ws.andra, typeof m === 'string' ? m : JSON.stringify(m))); await lugn(); },
        async stang() { const o = ws.objekt; if (!ws.oppen) return; ws.oppen = false; o.kostar.anrop += 0; await kor(o, jag => jag.webSocketClose(ws.andra, 1000)); o.uttag.delete(ws.andra); ws.andra.oppen = false; await lugn(); },
      };
      S.spelare.push(s); return s;
    },
    // ett kommando från dashboarden, som genom arbetsflödet Skotsel
    async dashboard(k) { const f = nuvarande; const r = await new Skotsel({}, env).run({ payload: k }, { do: (n, o, fn) => fn() }); nuvarande = f; await lugn(); return JSON.parse(JSON.stringify(r)); },
    // ett anrop från spelet till kontona, som POST /konto
    // länken som spelet håller öppen till kontona medan man spelar (GET /konto med Upgrade)
    async lank(token) {
      const huvud = { origin: 'https://melle1010.github.io', upgrade: 'websocket' }, r = await worker.fetch({ url: 'https://server/konto', method: 'GET', headers: { get: k => huvud[k.toLowerCase()] ?? null } }, env), ws = r.webSocket;
      const s = {
        ws, pling: nu + 30e3, get hort() { return ws.hort; }, get oppen() { return ws.oppen; },
        async sag(m) { await kor(ws.objekt, jag => jag.webSocketMessage(ws.andra, JSON.stringify(m))); await lugn(); },
        async stang() { const o = ws.objekt; ws.oppen = false; await kor(o, jag => jag.webSocketClose(ws.andra)); o.uttag.delete(ws.andra); ws.andra.oppen = false; await lugn(); },
      };
      S.spelare.push(s); if (token) await s.sag({ token }); return s;
    },
    // samma, men utan att vänta på svaret: servern väntar själv på en annan enhet
    async fraga(k, ip = '10.0.0.1', vad = 'svara') { const f = nuvarande, svar = env.KONTON.getByName('alla')[vad](k, ip); await new Promise(r => riktigt.setTimeout(r, 40)); igang.clear(); nuvarande = f; return { svar }; },
    async konto(k, ip = '10.0.0.1') { const f = nuvarande, r = await env.KONTON.getByName('alla').svara(k, ip); nuvarande = f; await lugn(); return r; },
    lage: () => Object.fromEntries([...objekt.values()].map(o => [o.namn, { kv: Object.fromEntries(o.kv), larm: o.larm, tabeller: o.db.prepare("SELECT sql, name AS namn FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all().map(t => ({ ...t, rader: o.db.prepare('SELECT * FROM ' + t.namn).all() })) }])),
    // var ett objekt är i minnet (null om det sover)
    varld: id => (objekt.get(id === 'norden' ? 'varld-1' : 'varld-' + id) || {}),
    kostar() {
      const ut = {}; for (const o of objekt.values()) { const k = o.kostar, sov = [...klockor.values()].filter(x => x.o === o).map(x => [x.fran, nu]), t = [...k.klocka, ...sov].sort((a, b) => a[0] - b[0]); let vaken = 0, slut = 0; for (const [a, b] of t) { vaken += Math.max(0, b - Math.max(a, slut)); slut = Math.max(slut, b); } ut[o.namn] = { ...k, klocka: undefined, klocka_s: vaken / 1000 }; } return ut;
    },
    nolla() { for (const o of objekt.values()) Object.assign(o.kostar, { anrop: 0, meddelanden: 0, rader: 0, lasta: 0, ut: 0, tecken: 0, ms: 0, vaknat: 0, klocka: [], larm: 0 }); for (const k of klockor.values()) k.fran = nu; },
    slut() { Date.now = riktigt.nu; for (const k of ['setTimeout', 'clearTimeout', 'Response', 'fetch']) globalThis[k] = riktigt[k]; if (riktigt.fel) console.error = riktigt.fel; },
  };
  const slackt = slack; return S;
}
