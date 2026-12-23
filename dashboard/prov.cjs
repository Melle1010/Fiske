// Det som testerna (test.cjs och test-varldar.cjs) har gemensamt: servern, Cloudflare-kopplingen, låtsasspelarna och webbläsaren. Inget nät och inget Cloudflare behövs.
// servern(mapp)   spelets server i node (lokalserver.mjs). mapp = en annan kopia av projektet, t.ex. en äldre server. Svarar med { cloudflare, WebSocket, stang }
//                 cloudflare gör som Cloudflare-kopplingen när dashboarden startar workflowet, och WebSocket som spelets anslutning
const { chromium } = require('playwright'), { fork } = require('child_process'), path = require('path'), assert = require('assert');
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
    konto: async k => (await fraga({ vad: 'konto', k })).svar,      // det som spelet frågar kontona om (prototyp/konto.js)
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
// fem spelare i Norden: Gammelgäddan och Elak Kalle är inne, Farfar Bo och två till är utloggade, och Gammal Version har ett spel som inte berättar något
const VERSION = ['nyaste1234', 68, Math.round(nu / 1000)], evas = (o = {}) => jag(1, 'Gammelgäddan', { version: VERSION, level: 14, xp: 4700, pengar: 18450, tid: 22300, bat: 'plast', spo: 'kastspo', omr: ['hemsjon', 'skogstjarnen', 'storsjon'], kg: 612.4, kombo: 88, kassa: 340, tjanat: 5100, hinkN: 3, hinkV: 2410,
  hink: [f('gadda', 'gigantisk', 'guldig', 'vild', 14.2, 2100), f('abborre', 'normal', 'vanlig', 'vanlig', .4, 30), f('lax', 'stor', 'silvrig', 'djuphavs', 6.1, 280)], akv: [f('gadda', 'kolossal', 'diamant', 'kunglig', 19.8, 9200)],
  idx: [['abborre', 120, 1.9, 210, nu - 3 * 864e5], ['gadda', 41, 19.8, 9200, nu - 2 * 864e5], ['lax', 6, 7.2, 410, nu - 864e5]], nya: [f('gadda', 'gigantisk', 'guldig', 'vild', 14.2, 2100, 4), f('abborre', 'normal', 'vanlig', 'vanlig', .4, 30, 9), f('lax', 'stor', 'silvrig', 'djuphavs', 6.1, 280, 31)], ...o });
async function spelarnaINorden(spelare, evasO) {
  for (const [n, namn, o] of [[3, 'Snabbmört 41', { level: 3, xp: 180, pengar: 210, tid: 900 }], [4, 'Farfar Bo', { level: 22, xp: 12000, pengar: 48200, tid: 41000, bat: 'alu', spo: 'kastspo', omr: ['hemsjon', 'skogstjarnen', 'storsjon', 'myrtjarnen'] }], [5, 'Lugngös88', { level: 11, xp: 2900, pengar: 5400, tid: 9100, bat: 'plast' }]]) { const p = await spelare(namn, o.level, [6500 + n * 700, 15000, 0, 0, 0, o.bat || 'traeka'], jag(n, namn, o)); await vanta(150); p.ws.close(); }
  return { eva: await spelare('Gammelgäddan', 14, [11500, 13000, .4, 0, 1, 'plast'], evas(evasO)), kalle: await spelare('Elak Kalle', 6, [9400, 13800, 2, 190, 0, 'traeka'], jag(2, 'Elak Kalle', { level: 6, version: ['gammal1234', 66, Math.round(nu / 1000) - 7200] })), gammal: await spelare('Gammal Version', 9, [8000, 14500, 1, 0, 0, 'traeka']) };
}
// sidan i en webbläsare. kor(kod) svarar på det sidan ber Cloudflare-kopplingen göra. All annan trafik är stängd
const webben = async (kor, fel) => { const wb = await chromium.launch(); return { wb, oppna: async (o = {}, hash = '') => {
  const c = await wb.newContext({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2, ...o }), s = await c.newPage(); await c.route(/^https?:/, r => r.abort());
  s.on('pageerror', e => fel.push(String(e.stack))); s.on('console', m => m.type() === 'error' && !/net::|dashboard approval/.test(m.text()) && fel.push(m.text()));
  await s.exposeFunction('__kor', kor);
  await s.addInitScript(() => { window.claude = { use: async n => n === 'mcp' ? { callTool: async (a, b, i) => { const r = await window.__kor(i.code); if (r.fel) throw r.fel; return r; } } : null }; });
  await s.goto('file://' + path.join(__dirname, 'index.html') + hash); return s;
} }; };
// En server, en webbläsare och det som testerna trycker med. klara = alla världar är öppna för spelarna, annars bara Norden. skarm = sidans storlek. MAPP = dit skärmbilderna sparas
async function borja({ klara, mapp, bilder, prefix = '', skarm = { width: 1440, height: 900 } } = {}) {
  const S = await servern(mapp), fel = [], fragor = [], H = { S, fel, fragor, felkod: null, anrop: 0, spelare: spelarna(S) }, norm = t => t.replace(/\u00a0/g, ' ');
  const kor = async code => { H.anrop++; if (H.felkod) return { fel: { code: H.felkod, message: 'prov' } }; return { payload: await new Function('cloudflare', 'accountId', 'return (' + code + ')()')({ request: async r => { if (r.body) fragor.push(JSON.parse(r.body.params)); const x = await S.cloudflare.request(r); if (x.result.output && x.result.output.varldar) for (const v of x.result.output.varldar) v.klar = !!klara || v.id === 'norden'; return x; } }, 'x') }; };
  const { wb, oppna } = await webben(kor, fel), s = global.sidan = await oppna({ viewport: skarm, deviceScaleFactor: 1 });
  const iVy = (t, m) => s.waitForFunction(([t, m]) => document.querySelector(m) && [...document.querySelectorAll(m)].at(-1).innerText.replace(/\u00a0/g, ' ').includes(t), [t, m], { timeout: 15000 }).catch(() => { throw new Error(`"${t}" syns inte i ${m}`); });
  Object.assign(H, { s, wb, oppna, norm, fraga: async k => { const { result: { id } } = await S.cloudflare.request({ method: 'POST', body: { params: JSON.stringify(k) } }); return (await S.cloudflare.request({ method: 'GET', path: '/' + id })).result.output; }, sista: () => fragor.filter(k => k.gor !== 'lage').at(-1),
    ga: h => s.evaluate(h => { location.hash = h; }, h), vy: async () => norm(await s.locator('#vy').innerText()), text: t => iVy(t, '#vy'), iRutan: t => iVy(t, 'dialog[open]'),
    // svaret i den lilla rutan längst ner. Den göms sedan, så att nästa svar inte blandas ihop med det här
    svar: async t => { await s.waitForFunction(t => document.getElementById('svar').textContent.replace(/\u00a0/g, ' ').includes(t), t, { timeout: 12000 }).catch(async () => { throw new Error(`svaret blev inte "${t}" utan "${await s.locator('#svar').textContent()}"`); }); await s.evaluate(() => { document.getElementById('svar').textContent = ''; document.getElementById('svarruta').className = ''; }); },
    rad: n => s.locator('#vy .spelarlista tbody tr', { hasText: n }), kort: (n, i = s) => i.locator('.kort', { has: s.locator(`h3:text-is("${n}")`) }), sakrad: (n, i = s) => i.locator('.sakrad', { has: s.locator(`b:text-is("${n}")`) }), post: n => s.locator('.valpost', { has: s.locator(`b:text-is("${n}")`) }), falt: (n, i = s) => i.locator('.falt', { has: s.locator(`:scope > label:text-is("${n}"), :scope > b:text-is("${n}")`) }),
    knapp: (n, i = s) => i.getByRole('button', { name: n, exact: true }), uppg: async n => norm(await s.locator('.uppg > div', { has: s.locator(`dt:text-is("${n}")`) }).locator('dd').innerText()), siffra: async n => norm(await s.locator('.siffra', { has: s.locator(`.rubrik:text-is("${n}")`) }).locator('b').innerText()),
    // frågan som kommer innan något tas bort: vad det står, och knappen som säger ja
    fragan: async t => norm(await s.locator('dialog.fraga').innerText()).includes(t) || assert.fail(`"${t}" står inte i frågan: ` + await s.locator('dialog.fraga').innerText()), ja: async n => { await H.knapp(n, s.locator('dialog.fraga')).click(); await s.waitForSelector('dialog.fraga', { state: 'detached' }); }, nej: async () => { await H.knapp('Avbryt', s.locator('dialog.fraga')).click(); await s.waitForSelector('dialog.fraga', { state: 'detached' }); },
    satt: async (id, pa) => { if (await s.isChecked('#' + id) !== pa) await s.locator(`label:has(#${id})`).click(); assert.strictEqual(await s.isChecked('#' + id), pa, id); }, stang: async () => { await s.evaluate(() => { for (const d of [...document.querySelectorAll('dialog[open]')].reverse()) d.close(); }); await s.waitForFunction(() => !document.querySelector('dialog')); },
    till: async (n, flik) => { await H.ga('spelare'); await H.rad(n).locator('a.vem').click(); await s.waitForSelector(`h1:text-is("${n}")`); if (flik) await s.locator('.flikar a', { hasText: flik }).click(); },
    // rutan Ge eller ta, på en viss del
    ge: async del => { const d = s.locator('dialog.ge'); if (!await d.count()) await s.locator('.spelhuvud').getByRole('button', { name: /^Ge eller ta/ }).click(); else if (await d.locator('.gerutor').isHidden()) await d.getByRole('button', { name: /^Tillbaka/ }).click(); await d.locator(`[data-del=${del}]`).click(); return d; },
    // trycker på kartan i ett visst område, där det inte ligger någon båt. xy = en bestämd plats i spelets mått
    karta: async (omr, xy) => { const p = await s.evaluate(([omr, xy]) => { const k = [...document.querySelectorAll('.kan')].find(k => k.offsetParent); k.scrollIntoView({ block: 'center' }); const r = k.getBoundingClientRect(), [B, H] = getComputedStyle(k).aspectRatio.split('/').map(Number), alla = [...k.querySelectorAll('.bat')].map(b => b.getBoundingClientRect()), zoom = k.closest('.kartram').querySelector('.zoom').getBoundingClientRect(); if (xy) return [r.left + xy[0] / B * r.width, r.top + xy[1] / H * r.height];
      const n = [...k.querySelectorAll('.sjo')].find(e => e.textContent === omr).getBoundingClientRect(), mx = n.left + n.width / 2, my = n.top + n.height / 2, i = (q, a, b, m) => a > q.left - m && a < q.right + m && b > q.top - m && b < q.bottom + m;
      for (let d = 0; d < 60; d += 4) for (let v = 0; v < 6.3; v += .5) { const a = mx + d * Math.cos(v), b = my + d * Math.sin(v); if (i(r, a, b, -6) && !alla.some(q => i(q, a, b, 8)) && !i(zoom, a, b, 4)) return [a, b]; } }, [omr, xy]); assert(p, 'ingen ledig plats i ' + omr); await s.mouse.click(...p); },
    varld: async (namn, i = 0) => { const b = s.locator('.varldar:visible').nth(i).getByRole('button', { name: new RegExp('^' + namn) }); await b.click(); await s.waitForFunction(([namn, i]) => { const r = [...document.querySelectorAll('.varldar')].filter(r => r.offsetParent)[i], b = r && r.querySelector('[aria-pressed=true]'); return b && b.textContent.startsWith(namn) && !document.getElementById('vy').inert; }, [namn, i], { timeout: 8000 }); }, varldar: async (i = 0) => s.locator('.varldar:visible').nth(i).locator('button').evaluateAll(l => l.map(b => [...b.children].filter(e => !e.hidden).map(e => e.textContent).join(' '))),
    bild: (n, o) => bilder && s.screenshot({ path: path.join(bilder, prefix + n + '.jpg'), type: 'jpeg', quality: 80, ...o }), slut: async () => { assert.deepStrictEqual(fel, []); await wb.close(); S.stang(); } });
  return H;
}
const utanId = ({ id, t, ...g }) => g;
// väntar tills spelaren har fått n gåvor, och ger den sista
const fram = async (s, n) => { for (let i = 0; i < 60 && s.gavor.length < n; i++) await vanta(150); assert.strictEqual(s.gavor.length, n, 'antal gåvor'); return utanId(s.gavor.at(-1)); };
// Delarna i ett test har var sin server och webbläsare och körs samtidigt. node test.cjs [mapp för skärmbilder | -] [del ...]
async function kordelar(fil, DEL) {
  const [mapp, ...val] = process.argv.slice(2), bilder = mapp && mapp !== '-' ? path.resolve(mapp) : ''; if (bilder) require('fs').mkdirSync(bilder, { recursive: true }); const namn = val.length ? val : Object.keys(DEL);
  if (namn.length === 1) { global.BILDER = bilder; const t = Date.now(); try { await DEL[namn[0]](bilder); console.log(`${namn[0]} fungerar (${Math.round((Date.now() - t) / 1000)} s)`); process.exit(0); } catch (e) { const s = global.sidan; console.error(`${namn[0]}:`, e); if (s) { console.error(await s.evaluate(() => [location.hash, document.getElementById('svar').textContent, document.getElementById('felText').textContent]).catch(String)); if (bilder) await s.screenshot({ path: path.join(bilder, 'trasig-' + namn[0] + '.png'), fullPage: true }).catch(() => {}); } process.exit(1); } }
  let fel = 0; const ko = [...namn], en = async () => { while (ko.length) { const n = ko.shift(); await new Promise(r => fork(fil, [mapp || '-', n]).on('exit', k => { if (k) fel++; r(); })); } }; await Promise.all(Array.from({ length: Math.min(4, require('os').cpus().length, namn.length) }, en));
  console.log(fel ? `${fel} av ${namn.length} delar fungerar inte` : 'Dashboarden fungerar.'); process.exit(fel ? 1 : 0);
}
module.exports = { vanta, nu, servern, ID, f, jag, evas, VERSION, spelarna, spelarnaINorden, webben, borja, utanId, fram, kordelar };
