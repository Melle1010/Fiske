// Tar bilderna till butiken:
//   prototyp/img/beten/<id>.webp   alla beten, ur modellerna i beten.js
//   prototyp/img/flik/spo.webp     spöet på fliken Spön, samma modell som i 3D-vyn (prototyp/spomodell.js)
// Kör när en modell har ändrats: node butik/bilder.cjs [id ...]   (kräver npm och playwright med chromium)
// De andra världarnas beten (beten-<värld>.js): node butik/bilder.cjs amazonas [id ...]   → prototyp/img/varldar/amazonas/beten/<id>.webp
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), { execSync } = require('child_process');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/node-tools/node_modules/playwright'); } })();
const VARLD = fs.existsSync(path.join(__dirname, `beten-${process.argv[2]}.js`)) ? process.argv[2] : null, MAPP = VARLD ? `img/varldar/${VARLD}/` : 'img/', valda = process.argv.slice(VARLD ? 3 : 2);
const ROT = path.join(__dirname, '../prototyp'), SPO = 'kastspo';      // vilket spö som sitter på fliken

// hela three.js behövs för materialen, så den hämtas till en tillfällig mapp (spelets egen tre.js är nerbantad)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'beten-'));
fs.writeFileSync(path.join(tmp, 'package.json'), '{}'); execSync('npm install --silent --no-audit --no-fund three@0.170.0 esbuild@0.25', { cwd: tmp, stdio: 'inherit' });
for (const f of ['beten.js', ...VARLD ? ['djur.js', `beten-${VARLD}.js`] : []]) fs.copyFileSync(path.join(__dirname, f), path.join(tmp, f));
fs.writeFileSync(path.join(tmp, 'in.js'), `import { THREE, nySlump } from './beten.js'; import { MODELLER } from './beten${VARLD ? '-' + VARLD : ''}.js'; import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'; Object.assign(window, { MODELLER, TRE: THREE, RoomEnvironment, nySlump });`);
execSync('npx esbuild in.js --bundle --format=iife --outfile=ut.js --log-level=error', { cwd: tmp, stdio: 'inherit' });

const server = http.createServer((q, s) => {
  const p = q.url.split('?')[0]; if (p === '/') { s.writeHead(200, { 'content-type': 'text/html' }); return s.end('<script src="spomodell.js"></script><script src="beten-ut.js"></script>'); }
  fs.readFile(p === '/beten-ut.js' ? path.join(tmp, 'ut.js') : path.join(ROT, p), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': 'text/javascript' }); s.end(e ? '' : d); });
});
(async () => {
  await new Promise(r => server.listen(0, r));
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), sida = await br.newPage();
  sida.on('pageerror', e => console.error(e.message)); await sida.goto(`http://localhost:${server.address().port}/`);
  const alla = await sida.evaluate(async ([valda, SPO, MAPP, VARLD]) => {
    const ut = [], b0 = 1650, h0 = 1100, duk = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return [c, x]; };
    // hittar det som ritats, och krymper det så att det precis fyller bilden. sken = färgen på ett mjukt sken bakom
    const spara = (fil, cv, B, H, { vand, sken } = {}) => {
      const [k, y] = duk(cv.width, cv.height); if (vand) { y.translate(k.width, 0); y.scale(-1, 1); } y.drawImage(cv, 0, 0);
      const d = y.getImageData(0, 0, k.width, k.height).data; let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (let i = 3, n = 0; i < d.length; i += 4, n++) if (d[i] > 20) { const a = n % k.width, b = n / k.width | 0; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; }
      if (!x0 || !y0 || x1 === k.width - 1 || y1 === k.height - 1) throw Error(fil + ': modellen får inte plats i bilden');
      const [c, x] = duk(B, H), s = Math.min(B * .96 / (x1 - x0), H * .96 / (y1 - y0));
      if (sken) { const l = x.createRadialGradient(0, 0, 0, 0, 0, H / 2); for (let i = 0; i <= 8; i++) l.addColorStop(i / 8, `rgba(${sken},${.8 * Math.cos(i / 8 * Math.PI / 2) ** 2})`); x.save(); x.translate(B / 2, H / 2); x.scale(B / H, 1); x.fillStyle = l; x.fillRect(-B, -H, B * 2, H * 2); x.restore(); }
      const b = (x1 - x0) * s, h = (y1 - y0) * s, [k2, z] = duk(Math.ceil(b * 2), Math.ceil(h * 2)); z.drawImage(k, x0, y0, x1 - x0, y1 - y0, 0, 0, k2.width, k2.height);      // krymps i två steg, så att kanterna blir släta
      x.drawImage(k2, (B - b) / 2, (H - h) / 2, b, h); ut.push([fil, c.toDataURL('image/webp', .9)]);
    };
    {   // betena
      const T = window.TRE, cv = document.createElement('canvas'), R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setSize(b0, h0, false); R.setClearColor(0, 0); R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = .92;
      const miljo = new T.PMREMGenerator(R).fromScene(new window.RoomEnvironment(), .03).texture;
      for (const id of Object.keys(window.MODELLER)) {
        if (valda.length && !valda.includes(id)) continue;
        if (VARLD) window.nySlump(11);
        const { g, sken } = window.MODELLER[id](), s = new T.Scene(); s.environment = miljo; s.environmentIntensity = .62; s.add(g);
        for (const [f, i, ...p] of [[0xfff4e0, 2.1, 2.2, 5, 4.5], [0xcfe3ff, .5, -4, -1, 3]]) { const l = new T.DirectionalLight(f, i); l.position.set(...p); s.add(l); }
        const k = new T.PerspectiveCamera(22, b0 / h0, .1, 60); k.position.set(.5, 2.2, 18.5); k.lookAt(0, 0, 0); R.render(s, k); spara(`${MAPP}beten/${id}.webp`, cv, 330, 220, { sken });
      }
    }
    if (!VARLD && (!valda.length || valda.includes('spo'))) {      // spöet på fliken: korkhandtaget nära och spetsen långt bort
      const T = await import('/tre.js'), S = window.Spomodell; T.ColorManagement.enabled = false;
      const cv = document.createElement('canvas'), R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); R.outputColorSpace = T.LinearSRGBColorSpace; R.setClearColor(0, 0); R.setSize(b0, h0, false);
      const b = S.bygg(T, SPO), mat = S.material(T), U = mat.uniforms, m = new T.Mesh(b.geo, mat), l = new T.Line(b.lina, S.linjemat(T, mat)), s = new T.Scene(), k = new T.PerspectiveCamera(40, b0 / h0, .02, 20); m.frustumCulled = l.frustumCulled = false; s.add(m, l);
      k.position.set(-.42, .27, .24); k.up.set(Math.sin(-.16), Math.cos(.16), 0); k.lookAt(-.015, .02, -.31); k.updateMatrixWorld(); if (b.axel) U.uAxel.value.set(...b.axel);
      U.uT.value = 2; U.uRull.value = b.rull * .2; U.uVev.value = .5; U.uSol.value.set(.35, .8, .5).normalize(); U.uPx.value = 4 * Math.tan(20 * Math.PI / 180) / h0; U.uLjus.value = 1.1; U.uTjock.value = 1.8;      // grövre och kortare än i 3D-vyn, annars syns det inte så här litet
      ['uA', 'uB', 'uC', 'uD'].forEach((u, i) => U[u].value.set(0, 0, -1.9 * i / 3)); R.render(s, k); spara('img/flik/spo.webp', cv, 400, 262, { vand: true });
    }
    return ut;
  }, [valda, SPO, MAPP, VARLD]);
  for (const [fil, url] of alla) { const d = Buffer.from(url.split(',')[1], 'base64'), f = path.join(ROT, fil); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); console.log(fil, Math.round(d.length / 1024) + ' kB'); }
  await br.close(); server.close(); fs.rmSync(tmp, { recursive: true });
})().catch(e => { console.error(e); process.exit(1); });
