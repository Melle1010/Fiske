// Kör kontona (src/konton.js) i node på riktig tid, för test/konto.js: spelet i webbläsaren mot den riktiga koden, utan Cloudflare.
//   const { konton, svara } = await starta();  http.createServer((q, s) => { if (q.url === '/konto') svara(q, s); … })
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
registerHooks({
  resolve: (vad, ctx, nasta) => vad === 'cloudflare:workers' ? { url: 'cloudflare:workers', shortCircuit: true } : nasta(vad, ctx),
  load: (url, ctx, nasta) => url === 'cloudflare:workers' ? { format: 'module', shortCircuit: true, source: 'export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }' } : nasta(url, ctx),
});
export async function starta() {
  const { Konton } = await import('../src/konton.js'), db = new DatabaseSync(':memory:'), exec = (q, ...v) => { const r = db.prepare(q).all(...v).map(x => ({ ...x })); return { toArray: () => r }; };
  const konton = new Konton({ storage: { sql: { exec } } }, {}), ut = { konton, nere: false, anrop: [] };      // nere = servern svarar inte, anrop = allt som spelet har frågat
  ut.svara = (q, s) => {
    const huvud = { 'access-control-allow-origin': q.headers.origin || '*', 'content-type': 'application/json' }; if (ut.nere) { q.resume(); s.writeHead(503, huvud); s.end('{}'); return; }
    let t = ''; q.setEncoding('utf8'); q.on('data', x => { t += x; }); q.on('end', async () => { const k = JSON.parse(t), r = await konton.svara(k, '127.0.0.1'); ut.anrop.push([k.gor, r.fel || (r.annan !== undefined ? 'annan' : r.nyare ? 'nyare' : r.lika ? 'lika' : 'ok'), t.length]); s.writeHead(200, huvud); s.end(JSON.stringify(r)); });
  };
  return ut;
}
