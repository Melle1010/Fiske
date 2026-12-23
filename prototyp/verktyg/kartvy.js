// Öppnar spelets egen karta i en webbläsare för verktygen som tar bilder av den (rita_sjobilder.js och rita_kort.js). Inget rör sig av sig självt, och en
// bild tas först när kartan, träden, marken och vattnet har laddats. Alltid klart väder. Behöver Playwright.
//   const { s, ta, stang } = await require('./kartvy.js')('amazonas')       '' = Norden
//   await ta({ x, y, b, B, H, klocka, ovan })     -> en bild (png i base64) av kartan med (x, y) i mitten, b världsenheter bred och B x H punkter stor.
//                                             klocka = tiden på dygnet, ovan = även det som ritas ovanpå vattnet: bryggan med skeppet och världens egna påhitt (twist.js)
// matt = sidans storlek, tillagg = { fil: text => ny text } för den som behöver komma åt mer i spelet (rita_kort.js)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png' };
module.exports = async (varld, matt = { width: 920, height: 600 }, tillagg = {}) => {
  const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; }
    if (fil === 'bat.js') { if (!String(d).includes('const SYN = 4923;')) throw Error('SYN i bat.js har ändrats'); d = String(d).replace('const SYN = 4923;', 'let SYN = 4923; window.__syn = v => { SYN = v; redo = storlek(); };'); }   // så att det går att zooma ut hur långt som helst
    if (tillagg[fil]) d = tillagg[fil](String(d));
    s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
  await new Promise(r => server.listen(0, r));
  const wb = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await (await wb.newContext({ serviceWorkers: 'block', viewport: matt, deviceScaleFactor: 2 })).newPage();
  s.on('pageerror', e => console.error(e.message)); await s.routeWebSocket(/.*/, () => {}); await s.route(/fonts\./, r => r.abort());
  await s.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => window.__stopp ? 0 : r(f); });
  await s.goto(`http://localhost:${server.address().port}/${varld ? '?varld=' + varld : ''}`);
  await s.waitForFunction(() => window.__bat && __bat.redo && __bat.klar && KartNatur.klar && (VARLD.hemma || VARLD.data.fagelark), null, { timeout: 90000 });
  await s.evaluate(async () => {
    window.__stopp = true; Kuster.fast = true; Kuster.glom(); DYGN.prova = 13; if (window.VADER) VADER.prova = { regn: 0, norr: 0 }; await Promise.all((window.MARKEN || []).map(m => m.ladda && m.ladda())); await new Promise(r => setTimeout(r, 400));      // det sista: miljökartan (vaxter.js) och bilderna till grafikkortet
    window.__ta = ({ x, y, b, B = innerWidth * 1.5, H = innerHeight * 1.5, klocka = 13, t = 40, ovan = false }) => {
      const A = __bat, gl = document.getElementById('batGL'), sek = t * 1000; DYGN.prova = klocka; window.__syn(4923); window.__syn(4923 * A.skala * b / A.W);
      A.kam.x = x; A.kam.y = y - (A.H / 2 - A.CY) / A.skala; A.bat.x = x; A.bat.y = y; A.bat.v = 0; A.spar = [];
      for (let i = 4; i >= 0; i--) A.ritaNu(sek - i);      // några gånger, för det som byggs först när det syns
      const c = document.createElement('canvas'); c.width = B; c.height = H; const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; const hh = gl.width * H / B; k.drawImage(gl, 0, (gl.height - hh) / 2, gl.width, hh, 0, 0, B, H);
      if (ovan) {
        const q = B / A.W; k.setTransform(A.skala * q, 0, 0, A.skala * q, B / 2 - x * A.skala * q, H / 2 - y * A.skala * q); const T = [...(window.MARKEN || []), window.TWIST || {}];      // vattenfallen, vraken och vulkanen, och världens påhitt, i samma ordning som i spelet (bat.js)
        for (const m of T) if (m.under) m.under(k, t, A); if (window.RESA) RESA.rita(k, t); for (const m of T) if (m.rita) m.rita(k, t, A); for (const m of T) if (m.over) m.over(k, t, A);
      }
      return c;
    };
  });
  return { s, rot, ta: async o => (await s.evaluate(o => window.__ta(o).toDataURL('image/png'), o)).split(',')[1], stang: async () => { await wb.close(); server.close(); } };
};
