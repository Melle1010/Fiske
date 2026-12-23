// Tar bilderna av fiskespöna. De är samma modeller som i 3D-vyn (prototyp/spomodell.js):
//   prototyp/img/spon/<id>.webp            till butiken
//   prototyp/img/gubbe/spo/<id>-<läge>.webp  spöet rakt uppifrån, i gubbens händer i båten (läggs mellan gubben och hans händer i bat.js)
// Kör när något i spomodell.js har ändrats: node spon/bilder.cjs [id ...]   (kräver playwright med chromium)
// De andra världarnas spön (prototyp/varldar/<värld>/spon.js): node spon/bilder.cjs amazonas [id ...]   → prototyp/img/varldar/amazonas/
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/node-tools/node_modules/playwright'); } })();
const ROT = path.join(__dirname, '../prototyp'), VARLD = fs.existsSync(path.join(ROT, 'varldar', process.argv[2] || '-')) ? process.argv[2] : null, valda = process.argv.slice(VARLD ? 3 : 2), MAPP = VARLD ? `img/varldar/${VARLD}/` : 'img/';
const server = http.createServer((q, s) => {
  const p = q.url.split('?')[0]; if (p === '/') { s.writeHead(200, { 'content-type': 'text/html' }); return s.end((VARLD ? `<script>window.VARLD = { data: {}, lagg(id, d) { Object.assign(this.data, d); } }</script><script src="varldar/${VARLD}/spon.js"></script>` : '') + '<script src="spomodell.js"></script>'); }
  fs.readFile(path.join(ROT, p), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': 'text/javascript' }); s.end(e ? '' : d); });
});
(async () => {
  await new Promise(r => server.listen(0, r));
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), sida = await br.newPage();
  sida.on('pageerror', e => console.error(e.message)); await sida.goto(`http://localhost:${server.address().port}/`);
  if (!valda.length) valda.push(...await sida.evaluate(() => window.Spomodell.ID));
  const alla = await sida.evaluate(async ([valda, MAPP]) => {
    const THREE = await import('/tre.js'), S = window.Spomodell, V = (...a) => new THREE.Vector3(...a); THREE.ColorManagement.enabled = false;
    const cv = document.createElement('canvas'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.setClearColor(0, 0);
    const scen = new THREE.Scene(), mat = S.material(THREE), lin = S.linjemat(THREE, mat), U = mat.uniforms, ut = []; U.uT.value = 2;
    // ritar i dubbel storlek och krymper, så att kanterna blir släta. vand = spegelvänd bild
    const ta = (fil, kamera, b, h, kvalitet, vand) => {
      R.setSize(b * 2, h * 2, false); kamera.updateMatrixWorld(); R.render(scen, kamera);
      const c = document.createElement('canvas'); c.width = b; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; if (vand) { x.translate(b, 0); x.scale(-1, 1); } x.drawImage(cv, 0, 0, b, h);
      ut.push([fil, c.toDataURL('image/webp', kvalitet)]);
    };
    const kurva = (...p) => p.forEach((q, i) => U['u' + 'ABCD'[i]].value.copy(q));
    const rakt = (a, d) => kurva(a, a.clone().lerp(d, 1 / 3), a.clone().lerp(d, 2 / 3), d);
    // uppifrån: samma lägen som i gubbe/rita_gubbe.py (cm: x åt höger, y neråt i bilden, höjd). Bildytan är densamma som gubbens (GUBBE i bat.js)
    const LAGEN = {
      siktar: { yta: [230, 145, 170, 50], p: [[10, 16, 128], [-160, 82, 220]] }, kastar: { yta: [280, 110, 45, 50], p: [[20, 6, 120], [228, 26, 118]] },
      vantar: { yta: [285, 120, 45, 50], p: [[20, 6, 72], [234, 44, 150]] }, drillar: { yta: [270, 170, 50, 50], p: [[0, 12, 120], [80, 21, 173], [136, 41, 188], [168, 70, 165]] },
    };
    for (const id of valda) {
      const b = S.bygg(THREE, id), m = new THREE.Mesh(b.geo, mat), l = new THREE.Line(b.lina, lin); m.frustumCulled = l.frustumCulled = false; scen.add(m, l);
      if (b.axel) U.uAxel.value.set(...b.axel);
      // butiken: rullen nära och spetsen långt bort
      const B = 400, H = 400, k = new THREE.PerspectiveCamera(32, 1, .02, 20); k.position.set(-.19, .19, .17); k.lookAt(-.012, .0, -.40);
      U.uRull.value = b.rull * .2; U.uVev.value = .5; U.uOrto.value = 0; U.uSol.value.set(.35, .8, .5).normalize(); U.uPx.value = 1.2 * Math.tan(k.fov / 2 * Math.PI / 180) / H; U.uLjus.value = 1.06; U.uTjock.value = 1;
      rakt(V(0, 0, 0), V(0, 0, -S.LANG)); ta(MAPP + 'spon/' + id + '.webp', k, B, H, .86, true);
      // uppifrån
      U.uRull.value = b.rull; U.uOrto.value = 1; U.uBlick.value.set(0, -1, 0); U.uSol.value.set(-.42, .74, -.52).normalize(); U.uLjus.value = 1.12; U.uTjock.value = 1.5;      // lite grövre, annars syns det knappt på håll
      for (const lage in LAGEN) {
        const { yta: [w, h, cx, cy], p } = LAGEN[lage], q = p.map(([x, y, z]) => V(x / 100, z / 100, y / 100));
        let L = 0; if (q.length === 2) L = q[0].distanceTo(q[1]); else for (let i = 0, f = q[0]; i < 60; i++) { const u = (i + 1) / 60, v = 1 - u, g = V(0, 0, 0).addScaledVector(q[0], v * v * v).addScaledVector(q[1], 3 * v * v * u).addScaledVector(q[2], 3 * v * u * u).addScaledVector(q[3], u * u * u); L += g.distanceTo(f); f = g; }
        const s = S.LANG / L; q.forEach(v => v.multiplyScalar(s)); if (q.length === 2) rakt(q[0], q[1]); else kurva(...q);      // spöet är lite kortare uppifrån, så att toppen hamnar rätt
        const o = new THREE.PerspectiveCamera(1, w / h, 10, 300), D = h / 100 * s / 2 / Math.tan(Math.PI / 360);                // så långt bort att det blir som rakt uppifrån
        o.position.set((w / 2 - cx) / 100 * s, D, (h / 2 - cy) / 100 * s); o.up.set(0, 0, -1); o.lookAt(o.position.x, 0, o.position.z); U.uPx.value = .005 * s / D; l.visible = false;
        ta(`${MAPP}gubbe/spo/${id}-${lage}.webp`, o, w * 4, h * 4, .8); l.visible = true;
      }
      scen.remove(m, l); b.geo.dispose(); b.lina.dispose();
    }
    return ut;
  }, [valda, MAPP]);
  let summa = 0;
  for (const [fil, url] of alla) { const d = Buffer.from(url.split(',')[1], 'base64'), f = path.join(ROT, fil); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); summa += d.length; }
  console.log(`${alla.length} bilder, ${Math.round(summa / 1024)} kB`); await br.close(); server.close();
})();
