// Det som testerna (test.cjs och test-varldar.cjs) har gemensamt: servern, Cloudflare-kopplingen, låtsasspelarna och webbläsaren. Inget nät och inget Cloudflare behövs.
// servern(mapp)   spelets server i node (lokalserver.mjs). mapp = en annan kopia av projektet, t.ex. en äldre server. Svarar med { cloudflare, WebSocket, stang }
//                 cloudflare gör som Cloudflare-kopplingen när dashboarden startar workflowet, och WebSocket som spelets anslutning
const { chromium } = require('playwright'), { fork } = require('child_process'), path = require('path');
const vanta = ms => new Promise(r => setTimeout(r, ms)), nu = Date.now();
async function servern(mapp = path.join(__dirname, '..')) {
  const p = fork(path.join(mapp, 'dashboard/lokalserver.mjs'), [JSON.stringify({ v: 'nyaste1234', commit: 'abc', nr: 68, t: Math.round(nu / 1000) })]), vantar = new Map(), spel = new Map(), svar = new Map(); let nr = 0;
  p.on('message', m => { const w = spel.get(m.nr); if (vantar.has(m.nr) && !m.hort) { vantar.get(m.nr)(m); vantar.delete(m.nr); } if (!w) return; if (m.stangd) { spel.delete(m.nr); w.readyState = 3; w.onclose && w.onclose(); } else if (m.hort) w.onmessage && w.onmessage({ data: m.hort }); else w.onopen && w.onopen(); });
  await new Promise(r => p.once('message', r)); process.on('exit', () => p.kill());
  const fraga = m => new Promise(r => { const n = ++nr; vantar.set(n, r); p.send({ ...m, nr: n }); });
  return {
    cloudflare: { request: async ({ method, path: vag, body }) => {
      if (method !== 'POST') return { result: { status: 'complete', output: svar.get(vag.split('/').at(-1)) } };
      const id = 'k' + ++nr; svar.set(id, (await fraga({ vad: 'dashboard', k: JSON.parse(body.params) })).svar); return { result: { id } };
    } },
    WebSocket: class { constructor(adress) { const q = new URL(adress).searchParams; this.nr = ++nr; this.readyState = 0; spel.set(this.nr, this); p.send({ nr: this.nr, vad: 'anslut', varld: q.get('varld') || undefined, v: q.get('v') || undefined, ip: '10.0.0.1' }); } send(text) { p.send({ nr: this.nr, vad: 'sag', text }); } close() { p.send({ nr: this.nr, vad: 'stang' }); } },
    stang: () => p.kill()
  };
}
// en fisk, och det ett spel berättar om sin spelare. ID byggs av numret, så att samma nummer är samma spelare
const ID = n => String(n).padStart(20, 'dashtest'), f = (sp, storlek, look, orig, kg, pris, t) => [sp, storlek, look, orig, kg, pris, ...(t ? [nu - t * 60e3] : [])];
const jag = (n, namn, o = {}) => ({ id: ID(n), namn, level: 5, xp: 700, start: nu - 3 * 864e5, pengar: 1234, tid: 3600, spo: 'bambu', bete: 'mask', bat: 'traeka', omr: ['hemsjon'], kg: 12, kombo: 3, kassa: 0, tjanat: 0, hinkN: 1, hinkV: 80,
  hink: [f('abborre', 'stor', 'mork', 'vild', 1.2, 80)], akv: [], idx: [['abborre', 7, 1.2, 80, nu - 2 * 864e5], ['gadda', 3, 4, 90, nu - 864e5]], nya: [f('abborre', 'stor', 'mork', 'vild', 1.2, 80, 5)], event: [], kan: 11, ...o });
// en låtsasspelare, som pratar med servern som spelet gör (online.js och gavor.js). plats = [x, y, h, v, f, båt], rapport = det spelet berättar (null = en äldre version av spelet), varld = en annan värld än Norden
const spelarna = server => (namn, level, plats, rapport, varld) => new Promise(ok => {
  const s = { stangd: 0, platser: new Map(), namn: new Map(), gavor: [], ta: true, rapport, varld }, koppla = () => { const ws = s.ws = new server.WebSocket('ws://127.0.0.1:8787/v1' + (s.varld ? '?v=2&varld=' + s.varld : ''), { headers: { origin: 'https://melle1010.github.io' } });
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (Array.isArray(m)) for (const b of m[1] || []) if (b[7]) s.namn.set(b[0], b[7]); if (m.event) s.event = m.event; if (m.kuster) s.kuster = m.kuster; if (m.platser) { if (m.allt) s.platser.clear(); for (const p of m.platser) s.platser.set(p[0], p); } if (m.gava && s.ta) { s.gavor.push(...m.gava); ws.send(JSON.stringify({ fatt: m.gava.map(g => g.id) })); } };
    ws.onopen = () => { ws.send(JSON.stringify([namn, level])); ws.send(JSON.stringify(plats)); if (rapport) ws.send(JSON.stringify({ jag: s.rapport })); ok(s); }; ws.onclose = () => s.stangd++; ws.onerror = () => {}; };
  s.koppla = koppla; koppla();
});
// sidan i en webbläsare. kor(kod) svarar på det sidan ber Cloudflare-kopplingen göra. All annan trafik är stängd
const webben = async (kor, fel) => { const wb = await chromium.launch(); return { wb, oppna: async (o = {}, hash = '') => {
  const c = await wb.newContext({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2, ...o }), s = await c.newPage(); await c.route(/^https?:/, r => r.abort());
  s.on('pageerror', e => fel.push(String(e.stack))); s.on('console', m => m.type() === 'error' && !/net::|dashboard/.test(m.text()) && fel.push(m.text()));
  await s.exposeFunction('__kor', kor);
  await s.addInitScript(() => { window.claude = { use: async n => n === 'mcp' ? { callTool: async (a, b, i) => { const r = await window.__kor(i.code); if (r.fel) throw r.fel; return r; } } : null }; });
  await s.goto('file://' + path.join(__dirname, 'index.html') + hash); return s;
} }; };
module.exports = { vanta, nu, servern, ID, f, jag, spelarna, webben };
