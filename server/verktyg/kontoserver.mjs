// Kör kontona (src/konton.js) i node på riktig tid, för test/konto.js: spelet i webbläsaren mot den riktiga koden, utan Cloudflare.
//   const { konton, svara, koppla } = await starta();  const server = http.createServer((q, s) => { if (q.url === '/konto') svara(q, s); … }); koppla(server, WebSocketServer)
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
registerHooks({
  resolve: (vad, ctx, nasta) => vad === 'cloudflare:workers' ? { url: 'cloudflare:workers', shortCircuit: true } : nasta(vad, ctx),
  load: (url, ctx, nasta) => url === 'cloudflare:workers' ? { format: 'module', shortCircuit: true, source: 'export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }' } : nasta(url, ctx),
});
globalThis.WebSocketRequestResponsePair ??= class {};
export async function starta() {
  const { Konton } = await import('../src/konton.js'), sql = () => { const db = new DatabaseSync(':memory:'); return { exec: (q, ...v) => { const r = db.prepare(q).all(...v).map(x => ({ ...x })); return { toArray: () => r }; } }; };
  const lankar = new Set(), nyckeln = new Konton({ storage: { sql: sql() } }, {}), konton = new Konton({ storage: { sql: sql() }, setWebSocketAutoResponse() {}, getWebSockets: () => [...lankar], getWebSocketAutoResponseTimestamp: w => w.t }, { KONTON: { getByName: () => nyckeln } }), ut = { konton, lankar, nere: false, tappa: '', anrop: [], text: '' };      // nere = servern svarar inte, tappa = nästa sådana anrop görs men svaret kommer aldrig fram, anrop och text = allt som spelet har frågat
  ut.svara = (q, s) => {
    const huvud = { 'access-control-allow-origin': q.headers.origin || '*', 'content-type': 'application/json' }; if (ut.nere) { q.resume(); s.writeHead(503, huvud); s.end('{}'); return; }
    let t = ''; q.setEncoding('utf8'); q.on('data', x => { t += x; }); q.on('end', async () => { ut.text += t; const k = JSON.parse(t), r = await konton.svara(k, '127.0.0.1'); ut.anrop.push([k.gor, r.fel || (r.annan !== undefined ? 'annan' : r.nyare ? 'nyare' : r.lika ? 'lika' : 'ok'), t.length]); if (ut.tappa === k.gor) { ut.tappa = ''; s.writeHead(502, huvud); s.end('{}'); return; } s.writeHead(200, huvud); s.end(JSON.stringify(r)); });
  };
  // länken från spelet medan man spelar. WebSocketServer är från paketet ws (det följer med Playwright)
  ut.koppla = (server, WebSocketServer) => {
    const wss = new WebSocketServer({ noServer: true });
    server.on('upgrade', (q, uttag, huvud) => { if (ut.nere || q.url.split('?')[0] !== '/konto') { uttag.destroy(); return; } wss.handleUpgrade(q, uttag, huvud, ws => {
      let bilaga = null; const w = { t: null, send: t => ws.send(t), close: kod => ws.close(kod), serializeAttachment: x => { bilaga = JSON.stringify(x); }, deserializeAttachment: () => JSON.parse(bilaga), ws }; lankar.add(w);
      ws.on('message', async d => { const t = String(d); if (t === 'p') { w.t = new Date(); ws.send('o'); return; } await konton.webSocketMessage(w, t); }); ws.on('close', () => { lankar.delete(w); konton.webSocketClose(w); });
    }); });
  };
  ut.bryt = () => { for (const w of lankar) w.ws.terminate(); };      // nätet försvinner
  return ut;
}
