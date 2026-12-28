// Tar bilderna av bossarna på nivå 2 och 3 till korten: prototyp/img/boss/<fisk>-2.webp och -3.webp (i de andra världarna img/varldar/<värld>/boss/).
// De är samma modell och samma effekter som i kampen (prototyp/bosseffekter.js), sedda rakt från sidan mot genomskinlig bakgrund.
// Kör när en boss, ett element eller effekterna har ändrats: node boss/bilder.cjs [värld] [boss ...] (kräver playwright med chromium)
//   node boss/bilder.cjs                        Nordens bossar        node boss/bilder.cjs amazonas am_urelal      bara en av Amazonas
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/node-tools/node_modules/playwright'); } })();
const ROT = path.join(__dirname, '../prototyp'), TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const VARLD = process.argv[2] && fs.existsSync(path.join(ROT, 'varldar', process.argv[2])) ? process.argv[2] : '', bara = process.argv.slice(VARLD ? 3 : 2), D = {};
if (VARLD) for (const f of ['bossar', 'karta']) new Function('VARLD', 'window', fs.readFileSync(path.join(ROT, 'varldar', VARLD, f + '.js'), 'utf8'))({ lagg: (id, d) => Object.assign(D, d) }, {});      // världens bossar och det första området
const BOSSAR = VARLD ? Object.keys(D.bossar) : ['storgadda', 'jattemal', 'urstor'], HEM = VARLD ? D.omraden[0].id : 'hemsjon';
let rad = null;                                     // eventet som spelet får
const server = http.createServer((q, s) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  if (p === '/live.json') { s.writeHead(200, { 'content-type': 'application/json' }); return s.end(JSON.stringify({ event: [rad] })); }
  fs.readFile(path.join(ROT, p === '/' ? 'index.html' : p), (e, d) => { s.writeHead(e || p === '/sw.js' ? 404 : 200, { 'content-type': TYP[path.extname(p)] || 'text/html' }); s.end(e ? '' : d); });
});
(async () => {
  await new Promise(r => server.listen(0, r));
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const boss of BOSSAR.filter(b => !bara.length || bara.includes(b))) for (const niva of [2, 3]) {
    rad = { typ: 'boss', boss, niva, omrade: HEM, start: new Date(Date.now() - 6e4).toISOString(), timmar: 1 };
    const sida = await br.newPage(); sida.on('pageerror', e => console.error(e.message)); await sida.route(/fonts\./, r => r.abort()); await sida.routeWebSocket(/.*/, () => {}); await require('../test/utan-slump.js')(sida);      // annars kan en boss från schemat vara framme i stället
    await sida.addInitScript(() => { const r = window.requestAnimationFrame; window.__stopp = false; window.requestAnimationFrame = f => window.__stopp ? 0 : r(f); });
    await sida.goto(`http://localhost:${server.address().port}/${VARLD ? '?varld=' + VARLD : ''}`); await sida.waitForFunction(() => window.Boss && window.LIVE); await sida.evaluate(() => { Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); }); await sida.waitForFunction(([b, n]) => Boss.nu && Boss.nu.boss === Boss.BOSSAR[b] && Boss.nu.niva === n, [boss, niva]);
    const ut = await sida.evaluate(async () => {
      window.__stopp = true;
      let fro = 7; Math.random = () => { fro = (fro * 48271) % 2147483647; return fro / 2147483647; };      // samma bild varje gång
      const THREE = await import('./tre.js'), W = 1600, H = 900, c = document.createElement('canvas'), R = new THREE.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.outputColorSpace = THREE.LinearSRGBColorSpace;
      const scene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(8, W / H, 1, 200), Y = 6; kamera.position.set(0, Y + .5, 66); kamera.lookAt(0, Y + .5, 0); kamera.updateMatrixWorld();
      const p = document.createElement('canvas'); p.width = p.height = 32; const px = p.getContext('2d'), g = px.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.5, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); px.fillStyle = g; px.fillRect(0, 0, 32, 32);
      const h = { scene, kamera, prick: new THREE.CanvasTexture(p), SOL: new THREE.Vector3(-.35, .75, .56).normalize(), OGA: 1, plaska() {}, speglad: o => { o.userData.vanlig = o.material; o.userData.spegel = o.material.clone(); return o; } };
      const m = Boss.bygg3D(THREE, h), stod = { x: 0, y: 0, a: 0 }; m.uppdatera(0, 0, stod); while (!m.klar) await new Promise(r => setTimeout(r, 20));
      m.boss.visible = true; m.boss.position.set(0, Y, 0); m.boss.rotation.set(0, .1, 0); m.boss.scale.setScalar(1); m.boss.updateMatrixWorld();
      let t = 3; for (let i = 0; i < 64; i++) { t += .03; m.effekt.uppdatera(.03, t, { x: 0, y: Y, z: 0, r: 0, skala: 1, kamp: true, fiskar: true, syns: 0, fart: .12, drar: false, trott: 0, stod: null }); }
      scene.traverse(o => { if (o.renderOrder < -5 || o.renderOrder === 3) o.visible = false; });      // inte mörkret, skenet bakom, gnistorna och det på vattnet
      m.kropp.material.uniforms.uT.value = 4.1;
      const ta = farg => { R.setClearColor(farg, 1); R.render(scene, kamera); const k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0); return x.getImageData(0, 0, W, H); };
      const S = ta(0x000000), V = ta(0xffffff), d = S.data, v = V.data; let x0 = W, x1 = 0, y0 = H, y1 = 0;      // täckningen = skillnaden mellan svart och vit bakgrund
      for (let i = 0; i < d.length; i += 4) {
        const a = Math.max(0, Math.min(255, 255 - (v[i] - d[i] + v[i + 1] - d[i + 1] + v[i + 2] - d[i + 2]) / 3)), k = Math.max(a, d[i], d[i + 1], d[i + 2]);      // det som bara lyser blir genomskinligt med färg
        for (let j = 0; j < 3; j++) d[i + j] = k ? Math.min(255, d[i + j] * 255 / k) : 0; d[i + 3] = k;
        if (k > (Boss.nu.boss.lykta ? 5 : 24)) { const x = i / 4 % W, y = Math.floor(i / 4 / W); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      }
      const k = document.createElement('canvas'), b = x1 - x0 + 1, hh = y1 - y0 + 1, s = 1000 / b; k.width = 1000; k.height = Math.round(hh * s); const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; tmp.getContext('2d').putImageData(S, 0, 0);
      const kx = k.getContext('2d'); kx.imageSmoothingQuality = 'high'; kx.drawImage(tmp, x0, y0, b, hh, 0, 0, k.width, k.height);
      return { url: k.toDataURL('image/webp', .82), b: k.width, h: k.height, fil: Boss.bildFor(Boss.nu.boss, Boss.nu.niva) };
    });
    const data = Buffer.from(ut.url.split(',')[1], 'base64'); fs.writeFileSync(path.join(ROT, ut.fil), data); console.log(ut.fil, ut.b + 'x' + ut.h, Math.round(data.length / 1024) + ' kB'); await sida.close();
  }
  await br.close(); server.close();
})();
