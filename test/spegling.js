// Kontrollerar att vattnet i 3D-vyn alltid har speglingar, i båda grafiklägena: efter helskärm, flikbyte, vriden telefon och byte av app, dag och natt,
// och med olika mycket skärpa. Vattnet ritas på riktigt, och utan spegling är det nästan enfärgat (0,04 mot 0,12 och uppåt på dagen).
// Sist provas två andra världar: Amazonas mörka vatten och Korallhavets genomskinliga. Kör: node test/spegling.js (Playwright, cirka två minuter). Bilderna sparas om man skriver en mapp efter.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(process.env.ROT || path.join(__dirname, '..'), 'prototyp'), mapp = process.argv[2], MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const PLATS = { amazonas: [14430, 17250, 2.15], korallhavet: [16090, 13790, -1] };      // en plats nära en strand med träd: x, y och riktningen dit
const server = http.createServer((q, s) => {
  const fil = q.url.split('?')[0].slice(1) || 'index.html'; if (fil === 'live.json') { s.writeHead(200, { 'content-type': MIME.json }); s.end('{"event":[]}'); return; }
  fs.readFile(path.join(rot, fil), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
});
// spelets klocka stegas härifrån, och spelets bilder ritas bara när __rita är sant (det går långsamt utan ett riktigt grafikkort)
function klocka() {
  let ko = [], T = performance.now(), tyst = false; window.requestAnimationFrame = f => { ko.push(f); return ko.length; };
  window.__bild = (ms = 33) => { const k = ko; ko = []; T += ms; tyst = !window.__rita; for (const f of k) f(T); tyst = false; };
  window.__kor = async (klar, max = 60) => { for (let i = 0; i < max * 30; i++) { if (klar && klar()) return; window.__bild(); if (i % 10 === 0) await new Promise(r => setTimeout(r)); } if (klar) throw new Error('hände aldrig: ' + klar + ' ' + JSON.stringify(window.POV3D.lage())); };
  const g = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (typ, a) {
    const c = g.call(this, typ, /webgl/.test(typ) ? { ...a, preserveDrawingBuffer: true } : a);
    if (c && /webgl/.test(typ) && !c.__egen) { c.__egen = 1; if (this.id === 'pov3d') window.__gl = c; for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const o = c[n]; if (o) c[n] = (...x) => { if (!tyst) o.apply(c, x); }; } } return c;
  };
  // låter bilderna hämtas och läggas in i grafikminnet, vilket kräver att det ritas
  window.__ladda = async klar => { window.__rita = true; for (let i = 0; !klar(); i++) { if (i > 1500) throw new Error('laddade aldrig: ' + klar + ' ' + JSON.stringify(window.POV3D.lage())); window.__bild(); await new Promise(r => setTimeout(r, 5)); } window.__rita = false; };
  window.__in = async tid => { const b = window.__bat, f = b.fiske; DYGN.prova = tid; window.__rita = false; b.kasta(); await window.__kor(() => f.fas === 'vantar' && window.POV3D.lage().lage === 'inne'); f.t = -1e6; };
  window.__ut = async () => { const b = window.__bat; window.__rita = false; b.slutaFiska(); b.avbrytVanta(); await window.__kor(() => b.fiske.fas === 'sitter' && window.POV3D.lage().lage === 'av'); };
  // hur mycket ljuset varierar i sidled i vattnet framför stranden: skogen, stranden och himlen i speglingen ger ljusa och mörka stråk
  window.__vatten = () => {
    window.__rita = true; window.__bild(5); window.__rita = false; const k = document.getElementById('pov3d'), l = k.width > k.height, d = document.createElement('canvas'), x = d.getContext('2d', { willReadFrequently: true }), B = 24, H = 12; d.width = B; d.height = H;
    x.drawImage(k, k.width * .02, k.height * (l ? .56 : .49), k.width * (l ? .36 : .4), k.height * (l ? .1 : .14), 0, 0, B, H); const p = x.getImageData(0, 0, B, H).data; let summa = 0;
    for (let y = 0; y < H; y++) { const v = []; for (let i = y * B * 4; i < (y + 1) * B * 4; i += 4) v.push(p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11); const m = v.reduce((a, b) => a + b) / B; summa += Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / B) / Math.max(8, m) / H; }
    return [summa, k.toDataURL('image/jpeg', .8)];
  };
}
(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [], svar = {};
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  await Promise.all(['film', 'vanlig'].map(async lage => {
    const film = lage === 'film', s = await (await wb.newContext({ viewport: { width: 240, height: 440 }, serviceWorkers: 'block' })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(([v, t]) => { if (v && localStorage.getItem('fiske-film') === null) { localStorage.setItem('fiske-film', '1'); localStorage.setItem('fiske-film-steg', t); } }, [film, '0 ' + Date.now()]); await s.addInitScript(klocka);
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => { window.__bild(); return window.__bat && window.__bat.redo && window.POV3D && window.Boss && window.LIVE; }, null, { polling: 30, timeout: 60000 });
    await s.evaluate(async film => { Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); Object.assign(__bat.bat, { x: 5200, y: 9000, h: 0, v: 0 }); Object.assign(__bat.kam, { x: 5200, y: 9000 }); await __ladda(() => POV3D.lage().natur && POV3D.lage().film === film && POV3D.lage().varm === 3); await __kor(() => !Boss.nu); }, film);
    const prova = async namn => { const [v, bild] = await s.evaluate(() => __vatten()); svar[`${lage}, ${namn}`] = +v.toFixed(3); if (mapp) fs.writeFileSync(path.join(mapp, `${lage}-${namn.replace(/ /g, '-')}.jpg`), Buffer.from(bild.split(',')[1], 'base64')); };
    const skarm = async (width, height) => { await s.setViewportSize({ width, height }); await new Promise(r => setTimeout(r, 250)); }, flik = v => s.evaluate(async v => { document.querySelector(`#flikar [data-v=${v}]`).click(); await __kor(null, .5); await new Promise(r => setTimeout(r, 100)); }, v);
    await s.evaluate(() => __in(13)); await prova('första kastet');
    await skarm(240, 480); await prova('helskärm mitt i kastet');
    await skarm(480, 240); await prova('liggande'); await skarm(240, 480); await prova('stående igen');
    await s.evaluate(async film => { await __ut(); if (film) await __ladda(() => POV3D.lage().skarpa && POV3D.lage().varm === 3); }, film); await flik('butik'); await flik('bat'); await s.evaluate(() => __in(13)); await prova('efter flikbyte');
    await s.evaluate(async () => { let dold = true; Object.defineProperty(document, 'hidden', { get: () => dold, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); await __kor(null, 1); dold = false; document.dispatchEvent(new Event('visibilitychange')); }); await prova('efter släckt skärm');
    // telefonen tar tillbaka grafikminnet medan en annan app är framme, mitt i ett kast
    await s.evaluate(async () => { const x = __gl.getExtension('WEBGL_lose_context'); let dold = true; Object.defineProperty(document, 'hidden', { get: () => dold, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); x.loseContext(); await new Promise(r => setTimeout(r, 60)); dold = false; document.dispatchEvent(new Event('visibilitychange')); x.restoreContext(); await new Promise(r => setTimeout(r, 60)); await __ladda(() => POV3D.lage().natur); }); await prova('efter en annan app');
    if (film) for (let n = 0; n < 2; n++) { await s.evaluate(async () => { for (let i = 0; i < 85; i++) __bild(60); await new Promise(r => setTimeout(r)); }); await prova('lägre skärpa ' + (n + 1)); }
    for (const [namn, tid] of [['solnedgång', 20], ['natt', 0], ['morgon', 5.5]]) { await s.evaluate(() => __ut()); await s.evaluate(t => __in(t), tid); await prova(namn); }
    if (film) { await s.evaluate(async () => { await __ut(); Film.satt(false); await __ladda(() => !POV3D.lage().film && POV3D.lage().varm === 3); await __in(13); }); await prova('bytt till vanlig'); }
    else { await s.evaluate(async () => { await __ut(); Film.satt(true); await __ladda(() => POV3D.lage().film && POV3D.lage().varm === 3); await __in(13); }); await prova('bytt till film'); }
  }));
  for (const [varld, x, y, h] of [['amazonas', ...PLATS.amazonas], ['korallhavet', ...PLATS.korallhavet]]) {
    const s = await (await wb.newContext({ viewport: { width: 240, height: 440 }, serviceWorkers: 'block' })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack)); await s.addInitScript(t => { localStorage.setItem('fiske-film', '1'); localStorage.setItem('fiske-film-steg', t); }, '0 ' + Date.now()); await s.addInitScript(klocka);
    await s.goto(`http://localhost:${server.address().port}/?varld=${varld}`); await s.waitForFunction(() => { window.__bild(); return window.__bat && window.__bat.redo && window.POV3D && window.Boss && window.LIVE; }, null, { polling: 30, timeout: 60000 });
    await s.evaluate(async ([x, y, h]) => { Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); Object.assign(__bat.bat, { x, y, h: h - __bat.fiskPos.r, v: 0 }); Object.assign(__bat.kam, { x, y }); await __ladda(() => POV3D.lage().natur && POV3D.lage().film && POV3D.lage().varm === 3); await __kor(() => !Boss.nu); }, [x, y, h]);
    for (const [namn, tid] of [['dag', 13], ['natt', 0]]) { await s.evaluate(t => __in(t), tid); const [v, bild] = await s.evaluate(() => __vatten()); svar[`${varld}, ${namn}`] = +v.toFixed(3); if (mapp) fs.writeFileSync(path.join(mapp, `${varld}-${namn}.jpg`), Buffer.from(bild.split(',')[1], 'base64')); await s.evaluate(() => __ut()); }
    await s.context().close();
  }
  await wb.close(); server.close(); if (mapp || process.env.VISA) console.log(svar);
  assert.deepStrictEqual(fel, []); assert.deepStrictEqual(Object.entries(svar).filter(([, v]) => v < .065), [], 'vattnet saknar spegling');
  console.log(`Speglingarna finns alltid (${Object.keys(svar).length} lägen)`);
})().catch(e => { console.error(e); process.exit(1); });
