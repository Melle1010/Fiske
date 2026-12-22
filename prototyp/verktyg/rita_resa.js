// Tar bilderna till resan mellan världarna (img/resa/) ur 3D-modellerna i varldar/skepp.js: skeppet och bryggan rakt uppifrån till kartan, och skeppet
// från sidan till resan. Ljuset räknas som i bat/rita_varianter.py: sol snett uppifrån, och en hel himmel av svaga lampor med var sin skugga, så att
// det blir mjukt mörkt i alla vrår. Kör om när något ändras i skepp.js: node prototyp/verktyg/rita_resa.js [skepp|skepp-sida|brygga]   (behöver Playwright)
const fs = require('fs'), path = require('path');
const BILDER = {      // hur stor biten är (cm: x0, x1, y0, y1), bredden i bildpunkter och var solen står
  skepp: { modell: 'skepp', uppifran: true, ram: [-1594, 1594, -421, 421], bredd: 1400, sol: [-.42, .74, -.52], hog: 14 },
  'skepp-sida': { modell: 'skepp', uppifran: false, ram: [-1610, 1610, -34, 1310], bredd: 920, sol: [-.45, .62, .64], hog: 14 },
  brygga: { modell: 'brygga', uppifran: true, ram: [-178.5, 1096.5, -165.75, 165.75], bredd: 1000, sol: [-.42, .74, -.52], hog: 5 },
};
(async () => {
  const bara = process.argv.slice(2), { s, rot, stang } = await require('./spelsida.js')('nordamerika', { width: 400, height: 300 }), ut = path.join(rot, 'img', 'resa'); fs.mkdirSync(ut, { recursive: true }); s.on('pageerror', e => console.error(String(e.stack).slice(0, 900)));
  for (const [namn, o] of Object.entries(BILDER)) { if (bara.length && !bara.includes(namn)) continue;
    const url = await s.evaluate(async o => {
      const [T, S] = await Promise.all([import('./tre.js'), import('./varldar/skepp.js')]), g = await S[o.modell](), [x0, x1, y0, y1] = o.ram.map(v => v / 100), SS = 2, W = o.bredd * SS, H = Math.round(W * (y1 - y0) / (x1 - x0) / SS) * SS;
      const R = new T.WebGLRenderer({ antialias: false }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; const scen = new T.Scene(); scen.add(g); scen.environment = window.BATSCEN.miljo();
      // glas och metall får speglingar, det andra bara ljus från lamporna
      const k = new T.OrthographicCamera((x0 - x1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, (y0 - y1) / 2, 1, 90); if (o.uppifran) { k.position.set((x0 + x1) / 2, 40, (y0 + y1) / 2); k.up.set(0, 0, -1); k.lookAt((x0 + x1) / 2, 0, (y0 + y1) / 2); } else { k.position.set((x0 + x1) / 2, (y0 + y1) / 2, 40); k.lookAt((x0 + x1) / 2, (y0 + y1) / 2, 0); }
      const rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: 4 }), sum = new Float32Array(W * H * 3), alfa = new Float32Array(W * H), px = new Uint16Array(W * H * 4), halv = new Float32Array(65536); for (let i = 0; i < 65536; i++) halv[i] = T.DataUtils.fromHalfFloat(i);
      const sol = new T.DirectionalLight(0xffffff, 1), c = [(x0 + x1) / 2, o.hog / 2, 0], rad = Math.hypot((x1 - x0) / 2, 5) + 1; scen.add(sol, sol.target); sol.target.position.set(...c); sol.castShadow = true; Object.assign(sol.shadow.camera, { left: -rad, right: rad, top: rad, bottom: -rad, near: 1, far: 90 }); sol.shadow.camera.updateProjectionMatrix(); sol.shadow.normalBias = .03; sol.shadow.bias = -.0004;
      const pass = (d, farg, styrka, spegel, karta) => {
        sol.position.set(c[0] + d[0] * 45, c[1] + d[1] * 45, c[2] + d[2] * 45); sol.color.setRGB(...farg); sol.intensity = styrka * Math.PI; scen.environmentIntensity = spegel; if (sol.shadow.mapSize.x !== karta) { sol.shadow.mapSize.set(karta, karta); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } }
        R.setClearColor(0, 0); R.setRenderTarget(rt); R.clear(); R.render(scen, k); R.readRenderTargetPixels(rt, 0, 0, W, H, px); for (let i = 0; i < W * H; i++) { for (let n = 0; n < 3; n++) sum[i * 3 + n] += halv[px[i * 4 + n]]; }
        return () => { for (let i = 0; i < W * H; i++) alfa[i] = halv[px[i * 4 + 3]]; };
      };
      const nf = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
      pass(nf(o.sol), [1, .95, .86], 2.5, .42, 4096)();
      const N = 42; for (let i = 0; i < N; i++) { const u = (i + .5) / N, y = .08 + .92 * u, r = Math.sqrt(1 - y * y), a = i * 2.39996; pass([Math.cos(a) * r, y, Math.sin(a) * r], [.66, .8, 1], 2 * .82 / N, 0, 1024); }
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; sol.castShadow = false; pass([Math.cos(a) * .9, -.4, Math.sin(a) * .9], [.35, .62, .7], .3 / 6, 0, 1024); }      // ljuset som studsar i vattnet
      const c1 = document.createElement('canvas'); c1.width = W; c1.height = H; const im = new ImageData(W, H), ton = x => { x *= .56; return Math.min(1, Math.max(0, (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14))) ** (1 / 2.2) * 255; };
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = (H - 1 - j) * W + i, b = (j * W + i) * 4, q = Math.max(alfa[a], .001); for (let n = 0; n < 3; n++) im.data[b + n] = ton(sum[a * 3 + n] / q); im.data[b + 3] = Math.min(1, alfa[a]) * 255; }
      c1.getContext('2d').putImageData(im, 0, 0); const c2 = document.createElement('canvas'); c2.width = W / SS; c2.height = H / SS; const x = c2.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c1, 0, 0, c2.width, c2.height);
      let tri = 0; g.traverse(m => { if (m.isMesh) tri += (m.geometry.index || m.geometry.attributes.position).count / 3; }); R.dispose(); R.forceContextLoss(); return [c2.toDataURL('image/webp', .9), Math.round(tri), c2.width, c2.height];
    }, o);
    const b = Buffer.from(url[0].split(',')[1], 'base64'); fs.writeFileSync(path.join(ut, namn + '.webp'), b); console.log(`${namn}.webp ${url[2]}x${url[3]}, ${Math.round(b.length / 1024)} kB, ${url[1]} trianglar`);
  }
  await stang();
})().catch(e => { console.error(String(e.stack).slice(0, 1500)); process.exit(1); });
